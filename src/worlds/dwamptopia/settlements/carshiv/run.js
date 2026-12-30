// =============================================================================
// World: carshiv/run.js
// The way Carshiv runs, and where on it they are at an hour of a day. Pure numbers: no three.js, no DOM (carshiv/check.mjs runs it in node).
// Out of the door in the morning to the edge of the green, then one round after the other, home at night. Every round starts and ends at
// the green, so they can follow each other in any order; the day decides the order, so no two days are alike and everybody sees the same.
//   runAt(day, hours, late) -> shared { on, x, z, yaw, v, bend, hop: 0..1 in the air or -1, stop, into, left }   late: seconds they were held up
// =============================================================================
import { heightAt } from '../../../../core.js';
import { seconds } from '../folk/day.js';
import { CARSHIV } from './who.js';

export const FROM = 5.8, TO = 20.8, PACE = 4.5, HOP = 3.4;                    // hours; m/s; metres from take-off to landing
const STEP = 0.4, BEND = 4.2, BRAKE = 2.6, PUSH = 2.4, KINDS = 3;             // metres; sideways, slowing and starting pull in m/s2; how many versions of each round
const S = [-15.4, 296.2], wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
/** Turning round at the end of a lane: a small loop ahead of (x, z), for somebody who comes with this yaw. */
const turn = (x, z, yaw, r = 1.7) => { const c = Math.cos(yaw), q = Math.sin(yaw), at = (a, f) => [x - c * a + q * f, z + q * a + c * f]; return [at(r, r * 1.1), at(r * 0.75, r * 2.6), at(-r * 0.75, r * 2.6), at(-r, r * 1.1)]; };
const back = (p) => p.slice().reverse().map(([x, z]) => [x, z]);
// a third entry: seconds to catch their breath there, or 'hop' for the low wall
const EAST = [[-10, 295], [3, 294.4], [12, 297.6], [23.2, 300.6]], WEST = [[-20.4, 303.6], [-27, 309.4], [-38, 310.2], [-48, 308.4]], NORTH = [[-19.2, 291], [-19.4, 285.4], [-17.6, 282.3], [-10, 277.6], [-6.6, 270], [-6.4, 262], [-7.6, 253]];
const LAMP = [[-19.4, 302], [-18.4, 314], [-19, 324], [-17, 334.5], [-13.8, 342.4]], STAR = [[-10, 295], [3, 294.4], [11, 297.6], [12.1, 307], [11.5, 312.2]];
const HOPIN = [[31.6, 301.8], [32.2, 299], [29.4, 297.6], [27.4, 296.92], [24.9, 296], [22.4, 295.08 + 0.6], [18.6, 299.2], [12, 298.2], [3, 294.4], [-10, 295]];
const ROUNDS = {
  east: (k) => [...EAST, [26, 301.4, 7 + k], ...HOPIN.map((p, i) => (i === 4 ? [...p, 'hop'] : p))],
  west: (k) => [...WEST, [-51, 307.4, 8 - k], ...turn(-51.6, 307.2, -1.85), ...back(WEST)],
  north: (k) => [...NORTH, [-7.9, 250.6, 7 + k], ...turn(-8, 250, -3.02), ...back(NORTH)],
  lamp: (k) => [...LAMP.slice(0, 4 + (k > 0)), ...(k > 0 ? turn(-13.4, 343.4, 0.42) : turn(-16.8, 335, 0.4)), ...back(LAMP.slice(0, 4 + (k > 0)))],
  star: (k) => [...STAR, [11.4, 314, 7 + k], ...turn(11.2, 315, -0.15, 1.5), ...back(STAR)],
  across: (k) => [...WEST, [-51, 307.4, 5 + k], ...turn(-51.6, 307.2, -1.85), ...back(WEST), [-15.6, 297.4], ...EAST, [26, 301.4], ...HOPIN.map((p, i) => (i === 4 ? [...p, 'hop'] : p))],
};
export const NAMES = Object.keys(ROUNDS);

function rounded(P, r) {
  const n = P.length, out = [P[0]];
  for (let i = 1; i < n - 1; i++) {
    const a = P[i - 1], b = P[i], c = P[i + 1], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, la * 0.48, lc * 0.48);
    const p = [b[0] + (a[0] - b[0]) / la * k, b[1] + (a[1] - b[1]) / la * k], q = [b[0] + (c[0] - b[0]) / lc * k, b[1] + (c[1] - b[1]) / lc * k];
    for (let j = 0; j <= 8; j++) { const t = j / 8, u = 1 - t; out.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]); }
  }
  out.push(P[n - 1]); return out;
}
/** An open way, standing at both ends. side: metres to the right of the line through the points. */
export function plan(way, side = 0.5) {
  const n = way.length, P = way.map((b, i) => {
    if (!i || i === n - 1 || b[2] === 'hop') return [b[0], b[1]]; const a = way[i - 1], c = way[i + 1], la = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const nx = -((b[1] - a[1]) / la + (c[1] - b[1]) / lc), nz = (b[0] - a[0]) / la + (c[0] - b[0]) / lc, l = Math.hypot(nx, nz); return l < 0.3 ? [b[0], b[1]] : [b[0] + nx / l * side, b[1] + nz / l * side];
  });
  const R = rounded(P, 3.4), L = [0]; for (let i = 1; i < R.length; i++) L.push(L[i - 1] + Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]));
  const len = L[L.length - 1], m = Math.max(2, Math.round(len / STEP)), ds = len / m, X = new Float64Array(m + 1), Z = new Float64Array(m + 1), Y = new Float64Array(m + 1), K = new Float64Array(m + 1), V = new Float64Array(m + 1), T = new Float64Array(m + 1);
  for (let j = 0, i = 0; j <= m; j++) { const s = Math.min(len, j * ds); while (i < R.length - 2 && L[i + 1] < s) i++; const t = (s - L[i]) / ((L[i + 1] - L[i]) || 1); X[j] = R[i][0] + (R[i + 1][0] - R[i][0]) * t; Z[j] = R[i][1] + (R[i + 1][1] - R[i][1]) * t; }
  for (let i = 0; i <= m; i++) { const a = Math.max(0, i - 1), b = Math.min(m, i + 1); Y[i] = Math.atan2(X[b] - X[a], Z[b] - Z[a]); }
  for (let i = 0; i <= m; i++) { const a = Math.max(0, i - 2), b = Math.min(m, i + 2); let c = 0; for (let j = a; j < b; j++) c += wrap(Y[j + 1] - Y[j]); K[i] = c / ((b - a) * ds); const g = (heightAt(X[b], Z[b]) - heightAt(X[a], Z[a])) / ((b - a) * ds); V[i] = Math.min(PACE * clamp(1 - g * 1.4, 0.7, 1.12), Math.sqrt(BEND / Math.max(1e-4, Math.abs(K[i])))); }
  const stops = [], hops = []; let at = 0;
  way.forEach((w, i) => { if (!w[2]) return; let b = at, bd = 1e9; for (let j = at; j <= m; j++) { const d = Math.hypot(X[j] - P[i][0], Z[j] - P[i][1]); if (d < bd - 1e-6) { bd = d; b = j; } else if (bd < 3 && d > bd + 8) break; } at = b; if (w[2] === 'hop') hops.push(b * ds); else stops.push({ i: b, wait: w[2] }); });
  V[0] = V[m] = 0; for (const s of stops) V[s.i] = 0;
  for (const h of hops) for (let i = 0; i <= m; i++) if (Math.abs(i * ds - h) < HOP / 2 + 0.6) V[i] = Math.max(V[i], 4);
  for (let i = 0; i < m; i++) V[i + 1] = Math.min(V[i + 1], Math.sqrt(V[i] * V[i] + 2 * PUSH * ds)); for (let i = m - 1; i >= 0; i--) V[i] = Math.min(V[i], Math.sqrt(V[i + 1] * V[i + 1] + 2 * BRAKE * ds));
  let t = 0; for (let i = 0; i < m; i++) { T[i] = t; const s = stops.find((q) => q.i === i); if (s) t += s.wait; t += 2 * ds / Math.max(0.2, V[i] + V[i + 1]); } T[m] = t;
  return { m, ds, len, X, Z, Y, K, V, T, stops, hops, time: t };
}

const made = new Map(), days = new Map();
function get(name, k) { const id = name + k; let p = made.get(id); if (!p) made.set(id, p = name === 'out' ? plan([[CARSHIV.home.x, CARSHIV.home.z], [8.6, 295.6], [3, 294.6], [-10, 295], S], 0.3) : name === 'home' ? plan([S, [-10, 295], [3, 294.6], [8.4, 295.8], [CARSHIV.home.x, CARSHIV.home.z]], 0.3) : plan([S, ...ROUNDS[name](k), S], 0.3 + 0.22 * k)); p.name = name; return p; }
/** Everything they run on one day: [{ at: seconds since FROM, wait: breath before it, p }] */
export function dayOf(day) {
  let d = days.get(day); if (d) return d; let s = ((day | 0) * 7919 + 101) % 2147483647; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
  const all = seconds(FROM, TO), home = get('home', 0); d = []; let t = 0, bag = [], last = ''; const add = (p, wait) => { d.push({ at: t, wait, p }); t += wait + p.time; };
  add(get('out', 0), 0);
  for (let i = 0; i < 200; i++) {                                              // a bag with every round once, then a new one: nothing comes twice in a row
    if (!bag.length) { bag = NAMES.slice(); for (let j = bag.length - 1; j > 0; j--) { const q = (rnd() * (j + 1)) | 0; [bag[j], bag[q]] = [bag[q], bag[j]]; } if (bag[bag.length - 1] === last) bag.unshift(bag.pop()); }
    const p = get(last = bag.pop(), (rnd() * KINDS) | 0), wait = 6 + rnd() * 4; if (t + wait + p.time + home.time + 8 > all) break; add(p, wait);
  }
  add(home, 7); d.end = t; if (days.size > 6) days.clear(); days.set(day, d); return d;
}

const out = { on: false, x: 0, z: 0, yaw: 0, v: 0, bend: 0, hop: -1, stop: false, into: 0, left: 0, name: '' };
export function runAt(day, hours, late = 0) {
  const o = out, d = dayOf(day), t0 = hours >= FROM ? seconds(FROM, hours) - late : -1; o.v = o.bend = o.into = o.left = 0; o.hop = -1; o.stop = false; o.name = '';
  if (t0 < 0 || t0 >= d.end) { o.on = false; o.x = CARSHIV.home.x; o.z = CARSHIV.home.z; o.yaw = CARSHIV.home.yaw; return o; }
  let i = d.length - 1; while (i > 0 && d[i].at > t0) i--; const e = d[i], p = e.p; let t = t0 - e.at; o.on = true; o.name = p.name;
  const rest = (k, into, wait, yaw) => { o.x = p.X[k]; o.z = p.Z[k]; o.yaw = yaw; o.stop = true; o.into = into; o.left = wait - into; return o; };
  if (t < e.wait) { const was = d[i - 1].p; return rest(0, t, e.wait, e.wait - t < 0.5 ? p.Y[0] : was.Y[was.m]); } t -= e.wait;
  let lo = 0, hi = p.m; while (hi - lo > 1) { const k = (lo + hi) >> 1; if (p.T[k] <= t) lo = k; else hi = k; }
  let u = t - p.T[lo]; const s = p.stops.find((q) => q.i === lo); if (s) { if (u < s.wait) return rest(lo, u, s.wait, p.Y[lo]); u -= s.wait; }
  const v0 = p.V[lo], v1 = p.V[lo + 1], T = 2 * p.ds / Math.max(0.2, v0 + v1), f = clamp((v0 * u + (v1 - v0) / T * u * u / 2) / p.ds, 0, 1), k = lo + 1, at = (lo + f) * p.ds;      // an even pull between two samples: no jumps in speed
  o.x = p.X[lo] + (p.X[k] - p.X[lo]) * f; o.z = p.Z[lo] + (p.Z[k] - p.Z[lo]) * f; o.yaw = p.Y[lo] + wrap(p.Y[k] - p.Y[lo]) * f; o.v = v0 + (v1 - v0) * u / T; o.bend = p.K[lo] + (p.K[k] - p.K[lo]) * f;
  for (const h of p.hops) { const q = (at - h) / HOP + 0.5; if (q > 0 && q < 1) o.hop = q; } return o;
}
/** Every way they can take, for the check. */
export const every = () => ['out', 'home'].map((n) => [n, get(n, 0)]).concat(NAMES.flatMap((n) => [0, 1, 2].map((k) => [n + k, get(n, k)])));
