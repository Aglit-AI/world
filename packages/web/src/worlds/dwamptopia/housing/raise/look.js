// =============================================================================
// World: raise/look.js
// How the pieces look: timber frames with brass joints, coloured cloth and small paper lamps, modelled here from painted solids.
// Every kind is made once and drawn with instances; only pieces that rise, shake or fall are touched again (RAISE.md).
// =============================================================================
import * as THREE from 'three';
import { heightAt } from '../../../../core.js';
import { mergeStatic, pairMat, slotMat } from '../../../../characters/look/cohesion.js';
import { C3, EAVE, FLOOR, H, MATS, RAMP, RIDGE, ROOF, S, WALL, centre, doorOf, footprint, openAt, yawOf } from './rules.js';

const BOX = new THREE.BoxGeometry(1, 1, 1), h = S / 2, geos = new Map();
const rnd = (n) => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };
const mats = new Map(), two = { side: THREE.DoubleSide }, cloth = (a, b) => () => pairMat('prop', [a, b], two), hard = (a, b) => () => pairMat('building', [a, b]);
/** Paint by what it is for, then for stone and iron where they differ. */
const MAKE = {
  beam: () => slotMat('building', 'timber'), plank: hard('#c08f66', '#80526a'), plank2: hard('#a97a58', '#6f4a62'), brass: () => slotMat('prop', 'brass'),
  coral: cloth('#e0705c', '#97486a'), teal: cloth('#45a39b', '#30658a'), cream: cloth('#f2e4c8', '#bd9da2'), tile: hard('#8a6cb4', '#574a92'), tile2: hard('#a283c6', '#6857a2'), lamp: () => pairMat('prop', ['#ffe0a0', '#d79a72'], { emissive: [0.62, 0.36, 0.12] }),
  plank1: hard('#c3b4a6', '#7d6d8c'), plank21: hard('#a99a98', '#695c80'), coral1: cloth('#4fa79c', '#33688a'), teal1: cloth('#d9805f', '#96506c'), tile1: hard('#5c9d98', '#3b6286'), tile21: hard('#78b3a6', '#4a7492'),
  beam2: hard('#59637f', '#30335a'), plank2_: hard('#8595a8', '#4b5478'), plank22: hard('#6f8098', '#3f466c'), coral2: cloth('#8a6cb4', '#574a92'), teal2: cloth('#8a6cb4', '#574a92'), tile2_: hard('#d08d60', '#87536c'), tile22: hard('#ba7a54', '#754860'),
};
let made = 0;                                              // the material that is being modelled: 0 wood, 1 stone, 2 iron
const nameOf = (k) => { const n = k + made; return !made ? k : MAKE[n + '_'] ? n + '_' : MAKE[n] ? n : k; };
const mat = (k) => { const n = nameOf(k); let m = mats.get(n); if (!m) mats.set(n, (m = MAKE[n]())); return m; };
function put(g, geo, m, x, y, z) { const n = new THREE.Mesh(geo, mat(m)); n.position.set(x, y, z); n.castShadow = true; g.add(n); return n; }
function box(g, m, w, t, d, x, y, z, ry = 0, rx = 0, rz = 0) { const n = put(g, BOX, m, x, y, z); n.scale.set(w, t, d); n.rotation.set(rx, ry, rz); return n; }
/** A flat shape of cloth or board: points in x, y, a little thick. */
function sheet(g, m, pts, z, t = 0.03) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const geo = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); geo.deleteAttribute('uv'); return put(g, geo, m, 0, 0, z - t / 2); }
/** A brass joint: a plate with a round stud on both faces. */
function joint(g, x, y, z, w = 0.34) { box(g, 'brass', w, w, 0.36, x, y, z, 0, 0, Math.PI / 4); let c = geos.get('stud'); if (!c) geos.set('stud', (c = new THREE.CylinderGeometry(0.07, 0.09, 0.44, 8).rotateX(Math.PI / 2))); put(g, c, 'brass', x, y, z); }
function lamp(g, x, y, z, s) {
  let q = geos.get('drop'); if (!q) geos.set('drop', (q = new THREE.LatheGeometry([[0.02, -0.5], [0.3, -0.42], [0.42, -0.12], [0.3, 0.2], [0.12, 0.44], [0.02, 0.5]].map((p) => new THREE.Vector2(...p)), 10)));
  put(g, q, 'lamp', x, y, z).scale.setScalar(s); box(g, 'brass', 0.26 * s, 0.1 * s, 0.26 * s, x, y + 0.5 * s, z); box(g, 'brass', 0.4 * s, 0.07 * s, 0.4 * s, x, y - 0.46 * s, z);
}

// ---- the four pieces: foot at y 0, front towards +z ----------------------------------------------------------------------
/** What fills w x t metres of wall round (x, y): boards, fitted stones or riveted plates. */
function fill(g, x, y, w, t, seed) {
  if (made === 0) { const n = Math.round(w / (S / 9)); for (let k = 0; k < n; k++) box(g, (k + seed) % 4 === 1 ? 'plank2' : 'plank', w / n - 0.03, t, 0.12 + rnd(k + seed) * 0.05, x - w / 2 + (k + 0.5) * w / n, y, (rnd(k + seed + 9) - 0.5) * 0.04); return; }
  if (made === 1) {
    const rows = Math.max(2, Math.round(t / 0.5)), rh = t / rows;
    for (let r = 0; r < rows; r++) { let u = 0, k = 0; while (u < w - 0.01) { let q = 0.42 + rnd(seed * 7 + r * 5 + k) * 0.44; if (w - u - q < 0.3) q = w - u; box(g, rnd(seed + r * 3 + k * 11) > 0.55 ? 'plank2' : 'plank', q - 0.045, rh - 0.045, 0.2 + rnd(r + k * 3 + seed) * 0.09, x - w / 2 + u + q / 2, y - t / 2 + (r + 0.5) * rh, 0, 0, 0, (rnd(k + r * 9) - 0.5) * 0.035); u += q; k++; } }
    box(g, 'beam', w, t, 0.14, x, y, 0); return;                       // dark joints behind them
  }
  box(g, 'plank', w - 0.03, t, 0.14, x, y, 0); const n = Math.max(1, Math.round(w / C3)); for (let k = 0; k < n; k++) { const u = x - w / 2 + (k + 0.5) * w / n; box(g, 'plank2', w / n - 0.34, t - 0.3, 0.2, u, y, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, 'brass', 0.07, 0.07, 0.24, u + a * (w / n / 2 - 0.1), y + b * (t / 2 - 0.08), 0, 0, 0, Math.PI / 4); }
}
/** A strip of cloth under the top beam, cut into tongues of uneven length: from x0, n of them. */
function tongues(g, x0, n, w, seed) { for (const z of [0.17, -0.17]) for (let k = 0; k < n; k++) { const a = x0 + k * w, l = 0.34 + rnd(k + seed) * 0.2; sheet(g, (k + seed) % 2 ? 'coral' : 'cream', [[a, H - 0.24], [a + w - 0.03, H - 0.24], [a + w - 0.05, H - 0.24 - l], [a + w / 2 - 0.02, H - 0.36 - l], [a + 0.03, H - 0.24 - l]], z); } }
function posts(g) { for (const x of [-h + 0.12, h - 0.12]) box(g, 'beam', 0.24, H, 0.3, x, H / 2, 0); box(g, 'beam', S, 0.24, 0.3, 0, H - 0.12, 0); for (const x of [-h + 0.12, h - 0.12]) for (const y of [0.13, H - 0.13]) joint(g, x, y, 0, 0.27); }
function wall(g) {
  fill(g, 0, H / 2, S, H - 0.24, 0); posts(g); box(g, 'beam', S, 0.24, 0.3, 0, 0.12, 0);
  if (made < 2) box(g, 'beam', S - 0.4, 0.14, 0.27, 0, 1.12, 0); if (made === 0) for (const s of [-1, 1]) box(g, 'beam', 0.14, 1.05, 0.22, s * 1.38, 0.62, 0, 0, 0, s * 0.82);        // feet braced outwards like an easel
  tongues(g, -1.62, 5, 0.65, 3);
}
// A wall with openings is put together from these; x, y 0 is the middle of the cell's foot.
const PART = {
  wcell: (g) => fill(g, 0, 0.5, C3, 1, 2), cloth: (g) => { g.position.y = -2; tongues(g, -C3 / 2 + 0.03, 2, 0.64, 4); },
  bar: (g) => box(g, 'beam', 1, 0.14, 0.3, 0, 0, 0),                                                    // one metre long, stretched to fit
  bend: (g) => { sheet(g, 'beam', [[0, 0], [0.62, 0], [0.5, -0.07], [0.24, -0.24], [0.08, -0.5], [0, -0.66]], 0, 0.2); },     // the corner of an arch
  awning: (g) => { for (let k = 0; k < 4; k++) box(g, k % 2 ? 'coral' : 'cream', C3 / 4, 0.03, 0.62, -C3 / 2 + (k + 0.5) * C3 / 4, 0.02, 0.4, 0, 0.55, 0); for (const s of [-1, 1]) box(g, 'brass', 0.04, 0.04, 0.6, s * (C3 / 2 - 0.04), -0.06, 0.38, 0, 0.55, 0); box(g, 'beam', C3 + 0.1, 0.09, 0.36, 0, -0.98, 0); },
  leaf: (g) => {                                                                                        // hinge at x 0
    for (let k = 0; k < 4; k++) box(g, k === 1 ? 'plank2' : 'plank', 0.285, 1.84, 0.07, 0.17 + k * 0.29, 0.98, 0); for (const y of [0.3, 1.66]) box(g, 'beam', 1.16, 0.13, 0.12, 0.6, y, 0); box(g, 'beam', 0.11, 1.5, 0.1, 0.6, 0.98, 0, 0, 0, -0.62);
    for (const y of [0.3, 1.66]) box(g, 'brass', 0.4, 0.06, 0.15, 0.22, y, 0); let c = geos.get('knob'); if (!c) geos.set('knob', (c = new THREE.SphereGeometry(0.065, 8, 6))); for (const z of [-0.1, 0.1]) put(g, c, 'brass', 1.06, 0.98, z);
  },
  fframe: (g) => { for (const s of [-1, 1]) { box(g, 'beam', S, 0.2, 0.18, 0, -0.1, s * (h - 0.09)); box(g, 'beam', 0.18, 0.2, S, s * (h - 0.09), -0.1, 0); } for (const x of [-1, 1]) for (const z of [-1, 1]) box(g, 'brass', 0.44, 0.05, 0.44, x * (h - 0.2), 0, z * (h - 0.2), Math.PI / 4); },
  fcell: (g) => flags(g, C3, 3),
};
/** The surface of a square of floor, w metres wide. */
function flags(g, w, seed) {
  if (made !== 1) { const n = Math.round(w / (S / 7)) || 1; for (let k = 0; k < n; k++) { box(g, (k + seed) % 3 === 1 ? 'plank2' : 'plank', w / n - 0.03, 0.11, w - 0.02, -w / 2 + (k + 0.5) * w / n, -0.055 - rnd(k + seed) * 0.015, 0); if (made === 2) for (const z of [-1, 1]) box(g, 'brass', 0.07, 0.03, 0.07, -w / 2 + (k + 0.5) * w / n, 0, z * (w / 2 - 0.24)); } return; }
  const n = Math.round(w / 0.8), q = w / n; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) box(g, rnd(a * 5 + b * 7 + seed) > 0.5 ? 'plank2' : 'plank', q - 0.05, 0.12, q - 0.05, -w / 2 + (a + 0.5) * q, -0.06 - rnd(a + b * 3) * 0.02, -w / 2 + (b + 0.5) * q, (rnd(a * 3 + b) - 0.5) * 0.05); box(g, 'beam', w, 0.08, w, 0, -0.13, 0);
}
function floor(g) { flags(g, S - 0.3, 0); PART.fframe(g); for (const s of [-1, 1]) box(g, 'beam', 0.16, 0.12, S - 0.2, s * 0.75, -0.17, 0); }
function ramp(g) {
  const a = Math.atan2(H, S), L = Math.hypot(H, S), q = new THREE.Group(); q.position.set(0, H / 2, 0); q.rotation.x = -a; g.add(q);
  for (let k = 0; k < 6; k++) box(q, k % 3 === 2 ? 'plank2' : 'plank', S / 6 - 0.03, 0.1, L - 0.1, -h + (k + 0.5) * S / 6, -0.07 - rnd(k) * 0.015, 0);
  for (const s of [-1, 1]) box(q, 'beam', 0.2, 0.3, L, s * (h - 0.1), -0.13, 0);
  box(q, 'teal', 1.5, 0.02, L - 0.16, 0, -0.012, 0); for (const s of [-1, 1]) box(q, 'cream', 0.1, 0.024, L - 0.16, s * 0.66, -0.01, 0);        // a runner of cloth up the middle
  for (let k = 0; k < 9; k++) box(q, 'beam', S - 0.5, 0.05, 0.09, 0, 0.012, -L / 2 + (k + 0.5) * L / 9);                                         // treads
  for (const x of [-1, 1]) for (const z of [-1, 1]) box(q, 'brass', 0.26, 0.34, 0.3, x * (h - 0.1), -0.13, z * (L / 2 - 0.17));
  box(g, 'beam', 0.16, 2.0, 0.16, -h + 0.3, 1.32, 0.9, 0, 0.42, 0); box(g, 'beam', 0.16, 2.0, 0.16, h - 0.3, 1.32, 0.9, 0, 0.42, 0);
}
function roof(g) {
  const a = Math.atan2(RIDGE, h), L = Math.hypot(RIDGE, h) + 0.24;
  for (const s of [-1, 1]) {
    const q = new THREE.Group(); q.position.set(0, EAVE + RIDGE, 0); q.rotation.x = s * a; g.add(q);
    box(q, 'plank2', S - 0.1, 0.08, L, 0, -0.09, s * L / 2);
    for (let k = 0; k < 5; k++) for (let n = 0; n < 8; n++) { const w = S / 8, off = k % 2 ? w / 2 : 0, x = -h + n * w + off + w / 2, half = k % 2 && n === 7; box(q, (n * 3 + k * 5) % 4 ? 'tile' : 'tile2', half ? w / 2 - 0.02 : w - 0.02, 0.07, L / 5 + 0.1, half ? h - w / 4 : x, -0.012 + rnd(n + k * 8) * 0.025, s * (L / 5 * (k + 0.5) + 0.03), 0, s * 0.05); }   // shingles
    for (const x of [-h + 0.07, h - 0.07]) box(q, 'beam', 0.16, 0.2, L, x, -0.05, s * L / 2);
    box(g, 'beam', S, 0.18, 0.2, 0, EAVE - 0.06, s * (h - 0.1));
  }
  box(g, 'beam', S + 0.16, 0.2, 0.22, 0, EAVE + RIDGE + 0.05, 0);
  for (const s of [-1, 1]) { sheet(g, 'plank', [[-h + 0.24, 0.04], [h - 0.24, 0.04], [0, RIDGE - 0.06]], 0, 0.07).rotation.y = Math.PI / 2; const t = g.children[g.children.length - 1]; t.position.set(s * (h - 0.14), EAVE, 0);
    box(g, 'brass', 0.12, 0.3, 0.3, s * (h + 0.06), EAVE + RIDGE + 0.05, 0, 0, Math.PI / 4); box(g, 'beam', 0.09, 0.09, 0.09, s * (h + 0.12), EAVE + RIDGE - 0.2, 0); lamp(g, s * (h + 0.12), EAVE + RIDGE - 0.48, 0, 0.46); }
}
/** A post under a piece that stands on uneven ground: one metre tall, hanging down from y 0. */
function post(g) { box(g, 'beam', 0.22, 1, 0.22, 0, -0.5, 0); }
const BUILD = { [WALL]: wall, [FLOOR]: floor, [RAMP]: ramp, [ROOF]: roof, post, posts, ...PART }, ONE = new THREE.Matrix4();
const at = (x, y, z, sx = 1, sy = 1, rz = 0, ry = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz)), new THREE.Vector3(sx, sy, 1));
/** What a piece is drawn with: [part, where in the piece, 'leaf' when it turns]. A piece without openings is one part. */
function partsOf(p) {
  if (!p.cut || p.k > FLOOR) return [[p.k, ONE]]; const out = [], o = (c, r) => openAt(p.cut, c, r), X = (c) => (c + 0.5) * C3 - h, inside = (n) => n >= 0 && n < 3;
  if (p.k === FLOOR) {
    out.push(['fframe', ONE]); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) {
      if (!o(c, r)) { out.push(['fcell', at(X(c), 0, X(r))]); continue; }
      for (const d of [-1, 1]) { if (inside(r + d) && !o(c, r + d)) out.push(['bar', at(X(c), -0.08, X(r) + d * C3 / 2, C3)]); if (inside(c + d) && !o(c + d, r)) out.push(['bar', at(X(c) + d * C3 / 2, -0.08, X(r), C3, 1, 0, Math.PI / 2)]); }
    } return out;
  }
  const door = doorOf(p); out.push(['posts', ONE]);
  for (let c = 0; c < 3; c++) {
    if (!o(c, 2)) out.push(['cloth', at(X(c), 2, 0)]);
    for (let r = 0; r < 3; r++) {
      if (!o(c, r)) { out.push(['wcell', at(X(c), r, 0)]); if (r === 0) out.push(['bar', at(X(c), 0.1, 0, C3, 1.4)]); continue; }
      const roof = r < 2 && !o(c, r + 1), sill = r > 0 && !o(c, r - 1); if (roof) out.push(['bar', at(X(c), r + 1, 0, C3 + 0.1)]); if (sill) out.push(['bar', at(X(c), r, 0, C3 + 0.1)]);
      for (const d of [-1, 1]) if (inside(c + d) && !o(c + d, r)) out.push(['bar', at(X(c) + d * C3 / 2, r + 0.5, 0, 1.1, 1, Math.PI / 2)]);
      let foot = r; while (foot > 0 && o(c, foot - 1)) foot--;
      if (foot > 0) { if (r === 2 || roof) out.push(['awning', at(X(c), r + 0.98, 0)]); }
      else if (c !== door && (roof || r === 2)) { const y = r === 2 ? H - 0.24 : r + 0.95; if (!inside(c - 1) || !o(c - 1, r)) out.push(['bend', at(X(c) - C3 / 2 + (c ? 0.05 : 0.24), y, 0)]); if (!inside(c + 1) || !o(c + 1, r)) out.push(['bend', at(X(c) + C3 / 2 - (c < 2 ? 0.05 : 0.24), y, 0, 1, 1, 0, Math.PI)]); }
    }
  }
  if (door >= 0) out.push(['leaf', at(X(door) - C3 / 2 + 0.06, 0, 0), 'leaf']); return out;
}

// ---- drawing many ------------------------------------------------------------------------------------------------------------
const models = new Map();
/** The merged meshes of one part, in wood, stone or iron: [{ geometry, material }]. */
export function modelOf(part, m = 0) {
  const key = part + '/' + m; let l = models.get(key); if (l) return l; const g = new THREE.Group(), q = new THREE.Group(); g.add(q); made = m; BUILD[part](q); made = 0; g.updateMatrixWorld(true); mergeStatic(g, { ink: false }); l = [];
  g.traverse((n) => { if (n.isMesh && !n.userData.isOutline && !n.userData.lkShadow) l.push({ geometry: n.geometry, material: n.material }); }); models.set(key, l); return l;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
class Batch {
  constructor(scene, part, m) { this.scene = scene; this.parts = modelOf(part, m); this.room = 0; this.meshes = []; this.n = 0; }
  size(n) {
    if (n > this.room) { this.room = Math.max(32, Math.ceil(n * 1.5)); for (const m of this.meshes) { m.removeFromParent(); m.dispose(); }
      this.meshes = this.parts.map(({ geometry, material }) => { const m = new THREE.InstancedMesh(geometry, material, this.room); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.userData.noOutline = true; m.count = 0; this.scene.add(m); return m; }); }
    this.n = n; for (const m of this.meshes) { m.count = n; m.visible = n > 0; }
  }
  set(i, matrix) { for (const m of this.meshes) m.setMatrixAt(i, matrix); }
  flush() { for (const m of this.meshes) m.instanceMatrix.needsUpdate = true; }
}
const RISE = 0.26, SHAKE = 0.3, FALL = 1.15, FAR = 170;
const back = (k) => { const c = 1.9, q = k - 1; return 1 + (c + 1) * q * q * q + c * q * q; };      // a little too far, then home

const _w = new THREE.Matrix4(), _t = new THREE.Matrix4(), DOOR_NEAR = 2.1, NONE = [];
/** Draws the pieces of a grid: one instanced batch for each part and material. */
export class Stand {
  constructor(scene) { this.scene = scene; this.batches = new Map(); this.list = new Map(); this.falling = []; this.stale = true; this.at = { x: 1e9, z: 0 }; this.moving = new Set(); this.doors = new Set(); }
  batch(key) { let b = this.batches.get(key); if (!b) { const [part, m] = key.split('/'); this.batches.set(key, (b = new Batch(this.scene, part, +m))); } return b; }
  /** key: any name that stays with the piece. rise: play it going up. */
  add(key, p, rise) {
    const [x, y, z] = centre(p), v = { p, x, y, z, yaw: yawOf(p), t: rise ? 0 : RISE, shake: 0, shown: false, open: 0, seed: rnd(x * 0.7 + z * 1.3 + y) };
    v.parts = partsOf(p).map(([part, m, leaf]) => ({ key: part + '/' + p.m, m, leaf: !!leaf, i: 0 })); for (const [lx, lz, l] of legsOf(p)) v.parts.push({ key: 'post/' + p.m, leg: [lx, lz, l], i: 0 });
    this.list.set(key, v); if (rise) this.moving.add(v); if (v.parts.some((q) => q.leaf)) this.doors.add(v); this.stale = true;
  }
  rename(a, b, p) { const v = this.list.get(a); if (!v) return false; this.list.delete(a); v.p = p; this.list.set(b, v); return true; }
  shake(key) { const v = this.list.get(key); if (v) { v.shake = SHAKE; this.moving.add(v); } }
  drop(key, wait, quiet) { const v = this.list.get(key); if (!v) return; this.list.delete(key); this.moving.delete(v); this.doors.delete(v); this.stale = true; if (!quiet) { v.wait = wait; v.f = 0; this.falling.push(v); } }
  clear() { this.list.clear(); this.moving.clear(); this.doors.clear(); this.falling.length = 0; this.stale = true; }
  matrix(v) {
    let y = v.y, sy = 1, sx = 1, rx = 0, rz = v.p.hurt > MATS[v.p.m].full * 0.45 ? (v.seed > 0.5 ? 0.035 : -0.035) : 0;           // badly hurt: it leans
    if (v.t < RISE) { const k = v.t / RISE, b = back(k); sy = Math.max(0.02, b); y -= (1 - k) * 0.5; sx = 0.86 + 0.14 * b; }
    if (v.shake > 0) { const k = v.shake / SHAKE; rz += Math.sin(v.shake * 60) * 0.03 * k; rx = Math.cos(v.shake * 47) * 0.02 * k; }
    if (v.f > 0) { const f = v.f; y -= f * f * 5.5; rx = (v.seed - 0.5) * 2.6 * f; rz = (rnd(v.seed * 9) - 0.5) * 2.2 * f; sx = sy = f > FALL - 0.35 ? Math.max(0.01, (FALL - f) / 0.35) : 1; }
    _e.set(rx, v.yaw, rz, 'YXZ'); return _w.compose(_p.set(v.x, y, v.z), _q.setFromEuler(_e), _s.set(sx, sy, sx));
  }
  write(v, hot) {
    this.matrix(v);
    for (const q of v.parts) {
      if (q.leg) { const [x, z, l] = q.leg; _t.compose(_p.set(x, v.y - 0.02, z), _q.identity(), _s.set(1, v.f > 0 ? 0.001 : l * Math.min(1, v.t / RISE), 1)); }
      else { _t.multiplyMatrices(_w, q.m); if (q.leaf && v.open) _t.multiply(_m.makeRotationY(v.open * 1.45)); }
      this.batches.get(q.key).set(q.i, _t); if (hot) hot.add(q.key);
    }
  }
  /** folk: where everybody stands, for the doors. */
  update(dt, at, folk = NONE) {
    for (const v of this.falling) { if (v.wait > 0) v.wait -= dt; else v.f += dt; } const was = this.falling.length; if (was) this.falling = this.falling.filter((v) => v.f < FALL); if (this.falling.length !== was) this.stale = true;
    if (Math.hypot(at.x - this.at.x, at.z - this.at.z) > 24) { this.at.x = at.x; this.at.z = at.z; if (this.list.size) this.stale = true; }
    for (const v of this.moving) { v.t = Math.min(RISE, v.t + dt); v.shake = Math.max(0, v.shake - dt); }
    for (const v of this.doors) { let want = 0; for (const f of folk) if (Math.abs(f.y - v.y) < 2 && Math.hypot(f.x - v.x, f.z - v.z) < DOOR_NEAR) want = 1; if (want !== v.open) { const o = v.open; v.open = want ? Math.min(1, o + dt * 5) : Math.max(0, o - dt * 3.2); this.moving.add(v); if ((o === 0 || (o > 0.12 && v.open <= 0.12)) && this.onDoor) this.onDoor(v.x, v.z, !!want); } }
    if (this.stale) {
      this.stale = false; const n = new Map(), show = [];
      for (const v of this.list.values()) { v.shown = Math.hypot(v.x - this.at.x, v.z - this.at.z) < FAR; if (v.shown) show.push(v); } for (const v of this.falling) { v.shown = true; show.push(v); }
      for (const v of show) for (const q of v.parts) { const c = n.get(q.key) || 0; q.i = c; n.set(q.key, c + 1); }
      for (const [key, c] of n) this.batch(key).size(c); for (const [key, b] of this.batches) if (!n.has(key)) b.size(0);
      for (const v of show) this.write(v); for (const b of this.batches.values()) b.flush();
    } else if (this.moving.size || this.falling.length) {
      const hot = new Set(); for (const v of this.moving) if (v.shown) this.write(v, hot); for (const v of this.falling) this.write(v, hot); for (const k of hot) this.batches.get(k).flush();
    }
    for (const v of this.moving) if (v.t >= RISE && v.shake <= 0) this.moving.delete(v);
  }
  get draws() { let n = 0; for (const b of this.batches.values()) for (const m of b.meshes) if (m.visible) n++; return n; }
}
/** Posts down to the ground for a piece that stands on a slope: [x, z, length]. */
function legsOf(p) {
  if (!(p.fl & 1)) return []; const y = p.y / 4, c = p.k === FLOOR || p.k === ROOF ? footprint(p).slice(0, 4) : p.k === WALL ? [footprint(p)[0], footprint(p)[2]] : footprint(p).slice(1), out = [], [cx, , cz] = centre(p);
  for (const [x, z] of c) { const u = x + Math.sign(cx - x) * 0.12, v = z + Math.sign(cz - z) * 0.12, d = y - heightAt(u, v); if (d > 0.12 && d < 6) out.push([u, v, d + 0.25]); } return out;
}

/** The see-through piece in front of the hero. */
export class Ghost {
  constructor(scene) {
    this.g = new THREE.Group(); this.g.visible = false; scene.add(this.g); this.kinds = {}; this.key = '';
    this.good = new THREE.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: 0.34, depthWrite: false, toneMapped: false }); this.bad = new THREE.MeshBasicMaterial({ color: '#ff6f5e', transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false });
    for (const k of [WALL, FLOOR, RAMP, ROOF]) { const q = new THREE.Group(); for (const { geometry } of modelOf(k)) { const n = new THREE.Mesh(geometry, this.good); n.userData.noOutline = true; n.renderOrder = 5; q.add(n); } this.kinds[k] = q; q.visible = false; this.g.add(q); }
    this.t = 0; this.mark = new THREE.Mesh(BOX, this.good); this.mark.userData.noOutline = true; this.mark.renderOrder = 6; this.mark.visible = false; scene.add(this.mark);
  }
  /** Shows one cell of a wall or floor, or nothing. */
  cell(p, c) {
    this.mark.visible = !!p; if (!p) return; const [x, y, z] = centre(p), u = (c % 3 + 0.5) * C3 - h, r = Math.floor(c / 3), m = this.mark;
    if (p.k === FLOOR) { m.position.set(x + u, y, z + (r + 0.5) * C3 - h); m.scale.set(C3, 0.3, C3); } else { m.position.set(p.r ? x : x + u, y + r + 0.5, p.r ? z + u : z); m.scale.set(p.r ? 0.42 : C3, 1, p.r ? C3 : 0.42); }
  }
  show(p, ok, dt) {
    this.g.visible = !!p; if (!p) { this.key = ''; return; } const [x, y, z] = centre(p), key = [p.k, p.i, p.j, p.y, p.r].join(), q = this.kinds[p.k];
    if (key !== this.key) { this.key = key; this.t = 0; for (const k in this.kinds) this.kinds[k].visible = +k === p.k; } this.t = Math.min(1, this.t + dt * 9);
    const s = 0.94 + 0.06 * this.t; this.g.position.set(x, y + 0.01, z); this.g.rotation.y = yawOf(p); this.g.scale.set(s, s, s + (p.k === WALL ? 0.04 : 0)); for (const n of q.children) n.material = ok ? this.good : this.bad;
  }
}
