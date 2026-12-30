// PLATEAU public municipal catalog. Keep one small working set per projection.
import {decodeBuildings} from './plateauDecode.js';
import {compactGraphics} from '../../../rendering/quality/index.js';
const assets='https://assets.cms.plateau.reearth.io/assets/';
const api='https://api.plateauview.mlit.go.jp/datacatalog/3dtiles/';
const rad=Math.PI/180;
async function read(url,signal,binary=false){
  const res=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
  if(!res.ok||Number(res.headers.get('content-length'))>8000000)throw Error('Unavailable tile');
  return binary?res.arrayBuffer():res.json();
}
export function plateau(frame,changed){
  const cache=new Map(),bins=new Map();
  // A compressed survey can expand to tens of MiB. Trim only history:
  // all local candidates and any already built blocks keep their models.
  const budget=compactGraphics?48*1024*1024:Infinity;
  function trim(nearby){
    let total=0;
    for(const item of cache.values())total+=item.bytes;
    for(const [href,item] of cache){
      if(cache.size<=12&&total<=budget)break;
      if(nearby.has(href))continue;
      // A surviving block can still share this bitmap. Let its last
      // reference expire naturally instead of closing it on eviction.
      cache.delete(href);total-=item.bytes;
    }
  }
  const key=(x,z)=>Math.floor(x/32)*65536+Math.floor(z/32);
  let lastX=Infinity,lastZ=Infinity,center,controller,index,code;
  const state={message:'',count:0,revision:0};
  function notify(message){
    state.message=message;state.count=0;
    bins.clear();
    for(const {rows} of cache.values())for(const b of rows){
      state.count++;
      const id=key(b.x,b.z);
      if(!bins.has(id))bins.set(id,[]);
      bins.get(id).push(b);
    }
    state.revision++;changed();
  }
  function reset(){
    controller?.abort();cache.clear();index=code=center=null;
    lastX=lastZ=Infinity;notify('');
  }
  async function load(x,z,lat,lon,signal){
    if(!center||Math.hypot(x-center.x,z-center.z)>650){
      const location=await read('https://mreversegeocoder.gsi.go.jp/reverse-geocoder/LonLatToAddress?lat='+lat.toFixed(4)+'&lon='+lon.toFixed(4),signal);
      if(signal.aborted)return;
      const id=location.results?.muniCd;
      if(!/^\d{5}$/.test(id))return;
      if(code!==id){index=null;code=id}
      center={x,z};
    }
    if(!index){
      const catalog=await read(api+code+'-bldg-lod2-latest/tileset.json',signal);
      if(signal.aborted)return;
      // Ube and other municipalities without LOD2 can return an empty
      // root. Remember that result until the municipality changes.
      const url=catalog.root?.children?.find(c=>c.content?.uri?.startsWith(assets))?.content.uri;
      if(!url){
        index=[];
        notify('Map outlines');
        return;
      }
      const {root}=await read(url,signal);
      if(signal.aborted)return;
      const tiles=[];
      function visit(t){
        t.children?.forEach(visit);
        const r=(t.content?.boundingVolume||t.boundingVolume)?.region;
        if(!r||!t.content?.uri?.endsWith('.b3dm'))return;
        const href=new URL(t.content.uri,url).href;
        if(href.startsWith(assets))tiles.push({href,r});
      }
      visit(root);index=tiles;
    }
    const candidates=[];
    for(const {href,r} of index){
      const dx=Math.max(0,r[0]-lon*rad,lon*rad-r[2])*6378137*Math.cos(lat*rad);
      const dz=Math.max(0,r[1]-lat*rad,lat*rad-r[3])*6378137;
      const d=Math.hypot(dx,dz);
      if(d<185)candidates.push({href,d:d+Math.min(180,Math.max(r[2]-r[0],r[3]-r[1])*500000)});
    }
    candidates.sort((a,b)=>a.d-b.d);
    const nearby=new Set(candidates.slice(0,7).map(t=>t.href));
    trim(nearby);
    let bytes=0;
    for(const href of nearby){
      if(signal.aborted)return;
      if(cache.has(href)){const old=cache.get(href);cache.delete(href);cache.set(href,old);continue}
      if(bytes>=6000000)break;
      try{
        const buffer=await read(href,signal,true);
        bytes+=buffer.byteLength;
        if(buffer.byteLength>8000000||signal.aborted)continue;
        const decoded=await decodeBuildings(buffer,frame);
        const bitmap=decoded[0]?.bitmap;
        if(signal.aborted){bitmap?.close();return}
        const rows=decoded.filter(b=>b.height>=2.5&&b.height<240&&b.triangles.length<90000);
        if(!rows.length)bitmap?.close();
        // Each tile shares a single atlas. Without an image the measured
        // renderer never samples UVs, so drop the placeholder arrays.
        let size=bitmap&&rows.length?bitmap.width*bitmap.height*4:0;
        for(const b of rows){
          if(!bitmap)b.uv=null;
          size+=b.triangles.byteLength+(b.uv?.byteLength||0);
        }
        cache.set(href,{rows,bytes:size});
        trim(nearby);
        notify('PLATEAU');
      }catch(e){if(!signal.aborted)console.warn('PLATEAU tile:',e.message)}
    }
    if(!signal.aborted)notify(state.count?'PLATEAU':'Map outlines');
  }
  function follow(x,z){
    if(location.protocol==='file:'||Math.hypot(x-lastX,z-lastZ)<85)return;
    lastX=x;lastZ=z;
    const [lat,lon]=frame.coords(x,z);
    if(lat<24||lat>46||lon<122||lon>146)return;
    controller?.abort();controller=new AbortController();
    const {signal}=controller;
    state.message='Checking 3D coverage';
    load(x,z,lat,lon,signal).catch(e=>{
      if(!signal.aborted){console.warn('PLATEAU:',e.message);notify('Map outlines')}
    });
  }
  // Match within the existing perimeter. Never displace a neighboring lot or
  // put the same survey on a row of attached shops.
  function match(h,inside){
    if(h.lift||!bins.size)return;
    let chosen,score=Infinity;
    const r=Math.min(96,Math.sqrt(h.size)*.5);
    for(let i=Math.floor((h.x-r)/32);i<=Math.floor((h.x+r)/32);i++)
    for(let j=Math.floor((h.z-r)/32);j<=Math.floor((h.z+r)/32);j++)
    for(const b of bins.get(i*65536+j)||[]){
      const d=(b.x-h.x)**2+(b.z-h.z)**2;
      if(b.area<h.size*.55||b.area>h.size*3.5||d>=score||d>h.size*.25||!inside(b.x,b.z,h.rim[0])||h.rim.slice(1).some(r=>inside(b.x,b.z,r)))continue;
      score=d;chosen=b;
    }
    return chosen;
  }
  return {follow,reset,match,state};
}
