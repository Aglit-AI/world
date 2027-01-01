import {popularTile} from './popularGeography.js';
import * as tileCache from './localTileCache.js';
import {minFootprint} from '../../../buildings/architecture/parts.js';
// Overture Maps Foundation's public buildings PMTiles (v3). Discover the
// published release and fetch just the index and matching z14 MVT ranges.
// https://docs.overturemaps.org/examples/overture-tiles/
// https://github.com/protomaps/PMTiles/blob/main/spec/v3/spec.md
import {tileBatches} from './vector.js';
import {N} from '../geography/projection.js';

const host='https://overturemaps-extras-us-west-2.s3.us-west-2.amazonaws.com/';
const KB=1024,options={credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'};
let catalog,expires=0;

async function read(stream,limit){
  const reader=stream.getReader(),chunks=[];
  let length=0;
  for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    length+=value.length;
    if(length>limit){await reader.cancel();throw Error('Oversize map data')}
    chunks.push(value);
  }
  const data=new Uint8Array(length);
  let offset=0;
  for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.length}
  return data;
}

async function range(url,offset,length,signal,received){
  const end=offset+length-1;
  if(!Number.isSafeInteger(end)||offset<0||length<1||length>1024*KB)throw Error('Unsupported range');
  const res=await fetch(url,{...options,signal,headers:{Range:'bytes='+offset+'-'+end}});
  if(res.status!==206||!res.headers.get('content-range')?.startsWith('bytes '+offset+'-'+end+'/')){
    await res.body?.cancel();
    throw Error('Partial responses required');
  }
  const bytes=await read(res.body,length);
  if(bytes.length!==length)throw Error('Incomplete map range');
  received?.(res);
  return bytes;
}

function expand(bytes,compression,limit){
  if(compression===1&&bytes.length<=limit)return bytes;
  if(compression!==2)throw Error('Unsupported compression');
  return read(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),limit);
}

// Tile addresses are cumulative Hilbert positions over the zoom pyramid.
function address(x,y){
  let id=(N*N-1)/3;
  for(let half=N/2;half>=1;half/=2){
    const a=x&half?1:0,b=y&half?1:0;
    id+=half*half*((a*3)^b);
    if(!b){
      if(a){x=N-1-x;y=N-1-y}
      const swap=x;x=y;y=swap;
    }
  }
  return id;
}

function directory(data){
  let i=0;
  function integer(){
    let n=0;
    for(let shift=0;shift<=49&&i<data.length;shift+=7){
      const c=data[i++];n+=(c&127)*2**shift;
      if(c<128&&Number.isSafeInteger(n))return n;
    }
    throw Error('Invalid tile index');
  }
  const count=integer();
  if(!count||count>32768||4*count>data.length)throw Error('Invalid directory');
  const entries=new Float64Array(count*4);
  let id=0;
  for(let k=0;k<count;k++)entries[k*4]=id+=integer();
  for(let j=1;j<=2;j++)for(let k=j;k<entries.length;k+=4)entries[k]=integer();
  for(let k=3;k<entries.length;k+=4){
    const value=integer();
    entries[k]=value?value-1:entries[k-4]+entries[k-5];
  }
  return target=>{
    let a=0,b=count;
    while(a<b){
      const mid=(a+b)>>1;
      if(entries[mid*4]<=target)a=mid+1;else b=mid;
    }
    if(!a)return;
    const k=(a-1)*4,run=entries[k+1];
    if(run&&target>=entries[k]+run)return;
    return {tile:run>0,length:entries[k+2],offset:entries[k+3]};
  };
}

async function discover(){
  const controller=new AbortController(),signal=controller.signal;
  const timer=setTimeout(()=>controller.abort(),5500);
  try{
    const res=await fetch(host+'?list-type=2&prefix=tiles%2F&delimiter=%2F',{...options,signal});
    if(!res.ok)throw Error('Map catalog unavailable');
    const xml=new TextDecoder().decode(await read(res.body,32*KB));
    const releases=[...xml.matchAll(/<Prefix>tiles\/(\d{4}-\d\d-\d\d\.\d+)\/<\/Prefix>/g)];
    for(const [,release] of releases.slice(-2).reverse()){
      const url=host+'tiles/'+release+'/buildings.pmtiles';
      try{
        const data=await range(url,0,16*KB,signal),header=new DataView(data.buffer);
        if(new TextDecoder().decode(data.subarray(0,7))!=='PMTiles'||data[7]!==3||data[99]!==1||data[101]<14)continue;
        const field=n=>Number(header.getBigUint64(n,true));
        const start=field(8),end=start+field(16);
        if(start<127||end>data.length)continue;
        const root=directory(await expand(data.subarray(start,end),data[97],256*KB));
        return {url,root,leafAt:field(40),leafSize:field(48),tilesAt:field(56),tilesSize:field(64),
          internal:data[97],compression:data[98],leaves:new Map()};
      }catch(e){if(signal.aborted)throw e}
    }
    throw Error('Buildings archive unavailable');
  }finally{clearTimeout(timer)}
}

export async function footprints(tx,tz,signal){
  if(!Number.isInteger(tx)||!Number.isInteger(tz)||tz<0||tz>=N||signal?.aborted||
      typeof DecompressionStream==='undefined')return null;
  const local=await popularTile(tx,tz,1,signal);
  if(signal?.aborted)return null;
  if(local)return local;
  const controller=new AbortController(),cancel=()=>controller.abort();
  const timer=setTimeout(cancel,7800);
  signal?.addEventListener('abort',cancel,{once:true});
  try{
    if(!catalog||Date.now()>expires){
      expires=Date.now()+6*3600000;
      catalog=discover().catch(()=>{expires=Date.now()+60000;return null});
    }
    const db=await catalog;
    if(!db||controller.signal.aborted)return null;
    const column=(tx%N+N)%N,id=address(column,tz);
    // Cache only the exact published archive version and tile.
    const evidence=globalThis.location&&['localhost','127.0.0.1','[::1]','world.dev.aglit.ai'].includes(location.hostname)&&('indexedDB' in globalThis)
      ?import('./arrivalEvidence.js').catch(()=>null):null;
    const key='overture/'+db.url+'/14/'+column+'/'+tz;
    const cached=await tileCache.read(key,controller.signal);
    if(controller.signal.aborted)return null;
    if(cached)return cached;
    let find=db.root;
    for(let depth=0;depth<4;depth++){
      const entry=find(id);
      if(!entry)return null;
      const {offset,length,tile}=entry;
      if(offset+length>(tile?db.tilesSize:db.leafSize))return null;
      if(tile){
        let response;
        const data=await range(db.url,db.tilesAt+offset,length,controller.signal,r=>{response=r});
        const buffer=(await expand(data,db.compression,5*1024*KB)).buffer;
        tileCache.remember(key,response,buffer,controller.signal);
        if(!controller.signal.aborted)evidence?.then(m=>m?.save(key,'Overture Maps / buildings',m.tileBounds(column,tz),
          db.url+'#14/'+column+'/'+tz,new Blob([buffer],{type:'application/vnd.mapbox-vector-tile'})));
        return buffer;
      }
      if(length>128*KB)return null;
      find=db.leaves.get(offset);
      if(!find){
        const bytes=await range(db.url,db.leafAt+offset,length,controller.signal);
        find=directory(await expand(bytes,db.internal,384*KB));
        if(db.leaves.size>=4)db.leaves.delete(db.leaves.keys().next().value);
        db.leaves.set(offset,find);
      }
    }
  }catch{/* Retain the existing map on an unavailable or unusually dense tile. */}
  finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel)}
  return null;
}

const material=new Map(Object.entries({
  brick:'#ad6752',sandstone:'#d5ba84',wood:'#c58b59',timber:'#c58b59',
  concrete:'#bdb7ad',glass:'#8cb0bf',stone:'#ac9e91',slate:'#607281',
  tiles:'#b75940',tile:'#b75940',metal:'#93a5ad',copper:'#6f988a'
}));
const paint=(hex,finish)=>/^#[0-9a-f]{6}$/i.test(hex)?hex.toLowerCase():material.get(finish);

// Black Star Square, Accra. These Google Open Buildings detections
// (Overture 2026-12-16) occupy open concrete on OSM pedestrian way
// 11529315. Match the individual records, never a district-wide mask.
// Keep the northern memorial, mapped stands and future surveys.
const accraParadeDetections=new Set([
  '7813c2e3-625b-44ce-bb07-9fccb2953e95',
  '10fab68d-9032-4618-9b5e-f6d8bc965232',
  '99290c28-aa8c-4337-ab4f-a26e2cf0e99d',
  'cf1c1f9f-f25e-4fba-b98e-a0b8e5fcd365',
  '41bc16d2-a4fb-4a0c-ace8-7101db51486f',
  'eadc7bd2-96c5-4289-8045-84e933514251',
  'cbfd590c-85cc-48fa-8b75-b18313a5fe6f',
  '56ad760f-3204-4cee-bbb3-0270d47c62e6',
  'b5f63b99-288d-4408-aaff-8247ba2e7c85',
  'c5d4525c-a65a-4fd6-a98d-042639ea4dfc',
  '11d25e71-c13e-4d38-969b-2ab645a7d2e9',
  'b796daf6-80d7-45ae-8e7b-bec45500c098',
  '60fdb27a-d382-4ce7-bbd5-025112ad4cf1'
]);

// ShapeUtils and streets.js close polygon rings implicitly. Capture the
// caller's projection before the fetch so a teleport cannot move an old tile
// into the new frame. The caller owns merging with already-mapped buildings.
export async function buildingWays(tx,tz,frame,signal){
  const {ox,oz,span}=frame;
  const data=await footprints(tx,tz,signal);
  if(!data||signal?.aborted||ox!==frame.ox||oz!==frame.oz||span!==frame.span)return [];
  const x0=(tx-ox)*span,z0=(tz-oz)*span,result=[];
  let vertices=0;
  try{
    const batches=tileBatches(data,x0,z0,span,(layer,type,tags,paths)=>{
      if(layer!=='building'||type!==3||tags.is_underground||!tags.id||+tags.min_height>=2)return;
      // Machu Picchu plaza. These two unmeasured detections create modern
      // dwellings on open ground. Reject only the reviewed four-corner rings
      // before generating shells or contacts. Keep surveyed revisions.
      if(tx===4890&&tz===8796&&tags['@geometry_source']==='Google Open Buildings'&&
         !tags.name&&!tags['@name']&&!tags.height&&!tags.num_floors&&!tags.roof_shape&&
         paths.length===1&&paths[0].length===4){
        const ring=tags.id==='78372757-c797-41c8-bdcf-87e35f31b1e8'
          ?[[1628,1679],[1627,1674],[1633,1673],[1634,1678]]
          :tags.id==='95b5eb5f-8447-4d96-81d3-16d3d2a6f284'
            ?[[1629,1687],[1627,1682],[1633,1680],[1635,1685]]:null;
        if(ring&&paths[0].every(([x,z],k)=>
          Math.abs((x-x0)*4096/span-ring[k][0])<.01&&
          Math.abs((z-z0)*4096/span-ring[k][1])<.01))return;
      }
      // Zhendu Gate, open paving at the south stair. This unmeasured
      // detection at tile (204,3143) extruded a glass cabin in the court.
      if(tx===13489&&tz===6207&&[
         '7550c446-d3ff-4c61-af19-0199a3e4fe8f',
         // Supreme Harmony open court and terrace toe, no mapped buildings.
         '31583df0-3535-4b88-b158-ad0edaa00772',
         '27d92771-4091-4753-9822-7fd6631e5493',
         'b296920e-af68-4819-8110-3df93cdb521f'
       ].includes(tags.id)&&
         tags['@geometry_source']==='doi:10.5281/zenodo.8174931'&&!tags['@name']&&
         !(tags.height>0)&&!(tags.num_floors>0))return;
      // This unmeasured Microsoft outline encloses the surveyed Barbaros
      // Monument (OSM 269479694). Keep adjacent buildings and future surveys.
      if(tx===9512&&tz===6140&&tags.id==='a94748c8-51d6-4052-a54c-1c78fad4f3a5'&&
         tags['@geometry_source']==='Microsoft ML Buildings'&&!tags.name&&
         !(tags.height>0)&&!(tags.num_floors>0))return;
      if(tx===8183&&tz===7939&&tags['@geometry_source']==='Google Open Buildings'&&
         accraParadeDetections.has(tags.id))return;
      let owner;
      for(const ring of paths){
        if(ring.length<3||ring.length>2048){owner=null;continue}
        const first=ring[0],last=ring.at(-1);
        if(first[0]===last[0]&&first[1]===last[1])ring.pop();
        let x=0,z=0,area=0;
        for(let i=0,j=ring.length-1;i<ring.length;j=i++){
          const [a,b]=ring[i],[u,v]=ring[j];
          x+=a;z+=b;area+=u*b-a*v;
        }
        if(area<0){
          if(owner){owner.rim.push(ring);vertices+=ring.length}
          continue;
        }
        owner=null;
        if(result.length>=12000||vertices+ring.length>145000)return;
        x/=ring.length;z/=ring.length;
        const size=area*.5;
        if(size<minFootprint||x<x0||z<z0||x>=x0+span||z>=z0+span)continue;
        const levels=tags.num_floors>0?Math.min(150,Math.round(tags.num_floors)):0;
        const floors=levels||(size<105?1:size<330?2:Math.min(6,Math.round(Math.sqrt(size)/10)));
        const unknown=!(tags.height>0);
        const height=Math.min(850,Math.max(3,unknown?floors*3.15+1.25:+tags.height));
        const shape=tags.roof_shape;
        owner={id:'overture-'+tags.id,x,z,rim:[ring],size,height,levels,unknown,lift:0,
          shape,pitched:shape?shape!=='flat':height<16,
          colour:paint(tags.facade_color,tags.facade_material),
          tile:paint(tags.roof_color,tags.roof_material),
          source:'Overture',geometrySource:tags['@geometry_source']};
        if(typeof tags['@name']==='string')owner.name=tags['@name'].trim().slice(0,110);
        if(tags.roof_height>0&&tags.roof_height<height)owner.roofHeight=+tags.roof_height;
        if(tags.facade_material||tags.roof_material)owner.metadata={'building:material':tags.facade_material,roofMaterial:tags.roof_material};
        result.push(owner);vertices+=ring.length;
      }
    });
    // A dense city can carry thousands of outlines. Share the main thread
    // with play and discard unfinished neighborhoods after a teleport.
    let until=performance.now()+3;
    for(const batch of batches){
      batch();
      if(performance.now()<until)continue;
      if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
      else await new Promise(resolve=>setTimeout(resolve,0));
      if(signal?.aborted||ox!==frame.ox||oz!==frame.oz||span!==frame.span)return [];
      until=performance.now()+3;
    }
  }catch{return []}
  return result;
}
