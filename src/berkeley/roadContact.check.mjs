import assert from 'node:assert/strict';
import {patchHeight,laneHeight} from './roadContact.js';

const road=[1400,400,0,4,10],ground=(x,z)=>12+(x-1400)*.05;
ground.pavingBase=()=>10;
const deck={start:[16,0,1,0],end:[18,0,1,0]};
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001,[a,b].join(' vs '));
near(laneHeight(road,null,ground,1402,401),10.082);
near(laneHeight(road,deck,ground,1402,401),17.582);
near(laneHeight(road,deck,ground,1398,399),16.582);
deck.start[3]=deck.end[3]=1;
near(laneHeight(road,deck,ground,1402,401),17.682);
// An incoming elevation revision must not change contact until the
// corresponding triangles are replaced. Exercise both sides of the split.
const mesh={userData:{x:1320,z:360,vertices:new Map([[5160,0],[5800,1],[5170,2],[5810,3]])},
  geometry:{attributes:{position:{getY:i=>[610,620,614,612][i]}}}};
near(patchHeight(mesh,1402,402),612.8);
near(patchHeight(mesh,1408,408),614);
assert.equal(patchHeight(mesh,1412,402),-Infinity);
