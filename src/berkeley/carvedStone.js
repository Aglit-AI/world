import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';
export {reliefFinish};

// Keep the same one-mesh kit and all its ground, yaw and contact conventions.
// Reuse unit positions and triangle indices, never placed meshes or materials.
// Avoid allocating a BufferGeometry, attributes and matrices per stone or joint.
const templates=new Map();
function template(n){
  if(templates.has(n))return templates.get(n);
  const geo=n?new T.SphereGeometry(1,n,Math.max(6,Math.ceil(n*.65))):new T.BoxGeometry();
  const data={positions:geo.attributes.position.array,indices:geo.index.array};
  geo.dispose();
  if(n<=48&&templates.size<48)templates.set(n,data);
  return data;
}

export function carvedStone(x,z,ground,store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {indices,vertices,vertex}=g;
  const v=new T.Vector3(),axis=new T.Vector3(),up=new T.Vector3(0,1,0);
  const euler=new T.Euler(),rot=new T.Quaternion();
  function place(n,a,y,b,w,h,d,ink,yaw,tilt,pitch){
    const sample=template(n),p=sample.positions,start=vertices.length/3;
    const turn=yaw||tilt||pitch;
    if(turn)rot.setFromEuler(euler.set(pitch,yaw,tilt,'YXZ'));
    g.ink(ink);
    for(let i=0;i<p.length;i+=3){
      v.set(p[i]*w,p[i+1]*h,p[i+2]*d);
      if(turn)v.applyQuaternion(rot);
      vertex(a+v.x,y+v.y,b+v.z);
    }
    for(const i of sample.indices)indices.push(start+i);
  }
  function block(a,y,b,w,h,d,c,yaw=0,tilt=0,pitch=0){
    place(0,a,y,b,w,h,d,c,yaw,tilt,pitch);
  }
  function oval(a,y,b,w,h,d,c,lean=0,pitch=0,n=14){
    place(n,a,y,b,w,h,d,c,0,lean,pitch);
  }
  function beam(p,q,r,c,end=r,n=10){
    axis.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
    if(axis.lengthSq()<1e-10)return;
    rot.setFromUnitVectors(up,axis.normalize());
    const start=vertices.length/3;
    g.ink(c);
    for(let i=0;i<n;i++){
      const t=2*Math.PI*i/n;
      v.set(Math.sin(t),0,Math.cos(t)).applyQuaternion(rot);
      vertex(p[0]+v.x*r,p[1]+v.y*r,p[2]+v.z*r);
      vertex(q[0]+v.x*end,q[1]+v.y*end,q[2]+v.z*end);
      const j=start+i*2,k=start+(i+1)%n*2;
      if(r)indices.push(j,k,k+1);
      if(end)indices.push(j,k+1,j+1);
    }
    // Split normal at each rim. Triangulate the caps without centre fans.
    for(let side=0;side<2;side++){
      if(!(side?end:r))continue;
      const first=vertices.length/3;
      for(let j=0;j<n;j++){
        const pos=start+side+2*(side?j:n-1-j);
        vertices.push(vertices[3*pos],vertices[3*pos+1],vertices[3*pos+2]);
        g.rgb.push(g.rgb[3*pos],g.rgb[3*pos+1],g.rgb[3*pos+2]);
        if(j>=2)indices.push(first,first+j-1,first+j);
      }
    }
  }
  const disk=(a,b,y,h,r,c,top=r,n=40)=>beam([a,y,b],[a,y+h,b],r,c,top,n);
  return Object.assign(g,{block,oval,beam,disk});
}
