// North threshold frame, +x east, +z south. Court corners projected from
// VLSB's survey ring. The F2 plan shows two openings to the east lobby.
// Corridor widths and the grade adjustment between model datums are fitted.
// https://bds.berkeley.edu/sites/bds.berkeley.edu/files/pdf/VLSB_BEP-2019.pdf#page=33
// https://bds.berkeley.edu/node/64
import {atrium} from './campusVisitFit.js';

const outline=[[7.28,26.25],[6.77,41.67],[19.53,42],[19.19,53.08],
  [32.04,53.43],[33.08,13.93],[21.15,13.64],[20.83,26.72]];
export const portals=[28,39.4];
const east=z=>32.04+(53.43-z)*1.04/39.5;
const {opening,lead,r,storey,drop}=atrium;
const center=lead+r;
const inBox=(x,z,a,b,c,d)=>x>=a&&x<=c&&z>=b&&z<=d;
const regions=[
  [1.2,6.5,40.8,9.5,'North corridor'],
  [37.6,9.5,40.8,25.8,'East corridor'],
  [32.6,25.8,40.8,41.6,'Onderdonk Lobby'],
  [37.6,41.6,40.8,57.5,'East corridor'],
  [-1.5,57.5,40.8,60.5,'South corridor'],
  [-1.5,42.7,1.5,57.5,'Wallace Atrium · South passage'],
  [7.25,26.7,21.2,41.6,'Courtyard'],
  [21.2,14,32.6,53.05,'Courtyard']
];

export function courtContains(x,z){
  if(inBox(x,z,-1.68,42.7,1.68,57.5)||inBox(x,z,-1.68,57.32,41,60.68)||
    inBox(x,z,37.42,41.6,41,57.5))return true;
  if(x<1.19||z<6.32||x>41||z>53.65)return false;
  if(inBox(x,z,1.19,6.32,41,9.68)||inBox(x,z,37.42,9.5,41,26)||
    inBox(x,z,32,25.62,41,41.78))return true;
  // Permit a small overlap with wall contacts, never an entire bounding
  // rectangle through the re-entrant corners of the two classroom wings.
  if(x<6.57||z<13.44)return false;
  let inside=false;
  for(let i=0,j=7;i<8;j=i++){
    const [a,b]=outline[i],[c,d]=outline[j];
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside;
  }
  return inside;
}
export function courtHeight(x,z){
  return z>10?storey:drop+(storey-drop)*Math.min(1,Math.max(0,(x-2)/34));
}

export function addCourtPlan(plan){
  for(const [x,z,u,v,name] of regions)
    plan.rooms.push({x,z,w:u-x,d:v-z,name,kind:'hall'});
  plan.doors.push([1.2,8,0,3],[39.2,9.5,3.2,0],[39.2,25.8,3.2,0],
    [39.2,41.6,3.2,0],[39.2,57.5,3.2,0],[0,57.5,3,0],[0,42.7,3,0]);
  for(const z of portals)plan.doors.push([east(z),z,0,2.4]);
  plan.sources=[plan.source,'https://bds.berkeley.edu/sites/bds.berkeley.edu/files/pdf/VLSB_BEP-2019.pdf#page=33','https://bds.berkeley.edu/node/64'];
  plan.floorLabel='F2 · North entrance, courtyard and balcony';
  plan.revision=4;
  return plan;
}

// The original survey wall and its decorative panels share a street batch.
// Apply only to street material, preserving the door frames in the room kit.
export const courtCuts=portals.map(z=>`
  if(abs(p.x-(${(opening-east(z)).toFixed(3)}))<.51&&abs(p.z-(${(center-z).toFixed(3)}))<1.76
     &&p.y>${storey+.003}&&p.y<${storey+2.96})discard;`).join('\n');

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
  // Positive edges coincide with the open returns. No end caps at bends.
  for(const z of [6.42,9.58]){
    wall(1.2,z,2,z);
    wall(2,z,36,z);
    wall(36,z,z<8?40.96:37.52,z);
  }
  wall(37.52,9.5,37.52,25.72);
  wall(40.88,6.5,40.88,60.58);
  wall(32.67,25.72,37.6,25.72);
  wall(32.33,41.68,37.6,41.68);
  wall(37.52,41.68,37.52,57.42);
  wall(1.58,57.42,37.6,57.42);
  wall(-1.66,60.58,40.96,60.58);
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
    for(let j=1;j<(c-a)/1.25;j++){
      const u=a+j*1.25;
      box(0xa79880,u,courtHeight(u,z)+.001,z,.012,.002,d-b);
    }
  }
  run(1.2,6.5,2,9.5);run(2,6.5,36,9.5);run(36,6.5,40.8,9.5);
  run(37.6,9.5,40.8,25.8);run(32.79,25.8,40.8,41.6);
  run(37.6,41.6,40.8,57.5);
  run(-1.5,57.5,40.8,60.5);
  run(-1.5,42.7,1.5,57.5);
  // The surveyed face is skewed. Tuck the infill just below the
  // existing paving rather than laying another coplanar floor over it.
  box(stone,32.52,storey-.086,33.7,.58,.16,15.8);
  box(cream,32.52,storey+3.3,33.7,.56,.16,15.8);
  for(let z=10.5;z<41.5;z+=1.25){
    const a=z<25.8?37.6:32.8;
    box(0xab9c87,(40.8+a)/2,storey+.001,z,40.8-a,.002,.012);
  }
  // Recessed lights and dark metal plinths as in the BDS lobby photo.
  for(let i=0;i<10;i++){
    const x=3.2+4*i;
    windows.courtLight(opening-x,courtHeight(x,8)+3.17,center-8);
  }
  for(let i=0;i<10;i++)windows.courtLight(opening-3.2-4*i,storey+3.17,center-59);
  for(let i=0;i<4;i++)windows.courtLight(opening,storey+3.17,center-44-4*i);
  for(let i=0;i<12;i++)windows.courtLight(opening-39.2,storey+3.17,center-12-4*i);
  for(let i=0;i<4;i++)windows.courtLight(opening-35.2,storey+3.17,center-28-4*i);
  for(const z of [30.6,36.8]){
    const x=35.1;
    for(const [y,h,radius,color] of [[1.6,3.2,.43,cream],[.09,.18,.47,base],[3.1,.2,.49,iron]])
      kit.rod(color,[opening-x,storey+y-h/2,center-z],[opening-x,storey+y+h/2,center-z],radius);
    stop(x,z,.96,.96);
  }
  // Follow the actual T, including the raked western screen's projecting foot.
  function edge(a,b,c,d){
    stop((a+c)/2,(b+d)/2,Math.hypot(c-a,d-b)+.02,.18,Math.atan2(b-d,c-a));
  }
  for(let i=0;i<8;i++)if(i!==4)edge(...outline[i],...outline[(i+1)%8]);
  stop(8.38,33.95,2.95,7.36);
  let last=13.93;
  for(const z of portals){
    const x=east(z);
    edge(east(last),last,east(z-1.2),z-1.2);
    last=z+1.2;
    for(const s of [-1,1]){
      const u=z+s*1.48;
      for(const v of [1.23,1.73])trim(iron,x,storey+1.47,z+s*v,.4,2.94,.072);
      trim(base,x,storey+.19,u,.3,.38,.46);
      windows.pane('east-lobby/'+z+'/'+s,opening-x,storey+.38,storey+2.53,center-u,.46,true);
    }
    trim(iron,x,storey+2.56,z,.36,.08,3.52);
    trim(iron,x,storey+2.94,z,.4,.08,3.56);
    windows.pane('east-lobby/'+z+'/transom',opening-x,storey+2.6,storey+2.9,center-z,3.4,true);
    barrier(opening-x,center-z,.4,2.4,0,storey+2.52,storey+2.98);
    trim(stone,x,storey-.035,z,1.08,.08,2.4);
  }
  edge(east(last),last,...outline[4]);
}
