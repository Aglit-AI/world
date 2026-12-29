import {G} from '../core.js';
import {addBench} from '../benches.js';
import {installLifts} from './libraryLifts.js';
import {t} from '../i18n.js';
import {box as contact} from '../climb/solids.js';
import {surface} from './campusMasonry.js';

const cos=Math.cos(.259),sin=Math.sin(.259);
// OpenFreeMap 14/2631/6352 footway 89637170, steps 3073827080;
// 14/2632/6352 steps 5803370700. Run is mapped. Rises and tread
// divisions are visual estimates. Use the same top for feet and stone.
function outside(kit,origin,dx,dz){
  const {p,band,yaw}=surface(...origin,dx,dz,kit);
  const block=(a,y,d,w,h,depth,tint,options)=>{
    band(a,y,d,w,h,depth,tint);
    if(!kit.store||!kit.offset)return;
    const [x,,z]=p(a,y,d),o=kit.offset;
    kit.store.add(contact(o.x+x,o.z+z,w/2,depth/2,yaw,o.y+y-h/2,o.y+y+h/2,'smooth',options));
  };
  return {p,band,block,yaw};
}
function stoop({block},base,width,run,landing,count,rise){
  const step=(run-landing)/count;
  for(let i=0;i<count;i++){
    const h=rise*(i+1)/count,d=run-(i+.5)*step;
    block(0,base+h/2-.18,d,width,h+.36,step,i%3===1?'#baaf9d':'#c6baa7');
  }
  block(0,base+rise/2-.18,landing/2,width,rise+.36,landing,'#d1c5b3');
}

// Cantor 111. Museum directory (2024, F1) registered across the front
// flight, checked against the 2026 plan and the Lomita entrance photo.
// Local x increases south along the portico, z west into Main Lobby.
// 2024 F2 directory, 3100px crop at (765,820). The lower flights
// turn at image row 249, then meet at the center of Balcony 208.
// F1 and F2 align at the lift shaft and the twin stair openings.
const cantorID='stanford-cantor-arts-center';
const mainTrack=.66;
const lobbyHalf=8.7,lobbyStart=.4,lobbyEnd=10.6,portalHalf=1.5;
// F1 sheet, information symbol (217,661), local crop (765,2050).
// Register the visitor side of the desk. Counter size remains estimated.
const information=[(290-217)*.056,(766-661)*.056];
const lobbyDesk=[information[0],information[1]+1.02,2.72,.82];
// Both directories show publication sales behind Information on the
// south side of 111. Estimated display dimensions, clear of the rear pier.
// https://museum.stanford.edu/about/publications
const publications=[3.88,9.78,2.12,.68];
const [bookX,bookZ,bookW,bookD]=publications;
const bookStop={id:'cantor-publications',kind:'service',
  name:t('cantor.publications','Museum publications'),x:bookX,z:bookZ-bookD/2-.94,to:[]};
// Directory 2024, F1. Aligned to the 2026 visitor plan at the front
// steps, paired flights, water fountains and east elevator. A map symbol
// indicates the landing only. No through-routing into an unbuilt floor.
const stairs={inner:6.85,outer:8.6,start:5.2,count:22,run:.33,rise:.165,
  upperCount:12,meet:3};
stairs.turn=stairs.start+stairs.count*stairs.run;
stairs.upperRun=(stairs.inner-stairs.meet)/stairs.upperCount;
const upperRise=(stairs.count+stairs.upperCount)*stairs.rise;
const flights=[-1,1].map(side=>({side,x:side*(stairs.inner+stairs.outer)/2,
  w:stairs.outer-stairs.inner,z:(stairs.start+stairs.turn)/2,d:stairs.count*stairs.run}));
const neck=2.05,crossStart=14.6,crossEnd=18.8,hallEnd=23.1;
// Visitor directories (Dec 2024 and Dec 2026). Shared gallery
// envelope beyond the elevator. North is negative local x. Keep
// the inner courtyard and exterior wall outside this cut on both floors.
const northEdge=-5.45,southEdge=9.85,galleryEnd=35.2;
// 2024 directory p1, 3100 px wide, F2 crop (1220,1240).
// 211 clear 495..552 centred between 463 and 584. Register against
// the lift lobby, not the axis of the exterior stair. Retain clear span.
const galleryDoor=0,halfDoor=.98;
// 210 side opening y245..290 between y213 and y325. The December
// 2026 visitor map also shows 210 opening opposite the lift, not to 211.
const sideDoor=hallEnd-(267.5-213)*(hallEnd-crossEnd)/112;
const sideHalf=.86;
const upperLights=[[5.8,21],[0,24.8],[5.6,29.8]];
// Movable furnishing, estimated. No current exhibition is asserted.
const seat211={x:5.6,z:30.6,w:2.24,d:.62,h:.46};
const partition=2.05,opening=[27,32.5];
const galleryDepth=galleryEnd-hallEnd;
const hallRooms=[
  {x:-neck,z:lobbyEnd,w:neck*2,d:crossStart-lobbyEnd,name:'Passage',kind:'hall'},
  {x:-5.7,z:crossStart,w:11,d:crossEnd-crossStart,name:'Restroom hall',kind:'hall'},
  {x:-neck,z:crossEnd,w:neck*2,d:hallEnd-crossEnd,name:'Elevator landing',kind:'hall'}
];
// Keep the basins against the back wall. Pins are at the front lip,
// not inside the fixture. The directory and the current guide both
// put one drinking fountain beside each restroom vestibule.
const basins=[-4.18,3.66].map(x=>[x,crossEnd-.3,.64,.6]);
// One shaft beside both landings, independent of the exterior platform
// lift. Both indoor sills face the hall, centered between its returns.
const bankID='cantor-east-elevator',liftDoor={x:-neck,z:(crossEnd+hallEnd)/2};
const elevatorPin=floor=>({id:bankID,connectionId:bankID,kind:'lift',
  name:'Elevator · F'+floor+' landing',...liftDoor,to:[floor===1?'2':'1']});
const stairID=side=>side<0?'cantor-north-stair':'cantor-south-stair';
const lobbyPlan={building:cantorID,revision:12,id:'1',floorLabel:'F1',y:1.55,
  rooms:[{x:-lobbyHalf,z:lobbyStart,w:2*lobbyHalf,d:lobbyEnd-lobbyStart,name:'Main Lobby · 111',kind:'hall'},...hallRooms,
    {x:northEdge,z:hallEnd,w:partition-northEdge,d:galleryDepth,name:'Sarah Love Miedel Gallery · 121',kind:'room'},
    {x:partition,z:hallEnd,w:southEdge-partition,d:galleryDepth,name:'Stanford Family Gallery · 122',kind:'room'}],
  doors:[[0,mainTrack,portalHalf*2,0],...[lobbyEnd,crossStart,crossEnd].map(z=>[0,z,2*neck,0]),
    [0,hallEnd,2*neck,0],[partition,(opening[0]+opening[1])/2,0,opening[1]-opening[0]]],
  furniture:[lobbyDesk,publications,...basins],
  features:[
    {kind:'exit',name:'Lomita Drive · Main steps',id:cantorID+'-main',x:0,z:mainTrack,to:[],outdoors:true,publicEntry:true},
    {kind:'service',name:'Information desk',x:information[0],z:information[1],to:[]},
    bookStop,
    ...basins.map(([x,z])=>({kind:'water',name:x<0?'North fountain':'South fountain',x,z:z-.85,to:[]})),
    elevatorPin(1),
    {kind:'restroom',name:'Men',x:-5.7,z:16.7,planOnly:true,to:[]},
    {kind:'restroom',name:'Women',x:5.3,z:16.7,planOnly:true,to:[]},
    ...flights.map(({side,x})=>({id:stairID(side),connectionId:stairID(side),kind:'stairs',name:(side<0?'North':'South')+' stairs',
      x,z:stairs.start,to:['2']}))
  ]};
const stairRooms=flights.map(({side})=>({
  x:side<0?-stairs.outer:stairs.meet,z:stairs.turn,w:stairs.outer-stairs.meet,
  d:crossStart-stairs.turn,name:(side<0?'North':'South')+' turn',kind:'stairs'
}));
const balconyPlan={building:cantorID,revision:11,id:'2',floorLabel:'F2',y:1.55+upperRise,
  rooms:[
    {x:-stairs.meet,z:11.31,w:stairs.meet*2,d:crossStart-11.31,name:'Upper landing',kind:'hall'},
    ...stairRooms,
    {x:-lobbyHalf,z:crossStart,w:lobbyHalf*2,d:crossEnd-crossStart,name:'Geballe Family Balcony · 208',kind:'hall'},
    {x:-neck,z:crossEnd,w:neck*2,d:hallEnd-crossEnd,name:'Elevator landing',kind:'hall'},
    {x:neck,z:crossEnd,w:southEdge-neck,d:hallEnd-crossEnd,name:'Lynn Krywicki Gibbons Gallery · 210',kind:'room'},
    {x:northEdge,z:hallEnd,w:southEdge-northEdge,d:galleryDepth,name:'Ruth Levison Halperin Gallery · 211',kind:'room'}
  ],
  doors:[[neck,sideDoor,0,2*sideHalf],[galleryDoor,hallEnd,2*halfDoor,0],[0,crossStart,2*stairs.meet,0],[0,crossEnd,2*neck,0],
    ...flights.map(({side})=>[stairs.meet*side,(stairs.turn+crossStart)/2,0,crossStart-stairs.turn])],
  furniture:[[seat211.x,seat211.z,seat211.w,seat211.d]],
  features:[elevatorPin(2),
    ...flights.map(({side})=>({id:stairID(side),connectionId:stairID(side),kind:'stairs',name:(side<0?'North':'South')+' stairs',
      x:side*stairs.meet,z:(stairs.turn+crossStart)/2,to:['1']}))]
};
const returns210=[
  [(neck+southEdge)/2,crossEnd+.08,southEdge-neck,.16],
  ...[[crossEnd+.16,sideDoor-sideHalf],[sideDoor+sideHalf,hallEnd-.09]].map(
    ([a,b])=>[neck,(a+b)/2,.18,b-a])
];
const upperOnly=[
  ...returns210,
  ...[[northEdge,galleryDoor-halfDoor],[galleryDoor+halfDoor,southEdge]].map(
    ([a,b])=>[(a+b)/2,hallEnd,b-a,.18])
].map(([x,z,w,d])=>[x,balconyPlan.y,z,w,3.1,d]);
upperOnly.push([seat211.x,balconyPlan.y,seat211.z,seat211.w,seat211.h,seat211.d]);
const obstacles=lobbyPlan.furniture.map(([x,z,w,d])=>[x,1.55,z,w,1.1,d]);
for(const x of [-5.78,5.78])for(const z of [2.15,9.86])obstacles.push([x,1.55,z,.64,4.3,.64]);
for(const {x,side,w} of flights){
  // Mark the entire run as stairs rather than a furniture obstacle.
  lobbyPlan.doors.push([x,stairs.start,w,0],[x,stairs.turn,w,0]);
  balconyPlan.doors.push([x,stairs.turn,w,0]);
  lobbyPlan.rooms.push({x:x-w/2,z:stairs.start,w,d:stairs.turn-stairs.start,
    name:(side<0?'North':'South')+' stairs',kind:'stairs'});
  // Rails stop guidance from cutting across the lower flight or dropping
  // from the balcony onto a turn. The approach and both returns stay open.
  obstacles.push([side*(stairs.inner-.05),1.55,(stairs.start+stairs.turn)/2,.1,4.6,stairs.turn-stairs.start],
    [side*(stairs.meet+stairs.outer)/2,balconyPlan.y,crossStart+.06,stairs.outer-stairs.meet,1,.12]);
}
// Keep the map clear of the balcony lip and its short side returns.
obstacles.push([0,balconyPlan.y,11.37,2*stairs.meet,1,.12]);
for(const side of [-1,1]){
  obstacles.push([side*(stairs.meet-.055),balconyPlan.y,(11.4+stairs.turn)/2,.11,1,stairs.turn-11.4],
    [side*(stairs.meet+stairs.inner)/2,balconyPlan.y,stairs.turn-.045,stairs.inner-stairs.meet,1,.09]);
}
const lobbyPlans=[lobbyPlan,balconyPlan];
export function lobbyStudy(pt,dx,dz){
  const [x,z]=pt(0,-3.25);
  return {door:{x,z,dx,dz},mapAt(px,pz,feet){
    if(feet<.45||feet>balconyPlan.y+2.2)return;
    const a=(px-x)*dx+(pz-z)*dz,d=(pz-z)*dx-(px-x)*dz;
    if(d<0||d>galleryEnd)return;
    // Switch on the shared turn, not over the level F1 hall below.
    const lateral=Math.abs(a);
    const inFlight=lateral>=stairs.inner&&lateral<=stairs.outer;
    const turn=inFlight&&d>=stairs.turn&&d<crossStart;
    const up=(feet>lobbyPlan.y+stairs.count*stairs.rise-.35&&d>=stairs.turn)||
      (feet>balconyPlan.y-.7&&d>=11.31);
    const level=up?balconyPlan:lobbyPlan;
    const room=d<lobbyStart&&Math.abs(a)<=portalHalf?lobbyPlan.rooms[0]:
      level.rooms.find(r=>a>=r.x&&a<=r.x+r.w&&d>=r.z-.01&&d<=r.z+r.d+.01);
    const lower=!up&&inFlight&&d>=stairs.start&&d<=stairs.turn;
    if(!room&&!lower)return;
    if(up&&Math.abs(d-hallEnd)<.09&&Math.abs(a-galleryDoor)>halfDoor)return;
    if(up&&Math.abs(a-neck)<.09&&d>=crossEnd&&d<hallEnd&&Math.abs(d-sideDoor)>sideHalf)return;
    if(up&&d>=crossEnd&&d<crossEnd+.16&&a>neck)return;
    if(!up&&Math.abs(a-partition)<.09&&d>=hallEnd&&(d<opening[0]||d>opening[1]))return;
    // Limit the upper map to the landing and the two stair wells.
    if(up&&d<crossStart&&lateral>stairs.outer)return;
    if(up&&Math.abs(a)>stairs.meet&&d<stairs.turn-.02)return;
    return {name:'Cantor Arts Center',plans:lobbyPlans,id:level.id,
      room:lower||turn?(a<0?'North stairs':'South stairs'):room.name,obstacles,
      x:a,z:d,planAngle:Math.atan2(dz,dx),outline:true};
  }};
}

// The same notch cuts both the terrain contact and the triangulated roof.
// Return to the elevator neck on each side. No cuts into the courtyard.
export function lobbyNotch(pt){
  const at=(a,d)=>pt(a,-3.25-d);
  return [pt(-9,0),at(-9,0),at(-portalHalf,0),at(-portalHalf,lobbyStart),
    at(-lobbyHalf,lobbyStart),at(-lobbyHalf,crossEnd),at(-neck,crossEnd),
    // Leave 25 cm outside the cabin walls for the district contacts.
    at(-neck,liftDoor.z-1.75),at(-neck-2.8,liftDoor.z-1.75),
    at(-neck-2.8,liftDoor.z+1.75),at(-neck,liftDoor.z+1.75),
    at(-neck,hallEnd),at(northEdge,hallEnd),at(northEdge,galleryEnd),
    at(southEdge,galleryEnd),at(southEdge,crossEnd),at(lobbyHalf,crossEnd),
    at(lobbyHalf,lobbyStart),at(portalHalf,lobbyStart),at(portalHalf,0),at(9,0),pt(9,0)];
}
function cantorLobby(kit,s,y,top,linked){
  const {band,block,p,yaw}=s;
  const at=(a,h,d)=>p(a,y+h,-3.25-d);
  const trim=(a,h,d,w,b,l,t)=>band(a,y+h,-3.25-d,w,b,l,t);
  const solid=(a,h,d,w,b,l,t)=>block(a,y+h,-3.25-d,w,b,l,t);
  const marble='#c2bfb6',cream='#f1ebdf',rail='#57483b',edge='#9a9387';
  const h=top-y;
  const finishes=['floor','door-head','north-flight','south-flight','rails','counter','publications','walls','arcade','ceiling','hall-floor','hall-ceiling','hall-trim','elevator-doors','wc-doors','water-north','water-south','balcony-208','turns','upper-flights','balcony-rails','upper-landing','upper-lift-doors','gallery-121','gallery-122','gallery-211','gallery-211-jambs','gallery-floor-joints'];
  if(kit.components)for(const part of finishes)kit.components.push({id:cantorID+'/111/'+part,glass:false,lightSource:false});
  // https://museum.stanford.edu/sites/default/files/2026-12/4-color_map_for_website.pdf
  // F1 (2026), Stanford 07-100 entrance photo below (undated, reviewed 2026).
  // High confidence in axial approach, low in estimated opening and reveal sizes.
  const clearWidth=portalHalf*2;
  solid(0,-.24,lobbyStart/2,clearWidth,.48,lobbyStart,marble);
  solid(0,-.24,5.5,17.4,.48,10.2,marble);
  solid(0,(h+3.6)/2,lobbyStart/2,clearWidth,h-3.6,lobbyStart,'#d6bd96');
  // Stone joints and staggered tile shades, without a second collision floor.
  for(let i=0;i<12;i++)for(let j=0;j<7;j++){
    const w=17.4/12,d=10.2/7;
    trim(-8.7+(i+.5)*w,.003,.4+(j+.5)*d,w-.018,.008,d-.018,
      ['#d4d0c7','#ded9cf','#d8d5cb'][(i+2*j)%3]);
  }
  for(const side of [-1,1]){
    // Jamb returns stop at the notch on both faces of the sill.
    trim(side*(portalHalf+.05),1.8,lobbyStart/2,.1,3.6,lobbyStart+.06,rail);
    for(const face of [-.045,lobbyStart+.045])
      trim(side*(portalHalf+.075),1.8,face,.15,3.6,.03,edge);
    trim(side*8.61,2.24,5.5,.15,4.48,10.2,marble);
    trim(side*8.61,(h+4.48)/2,5.5,.15,h-4.48,10.2,cream);
    trim(side*5.1,2.27,.47,7.19,4.54,.12,marble);
    trim(side*5.1,(h+4.54)/2,.47,7.19,h-4.54,.12,cream);
    for(const z of [2.15,9.86]){
      solid(side*5.78,2.15,z,.64,4.3,.64,marble);
      trim(side*5.78,4.38,z,.98,.22,.98,cream);
      trim(side*5.78,(h+4.49)/2,z,.56,h-4.49,.56,cream);
    }
  }
  // Main lobby to Geballe Family Balcony. The paired lower runs turn
  // inward on a flat landing. All rises are estimates, with no warp or
  // change of scene. These bounds also define the indoor plan.
  const {start,count,run,rise,inner,outer,turn,upperCount,upperRun,meet}=stairs;
  const mid=count*rise,deck=upperRise;
  const slab=(x0,x1,z0,z1,lo,hi,tint)=>solid((x0+x1)/2,(lo+hi)/2,(z0+z1)/2,x1-x0,hi-lo,z1-z0,tint);
  const lowerTop=3.55;
  for(const side of [-1,1]){
    const sideBlock=(a,b,z0,z1,lo,hi,tint)=>slab(side<0?-b:a,side<0?-a:b,z0,z1,lo,hi,tint);
    for(let j=0;j<count;j++){
      const h0=(j+1)*rise,z=start+j*run;
      sideBlock(inner,outer,z,z+run,-.12,h0,j%2?marble:'#b4b0a8');
      // Solid balustrade profile with brass cap, clear of the walking line.
      sideBlock(inner-.1,inner,z,z+run,0,h0+1,rail);
      trim(side*(inner-.05),h0+1.025,z+run/2,.145,.075,run+.015,'#b38a49');
    }
    sideBlock(inner,outer,turn,crossStart,0,mid,marble);
    // No raised edge across the bend. Return guard runs on the outer
    // side of the upper flight and the underside stays outside F1.
    for(let j=0;j<upperCount;j++){
      const a=inner-(j+1)*upperRun,h0=mid+(j+1)*rise;
      sideBlock(a,a+upperRun,turn,crossStart,0,h0,j%2?marble:'#b4b0a8');
      sideBlock(a,a+upperRun,turn-.09,turn,0,h0+1,rail);
      trim(side*(a+upperRun/2),h0+1.025,turn-.055,upperRun+.01,.075,.15,'#b38a49');
    }
    sideBlock(meet,outer,crossStart,crossStart+.12,mid,deck+1,rail);
    trim(side*(meet+outer)/2,deck+1.04,crossStart+.06,outer-meet,.08,.16,'#b38a49');
    sideBlock(neck,inner-.1,lobbyEnd,turn,0,lowerTop,marble);
    sideBlock(neck,meet,lobbyEnd,crossStart,lowerTop,deck,marble);
    sideBlock(neck,meet,turn,crossStart,0,lowerTop,marble);
    // The 2024 floor directory does not show a public opening from 111
    // into the spaces under either turn.
    sideBlock(neck,inner-.1,lobbyEnd,lobbyEnd+.12,lowerTop,deck,marble);
    sideBlock(meet,inner-.1,lobbyEnd+.12,turn,lowerTop,deck,marble);
    sideBlock(meet-.11,meet,11.4,turn,deck,deck+1,rail);
    const end=side<0?5.7:5.3;
    sideBlock(end,lobbyHalf,crossStart,crossEnd,0,deck,cream);
    sideBlock(neck,end,crossStart,crossStart+.1,0,lowerTop,marble);
    // Closed gallery boundaries. Keep the F2 deck away from the F1 void.
    sideBlock(outer,lobbyHalf,10.6,crossStart,0,deck,marble);
  }
  slab(-neck,neck,lobbyEnd,crossStart,lowerTop,deck,cream);
  slab(-meet,meet,11.31,11.43,deck,deck+1,rail);
  trim(0,deck+1.045,11.37,2*meet,.09,.15,'#b38a49');
  // Cover the lobby side of the gallery ceiling over the new footprint.
  slab(-lobbyHalf,lobbyHalf,lobbyEnd,crossEnd,h-.42,h,cream);
  slab(-neck,neck,crossEnd,hallEnd,h-.42,h,cream);
  for(const r of hallRooms){
    const a=r.x+r.w/2,z=r.z+r.d/2;
    solid(a,-.24,z,r.w,.48,r.d,marble);
    if(r.z>=crossStart)solid(a,(deck+lowerTop)/2,z,r.w,deck-lowerTop,r.d,cream);
    for(let j=1;j<4;j++)trim(a,.004,r.z+j*r.d/4,r.w,.01,.018,edge);
    for(const side of [-1,1]){
      if(r.z===crossEnd&&side<0){
        // Stop the wall finish on both sides of the real shaft opening.
        for(const sign of [-1,1])for(const level of [0,deck]){
          const span=r.d/2-1.5;
          trim(-neck+.05,level+1.76,liftDoor.z+sign*(1.5+span/2),.1,3.52,span,cream);
        }
        continue;
      }
      const end=a+side*r.w/2;
      trim(end-side*.05,1.76,z,.1,3.52,r.d,cream);
      trim(end-side*.1,.16,z,.12,.3,r.d,edge);
      trim(end-side*.1,3.37,z,.14,.18,r.d,marble);
    }
  }
  // Keep the unmodeled F1 service volume sealed. Carry the 210 deck
  // on it and stop the walls at the ceiling underside, clear of 211.
  slab(neck,southEdge,crossEnd,hallEnd,-.48,deck,cream);
  slab(neck,southEdge,crossEnd,hallEnd,h-.42,h,cream);
  const high210=h-.42-deck;
  for(const [x,z,w,d] of returns210){
    slab(x-w/2,x+w/2,z-d/2,z+d/2,deck,h-.42,cream);
  }
  slab(neck-.09,neck+.09,sideDoor-sideHalf,sideDoor+sideHalf,deck+3.1,h-.42,cream);
  for(const k of [-1,1])
    trim(neck,deck+1.55,sideDoor+k*(sideHalf+.04),.22,3.1,.08,edge);
  trim(neck,deck+3.14,sideDoor,.22,.08,sideHalf*2+.16,edge);
  trim(southEdge-.04,deck+high210/2,sideDoor,.08,high210,hallEnd-crossEnd-.4,cream);
  for(let i=1;i<8;i++)trim(neck+i*(southEdge-neck)/8,deck+.003,liftDoor.z,.013,.008,hallEnd-crossEnd-.54,edge);
  for(const [a,d] of upperLights){
    trim(a,deck+(3.48+high210)/2,d,.04,high210-3.48,.04,rail);
    trim(a,deck+3.45,d,1.12,.06,.15,rail);
    trim(a,deck+3.40,d,.98,.04,.12,'#ffeed0');
  }
  // Match the stone joints to the two opening axes. Keep the lift
  // threshold and door pocket clear, including on a return to the car.
  for(const k of [-1,1]){
    trim(0,deck+.002,liftDoor.z+k*.78,2*neck-.32,.004,.022,edge);
    trim(k*halfDoor,deck+.002,(hallEnd+liftDoor.z+.8)/2,.022,.004,hallEnd-liftDoor.z-.8,edge);
  }
  const seat=seat211;
  for(const k of [-1,1])solid(seat.x+k*.84,deck+.18,seat.z,.1,.36,.5,rail);
  solid(seat.x,deck+seat.h-.05,seat.z,seat.w,.1,seat.d,'#af7950');
  for(let k=-2;k<=2;k++)trim(seat.x,deck+seat.h+.001,seat.z+.11*k,seat.w-.02,.002,.008,rail);
  // The upper doorway is narrower than the lower gallery entrance.
  // Use closed slabs for the floor and ceiling and leave the jamb gap
  // empty through the full depth. No transfer to an unbuilt rear room.
  slab(northEdge,southEdge,hallEnd,galleryEnd,-.48,0,marble);
  slab(northEdge,southEdge,hallEnd,galleryEnd,lowerTop,deck,cream);
  slab(northEdge,southEdge,hallEnd,galleryEnd,h-.42,h,cream);
  for(const [lo,hi] of [[hallEnd,opening[0]],[opening[1],galleryEnd]])
    slab(partition-.09,partition+.09,lo,hi,0,lowerTop,cream);
  for(const side of [-1,1]){
    const x=side<0?northEdge:southEdge;
    const jamb=galleryDoor+side*halfDoor;
    slab(Math.min(x,jamb),Math.max(x,jamb),hallEnd-.09,hallEnd+.09,deck,h-.42,cream);
    trim(jamb+side*.05,deck+1.55,hallEnd,.1,3.1,.24,edge);
  }
  slab(galleryDoor-halfDoor,galleryDoor+halfDoor,hallEnd-.09,hallEnd+.09,deck+3.1,h-.42,cream);
  trim(galleryDoor,deck+3.14,hallEnd,2*halfDoor+.2,.08,.24,edge);
  const galleryCenter=(northEdge+southEdge)/2,midDepth=(hallEnd+galleryEnd)/2;
  // Neutral estimated finishes. No assumptions about current artwork.
  for(const [level,ceiling] of [[0,lowerTop],[deck,h-.42]]){
    const high=ceiling-level;
    for(const side of [-1,1]){
      const x=(side<0?northEdge:southEdge)-side*.04;
      trim(x,level+high/2,midDepth,.08,high,galleryDepth,'#eee9df');
      trim(x-side*.045,level+.085,midDepth,.028,.17,galleryDepth,marble);
    }
    // The cut is shared by 121 and 211 on the linked shell.
    if(!linked){
      trim(galleryCenter,level+high/2,galleryEnd-.045,southEdge-northEdge,high,.09,'#ede7dc');

    }else{
      for(const [a,b] of [[northEdge,-mouth],[mouth,southEdge]])
        trim((a+b)/2,level+high/2,galleryEnd-.045,b-a,high,.09,'#ede7dc');
      solid(0,level+(3.08+high)/2,galleryEnd,2*mouth,high-3.08,.18,cream);
    }
    for(let j=1;j<11;j++)
      trim(galleryCenter,level+.003,hallEnd+j*galleryDepth/11,southEdge-northEdge-.2,.008,.013,'#aba69c');
  }
  if(linked){
    // Two non-overlapping floor fields leave the courtyard open.
    for(const [a,b,u,v] of [[-mouth,mouth,galleryEnd,nearCourt],[-mouth,stop220,nearCourt,farWall]]){
      slab(a,b,u,v,deck-.26,deck,marble);
      slab(a,b,u,v,deck+ceil220,deck+ceil220+.2,cream);
    }
    for(const [x,z,w,d] of walls220){
      block(x,y+deck+ceil220/2,-lip-z,w,ceil220,d,cream,{noGrip:true});
      trim(x,deck+.08,z,w+.02,.16,d+.02,edge);
      trim(x,deck+ceil220-.18,z,w+.02,.08,d+.02,marble);
    }
    for(const side of [-1,1])
      trim(side*(mouth+.06),deck+1.54,galleryEnd,.12,3.08,.23,edge);
    trim(0,deck+3.14,galleryEnd,2*mouth+.24,.12,.23,edge);
    for(let x=0;x<stop220;x+=1.3)
      trim(x,deck+.001,38.75,.012,.002,farWall-nearCourt-.18,'#928b82');
    for(const seat of seats220){
      for(const k of [-1,1])solid(seat.x+k*.84,deck+.18,seat.z,.1,.36,.5,rail);
      solid(seat.x,deck+seat.h-.05,seat.z,seat.w,.1,seat.d,'#ae7d55');
      for(let k=-2;k<=2;k++)trim(seat.x,deck+seat.h+.001,seat.z+.11*k,seat.w-.02,.002,.008,rail);
    }
    for(const x of lamps220){
      trim(x,deck+3.55,38.75,.04,.4,.04,rail);
      trim(x,deck+3.34,38.75,1.02,.06,.26,rail);
    }
  }
  // Stone joints on the level portion of the balcony only.
  for(let i=-7;i<=7;i++)trim(i*1.12,deck+.006,16.74,.018,.012,4.02,edge);
  for(const side of [-1,1]){
    trim(side*5.37,deck+.16,crossEnd-.08,6.55,.32,.14,marble);
    for(const z of [15.2,18.1]){
      trim(side*8.53,deck+2.1,z,.29,4.2,.48,cream);
      trim(side*8.5,deck+4.24,z,.36,.15,.66,marble);
    }
  }
  // Floor positions from both guides. Fixture sizes and finish estimated.
  for(const [a,z,w,d] of basins){
    solid(a,.44,z,w,.88,d,'#908f87');
    trim(a,.88,z,w+.02,.055,d+.02,'#cbc9bd');
    trim(a,.91,z,.49,.017,.37,'#686e71');
    trim(a,1.04,z+.25,w,.28,.075,'#b3b5b4');
    trim(a+.21,.965,z-.085,.055,.085,.058,'#cdcfc8');
  }
  for(const end of [-5.7,5.3]){
    const side=Math.sign(end);
    trim(end-side*.14,1.12,16.7,.12,2.24,1.46,rail);
    trim(end-side*.22,1.05,16.22,.09,.34,.07,'#b9ac8a');
  }
  // Triple arcade facing the lobby.
  for(const a of [-5.76,0,5.76]){
    const arc=(j,r)=>at(a+r*Math.cos(Math.PI*j/18),7.05+r*Math.sin(Math.PI*j/18),10.19);
    for(let j=0;j<18;j++)kit.quad(arc(j,2.54),arc(j+1,2.54),arc(j+1,2.78),arc(j,2.78),cream);
    for(const side of [-1,1])trim(a+side*2.66,5.83,10.19,.24,2.47,.2,cream);
  }
  const [a,d,w,l]=lobbyDesk;
  solid(a,.49,d,w,.98,l,'#d1c5b6');
  trim(a,1.025,d,w+.14,.09,l+.1,cream);
  trim(a,.14,d-l/2,.98*w,.12,.05,rail);
  // Stanford visitor services check-in photograph, November 2022.
  // Pale inset counter, tablet, visitor sheet and two sizes of leaflet.
  // https://museum.stanford.edu/sites/default/files/images/2022-11/vs-checkin-desk.jpg
  const paper='#fff9e8',ink='#263847';
  trim(a,.56,d-l/2-.012,w-.18,.72,.024,'#efeee9');
  trim(a,1.087,d+.18,.32,.034,.21,ink);
  trim(a,1.106,d+.18,.283,.006,.174,'#567383');
  trim(a+.54,1.074,d-.1,.32,.008,.4,paper);
  for(const side of [-1,1])trim(a+.54+side*.058,1.08,d-.1,.091,.005,.24,side<0?'#aca996':'#c19454');
  for(const [x,width,height,color] of [[a-.97,.17,.24,'#794f48'],[a-.68,.28,.34,'#385979']]){
    trim(x,1.086,d-.12,width+.035,.032,.19,edge);
    trim(x,1.1+height/2,d-.12,width,height,.065,color);
    trim(x,1.1+height*.78,d-.155,width*.72,.035,.008,paper);
    trim(x,1.14,d-.19,width+.03,.09,.018,'#99aeb9');
  }
  // Stationary catalogue display. One contact for the entire cabinet,
  // with the route target on the aisle side. Covers are original colour studies.
  solid(bookX,.45,bookZ,bookW,.9,bookD,cream);
  trim(bookX,.09,bookZ-bookD/2,.94*bookW,.13,.026,rail);
  const covers=['#265071','#af6538','#355852','#893f52','#c7a054'];
  for(let i=0;i<covers.length;i++){
    const x=bookX+(i-2)*.39,thick=.06+.025*(i%3);
    trim(x,.9+thick/2,bookZ-.085,.27,thick,.32,paper);
    trim(x,.906+thick,bookZ-.085,.282,.012,.33,covers[i]);
    trim(x,.916+thick,bookZ-.18,.16,.008,.025,paper);
    trim(x,.92,bookZ+.2,.26,.04,.1,rail);
    trim(x,1.105,bookZ+.2,.25,.33,.046,covers[i]);
    trim(x,1.19,bookZ+.175,.18,.036,.008,paper);
  }
  // Circular roof light in the original lobby photo. The ceiling stops
  // at the rim. The closed overhead contact is independent of glazing.
  const center=at(0,h-.1,5.5),verts=[];
  const roof=(j,r,level)=>at(Math.cos(j*Math.PI/16)*r,level,5.5+Math.sin(j*Math.PI/16)*r);
  const border=j=>roof(j,5.1/Math.max(Math.abs(Math.cos(j*Math.PI/16)),Math.abs(Math.sin(j*Math.PI/16))),h-1.42);
  for(const side of [-1,1])trim(side*6.9,h-.71,5.5,3.6,1.42,10.2,cream);
  // Existing 111 photo study, retained 2026. Circular layout medium
  // confidence. Hub, rib sections and glazing seats are estimates.
  const hub=at(0,h-.19,5.5);
  for(let j=0;j<32;j++){
    const u=roof(j,1.65,h-.1),v=roof(j+1,1.65,h-.1);
    verts.push(...center,...u,...v);
    kit.quad(u,v,border(j+1),border(j),j%2?'#e4ded0':'#ede8dc');
    // A deep reveal joins the pane to the underside of the rim.
    const ring=(r,level,k)=>roof(j+k,r,h-level);
    kit.quad(u,v,ring(1.65,.19,1),ring(1.65,.19,0),rail);
    kit.quad(ring(1.65,.19,0),ring(1.65,.19,1),ring(1.9,.19,1),ring(1.9,.19,0),edge);
    const left=ring(.17,.19,0),right=ring(.17,.19,1);
    kit.tri(hub,left,right,edge);
    kit.quad(left,right,ring(.17,.1,1),ring(.17,.1,0),rail);
    // Constant-width radial bars, seated between the hub and rim.
    const end=ring(1.65,.19,.1),start=ring(1.65,.19,0);
    kit.quad(left,right,end,start,rail);
    kit.quad(left,start,u,ring(.17,.1,0),edge);
    kit.quad(right,end,ring(1.65,.1,.1),ring(.17,.1,1),edge);
  }
  if(kit.store&&kit.offset){
    const o=kit.offset;
    kit.store.add(contact(o.x+center[0],o.z+center[2],8.7,5.1,yaw,o.y+top-1.43,o.y+top,'roof'));
  }
  if(kit.fixtureKit){
    const {T,parent}=kit.fixtureKit;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.computeVertexNormals();
    const mat=new T.MeshLambertMaterial({color:'#c7e2eb',side:T.DoubleSide,transparent:true,opacity:.34,depthWrite:false});
    const pane=new T.Mesh(geo,mat);
    pane.name='Cantor · Main Lobby 111 · skylight';
    pane.userData.components=[{id:cantorID+'/111/skylight',glass:true,lightSource:false}];
    // The Cantor fixture group owns this geometry and material together.
    parent.add(pane);
  }
}


// Stanford 07-100. Preserve both courtyard rings and the campus-side
// wings. Recess only the entry bay, so the portico has a real back wall.
// https://campus-map.stanford.edu/images_repo/bldg/07-100/07-100-1.jpg
// https://maps.stanford.edu/ada/pdf/ADAMAP07-100.pdf
// Stanford 07-100 · 328 Lomita Drive · partial F1 and F2, 2026-12-28.
// https://museum.stanford.edu/visit — south ramp distinct from front lift.
// https://maps.stanford.edu/ada/pdf/ADAMAP07-100.pdf (Aug 2015) Rodin garden turn.
// https://museum.stanford.edu/sites/default/files/2026-12/4-color_map_for_website.pdf
// F1: garden steps, Diekman south facet and information point. F2: no
// floor above this entry on visitor sheet. Preserve exterior roof envelope.
// https://arts.stanford.edu/wp-content/uploads/2019/08/IMG_0757-1140x760.jpg
// https://campus-map.stanford.edu/images_repo/bldg/07-100/07-100-1.jpg
// OSM r12236339 outer w232841879, courtyard w900330539. OpenFreeMap
// 20261220 2631/6352 feature 31263520 also contains unrelated polygons.
// n6332444290 Lomita, n6332444289 south. w690344359 bypasses steps
// w690344356 and meets w690344355. Keep both mapped routes and garden.
// Garden seating n6476775223/24/25/26/28 remains with streetFurniture.js
// so streamed bench contacts and sitting interactions have just one owner.
// Door travel, glazing, fixture poses, stair counts, grade and gallery
// limit are estimates. No courtyard shortcut, exterior lift ride or B1 routing.
// No mounted terrain, angle, walk, accessibility or reload acceptance.
const south=50.36,axis=30.1,lip=3.25,roomBack=south-8,halfBay=3.45;
const gardenZ=axis-lip,runEnd=84.5,runTop=54.7,rampD=38.7;
// Rodin approach only. OSM w690344356 ends at a=57.95, v=29.40.
// Keep both the mapped axis and the previous door alignment on the
// flight. Left cheek extends to the south bay return (estimated width).
// The elevated turn is a retained walk, with no underpass.
const stairToe=58,stairRight=axis-1.65,stairLeft=axis+halfBay-.2;
const turnBack=52.6,rampHalf=1.05,flightCount=10;
const rampInside=rampD-rampHalf,rampOutside=rampD+rampHalf;
const gardenApron=[[turnBack,-rampOutside],[runEnd,-rampOutside],
  [runEnd,-rampInside],[runTop,-rampInside],[runTop,-stairLeft],
  [stairToe,-stairLeft],[stairToe,-stairRight],[south,-stairRight],
  [south,-stairLeft],[turnBack,-stairLeft]];
// F1 p1 https://museum.stanford.edu/sites/default/files/2026-12/4-color_map_for_website.pdf
// F1 p1 https://museum.stanford.edu/sites/default/files/inline-files/Cantor_map_for_website_12-18-24-A.pdf
// 2024 sheet at 2600 px, crop (80,1630): 121 rear opening near (805,200),
// Meier 134 between rows 115 and 175, Diekman throat at (319,175)
// beside the west lift. The 2026 guide retains both openings. Follow
// the west side of courtyard 117, never a chord through the courtyard.
// Register to both existing sills, the stair pair and the OSM courtyard.
// The court's west edge reaches z=36.21. Keep the long run beyond it.
// Estimated widths, chamfers, light positions and head heights. Only
// the visitor path in 134, not the auditorium, cafe, B1 or west lift.
const mouth=1.4,westA=39.85,westB=42.95,nearCourt=37.2,farWall=40.3;
const shoulder=gardenZ+halfBay,toe=gardenZ-halfBay,returnX=33.65;
const meier=[[-mouth,galleryEnd],[mouth,galleryEnd],[mouth,nearCourt],
  [westA,nearCourt],[westB,nearCourt],[westB,farWall],[-mouth,farWall]];
const diekman=[[returnX,toe],[south,toe],[south,shoulder],[44.35,shoulder],
  [44.35,31.2],[43.55,35.1],[westB,35.1],[westB,nearCourt],
  [westA,nearCourt],[westA,35.1],[38.9,35.1],[returnX,shoulder]];
function mappedGallery(name,ring){
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),x=Math.min(...xs),z=Math.min(...zs);
  return {x,z,w:Math.max(...xs)-x,d:Math.max(...zs)-z,
    visitRings:[ring],name,kind:'room'};
}
// F2, 2024 p1 and Dec 2026 guide. Kwee returns south from 211
// above 134. Stop short of the west shaft, terrace and 221.
const stop220=26,ceil220=3.75;
const ring220=[...meier.slice(0,3),[stop220,nearCourt],[stop220,farWall],[-mouth,farWall]];
const room220=mappedGallery('H.L. Kwee Galleria · 220',ring220);
const seats220=[7,19].map(x=>({x,z:farWall-.51,w:2.24,h:.46,d:.62}));
const lamps220=[1,7,13,19,24];
const walls220=ring220.slice(1).map(([a,b],i)=>{
  const [x,z]=ring220[(i+2)%ring220.length];
  return [(a+x)/2,(b+z)/2,Math.abs(x-a)||.14,Math.abs(z-b)||.14];
});
const gardenRoom=mappedGallery('Susan & John Diekman Gallery · 132',diekman);
const meierRoom=mappedGallery('Meier Family Gallery · 134',meier);
function within(ring,x,z){
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[c,d]=ring[j];
    if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))inside=!inside;
  }
  return inside;
}
function linkRoom(x,z){
  if(x< -mouth||x>south||z<toe||z>farWall)return;
  if(within(diekman,x,z))return gardenRoom;
  if(within(meier,x,z))return meierRoom;
}
function westLink(kit,s,floor){
  const {p,band,block,yaw}=s;
  const point=(x,z,h)=>p(x,floor+h,-lip-z);
  const cream='#ede6d9',marble='#c9bfae';
  // Floor and soffit follow the plan. Do not paint rectangular bounds
  // over the courtyard or fill the existing garden sill a second time.
  const rect=(a,b,u,v,h)=>{
    block((a+b)/2,floor-.16,-lip-(u+v)/2,b-a,.32,v-u,marble);
    block((a+b)/2,floor+h,-lip-(u+v)/2,b-a,.2,v-u,'#f4eee4');
  };
  rect(-mouth,mouth,galleryEnd,nearCourt,3.55);
  rect(-mouth,westB,nearCourt,farWall,3.55);
  rect(westA,westB,35.1,nearCourt,3.55);
  rect(returnX,roomBack,toe,shoulder,5);
  // The faceted west end is convex. Both contact and triangles stop
  // against the angled sides. Front half already has its slab and ceiling.
  const bay=[[returnX,shoulder],...diekman.slice(3,7),[38.9,35.1]];
  for(let j=1;j<bay.length-1;j++){
    const [a,b,c]=[bay[0],bay[j],bay[j+1]];
    kit.tri(point(...a,0),point(...c,0),point(...b,0),marble);
    kit.tri(point(...a,4.9),point(...b,4.9),point(...c,4.9),'#f4eee4');
  }
  if(kit.store&&kit.offset){
    const o=kit.offset,[u,,v]=point(39,32.7,0);
    const footprint=(x,z)=>{
      const [a,,b]=point(0,0,0),dx=x-o.x-a,dz=z-o.z-b;
      return within(bay,dx*Math.cos(yaw)-dz*Math.sin(yaw),-dx*Math.sin(yaw)-dz*Math.cos(yaw));
    };
    for(const [lo,hi] of [[-.32,0],[4.9,5.1]])kit.store.add(contact(u+o.x,v+o.z,5.5,2.5,yaw,
      floor+o.y+lo,floor+o.y+hi,'smooth',{footprint}));
  }
  const wall=(a,b,h)=>{
    const [x,,z]=point(...a,0),[u,,v]=point(...b,0),w=Math.hypot(u-x,v-z);
    const edge=outside(kit,[(x+u)/2,(z+v)/2],(u-x)/w,(v-z)/w);
    // The return is an indoor walking turn. Keep its solid wall but
    // do not transition into climbing when rounding the gallery corner.
    edge.block(0,floor+h/2,0,w+.02,h,.14,cream,{noGrip:true});
    edge.band(0,floor+.11,0,w,.22,.17,'#9c9385');
    edge.band(0,floor+h-.22,0,w,.12,.17,'#ded5c4');
  };
  for(const [ring,open,h] of [[meier,[0,3],3.55],[diekman,[1,7],5]])
    ring.forEach((a,i)=>{if(!open.includes(i))wall(a,ring[(i+1)%ring.length],h)});
  // Recessed stone returns at each change of gallery. Keep the
  // reveal on the wall side of the physical gap in either direction.
  for(const [a,b,z] of [[-mouth,mouth,galleryEnd],[westA,westB,35.1]]){
    for(const x of [a-.08,b+.08]){
      band(x,floor+1.54,-lip-z,.16,3.08,.24,'#c2bbae');
      band(x,floor+.15,-lip-z,.19,.3,.27,'#948577');
    }
    band((a+b)/2,floor+3.16,-lip-z,b-a+.32,.16,.26,'#c2bbae');
  }
  block((westA+westB)/2,floor+3.26,-lip-35.1,westB-westA,.36,.16,cream);
  block((westA+westB)/2,floor+4.22,-lip-35.1,westB-westA,1.56,.16,cream);
  for(let x=1;x<westB;x+=1.5)band(x,floor+.002,-lip-(nearCourt+farWall)/2,.013,.004,farWall-nearCourt,'#998f80');
  for(const x of linkLights)band(x,floor+3.39,-lip-38.75,.9,.1,.23,'#fff5dc');
}
const linkLights=[2,10,18,26,34,41.4];
const slide=(half,side,t)=>side*(half/2+t*(half+.08));
// Shared bank convention: u along the door and v out to the landing.
// Rotate the entire plan, including rings, picking, map heading and both
// contact layers. The controller and the map use the same physical sill.
const bankPoint=(x,z)=>[liftDoor.z-z,x-liftDoor.x];
const bankRect=([x,z,w,d])=>[...bankPoint(x,z),d,w];
function bankPlan(f){
  const rooms=f.rooms.map(r=>{
    const [x,z]=bankPoint(r.x,r.z+r.d);
    return {...r,x,z,w:r.d,d:r.w,visitRings:r.visitRings?.map(ring=>ring.map(([a,b])=>bankPoint(a,b)))};
  });
  rooms.push({x:-1.38,z:-2.43,w:2.76,d:2.43,name:'East elevator',kind:'room'});
  const features=f.features.map(p=>{
    const [x,z]=bankPoint(p.x,p.z);
    return {...p,x,z};
  });
  return {...f,rooms,features,doors:[...f.doors.map(bankRect),[0,0,1.56,0]],
    furniture:f.furniture.map(bankRect)};
}
function bankContacts(rows){
  const walls=[];
  for(const side of [-1,1]){
    walls.push([side*1.44,1.55,-1.275,.12,upperRise+3.65,2.55]);
    walls.push([side*1.11,1.55,.055,.66,upperRise+3.65,.03]);
  }
  walls.push([0,1.55,-2.49,2.8,upperRise+3.65,.12]);
  return rows.map(([x,y,z,w,h,d])=>{
    const [u,v]=bankPoint(x,z);
    return [u,y,v,d,h,w];
  }).concat(walls);
}

// 18 Dec 2024 directory, p1: F1 between 111 and 121, F2 between
// 208 and 211. The 15 Dec 2026 two-floor guide shows the same east
// shaft opening south from both floors. Both PDFs linked above.
// One 3 x 2.55 m World car, estimated lining, sill and 5.61 m rise.
// No link to the separate exterior platform or the west lift.
function mountEast(kit,pt,dx,dz,base,plans){
  const {T,parent}=kit.fixtureKit,{offset:o,store}=kit;
  const root=new T.Group(),yaw=Math.atan2(dx,dz);
  const [x,z]=pt(liftDoor.x,-lip-liftDoor.z);
  root.name=bankID;
  root.position.set(x,base,z);
  root.rotation.y=yaw;
  parent.add(root);
  const at=(u,v)=>[x+u*dz+v*dx,z-u*dx+v*dz];
  const worldBase=base+o.y;
  function box(u,y,v,w,h,d,color){
    const [a,b]=at(u,v);
    kit.box(a,base+y,b,w,h,d,yaw,color);
  }
  function solid(u,v,w,d,lo,hi){
    const [a,b]=at(u,v);
    return store.add(contact(a+o.x,b+o.z,w/2,d/2,yaw,worldBase+lo,worldBase+hi,
      'smooth',{noGrip:true}));
  }
  function wall(u,y,v,w,h,d,color){
    box(u,y+h/2,v,w,h,d,color);
    solid(u,v,w,d,y,y+h);
  }
  // If a tile remounts around a rider at the upper stop, rebuild the
  // parked cab there so the first contact is at the occupied sill.
  const pos=G.player?.pos;
  const upper=pos&&Math.hypot(pos.x-o.x-x,pos.z-o.z-z)<3.1&&
    Math.abs(pos.y-worldBase-plans[1].y)<1.1;
  const car=installLifts({T,root,base:worldBase,plans,wall,box,zone(){},
    liftBanks:[{id:bankID,name:'Cantor Arts Center',xs:[0],z:0,dir:1,levels:upper?['2','1']:['1','2'],
      labels:{1:'F1 · Main Lobby',2:'F2 · Geballe Family Balcony'}}]});
  car.bind((u,v)=>solid(u,v,1.56,.1,plans[0].y-.2,plans[1].y+3.5));
  // Return the cap above the moving cab. No stationary slab in the shaft.
  wall(0,plans[1].y+3.65,-1.4,3.5,.22,2.8,0xc7c0b1);
  for(const side of [-1,1])wall(side*1.625,plans[0].y,-.06,.25,
    plans[1].y+3.65-plans[0].y,.12,0xeee6d8);
  return {car,worldBase};
}

function entryStudy(pt,dx,dz,hasGarden,rim,rear,southCut){
  const study=lobbyStudy(pt,dx,dz),plans=[lobbyPlan,balconyPlan].map(p=>({
    ...p,rooms:[...p.rooms],doors:[...p.doors],features:[...p.features],partial:true,estimated:true
  }));
  const [lo]=plans,contacts=[...obstacles];
  if(hasGarden){
    // Same jambs as splitContact, including on the fully opened plan.
    for(const [a,b] of [[northEdge,-mouth],[mouth,southEdge]])
      contacts.push([(a+b)/2,lo.y,galleryEnd,b-a,3.55,.36]);
  }
  // Fixed returns on either side of the garden opening.
  if(hasGarden)for(const k of [-1,1])contacts.push([south-.2,lo.y,
    gardenZ+k*(halfBay+1.2)/2,.22,5,halfBay-1.2]);
  const doors=[{id:'lomita',x:0,z:mainTrack,half:portalHalf,t:0}];
  if(hasGarden){
    const hi=plans[1];
    hi.revision=12;
    hi.rooms.push(room220);
    hi.doors.push([0,galleryEnd,2*mouth,0]);
    hi.furniture=[...hi.furniture,...seats220.map(s=>[s.x,s.z,s.w,s.d])];
    lo.rooms.push(gardenRoom,meierRoom);
    lo.doors.push([0,galleryEnd,2*mouth,0],[(westA+westB)/2,nearCourt,westB-westA,0]);
    lo.doors.push([south,gardenZ,0,2.4]);
    lo.features.push({id:cantorID+'-south',x:south,z:gardenZ,kind:'exit',
      name:'Rodin Sculpture Garden · south ramp',outdoors:true,publicEntry:true,to:[]});
    doors.push({id:'south',x:south,z:gardenZ,half:1.2,t:0,side:true});
  }
  for(const door of doors)for(const k of [-1,1]){
    const a=slide(door.half,k,1);
    contacts.push(door.side?[door.x,lo.y,door.z+a,.08,2.76,door.half]:
      [a,lo.y,door.z,door.half,2.76,.08]);
  }
  const sheets=plans.map(bankPlan);
  const lowerContacts=bankContacts(contacts),upperContacts=bankContacts([...obstacles,...upperOnly]);
  if(hasGarden){
    const rects=[...walls220,...[[northEdge,-mouth],[mouth,southEdge]].map(
      ([a,b])=>[(a+b)/2,galleryEnd,b-a,.36])];
    for(const [x,z,w,d,h] of [...rects,...seats220.map(s=>[s.x,s.z,s.w,s.d,s.h])]){
      const [u,v]=bankPoint(x,z);
      upperContacts.push([u,plans[1].y,v,d,h??ceil220,w]);
    }
  }
  let bank;
  const liftStops=()=>bank?.car.stops()??[];
  const origin=pt(0,-lip);
  const local=(x,z)=>[(x-origin[0])*dx+(z-origin[1])*dz,
    (z-origin[1])*dx-(x-origin[0])*dz];
  let floor,ground,datum,last;
  function mount(kit,y){
    if(!kit.fixtureKit)return;
    const {T,parent}=kit.fixtureKit,{store,offset}=kit;
    if(store&&offset){
      const current=mountEast(kit,pt,dx,dz,y-lo.y,sheets);
      bank?.car.dispose();
      bank=current;
      function detach(){
        current.car.dispose();
        if(bank===current)bank=null;
        parent.removeEventListener('removed',detach);
      }
      parent.addEventListener('removed',detach);
    }
    const geo=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({color:0x503e31,roughness:.5});
    const glass=new T.MeshStandardMaterial({color:0xbdd7db,roughness:.18,transparent:true,opacity:.24,depthWrite:false});
    for(const door of doors){
      const yaw=-Math.atan2(dz,dx)-(door.side?Math.PI/2:0);
      const parts=[];
      for(const k of [-1,1]){
        const group=new T.Group(),w=door.half;
        group.rotation.y=yaw;
        group.name=cantorID+'/'+door.id+'/leaf/'+k;
        for(const [a,h,width,height,mat] of [[0,1.38,w-.1,2.5,glass],
          [0,.075,w,.15,metal],[0,2.7,w,.12,metal],[-w/2+.03,1.39,.06,2.52,metal],[w/2-.03,1.39,.06,2.52,metal]]){
          const mesh=new T.Mesh(geo,mat);
          mesh.position.set(a,h,0);
          mesh.scale.set(width,height,mat===glass ? .025 : .08);
          mesh.userData.glass=mat===glass;
          mesh.userData.lightSource=false;
          group.add(mesh);
        }
        parent.add(group);
        parts.push({group,k});
      }
      const pose=()=>{
        for(const part of parts){
          const a=slide(door.half,part.k,door.t);
          const [x,z]=pt(door.x+(door.side?0:a),-lip-door.z-(door.side?a:0));
          part.group.position.set(x,y,z);
          if(!store||!offset)continue;
          if(!part.hit)part.hit=store.add(contact(x+offset.x,z+offset.z,door.half/2,.04,yaw,
            y+offset.y,y+offset.y+2.76,'smooth',{noGrip:true,sweepRadius:3.3}));
          part.hit.x=x+offset.x;
          part.hit.z=z+offset.z;
        }
      };
      pose();
      if(store){
        door.pose=pose;
        parent.addEventListener('removed',function unbindDoor(){
          parent.removeEventListener('removed',unbindDoor);
          // An older frame can retire after the replacement is already active.
          if(door.pose===pose)delete door.pose;
        });
      }
    }
    for(const [a,d] of upperLights){
      const [x,z]=pt(a,-lip-d);
      const lamp=new T.PointLight(0xfff0d8,38,9,2);
      lamp.position.set(x,y+upperRise+3.31,z);
      lamp.name=cantorID+'/upper/'+a;
      lamp.userData.lightSource=true;
      parent.add(lamp);
    }
    if(store&&offset){
      for(const seat of hasGarden?[seat211,...seats220]:[seat211]){
      const [x,z]=pt(seat.x,-lip-seat.z);
      const matrix=new T.Matrix4().makeRotationY(-Math.atan2(dz,dx)+Math.PI)
        .scale(new T.Vector3(seat.w/2.78,seat.h/.52,1)).setPosition(x,y+upperRise,z);
      addBench(parent,matrix,offset,{get inside(){
        const p=G.player?.pos;
        if(!p||Math.abs(p.y-offset.y-y-upperRise)>.60)return false;
        const [a,d]=local(p.x-offset.x,p.z-offset.z);
        return Math.abs(a-seat.x)<seat.w/2&&d>=seat.z-1.45&&d<=seat.z+.1;
      }});
    }
    }
    if(hasGarden){
      const glow=new T.MeshBasicMaterial({color:0xffefcf});
      for(const a of lamps220){
        const [x,z]=pt(a,-lip-38.75),id=cantorID+'/220/'+a;
        for(const lens of [true,false]){
          const mesh=new T.Mesh(geo,lens?glass:glow);
          mesh.position.set(x,y+upperRise+3.24,z);
          mesh.rotation.y=-Math.atan2(dz,dx);
          mesh.scale.set(...(lens?[1,.14,.24]:[.92,.07,.15]));
          mesh.name=id+(lens?'/glass':'/tube');
          mesh.userData.glass=lens;
          mesh.userData.lightSource=!lens;
          parent.add(mesh);
        }
        if(a===7||a===19){
          const lamp=new T.PointLight(0xffefcf,33,9,2);
          lamp.position.set(x,y+upperRise+3.14,z);
          lamp.name=id+'/light';
          lamp.userData.lightSource=true;
          parent.add(lamp);
        }
      }
    }
    if(hasGarden)for(const a of linkLights){
      const [x,z]=pt(a,-lip-38.75);
      const lamp=new T.PointLight(0xffefd9,16,7,2);
      lamp.position.set(x,y+3.25,z);
      lamp.name=cantorID+'/134/track/'+a;
      lamp.userData.lightSource=true;
      parent.add(lamp);
    }
    for(const [a,d] of [[-5.34,5.4],...(hasGarden?[[46,axis]]:[])]){
      const [x,z]=pt(a,-d);
      const light=new T.PointLight(0xffe5c3,24,9,2);
      light.position.set(x,y+3.84,z);
      light.userData.lightSource=true;
      light.name=cantorID+(a>0?'/south/lamp':'/111/lamp');
      parent.add(light);
    }
  }
  let rampFoot,stepFoot;
  const grade=a=>floor+(rampFoot-floor)*Math.max(0,Math.min(1,(a-runTop)/(runEnd-runTop)));
  const treadHeight=n=>stepFoot+(floor-stepFoot)*n/flightCount;
  const treadEdge=n=>stairToe-(stairToe-runTop)*n/flightCount;
  function gardenWalk(a,v){
    if(a>=runTop&&a<=runEnd&&v>=rampInside&&v<=rampOutside)return grade(a);
    if(a>=turnBack&&a<=runTop&&v>=stairLeft&&v<=rampOutside)return floor;
    if(v<stairRight||v>stairLeft||a<south||a>stairToe)return;
    if(a<=runTop)return floor;
    const n=1+Math.floor((stairToe-a)*flightCount/(stairToe-runTop));
    return treadHeight(Math.min(n,flightCount));
  }
  return {...study,id:cantorID,mount,linked:hasGarden,
    ...(hasGarden?{
      // Keep all rings and the existing triangulated roof. Replace only
      // the internal notch boundaries at the two ends of this walk.
      splitContact(n,wall){
        if(n===rear){
          const at=x=>pt(x,-lip-galleryEnd);
          wall(...at(northEdge),...at(-mouth));
          wall(...at(mouth),...at(southEdge));
          return true;
        }
        // The three old chamber edges are now built from diekman.
        return n>=southCut+1&&n<=southCut+3;
      },
      blockedAt(px,pz){
        const [a,d]=local(px,pz);
        if(a< -55||a>56||d< -6||d>71)return false;
        if(linkRoom(a,d))return false;
        return within(rim[0],px,pz)&&!rim.slice(1).some(hole=>within(hole,px,pz));
      }
    }:{}),
    // The existing district cap covers uncut wings and preserves courtyard holes.
    roof(){return false},
    tickEntry(px,pz){
      const [a,d]=local(px,pz),now=performance.now(),dt=Math.min(.09,(now-(last??now))/1000);
      last=now;
      if(bank&&G.player?.pos){
        const [u,v]=bankPoint(a,d);
        bank.car.tick(u,v,G.player.pos.y-bank.worldBase,true);
      }
      for(const door of doors){
        const open=Math.hypot(a-door.x,d-door.z)<3.8+(door.t>0 ? .55 : 0);
        const t=Math.max(0,Math.min(1,door.t+(open?dt:-dt)*2.2));
        if(door.t!==t){door.t=t;door.pose?.()}
      }
    },
    walkAt(px,pz){
      if(floor==null)return;
      const [a,d]=local(px,pz),v=d+lip;
      if(bank){
        const deck=bank.car.surface(...bankPoint(a,d));
        if(deck!=null)return floor-lo.y+deck;
      }
      if(Math.abs(a)<=7.15&&v>=-4.9&&v<=0)
        return floor-1.55+.155*Math.min(10,1+Math.floor((4.9+v)/.385));
      if(Math.abs(a)<9&&v>=0&&v<=lip)return floor;
      if(d>=0&&d<=lobbyStart&&Math.abs(a)<=portalHalf)return floor;
      if(d>=lobbyStart&&d<=lobbyEnd&&Math.abs(a)<lobbyHalf&&
         !(Math.abs(a)>=stairs.inner&&d>=stairs.start))return floor;
      if(!hasGarden)return;
      if(linkRoom(a,d))return floor;
      if(a>=roomBack&&a<=south&&Math.abs(v-axis)<=halfBay)return floor;
      return gardenWalk(a,v);
    },
    mapAt(px,pz,y){
      if(floor==null)return;
      const feet=y+datum-floor+lo.y;
      const [x,z]=local(px,pz);
      const [u,v]=bankPoint(x,z);
      const linked=hasGarden&&linkRoom(x,z);
      const riding=bank?.car.ridingFrom(u,v);
      const deck=bank?.car.surface(u,v);
      let m;
      if(riding||deck!=null&&Math.abs(deck-feet)<1.8){
        m={id:riding?.id??(deck>lo.y+upperRise/2?'2':'1'),room:'East elevator'};
      }else if(hasGarden&&Math.abs(feet-plans[1].y)<2&&
        (within(ring220,x,z)||Math.abs(x)<mouth&&Math.abs(z-galleryEnd)<.01)){
        m={id:'2',room:room220.name};
      }else if(linked&&Math.abs(feet-lo.y)<2){
        m={id:'1',room:linked.name};
      }else m=study.mapAt(px,pz,feet);
      if(!m)return;
      return {name:'Cantor Arts Center',plans:sheets,liftStops,id:m.id,room:m.room,
        x:u,z:v,planAngle:Math.atan2(dz,dx)-Math.PI/2,outline:true,
        obstacles:m.id===lo.id?lowerContacts:upperContacts};
    },
    interior(b,kit){
      ground=kit.ground;
      datum=ground(...origin);
      floor=b.base+lo.y;
      if(!hasGarden)return;
      const s=outside(kit,pt(0,0),dx,dz),{block,band,p}=s;
      const slab=(a,b,l,r,h)=>block((a+b)/2,h-.16,-(l+r)/2,b-a,.32,r-l,'#c9bfae');
      slab(roomBack,south,axis-halfBay,axis+halfBay,floor);
      // Sample the raw district terrain once per mount, not the walking
      // surface. The front portico datum can differ from this garden path.
      const terrain=(a,v)=>ground(...pt(a,-v));
      stepFoot=terrain(stairToe,29.4)+.035;
      rampFoot=terrain(runEnd,rampD)+.035;
      // The old 32 cm floating plates admitted a walker underneath.
      // Carry both the rendered stone and its contact past the low edge.
      let bottom=Math.min(floor,stepFoot,rampFoot);
      for(const [a,d] of gardenApron)bottom=Math.min(bottom,terrain(a,-d));
      for(let i=1;i<10;i++){
        const a=runTop+(runEnd-runTop)*i/10;
        bottom=Math.min(bottom,terrain(a,rampInside),terrain(a,rampOutside));
      }
      bottom-=.45;
      const retained=(a,b,l,r,h,tint)=>block((a+b)/2,(h+bottom)/2,-(l+r)/2,
        b-a,h-bottom,r-l,tint,{noGrip:true});
      retained(south,runTop,stairRight,stairLeft,floor,'#c9bfae');
      retained(turnBack,runTop,stairLeft,rampOutside,floor,'#c9bfae');
      for(let n=1;n<=flightCount;n++)
        retained(treadEdge(n),treadEdge(n-1),stairRight,stairLeft,treadHeight(n),
          n%2?'#c9bfae':'#c3b8a6');
      // Preserve triangle winding and the single continuous slope. Close
      // the two cheeks down to the footing, including the high return.
      const vertex=(a,k,h=grade(a))=>p(a,h,-rampD+k);
      const A=vertex(runTop,-rampHalf),B=vertex(runTop,rampHalf);
      const C=vertex(runEnd,rampHalf),D=vertex(runEnd,-rampHalf);
      const face=(a,b,c,d,color)=>{kit.tri(a,d,c,color);kit.tri(a,c,b,color)};
      face(A,B,C,D,'#c7bda8');
      for(const k of [-rampHalf,rampHalf]){
        const v=[vertex(runTop,k),vertex(runEnd,k),vertex(runEnd,k,bottom),vertex(runTop,k,bottom)];
        face(...(k<0?v.reverse():v),'#ad9e8b');
      }
      face(C,D,vertex(runEnd,-rampHalf,bottom),vertex(runEnd,rampHalf,bottom),'#ad9e8b');
      if(kit.store&&kit.offset){
        const o=kit.offset,[x,z]=pt((runTop+runEnd)/2,-rampD);
        const top=o.y+floor,end=o.y+rampFoot;
        kit.store.add(contact(x+o.x,z+o.z,rampHalf,(runEnd-runTop)/2,s.yaw+Math.PI/2,
          o.y+bottom,top,'smooth',{tilt:end-top,thick:Math.max(floor,rampFoot)-bottom,noGrip:true}));
      }
      const center=(roomBack+south)/2;
      for(const k of [-1,1]){
        block(south-.2,floor+2.5,-axis+k*(halfBay+1.2)/2,.22,5,halfBay-1.2,'#d7bf98');
      }
      westLink(kit,s,floor);
      block(south-.2,floor+3.88,-axis,.22,2.24,2.4,'#c9b99c');
      block(center,floor+5,-axis,8,.2,2*halfBay,'#f4eee4');
      // Return the upper facade to the same eave as the original ring.
      // The cap does not cut down through the gallery at player height.
      const span=b.eave-floor-5;
      if(span>0){
        block(south-.2,floor+5+span/2,-axis,.22,span,2*halfBay,'#dbc5a3');
        for(const delta of [.3,span-.32])
          band(south-.04,floor+5+delta,-axis,.18,.2,2*halfBay,'#ebd6b0');
      }
      block(center,b.eave-.14,-axis,8,.28,2*halfBay,b.tile);
      for(const k of [-1,1])
        block(south-.1,(b.eave+floor)/2,-axis+k*(halfBay+.12),.22,b.eave-floor,.27,'#d7bf98');
      for(let n=1;n<8;n++)band(roomBack+n,floor+.002,-axis,.012,.004,2*halfBay,'#988f81');
      band(46,floor+4.4,-axis,.14,1,.14,'#695540');
      band(46,floor+3.92,-axis,.48,.1,.48,'#fff2d1');
    }};
}

export function cantor(data,frame,approachPaving){
  const [x,z]=frame.position(37.4329821,-122.170844);
  const fx=x+28.8*cos+6.2*sin,fz=z+28.8*sin-6.2*cos;
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.part||h.lift||h.campusArt||h.authored||h.model||h.size<1800||
       Math.hypot(h.x-x,h.z-z)>45)continue;
    const ring=h.rim[0];
    const i=ring.findIndex(([a,b],j)=>{
      const [u,v]=ring[(j+1)%ring.length],l=Math.hypot(u-a,v-b);
      return l>24&&l<28&&v>b&&Math.hypot((a+u)/2-fx,(b+v)/2-fz)<1.8;
    });
    if(i<0)continue;
    const [a,b]=ring[i],[u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-a,v-b);
    const dx=(u-a)/l,dz=(v-b)/l,cx=(a+u)/2,cz=(b+v)/2;
    const pt=(s,d)=>[cx+s*dx+d*dz,cz+s*dz-d*dx];
    const [ax,az]=pt(0,4.9);
    // 07-100 ADA sheet. From the Lomita drop-off, clear the foot of
    // the main flight, turn south, then return to the side of the lift.
    approachPaving(data,pt,[[9.8,21.5],[12,21.5],[12,7.1],[16,7.1],[16,1.1],
      [10.4,1.1],[10.4,3.3],[13.8,3.3],[13.8,4.9],[9.8,4.9]],
      'stanford-cantor-arts-center/front/lift-walk');
    const notch=lobbyNotch(pt);
    // Only the exact south-facing facet beyond the portico in the
    // original outer ring. Ignore absent or differently clipped shells.
    const close=([x,z],[u,v])=>Math.hypot(x-u,z-v)<.7;
    const j=ring.findIndex((p,n)=>n>i&&n+1<ring.length&&
      close(p,pt(south,-26.4))&&close(ring[n+1],pt(south,-33.76)));
    const edges=new Set(Array.from({length:notch.length+1},(_,k)=>i+k));
    if(j>=0){
      const near=-axis+halfBay,far=-axis-halfBay;
      ring.splice(j+1,0,pt(south,near),pt(roomBack,near),pt(roomBack,far),pt(south,far));
      for(let k=0;k<5;k++)edges.add(j+notch.length+k);
      approachPaving(data,pt,gardenApron,cantorID+'/garden/approach');
    }
    ring.splice(i+1,0,...notch);
    Object.assign(h,{name:'Cantor Arts Center',kind:'museum',anchor:{x:ax,z:az},
      colour:'#d6bd96',tile:'#ac8b6a',height:14.4,levels:2,unknown:false,shape:'flat',pitched:false,
      campusArt:{wall:cantorFront,fixtures:true,...entryStudy(pt,dx,dz,j>=0,h.rim,
          ring.indexOf(notch.find(([a,b])=>close([a,b],pt(northEdge,-lip-galleryEnd)))),j+notch.length),
        streetEdges:edges,edge:i+2,
        entryId:'stanford-cantor-arts-center',approach:22,pitch:-.18,
        components:[...upperLights.map(([a])=>({id:cantorID+'/upper/'+a,glass:false,lightSource:true})),
          {id:cantorID+'/111/lamp',lightSource:true,glass:false},
          ...(j>=0?[...lamps220.flatMap(a=>[
            {id:cantorID+'/220/'+a+'/glass',glass:true,lightSource:false},
            {id:cantorID+'/220/'+a+'/tube',glass:false,lightSource:true}]),
            ...linkLights.map(a=>({id:cantorID+'/134/track/'+a,glass:false,lightSource:true})),
            {id:cantorID+'/south/doors',glass:true,lightSource:false},
            {id:cantorID+'/south/lamp',lightSource:true,glass:false}]:[]),
          ...['steps','landing','portico','doors','column-1','column-2','column-3','column-4','lift-enclosure','lift-entry'].map(part=>({
          id:'stanford-cantor-arts-center/front/'+part,glass:part==='doors'?true:part==='lift-entry'?null:false,lightSource:false
        }))]}});
    return;
  }
}
// Local x runs south along the facade, local +z west into the galleries.
// The key is a child of this mount only, never a district-wide weather flag.
function cantorRain(T,owner,origin,dx,dz,y,top,linked){
  const frame=new T.Group();
  frame.name=cantorID+'/indoor-rain';
  frame.position.set(origin[0],y,origin[1]);
  frame.rotation.y=-Math.atan2(dz,dx);
  owner.add(frame);
  const bands=[];
  function cover(a,b,u,v,height=top-y){
    bands.push({x:(a+b)/2,z:(u+v)/2,w:b-a,t:v-u,bottom:-.48,top:height});
  }
  cover(-9,9,-lip,0);
  cover(-portalHalf,portalHalf,0,lobbyStart);
  cover(-lobbyHalf,lobbyHalf,lobbyStart,crossEnd);
  cover(-neck,southEdge,crossEnd,hallEnd);
  cover(-neck-2.55,-neck,liftDoor.z-1.5,liftDoor.z+1.5,upperRise+3.87);
  cover(northEdge,southEdge,hallEnd,galleryEnd);
  if(linked){
    cover(-mouth,mouth,galleryEnd,nearCourt,upperRise+ceil220+.2);
    cover(-mouth,stop220,nearCourt,farWall,upperRise+ceil220+.2);
    cover(stop220,westB,nearCourt,farWall,3.65);
    cover(westA,westB,35.1,nearCourt,3.65);
    cover(returnX,south,toe,shoulder,5.1);
    // Midpoint strips follow the two sloping returns of 132. Worst
    // edge error 5.25 / 80 m stays inside the .14 m solid wall.
    const depth=(35.1-shoulder)/40;
    for(let i=0;i<40;i++){
      const z=shoulder+depth*i;
      const left=returnX+(38.9-returnX)*(i+.5)/40;
      const right=44.35-.8*Math.max(0,z+depth/2-31.2)/(35.1-31.2);
      cover(left,right,z,z+depth,5);
    }
  }
  const covers=G.sys.rainCovers??=new Map();
  covers.set(frame,bands);
  owner.addEventListener('removed',function retireWeather(){
    owner.removeEventListener('removed',retireWeather);
    covers.delete(frame);
  });
}

function buildCantorFixtures(b,kit,s,y,wall,dx,dz){
  const components=[];
  const draw=k=>{
    b.campusArt.mount(k,y);
    cantorLobby({...k,components},s,y,wall,b.campusArt.linked);
    b.campusArt.lobbyComponents=components;
  };
  if(!kit.fixtureKit)return draw(kit);
  const {T,parent}=kit.fixtureKit,owner=new T.Group();
  owner.name=cantorID+'/fixtures';
  // Identity group keeps existing tile-space poses and seat transforms.
  // Removing it also detaches the bank UI, seat and per-door callbacks.
  const retire=()=>owner.removeFromParent();
  function release(){
    owner.removeEventListener('removed',release);
    parent.removeEventListener('removed',retire);
    const geometries=new Set(),materials=new Set();
    owner.traverse(node=>{
      if(node.geometry)geometries.add(node.geometry);
      if(node.material)for(const m of [].concat(node.material))materials.add(m);
      if(node.isInstancedMesh||node.isLight)node.dispose?.();
    });
    for(const geo of geometries)geo.dispose();
    for(const mat of materials)mat.dispose();
  }
  parent.add(owner);
  parent.addEventListener('removed',retire);
  owner.addEventListener('removed',release);
  try{
    draw({...kit,fixtureKit:{...kit.fixtureKit,parent:owner}});
    if(kit.store&&kit.offset){
      const [x,,z]=s.p(0,y,-lip);
      cantorRain(T,owner,[x,z],dx,dz,y,wall,b.campusArt.linked);
    }
  }catch(error){
    retire();
    throw error;
  }
}

export function cantorFront(b,kit){
  const {i,x,z,u,v,l,base,wall}=kit;
  if(kit.courtyard||i!==b.campusArt.edge)return;
  const dx=(u-x)/l,dz=(v-z)/l,cx=x+9*dx,cz=z+9*dz;
  const s=outside(kit,[cx+3.25*dz,cz-3.25*dx],dx,dz);
  const {band,block}=s;
  const y=base+1.55;
  stoop(s,base,14.3,4.9,1.05,10,1.55);
  // The museum's F1 arrow points across the steps toward an enclosed
  // lift. Its powered door faces south. Keep the landing closed until
  // the internal lift and its stops are registered.
  block(8.8,base+1.12,2.2,3.3,2.64,4.4,'#c9b99c');
  band(8.8,base+2.49,2.2,3.45,.16,4.52,'#ead9b8');
  band(10.47,base+1.09,2.2,.06,2.18,1.58,'#574d43');
  for(const a of [1.36,3.04])band(10.5,base+1.1,a,.12,2.22,.1,'#ad9976');
  band(10.51,base+2.23,2.2,.14,.13,1.84,'#ad9976');
  block(0,base+.6,-1.625,18,1.9,3.25,'#c8b89f');
  block(0,wall-1.15,-1.47,18.1,2.3,3.56,'#d7bf98');
  for(const [off,depth,h,tint] of [[.16,.75,.32,'#f3dfbf'],[.5,.58,.16,'#a98766'],[2.2,.7,.22,'#f0d9b4']])
    band(0,wall-off,.26,25.94,h,depth,tint);
  const shaft=wall-y-2.3;
  for(const a of [-6,-2,2,6]){
    block(a,y+shaft/2,-.65,1.04,shaft,1.04,'#d4bf9d');
    for(const [off,w,h] of [[.19,1.5,.38],[.52,1.26,.28],[shaft-.55,1.27,.36],[shaft-.18,1.62,.36]])
      band(a,y+off,-.65,w,h,w,'#ead6b2');
    for(const k of [-1,0,1])band(a+k*.27,y+shaft/2,-.118,.046,shaft-1.5,.028,'#bda584');
  }
  for(const a of [-4,4]){
    band(a,y+1.8,-3.18,2.32,3.6,.14,'#49392f');
    band(a,y+1.8,-3.08,.06,3.6,.06,'#947655');
    band(a,y+3.72,-3.12,2.55,.24,.24,'#b9a17d');
  }
  // Door head and estimate of the warm lobby light at the arcade.
  block(0,y+3.18,-lip-mainTrack,3,.84,.11,'#604e3b');
  band(-5.34,y+4.02,-5.4,.32,.19,.3,'#fff1d3');
  band(-5.57,y+4.08,-5.4,.44,.08,.12,'#745839');
  buildCantorFixtures(b,kit,s,y,wall,dx,dz);
  const [mx,,mz]=s.p(0,y,-lip-mainTrack);
  b.doors.push({x:mx,z:mz,y,primary:true,normal:Math.atan2(dz,-dx),length:portalHalf*2});
  if(b.campusArt.components.some(c=>c.id===cantorID+'/south/doors')){
    const [sx,,sz]=s.p(south,y,-axis);
    b.doors.push({x:sx,z:sz,y,normal:Math.atan2(dx,dz),length:2.4});
  }
}

