import {box,doorLeaf} from '../../climb/solids.js';

// Portal stations are shared with sodaGrounds. Public landing extents and
// reveal depth are estimates, not a surveyed continuation into the labs.
export const sodaRooms=new WeakMap();
const depth=8,half=1.94,door=3.15;
const height=(e,t)=>e.grade+(e.dir<0?.15+.116*Math.min(t,3.2)+.071*Math.max(0,t-3.2):.08);
const source=['https://people.eecs.berkeley.edu/~sequin/soda/f3.flpl.gif',
 'https://people.eecs.berkeley.edu/~sequin/BUILDINGS/Soda%20Hall_4thFloor%20Renovation.pdf'];

export function sodaArrival(T,scene,p,trim,tile){
 const [[c,s]]=p.placement.rotation,base=p.placement.base-96,yaw=Math.atan2(s,c);
 const glass=new T.MeshStandardMaterial({color:0x81afb4,roughness:.24,transparent:true,opacity:.28,
   side:T.DoubleSide,depthWrite:false});
 const dark=0x263638,frame=new T.MeshStandardMaterial({color:dark,roughness:.42,metalness:.5});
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
   tile(X(depth/2),(lid+top)/2,v,depth,top-lid,half*2);
   trim(X(depth/2),lid-.045,v,depth,.09,half*2,0xe0dfd5);
   for(const side of [-1,1]){
     trim(X(depth/2),lid-1.68,v+side*(half-.04),depth,3.36,.08,0xc6c1b5);
     trim(X(depth/2),lid-2.53,v+side*(half-.09),depth,.12,.03,dark);
     trim(X(door),sill+1.24,v+side*1.18,.13,2.48,.09,dark);
     panel(lobby,glass,X(door),sill+1.23,v+side*1.54,.022,2.45,.65).userData.glass=true;
     trim(X(door),sill+.18,v+side*1.54,.11,.18,.65,dark);
     const leaf=new T.Group();leaf.name=e.id+(side<0?' north':' south');
     leaf.position.set(X(door),sill,v+side*1.14);scene.add(leaf);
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
   const lamps=[1.32,4.6,7.1];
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
   trim(X(depth-.055),lid-1.43,v,.11,2.86,half*2,0xc5c4b9);
   if(level===3){
     // Wooden abacus opposite the elevator bank, ODAC and Coetzee 2009.
     const y=Y(7.7)+1.03;
     for(const a of [-1.47,1.47])trim(X(7.74),y,v+a,.13,1.84,.11,0x663d25);
     for(const h of [-.87,.29,.87])trim(X(7.74),y+h,v,.13,.095,2.88,0x78462b);
     const beads=new T.InstancedMesh(new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({color:0x8f522e}),91);
     const m=new T.Matrix4();
     for(let i=0;i<13;i++){
       const z=v+(i-6)*.22;
       trim(X(7.74),y,z,.024,1.7,.024,0xc69656);
       for(let j=0;j<7;j++){
         const h=j<5?-.74+j*.157+(j>=5-i%4?.23:0):.46+(j-5)*.18;
         beads.setMatrixAt(i*7+j,m.makeScale(.104,.074,.104).setPosition(X(7.74),y+h,z));
       }
     }
     lobby.add(beads);
     // ODAC places the evacuation cabinet alongside the abacus.
     trim(X(6.96),y+.05,v-1.75,.58,1.12,.22,0x993e34);
     trim(X(6.96),y+.05,v-1.63,.46,.99,.034,0xbdb9ae);
     trim(X(7.13),y+.05,v-1.59,.026,.21,.046,dark);
   }
   plans.push({building:'cal-soda',revision:1,id:String(level),y:sill,source:source[level-3],
     floorLabel:e.side,rooms:[{x:Math.min(X(door),X(depth)),z:v-half,w:depth-door,d:half*2,
       name:'Soda Hall · '+e.side,kind:'hall'}],windows:[],furniture:level===3?[[X(7.74),v,.23,2.98],[X(6.96),v-1.72,.58,.26]]:[],doors:[[X(door),v,0,2.28]],
     features:[{id:e.id,kind:'exit',name:e.side,x:X(door),z:v,outdoors:true,to:[]}]});
 }
 const emit=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xfff4dc}),lights.length);
 lights.forEach(([x,y,z],i)=>emit.setMatrixAt(i,new T.Matrix4().makeScale(.405,.03,.19).setPosition(x,y,z)));
 emit.userData.lightSource=true;emit.userData.bakedLighting=true;scene.add(emit);

 function locate(x,z,pad=0){
   if(Math.abs(x+78)>22||Math.abs(z+407)>9)return;
   for(const e of p.entrances){
     const dx=x-e.x,dz=z-e.z,t=-e.dir*(dx*c-dz*s),a=dx*s+dz*c;
     if(t>=-pad&&t<=depth+pad&&Math.abs(a)<=half+pad)return {e,t,a};
   }
 }
 function surface(x,z,pad=0){
   const hit=locate(x,z,pad);
   if(hit)return base+height(hit.e,Math.max(0,hit.t));
 }
 // Match arcade.js's first plate, including the two actual 8 m
 // recesses. The survey outline extends 5.1 m past the north wall.
 // Keep the passage returns in the local store only. Their roof and
 // walls have different heights from the adjacent building volume.
 const ring=[],returns=new Set();
 for(const e of p.entrances){
   const at=(t,a)=>[e.x-e.dir*t*c+a*s,e.z+e.dir*t*s+a*c];
   const first=ring.length;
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
       store.add(box(o.x+e.x+c*u+s*a,o.z+e.z-s*u+c*a,w/2,d/2,yaw,Y+lo,Y+top,kind));
     }
     for(const sign of [-1,1]){
       solid(4,sign*1.9,8,.08,-.6,2.94);
       solid(door,sign*1.52,.14,.76,-.12,2.94);
     }
     solid(7.945,0,.11,3.88,-.4,2.94);
     if(e.level===3){
       solid(7.74,0,.23,2.98,.31,2.37);
       solid(6.96,-1.72,.58,.26,.69,1.99);
     }
     // The last setback crosses the passage footprint. Split its cap.
     const edge=p.levels.at(-1)[0]-e.v;
     for(const [a,b,k] of [[-half,edge,-2],[edge,half,-1]])
       solid(4,(a+b)/2,8,b-a,2.85,p.levels.at(k)[1]+.015-height(e,door),'roof');
     if(e.dir===1)solid(-.38,0,.76,5.08,p.levels[0][1]-.27-height(e,door),p.levels[0][1]+3.72-height(e,door),'roof');
     else for(const side of [-1,1])solid(-3.1,side*2.54,.2,.2,-.85,3.28);
   }
   for(const h of hardware){
     const {e,side}=h;
     h.move=doorLeaf(store,o.x+e.x-c*e.dir*door+s*side*1.14,o.y+base+height(e,door)-.23,o.z+e.z+s*e.dir*door+c*side*1.14,yaw,-side*.57);
     h.move(0,0,h.leaf.rotation.y);
   }
 }
 function tick(x,z,o,now,feet){
   const store=scene.parent?.userData.climb;
   if(!store)return;
   if(store!==installed)install(store,o);
   const dt=Math.min(.08,(now-last)/1000);last=now;
   if((Math.abs(x+78)>30||Math.abs(z+407)>14)&&!hardware.some(h=>h.e.travel))return;
   for(const e of p.entrances){
     const dx=x-e.x,dz=z-e.z,t=-e.dir*(dx*c-dz*s),a=dx*s+dz*c;
     const reach=e.open?3.65:3.1;
     e.open=Math.abs(t-door)<reach&&Math.abs(a)<(e.open?2.2:1.7)&&Math.abs(feet-base-height(e,door))<2.4;
     if(!e.open&&!e.travel)continue;
     const travel=Math.max(0,Math.min(1,(e.travel||0)+(e.open?2.6:-1.65)*dt));
     if(e.travel===travel)continue;
     e.travel=travel;
     for(const h of hardware)if(h.e===e){
       h.leaf.rotation.y=-h.side*e.dir*1.54*travel*travel*(3-2*travel);
       h.move(0,0,h.leaf.rotation.y);
     }
   }
 }
 function mapAt(x,z,feet){
   const hit=locate(x,z);
   if(!hit||hit.t<door||feet<surface(x,z)-.35||feet>surface(x,z)+2.38)return;
   const {e,t,a}=hit;
   return {name:'Soda Hall',id:String(e.level),plans,x:e.u-e.dir*t,z:e.v+a,planAngle:yaw,
     room:'Soda Hall · '+e.side,obstacles:[],orientation:'Entrance landing only · '+e.side};
 }
 return {surface,mapAt,tick};
}
