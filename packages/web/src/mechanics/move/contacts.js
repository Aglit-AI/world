// Visual contacts only. The controller still moves on the continuous walking surface.
import * as T from 'three';
import { G, heightAt } from '../../core.js';

export function closeEnough(x,y,z,range=16) {
  if (G.mode !== 'play' && G.mode !== 'dialogue') return false;
  const c=G.three.camera?.position;
  return c && (x-c.x)**2+(y-c.y)**2+(z-c.z)**2<range*range;
}

export function surface(x,z,base,extra=false) {
  let y=G.sys.real?.footHeight?.(x,z) ?? heightAt(x,z);
  // For rooftops, decks and the controlled character also consult the other
  // walkable layers. A wall, ceiling or a drop is not a valid foothold.
  if (y<base-(extra ? .055 :.13)) {
    const p=G.player;
    const take=p.floorAt?.(x,z,base);
    if (take>y && take<=base+.29) y=take;
    if (p.floors) for (let i=0;i<p.floors.length;i++) {
      const top=p.floors[i](x,z,base);
      if (top>y && top<=base+.29) y=top;
    }
  }
  return Math.abs(y-base)<.39 ? y : null;
}

// One small batch shared by all feet, including actors on a reduced update rate.
// Alpha fades out around the edges. No textures, lights or per-actor draw calls.
const capacity=96, active=new Map(), tmp=new T.Object3D();
let batch;
function makeBatch() {
  const geo=new T.BufferGeometry(), positions=[0,0,0], rgba=[1,1,1,1], indices=[];
  for (let j=0;j<2;j++) for(let i=0;i<12;i++) {
    const a=i*Math.PI/6, r=j?1:.48;
    positions.push(Math.sin(a)*r,0,Math.cos(a)*r);
    rgba.push(1,1,1,j?0:.51);
    if (!j) {
      const b=i+1,c=(i+1)%12+1;
      indices.push(0,b,c,b,b+12,c+12,b,c+12,c);
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
  geo.setIndex(indices);
  const mat=new T.MeshBasicMaterial({color:0x261b32,vertexColors:true,transparent:true,opacity:.48,
    depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  const mesh=new T.InstancedMesh(geo,mat,capacity);
  mesh.name='Ground contact';mesh.frustumCulled=false;mesh.count=0;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.raycast=()=>{};
  return mesh;
}

export function contact(root,slot,x,y,z,yaw,width,length,tilt=0) {
  let list=active.get(root);
  if (!list) {list=[];active.set(root,list)}
  const mark=list[slot]??={matrix:new T.Matrix4()};
  mark.frame=G.time.frame;
  tmp.position.set(x,y+.022,z);
  tmp.rotation.set(tilt,yaw,0,'YXZ');
  tmp.scale.set(width,1,length);
  tmp.updateMatrix();
  mark.matrix.copy(tmp.matrix);
}
export function flushContacts(scene) {
  if (!active.size && !batch) return;
  if (!batch) batch=makeBatch();
  if (batch.parent!==scene) scene.add(batch);
  let count=0;
  for (const [root,list] of active) {
    let visible=true, live=false, parent=root;
    while (parent && parent!==scene) {visible=visible && parent.visible;parent=parent.parent}
    if (parent && (G.mode==='play'||G.mode==='dialogue'||G.mode==='menu')) {
      for (const mark of list) {
        if (!mark || G.time.frame-mark.frame>4) continue;
        live=true;
        if (visible && count<capacity) batch.setMatrixAt(count++,mark.matrix);
      }
    }
    if (!live) active.delete(root);
  }
  batch.count=count;batch.visible=count>0;
  if (count) batch.instanceMatrix.needsUpdate=true;
}

// Shared by roaming animals and playable forms. The original stride is
// rebuilt each frame. Sample under the moving paw and flex its short leg
// relative to the body, preserving the lift of a bound or high step.
const paw=new T.Vector3();
export function pawContacts(root,legs,heights,scale,base,shifts,dt,shadow) {
  const follow=1-Math.exp(-26*dt);
  for (let i=0;i<legs.length;i++) {
    const l=legs[i], h=typeof heights==='number'?heights:heights[i][1];
    const span=h*scale;
    if (span<.025) continue;
    l.updateWorldMatrix(true,false);
    paw.set(0,-h,0).applyMatrix4(l.matrixWorld);
    const y=surface(paw.x,paw.z,base);
    const delta=T.MathUtils.clamp((y??base)-base,-span*.26,span*.36);
    shifts[i]=Math.max(delta,shifts[i]+(delta-shifts[i])*follow);
    const lift=shifts[i]/scale;
    l.position.y+=lift*.45;
    l.scale.y*=1-.55*lift/h;
    if (y!=null && !shadow && paw.y-base<.085) {
      const w=T.MathUtils.clamp(span*.32,.054,.155);
      contact(root,i,paw.x,y,paw.z,root.rotation.y,w,w*1.35);
    }
  }
}
