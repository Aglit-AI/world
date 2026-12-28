import {wingPlans} from './wingPlans.js';
import {wings} from './libraryWingData.js';
// The existing entrance owns the sill, moving door and external approach.
// Register Iris's room in metres behind the streamed survey door.
export function libraryWing(slot,origin,floor,site,yaw,{T,box,createStore,createSolids}){
 const group=new T.Group(),store=createStore(),seats=[],batches=new Map();
 const [X,Z]=site(0),angle=yaw+Math.PI/2,starr=slot===11,cafe=slot===29;
 const name=starr?'C. V. Starr East Asian Library':cafe?'Free Speech Movement Café':'Bancroft Library · Koret Lobby';
 group.position.set(origin.x+X,origin.y+floor,origin.z+Z);group.rotation.y=angle;
 group.name=name;group.userData={detailTier:1,estimated:true,trainingEligible:false,revision:'2427-r1',entrance:'campus-slot-'+slot};
 const finish=document.createElement('canvas');finish.width=finish.height=128;
 const ctx=finish.getContext('2d');
 ctx.fillStyle='#fcfaf5';ctx.fillRect(0,0,128,128);
 for(let j=0;j<2300;j++){
  ctx.fillStyle=j%2?'#e4ded3':'#eeeae0';ctx.fillRect((j*53+j*j*7)%127,(j*17+j*j*3)%128,2,1);
 }
 ctx.fillStyle='#cdc4b9';ctx.fillRect(0,0,1,128);ctx.fillRect(0,0,128,1);
 const map=new T.CanvasTexture(finish);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;
 const obstacles=[],plans=wingPlans[slot];
 function solid(x,y,z,w,h,d){
  obstacles.push([x,y,z,w,h,d]);
  const [a,b]=site(z,-x);
  store.add(box(origin.x+a,origin.z+b,w/2,d/2,angle,origin.y+floor+y,origin.y+floor+y+h,'smooth',{noGrip:true}));
 }
 const height=starr?7.59:cafe?3.2:4.35,half=starr?5.5:cafe?9.5:4;
 const parts=wings[slot].slice();
 for(const side of [-1,1]){
  const edge=cafe&&side>0?2.5:half;
  parts.push(['return/'+side,side*(edge+1.2)/2,height/2,-.09,edge-1.2,height,.16,0xcabfa8,'solid']);
  if(starr){
   solid(side*1.51,0,-4.56,.22,5,9.12);
   parts.push(['stair panel/'+side,side*3.46,1.57,-4.56,4.05,3.14,9.12,0x958c73,'solid']);
  }
 }
 parts.push(['header',0,(height+2.76)/2,-.09,2.4,height-2.76,.16,0x998874,'solid']);
 for(const [id,x,y,z,w,h,d,color,kind,glass,rx=0,rz=0,shape] of parts){
  if(kind==='limit'){solid(x,y-h/2,z,w,h,d);continue}
  const lit=/linear|lightwell|diffuser|beam\d+$|\/light-?\d+$/.test(id)&&!id.startsWith('hall/beam')&&!id.startsWith('reading/beam');
  const round=shape==='horizontal disk'||shape==='cylinder';
  const type=glass?'glass':lit?'lamp':Math.max(w,h,d)>2&&!round?'finish':'plain';
  const key=type+(round?'/round':'');
  if(!batches.has(key))batches.set(key,{type,round,items:[]});
  const m=new T.Object3D();m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,0,rz);m.updateMatrix();
  batches.get(key).items.push([id,m.matrix,color]);
  if(id.endsWith('seat')){
   const base=starr?3.24:0;
   seats.push({x,y:base,z,yaw:/chair-1|\-1 seat/.test(id)?0:Math.PI,width:w,height:y+h/2-base});
  }
  if(kind==='solid'&&!rx&&!rz&&(!id.includes('chair')||id.endsWith('seat'))&&Math.max(w,h,d)>.25)
   solid(x,y-h/2,z,w,h,d);
 }
 for(const {type,round,items} of batches.values()){
  const glass=type==='glass';
  const mat=new T.MeshStandardMaterial({roughness:glass?.2:.8,transparent:glass,opacity:glass?.23:1,depthWrite:!glass,
   map:type==='finish'?map:null,emissive:type==='lamp'?0xffde91:0x1e1916});
  if(mat.map)mat.onBeforeCompile=s=>{
   s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    vec3 scaleM=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vMapUv=uv*(abs(normal.y)>.5?scaleM.xz:abs(normal.x)>.5?scaleM.zy:scaleM.xy)/1.32;`);
  };
  const mesh=new T.InstancedMesh(round?new T.CylinderGeometry(.5,.5,1,24):new T.BoxGeometry(),mat,items.length);
  items.forEach(([,matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))});
  mesh.userData={detailTier:1,ids:items.map(a=>a[0]),glass};mesh.receiveShadow=true;group.add(mesh);
 }
 return {group,store,seats,floor,solids:createSolids([store]),roomName:()=>name,
  mapAt(u,v,y){
   const f=starr&&y<origin.y+floor+2.9?plans[1]:plans[0];
   return {id:f.id,plans,obstacles,name,x:-v,z:u,planAngle:-angle,
    room:starr?(f.id==='3'?'Reading area':'East lobby'):cafe?(u< -3.2?'Café seating':'Passage'):'Koret Lobby'};
  },
  floorAt:u=>floor+(starr?Math.max(0,Math.min(3.24,(-u-3)*.18/.34)):0),
  dispose(){group.removeFromParent();for(const m of group.children){m.dispose();m.geometry.dispose();m.material.dispose()}map.dispose();store.clear()}};
}
