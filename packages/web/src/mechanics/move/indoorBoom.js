// Some indoor decks supply walking heights without registering wall
// contacts. Sweep the actual opaque boxes too, including the thin underside
// of a ceiling entered from a taller bay. Never use a whole room's bounds.
import {Matrix4,Vector3} from 'three';

const rooms=new WeakMap();
const local=new Matrix4(),world=new Matrix4(),center=new Vector3();
const margin=.22;

function collect(group){
  const batches=[];
  group.traverse(mesh=>{
    if(!mesh.isMesh||mesh.geometry.type!=='BoxGeometry'||mesh.isSkinnedMesh)return;
    const material=mesh.material;
    if(!material||Array.isArray(material)||material.transparent||material.alphaTest>0)return;
    const g=mesh.geometry;
    if(!g.boundingBox)g.computeBoundingBox();
    batches.push({mesh,center:g.boundingBox.getCenter(new Vector3()),
      size:g.boundingBox.getSize(new Vector3()),boxes:[],matrix:new Matrix4(),version:-1});
  });
  return batches;
}

function refresh(batch){
  const {mesh,matrix,size,boxes}=batch;
  mesh.updateWorldMatrix(true,false);
  const count=mesh.isInstancedMesh?mesh.count:1,version=mesh.instanceMatrix?.version??0;
  if(version===batch.version&&count===batch.count&&matrix.equals(mesh.matrixWorld))return;
  matrix.copy(mesh.matrixWorld);
  batch.count=count;
  batch.version=version;
  let n=0;
  for(let i=0;i<count;i++){
    if(mesh.isInstancedMesh){
      mesh.getMatrixAt(i,local);
      world.multiplyMatrices(matrix,local);
    }else world.copy(matrix);
    const m=world.elements;
    // Exclude inclined trim and ramps. Keep the real plan rotation and
    // separate bounds of every tread, bridge, ceiling and landing.
    if(Math.abs(m[1])+Math.abs(m[4])+Math.abs(m[6])+Math.abs(m[9])>1e-5)continue;
    const scale=Math.hypot(m[0],m[2]),w=scale*size.x,h=Math.abs(m[5])*size.y,
      d=Math.hypot(m[8],m[10])*size.z;
    const span=Math.max(w,d),depth=Math.min(w,d);
    const slab=h>=.015&&depth>=.2&&span>=.7&&h<=span;
    const panel=h>=1.15&&depth>=.05&&span>=.7;
    if(!slab&&!panel)continue;
    center.copy(batch.center).applyMatrix4(world);
    const q=boxes[n]??={};
    q.x=center.x;q.y=center.y;q.z=center.z;
    q.c=m[0]/scale;q.s=m[2]/scale;
    q.w=w*.5;q.h=h*.5;q.d=d*.5;
    n++;
  }
  boxes.length=n;
}

// Clip the finite segment on all three local axes. A parallel ray
// outside a slab misses it. A ray exactly on an edge remains finite.
function clip(q,x,y,z,dx,dy,dz,dist){
  const a=x-q.x,b=z-q.z;
  let near=0,far=dist;
  for(let axis=0;axis<3;axis++){
    const p=axis===0?y-q.y:axis===1?a*q.c+b*q.s:b*q.c-a*q.s;
    const v=axis===0?dy:axis===1?dx*q.c+dz*q.s:dz*q.c-dx*q.s;
    const extent=axis===0?q.h:axis===1?q.w:q.d;
    // A target within the safety margin can still orbit away from a
    // jamb or parallel to it without ever entering the physical box.
    if(Math.abs(p)>extent&&p*v>=0)return dist;
    const half=extent+margin;
    if(Math.abs(v)<1e-7){
      if(Math.abs(p)>half)return dist;
      continue;
    }
    const t=-p/v,r=half/Math.abs(v);
    near=Math.max(near,t-r);
    far=Math.min(far,t+r);
    if(far<near)return dist;
  }
  // When the smoothed focus grazes a surface, let the lens move away.
  if(near===0&&far<.35)return dist;
  return Math.min(dist,Math.max(.35,near));
}

export function indoorBoom(room,x,y,z,dx,dy,dz,dist){
  if(!room.group||dist<=.35)return dist;
  let batches=rooms.get(room);
  if(!batches){
    batches=collect(room.group);
    rooms.set(room,batches);
  }
  for(const batch of batches){
    let node=batch.mesh;
    while(node&&node.visible&&node!==room.group)node=node.parent;
    if(node!==room.group||!node.visible||!batch.mesh.material.visible)continue;
    refresh(batch);
    for(const q of batch.boxes){
      if(Math.abs(q.y-y)>q.h+margin+Math.abs(dy)*dist)continue;
      dist=clip(q,x,y,z,dx,dy,dz,dist);
      if(dist<=.35)return dist;
    }
  }
  return dist;
}
