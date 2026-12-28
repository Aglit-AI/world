import {box as contact} from '../climb/solids.js';
import {surface} from './campusMasonry.js';

const cos=Math.cos(.259),sin=Math.sin(.259);
// OpenFreeMap 14/2631/6352 footway 89637170, steps 3073827080;
// 14/2632/6352 steps 5803370700. Run is mapped. Rises and tread
// divisions are visual estimates. Use the same top for feet and stone.
function outside(kit,origin,dx,dz){
  const {p,band,yaw}=surface(...origin,dx,dz,kit);
  const block=(a,y,d,w,h,depth,tint)=>{
    band(a,y,d,w,h,depth,tint);
    if(!kit.store||!kit.offset)return;
    const [x,,z]=p(a,y,d),o=kit.offset;
    kit.store.add(contact(o.x+x,o.z+z,w/2,depth/2,yaw,o.y+y-h/2,o.y+y+h/2,'smooth'));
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
const lobbyHalf=8.7,lobbyStart=.4,lobbyEnd=10.6,portalHalf=1.5;
// F1 sheet, information symbol (217,661), local crop (765,2050).
// Register the visitor side of the desk. Counter size remains estimated.
const information=[(290-217)*.056,(766-661)*.056];
const lobbyDesk=[information[0],information[1]+1.02,2.72,.82];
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
// Gallery 211, opening x=276..311 on the 2024 F2 crop (765,525).
// The opening is slightly north of the lobby axis.
const galleryDoor=(290-(276+311)/2)*.056,halfDoor=(311-276)*.056/2;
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
// lift. A shared position does not create an operational elevator route.
const liftDoor={x:-neck+.18,z:20.95};
const elevatorPin=floor=>({id:'cantor-east-elevator',kind:'lift',
  name:'Elevator · F'+floor+' landing',...liftDoor,planOnly:true,to:[]});
const stairID=side=>side<0?'cantor-north-stair':'cantor-south-stair';
const lobbyPlan={building:cantorID,revision:8,id:'1',floorLabel:'F1',y:1.55,
  rooms:[{x:-lobbyHalf,z:lobbyStart,w:2*lobbyHalf,d:lobbyEnd-lobbyStart,name:'Main Lobby · 111',kind:'hall'},...hallRooms,
    {x:northEdge,z:hallEnd,w:partition-northEdge,d:galleryDepth,name:'Sarah Love Miedel Gallery · 121',kind:'room'},
    {x:partition,z:hallEnd,w:southEdge-partition,d:galleryDepth,name:'Stanford Family Gallery · 122',kind:'room'}],
  doors:[[0,lobbyStart,portalHalf*2,0],...[lobbyEnd,crossStart,crossEnd].map(z=>[0,z,2*neck,0]),
    [0,hallEnd,2*neck,0],[partition,(opening[0]+opening[1])/2,0,opening[1]-opening[0]]],
  furniture:[lobbyDesk,...basins],
  features:[
    {kind:'exit',name:'Lomita Drive · Main steps',x:0,z:lobbyStart,to:[],outdoors:true},
    {kind:'service',name:'Information desk',x:information[0],z:information[1],to:[]},
    ...basins.map(([x,z])=>({kind:'water',name:x<0?'North fountain':'South fountain',x,z:z-.85,to:[]})),
    elevatorPin(1),
    {kind:'restroom',name:'Men',x:-5.7,z:16.7,planOnly:true,to:[]},
    {kind:'restroom',name:'Women',x:5.3,z:16.7,planOnly:true,to:[]},
    ...flights.map(({side,x})=>({id:stairID(side),kind:'stairs',name:(side<0?'North':'South')+' stairs',
      x,z:stairs.start,to:['2']}))
  ]};
const stairRooms=flights.map(({side})=>({
  x:side<0?-stairs.outer:stairs.meet,z:stairs.turn,w:stairs.outer-stairs.meet,
  d:crossStart-stairs.turn,name:(side<0?'North':'South')+' turn',kind:'stairs'
}));
const balconyPlan={building:cantorID,revision:8,id:'2',floorLabel:'F2',y:1.55+upperRise,
  rooms:[
    {x:-stairs.meet,z:11.31,w:stairs.meet*2,d:crossStart-11.31,name:'Upper landing',kind:'hall'},
    ...stairRooms,
    {x:-lobbyHalf,z:crossStart,w:lobbyHalf*2,d:crossEnd-crossStart,name:'Geballe Family Balcony · 208',kind:'hall'},
    {x:-neck,z:crossEnd,w:neck*2,d:hallEnd-crossEnd,name:'Elevator landing',kind:'hall'},
    {x:northEdge,z:hallEnd,w:southEdge-northEdge,d:galleryDepth,name:'Ruth Levison Halperin Gallery · 211',kind:'room'}
  ],
  doors:[[galleryDoor,hallEnd,2*halfDoor,0],[0,crossStart,2*stairs.meet,0],[0,crossEnd,2*neck,0],
    ...flights.map(({side})=>[stairs.meet*side,(stairs.turn+crossStart)/2,0,crossStart-stairs.turn])],
  furniture:[],
  features:[elevatorPin(2),
    ...flights.map(({side})=>({id:stairID(side),kind:'stairs',name:(side<0?'North':'South')+' stairs',
      x:side*stairs.meet,z:(stairs.turn+crossStart)/2,to:['1']}))]
};
const obstacles=[lobbyDesk,...basins].map(([x,z,w,d])=>[x,1.55,z,w,1.1,d]);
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
    at(-neck,hallEnd),at(northEdge,hallEnd),at(northEdge,galleryEnd),
    at(southEdge,galleryEnd),at(southEdge,hallEnd),at(neck,hallEnd),at(neck,crossEnd),at(lobbyHalf,crossEnd),
    at(lobbyHalf,lobbyStart),at(portalHalf,lobbyStart),at(portalHalf,0),at(9,0),pt(9,0)];
}
function cantorLobby(kit,s,y,top){
  const {band,block,p,yaw}=s;
  const at=(a,h,d)=>p(a,y+h,-3.25-d);
  const trim=(a,h,d,w,b,l,t)=>band(a,y+h,-3.25-d,w,b,l,t);
  const solid=(a,h,d,w,b,l,t)=>block(a,y+h,-3.25-d,w,b,l,t);
  const marble='#c2bfb6',cream='#f1ebdf',rail='#57483b',edge='#9a9387';
  const h=top-y;
  const finishes=['floor','door-head','north-flight','south-flight','rails','counter','walls','arcade','ceiling','hall-floor','hall-ceiling','hall-trim','elevator-doors','wc-doors','water-north','water-south','balcony-208','turns','upper-flights','balcony-rails','upper-landing','upper-lift-doors','gallery-121','gallery-122','gallery-211','gallery-211-jambs','gallery-floor-joints'];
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
      const end=a+side*r.w/2;
      trim(end-side*.05,1.76,z,.1,3.52,r.d,cream);
      trim(end-side*.1,.16,z,.12,.3,r.d,edge);
      trim(end-side*.1,3.37,z,.14,.18,r.d,marble);
    }
  }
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
    trim(galleryCenter,level+high/2,galleryEnd-.045,southEdge-northEdge,high,.09,'#ede7dc');
    for(let j=1;j<11;j++)
      trim(galleryCenter,level+.003,hallEnd+j*galleryDepth/11,southEdge-northEdge-.2,.008,.013,'#aba69c');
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
  // Aligned elevator doors. No ride, control or routing claim.
  const {x:liftX,z:liftZ}=liftDoor;
  for(const level of [0,deck]){
    for(const sign of [-1,1]){
      trim(liftX-.05,level+1.17,liftZ+sign*.42,.09,2.34,.82,'#86888a');
      trim(liftX-.02,level+1.2,liftZ+sign*.9,.15,2.4,.12,rail);
    }
    trim(liftX-.02,level+2.43,liftZ,.14,.17,1.92,rail);
    trim(liftX-.03,level+1.13,liftZ-1.23,.1,.26,.16,edge);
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
    geo.addEventListener('dispose',()=>mat.dispose());
    parent.add(pane);
  }
}


// Stanford 07-100. Preserve both courtyard rings and the campus-side
// wings. Recess only the entry bay, so the portico has a real back wall.
// https://campus-map.stanford.edu/images_repo/bldg/07-100/07-100-1.jpg
// https://maps.stanford.edu/ada/pdf/ADAMAP07-100.pdf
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
    ring.splice(i+1,0,...notch);
    Object.assign(h,{name:'Cantor Arts Center',kind:'museum',anchor:{x:ax,z:az},
      colour:'#d6bd96',tile:'#ac8b6a',height:14.4,levels:2,unknown:false,shape:'flat',pitched:false,
      campusArt:{wall:cantorFront,fixtures:true,...lobbyStudy(pt,dx,dz),
        streetEdges:new Set(Array.from({length:notch.length+1},(_,k)=>i+k)),edge:i+2,
        entryId:'stanford-cantor-arts-center',approach:22,pitch:-.18,
        components:['steps','landing','portico','doors','column-1','column-2','column-3','column-4','lift-enclosure','lift-entry'].map(part=>({
          id:'stanford-cantor-arts-center/front/'+part,glass:part==='doors'||part==='lift-entry'?null:false,lightSource:false
        }))}});
    return;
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
  const components=[];
  cantorLobby({...kit,components},s,y,wall);
  b.campusArt.lobbyComponents=components;
  b.doors.push({x:cx,z:cz,primary:true,normal:Math.atan2(dz,-dx),length:portalHalf*2});
}

