// Wild land animals: the pieces several of them share, made with forms.js. Pure: no three.js (the server reads the kinds too).
import * as F from '../../../../../wildlife/forms.js';

export const { tube, mass, plate, ngon, feather, lock, eyes, mark, marks, keep, move, stand, mirror, norm, PI, TAU } = F;
export const both = (l) => [...l, ...mirror(l)];
export const N = (q, n) => Math.max(5, Math.round(n * q));

/** A leg hanging from its hip at 0 down to y = -h: a thigh, a shin, and a round paw with toes. o: { w, foot, paw, toes, claw } */
export function leg(q, h, color, o = {}) {
  const w = o.w || h * 0.22, foot = o.foot || color, pr = o.paw || w * 1.15, T = [];
  T.push(...marks(tube([[0, h * 0.12, -0.005, w * 1.45, w * 1.6], [0, -h * 0.3, 0, w * 1.15, w * 1.2], [0, -h * 0.68, 0, w * 0.86, w * 0.9], [0, -h * 0.93, 0.004, w * 0.9, w * 0.95]], color, { n: N(q, 8), m: N(q, 11), round: [0.14, 0.06] }),
    o.sock ? [[(x, y) => -h * o.sock - y, foot]] : []));
  T.push(...keep(mass([0, -h + pr * 0.42, pr * 0.38], [pr, pr * 0.62, pr * 1.3], foot, { n: N(q, 8), m: N(q, 11) }), (x, y) => y + h - 0.002));
  if (q > 0.8 && o.toes !== 0) for (const i of [-1, 0, 1]) {
    T.push(...mass([i * pr * 0.58, -h + pr * 0.32, pr * (1.42 - Math.abs(i) * 0.2)], [pr * 0.34, pr * 0.32, pr * 0.42], foot, { n: 6, m: 7 }));
    if (o.claw) T.push(...tube([[i * pr * 0.6, -h + pr * 0.36, pr * 1.6, pr * 0.15], [i * pr * 0.64, -h + pr * 0.3, pr * (1.6 + o.claw * 0.6), pr * 0.12], [i * pr * 0.64, -h + pr * 0.08, pr * (1.6 + o.claw), 0.001]], o.clawColor || '#fff1da', { n: 5, m: 6, round: [0, 0] }));
  }
  return T;
}
/** A hoofed leg: slim, with a tuft over a two-part hoof. */
export function hoof(q, h, w, color, dark, tuft) {
  const T = tube([[0, h * 0.12, 0, w * 1.7, w * 2], [0, -h * 0.25, -0.005, w * 1.25, w * 1.4], [0, -h * 0.55, 0.004, w * 0.86, w * 0.9], [0, -h * 0.86, 0, w * 0.86, w * 0.9]], color, { n: N(q, 9), m: N(q, 11), round: [0.12, 0.04] });
  if (tuft) T.push(...mass([0, -h * 0.82, 0], [w * 1.45, h * 0.1, w * 1.5], tuft, { n: N(q, 7), m: N(q, 10) }));
  T.push(...both(tube([[w * 0.46, -h * 0.84, 0.004, w * 0.6, w * 0.9], [w * 0.52, -h * 0.93, w * 0.2, w * 0.66, w * 1.1], [w * 0.52, -h * 0.998, w * 0.3, w * 0.7, w * 1.25]], dark, { n: 5, m: N(q, 9), round: [0.05, 0.03] })));
  return T;
}
/** One ear, its root at `at`: a cupped leaf with a coloured inside. */
export function ear(q, at, len, wid, out, inn, t = {}) {
  const l = mark(tube([[0, 0, 0, wid * 0.62, wid * 0.4], [0, len * 0.35, 0, wid, wid * 0.42], [0, len * 0.72, 0, wid * (t.tip || 0.72), wid * 0.3], [0, len, 0, wid * (t.end === undefined ? 0.16 : t.end), wid * 0.1]], out, { n: N(q, 8), m: N(q, 10), round: [0.05, 0.12] }),
    (x, y, z) => (z > 0 ? 1 - ((x / (wid * 0.66)) ** 2 + ((y - len * 0.5) / (len * 0.36)) ** 2) : -1), inn);
  return move(l, { x: at[0], y: at[1], z: at[2], rx: t.rx || 0, ry: t.ry || 0, rz: t.rz || 0 });
}
/** A small nose with a shine. */
export function nose(q, at, r, color) { return [...mass(at, [r * 1.25, r * 0.85, r * 0.8], color, { n: N(q, 7), m: N(q, 9), bend: (x, y) => 1 - 0.22 * Math.max(0, -y) * Math.abs(x) }), ...(q > 0.8 ? mass([at[0] - r * 0.4, at[1] + r * 0.45, at[2] + r * 0.55], [r * 0.26, r * 0.17, r * 0.2], '#ffffff', { n: 5, m: 6 }) : [])]; }
/** A smile: two shallow curves under the nose. */
export const smile = (q, y, z, w, color) => (q < 0.8 ? [] : both(tube([[0, y, z, w * 0.13], [w * 0.5, y - w * 0.42, z - w * 0.1, w * 0.13], [w, y - w * 0.1, z - w * 0.42, w * 0.07]], color, { n: 6, m: 5, round: [0.05, 0.05] })));
/** Round cheeks painted on: blush at (±x, y, z). */
export const blush = (x, y, z, r, c = '#f7a3b4') => [(px, py, pz) => r - Math.hypot(Math.abs(px) - x, (py - y) * 1.5, (pz - z) * 0.7), c];
/** A little heap of earth or snow that travels over a burrowing animal. */
export function mound(q, w, h, color, crumb) {
  const T = keep(mass([0, 0, 0], [w, h, w * 1.25], color, { n: N(q, 10), m: N(q, 14), bend: (x, y, z) => 1 + 0.08 * Math.sin(x * 9 + z * 6) }), (x, y) => y + 0.01);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = w * (0.55 + (i % 3) * 0.28); T.push(...mass([Math.sin(a) * r, h * (0.75 - (i % 3) * 0.28), Math.cos(a) * r * 1.2], [w * 0.17, w * 0.13, w * 0.16], i % 2 ? crumb : color, { n: 5, m: 6 })); }
  return T;
}
