// Run after refreshing the private aerial sample inventory. Write only
// derived colors and opaque footprint identifiers to the game directory.
import {readFileSync,writeFileSync,mkdirSync,renameSync} from 'node:fs';
import {roofKey,readPaint,providers} from '../src/worlds/earth/districts/roofArchive.js';
const root=new URL('./_local/workspace/generated/coverage-v1/',import.meta.url);
const dest=new URL('../src/worlds/earth/districts/roofColors/',import.meta.url);
const load=f=>JSON.parse(readFileSync(new URL(f,root)));
function save(file,data){
  const target=new URL(file,dest);
  try{if(readFileSync(target).equals(Buffer.from(data)))return}
  catch(error){if(error.code!=='ENOENT')throw error}
  const tmp=new URL(file+'.'+process.pid+'.tmp',dest);
  writeFileSync(tmp,data,{flag:'wx'});
  renameSync(tmp,new URL(file,dest));
}
mkdirSync(dest,{recursive:true});
const sources={
  USGS:['https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/16/'],
  GSI:['https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/16/'],
  IGN:['https://data.geopf.fr/wms-r/wms','ORTHOIMAGERY.ORTHOPHOTOS'],
  pdok:['https://service.pdok.nl/hwh/luchtfotorgb/wms/v1_0','Actueel_ortho25'],
  pnoa:['https://www.ign.es/wms-inspire/pnoa-ma','OI.OrthoimageCoverage'],
  swissimage:['https://wms.geo.admin.ch/','ch.swisstopo.images-swissimage']
};
function validSource(raw,provider,x,y){
  const [base,layer]=sources[provider];
  if(layer){
    const u=new URL(raw),step=40075016.68557849/16384;
    const left=(x-8192)*step,top=(8192-y)*step;
    const bounds=u.searchParams.get('BBOX')?.split(',').map(Number);
    if(bounds?.length!==4||![left,top-step,left+step,top].every((v,i)=>Math.abs(v-bounds[i])<.001))return false;
    if(u.searchParams.get('WIDTH')!=='1536'||u.searchParams.get('HEIGHT')!=='1536')return false;
    return u.origin+u.pathname===base&&u.searchParams.get('LAYERS')===layer&&
      u.searchParams.get('REQUEST')==='GetMap'&&u.searchParams.get('CRS')==='EPSG:3857';
  }
  if(!raw.startsWith(base))return false;
  const suffix=raw.slice(base.length);
  if(!(provider==='GSI'?/^\d+\/\d+\.jpg$/:/^\d+\/\d+$/).test(suffix))return false;
  const [a,b]=raw.slice(base.length).replace(/\.jpg$/,'').split('/').map(Number);
  const [i,j]=provider==='USGS'?[b,a]:[a,b];
  return Math.floor(i/4)===x&&Math.floor(j/4)===y;
}
const tiles=[],counts={};
let total=0,skipped=0;
// A district outside the atlas can have a separately sampled inventory.
// Keep its checked pack available on hosts without the private inputs.
const areas=load('areas.json');
// Adjacent Berkeley blocks are surveyed separately from atlas anchors.
for(const x of [2626,2627,2628])for(const y of [6326,6327]){
  const key=x+'-'+y;
  if(areas.some(a=>a.key===key))continue;
  try{readFileSync(new URL(key+'.json',root))}
  catch(error){
    if(error.code!=='ENOENT')throw error;
    const data=readFileSync(new URL(key+'.bin',dest));
    const rows=readPaint(new Uint8Array(data).buffer,x,y);
    tiles.push(x*16384+y);
    counts.USGS=(counts.USGS||0)+rows.size;total+=rows.size;
    continue;
  }
  areas.push({key,x,y});
}
const faret='14536-6450';
if(!areas.some(a=>a.key===faret)){
  const file='../tachikawa-14536-6450-v1/'+faret+'.json';
  try{
    readFileSync(new URL(file,root));
    areas.push({key:faret,x:14536,y:6450,file});
  }catch(error){
    if(error.code!=='ENOENT')throw error;
    const data=readFileSync(new URL(faret+'.bin',dest));
    const rows=readPaint(new Uint8Array(data).buffer,14536,6450);
    tiles.push(14536*16384+6450);
    counts.GSI=rows.size;total+=rows.size;
  }
}
for(const {key,x,y,file} of areas){
  const area=load(file??key+'.json');
  const provider=area.imagery?.provider,code=providers.indexOf(provider);
  if(code<0)continue;
  const header=code===0?12:13;
  const rows=new Map();
  for(const h of area.buildings){
    if(!h.roof||h.coverageTier<3||h.authored||h.tile)continue;
    const {samples,rgb,coverageTier,scope}=h.roof;
    const meta=h.roof.imagery??area.imagery;
    if(scope!=='roof colour'||coverageTier!==2||samples<9||samples>65535||
       meta.provider!==provider||!meta.urls?.length||
       !meta.urls.every(u=>validSource(u,provider,x,y))||
       !/^[a-f0-9]{20}$/.test(h.id)||rgb.length!==3||!rgb.every(n=>Number.isInteger(n)&&n>=0&&n<=255))throw Error(key);
    const k=roofKey(h.path,0,0,4096/(area.span*10),.2);
    if(!k){skipped++;continue}
    if(rows.has(k))throw Error('Ambiguous ring '+key);
    rows.set(k,h);
  }
  if(!rows.size)continue;
  const out=Buffer.alloc(header+23*rows.size);
  out.write(code?'RPF2':'RPF1');out.writeUInt16BE(x,4);out.writeUInt16BE(y,6);out.writeUInt32BE(rows.size,8);
  if(code)out.writeUInt8(code,12);
  let p=header;
  for(const [k,h] of rows){
    const [a,b]=k.split(':').map(Number);
    out.writeInt32BE(a,p);out.writeUInt32BE(b,p+4);
    out.set(h.roof.rgb,p+8);out.writeUInt16BE(h.roof.samples,p+11);
    out.write(h.id,p+13,10,'hex');p+=23;
  }
  const tones=readPaint(out.buffer,x,y);
  for(const [k,h] of rows){
    const r=tones.get(k);
    if(r.provider!==provider||r.id!==key+'/'+h.id||r.samples!==h.roof.samples||r.tile!=='#'+Buffer.from(h.roof.rgb).toString('hex'))throw Error(key);
  }
  counts[provider]=(counts[provider]||0)+rows.size;
  save(key+'.bin',out);
  tiles.push(x*16384+y);total+=rows.size;
}
save('../roofTiles.js','// Generated by tools/building-roof-packs.mjs\nexport const roofTiles=new Set('+JSON.stringify(tiles.sort((a,b)=>a-b))+');\n');
console.log({tiles:tiles.length,total,skipped,counts});

