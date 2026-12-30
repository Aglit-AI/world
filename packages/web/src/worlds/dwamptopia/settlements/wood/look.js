// =============================================================================
// wood/look.js - what felling looks like: the notch, chips, leaves, the toppling tree, stump and sprout, logs, seedlings, the axe (WOOD.md).
// The toppling tree is the very tree that stood there, lent by anime/env/flora.js. Everything else is made once and shared.
// =============================================================================
import * as THREE from 'three';
import { G, heightAt } from '../../../../core.js';
import { toonMat, addOutline, part, mergeGeometries } from '../../../../rendering/toon.js';
import * as flora from '../../../../rendering/environment/flora.js';
import { KINDS, lengthOf } from './rules.js';

const { sin, cos, PI, min, max } = Math, TAU = PI * 2;
let scene = null, PAINT = null;
const made = Object.create(null), geo = (name, make) => made[name] || (made[name] = mergeGeometries(make()));
export function mesh(p, name, make, ink = 0.02) { const m = new THREE.Mesh(geo(name, make), PAINT); m.castShadow = m.receiveShadow = true; if (ink) addOutline(m, ink); p.add(m); return m; }
const CYL = new THREE.CylinderGeometry(1, 1, 1, 14), CONE = new THREE.CylinderGeometry(0.82, 1, 1, 14), BOX = new THREE.BoxGeometry(1, 1, 1), BALL = new THREE.IcosahedronGeometry(1, 1), DROP = new THREE.SphereGeometry(1, 10, 6), SPLINT = new THREE.ConeGeometry(1, 1, 4);
/** Side view of an axe head: narrow at the handle, a round edge far out. */
const head = (a, b, t) => { const s = new THREE.Shape(); s.moveTo(-0.045, -0.05); s.lineTo(-0.045, 0.06); s.quadraticCurveTo(0.1, 0.05, a, b); s.quadraticCurveTo(a + 0.07, -0.02, a - 0.02, -b * 1.25); s.quadraticCurveTo(0.09, -0.06, -0.045, -0.05); const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 6 }); g.translate(0, 0, -t / 2); return g; };
const rnd = (a, b) => a + Math.random() * (b - a), back = (t) => { const u = t - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }, soft = (t) => t * t * (3 - 2 * t);

// bark, its shade, fresh wood, its ring, leaves; one row for each kind in rules.js
const TINT = {
  roundTree: ['#8f6148', '#6d4638', '#f2cf94', '#d9a468', ['#8fd06a', '#5fae5a']], blossomTree: ['#86594e', '#66423f', '#f3cda0', '#d99f78', ['#ffc9d6', '#f09fb8']],
  pine: ['#855a46', '#643f36', '#eec48a', '#cf9860', ['#5fa56a', '#3d8060']], snowPine: ['#7a5a50', '#5b423f', '#f0d0a0', '#cfa274', ['#cfe6ee', '#79a9a0']],
  willow: ['#75604c', '#56473d', '#e4c890', '#bf9a62', ['#9cc46c', '#6f9f58']], charTree: ['#4c3f48', '#352c36', '#c78a5a', '#8a5344', ['#6b5a60', '#4a3d45']],
};
const tintOf = (k) => TINT[KINDS[k]] || TINT.roundTree;
/** How thick the trunk is where one hits it. */
export const girth = (k, s) => [0.30, 0.26, 0.27, 0.25, 0.34, 0.24][k] * s;

// ---- chips and leaves: two small clouds of instances ---------------------------------------------------------------------------
class Cloud {
  constructor(g, n, flat) { this.m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), n); this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.m.frustumCulled = false; this.m.count = 0; this.m.userData.noOutline = true; this.n = n; this.flat = flat; this.l = []; for (let i = 0; i < n; i++) this.m.setColorAt(i, new THREE.Color(1, 1, 1)); scene.add(this.m); }
  add(o) { if (this.l.length >= this.n) this.l.shift(); this.l.push(o); }
  update(dt) {
    if (!this.l.length) { if (this.m.count) { this.m.count = 0; } return; }
    this.l = this.l.filter((o) => (o.t += dt) < o.life);
    this.l.forEach((o, i) => {
      if (o.y > o.floor || o.vy > 0) { o.vy -= (this.flat ? 2.2 : 13) * dt; if (this.flat) { o.vy = max(o.vy, -1.5); o.vx += sin(o.t * 5 + o.s) * dt * 2.2; o.vz += cos(o.t * 4 + o.s) * dt * 2.2; } o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.a += o.w * dt; } else { o.y = o.floor; }
      const k = o.size * min(1, (o.life - o.t) * 3); _e.set(o.a, o.a * 0.7 + o.s, o.a * 0.4); this.m.setMatrixAt(i, _m.compose(_p.set(o.x, o.y, o.z), _q.setFromEuler(_e), _s.set(k, k, k))); this.m.setColorAt(i, o.c);
    });
    this.m.count = this.l.length; this.m.instanceMatrix.needsUpdate = true; this.m.instanceColor.needsUpdate = true;
  }
}
const _e = new THREE.Euler(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s = new THREE.Vector3(), _m = new THREE.Matrix4(), _ax = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
let chips = null, leaves = null;
export function init(ctx) {
  scene = ctx.scene; PAINT = toonMat('#ffffff', { vertexColors: true });
  chips = new Cloud(new THREE.BoxGeometry(1, 0.28, 0.62), 90, false); leaves = new Cloud(new THREE.CircleGeometry(1, 5), 160, true);
}
const col = (c) => new THREE.Color(c);
/** Chips fly out of the cut, towards whoever swings. yaw: from the trunk to them. */
export function chip(k, x, y, z, yaw, n) {
  const T = tintOf(k); for (let i = 0; i < n; i++) { const a = yaw + rnd(-0.9, 0.9), v = rnd(1.4, 3.6); chips.add({ x: x + sin(yaw) * 0.1, y, z: z + cos(yaw) * 0.1, vx: sin(a) * v, vy: rnd(1.6, 4.4), vz: cos(a) * v, a: rnd(0, 6), w: rnd(-14, 14), s: rnd(0, 6), size: rnd(0.05, 0.13), t: 0, life: rnd(1.3, 2.4), floor: heightAt(x, z) + 0.03, c: col(i % 3 ? T[2] : i % 2 ? T[0] : T[3]) }); }
}
export function shed(k, x, y, z, r, n, up = 0) {
  const T = tintOf(k)[4]; if (KINDS[k] === 'charTree') n = Math.ceil(n / 4);
  for (let i = 0; i < n; i++) { const a = rnd(0, TAU), d = Math.sqrt(Math.random()) * r; leaves.add({ x: x + sin(a) * d, y: y + rnd(-0.4, 0.8) * r * 0.6, z: z + cos(a) * d, vx: sin(a) * up * 0.6, vy: rnd(0, 1) * up, vz: cos(a) * up * 0.6, a: rnd(0, 6), w: rnd(-4, 4), s: rnd(0, 6), size: rnd(0.06, 0.13), t: 0, life: rnd(1.8, 3.6), floor: heightAt(x + sin(a) * d, z + cos(a) * d) + 0.04, c: col(T[i % 2]) }); }
}

// ---- the cut in a standing trunk -------------------------------------------------------------------------------------------------
export const CUT = 0.95;          // how high the blows land
const cutGeo = (k) => () => { const T = tintOf(k); return [part(DROP, T[1], { sx: 1.06, sy: 0.62, sz: 0.5, z: -0.12 }), part(DROP, T[2], { sx: 0.94, sy: 0.44, sz: 0.56, z: -0.08 }), part(DROP, T[3], { sx: 0.72, sy: 0.14, sz: 0.62, z: -0.08 })]; };
export function notch(t, yaw) {
  const [x, z, k, s] = t, g = new THREE.Group(), m = mesh(g, 'cut' + k, cutGeo(k), 0), y = heightAt(x, z) + CUT; m.castShadow = false; let r = girth(k, s) * 1.35;
  g.position.set(x, y, z); g.rotation.y = yaw; g.scale.setScalar(0.01); scene.add(g); let now = 0, want = 0;
  return { g, set(left) { want = 1 - left; },
    /** On the real bark, as measured on the first blow: trunks bend and widen, each in its own way. */
    seat(d) { if (d > 0) r = d; },
    update(dt) { now += (want - now) * min(1, dt * 16); const deep = r * (0.7 + 0.55 * now), at = r * 1.05 - deep * 0.4; g.position.set(x + sin(yaw) * at, y, z + cos(yaw) * at); g.scale.set(r * (0.45 + 0.75 * now), r * (0.3 + 1.15 * now), deep); }, done() { g.removeFromParent(); } };
}

// ---- a tree on its way down ---------------------------------------------------------------------------------------------------------
/** fig: from flora.treeFigure(). It leans away along yaw, about its foot. */
export function pose(fig, t, yaw, lean, { sink = 0, size = 1, turn = 0 } = {}) {
  _q.setFromAxisAngle(_ax.set(cos(yaw), 0, -sin(yaw)), lean).multiply(_q2.setFromAxisAngle(UP, fig.rot + turn)); fig.set(_p.set(t[0], (fig.y === null ? heightAt(t[0], t[1]) - 0.1 * t[3] : fig.y) - sink, t[1]), _q, fig.scale * size);
}
/** How far it may lean before the ground stops it: less where the hill rises. */
export function lying(t, yaw) { const l = lengthOf(t[2], t[3]) * 0.8, y = heightAt(t[0], t[1]); return PI / 2 - Math.atan2(heightAt(t[0] + sin(yaw) * l, t[1] + cos(yaw) * l) - y, l) - 0.05; }
export const figure = (t) => flora.treeFigure(KINDS[t[2]], t[0], t[1], t[3]);

// ---- what stays behind ---------------------------------------------------------------------------------------------------------------
export function stump(t, yaw) {
  const [x, z, k, s] = t, g = new THREE.Group(), r = girth(k, s) * 1.12, T = tintOf(k);
  mesh(g, 'stump' + k, () => { const L = [part(CONE, T[0], { sx: 1.12, sz: 1.12, sy: 0.9, y: 0.25 }), part(CYL, T[2], { sx: 0.86, sz: 0.86, sy: 0.05, y: 0.71 }), part(CYL, T[3], { sx: 0.6, sz: 0.6, sy: 0.05, y: 0.722 }), part(CYL, T[2], { sx: 0.46, sz: 0.46, sy: 0.05, y: 0.734 }), part(CYL, T[3], { sx: 0.18, sz: 0.18, sy: 0.05, y: 0.746 }), ...[[-0.42, 0.3, 0.2], [-0.12, 0.46, -0.1], [0.2, 0.36, 0.12], [0.46, 0.22, -0.2]].map(([x, h, r]) => part(SPLINT, T[2], { x, y: 0.72 + h / 2, z: 0.66 - Math.abs(x) * 0.3, sx: 0.15, sy: h, sz: 0.09, rz: r }))];
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.4; L.push(part(BALL, i % 2 ? T[0] : T[1], { x: sin(a) * 1.08, y: -0.04, z: cos(a) * 1.08, sx: 0.42, sy: 0.32, sz: 0.62, ry: a })); } return L; }, 0.024);
  g.position.set(x, heightAt(x, z), z); g.rotation.y = yaw; g.scale.set(r, max(0.42, r * 1.25), r); scene.add(g);
  let green = null;
  return { g, sprout(v) { if (v <= 0) return; if (!green) { green = new THREE.Group(); green.position.set(x, heightAt(x, z) + g.scale.y * 0.72, z); mesh(green, 'sprout', sproutGeo, 0.012); scene.add(green); } green.scale.setScalar(0.25 + 0.95 * v); green.rotation.y = sin(G.time.now * 1.3 + x) * 0.12; }, done() { g.removeFromParent(); if (green) green.removeFromParent(); } };
}
const sproutGeo = () => { const L = [part(CYL, '#6aa84e', { y: 0.2, sx: 0.028, sy: 0.4, sz: 0.028 })]; for (let i = 0; i < 6; i++) { const a = i * 2.4, u = 0.16 + i * 0.05; L.push(part(DROP, i % 2 ? '#a6dc72' : '#7cc25a', { x: sin(a) * 0.12, y: u, z: cos(a) * 0.12, sx: 0.055, sy: 0.022, sz: 0.13, ry: a, rx: -0.5 })); } return L; };
export function seedling(x, z) { const g = new THREE.Group(); mesh(g, 'sprout', sproutGeo, 0.012); mesh(g, 'soil', () => [part(DROP, '#8a6248', { sx: 0.34, sy: 0.09, sz: 0.34 }), part(DROP, '#a97c5a', { x: 0.1, y: 0.03, z: 0.08, sx: 0.16, sy: 0.07, sz: 0.14 })], 0.014); g.position.set(x, heightAt(x, z), z); scene.add(g); return { g, size(v) { g.children[0].scale.setScalar(0.6 + 1.6 * v); }, done() { g.removeFromParent(); } }; }

/** One log, its middle at the origin, along z. */
export function log(k = 0) {
  const g = new THREE.Group(), T = tintOf(k);
  mesh(g, 'log' + k, () => { const L = [part(CYL, T[0], { sx: 0.19, sz: 0.19, sy: 1.36, rx: PI / 2 }), part(CYL, T[1], { x: 0.13, y: 0.16, z: 0.2, sx: 0.055, sz: 0.055, sy: 0.2, rz: -0.7 })];
    for (const e of [-1, 1]) for (const [r, c, d] of [[0.162, T[2], 0.682], [0.112, T[3], 0.686], [0.086, T[2], 0.69], [0.036, T[3], 0.694]]) L.push(part(CYL, c, { z: e * d, sx: r, sz: r, sy: 0.012, rx: PI / 2 }));
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; L.push(part(BOX, T[1], { x: cos(a) * 0.186, y: sin(a) * 0.186, z: (i % 3 - 1) * 0.28, sx: 0.02, sy: 0.02, sz: 0.42 })); } return L; });
  return g;
}

// ---- the axe, in place of the blade while a tree is being felled ------------------------------------------------------------------------
const axes = new WeakMap();
const axeGeo = (good) => () => [part(CYL, '#a9744f', { y: 0.3, sx: 0.024, sz: 0.024, sy: 0.95 }), part(CYL, '#7d4f3a', { y: -0.1, sx: 0.03, sz: 0.03, sy: 0.18 }), part(BALL, '#7d4f3a', { y: -0.18, s: 0.036 }), part(head(0.2, 0.15, 0.022), '#eef2fa', { y: 0.68 }), part(head(0.16, 0.115, 0.05), good ? '#7f97c4' : '#80869a', { y: 0.68 }), part(CYL, good ? '#ffc83a' : '#5c4038', { y: 0.6, sx: 0.032, sz: 0.032, sy: 0.03 }), part(CYL, good ? '#ffc83a' : '#5c4038', { y: 0.76, sx: 0.03, sz: 0.03, sy: 0.03 })];
/** h: a Humanoid with a blade. level 0 takes the axe away again. */
export function arm(h, level) {
  const w = h && h.weapon, o = w && w.obj; if (!o) return; const was = axes.get(o); if ((was ? was.level : 0) === level) return;
  if (was) { o.remove(was.g); for (const c of was.hidden) c.visible = true; axes.delete(o); }
  if (!level || (w.type !== 'sword' && w.type !== 'glaive')) return;
  const g = new THREE.Group(), hidden = o.children.filter((c) => c.visible); mesh(g, 'axe' + level, axeGeo(level > 1), 0.008); g.scale.setScalar(h.k || 1); g.rotation.y = -PI / 2; for (const c of hidden) c.visible = false; o.add(g); axes.set(o, { g, hidden, level });
}
export function update(dt) { chips.update(dt); leaves.update(dt); }
export { back, soft };
