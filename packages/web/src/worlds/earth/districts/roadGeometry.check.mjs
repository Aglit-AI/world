import assert from 'node:assert/strict';
import {carriageway,centerLane,edgeYellow,laneCount} from './roadLayout.js';
import {roadDividers,drawDivider} from './roadDividers.js';
import {roadSurvey} from './roadSurvey.js';
import {createSolids,createStore,box} from '../../../mechanics/climb/solids.js';

const motorway={oneway:true,freeway:true,region:{code:'US'}};
assert.equal(carriageway(14,'motorway',false,1),5.6);
assert.equal(carriageway(14,'motorway',false,4),15.1);
assert.equal(carriageway(14,'motorway',false,undefined),14);
assert.equal(laneCount(motorway,14),4);
assert.equal(centerLane({forward:2,left:false},3),2);
assert.equal(centerLane({forward:2,left:true},3),1);
assert.ok(edgeYellow(motorway,1)&&!edgeYellow(motorway,-1));
assert.ok(edgeYellow({...motorway,reverse:true},-1));
const line=(x,z,dx,dz,road=motorway,w=14)=>Object.assign([x,z,dx,dz,w],{road});
function dividers(roads,mapped=[]){
  const part={roads,rails:[],sites:[]};
  for(const _ of roadDividers(new Map([[0,part]]),mapped,()=>true,()=>part)){}
  return part.sites;
}
const a=Array.from({length:38},(_,i)=>line(i*3,10,3,0));
const b=a.map(([x])=>line(x,-10,-3,0,{...motorway}));
const walls=dividers([...a,...b]);
assert.ok(walls.length>34&&walls.every(w=>Math.abs(w.z)<.01));
assert.equal(dividers(a).length,0);
assert.equal(dividers([...a,...b.map(([x,z])=>line(x,z,3,0,{...motorway}))]).length,0);
assert.equal(dividers([...a,...b.map(s=>Object.assign([...s],{road:s.road,deck:{}}))]).length,0);
const ramp=line(39,0,0,3,{ramp:true},6);
assert.ok(dividers([...a,...b,ramp]).every(q=>Math.abs(q.x-39)>5));
const store=createStore(),scene=createSolids([store]);
for(const wall of walls)drawDivider(wall,()=>0,(...face)=>{
  assert.ok(face.slice(0,4).flat().every(Number.isFinite));
},()=>{},(...args)=>store.add(box(...args)));
assert.ok(scene.resolve(30,.5,1,.45,{}).hit);
assert.ok(!scene.resolve(30,4,1,.45,{}).hit&&!scene.resolve(30,0,1,5,{}).hit);
const frame={position:(lat,lon)=>[(lon+118.171198368)*92180,(34.061681368-lat)*111200]};
const survey=roadSurvey('2813,6541',frame);
const road=[[26,36],[68,27],[90,24],[126,21]];
assert.equal(survey.profile(road,{oneway:1},'motorway',false).lanes,4);
assert.equal(survey.profile(road,{oneway:1,layer:1},'motorway',false),undefined);
assert.equal(survey.profile([...road].reverse(),{oneway:1},'motorway',false),undefined);
const way=line(0,0,-3,0,{oneway:true,drivable:true},10);
dividers([way],[{kind:'cycle_barrier',a:-4,b:2.4,x:4,z:2.4}]);
assert.ok(way.reserve>0);
console.log('Road profiles, traffic direction, median openings, collisions and cycle track passed');
