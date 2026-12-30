import { cutHuman, expressions, fitRig } from '../human.js';
// =============================================================================
// World - anime/line/copy.js
// A second figure with a body that is already there: shares geometry, materials and textures, has its own bones, and is moved by the same
// animation code. Used for other players' heroes (net/figure.js) and for the stand-ins of the townsfolk (stand.js).
// =============================================================================
import * as THREE from 'three';
import { updateSkin, gripFor } from '../vrmhero.js';



const newPose = (p) => ({ ...p, q: p.q.map(() => new THREE.Quaternion()), wr: new THREE.Quaternion() });

/** Copy a node tree. Returns [copy, Map original -> copy]. Leaves out lights and everything in `skip`. */
function copyTree(src, skip) {
  const map = new Map();
  const one = (o) => {
    const kept = o.userData; o.userData = {};                // private notes may point back at half the scene
    let c; try { c = o.clone(false); } finally { o.userData = kept; }
    for (const k of ['noOutline', 'isOutline', 'noShadow']) if (kept[k]) c.userData[k] = kept[k];
    if (o.isVRMSpringBoneCollider || (o.shape && o.colliderMatrix)) { c.shape = o.shape; if (o.colliderMatrix) c.colliderMatrix = o.colliderMatrix.clone(); }
    map.set(o, c);
    for (const ch of o.children) if (!skip.has(ch) && !ch.isLight) c.add(one(ch));
    return c;
  };
  const root = one(src), skeletons = new Map();
  for (const [o, c] of map) {
    if (!o.isSkinnedMesh) continue;
    let sk = skeletons.get(o.skeleton);
    if (!sk) {
      const bones = o.skeleton.bones.map((b) => map.get(b));
      if (bones.some((b) => !b)) throw new Error('a bone of ' + o.name + ' lies outside the figure');
      sk = new THREE.Skeleton(bones, o.skeleton.boneInverses); skeletons.set(o.skeleton, sk);
    }
    c.bind(sk, o.bindMatrix); c.frustumCulled = false;
  }
  return [root, map, skeletons];
}

export function copySkin(src, h) {
  const w = src.h, skip = new Set();
  if (w.weapon) skip.add(w.weapon.obj);
  if (w.kite) skip.add(w.kite);
  if (src.attach.lantern) skip.add(src.attach.lantern);
  src.group.traverse((o) => { if (o.name === 'held') skip.add(o); });                // things in the original's hands (anime/hold/)
  src.group.traverse((o) => { if (o.name === 'wardrobe-extra') skip.add(o); });      // what the player added to their own hero (src/characters/wardrobe/)
  const [group, map, skeletons] = copyTree(src.group, skip), at = (o) => (o ? map.get(o) || null : null);
  const each = (o) => { const r = {}; for (const k in o) { const c = at(o[k]); if (c) r[k] = c; } return r; };

  // The animation joints are the actual skin joints on native humans.
  const bones=each(src.bones), mesh=at(src.humanMesh);
  const model={...src.model,...h.model};
  mesh.geometry=cutHuman(model,{},!!src.set.small);
  const body={leftEye:bones.leftEye,rightEye:bones.rightEye,
    update(){},expressionManager:expressions(bones,mesh)};
  const sk = {
    ...src, h, vrm: body, group, bones, model, humanMesh:mesh,
    materials:{'Aglit cloth':{mesh,mats:[mesh.material]}},
    restChest:new THREE.Vector3(1,1,1),restNeck:new THREE.Vector3(1,1,1),
    build:1,slouch:0,stature:1,headSize:1,chestSize:1,shoulderWidth:1, attach: each(src.attach), mounts: each(src.mounts), nodes: src.nodes.map(at),
    fingers: src.fingers.map((f) => ({ ...f, node: at(f.node) })), gripL: at(src.gripL), gripR: at(src.gripR), bodyMount: at(src.bodyMount),
    wq: src.wq.map(() => new THREE.Quaternion()), wp: src.wp.map(() => new THREE.Vector3()), from: newPose(src.from), target: newPose(src.target), out: newPose(src.out), ...(src.plain ? { plain: newPose(src.plain) } : {}), steps: null, turnS: null,
    face: { happy: 0, sad: 0, angry: 0, aa: 0, blink: 0 }, dirQ: new THREE.Quaternion(), lastPos: new THREE.Vector3(1e6, 0, 0), shown: false,
    seq: -1, anim: '', wasAtk: false, t: 0, bt: 1, bd: 0, flash: 0, flashOn: false, mtoon: [], light: null, string: null, arrow: null, old: null, _still: null,
    copy: true, pp: null,
    update(dt, move01) { updateSkin(sk, dt, move01); },
    dispose() { mesh.geometry.dispose(); for (const s of skeletons.values()) s.dispose(); },
  };
  delete sk.attach.lantern;
  if (sk.nodes.some((n) => !n)) throw new Error('a joint is missing');
  mesh.updateMorphTargets();
  fitRig(mesh,sk);
  gripFor(sk, h);
  return sk;
}
