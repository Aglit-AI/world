// =============================================================================
// World — home/kitset.js
// Many copies of one kit model with two levels of detail, for things on the homestead that players can add and take away at any time
// (the island's own flora in anime/env/flora.js is built once and never changes). Shared by land.js (wild growth, bank rocks) and decor.js.
// =============================================================================
import * as THREE from 'three';
import { unifyModel, ShadowInstances, addInk, pairMat } from '../../../../characters/look/cohesion.js';
import { slotPair, lin, mix3 } from '../../../../characters/look/palette.js';
import { model, info, KITDATA } from '../../../../rendering/environment/kit.js';

/** Every set culls against this sphere (the whole lot), so looking away costs nothing. */
export const LOT_SPHERE = new THREE.Sphere(new THREE.Vector3(-18, 14, 417), 62);
export const kitHas = (key) => KITDATA.ready && !!info(key);

// a solid heart inside every crown, as in flora.js, so leaf cards read as full masses
const ICO = new THREE.IcosahedronGeometry(1, 1), cores = new Map();
function coreOf(C, key, pine) {
  let g = cores.get(key); if (g) return g; const q = ICO.attributes.position, n = q.count, P = new Float32Array(C.centers.length * n * 3), N = new Float32Array(P.length), v = new THREE.Vector3(), s = pine ? 0.70 : 0.86;
  C.centers.forEach((c, j) => { const [rx, ry] = C.extents[j]; for (let i = 0; i < n; i++) { const o = (j * n + i) * 3; v.fromBufferAttribute(q, i); P[o] = c.x + v.x * rx * s; P[o + 1] = c.y + v.y * ry * s; P[o + 2] = c.z + v.z * rx * s; v.y += 0.2; v.normalize(); N[o] = v.x; N[o + 1] = v.y; N[o + 2] = v.z; } });
  g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aIn', new THREE.BufferAttribute(new Float32Array(P.length / 3).fill(0.55), 1)); cores.set(key, g); return g;
}
const coreMat = (alt) => { const [a, b] = slotPair(alt ? 'foliageAlt' : 'foliage', 'meadow').map(lin); return pairMat('foliage', [mix3(a, b, 0.30), b], { vary: true }); };

/** While the hero is in a house: the line of sight from the camera to the house wall. Plants on it are left out, so the room can be seen. */
export const lane = { on: false, ax: 0, az: 0, bx: 0, bz: 0 };
export function onLane(x, z, r) { if (!lane.on) return false; const dx = lane.bx - lane.ax, dz = lane.bz - lane.az, t = Math.max(0, Math.min(1, ((x - lane.ax) * dx + (z - lane.az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(lane.ax + dx * t - x, lane.az + dz * t - z) < r; }
export class KitSet {
  /** o: { kind: 'tree' | 'bush' | 'rock' | 'flower' | 'plant' | 'prop', cap, ground, alt, accent, ink, shadow, near: metres of full detail, far } */
  constructor(parent, key, o = {}) {
    this.key = key; this.o = { kind: 'prop', cap: 64, near: 22, far: 130, shadow: true, ...o }; this.n = 0; this.items = []; this.group = new THREE.Group(); this.group.name = 'kit ' + key; parent.add(this.group);
    const O = this.o, opts = { kind: O.kind, region: 'meadow', ink: false, ground: O.ground || null, alt: O.alt, accent: O.accent || 0, slots: O.slots }, lods = info(key).lods.length, pick = lods > 1 ? [0, 1] : [0]; this.levels = []; let reuse = null, blobs = null, trunk = null;
    const inst = (g, m, attr) => { const im = new THREE.InstancedMesh(g, m, 0); im.instanceMatrix = attr; im.boundingSphere = LOT_SPHERE; im.receiveShadow = true; im.matrixAutoUpdate = false; im.visible = false; im.raycast = () => {}; im.userData.noOutline = true; this.group.add(im); return im; };
    for (const l of pick) {
      const root = unifyModel(model(key, l), { ...opts, reuse }); reuse ||= root.userData.clumps; const attr = new THREE.InstancedBufferAttribute(new Float32Array(O.cap * 16), 16); attr.setUsage(THREE.DynamicDrawUsage); const meshes = [];
      for (const c of root.children.slice()) { if (!c.isMesh || c.userData.lkShadow) continue; meshes.push(inst(c.geometry, c.material, attr)); if (c.geometry.userData.lkBlobs) blobs ||= c.geometry.userData.lkBlobs; else if (l === pick[pick.length - 1] && c.castShadow) { trunk = trunk || []; trunk.push(c.geometry); } }
      if (reuse && O.kind !== 'rock') meshes.push(inst(coreOf(reuse, key, O.kind === 'pine'), coreMat(O.alt), attr));
      if (O.ink && l === 0) for (const im of meshes.slice()) { const h = addInk(im, O.kind === 'rock' ? 'rock' : 'prop'); if (!h) continue; im.remove(h); h.instanceMatrix = attr; h.boundingSphere = LOT_SPHERE; h.frustumCulled = true; h.visible = false; h.userData.noOutline = true; this.group.add(h); meshes.push(h); }
      this.levels.push({ attr, meshes, n: 0 });
    }
    if (O.shadow) { const attr = new THREE.InstancedBufferAttribute(new Float32Array(O.cap * 16), 16); attr.setUsage(THREE.DynamicDrawUsage); this.sh = { attr, meshes: [] }; for (const g of [blobs, ...(trunk || [])]) if (g) { const im = new ShadowInstances(g === blobs ? g : g.clone(), 0, attr); im.count = 0; im.frustumCulled = false; im.matrixAutoUpdate = false; im.visible = false; this.group.add(im); this.sh.meshes.push(im); } }
    this.mat = new Float32Array(O.cap * 16); this.pos = new Float32Array(O.cap * 3); this.dirty = true;
  }
  /** list: [{ x, y, z, s, rot }] in world metres. More than `cap` entries are left out. */
  set(list) {
    const n = this.n = Math.min(list.length, this.o.cap); for (let i = 0; i < n; i++) { const q = list[i], s = q.s || 1; _m.compose(_p.set(q.x, q.y, q.z), _q.setFromAxisAngle(_up, q.rot || 0), _s.set(s, s * (q.sy || 1), s)); this.mat.set(_m.elements, i * 16); this.pos.set([q.x, q.y, q.z], i * 3); }
    if (this.sh) { this.sh.attr.array.set(this.mat.subarray(0, n * 16)); this.sh.attr.needsUpdate = true; for (const m of this.sh.meshes) { m.count = n; m.visible = n > 0; } } this.dirty = true;
  }
  /** Choose the detail of each copy. clear: leave out copies this close to the camera (it would look through leaves). */
  sort(cx, cy, cz, clear = 0) {
    const L = this.levels, near = this.o.near ** 2, far = this.o.far ** 2, c2 = clear * clear; for (const l of L) l.n = 0;
    for (let i = 0; i < this.n; i++) { const dx = this.pos[i * 3] - cx, dy = this.pos[i * 3 + 1] - cy, dz = this.pos[i * 3 + 2] - cz, d = dx * dx + dy * dy + dz * dz; if (d > far || dx * dx + dz * dz < c2 || (lane.on && onLane(this.pos[i * 3], this.pos[i * 3 + 2], this.o.kind === 'tree' ? 2.4 : 1.3))) continue; const l = L[d < near || L.length < 2 ? 0 : 1]; l.attr.array.set(this.mat.subarray(i * 16, i * 16 + 16), l.n * 16); l.n++; }
    for (const l of L) { for (const m of l.meshes) { m.count = l.n; m.visible = l.n > 0; } if (l.n) l.attr.needsUpdate = true; } this.dirty = false;
  }
}
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
