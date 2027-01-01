// Berkeley Space Plan vol. 2, sheets II 2.3–2.7 (PDF pp. 25–29).
// https://digicoll.lib.berkeley.edu/record/265181/files/berkeley_space_plan_v2_2.pdf
// https://dac.berkeley.edu/wayfinding/campus-buildings/birge-hall
// Historical room groups fitted to model 17, north sill = (0,0).
// Consolidated bays, stair run, lift position, clearances and finishes inferred.
import * as T from 'three';
import {box as solid,createStore,createSolids} from '../../../mechanics/climb/solids.js';
import {miniature} from './miniatures.js';
import {trackBirgeSlab} from '../regions/us/berkeley/campusFloorMask.js';
import {installLifts} from './libraryLifts.js';

const ids=['B2','B1','G','1','2','3','4','5','6'];
const core={0:'B260 · Research',8:'Sound court'};
const left=-10.8,right=24.6,end=29.8;
const plaster=0xe6e1d1,teal=0x27585b,metal=0x41494a,oak=0xb67845,stone=0xb4afa4;
export function birgeHall(origin,floor,site,yaw,rise){
 const group=new T.Group(),root=new T.Group(),base=origin.y+floor;
 trackBirgeSlab(group);
 const [a,b]=site(0),store=createStore(),body=miniature(),light=miniature(),box=body.boxAt;
 group.position.set(origin.x+a,base,origin.z+b);group.rotation.y=yaw;
 root.rotation.y=-Math.PI/2;group.add(root);group.name='Birge Hall';
 const seats=[],lectureDoors=[];
 const plans=ids.map((id,i)=>({id,y:(i-2)*rise,floorLabel:id,rooms:[],doors:[],furniture:[],features:[]}));
 function contact(x,y,z,w,h,d){
  const [px,pz]=site(-z,x);
  const q=solid(origin.x+px,origin.z+pz,d/2,w/2,yaw,base+y,base+y+h,'smooth',{noGrip:true});
  store.add(q);return q;
 }
 function wall(x,y,z,w,h,d,c=plaster){box(x,y+h/2,z,w,h,d,c);contact(x,y,z,w,h,d)}
 const H=rise-.14;
 for(const [i,f] of plans.entries()){
  const y=f.y,accent=[0x546374,0x48736b,teal,0x804739,0x326178,0x765038,0x4e634c,0x735369,0x536875][i];
  function room(name,x,z,w,d,kind='room'){
   f.rooms.push({id:'birge-'+f.id+'-'+f.rooms.length,name,x,z,w,d,kind});
  }
  function slab(x,z,w,d){box(x+w/2,y-.07,z+d/2,w,.14,d,i<2?0x979f9d:0xc8c2af)}
  // Leave the full shaft and stair voids open, including the underside.
  slab(left,0,right-left,6);
  slab(left,6,1-left,2.6);slab(9,6,1.5,2.6);slab(13.5,6,right-13.5,2.6);
  if(!i)slab(1,6,8,2.6);
  if(i===3){
   slab(left,8.6,right-left,2.6);slab(left,22,right-left,end-22);
   slab(left,11.2,-2-left,10.8);slab(16,11.2,right-16,10.8);
  }else slab(left,8.6,right-left,end-8.6);
  if(i===8)box(6.9,y+H+.07,end/2,right-left,.14,end,plaster);
  // The survey facade owns the glazing. Keep solid contacts at every
  // window and an opaque retaining wall only below street level.
  function perimeter(x,y,z,w,h,d){
   if(i<2)return wall(x,y,z,w,h,d);
   contact(x,y,z,w,h,d);box(x,y+.18,z,w,.36,d,stone);
  }
  for(const x of [left,right])perimeter(x,y,end/2,.14,H,end);
  perimeter(6.9,y,end,right-left,H,.14);
  if(i===2){
   perimeter(-6,y,0,9.6,H,.14);perimeter(12.9,y,0,23.4,H,.14);
   wall(0,y+2.76,0,2.4,H-2.76,.14);
   f.doors.push([0,0,2.4,0]);
   box(0,y+.008,1.45,2.35,.016,2.54,teal);
  }else perimeter(6.9,y,0,right-left,H,.14);
  // Oak waiting bench along the west lobby return, facing the entrance aisle.
  if(i===2){
   for(let j=0;j<4;j++)box(-1.83+j*.14,y+.42,2.1,.126,.08,2.1,oak);
   for(const z of [1.28,2.92])box(-1.62,y+.19,z,.49,.38,.075,metal);
   box(-1.88,y+.72,2.1,.08,.46,2.1,oak);
   contact(-1.62,y,2.1,.58,.46,2.1);
   seats.push({x:-2.1,y,z:-1.52,yaw:0,width:2.1,height:.46});
   f.furniture.push([-1.62,2.1,.58,2.1]);
  }
  // The two landings bypass each other along the north cross corridor.
  room('North stair',1,6,8,2.6,'stairs');room('Elevator',10.5,6,3,2.6,'lift');
  for(const z of [6,8.6]){
   wall(5,y,z,8,H,.12,accent);
   box(5,y+1.14,z,8,.08,.15,oak);
   if(i<8)body.rod(0xc7a264,[1,y+.91,z+(z===6?.11:-.11)],[9,y+.91+rise,z+(z===6?.11:-.11)],.04);
  }
  if(i===0)wall(9,y,7.3,.1,H,2.6);
  if(i===8)wall(1,y,7.3,.1,H,2.6);
  if(i<8)for(let j=0;j<20;j++){
   const h=y+(j+1)*rise/20;
   box(1.2+j*.4,h-.09,7.3,.4,.18,2.5,stone);
   box(1.026+j*.4,h+.002,7.3,.05,.005,2.46,metal);
  }
  function desk(x,z,lab=false){
   contact(x,y,z,2,.85,.86);f.furniture.push([x,z,2,.86]);
   box(x,y+.79,z,2,.09,.86,lab?metal:oak);
   for(const s of [-1,1])box(x+s*.84,y+.37,z,.12,.74,.71,metal);
   box(x,y+.98,z+.12,.06,.34,.09,metal);
   box(x,y+1.24,z+.12,.76,.45,.08,metal);
   box(x,y+1.24,z+.072,.68,.38,.02,0x487487);
   box(x,y+.85,z-.18,.55,.03,.18,0xd8d8cd);
   if(lab)for(let j=0;j<3;j++){
    box(x-.73,y+.93+j*.19,z,.4,.18,.48,0xbabbae);
    box(x-.73,y+.94+j*.19,z-.25,.23,.1,.02,teal);
   }
  }
  // Photo references from Berkeley's Ultracold Atomic Physics group.
  // https://ultracold.berkeley.edu/research/e9-optical-kagome-lattice/
  // https://ultracold.berkeley.edu/research/e8-ultracold-titanium/
  // E9 is documented in B171. E8 spans Campbell LL104 and Birge B123.
  // The B123 subdivision between B113 and B125 and the equipment positions
  // are inferred. These assemblies represent appearances only.
  function optics(roomNo,z){
   const west=roomNo==='B171',s=west?-1:1,x=west?-8.94:22.78;
   const steel=0x969fa9,al=0xd1d6da,black=0x1d2531,slate=0x384250;
   const pos=(u,h,v)=>[x+s*u,y+h,z+v];
   const block=(u,h,v,w,t,d,c)=>box(...pos(u,h,v),w,t,d,c);
   const bar=(c,a,b,r)=>body.rod(c,pos(...a),pos(...b),r);
   const glow=(u,h,v,w,t,d,c)=>light.boxAt(...pos(u,h,v),w,t,d,c);
   const torus=(u,h,v,r,c)=>body.hoop(c,...pos(u,h,v),r,0,Math.PI/2);
   const cabinet=(u,v,n)=>{
    block(u,1,v,.57,2,.55,slate);
    for(let j=0;j<n;j++){
     const h=.22+j*.22;
     block(u-.3,h,v,.048,.204,.5,j%3?steel:black);
     block(u-.33,h,v-.07,.024,.09,.21,black);
     glow(u-.345,h,v-.07,.008,.023,.135,0x549a80);
     for(const t of [.09,.17])bar(black,[u-.33,h,v+t],[u-.37,h,v+t],.03);
    }
   };
   contact(x,y,z,1.55,2.32,2.36);f.furniture.push([x,z,1.55,2.36]);
   block(0,.87,0,1.54,.2,2.35,slate);
   block(0,.98,0,1.55,.035,2.36,steel);
   for(const a of [-1,1]){
    for(const b of [-1,1]){
     bar(black,[a*.6,.04,b*.94],[a*.6,.77,b*.94],.107);
     block(a*.6,.08,b*.94,.29,.11,.29,metal);
     block(a*.73,1.66,b*1.135,.043,1.37,.043,al);
    }
    block(a*.73,2.33,0,.055,.065,2.33,steel);
    block(0,2.33,a*1.135,1.52,.065,.055,al);
    block(a*.73,1.7,0,.025,.036,2.32,slate);
   }
   for(let j=0;j<10;j++)block(0,2.36,j*.24-1.08,1.5,.023,.021,steel);
   for(let j=0;j<14;j++){
    const v=(j%7-3)*.31, u=j<7?.58:-.5;
    const c=[0x22262b,0x225692,0xaa3931,0xc89c3a,0x495461][j%5];
    let prev=[u,2.38,v];
    for(let k=1;k<=8;k++){
     const t=k/8;
     const point=[u+.13*Math.sin(t*6+j),2.38-(.84+j%3*.13)*t,v+.12*Math.sin(t*5)];
     if(j<7||Math.abs(v)>.55)bar(c,prev,point,.009);
     prev=point;
    }
    if(j<7||Math.abs(v)>.55)bar(c,prev,[u,1,v],.009);
   }
   // Utility rail, suspended cable tray and test equipment along the wall.
   for(const v of [-1.42,1.42]){
    block(.08,1.51,v,2.82,.115,.048,steel);
    block(.08,.105,v,2.82,.21,.055,slate);
    for(const u of [-1.04,-.4,.24,.88]){
     block(u,1.51,v*.978,.16,.1,.036,plaster);
     for(const j of [-1,1])block(u+.035*j,1.51,v*.963,.018,.042,.016,black);
    }
    for(const h of [2.45,2.58])block(-.1,h,v*.84,2.92,.043,.043,steel);
   }
   for(const h of [1.06,1.86,2.49])block(1.46,h,.35,.4,.055,1.78,slate);
   for(let j=0;j<4;j++){
    const v=-.31+.44*j;
    block(1.42,2.05,v,.35,.31,.41,j%2?black:steel);
    block(1.24,2.06,v,.024,.14,.28,black);
    for(let k=0;k<3;k++)glow(1.22,2.05,v-.08+.068*k,.013,.047,.016,0x56a697);
    block(1.45,1.4,v,.29,.62,.382,west?0x81998c:0xd7d4c6);
   }
   for(let k=0;k<5;k++){
    const c=[0x355277,0x1e2022,0xa03728,0x666766,0xceb254][k];
    let last=[1.24,2.12,-.19+k*.24];
    for(let j=1;j<=12;j++){
     const t=j/12,next=[1.24-2.36*t,2.12+.44*Math.sin(t*2.1)+k*.036,-.19+.24*k+.23*Math.sin(5*t+k)];
     bar(c,last,next,.012);last=next;
    }
    bar(c,last,[-1.12,2.58,1.19],.012);
   }
   for(const a of [-1,1]){
    block(0,2.39,a*.56,1.5,.055,.095,slate);
    light.boxAt(...pos(0,2.354,a*.56),1.44,.018,.08,0xf5f3e9);
   }
   for(let j=-6;j<=6;j++)for(let k=-10;k<=10;k++)
    block(j*.114,1,k*.108,.013,.004,.013,slate);
   cabinet(1.35,-.94,8);
   contact(x+s*1.35,y,z-.94,.63,2,.56);
   f.furniture.push([x+s*1.35,z-.94,.63,.56]);
   if(west){
    // Perforated optical breadboard, black mirror mounts, silver posts,
    // green optical reflections and suspended leads visible in E9 photos.
    for(let j=0;j<5;j++)for(let k=0;k<8;k++){
     const u=(j-2)*.294,v=(k-3.5)*.265;
     if(Math.abs(v)<.4&&Math.abs(u)<.44)continue;
     const h=1.09+((k*7+j*3)%5)*.061;
     block(u,1.017,v,.155,.036,.115,black);
     bar(al,[u,1.03,v],[u,h,v],.022);
     block(u,h,v,.074,.145,.136,slate);
     torus(u-.045,h,v,.052,al);
     bar((j+k)%3?0x456a7b:0x37b17a,[u-.04,h,v],[u-.053,h,v],.043);
     block(u,h+.09,v,.023,.044,.027,steel);
    }
    for(const a of [-1,1]){
     bar(steel,[0,1.31,0],[0,1.31,a*.41],.082);
     bar(0xad7334,[0,1.31,a*.16],[0,1.31,a*.21],.14);
    }
    bar(steel,[.29,1.31,0],[-.29,1.31,0],.148);
    torus(-.29,1.31,0,.143,al);torus(-.298,1.31,0,.093,0x208467);
    bar(0x205549,[-.297,1.31,0],[-.31,1.31,0],.084);
    for(let k=0;k<8;k++)glow(-.32,1.31+.072*Math.cos(k*.785),.072*Math.sin(k*.785),.017,.014,.014,0x29f588);
   }else{
    // Foil-clad chamber and aluminum struts. Avoid copying the exact
    // apparatus layout from the photo shared by the two E8 locations.
    for(const v of [-.46,.46]){
     block(0,1.22,v,.09,.47,.07,al);
     block(0,1.02,v,.43,.046,.13,slate);
     bar(steel,[0,1.44,0],[0,1.44,v*1.7],.094);
    }
    bar(steel,[0,1.44,0],[0,1.84,0],.14);
    for(let k=0;k<20;k++){
     const t=k*1.81;
     body.bead([al,steel,0xc2c9d2][k%3],...pos(.117*Math.cos(t),1.46+.113*Math.sin(t),.031*k-.3),.115,.12,.113);
    }
    for(const a of [-1,1]){
     bar(al,[0,1.44,a*.31],[0,1.44,a*.39],.173);
     block(-.39,1.07,a*.79,.36,.136,.27,0x9c3228);
     block(-.39,1.142,a*.79,.32,.01,.23,slate);
    }
    bar(0x49658a,[0,1.46,0],[-.275,1.46,0],.128);
    torus(-.28,1.46,0,.131,steel);
    bar(metal,[-.28,1.46,0],[-.66,1.46,0],.038);
   }
  }
  // Door cuts are shared by the plan, partitions and contact index.
  function frontage(x,z,w){
   for(const s of [-1,1]){
    wall(x+s*(w+1.6)/4,y,z,(w-1.6)/2,H,.12);
    box(x+s*(w+1.6)/4,y+.09,z,(w-1.6)/2,.18,.15,metal);
    box(x+s*(w+1.6)/4,y+2.42,z,(w-1.6)/2,.085,.15,accent);
    box(x+s*.8,y+1.14,z,.08,2.28,.17,accent);
   }
   wall(x,y+2.28,z,1.6,H-2.28,.12,accent);
   f.doors.push([x,z,1.6,0]);
  }
  // Transcription of the historical south edge, west to east.
  // The rear core and stairs share part of this run on the lower floors.
  const south=[
   ['B255','B245','B243','B241','B231'],
   ['B157','B145','B143','B141','B131'],
   ['45','31'],['157','131'],['244','245','241','231'],
   ['349','347','345','341','331'],['451','449','447','445','443','441','439','431'],
   ['551','549','547','545','543','541','539','531'],['611','609','607','605','603']
  ][i];
  const north=[['B275','B203'],['B175','B103'],['73','75'],['173','175'],['273','275'],['373','375'],['473','475'],['573','575'],[null,null]][i];
  for(const [x0,x1,z,d,count] of [[left,-2,0,3.9,2],[2,right,0,3.9,4],[left,right,25,end-25,south.length]]){
   const w=(x1-x0)/count;
   for(let j=0;j<count;j++){
    const x=x0+(j+.5)*w,front=z?z:z+d;
    const wc=!z&&x1===right&&j===2;
    const num=z?south[j]:x1===-2?north[j]:null;
    const use=wc?'Restroom':i===8&&!z?'Equipment room':i<5?'Research laboratory':'Physics office';
    room(num?num+' · '+use:use,x-w/2,z,w,d);
    frontage(x,front,w);
    if(j||x0!==left)wall(x-w/2,y,z+d/2,.12,H,d);
    if(!j&&x1===-2)wall(x1,y,z+d/2,.12,H,d);
    if(wc){
     for(const s of [-1,1]){
      wall(x+s*1.45,y,.64,.58,.44,.86,0xfaf8ec);
      box(x+s*1.45,y+.72,.29,.61,.62,.28,0xfaf8ec);
      wall(x+s*.83,y,.93,.08,1.95,1.82,teal);
     }
     wall(x+2.37,y,2.84,.62,.86,1.34,0xf3f2ea);
     box(x+2.67,y+1.54,2.84,.04,.94,1.26,0x92afb2);
     box(x+2.36,y+.87,2.84,.4,.03,.74,0xb9cbcc);
    }else desk(x,z?28.35:1.18,i<5||i===8);
   }
  }
  if(i===2){
   // ODAC ground-floor drinking fountain beside the restroom.
   wall(14.3,y,4.16,.68,.85,.42,metal);
   box(14.3,y+.86,4.16,.62,.035,.37,0xbac8c9);
   box(14.53,y+.93,4.16,.065,.16,.07,metal);
   f.furniture.push([14.3,4.16,.68,.42]);
  }
  for(const s of [-1,1]){
   const x=s<0?-5.6:19.4;
   const west=[['B273','B271','B267','B261','B259','B257'],['B173','B171','B167','B165','B159'],['67','63','59'],['167','165','161','159'],['269','265','261'],['367','365','363','361','359'],['467','465','463','461','459'],['569','567','565','563','561','559'],['615','613']][i];
   const east=[['B219','B225','B229'],['B117','B113','B123','B125','B129A'],['3','3B','29'],['121','123','125','129'],['219','221','225','229'],['319','321','323','325','329'],['417','419','421','423','425','429'],['521','523','525','529'],[]][i];
   const rooms=s<0?west:east,n=rooms.length||3,span=15.3/n;
   for(let j=0;j<n;j++){
    const z=6.7+j*span;
    const experiment=rooms[j]==='B171'?'Optical Kagome lattice':rooms[j]==='B123'?'Ultracold titanium':null;
    room((rooms[j]?rooms[j]+' · ':'')+(experiment||(i<5?'Instrumentation':'Graduate offices')),s<0?left:x,z,5.2,span);
    wall(x+s*2.6,y,z,5.2,H,.12);
    for(const side of [-1,1])wall(x,y,z+span/2+side*(span+1.5)/4,.12,H,(span-1.5)/2);
    f.doors.push([x,z+span/2,0,1.5]);
    if(experiment)optics(rooms[j],z+span/2);
    else desk(x+s*3.45,z+span/2,i<5);
   }
   wall(x+s*2.6,y,22,5.2,H,.12);
  }
  // Sheet II 2.4 shows the same auditorium volume on G and 1.
  // ODAC lists 159 places, front chalkboards, demonstration bench and
  // manual projection screen. Row spacing and equipment positions inferred.
  // https://odac.berkeley.edu/navigating-berkeley/classrooms/birge-50
  if(i===2||i===3){
   room(i===2?'50 · Lecture hall':'50 · Upper volume',-2,11.2,18,10.8);
   for(const x of [-2,16])wall(x,y,16.6,.14,rise,10.8);
   if(i===3){
    for(const z of [11.2,22])wall(7,y,z,18,H,.14);
   }else{
    // Front and rear geometry from the UC Berkeley classroom photograph.
    // https://classrooms.berkeley.edu/sites/default/files/birge50.jpeg
    // Aisle spacing, rake, exact row counts and colours are estimates.
    for(const x of [0,14]){
     frontage(x,11.2,4);
     for(const side of [-1,1]){
      // Double leaves swing into the hall. The same hinge pose drives
      // the leaf mesh and the collision rectangle in the campus frame.
      const hinge=new T.Group(),panel=miniature();
      hinge.position.set(x+.8*side,0,11.2);root.add(hinge);
      panel.boxAt(-side*.4,1.12,0,.79,2.24,.065,0x4b545d);
      for(const face of [-1,1]){
       panel.boxAt(-side*.4,.96,.057*face,.73,.065,.048,metal);
       panel.boxAt(-side*.4,2.14,.052*face,.36,.08,.036,0x353434);
       panel.boxAt(-side*.45,1.49,.036*face,.2,.24,.01,0x998670);
      }
      panel.mesh(hinge);
      const [px,pz]=site(-11.2,x+.4*side);
      const q=solid(origin.x+px,origin.z+pz,.034,.4,yaw,base,base+2.24,'smooth',{noGrip:true,sweepRadius:1.4});
      store.add(q);lectureDoors.push({x,side,hinge,q,angle:0});
      box(x+side*.86,1.15,11.3,.12,2.3,.15,0x183453);
      box(x+side*.88,1.1,11.4,.095,.14,.06,metal);
     }
     box(x,2.29,11.3,1.86,.11,.15,0x183453);
     light.boxAt(x,2.51,11.31,.45,.19,.05,0x449a74);
    }
    wall(7,0,11.2,10,rise,.14);
    wall(7,0,22,18,rise,.14);
    const maple=0xb18441,board=0x49321e,ink=0x1c1b1a;
    for(const [x,w] of [[3.14,3.19],[7,4.46],[10.86,3.19]]){
     box(x,1.48,11.34,w,1.53,.13,maple);
     box(x,1.48,11.42,w-.13,1.37,.055,board);
     box(x,.75,11.5,w,.06,.28,maple);
     box(x,.8,11.54,.21,.035,.05,plaster);
    }
    for(const side of [-1,1]){
     box(7+side*2.21,2.45,11.49,.15,3.49,.2,maple);
     box(7+side*3.4,5.17,11.64,.42,.74,.46,ink);
     box(7+side*3.4,5.17,11.88,.35,.65,.04,0x333335);
     box(7+side*5.41,2.1,11.35,.12,.17,.1,0xa33c26);
    }
    box(7,5.61,11.56,4.95,.13,.24,ink);
    box(7,4,11.6,4.32,3.2,.055,ink);
    box(7,3.91,11.64,4.19,2.8,.04,0xf3efe6);
    for(const [x,z,w] of [[6.34,13,2.76],[9.39,12.55,3.34]]){
     wall(x,0,z,w,.9,.83,0x996426);
     box(x,.94,z,w+.09,.09,.94,ink);
     for(let k=-1;k<=1;k++)box(x+k*w/3,.48,z+.426,w/3-.05,.73,.035,maple);
     f.furniture.push([x,z,w,.83]);
    }
    box(5.65,1.02,13,.64,.095,.42,metal);
    body.rod(metal,[7.2,.98,13],[7.2,1.52,13],.029);
    body.rod(metal,[7.2,1.52,13],[6.87,1.52,13],.029);
    box(6.87,1.46,13,.14,.13,.15,stone);
    for(const x of [9.56,10.48])box(x,1.1,12.55,.83,.24,.55,oak);
    // Three banks with continuous stepped aisles and front safety rails.
    for(const [cx,n] of [[-.33,4],[7,12],[14.33,4]]){
     const w=n*.69;
     box(cx,.85,14.04,w,.047,.047,metal);
     for(const s of [-1,1])wall(cx+s*w/2,0,14.04,.047,.85,.047,metal);
     contact(cx,0,14.04,w,.85,.047);
    }
    for(let row=0;row<8;row++){
     const z=14.76+row*.88,h=.185*(row+1);
     box(7,h/2,z,17.84,h,.88,row%2?0x94877a:0x998c7f);
     box(7,h,z-.42,17.84,.012,.04,metal);
     for(const [cx,n] of [[-.33,row?4:3],[7,12],[14.33,4]]){
      contact(cx,0,z,n*.69,h+.94,.62);
      f.furniture.push([cx,z,n*.69,.62]);
      box(cx,h+.25,z,n*.69,.085,.11,metal);
      for(let j=0;j<n;j++){
       const a=cx+(j-(n-1)/2)*.69;
       box(a,h+.21,z,.095,.42,.13,metal);
       box(a,h+.45,z,.54,.12,.47,0x583041);
       box(a,h+.7,z+.24,.55,.53,.071,0x996732);
       box(a,h+.7,z+.196,.51,.46,.03,0x693847);
       box(a+.29,h+.6,z,.05,.36,.36,metal);
       box(a+.16,h+.8,z-.19,.39,.052,.32,0xecc581);
       box(a+.29,h+.8,z+.05,.13,.052,.24,0xecc581);
      }
     }
    }
    box(7,.74,21.85,17.84,1.48,.3,stone);
   }
  }else if(i===1||i>=4&&i<=7){
   // Sheets II 2.3, 2.5–2.6. West and east banks open onto their respective
   // corridors. Current conference uses supersede the older directory.
   // https://physics.berkeley.edu/administration/building-support-services/room-reservation-resources-procedures
   const banks=i===1?[['B168','B144','B142'],['B124','B140']]:[
    [['260'],['226','228','230']],
    [['366','364','360'],['326','328','330']],
    [['468','448'],['426','428','430']],
    [['566','564','546'],['524','526','542']]
   ][i-4];
   for(const z of [11.2,22])wall(7,y,z,18,H,.14);
   wall(7,y,16.6,.14,H,10.8);
   for(const [bank,nums] of banks.entries()){
    const x=bank?11.5:2.5,edge=bank?16:-2;
    const depths=nums.length===1?[10.8]:nums.length===2?[5.4,5.4]:
     i===6?[2.7,2.7,5.4]:[3.6,4.2,3];
    let start=11.2;
    for(const [j,num] of nums.entries()){
     const d=depths[j],z=start+d/2;
     const places=num==='328'?16:num==='468'?20:0;
     const label=places?'Conference room':num==='260'?'Teaching laboratory':num==='430'?'Classroom':num==='366'?'Group library':i<=4?'Laboratory':'Physics office';
     room(num+' · '+label,x-4.5,start,9,d);
     if(j)wall(x,y,start,9,H,.12);
     for(const s of [-1,1])wall(edge,y,z+s*(d+1.5)/4,.14,H,(d-1.5)/2);
     wall(edge,y+2.24,z,.14,H-2.24,1.5,accent);
     f.doors.push([edge,z,0,1.5]);
     if(places){
      const length=places===20?6.3:5.3;
      wall(x,y,z,length,.77,1.22,oak);
      f.furniture.push([x,z,length,1.22]);
      for(const s of [-1,1])for(let k=0;k<places/2;k++){
       const a=x+length*((k+.5)/(places/2)-.5);
       box(a,y+.25,z+s*1.04,.09,.5,.09,metal);
       box(a,y+.48,z+s*1.04,.5,.1,.49,teal);
       box(a,y+.74,z+s*1.28,.5,.57,.08,teal);
      }
      box(7+(bank?.11:-.11),y+1.54,z,.08,1.3,2.18,metal);
     }else if(num==='430'){
      box(x,y+1.62,start+.12,6,1.42,.08,teal);
      for(const dx of [-2.1,0,2.1])for(const dz of [-.65,1.1])desk(x+dx,z+dz);
     }else{
      for(const dz of d>6?[-3,0,3]:[0])for(const dx of [-1.75,1.75])desk(x+dx,z+dz,i<=4);
      if(num==='366')for(let k=0;k<5;k++){
       wall(x,y+.43*k,start+.31,7,.06,.5,oak);
       for(let j=0;j<30;j++)box(x-3.2+j*.22,y+.21+.43*k,start+.31,.19,.33,.36,[teal,metal,oak][(j+k)%3]);
      }
     }
     start+=d;
    }
   }
  }else{
   room(core[i],-2,11.2,18,10.8);
   for(const x of [-2,16])wall(x,y,16.6,.14,H,10.8);
   for(const z of [11.2,22])frontage(7,z,18);
   if(i!==8)for(const x of [1,4.6,9.4,13])for(const z of [13.6,16.6,19.6])desk(x,z,true);
  }
  for(const z of [5,9.9,13.4,18.8,23.5,27.4])for(const x of [-4,0,6,12,17.6]){
   if(z===5||z===9.9||z===23.5)box(x,y+.004,z,4,.008,.095,accent);
   if(i===2&&x>-2&&x<16&&z>11.2&&z<22)continue;
   light.boxAt(x,y+H-.04,z,1.36,.065,.36,0xfff6dc);
  }
  room(i===2?'Birge lobby':'Corridor',left,0,right-left,end,'hall');
 }
 const lift=installLifts({T,root,wall,box,zone(){},base,plans,fittedJambs:true,
  liftBanks:[{id:'birge-north',xs:[12],z:8.6,dir:1,levels:['G',...ids.filter(id=>id!=='G')]}]});
 lift.bind((x,z,d)=>contact(x,-2*rise,z,1.56,9*rise,d));
 // Fit the northeast return to the angled survey edge without moving
 // the sill, circulation or elevator. Only the outer skin and slab touch it.
 const skin=body.mesh(root),pos=skin.geometry.attributes.position;
 for(let j=0;j<pos.count;j++){
  const x=pos.getX(j),z=pos.getZ(j);
  if(x>11.48&&z<.8)pos.setZ(j,Math.max(z,(x-11.48)*.047+.02));
 }
 light.mesh(root).material.emissive.setHex(0xffedc6);
 const nearest=h=>plans[Math.max(0,Math.min(8,Math.round((h-base)/rise)+2))];
 return {group,store,solids:createSolids([store]),floor,seats,sweepEntry:true,drop:2*rise,totalHeight:7*rise,
  contains:(u,v)=>u<=0&&u>=-end&&v>=left&&v<=right,
  track(u,v,h,inside){
   lift.tick(v,-u,h-base,inside);
   for(const leaf of lectureDoors){
    const {x,side,hinge,q}=leaf;
    const near=Math.abs(h-base)<1.3&&Math.abs(v-x)<1.76&&Math.abs(-u-11.2)<2.25;
    const t=Math.min(1,Math.max(0,leaf.angle+(near?.18:-.09)));
    if(t===leaf.angle)continue;
    leaf.angle=t;hinge.rotation.y=side*t*Math.PI/2;
    const [px,pz]=site(-11.2-.4*Math.sin(t*Math.PI/2),x+side*(.8-.4*Math.cos(t*Math.PI/2)));
    q.x=origin.x+px;q.z=origin.z+pz;
    q.c=Math.cos(yaw+hinge.rotation.y);q.s=Math.sin(yaw+hinge.rotation.y);
   }
  },
  floorAt(u,v,h=base){
   // Keep feet on the same rake as the drawn treads. The front
   // crossover remains at entry grade and the top is below F1.
   if(v>-2&&v<16&&-u>=14.32&&-u<22&&h-base<2.38)
    if(h-base>-.65)return floor+.185*Math.min(8,1+Math.floor((-u-14.32)/.88));
   const car=lift.surface(v,-u,null,h-base);
   if(car!=null)return floor+car;
   if(v>1&&v<9&&-u>6&&-u<8.6){
    const t=(v-1)/8,k=Math.max(-2,Math.min(5,Math.round((h-base)/rise-t)));
    return floor+(k+t)*rise;
   }
   return floor+nearest(h).y;
  },
  mapAt(u,v,h=base){
   const f=v>-2&&v<16&&-u>11.2&&-u<22&&h-base>-.65&&h-base<2.38?plans[2]:nearest(h),r=f.rooms.find(r=>v>=r.x&&v<=r.x+r.w&&-u>=r.z&&-u<=r.z+r.d);
   return {plans,id:f.id,name:'Birge Hall',room:r?.name||'North entrance',x:v,z:-u,planAngle:Math.PI/2-yaw,liftStops:lift.stops};
  },
  dispose(){lift.dispose();group.removeFromParent();root.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();m.dispose?.()}})}
 };
}
