import { t } from '../../i18n.js';
import { mayBuild, mayDestroy } from '../../net/editors.js';
// =============================================================================
// World — build/index.js
// Shaping shared land (BUILD.md): the Shape land button opens the home's own tool bar over the land around you, in the start
// area and on open land. The land is a grid of lot-sized tiles (area.js, map.js); together, the server checks every change
// (server/build.mjs); alone, the land is kept in this browser. The House button (=) beside it: to the
// own house, and there its building tools. An extra like the homestead: if it fails to load, the game plays on.
// =============================================================================
import { itemCount, removeItem, G, TERRAIN, C, heightAt, waterDepthAt, patchAt, emit } from '../../core.js';
import { W, D, WHY } from '../../worlds/dwamptopia/housing/home/plot.js';
import * as tend from '../../worlds/dwamptopia/housing/home/tend.js';
import { goHome } from '../../worlds/dwamptopia/housing/home/travel.js';
import * as stage from '../../rendering/environment/stage.js';
import { inArea, tileAt, tileNo, beside, numUnder } from './area.js';
import { createMap, reasonOf, BUILD_LIMIT, KIND } from './map.js';
import { createGround } from './ground.js';
import { createThings } from './things.js';
import * as tools from './tools.js';
import { topButton, hintOnce, hintOpen, tickHint, closeHint, markShown } from './ui.js';

export const HOUSE_KEY = tend.KEYS.house;
const ME = 'me', STORE = 'aglitica.land', REACH = 40;                 // ME: this player's own undo book (the server keeps one per player); REACH: how far from the hero the view may go
const HOUSE = '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>';
const ICON = '<path d="M2 20h20L15 8l-4 6-3-3z"/><path d="M19 2v6M16 5h6"/>';
let ctx = null, map = null, ground = null, things = null, open = false, tile = null, before = null, ready = false, button = null, houseB = null, hintT = 0, start = null, wasOnline = false, saveT = 0, tag = null;
const focus = { x: 0, y: 0, z: 0 }, box = { x0: 0, z0: 0, x1: 0, z1: 0 }, listeners = new Set(), apis = new WeakMap();
// together (server/build.mjs): whether this world lets people build here, and who is building now (seats)
let allowed = true;
let farm = null;
export const pasture = () => online() ? farm : null;
export const farmOpen = () => !!pasture() && allowed;
const builders = new Set();
const online = () => { const n = G.sys.net; return n && n.live ? n : null; };
const OFF = 'Shaping the land is off in this world.';

/** A tile changed: draw its ground, its things and, because light and things reach over the seam, its neighbours' too. */
function mark(sets) { for (const s of sets) { ground.mark(s.n); things.mark(s.n); const t = tileNo(s.n); for (const [c, r] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const b = beside(t, c, r); if (b && map.at(b.n)) ground.mark(b.n); } } }

/** The api tend.js expects, pointed at one tile of the shared map. */
function apiFor(t) {
  const had = apis.get(t); if (had) return had;
  const plot = Object.create(t.plot); for (const [k, value] of [['met', 2], ['free', false], ['readOnly', false]]) Object.defineProperty(plot, k, { value, writable: true });
  const shown = (r) => { const s = r.sets || []; if (s.length) { mark(s); liftHero(); saveT = 1.5; for (const f of listeners) f(s); } return r; };
  const api = {
    G, X0: t.x0, Z0: t.z0, W, D, WHY, reason: reasonOf, focus, box, only: ['land'], plot, moreCard: { title: 'Shape the land', build: moreCard },
    apply(op) {
      const n = online(); if (n && !allowed) return { ok: false, code: 'off', reason: OFF, same: false };
      const placing = op.t === 'item' && op.a === 'put';
      if (n && !(placing ? mayBuild() : mayDestroy())) return {ok:false, reason:'Only channel editors can do that.'};
      const roof = placing && op.k >= 118 && op.k <= 120;
      if (roof && itemCount('wood') < 4) return {ok:false, reason:'Each roof needs 4 wood. Hit a tree and collect the logs.'};
      const r = shown(map.apply(ME, t.n, op)); if (n && r.ok && r.sets.length) n.bld({ n: t.n, op });   // the server checks it again and tells everyone
      if (roof && r.ok && r.sets.length) removeItem('wood',4);
      return { ok: r.ok, code: r.code, reason: r.ok ? null : r.reason, same: !r.ok && !!r.code };
    },
    beginStroke() { map.begin(ME); const n = online(); if (n) n.bld({ s: 1 }); }, endStroke() { const any = map.end(ME), n = online(); if (n) n.bld({ s: 0 }); return any; },
    undo() { if (!mayDestroy()) return false; const ok = shown(map.undo(ME)).ok, n = online(); if (ok && n) n.bldUndo(false); return ok; },
    redo() { if (!mayDestroy()) return false; const ok = shown(map.redo(ME)).ok, n = online(); if (ok && n) n.bldUndo(true); return ok; },
    canUndo: () => map.canUndo(ME), canRedo: () => map.canRedo(ME),
    canEdit: () => true, note: () => true, part: () => null, parts: () => [], learn: () => {}, setFree: () => {},
    stepOut: () => close(), closeTending: () => close(), openTending: () => {},
    waterAt: (x, z) => { const p = patchAt(x, z); return p ? p.waterAt(x, z) : 0; }, heightAt, freeAt: () => true, keepHeroFree: liftHero, rebuildColliders: () => {},
    owns: (x, z) => !!tileAt(x, z), toLot: (x, z) => ({ x: x - t.x0, z: z - t.z0 }), toWorld: (x, z) => ({ x: x + t.x0, z: z + t.z0 }),
    get tending() { return open; }, get live() { return true; }, get shown() { return true; },
    /** The spot pointed at may lie on the next tile: the bar goes there. false = no land to shape there. */
    aimAt(x, z) {
      const a = tileAt(x, z); if (!a || x < box.x0 - 4 || x > box.x1 + 4 || z < box.z0 - 4 || z > box.z1 + 4) return false; if (tile && a.n === tile.n && map.at(a.n) === tile) return true;
      const next = map.need(a.n); if (!next) { tend.say(reasonOf('full'), true); return false; } tile = next; tend.swap(apiFor(next)); return true;
    },
  };
  apis.set(t, api); return api;
}
/** Nobody is ever buried: the hero stands on top of changed ground. */
function liftHero() {
  const pl = G.player; if (!pl || !pl.pos || patchAt(pl.pos.x, pl.pos.z) === null) return; const y = heightAt(pl.pos.x, pl.pos.z);
  if (pl.pos.y < y) { pl.pos.y = y; if (pl.vel && pl.vel.y < 0) pl.vel.y = 0; }
}

export function isOpen() { return open; }
const atHome = () => { const h = G.sys.home, p = G.player && G.player.pos; return !!h && !!p && h.owns(p.x, p.z); };
/** '' when the land here can be shaped now, otherwise the reason in plain words. */
export function whyNot() {
  const p = G.player && G.player.pos; if (!ready || !G.sys.home || !p) return 'Shaping the land could not be loaded this time.';
  if (online() && !mayBuild()) return 'Only channel editors can build.'; if (online() && !allowed) return OFF; if (G.combat && G.combat.inCombat) return 'Finish this fight first.';
  if (!tileAt(p.x, p.z) || Math.abs(p.y - heightAt(p.x, p.z)) > 30 || waterDepthAt(p.x, p.z) > C.SWIM_DEPTH) return 'Stand on open ground to shape it.'; return '';
}
export function canOpen() { const home = G.sys.home; return ready && !open && G.mode === 'play' && !G.uiHold && !!home && !home.tending; }
/** From the button or the key: on your own land the same tools open for it, anywhere else for the land everybody shares. */
export function openBuild() {
  if (!canOpen()) return false; closeHint(); markShown('shape'); if (atHome()) return ownTools('land');
  const no = whyNot(), p = G.player.pos; if (no) { emit('toast', { text: no, kind: 'warn' }); return false; }
  Object.assign(box, { x0: p.x - REACH, x1: p.x + REACH, z0: p.z - REACH, z1: p.z + REACH }); focus.x = p.x; focus.z = p.z; focus.y = heightAt(p.x, p.z);
  tile = map.need(tileAt(p.x, p.z).n); if (!tile) { emit('toast', { text: reasonOf('full'), kind: 'warn' }); return false; }
  before = tend.target(apiFor(tile)); open = true; tend.open(); const n = online(); if (n) n.bld({ open: 1 }); showWho(); return true;
}
/** The tools of the player's own land, at the land or the house ones. */
function ownTools(group) { const ok = G.sys.home.openTending(); if (ok) tend.useGroup(group); return ok; }
/** The House button and its key: away from home it brings the hero there, at home it opens the building tools. */
export function openHouse() {
  if (!canOpen() || G.sys.home.visiting) return false; if (!atHome()) { goHome(); return true; }
  if (G.combat && G.combat.inCombat) { emit('toast', { text: 'Finish this fight first.', kind: 'warn' }); return false; } return ownTools('house');
}
export function close() {
  if (!open) return; open = false; tend.close(); if (before) tend.target(before); before = null; tile = null; liftHero(); redraw(0, true);
  const n = online(); if (n) n.bld({ open: 0 }); showWho();
}
function onKey(e) {
  if (e.code !== HOUSE_KEY || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return; const el = e.target; if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
  if (open) { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
  if (canOpen()) { e.preventDefault(); e.stopImmediatePropagation(); openHouse(); }
}

export function input(dt) { if (open) tend.input(dt); }
function redraw(dt, now) { ground.update(dt, now); things.update(dt, G.three.camera.position); }
export function update(dt) {
  if (!ready) return; const n = online();
  if (!n && wasOnline) { builders.clear(); allowed = true; farm = null; loadLocal(); } wasOnline = !!n;           // back to playing alone: this browser's own land
  if (saveT > 0) { saveT -= dt; if (saveT <= 0 && !n) keepLocal(); }
  if (open) { if (G.mode !== 'play' || (G.combat && G.combat.inCombat)) close(); else tend.update(dt); }
  redraw(dt, false);
  const free = canOpen(), home = atHome(); button.show(free || open); houseB.show(free && !G.sys.home.visiting); houseB.title(home ? 'Build your house (=)' : 'Go to your house (=)'); oldHome(); tickHint(dt, G.mode === 'play' && !open && !G.uiHold);
  if (free && !hintOpen()) { hintT += dt; if (hintT > 12 && !(G.combat && G.combat.inCombat) && !whyNot()) { hintT = -20; hintOnce({ id: 'shape', title: t('build.shapeTitle', 'You can shape this land'), text: t('build.shapeHint', 'Select Shape land to raise hills, dig ponds, make waterfalls, plant and build. Undo takes any step back.'), yes: [t('build.try', 'Try it'), openBuild], at: button.el }); } }
}
/** The House button stands in for the plain picture button that only went home; the way back is in the list at the right. */
let plain = null;
function oldHome() { if (plain && plain.isConnected) return; plain = document.querySelector('.hbtn-home'); if (plain && G.sys.homemade) plain.classList.add('by-house'); else plain = null; }
export function camera(dt) { return open ? tend.camera(dt) : false; }

// ---------- the land of this browser, when playing alone ----------
function lay(raw) { const r = map.load(raw); if (r.ok) { ground.markAll(); things.markAll(); } return r; }
function keepLocal() { try { if (map.untouched()) localStorage.removeItem(STORE); else localStorage.setItem(STORE, JSON.stringify(map.save())); } catch { emit('toast', { text: 'This browser has no space left to keep the shaped land. Export it from More.', kind: 'warn' }); } }
function loadLocal() { let raw = null; try { raw = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch { raw = null; } ground.markAll(); things.markAll(); if (!raw || !lay(raw).ok) { if (start) lay(start); else { map.clear(); ground.markAll(); things.markAll(); } } }

// ---------- More: keep a copy, start again ----------
/** The whole land as a file. Nothing but numbers and catalogue entries is in it. */
export function exportLand() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(map.save()) + '\n'], { type: 'application/json' })), a = document.createElement('a'); a.href = url; a.download = 'world-land.json'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  emit('toast', { text: 'Saved as world-land.json.', kind: 'info' });
}
/** Lay a land file over this browser's own land. Data only: size, kind and every number are checked (map.load). */
export async function importLand(file) {
  if (online()) return 'Open a file while you play alone. The land here belongs to everybody.'; if (!file || file.size > BUILD_LIMIT.bytes) return 'That file is too large for a land file.';
  let raw = null; try { raw = JSON.parse(await file.text()); } catch { return 'That is not a land file.'; } if (!raw || raw.kind !== KIND) return 'That is not a land file.';
  const r = lay(raw); if (!r.ok) return 'That file does not fit: ' + r.dropped[0] + '.'; liftHero(); saveT = 0.5; return r.dropped.length ? 'Opened. ' + r.dropped.length + ' parts did not fit and were left out.' : 'Opened.';
}
function moreCard(c, { el, button: b, hideCard }) {
  c.append(el('p', '', online() ? 'Everybody in this world sees what you shape, and it stays here when you leave. Undo takes back only your own steps.' : 'You are playing alone: the land is kept in this browser.'));
  c.append(el('ul', '', '<li>Houses, lanes, shores and quest places stay as they are.</li><li>Restore gives the ground back its own shape.</li>'));
  const row = el('div', 'btns'), note = el('p', ''); note.setAttribute('role', 'status'); row.append(b('Back', 'Back', hideCard, 'main'), b('Export as a file', 'Export the land as a file', exportLand));
  if (!online()) { const f = el('input'); f.type = 'file'; f.accept = '.json,application/json'; f.hidden = true; f.addEventListener('change', async () => { note.textContent = await importLand(f.files[0]); f.value = ''; }); row.append(b('Open a file', 'Open a land file', () => f.click()), f); }
  c.append(row, note);
}

/** Called when the homestead is ready (its tending view is the one we borrow). */
export async function init(c) {
  ctx = c; if (!G.sys.home || !G.sys.home.ready || !stage.ground) return false;
  map = createMap();
  const spot = (t) => (t.gate ||= { x0: t.x0, z0: t.z0, x1: t.x1, z1: t.z1, at: (x, z) => t.plot.heightAt(x - t.x0, z - t.z0), waterAt: (x, z) => t.plot.waterAt(x - t.x0, z - t.z0) });
  for (const t of map.tiles) TERRAIN.patches.push(spot(t));
  TERRAIN.open = (x, z) => { const t = map.at(numUnder(x, z)); return t && t.n > 5 ? spot(t) : null; };
  ground = createGround(ctx.scene, map, stage); things = createThings(ctx.scene, map, stage); G.sys.home.setMoreColliders(things.collide);
  tools.init(ctx.scene, { tile: () => tile, bad: (t, op) => { const p = t && t.plot; if (!p) return null; if (p.lock[Math.min(D, Math.round(op.z)) * (W + 1) + Math.min(W, Math.round(op.x))] === 3) return reasonOf('gate'); const v = p.items.length >= BUILD_LIMIT.items; return v ? reasonOf('items') : null; } });
  houseB = topButton({ id: 'house-tools', label: 'House', title: 'Go to your house (=)', key: '=', icon: HOUSE, click: openHouse });
  button = topButton({ id: 'shape-land', label: t('build.shape', 'Shape land'), title: t('build.shape', 'Shape land'), icon: ICON, click: () => (open ? close() : openBuild()) });
  window.addEventListener('keydown', onKey, true);
  try { const r = await fetch(new URL('./default-map.json', import.meta.url)); start = r.ok ? await r.json() : null; } catch { start = null; }
  ready = true;
  const n = online(); wasOnline = !!n; if (n) n.bld({ want: 1 }); else loadLocal();          // joined before this file loaded: ask for the shared map
  return true;
}
/** For the network layer (server/build.mjs) and tests: the map, and a way to hear this player's changes. */
export const shared = () => map;
export const onChange = (f) => { listeners.add(f); return () => listeners.delete(f); };
/** Somebody else's change arrived: lay the slices in and redraw. */
export function put(sets) { if (!map) return; const s = sets.filter((q) => q && map.put(q)); mark(s); liftHero(); }

/** Who is building, shown while the build view is open (only when playing together). */
function showWho() {
  const n = online(), others = n ? [...builders].filter((s) => s !== n.you) : [];
  if (!open || !others.length) { if (tag) tag.style.display = 'none'; return; }
  if (!tag) { tag = document.createElement('div'); tag.className = 'bld-who'; tag.style.cssText = 'position:fixed;top:64px;left:50%;transform:translateX(-50%);padding:4px 12px;border-radius:12px;background:rgba(20,24,30,.62);color:#f4efe2;font:600 13px/1.4 system-ui,sans-serif;pointer-events:none;z-index:30'; document.body.appendChild(tag); }
  tag.textContent = 'Building here too: ' + others.slice(0, 4).map((s) => n.nameOf(s)).join(', ') + (others.length > 4 ? ' and ' + (others.length - 4) + ' more' : '');
  tag.style.display = '';
}
/** Messages from server/build.mjs, passed on by src/net/index.js. */
export function hear(m, n) {
  if (!ready) return;
  if (Array.isArray(m.farm) && m.farm.length === 4) {
    farm = m.farm;
    emit('farm:changed', { farm });
  }
  if (m.t === 'bldmap') {
    if (m.on === 0 || m.on === 1) allowed = m.on === 1;
    if (Array.isArray(m.who)) { builders.clear(); for (const s of m.who) builders.add(s); }
    if (Array.isArray(m.sets)) { ground.markAll(); things.markAll(); map.fresh(); put(m.sets); map.forget(ME); if (open && tile) { tile = map.need(tile.n); if (tile) tend.swap(apiFor(tile)); else close(); } }      // the server's word is final; own steps start over from here
    if (open && !allowed) { close(); emit('toast', { text: OFF, kind: 'warn' }); }
    showWho();
  } else if (m.t === 'bldset') {
    if (m.by !== n.you && Array.isArray(m.sets)) put(m.sets);
  } else if (m.t === 'bldwho') {
    if (m.on) builders.add(m.p); else builders.delete(m.p);
    if (m.on && m.p !== n.you) emit('toast', { text: n.nameOf(m.p) + ' is shaping the land.' });
    showWho();
  } else if (m.t === 'bldno') {
    if (m.code === 'off') allowed = false;
    if (m.m) emit('toast', { text: m.m, kind: 'warn' });
  }
}
export { inArea };
