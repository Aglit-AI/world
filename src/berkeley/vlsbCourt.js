// North threshold frame, +x east, +z south. Court corners projected from
// VLSB's survey ring. The F2 plan shows two openings to the east lobby.
// Corridor widths and the grade adjustment between model datums are fitted.
// https://bds.berkeley.edu/sites/bds.berkeley.edu/files/pdf/VLSB_BEP-2019.pdf#page=33
// https://bds.berkeley.edu/node/64
import {atrium} from '../worlds/earth/regions/us/berkeley/campusVisitFit.js';

const outline=[[7.28,26.25],[6.77,41.67],[19.53,42],[19.19,53.08],
  [32.04,53.43],[33.08,13.93],[21.15,13.64],[20.83,26.72]];
export const portals=[28,39.4];
// BDS courtyard photograph, facing Onderdonk Lobby. Depth, glazing
// subdivisions and finishes are estimates in the fitted survey frame.
const lobbyAxis=(portals[0]+portals[1])/2;
const lobbyLites=[[-2.04,1.62],[2.04,1.62]];
const east=z=>32.04+(53.43-z)*1.04/39.5;
const {opening,lead,r,storey,drop}=atrium;
const center=lead+r;
const clear=2.4,columns=[30.6,36.8];
const [northFace,southFace]=portals.map(east);
const screenFoot=[8.38,33.95,2.95,7.36];
// ODAC identifies the automatic F2 entrance at the southeast corner.
// https://odac.berkeley.edu/wayfinding/campus-buildings/valley-life-sciences-building
// OSM outer way 24024678, node 9531601738 and footway 1368012837.
export const southeast={id:'se',x:40.69,z:74.15,landing:1.54};
// Outer node 9531601723 and handrailed stair 1034706080, not a ramp.
export const northeast={id:'ne',x:42.33,z:0,landing:1.54};
export const secondaryEntries=[southeast,northeast];
// OSM node 4121837397 projects behind the north wall of Onderdonk Lobby.
// The actual service window faces the public floor across from room 2040.
// https://visit.berkeley.edu/node/534 (March 2025), https://bds.berkeley.edu/vlsb/rent
// The fitted width, finish and visitor position are estimates.
const micro={name:"Micro Yali's",x:35.18,wall:25.8,width:1.86,depth:.34};
export function microApproach(name,north){
  if(name!==micro.name||!north)return;
  // Use the northeast flight already built in westCampus. Going straight
  // ahead from the central entrance descends into Wallace Atrium instead.
  const {x,z,normal}=north;
  return {x:x-Math.cos(normal)*northeast.x,z:z+Math.sin(normal)*northeast.x,
    normal,approach:12,pitch:.12};
}
// Same opening centres as the floor plan and transoms. Mechanism estimated.
// Slide on the lobby side, clear of the 0.4 m deep jambs and fixed sidelights.
// Fitted vestibule depth from the F2 plan, axes from survey edge 1..6.
// Maintain the same centreline as the 23-bay north facade.
const pitch=Math.hypot(102.6,31.2)/23;
export const vestibuleDepth=5.1;
const wing=pitch+1.61;
const flanks=[-1,1].map(side=>({id:'north-'+side,x:side*pitch,z:0,north:true}));
// The primary sill is already in the plan and threshold cut. Register
// only its moving leaves. At full travel adjacent pairs overlap in X,
// so recess this track behind the jambs (sideLeaves adds .19 outward).
// The sliding mechanism is inferred from the two existing flank pairs.
const primary={id:'north',x:0,z:.60,north:true};
export const movingEntries=[...secondaryEntries,...flanks,primary,...portals.map(z=>({
  id:'court-'+z,x:east(z)+.29,z,court:true
}))];
export function vlsbApproach(venue,a,b){
  const {x,z}=southeast,n=venue.threshold;
  const dx=Math.sin(n.normal),dz=Math.cos(n.normal),k=venue.offset;
  const sx=n.x-dx*(z+k)-dz*x,sz=n.z-dz*(z+k)+dx*x;
  const ax=n.x+dx*k,az=n.z+dz*k;
  const ex=ax-dz*northeast.x,ez=az+dx*northeast.x;
  const lane=Math.max(-1,Math.min(1,Math.round(((b-az)*dx-(a-ax)*dz)/pitch)))*pitch;
  const px=ax-dz*lane,pz=az+dx*lane;
  const main=(px-a)**2+(pz-b)**2,ne=(ex-a)**2+(ez-b)**2;
  const south=(sx-a)**2+(sz-b)**2<Math.min(main,ne);
  // Move only the proximity prompt. Preserve the north frame for the
  // complete room, collision store, map and exhibit cameras.
  venue.x=south?sx:ne<main?ex:px;venue.z=south?sz:ne<main?ez:pz;
  venue.entryYaw=south?venue.yaw+Math.PI:venue.yaw;
  venue.entryHeight=venue.floor+(south||ne<main?storey-drop:0);
}
const inBox=(x,z,a,b,c,d)=>x>=a&&x<=c&&z>=b&&z<=d;
const regions=[
  [1.2,6.5,43.93,9.5,'North corridor'],
  [40.73,0,43.93,6.5,'Northeast entrance'],
  [37.6,9.5,40.8,25.8,'East corridor'],
  // Step the plan at the pier. Each door now falls on the exact common
  // edge of two floor segments, even along the skewed east return.
  [northFace,25.8,40.8,lobbyAxis,'Onderdonk Lobby'],
  [southFace,lobbyAxis,40.8,41.6,''],
  [37.6,41.6,40.8,57.5,'East corridor'],
  [-1.5,57.5,42.29,60.5,'South corridor'],
  [-1.5,42.7,1.5,57.5,'Wallace Atrium · South passage'],
  [39.09,60.5,42.29,74.15,'Southeast entrance'],
  [7.25,26.72,21.2,41.6,'Courtyard'],
  [21.2,14,northFace,lobbyAxis,''],
  [21.2,lobbyAxis,southFace,41.6,''],
  [19.53,41.6,32.04,53.05,'']
];

export function courtContains(x,z){
  if(z>=0&&z<=vestibuleDepth&&Math.abs(x)<wing)return true;
  if(z<0&&z>=-1.54&&Math.abs(Math.abs(x)-pitch)<1.2)return true;
  if(inBox(x,z,40.55,0,44.11,9.68)||inBox(x,z,41.13,-northeast.landing,43.53,0))return true;
  if(inBox(x,z,38.91,60.5,42.47,southeast.z)||
    inBox(x,z,39.49,74.15,41.89,southeast.z+southeast.landing))return true;
  if(inBox(x,z,-1.68,42.7,1.68,57.5)||inBox(x,z,-1.68,57.32,42.47,60.68)||
    inBox(x,z,37.42,41.6,41,57.5))return true;
  if(x<1.19||z<6.32||x>41||z>53.65)return false;
  if(inBox(x,z,1.19,6.32,41,9.68)||inBox(x,z,37.42,9.5,41,26)||
    inBox(x,z,32,25.62,41,41.78))return true;
  // Permit a small overlap with wall contacts, never an entire bounding
  // rectangle through the re-entrant corners of the two classroom wings.
  return inOpenCourt(x,z);
}
// The outside footprint and the active floor map overlap. Use the actual
// inner ring for weather, without the corridor and door contact margins.
export function inOpenCourt(x,z){
  if(x<6.77||x>33.08||z<13.64||z>53.43)return false;
  let inside=false;
  for(let i=0,j=7;i<8;j=i++){
    const [a,b]=outline[i],[c,d]=outline[j];
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside;
  }
  return inside;
}
export function courtHeight(x,z){
  // Only the central vestibule is below the east corridor. The northeast
  // landing, door and public route to the cafe share the F2 datum.
  if(z<=vestibuleDepth&&Math.abs(x)<wing)return drop;
  return z>10?storey:drop+(storey-drop)*Math.min(1,Math.max(0,(x-2)/34));
}

// A visitor crossing either threshold changes room at the actual facade.
export function courtRoom(x,z){
  if(inOpenCourt(x,z))return 'Courtyard';
  if(Math.abs(x-micro.x)<=micro.width/2&&z>=micro.wall&&z<micro.wall+1.8)return micro.name;
  if(z>=25.8&&z<=41.6&&x>=east(z)&&x<=40.8)return 'Onderdonk Lobby';
}

export function addCourtPlan(plan){
  for(const {x} of flanks){
    plan.rooms.push({x:x<0?-wing:1.2,z:0,w:wing-1.2,d:vestibuleDepth,kind:'hall',name:''});
    plan.doors.push([x,0,2.4,0],[Math.sign(x)*1.2,vestibuleDepth/2,0,vestibuleDepth]);
  }
  for(const [x,z,u,v,name] of regions)
    plan.rooms.push({x,z,w:u-x,d:v-z,name,kind:'hall'});
  plan.doors.push([1.2,8,0,3],[39.2,9.5,3.2,0],[39.2,25.8,3.2,0],
    [39.2,41.6,3.2,0],[39.2,57.5,3.2,0],[0,57.5,3,0],[0,42.7,3,0]);
  for(const z of portals){
    const x=east(z),side=z<lobbyAxis?'north':'south';
    plan.doors.push([x,z,0,clear]);
    plan.features.push({id:'vlsb-court-'+side,kind:'passage',name:'Courtyard · '+side+' door',
      x:x+.9,z,outdoors:false,estimated:true,to:[],source:plan.source});
  }
  // Project the solid plinth below the two glazed bays, leaving both
  // sill crossings unpainted. The inclined western screen also has a foot.
  plan.furniture.push(screenFoot.slice());
  for(const z of columns)plan.furniture.push([35.1,z,.96,.96]);
  for(const z of portals){
    const edge=z+(z<lobbyAxis?1:-1)*clear/2,mid=(edge+lobbyAxis)/2;
    plan.furniture.push([east(mid),mid,.28,Math.abs(edge-lobbyAxis)]);
  }
  const lobbySource='https://bds.berkeley.edu/vlsb/rental';
  plan.furniture.push([micro.x-micro.width/2,micro.wall,micro.width,micro.depth]);
  plan.features.push({id:'vlsb-micro-yalis',kind:'shop',name:micro.name,
    x:micro.x,z:micro.wall+1.25,estimated:true,outdoors:false,to:[],source:lobbySource});
  plan.sources=[plan.source,'https://bds.berkeley.edu/node/64',lobbySource,'https://visit.berkeley.edu/node/534'];
  for(const entry of secondaryEntries){
    const {x,z,id}=entry;
    plan.doors.push([x,entry===northeast?6.5:60.5,3.2,0],[x,z,2.4,0]);
    plan.features.push({id:'vlsb-'+id,kind:'exit',x,z,name:entry===northeast?'Northeast steps':'Southeast ramp',outdoors:true,estimated:true,to:[]});
  }
  plan.features.push({id:'vlsb-north-turn',kind:'passage',name:'To Onderdonk Lobby',
    x:2.8,z:8,estimated:true,outdoors:false,to:[],source:plan.source});
  plan.floorLabel='F2 · Entrances, courtyard and balcony';
  plan.revision=10;
  return plan;
}

// The original survey wall and its decorative panels share a street batch.
// Clip wall and lining together. The jambs are in the separate frame batch.
const lobbyCuts=lobbyLites.map(([shift,half])=>{
  const z=lobbyAxis+shift;
  return `
    if(abs(p.x-(${(opening-east(z)).toFixed(3)}))<.54&&abs(p.z-(${(center-z).toFixed(3)}))<${half}
       &&p.y>${storey+.32}&&p.y<${storey+2.94})discard;`;
}).join('\n')+`
    if(abs(p.x-(${(opening-east(lobbyAxis)).toFixed(3)}))<.54&&abs(p.z-(${(center-lobbyAxis).toFixed(3)}))<3.66&&
      ((p.y>8.09&&p.y<11.63)||(p.y>12.04&&p.y<20.14)))discard;`;
export const courtCuts=lobbyCuts+flanks.map(({x})=>`
  if(abs(p.x-(${opening-x}))<1.201&&abs(p.z-${center})<1.1&&p.y>${drop-.01}&&p.y<${drop+2.76})discard;`).join('\n')+portals.map(z=>`
  if(abs(p.x-(${(opening-east(z)).toFixed(3)}))<.51&&abs(p.z-(${(center-z).toFixed(3)}))<1.76
     &&p.y>${storey+.003}&&p.y<${storey+2.96})discard;`).join('\n')+secondaryEntries.map(({x,z})=>`
  if(abs(p.x-(${(opening-x).toFixed(3)}))<1.205&&abs(p.z-(${(center-z).toFixed(3)}))<1.45&&p.y>4.553&&p.y<7.32)discard;`).join('\n');

export function drawCourt(kit,barrier,windows){
  const stone=0xe1d7c4,base=0x554c43,cream=0xece0cc,iron=0x443e36;
  const box=(color,x,y,z,w,h,d,tilt=0)=>kit.box(color,opening-x,y,center-z,w,h,d,0,0,tilt);
  const trim=(color,x,y,z,w,h,d)=>windows.frame.box(color,opening-x,y,center-z,w,h,d);
  const stop=(x,z,w,d,yaw=0)=>barrier(opening-x,center-z,w,d,yaw,drop-.25,storey+3.35);
  function wall(a,b,c,d){
    const x=(a+c)/2,z=(b+d)/2,w=Math.abs(a-c)||.16,t=Math.abs(b-d)||.16;
    stop(x,z,w,t);
    box(cream,x,drop+2,z,w,4.7,t);
    const y=courtHeight(x,z),tilt=a===c?0:-Math.atan((courtHeight(c,d)-courtHeight(a,b))/(c-a));
    box(base,x,y+.09,z,w+.024,.18,t+.024,tilt);
  }
  // Side pairs share the north landing. Keep the central stair lane open.
  for(const {x} of flanks){
    const side=Math.sign(x),span=wing-1.2,mid=side*(wing+1.2)/2,d=vestibuleDepth;
    box(stone,mid,drop-.08,d/2,span,.16,d);
    box(cream,mid,drop+3.66,d/2,span,.3,d);
    wall(side*wing,0,side*wing,d);
    wall(side*1.2,d,side*wing,d);
    wall(side*1.2,0,x-side*1.2,0);
    wall(x+side*1.2,0,side*wing,0);
    trim(iron,x,drop+2.81,0,2.52,.1,.32);
    trim(cream,x,drop+3.19,0,2.4,.66,.17);
    for(const sign of [-1,1])trim(iron,x+sign*1.24,drop+1.38,0,.08,2.76,.3);
  }
  // Positive edges coincide with the open returns. No end caps at bends.
  for(const z of [6.42,9.58]){
    wall(1.2,z,2,z);
    wall(2,z,36,z);
    wall(36,z,z<8?40.73:37.52,z);
  }
  wall(37.52,9.5,37.52,25.72);
  wall(40.65,0,40.65,6.5);
  wall(44.01,0,44.01,9.58);
  wall(40.8,9.58,44.09,9.58);
  wall(40.88,9.5,40.88,57.42);
  wall(40.8,57.42,42.45,57.42);
  wall(32.67,25.72,37.6,25.72);
  wall(32.33,41.68,37.6,41.68);
  wall(37.52,41.68,37.52,57.42);
  wall(1.58,57.42,37.6,57.42);
  wall(-1.66,60.58,39.09,60.58);
  wall(42.37,57.42,42.37,60.5);
  for(const {x,z} of secondaryEntries){
    for(const side of [-1,1]){
      if(z>0)wall(x+1.68*side,60.5,x+1.68*side,z);
      stop(x+side*1.44,z,.48,.48);
      trim(iron,x+side*1.4,storey+1.38,z,.4,2.76,2.28);
    }
    trim(cream,x,storey+3.01,z,3.22,.49,2.28);
    barrier(opening-x,center-z,2.4,1.7,0,storey+2.76,storey+3.3);
  }
  wall(-1.58,42.7,-1.58,60.58);
  wall(1.58,42.7,1.58,57.42);
  // Both returns meet the balcony slab at z=42.7. No change to F1.
  for(const s of [-1,1])box(iron,s*1.496,storey+1.48,42.75,.075,2.96,.43);
  box(iron,0,storey+2.94,42.75,3.06,.1,.43);
  function run(a,b,c,d){
    const x=(a+c)/2,z=(b+d)/2,y=courtHeight(x,z);
    const tilt=-Math.atan((courtHeight(c,z)-courtHeight(a,z))/(c-a));
    const w=(c-a)/Math.cos(tilt);
    box(stone,x,y-.08,z,w+.006,.16,d-b,tilt);
    box(cream,x,y+3.3,z,w+.006,.16,d-b,tilt);

  }
  run(1.2,6.5,2,9.5);run(2,6.5,36,9.5);run(36,6.5,43.93,9.5);
  run(40.73,0,43.93,6.5);
  run(37.6,9.5,40.8,25.8);run(32.79,25.8,40.8,41.6);
  run(37.6,41.6,40.8,57.5);
  run(-1.5,57.5,42.29,60.5);
  run(39.09,60.5,42.29,74.15);
  run(-1.5,42.7,1.5,57.5);
  // The surveyed face is skewed. Tuck the infill just below the
  // existing paving rather than laying another coplanar floor over it.
  box(stone,32.52,storey-.086,33.7,.58,.16,15.8);
  box(cream,32.52,storey+3.3,33.7,.56,.16,15.8);
  // Bronze borders on either side of the door sills. Keep these below
  // the sill caps and outside the collision store.
  for(const z of portals)for(const s of [-1,1])
    box(0x8f7c58,33.74,storey+.001,z+s*1.16,1.18,.002,.031);
  // Recessed lights and dark metal plinths as in the BDS lobby photo.
  for(let i=0;i<10;i++){
    const x=3.2+4*i;
    windows.courtLight(opening-x,courtHeight(x,8)+3.17,center-8);
  }
  for(let i=0;i<10;i++)windows.courtLight(opening-3.2-4*i,storey+3.17,center-59);
  for(let i=0;i<4;i++)windows.courtLight(opening,storey+3.17,center-44-4*i);
  for(let i=0;i<3;i++)windows.courtLight(opening-40.69,storey+3.17,center-63-4*i);
  for(let i=0;i<12;i++)windows.courtLight(opening-39.2,storey+3.17,center-12-4*i);
  for(let i=0;i<4;i++)windows.courtLight(opening-35.2,storey+3.17,center-28-4*i);
  for(const z of [1.6,4.8,8])windows.courtLight(opening-northeast.x,storey+3.17,center-z);
  for(const z of columns){
    const x=35.1;
    for(const [y,h,radius,color] of [[1.6,3.2,.43,cream],[.09,.18,.47,base],[3.1,.2,.49,iron]])
      kit.rod(color,[opening-x,storey+y-h/2,center-z],[opening-x,storey+y+h/2,center-z],radius);
    stop(x,z,.96,.96);
  }
  // Fixed glazed hatch and sill on the F2 wall. No public door or
  // assumption of current service. Leave the courtyard door lane clear.
  {
    const {x,wall:z,width:w,depth:d}=micro;
    box(base,x,storey+.48,z+d/2,w,.96,d);
    box(stone,x,storey+.99,z+d/2,w,.06,d);
    barrier(opening-x,center-z-d/2,w,d,0,storey-.02,storey+1.02);
    box(0x394442,x,storey+1.56,z+.026,w,1.08,.05);
    windows.pane('micro-yalis',opening-x,storey+1.02,storey+2.1,center-z-.083,w);
    for(const s of [-1,0,1])trim(iron,x+s*(w/2-.027),storey+1.56,z+.09,.054,1.08,.064);
    trim(iron,x,storey+2.12,z+.09,w,.06,.09);
  }
  // Follow the actual T, including the raked western screen's projecting foot.
  function edge(a,b,c,d){
    stop((a+c)/2,(b+d)/2,Math.hypot(c-a,d-b)+.02,.18,Math.atan2(b-d,c-a));
  }
  for(let i=0;i<8;i++)if(i!==4)edge(...outline[i],...outline[(i+1)%8]);
  stop(...screenFoot);
  let last=13.93;
  for(const z of portals){
    const x=east(z);
    edge(east(last),last,east(z-clear/2),z-clear/2);
    last=z+clear/2;
    for(const s of [-1,1]){
      const u=z+s*1.48;
      for(const v of [1.23,1.73])trim(iron,x,storey+1.47,z+s*v,.4,2.94,.072);
      trim(base,x,storey+.19,u,.3,.38,.46);
      windows.pane('east-lobby/'+z+'/'+s,opening-x,storey+.38,storey+2.53,center-u,.46,true);
    }
    trim(iron,x,storey+2.56,z,.36,.08,3.52);
    trim(iron,x,storey+2.94,z,.4,.08,3.56);
    windows.pane('east-lobby/'+z+'/transom',opening-x,storey+2.6,storey+2.9,center-z,3.4,true);
    barrier(opening-x,center-z,.4,clear,0,storey+2.52,storey+2.98);
    trim(stone,x,storey-.035,z,1.08,.08,clear);
  }
  edge(east(last),last,...outline[4]);
  lobbyWindows(windows,trim,box,barrier);
}

// https://bds.berkeley.edu/sites/bds.berkeley.edu/files/images/vlsb/vlsb_courtyard.jpg
// One glazed surface per opening. Visitors see the actual F2 lobby
// between the two doors. Upper reveals carry no public floor or door.
function lobbyWindows(w,trim,box,barrier){
  const x=east(lobbyAxis),z=lobbyAxis,metal=0x494947,limestone=0xdcd4c7;
  const post=(u,v,a,b,size,color=metal)=>trim(color,u,storey+(a+b)/2,v,.15,b-a,size);
  for(const [shift,half] of lobbyLites){
    const v=z+shift,u=east(v),id=shift<0?'north':'south';
    w.pane('east-lobby/window/'+id,opening-u,storey+.32,storey+2.94,center-v,2*half,true);
    for(const side of [-1,1])
      trim(metal,u,storey+1.63,v+side*half,.63,2.72,.092);
    for(const h of [.32,2.94])trim(limestone,u,storey+h,v,.76,.097,2*half+.16);
    for(const h of [.94,1.68,2.37])trim(metal,u,storey+h,v,.16,.055,2*half);
    for(const side of [-1,1])post(u,v+side*.54,.32,2.94,.049);
  }
  // A full-height concrete strip separates the steel window frames.
  trim(0xd0ac98,x-.13,storey+1.53,z,.38,3.06,.78);
  trim(0x7f7569,x-.15,storey+.18,z,.4,.36,.82);
  const half=3.66;
  // Recess the square grid behind the stone edge. The interior return
  // continues several metres beyond the glazing, above the lobby ceiling.
  const reveal=(lo,hi)=>{
    for(const side of [-1,1])trim(limestone,x+1.36,storey+(lo+hi)/2,z+half*side,3.28,hi-lo,.12);
    for(const y of [lo,hi])trim(limestone,x+1.36,storey+y,z,3.28,.14,2*half+.18);
    box(0x887c71,x+3,storey+(lo+hi)/2,z,.18,hi-lo,2*half);
  };
  reveal(3.54,7.08);
  reveal(7.49,15.59);
  const screen=x+.16;
  w.pane('east-lobby/high-grid',opening-screen,storey+7.49,storey+15.59,center-z,2*half,true);
  for(let j=0;j<=6;j++)post(screen,z+half*(j/3-1),7.49,15.59,.076,limestone);
  for(let j=0;j<=7;j++)trim(limestone,screen,storey+7.49+j*8.1/7,z,.16,.073,2*half);
  // Curved block panel, open side returns above the balustrade, and
  // a shallow cantilevered slab. Use chord lengths for the frame joints.
  const bow=t=>x-1.03*(1-t*t),glass=0x9dbfbc;
  const P=(t,h)=>[opening-bow(t),storey+h,center-z-2.06*t];
  w.surface('east-lobby/bow',16,9,(u,v)=>[...P(2*u-1,3.6+v*2.48),glass],false);
  // Ten curved mortar bands in one frame batch. Wind the ribbons
  // towards the courtyard and offset them from the glass by 12 mm.
  for(let j=0;j<=9;j++){
    const h=3.6+2.48*j/9,thick=j===9?.08:.026;
    w.frame.surface(16,1,(u,v)=>{
      const [a,b,c]=P(1-2*u,h+(v-.5)*thick);
      return [a+.012,b,c,limestone];
    },false);
  }
  for(let k=0;k<=16;k++){
    const t=k/8-1;
    w.frame.rod(0xc5d2cf,P(t,3.6),P(t,6.08),.014);
    if(!k)continue;
    const prev=t-.125,mid=(t+prev)/2;
    trim(limestone,(bow(mid)+x)/2,storey+3.46,z+mid*2.06,x-bow(mid)+.25,.24,.268);
  }
  for(const side of [-1,1]){
    const v=z+side*2.86;
    for(let j=0;j<5;j++)trim(limestone,x,storey+3.62+.22*j,v,.075,.046,1.6);
    for(const end of [-1,1])post(x,v+end*.77,3.57,4.55,.06,limestone);
  }
  barrier(opening-x,center-z,.28,7.32,0,storey+3.32,storey+15.59);
}
