import {starrPlans} from './starrPlan.js';
import {starrFloors} from './starrFloors.js';
import {moffittLevels} from './moffittLevels.js';
import {glazing} from './glazing.js';
import {wingPlans} from './wingPlans.js';
import {wings} from './libraryWingData.js';
import {bancroftGalleryShell,galleryLights,inGallery} from './bancroftGalleryShell.js';
import {bancroftGalleryCases} from './bancroftGalleryCases.js';
import {buildCirculation} from '../submaps/buildCirculation.js';
// The existing entrance owns the sill, moving door and external approach.
// Register Iris's room in metres behind the streamed survey door.
export function libraryWing(slot,origin,floor,site,yaw,{T,box,createStore,createSolids}){
 const group=new T.Group(),store=createStore(),seats=[],batches=new Map();
 const [X,Z]=site(0),angle=yaw+Math.PI/2,starr=slot===11,cafe=slot===29;
 const name=starr?'C. V. Starr East Asian Library':cafe?'Free Speech Movement Café':'Bancroft Library · Koret Lobby';
 group.position.set(origin.x+X,origin.y+floor,origin.z+Z);group.rotation.y=angle;
 group.name=name;group.userData={detailTier:1,estimated:true,trainingEligible:false,revision:starr?'starr-levels-6':'library-public-4',entrance:'campus-slot-'+slot};
 const finish=document.createElement('canvas');finish.width=finish.height=128;
 const ctx=finish.getContext('2d');
 ctx.fillStyle='#fcfaf5';ctx.fillRect(0,0,128,128);
 for(let j=0;j<2300;j++){
  ctx.fillStyle=j%2?'#e4ded3':'#eeeae0';ctx.fillRect((j*53+j*j*7)%127,(j*17+j*j*3)%128,2,1);
 }
 ctx.fillStyle='#cdc4b9';ctx.fillRect(0,0,1,128);ctx.fillRect(0,0,128,1);
 const map=new T.CanvasTexture(finish);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;
 const obstacles=[],plans=starr?starrPlans:wingPlans[slot];
 function solid(x,y,z,w,h,d){
  obstacles.push([x,y,z,w,h,d]);
  return body(x,y,z,w,h,d);
 }
 function body(x,y,z,w,h,d){
  const [a,b]=site(z,-x);
  return store.add(box(origin.x+a,origin.z+b,w/2,d/2,angle,origin.y+floor+y,origin.y+floor+y+h,'smooth',{noGrip:true}));
 }
 const {parts,w:windows}=starr?starrLevel(group,T,solid):cafe?moffittLevel(group,solid):koretLevel(group);
 let koret;
 if(slot===22){
  group.userData.revision='koret-gallery-f2-3';
  bancroftGalleryShell(parts);
  bancroftGalleryCases(parts);
  galleryLights(group,T);
  // The existing hall tile spans both the roundel and the desk recess.
  koret=buildCirculation(plans,{
   covered:(f,r)=>f.id==='2'&&r.kind==='hall'&&r.x>=-6&&r.x+r.w<=4&&r.z>=-12&&r.z+r.d<=0,
   slab:(x,y,z,w,d)=>parts.push(['koret/passage/'+x+'/'+z,x,y-.055,z,w,.11,d,0xd49a5f,'walk']),
   wall:(x,y,z,w,h,d)=>parts.push(['koret/wall/'+x+'/'+z,x,y+h/2,z,w,h,d,0xeee5d7,'solid'])
  });
 }
 const moffitt=cafe?moffittLevels({group,T,parts,plans,obstacles,angle,floor}):null;
 const datum=origin.y+floor;
 const stack=starr?starrFloors(T,group,plans,parts,windows,solid,body,datum):null;
 if(!starr){
  const height=cafe?3.2:4.35,half=cafe?9.5:4;
  for(const side of [-1,1]){
   const edge=cafe&&side>0?2.5:half;
   parts.push(['return/'+side,side*(edge+1.2)/2,height/2,-.09,edge-1.2,height,.16,0xcabfa8,'solid']);
  }
  if(cafe)parts.push(['header',0,(height+2.76)/2,-.09,2.4,height-2.76,.16,0x998874,'solid']);
 }
 for(const [id,x,y,z,w,h,d,color,kind,glass,rx=0,rz=0,shape,ry=0] of parts){
  if(kind==='limit'){solid(x,y-h/2,z,w,h,d);continue}
  const pendant=shape==='ribbed ellipsoid';
  const lit=pendant||kind==='emitter'||/linear|lightwell|diffuser|beam\d+$|\/light-?\d+$/.test(id)&&!id.startsWith('hall/beam')&&!id.startsWith('reading/beam');
  const round=shape==='horizontal disk'||shape==='cylinder';
  const type=glass?'glass':lit?'lamp':Math.max(w,h,d)>2&&!round?'finish':'plain';
  const key=type+(pendant?'/shade':round?'/round':'');
  if(!batches.has(key))batches.set(key,{type,round,pendant,items:[]});
  const m=new T.Object3D();m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz);m.updateMatrix();
  batches.get(key).items.push([id,m.matrix,color]);
  if(id.endsWith('seat')){
   const base=0;
   seats.push({x,y:base,z,yaw:/chair-1|\-1 seat/.test(id)?0:Math.PI,width:w,height:y+h/2-base});
  }
  if(kind==='solid'&&!rx&&!rz&&(!id.includes('chair')||id.endsWith('seat'))&&Math.max(w,h,d)>.25)
   solid(x,y-h/2,z,w,h,d);
 }
 for(const {type,round,pendant,items} of batches.values()){
  const glass=type==='glass';
  const mat=new T.MeshStandardMaterial({roughness:glass?.2:.8,transparent:glass,opacity:glass?.23:1,depthWrite:!glass,
   map:type==='finish'?map:null,emissive:type==='lamp'?0xffde91:0x1e1916});
  if(mat.map)mat.onBeforeCompile=s=>{
   s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    vec3 scaleM=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vMapUv=uv*(abs(normal.y)>.5?scaleM.xz:abs(normal.x)>.5?scaleM.zy:scaleM.xy)/1.32;`);
  };
  if(!glass&&type!=='lamp')libraryPools(mat,type,slot);
  const geometry=pendant?new T.SphereGeometry(.5,48,12):round?new T.CylinderGeometry(.5,.5,1,24):new T.BoxGeometry();
  if(pendant){
   // Fold the shade around its vertical axis. All eight share this geometry.
   const p=geometry.attributes.position;
   for(let i=0;i<p.count;i++){
    const k=(i%49)%2?.94:1;
    p.setXYZ(i,p.getX(i)*k,p.getY(i),p.getZ(i)*k);
   }
   geometry.computeVertexNormals();
   mat.flatShading=true;
  }
  const mesh=new T.InstancedMesh(geometry,mat,items.length);
  items.forEach(([,matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))});
  mesh.userData={detailTier:1,ids:items.map(a=>a[0]),glass,lightSource:type==='lamp'};mesh.receiveShadow=true;group.add(mesh);
 }
 if(windows){
  const {glass,trim}=windows.install();
  for(const m of [glass,trim]){
   Object.assign(m.userData,{glass:m===glass,lightSource:false});
   for(const part of m.userData.glazing.components||[])Object.assign(part,{glass:true,lightSource:false});
  }
 }
 librarySigns(group,T,slot);
 function label(u,v,y){
  if(koret&&inGallery(-v,u))return 'Bancroft Gallery';
  if(!starr)return cafe?(u< -3.2?'Café seating':'Passage'):(-v< -1.95?'Koret desk':'Koret Lobby');
  const f=stack.level(-v,u,y-datum);
  return f.rooms.find(r=>r.name&&-v>=r.x&&-v<=r.x+r.w&&u>=r.z&&u<=r.z+r.d)?.name||f.floorLabel;
 }
 return {group,store,seats,floor,windows,solids:createSolids([store]),roomName:label,
  ...(starr?{dimensions:stack.dimensions,drop:stack.drop,track:stack.track,contains:stack.contains}:cafe?{
   dimensions:{depth:10,half:8.855,opening:6.355,ceiling:3.5},
   contains:(u,v)=>u>=-10.1&&-v<=(u< -3.2?-4.4:2.6)&&-v>=(u< -3.2?-15.31:-9.6)
  }:{dimensions:{depth:20.4,half:8.95,opening:-2.95,ceiling:4.45},
   contains:(u,v)=>(u>=-9.2&&-v>=-3.55&&-v<=4.1)||inGallery(-v,u)}),
  mapAt(u,v,y){
   const sheet=stack?stack.level(-v,u,y-datum):plans[0];
   return {id:sheet.id,plans,obstacles,name,x:-v,z:u,planAngle:-angle,
    ...(koret?{footY:y-datum,circulation:koret}:{}),
    ...(stack?{footY:y-datum,circulation:stack.circulation,liftStops:stack.liftStops}:{}),
    orientation:'Estimated public area · Entrance at bottom',room:label(u,v,y)};
  },
  floorAt:(u,v,y)=>floor+(stack?stack.surface(-v,u,y-datum):(koret?.surface(-v,u,y-datum)??0)),
  ...moffitt,
  dispose(){
   stack?.dispose();group.removeFromParent();
   group.traverse(m=>{
    if(!m.isMesh)return;
    m.dispose?.();m.geometry.dispose();if(m.material.map!==map)m.material.map?.dispose();m.material.dispose();
   });
   map.dispose();store.clear();
  }};

}

// Mounted on the visitor side of the actual desk, lintel or end wall.
// Koret's two-line inscription follows Berkeley Library's 2018 lobby image.
function librarySigns(group,T,slot){
 const signs=slot===11?[
  ['INFORMATION',-.965,.54,-8.55,Math.PI/2,2.12],
  ['←   READING ROOM',8.59,1.72,-5.99,-Math.PI/2,2.58]
 ]:slot===22?[
  ['THE BANCROFT LIBRARY','KORET ENTRY HALL']
 ]:[['←   FREE SPEECH MOVEMENT CAFÉ',-2.95,2.13,-3.107,0,2.85]];
 for(const row of signs){
  const koret=slot===22;
  const [name,x,y,z,turn,width]=koret?[row[0],-1.685,3.67,-5.05,Math.PI/2,2.84]:row;
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=112;
  const pen=canvas.getContext('2d');
  pen.fillStyle=koret?'#d6b587':'#2c3434';pen.fillRect(0,0,768,112);
  pen.fillStyle=koret?'#503720':'#ffeac1';pen.textAlign='center';
  pen.font=koret?'bold 42px Georgia,serif':'bold 51px sans-serif';
  pen.fillText(name,384,koret?49:74,728);
  if(koret){pen.font='31px Georgia,serif';pen.fillText(row[1],384,91)}
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(width,width*112/768),new T.MeshLambertMaterial({map}));
  m.name=name;m.position.set(x,y,z);m.rotation.y=turn;
  m.userData={detailTier:1,estimated:true,glass:false,lightSource:false};group.add(m);
 }
}

// Approximate direct spill from the nearest actual pair, in the same draw.
// No shadow maps, scene lights or per-frame fixture traversal.
function libraryPools(mat,type,slot){
 const before=mat.onBeforeCompile;
 mat.customProgramCacheKey=()=> 'library-lights-5/'+slot+'/'+type;
 mat.onBeforeCompile=function(shader,renderer){
  before.call(this,shader,renderer);
  shader.vertexShader='varying vec3 libraryPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   libraryPoint=(instanceMatrix*vec4(position,1.)).xyz;`);
  shader.fragmentShader='varying vec3 libraryPoint;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   vec3 a=libraryPoint;
   ${slot===11?`bool north=a.x>6.&&a.z<=-8.;
   float cx=north?(a.x>12.?14.94:9.06):(a.x>.25?2.:-1.5);
   float cz=north?(a.z< -12.99?-15.04:-10.94):clamp(4.*floor(a.z/4.)+2.,-14.,-2.);
   vec3 ray=vec3(cx,north?2.34:4.14,cz)-a;
   vec3 alt=ray;
   if(north){ray.x-=.74;alt.x+=.74;}
   else if(a.x>4.5)ray=vec3(7.35,4.14,-6.05)-a;
   float lux=1./(1.+.36*dot(ray,ray));
   if(north)lux+=1./(1.+.36*dot(alt,alt));
   float story=a.y< -4.55?-8.35:a.y< -.05?-4.5:a.y<5.35?0.:5.4;
   if(story!=0.||a.z<=-18.){
    vec3 center=vec3(1.,story+3.28,-6.*clamp(floor(-a.z/6.+.5),1.,6.));
    if(a.z< -38.35)center.xz=vec2(3.,-41.-6.*clamp(floor((-a.z-41.)/6.+.5),0.,2.));
    else if(a.x>4.&&a.z< -30.75)center.xz=vec2(6.95,-34.);
    ray=center-a;
    lux=1./(1.+.21*dot(ray,ray));
    if(story>5.&&a.x< -1.5&&a.z> -30.75){
     vec3 task=vec3(-5.22,story+1.165,-9.8-5.3*clamp(floor((-a.z-9.8)/5.3+.5),0.,3.))-a;
     task.z-=clamp(task.z,-1.54,1.54);
     lux+=.65*smoothstep(0.,.32,task.y)/(1.+3.*dot(task,task));
    }
   }
   // Repeated shelf strips. Snap to the same rows as starrFloors
   // and clamp to the length of the lamp rather than lighting a point.
   bool westBay=a.z< -38.35;
   bool plusSide=a.x>7.85;
   bool shelfSide=plusSide||a.x< -1.5;
   bool middleBay=story==0.&&plusSide&&a.z< -18.;
   if(shelfSide&&story> -5.&&((westBay&&(story!=0.||!plusSide))||
      (!westBay&&(story<0.||middleBay||(story>5.&&plusSide))))){
    float first=westBay?40.2:story<0.?8.6:middleBay?22.2:10.;
    float pitch=westBay?2.31:story<0.?2.4:middleBay?2.1:2.;
    float last=westBay?7.:story<0.?8.:middleBay?3.:6.;
    float sx=plusSide?(westBay||middleBay?13.5:story<0.?13.4:13.15):-4.8;
    vec3 lightGap=vec3(sx,story+2.17,-first-pitch*clamp(floor((-a.z-first)/pitch+.5),0.,last))-a;
    lightGap.x-=clamp(lightGap.x,-2.55,2.55);
    lux+=.75*smoothstep(0.,.34,lightGap.y)/(1.+1.7*dot(lightGap,lightGap));
   }
   vec3 sky=vec3(4.575,10.346,clamp(a.z,-28.,-9.))-a;
   lux+=.63/(1.+.13*dot(sky,sky));
   `:slot===29?`
   vec3 ray=vec3(-9.75,3.09,-4.-1.3*clamp(floor((-a.z-4.)/1.3+.5),0.,4.))-a;
   vec3 sideLamp=vec3(a.x< -9.75?-12.28:-7.19,3.14,a.z< -6.15?-7.65:-4.65)-a;
   float lux=(1./(1.+.22*dot(ray,ray))+.55/(1.+.39*dot(sideLamp,sideLamp)))*smoothstep(3.1,3.6,-a.z);
   `:`
   vec3 ray=vec3(0.,3.99,-1.-3.*clamp(floor((-a.z+.5)/3.),0.,3.))-a;
   vec3 sconce=vec3(-.95,3.2,a.z< -5.05?-7.94:-2.16)-a;
   vec3 desk=vec3(-4.,3.94,-5.05)-a;
   float lux=.8/(1.+.25*dot(ray,ray))+.68/(1.+.55*dot(sconce,sconce))+1.2/(1.+.3*dot(desk,desk));
   `}
   reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.79,.48)*lux*smoothstep(0.,.55,ray.y);`);
 };
}

// TWBTA locates the entrance on L3. The library's sheet 2 places Information
// south of the door and the reading area along the north wall. Metric fit only.
// Positive local X points toward the north end of the surveyed east elevation.
function starrLevel(group,T,solid){
 const parts=[],wood=0x946239,stone=0xc5bcb0,steel=0x372f29;
 const put=(id,x,y,z,w,h,d,c,kind='solid')=>parts.push([id,x,y,z,w,h,d,c,kind,false]);
 const w=glazing(group,`
   if(p.z>-.44&&p.z<1.09&&abs(p.x)>1.38&&abs(p.x)<3.58&&p.y>.19&&p.y<3.51)discard;
   float offsetSouth=-8.7494-.003297*p.z-p.x;
   if(p.z> -28.7&&p.z< -17.5&&p.y>5.87&&p.y<9.45&&offsetSouth>-.36&&offsetSouth<.61)discard;
   if(p.x>17.9&&p.x<19.55&&p.z> -17.67&&p.z< -8.33&&p.y>.59&&p.y<3.78)discard;`);
 w.street=true;
 w.limit([-3.65,-.05,-.5],[3.65,3.6,1.13]);
 w.limit([-9.6,5.8,-28.8],[-8.2,9.5,-17.4]);
 w.limit([17.85,.5,-17.8],[19.6,3.9,-8.2]);
 // Level 3 retains the original door, north glazing and furniture.
 // The public plan supplies the continuous slab and central well instead
 // of a second solid floor and a wall across the lower staircase.
 put('lobby/south',-4,2.7,-9,.18,5.4,18,stone);
 put('lobby/north',6,2.7,-2.05,.18,5.4,4.1,stone);
 put('aisle/downlight',7.35,4.14,-6.05,.32,.08,.32,0xffedce,'emitter');
 put('aisle/east',7.35,2.7,-4.1,2.7,5.4,.18,stone);
 put('aisle/north',8.7,2.7,-6.05,.18,5.4,3.9,wood);
 put('reading/return',13.45,2.7,-8,9.5,5.4,.18,wood);
 put('lobby/reveal',1,4.8,-.1,10,1.2,.2,stone);
 put('reading/upper',18.18,4.8,-13,.42,1.2,10,stone);
 put('lobby/front-south',-3.79,2.1,-.1,.42,4.2,.2,stone);
 put('lobby/front-north',4.79,2.1,-.1,2.42,4.2,.2,stone);
 for(const s of [-1,1]){
  const x=s*2.48;
  solid(x,0,-.07,2.2,3.55,.16);
  put('entry/jamb/'+s,s*1.29,2.1,-.08,.18,4.2,.16,steel);
  put('entry/sill/'+s,x,.095,-.06,2.2,.19,.3,steel);
  put('entry/cap/'+s,x,3.855,-.06,2.2,.69,.3,steel);
  w.pane('entry/side/'+s,x,.19,3.51,.02,2.2);
  for(const dx of [-1.1,0,1.1])w.frame.box(steel,x+dx,1.85,.02,.066,3.35,.23);
  w.frame.box(steel,x,2.76,.02,2.2,.08,.23);
 }
 put('entry/header',0,3.48,-.08,2.4,1.44,.16,steel);
 // Fixed panes with one continuous collision plane and open masonry reveals.
 solid(18.18,0,-13,.18,4.2,10);
 put('reading/sill',18.18,.295,-13,.42,.59,10,stone);
 put('reading/head',18.18,3.99,-13,.42,.42,10,stone);
 for(const side of [-1,1])put('reading/reveal/'+side,18.18,2.18,-13+side*4.835,.42,3.2,.33,stone);
 w.pane('reading/north',18.18,.59,3.78,-13,9.34,true);
 for(let i=0;i<=7;i++)w.frame.box(steel,18.18,2.185,-17.67+i*9.34/7,.22,3.19,.065);
 for(const z of [-17.6,-13,-8.4])put('reading/beam/'+z,12.1,4.05,z,12.2,.3,.32,0x928777);
 for(const x of [-1.5,2,7.35,9.06,14.94]){
  const z=x===7.35?-6.05:x>8?-13:-9;
  put('entry/beam/'+x,x,4.64,z,.19,.92,x===7.35?3.8:x>8?9.8:17.6,stone,'trim');
 }
 // Preserve the existing reading furniture and relocate it as one unit.
 for(const a of wings[11]){
  if(!/^reading\/[+-]?1--/.test(a[0]))continue;
  const b=a.slice();b[1]+=12;b[2]-=3.24;b[3]+=.56;
  if(b[0].includes('/cord')){b[2]=3.43;b[5]=1.54}
  parts.push(b);
 }
 for(let i=0;i<17;i++)put('reading/board/'+i,12.1,.001,-17.8+i*.6,12.18,.002,.012,0x815e42,'trim');
 put('info/desk',-1.54,.49,-8.55,1.12,.98,6.7,wood);
 put('info/cap',-1.54,1,-8.55,1.26,.08,6.82,stone);
 for(const z of [-10.25,-6.85]){
  put('info/stem/'+z,-1.45,1.21,z,.09,.35,.08,steel);
  put('info/display/'+z,-1.45,1.46,z,.09,.42,.64,0x26363e);
 }
 for(const x of [-1.5,2])for(const z of [-2,-6,-10,-14]){
  put('lobby/downlight/'+x+'/'+z,x,4.14,z,.32,.08,.32,0xffedce,'emitter');
 }
 return {parts,w};
}
// Floor 3 café excerpt. The south doorway is at the centre of the 30.37 m
// survey edge. Extend the original side glazing to the west return.
function moffittLevel(group,solid){
 const parts=[],w=glazing(group,`
  if(p.x< -14.88&&p.x> -16.7&&p.z> -9.88&&p.z< -3.32&&p.y>.64&&p.y<2.18)discard;`);
 w.street=true;
 w.limit([-16.75,.59,-10],[-14.8,2.25,-3.24]);
 w.limit([-1.24,0,-.36],[1.24,2.8,1.15]);
 const west=-15.21,shift=west+9.5;
 for(const raw of wings[29]){
  const a=raw.slice(),id=a[0];
  if(id==='approach/room.daylight')continue;
  if(/^approach\/room\.(slate|end|ceiling)$/.test(id)){
   a[1]+=shift/2;a[4]-=shift;
  }else if(/^approach\/room\.(sill|shade|post|window|rear)/.test(id))a[1]+=shift;
  else if(id==='approach/room.lightwell'||id.startsWith('cafe/beam'))a[1]=-9.75;
  parts.push(a);
 }
 // No walk-through from the seating into the adjacent copy centre.
 parts.push(['cafe/return',-12.355,1.6,-3.2,5.71,3.2,.15,0xb9ac95,'solid']);
 w.pane('fsm/west',west,.64,2.18,-6.6,6.56,true);
 solid(west,.64,-6.6,.14,1.54,6.8);
 for(const z of [-9.94,-3.26])w.frame.box(0x393734,west,1.41,z,.29,1.55,.15);
 for(const y of [.64,2.18])w.frame.box(0x56463a,west,y,-6.6,.38,.06,6.8);
 for(const x of [-12.28,-7.19])for(const z of [-4.65,-7.65]){
  parts.push(['cafe/spot/'+x+'/'+z,x,3.14,z,.18,.06,.18,0xffecd8,'emitter']);
 }
 for(const z of [-4.65,-7.65]){
  for(const raw of wings[29]){
   if(!raw[0].startsWith('approach/room.window'))continue;
   const a=raw.slice();
   a[0]='centre/'+z+'/'+a[0];a[1]+=-11.1+8.52;a[3]+=z+4.65;
   parts.push(a);
  }
 }
 return {parts,w};
}

// The Koret desk is SOUTH of the circular hall, not on its west axis.
// Rotate the jambs, paired piers, sconces and desk as one assembly.
function koretLevel(group){
 const parts=[],w=glazing(group,`
   if(abs(p.x)<1.13&&p.z>-.44&&p.z<.85&&p.y>2.97&&p.y<3.79)discard;`);
 w.street=true;
 w.limit([-1.25,0,-.49],[1.25,3.9,1.12]);
 w.pane('koret/transom',0,2.97,3.79,.065,2.26);
 for(const x of [-.57,0,.57])w.frame.box(0x483e32,x,3.38,.065,.045,.82,.12);
 for(const raw of wings[22]){
  const a=raw.slice(),id=a[0];
  if(id==='koret/inlaid border'||id==='koret/marble'||id.startsWith('detail/inlay'))continue;
  if(id.startsWith('koret/')){
   [a[1],a[3]]=[a[3]+5.05,-a[1]-5.05];
   [a[4],a[6]]=[a[6],a[4]];
   if(id==='koret/roundel')a[2]=.008;
  }else{
   if(id==='hall/side-1'||/^hall\/(rib|skirt|light)-/.test(id))continue;
   // Doe F2, p.1. Split the lobby partition around the north opening.
   // The gallery supplies both liners and the soffit. Keep the desk intact.
   if(id==='hall/side1'){
    parts.push([id+'/east',4,2.175,-1.825,.18,4.35,3.65,a[7],'solid'],
     [id+'/west',4,2.175,-9.225,.18,4.35,5.55,a[7],'solid'],
     [id+'/head',4,3.625,-5.05,.18,1.45,2.8,a[7],'solid']);
    continue;
   }
   if(id==='hall/rib14'||id==='hall/light14'||id==='hall/skirt14')continue;
   if(id==='hall/skirt12'){a[3]=-2.825;a[6]=1.65}
   if(id==='hall/skirt16'){a[3]=-7.225;a[6]=1.55}
   if(id==='hall/ceiling'||id==='hall/tile'){a[1]=-1;a[4]=10}
   if(id==='hall/tile')a[2]=-.11;
  }
  parts.push(a);
 }
 const blue=0x515f68,trim=0xd5b387;
 parts.push(['hall/west',1,2.15,-9.15,6,.2+4.1,.18,blue,'solid'],
  ['desk/back',-6,2.15,-6,.2,4.3,12,0xd2b987,'solid'],
  ['desk/cheek',-2.07,2.14,-.53,.19,4.28,1.06,blue,'solid'],
  ['desk/west',-2.07,2.14,-10.52,.19,4.28,2.96,blue,'solid'],
  ['desk/light',-4,3.94,-5.05,.62,.2,.62,0xffe0a9,'emitter'],
  ['desk/reveal',-4,2.13,-.1,4,4.26,.2,blue,'solid'],
  ['desk/terminal',-3.96,1.26,-5.05,.12,.42,.58,0x302d28,'solid']);
 // Flush stone inlay, never a collision wall or a filled cylinder.
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24;
  parts.push(['hall/inlay/'+i,1.68*Math.cos(a),.005,-5.05+1.68*Math.sin(a),.069,.008,.226,
   i%2?trim:0x745846,'trim',false,0,0,'',-a]);
 }
 for(const [y,h] of [[2.865,.21],[4.07,.56]])
  parts.push(['entry/rail/'+y,0,y,-.08,2.4,h,.16,0x513e30,'solid']);
 for(const dx of [-1.165,1.165])parts.push(['entry/stile/'+dx,dx,3.38,-.08,.07,.82,.16,0x513e30,'solid']);
 return {parts,w};
}
