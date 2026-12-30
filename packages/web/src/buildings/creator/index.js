// =============================================================================
// World — creator/index.js
// The player's own world (CREATOR.md), reachable as G.sys.homemade. One door for every change: run(bundle), used alike by the Bring panel, the
// Hand, The Creator and the test driver. Land and placed things live in home/plot.js, everything else in the document of doc.js.
// Every other file here is loaded on its own: a broken one costs one feature and never the game.
// =============================================================================
import { G, on, emit } from '../../core.js';
import { WORLD } from '../../worlds/dwamptopia/content/data.js';
import { createPlot, OWN, W, D } from '../../worlds/dwamptopia/housing/home/plot.js';
import * as catalog from '../../worlds/dwamptopia/housing/home/catalog.js';
import * as doc_ from './doc.js';
import { KINDS, kindOf } from './kinds.js';
import { STARTERS, SCENES, starter } from './starters.js';
import { check, cleanText, facts, strange } from './objects.js';

const ITEMS_HOME = catalog.ITEMS_HOME, CATS = new Map(catalog.GROUPS_HOME || []);
const { WHY, LIMIT, KEY, BACKUP, budget: count, overLimit, isDocOp, applyOp, copyDoc, emptyDoc, designId } = doc_;
/** bout: a creature of the own world is really fighting; the hero cannot fall then (combat.js reads it). */
export let doc = emptyDoc(), inside = false, bout = false;
let ctx = null, home = null, newer = false, dirtyT = 0, toldFull = false, history = [], ahead = [], nextId = 1, inRun = false, scratch = null, scratchDoc = null, ready = false;
const mods = {}, failed = {}, hooks = { panel: null, wardrobe: null };
/** Further files, loaded one by one after ours: The Creator's builder adds './link.js' and the others here. Each may export init(api), update(dt, inside), changed(e). */
const MORE = ['./lucas.js', './ask.js', '../../mechanics/tutorial/index.js'];

const no = (code, reason, at) => ({ ok: false, code, reason: reason || WHY[code] || WHY.unknown, ...(at === undefined ? {} : { at }) });
const plain = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
function safe(name, fn, ...a) { const m = mods[name]; if (!m || !m[fn]) return undefined; try { return m[fn](...a); } catch (err) { if (!failed[name + fn]) { failed[name + fn] = true; console.error('[own world] ' + name + '.' + fn + ' failed:', err); } return undefined; } }

// ---------- questions ----------
export const itemOf = (type) => doc_.itemOf(doc, type);
export const objectOf = (type) => { const id = designId(doc, type); return id ? doc.designs[id].object : null; };
/** What stands in for a thing whose design is lost: it can be seen, moved and removed. */
const PARCEL = check({ name: 'Empty Parcel', solid: 'box', parts: [{ shape: 'rounded_box', color: 'sand', at: [0, 0.3, 0], size: [0.7, 0.6, 0.6] }, { shape: 'box', color: 'red', at: [0, 0.31, 0], size: [0.12, 0.62, 0.62] }, { shape: 'box', color: 'red', at: [0, 0.31, 0], size: [0.72, 0.62, 0.12] }] }).object;
export const drawnOf = (type) => objectOf(type) || PARCEL;
export const budget = () => count(home ? home.plot : { items: [] }, doc);
export const canUndo = () => history.length > 0, canRedo = () => ahead.length > 0;
export const list = () => history.map(({ id, label, by }) => ({ id, label, by }));
export { list as history };
const inRoom = () => !!(G.sys.net && G.sys.net.live && !G.sys.net.homeSeat);   // homeSeat: the room keeps our seat while we are home
/** { ok, reason }: whether the way to the own world is open right now. */
export function canEnter() {
  if (!home || !home.ready || !home.api.live) return { ok: false, reason: 'Your world could not be opened this time. The island is fine.' }; if (inRoom()) return { ok: false, reason: WHY.room };
  if ((G.combat && G.combat.inCombat) || (G.boss && G.boss.active)) return { ok: false, reason: WHY.fight }; if (newer || !home.canEdit()) return { ok: false, reason: WHY.newer }; return { ok: true, reason: '' };
}
export const softLanding = () => safe('creatures', 'softLanding');
export const musicWant = () => (inside ? safe('mood', 'musicWant') || null : null);
/** A three.js figure of a design number, for worn things, ghosts and other modules; null when unknown. */
export function build(n) { const o = objectOf(n >= OWN ? n : OWN + n); return o ? safe('draw', 'build', o) || null : null; }

// ---------- the one door ----------
const BUNDLE = ['label', 'by', 'ops'], BY = ['hand', 'creator', 'test'];
/** A type given as a number, a catalogue id or 'my:<design>' becomes the number the plot keeps. */
function typeOf(v, d) { if (Number.isInteger(v)) return v; if (typeof v !== 'string') return null; if (v.startsWith('my:')) { const id = v.slice(3); return Object.prototype.hasOwnProperty.call(d.designs, id) ? OWN + d.designs[id].n : null; } const e = ITEMS_HOME.find((q) => q.id === v); return e ? e.type : null; }
const isThing = (op) => op.t === 'item' || op.t === 'items';
/** The same operation with numbers for types, and the list of things as it would stand afterwards. { op, items } or a refusal. */
function things(op, d, items) {
  const rec = (v, from) => { if (!Array.isArray(v) || v.length < 4) return no('field'); const t = typeOf(v[0], d); if (t === null || !doc_.itemOf(d, t)) return no('kind'); if (!Number.isInteger(v[1]) || !Number.isInteger(v[2]) || v[1] < 1 || v[2] < 1 || v[1] > W * 4 - 1 || v[2] > D * 4 - 1) return no('place'); const e = doc_.itemOf(d, t), r = (e.r || 0) * ((v[6] || 4) / 4), moved = !from || from[1] !== v[1] || from[2] !== v[2] || from[6] !== v[6]; if (moved && r > 0.3 && Math.abs(v[1] / 4 - 42) < 1.8 + r && v[2] / 4 < 4 + r) return no('gate'); return [t, ...v.slice(1, 7)]; };
  const has = (n) => Number.isInteger(n) && n >= 0 && n < items.length;
  if (op.t === 'item') { if (op.a === 'del') return has(op.n) ? { op, items: items.filter((_, i) => i !== op.n) } : no('none'); if (op.a !== 'put' && op.a !== 'set') return no('field'); if (op.a === 'set' && !has(op.n)) return no('none'); const q = rec(op.v, op.a === 'set' ? items[op.n] : null); if (!Array.isArray(q)) return q; return op.a === 'put' ? { op: { t: 'items', put: [q] }, items: [...items, q] } : { op: { t: 'items', set: [[op.n, q]] }, items: items.map((o, i) => (i === op.n ? q : o)) }; }
  if (strange(op, ['t', 'set', 'del', 'put']) !== null) return no('field'); const set = op.set || [], del = op.del || [], put = op.put || []; if (![set, del, put].every(Array.isArray)) return no('field'); const out = { t: 'items', set: [], del: [], put: [] }, l = items.slice();
  for (const s of set) { if (!Array.isArray(s) || !has(s[0])) return no('none'); const q = rec(s[1], items[s[0]]); if (!Array.isArray(q)) return q; out.set.push([s[0], q]); l[s[0]] = q; } for (const n of del) { if (!has(n)) return no('none'); out.del.push(n); } for (const v of put) { const q = rec(v, null); if (!Array.isArray(q)) return q; out.put.push(q); }
  return { op: out, items: l.filter((_, i) => !out.del.includes(i)).concat(out.put) };
}
/**
 * Change the own world. bundle = { label, by: 'hand' | 'creator' | 'test', ops }. dry: only work it out and answer with { slice, doc } as they would be.
 * { ok: true, id, budget, lost, slice?, doc? } or { ok: false, code, reason, at: number of the operation that failed }. All or nothing; one undo step.
 */
export function run(bundle, { dry = false } = {}) {
  let r; try { r = work(bundle, dry); } catch (err) { console.error('[own world] a change failed:', err); r = no('unknown', 'That change could not be made. Nothing was altered.'); } if (!r.ok && !dry) emit('creator:refused', { code: r.code, reason: r.reason }); return r;
}
function work(b, dry) {
  if (!plain(b) || strange(b, BUNDLE) !== null || !Array.isArray(b.ops) || !b.ops.length || (b.label !== undefined && typeof b.label !== 'string') || (b.by !== undefined && !BY.includes(b.by))) return no('field');
  if (b.ops.length > LIMIT.ops) return no('size'); let text = ''; try { text = JSON.stringify(b.ops); } catch (err) { return no('field'); } if (text.length > LIMIT.bundle) return no('size'); if (!home || !home.api.live) return no('closed'); if (inRoom()) return no('room'); if (newer || !home.canEdit()) return no('newer'); if (home.plot.inStroke) return no('closed');
  const label = cleanText(b.label || '', LIMIT.label) || 'a change', by = b.by || 'hand', before = count(home.plot, doc), landOps = b.ops.filter((o) => !isDocOp(o)).length, d = copyDoc(doc), was = doc, made = []; let items = home.plot.items, plot = null, one = null, lost = 0;
  const far = dry || landOps > 1; if (far) { scratchDoc = d; scratch ||= createPlot((i, j) => home.plot.base[j * 61 + i], { itemOf: (n) => doc_.itemOf(scratchDoc, n) }); const slice = home.plot.save(); slice.free = 1; scratch.readOnly = false; scratch.load(slice); plot = scratch; }
  for (let i = 0; i < b.ops.length; i++) {
    let op = b.ops[i]; if (!plain(op) || typeof op.t !== 'string') return no('unknown', '', i);
    if (isDocOp(op)) { const r = applyOp(d, op, { items }); if (!r.ok) return no(r.code, r.reason, i); if (r.n) made.push(r.n); continue; }
    if (isThing(op)) { const r = things(op, d, items); if (r.ok === false) return no(r.code, r.reason, i); const full = overLimit(count({ items: r.items }, d), before); if (full) return no(full.code, full.reason, i); op = r.op; items = r.items; }
    else if (op.t === 'many' || op.t === 'reset') return no('unknown', '', i);                   // parts of a bundle are written out, so that every one is counted
    if (!far) { one = { op, i }; continue; } const r = plot.apply(op); if (!r.ok && !r.same) return no(r.code || 'unknown', r.reason, i); if (r.code && b.ops.length > 1) return no(r.code, r.reason, i); lost += r.lost || 0; items = plot.items;
  }
  const full = overLimit(count({ items }, d), before); if (full) return no(full.code, full.reason, b.ops.length - 1); if (JSON.stringify(d).length > doc_.BYTES) return no('size');
  if (dry) return { ok: true, dry: true, label, by, slice: scratch.save(), doc: d, budget: count({ items }, d), lost, made };
  let r = { ok: true }; inRun = true; doc = d;                  // the plot asks itemOf while it works, so new designs must be known first
  try { if (one) { if (d.next !== was.next || isThing(one.op)) { /* free placing needs no pattern */ } r = home.apply(one.op); if (r.ok) lost = r.lost || 0; } else if (landOps) { const slice = plot.save(); slice.free = home.plot.free; slice.known = home.plot.save().known; r = home.take(slice, { label }); } } finally { inRun = false; if (!r.ok) doc = was; }
  if (!r.ok) return no(r.code || 'none', r.reason, one ? one.i : b.ops.length - 1); const docToo = JSON.stringify(d) !== JSON.stringify(was); if (!docToo) doc = was; const id = remember({ label, by, home: landOps > 0, before: docToo ? was : null, after: docToo ? d : null }); if (docToo) docChanged(was, landOps === 0);
  tell({ id, label, by, home: landOps > 0, doc: docToo }, was); return { ok: true, id, label, code: r.code || null, reason: r.code ? r.reason : null, lost, made, budget: budget() };
}
/** Show a finished state without keeping it, e.g. while a change grows into place. Call stage(null) to return to the record. */
export function stage(slice) { if (!home || !home.canEdit()) return no('closed'); inRun = true; try { return home.take(slice, { stage: true }); } finally { inRun = false; } }

// ---------- the one undo line ----------
function remember(e) { const id = nextId++; history.push({ id, ...e }); if (history.length > 40) history.shift(); ahead = []; return id; }
function docChanged(was, alone) { dirtyT = 2; if (was.designs !== doc.designs) { safe('draw', 'rebuild', { items: true }); if (alone && home) home.api.rebuildColliders(); } if (was.creatures !== doc.creatures) safe('creatures', 'sync'); safe('mood', 'changed'); }
function tell(e, was) { const a = JSON.stringify, looks = Object.keys({ ...was.look, ...doc.look }).filter((h) => a(was.look[h]) !== a(doc.look[h])), old = new Map(was.creatures.map((r) => [r[0], r])); emit('creator:changed', { ...e, creatures: doc.creatures.filter((r) => old.get(r[0]) !== r).map((r) => r[0]), looks }); if (home) home.touched(); }
function step(from, to, back) {
  if (!home || !home.canEdit() || home.plot.inStroke || inRoom() || !from.length) return false; const e = from.pop(), was = doc; if (e.before) doc = back ? e.before : e.after; inRun = true; try { if (e.home) (back ? home.undoOwn : home.redoOwn)(); } finally { inRun = false; }
  to.push(e); if (e.before) docChanged(was, !e.home); tell({ id: e.id, label: e.label, by: e.by, home: e.home, doc: !!e.before, undone: back }, was); return true;
}
export const undo = () => step(history, ahead, true), redo = () => step(ahead, history, false);
/** Back to how it was before change `id`. Returns the number of steps taken. */
export function undoTo(id) { if (!history.some((e) => e.id === id)) return 0; let n = 0; while (history.some((e) => e.id === id) && undo()) n++; return n; }

// ---------- save ----------
function read(key) { try { const t = window.localStorage.getItem(key); return t && t.length <= doc_.BYTES * 2 ? JSON.parse(t) : null; } catch (err) { return null; } }
function load() {
  const v = doc_.validate(read(KEY)); doc = v.doc; newer = v.newer; if (v.dropped.length) { console.warn('[own world] repaired the saved world:', v.dropped.slice(0, 12).join(', ')); try { const t = window.localStorage.getItem(KEY); if (t && !window.localStorage.getItem(BACKUP)) window.localStorage.setItem(BACKUP, t); } catch (err) { /* no room for a copy */ } }
}
/** Write the document now if it has changed. */
export function flush() { if (G.accountDeleted || !(dirtyT > 0) || newer) return; dirtyT = 0; try { window.localStorage.setItem(KEY, JSON.stringify(doc)); toldFull = false; } catch (err) { if (!toldFull) { toldFull = true; emit('toast', { text: 'This browser could not save the newest changes to your world.', kind: 'warn' }); } } }
function begin(e) {
  if (e && e.isNew) { try { const t = window.localStorage.getItem(KEY); if (t) { window.localStorage.setItem(BACKUP, t); window.localStorage.removeItem(KEY); } } catch (err) { /* storage is blocked */ } doc = emptyDoc(); newer = false; } history = []; ahead = []; if (home && home.plot) for (const q of home.plot.items) if (q[0] >= OWN && q[0] - OWN >= doc.next) doc.next = q[0] - OWN + 1;      // a number still used by a thing whose design is lost is never given to another
  const w = (G.world.ownWorld = plain(G.world.ownWorld) ? G.world.ownWorld : { back: null, met: 0 }); if (!Array.isArray(w.back) || w.back.length !== 3 || !w.back.every(Number.isFinite)) w.back = null; if (!Number.isInteger(w.met)) w.met = 0;
  setInside(false); safe('creatures', 'clear'); safe('draw', 'rebuild', { items: true }); safe('mood', 'changed');
}

// ---------- coming and going ----------
export function enter() {
  const c = canEnter(); if (!c.ok) { emit('toast', { text: c.reason, kind: 'warn' }); return c; } const p = G.player.pos, w = G.world.ownWorld; if (!home.owns(p.x, p.z, 8)) w.back = [p.x, p.z, G.player.yaw || 0].map((v) => Math.round(v * 100) / 100); if (!home.plot.free) home.setFree(1); home.visit(false); if (home.api.freeAt(home.GATE.x, home.GATE.z + 4.4)) G.sys.player.teleport(home.GATE.x, home.GATE.z + 4.4, home.GATE.yaw); emit('save:request', {}); return c;
}
/** Back to the exact place the hero came from, or to the village. */
export function leave() {
  if (!home) return false; home.closeTending(); const w = G.world.ownWorld || {}, s = WORLD.spawn, b = w.back; w.back = null; if (b && home.api.freeAt(b[0], b[1])) G.sys.player.teleport(b[0], b[1], b[2]); else G.sys.player.teleport(s.x, s.z, s.yaw); setInside(false); return true;
}
function setInside(v) {
  if (v === inside) return; inside = v; emit('creator:inside', { inside }); safe('bar', 'show', v); if (v && !(G.world.ownWorld.met & 1)) { G.world.ownWorld.met |= 1; if (!home.plot.free) home.setFree(1); emit('toast', { text: 'This meadow is yours. Bring anything you like. Nothing here can hurt the island.', kind: 'quest' }); }
}
function watch() { const p = G.player.pos, on_ = G.mode !== 'title' && G.mode !== 'boot' && !home.visiting && home.api.live && !inRoom() && (home.tending || home.owns(p.x, p.z, inside ? 2 : 0)); setInside(!!on_); }

// ---------- what can be brought ----------
let made = null, madeFor = null;
/** Everything the Bring panel offers and an assistant may name: { tab, id, name, group, words, kind: 'design' | 'mine' | 'item' | 'creature' | 'scene', cost: { draws, tris } | null }. */
export function entries() {
  if (made && madeFor === doc.designs && made.parts === (home ? home.parts().length : 0)) return made; const l = [], decor = home && home.part('decor');
  if (decor && decor.rebuild) for (const e of ITEMS_HOME) l.push({ tab: 'things', id: 'item:' + e.id, name: e.name, group: CATS.get(e.cat || e.group) || 'Things', words: (Array.isArray(e.words) ? e.words.join(' ') : e.words || '') + ' ' + (e.cat || e.group || ''), kind: 'item', ref: e.id, type: e.type, cost: null });
  if (home && home.part('house') && home.part('house').rebuild) for (const h of catalog.HOMES || []) l.push({ tab: 'homes', id: 'home:' + h.id, name: h.name + ' · 16 wood', group: 'Homes', words: 'house home hut build', kind: 'home', ref: h.id, cost: null });
  for (const s of STARTERS) l.push({ tab: 'things', id: 'design:' + s.id, name: s.name, group: s.group, words: s.words, kind: 'design', ref: s.id, cost: { draws: 2, tris: facts(s.object).tris } });
  for (const k of KINDS) l.push({ tab: 'company', id: 'creature:' + k.id, name: k.name, group: k.group, words: k.words, kind: 'creature', ref: k.id, cost: { draws: k.draws, tris: k.tris } });
  for (const s of SCENES) l.push({ tab: 'scenes', id: 'scene:' + s.id, name: s.name, group: 'Scenes', words: s.words, kind: 'scene', ref: s.id, cost: null });
  for (const id of Object.keys(doc.designs)) { const o = doc.designs[id].object; l.push({ tab: 'mine', id: 'my:' + id, name: o.name, group: 'Mine', words: id.replace(/_/g, ' '), kind: 'mine', ref: id, cost: { draws: 2, tris: facts(o).tris } }); }
  l.parts = home ? home.parts().length : 0; made = l; madeFor = doc.designs; return l;
}
const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Every typed word must begin a word of the entry. */
export function search(text) { const want = fold(cleanText(String(text || ''), 60)).split(/[^a-z0-9]+/).filter(Boolean); return want.length ? entries().filter((e) => { const have = fold(e.name + ' ' + e.group + ' ' + e.words).split(/[^a-z0-9]+/); return want.every((w) => have.some((h) => h.startsWith(w))); }) : entries(); }
/** The operations that put an entry at a lot place (quarter metres). opts: { rot 0-15, size4, manner }. */
export function opsFor(entry, x4, z4, { rot = 0, size4 = 4, manner = 0 } = {}) {
  const thing = (type, x, z, r) => (size4 === 4 ? [type, x, z, r, 0, 0] : [type, x, z, r, 0, 0, size4]);
  const need = (id, out) => { const s = starter(id); let key = id; const have = doc.designs[key]; if (have && JSON.stringify(have.object) !== JSON.stringify(doc_starter(s))) { key = Object.keys(doc.designs).find((k) => JSON.stringify(doc.designs[k].object) === JSON.stringify(doc_starter(s))) || id + '_first'; } if (!doc.designs[key] && !out.some((o) => o.t === 'design' && o.id === key)) out.push({ t: 'design', a: 'put', id: key, v: s.object }); return 'my:' + key; };
  if (entry.kind === 'mine') return [{ t: 'items', put: [thing('my:' + entry.ref, x4, z4, rot)] }]; if (entry.kind === 'item') return [{ t: 'items', put: [thing(entry.ref, x4, z4, rot)] }]; if (entry.kind === 'design') { const ops = [], t = need(entry.ref, ops); return [...ops, { t: 'items', put: [thing(t, x4, z4, rot)] }]; }
  if (entry.kind === 'home') { const v = catalog.HOMES.find((h) => h.id === entry.ref).v; return [{ t: 'house', a: 'put', v: { ...v, x: Math.round(x4 / 4), z: Math.round(z4 / 4), q: (rot >> 2) & 3 } }]; }
  if (entry.kind === 'creature') { const k = kindOf(entry.ref), m = k.spar ? manner : 0; return [{ t: 'creature', a: 'put', v: [0, k.id, x4, z4, m, m ? 4 : Math.max(3, Math.min(6, size4)), rot] }]; }
  const s = SCENES.find((q) => q.id === entry.ref), ops = [], put = [], a = rot * Math.PI / 8, c = Math.cos(a), n = Math.sin(a), at = (x, z) => [x4 + Math.round((x * c + z * n) * 4), z4 + Math.round((z * c - x * n) * 4)]; for (const [id, x, z, r] of s.things) { const t = need(id, ops), p = at(x, z); put.push([t, p[0], p[1], (r + rot) % 16, 0, 0]); } ops.push({ t: 'items', put }); for (const [k, x, z, m] of s.company) { const p = at(x, z); ops.push({ t: 'creature', a: 'put', v: [0, k, p[0], p[1], m, 4, rot] }); } return ops;
}
const cleaned = new Map(); function doc_starter(s) { if (!cleaned.has(s.id)) { const d = emptyDoc(); applyOp(d, { t: 'design', a: 'put', id: s.id, v: s.object }); cleaned.set(s.id, d.designs[s.id].object); } return cleaned.get(s.id); }
/** The clean object of a starter or of one of the player's designs, for pictures and ghosts. */
export const shapeOf = (entry) => (entry.kind === 'design' ? doc_starter(starter(entry.ref)) : entry.kind === 'mine' && doc.designs[entry.ref] ? doc.designs[entry.ref].object : null);

// ---------- windows ----------
const openHome = () => { if (home.tending) return true; const c = canEnter(); if (!c.ok) { emit('toast', { text: c.reason, kind: 'warn' }); return false; } const p = G.player.pos; if (!home.owns(p.x, p.z)) enter(); if (!home.plot.free) home.setFree(1); return home.openTending(home.owns(p.x, p.z) ? undefined : { x: -14, z: 402 }); };
export function openBring(tab, text) { if (!mods.bring || !home || !openHome()) return false; safe('bring', 'open', tab, text); return true; }
export function hold(id) { const e = entries().find((q) => q.id === id); if (!e || !mods.bring || !home || !openHome()) return false; safe('bring', 'hold', e); return true; }
const holdEntry = (e, opts) => safe('bring', 'hold', e, opts);
/** The Creator's files announce themselves: provide('panel', fn(tab)), provide('wardrobe', fn(heroId)). Until then their buttons stay hidden. */
export function provide(name, fn) { hooks[name] = fn; safe('bar', 'paint'); }
export const has = (name) => !!hooks[name];
export const openCreator = (tab) => (hooks.panel ? hooks.panel(tab) : false), openWardrobe = (hero) => (hooks.wardrobe ? hooks.wardrobe(hero) : false);
/** For the tutorial only: a creature that is shown but never recorded. handle: { alive, enemy, remove() } or null. */
export const guest = (kind, x4, z4, opts) => safe('creatures', 'guest', kind, x4, z4, opts || {}) || null;

// ---------- life cycle ----------
export async function init(c) {
  ctx = c; home = G.sys.home || null; load();
  if (home) {
    const api = { ctx, home: home.api, own: self, G };
    const first = ['draw', 'creatures', 'mood', 'bar', 'bring', 'hand'].map(name => './' + name + '.js');
    // Download together but register in order. The later modules need undo.
    const paths = first.concat(MORE);
    const parts = await Promise.allSettled(paths.map(path => import(path)));
    for (const [i, path] of paths.entries()) {
      if (i === first.length) home.setUndo({ undo, redo, canUndo, canRedo });
      const part = parts[i];
      if (part.status === 'rejected') { console.error('[own world] ' + path + ' not available:', part.reason); continue; }
      try {
        const m = part.value;
        if (m.init) await m.init(api);
        mods[path.split('/').pop().slice(0, -3)] = m;
      } catch (err) { console.error('[own world] ' + path + ' not available:', err); }
    }
  }
  on('home:edit', (e) => { if (inRun) return; remember({ label: (e && e.label) || 'land', by: 'hand', home: true, before: null, after: null }); tell({ id: nextId - 1, label: (e && e.label) || 'land', by: 'hand', home: true, doc: false }, doc); });
  on('game:start', begin); on('save:request', () => { if (dirtyT > 0) flush(); }); window.addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); }); on('mode:changed', () => { if (G.mode === 'title' || G.mode === 'boot') { flush(); setInside(false); safe('creatures', 'clear'); safe('mood', 'off'); } });
  ready = true; return true;
}
/** main.js calls this once G.sys.homemade is set. The homestead may have started before us: bring its picture up to date. */
export function join(startEvent) {
  if (!home) return;
  if (mods.draw) home.attach('own', { rebuild: mods.draw.rebuild, colliders: mods.draw.colliders, update: mods.draw.update, setLive: mods.draw.setLive });
  // A late download must preserve the same new-game reset as game:start.
  if (G.mode !== 'title' && G.mode !== 'boot' && G.world) begin(startEvent || { isNew: false });
}
export function update(dt) { if (dirtyT > 0) { dirtyT -= dt; if (dirtyT <= 0) { dirtyT = 1e-6; flush(); } } if (!home) return; watch(); bout = inside && !!safe('creatures', 'fighting'); for (const name in mods) if (name !== 'draw') safe(name, 'update', dt, inside); }
export const status = () => ({ ready, inside, newer, home: !!home, bout, parts: Object.keys(mods), failed: Object.keys(failed), undo: history.length, redo: ahead.length, creatures: doc.creatures.length, designs: Object.keys(doc.designs).length, bytes: JSON.stringify(doc).length, budget: budget(), unsaved: dirtyT > 0, live: safe('creatures', 'status'), draw: safe('draw', 'stats'), mood: G.env.show || null });
const self = { facts, drawnOf, holdEntry, run, undo, redo, undoTo, canUndo, canRedo, budget, entries, search, opsFor, shapeOf, itemOf, objectOf, build, enter, leave, canEnter, openBring, openCreator, openWardrobe, hold, provide, has, guest, stage, status, history: list, get doc() { return doc; }, get inside() { return inside; } };
