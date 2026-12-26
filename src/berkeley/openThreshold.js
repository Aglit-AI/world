import * as T from 'three';
import {G} from '../core.js';
import {miniature} from './miniatures.js';

// Planes point out. With clipIntersection only fragments inside all six
// boundaries are discarded. Three expects these planes in world space.
function cut(center,out,side,back,front,half,bottom,top){
  const planes=[];
  function pair(axis,lo,hi){
    const d=axis.dot(center);
    planes.push(new T.Plane(axis.clone(),-d-hi),new T.Plane(axis.clone().negate(),d+lo));
  }
  pair(out,back,front);
  pair(side,-half,half);
  pair(new T.Vector3(0,1,0),bottom,top);
  return planes;
}

// Two leaves swung inward against the jambs. Keep the full opening clear.
function trim(root,x,z,yaw,floor){
  const kit=miniature(),oak='#78452e',panel='#a86940',brass='#ecbd6c';
  for(const sign of [-1,1]){
    kit.box(oak,.06,1.38,sign*1.27,.36,2.76,.14);
    kit.box(brass,.25,1.38,sign*1.24,.025,2.76,.025);
    kit.box(oak,-.6,1.36,sign*1.30,1.2,2.70,.07);
    for(const h of [.63,2.03])kit.box(panel,-.61,h,sign*1.26,.94,1.02,.03);
    kit.box(brass,-1.04,1.13,sign*1.23,.06,.34,.05);
  }
  kit.box(oak,.06,2.83,0,.36,.14,2.68);
  kit.box(brass,.25,2.79,0,.025,.025,2.5);
  const mesh=kit.mesh(root);
  mesh.name='Open entrance';
  mesh.position.set(x,floor,z);
  mesh.rotation.y=yaw;
  return mesh;
}

let closeCurrent;
export function openThreshold(root,origin,venue,floor){
  closeCurrent?.();
  const renderer=G.three.renderer,previous=renderer.localClippingEnabled;
  const [x,z]=venue.site(0,0),yaw=venue.yaw;
  const center=new T.Vector3(x,floor,z).add(origin);
  const out=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const side=new T.Vector3(-out.z,0,out.x);
  const door=cut(center,out,side,-1.4,1.1,1.2,-.02,2.76);
  const depth=venue.depth??5,half=venue.half??2.5,ceiling=venue.ceiling??3;
  const room=cut(center,out,side,-depth,0,half,0,ceiling);
  const bounds=new T.Sphere(),changes=[],copies=new Map();
  let frame,closed=false;
  function close(){
    if(closed)return;
    closed=true;
    closeCurrent=null;
    // Restore by identity even after travel detached the exterior. Leave
    // replacements made by streaming or a facade fade alone.
    for(const [mesh,original,temporary] of changes){
      if(mesh.material===temporary)mesh.material=original;
    }
    changes.length=0;
    for(const variants of copies.values())for(const material of variants.values())material.dispose();
    copies.clear();
    if(frame){
      frame.removeFromParent();
      frame.geometry.dispose();
      frame.material.dispose();
      frame=null;
    }
    renderer.localClippingEnabled=previous;
    renderer.shadowMap.needsUpdate=true;
  }
  function clipped(base,planes){
    if(!base||base.clippingPlanes?.length||base.isShaderMaterial)return base;
    let variants=copies.get(base);
    if(!variants)copies.set(base,variants=new Map());
    if(!variants.has(planes)){
      const m=base.clone();
      m.onBeforeCompile=base.onBeforeCompile;
      m.customProgramCacheKey=base.customProgramCacheKey;
      m.clippingPlanes=planes;
      m.clipIntersection=true;
      m.clipShadows=true;
      variants.set(planes,m);
    }
    return variants.get(planes);
  }
  try{
    root.updateWorldMatrix(true,true);
    root.traverseVisible(mesh=>{
      if(!mesh.isMesh||mesh.isSkinnedMesh)return;
      const g=mesh.geometry;
      // groundChunks shares its grid across indexed draw ranges. Remove
      // protruding hillside only above the floor inside the room footprint.
      const ground=mesh.renderOrder<0&&Number.isFinite(g.drawRange.count)&&!mesh.matrixAutoUpdate;
      const planes=ground?room:door;
      const sphere=mesh.isInstancedMesh?mesh.boundingSphere:g.boundingSphere;
      if(sphere){
        bounds.copy(sphere).applyMatrix4(mesh.matrixWorld);
        for(const plane of planes)if(plane.distanceToPoint(bounds.center)>bounds.radius)return;
      }
      const original=mesh.material;
      const temporary=Array.isArray(original)?original.map(m=>clipped(m,planes)):clipped(original,planes);
      if(temporary===original)return;
      changes.push([mesh,original,temporary]);
      mesh.material=temporary;
    });
    frame=trim(root,x,z,yaw,floor);
    renderer.localClippingEnabled=true;
    renderer.shadowMap.needsUpdate=true;
    closeCurrent=close;
    return close;
  }catch(error){
    close();
    throw error;
  }
}
