import {Matrix4,Vector3} from 'three';
import {box as solid} from '../climb/solids.js';
import {LANTERN} from '../anime/look/palette.js';
import {handmade} from './handmade.js';

// The Bund, west bank of the Huangpu. OpenFreeMap 20261227, z14
// 13720–13721/6694, © OpenStreetMap contributors, relation 2142077.
// Use the pedestrian polygon's river edge. The existing plaza owns the
// paving and grade. Rail profile, fittings and seat spacing are estimates.
const bank=[
  [31.241233,121.486312],[31.240747,121.486285],[31.240284,121.486269],
  [31.239449,121.486323],[31.238738,121.486425],[31.238082,121.486607],
  [31.237463,121.486865],[31.236766,121.487208],[31.236234,121.487503],
  [31.235376,121.488066],
  // North approach to Jinling East Road ferry. End before the turn
  // onto pier 1600337002. Keep the ticket queue and gangways clear.
  [31.234890,121.488442],[31.234770,121.488549]
];

export function installBund(data,frame,key,column){
  const points=bank.map(p=>frame.position(...p));
  // Local +X runs south along the walk. +Z points inland.
  function mount(x,z,yaw,width,id,draw){
    // Assign each fixture once, even where both vector tiles have a buffer.
    if(Math.floor(frame.ox+x/frame.span)!==column)return;
    const k=key(x,z);
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
    // The street map consumes the same footprint as the contact.
    const c=Math.cos(yaw),s=Math.sin(yaw),half=width/2,depth=draw===seat ? .31 : .23;
    const ring=[[-half,-depth],[half,-depth],[half,depth],[-half,depth]].map(
      ([u,v])=>[x+c*u+s*v,z-s*u+c*v]);
    const end=draw===rail&&id===lastPanel;
    data.cells.get(k).sites.push({...handmade,end,kind:'monument',id:'shanghai-bund-'+id,x,z,yaw,width,depth,ring,draw});
  }
  let lastPanel;
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i];
    const length=Math.hypot(a-x,b-z),yaw=Math.atan2(z-b,a-x);
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const count=Math.ceil(length/2.65),width=length/count;
    if(i===points.length-1)lastPanel=i+'-'+(count-1);
    for(let j=0;j<count;j++){
      const u=(j+.5)*width;
      mount(x+c*u+s*.72,z-s*u+c*.72,yaw,width,i+'-'+j,rail);
    }
    // The service lane pinches the walk here. Place the waiting seats
    // on the wider inland apron, away from footway 407795780.
    if(i===points.length-1){
      const [east,south]=frame.position(31.234820,121.488210);
      for(const side of [-1,1]){
        mount(east+side*c*1.9,south-side*s*1.9,yaw,2.78,'jinling-seat-'+side,seat);
      }
      break;
    }
    if(i===points.length-2)continue;
    // Keep the promenade centre and the gaps between seat groups open.
    for(let j=0;j<2;j++){
      const u=length*.5+(j-.5)*3.2;
      mount(x+c*u+s*12,z-s*u+c*12,yaw,2.78,i+'-seat-'+j,seat);
    }
  }
}

function rail({x,z,yaw,width:w,depth,end},ground,{box},store,offset){
  const y=ground(x,z),c=Math.cos(yaw),s=Math.sin(yaw);
  const metal='#435562',silver='#b7c3c5';
  function bar(u,h,width,height,depth,tone){
    box(x+c*u,y+h,z-s*u,width,height,depth,yaw,tone);
  }
  bar(0,.015,w+.025,.39,.46,'#837f78');
  bar(0,.22,w+.02,.09,.52,'#c8beb1');
  bar(0,1.13,w+.035,.085,.095,silver);
  for(const h of [.36,.98])bar(0,h,w,.055,.06,metal);
  for(let j=1;j<12;j++)bar((j/12-.5)*w,.67,.032,.61,.035,metal);
  bar(-w/2,.67,.13,.91,.14,metal);
  bar(-w/2,1.13,.16,.115,.17,silver);
  if(end){
    // Finish the exposed end inside its existing contact and map ring.
    bar(w/2-.11,.67,.20,.96,.24,metal);
    bar(w/2-.11,1.13,.22,.10,.26,silver);
    bar(w/2-.11,.86,.21,.065,.25,'#ccaa6b');
  }
  store?.add(solid(x+offset.x,z+offset.z,w/2,depth,yaw,y+offset.y-.18,y+offset.y+1.18,'wall'));
}

function seat({x,z,yaw,width:w,depth},ground,{box,parent,addBench},store,offset){
  const y=ground(x,z),c=Math.cos(yaw),s=Math.sin(yaw);
  for(const u of [-1.1,1.1]){
    box(x+c*u,y+.18,z-s*u,.25,.49,.59,yaw,'#88827c');
  }
  box(x,y+.36,z,w,.09,.59,yaw,'#494442');
  for(let j=-2;j<=2;j++){
    const v=j*.124;
    box(x+s*v,y+.436,z+c*v,w,.064,.113,yaw,j%2?'#995c3d':'#ae704b');
  }
  box(x-s*.28,y+.316,z-c*.28,w-.4,.027,.022,yaw,LANTERN);
  store?.add(solid(x+offset.x,z+offset.z,w/2,depth,yaw,y+offset.y-.07,y+offset.y+.468,'thing'));
  // The shared bench interaction faces local +Z. Face the river.
  if(addBench&&offset){
    const matrix=new Matrix4().makeRotationY(yaw+Math.PI);
    matrix.scale(new Vector3(1,.9,1)).setPosition(x,y,z);
    addBench(parent,matrix,offset);
  }
}
