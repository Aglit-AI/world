// Shibuya Station, Q21083961. © OpenStreetMap contributors, ODbL.
// Node 291758776 is the signal group origin. Nodes 6219685050–53
// are lane controls, not poles. Stand offsets in east/south metres
// estimated inside ways 155807236, 212518441, 355248077/82/85.
// https://www.pakutaso.com/20231011291post-49007.html
// https://www.pakutaso.com/20240516130post-51202.html
// https://www.pakutaso.com/20260423098post-56980.html
import {handmade,preserved} from './handmade.js';
import {round} from '../../../mechanics/climb/solids.js';
import {shibuyaCrossings} from './shibuyaCrossings.js';

// Each pair follows one walk in its recorded direction. Each array
// locates a mast, its hanging panel, then an optional vehicle arm.
// For drivers use the approach tangent, not a ray from the junction.
// Keep the east stop upstream of the six metre stripe.
const corners=[
  [[13,12.83,10.4,12.1],[-16.1,-15.14,-13.1,-15.6]],
  [[-34.3,-15.3,-31.7,-14.8,[-37.8,-5.94,1,.17,-35.1,-10.9]],
   [-37.65,5.2,-35.1,5.5]],
  [[-5.1,-26.4,-4.1,-23.4,[7.44,-27.7,-.24,1,.45,-25.1]],
   [13.66,-12.1,14.33,-14.45]],
  [[21.5,12.42,18.3,11.96,[23.5,2.18,-1,-.09,21.88,7.05]],
   [23.11,-6.69,20.13,-7.08]],
  [[-29.9,8.4,-27.74,11.81,[-23.8,18.4,.46,-1,-26.38,12.07]],
   [5.14,23.8,4.88,20.9]]
];

export function stationSignals(sites,frame,k,cell){
  const [cx,cz]=frame.position(...shibuyaCrossings[0].points[1]);
  const [i,j]=k.split(',').map(Number);
  if(Math.abs((i+.5)*cell-cx)>cell/2+49||Math.abs((j+.5)*cell-cz)>cell/2+41)return;
  // Replace only inferred controls for this junction. Never remove
  // artist-owned posts or alter markings, grade or adjoining crossings.
  const controls=[[0,0]];
  for(const pair of corners)for(const row of pair)if(row[4])controls.push(row[4]);
  for(const walk of shibuyaCrossings){
    for(const point of walk.points.slice(1,-1)){
      const [a,b]=frame.position(...point);
      controls.push([a-cx,b-cz]);
    }
  }
  for(let n=sites.length-1;n>=0;n--){
    const p=sites[n];
    if((p.type!=='light'&&p.type!=='pedestrian')||preserved(p)||p.authored)continue;
    if(controls.some(([u,v])=>Math.hypot(p.junctionX-cx-u,p.junctionZ-cz-v)<6||
        Math.hypot(p.stopX-cx-u,p.stopZ-cz-v)<6))sites.splice(n,1);
  }
  for(const [index,pair] of corners.entries())for(const [end,[u,v,h,l,arm]] of pair.entries()){
    const x=cx+u,z=cz+v;
    if(Math.floor(x/cell)!==i||Math.floor(z/cell)!==j)continue;
    const [a,b]=pair[1-end].slice(2,4);
    const face=Math.atan2(a-h,b-l);
    const post={...handmade,id:'Q21083961-'+shibuyaCrossings[index].id+'-'+end,
      kind:'monument',type:arm?'light':'pedestrian',x,z,junctionX:cx,junctionZ:cz,
      crossing:true,scramble:true,ux:1,uz:0,walkHead:[cx+h,cz+l,face],
      streetStyle:{signalLayout:'horizontal',pedestrian:'figure'},draw:drawSignal};
    if(arm){
      const [sx,sz,dx,dz,headX,headZ]=arm,len=Math.hypot(dx,dz);
      Object.assign(post,{stopX:cx+sx,stopZ:cz+sz,ux:dx/len,uz:dz/len,head:[cx+headX,cz+headZ]});
    }
    sites.push(post);
  }
}

function drawSignal({x,z,walkHead,head,ux,uz},ground,{box},store,offset){
  const y=ground(x,z);
  if(!Number.isFinite(y))return;
  const iron='#333b41',rim='#596166',ink='#222a30';
  const high=head?5.28:3.74;
  box(x,y+high/2,z,.148,high,.148,0,iron);
  box(x,y+.26,z,.225,.52,.225,0,iron);
  for(const h of [.52,.61,high-.11])box(x,y+h,z,.185,.045,.185,0,rim);
  if(offset&&store)store.add(round(x+offset.x,z+offset.z,.11,y+offset.y,y+offset.y+high,'wall',{material:'metal',noGrip:true}));
  function beam(a,b,h){
    box((x+a)/2,y+h,(z+b)/2,Math.hypot(a-x,b-z)+.1,.092,.095,Math.atan2(z-b,a-x),iron);
    box(a,y+h-.145,b,.062,.32,.062,0,rim);
  }
  const [a,b,yaw]=walkHead;
  beam(a,b,3.51);
  box(a,y+2.83,b,.51,.91,.223,yaw,ink);
  box(a,y+2.83,b,.53,.047,.242,yaw,rim);
  if(!head)return;
  const [p,q]=head,angle=Math.atan2(-ux,-uz);
  beam(p,q,5.08);
  box(p,y+4.58,q,1.44,.525,.376,angle,ink);
  for(const t of [-.44,0,.44])
    box(p-uz*t-ux*.264,y+4.78,q+ux*t-uz*.264,.393,.033,.28,angle,iron);
}
