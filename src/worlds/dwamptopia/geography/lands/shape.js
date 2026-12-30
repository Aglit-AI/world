// =============================================================================
// World: earth/shape.js — the ground of the wide world as one function, the same in every browser and on the server.
// Pure JS: no three.js, no DOM. core.js asks it for everything outside the first island's square (TERRAIN.far).
//   coast   the outlines (outlines.js) drift, then shatter: every cell of a jittered grid is one shard, turned and pushed a little,
//           with a channel of sea around it
//   relief  each land has its own (Honeystone: six-sided steps; Rainmantle: soft ridges and pools; closed lands: low hills)
//   chunks  240 m squares of 4 m cells, made on first use and forgotten when many others were used since (memory never grows)
// =============================================================================
import { TERRAIN, fbm2, ridge2, hash2, smoothstep, clamp, lerp } from '../../../../core.js';
import { COASTS } from './outlines.js';
import { PLOTS, plotAt, lay } from './plots.js';
import { LANDS, LAND_IDS, M_PER_DEG, LAT0, OPEN, MEND, PADS, PATHS } from './lands.js';

export const CHUNK = 240, CELL = 4, CN = CHUNK / CELL, CV = CN + 1;
const HOME = 600, SHARD = 330, FLOOR = -16;

// ---- coasts in metres ------------------------------------------------------------------------------------------------------
const POLYS = [];
LAND_IDS.forEach((id, li) => {
  const L = LANDS[id];
  for (const c of L.coasts) {
    const p = COASTS[c].map(([lon, lat]) => [lon * M_PER_DEG + L.dx, (LAT0 - lat) * M_PER_DEG + L.dz]);
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
    POLYS.push({ id, li, p, x0, z0, x1, z1 });
  }
});
/** Metres inside a coast (negative outside). */
function inside(P, x, z) {
  const p = P.p; let d2 = 1e18, odd = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const ax = p[j][0], az = p[j][1], bx = p[i][0], bz = p[i][1], ex = bx - ax, ez = bz - az, wx = x - ax, wz = z - az;
    const t = clamp((wx * ex + wz * ez) / (ex * ex + ez * ez), 0, 1), qx = wx - ex * t, qz = wz - ez * t, d = qx * qx + qz * qz;
    if (d < d2) d2 = d;
    if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) odd = !odd;
  }
  return odd ? Math.sqrt(d2) : -Math.sqrt(d2);
}

// ---- shards ------------------------------------------------------------------------------------------------------------------
const shards = new Map();
function shardAt(i, j) {
  const k = i * 4096 + j; let s = shards.get(k); if (s) return s;
  const h = (n) => hash2(i, j, 700 + n), a = (h(3) - 0.5) * 0.34;
  s = { x: (i + 0.5 + (h(1) - 0.5) * 0.7) * SHARD, z: (j + 0.5 + (h(2) - 0.5) * 0.7) * SHARD, c: Math.cos(a), s: Math.sin(a), ox: (h(4) - 0.5) * 56, oz: (h(5) - 0.5) * 56, gap: 15 + h(6) * 24, id: k };
  shards.set(k, s); return s;
}
/** The shard's borders as half planes, and the coasts that cross it. Worked out once. */
function readyShard(i, j) {
  const S = shardAt(i, j); if (S.planes) return S;
  const all = []; for (let b = j - 2; b <= j + 2; b++) for (let a = i - 2; a <= i + 2; a++) if (a !== i || b !== j) { const T = shardAt(a, b), nx = T.x - S.x, nz = T.z - S.z, l = Math.sqrt(nx * nx + nz * nz); all.push([nx / l, nz / l, l / 2]); }
  // cut a big square by every border: only those that touch what is left matter
  let poly = [[-900, -900], [900, -900], [900, 900], [-900, 900]]; all.sort((p, q) => p[2] - q[2]); const used = [];
  for (const p of all) {
    const out = []; let cut = false;
    for (let k = 0; k < poly.length; k++) { const u = poly[k], v = poly[(k + 1) % poly.length], du = p[2] - u[0] * p[0] - u[1] * p[1], dv = p[2] - v[0] * p[0] - v[1] * p[1]; if (du >= 0) out.push(u); else cut = true; if ((du >= 0) !== (dv >= 0)) { const t = du / (du - dv); out.push([u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]); } }
    if (cut) { poly = out; used.push(p[0], p[1], p[2] - S.gap); }
  }
  let R = 0; for (const q of poly) R = Math.max(R, Math.hypot(q[0], q[1]));
  S.R = R; S.coasts = []; S.full = -1;
  for (const P of POLYS) { if (S.x < P.x0 - R || S.x > P.x1 + R || S.z < P.z0 - R || S.z > P.z1 + R) continue; const d = inside(P, S.x, S.z); if (d > R) { S.full = P.li; break; } if (d > -R) S.coasts.push(P); }
  S.planes = used; return S;
}
const _l = { d: -999, li: -1, shard: 0 };
/** Exact: metres inside the nearest shard's shore, which land, which shard. */
function landRaw(x, z, out) {
  out.d = -999; out.li = -1; out.shard = 0;
  const gi = Math.floor(x / SHARD), gj = Math.floor(z / SHARD);
  for (let j = gj - 1; j <= gj + 1; j++) for (let i = gi - 1; i <= gi + 1; i++) {
    const S = readyShard(i, j); if (S.full < 0 && !S.coasts.length) continue;
    const rx = x - S.x - S.ox, rz = z - S.z - S.oz, qx = rx * S.c - rz * S.s, qz = rx * S.s + rz * S.c, P = S.planes; let edge = 1e9;   // where this ground lay before it broke away
    for (let k = 0; k < P.length; k += 3) { const e = P[k + 2] - qx * P[k] - qz * P[k + 1]; if (e < edge) edge = e; }
    if (edge <= out.d) continue;
    if (S.full >= 0) { out.d = edge; out.li = S.full; out.shard = S.id; continue; }
    for (const C of S.coasts) { const d = Math.min(edge, inside(C, S.x + qx, S.z + qz)); if (d > out.d) { out.d = d; out.li = C.li; out.shard = S.id; } }
  }
  if (PLOTS.length) { const q = plotAt(x, z); if (q) { out.d = q.d; out.li = q.d > -60 ? LAND_IDS.indexOf(q.p.id) : -1; out.shard = 0; } }   // a plot is whole: no cracks run through it
  return out;
}
/** What lies at a spot: { id: land id or '', d: metres inside the shore (negative at sea), shard }. */
export function landAt(x, z) { landRaw(x, z, _l); return { id: _l.li < 0 ? '' : LAND_IDS[_l.li], d: _l.d, shard: _l.shard }; }

// ---- relief ------------------------------------------------------------------------------------------------------------------
const HEXR = 15;
/** Centre of the six-sided cell over (x, z). */
function hexCell(x, z, r, o) {
  const q = (Math.sqrt(3) / 3 * x - z / 3) / r, s = 2 / 3 * z / r; let a = Math.round(q), b = Math.round(s); const c = Math.round(-q - s), da = Math.abs(a - q), db = Math.abs(b - s), dc = Math.abs(c + q + s);
  if (da > db && da > dc) a = -b - c; else if (db > dc) b = -a - c;
  o.x = r * Math.sqrt(3) * (a + b / 2); o.z = r * 1.5 * b; return o;
}
const _h = { x: 0, z: 0 };
/** How far the six-sided cell with this centre was pushed up, in metres. */
function stepAt(cx, cz) { const up = smoothstep(0.54, 0.76, fbm2(cx * 0.0068 + 9, cz * 0.0068 + 3, 3, 813)); return up > 0.02 ? Math.round(up * 6 + hash2(Math.round(cx), Math.round(cz), 814) * 1.2) * 4.6 : 0; }
const RELIEF = {
  honeystone(x, z, d) {
    const n = fbm2(x * 0.0042 + 40, z * 0.0042 - 12, 4, 811), roll = 4 + 13 * n + 2.2 * fbm2(x * 0.02, z * 0.02, 2, 812);
    hexCell(x, z, HEXR, _h);                                            // stone that grew in six-sided steps where the noise is high
    return roll + stepAt(_h.x, _h.z) * smoothstep(12, 40, d);
  },
  rainmantle(x, z, d) {
    const n = fbm2(x * 0.0046 - 70, z * 0.0046 + 21, 4, 821), r = ridge2(x * 0.0062, z * 0.0062, 3, 822), pool = smoothstep(0.60, 0.70, fbm2(x * 0.017 + 5, z * 0.017, 2, 823));
    const h = 3.5 + 20 * n + 34 * smoothstep(0.55, 0.95, r) * smoothstep(20, 90, d) + 1.4 * fbm2(x * 0.05, z * 0.05, 2, 824);
    return lerp(h, -1.6, pool * smoothstep(18, 40, d) * (1 - smoothstep(0.62, 0.8, r)));
  },
  other(x, z) { return 5 + 24 * fbm2(x * 0.005, z * 0.005, 4, 831); },
};
/** The feet of the Mend's arches: two pillars of sky-stone on a shoal, one arch every MEND.step metres, leaning like stitches. */
export function stitch(i) { const z = i * MEND.step, x = MEND.x(z), w = MEND.half * (0.82 + 0.36 * hash2(i, 7, 90)), lean = (i & 1 ? 0.62 : -0.62) + (hash2(i, 3, 91) - 0.5) * 0.3; return { x, z, h: MEND.height * (0.72 + 0.5 * hash2(i, 5, 92)), ax: x - Math.cos(lean) * w, az: z - Math.sin(lean) * w, bx: x + Math.cos(lean) * w, bz: z + Math.sin(lean) * w }; }
function mendAt(x, z) {
  if (Math.abs(x - MEND.x(z)) > 110) return FLOOR;
  let h = FLOOR; const k = Math.round(z / MEND.step);
  for (let i = k - 1; i <= k + 1; i++) { const s = stitch(i); for (const [px, pz] of [[s.ax, s.az], [s.bx, s.bz]]) { const d = Math.hypot(x - px, z - pz); if (d < 34) h = Math.max(h, lerp(1.5, FLOOR, smoothstep(9, 34, d + 4 * fbm2(x * 0.1, z * 0.1, 2, 93)))); } }
  return h;
}
function shore(d, h) { return d <= 0 ? Math.max(FLOOR, -0.6 + d * 0.30) : lerp(-0.6, h, smoothstep(0, 34, d)); }
function ground(x, z, L) {
  if (L.li < 0 && L.d < -60) return mendAt(x, z);
  const d = L.d + (fbm2(x * 0.019, z * 0.019, 3, 801) - 0.5) * 26, id = LAND_IDS[L.li];
  return Math.max(mendAt(x, z), shore(d, d > 0 ? (RELIEF[id] || RELIEF.other)(x, z, d) : 0));
}
// Sample distant silhouettes without creating a full collision chunk for every coast.
export function horizonHeight(x, z) {
  if (Math.abs(x) < HOME && Math.abs(z) < HOME) return FLOOR;
  landRaw(x, z, _l);
  return lay(x, z, pads(x, z, ground(x, z, _l)));
}
function pads(x, z, h) {
  for (const p of PADS) {
    const dx = x-p.x, dz = z-p.z, limit = p.r+p.fall;
    if (Math.abs(dx) >= limit || Math.abs(dz) >= limit) continue;
    const d = Math.hypot(dx,dz);
    if (d < limit) h = lerp(h, p.h, smoothstep(limit, p.r, d));
  }
  return h;
}

// ---- chunks ------------------------------------------------------------------------------------------------------------------
const chunks = new Map(), KEEP = 150, LG = 8, LN = CHUNK / LG + 1; let stamp = 0;
const keyOf = (i, j) => i * 65536 + j;
const hasChunk = (i, j) => chunks.has(keyOf(i, j));
export function chunkReady(i, j) { return hasChunk(i, j); }
/** The square with corner (i, j) * CHUNK: { h: heights (CV x CV), land: index per LG node, min, max }. */
export function chunkAt(i, j) {
  const k = keyOf(i, j); let c = chunks.get(k); if (c) { c.used = ++stamp; return c; }
  const x0 = i * CHUNK, z0 = j * CHUNK, D = new Float32Array(LN * LN), I = new Int8Array(LN * LN), h = new Float32Array(CV * CV); let min = 1e9, max = -1e9;
  for (let b = 0; b < LN; b++) for (let a = 0; a < LN; a++) { landRaw(x0 + a * LG, z0 + b * LG, _l); D[b * LN + a] = Math.max(-70, _l.d); I[b * LN + a] = _l.li; }
  const L = { d: 0, li: -1 };
  for (let b = 0; b < CV; b++) for (let a = 0; a < CV; a++) {
    const u = a * CELL / LG, v = b * CELL / LG, p = Math.min(LN - 2, u | 0), q = Math.min(LN - 2, v | 0), s = u - p, t = v - q, o = q * LN + p, x = x0 + a * CELL, z = z0 + b * CELL;
    L.d = lerp(lerp(D[o], D[o + 1], s), lerp(D[o + LN], D[o + LN + 1], s), t); L.li = I[(q + Math.round(t)) * LN + p + Math.round(s)];
    if (L.li < 0) L.li = Math.max(I[o], I[o + 1], I[o + LN], I[o + LN + 1]);
    let y = lay(x, z, pads(x, z, ground(x, z, L))); if (Math.abs(x) < HOME && Math.abs(z) < HOME) y = FLOOR;                  // the first island owns its square
    h[b * CV + a] = y; if (y < min) min = y; if (y > max) max = y;
  }
  c = { i, j, h, land: I, min, max, used: ++stamp }; chunks.set(k, c);
  if (chunks.size > KEEP) { let old = null; for (const q of chunks.values()) if (!old || q.used < old.used) old = q; chunks.delete(keyOf(old.i, old.j)); }
  return c;
}
export const chunkCount = () => chunks.size;
let last = null, lastI = NaN, lastJ = NaN;
export function farHeight(x, z) {
  const i = Math.floor(x / CHUNK), j = Math.floor(z / CHUNK);
  if (i !== lastI || j !== lastJ) { last = chunkAt(i, j); lastI = i; lastJ = j; }
  const fx = (x - i * CHUNK) / CELL, fz = (z - j * CHUNK) / CELL, a = Math.min(CN - 1, fx | 0), b = Math.min(CN - 1, fz | 0), u = fx - a, v = fz - b, h = last.h, o = b * CV + a;
  const B = h[o + 1], C = h[o + CV]; if (u + v <= 1) return h[o] + (B - h[o]) * u + (C - h[o]) * v;
  const E = h[o + CV + 1]; return E + (C - E) * (1 - u) + (B - E) * (1 - v);
}
/** Land id at a spot, from the loaded square ('' at sea). */
export function landId(x, z) {
  if (Math.abs(x) < HOME && Math.abs(z) < HOME) return 'lumenreach';
  const c = chunkAt(Math.floor(x / CHUNK), Math.floor(z / CHUNK)), li = c.land[Math.round((z - c.j * CHUNK) / LG) * LN + Math.round((x - c.i * CHUNK) / LG)]; return li < 0 ? '' : LAND_IDS[li];
}
export const isOpen = (x, z, pad = 0) => OPEN.some((b) => x > b.x0 + pad && x < b.x1 - pad && z > b.z0 + pad && z < b.z1 - pad);
/** Metres to the fog's edge, negative inside the fog. */
export function openDist(x, z) { let m = -1e9; for (const b of OPEN) m = Math.max(m, Math.min(x - b.x0, b.x1 - x, z - b.z0, b.z1 - z)); return m; }
// Discard paths on other continents before walking their segments for each grass sample.
const paths = PATHS.map(points => {
  const xs = points.map(p => p[0]), zs = points.map(p => p[1]);
  return {points,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};
});
/** Metres to the nearest trodden path of the lands. */
export function pathDist(x, z) {
  let m = 99;
  for (const road of paths) {
    if (x < road.x0-m || x > road.x1+m || z < road.z0-m || z > road.z1+m) continue;
    const p = road.points;
    for (let i=1;i<p.length;i++) {
      const [ax,az] = p[i-1], [bx,bz] = p[i], ex = bx-ax, ez = bz-az;
      const t = clamp(((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez),0,1);
      m = Math.min(m, Math.hypot(x-ax-ex*t,z-az-ez*t));
    }
  }
  return m;
}
/** Which of the first island's six regions a land borrows for footsteps, weather, haze and water. */
const LIKE = {
  honeystone: 'badlands', rainmantle: 'marsh', windlea: 'meadow', cloverholm: 'highlands',
  farsteps: 'marsh', rustwater: 'badlands', northhem: 'peak', southhem: 'crown', '': 'meadow',
};
// meadow, highlands, marsh, badlands, peak, crown
const MIX = {
  honeystone: [0.55, 0, 0, 0.45, 0, 0], rainmantle: [0.15, 0.25, 0.6, 0, 0, 0],
  windlea: [0.85, 0.15, 0, 0, 0, 0], cloverholm: [0.22, 0.78, 0, 0, 0, 0],
  farsteps: [0.25, 0, 0.75, 0, 0, 0], rustwater: [0.1, 0.1, 0, 0.8, 0, 0],
  northhem: [0, 0, 0, 0, 0.73, 0.27], southhem: [0, 0, 0, 0.3, 0, 0.7],
  '': [0.8, 0.2, 0, 0, 0, 0],
};
export const far = {
  heightAt: farHeight, open: isOpen,
  biomeAt: (x, z) => LIKE[landId(x, z)] || 'meadow',
  weights(x, z, out) { const m = MIX[landId(x, z)] || MIX['']; for (let i = 0; i < 6; i++) out[i] = m[i]; return out; },
  /** The nearest spot that is still clear sea or land. */
  keep(x, z, o) { if (isOpen(x, z, 3) || (Math.abs(x) < HOME && Math.abs(z) < HOME)) { o.x = x; o.z = z; return o; } let best = 1e18; for (const b of OPEN) { const u = clamp(x, b.x0 + 3.01, b.x1 - 3.01), v = clamp(z, b.z0 + 3.01, b.z1 - 3.01), d = (u - x) ** 2 + (v - z) ** 2; if (d < best) { best = d; o.x = u; o.z = v; } } return o; },
};
TERRAIN.far = far;

/** The stone columns that stand along the steps of Honeystone in one chunk: [{ x, y (foot), z, r (across), h }]. */
export function hexSteps(i, j) {
  const out = [], x0 = i * CHUNK, z0 = j * CHUNK, w = HEXR * Math.sqrt(3), t = HEXR * 1.5;
  for (let b = Math.floor(z0 / t); b * t < z0 + CHUNK; b++) for (let a = Math.floor(x0 / w - b / 2) - 1; w * (a + b / 2) < x0 + CHUNK; a++) {
    const cx = w * (a + b / 2), cz = t * b; if (cx < x0 || cz < z0) continue; const s = stepAt(cx, cz); if (s < 4) continue;
    for (let k = 0; k < 6; k++) { const e = k * Math.PI / 3, ux = Math.cos(e), uz = Math.sin(e), fall = s - stepAt(cx + ux * w, cz + uz * w); if (fall < 4) continue;
      for (let q = 0; q < 5; q++) { const n = hash2(Math.round(cx * 4) + k * 7 + q, Math.round(cz * 4) - k * 3, 815), side = (q - 2) * HEXR / 5, off = w / 2 + 0.4 + n * 1.3, x = cx + ux * off - uz * side, z = cz + uz * off + ux * side, top = farHeight(cx + ux * (off - 4) - uz * side, cz + uz * (off - 4) + ux * side) - 0.35 + 0.5 * n + (n > 0.88 ? 1.6 : 0), foot = farHeight(cx + ux * (off + 3.5) - uz * side, cz + uz * (off + 3.5) + ux * side) - 1; if (foot < 0 || top - foot < 2.5) continue; out.push({ x, y: foot, z, r: 2.5 + n * 0.9, h: top - foot }); } }
  }
  return out;
}
