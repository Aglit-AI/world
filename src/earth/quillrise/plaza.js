// =============================================================================
// Aglitica: earth/quillrise/plaza.js — Sproul Plaza: a round floor of old flags with three brass horns that listen to each other, a long hall whose
// lost end is a pergola, a row of workshops under cloth, a low house with a tree through its roof, and Sather Gate. Walls: blocks.js.
// =============================================================================
import { satherGate } from './berkeley.js';
import { kit, rnd, TAU } from './parts.js';

export function plaza(g) {
  const { box, rod, turned, bough, ring, leaves, lamp, post, petal, ivy } = kit(g);
  // the floor: rings of flags, some lost to moss
  rod('old', 17, 17.3, 0.9, 0, -0.13, 0, 40);
  for (let r = 0; r < 6; r++) { const R = 4 + r * 2.4, n = Math.round(R * 2.2); for (let i = 0; i < n; i++) { const a = (i + (r % 2) * 0.5) / n * TAU, q = rnd(r * 31 + i); if (q < 0.1) { if (q < 0.05) leaves(Math.sin(a) * R, 0.3, Math.cos(a) * R, 0.6, 0.18, 'leaf2'); continue; } box(q > 0.8 ? 'trim' : 'slab', R / n * TAU * 0.93, 0.1, 2.24, Math.sin(a) * R, 0.32 + q * 0.025, Math.cos(a) * R, a, 0, 0, false); } }
  // the basin and the horns: say something into one, and the others say it back
  turned('stone', [[0, -0.2], [2.2, -0.2], [2.45, 0.5], [2.4, 0.8], [2.0, 0.8], [1.9, 0.55], [0, 0.5]], 20, 0, 0.2, 0); rod('water', 1.95, 1.95, 0.05, 0, 0.88, 0, 20);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, s = Math.sin(a), c = Math.cos(a); bough('brass', [[s * 0.5, 0.6, c * 0.5, 0.12], [s * 0.35, 1.9, c * 0.35, 0.15], [s * 0.7, 3.1, c * 0.7, 0.22], [s * 1.5, 3.8, c * 1.5, 0.38], [s * 2.3, 3.95, c * 2.3, 0.72], [s * 2.75, 3.95, c * 2.75, 1.15]], 12); const n = ring('brass', 1.15, 0.09, s * 2.75, 3.95, c * 2.75, a); n.castShadow = false; bough('dark', [[s * 2.2, 3.95, c * 2.2, 0.62], [s * 2.7, 3.95, c * 2.7, 1.06], [s * 2.74, 3.95, c * 2.74, 0.02]], 12); }
  // the long hall in the east: x 25.5..40.5, z -18..22, 11 high
  { const X = 33, Z = 2; box('stone', 15, 14, 27, X, 4, Z + 6.5); box('trim', 15.7, 0.5, 27.6, X, 10.9, Z + 6.5); box('old', 15, 6.4, 13, X, 0.2, Z - 13.5);
    for (let i = 0; i < 6; i++) { const z = Z - 4.6 + i * 4.4; box('dark', 0.14, 5.2, 2.3, X - 7.56, 5.2, z); box('lamp', 0.16, 4.4, 0.5, X - 7.58, 5.0, z - 0.62, 0, 0, 0, false); box('lamp', 0.16, 4.4, 0.5, X - 7.58, 5.0, z + 0.62, 0, 0, 0, false); ring('trim', 1.3, 0.22, X - 7.6, 7.7, z, Math.PI / 2, 0, Math.PI); rod('trim', 0.5, 0.62, 9.6, X - 8.2, 5.9, z + 2.2, 10); lamp(X - 8.3, 4.3, z, 0.7); }
    for (let i = 0; i < 5; i++) { const z = Z - 4.2 + i * 5.3; for (const s of [-1, 1]) { const n = box('copper', 9.4, 0.4, 5.1, X + s * 4.0, 13.2 + (i % 2) * 0.35, z, 0, 0, -s * 0.5); n.castShadow = true; } rod('brass', 0.2, 0.2, 5, X, 15.55 + (i % 2) * 0.35, z, 7, Math.PI / 2); } box('stone', 14.6, 4, 0.7, X, 12.2, Z - 6.4); box('stone', 14.6, 4, 0.7, X, 12.2, Z + 19.4);
    // its lost end: posts and bent wood with leaves for a roof
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) bough('wood', [[X + s * 6.6, 3, Z - 18.6 + i * 3.6, 0.24], [X + s * 6.4, 7, Z - 18.6 + i * 3.6, 0.2], [X + s * 3.6, 10.2, Z - 18.6 + i * 3.6, 0.17], [X, 11.1, Z - 18.6 + i * 3.6, 0.15]], 6); for (const x of [-5.4, -2, 2, 5.4]) rod('pale', 0.1, 0.1, 13, X + x, 11.2 - Math.abs(x) * 0.42, Z - 13.4, 6, Math.PI / 2); for (let i = 0; i < 16; i++) leaves(X - 6 + rnd(i) * 12, 10.7 - Math.abs(-6 + rnd(i) * 12) * 0.3, Z - 19 + rnd(i + 20) * 11, 1.1 + rnd(i + 40), 0.8, i % 3 ? 'leaf' : 'leaf2');
    for (let i = 0; i < 6; i++) box('slab', 0.62, 0.32 * (i + 1) + 1, 24, 19.6 + 0.6 * (i + 0.5), (0.32 * (i + 1) - 1) / 2, Z); box('slab', 3.4, 2.92, 24, 24.4, 0.46, Z); ivy(X - 7.5, Z + 17.4, 0, 1, 6, 10, -1, 0, 5); }
  // workshops in the west: x -40..-28, z -7..23, 7 high
  { const X = -34, Z = 8; box('old', 12, 10, 30, X, 2, Z); box('wood', 12.8, 0.4, 30.8, X, 7.1, Z); for (let i = 0; i < 5; i++) { const z = Z - 12 + i * 6; box('dark', 0.14, 3.2, 3.8, X + 6.05, 2.1, z); box('wood', 0.3, 0.3, 4.4, X + 6.15, 3.85, z); box(i % 2 ? 'cream' : 'cloth', 2.8, 0.08, 4.5, X + 7.3, 3.75, z, 0, 0, -0.32); lamp(X + 6.7, 5.3, z + 3, 0.62); box('pale', 1.1, 0.9, 3.2, X + 6.9, 0.45, z); for (let k = 0; k < 4; k++) rod(['brass', 'copper', 'cream', 'cloth'][k], 0.14, 0.18, 0.3 + rnd(i * 4 + k) * 0.3, X + 6.8, 1.1, z - 1.1 + k * 0.7, 7); }
    for (let i = 0; i < 4; i++) petal('copper', (i % 2 ? 1 : -1) * Math.PI / 2, 5.6, 0.2, 3.6, 4.6, 0.6, X, 7.2, Z - 11 + i * 7.4); for (let i = 0; i < 12; i++) leaves(X - 5 + rnd(i + 60) * 10, 7.5, Z - 14 + rnd(i + 80) * 28, 0.9 + rnd(i) * 0.7, 0.7, i % 4 ? 'leaf' : 'bloom'); ivy(X + 6, Z - 13.4, 0, 1, 3.6, 6.6, 1, 0, 9); }
  // the low house in the south with its tree: z 29.5..38.5, x -17..17, 6 high
  { const Z = 34; box('stone', 34, 9, 9, 0, 1.5, Z); box('trim', 34.6, 0.4, 9.6, 0, 6.1, Z); for (let i = 0; i < 7; i++) { const x = -13.8 + i * 4.6; if (i === 3) { box('dark', 2.4, 3.6, 0.14, x, 1.9, Z - 4.55); ring('trim', 1.3, 0.2, x, 3.7, Z - 4.6, 0, 0, Math.PI); lamp(x, 5.3, Z - 5, 0.8); continue; } box('dark', 2.0, 2.3, 0.14, x, 3.0, Z - 4.55); box('lamp', 0.75, 1.9, 0.16, x - 0.45, 3.0, Z - 4.58, 0, 0, 0, false); box('lamp', 0.75, 1.9, 0.16, x + 0.45, 3.0, Z - 4.58, 0, 0, 0, false); box('wood', 2.4, 0.2, 0.5, x, 1.7, Z - 4.7); leaves(x, 1.95, Z - 4.9, 0.55, 0.35, i % 2 ? 'bloom' : 'leaf2'); }
    bough('bark', [[7, 4, Z, 1.3], [7.4, 8, Z - 0.4, 0.95], [6.6, 11.5, Z, 0.7], [6.9, 14.5, Z, 0.45]], 8); for (const [x, y, z, r] of [[7, 16, 0, 4.4], [2.6, 13.4, 1, 3.3], [11.4, 13.8, -0.6, 3.5], [6.6, 13, 3.6, 3], [7.4, 12.8, -3.6, 2.9]]) { bough('bark', [[6.9, 10.6, Z, 0.4], [(x + 6.9) / 2, (y + 10) / 2, Z + z / 2, 0.28], [x, y - 0.5, Z + z, 0.14]], 6); leaves(x, y, Z + z, r, r * 0.55, y > 14 ? 'leaf2' : 'leaf'); } }
  satherGate(g);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; post(Math.sin(a) * 15.6, Math.cos(a) * 15.6, a + Math.PI, 3.3, 0.3); }
}
