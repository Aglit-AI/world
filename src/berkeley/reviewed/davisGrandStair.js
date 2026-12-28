// CAAN 3390. West stair hall, 1 to 2 only. Visitor plans plus UC Davis Library
// shields-library-main-stairs_13-3.jpg and 20200121-shields-students-stairs.
// Landing and rise are estimates. Local x heads toward the courtyard.
import * as T from 'three';
import {bank} from './davisPlans.js';
export const upper=5.4,mid=upper/2;
export const split={bottom:19,turn:24.5,end:27.7,axis:1,half:1.9,span:7};
// Use the actual T-shaped footprint including the intermediate platform.
// The F1 passages alongside the central flight remain lobby space.
export function onGrandStair(x,z){
 const {bottom,turn,end,axis,half,span}=split;
 return x>=bottom&&x<=end&&Math.abs(z-axis)<=(x<turn?half:span);
}
// Lobby-facing curved beam visible in the library entrance and stair photos.
// Extrude above the public floor. The F2 deck and its guard remain level.
function soffit(root,ivory){
 const {span,axis}=split,profile=new T.Shape();
 profile.moveTo(-span,upper-.21);
 profile.lineTo(-span,upper-1.08);
 profile.quadraticCurveTo(0,upper+.41,span,upper-1.08);
 profile.lineTo(span,upper-.21);
 profile.closePath();
 const beam=new T.Mesh(new T.ExtrudeGeometry(profile,{depth:.88,curveSegments:32,bevelEnabled:false}),
  new T.MeshStandardMaterial({color:ivory,roughness:.84}));
 beam.rotation.y=Math.PI/2;
 beam.position.set(16.72,0,axis);
 beam.userData={componentId:'west-stair-soffit',glass:false,lightSource:false};
 beam.receiveShadow=true;
 root.add(beam);
}
// F1 and F2 west landing. The sheet shows two adjacent bays. Closed
// stainless faces follow the F2 reader photograph. No car or travel trigger.
function westLanding(put,wall,ivory,y){
 const z=bank.wall,ceil=y?9.85:upper-.22;
 const steel=0x959896,trim=0x585c5c,frame=0xb5b7b4;
 let start=y?2:17;
 const pier=end=>{
  wall(ivory,(start+end)/2,z,end-start,.24,ceil-y,y);
 };
 for(const x of bank.face){
  pier(x-.86);
  wall(ivory,x,z,1.72,.24,ceil-y-2.43,y+2.43);
  wall(trim,x,z-.075,1.72,.09,2.43,y);
  for(const side of [-1,1]){
   put(steel,x+side*.363,y+1.17,z+.014,.714,2.34,.085);
   put(frame,x+side*.79,y+1.215,z+.057,.14,2.43,.15);
  }
  put(frame,x,y+2.385,z+.057,1.48,.09,.15);
  put(trim,x,y+.006,z+.19,1.48,.012,.28);
  start=x+.86;
 }
 pier(27.8);
 // Narrow reveal between the doors. No invented button state or exit arrows.
 put(trim,bank.x,y+1.12,z+.145,.16,.36,.045);
}
export function westHall({root,put,wall,solid,ramps,ivory,oak,metal,mint}){
 if(root)soffit(root,ivory);
 const {bottom,turn,end,axis,half,span}=split;
 const iron=0x343438,tread=0x776e64,edge=0xd6cabb,glazing=0xb1d9db;
 // Preserve all the unmodeled wings and the closed storeys above the west hall.
 wall(ivory,14.8,1,26.4,90,8.1,9.85);
 for(const side of [-1,1]){
  if(side>0){
   wall(ivory,14.8,axis+side*32.5,26.4,25,4.45,upper);
   wall(ivory,15,axis+side*19.88,26,.24,4.45,upper);
  }else{
   wall(ivory,14.8,-32,26.4,24,4.45,upper);
   westLanding(put,wall,ivory,0);
   westLanding(put,wall,ivory,upper);
  }
  wall(ivory,27.85,axis+side*26,.3,38,9.85);
 }
 // Three slabs around the opening. The F1 ceiling is the soffit of F2.
 function slab(x0,x1,z0,z1){
  const x=(x0+x1)/2,z=(z0+z1)/2;
  wall(ivory,x,z,x1-x0,z1-z0,.22,upper-.22);
  put(mint,x,upper-.009,z,x1-x0,.024,z1-z0);
 }
 slab(1.6,17.6,-44,46);
 slab(17.6,28,-44,axis-span);
 slab(17.6,28,axis+span,46);
 // The west reading area sees through two bays to either side of the lantern.
 wall(ivory,1.86,axis,.32,10,4.45,upper);
 for(const side of [-1,1]){
  wall(ivory,1.86,axis+side*11.9,.32,13.8,.54,upper);
  wall(ivory,1.86,axis+side*11.9,.32,13.8,1.10,8.75);
  wall(ivory,1.86,axis+side*19.2,.32,1.6,4.45,upper);
  // Continue the opaque end pier to the boundary of the exposed F2 bay.
  if(side<0)wall(ivory,1.86,-19.3,.32,.6,4.45,upper);
  solid.push([1.53,upper,axis+side*11.7,.25,4.45,13.45]);
 }
 // Multi-storey courtyard window. Keep glass independent of the structural grid.
 wall(ivory,27.85,axis,.3,14,.65);
 wall(glazing,27.85,axis,.095,14,9.2,.65);
 for(let i=-7;i<=7;i++)put(metal,27.77,5.25,axis+i,.13,9.2,.07);
 for(let i=0;i<=9;i++)put(metal,27.76,.70+i,axis,.13,.065,14);
 for(const side of [-1,1]){
  put(ivory,27.57,4.92,axis+side*5.95,.32,9.84,.32);
  solid.push([27.57,0,axis+side*5.95,.32,9.84,.32]);
 }
 function guard(x,z,w,d,y){
  solid.push([x,y,z,w,1.08,d]);
  const n=Math.ceil(Math.max(w,d)/1.25);
  for(let i=0;i<=n;i++)put(iron,x+(w>d?w*(i/n-.5):0),y+.54,z+(d>w?d*(i/n-.5):0),.06,1.08,.06);
  for(const h of [.24,.49,.74,1.03])put(iron,x,y+h,z,w,.048,d);
 }
 guard(17.6,axis,.085,14,upper);
 for(const side of [-1,1])guard((17.6+turn)/2,axis+side*span,turn-17.6,.085,upper);
 // A broad central run meets a level platform. Both returns share the same
 // rise, with +local-z of each ramp rotated to point uphill.
 const depth=end-turn,center=turn+depth/2;
 wall(ivory,center,axis,depth,half*2,mid);
 put(tread,center,mid-.007,axis,depth,.018,half*2);
 guard(end-.13,axis,.08,half*2,mid);
 function flight(x,z,dx,dz,width,run,base){
  const count=16,step=run/count,rise=mid/count;
  const pos=(lateral,along)=>[x+dx*along+dz*lateral,z+dz*along-dx*lateral];
  const [cx,cz]=pos(0,run/2);
  ramps.push([cx,cz,width,run,base,mid,Math.atan2(dx,dz)]);
  // Center each tread on the collision incline. Both end strips are half
  // length so the first and last footfalls meet adjoining slabs at grade.
  for(let i=0;i<=count;i++){
   const from=Math.max(0,(i-.5)*step),to=Math.min(run,(i+.5)*step);
   const len=to-from,top=base+i*rise;
   const [u,v]=pos(0,(from+to)/2);
   if(top>0){
    put(ivory,u,top/2,v,dx?len:width,top,dx?width:len);
    put(tread,u,top-.024,v,dx?len:width,.05,dx?width:len);
   }
   if(i>0){
    const [a,b]=pos(0,from+.021);
    put(edge,a,top-.004,b,dx?.042:width,.01,dx?width:.042);
   }
   for(const side of [-1,1]){
    const [r,s]=pos(side*(width/2-.055),(from+to)/2);
    solid.push([r,0,s,dx?len:.09,top+1.02,dx?.09:len]);
    if(i%3===0||i===count)put(iron,r,top+.51,s,.07,1.02,.07);
   }
  }
  for(const side of [-1,1]){
   const [a,b]=pos(side*(width/2-.055),run/2);
   for(const h of [.26,.49,.72,1.02]){
    const len=Math.hypot(run,mid),angle=Math.atan2(mid,run);
    put(h===1.02?0xbfc2be:iron,a,base+mid/2+h,b,dx?len:.065,.064,dx?.065:len,0,-dz*angle,dx*angle);
   }
  }
 }
 flight(bottom,axis,1,0,half*2,turn-bottom,0);
 for(const side of [-1,1])flight(center,axis+side*half,0,side,depth,span-half,mid);
 // Bowl diffusers below separate rims and short suspension stems.
 for(const z of [-3,1,5]){
  for(const dx of [-.08,.08])put(iron,22+dx,9.56,z,.022,.58,.022);
  put(0x54493d,22,9.28,z,.84,.045,.84);
  put(0xfff1d1,22,9.26,z,.81,.48,.81);
  put(0x54493d,22,9.02,z,.11,.09,.11);
 }
}
