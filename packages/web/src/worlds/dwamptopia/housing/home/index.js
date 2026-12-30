// =============================================================================
// World — home/index.js
// Lamplea, the homestead south of the village (HOME.md). The one door between the game and src/home/: reachable as G.sys.home.
// The plot (plot.js) is the truth, land.js draws it, tend.js is the shaping view, and the files named in catalog.js add houses, things and life.
// =============================================================================
import { itemCount, removeItem, G, C, HOME_LOT, TERRAIN, heightAt, slopeAt, on, emit } from '../../../../core.js';
import * as world from '../../geography/world.js';
import * as climb from '../../../../mechanics/climb/index.js';
import * as stage from '../../../../rendering/environment/stage.js';
import { createPlot, houseHalf, W, D, WHY } from './plot.js';
import { MODULES } from './catalog.js';
import * as land from './land.js';
import * as tend from './tend.js';

const X0 = HOME_LOT.x0, Z0 = HOME_LOT.z0, X1 = HOME_LOT.x1, Z1 = HOME_LOT.z1;
export const GATE = { x: -6, z: 379.4, yaw: 0 };              // just outside the lot, facing in
export { land, HOME_LOT };
export let tending = false, ready = false, plot = null;
/** Somebody else's house stands on the lot now (src/visit/): their name, or ''. Nothing can be changed then. */
export let visiting = '';
/** The point the tending view looks at (world metres); light and shadows follow it. */
export const focus = { x: -12, y: 12, z: 400 };
let ctx = null, live = false, shown = false, mods = [], newer = false, saveT = 0, post = null, shownPlot = null;
let router = null;                                            // the one undo line of the own world (src/buildings/creator/), when it is loaded
const natural = (x, z) => heightAt(x, z);                     // only called while no patch is set

// ---------- colliders: circles and boxes in a coarse grid ----------
const CS = 4, GX = Math.ceil((X1 - X0) / CS) + 2, GZ = Math.ceil((Z1 - Z0) / CS) + 2; let shapes = [], grid = Array.from({ length: GX * GZ }, () => []);
const OPEN = { lo: -Infinity, top: Infinity, kind: 'thing' };
const add = {
  // t: heights for feet and hands { lo, top, kind, ridge, rise } in world metres (climb/solids.js); without it nobody gets over
  circle(x, z, r, ref = null, t = null) { put({ x, z, r, ref, ...OPEN, ...t }, r); }, box(x, z, hx, hz, ry = 0, ref = null, t = null) { put({ x, z, hx, hz, c: Math.cos(ry), s: Math.sin(ry), ref, ...OPEN, ...t }, Math.hypot(hx, hz)); },
};
function put(q, reach) { shapes.push(q); const R = reach + 1; for (let j = gridAt(q.z - R - Z0, GZ); j <= gridAt(q.z + R - Z0, GZ); j++) for (let i = gridAt(q.x - R - X0, GX); i <= gridAt(q.x + R - X0, GX); i++) grid[j * GX + i].push(q); }
const gridAt = (v, n) => { const k = Math.floor(v / CS) + 1; return k < 0 ? 0 : k >= n ? n - 1 : k; };
climb.addSource({ near(x, z, r, visit) { if (!shown || x < X0 - 3 || x > X1 + 3 || z < Z0 - 3 || z > Z1 + 3) return; for (let j = gridAt(z - r - Z0, GZ); j <= gridAt(z + r - Z0, GZ); j++) for (let i = gridAt(x - r - X0, GX); i <= gridAt(x + r - X0, GX); i++) for (const q of grid[j * GX + i]) if (!q.inside || !inHouse()) visit(q); } });   // the roof is lifted off while the hero is inside
const inHouse = () => { const h = part('house'); return !!(h && h.active); };
function rebuildColliders() {
  shapes = []; for (const g of grid) g.length = 0; land.gateSolids(add);
  plot.wild.forEach((q, n) => { if (q.r && plot.wildShown(n)) add.circle(X0 + q.x, Z0 + q.z, q.r, 'wild', { kind: 'plant' }); });
  for (const m of mods) if (m.colliders) safe(m, 'colliders', add);
}
/** Push a circle out of everything solid on the lot. The hook world.resolveCircle asks. */
export function collide(x, z, r, out) {
  if (!shown || x < X0 - 2 || x > X1 + 2 || z < Z0 - 2 || z > Z1 + 2) return false; const list = grid[gridAt(z - Z0, GZ) * GX + gridAt(x - X0, GX)]; let px = x, pz = z, hit = false; if (r > 1) r = 1;
  for (let n = 0; n < list.length; n++) { const q = list[n]; let dx = px - q.x, dz = pz - q.z;
    if (q.high) continue; if (q.r !== undefined) { const rr = r + q.r, d2 = dx * dx + dz * dz; if (d2 >= rr * rr) continue; const d = Math.sqrt(d2); if (d > 1e-4) { px = q.x + dx / d * rr; pz = q.z + dz / d * rr; } else px += rr; hit = true; continue; }
    let lx = dx * q.c - dz * q.s, lz = dx * q.s + dz * q.c; const qx = lx < -q.hx ? -q.hx : lx > q.hx ? q.hx : lx, qz = lz < -q.hz ? -q.hz : lz > q.hz ? q.hz : lz, ex = lx - qx, ez = lz - qz, d2 = ex * ex + ez * ez; if (d2 >= r * r) continue;
    if (d2 > 1e-8) { const d = Math.sqrt(d2), f = (r - d) / d; lx += ex * f; lz += ez * f; } else if (q.hx - Math.abs(lx) < q.hz - Math.abs(lz)) lx = (lx < 0 ? -1 : 1) * (q.hx + r); else lz = (lz < 0 ? -1 : 1) * (q.hz + r);
    px = q.x + lx * q.c + lz * q.s; pz = q.z - lx * q.s + lz * q.c; hit = true; }
  if (hit) { out.x = px; out.z = pz; } return hit;
}

// ---------- modules by HOMES ----------
function safe(m, fn, a, b) { try { return m[fn](a, b); } catch (err) { if (!m.failed[fn]) { m.failed[fn] = true; console.error('[home] ' + m.name + '.' + fn + ' failed:', err); } return undefined; } }
const each = (fn, a, b) => { for (const m of mods) if (m[fn]) safe(m, fn, a, b); };
/** The loaded module of that file name, e.g. part('house'), or null. */
export const part = (name) => mods.find((m) => m.name === name) || null;
export const parts = () => mods;
/** Another module that draws or blocks something on the lot joins here (same calls as house.js and decor.js). */
export function attach(name, m) { const w = { ...m, name, failed: {} }; mods.push(w); if (live) { rebuildColliders(); if (w.rebuild) safe(w, 'rebuild', { all: true, land: null, houses: [], items: true, wild: true }); } return w; }

// ---------- questions ----------
export const owns = (x, z, pad = 0) => x >= X0 - pad && x <= X1 + pad && z >= Z0 - pad && z <= Z1 + pad;
export function waterAt(x, z) { return shown && x >= X0 && x <= X1 && z >= Z0 && z <= Z1 ? plot.waterAt(x - X0, z - Z0) : 0; }
export function slimeSpot(s, out) { if (!shown || tending) return false; for (const m of mods) if (m.slimeSpot && safe(m, 'slimeSpot', s, out)) return true; return false; }
export const mapMark = () => (ready ? { x: GATE.x, z: 381, name: 'Lamplea', icon: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#2a2440" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M12 21v-9" /><path d="M12 13C7 13 5 9 5 5c5 0 7 3 7 8z" fill="#8fd08a"/><path d="M12 11c0-5 3-7 7-7 0 5-3 7-7 7z" fill="#ffc83a"/></svg>' } : null);
export const canEdit = () => live && !newer && !plot.readOnly;
export function status() { return { ready, live, shown, tending, newer, readOnly: plot.readOnly, rev: plot.rev, water: { cells: plot.water.cells, levels: plot.water.levels.length, falls: plot.water.falls.length }, houses: plot.houses.length, items: plot.items.length, undo: plot.canUndo, redo: plot.canRedo, solids: shapes.length, bytes: G.world && G.world.home ? JSON.stringify(G.world.home).length : 0, land: { ...land.stats, ...land.debug() }, modules: mods.map((m) => m.name) }; }

// ---------- changes ----------
/** Bring picture, obstacles and hero up to date. change comes from the plot. */
function follow(change) { land.rebuild(change); rebuildColliders(); each('rebuild', change); keepHeroFree(); tend.changed(); emit('home:changed', change); }
/** One plain-data operation (plot.js lists them; x and z are lot metres). { ok, reason, code, lost } */
/** Walls, floors and ramps the player raised here (src/worlds/dwamptopia/housing/raise/) keep their ground: a change that would move it is refused. */
function underRaised(op) {
  const at = G.sys.raise && G.sys.raise.raisedAt; if (!at) return null; const hit = (x, z, r) => at(X0 + x, Z0 + z, r);
  const along = (l, r) => l.some((p, n) => { const q = l[n + 1] || p, k = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1])) || 1; for (let i = 0; i <= k; i++) if (hit(p[0] + (q[0] - p[0]) * i / k, p[1] + (q[1] - p[1]) * i / k, r)) return true; return false; });
  let on = false; switch (op.t) {
    case 'lift': case 'shelf': case 'ease': case 'natural': case 'pool': on = hit(+op.x, +op.z, Math.min(12, +op.r || 0.5) + 0.5); break;
    case 'slope': on = !!op.a && !!op.b && along([op.a, op.b], (+op.w || 3) / 2 + 0.5); break;
    case 'brook': on = Array.isArray(op.pts) && op.pts.length > 0 && along(op.pts, (+op.w || 2) / 2 + 0.5); break;
    case 'fall': on = hit(+op.x, +op.z, (+op.n || 3) / 2 + 0.5); break;
    case 'house': {
      const v = op.v; if (!v || op.a === 'del' || !['x', 'z', 'q', 'w', 'd'].some((k) => v[k] !== undefined)) break; const h = { ...(plot.houses.find((q) => q.i === op.i) || {}), ...v }, e = houseHalf(h);
      for (let j = -e.hz - 1; j <= e.hz + 1 && !on; j++) for (let i = -e.hx - 1; i <= e.hx + 1 && !on; i++) on = hit(h.x + i, h.z + j, 0.5);
    }
  }
  return on ? 'raised' : null;
}
// A new building consumes lumber even with all patterns unlocked. Undo and redo
// replay the paid edit without creating another copy or returning lumber.
const roofs = items => (items || []).filter(q => q[0] >= 118 && q[0] <= 120).length;
function lumber(op) {
  if (op.t === 'many') return op.ops.reduce((sum, part) => sum + lumber(part), 0);
  if (op.t === 'items') return 4 * roofs(op.put);
  return op.t === 'house' && op.a !== 'set' && op.a !== 'del' ? 16 : 0;
}
const needWood = cost => ({ok:false, code:'wood', reason:'Gather '+cost+' wood to build this. You have '+itemCount('wood')+'.'});
export function apply(op) {
  if (!canEdit()) return { ok: false, reason: newer ? 'This homestead was kept by a newer version of the game.' : WHY.closed }; const cost = lumber(op);
  if (cost > itemCount('wood')) return needWood(cost);
  const r = plot.apply(op); if (r.ok) { if (cost) removeItem('wood', cost); follow(r.change); if (r.lost) emit('toast', { text: (r.dry ? 'Put away to make room: ' : 'The water carried off ') + (r.lost === 1 ? 'one thing' : r.lost + ' things') + '. Undo brings it back.', kind: 'info' }); if (!plot.inStroke) { keep(); emit('home:edit', { label: op.t }); } } return r;
}
/** Take over a whole slice while playing, as one undo step (MCP.md P8, CREATOR.md). stage: only show it, neither saved nor an undo step. */
export function take(slice, { stage = false, label = '' } = {}) {
  if (!canEdit() || plot.inStroke) return { ok: false, code: 'closed', reason: WHY.closed }; const v = plot.validate(slice); if (v.newer || v.dropped.length) return { ok: false, code: 'invalid', reason: 'That does not fit this meadow.', dropped: v.dropped };
  const cost = stage ? 0 : 16 * Math.max(0, v.data.houses.length - plot.houses.length) + 4 * Math.max(0, roofs(v.data.items) - roofs(plot.items));
  if (cost > itemCount('wood')) return needWood(cost);
  const r = plot.take(v.data, { step: !stage }); if (!r.change) return { ok: false, code: 'levels', reason: WHY.levels }; if (cost) removeItem('wood',cost); follow(r.change); if (!stage) { keep(); emit('home:edit', { label }); } return { ok: true, change: r.change };
}
export function beginStroke() { if (canEdit()) plot.begin(); }
export function endStroke() { if (plot.inStroke) { const any = plot.end(); if (any) { keep(); emit('home:edit', { label: 'stroke' }); } return any; } return false; }
/** The one undo line of land and own world: router = { undo, redo, canUndo, canRedo } answers first; undoOwn and redoOwn are the plot's own steps. */
export function setUndo(r) { router = r; }
export const undoOwn = () => step(plot.undo), redoOwn = () => step(plot.redo);
export function undo() { return router ? router.undo() : undoOwn(); }
export function redo() { return router ? router.redo() : redoOwn(); }
export const canUndo = () => !!(router ? router.canUndo() : plot.canUndo), canRedo = () => !!(router ? router.canRedo() : plot.canRedo);
/** Something on the lot changed that the plot does not hold (creatures, mood): refresh the bar. */
export const touched = () => tend.changed();
function step(f) { if (!canEdit() || plot.inStroke) return false; const c = f(); if (!c) return false; follow(c); keep(); return true; }
/** Remember that a pattern is known, or switch free build on or off. */
export function learn(id) { if (canEdit()) { plot.learn(id); keep(); } }
export function setFree(v) { if (canEdit()) { plot.free = v; keep(); emit('home:changed', { all: false, land: null, houses: [], items: false }); } }
export function note(bit) { const had = (plot.met & bit) !== 0; if (!had && canEdit()) { plot.met |= bit; keep(); } return had; }
/** Put the current state into the save object; the game writes it to storage at most every two seconds. */
function keep() { if (!canEdit() || shownPlot) return; G.world.home = plot.save(); saveT = 0.4; }

// ---------- the hero ----------
let more = null;
/** One more set of solid things beside the lot's own: fn(x, z, r, out) as in world.setExtraColliders (things on shared land, src/buildings/construction/things.js). */
export const setMoreColliders = (fn) => { more = fn; };
const _free = { x: 0, z: 0, hit: false };
const freeAt = (x, z) => { world.resolveCircle(x, z, C.HERO_RADIUS, _free); return Math.hypot(_free.x - x, _free.z - z) <= 0.05; };
/** Never inside ground, a wall or a rock: lift, step aside within 6 m, or go to the gate. */
export function keepHeroFree() {
  const p = G.player.pos; if (!shown || G.mode === 'title' || !owns(p.x, p.z, 1)) return; const y = heightAt(p.x, p.z); if (p.y < y) { p.y = y; if (G.player.vel.y < 0) G.player.vel.y = 0; } if (freeAt(p.x, p.z)) return;
  for (let r = 0.5; r <= 6; r += 0.5) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (freeAt(x, z) && slopeAt(x, z) < C.MAX_WALK_SLOPE && waterAt(x, z) < 0.4) { G.sys.player.teleport(x, z); return; } } stepOut();
}
/** Always works: the hero stands outside the gate. */
export function stepOut() { closeTending(); G.sys.player.teleport(GATE.x, GATE.z, GATE.yaw); }

// ---------- tending ----------
export function openTending(at) { if (tending || !live || G.mode !== 'play') return false; if (visiting) { emit('toast', { text: 'This is the home of ' + visiting + '. Only they can change it.', kind: 'info' }); return false; } if (newer) { emit('toast', { text: 'This homestead was kept by a newer version of the game. It is safe, and waits for that version.', kind: 'warn' }); return false; } const p = at || G.player.pos; focus.x = p.x; focus.z = p.z; if (!owns(focus.x, focus.z)) { focus.x = -10; focus.z = 396; } tending = true; if (post) post.enabled = false; try { tend.open(); } catch (err) { console.error('[home] tending failed to open:', err); closeTending(); return false; } each('tending', true); return true; }
export function closeTending() { if (!tending) return; tending = false; if (post) post.enabled = true; try { tend.close(); } catch (err) { console.error('[home] tending failed to close:', err); G.uiHold = false; } endStroke(); each('tending', false); keepHeroFree(); if (G.mode === 'play') G.sys.player.teleport(G.player.pos.x, G.player.pos.z); }
export const registerTool = tend.registerTool;
/** From the Try things panel: go to the gate, and with build also open every pattern and the tending view. */
export function visit(build) { if (!live) return false; closeTending();  G.sys.player.teleport(GATE.x, GATE.z, GATE.yaw); if (build) { if (!plot.free) setFree(true); return openTending({ x: -14, z: 402 }); } return true; }

// ---------- showing the land, and giving the lot back ----------
const patch = { x0: X0, z0: Z0, x1: X1, z1: Z1, at: (x, z) => plot.heightAt(x - X0, z - Z0), waterAt: (x, z) => plot.waterAt(x - X0, z - Z0) };
function setShown(v) { if (v === shown) return; shown = v; TERRAIN.patch = v ? patch : null; world.cutTerrain(v ? HOME_LOT : null); land.setLive(v); each('setLive', v); }
/** Draw another lot (a plain snapshot, as saved) without touching the player's own; show(null) returns to theirs. For co-op visits later. */
export function show(snapshot, opts = {}) {
  closeTending(); if (snapshot) { const v = plot.validate(snapshot); if (v.newer) return false; visiting = String(opts.name || 'a friend'); shownPlot ||= plot.save(); plot.readOnly = false; plot.load(v.data); plot.readOnly = opts.readOnly !== false; } else { visiting = ''; if (!shownPlot) return false; plot.readOnly = false; plot.load(shownPlot); shownPlot = null; } follow({ all: true, land: null, houses: plot.houses.map((h) => h.i), items: true, wild: true }); return true;
}
function loadSave() {
  const raw = G.world.home, v = plot.validate(raw); newer = v.newer; shownPlot = null; visiting = ''; plot.readOnly = false; const dropped = v.dropped.concat(plot.load(v.data));
  if (dropped.length) { console.warn('[home] repaired the saved homestead:', dropped.slice(0, 12).join(', ')); try { const t = JSON.stringify(raw); if (!G.world.homeBak && t && t.length <= 32000) G.world.homeBak = JSON.parse(t); } catch (err) { /* unreadable: nothing to keep */ } }
  plot.readOnly = newer; if (!newer) G.world.home = plot.save();
}
function start() {
  live = true; try { loadSave(); } catch (err) { console.error('[home] save not readable, starting with a natural lot:', err); newer = true; plot.readOnly = false; plot.load(plot.validate(null).data); plot.readOnly = true; }
  setShown(true); follow({ all: true, land: null, houses: plot.houses.map((h) => h.i), items: true, wild: true });
  if (post) post.y = heightAt(land.POST.x, land.POST.z); post = { id: 'home_post', kind: 'home', x: land.POST.x, y: heightAt(land.POST.x, land.POST.z), z: land.POST.z, radius: 1.4, prompt: 'Tend', label: 'Tending Post', enabled: true, auto: false, obj: null, ref: null, _m: null, use: () => openTending({ x: -10, z: 396 }) };
  G.interactables.push(post);
}

// ---------- life cycle ----------
export async function init(c) {
  ctx = { ...c, world, stage, home: null }; TERRAIN.patch = null; plot = createPlot((x, z) => natural(X0 + x, Z0 + z), { itemOf: (n) => (G.sys.homemade ? G.sys.homemade.itemOf(n) : null) }); plot.setGuard(underRaised);
  try { land.init(ctx, plot, natural); tend.init(ctx, api); } catch (err) { console.error('[home] not available:', err); undoInit(); return false; }
  const parts = await Promise.allSettled(MODULES.map(path => import(path)));
  for (const [index, path] of MODULES.entries()) {
    const part = parts[index];
    if (part.status === 'rejected') { console.error('[home] ' + path + ' not available:', part.reason); continue; }
    try { const m = part.value, name = path.replace(/^.*\/|\.js$/g, ''), w = { name, failed: {} }; for (const k of Object.keys(m)) if (typeof m[k] === 'function') w[k] = m[k]; if (w.init) w.init(api, ctx); mods.push(w); } catch (err) { console.error('[home] ' + path + ' not available:', err); } }
  world.setExtraColliders((x, z, r, o) => { const hit = collide(x, z, r, o); return more === null ? hit : hit ? (more(o.x, o.z, r, o), true) : more(x, z, r, o); }); on('game:start', start);
  on('mode:changed', () => { if (G.mode === 'title' || G.mode === 'boot') { closeTending(); live = false; setShown(false); } else if (G.mode !== 'play') closeTending(); });
  on('area:entered', (e) => { if (e && e.id === 'lanternrest' && live && !newer && !note(1)) emit('toast', { text: 'The old dwamp meadow south of the village has no keeper.', kind: 'quest' }); });
  on('player:hurt', () => closeTending());
  window.addEventListener('keydown', (e) => { if (e.code !== 'KeyI' || !e.shiftKey || e.repeat || e.metaKey || e.ctrlKey || e.altKey || tending || G.mode !== 'play' || G.uiHold || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target && e.target.tagName)) return; const p = G.player.pos; if (live && owns(p.x, p.z)) openTending(); });
  ready = true; return true;
}
/** main.js calls this once G.sys.home is set: when the files arrived after the game had started, begin now. */
export function join() { if (!live && G.mode !== 'title' && G.mode !== 'boot' && G.world) start(); }
function undoInit() { try { land.setLive(false); land.group.removeFromParent(); world.cutTerrain(null); TERRAIN.patch = null; } catch (err) { /* already gone */ } }
let hp = -1;
export function input(dt) { if (tending) tend.input(dt); }
export function update(dt) {
  if (!live) return; if (saveT > 0) { saveT -= dt; if (saveT <= 0) emit('save:request', {}); }
  if (tending) { const h = G.party.heroes[G.party.members[G.party.active]], now = h ? h.hp : 0; if (hp >= 0 && now < hp) { hp = -1; closeTending(); emit('toast', { text: 'You were hit, so you stopped tending.', kind: 'warn' }); } else hp = now; } else hp = -1;
  const p = tending ? focus : G.player.pos; G.env.falls = shown ? land.fallLevel(p.x, p.z) : 0; land.update(dt, tending); each('update', dt); if (tending) tend.update(dt);
}
export function camera(dt) { return tending ? tend.camera(dt) : false; }

/** What tend.js and the modules get. Live values are getters. Lot metres = world metres minus HOME_LOT.x0 / z0. */
export const api = {
  G, X0, Z0, W, D, WHY, land, focus, GATE, apply, take, undo, redo, canUndo, canRedo, beginStroke, endStroke, stepOut, closeTending, openTending, owns, waterAt, part, parts, learn, setFree, note, canEdit, keepHeroFree, rebuildColliders, heightAt, freeAt,
  registerTool: (t) => tend.registerTool(t), get plot() { return plot; }, get tending() { return tending; }, get live() { return live; }, get shown() { return shown; },
  toLot: (x, z) => [x - X0, z - Z0], toWorld: (x, z) => [x + X0, z + Z0],
};
