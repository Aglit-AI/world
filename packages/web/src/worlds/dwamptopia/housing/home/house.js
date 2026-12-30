// =============================================================================
// World — home/house.js
// Houses on Lamplea: built from the village kit in 2 m bays, walked into through open doorways, and opened towards the camera while
// somebody is inside. The plot holds the record; this file only draws it, blocks the walls and offers the house tools.
// =============================================================================
import * as THREE from 'three';
import { unifyModel, mergeStatic, slotMat, pairMat, addInk } from '../../../../characters/look/cohesion.js';
import { lin } from '../../../../characters/look/palette.js';
import { model } from '../../../../rendering/environment/kit.js';
import { part, mergeGeometries } from '../../../../rendering/toon.js';
import { G } from '../../../../core.js';
import { HOUSE, HOUSE_WORDS, EXTRAS, HOMES } from './catalog.js';
import { WALL_IN, WALL_OUT, eachBay, bayAt, sideLen, isDoor, mainDoor, houseIn, houseOut, resizeBays } from './rules.js';
import { kitHas } from './kitset.js';
import { join, veil, paintIn } from './pieces.js';
import { warmHouse } from './warmth.js';
import * as tend from './tend.js';
import { h as el, btn, row, side, padPanel, dropSide } from './panel.js';

const SH = 3.0, IN = -0.33, HALF_PI = Math.PI / 2;
let home = null, scene = null, root = null, stage = null, ground = null, kit = true, time = 0;
const views = new Map();                                      // house number -> what is drawn for it
export let active = null;                                     // the house the hero is in, or null
let shownOpen = 0, askT = 0, prebuilt = 0;

// ---------- small builders ----------
const BOX = new THREE.BoxGeometry(1, 1, 1);
function piece(g, key, x, y, z, rot = 0, s = 1, o = {}) {
  const building = /^(wall|corner|door|window|shutters|roof|gable|chimney|balcony|stairs|stone_)/.test(key), m = model(key, o.lod ?? (/^(roof_|chimney|doorframe|door_plank)/.test(key) ? 1 : 0));
  unifyModel(m, { kind: o.kind || (building ? 'building-piece' : 'prop'), region: 'meadow', ink: false, ground, slots: o.slots, accent: o.accent || 0 });
  m.position.set(x, y, z); m.rotation.set(0, rot * Math.PI / 180, 0); if (typeof s === 'number') m.scale.setScalar(s); else m.scale.set(...s); g.add(m);
  if (/^(wall_|window|door_|shutters|gable|vine|bush|plant)/.test(key)) m.traverse((c) => { c.userData.lkNoInk = true; }); return m;
}
const mat = (slot) => slotMat(slot === 'timber' || slot === 'stone' || slot === 'plaster' || slot.startsWith('roof') ? 'building' : 'prop', slot, { ground: slot === 'stone' ? ground : null });
function box(g, slot, w, h, d, x, y, z, ry = 0, rx = 0) { const m = new THREE.Mesh(BOX, typeof slot === 'string' ? mat(slot) : slot); m.scale.set(w, h, d); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); m.castShadow = true; g.add(m); return m; }

// painted by vertex colour: floors and inner walls of one house share one material, which warms up when lamps are lit
const rooms = [];
function roomMat(i) { return rooms[i] ||= pairMat('building', [[1, 1, 1], [0.60, 0.50, 0.72]], { vertexColors: true, detail: 0, emissive: [0.0002 * (i + 1), 0.0001, 0.0001] }); }
// a paper lantern like the ones in the village
let lampGeo = null; const lampPair = ['#ffdc94', '#c9906e']; let lampMat = null;
function lampAt(g, x, y, z, s = 0.42) {
  lampGeo ||= new THREE.LatheGeometry([[0.03, -0.5], [0.22, -0.46], [0.36, -0.2], [0.38, 0.08], [0.26, 0.36], [0.05, 0.5]].map((p) => new THREE.Vector2(...p)), 9); lampMat ||= pairMat('prop', lampPair, { emissive: [0.0013, 0.0011, 0.0007] });
  const m = new THREE.Mesh(lampGeo, lampMat); m.scale.set(s * 0.85, s, s * 0.85); m.position.set(x, y, z); g.add(m); box(g, 'brass', s * 0.36, s * 0.14, s * 0.36, x, y + s * 0.52, z); box(g, 'brass', s * 0.2, s * 0.12, s * 0.2, x, y - s * 0.54, z);
}

// ---------- one house, in its own frame: x right, z front, y = 0 on its ground ----------
const WALLS = [['wall_plaster', 'wall_plaster', 'wall_plaster_grid'], ['wall_plaster_base', 'wall_plaster', 'wall_plaster'], ['wall_plaster_grid', 'wall_plaster', 'wall_plaster_grid'], ['wall_stone', 'wall_stone', 'wall_plaster']];   // ground wall, stem of the pieces with openings, upper wall
const HOLE = { D: [-0.62, 0.62, 0, 2.42], o: [-0.62, 0.62, 0, 2.42], W: [-0.62, 0.62, 1.08, 2.66], n: [-0.38, 0.38, 1.08, 2.54] };
const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();

function innerWall(parts, b, c, paper) {      // plain painted boards behind the kit wall, with a skirting and a rail
  const rot = [0, HALF_PI, Math.PI, -HALF_PI][b.s], put = (x0, x1, y0, y1, col, thick = 0.05, off = 0) => { if (x1 - x0 < 0.01 || y1 - y0 < 0.01) return; const lx = (x0 + x1) / 2, lz = IN - off, s = Math.sin(rot), k = Math.cos(rot); parts.push(part(BOX, col, { x: b.x + lx * k + lz * s, y: (y0 + y1) / 2, z: b.z - lx * s + lz * k, ry: rot, sx: x1 - x0, sy: y1 - y0, sz: thick })); };
  const hole = HOLE[c], wood = '#9a6a50', top = 2.98;
  if (!hole) put(-1, 1, 0, top, paper); else { put(-1, hole[0], 0, top, paper); put(hole[1], 1, 0, top, paper); put(hole[0], hole[1], hole[3], top, paper); put(hole[0], hole[1], 0, hole[2], paper); const f = 0.09; put(hole[0] - f, hole[0], hole[2], hole[3] + f, wood, 0.09, 0.02); put(hole[1], hole[1] + f, hole[2], hole[3] + f, wood, 0.09, 0.02); put(hole[0] - f, hole[1] + f, hole[3], hole[3] + f, wood, 0.09, 0.025); if (hole[2] > 0) put(hole[0] - f - 0.05, hole[1] + f + 0.05, hole[2] - 0.08, hole[2], wood, 0.2, 0.06); }
  const floorGap = hole && hole[2] === 0; for (const [a, z] of floorGap ? [[-1, hole[0] - 0.09], [hole[1] + 0.09, 1]] : [[-1, 1]]) { put(a, z, 0, 0.17, wood, 0.09, 0.012); }
  put(-1, 1, 2.80, 2.98, wood, 0.12, 0.03);
}
// Each board, stone or woven mat holds its hue across rebuilds and room expansions.
const floorAccents = [['#d69e6d', '#e7c28e'], ['#7b4840', '#a66647'], ['#909ab2', '#b4b7b3'], ['#babc76', '#dfcc90']];
function floorParts(h) {
  const accents = floorAccents[h.floor];
  const parts = [], X = h.w - 0.05, Z = h.d - 0.05, rnd = (a, b) => { const v = Math.sin(a * 12.9 + b * 78.2) * 43758.5; return v - Math.floor(v); }, flat = (x0, x1, z0, z1, col, y = 0.045) => parts.push(part(BOX, col, { x: (x0 + x1) / 2, y: y / 2 - 0.05, z: (z0 + z1) / 2, sx: x1 - x0, sy: y + 0.1, sz: z1 - z0 }));
  const base = HOUSE_WORDS.floors[h.floor][1]; flat(-X, X, -Z, Z, shade(base, 0.52), 0.03);
  const tint = (i, k) => {
    const pick = rnd(i + 37, k + 19);
    return pick < 0.22 ? accents[0] : pick > 0.78 ? accents[1] : base;
  };
  if (h.floor < 2) { const n = Math.round(2 * Z / 0.36), t = 2 * Z / n; for (let i = 0; i < n; i++) { let x = -X; for (let k = 0; x < X - 0.01; k++) { const l = k ? 2.2 : 0.8 + rnd(i, 1) * 1.6, e = X - x - l < 0.5 ? X : x + l; flat(x + 0.012, e - 0.012, -Z + i * t + 0.012, -Z + (i + 1) * t - 0.012, shade(tint(i, k), 0.90 + 0.17 * rnd(i, k + 3))); x = e; } } }
  else if (h.floor === 2) { const n = Math.round(2 * Z / 0.8), t = 2 * Z / n; for (let i = 0; i < n; i++) { let x = -X; for (let k = 0; x < X - 0.01; k++) { const l = k ? 0.7 + rnd(i, k) * 0.5 : 0.35 + rnd(i, 9) * 0.6, e = X - x - l < 0.35 ? X : x + l; flat(x + 0.02, e - 0.02, -Z + i * t + 0.02, -Z + (i + 1) * t - 0.02, shade(tint(i, k), 0.90 + 0.18 * rnd(i, k + 5))); x = e; } } }
  else { const nx = h.w, nz = h.d; for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const x0 = -X + i * 2 * X / nx, z0 = -Z + k * 2 * Z / nz, x1 = x0 + 2 * X / nx, z1 = z0 + 2 * Z / nz, along = (i + k) % 2; flat(x0 + 0.01, x1 - 0.01, z0 + 0.01, z1 - 0.01, '#487367', 0.042); const straw = tint(i, k); for (let q = 0; q < 8; q++) { const a = 0.09 + q * 0.228, c = shade(straw, 0.93 + 0.1 * rnd(i * 9 + k, q)); if (along) flat(x0 + a, x0 + a + 0.216, z0 + 0.08, z1 - 0.08, c, 0.05); else flat(x0 + 0.08, x1 - 0.08, z0 + a, z0 + a + 0.216, c, 0.05); } } }
  return parts;
}
function flowerBox(g, x, y, z, rot, acc) { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = rot * Math.PI / 180; g.add(q); box(q, 'timber', 1.25, 0.2, 0.28, 0, 0, 0.22); if (kit) for (let i = -1; i <= 1; i++) piece(q, 'bush_flowers', i * 0.38, 0.06, 0.24, i * 70 + 20, [0.26, 0.24, 0.2], { kind: 'bush', lod: 1, accent: (acc + 3) % 3 }); }

const HAS = Object.fromEntries(EXTRAS.map(([id, , bit]) => [id, bit]));
/** Everything about one house as separate groups: floor, four sides (each with its two corner posts), four low stubs, and what lies on top. */
function construct(h) {
  const W = h.w, D = h.d, has = (k) => (h.add & HAS[k]) !== 0, [low, stem, high] = WALLS[h.wall], out = { floor: new THREE.Group(), sides: [], stubs: [], top: new THREE.Group(), leaves: [] }, paper = HOUSE_WORDS.papers[h.paper][1], M = roomMat(h.i - 1), door = mainDoor(h);
  const bake = (g, parts) => { if (!parts.length) return; for (const p of parts) p.deleteAttribute('uv'); const m = new THREE.Mesh(mergeGeometries(parts), M); m.castShadow = false; m.receiveShadow = true; m.userData.lkNoInk = true; g.add(m); };
  bake(out.floor, floorParts(h));
  for (let s = 0; s < 4; s++) { out.sides.push(new THREE.Group()); out.stubs.push(new THREE.Group()); }
  const inner = [[], [], [], []], corner = [[1, 1, -90], [1, -1, 0], [-1, -1, 90], [-1, 1, 180]];
  for (let s = 0; s < 4; s++) for (const c of [corner[(s + 3) % 4], corner[s]]) { const [cx, cz, r] = c; if (kit) piece(out.sides[s], h.wall === 3 ? 'corner_wood_wide' : 'corner_wood_wide', cx * W, 0, cz * D, r, [1.2, 1.03, 1.2]); else box(out.sides[s], 'timber', 0.34, 3.05, 0.34, cx * W, 1.52, cz * D); box(out.stubs[s], 'timber', 0.36, 0.72, 0.36, cx * W, 0.36, cz * D); }
  eachBay(h, (b, c) => {
    const g = out.sides[b.s], rot = [0, 90, 180, -90][b.s], at = (key, up = 0, o) => piece(g, key, b.x, up, b.z, rot, [1, up ? SH / 3 : 1, 1], o), ry = rot * Math.PI / 180, off = (lx, lz) => [b.x + lx * Math.cos(ry) + lz * Math.sin(ry), b.z - lx * Math.sin(ry) + lz * Math.cos(ry)], slab = (T, slot, w, hh, d, lx, y, lz) => { const [x, z] = off(lx, lz); return box(T, slot, w, hh, d, x, y, z, ry); };
    if (c === 'a') { slab(g, 'timber', 2, 0.10, 0.12, 0, 0.95, -0.1); slab(g, 'timber', 2, 0.08, 0.08, 0, 0.5, -0.1); for (let i = 0; i < 5; i++) slab(g, 'timber', 0.07, 0.95, 0.07, -0.8 + i * 0.4, 0.48, -0.1); for (const e of [-0.98, 0.98]) slab(g, 'timber', 0.2, 3.0, 0.2, e, 1.5, -0.1); slab(g, 'timber', 2, 0.26, 0.26, 0, 2.9, -0.1); }
    else if (kit) {
      if (c === 'w') at(low); else if (c === 'D' || c === 'o') { at(stem + '_door'); at(h.wall === 3 || c === 'o' ? 'doorframe_stone' : 'doorframe_wood', 0, { lod: 1 }); } else { const k = c === 'W' ? 'wide' : 'thin'; at(`${stem}_window_${k}`); at('window_' + k); if (has('shutters')) at('shutters_' + k); }
    } else { const H = HOLE[c], slot = h.wall === 3 ? 'stone' : 'plaster', bar = (x0, x1, y0, y1) => { if (x1 > x0 && y1 > y0) slab(g, slot, x1 - x0, y1 - y0, 0.34, (x0 + x1) / 2, (y0 + y1) / 2, -0.11); }; if (!H) bar(-1, 1, 0, 3); else { bar(-1, H[0], 0, 3); bar(H[1], 1, 0, 3); bar(H[0], H[1], H[3], 3); bar(H[0], H[1], 0, H[2]); if (H[2]) slab(g, 'glassDay', H[1] - H[0], H[3] - H[2], 0.06, 0, (H[2] + H[3]) / 2, -0.1); } }
    slab(g, 'timber', 2, 0.06, 0.48, 0, 3.03, -0.13);
    if (c !== 'a') innerWall(inner[b.s], b, c, paper);
    if (!isDoor(c)) { slab(g, 'stone', 2.02, 0.30, 0.14, 0, 0.09, 0.13); slab(out.stubs[b.s], c === 'a' || h.wall === 2 ? 'timber' : h.wall ? 'stone' : 'plaster', 2, 0.46, 0.34, 0, 0.23, -0.12); slab(out.stubs[b.s], 'timber', 2.02, 0.07, 0.42, 0, 0.49, -0.12); } else for (const e of [-0.81, 0.81]) { slab(out.stubs[b.s], h.wall ? 'stone' : 'plaster', 0.38, 0.46, 0.34, e, 0.23, -0.12); slab(out.stubs[b.s], 'timber', 0.4, 0.07, 0.42, e, 0.49, -0.12); }
    if (isDoor(c)) { slab(out.floor, 'stone', 1.5, 0.16, 0.75, 0, -0.02, 0.42); if (c === 'D' && kit) { const q = piece(new THREE.Group(), 'door_plank', 0, 0, 0, 0, 1), p = new THREE.Group(); p.add(q); q.traverse((m) => { m.userData.lkNoInk = false; }); const [x, z] = off(-0.51, -0.06); p.position.set(x, 0, z); p.rotation.y = ry; p.userData = { ry, x, z, side: b.s }; mergeStatic(p); out.leaves.push(p); } }
    if (has('boxes') && c === 'W' && b.s === (door ? door.s : 0)) { const [x, z] = off(0, 0.05); flowerBox(g, x, 0.95, z, rot, h.i + b.u); }
    // upper storey: shut above doors, windows where there are windows
    if (h.s > 1) { const up = c === 'W' || c === 'n' ? c : isDoor(c) ? 'n' : 'w', T = out.top, rt = [0, 90, 180, -90][b.s]; if (kit) { const base = high === 'wall_plaster_grid' ? 'wall_plaster' : high; if (up === 'w') piece(T, high, b.x, SH, b.z, rt); else { const k = up === 'W' ? 'wide' : 'thin'; piece(T, `${base}_window_${k}`, b.x, SH, b.z, rt); piece(T, 'window_' + k, b.x, SH, b.z, rt); if (has('shutters')) piece(T, 'shutters_' + k, b.x, SH, b.z, rt); } } else slab(T, 'plaster', 2, SH, 0.34, 0, SH * 1.5, -0.11); }
  });
  for (let s = 0; s < 4; s++) bake(out.sides[s], inner[s]);
  // ---- on top
  const T = out.top, top = h.s * SH + 0.02; if (h.s > 1) for (const [cx, cz, r] of corner) { if (kit) piece(T, 'corner_wood_wide', cx * W, SH, cz * D, r, [1.2, 1, 1.2]); else box(T, 'timber', 0.34, SH, 0.34, cx * W, SH * 1.5, cz * D); } if (h.s > 1) for (let s = 0; s < 4; s++) { const f = s % 2 === 0; box(T, 'timber', f ? 2 * W + 0.3 : 0.2, 0.18, f ? 0.2 : 2 * D + 0.3, s === 1 ? W + 0.06 : s === 3 ? -W - 0.06 : 0, SH + 0.02, s === 0 ? D + 0.06 : s === 2 ? -D - 0.06 : 0); }
  const R = new THREE.Group(); R.position.y = top; T.add(R); const across = h.ridge === 0, X = across ? 2 * D : 2 * W, L = across ? 2 * W : 2 * D, kx = X / 6, ky = Math.min(1.12, 0.52 + kx * 0.46), slots = { MI_RoundTiles: ['roof', 'roof2', 'roof3', 'roof4'][h.roof] }; if (across) R.rotation.y = -HALF_PI;
  if (kit) { const rk = L > 7 ? 'roof_6x8' : 'roof_6x6', rl = L > 7 ? 8 : 6; piece(R, rk, 0, 0, 0, 0, [kx, ky, L / rl], { slots }); piece(R, 'gable_6', 0, 0, L / 2 - 0.02, 0, [kx, ky, 1]); piece(R, 'gable_6', 0, 0, -L / 2 + 0.02, 180, [kx, ky, 1]); }
  else for (const s of [-1, 1]) { const m = box(R, slots.MI_RoundTiles, X * 0.78, 0.16, L + 1, s * X * 0.27, X * 0.30, 0); m.rotation.set(0, 0, -s * 0.84); }
  const rise = 4.38 * ky, half = X / 2 * 1.117, yAt = (x) => rise * (1 - Math.abs(x) / half);
  if (has('chimney')) { const cx = -X * 0.25, cz = -L * 0.24; if (kit) piece(R, 'chimney', cx, yAt(cx) - 0.75, cz, 0, [1.05, 1, 1.05]); else box(R, 'stone', 0.8, 2.4, 0.8, cx, yAt(cx) + 0.4, cz); const v = new THREE.Vector3(cx, yAt(cx) + 2.3, cz); if (across) v.applyAxisAngle(new THREE.Vector3(0, 1, 0), -HALF_PI); out.smoke = [v.x, v.y + top, v.z]; }
  if (has('dormer') && kit) piece(R, 'roof_dormer', X * 0.18, yAt(X * 0.18) - 0.78, L > 5 ? L * 0.14 : 0, 0, [1.0, 0.95, 0.95], { slots });
  if (has('vines') && kit) { const z = across ? D : L / 2, x = across ? 0 : 0; piece(T, 'vine_eave', -W + 1.1, top - 0.35, D + 0.35, 180, [1, 0.8, 0.8], { kind: 'plant' }); piece(T, 'vine_hang', W + 0.16, top - 0.4, -D * 0.4, 90, [1.1, 1.0, 1], { kind: 'plant' }); }
  // ---- at the door
  if (door) {
    const s = door.s, g = out.sides[s], rot = [0, 90, 180, -90][s], q = new THREE.Group(); q.position.set(door.x, 0, door.z); q.rotation.y = rot * Math.PI / 180; g.add(q); const n = sideLen(h, s), right = door.u < n - 1 ? 1 : -1;
    if (has('porch')) { if (kit) piece(q, 'roof_porch', 0, 2.55, 0.02, 0, [0.80, 0.55, 1.05], { slots }); else box(q, slots.MI_RoundTiles, 2.2, 0.14, 1.5, 0, 2.8, 0.75, 0, 0.25); for (const e of [-1, 1]) { box(q, 'timber', 0.13, 2.6, 0.13, e * 1.08, 1.25, 1.35); } box(q, 'stone', 2.5, 0.12, 1.5, 0, 0.0, 0.85); out.porch = { x: door.x, z: door.z, s }; }
    if (has('lamp')) { const lx = right * 0.98; box(q, 'timber', 0.07, 0.07, 0.5, lx, 2.42, 0.3); lampAt(q, lx, 2.08, 0.5, 0.4); const a = rot * Math.PI / 180; out.lamp = [door.x + lx * Math.cos(a) + 0.5 * Math.sin(a), 2.08, door.z - lx * Math.sin(a) + 0.5 * Math.cos(a)]; }
    if (has('balcony') && h.s > 1) { const deck = new THREE.Group(); deck.position.set(door.x, SH, door.z); deck.rotation.y = q.rotation.y; T.add(deck); box(deck, 'timber', 2.1, 0.14, 1.15, 0, 0.02, 0.62); if (kit) piece(deck, 'balcony', 0, 0.1, 0.1, 0, 1); for (const e of [-1, 1]) { box(deck, 'timber', 0.09, 0.09, 1.0, e * 1.0, 1.08, 0.6); box(deck, 'timber', 0.07, 1.0, 0.07, e * 1.0, 0.6, 0.6); box(deck, 'timber', 0.1, 0.1, 1.1, e * 0.8, -0.35, 0.45, 0, 0.75); } }
  }
  if (has('awning')) { const s = ((door ? door.s : 0) + 1) % 4, n = sideLen(h, s), g = out.sides[s], q = new THREE.Group(), a = s * HALF_PI; q.rotation.y = a; const dd = s % 2 ? W : D; g.add(q); q.position.set(Math.sin(a) * dd, 0, Math.cos(a) * dd); if (kit) for (let i = 0; i < n; i++) piece(q, 'roof_lean_to', (i - (n - 1) / 2) * 2, 2.35, 0.06, 0, [1, 0.62, 1.25]); else box(q, 'timber', n * 2, 0.1, 1.9, 0, 2.7, 0.95, 0, 0.3); for (const e of [-1, 1]) box(q, 'timber', 0.13, 2.4, 0.13, e * (n - 0.15), 1.15, 1.72); box(q, 'timber', n * 2, 0.12, 0.12, 0, 2.32, 1.72); out.awning = { s, n, dd }; }
  return out;
}
const still = (g) => { g.traverse((n) => { n.matrixAutoUpdate = false; n.updateMatrix(); n.raycast = () => {}; n.userData.noOutline = true; }); return g; };
const spec = (h) => [h.i, h.w, h.d, h.s, h.wall, h.roof, h.ridge, h.floor, h.paper, h.bays, h.add].join();
/** The whole house as one group with one mesh per material. */
function buildClosed(h) { const c = construct(h), g = new THREE.Group(); g.name = 'house'; for (const q of [c.floor, ...c.sides, c.top]) g.add(q); mergeStatic(g); const o = new THREE.Group(); o.add(g); still(g); for (const l of c.leaves) o.add(l); return { group: o, body: g, leaves: c.leaves, lamp: c.lamp, porch: c.porch, awning: c.awning, smoke: c.smoke }; }
/** The same house in nine parts (floor, four sides, four low walls), joined to few draws; veil() lowers a side. */
function buildOpen(h) { const c = construct(h), g = new THREE.Group(), parts = [c.floor, ...c.sides, ...c.stubs]; g.name = 'open house'; for (const q of parts) mergeStatic(q); const set = join(parts.map((group) => ({ group }))); g.add(...set); for (const q of parts) for (const m of q.children) if (m.geometry) m.geometry.dispose(); return { group: g, set, cut: [null, null, null, null] }; }
// all closed houses are drawn together; the one that is open, carried or changed is left out
let town = [], veiled = new Set();
function joinTown() { for (const m of town) { m.geometry.dispose(); m.removeFromParent(); } const l = [...views.values()]; town = l.length ? join(l.map((v) => ({ group: v.closed.body, m: new THREE.Matrix4().makeRotationY(v.h.q * HALF_PI).setPosition(home.X0 + v.h.x, v.h.y, home.Z0 + v.h.z) }))) : []; l.forEach((v, n) => { v.n = n; }); for (const m of town) root.add(m); for (const i of [...veiled]) if (views.has(i)) veil(town, views.get(i).n, true); else veiled.delete(i); }
function hideBody(i, hide) { const v = views.get(i); if (!v || veiled.has(i) === hide) return; if (hide) veiled.add(i); else veiled.delete(i); veil(town, v.n, hide); }
const free = (g) => { g.traverse((n) => { if (n.isMesh && n.geometry && !n.geometry.userData.lkHide && n.geometry !== BOX && n.geometry !== lampGeo) n.geometry.dispose(); }); g.removeFromParent(); };

function place(v) { const h = v.h; for (const g of [v.closed.group, v.open && v.open.group]) if (g) { g.position.set(home.X0 + h.x, h.y, home.Z0 + h.z); g.rotation.y = h.q * HALF_PI; g.updateMatrixWorld(true); } }
function sync() {
  const now = new Set(); for (const h of home.plot.houses) { now.add(h.i); let v = views.get(h.i); const k = spec(h); if (v && v.key !== k) { drop(v); views.delete(h.i); v = null; } if (!v) { v = { key: k, h, closed: buildClosed(h), open: null, n: 0 }; v.closed.body.removeFromParent(); views.set(h.i, v); root.add(v.closed.group); } v.h = h; place(v); }
  for (const [i, v] of views) if (!now.has(i)) { drop(v); views.delete(i); if (active === i) active = null; }
  joinTown();
}
function drop(v) { free(v.closed.group); free(v.closed.body); if (v.open) free(v.open.group); v.open = null; }
function openOf(v) { if (!v.open) { v.open = buildOpen(v.h); root.add(v.open.group); v.open.group.visible = false; place(v); } return v.open; }

// ---------- plan: which house is seen open, and which walls are low ----------
let wantOpen = 0;                                             // set by the tools: the house being furnished
export const lookInside = (i) => { wantOpen = i || 0; };
/** The house that is drawn open now, or 0. */
export const openNow = () => shownOpen;
/** Is wall s of the open house lowered? */
export const lowered = (s) => { const v = views.get(shownOpen); return !!(v && v.open && v.open.cut[s]); };
function setOpen(i) { if (i === shownOpen) return; const a = views.get(shownOpen), b = views.get(i); if (a) { hideBody(a.h.i, false); for (const l of a.closed.leaves) l.visible = true; if (a.open) a.open.group.visible = false; } shownOpen = b ? i : 0; if (b) { openOf(b).group.visible = true; hideBody(i, true); b.open.cut.fill(null); cutaway(b); } const d = home.part('decor'); if (d && d.openHouse) d.openHouse(shownOpen); }
function cutaway(v) {
  const c = G.three.camera.position, h = v.h, t = home.tending, px = t ? home.X0 + h.x : G.player.pos.x, pz = t ? home.Z0 + h.z : G.player.pos.z; let dx = c.x - px, dz = c.z - pz; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; let any = false;
  for (let s = 0; s < 4; s++) { const a = (h.q + s) * HALF_PI, k = dx * Math.sin(a) + dz * Math.cos(a), was = v.open.cut[s], cut = was === null ? k > 0.1 : was ? k > 0.02 : k > 0.19; if (cut !== was) { v.open.cut[s] = cut; veil(v.open.set, 1 + s, cut); veil(v.open.set, 5 + s, !cut); any = true; } }
  if (any) { for (const f of v.closed.leaves) f.visible = !v.open.cut[f.userData.side]; const d = home.part('decor'); if (d && d.wallsMoved) d.wallsMoved(); }
}

// ---------- module calls ----------
export function init(api, ctx) {
  home = api; scene = ctx.scene; stage = ctx.stage; ground = api.land.ground; kit = kitHas('wall_plaster') && kitHas('roof_6x6'); root = new THREE.Group(); root.name = 'homestead houses'; api.land.group.add(root); makeSmoke(); tools();
}
export function setLive(v) { if (!v) { active = null; setOpen(0); } }
export function rebuild(change) { if (change.all || change.houses.length) { sync(); if (!views.has(shownOpen)) shownOpen = 0; else { const i = shownOpen; shownOpen = 0; setOpen(i); } glows(); smokeSpots(); } if (sel && !home.plot.houses.some((h) => h.i === sel)) sel = 0; }
/** Walls as thin boxes; doors leave a gap a hero can walk through. */
export function colliders(add) {
  const mid = (WALL_IN - WALL_OUT) / 2, thick = (WALL_IN + WALL_OUT) / 2; for (const h of home.plot.houses) {
    const wall = (b, from, to) => { const c = (from + to) / 2, tx = b.nz, tz = -b.nx, [x, z] = houseOut(h, b.x + tx * c - b.nx * mid, b.z + tz * c - b.nz * mid); add.box(home.X0 + x, home.Z0 + z, (to - from) / 2, thick, (h.q + b.s) * HALF_PI, 'house', { top: h.y + h.s * SH + 0.02, kind: 'wall' }); };
    // the roof: only for feet and hands (climb/), as construct() draws it. high: it stops nothing on the ground
    { const across = h.ridge === 0, X = across ? 2 * h.d : 2 * h.w, L = across ? 2 * h.w : 2 * h.d, half = X / 2 * 1.117, rise = 4.38 * Math.min(1.12, 0.52 + X / 6 * 0.46), top = h.y + h.s * SH + 0.02; add.box(home.X0 + h.x, home.Z0 + h.z, across ? L / 2 + 0.01 : half, across ? half : L / 2 + 0.01, h.q * HALF_PI, 'house', { lo: top - 0.3, top: top + 0.15 + Math.max(0, rise - 4.55) * 0.35, kind: 'roof', ridge: across ? 'x' : 'z', rise, high: true, inside: true }); }
    for (let s = 0; s < 4; s++) { const n = sideLen(h, s); let run = null; for (let u = 0; u < n; u++) { const b = bayAt(h, s, u), c = h.bays[b.k]; if (isDoor(c)) { if (run) wall(run.b, -1, run.to - 0.38 + 0.0 + 0); wall(b, -1, -0.68); wall(b, 0.68, 1); if (run) run = null; } else if (run) run.to += 2; else run = { b, to: 1 }; if (run && (u === n - 1)) wall(run.b, -1, run.to); } }
    const v = views.get(h.i), post = (x, z, r = 0.1) => { const [a, b] = houseOut(h, x, z); add.circle(home.X0 + a, home.Z0 + b, r, 'house', { top: h.y + 2.5, kind: 'wall' }); }; if (!v) continue;
    if (v.closed.porch) { const p = v.closed.porch, a = p.s * HALF_PI; for (const e of [-1, 1]) post(p.x + e * 1.08 * Math.cos(a) + 1.35 * Math.sin(a), p.z - e * 1.08 * Math.sin(a) + 1.35 * Math.cos(a)); }
    if (v.closed.awning) { const w = v.closed.awning, a = w.s * HALF_PI; for (const e of [-1, 1]) { const lx = e * (w.n - 0.15), lz = w.dd + 1.72; post(lx * Math.cos(a) + lz * Math.sin(a), -lx * Math.sin(a) + lz * Math.cos(a)); } }
  }
}
/** Number of the house around a point of the world, or 0. */
/** On top of the house is not in it. */
const onRoof = (i, y) => { const v = views.get(i); return !!v && y > v.h.y + v.h.s * SH - 0.4; };
export function houseAt(x, z, pad = 0) { const h = home.plot.inHouse(x - home.X0, z - home.Z0, pad); return h ? h.i : 0; }
export function starter() { const v = HOMES[0].v; return { t: 'many', ops: [{ t: 'house', a: 'put', v: { ...v, x: 32, z: 24, q: 2 } }, ...[[33, 21], [34, 18.5], [35.5, 16], [37, 13.5], [38.5, 11], [40, 8.5], [41, 6], [41.5, 4]].map(([x, z]) => ({ t: 'trail', x: x - 1, z, r: 2, p: 1 })), { t: 'pool', x: 20, z: 27, r: 3 }, { t: 'pool', x: 17.5, z: 29, r: 3 }, ...[[1, 121, 98, 4], [10, 137, 98, 0], [2, 131, 100, 6], [30, 137, 98, 0], [3, 80, 116, 0], [45, 108, 82, 8]].map((v) => ({ t: 'item', a: 'put', v: [v[0], v[1], v[2], v[3], 0, 0] }))] }; }

const warm = lin('#ffb066');
export function update(dt) {
  if (!home.shown || !views.size) { if (smoke) smoke.visible = false; return; } time += dt; const p = G.player.pos, look = stage.getLook(), w = look.time ? look.time.window : 0;
  // inside or not, with 0.3 m of patience at the threshold
  let i = active ? houseAt(p.x, p.z, 0.15) : 0; if (i !== active) i = houseAt(p.x, p.z, -0.15); if (home.tending || G.mode === 'title' || onRoof(i, p.y)) i = 0; if ((i || 0) !== (active || 0)) active = i || null; if (active) G.env.indoors = true;
  setOpen(home.tending ? (views.has(wantOpen) ? wantOpen : 0) : active || 0);
  askT -= dt; if (askT <= 0) { askT = 0.25; const c = G.three.camera.position; let near = 0, nd = 9; for (const v of views.values()) { const d = Math.hypot(home.X0 + v.h.x - p.x, home.Z0 + v.h.z - p.z); v.d = Math.hypot(home.X0 + v.h.x - c.x, home.Z0 + v.h.z - c.z); v.closed.group.visible = v.d < 260; if (d < nd) { nd = d; near = v.h.i; } if (v.open && d > 30 && shownOpen !== v.h.i && !home.tending) { free(v.open.group); v.open = null; } } const n = views.get(near); if (n && !n.open && !home.tending && prebuilt !== near) { prebuilt = near; openOf(n); } if (!near) prebuilt = 0; const o = views.get(shownOpen); if (o) cutaway(o); }
  for (const v of views.values()) for (const l of v.closed.leaves) { if (v.d > 60) continue; const u = l.userData, h = v.h, [x, z] = houseOut(h, u.x, u.z), d = Math.hypot(home.X0 + x - p.x, home.Z0 + z - p.z), want = d < 3 || active === h.i ? -1.75 : -0.35; u.a ??= want; if (Math.abs(want - u.a) > 0.003) { u.a += (want - u.a) * (1 - Math.exp(-7 * dt)); l.rotation.y = u.ry + u.a * -1; l.updateMatrixWorld(true); } else if (!u.set) { u.set = true; l.rotation.y = u.ry - u.a; l.updateMatrixWorld(true); } }
  // lamps and rooms follow the clock
  if (lampMat) { const u = lampMat.userData.look.u.uEmis.value, l = lin(lampPair[0]); u.set(l[0], l[1], l[2]).multiplyScalar(0.12 + 1.35 * w); }
  const d = home.part('decor'); for (const v of views.values()) { const m = rooms[v.h.i - 1]; if (!m) continue; const k = w * (0.055 + 0.15 * Math.min(1, (d && d.lampsIn ? d.lampsIn(v.h.i) : 0) * 0.6)); m.userData.look.u.uEmis.value.set(warm[0] * k, warm[1] * k, warm[2] * k); paintIn(v.h.i).userData.look.u.uEmis.value.set(warm[0] * k * 0.6, warm[1] * k * 0.6, warm[2] * k * 0.6); warmHouse(v.h.i, warm, k * 0.9); }
  if (smoke) { smoke.visible = smokeN > 0; smoke.material.uniforms.uT.value = time; smoke.material.uniforms.uPx.value = look.stats && look.stats.pixels ? Math.sqrt(look.stats.pixels / Math.max(0.2, G.three.camera.aspect)) : 900; }
}
/** Light on the ground by the door lamps and through windows. */
export function glows() {
  const list = home.land.contacts.glows, shades = home.land.contacts.things; for (const a of [list, shades]) for (let k = a.length - 1; k >= 0; k--) if (a[k].by === 'house') a.splice(k, 1);
  for (const v of views.values()) { const h = v.h; shades.push({ by: 'house', x: home.X0 + h.x, z: home.Z0 + h.z, hx: h.w, hz: h.d, ry: h.q * HALF_PI, r: 1.1, s: 0.55 }); if (v.closed.lamp) { const [x, z] = houseOut(h, v.closed.lamp[0], v.closed.lamp[2]); list.push({ by: 'house', x: home.X0 + x, z: home.Z0 + z, r: 3.0, s: 0.75 }); } eachBay(h, (b, c) => { if (c !== 'W' && c !== 'n' && !isDoor(c)) return; const [x, z] = houseOut(h, b.x + b.nx * 1.0, b.z + b.nz * 1.0); list.push({ by: 'house', x: home.X0 + x, z: home.Z0 + z, r: 1.5, s: isDoor(c) ? 0.45 : 0.28 }); }); } home.land.repaint();
}
/** World positions of door lamps, for the halo sprites. */
export function lampSpots() { const o = []; for (const v of views.values()) if (v.closed.lamp) { const [x, z] = houseOut(v.h, v.closed.lamp[0], v.closed.lamp[2]); o.push({ x: home.X0 + x, y: v.h.y + v.closed.lamp[1], z: home.Z0 + z, glow: 'gold', s: 1 }); } return o; }

// ---------- chimney smoke: a few soft puffs, one draw for all houses ----------
let smoke = null, smokeN = 0;
function makeSmoke() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uLK: { value: null }, uT: { value: 0 }, uPx: { value: 900 } }, vertexShader: 'attribute vec2 aS; uniform float uT, uPx; varying float vA; void main(){ float t = fract(uT*.11 + aS.x); vec3 p = position + vec3(sin(t*5. + aS.y*6.)*.18 + t*t*1.3, t*2.7, cos(t*4. + aS.y*9.)*.14 + t*t*.7); vec4 v = viewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*v; vA = smoothstep(0., .12, t)*(1. - smoothstep(.45, 1., t))*(1. - smoothstep(70., 110., -v.z)); gl_PointSize = uPx*(.30 + t*.85)/max(-v.z, .5); }',
    fragmentShader: 'uniform vec3 uC; varying float vA; void main(){ vec2 q = gl_PointCoord*2. - 1.; float d = dot(q, q); if (d > 1.) discard; gl_FragColor = vec4(mix(vec3(.62,.60,.72), vec3(.93,.90,.92), smoothstep(.5, -.6, q.y + d*.3)), vA*.42*(1. - d)*(1. - d*.5)); }' }); delete m.uniforms.uLK;
  m.fragmentShader = m.fragmentShader.replace('uniform vec3 uC; ', ''); smoke = new THREE.Points(new THREE.BufferGeometry(), m); smoke.frustumCulled = false; smoke.visible = false; smoke.renderOrder = 3; smoke.userData.noOutline = true; smoke.raycast = () => {}; root.add(smoke);
}
function smokeSpots() { const P = [], S = []; for (const v of views.values()) if (v.closed.smoke) { const c = v.closed.smoke, [x, z] = houseOut(v.h, c[0], c[2]); for (let i = 0; i < 6; i++) { P.push(home.X0 + x, v.h.y + c[1], home.Z0 + z); S.push(i / 6, (i * 0.37 + v.h.i * 0.21) % 1); } } smokeN = P.length / 3; smoke.geometry.dispose(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 2)); smoke.geometry = g; }

// =============================================================================
// THE HOUSE TOOLS
// =============================================================================
let sel = 0, tab = 'size', mark = null, spare = null;         // spare = the model that follows the pointer
const byId = (i) => home.plot.houses.find((h) => h.i === i) || null;
/** The house under the pointer: { h, t, bay } or null. */
export function pickHouse() {
  const r = tend.pointerRay(), o = r.origin, d = r.direction; let best = null; for (const h of home.plot.houses) {
    const a = houseIn(h, o.x - home.X0, o.z - home.Z0), e = houseIn(h, o.x + d.x - home.X0, o.z + d.z - home.Z0), dx = e[0] - a[0], dz = e[1] - a[1], y0 = o.y - h.y, W = h.w + 0.1, D = h.d + 0.1, H = h.s * SH + 0.2; let hit = null;
    const add = (t, s, x, z) => { const y = y0 + d.y * t; if (t > 0 && y > -0.1 && y < H && (!hit || t < hit.t)) hit = { h, t, s, x, z, y }; };
    for (const s of [0, 1, 2, 3]) { const n = [[0, 1], [1, 0], [0, -1], [-1, 0]][s], den = dx * n[0] + dz * n[1]; if (den >= -1e-6) continue; const t = ((s % 2 ? W : D) - (a[0] * n[0] + a[1] * n[1])) / den, x = a[0] + dx * t, z = a[1] + dz * t; if (s % 2 ? Math.abs(z) <= D : Math.abs(x) <= W) add(t, s, x, z); }
    { const t = (H - y0) / d.y, x = a[0] + dx * t, z = a[1] + dz * t; if (t > 0 && Math.abs(x) <= W && Math.abs(z) <= D && (!hit || t < hit.t)) hit = { h, t, s: -1, x, z, y: H }; }
    if (hit && (!best || hit.t < best.t)) best = hit;
  }
  if (best && best.s >= 0) { const h = best.h, s = best.s, n = sideLen(h, s), c = s === 0 ? best.x : s === 2 ? -best.x : s === 1 ? -best.z : best.z, u = Math.max(0, Math.min(n - 1, Math.floor(c / 2 + n / 2))); best.bay = bayAt(h, s, u); } return best;
}
function showSpare(v, x, z, q, bad) {
  const k = spec({ i: 1, ...v }); if (!spare || spare.key !== k) { if (spare) free(spare.group); const b = buildClosed({ i: 4, ...v }); spare = { key: k, group: b.group }; root.add(spare.group); } const pv = home.plot, op = { t: 'house', a: 'put', v: { ...v, x, z, q } }; let y = pv.dryAt(x, z) + 0.25; spare.group.visible = true; spare.group.position.set(home.X0 + x, y, home.Z0 + z); spare.group.rotation.y = q * HALF_PI; spare.group.updateMatrixWorld(true); return op;
}
const hideSpare = () => { if (spare) spare.group.visible = false; };
const set = (v, quiet) => { const h = byId(sel); if (!h) return null; const r = home.apply({ t: 'house', a: 'set', i: sel, v }); if (!r.ok && r.reason && !r.same) tend.say(r.reason, true); else if (r.ok && !quiet) tend.say(tool2Hint(), false); if (r.ok) snd('ui_click'); tend.refresh(); return r; };
const snd = (n) => { const a = G.sys.audio; if (a && a.play) a.play(n); }, tool2Hint = () => 'Changed. Z takes it back.';
let rot = 0, raised = false, held = null, turned = false;                     // held: the house being moved; turned: R was pressed
/** Quarter turn that sets the front door of a house at lot (x, z) looking at the camera, unless the player turned it with R. */
const facing = (x, z) => { if (turned) return rot; const c = G.three.camera.position; return (rot = ((Math.round(Math.atan2(c.x - home.X0 - x, c.z - home.Z0 - z) / HALF_PI) % 4) + 4) % 4); };
function makeMark() { mark = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 0.5), new THREE.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: 0.35, depthTest: false, depthWrite: false })); mark.renderOrder = 19; mark.visible = false; mark.userData.noOutline = true; mark.raycast = () => {}; root.add(mark); }
function showMark(b, h, whole) { if (!mark) makeMark(); if (!h) { mark.visible = false; return; } const [x, z] = whole ? [h.x, h.z] : houseOut(h, b.x - b.nx * 0.1, b.z - b.nz * 0.1); mark.visible = true; mark.position.set(home.X0 + x, h.y + (whole ? h.s * SH / 2 : SH / 2), home.Z0 + z); mark.rotation.y = (h.q + (whole ? 0 : b.s)) * HALF_PI; mark.scale.set(whole ? h.w + 0.3 : 1, whole ? h.s * SH + 0.2 : SH, whole ? (h.d * 2 + 0.6) * 2 : 1); }

function tools() {
  const spin = (d) => { rot = (rot + (d > 0 ? 1 : 3)) % 4; turned = true; }, leave = () => { hideSpare(); showMark(null, null); lookInside(0); dropSide(); }, near = (e) => [Math.round(e.x), Math.round(e.z)];
  const reasonAt = (op) => { const v = home.plot.preview(op); return v.ok ? null : v.reason; };
  tend.registerTool({ id: 'raise', group: 'house', key: 'Digit1', label: 'New house', icon: '<path d="M3 12 12 4l9 8" /><path d="M5 11v9h14v-9L12 5z" fill="#e6b95a"/><path d="M10 20v-6h4v6" fill="#8a5a48"/>', hint: '16 wood per house. Pick a house and place it. R turns it.', options: HOMES.map((q) => ({ label: q.name, swatch: HOUSE_WORDS.roofs[q.v.roof][1] })), enter() { raised = false; turned = false; }, leave,
    preview(e) { const v = HOMES[e.opt].v, [x, z] = near(e); return showSpare(v, x, z, facing(x, z)); }, turn: spin, update(e) { if (!e.hit) hideSpare(); },
    down(e) { const v = HOMES[e.opt].v, [x, z] = near(e), r = home.apply({ t: 'house', a: 'put', v: { ...v, x, z, q: facing(x, z) } }); if (!r.ok) { tend.say(r.reason, true); snd('ui_error'); return; } snd('chest_open'); sel = Math.max(...home.plot.houses.map((h) => h.i)); const last = home.plot.houses.find((h) => h.x === x && h.z === z); if (last) sel = last.i; hideSpare(); raised = true; },
    cancel() { raised = false; }, up() { if (!raised) return; raised = false; setTimeout(() => { if (home.tending) { tend.use('refit'); tend.say('Your house stands. Change it in the panel, or furnish it under Things.', false); } }, 0); } });      // on release: changing tools during a press takes the press back
  tend.registerTool({ id: 'refit', asks: true, group: 'house', key: 'Digit2', label: 'Refit', icon: '<path d="M4 20v-9l8-7 8 7v9z" fill="#f0e3cc"/><path d="M8 13h8M8 17h8"/><circle cx="10" cy="13" r="1.700" fill="#e4766c"/><circle cx="14" cy="17" r="1.700" fill="#5fa58f"/>', hint: 'Press a house to choose it, then change it in the panel.', enter() { if (!byId(sel) && home.plot.houses[0]) sel = home.plot.houses[0].i; if (byId(sel)) goTo(byId(sel)); }, leave, pad: padPanel,
    down() { const q = pickHouse(); if (q) { sel = q.h.i; tend.refresh(); } }, update() { const h = byId(sel); lookInside(h && tab === 'inside' ? sel : 0); }, panel: refitPanel });
  tend.registerTool({ id: 'openings', group: 'house', key: 'Digit3', label: 'Openings', icon: '<path d="M4 21V5h16v16" fill="#f0e3cc"/><path d="M6.500 21v-9h5v9" fill="#8a5a48"/><path d="M14 9h4v5h-4zM16 9v5" fill="#a8e4ff"/>', hint: 'Choose a kind below, then press a stretch of wall.', options: [...HOUSE.bays].map((c, i) => ({ label: HOUSE_WORDS.bays[c], swatch: { w: '#f0e3cc', D: '#8a5a48', W: '#a8e4ff', n: '#7fb8dc', o: '#6a6386', a: '#a9744f' }[c] })), leave,
    update(e) { const q = pickHouse(); showMark(q && q.bay, q && q.bay ? q.h : null); }, down(e) { const q = pickHouse(); if (!q || !q.bay) { tend.say('Press a ground floor wall.', true); return; } const h = q.h, c = HOUSE.bays[e.opt], b = h.bays.slice(0, q.bay.k) + c + h.bays.slice(q.bay.k + 1); if (![...b].some(isDoor)) { tend.say('A house needs a way in. Make another door first.', true); snd('ui_error'); return; } if (b === h.bays) return; sel = h.i; const r = home.apply({ t: 'house', a: 'set', i: h.i, v: { bays: b } }); if (!r.ok) tend.say(r.reason, true); else snd('ui_click'); } });
  tend.registerTool({ id: 'shift', group: 'house', key: 'Digit4', label: 'Shift', icon: '<path d="M7 17V9l5-4 5 4v8z" fill="#e6b95a"/><path d="M1.500 13h4M3.500 11l-2 2 2 2M22.500 13h-4M20.500 11l2 2-2 2M12 23v-4M10 21l2 2 2-2"/>', hint: 'Press a house and drag it. R turns it. What stands inside comes along.', leave() { held = null; leave(); },
    down() { const q = pickHouse(); if (!q) { tend.say('Press a house.', true); return; } held = { h: q.h, dx: null }; rot = q.h.q; sel = q.h.i; },
    preview(e) { if (!held) return null; const h = held.h, [x, z] = near(e); held.at = [x, z]; if (views.get(h.i)) { views.get(h.i).closed.group.visible = false; hideBody(h.i, true); } showSpare({ ...h }, x, z, rot); const op = { t: 'house', a: 'set', i: h.i, v: { x, z, q: rot } }; const no = reasonAt(op); if (no && !(x === h.x && z === h.z && rot === h.q)) tend.say(no, true); return op; },
    held(e) { if (held) this.preview(e); }, turn(d) { if (held) spin(d); else { const q = pickHouse(); if (q) { sel = q.h.i; set({ q: (q.h.q + (d > 0 ? 1 : 3)) % 4 }); } } },
    up(e) { if (!held) return; const h = held.h, [x, z] = near(e); held = null; hideSpare(); const v = views.get(h.i); if (v) { v.closed.group.visible = true; hideBody(h.i, false); } if (x === h.x && z === h.z && rot === h.q) return; const r = home.apply({ t: 'house', a: 'set', i: h.i, v: { x, z, q: rot } }); if (!r.ok) { tend.say(r.reason, true); snd('ui_error'); } else snd('ui_click'); },
    cancel() { if (held && views.get(held.h.i)) { views.get(held.h.i).closed.group.visible = true; hideBody(held.h.i, false); } held = null; hideSpare(); }, update() { if (!held) { const q = pickHouse(); showMark(null, q ? q.h : null, true); } else showMark(null, null); } });
  tend.registerTool({ id: 'takedown', group: 'house', key: 'Digit5', label: 'Take down', icon: '<path d="M4 20v-7l6-6 3 3M20 20v-7l-3-3" fill="none"/><path d="M4 20h16"/><path d="M12 12l5-7M10 14l2-2 2 1.500"/>', hint: 'Press a house to take it down. Its furniture stays.', leave, update() { const q = pickHouse(); showMark(null, q ? q.h : null, true); }, down() { const q = pickHouse(); if (!q) return; const r = home.apply({ t: 'house', a: 'del', i: q.h.i }); if (r.ok) { snd('ui_click'); tend.say('Taken down. Z brings it back.', false); } } });
}
const goTo = (h) => { home.focus.x = home.X0 + h.x; home.focus.z = home.Z0 + h.z; };
function refitPanel(host) {
  const h = byId(sel), box = side(host, 'House'); if (!h) { box.append(el('p', 'dim', home.plot.houses.length ? 'Press a house to choose it.' : 'No house stands here yet. Raise one first.')); return; }
  const n = home.plot.houses.indexOf(h), tabs = el('div', 'tabs'); if (home.plot.houses.length > 1) box.append(row(null, home.plot.houses.map((q, i) => btn('House ' + (i + 1), () => { sel = q.i; goTo(q); tend.refresh(); }, { on: i === n }))));
  for (const [id, label] of [['size', 'Size'], ['walls', 'Walls'], ['roof', 'Roof'], ['extras', 'Extras'], ['inside', 'Inside']]) tabs.append(btn(label, () => { tab = id; tend.refresh(); }, { on: tab === id })); box.append(tabs);
  const step = (label, k, unit) => row(label, [btn('−', () => size(k, -1), { title: label + ' less', off: h[k] <= HOUSE[k][0] }), el('span', 'num', h[k] * 2 + ' ' + unit), btn('+', () => size(k, 1), { title: label + ' more', off: h[k] >= HOUSE[k][1] })]), size = (k, d) => { const w = k === 'w' ? h.w + d : h.w, dd = k === 'd' ? h.d + d : h.d; set({ w, d: dd, bays: resizeBays(h, w, dd) }); };
  const swatches = (list, k) => list.map(([name, c], i) => btn(name, () => set({ [k]: i }), { on: h[k] === i, sw: c }));
  if (tab === 'size') box.append(step('Width', 'w', 'm'), step('Depth', 'd', 'm'), row('Storeys', [1, 2].map((s) => btn(String(s), () => set({ s }), { on: h.s === s }))), row('Facing', [btn('Turn it', () => set({ q: (h.q + 1) % 4 }))]), el('p', 'dim', 'The upper floor is only seen from outside. All rooms are on the ground.'));
  else if (tab === 'walls') box.append(row('Outside walls', swatches(HOUSE_WORDS.walls, 'wall')), row(null, [btn('Doors and windows', () => tend.use('openings'))]));
  else if (tab === 'roof') box.append(row('Tiles', swatches(HOUSE_WORDS.roofs, 'roof')), row('Ridge', [['Along the front', 0], ['Front to back', 1]].map(([t, v]) => btn(t, () => set({ ridge: v }), { on: h.ridge === v }))));
  else if (tab === 'extras') box.append(row('Around the house', EXTRAS.map(([id, name, bit]) => btn(name, () => set({ add: h.add ^ bit }), { on: (h.add & bit) !== 0, off: id === 'balcony' && h.s < 2 }))));
  else box.append(row('Floor', swatches(HOUSE_WORDS.floors, 'floor')), row('Wall colour', swatches(HOUSE_WORDS.papers, 'paper')), row(null, [btn('Furnish it', () => tend.use('furnish'))]));
}
export const debug = () => ({ active, open: shownOpen, sel, townDraws: town.length, houses: [...views.values()].map((v) => ({ i: v.h.i, tris: tris(v.closed.body), leaves: v.closed.leaves.length, openDraws: v.open ? v.open.set.length : 0, cut: v.open ? v.open.cut : null })) });
const tris = (g) => { let n = 0; g.traverse((m) => { if (m.isMesh && m.geometry.index) n += m.geometry.index.count / 3; }); return Math.round(n); };
