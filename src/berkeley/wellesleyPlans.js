// Wang Campus Center, independent public entry studies. Approximate 2006
// diagram, Architectural Record pp.112–117. Reconcile before extending.
// Pure data shared by the store, collision, guide and both map views.
export const wangId='wellesley-wang-campus-center',mapId='wellesley-wang-punchs-alley';
export const sill=.42,entryX=-3.15,halfDoor=1.575;
export const wangSeats=[[-2.15,-2.85],[0,-2.85],[2.15,-2.85]];
export const wangFurniture=[[0,-4.38,11.1,.81],[-4.2,-3.8,.36,.42],[4.2,-3.8,.36,.42],
 ...wangSeats.map(([x,z])=>[x,z,.46,.46]),[4.5,-1.45,1.25,.72]];
export const wangObstacles=wangFurniture.map(([x,z,w,d])=>[x,0,z,w,1.1,d]);
// Interior +Z points south, with the southwest path at the bottom of M.
export const plans=[{building:mapId,revision:2,id:'1',y:0,
 floorLabel:'Ground Level',furniture:wangFurniture,
 rooms:[{x:-6.3,z:-5.4,w:12.6,d:5.4,name:'Punch’s Alley',kind:'room'}],
 doors:[[entryX,0,halfDoor*2,0]],
 features:[
  {kind:'exit',name:'Terrace Lawn',x:entryX,z:0,outdoors:true,to:[]},
  {kind:'service',name:'Bistro counter',x:1.08,z:-3.38,to:[]},
  {kind:'service',name:'Window table',x:3.26,z:-1.42,to:[]}
 ]}];

// North door on the second level has its own map frame. Do not imply a
// routable internal connection to the ground-level pub across the building.
plans.push({building:'wellesley-wang-north-bridge',revision:1,id:'2',y:0,
 floorLabel:'Level 2 · Bridge',furniture:[],
 rooms:[{x:-3.2,z:-3.9,w:6.4,d:3.9,name:'Bridge foyer',kind:'room'}],
 doors:[[0,0,2.24,0]],
 features:[{kind:'exit',name:'North bridge',x:0,z:0,outdoors:true,to:[]}]});

// Davis, Architecture January 1994, plans, sections and stair photograph.
// One leg of the scissor stair only. Width published as 5 ft. Registration,
// rise and tread count are provisional. No implied gallery or lift access.
export const davisEntry=-4.25,davisHalf=1.17;
export const davisFlight={foot:2.35,going:.31,count:18,rise:3.06,width:1.524,
  near:-4.98,lowEnd:4.65,highEnd:-5.28};
const {foot,going,count,rise,width,near,lowEnd,highEnd}=davisFlight;
const head=foot-going*count,back=near-width,middle=near-width/2;
const common={building:'wellesley-davis-plaza-lobby',revision:2,furniture:[]};
const flight={x:head,z:back,w:foot-head,d:width,name:'Maple stair',kind:'stairs'};
const step={kind:'stairs',id:'wellesley-davis-maple',x:(head+foot)/2,z:middle,name:'Maple stair'};
export const davisPlans=[
 {...common,id:'1',y:0,floorLabel:'Plaza level',
  rooms:[{x:-5.72,z:-4.8,w:2.98,d:4.8,name:'Entrance',kind:'hall'},
         {x:-2.74,z:-4.8,w:8.46,d:4.8,name:'Davis Museum lobby',kind:'room'},
         {x:foot,z:back,w:lowEnd-foot,d:-4.8-back,name:'Lower landing',kind:'hall'},flight],
  doors:[[davisEntry,0,2*davisHalf,0],[-2.74,-2.4,0,4.8],[(foot+lowEnd)/2,-4.8,lowEnd-foot,0],[foot,middle,0,width]],
  features:[{kind:'exit',x:davisEntry,z:0,name:'Davis Plaza',outdoors:true,to:[]},{...step,to:['2']}]},
 {...common,id:'2',y:rise,floorLabel:'Level 2 · Landing',
  rooms:[{x:highEnd,z:back,w:head-highEnd,d:width,name:'Upper landing',kind:'room'},flight],
  doors:[[head,middle,0,width]],features:[{...step,to:['1']}]}
];
