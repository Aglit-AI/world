import { HALLS } from './halls.js';
// =============================================================================
// World: earth/quillrise/blocks.js — what is built on Quillrise, as plain solids for browser and server (src/mechanics/climb/solids.js). Pure.
// Step one: grey blocks that hold every place's room, so the land can be walked. Later files replace the look and keep these footprints.
//   solids()   [solid] in world metres, each with tag (the place) and base (height of its foot, for drawing)
// =============================================================================
import { box, round } from '../../../../../mechanics/climb/solids.js';
import { ORIGIN, SPOT, ROADS, rise, brookAt, unbend } from './land.js';

let made = null;
export function solids() {
  if (made) return made; const out = made = [];
  let part = null; const put = (tag, q, base) => { q.tag = tag; q.part = part; q.base = base; out.push(q); };
  /** A block at (u, v): w along its own x, d along its own z, from `lo` above the ground of its place up to `lo + h`. */
  const block = (tag, u, v, w, d, h, yaw = 0, lo = null, g = SPOT[tag] ? SPOT[tag].h : rise(u, v)) => put(tag, box(ORIGIN.x + u, ORIGIN.z + v, w / 2, d / 2, yaw, lo === null ? -Infinity : g + lo, g + (lo || 0) + h, 'wall'), lo === null ? g - 3 : g + lo);
  const post = (tag, u, v, r, h, g = SPOT[tag] ? SPOT[tag].h : rise(u, v)) => put(tag, round(ORIGIN.x + u, ORIGIN.z + v, r, -Infinity, g + h, 'wall'), g - 3);
  const box0 = (tag, u, v, w, h) => block(tag, u, v, w, w, h);
  /** A stair of n steps from (u, v), each `run` deep and `up` high, climbing towards yaw. */
  const stair = (tag, u, v, w, n, run, up, yaw, g) => { for (let i = 0; i < n; i++) block(tag, u + Math.sin(yaw) * run * (i + 0.5), v + Math.cos(yaw) * run * (i + 0.5), w, run + 0.02, up * (i + 1), yaw, null, g); };

  for (const hall of HALLS) {
    for (const [x,z,w,d,h] of hall.wings) {
      if (h === undefined) post(hall.id, hall.u+x, hall.v+z, w, d);
      else block(hall.id, hall.u+x, hall.v+z, w, d, h);
    }
  }

  // The Tall Hour: a square shaft round an open core, with a stair that winds up inside to the bell floor
  { const t = 'q_tower', { u, v, h: g } = SPOT[t], A = 5.2, W = 0.7, N = 14, UP = 0.29, TOP = N * UP * 11, S = 3.55; // half width, wall, bell floor, stair's distance from the middle
    for (const [du, dv, w, d] of [[-A, 0, W, A * 2 + W], [A, 0, W, A * 2 + W], [0, -A, A * 2 + W, W]]) block(t, u + du, v + dv, w, d, TOP - 0.3);
    for (const s of [-1, 1]) block(t, u + s * 3.4, v + A, 3.6, W, TOP - 0.3); block(t, u, v + A, 3.2, W, TOP - 4.3, 0, 4);                                           // the door looks south
    box0(t, u, v, 13.2, 0.28); part = 'step'; let y = 0;                                                                       // four flights a turn, a landing in every corner
    for (let f = 0; f < 11; f++) { const k = f % 4, dir = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; const a = dir[(k + 3) % 4], b = dir[k];
      const len = 2.44, dx = b[0] - a[0], dz = b[1] - a[1], yaw = Math.atan2(dx, dz); y += N * UP;                                                             // a ramp under the feet, steps for the eye
      put(t, box(ORIGIN.x + u + (a[0] + b[0]) / 2 * S, ORIGIN.z + v + (a[1] + b[1]) / 2 * S, 1.15, len, yaw, g + y - N * UP - 0.3, g + y - N * UP, 'wall', { tilt: N * UP, thick: 0.3 }), g + y - N * UP - 0.3);
      block(t, u + b[0] * S, v + b[1] * S, 2.3, 2.3, 0.3, 0, y - 0.3); }
    block(t, u - 1.25, v, 7.2, A * 2 - W, 0.35, 0, TOP - 0.35);                                                                                         // bell floor: all but the strip in the east where the last flight comes up
    part = null; for (const a of [-1, 1]) for (const b of [-1, 1]) block(t, u + a * A, v + b * A, 1.3, 1.3, 6.4, 0, TOP - 0.3);
    for (const s of [-1, 1]) { block(t, u + s * A, v, 0.4, A * 2, 1.1, 0, TOP - 0.3); block(t, u, v + s * A, A * 2, 0.4, 1.1, 0, TOP - 0.3); }                          // a breast wall to look over
    block(t, u, v, 12, 12, 0.7, 0, TOP + 6.1); block(t, u, v, 9, 9, 8, 0, TOP + 6.8); block(t, u, v, 4, 4, 5, 0, TOP + 14.8); }

  // The Leafstack: a long reading hall behind a broad terrace, one wing broken open
  { const t = 'q_library', { u, v } = SPOT[t]; block(t, u, v - 20, 46, 17, 13); block(t, u, v - 21, 30, 12, 5, 0, 13); block(t, u - 29, v - 16, 11, 22, 8); block(t, u + 29, v - 20, 11, 14, 5.5); stair(t, u, v - 4, 26, 6, 0.6, 0.3, Math.PI); block(t, u, v - 9.6, 30, 4, 1.8); for (let i = -4; i <= 4; i++) post(t, u + i * 3.2, v - 10.6, 0.55, 9.5); }
  // Echo Court: a flagged square, a long hall with steps on its east side, the gate and the bridge in the north
  { const t = 'q_plaza', { u, v } = SPOT[t]; block(t, u + 33, v + 2, 15, 40, 11); stair(t, u + 19.6, v + 2, 24, 6, 0.6, 0.32, Math.PI / 2); block(t, u + 24.4, v + 2, 2.6, 24, 1.92); block(t, u - 34, v + 8, 12, 30, 7); block(t, u, v + 34, 34, 9, 6); post(t, u, v, 17, 0.35); post(t, u, v, 2.4, 1); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; post(t, u + Math.sin(a) * 15.6, v + Math.cos(a) * 15.6, 0.2, 3.4); }
    for (const s of [-1, 1]) { block(t, u + s * 4.2, v - 33, 1.8, 1.8, 6.6); block(t, u + s * 9, v - 33, 7.4, 0.9, 2.2); } block(t, u, v - 33, 11, 1.2, 1.1, 0, 6.6); }
  // The Listening Bowl: curved rows of seats up the hillside, and a stage in the west
  { const u = 960, v = -190, g = 60; for (let r = 0; r < 9; r++) for (let i = 0; i < 13; i++) { if (i === 6) continue; const a = -1.95 + i * 0.325, R = 15.5 + r * 3, U = u + Math.cos(a) * R, V = v + Math.sin(a) * R; let h = r * 0.45 + 0.45; for (const p of [-0.8, 0.8]) for (const q of [-0.1, 0, 0.1]) h = Math.max(h, rise(u + Math.cos(a + q) * (R + p), v + Math.sin(a + q) * (R + p)) - g + 0.3);   // the hill carries the rows: each lies just above its own ground
      block('q_theatre', u + Math.cos(a) * R, v + Math.sin(a) * R, 1.3, R * 0.325 * 0.94, h, -a, null, g); }
    block('q_theatre', u - 17, v, 9, 24, 1.2, 0, null, g); for (let i = -3; i <= 3; i++) if (i) post('q_theatre', u - 21, v + i * 3.2, 0.7, 9, g); block('q_theatre', u - 21, v, 1.8, 22, 1.2, 0, 9, g); stair('q_theatre', u - 10.6, v, 6, 3, 0.6, 0.4, -Math.PI / 2, g); }
  // Thunderdish: the wall round the rim, open where the way comes in
  { const u = 930, v = 236, g = 48; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, w = Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))); if (w < 0.42) continue; block('q_stadium', u + Math.cos(a) * 63, v + Math.sin(a) * 63, 2.4, 63 * 0.157 * 0.99, 17 + (i % 7 === 3 ? -3 : 0), -a, null, g); }
    for (const s of [-1, 1]) block('q_stadium', u - 57, v + s * 27.5, 5, 5, 20, 0, null, g); post('q_stadium', u, v, 5, 0.38, g); }
  // The Far Window: a round floor with a frame that looks west over the water
  { const t = 'q_lookout', { v } = SPOT[t], u = 1222; post(t, u, v, 7.5, 1.2); stair(t, u + 9.2, v, 6, 3, 0.6, 0.4, -Math.PI / 2);                                   // out on the brow, so the whole slope lies below
    for (const s of [-1, 1]) block(t, u - 5.6, v + s * 4.4, 1, 1, 6.4, 0, 1.2); block(t, u - 5.6, v, 1, 9.8, 0.9, 0, 7.6); block(t, u - 6.6, v, 0.4, 7.6, 0.9, 0, 1.2); block(t, 1251, v, 5, 14, 5); }
  { const t = 'q_landing', { u, v } = SPOT[t]; for (const s of [-1, 1]) block(t, u + 10, v + s * 7, 2, 2, 5); }
  // Bridges, wherever a road crosses the brook
  const o = { d: 0, h: 0 };
  for (const road of ROADS) { let best = null, was = 99, p = null, q = null; const cross = () => { if (best) out.push(...bridge(best)); best = null; };
    for (let k = 1; k < road.length; k++) { const a = road[k - 1], b = road[k], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let i = 0; i < n; i++) { p = unbend(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); brookAt(p[0], p[1], o); if (o.d < 4 && (!best || o.d < best.d) && q) best = { d: o.d, u: p[0], v: p[1], yaw: Math.atan2(p[0] - q[0], p[1] - q[1]), water: o.h }; if (o.d > 6 && was <= 6) cross(); was = o.d; q = p; } } }
  return out;
}
/** A flat deck over the brook with a low rail on each side, resting on both banks. */
function bridge(b) {
  const s = Math.sin(b.yaw), c = Math.cos(b.yaw); let len = 8; const bank = (d) => rise(b.u + s * d, b.v + c * d); while (len < 22 && Math.max(bank(len) , bank(-len)) < b.water + 2.2) len += 1;
  const top = Math.max(b.water + 1.7, Math.min(bank(len), bank(-len)) + 0.1), l = [], one = (off, w, lo, hi) => { const q = box(ORIGIN.x + b.u + c * off, ORIGIN.z + b.v - s * off, w / 2, len + 1, b.yaw, lo, hi, 'wall'); q.tag = 'bridge'; q.base = lo; l.push(q); };
  one(0, 5, top - 0.5, top); one(-2.4, 0.3, top, top + 0.95); one(2.4, 0.3, top, top + 0.95);
  for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const at = len + 1 + 0.35 + i * 0.7, y = top - 0.36 * (i + 1), q = box(ORIGIN.x + b.u + s * at * d, ORIGIN.z + b.v + c * at * d, 2.5, 0.36, b.yaw, -Infinity, y, 'wall'); q.tag = 'bridge'; q.base = y - 2; l.push(q); }       // steps down where the bank lies lower
  l.forEach((q) => { q.bridge = b; }); return l;
}
