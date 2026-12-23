// =============================================================================
// kevins/crowd.js: draws any number of Kevins and Tongs in about twenty draws. The shapes are those of the pet slime (pet/model.js);
// each part of all of them is one instanced mesh, and each face only while somebody wears it.
//   begin() · put(k) for each one, k: { kind, x, y, z, yaw, sq, lean, roll, mood, drop, ground, size } · end()
// =============================================================================
import * as THREE from 'three';
import { buildSlime, SCALE } from '../pet/model.js';
import { LOOKS } from './look.js';

const CAP = 48, MOODS = ['calm', 'blink', 'happy', 'sleep', 'worry'];
const root = new THREE.Matrix4(), body = new THREE.Matrix4(), part = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();

export function makeCrowd(scene) {
  const all = [], group = new THREE.Group(); group.name = 'Kevins'; scene.add(group);
  const inst = (geo, mat, ink) => { const m = new THREE.InstancedMesh(geo, mat, CAP); m.count = 0; m.visible = false; m.frustumCulled = false; m.raycast = () => {}; if (ink) m.userData.isOutline = true; group.add(m); all.push(m); return m; };
  const kinds = LOOKS.map((look) => {
    const fig = buildSlime(look), [skin, hull, face, drop, wear, wearHull] = fig.body.children, faces = {};
    for (const m of MOODS) { fig.setMood(m); faces[m] = inst(face.geometry, face.material); }
    const k = { fig, faces, whole: [inst(skin.geometry, skin.material), inst(hull.geometry, hull.material, true)], drops: [inst(drop.geometry, drop.material), inst(drop.children[0].geometry, drop.children[0].material)] };
    k.whole[0].castShadow = k.drops[0].castShadow = true;
    if (wear.visible) k.whole.push(inst(wear.geometry, wear.material), inst(wearHull.geometry, wearHull.material, true)); k.shadow = fig.shadow; return k;
  });
  const shadow = inst(kinds[0].shadow.geometry, kinds[0].shadow.material);
  const add = (m, mat) => { if (m.count < CAP) m.setMatrixAt(m.count++, mat); };
  return {
    begin() { for (const m of all) m.count = 0; },
    put(o) {
      const K = kinds[o.kind], size = SCALE * K.fig.look.size * (o.size === undefined ? 1 : o.size), w = 1 / Math.sqrt(o.sq); if (!(size > 0.01)) return;
      root.compose(p.set(o.x, o.y + 0.015, o.z), q.setFromEuler(e.set(o.lean || 0, o.yaw, o.roll || 0, 'YXZ')), s.setScalar(size)); body.copy(root).scale(s.set(w, o.sq, w));
      for (const m of K.whole) add(m, body); add(K.faces[o.mood] || K.faces.calm, body);
      const d = K.fig.dropAt; part.makeTranslation(d[0], d[1] + (o.drop || 0), d[2]).premultiply(body); for (const m of K.drops) add(m, part);
      const up = o.y - o.ground; if (up > -0.1 && up < 2.4) { part.makeScale(1, 1, 1).setPosition(o.x, o.ground + 0.035, o.z).scale(s.setScalar(size * Math.max(0.3, 1 - 0.4 * up))); add(shadow, part); }
    },
    end(night) { for (const m of all) { m.visible = m.count > 0; if (m.visible) m.instanceMatrix.needsUpdate = true; } for (const K of kinds) K.fig.glow(night || 0); },
  };
}
