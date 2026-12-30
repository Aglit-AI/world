// =============================================================================
// Lumenreach — anime/env/flora.js
// Trees, bushes, flowers, ferns and rocks from the model kit, standing exactly where world.js scattered its own (same colliders).
// One "batch" per model and region. Every frame that the camera moved, the instances in view are sorted into detail levels, so the
// whole island costs a few dozen draws. Leaves carry the normals of a few soft masses; soft blobs cast their shadow.
// =============================================================================
import * as THREE from 'three';
import { unifyModel, ShadowInstances, addInk, pairMat } from '../../characters/look/cohesion.js';
import { slotPair, lin, mix3 } from '../../characters/look/palette.js';
import { model, info } from './kit.js';

const TAU = Math.PI * 2;
// models: [key, scale, weight]. far: metres at which the thing is gone. lod: metres of the detail steps.
const TREE = { kind: 'tree', far: 460, lod: [26, 80], shadow: true, trunk: 0.5, sway: 1 };
const RULES = {
  roundTree: { ...TREE, models: [['tree_round_a', 0.98, 3], ['tree_round_b', 0.84, 2], ['tree_round_c', 1.04, 3]] },
  blossomTree: { ...TREE, models: [['tree_round_a', 0.76, 2], ['tree_round_c', 0.80, 2]], alt: true },
  pine: { ...TREE, kind: 'pine', models: [['pine_a', 0.96, 3], ['pine_b', 0.82, 3], ['pine_c', 0.86, 1]] },
  snowPine: { ...TREE, kind: 'pine', models: [['pine_a', 0.86, 3], ['pine_b', 0.72, 3]] },
  willow: { ...TREE, models: [['tree_twisted_b', 0.44, 3], ['tree_twisted_a', 0.36, 1]], alt: 0.6 },
  charTree: { ...TREE, models: [['tree_dead_a', 0.56, 3], ['tree_dead_b', 0.42, 2]], trunk: 0.35 },
  bush: { kind: 'bush', far: 170, lod: [22, 170], shadow: true, models: [['bush', 0.80, 3], ['bush_flowers', 0.78, 2]] },
  emberBush: { kind: 'bush', far: 150, lod: [22, 150], shadow: true, models: [['bush', 0.62, 1]] },
  boulder: { kind: 'rock', far: 420, lod: [36, 420], shadow: true, models: [['rock_a', 0.70, 1], ['rock_b', 0.72, 1], ['rock_c', 0.62, 1]], rock: 1.1, ink: true },
  rock: { kind: 'rock', far: 130, lod: [30, 130], shadow: true, models: [['rock_a', 0.27, 1], ['rock_b', 0.29, 1], ['rock_c', 0.25, 1]], rock: 0.5 },
  flowerPatch: { kind: 'flower', far: 80, lod: [13, 80], models: [['flower_a_group', 0.40, 2], ['flower_b_group', 0.33, 2]], accent: true },
  fern: { kind: 'plant', far: 85, lod: [85, 85], models: [['fern', 0.58, 3], ['plant_broad', 0.36, 1]] },
  broad: { kind: 'plant', far: 85, lod: [85, 85], models: [['plant_low', 0.8, 2], ['plant_broad', 0.42, 1], ['fern', 0.6, 2]] },
  clover: { kind: 'plant', far: 70, lod: [70, 70], models: [['clover', 0.42, 1]] },
  tall: { kind: 'grass', far: 80, lod: [80, 80], models: [['grass_tall', 0.44, 1]] },
  shroom: { kind: 'plant', far: 70, lod: [24, 70], models: [['mushroom', 0.8, 1]], accent: true },
  pebble: { kind: 'rock', far: 60, lod: [60, 60], models: [['pebble_round', 1.0, 1], ['pebble_square_a', 1.0, 1]] },
};
// what the game's small tufts become, per region
const TUFTS = { meadow: ['tall', 'clover', 'tall'], highlands: ['fern', 'tall', 'fern'], marsh: ['broad', 'fern'], badlands: ['tall'], peak: ['pebble'], crown: ['tall', 'clover'] };
// extra ground dressing in drifts (no colliders): [rule, per hectare inside a drift, drift threshold 0..1, noise scale]
const DRIFTS = { meadow: [['bush', 16, 0.56, 0.035], ['flowerPatch', 330, 0.53, 0.030], ['clover', 90, 0.50, 0.05]], highlands: [['bush', 14, 0.56, 0.035], ['fern', 170, 0.56, 0.04], ['flowerPatch', 150, 0.60, 0.03]], marsh: [['bush', 26, 0.48, 0.035], ['flowerPatch', 90, 0.58, 0.04], ['broad', 280, 0.44, 0.05], ['shroom', 80, 0.60, 0.06]], badlands: [['emberBush', 14, 0.52, 0.04], ['tall', 90, 0.5, 0.05], ['pebble', 60, 0.5, 0.05]], peak: [['pebble', 40, 0.55, 0.05]], crown: [['flowerPatch', 130, 0.58, 0.035]] };

const h1 = (x, z, k) => { const v = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = smooth(0, 1, x - i), v = smooth(0, 1, z - j), a = h1(i, j, 5), b = h1(i + 1, j, 5), c = h1(i, j + 1, 5), d = h1(i + 1, j + 1, 5); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; };

const batches = new Map(), group = new THREE.Group(); group.name = 'flora';
let ground = null, addOcc = null, density = 1;

// a solid heart inside every crown: closes the gaps between leaf cards, so foliage reads as soft full masses
const cores = new Map(), ICO = [new THREE.IcosahedronGeometry(1, 0), new THREE.IcosahedronGeometry(1, 1)];
function coreOf(C, key, lod, pine) {
  const k = key + lod; let g = cores.get(k); if (g) return g; const q = ICO[lod < 2 ? 1 : 0].attributes.position, n = q.count, P = new Float32Array(C.centers.length * n * 3), N = new Float32Array(P.length), v = new THREE.Vector3(), s = pine ? 0.70 : 0.86;
  C.centers.forEach((c, j) => { const [rx, ry] = C.extents[j]; for (let i = 0; i < n; i++) { const o = (j * n + i) * 3; v.fromBufferAttribute(q, i); P[o] = c.x + v.x * rx * s; P[o + 1] = c.y + v.y * ry * s; P[o + 2] = c.z + v.z * rx * s; v.y += 0.2; v.normalize(); N[o] = v.x; N[o + 1] = v.y; N[o + 2] = v.z; } });
  g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aIn', new THREE.BufferAttribute(new Float32Array(P.length / 3).fill(0.55), 1)); cores.set(k, g); return g;
}
function coreMat(region, alt) { const [a, b] = slotPair(alt ? 'foliageAlt' : 'foliage', region).map(lin); return pairMat('foliage', [mix3(a, b, 0.30), b], { vary: true }); }

// The island's plants never move horizontally. A camera disk fits inside
// four adjacent cells when each is wider than its diameter. Count every
// such square once at build time, using the same float positions as sort().
// This bounds the instance capacity without clipping any visible plants.
function levelCapacity(spheres, radius) {
  const n = spheres.length / 4;
  if (n < 128) return n;
  const width = 2 * radius + 1, squares = new Map();
  let largest = 0;
  function include(key) {
    const count = (squares.get(key) || 0) + 1;
    squares.set(key, count);
    if (count > largest) largest = count;
  }
  for (let i = 0; i < spheres.length; i += 4) {
    const key = Math.floor(spheres[i] / width) * 65536 + Math.floor(spheres[i + 2] / width);
    include(key); include(key + 1); include(key + 65536); include(key + 65537);
  }
  return largest;
}

class Batch {
  constructor(rule, key, region, alt, accent) { Object.assign(this, { rule, key, region, alt, accent }); this.items = []; const M = info(key); this.cy = (M.min[1] + M.max[1]) / 2; this.rad = Math.hypot(Math.max(-M.min[0], M.max[0]), (M.max[1] - M.min[1]) / 2, Math.max(-M.min[2], M.max[2])); }
  add(x, y, z, s, rot) { this.items.push(x, y, z, s, rot); }
  build() {
    const n = this.n = this.items.length / 5, R = this.rule, q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), m = new THREE.Matrix4(); this.mat = new Float32Array(n * 16); this.sph = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const o = i * 5, I = this.items, k = I[o + 3]; m.compose(p.set(I[o], I[o + 1], I[o + 2]), q.setFromAxisAngle(up, I[o + 4]), s.set(k, k, k)); this.mat.set(m.elements, i * 16); this.sph.set([I[o], I[o + 1] + this.cy * k, I[o + 2], this.rad * k], i * 4); }
    const opts = { kind: R.kind, region: this.region, ink: false, ground, alt: this.alt, accent: this.accent }, lods = info(this.key).lods.length; this.levels = []; let reuse = null, blobs = null, trunk = null;
    const levelCount = Math.min(lods, 3);
    for (let l = 0; l < levelCount; l++) {
      // The last available model also draws everything beyond its own band.
      const reach = l === levelCount - 1 ? R.far : Math.min(R.far, R.lod[l]);
      const capacity = levelCapacity(this.sph, reach);
      const root = unifyModel(model(this.key, l), { ...opts, reuse }); reuse ||= root.userData.clumps;
      const attr = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 16), 16);
      attr.setUsage(THREE.DynamicDrawUsage); const meshes = [];
      for (const c of root.children) { const im = new THREE.InstancedMesh(c.geometry, c.material, 0); im.instanceMatrix = attr; im.frustumCulled = false; im.receiveShadow = true; im.castShadow = false; im.matrixAutoUpdate = false; im.visible = false; im.raycast = () => {}; im.userData.noOutline = true; group.add(im); meshes.push(im); if (c.geometry.userData.lkBlobs) blobs ||= c.geometry.userData.lkBlobs; else if (l === Math.min(lods, 3) - 1) trunk = c.geometry; }
      if (reuse && R.kind !== 'rock') { const im = new THREE.InstancedMesh(coreOf(reuse, this.key, l, R.kind === 'pine'), coreMat(this.region, this.alt), 0); im.instanceMatrix = attr; im.frustumCulled = false; im.receiveShadow = true; im.matrixAutoUpdate = false; im.visible = false; im.raycast = () => {}; group.add(im); meshes.push(im); }
      if (R.ink && l === 0) { this.inkFrom = meshes.length; for (const im of meshes.slice()) { const h = addInk(im, 'rock'); im.remove(h); h.instanceMatrix = attr; h.visible = false; h.userData.noOutline = true; group.add(h); meshes.push(h); } }
      this.levels.push({ attr, meshes, n: 0 });
    }
    if (R.shadow) { const attr = new THREE.InstancedBufferAttribute(new Float32Array(Math.min(n, 160) * 16), 16); attr.setUsage(THREE.DynamicDrawUsage); this.sh = { attr, cap: Math.min(n, 160), meshes: [] }; for (const g of [blobs, trunk]) if (g) { const c = g === trunk ? g.clone() : g, im = new ShadowInstances(c, 0, attr); im.count = 0; im.frustumCulled = false; im.matrixAutoUpdate = false; im.visible = false; group.add(im); this.sh.meshes.push(im); } }
    this.items = null;
  }
  /** cx.. camera, fx.. focus of the shadow map, P = frustum planes (normals inward) */
  sort(cx, cy, cz, fx, fz, P) {
    const R = this.rule, L = this.levels, S = this.sph, M = this.mat, far = R.far * (R.shadow ? 1 : density), nl = L.length, d0 = R.lod[0] * R.lod[0], d1 = R.lod[1] * R.lod[1]; for (const l of L) l.n = 0; let sn = 0;
    for (let i = 0; i < this.n; i++) {
      if (this.off !== undefined && this.off[i]) continue;             // felled: wood/
      const o = i * 4, x = S[o], y = S[o + 1], z = S[o + 2], r = S[o + 3], dx = x - cx, dz = z - cz, d2 = dx * dx + dz * dz; if (d2 > far * far) continue;
      if (this.sh && sn < this.sh.cap) { const ax = x - fx, az = z - fz; if (ax * ax + az * az < 3000) { this.sh.attr.array.set(M.subarray(i * 16, i * 16 + 16), sn * 16); sn++; } }
      if (d2 > 144) { let out = false; for (let k = 0; k < 5; k++) if (P[k * 4] * x + P[k * 4 + 1] * y + P[k * 4 + 2] * z + P[k * 4 + 3] < -r - 1.5) { out = true; break; } if (out) continue; }
      const full = d2 + (y - cy) * (y - cy), l = Math.min(nl - 1, full < d0 ? 0 : full < d1 ? 1 : 2), T = L[l], a = T.attr.array, t = T.n * 16, m = i * 16; for (let k = 0; k < 16; k++) a[t + k] = M[m + k];
      const f = smooth(far, far * 0.82, Math.sqrt(d2)); if (f < 1) for (let k = 0; k < 11; k++) a[t + k] *= f; T.n++;            // grows out of the ground instead of popping in
    }
    for (const l of L) { for (const im of l.meshes) { im.count = l.n; im.visible = l.n > 0; } if (l.n) { l.attr.clearUpdateRanges(); l.attr.addUpdateRange(0, l.n * 16); l.attr.needsUpdate = true; } }
    if (this.sh) { for (const im of this.sh.meshes) { im.count = sn; im.visible = sn > 0; } if (sn) { this.sh.attr.clearUpdateRanges(); this.sh.attr.addUpdateRange(0, sn * 16); this.sh.attr.needsUpdate = true; } }
  }
}

function put(ruleId, region, x, y, z, sc, rot) {
  const R = RULES[ruleId]; let sum = 0; for (const m of R.models) sum += m[2]; let r = h1(x, z, 1) * sum, pick = R.models[0]; for (const m of R.models) { if (r < m[2]) { pick = m; break; } r -= m[2]; }
  const alt = R.alt === true || (R.alt > 0 && h1(x, z, 2) < R.alt), accent = R.accent ? Math.min(2, Math.floor(((noise(x * 0.028 + 7, z * 0.028) * 2.6 + h1(x, z, 3) * 0.45) % 1) * 3)) : 0, ac = Math.max(0, accent), key = [ruleId, pick[0], region, alt ? 1 : 0, ac].join('|');
  let b = batches.get(key); if (!b) batches.set(key, b = new Batch(R, pick[0], region, alt, ac)); const s = sc * pick[1]; b.add(x, y, z, s, rot);
  if (R.trunk) { addOcc({ x, z, r: R.trunk * s * 3.4, s: 0.6 }); addOcc({ x, z, r: b.rad * s * 0.55, s: 0.34 }); } else if (R.kind === 'bush') addOcc({ x, z, r: 1.25 * s, s: 0.5 }); else if (R.rock) addOcc({ x, z, r: R.rock * sc * 1.7, s: 0.6 });
}

/**
 * Take over what the kit can draw from scatterVegetation()'s buckets ("cell|biome|kind" -> [x, y, z, scale, yaw, tint]*); handled buckets are removed from the map.
 * h: { biomeAt, heightAt, slopeAt, isReserved, roadDist, half, village }
 */
export function plantFlora(scene, buckets, h, G, occluder) {
  spots = null; // A room snapshot may have queried trees before the kit loaded.
  ground = G; addOcc = occluder;
  for (const [key, a] of buckets) {
    const [, biome, kind] = key.split('|'), tuft = kind === 'grassTuft'; if (!RULES[kind] && !tuft) continue;
    for (let i = 0; i < a.length; i += 6) { const x = a[i], z = a[i + 2]; let id = kind; if (tuft) { const T = TUFTS[biome]; id = T[Math.floor(h1(x, z, 4) * T.length)]; } if (tuft && h.roadDist(x, z) < 2.6) continue; put(id, biome, x, a[i + 1], z, a[i + 3], a[i + 4]); }
    buckets.delete(key);
  }
  for (const biome in DRIFTS) for (const [id, dens, cut, fq] of DRIFTS[biome]) {
    const step = Math.sqrt(10000 / dens), n = Math.ceil(h.half * 2 / step), k0 = dens * 0.37;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = -h.half + (i + h1(i, j, k0)) * step, z = -h.half + (j + h1(j, i, k0 + 1)) * step; if (noise(x * fq + k0, z * fq) * 0.75 + h1(i, j, k0 + 2) * 0.25 < cut) continue; if (h.biomeAt(x, z) !== biome) continue;
      const y = h.heightAt(x, z); if (y < 0.7 || h.slopeAt(x, z) > 0.55 || h.roadDist(x, z) < 2.7 || Math.hypot(x - h.village.x, z - h.village.z) < 19) continue; if (h.isReserved(x, z, 0)) continue;
      put(id, biome, x, y - 0.02, z, 0.75 + 0.6 * h1(i, j, 9), h1(i, j, 8) * TAU); } }
  for (const b of batches.values()) b.build();
  scene.add(group);
  if (globalThis.location?.hash === '#dev') {
    const { instances, levelBytes, fullLevelBytes } = floraStats();
    console.info(`[dream] Flora level matrices for ${instances} plants and rocks: ${levelBytes} bytes allocated, ${fullLevelBytes} bytes at full capacity, ${fullLevelBytes - levelBytes} bytes saved.`);
  }
  return batches.size;
}
/**
 * Plants follow ground that somebody shaped. rect: { x0, z0, x1, z1 }; at(x, z, kind) -> metres the ground moved there, or null to leave the plant out.
 * kind = 'tree' for everything that also blocks the way, else 'plant'.
 */
export function reseat(rect, at) {
  for (const b of batches.values()) { const S = b.sph, M = b.mat, kind = b.rule.trunk || b.rule.rock ? 'tree' : 'plant'; b.y0 ||= S.filter((_, i) => i % 4 === 1);
    for (let i = 0, o = 0; i < b.n; i++, o += 4) { const x = S[o], z = S[o + 2]; if (x < rect.x0 || x > rect.x1 || z < rect.z0 || z > rect.z1) continue; const d = at(x, z, kind), y = b.y0[i] + (d === null ? -400 : d); M[i * 16 + 13] += y - S[o + 1]; S[o + 1] = y; } }
  last[0] = 1e9;
}
export function setFloraDensity(d) { density = Math.min(1, d); last[0] = 1e9; }

const last = new Float32Array(9).fill(1e9), planes = new Float32Array(20), fr = new THREE.Frustum(), pm = new THREE.Matrix4();
// Earth streams its own trees. Restore the island's batches from the
// current camera on the very first frame back, even at the old position.
export function setFloraActive(active) {
  group.visible = active;
  if (active) last[0] = 1e9;
}
/** Every frame, after the camera moved. */
export function updateFlora(camera, focus) {
  if (!batches.size) return; const e = camera.matrixWorld.elements, c = [e[12], e[13], e[14], e[8] * 30, e[9] * 30, e[10] * 30, focus.x, focus.z, camera.fov]; let moved = false; for (let i = 0; i < 9; i++) if (Math.abs(c[i] - last[i]) > 0.25) { moved = true; break; } if (!moved) return; last.set(c);
  fr.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const order = [0, 1, 2, 3, 5]; order.forEach((q, i) => { const p = fr.planes[q]; planes.set([p.normal.x, p.normal.y, p.normal.z, p.constant], i * 4); });
  for (const b of batches.values()) b.sort(e[12], e[13], e[14], focus.x, focus.z, planes);
}

// ---- single trees, for felling them (wood/) ------------------------------------------------------------------------------------
const kindOf = (b) => Object.keys(RULES).find((k) => RULES[k] === b.rule), sizeOf = (b) => b.rule.models.find((m) => m[0] === b.key)[1];
/** Every tree standing on the island: { x, z, kind, scale }. */
export function treeList() { const l = []; for (const b of batches.values()) if (b.rule.trunk) for (let i = 0; i < b.n; i++) l.push({ x: b.sph[i * 4], z: b.sph[i * 4 + 2], kind: kindOf(b), scale: b.sph[i * 4 + 3] / b.rad / sizeOf(b) }); return l; }
let spots = null; const spot = (x, z) => Math.floor(x / 4) + ',' + Math.floor(z / 4), found = { b: null, i: 0 };
function treeAt(x, z) {
  if (!spots) { spots = new Map(); for (const b of batches.values()) if (b.rule.trunk) for (let i = 0; i < b.n; i++) { const k = spot(b.sph[i * 4], b.sph[i * 4 + 2]); if (!spots.has(k)) spots.set(k, []); spots.get(k).push(b, i); } }
  for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const l = spots.get(spot(x + u * 0.5, z + v * 0.5)); if (l) for (let n = 0; n < l.length; n += 2) { const o = l[n + 1] * 4, S = l[n].sph; if (Math.abs(S[o] - x) < 0.4 && Math.abs(S[o + 2] - z) < 0.4) { found.b = l[n]; found.i = l[n + 1]; return found; } } }
  return null;
}
/** Is there a tree here, and is it not felled? */
export function standing(x, z) { const t = treeAt(x, z); return !!t && !(t.b.off && t.b.off[t.i]); }
/** Hide one tree, or show it again. Its neighbours keep their places in the batch. */
export function showTree(x, z, on) { const t = treeAt(x, z); if (!t) return false; t.b.off ||= new Uint8Array(t.b.n); t.b.off[t.i] = on ? 0 : 1; last[0] = 1e9; return true; }
/** A copy of the tree at x, z (or of any of that kind) that can be moved: same shapes, same materials, so nothing new is compiled. { rot, scale, y, set(pos, quat, scale), bark(yaw, h, far), free() } */
export function treeFigure(kind, x, z, scale) {
  const t = treeAt(x, z); let b = t && t.b, rot = 0, size = 1, y = null;
  if (b) { const M = b.mat, o = t.i * 16; size = Math.hypot(M[o], M[o + 2]); rot = Math.atan2(-M[o + 2], M[o]); y = M[o + 13]; } else { for (const q of batches.values()) if (q.rule === RULES[kind]) { b = q; break; } if (!b) return null; size = scale * sizeOf(b); rot = h1(x, z, 6) * TAU; }
  const attr = new THREE.InstancedBufferAttribute(new Float32Array(16), 16), meshes = [], m = new THREE.Matrix4(), s = new THREE.Vector3(); attr.setUsage(THREE.DynamicDrawUsage);
  for (const q of b.levels[0].meshes) { const im = new THREE.InstancedMesh(q.geometry, q.material, 0); im.receiveShadow = true; meshes.push(im); }
  if (b.sh) for (const q of b.sh.meshes) meshes.push(new ShadowInstances(q.geometry, 0, attr));
  for (const im of meshes) { im.instanceMatrix = attr; im.count = 1; im.frustumCulled = false; im.matrixAutoUpdate = false; im.raycast = () => {}; im.userData.noOutline = true; group.add(im); }
  return { rot, scale: size, y, set(p, q, k) { m.compose(p, q, s.set(k, k, k)).toArray(attr.array); attr.needsUpdate = true; },
    /** How far the bark is from the tree's middle at height h, seen from direction yaw; 0 when nothing is met within far. */
    bark(yaw, h, far) {
      const dx = Math.sin(yaw), dz = Math.cos(yaw), e = attr.array, ray = new THREE.Raycaster(new THREE.Vector3(e[12] + dx * far, e[13] + h, e[14] + dz * far), new THREE.Vector3(-dx, 0, -dz), 0, far), one = new THREE.Mesh(); one.matrixWorld.fromArray(e); let d = 0;
      for (const q of b.levels[0].meshes) { one.geometry = q.geometry; one.material = q.material; for (const c of ray.intersectObject(one, false)) d = Math.max(d, far - c.distance); }
      return d;
    },
    free() { for (const im of meshes) { group.remove(im); im.dispose(); } } };
}
export function floraStats() {
  let instances = 0, levelBytes = 0, fullLevelBytes = 0;
  for (const b of batches.values()) {
    instances += b.n;
    for (const level of b.levels) {
      levelBytes += level.attr.array.byteLength;
      fullLevelBytes += b.mat.byteLength;
    }
  }
  return { batches: batches.size, instances, levelBytes, fullLevelBytes };
}
