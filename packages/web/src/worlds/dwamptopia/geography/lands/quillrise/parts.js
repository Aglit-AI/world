// =============================================================================
// World: earth/quillrise/parts.js — what everything on Quillrise is made of: pale stone, old copper, warm brass, wood that mends it, leaves
// that hold it, and paper lamps. kit(group) gives the builders; all lengths in metres, y = 0 is the level ground of the place.
// =============================================================================
import * as THREE from 'three';
import { pairMat, addInk } from '../../../../../characters/look/cohesion.js';
import { lin } from '../../../../../characters/look/palette.js';
import { limb } from '../plants.js';

export const TAU = Math.PI * 2;
/** A fixed number 0..1 for n: the same for everybody. */
export const rnd = (n) => { const v = Math.sin(n * 91.17 + 3.1) * 43758.5; return v - Math.floor(v); };
let M = null;
export function mats() {
  if (M) return M;
  const p = (kind, a, b, o) => pairMat(kind, [a, b], o), leaf = (a, b, t, s) => pairMat('foliage', [a, b], { tip: [t, s], vary: true });
  return (M = {
    stone: p('building', '#e9dec8', '#a290a2'), old: p('building', '#cbbfae', '#87799a'), trim: p('building', '#f7ecd4', '#b9a0ac'), slab: p('building', '#d8cbb6', '#94849a'), dark: p('building', '#6a5f7c', '#473d5e'),
    wood: p('prop', '#b17c52', '#6b4757'), pale: p('prop', '#d3a878', '#86606a'), brass: p('prop', '#e9b655', '#9a654b'), copper: p('building', '#6dbda2', '#3f7088'), cloth: p('prop', '#e2795a', '#97485f', { side: THREE.DoubleSide }), cream: p('prop', '#fbf0d8', '#bfa3ab', { side: THREE.DoubleSide }),
    bark: p('prop', '#96664f', '#573f4c'), leaf: leaf('#5aa062', '#2b625e', '#a8d67a', '#4f8d69'), leaf2: leaf('#7cb356', '#3d7358', '#cfe27c', '#6d9c62'), bloom: leaf('#ffb35c', '#c06a55', '#ffe0a0', '#d88a62'), water: p('prop', '#7fd4e6', '#4c93bd'),
    lamp: pairMat('prop', ['#ffe0a0', '#c98f72'], { emissive: [0.0021, 0.0013, 0.0007] }),
  });
}
const WARM = lin('#ffd488');
/** night: 0 by day .. 1. */
export function light(night) { if (M) { const k = 0.1 + 1.5 * night; M.lamp.userData.look.u.uEmis.value.set(WARM[0] * k, WARM[1] * k, WARM[2] * k); } }

const DROP = [[0.02, -0.5], [0.22, -0.47], [0.37, -0.3], [0.41, -0.1], [0.34, 0.14], [0.2, 0.34], [0.09, 0.47], [0.02, 0.5]];
export function kit(g) {
  const m = mats();
  const add = (geo, k, x, y, z, ink = true) => { geo.deleteAttribute('uv'); const n = new THREE.Mesh(geo, m[k]); n.position.set(x, y, z); n.castShadow = n.receiveShadow = true; if (!ink) n.userData.lkNoInk = true; g.add(n); if (ink) n.userData.inked = true; return n; };
  const box = (k, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0, ink = true) => { const n = add(new THREE.BoxGeometry(w, h, d), k, x, y, z, ink); n.rotation.set(rx, ry, rz, 'YXZ'); return n; };
  const rod = (k, rt, rb, h, x, y, z, seg = 9, rx = 0, rz = 0) => { const n = add(new THREE.CylinderGeometry(rt, rb, h, seg), k, x, y, z); n.rotation.set(rx, 0, rz); return n; };
  const turned = (k, pts, seg, x, y, z) => add(new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(...q)), seg), k, x, y, z);
  const bough = (k, pts, seg = 7) => add(limb(pts, seg), k, 0, 0, 0);
  const ring = (k, r, t, x, y, z, ry = 0, rx = 0, arc = TAU) => { const n = add(new THREE.TorusGeometry(r, t, 6, Math.max(8, Math.round(r * 9 * arc / TAU)), arc), k, x, y, z); n.rotation.set(rx, ry, 0, 'YXZ'); return n; };
  /** A soft cushion of leaves. */
  const leaves = (x, y, z, rx, ry = rx * 0.7, k = 'leaf', seed = x * 3 + z * 5 + y) => {
    const geo = new THREE.IcosahedronGeometry(1, rx > 1.6 ? 2 : 1), p = geo.attributes.position, n = geo.attributes.normal, inn = new Float32Array(p.count), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const l = 1 + 0.12 * Math.sin(v.x * 5 + seed) * Math.cos(v.z * 4.3 + seed * 2), low = v.y < 0; p.setXYZ(i, v.x * rx * l, v.y * ry * (low ? 0.6 : 1) * l, v.z * rx * l); v.y = v.y * 1.3 + 0.25; v.normalize(); n.setXYZ(i, v.x, v.y, v.z); inn[i] = low ? 0.45 : 1; }
    geo.setAttribute('aIn', new THREE.BufferAttribute(inn, 1)); return add(geo, k, x, y, z, false);
  };
  /** Our lamp: a drop of paper with a little brass hat. */
  const lamp = (x, y, z, s = 0.6) => { const n = add(new THREE.LatheGeometry(DROP.map((q) => new THREE.Vector2(...q)), 9), 'lamp', x, y, z, false); n.scale.setScalar(s); n.castShadow = false; rod('brass', 0.03 * s, 0.24 * s, 0.17 * s, x, y + 0.5 * s, z, 7); rod('brass', 0.26 * s, 0.2 * s, 0.08 * s, x, y - 0.5 * s, z, 7); };
  /** A lamp on a bent wooden arm. */
  const post = (x, z, a = 0, h = 3.1, y = 0) => { const s = Math.sin(a), c = Math.cos(a); bough('wood', [[x, y - 0.4, z, 0.16], [x, y + h * 0.5, z, 0.1], [x + s * 0.12, y + h * 0.86, z + c * 0.12, 0.085], [x + s * 0.55, y + h, z + c * 0.55, 0.06], [x + s * 0.95, y + h - 0.12, z + c * 0.95, 0.04]], 6); rod('old', 0.26, 0.34, 0.4, x, y + 0.12, z, 7); lamp(x + s * 0.95, y + h - 0.55, z + c * 0.95, 0.6); };
  /** A long leaf of metal that stands at radius r0 round (x, z), rises h and leans over to radius r1. */
  const petal = (k, a, r0, r1, h, w, belly, x, y, z) => {
    const T = 9, S = 4, p = [], id = []; for (const side of [0, 1]) for (let i = 0; i <= T; i++) for (let j = -S; j <= S; j++) { const t = i / T, u = j / S, half = w * Math.pow(Math.sin(Math.PI * (0.22 + 0.78 * t)), 0.8) * (1 - t * 0.1), r = r0 + (r1 - r0) * t * t + belly * Math.sin(Math.PI * t) - Math.abs(u) ** 2 * half * 0.28 - side * 0.16, y1 = h * t; p.push(Math.sin(a) * r + Math.cos(a) * u * half, y1, Math.cos(a) * r - Math.sin(a) * u * half); }
    const n = S * 2 + 1; for (const side of [0, 1]) for (let i = 0; i < T; i++) for (let j = 0; j < S * 2; j++) { const q = side * (T + 1) * n + i * n + j; if (side) id.push(q, q + n, q + 1, q + 1, q + n, q + n + 1); else id.push(q, q + 1, q + n, q + 1, q + n + 1, q + n); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(id); geo.computeVertexNormals(); return add(geo, k, x, y, z);
  };
  /** Ivy up a wall: from (x, z) along (dx, dz), w wide and h high, thinner towards the top; nx, nz points out of the wall. */
  const ivy = (x, z, dx, dz, w, h, nx, nz, seed = 1, y0 = 0) => { const n = Math.round(w * h * 0.42); for (let i = 0; i < n; i++) { const t = Math.pow(rnd(seed + i * 1.7), 1.5), s = (rnd(seed * 2 + i * 2.3) - 0.5) * w * (1 - t * 0.65), r = 0.55 + rnd(seed + i * 4.1) * 0.65; const q = leaves(x + dx * s + nx * 0.12, y0 + t * h, z + dz * s + nz * 0.12, r, r * 0.9, rnd(i + seed * 5) > 0.72 ? 'leaf2' : 'leaf'); q.scale.set(1 - Math.abs(nx) * 0.62, 1, 1 - Math.abs(nz) * 0.62); } };
  return { add, box, rod, turned, bough, ring, leaves, lamp, post, petal, ivy };
}
/** Lines round every solid part of a finished place; call before merging. */
export function ink(g) { const list = []; g.traverse((n) => { if (n.isMesh && n.userData.inked) list.push(n); }); for (const n of list) addInk(n, 'building'); }
