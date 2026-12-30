// Offline comparison of inferred tower profiles. Rebuild with
// node tools/building-profiles.mjs after refreshing coverage-v1.
// Never change the working player shell or the underlying footprint.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {registerHooks} from 'node:module';
const three=new URL('../assets/vendor/three/build/three.module.js',import.meta.url).href;
registerHooks({resolve(spec,context,next){return spec==='three'?{url:three,shortCircuit:true}:next(spec,context)}});
const {previewFinishes}=await import('../src/buildings/architecture/architecture.js');
const {projection}=await import('../src/worlds/earth/geography/projection.js');
const {railView}=await import('../src/worlds/earth/districts/skyline.js');
const {applyFinishes,architecturalTags}=await import('../src/worlds/earth/districts/attributes.js');
const {decodeTile}=await import('../src/worlds/earth/districts/vector.js');
const src=new URL('./_local/workspace/generated/coverage-v1/',import.meta.url);
const dest=new URL('../profiles-v1/',src);
mkdirSync(dest,{recursive:true});
const load=name=>JSON.parse(readFileSync(new URL(name+'.json',src)));
const save=(k,data)=>writeFileSync(new URL(k+'.json',dest),JSON.stringify(data),{mode:0o600});
const {skylineAxis,outlines}=await import('../src/buildings/architecture/towerOutline.js');
const sites=Object.entries(outlines).map(([id,t])=>({
 id,lat:t.lat,lon:t.lon,count:t.sections,curve:t.widths,height:t.widths.at(-1)[0],
 ...(id==='Q14684154'?{key:'2621-6331',name:'Salesforce Tower',architect:'https://pcparch.com/work/salesforce-tower'}:
 {key:'13976-6347',name:'Lotte World Tower',architect:'https://www.kpf.com/project/lotte-world-tower'})
}));
function ringHouse(r,frame,height,lift=0){
 let x=0,z=0,size=0;
 r.forEach(([u,v],i)=>{
   const [p,q]=r[(i+1)%r.length];
   x+=u/r.length;z+=v/r.length;size+=(u*q-v*p)/2;
 });
 const [lat,lon]=frame.coords(x,z);
 const seed=(Math.imul(Math.round(lat*1e5),73856093)^Math.imul(Math.round(lon*1e5),19349663))>>>0;
 return {x,z,rim:[r],size,height,lift,seed,pitched:height<16};
}
for(const site of sites){
 const data=load(site.key),[ox,oz]=site.key.split('-').map(Number);
 const frame=Object.assign(projection(),{span:data.span,ox,oz});
 const [cx,cz]=frame.position(site.lat,site.lon),cells=new Map(),houses=[];
 const tile=await fetch(data.url);
 if(!tile.ok)throw Error('Map '+tile.status);
 const plates=[];
 decodeTile(await tile.arrayBuffer(),0,0,data.span,(layer,type,tags,rings)=>{
   if(layer!=='building'||type!==3||tags.hide_3d)return;
   let last;
   for(const ring of rings){
     const h=ringHouse(ring,frame,+tags.render_height,+tags.render_min_height||0);
     if(h.size<0){last?.rim.push(ring);continue}
     last=undefined;
     if(h.size<1||!(h.height>h.lift)||Math.abs(h.x-cx)>290||Math.abs(h.z-cz)>290)continue;
     applyFinishes(h,tags);h.metadata=architecturalTags(tags);
     if(h.height>=100&&h.size>600&&Math.hypot(h.x-cx,h.z-cz)<50)
       plates.push([h.lift,h.height,Math.round(h.size)]);
     const k=Math.floor(h.x/128)+','+Math.floor(h.z/128);
     if(!cells.has(k))cells.set(k,{houses:[]});
     cells.get(k).houses.push(h);houses.push(h);last=h;
   }
 });
 previewFinishes(cells,frame.coords);
 const target=houses.filter(h=>h.towerSection?.finish?.id===site.id);
 if(target.length!==site.count)throw Error('Review current sections for '+site.name);
 const axis=skylineAxis(target[0]);
 if(!axis||target.some(h=>skylineAxis(h)!==axis))throw Error('Incomplete axis');
 const baseData=JSON.stringify(houses.map(h=>[h.rim,h.height,h.lift,h.levels]));
 function mesh(list,ground=()=>0){
   let m;
   railView({add({geometry:g}){
     const {position:P,color:C,uv:U}=g.attributes,I=g.index.array;
     m={index:Array.from(I),points:Array.from(P.array,(v,i)=>Math.round(100*(v-(i%3===0?cx:i%3===2?cz:0)))),
        colors:Array.from(C.array),bays:Array.from(U.array)};
     g.dispose();
   }},list,ground,h=>h.seed,frame.coords);
   if(!m.points.every(Number.isFinite)||m.index.some(i=>i<0||i>=m.points.length/3))throw Error('Bad mesh');
   return m;
 }
 const straight=houses.map(h=>skylineAxis(h)?{...h,towerSection:{...h.towerSection,axis:null}}:h);
 const before=mesh(straight),after=mesh(houses);
 let checked=0;
 const bases=new Set();
 for(const h of target){
   if(skylineAxis({...h,authored:true})||skylineAxis({...h,detailTier:1}))throw Error('Protected section');
   const vertices=h.rim[0];
   for(const ground of [()=>0,(x,z)=>7+.04*(x-cx)+.03*(z-cz)]){
     const m=mesh([h],ground),pts=new Set();
     for(let i=0;i<m.points.length;i+=3)pts.add(m.points.slice(i,i+3).join(','));
     const y=ground(axis.x,axis.z);
     for(const [x,z] of vertices){
       for(const [d,k] of [[Math.min(0,ground(x,z)-y)-.4,1],...site.curve]){
         if(d>h.height)break;
         const px=axis.x+(x-axis.x)*k,pz=axis.z+(z-axis.z)*k;
         const key=[px-cx,d+y,pz-cz].map(v=>Math.round(100*v));
         if(!pts.has(key.join(','))&&!Array.from(pts).some(p=>p.split(',').every((v,j)=>Math.abs(v-key[j])<=1)))throw Error('Missing joint '+key);
         if(!y&&d<0)bases.add(key.join(','));
         checked++;
       }
     }
   }
 }
 for(const skip of [true,false]){
   const subset=target.map(h=>({...h,towerSection:undefined}));
   if(skip)subset.pop();else subset[0].authored=true;
   previewFinishes(new Map([['0,0',{houses:subset}]]),frame.coords);
   if(subset.some(skylineAxis))throw Error('Partial tower');
 }
 if(baseData!==JSON.stringify(houses.map(h=>[h.rim,h.height,h.lift,h.levels])))throw Error('Source geometry changed');
 Object.assign(site,{plates,url:data.url,tier:3,baseVertices:bases.size,checked,width:site.height*.79,
   center:[site.lat,site.lon],triangles:[before.index.length/3,after.index.length/3]});
 save(site.key,{before,after});
 console.log(site.name,bases.size,checked,site.triangles);
}
save('inventory',sites);
