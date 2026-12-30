// Who lives in a player village: one person for every finished house, and the pedlar who comes by day every other day. They only live on
// this screen; the server knows houses, not people. Other people can be offered with registerMover (the cast of src/characters/folk/).
import { Vector3 } from 'three';
import { G, heightAt, emit, on } from '../../../../core.js';
import { SHOPS } from '../../content/data.js';
import { resolveCircle } from '../../geography/world.js';
import * as M from './models.js';
import { PEDLAR, SETTLERS, bodyOf } from './settlers.js';
import { PROJECTS, merchantHere } from './rules.js';

SHOPS.village = { id: 'village', name: 'The Pedlar\'s Cart', keeper: null, stock: [
  { item: 'skyiron_ore', price: 66, stock: 6 }, { item: 'lamp_oil', price: 40, stock: 6 }, { item: 'shell_plate', price: 80, stock: 4 }, { item: 'lurker_scale', price: 72, stock: 4 },
  { item: 'glowcap', price: 34, stock: 4 }, { item: 'emberroot', price: 36, stock: 4 }, { item: 'honeycomb', price: 38, stock: 3 }, { item: 'wild_egg', price: 18, stock: 8 } ] };

const movers = SETTLERS.map((p) => ({ ...p, make: () => bodyOf(G.sys.player, p) })), folk = new Map(); let bubble = null, bubbleOf = null, bubbleT = 0;
const P3 = new Vector3();
const pick = (l, n) => l[((n % l.length) + l.length) % l.length];
/** Offer somebody who may move in: { id, name, lines: [text], make() -> Humanoid }. A village keeps the same people. */
export function registerMover(m) { if (m && typeof m.make === 'function' && m.name && !movers.some((q) => q.id === m.id)) movers.push(m); }
/** Neighbours are different people: they move in one after the other. */
const moverFor = (v, b) => pick(movers, v.i + v.b.filter((q) => q.k === 'house').indexOf(b));
export const nameFor = (v, b) => moverFor(v, b).name;

export function init() { on('mode:changed', () => { if (G.mode !== 'play') hush(); }); }
/** The village as it is now: who should be there. Bodies are made one at a time, in update. */
export function follow(v, group) {
  let L = folk.get(v.i); if (!L) folk.set(v.i, L = { v, group, who: new Map(), cart: null }); L.v = v; L.group = group;
  const homes = v.b.filter((b) => b.k === 'house' && b.done); for (const [n, q] of L.who) if (n !== 'pedlar' && !homes.some((b) => b.n === n)) { gone(q); L.who.delete(n); }
  for (const b of homes) if (!L.who.has(b.n)) L.who.set(b.n, { n: b.n, b, h: null, lines: moverFor(v, b).lines || ['Good to have you here.'], name: nameFor(v, b), x: b.x + Math.sin(b.w) * 4, z: b.z + Math.cos(b.w) * 4, yaw: b.w, wait: 2 + b.n % 5, goal: null }); else L.who.get(b.n).b = b;
}
export function leave(i) { const L = folk.get(i); if (!L) return; for (const q of L.who.values()) gone(q); if (L.cart) M.dispose(L.cart); folk.delete(i); }
function gone(q) { if (!q.h) return; if (bubbleOf === q) hush(); const r = q.h.root; q.h = null; r.removeFromParent(); r.traverse((m) => { if (m.isMesh && m.geometry && !m.geometry.userData.shared) m.geometry.dispose(); }); unlist(q); }
function unlist(q) { if (!q.it) return; const j = G.interactables.indexOf(q.it); if (j >= 0) G.interactables.splice(j, 1); q.it = null; }
function body(L, q) {
  const p = G.sys.player; if (!p || !p.buildVillager || q.failed) return;
  try { q.h = q.n === 'pedlar' ? bodyOf(p, PEDLAR) : moverFor(L.v, q.b).make(); } catch (err) { q.failed = true; console.warn('[village] nobody moved in:', err.message); }
  if (!q.h || !q.h.root) { q.h = null; q.failed = true; return; } if (q.h.setWeaponVisible) q.h.setWeaponVisible(false); L.group.add(q.h.root);
}
const talk = (q) => { q.wait = Math.max(q.wait, 5); q.goal = null; const p = G.player.pos; q.yaw = Math.atan2(p.x - q.x, p.z - q.z); q.said = (q.said ?? -1) + 1; say(q, pick(q.lines, q.said)); };
export function greet(v, b) { const L = folk.get(v.i), q = L && L.who.get(b.n); if (q && q.h && q.h.root.visible) talk(q); else emit('toast', { text: nameFor(v, b) + ' is out.', kind: 'info' }); }
function say(q, text) { if (!bubble) { bubble = document.createElement('div'); bubble.style.cssText = 'position:fixed;left:0;top:0;z-index:9;max-width:260px;padding:7px 11px;background:rgba(24,19,44,.88);color:#fff8ea;font:600 15px/1.25 var(--f-body,sans-serif);pointer-events:none;text-align:center'; document.body.append(bubble); } bubble.textContent = text; bubble.hidden = false; bubbleOf = q; bubbleT = 4.5; }
function hush() { bubbleOf = null; if (bubble) bubble.hidden = true; }

/** A place to stroll to: in front of a building, or somewhere on the green. */
function goalOf(L, q) {
  const v = L.v, l = v.b.filter((b) => b.done && !PROJECTS[b.k].auto && b.k !== 'landing'), b = Math.random() < 0.6 && l.length ? l[Math.floor(Math.random() * l.length)] : null, a = Math.random() * 6.28, r = 3.5 + Math.random() * 6;
  const x = b ? b.x + Math.sin(b.w) * (PROJECTS[b.k].r + 1) : v.x + Math.sin(a) * r, z = b ? b.z + Math.cos(b.w) * (PROJECTS[b.k].r + 1) : v.z + Math.cos(a) * r; return heightAt(x, z) > 0.4 ? { x, z, t: 0, look: b } : null;
}
const O = { x: 0, z: 0, hit: false }; let made = 0;
export function update(dt) {
  made -= dt; const p = G.player.pos, h = G.time.hours, awake = h >= 6.5 && h < 21.5;
  for (const L of folk.values()) {
    const v = L.v, by = merchantHere(v, G.time.day, h), near = Math.hypot(p.x - v.x, p.z - v.z) < 95; let ped = L.who.get('pedlar');
    if (by && !ped && M.ready()) { const a = 5.6; ped = { n: 'pedlar', name: PEDLAR.name + ', pedlar', x: v.x + Math.sin(a) * 5.4, z: v.z + Math.cos(a) * 5.4, yaw: a + Math.PI, wait: 1e9, goal: null, h: null }; L.who.set('pedlar', ped); L.cart = M.cart(); L.cart.position.set(v.x + Math.sin(a) * 7.1, 0, v.z + Math.cos(a) * 7.1); L.cart.position.y = heightAt(L.cart.position.x, L.cart.position.z); L.cart.rotation.y = a + Math.PI; L.group.add(L.cart); if (near && G.mode === 'play') emit('toast', { text: 'A pedlar has come to ' + v.n + '.', kind: 'info' }); }
    if (!by && ped) { gone(ped); L.who.delete('pedlar'); if (L.cart) { M.dispose(L.cart); L.cart = null; } }
    for (const q of L.who.values()) {
      if (!q.h) { if (near && made <= 0 && !q.failed) { made = 0.4; body(L, q); } continue; }
      const vis = near && (q.n === 'pedlar' || (awake && !q.b.hurt)); q.h.root.visible = vis; if (!vis) { unlist(q); continue; }
      let speed = 0; const d = Math.hypot(p.x - q.x, p.z - q.z);
      if (q.goal) {
        const dx = q.goal.x - q.x, dz = q.goal.z - q.z, l = Math.hypot(dx, dz); q.goal.t += dt;
        if (l < 0.5 || q.goal.t > 26) { if (q.goal.look) q.yaw = q.goal.look.w + Math.PI; q.goal = null; q.wait = 4 + Math.random() * 9; } else if (d < 1.6) { q.goal = null; q.wait = 3; }
        else { speed = 1.15; const w = Math.atan2(dx, dz), D = Math.atan2(Math.sin(w - q.yaw), Math.cos(w - q.yaw)); q.yaw += D * Math.min(1, dt * 5); const nx = q.x + Math.sin(q.yaw) * speed * dt, nz = q.z + Math.cos(q.yaw) * speed * dt; resolveCircle(nx, nz, 0.35, O); if (heightAt(O.x, O.z) > 0.3) { q.x = O.x; q.z = O.z; } else q.goal = null; }
      } else if ((q.wait -= dt) <= 0) { q.goal = goalOf(L, q); q.wait = 3; } else if (d < 3.2) { const w = Math.atan2(p.x - q.x, p.z - q.z); q.yaw += Math.atan2(Math.sin(w - q.yaw), Math.cos(w - q.yaw)) * Math.min(1, dt * 4); }
      const y = heightAt(q.x, q.z); q.h.root.position.set(q.x, y, q.z); q.h.root.rotation.y = q.yaw; q.h.setAnim(speed ? 'walk' : 'idle'); q.h.update(dt, speed ? 0.22 : 0);
      if (!q.it) { q.it = { id: 'vil:' + v.i + ':who' + q.n, kind: 'village', x: q.x, y, z: q.z, radius: 0.5, prompt: q.n === 'pedlar' ? 'Trade' : 'Talk', label: q.name, enabled: true, auto: false, obj: null, ref: null, _m: null, use: () => { if (q.n === 'pedlar') emit('menu:open', { menu: 'shop', arg: 'village' }); else talk(q); return true; } }; G.interactables.push(q.it); }
      else if (!G.interactables.includes(q.it)) G.interactables.push(q.it); q.it.x = q.x; q.it.y = y; q.it.z = q.z;
    }
  }
  if (bubbleOf) { bubbleT -= dt; const q = bubbleOf, c = G.three && G.three.camera; if (bubbleT <= 0 || !q.h || !c) { hush(); return; } P3.set(q.x, heightAt(q.x, q.z) + (q.h.height || 1.6) + 0.35, q.z).project(c); const off = P3.z > 1 || G.mode !== 'play'; bubble.style.visibility = off ? 'hidden' : 'visible'; bubble.style.transform = 'translate(' + Math.round((P3.x + 1) / 2 * innerWidth) + 'px,' + Math.round((1 - P3.y) / 2 * innerHeight) + 'px) translate(-50%,-100%)'; }
}
