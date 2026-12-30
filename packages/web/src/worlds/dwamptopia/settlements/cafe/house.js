// =============================================================================
// World: cafe/house.js
// Seb's Cafe as one sees it: a small plaster house whose whole front folds away, under a plum and cream awning. Inside a counter with a brass
// machine that has bicycle parts for handles, cakes in a glass case, a wall of jars and cups. village.js hands over its small builders and merges
// it all. Where things stand comes from plan.js. The panes of the case, steam, signs and prices that change are index.js.
// =============================================================================
import { cafeCounter, COLOURS, MACHINE } from './counter.js';
import * as THREE from 'three';
import { pairMat } from '../../../../characters/look/cohesion.js';
import { HOUSE, COUNTER, SHELF, TABLES, CHAIRS, SEAT } from './plan.js';

const PI = Math.PI, T = COUNTER.h;
/** The machine on the counter, and the cups that steam on the tables: [x, y, z, size]. index.js draws it. */
export { MACHINE };
export const STEAM = [[MACHINE[0] - 0.42, T + 0.3, 0.38, 0.6], [MACHINE[0] + 0.3, T + 0.78, 0.08, 0.7], [TABLES[0][0] + 0.16, 0.9, TABLES[0][1] + 0.1, 0.34], [TABLES[1][0] - 0.15, 0.9, TABLES[1][1] + 0.08, 0.34], [TABLES[2][0] + 0.12, 0.9, TABLES[2][1] - 0.12, 0.34]];

/** What stands in the lamplight has its own copies of the colours; glow(level 0..1) warms them as the village's lamps come on. */
const warm = [];
function lamplit([lit, dark], i) { const m = pairMat('prop', [lit, dark], { emissive: [0.0011, 0.0007, 0.0001 * (i + 1)] }), c = new THREE.Color(lit); warm.push([m.userData.look.u.uEmis.value, c.r * 0.42, c.g * 0.25, c.b * 0.10]); return m; }
export function glow(level) { for (const [v, r, g, b] of warm) v.set(r * level, g * level, b * level); }

export function cafeKinds({ piece, box, tube, turned, lantern, flue }) {
  const P = (lit, dark, o) => pairMat('prop', [lit, dark], o || {});
  const ball = new THREE.SphereGeometry(1, 12, 8), half = new THREE.SphereGeometry(1, 14, 6, 0, PI * 2, 0, PI / 2), ring = new THREE.TorusGeometry(1, 0.12, 6, 20), scallop = new THREE.CircleGeometry(1, 12, PI, PI);
  const put = (g, geo, m, x, y, z, s, r = [0, 0, 0]) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); if (typeof s === 'number') q.scale.setScalar(s); else q.scale.set(...s); q.rotation.set(...r); q.castShadow = true; g.add(q); return q; };
  const bar = (g, m, a, b, r) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length(), q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 7), m); q.position.copy(A).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); q.castShadow = true; g.add(q); return q; };

  return { cafe(d, g) {
    warm.length = 0; const COLD = {}, LIT = {}; Object.entries(COLOURS).forEach(([n, c], i) => { COLD[n] = P(...c); LIT[n] = lamplit(c, i); }); const BOARD = P('#8f4b73', '#56305b'), BOARD_IN = lamplit(['#8f4b73', '#56305b'], 20), FLOOR = lamplit(['#8a5d47', '#57364a'], 21), WALL_IN = lamplit(['#f0e3cc', '#b99aa0'], 22), BEAM_IN = lamplit(['#8a6353', '#5c3c50'], 23);
    const { PLUM, CREAM, WALNUT, BRASS, COPPER, CUP, COFFEE, LEAF, BLUSH, OAT, SLATE, CRUMB, JAM } = COLD;
    const { W, D, SH, RISE, AWN } = HOUSE, hw = W / 2, hd = D / 2;

    // floor: long walnut boards inside, brick-sized cream slabs on the terrace, both almost level with the grass
    box(g, 'stone', W + 0.36, 0.3, D + 0.36, 0, -0.14, 0).castShadow = false;
    for (let i = 0; i < 9; i++) box(g, i % 2 ? LIT.WALNUT : FLOOR, W - 0.1, 0.1, D / 9 - 0.004, 0, 0.0, -hd + (i + 0.5) * D / 9).castShadow = false;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { if (j === 3 && (i < 2 || i === 8)) continue; box(g, (i + j) % 3 ? 'stone' : OAT, 0.74, 0.18, 0.7, -3.08 + i * 0.77 + (j % 2) * 0.05, -0.06, hd + 0.62 + j * 0.76, ((i * 7 + j * 5) % 5 - 2) * 0.012).castShadow = false; }

    // walls: three closed sides. Cream above, plum boards below, inside and out
    const wall = (w, x, z, ry, n, out) => { const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = ry; g.add(q); box(q, 'plaster', w, SH, 0.16, 0, SH / 2, 0); box(q, 'stone', w + 0.1, 0.34, 0.16, 0, 0.12, out * 0.08);
      box(q, WALL_IN, w - 0.2, SH - 1.1, 0.02, 0, (SH + 0.9) / 2, -out * 0.085); for (const s of [-1, 1]) { const inn = s === -out; box(q, inn ? LIT.PLUM : PLUM, w - 0.1, 0.92, 0.02, 0, 0.5, s * 0.085); for (let i = 0; i < n; i++) box(q, i % 2 ? (inn ? LIT.PLUM : PLUM) : inn ? BOARD_IN : BOARD, w / n - 0.025, 0.92, 0.05, (i - (n - 1) / 2) * w / n, 0.5, s * 0.1); box(q, inn ? BEAM_IN : 'timber', w, 0.08, 0.1, 0, 0.99, s * 0.11); } box(q, 'timber', w + 0.1, 0.16, 0.26, 0, SH - 0.06, 0); return q; };
    const back = wall(W, 0, -hd, 0, 16, -1), left = wall(D, -hw, 0, PI / 2, 12, -1), right = wall(D, hw, 0, PI / 2, 12, 1);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 'timber', 0.26, SH, 0.26, sx * hw, SH / 2, sz * hd);
    // a round-topped window in each side wall, seen from the lane and from the gardens
    for (const q of [left, right]) for (const s of [-1, 1]) { const z = s * 0.1; box(q, 'timber', 1.36, 1.02, 0.08, 0, 1.72, z); put(q, new THREE.CylinderGeometry(0.68, 0.68, 0.08, 20, 1, false, PI / 2, PI), WALNUT, 0, 2.23, z, 1, [PI / 2, 0, 0]);
      const GLOW = pairMat('building', ['#6f8cc0', '#3f4684'], { window: true }); box(q, GLOW, 1.14, 0.9, 0.03, 0, 1.75, z + s * 0.045); put(q, new THREE.CircleGeometry(0.57, 18, 0, PI), GLOW, 0, 2.2, z + s * 0.061, 1, [0, s > 0 ? 0 : PI, 0]); box(q, 'timber', 0.05, 1.4, 0.05, 0, 1.98, z + s * 0.06); box(q, 'timber', 1.2, 0.05, 0.05, 0, 2.18, z + s * 0.06); box(q, 'timber', 1.5, 0.08, 0.24, 0, 1.2, z + s * 0.06); }
    for (const [q, s] of [[left, -1], [right, 1]]) for (let i = -1; i <= 1; i++) piece(q, 'bush_flowers', i * 0.42, 1.2, s * 0.2, i * 80 + 30, [0.24, 0.22, 0.18], { kind: 'bush', lod: 1, accent: 1 });

    // the open front: a beam on two posts, and three narrow glazed doors folded back at each side
    box(g, 'timber', W + 0.3, 0.3, 0.28, 0, SH - 0.13, hd); box(g, PLUM, W - 0.3, 0.12, 0.3, 0, SH - 0.34, hd);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = new THREE.Group(); q.position.set(s * (hw - 0.2 - i * 0.075), 0, hd + 0.3); q.rotation.y = s * (0.08 - i * 0.09); g.add(q); for (const z of [-0.3, 0.3]) box(q, PLUM, 0.05, 2.62, 0.09, 0, 1.37, z); for (const y of [0.1, 0.78, 1.68, 2.64]) box(q, PLUM, 0.05, 0.09, 0.56, 0, y, 0); box(q, PLUM, 0.03, 0.62, 0.54, 0, 0.44, 0); box(q, BRASS, 0.09, 0.14, 0.03, 0, 1.08, 0.3); }

    // roof: lilac tiles, a plaster gable in front with a round window, a small chimney
    const R = new THREE.Group(); R.position.y = SH; g.add(R); const kx = W / 6, ky = RISE / 4.38, slots = { MI_RoundTiles: 'roof2' };
    piece(R, 'roof_6x6', 0, 0, 0.1, 0, [kx, ky, (D + 0.5) / 6], { slots }); piece(R, 'gable_6', 0, 0, hd, 0, [kx, ky, 1]); piece(R, 'gable_6', 0, 0, -hd, 180, [kx, ky, 1]);
    piece(R, 'chimney', -1.5, 0.75, -1.1, 0, [0.85, 0.9, 0.85]); if (flue) flue(g, -1.5, SH + 3.05, -1.1, 0.7); box(g, BEAM_IN, W - 0.2, 0.08, D - 0.2, 0, SH - 0.02, 0); for (let i = -1; i <= 1; i++) box(g, LIT.WALNUT, 0.16, 0.18, D - 0.3, i * 1.75, SH - 0.14, 0);

    // the awning: eleven strips on two brass rods, a scalloped edge
    const n = 11, y1 = SH - 0.1, y0 = 2.66, len = Math.hypot(AWN, y1 - y0), tilt = Math.atan2(y1 - y0, AWN), aw = W + 0.5;
    for (let i = 0; i < n; i++) { const m = i % 2 ? CREAM : PLUM, x = (i - (n - 1) / 2) * aw / n; box(g, m, aw / n + 0.004, 0.04, len, x, (y0 + y1) / 2, hd + 0.16 + AWN / 2, 0, tilt); for (const s of [0, PI]) put(g, scallop, m, x, y0 - 0.06, hd + 0.16 + AWN + (s ? -0.004 : 0.004), [aw / n / 2, 0.17, 1], [0, s, 0]); box(g, m, aw / n + 0.004, 0.1, 0.025, x, y0 - 0.03, hd + 0.16 + AWN); }
    for (const s of [-1, 1]) bar(g, BRASS, [s * (hw + 0.1), 2.05, hd + 0.12], [s * (hw + 0.1), y0 + 0.02, hd + 0.08 + AWN], 0.022); bar(g, BRASS, [-aw / 2, y0, hd + 0.13 + AWN], [aw / 2, y0, hd + 0.13 + AWN], 0.02);
    // over the sign: a cup whose steam bends into a small bicycle wheel
    { const y = SH + 1.42, z = hd + 0.2; put(g, half, BRASS, 0, y + 0.02, z, [0.27, 0.3, 0.09], [PI, 0, 0]); put(g, ring, BRASS, 0.32, y - 0.1, z, [0.1, 0.1, 0.09]); box(g, BRASS, 0.62, 0.035, 0.08, 0, y - 0.31, z); put(g, ring, BRASS, 0, y + 0.32, z, [0.19, 0.19, 0.16]); for (let i = 0; i < 4; i++) box(g, BRASS, 0.37, 0.014, 0.02, 0, y + 0.32, z, 0, 0, i * PI / 4); }

    { const { PLUM, CREAM, WALNUT, BRASS, COPPER, CUP, COFFEE, LEAF, BLUSH, OAT, SLATE, CRUMB, JAM } = LIT;
    cafeCounter(g, LIT, { box, tube, turned, put, bar, ball, half, ring, BOARD_IN });

    // the wall behind: two boards of jars, cups on hooks, tins, a trailing plant
    { const q = SHELF; box(g, WALNUT, q.w, 0.9, q.d, q.x, 0.45, q.z); box(g, OAT, q.w + 0.06, 0.05, q.d + 0.05, q.x, 0.92, q.z); for (let i = 0; i < 5; i++) { box(g, PLUM, q.w / 5 - 0.06, 0.74, 0.03, q.x + (i - 2) * q.w / 5, 0.47, q.z + q.d / 2 + 0.01); put(g, ball, BRASS, q.x + (i - 2) * q.w / 5 + 0.3, 0.6, q.z + q.d / 2 + 0.04, 0.022); }
      for (const y of [1.5, 2.04]) { box(g, WALNUT, 2.7, 0.05, 0.28, q.x - 0.85, y, -hd + 0.24); for (const s of [-1, 1]) box(g, BRASS, 0.03, 0.16, 0.2, q.x - 0.85 + s * 1.2, y - 0.09, -hd + 0.2); }
      const jar = (x, y, z, m, s = 1) => { turned(g, m, [[0.01, 0], [0.085 * s, 0], [0.095 * s, 0.03], [0.095 * s, 0.17 * s], [0.07 * s, 0.2 * s]], 12, x, y, z); tube(g, 'timber', 0.075 * s, 0.075 * s, 0.045, x, y + 0.215 * s, z, 12); };
      [COFFEE, OAT, COFFEE, LEAF, BLUSH, COFFEE, CRUMB, LEAF, JAM].forEach((m, i) => jar(q.x - 2.05 + i * 0.29, 1.525, -hd + 0.25, m, 1 - (i % 3) * 0.12)); [BRASS, PLUM, BLUSH, BRASS, LEAF].forEach((m, i) => { box(g, m, 0.2, 0.26, 0.17, q.x - 1.95 + i * 0.27, 2.2, -hd + 0.24, i * 0.06 - 0.1); box(g, CREAM, 0.13, 0.1, 0.01, q.x - 1.95 + i * 0.27, 2.2, -hd + 0.335, i * 0.06 - 0.1); });
      for (let i = 0; i < 7; i++) { const x = q.x - 2.0 + i * 0.38; turned(g, [CUP, BLUSH, CUP, PLUM][i % 4], [[0.03, 0], [0.055, 0.02], [0.062, 0.1], [0.05, 0.1]], 12, x, 1.33, -hd + 0.3); put(g, ring, [CUP, BLUSH, CUP, PLUM][i % 4], x + 0.07, 1.385, -hd + 0.3, 0.028); bar(g, BRASS, [x, 1.43, -hd + 0.3], [x, 1.48, -hd + 0.3], 0.006); }
      piece(g, 'vase_tall', q.x - 0.0, 2.065, -hd + 0.24, 0, 0.5); piece(g, 'plant_low', q.x - 0.0, 2.24, -hd + 0.26, 40, 0.26, { kind: 'plant' }); for (let i = 0; i < 4; i++) turned(g, i % 2 ? CUP : BLUSH, [[0.05, 0], [0.15, 0.02], [0.14, 0.03], [0.01, 0.02]], 14, q.x - 1.7, 0.945 + i * 0.025, q.z);
      // a hand mill with a small bicycle wheel to turn it
      box(g, WALNUT, 0.24, 0.22, 0.22, q.x - 0.95, 1.055, q.z + 0.02); turned(g, COPPER, [[0.03, 0], [0.13, 0.14], [0.12, 0.14]], 14, q.x - 0.95, 1.165, q.z + 0.02); put(g, ring, BRASS, q.x - 0.79, 1.14, q.z + 0.02, [0.15, 0.15, 0.12], [0, PI / 2, 0]); for (let i = 0; i < 3; i++) box(g, BRASS, 0.012, 0.29, 0.012, q.x - 0.79, 1.14, q.z + 0.02, 0, i * PI / 3);
      // the slate for prices, framed (index.js writes on it)
      box(g, 'timber', 1.5, 1.1, 0.05, q.x + 1.45, 1.88, -hd + 0.12); box(g, SLATE, 1.38, 0.98, 0.02, q.x + 1.45, 1.88, -hd + 0.15); } }

    // tables and chairs: walnut squares on one foot; bent backs, plum seats, no two cushions quite alike
    TABLES.forEach(([x, z], i) => { const a = [0.05, -0.04, 0.03][i], q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = a; g.add(q); box(q, WALNUT, 0.66, 0.045, 0.66, 0, 0.75, 0); box(q, BRASS, 0.68, 0.02, 0.68, 0, 0.73, 0); tube(q, 'iron', 0.032, 0.04, 0.66, 0, 0.4, 0, 9); for (const r of [PI / 4, -PI / 4]) box(q, 'iron', 0.56, 0.035, 0.06, 0, 0.06, 0, r);
      turned(q, CUP, [[0.04, 0], [0.095, 0.01], [0.09, 0.018], [0.01, 0.012]], 14, 0.16 - 0.3 * (i === 1), 0.775, 0.1); turned(q, i % 2 ? BLUSH : CUP, [[0.025, 0], [0.045, 0.01], [0.058, 0.075], [0.048, 0.075]], 12, 0.16 - 0.3 * (i === 1), 0.785, 0.1); tube(q, COFFEE, 0.047, 0.047, 0.006, 0.16 - 0.3 * (i === 1), 0.848, 0.1, 12); turned(q, PLUM, [[0.03, 0], [0.05, 0.05], [0.025, 0.11], [0.032, 0.13]], 10, -0.02, 0.775, -0.16); piece(q, 'bush_flowers', -0.02, 0.86, -0.16, i * 70, 0.11, { kind: 'bush', lod: 1, accent: i }); });
    CHAIRS.forEach(([x, z, yaw], i) => { const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = yaw; g.add(q); tube(q, WALNUT, 0.205, 0.195, 0.04, 0, SEAT - 0.045, 0, 16); tube(q, i % 3 ? PLUM : BLUSH, 0.18, 0.19, 0.045, 0, SEAT - 0.005, 0, 16);
      for (const s of [-1, 1]) { bar(q, WALNUT, [s * 0.13, SEAT - 0.05, 0.12], [s * 0.17, 0.02, 0.17], 0.018); bar(q, WALNUT, [s * 0.13, SEAT - 0.05, -0.12], [s * 0.16, 0.02, -0.19], 0.018); bar(q, WALNUT, [s * 0.165, SEAT - 0.04, -0.13], [s * 0.15, 0.78, -0.2], 0.017); }
      put(q, new THREE.TorusGeometry(0.15, 0.017, 6, 14, PI), WALNUT, 0, 0.77, -0.2, [1, 0.85, 1]); put(q, new THREE.TorusGeometry(0.075, 0.013, 6, 14), WALNUT, 0, 0.7, -0.19, 1); });

    // at the corners of the front: tubs with small round trees
    for (const s of [-1, 1]) { turned(g, PLUM, [[0.17, 0], [0.24, 0.4], [0.26, 0.4], [0.26, 0.46], [0.2, 0.46]], 14, s * 3.02, 0.03, 2.72); tube(g, 'timber', 0.026, 0.034, 0.55, s * 3.02, 0.72, 2.72, 7); for (const [px, py, pz, r] of [[0, 1.16, 0, 0.26], [0.11, 1.05, 0.09, 0.17], [-0.12, 1.08, -0.06, 0.18]]) put(g, ball, LEAF, s * 3.02 + px, py, 2.72 + pz, r); for (let i = 0; i < 6; i++) put(g, ball, i % 2 ? BLUSH : CREAM, s * 3.02 + Math.sin(i * 1.9) * 0.24, 1.05 + (i % 3) * 0.12, 2.72 + Math.cos(i * 1.9) * 0.24, 0.032); }

    // the bicycle stand: three brass hoops on a sleeper
    box(g, 'timber', 1.4, 0.1, 0.2, 3.0, 0.06, 5.75); for (let i = -1; i <= 1; i++) put(g, new THREE.TorusGeometry(0.2, 0.022, 7, 16, PI), BRASS, 3.0 + i * 0.45, 0.4, 5.75, 1); for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) bar(g, BRASS, [3.0 + i * 0.45 + s * 0.2, 0.08, 5.75], [3.0 + i * 0.45 + s * 0.2, 0.42, 5.75], 0.022);
    // the board by the lane (index.js writes on both sides)
    for (const s of [-1, 1]) { const q = new THREE.Group(); q.position.set(-1.7, 0.5, 5.15 + s * 0.13); q.rotation.set(-s * 0.2, 0, 0); g.add(q); box(q, PLUM, 0.56, 0.9, 0.035, 0, 0, 0); box(q, SLATE, 0.46, 0.72, 0.012, 0, 0.03, s * 0.02); }

    // light: two paper lanterns over the counter, one over the way in, one at each end of the awning
    const L = [[-0.1, 2.45, 0.75, 0.4, 'gold'], [1.95, 2.45, 0.75, 0.4, 'coral'], [0.6, 2.35, -1.2, 0.36, 'gold'], [-3.0, 2.3, 3.72, 0.34, 'coral'], [3.0, 2.3, 3.72, 0.34, 'gold']]; for (const [x, y, z, s, col] of L) { lantern(g, x, y, z, s, col); if (z < hd) box(g, 'rope', 0.012, SH - 0.2 - y, 0.012, x, (SH - 0.2 + y) / 2 + s * 0.5, z); }
    return L.map(([x, y, z, , col]) => [x, y, z, col === 'coral' ? '#ffb48a' : '#ffd27a']);
  } };
}
