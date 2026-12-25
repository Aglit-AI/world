// =============================================================================
// Aglitica: earth/quillrise/places.js — the Leafstack, the Listening Bowl, California Memorial Stadium, the Far Window and the Long Landing. Each builder gets
// the group of its place (x = u and z = v from the middle of the place, y from its level ground) and the solids that stand there (blocks.js).
// =============================================================================
import { doeWindows } from './berkeley.js';
import { kit, rnd, TAU } from './parts.js';
const PI = Math.PI;

/** Doe Library: pillars like piles of books, tall lit windows, and the tree that took over the upper reading room. */
export function library(g) {
  doeWindows(g);
  const { box, rod, bough, ring, leaves, lamp, post, petal, ivy } = kit(g);
  box('stone', 46, 16, 17, 0, 5, -20); box('trim', 46.8, 0.5, 17.8, 0, 13.0, -20); box('old', 46.4, 1.4, 17.4, 0, 0.4, -20); box('stone', 30, 5, 12, 0, 15.5, -21); box('trim', 30.8, 0.5, 12.8, 0, 18.0, -21);
  box('stone', 11, 11, 22, -29, 2.5, -16); box('trim', 11.7, 0.5, 22.7, -29, 8.1, -16); box('old', 11, 8.5, 14, 29, 1.25, -20);
  for (let i = 0; i < 6; i++) box('slab', 26, 0.3 * (i + 1) + 1, 0.62, 0, (0.3 * (i + 1) - 1) / 2, -4.3 - i * 0.6); box('slab', 30, 2.8, 4, 0, 0.4, -9.6);
  // nine pillars, each a pile of giant books that never quite lines up
  for (let i = -4; i <= 4; i++) { let y = 1.8; for (let k = 0; y < 9.1; k++) { const h = 0.5 + rnd(i * 13 + k) * 0.55, a = (rnd(i * 7 + k * 3) - 0.5) * 0.7, c = ['cream', 'wood', 'copper', 'trim', 'cloth', 'pale'][Math.floor(rnd(i * 5 + k * 11) * 6)]; box(c === 'cream' || c === 'cloth' ? (c === 'cream' ? 'trim' : 'wood') : c, 1.42, 0.12, 1.16, i * 3.2, y + 0.06, -10.6, a); box('cream', 1.3, h - 0.2, 1.04, i * 3.2 + 0.03, y + h / 2, -10.6, a, 0, 0, false); box(c === 'cream' || c === 'cloth' ? 'wood' : c, 1.42, 0.12, 1.16, i * 3.2, y + h - 0.06, -10.6, a); y += h; } box('trim', 1.9, 0.5, 1.7, i * 3.2, 9.5, -10.6); }
  box('trim', 29.6, 0.7, 2.6, 0, 10.0, -10.7); for (let i = 0; i < 8; i++) { const x = -11.2 + i * 3.2, door = i === 3 || i === 4; box('dark', 2.0, door ? 5.4 : 6, 0.14, x, door ? 4.5 : 5.2, -11.56); if (!door) for (const s of [-1, 1]) box('lamp', 0.7, 5.4, 0.16, x + s * 0.45, 5.2, -11.6, 0, 0, 0, false); else box('wood', 1.8, 4.9, 0.16, x, 4.25, -11.6); lamp(x, 8.7, -10.9, 0.6); }
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x = s * (17.4 + i * 3.4); box('dark', 1.9, 6.4, 0.14, x, 6, -11.56); box('lamp', 1.3, 5.8, 0.16, x, 6, -11.6, 0, 0, 0, false); box('trim', 0.16, 6, 0.24, x, 6, -11.62); ring('trim', 1.05, 0.2, x, 9.2, -11.6, 0, 0, PI); box('trim', 2.6, 0.3, 0.6, x, 2.7, -11.7); }
  for (let i = 0; i < 4; i++) { const z = -8.6 - i * 5; box('dark', 0.14, 3.6, 2, -23.44, 4.2, z + 1.4); box('lamp', 0.16, 3.1, 1.4, -23.4, 4.2, z + 1.4, 0, 0, 0, false); } for (let i = 0; i < 3; i++) { const x = -32 + i * 3; box('dark', 1.6, 4, 0.14, x, 4.2, -4.94); box('lamp', 1.1, 3.4, 0.16, x, 4.2, -4.9, 0, 0, 0, false); ring('trim', 0.9, 0.17, x, 6.2, -4.9, 0, 0, PI); }
  // the upper room: glass between ribs, a copper leaf at each end, and the tree
  for (let i = 0; i < 7; i++) { const x = -12.6 + i * 4.2; box('lamp', 2.6, 3.2, 0.14, x, 15.6, -14.95, 0, 0, 0, false); box('wood', 0.4, 4.4, 0.5, x + 2.1, 15.6, -14.9); }
  for (const s of [-1, 1]) for (const z of [-24, -18]) petal('copper', s * PI / 2, 14.6, 5.4, 4.4, 3.6, 1.5, 0, 18.2, z); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) petal('copper', s * PI / 2, 5.8, 0.3, 3.4, 3.2, 0.5, -29, 8.2, -23.6 + i * 5);
  bough('bark', [[2, 12, -21, 1.7], [2.6, 19, -21.4, 1.25], [1.4, 24, -21, 0.9], [2, 28.5, -21, 0.55]], 9); for (const [x, y, z, r] of [[2, 31.4, 0, 6], [-5.6, 27.6, 1.6, 4.6], [9.4, 27.2, -1, 5], [2, 26.4, 5.2, 4], [3.6, 26, -5.6, 4.2], [-1, 29.6, -4, 4]]) { bough('bark', [[1.9, 23, -21, 0.6], [(x + 2) / 2, (y + 22) / 2, -21 + z / 2, 0.4], [x, y - 0.8, -21 + z, 0.2]], 6); leaves(x, y, -21 + z, r, r * 0.5, y > 28 ? 'leaf2' : 'leaf'); }
  for (let i = 0; i < 5; i++) { const x = -8 + i * 4.4; rod('wood', 0.03, 0.03, 2.4, x, 24.2 - Math.abs(x) * 0.12, -17.4 + rnd(i) * 2, 4); lamp(x, 22.7 - Math.abs(x) * 0.12, -17.4 + rnd(i) * 2, 0.9); }
  // the east wing lost its roof: shelves stand in the open and the ivy reads them
  for (let i = 0; i < 4; i++) { const z = -25 + i * 3.4; box('wood', 9, 0.2, 1.1, 29, 6.9, z); for (let k = 0; k < 11; k++) box(['cream', 'cloth', 'copper', 'pale', 'brass'][Math.floor(rnd(i * 17 + k) * 5)], 0.5, 0.9 + rnd(i * 9 + k) * 0.5, 0.8, 25 + k * 0.76, 7.5, z, 0, 0, (rnd(k + i * 3) - 0.5) * 0.24, false); box('wood', 0.3, 3.4, 1.2, 24.4, 7.2, z); box('wood', 0.3, 3.4, 1.2, 33.6, 7.2, z); }
  ivy(29, -12.9, 1, 0, 10, 6.6, 0, 1, 21); ivy(-23.4, -8, 0, 1, 5, 7, 1, 0, 4); ivy(18, -11.4, 1, 0, 5, 11, 0, 1, 8); ivy(0, -28.6, 1, 0, 40, 9, 0, -1, 15);
  for (const s of [-1, 1]) { post(s * 14.4, -2, -s * 0.8); post(s * 14.4, 10, -s * 1.2); for (let i = 0; i < 4; i++) { leaves(s * (17 + i * 2.2), 0.3, -8.4 - rnd(i) * 2, 1.2, 0.9, i % 2 ? 'bloom' : 'leaf'); } }
}

/** Greek Theatre: seats of stone and boards up the hillside, and a fan of copper leaves that throws every word at them. */
export function theatre(g, list) {
  const { box, rod, bough, leaves, lamp, petal } = kit(g), put = (k, w, h, d, q, x, y) => box(k, w, h, d, q.x - g.position.x + q.c * x, y, q.z - g.position.z - q.s * x, Math.atan2(q.s, q.c), 0, 0, k !== 'trim');
  list.filter((q) => q.hx < 0.7 && q.hz > 1 && q.hz < 7).forEach((q, i) => { const top = q.top - g.position.y, base = q.base - g.position.y, r = rnd(i); put(r > 0.55 ? 'old' : 'stone', q.hx * 2, top - base - 0.1, q.hz * 2, q, 0, (top + base) / 2 - 0.05); if (r > 0.12) put(r > 0.7 ? 'wood' : r > 0.4 ? 'pale' : 'trim', q.hx * 2 + 0.16, 0.12, q.hz * 2 - 0.12, q, 0, top - 0.06); else leaves(q.x - g.position.x, top, q.z - g.position.z, 0.95, 0.35, r > 0.06 ? 'leaf2' : 'bloom'); if (i % 12 === 0 || i % 12 === 5 || i % 12 === 11) if (Math.floor(i / 12) % 2 === 0) { rod('wood', 0.07, 0.1, 2, q.x - g.position.x, top + 1, q.z - g.position.z, 6); lamp(q.x - g.position.x, top + 2.3, q.z - g.position.z, 0.6); } });
  box('wood', 9, 0.24, 24, -17, 1.08, 0); box('old', 8.8, 3, 23.8, -17, -0.55, 0); for (let i = 0; i < 12; i++) box(i % 2 ? 'pale' : 'wood', 8.9, 0.05, 1.86, -17, 1.2, -11 + i * 2, 0, 0, 0, false); for (let i = 0; i < 3; i++) box('slab', 0.62, 0.4 * (i + 1) + 1, 6, -10.9 - i * 0.6, (0.4 * (i + 1) - 1) / 2, 0);
  for (let i = -3; i <= 3; i++) if (i) { bough('old', [[-21, -1, i * 3.2, 0.72], [-21, 4, i * 3.2, 0.56], [-21.1, 9.2, i * 3.2, 0.62]], 8); lamp(-20.1, 6.4, i * 3.2, 0.7); } box('trim', 1.9, 1.1, 22.2, -21, 9.6, 0);
  for (let i = -4; i <= 4; i++) { const a = i * 0.21, n = petal('copper', PI / 2, 0, 2.6, 9.4 - Math.abs(i) * 0.85, 1.75, -0.6, -22.6, 9.4, i * 2.1); n.rotation.x = a * 0.9; }
  for (const s of [-1, 1]) { leaves(-21, 0.6, s * 12.6, 1.8, 1.4); leaves(-18.6, 0.4, s * 13.4, 1.1, 0.8, 'bloom'); }
}

/** California Memorial Stadium: a ring of arches, patched where it fell, with bent masts that hold lamps over the seats and a drum of brass in the middle. */
export function stadium(g, list) {
  const { box, rod, turned, bough, ring, leaves, lamp } = kit(g), G = g.position;
  let i = 0; for (const q of list) if (Math.abs(q.hx - 1.2) < 0.01) {
    const x = q.x - G.x, z = q.z - G.z, yaw = Math.atan2(q.s, q.c), top = q.top - G.y, lo = q.base - G.y, r = Math.hypot(x, z), ox = x / r, oz = z / r, low = top < 16, n = i++; box(n % 5 === 1 ? 'old' : 'stone', 2.4, top - lo, q.hz * 2, x, (top + lo) / 2, z, yaw); box(low ? 'wood' : 'trim', 3, 0.5, q.hz * 2 + 0.1, x, top + 0.1, z, yaw);
    box('trim', 0.7, top + 3, 0.9, x + ox * 1.3 + q.s * q.hz, top / 2 - 1.5, z + oz * 1.3 + q.c * q.hz, yaw); const y = top - 5.2; box('dark', 0.16, 4.4, 4.4, x + ox * 1.24, y, z + oz * 1.24, yaw); ring('trim', 2.3, 0.26, x + ox * 1.3, y + 2.1, z + oz * 1.3, yaw + PI / 2, 0, PI); box('dark', 0.16, 3.2, 5.4, x - ox * 1.24, top - 3, z - oz * 1.24, yaw); box('lamp', 0.18, 1.0, 1.0, x + ox * 1.26, y - 0.2, z + oz * 1.26, yaw, 0, 0, false);
    if (low) for (let k = 0; k < 3; k++) box(k % 2 ? 'pale' : 'wood', 0.18, 0.8, 8, x + ox * 1.4, top - 0.6 - k * 1.1, z + oz * 1.4, yaw, (rnd(n + k) - 0.5) * 0.08);
    if (n % 4 === 0) { bough('wood', [[x, top - 0.5, z, 0.42], [x + ox * 0.6, top + 5, z + oz * 0.6, 0.32], [x - ox * 1.6, top + 9.6, z - oz * 1.6, 0.24], [x - ox * 7, top + 11.6, z - oz * 7, 0.12]], 7); lamp(x - ox * 7, top + 10.2, z - oz * 7, 1.8); rod('brass', 0.46, 0.5, 0.7, x, top + 0.6, z, 8); } else if (n % 4 === 2) for (let k = 0; k < 3; k++) leaves(x + ox * (k - 0.6), top + 0.3, z + oz * (k - 0.6), 1.3 + rnd(n + k), 0.8, k ? 'leaf' : 'leaf2');
  }
  for (const s of [-1, 1]) { box('old', 5, 23, 5, -57, 8.5, s * 27.5); box('trim', 5.8, 0.6, 5.8, -57, 20.1, s * 27.5); turned('copper', [[3.5, 0], [3.2, 1.4], [2.0, 3.6], [0.7, 5.4], [0.05, 7.4]], 8, -57, 20.4, s * 27.5); lamp(-57, 28.4, s * 27.5, 1.3); box('cloth', 0.12, 9, 2.6, -59.6, 13, s * 27.5); box('brass', 0.3, 0.2, 3.2, -59.6, 17.6, s * 27.5); }
  turned('brass', [[5, -0.4], [5.1, 0.2], [4.8, 0.4], [4.5, 0.32], [0, 0.4]], 26, 0, 0, 0); ring('wood', 5.05, 0.16, 0, 0.28, 0, 0, PI / 2); ring('trim', 2.2, 0.06, 0, 0.4, 0, 0, PI / 2);
}

/** Charter Hill: a round floor out on the brow, and an empty frame that holds the whole slope and the water. */
export function lookout(g) {
  const { box, rod, turned, bough, ring, leaves, lamp, post, petal } = kit(g), X = -14;
  rod('old', 7.5, 8.3, 7, X, -2.4, 0, 28); rod('trim', 7.62, 7.62, 0.16, X, 1.12, 0, 28); for (let r = 0; r < 3; r++) { const R = 1.4 + r * 2.3, n = Math.round(R * 3); for (let i = 0; i < n; i++) { const a = (i + r * 0.5) / n * TAU; box(rnd(r * 9 + i) > 0.7 ? 'trim' : 'slab', R / n * TAU * 0.93, 0.05, 2.14, X + Math.sin(a) * R, 1.2, Math.cos(a) * R, a, 0, 0, false); } }
  for (let i = 0; i < 3; i++) box('slab', 0.62, 0.4 * (i + 1) + 1, 6, -5.1 - i * 0.6, (0.4 * (i + 1) - 1) / 2, 0);
  for (const s of [-1, 1]) { bough('old', [[X - 5.6, 0.6, s * 4.4, 0.72], [X - 5.6, 4, s * 4.5, 0.5], [X - 5.6, 7.2, s * 4.2, 0.48], [X - 5.6, 8.6, s * 3, 0.4], [X - 5.6, 9.0, s * 0.6, 0.34]], 8); bough('brass', [[X - 5.1, 1.4, s * 4.2, 0.07], [X - 5.2, 4.4, s * 3.5, 0.07], [X - 5.3, 6.9, s * 3.4, 0.07], [X - 5.3, 8.4, s * 1.4, 0.05]], 5); lamp(X - 5.0, 7.3, s * 2.9, 0.8); leaves(X - 5.6, 8.9, s * 3.4, 1.0, 0.6, 'leaf2'); leaves(X - 6.4, 1.2, s * 4.6, 0.9, 0.7, 'bloom'); }
  box('wood', 0.22, 0.1, 7.8, X - 6.6, 2.06, 0); box('old', 0.4, 0.3, 7.6, X - 6.6, 1.3, 0); for (let i = 0; i < 7; i++) box('brass', 0.07, 0.7, 0.07, X - 6.6, 1.72, -3.6 + i * 1.2); for (let i = 0; i < 5; i++) { rod('brass', 0.06, 0.08, 0.7 + i * 0.22, X - 5.6, 7.9 - i * 0.11, -0.9 + i * 0.45, 7); }
  // the shelter behind: one leaf of copper over a bench
  box('stone', 5, 7, 14, 15, 1.5, 0); box('trim', 5.7, 0.4, 14.6, 15, 5.1, 0); for (const z of [-4.4, 0, 4.4]) { box('dark', 0.14, 2.6, 2.6, 12.46, 2.2, z); box('lamp', 0.16, 2.0, 0.8, 12.43, 2.3, z - 0.55, 0, 0, 0, false); box('lamp', 0.16, 2.0, 0.8, 12.43, 2.3, z + 0.55, 0, 0, 0, false); } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) petal('copper', s * PI / 2, 3.2, 0.2, 2.8, 2.8, 0.6, 15, 5.2, -4.6 + i * 4.6);
  box('pale', 1.1, 0.14, 9, 11.2, 0.62, 0); for (const z of [-4, 0, 4]) box('wood', 0.9, 0.7, 0.2, 11.2, 0.25, z); for (const s of [-1, 1]) { post(-3, s * 5.4, -s * 1.57); leaves(15, 0.4, s * 8.2, 1.5, 1.1); }
  turned('wood', [[0.5, 0], [0.42, 0.2], [0.12, 0.4], [0.1, 1.2]], 8, X - 3.9, 1.2, -3.4); const t = rod('brass', 0.12, 0.2, 1.7, X - 4.1, 2.6, -3.4, 10, 0, 1.45); t.rotation.z = 1.45;
}

/** West Landing: two old piers with a string of cloth between them, and what the ferries left behind. */
export function landing(g) {
  const { box, rod, bough, ring, leaves, lamp, post } = kit(g);
  for (const s of [-1, 1]) { box('old', 2, 8, 2, 10, 1, s * 7); box('trim', 2.6, 0.36, 2.6, 10, 5.1, s * 7); bough('bark', [[10, 5, s * 7, 0.3], [10, 6.6, s * 7.2, 0.2], [10, 7.6, s * 6.4, 0.12]], 6); lamp(10, 6.5, s * 6.3, 1.0); ring('brass', 0.5, 0.07, 8.9, 3.4, s * 7, PI / 2); leaves(10.6, 0.3, s * 8.4, 1.1, 0.8, 'bloom'); leaves(9.2, 5.4, s * 7.4, 0.9, 0.6); post(-4, s * 6, -s * 1.57); }
  let last = null; for (let i = 0; i <= 12; i++) { const t = i / 12, q = [10, 7.6 - Math.sin(t * PI) * 1.4, -6.4 + t * 12.8, 0.03]; if (last) bough('wood', [last, q], 4); last = q; if (i && i < 12) box(['cloth', 'cream', 'copper'][i % 3], 0.05, 0.62, 0.5, 10, q[1] - 0.34, q[2], 0, 0, 0, false); }
}
