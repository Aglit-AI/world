import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {regionalTrim} from '../src/worlds/earth/streets/regionalTrim.js';
const three=new URL('../assets/vendor/three/build/three.module.js',import.meta.url).href;
const hooks=registerHooks({resolve(id,ctx,next){return next(id==='three'?three:id,ctx)}});
const {streetfront}=await import('../src/worlds/earth/streets/streetfront.js');
const {districtLook}=await import('../src/buildings/architecture/buildingRegions.js');
const {palette}=await import('../src/buildings/architecture/architecture.js');
hooks.deregister();
function draw(name,facade,extra={}){
  const boxes=[],glass=[],sheet={v:[],uv:[],c:[]};
  streetfront({height:10,size:120,seed:123,edgeIndex:1,entryEdge:0,streetscape:{},...extra},
    {x:0,z:0,u:12,v:0,l:12,sign:1,wall:10,base:0,levels:3,ground:()=>0,yaw:0,
     box:(...row)=>boxes.push(row),glazedBay:(...row)=>glass.push(row),
     coat:'#cccccc',sheet,signs:[],localPaint:{name,facade,trim:'#554433'}});
  return {boxes,glass,sheet};
}
const src=readFileSync(new URL('../src/buildings/architecture/buildingRegions.js',import.meta.url),'utf8');
const groups=JSON.parse(src.split('const groups=')[1].split('];')[0].replace(/,\s*$/,'')+']');
for(const [name,,row] of groups){
  const facade=row[6],plain=draw('',facade),local=draw(name,facade);
  assert.ok(regionalTrim(name,123),name);
  assert.notDeepEqual(local.boxes,plain.boxes,name);
  assert.equal(local.boxes.length,plain.boxes.length);
  assert.deepEqual(local.glass,plain.glass);
  assert.deepEqual(local.sheet,plain.sheet);
  for(const control of [{authored:true},{protected:true},{coverageTier:2},{metadata:{historic:true}}])
    assert.deepEqual(draw(name,facade,control),draw('',facade,control));
}
console.log(groups.length,'regional families passed');

// Exercise real city keys through both the resolver and street mesh.
const cities=src.split('const centers=[')[1].split('];')[0];
const covered=[];
for(const [,name,facade] of cities.matchAll(/^\s*\[[^"\n]+"([^"]+)"(?:,\s*"[^"]+"){6},\s*"([^"]+)"/gm)){
  const detail=regionalTrim(name,123,{size:120,height:10});
  if(!detail)continue;
  covered.push(name);
  for(const v of ['cap','step','sill','overhang'])assert.ok(detail[v]>0&&detail[v]<1,name);
  const plain=draw('',facade),local=draw(name,facade);
  assert.notDeepEqual(local.boxes,plain.boxes,name);
  assert.equal(local.boxes.length,plain.boxes.length);
  assert.deepEqual(local.glass,plain.glass);
  assert.deepEqual(local.sheet,plain.sheet);
  for(const control of [{name:'Named site'},{claimed:true},{authored:true},{coverageTier:2},{protected:true}])
    assert.deepEqual(draw(name,facade,control),draw('',facade,control));
}
console.log(covered.length,'city trim profiles passed');
for(const city of ['London','Tokyo','Delhi','New York','Accra'])assert.ok(covered.includes(city),city);

// Resolve the same footprint at city centres without forcing a local style.
for(const [lat,lon] of [[51.51,-.12],[5.56,-.2],[35.68,139.76],[40.71,-74.01],[28.65,77.22]]){
  const place=districtLook(lat,lon);
  const b={height:10,size:120,seed:123,x:0,z:0,streetscape:{place},
    rim:[[[0,0],[12,0],[12,10],[0,10]]]};
  const look=palette(b,0,b.seed,()=>[lat,lon]);
  assert.ok(regionalTrim(look.districtStyle?.name,b.seed,b),place.city?.name);
}
