// Compare the production skyline before and after a resident aerial patch.
// Input comes from building-roofs.py --compare. No imagery is persisted.
import {readFileSync,writeFileSync,mkdirSync,renameSync} from 'node:fs';
import {registerHooks} from 'node:module';
const three=new URL('../assets/vendor/three/build/three.module.js',import.meta.url).href;
registerHooks({resolve(spec,context,next){return spec==='three'?{url:three,shortCircuit:true}:next(spec,context)}});
const {Group}=await import('three');
const {skyline}=await import('../src/worlds/earth/districts/skyline.js');
const {previewFinishes}=await import('../src/buildings/architecture/architecture.js');
const {projection}=await import('../src/worlds/earth/geography/projection.js');
const {roofColours}=await import('../src/buildings/architecture/roofs/roofPatch.js');
const src=new URL('./_local/workspace/generated/coverage-v1/',import.meta.url);
const dest=new URL('../aerial-review-v1/',src);
mkdirSync(dest,{recursive:true});
// Reuse the sampled footprint colours without requesting or retaining imagery.
const replay=process.argv[2]==='--replay'?process.argv[3]:null;
if(replay&&!/^\d+-\d+$/.test(replay))throw Error('Invalid review key');
const saved=replay?JSON.parse(readFileSync(new URL(replay+'.json',dest))):null;
const bytes=saved?null:readFileSync(0),newline=bytes?.indexOf(10);
const {key,w,sources,source}=saved?{...saved,key:replay}:JSON.parse(bytes.subarray(0,newline));
const data=bytes?.subarray(newline+1);
if(!/^\d+-\d+$/.test(key)||!saved&&data.length!==w*w*4||!sources.length)throw Error('Invalid patch');
const area=JSON.parse(readFileSync(new URL('areas.json',src))).find(a=>a.key===key);
const {span,buildings}=JSON.parse(readFileSync(new URL(key+'.json',src)));
const frame=Object.assign(projection(),{span,ox:area.x,oz:area.y});
const inside=(x,z,r)=>{
 let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){
   const [a,b]=r[i],[u,v]=r[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c;
 }return c;
};
const photo=roofColours(frame,inside),cells=new Map();
const center=span/2;
for(const draft of buildings){
  const rim=draft.path.map(r=>r.map(([u,v])=>[u/10,v/10])),ring=rim[0];
  let x=0,z=0,size=0;
  for(let i=0;i<ring.length;i++){
    const [u,v]=ring[i],[a,b]=ring[(i+1)%ring.length];
    size+=(u*b-a*v)/2;x+=u/ring.length;z+=v/ring.length;
  }
  if(size<16||Math.max(Math.abs(x-center),Math.abs(z-center))>440)continue;
  const [y,u]=frame.coords(x,z);
  const seed=(Math.imul(Math.round(y*1e5),73856093)^Math.imul(Math.round(u*1e5),19349663))>>>0;
  const id=Math.floor(x/128)+','+Math.floor(z/128);
  if(!cells.has(id))cells.set(id,{houses:[],roads:[],trees:[],rails:[]});
  cells.get(id).houses.push({id:draft.id,rim,x,z,size,height:draft.height,levels:draft.levels,seed,pitched:draft.height<16});
}
previewFinishes(cells,frame.coords);
const scene=new Group(),tiles=new Map([[key,{data:{cells}}]]);
const renderer=skyline(scene,()=>0,128,new Map(),h=>h.seed,frame,photo);
const mid=Math.floor(center/128);
function bake(){
  renderer.plan(mid,mid,1,tiles,1);
  let steps=0;
  while(renderer.pending&&steps++<5000)renderer.update(1);
  if(renderer.pending||!scene.children.length)throw Error('Incomplete skyline '+key);
  const out={index:[],points:[],colors:[],bays:[]};
  for(const mesh of scene.children){
    const geo=mesh.geometry,{position,color,uv}=geo.attributes;
    const start=out.points.length/3;
    for(const i of geo.index.array)out.index.push(i+start);
    for(const n of position.array)out.points.push(Math.round((n-(out.points.length%3===1?0:center))*100));
    for(const value of color.array)out.colors.push(value);
    for(const value of uv.array)out.bays.push(value);
  }
  return out;
}
const before=bake();
if(saved){
  const paints=new Map(saved.records.map(r=>[r.id,{tile:r.tile,roofEvidence:{location:r.latLon,samples:r.samples,scope:'roof colour'}}]));
  photo.colour=h=>paints.get(h.id);
}
photo.update({geo:[0,0,1/span,1/span],x:0,z:0,source,sources,w,data});
const after=bake();
const equal=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
if(!equal(before.index,after.index)||!equal(before.points,after.points))throw Error('Geometry changed');
if(!equal(before.bays,after.bays))throw Error('Surface pattern changed');
if(saved&&(!equal(saved.before.colors,before.colors)||!equal(saved.after.colors,after.colors)))throw Error('Replayed colours differ');
let changed=0,wall=0;
for(let i=0;i<before.colors.length;i+=3){
  if(before.colors.slice(i,i+3).every((v,j)=>v===after.colors[i+j]))continue;
  changed++;
  if(before.bays[i/3*2+1]!==0&&(before.bays[i/3*2]&31)<8)wall++;
}
const records=[];
let total=0;
for(const {houses} of cells.values())for(const h of houses){
  total++;
  const evidence=photo.colour(h);
  if(evidence)records.push({id:h.id,latLon:evidence.roofEvidence.location,tile:evidence.tile,samples:evidence.roofEvidence.samples});
}
const report={key,name:area.places[0].name,total,sampled:records.length,changed,wall,vertices:after.points.length/3};
console.log(report);
const temp=new URL(key+'.'+process.pid+'.tmp',dest);
writeFileSync(temp,JSON.stringify({before,after,report,records,source,sources,scope:'roof colour',coverageTier:2,trainingEligible:false}),{flag:'wx',mode:0o600});
renameSync(temp,new URL(key+'.json',dest));
renderer.reset();
