// The shared map (BUILD.md): the start area's six home-lot plots and the stretches of open land that somebody shaped, all with the
// home tools' operations. Open tiles are made on their first change; untouched land costs nothing.
// Pure: no three.js, no DOM. The game and the server (server/build.mjs) run the same code, so a change means the same everywhere.
import { createPlot, pack, unpack, W, D, VX, VZ, NV, NC, WHY } from '../../worlds/dwamptopia/housing/home/plot.js';
import { TILES, FAR_START, tileNo, tilesNear, beside, naturalAt, keepFor } from './area.js';
import { itemByType, ITEMS_HOME } from '../../worlds/dwamptopia/housing/home/catalog.js';

export const KIND = 'aglit-start-map', MAP_VERSION = 2;
export const BUILD_LIMIT = Object.freeze({ undo: 40, rate: 20, burst: 40, bytes: 600000, rectCells: 40 * 40, open: 24, items: 80 });
// Validate against the shared catalogue. The journey spends materials to learn each pattern.
const field = ITEMS_HOME.filter(e => !e.cond && !e.wall && !e.onTop);
const plant = e => ['garden','water'].includes(e.group);
export const PLANTS = Object.freeze(field.filter(plant).map(e=>e.type));
export const THINGS = Object.freeze(field.filter(e=>!plant(e)).map(e=>e.type));
const SHARED = new Set([...PLANTS,...THINGS]);
export const mayPlace = (n) => SHARED.has(n);
const SAY = { gate: 'Town centres, shores and quest sites stay clear.', edge: 'The shared land ends here.', off: 'The shared land ends here.', full: 'No more stretches of open land can be shaped in this world. Restore one first.', items: 'This stretch of land holds no more things.', none: 'Nothing to change here.', seam: 'Slopes and streams stay inside one stretch of land (the lines on the map); try a shorter one.', unknown: 'That tool is not part of shaping the start area.' };
export const reasonOf = (code) => SAY[code] || WHY[code] || null;

// ---------- a change is only data from a fixed list ----------
const fin = Number.isFinite, num = (v, a, b, d = null) => (fin(+v) && v !== null && v !== '' ? Math.min(b, Math.max(a, +v)) : d);
const pt = (p, m = 0) => (Array.isArray(p) && fin(p[0]) && fin(p[1]) && p[0] >= -m && p[1] >= -m && p[0] <= W + m && p[1] <= D + m ? [+p[0], +p[1]] : null);
/** A clean op in tile metres, or null. The land tools, plants and simple things from a fixed list: no houses or resets on shared land. */
export function cleanOp(op) {
  if (!op || typeof op !== 'object' || typeof op.t !== 'string') return null;
  const x = num(op.x, -14, W + 14), z = num(op.z, -14, D + 14), r = num(op.r, 0.5, 12, 2);
  const point = x !== null && z !== null;
  switch (op.t) {
    case 'lift': return point ? { t: 'lift', x, z, r, n: num(op.n, 0, 1e6, 0) | 0, s: op.s < 0 ? -1 : 1 } : null;
    case 'shelf': { const h = num(op.h, -50, 200); return point && h !== null ? { t: 'shelf', x, z, r, h } : null; }
    case 'ease': return point ? { t: 'ease', x, z, r } : null;
    case 'trail': return point ? { t: 'trail', x, z, r: num(op.r, 1, 10, 1), p: num(op.p, 0, 5, 1) | 0 } : null;
    case 'pool': { const h = num(op.h, -50, 200); return point ? (h === null ? { t: 'pool', x, z, r } : { t: 'pool', x, z, r, h }) : null; }
    case 'natural': return point ? { t: 'natural', x, z, r } : null;
    case 'slope': { const a = pt(op.a, 0.01), b = pt(op.b, 0.01); return a && b ? { t: 'slope', a, b, w: num(op.w, 2, 4, 3) } : a || b || (op.a && op.b) ? { t: 'slope', seam: true } : null; }
    case 'brook': { if (!Array.isArray(op.pts) || op.pts.length < 2) return null; const p = op.pts.slice(0, 200).map((q) => pt(q, 0.01)); return p.every(Boolean) ? { t: 'brook', pts: p, w: num(op.w, 2, 4, 2) | 0 } : { t: 'brook', seam: true }; }
    case 'fall': return point ? { t: 'fall', x, z, n: num(op.n, 1, 6, 3), q: num(op.q, 0, 3, 0) | 0 } : null;
    /** a: 'put' or 'del'; k = catalogue number, rot 0..15, c = colour, s = size x 4. Kept in quarter metres. */
    case 'item': { const k = num(op.k, 0, 9999), e = k !== null && SHARED.has(k | 0); if (!point || !e) return null; return { t: 'item', a: op.a === 'del' ? 'del' : 'put', x: Math.round(x * 4) / 4, z: Math.round(z * 4) / 4, k: k | 0, rot: num(op.rot, 0, 15, 0) | 0, c: num(op.c, 0, 15, 0) | 0, s: num(op.s, 2, 8, 4) | 0 }; }
    default: return null;
  }
}

/** The map: tiles[n].plot is a home-lot plot. who = a player key (a slot number online, 'me' offline). */
export function createMap() {
  const make = (t) => ({ ...t, plot: createPlot((i, j) => naturalAt(t.x0 + i, t.z0 + j), { wild: false, elevated: t.n >= FAR_START, keep: keepFor(t) }) });
  const tiles = TILES.map(make), open = new Map();          // open: tile number -> tile, at most BUILD_LIMIT.open of them
  const every = () => [...tiles, ...open.values()], at = (n) => tiles[n] || open.get(n) || null;
  const plain = (t) => !t.plot.items.length && !t.plot.mod.some((v) => v !== 255) && !t.plot.cell.some((v) => v);
  /** The tile with this number, made when it is first needed. null: no such tile, or no room for another one. */
  function need(n) {
    const had = at(n); if (had) return had; const t = tileNo(n); if (!t) return null;
    if (open.size >= BUILD_LIMIT.open) { let gone = null; for (const o of open.values()) if (plain(o)) { gone = o; break; } if (!gone) return null; open.delete(gone.n); }
    const made = make(t); open.set(n, made); return made;
  }
  const hist = new Map();    // who -> { undo: [step], redo: [step], open: step|null }; step = Map('n:m:k' | 'n:c:k' -> [before, after])
  let rev = 0;
  const book = (who) => { let h = hist.get(who); if (!h) hist.set(who, (h = { undo: [], redo: [], open: null })); return h; };

  /** Re-derive a plot after its raw arrays changed (water, smoothing, locks). */
  const settle = (p) => p.take(p.save(), { step: false });
  /** What differs from a snapshot, as rects in vertices, written into a step and into sets. */
  function diff(t, m0, c0, i0, step, sets) {
    const p = t.plot; let x0 = 1e9, z0 = 1e9, x1 = -1, z1 = -1;
    for (let k = 0; k < NV; k++) if (p.mod[k] !== m0[k]) { const i = k % VX, j = (k / VX) | 0; x0 = Math.min(x0, i); x1 = Math.max(x1, i); z0 = Math.min(z0, j); z1 = Math.max(z1, j); if (step) note(step, t.n + ':m:' + k, m0[k], p.mod[k]); }
    for (let c = 0; c < NC; c++) if (p.cell[c] !== c0[c]) { const i = c % W, j = (c / W) | 0; x0 = Math.min(x0, i); x1 = Math.max(x1, i + 1); z0 = Math.min(z0, j); z1 = Math.max(z1, j + 1); if (step) note(step, t.n + ':c:' + c, c0[c], p.cell[c]); }
    const things = p.items !== i0 && p.items.map(String).join(';') !== i0.map(String).join(';'); if (things && step) { const n = new Map(), add = (l, d) => { for (const q of l) { const k = q.join(); n.set(k, (n.get(k) || 0) + d); } }; add(p.items, 1); add(i0, -1); for (const [k, d] of n) if (d) { const key = t.n + ':t:' + k, e = step.get(key); if (e) e[1] += d; else step.set(key, [0, d]); } }
    if (x1 >= 0 || things) sets.push(x1 >= 0 ? slice(t.n, x0, z0, x1, z1, things) : slice(t.n, 0, 0, 0, 0, true));
  }
  const note = (step, key, before, after) => { const e = step.get(key); if (e) e[1] = after; else step.set(key, [before, after]); };
  /** The state of one rect (vertices x0..x1, z0..z1 and the cells between them): what everyone else needs to see a change. */
  function slice(n, x0, z0, x1, z1, things = false) {
    const p = at(n).plot, m = new Uint8Array((x1 - x0 + 1) * (z1 - z0 + 1)), c = new Uint8Array(Math.max(0, (x1 - x0) * (z1 - z0)));
    for (let j = z0, q = 0; j <= z1; j++) for (let i = x0; i <= x1; i++) m[q++] = p.mod[j * VX + i];
    for (let j = z0, q = 0; j < z1; j++) for (let i = x0; i < x1; i++) c[q++] = p.cell[j * W + i];
    return { n, x0, z0, x1, z1, m: pack(m), c: c.length ? pack(c) : '', ...(things ? { i: p.items.map((q) => q.slice()) } : {}) };
  }
  /** Take over a rect from slice(); false when it does not fit. Locked ground never changes. */
  function put(s) {
    const t = s ? need(s.n) : null; if (!t || !(s.x0 >= 0 && s.z0 >= 0 && s.x1 <= W && s.z1 <= D && s.x1 >= s.x0 && s.z1 >= s.z0)) return false;
    const w = s.x1 - s.x0 + 1, h = s.z1 - s.z0 + 1; if (w * h > 80 * 80) return false;
    const m = unpack(s.m, w * h), c = s.c ? unpack(s.c, (w - 1) * (h - 1)) : null; if (!m) return false; const p = t.plot;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (s.z0 + j) * VX + s.x0 + i; if (!p.lock[k]) p.mod[k] = m[j * w + i]; }
    if (c) for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) p.cell[(s.z0 + j) * W + s.x0 + i] = c[j * (w - 1) + i];
    settle(p); if (Array.isArray(s.i)) setItems(p, s.i); rev++; return true;
  }
  /** Lay a list of things on a tile, checked one by one; what does not fit any more is left out. */
  function setItems(p, list) { const d = p.save(); d.items = cleanItems(list); p.take(p.validate(d).data, { step: false }); }
  const cleanItems = (list) => list.slice(0, BUILD_LIMIT.items).filter((q) => Array.isArray(q) && SHARED.has(q[0]));
  /** Shared seam vertices hold one value: the lower-numbered tile wins. */
  function seams(touched) {
    const fixed = new Set();
    for (const a of touched) for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nb = beside(a, dc, dr), b = nb && (at(nb.n) || (edgeMoved(a, dc, dr) ? need(nb.n) : null)); if (!b) continue;
      const first = !touched.includes(b) || a.n < b.n, [src, dst] = first ? [a, b] : [b, a], vertical = dc !== 0,       // a neighbour that this change did not reach follows; between two changed tiles the lower number wins
        n = vertical ? VZ : VX; let any = false;
      for (let q = 0; q < n; q++) { const ks = vertical ? q * VX + (src.x1 === dst.x0 ? W : 0) : (src.z1 === dst.z0 ? D : 0) * VX + q, kd = vertical ? q * VX + (src.x1 === dst.x0 ? 0 : W) : (src.z1 === dst.z0 ? 0 : D) * VX + q; if (dst.plot.mod[kd] !== src.plot.mod[ks] && !dst.plot.lock[kd]) { dst.plot.mod[kd] = src.plot.mod[ks]; any = true; } }
      if (any) fixed.add(dst);
    }
    return fixed;
  }

  /** Did this tile's edge towards (dc, dr) leave the natural ground? Then its neighbour has to follow. */
  function edgeMoved(a, dc, dr) { const m = a.plot.mod; for (let q = 0; q < (dc ? VZ : VX); q++) if (m[dc ? q * VX + (dc > 0 ? W : 0) : (dr > 0 ? D : 0) * VX + q] !== 255) return true; return false; }

  /** A plant or thing: put where op.x, op.z say, or the one lying exactly there taken away. */
  function thing(p, op) {
    const rec = [op.k, op.x * 4, op.z * 4, op.rot, op.c, 0, ...(op.s !== 4 ? [op.s] : [])];
    if (op.a === 'del') { const n = p.items.findIndex((q) => q[0] === op.k && q[1] === rec[1] && q[2] === rec[2]); return n < 0 ? { ok: false, code: 'none' } : p.apply({ t: 'item', a: 'del', n }); }
    if (op.x < 0.5 || op.z < 0.5 || op.x > W - 0.5 || op.z > D - 0.5) return { ok: false, code: 'seam' }; if (p.items.length >= BUILD_LIMIT.items) return { ok: false, code: 'items' };
    if (p.lock[Math.round(op.z) * VX + Math.round(op.x)] === 3) return { ok: false, code: 'gate' }; return p.apply({ t: 'item', a: 'put', v: rec });
  }

  /** One op from `who`, in metres of tile n. { ok, reason, code, sets: [slice] } */
  function apply(who, n, raw) {
    const op = cleanOp(raw), base = op && tileNo(n); if (!base || !op) return { ok: false, code: 'unknown', reason: reasonOf('unknown'), sets: [] };
    if (op.seam) return { ok: false, code: 'seam', reason: reasonOf('seam'), sets: [] };
    const h = book(who), step = h.open || new Map(), wx = op.x + base.x0, wz = op.z + base.z0;
    const single = op.x === undefined || op.t === 'item' || op.t === 'fall', list = (single ? [base] : tilesNear(wx, wz, op.r + 1.5)).map((t) => need(t.n));
    if (list.includes(null) || !list.length) return { ok: false, code: list.length ? 'full' : 'off', reason: reasonOf(list.length ? 'full' : 'off'), sets: [] };
    if (op.t === 'pool' && op.h === undefined && list.length > 1) { let lo = 1e9; for (const t of list) { const p = t.plot; for (let j = 0; j <= D; j++) for (let i = 0; i <= W; i++) if (Math.hypot(t.x0 + i - wx, t.z0 + j - wz) <= op.r) lo = Math.min(lo, p.H[j * VX + i]); } if (lo < 1e9) op.h = lo; }
    const touches = (a, b) => Math.abs(a.c - b.c) + Math.abs(a.r - b.r) === 1, shot = (t) => [t, t.plot.mod.slice(), t.plot.cell.slice(), t.plot.items];
    const snaps = every().filter((t) => list.includes(t) || list.some((a) => touches(a, t))).map(shot), known = new Set(snaps.map((q) => q[0])); let ok = false, code = null;   // the tiles changed and their neighbours: seams reach no further
    for (const t of list) { const o = op.x === undefined ? op : { ...op, x: wx - t.x0, z: wz - t.z0 }, r = op.t === 'item' ? thing(t.plot, o) : t.plot.apply(o); if (r.ok) ok = true; if (r.code && !code) code = r.code; }
    if (op.t !== 'item') for (const t of seams(list)) { if (!known.has(t)) snaps.push([t, new Uint8Array(NV).fill(255), new Uint8Array(NC), t.plot.items]); settle(t.plot); }
    const sets = []; for (const [t, m0, c0, i0] of snaps) diff(t, m0, c0, i0, step, sets);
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
      const [n, kind, k] = key.split(':'), t = need(+n); if (!t) continue; if (!touched.has(t)) touched.set(t, [t.plot.mod.slice(), t.plot.cell.slice(), t.plot.items, []]);
      if (kind === 't') { const d = back ? before - after : after - before; touched.get(t)[3].push([k.split(',').map(Number), d]); continue; }
      const arr = kind === 'm' ? t.plot.mod : t.plot.cell, want = back ? after : before, set = back ? before : after;
      if (arr[+k] === want && !(kind === 'm' && t.plot.lock[+k])) arr[+k] = set;
    }
    const sets = []; for (const [t, [m0, c0, i0, things]] of touched) {
      settle(t.plot); if (things.length) { let l = t.plot.items.slice(); for (const [q, d] of things) { const same = (o) => o.join() === q.join(); if (d < 0) { const n = l.findIndex(same); if (n >= 0) l.splice(n, 1); } else if (!l.some(same)) l.push(q); } setItems(t.plot, l); }
      diff(t, m0, c0, i0, null, sets);
    }
    to.push(step); if (sets.length) rev++; return { ok: sets.length > 0, sets };
  }
  const forget = (who) => hist.delete(who);

  // ---------- save, load, export ----------
  const record = (t) => { const s = t.plot.save(); return { h: s.h, c: s.c, ...(s.items.length ? { i: s.items } : {}) }; };
  /** The whole map as data: { kind, v, rev, tiles: [{ h, c, i }] of the start area, open: [{ n, h, c, i }] of shaped open land }. */
  const save = () => ({ kind: KIND, v: MAP_VERSION, rev, tiles: tiles.map(record), open: [...open.values()].filter((t) => !plain(t)).map((t) => ({ n: t.n, ...record(t) })) });
  /** Never throws. { ok, dropped: [text] }; nothing changes when the record is not a shared map. */
  function load(raw) {
    if (!raw || typeof raw !== 'object' || raw.kind !== KIND || !Array.isArray(raw.tiles)) return { ok: false, dropped: ['not a map of shared land'] };
    if (!(raw.v >= 1 && raw.v <= MAP_VERSION)) return { ok: false, dropped: [raw.v > MAP_VERSION ? 'made by a newer game' : 'no version'] };
    let size = 0; try { size = JSON.stringify(raw).length; } catch { return { ok: false, dropped: ['damaged'] }; } if (size > BUILD_LIMIT.bytes) return { ok: false, dropped: ['too large'] };
    const dropped = [], fit = (t, r, name) => {
      const list = Array.isArray(r.i) ? r.i : [], good = cleanItems(list); if (good.length < list.length) dropped.push(name + ': ' + (list.length - good.length) + ' things');
      const v = t.plot.validate({ v: 1, h: typeof r.h === 'string' ? r.h : '', c: typeof r.c === 'string' ? r.c : '', items: good }); for (const d of [...v.dropped, ...t.plot.load(v.data)]) dropped.push(name + ': ' + d);
    };
    open.clear(); tiles.forEach((t, n) => { const r = raw.tiles[n]; fit(t, r && typeof r === 'object' ? r : {}, 'part ' + (n + 1)); });
    for (const r of Array.isArray(raw.open) ? raw.open.slice(0, BUILD_LIMIT.open) : []) { const t = r && typeof r === 'object' && Number.isInteger(r.n) && r.n >= TILES.length && !open.has(r.n) ? need(r.n) : null; if (t) fit(t, r, 'open land ' + r.n); else dropped.push('a stretch of open land'); }
    if (Array.isArray(raw.open) && raw.open.length > BUILD_LIMIT.open) dropped.push('open land beyond ' + BUILD_LIMIT.open + ' stretches');
    hist.clear(); rev = Math.max(rev + 1, fin(+raw.rev) ? Math.min(1e12, Math.max(0, Math.floor(+raw.rev))) : 0); return { ok: true, dropped };
  }
  /** Everything back to the land the world made. */
  function clear() { open.clear(); for (const t of tiles) t.plot.load(t.plot.validate(null).data); hist.clear(); rev++; }
  /** The start area and all shaped open land as sets, for somebody who just arrived. */
  const all = () => [...tiles, ...[...open.values()].filter((t) => !plain(t))].map((t) => slice(t.n, 0, 0, W, D, t.plot.items.length > 0));
  /** Whoever gets all() starts from here: open land that is not in it is natural again, and so are things on the start area. */
  function fresh() { open.clear(); for (const t of tiles) if (t.plot.items.length) setItems(t.plot, []); }
  const untouched = () => every().every(plain);

  return { tiles, at, need, every, fresh, apply, begin, end, undo: (who) => time(who, true), redo: (who) => time(who, false), canUndo: (who) => book(who).undo.length > 0 || !!(book(who).open && book(who).open.size), canRedo: (who) => book(who).redo.length > 0, forget, put, slice, all, save, load, clear, untouched, get rev() { return rev; } };
}
