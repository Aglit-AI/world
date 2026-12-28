// Thomas Guignard, Caltech Hall (20 July 2024), image 7377. Five
// rounded lights across a structural bay facing the mountains. Repeating
// the module on the other bays and the south wall is an estimate.
import {hallFrame} from './caltechHallPlan.js';
const count=15,pitch=hallFrame.width/count;
function aperture(T,w,h,r){
  const s=new T.Shape(),x=w/2,y=h/2;
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);
  s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);
  s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);
  s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);s.closePath();
  return s;
}
function batch({T,parent},geo,mat,label,records){
  const mesh=new T.InstancedMesh(geo,mat,records.length);
  mesh.name='Caltech Hall · Lookout · '+label;
  mesh.userData.components=records.map(({x,y,z,...metadata},i)=>{
    mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,z));
    return metadata;
  });
  mesh.addEventListener('dispose',()=>{geo.dispose();mat.dispose()});
  parent.add(mesh);
}
export function lookoutWindows(kit,cx,level,side){
  const {T,z}=kit;
  const surround=new T.Shape();
  surround.moveTo(-pitch/2,-2.135);surround.lineTo(pitch/2,-2.135);
  surround.lineTo(pitch/2,2.135);surround.lineTo(-pitch/2,2.135);surround.closePath();
  const rim=aperture(T,1.19,2.32,.2),pane=aperture(T,1.11,2.24,.16);
  surround.holes.push(aperture(T,1.19,2.32,.2));
  rim.holes.push(aperture(T,1.11,2.24,.16));
  const locations=(label,depth)=>Array.from({length:count},(_,i)=>({
    id:'caltech-tower/9/'+side+'/'+i+(label?'/'+label:''),glass:!label,lightSource:false,
    x:cx+(i-7)*pitch,y:level+2.135,z:z-depth/2}));
  for(const [shape,label,depth,color] of [[surround,'surround',.31,'#e0dcd0'],[rim,'frame',.17,'#413e39']]){
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:4});
    batch(kit,geo,new T.MeshLambertMaterial({color}),side+' '+label,locations(label,depth));
  }
  const glass=new T.MeshBasicMaterial({color:'#728b97',transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false});
  glass.forceSinglePass=true;
  batch(kit,new T.ShapeGeometry(pane,4),glass,side+' glass',locations('',0));
}

// Only the visible north study bay. Exact spacing, finish and controls
// are estimates. The photograph shows illuminated rectangular diffusers.
export const lookoutLights=[];
for(let row=0;row<5;row++)for(let col=0;col<4;col++){
  lookoutLights.push({id:'caltech-tower/9/study/'+row+'/'+col,position:[-10.4+col*1.83,3.39,-9.65+row*1.24],
    kind:'ceiling panel',scope:'9',color:'#fff1ce',control:'room',groupId:'caltech-tower/9/study',glass:null,lightSource:true});
}
export function lookoutRoom(kit,cx,cz,level){
  const {T,box,night,parent}=kit;
  box(cx,level+3.49,cz,hallFrame.width,.17,hallFrame.depth,0,'#e1dbcd');
  const lamps=lookoutLights.map(l=>({...l,x:cx+l.position[0],y:level+l.position[1],z:cz+l.position[2]}));
  const mat=new T.MeshLambertMaterial({color:'#f5efdb',emissive:lamps[0].color});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.lookoutNight=night;
    shader.fragmentShader='uniform float lookoutNight;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=mix(.42,1.15,lookoutNight);');
  };
  batch(kit,new T.BoxGeometry(1.21,.044,.31),mat,'panel diffusers',lamps);
  // The carpet itself receives the downward light. Stop at the north
  // reading area's boundary, before the enclosed central shaft.
  const geo=new T.PlaneGeometry(hallFrame.width,6.7,46,14);
  geo.rotateX(-Math.PI/2);
  const p=geo.attributes.position,light=new Float32Array(p.count);
  for(let i=0;i<p.count;i++)for(const {position:[x,h,z]} of lookoutLights){
    const d2=(p.getX(i)-x)**2+(p.getZ(i)-7.1-z)**2;
    if(d2<16)light[i]+=h*2.3*(1-d2/16)**2/(d2+h*h)**1.5;
  }
  geo.setAttribute('panelLight',new T.BufferAttribute(light,1));
  const carpet=new T.MeshLambertMaterial({color:'#766d64'});
  carpet.onBeforeCompile=shader=>{
    shader.uniforms.lookoutNight=night;
    shader.vertexShader='attribute float panelLight; varying float roomLux;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n roomLux=panelLight;');
    shader.fragmentShader='uniform float lookoutNight; varying float roomLux;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*vec3(1.,.9,.72)*roomLux*mix(.42,1.15,lookoutNight);\n#include <opaque_fragment>');
  };
  const rug=new T.Mesh(geo,carpet);
  rug.position.set(cx,level+.014,cz-7.1);
  rug.userData.components=[{id:'caltech-tower/9/study/carpet',glass:false,lightSource:false}];
  geo.addEventListener('dispose',()=>carpet.dispose());
  parent.add(rug);
}
