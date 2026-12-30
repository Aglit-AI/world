// UC Davis CAAN 3390. Estimated west wing from the visitor plan, not survey data.
// https://library.ucdavis.edu/floor-map-shields/  •  https://campusmap.ucdavis.edu/
import * as T from 'three';
import {G,on} from '../../../../core.js';
import {bindVisitSlab} from '../terrain.js';
import {addBench} from '../../benches.js';
import {box} from '../../../../mechanics/climb/solids.js';
import {westHall,upper,mid,split,onGrandStair} from './davisGrandStair.js';
import {furnishings} from './davisFurnishings.js';
import {bank,westPlans} from './davisPlans.js';
import {t} from '../../../../i18n.js';
// West track behind recessed pier returns. Keep the street face at -.14.
const track=.48;
// UC Davis visitor sheets in davisPlans. Door spacing from the existing
// microform landing and repeated east bays on LL–4. Section is inferred.
const liftState=new WeakMap()
let activeShaft
const banks=[
 {id:'west-lift',xs:bank.face,z:bank.wall,d:1},
 {id:'east-lift',xs:[96.6,99.4,102.2],z:14.4,d:-1}
]
for(const b of banks){
 b.pitch=b.xs[1]-b.xs[0]
 const back=b.z-b.d*2.65
 b.cut=[b.xs[0]-b.pitch/2,b.xs.at(-1)+b.pitch/2,Math.min(b.z,back),Math.max(b.z,back)]
}
function subtract([a,b,l,r],[u,v,m,z]){
 if(b<=u||a>=v||l>=z||r<=m)return [[a,b,l,r]]
 const i=Math.max(a,u),j=Math.min(b,v)
 return [[a,i,l,r],[j,b,l,r],[i,j,l,m],[i,j,z,r]].filter(([x,X,t,T])=>X-x>1e-6&&T-t>1e-6)
}
const floorPieces=q=>banks.reduce((rows,b)=>rows.flatMap(r=>subtract(r,b.cut)),[q])
let supportOrigin;
// West approach, metres relative to the entrance. The 1 m terrain profiles
// constrain the band of the rise, not individual nosings. Keep the host .6 datum.
const apron=-22.6,foot=-17,crest=-14.6,rise=.45,run=crest-foot;
const approachSlope=(.6-rise)/(foot-apron);
const yaw=.222,c=Math.cos(yaw),s=Math.sin(yaw);
const local=(x,z)=>[x*c-z*s,x*s+z*c];
export default {yaw};
export function covers(b,cx,cz){
 const [x,z]=local(b.x-cx,b.z-cz);
 if(x<0||x>126||Math.abs(z)>48||!b.rim?.[0]?.length)return false;
 return b.rim[0].every(([a,d])=>{
   const [u,v]=local(a-cx,d-cz);
   return u>=-9&&u<=133&&Math.abs(v)<56;
 });
}
export function sculpt(plan,coarse){
 const root=new T.Group(),parts=new Map(),solid=[],ramps=[];
 root.rotation.y=yaw;
 const plans=westPlans(t),first=plans[0],second=plans.find(f=>f.id==='2');
 const grand=first.features.find(f=>f.id==='central-stair');
 const landings=second.features.filter(f=>f.id==='central-stair'||f.id==='central-return-south');
 // Localize the matching server revision with the same labels as the offline map.
 const localizePlan=row=>plans.find(f=>f.id===row.id&&f.revision===row.revision)??row;
 const stone=0xc9b9aa,band=0xa8988c,metal=0x416564,glass=0x426274,oak=0xaa693b,
 ivory=0xf5edda,slate=0x273843,mint=0xa2b9a6;
 function put(color,x,y,z,w,h,d,a=0,rx=0,rz=0){
  if(!parts.has(color))parts.set(color,[]);
  parts.get(color).push([x,y,z,w,h,d,a,rx,rz]);
 }
 function wall(color,x,z,w,d,h=5.4,y=0){
  put(color,x,y+h/2,z,w,h,d);
  solid.push([x,y,z,w,h,d]);
 }
 // Quad elevation. Recessed threshold, curved lantern and continuous concrete fins.
 // Retain the sculpted T stair, keep its real slab holes and the curved
 // court glazing. Replace only the former rectangular filler volumes.
 westHall({root,put(color,x,y,z,w,h,d,...rest){
  // Replace only the fixed landing trim and the unsplit north return skin.
  if(Math.abs(z-bank.wall)<.23&&[0x959896,0x585c5c,0xb5b7b4].includes(color))return
  if(color===mint&&d===38&&z===-25)return
  put(color,x,y,z,w,h,d,...rest)
 },wall(color,x,z,w,d,h,y){
  if(z===bank.wall||z===bank.wall-.075)return
  if(z===-25&&d===38&&h===.22){
   for(const [a,b,l,r] of floorPieces([split.deck,28,-44,-6]))plate(a,b,l,r,upper,mint)
   return
  }
  if(x===14.8&&w===26.4||x===27.85&&h===9.85||x===15&&z===20.88)return
  wall(color,x,z,w,d,h,y)
 },solid,ramps,ivory,oak,metal,mint});
 plateWestCap();
 function plateWestCap(){put(band,14.8,17.75,1,27,.44,90.5);solid.push([14.8,17.53,1,27,.44,90.5,0,'roof'])}
 for(const side of [-1,1]){
  // Split the podium around the vision lights. One continuous contact behind the mullions.
  solid.push([2,0,side*25+1,.6,5.4,40]);
  put(stone,2,.42,side*25+1,.6,.84,40);
  put(stone,2,4.88,side*25+1,.6,1.04,40);
  wall(stone,14.75,1+side*44.8,26.5,.4);
  wall(stone,-.05,1+side*4,.18,3,4.1);
  wall(stone,.1,1+side*4,.48,3,1.9,4.1);
  wall(stone,1,1+side*5.3,2,.42,6);
  for(let i=0;i<6;i++){
   const z=1+side*(8.35+i*6.6);
   for(const y of [2.6,7,11.4,15.4]){
    const clear=true;
    put(clear?0xa4c9ca:glass,1.51,y,z,.24,y===2.6?3.54:y>14?2.15:3.5,clear?6.29:6.15);
    for(let k=-2;k<=2;k++)put(metal,1.33,y,z+k*1.17,.15,3.5,.09);
    for(const k of [-1.35,.87])put(metal,1.23,y+k,z,.45,.15,6.2);
   }
   put(stone,1.18,8.8,z+side*3.13,1.03,18,.65);
  }
  put(metal,-.09,2.25,1+side*2.37,.26,4.5,.22);
  const lampZ=1+side*3.75;
  put(0x344f50,-.21,2.7,lampZ,.2,2.1,1.23);
  put(0xffe3a2,-.33,2.7,lampZ,.14,1.85,.93);
  put(metal,-.41,2.7,lampZ,.04,1.94,.052);
  for(const offset of [-.35,.35])put(metal,-.41,2.7+offset,lampZ,.04,.048,.94);
 }
 // West lantern. The block panels bow out beyond the narrower recessed
 // clerestory. Both stop outside the upper shell, leaving real reveal depth.
 put(ivory,.94,5.31,1,1.42,.26,10.2);
 for(const side of [-1,1]){
  put(metal,.68,16.02,1+side*4.47,1.9,2.44,.78);
  put(stone,.68,17.8,1+side*4.5,1.94,1.24,.82);
  put(stone,.38,12.21,1+side*5.17,2.54,12.42,.82);
  put(metal,-.13,10.27,1+side*4.69,1.46,9.46,.32);
 }
 put(stone,1.23,17.8,1,1.22,1.24,8.42);
 for(let k=-7;k<=7;k++){
  const a=k*.085,cos=Math.cos(a),sin=Math.sin(a);
  function arc(color,r,y,w,h,d){
   put(color,5.8-r*cos,y,1+r*sin,w,h,d,a);
  }
  arc(0xadd2d2,6.92,16.01,.115,2.38,.59);
  if(k%2===0)arc(metal,7.03,16.01,.26,2.42,.11);
  arc(metal,7.34,14.78,1.54,.28,.69);
  arc(stone,6.36,17.8,1.96,1.24,.65);
  arc(0x92aea9,7.9,10.2,.23,9,.674);
  arc(k===0?metal:0x759591,8.03,10.2,.07,9,k===0?.19:.036);
  for(let j=0;j<=18;j++)arc(j%9?0x759591:metal,8.04,5.7+j*.5,.09,j%9?.03:.16,.69);
  arc(metal,7.35,5.54,1.55,.4,.69);
 }
 // Fixed transom above the swept opening. Its lower edge clears both leaves.
 put(0x9bbfc5,-.24,4.255,1,.11,.31,4.6);
 solid.push([-.24,4.1,1,.11,.31,4.6]);
 for(const dz of [-1.15,0,1.15])put(metal,-.24,4.255,1+dz,.13,.31,.065);
 put(metal,.13,4.14,1,.9,.08,4.6);
 put(metal,0,4.98,1,.6,1.14,6);
 const label=document.createElement('canvas');label.width=1024;label.height=128;
 const ink=label.getContext('2d');ink.fillStyle='#284443';ink.fillRect(0,0,1024,128);
 ink.fillStyle='#ffedbc';ink.font='61px Georgia';ink.textAlign='center';ink.fillText('PETER J. SHIELDS LIBRARY',512,86);
 const map=new T.CanvasTexture(label);map.colorSpace=T.SRGBColorSpace;
 const sign=new T.Mesh(new T.PlaneGeometry(5.9,.84),new T.MeshBasicMaterial({map}));
 sign.userData={componentId:'west-sign',glass:false,lightSource:false};
 sign.rotation.y=-Math.PI/2;sign.position.set(-.32,4.97,1);root.add(sign);
 const leaves=[];
 for(const side of [-1,1]){
  const door=new T.Mesh(new T.BoxGeometry(.12,4.1,2.3),new T.MeshStandardMaterial({color:0x85acaf,transparent:true,opacity:.38}));
  door.userData.glazing={id:side<0?'west-n':'west-s',kind:'clear',transmission:.62,collision:'moving'};
  door.userData.componentId=door.userData.glazing.id;
  door.userData.glass=true;
  door.userData.lightSource=false;
  const frame=new T.MeshStandardMaterial({color:metal,roughness:.34,metalness:.42});
  for(const edge of [-1,1]){
   const stile=new T.Mesh(new T.BoxGeometry(.12,4.1,.068),frame);
   stile.position.z=edge*1.115;
   stile.userData={componentId:door.userData.componentId+'-stile-'+(edge<0?'n':'s'),glass:false,lightSource:false};
   door.add(stile);
  }
  for(const [id,y,h] of [['shoe',-1.97,.16],['bar',-.82,.075],['head',2,.10]]){
   const rail=new T.Mesh(new T.BoxGeometry(.124,h,2.16),frame);
   rail.position.y=y;
   rail.userData={componentId:door.userData.componentId+'-'+id,glass:false,lightSource:false};
   door.add(rail);
  }
  door.material.roughness=.16;
  door.material.depthWrite=false;
  door.position.set(track,2.05,1+side*1.15);root.add(door);leaves.push(door);
 }
 // One short-range contribution for the pair. No shadows or per-bulb lights.
 const spill=new T.PointLight(0xffe3a2,0,7,2);
 spill.position.set(-1.12,2.7,1);
 spill.userData={componentId:'west-entry-spill',group:'west-entry',glass:false,lightSource:false};
 // Shared downward pool under the three F1 bowls, away from the upper deck.
 const wash=new T.SpotLight(0xfff1d1,0,9,1.09,.74,2);
 wash.position.set(10,3.92,1);
 wash.target.position.set(10,0,1);
 wash.userData={componentId:'west-hall-wash',group:'west-entry-hall',glass:false,lightSource:false};
 root.add(spill,wash,wash.target);
 // Terrain updates can rebuild contacts just after animateHall moved the leaves.
 // Keep the broad phase indexed at rest and immediately restore the actual pose.
 let syncDoor;
 const leafRows=leaves.map(door=>[track,0,door.position.z,.12,4.1,2.3])
 const pending=[true,true]
 leaves.forEach(leaf=>{leaf.visible=false})
 root.userData.pendingLeaves=pending
 root.userData.bindDoorContacts=sync=>{
  syncDoor=sync;
  leaves.forEach((door,i)=>sync?.(i,door.position.z,pending[i]));
 };
 let diffuser,pendant,panels;
 root.userData.animateHall=(x,z,night=0)=>{
  // Estimated response to World dusk. Shared falloff across the threshold.
  const dusk=Math.min(1,Math.max(0,Number(night)||0));
  const [u,v]=local(x-root.position.x,z-root.position.z);
  root.userData.library?.tick?.()
  const nearby=Math.min(1,Math.max(0,(40-Math.hypot(u,v-1))/16));
  if(pendant)pendant.emissiveIntensity=.32+.64*dusk;
  if(panels)panels.emissiveIntensity=.24+.52*dusk;
  if(diffuser)diffuser.emissiveIntensity=1.25*dusk;
  spill.intensity=12*dusk*nearby;
  wash.intensity=(4+17*dusk)*nearby;
  const feet=(G.player?.pos?.y??Infinity)-(supportOrigin?.y??0)-root.position.y
  const occupied=feet<4.1&&feet+(G.player?.shape?.h??1.85)>0
  const open=occupied&&feet>=-.35&&feet<=.6?Math.max(0,Math.min(1,(6-Math.hypot(u,v-1))/3)):0
  const radius=(G.player?.shape?.r??.4)+.025
  const unsafe=(a,b=a)=>occupied&&Math.hypot(Math.max(0,Math.abs(u-track)-.08),
   Math.max(0,Math.min(a,b)-1.17-v,v-Math.max(a,b)-1.17))<radius
  leaves.forEach((door,i)=>{
   const k=2*i-1,shut=1+k*1.15,park=shut+k*2.75,want=shut+k*2.75*open
   let z=door.position.z
   if(pending[i]||unsafe(z)){
    // Never materialize a panel through a body at a pocket. Retry
    // the missing leaf on the next follow, independently of its mate.
    const pose=[park,shut].sort((a,b)=>Math.abs(a-want)-Math.abs(b-want)).find(p=>!unsafe(p))
    pending[i]=pose===undefined
    if(!pending[i])z=pose
   }else if(!unsafe(z,want))z=want
   door.visible=!pending[i]
   door.position.z=z
   leafRows[i][2]=z
   syncDoor?.(i,z,pending[i])
  })
 };
 // Grade into the three visible rises. Half treads at the ends center
 // the smooth contact on each step. Apron width estimated from the profiles.
 const pitch=Math.atan(approachSlope);
 // Offset the thickness along the underside normal, keeping top corners
 // exactly over the surface breakpoints on the approach and bottom tread.
 put(0xb5ada1,(apron+foot)/2+.07*Math.sin(pitch),-(.6+rise)/2-.07*Math.cos(pitch),1,
  (foot-apron)/Math.cos(pitch),.14,5,0,0,pitch);
 for(let i=0;i<=3;i++){
  const width=i===0||i===3?run/6:run/3;
  const x=i===0?crest-width/2:i===3?foot+width/2:crest-i*run/3;
  const top=-rise*i/3;
  put(band,x,top-.225,1,width,.45,18);
  if(i<3)put(0x736f69,x-width/2+.055,top-.009,1,.062,.022,18);
 }
 put(0x252934,2.42,.016,1,3.6,.012,4.55);
 for(let i=0;i<45;i++)put(0x363942,.66+.08*i,.023,1,.017,.003,4.5);
 for(let z=-42;z<46;z+=3)for(const [a,b] of floorPieces([2.5,27.5,z-.0165,z+.0165]))
  put(0x859f90,(a+b)/2,.008,z,b-a,.01,.033)
 for(let x=3;x<28;x+=3)for(const [,,l,r] of floorPieces([x-.0165,x+.0165,-43.5,45.5]))
  put(0x859f90,x,.008,(l+r)/2,.033,.01,r-l)

 for(const side of [-1,1]){
  const span=2-crest,mid=crest+span/2,n=Math.ceil(span/2);
  const rail=0xc9ceca,edge=1+side*8.8;
  wall(stone,mid,edge,span,.35,.6,-.6);
  for(const y of [.24,.48,.72,1])put(rail,mid,y,edge,span,y===1?.06:.034,.055);
  for(let i=0;i<=n;i++)put(rail,crest+i*span/n,.5,edge,.065,1,.065);
  // Cast cheek walls return into raised planting beds outside the handrails.
  const bed=1+side*9.96;
  wall(0xada597,foot+2.15,bed,4.3,1.85,1.24,-.6);
  // Cap starts at the .64 concrete top. Share its .662 finish with feet.
  wall(0x65584a,foot+2.15,bed,4.07,1.62,.022,.64);
  for(let j=0;j<7;j++){
   const h=.43+.08*(j%3),u=foot+.43+j*.57;
   put([0x596735,0x758047,0x4e683f][j%3],u,.62+h/2,bed+side*.07*Math.sin(j),.96,h,1.53);
  }
  const stairMid=foot+run/2;
  put(rail,stairMid,1-rise/2,edge,Math.hypot(run,rise),.06,.055,0,0,Math.atan(rise/run));
  put(rail,foot,.5-rise,edge,.065,1,.065);
  solid.push([stairMid,-rise,edge,run+.06,1+rise,.09]);
  solid.push([mid,0,edge,span,1,.09]);
 }
 // Stop the F1 partitions and their contacts at the underside of the deck.
 const soffitY=upper-.22;
 wall(ivory,11,16,18,.3,soffitY);
 wall(ivory,25,16,6,.3,soffitY);
 wall(ivory,21,16,2,.3,soffitY-2.55,2.55);
 wall(ivory,17,(bank.wall-44)/2,.3,44+bank.wall,soffitY);
 // Room 193. Both wall breaks come from the first-floor sheet. Keep their
 // exact horizontal span free of collision and close the wall above.
 let jamb=2;
 for(const [x,z,w] of plans[0].doors.slice(1)){
  const end=x-w/2;
  wall(ivory,(jamb+end)/2,z,end-jamb,.3,soffitY);
  wall(ivory,x,z,w,.3,soffitY-2.52,2.52);
  put(metal,x,2.515,z,w,.025,.31);
  put(band,x,.008,z,w,.012,.34);
  jamb=x+w/2;
 }
 wall(ivory,(17+jamb)/2,bank.wall,17-jamb,.3,soffitY);
 // Return between the lift landing and the wellness desk on sheet 1.
 wall(ivory,19.228,bank.wall+2.232,.22,4.464,soffitY);
 wall(ivory,5.5,7,7,.3,soffitY);
 for(const [i,[x,z,w,d]] of plans[0].furniture.entries()){
  // June 2025 UC Davis Library entry view. The welcome counter faces west.
  if(i===3){
   wall(0xb4aa97,x,z,w,d,1.01);
   put(slate,x,1.035,z,w+.05,.05,d+.05);
   for(let k=-6;k<=6;k++)put(0x998f81,x-w/2,.5,z+k*.24,.012,.98,.009);
   for(const dz of [-.81,.81]){
    put(slate,x,1.17,z+dz,.1,.22,.08);
    put(slate,x,1.36,z+dz,.075,.36,.56);
   }
   continue;
  }
  if(i===4){
   wall(0xc9c5bc,x,z,w,d,1.12);
   for(let k=0;k<72;k++)put([0xdad7cf,0xa69a90,0xb9bdba,0xeee8de][k*7%4],
    x-w/2,.56,z-d/2+(k+.5)*d/72,.014,1.08-(k%5)*.032,d/88);
   continue;
  }
  if(i>=5&&i<=8){
   solid.push([x,0,z,w,1.65,d]);
   // June 2025 lobby views. Carry the dark runner through all four
   // screens so the clear lanes read from the stair as well as the door.
   if(i===5){
    const last=first.furniture[8][1],center=(last+z)/2;
    put(0x303e50,x,.018,center,1.46,.012,last-z+.42);
    for(const side of [-1,1])put(0x979892,x+side*.693,.025,center,.024,.003,last-z+.42);
   }
   put(0xb5b7b4,x,.05,z,w,.052,d);
   put(0xb5d3dc,x,.86,z,w-.12,1.56,.034);
   // A central spine and blue insets mark the edge of each clear
   // panel head-on. All trim stays inside the mapped contact.
   put(0x959896,x,.853,z,.068,1.554,.102);
   for(const side of [-1,1]){
    put(0xb5b7b4,x+side*(w/2-.06),.863,z,.032,1.574,.048);
    put(0x367abb,x,1.32,z+side*.054,.062,.29,.008);
    put(0x669dd0,x,1.445,z+side*.023,w-.16,.045,.01);
   }
   for(const h of [.38,.63,.88,1.11,1.6])put(0xb5b7b4,x,h,z,w-.12,.023,.046);
   continue;
  }
  if(i!==1){wall(oak,x,z,w,d,i===2?.8:1.04);continue}
  // September 2024 library photo. Keep the fitted counter envelope and the
  // visitor aisle, with a navy drape, tabletop literature and a standing sign.
  const cloth=0x243151;
  wall(cloth,x,z,w,d,1.04);
  put(0x384769,x,1.026,z,w+.025,.035,d+.025);
  for(let j=0;j<16;j++)put(0x1e2b4c,x-w/2+.2+j*(w-.4)/15,.53,z+d/2,.028,.98,.018);
  for(const dx of [-1.4,-.84,.4,.86]){
   put(0xf6f1e6,x+dx,1.068,z+.24,.34,.046,.4);
   put(dx<0?0x679bbc:0x94b28a,x+dx,1.094,z+.24,.33,.01,.39);
  }
  put(0x23648e,x+2.22,1.31,z+.18,.46,.53,.055);
  put(ivory,x+2.22,1.47,z+.21,.38,.05,.01);
  for(let j=0;j<3;j++)put(0xafd3d6,x+2.22,1.34-j*.05,z+.21,.31,.018,.01);
  const placard=document.createElement('canvas');placard.width=1024;placard.height=144;
  const pen=placard.getContext('2d');pen.fillStyle='#243151';pen.fillRect(0,0,1024,144);
  pen.fillStyle='#f3efdf';pen.textAlign='center';pen.font='600 64px sans-serif';
  pen.fillText(t('davis.wellness','Wellness Info Desk'),512,96,960);
  const lettering=new T.CanvasTexture(placard);lettering.colorSpace=T.SRGBColorSpace;
  const face=new T.Mesh(new T.PlaneGeometry(3.15,.444),new T.MeshStandardMaterial({map:lettering,roughness:.88}));
  face.position.set(x,.61,z+d/2+.019);
  face.userData={componentId:'wellness-drape',glass:false,lightSource:false};
  root.add(face);
 }
 put(slate,5.5,1.24,-17,1.02,.62,.14);put(metal,5.5,.93,-17,.15,.3,.18);
 put(slate,5.5,.835,-16.62,.74,.06,.24);
 // June 2025 UC Davis entry views. Repeat the stair arch between bowls.
 // Estimated section, springing just inside the circulation partition.
 const halfBay=5.8,profile=new T.Shape();
 profile.moveTo(-halfBay,soffitY);
 profile.lineTo(-halfBay,soffitY-.78);
 profile.quadraticCurveTo(0,soffitY+.52,halfBay,soffitY-.78);
 profile.lineTo(halfBay,soffitY);
 profile.closePath();
 const beam=new T.ExtrudeGeometry(profile,{depth:.56,curveSegments:32,bevelEnabled:false});
 const plaster=new T.MeshStandardMaterial({color:ivory,roughness:.84});
 for(const x of [8,12]){
  const arch=new T.Mesh(beam,plaster);
  arch.rotation.y=Math.PI/2;
  arch.position.set(x-.28,0,split.axis);
  arch.userData={componentId:'entry-arch-'+x,glass:false,lightSource:false};
  arch.receiveShadow=true;
  root.add(arch);
 }
 // Three suspended bowl fixtures on the entry axis below the F2 soffit.
 for(const x of [6,10,14]){
  for(const dz of [-.12,.12])put(metal,x,4.76,1+dz,.024,.84,.024);
  put(0x54493d,x,4.34,1,1.32,.054,1.32);
  put(0xfff1d1,x,4.32,1,1.28,.62,1.28);
  put(0x54493d,x,4.01,1,.15,.10,.15);
 }
 for(const z of [-35,-26,-10,10])for(const x of [6,14]){
  // Opaque pan fixed to the slab, separate luminous face below it.
  put(0x959896,x,soffitY-.04,z,1.44,.08,1.44);
  put(0xffefbf,x,soffitY-.095,z,1.36,.03,1.36);
 }
 // Seamless exposed aggregate. One tile spans 4 m in both directions.
 const paving=document.createElement('canvas');
 paving.width=paving.height=256;
 const ctx=paving.getContext('2d');
 ctx.fillStyle='#c6bbb0';ctx.fillRect(0,0,256,256);
 let seed=3390;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(const shade of ['#ede7dd77','#7c6f6344','#a9988755']){
  ctx.fillStyle=shade;
  for(let i=0;i<3600;i++)ctx.fillRect(random()*256,random()*256,1.2,1.2);
 }
 ctx.fillStyle='#81796e';
 for(const j of [0,128]){
  ctx.fillRect(0,j,256,.8);
  ctx.fillRect(j,0,.8,256);
 }
 const aggregate=new T.CanvasTexture(paving);
 aggregate.wrapS=aggregate.wrapT=T.RepeatWrapping;
 aggregate.repeat.set(-crest/4,4.5);aggregate.colorSpace=T.SRGBColorSpace;
 // Single slab with the aggregate scaled to each face in metres.
 const slab=new T.BoxGeometry(-crest,.3,18);
 const uv=slab.attributes.uv;
 for(const group of slab.groups){
  const face=group.materialIndex;
  for(let i=face*4;i<face*4+4;i++){
   uv.setXY(i,uv.getX(i)*(face<2?18/(-crest):1),uv.getY(i)*(face===2||face===3?1:.3/18));
  }
 }
 const terrace=new T.Mesh(slab,new T.MeshStandardMaterial({map:aggregate,roughness:.93}));
 terrace.position.set(crest/2,-.15,1);terrace.receiveShadow=true;
 terrace.userData={componentId:'west-terrace',glass:false,lightSource:false};
 root.add(terrace);
 furnishings(root,plans,put,wall,solid);
  // Same CAAN 3390 sheets as westPlans. Coordinate units are local metres.
 const levels=['LL','1','2','3','4'],Y=[-4.2,0,upper,9.85,13.85,17.75]
 const sheets=levels.map(id=>plans.find(f=>f.id===id))
 const seats=[],steps=[],covers=[]
 root.userData.library={seats,steps,covers}
 // All edges ordered x0,x1,z0,z1. The west court bow stays in westHall.
 const west=[2,28,-44,46],south=[28,89,14,40],east=[89,115,-41,40]
 const annex=[[115,126,-40,-28],[115,122,14,40]]
 const shape=n=>n===0?[west,[28,44,-23,-13],south,annex[1],[89,115,14,40],[92,105,10,14],[-13,2,-19,20]]:
  [west,[28,89,n>=3?-27:-44,-13],south,n>=3?[89,115,-27,40]:east,...(n>=3?[annex[1]]:annex)]
 const contains=(r,x,z)=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3]
 const within=(n,x,z)=>shape(n).some(r=>contains(r,x,z))
 // Streets.plantable reads reviewPaving before considering a trunk.
 // Only actual ground-level work, never the underground classroom
 // footprint, the surrounding lawn or the open central courtyard.
 root.userData.hardscape=(a,b)=>{
  const [x,z]=local(a,b),d=Math.abs(z-1)
  return within(1,x,z)||
   (x>=foot&&x<=2&&d<=9)||
   (x>=apron&&x<foot&&d<=2.5)||
   (x>=foot&&x<=foot+4.3&&Math.abs(d-9.96)<=.925)||
   (x>=52&&x<=56&&z>=-47.6&&z<=-44)
 }
 root.userData.avoids=(a,b)=>{
  const [x,z]=local(a,b)
  return within(1,x,z)||x>=52&&x<=56&&z<=-44&&z>=-47.6
 }
 const core=[31,42,-20,-17]
 function plate(a,b,l,r,y,tone,thick=.22){
  if(b-a<.001||r-l<.001)return
  const x=(a+b)/2,z=(l+r)/2
  put(tone,x,y-thick/2,z,b-a,thick,r-l)
  solid.push([x,y-thick,z,b-a,thick,r-l,0,'roof'])
 }
 // Face trim and contacts share the same cuts. The level 2 west slab
 // already exists, including both returns and the grand stair void.
 for(let n=0;n<5;n++){
  const f=sheets[n],y=Y[n],h=Y[n+1]-y-.22
  f.y=y;f.revision=674;f.planOnly=false;f.partial=false
  f.features=f.features.filter(p=>p.kind!=='stairs'||p.to.length)
  f.doors=n===1?f.doors:[]
  if(n===1){f.doors[0]=[track,1,0,4.6];f.features[0].x=track;f.features[0].outdoors=true;f.features[0].publicEntry=true}
  f.furniture??=[]
  for(const p of [...f.rooms,...f.features])p.planOnly=false
  // Rectangles of continuous slab, excluding both voids. Clip the visitor
  // ink as rectangles (not centre points) against the same floor extents.
  const deck=shape(n).flatMap(floorPieces).flatMap(q=>subtract(q,core))
   .flatMap(q=>n===2?subtract(q,[split.deck,28,-6,8]):[q])
  if(n===1)deck.push([track,2,-1.3,3.3])
  function fits(x,z,w,d){
   let left=[[x-w/2,x+w/2,z-d/2,z+d/2]]
   for(const q of deck)left=left.flatMap(rect=>subtract(rect,q))
   return !left.some(([a,b,l,r])=>b-a>.00001&&r-l>.00001)
  }
  function trace(r){
   if(r.kind==='stairs'||fits(r.x+r.w/2,r.z+r.d/2,r.w,r.d))return [r]
   const pieces=[]
   for(const [a,b,l,end] of deck){
    const x=Math.max(a,r.x),z=Math.max(l,r.z)
    const w=Math.min(b,r.x+r.w)-x,d=Math.min(end,r.z+r.d)-z
    if(w>.001&&d>.001)pieces.push({...r,x,z,w,d})
   }
   pieces.sort((p,q)=>q.w*q.d-p.w*p.d)
   for(const p of pieces.slice(1))p.name=''
   return pieces
  }
  const room=(name,x,z,w,d,kind='room')=>f.rooms.push({name,x,z,w,d,kind,estimated:true})
  const pin=(id,kind,name,x,z,to=[])=>f.features.push({id,kind,name,x,z,to,estimated:true})
  const panel=(x,z,w,d,color=ivory)=>wall(color,x,z,w,d,h,y)
  const bench=(x,z)=>{
   wall(oak,x,z,2.78,.58,.52,y)
   for(let j=-2;j<=2;j++)put(0xd8ab72,x,y+.516,z+j*.11,2.78,.014,.095)
   seats.push([x,y,z])
   f.furniture.push([x,z,2.78,.58])
  }
  // Inferred returning walls stop at a metre-wide half opening each side.
  function divide(a,b,z,x){
   panel((a+x-1)/2,z,x-1-a,.16)
   panel((x+1+b)/2,z,b-x-1,.16)
   wall(oak,x,z,2,.16,h-2.55,y+2.55)
   f.doors.push([x,z,2,0])
  }
  function cross(a,b,x,z){
   panel(x,(a+z-1)/2,.16,z-1-a)
   panel(x,(z+1+b)/2,.16,b-z-1)
   wall(oak,x,z,.16,2,h-2.55,y+2.55)
   f.doors.push([x,z,0,2])
  }
  function stack(x,z,d){
   wall(0x51483e,x,z,.65,d,1.98,y)
   f.furniture.push([x,z,.65,d])
   for(const k of [-1,1])for(let j=0;j<5;j++){
    put([0x627c7a,0x904e39,0x455c75,0x846540,0x696244][(j+Math.round(x))%5],x+k*.321,y+.23+j*.38,z,.018,.3,d-.1)
    put(oak,x+k*.32,y+.4+j*.38,z,.046,.035,d)
   }
  }
  function desk(x,z,pc=true){
   wall(oak,x,z,2.1,.78,.76,y)
   put(0xe5d2ac,x,y+.76,z,2.14,.04,.8)
   if(pc){
    put(slate,x,y+.99,z,.1,.45,.09)
    put(slate,x,y+1.18,z,.69,.39,.065)
    put(0x638ea0,x,y+1.18,z+.034,.64,.34,.01)
    put(0x383940,x,y+.796,z+.24,.54,.024,.16)
   }
   f.furniture.push([x,z,2.1,.78])
  }
  for(const rect of shape(n)){
   const [a,b,l,r]=rect
   if(n===2&&rect===west){/* existing T stair deck */}else if(n&&a===28&&l<0){
    plate(a,31,l,r,y,mint);plate(42,b,l,r,y,mint)
    plate(31,42,l,-20,y,mint);plate(31,42,-17,r,y,mint)
   }else for(const q of floorPieces(rect))plate(...q,y,n===0?0x99978c:mint)
   if(n===4&&rect!==west)plate(a,b,l,r,Y[5],band)
   if(n===2&&(a===28&&l<0||a===89))plate(a,b,l,-27,Y[3],band)
   if(n===2&&a===115&&l<0)plate(a,b,l,r,Y[3],band)
   if(n===0&&a<0){
    // The existing aggregate terrace ends exactly at x=0. Its actual
    // underside is -.30. Continue both skins and support to the west hall.
    solid.push([crest/2,-.3,1,-crest,.3,18,0,'roof'])
    plate(0,2,-44,46,0,mint,.3)
    // Below the flanks the outdoor paving drops to the surrounding grade.
    for(const [low,high] of [[l,-8],[10,r]]){
     plate(a,0,low,high,-.36,stone)
     wall(stone,-.04,(low+high)/2,.08,high-low,.36,-.36)
     wall(stone,a/2,low===l?-8.045:10.045,-a,.09,.06,-.36)
    }
   }
   covers.push({x:(a+b)/2,z:(l+r)/2,w:b-a,t:r-l,bottom:y-.1,top:y+h+.22})
   for(let x=a+4;x<b-1;x+=7)for(let z=l+3;z<r-1;z+=6){
    if((rect===west&&n===1)||!fits(x,z,1.8,.65))continue
    // A ceiling fitting must fit the next deck too, including the
    // T stair void above 1 and the north stair opening above LL.
    const ceiling=n===0&&a<0?(z< -8||z>10?-.58:-.3):y+h
    put(0xffefbf,x,ceiling-.036,z,1.8,.07,.65)
   }
   // Curtain wall at exposed edges only. Sample neighboring plates at
   // the actual changes in perimeter rather than closing shared seams.
   for(const axis of [0,1])for(const k of [-1,1]){
    const edge=axis?(k<0?l:r):(k<0?a:b)
    const start=axis?a:l,stop=axis?b:r
    if(n&&rect===west&&(!axis&&k<0||axis&&n===1))continue
    for(let i=start;i<stop;){
     const out=q=>axis?within(n,q,edge+k*.3):within(n,edge+k*.3,q)
     let j=i+1
     while(j<stop&&j-i<4&&out(i+.5)===out(j+.5))j++
     const u=(i+j)/2,w=j-i
     if(!out(i+.5)&&!(n&&edge===28&&!axis&&u>=-13&&u<14&&n<=3)){
      const x=axis?u:edge,z=axis?edge:u
      if(n===1&&edge===-44&&axis&&i===52){
       panel(52.45,-44,.9,.2);panel(55.55,-44,.9,.2)
       wall(stone,54,-44,2.2,.2,h-2.6,2.6)
       f.doors.push([54,-44,2.2,0])
       Object.assign(f.features.find(p=>p.id==='study-entry'),{x:54,z:-44,kind:'exit',outdoors:true,publicEntry:true})
       for(const k of [-1,1])panel(54+k*1.16,-43,.08,2,0xa4c9ca)
       plate(52,56,-46,-44,0,stone)
       for(let j=0;j<4;j++)plate(52,56,-46.4-.4*j,-46-.4*j,-.15*(j+1),stone,.25)
      }else if(n===0||w<2)panel(x,z,axis?w:.18,axis?.18:w,stone)
      else{
       const face=(color,v,H,d)=>put(color,x,y+v,z,axis?w:d,H,axis?d:w)
       face(stone,.47,.94,.2);face(band,(h+2.95)/2,h-2.95,.2)
       face(0xa4c9ca,1.945,2.01,.086)
       put(metal,x-(axis?w/2-.045:0),y+1.945,z-(axis?0:w/2-.045),axis?.09:.14,2.01,axis?.14:.09)
       solid.push([x,y,z,axis?w:.2,h,axis?.2:w])
      }
     }
     i=j
    }
   }
  }
  if(n>=2){
   const lo=Y[n],top=Y[n+1]-.22
   // Behind the existing west sun fins.
   for(const k of [-1,1]){
    const len=n===2?(k<0?24:25):40
    const z=k<0?-44+len/2:46-len/2
    solid.push([1.91,lo,z,.22,h,len])
    put(stone,1.91,lo+.25,z,.24,.5,len)
    put(stone,1.91,top-.19,z,.24,.38,len)
   }
   if(n>2)panel(1.91,1,.22,10)
  }
  // Stair rails flank the full opening. End landings at 28–31 and
  // 42–44 return along the continuously floored south side.
  for(const z of [-20,-17]){
   panel(36.5,z,11,.11,0xb1d9db)
   put(metal,36.5,y+1,z,11,.065,.145)
  }
  if(n<4){
   const dh=Y[n+1]-y,count=Math.ceil(dh/.17)
   steps.push([36.5,-18.5,y,dh])
   for(let i=0;i<=count;i++){
    const u=Math.max(0,i-.5)*11/count,v=Math.min(count,i+.5)*11/count
    put(0x806e5c,31+(u+v)/2,y+i*dh/count-.13,-18.5,v-u,.26,2.89)
    put(0xe7d3ac,31+u+.016,y+i*dh/count-.008,-18.5,.032,.018,2.89)
   }
   for(const k of [-1,1])put(metal,36.5,y+dh/2+.94,-18.5+k*1.37,
    Math.hypot(11,dh),.07,.07,0,0,Math.atan(dh/11))
   pin('north-up','stairs','North stairs ↑',30,-18.5,[levels[n+1]])
  }
  if(n===4)panel(31,-18.5,.1,3,0xb1d9db)
  if(!n)panel(42,-18.5,.1,3,0xb1d9db)
  if(n)pin('north-down','stairs','North stairs ↓',43,-18.5,[levels[n-1]])
  room('North stairs',31,-20,11,3,'stairs')
  if(n<4)f.doors.push([31,-18.5,0,2.89])
  if(n)f.doors.push([42,-18.5,0,2.89])
  // Floor-specific bays. Original mapped collection areas precede
  // the contiguous circulation backgrounds in the room lookup.
  if(n===0){
   cross(-19,-3,-6,-11)
   divide(-13,2,-3,-2)
   divide(-13,2,5,-2)
   room('90A',-13,-19,7,16);room('90B',-6,-19,8,16)
   for(const x of [-10,-3,7,11,15])desk(x,-15)
   desk(-9,11);desk(-5,11);bench(-7,15)
   divide(2,12,-7,7);cross(-7,0,12,-4)
   for(const x of [5,9,13,17])stack(x,-34,9)
   bench(15,3);desk(8,-2)
   cross(14,40,32,18);desk(18,30);bench(18,34)
   for(const x of [48,53,75,82,99,106])stack(x,30,11)
   room('Collection processing',89,14,26,10)
   desk(99,21)
  }
  if(n===1){
   room('Staff workroom',2,16,20,30)
   room('Receiving',22,16,6,30)
   room('Loading dock',28,32,12,8)
   cross(16,46,22,27);divide(28,40,32,35)
   for(const x of [6,12,18])desk(x,32)
   bench(11,39);stack(24,36,6);stack(30,36,4)
   wall(metal,34,39,.9,.72,.7);wall(oak,36,38.5,1.25,1.1,.66)
   f.furniture.push([34,39,.9,.72],[36,38.5,1.25,.66])
   room('24-Hour Study Room',52,-44,39,7)
   room('Archives and Special Collections · 198',38,-36,14,14)
   room('Library Conference Room',28,-37,10,15)
   room('Library Administration',91,-41,24,21)
   room('Records',115,-40,11,12)
   room('Library Instruction Lab · 165',105,23,17,17)
   room('Bloomberg Lab · 163',105,14,17,9)
   room('Classroom · 167',84,24,21,16)
   room('Harrison Western Research Center · 181',38,22,16,18)
   room('182',33,22,5,10)
   room('Hold Shelf',3,12,15,4)
   divide(52,91,-37,62);divide(28,52,-22,44)
   cross(-37,-22,38,-27);cross(-41,-20,91,-27)
   divide(91,115,-20,98);divide(38,54,22,45)
   divide(84,105,24,93);divide(105,122,23,110)
   cross(24,40,105,29)
   for(const x of [59,66,73,80,87]){
    desk(x,-41.7,false)
    put(ivory,x,y+1.04,-42,2.06,.56,.045)
    for(const k of [-1,1])put(oak,x+k*1.03,y+1,-41.7,.046,.52,.77)
    bench(x,-40.65)
    put(metal,x,y+4.56,-40,.029,1.18,.029)
    put(0xffefbf,x,y+3.94,-40,.82,.13,.82)
    wall(oak,x,-43.47,4.8,.69,1.58)
    f.furniture.push([x,-43.47,4.8,.69])
    for(let j=0;j<4;j++)put([0x725949,0x4f635e,0x774434,0x444b57][j],x,.23+j*.37,-43.11,4.71,.29,.04)
   }
   for(const x of [32,41,48,95,101,107,119])desk(x,-32)
   for(const x of [45,88,97,109,117])desk(x,34)
   desk(113,19);stack(49,29,6)
   for(const x of [62,67,72,77])stack(x,31,12)
   // The 24-hour entrance is on the Quad side. The sheet shows an
   // offset vestibule. Fit its opening on the existing north envelope.
  }
  if(n>=2){
   if(n===2){
    divide(2,17,-30,11)
    cross(-44,-24,36,-28)
    for(const x of [5,15,32,40,48,60,71,82,99,111,120])desk(x,-37,false)
    bench(63,-32);bench(80,-32)
    // Small faculty carrels face an open study aisle.
    for(let i=0;i<9;i++){
     const x=48+i*4
     f.rooms.unshift({name:'Faculty research '+(i+1),x,z:-44,w:4,d:5,kind:'room',estimated:true})
     panel(x,-41.5,.1,5)
     divide(x,x+4,-39,x+2)
     desk(x+2,-43,false)
    }
    panel(84,-41.5,.1,5)
   }else{
    for(const x of [6,11,16,21])stack(x,29,13)
    for(const x of [6,11,16])desk(x,-35)
    for(const x of [6,11,16])stack(x,6,8)
    bench(12,-9);bench(21,15)
    if(n===4){
     room('Library staff',2,-44,26,14);divide(2,28,-30,14)
     room('Technical services',2,-30,16,12);desk(7,-23);desk(13,-23)
     room('Processing',2,-18,14,15);divide(2,17,-18,8);desk(6,-12)
     room('Repository',2,-3,16,21)
     room('Binding and repair',2,18,26,28)
     divide(2,28,18,19)
    }
   }
   for(const x of [49,54,59,64,70,76,82])stack(x,-24,4)
   for(const x of [36,42,49,56,64,71,78,85])stack(x,30,13)
   for(const x of [94,100,107])stack(x,-6,12)
   divide(89,108,-14,98)
   desk(106,-22);bench(96,-23)
   for(const x of [92,99,106,113]){
    if(n===3)desk(x,31)
    else stack(x,31,12)
   }
   if(n===3){divide(99,122,23,110);bench(109,36)}
  }
  
  const destinations={study24:[69.5,-39.6],bloomberg:[112,20.5],holds:[14,14],archive:[45,-25],conference:[33,-27],harrison:[44,25],room182:[35.5,25]}
  for(const p of f.features){
   if(n===1&&destinations[p.id])[p.x,p.z]=destinations[p.id]
   if(p.kind!=='restroom')continue
   // Single open return and a ceramic basin. Avoid the stair spine.
   // In feature order from davisPlans. Reserve 120 mm outside the
   // return for trim and the entire sink, partition and WC inside.
   const bays=[
    [[22,-29],[66,19],[60,19]],
    [[22,-29],[66,19],[60,19],[92,-17],[102,-17]],
    [[22,-29],[92,-31],[102,-31],[60,19]],
    [[22,-29],[15,-29],[92,-17],[102,-17],[60,19]],
    [[92,-17],[102,-17],[60,19]]
   ][n]
   const ordinal=f.features.filter(q=>q.kind==='restroom').indexOf(p)
   const used=(x,z)=>f.rooms.some(r=>r.kind==='restroom'&&Math.abs(r.x+2-x)<4.24&&Math.abs(r.z+2-z)<4.24)
   const [x,z]=[bays[ordinal],...bays,[77,19],[83,19]].find(q=>q&&fits(...q,4.24,4.24)&&!used(...q))
   p.x=x;p.z=z
   f.rooms.unshift({name:p.name,x:x-2,z:z-2,w:4,d:4,kind:'restroom',estimated:true})
   panel(x,z-2,4,.12);panel(x-2,z,.12,4);panel(x+2,z,.12,4)
   divide(x-2,x+2,z+2,x)
   wall(0xece9de,x-1.25,z-1.5,.92,.72,.84,y)
   put(0xa4c9ca,x-1.25,y+1.46,z-1.91,.82,.88,.04)
   wall(ivory,x+1.22,z-1.21,.54,.79,.48,y)
   panel(x+.62,z-1,.08,2)
  }
  for(const [a,b,l,r] of shape(n))room('',a,l,b-a,r-l,'hall')
  f.rooms=f.rooms.flatMap(trace)
 }
 first.doors.push([21,16,2,0])
 // The owner survives terrain refreshes. Bind only world contacts again.
 const cars=[],dynamic=[],cuboid=new T.BoxGeometry(),finishes=new Map()
 const lib=root.userData.library
 let rig,menu,selected,releaseMode
 const hitRows=[]
 const live=(parent,color,x,y,z,w,h,d,kind='smooth')=>{
  if(!finishes.has(color))finishes.set(color,new T.MeshStandardMaterial({color,metalness:.27,roughness:.42}))
  const m=new T.Mesh(cuboid,finishes.get(color))
  m.scale.set(w,h,d);m.position.set(x,y+h/2,z);parent.add(m)
  if(kind){
   const row=[x,y,z,w,h,d]
   dynamic.push({m,row,kind})
  }
  return m
 }
 for(const b of banks){
  const {xs,d,z,pitch,cut:[L,R,U,V]}=b
  const bottom=Y[0]-.38,top=Y[5]-.22
  plate(L,R,U,V,bottom,slate)
  // Each boundary shared by adjoining cabs has one wall.
  for(let j=0;j<=xs.length;j++)wall(ivory,L+j*pitch,(U+V)/2,.10,V-U,top-bottom,bottom)
  wall(oak,(L+R)/2,z-2.59*d,R-L-.1,.12,top-bottom,bottom)
  if(d>0)for(const n of [1,2]){
   const start=n===1?17:2
   wall(ivory,(start+L)/2,z,L-start,.24,Y[n+1]-Y[n]-.22,Y[n])
   wall(ivory,(R+27.8)/2,z,27.8-R,.24,Y[n+1]-Y[n]-.22,Y[n])
  }
  for(const [j,x] of xs.entries()){
   const id=b.id+(j?'-'+(j+1):''),mid=z-1.325*d
   const cab=new T.Group()
   root.add(cab)
   cab.name=id
   const car={x,z,d,id,b,cab,doors:[],leaves:[],y:0,stop:1,to:null,open:0,rider:false}
   cars.push(car)
   const side=pitch/2-.05
   for(const k of [-1,1]){
    wall(0x565c5d,x+k*(side+.70)/2,z+d*.083,side-.70,.092,top-bottom,bottom)
    put(0x969c9b,x+k*(side+.70)/2,(top+bottom)/2,z-d*.094,side-.70,top-bottom,.025)
    live(cab,oak,x+k*1.235,0,mid,.07,2.58,2.19)
    live(cab,0xc4ac76,x+k*1.16,.92,mid,.07,.075,1.94,false)
    car.leaves.push(live(cab,0xa3a9ac,x+k*.35,0,z-d*.155,.70,2.51,.04))
   }
   live(cab,0x606561,x,-.16,mid,2.59,.16,2.65,'roof')
   live(cab,ivory,x,2.58,mid,2.59,.12,2.51,'roof')
   live(cab,oak,x,0,z-d*2.45,2.4,2.58,.11)
   live(cab,0x485255,x+.79*d,1.01,z-d*2.375,.38,.75,.04,false)
   for(let n=0;n<5;n++)live(cab,0xd1b67d,x+.79*d,1.08+n*.14,z-d*2.34,.11,.084,.025,false)
   const light=live(cab,0xffefbf,x,2.53,mid,1.5,.046,1.2,false)
   light.material.emissive.setHex(0xffefbf)
   light.material.emissiveIntensity=.32
   for(const [n,f] of sheets.entries()){
    wall(stone,x,z,1.4,.094,Y[n+1]-f.y-2.55-(n===4?.22:0),f.y+2.55)
    put(0xb98753,x,f.y+2.63,z+d*.14,1.66,.10,.048)
    put(slate,x+.98,f.y+1.16,z+d*.16,.19,.39,.05)
    put(0xffefbf,x+.98,f.y+1.16,z+d*.19,.09,.09,.018)
    car.doors.push([-1,1].map(k=>live(root,0x939b9d,x+k*.35,f.y,z,.70,2.55,.055)))
    const name=f.features.find(p=>p.id===b.id).name
    const p=j?{id,name:name+' '+(j+1),kind:'lift',estimated:true}:f.features.find(p=>p.id===b.id)
    Object.assign(p,{x,z,liftDir:d,to:levels.filter(level=>level!==f.id)})
    if(j)f.features.push(p)
    f.doors.push([x,z,1.4,0])
    f.rooms.push({x:x-pitch/2,z:U,w:pitch,d:V-U,kind:'hall',name:'',estimated:true})
   }
  }
 }
 function pose(){
  for(const car of cars){
   car.cab.position.y=car.y
   const slide=(m,j,a)=>{m.position.x=car.x+(j?1:-1)*(.35+a*.64)}
   car.leaves.forEach((m,j)=>slide(m,j,car.open))
   car.doors.forEach((pair,n)=>pair.forEach((m,j)=>slide(m,j,docked(car)&&n===car.stop?car.open:0)))
  }
  hitRows.length=0
  for(const part of dynamic){
   const {m,row,kind}=part,{x,z}=m.position
   const y=m.position.y-row[4]/2+(m.parent===root?0:m.parent.position.y)
   row[0]=x;row[1]=y
   if(!m.visible){
    if(part.q)part.q.lo=part.q.top=rig.Y-12
    continue
   }
   if(kind!=='roof')hitRows.push(row)
   if(!rig)continue
   const X=rig.X+c*x+s*z,Z=rig.Z+c*z-s*x
   const q=part.q??=rig.store.add(box(X,Z,row[3]/2,row[5]/2,yaw,rig.Y+y,rig.Y+y+row[4],kind,{sweepRadius:2.25,noGrip:true}))
   q.x=X;q.z=Z;q.lo=rig.Y+y;q.top=q.lo+row[4]
  }
 }
 const depth=(car,z)=>(car.z-z)*car.d
 const withinCab=(car,x,z)=>Math.abs(x-car.x)<1.35&&depth(car,z)>=0&&depth(car,z)<=2.54
 // The radius is horizontal. Test height independently at each plane.
 // Landing pair: depth ±.0275, 2.55 high. Cab pair: .135–.175, 2.51.
 function body(q,x,z,y,r){
  const dx=x-q.x,d=depth(q,z),head=y+(G.player?.shape?.h??1.85)
  const overlaps=(bottom,h)=>y<bottom+h+.005&&head>bottom-.005
  const spans=(bottom,inner,a,b,pad=.018,side=0)=>{
   if(!overlaps(bottom,inner?2.51:2.55))return false
   const dz=Math.max(0,Math.abs(d-(inner ? .155:0))-(inner ? .02:.0275))
   const l=.64*Math.min(a,b),u=.7+.64*Math.max(a,b)
   const t=side?side*dx:Math.abs(dx)
   return Math.hypot(Math.max(0,l-t,t-u),dz)<r+pad
  }
  const across=(bottom,a=0,b=1)=>spans(bottom,false,a,b)||spans(bottom,true,a,b)
  const atLanding=(f)=>overlaps(f.y,2.55)&&
   (spans(f.y,false,0,0,-.001)||withinCab(q,x,z))
  return {overlaps,spans,across,atLanding}
 }
 const docked=q=>q.y===Y[q.stop]
 // A player who was already at the edge of a pocket when the tile loaded
 // may even overlap a parked leaf. Hold just that leaf in its pocket.
 // A remote landing never inherits the travelling car's opening.
 function protect(q,b){
  let dirty=false
  const set=(m,hide)=>{
   if(m.visible===hide){m.visible=!hide;dirty=true}
  }
  const parked=docked(q)&&q.open===1
  q.leaves.forEach((m,i)=>set(m,parked&&b.spans(q.y,true,1,1,.01,i?1:-1)))
  q.doors.forEach((pair,n)=>pair.forEach((m,i)=>set(m,parked&&n===q.stop&&b.spans(Y[n],false,1,1,.01,i?1:-1))))
  return dirty
 }
 function hide(){
  releaseMode?.();releaseMode=null
  menu?.remove();menu=null;selected=null
  window.removeEventListener('keydown',key,true)
 }
 function key(e){
  if(!menu||G.mode!=='play'||G.menu||G.uiHold||G.dialogue?.active||e.repeat||e.altKey||e.metaKey||e.ctrlKey||
   e.target?.closest?.('input,textarea,select,[contenteditable]'))return
  const n='L1234'.indexOf(e.key.toUpperCase())
  if(n<0)return
  e.preventDefault();e.stopImmediatePropagation();menu.children[n+1]?.click()
 }
 function controls(car){
  if(!car||G.mode!=='play'||G.menu||G.uiHold||G.dialogue?.active){if(menu)hide();return}
  if(selected===car)return
  hide();selected=car
  const el=menu=document.createElement('section')
  el.style.cssText='position:fixed;right:3vw;bottom:18vh;z-index:130;display:grid;gap:5px;padding:12px;border-radius:12px;background:#163338;color:white;max-width:75vw;max-height:62vh;overflow:auto;pointer-events:auto'
  const title=document.createElement('strong')
  title.textContent=sheets[car.stop].features.find(p=>p.id===car.id).name
  el.setAttribute('aria-label',title.textContent)
  el.append(title)
  for(const [n,f] of sheets.entries()){
   const button=document.createElement('button')
   button.type='button';button.disabled=n===car.stop
   button.style.cssText='padding:9px;text-align:left;border-radius:6px;background:'+(button.disabled?'#f0cd8a':'#faf6e9')+';color:#20333b'
   button.textContent=(n?'':'[L] ')+f.floorLabel
   button.setAttribute('aria-keyshortcuts','L1234'[n])
   button.dataset.stop=f.id
   button.onclick=()=>{
    if(selected!==car||button.disabled||car.to!=null||G.mode!=='play'||G.menu||G.uiHold)return
    const [x,z,y]=feet(),r=G.player.shape?.r??.4
    if(!aboard(car,x,z,y,r))return
    car.to=n;car.rider=true;hide()
   }
   el.append(button)
  }
  for(const event of ['pointerdown','touchstart','click'])el.addEventListener(event,e=>e.stopPropagation())
  releaseMode=on('mode:changed',hide)
  document.body.append(el);window.addEventListener('keydown',key,true)
 }
 function feet(){
  const p=G.player.pos
  return [...local(p.x-rig.X,p.z-rig.Z),p.y-rig.Y]
 }
 const aboard=(q,x,z,y,r)=>Math.abs(y-q.y)<.22&&Math.abs(x-q.x)<1.2-r&&
  depth(q,z)>r+.23&&depth(q,z)<2.39-r
 function drive(q,offset){
  G.player.pos.y=rig.Y+q.y+(offset>.015||G.player.vel.y>0?Math.max(0,offset):0)
  if(offset<=.015&&G.player.vel.y<0)G.player.vel.y=0
 }
 function tickCars(){
  if(!rig||!G.player?.pos||activeShaft!==lib)return
  const [x,z,y]=feet(),r=G.player.shape?.r??.4
  const dt=G.mode==='play'?Math.min(.06,Math.max(0,G.time.dt||0)):0
  let target=null,changed=false
  for(const q of cars){
   const deep=depth(q,z),dx=Math.abs(x-q.x)
   const near=dx<1.34&&deep> -2.25&&deep<2.54
   const b=body(q,x,z,y,r),level=docked(q)
   const here=near?sheets.findIndex(f=>Math.abs(y-f.y)<.47):-1
   // Protect the whole path of both panels, even when jumping outside
   // the call sensor. Never use call tolerance as obstruction clearance.
   const occupied=level&&b.across(q.y)
   if(q.rider&&(!withinCab(q,x,z)||!b.overlaps(q.y,2.58))){
    q.rider=false
    if(level)q.to=null
   }
   if(q.to===null&&here>=0&&q.stop!==here)q.to=here
   if(level&&(occupied||q.rider&&!aboard(q,x,z,y,r))){
    q.to=null;q.rider=false
   }
   const old=q.open
   const opening=level&&(occupied||here===q.stop&&q.to===null)
   const next=Math.min(1,Math.max(0,old+(opening?1:-1)*dt*1.85))
   if(occupied&&b.across(q.y,old,old)){
    // The body already intersects an old pose. Retract before pose()
    // can register or publish that pose. Keep any blocked pocket pending.
    q.open=1
   }else if(level&&!b.across(q.y,old,next))q.open=next
   else if(!level)q.open=0
   if(protect(q,b)||old!==q.open)changed=true
   if(q.to!==null&&q.open===0&&!occupied){
    const h=Y[q.to]-q.y,offset=y-q.y
    q.y+=Math.sign(h)*Math.min(Math.abs(h),dt*2.05)
    if(q.rider)drive(q,offset)
    if(Math.abs(h)<=dt*2.05){
     q.stop=q.to;q.y=Y[q.stop];q.to=null;q.rider=false
    }
    changed=true
   }
   if(q.open===1&&q.to===null&&aboard(q,x,z,y,r))target=q
  }
  if(changed)pose()
  controls(target)
 }
 lib.tick=tickCars
 lib.rows=hitRows
 lib.find=(x,z)=>cars.find(q=>withinCab(q,x,z))
 lib.bind=(store,origin,cx,cz,base)=>{
  const before=rig
  rig={store,X:cx+origin.x,Z:cz+origin.z,Y:base+origin.y}
  activeShaft=lib
  for(const p of dynamic)p.q=null
  if(G.player?.pos){
   const [x,z,y]=feet(),r=G.player.shape?.r??.4
   const saved=liftState.get(G.player)
   for(const q of cars){
    const snapshot=!before&&saved?.cars.find(v=>v.id===q.id)
    if(snapshot)Object.assign(q,snapshot)
    const localFeet=y+rig.Y-(before?.Y??saved?.datum??rig.Y)
    const b=body(q,x,z,y,r)
    const inCar=withinCab(q,x,z)
    // Preserve a real moving rider before examining *any* landing.
    // Keep the rider's vertical offset on a rebase, including a jump.
    if(q.rider&&inCar&&(!docked(q)||!b.across(q.y)&&aboard(q,x,z,y,r))&&
       (b.overlaps(q.y,2.58)||body(q,x,z,localFeet,r).overlaps(q.y,2.58))){
     if(Math.abs(localFeet-q.y)<Math.abs(y-q.y))G.player.pos.y=rig.Y+localFeet
     if(!docked(q))q.open=0
     protect(q,body(q,x,z,G.player.pos.y-rig.Y,r))
     continue
    }
    // Only recover an empty cabin at a genuinely intersected portal.
    // Mere proximity while the car is absent never unseals a floor.
    const levelsHere=sheets.filter(b.atLanding).sort((a,f)=>Math.abs(a.y-y)-Math.abs(f.y-y))
    const i=levelsHere.length?sheets.indexOf(levelsHere[0]):-1
    const obstruction=docked(q)&&b.across(q.y)
    if(!inCar||!b.overlaps(q.y,2.58))q.rider=false
    if(i>=0||obstruction){
     // A reload may start with the player in the opening but no car
     // under it. Establish support before exposing any sliding pair.
     if(i>=0&&!q.rider){q.stop=i;q.y=Y[i]}
     if(docked(q)&&(obstruction||i===q.stop)){
      q.rider=false;q.to=null;q.open=1
     }
    }else if(q.rider&&!inCar){
     q.rider=false
     if(docked(q))q.to=null
    }
    if(!docked(q))q.open=0
    protect(q,b)
   }
  }
  pose()
 }
 lib.stops=()=>cars.flatMap(q=>sheets.map((f,i)=>({id:q.id,floor:f.id,y:f.y,x:q.x,z:q.z,
  dir:q.d,levels,mounted:q.cab.parent===root,gate:!!rig&&q.doors[i].every(m=>m.parent===root&&m.visible&&dynamic.some(p=>p.m===m&&p.q))})))
 root.addEventListener('removed',function retireCars(){
  root.removeEventListener('removed',retireCars)
  if(activeShaft===lib){
   if(G.player)liftState.set(G.player,{datum:rig.Y,cars:cars.map(({id,y,stop,to,open,rider})=>({id,y,stop,to,open,rider}))})
   activeShaft=null
  }
  hide();rig=null
 })
 const cube=new T.BoxGeometry(),obj=new T.Object3D();
 for(const [color,rows] of parts){
  const high=color===0xadd2d2,gate=color===0xb5d3dc,court=color===0xb1d9db,transom=color===0x9bbfc5,pane=high||gate||court||transom||color===0xa4c9ca,block=color===0x92aea9;
  const brushed=color===0x959896||color===0xb5b7b4;
  const roughness=brushed?.39:pane?.15:block?.42:color===metal?.34:color===oak?.54:.83;
  const material=new T.MeshStandardMaterial({color,roughness,metalness:brushed?.58:color===metal?.42:0,
   transparent:pane||block,opacity:block?.76:high?.46:pane?.31:1,depthWrite:!(pane||block)});
  const hanging=color===0xfff1d1,lamp=color===0xffe3a2,casework=color===0x344f50,ceiling=color===0xffefbf;
  const shrub=[0x596735,0x758047,0x4e683f].includes(color);
  const fixture=color===0x54493d;
  const column=color===0xe3d8be;
  const shape=column?new T.CylinderGeometry(.5,.5,1,16):shrub?new T.IcosahedronGeometry(.5,1):
   fixture?new T.CylinderGeometry(.5,.5,1,24):
   hanging?new T.SphereGeometry(.5,24,8,0,Math.PI*2,Math.PI/2,Math.PI/2):
   lamp||casework?new T.SphereGeometry(.5,16,12):cube;
  const mesh=new T.InstancedMesh(shape,material,rows.length);
  const slot=column?'court-column':color===0xd8ddd5?'court-mullion':high?'west-clerestory':gate?'entry-gate':hanging?'grand-pendant':court?'court-grid-glass':lamp?'west-diffuser':casework?'west-housing':ceiling?'ceiling-panel':
   transom?'transom':pane?'west-vision':block?'lantern':color===glass?'shell':'finish-'+color.toString(16);
  mesh.userData.componentId=slot;
  mesh.userData.glass=color===glass?null:pane||block;
  mesh.userData.lightSource=ceiling||lamp||hanging;
  mesh.userData.instanceIds=rows.map(([x,y,z],i)=>hanging&&y<5?'entry-bowl-'+x:
   slot+'-'+(lamp||casework?(z<1?'n':'s'):i));
  if(ceiling){
   panels=material;
   material.emissive.setHex(color);
   material.emissiveIntensity=.24;
   mesh.userData.lights=rows.map(([x,y,z],i)=>({id:mesh.userData.instanceIds[i],kind:'panel',
    position:[x,y,z],floor:levels[Y.findIndex(top=>top>y)-1],color:null,control:null,group:'west-ceiling'}));
  }
  if(hanging){
   pendant=material;
   material.emissive.setHex(color);
   material.emissiveIntensity=.32;
   mesh.userData.lights=rows.map(([x,y,z],i)=>({id:mesh.userData.instanceIds[i],kind:'pendant',
    position:[x,y,z],floor:y<5?'1':'2',color:null,control:null,group:y<5?'west-entry-hall':'west-stair'}));
  }
  if(lamp){
   diffuser=material;
   material.emissive.setHex(color);
   material.emissiveIntensity=0;
   mesh.userData.lights=rows.map(([x,y,z],i)=>({id:mesh.userData.instanceIds[i],kind:'sconce',
    position:[x,y,z],floor:'outdoor',color:null,control:null,group:'west-entry'}));
  }
  if(pane||block||color===glass)mesh.userData.glazing={
   id:slot,kind:gate?'clear screen':pane?'clear':block?'glass-block':'opaque proxy',
   transmission:block?.24:high?.54:pane?.69:0,collision:high||block?'above reach':pane?'fixed':'solid backing'
  };
  rows.forEach(([x,y,z,w,h,d,a,rx,rz],i)=>{obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,a,rz);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix)});
  mesh.receiveShadow=true;root.add(mesh);
 }
 root.userData.solid=solid;
 root.userData.ramps=ramps;
 root.userData.mapAt=(a,b,y)=>{
  const [x,z]=local(a,b);
  if(y<Y[0]-.5||y>=Y[5])return
  let n=0
  while(n<4&&y>=Y[n+1]-.28)n++
  const stair=contains(core,x,z)
  if(stair){
   for(let i=0;i<4;i++){
    const u=(x-31)/11
    if(Math.abs(y-Y[i]-u*(Y[i+1]-Y[i]))<.65)n=i+(u>.5?1:0)
   }
  }
  const atStair=n>=1&&n<=2&&onGrandStair(x,z)
  const ride=lib.find(x,z)
  if(ride&&(ride.rider||y>=ride.y-.12&&y<ride.y+2.55))n=ride.stop
  else if(!stair&&!atStair&&Math.abs(y-Y[n])>2.35)return
  if(atStair&&x>=split.turn&&Math.abs(z-split.axis)>split.half&&y>=mid-.1)n=2
  if(!within(n,x,z)&&!(n===1&&x>=track&&x<=2&&Math.abs(z-1)<2.3))return
  const floor=sheets[n]
  const room=floor.rooms.find(r=>r.name&&x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  const name=ride?floor.features.find(p=>p.id===ride.id).name:stair?'North stairs':atStair?grand.name:room?.name||floor.floorLabel
  return {name:'Peter J. Shields Library',plans,localizePlan,id:floor.id,room:name,x,z,planAngle:-yaw,liftStops:lib.stops,obstacles:hitRows.concat(solid.filter(p=>p[7]!=='roof').concat(leafRows.filter((_,i)=>!pending[i])))};
 };
 return root;
}
export function contacts(node,store,origin,cx,cz,base,ground){
 supportOrigin=origin
 const lib=node.userData.library
 lib.release?.()
 node.userData.bindDoorContacts(null)
 const release=bindVisitSlab(ground,node,[cx,cz,c,s],[[28,44,13,23],[0,28,-46,44]])
 const releaseEast=bindVisitSlab(ground,node,[cx,cz,c,s],[[92,105,-17.05,-10]])
 lib.bind(store,origin,cx,cz,base)
 const rain=G.sys.rainCovers??=new Map()
 rain.set(node,lib.covers)
 const group=new T.Group()
 node.add(group)
 for(const [a,h,b] of lib.seats){
  const m=new T.Matrix4().makeRotationY(yaw)
  m.setPosition(cx+c*a+s*b,base+h,cz-s*a+c*b)
  addBench(group,m,origin,{get inside(){
   const p=G.player?.pos
   if(!p||Math.abs(p.y-origin.y-base-h)>.57)return false
   const [u,v]=local(p.x-origin.x-cx,p.z-origin.z-cz)
   return Math.abs(u-a)<1.32&&(G.player.seat?.bench?Math.abs(v-b)<.2:v-b>.68&&v-b<1.28)
  }})
 }
 lib.release=()=>{
  node.removeEventListener('removed',lib.release)
  node.remove(group);rain.delete(node);release?.();releaseEast?.()
 }
 node.addEventListener('removed',lib.release)
 const player=G.player?.pos
 if(player)node.userData.animateHall(player.x-origin.x,player.z-origin.z,G.env?.night)
 for(const [x,z,lo,dh] of lib.steps){
  const low=origin.y+base+lo
  store.add(box(origin.x+cx+x*c+z*s,origin.z+cz+z*c-x*s,1.445,5.5,yaw+Math.PI/2,
    low-.32,low,'smooth',{tilt:dh,thick:.32,noGrip:true}))
 }

 const panels=[]
 node.userData.bindDoorContacts((i,v,pending)=>{
  const X=origin.x+cx+track*c+v*s,Z=origin.z+cz-track*s+v*c
  if(!panels[i]&&!pending)panels[i]=store.add(box(X,Z,.06,1.15,yaw,origin.y+base,
   origin.y+base+4.1,'smooth',{noGrip:true,sweepRadius:4.2}))
  const hit=panels[i]
  if(!hit)return
  hit.x=X;hit.z=Z
  hit.lo=origin.y+base+(pending?-10:0)
  hit.top=hit.lo+(pending?0:4.1)
 })
 for(const [x,z,width,run,start,rise,angle] of node.userData.ramps){
  const low=origin.y+base+start;
  store.add(box(origin.x+cx+x*c+z*s,origin.z+cz+z*c-x*s,width/2,run/2,
   yaw+angle,origin.y+base,low,'smooth',{tilt:rise,thick:upper+.2,noGrip:true}));
 }
 for(const [x,y,z,w,h,d,angle=0,kind='wall'] of node.userData.solid)
  store.add(box(origin.x+cx+x*c+z*s,origin.z+cz+z*c-x*s,w/2,d/2,yaw+angle,origin.y+base+y,origin.y+base+y+h,kind,{noGrip:true}));
}
export function surface(a,b,base){
 const [x,z]=local(a,b);
 // The deck above LL is a separate solid, never use that datum
 // below it. Keep exterior arrival on the original ground surface.
 const feet=(G.player?.pos?.y??Infinity)-(supportOrigin?.y??0)-base
 const car=activeShaft?.find(x,z)
 if(car)return base+(car.rider||car.to===null&&feet>=car.y-.12&&feet<car.y+2.55?car.y:-4.58)
 if(feet<-.32&&x>=92&&x<=105&&z>=10&&z<=14)return base-4.2
 if(x>=31&&x<=42&&z>=-20&&z<=-17)return base-4.2
 if(feet<-.32&&(x>=2&&x<=28&&z>=-44&&z<=46||
    x>=-13&&x<=2&&z>=-19&&z<=20||x>=28&&x<=44&&z>=-23&&z<=-13||
    x>=28&&x<=122&&z>=14&&z<=40))return base-4.2
 if(x>=52&&x<=56&&z< -44&&z>=-47.6)return base+Math.min(0,z+46)*.375
 if(x>=0&&x<=28&&z>=-44&&z<=46)return base
 if(x>=28&&x<=89&&(z>=-44&&z<=-13||z>=14&&z<=40)||x>=89&&x<=115&&z>=-41&&z<=40||
    x>=115&&x<=126&&z>=-40&&z<=-28||x>=115&&x<=122&&z>=14&&z<=40)return base
 if(x<0&&x>=foot&&Math.abs(z-1)<9)return base+Math.min(0,x-crest)*rise/run;
 if(x<foot&&x>=apron&&Math.abs(z-1)<2.5)return base-.6+(x-apron)*approachSlope;
}
