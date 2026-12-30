// Private bulk drafts. One z14 tile per atlas anchor. No writes to the live registry.
import {musicCities} from '../src/audio/musicCities.js';
import {popularAreas} from '../src/worlds/earth/districts/popularAreas.js';
import {projection,N} from '../src/worlds/earth/geography/projection.js';
import {decodeTile} from '../src/worlds/earth/districts/vector.js';
import {stockPlan} from '../src/worlds/earth/districts/stockPlan.js';
import {mkdirSync,writeFileSync,renameSync,existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {setTimeout as wait} from 'node:timers/promises';
const root=new URL('./_local/workspace/generated/coverage-v1/',import.meta.url);
mkdirSync(root,{recursive:true});
function save(name,data){
  const tmp=new URL(name+'.'+process.pid+'.tmp',root);
  writeFileSync(tmp,JSON.stringify(data),{flag:'wx',mode:0o600});
  renameSync(tmp,new URL(name,root));
}
const places=[...musicCities].map(([name,[,lat,lon]])=>[lat,lon,name.replace(/(^| )\p{L}/gu,s=>s.toUpperCase()),'city']);
for(const [lat,lon,name,kind] of popularAreas)
 if(kind==='Campuses'||/university|college|· MIT$|Stanford · Main Quad|UC Berkeley · Memorial Glade|USC · Bovard|UC Davis · Water Tower/i.test(name))
   places.push([lat,lon,name,'campus']);
places.push([34.1377,-118.1253,'Caltech','campus'],[37.7897,-122.3969,'Salesforce Tower vicinity','district'],[37.5125,127.1026,'Lotte World Tower vicinity','district']);
// GeoNames cities15000, one large populated place per represented code.
// Keep this independent of the photo/artist sample list. Both reuse exact tiles.
const settlements=process.argv.includes('--settlements');
const academic=process.argv.includes('--academic');
const anchors=academic?JSON.parse(readFileSync(new URL('../campus-references-v1.json',root)))
  .map(([lat,lon,name])=>[lat,lon,name,'campus']):
  settlements?JSON.parse(readFileSync(new URL('../settlements-v1.json',root))):places;
const template=(await (await fetch('https://tiles.openfreemap.org/planet',{signal:AbortSignal.timeout(10000)})).json()).tiles[0];
if(!template.startsWith('https://tiles.openfreemap.org/planet/'))throw Error('Unexpected tile host');
const tiles=new Map();
for(const [lat,lon,name,type,country,geoname] of anchors){
  const frame=projection();frame.center(lat,lon);
  const x=Math.floor(frame.ox),y=Math.floor(frame.oz),key=x+'-'+y;
  if(!tiles.has(key))tiles.set(key,{x,y,key,places:[]});
  tiles.get(key).places.push({lat,lon,name,type,country,geoname});
}
save(academic?'academic.json':settlements?'settlements.json':'areas.json',[...tiles.values()]);
// Some tile features repeat a footprint. Retain the alternatives privately
// without counting a second building or claiming either height as measured.
function unique(data){
 const ids=new Map();
 for(const b of data.buildings){
   const prior=ids.get(b.id);
   if(!prior){ids.set(b.id,b);continue}
   if(JSON.stringify(prior.path)!==JSON.stringify(b.path))throw Error('Draft key collision');
   if(prior.height!==b.height||prior.levels!==b.levels||prior.plan?.type!==b.plan?.type)
     (prior.alternatives??=[]).push({height:b.height,levels:b.levels,plan:b.plan});
 }
 data.buildings=[...ids.values()];
 return data;
}
function make(buf,area){
 const {x,y}=area,span=40075016.686/N/Math.cosh(Math.PI*(1-2*(y+.5)/N));
 const drafts=[],ways=[];
 decodeTile(buf,0,0,span,(layer,type,tags,paths)=>{
   if(layer!=='building'||type!==3||tags.hide_3d||+tags.render_min_height>0||tags['building:part'])return;
   let host;
   for(const ring of paths){
     if(ring.length<3)continue;
     let size=0;
     ring.forEach(([a,b],i)=>{const [c,d]=ring[(i+1)%ring.length];size+=(a*d-b*c)/2});
     if(size<0){host?.rim.push(ring);continue}
     host=null;
     if(size<16||ring.some(([a,b])=>a<0||b<0||a>=span||b>=span))continue;
     const h=Number(tags.height||tags.render_height),f=Number(tags['building:levels']||tags.levels);
     const levels=Math.max(1,Math.min(200,Math.round(f>0?f:h>5?h/3.55:size<105?1:size<330?2:Math.min(6,Math.sqrt(size)/10))));
     host={rim:[ring],size,levels,height:h>0&&h!==5?h:levels*3.2+1,use:tags.building||'unknown'};
     ways.push(host);
   }
 });
 for(const {rim,size,levels,height,use} of ways){
   const ring=rim[0],edges=ring.map(([a,b],i)=>{
     const [c,d]=ring[(i+1)%ring.length],l=Math.hypot(c-a,d-b);
     return {i,l,m:(a+c)/2,n:(b+d)/2,u:(c-a)/l,v:(d-b)/l};
   }).filter(e=>e.l>=4.5).sort((a,b)=>b.l-a.l);
   const path=rim.map(r=>r.map(([a,b])=>[Math.round(a*10),Math.round(b*10)]));
   const id=createHash('sha256').update(area.key+JSON.stringify(path)).digest('hex').slice(0,20);
   let plan;
   if(size>=46&&height>=levels*2.95&&ring.length<=120){
    for(const {i,m,n,u,v} of edges.slice(0,4)){
      const local=rim.map(r=>r.map(([a,b])=>[(a-m)*u+(b-n)*v,(b-n)*u-(a-m)*v]));
      const p=stockPlan(local,levels,use,parseInt(id.slice(0,8),16));
      if(p&&(!plan||p.depth*p.half>plan.depth*plan.half))plan={...p,edge:i};
    }
   }
   drafts.push({id,path,levels,height,coverageTier:plan?3:4,plan});
 }
 return unique({span,buildings:drafts});
}
for(const a of tiles.values()){
 const file=a.key+'.json';
 if(existsSync(new URL(file,root))){
   if(academic)continue;
   const data=JSON.parse(readFileSync(new URL(file,root)));
   const n=data.buildings.length;
   unique(data);
   if(n!==data.buildings.length)save(file,data);
   continue;
 }
 const url=template.replace('{z}',14).replace('{x}',a.x).replace('{y}',a.y);
 try{
  const res=await fetch(url,{signal:AbortSignal.timeout(12000)});
  if(res.status===429){console.warn('Rate limited',a.key);break}
  if(!res.ok)throw Error('HTTP '+res.status);
  const output=make(await res.arrayBuffer(),a);
  save(file,{url,attribution:'OpenFreeMap / OpenMapTiles / © OpenStreetMap contributors, ODbL',revision:2,trainingEligible:false,...output});
  console.log(a.key,a.places[0].name,output.buildings.length);
 }catch(e){console.warn(a.key,e.message)}
 await wait(settlements?550:220);
}