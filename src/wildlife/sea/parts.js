// Shore, river and sea animals: pieces several of them share, made with ../forms.js. Pure: no three.js (the server reads the kinds too).
import { tube, mass, eyes, mirror, norm } from '../forms.js';

export { tube, mass, plate, feather, lock, eyes, mark, marks, keep, move, stand, mirror, norm, ngon, PI, TAU } from '../forms.js';
export const both = (l) => [...l, ...mirror(l)];
export const N = (q, n) => Math.max(5, Math.round(n * q));
export const oval = (x, y, z, r, sx = 1, sy = 1, sz = 1) => (a, b, c) => r - Math.hypot((a - x) / sx, (b - y) / sy, (c - z) / sz);
/** The point of an egg (middle C, radii R) in a direction, and which way is out there. */
export function on(C, R, yaw, up, k = 1) {
  const d = [Math.sin(yaw) * Math.cos(up), Math.sin(up), Math.cos(yaw) * Math.cos(up)];
  return { at: [C[0] + d[0] * R[0] * k, C[1] + d[1] * R[1] * k, C[2] + d[2] * R[2] * k], n: norm([d[0] / R[0], d[1] / R[1], d[2] / R[2]]) };
}
/** Eyes set on an egg, looking the way its skin faces. */
export function look(C, R, yaw, up, o) {
  const p = on(C, R, yaw, up, 0.975);
  return eyes({ x: p.at[0], y: p.at[1], z: p.at[2], yaw: Math.atan2(p.n[0], p.n[2]) * 0.85, pitch: Math.asin(p.n[1]) * 0.7, open: 0.95, tall: 1.25, ...o });
}
/** A small smile lying on an egg. */
export function smile(C, R, up, w, color, t = 0.007, curve = 0.1) {
  const path = []; for (let i = -3; i <= 3; i++) { const u = i / 3, p = on(C, R, u * w, up + u * u * curve, 1.004); path.push([...p.at, t * (1.15 - Math.abs(u) * 0.5)]); }
  return tube(path, color, { n: 10, m: 6, round: [0.1, 0.1], side: [0, 1, 0] });
}
