import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {regionalTrim} from '../src/worlds/earth/streets/regionalTrim.js';
const three=new URL('../assets/vendor/three/build/three.module.js',import.meta.url).href;
const hooks=registerHooks({resolve(id,ctx,next){return next(id==='three'?three:id,ctx)}});
const {streetfront}=await import('../src/worlds/earth/streets/streetfront.js');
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
