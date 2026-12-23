// =============================================================================
// Aglitica: earth/quillrise/tower.js — the Tall Hour: a pale shaft held by four living ribs, a ring of twelve lamps and no hands on two sides,
// one corner that fell and was mended with wood, and a bud of copper leaves over the bells. Its walls and stair stand in blocks.js.
// =============================================================================
import { kit, rnd, TAU } from './parts.js';
export const TOP = 44.66, A = 5.2;

export function tower(g) {
  const { box, rod, turned, bough, ring, leaves, lamp, post, petal, ivy } = kit(g), W = 0.7, IN = A * 2 + W;
  box('slab', 13.2, 1.3, 13.2, 0, -0.37, 0);
  // walls, the door in the south
  box('stone', W, TOP, IN, -A, TOP / 2, 0); box('stone', W, TOP, IN, A, TOP / 2, 0); box('stone', IN, TOP, W, 0, TOP / 2, -A);
  for (const s of [-1, 1]) box('stone', 3.6, TOP, W, s * 3.4, TOP / 2, A); box('stone', 3.2, TOP - 4.3, W, 0, 4.3 + (TOP - 4.3) / 2, A);
  ring('trim', 1.75, 0.24, 0, 3.0, A + 0.42, 0, 0, Math.PI); for (const s of [-1, 1]) box('trim', 0.46, 3.3, 0.5, s * 1.75, 1.45, A + 0.42); lamp(0, 5.5, A + 0.75, 0.8);
  // courses of trim, each a little further apart than the last
  for (const y of [6.6, 14.2, 23, 33.4]) for (const [x, z, w, d] of [[0, A + 0.4, IN + 0.3, 0.2], [0, -A - 0.4, IN + 0.3, 0.2], [A + 0.4, 0, 0.2, IN + 0.3], [-A - 0.4, 0, 0.2, IN + 0.3]]) box('trim', w, 0.42, d, x, y, z);
  // ribs like trunks: they root at the foot, hug the corners and open under the bells
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    bough('old', [[a * 7.4, -0.6, b * 7.4, 0.95], [a * 6.3, 1.6, b * 6.3, 0.8], [a * 5.75, 6, b * 5.75, 0.66], [a * 5.6, 20, b * 5.6, 0.54], [a * 5.7, 36, b * 5.7, 0.5], [a * 6.3, 42, b * 6.3, 0.52], [a * 7.0, 45.2, b * 7.0, 0.3]], 7);
    bough('old', [[a * 5.7, 37, b * 5.7, 0.3], [a * 4.4, 41.6, b * 6.1, 0.27], [a * 2.6, 44.5, b * 6.35, 0.18]], 6); bough('old', [[a * 5.7, 37, b * 5.7, 0.3], [a * 6.1, 41.6, b * 4.4, 0.27], [a * 6.35, 44.5, b * 2.6, 0.18]], 6);
  }
  // slits that follow the stair, each with a light behind
  for (let i = 0; i < 9; i++) { const k = i % 4, y = 9 + i * 3.4, q = (rnd(i) - 0.5) * 3, [x, z, ry] = [[q, A, 0], [A, -q, Math.PI / 2], [q, -A, 0], [-A, q, Math.PI / 2]][k], ox = k === 1 ? 0.37 : k === 3 ? -0.37 : 0, oz = k === 0 ? 0.37 : k === 2 ? -0.37 : 0; box('dark', 0.95, 2.5, 0.12, x + ox, y, z + oz, ry); box('lamp', 0.5, 1.9, 0.14, x + ox * 1.06, y - 0.1, z + oz * 1.06, ry, 0, 0, false); box('trim', 1.35, 0.24, 0.42, x + ox, y - 1.35, z + oz, ry); box('dark', 0.95, 2.5, 0.12, x - ox, y, z - oz, ry); box('lamp', 0.5, 1.9, 0.14, x - ox * 1.06, y - 0.1, z - oz * 1.06, ry, 0, 0, false); }
  // inside: bands of wood and cloth where the flights turn
  for (let i = 0; i < 10; i++) { const k = i % 4, y = 5.6 + i * 4.06; for (const s of [-1, 1]) box('wood', k % 2 ? 0.12 : 9.4, 0.3, k % 2 ? 9.4 : 0.12, k === 1 ? 4.8 : k === 3 ? -4.8 : 0, y + s * 1.7, k === 0 ? 4.8 : k === 2 ? -4.8 : 0); }
  // twelve lamps in a ring, south and west: nobody ever agreed where the hands should point
  for (const [x, z, ry] of [[0, A + 0.55, 0], [-A - 0.55, 0, Math.PI / 2]]) { ring('brass', 2.7, 0.15, x, 37.6, z, ry); ring('brass', 1.0, 0.09, x, 37.6, z, ry); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, s = Math.sin(a) * 2.7; lamp(x + (ry ? 0 : s), 37.6 + Math.cos(a) * 2.7, z + (ry ? s : 0), i % 3 ? 0.5 : 0.8); } }
  // the north-east corner fell once; boards, straps and a prop hold its place
  for (let i = 0; i < 9; i++) { const y = 24.4 + i * 1.02; box(i % 3 === 1 ? 'pale' : 'wood', 3.6 + rnd(i) * 1.1, 0.94, 0.16, A - 1.6, y, -A - 0.46, 0, 0, (rnd(i + 9) - 0.5) * 0.05); box(i % 3 === 2 ? 'pale' : 'wood', 0.16, 0.94, 3.4 + rnd(i + 5) * 1.2, A + 0.46, y, -A + 1.6, 0, (rnd(i + 3) - 0.5) * 0.05); }
  for (const y of [25.4, 29, 32.4]) { box('brass', 4.8, 0.16, 0.1, A - 1.9, y, -A - 0.58); box('brass', 0.1, 0.16, 4.8, A + 0.58, y, -A + 1.9); }
  // bell floor: posts of wood, a breast wall, beams, and seven brass bells in a row of sizes
  for (const s of [-1, 1]) { box('stone', 0.4, 1.4, IN, s * A, TOP + 0.4, 0); box('stone', IN, 1.4, 0.4, 0, TOP + 0.4, s * A); box('trim', 0.7, 0.18, IN + 0.4, s * A, TOP + 1.15, 0); box('trim', IN + 0.4, 0.18, 0.7, 0, TOP + 1.15, s * A); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) { box('old', 1.3, 6.4, 1.3, a * A, TOP + 2.9, b * A); bough('wood', [[a * 4.7, TOP + 3.4, b * 4.7, 0.2], [a * 3.3, TOP + 5.4, b * 3.9, 0.16], [a * 2.0, TOP + 6.0, b * 2.6, 0.13]], 6); }
  box('wood', 0.5, 0.55, 11, -1.8, TOP + 5.7, 0); box('wood', 0.5, 0.55, 11, 1.8, TOP + 5.7, 0); box('wood', 8.6, 0.4, 0.4, 0, TOP + 5.2, 0);
  for (let i = 0; i < 7; i++) { const s = 1.05 - i * 0.1, x = -3.6 + i * 1.2; rod('wood', 0.05, 0.05, 0.6, x, TOP + 4.8, 0, 5); turned('brass', [[0.06, 0.5], [0.2, 0.46], [0.3, 0.26], [0.36, -0.1], [0.5, -0.42], [0.58, -0.5], [0.5, -0.5], [0.3, -0.1], [0.05, 0.3]].map(([r, y]) => [r * s, y * s * 1.3]), 12, x, TOP + 4.5 - 0.65 * s, 0); }
  // the bud: eight copper leaves, four within four, and the light at their tip
  box('trim', 12.4, 0.6, 12.4, 0, TOP + 6.4, 0); box('wood', 11, 0.3, 11, 0, TOP + 6.0, 0);
  for (let i = 0; i < 4; i++) petal('copper', i / 4 * TAU + TAU / 8, 5.4, 0.5, 13.5, 4.1, 0.9, 0, TOP + 6.6, 0); for (let i = 0; i < 4; i++) petal('copper', i / 4 * TAU, 5.8, 1.6, 9.2, 3.7, 1.3, 0, TOP + 6.6, 0);
  rod('brass', 0.16, 0.6, 1.6, 0, TOP + 20.4, 0, 8); lamp(0, TOP + 22.2, 0, 2.2);
  // what has grown on it
  ivy(-A - 0.35, 1, 0, 1, 9, 19, -1, 0, 3); ivy(-2, -A - 0.35, 1, 0, 7, 15, 0, -1, 7); ivy(3.4, A + 0.35, 1, 0, 3.6, 7, 0, 1, 11);
  for (let i = 0; i < 9; i++) leaves(-5 + rnd(i) * 10, TOP + 1.1 - rnd(i + 4) * 1.6, (i % 2 ? 1 : -1) * (A + 0.35), 0.7 + rnd(i + 7) * 0.4, 0.8, i % 3 ? 'leaf' : 'leaf2');
  for (const [x, z, r] of [[-7.6, 3, 1.3], [-7.9, -3, 1.6], [7.7, -5, 1.4], [7.4, 4.6, 1.0], [-3, -7.6, 1.5]]) { leaves(x, 0.3, z, r); leaves(x + 0.9, 0.2, z + 0.7, r * 0.6, r * 0.5, 'bloom'); }
  for (const s of [-1, 1]) post(s * 4.6, 9.4, -s * 1.2); for (let i = 0; i < 10; i++) { const k = i % 4; lamp([-4.4, 4.4, 4.4, -4.4][k], 3.5 + i * 4, [-4.4, -4.4, 4.4, 4.4][k], 0.5); }
}
