// BCJ site plan, exploded drawing and section, shared by the architect:
// https://www.gooood.cn/en/apple-store-stanford-by-bohlin-cywinksi-jackson.htm
// Approximate digitization of the 960px site drawing, 32 ft across 102px.
// The drawing looks into the store. Local x increases south along the
// mapped facade and d increases toward the back. No surveyed grade.
const m=32*.3048/102;
export const half=167.5*m,front=95*m,back=112*m,depth=207*m;
export const entry=48*m,returnAt=47.5*m,link=144*m,passage=24*m;
export const head=3.08,soffit=5.36,roofBase=5.75;
export const id='stanford-shopping-apple';
// Midpoint and outward normal measured on the matched 14/2631/6351 edge.
export const threshold=[37.441775713587475,-122.17239171266556],normal=1.6102495278919389;
// The approach shares all floor samples across the central opening,
// including the first sample beyond each jamb.
export const floorColumns=40;
const interval=2*half/floorColumns;
const reach=Math.ceil(entry/(2*interval));
export const sillOffsets=Array.from({length:2*reach+1},(_,i)=>(i-reach)*interval);
const bench=(x,y,w,h)=>[x*m,y*m,w*m,h*m];
const columns=[-120,-72,-24,24,72,120];
export const sales=[32,64].flatMap(y=>columns.map(x=>bench(x,y,32,14)));
export const service=[
  ...columns.map(x=>bench(x,176,32,14)),
  ...[-120,120].map(x=>bench(x,144,32,14)),
  ...[-80,80].map(x=>bench(x,144,12,14)),
  bench(0,144,96,14)
];
const inner=link-passage/2,outer=link+passage/2;
const centers=[-link,link];
// Shared by the stone floor lookup and the room map. Keep both mouths open.
export function inDividerStone(x,d){
  const a=Math.abs(x);
  return d>front&&d<back&&(a<inner||a>outer);
}
const centerWidth=2*inner;
const endWidth=half-outer;
export const partition=[[0,centerWidth],...[-1,1].map(s=>[s*(half-endWidth/2),endWidth])];
const gap=(2*half-entry)/2;
export const runs=[[-half,gap],[entry/2,gap]];
// Local inventory, north to south. Count fixed sheets only, skipping
// the entire opening. These are not the old 14 furniture grid slots.
export const frontBays=runs.map(([a,w],side)=>Array.from({length:6},(_,j)=>({
  name:(side?'south':'north')+'-front-'+(j+1),ordinal:side*6+j+1,
  left:a+w*j/6,right:a+w*(j+1)/6
})));
// Inset the end clips so their full width stays outside the clear entry.
export const finWidth=.044,finDepth=.34;
export const frontFins=frontBays.map(bays=>[
  bays[0].left+finWidth/2,...bays.slice(1).map(b=>b.left),bays.at(-1).right-finWidth/2
]);
export const gardenDoor={name:'Garden Walk',x:0,d:0,w:entry,h:0};
export const exits=[
  gardenDoor,
  {name:'North return (estimated)',x:-half,d:returnAt,w:0,h:entry},
  {name:'South return (estimated)',x:half,d:returnAt,w:0,h:entry}
];
export const stripWidth=centerWidth-.6;
export const cabinets=[
  [0,front-.24,stripWidth,.48,.975],[0,back+.24,stripWidth,.48,.975],
  [0,depth-.22,2*half,.44,2.65],
  ...[-1,1].map(s=>[s*(half-.15),(back+depth)/2,.3,depth-back,2.72])
];
const furniture=[...cabinets,...sales,...service].map(([x,d,w,h])=>[x,d-1,w,h]);
const rooms=[
  {x:-half,z:-1,w:2*half,d:front,name:'Product display',kind:'room'},
  {x:-half,z:back-1,w:2*half,d:depth-back,name:'Service & education',kind:'room'},
  ...centers.map(x=>({x:x-passage/2,z:front-1,w:passage,d:back-front,
    name:x<0?'North passage':'South passage',kind:'hall'}))
];
// Keep the historical side gaps in the drawing only. Their present-day
// connection to the plaza has not been confirmed.
const features=[{name:gardenDoor.name,kind:'exit',x:gardenDoor.x,z:gardenDoor.d-1,
  outdoors:true,to:[],id:id+'-exit-0'}];
const plans=[{building:id,revision:5,id:'1',y:0,floorLabel:'Ground floor',furniture,rooms,
  doors:[...exits.map(e=>[e.x,e.d-1,e.w,e.h]),...centers.flatMap(x=>[front,back].map(d=>[x,d-1,passage,0]))],
  windows:frontBays.flat().map(({left,right})=>({x:(left+right)/2,width:right-left})),features}];
// Reserve extra room at corners for the shared guide's 40 cm grid.
// Physical contacts still match the exact rendered boxes.
const obstacles=furniture.map(([x,z,w,h])=>[x,0,z,w+.36,.945,h+.36]);
for(const [x,w] of partition)obstacles.push([x,0,(front+back)/2-1,w+.55,5,back-front+.55]);
for(const [a,w] of runs)obstacles.push([a+w/2,0,-1,w,head,.08]);
for(const x of frontFins.flat())obstacles.push([x,0,finDepth/2-1,finWidth,soffit,finDepth]);
for(const s of [-1,1]){
  const span=(front-entry)/2;
  for(const d of [span/2,front-span/2])obstacles.push([s*half,0,d-1,.08,head,span]);
  obstacles.push([s*half,0,(back+depth)/2-1,.2,5,depth-back]);
}
export function appleStudy(cx,cz,dx,dz){
  return {door:{x:cx,z:cz},fixtures:true,mapAt(X,Z,feet){
    const x=(X-cx)*dx+(Z-cz)*dz,d=(Z-cz)*dx-(X-cx)*dz;
    if(feet< -1||feet>soffit-.1||Math.abs(x)>half+.0001||d<-.0001||d>depth)return;
    if(inDividerStone(x,d))return;
    const room=rooms[d<=front?0:d>=back?1:x<0?2:3];
    return {name:'Apple Stanford Shopping Center',room:room.name,plans,id:'1',
      x,z:d-1,planAngle:Math.atan2(dz,dx),obstacles,
      orientation:'Garden Walk at top · Public rooms only · Estimated layout'};
  }};
}
