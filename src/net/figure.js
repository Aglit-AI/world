// =============================================================================
// Aglit World — net/figure.js
// Bodies for the other players. Each hero's file is read once (by the game itself, for the playable hero); every further figure is a
// copy of that body that shares its geometry, materials and textures and is moved by the same animation code.
// =============================================================================
import * as THREE from 'three';
import { HEROES } from '../data.js';
import { buildHumanoid, loadHero, dressHero } from '../player.js';
import { whenSkinned, updateSkin, wear, addBowString } from '../anime/vrmhero.js';

const warned = {};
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

function copySkin(src, h) {
  const w = src.h, skip = new Set();
  if (w.weapon) skip.add(w.weapon.obj);
  if (w.kite) skip.add(w.kite);
  if (src.attach.lantern) skip.add(src.attach.lantern);
  src.group.traverse((o) => { if (o.name === 'wardrobe-extra') skip.add(o); });      // what the player added to their own hero (src/wardrobe/)
  const [group, map, skeletons] = copyTree(src.group, skip), at = (o) => (o ? map.get(o) || null : null);
  const each = (o) => { const r = {}; for (const k in o) { const c = at(o[k]); if (c) r[k] = c; } return r; };

  // the standard skeleton -> the body's own bones, as VRMHumanoid.update does it, worked out once
  const hum = src.vrm.humanoid, rig = hum._normalizedHumanBones, links = [];
  if (!rig || !rig._parentWorldRotations) throw new Error('this three-vrm keeps its bones elsewhere');
  let hipsRaw = null, hipsRig = null;
  for (const b in hum.humanBones) {
    const raw = at(hum.getRawBoneNode(b)), norm = at(hum.getNormalizedBoneNode(b)), pw = rig._parentWorldRotations[b], br = rig._boneRotations[b];
    if (!raw || !norm || !pw || !br) continue;
    links.push({ raw, norm, pre: pw.clone().invert(), post: pw.clone().multiply(br) });
    if (b === 'hips') { hipsRaw = raw; hipsRig = norm; }
  }
  const v = new THREE.Vector3(), m = new THREE.Matrix4();
  // hair and cloth: start from the shape they have at rest
  const springs = src.vrm.springBoneManager, joints = [];
  if (springs) for (const j of springs.joints) { const b = at(j.bone); if (b && j._initialLocalRotation) b.quaternion.copy(j._initialLocalRotation); }
  let cloth = null;
  try {
    const L = src.lib;
    if (springs && L.VRMSpringBoneManager) {
      cloth = new L.VRMSpringBoneManager();
      const groups = new Map();
      for (const j of springs.joints) {
        const bone = at(j.bone), child = at(j.child);
        if (!bone) continue;
        const cg = (j.colliderGroups || []).map((g) => { if (!groups.has(g)) groups.set(g, { ...g, colliders: g.colliders.map(at).filter(Boolean) }); return groups.get(g); });
        const nj = new L.VRMSpringBoneJoint(bone, child, { ...j.settings }, cg);
        cloth.addJoint(nj); joints.push(nj);
      }
    }
  } catch (err) { cloth = null; if (!warned.cloth) { warned.cloth = true; console.warn('[net] friends wear still cloth:', err); } }

  // the few expressions the animation code uses, on this copy's own faces
  const faces = {}, xm = src.vrm.expressionManager;
  if (xm) for (const e of xm.expressions || []) {
    const list = [];
    for (const b of e.binds || e._binds || []) if (b.primitives && b.index !== undefined) for (const p of b.primitives) { const c = at(p); if (c && c.morphTargetInfluences) { c.morphTargetInfluences.fill(0); list.push([c.morphTargetInfluences, b.index, b.weight]); } }
    if (list.length) faces[e.expressionName] = { list, v: 0 };
  }
  const express = xm ? { setValue(k, val) { const f = faces[k]; if (!f || f.v === val) return; f.v = val; for (const [a, i, wt] of f.list) a[i] = val * wt; } } : null;

  const body = {
    near: true, first: true,
    update(dt) {
      for (let i = 0; i < links.length; i++) { const l = links[i]; l.raw.quaternion.copy(l.pre).multiply(l.norm.quaternion).multiply(l.post); }
      if (hipsRaw) { hipsRig.getWorldPosition(v); hipsRaw.parent.updateWorldMatrix(true, false); hipsRaw.position.copy(v.applyMatrix4(m.copy(hipsRaw.parent.matrixWorld).invert())); }
      if (!cloth) return;
      if (body.first) { body.first = false; group.updateMatrixWorld(true); cloth.setInitState(); cloth.reset(); }
      if (body.near) { try { cloth.update(dt); } catch (err) { cloth = null; if (!warned.cloth) { warned.cloth = true; console.warn('[net] friends wear still cloth:', err); } } }
    },
    expressionManager: express,
    springBoneManager: { joints, reset() { if (cloth && !body.first && body.near) cloth.reset(); } },
  };
  const sk = {
    ...src, h, vrm: body, group, bones: each(src.bones), attach: each(src.attach), mounts: each(src.mounts), nodes: src.nodes.map(at),
    fingers: src.fingers.map((f) => ({ ...f, node: at(f.node) })), gripL: at(src.gripL), gripR: at(src.gripR), bodyMount: at(src.bodyMount),
    wq: src.wq.map(() => new THREE.Quaternion()), wp: src.wp.map(() => new THREE.Vector3()), from: newPose(src.from), target: newPose(src.target), out: newPose(src.out),
    face: { happy: 0, sad: 0, angry: 0, aa: 0, blink: 0 }, dirQ: new THREE.Quaternion(), lastPos: new THREE.Vector3(1e6, 0, 0), shown: false,
    seq: -1, anim: '', wasAtk: false, t: 0, bt: 1, bd: 0, flash: 0, flashOn: false, mtoon: [], light: null, string: null, arrow: null, old: null, _still: null,
    copy: true,
    update(dt, move01) { updateSkin(sk, dt, move01); },
    dispose() { for (const s of skeletons.values()) s.dispose(); },
  };
  delete sk.attach.lantern;
  if (sk.nodes.some((n) => !n)) throw new Error('a joint is missing');
  if (h.wtype === 'bow' && h.weapon) addBowString(sk, h);
  return sk;
}

/** A figure of `heroId` for another player: usable at once (the simple built figure), the real body follows when it has loaded. */
export function makeFigure(heroId, onReady) {
  const def = HEROES[heroId], h = buildHumanoid(def.model);
  h.gone = false;
  loadHero(heroId);
  whenSkinned(heroId).then((src) => {
    if (h.gone) return;
    try { const sk = copySkin(src, h); wear(h, sk); } catch (err) {
      if (!warned[heroId]) { warned[heroId] = true; console.warn('[net] ' + heroId + ' is loaded again instead of copied:', err); }
      dressHero(heroId, h);
    }
    if (onReady) onReady(h);
  });
  return h;
}
/** Let go of a figure. Only what belongs to the copy is freed; shared geometry and materials stay with the game. */
export function dropFigure(h) {
  h.gone = true;
  if (h.root.parent) h.root.parent.remove(h.root);
  if (h.skin && h.skin.dispose) h.skin.dispose();
}
