// Public circulation only. Floor topology follows Berkeley Library's plans.
// Metric fit, furnishings and the workshop's former Doe location are estimates.
import {gladeBays} from './doePlan.js';
import {defaultLiftBanks} from '../../../maps/submaps/liftReview.js';
// map-ref: cal-doe-main
// UC Berkeley Library official diagrams, reviewed 2026-12-27. Doe labels
// from prior sheet review (encrypted copies). Stacks pages read directly.
// Glade origin, plan X scaled .96, Z inset 1.22 m, no local rotation.
// Host door yaw sets world rotation. Car geometry and travel are estimates.
const doe='https://www.lib.berkeley.edu/sites/default/files/doe-floorplan-allfloors.pdf';
const stacks='https://www.lib.berkeley.edu/sites/default/files/stacks-allfloors.pdf';
export const building='cal-doe-main', revision=20, rise=5.2, shaft=[58.68550845,-14.36794008];
// Inverse Doe transform of the surveyed circular light at (-107.21,-80.62).
const [sx,sz]=shaft,landingZ=sz+6;
const room=(name,x,z,w,d,kind='room')=>({name,x,z,w,d,kind});
function plan(id,y,source,rooms,doors,links){
  return {building,revision,id,y,source,rooms,doors,links,estimated:true,trainingEligible:false,
    frame:{origin:'Memorial Glade threshold',xScale:.96,zInset:1.22,unit:'m'}};
}
// Sheet 1. The Glade vestibule has a second opening under its transom.
export const innerDoor=[0,4,2.76,0];
export const studyDoors=[[-4,7.5,0,2.77],[4,7.5,0,3]];
// Level A copy alcove is on the north side of the approach from Doe 190.
// Fit the equipment along the wall, with the controls facing the open aisle.
export const copies=[['desk-print','printer',44.8],['desk-scan','scanner',48.55]];
// 1: Doe F1 (July/Aug 2026), Brown Gallery and 190. A shares the datum,
// Stacks page 1 (undated), Circulation and elevators. Fit via 190 and spiral.
// The terrace west switchback extends to x 54.16, z 2.99 in the
// Glade plan. Leave the retaining wall and its coping outside Level A.
export const stairRecess={x:54.65,z:3.5};
const lobby=plan('1',0,doe+'#page=1',[
  room('Morrison Library',-30,-1,26,21),room('Doe Memorial Library',-4,-1.22,8,21.22,'hall'),
  room('Room 190',4,-1,26,21),room('Library Makerspace',15,10,15,10,'studio'),
  room('Bernice Layne Brown Gallery',-29,20,58,4,'hall'),
  ...[-29,15].map(x=>room('',x,24,14,2.5,'hall')),
  room('Reference Hall ↑',-14,24,28,8,'stairs'),
  room('Circulation',30,5.7,21,6,'hall'),room('Main Stacks · A',51,stairRecess.z,20,13-stairRecess.z),
  room('',stairRecess.x,0,71-stairRecess.x,stairRecess.z,'hall'),
  room('Stair approach',sx-2,landingZ,4,-landingZ,'hall'),
  room('B ↓',sx-6,sz-6,12,12,'stairs')
],[[0,-1.22,2.5,0],innerDoor,...studyDoors,[0,20,8,0],[0,24,3.4,0],[30,8.5,0,3],[51,8.7,0,6],[sx,0,4,0],[sx,landingZ,4,0]],['2','B']);
lobby.windows=gladeBays;
lobby.sources=[doe,stacks];
lobby.floorLabel='F1 · Doe / Level A';
lobby.furniture=[[3,11,1.7,4],[-15.29,18.63,3.1,.95]];
for(const [,,x] of copies)lobby.furniture.push([x,6.32,2.68,.92]);
for(const x of [-10,-19,-26]){
 for(const dx of [-1.4,1.4])lobby.furniture.push([x+dx,9,1.22,1.16]);
 lobby.furniture.push([x,11,2.2,1.14],[x,13.24,2.9,1.16]);
}
for(let i=0;i<8;i++)if(i!==3)lobby.furniture.push([-5.75-i*3.18,18.77,3.16,.78]);
for(const x of [7.5,12.5,17.5,22.5,27.5])for(const z of [4,11,16])lobby.furniture.push([x,z,3.3,1.3]);
// Sheet 2 shows three gaps between Reference Hall and North Reading Room.
// Shared fitted clear spans [centre, depth, width, 0], excluding jambs.
export const northDoors=[[-18,18,2,0],[0,18,4,0],[18,18,2,0]];
// Equipment order from the F2 inset, dimensions fitted to leave both
// transverse aisles and the east doorway clear. Targets face the equipment.
export const referenceBanks=[
 ['reference-scan','scanner',11.5],['reference-pc','computer',14.1],['reference-print','printer',16.7]
];
export const heynsDoor=[19.1,26,2.48,0];
// 2: Doe F2 (Jan 2025), Reference Hall and North. West shaft fit to F1.
const upper=plan('2',6,doe+'#page=2',[
  room('North Reading Room',-34,0,68,18),room('Reference Hall',-21,18,42,8,'hall'),
  room('Brown Gallery ↓',-14,26,28,6,'stairs'),room('Heyns Reading Room',17.7,26,13.6,38.2),
  room('Monmouth',18.8,61,11.4,3,'art')
],[...northDoors,[-12,26,4,0],[12,26,4,0],heynsDoor],['1']);
// Match the occupied footprint including the chair backs and wall stacks.
upper.furniture=[[-33.52,9,.78,17.6],[33.52,9,.78,17.6],[0,.57,66,.72]];
for(const [x,w] of [[-26,14],[-10,14],[10,14],[26,14]])upper.furniture.push([x,17.45,w,.72]);
for(const [,,x] of referenceBanks)upper.furniture.push([x,21.55,1.24,2.7]);
for(let j=-7;j<=7;j++)if(j)for(const z of [5.2,12.8])upper.furniture.push([4*j,z,2.65,5.65]);
for(const x of [20.96,28.04])for(let j=0;j<5;j++)upper.furniture.push([x,33+j*5.7,2.6,2.6]);
function collection(id,index,range,study){
  const west=id==='B'?-14:-28,westEnd=id==='B'?-31:-36;
  // Stacks (undated): B p2 A-DK34, C p3 DK35-JV, D p4 JX-ZA.
  // East/west aisles and elevator symbols. Align on spiral and west aisle.
  const f=plan(id,-index*rise,stacks+'#page='+(index+1),[
    // Keep the directory centre in the aisle north of the spiral.
    room('East · '+range,34,-30,44,30),room('',34,0,44,12,'hall'),
    room('West · '+id,westEnd,west,34-westEnd,-4-west),
    room('Study '+study,37.5,3,11,9,'studio'),room('Silent study',66.5,5.2,11,6.8,'studio'),
    room(id,sx-6,sz-6,12,12,'stairs')
  ],[[sx,landingZ,4,0],[34,id==='B'?-10:-16,0,5],[43,3,3,0],[72,5.2,3,0]],['1','B','C','D'].filter((_,j)=>Math.abs(j-index)===1));
  f.floorLabel='Level '+id;
  f.range=range;f.study=study;f.west=west;f.westEnd=westEnd;f.shelves=[];
  for(const x of [39,49,59,69])for(const z of [-27,-24,-21,-18])f.shelves.push([x,x===59&&z===-18?-4:z,7.5,.7]);
  for(const x of [40,47,71])for(const z of [-11.8,-6.2,-1.2])f.shelves.push([x,z,4.6,.72]);
  // B has one bank along the south wall. The wider C/D wings have
  // north and south banks with an uninterrupted east-west centre aisle.
  const rows=id==='B'?[-6.5]:[-26,-23,-20,-12,-9,-6];
  for(let x=-31;x<=29;x+=9)for(const z of rows){
    if(x===23&&z>=-9)continue; // west shaft and approach
    f.shelves.push(id==='B'&&x===-31?[-28.5,z,3.4,.68]:[x,z,6.6,.68]);
  }
  // Keep each room centre in front of the first chair row.
  f.furniture=[[43,9.5,6,1.3],[72,9.5,6,1.3]];
  return f;
}
export const plans=[upper,lobby,collection('B',1,'A – DK34','B4'),collection('C',2,'DK35 – JV','C4'),collection('D',3,'JX – ZA','D4')];
// Public circulation follows the two linked library diagrams. Coordinates
// are in the fitted game frame. Plan-only lifts have no travel action.
function feature(id,kind,name,x,z,to=[],planOnly=false){
 return {id,kind,name,x,z,to,planOnly,estimated:true};
}
// Door centres, outward normal and public modeled stops. Locations are
// fitted to Brown Gallery, the spiral landing and the west aisle respectively.
// Doe sheets 1–2 and Stacks A–D. The bank east of the spiral has three cars.
export const liftBanks=[
 {id:'doe-west',name:'Doe',stacks:false,labels:{1:'F1',2:'F2'},xs:[-22],z:28.65,dir:-1,levels:['1','2']},
 {id:'gardner-lifts',name:'Main Stacks',stacks:true,zone:'Main Stacks east lifts',labels:{1:'A'},xs:[62.6,65.6,68.6],z:2.55,dir:1,levels:['1','B','C','D']},
 {id:'west-lift',name:'West',stacks:true,zone:'Main Stacks west lift',xs:[21.5],z:-7.95,dir:-1,levels:['B','C','D']}
];
for(const f of plans)for(const b of liftBanks)if(b.levels.includes(f.id)){
 for(const x of b.xs)f.doors.push([x,b.z,1.56,0]);
 if(b.id==='doe-west'){
  f.rooms.push({...room('',-23.4,26.5,2.8,2.15,'hall'),wallSegments:[[-23.5,27.575,.2,2.15,6],[-20.5,27.575,.2,2.15,6]].slice(f.id==='1'?1:0)});
  f.doors.push([-22,26.5,2.8,0]);
  if(f.id==='2'){f.rooms.push(room('',-29,20,8,6.5,'hall'));f.doors.push([-21,23,0,3])}
 }
}
// Aim at the south landing, clear of the central column on every level.
// Doe F1 and Gardner A share one floor key. Use posted names in
// selection-only directories, which omit the route-review arrows.
const spiral=to=>feature('gardner-stair','stairs',
 'Main Stacks · '+to.map(k=>k==='1'?'A (Doe F1)':'Level '+k).join(' / '),sx,landingZ-1.3,to);

lobby.features=[
 {...feature('doe-split','stairs','F2 · Reference Hall',0,24,['2']),connectionId:'doe-gallery-stair'},spiral(['B']),
 feature('brown','art','Bernice Layne Brown Gallery · The Etruscans',-10,22),
 feature('makers','studio','Library Makerspace',22,15),
 feature('desk','service','Circulation',64.4,7)
];
// Fitted climb from Brown Gallery to the two Reference Hall landings.
lobby.features[0].flights=[{to:'2',runs:[[0,24,0,28,4,2,12],[-2,30,-10,30,3.98,4,24]]}]
lobby.features[0].flights[0].branches=[{after:1,runs:[[2,30,10,30,3.98,4,24]]}]
upper.features=[
 {...feature('doe-split','stairs','F1 · Brown Gallery (east)',12,27,['1']),connectionId:'doe-gallery-stair'},
 {...feature('doe-split-west','stairs','F1 · Brown Gallery (west)',-12,27,['1']),connectionId:'doe-gallery-stair'},
 feature('berkeley-monmouth','art','Washington Rallying the Troops at Monmouth',24.5,62),
 feature('north-clock','art','North Reading Room · Clock',0,16)
];
for(const f of plans.slice(2)){
 f.features=[spiral(f.links)];
}
for(const f of plans)for(const b of liftBanks)if(b.levels.includes(f.id)){
 const stop=feature(b.id,'lift',b.name,b.xs[Math.floor(b.xs.length/2)],b.z,b.levels.filter(id=>id!==f.id));
 stop.source=b.stacks?stacks+'#page='+('1BCD'.indexOf(f.id)+1):f.source;
 // The east pin represents three separate shafts. Never add a fourth car.
 if(b.xs.length===1)Object.assign(stop,{liftDir:b.dir,shaftClear:true});
 f.features.push(stop);
}
// Custom hardware takes precedence. Keep the explicit three-car bank,
// then fill only unoccupied, registered single shafts with default cars.
export function physicalLiftBanks(authored=liftBanks.filter(b=>b.xs.length>1)){
 const banks=[...authored];
 for(const car of defaultLiftBanks(plans)){
  const spec=liftBanks.find(b=>b.id===car.id);
  if(!spec||spec.xs.length!==1||banks.some(b=>b.id===car.id||
    (b.z===car.z&&b.xs.includes(car.xs[0]))))continue;
  // Keep public button order, labels and Stacks membership across floors.
  banks.push({...car,...spec,xs:car.xs,z:car.z,dir:car.dir});
 }
 return banks;
}
// Marker positions approximate the symbols on the cited visitor maps.
// A marker never creates a door, travel action or accessible route.
function amenity(f,id,kind,name,x,z,opts={}){
 f.features.push({...feature(id,kind,name,x,z,[],true),source:f.source,...opts});
}
amenity(lobby,'glade-door','exit','Memorial Glade',0,-1.22,{planOnly:false,outdoors:true,entryId:building});
amenity(lobby,'welcome','service','Welcome',1.4,11);
// Doe sheet 1: the west women's room opens off the lift return.
// Stacks sheets 2–4: paired rooms south of the study core. Metric fits.
export const washrooms=[]
function wash(f,id,label,l,r,n,b,door,slide){
 const roomSpec={...room('',l,n,r-l,b-n),kind:'restroom'}
 const x=(l+r)/2,z=(n+b)/2
 washrooms.push({f,label,room:roomSpec,door,slide})
 f.rooms.push(roomSpec)
 f.doors.push([door,n,1.46,0])
 amenity(f,id,'restroom',label,x,z,{planOnly:false})
}
lobby.rooms.push(room('',-29,26.5,5.6,2.15,'hall'))
lobby.doors.push([-23.4,27.575,0,2.15])
wash(lobby,'west-wc','Women · West lift',-29,-23.59,28.65,32.28,-24.72,-1)
for(const f of plans.slice(2)){
 wash(f,'study-wc','Women · East',50.3,57.45,7.36,11.88,56.25,-1)
 wash(f,'study-wc-men','Men · East',57.45,62.45,7.36,11.88,58.68,1)
}
export const fountains=[]
function fountain(f,id,label,x,z){
 fountains.push({f,x,z})
 amenity(f,id,'water',label,x,z+1.24,{planOnly:false})
}
fountain(lobby,'brown-water','Brown Gallery',13.48,20.11)
for(const f of plans.slice(2))fountain(f,'study-water','East',55.85,4.22)
// Main Stacks visitor diagram A. Four public computers south of
// Circulation. Use the same table and chair centres for the mounted visit.
export const levelAComputers={table:[58,11.5,1.54,2.24],chairs:[]};
const [pcX,pcZ]=levelAComputers.table;
lobby.furniture.push(levelAComputers.table);
for(const side of [-1,1])for(const row of [-1,1]){
 const chair=[pcX+side*1.15,pcZ+row*.56,.5,.51];
 levelAComputers.chairs.push(chair);
 lobby.furniture.push(chair);
}
amenity(lobby,'desk-pc','computer','Circulation',pcX,pcZ-1.83,{source:stacks,planOnly:false});
for(const [id,kind,x] of copies)
 amenity(lobby,id,kind,'Level A · Copy',x,7.64,{source:stacks,planOnly:false});
amenity(lobby,'stacks-entry','passage','Main Stacks · Level A via Room 190',30,8.5,{planOnly:false,outdoors:false,source:stacks});
amenity(lobby,'stacks-return','passage','Room 190 · Return to Doe',52.55,8.7,{planOnly:false,outdoors:false,source:stacks});
for(const [id,kind,x] of referenceBanks)
 amenity(upper,id,kind,'Reference Hall',x,23.72,{planOnly:false,source:doe+'#page=2'});
for(const f of plans.slice(2)){
 amenity(f,'west-aisle','passage','East ↔ West',34,f.id==='B'?-10:-16,{planOnly:false,outdoors:false});
 amenity(f,'study-pc','computer','East',39,-16);
 amenity(f,'study-scan','scanner','East',49,-16);
 if(f.id!=='B'){
  amenity(f,'west-pc','computer','West',-2,-16);
  amenity(f,'east-access-pc','computer','East · Accessible',68,-15.5);
 }

 amenity(f,'east-egress','emergency','East',74,-14,{emergencyOnly:true});
 amenity(f,'study-egress','emergency','Study rooms',51,0,{emergencyOnly:true});
 if(f.id==='C')amenity(f,'study-print','printer','East',44,-16);
 if(f.id==='C'){
  // The two library sheets agree on C ↔ F3. Registration, turn and
  // gradient fit the built game endpoints, not a measured tunnel.
  const moffitt='https://www.lib.berkeley.edu/sites/default/files/moff-allfloors.pdf#page=2';
  f.sources=[stacks,moffitt];
  const link={estimated:true,confidence:.32,source:stacks+'#page=3',sources:[stacks+'#page=3',moffitt],
    reason:'Connection documented on both sheets. Bend and grade inferred from mounted thresholds.'};
  // One passage from the C opening to the F3 reveal. Trace the actual
  // chamfer and keep the two changes of direction free of door stripes.
  const outline=[[-75.36637,-26.68],[-40.5,-26.68],[-40.5,-17.4],[-36,-17.4],
   [-36,-14.6],[-43.5,-14.6],[-43.5,-21.4],[-46,-23.88],[-75.36637,-23.88]];
  f.rooms.push({...room('',-75.36637,-26.68,39.36637,12.08,'hall'),...link,visitRings:[outline]});
  f.doors.push([-36,-16,0,2.8],[-75.36637,-25.28,0,2.8]);
  amenity(f,'moffitt-link','passage','Moffitt · Floor 3',-36,-16,
    {...link,outdoors:false,planOnly:false,source:moffitt});
 }
}
for(const f of plans)for(const p of f.features){
 p.source??=p.id.startsWith('gardner-')?stacks:f.source;
 if(p.source===stacks)p.source+='#page='+(1+['1','B','C','D'].indexOf(f.id));
 p.floor=f.id;p.building=building;
}


