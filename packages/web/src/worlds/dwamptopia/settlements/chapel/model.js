// =============================================================================
// World: chapel/model.js
// The Church of the Kept Light out of the same tiles, timber and stone as the houses of Dwampville, but one can walk in: walls with real
// openings, a boarded ceiling, benches, candles, and the great lamp at the far end. village.js hands over its small builders and merges all of
// it with the rest of the village. What moves (the bell, the light on the floor) is in index.js. Sizes: plan.js.
// =============================================================================
import * as THREE from 'three';
import { pairMat } from '../../../../characters/look/cohesion.js';
import { NAVE as N, TOWER as T, GLASS, PEWS, DAIS } from './plan.js';
import { glassMat, paneGeo, archShape } from './glass.js';

export function chapelKinds({ piece, box, tube, turned, lantern, mat }) {
  const TH = 0.36, hw = N.W / 2, hd = N.D / 2, half = hw * 1.117, roofAt = (x) => N.TOP + N.RISE * (1 - Math.abs(x) / half), slope = Math.atan2(N.RISE, half);
  const flame = () => pairMat('prop', ['#ffe9b0', '#ffcf80'], { emissive: [1.5, 0.92, 0.36] }), great = () => pairMat('prop', ['#ffe0a0', '#ffc878'], { emissive: [0.95, 0.56, 0.2] }), wax = () => pairMat('prop', ['#f6ead2', '#c9b3b4'], {}), board = () => pairMat('building', ['#c48a5c', '#8a5a56'], {}), planks = () => pairMat('building', ['#b98a66', '#85605e'], {});
  const add = (g, geo, m, x = 0, y = 0, z = 0, ry = 0) => { const q = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); q.position.set(x, y, z); q.rotation.y = ry; q.castShadow = true; g.add(q); return q; };
  const quiet = (q) => { q.userData.lkNoInk = true; return q; };
  const slab = (shape) => { const e = new THREE.ExtrudeGeometry(shape, { depth: TH, bevelEnabled: false, curveSegments: 10 }); e.translate(0, 0, -TH / 2); return e; };
  /** Glass on both faces of a wall, and a timber line around it. ry: which way is out. */
  function pane(g, n, x, y, z, ry) {
    const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = ry; g.add(q); const geo = paneGeo(n);
    quiet(add(q, geo, glassMat('out'), 0, 0, 0.03)); quiet(add(q, geo, glassMat('in'), 0, 0, -0.03, Math.PI));
    const pts = []; if (n === 4) for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * GLASS.rose.r, Math.sin(a) * GLASS.rose.r, 0)); } else for (const p of archShape(GLASS.w, GLASS.y1 - GLASS.y0).getPoints(9)) pts.push(new THREE.Vector3(p.x, p.y, 0));
    if (pts.length > 1 && pts[0].distanceTo(pts[pts.length - 1]) < 1e-3) pts.pop();
    for (const s of [-1, 1]) for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], l = a.distanceTo(b); if (l < 0.01) continue; box(q, n === 4 ? 'stone' : 'timber', l + 0.05, 0.13, 0.1, (a.x + b.x) / 2, (a.y + b.y) / 2, s * (TH / 2 + 0.03), 0, 0, Math.atan2(b.y - a.y, b.x - a.x)); }
    if (n < 4) box(q, 'stone', GLASS.w + 0.36, 0.12, 0.26, 0, -0.08, TH / 2 + 0.08);
  }
  function nave(g) {
    // floor, plinth, steps
    box(g, 'stone', N.W + 0.5, N.FLOOR + 0.5, N.D + 0.5, 0, (N.FLOOR - 0.5) / 2 - 0.02, 0); box(g, planks(), N.W - TH, 0.06, N.D + TH, 0, N.FLOOR - 0.03, 0); box(g, 'stone', N.DOOR + 0.8, N.FLOOR + 0.42, 1.2, 0, (N.FLOOR - 0.08 - 0.5) / 2, hd + 0.75);
    for (let i = -3; i <= 3; i++) quiet(box(g, 'timber', 0.022, 0.012, N.D, i * 1.1, N.FLOOR + 0.002, 0));
    box(g, 'cloth', 1.25, 0.02, 9.4, 0, N.FLOOR + 0.008, 1.5); for (const s of [-1, 1]) quiet(box(g, 'brass', 0.05, 0.022, 9.4, s * 0.55, N.FLOOR + 0.01, 1.5));
    // long walls with four windows each
    const y0 = N.FLOOR - 0.1, side = new THREE.Shape(); side.moveTo(-hd, y0); side.lineTo(hd, y0); side.lineTo(hd, N.TOP + 0.4); side.lineTo(-hd, N.TOP + 0.4); side.lineTo(-hd, y0);
    for (const z of GLASS.z) side.holes.push(archShape(GLASS.w, GLASS.y1 - GLASS.y0, GLASS.y0, z, THREE.Path));
    const mirror = new THREE.Shape(); mirror.moveTo(-hd, y0); mirror.lineTo(hd, y0); mirror.lineTo(hd, N.TOP + 0.4); mirror.lineTo(-hd, N.TOP + 0.4); mirror.lineTo(-hd, y0); for (const z of GLASS.z) mirror.holes.push(archShape(GLASS.w, GLASS.y1 - GLASS.y0, GLASS.y0, -z, THREE.Path));
    add(g, slab(mirror), 'plaster', hw, 0, 0, Math.PI / 2); add(g, slab(side), 'plaster', -hw, 0, 0, -Math.PI / 2);
    for (const s of [-1, 1]) {
      GLASS.z.forEach((z, i) => pane(g, i, s * hw, GLASS.y0, z, s * Math.PI / 2));
      box(g, 'stone', TH + 0.16, 1.05, N.D + 0.1, s * hw, 0.6, 0); box(g, board(), 0.05, 1.0, N.D - TH, s * (hw - TH / 2 - 0.04), N.FLOOR + 0.5, 0); box(g, 'timber', TH + 0.22, 0.1, N.D + 0.1, s * hw, 1.17, 0); box(g, 'timber', TH + 0.16, 0.22, N.D + 0.3, s * hw, N.TOP - 0.08, 0);
      for (const z of [-5.25, -3.15, -1.05, 1.05, 3.15, 4.9]) box(g, 'timber', TH + 0.2, N.SH - 1, 0.2, s * hw, 1.2 + (N.SH - 1) / 2, z);
      for (const z of [-hd, hd]) box(g, 'stone', 0.62, N.SH + 0.1, 0.62, s * hw, (N.SH + 0.1) / 2 + 0.1, z);
    }
    // the two gables: the door in one, the round window in the other
    const gable = (hole) => { const p = new THREE.Shape(); if (hole) { p.moveTo(-hw, y0); p.lineTo(hw, y0); } else { p.moveTo(-hw, y0); p.lineTo(-N.DOOR / 2, y0); p.lineTo(-N.DOOR / 2, 2.1); p.absellipse(0, 2.1, N.DOOR / 2, N.HEAD + 0.1 - 2.1, Math.PI, 0, true); p.lineTo(N.DOOR / 2, y0); p.lineTo(hw, y0); } p.lineTo(hw, roofAt(hw) - 0.1); p.lineTo(0, roofAt(0) - 0.25); p.lineTo(-hw, roofAt(hw) - 0.1); p.lineTo(-hw, y0); const h = new THREE.Path(); h.absarc(0, GLASS.rose.y, GLASS.rose.r, 0, Math.PI * 2, true); p.holes.push(h); return p; };
    add(g, slab(gable(false)), 'plaster', 0, 0, hd); add(g, slab(gable(true)), 'plaster', 0, 0, -hd); pane(g, 4, 0, GLASS.rose.y, hd, 0); pane(g, 4, 0, GLASS.rose.y, -hd, Math.PI);
    for (const s of [-1, 1]) {
      const z = s * hd; box(g, 'timber', N.W + 0.3, 0.24, TH + 0.2, 0, N.TOP - 0.02, z); if (s < 0) box(g, 'stone', N.W + 0.1, 1.05, TH + 0.16, 0, 0.6, z); else for (const q of [-1, 1]) box(g, 'stone', hw - N.DOOR / 2, 1.05, TH + 0.16, q * (hw + N.DOOR / 2) / 2, 0.6, z);
      for (const q of [-1, 1]) { const l = Math.hypot(N.RISE, half) - 0.25; box(g, 'timber', l, 0.24, 0.16, q * half / 2, N.TOP + N.RISE / 2 - 0.16, s * (hd + 0.36), 0, 0, -q * slope); box(g, 'timber', 0.18, 1.95, TH + 0.14, q * 1.75, N.TOP + 1.0, z); box(g, 'timber', 0.16, 1.5, TH + 0.12, q * 3.0, N.TOP + 0.6, z); }
      box(g, 'timber', 0.2, 1.7, TH + 0.14, 0, 7.75, z); box(g, 'timber', 2.9, 0.18, TH + 0.12, 0, 7.02, z);
    }
    // door frame, and its two leaves folded back against the wall: it is never shut
    for (let i = 0; i < 14; i++) { const a = Math.PI * (i + 0.5) / 14, r = N.DOOR / 2, h = N.HEAD - 2.0; box(g, 'stone', 0.4, 0.3, TH + 0.3, Math.cos(a) * (r + 0.1), 2.1 + Math.sin(a) * (h + 0.1), hd, 0, 0, Math.atan2(h * Math.cos(a), -r * Math.sin(a))); }
    for (const s of [-1, 1]) { box(g, 'stone', 0.34, 2.1, TH + 0.3, s * (N.DOOR / 2 + 0.1), 1.05, hd); const D = new THREE.Group(); D.position.set(s * (N.DOOR / 2 + 0.24), N.FLOOR, hd + 0.3); D.rotation.y = -s * 0.24; g.add(D); for (let i = 0; i < 4; i++) box(D, board(), 0.3, 2.35 + (3 - i) * 0.0 + [0, 0.32, 0.5, 0.58][3 - i], 0.08, s * (0.18 + i * 0.32), 1.18 + [0, 0.16, 0.25, 0.29][3 - i], 0); for (const y of [0.55, 1.9]) box(D, 'iron', 1.2, 0.09, 0.12, s * 0.62, y, 0); }
    // roof, with boards and beams under it
    const kx = N.W / 6, ky = N.RISE / 4.38, slots = { MI_RoundTiles: 'roof2' }; for (const s of [-1, 1]) piece(g, 'roof_6x8', 0, N.TOP, s * hd / 2, 0, [kx, ky, hd / 8 * 1.03], { slots });
    for (const s of [-1, 1]) { const l = Math.hypot(N.RISE, half) - 0.3; box(g, board(), l, 0.05, N.D - 0.1, s * half / 2, N.TOP + N.RISE / 2 - 0.36, 0, 0, 0, -s * slope); for (const z of [-4.2, -2.1, 0, 2.1, 4.2]) box(g, 'timber', l, 0.18, 0.16, s * half / 2, N.TOP + N.RISE / 2 - 0.48, z, 0, 0, -s * slope); }
    for (const z of [-4.2, -2.1, 0, 2.1, 4.2]) { box(g, 'timber', N.W, 0.22, 0.2, 0, N.TOP + 0.06, z); box(g, 'timber', 0.18, 2.6, 0.18, 0, N.TOP + 1.4, z); for (const s of [-1, 1]) box(g, 'timber', 0.13, 1.5, 0.13, s * 0.62, N.TOP + 1.0, z, 0, 0, s * 0.8); }
    box(g, 'timber', 0.2, 0.24, N.D, 0, N.TOP + N.RISE - 0.75, 0);
  }
  function inside(g, L) {
    // benches with backs, the middle left free
    for (const z of PEWS.z) for (const s of [-1, 1]) { const x = s * PEWS.x, w = PEWS.w; box(g, 'timber', w, 0.08, 0.44, x, N.FLOOR + 0.46, z); box(g, board(), w, 0.34, 0.06, x, N.FLOOR + 0.82, z + 0.25, 0, 0.12); for (const q of [-1, 1]) { box(g, 'timber', 0.09, 0.46, 0.44, x + q * (w / 2 - 0.06), N.FLOOR + 0.23, z); box(g, 'timber', 0.09, 1.04, 0.09, x + q * (w / 2 - 0.06), N.FLOOR + 0.52, z + 0.25); } }
    // the step at the far end, the great lamp on it, and a small light for everybody who is on the road
    box(g, 'stone', N.W - 0.6, DAIS.h, DAIS.z1 - DAIS.z0, 0, DAIS.h / 2, (DAIS.z0 + DAIS.z1) / 2); const y = DAIS.h, z = -5.15;
    turned(g, 'stone', [[0.02, 0.62], [0.46, 0.62], [0.5, 0.54], [0.36, 0.46], [0.36, 0.2], [0.58, 0.12], [0.62, 0]], 8, 0, y, z); turned(g, 'brass', [[0.02, 0.62], [0.09, 0.55], [0.06, 0.4], [0.13, 0.32], [0.07, 0.2], [0.24, 0]], 12, 0, y + 0.62, z);
    turned(g, 'brass', [[0.02, 0.16], [0.42, 0.12], [0.46, 0.04], [0.1, 0]], 12, 0, y + 1.2, z); turned(g, great(), [[0.03, -0.5], [0.2, -0.5], [0.3, -0.42], [0.36, -0.28], [0.39, -0.1], [0.39, 0.1], [0.36, 0.28], [0.3, 0.42], [0.2, 0.5], [0.03, 0.5]], 20, 0, y + 1.86, z); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; tube(g, 'brass', 0.018, 0.018, 1.06, Math.cos(a) * 0.44, y + 1.86, z + Math.sin(a) * 0.44, 5); } turned(g, 'brass', [[0.03, 0.42], [0.09, 0.3], [0.4, 0.06], [0.43, 0]], 12, 0, y + 2.4, z); L.push([0, y + 1.9, z, '#ffd27a']);
    for (const s of [-1, 1]) { for (let r = 0; r < 3; r++) { const by = y + 0.55 + r * 0.24, bz = -5.32 - r * 0.24; box(g, 'timber', 2.0, 0.06, 0.24, s * 2.55, by, bz); for (let i = 0; i < 7; i++) { const x = s * 2.55 - 0.84 + i * 0.28, h = 0.1 + ((i * 5 + r * 3 + (s > 0 ? 1 : 0)) % 4) * 0.035, on = (i * 3 + r * 5) % 11 !== 4; quiet(tube(g, wax(), 0.036, 0.042, h, x, by + 0.03 + h / 2, bz, 7)); if (on) { const f = quiet(turned(g, flame(), [[0.004, 0.11], [0.022, 0.05], [0.026, 0.02], [0.004, 0]], 6, x, by + 0.04 + h, bz)); f.castShadow = false; } } }
      for (const q of [-1, 1]) box(g, 'timber', 0.08, 1.0, 0.62, s * 2.55 + q * 0.98, y + 0.5, -5.56); L.push([s * 2.55, y + 1.3, -5.5, '#ffc070', 1]);
      piece(g, 'banner_a', s * 2.55 - 0.72, 4.1, -hd + 0.26, 0, [0.9, 1, 1], { kind: 'prop' }); piece(g, 'vase_wide', s * 1.25, y, -4.35, 0, 0.9); piece(g, 'bush_flowers', s * 1.25, y + 0.32, -4.35, 40 * s, [0.34, 0.36, 0.34], { kind: 'bush', lod: 1, accent: s > 0 ? 1 : 2 }); }
    // two rings of lamps under the beams
    for (const cz of [2.1, -2.1]) { const cy = 3.18, ring = new THREE.TorusGeometry(0.62, 0.035, 5, 20); ring.rotateX(Math.PI / 2); add(g, ring, 'iron', 0, cy, cz); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; tube(g, 'rope', 0.012, 0.012, 1.0, Math.cos(a) * 0.31, cy + 0.42, cz + Math.sin(a) * 0.31, 4, Math.sin(a) * -0.62, Math.cos(a) * 0.62); } for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; lantern(g, Math.cos(a) * 0.62, cy - 0.16, cz + Math.sin(a) * 0.62, 0.2, i % 3 === 1 ? 'coral' : 'gold'); } L.push([0, cy - 0.15, cz, '#ffd27a', 1]); }
    // lamps that wait to be carried (the bell rope moves: index.js)
    box(g, 'timber', 1.9, 0.07, 0.4, -2.9, 1.5, hd - 0.42); for (let i = 0; i < 4; i++) lantern(g, -3.6 + i * 0.45, 1.75, hd - 0.42, 0.32, ['gold', 'lilac', 'gold', 'coral'][i]);
  }
  function tower(g, L) {
    const q = new THREE.Group(); q.position.set(T.x, 0, T.z); g.add(q); const h = T.S / 2, b = T.S / 4; box(q, 'stone', T.S + 0.5, 1.0, T.S + 0.5, 0, 0, 0); let y = 0.22;
    T.STOREYS.forEach((sh, s) => { const base = s ? 'wall_plaster' : 'wall_stone', sy = sh / 3; for (let k = 0; k < 4; k++) { if (k === 3 && !s) continue; const a = k * 90, r = a * Math.PI / 180; for (const u of [-1, 1]) { const door = !s && k === 0, x = Math.sin(r) * h + Math.cos(r) * u * b, z = Math.cos(r) * h - Math.sin(r) * u * b; piece(q, s ? base + (s === 1 ? '_grid' : '_base') : base, x, y, z, a, [b, sy, 1]); if (door && u > 0) { box(q, board(), 1.05, 2.1, 0.12, 0, 1.25, h + 0.12); box(q, 'timber', 1.35, 0.16, 0.2, 0, 2.36, h + 0.14); for (const e of [-1, 1]) box(q, 'timber', 0.15, 2.2, 0.2, e * 0.6, 1.2, h + 0.14); for (const e of [0.7, 1.8]) box(q, 'iron', 0.95, 0.07, 0.05, 0, e, h + 0.2); } } if (s === 1 && k !== 3) { box(q, 'timber', k % 2 ? 0.14 : 0.78, 1.3, k % 2 ? 0.78 : 0.14, Math.sin(r) * (h + 0.09), y + 1.6, Math.cos(r) * (h + 0.09)); box(q, 'glassDay', k % 2 ? 0.16 : 0.56, 1.08, k % 2 ? 0.56 : 0.16, Math.sin(r) * (h + 0.1), y + 1.6, Math.cos(r) * (h + 0.1)); } }
      for (const [cx, cz, r] of [[1, 1, -90], [1, -1, 0], [-1, -1, 90], [-1, 1, 180]]) piece(q, s ? 'corner_wood_wide' : 'corner_stone', cx * h, y, cz * h, r, [1.1, sy, 1.1]); y += sh; box(q, 'timber', T.S + 0.44, 0.2, T.S + 0.44, 0, y, 0); });
    // the open room of the bell, its beam, the roof, and the lamp on top that is seen from the lanes
    y = T.TOP; box(q, 'stone', T.S + 0.5, 0.14, T.S + 0.5, 0, y + 0.12, 0); for (const cx of [-1, 1]) for (const cz of [-1, 1]) { box(q, 'timber', 0.26, T.OPEN, 0.26, cx * (h - 0.1), y + T.OPEN / 2, cz * (h - 0.1)); for (const k of [0, 1]) box(q, 'timber', k ? 0.11 : 0.95, 0.11, k ? 0.95 : 0.11, cx * (h - 0.1 - (k ? 0 : 0.34)), y + T.OPEN - 0.42, cz * (h - 0.1 - (k ? 0.34 : 0)), 0, k ? -cz * 0.8 : 0, k ? 0 : cx * 0.8); }
    for (const s of [-1, 1]) { for (const k of [0, 1]) { box(q, 'timber', k ? 0.1 : T.S, 0.1, k ? T.S : 0.1, k ? s * (h - 0.1) : 0, y + 0.85, k ? 0 : s * (h - 0.1)); box(q, 'timber', k ? 0.22 : T.S + 0.3, 0.22, k ? T.S + 0.3 : 0.22, k ? s * (h - 0.1) : 0, y + T.OPEN, k ? 0 : s * (h - 0.1)); for (let i = 0; i < 5; i++) box(q, 'timber', 0.06, 0.7, 0.06, k ? s * (h - 0.1) : -1 + i * 0.5, y + 0.5, k ? -1 + i * 0.5 : s * (h - 0.1)); } lantern(q, s * (h - 0.1), y + T.OPEN - 0.5, h + 0.12, 0.4, s > 0 ? 'gold' : 'coral'); }
    box(q, 'timber', T.S, 0.2, 0.2, 0, y + T.OPEN - 0.24, 0); const k = (h + 0.42) / 2.83, top = y + T.OPEN + 0.1; piece(q, 'roof_tower', 0, top + 0.57 * T.ROOF / 6.79, 0, 0, [k, T.ROOF / 6.79, k], { slots: { MI_RoundTiles: 'roof2' } });
    const ly = top + T.ROOF + 0.25; turned(q, 'brass', [[0.1, 0.34], [0.3, 0.28], [0.34, 0.2], [0.12, 0]], 8, 0, ly - 0.2, 0); lantern(q, 0, ly + 0.62, 0, 0.95); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.785; tube(q, 'brass', 0.03, 0.03, 1.12, Math.cos(a) * 0.46, ly + 0.62, Math.sin(a) * 0.46, 5); } turned(q, 'brass', [[0.02, 0.7], [0.05, 0.4], [0.14, 0.32], [0.5, 0.08], [0.56, 0]], 8, 0, ly + 1.16, 0);
    L.push([T.x, ly + 0.62, T.z, '#ffd27a'], [T.x, y + T.OPEN - 0.5, T.z + h + 0.12, '#ffd27a', 1]);
  }
  return {
    chapel: (d, g) => {
      const L = []; nave(g); inside(g, L); tower(g, L);
      for (const s of [-1, 1]) { box(g, 'timber', 0.08, 0.08, 0.7, s * 2.05, 3.5, hd + 0.45); lantern(g, s * 2.05, 2.98, hd + 0.72, 0.52, 'gold'); L.push([s * 2.05, 2.98, hd + 0.72]); piece(g, 'bush_flowers', s * 2.75, 0, hd + 1.15, 60 * s, 0.62, { kind: 'bush', lod: 1, accent: s > 0 ? 0 : 1 }); }
      for (const z of [-5, -2.4, 0.6]) for (const s of [-1, 1]) piece(g, 'bush_flowers', s * (hw + 0.75), 0, z + s * 0.4, z * 50, [0.7, 0.6, 0.6], { kind: 'bush', lod: 1, accent: (z > 0 ? 1 : 2) }); piece(g, 'vine_eave', -hw - 0.12, 3.3, 4.9, -90, 0.9);
      for (let i = 0; i < 7; i++) { const m = piece(g, 'stepping_round', (i % 2 ? 0.26 : -0.22), -0.02, hd + 1.95 + i * 1.12, i * 77, [1.05 + (i % 3) * 0.12, 0.75, 0.95], { kind: 'prop', lod: 1, slots: { PathRocks: 'stone' } }); m.children.forEach(quiet); }
      return L;
    },
  };
}
