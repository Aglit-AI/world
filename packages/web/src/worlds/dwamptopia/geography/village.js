// =============================================================================
// Lumenreach — anime/env/village.js
// Dwampville out of kit pieces: 2 m wall bays, tiled roofs, timber corners, small paper lanterns on a thin rope.
// Every piece stands on the footprint world.js already uses for its colliders. All of it is merged into one mesh per material at the end.
// villagePiece(type, x, y, z, yaw, data) -> local light positions [[x, y, z, colour?]…], or null when the caller should draw its own.
// =============================================================================
import * as THREE from 'three';
import { unifyModel, mergeStatic, ShadowMesh, slotMat, pairMat, addInk } from '../../../characters/look/cohesion.js';
import { lin } from '../../../characters/look/palette.js';
import { model } from '../../../rendering/environment/kit.js';
import { addBench } from '../../earth/benches.js';
import { lifeKinds } from './lanternlife.js';
import { chapelKinds } from '../settlements/chapel/model.js';
import { vikKinds } from '../settlements/vik/house.js';
import { cafeKinds } from '../settlements/cafe/house.js';

const root = new THREE.Group(); root.name = 'lanternrest'; const lamps = []; let ground = null, count = 0;
/** [x, y, z, strength] of every chimney that smokes; known after closeVillage. */
export const chimneys = [], flues = [];
export function openVillage(g) { ground = g; }

// ---------- small builders ----------
/** One kit piece in group g. rot in degrees; s = scale number or [x, y, z]. */
function piece(g, key, x, y, z, rot = 0, s = 1, o = {}) {
  const building = /^(wall|corner|door|window|shutters|roof|gable|chimney|balcony|stairs|stone_)/.test(key), m = model(key, o.lod ?? (/^(roof_|chimney|doorframe)/.test(key) ? 1 : 0));
  unifyModel(m, { kind: o.kind || (building ? 'building-piece' : 'prop'), region: 'meadow', ink: false, ground, slots: o.slots, accent: o.accent || 0 });
  m.position.set(x, y, z); m.rotation.set(o.rx || 0, rot * Math.PI / 180, o.rz || 0); if (typeof s === 'number') m.scale.setScalar(s); else m.scale.set(...s); g.add(m);
  if (key === 'bench') { m.updateWorldMatrix(true, false); addBench(root, m.matrixWorld); }
  if (/^(wall_|window|door_|shutters|gable|vine|bush|plant)/.test(key)) m.traverse((c) => { c.userData.lkNoInk = true; });   // small parts sit inside a frame that already has its line
  return m;
}
const BOX = new THREE.BoxGeometry(1, 1, 1), cyl = new Map();
const mat = (slot) => slotMat(slot === 'timber' || slot === 'stone' || slot.startsWith('roof') ? 'building' : 'prop', slot, { ground: slot === 'stone' ? ground : null });
function box(g, slot, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) { const m = new THREE.Mesh(BOX, typeof slot === 'string' ? mat(slot) : slot); m.scale.set(w, h, d); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; }
function tube(g, slot, rt, rb, h, x, y, z, seg = 8, rx = 0, rz = 0) { const k = [rt, rb, h, seg].join(); let c = cyl.get(k); if (!c) cyl.set(k, c = new THREE.CylinderGeometry(rt, rb, h, seg)); const m = new THREE.Mesh(c, typeof slot === 'string' ? mat(slot) : slot); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; g.add(m); return m; }
function turned(g, slot, pts, seg, x, y, z) { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), seg), typeof slot === 'string' ? mat(slot) : slot); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; }
const start = (x, y, z, yaw) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; root.add(g); return g; };

// paper lanterns: a small ribbed barrel that glows with the clock's window level
const PAPER_COL = { gold: ['#ffdc94', '#c9906e'], coral: ['#ffb09a', '#b06a80'], lilac: ['#d6c4f6', '#8d7bb8'] }, paper = {};
function lanternMat(c) { if (!paper[c]) { paper[c] = pairMat('prop', PAPER_COL[c], { emissive: [0.001, 0.001, 0.001 * (c.length + 1)] }); lamps.push([paper[c].userData.look.u.uEmis.value, lin(PAPER_COL[c][0])]); } return paper[c]; }
const LANTERN_PTS = [[0.04, -0.5], [0.24, -0.5], [0.36, -0.34], [0.33, -0.25], [0.42, -0.1], [0.38, 0], [0.42, 0.1], [0.33, 0.25], [0.36, 0.34], [0.24, 0.5], [0.04, 0.5]]; let lanternGeo = null;
function lantern(g, x, y, z, s = 0.42, c = 'gold') {
  lanternGeo ||= new THREE.LatheGeometry(LANTERN_PTS.map((p) => new THREE.Vector2(...p)), 9); const m = new THREE.Mesh(lanternGeo, lanternMat(c)); m.scale.set(s * 0.82, s, s * 0.82); m.position.set(x, y, z); g.add(m);
  tube(g, 'timber', 0.10 * s * 2, 0.12 * s * 2, 0.10 * s, x, y + 0.53 * s, z, 7); tube(g, 'timber', 0.10 * s * 2, 0.08 * s * 2, 0.08 * s, x, y - 0.53 * s, z, 7); tube(g, 'rope', 0.008, 0.008, 0.45 * s, x, y + 0.78 * s, z, 4);
}
/** Lamplight follows the clock. level 0..1 */
export function lightVillage(level) { for (const [v, c] of lamps) v.set(c[0], c[1], c[2]).multiplyScalar(0.12 + 1.35 * level); }

// ---------- houses ----------
const STYLE = {
  elder_hall: { st: 2, sh: 3.35, low: 'stone', roof: 'roof2', ridge: 'x', nx: 7, vines: 1 }, kettle_inn: { st: 2, sh: 3.0, low: 'stone', roof: 'roof3', ridge: 'x', nx: 5, dormers: 2, vines: 1 },
  smithy: { st: 1, sh: 3.5, low: 'stone', roof: 'roof', ridge: 'x', nx: 5 }, house_a: { st: 1, sh: 3.3, low: 'plaster', roof: 'roof4', ridge: 'x', dormers: 1, vines: 1 }, house_b: { st: 2, sh: 2.95, low: 'stone', roof: 'roof', ridge: 'z' },
  house_f: { st: 1, sh: 2.8, low: 'stone', roof: 'roof4', ridge: 'x', vines: 1 }, house_g: { st: 1, sh: 3.25, low: 'plaster', roof: 'roof3', ridge: 'x', dormers: 1, vines: 1 },
  house_c: { st: 2, sh: 2.85, low: 'plaster', roof: 'roof2', ridge: 'z', dormers: 1 }, house_d: { st: 2, sh: 2.8, low: 'stone', roof: 'roof3', ridge: 'z', vines: 1 }, house_e: { st: 2, sh: 2.95, low: 'plaster', roof: 'roof4', ridge: 'z', vines: 1 },
};
const hashOf = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
function flowerBox(g, x, y, z, rot, acc) { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = rot * Math.PI / 180; g.add(q); box(q, 'timber', 1.25, 0.2, 0.28, 0, 0, 0.22); for (let i = -1; i <= 1; i++) piece(q, 'bush_flowers', i * 0.38, 0.06, 0.24, i * 70 + 20, [0.26, 0.24, 0.2], { kind: 'bush', lod: 1, accent: (acc + 3) % 3 }); }
function house(b, g) {
  const S = STYLE[b.id] || STYLE.house_a, hs = hashOf(b.id), W = b.w - 0.9, D = b.d - 0.9, nx = S.nx || Math.max(3, Math.round(W / 2.05)), nz = Math.max(3, Math.round(D / 2.05)), bw = W / nx, bd = D / nz, y0 = 0.32, sy = S.sh / 3.0, slots = { MI_RoundTiles: S.roof }, lights = [];
  piece(g, 'stone_platform', 0, -0.5, 0, 0, [W / 2 + 0.22, y0 + 0.5, D / 2 + 0.22]); roofs.push({ g, hx: W / 2 + 0.8, hz: D / 2 + 0.8 });
  const smith = b.kind === 'smithy', hall = b.kind === 'hall', di = hall || smith || b.kind === 'inn' ? (nx - 1) / 2 : 1 + (hs % 2), at = (key, u, side, s, extra = 0, lod = 0) => {   // side 0 front, 1 right, 2 back, 3 left; u = bay
    const f = side % 2 === 0, n = f ? nx : nz, w = f ? bw : bd, c = (u - (n - 1) / 2) * w, rot = [0, 90, 180, -90][side], off = extra * w / 2, x = side === 0 ? c + off : side === 2 ? -c - off : side === 1 ? W / 2 : -W / 2, z = side === 0 ? D / 2 : side === 2 ? -D / 2 : side === 1 ? -c - off : c + off;
    return piece(g, key, x, y0 + s * S.sh, z, rot, [w / 2, sy, 1], { lod }); };
  for (let s = 0; s < S.st; s++) for (let side = 0; side < 4; side++) for (let u = 0; u < (side % 2 ? nz : nx); u++) {
    const n = side % 2 ? nz : nx, stone = s === 0 && S.low === 'stone', base = stone ? 'wall_stone' : 'wall_plaster', plain = stone ? 'wall_stone' : s === 0 ? 'wall_plaster_base' : 'wall_plaster_grid', r = (hs >> (u + side * 3 + s * 5)) & 3;
    if (side === 0 && s === 0 && u === di) { at(base + '_door', u, side, s); at(stone ? 'doorframe_stone' : 'doorframe_wood', u, side, s, 0, 1); const key = smith ? 'door_plank' : hall || b.kind === 'inn' ? 'door_glazed' : 'door_plank'; at(key, u, side, s, -0.51 * 2 / 2, key === 'door_plank' ? 1 : 0); continue; }
    const window = side === 0 ? (u + di) % 2 === 1 || nx < 5 && u !== di : side === 2 ? u % 2 === 1 : u === (n >> 1) || (n > 4 && r === 1), wide = side === 0 ? !(s === 1 && u === di) : r !== 2;
    if (window) { const k = wide ? 'wide' : 'thin'; at(`${base}_window_${k}`, u, side, s); at('window_' + k, u, side, s); if (wide && (side === 0 || r === 3)) at('shutters_wide', u, side, s);
      if (side === 0 && s === 0 && !smith) flowerBox(g, (u - (nx - 1) / 2) * bw, y0 + 0.95 * sy, D / 2 + 0.05, 0, hs + u); } else at(plain, u, side, s);
  }
  for (let s = 0; s < S.st; s++) for (const [cx, cz, r] of [[1, 1, -90], [1, -1, 0], [-1, -1, 90], [-1, 1, 180]]) piece(g, 'corner_wood_wide', cx * W / 2, y0 + s * S.sh, cz * D / 2, r, [1.15, sy, 1.15]);
  // roof in its own frame: ridge along local Z, +X slope turned to the front when the ridge runs across
  const top = y0 + S.st * S.sh, R = new THREE.Group(); R.position.y = top; g.add(R); const across = S.ridge === 'x', X = across ? D : W, L = across ? W : D; if (across) R.rotation.y = -Math.PI / 2; const kx = X / 6, ky = Math.min(1.18, 0.55 + kx * 0.48);
  const parts = L > 13 ? 2 : 1, len = L / parts, rk = len / 8 > 0.9 ? 'roof_6x8' : 'roof_6x6', rl = rk === 'roof_6x8' ? 8 : 6;
  for (let i = 0; i < parts; i++) piece(R, rk, 0, 0, (i - (parts - 1) / 2) * len, 0, [kx, ky, len / rl], { slots });
  piece(R, 'gable_6', 0, 0, L / 2, 0, [kx, ky, 1]); piece(R, 'gable_6', 0, 0, -L / 2, 180, [kx, ky, 1]);
  const rise = 4.38 * ky, half = X / 2 * 1.117, yAt = (x) => rise * (1 - Math.abs(x) / half);
  // what feet and hands find up there (climb/): walls, roof, chimney: [x, z, width, depth, heights above the foot of the house]
  const lift = 0.15 + Math.max(0, rise - 4.55) * 0.35;                 // the tiles lie this much above the plain slope (measured in the game); at the gables it ends with the wall, or its overhang would stop a climber
  lights.tops = [[0, 0, W, D, { h: top, kind: 'wall' }], across ? [0, 0, L + 0.02, half * 2, { lo: top - 0.3, h: top + lift, ridge: 'x', rise }] : [0, 0, half * 2, L + 0.02, { lo: top - 0.3, h: top + lift, ridge: 'z', rise }]];
  { const cx = -X * 0.27, cz = (hs % 2 ? 1 : -1) * L * 0.22, w = smith ? 1.5 : 0.95; lights.tops.push([across ? -cz : cx, across ? cx : cz, w, w, { lo: top, h: top + yAt(cx) + 1.5, kind: 'wall' }]); }
  if (hall) lights.tops.push([0, D / 2 - 2.2, 6.57, 6.9, { lo: top - 0.3, h: top + 0.35, ridge: 'z', rise: 4.1 }]);
  if (smith) lights.tops.push([0, D / 2 + 1.55, 8.2, 3.1, { lo: 2.5, h: 3.05 }]);
  { const cx = -X * 0.27, cz = (hs % 2 ? 1 : -1) * L * 0.22; piece(R, 'chimney', cx, yAt(cx) - 0.75, cz, 0, smith ? [1.7, 1.25, 1.7] : [1.05, 1, 1.05]); if (smith || b.kind === 'inn' || hs % 4) { const f = new THREE.Object3D(); f.position.set(cx, yAt(cx) + 1.7, cz); R.add(f); flues.push([f, smith ? 1.35 : 1]); } if (smith) lights.push([0, 1.6, D / 2 + 0.5, '#ff8a3a']); }
  for (let i = 0; i < (S.dormers || 0); i++) piece(R, 'roof_dormer', X * 0.20, yAt(X * 0.20) - 0.75, S.dormers === 1 ? L * 0.04 : (i ? 1 : -1) * L * 0.24, 0, [1.1, 1, 1], { slots });
  if (hall) {        // a cross wing over the entrance, with the porch in front of it
    const wing = new THREE.Group(); wing.position.set(0, top, D / 2 - 3.1); g.add(wing); piece(wing, 'roof_6x6', 0, 0, 0.9, 0, [0.98, 0.94, 1.15], { slots }); piece(wing, 'gable_6', 0, 0, 3.72, 0, [0.98, 0.94, 1]);
    for (const s of [-1, 1]) for (let q = 0; q < 2; q++) { piece(g, 'corner_wood_wide', s * 2.9, y0 + q * S.sh, D / 2 + 0.62, 0, [1.4, sy, 1.4]); } box(g, 'timber', 6.1, 0.24, 0.26, 0, top - 0.05, D / 2 + 0.62); box(g, 'timber', 6.1, 0.2, 0.22, 0, y0 + S.sh, D / 2 + 0.62);
    piece(g, 'roof_porch', 0, y0 + 2.62, D / 2 + 0.55, 0, [1.25, 1, 1.35], { slots }); for (const s of [-1, 1]) { piece(g, 'banner_a', s * 3.0, y0 + S.sh + 1.35, D / 2 + 0.78, -90, 1.05); lantern(g, s * 1.75, y0 + 2.35, D / 2 + 1.5, 0.5); lights.push([s * 1.75, y0 + 2.35, D / 2 + 1.5]); }
    piece(g, 'stone_platform', 0, -0.49, D / 2 + 1.3, 0, [2.6, 0.55, 1.35]);
  } else if (smith) {
    for (let i = 0; i < 4; i++) piece(g, 'roof_lean_to', (i - 1.5) * 2.05, 2.75, D / 2 + 0.05, 0, [1.03, 0.9, 2.1]); for (const s of [-1, 0, 1]) tube(g, 'timber', 0.11, 0.13, 2.75, s * 3.9, 1.35, D / 2 + 2.95); box(g, 'timber', 8.2, 0.16, 0.16, 0, 2.68, D / 2 + 2.95);
    piece(g, 'weapon_stand', -W / 2 + 1.5, 0.02, D / 2 + 1.0, 20, 1, { lod: 1 }); piece(g, 'barrel', W / 2 - 0.6, 0.02, D / 2 + 1.0, 0, 1.15, { lod: 1 }); box(g, pairMat('prop', ['#ff9a54', '#c9583c'], { emissive: [1.7, 0.42, 0.08] }), 1.0, 0.55, 0.1, -bw, y0 + 1.3, D / 2 + 0.16);
    box(g, 'stone', 1.7, 0.9, 0.5, -bw, y0 + 0.45, D / 2 + 0.25); lantern(g, 2.2, 2.35, D / 2 + 1.8, 0.46); lights.push([2.2, 2.35, D / 2 + 1.8]);
  } else {
    const dx = (di - (nx - 1) / 2) * bw; piece(g, 'roof_porch', dx, y0 + 2.55, D / 2 + 0.02, 0, [0.72, 0.62, 0.95], { slots }); box(g, 'stone', 1.7, y0, 0.9, dx, y0 / 2 - 0.04, D / 2 + 0.6); lights.step = [dx, D / 2 + 0.6, 1.7, 0.9]; lantern(g, dx + 1.0, y0 + 1.95, D / 2 + 0.55, 0.42); box(g, 'timber', 0.06, 0.06, 0.55, dx + 1.0, y0 + 2.42, D / 2 + 0.32); lights.push([dx + 1.0, y0 + 1.95, D / 2 + 0.55]);
    if (b.kind === 'inn') { piece(g, 'bench', -W * 0.31, 0.02, D / 2 + 0.75, 0, 1); piece(g, 'table', W * 0.33, 0.02, D / 2 + 2.0, 90, 0.95, { lod: 1 }); piece(g, 'barrel_apples', W * 0.45, 0.02, D / 2 + 0.6, 0, 1.05, { lod: 1 }); piece(g, 'banner_b', W / 2 - 0.4, y0 + S.sh + 0.7, D / 2 + 0.12, -90, 0.95); lantern(g, dx - 1.0, y0 + 1.95, D / 2 + 0.55, 0.42); lights.push([dx - 1.0, y0 + 1.95, D / 2 + 0.55]); box(g, 'timber', 0.06, 0.06, 0.55, dx - 1.0, y0 + 2.42, D / 2 + 0.32); }
  }
  for (const [bx, bz, bs] of [[-W / 2 - 0.55, D * 0.32, 1], [-W / 2 - 0.5, -D * 0.22, 0.8], [W / 2 + 0.55, -D * 0.30, 1], [W * 0.28, -D / 2 - 0.55, 0.9], [-W * 0.30, -D / 2 - 0.5, 1.05]]) piece(g, 'bush_flowers', bx, -0.08, bz, bx * 70 + bz * 31, bs * 0.78, { kind: 'bush', lod: 1, accent: (hs + Math.round(bx + bz) + 90) % 3 });   // planting against the walls
  if (S.vines) { piece(g, 'vine_hang', -W / 2 - 0.12, y0 + S.sh * S.st - 0.35, (hs % 3 - 1) * 1.6, -90, [1.25, 1.35, 1], { kind: 'plant' }); piece(g, 'vine_hang', W * 0.30, y0 + S.sh * S.st - 0.3, D / 2 + 0.12, 0, [1.1, 0.9, 1], { kind: 'plant' }); }
  return lights;
}
function tower(b, g) {        // twelve-sided observatory: three storeys of wall bays, a domed roof with a brass spyglass
  const r = b.w / 2 - 0.55, n = 12, side = 2 * r * Math.tan(Math.PI / n), lights = [], y0 = 0.35, sh = 3.45; roofs.push({ g, hx: r + 0.8, hz: r + 0.8 }); turned(g, 'stone', [[0, 0.36], [r + 0.55, 0.36], [r + 0.75, 0.1], [r + 0.75, -0.6]], 24, 0, 0, 0);
  for (let s = 0; s < 3; s++) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.sin(a) * r, z = Math.cos(a) * r, d = i * 30, door = s === 0 && i === 0, win = !door && (i + s * 2) % 3 === (s ? 0 : 1), stone = s === 0, base = stone ? 'wall_stone' : 'wall_plaster', sc = [side / 2, sh / 3, 1];
    piece(g, base + (door ? '_door' : win ? '_window_thin' : stone ? '' : '_grid'), x, y0 + s * sh, z, d, sc); if (win) piece(g, 'window_thin', x, y0 + s * sh, z, d, sc); if (door) { piece(g, 'doorframe_stone', x, y0, z, 0, sc, { lod: 1 }); piece(g, 'door_glazed', x - 0.51 * side / 2, y0, z, 0, sc); }
    const c = a + Math.PI / n, rr = r / Math.cos(Math.PI / n); piece(g, 'corner_wood_wide', Math.sin(c) * rr, y0 + s * sh, Math.cos(c) * rr, d + 15, [0.95, sh / 3, 0.95]); }
  const top = y0 + 3 * sh; turned(g, 'timber', [[r + 0.1, -0.15], [r + 0.62, 0], [r + 0.62, 0.3], [r + 0.2, 0.42]], 24, 0, top, 0); const pts = []; for (let i = 0; i <= 9; i++) { const a = i / 9 * Math.PI / 2; pts.push([Math.max(0.02, Math.cos(a) * (r + 0.28)), 0.35 + Math.sin(a) * (r + 0.2) * 0.86]); } turned(g, 'roof', pts, 24, 0, top, 0);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.39; for (let q = 0; q < 6; q++) { const u = (q + 0.5) / 6 * Math.PI / 2, R1 = (r + 0.3); const m = box(g, 'brass', 0.16, 0.10, R1 * 0.29, Math.sin(a) * Math.cos(u) * R1, top + 0.35 + Math.sin(u) * (r + 0.24) * 0.86, Math.cos(a) * Math.cos(u) * R1); m.rotation.order = 'YXZ'; m.rotation.set(Math.PI / 2 - u * 0.94 + Math.PI, a, 0); } }
  const s = new THREE.Group(); s.position.set(0, top + r * 0.62, r * 0.62); s.rotation.x = 0.92; g.add(s); box(s, 'glassDay', 1.7, 0.5, 1.7, 0, 0.1, 0); tube(s, 'brass', 0.24, 0.32, 2.7, 0, 1.4, 0, 12); tube(s, 'brass', 0.40, 0.36, 0.45, 0, 2.7, 0, 12); tube(s, 'iron', 0.34, 0.34, 0.14, 0, 1.6, 0, 12);
  turned(g, 'brass', [[0.02, 1.5], [0.05, 0.9], [0.22, 0.62], [0.08, 0.4], [0.14, 0]], 8, 0, top + (r + 0.2) * 0.86 + 0.3, 0); lights.push([0, top + r * 0.86 + 1.4, 0, '#c9b8ff']);
  for (const q of [-1, 1]) { lantern(g, q * 1.15, y0 + 2.05, r + 0.62, 0.44, 'lilac'); box(g, 'timber', 0.06, 0.06, 0.6, q * 1.15, y0 + 2.52, r + 0.36); lights.push([q * 1.15, y0 + 2.05, r + 0.62, '#c9b8ff']); } box(g, 'stone', 2.2, 0.34, 1.2, 0, 0.15, r + 0.75); lights.step = [0, r + 0.75, 2.2, 1.2]; piece(g, 'vine_hang', Math.sin(2.1) * (r + 0.08), y0 + 2 * sh, Math.cos(2.1) * (r + 0.08), 120, [1.2, 1.7, 1], { kind: 'plant' }); return lights;
}
function watchpost(b, g) {
  const W = b.w - 1.4, y0 = 0.25, k = W / 4, sh = 3.1; piece(g, 'stone_platform', 0, -0.5, 0, 0, [W / 2 + 0.2, y0 + 0.5, W / 2 + 0.2]);
  for (let side = 0; side < 4; side++) for (let u = 0; u < 2; u++) { const c = (u - 0.5) * 2 * k, rot = [0, 90, 180, -90][side], x = side === 0 ? c : side === 2 ? -c : side === 1 ? W / 2 : -W / 2, z = side === 0 ? W / 2 : side === 2 ? -W / 2 : side === 1 ? -c : c; piece(g, side === 1 && u ? 'wall_stone_window_thin' : 'wall_stone', x, y0, z, rot, [k, sh / 3, 1]); if (side === 1 && u) piece(g, 'window_thin', x, y0, z, rot, [k, sh / 3, 1]); const f = 0.13; piece(g, 'balcony', x * (1 + f) - (side % 2 ? Math.sign(x) * 1 : 0), y0 + sh + 0.1, z * (1 + f) - (side % 2 ? 0 : Math.sign(z) * 1), rot, [k * (1 + f), 1, 1]); }
  box(g, 'timber', W + 0.75, 0.2, W + 0.75, 0, y0 + sh + 0.02, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { piece(g, 'corner_stone', sx * W / 2, y0, sz * W / 2, sx > 0 ? (sz > 0 ? -90 : 0) : sz > 0 ? 180 : 90, [1, sh / 3, 1], { lod: 1 }); piece(g, 'corner_wood_wide', sx * W * 0.5, y0 + sh, sz * W * 0.5, 0, [1.1, 0.95, 1.1]); }
  piece(g, 'roof_4x4', 0, y0 + sh + 2.82, 0, 0, [k * 1.06, 0.95, k * 1.06], { slots: { MI_RoundTiles: 'roof2' } }); lantern(g, 0, y0 + sh + 2.05, 0, 0.6);
  for (const s of [-1, 1]) box(g, 'timber', 0.09, sh + 1.0, 0.09, s * 0.34, (sh + 0.6) / 2, W / 2 + 0.62, 0, -0.13); for (let i = 1; i < 9; i++) box(g, 'timber', 0.66, 0.06, 0.07, 0, i * 0.4, W / 2 + 0.62 + (sh / 2 - i * 0.4 + 0.3) * 0.13); const L = [[0, y0 + sh + 2.0, 0]]; L.tops = [[0, 0, W + 0.75, W + 0.75, { lo: y0 + sh - 0.1, h: y0 + sh + 0.12 }], [0, 0, W * 1.25, W * 1.25, { lo: y0 + sh + 2.7, h: y0 + sh + 2.85, ridge: 'z', rise: 3.45 }]]; return L;
}
function stall(b, g) { for (const s of [-1, 1]) piece(g, 'stall', s * b.w * 0.235, 0, -0.2, 0, [1.0, 1.02, 1.5], { lod: 0, slots: s > 0 === (hashOf(b.id) % 2 > 0) ? { MI_Banner: 'clothAlt' } : undefined }); piece(g, 'farm_crate_apple', -1.0, 0.98, 0.15, 8, 0.95, { lod: 1 }); piece(g, 'farm_crate_carrot', 0.75, 0.98, 0.1, -12, 0.95, { lod: 1 }); piece(g, 'crate', b.w / 2 + 0.55, 0.03, -0.5, 24, 0.9, { lod: 1 }); piece(g, 'sack', b.w / 2 + 0.4, 0, 0.5, 60, 0.95, { lod: 1 }); lantern(g, 0, 1.85, 0.75, 0.36, 'coral'); return [[0, 1.85, 0.75]]; }
function well(b, g) {
  turned(g, 'stone', [[1.05, 0.9], [1.05, 1.0], [1.42, 1.0], [1.45, 0.86], [1.30, 0.80], [1.34, 0.42], [1.38, 0.0], [1.52, -0.3]], 18, 0, 0, 0); turned(g, pairMat('prop', ['#5a93c4', '#3f5f98'], {}), [[0.01, 0], [1.08, 0]].reverse(), 18, 0, 0.72, 0); for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { const a = (i + j * 0.5) / 9 * Math.PI * 2; box(g, 'stone', 0.72, 0.34, 0.12, Math.sin(a) * 1.33, 0.2 + j * 0.42, Math.cos(a) * 1.33, a); }
  for (const s of [-1, 1]) box(g, 'timber', 0.17, 2.5, 0.17, s * 1.2, 1.95, 0); tube(g, 'timber', 0.07, 0.07, 2.5, 0, 2.55, 0, 8, 0, Math.PI / 2); tube(g, 'rope', 0.014, 0.014, 0.9, 0.15, 2.1, 0, 5); piece(g, 'bucket', 0.15, 1.42, 0, 0, 1.1); piece(g, 'roof_4x4', 0, 3.1, 0, 90, [0.52, 0.36, 0.74], { slots: { MI_RoundTiles: 'roof3' } }); return [];
}
function lampPost(g, h) { tube(g, 'timber', 0.055, 0.085, h, 0, h / 2, 0, 7); tube(g, 'stone', 0.17, 0.24, 0.34, 0, 0.1, 0, 8); box(g, 'timber', 0.72, 0.06, 0.06, 0.28, h - 0.28, 0); box(g, 'timber', 0.42, 0.05, 0.05, 0.16, h - 0.46, 0, 0, 0, 0.85); tube(g, 'brass', 0.02, 0.07, 0.12, 0, h + 0.05, 0, 7); lantern(g, 0.55, h - 0.72, 0, 0.5); return [[0.55, h - 0.72, 0]]; }

const KINDS = {
  hall: house, inn: house, smithy: house, house, tower, watchpost, stall, well,
  post: (d, g) => lampPost(g, d.h || 4.6),
  bench: (d, g) => { piece(g, 'bench', 0, 0, 0, 0, [0.72, 0.9, 1]); return []; },
  planter: (d, g) => { turned(g, 'stone', [[0.55, 0.5], [0.72, 0.5], [0.76, 0.42], [0.66, 0.34], [0.60, 0], [0.62, -0.2]], 14, 0, 0, 0); for (let i = 0; i < 4; i++) piece(g, 'bush_flowers', Math.cos(i * 1.57) * 0.27, 0.42, Math.sin(i * 1.57) * 0.27, i * 77, 0.42, { kind: 'bush', lod: 1, accent: d.i % 3 }); return []; },
  // round flower bed: a low ring of stones round dark soil, a ring of flowers and one bush in the middle
  flowerbed: (d, g) => { turned(g, 'stone', [[1.1, 0.24], [1.3, 0.24], [1.36, 0.16], [1.36, 0], [1.3, -0.2]], 18, 0, 0, 0); turned(g, pairMat('prop', ['#7a5a44', '#5a3e34'], {}), [[0.01, 0.2], [1.12, 0.2]].reverse(), 18, 0, 0, 0);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; piece(g, 'bush_flowers', Math.cos(a) * 0.78, 0.2, Math.sin(a) * 0.78, i * 61, 0.4, { kind: 'bush', lod: 1, accent: i % 3 }); } piece(g, 'bush_flowers', 0, 0.2, 0, 20, 0.6, { kind: 'bush', lod: 1, accent: 1 }); return []; },
  barrels: (d, g) => { piece(g, 'barrel', 0, 0, 0.1, 30, 1.1, { lod: 1 }); piece(g, 'crate_big', 0.2, 0, -1.0, 17, 0.72); piece(g, 'crate', 0.15, 0.76, -1.0, 46, 0.62, { lod: 1 }); piece(g, 'sack', -0.62, 0, -0.55, 80, 0.85, { lod: 1 }); return []; },
  garden: (d, g) => { for (const s of [-1, 1]) for (let i = 0; i < 2; i++) piece(g, 'fence_wood', s * 1.9, 0, (i - 0.5) * 2.2, 90, [1.1, 1, 1]); piece(g, 'fence_wood', -0.95, 0, -2.2, 0, [0.95, 1, 1]); piece(g, 'fence_wood', 0.95, 0, -2.2, 0, [0.95, 1, 1]);
    for (let r = -1; r <= 1; r++) { box(g, pairMat('prop', ['#a07a5c', '#6d4c5c'], {}), 0.72, 0.14, 3.7, r * 1.1, 0.03, 0); for (let i = 0; i < 4; i++) piece(g, r ? 'plant_low' : 'bush_flowers', r * 1.1, 0.08, -1.4 + i * 0.93, i * 83 + r * 40, r ? 0.75 : 0.42, { kind: r ? 'plant' : 'bush', lod: r ? 0 : 1, accent: 0 }); } return []; },
  gate: (d, g) => { const L = []; for (const s of [-1, 1]) { tube(g, 'timber', 0.17, 0.22, 5.2, s * 2.9, 2.3, 0, 10); turned(g, 'stone', [[0.24, 0.55], [0.38, 0.5], [0.46, 0], [0.5, -0.4]], 12, s * 2.9, 0, 0); box(g, 'timber', 0.14, 0.14, 1.0, s * 2.9, 4.55, 0); lantern(g, s * 1.7, 3.55, 0, 0.56, s > 0 ? 'gold' : 'coral'); L.push([s * 1.7, 3.55, 0]); }
    box(g, 'timber', 6.9, 0.2, 0.22, 0, 4.15, 0); box(g, 'timber', 7.2, 0.24, 0.3, 0, 4.78, 0); for (let i = 0; i < 4; i++) for (const s of [0, 180]) piece(g, 'roof_lean_to', (i - 1.5) * 2.0, 4.72, 0, s, [1, 0.62, 0.72]); box(g, 'timber', 8.2, 0.12, 0.2, 0, 5.38, 0); turned(g, 'brass', [[0.02, 0.24], [0.24, 0.05], [0.24, -0.05], [0.02, -0.24]], 5, 0, 4.47, 0.02); return L; },
  // thin rope with a few small lanterns between two points. d: { ax, az, bx, bz, i, dy }, y = height of the first end, dy = how much higher the other is
  garland: (d, g) => { const N = 14, P = []; for (let s = 0; s <= N; s++) { const t = s / N; P.push(new THREE.Vector3(d.ax + (d.bx - d.ax) * t, (d.dy || 0) * t - Math.sin(t * Math.PI) * 0.62, d.az + (d.bz - d.az) * t)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 28, 0.011, 4), mat('rope')); g.add(m);
    const L = [], n = Math.max(3, Math.round(Math.hypot(d.ax - d.bx, d.az - d.bz) / 2.1)); for (let s = 1; s < n; s++) { const t = s / n, q = [d.ax + (d.bx - d.ax) * t, (d.dy || 0) * t - Math.sin(t * Math.PI) * 0.62 - 0.32, d.az + (d.bz - d.az) * t], c = ['gold', 'gold', 'coral', 'gold', 'lilac'][(s + d.i) % 5]; lantern(g, q[0], q[1], q[2], 0.27, c); L.push([...q, c === 'gold' ? '#ffd27a' : c === 'coral' ? '#ff9ab0' : '#c9b8ff', 1]); } return L; },
  stone: (d, g) => { const m = piece(g, 'stepping_round', 0, -0.02, 0, d.r * 57, [d.s, 0.75, d.s], { kind: 'prop', lod: 1, slots: { PathRocks: 'stone' } }); m.children.forEach((c) => { c.userData.lkNoInk = true; }); return []; },
};
Object.assign(KINDS, lifeKinds({ piece, box, tube, turned, lantern, mat }), chapelKinds({ piece, box, tube, turned, lantern, mat }));
Object.assign(KINDS, vikKinds({ piece, box, tube, turned, lantern, mat, flue: (g, x, y, z, s) => { const f = new THREE.Object3D(); f.position.set(x, y, z); g.add(f); flues.push([f, s]); } }));   // The Open Secret
Object.assign(KINDS, cafeKinds({ piece, box, tube, turned, lantern, flue: (g, x, y, z, s) => { const f = new THREE.Object3D(); f.position.set(x, y, z); g.add(f); flues.push([f, s]); } }));   // Seb's Cafe
export function villagePiece(type, x, y, z, yaw = 0, data = {}) { const f = KINDS[type]; if (!f || !ground) return null; const g = start(x, y, z, yaw); count++; return f(data, g); }

/** All casters in one mesh: the sun then needs one draw for the whole village instead of one per material. */
function oneShadow() {
  const list = root.children.filter((c) => c.isMesh && c.castShadow); let nv = 0, ni = 0, vo = 0, io = 0;
  for (const m of list) { nv += m.geometry.attributes.position.count; ni += m.geometry.index.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), I = new Uint32Array(ni);
  for (const m of list) { const g = m.geometry, c = g.attributes.position.count, q = g.index.array; P.set(g.attributes.position.array, vo * 3); N.set(g.attributes.normal.array, vo * 3); for (let k = 0; k < g.index.count; k++) I[io + k] = q[k] + vo; vo += c; io += g.index.count; if (m.userData.lkShadow) m.removeFromParent(); else m.castShadow = false; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); root.add(new ShadowMesh(g));
}
/** Houses' footprints and roof tops, so the camera boom can tell a roof from open sky. */
const roofs = [];
/** Highest roof over (x, z), or -Infinity when no house stands there. */
export function roofTop(x, z) {
  let y = -Infinity;
  for (const r of roofs) { if (r.g || r.y <= y) continue; const dx = x - r.x, dz = z - r.z, lx = dx * r.c - dz * r.s, lz = dx * r.s + dz * r.c; if (Math.abs(lx) < r.hx && Math.abs(lz) < r.hz) y = r.y; }
  return y;
}
/** Merge everything. Returns { group, ink } for distance culling. */
export function closeVillage(scene) { if (!count) return null; root.updateMatrixWorld(true); for (const r of roofs) if (r.g) { r.x = r.g.position.x; r.z = r.g.position.z; r.c = Math.cos(r.g.rotation.y); r.s = Math.sin(r.g.rotation.y); r.y = new THREE.Box3().setFromObject(r.g).max.y; r.g = null; } for (const [f, s] of flues) { const e = f.matrixWorld.elements; chimneys.push([e[12], e[13], e[14], s]); f.removeFromParent(); } mergeStatic(root, { ink: true }); oneShadow(); scene.add(root); root.traverse((n) => { n.matrixAutoUpdate = false; n.userData.noOutline = true; }); root.updateMatrixWorld(true); return { group: root, ink: root.children.find((c) => c.userData.isOutline) }; }
