// =============================================================================
// World — home/plot.js
// Lamplea as plain data: shaped heights, water, paint, wild growth, houses and objects, with validation, undo and packing.
// Authoritative and pure: no three.js, no DOM, no G, no random numbers. A server can replay the same operations (HOME.md section 9).
// Every change goes through apply(op); water levels, pond beds and falls are always derived, never stored.
// =============================================================================
import { ITEMS_HOME, HOUSE, LIMITS, itemByType } from './catalog.js';
import { itemRule, houseRule } from './rules.js';

export const VERSION = 1, STEP = 0.25, DIG = 3.5, RAISE = 12;
export const W = 60, D = 72, VX = W + 1, VZ = D + 1, NV = VX * VZ, NC = W * D, UNTOUCHED = 255;
export const WATER = 0x80, PAINT = 0x0f;
export const PAINTS = ['none', 'earth', 'pebbles', 'flagstone', 'planks', 'tilled soil'];
export const LIMIT = { waterCells: 1200, levels: 12, falls: 24, undo: 40, bytes: 32000 };
export const OWN = 10000, SIZES = [2, 8];         // item types from OWN up are the player's own designs; size x 4 of a placed thing, 4 = normal (CREATOR.md 3.3)
export const SURFACE_DROP = 0.10;                 // the surface lies this far under its bank
const GATE = { x: 42, z: 0, r: 3 };               // lot coordinates of the gate: the way in stays as it is
const GATE_HOUSE = 5, WILD_MAX = 128;

export const WHY = {
  edge: 'The edge of the lot stays as it is.', house: 'The house stands here.', raised: 'Walls or floors you built stand here. Take them down first.', gate: 'The way in stays clear.',
  deep: 'The ground is not lampsoft any deeper.', high: 'The ground will not hold any higher.', water: 'Water runs here.',
  steep: 'Too steep. Start further back.', short: 'Draw a longer line.', rises: 'The ground rises too far for water here.',
  cells: 'Lamplea holds no more water than this.', levels: 'Too many water levels. Join some of them first.', falls: 'That is as many waterfalls as the brooks can feed.',
  none: 'Nothing to change here.', off: 'That lies outside Lamplea.', houses: 'Lamplea has room for four houses.', overlap: 'Another house is in the way.', uneven: 'The ground is too uneven. Shelve it first.', wetHouse: 'A house cannot stand in water.',
  items: 'Lamplea holds no more things than this.', wetItem: 'That would float away.', unknown: 'Unknown pattern.', door: 'That would block the door.', inWall: 'A wall is in the way.', needWall: 'This hangs on a plain stretch of house wall.', solid: 'Something already stands here.', large: 'Sixty large things is all this ground can carry.', lights: 'Twenty-four dwamps are lit. Put one away first.', closed: 'This lot can only be visited.',
};

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), fin = Number.isFinite;
const hash = (a, b) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// ---------- packing: PackBits + base64 ----------
export function pack(a) {
  const o = [], n = a.length; let i = 0;
  while (i < n) {
    let r = 1; while (i + r < n && r < 128 && a[i + r] === a[i]) r++;
    if (r > 2) { o.push(257 - r, a[i]); i += r; continue; }
    const s = i; i += r; while (i < n && i - s < 128 && !(i + 2 < n && a[i] === a[i + 1] && a[i] === a[i + 2])) i++;
    const e = Math.min(i, s + 128); o.push(e - s - 1); for (let k = s; k < e; k++) o.push(a[k]); i = e;
  }
  let t = ''; for (let k = 0; k < o.length; k++) t += String.fromCharCode(o[k]); return btoa(t);
}
/** Exactly n bytes, or null when the text is damaged. */
export function unpack(text, n) {
  if (typeof text !== 'string' || text.length > LIMIT.bytes) return null; let t; try { t = atob(text); } catch (err) { return null; }
  const a = new Uint8Array(n); let p = 0;
  for (let i = 0; i < t.length;) { const c = t.charCodeAt(i++); if (c < 128) { if (i + c + 1 > t.length || p + c + 1 > n) return null; for (let k = 0; k <= c; k++) a[p++] = t.charCodeAt(i++); } else if (c > 128) { const r = 257 - c; if (i >= t.length || p + r > n) return null; a.fill(t.charCodeAt(i++), p, p + r); p += r; } else return null; }
  return p === n ? a : null;
}

// ---------- houses ----------
/** Half extents in metres of the footprint along x and z, quarter turns applied. */
export const houseHalf = (h) => (h.q % 2 ? { hx: h.d, hz: h.w } : { hx: h.w, hz: h.d });
const perimeter = (h) => 2 * (h.w + h.d);
function cleanHouse(r) {
  if (!r || typeof r !== 'object') return null; const I = (v, a, b, d) => (fin(+v) ? clamp(Math.round(+v), a, b) : d);
  const h = { i: I(r.i, 1, 99, 1), x: I(r.x, 0, W, -1), z: I(r.z, 0, D, -1), y: fin(+r.y) ? clamp(Math.round(+r.y * 4) / 4, 0, 60) : 0, q: I(r.q, 0, 3, 0), w: I(r.w, HOUSE.w[0], HOUSE.w[1], 3), d: I(r.d, HOUSE.d[0], HOUSE.d[1], 2), s: I(r.s, HOUSE.storeys[0], HOUSE.storeys[1], 1),
    wall: I(r.wall, 0, HOUSE.walls - 1, 0), roof: I(r.roof, 0, HOUSE.roofs - 1, 0), ridge: I(r.ridge, 0, 1, 0), floor: I(r.floor, 0, HOUSE.floors - 1, 0), paper: I(r.paper, 0, HOUSE.papers - 1, 0), bays: '', add: I(r.add, 0, 0xffff, 0) };
  const n = perimeter(h), src = typeof r.bays === 'string' ? r.bays : ''; let b = ''; for (let k = 0; k < n; k++) b += HOUSE.bays.includes(src[k]) && src[k] ? src[k] : 'w';
  if (![...b].some((c) => HOUSE.doors.includes(c))) { const k = (h.w - 1) >> 1; b = b.slice(0, k) + HOUSE.doors[HOUSE.doors.length - 1] + b.slice(k + 1); }   // always a way out
  h.bays = b; return h;
}
const housesOverlap = (a, b) => { const p = houseHalf(a), q = houseHalf(b); return Math.abs(a.x - b.x) < p.hx + q.hx + 1 && Math.abs(a.z - b.z) < p.hz + q.hz + 1; };
const houseFits = (h) => { const e = houseHalf(h); return h.x - e.hx >= 2 && h.x + e.hx <= W - 2 && h.z - e.hz >= 2 && h.z + e.hz <= D - 2; };

export const emptySlice = () => ({ v: VERSION, rev: 0, h: '', c: '', wild: '', houses: [], items: [], known: {}, free: 0, met: 0 });

// =============================================================================
/** natural(x, z) in lot metres (0..60, 0..72) gives the untouched ground. itemOf(type) answers for the player's own designs (type >= OWN): { r, wet, fixed } or null = a small crate. */
export function createPlot(natural, { itemOf = null, wild: grow = true, keep = null, elevated = false } = {}) {   // keep(i, j, edge) -> 0 free, 1 edge, 3 kept: the start area (BUILD.md) decides its own edges and fixed ground; it replaces the gate
  const CRATE = { r: 0.4, wet: false }, entryOf = (n) => (Number.isInteger(n) && n >= OWN ? (itemOf && itemOf(n)) || CRATE : itemByType(n));
  const base = new Float64Array(NV), lo = new Uint8Array(NV), hi = new Uint8Array(NV);
  // One byte per vertex on disk and on the wire. Distant high terrain
  // stores a quarter-metre offset from a deterministic local datum. Equal
  // world coordinates use the same datum across adjacent plot boundaries.
  const datum = new Int16Array(NV);
  for (let j = 0; j < VZ; j++) for (let i = 0; i < VX; i++) {
    const k = j * VX + i, h = natural(i,j);
    base[k] = h;
    if (elevated && h + RAISE > 63.5) datum[k] = Math.floor(h * 4) - 64;
    lo[k] = clamp(Math.ceil((h-DIG)*4-1e-6)-datum[k],0,254);
    hi[k] = clamp(Math.floor((h+RAISE)*4+1e-6)-datum[k],0,254);
  }

  // stored
  const mod = new Uint8Array(NV).fill(UNTOUCHED), cell = new Uint8Array(NC), wildBits = new Uint8Array(WILD_MAX / 8);
  let houses = [], items = [], known = {}, free = 0, met = 0, rev = 0, readOnly = false;
  // derived
  const H = new Float64Array(NV), E = new Float64Array(NV), wet = new Uint8Array(NC), Q = new Int16Array(NC), lock = new Uint8Array(NV), group = new Int32Array(NC);
  let water = { cells: 0, levels: [], edges: [], falls: [] };
  const wild = grow ? makeWild(base) : [];

  const vert = (i, j) => j * VX + i;
  function tri(A, x, z) {
    let i = x | 0, j = z | 0; if (i >= W) i = W - 1; if (j >= D) j = D - 1; if (i < 0) i = 0; if (j < 0) j = 0; const u = x - i, v = z - j, k = j * VX + i, a = A[k], b = A[k + 1], c = A[k + VX], d = A[k + VX + 1];
    return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
  }
  const cellAt = (x, z) => (x < 0 || z < 0 || x >= W || z >= D ? -1 : (z | 0) * W + (x | 0));
  const surfaceOf = (c) => Q[c] / 2 - SURFACE_DROP;

  // ---------- derive ----------
  function relock() {
    for (let j = 0; j < VZ; j++) for (let i = 0; i < VX; i++) { const e = i === 0 || j === 0 || i === W || j === D; lock[vert(i, j)] = keep ? keep(i, j, e) : e ? 1 : Math.hypot(i - GATE.x, j - GATE.z) <= GATE.r ? 3 : 0; }
    for (const h of houses) { const e = houseHalf(h); for (let j = Math.max(0, h.z - e.hz - 1); j <= Math.min(D, h.z + e.hz + 1); j++) for (let i = Math.max(0, h.x - e.hx - 1); i <= Math.min(W, h.x + e.hx + 1); i++) lock[vert(i, j)] ||= 2; }
  }
  const heights = () => { for (let k = 0; k < NV; k++) H[k] = mod[k] === UNTOUCHED ? base[k] : (mod[k] + datum[k]) * STEP; };
  function solve() {
    heights(); relock(); E.set(H); wet.fill(0); let n = 0;
    const isW = (i, j) => i >= 0 && j >= 0 && i < W && j < D && (cell[j * W + i] & WATER) !== 0;
    for (let j = 1; j < D - 1; j++) for (let i = 1; i < W - 1; i++) {
      if (!isW(i, j)) continue; let ok = false;
      for (let b = -1; b <= 0 && !ok; b++) for (let a = -1; a <= 0 && !ok; a++) ok = isW(i + a, j + b) && isW(i + a + 1, j + b) && isW(i + a, j + b + 1) && isW(i + a + 1, j + b + 1);
      if (!ok) continue; const c = j * W + i, k = vert(i, j); wet[c] = 1; n++; Q[c] = Math.floor(Math.min(H[k], H[k + 1], H[k + VX], H[k + VX + 1]) * 2 + 1e-6);
    }
    water = { cells: n, levels: [], edges: [], falls: [] }; if (!n) return;
    // small patches run down to the lowest water beside them, so a bank makes one clean fall
    const N4 = [1, -1, W, -W], stack = [];
    for (let pass = 0; pass < 8; pass++) {
      group.fill(0); let g = 0, moved = false; const list = [];
      for (let c = 0; c < NC; c++) { if (!wet[c] || group[c]) continue; g++; const cells = [c]; group[c] = g; stack.push(c); while (stack.length) { const p = stack.pop(); for (const s of N4) { const q = p + s; if (wet[q] && !group[q] && Q[q] === Q[c]) { group[q] = g; cells.push(q); stack.push(q); } } } if (cells.length < 4) list.push(cells); }
      for (const cells of list) { let low = Q[cells[0]]; for (const p of cells) for (const s of N4) if (wet[p + s] && Q[p + s] < low) low = Q[p + s]; if (low < Q[cells[0]]) { for (const p of cells) Q[p] = low; moved = true; } }
      if (!moved) break;
    }
    // beds and lips
    const carved = new Uint8Array(NV);
    for (let j = 1; j < D; j++) for (let i = 1; i < W; i++) {
      const c = j * W + i, a = c - W - 1, b = c - W, d = c - 1; if (!wet[a] || !wet[b] || !wet[c] || !wet[d]) continue; const k = vert(i, j), top = Math.max(Q[a], Q[b], Q[c], Q[d]), low = Math.min(Q[a], Q[b], Q[c], Q[d]);
      if (top === low) { carved[k] = 1; E[k] = Math.min(H[k], top / 2 - 0.6); } else E[k] = Math.min(H[k], top / 2 - 0.25);
    }
    for (let j = 1; j < D; j++) for (let i = 1; i < W; i++) { const k = vert(i, j); if (carved[k] && carved[k - 1] && carved[k + 1] && carved[k - VX] && carved[k + VX]) E[k] = Math.min(E[k], Q[j * W + i] / 2 - 1.0); }
    for (let k = 0; k < NV; k++) if (E[k] < H[k]) E[k] = Math.max(E[k], Math.min(H[k], base[k] - DIG));
    // where water steps down
    const lv = new Set(); for (let c = 0; c < NC; c++) if (wet[c]) lv.add(Q[c]); water.levels = [...lv].sort((a, b) => a - b);
    for (let j = 1; j < D - 1; j++) for (let i = 1; i < W - 1; i++) { const c = j * W + i; if (!wet[c]) continue;
      if (wet[c + 1] && Q[c + 1] !== Q[c]) { const s = Q[c] > Q[c + 1] ? 1 : -1; water.edges.push({ a: vert(i + 1, j), b: vert(i + 1, j + 1), nx: s, nz: 0, top: Math.max(Q[c], Q[c + 1]), low: Math.min(Q[c], Q[c + 1]) }); }
      if (wet[c + W] && Q[c + W] !== Q[c]) { const s = Q[c] > Q[c + W] ? 1 : -1; water.edges.push({ a: vert(i, j + 1), b: vert(i + 1, j + 1), nx: 0, nz: s, top: Math.max(Q[c], Q[c + W]), low: Math.min(Q[c], Q[c + W]) }); } }
    const big = water.edges.filter((e) => e.top - e.low >= 2), at = new Map(); for (const e of big) for (const v of [e.a, e.b]) { if (!at.has(v)) at.set(v, []); at.get(v).push(e); }
    const used = new Set(), next = (v, e) => { const l = at.get(v).filter((o) => !used.has(o) && o.top === e.top && o.nx * e.nx + o.nz * e.nz >= 0); return l[0] || null; };
    for (const first of big) { if (used.has(first)) continue; used.add(first); const run = [first], pts = [first.a, first.b];
      for (let e = first, o; (o = next(pts[pts.length - 1], e)); e = o) { used.add(o); run.push(o); pts.push(o.a === pts[pts.length - 1] ? o.b : o.a); }
      for (let e = first, o; (o = next(pts[0], e)); e = o) { used.add(o); run.unshift(o); pts.unshift(o.a === pts[0] ? o.b : o.a); }
      let low = 1e9; for (const e of run) low = Math.min(low, e.low); water.falls.push({ pts, edges: run, top: first.top / 2 - SURFACE_DROP, low: low / 2 - SURFACE_DROP }); }
  }

  // ---------- the tools ----------
  let why = null, lost = 0;
  /** Set one vertex to height h (metres). */
  function put(k, h) {
    if (lock[k]) { why ||= lock[k] === 1 ? 'edge' : lock[k] === 2 ? 'house' : 'gate'; return false; }
    let v = Math.round(h * 4) - datum[k]; if (v < lo[k]) { why ||= 'deep'; v = lo[k]; } else if (v > hi[k]) { why ||= 'high'; v = hi[k]; }
    if (v === mod[k]) return false; mod[k] = v; H[k] = (v + datum[k]) * STEP; return true;
  }
  function verts(x, z, r, fn) { for (let j = Math.max(0, Math.ceil(z - r)); j <= Math.min(D, Math.floor(z + r)); j++) for (let i = Math.max(0, Math.ceil(x - r)); i <= Math.min(W, Math.floor(x + r)); i++) { const d = Math.hypot(i - x, j - z); if (d <= r) fn(vert(i, j), d, i, j); } }
  function cells(x, z, r, fn) { for (let j = Math.max(0, Math.floor(z - r)); j <= Math.min(D - 1, Math.floor(z + r)); j++) for (let i = Math.max(0, Math.floor(x - r)); i <= Math.min(W - 1, Math.floor(x + r)); i++) if (Math.hypot(i + 0.5 - x, j + 0.5 - z) <= r) fn(j * W + i, i, j); }
  /** May this cell hold water? */
  function canWet(i, j) { if (i < 1 || j < 1 || i > W - 2 || j > D - 2) { why ||= 'edge'; return false; } const k = vert(i, j); for (const v of [k, k + 1, k + VX, k + VX + 1]) if (lock[v] > 1) { why ||= lock[v] === 2 ? 'house' : 'gate'; return false; } return true; }
  const deepOk = (k, h) => h - 0.6 >= base[k] - DIG;
  const R = (v) => clamp(+v || 0, 0.5, 12);
  function along(pts, w, fn) {     // nearest sample of a line for every vertex around it
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
    for (let j = Math.max(0, Math.ceil(z0 - w)); j <= Math.min(D, Math.floor(z1 + w)); j++) for (let i = Math.max(0, Math.ceil(x0 - w)); i <= Math.min(W, Math.floor(x1 + w)); i++) { let b = 1e9, n = 0; for (let s = 0; s < pts.length; s++) { const q = (pts[s][0] - i) ** 2 + (pts[s][1] - j) ** 2; if (q < b) { b = q; n = s; } } if (b <= w * w) fn(i, j, n, Math.sqrt(b)); }
  }
  const resample = (pts) => { const o = [pts[0].slice()]; for (let s = 1; s < pts.length; s++) { const [ax, az] = pts[s - 1], [bx, bz] = pts[s], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5)); for (let t = 1; t <= n; t++) o.push([ax + (bx - ax) * t / n, az + (bz - az) * t / n]); } return o; };
  const cleanPts = (p) => (Array.isArray(p) ? p.slice(0, 200).filter((q) => Array.isArray(q) && fin(q[0]) && fin(q[1])).map((q) => [clamp(q[0], 0, W), clamp(q[1], 0, D)]) : []);

  const OPS = {
    /** s = 1 or -1, n = tick number inside the stroke: far vertices move on some ticks only, so the brush has a soft rim. */
    lift(o) { const r = R(o.r), x = Math.round(o.x), z = Math.round(o.z), n = o.n | 0, s = o.s < 0 ? -1 : 1; verts(x, z, r + 0.99, (k, d) => { const f = clamp((r + 1 - d) / (1 + r * 0.55), 0, 1); if (Math.floor((n + 1) * f + 0.5) > Math.floor(n * f + 0.5)) put(k, (s > 0 ? Math.floor(H[k] * 4 + 1e-6) : Math.ceil(H[k] * 4 - 1e-6)) / 4 + s * STEP); }); },
    shelf(o) { if (!fin(o.h)) return; verts(o.x, o.z, R(o.r) + 0.25, (k) => put(k, o.h)); },
    ease(o) { const src = H.slice(); verts(o.x, o.z, R(o.r) + 0.25, (k, d, i, j) => { if (lock[k]) { put(k, H[k]); return; } let m = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) m += src[vert(clamp(i + a, 0, W), clamp(j + b, 0, D))]; const t = (src[k] + m / 9) / 2; if (Math.abs(t - src[k]) > 0.13) put(k, t); }); },
    slope(o) {
      const [a, b] = cleanPts([o.a, o.b]); if (!a || !b) return 'short'; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 2) return 'short'; const ha = tri(H, a[0], a[1]), hb = tri(H, b[0], b[1]); if (Math.abs(hb - ha) / L > 0.7) return 'steep';
      const w = clamp(+o.w || 3, 2, 4) / 2 + 0.3, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
      for (let j = 0; j <= D; j++) for (let i = 0; i <= W; i++) { const px = i - a[0], pz = j - a[1], t = px * ux + pz * uz; if (t < -0.3 || t > L + 0.3 || Math.abs(px * uz - pz * ux) > w) continue; put(vert(i, j), ha + (hb - ha) * clamp(t / L, 0, 1)); }
    },
    trail(o) { const p = clamp(o.p | 0, 0, PAINTS.length - 1); cells(o.x, o.z, clamp(+o.r || 1, 1, 10) * 0.5 + 0.21, (c, i, j) => { if (i < 1 || j < 1 || i > W - 2 || j > D - 2) { why ||= 'edge'; return; } if (cell[c] & WATER) { why ||= 'water'; return; } const k = vert(i, j); if (lock[k] === 2 && lock[k + VX + 1] === 2 && inHouse(i + 0.5, j + 0.5)) { why ||= 'house'; return; } cell[c] = (cell[c] & ~PAINT) | p; }); },
    /** h = level of the whole pond, fixed by the first press of a stroke; missing: the lowest ground under the brush. */
    pool(o) {
      const list = []; cells(o.x, o.z, R(o.r), (c, i, j) => { if (canWet(i, j)) list.push([c, vert(i, j)]); }); let h = +o.h; if (!fin(h)) { h = 1e9; for (const [, k] of list) h = Math.min(h, H[k], H[k + 1], H[k + VX], H[k + VX + 1]); } h = Math.floor(h * 2 + 1e-6) / 2;
      for (const [c, k] of list) { const v = [k, k + 1, k + VX, k + VX + 1]; if (v.some((q) => !deepOk(q, h) || h * 4 > hi[q] + datum[q] || lock[q])) { why ||= 'rises'; continue; } for (const q of v) put(q, h); cell[c] = WATER; }
    },
    brook(o) {
      let p = cleanPts(o.pts); if (p.length < 2) return 'short'; p = resample(p); if (p.length < 6) return 'short'; if (tri(H, ...p[p.length - 1]) > tri(H, ...p[0]) + 1e-6) p.reverse();
      const w = clamp(Math.round(+o.w || 2), 2, 4) / 2, L = []; let cur = 1e9; for (const q of p) { cur = Math.min(cur, Math.floor(tri(H, q[0], q[1]) * 2 + 1e-6) / 2); if (cur - 0.6 < tri(base, q[0], q[1]) - DIG) { why ||= 'rises'; break; } L.push(cur); } p.length = L.length; if (L.length < 6) return why || 'short';
      for (let s = 0; s + 2 < L.length; s++) if (L[s] - L[s + 2] >= 1) { let e = s + 2; while (e + 1 < L.length && L[e] - L[e + 1] >= 0.5) e++; for (let t = s + 1; t < e; t++) L[t] = L[e]; s = e; }     // one clean step instead of a staircase
      const near = (k, i, j) => { for (const [a, b] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) { const x = i + a, z = j + b; if (x >= 0 && z >= 0 && x < W && z < D && cell[z * W + x] & WATER) return true; } return false; }, wasWet = new Uint8Array(NV);
      along(p, w + 1, (i, j) => { const k = vert(i, j); if (near(k, i, j)) wasWet[k] = 1; });
      along(p, w + 1, (i, j, n) => { const k = vert(i, j); if (wasWet[k] && H[k] < L[n]) return; put(k, L[n]); });
      for (let s = 0; s < p.length; s++) cells(p[s][0], p[s][1], w + 0.05, (c, i, j) => { if (canWet(i, j)) cell[c] = WATER; });
    },
    /** A whole waterfall in one press: raised ground with a pond on top, a clean drop of n metres and a pond at its foot. x, z = the middle of the lip,
     *  q = quarter turns of the way the water falls (0 = towards +z). All or nothing. */
    fall(o) {
      const n = clamp(Math.round((+o.n || 3) * 2) / 2, 1, 6), q = ((o.q | 0) % 4 + 4) % 4, x = clamp(Math.round(o.x), 12, W - 12), z = clamp(Math.round(o.z), 12, D - 12), [fx, fz] = [[0, 1], [1, 0], [0, -1], [-1, 0]][q];
      const at = (u, v) => vert(x + fx * u + fz * v, z + fz * u - fx * v); let low = 1e9; for (let u = 1; u <= 6; u++) for (let v = -3; v <= 3; v++) low = Math.min(low, H[at(u, v)]); low = Math.floor(low * 2 + 1e-6) / 2; const top = low + n;
      for (let u = -10; u <= 6; u++) for (let v = -8; v <= 8; v++) {
        const k = at(u, v); if (u >= 1) { if (Math.abs(v) <= 3) put(k, low); continue; }
        const d = Math.hypot(Math.max(0, -u - 6), Math.max(0, Math.abs(v) - 4)), f = 1 - d / 4; if (f <= 0) continue; const h = d ? low + n * f * f * (3 - 2 * f) : top; if (d && h <= H[k]) continue; put(k, h);
      }
      const wetAt = (u, v) => { const a = at(u, v), b = at(u + 1, v + 1), i = Math.min(a % VX, b % VX), j = Math.min((a / VX) | 0, (b / VX) | 0); if (canWet(i, j)) cell[j * W + i] = WATER; };
      for (let u = -5; u < 0; u++) for (let v = -2; v < 2; v++) wetAt(u, v); for (let u = 0; u < 6; u++) for (let v = -3; v < 3; v++) wetAt(u, v);
      return why;
    },
    /** Back to natural ground; `all` also takes away the things that stand here. */
    natural(o) {
      const r = R(o.r); verts(o.x, o.z, r + 0.25, (k) => { if (lock[k] === 2) { why ||= 'house'; return; } if (mod[k] !== UNTOUCHED) { mod[k] = UNTOUCHED; H[k] = base[k]; } }); cells(o.x, o.z, r + 0.25, (c) => { cell[c] = 0; });
      wild.forEach((q, n) => { if (Math.hypot(q.x - o.x, q.z - o.z) <= r + 0.25) wildBits[n >> 3] &= ~(1 << (n & 7)); }); if (o.all) { const x4 = o.x * 4, z4 = o.z * 4; items = items.filter((q) => Math.hypot(q[1] - x4, q[2] - z4) > r * 4); }
    },
    tidy(o) { const r = R(o.r); wild.forEach((q, n) => { if (Math.hypot(q.x - o.x, q.z - o.z) <= r + 0.3) wildBits[n >> 3] |= 1 << (n & 7); }); },
    reset() { mod.fill(UNTOUCHED); cell.fill(0); wildBits.fill(0); houses = []; items = []; },
    /** a: 'put' (v = record), 'set' (i, v = changed fields), 'del' (i). x, z are whole lot metres, q quarter turns. */
    house(o) {
      const old = houses.find((h) => h.i === o.i); if (o.a === 'del') { if (!old) return 'none'; houses = houses.filter((h) => h !== old); items = items.map((q) => (q[5] === old.i ? [...q.slice(0, 5), 0, ...q.slice(6)] : q)); return; }
      if (o.a === 'set' && !old) return 'none'; if (o.a !== 'set' && houses.length >= HOUSE.max) return 'houses'; const h = cleanHouse(o.a === 'set' ? { ...old, ...o.v } : o.v); if (!h) return 'unknown';
      if (o.a === 'set') h.i = old.i; else { h.i = 1; while (houses.some((q) => q.i === h.i)) h.i++; } const moved = !old || ['x', 'z', 'q', 'w', 'd'].some((k) => h[k] !== old[k]); h.y = old && !moved ? old.y : 0; const rest = houses.filter((q) => q !== old);
      if (moved) {
        if (!houseFits(h)) return 'edge'; const e = houseHalf(h); if (!keep && Math.abs(h.x - GATE.x) < e.hx + GATE_HOUSE && h.z - e.hz < GATE_HOUSE) return 'gate'; if (rest.some((q) => housesOverlap(h, q))) return 'overlap'; houses = rest; relock(); const v = [];
        for (let j = h.z - e.hz - 1; j <= h.z + e.hz + 1; j++) for (let i = h.x - e.hx - 1; i <= h.x + e.hx + 1; i++) { v.push(vert(i, j)); if (i < h.x + e.hx + 1 && j < h.z + e.hz + 1 && cell[j * W + i] & WATER) return 'wetHouse'; }
        const s = v.map((k) => H[k]).sort((a, b) => a - b), y = Math.round(s[s.length >> 1] * 4) / 4 + (old ? 0 : STEP); if (v.some((k) => Math.abs(H[k] - y) > 1.5 + STEP)) return 'uneven'; why = null; for (const k of v) put(k, y); if (why) return why; h.y = y;
        if (old) items = items.map((q) => (q[5] === h.i ? carry(q, old, h) : q));
      }
      houses = [...rest, h].sort((a, b) => a.i - b.i);
    },
    /** a: 'put' (v = [type, x4, z4, rot, tint, house]), 'set' (n = index, v = whole record), 'del' (n). */
    item(o) {
      if (o.a === 'del') { if (!items[o.n]) return 'none'; items = items.filter((_, n) => n !== o.n); return; } const q = cleanItem(o.v); if (!q) return 'unknown'; const c = cellAt(q[1] / 4, q[2] / 4); if (o.a !== 'set' && items.length >= LIMITS.items) return 'items'; if (o.a === 'set' && !items[o.n]) return 'none'; const no = fits(q, o.a === 'set' ? o.n : -1); if (no) return no;
      if (o.a === 'set') { items = items.map((p, n) => (n === o.n ? q : p)); } else items = [...items, q];
    },
    /** Many things in one go: set = [[n, record]…], del = [n…] (numbers as before the op), put = [record…]. All or nothing. */
    items(o) {
      const set = Array.isArray(o.set) ? o.set : [], del = new Set(Array.isArray(o.del) ? o.del : []), put = Array.isArray(o.put) ? o.put : [], next = items.slice(); if (set.length + del.size + put.length > 1000) return 'items';
      const good = (v, skip = -1) => { const q = cleanItem(v); if (!q) return 'unknown'; return fits(q, skip, del) || q; };
      for (const p of set) { if (!Array.isArray(p) || !items[p[0]]) return 'none'; const q = good(p[1], p[0]); if (typeof q === 'string') return q; next[p[0]] = q; } for (const n of del) if (!items[n]) return 'none';
      const out = next.filter((_, n) => !del.has(n)); for (const v of put) { const q = good(v); if (typeof q === 'string') return q; out.push(q); } if (out.length > LIMITS.items) return 'items'; if (set.length || del.size || put.length) items = out;
    },
  };
  /** The rules of rules.js for one clean record; also writes down the house it stands in, so it moves along with it. gone = numbers that are taken away in the same change. */
  const near = { houses: null, items: null, entryOf, wetAt: (x, z) => { const c = cellAt(x, z); return c >= 0 && wet[c] === 1; }, W, D, gate: keep ? { x: -99, z: -99, r: 0 } : GATE };
  function fits(q, skip = -1, gone = null) { near.houses = houses; near.items = gone && gone.size ? items.map((p, n) => (gone.has(n) ? [0, 0, 0, 0, 0, 0] : p)) : items; const no = itemRule(near, q, skip); if (no) return no; const h = inHouse(q[1] / 4, q[2] / 4, entryOf(q[0]).wall ? 0.6 : 0); q[5] = h ? h.i : 0; return null; }
  /** Several operations as one: used by the starter cottage. */
  OPS.many = (o) => { for (const p of Array.isArray(o.ops) ? o.ops.slice(0, 60) : []) { if (!p || p.t === 'many' || !OPS[p.t]) continue; const r = OPS[p.t](p); if (typeof r === 'string') why ||= r; heights(); solve(); } };
  const inHouse = (x, z, pad = 0) => houses.find((h) => { const e = houseHalf(h); return Math.abs(x - h.x) <= e.hx + pad && Math.abs(z - h.z) <= e.hz + pad; }) || null;
  function carry(q, a, b) { const t = ((b.q - a.q) % 4 + 4) % 4; let x = q[1] - a.x * 4, z = q[2] - a.z * 4; for (let n = 0; n < t; n++) [x, z] = [z, -x]; return [q[0], clamp(b.x * 4 + x, 0, W * 4), clamp(b.z * 4 + z, 0, D * 4), (q[3] + t * 4) % 16, q[4], q[5], ...q.slice(6)]; }
  function cleanItem(q) { const known = Array.isArray(q) && entryOf(q[0]); if (!known) return null; const I = (v, a, b) => (fin(v) ? clamp(Math.round(v), a, b) : a); if (!fin(q[1]) || !fin(q[2]) || q[1] < 0 || q[2] < 0 || q[1] > W * 4 || q[2] > D * 4) return null; return [q[0], I(q[1], 0, W * 4), I(q[2], 0, D * 4), ((I(q[3], 0, 15)) % 16 + 16) % 16, I(q[4], 0, 15), I(q[5], 0, 99), ...(fin(q[6]) && !known.fixed && I(q[6], ...SIZES) !== 4 ? [I(q[6], ...SIZES)] : [])]; }

  // ---------- history ----------
  const snap = () => ({ mod: mod.slice(), cell: cell.slice(), wild: wildBits.slice(), houses, items });          // houses and items are replaced, never changed in place
  const back = (s) => { mod.set(s.mod); cell.set(s.cell); wildBits.set(s.wild); houses = s.houses; items = s.items; };
  const eq = (a, b) => { for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return false; return true; };
  let undoS = [], redoS = [], stroke = null;
  /** What differs between a snapshot and now: { land: rect in cells or null, houses, items, wild } or null. */
  function changeFrom(s) {
    let x0 = 1e9, z0 = 1e9, x1 = -1, z1 = -1; const hit = (i, j, I, J) => { x0 = Math.min(x0, i); z0 = Math.min(z0, j); x1 = Math.max(x1, I); z1 = Math.max(z1, J); };
    for (let j = 0, k = 0; j < VZ; j++) for (let i = 0; i < VX; i++, k++) if (mod[k] !== s.mod[k]) hit(i - 1, j - 1, i, j);
    for (let j = 0, c = 0; j < D; j++) for (let i = 0; i < W; i++, c++) if (cell[c] !== s.cell[c]) hit(i, j, i, j);
    const o = { all: false, land: x1 < 0 ? null : { x0: clamp(x0 - 2, 0, W - 1), z0: clamp(z0 - 2, 0, D - 1), x1: clamp(x1 + 2, 0, W - 1), z1: clamp(z1 + 2, 0, D - 1) }, houses: houses === s.houses ? [] : [...new Set([...houses, ...s.houses].filter((h) => !(houses.includes(h) && s.houses.includes(h))).map((h) => h.i))], items: items !== s.items, wild: !eq(wildBits, s.wild) };
    return o.land || o.houses.length || o.items || o.wild ? o : null;
  }
  function limits() { return water.cells > LIMIT.waterCells ? 'cells' : water.levels.length > LIMIT.levels ? 'levels' : water.falls.length > LIMIT.falls ? 'falls' : null; }
  function exec(op) { why = null; const f = op && typeof op === 'object' && Object.prototype.hasOwnProperty.call(OPS, op.t) ? OPS[op.t] : null; if (!f) return 'unknown'; if (op.x !== undefined && !(fin(op.x) && fin(op.z))) return 'off'; return f(op) || null; }
  /** Asked before every change: a code of WHY when something outside this plot stands in the way (src/worlds/dwamptopia/housing/raise/), else null. */
  let guard = null; const held = (op) => (guard && op && typeof op === 'object' ? guard(op) || null : null);
  function apply(op) {
    if (readOnly) return { ok: false, reason: WHY.closed }; const no = held(op); if (no) return { ok: false, code: no, reason: WHY[no] }; const s = snap(), stop = exec(op), dry = op && (op.t === 'item' || op.t === 'items'); if (stop) { back(s); if (!dry) solve(); return { ok: false, code: stop, reason: WHY[stop] }; } const partly = why; if (!dry) solve(); /* things never move water */ const full = limits(); if (full) { back(s); solve(); return { ok: false, code: full, reason: WHY[full] }; }
    const keep = items.filter((q) => { const c = cellAt(q[1] / 4, q[2] / 4); return !(c >= 0 && wet[c] && !(entryOf(q[0]) || {}).wet) && !(houses !== s.houses && entryOf(q[0]) && houseRule(houses, entryOf(q[0]), q)); }); lost = items.length - keep.length; if (lost) items = keep;
    const change = changeFrom(s); if (!change) return { ok: false, same: true, code: partly || 'none', reason: WHY[partly || 'none'] };
    if (stroke) stroke.any = true; else remember(s); redoS = []; rev++; return { ok: true, change, reason: partly ? WHY[partly] : null, code: partly, lost, dry: water.cells === 0 || houses !== s.houses };
  }
  function remember(s) { undoS.push(s); if (undoS.length > LIMIT.undo) undoS.shift(); }
  /** What apply(op) would do, without doing it: heights per vertex and the cells touched. Reuses its result object. */
  const PV = { ok: false, reason: null, h: new Float64Array(NV), cells: [], water: new Uint8Array(NC) };
  function preview(op) {
    const s = snap(), stop = readOnly ? 'closed' : held(op) || exec(op); PV.ok = !stop; PV.reason = stop ? WHY[stop] : why ? WHY[why] : null; PV.code = stop || why; PV.cells.length = 0; PV.h.set(H);
    if (!stop) for (let c = 0, j = 0; j < D; j++) for (let i = 0; i < W; i++, c++) { const k = vert(i, j); if (cell[c] !== s.cell[c] || mod[k] !== s.mod[k] || mod[k + 1] !== s.mod[k + 1] || mod[k + VX] !== s.mod[k + VX] || mod[k + VX + 1] !== s.mod[k + VX + 1]) { PV.cells.push(c); PV.water[c] = cell[c] & WATER ? 1 : 0; } }
    back(s); heights(); relock(); return PV;
  }
  const time = (from, to) => { if (stroke || !from.length || readOnly) return null; const now = snap(), s = from.pop(); to.push(now); back(s); solve(); rev++; return changeFrom(now) || { all: false, land: null, houses: [], items: false, wild: false }; };

  // ---------- load and save ----------
  /** Never throws. { data, dropped: [text], newer } */
  function validate(raw) {
    const d = emptySlice(), dropped = []; if (raw === undefined || raw === null) return { data: d, dropped, newer: false }; if (typeof raw !== 'object' || Array.isArray(raw)) return { data: d, dropped: ['not a homestead record'], newer: false }; if (raw.v > VERSION) return { data: d, dropped, newer: true }; if (raw.v !== VERSION) dropped.push('version ' + String(raw.v));
    try {
      let m = raw.h ? unpack(raw.h, NV) : null; if (raw.h && !m) dropped.push('heights'); if (m) { let bad = 0; relockEmpty(); for (let k = 0; k < NV; k++) if (m[k] !== UNTOUCHED) { if (lock[k]) { m[k] = UNTOUCHED; bad++; } else { const v = clamp(m[k], lo[k], hi[k]); if (v !== m[k]) { m[k] = v; bad++; } } } if (bad) dropped.push(bad + ' heights out of range'); d.h = m.some((v) => v !== UNTOUCHED) ? pack(m) : ''; }
      const c = raw.c ? unpack(raw.c, NC) : null; if (raw.c && !c) dropped.push('ground cover'); if (c) { let bad = 0; for (let j = 0, n = 0; j < D; j++) for (let i = 0; i < W; i++, n++) { let v = c[n] & (WATER | PAINT); if ((v & PAINT) >= PAINTS.length) v &= WATER; if (i < 1 || j < 1 || i > W - 2 || j > D - 2) v = 0; if (v !== c[n]) { c[n] = v; bad++; } } if (bad) dropped.push(bad + ' ground cells'); d.c = c.some((v) => v) ? pack(c) : ''; }
      const w = raw.wild ? unpack(raw.wild, WILD_MAX / 8) : null; if (raw.wild && !w) dropped.push('wild growth'); if (w && w.some((v) => v)) d.wild = pack(w);
      for (const r of Array.isArray(raw.houses) ? raw.houses.slice(0, 20) : []) { const h = cleanHouse(r); if (!h || !houseFits(h) || d.houses.length >= HOUSE.max || d.houses.some((q) => q.i === h.i || housesOverlap(q, h))) { dropped.push('a house'); continue; } if (JSON.stringify(h) !== JSON.stringify({ ...h, ...r })) dropped.push('details of a house'); d.houses.push(h); }
      for (const r of Array.isArray(raw.items) ? raw.items.slice(0, 2000) : []) { const q = cleanItem(r); if (!q || d.items.length >= LIMITS.items) { dropped.push('an object'); continue; } d.items.push(q); }
      if (raw.known && typeof raw.known === 'object' && !Array.isArray(raw.known)) for (const k of Object.keys(raw.known).slice(0, 200)) if (/^[\w-]{1,40}$/.test(k) && raw.known[k]) d.known[k] = 1;
      d.free = raw.free ? 1 : 0; d.met = fin(+raw.met) ? clamp(Math.round(+raw.met), 0, 15) : 0; d.rev = fin(+raw.rev) ? Math.max(0, Math.round(+raw.rev)) : 0;
    } catch (err) { dropped.push('damaged record: ' + (err && err.message)); }
    return { data: d, dropped, newer: false };
  }
  function relockEmpty() { const h = houses; houses = []; relock(); houses = h; }
  /** Take over a clean slice (from validate). */
  function load(d) { mod.fill(UNTOUCHED); cell.fill(0); wildBits.fill(0); if (d.h) mod.set(unpack(d.h, NV)); if (d.c) cell.set(unpack(d.c, NC)); if (d.wild) wildBits.set(unpack(d.wild, WILD_MAX / 8)); houses = d.houses.slice(); items = d.items.slice(); known = { ...d.known }; free = d.free; met = d.met; rev = d.rev; undoS = []; redoS = []; stroke = null; solve(); if (limits()) { for (let c = 0; c < NC; c++) cell[c] &= ~WATER; solve(); return ['water beyond the limits']; } return []; }
  /** Take over a clean slice while playing. step: the state before becomes one undo step. { change } or { change: null, dropped } when it did not fit (then nothing changed). */
  function take(d, { step = true } = {}) {
    const s = snap(), u = undoS, r = redoS, was = rev, same = { known, free, met }; const dropped = load(d); rev = Math.max(was, rev) + 1; undoS = u; redoS = r; if (dropped.length) { back(s); solve(); ({ known, free, met } = same); return { change: null, dropped }; }
    if (step) { remember(s); redoS = []; } return { change: changeFrom(s) || { all: false, land: null, houses: [], items: false, wild: false }, dropped };
  }
  const save = () => ({ v: VERSION, rev, h: mod.some((v) => v !== UNTOUCHED) ? pack(mod) : '', c: cell.some((v) => v) ? pack(cell) : '', wild: wildBits.some((v) => v) ? pack(wildBits) : '', houses: houses.map((h) => ({ ...h })), items: items.map((q) => q.slice()), known: { ...known }, free, met });

  solve();
  return {
    base, H, E, wet, Q, mod, cell, lock, wild,
    get houses() { return houses; }, get items() { return items; }, get water() { return water; }, get known() { return known; }, get rev() { return rev; },
    get free() { return free; }, set free(v) { free = v ? 1 : 0; rev++; }, get met() { return met; }, set met(v) { met = v; rev++; }, get readOnly() { return readOnly; }, set readOnly(v) { readOnly = !!v; },
    learn(id) { known = { ...known, [id]: 1 }; rev++; },
    heightAt: (x, z) => tri(E, x, z), dryAt: (x, z) => tri(H, x, z), cellAt, surfaceOf, inHouse,
    waterAt(x, z) { const c = cellAt(x, z); if (c < 0 || !wet[c]) return 0; const d = surfaceOf(c) - tri(E, x, z); return d > 0 ? d : 0; },
    /** Is this bit of wild growth there now? Cleared, flooded and built-over growth is not. */
    wildShown(n) { const q = wild[n]; if (wildBits[n >> 3] >> (n & 7) & 1) return false; const c = cellAt(q.x, q.z); if (cell[c] & WATER || (cell[c] & PAINT) !== 0) return false; return !inHouse(q.x, q.z, 0.8 + q.r); },
    apply, preview, setGuard(fn) { guard = fn; }, begin() { stroke ||= { before: snap(), any: false }; }, end() { const s = stroke; stroke = null; const did = !!(s && s.any && changeFrom(s.before)); if (did) remember(s.before); return did; }, get inStroke() { return !!stroke; },
    undo: () => time(undoS, redoS), redo: () => time(redoS, undoS), get canUndo() { return undoS.length; }, get canRedo() { return redoS.length; },
    validate, load, take, save, itemOf: entryOf,
  };
}

// ---------- wild growth: what already stands on the meadow. Same for everybody, from a hash of its number. ----------
export const WILD_KINDS = ['tree', 'blossom', 'bush', 'flowerbush', 'rock', 'flowers', 'fern'];
function makeWild(base) {
  const out = [], want = [['tree', 13, 4.6], ['blossom', 3, 5], ['bush', 12, 2.6], ['flowerbush', 7, 2.6], ['rock', 9, 3], ['flowers', 34, 1.5], ['fern', 14, 1.6]]; let seed = 11;
  for (const [kind, count, gap] of want) for (let n = 0, tries = 0; n < count && tries < 400; tries++) {
    seed++; const x = 2 + hash(seed, 1) * (W - 4), z = 2 + hash(seed, 2) * (D - 4), big = kind === 'tree' || kind === 'blossom' || kind === 'rock';
    if (Math.hypot(x - GATE.x, z - GATE.z) < 9 || (big && Math.hypot(x - 32, z - 26) < 13)) continue;                                  // open ground inside the gate, and a clearing to build in
    const s = 0.75 + 0.5 * hash(seed, 3); if (out.some((q) => Math.hypot(q.x - x, q.z - z) < (gap + q.gap) / 2)) continue; const px = Math.round(x * 4) / 4, pz = Math.round(z * 4) / 4;
    out.push({ kind, x: px, z: pz, s, rot: hash(seed, 4) * Math.PI * 2, pick: hash(seed, 5), gap, r: kind === 'tree' || kind === 'blossom' ? 0.42 * s : kind === 'rock' ? 0.62 * s : 0 }); n++;
  }
  return out;
}
export { ITEMS_HOME };
