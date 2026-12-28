// Public circulation only. Floor topology follows Berkeley Library's plans.
// Metric fit, furnishings and the workshop's former Doe location are estimates.
import {gladeBays} from './doePlan.js';
const doe='https://www.lib.berkeley.edu/sites/default/files/doe-floorplan-allfloors.pdf';
const stacks='https://www.lib.berkeley.edu/sites/default/files/stacks-allfloors.pdf';
export const building='cal-doe-main', revision=5, rise=5.2, shaft=[59,-6];
const room=(name,x,z,w,d,kind='room')=>({name,x,z,w,d,kind});
function plan(id,y,source,rooms,doors,links){
  return {building,revision,id,y,source,rooms,doors,links,estimated:true,trainingEligible:false,
    frame:{origin:'Memorial Glade threshold',xScale:.96,zInset:1.22,unit:'m'}};
}
const lobby=plan('1',0,doe,[
  room('Morrison Library',-30,-1,26,21),room('Doe Memorial Library',-4,-1,8,21,'hall'),
  room('Room 190',4,-1,26,21),room('Library Makerspace',15,10,15,10,'studio'),
  room('Bernice Layne Brown Gallery',-29,20,58,4,'hall'),
  ...[-29,15].map(x=>room('',x,24,14,2.5,'hall')),
  room('Reference Hall ↑',-14,24,28,8,'stairs'),
  room('Circulation',30,5.7,21,6,'hall'),room('Main Stacks · A',51,0,20,13),
  room('B ↓',53,-12,12,12,'stairs')
],[[0,-1,2.4,0],[-4,7.5,0,3],[4,7.5,0,3],[0,20,8,0],[0,24,3.4,0],[30,8.5,0,3],[51,8.5,0,6],[59,0,4,0]],['2','B']);
lobby.windows=gladeBays;
lobby.sources=[doe,stacks];
lobby.furniture=[];
for(const x of [-10,-19,-26])for(const z of [9,13])lobby.furniture.push([x,z,4,1.2]);
for(const x of [7.5,12.5,17.5,22.5,27.5])for(const z of [4,11,16])lobby.furniture.push([x,z,3.3,1.3]);
const upper=plan('2',6,doe,[
  room('North Reading Room',-34,0,68,18),room('Reference Hall',-21,18,42,8,'hall'),
  room('1 ↓',-14,26,28,6,'stairs'),room('Heyns Reading Room',17.7,26,13.6,38.2),
  room('Monmouth',18.8,61,11.4,3,'art')
],[[-18,18,2,0],[0,18,4,0],[18,18,2,0],[-12,26,4,0],[12,26,4,0],[19.1,26,2.7,0]],['1']);
upper.furniture=[];
for(let j=-7;j<=7;j++)if(j)for(const z of [5.2,12.8])upper.furniture.push([4*j,z,1.6,5.5]);
for(const x of [20.96,28.04])for(let j=0;j<5;j++)upper.furniture.push([x,33+j*5.7,2.2,2.2]);
function collection(id,index,range,study){
  const west=id==='B'?-14:-28;
  const f=plan(id,-index*rise,stacks,[
    room('East · '+range,34,-30,44,42),room('West · '+id,-36,west,70,-4-west),
    room('Study '+study,36,3,14,9,'studio'),room('Silent study',66,3,12,9,'studio'),
    room(id,53,-12,12,12,'stairs')
  ],[[59,0,4,0],[34,id==='B'?-10:-16,0,5],[43,3,3,0],[72,3,3,0]],['1','B','C','D'].filter((_,j)=>Math.abs(j-index)===1));
  f.floorLabel='Level '+id;
  f.range=range;f.study=study;f.west=west;f.shelves=[];
  for(const x of [39,49,59,69])for(const z of [-27,-24,-21,-18])f.shelves.push([x,z,7.5,.7]);
  for(const x of [40,47,71])for(const z of [-11.8,-6.2,-1.2])f.shelves.push([x,z,4.6,.72]);
  // B has one bank along the south wall. The wider C/D wings have
  // north and south banks with an uninterrupted east-west centre aisle.
  const rows=id==='B'?[-6.5]:[-26,-23,-20,-12,-9,-6];
  for(let x=-31;x<=29;x+=9)for(const z of rows){
    if(x===23&&z===-9)continue; // west elevator symbol
    f.shelves.push([x,z,6.6,.68]);
  }
  f.furniture=[[43,8,6,1.3],[72,8,6,1.3]];
  return f;
}
export const plans=[upper,lobby,collection('B',1,'A – DK34','B4'),collection('C',2,'DK35 – JV','C1'),collection('D',3,'JX – ZA','D1')];
// Public circulation follows the two linked library diagrams. Coordinates
// are in the fitted game frame. Plan-only lifts have no travel action.
function feature(id,kind,name,x,z,to=[],planOnly=false){
 return {id,kind,name,x,z,to,planOnly,estimated:true};
}
const doeLift=level=>feature('doe-west','lift','Doe',-22,31,[level],true);
const spiral=to=>feature('gardner-stair','stairs','Main Stacks',...shaft,to);
const bank=id=>feature('gardner-lifts','lift','Main Stacks',65,1,['1','B','C','D'].filter(k=>k!==id),true);
lobby.features=[
 feature('doe-split','stairs','Doe',0,28,['2']),doeLift('2'),spiral(['B']),bank('1'),
 feature('brown','art','Bernice Layne Brown Gallery · The Etruscans',-10,22),
 feature('makers','studio','Library Makerspace',22,15),
 feature('desk','service','Circulation',65,7)
];
upper.features=[
 feature('doe-split','stairs','Doe',0,28,['1']),doeLift('1'),
 feature('berkeley-monmouth','art','Washington Rallying the Troops at Monmouth',24.5,62),
 feature('north-clock','art','North Reading Room · Clock',0,16)
];
for(const f of plans.slice(2)){
 f.features=[spiral(f.links),bank(f.id)];
}
// Marker positions approximate the symbols on the cited visitor maps.
// A marker never creates a door, travel action or accessible route.
function amenity(f,id,kind,name,x,z,opts={}){
 f.features.push({...feature(id,kind,name,x,z,[],true),source:f.source,...opts});
}
amenity(lobby,'glade-door','exit','Memorial Glade',0,-1,{planOnly:false,outdoors:true,entryId:building});
amenity(lobby,'welcome','service','Welcome',2,11);
amenity(lobby,'west-wc','restroom','Morrison · west',-27,32);
amenity(lobby,'desk-pc','computer','Circulation',58,11,{source:stacks});
amenity(lobby,'desk-print','printer','Circulation',55,4,{source:stacks});
amenity(lobby,'desk-scan','scanner','Circulation',53,4,{source:stacks});
amenity(lobby,'stacks-return','passage','To Doe 190',51,8.7,{planOnly:false,outdoors:false,source:stacks});
amenity(upper,'reference-print','printer','Reference Hall',10,21);
amenity(upper,'reference-scan','scanner','Reference Hall',16,21);
amenity(upper,'reference-water','water','Reference Hall',19,16);
for(const f of plans.slice(2)){
 amenity(f,'study-wc','restroom','East',56,10);
 amenity(f,'study-water','water','East',59,5);
 amenity(f,'study-pc','computer','East',42,-16);
 amenity(f,'study-scan','scanner','East',48,-16);
 amenity(f,'west-pc','computer','West',-4,f.id==='B'?-10:-17);
 amenity(f,'west-lift','lift','West',20,-8,{to:['B','C','D'].filter(k=>k!==f.id)});
 amenity(f,'east-egress','emergency','East',74,-14,{emergencyOnly:true});
 amenity(f,'study-egress','emergency','Study rooms',51,0,{emergencyOnly:true});
 if(f.id==='B')amenity(f,'study-print','printer','East',54,-16);
 if(f.id==='C'){
  // Moffitt's current playable excerpt stops at the café. Preserve the
  // visitor-map connection without routing into Gardner's west wall.
  const moffitt='https://www.lib.berkeley.edu/sites/default/files/moff-allfloors.pdf#page=2';
  f.sources=[stacks,moffitt];
  amenity(f,'moffitt-link','passage','Moffitt · Floor 3 (map only)',-36,-16,
    {outdoors:false,planOnly:true,source:moffitt});
 }
}
for(const f of plans)for(const p of f.features){
 p.source??=p.id.startsWith('gardner-')?stacks:f.source;
 p.floor=f.id;p.building=building;
}


