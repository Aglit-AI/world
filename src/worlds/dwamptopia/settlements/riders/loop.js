// =============================================================================
// World: riders/loop.js
// The way a rider goes, and where on it they are at an hour of the day. Pure numbers: no three.js, no DOM (riders/check.mjs runs it in node).
//
//   planRide({ from, to, pace, side, way: [[x, z] | [x, z, seconds, yaw?, doing?]] })     a closed round; an entry with seconds is a stop
// The corners are rounded, the rider keeps to one side of the lane, brakes before bends and stops, and is slower uphill.
// park: [x, z] where the bike waits and every round begins. job: { x, z, yaw, way: [[x, z] …] } a place of work, reached on foot from there;
// turns: [{ from, to, go, end }] several rides a day; go and end: 'home' or 'job', where they come from and where they walk afterwards.
// Everything depends on the clock only, so everybody in a shared world sees the same. A rider who was held up is `late` by some seconds.
// =============================================================================
import { heightAt, valueNoise2, smoothstep } from '../../../../core.js';
import { VILLAGE } from '../../content/data.js';
import { seconds } from '../folk/hours.js';

const STEP = 0.5, BEND = 1.7, BRAKE = 1.3, PUSH = 0.9;              // metres; sideways, slowing and starting pull in m/s2
export const WALK = 1.35, MOUNT = 1.6, SIDE = 0.5;                 // m/s on foot; seconds beside the bike before and after; metres they stand beside it
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** Rounds every corner of a closed line: each corner becomes a curve that starts and ends up to `r` metres from it. */
function rounded(P, r) {
  const n = P.length, out = [];
  for (let i = 0; i < n; i++) {
    const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, la * 0.48, lc * 0.48);
    const p = [b[0] + (a[0] - b[0]) / la * k, b[1] + (a[1] - b[1]) / la * k], q = [b[0] + (c[0] - b[0]) / lc * k, b[1] + (c[1] - b[1]) / lc * k];
    for (let j = 0; j <= 8; j++) { const t = j / 8, u = 1 - t; out.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]); }
  }
  return out;
}
/** Points at even steps along a closed line. */
function even(P, step) {
  const n = P.length, L = [0]; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; L.push(L[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const len = L[n], m = Math.round(len / step), out = []; let i = 0;
  for (let j = 0; j < m; j++) { const s = j / m * len; while (L[i + 1] < s) i++; const a = P[i], b = P[(i + 1) % n], t = (s - L[i]) / ((L[i + 1] - L[i]) || 1); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  return { pts: out, len };
}

/** The dirt trails wander beside the line they are planned on (roadDist in world.js). This is where the drawn trail runs. */
function onTrail(x, z) {
  let a = x, b = z;
  for (let i = 0; i < 6; i++) { const w = 9 * smoothstep(54, 84, Math.hypot(a - VILLAGE.x, b - VILLAGE.z)); if (!w && !i) return [x, z]; const na = x - (valueNoise2(a * 0.021, b * 0.021, 71) - 0.5) * w; b = z - (valueNoise2(a * 0.021 + 40, b * 0.021 - 17, 72) - 0.5) * w; a = na; }
  return [a, b];
}

const back = (f) => { const p = []; for (let i = f.p.length - 2; i >= 0; i -= 2) p.push(f.p[i], f.p[i + 1]); return { p, len: f.len }; };
export function planRide({ from, to, pace = 4.2, side = 0.55, round = 5, way, park = null, job = null, turns = null }, home = null, route = null) {
  // keep to one side: every point moves to the right of the way through it
  const n = way.length, P = way.map((b, i) => {
    const a = way[(i + n - 1) % n], c = way[(i + 1) % n]; let ax = b[0] - a[0], az = b[1] - a[1], cx = c[0] - b[0], cz = c[1] - b[1]; const la = Math.hypot(ax, az) || 1, lc = Math.hypot(cx, cz) || 1; ax /= la; az /= la; cx /= lc; cz /= lc;
    let nx = -(az + cz), nz = ax + cx; const l = Math.hypot(nx, nz); if (l < 0.2) return [b[0], b[1]]; return [b[0] + nx / l * side, b[1] + nz / l * side];
  });
  const E = even(even(rounded(P, round), STEP).pts.map((q) => onTrail(q[0], q[1])), STEP); P.forEach((q, i) => { P[i] = onTrail(q[0], q[1]); });
  if (park) { let b = 0, bd = 1e9; E.pts.forEach((q, i) => { const d = Math.hypot(q[0] - park[0], q[1] - park[1]); if (d < bd) { bd = d; b = i; } }); E.pts.push(...E.pts.splice(0, b)); }
  const Q = E.pts, m = Q.length, ds = E.len / m, X = new Float64Array(m), Z = new Float64Array(m), H = new Float64Array(m), Y = new Float64Array(m), K = new Float64Array(m), V = new Float64Array(m), T = new Float64Array(m + 1);
  for (let i = 0; i < m; i++) { X[i] = Q[i][0]; Z[i] = Q[i][1]; H[i] = heightAt(X[i], Z[i]); }
  for (let i = 0; i < m; i++) { const j = (i + 1) % m, k = (i + m - 1) % m; Y[i] = Math.atan2(X[j] - X[k], Z[j] - Z[k]); }
  for (let i = 0; i < m; i++) { let c = 0; for (let j = -2; j < 2; j++) c += wrap(Y[(i + j + 1 + m) % m] - Y[(i + j + m) % m]); K[i] = c / (4 * ds); }
  for (let i = 0; i < m; i++) { const g = (H[(i + 3) % m] - H[(i + m - 3) % m]) / (6 * ds); V[i] = Math.min(pace * Math.min(1.2, Math.max(0.5, 1 - g * 2.4)), Math.sqrt(BEND / Math.max(1e-4, Math.abs(K[i])))); }
  // stops: the nearest sample to the point, in riding order
  const stops = []; let at = 0;
  way.forEach((w, i) => { if (!w[2]) return; let b = -1, bd = 1e9; const lo = at, hi = m; for (let j = lo; j < hi; j++) { const d = Math.hypot(X[j] - P[i][0], Z[j] - P[i][1]); if (d < bd - 1e-6 && d < 9) { bd = d; b = j; } else if (b >= 0 && j - b > 60) break; } if (b < 0) b = 0; at = b + 1; stops.push({ i: b, wait: w[2], yaw: w[3], doing: w[4] || 'rest' }); });
  for (const s of stops) V[s.i] = 0;
  for (let r = 0; r < 2; r++) { for (let i = 0; i < m; i++) { const j = (i + 1) % m; V[j] = Math.min(V[j], Math.sqrt(V[i] * V[i] + 2 * PUSH * ds)); } for (let i = m - 1; i >= 0; i--) { const j = (i + 1) % m; V[i] = Math.min(V[i], Math.sqrt(V[j] * V[j] + 2 * BRAKE * ds)); } }
  let t = 0; for (let i = 0; i < m; i++) { T[i] = t; const s = stops.find((q) => q.i === i); if (s) { s.t = t; t += s.wait; } t += 2 * ds / Math.max(0.12, V[i] + V[(i + 1) % m]); } T[m] = t;
  // on foot between the door and the bike, which stands at the start of the round
  const bx = X[0] + Math.cos(Y[0]) * SIDE, bz = Z[0] - Math.sin(Y[0]) * SIDE, foot = {};
  if (home && route) foot.home = route(home.x, home.z, bx, bz);
  if (job && route) { const a = route(bx, bz, job.way[0][0], job.way[0][1]), p = [...a.p, ...job.way.slice(1).flat()]; let len = 0; for (let i = 2; i < p.length; i += 2) len += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); foot.job = back({ p, len }); }
  const time = (f) => (f ? f.len / WALK + MOUNT : 0);
  const T2 = (turns || [{ from, to }]).map(({ from: a, to: b, go = 'home', end = 'home' }) => { const out = foot[go] || null, f = foot[end], w = time(out), w2 = time(f); return { from: a, to: b, out, home: f ? back(f) : null, walk: w, walk2: w2, end, rounds: Math.max(1, Math.floor((seconds(a, b) - w - w2) / t)) }; });
  return { from: T2[0].from, to: T2[T2.length - 1].to, m, ds, len: E.len, X, Z, H, Y, K, V, T, stops, round: t, turns: T2, rounds: T2.reduce((n, q) => n + q.rounds, 0), door: home, job };
}

const out = { x: 0, z: 0, yaw: 0, v: 0, bend: 0, s: 0, stop: null, phase: 'in', i: 0, f: 0 };
function onFoot(foot, d) { const w = foot.p; let i = 0; for (; i < w.length - 4; i += 2) { const l = Math.hypot(w[i + 2] - w[i], w[i + 3] - w[i + 1]); if (d <= l) break; d -= l; } const dx = w[i + 2] - w[i], dz = w[i + 3] - w[i + 1], l = Math.hypot(dx, dz) || 1, t = Math.min(1, Math.max(0, d / l)); out.x = w[i] + dx * t; out.z = w[i + 1] + dz * t; out.yaw = Math.atan2(dx, dz); }
/** Where the rider is. late: seconds they were held up. Returns a shared object. phase: 'in' the house, 'out' to the bike, 'on' it, 'back' from it, 'job' at work. */
export function rideAt(p, hours, late = 0) {
  let k = p.turns.length - 1, day = -1; for (; k >= 0; k--) if (hours >= p.turns[k].from && (day = seconds(p.turns[k].from, hours) - late) >= 0) break;
  const u0 = p.turns[k], gone = u0 ? day - u0.walk : 0, all = u0 ? p.round * u0.rounds : 0; out.stop = null; out.v = 0; out.bend = 0; out.s = 0; out.i = 0; out.f = 0;
  if (!u0 || gone >= all + u0.walk2) {
    if (u0 && u0.end === 'job') { out.phase = 'job'; out.x = p.job.x; out.z = p.job.z; out.yaw = p.job.yaw; return out; }
    out.phase = 'in'; out.x = p.door ? p.door.x : p.X[0]; out.z = p.door ? p.door.z : p.Z[0]; out.yaw = p.Y[0]; return out;
  }
  if (gone < 0) { out.phase = 'out'; const d = day * WALK; onFoot(u0.out, d); out.v = d < u0.out.len ? WALK : 0; if (!out.v) out.yaw = p.Y[0] - Math.PI / 2; return out; }
  if (gone >= all) { out.phase = 'back'; const d = Math.max(0, gone - all - MOUNT) * WALK; onFoot(u0.home, d); out.v = d > 0 ? WALK : 0; if (!d) out.yaw = p.Y[0]; return out; }
  out.phase = 'on'; const t = gone % p.round, m = p.m; let lo = 0, hi = m; while (hi - lo > 1) { const k = (lo + hi) >> 1; if (p.T[k] <= t) lo = k; else hi = k; }
  const i = lo, j = (i + 1) % m, s = p.stops.find((q) => q.i === i); let u = t - p.T[i];
  if (s) { if (u < s.wait) { out.x = p.X[i]; out.z = p.Z[i]; out.yaw = p.Y[i]; out.s = i * p.ds; out.i = i; out.stop = s; return out; } u -= s.wait; }
  // constant pull between two samples, so the speed never jumps
  const v0 = p.V[i], v1 = p.V[j], d = 2 * p.ds / Math.max(0.12, v0 + v1), a = (v1 - v0) / d, f = Math.min(1, Math.max(0, (v0 * u + a * u * u / 2) / p.ds));
  out.x = p.X[i] + (p.X[j] - p.X[i]) * f; out.z = p.Z[i] + (p.Z[j] - p.Z[i]) * f; out.yaw = p.Y[i] + wrap(p.Y[j] - p.Y[i]) * f; out.v = v0 + a * u; out.bend = p.K[i] + (p.K[j] - p.K[i]) * f; out.s = (i + f) * p.ds; out.i = i; out.f = f; return out;
}
