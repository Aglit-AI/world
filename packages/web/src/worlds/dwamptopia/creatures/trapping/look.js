// =============================================================================
// trapping/look.js - the bodies of the traps and how they move: laid, waiting, closing, holding, letting go (TRAPPING.md).
//   view(kind, x, z, tint)  -> v     v.update(dt, readyShare)     v.snap(size, height)     v.strain(0..1)     v.fold()     v.done()
// Merged, coloured shapes with ink lines, as the monsters are made (toon.js). One body of each part is made once and shared.
// =============================================================================
import * as THREE from 'three';
import { heightAt } from '../../../../core.js';
import { toonMat, addOutline, part, mergeGeometries } from '../../../../rendering/toon.js';
import { shapes } from '../monsters/camps.js';
import { TRAPS } from './rules.js';

const { ball, bead, pill, hoop, lock, tube } = shapes, { sin, cos, PI, min, max } = Math, TAU = PI * 2;
let scene = null, PAINT = null, HOLE = null;
const made = Object.create(null), tints = Object.create(null);
export function init(ctx) { scene = ctx.scene; PAINT = toonMat('#ffffff', { vertexColors: true }); HOLE = new THREE.MeshBasicMaterial({ color: '#1c1420' }); }
const geo = (name, make) => made[name] || (made[name] = mergeGeometries(make()));
const flagMat = (c) => tints[c] || (tints[c] = toonMat(c));
const group = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
function mesh(p, name, make, ink = 0.022, mat = PAINT) { const m = new THREE.Mesh(geo(name, make), mat); m.castShadow = true; if (ink) addOutline(m, ink); p.add(m); return m; }
const rnd = (i) => { const v = sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
const back = (t) => { const u = t - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }, soft = (t) => t * t * (3 - 2 * t);

const VINE = '#5f9d4c', VINE2 = '#8fcf6a', LEAF = '#7cc25a', LEAF2 = '#b7df7a', ROPE = '#e8cf9a', WOOD = '#9a6a48', WOOD2 = '#c08a5c', SOIL = '#8a6248', SOIL2 = '#a97c5a', BLOOM = '#ffd66a';
/** Two strands wound round each other in a ring of radius 1, with leaves. */
const braid = (r, thick, turns, leaves) => {
  const L = [];
  for (const s of [0, PI]) { const pts = []; for (let i = 0; i <= 56; i++) { const a = i / 56 * TAU, w = a * turns + s; pts.push([cos(a) * (r + cos(w) * thick), sin(w) * thick + thick, sin(a) * (r + cos(w) * thick)]); } L.push(part(tube(pts, thick * 0.85, 76), s ? VINE2 : VINE)); }
  for (let i = 0; i < leaves; i++) { const a = i / leaves * TAU + 0.2, o = i % 2 ? 1 : -1; L.push(part(lock, i % 3 ? LEAF : LEAF2, { x: cos(a) * (r + o * thick * 2.6), y: thick * 1.8, z: sin(a) * (r + o * thick * 2.6), sx: 0.17, sy: 0.27, sz: 0.05, rx: PI / 2 - 0.35, ry: 0, rz: -a + (o > 0 ? PI / 2 : -PI / 2) })); }
  return L;
};
/** A little flag in the colour of whoever laid it. */
function flag(p, x, z, tint) {
  const g = group(p, x, 0, z);
  mesh(g, 'pole', () => [part(pill, WOOD2, { y: 0.32, sx: 0.028, sy: 0.27, sz: 0.028 }), part(bead, BLOOM, { y: 0.68, s: 0.05 })], 0.014);
  const f = mesh(g, 'flag', () => [part(lock, null, { x: 0.15, y: 0.53, sx: 0.24, sy: 0.32, sz: 0.045, rz: PI / 2 })], 0.014, flagMat(tint));
  return { g, f };
}

const BODY = {
  /** A ring of vine on the ground between three pegs; it springs up and hugs whatever stepped in. */
  snare(root, tint) {
    const ring = group(root), pegs = group(root), arms = group(root), R = 0.95;
    mesh(ring, 'loop', () => braid(R, 0.055, 9, 14));
    const bud = mesh(group(root, 0, 0.02, 0), 'bud', () => { const L = [part(ball, BLOOM, { y: 0.1, s: 0.11 }), part(bead, '#fff3c4', { x: 0.04, y: 0.17, z: 0.06, s: 0.035 })]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; L.push(part(lock, i % 2 ? '#ff9fb4' : '#ffb7c5', { x: cos(a) * 0.17, y: 0.07, z: sin(a) * 0.17, sx: 0.2, sy: 0.27, sz: 0.07, rx: PI / 2 - 0.3, rz: -a - PI / 2 })); } return L; });
    mesh(pegs, 'pegs', () => { const L = []; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, x = cos(a) * 1.22, z = sin(a) * 1.22; L.push(part(pill, WOOD, { x, y: 0.13, z, sx: 0.055, sy: 0.12, sz: 0.055, rz: cos(a) * -0.35, rx: sin(a) * 0.35 }), part(ball, WOOD2, { x: x * 1.05, y: 0.28, z: z * 1.05, sx: 0.085, sy: 0.05, sz: 0.085 }), part(tube([[cos(a) * R, 0.06, sin(a) * R], [cos(a) * 1.08, 0.1, sin(a) * 1.08], [x, 0.2, z]], 0.026, 8), VINE)); } return L; });
    const coils = [0, 1, 2].map((i) => { const c = group(arms); mesh(c, 'coil', () => braid(1, 0.075, 8, 9)); c.visible = false; c.rotation.set((rnd(i) - 0.5) * 0.35, i * 2, (rnd(i + 5) - 0.5) * 0.35); return c; });
    const mark = flag(root, 1.12, -0.75, tint);
    return { mark, idle(t) { bud.rotation.y = t * 0.5; const b = 1 + sin(t * 3) * 0.08; bud.scale.set(b, 2 - b, b); ring.scale.setScalar(1 + sin(t * 1.7) * 0.012); },
      shut(k, S, t, pull) {
        const g = back(min(1, k * 1.15)); bud.visible = k < 0.15; ring.scale.setScalar(max(0.02, 1 - k * 0.55)); ring.visible = k < 0.5;
        coils.forEach((c, i) => { c.visible = k > 0.06; const w = S.r * (1.12 - i * 0.08) * (1.7 - 0.7 * g) * (1 + sin(t * 13 + i * 2) * 0.045 * pull); c.scale.set(w, max(0.6, S.r * 1.1), w); c.position.y = S.h * (0.1 + i * 0.24) * g; c.rotation.y = i * 2 + sin(t * 7 + i) * 0.12 * pull; });
      } };
  },
  /** A dark hole under a lid of leaves with a rim of fresh soil. */
  pit(root, tint) {
    const R = 1.45, lid = group(root), leaves = [];
    const hole = new THREE.Mesh(made.hole || (made.hole = new THREE.CircleGeometry(1.36, 28).rotateX(-PI / 2)), HOLE); hole.position.y = 0.045; root.add(hole);
    mesh(root, 'rim', () => { const L = []; for (let i = 0; i < 19; i++) { const a = i / 19 * TAU, s = 0.2 + rnd(i) * 0.12; L.push(part(ball, i % 2 ? SOIL : SOIL2, { x: cos(a) * R, y: 0.03, z: sin(a) * R, sx: s * 1.35, sy: s * 0.72, sz: s, ry: -a + PI / 2 })); } for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3; L.push(part(lock, LEAF, { x: cos(a) * 1.68, y: 0.14, z: sin(a) * 1.68, sx: 0.09, sy: 0.34, sz: 0.09, rx: PI + sin(a) * 0.4, rz: cos(a) * 0.4 })); } return L; });
    mesh(lid, 'twigs', () => { const L = []; for (let i = 0; i < 4; i++) { const o = -0.75 + i * 0.5, w = Math.sqrt(1.7 - o * o); L.push(part(pill, i % 2 ? WOOD : WOOD2, { y: 0.09, z: o, sx: 0.035, sy: w * 0.62, sz: 0.035, rz: PI / 2 }), part(pill, WOOD2, { x: o, y: 0.12, sx: 0.035, sy: w * 0.62, sz: 0.035, rx: PI / 2 })); } return L; });
    for (let i = 0; i < 26; i++) {
      const d = Math.sqrt((i + 0.4) / 26) * 1.25, a = i * 2.4, g = group(lid, cos(a) * d, 0.15 + rnd(i) * 0.05, sin(a) * d);
      mesh(g, 'leaf' + i % 4, () => [part(lock, ['#e2a24e', '#c9743f', LEAF, LEAF2][i % 4], { sx: 0.5, sy: 0.66, sz: 0.07, rx: PI / 2 })], 0.014); g.rotation.set((rnd(i + 9) - 0.5) * 0.35, rnd(i + 3) * TAU, (rnd(i + 6) - 0.5) * 0.35);
      leaves.push({ g, x: g.position.x, y: g.position.y, z: g.position.z, a, v: 2 + rnd(i + 2) * 2.2, u: 2.2 + rnd(i + 7) * 2.4, r: 4 + rnd(i) * 7 });
    }
    const twigs = lid.children[0], mark = flag(root, 1.5, -1.05, tint);
    return { mark, idle(t) { for (let i = 0; i < 26; i += 5) leaves[i].g.rotation.x = sin(t * 1.4 + i) * 0.12; },
      shut(k, S, t) { const s = t; twigs.visible = false; for (const l of leaves) { const y = l.y + l.u * s - 6 * s * s; l.g.visible = y > -0.1 || s < 0.3; l.g.position.set(l.x + cos(l.a) * l.v * s, max(0.03, y), l.z + sin(l.a) * l.v * s); l.g.rotation.x = l.r * s; } } };
  },
  /** Four stakes bent inward over a folded net; they whip upright and the net drops over everything between them. */
  net(root, tint) {
    const R = 1.75, stakes = [], fold = group(root), dome = group(root);
    mesh(fold, 'fold', () => { const L = [part(ball, ROPE, { y: 0.06, sx: 0.85, sy: 0.07, sz: 0.85 })]; for (let i = 0; i < 4; i++) L.push(part(hoop, i % 2 ? ROPE : '#cfae74', { y: 0.1, sx: 0.28 + i * 0.22, sy: 0.28 + i * 0.22, sz: 0.2, rx: PI / 2 })); return L; });
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * TAU + PI / 4, o = group(root, cos(a) * R, 0, sin(a) * R), s = group(o); o.rotation.y = -a + PI / 2;
      mesh(s, 'stake', () => [part(tube([[0, 0, 0], [0, 0.45, -0.02], [0, 0.9, -0.14], [0, 1.25, -0.36]], 0.055, 12), WOOD2), part(ball, WOOD, { y: 0.04, sx: 0.13, sy: 0.09, sz: 0.13 }), part(ball, '#6fb7e6', { y: 1.28, z: -0.38, s: 0.1 }), part(hoop, ROPE, { y: 0.92, z: -0.15, sx: 0.09, sy: 0.09, sz: 0.12, rx: PI / 2 })]);
      stakes.push(s);
    }
    mesh(dome, 'dome', () => {
      const L = [], q = (u, v) => { const x = u * 1, z = v * 1, d = Math.hypot(x, z), y = Math.sqrt(max(0, 1 - min(1, d) ** 2.4)); return [x * (d > 1 ? 1 / d : 1), y, z * (d > 1 ? 1 / d : 1)]; };
      for (let i = -3; i <= 3; i++) { const o = i / 3.6, w = Math.sqrt(1 - o * o), A = [], B = []; for (let j = 0; j <= 14; j++) { const s = (j / 7 - 1) * w; A.push(q(o, s)); B.push(q(s, o)); } L.push(part(tube(A, 0.021, 20), ROPE), part(tube(B, 0.021, 20), '#cfae74')); }
      L.push(part(hoop, WOOD2, { sx: 1.0, sy: 1.0, sz: 0.16, rx: PI / 2 })); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; L.push(part(ball, '#6fb7e6', { x: cos(a) * 1.02, y: 0.03, z: sin(a) * 1.02, s: 0.07 })); } return L;
    }, 0.012);
    dome.visible = false; const mark = flag(root, 1.95, 0, tint);
    return { mark, idle(t) { stakes.forEach((s, i) => { s.rotation.x = 0.62 + sin(t * 2.2 + i) * 0.03; }); },
      shut(k, S, t, pull) {
        const up = min(1, k * 2.2), g = soft(min(1, max(0, k - 0.12) * 1.5)); stakes.forEach((s, i) => { s.rotation.x = 0.62 - 0.85 * back(up) + sin(t * 24 + i) * 0.1 * (1 - k); });
        fold.visible = false; dome.visible = true; const w = max(S.r * 1.25, 0.9), h = max(S.h * 1.12, 0.6); dome.position.y = sin(min(1, k * 1.4) * PI) * 1.5 + S.y * g;
        dome.scale.set(w * (0.35 + 0.65 * back(min(1, k * 1.3))) * (1 + sin(t * 11) * 0.035 * pull), h * (0.4 + 0.6 * g) * (1 + sin(t * 9 + 1) * 0.05 * pull), w * (0.35 + 0.65 * back(min(1, k * 1.3))) * (1 + cos(t * 12) * 0.035 * pull));
      } };
  },
};

export function view(kind, x, z, tint = '#ffc83a') {
  const root = new THREE.Group(), y = max(heightAt(x, z), 0), e = 0.9, turn = rnd(x + z * 3) * TAU;
  // it lies along the slope
  const nx = heightAt(x - e, z) - heightAt(x + e, z), nz = heightAt(x, z - e) - heightAt(x, z + e), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx, 2 * e, nz).normalize());
  root.position.set(x, y + 0.02, z); root.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn)); scene.add(root);
  const b = BODY[kind](root, tint), v = { root, kind, x, y, z, t: rnd(x) * 9, born: 0, shutT: -1, foldT: -1, over: false, size: { r: 0.6, h: 1, y: 0 }, pull: 1 };
  v.update = (dt, ready = 1) => {
    v.t += dt; v.born += dt; b.mark.f.rotation.y = sin(v.t * 2.6) * 0.35; b.mark.g.visible = v.shutT < 0;
    if (v.foldT >= 0) { v.foldT += dt; const k = min(1, v.foldT / 0.45); root.scale.setScalar(max(0.01, 1 - soft(k))); if (k >= 1) v.done(); return; }
    if (v.shutT >= 0) { v.shutT += dt; b.shut(min(1, v.shutT / 0.42), v.size, v.shutT, v.pull); return; }
    root.scale.setScalar(0.25 + 0.75 * back(min(1, max(ready, v.born / 0.5)))); b.idle(v.t);
  };
  v.snap = (r, h, up = 0) => { v.size = { r, h, y: up }; v.shutT = 0; root.scale.setScalar(1); };
  v.fold = () => { if (v.foldT < 0) v.foldT = 0; };
  v.done = () => { if (!v.over) { v.over = true; root.removeFromParent(); } };
  v.update(0, 0);
  return v;
}
/** How far something sinks into a pit. */
export const sinkOf = (height) => min(1.1, height * 0.42);
export const reach = (kind) => TRAPS[kind].r;
