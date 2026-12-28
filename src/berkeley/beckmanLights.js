// Beckman Auditorium gallery, https://auditoriums.caltech.edu/beckman-auditorium
// Positions in metres east, up, south of the drum axis. Interior heights
// reference the lobby floor. Exterior heights reference the south sill datum.
// One slot per modeled lamp, in the same order as the instanced fixture mesh.
import {mountSurfaces} from './beckmanSurfaces.js';
import {LANTERN} from '../anime/look/palette.js';
import {house,portalAngle} from './beckmanPlan.js';
const fixtures=[];
function add(group,index,kind,position,size,yaw,documented=true){
  const outdoor=group==='pendant';
  fixtures.push({id:'caltech-drum/'+group+'/'+index+'/lamp',group,kind,position,size,yaw,color:documented?LANTERN:null,control:documented?(outdoor?'dusk':'room'):null,
    groupId:'caltech-drum/'+group,
    scope:outdoor?'outdoor':group==='orchestra-wall'?'2':'1',glass:null,lightSource:documented?true:null});
}
for(let i=-6;i<=6;i++){
  const a=i*portalAngle/2,s=Math.sin(a),c=Math.cos(a);
  if(i%2===0&&Math.abs(i)!==2)add('lobby-wall',i,'sconce',[s*(house+.28),2.15,c*(house+.28)],[.2,.56,.06],a,false);
  add('lobby-ceiling',i,'downlight',[s*20.1,4.12,c*20.1],[.56,.1,.56],a,false);
}
// Keep the historical per-instance IDs while correcting the elevation.
// The gallery shows shallow uplights above the balcony fascia. The
// opposite side, pitch and mounting height remain estimates.
for(const j of [-1,1])for(const key of [-7,-3,1,5]){
  const z=-7+(key+7)*.875;
  add('orchestra-wall',j+'/'+key,'sconce',[j*16.60,8.09,z],[.32,.045,.69],0);
}
for(let i=-8;i<=8;i++)for(const r of [10,12.4,14.8]){
  const a=i*.13;
  add('balcony-soffit',i+'/'+r,'downlight',[r*Math.sin(a),4.91,r*Math.cos(a)],[.22,.07,.22],a);
}
// Only four luminous undersides can be identified in the south dusk view.
// The bronze body and stem remain on the ordinary opaque material.
for(const j of [1,3,29,31]){
  const a=j*Math.PI/16;
  add('pendant',j,'pendant',[24.6*Math.sin(a),6.01,24.6*Math.cos(a)],[.23,.08,.23],a);
}
export const beckmanLights=fixtures;

// Baked once per streamed drum. ONE draw for every luminous face. The
// stationary brackets and housings stay in the ordinary masonry batch.
export function mountLights(b,kit){
  if(!kit||!Number.isFinite(b.campusArt.level))return;

  const {T,parent,night}=kit;
  const art=b.campusArt,[cx,cz]=art.center,datum=b.base-b.lift;
  const posts=art.pathPosts||[];
  const slots=fixtures.concat(posts.map(([x,h,z],i)=>({
    id:'caltech-drum/south/post/'+i+'/lamp',group:'path',groupId:'caltech-drum/south',
    kind:'bollard',position:[x,h+1.10,z],scope:'outdoor',yaw:0,size:[.18,.15,.18],
    glass:null,lightSource:true,control:'dusk',color:LANTERN
  })));
  mountSurfaces(b,kit,slots);
  // The opaque bowl touches the plaster at |x|=16.79. Only the top
  // diffuser emits. The mount has its own opaque component ID.
  const sconces=slots.filter(f=>f.group==='orchestra-wall');
  const bowl=new T.BoxGeometry(.38,.235,.76);
  const finish=new T.MeshLambertMaterial({color:'#e4d8bf'});
  const mounts=new T.InstancedMesh(bowl,finish,sconces.length);
  mounts.name='Beckman Auditorium · upper wall mounts';
  mounts.userData.components=sconces.map(({id,position:[x,h,z]},i)=>{
    mounts.setMatrixAt(i,new T.Matrix4().makeTranslation(cx+x,datum+art.level+h-.14,cz+z));
    return {id:id.slice(0,-5),glass:false,lightSource:false};
  });
  mounts.addEventListener('dispose',()=>{bowl.dispose();finish.dispose()});parent.add(mounts);
  if(posts.length){
    const pipe=new T.CylinderGeometry(1,1,1,12),metal=new T.MeshLambertMaterial({color:'#343639'});
    const parts=[['base',.025,.135,.18],['stem',.56,.10,.93],['cap',1.2275,.135,.105]];
    const hardware=new T.InstancedMesh(pipe,metal,posts.length*parts.length),pose=new T.Object3D();
    hardware.name='Beckman Auditorium · path light housings';
    hardware.userData.components=posts.flatMap(([x,h,z],i)=>parts.map(([name,dy,r,t],j)=>{
      pose.scale.set(r,t,r);pose.position.set(cx+x,datum+h+dy,cz+z);pose.updateMatrix();
      hardware.setMatrixAt(i*parts.length+j,pose.matrix);
      return {id:'caltech-drum/south/post/'+i+'/'+name,glass:false,lightSource:false};
    }));
    hardware.addEventListener('dispose',()=>{pipe.dispose();metal.dispose()});parent.add(hardware);
  }
  const geo=new T.BoxGeometry(),mat=new T.MeshLambertMaterial({color:'#d7b78a',emissive:LANTERN});
  // Preserve slot IDs while leaving unverified lobby lenses unlit.
  geo.setAttribute('documentedLamp',new T.InstancedBufferAttribute(
    Float32Array.from(slots,f=>f.lightSource===true?1:0),1));
  // Signed face normal for downlights (-1), uplights (+1), and
  // omnidirectional path diffusers (0). Never illuminate the casing.
  geo.setAttribute('emittingSide',new T.InstancedBufferAttribute(
    Float32Array.from(slots,f=>f.kind==='bollard'?0:f.kind==='sconce'?1:-1),1));
  geo.setAttribute('roomLamp',new T.InstancedBufferAttribute(
    Float32Array.from(slots,f=>f.control==='room'?1:0),1));
  const mesh=new T.InstancedMesh(geo,mat,slots.length),pose=new T.Object3D();
  mesh.name='Beckman Auditorium · fixture faces';
  mesh.userData.components=art.lightSlots=slots;
  slots.forEach(({position:[x,h,z],scope,size,yaw},i)=>{
    pose.position.set(cx+x,datum+h+(scope==='outdoor'?0:art.level),cz+z);
    pose.rotation.y=yaw;pose.scale.set(...size);pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix);
  });
  mat.customProgramCacheKey=()=>'caltech-drum-lamps-3';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.beckmanDusk=night;
    const fields='varying vec2 lensUV; varying vec3 lampMode;\n';
    shader.vertexShader=fields+`attribute float documentedLamp;
      attribute float emittingSide;
      attribute float roomLamp;
    `+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      lensUV=position.xz;
      lampMode=vec3(documentedLamp*step(abs(emittingSide),normal.y*emittingSide),
        roomLamp,step(.5,-emittingSide)*roomLamp);`);
    shader.fragmentShader=fields+'uniform float beckmanDusk;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      float lens=1.-lampMode.z*smoothstep(.42,.49,length(lensUV));
      float outputLevel=mix(mix(.04,1.25,beckmanDusk),mix(.68,1.0,beckmanDusk),lampMode.y);
      totalEmissiveRadiance*=lampMode.x*lens*outputLevel;`);
  };
  mesh.addEventListener('dispose',()=>{geo.dispose();mat.dispose()});
  parent.add(mesh);
}
