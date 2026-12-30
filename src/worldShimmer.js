// Feedback for committed Dev geometry only. Sample the actual replacement
// vertices so the glints follow the silhouette and respect depth.
import * as T from 'three';
const active=new Set();
export function shimmer(roots,camera){
  if(!camera||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const meshes=[];
  for(const root of roots)root.traverseVisible(m=>{
    if(m.isMesh&&m.geometry.attributes.position?.count&&(!m.isInstancedMesh||m.count))meshes.push(m);
  });
  if(!meshes.length)return;
  const xyz=[],phase=[],p=new T.Vector3(),matrix=new T.Matrix4(),eye=camera.getWorldPosition(new T.Vector3());
  const parent=roots[0].parent;
  if(!parent)return;
  parent.updateWorldMatrix(true,false);
  const inverse=parent.matrixWorld.clone().invert();
  for(let i=0;i<240;i++){
    const mesh=meshes[Math.floor(Math.random()*meshes.length)];
    mesh.updateWorldMatrix(true,false);
    const pos=mesh.geometry.attributes.position;
    p.fromBufferAttribute(pos,Math.floor(Math.random()*pos.count));
    if(mesh.isInstancedMesh){
      mesh.getMatrixAt(Math.floor(Math.random()*mesh.count),matrix);
      p.applyMatrix4(matrix);
    }
    p.applyMatrix4(mesh.matrixWorld);
    if(p.distanceToSquared(eye)>180**2)continue;
    p.lerp(eye,.002).applyMatrix4(inverse);
    xyz.push(p.x,p.y,p.z);
    phase.push(Math.random());
  }
  if(!phase.length)return;
  while(active.size>=4)active.values().next().value();
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('phase',new T.Float32BufferAttribute(phase,1));
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{progress:{value:0}},
    vertexShader:`
      attribute float phase;
      uniform float progress;
      varying float glow;
      void main(){
        float t=clamp(2.0*progress-phase,0.,1.);
        glow=sin(3.14159*t);
        vec4 v=modelViewMatrix*vec4(position+vec3(0.,t*.9,0.),1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=glow*clamp(380./max(1.,-v.z),5.,18.);
      }`,
    fragmentShader:`
      varying float glow;
      void main(){
        vec2 d=abs(gl_PointCoord*2.-1.);
        float a=1.-smoothstep(.06,1.,length(d)+6.*d.x*d.y);
        gl_FragColor=vec4(1.,.84,.49,a*glow);
      }`
  });
  const points=new T.Points(geometry,material);
  points.raycast=()=>{};
  parent.add(points);
  const start=performance.now();
  let frame;
  function stop(){
    if(!active.delete(stop))return;
    cancelAnimationFrame(frame);
    points.removeFromParent();
    geometry.dispose();
    material.dispose();
  }
  active.add(stop);
  function tick(now){
    const t=(now-start)/1150;
    if(t>=1||document.hidden||!parent.parent)return stop();
    material.uniforms.progress.value=t;
    frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
}
