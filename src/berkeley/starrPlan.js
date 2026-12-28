// OSM 24024349 east face runs between the survey vertices at 4 and 7.
// TWBTA plan image pixels (1600x1200), main rectangle excluding site walls.
// Floor coordinates in metres: positive X north, negative Z west of the door.
const length=Math.hypot(56.8,16.4),width=Math.hypot(7.6,26);
const sheets=[[282,376,1393,888],[208,395,1243,872],[171,395,1211,875],[169,395,1211,875]];
export function registerStarr(level,u,v){
 const [l,t,r,b]=sheets[level-1];
 return [width*((b-v)/(b-t)-.323),length*(u-r)/(r-l)];
}
export const depth=length-.35,north=18.2,south=-8.54;
export const heights=[-8.35,-4.5,0,5.4],roof=10.65;
// Register on the L3 image and use the same fixed anchors on every
// floor. The plans differ in page scale, not the building's survey frame.
const xAt=v=>Math.round(registerStarr(3,1211,v)[0]*20)/20;
const zAt=u=>Math.round(registerStarr(3,u,875)[1]*20)/20;
export const liftFace=xAt(581),liftZ=[zAt(574),zAt(630)];
export const bankWest=zAt(536.4),bankEast=zAt(670);
export const eastWell=[zAt(894.4),zAt(1091.4)],westWell=[zAt(699),zAt(840)];
export const x0=xAt(664),x1=xAt(614),mid=(x0+x1)/2;
const guide='https://www.lib.berkeley.edu/sites/default/files/eal-floormap-rev20200228-1.pdf';
// TWBTA Level 2, east-wall opening at (690,501). Register its X
// against the shared core and keep a short return beside the south jamb.
// Two public study tables west of the lifts, guide p.1 item 4.
const f2=(u,v)=>registerStarr(2,u,v).map(n=>Math.round(n*20)/20);
export const groupEntry=[f2(690,501)[0],bankEast,1.3,0];
export const westStudy=[[...f2(308,677),4],[...f2(484,677),5.1]];
const levels=['1','2','3','4'];
function sheet(id,i){
 const rooms=[],doors=[],features=[],furniture=[];
 const add=(a,b,c,d,name='',kind='hall')=>rooms.push({x:a,z:c,w:b-a,d:d-c,kind,name});
 const mark=(key,kind,name,x,z,to=[],extra={})=>features.push({
  id:key,building:'campus-slot-11',floor:id,kind,name,x,z,to,estimated:true,...extra});
 const door=(...d)=>doors.push(d);
 // Slabs never bridge a stair or lift shaft. A continuous side aisle on
 // each side of the spine connects both landings with the elevator lobby.
 const end=i===2?0:-4.1;
 add(-1.5,x0,bankWest,bankEast,'Elevator lobby');
 add(-1.5,x0,bankEast,-18,i===0?'Study area':'');
 add(-1.5,x0,-18,end,i===2?'East lobby':'');
 for(const z of [bankEast,-18])door(.825,z,4.65,0);
 add(x1,liftFace,bankWest,-18);
 if(i!==2)add(x1,liftFace,-18,end);
 else {
  add(-4,-1.5,-18,0);door(-1.5,-9,0,18);
  add(6,8.7,-8,-4.1);add(6,north,-18,-8,'Reading room');
  door(7.35,-8,2.7,0);door(6,-5.45,0,2.7);door(0,0,2.4,0);
  mark('east','exit','East entrance · Level 3',0,0,[],{outdoors:true});
  mark('info','service','Information',-.24,-8.55);
  furniture.push([-1.54,-8.55,1.26,6.82],...[9.06,14.94].flatMap(x=>[-10.94,-15.04].map(z=>[x,z,2.5,1.16])));
 }
 const bridge=(a,b)=>{
  add(x0,x1,a,b);
  door(x0,(a+b)/2,0,b-a);
  if(i!==2||b<=-18)door(x1,(a+b)/2,0,b-a);
 };
 if(i<2)bridge(bankWest,-18);
 else {bridge(bankWest,westWell[0]);bridge(westWell[1],-18)}
 bridge(-6.8,end);
 door(6.925,-18,1.85,0);
 if(i===0)furniture.push([.75,-24,1.16,5.2]);
 if(i>0){
  add(i===2?-4:south,-1.5,bankEast,i===2?-18:-4.1,i===2?'Ready reference':i===1?'DS – PL':'Study area');
  door(-1.5,-20.1,0,2.5);
  if(i!==2)door(-1.5,-6,0,2.5);
  const start=i===3?-24.6:bankEast;
  add(liftFace,north,start,i===2?-18:-4.1,i===2?'Special collections · public aisle':i===1?'Folios':'Study area');
  door(liftFace,-20,0,2.6);
  if(i===2)door(11.5,-18,3,0);
  else door(liftFace,-6,0,2.5);
  add(south,i===2?7.85:north,-depth,bankWest,i===1?'HN – PL · West':i===3?'West stacks':'A – D');
  door(3.18,bankWest,9.35,0);
  if(i===1){
   for(const [x,z,len] of westStudy)furniture.push([x,z,1.16,len]);
   const [[x,a],[,b]]=westStudy;
   mark('starr-west-study','service','West study area',x,(a+b)/2);
  }else for(const z of [-41,-47,-53])furniture.push([3,z,1.16,3.1]);
  for(const s of i===2?[-1]:[-1,1])for(let k=0;k<8;k++)furniture.push([s<0?-4.8:13.5,-40.2-k*2.31,5.55,.54]);
  if(i===3){
   for(const z of [-9.8,-15.1,-20.4,-25.7])furniture.push([-5.22,z,1.16,3.45]);
   for(const z of [-10,-12,-14,-16,-18,-20,-22])furniture.push([13.15,z,5.84,.55]);
  }
  if(i===2){
   for(const z of [-22.2,-24.3,-26.4,-28.5])furniture.push([13.5,z,5.6,.54]);
   door(-2.75,-18,2.5,0);
  }
  if(i===1){
   for(let k=0;k<9;k++)for(const x of [-4.8,13.4])furniture.push([x,-8.6-2.4*k,5.36,.54]);
   furniture.push([15.26,-34.5,1.16,3.3]);
   mark('starr-study','service','Study area',16.9,-13.4);
   add(11,north,bankWest,bankEast,'Group study room');
   door(...groupEntry);
   mark('starr-group','service','Group study room',groupEntry[0],bankEast-.95);
  }
 }
 for(const [j,z] of liftZ.entries()){
  door(liftFace,z,0,1.56);
  mark('starr-lift-'+j,'lift','Elevator '+(j+1),liftFace,z,levels.filter(k=>k!==id),
   {shaftClear:true,liftAxis:'x',liftDir:-1});
 }
 if(i!==1)mark('starr-wc','restroom','Restrooms · lobby',-.76,-34.5,[],{planOnly:true});
 for(let k=0;k<3;k++){
  const [a,b]=k===2?[...westWell].reverse():eastWell;
  const sign=Math.sign(b-a),key='starr-flight-'+k;
  if(i===k){
   add(x0,x1,Math.min(a,b),Math.max(a,b),'','stairs');
   mark(key,'stairs','Up to Level '+(k+2),mid,a-sign*.78,[levels[k+1]],
    {flights:[{to:levels[k+1],runs:[[mid,a,mid,b,x1-x0,heights[k+1]-heights[k],Math.ceil((heights[k+1]-heights[k])/.17)]]}]});
   door(mid,a,x1-x0,0);
  }
  if(i===k+1){
   mark(key,'stairs','Down to Level '+(k+1),mid,b+sign*.78,[levels[k]]);
   door(mid,b,x1-x0,0);
  }
 }
 return {id,building:'campus-slot-11',revision:6,y:heights[i],floorLabel:'Level '+id,
  rooms,doors,features,furniture,estimated:true,excerpt:true,trainingEligible:false,
  source:guide+'#page='+(i<2?1:2),frame:{unit:'m',origin:'public threshold',xScale:1},
  links:levels.filter(k=>k!==id)};
}
export const starrPlans=levels.map(sheet);
