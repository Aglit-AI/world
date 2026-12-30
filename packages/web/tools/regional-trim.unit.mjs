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
function draw(name,facade,extra={},length=12){
  const boxes=[],glass=[],sheet={v:[],uv:[],c:[]};
  streetfront({height:10,size:120,seed:123,edgeIndex:1,entryEdge:0,streetscape:{},...extra},
    {x:0,z:0,u:length,v:0,l:length,sign:1,wall:10,base:0,levels:3,ground:()=>0,yaw:0,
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

const {cityForms}=await import('../src/worlds/earth/regions/cityForms.js');
const {streetRoof}=await import('../src/worlds/earth/districts/heritage.js');
const {stockForm,roofChoice}=await import('../src/worlds/earth/regions/stockForms.js');
const families=new Set(),shapes=new Set(),used=new Set();
for(const [name,form] of cityForms){
  assert.ok(cities.includes(JSON.stringify(name)),name);
  const building={size:120,height:10,levels:3,x:6,z:5,rim:[[[0,0],[12,0],[12,10],[0,10]]]};
  for(const seed of [1,9,353,902,-33,23177]){
    const hint=roofChoice(form,seed,false);
    const roof=streetRoof(building,'simple',hint);
    assert.equal(roof?.kind,hint,name);
    shapes.add(hint);
  }
  for(const flags of [{protected:true},{authored:true},{name:'Museum'},{coverageTier:2},{reviewedShell:true}]){
    assert.equal(stockForm({...building,...flags},{name}),undefined);
  }
  const edge={front:{i:1},outerEdge:true};
  const local=draw(name,'plain',edge),plain=draw(name,'plain');
  assert.deepEqual(local.glass,plain.glass);
  assert.deepEqual(local.sheet,plain.sheet);
  const added=local.boxes.length-plain.boxes.length;
  assert.ok(added>=0&&added<=4,name);
  if(added)families.add(form.frontage);
  for(const box of local.boxes)assert.ok(box.slice(0,7).every(Number.isFinite),name);
}
for(const [,y,x,name] of cities.matchAll(/^\s*\[\s*([\d.-]+),\s*([\d.-]+),\s*"([^"]+)"/gm)){
  const place=districtLook(+y,+x);
  const b={size:120,height:10,levels:3,x:6,z:5,seed:887,streetscape:{place},rim:[[[0,0],[12,0],[12,10],[0,10]]]};
  const look=palette(b,0,b.seed,()=>[+y,+x]);
  if(look.districtStyle?.name===name&&stockForm(b,look.districtStyle))used.add(name);
}
console.log(cityForms.size,'records,',used.size,'centre matches',families,shapes);
assert.equal(families.size,5);
assert.equal(shapes.size,3);
assert.ok(used.size>300);
for(const [name] of groups)assert.ok(stockForm({},{name}),name);

// Compare the same wall before and after enabling the long-edge treatment.
for(const [name,form] of cityForms){
  if(!form.wideFrom)continue;
  const base={...form};
  delete base.wideFrom;
  delete base.wideFrontage;
  for(const length of [form.wideFrom-.1,form.wideFrom,form.wideFrom+6]){
    for(const flags of [{},{protected:true},{name:'Museum'},{claimed:true},{coverageTier:2}]){
      const edge={front:{i:1},outerEdge:true,...flags};
      const after=draw(name,'plain',edge,length);
      cityForms.set(name,base);
      const before=draw(name,'plain',edge,length);
      cityForms.set(name,form);
      if(length<form.wideFrom||Object.keys(flags).length)assert.deepEqual(after,before,name);
      else assert.notDeepEqual(after.boxes,before.boxes,name);
      assert.deepEqual(after.sheet,before.sheet,name);
      assert.deepEqual(after.glass,before.glass,name);
      assert.ok(after.boxes.length<=before.boxes.length+4,name);
    }
  }
}
