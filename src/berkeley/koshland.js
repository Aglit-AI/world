import {bookSpines} from './bookSpines.js';
// https://libapps.s3.amazonaws.com/accounts/20577/images/biosplan.png (2018, high confidence:
// entry, two mezzanines, paired stairs, lift and group rooms). Restrooms outside via VLSB stairs.
// https://www.lib.berkeley.edu/sites/default/files/images/bios_vtour_atrim.jpg (undated,
// reviewed 2026, high confidence glass bridges and steel V braces, estimated sections and spacing).
// https://www.openstreetmap.org/relation/94099 (2024, building only). All interior dimensions estimated.
// All positions relative to VLSB's public north entrance. No second shell.
import * as T from 'three';
import {buildCirculation} from '../submaps/buildCirculation.js';
import {installLifts} from './libraryLifts.js';
import {atrium} from './campusVisitFit.js';
import {axis,mouth,clear,lift,ids,rise,stairs,publicPCs,carrels,stationZ,groupBays,groupFront,groupClear} from './koshlandPlan.js';
const cream=0xe4dfcf,bronze=0x504844,oak=0x965236,steel=0x657579,rail=0x3a4446;
const paper=0xf4ead3,green=0x33534d;
const tones=[0x8a3530,0xc89449,0x47787d,0x415065,0x5a6246,0xbdaf89,0x633846];
const base=atrium.storey;
export function installKoshland(group,plans,barrier,Y,seats){
 const root=new T.Group();
 root.position.set(atrium.opening,0,axis);root.rotation.y=Math.PI;
 root.name='2101 · Marian Koshland Bioscience Library';group.add(root);
 group.koshland=root;
 const batches=new Map(),pose=new T.Object3D();
 function box(x,y,z,w,h,d,color,kind='finish',turn=0,pitch=0){
  pose.position.set(x,y,z);pose.rotation.set(pitch,turn,0);pose.scale.set(w,h,d);pose.updateMatrix();
  if(!batches.has(kind))batches.set(kind,[]);
  batches.get(kind).push([pose.matrix.clone(),color]);
 }
 const stop=(x,y,z,w,h,d)=>barrier(atrium.opening-x,axis-z,w,d,0,y,y+h);
 function wall(x,y,z,w,h,d,color=cream){
  box(x,y+h/2,z,w,h,d,color);stop(x,y,z,w,h,d);
 }
 function glass(x,y,z,w,h,d){
  box(x,y+h/2,z,w,h,d,0x9ebfc0,'glass');stop(x,y,z,w,h,d);
  for(const a of [y,y+h])box(x,a,z,w+.04,.065,d+.04,steel);
 }
 function plaque(title,x,y,z,turn,w){
  const c=document.createElement('canvas');c.width=768;c.height=108;
  const pen=c.getContext('2d');pen.fillStyle='#223d39';pen.fillRect(0,0,768,108);
  pen.fillStyle='#f6dfac';pen.fillRect(8,7,752,3);pen.textAlign='center';
  pen.font='bold 48px Georgia,serif';pen.fillText(title,384,73,735);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(w,w*108/768),new T.MeshBasicMaterial({map}));
  m.name=title;m.position.set(x,y,z);m.rotation.y=turn;
  m.userData={glass:false,lightSource:false,estimated:true};root.add(m);
 }
 const studySeats=[];
 function studyChair(x,y,z,side=1){
  // The half-turn maps local -Z to gallery +Z for the near row.
  stop(x,y,z,.46,.44,.44);
  for(const dx of [-.18,.18])for(const dz of [-.17,.17])
   box(x+dx,y+.19,z+dz,.04,.38,.04,oak);
  box(x,y+.4,z,.46,.08,.44,green);
  box(x,y+.63,z+side*.19,.46,.48,.055,oak);
  studySeats.push({x:atrium.opening-x,y,z:axis-z,yaw:side>0?0:Math.PI,width:.46,height:.44});
 }
 const sheets=ids.map(id=>plans.find(f=>f.id===id));
 // The carpet above the ground floor is also the ceiling of the floor
 // below. Keep the elevator shaft clear in both render and collision.
 function carpet(x,y,z,w,d){
  box(x,y-.075,z,w,.15,d,0x71877d,'carpet');
  if(y>base+.01)stop(x,y-.15,z,w,.15,d);
 }
 const circulation=buildCirculation(sheets,{
  covered:(_,item)=>!item.koshland,wall,
  slab(x,y,z,w,d){
   // Split every slab around the shaft, including the entry level.
   if(x-w/2<=-48.49&&x+w/2>=-45.51&&z-d/2<=30.16&&z+d/2>=32.69){
    const tile=(a,b,u,v)=>{if(b-a>.001&&v-u>.001)carpet((a+b)/2,y,(u+v)/2,b-a,v-u)};
    tile(x-w/2,-48.5,z-d/2,z+d/2);tile(-45.5,x+w/2,z-d/2,z+d/2);
    tile(-48.5,-45.5,z-d/2,30.15);tile(-48.5,-45.5,32.7,z+d/2);
    return;
   }
   const stair=w===2.4&&d<.4;
   if(stair)box(x,y-.075,z,w,.15,d,0xb6ada0);
   else carpet(x,y,z,w,d);
   // Keep the tread top opaque and uninterrupted. No coplanar trim.
  }
 });
 // One sloped contact per flight. +Z in the library points toward
 // gallery -Z. Rotate the south flight so its low end is always local -Z.
 for(const m of circulation.made)if(m.dz){
  const q=barrier(atrium.opening-m.x,axis-m.z-m.dz/2,m.w,Math.abs(m.dz),
    m.dz>0?Math.PI:0,m.y-.15,m.y);
  q.tilt=m.h;q.thick=.15;q.stair=true;
 }
 // Clear 3.6 m through the atrium wall, then two open lanes around
 // the fossil case. The transparent returns have no opaque infill.
 for(const s of [-1,1]){
  // Keep the original collision run. The first .20 m of its visible
  // return is already the oak jamb and adjacent Wallace plaster.
  stop((mouth-22)/2,base,axis+s*3,22+mouth,3.58,.14);
  box((mouth-.2-22)/2,base+1.79,axis+s*3,22+mouth-.2,3.58,.14,cream);
  stop(mouth-.1,base,axis+s*2.4,.2,3.5,1.2);
  box(mouth-.1,base+1.81,axis+s*2.4,.2,3.62,1.2,oak);
  wall(-22,base,axis+s*13.49,.18,3.65,20.98);
  wall(-36,base,axis+s*18.95,.18,3.65,10);
  wall(-29,base,axis+s*23.95,14,3.65,.18);
  wall(-49.5,base,axis+s*13.95,27,10.1,.18);
  glass(-21.98,base+.03,axis+s*2.54,.045,2.7,.88);
  for(const d of [2.08,2.98])box(-22,base+1.39,axis+s*d,.13,2.78,.08,steel);
  wall(-21.98,base,axis+s*.42,.15,2.75,.84,steel);
 }
 wall(-63,base,axis,.18,10.1,27.9);
 // Flush with the top of the returns. Preserve the 2.76 m clear head.
 box(mouth-.08,base+3.19,axis,.24,.86,clear,oak);
 plaque('2101   •   MARIAN KOSHLAND BIOSCIENCE LIBRARY',mouth+.055,base+3.06,axis,Math.PI/2,4.3);
 plaque('WALLACE ATRIUM   •   EXIT',mouth-.22,base+3.06,axis,-Math.PI/2,2.95);
 box((mouth-.2-22)/2,base+3.54,axis,22+mouth-.2,.16,6,cream);
 box(-29,base+3.6,axis,14,.16,48,cream);
 box(-40.5,base+3.6,axis,9,.16,27.9,cream);
 // The single-height stacks stop at the tall study court.
 wall(-45,base+3.6,axis,.16,6.5,27.9);
 for(const z of [23.95,28.95,33.95,38.95,43.95]){
  box(-50.45,base+9.88,z,3.1,.09,.23,0xffedca,'strip');
  box(-50.45,base+9.96,z,3.18,.07,.31,steel);
 }
 box(-54,base+10.1,axis,18,.18,27.9,cream);
 for(const x of [-19,-24,-29,-34,-39,-44]){
  for(let k=-5;k<=5;k++){
   const z=axis+4*k;
   if(Math.abs(k)>(x===-19?0:x< -36?3:5))continue;
   box(x,base+3.37,z,3.45,.06,.24,0xfff1c9,'strip');
   box(x,base+3.44,z,3.56,.075,.33,steel);
  }
 }
 for(let i=0;i<3;i++){
  const y=base+i*rise;
  for(const z of [23.95,28.95,33.95,38.95,43.95])
   box(-58,y+3.11,z,6,.06,.24,0xfff5dc,'strip');
  for(const z of [21,28.4,39.5,46.9]){
   wall(-54.36,y,z,.33,rise,.33,cream);
   if(!i&&(z<25||z>43))for(let n=0;n<3;n++)shelf(-59.1,y,z+(z>34?-1:1)*n*1.64,4.6,1.83);
  }
  if(i)for(let n=0;n<8;n++)shelf(-59.1,y,28.1+n*1.67,5.6,1.83);
  if(i===1){
   for(const z of [25.5,42.4])wall(-59.15,y,z,7.7,rise,.12);
   wall(-60.4,y,22.75,.12,rise,5.5);
   // Two four-place rooms. The only access is through the clear centre
   // of each glazed front, never through the common partition.
   const head=rise-.15;
   wall((-63+groupFront)/2,y,45.15,groupFront+63,head,.12);
   for(const z of groupBays){
    const edge=groupClear/2,depth=1.315-edge;
    for(const side of [-1,1]){
     const v=z+side*(edge+depth/2);
     wall(groupFront,y,v,.12,.67,depth,oak);
     glass(groupFront,y+.71,v,.05,1.64,depth);
     box(groupFront,y+1.51,z+side*(edge+.035),.13,1.7,.065,steel);
    }
    wall(groupFront,y+2.4,z,.12,head-2.4,2.63);
    plaque('GROUP STUDY',groupFront+.076,y+2.7,z,Math.PI/2,1.52);
    box(-62.88,y+1.5,z,.04,1.04,1.94,paper);
    stop(-61.36,y,z,1.84,.76,.84);
    box(-61.36,y+.725,z,1.84,.07,.84,oak);
    for(const s of [-1,1]){
     box(-61.36+s*.77,y+.345,z,.06,.69,.69,steel);
     for(const side of [-1,1])studyChair(-61.36+s*.48,y,z+side*.8,side);
    }
   }
   for(const [x,z] of [[-57.42,22.75],[-56.76,45.2]]){
    wall(x,y,z,2.8,.74,.96,oak);
    for(const sign of [-1,1])studyChair(x+sign*.8,y,z+.85);
   }
  }
  if(i){
   for(const z of [28.775,39.175]){
    glass(-50.06,y+.04,z,.05,1.01,2.68);
    // Stay on the atrium face of the guard, clear of stair and lift openings.
    box(-50.01,y-.105,z,.13,.21,2.68,steel);
    box(-49.97,y+rise/2-.09,z,.09,rise,.09,rail);
    for(const side of [-1,1]){
     box(-50.06,y+.53,z+side*1.27,.06,1.06,.06,steel);
     box(-49.93,y+.64,z+side*.64,.035,.035,Math.hypot(1.28,1.48),steel,'finish',0,-side*Math.atan2(1.48,1.28));
    }
   }
   // Cross the open atrium to the lift, with a return at its far end.
   glass(-45.54,y+.03,35.28,.05,1.02,5.14);
   for(const z of [30.15,37.85])glass(-47.75,y+.03,z,4.5,1.02,.045);
   for(const z of [20.9,47])glass(-50.06,y+.03,z,.045,1.01,1.8);
   plaque(i===1?'LOWER MEZZANINE   •   RC601 – SB196':'UPPER MEZZANINE   •   SB197 – Z',-62.87,y+2.08,axis,Math.PI/2,4.4);
  }
  for(const [,a,b] of stairs){
   const dz=b-a;
   for(const x of [-52.74,-50.26]){
    if(i===2){glass(x,y+.03,(a+b)/2,.05,1.04,Math.abs(dz));continue}
    // Side guards stay outside the 2.4m clear flight. Keep both ends open.
    // Match the sloping handrail and lower stringer. A full-storey
    // rectangle leaves an invisible wall above the lower landing.
    const guard=barrier(atrium.opening-x,axis-(a+b)/2,.08,Math.abs(dz),
      dz>0?Math.PI:0,y-.23,y+1.04);
    guard.tilt=rise;guard.thick=1.27;
    // Continuous stringers bear under the 20 treads and meet the landing edges.
    const pitch=-Math.atan(rise/dz),length=Math.hypot(rise,dz),mid=(a+b)/2;
    box(x,y+rise/2-.115,mid,.19,.23,length,steel,'finish',0,pitch);
    box(x,y+rise/2+1,mid,.08,.075,length,oak,'finish',0,pitch);
    for(let step=0;step<=10;step++){
     const t=step/10;
     box(x,y+t*rise+.48,a+dz*t,.041,1.08,.041,rail);
    }
   }
   if(i===0)wall(-51.5,y,b,2.4,2.94,.07,steel);
   if(i===2)glass(-51.5,y+.03,a,2.4,1.02,.05);
   if(i<2)plaque(i?'STAIRS   •   UPPER MEZZANINE':'STAIRS   •   LOWER MEZZANINE',-51.5,y+2.84,a,Math.sign(a-b)>0?0:Math.PI,2.2);
  }
 }
 // Central display on the lobby carpet. Hand-shaped, stylized specimens.
 wall(-19,base,axis,1.14,.89,1.16,oak);
 for(const s of [-1,1])glass(-19,base+.89,axis+s*.6,1.2,.71,.017);
 function skull(x,y,z,k){
  const bone=0xa48d6c;
  const shape=(kind,a,b,c,w,h,d,tilt=0,color=bone)=>{
   box(x+k*a,y+k*b,z+k*c,w*k,h*k,d*k,color,kind);
   batches.get(kind).at(-1)[0].compose(pose.position,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),tilt),pose.scale);
  };
  shape('bone',0,0,0,.85,.53,.55,-.25);
  shape('bone',-.27,.17,0,.2,.78,1.03,.5);
  shape('bone',.38,-.144,0,.45,.25,.34,-.4);
  for(const side of [-1,1]){
   shape('bone',.08,.05,side*.246,.12,.107,.09,0,0x40382d);
   shape('horn',.32,.32,side*.18,.14,.67,.14,-.92);
  }
  shape('horn',.43,.045,0,.11,.23,.12,-.42);
 }
 skull(-19.16,base+1.25,axis,.95);skull(-18.65,base+1.04,axis,.4);
 plaque('TRICERATOPS',-18.41,base+.71,axis,Math.PI/2,1.01);
 // Marble counter with a curved copper fascia and two service stations.
 function desk(x,z,r,title){
  stop(x+.4,base,z,1.7,1.08,r*1.93);
  for(let i=-7;i<=7;i++){
   const a=i*.19;
   for(const [h,depth,t,col] of [[.49,.61,.98,0x8b8076],[1.01,.78,.08,paper],[2.69,.43,.24,0xaf5e32]]){
    box(x+Math.cos(a)*r*.64,base+h,z+Math.sin(a)*r,depth,t,r*.242,col,'finish',-.7*a);
   }
  }
  for(const s of [-1,1]){
   box(x-.12,base+1.36,z+s*r*.84,.17,2.72,.17,steel);
   monitor(x+.66,base+1.04,z+s*r*.42);
  }
  plaque(title,x+r*.64+.232,base+2.68,z,Math.PI/2,r*1.34);
 }
 function monitor(x,y,z,dir=1){
  box(x,y+.19,z,.11,.36,.09,steel);
  box(x,y+.4,z,.076,.39,.64,rail);
  box(x+dir*.043,y+.4,z,.015,.338,.58,0x689da8);
  box(x+dir*.24,y+.016,z,.16,.026,.45,rail);
 }
 desk(-27,axis,2.43,'CIRCULATION   &   RESERVES');
 desk(-27,40.6,1.41,'REFERENCE');
 function shelf(x,y,z,w,h){
  wall(x,y,z,w,h,.48,0x564635);
  for(let row=0;row<5;row++){
   const q=y+h*row/5;
   box(x,q+.036,z,w+.045,.072,.58,cream);
   for(let j=0;j<14;j++){
    const col=tones[(j*3+row+Math.floor(Math.abs(z)))%tones.length];
    const ht=h/5-.09-(j+row)%3*.018;
    box(x+w*((j+.5)/14-.5),q+.071+ht/2,z,w/14-.009,ht,.517,col,'books');
   }
  }
  box(x,y+h,z,w+.045,.07,.58,cream);
 }
 for(const side of [-1,1]){
  for(let i=0;i<5;i++)shelf(-32,base,axis+side*(3.6+i*1.61),5.3,1.85);
  for(let i=0;i<5;i++)shelf(-41.25,base,axis+side*(5.98+i*1.65),6.7,2.08);
  for(const z of [axis+side*6.6,axis+side*11.64])wall(-36,base,z,.45,3.6,.45);
  const z=axis+side*8.45;
  wall(-48.52,base,z,1,.76,1.33,oak);monitor(-48.62,base+.76,z);
 }
 function table(x,z,pcs=false){
  stop(x,base,z,1.28,.78,4.44);
  box(x,base+.749,z,1.28,.066,4.4,paper);
  for(const dz of [-1.76,1.76])box(x,base+.36,z+dz,.62,.72,.12,steel);
  if(!pcs){
   for(const a of [-1.59,1.59])box(x,base+1.01,z+a,.046,.52,.046,steel);
   box(x,base+1.26,z,.16,.08,3.66,steel);
   box(x,base+1.212,z,.13,.027,3.58,0xffedc7,'strip');
  }
  for(const dz of [-1.5,0,1.5]){
   if(pcs)monitor(x,base+.785,z+dz);
   for(const side of pcs?[1]:[-1,1]){
    const a=x+side*.94;
    const height=.44,width=.49;
    wall(a,base,z+dz,.48,height,width,oak);
    // The library child is turned 180 degrees. Register in gallery space
    // just like stop(), facing the tabletop rather than the chair back.
    seats.push({x:atrium.opening-a,y:base,z:axis-(z+dz),yaw:side*Math.PI/2,width,height});
    box(a+side*.21,base+.66,z+dz,.055,.51,.49,oak);
   }
  }
 }
 // Device faces and chair records use opposite signs because this child
 // rotates through pi before registering seats in gallery space.
 function stationRow(row,dir){
  const {x,z,count,pitch}=row,run=count*pitch;
  stop(x,base,z,.76,.76,run);
  box(x,base+.725,z,.76,.07,run,paper);
  for(let i=0;i<=count;i++){
   const v=z+(i-count/2)*pitch;
   box(x,base+.345,v,.68,.69,.052,oak);
   if(row===carrels)wall(x,base+.76,v,.74,.55,.045,oak);
   if(i===count)break;
   const a=x+dir*.8,b=stationZ(row,i);
   if(row===publicPCs)monitor(x,base+.76,b,dir);
   else{
    box(x-.32,base+1.05,b,.06,.58,pitch-.05,oak);
    box(x-.21,base+1.34,b,.28,.05,pitch-.05,oak);
    box(x-.16,base+1.30,b,.1,.025,1.12,0xffedc7,'strip');
   }
   stop(a,base,b,.44,.44,.46);
   box(a,base+.19,b,.25,.38,.29,steel);
   box(a,base+.4,b,.44,.08,.46,green);
   box(a+dir*.19,base+.66,b,.055,.46,.46,oak);
   seats.push({x:atrium.opening-a,y:base,z:axis-b,yaw:dir*Math.PI/2,width:.46,height:.44});
  }
 }
 stationRow(publicPCs,-1);
 stationRow(carrels,1);
 table(-31.7,50.55,true);table(-27.8,50.55,true);
 // Close-set compact units with a crank and two runners per carriage.
 for(const z of [26.8,27.47,28.14,28.81]){
  shelf(-59.1,base,z,4.6,2.07);
  box(-56.77,base+1.06,z,.09,2.12,.56,cream);
  box(-56.66,base+1.21,z,.13,.31,.045,steel);
  box(-56.57,base+1.34,z,.12,.045,.063,rail);
 }
 for(const x of [-60.88,-57.3])box(x,base+.006,27.8,.061,.012,3.4,steel);
 plaque('COMPACT SHELVING',-56.7,base+1.81,27.47,Math.PI/2,.53);
 table(-59,axis);table(-55.95,axis);
 plaque('RESEARCH COMPUTERS',-35.87,base+2.15,50.55,Math.PI/2,3.84);
 for(const z of [55,56.7])shelf(-26,base,z,4.32,1.42);
 // Public side of the training room and the print station. Offices and
 // collection processing areas are excluded from the visitor route.
 wall(-27.3,base,25.3,.15,3.5,10.6);wall(-24.65,base,20,5.3,3.5,.14);
 glass(-23.5,base,30.6,3,2.75,.05);
 plaque('LIBRARY TRAINING ROOM',-23.5,base+2.83,30.6,0,2.85);
 table(-25.5,24.5,true);
 for(const s of [-1,1]){
  wall(-41,base,axis+s*3.08,6,3.5,.15);
  wall(-42.8,base,axis+s*1.36,.89,1.14,1.34,steel);
  box(-42.75,base+1.19,axis+s*1.36,.98,.12,1.36,paper);
  box(-42.32,base+.82,axis+s*1.36,.11,.17,.84,rail);
  // Public print room. Retain the central approach to both copiers.
  const bench=axis+s*2.54;
  stop(-39.68,base,bench,1.9,.76,.82);
  box(-39.68,base+.72,bench,1.9,.08,.82,oak);
  for(const side of [-1,1]){
   box(-39.68+.83*side,base+.34,bench,.07,.68,.7,steel);
   box(-39.68+.46*side,base+.83,bench,.71,.14,.54,rail);
   box(-39.68+.46*side,base+.92,bench,.68,.04,.52,paper);
   box(-39.68+.46*side,base+.85,bench-s*.275,.23,.065,.02,0x61838a);
  }
 }
 wall(-44,base,axis,.16,3.5,6.16);
 plaque('PRINT   &   SCAN',-43.9,base+2.38,axis,Math.PI/2,2.83);
 const lifts=installLifts({T,root,wall,box,zone:()=>{},plaque,base:Y,plans:sheets,
  liftBanks:[{id:lift.id,name:'Koshland',levels:ids,dir:1,xs:[lift.x],z:lift.z,labels:{2:'Entry',LM:'Lower',UM:'Upper'}}]});
 lifts.bind((x,z)=>stop(x,base,z,1.57,2.56,.12));
 // https://guides.lib.berkeley.edu/Bioscience-Tour (reviewed 2026): three
 // group areas by new journals, one with a media screen. The 2018 plan also
 // locates study space at both upper stair ends. High confidence in zones,
 // low in individual table positions, seat counts and dimensions (estimated).
 function studyTable(x,y,z,media=false,shared=false){
  const width=shared?1.92:2.36;
  stop(x,y,z,width,.75,.88);
  box(x,y+.715,z,width,.07,.88,oak);
  for(const side of [-1,1]){
   box(x+side*(width/2-.16),y+.34,z,.075,.68,.74,steel);
   studyChair(x+side*.5,y,z+.86);
   if(shared)studyChair(x+side*.5,y,z-.86,-1);
  }
  if(media)monitor(x-.79,y+.75,z);
 }
 // Stay west of the landing pillars and outside both 2.4 m stair mouths.
 for(const z of [22.5,44.75])studyTable(-56.85,base+2*rise,z);
 for(const x of [-33.96,-30.45])studyTable(x,base,55.36,x< -33,true);
 studyTable(-24.06,base,51.24,false,true);
 seats.push(...studySeats);
 finish(root,batches);
 return {circulation,lifts,
  contains:(x,z)=>x<=mouth+.08&&((x>=-22&&Math.abs(z-axis)<=3.08)||
    (x>=-36&&x<=-22&&z>=10&&z<=58)||(x>=-63&&x<=-36&&z>=20&&z<=47.9)),
  // Keep the origin sheet during motion, even as a direct Entry → Upper
  // trip passes the lower mezzanine. The lift releases it at arrival.
  floor:(y,x,z)=>lifts.ridingFrom?.(x,z)??sheets[Math.max(0,Math.min(2,Math.round((y-base)/rise)))],
  supported(x,z,y){
   // The gradient stencil can straddle a glass rail, stairwell or lift
   // gate. Require real support at the feet, never the fallback datum.
   const car=lifts.surface(x,z,undefined,y);
   if(car==null&&x> -48.5&&x< -45.5&&z>30.15&&z<32.7)return false;
   const h=car??circulation.surface(x,z,y);
   return Number.isFinite(h)&&Math.abs(h-y)<=.45;
  },
  surface(x,z,y){
   const feet=Number.isFinite(y)?y:base;
   return lifts.surface(x,z,undefined,feet)??circulation.surface(x,z,feet)??base;
  }
 };
}
// Two tiled finishes, repeated in metres. The two inexpensive light fields
// sample the strip centers in room space, independent of outdoor exposure.
function finish(root,batches){
 for(const [kind,items] of batches){
  const glass=kind==='glass',lit=kind==='strip';
  const mat=new T.MeshStandardMaterial({transparent:glass,opacity:glass?.24:1,
   depthWrite:!glass,roughness:glass?.14:.84,emissive:lit?0xffedb4:0x000000});
  if(kind==='finish'||kind==='carpet'){
   const c=document.createElement('canvas');c.width=c.height=128;
   const pen=c.getContext('2d');pen.fillStyle='#f6f4ef';pen.fillRect(0,0,128,128);
   for(let j=0;j<1800;j++){
    pen.fillStyle=j%3?'#dedcd4':'#c9c7bf';
    pen.fillRect((j*37+j*j*3)%127,(j*29+j*j*7)%128,kind==='finish'?4:1,1);
   }
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
   map.wrapS=map.wrapT=T.RepeatWrapping;mat.map=map;
  }
  if(!glass&&!lit){
   mat.customProgramCacheKey=()=> 'koshland-light-2/'+kind;
   mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 bioP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      bioP=(instanceMatrix*vec4(position,1.)).xyz;
      #ifdef USE_MAP
       vMapUv=(abs(normal.y)>.5?bioP.xz:abs(normal.x)>.5?bioP.zy:bioP.xy)*1.4;
      #endif`);
    s.fragmentShader='varying vec3 bioP;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      vec3 pBio=bioP-vec3(0.,4.55,33.95);
      float xx=clamp(floor((-pBio.x-16.5)/5.),0.,5.);
      float side=xx<.5?0.:(xx>3.5?3.:5.);
      vec3 toLight=vec3(-19.-5.*xx,3.37,4.*clamp(floor(pBio.z/4.+.5),-side,side))-pBio;
      toLight.x-=clamp(toLight.x,-1.72,1.72);
      vec3 rearLight=vec3(-58.,3.11+3.38*clamp(floor((pBio.y+.05)/3.38),0.,2.),5.*clamp(floor(pBio.z/5.+.5),-2.,2.))-pBio;
      rearLight.x-=clamp(rearLight.x,-3.,3.);
      float luxBio=smoothstep(0.,.45,toLight.y)/(1.+.22*dot(toLight,toLight))
       +smoothstep(0.,.45,rearLight.y)/(1.+.22*dot(rearLight,rearLight));
      vec3 upperRay=vec3(-50.45,9.88,5.*clamp(floor(pBio.z/5.+.5),-2.,2.))-pBio;
      upperRay.x-=clamp(upperRay.x,-1.55,1.55);
      luxBio+=smoothstep(0.,.45,upperRay.y)/(1.+.19*dot(upperRay,upperRay));
      vec3 taskRay=vec3(pBio.x< -57.475?-59.:-55.95,1.212,clamp(pBio.z,-1.79,1.79))-pBio;
      luxBio+=.68*smoothstep(0.,.3,taskRay.y)/(1.+3.*dot(taskRay,taskRay));
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.88,.69)*luxBio;`);
   };
  }
  if(kind==='books')bookSpines(mat);
  const geometry=kind==='bone'?new T.SphereGeometry(.5,12,9):
   kind==='horn'?new T.ConeGeometry(.5,1,10):new T.BoxGeometry();
  const mesh=new T.InstancedMesh(geometry,mat,items.length);
  items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))});
  mesh.name='Koshland · '+kind;
  mesh.userData={glass,lightSource:lit,estimated:true,detailTier:1,component:'koshland/'+kind,revision:16};
  root.add(mesh);
 }
}
