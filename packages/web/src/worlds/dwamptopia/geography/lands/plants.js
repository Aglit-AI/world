// =============================================================================
// World: earth/plants.js — what grows and stands on the wide lands.
//   models   our own, built in code (amberbough, umbrella leaf, candle caps, six-sided stone), and the CC0 kit's in the colours of the land
//   seeds    where each thing stands: worked out per chunk from fixed numbers, the same for everybody, forgotten with the chunk
//   Crowd    draws them: one buffer per model and detail step, filled again when the view moves
// =============================================================================
import * as THREE from 'three';
import { unifyModel, pairMat, addInk, ShadowInstances } from '../../../../characters/look/cohesion.js';
import { lin, mix3 } from '../../../../characters/look/palette.js';
import { model, info, KITDATA } from '../../../../rendering/environment/kit.js';
import { heightAt, slopeAt, hash2, valueNoise2 } from '../../../../core.js';
import { CHUNK, chunkAt, hexSteps, pathDist, isOpen } from './shape.js';
import { PADS, LAND_IDS } from './lands.js';
import { LOOKS } from './looks.js';

const TAU = Math.PI * 2;
// ---- building blocks ---------------------------------------------------------------------------------------------------------
function join(list) {
  let nv = 0, ni = 0; const names = new Set(); for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; for (const k in g.attributes) if (k !== 'uv') names.add(k); }
  const out = new THREE.BufferGeometry(), I = new Uint32Array(ni);
  for (const k of names) { const s = list.find((g) => g.attributes[k]).attributes[k].itemSize, a = new Float32Array(nv * s); let o = 0; for (const g of list) { if (g.attributes[k]) a.set(g.attributes[k].array, o * s); o += g.attributes.position.count; } out.setAttribute(k, new THREE.BufferAttribute(a, s)); }
  let v = 0, i = 0; for (const g of list) { const c = g.attributes.position.count; if (g.index) for (let k = 0; k < g.index.count; k++) I[i++] = g.index.getX(k) + v; else for (let k = 0; k < c; k++) I[i++] = k + v; v += c; }
  out.setIndex(new THREE.BufferAttribute(I, 1)); out.computeBoundingSphere(); return out;
}
/** A bent limb through points [x, y, z, radius]. */
export function limb(pts, seg = 7) {
  const p = [], n = [], id = [], a = new THREE.Vector3(), t = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3();
  pts.forEach((q, k) => { const b = pts[Math.max(0, k - 1)], c = pts[Math.min(pts.length - 1, k + 1)]; t.set(c[0] - b[0], c[1] - b[1], c[2] - b[2]).normalize(); u.set(0, 0, 1).cross(t); if (u.lengthSq() < 0.01) u.set(1, 0, 0); u.normalize(); v.crossVectors(t, u);
    for (let i = 0; i < seg; i++) { const w = i / seg * TAU; a.copy(u).multiplyScalar(Math.cos(w)).addScaledVector(v, Math.sin(w)); p.push(q[0] + a.x * q[3], q[1] + a.y * q[3], q[2] + a.z * q[3]); n.push(a.x, a.y, a.z); } });
  for (let k = 0; k < pts.length - 1; k++) for (let i = 0; i < seg; i++) { const o = k * seg + i, r = k * seg + (i + 1) % seg; id.push(o, r, o + seg, r, r + seg, o + seg); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(id); return g;
}
/** A soft flat-bottomed cushion of leaves. */
function cushion(x, y, z, rx, ry, detail, seed) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, n = g.attributes.normal, inn = new Float32Array(p.count), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const l = 1 + 0.10 * Math.sin(v.x * 5 + seed) * Math.cos(v.z * 4.3 + seed * 2) + 0.05 * Math.sin(v.x * 11 + v.z * 9 + seed), low = v.y < 0; p.setXYZ(i, x + v.x * rx * l, y + v.y * ry * (low ? 0.38 : 1) * l, z + v.z * rx * l); v.y = v.y * 1.3 + 0.25; v.normalize(); n.setXYZ(i, v.x, v.y, v.z); inn[i] = low ? 0.42 : 1; }
  g.deleteAttribute('uv'); g.setAttribute('aIn', new THREE.BufferAttribute(inn, 1)); return g;
}
/** Amberbough: a leaning trunk that forks into flat clouds of leaves, tier over tier. */
function amberbough(kind, lod) {
  const seg = [8, 6, 4][lod], d = [2, 1, 1][lod], K = kind ? [[-1.9, 5.6, 0.5, 2.7, 1.05], [1.7, 6.9, -0.4, 2.3, 0.95], [0.2, 8.1, 0.7, 1.7, 0.8]] : [[2.2, 5.1, 0.3, 2.5, 1.0], [-1.2, 6.5, -0.9, 3.0, 1.1], [0.4, 5.9, 1.9, 1.8, 0.75]];
  const trunk = [limb([[0, -0.4, 0, 0.46], [0.10, 0.7, 0, 0.30], [kind ? -0.3 : 0.35, 2.4, 0.1, 0.23], [0, 3.8, 0.1, 0.20]], seg)]; for (const [x, y, z] of K) trunk.push(limb([[0, 3.6, 0.1, 0.17], [x * 0.55, 3.6 + (y - 3.6) * 0.62, z * 0.6, 0.11], [x * 0.9, y - 0.1, z * 0.9, 0.05]], Math.max(4, seg - 2)));
  return { bark: join(trunk), leaf: join(K.map((c, i) => cushion(...c, d, i * 2.1 + kind))) };
}
/** Umbrella leaf: one stalk, one enormous leaf, dished to hold the rain. */
function umbrella(kind, lod) {
  const R = [16, 11, 8][lod], S = [26, 16, 10][lod], h = 7.2, tilt = kind ? 0.24 : -0.16, rad = kind ? 3.6 : 3.1, p = [], n = [], inn = [], id = [], hh = [];
  const at = (r, w) => { const notch = Math.pow(Math.max(0, Math.cos(w)), 26), e = r * rad * (1 + 0.10 * Math.cos(w * 7) * r) * (1 - notch * 0.72 * r), rib = Math.pow(Math.abs(Math.cos(w * 5.5)), 10) * 0.10 * r, y = 0.55 * r * r - 1.05 * Math.pow(r, 5) + rib * (1 - r); return [Math.cos(w) * e, h + y + Math.cos(w) * e * tilt, Math.sin(w) * e]; };
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (const side of [1, -1]) { const o = p.length / 3; for (let i = 0; i <= R; i++) for (let j = 0; j <= S; j++) { const r = i / R, w = j / S * TAU, q = at(Math.max(r, 0.01), w), q1 = at(Math.max(r, 0.01) + 0.02, w), q2 = at(Math.max(r, 0.01), w + 0.03); a.set(...q1).sub(c.set(...q)); b.set(...q2).sub(c); a.cross(b).normalize(); if (a.y < 0) a.negate(); p.push(q[0], q[1] - (side < 0 ? 0.05 : 0), q[2]); n.push(a.x * side, a.y * side * (side < 0 ? 0.6 : 1), a.z * side); const vein = Math.pow(Math.abs(Math.cos(w * 5.5)), 24); inn.push(side < 0 ? 0.38 : 0.62 + 0.38 * Math.max(vein, r > 0.93 ? 1 : 0)); hh.push(1); }
    for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const q = o + i * (S + 1) + j, s = q + S + 1; if (side > 0) id.push(q, q + 1, s, q + 1, s + 1, s); else id.push(q, s, q + 1, q + 1, s, s + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('aIn', new THREE.Float32BufferAttribute(inn, 1)); g.setIndex(id);
  return { bark: limb([[kind ? 0.9 : -0.7, -0.4, 0.2, 0.34], [kind ? 0.55 : -0.5, 1.2, 0.15, 0.21], [kind ? -0.15 : 0.2, 4.2, 0, 0.16], [0, h + 0.05, 0, 0.20]], [8, 6, 4][lod]), leaf: g };
}
/** Six-sided stone, 1 high, 1 across the flats. */
function column() { const g = new THREE.CylinderGeometry(0.56, 0.58, 1, 6, 1).toNonIndexed(); g.translate(0, 0.5, 0); g.deleteAttribute('uv'); g.computeVertexNormals(); return g; }
/** Candle caps: a clump of waxy stalks, each with a small flame-shaped bud that glows at night. */
function candles(part) {
  const list = []; [[0, 0, 0.62, 0.11], [0.24, 0.1, 0.42, 0.085], [-0.2, 0.16, 0.34, 0.075], [0.04, -0.24, 0.27, 0.07], [-0.17, -0.14, 0.48, 0.08]].forEach(([x, z, h, r]) => { if (part) { const g = new THREE.SphereGeometry(1, 7, 6); g.scale(r * 0.62, r * 1.35, r * 0.62); g.translate(x, h + r * 1.15, z); list.push(g); } else list.push(limb([[x, -0.1, z, r * 1.35], [x, h * 0.25, z, r], [x, h * 0.86, z, r * 1.06], [x, h * 0.93, z, r * 1.5], [x, h, z, r * 1.25], [x, h + 0.02, z, 0.01]], 7)); }); return join(list);
}

// ---- kinds -------------------------------------------------------------------------------------------------------------------
/** far: gone at this distance; lod: detail steps; r: how much way it blocks; occ: contact shade [radius, strength]; parts(lod) -> [[geometry, material, shadow?]…] */
// Polar growths share two instanced parts per species. Their light comes from
// the existing night tint, so a whole field needs no extra light sources.
function polarGrowth(L, ice, small) {
  const stalks = [], tips = [];
  const count = small ? 3 : 5;
  for (let i = 0; i < count; i++) {
    const a = i * 2.4, x = Math.cos(a), z = Math.sin(a);
    const spread = !i ? 0 : small ? 0.3 : 1.15, h = (small ? 0.74 : 5.1) * (i ? 0.45 + 0.12 * i : 1);
    const r = small ? 0.065 : 0.38, u = x * spread, v = z * spread;
    stalks.push(limb([[0,-r,0,r], [u * 0.38,h * 0.48,v * 0.38,r * 0.86],
      [u,h,v,r * 0.48]], 5));
    const tip = ice ? new THREE.OctahedronGeometry(1) : new THREE.IcosahedronGeometry(1);
    const w = small ? 0.14 : 0.37;
    tips.push(tip.scale(w, w * (ice ? 2.8 : 1.3), w).translate(u, h, v));
  }
  const core = pairMat('prop', L.tip, { emissive: [0.04, 0.04, 0.04] });
  glow.push([core.userData.look.u.uEmis.value, lin(L.tip[0])]);
  const parts = [[join(stalks), pairMat('rock', L.stone, { tip: L.stoneTop, vary: true }), !small], [join(tips), core, false]];
  return { steps: 1, far: small ? 115 : 430, lod: [115, 430], r: small ? 0 : 0.42, occ: small ? null : [1.8, 0.5], parts: () => parts };
}

let KINDS = null;
export const glow = [];
function kinds(ground) {
  if (KINDS) return KINDS; KINDS = {};
  const H = LOOKS.honeystone, R = LOOKS.rainmantle, bark = (L) => pairMat('bark', L.bark, { ground }), leaf = (L, alt) => pairMat('foliage', alt || L.leaf, { tip: L.leafTip, vary: true });
  const own = (make, L, n) => ({ steps: 3, parts: (l) => { const g = make(n, l); return [[g.bark, bark(L), true], [g.leaf, leaf(L), true]]; } });
  KINDS.amber0 = { ...own(amberbough, H, 0), far: 560, lod: [34, 130], r: 0.42, occ: [3.4, 0.42] };
  KINDS.amber1 = { ...own(amberbough, H, 1), far: 560, lod: [34, 130], r: 0.42, occ: [3.2, 0.42] };
  KINDS.leaf0 = { ...own(umbrella, R, 0), far: 560, lod: [30, 110], r: 0.34, occ: [3.0, 0.5] };
  KINDS.leaf1 = { ...own(umbrella, R, 1), far: 560, lod: [30, 110], r: 0.34, occ: [3.3, 0.5] };
  for (const id of ['northhem', 'southhem']) {
    KINDS[id + 'Spire'] = polarGrowth(LOOKS[id], id === 'northhem', false);
    KINDS[id + 'Bud'] = polarGrowth(LOOKS[id], id === 'northhem', true);
  }
  const col = column();
  KINDS.column = { steps: 1, far: 480, lod: [480, 480], r: 0, occ: null, ink: true, parts: () => [[col, pairMat('rock', H.stone, { tip: H.stoneTop, vary: true }), true]] };
  const wax = pairMat('prop', ['#fff1cf', '#cfa78e']), bud = pairMat('prop', ['#ffc05a', '#e0784a'], { emissive: [0.0201, 0.0101, 0.0041] }); glow.push([bud.userData.look.u.uEmis.value, lin('#ff9c3a')]);
  KINDS.candle = { steps: 1, far: 90, lod: [90, 90], occ: null, parts: () => [[candles(0), wax, false], [candles(1), bud, false]] };
  if (KITDATA.ready) {
    // kit shapes in the colours of the land: same recipe, other pair
    const kit = (key, kind, L, pair, tip, o = {}) => { let reuse = null; return { steps: Math.min(info(key).lods.length, o.steps || 3), size: 1, parts: (l) => { const root = unifyModel(model(key, l), { kind, region: 'meadow', ink: false, ground, reuse, alt: false, accent: 0 }); reuse ||= root.userData.clumps || null;
      const out = root.children.filter((c) => c.isMesh).map((c) => { const r = c.material.userData.recipe; let m = c.material; if (r) { const p = r.kind === 'bark' ? L.bark : r.slot === 'accent' ? o.accent || L.bloom[0] : r.kind === 'rock' ? L.stone : pair; m = pairMat(r.kind, p, { ...r.opts, tip: r.kind === 'rock' ? L.stoneTop : r.slot === 'accent' ? undefined : r.kind === 'foliage' ? tip : undefined }); } return [c.geometry, m, r && r.kind !== 'foliage']; });
      if (reuse && kind === 'tree') out.push([heart(reuse, l), pairMat('foliage', [mix3(lin(pair[0]), lin(pair[1]), 0.3), lin(pair[1])], { vary: true }), true]); return out; } }; };
    KINDS.twist0 = { ...kit('tree_twisted_a', 'tree', R, ['#38a07a', '#1a5a62'], R.leafTip), far: 600, lod: [40, 130], r: 0.9, occ: [5, 0.5] };
    KINDS.twist1 = { ...kit('tree_twisted_b', 'tree', R, R.leaf, R.leafTip), far: 600, lod: [40, 130], r: 0.7, occ: [4, 0.5] };
    KINDS.hbush = { ...kit('bush', 'bush', H, H.bush, ['#ecd26a', '#a88a4a']), far: 170, lod: [24, 170], occ: [1.1, 0.5] };
    KINDS.rbush = { ...kit('bush', 'bush', R, R.bush, R.leafTip), far: 170, lod: [24, 170], occ: [1.1, 0.5] };
    KINDS.hgrass = { ...kit('grass_tall', 'grass', H, ['#f3cd6c', '#b07f58'], ['#ffeeb0', '#d0a070'], { steps: 1 }), far: 95, lod: [95, 95] };
    KINDS.hflower = { ...kit('flower_a_group', 'flower', H, H.bush, null, { accent: H.bloom[0], steps: 2 }), far: 85, lod: [14, 85] };
    KINDS.hflower2 = { ...kit('flower_b_group', 'flower', H, H.bush, null, { accent: H.bloom[2], steps: 2 }), far: 85, lod: [14, 85] };
    KINDS.rflower = { ...kit('flower_b_group', 'flower', R, R.bush, null, { accent: R.bloom[0], steps: 2 }), far: 85, lod: [14, 85] };
    KINDS.rflower2 = { ...kit('flower_a_group', 'flower', R, R.bush, null, { accent: R.bloom[2], steps: 2 }), far: 85, lod: [14, 85] };
    KINDS.fern = { ...kit('fern', 'plant', R, ['#45b884', '#1f6a68'], R.leafTip, { steps: 1 }), far: 95, lod: [95, 95] };
    KINDS.broad = { ...kit('plant_broad', 'plant', R, ['#3aa98a', '#1a5e68'], ['#a6e6a0', '#4a9a80'], { steps: 1 }), far: 110, lod: [110, 110] };
    KINDS.hrock = { ...kit('rock_a', 'rock', H, H.stone, H.stoneTop), far: 300, lod: [36, 300], r: 0.9, occ: [1.6, 0.6] };
    KINDS.rrock = { ...kit('rock_b', 'rock', R, R.stone, R.stoneTop), far: 300, lod: [36, 300], r: 0.9, occ: [1.6, 0.6] };
  }
  return KINDS;
}
const ICO = [new THREE.IcosahedronGeometry(1, 1), new THREE.IcosahedronGeometry(1, 0)];
/** A solid heart inside a crown of leaf cards, so foliage reads as a full mass. */
function heart(C, lod) { return join(C.centers.map((c, j) => { const [rx, ry] = C.extents[j], g = ICO[lod ? 1 : 0].clone(), n = g.attributes.normal; g.deleteAttribute('uv'); g.scale(rx * 0.86, ry * 0.86, rx * 0.86); g.translate(c.x, c.y, c.z); for (let i = 0; i < n.count; i++) { const y = n.getY(i) + 0.2; n.setY(i, y); } g.setAttribute('aIn', new THREE.BufferAttribute(new Float32Array(n.count).fill(0.55), 1)); return g; })); }

// ---- where things stand ------------------------------------------------------------------------------------------------------
// [kind, per hectare, noise size, noise cut 0..1, scale, spread of scale, highest slope]
const GROW = {
  windlea: [['amber1', 4, 0.015, 0.54, 0.78, 0.65, 0.45], ['hgrass', 94, 0.033, 0.42, 0.46, 0.5, 0.55],
    ['hflower2', 58, 0.035, 0.54, 0.38, 0.22, 0.5], ['hrock', 5, 0.018, 0.48, 0.52, 0.93, 0.7]],
  cloverholm: [['leaf0', 12, 0.014, 0.52, 0.72, 0.64, 0.5], ['rbush', 22, 0.026, 0.5, 0.64, 0.5, 0.55],
    ['rflower', 85, 0.039, 0.49, 0.4, 0.26, 0.5], ['rrock', 9, 0.017, 0.52, 0.6, 1.1, 0.78]],
  farsteps: [['leaf1', 9, 0.017, 0.42, 0.67, 0.78, 0.48], ['fern', 78, 0.037, 0.45, 0.56, 0.38, 0.57],
    ['broad', 58, 0.03, 0.53, 0.38, 0.43, 0.55], ['rrock', 5, 0.02, 0.45, 0.53, 0.98, 0.78]],
  rustwater: [['amber0', 5, 0.014, 0.47, 0.8, 0.5, 0.48], ['hbush', 19, 0.03, 0.48, 0.61, 0.54, 0.51],
    ['candle', 31, 0.04, 0.53, 0.95, 0.83, 0.49], ['hrock', 11, 0.018, 0.43, 0.68, 1.21, 0.8]],
  honeystone: [['amber0', 7, 0.012, 0.50, 0.95, 0.5, 0.4], ['amber1', 6, 0.012, 0.47, 0.95, 0.5, 0.4], ['hbush', 16, 0.03, 0.5, 0.6, 0.5, 0.5], ['hrock', 5, 0.02, 0.45, 0.5, 1.1, 0.7], ['hgrass', 210, 0.035, 0.50, 0.45, 0.35, 0.5], ['hflower', 90, 0.03, 0.60, 0.34, 0.2, 0.5], ['hflower2', 50, 0.027, 0.63, 0.30, 0.2, 0.5], ['candle', 26, 0.04, 0.58, 0.9, 0.8, 0.5]],
  rainmantle: [['leaf0', 17, 0.014, 0.42, 0.7, 0.75, 0.55], ['leaf1', 15, 0.014, 0.46, 0.7, 0.8, 0.55], ['twist0', 1.6, 0.01, 0.45, 0.62, 0.3, 0.4], ['twist1', 4, 0.012, 0.45, 0.55, 0.3, 0.45], ['leaf0', 60, 0.03, 0.55, 0.16, 0.18, 0.6], ['rbush', 26, 0.03, 0.46, 0.7, 0.6, 0.6], ['rrock', 5, 0.02, 0.5, 0.5, 1.2, 0.7], ['fern', 150, 0.04, 0.45, 0.55, 0.4, 0.6], ['broad', 110, 0.045, 0.50, 0.34, 0.3, 0.6], ['rflower', 80, 0.03, 0.58, 0.32, 0.2, 0.5], ['rflower2', 60, 0.028, 0.62, 0.36, 0.2, 0.5]],
};
for (const id of ['northhem', 'southhem']) {
  GROW[id] = [[id + 'Spire', 11, 0.016, 0.43, 0.73, 1.15, 0.64], [id + 'Bud', 75, 0.042, 0.53, 0.5, 0.73, 0.61]];
}
const seeds = new Map(); let blocks = [];
/** Places that keep clear: level ground of settlements and landmarks, and what towns.js adds: [x, z, r]. */
export function keepClear(list) { blocks = list; }
/** { kind: Float32Array [x, y, z, scale, yaw]* } of one chunk. */
function seed(i, j) {
  const k = i + ',' + j; let s = seeds.get(k); if (s) return s; s = {}; seeds.set(k, s); const c = chunkAt(i, j); if (c.max < 0.8) return s;
  const count = {}; let most = -1; for (const l of c.land) if (l >= 0) { count[l] = (count[l] || 0) + 1; if (most < 0 || count[l] > count[most]) most = l; } if (most < 0) return s;
  const land = LAND_IDS[most], G = GROW[land]; if (!G) return s; const out = {}, near = PADS.filter((p) => p.x > (i - 1) * CHUNK && p.x < (i + 2) * CHUNK && p.z > (j - 1) * CHUNK && p.z < (j + 2) * CHUNK).map((p) => [p.x, p.z, p.r + 3]).concat(blocks);
  G.forEach(([kind, dens, fq, cut, size, more, steep], g) => {
    const step = Math.sqrt(10000 / dens), n = Math.ceil(CHUNK / step), big = dens < 20 && size > 0.4, a = out[kind] ||= [];
    for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) {
      const ix = i * n + u, iz = j * n + v, x = i * CHUNK + (u + hash2(ix, iz, 900 + g)) * step, z = j * CHUNK + (v + hash2(ix, iz, 930 + g)) * step; if (x >= (i + 1) * CHUNK || z >= (j + 1) * CHUNK || valueNoise2(x * fq + g * 13, z * fq - g * 7, 940) * 0.8 + hash2(ix, iz, 950 + g) * 0.2 < cut) continue;
      const y = heightAt(x, z); if (y < (big ? 1.7 : 1.3) || slopeAt(x, z) > steep || !isOpen(x, z)) continue; if (pathDist(x, z) < (big ? 4.2 : 2.6)) continue; if (near.some((q) => (x - q[0]) ** 2 + (z - q[1]) ** 2 < q[2] * q[2])) continue;
      a.push(x, y - 0.03, z, size + more * hash2(ix, iz, 960 + g) ** 1.6, hash2(ix, iz, 970 + g) * TAU);
    }
  });
  if (land === 'honeystone') { const a = out.column = []; for (const q of hexSteps(i, j)) { if (near.some((p) => (q.x - p[0]) ** 2 + (q.z - p[1]) ** 2 < p[2] * p[2])) continue; a.push(q.x, q.y, q.z, q.r, q.h); } }
  for (const id in out) if (out[id].length) s[id] = new Float32Array(out[id]);
  return s;
}
export const forget = (keep) => { for (const k of seeds.keys()) if (!keep.has(k)) seeds.delete(k); };
/** Given to window.follow(): seeds chunks ahead of time, then says where contact shade falls. */
export const extras = {
  more: () => ({ shade: [], clear: [] }),
  prepare(i, j) { seed(i, j); },
  spots(ci, cj, n) {
    const o = extras.more(), K = KINDS || {}; for (let j = cj; j < cj + n; j++) for (let i = ci; i < ci + n; i++) { const s = seed(i, j); for (const id in s) { const k = K[id]; if (!k || !k.occ) continue; const a = s[id]; for (let q = 0; q < a.length; q += 5) if (a[q + 3] > 0.3 || k.r) { o.shade.push([a[q], a[q + 2], k.occ[0] * a[q + 3], k.occ[1]]); if (k.r) o.shade.push([a[q], a[q + 2], k.r * a[q + 3] * 2.6, 0.6]); } } }
    return o;
  },
};

// ---- drawing -----------------------------------------------------------------------------------------------------------------
export function createCrowd(ground) {
  const K = kinds(ground), group = new THREE.Group(), sets = new Map(), planes = new Float32Array(20), fr = new THREE.Frustum(), pm = new THREE.Matrix4(), last = new Float32Array(9).fill(1e9); group.name = 'earth-plants'; let chunks = [], density = 1, near = [], nx = 1e9, nz = 1e9;
  const im = (g, m, attr, Cls = THREE.InstancedMesh) => { const x = Cls === ShadowInstances ? new ShadowInstances(g, 0, attr) : new THREE.InstancedMesh(g, m, 0); if (Cls !== ShadowInstances) { x.instanceMatrix = attr; x.receiveShadow = true; x.castShadow = false; } x.count = 0; x.frustumCulled = false; x.matrixAutoUpdate = false; x.visible = false; x.raycast = () => {}; x.userData.noOutline = true; group.add(x); return x; };
  const room = (n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 16), 16); a.setUsage(THREE.DynamicDrawUsage); return a; };
  function open(id) {
    const k = K[id]; if (!k) return null; const s = { k, id, levels: [], cap: 0, sh: null }; for (let l = 0; l < k.steps; l++) { const attr = room(1), list = k.parts(l), meshes = list.map(([g, m]) => im(g, m, attr)); if (k.ink && l === 0) { const h = addInk(meshes[0], 'rock'); if (h) { meshes[0].remove(h); h.instanceMatrix = attr; h.visible = false; h.frustumCulled = false; h.matrixAutoUpdate = false; group.add(h); meshes.push(h); } } s.levels.push({ attr, meshes, n: 0 }); if (l === Math.min(1, k.steps - 1)) { const c = list.filter((q) => q[2]).map((q) => q[0]); if (c.length) { const g = join(c.map((q) => { const e = new THREE.BufferGeometry(); e.setAttribute('position', q.attributes.position); if (q.index) e.setIndex(q.index); return e; })), at = room(160); s.sh = { attr: at, n: 0, mesh: im(g, null, at, ShadowInstances) }; } } } sets.set(id, s); return s;
  }
  const grow = (s, n) => { if (n <= s.cap) return; s.cap = Math.ceil(n * 1.3); for (const l of s.levels) { l.attr = room(s.cap); for (const m of l.meshes) m.instanceMatrix = l.attr; } };
  const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  function put(a, t, id, d, q, f) { if (id === 'column') { const r = d[q + 3], h = d[q + 4]; a[t] = r * f; a[t + 1] = 0; a[t + 2] = 0; a[t + 3] = 0; a[t + 4] = 0; a[t + 5] = h * f; a[t + 6] = 0; a[t + 7] = 0; a[t + 8] = 0; a[t + 9] = 0; a[t + 10] = r * f; } else { const s = d[q + 3] * f, c = Math.cos(d[q + 4]) * s, n = Math.sin(d[q + 4]) * s; a[t] = c; a[t + 1] = 0; a[t + 2] = -n; a[t + 3] = 0; a[t + 4] = 0; a[t + 5] = s; a[t + 6] = 0; a[t + 7] = 0; a[t + 8] = n; a[t + 9] = 0; a[t + 10] = c; } a[t + 11] = 0; a[t + 12] = d[q]; a[t + 13] = d[q + 1]; a[t + 14] = d[q + 2]; a[t + 15] = 1; }
  const C = {
    group, sets, setDensity(d) { density = d; last[0] = 1e9; },
    /** The window moved: take the plants of its chunks. */
    take(ci, cj, n) { chunks = []; const keep = new Set(), need = {}; for (let j = cj; j < cj + n; j++) for (let i = ci; i < ci + n; i++) { keep.add(i + ',' + j); const s = seed(i, j); chunks.push({ s, x: (i + 0.5) * CHUNK, z: (j + 0.5) * CHUNK }); for (const id in s) need[id] = (need[id] || 0) + s[id].length / 5; } forget(keep); for (const id in need) { const s = sets.get(id) || open(id); if (s) grow(s, need[id]); } last[0] = 1e9; nx = 1e9; },
    update(camera, focus) {
      if (!chunks.length) return; const e = camera.matrixWorld.elements, c = [e[12], e[13], e[14], e[8] * 30, e[9] * 30, e[10] * 30, focus.x, focus.z, camera.fov]; let moved = false; for (let i = 0; i < 9; i++) if (Math.abs(c[i] - last[i]) > 0.3) { moved = true; break; } if (!moved) return; last.set(c);
      fr.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); [0, 1, 2, 3, 5].forEach((q, i) => { const p = fr.planes[q]; planes.set([p.normal.x, p.normal.y, p.normal.z, p.constant], i * 4); });
      const cx = e[12], cz = e[14], P = planes;
      for (const S of sets.values()) { const k = S.k, id = S.id, small = !k.r && id !== 'column', far = k.far * (small ? density : 1), f2 = far * far, d0 = k.lod[0] ** 2, d1 = k.lod[1] ** 2, L = S.levels, nl = L.length; for (const l of L) l.n = 0; let sn = 0;
        for (const ch of chunks) { const d = ch.s[id]; if (!d) continue; const gx = Math.max(0, Math.abs(ch.x - cx) - CHUNK / 2), gz = Math.max(0, Math.abs(ch.z - cz) - CHUNK / 2); if (gx * gx + gz * gz > f2) continue;
          for (let q = 0; q < d.length; q += 5) { const x = d[q], z = d[q + 2], dx = x - cx, dz = z - cz, d2 = dx * dx + dz * dz; if (d2 > f2) continue;
            if (S.sh && sn < 160) { const ax = x - focus.x, az = z - focus.z; if (ax * ax + az * az < 2600) put(S.sh.attr.array, sn++ * 16, id, d, q, 1); }
            if (d2 > 200) { const y = d[q + 1] + 3, r = 9; let out = false; for (let i = 0; i < 5; i++) if (P[i * 4] * x + P[i * 4 + 1] * y + P[i * 4 + 2] * z + P[i * 4 + 3] < -r) { out = true; break; } if (out) continue; }
            const T = L[Math.min(nl - 1, d2 < d0 ? 0 : d2 < d1 ? 1 : 2)]; put(T.attr.array, T.n++ * 16, id, d, q, smooth(far, far * 0.82, Math.sqrt(d2))); } }
        for (const l of L) { for (const m of l.meshes) { m.count = l.n; m.visible = l.n > 0; } if (l.n) { l.attr.clearUpdateRanges(); l.attr.addUpdateRange(0, l.n * 16); l.attr.needsUpdate = true; } }
        if (S.sh) { S.sh.mesh.count = sn; S.sh.mesh.visible = sn > 0; if (sn) { S.sh.attr.clearUpdateRanges(); S.sh.attr.addUpdateRange(0, sn * 16); S.sh.attr.needsUpdate = true; } } }
    },
    /** Trunks and rocks within 46 m block the way: add(o) and remove(handle) are world.js's. */
    block(x, z, add, remove) { if (Math.hypot(x - nx, z - nz) < 12) return; nx = x; nz = z; for (const h of near) remove(h); near = []; for (const ch of chunks) { if (Math.abs(ch.x - x) > CHUNK / 2 + 46 || Math.abs(ch.z - z) > CHUNK / 2 + 46) continue; for (const id in ch.s) { const k = K[id]; if (!k || !k.r) continue; const d = ch.s[id]; for (let q = 0; q < d.length; q += 5) if (d[q + 3] > 0.3 && Math.abs(d[q] - x) < 46 && Math.abs(d[q + 2] - z) < 46) near.push(add({ x: d[q], z: d[q + 2], r: k.r * d[q + 3] })); } } },
    clear(remove) { for (const h of near) remove(h); near = []; nx = 1e9; chunks = []; for (const S of sets.values()) { for (const l of S.levels) for (const m of l.meshes) m.visible = false; if (S.sh) S.sh.mesh.visible = false; } },
    stats: () => ({ kinds: sets.size, standing: chunks.reduce((s, c) => s + Object.values(c.s).reduce((a, d) => a + d.length / 5, 0), 0) }),
  };
  return C;
}
