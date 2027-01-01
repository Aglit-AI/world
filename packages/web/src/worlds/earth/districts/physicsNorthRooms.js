// Annex, west threshold. Room uses from physics.berkeley.edu/administration/
// building-services/facilities-access and building-support-services/room-reservation-resources-procedures.
// ODAC Physics Building guide for basement, restrooms and lift. Arrangement,
// furnishings and remaining room uses inferred. Match physicsNorth.js window pitch.
import * as T from 'three';
import {box as solid,createStore,createSolids} from '../../../mechanics/climb/solids.js';
import {miniature} from './miniatures.js';
import {installLifts} from './libraryLifts.js';

export function physicsNorthRooms(origin,floor,site,yaw){
 const group=new T.Group(),root=new T.Group(),base=origin.y+floor;
 const [a,b]=site(0),store=createStore(),body=miniature(),light=miniature(),box=body.boxAt;
 group.position.set(origin.x+a,base,origin.z+b);group.rotation.y=yaw;
 root.rotation.y=-Math.PI/2;group.add(root);group.name='Physics North';
 const rise=5.42,H=rise-.16,ids=['B','1','2','3'],seats=[];
 const plans=ids.map((id,i)=>({id,y:(i-1)*rise,floorLabel:id,estimated:true,rooms:[],doors:[],furniture:[],features:[]}));
 const plaster=0xe5dfcc,oak=0xb78048,metal=0x40494b,stone=0xbdb6a8;
 function contact(x,y,z,w,h,d){
  const [px,pz]=site(-z,x);
  const q=solid(origin.x+px,origin.z+pz,d/2,w/2,yaw,base+y,base+y+h,'smooth',{noGrip:true});
  store.add(q);return q;
 }
 function wall(x,y,z,w,h,d,c=plaster){box(x,y+h/2,z,w,h,d,c);contact(x,y,z,w,h,d)}
 const uses=[
  ['Instrument storage','Restroom','Materials lab','Equipment store','Optics benches','Workshop'],
  ['102 · Student shop','Restroom','151 · Shipping and receiving','Instrument benches','Study room','Project lab'],
  ['Teaching lab','Tutorial room','Student commons','Electronics lab','Study room','Optics lab'],
  ['Graduate study','Reading room','Faculty offices','Theory seminar','Research office','375 · Conference room']
 ];
 for(const [i,f] of plans.entries()){
  const y=f.y,accent=[0x537066,0x305359,0x3e5b78,0x864938][i];
  function room(name,x,z,w,d,kind='room'){
   f.rooms.push({id:'pn-'+f.id+'-'+f.rooms.length,name,x,z,w,d,kind});
  }
  function slab(x,z,w,d){box(x+w/2,y-.08,z+d/2,w,.16,d,i?0xcac5b6:0x949899)}
  slab(-26,0,52,10);slab(-26,10,20,2.6);slab(6,10,4,2.6);slab(13,10,13,2.6);
  slab(-26,12.6,52,11.4);
  if(!i)slab(-6,10,12,2.6);
  if(i===3)box(0,y+H+.08,12,52,.16,24,plaster);
  const perimeter=i?contact:wall;
  for(const s of [-1,1]){
   perimeter(26*s,y,12,.15,H,24);
   if(i===1)perimeter(13.6*s,y,.09,24.8,H,.14);
  }
  if(i!==1)perimeter(0,y,.09,52,H,.14);
  perimeter(0,y,23.93,52,H,.14);
  if(i===1)f.doors.push([0,0,2.4,0]);
  room('West lobby',-4,0,8,7,'hall');
  // Read from the west, where local +X is on the viewer's left.
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;
  const ink=canvas.getContext('2d');
  ink.fillStyle='#143d42';ink.fillRect(0,0,1024,256);
  ink.fillStyle='#f4d189';ink.font='bold 55px sans-serif';ink.textAlign='center';
  ink.fillText('PHYSICS NORTH    /    '+f.id,512,79);
  ink.fillStyle='#fff8e9';ink.font='38px sans-serif';
  ink.fillText(['Instrument storage     •     Restrooms','151 Receiving     •     Restrooms     •     102 Shop','Student commons     •     Teaching lab','375 Conference room     •     Graduate study'][i],512,150,945);
  ink.font='bold 34px sans-serif';
  ink.fillText((i?'←  Downstairs     ':'')+'←  Elevator'+(i<3?'      Upstairs  →':''),512,219);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const panel=new T.Mesh(new T.PlaneGeometry(5.6,1.4),new T.MeshBasicMaterial({map:texture}));
  panel.rotation.y=Math.PI;panel.position.set(0,y+1.88,9.91);root.add(panel);
  room('Main stair',-6,10,12,2.6,'stairs');room('Elevator',10,10,3,2.6,'lift');
  for(const z of [10,12.6]){
   wall(0,y,z,12,H,.12,accent);
   if(i<3)body.rod(0xc7a264,[-6,y+.91,z+(z===10?.11:-.11)],[6,y+.91+rise,z+(z===10?.11:-.11)],.04);
  }
  if(!i)wall(6,y,11.3,.12,H,2.6);
  if(i===3)wall(-6,y,11.3,.12,H,2.6);
  if(i<3)for(let j=0;j<32;j++){
   const h=y+(j+1)*rise/32,x=-6+(j+.5)*.375;
   box(x,h-.09,11.3,.375,.18,2.5,stone);
   box(x-.16,h+.003,11.3,.045,.008,2.5,metal);
  }
  function table(x,z,w){
   box(x,y+.79,z,w,.1,1,oak);
   for(const s of [-1,1])box(x+s*(w/2-.13),y+.37,z,.09,.75,.86,metal);
   contact(x,y,z,w,.84,1);f.furniture.push([x,z,w,1]);
  }
  function chair(x,z,dir=1){
   box(x,y+.45,z,.53,.1,.5,accent);box(x,y+.71,z+.23*dir,.53,.52,.08,accent);
   box(x,y+.21,z,.09,.42,.09,metal);box(x,y+.04,z,.43,.07,.42,metal);
   contact(x,y,z,.53,.5,.5);seats.push({x:-z,y,z:x,yaw:dir===1?0:Math.PI,width:.53,height:.5});
   f.furniture.push([x,z,.53,.5]);
  }
  // Separate the entrance cross passage from the two banks of rooms.
  for(const [k,[lo,hi,back]] of [[-26,-12,0],[-12,-4,0],[4,26,0],[-26,-9,1],[-9,8,1],[8,26,1]].entries()){
   const z=back?16:0,edge=back?16:7,w=hi-lo,c=(hi+lo)/2,d=back?8:7,name=uses[i][k];
   const wc=name==='Restroom';
   room(name,lo,z,w,d,wc?'restroom':'room');
   if(lo!==-26)wall(lo,y,z+d/2,.12,H,d);
   if(hi===-4)wall(hi,y,z+d/2,.12,H,d);
   for(const s of [-1,1]){
    wall(c+s*(w+2)/4,y,edge,(w-2)/2,H,.14);
    box(c+s*1.03,y+1.32,edge,.1,2.64,.23,oak);
   }
   wall(c,y+2.65,edge,2,H-2.65,.14);
   box(c,y+2.69,edge,2.16,.14,.24,oak);
   f.doors.push([c,edge,2,0]);
   light.boxAt(c,y+H-.1,z+d/2,3,.09,.48,0xfff7dc);
   if(wc){
    for(const x of [-10.5,-7.6]){
     wall(x,y,1.16,1,.45,1.24,0xf4f3e9);
     box(x,y+.72,.52,.83,.67,.36,0xf4f3e9);
     wall(x-1.34,y,1.58,.08,2.15,3,accent);
     wall(x+.85,y,3,.97,2.15,.08,accent);
     body.rod(metal,[x-1.21,y+.85,.5],[x-1.21,y+.85,1.9],.045);
    }
    wall(-4.65,y,4.9,1,.86,2,0xf7f4ee);box(-4.12,y+1.53,4.9,.06,.91,2,0xa5c1c7);
    continue;
   }
   const board=back?23.79:.23;
   box(c,y+1.7,board,Math.min(w-2,7),1.65,.08,0x21453f);
   box(c,y+.85,board+(back?-.09:.09),Math.min(w-2,7),.08,.22,oak);
   if(name.startsWith('375')){
    for(let r=0;r<7;r++)for(let n=0;n<7;n++)chair(c+(n-3)*1.28,17.3+r*.92,-1);
    table(c-6,18,1.8);
   }else if(/storage|store|Shipping/.test(name)){
    for(const x of [lo+2,hi-2])for(const t of [1.7,4.5]){
     wall(x,y,z+t,2.4,2.1,1,metal);
     for(let n=0;n<3;n++)box(x,y+.39+n*.68,z+t+.53,2.25,.59,.08,oak);
    }
    table(c-2.7,z+5.7,3);
   }else{
    for(const x of [lo+w*.24,hi-w*.24])for(const t of [1.7,4.6]){
     table(x,z+t,Math.min(4,w*.32));chair(x,z+t+.94);
     if(/lab|shop|benches/i.test(name)){
      box(x,y+1.13,z+t,.82,.57,.55,metal);box(x,y+1.14,z+t+.28,.53,.36,.03,0x669c91);
      for(const s of [-1,1])box(x+s*.31,y+.98,z+t+.31,.07,.07,.05,oak);
     }
    }
   }
  }
  room('Cross corridor',-26,7,52,9,'hall');
  for(const x of [-21,-14,-7,0,7,14,21])for(const z of [8.5,14.2])
   light.boxAt(x,y+H-.07,z,2,.1,.4,0xfff7dc);
 }
 const lift=installLifts({T,root,wall,box,zone(){},base,plans,fittedJambs:true,
  liftBanks:[{id:'physics-north',xs:[11.5],z:12.6,dir:1,levels:['1','B','2','3']}]});
 lift.bind((x,z,d)=>contact(x,-rise,z,1.56,4*rise,d));
 body.mesh(root);light.mesh(root).material.emissive.setHex(0xffedc6);
 const nearest=h=>plans[Math.max(0,Math.min(3,Math.round((h-base)/rise)+1))];
 return {group,store,solids:createSolids([store]),floor,seats,sweepEntry:true,drop:rise,totalHeight:3*rise,
  contains:(u,v)=>u<=0&&u>=-24&&Math.abs(v)<=26,
  track(u,v,h,inside){lift.tick(v,-u,h-base,inside)},
  floorAt(u,v,h=base){
   const car=lift.surface(v,-u,null,h-base);
   if(car!=null)return floor+car;
   if(v>-6&&v<6&&-u>10&&-u<12.6){
    const t=(v+6)/12,k=Math.max(-1,Math.min(1,Math.round((h-base)/rise-t)));
    return floor+(k+t)*rise;
   }
   return floor+nearest(h).y;
  },
  mapAt(u,v,h=base){
   const f=nearest(h),r=f.rooms.find(r=>v>=r.x&&v<=r.x+r.w&&-u>=r.z&&-u<=r.z+r.d);
   return {plans,id:f.id,name:'Physics North',room:r?.name||'West lobby',x:v,z:-u,planAngle:Math.PI/2-yaw,liftStops:lift.stops};
  },
  dispose(){lift.dispose();group.removeFromParent();root.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.map?.dispose();m.material.dispose();m.dispose?.()}})}
 };
}
