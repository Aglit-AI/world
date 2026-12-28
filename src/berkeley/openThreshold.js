import * as T from 'three';
import {G} from '../core.js';
import {sheet} from './glazing.js';
import {doorLeaf} from '../climb/solids.js';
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

// One shared travel fraction for the visual panels and the collision gate.
function trim(root,x,z,yaw,floor,sliding,venue,store,center){
  const kit=miniature(),patina=venue.threshold?.stairs;
  // Carry the building's own finishes through to its operable leaves.
  const [oak,panel,brass]=patina?['#34383d','#426463','#ccad72']:
    venue.id==='hewlett-scenic-r2'?['#254a69','#36668a','#c1c6bc']:
    venue.id==='cal-hmmb-south'?['#71472f','#523826','#d6ac64']:
    venue.id==='cal-vlsb-north'?['#423931','#2a2d33','#bf9965']:
    venue.remote?['#563624','#563624','#c1a15e']:['#633e2c','#a86940','#ecbd6c'];
  for(const sign of [-1,1]){
    kit.box(oak,.06,1.38,sign*1.27,.36,2.76,.14);
    kit.box(brass,.25,1.38,sign*1.24,.025,2.76,.025);
  }
  kit.box(oak,.06,2.83,0,.36,.14,2.68);
  kit.box(brass,.25,2.79,0,.025,.025,2.5);
  const mesh=kit.mesh(root);
  mesh.name='Entrance';
  mesh.position.set(x,floor,z);
  if(venue.authored){
    // Line the full reveal through the masonry. The old static facade
    // panels are clipped through the same 2.4 m clear opening.
    const jamb=miniature();
    for(const sign of [-1,1])jamb.box(oak,.29,1.38,sign*1.25,1.02,2.76,.10);
    jamb.box(oak,.29,2.824,0,1.02,.128,2.6);
    jamb.mesh(mesh);
  }
  mesh.rotation.y=yaw;
  const leaves=[-1,1].map(sign=>{
    const leaf=miniature();
    // Only a continuous room can back a glazed leaf. Each pane travels
    // with its own hinge and keeps the door's existing physical gate.
    const clear=sliding||venue.authored||venue.glazedEntry;
    if(clear){
      for(const v of [.065,1.135])leaf.box(oak,0,1.37,-sign*v,.086,2.74,.13);
      for(const [y,h] of [[.078,.156],[1.29,.16],[2.662,.156]])
        leaf.box(oak,0,y,-sign*.6,.092,h,.96);
      if(!sliding)leaf.box(panel,0,.68,-sign*.6,.081,1.06,.96);
      leaf.box(brass,0,1.37,-sign*.6,.101,.027,.96);
      if(patina)leaf.box(oak,0,2.03,-sign*.6,.066,.048,.96);
    }else{
      leaf.box(oak,0,1.37,-sign*.6,.07,2.74,1.2);
      for(const h of [.63,2.03])leaf.box(panel,0,h,-sign*.6,.092,1.02,.94);
    }
    leaf.box(brass,0,1.13,-sign*1.04,.14,.34,.05);
    const part=leaf.mesh(mesh);
    if(clear){
      const panes=miniature();
      for(const lo of sliding?[.15,1.36]:[1.36])panes.surface(1,1,(u,v)=>
        [0,lo+v*(lo<1?1.07:1.23),-sign*(.122+.956*u),0xa6cedb],false);
      const id=venue.id+'/leaf/'+sign;
      part.userData.glazing={id:id+'/woodwork',glass:false,revision:'public-windows-1'};
      sheet(panes,part,(sliding?['bottom','top']:['top']).map((name,i)=>({
        id:id+'/'+name,first:i*6,count:6,collision:'moving-leaf'})));
    }
    part.position.set(sliding?.18:0,0,sign*1.2);
    return part;
  });
  // Hinge offsets are relative to the mesh pivot. Both sliding and
  // swinging panels use the exact eased transforms used for drawing.
  const followLeaf=store&&[-1,1].map(sign=>doorLeaf(store,center.x,center.y,center.z,yaw,-sign*.6));
  mesh.userData.moveDoor=t=>{
    for(let i=0;i<2;i++){
      const sign=i?1:-1;
      if(sliding)leaves[i].position.z=sign*(1.2+1.26*t);
      else leaves[i].rotation.y=sign*Math.PI*.5*t;
      const {position,rotation}=leaves[i];
      if(followLeaf)followLeaf[i](position.x,position.z,rotation.y);
    }
  };
  return mesh;
}

let closeCurrent;
export function openThreshold(root,origin,venue,floor,windows,streets=null,store=null){
  closeCurrent?.();
  const renderer=G.three.renderer,previous=renderer.localClippingEnabled;
  const [x,z]=venue.site(0,0),yaw=venue.yaw;
  const center=new T.Vector3(x,floor,z).add(origin);
  const out=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const side=new T.Vector3(-out.z,0,out.x);
  const door=cut(center,out,side,-1.4,1.1,1.2,-.02,2.76);
  const depth=venue.depth??5,half=venue.half??2.5,ceiling=venue.ceiling??3;
  const room=cut(center.clone().addScaledVector(side,venue.opening||0),
    out,side,-depth,0,half,-(venue.drop||0)-.01,ceiling);
  // A coarse street tile can contain several guessed buildings *inside*
  // one museum. Clip just the physical volume occupied by this gallery.
  const shell=venue.remote&&cut(center.clone().addScaledVector(side,venue.opening||0),
    out,side,-depth-.25,1.24,half+.28,-.16,ceiling+.18);
  const bounds=new T.Sphere(),changes=new Map(),copies=new Map(),blocks=new Set();
  // Shadow passes draw separate materials, sometimes cloned for the
  // door's clip planes. Keep the same pane apertures on those copies.
  class GlazedDepth extends T.MeshDepthMaterial{
    constructor(){
      super({depthPacking:T.RGBADepthPacking});
      windows.apply(this);
    }
  }
  let frame,closed=false;
  function close(){
    if(closed)return;
    closed=true;
    closeCurrent=null;
    // Restore by identity even after travel detached the exterior. Leave
    // replacements made by streaming or a facade fade alone.
    streets?.removeEventListener('street:mounted',mounted);
    for(const block of blocks)block.removeEventListener('removed',removed);
    blocks.clear();
    for(const mesh of changes.keys())restore(mesh);
    for(const variants of copies.values())for(const material of variants.values())material.dispose();
    copies.clear();
    if(frame){
      frame.removeFromParent();
      frame.traverse(part=>{
        if(part.isMesh){part.geometry.dispose();part.material.dispose()}
      });
      frame=null;
    }
    renderer.localClippingEnabled=previous;
    renderer.shadowMap.needsUpdate=true;
  }
  function clipped(base,planes,glaze){
    if(!base||base.clippingPlanes?.length||base.isShaderMaterial)return base;
    let variants=copies.get(base);
    if(!variants)copies.set(base,variants=new Map());
    // A wall and a window can share the same base material. Keep their
    // shader variants separate so only intersecting batches use glazing.
    const variant=venue.ordinaryShell&&glaze?windows:planes;
    if(!variants.has(variant)){
      // Material.copy serialises userData. Some decorations keep live
      // textures there. Preserve those references on a temporary copy.
      const source=Object.create(base,{userData:{value:{}}});
      const m=new base.constructor().copy(source);
      m.userData={...base.userData};
      // Three's built-in material copy omits custom shader switches and hooks.
      // Keep the same exterior shading on both sides of the threshold.
      if(base.defines)m.defines={...base.defines};
      m.onBeforeRender=base.onBeforeRender;
      m.onBeforeCompile=base.onBeforeCompile;
      m.customProgramCacheKey=base.customProgramCacheKey;
      m.clippingPlanes=planes;
      m.clipIntersection=true;
      m.clipShadows=true;
      if(glaze)windows.apply(m);
      variants.set(variant,m);
    }
    return variants.get(variant);
  }
  function restore(mesh){
    const change=changes.get(mesh);
    if(!change)return;
    if(mesh.material===change.temporary)mesh.material=change.original;
    if(change.depth){
      if(mesh.customDepthMaterial===change.depth)mesh.customDepthMaterial=change.previousDepth;
      change.depth.dispose();
    }
    changes.delete(mesh);
  }
  function removed({target}){
    target.removeEventListener('removed',removed);
    blocks.delete(target);
    target.traverse(restore);
  }
  function mounted({group}){
    // Visit just the incoming block. Reuse this room's planes and material
    // variants. No additional cuts, scene rebuilds or per-frame scans.
    group.updateWorldMatrix(true,true);
    const count=changes.size;
    group.traverse(clipMesh);
    if(changes.size!==count){
      blocks.add(group);
      group.addEventListener('removed',removed);
      renderer.shadowMap.needsUpdate=true;
    }
  }
  // Doe's enclosed connector extends past the library shell and under
  // exterior detail. Its own furnishings live separately in the scene.
  const library=venue.id==='cal-doe-main'&&windows;
  function clipMesh(mesh){
    if(changes.has(mesh))return;
    if(!mesh.isMesh||mesh.isSkinnedMesh)return;
    const grass=library&&mesh.material?.userData?.look?.kind==='grass';
    const deferred=mesh.userData.detailTier===1||(!grass&&!mesh.visible&&mesh.name!=='Facade trim'&&mesh.name!=='Windows');
    // A hidden detail mesh may be shown later without another mount event.
    // Cut it once, only when its bounds overlap authored window volumes.
    if(deferred&&!windows?.intersects)return;
    const g=mesh.geometry;
    // groundChunks shares its grid across indexed draw ranges. Remove
    // protruding hillside only above the floor inside the room footprint.
    const ground=mesh.renderOrder<0&&Number.isFinite(g.drawRange.count)&&!mesh.matrixAutoUpdate;
    // A generated room occupies a bay in the district shell. Do not swap
    // materials on nearby cars, trees, signs or independently drawn art
    // just because their combined bounding spheres touch the storefront.
    if(venue.ordinaryShell&&!ground&&!mesh.userData.districtShell)return;
    const planes=ground?room:shell||door;
    // Include dormant LODs and artisan exterior meshes only where they
    // actually intersect this room. Never hide an entire neighboring tile.
    // A streamed block may arrive before its first culling pass. Use the
    // same cached bounds as Three, including all instances, even on frame one.
    const source=mesh.isInstancedMesh?mesh:g;
    if(!source.boundingSphere&&!grass)source.computeBoundingSphere?.();
    const sphere=source.boundingSphere;
    if(sphere)bounds.copy(sphere).applyMatrix4(mesh.matrixWorld);
    const atWindow=windows&&(planes!==room||library)&&
      (sphere?windows.intersects(bounds):windows.street);
    if(deferred&&!atWindow)return;
    // Clerestories and light wells can lie well beyond the door.
    if(sphere&&!grass&&!atWindow){
      for(const plane of planes)if(plane.distanceToPoint(bounds.center)>bounds.radius)return;
    }
    const original=mesh.material;
    const glaze=venue.ordinaryShell?atWindow:windows&&(planes!==room||library);
    const temporary=Array.isArray(original)?original.map(m=>clipped(m,planes,glaze)):clipped(original,planes,glaze);
    if(temporary===original)return;
    const change={original,temporary};
    const publicWindow=windows?.street||venue.id==='cal-sather-north'||venue.id==='cal-hmmb-south'||
      venue.id==='cal-vlsb-north'||venue.id==='gallery-denon'||venue.id==='gallery-deep-time';
    const useAperture=(venue.id==='cal-doe-main'||venue.id==='cal-playhouse-north')&&planes===door||
      (publicWindow&&planes!==room&&atWindow);
    if(useAperture&&windows&&mesh.castShadow&&!mesh.customDepthMaterial){
      change.previousDepth=mesh.customDepthMaterial;
      mesh.customDepthMaterial=change.depth=new GlazedDepth();
    }
    changes.set(mesh,change);
    mesh.material=temporary;
  }
  try{
    root.updateWorldMatrix(true,true);
    // Include the district's culled trim so it cannot paint over a
    // prepared window when its independent detail tier becomes visible.
    root.traverse(clipMesh);
    streets?.addEventListener('street:mounted',mounted);
    frame=trim(root,x,z,yaw,floor,venue.doorType==='sliding',venue,store,center);
    close.moveDoor=frame.userData.moveDoor;
    renderer.localClippingEnabled=true;
    renderer.shadowMap.needsUpdate=true;
    closeCurrent=close;
    return close;
  }catch(error){
    close();
    throw error;
  }
}
