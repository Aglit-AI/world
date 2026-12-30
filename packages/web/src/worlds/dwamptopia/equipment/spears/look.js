// =============================================================================
// spears/look.js - what a spear looks like: in the hand, on the back, in the air and stuck in the ground. Everything is modelled here.
// The hand is the origin and the point looks along +Y, like the glaive's.
// =============================================================================
import * as THREE from 'three';
import { toonMat } from '../../../../rendering/toon.js';
import { LOOKS } from './rules.js';

const dark = (hex, t) => '#' + new THREE.Color(hex).lerp(new THREE.Color('#241f3d'), t).getHexString();
/** A flat blade with a ridge down the middle, from an outline of [x, y] for one side. */
function blade(side, thick) {
  const v = [], ring = [...side, ...side.slice(1, -1).reverse().map(([x, y]) => [-x, y])], n = ring.length;
  const mid = (y) => [0, y], y0 = side[0][1], y1 = side[side.length - 1][1];
  for (const s of [1, -1]) for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n], ma = mid(Math.min(y1, Math.max(y0, (a[1] + b[1]) / 2))), tri = [[a[0], a[1], 0], [b[0], b[1], 0], [ma[0], ma[1], thick * s]];
    if (s < 0) tri.reverse(); for (const p of tri) v.push(...p);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
}
const HEADS = {
  // chipped stone, tied on
  stone: (g, m) => { add(g, blade([[0, 0], [0.05, 0.05], [0.066, 0.13], [0.042, 0.22], [0, 0.36]], 0.024), m.a, 1.0); for (let i = 0; i < 4; i++) add(g, new THREE.TorusGeometry(0.028, 0.009, 6, 12), m.glow, 0.93 + i * 0.028, { rx: Math.PI / 2, rz: i % 2 ? 0.2 : -0.2 }); add(g, new THREE.ConeGeometry(0.02, 0.18, 5), m.b2, 0.9, { x: 0.05, rz: 2.6 }); },
  // a small lamp under a long point
  lamp: (g, m) => { add(g, new THREE.SphereGeometry(0.062, 12, 8), m.lit, 1.04); for (const a of [0, 1, 2, 3]) add(g, new THREE.CapsuleGeometry(0.008, 0.12, 3, 6), m.a, 1.04, { x: Math.cos(a * 1.571) * 0.066, z: Math.sin(a * 1.571) * 0.066 }); for (const y of [0.955, 1.12]) add(g, new THREE.CylinderGeometry(0.05, 0.075, 0.035, 8), m.a, y, { rx: y < 1 ? Math.PI : 0 }); add(g, blade([[0, 0], [0.034, 0.05], [0.026, 0.16], [0, 0.38]], 0.018), m.a, 1.13); },
  // a grown thorn with two leaves and a bud
  thorn: (g, m) => { add(g, blade([[0, 0], [0.038, 0.08], [0.05, 0.2], [0.03, 0.36], [0, 0.54]], 0.026), m.a, 0.99); for (const s of [1, -1]) add(g, blade([[0, 0], [0.036, 0.07], [0.03, 0.15], [0, 0.23]], 0.01), m.b2, 0.96, { x: 0.018 * s, rz: -0.85 * s }); add(g, new THREE.IcosahedronGeometry(0.034, 0), m.lit, 0.97, { z: 0.035 }); for (const y of [0.55, 0.2, -0.45]) add(g, new THREE.ConeGeometry(0.014, 0.06, 5), m.b2, y, { x: 0.03 * Math.sign(y - 0.3), rz: y > 0.3 ? -1.1 : 1.1 }); },
  // a needle that runs out of a curling wave
  wave: (g, m) => { add(g, blade([[0, 0], [0.032, 0.1], [0.038, 0.2], [0.02, 0.44], [0, 0.66]], 0.022), m.a, 0.98); for (const s of [1, -1]) { const c = new THREE.CatmullRomCurve3([[0, 0], [0.09, 0.02], [0.125, 0.11], [0.085, 0.17], [0.055, 0.12]].map(([x, y]) => new THREE.Vector3(x * s, y, 0))); add(g, new THREE.TubeGeometry(c, 18, 0.014, 6), m.a, 0.96); } add(g, new THREE.OctahedronGeometry(0.036, 0), m.lit, 1.0, { z: 0.03 }); },
};
function add(g, geo, mat, y, o = {}) { const q = new THREE.Mesh(geo, mat); q.position.set(o.x || 0, y, o.z || 0); q.rotation.set(o.rx || 0, 0, o.rz || 0); g.add(q); return q; }

/** A whole spear by its item id, metres at k = 1. */
export function spearModel(id, k = 1) {
  const L = LOOKS[id] || LOOKS.reedpoint, g = new THREE.Group(); g.name = 'spear'; g.scale.setScalar(k);
  const m = { a: toonMat(L.a), b: toonMat(L.b), b2: toonMat(dark(L.b, 0.25)), glow: toonMat(L.glow), lit: toonMat(L.glow, { emissive: L.glow, emissiveIntensity: 0.75 }) };
  add(g, new THREE.CylinderGeometry(0.017, 0.022, 2.0, 7), m.b, -0.02);
  for (const y of [0.36, -0.36]) add(g, new THREE.CylinderGeometry(0.026, 0.026, 0.2, 8), m.b2, y);       // where the hands go
  add(g, new THREE.ConeGeometry(0.028, 0.1, 7), m.a, -1.06, { rx: Math.PI });
  HEADS[L.head](g, m); return g;
}
/** The weapon object player.js moves about: { obj, tip, gemMat, type, spinners }. dress(id) shows another spear on the same object. */
export function buildSpear(spec, k) {
  const obj = new THREE.Group(), tip = new THREE.Object3D(); tip.position.set(0, 1.5 * k, 0); obj.add(tip);
  const w = { obj, tip, gemMat: toonMat(spec.glow || '#ffffff', { unique: true }), type: 'spear', spinners: [], spear: 'reedpoint' };
  obj.add(spearModel(w.spear, k)); return w;
}
export function dress(w, id, k, outline) {
  if (!w || w.type !== 'spear' || w.spear === id || !LOOKS[id]) return;
  const old = w.obj.children.find((o) => o.name === 'spear'), now = spearModel(id, k); if (old) { w.obj.remove(old); old.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
  now.visible = !old || old.visible; now.traverse((o) => { if (o.isMesh) o.castShadow = true; }); w.obj.add(now); if (outline) outline(now); w.spear = id;
}
