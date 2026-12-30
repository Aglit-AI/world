// =============================================================================
// World: village/models.js
// What a player village looks like: the banner, every project, and the same place while it is still being built. Small models made of
// painted solids and pieces of the packed scenery kit; every finished model is merged into one mesh per material.
// All builders return a group with its foot at y = 0 and its front towards +z.
// =============================================================================
import * as THREE from 'three';
import { heightAt } from '../../../../core.js';
import { unifyModel, mergeStatic, slotMat, pairMat } from '../../../../characters/look/cohesion.js';
import { lin } from '../../../../characters/look/palette.js';
import { model, KITDATA } from '../../../../rendering/environment/kit.js';
import { ground as stageGround } from './ground.js';
import { DECK, PROJECTS, share, lanternSpots, wallRuns, VIL } from './rules.js';

const PI = Math.PI, TAU = PI * 2, BOX = new THREE.BoxGeometry(1, 1, 1), cyls = new Map();
const rnd = (n) => { const v = Math.sin(n * 78.23 + 4.7) * 43758.5; return v - Math.floor(v); };
export const ready = () => KITDATA.ready;

// ---- small builders ----------------------------------------------------------------------------------------------------------------------
const BUILT = /^(timber|stone|plaster|roof)/;
const mat = (slot) => slotMat(BUILT.test(slot) ? 'building' : 'prop', slot, { ground: slot === 'stone' ? stageGround() : null });
const add = (g, geo, m, x, y, z) => { const n = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); n.position.set(x, y, z); n.castShadow = true; g.add(n); return n; };
function box(g, m, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) { const n = add(g, BOX, m, x, y, z); n.scale.set(w, h, d); n.rotation.set(rx, ry, rz); return n; }
function rod(g, m, rt, rb, h, x, y, z, seg = 8, rx = 0, rz = 0, ry = 0) { const k = [rt, rb, h, seg].join(); let c = cyls.get(k); if (!c) cyls.set(k, c = new THREE.CylinderGeometry(rt, rb, h, seg)); const n = add(g, c, m, x, y, z); n.rotation.set(rx, ry, rz); return n; }
const turned = (g, m, pts, seg, x, y, z) => add(g, new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), seg), m, x, y, z);
/** One kit piece. deg: turn in degrees. s: a number or [x, y, z]. */
function piece(g, key, x, y, z, deg = 0, s = 1, o = {}) {
  const building = /^(wall|corner|door|window|shutters|roof|gable|chimney|stone_)/.test(key), m = model(key, o.lod ?? 1);
  unifyModel(m, { kind: o.kind || (building ? 'building-piece' : 'prop'), region: 'meadow', ink: false, ground: stageGround(), slots: o.slots, accent: o.accent || 0 });
  m.position.set(x, y, z); m.rotation.y = deg * PI / 180; if (typeof s === 'number') m.scale.setScalar(s); else m.scale.set(...s);
  if (key === 'bench') { m.updateMatrix(); g.userData.bench = m.matrix.clone(); }
  if (/^(wall_|window|door_|shutters|gable|vine|bush|plant)/.test(key)) m.traverse((c) => { c.userData.lkNoInk = true; });
  g.add(m); return m;
}
const flowers = (g, x, z, k, s = 0.7) => piece(g, 'bush_flowers', x, -0.08, z, k * 77, s, { kind: 'bush', accent: k % 3 });

// ---- light: paper lamps follow the clock, embers always glow --------------------------------------------------------------------------------
let paper = null, ember = null;
const paperMat = () => (paper ||= pairMat('prop', ['#ffe0a0', '#c98f72'], { emissive: [0.0013, 0.0017, 0.0019] }));
const emberMat = () => (ember ||= pairMat('prop', ['#ff9a54', '#c9583c'], { emissive: [1.5, 0.4, 0.081] }));
const WARM = lin('#ffdc94');
/** window: 0 by day .. 1 at night. */
export function light(window) { if (paper) { const k = 0.12 + 1.4 * window; paper.userData.look.u.uEmis.value.set(WARM[0] * k, WARM[1] * k, WARM[2] * k); } }
/** Our own lamp: a drop of paper held by three ribs, wide at the foot, with a little hat. */
const DROP_PTS = [[0.02, -0.5], [0.22, -0.47], [0.37, -0.3], [0.41, -0.1], [0.34, 0.14], [0.2, 0.34], [0.09, 0.47], [0.02, 0.5]]; let dropGeo = null;
function lamp(g, x, y, z, s = 0.44) {
  dropGeo ||= new THREE.LatheGeometry(DROP_PTS.map((p) => new THREE.Vector2(...p)), 10);
  add(g, dropGeo, paperMat(), x, y, z).scale.setScalar(s);
  for (let i = 0; i < 3; i++) box(g, 'timber', 0.022, 0.8 * s, 0.022, x + Math.sin(i / 3 * TAU) * 0.35 * s, y - 0.02 * s, z + Math.cos(i / 3 * TAU) * 0.35 * s);
  rod(g, 'brass', 0.03 * s, 0.24 * s, 0.17 * s, x, y + 0.5 * s, z, 7); rod(g, 'brass', 0.26 * s, 0.2 * s, 0.08 * s, x, y - 0.5 * s, z, 7);
}

// ---- the banner ------------------------------------------------------------------------------------------------------------------------------
const CLOTH = [['#d96a5a', '#8f4569'], ['#3f9a96', '#2f5f82'], ['#8a6cc2', '#54458f'], ['#d79a3e', '#96603f'], ['#5b86c9', '#3d4f92']], clothMat = (i) => pairMat('prop', CLOTH[i % CLOTH.length], { side: THREE.DoubleSide }), creamMat = () => pairMat('prop', ['#fbf0d8', '#bfa3ab'], { side: THREE.DoubleSide });
/**
 * A leaning mast of bent wood with a yard at its top. The cloth hangs from the yard, narrows and splits into two tails; on it a lamp drop
 * stands over three bars, one for each thing a village is made of: hands, bread and light. group.userData.wave(t) moves the cloth.
 */
export function banner(i = 0) {
  const g = new THREE.Group(), s = new THREE.Group();
  turned(s, 'stone', [[0, 0.44], [0.5, 0.42], [0.62, 0.3], [0.86, 0.24], [0.95, -0.4]], 9, 0, 0, 0);
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.3; box(s, 'stone', 0.44, 0.3 + rnd(k) * 0.16, 0.3, Math.sin(a) * 0.84, 0.12, Math.cos(a) * 0.84, a); }
  const bend = [[0, 0.4, 0], [-0.1, 1.9, 0], [-0.12, 3.3, 0], [0.02, 4.6, 0], [0.42, 5.55, 0]];
  const curve = new THREE.CatmullRomCurve3(bend.map((p) => new THREE.Vector3(...p))); add(s, new THREE.TubeGeometry(curve, 18, 0.1, 7), 'timber', 0, 0, 0);
  rod(s, 'timber', 0.05, 0.07, 2.3, 0.72, 5.0, 0.06, 7, 0, PI / 2 - 0.05); for (const x of [-0.34, 1.82]) rod(s, 'brass', 0.03, 0.09, 0.16, x, x < 0 ? 4.96 : 5.05, 0.06, 7, 0, x < 0 ? PI / 2 : -PI / 2);
  lamp(s, 0.55, 5.32 - 0.02, 0.0, 0.5); rod(s, 'rope', 0.012, 0.012, 0.3, 0.47, 5.6, 0, 4);
  for (const y of [1.1, 2.5]) rod(s, 'rope', 0.13, 0.13, 0.16, -0.06, y, 0, 8);
  mergeStatic(s); g.add(s);
  // the cloth: 1.6 wide, 2.7 long, cut into two tails
  const W = 8, H = 16, geo = new THREE.PlaneGeometry(1.7, 2.7, W, H), p = geo.attributes.position, base = new Float32Array(p.array.length);
  for (let k = 0; k < p.count; k++) { const u = p.getX(k) / 0.85, v = 0.5 - p.getY(k) / 2.7; const cut = v > 0.72 ? (v - 0.72) / 0.28 : 0; base[k * 3] = p.getX(k) * (1 - v * 0.16) + 0.84; base[k * 3 + 1] = 4.96 - v * 2.7 + cut * (1 - Math.abs(u)) * 0.62; base[k * 3 + 2] = 0.08; }
  const flag = new THREE.Mesh(geo, clothMat(i)); flag.castShadow = true; flag.userData.noOutline = true; flag.frustumCulled = false; g.add(flag);
  const drop = new THREE.Shape(); drop.moveTo(0, 0.42); drop.bezierCurveTo(0.12, 0.2, 0.34, 0.02, 0.3, -0.16); drop.bezierCurveTo(0.26, -0.36, -0.26, -0.36, -0.3, -0.16); drop.bezierCurveTo(-0.34, 0.02, -0.12, 0.2, 0, 0.42);
  const signs = [new THREE.ShapeGeometry(drop, 8)]; for (let k = 0; k < 3; k++) signs.push(new THREE.PlaneGeometry(0.72 - k * 0.14, 0.075).translate(0, -0.52 - k * 0.16, 0));
  const emblem = signs.flatMap((q) => [0.012, -0.012].map((dz) => { const m = new THREE.Mesh(q.clone(), creamMat()); m.userData.dz = dz; m.userData.base = q.attributes.position.array.slice(); m.userData.noOutline = true; m.frustumCulled = false; g.add(m); return m; }));
  const sway = (x, y, t) => { const v = Math.max(0, (4.96 - y) / 2.7); return (Math.sin(t * 1.7 + y * 1.9 + x * 0.9) * 0.16 + Math.sin(t * 2.9 + y * 3.1) * 0.05) * v + 0.1 * v; };
  g.userData.wave = (t) => {
    for (let k = 0; k < p.count; k++) p.setXYZ(k, base[k * 3], base[k * 3 + 1], base[k * 3 + 2] + sway(base[k * 3], base[k * 3 + 1], t)); p.needsUpdate = true; geo.computeVertexNormals();
    for (const m of emblem) { const a = m.geometry.attributes.position, b = m.userData.base; for (let k = 0; k < a.count; k++) { const x = b[k * 3] + 0.84, y = b[k * 3 + 1] + 4.0; a.setXYZ(k, x, y, 0.08 + sway(x, y, t) + m.userData.dz); } a.needsUpdate = true; }
  };
  g.userData.wave(0); return g;
}

// ---- finished projects ----------------------------------------------------------------------------------------------------------------------------
const ROOFS = ['roof4', 'roof3', 'roof2', 'roof'];
function house(g, n) {
  const W = 5.6, D = 4.8, nx = 3, nz = 2, y0 = 0.4, H = 2.7, sy = H / 3, bw = W / nx, bd = D / nz, slots = { MI_RoundTiles: ROOFS[n % 4] }, door = n % 2 ? 2 : 0, stone = n % 3 === 1 ? 'wall_stone' : 'wall_plaster';
  piece(g, 'stone_platform', 0, -1.0, 0, 0, [W / 2 + 0.24, y0 + 1.0, D / 2 + 0.24]);
  for (let side = 0; side < 4; side++) { const m = side % 2 ? nz : nx, w = side % 2 ? bd : bw; for (let u = 0; u < m; u++) {
    const c = (u - (m - 1) / 2) * w, deg = [0, 90, 180, -90][side], x = side === 0 ? c : side === 2 ? -c : side === 1 ? W / 2 : -W / 2, z = side === 0 ? D / 2 : side === 2 ? -D / 2 : side === 1 ? -c : c, at = (key, dx = 0) => piece(g, key, x + dx, y0, z, deg, [w / 2, sy, 1], { lod: key === 'door_plank' ? 1 : 0 });
    if (side === 0 && u === door) { at(stone + '_door'); at(stone === 'wall_stone' ? 'doorframe_stone' : 'doorframe_wood'); at('door_plank', -0.51 * w / 2); } else if (side === 0 ? u !== door : u === 0) { at(stone + '_window_wide'); at('window_wide'); if (side === 0) at('shutters_wide'); } else at(stone === 'wall_stone' ? stone : 'wall_plaster_base');
  } }
  for (const [cx, cz, r] of [[1, 1, -90], [1, -1, 0], [-1, -1, 90], [-1, 1, 180]]) piece(g, 'corner_wood_wide', cx * W / 2, y0, cz * D / 2, r, [1.1, sy, 1.1]);
  const R = new THREE.Group(), kx = D / 6, ky = 0.86; R.position.y = y0 + H; R.rotation.y = -PI / 2; g.add(R); piece(R, 'roof_6x6', 0, 0, 0, 0, [kx, ky, W / 6], { slots }); piece(R, 'gable_6', 0, 0, W / 2, 0, [kx, ky, 1]); piece(R, 'gable_6', 0, 0, -W / 2, 180, [kx, ky, 1]);
  piece(R, 'chimney', -D * 0.25, 1.35, (n % 2 ? -1 : 1) * W * 0.24, 0, 0.95);
  const dx = (door - 1) * bw; box(g, 'stone', 1.5, y0, 0.9, dx, y0 / 2 - 0.06, D / 2 + 0.55); const side = door ? -1 : 1; box(g, 'timber', 0.06, 0.06, 0.5, dx + side * 0.98, y0 + 2.2, D / 2 + 0.3); lamp(g, dx + side * 0.98, y0 + 1.85, D / 2 + 0.5, 0.4);
  flowers(g, -side * 1.3, D / 2 + 0.55, n, 0.62); flowers(g, W / 2 + 0.55, -0.9, n + 1); flowers(g, -W / 2 - 0.5, 0.8, n + 2, 0.8); if (n % 2) piece(g, 'barrel', side * 0.4, 0, D / 2 + 0.7, 0, 0.95); else piece(g, 'bench', -side * 1.0, 0, D / 2 + 1.35, 0, [0.7, 0.95, 1]);
}
function well(g) {
  turned(g, 'stone', [[0.82, 0.82], [0.84, 0.94], [1.2, 0.94], [1.24, 0.78], [1.1, 0.72], [1.14, 0.3], [1.3, -0.8]], 16, 0, 0, 0);
  turned(g, pairMat('prop', ['#6fb6d8', '#466da6'], {}), [[0.01, 0], [0.9, 0]].reverse(), 16, 0, 0.66, 0);
  // two curved ribs meet over the water, a lamp drop hangs where they cross
  for (const s of [-1, 1]) { const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * 1.12, 0.7, 0), new THREE.Vector3(s * 1.35, 2.5, 0), new THREE.Vector3(-s * 0.18, 2.95, 0)); add(g, new THREE.TubeGeometry(c, 12, 0.085, 7), 'timber', 0, 0, 0); }
  rod(g, 'brass', 0.07, 0.07, 0.34, 0, 2.84, 0, 8, PI / 2); rod(g, 'rope', 0.013, 0.013, 1.0, 0.0, 2.35, 0, 5); piece(g, 'bucket', 0, 1.45, 0, 20, 1.0); lamp(g, 1.24, 2.0, 0.2, 0.3);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.2; box(g, 'stone', 0.7, 0.14, 0.5, Math.sin(a) * 1.72, 0.0, Math.cos(a) * 1.72, a, 0, 0); } flowers(g, -1.5, -1.1, 1, 0.5);
}
function shelter(g, w, d, h, slot, back = 0.5) {          // four posts and one leaning roof of planks and cloth
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { rod(g, 'timber', 0.09, 0.12, h + (sz < 0 ? back : 0) + 0.6, sx * w / 2, (h + (sz < 0 ? back : 0)) / 2 - 0.3, sz * d / 2, 7); box(g, 'stone', 0.36, 0.3, 0.36, sx * w / 2, 0.02, sz * d / 2); }
  const tilt = Math.atan2(back, d), L = Math.hypot(d, back) + 1.1; for (const sz of [-1, 1]) box(g, 'timber', w + 0.7, 0.13, 0.13, 0, h + (sz < 0 ? back : 0), sz * d / 2);
  const n = 7; for (let i = 0; i < n; i++) box(g, i % 2 ? slot : 'plaster', (w + 0.9) / n + 0.01, 0.07, L, ((i + 0.5) / n - 0.5) * (w + 0.9), h + back / 2 + 0.12, 0.05, 0, tilt, 0);
}
function workshop(g) {
  shelter(g, 5.2, 3.8, 2.7, 'roof', 0.8); box(g, 'stone', 6.0, 0.5, 4.6, 0, -0.18, 0);
  box(g, 'stone', 1.5, 1.0, 1.2, -1.5, 0.55, -0.9); box(g, 'stone', 1.0, 2.6, 0.8, -1.5, 2.0, -1.1); box(g, 'brick', 0.7, 1.6, 0.6, -1.5, 3.9, -1.1); box(g, emberMat(), 0.9, 0.3, 0.1, -1.5, 0.85, -0.28); box(g, emberMat(), 1.0, 0.1, 0.7, -1.5, 1.06, -0.75);
  rod(g, 'timber', 0.34, 0.4, 0.62, 0.55, 0.36, 0.25, 9); box(g, 'iron', 0.5, 0.2, 0.32, 0.55, 0.76, 0.25); box(g, 'iron', 0.95, 0.18, 0.36, 0.55, 0.94, 0.25); rod(g, 'iron', 0.01, 0.15, 0.4, 1.2, 0.94, 0.25, 8, 0, -PI / 2);
  piece(g, 'weapon_stand', 1.8, 0.07, -1.0, -20, 1); piece(g, 'barrel', -2.4, 0.07, 0.9, 0, 1); piece(g, 'crate', 2.2, 0.07, 1.0, 14, 0.8); lamp(g, 2.2, 2.2, 1.9, 0.42);
}
function kitchen(g) {
  shelter(g, 3.6, 2.8, 2.4, 'roof3', 0.5);
  turned(g, 'stone', [[0.5, 0.5], [0.66, 0.52], [0.78, 0.36], [0.84, -0.4]], 12, 0, 0, 0); rod(g, emberMat(), 0.5, 0.5, 0.08, 0, 0.44, 0, 12);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; rod(g, 'timber', 0.035, 0.045, 1.75, Math.sin(a) * 0.42, 1.2, Math.cos(a) * 0.42, 6, -Math.cos(a) * 0.46, Math.sin(a) * 0.46); }
  turned(g, 'iron', [[0.02, 0], [0.3, 0.05], [0.44, 0.24], [0.4, 0.44], [0.46, 0.5], [0.4, 0.5], [0.34, 0.42], [0.02, 0.4]], 14, 0, 0.78, 0); turned(g, pairMat('prop', ['#e6a85c', '#a8683f'], {}), [[0.38, 0], [0.01, 0.02]], 14, 0, 1.2, 0); rod(g, 'rope', 0.012, 0.012, 0.5, 0, 1.6, 0, 4);
  piece(g, 'table', 1.35, 0, -0.5, 90, [0.5, 0.92, 0.75]); piece(g, 'bench', -1.35, 0, 0.1, 90, [0.62, 0.9, 1]); piece(g, 'farm_crate_carrot', 1.3, 0.72, -0.4, 80, 0.55); piece(g, 'sack', -1.5, 0, -1.2, 30, 0.85); lamp(g, 1.55, 1.95, 1.4, 0.36);
}
function landing(g, n, y) {                               // y: how high the ground is here, so the planks lie level over the water
  const top = DECK.y - y, len = DECK.to - DECK.from, N = Math.round(len / 0.42);
  for (let i = 0; i < N; i++) box(g, 'timber', DECK.half * 2 + (rnd(i) - 0.5) * 0.24, 0.09, 0.38, (rnd(i + 9) - 0.5) * 0.1, top - 0.05, DECK.from + (i + 0.5) * len / N, (rnd(i + 3) - 0.5) * 0.05);
  for (const s of [-1, 1]) { box(g, 'timber', 0.14, 0.16, len, s * 0.8, top - 0.17, (DECK.from + DECK.to) / 2); for (let i = 0; i < 4; i++) { const z = 0.6 + i * 2.6, tall = i === 3 || (i === 1 && s > 0); rod(g, 'timber', 0.1, 0.13, 3.4 + (tall ? 1.1 : 0), s * (DECK.half + 0.05), top - 1.35 + (tall ? 0.55 : 0), z, 7); rod(g, 'rope', 0.14, 0.14, 0.12, s * (DECK.half + 0.05), top + 0.15, z, 8); } }
  lamp(g, DECK.half + 0.05, top + 1.62, 3.2, 0.4); piece(g, 'barrel', -0.75, top, 0.3, 0, 0.8); piece(g, 'crate', 0.7, top, 0.0, 18, 0.62);
  // a net hung out to dry
  for (const x of [-1, 1]) rod(g, 'timber', 0.05, 0.07, 1.9, -2.2 + x * 0.9, 0.7, -0.6, 6); box(g, 'timber', 2.1, 0.07, 0.07, -2.2, 1.6, -0.6); for (let i = 0; i < 9; i++) rod(g, 'rope', 0.012, 0.012, 1.25, -3.0 + i * 0.2, 0.95, -0.56, 4, 0, i % 2 ? 0.18 : -0.18); for (let i = 0; i < 4; i++) box(g, 'rope', 1.7, 0.02, 0.02, -2.2, 0.5 + i * 0.3, -0.56);
  // a moored rowing boat, broad and round like half a nut
  const b = new THREE.Group(); b.position.set(-2.5, -y + 0.02, 6.2); b.rotation.y = 0.12; g.add(b);
  const hull = new THREE.SphereGeometry(1, 14, 8, 0, TAU, PI / 2, PI / 2), h = add(b, hull, pairMat('prop', ['#a9744f', '#6d4a55'], { side: THREE.DoubleSide }), 0, 0.36, 0); h.scale.set(0.78, 0.6, 1.6); const rim = add(b, new THREE.TorusGeometry(1, 0.05, 6, 20), 'timber', 0, 0.37, 0); rim.rotation.x = PI / 2; rim.scale.set(0.79, 1.61, 1.3); for (const z of [-0.5, 0.5]) box(b, 'timber', 1.35, 0.06, 0.3, 0, 0.22, z); rod(b, 'timber', 0.03, 0.03, 2.1, 0.2, 0.44, 0.1, 6, PI / 2 - 0.05, 0, 0.2);
}
const MAKE = { house, well, workshop, kitchen, landing };

/** The finished building b of a village (not the ones that are laid out around the banner). y: ground height at its place. */
export function building(b, y) { const g = new THREE.Group(); MAKE[b.k](g, b.n, y); mergeStatic(g); return g; }

/** Paths, lanterns or the wall, in world metres. */
export function spread(v, k) {
  const g = new THREE.Group(); g.userData.bare = [];
  if (k === 'lanterns') for (const [x, z] of lanternSpots(v)) { const q = new THREE.Group(); q.position.set(x, heightAt(x, z), z); q.rotation.y = Math.atan2(v.x - x, v.z - z); g.add(q); rod(q, 'stone', 0.17, 0.26, 0.6, 0, 0.0, 0, 8); const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.2, 0), new THREE.Vector3(-0.1, 2.5, -0.1), new THREE.Vector3(0, 2.75, 0.62)); add(q, new THREE.TubeGeometry(c, 12, 0.06, 6), 'timber', 0, 0, 0); rod(q, 'rope', 0.012, 0.012, 0.2, 0, 2.65, 0.6, 4); lamp(q, 0, 2.32, 0.6, 0.5); }
  if (k === 'paths') {
    const ends = v.b.filter((b) => !PROJECTS[b.k].auto).map((b) => { const r = PROJECTS[b.k].r * (b.k === 'landing' ? 0.2 : 0.85), f = b.k === 'landing' ? -1.6 : r; return [b.x + Math.sin(b.w) * f, b.z + Math.cos(b.w) * f]; }); for (let i = 0; i < 4; i++) ends.push([v.x + Math.sin(i * PI / 2) * (VIL.WALL + 1), v.z + Math.cos(i * PI / 2) * (VIL.WALL + 1)]);
    let n = 0; const stones = [];
    for (const [ex, ez] of ends) { const L = Math.hypot(ex - v.x, ez - v.z), ux = (ex - v.x) / L, uz = (ez - v.z) / L; for (let d = 1.9; d < L; d += 1.02) { n++; const side = (n % 2 ? 0.3 : -0.3) + (rnd(n) - 0.5) * 0.2, x = v.x + ux * d + uz * side, z = v.z + uz * d - ux * side, h = heightAt(x, z); if (h < 0.15 || stones.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.75) || v.b.some((b) => !PROJECTS[b.k].auto && b.k !== 'landing' && Math.hypot(b.x - x, b.z - z) < PROJECTS[b.k].r * 0.72)) continue; stones.push([x, z]); g.userData.bare.push({ x, z, r: 0.95 });
      const e = 0.4, nx = heightAt(x - e, z) - heightAt(x + e, z), nz = heightAt(x, z - e) - heightAt(x, z + e), m = rod(g, 'stone', 0.44 + rnd(n + 5) * 0.12, 0.5 + rnd(n + 5) * 0.1, 0.16, x, h - 0.02, z, 7 + (n % 3)); m.rotation.set(Math.atan2(nz, 2 * e), rnd(n) * TAU, -Math.atan2(nx, 2 * e)); m.userData.lkNoInk = false; } }
  }
  if (k === 'wall') wallRuns(v).forEach(([x0, y0, z0, x1, y1, z1], i) => {          // low stones, woven boards, and a post with a pointed cap
    const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0), rise = Math.atan2(y1 - y0, L), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, my = (y0 + y1) / 2, q = new THREE.Group(); q.position.set(mx, my, mz); q.rotation.set(-rise, ry, 0, 'YXZ'); g.add(q);
    box(q, 'stone', 0.7, 1.1, L + 0.1, 0, 0.1, 0); for (let j = 0; j < 4; j++) box(q, j % 2 ? 'timber' : 'plaster', 0.12, 0.34, L, 0.05 * (j % 2 ? 1 : -1), 0.85 + j * 0.33, 0, 0, 0, 0);
    for (const [px, py, pz] of [[x0, y0, z0], ...(i % 10 === 9 ? [[x1, y1, z1]] : [])]) { rod(g, 'timber', 0.15, 0.18, 3.0, px, py + 0.9, pz, 7); rod(g, 'roof3', 0.02, 0.28, 0.4, px, py + 2.55, pz, 7); }
  });
  mergeStatic(g); return g;
}

/** The pedlar's cart. */
export function cart() { const g = new THREE.Group(); piece(g, 'stall_cart', 0, 0, 0, 0, 1, { lod: 0 }); piece(g, 'crate', 1.6, 0, 0.4, 20, 0.7); piece(g, 'sack', -1.5, 0, 0.5, 60, 0.85); lamp(g, 1.0, 1.95, 0.7, 0.34); mergeStatic(g); g.traverse((n) => { n.userData.noOutline = true; }); return g; }
/** A place that is still being built: corner poles with rope, a board, and a pile that grows with what was given. */
export function site(b) {
  const g = new THREE.Group(), p = PROJECTS[b.k], r = Math.max(1.5, (p.auto ? 1.6 : p.r) * 0.72), n = Math.round(share(b) * 9);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, x = Math.sin(a) * r, z = Math.cos(a) * r; rod(g, 'timber', 0.05, 0.07, 1.9, x, 0.55, z, 6); rod(g, 'cloth', 0.08, 0.08, 0.12, x, 1.45, z, 7); const a2 = a + PI / 2, x2 = Math.sin(a2) * r, z2 = Math.cos(a2) * r, L = Math.hypot(x2 - x, z2 - z); box(g, 'rope', 0.025, 0.025, L, (x + x2) / 2, 1.2, (z + z2) / 2, Math.atan2(x2 - x, z2 - z)); }
  for (const s of [-1, 1]) rod(g, 'timber', 0.05, 0.06, 1.5, s * 0.5, 0.55, r + 0.5, 6); box(g, 'plaster', 1.3, 0.62, 0.07, 0, 1.15, r + 0.5); box(g, 'timber', 1.42, 0.07, 0.1, 0, 1.49, r + 0.5); for (let i = 0; i < 9; i++) box(g, i < n ? 'cloth' : 'timber', 0.1, 0.2, 0.03, -0.48 + i * 0.12, 1.14, r + 0.55);
  for (let i = 0; i < n; i++) { const c = i % 3, l = Math.floor(i / 3); if (c === 0) piece(g, 'crate', -0.6 + l * 0.2, l * 0.62, -0.3, i * 13, 0.72); else if (c === 1) for (let k = 0; k < 3; k++) rod(g, 'timber', 0.09, 0.1, 1.6, 0.5 + (k - 1) * 0.2, 0.1 + l * 0.2, 0.1, 7, PI / 2); else box(g, 'stone', 0.7, 0.28, 0.5, -0.3 + l * 0.05, 0.12 + l * 0.27, 0.7, l * 0.2); }
  mergeStatic(g); return g;
}

/** Everything that was made for one group is given back; shared kit shapes and materials stay. */
export function dispose(g) { g.removeFromParent(); g.traverse((n) => { if (n.isMesh && n.geometry && n.geometry !== BOX && n.geometry !== dropGeo) n.geometry.dispose(); }); }
/** A see-through copy for previews. */
export function ghostly(g, m) { g.traverse((n) => { if (n.isMesh) { if (n.userData.isOutline || n.userData.lkShadow) n.visible = false; else n.material = m; n.castShadow = false; n.raycast = () => {}; } }); return g; }
