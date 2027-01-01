import assert from 'node:assert/strict';
import {plan,sample,crosses,starts} from './course.js';
import {drive,transmission,impact} from './driving.js';
import {vehicleHealth} from './injury.js';
import {enforcement} from './pursuit.js';
import {closest} from './countyBookings.js';

const straight=Array.from({length:105},(_,i)=>Object.assign([0,3*i+1.5,0,3,9],{road:{drivable:true,oneway:true}}));
const blocks=roads=>new Map([[0,{parts:[{roads}]}]]);
const ground=()=>0;
const route=plan(blocks(straight),null,ground,0,0,0,0);
assert.equal(route.length,315);
assert.equal(plan(blocks(straight),null,ground,0,0,0,Math.PI),undefined);
assert.equal(plan(blocks(straight),null,ground,0,5,0,0),undefined);
assert.equal(plan(blocks(straight),null,ground,8,0,0,0),undefined);
const raised=straight.slice();
raised[11]=Object.assign([...straight[11]],{road:straight[11].road,deck:{start:[6],end:[6]}});
assert.equal(plan(blocks(raised),null,ground,0,0,0,0),undefined);
const g=sample(route,55,ground),a={x:2,y:0,z:53},b={x:2,y:0,z:57};
assert.ok(crosses(g,a,b)&&!crosses(g,b,a));
for(const offset of [{x:6},{y:5}])assert.ok(!crosses(g,{...a,...offset},{...b,...offset}));
for(const [name,lat,lon,n,e] of starts){
  const frame={position:(u,v)=>[(v-lon)*111320*Math.cos(lat*Math.PI/180),(lat-u)*111200]};
  const [dx,dz]=frame.position(n,e),yaw=Math.atan2(dx,dz);
  const rows=blocks([Object.assign([0,0,3*Math.sin(yaw),3*Math.cos(yaw),12],{road:{kind:'raceway'}})]);
  const race=plan(rows,frame,ground,0,0,0,yaw);
  assert.equal(race.circuit,name);
  assert.ok(Math.abs(race.length-(name==='Monza'?5793:4318))<50);
  console.log(name,Math.round(race.length),'m',race.count,'gates');
}
const hero={hp:870};
const G={party:{heroes:{a:hero}},mode:'play',combat:{},sys:{combat:{
  hurtHero({frac}){hero.hp=Math.max(0,hero.hp-Math.round(frac*1000))},
  heal(id,{flat}){assert.equal(id,'a');hero.hp+=flat;return flat}
}}};
const recovery=vehicleHealth(G,()=>'a',()=>({maxHp:1000,healBonus:1}));
recovery.hit(10);recovery.hit(13,true);
assert.equal(hero.hp,870);
const p={ride:transmission(18,2,.9),grounded:true,yaw:0,vel:{x:0,z:22}};
impact(p,0,-1,'wall');assert.equal(p.crashSpeed,22);
recovery.hit(p.crashSpeed);
const hurt=hero.hp;assert.ok(hurt<870);
for(let i=0;i<39;i++)recovery.tick(.1);
assert.equal(hero.hp,hurt);
recovery.tick(.2);assert.equal(hero.hp,hurt+10);
G.combat.inCombat=true;recovery.tick(2);assert.equal(hero.hp,hurt+10);
G.combat.inCombat=false;
for(let i=0;i<60;i++)recovery.tick(1);
assert.equal(hero.hp,870);
recovery.hit(24,true);assert.ok(hero.hp<870);
hero.hp=0;recovery.tick(8);assert.equal(hero.hp,0);
function speed(surface,initial=0,turn=0,frames=1200){
 const car={ride:transmission(18,2,.9),yaw:0,vel:{x:0,z:initial}};
 for(let i=0;i<frames;i++)drive(car,{moveX:turn,moveZ:1},1/60,surface);
 return car;
}
assert.ok(speed('road').vel.z>2*speed('grass').vel.z);
assert.ok(Math.abs(speed('road',35,1,30).yaw)<Math.abs(speed('road',12,1,30).yaw));
const cop={type:'police',x:0,y:0,z:5,fade:1},service={fleet:[cop]},state={};
p.vel.z=25;
function run(seconds,blind=false){
 let result;
 for(let i=0;i<seconds*10;i++)result=enforcement(state,service,p,0,0,0,.1,()=>blind)||result;
 return result;
}
run(1,true);assert.ok(!state.active);
cop.y=6;run(1);assert.ok(!state.active);cop.y=0;
p.ride.street={circuit:'Monza',onCourse:true};run(1);assert.ok(!state.active);
p.ride.street=null;run(1);assert.ok(state.active&&service.dispatch);
assert.equal(run(8.2,true),'escaped');
run(11);assert.ok(state.active);
p.vel.z=0;assert.equal(run(2.4),'caught');
assert.ok(closest(34.06,-118.17,'US').includes('CA'));
assert.equal(closest(48,14,'AT'),null);
console.log('Roads, ordered crossings, impact recovery, surfaces and enforcement passed');

// Gameplay stays in SI units. Switching an active benchmark invalidates
// that run instead of relabelling a 0–60 mph time as 0–100 km/h.
import {carBounce,reassurance} from './carBounce.js';
import {box,round,createStore,createSolids} from '../../../mechanics/climb/solids.js';
const runs=[];
for(const imperial of [true,false]){
  const car={ride:transmission(18,2,.9),yaw:0,vel:{x:0,z:0}};
  for(let i=0;i<500&&!car.ride.result;i++)drive(car,{moveZ:1,moveX:0},1/60,'road',imperial);
  const target=imperial?60*.44704:100/3.6;
  assert.ok(car.ride.result&&car.vel.z>=target&&car.vel.z<target+.11);
  runs.push(car.ride.result);
  drive(car,{moveZ:1,moveX:0},1/60,'road',!imperial);
  assert.equal(car.ride.result,0);
}
assert.ok(runs[0]<runs[1]);
const lines=new Set();
for(let i=0;i<16;i++)lines.add(reassurance('en'));
assert.equal(lines.size,16);
assert.ok(lines.has("I'm okay!"));
const pose={time:.325,side:1,speed:19};
carBounce(pose,false);assert.ok(pose.lift>3);
carBounce(pose,true);assert.ok(pose.lift<=.1);
pose.time=.94;carBounce(pose,false);assert.equal(pose.lift,0);
const store=createStore(),scene=createSolids([store]);
store.add(round(0,10,.22,0,8,'wall',{tree:'Pine'}));
store.add(round(5,10,.14,.03,4.7));
store.add(box(0,20,5,.1,0,0,.8));
const probe=(x,y,z)=>scene.resolve(x,z,.93,y,{},undefined,false);
assert.equal(probe(0,.45,9).tree.tree,'Pine');
assert.ok(!probe(0,10,9).hit&&probe(5,.45,9).hit&&probe(0,.45,19.5).hit);
const struck={ride:transmission(18,2,.9),yaw:0,pos:{x:0,y:0,z:8},vel:{x:0,z:22}};
impact(struck,0,-1,'tree');
assert.ok(struck.vel.z<0&&struck.ride.burst.kind==='tree'&&struck.crashSpeed===22);
struck.crashSpeed=0;struck.vel.z=22;impact(struck,0,-1,'tree');
assert.equal(struck.crashSpeed,0);
console.log('Acceleration units, collision animation, obstacle layers and injury cooldown passed');

// A short dead end can look like the best continuation at a junction.
const spur=straight.slice(0,16);
const branch=Array.from({length:65},(_,i)=>Object.assign([1.5+i*3,36,3,0,9],{road:straight[0].road}));
assert.equal(plan(blocks([...spur,...branch]),null,ground,0,0,0,0).length,231);
const seam=straight.map((s,i)=>Object.assign([0,s[1]+(i>=12?.42:0),0,3,9],{road:s.road}));
assert.equal(plan(blocks(seam),null,ground,0,0,0,0),undefined);
seam[11].clipEnd=seam[12].clipStart=true;
assert.ok(plan(blocks(seam),null,ground,0,0,0,0).length>315);
seam[12].road={...seam[12].road,ramp:true};
assert.equal(plan(blocks(seam),null,ground,0,0,0,0),undefined);
console.log('Dead end, map seam and ramp separation passed');

// A shared Campus Road endpoint can resolve on either side of a half-bin.
const joints=straight.map((s,i)=>Object.assign([0,s[1]+.075+(i<12?-1e-12:1e-12),0,3,9],{road:s.road}));
assert.ok(plan(blocks(joints),null,ground,0,0,.075,0).length>314);
