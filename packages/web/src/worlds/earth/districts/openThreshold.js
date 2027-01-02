import * as T from 'three';
import {G} from '../../../core.js';
import {compileRoom} from '../../../characters/look/streamLighting.js';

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

let closeCurrent;
export function openThreshold(root,origin,venue,floor,windows,streets=null,prepare=false){
  if(!prepare)closeCurrent?.();
  const renderer=G.three.renderer,previous=renderer.localClippingEnabled;
  const [x,z]=venue.site(0,0),yaw=venue.yaw;
  const center=new T.Vector3(x,floor,z).add(origin);
  const out=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const side=new T.Vector3(-out.z,0,out.x);
  // Moore has a pre-cut doorway. Keep the granite landing under the open leaves.
  const door=cut(center,out,side,-1.4,1.1,1.2,venue.threshold?.stairSurface ? .008 : -.02,2.76);
  const depth=venue.depth??5,half=venue.half??2.5,ceiling=venue.ceiling??3;
  const profile=venue.haasNorthGround;
  const room=cut(center.clone().addScaledVector(side,profile?(profile.max+profile.min)/2:venue.opening||0),
    out,side,-depth,0,profile?(profile.max-profile.min)/2:half,-(profile?.drop??venue.drop??0)-.01,ceiling);
  if(profile){
    // Ground alone follows a recessed wing. Leave door and shell bounds intact.
    const n=out.clone().addScaledVector(side,-profile.slope).normalize();
    room.push(new T.Plane().setFromNormalAndCoplanarPoint(n,center.clone().addScaledVector(side,profile.shoulder)));
  }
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
  let closed=false,reflectFrame;
  function close(){
    if(closed)return;
    closed=true;
    if(reflectFrame!==undefined)cancelAnimationFrame(reflectFrame);
    if(!prepare)closeCurrent=null;
    // Restore by identity even after travel detached the exterior. Leave
    // replacements made by streaming or a facade fade alone.
    streets?.removeEventListener('street:mounted',mounted);
    for(const block of blocks)block.removeEventListener('removed',removed);
    blocks.clear();
    for(const mesh of changes.keys())restore(mesh);
    for(const variants of copies.values())for(const material of variants.values())material.dispose();
    copies.clear();
    for(const depth of depthCopies.values())depth.dispose();
    depthCopies.clear();
    if(prepare)return;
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
    const count=changes.size;
    visit(group);
    if(changes.size!==count){
      blocks.add(group);
      group.addEventListener('removed',removed);
      renderer.shadowMap.needsUpdate=true;
    }
  }
  // Doe's enclosed connector extends past the library shell and under
  // exterior detail. Its own furnishings live separately in the scene.
  const warm=[],depthCopies=new Map();
  const library=venue.id==='cal-doe-main'&&windows;
  // Parent-first traversal keeps even dormant trim current. Avoid a second
  // recursive walk over the entire district just to update transforms.
  function visit(node,rootNode=true){
    // Most leaves cannot take a cut (especially at pre-opened doors).
    // Refresh branches first, but defer automatic leaves until the cheap
    // eligibility checks pass. Manual subtrees still use their own matrices.
    if(!rootNode&&!node.children.length){
      clipMesh(node,true);
      return;
    }
    node.updateWorldMatrix(rootNode,false);
    clipMesh(node);
    // Preserve Three's opt-out for manually managed subtrees.
    for(const child of node.children){
      if(!child.matrixWorldAutoUpdate)child.traverse(clipMesh);
      else visit(child,false);
    }
  }
  function clipMesh(mesh,refresh=false){
    if(changes.has(mesh)||mesh.userData.vlsbLeaf)return;
    if(!mesh.isMesh||mesh.isSkinnedMesh)return;
    // Opening a door enables local clipping scene-wide, including previously
    // fitted doors. Seed their existing single-plane material variants too.
    if(prepare&&mesh.visible&&mesh.material?.clippingPlanes?.length===1){
      warm.push(mesh);
      return;
    }
    const grass=library&&mesh.material?.userData?.look?.kind==='grass';
    const deferred=mesh.userData.detailTier===1||(!grass&&!mesh.visible&&mesh.name!=='Facade trim'&&mesh.name!=='Windows');
    // A hidden detail mesh may be shown later without another mount event.
    // Cut it once, only when its bounds overlap authored window volumes.
    const doorDetail=mesh.userData.districtShell&&(venue.stock||venue.glazedEntry||venue.doorType==='sliding');
    if(deferred&&!doorDetail&&!windows?.intersects)return;
    const g=mesh.geometry;
    // groundChunks shares its grid across indexed draw ranges. Remove
    // protruding hillside only above the floor inside the room footprint.
    const ground=mesh.renderOrder<0&&Number.isFinite(g.drawRange.count)&&!mesh.matrixAutoUpdate;
    // The volume under the Glade spans several buildings. Only the
    // survey shell and terrain form Doe's opening. Nearby trees, animals,
    // and furnishings never need the library's cut or its shadow shader.
    // The tower's built north face and the terrain own the lobby cut.
    // Wide paving batches, trees and moving birds overlap its bounds but
    // must keep their normal materials as the paired leaves move.
    if((library||venue.id==='cal-sather-north')&&!ground&&!grass&&!mesh.userData.districtShell)return;
    // A generated room occupies a bay in the district shell. Do not swap
    // materials on nearby cars, trees, signs or independently drawn art
    // just because their combined bounding spheres touch the storefront.
    if(venue.ordinaryShell&&!ground&&!mesh.userData.districtShell)return;
    // Keep terrain clearance but never re-cut a pre-opened entrance.
    if(!ground&&(venue.wing===11||venue.source?.openShell))return;
    // clipped() returns these single materials untouched. Avoid computing
    // a cold instance bound just to discover there is no material change.
    const original=mesh.material;
    if(!Array.isArray(original)&&(!original||original.clippingPlanes?.length||original.isShaderMaterial))return;
    if(refresh)mesh.updateWorldMatrix(false,false);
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
    if(deferred&&!doorDetail&&!atWindow)return;
    // Clerestories and light wells can lie well beyond the door.
    if(sphere&&!grass&&!atWindow){
      for(const plane of planes)if(plane.distanceToPoint(bounds.center)>bounds.radius)return;
    }
    const glaze=venue.ordinaryShell?atWindow:windows&&(planes!==room||library);
    const temporary=Array.isArray(original)?original.map(m=>clipped(m,planes,glaze)):clipped(original,planes,glaze);
    if(temporary===original)return;
    const publicWindow=windows?.street||venue.id==='cal-sather-north'||venue.id==='cal-hmmb-south'||
      venue.id==='cal-vlsb-north'||venue.id==='gallery-denon'||venue.id==='gallery-deep-time';
    const useAperture=(venue.id==='cal-doe-main'||venue.id==='cal-playhouse-north')&&planes===door||
      (publicWindow&&planes!==room&&atWindow);
    const glazedShadow=useAperture&&windows&&mesh.castShadow&&!mesh.customDepthMaterial;
    if(prepare){
      // A proxy preserves skinning, instancing and vertex attributes without
      // changing a live material, its parent or the shadow pass.
      const proxy=Object.create(mesh);
      proxy.material=temporary;
      warm.push(proxy);
      // The shadow pass has a separate program for clipped glazing.
      if(glazedShadow)for(const m of Array.isArray(temporary)?temporary:[temporary]){
        if(!m)continue;
        if(!depthCopies.has(m)){
          const depth=new GlazedDepth();
          depth.side=m.shadowSide??(renderer.shadowMap.type===T.VSMShadowMap?m.side:
            [T.BackSide,T.FrontSide,T.DoubleSide][m.side]);
          for(const key of ['map','alphaMap','alphaTest','clipShadows','clippingPlanes','clipIntersection','displacementMap'])
            depth[key]=m[key];
          depthCopies.set(m,depth);
        }
        const shadow=Object.create(mesh);
        shadow.material=depthCopies.get(m);
        warm.push(shadow);
      }
      return;
    }
    const change={original,temporary};
    if(glazedShadow){
      change.previousDepth=mesh.customDepthMaterial;
      mesh.customDepthMaterial=change.depth=new GlazedDepth();
    }
    changes.set(mesh,change);
    mesh.material=temporary;
  }
  try{
    // Include the district's culled trim so it cannot paint over a
    // prepared window when its independent detail tier becomes visible.
    visit(root);
    if(prepare){
      // Keep these references while the preview owns the street slot.
      // Closing a preview must not close an unrelated active doorway.
      if(warm.length){
        const batch=new T.Group();
        batch.traverse=visit=>warm.forEach(visit);
        const materials=compileRoom(renderer,batch,G.three.camera,G.three.scene);
        const pending=new Set();
        for(const material of materials){
          const program=renderer.properties.get(material).currentProgram;
          if(program?.isReady)pending.add(program);
        }
        // Only poll during the final approach, never stall a frame on a
        // synchronous shader status query while the driver is still working.
        // Reflection is normally synchronous on first use. Spread it over
        // the approach and never wait for a link on the crossing frame.
        if(library&&pending.size){
          const queued=new Set(pending);
          const deadline=performance.now()+4000;
          const reflect=()=>{
            if(closed||performance.now()>deadline||renderer.getContext().isContextLost())return;
            for(const program of queued){
              if(!program.program){queued.delete(program);continue}
              if(!program.isReady())continue;
              queued.delete(program);
              program.getUniforms();
              break;
            }
            if(queued.size)reflectFrame=requestAnimationFrame(reflect);
          };
          reflectFrame=requestAnimationFrame(reflect);
        }
        close.ready=()=>{
          for(const program of pending)if(!program.program||program.isReady())pending.delete(program);
          return !pending.size;
        };
        warm.length=0;
      }
      return close;
    }
    streets?.addEventListener('street:mounted',mounted);
    renderer.localClippingEnabled=true;
    renderer.shadowMap.needsUpdate=true;
    closeCurrent=close;
    return close;
  }catch(error){
    close();
    throw error;
  }
}
