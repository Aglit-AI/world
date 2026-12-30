// =============================================================================
// strays/rules.js: Graceful Kaya the dog and the cats Toro and Ellie, who live in Dwampville and belong to nobody. What they do and where they are.
// Pure: numbers only, no three.js, no DOM. The server keeps one Strays per room (server/strays.mjs); alone, the game keeps one of its own and
// talks to it in the same words. Nobody sends positions: placeAt() works them out from the row and the clock, so every screen shows the same.
//
//   up    st { a:'stroke', i }    st { a:'feed', i, f }    st { a:'blow', i, y }   a blow went their way, y: where it pushes. i: 0 Kaya, 1 Toro, 2 Ellie
//   down  st { a:'all', now, l:[row, row, row] }   st { a:'is', r:row }   st { a:'ate', i, f }   st { a:'no', of, why }
//   row   { w: who, a: act, t: start (ms), x, y, z, r: yaw, d: ms, s: player it is about or -1, n: how often }
//         act 'go' also has v: m/s, u: m/s at the start, q: ms it waits first, e: yaw at the end, o: 1 = a turn on the spot before it, p: the way
//         any other act may have b: the yaw before; they turn on their feet first, and then do it
//         p: [x, z, y, how, …]  y 0: on the ground. how 0 on foot, 1 a jump with a wind-up, 2 a hop aside without turning
// They cannot be hurt: at a blow they dodge, run off and keep away for a while.
// =============================================================================
import { heightAt, slopeAt } from '../../../../core.js';
import { VILLAGE, NPCS, WORLD } from '../../content/data.js';
import { TREES, GATES, POSTS } from '../../geography/lanternrest.js';
import { ROWS } from '../../../../mechanics/climb/static.js';
import { readRow } from '../../../../mechanics/climb/referee.js';
import { covers, surfaceOf } from '../../../../mechanics/climb/solids.js';

export const KAYA = 0, TORO = 1, ELLIE = 2, NAMES = ['Graceful Kaya', 'Toro', 'Ellie'];
export const REACH = 3.4, SHY = 70000, FULL = 60000;
/** What they like, best first. */
const catFoods = ['silverfin', 'brook_fin', 'night_fin', 'silverfin_broth', 'wild_egg'];
export const FOODS = [['silverfin_broth', 'sunberry_stew', 'wardens_flatbread', 'wild_egg', 'silverfin'], catFoods, catFoods];
const PACE = [{ walk: 1.1, trot: 2.05, run: 6.2 }, { walk: 0.8, trot: 1.9, run: 5.8 }];
const TAU = Math.PI * 2, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => (v < a ? a : v > b ? b : v), r2 = (v) => Math.round(v * 100) / 100;

// ---------------------------------------------------------------- the ground they walk on
const HALF = 80, CELL = 0.5, N = (HALF * 2) / CELL, X0 = VILLAGE.x - HALF, Z0 = VILLAGE.z - HALF, PAD = 0.34;
let solids = null, grid = null;
const built = () => solids || (solids = ROWS.map(readRow).filter((q) => Math.hypot(q.x - VILLAGE.x, q.z - VILLAGE.z) < HALF + 10));
function mask() {
  if (grid) return grid; grid = new Uint8Array(N * N);
  const low = built().filter((q) => q.lo < 11 && q.top > heightAt(q.x, q.z) + 0.35);
  const rounds = [...TREES.map(([, x, z, s]) => [x, z, 0.45 * s + PAD]), ...Object.values(NPCS).filter((n) => Number.isFinite(n.x)).map((n) => [n.x, n.z, 0.75])];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = X0 + (i + 0.5) * CELL, z = Z0 + (j + 0.5) * CELL;
    if (Math.hypot(x - VILLAGE.x, z - VILLAGE.z) > HALF - 2 || heightAt(x, z) < 0.6 || slopeAt(x, z) > 0.7 || low.some((q) => Math.abs(q.x - x) < 9 && Math.abs(q.z - z) < 9 && covers(q, x, z, PAD)) || rounds.some((q) => Math.hypot(q[0] - x, q[1] - z) < q[2])) grid[j * N + i] = 1;
  }
  return grid;
}
const cell = (x, z) => { const i = Math.floor((x - X0) / CELL), j = Math.floor((z - Z0) / CELL); return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i; };
export const open = (x, z) => { const c = cell(x, z); return c >= 0 && !mask()[c]; };
/** The nearest open place. */
export function free(x, z) {
  if (open(x, z)) return [x, z];
  for (let k = 1; k < 260; k++) { const a = k * 2.4, d = 0.16 * k ** 0.75, u = x + Math.sin(a) * d, v = z + Math.cos(a) * d; if (open(u, v)) return [u, v]; }
  return null;
}
function clear(ax, az, bx, bz) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.2); for (let i = 1; i < n; i++) if (!open(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true; }
const cost = new Float32Array(N * N), from = new Int32Array(N * N), stamp = new Int32Array(N * N); let turn = 0;
/** A way over the ground: [[x, z] …] without the start, corners rounded; null when there is none. */
export function route(ax, az, bx, bz) {
  const a = free(ax, az), b = free(bx, bz); if (!a || !b) return null; const G = mask(), end = cell(b[0], b[1]), s0 = cell(a[0], a[1]);
  if (clear(ax, az, b[0], b[1])) return [b];
  const heap = [], ex = end % N, ez = (end / N) | 0, h = (c) => Math.hypot((c % N) - ex, ((c / N) | 0) - ez);
  const push = (f, c) => { let i = heap.push([f, c]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i; const x = 2 * i + 1; if (x < heap.length && heap[x][0] < heap[m][0]) m = x; if (x + 1 < heap.length && heap[x + 1][0] < heap[m][0]) m = x + 1; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top[1]; };
  turn++; cost[s0] = 0; from[s0] = -1; stamp[s0] = turn; push(h(s0), s0); let found = false;
  for (let guard = 0; heap.length && guard < 60000; guard++) {
    const c = pop(); if (c === end) { found = true; break; } const i = c % N, j = (c / N) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const x = i + di, z = j + dj; if (x < 0 || z < 0 || x >= N || z >= N) continue; const n = z * N + x; if (G[n] || (di && dj && (G[j * N + x] || G[z * N + i]))) continue;
      const k = cost[c] + (di && dj ? 1.414 : 1); if (stamp[n] === turn && cost[n] <= k + 1e-4) continue; stamp[n] = turn; cost[n] = k; from[n] = c; push(k + h(n), n);
    }
  }
  if (!found) return null;
  const P = []; for (let c = end; c >= 0; c = from[c]) P.unshift([X0 + ((c % N) + 0.5) * CELL, Z0 + (((c / N) | 0) + 0.5) * CELL]); P[0] = [ax, az]; P[P.length - 1] = b;
  const L = [P[0]]; let i = 0; while (i < P.length - 1) { let k = Math.min(P.length - 1, i + 60); while (k > i + 1 && !clear(...P[i], ...P[k])) k--; L.push(P[k]); i = k; }
  return round(L).slice(1);
}
/** Cut the corners of a way, twice, where that stays in the open. */
function round(L) {
  for (let n = 0; n < 2; n++) {
    const o = [L[0]];
    for (let i = 1; i < L.length - 1; i++) {
      const a = L[i - 1], b = L[i], c = L[i + 1], la = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), ka = Math.min(0.3 * la, 0.9 / (n + 1)) / (la || 1), kc = Math.min(0.3 * lc, 0.9 / (n + 1)) / (lc || 1);
      const p = [b[0] + (a[0] - b[0]) * ka, b[1] + (a[1] - b[1]) * ka], q = [b[0] + (c[0] - b[0]) * kc, b[1] + (c[1] - b[1]) * kc]; if (open(...p) && open(...q) && clear(...p, ...q)) o.push(p, q); else o.push(b);
    }
    o.push(L[L.length - 1]); L = o;
  }
  return L;
}

// ---------------------------------------------------------------- their places
/** Height of the built thing under (x, z), as climb/ knows it. */
export function topAt(x, z) { let y = 0; for (const q of built()) if (Number.isFinite(q.top) && covers(q, x, z)) y = Math.max(y, surfaceOf(q, x, z)); return y; }
const local = (id, lx, lz) => { const b = VILLAGE.buildings.find((q) => q.id === id), c = Math.cos(b.yaw), s = Math.sin(b.yaw); return [b.x + lx * c + lz * s, b.z - lx * s + lz * c]; };
/** Where Toro lies and looks down on everybody. from: the ground below; way: [x, z, 1 a jump | 0 on foot] …; the last one is the place. */
export const PERCHES = [
  { id: 'garden wall', kind: 'wall', from: [-24.7, 324.6], way: [[-25.0, 325.77, 1], [-23.4, 326.14, 0]], yaw: 2.9 },
  { id: 'lane wall', kind: 'wall', from: [-15.0, 329.6], way: [[-13.6, 329.05, 1], [-12.9, 330.45, 0]], yaw: -1.2 },
  { id: 'north wall', kind: 'wall', from: [-1.2, 269.6], way: [[-0.9, 268.05, 1], [0.7, 268.85, 0]], yaw: -0.5 },
  { id: 'east wall', kind: 'wall', from: [18.0, 291.2], way: [[18.4, 289.6, 1], [20.6, 290.42, 0]], yaw: -0.4 },
  { id: 'west wall', kind: 'wall', from: [-40.4, 318.0], way: [[-40.9, 319.2, 1], [-38.6, 320.05, 0]], yaw: 2.7 },
  { id: 'wood pile', kind: 'thing', from: [-28.2, 316.2], way: [[-30.1, 315.93, 1]], yaw: 1.2 },
  { id: 'wagon', kind: 'thing', from: [-34.9, 315.0], way: [[-37.2, 314.1, 1]], yaw: 1.3 },
  { id: 'smithy roof', kind: 'roof', from: [-7.2, 293.8], way: [[-6.93, 292.27, 1], [-9.9, 290.7, 1], [-11.2, 288.2, 0]], yaw: -1.5 },
  { id: 'cottage roof', kind: 'roof', from: local('house_f', 5.6, 1.4), way: [[...local('house_f', 4.1, 0.9), 1], [...local('house_f', 3.0, 3.2), 1], [...local('house_f', 1.6, 0.05), 0]], yaw: 1.9 },
];
let ready = false;
function perches() { if (!ready) { ready = true; for (const p of PERCHES) for (const w of p.way) w[3] = r2(topAt(w[0], w[1])); } return PERCHES; }
/** Kaya's round: [x, z, yaw, what there]. */
export const SPOTS = [[-19.8, 319.4, 0.3, 'sit'], [-20.2, 302.6, 0.4, 'sit'], [-15.4, 296.6, -1.4, 'sniff'], [-24.4, 310.4, 1.6, 'sniff'], [-18.4, 316.6, 0.2, 'sit'], [-16.6, 312.8, 1.5, 'sniff'], [-19.8, 326.4, 0, 'sniff'], [-15.2, 340.4, 0.3, 'sit'], [-19.8, 282.6, 0, 'lie'],
  [-8.4, 294.2, 1.6, 'sniff'], [10.6, 299.4, 1.4, 'sniff'], [21.6, 300.2, 1.4, 'sit'], [-42.0, 309.4, -1.7, 'sit'], [-27.6, 307.8, 2.4, 'sniff'], [-7.4, 272.2, 3.1, 'sit'], [-25.2, 304.6, -1.6, 'sit'], [-13.4, 288.6, 1.6, 'lie'], [-12.6, 346.6, 0, 'sniff']];
export const BED = [-14.4, 324.2, -1.72], HIDE = [-41.6, 304.8, 1.2], DRY = [[-11.3, 288.9, -1.5], [-10.4, 285.2, -1.5]];      // a door on Lamp Lane; behind the inn; under the smithy's roof
/** Where a new hero opens their eyes: both spend most of their time around here, so nobody has to look for them. */
const START = WORLD.spawn, atStart = (x, z) => Math.hypot(x - START.x, z - START.z) < 16;
const MEETS = [[-18.4, 320.4], [-20.0, 299.8], [-19.4, 307.6], [-14.6, 303.4], [-18.6, 313.2], [-13.4, 290.4]];
const LAMPS = POSTS.map(([x, z]) => [x, z]);

// ---------------------------------------------------------------- from a row to a place
const GRAV = 13, plans = new WeakMap(), yawOf = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
const yOf = (p) => p[2] || heightAt(p[0], p[1]);
/** How fast they turn on the spot (radians a second): Kaya takes the time. */
const turnOf = (w, a, fast) => (fast ? 11 : w !== KAYA ? 5.5 : a === 'bark' || a === 'stroke' || a === 'eat' ? 5.5 : 3.3);
const before = (r) => (Number.isFinite(r.b) ? Math.abs(wrap(r.r - r.b)) / turnOf(r.w, r.a, false) : 0);
/** The way of a 'go' row, cut into stretches on foot and jumps, each with its own time (seconds). */
function plan(r) {
  let P = plans.get(r); if (P) return P; P = { list: [], T: (r.q || 0) / 1000 }; plans.set(r, P); let at = [r.x, r.z, r.y], yaw = r.r, run = null, u = r.u || 0;
  const add = (o) => { o.at = P.T; P.T += o.T; P.list.push(o); };
  const turning = (to, fast, p = at, round = false) => { let d = wrap(to - yaw); if (round) d += d > 0 ? -TAU : TAU; if (Math.abs(d) > (r.w === KAYA ? 0.2 : 0.45) && u < 0.4) add({ k: 'turn', T: Math.abs(d) / turnOf(r.w, 'go', fast), p, a: yaw, b: yaw + d }); if (u < 0.4) yaw = to; };
  const walk = () => {
    if (!run) return; const p = run, c = [0]; run = null; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] && p[i - 1][2] ? p[i][2] - p[i - 1][2] : 0)); const L = c[c.length - 1]; if (L < 0.02) return;
    turning(yawOf(p[0], p[1]), r.v > 4, p[0]); const R = 0.35, v = Math.min(r.v, L / R + 0.01), v0 = Math.min(u, v); let L1 = L - v * R / 2 - (v0 + v) * R / 2, T = 2 * R + L1 / v; if (L1 < 0) { L1 = 0; T = 2 * R; }
    add({ k: 'walk', T, p, c, L, v, v0, R, a: yaw }); yaw = yawOf(p[p.length - 2], p[p.length - 1]); u = 0;
  };
  for (let i = 0; i < r.p.length; i += 4) {
    const to = [r.p[i], r.p[i + 1], r.p[i + 2]], how = r.p[i + 3];
    if (!how) { (run || (run = [at])).push(to); at = to; continue; }
    walk(); if (how === 1) turning(yawOf(at, to), r.v > 4); const y0 = yOf(at), y1 = yOf(to), d = Math.hypot(to[0] - at[0], to[1] - at[1]), top = Math.max(y0, y1) + (how === 2 ? 0.3 : 0.16 + d * 0.07), up = Math.sqrt(2 * (top - y0) / GRAV), air = up + Math.sqrt(2 * (top - y1) / GRAV), wind = how === 2 ? 0.07 : r.v > 4 ? 0.16 : 0.42 + Math.min(0.3, Math.abs(y1 - y0) * 0.12);
    add({ k: 'jump', how, T: wind + air + 0.24, wind, air, p: at, to, y0, y1, vy: up * GRAV, a: yaw }); at = to; u = 0;
  }
  walk(); if (Number.isFinite(r.e)) turning(r.e, false, at, !!r.o); P.end = at; P.yaw = yaw; return P;
}
/** Milliseconds a row takes. */
export const lasts = (r) => (r.a === 'go' ? plan(r).T * 1000 : r.d + before(r) * 1000);
/** Where the one of this row is at time t (ms): out { x, y, z, yaw, act, k: seconds or share of the act, v: m/s, ground }. act is the row's own, or walk, turn, wind, air, land, stand. */
export function placeAt(r, t, out) {
  out.x = r.x; out.z = r.z; out.yaw = r.r; out.v = 0; out.vy = 0; out.act = r.a; out.k = Math.max(0, t - r.t) / 1000; out.s = r.s; out.n = r.n || 0; out.ground = !r.y; out.y = r.y || heightAt(r.x, r.z);
  if (r.a !== 'go') { const T = before(r); if (T > 0) { if (out.k < T) { const k = out.k / T; out.yaw = r.b + wrap(r.r - r.b) * k * k * (3 - 2 * k); out.act = 'turn'; out.k = k; } else out.k -= T; } return out; }
  const P = plan(r), T = out.k; out.act = 'stand';
  if (T >= P.T) { const e = P.end; out.x = e[0]; out.z = e[1]; out.ground = !e[2]; out.y = yOf(e); out.yaw = P.yaw; out.k = T - P.T; return out; }
  let o = null; for (const q of P.list) if (T >= q.at) o = q; if (!o) return out; const s = Math.min(o.T, T - o.at);
  if (o.k === 'turn') { const k = s / o.T, e = k * k * (3 - 2 * k); out.x = o.p[0]; out.z = o.p[1]; out.ground = !o.p[2]; out.y = yOf(o.p); out.yaw = o.a + (o.b - o.a) * e; out.act = 'turn'; out.k = k; return out; }
  if (o.k === 'jump') {
    const a = s - o.wind, k = clamp(a / o.air, 0, 1); out.x = o.p[0] + (o.to[0] - o.p[0]) * k; out.z = o.p[1] + (o.to[1] - o.p[1]) * k; out.yaw = o.a; out.ground = false;
    if (a < 0) { out.act = 'wind'; out.k = s / o.wind; out.y = o.y0; out.up = o.y1 - o.y0; } else if (a < o.air) { out.act = 'air'; out.k = k; out.y = o.y0 + o.vy * a - GRAV * a * a / 2; out.vy = o.vy - GRAV * a; out.v = Math.hypot(o.to[0] - o.p[0], o.to[1] - o.p[1]) / o.air; } else { out.act = 'land'; out.k = (a - o.air) / 0.24; out.y = o.y1; }
    return out;
  }
  const { L, v, v0, R } = o; let d; if (s < R) { d = v0 * s + (v - v0) * s * s / (2 * R); out.v = v0 + (v - v0) * s / R; } else if (s > o.T - R) { const w = o.T - s; d = L - v * w * w / (2 * R); out.v = v * w / R; } else { d = (v0 + v) * R / 2 + v * (s - R); out.v = v; } d = clamp(d, 0, L);
  const at = (q, res) => { let i = 1; while (i < o.c.length - 1 && o.c[i] < q) i++; const k = clamp((q - o.c[i - 1]) / (o.c[i] - o.c[i - 1] || 1), 0, 1), a = o.p[i - 1], b = o.p[i]; res[0] = a[0] + (b[0] - a[0]) * k; res[1] = a[1] + (b[1] - a[1]) * k; res[2] = a[2] && b[2] ? a[2] + (b[2] - a[2]) * k : 0; return i; };
  const i = at(d, _a), look = Math.min(0.3, L / 3); at(Math.max(0, d - look), _b); at(Math.min(L, d + look), _c); const far = Math.hypot(_c[0] - _b[0], _c[1] - _b[1]) > 0.02 ? yawOf(_b, _c) : yawOf(o.p[i - 1], o.p[i]);
  const e = v0 > 0.4 ? clamp(s / 0.3, 0, 1) : 1; out.x = _a[0]; out.z = _a[1]; out.ground = !_a[2]; out.y = yOf(_a); out.slope = _a[2] ? Math.atan2(_c[2] - _b[2], Math.hypot(_c[0] - _b[0], _c[1] - _b[1])) : 0; out.yaw = o.a + wrap(far - o.a) * e; out.act = 'walk'; out.k = d; return out;
}
const _a = [0, 0, 0], _b = [0, 0, 0], _c = [0, 0, 0];

// ---------------------------------------------------------------- what they decide
const O = () => ({ x: 0, y: 0, z: 0, yaw: 0, act: '', k: 0, v: 0, vy: 0, s: -1, n: 0, ground: true, slope: 0, up: 0 });
const well = (p) => !!p && !p.gone && p.here !== false && !p.dead && !p.away;
function pays(p, name, per, most, now) { const all = p.strayB || (p.strayB = Object.create(null)), b = all[name] || (all[name] = { n: most, at: now }); b.n = Math.min(most, b.n + Math.max(0, now - b.at) / 1000 * per); b.at = now; if (b.n < 1) return false; b.n--; return true; }
const isNight = (h) => h >= 21.5 || h < 5.2, isSunny = (h) => h > 8.5 && h < 17;

export class Strays {
  /** out: { cast(message), tell(player, message), players(): everybody, foes(): [{ x, z }], world(): { h, wet } }. Players: { slot, x, z, here, dead, away }. rnd: 0..1 */
  constructor(out, rnd = Math.random, now = 0) {
    this.out = out; this.rnd = rnd; this.thinkAt = 0; this.meetAt = now + 60000 + rnd() * 60000; this.meet = null; this.foeAt = 0; this.greetAt = now + 4000; this.visitAt = now + 30000; perches();
    const g = PERCHES[0], w = g.way[g.way.length - 1];
    this.all = [{ w: KAYA, perch: null, shy: 0, known: new Map(), row: { w: KAYA, a: 'sit', t: now, x: SPOTS[0][0], y: 0, z: SPOTS[0][1], r: SPOTS[0][2], d: 5000, s: -1 } }, { w: TORO, perch: g, shy: 0, known: new Map(), row: { w: TORO, a: 'sit', t: now, x: w[0], y: w[3], z: w[1], r: g.yaw, d: 14000, s: -1 } }];
    const [x, z, r] = SPOTS[1];
    this.all.push({ w: ELLIE, perch: null, shy: 0, known: new Map(), row: { w: ELLIE, a: 'sit', t: now, x, y: 0, z, r, d: 9000, s: -1 } });
    for (const c of this.all) { c.until = now + c.row.d; c.next = []; c.follow = null; }
  }
  rows() { return this.all.map((c) => c.row); }
  welcome(p, now) { this.out.tell(p, { t: 'st', a: 'all', now, l: this.rows() }); }
  leave(p) { for (const c of this.all) { c.known.delete(p); if (c.follow && c.follow.p === p) c.follow = null; } }
  at(c, now, out = O()) { return placeAt(c.row, now, out); }
  set(c, now, a, d, o = {}) {
    const q = this.at(c, now), y = q.ground ? 0 : r2(q.y); c.row = { w: c.w, a, t: Math.round(now), x: r2(q.x), y, z: r2(q.z), r: r2(wrap(o.r === undefined ? q.yaw : o.r)), d: Math.round(d), s: -1, ...o }; if (o.r !== undefined) { c.row.r = r2(wrap(o.r)); if (c.w === KAYA && a !== 'go' && Math.abs(wrap(o.r - q.yaw)) > 0.2) c.row.b = r2(wrap(q.yaw)); }
    c.until = now + lasts(c.row); this.out.cast({ t: 'st', a: 'is', r: c.row }); return c.row;
  }
  go(c, now, p, v, o = {}) { if (!p || !p.length) return false; const q = this.at(c, now); this.set(c, now, 'go', 0, { v: r2(v), u: q.act === 'walk' && !o.stop ? r2(q.v) : 0, p: p.map(r2), ...(o.e === undefined ? {} : { e: r2(o.e) }), ...(o.o ? { o: 1 } : {}), ...(o.q ? { q: o.q } : {}), s: o.s === undefined ? -1 : o.s }); return true; }
  /** The way down from where Toro lies, to the ground. */
  down(c, now) {
    const g = this.upon(c, now); if (!g) return []; const l = [], q = this.at(c, now); let top = g.way.length - 1;
    for (let i = 1; i <= top; i++) { const a = g.way[i - 1], b = g.way[i]; if (Math.hypot(q.x - a[0], q.z - a[1]) + Math.hypot(q.x - b[0], q.z - b[1]) < Math.hypot(a[0] - b[0], a[1] - b[1]) + 0.05 && !b[2]) { top = i; break; } } if (Math.hypot(q.x - g.way[0][0], q.z - g.way[0][1]) < 0.05) top = 0;
    for (let i = top; i > 0; i--) l.push(g.way[i - 1][0], g.way[i - 1][1], g.way[i - 1][3], g.way[i][2]); l.push(g.from[0], g.from[1], 0, 1); return l;
  }
  /** What he stands on now, not where he is still going. */
  upon(c, now) { return c.perch && !this.at(c, now).ground ? c.perch : null; }
  /** Over the ground to x, z, from a perch too. Null when there is no way. */
  way(c, now, x, z) { const d = this.down(c, now), q = this.at(c, now), a = d.length ? c.perch.from : [q.x, q.z], w = route(a[0], a[1], x, z); return w && [...d, ...w.flatMap(([u, v]) => [u, v, 0, 0])]; }
  walkTo(c, now, x, z, v, o) { const w = this.way(c, now, x, z); if (!w) return false; c.perch = null; return this.go(c, now, w, v, o); }
  toPerch(c, now, g, v) { if (!g || this.all.some((pet) => pet.perch === g)) return false; const w = this.way(c, now, g.from[0], g.from[1]); if (!w) return false; for (const s of g.way) w.push(s[0], s[1], s[3], s[2]); c.perch = g; return this.go(c, now, w, v, { e: g.yaw }); }
  /** On its feet or lying, not in the middle of a jump. */
  steady(c, now) { const a = this.at(c, now).act; return a !== 'air' && a !== 'wind' && a !== 'land'; }

  tick(now) {
    if (now < this.thinkAt) return; this.thinkAt = now + 200; const here = [...this.out.players()].filter(well), near = here.filter((p) => Math.hypot(p.x - VILLAGE.x, p.z - VILLAGE.z) < 150); if (!near.length) return;
    const W = this.out.world(), [k, t] = this.all;
    for (const p of near) { const m = p.strayAt || (p.strayAt = { x: p.x, z: p.z, t: now }); if (Math.hypot(p.x - m.x, p.z - m.z) > 0.5) { m.x = p.x; m.z = p.z; m.t = now; } }
    const ellie = this.all[ELLIE];
    if (now >= ellie.until) this.toro(ellie, now, W, near);
    if (this.meet) { this.meeting(now); return; }
    if (this.alarm(k, now, W)) { /* barking comes first */ } else if (k.follow) this.after(k, now); else if (now >= k.until) this.kaya(k, now, W, near);
    if (now >= t.until) this.toro(t, now, W, near);
    if (now > this.meetAt && !W.wet && !isNight(W.h) && !k.follow && k.shy < now && t.shy < now && this.steady(k, now) && this.steady(t, now)) this.begin(now, near);
  }
  next(c, now) { const f = c.next.shift(); if (!f) return false; f(); return true; }

  // ---- Kaya
  alarm(c, now, W) {
    if (c.shy > now || !this.steady(c, now)) return false; if (c.barks) { if (now < c.until) return true; if (this.at(c, now).act === 'stand' && c.barks.n < 3) { c.barks.n++; this.set(c, now, 'bark', 3200, { r: c.barks.yaw }); return true; } c.barks = null; this.foeAt = now + 16000; return false; }
    if (now < this.foeAt) return false; this.foeAt = now + 800; const q = this.at(c, now); let f = null, g = null, bd = 1e9;
    for (const e of this.out.foes()) { if (Math.hypot(e.x - VILLAGE.x, e.z - VILLAGE.z) > 110) continue; for (const [x, z] of GATES) { const d = Math.hypot(e.x - x, e.z - z); if (d < 26 && d < bd) { bd = d; f = e; g = [x, z]; } } const d = Math.hypot(e.x - q.x, e.z - q.z); if (d < 13 && d < bd) { bd = d; f = e; g = null; } }
    if (!f) return false; void W; c.next.length = 0;
    if (!g || Math.hypot(q.x - g[0], q.z - g[1]) < 8) { const yaw = Math.atan2(f.x - q.x, f.z - q.z); c.barks = { n: 1, yaw }; this.set(c, now, 'bark', 3200, { r: yaw }); return true; }
    const l = Math.hypot(VILLAGE.x - g[0], VILLAGE.z - g[1]), x = g[0] + (VILLAGE.x - g[0]) / l * 4, z = g[1] + (VILLAGE.z - g[1]) / l * 4, yaw = Math.atan2(f.x - x, f.z - z); if (!this.walkTo(c, now, x, z, PACE[0].run, { e: yaw })) return false; c.barks = { n: 0, yaw }; return true;
  }
  kaya(c, now, W, near) {
    if (this.next(c, now)) return; const q = this.at(c, now), R = this.rnd, P = PACE[0], goes = (s, v, then) => { if (Math.hypot(q.x - s[0], q.z - s[1]) < 0.8) { then(); return; } if (this.walkTo(c, now, s[0], s[1], v, { e: s[2], o: s[3] !== 'sniff' && v < 4 && c.shy < now })) c.next.push(then); else { c.next.length = 0; this.set(c, now, 'sit', 4000); } };
    if (c.shy > now) return goes(HIDE, P.trot, () => this.set(c, this.now(c), 'lie', 9000));
    if (isNight(W.h)) { if (c.row.a === 'sleep') { c.until = now + 5000; return; } return goes(BED, P.walk, () => this.set(c, this.now(c), 'sleep', 20000)); }
    if (c.row.a === 'sleep') return this.set(c, now, 'stretch', 2600);
    if (W.wet) return goes(DRY[0], P.trot, () => this.set(c, this.now(c), R() < 0.5 ? 'sit' : 'lie', 14000));
    if (now > this.greetAt) {
      const p = near.filter((o) => Math.hypot(o.x - q.x, o.z - q.z) < (c.known.has(o) ? 11 : 28) && (c.known.get(o) || { tired: 0 }).tired < now).sort((a, b) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z))[0];
      if (p) return this.befriend(c, p, now, 35000 + R() * 35000);
    }
    const by = R() < 0.65 ? SPOTS.filter((o) => atStart(o[0], o[1])) : SPOTS, s = by[Math.floor(R() * by.length)];
    return goes(s, R() < 0.35 ? P.trot : P.walk, () => { this.set(c, this.now(c), s[3], s[3] === 'sniff' ? 3200 : 7000 + R() * 9000); if (R() < 0.25) c.next.push(() => this.set(c, this.now(c), 'scratch', 2600)); });
  }
  now(c) { return Math.max(c.until, this.thinkAt - 200); }
  know(c, p) { let k = c.known.get(p); if (!k) c.known.set(p, k = { tired: 0, n: 0, at: -1e12, ate: -1e12, hit: -1e12 }); return k; }
  befriend(c, p, now, ms) { c.follow = { p, end: now + ms, at: 0, x: NaN, z: NaN, sat: false }; c.next.length = 0; this.know(c, p).tired = now + ms + 60000; this.after(c, now); }
  /** After somebody: close by, never in the way; sits when they stand. */
  after(c, now) {
    const f = c.follow, p = f.p, q = this.at(c, now); if (!this.steady(c, now)) return; const d = Math.hypot(p.x - q.x, p.z - q.z), moving = q.act === 'walk' || q.act === 'turn';
    if (!well(p) || d > 45 || now > f.end || this.out.world().wet || Math.hypot(p.x - VILLAGE.x, p.z - VILLAGE.z) > HALF - 6) { if (moving && d < 45 && now < f.end + 4000) return; c.follow = null; this.greetAt = now + 25000; this.set(c, now, 'wag', 2200, { s: p.slot, r: Math.atan2(p.x - q.x, p.z - q.z) }); return; }
    if (now < c.until && !moving && c.row.a !== 'sit' && c.row.a !== 'wag') return;
    if (d > 3.3 || (moving && d > 2.3)) {
      if (now - f.at < 420 || (moving && Math.hypot(p.x - f.x, p.z - f.z) < 0.7)) return; f.at = now; f.x = p.x; f.z = p.z; f.sat = false;
      const k = 1.75 / Math.max(d, 1.75), v = clamp(1.1 + (d - 2) * 0.95, 1.2, 8.2), was = c.row; if (!this.walkTo(c, now, p.x + (q.x - p.x) * k, p.z + (q.z - p.z) * k, v, { s: p.slot }) && was === c.row) f.end = 0; return;
    }
    if (moving) return; const face = Math.atan2(p.x - q.x, p.z - q.z);
    if (!f.sat) { f.sat = true; f.x = NaN; this.set(c, now, 'wag', 1900, { s: p.slot, r: face }); } else if (now >= c.until) this.set(c, now, 'sit', 9000, { s: p.slot, r: Math.abs(wrap(face - q.yaw)) > 0.7 ? face : q.yaw });
  }

  // ---- Toro
  toro(c, now, W, near) {
    if (this.next(c, now)) return; const R = this.rnd, q = this.at(c, now), P = PACE[1], then = (f) => c.next.push(() => f(this.now(c)));
    const perch = (kinds, v, after) => { let l = perches().filter((g) => g !== c.perch && kinds.includes(g.kind)); const by = l.filter((g) => atStart(g.from[0], g.from[1])); if (by.length && R() < 0.65) l = by; if (this.toPerch(c, now, l[Math.floor(R() * l.length)], v)) then(after); else this.set(c, now, 'sit', 6000); };
    if (c.shy > now) return c.perch && c.perch.kind === 'roof' ? this.set(c, now, 'sit', 12000) : perch(['roof'], P.trot, (t) => this.set(c, t, 'sit', 12000));
    if (W.wet) {
      const [x, z, e] = DRY[1];
      if (c.dry) return this.set(c, now, R() < 0.5 ? 'groom' : 'loaf', 12000);
      if (this.walkTo(c, now, x, z + (c.w === ELLIE ? 0.9 : 0), P.trot, { e })) { c.dry = true; return; }
      return this.set(c, now, 'sit', 6000);
    }
    c.dry = false;
    if (c.row.a === 'nap' || (c.row.a === 'loaf' && R() < 0.6)) return this.set(c, now, 'stretch', 2800);
    const still = near.filter((p) => p.strayAt && now - p.strayAt.t > 3500 && Math.hypot(p.x - q.x, p.z - q.z) < 15 && this.know(c, p).hit < now - SHY * 2)[0];
    if (still && now > this.visitAt && R() < 0.5) {                          // when it suits him, he comes
      this.visitAt = now + 90000 + R() * 90000; const a = Math.atan2(q.x - still.x, q.z - still.z), at = [still.x + Math.sin(a) * 0.62, still.z + Math.cos(a) * 0.62];
      if (this.walkTo(c, now, at[0], at[1], P.walk * 1.2, { s: still.slot })) { then((t) => { const e = this.at(c, t); if (Math.hypot(still.x - e.x, still.z - e.z) < 2) this.set(c, t, 'rub', 4200, { s: still.slot, r: Math.atan2(still.x - e.x, still.z - e.z) + 1.3 }); else this.set(c, t, 'sit', 5000); }); then((t) => { const e = this.at(c, t); this.set(c, t, 'sit', 8000, { r: Math.atan2(e.x - still.x, e.z - still.z) }); }); return undefined; }
    }
    if (c.w === TORO && isNight(W.h) && R() < 0.55) {                                       // a lampmoth by a lamp
      const l = LAMPS.map((o) => [o, Math.hypot(o[0] - q.x, o[1] - q.z)]).sort((a, b) => a[1] - b[1])[Math.floor(R() * 4)][0], s = free(l[0] + (R() - 0.5) * 3, l[1] + 1.8); if (s && this.walkTo(c, now, s[0], s[1], P.trot)) { then((t) => this.moth(c, t, l, 4)); return undefined; }
    }
    if (c.perch) { const r = R(); if (r < 0.28) return this.set(c, now, 'groom', 6500); if (r < 0.5) return this.set(c, now, isSunny(W.h) || isNight(W.h) ? 'nap' : 'loaf', 26000 + R() * 30000); if (r < 0.62) return this.set(c, now, 'sit', 9000); }
    return R() < 0.8 || !c.perch ? perch(['wall', 'thing', 'roof', 'wall'], R() < 0.75 ? P.walk : P.trot, (t) => this.set(c, t, isSunny(W.h) && R() < 0.6 ? 'nap' : 'sit', 16000 + R() * 22000)) : this.set(c, now, 'sit', 9000);
  }
  /** Crouch, wiggle, pounce, miss; n times round the lamp. */
  moth(c, now, l, n) {
    if (n <= 0) { this.set(c, now, 'groom', 6000); return; } const q = this.at(c, now); let s = null; for (let i = 0; i < 12 && !s; i++) { const a = this.rnd() * TAU, d = 1.3 + this.rnd() * 0.9, x = l[0] + Math.sin(a) * d, z = l[1] + Math.cos(a) * d, m = Math.hypot(x - q.x, z - q.z); if (m > 1.1 && m < 2.8 && open(x, z) && clear(q.x, q.z, x, z)) s = [x, z]; }
    if (!s) { this.set(c, now, 'sit', 5000); return; } this.set(c, now, 'stalk', 1900, { r: Math.atan2(s[0] - q.x, s[1] - q.z), p: [r2(s[0]), r2(s[1])] }); c.next.push(() => this.go(c, this.now(c), [s[0], s[1], 0, 1], 3), () => this.set(c, this.now(c), 'bat', 1300, { p: [r2(s[0]), r2(s[1])] }), () => this.moth(c, this.now(c), l, n - 1));
  }

  // ---- now and then the two meet, and Toro wins
  begin(now, near) {
    const [k, t] = this.all, q = this.at(k, now), l = MEETS.map((m) => [m, Math.hypot(m[0] - q.x, m[1] - q.z)]).filter(([m]) => near.some((p) => Math.hypot(p.x - m[0], p.z - m[1]) < 60)).sort((a, b) => a[1] - b[1])[0]; this.meetAt = now + 240000 + this.rnd() * 240000; if (!l) return false;
    const [x, z] = l[0], a = this.rnd() * TAU, G = 0.72, A = [x + Math.sin(a) * G, z + Math.cos(a) * G], B = [x - Math.sin(a) * G, z - Math.cos(a) * G]; if (!open(...A) || !open(...B)) return false; k.next.length = t.next.length = 0;
    if (!this.walkTo(t, now, B[0], B[1], PACE[1].trot, { e: a })) return false; if (!this.walkTo(k, now, A[0], A[1], PACE[0].trot, { e: a + Math.PI })) { t.until = now; return false; } this.meet = { i: 0, a, at: 0 }; return true;
  }
  meeting(now) {
    const m = this.meet, [k, t] = this.all, a = m.a; if (now < Math.max(m.at, m.i ? 0 : Math.max(k.until, t.until))) return; const step = m.i++;
    if (step === 0) { this.set(t, now, 'sit', 2600, { r: a }); this.set(k, now, 'bow', 2600, { r: a + Math.PI }); m.at = now + 2300; }
    else if (step === 1) { this.set(t, now, 'arch', 1500, { r: a }); m.at = now + 1400; }
    else if (step === 2) { const q = this.at(k, now), b = free(q.x + Math.sin(a) * 1.5, q.z + Math.cos(a) * 1.5); this.set(t, now, 'swat', 1100, { r: a }); this.go(k, now, [b[0], b[1], 0, 2], 3, { q: 380 }); m.at = now + 1300; }
    else if (step === 3) { this.set(t, now, 'groom', 6000, { r: a + 0.5 }); this.set(k, now, 'sad', 5200); m.at = now + 5200; }
    else { this.meet = null; k.until = t.until = now; this.greetAt = now + 8000; }
  }

  // ---------------------------------------------------------------- what players do. Returns 0, or how bad the message was.
  hear(p, m, now) {
    if (typeof m.a !== 'string' || !Object.hasOwn(SAY, m.a) || (m.i !== KAYA && m.i !== TORO && m.i !== ELLIE)) return 10; if (!pays(p, 'all', 5, 12, now)) return 1; if (!well(p)) return 0; return SAY[m.a].call(this, p, m, now, this.all[m.i]) || 0;
  }
  no(p, of, why) { this.out.tell(p, { t: 'st', a: 'no', of, why }); return 0; }
  /** '' or why nobody can touch it now. */
  why(c, p, now) { const q = this.at(c, now); if (Math.hypot(p.x - q.x, p.z - q.z) > REACH) return 'far'; if (this.know(c, p).hit > now - SHY) return 'shy'; if ((this.meet && c.w !== ELLIE) || c.barks || !this.steady(c, now) || q.v > 3) return 'busy'; return ''; }
}
const SAY = {
  stroke(p, m, now, c) {
    const why = this.why(c, p, now); if (why) return this.no(p, 'stroke', why); if (!pays(p, 'stroke' + m.i, 0.5, 2, now)) return 0; const k = this.know(c, p), q = this.at(c, now); k.n = now - k.at < 25000 ? k.n + 1 : 1; k.at = now; c.next.length = 0;
    if (c.w === KAYA) { if (!c.follow || c.follow.p !== p) c.follow = { p, end: now + 45000, at: 0, x: NaN, z: NaN, sat: true }; else c.follow.end = Math.max(c.follow.end, now + 45000); k.tired = now + 100000; this.set(c, now, 'stroke', 3000, { s: p.slot, n: k.n, r: Math.atan2(p.x - q.x, p.z - q.z) + 0.5 }); return 0; }
    this.set(c, now, 'stroke', k.n > 3 ? 1300 : 3200, { s: p.slot, n: k.n }); if (k.n > 3) c.next.push(() => { const l = perches().filter((g) => g !== c.perch), t = this.now(c); k.n = 0; if (!this.toPerch(c, t, l[Math.floor(this.rnd() * l.length)], PACE[1].walk * 1.3)) this.set(c, t, 'sit', 4000); }); else c.next.push(() => this.set(c, this.now(c), c.perch ? 'loaf' : 'sit', 9000)); return 0;
  },
  feed(p, m, now, c) {
    if (!FOODS[m.i].includes(m.f)) return 5; const why = this.why(c, p, now); if (why) return this.no(p, 'feed', why); const k = this.know(c, p); if (now - k.ate < FULL) return this.no(p, 'feed', 'full'); k.ate = now; c.next.length = 0; const q = this.at(c, now);
    this.out.tell(p, { t: 'st', a: 'ate', i: m.i, f: m.f }); this.set(c, now, 'eat', 4200, { s: p.slot, ...(c.w === KAYA ? { r: Math.atan2(p.x - q.x, p.z - q.z) } : {}) });
    if (c.w === KAYA) { c.follow = { p, end: now + 90000, at: 0, x: NaN, z: NaN, sat: true }; k.tired = now + 150000; } else c.next.push(() => this.set(c, this.now(c), 'groom', 7000)); return 0;
  },
  blow(p, m, now, c) {
    if (!Number.isFinite(m.y) || Math.abs(m.y) > 10) return 5; const q = this.at(c, now); if (Math.hypot(p.x - q.x, p.z - q.z) > 12) return 1; const k = this.know(c, p); if (now - k.hit < 1500) return 0; k.hit = now; c.shy = now + SHY; c.follow = null; c.barks = null; c.next.length = 0;
    if (this.meet && c.w !== ELLIE) { this.meet = null; this.all[KAYA].until = this.all[TORO].until = now; } if (!this.steady(c, now)) return 0; const v = PACE[c.w === KAYA ? 0 : 1].run;
    const up = this.upon(c, now); let s = null; if (!up) for (const d of [1.35, -1.35, 0.8, -0.8, 0]) { const x = q.x + Math.sin(m.y + d) * 1.5, z = q.z + Math.cos(m.y + d) * 1.5; if (open(x, z) && clear(q.x, q.z, x, z)) { s = [x, z]; break; } }
    const hop = s ? [s[0], s[1], 0, 2] : [], a = s || (up ? up.from : [q.x, q.z]);
    if (c.w === KAYA) { const w = route(a[0], a[1], HIDE[0], HIDE[1]); if (w) this.go(c, now, [...hop, ...w.flatMap(([x, z]) => [x, z, 0, 0])], v, { stop: true, e: HIDE[2] }); return 0; }
    const l = perches().filter((g) => g.kind === 'roof' && g !== c.perch).sort((g, h) => Math.hypot(g.from[0] - q.x, g.from[1] - q.z) - Math.hypot(h.from[0] - q.x, h.from[1] - q.z)); for (const g of l) { const w = route(a[0], a[1], g.from[0], g.from[1]); if (!w) continue; const way = [...this.down(c, now), ...hop, ...w.flatMap(([x, z]) => [x, z, 0, 0])]; for (const e of g.way) way.push(e[0], e[1], e[3], e[2]); c.perch = g; this.go(c, now, way, v, { stop: true, e: g.yaw }); break; } return 0;
  },
};
/** Try things and checks: the two meet now. */
Strays.prototype.together = function together(now) { this.meetAt = 0; this.meet = null; for (const c of this.all) { c.follow = null; c.shy = 0; c.barks = null; } return this.begin(now, [...this.out.players()]); };
