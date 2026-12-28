// UC Davis CAAN 3390. Estimated west wing from the visitor plan, not survey data.
// https://library.ucdavis.edu/floor-map-shields/  •  https://campusmap.ucdavis.edu/
import * as T from 'three';
import {box} from '../../climb/solids.js';
import {westHall,upper,mid,split,onGrandStair} from './davisGrandStair.js';
import {furnishings} from './davisFurnishings.js';
import {bank,westPlans} from './davisPlans.js';
import {t} from '../../i18n.js';
// Interior track clears the pier back (+.34) and both exterior sconces.
const track=.48;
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
 function wing(x0,x1,z0,z1,h){
  const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;
  wall(stone,x,z,w,d,h,-.1);
  put(band,x,h,z,w+.35,.36,d+.35);
  put(0x948e83,x,h+.16,z,w-1,.2,d-1);
  for(let j=2;j<h-1;j+=4.3)for(const side of [-1,1]){
   for(let i=x0+2;i<x1-1;i+=4)put(glass,i,j,z+side*d/2,2.5,2,.15);
   for(let i=z0+2;i<z1-1;i+=4)put(glass,x+side*w/2,j,i,.15,2,2.5);
  }
 }
 wing(28,89,-44,-13,15);wing(28,89,14,40,17.6);
 wing(89,115,-41,40,14);wing(115,126,-40,-28,14);wing(115,122,14,40,14);
 // Quad elevation. Recessed threshold, curved lantern and continuous concrete fins.
 westHall({root,put,wall,solid,ramps,ivory,oak,metal,mint});
 put(band,14.8,17.95,1,27,.4,90.5);
 for(const side of [-1,1]){
  // Split the podium around the vision lights. One continuous contact behind the mullions.
  solid.push([2,0,side*25+1,.6,5.4,40]);
  put(stone,2,.42,side*25+1,.6,.84,40);
  put(stone,2,4.88,side*25+1,.6,1.04,40);
  wall(stone,14.75,1+side*44.8,26.5,.4);
  wall(stone,.1,1+side*4,.48,3,6);
  wall(stone,1,1+side*5.3,2,.42,6);
  for(let i=0;i<6;i++){
   const z=1+side*(8.35+i*6.6);
   for(const y of [2.6,7,11.4,15.4]){
    const clear=y===2.6||(y===7&&i<2);
    put(clear?0xa4c9ca:glass,1.51,y,z,.24,y===2.6?3.54:y>14?2.15:3.5,clear?6.29:6.15);
    for(let k=-2;k<=2;k++)put(metal,1.33,y,z+k*1.17,.15,3.5,.09);
    for(const k of [-1.35,.87])put(metal,1.23,y+k,z,.45,.15,6.2);
   }
   put(stone,1.18,8.8,z+side*3.13,1.03,18,.65);
  }
  put(metal,.08,2.25,1+side*2.37,.6,4.5,.22);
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
 root.userData.bindDoorContacts=sync=>{
  syncDoor=sync;
  leaves.forEach((door,i)=>sync(i,door.position.z));
 };
 let diffuser,pendant,panels;
 root.userData.animateHall=(x,z,night=0)=>{
  // Estimated response to World dusk. Shared falloff across the threshold.
  const dusk=Math.min(1,Math.max(0,Number(night)||0));
  const [u,v]=local(x-root.position.x,z-root.position.z);
  const nearby=Math.min(1,Math.max(0,(40-Math.hypot(u,v-1))/16));
  if(pendant)pendant.emissiveIntensity=.32+.64*dusk;
  if(panels)panels.emissiveIntensity=.24+.52*dusk;
  if(diffuser)diffuser.emissiveIntensity=1.25*dusk;
  spill.intensity=12*dusk*nearby;
  wash.intensity=(4+17*dusk)*nearby;
  const open=Math.max(0,Math.min(1,(6-Math.hypot(u,v-1))/3));
  leaves.forEach((door,i)=>{
   door.position.z=1+(2*i-1)*(1.15+2.28*open);
   syncDoor?.(i,door.position.z);
  });
 };
 // Public part of level one. Keep staff spaces and other floors closed.
 put(mint,14,-.14,1,28,.28,90);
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
 for(let z=-42;z<46;z+=3)put(0x859f90,15,.008,z,25,.01,.033);
 for(let x=3;x<28;x+=3)put(0x859f90,x,.008,1,.033,.01,89);

 for(const side of [-1,1]){
  const span=2-crest,mid=crest+span/2,n=Math.ceil(span/2);
  const rail=0xc9ceca,edge=1+side*8.8;
  wall(stone,mid,edge,span,.35,.6,-.6);
  for(const y of [.24,.48,.72,1])put(rail,mid,y,edge,span,y===1?.06:.034,.055);
  for(let i=0;i<=n;i++)put(rail,crest+i*span/n,.5,edge,.065,1,.065);
  // Cast cheek walls return into raised planting beds outside the handrails.
  const bed=1+side*9.96;
  wall(0xada597,foot+2.15,bed,4.3,1.85,1.24,-.6);
  put(0x65584a,foot+2.15,.646,bed,4.07,.032,1.62);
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
 // Keep the dock and the stair bank closed until their routes are registered.
 wall(ivory,15,16,26,.3,soffitY);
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
    position:[x,y,z],floor:'1',color:null,control:null,group:'west-ceiling'}));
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
  if(y< -1||y>=9.8)return;
  const atStair=onGrandStair(x,z);
  // The two return runs are drawn on F2. Change sheets at their common
  // landing, in either direction, only while on the raised stair surface.
  const returning=atStair&&x>=split.turn&&Math.abs(z-split.axis)>split.half&&y>=mid-.1;
  const upstairs=returning||(y>=upper-.32&&x>1.6&&x<28&&z>=bank.wall&&z<21);
  const floor=upstairs?second:first;
  const end=upstairs&&landings.find(p=>Math.abs(x-p.x)<(split.end-split.turn)/2&&
   (returning||Math.abs(z-p.z)<1.1)&&(z-split.axis)*(p.z-split.axis)>0);
  const room=floor.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d);
  if(!upstairs&&!room&&!atStair)return;
  const reader=upstairs&&floor.features.find(f=>f.id==='reader');
  const atReader=reader&&Math.abs(z-reader.z)<1.1&&x>reader.x-2.1&&x<reader.x+.44;
  const atBank=x>bank.face[0]-1&&x<bank.face[1]+1&&z>=bank.wall&&z<bank.wall+2.7;
  const name=end?end.name:atStair?grand.name:atBank?t('davis.liftLanding','Elevator landing'):
   atReader?reader.name:
   room?.name||t('davis.landing','Second-floor landing');
  return {name:'Peter J. Shields Library',plans,localizePlan,id:floor.id,room:name,x,z,planAngle:-yaw,obstacles:solid};
 };
 return root;
}
export function contacts(node,store,origin,cx,cz,base){
 const panels=[-1,1].map(side=>store.add(box(origin.x+cx+track*c+(1+side*1.15)*s,
  origin.z+cz-track*s+(1+side*1.15)*c,.06,1.15,yaw,origin.y+base,origin.y+base+4.1,'smooth',{noGrip:true,sweepRadius:4})));
 node.userData.bindDoorContacts((i,v)=>{
  panels[i].x=origin.x+cx+track*c+v*s;
  panels[i].z=origin.z+cz-track*s+v*c;
 });
 for(const [x,z,width,run,start,rise,angle] of node.userData.ramps){
  const low=origin.y+base+start;
  store.add(box(origin.x+cx+x*c+z*s,origin.z+cz+z*c-x*s,width/2,run/2,
   yaw+angle,origin.y+base,low,'smooth',{tilt:rise,thick:upper+.2,noGrip:true}));
 }
 for(const [x,y,z,w,h,d,angle=0] of node.userData.solid)
  store.add(box(origin.x+cx+x*c+z*s,origin.z+cz+z*c-x*s,w/2,d/2,yaw+angle,origin.y+base+y,origin.y+base+y+h));
}
export function surface(a,b,base){
 const [x,z]=local(a,b);
 if(x>=0&&x<28&&z>=-44&&z<=46)return base;
 if(x<0&&x>=foot&&Math.abs(z-1)<9)return base+Math.min(0,x-crest)*rise/run;
 if(x<foot&&x>=apron&&Math.abs(z-1)<2.5)return base-.6+(x-apron)*approachSlope;
}
