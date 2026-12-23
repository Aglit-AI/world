// =============================================================================
// Aglit World — home/life.js
// Who visits Lamplea: the slimes look for soft, bright or wet places, and by day a passer-by walks in, has a look, says a line and leaves.
// Pure decoration. Nothing here is saved, and a visitor is never one of the named people of the village.
// =============================================================================
import { G, heightAt } from '../core.js';
import { resolveCircle } from '../world.js';
import * as slimes from '../anime/slimes.js';
import { eachBay, isDoor, houseIn, houseOut, mainDoor } from './rules.js';

let home = null, scene = null, spots = [], guests = [], wait = 40, bubble = null, bubbleT = 0, spoken = -1, camera = null, last = -1;
const rnd = (a, b) => a + Math.random() * (b - a), pick = (l) => l[Math.floor(Math.random() * l.length)];
const LINES = {
  seat: ['A seat out here. Somebody thought of tired feet.', 'I could stay until the lamps come on.'], water: ['Listen to that. The meadow never had a voice before.', 'My grandmother said there used to be a brook here.'],
  house: ['The windows face the morning. Good.', 'You left the door open. I like that.', 'Warm walls. The wind up here is no friend of mine.'], show: ['Did you carry that all the way here?', 'I will tell them in the village about this one.'], garden: ['It smells of rain and green things.', 'The slimes trample mine. How do you keep them off?'],
};

export function init(api, ctx) { home = api; scene = ctx.scene; camera = ctx.camera; }
/** Everything worth a visit: { kind, x, z } in world metres. */
export function rebuild() {
  spots = []; for (const q of home.plot.items) { const e = home.plot.itemOf(q[0]); if (!e) continue; const x = home.X0 + q[1] / 4, z = home.Z0 + q[2] / 4, hid = !!home.plot.inHouse(q[1] / 4, q[2] / 4); if (e.cosy) spots.push({ kind: 'soft', x, z, hid }); if (e.light && !e.wall) spots.push({ kind: 'light', x, z, hid }); if (hid) continue; if (e.seat) spots.push({ kind: 'seat', x, z }); else if (e.group === 'show') spots.push({ kind: 'show', x, z }); else if (e.group === 'garden') spots.push({ kind: 'garden', x, z }); }
  for (const f of home.land.fallSpots || []) if (Number.isFinite(f.x)) spots.push({ kind: 'water', x: f.x, z: f.z }); for (const h of home.plot.houses) { const d = mainDoor(h); if (d) { const [x, z] = houseOut(h, d.x + d.nx * 2.4, d.z + d.nz * 2.4); spots.push({ kind: 'house', x: home.X0 + x, z: home.Z0 + z }); } }
  freeSlimes();
}
/** In a wall or on a threshold a slime would be in the way. */
function blocked(x, z, pad = 0.55) { const lx = x - home.X0, lz = z - home.Z0; for (const h of home.plot.houses) { const [a, b] = houseIn(h, lx, lz); if (Math.abs(a) > h.w + 2 || Math.abs(b) > h.d + 2) continue; const out = Math.max(Math.abs(a) - h.w, Math.abs(b) - h.d); if (out < pad && out > -0.4 - pad) return true; let door = false; eachBay(h, (q, c) => { if (isDoor(c) && Math.hypot(a - q.x, b - q.z) < 1.7) door = true; }); if (door) return true; } return false; }
/** A slime that ended up in a new wall, a new house or a new pond is set down beside it. */
function freeSlimes() { if (!home.shown) return; for (const s of slimes.all()) { if (!home.owns(s.x, s.z)) continue; if (!blocked(s.x, s.z, 0.4) && !home.plot.inHouse(s.x - home.X0, s.z - home.Z0) && home.waterAt(s.x, s.z) < 0.3 && home.freeAt(s.x, s.z)) continue; for (let r = 1; r < 9; r += 0.7) { let ok = false; for (let k = 0; k < 12 && !ok; k++) { const a = k / 12 * 6.283, x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r; if (home.owns(x, z, -1) && !blocked(x, z) && !home.plot.inHouse(x - home.X0, z - home.Z0) && home.waterAt(x, z) < 0.2 && home.freeAt(x, z)) { s.x = s.sx = s.ex = x; s.z = s.sz = s.ez = z; s.t = s.dur; ok = true; } } if (ok) break; } } }
/** Where a slime would like to hop next. Called at every hop, so most of the time they simply wander. */
export function slimeSpot(s, out) {
  const night = (G.env.night || 0) > 0.5; if (!home.owns(s.x, s.z, 1)) return false; const near = s.spot && spots.includes(s.spot) ? s.spot : null; if (near && s.stay > 0) { s.stay--; const d = Math.hypot(near.x - s.x, near.z - s.z); if (d < 1.5) { out.x = s.x; out.z = s.z; s.rest = Math.max(s.rest || 0, rnd(1.5, 4)); return !blocked(s.x, s.z); } out.x = near.x + rnd(-0.9, 0.9); out.z = near.z + rnd(-0.9, 0.9); return !blocked(out.x, out.z); }
  s.spot = null; if (blocked(s.x, s.z)) return false; if (Math.random() > (night ? 0.3 : 0.12)) return false; const l = spots.filter((q) => !q.hid && (night ? q.kind === 'light' || q.kind === 'soft' : q.kind === 'soft' || q.kind === 'garden' || q.kind === 'water') && Math.hypot(q.x - s.x, q.z - s.z) < 13); if (!l.length) return false; s.spot = pick(l); s.stay = night ? 14 : 8; out.x = s.spot.x + rnd(-1, 1); out.z = s.spot.z + rnd(-1, 1); return !blocked(out.x, out.z);
}

// ---------- passers-by ----------
const HAIR = [['#8a5a44', '#5f3b3a'], ['#4a3b52', '#2f2640'], ['#c98a4e', '#93603f'], ['#b8a9a0', '#857a86'], ['#6d4a3c', '#472f33']], CLOTHES = [['#5fa58f', '#efe2ca'], ['#e4766c', '#4d5a9c'], ['#9a86d6', '#efdfc2'], ['#e6b95a', '#56875a'], ['#6f8fb4', '#f0d8b8']], SKIN = ['#f3c9a5', '#e0a97e', '#b57a55', '#f7d7bd'];
function arrive() {
  const p = G.sys.player; if (!p || !p.buildHumanoid) return; const [a, b] = pick(CLOTHES), [hc, hs] = pick(HAIR), model = { height: rnd(1.52, 1.74), headScale: 1.05, build: 'slim', skin: pick(SKIN), hair: { color: hc, shade: hs, style: pick(['short', 'bob', 'ponytail']), length: 0.5 }, eyes: { color: '#5a4a6c', style: 'round', brow: 'soft' }, mouth: 'smile', outfit: { style: 'tunic', top: a, trim: b, bottom: '#6b5a6e', boots: '#5a4044', gloves: b, accent: '#fff1d6' }, weapon: null, extras: [] }; let h; try { h = p.buildHumanoid(model, { npc: true }); } catch (err) { wait = 1e9; console.warn('[home] no visitors:', err.message); return; } if (!h || !h.root) return;
  const l = spots.filter((q) => q.kind !== 'soft' && q.kind !== 'light'); if (!l.length) return; const plan = []; for (let i = 0; i < 2 + (Math.random() < 0.5 ? 1 : 0); i++) { const s = pick(l); if (!plan.includes(s)) plan.push(s); }
  const g = { h, x: home.GATE.x + 0.3, z: home.GATE.z + 1.2, yaw: 0, plan, i: 0, look: 0, stuck: 0, fade: 0, said: false, left: 0 }; h.root.position.set(g.x, heightAt(g.x, g.z), g.z); scene.add(h.root); if (h.setWeaponVisible) h.setWeaponVisible(false); guests.push(g);
}
function away(g) { g.h.root.removeFromParent(); g.h.root.traverse((m) => { if (m.isMesh && m.geometry && !m.geometry.userData.shared && m.geometry.dispose) m.geometry.dispose(); }); guests.splice(guests.indexOf(g), 1); if (bubble && bubble.of === g) { bubble.hidden = true; bubble.of = null; } }
function say(g, kind) { const l = LINES[kind] || LINES.garden, t = pick(l); bubble ||= Object.assign(document.createElement('div'), { hidden: true }); if (!bubble.parentNode) { bubble.style.cssText = 'position:fixed;left:0;top:0;z-index:9;max-width:250px;padding:7px 11px;background:rgba(24,19,44,.88);color:#fff8ea;font:600 15px/1.25 var(--f-body,sans-serif);border-radius:3px;pointer-events:none;text-align:center'; document.body.append(bubble); } bubble.textContent = t; bubble.of = g; bubbleT = 4.5; }
/** One step towards a point: straight ahead, sliding along what is solid, a little to the side when stuck. */
const _r = { x: 0, z: 0, hit: false };
function walk(g, x, z, dt) {
  const dx = x - g.x, dz = z - g.z, d = Math.hypot(dx, dz); if (d < 0.9) return true; const a = Math.atan2(dx, dz) + (g.stuck > 0.6 ? (Math.floor(g.stuck / 1.5) % 2 ? 1 : -1) * 1.15 : 0), v = 1.35 * dt, nx = g.x + Math.sin(a) * v, nz = g.z + Math.cos(a) * v; let fx = nx, fz = nz; if (home.waterAt(nx, nz) < 0.45) { resolveCircle(nx, nz, 0.36, _r); fx = _r.x; fz = _r.z; } else { fx = g.x; fz = g.z; }
  const went = Math.hypot(fx - g.x, fz - g.z); if (went < v * 0.35 || g.stuck > 0.6) g.stuck += went < v * 0.35 ? dt : -dt * 0.5; if (g.stuck < 0) g.stuck = 0; g.x = fx; g.z = fz; const w = Math.atan2(Math.sin(a - g.yaw), Math.cos(a - g.yaw)); g.yaw += w * Math.min(1, dt * 7); g.moved = went / dt; return false;
}
const roomy = () => home.shown && !home.tending && G.mode !== 'title' && !(G.sys.net && G.sys.net.live && !G.sys.net.homeSeat);
export function update(dt) {
  const hour = G.time.hours, day = hour > 8 && hour < 19, p = G.player.pos, here = home.owns(p.x, p.z, 30); if (!roomy()) { for (const g of guests.slice()) away(g); wait = Math.max(wait, 12); return; }
  if (here && day && G.mode === 'play' && guests.length < 2 && home.plot.houses.length && spots.some((q) => q.kind === 'seat')) { wait -= dt; if (wait <= 0) { wait = rnd(70, 150); arrive(); } }
  for (const g of guests.slice()) {
    const s = g.plan[g.i], done = !s || !day; let on = 0; if (g.look > 0) { g.look -= dt; const t = Math.atan2(s.x - g.x, s.z - g.z), w = Math.atan2(Math.sin(t - g.yaw), Math.cos(t - g.yaw)); g.yaw += w * Math.min(1, dt * 4); if (g.look <= 0) { g.i++; g.stuck = 0; } } else { const x = done ? home.GATE.x + 0.3 : s.x, z = done ? home.GATE.z - 1 : s.z, there = Math.hypot(x - g.x, z - g.z) < (done ? 1 : 1.9) || walk(g, x, z, dt); on = there ? 0 : 1; if (there) { if (done) { away(g); continue; } g.look = rnd(5, 9); if (!g.said && Math.hypot(p.x - g.x, p.z - g.z) < 16) { g.said = true; say(g, s.kind); } } else if (g.stuck > 6) { if (done) { away(g); continue; } g.i++; g.stuck = 0; } }
    const h = g.h; h.root.position.set(g.x, heightAt(g.x, g.z), g.z); h.root.rotation.y = g.yaw; h.root.visible = Math.hypot(p.x - g.x, p.z - g.z) < 90; if (h.root.visible) { h.setAnim(on ? 'walk' : 'idle'); h.update(dt, on ? 0.22 : 0); }
  }
  if (bubble && bubble.of) { bubbleT -= dt; const g = bubble.of; if (bubbleT <= 0) { bubble.hidden = true; bubble.of = null; } else { const v = g.h.root.position.clone(); v.y += g.h.height + 0.35; v.project(camera); const ok = v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && G.mode === 'play'; bubble.hidden = !ok; if (ok) bubble.style.transform = `translate(${Math.round((v.x * 0.5 + 0.5) * innerWidth)}px,${Math.round((0.5 - v.y * 0.5) * innerHeight)}px) translate(-50%,-100%)`; } }
}
export function setLive(v) { if (!v) { for (const g of guests.slice()) away(g); wait = 40; } }
/** For the test: let somebody come now. */
export function invite() { wait = 0; }
export const debug = () => ({ spots: spots.length, guests: guests.map((g) => ({ x: g.x - home.X0, z: g.z - home.Z0, i: g.i, of: g.plan.length, look: g.look, stuck: g.stuck })), wait, bubble: bubble && !bubble.hidden && bubble.textContent });
