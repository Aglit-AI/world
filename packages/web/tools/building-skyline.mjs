// Generate private before/after skyline meshes from the existing draft inventory.
// Uses the vendor import map and the same Three geometry builder as rail travel.
import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs';
import {registerHooks} from 'node:module';
const three=new URL('../assets/vendor/three/build/three.module.js',import.meta.url).href;
registerHooks({resolve(spec,context,next){return spec==='three'?{url:three,shortCircuit:true}:next(spec,context)}});
const {palette,previewFinishes,roofPlant}=await import('../src/buildings/architecture/architecture.js');
const {streetRoof}=await import('../src/worlds/earth/districts/heritage.js');
const {projection}=await import('../src/worlds/earth/geography/projection.js');
const {railView}=await import('../src/worlds/earth/districts/skyline.js');
const src=new URL('./_local/workspace/generated/coverage-v1/',import.meta.url);
const campuses=process.argv.includes('--campuses');
const settlements=process.argv.includes('--settlements');
const fill=process.argv.includes('--roof-fill');
if(Number(fill)+Number(settlements)+Number(campuses)>1)throw Error('Select one sample series');
const dest=new URL(fill?'../usgs-review-v1/':settlements?'../settlement-skyline-v1/':campuses?'../campus-v1/':'../skyline-v1/',src);
mkdirSync(dest,{recursive:true});
const load=name=>JSON.parse(readFileSync(new URL(name,src)));
function save(name,rows){
  const tmp=new URL(name+'.'+process.pid+'.tmp',dest);
  writeFileSync(tmp,JSON.stringify(rows),{mode:0o600,flag:'wx'});
  renameSync(tmp,new URL(name,dest));
}
const chosen=new Set(process.argv.slice(2));
const mesh=chosen.size>0;
const all=settlements||campuses||chosen.has('--all');
const counts=[];
for(const a of load(settlements?'settlements.json':'areas.json')){
  const anchor=campuses&&a.places.find(p=>p.type==='campus');
  if(campuses&&!anchor)continue;
  const name=anchor?anchor.name:a.places[0].name;
  if(mesh&&!all&&!chosen.has(name))continue;
  let data;
  try{data=load(a.key+'.json')}catch(error){
    if(!settlements||error.code!=='ENOENT')throw error;
    counts.push({name,key:a.key,missing:true});
    continue;
  }
  if(fill&&!data.buildings.some(b=>b.roof?.imagery))continue;
  const frame=Object.assign(projection(),{span:data.span,ox:a.x,oz:a.y});
  const cells=new Map(),houses=[];
  const seedFor=h=>h.seed;
  for(const draft of data.buildings){
    const rim=draft.path.map(r=>r.map(([x,z])=>[x/10,z/10])),ring=rim[0];
    let x=0,z=0,size=0;
    for(let i=0;i<ring.length;i++){
      const [u,v]=ring[i],[p,q]=ring[(i+1)%ring.length];
      x+=u/ring.length;z+=v/ring.length;size+=(u*q-v*p)/2;
    }
    if(!(size>0))continue;
    const [lat,lon]=frame.coords(x,z);
    const seed=(Math.imul(Math.round(lat*1e5),73856093)^Math.imul(Math.round(lon*1e5),19349663))>>>0;
    const h={id:draft.id,x,z,rim,size,height:draft.height,levels:draft.levels,seed};
    if(draft.roof){
      // Observed pigment must not override the fitted form or the wall.
      const tile='#'+draft.roof.rgb.map(n=>n.toString(16).padStart(2,'0')).join('');
      const paint={tile,roofEvidence:draft.roof};
      if(fill&&draft.roof.imagery)h.pendingPaint=paint;
      else h.roofPhoto=paint;
    }
    const k=Math.floor(x/128)+','+Math.floor(z/128);
    if(!cells.has(k))cells.set(k,{houses:[]});
    cells.get(k).houses.push(h);houses.push(h);
  }
  // Show an occupied area inside the tile. Keep the camera fixed for both meshes.
  let center,high=0;
  for(const cell of cells.values()){
    const list=cell.houses;
    const score=(fill?list.filter(h=>h.pendingPaint):list).reduce((v,h)=>v+Math.min(32,h.height)*Math.min(520,h.size),0);
    const {x,z}=list[0];
    if(score>high&&Math.min(x,z,data.span-x,data.span-z)>240){center=[x,z];high=score}
  }
  // Use the same tile on both sides, moving inward at tile edges.
  if(anchor)center=frame.position(anchor.lat,anchor.lon).map(v=>Math.max(115,Math.min(data.span-115,v)));
  if(settlements&&!center&&houses.length){
    const largest=houses.reduce((left,right)=>left.size>right.size?left:right);
    center=[largest.x,largest.z];
  }
  const [cx,cz]=center||[data.span/2,data.span/2];
  const block=houses.filter(h=>Math.abs(h.x-cx)<290&&Math.abs(h.z-cz)<290);
  function bake(){
    let geometry;
    railView({add(mesh){geometry=mesh.geometry}},block,()=>0,seedFor,frame.coords);
    if(!geometry)return null;
    const {position,color,uv}=geometry.attributes;
    const result={index:Array.from(geometry.index.array),points:Array.from(position.array,(v,i)=>Math.round(100*(v-(i%3===0?cx:i%3===2?cz:0)))),
      colors:Array.from(color.array),bays:Array.from(uv.array)};
    geometry.dispose();
    return result;
  }
  let before=mesh&&!campuses&&!fill?bake():null;
  for(const h of houses)h.pitched=h.height<16;
  previewFinishes(cells,frame.coords);
  if(campuses){
    const places=new Set(houses.map(h=>h.streetscape?.place).filter(p=>p?.campus));
    const originals=new Map();
    for(const place of places){originals.set(place,place.campus);place.campus=undefined}
    before=bake();
    for(const [place,core] of originals)place.campus=core;
  }
  const report={name,key:a.key,footprints:houses.length,wallRule:0,roofRule:0,roofSample:0,gable:0,hip:0,flat:0,plant:0,unchanged:0};
  if(campuses)Object.assign(report,{core:0,coreRoof:0,coreWall:0});
  for(const h of houses){
    const look=palette(h.roofPhoto?{...h,roofPhoto:undefined}:h,h.seed%4,h.seed,frame.coords);
    if(campuses&&look.campusStyle){
      report.core++;
      if(look.wallTier===3)report.coreWall++;
      if(look.roofTier===3)report.coreRoof++;
      report.example??=a.key+'/'+h.id;
    }
    const form=look.roofHint&&streetRoof(h,look.mode||'simple',look.roofHint);
    if(form)report[form.kind]++;
    if(look.wallTier===3)report.wallRule++;
    if(h.roofPhoto||h.pendingPaint)report.roofSample++;
    else if(look.roofTier===3)report.roofRule++;
    if(!h.pitched&&(!look.mode||look.mode==='flat')&&roofPlant(h,h.seed))report.plant++;
    if(look.wallTier!==3&&look.roofTier!==3&&!h.roofPhoto&&!h.pendingPaint)report.unchanged++;
  }
  if(settlements)Object.assign(report,{source:data.url,view:frame.coords(cx,cz),inFrameArea:block.length,
    roofsFrom:data.imagery?.provider,imagery:data.imagery?[...new Set([...data.imagery.urls,...data.buildings.flatMap(b=>b.roof?.imagery?.urls||[])])]:undefined,example:houses[0]?.id});
  if(fill){
    before=bake();
    for(const h of houses)if(h.pendingPaint)h.roofPhoto=h.pendingPaint;
    const after=bake();
    for(const field of ['points','index','bays']){
      const b=before[field],c=after[field];
      if(c.length!==b.length||c.some((v,i)=>v!==b[i]))throw Error('Changed '+field+' for '+name);
    }
    const added=houses.filter(h=>h.pendingPaint).length;
    Object.assign(report,{added,previous:report.roofSample-added,width:330,center:frame.coords(cx,cz)});
    counts.push(report);
    save(a.key+'.json',{report,before,after});
    continue;
  }
  counts.push(report);
  if(mesh)save(a.key+'.json',{report,cx,cz,footprints:block.length,before,after:bake()});
}
if(fill)save('pairs.json',counts);
else if(!mesh||all)save('inventory.json',counts);
const sums={};
for(const r of counts)for(const [k,v] of Object.entries(r))if(typeof v==='number')sums[k]=(sums[k]||0)+v;
console.log(counts.length,sums);
if(mesh&&!all)console.log(counts);
