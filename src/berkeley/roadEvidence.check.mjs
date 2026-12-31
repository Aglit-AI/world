import assert from 'node:assert/strict';
import {roadEvidence,refineRoads,addRails,postedSpeed} from './roadEvidence.js';
import {streetNetwork,markings} from './markings.js';
import {roadDividers} from './roadDividers.js';
import {enforcement} from './pursuit.js';

assert.equal(postedSpeed('20 mph'),32.18688);
assert.equal(postedSpeed('50 km/h'),50);
for(const v of [null,0,'signals','30;50','walk','none','GB:nsl_single','600'])assert.equal(postedSpeed(v),0);
const frame={position:(lat,lon)=>[lon*1000,lat*1000],coords:()=>[51.508,-.128]};
const network=streetNetwork(frame);
function street(tags={}){
  return network.add([[0,10],[100,10]],12,'primary',{class:'primary',oneway:1,...tags},false).road;
}
const row=(tags,points)=>({type:'way',tags,geometry:points.map(p=>p&&({lon:p[0]/1000,lat:p[1]/1000}))});
const source={highway:'primary',lanes:'2',oneway:'yes',width:'7.5',maxspeed:'20 mph','turn:lanes':'left|through;right'};
const road=street(),sample=(x,r=road)=>Object.assign([x,10,3,0,12],{road:r,distance:x});
const parts=[sample(11),sample(53),sample(80),sample(11,street({layer:1,brunnel:'bridge'})),
  sample(11,street({oneway:-1})),sample(11,street({ramp:1}))];
const evidence=roadEvidence();
evidence.replace([
  row(source,[[0,10],[39,10],null,[85,10],[110,10]]),
  row({...source,maxspeed:'50'},[[68,10],[84,10]]),
  row({barrier:'guard_rail'},[[3,18],[28,18]]),
  row({barrier:'jersey_barrier'},[[3,10],[28,10]])
],frame,0,0);
const window=evidence.get('0,0');
refineRoads(window,parts);
const s=parts[0];
assert.equal(s.road.limit,32.18688);
assert.equal(s.road.lanes,2);
assert.equal(s[4],7.5);
assert.equal(parts[2].road.limit,50);
for(const i of [1,3,4,5])assert.equal(parts[i].road.limit,0);
let paint=0;
markings(new Map([[s[4],[s]]]),(...args)=>{assert.ok(args.every(Number.isFinite));paint++});
assert.ok(paint>=12);
const sites=[];
const roads=Array.from({length:11},(_,i)=>sample(i*3));
addRails(window,'0,0',roads,sites,()=>[{roads,rails:[],sites:[]}]);
assert.ok(sites.length&&sites.every(q=>q.metal&&q.z===18));
evidence.reset();
assert.equal(evidence.get('0,0'),undefined);
const motorway=street({class:'motorway',driving_side:'right'});
const opposite={...motorway};
const pair={roads:[],sites:[],rails:[]};
for(let i=0;i<25;i++)for(const sign of [-1,1])
  pair.roads.push(Object.assign([3*i,5*sign,3*sign,0,14],{road:sign===1?motorway:opposite}));
for(const _ of roadDividers([pair],[],()=>true,()=>pair)){}
assert.ok(pair.roads.every(s=>s[4]===8.5)&&pair.sites.length>15);
const service={fleet:[{type:'police',x:5,y:0,z:0,fade:1,path:[null,{link:{seg:{road:motorway}}}]}]};
const player={ride:{car:true},vel:{x:12,z:0}},state={};
const tick=()=>enforcement(state,service,player,0,0,0,.1,()=>false,s.road);
player.ride.street={circuit:true,onCourse:true};
for(let i=0;i<10;i++)tick();
assert.ok(!state.active&&!player.ride.limit);
player.ride.street=null;
for(let i=0;i<10;i++)tick();
assert.equal(player.ride.limit,32.18688);
assert.ok(state.active);
console.log('Speed zones, layer and direction matching, turn arrows, guardrails, divided roads and patrols passed');
