// =============================================================================
// Aglit World — build/index.js
// Shared building in the start area (BUILD.md): press G near Lanternrest and the home lot's own tending view opens over the
// land around you. Same bar, brushes, pointer and undo (src/home/tend.js); the land itself is six lot-sized tiles (map.js).
// An extra like the homestead: if it fails to load, the game plays on without it.
// =============================================================================
import { G, TERRAIN, heightAt } from '../core.js';
import { W, D, WHY } from '../home/plot.js';
import * as tend from '../home/tend.js';
import { AREA, inArea, tileAt } from './area.js';
import { createMap } from './map.js';
import { createGround } from './ground.js';

export const KEY = 'KeyG';
const ME = 'me';                                   // this player's own undo book (the server keeps one per player)
let ctx = null, map = null, ground = null, open = false, tile = null, before = null, ready = false;
const focus = { x: 0, y: 0, z: 0 };
const listeners = new Set();
/** The map's own tile (with its plot) under a world spot. */
const tileOf = (x, z) => { const a = tileAt(x, z); return a ? map.tiles[a.n] : null; };

/** The api tend.js expects, pointed at one tile of the shared map. */
function apiFor(t) {
  const plot = Object.create(t.plot); Object.defineProperty(plot, 'met', { value: 2, writable: true }); Object.defineProperty(plot, 'free', { value: false, writable: true }); Object.defineProperty(plot, 'readOnly', { value: false });
  const shown = (r) => { for (const s of r.sets || []) ground.mark(s.n); if ((r.sets || []).length) { liftHero(); for (const f of listeners) f(r.sets); } return r; };
  return {
    G, X0: t.x0, Z0: t.z0, W, D, WHY, focus, box: AREA, only: ['land'], key: KEY, plot,
    apply(op) { const r = shown(map.apply(ME, t.n, op)); return { ok: r.ok, code: r.code, reason: r.ok ? null : r.reason, same: !r.ok && !!r.code }; },
    beginStroke() { map.begin(ME); }, endStroke() { map.end(ME); },
    undo() { return shown(map.undo(ME)).ok; }, redo() { return shown(map.redo(ME)).ok; }, canUndo: () => map.canUndo(ME), canRedo: () => map.canRedo(ME),
    canEdit: () => true, note: () => true, part: () => null, parts: () => [], learn: () => {}, setFree: () => {},
    stepOut: () => close(), closeTending: () => close(), openTending: () => {},
    waterAt: (x, z) => t.plot.waterAt(x - t.x0, z - t.z0), heightAt, freeAt: () => true, keepHeroFree: liftHero, rebuildColliders: () => {},
    owns: (x, z, pad = 0) => inArea(x, z, pad), toLot: (x, z) => ({ x: x - t.x0, z: z - t.z0 }), toWorld: (x, z) => ({ x: x + t.x0, z: z + t.z0 }),
    get tending() { return open; }, get live() { return true; }, get shown() { return true; },
  };
}
/** Nobody is ever buried: the hero stands on top of changed ground. */
function liftHero() {
  const pl = G.player; if (!pl || !pl.pos || !inArea(pl.pos.x, pl.pos.z, 1)) return; const y = heightAt(pl.pos.x, pl.pos.z);
  if (pl.pos.y < y) { pl.pos.y = y; if (pl.vel && pl.vel.y < 0) pl.vel.y = 0; }
}

export function isOpen() { return open; }
export function canOpen() {
  const home = G.sys.home, p = G.player && G.player.pos;
  return ready && !open && G.mode === 'play' && !G.uiHold && !!home && !home.tending && !!p && inArea(p.x, p.z, 20);
}
export function openBuild() {
  if (!canOpen()) return false; const p = G.player.pos;
  focus.x = Math.min(AREA.x1 - 1, Math.max(AREA.x0 + 1, p.x)); focus.z = Math.min(AREA.z1 - 1, Math.max(AREA.z0 + 1, p.z)); focus.y = heightAt(focus.x, focus.z);
  tile = tileOf(focus.x, focus.z); if (!tile) return false; before = tend.target(apiFor(tile)); open = true; tend.open(); return true;
}
export function close() {
  if (!open) return; open = false; tend.close(); if (before) tend.target(before); before = null; tile = null; liftHero(); ground.update(0, true);
}
function onKey(e) {
  if (e.code !== KEY || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return; if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target && e.target.tagName)) return;
  if (open) { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
  if (canOpen()) { e.preventDefault(); e.stopImmediatePropagation(); openBuild(); }
}

export function input(dt) { if (open) tend.input(dt); }
export function update(dt) {
  if (!ready) return;
  if (open) {
    const t = tileOf(focus.x, focus.z); if (t && t !== tile && !tend.status().stroke) { tile = t; tend.target(apiFor(t)); }
    tend.update(dt);
  }
  ground.update(dt);
}
export function camera(dt) { return open ? tend.camera(dt) : false; }

/** Called when the homestead is ready (its tending view is the one we borrow). */
export async function init(c) {
  ctx = c; if (!G.sys.home || !G.sys.home.ready) return false;
  map = createMap();
  for (const t of map.tiles) TERRAIN.patches.push({ x0: t.x0, z0: t.z0, x1: t.x1, z1: t.z1, at: (x, z) => t.plot.heightAt(x - t.x0, z - t.z0), waterAt: (x, z) => t.plot.waterAt(x - t.x0, z - t.z0) });
  ground = createGround(ctx.scene, map);
  window.addEventListener('keydown', onKey, true);
  ready = true; return true;
}
/** For the network layer (server/build.mjs): the map, and a way to hear this player's changes. */
export const shared = () => map;
export const onChange = (f) => { listeners.add(f); return () => listeners.delete(f); };
/** Somebody else's change arrived: lay the slices in and redraw. */
export function put(sets) { if (!map) return; for (const s of sets) { map.put(s); ground.mark(s.n); } liftHero(); }
