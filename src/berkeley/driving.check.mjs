import assert from 'node:assert/strict';
import {drive,transmission,tuning,impact,pedestrianContact} from './driving.js';
const car=(type=18,z=0)=>({ride:transmission(type,2.12,.93),vel:{x:0,z},pos:{x:0,y:0,z:0},yaw:0});
function run(p,seconds,moveZ=1,moveX=0,jumpHeld=false,hz=60,surface='hard'){
  for(let i=0;i<Math.round(seconds*hz);i++)drive(p,{moveZ,moveX,jumpHeld},1/hz,surface);
  return p;
}
for(const id of Object.keys(tuning)){
  const p=run(car(id),22);
  assert.ok(p.ride.result>4&&p.vel.z<=tuning[id].limit+.01);
  assert.ok(run(p,10,-1).vel.z<0);
  assert.equal(run(p,6,0,0,true).vel.z,0);
}
const corner=(hz,brake)=>run(car(18,20),.5,1,1,brake,hz);
const drift=corner(60,true);
assert.ok(drift.ride.slide>4&&drift.ride.slide>corner(60,false).ride.slide);
assert.ok(Math.abs(drift.yaw-corner(30,true).yaw)<.001);
assert.ok(Math.abs(run(drift,1,1,-1).yaw)<Math.abs(run(corner(60,true),1).yaw)*.5);
assert.ok(run(car(18,20),1,-1,0,false,60,'snow').vel.z>run(car(18,20),1,-1).vel.z);
const p=car(18,20);
p.vel.x=3;
impact(p,0,-1,'wall');
assert.ok(p.vel.z<0&&p.vel.x===3&&p.ride.damage>0);
run(p,21,0);
assert.equal(p.ride.damage,0);
impact(p,1,0,'traffic',10);
assert.ok(p.vel.x>0);
const q=car(0,10);
assert.equal(pedestrianContact(q,{x:0,y:4,z:2}),false);
assert.ok(pedestrianContact(q,{x:0,y:0,z:2}));
assert.equal(run(q,2).vel.z,0);
assert.ok(run(q,1).vel.z>0);
console.log('Driving checks passed');
import {lapTimer} from './driving.js';
lapTimer(q,0,true);
function circuit(scale){
  for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0],[0,1]]){
    for(let i=0;i<(dx?50:dz<0?60:30);i++){
      q.pos.x+=dx*scale;q.pos.z+=dz;lapTimer(q,.05,false);
    }
  }
}
circuit(1);
assert.equal(q.ride.lap.count,1);
circuit(-1);
assert.equal(q.ride.lap.count,1);
circuit(1);
assert.equal(q.ride.lap.count,2);
assert.ok(q.ride.lap.best<q.ride.lap.last);
lapTimer(q,0,true);
assert.equal(q.ride.lap,null);
console.log('Lap checks passed');

const crawl=car(18,.2);
impact(crawl,0,-1,'tree');
assert.equal(crawl.ride.burst.kind,'tree');
assert.equal(crawl.ride.damage,0);
crawl.ride.burst=null;
crawl.vel.z=.1;impact(crawl,0,-1,'tree');
assert.equal(crawl.ride.burst,null);
crawl.vel.z=23;impact(crawl,0,-1,'tree');
assert.equal(crawl.ride.burst.force,1);
assert.equal(crawl.crashSpeed,23);
assert.ok(crawl.ride.damage>.5);

// The same ratios, load transfer and tire response at desktop and touch rates.
for(const type of Object.keys(tuning).map(Number)){
  const p=car(type),gears=new Set();
  let shift=false;
  for(let frame=0;frame<60*28;frame++){
    drive(p,{moveX:0,moveZ:1},1/60,'road');
    gears.add(p.ride.gear);shift||=p.ride.shift>0;
    assert.ok(p.ride.rpm>=875&&p.ride.rpm<=p.ride.redline);
  }
  assert.ok(shift);
  assert.deepEqual([...gears],[1,2,3,4,5,6]);
  run(p,.45,-1);
  assert.ok(p.ride.braking&&p.ride.pitch>0);
  run(p,9,-1);
  assert.equal(p.ride.gear,-1);
}
function pull(grade,hz){
  const p=car(18,12);p.ride.grade=grade;
  return run(p,2,1,0,false,hz);
}
const hill=pull(.1,60),downhill=pull(-.1,60);
assert.ok(downhill.vel.z>hill.vel.z&&hill.ride.pitch<0);
assert.ok(Math.abs(pull(.1,30).vel.z-hill.vel.z)<.01);
assert.ok(corner(60,true).ride.scrub>.8);
console.log('Automatic shifting, rev limits, suspension, grade and tire slip passed');
