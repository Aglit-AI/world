// Exercise the real World street paint, appearance and wall material paths.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
registerHooks({resolve(specifier,context,next){
  if(specifier==='three')return {shortCircuit:true,url:new URL('../assets/vendor/three/build/aglit.module.js',import.meta.url).href};
  return next(specifier,context);
}});
const {requestPaint,attachPaint}=await import('../src/berkeley/roofArchive.js');
const {facadeHint,facadeShade}=await import('../src/berkeley/bmat.js');
const {wallFinish}=await import('../src/worlds/earth/architecture/wallDetail.js');
const {palette}=await import('../src/worlds/earth/architecture/architecture.js');
const {projection}=await import('../src/worlds/earth/geography/projection.js');
const frame=projection();frame.center(51.51376,-.12697);
const i=Math.floor(frame.ox),j=Math.floor(frame.oz),span=frame.span;
const original=globalThis.fetch;
globalThis.fetch=async url=>new Response(await readFile(url));
try{
 const paint=await requestPaint(i,j);
 assert(paint?.facades,'Seven Dials pack');
 const {data,slot}=paint.facades;
 const houses=[];
 for(let p=data.getUint32(slot*4,true);p<data.getUint32(slot*4+4,true);p+=6){
   const code=data.getUint8(p+4)&15;
   if(code!==1)continue;
   const xy=data.getUint32(p,true),size=2**((xy>>>24)/15);
   if(size<40||size>380)continue;
   const x=((xy&4095)+.5)*span/4096,z=(((xy>>12)&4095)+.5)*span/4096;
   const r=Math.sqrt(size)/2;
   houses.push({x,z,size,rim:[[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]]],height:12,seed:41});
 }
 await attachPaint([{houses}],paint,0,0,span,frame.coords);
 const h=houses.find(h=>facadeHint(h));
 assert(h,'London brick match');
 assert.equal(wallFinish(h),6);
 assert.equal(palette(h,1,h.seed,frame.coords).coat,facadeShade(h,h.seed));
 assert.equal(wallFinish({...h,metadata:{'building:material':'stone'}}),3);
 assert(!facadeHint({...h,authored:true}));
 assert.equal(requestPaint(0,0),undefined);
 console.log('World paint + palette + wall finish passed on London',i,j,'using a synthetic ring keyed to a real brick record');
}finally{globalThis.fetch=original}
