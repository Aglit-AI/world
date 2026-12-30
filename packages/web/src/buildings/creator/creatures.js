// =============================================================================
// World — creator/creatures.js
// The company of the own world. The record (homemade.creatures) is the truth; figures are made from it while the hero is on the lot, two a frame, and
// repaired once a second. Calm ones never fight. Sparring ones fight only when struck, get up again after six seconds, and never fell anyone.
// =============================================================================
import { G, on, emit, heightAt } from '../../core.js';
import * as world from '../../worlds/dwamptopia/geography/world.js';
import * as enemies from '../../worlds/dwamptopia/creatures/enemies.js';
import * as slimes from '../../worlds/dwamptopia/creatures/slimes.js';
import * as veyrhowl from '../../worlds/dwamptopia/creatures/veyrhowl.js';
import { creature, CALM, SPAR } from './doc.js';
import { kindOf } from './kinds.js';

const PI = Math.PI, UP_AGAIN = 6, CALM_AFTER = 8, FAR = 18, REST_AT = 35;
let home = null, own = null, live = new Map(), guests = new Map(), nextGuest = 1e7, checkT = 0, lastBlow = -99, here = false, slow = 0, frames = 0, resting = false, told = false, lastFoe = null;

export function init(api) {
  home = api.home; own = api.own;
  on('hit', (p) => { if (!p) return; const e = p.enemy || p.source; if (e && e._made) { lastBlow = G.time.now; lastFoe = e; } else if (p.target !== 'enemy' && fighting()) lastBlow = G.time.now; });
  on('home:changed', (c) => { if (here && c && (c.all || c.houses?.length || c.items || c.water)) aside(); });
  on('creature:down', (p) => { const q = p && (live.get(p.n) || guests.get(p.n)); if (q) { q.down = UP_AGAIN; q.gone = 1.2; } });
}
/** A house or a wall now stands where somebody was: they step aside. */
function aside() { for (const q of live.values()) { const o = q.s || (q.e && q.e.alive ? q.e : null); if (!o) continue; world.resolveCircle(o.x, o.z, 0.35, spot); if (Math.hypot(spot.x - o.x, spot.z - o.z) > 0.05 || home.waterAt(o.x, o.z) > 0.6) drop(q); } }
const spot = { x: 0, z: 0, hit: false };
/** The nearest free, dry point within six metres, or null. */
function room(x, z, r) { for (let d = 0; d <= 6; d += 0.75) for (let k = 0; k < (d ? 10 : 1); k++) { const a = k / 10 * PI * 2 + d, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d; if (!home.owns(px, pz, -0.5) || home.waterAt(px, pz) > 0.35) continue; world.resolveCircle(px, pz, r, spot); if (Math.hypot(spot.x - px, spot.z - pz) < 0.05) return { x: px, z: pz }; } return null; }
const alive = (q) => (q.s ? slimes.all().includes(q.s) : !!q.e && !q.e.removed && (q.e.alive || q.gone > 0));
function make(q) {
  const c = q.c, k = kindOf(c.kind), wx = c.x + home.X0, wz = c.z + home.Z0, at = room(wx, wz, Math.min(1, k.r * c.size)); q.wait = !at; if (!at) return; const level = Math.max(1, G.party.heroes[G.party.members[G.party.active]].level);
  if (c.kind === 'slime') { q.s = slimes.bring(at.x, at.z, { size: c.size }); if (q.s) { q.s.root.rotation.y = c.turn * PI / 8; q.s.root.visible = true; } return; }
  const e = c.kind === 'veyrhowl' ? veyrhowl.summon(at.x, at.z, level) : enemies.spawnAt(c.kind, at.x, at.z, level, { group: 'summon' }); if (!e) return; q.e = e; e._made = q.n; e._manner = c.manner; e._struck = false; e.aggro = false; e.hidden = false; e.yaw = c.turn * PI / 8; if (c.name) e.name = c.name; if (e.external) { e.state = 'idle'; e._practice = false; }
  if (c.size !== 1 && e.mesh && !e.external) { e.mesh.scale.setScalar(c.size); e.radius *= c.size; e.height *= c.size; }
}
function drop(q) { if (q.s) slimes.dismiss(q.s); if (q.e && !q.e.removed) enemies.despawn(q.e); q.s = q.e = null; }
export function clear() { for (const q of live.values()) drop(q); live.clear(); for (const q of guests.values()) drop(q); guests.clear(); sweep(); lastFoe = null; }
/** Helpers called by one of the creatures belong to its fight only. */
function sweep() { for (const e of G.enemies.slice()) if (e._made === -1 && !e.removed) enemies.despawn(e); }

/** The record changed: let go of figures that no longer match, so that they are made again as they should be. */
export function sync() {
  const want = new Map(own.doc.creatures.map((r) => [r[0], r])); for (const [n, q] of live) { const r = want.get(n); if (!r) { drop(q); live.delete(n); } else if (r !== q.r) { const c = creature(r), o = q.c; if (q.e && q.e.alive && c.x === o.x && c.z === o.z && c.size === o.size && c.turn === o.turn) { q.e._manner = c.manner; q.e.name = c.name || kindOf(c.kind).name; if (!c.manner) calm(q); } else drop(q); q.r = r; q.c = c; q.down = 0; } }
  for (const [n, r] of want) if (!live.has(n)) live.set(n, { n, r, c: creature(r), s: null, e: null, down: 0, gone: 0, wait: false }); checkT = 0;
}
function calm(q) { const e = q.e; if (!e || e.removed) return; if (e.external) { e._struck = false; e.aggro = false; e.state = 'idle'; } else enemies.settle(e); }
const spars = (q) => q.e && q.e.alive && !q.e.removed && q.e._struck;
export function fighting() { if (!here) return false; for (const q of live.values()) if (spars(q)) return true; for (const q of guests.values()) if (spars(q)) return true; return false; }
function endBouts() { for (const q of live.values()) if (spars(q)) calm(q); for (const q of guests.values()) if (spars(q)) calm(q); sweep(); }
/** The last blow would have felled the hero: the round is over, nobody falls. */
export function softLanding() { const n = lastFoe && lastFoe.name ? lastFoe.name : 'your guest'; endBouts(); setTimeout(() => { try { G.sys.combat.reviveAll(1); } catch (err) { /* the party is up anyway */ } }, 0); emit('toast', { text: 'That round goes to ' + (n === 'your guest' ? n : 'the ' + n) + '. Good spar.', kind: 'info' }); emit('creator:round', { won: false }); }

export function update(dt, inside) {
  const on_ = inside && G.mode !== 'title'; if (on_ !== here) { here = on_; if (here) sync(); else clear(); slow = frames = 0; resting = told = false; } if (!here) return;
  checkT -= dt; const check = checkT <= 0; if (check) checkT = 1; let left = 2; const p = home.tending ? home.focus : G.player.pos;
  for (const q of [...live.values(), ...guests.values()]) {
    if (q.gone > 0) q.gone -= dt; if (q.down > 0) { q.down -= dt; if (q.down <= 0 && q.e) drop(q); continue; } const far = resting && Math.hypot(q.c.x + home.X0 - p.x, q.c.z + home.Z0 - p.z) > REST_AT; if (far) { if (q.s || (q.e && !q.e._struck)) drop(q); continue; }
    if ((q.e || (q.s && check)) && !alive(q)) q.s = q.e = null; if (!q.s && !q.e && left > 0 && (check || !q.wait)) { left--; make(q); }
    if (spars(q)) { const h = G.player.pos, d = Math.hypot(q.e.x - h.x, q.e.z - h.z); if (d > FAR || G.time.now - lastBlow > CALM_AFTER || home.tending) { calm(q); if (!fighting()) sweep(); } }
  }
  measure(dt);
}
/** Too much for this computer: the far side rests until the hero leaves. Records stay as they are. */
function measure(dt) {
  if (resting || !document.hasFocus() || (Number(G.settings.fps) || 60) < 50) { slow = frames = 0; return; } slow += dt; frames++; if (slow < 5) return; const ms = slow / frames * 1000; slow = frames = 0; if (ms < 28) return; const b = own.budget(); if (b.draws[0] < 40 && b.tris[0] < 15000) return;
  resting = true; emit('creator:resting', { ms }); if (!told) { told = true; emit('toast', { text: 'Resting the far side of your world to keep things smooth.', kind: 'info' }); }
}
/** Where a creature is right now, for the Hand: { x, y, z, r, h, waiting } in world metres, or null. */
export function place(n) { const q = live.get(n); if (!q) return null; const k = kindOf(q.c.kind), s = q.c.size; if (q.s) return { x: q.s.root.position.x, y: q.s.root.position.y, z: q.s.root.position.z, r: k.r * s, h: k.h * s, waiting: false }; if (q.e) return { x: q.e.x, y: q.e.y, z: q.e.z, r: k.r * s, h: k.h * s, waiting: false }; const x = q.c.x + home.X0, z = q.c.z + home.Z0; return { x, y: heightAt(x, z), z, r: k.r * s, h: k.h * s, waiting: true }; }
export function guest(kind, x4, z4, { manner = SPAR } = {}) {
  const k = kindOf(kind); if (!k || k.solo || guests.size >= 2 || !here) return null; const n = nextGuest++, q = { n, r: null, c: { n, kind, x: x4 / 4, z: z4 / 4, manner: k.spar ? manner : CALM, size: 1, turn: 0, name: '' }, s: null, e: null, down: 0, gone: 0, wait: false }; guests.set(n, q); make(q);
  return { n, get alive() { return guests.has(n) && (q.s ? true : !!q.e && q.e.alive); }, get enemy() { return q.e; }, remove() { drop(q); guests.delete(n); } };
}
export const status = () => ({ here, resting, figures: [...live.values()].filter((q) => q.s || q.e).length, waiting: [...live.values()].filter((q) => q.wait).length, down: [...live.values()].filter((q) => q.down > 0).length, fighting: fighting(), guests: guests.size });
