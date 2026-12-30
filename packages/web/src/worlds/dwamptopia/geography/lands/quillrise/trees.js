import { HALLS } from './halls.js';
// =============================================================================
// World: earth/quillrise/trees.js — what grows on Quillrise: wooded hills in the east, an avenue on the middle axis, loose trees on the
// slope, and the giants of Twinwater Grove. Where they stand comes from fixed numbers, so everybody meets the same trees.
//   plant(add)   generator: works a strip at a time; add(solid) gets every trunk. Afterwards draw(scene group) and update(camera) show them
// =============================================================================
import * as THREE from 'three';
import { hash2, valueNoise2 } from '../../../../../core.js';
import { round } from '../../../../../mechanics/climb/solids.js';
import { limb } from '../plants.js';
import { mats, rnd, TAU } from './parts.js';
import { CLEAR } from './life.js';
import { ORIGIN, SPOT, rise, roadDist, brookAt } from './land.js';

const CELL = 110, FAR = 760;
function join(list) {
  let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const out = new THREE.BufferGeometry(), I = new Uint16Array(ni), P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), A = new Float32Array(nv).fill(1); let v = 0, i = 0;
  for (const g of list) { const c = g.attributes.position.count; P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); if (g.attributes.aIn) A.set(g.attributes.aIn.array, v); if (g.index) for (let k = 0; k < g.index.count; k++) I[i++] = g.index.getX(k) + v; else for (let k = 0; k < c; k++) I[i++] = k + v; v += c; g.dispose(); }
  out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('aIn', new THREE.BufferAttribute(A, 1)); out.setIndex(new THREE.BufferAttribute(I, 1)); out.computeBoundingSphere(); return out;
}
/** A cushion of leaves; point > 0 draws its top up to a tip. */
function cushion(x, y, z, r, h, detail, seed, point = 0) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, n = g.attributes.normal, inn = new Float32Array(p.count), v = new THREE.Vector3(); g.deleteAttribute('uv');
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const l = 1 + 0.11 * Math.sin(v.x * 5 + seed) * Math.cos(v.z * 4.3 + seed * 2), low = v.y < 0, w = l * (low ? 1 : 1 - point * v.y * 0.75); p.setXYZ(i, x + v.x * r * w, y + v.y * h * (low ? 0.4 : 1 + point * v.y * 0.6), z + v.z * r * w); v.y = v.y * 1.3 + 0.25; v.normalize(); n.setXYZ(i, v.x, v.y, v.z); inn[i] = low ? 0.42 : 1; }
  g.setAttribute('aIn', new THREE.BufferAttribute(inn, 1)); return g;
}
const seg = [8, 5, 3], det = [2, 1, 0];
/** Hill tree: a straight mast with four hoods of needles, each smaller and more pointed than the one below. */
function hood(l, k) { const hoods = [[0.2, 4.0, 2.7, 2.2, 0.2], [-0.25, 6.2, 2.25, 2.1, 0.4], [0.2, 8.3, 1.7, 2.0, 0.6], [0, 10.2, 1.05, 2.0, 0.9]].slice(l === 2 ? 1 : 0); return { bark: limb(l === 2 ? [[0, -0.6, 0, 0.4], [0, 8, 0, 0.16]] : [[0.1, -0.6, 0, 0.62], [0, 0.8, 0, 0.36], [0, 5, 0, 0.26], [0, 10, 0, 0.1]], seg[l]), leaf: join(hoods.map(([x, y, r, h, pt], i) => cushion(x * (k ? -1.6 : 1), y + (k ? 0.5 : 0), x * 0.7, r * (l === 2 && !i ? 1.18 : 1), h, Math.min(1, det[l]), i * 2 + k, pt))) }; }
/** Slope tree: a short trunk that forks three ways under round clouds. */
function cloud(l, k) { const C = k ? [[-1.5, 4.8, 0.4, 2.2, 1.5], [1.6, 5.5, -0.5, 2.1, 1.5], [0, 7.0, 0.4, 1.8, 1.4]] : [[1.7, 4.6, 0.6, 2.0, 1.4], [-1.5, 5.6, -0.6, 2.4, 1.6], [0.5, 6.6, 0.3, 1.9, 1.5], [0.2, 4.9, 1.7, 1.6, 1.1]], t = [limb([[0, -0.4, 0, 0.5], [0.08, 0.8, 0, 0.32], [0, 2.8, 0, 0.26]], seg[l])]; if (l < 2) for (const [x, y, z] of C) t.push(limb([[0, 2.6, 0, 0.22], [x * 0.55, 3.2 + (y - 3) * 0.4, z * 0.6, 0.14], [x * 0.9, y - 0.2, z * 0.9, 0.06]], Math.max(4, seg[l] - 2))); return { bark: join(t), leaf: join(C.slice(0, l === 2 ? 3 : 4).map((c, i) => cushion(...c, det[l], i * 2.1 + k))) }; }
/** Giant of the grove: a red mast 40 m high on spread roots; its crown starts where other trees end. */
function giant(l, k) { const t = [limb([[0, -1, 0, 2.7], [0, 1.4, 0, 1.75], [0.2, 9, 0, 1.3], [k ? -0.5 : 0.4, 24, 0.2, 0.95], [0, 38, 0, 0.35]], [12, 8, 5][l])], C = []; if (l < 2) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + k; t.push(limb([[Math.sin(a) * 4, -0.9, Math.cos(a) * 4, 0.35], [Math.sin(a) * 2.3, 0.4, Math.cos(a) * 2.3, 0.6], [Math.sin(a) * 1.1, 3.2, Math.cos(a) * 1.1, 0.5]], 5)); }
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + k, y = 18 + i * 2.7, r = 4.6 - i * 0.3, d = 3.5 - i * 0.33; C.push(cushion(Math.sin(a) * d, y, Math.cos(a) * d, r, r * 0.5, Math.max(0, det[l] - (i % 2 && l === 0 ? 1 : 0)), i + k)); if (l < 2) t.push(limb([[0.1, y - 1.6, 0.1, 0.4], [Math.sin(a) * d * 0.6, y - 0.6, Math.cos(a) * d * 0.6, 0.22], [Math.sin(a) * d, y - 0.2, Math.cos(a) * d, 0.08]], 5)); } return { bark: join(t), leaf: join(C) }; }
/** A round bush, some with blossom. */
const bush = (l, k) => ({ leaf: join([[0, 0.35, 0, 0.9, 0.75], [0.8, 0.25, 0.3, 0.62, 0.55], [-0.5, 0.2, 0.6, 0.55, 0.45]].slice(0, l === 2 ? 1 : 3).map((c, i) => cushion(...c, l ? 0 : 1, i + k))) });
/** make, far, [detail steps], trunk radius, leaf colour */
const KIND = { hood0: [hood, 0, FAR, [45, 120], 0.42, 'leaf'], hood1: [hood, 1, FAR, [45, 120], 0.42, 'leaf2'], cloud0: [cloud, 0, FAR, [45, 120], 0.36, 'leaf2'], cloud1: [cloud, 1, FAR, [45, 120], 0.36, 'leaf'], giant0: [giant, 0, 900, [80, 220], 1.6, 'leaf'], giant1: [giant, 1, 900, [80, 220], 1.6, 'leaf'], bush0: [bush, 0, 150, [30, 80], 0, 'leaf'], bush1: [bush, 1, 150, [30, 80], 0, 'bloom'] };
// open ground: [u, v, radius]; and the view from the lookout, a wedge that widens down the slope
const OPEN = [...HALLS.map(h => [h.id,h.r]), ['q_landing', 34], ['q_library', 44], ['q_glade', 22], ['q_tower', 21], ['q_plaza', 52], ['q_theatre', 47], ['q_stadium', 78], ['q_lookout', 30]].map(([id, r]) => [SPOT[id].u, SPOT[id].v, r]).concat(CLEAR);
const o = { d: 0, h: 0 };
const free = (u, v, big) => { if (roadDist(u, v) < (big ? 5 : 3.4)) return false; if (brookAt(u, v, o).d < 8) return false; if (u > 960 && u < 1236 && Math.abs(v + 30) < 10 + (1236 - u) * 0.34) return false; for (const q of OPEN) if ((u - q[0]) ** 2 + (v - q[1]) ** 2 < q[2] * q[2]) return false; return true; };

let cells = new Map(), sets = null, count = 0, group = null; const last = new Float32Array(6).fill(1e9);
function set(id, u, v, s, add) {
  const y = rise(u, v); if (y < 1.7) return; const K = KIND[id]; if (Math.abs(rise(u + 2, v) - y) > 1.9 || Math.abs(rise(u, v + 2) - y) > 1.9) return;
  const x = ORIGIN.x + u, z = ORIGIN.z + v, key = Math.floor(u / CELL) + ',' + Math.floor(v / CELL); let c = cells.get(key); if (!c) cells.set(key, c = { x: ORIGIN.x + (Math.floor(u / CELL) + 0.5) * CELL, z: ORIGIN.z + (Math.floor(v / CELL) + 0.5) * CELL, y, by: {} });
  (c.by[id] ||= []).push(x, y - 0.05, z, s, hash2(Math.round(u * 7), Math.round(v * 7), 77) * TAU); count++; if (K[4]) add(round(x, z, K[4] * s, -Infinity, y + (id[0] === 'g' ? 40 : 9) * s, 'plant'));
}
export function* plant(add) {
  cells = new Map(); count = 0;
  for (let i = 0; i < 22; i++) for (const s of [-1, 1]) { const u = 84 + i * 19; if (free(u, s * 9, true)) set('cloud' + (i % 2), u, s * 9 + (rnd(i) - 0.5), 1.05 + rnd(i + 50) * 0.2, add); }              // the avenue
  for (let i = 0; i < 90; i++) { const a = i * 2.39996, r = 9 * Math.sqrt(i + 0.6), u = 300 + Math.cos(a) * r * 1.15, v = 40 + Math.sin(a) * r; if (r > 74 || roadDist(u, v) < 6.5 || brookAt(u, v, o).d < 8.5 || rnd(i + 3) < 0.35) continue; set('giant' + (i % 2), u, v, 0.8 + rnd(i) * 0.42, add); }
  yield;
  for (let u = 40; u < 1500; u += 11) {
    for (let v = -470; v < 470; v += 11) {
      const i = Math.round(u / 11), j = Math.round(v / 11), a = u + hash2(i, j, 1) * 11, b = v + hash2(i, j, 2) * 11, n = valueNoise2(a * 0.014, b * 0.014, 31), k = hash2(i, j, 3), hill = Math.min(1, Math.max(0, (a - 900) / 130)), rim = Math.max(0, (Math.abs(b) - 330) / 120), want = 0.05 + 0.3 * Math.max(0, n - 0.52) * 2 + hill * 0.6 + rim * 0.3;
      if (k < want) { if (!free(a, b, true) || Math.hypot(a - 300, b - 40) < 84) continue; set((hash2(i, j, 5) < 0.12 + hill * 0.72 + rim * 0.2 ? 'hood' : 'cloud') + (hash2(i, j, 6) < 0.5 ? 0 : 1), a, b, 0.75 + hash2(i, j, 4) ** 1.5 * 0.75, add); }
      else if (k > 0.8 && valueNoise2(a * 0.03, b * 0.03, 44) > 0.45 && free(a, b, false)) set(k > 0.955 ? 'bush1' : 'bush0', a, b, 0.7 + hash2(i, j, 4) * 0.8, add);
    }
    if ((u - 40) % 55 === 0) yield;
  }
}
/** Buffers for every kind; kinds are made one per call so that no frame does it all. True while there is more. */
const left = [];
export function begin(g) { group = g; sets = {}; left.push(...Object.keys(KIND)); last.fill(1e9); }
export function more() {
  const id = left.shift(); if (!id) return false; let n = 0; for (const c of cells.values()) if (c.by[id]) n += c.by[id].length / 5; if (!n) return left.length > 0;
  const [make, k, far, lod, , leaf] = KIND[id], M = mats(), S = sets[id] = { far, lod, levels: [] };
  for (let l = 0; l < 3; l++) { const attr = new THREE.InstancedBufferAttribute(new Float32Array(n * 16), 16); attr.setUsage(THREE.DynamicDrawUsage); const p = make(l, k), meshes = [[p.bark, M.bark], [p.leaf, M[leaf]]].filter((q) => q[0]).map(([geo, m]) => { const x = new THREE.InstancedMesh(geo, m, 0); x.instanceMatrix = attr; x.count = 0; x.visible = false; x.frustumCulled = false; x.matrixAutoUpdate = false; x.receiveShadow = true; x.castShadow = l === 0; x.raycast = () => {}; x.userData.noOutline = true; group.add(x); return x; }); S.levels.push({ attr, meshes, n: 0 }); }
  last.fill(1e9); return left.length > 0;
}
const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), ball = new THREE.Sphere();
let long = 1;
/** How much further than usual trees are drawn. */
export function reach(k) { if (Math.abs(k - long) > 0.02) { long = k; last.fill(1e9); } }
export function update(cam) {
  if (!sets) return; const e = cam.matrixWorld.elements, now = [e[12], e[13], e[14], e[8] * 40, e[9] * 40, e[10] * 40]; let moved = false; for (let i = 0; i < 6; i++) if (Math.abs(now[i] - last[i]) > 1.2) { moved = true; break; } if (!moved) return; last.set(now);
  fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); for (const id in sets) for (const l of sets[id].levels) l.n = 0;
  for (const c of cells.values()) {
    const d = Math.hypot(c.x - e[12], c.z - e[14]); if (d > 1000 * long) continue; ball.center.set(c.x, c.y + 12, c.z); ball.radius = 118; if (d > 100 && !fr.intersectsSphere(ball)) continue;
    for (const id in c.by) { const S = sets[id]; if (!S) continue; const a = c.by[id], far = S.far * long, f2 = far * far; for (let q = 0; q < a.length; q += 5) { const dx = a[q] - e[12], dz = a[q + 2] - e[14], d2 = dx * dx + dz * dz; if (d2 > f2) continue; const L = S.levels[d2 < S.lod[0] ** 2 ? 0 : d2 < S.lod[1] ** 2 ? 1 : 2], T = L.attr.array, t = L.n++ * 16, k = Math.min(1, (far - Math.sqrt(d2)) / (far * 0.16)), s = a[q + 3] * k, cs = Math.cos(a[q + 4]) * s, sn = Math.sin(a[q + 4]) * s;
      T[t] = cs; T[t + 1] = 0; T[t + 2] = -sn; T[t + 3] = 0; T[t + 4] = 0; T[t + 5] = s; T[t + 6] = 0; T[t + 7] = 0; T[t + 8] = sn; T[t + 9] = 0; T[t + 10] = cs; T[t + 11] = 0; T[t + 12] = a[q]; T[t + 13] = a[q + 1]; T[t + 14] = a[q + 2]; T[t + 15] = 1; } }
  }
  for (const id in sets) for (const L of sets[id].levels) { for (const m of L.meshes) { m.count = L.n; m.visible = L.n > 0; } if (L.n) { L.attr.clearUpdateRanges(); L.attr.addUpdateRange(0, L.n * 16); L.attr.needsUpdate = true; } }
}
export function clear() { if (sets) for (const id in sets) for (const L of sets[id].levels) for (const m of L.meshes) { m.removeFromParent(); m.geometry.dispose(); m.dispose(); } sets = null; cells = new Map(); left.length = 0; }
export const info = () => ({ standing: count, kinds: sets ? Object.keys(sets).length : 0, shown: sets ? Object.values(sets).reduce((a, s) => a + s.levels.reduce((b, l) => b + l.n, 0), 0) : 0 });
