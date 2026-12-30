// Review the same public vector revisions as the footprint inventory.
// Preserve raised geometry and tags separately from the draft plan registry.
import {readFileSync,writeFileSync,renameSync,mkdirSync,existsSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {setTimeout as wait} from 'node:timers/promises';
const three=new URL('../assets/vendor/three/build/three.module.js',import.meta.url).href;
registerHooks({resolve(spec,context,next){return spec==='three'?{url:three,shortCircuit:true}:next(spec,context)}});
const {decodeTile}=await import('../src/worlds/earth/districts/vector.js');
const {metres,applyFinishes,architecturalTags}=await import('../src/worlds/earth/districts/attributes.js');
const {projection}=await import('../src/worlds/earth/geography/projection.js');
const {previewFinishes,palette}=await import('../src/buildings/architecture/architecture.js');
const {neighborhoodGrid,gridPosition}=await import('../src/worlds/earth/districts/neighborhoodGrid.js');
const {inflateSync}=await import('node:zlib');
const readPack=id=>inflateSync(readFileSync(new URL('../src/worlds/earth/districts/heightGrid/'+id+'.bin',import.meta.url)));
const {estimateHeights}=await import('../src/worlds/earth/districts/heightEstimates.js');
const {reviewedShells}=await import('../src/buildings/architecture/houseDistricts.js');
const src=new URL('./_local/workspace/generated/coverage-v1/',import.meta.url);
const dest=new URL('../vector-review-v1/',src);
mkdirSync(dest,{recursive:true});
function save(key,data){
 const out=new URL(key,dest),tmp=new URL(key+'.'+process.pid,dest);
 writeFileSync(tmp,data,{flag:'wx',mode:0o600});
 renameSync(tmp,out);
}
const read=k=>JSON.parse(readFileSync(new URL(k+'.json',src)));
const tiles=new Map();
for(const a of [...read('areas'),...read('settlements')]){
 if(!tiles.has(a.key))tiles.set(a.key,{...a,places:[]});
 tiles.get(a.key).places.push(...a.places);
}
const inventory=[],pairs=[];
const {railView}=await import('../src/worlds/earth/districts/skyline.js');
const views=process.argv.includes('--views');
for(const {key,x:ox,y:oz,places} of tiles.values()){
 if(views&&!['London','Beijing','Berlin','Auckland','Dubai','Johannesburg','Hong Kong','Buenos Aires','Bengaluru','Cape Town','Chicago','Helsinki','Denver','Istanbul','Singapore','Tokyo','Seoul','Paris','Toronto','Warsaw','Kuala Lumpur','Amsterdam','San Francisco','Bangkok','New York','Sydney','Moscow','Mexico City','São Paulo','Jakarta','Taipei','Shanghai','Shenzhen','Barcelona','Madrid','Stockholm','Dublin','Edinburgh','Vancouver','Hamburg'].includes(places[0].name))continue;
 const {url,span,buildings}=read(key);
 const uri=new URL(url);
 if(uri.origin!=='https://tiles.openfreemap.org'||!uri.pathname.endsWith('/14/'+ox+'/'+oz+'.pbf'))throw Error(key);
 const file=uri.pathname.split('/')[2]+'-'+key+'.pbf';
 const path=new URL(file,dest);
 if(!existsSync(path)){
   if(process.argv.includes('--cached'))continue;
   await wait(520);
   try{
     const res=await fetch(url,{signal:AbortSignal.timeout(12000)});
     if(res.status===429){console.warn('rate limit');break}
     if(!res.ok)throw Error(res.status);
     const buf=await res.arrayBuffer();
     decodeTile(buf,0,0,span,()=>{});
     save(file,Buffer.from(buf));
   }catch(e){console.warn(key,e.message);continue}
 }
 if(process.argv.includes('--fetch')){if(inventory.push(key)%50===0)console.log(inventory.length);continue}
 const frame=Object.assign(projection(),{ox,oz,span});
 const r={key,name:places[0].name,country:places.find(p=>p.country)?.country,lat:places[0].lat,lon:places[0].lon,
   drafts:buildings.length,total:0,raised:0,mappedWall:0,mappedDeck:0,regionalWall:0,regionalDeck:0,untouched:0,raisedGap:0,raisedWall:0,raisedDeck:0,raisedImproved:0,thin:0,url};
 const cells=new Map(),houses=[],review=reviewedShells(ox,oz);
 decodeTile(Uint8Array.from(readFileSync(path)).buffer,0,0,span,(layer,type,tags,paths)=>{
   if(layer!=='building'||type!==3||tags.hide_3d)return;
   const explicit=metres(tags.height??tags['building:height']);
   const mapped=explicit||metres(tags.render_height);
   const lift=metres(tags.min_height??tags['building:min_height'])??metres(tags.render_min_height)??0;
   const levels=Number(tags['building:levels']??tags['building:storeys']??tags['building:stories']??tags.levels);
   let house;
   for(const ring of paths){
     if(ring.length<3)continue;
     let x=0,z=0,size=0;
     ring.forEach(([a,b],i)=>{const [c,d]=ring[(i+1)%ring.length];size+=(a*d-b*c)/2;x+=a/ring.length;z+=b/ring.length});
     if(size<0){house?.rim.push(ring);continue}
     house=null;
     if(size<.15||size<1&&!(mapped>=4)||x<0||z<0||x>=span||z>=span)continue;
     const floors=levels>0?Math.min(200,Math.round(levels)):size<105?1:size<330?2:Math.min(6,Math.round(Math.sqrt(size)/10));
     const unknown=!explicit&&(!mapped||mapped===5);
     const height=Math.min(850,Math.max(3,unknown&&levels>0?levels*3.2+1:mapped>0?mapped:3.15*floors+1.25));
     if(size<10&&height<9)continue;
     const [lat,lon]=frame.coords(x,z);
     const seed=(Math.imul(Math.round(lat*1e5),73856093)^Math.imul(Math.round(lon*1e5),19349663))>>>0;
     house={x,z,size,height,unknown,previewPart:!!tags['building:part'],lift:Math.min(height-.1,lift),seed,rim:[ring],pitched:height<16,
       shape:tags['roof:shape']||tags['building:roof:shape'],roofHeight:metres(tags['roof:height']),metadata:architecturalTags(tags)};
     if(levels>0)house.levels=floors;
     if(review)house.reviewedShell=review(ring,tags,0,0,span);
     applyFinishes(house,tags);
     const k=Math.floor(x/128)+','+Math.floor(z/128);
     if(!cells.has(k))cells.set(k,{houses:[]});
     cells.get(k).houses.push(house);houses.push(house);
   }
 });
 const estimates=[];
 const grid=await neighborhoodGrid(ox,oz,readPack);
 r.gridHeights=0;
 await estimateHeights(cells,true,(h,agree,votes,refs,extended,mean)=>{
   if(mean){
     const center=frame.coords(h.x,h.z);
     estimates.push({center,area:h.size,height:h.height,storeys:h.estimate,
       grid:'GHS-BUILT-H R2023A ANBH 2018 / 400 m',cell:gridPosition(...center),mean});
     r.gridHeights++;
     return;
   }
   estimates.push({center:frame.coords(h.x,h.z),area:h.size,height:h.height,storeys:h.estimate,
     radius:extended?160:80,votes,peers:refs.length});
 },null,grid?h=>grid(...frame.coords(h.x,h.z)):null);
 r.heightEstimates=estimates.length;
 save(key+'-heights.json',JSON.stringify({source:url,component:'height',tier:3,estimates}));
 previewFinishes(cells,frame.coords);
 const improved=[],details=[];
 for(const h of houses){
   const look=palette(h,h.seed%4,h.seed,frame.coords);
   if(h.size<10&&(look.wallTier===3||look.roofTier===3)){
     if(h.colour&&look.wallTier===3||h.tile&&look.roofTier===3)throw Error('Small surface overlap '+key);
     details.push({center:frame.coords(h.x,h.z),outline:h.rim,lift:h.lift,height:h.height,
       wall:h.colour||null,roof:h.tile||null,estimatedWall:look.wallTier===3?look.coat:null,
       estimatedRoof:look.roofTier===3?look.tile:null,source:url,tier:3});
   }
   if(h.lift){
     if(!h.colour&&look.wallTier===3)r.raisedWall++;
     if(!h.tile&&look.roofTier===3)r.raisedDeck++;
     if(h.colour&&look.wallTier===3||h.tile&&look.roofTier===3)throw Error('Mapped overlap '+key);
     if(look.wallTier===3||look.roofTier===3){
       improved.push(h);r.raisedImproved++;
       if(h.height-h.lift<3)r.thin++;
     }
   }
   r.total++;
   if(h.lift)r.raised++;
   if(h.colour)r.mappedWall++;
   else if(look.wallTier===3)r.regionalWall++;
   if(h.tile)r.mappedDeck++;
   else if(look.roofTier===3)r.regionalDeck++;
   if(!h.colour&&!h.tile&&look.wallTier!==3&&look.roofTier!==3){
     r.untouched++;
     if(h.lift)r.raisedGap++;
   }
 }
 r.smallFinishes=details.length;
 if(details.length)save(key+'-details.json',JSON.stringify({span,ox,oz,sources:details}));
 if(improved.length){
   const sources=improved.map(h=>{
     const look=palette(h,h.seed%4,h.seed,frame.coords);
     return {center:frame.coords(h.x,h.z),outline:h.rim,lift:h.lift,height:h.height,
       wall:h.colour||null,roof:h.tile||null,estimatedWall:look.wallTier===3?look.coat:null,
       estimatedRoof:look.roofTier===3?look.tile:null,source:url,tier:3};
   });
   save(key+'-raised.json',JSON.stringify({span,ox,oz,sources}));
 }
 if(views&&improved.length){
   const score=h=>Math.sqrt(h.size)*Math.min(60,h.height-h.lift+3);
   const target=improved.reduce((a,b)=>score(a)>score(b)?a:b);
   const {x:cx,z:cz}=target;
   const width=Math.min(510,Math.max(145,target.height*2.2,Math.sqrt(target.size)*4));
   const block=houses.filter(h=>Math.abs(h.x-cx)<width*.85&&Math.abs(h.z-cz)<width*.85);
   function bake(){
     let m;
     railView({add(mesh){
       const g=mesh.geometry,{position,color,uv}=g.attributes;
       m={index:Array.from(g.index.array),points:Array.from(position.array,(v,i)=>Math.round(100*(v-(i%3===0?cx:i%3===2?cz:0)))),
         colors:Array.from(color.array),bays:Array.from(uv.array)};
       g.dispose();
     }},block,()=>0,h=>h.seed,frame.coords);
     return m;
   }
   const after=bake();
   for(const h of block)delete h.raisedContext;
   const before=bake();
   if(before.index.length!==after.index.length||before.index.some((n,i)=>[0,1,2].some(j=>before.points[n*3+j]!==after.points[after.index[i]*3+j])))throw Error('Geometry '+key);
   save(key+'.json',JSON.stringify({before,after}));
   pairs.push({...r,width,center:frame.coords(cx,cz)});
 }
 inventory.push(r);
}
if(views)save('pairs.json',JSON.stringify(pairs));
else if(!process.argv.includes('--fetch'))save(process.argv.includes('--cached')?'partial.json':'inventory.json',JSON.stringify(inventory));
console.log(inventory.length);
