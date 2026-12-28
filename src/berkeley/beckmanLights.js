// Beckman Auditorium gallery, https://auditoriums.caltech.edu/beckman-auditorium
// Positions in metres east, up, south of the drum axis. Interior heights
// reference the lobby floor. Exterior heights reference the south sill datum.
// One slot per modeled lamp, in the same order as the instanced fixture mesh.
import {mountSurfaces} from './beckmanSurfaces.js';
import {LANTERN} from '../anime/look/palette.js';
import {house,portalAngle} from './beckmanPlan.js';
const fixtures=[];
function add(group,index,kind,position,size,yaw,documented=true){
  fixtures.push({id:'caltech-drum/'+group+'/'+index+'/lamp',group,kind,position,size,yaw,color:documented?LANTERN:null,control:documented?'dusk':null,
    scope:group==='pendant'?'outdoor':'1',glass:null,lightSource:documented?true:null});
}
for(let i=-6;i<=6;i++){
  const a=i*portalAngle/2,s=Math.sin(a),c=Math.cos(a);
  if(i%2===0&&Math.abs(i)!==2)add('lobby-wall',i,'sconce',[s*(house+.28),2.15,c*(house+.28)],[.2,.56,.06],a,false);
  add('lobby-ceiling',i,'downlight',[s*20.1,4.12,c*20.1],[.56,.1,.56],a,false);
}
for(const j of [-1,1])for(const z of [-7,-3,1,5])
  add('orchestra-wall',j+'/'+z,'sconce',[j*16.51,3.13,z],[.14,.84,.27],0);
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
  mountSurfaces(b,kit,fixtures);
  const {T,parent,night}=kit;
  const art=b.campusArt,[cx,cz]=art.center,datum=b.base-b.lift;
  const geo=new T.BoxGeometry(),mat=new T.MeshLambertMaterial({color:'#d7b78a',emissive:LANTERN});
  // Preserve slot IDs while leaving unverified lobby lenses unlit.
  geo.setAttribute('documentedLamp',new T.InstancedBufferAttribute(
    Float32Array.from(fixtures,f=>f.lightSource===true?1:0),1));
  const mesh=new T.InstancedMesh(geo,mat,fixtures.length),pose=new T.Object3D();
  mesh.name='Beckman Auditorium · fixture faces';
  mesh.userData.components=art.lightSlots=beckmanLights;
  fixtures.forEach(({position:[x,h,z],scope,size,yaw},i)=>{
    pose.position.set(cx+x,datum+h+(scope==='outdoor'?0:art.level),cz+z);
    pose.rotation.y=yaw;pose.scale.set(...size);pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix);
  });
  mat.customProgramCacheKey=()=>'caltech-drum-lamps-2';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.beckmanDusk=night;
    shader.vertexShader='attribute float documentedLamp; varying float lampOn;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n lampOn=documentedLamp;');
    shader.fragmentShader='varying float lampOn; uniform float beckmanDusk;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance*=lampOn*mix(.12,1.55,beckmanDusk);');
  };
  mesh.addEventListener('dispose',()=>{geo.dispose();mat.dispose()});
  parent.add(mesh);
}
