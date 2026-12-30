// invent/design.js — an invention as plain data, and the only code that reads or changes one (INVENT.md). Pure; the server runs it too.
// A design is a list of rows, one per part:  [kind, parent, x, y, z, qx, qy, qz, qw]
//   kind: number in PARTS · parent: row it is pegged to, always an earlier one, -1 for the first
//   x, y, z: centimetres and qx..qw: thousandths, in the first part's frame. Whole numbers only. Nothing else is ever in it.
import { PARTS, LIMIT, reach } from './parts.js';
import { qMul, qInv, qNorm, qAxis, qBetween, rot, dot } from './physics.js';

const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
export const posOf = (r) => [r[2] / 100, r[3] / 100, r[4] / 100];
export const rotOf = (r) => qNorm([r[5] / 1000, r[6] / 1000, r[7] / 1000, r[8] / 1000]);
export const makeRow = (k, parent, p, q) => [k, parent, ...p.map((v) => Math.round(v * 100) || 0), ...qNorm(q).map((v) => Math.round(v * 1000) || 0)];

/** One row from outside, checked against the rows before it. Returns a clean copy, or null. */
export function cleanRow(r, before) {
  if (!Array.isArray(r) || r.length !== 9) return null;
  const n = before.length, S = LIMIT.size * 100;
  if (!int(r[0], 0, PARTS.length - 1) || !int(r[1], -1, n - 1) || (n === 0) !== (r[1] === -1)) return null;
  for (let i = 2; i < 5; i++) if (!int(r[i], -S, S)) return null;
  for (let i = 5; i < 9; i++) if (!int(r[i], -1000, 1000)) return null;
  if (Math.abs(Math.hypot(r[5], r[6], r[7], r[8]) - 1000) > 4) return null;
  if (!n) return r[2] || r[3] || r[4] || r[8] !== 1000 ? null : r.slice();
  if (Math.hypot(r[2], r[3], r[4]) > S || !pegged(r, before[r[1]])) return null;
  for (const o of before) if (Math.hypot(o[2] - r[2], o[3] - r[3], o[4] - r[4]) < 9) return null;      // two parts in the same place
  return r.slice();
}
/** Do the two parts really meet hole to hole, facing each other? */
function pegged(r, o) {
  const p = posOf(r), q = rotOf(r), P = posOf(o), Q = rotOf(o);
  if (Math.hypot(p[0] - P[0], p[1] - P[1], p[2] - P[2]) > reach(r[0]) + reach(o[0]) + 0.05) return false;
  const mine = PARTS[r[0]].holes.map((h) => hole(h, p, q));
  return PARTS[o[0]].holes.some((h) => { const a = hole(h, P, Q); return mine.some((b) => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]) < 0.05 && dot(a.n, b.n) < -0.98); });
}
/** A hole in a frame p, q: where it is and which way it points. */
export function hole(h, p, q) { const a = rot(q, h), n = rot(q, [h[3], h[4], h[5]]); return { p: [p[0] + a[0], p[1] + a[1], p[2] + a[2]], n }; }

/** A whole design from outside: a clean copy, or null. */
export function cleanDesign(d, max = LIMIT.parts) {
  if (!Array.isArray(d) || d.length < 1 || d.length > max) return null;
  const out = [];
  for (const r of d) { const c = cleanRow(r, out); if (!c) return null; out.push(c); }
  return posesOf(out) > LIMIT.moving ? null : out;
}
export const single = (k) => [[k, -1, 0, 0, 0, 0, 0, 0, 1000]];
export const movingPart = (k) => !!PARTS[k].joint;

/** Which parts move as one. at[i]: the body part i belongs to · links: [body a, body b, part that is the joint, part it sits on]. */
export function bodiesOf(d) {
  const at = [0], links = []; let n = 1, hub = -1;
  for (let i = 1; i < d.length; i++) {
    const up = d[i][1];
    if (PARTS[d[i][0]].joint) {
      let base = at[up]; if (up === 0 && PARTS[d[0][0]].joint) base = hubOf();
      at[i] = n++; links.push([base, at[i], i, up]);
    } else if (up === 0 && PARTS[d[0][0]].joint) at[i] = hubOf();
    else at[i] = at[up];
  }
  function hubOf() { if (hub < 0) { hub = n++; links.push([hub, 0, 0, -1]); } return hub; }           // the first part is itself a wheel: what is pegged to it is what it turns in
  return { at, n, links };
}

/** How many things of an invention move on their own: its bodies, and the bell of every winch. */
export const posesOf = (d) => bodiesOf(d).n + d.filter((r) => PARTS[r[0]].cord).length;

/** Peg a part of `kind` with its hole `mine` into hole `theirs` of part `parent`, turned by `turn` eighths. Returns a row (unchecked). */
export function pegRow(d, kind, parent, theirs, mine, turn) {
  const o = d[parent], h = hole(PARTS[o[0]].holes[theirs], posOf(o), rotOf(o)), m = PARTS[kind].holes[mine], want = [-h.n[0], -h.n[1], -h.n[2]];
  const q = qMul(qAxis(want[0], want[1], want[2], turn * Math.PI / 4), qBetween([m[3], m[4], m[5]], want)), a = rot(q, m);
  return makeRow(kind, parent, [h.p[0] - a[0], h.p[1] - a[1], h.p[2] - a[2]], q);
}
/** The turn that leaves the part the right way up and looking ahead (up, ahead: directions in the design's frame). */
export function bestTurn(d, kind, parent, theirs, mine, up, ahead) {
  let best = 0, bs = -9;
  for (let t = 0; t < 8; t++) { const q = rotOf(pegRow(d, kind, parent, theirs, mine, t)), s = dot(rot(q, [0, 1, 0]), up) * 2 + dot(rot(q, [0, 0, 1]), ahead) - (t % 2 ? 0.05 : 0); if (s > bs + 1e-3) { bs = s; best = t; } }
  return best;
}
/** Is anything pegged into (or standing right at) this hole already? */
export function holeTaken(d, parent, h) {
  const o = d[parent], a = hole(PARTS[o[0]].holes[h], posOf(o), rotOf(o)), tip = [a.p[0] + a.n[0] * 0.08, a.p[1] + a.n[1] * 0.08, a.p[2] + a.n[2] * 0.08];
  return d.some((r, i) => { if (i === parent) return false; const s = PARTS[r[0]], p = posOf(r), l = rot(qInv(rotOf(r)), [tip[0] - p[0], tip[1] - p[1], tip[2] - p[2]]); return s.box ? s.box.every((b, k) => Math.abs(l[k]) < b + 0.01) : s.cyl ? Math.hypot(l[0], l[2]) < s.cyl[0] + 0.01 && Math.abs(l[1]) < s.cyl[1] + 0.09 : Math.hypot(...l) < s.ball + 0.3; });
}

/** Take part k out. Returns { rest: [{ d, parts: [old numbers], p, q }] }: what is left, in pieces, each with its new first part's old place. */
export function takeOut(d, k) {
  const root = d.map((_, i) => i), rest = [];
  for (let i = 0; i < d.length; i++) root[i] = i === k ? -1 : d[i][1] === -1 || d[i][1] === k ? i : root[d[i][1]];
  for (const r of new Set(root)) {
    if (r < 0) continue;
    const parts = d.map((_, i) => i).filter((i) => root[i] === r), p0 = posOf(d[r]), q0 = rotOf(d[r]), inv = qInv(q0), now = new Map(parts.map((o, i) => [o, i]));
    const rows = parts.map((i) => { if (i === r) return single(d[i][0])[0]; const p = posOf(d[i]); return makeRow(d[i][0], now.get(d[i][1]), rot(inv, [p[0] - p0[0], p[1] - p0[1], p[2] - p0[2]]), qMul(inv, rotOf(d[i]))); });
    rest.push({ d: rows, parts, p: p0, q: q0 });
  }
  return { rest };
}
/** { part id: how many } */
export function countOf(d) { const o = {}; for (const r of d) { const id = PARTS[r[0]].id; o[id] = (o[id] || 0) + 1; } return o; }
export function costOf(d) { const o = {}; for (const r of d) for (const [id, n] of PARTS[r[0]].cost) o[id] = (o[id] || 0) + n; return Object.entries(o); }
/** The height of the lowest corner under the first part's middle: how high to put it down. */
export function lowest(d) {
  let y = 0;
  for (const r of d) { const s = PARTS[r[0]], p = posOf(r), q = rotOf(r), X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], a = [X, Y, Z].map((v) => Math.abs(rot(q, v)[1])); y = Math.min(y, p[1] - (s.box ? a[0] * s.box[0] + a[1] * s.box[1] + a[2] * s.box[2] : s.cyl ? a[1] * s.cyl[1] + Math.sqrt(Math.max(0, 1 - a[1] * a[1])) * s.cyl[0] : s.ball + 0.25)); }
  return -y;
}
