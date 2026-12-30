// =============================================================================
// World: folk/camp.js
// Where the folk outside the village sleep and keep dry: a small tent with an awning, a stool and a cold or burning fire. One set of
// shapes for everybody, in the person's own cloth. p.camp = { x, z, yaw, cloth, stripe, fire }: the opening looks along yaw; `home` in
// the person's plan should be just inside it. Built when the player comes near, two draws and an outline each.
// =============================================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { G, heightAt } from '../../../../core.js';
import { toonMat, addOutline } from '../../../../rendering/toon.js';

const SEE = 110, list = [];
let scene = null, mat = null, flame = null, tick = 0;

function paint(g, col) { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(col), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; }
const put = (g, col, x, y, z, rx = 0, ry = 0, rz = 0, s = null) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), s ? new THREE.Vector3(...s) : new THREE.Vector3(1, 1, 1)); return paint(g.applyMatrix4(m), col); };
/** A sheet of cloth between two edges, sagging a little; both sides are drawn. */
function cloth(a, b, c, d, sag, colAt, nu = 8, nv = 6) {
  const p = [], q = [], C = new THREE.Color(), V = (u, v) => { const f = (i) => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (c[i] * (1 - u) + d[i] * u) * v; return [f(0), f(1) - sag * Math.sin(u * Math.PI) * Math.sin(v * Math.PI), f(2)]; };
  const tri = (...t) => { for (const [u, v] of t) { p.push(...V(u, v)); C.set(colAt(u, v)); q.push(C.r, C.g, C.b); } };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u0 = i / nu, u1 = (i + 1) / nu, v0 = j / nv, v1 = (j + 1) / nv, m = colAt((u0 + u1) / 2, (v0 + v1) / 2), old = colAt; colAt = () => m; tri([u0, v0], [u1, v0], [u1, v1]); tri([u0, v0], [u1, v1], [u0, v1]); tri([u1, v0], [u0, v0], [u1, v1]); tri([u1, v1], [u0, v0], [u0, v1]); colAt = old; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(q, 3)); g.computeVertexNormals(); return g;
}
function shape(c) {
  const W = '#8a5a3c', D = '#5c3d34', S = '#a9a4b4', A = c.cloth || '#efe0bd', B = c.stripe || '#d8604a', H = 2.05, w = 1.45, z0 = -1.7, z1 = 1.0;
  const side = (u, v) => (v > 0.84 ? B : Math.abs(u - 0.5) < 0.07 ? B : A), P = [];
  for (const s of [1, -1]) P.push(cloth([0, H, z0], [0, H, z1], [s * w, 0.05, z0], [s * w, 0.05, z1], 0.1, side));
  P.push(cloth([0, H, z0], [0, H, z0], [-w, 0.05, z0], [w, 0.05, z0], 0, () => A, 4, 4), cloth([0, H - 0.08, z1 - 0.12], [0, H - 0.08, z1 - 0.12], [-w * 0.94, 0.06, z1 - 0.12], [w * 0.94, 0.06, z1 - 0.12], 0, () => '#4a3a48', 4, 4));       // the dark inside
  for (const s of [1, -1]) P.push(cloth([0, H - 0.02, z1], [s * 0.02, H - 0.06, z1 + 0.01], [s * w, 0.05, z1], [s * (w - 0.62), 0.05, z1 + 0.16], -0.04, () => A, 4, 6));                                                               // door flaps, tied back
  P.push(cloth([-1.25, 1.95, z1 + 0.02], [1.25, 1.95, z1 + 0.02], [-1.35, 1.72, z1 + 1.75], [1.35, 1.72, z1 + 1.75], 0.09, (u, v) => (v > 0.86 ? B : (Math.floor(u * 6) % 2 ? A : B))));                                               // striped awning
  for (const s of [1, -1]) P.push(put(new THREE.CylinderGeometry(0.035, 0.045, 1.78, 6), W, s * 1.3, 0.88, z1 + 1.7), put(new THREE.SphereGeometry(0.06, 8, 6), B, s * 1.3, 1.8, z1 + 1.7), put(new THREE.CylinderGeometry(0.03, 0.035, 2.2, 6), W, s * 0.03, 1.08, s > 0 ? z0 : z1 - 0.05));
  P.push(put(new THREE.CylinderGeometry(0.24, 0.2, 0.09, 12), W, 0.75, 0.42, z1 + 0.75)); for (let i = 0; i < 3; i++) P.push(put(new THREE.CylinderGeometry(0.025, 0.03, 0.42, 5), D, 0.75 + Math.sin(i * 2.1) * 0.14, 0.2, z1 + 0.75 + Math.cos(i * 2.1) * 0.14));
  P.push(put(new THREE.CylinderGeometry(0.2, 0.2, 0.75, 10), B, -0.85, 0.2, z1 + 0.55, Math.PI / 2, 0, 0.5), put(new THREE.BoxGeometry(0.5, 0.36, 0.36), '#b98a58', -1.0, 0.19, z1 + 1.25, 0, 0.3, 0));                                       // bedroll, crate
  if (c.fire !== false) { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; P.push(put(new THREE.SphereGeometry(0.13, 7, 5), S, 1.9 + Math.sin(a) * 0.38, 0.05, z1 + 1.9 + Math.cos(a) * 0.38, 0, a, 0, [1, 0.75, 1])); } for (let i = 0; i < 3; i++) P.push(put(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 6), D, 1.9, 0.1, z1 + 1.9, Math.PI / 2 - 0.2, 0, i * 1.05)); }
  for (const g of P) if (!g.attributes.normal) g.computeVertexNormals();
  return mergeGeometries(P.map((g) => { const k = g.index ? g.toNonIndexed() : g; for (const n in k.attributes) if (!['position', 'normal', 'color'].includes(n)) k.deleteAttribute(n); return k; }));
}
export { shape as tentGeometry };
function build(e) {
  const c = e.c;
  if (!mat) { mat = toonMat('#ffffff', { vertexColors: true, side: THREE.DoubleSide }); flame = new THREE.MeshBasicMaterial({ color: '#ffb84a' }); }
  const g = new THREE.Mesh(c.boat ? boat() : shape(c), mat); g.castShadow = true; g.receiveShadow = true; g.position.set(c.x, c.boat ? 0.12 : heightAt(c.x, c.z), c.z); g.rotation.y = c.yaw; try { addOutline(g, 0.022); } catch (_) { /* fine without */ }
  if (c.fire !== false && !c.boat) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.5, 7), flame); f.position.set(1.9, 0.35, 2.9); g.add(f); e.flame = f; }
  e.obj = g; scene.add(g);
}
/** The ferry: a flat-bottomed boat tied to two posts, with a bench and a lamp. */
function boat() {
  const W = '#a9774e', D = '#6b4a3a', P = [], hull = (u, v) => { const x = (u - 0.5) * 3.6, w = 0.72 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u - 0.5) * 2, 3.2))) + 0.05, a = (v - 0.5) * 2, up = 0.16 * Math.pow(Math.abs(u - 0.5) * 2, 2.4); return [Math.sign(a) * Math.min(1, Math.abs(a) * 1.7) * w, Math.max(0, Math.abs(a) - 0.55) * 1.0 + up - 0.12, x]; };
  const p = [], q = [], C = new THREE.Color(); for (let i = 0; i < 18; i++) for (let j = 0; j < 10; j++) { const f = (a, b) => hull(a / 18, b / 10); C.set(j === 0 || j === 9 ? '#2f8488' : i % 3 ? W : '#9a6a44'); for (const t of [f(i, j), f(i, j + 1), f(i + 1, j + 1), f(i, j), f(i + 1, j + 1), f(i + 1, j)]) { p.push(...t); q.push(C.r, C.g, C.b); } }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); h.setAttribute('color', new THREE.Float32BufferAttribute(q, 3)); h.computeVertexNormals(); P.push(h);
  for (const z of [-0.85, 0.55]) P.push(put(new THREE.BoxGeometry(1.26, 0.06, 0.3), D, 0, 0.18, z));
  P.push(put(new THREE.CylinderGeometry(0.03, 0.035, 1.3, 6), D, 0, 0.7, 1.55), put(new THREE.SphereGeometry(0.12, 10, 8), '#ffe39a', 0, 1.42, 1.55), put(new THREE.ConeGeometry(0.17, 0.14, 8), '#b8443e', 0, 1.58, 1.55));
  for (const s of [1, -1]) P.push(put(new THREE.CylinderGeometry(0.08, 0.1, 2.4, 8), D, s * 1.15, 0.1, 1.5), put(new THREE.TorusGeometry(0.11, 0.03, 6, 12), '#e6d6a8', s * 1.15, 0.7, 1.5, Math.PI / 2));
  return mergeGeometries(P.map((g) => { const k = g.index ? g.toNonIndexed() : g; for (const n in k.attributes) if (!['position', 'normal', 'color'].includes(n)) k.deleteAttribute(n); return k; }));
}
export const camps = {
  init(ctx, people) {
    scene = ctx.scene; list.length = 0;
    for (const p of people) if (p.boat) list.push({ c: { ...p.boat, boat: true }, obj: null, failed: false, flame: null });
    for (const p of people) if (p.camp) {
      const c = p.camp; list.push({ c, obj: null, failed: false, flame: null });
      const back = (d) => ({ x: c.x + Math.sin(c.yaw) * d, z: c.z + Math.cos(c.yaw) * d });
      for (const d of [-1.1, 0.0]) { const q = back(d); try { G.sys.world.addObstacle({ ...q, r: 0.95 }); } catch (_) { /* only looks */ } }
    }
  },
  update(dt, hours) {
    if ((tick = (tick + 1) % 20)) { if (tick % 5 === 0) for (const e of list) if (e.flame && e.obj.visible && e.flame.visible) { const s = 0.85 + Math.random() * 0.3; e.flame.scale.set(1.9 - s, s, 1.9 - s); } return; }
    for (const e of list) {
      const d = Math.hypot(e.c.x - G.player.pos.x, e.c.z - G.player.pos.z);
      if (!e.obj) { if (d < SEE && !e.failed) { try { build(e); } catch (err) { e.failed = true; console.warn('[folk] no tent:', err); } } continue; }
      e.obj.visible = d < SEE * 1.1; if (e.flame) e.flame.visible = (hours > 17.5 || hours < 8) && !(G.env && (G.env.weather === 'rain' || G.env.weather === 'storm'));
    }
  },
};
