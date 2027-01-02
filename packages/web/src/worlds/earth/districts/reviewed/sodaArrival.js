import {addSodaPlans} from './sodaPlans.js';
import {addBench} from '../../benches.js';
import {box,doorLeaf} from '../../../../mechanics/climb/solids.js';

// Portal stations are shared with sodaGrounds. Public landing extents and
// reveal depth are estimates, not a surveyed continuation into the labs.
export const sodaRooms=new WeakMap();
// Shared with arcade.js. The historical EECS L3 plan has west at the top.
// https://people.eecs.berkeley.edu/~sequin/soda/f3.flpl.gif
// https://esg.eecs.berkeley.edu/av-facilities-and-services-by-room/
// https://coeesg.wpengine.com/av-facilities-and-services-by-room/soda310/
// Fitted public excerpt. No working lift or through access to the labs.
export const lobbyCut={start:5.3,depth:15,north:-10,south:5};
const depth=8,half=1.94,door=3.15;
// Estimated west offset pivots let the two powered leaves fold beyond
// square into the existing reveal. East keeps its original hinge and throw.
const pivot=e=>e.level===3?door-.14:door;
const swing=(e,f)=>(e.level===3?2.08:1.54)*f*f*(3-2*f);
const height=(e,t)=>e.grade+(e.dir<0?.15+.116*Math.min(t,3.2)+.25*Math.max(0,Math.min(t,depth)-3.2):.08);
const source=['https://people.eecs.berkeley.edu/~sequin/soda/f3.flpl.gif',
 'https://people.eecs.berkeley.edu/~sequin/BUILDINGS/Soda%20Hall_4thFloor%20Renovation.pdf'];

export function sodaArrival(T,scene,p,trim,tile){
 const [[c,s]]=p.placement.rotation,base=p.placement.base-96,yaw=Math.atan2(s,c);
 const glass=new T.MeshStandardMaterial({color:0x81afb4,roughness:.24,transparent:true,opacity:.28,
   side:T.DoubleSide,depthWrite:false});
 const dark=0x263638,frame=new T.MeshStandardMaterial({color:dark,roughness:.42,metalness:.5});
 const {start,depth:end,north,south}=lobbyCut;
 const eastWest=[],obstacles=[],chairs=[],room={inside:false};
 let registered=false;
 const lights=[],hardware=[],plans=[],cube=new T.BoxGeometry();
 const panel=(parent,material,x,y,z,w,h,d)=>{
   const mesh=new T.Mesh(cube,material);mesh.scale.set(w,h,d);mesh.position.set(x,y,z);
   parent.add(mesh);return mesh;
 };
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=64;
 const ctx=canvas.getContext('2d');ctx.font='bold 48px sans-serif';ctx.textAlign='center';
 ctx.fillStyle='#eee9d8';ctx.fillText('S O D A   H A L L',256,51);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const letters=new T.MeshStandardMaterial({map,alphaTest:.45,roughness:.46});
 // ODAC documents the ISA at both powered pairs. Keep the plaque on
 // the fixed sidelight jamb, clear of the swing and readable from outside.
 const symbol=document.createElement('canvas');symbol.width=symbol.height=128;
 const ink=symbol.getContext('2d');
 ink.fillStyle='#215585';ink.fillRect(0,0,128,128);
 ink.strokeStyle=ink.fillStyle='white';ink.lineWidth=9;
 ink.beginPath();ink.arc(47,21,10,0,2*Math.PI);ink.fill();
 ink.beginPath();ink.moveTo(47,35);ink.lineTo(51,68);ink.lineTo(83,68);
 ink.lineTo(98,98);ink.lineTo(110,93);ink.moveTo(49,50);ink.lineTo(76,50);ink.stroke();
 ink.beginPath();ink.arc(49,82,27,.17,4.23);ink.stroke();
 const icon=new T.CanvasTexture(symbol);icon.colorSpace=T.SRGBColorSpace;
 const isa=new T.MeshStandardMaterial({map:icon});
 for(const e of p.entrances){
   const {dir,u,v,level}=e,X=t=>u-dir*t,Y=t=>height(e,t),sill=Y(door),lid=sill+2.94;
   const west=level===3,neck=west?start:depth;
   if(dir<0){
     // Etcheverry side slatted shade, clear of the plaza walking line.
     for(const side of [-1,1]){
       trim(X(-3.1),sill+1.22,v+side*2.54,.2,4.12,.2,0x34474a);
       trim(X(-1.67),sill+3.19,v+side*2.54,3.44,.22,.18,0x3b5053);
     }
     for(let i=0;i<7;i++)trim(X(-.28-i*.51),sill+3.4,v,.14,.21,5.77,0x776c59);
   }
   const lobby=new T.Group();lobby.name=e.id+' landing';scene.add(lobby);
   // Hollow out the full approach. Keep the masonry above the portico.
   const top=p.levels[0][1];
   tile(X(neck/2),(lid+top)/2,v,neck,top-lid,half*2);
   trim(X(neck/2),lid-.045,v,neck,.09,half*2,0xe0dfd5);
   for(const side of [-1,1]){
     trim(X(neck/2),lid-1.68,v+side*(half-.04),neck,3.36,.08,0xc6c1b5);
     trim(X(neck/2),lid-2.53,v+side*(half-.09),neck,.12,.03,dark);
     trim(X(door),sill+1.24,v+side*1.18,.13,2.48,.09,dark);
     panel(lobby,glass,X(door),sill+1.23,v+side*1.54,.022,2.45,.65).userData.glass=true;
     trim(X(door),sill+.18,v+side*1.54,.11,.18,.65,dark);
     const leaf=new T.Group();leaf.name=e.id+(side<0?' north':' south');
     leaf.position.set(X(pivot(e)),sill,v+side*1.14);scene.add(leaf);
     if(west)for(const h of [.26,2.17])
       trim(X(door-.075),sill+h,v+side*1.18,.15,.12,.074,dark);
     for(const a of [.042,1.09])panel(leaf,frame,0,1.22,-side*a,.084,2.4,.08);
     // Butt rails against the inside stile edges to avoid coplanar faces.
     const start=.042+.04,end=1.09-.04;
     for(const h of [.115,2.37])panel(leaf,frame,0,h,-side*(start+end)/2,.084,h<1?.19:.1,end-start);
     panel(leaf,glass,0,1.26,-side*.57,.022,2.13,.98).userData.glass=true;
     panel(leaf,frame,dir*.088,1.04,-side*.97,.055,.61,.045);
     panel(leaf,frame,-dir*.073,1.04,-side*.57,.09,.065,.96);
     hardware.push({leaf,side,e});
   }
   const plaque=new T.Mesh(new T.PlaneGeometry(.195,.195),isa);
   plaque.position.set(X(door-.08),sill+1.41,v+dir*1.52);plaque.rotation.y=dir*Math.PI/2;
   lobby.add(plaque);
   trim(X(door),sill+2.65,v,.14,.46,half*2-.16,dark);
   trim(X(.11),lid-.23,v,.22,.46,half*2,0x697b77);
   const sign=new T.Mesh(new T.PlaneGeometry(2.66,.34),letters);
   sign.position.set(X(-.012),lid-.23,v);sign.rotation.y=dir*Math.PI/2;scene.add(sign);
   // Tile courses follow the sampled hillside. Bake the falloff from the
   // fixed rows into the pavers so streaming never replaces a light.
   const lamps=west?[1.32,4.6]:[1.32,4.6,7.1];
   for(const t of lamps)for(const a of [-.91,.91]){
     lights.push([X(t),lid-.12,v+a]);
     trim(X(t),lid-.094,v+a,.48,.025,.24,dark);
   }
   const slab=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,emissive:0x211e19});
   const vertices=[],colors=[];
   for(let i=0;i<20;i++)for(let j=0;j<10;j++){
     const t=i*.4,a=-half+j*.388;
     for(const [m,n] of [[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){
       const x=t+m*.4,z=a+n*.388;
       const intensity=lamps.reduce((val,k)=>val+.46/(1+((x-k)**2+(Math.abs(z)-.91)**2)),.48);
       const color=new T.Color(i<8?0x637273:0xbab1a1).multiplyScalar(intensity+((i*17+j*7)%5)*.022);
       vertices.push(X(x),Y(x),v+z);colors.push(color.r,color.g,color.b);
     }

   }
   const floor=new T.BufferGeometry();
   floor.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   floor.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   slab.side=T.DoubleSide;floor.computeVertexNormals();lobby.add(new T.Mesh(floor,slab));
   for(let j=1;j<10;j++)for(const [a,b] of [[0,3.2],[3.2,8]]){
     const strip=panel(lobby,frame,X((a+b)/2),Y((a+b)/2)+.002,v-half+j*.388,Math.hypot(b-a,Y(b)-Y(a)),.004,.007);
     strip.rotation.z=-dir*Math.atan2(Y(b)-Y(a),b-a);
   }
   for(let i=0;i<=20;i++)trim(X(i*.4),Y(i*.4)+.004,v,.009,.008,half*2,0x666761);
   trim(X(.02),Y(0)-.12,v,.04,.23,half*2,0x858782);
   if(!west)trim(X(depth-.055),lid-1.43,v,.11,2.86,half*2,0xc5c4b9);
   if(level===3){
     const bank=v+3.18;
     // Wooden abacus opposite the elevator bank, ODAC and Coetzee 2009.
     const y=Y(7.7)+1.03;
     for(const a of [-1.47,1.47])trim(X(7.74),y,bank+a,.13,1.84,.11,0x663d25);
     for(const h of [-.87,.29,.87])trim(X(7.74),y+h,bank,.13,.095,2.88,0x78462b);
     const beads=new T.InstancedMesh(new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({color:0x8f522e}),91);
     const m=new T.Matrix4();
     for(let i=0;i<13;i++){
       const z=bank+(i-6)*.22;
       trim(X(7.74),y,z,.024,1.7,.024,0xc69656);
       for(let j=0;j<7;j++){
         const h=j<5?-.74+j*.157+(j>=5-i%4?.23:0):.46+(j-5)*.18;
         beads.setMatrixAt(i*7+j,m.makeScale(.104,.074,.104).setPosition(X(7.74),y+h,z));
       }
     }
     lobby.add(beads);
     // ODAC places the evacuation cabinet alongside the abacus.
     trim(X(6.96),y+.05,v+4.81,.58,1.12,.22,0x993e34);
     trim(X(6.96),y+.05,v+4.69,.46,.99,.034,0xbdb9ae);
     trim(X(7.13),y+.05,v+4.65,.026,.21,.046,dark);
   }
   const furniture=[],doors=[[X(pivot(e)),v,0,2.28]],rooms=[
     {x:Math.min(X(pivot(e)),X(neck)),z:v-half,w:neck-pivot(e),d:half*2,name:e.side,kind:'hall'}];
   if(west){
     const deck=Y(depth),high=deck+3.06,span=end-start,mid=(north+south)/2;
     const slabSide=new T.MeshStandardMaterial({color:0xbab1a1,roughness:.74});
     const finish=0xd5cbbb,rail=0x375552;
     function part(t,a,w,d,lo,hi,color,kind='wall'){
       trim(X(t),(lo+hi)/2,v+a,w,hi-lo,d,color);
       eastWest.push([t,a,w,d,(kind==='thing'?deck:lo)-sill,(kind==='thing'?deck+.92:hi)-sill,kind]);
       if(kind==='thing')furniture.push([X(t),v+a,w,d]);
     }
     const wall=(t,a,w,d)=>part(t,a,w,d,Y(start)-.08,high,finish);
     const along=(t,l,h)=>wall(t,(l+h)/2,.12,h-l);
     const across=(a,l,h)=>wall((l+h)/2,a,h-l,.12);
     tile(X(start+span/2),(top+high)/2,v+mid,span,top-high,south-north);
     trim(X(start+span/2),high-.05,v+mid,span,.1,south-north,0xeeeade);
     trim(X(start),.5*(lid+high),v,.09,high-lid,half*2,finish);
     // Keep the original center strip and match both sides to its grade.
     for(const [l,h] of [[north,-half],[half,south]]){
       const liner=panel(lobby,frame,X((start+depth)/2),(Y(start)+deck)/2-.052,
         v+(l+h)/2,Math.hypot(depth-start,deck-Y(start)),.1,h-l);
       liner.rotation.z=Math.atan2(deck-Y(start),depth-start);
       liner.material=slabSide;
       along(start+.06,l,h);
     }
     trim(X((end+depth)/2),deck-.055,v+mid,end-depth,.11,south-north,0xa7a393);
     trim(X((end+depth)/2),deck-.012,v+(north-half)/2,end-depth,.03,-half-north,0x53666b);
     across(north+.06,start,end);across(south-.06,start,end);
     along(end-.06,north,south);
     // South elevator recess stops at the display. Two open portals into
     // the seminar room match the two approaches shown on the EECS plan.
     along(depth,half,south);across(half,depth,end);
     // Smooth internal returns beside the two 310 portals remain full
     // blocking walls. They are not climb starts when lining up to enter.
     for(const [l,h] of [[north,-4.45],[-2.65,-half]])
       part(depth,(l+h)/2,.12,h-l,Y(start)-.08,high,finish,'partition');
     for(const [l,h] of [[depth,9.6],[11.2,end]])
       part((l+h)/2,-half,h-l,.12,Y(start)-.08,high,finish,'partition');
     for(const [t,a,w,d] of [[depth,-3.55,.14,1.8],[10.4,-half,1.6,.14]]){
       part(t,a,w,d,deck+2.3,high,rail);
     }
     for(const a of [4.02,2.72]){
       const H=Y(start+.15);
       trim(X(start+.14),H+1.13,v+a,.05,2.26,1.24,rail);
       for(const side of [-1,1])trim(X(start+.18),H+1.09,v+a+side*.29,.024,2.18,.56,0x989fa0);
     }
     furniture.push([X(7.74),v+3.18,.23,3.06],[X(6.96),v+4.78,.58,.27]);
     doors.push([X(depth),v-3.55,0,1.8],[X(10.4),v-half,1.6,0]);
     rooms.push({name:'Abacus · elevator lobby',kind:'hall',x:X(start),z:v+north,w:depth-start,d:south-north},
       {name:'Third floor corridor',kind:'hall',x:X(depth),z:v-half,w:end-depth,d:half*2},
       {name:'310 · Oppenheim Room',kind:'room',x:X(depth),z:v+north,w:end-depth,d:-half-north});
     // Projector and screen. Furnishing count and locations estimated.
     trim(X(11.5),deck+1.63,v-9.81,3.47,2.02,.08,rail);
     trim(X(11.5),deck+1.62,v-9.755,3.3,1.89,.04,0xf1efe3);
     trim(X(11.5),deck+2.76,v-5.15,.39,.16,.32,0xedece2);
     trim(X(11.5),deck+2.9,v-5.15,.06,.23,.06,dark);
     trim(X(11.5),deck+2.75,v-5.32,.11,.09,.04,dark);
     for(const a of [-4.56,-5.92,-7.28,-8.64])for(const side of [-1,1])for(let i=0;i<3;i++){
       const t=11.5+side*(.98+i*.78);
       chairs.push([t,a,deck]);
       part(t,a,.5,.47,deck+.408,deck+.46,0x34576a,'thing');
       trim(X(t),deck+.695,v+a+.212,.49,.44,.055,0x34576a);
       for(const dx of [-.2,.2])for(const dz of [-.18,.18])
         trim(X(t+dx),deck+.21,v+a+dz,.034,.42,.034,dark);
     }
     for(const t of [6.5,9.6,13.2])for(const a of [.6,-3,-6,-8.7]){
       lights.push([X(t),high-.13,v+a]);
       trim(X(t),high-.104,v+a,.48,.025,.24,dark);
     }
     for(const [k,j,w,d,l,h] of eastWest)obstacles.push([X(k),sill+l,v+j,w,h-l,d]);
     obstacles.push([X(7.74),deck-.08,v+3.18,.23,2.09,3.06],[X(6.96),deck+.5,v+4.78,.58,1.17,.27]);
     const plate=document.createElement('canvas');plate.width=256;plate.height=64;
     const g=plate.getContext('2d');g.fillStyle='#203e42';g.fillRect(0,0,256,64);
     g.font='bold 38px sans-serif';g.fillStyle='#f8eed9';g.fillText('310   SODA',15,46);
     const tex=new T.CanvasTexture(plate);tex.colorSpace=T.SRGBColorSpace;
     const label=new T.Mesh(new T.PlaneGeometry(1.1,.275),new T.MeshStandardMaterial({map:tex}));
     label.position.set(X(depth-.076),deck+2.49,v-3.55);label.rotation.y=-Math.PI/2;lobby.add(label);
   }
   plans.push({building:'cal-soda',revision:3,id:String(level),y:sill,source:source[level-3],
     estimated:true,excerpt:true,trainingEligible:false,floorLabel:e.side,rooms,windows:[],furniture,doors,
     features:[{id:e.id,kind:'exit',name:e.side,x:X(pivot(e)),z:v,outdoors:true,to:[]}]});
 }
 addSodaPlans(plans,p);
 const emit=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xfff4dc}),lights.length);
 lights.forEach(([x,y,z],i)=>emit.setMatrixAt(i,new T.Matrix4().makeScale(.405,.03,.19).setPosition(x,y,z)));
 emit.userData.lightSource=true;emit.userData.bakedLighting=true;scene.add(emit);

 function locate(x,z,pad=0){
   if(Math.abs(x+78)>32||Math.abs(z+407)>26)return;
   for(const e of p.entrances){
     const dx=x-e.x,dz=z-e.z,t=-e.dir*(dx*c-dz*s),a=dx*s+dz*c;
     if(t>=-pad&&t<=depth+pad&&Math.abs(a)<=half+pad)return {e,t,a};
     if(e.level===3&&t>=start-pad&&t<=end+pad&&a>=north-pad&&a<=south+pad&&
        (t<=depth+pad||a<=half+pad))return {e,t,a};
   }
 }
 function surface(x,z,pad=0){
   const hit=locate(x,z,pad);
   if(hit)return base+height(hit.e,Math.max(0,hit.t));
 }
 // Match the throat and expanded L3 cut in arcade.js. Keep the
 // unreachable south service bay outside the playable polygon.
 // Keep the passage returns in the local store only. Their roof and
 // walls have different heights from the adjacent building volume.
 const ring=[],returns=new Set();
 for(const e of p.entrances){
   const at=(t,a)=>[e.x-e.dir*t*c+a*s,e.z+e.dir*t*s+a*c];
   const first=ring.length;
   if(e.level===3){
     ring.push(at(0,p.levels[0][0]-e.v),at(0,-half),at(start,-half),at(start,north),
       at(end,north),at(end,half),at(depth,half),at(depth,south),at(start,south),
       at(start,half),at(0,half),at(0,p.front-e.v));
     for(let i=1;i<=9;i++)returns.add(first+i);
     continue;
   }
   ring.push(at(0,(e.dir<0?p.levels[0][0]:p.front)-e.v),
     at(0,e.dir*half),at(depth,e.dir*half),at(depth,-e.dir*half),
     at(0,-e.dir*half),at(0,(e.dir<0?p.front:p.levels[0][0])-e.v));
   for(let i=1;i<=3;i++)returns.add(first+i);
 }
 p.contactShell={ring,returns,install};
 let installed,last=0;
 function install(store,o){
   installed=store;
   for(const e of p.entrances){
     const Y=o.y+base+height(e,door);
     function solid(t,a,w,d,lo,top,kind='wall'){
       const u=-e.dir*t;
       store.add(box(o.x+e.x+c*u+s*a,o.z+e.z-s*u+c*a,w/2,d/2,yaw,Y+lo,Y+top,
         kind==='partition'?'wall':kind,kind==='partition'?{noGrip:true}:null));
     }
     for(const sign of [-1,1]){
       const length=e.level===3?start:depth;
       solid(length/2,sign*1.9,length,.08,-.6,2.94);
       solid(door,sign*1.52,.14,.76,-.12,2.94);
     }
     if(e.level===3){
       const deck=height(e,depth),rise=deck-height(e,door);
       for(const args of eastWest)solid(...args);
       solid(7.74,3.18,.23,3.06,rise-.08,rise+2.01);
       solid(6.96,4.78,.58,.27,rise+.5,rise+1.67);
       if(!registered){
         for(const [t,a,h] of chairs){
           const matrix=new T.Matrix4().makeRotationY(yaw);
           matrix.scale(new T.Vector3(.18,.46/.52,1));
           matrix.setPosition(e.x+c*t+s*a,base+h,e.z-s*t+c*a);
           addBench(scene,matrix,o,room);
         }
         registered=true;
       }
     }else solid(7.945,0,.11,3.88,-.4,2.94);
     // The last setback crosses the passage footprint. Split its cap.
     const edge=p.levels.at(-1)[0]-e.v;
     const cap=(l,h,a,b,lo)=>{
       for(const [m,n,k] of [[a,Math.min(b,edge),-2],[Math.max(a,edge),b,-1]])
         if(n>m)solid((l+h)/2,(m+n)/2,h-l,n-m,lo,p.levels.at(k)[1]+.015-height(e,door),'roof');
     };
     cap(0,e.level===3?start:depth,-half,half,2.85);
     if(e.level===3){
       const lo=height(e,depth)+2.96-height(e,door);
       cap(start,end,north,half,lo);
       cap(start,depth,half,south,lo);
     }
     if(e.dir===1)solid(-.38,0,.76,5.08,p.levels[0][1]-.27-height(e,door),p.levels[0][1]+3.72-height(e,door),'roof');
     else for(const side of [-1,1])solid(-3.1,side*2.54,.2,.2,-.85,3.28);
   }
   for(const h of hardware){
     const {e,side}=h;
     h.move=doorLeaf(store,o.x+e.x-c*e.dir*pivot(e)+s*side*1.14,o.y+base+height(e,door)-.23,o.z+e.z+s*e.dir*pivot(e)+c*side*1.14,yaw,-side*.57);
     h.move(0,0,h.leaf.rotation.y);
   }
 }
 function tick(x,z,o,now,feet){
   const store=scene.parent?.userData.climb;
   if(!store)return;
   if(store!==installed)install(store,o);
   const dt=Math.min(.08,(now-last)/1000);last=now;
   const hit=locate(x,z);
   room.inside=!!hit&&hit.e.level===3&&hit.t>depth+.06&&hit.a>half+.06&&
     Math.abs(feet-base-height(hit.e,depth))<1.05;
   if((Math.abs(x+78)>32||Math.abs(z+407)>26)&&!hardware.some(h=>h.e.travel))return;
   for(const e of p.entrances){
     const dx=x-e.x,dz=z-e.z,t=-e.dir*(dx*c-dz*s),a=dx*s+dz*c;
     // Start opening on the west canopy approach before reaching a tip.
     const reach=e.level===3&&t<door?(e.open?5.5:5):(e.open?3.65:3.1);
     e.open=Math.abs(t-door)<reach&&Math.abs(a)<(e.open?2.2:1.7)&&Math.abs(feet-base-height(e,door))<2.4;
     if(!e.open&&!e.travel)continue;
     const travel=Math.max(0,Math.min(1,(e.travel||0)+(e.open?2.6:-1.65)*dt));
     if(e.travel===travel)continue;
     const turn=swing(e,travel);
     if(e.level===3&&Math.abs(feet-base-height(e,door))<2.4){
       // Distance to either swept radial segment. The .06 leaf half
       // thickness and .4 walking radius both count. Allow retreat.
       const old=swing(e,e.travel||0),u=pivot(e)-t;
       const obstructed=side=>{
         const b=1.14-side*a;
         const near=Math.max(Math.min(turn,old),Math.min(Math.max(turn,old),Math.atan2(u,b)));
         const gap=r=>{
           const sn=Math.sin(r),cs=Math.cos(r);
           const k=Math.max(0,Math.min(1.17,u*sn+b*cs));
           return Math.hypot(u-sn*k,b-cs*k);
         };
         return Math.min(gap(near),gap(turn))<Math.min(.46,gap(old))-1e-6;
       };
       if(obstructed(-1)||obstructed(1))continue;
     }
     e.travel=travel;
     for(const h of hardware)if(h.e===e){
       h.leaf.rotation.y=-h.side*e.dir*turn;
       h.move(0,0,h.leaf.rotation.y);
     }
   }
 }
 function mapAt(x,z,feet){
   const hit=locate(x,z);
   if(!hit||hit.t<pivot(hit.e)||feet<surface(x,z)-.35||feet>surface(x,z)+2.38)return;
   const {e,t,a}=hit;
   return {name:'Soda Hall',id:String(e.level),plans,x:e.u-e.dir*t,z:e.v+a,planAngle:yaw,
     room:e.level!==3||t<start?e.side:t<depth?'Abacus · elevator lobby':
       a< -half?'310 · Oppenheim Room':'Third floor corridor',
     obstacles:e.level===3?obstacles:[],
     orientation:e.level===3?'Plaza to 310 · Lift unavailable':'Entrance landing only · '+e.side};
 }
 return {surface,mapAt,tick};
}
