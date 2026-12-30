// hours/rules.js — the numbers of the time powers and the small sums both sides share (HOURS.md). Pure: no three.js, no DOM.
export const NOTE = Object.freeze({ r: 5.5, reach: 16, full: 4000, fade: 2500, slow: 0.2, drift: 0.35, foe: { dur: 2.5, power: 0.55 }, big: { dur: 1.2, power: 0.25 }, boss: { dur: 0.8, power: 0.1 }, shrug: 14000 });
export const KEEP = Object.freeze({ secs: 4, hz: 10, least: 8, moved: 0.5, grab: 18, reach: 9, up: 5.5, down: 2, hold: 45000, lead: 1.2, rest: 1.5, high: 16, all: 8, wide: 14 });
export const WAX = Object.freeze({ max: 100, cost: 45, back: 5, rest: 2500 });
export const POWERS = Object.freeze([
  { id: 'note', name: 'Long Note', does: 'Everything in the ring runs on slow time. You do not.' },
  { id: 'keep', name: 'Kept Moment', does: 'Fold a thing\u2019s last four seconds, and hang them somewhere else.' },
]);
/** Which way the sound is carried, from the clock of the world (ms), the same for everybody. */
export function breeze(ms) { const a = 0.4 + 1.2 * Math.sin(ms / 97000) + ms / 600000; return [Math.cos(a), Math.sin(a)]; }
/** A note at time `ms`: middle and strength 0..1. n: { x, z, at }. */
export function noteAt(n, ms, out = {}) {
  const t = Math.max(0, ms - n.at), b = breeze(n.at), k = NOTE.drift * t / 1000;
  out.x = n.x + b[0] * k; out.z = n.z + b[1] * k; out.s = t < NOTE.full ? 1 : Math.max(0, 1 - (t - NOTE.full) / NOTE.fade); return out;
}
export const noteOver = (n, ms) => ms - n.at > NOTE.full + NOTE.fade;
const _n = {};
/** How fast a clock at (x, z) runs: 1, or down to NOTE.slow inside a note. */
export function rateAt(notes, x, z, ms) {
  let k = 1;
  for (const n of notes) { noteAt(n, ms, _n); if (!_n.s) continue; const d = Math.hypot(x - _n.x, z - _n.z) / NOTE.r; if (d >= 1) continue; const e = d < 0.75 ? 1 : (1 - d) / 0.25; k = Math.min(k, 1 - (1 - NOTE.slow) * _n.s * e); }
  return k;
}
/** Wax left: s = { wax, at }. */
export function waxNow(s, ms) { return Math.min(WAX.max, s.wax + Math.max(0, ms - s.at) / 1000 * WAX.back); }

// ---- paths: rows of [x, y, z, qx, qy, qz, qw], KEEP.hz a second ----
export const PLAY = KEEP.lead + KEEP.secs + KEEP.rest;
const lerp = (a, b, t) => a + (b - a) * t;
/** The pose of a path at `t` seconds of the double's own clock. */
export function poseAt(path, t, out = []) {
  const f = Math.min(path.length - 1, Math.max(0, (t - KEEP.lead) * KEEP.hz)), i = Math.min(path.length - 2, Math.floor(f)), k = f - i, a = path[i], b = path[i + 1];
  for (let n = 0; n < 3; n++) out[n] = lerp(a[n], b[n], k);
  const s = a[3] * b[3] + a[4] * b[4] + a[5] * b[5] + a[6] * b[6] < 0 ? -1 : 1; let l = 0;
  for (let n = 3; n < 7; n++) { out[n] = lerp(a[n], b[n] * s, k); l += out[n] * out[n]; }
  l = Math.sqrt(l) || 1; for (let n = 3; n < 7; n++) out[n] /= l; return out;
}
export const lifeOf = (path) => KEEP.lead + (path.length - 1) / KEEP.hz + KEEP.rest;
/** The same path begun at (x, y, z) and turned by r about the upright. */
export function hangPath(path, x, y, z, r) {
  const o = path[0], c = Math.cos(r), s = Math.sin(r), hs = Math.sin(r / 2), hc = Math.cos(r / 2);
  return path.map((p) => { const dx = p[0] - o[0], dz = p[2] - o[2]; return [x + c * dx + s * dz, y + p[1] - o[1], z - s * dx + c * dz, hc * p[3] + hs * p[5], hc * p[4] + hs * p[6], hc * p[5] - hs * p[3], hc * p[6] - hs * p[4]]; });
}
export function farOf(path) { let m = 0; for (const p of path) m = Math.max(m, Math.hypot(p[0] - path[0][0], p[1] - path[0][1], p[2] - path[0][2])); return m; }
