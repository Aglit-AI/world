// The shared start-area map (BUILD.md): six home-lot plots side by side, shaped with the home tools' operations.
// Pure: no three.js, no DOM. The game and the server (server/build.mjs) run the same code, so a change means the same everywhere.
import { createPlot, pack, unpack, W, D, VX, VZ, NV, NC, WHY } from '../home/plot.js';
import { TILES, tilesNear, naturalAt, keepFor } from './area.js';

export const KIND = 'aglit-start-map', MAP_VERSION = 1;
export const BUILD_LIMIT = Object.freeze({ undo: 40, rate: 20, burst: 40, bytes: 200000, rectCells: 40 * 40 });
const SAY = { gate: 'Lanes, houses, the spawn and quest places stay as they are.', edge: 'The shared land ends here.', seam: 'Slopes and streams stay inside one stretch of land (the lines on the map); try a shorter one.', unknown: 'That tool is not part of shaping the start area.' };
export const reasonOf = (code) => SAY[code] || WHY[code] || null;

// ---------- a change is only data from a fixed list ----------
const fin = Number.isFinite, num = (v, a, b, d = null) => (fin(+v) && v !== null && v !== '' ? Math.min(b, Math.max(a, +v)) : d);
const pt = (p, m = 0) => (Array.isArray(p) && fin(p[0]) && fin(p[1]) && p[0] >= -m && p[1] >= -m && p[0] <= W + m && p[1] <= D + m ? [+p[0], +p[1]] : null);
/** A clean op in tile metres, or null. Only the land tools: no houses, things or resets in the shared start area (yet). */
export function cleanOp(op) {
  if (!op || typeof op !== 'object' || typeof op.t !== 'string') return null;
  const x = num(op.x, -14, W + 14), z = num(op.z, -14, D + 14), r = num(op.r, 0.5, 12, 2);
  const point = x !== null && z !== null;
  switch (op.t) {
    case 'lift': return point ? { t: 'lift', x, z, r, n: num(op.n, 0, 1e6, 0) | 0, s: op.s < 0 ? -1 : 1 } : null;
    case 'shelf': { const h = num(op.h, -50, 200); return point && h !== null ? { t: 'shelf', x, z, r, h } : null; }
    case 'ease': return point ? { t: 'ease', x, z, r } : null;
    case 'trail': return point ? { t: 'trail', x, z, r: num(op.r, 1, 3, 1), p: num(op.p, 0, 5, 1) | 0 } : null;
    case 'pool': { const h = num(op.h, -50, 200); return point ? (h === null ? { t: 'pool', x, z, r } : { t: 'pool', x, z, r, h }) : null; }
    case 'natural': return point ? { t: 'natural', x, z, r } : null;
    case 'slope': { const a = pt(op.a, 0.01), b = pt(op.b, 0.01); return a && b ? { t: 'slope', a, b, w: num(op.w, 2, 4, 3) } : a || b || (op.a && op.b) ? { t: 'slope', seam: true } : null; }
    case 'brook': { if (!Array.isArray(op.pts) || op.pts.length < 2) return null; const p = op.pts.slice(0, 200).map((q) => pt(q, 0.01)); return p.every(Boolean) ? { t: 'brook', pts: p, w: num(op.w, 2, 4, 2) | 0 } : { t: 'brook', seam: true }; }
    default: return null;
  }
}

/** The map: tiles[n].plot is a home-lot plot. who = a player key (a slot number online, 'me' offline). */
export function createMap() {
  const tiles = TILES.map((t) => ({ ...t, plot: createPlot((i, j) => naturalAt(t.x0 + i, t.z0 + j), { wild: false, keep: keepFor(t) }) }));
  const hist = new Map();    // who -> { undo: [step], redo: [step], open: step|null }; step = Map('n:m:k' | 'n:c:k' -> [before, after])
  let rev = 0;
  const book = (who) => { let h = hist.get(who); if (!h) hist.set(who, (h = { undo: [], redo: [], open: null })); return h; };

  /** Re-derive a plot after its raw arrays changed (water, smoothing, locks). */
  const settle = (p) => p.take(p.save(), { step: false });
  /** What differs from a snapshot, as rects in vertices, written into a step and into sets. */
  function diff(t, m0, c0, step, sets) {
    const p = t.plot; let x0 = 1e9, z0 = 1e9, x1 = -1, z1 = -1;
    for (let k = 0; k < NV; k++) if (p.mod[k] !== m0[k]) { const i = k % VX, j = (k / VX) | 0; x0 = Math.min(x0, i); x1 = Math.max(x1, i); z0 = Math.min(z0, j); z1 = Math.max(z1, j); if (step) note(step, t.n + ':m:' + k, m0[k], p.mod[k]); }
    for (let c = 0; c < NC; c++) if (p.cell[c] !== c0[c]) { const i = c % W, j = (c / W) | 0; x0 = Math.min(x0, i); x1 = Math.max(x1, i + 1); z0 = Math.min(z0, j); z1 = Math.max(z1, j + 1); if (step) note(step, t.n + ':c:' + c, c0[c], p.cell[c]); }
    if (x1 >= 0) sets.push(slice(t.n, x0, z0, x1, z1));
  }
  const note = (step, key, before, after) => { const e = step.get(key); if (e) e[1] = after; else step.set(key, [before, after]); };
  /** The state of one rect (vertices x0..x1, z0..z1 and the cells between them): what everyone else needs to see a change. */
  function slice(n, x0, z0, x1, z1) {
    const p = tiles[n].plot, m = new Uint8Array((x1 - x0 + 1) * (z1 - z0 + 1)), c = new Uint8Array(Math.max(0, (x1 - x0) * (z1 - z0)));
    for (let j = z0, q = 0; j <= z1; j++) for (let i = x0; i <= x1; i++) m[q++] = p.mod[j * VX + i];
    for (let j = z0, q = 0; j < z1; j++) for (let i = x0; i < x1; i++) c[q++] = p.cell[j * W + i];
    return { n, x0, z0, x1, z1, m: pack(m), c: c.length ? pack(c) : '' };
  }
  /** Take over a rect from slice(); false when it does not fit. Locked ground never changes. */
  function put(s) {
    const t = tiles[s && s.n]; if (!t || !(s.x0 >= 0 && s.z0 >= 0 && s.x1 <= W && s.z1 <= D && s.x1 >= s.x0 && s.z1 >= s.z0)) return false;
    const w = s.x1 - s.x0 + 1, h = s.z1 - s.z0 + 1; if (w * h > 80 * 80) return false;
    const m = unpack(s.m, w * h), c = s.c ? unpack(s.c, (w - 1) * (h - 1)) : null; if (!m) return false; const p = t.plot;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (s.z0 + j) * VX + s.x0 + i; if (!p.lock[k]) p.mod[k] = m[j * w + i]; }
    if (c) for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) p.cell[(s.z0 + j) * W + s.x0 + i] = c[j * (w - 1) + i];
    settle(p); rev++; return true;
  }
  /** Shared seam vertices hold one value: the lower-numbered tile wins. */
  function seams(touched) {
    const fixed = new Set();
    for (const a of touched) for (const b of tiles) {
      if (b.n === a.n) continue;
      const right = b.x0 === a.x1 && b.z0 === a.z0, down = b.z0 === a.z1 && b.x0 === a.x0, left = b.x1 === a.x0 && b.z0 === a.z0, up = b.z1 === a.z0 && b.x0 === a.x0; if (!(right || down || left || up)) continue;
      const [src, dst] = a.n < b.n ? [a, b] : [b, a], vertical = right || left, n = vertical ? VZ : VX; let any = false;
      for (let q = 0; q < n; q++) { const ks = vertical ? q * VX + (src.x1 === dst.x0 ? W : 0) : (src.z1 === dst.z0 ? D : 0) * VX + q, kd = vertical ? q * VX + (src.x1 === dst.x0 ? 0 : W) : (src.z1 === dst.z0 ? 0 : D) * VX + q; if (dst.plot.mod[kd] !== src.plot.mod[ks] && !dst.plot.lock[kd]) { dst.plot.mod[kd] = src.plot.mod[ks]; any = true; } }
      if (any) fixed.add(dst);
    }
    return fixed;
  }

  /** One op from `who`, in metres of tile n. { ok, reason, code, sets: [slice] } */
  function apply(who, n, raw) {
    const base = tiles[n], op = cleanOp(raw); if (!base || !op) return { ok: false, code: 'unknown', reason: reasonOf('unknown'), sets: [] };
    if (op.seam) return { ok: false, code: 'seam', reason: reasonOf('seam'), sets: [] };
    const h = book(who), step = h.open || new Map(), wx = op.x + base.x0, wz = op.z + base.z0;
    const list = op.x === undefined ? [base] : tilesNear(wx, wz, op.r + 1.5).map((t) => tiles[t.n]);
    if (op.t === 'pool' && op.h === undefined && list.length > 1) { let lo = 1e9; for (const t of list) { const p = t.plot; for (let j = 0; j <= D; j++) for (let i = 0; i <= W; i++) if (Math.hypot(t.x0 + i - wx, t.z0 + j - wz) <= op.r) lo = Math.min(lo, p.H[j * VX + i]); } if (lo < 1e9) op.h = lo; }
    const touches = (a, b) => ((b.x0 === a.x1 || b.x1 === a.x0) && b.z0 === a.z0) || ((b.z0 === a.z1 || b.z1 === a.z0) && b.x0 === a.x0);
    const snaps = tiles.filter((t) => list.includes(t) || list.some((a) => touches(a, t))).map((t) => [t, t.plot.mod.slice(), t.plot.cell.slice()]); let ok = false, code = null;   // the tiles changed and their neighbours: seams reach no further
    for (const t of list) { const o = op.x === undefined ? op : { ...op, x: wx - t.x0, z: wz - t.z0 }, r = t.plot.apply(o); if (r.ok) ok = true; if (r.code && !code) code = r.code; }
    for (const t of seams(list)) settle(t.plot);
    const sets = []; for (const [t, m0, c0] of snaps) diff(t, m0, c0, step, sets);
    if (sets.length) { rev++; ok = true; if (h.open) { /* stroke goes on */ } else { remember(h, step); } }
    return { ok, code, reason: reasonOf(code), sets };
  }
  function remember(h, step) { if (!step.size) return; h.undo.push(step); if (h.undo.length > BUILD_LIMIT.undo) h.undo.shift(); h.redo = []; }
  /** A stroke (one press of the mouse) becomes one undo step. */
  const begin = (who) => { const h = book(who); h.open ||= new Map(); };
  const end = (who) => { const h = book(who), s = h.open; h.open = null; if (s) remember(h, s); return !!(s && s.size); };
  /** Undo or redo one of `who`'s own steps. Ground that somebody else changed since then stays as they left it. */
  function time(who, back) {
    const h = book(who); if (h.open) end(who); const from = back ? h.undo : h.redo, to = back ? h.redo : h.undo, step = from.pop(); if (!step) return { ok: false, sets: [] };
    const touched = new Map();
    for (const [key, [before, after]] of step) {
      const [n, kind, k] = key.split(':'), t = tiles[+n], arr = kind === 'm' ? t.plot.mod : t.plot.cell, want = back ? after : before, set = back ? before : after;
      if (!touched.has(t)) touched.set(t, [t.plot.mod.slice(), t.plot.cell.slice()]);
      if (arr[+k] === want && !(kind === 'm' && t.plot.lock[+k])) arr[+k] = set;
    }
    const sets = []; for (const [t, [m0, c0]] of touched) { settle(t.plot); diff(t, m0, c0, null, sets); }
    to.push(step); if (sets.length) rev++; return { ok: sets.length > 0, sets };
  }
  const forget = (who) => hist.delete(who);

  // ---------- save, load, export ----------
  /** The whole map as data: { kind, v, rev, tiles: [{ h, c }] }. */
  const save = () => ({ kind: KIND, v: MAP_VERSION, rev, tiles: tiles.map((t) => { const s = t.plot.save(); return { h: s.h, c: s.c }; }) });
  /** Never throws. { ok, dropped: [text] }; nothing changes when the record is not a start map. */
  function load(raw) {
    if (!raw || typeof raw !== 'object' || raw.kind !== KIND || !Array.isArray(raw.tiles)) return { ok: false, dropped: ['not a start-area map'] };
    if (raw.v > MAP_VERSION) return { ok: false, dropped: ['made by a newer game'] };
    let size = 0; try { size = JSON.stringify(raw).length; } catch { return { ok: false, dropped: ['damaged'] }; } if (size > BUILD_LIMIT.bytes) return { ok: false, dropped: ['too large'] };
    const dropped = [], clean = [];
    for (let n = 0; n < tiles.length; n++) { const r = raw.tiles[n] || {}, v = tiles[n].plot.validate({ v: 1, h: typeof r.h === 'string' ? r.h : '', c: typeof r.c === 'string' ? r.c : '' }); for (const d of v.dropped) dropped.push('part ' + (n + 1) + ': ' + d); clean.push(v.data); }
    tiles.forEach((t, n) => { const lost = t.plot.load(clean[n]); for (const d of lost) dropped.push('part ' + (n + 1) + ': ' + d); });
    hist.clear(); rev = Math.max(rev + 1, fin(+raw.rev) ? +raw.rev : 0); return { ok: true, dropped };
  }
  /** Everything back to the land the world made. */
  function clear() { for (const t of tiles) t.plot.load(t.plot.validate(null).data); hist.clear(); rev++; }
  /** All tiles as sets, for somebody who just arrived. */
  const all = () => tiles.map((t) => slice(t.n, 0, 0, W, D));
  const untouched = () => tiles.every((t) => !t.plot.mod.some((v) => v !== 255) && !t.plot.cell.some((v) => v));

  return { tiles, apply, begin, end, undo: (who) => time(who, true), redo: (who) => time(who, false), canUndo: (who) => book(who).undo.length > 0 || !!(book(who).open && book(who).open.size), canRedo: (who) => book(who).redo.length > 0, forget, put, slice, all, save, load, clear, untouched, get rev() { return rev; } };
}
