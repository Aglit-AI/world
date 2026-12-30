// =============================================================================
// shapes/wallow.js — two broad wallowing beasts of our own, made in code: the Mudgulp of the fens, with a lily pad growing on its
// back, and the Kilnwallow of the red hills, with a cracked clay back and stub tusks. A barrel on four posts, a muzzle wider than
// the head, small round ears, and a mouth that opens far too wide. Nobody meets them in the wild yet; they are only worn.
// =============================================================================
import * as THREE from 'three';
import { addOutline } from '../../../../rendering/toon.js';
import { sketch, paintMat, INK_LINE } from '../wildlife/body.js';
import { limbed } from './limbs.js';

const PI = Math.PI;
const COAT = {
  mudgulp: { skin: '#8f86b8', dark: '#6d6598', pale: '#f0c9bd', muzzle: '#b3a6d2', nose: '#574f80', ear: '#f3a9b4', gum: '#d85f7c', tongue: '#f6a3ad', tooth: '#fff6e2', nail: '#efe3d2' },
  kilnwallow: { skin: '#c4704c', dark: '#944a36', pale: '#f3d3a2', muzzle: '#dc9468', nose: '#6b3230', ear: '#f7c98e', gum: '#b2404e', tongue: '#f09a86', tooth: '#fff3d6', nail: '#59322f' },
};
const DRAW = {
  body(s, c, id) {
    s.hi(c.skin, { y: 0.78, z: -0.05, sx: 0.56, sy: 0.5, sz: 0.76 }).hi(c.skin, { y: 0.83, z: 0.38, sx: 0.47, sy: 0.43, sz: 0.42 }).hi(c.skin, { y: 0.8, z: -0.45, sx: 0.5, sy: 0.46, sz: 0.42 })
      .hi(c.pale, { y: 0.6, z: 0, sx: 0.47, sy: 0.35, sz: 0.68 }).hi(c.pale, { y: 0.68, z: 0.6, sx: 0.3, sy: 0.24, sz: 0.2 });
    if (id === 'mudgulp') {                                                     // the pad, its flower and a few reeds
      s.cyl('#4f9d69', { y: 1.285, z: -0.12, sx: 0.34, sy: 0.035, sz: 0.36, rx: -0.03 }).cyl('#74bd7a', { y: 1.305, z: -0.12, sx: 0.28, sy: 0.03, sz: 0.3, rx: -0.03 });
      for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 7 - ring * 2; i++) { const a = i / (7 - ring * 2) * PI * 2 + ring * 0.4, r = 0.115 - ring * 0.055; s.ball(ring ? '#fff3f6' : '#ffb7cc', { x: 0.08 + Math.sin(a) * r, y: 1.375 + ring * 0.035, z: -0.16 + Math.cos(a) * r, sx: 0.045, sy: 0.085, sz: 0.045, rx: Math.cos(a) * 0.55, rz: -Math.sin(a) * 0.55 }); }
      s.ball('#ffd35c', { x: 0.08, y: 1.4, z: -0.16, s: 0.045 }); for (const [x, y, z, r] of [[0.46, 0.98, 0.1, 0.05], [0.5, 0.86, -0.06, 0.035], [-0.47, 0.96, -0.2, 0.05], [-0.44, 1.05, 0.02, 0.035]]) s.ball('#6fc0b6', { x, y, z, sx: 0.025, sy: r, sz: r });
    } else {                                                                    // fired clay plates with ember light between
      for (const [x, z, r] of [[0, 0.24, 0.2], [0, -0.14, 0.23], [0, -0.54, 0.19], [0.25, 0.06, 0.16], [-0.25, 0.06, 0.16], [0.25, -0.34, 0.16], [-0.25, -0.34, 0.16]]) { const y = 1.23 - Math.abs(x) * 0.42 - Math.abs(z + 0.14) * 0.13; s.cyl('#ffb347', { x, y: y - 0.015, z, sx: r * 1.09, sy: 0.05, sz: r * 1.09, rz: -x * 1.5 }).cyl('#7d3f33', { x, y: y + 0.025, z, sx: r, sy: 0.06, sz: r, rz: -x * 1.5 }); }
    }
  },
  head(s, c, id) {                                                              // pivot at the neck; the upper half of the mouth
    s.hi(c.skin, { y: 0.1, z: 0.16, sx: 0.31, sy: 0.27, sz: 0.31 }).hi(c.muzzle, { y: 0.02, z: 0.5, sx: 0.37, sy: 0.19, sz: 0.27 }).hi(c.muzzle, { y: 0.06, z: 0.33, sx: 0.28, sy: 0.2, sz: 0.26 })
      .ball(c.gum, { y: -0.075, z: 0.46, sx: 0.31, sy: 0.075, sz: 0.24 }).pair('ball', c.muzzle, { x: 0.15, y: 0.17, z: 0.6, sx: 0.095, sy: 0.07, sz: 0.09 }).pair('ball', c.nose, { x: 0.155, y: 0.19, z: 0.665, sx: 0.045, sy: 0.034, sz: 0.03 })
      .pair('hi', c.skin, { x: 0.2, y: 0.31, z: 0.14, sx: 0.1, sy: 0.1, sz: 0.11 }).eyes(0.325, 0.235, 0.205, 0.062, '#2a1e3a', { blush: id === 'mudgulp' ? '#f29bb0' : '#e8604c' })
      .pair('cone', c.tooth, { x: 0.13, y: -0.12, z: 0.62, rx: PI, sx: 0.03, sy: 0.08, sz: 0.03 });
    if (id === 'kilnwallow') s.pair('cone', c.tooth, { x: 0.37, y: 0.03, z: 0.55, rx: 0.3, rz: -0.75, sx: 0.05, sy: 0.2, sz: 0.05 });
  },
  jaw(s, c) { s.hi(c.muzzle, { y: -0.055, z: 0.24, sx: 0.33, sy: 0.115, sz: 0.28 }).ball(c.gum, { y: 0.012, z: 0.25, sx: 0.28, sy: 0.05, sz: 0.23 }).ball(c.tongue, { y: 0.036, z: 0.24, sx: 0.16, sy: 0.045, sz: 0.19 }).pair('cone', c.tooth, { x: 0.2, y: 0.09, z: 0.4, sx: 0.042, sy: 0.15, sz: 0.042 }); },
  ear(s, c) { s.ball(c.dark, { y: 0.055, sx: 0.075, sy: 0.085, sz: 0.04 }).ball(c.ear, { y: 0.055, z: 0.022, sx: 0.045, sy: 0.055, sz: 0.03 }); },
  leg(s, c) { s.cyl(c.skin, { y: -0.17, sx: 0.155, sy: 0.4, sz: 0.165 }).cyl(c.dark, { y: -0.39, sx: 0.175, sy: 0.1, sz: 0.185 }); for (const x of [-0.09, 0, 0.09]) s.ball(c.nail, { x, y: -0.4, z: 0.165 - Math.abs(x) * 0.25, sx: 0.04, sy: 0.035, sz: 0.03 }); },
  tail(s, c) { s.taper(c.skin, { y: -0.08, z: -0.05, rx: 0.5, sx: 0.045, sy: 0.2, sz: 0.045 }).ball(c.dark, { y: -0.19, z: -0.11, sx: 0.06, sy: 0.075, sz: 0.05 }); },
};
const kits = {};
const shadeM = new THREE.MeshBasicMaterial({ color: 0x2a2440, transparent: true, opacity: 0.2, depthWrite: false }), shadeG = new THREE.CircleGeometry(1, 20).rotateX(-PI / 2);

export function make(kind, choice, scene) {
  const id = kind.id, c = COAT[id]; let K = kits[id]; if (!K) { K = kits[id] = {}; for (const k of Object.keys(DRAW)) { const s = sketch(); DRAW[k](s, c, id); K[k] = s.done(); } }
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.name = 'shape:' + id;
  const part = (g, parent, x, y, z) => { const p = new THREE.Group(), m = new THREE.Mesh(g, paintMat()); m.castShadow = true; addOutline(m, INK_LINE * 0.8); p.position.set(x, y, z); p.add(m); parent.add(p); return p; };
  part(K.body, body, 0, 0, 0); const head = part(K.head, body, 0, 0.88, 0.62), jaw = part(K.jaw, head, 0, -0.1, 0.22), tail = part(K.tail, body, 0, 0.95, -0.82);
  const ears = [1, -1].map((s) => { const e = part(K.ear, head, s * 0.2, 0.36, 0.02); e.rotation.z = -s * 0.65; return e; });
  const legs = [[0.29, 0.4], [-0.29, 0.4], [0.29, -0.46], [-0.29, -0.46]].map(([x, z]) => part(K.leg, root, x, 0.44, z));
  const shadow = new THREE.Mesh(shadeG, shadeM); shadow.scale.setScalar(0.78); shadow.renderOrder = 1; root.add(shadow);
  return limbed(kind, scene, { root, body, head, jaw, tail, ears, legs, shadow, gait: 'heavy', leg: 0.44 });
}
