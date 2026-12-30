// Run after tools/index-world-art.mjs or a renderer change.
// Read the same immutable record pages as artLibrary.js. Leave the previous
// tree live until every currently indexed object has a projected outline.
import {outline} from './art-outline.mjs';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync,existsSync,renameSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {outdoorArt,attachedStops} from '../src/worlds/earth/districts/outdoorArt.js';
const dir=process.argv[2]||fileURLToPath(new URL('../assets/art-index/',import.meta.url));
const read=k=>JSON.parse(readFileSync(join(dir,k+'.json'),'utf8'));
const catalog=read('directory'),draws=new Map(),rows=[],seen=new Set();
const unit=2**31;
function insert(id,[lat,lon],rings){
  if(seen.has(id)||!rings?.length)throw Error('Missing or duplicate outline '+id);
  seen.add(id);
  const x=(lon+180)*unit/360,y=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*unit/2;
  const size=unit/(40075016.686*Math.cos(lat*Math.PI/180));
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
  const paths=rings.map(ring=>{
    if(ring.length<3)throw Error('Invalid ring '+id);
    return ring.flatMap(([u,v])=>{
      l=Math.min(l,x+u*size);r=Math.max(r,x+u*size);
      t=Math.min(t,y+v*size);b=Math.max(b,y+v*size);
      return [Math.round(u*1000),Math.round(v*1000)];
    });
  });
  if(!(r>l&&b>t&&Number.isFinite(l+t+r+b)))throw Error('Invalid bounds '+id);
  rows.push([[Math.floor(l),Math.floor(t),Math.ceil(r),Math.ceil(b)],id,lat,lon,paths]);
}
for(let i=0;i<Math.ceil(catalog.total/catalog.chunk);i++){
  const revision=catalog.recordPages?.[i];
  const page=read((revision?'rev-'+revision+'/':catalog.folder||'')+'p'+i);
  for(const [id,work] of page){
    const kind=work.model;
    if(!draws.has(kind))draws.set(kind,(await import('../src/worlds/earth/districts/'+kind+'Models.js'))[kind]);
    insert(id,work.center,outline(draws.get(kind),id,work));
  }
  if(i%10===9)console.log(rows.length,'regional outlines');
}
const core=JSON.parse(readFileSync(new URL('./art-footprint-core.json',import.meta.url),'utf8'));
for(const [id,w] of Object.entries(outdoorArt))insert(id,w.center,core[id]?.rings);
for(const [id,[,center]] of Object.entries(attachedStops))insert(id,center,core[id]?.rings);
if(rows.length!==catalog.artDetail.count)throw Error('Artwork count changed');
const digest=s=>createHash('sha256').update(s).digest('hex').slice(0,20);
const folder=join(dir,'outlines');
mkdirSync(folder,{recursive:true});
let count=0,bytes=0;
function page(data){
  const json=JSON.stringify(data),key=digest(json),file=join(folder,key+'.json');
  if(!existsSync(file))writeFileSync(file,json,{flag:'wx'});
  if(readFileSync(file,'utf8')!==json)throw Error('Incomplete page '+key);
  count++;bytes+=json.length;
  return key;
}
// Split by larger geographic extent. Bounds contain complete geometry, so
// a long wall or a pyramid remains visible when the center is offscreen.
function branch(list){
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
  for(const [[a,c,d,e]] of list){l=Math.min(a,l);t=Math.min(c,t);r=Math.max(d,r);b=Math.max(e,b)}
  const bounds=[l,t,r,b];
  if(list.length<=24)return [[bounds,page({rows:list})]];
  const k=r-l>b-t?0:1;
  list.sort(([a],[b])=>a[k]+a[k+2]-b[k]-b[k+2]);
  const m=list.length>>1;
  const children=branch(list.slice(0,m)).concat(branch(list.slice(m)));
  return children.length<16?children:[[bounds,page({children})]];
}
const children=branch(rows);
if(read('directory').revision!==catalog.revision)throw Error('Catalog changed during export');
const next=join(folder,'.next-'+process.pid);
writeFileSync(next,JSON.stringify({revision:catalog.revision,count:rows.length,children}));
renameSync(next,join(folder,'index.json'));
console.log(rows.length,'footprints,',count,'pages,',bytes,'bytes');
