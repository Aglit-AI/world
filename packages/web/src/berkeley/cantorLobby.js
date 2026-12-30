import {G,C} from '../core.js';
import {addBench} from '../worlds/earth/benches.js';
import {installLifts} from './libraryLifts.js';
import {t} from '../i18n.js';
import {box as contact,supportGrid} from '../mechanics/climb/solids.js';
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js';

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
    if(!linked)trim(side*8.61,2.24,5.5,.15,4.48,10.2,marble);
    else{
      for(const [a,b] of [[.4,2.6],[4.7,10.6]])
        trim(side*8.61,2.24,(a+b)/2,.15,4.48,b-a,marble);
      solid(side*lobbyHalf,3.74,3.65,.16,1.48,2.1,marble);
      // The high cross passage opens only above the existing F1 service block.
      for(const [a,b] of [[14.6,15.55],[17.65,18.8]])
        solid(side*lobbyHalf,upperRise+1.9,(a+b)/2,.14,3.8,b-a,cream);
    }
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
    sideBlock(end,lobbyHalf,crossStart,crossEnd,linked?lowerTop+.2:0,deck,cream);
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
      if(linked&&r.z===crossStart)continue;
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
    // The floor fields leave the courtyard and cab open.
    for(const [a,b,u,v] of passage){
      slab(a,b,u,v,deck-.26,deck,marble);
      slab(a,b,u,v,deck+ceil220,deck+ceil220+.2,cream);
    }
    finishWest(s,y+deck,1);
    for(const [x,z,w,d] of walls220){
      block(x,y+deck+ceil220/2,-lip-z,w,ceil220,d,cream,{noGrip:true});
      trim(x,deck+.08,z,w+.02,.16,d+.02,edge);
      trim(x,deck+ceil220-.18,z,w+.02,.08,d+.02,marble);
    }
    for(const side of [-1,1])
      trim(side*(mouth+.06),deck+1.54,galleryEnd,.12,3.08,.23,edge);
    trim(0,deck+3.14,galleryEnd,2*mouth+.24,.12,.23,edge);
    for(let x=0;x<34;x+=1.3)
      trim(x,deck+.001,(nearCourt+farWall)/2,.012,.002,farWall-nearCourt-.18,'#928b82');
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
  if(!linked)for(const end of [-5.7,5.3]){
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
// the existing visitor path in 134. The west return is widened below.
const mouth=1.4,westA=39.85,westB=42.95,nearCourt=37.2,farWall=43.4;
const shoulder=gardenZ+halfBay,toe=gardenZ-halfBay,returnX=33.65;
// West bank beside the court. Keep both floor plates and their soffits
// out of the shaft. The 2024 numbered plan governs divisions, the 2026
// guide governs the west gallery route. Position and finishes estimated.
const westID='cantor-west-elevator',wx=36.55,wz=38.7;
const passage=[[-mouth,mouth,galleryEnd,nearCourt],[-mouth,34,nearCourt,farWall],
  [34,wx,40.2,farWall],[wx,westB,nearCourt,farWall]];
const meier=[[-mouth,galleryEnd],[mouth,galleryEnd],[mouth,nearCourt],
  [34,nearCourt],[34,40.2],[wx,40.2],[wx,nearCourt],[westA,nearCourt],[westB,nearCourt],[westB,farWall],[-mouth,farWall]];
const diekman=[[returnX,toe],[south,toe],[south,shoulder],[44.35,shoulder],
  [44.35,31.2],[43.55,35.1],[westB,35.1],[westB,nearCourt],
  [westA,nearCourt],[westA,35.1],[38.9,35.1],[returnX,shoulder]];
function mappedGallery(name,ring){
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),x=Math.min(...xs),z=Math.min(...zs);
  return {x,z,w:Math.max(...xs)-x,d:Math.max(...zs)-z,
    visitRings:[ring],name,kind:'room'};
}
// F2, 2024 p1 and Dec 2026 guide. Kwee returns south from 211
// above 134, around the shared shaft to Freidenrich.
const ceil220=3.75,ring220=meier;
const room220=mappedGallery('H.L. Kwee Galleria · 220',ring220);
const seats220=[...[7,19,24].map(x=>[x,farWall-.51]),[14,49],[28,49]]
  .map(([x,z])=>({x,z,w:2.24,h:.46,d:.62}));
const lamps220=[1,7,13,19,24,30,41];
// Stanford 07-100, west end of 134 and 220 beside the west lift.
// https://museum.stanford.edu/sites/default/files/inline-files/Cantor_map_for_website_12-18-24-A.pdf
// https://museum.stanford.edu/sites/default/files/2026-12/4-color_map_for_website.pdf
// F1 and F2 on p1 of each directory. Local +x runs south toward the
// garden, +z west toward the café. Tie both ends to the existing bank
// and the 141/221 partition. Turn and dimensions inferred inside OSM
// 12236339. The lower-level branch is separate from this pair of runs.
const westStair={id:'cantor-west-stairs',name:'West stairs',start:45.6,turn:50.19,
  end:51.86,near:38.3,split:40.78,count:17};
function westStairRoom(x,z){
  const {start,end,near}=westStair;
  return x>=start&&x<=end&&z>=near&&z<=farWall;
}
function drawWestStair(s,y){
  const {start,turn,end,near,split,count}=westStair;
  const {block,band}=s,run=(turn-start)/count,rise=upperRise/(count*2);
  const tile='#c7c0b4',rail='#57514a',cream='#ede9df';
  function solid(a,b,u,v,lo,hi,color){
    block((a+b)/2,y+(lo+hi)/2,-lip-(u+v)/2,b-a,hi-lo,v-u,color,{noGrip:true});
  }
  const top=upperRise+ceil220;
  solid(start,end,near-.14,near,0,top,cream);
  solid(end,end+.14,near,farWall,0,top,cream);
  solid(start,end,farWall,farWall+.14,0,top,cream);
  solid(start,end,near,farWall,top,top+.2,cream);
  solid(turn,end,near,farWall,-.26,upperRise/2,tile);
  // Close just the void under the return, leaving a level café approach.
  solid(start,start+.12,split,farWall,0,upperRise-.06,cream);
  // At the top, guard only the open edge above the lower flight.
  solid(start-.11,start,near,split,upperRise,upperRise+1.04,rail);
  band(start-.055,y+upperRise+1.06,-lip-(near+split)/2,.15,.07,split-near,'#b18a55');
  for(let i=0;i<count;i++){
    const a=start+run*i,b=a+run,lower=(i+1)*rise,upper=upperRise-i*rise;
    const finish=i%2?tile:'#d4cfc7';
    solid(a,b,near,split-.06,-.26,lower,finish);
    solid(a,b,split+.06,farWall,-.26,upper,finish);
    solid(a,b,split-.06,split+.06,0,upper+.96,rail);
    band((a+b)/2,y+upper+.99,-lip-split,run+.002,.07,.16,'#b18a55');
    for(const [x,h,u,v] of [[a+.022,lower,near,split-.06],[b-.022,upper,split+.06,farWall]]){
      band(x,y+h+.003,-lip-(u+v)/2,.044,.006,v-u-.04,'#978978');
      const z=u===near?near+.065:farWall-.065;
      band((a+b)/2,y+h+.94,-lip-z,run+.003,.075,.1,rail);
      if(i%3===0)band((a+b)/2,y+h+.89,-lip-z,.045,.085,.13,rail);
    }
  }
}
// F1 room uses and adjacent door positions from the 2024 and 2026
// directories above. Seating counts, aisle spacing and fixtures inferred.
// https://storyeats.org/news/the-best-places-to-eat-on-stanford-s-campus
// https://museum.stanford.edu/sites/default/files/images/2024-09/visitor-updates.jpg
// Café view: square timber tops, steel chairs, dark open shelving.
// Museum view: pale freestanding pedestals, track spots and board floor.
const westSeats=[];
for(const z of [45.54,46.74,47.94])
  for(const row of [-1.8,3.4])for(const a of [-1,0,1])
    westSeats.push([row+a*.77,z,.57,.52,.47,'lecture',1]);
for(const z of [45.8,48,50.2,52.4])for(const x of [33.6,39.5])
  for(const a of [-.78,.78])westSeats.push([x+a,z-.83,.52,.52,.46,'chair',1]);
const cafeTables=[46.75,50.15,53.55,56.95].map(z=>[45.92,z,1.04,.92,.76,'table']);
for(const [x,z] of cafeTables)for(const side of [-1,1])
  westSeats.push([x,z-.95*side,.54,.52,.46,'chair',side]);
function westFixtures(s,y,rows){
  const {band,block}=s;
  const metal='#676b6a',maple='#b28358',dark='#433c34',white='#f5f3ee';
  for(const [x,z,w,d,h,kind,face] of rows){
    const draw=(a,b,c,width,height,depth,tint)=>band(x+a,y+b,-lip-z-c,width,height,depth,tint);
    const solid=(b,c,width,height,depth,tint)=>block(x,y+b,-lip-z-c,width,height,depth,tint,{noGrip:true});
    if(kind==='chair'||kind==='lecture'){
      const cloth=kind==='lecture'?'#695349':'#99958b';
      solid(h-.045,0,w,.09,d,cloth);
      for(const a of [-1,1]){
        for(const c of [-1,1])draw(a*(w/2-.05),(h-.09)/2,c*.2,.036,h-.09,.036,metal);
        draw(a*(w/2-.05),h+.21,-face*.21,.041,.44,.041,metal);
      }
      solid(h+.32,-face*.21,w,.22,.068,cloth);
      draw(0,h+.44,-face*.21,w,.045,.06,metal);
    }else if(kind==='table'){
      solid(h-.045,0,w,.09,d,maple);
      for(const a of [-1,1])for(const c of [-1,1])
        draw(a*(w/2-.09),(h-.09)/2,c*(d/2-.09),.055,h-.09,.055,metal);
      draw(0,h+.065,0,.12,.13,.09,white);
    }else if(kind==='counter'){
      solid(h/2,0,w,h,d,dark);
      draw(0,h,0,w+.06,.07,d+.06,'#c7c3ba');
      // Shelves are over the counter footprint, behind its service edge.
      solid(h+.7,0,.5,1.38,d-.22,dark);
      for(let k=0;k<4;k++){
        const b=h+.17+k*.33;
        draw(-.34,b,0,.3,.045,d-.16,'#24231e');
        for(let j=0;j<14;j++)draw(-.36,b+.12,(j-6.5)*.37,.15,.2,.2,
          ['#ad7944','#c8b397','#744b30','#a2482d','#637b62'][(k*2+j)%5]);
      }
    }else if(kind==='stage'){
      solid(h/2,0,w,h,d,maple);
      draw(0,1.95,.61,5.3,2.39,.08,dark);
      draw(0,1.95,.55,5.16,2.24,.05,'#dedcd5');
      solid(h+.48,-.24,.54,.96,.41,dark);
      draw(0,h+.98,-.24,.71,.07,.54,maple);
    }else if(kind==='plinth'){
      solid(.065,0,w,.13,d,'#ddd9cf');
      solid((h+.13)/2,0,w-.22,h-.13,d-.22,white);
      draw(0,h-.07,0,w-.2,.025,d-.2,'#dfded7');
    }else{
      solid(h/2,0,w,h,d,'#a88968');
      draw(0,h-.04,0,w+.02,.08,d+.02,'#dac3a3');
    }
  }
}
const rearWing=(upper)=>{
  const rooms=[],walls=[],doors=[],furniture=[],fields=[],lights=[];
  function room(name,a,b,u,v,finish='#cbbea9'){
    rooms.push(mappedGallery(name,[[a,u],[b,u],[b,v],[a,v]]));
    fields.push([a,b,u,v,finish]);
    for(let x=a+(b-a)/Math.ceil((b-a)/8)/2;x<b;x+=(b-a)/Math.ceil((b-a)/8))
      lights.push([x,(u+v)/2]);
  }
  function divide(vertical,axis,a,b,...gaps){
    const rect=(mid,span,t)=>vertical?[axis,mid,t,span]:[mid,axis,span,t];
    for(const [mid,w] of gaps){
      const end=mid-w/2;
      if(end>a)walls.push(rect((a+end)/2,end-a,.14));
      doors.push(rect(mid,w,0));
      a=mid+w/2;
    }
    if(a<b)walls.push(rect((a+b)/2,b-a,.14));
  }
  const across=(...args)=>divide(false,...args),along=(...args)=>divide(true,...args);
  if(!upper)for(const side of [-1,1]){
    const end=side<0?5.7:5.3;
    room(side<0?'Men’s restroom':'Women’s restroom',side<0?-lobbyHalf:end,
      side<0?-end:lobbyHalf,crossStart,crossEnd,'#c9c7c1');
    along(side*end,crossStart,crossEnd,[16.7,1.6]);
    along(side*(lobbyHalf-.07),crossStart,crossEnd);
    for(const z of [crossStart+.07,crossEnd-.07])
      across(z,side<0?-lobbyHalf:end,side<0?-end:lobbyHalf);
    furniture.push([side*8,15.5,.68,.88,.83],[side*8,17.95,.7,.72,.5]);
  }
  // Common service strip in the masked portion of the old directory.
  // Partition and uses are conjectural. Every bay opens into its gallery.
  for(const [name,a,b] of [['Staff workroom',6,18],['Exhibition preparation',18,30],['Gallery storage',30,westB]]){
    room(name,a,b,55,59,'#b9b6af');
    furniture.push([(a+b)/2,58.35,b-a-2,.6,1.18]);
    if(a>6)along(a,55,59);
  }
  across(55,6,westB,[12,1.6],[24,1.6],[36,1.6]);
  across(59,6,westB);
  along(6,farWall,59);
  // Keep the gallery side and the cab entirely separate.
  across(nearCourt,mouth,34);
  across(nearCourt,wx,westA);
  along(-mouth,galleryEnd,farWall);
  along(mouth,galleryEnd,nearCourt);
  if(upper){
    room('Freidenrich Family Gallery · 221',6,westB,farWall,55,'#c6a47c');
    across(farWall,-mouth,westB,[39,2.64]);
    along(westB,nearCourt,59,[41,2.3]);
    across(farWall,westB,westStair.start);
  }else{
    room('John L. Eastman Auditorium · 151',-4,6,farWall,51);
    room('Pigott Family Gallery · 142',6,31,farWall,55,'#c6a47c');
    room('Wilsey Classroom · 141',31,westB,farWall,55);
    room('Tootsie’s at the Cantor',westB,50,farWall,59);
    along(-4,farWall,51);
    across(51,-4,6);
    along(31,farWall,55);
    across(farWall,-4,westStair.start,[.6,2.2],[10,2.2],[27,2.2],[36,2],[44.28,2.12]);
    along(westB,nearCourt,59,[41,2.3]);
    along(50,farWall,59);
    across(59,westB,50);
    furniture.push([1,50,8,1.5,.36,'stage'],[16,49,2,.9,.86,'plinth'],[23,49,2,.9,.86,'plinth'],
      [49,55,1,6,1.02,'counter'],...westSeats,...cafeTables);
    for(const z of [45.8,48,50.2,52.4]){
      for(const x of [33.6,39.5])furniture.push([x,z,3,.76,.76,'table']);
    }
  }
  const {start,end,near,split}=westStair;
  room(upper?'West landing':'Café passage',westB,start,near,farWall);
  across(near,westB,start);
  rooms.push({...mappedGallery(westStair.name,[[start,near],[end,near],[end,farWall],[start,farWall]]),kind:'stairs'});
  const from=upper?split+.06:near,to=upper?farWall:split-.06;
  doors.push([start,(from+to)/2,0,to-from]);
  // Connect the paired front wings via the lower lobby and the upper
  // balcony. Reverse x for the north side, including doors and fixtures.
  for(const side of [-1,1]){
    const southSide=side>0;
    const bay=(name,a,b,u,v)=>room(name,southSide?a:-b,southSide?b:-a,u,v,'#d2c4af');
    const line=(z,a,b,...gaps)=>across(z,southSide?a:-b,southSide?b:-a,
      ...gaps.map(x=>[side*x,2.2]).sort((a,b)=>a[0]-b[0]));
    const cross=(a,u,v,...gaps)=>along(side*a,u,v,...gaps.map(z=>[z,2.2]));
    const inner=upper?12:lobbyHalf;
    if(upper){
      bay(southSide?'Rebele Gallery · 212':'Rebele Gallery · 207',lobbyHalf,12,1.8,18.4);
      line(18.4,lobbyHalf,12);
      // Existing notch and high lobby wall close the inner face.
      cross(12,1.8,18.4,12.6);
      bay(southSide?'Mondavi Family Gallery · 213':'European Art · 206',12,34,1.8,15);
    }else{
      bay(southSide?'African Art · 125':'Miller Gallery · 108',inner,34,1.8,8);
      bay(southSide?'Rodin · 127':'Oceanic Art · 106',inner,34,8,15);
      line(8,inner,34,17,28);
      cross(inner,10.6,crossStart);
    }
    bay(upper?(southSide?'Sigall Gallery · 214':'Rehmus Gallery · 205'):
      (southSide?'Taylor Gallery · 128':'Russell Gallery · 105'),34,46,1.8,15);
    line(1.8,lobbyHalf,46);
    line(15,inner,46,41.4);
    cross(46,1.8,15);
    cross(34,1.8,15,...(upper?[8]:[4.5,11.5]));
    furniture.push([side*22,5,2,.85,.8,'plinth'],[side*23,11,2,.85,.8,'plinth'],[side*37,7,1.8,.8,.8,'plinth']);
    const end=southSide?toe:22;
    bay(southSide?'Sculpture passage':'North passage',westA,westB,15,end);
    for(const a of [westA,westB])cross(a,15,end);
    if(!southSide){
      bay(upper?'Reller Gallery · 201':'Sullivan Gallery · 101',36,47,22,32);
      line(22,36,47,41.4);
      line(32,36,47);
      for(const a of [36,47])cross(a,22,32);
      furniture.push([-41,29,2,.9,.86]);
    }else if(upper){
      bay('Oshman Family Gallery · 218',34,47,toe,30);
      bay('Oshman passage',westA,westB,30,nearCourt);
      line(toe,34,47,41.4);
      line(30,34,47,41.4);
      for(const a of [34,47])cross(a,toe,30);
      for(const a of [westA,westB])cross(a,30,nearCourt);
      furniture.push([37,27,2,.9,.9]);
      doors.push([41.4,nearCourt,westB-westA,0]);
    }else line(toe,returnX,south,41.4);
    doors.push([side*lobbyHalf,upper?16.6:3.65,0,2.1]);
  }
  return {rooms,walls,doors,furniture,fields,lights};
};
const westFloors=[rearWing(false),rearWing(true)];
const walls220=westFloors[1].walls;
function finishWest(s,y,i){
  const {block,band}=s,{fields,doors,furniture,lights}=westFloors[i];
  const high=i?ceil220:3.55;
  for(const [a,b,u,v,tint] of fields){
    const x=(a+b)/2,z=-lip-(u+v)/2;
    block(x,y-.13,z,b-a,.26,v-u,tint);
    block(x,y+high+.1,z,b-a,.2,v-u,'#f1eee6');
    for(let k=a+1.2;k<b-.1;k+=1.2)band(k,y+.001,z,.009,.002,v-u-.2,'#988672');
  }
  for(const [x,z,w,d] of doors)
    block(x,y+(high+3)/2,-lip-z,w||.14,high-3,d||.14,'#eae4da');
  westFixtures(s,y,furniture);
  for(const [x,z] of lights)band(x,y+high-.08,-lip-z,1.3,.16,.25,'#fff3d4');
}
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
const rearRoom=(i,x,z)=>westFloors[i].rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d);
const inWest=(x,z)=>x>=34&&x<=wx&&Math.abs(z-wz)<=1.5;
function linkRoom(x,z){
  if(z>=1.8){
    const room=rearRoom(0,x,z);
    if(room)return room;
  }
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
  for(const field of passage)rect(...field,3.55);
  finishWest(s,floor,0);
  drawWestStair(s,floor);
  for(const [x,z,w,d] of westFloors[0].walls)
    block(x,floor+3.55/2,-lip-z,w,3.55,d,cream,{noGrip:true});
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
  for(const [ring,open,h] of [[diekman,[0,1,7],5]])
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
  block((returnX+south)/2,floor+4.275,-lip-toe,south-returnX,1.45,.14,cream);
  block((westA+westB)/2,floor+3.26,-lip-35.1,westB-westA,.36,.16,cream);
  block((westA+westB)/2,floor+4.22,-lip-35.1,westB-westA,1.56,.16,cream);
  for(let x=1;x<34;x+=1.5)band(x,floor+.002,-lip-(nearCourt+farWall)/2,.013,.004,farWall-nearCourt,'#998f80');
  for(const x of linkLights)band(x,floor+3.39,-lip-38.75,.9,.1,.23,'#fff5dc');
}
const linkLights=[2,10,18,26,31,41.4];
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
function bankContacts(rows,west){
  const walls=[];
  for(const side of [-1,1]){
    walls.push([side*1.44,1.55,-1.275,.12,upperRise+3.65,2.55]);
    walls.push([side*1.11,1.55,.055,.66,upperRise+3.65,.03]);
  }
  walls.push([0,1.55,-2.49,2.8,upperRise+3.65,.12]);
  if(west){
    const [a,b]=bankPoint(wx,wz);
    for(const [x,y,z,w,h,d] of [...walls])walls.push([x+a,y,z+b,w,h,d]);
  }
  return rows.map(([x,y,z,w,h,d])=>{
    const [u,v]=bankPoint(x,z);
    return [u,y,v,d,h,w];
  }).concat(walls);
}

// 18 Dec 2024 directory, p1: F1 between 111 and 121, F2 between
// 208 and 211. The 15 Dec 2026 two-floor guide shows the same east
// shaft opening south from both floors. Both PDFs linked above.
// One 3 x 2.55 m World car, estimated lining, sill and 5.61 m rise.
// The separate exterior platform is independent of both banks.
// Keep shared lift motion and UI. Give the controller relative heights
// so a changing tile datum cannot change the remaining distance of a ride.
const cantorRides=new WeakMap(),beforeRelease=new WeakMap();
function newBank(T,root,plans,liftBanks,worldBase){
  const rig={root,worldBase,staticParts:[],gates:[],priming:false};
  const relative={get shape(){return G.player?.shape},get vel(){return G.player.vel},pos:{
    set y(h){G.player.pos.y=rig.worldBase+h}
  }};
  const clock={dt:.06},stopped={dt:0};
  const driver={
    get mode(){return rig.priming||rig.cancel?null:G.mode},get menu(){return G.menu},
    get uiHold(){return G.uiHold},get dialogue(){return G.dialogue},
    get sys(){return G.sys},get time(){return rig.cancel?stopped:rig.priming?clock:G.time},
    get player(){return relative}
  };
  // Static shaft parts are emitted into each new tile. The moving batch
  // and its driver follow the rider through an overlapping replacement.
  const record=kind=>(...args)=>rig.staticParts.push([kind,args]);
  rig.car=installLifts({T,root,G:driver,base:0,plans,liftBanks,
    wall:record('wall'),box:record('box'),zone(){}});
  // Bind interval records first. No full-height gate touches the store
  // until the occupied car and its real sliding faces have been posed.
  rig.car.bind((u,v)=>{
    const interval={u,v};
    rig.gates.push(interval);
    return interval;
  });
  rig.clearPanels=panelClearance(root,liftBanks,rig.gates);
  return rig;
}
const reach=()=>Math.max(C.HERO_RADIUS,G.player?.shape?.r||0)+.0175;
const bodyHeight=()=>Math.max(C.HERO_HEIGHT,G.player?.shape?.h||0);
const overlapsLanding=(feet,y)=>feet<y+2.56&&feet+bodyHeight()>y-.2;
function atSill(u,v,b){
  const pad=reach(),depth=b.z-v;
  return Math.abs(u-b.xs[0])<=1.57+pad&&depth>=-.06-pad&&depth<=.1125+pad;
}
// The shared batch owns all poses, including the landing faces at the
// other floor. Identify only the two channel dimensions on this two-stop
// bank. The driver updates X/Y translation only. Defer an obstructed
// pocket by collapsing its original instances until the side clears.
// No alternate leaf, no second batch and no changes to gate intervals.
function panelClearance(root,banks,gates){
  const mesh=root.children.find(m=>m.isInstancedMesh&&m.name==='Public elevators');
  const matrix=mesh?.instanceMatrix,data=matrix?.array,panels=[];
  const matches=(v,w)=>Math.abs(v-w)<.0001;
  for(let i=0;i<(mesh?.count??0);i++){
    const a=i*16,w=data[a],h=data[a+5],d=data[a+10];
    const landing=matches(d,.065)&&matches(h,2.56);
    const cabin=matches(d,.045)&&matches(h,2.54);
    if(!matches(w,.78)||!(landing||cabin))continue;
    const x=data[a+12],y=data[a+13],z=data[a+14];
    const bank=banks.find(b=>matches(Math.abs(x-b.xs[0]),.39)&&
      matches(b.z-z,cabin ? .09 : 0));
    if(bank)panels.push({a,w,h,d,x,y,z,bank,gate:2*banks.indexOf(bank),
      landing,side:Math.sign(x-bank.xs[0]),deferred:false});
  }
  if(panels.length!==banks.length*6)
    console.warn('[Cantor] Check shared two-stop lift panel dimensions',panels.length);
  return (u,v,feet,initial=false)=>{
    const pad=reach(),head=feet+bodyHeight();
    // Sweep both layers from the last presented pose. At first mount
    // only the final parked transform exists in the scene.
    for(const p of panels){
      const x=data[p.a+12],y=data[p.a+13];
      const oldX=initial?x:p.x,oldY=initial?y:p.y;
      const du=Math.max(0,Math.abs(u-(x+oldX)/2)-(p.w+Math.abs(x-oldX))/2);
      const dv=Math.max(0,Math.abs(v-p.z)-p.d/2);
      // Keep a closed landing visibly guarded when there is no car.
      // Only an aligned open landing or an already moving panel can
      // require pocket deferral. The cab skin remains independently safe.
      const shut=p.landing&&matches(Math.abs(x-p.bank.xs[0]),.39)&&
        matches(Math.abs(oldX-p.bank.xs[0]),.39)&&
        (gates[p.gate].top>=y||gates[p.gate+1].lo<=y);
      p.shut=shut;
      p.blocked=!shut&&feet<Math.max(y,oldY)+p.h/2&&head>Math.min(y,oldY)-p.h/2&&
        du*du+dv*dv<=pad*pad;
      p.x=x;p.y=y;
    }
    let dirty=false;
    for(const p of panels){
      // Keep the corresponding landing and cab leaf together at this
      // sill only. A different landing always keeps its own barrier.
      const wait=p.blocked||!p.shut&&panels.some(q=>q.blocked&&q.bank===p.bank&&
        q.side===p.side&&Math.abs((q.y-q.h/2)-(p.y-p.h/2))<.001);
      if(p.deferred===wait)continue;
      p.deferred=wait;
      data[p.a]=wait?0:p.w;
      data[p.a+5]=wait?0:p.h;
      data[p.a+10]=wait?0:p.d;
      dirty=true;
    }
    if(dirty){
      // Include pending translation writes made by the shared driver.
      matrix.clearUpdateRanges();
      matrix.addUpdateRange(0,data.length);
      matrix.needsUpdate=true;
    }
  };
}
function mountEast(kit,pt,dx,dz,base,plans){
  const {T,parent}=kit.fixtureKit,{offset:o,store}=kit;
  const yaw=Math.atan2(dx,dz);
  const [x,z]=pt(liftDoor.x,-lip-liftDoor.z);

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
  const player=G.player,pos=player?.pos;
  const rx=pos?pos.x-o.x-x:Infinity,rz=pos?pos.z-o.z-z:Infinity;
  const pu=pos?rx*dz-rz*dx:Infinity,pv=pos?rx*dx+rz*dz:Infinity;
  const feet=pos?pos.y-worldBase:Infinity;
  const upper=pos&&Math.hypot(pos.x-o.x-x,pos.z-o.z-z)<3.1&&
    overlapsLanding(feet,plans[1].y);
  const liftBanks=[{id:bankID,name:'Cantor Arts Center',xs:[0],z:0,dir:1,levels:upper?['2','1']:['1','2'],
      labels:{1:'F1 · Main Lobby',2:'F2 · Geballe Family Balcony'}}];
  if(plans[0].features.some(f=>f.id===westID)){
    const [u,v]=bankPoint(wx,wz),[a,b]=at(u,v);
    const up=pos&&Math.hypot(pos.x-o.x-a,pos.z-o.z-b)<3.1&&
      overlapsLanding(feet,plans[1].y);
    liftBanks.push({id:westID,name:'West elevator',xs:[u],z:v,dir:1,
      levels:up?['2','1']:['1','2'],labels:{1:'F1 · Meier',2:'F2 · Kwee'}});
    wall(u,plans[1].y+3.65,v-1.275,3,.22,2.55,0xc7c0b1);
  }
  const previous=player&&cantorRides.get(player);
  const carrying=previous&&previous.gates.length===2*liftBanks.length&&
    previous.car.ridingFrom(pu,pv)&&Math.abs(previous.car.surface(pu,pv)-feet)<2.5;
  if(previous&&!carrying&&!previous.root.parent){
    // Player left the cab before the detached frame was replaced.
    previous.car.dispose();
    previous.root.traverse(node=>{
      if(node.isInstancedMesh){
        node.geometry.dispose();
        node.material.dispose();
        node.dispose();
      }
    });
  }
  const rig=carrying?previous:newBank(T,new T.Group(),plans,liftBanks,worldBase);
  const {root,car,gates}=rig;
  rig.worldBase=worldBase;
  const sill=liftBanks.find(b=>atSill(pu,pv,b));
  if(!carrying&&sill){
    const landing=plans.find(f=>f.id===sill.levels[0]);
    if(overlapsLanding(feet,landing.y)){
      // Only the selected stationary landing may open. The other stop
      // remains protected. Nine .06 s controller steps reach 1 at 1.95/s.
      rig.priming=true;
      try{for(let i=0;i<9;i++)car.tick(pu,pv,landing.y,true)}
      finally{rig.priming=false}
    }
  }
  rig.clearPanels(pu,pv,feet,true);
  for(const [kind,args] of rig.staticParts)(kind==='wall'?wall:box)(...args);
  const hits=gates.map(g=>solid(g.u,g.v,1.56,.1,g.lo,g.top));
  root.name=bankID;
  root.position.set(x,base,z);
  root.rotation.y=yaw;
  parent.add(root);
  if(player)cantorRides.set(player,rig);
  let lastU=pu,lastV=pv;
  beforeRelease.set(parent,()=>{
    if(root.parent!==parent)return;
    if(car.ridingFrom(lastU,lastV)&&player&&cantorRides.get(player)===rig){
      // Preserve a live moving cabin before owner geometry disposal.
      root.removeFromParent();
    }else if(player&&cantorRides.get(player)===rig) cantorRides.delete(player);
  });
  function advance(u,v,h){
    if(root.parent!==parent)return;
    lastU=u;lastV=v;
    for(let i=0;i<liftBanks.length;i++){
      const b=liftBanks[i];
      if(!atSill(u,v,b))continue;
      const lower=gates[2*i],higher=gates[2*i+1];
      // A jump over the sill can exceed the shared call radius. Hold only
      // a real open gate, never bypass a parked-away or travelling car.
      if(higher.lo>lower.top+2&&higher.lo<=higher.top&&
        overlapsLanding(h,lower.top+.2)){
        // Use the shared not-aboard cancellation path with zero elapsed
        // motion. A choice racing a step back must not restart on retreat.
        rig.cancel=true;
        try{car.tick(u,v,h,false)}finally{rig.cancel=false}
        rig.clearPanels(u,v,h);
        return;
      }
    }
    car.tick(u,v,h,true);
    rig.clearPanels(u,v,G.player.pos.y-worldBase);
    gates.forEach((g,i)=>{
      hits[i].lo=worldBase+g.lo;
      hits[i].top=worldBase+g.top;
    });
  }
  // Return the cap above the moving cab. No stationary slab in the shaft.
  wall(0,plans[1].y+3.65,-1.4,3.5,.22,2.8,0xc7c0b1);
  for(const side of [-1,1])wall(side*1.625,plans[0].y,-.06,.25,
    plans[1].y+3.65-plans[0].y,.12,0xeee6d8);
  return {car,worldBase,advance};
}

// Stanford Campus Access Guide 07-100: a powered entrance left of the
// Lomita steps opens into an enclosed wheelchair lift serving Main Lobby.
// https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=07-100
// Keep the old 3.30 x 4.40 m footprint and south approach. The compact
// platform, opposite upper exit, travel and door sequence are estimates.
// Use (a,d) along and OUT of the facade, as in cantorFront. Both maps
// share bankPoint with the existing elevators and their picking code.
const platformID=cantorID+'-platform',frontRise=1.55;
const liftTop=8.60,liftToe=10.45,centerD=2.2,gateHalf=.78,gateHeight=2.28;
const carX=(liftTop+liftToe)/2,carSpan=liftToe-liftTop;
const frontStops=[
  {id:'P',label:'Lomita Drive',x:liftToe,y:0,dir:1},
  {id:'1',label:'F1 · Front portico',x:liftTop,y:frontRise,dir:-1}
];
const frontPoint=(a,d)=>bankPoint(a,-lip-d);
const inCab=(a,d)=>a>=liftTop&&a<=liftToe&&d>=.16&&d<=4.24;
const onLanding=(a,d)=>a>=7.15&&a<liftTop&&d>=0&&d<=4.4;
const onApron=(a,d)=>a>liftToe&&a<=13.8&&d>=1.1&&d<=3.3;
const platformWalls=[
  // x, bottom, depth from facade, width, height, length, finish
  [carX,0,.08,carSpan,4.04,.16,'#d2bc99'],
  [carX,0,4.32,carSpan,4.04,.16,'#d2bc99'],
  [7.875,frontRise,4.31,1.45,1.08,.18,'#d6bd96'],
  [7.21,frontRise,2.70,.12,1.04,3.30,'#c7b594'],
  [liftTop,0,centerD,.13,frontRise,4.4,'#cbbca7'],
  [liftToe,gateHeight+.14,centerD,.14,4.04-gateHeight-.14,4.4,'#cfb892']
];
for(const stop of frontStops){
  const span=centerD-gateHalf;
  for(const side of [-1,1]){
    const d=centerD+side*(gateHalf+span/2);
    // Sliding pockets behind the two skins leave the moving faces clear.
    for(const skin of [-1,1])platformWalls.push([stop.x+skin*.082,stop.y,d,
      .054,gateHeight,span,skin===stop.dir?'#d8c2a0':'#bda888']);
  }
  platformWalls.push([stop.x,stop.y+gateHeight,centerD,.23,.14,4.4,'#ad9064']);
}
function frontShell({block,band},base){
  block((7.15+liftTop)/2,base+frontRise/2-.09,centerD,liftTop-7.15,frontRise+.18,4.4,'#ccbba1');
  for(const [x,y,d,w,h,l,tint] of platformWalls)block(x,base+y+h/2,d,w,h,l,tint);
  block(carX,base+4.12,centerD,carSpan+.34,.16,4.58,'#ead9b8');
  band(carX,base+3.98,centerD,1.02,.09,.43,'#fff2d1');
  band(7.21,base+frontRise+1.08,2.7,.16,.08,3.3,'#75583c');
  for(const stop of frontStops){
    for(const k of [-1,1])band(stop.x+stop.dir*.125,base+stop.y+gateHeight/2,
      centerD+k*(gateHalf+.046),.058,gateHeight,.092,'#76583b');
    const a=stop.x+stop.dir*.142;
    band(a,base+stop.y+1.1,centerD+1.04,.08,.39,.19,'#76583b');
    band(a+stop.dir*.048,base+stop.y+1.1,centerD+1.04,.025,.088,.088,'#ebd8ae');
  }
}
function frontMaps(sheets,f1Contacts){
  const apron={building:cantorID,id:'P',floorLabel:'Lomita Drive',revision:1,y:0,
    estimated:true,partial:true,rooms:[],features:[],doors:[],furniture:[]};
  sheets.push(apron);
  const contacts=[];
  const room=(f,name,x,d,w,l)=>{
    const [u,v]=frontPoint(x,d);
    f.rooms.push({name,x:u,z:v,w:l,d:w,kind:'hall'});
  };
  const opening=(f,x,d,w,l)=>f.doors.push([...frontPoint(x,d),l,w]);
  const obstacle=(rows,x,y,d,w,h,l)=>{
    const [u,v]=frontPoint(x,d);
    rows.push([u,y,v,l,h,w]);
  };
  const lo=sheets[0];
  lo.revision=16;
  room(apron,'Lift approach',liftToe,1.1,13.8-liftToe,2.2);
  opening(apron,13.8,centerD,0,2.2);
  const [x,z]=frontPoint(13.8,centerD);
  apron.features.push({id:platformID+'-path',kind:'exit',name:'Lomita Drive',x,z,to:[],publicEntry:true,outdoors:true});
  room(lo,'Front portico',-9,-lip,18,lip);
  room(lo,'Entrance',-portalHalf,-lip-lobbyStart,2*portalHalf,lobbyStart);
  room(lo,'Lift landing',7.15,0,liftTop-7.15,4.4);
  opening(lo,(7.15+liftTop)/2,0,liftTop-7.15,0);
  for(const a of [-6,-2,2,6])obstacle(f1Contacts,a,frontRise,-.65,1.5,2.8,1.5);
  for(const [a,y,d,w,h,l] of platformWalls){
    if(y+h>frontRise+.12&&y<frontRise+1.85)obstacle(f1Contacts,a,y,d,w,h,l);
    if(y+h>.12&&y<1.85)obstacle(contacts,a,y,d,w,h,l);
  }
  for(const stop of frontStops){
    const f=stop.id==='P'?apron:lo;
    const [x,z]=frontPoint(stop.x,centerD);
    room(f,'Platform lift',liftTop,.16,carSpan,4.08);
    opening(f,stop.x,centerD,0,2*gateHalf);
    f.features.push({id:platformID,connectionId:platformID,name:'Platform lift',kind:'lift',
      x,z,liftDir:stop.dir,to:[stop.id==='P'?'1':'P']});
    // The opposite gate remains shut at this landing.
    obstacle(stop.id==='P'?contacts:f1Contacts,stop.id==='P'?liftTop:liftToe,stop.y,
      centerD,.09,gateHeight,2*gateHalf);
  }
  return contacts;
}
// Short travel places the heads of the two gates above one another's
// sills. Use a through platform with independent leaves and a single
// contextual action, leaving the full-height gallery banks unchanged.
const platformTrips=new WeakMap();
function mountPlatform(kit,pt,dx,dz,base,local,ground){
  const {T,parent}=kit.fixtureKit,{offset,store}=kit;
  const yaw=-Math.atan2(dz,dx),datum=offset.y+base;
  const [ox,oz]=pt(0,0),root=new T.Group();
  root.name=platformID;
  root.position.set(ox,base,oz);root.rotation.y=yaw;parent.add(root);
  const cube=new T.BoxGeometry();
  const paint=color=>new T.MeshStandardMaterial({color,metalness:.32,roughness:.48});
  const bronze=paint(0x8f734f),panel=paint(0x526468),deck=paint(0xafa99f);
  function part(owner,x,y,z,w,h,d,material){
    const m=new T.Mesh(cube,material);
    m.position.set(x,y,z);m.scale.set(w,h,d);
    m.userData={glass:false,lightSource:false};owner.add(m);
  }
  function hit(x,z,w,d,y,h,options={}){
    const [u,v]=pt(x,z);
    return store.add(contact(offset.x+u,offset.z+v,w/2,d/2,yaw,datum+y,datum+y+h,
      'smooth',{noGrip:true,...options}));
  }
  const platform=new T.Group();
  root.add(platform);
  part(platform,carX,-.09,centerD,carSpan,.18,4.08,deck);
  const floorHit=hit(carX,centerD,carSpan,4.08,-.18,.18);
  for(const side of [-1,1]){
    part(platform,carX,.97,centerD+side*1.93,1.78,.067,.09,bronze);
    part(platform,carX,.085,centerD+side*2,1.8,.17,.06,bronze);
  }
  part(platform,carX,1.23,4.12,.34,.48,.06,panel);
  for(const h of [1.13,1.33])part(platform,carX,h,4.07,.105,.105,.046,bronze);
  const gates=frontStops.map(stop=>{
    const leaves=[-1,1].map(k=>{
      const group=new T.Group();
      root.add(group);group.position.set(stop.x,stop.y,centerD);
      part(group,0,gateHeight/2,0,.061,gateHeight,gateHalf,bronze);
      part(group,0,1.43,0,.074,1.24,gateHalf-.14,panel);
      part(group,0,.47,0,.074,.36,gateHalf-.14,deck);
      const solid=hit(stop.x,centerD+k*gateHalf/2,.082,gateHalf,stop.y,gateHeight,{sweepRadius:1.42});
      return t=>{
        const d=centerD+k*(gateHalf/2+t*(gateHalf+.022));
        group.position.z=d;
        const [x,z]=pt(stop.x,d);
        solid.x=x+offset.x;solid.z=z+offset.z;
      };
    });
    return {...stop,leaves,t:0};
  });
  const rider=G.player;
  function body(){
    const pos=G.player?.pos;
    if(!pos)return;
    const [a,z]=local(pos.x-offset.x,pos.z-offset.z);
    return {a,d:-lip-z,h:pos.y-datum};
  }
  const initial=body(),saved=rider&&platformTrips.get(rider);
  const state={y:0,stop:0,target:null,carrying:false};
  const inShaft=p=>p&&inCab(p.a,p.d);
  const atDoor=(p,g)=>p&&Math.abs(p.a-g.x)<reach()+.12&&Math.abs(p.d-centerD)<gateHalf+reach()&&
    p.h<g.y+gateHeight&&p.h+bodyHeight()>g.y;
  if(inShaft(initial)&&saved&&Math.abs(initial.h-saved.y)<.55){
    Object.assign(state,saved);
  }else if(initial&&Math.abs(initial.h-frontRise)<.44&&
    (atDoor(initial,gates[1])||inShaft(initial))){
    state.y=frontRise;state.stop=1;
  }
  if(rider)platformTrips.set(rider,state);
  const aligned=()=>gates[state.stop];
  if(atDoor(initial,aligned())&&state.y===aligned().y)aligned().t=1;
  function pose(){
    platform.position.y=state.y;
    floorHit.top=datum+state.y;floorHit.lo=floorHit.top-.18;
    for(const g of gates)for(const set of g.leaves)set(g.t);
  }
  pose();
  function aboard(p){
    return inShaft(p)&&Math.abs(p.h-state.y)<.24&&
      p.a>liftTop+reach()+.12&&p.a<liftToe-reach()-.12;
  }
  const action={id:platformID,kind:'lift',label:'Platform lift',auto:false,enabled:false,radius:.3,
    use(){
      if(!this.enabled||G.mode!=='play'||state.target!==null||!aboard(body()))return false;
      state.target=1-state.stop;state.carrying=true;this.enabled=false;
      if(G.focus===this)G.focus=null;
      return true;
    }};
  const [cx,cz]=pt(carX,centerD);
  action.x=offset.x+cx;action.z=offset.z+cz;action.y=datum+state.y;
  G.interactables.push(action);
  function tick(dt){
    const p=body();
    if(!p||G.mode!=='play')return;
    if(!action.enabled&&state.target===null&&!aligned().t&&
      (Math.abs(p.a-carX)>4||Math.abs(p.d-centerD)>4))return;
    const current=aligned();
    const stationary=state.y===current.y;
    const occupied=inShaft(p)&&Math.abs(p.h-state.y)<1.25;
    const near=g=>Math.abs(p.d-centerD)<1.19&&Math.abs(p.h-g.y)<.61&&
      (p.a-g.x)*g.dir>=0&&(p.a-g.x)*g.dir<1.85;
    if(stationary){
      // Do not depart across an occupied sill. A rider stepping back out
      // cancels the request before any deck motion, including a jump.
      if(atDoor(p,current)||(state.carrying&&!aboard(p))){
        state.target=null;state.carrying=false;
      }else if(state.target===null&&!occupied&&near(gates[1-state.stop])){
        state.target=1-state.stop;
      }
    }
    for(const g of gates){
      const open=g===current&&stationary&&state.target===null&&(occupied||near(g)||atDoor(p,g));
      g.t=Math.max(0,Math.min(1,g.t+(open?1:-1)*dt*1.78));
    }
    if(state.target!==null&&gates.every(g=>g.t===0)){
      const goal=gates[state.target].y,delta=goal-state.y;
      state.y=Math.abs(delta)<=.54*dt?goal:state.y+Math.sign(delta)*.54*dt;
      if(state.carrying&&occupied){
        G.player.pos.y=datum+state.y;
        G.player.vel.y=0;
      }
      if(state.y===goal){
        state.stop=state.target;state.target=null;state.carrying=false;
      }
    }
    pose();
    action.y=datum+state.y;
    action.prompt=state.stop?'Descend to Lomita Drive':'Go up to portico';
    action.enabled=state.target===null&&aboard(p);
    if(!action.enabled&&G.focus===action)G.focus=null;
  }
  parent.addEventListener('removed',function retire(){
    parent.removeEventListener('removed',retire);
    action.enabled=false;
    if(G.focus===action)G.focus=null;
    const i=G.interactables.indexOf(action);
    if(i>=0)G.interactables.splice(i,1);
  });
  function stops(){
    return gates.map(g=>{
      const [x,z]=frontPoint(g.x,centerD);
      return {id:platformID,floor:g.id,x,z,y:g.y,dir:g.dir,levels:['P','1'],
        mounted:root.parent===parent,gate:g.leaves.length===2};
    });
  }
  // Level sill followed by a taper into the surveyed approach paving.
  // The same diagonals supply grade sampling, mesh and collision.
  const start=11.65,end=13.8,near=1.1,far=3.3;
  const edge=[near,far].map(d=>ground(...pt(end,d))+.045);
  function apron(a,d){
    const t=Math.max(0,Math.min(1,(a-start)/(end-start)));
    const r=Math.max(0,Math.min(1,(near-d)/(near-far)));
    return base+(edge[0]-base)*t+(edge[1]-edge[0])*Math.min(t,r);
  }
  for(const [a,b] of [[liftToe,start],[start,end]]){
    const point=(x,d)=>{
      const [u,v]=pt(x,d);
      return [u,apron(x,d),v];
    };
    const A=point(a,near),B=point(b,near),C=point(a,far),D=point(b,far);
    kit.tri(A,B,D,'#c9bfae');kit.tri(A,D,C,'#c9bfae');
    supportGrid(store,offset,[...A,...B,...C,...D],1,1);
  }
  return {tick,stops,state,apron};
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
    lo.features=lo.features.map(f=>f.kind==='restroom'?{...f,x:Math.sign(f.x)*6.8,planOnly:false}:f);
    for(const [i,plan] of plans.entries()){
      const wing=westFloors[i];
      plan.revision=i?14:15;
      const stair=westStair;
      plan.features.push({id:stair.id,connectionId:stair.id,kind:'stairs',name:stair.name,
        x:stair.start-.48,z:i?(stair.split+farWall)/2:(stair.near+stair.split)/2,to:[i?'1':'2']});
      plan.rooms.push(...wing.rooms,{x:wx-2.43,z:wz-1.38,w:2.43,d:2.76,name:'West elevator',kind:'room'});
      plan.doors.push(...wing.doors,[wx,wz,0,1.56]);
      plan.features.push({id:westID,connectionId:westID,kind:'lift',name:'West elevator',
        x:wx,z:wz,to:[i?'1':'2']});
      plan.furniture=[...plan.furniture,...wing.furniture.map(row=>row.slice(0,4))];
    }
    for(const [x,z,w,d,h] of [...westFloors[0].walls,...westFloors[0].furniture])
      contacts.push([x,lo.y,z,w,h??3.55,d]);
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
    if(k===-1)door.contact=contacts.length;
    const a=slide(door.half,k,1);
    contacts.push(door.side?[door.x,lo.y,door.z+a,.08,2.76,door.half]:
      [a,lo.y,door.z,door.half,2.76,.08]);
  }
  const sheets=plans.map(bankPlan);
  const lowerContacts=bankContacts(contacts,hasGarden),upperContacts=bankContacts([...obstacles,...upperOnly],hasGarden);
  if(hasGarden){
    const rects=[...walls220,...westFloors[1].furniture,...[[northEdge,-mouth],[mouth,southEdge]].map(
      ([a,b])=>[(a+b)/2,galleryEnd,b-a,.36])];
    for(const [x,z,w,d,h] of [...rects,...seats220.map(s=>[s.x,s.z,s.w,s.d,s.h])]){
      const [u,v]=bankPoint(x,z);
      upperContacts.push([u,plans[1].y,v,d,h??ceil220,w]);
    }
  }
  const gradeContacts=frontMaps(sheets,lowerContacts);
  let bank,platform;
  const liftStops=()=>[...(bank?.car.stops()??[]),...(platform?.stops()??[])];
  const origin=pt(0,-lip);
  const local=(x,z)=>[(x-origin[0])*dx+(z-origin[1])*dz,
    (z-origin[1])*dx-(x-origin[0])*dz];
  // Test the union of each panel's old and proposed footprint. The
  // cylinder also blocks the pocket while jumping or standing outside.
  function safePair(door,from,to){
    const body=G.player?.pos;
    if(!body||!door.offset)return true;
    const feet=body.y-door.base;
    if(feet>=2.76||feet+bodyHeight()<=0)return true;
    const [x,z]=local(body.x-door.offset.x,body.z-door.offset.z);
    const along=door.side?z-door.z:x-door.x;
    const across=door.side?x-door.x:z-door.z;
    const gap=Math.max(0,Math.abs(across)-.04);
    if(gap>reach())return true;
    for(const k of [-1,1]){
      const a=slide(door.half,k,from),b=slide(door.half,k,to);
      const end=Math.max(0,Math.abs(along-(a+b)/2)-(door.half+Math.abs(a-b))/2);
      if(Math.hypot(end,gap)<=reach())return false;
    }
    return true;
  }
  function stagePair(door){
    // Prefer the previous pose. If the sill is occupied on first mount,
    // try the open position. A visitor straddling both candidate poses
    // must clear the sweep before either leaf is registered.
    for(const pose of [door.t,0,1]){
      if(!safePair(door,pose,pose))continue;
      door.pose(pose);
      return;
    }
  }
  let floor,ground,datum,last;
  function mount(kit,y){
    if(!kit.fixtureKit)return;
    const {T,parent}=kit.fixtureKit,{store,offset}=kit;
    if(store&&offset){
      const front=mountPlatform(kit,pt,dx,dz,y-lo.y,local,kit.ground);
      platform=front;
      // Only the gallery floors use the indoor bank. The exterior
      // platform has a shorter rise than the height of its gates.
      const current=mountEast(kit,pt,dx,dz,y-lo.y,sheets.slice(0,2));
      bank?.car.dispose();
      bank=current;
      function detach(){
        current.car.dispose();
        if(bank===current)bank=null;
        if(platform===front)platform=null;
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
        parts.push({group,k});
      }
      door.base=y+(offset?.y??0);
      door.offset=offset;
      door.ready=false;
      const pose=t=>{
        for(const part of parts){
          const a=slide(door.half,part.k,t);
          const row=lowerContacts[door.contact+(part.k>0?1:0)];
          [row[0],row[2]]=bankPoint(door.x+(door.side?0:a),door.z+(door.side?a:0));
          const [x,z]=pt(door.x+(door.side?0:a),-lip-door.z-(door.side?a:0));
          part.group.position.set(x,y,z);
          if(!store||!offset)continue;
          if(!part.hit)part.hit=store.add(contact(x+offset.x,z+offset.z,door.half/2,.04,yaw,
            y+offset.y,y+offset.y+2.76,'smooth',{noGrip:true,sweepRadius:3.3}));
          part.hit.x=x+offset.x;
          part.hit.z=z+offset.z;
        }
        if(!door.ready)for(const part of parts)parent.add(part.group);
        door.t=t;
        door.ready=true;
      };
      door.pose=pose;
      stagePair(door);
      {
        parent.addEventListener('removed',function unbindDoor(){
          parent.removeEventListener('removed',unbindDoor);
          // An older frame can retire after the replacement is already active.
          if(door.pose===pose){delete door.pose;delete door.offset;door.ready=false}
        });
      }
    }
    const westGlow=hasGarden?new T.MeshBasicMaterial({color:0xffefdb}):null;
    if(hasGarden)for(const [i,wing] of westFloors.entries()){
      for(const [a,d] of wing.lights){
        const [x,z]=pt(a,-lip-d);
        const lamp=new T.Mesh(geo,westGlow);
        lamp.scale.set(1.16,.035,.18);
        lamp.rotation.y=-Math.atan2(dz,dx);
        lamp.position.set(x,y+(i?upperRise+3.57:3.37),z);
        lamp.name=cantorID+'/west/'+i+'/'+a+'/'+d;
        lamp.userData.lightSource=true;
        parent.add(lamp);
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
      if(hasGarden)for(const [a,d,w,,h,,face] of westSeats){
        const [x,z]=pt(a,-lip-d);
        const matrix=new T.Matrix4().makeRotationY(-Math.atan2(dz,dx)+(face<0?Math.PI:0))
          .scale(new T.Vector3(w/2.78,h/.52,1)).setPosition(x,y,z);
        addBench(parent,matrix,offset,{get inside(){
          const p=G.player?.pos;
          if(!p||Math.abs(p.y-offset.y-y)>.60)return false;
          const [u,v]=local(p.x-offset.x,p.z-offset.z);
          return Math.abs(u-a)<.75&&Math.abs(v-d)<.72;
        }});
      }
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
        const edge=rim[0][n],next=rim[0][(n+1)%rim[0].length];
        const [a,b]=local(...edge),[c,d]=local(...next);
        if(Math.abs(Math.abs(a)-lobbyHalf)<.001&&Math.abs(c-a)<.001&&
          Math.abs(Math.min(b,d)-lobbyStart)<.001&&Math.abs(Math.max(b,d)-crossEnd)<.001){
          for(const [from,to] of [[lobbyStart,2.6],[4.7,14.6]])wall(...pt(a,-lip-from),...pt(a,-lip-to));
          return true;
        }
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
        if(inWest(a,d)||linkRoom(a,d))return false;
        return within(rim[0],px,pz)&&!rim.slice(1).some(hole=>within(hole,px,pz));
      }
    }:{}),
    // The existing district cap covers uncut wings and preserves courtyard holes.
    roof(){return false},
    tickEntry(px,pz){
      const [a,d]=local(px,pz),now=performance.now(),dt=Math.min(.09,(now-(last??now))/1000);
      last=now;
      platform?.tick(dt);
      if(bank&&G.player?.pos){
        const [u,v]=bankPoint(a,d);
        bank.advance(u,v,G.player.pos.y-bank.worldBase);
      }
      for(const door of doors){
        if(!door.pose)continue;
        if(!door.ready){stagePair(door);continue}
        const feet=G.player?.pos?.y-door.base;
        const open=feet<2.76&&feet+bodyHeight()>0&&
          Math.hypot(a-door.x,d-door.z)<3.8+(door.t>0 ? .55 : 0);
        const t=Math.max(0,Math.min(1,door.t+(open?dt:-dt)*2.2));
        if(door.t!==t&&safePair(door,door.t,t))door.pose(t);
      }
    },
    walkAt(px,pz){
      if(floor==null)return;
      const [a,d]=local(px,pz),v=d+lip;
      if(bank){
        const deck=bank.car.surface(...bankPoint(a,d));
        if(deck!=null)return floor-lo.y+deck;
      }
      if(platform&&inCab(a,-v))return floor-frontRise+platform.state.y;
      if(onLanding(a,-v))return floor;
      if(platform&&onApron(a,-v))return platform.apron(a,-v);
      if(Math.abs(a)<=7.15&&v>=-4.9&&v<=0)
        return floor-1.55+.155*Math.min(10,1+Math.floor((4.9+v)/.385));
      if(Math.abs(a)<9&&v>=0&&v<=lip)return floor;
      if(d>=0&&d<=lobbyStart&&Math.abs(a)<=portalHalf)return floor;
      if(d>=lobbyStart&&d<=lobbyEnd&&Math.abs(a)<lobbyHalf&&
         !(Math.abs(a)>=stairs.inner&&d>=stairs.start))return floor;
      if(!hasGarden)return;
      // Stair solids own their treads and the common turn on both runs.
      if(westStairRoom(a,d))return;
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
      const d=-lip-z;
      if(platform&&inCab(x,d)&&Math.abs(feet-platform.state.y)<1.35){
        m={id:frontStops[platform.state.stop].id,room:'Platform lift'};
      }else if(platform&&onApron(x,d)&&Math.abs(feet)<1.25){
        m={id:'P',room:'Lift approach'};
      }else if(onLanding(x,d)&&Math.abs(feet-frontRise)<1.35){
        m={id:'1',room:'Lift landing'};
      }else if(((Math.abs(x)<9&&d<=0&&d>=-lip)||(Math.abs(x)<=portalHalf&&d< -lip&&d>=-lip-lobbyStart))
        &&Math.abs(feet-frontRise)<1.35){
        m={id:'1',room:'Front portico'};
      }else if(riding||deck!=null&&Math.abs(deck-feet)<1.8){
        m={id:riding?.id??(deck>lo.y+upperRise/2?'2':'1'),room:hasGarden&&inWest(x,z)?'West elevator':'East elevator'};
      }else if(hasGarden&&westStairRoom(x,z)&&feet>=lo.y-.3&&feet<=plans[1].y+1.8){
        m={id:feet>=lo.y+upperRise/2-.01?'2':'1',room:westStair.name};
      }else if(hasGarden&&Math.abs(feet-plans[1].y)<2&&
        (rearRoom(1,x,z)||within(ring220,x,z)||Math.abs(x)<mouth&&Math.abs(z-galleryEnd)<.01)){
        m={id:'2',room:rearRoom(1,x,z)?.name??room220.name};
      }else if(linked&&Math.abs(feet-lo.y)<2){
        m={id:'1',room:linked.name};
      }else m=study.mapAt(px,pz,feet);
      if(!m)return;
      return {name:'Cantor Arts Center',plans:sheets,liftStops,id:m.id,room:m.room,
        x:u,z:v,planAngle:Math.atan2(dz,dx)-Math.PI/2,outline:true,
        obstacles:m.id==='P'?gradeContacts:m.id!==lo.id?upperContacts:doors.every(door=>door.ready)?lowerContacts:
          lowerContacts.filter((_,i)=>!doors.some(door=>!door.ready&&
            (i===door.contact||i===door.contact+1)))};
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
          ...(j>=0?[...westFloors.flatMap((wing,i)=>wing.furniture.map((row,k)=>({
            id:cantorID+'/west/'+i+'/furniture/'+k,glass:false,lightSource:false}))),
            {id:cantorID+'/west/stairs',glass:false,lightSource:false},
            ...westFloors.flatMap((wing,i)=>wing.lights.map(([a,d])=>({
              id:cantorID+'/west/'+i+'/'+a+'/'+d,glass:false,lightSource:true}))),
            ...lamps220.flatMap(a=>[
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
  bands.push({x:carX,z:-lip-centerD,w:carSpan,t:4.4,bottom:-frontRise-.18,top:4.04-frontRise});
  cover(-portalHalf,portalHalf,0,lobbyStart);
  cover(-lobbyHalf,lobbyHalf,lobbyStart,crossEnd);
  cover(-neck,southEdge,crossEnd,hallEnd);
  cover(-neck-2.55,-neck,liftDoor.z-1.5,liftDoor.z+1.5,upperRise+3.87);
  cover(northEdge,southEdge,hallEnd,galleryEnd);
  if(linked){
    for(const [a,b,u,v] of passage)cover(a,b,u,v,upperRise+ceil220+.2);
    cover(34,wx,nearCourt,40.2,upperRise+3.87);
    cover(6,westB,farWall,59,upperRise+ceil220+.2);
    cover(-4,6,farWall,51,3.75);
    cover(westB,50,farWall,59,3.75);
    cover(westB,westStair.end,westStair.near,farWall,upperRise+ceil220+.2);

    for(const [a,b,u,v] of westFloors[1].fields)
      if(u<nearCourt&&u!==toe&&u!==30)cover(a,b,u,v,upperRise+ceil220+.2);
    cover(34,47,toe,30,upperRise+ceil220+.2);
    cover(westA,westB,30,nearCourt,upperRise+ceil220+.2);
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
    beforeRelease.get(owner)?.();
    beforeRelease.delete(owner);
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
  const y=base+frontRise;
  stoop(s,base,14.3,4.9,1.05,10,frontRise);
  frontShell(s,base);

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
  const [lx,,lz]=s.p(liftToe,base,centerD);
  b.doors.push({id:platformID,x:lx,z:lz,y:base,normal:Math.atan2(dx,dz),length:gateHalf*2});
  if(b.campusArt.components.some(c=>c.id===cantorID+'/south/doors')){
    const [sx,,sz]=s.p(south,y,-axis);
    b.doors.push({x:sx,z:sz,y,normal:Math.atan2(dx,dz),length:2.4});
  }
}

