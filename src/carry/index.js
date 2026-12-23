// src/carry/index.js — team Carry (TEAMS.md): pick things up with the use button, carry them, set them down or throw them.
// The hero's own slime, wild slimes, loose things of the village (things.js), small furniture at home and small things made in the Creator.
//   init(ctx)      once, after the homestead and the Creator have loaded (main.js)
//   input(dt)      after input.update: while carrying, attack aims and throws instead of fighting
//   update(dt)     after the slimes and the pet: moves what is held and what flies
//   lift(id)       'pet' picks up the hero's slime (pet/index.js calls it). True when it was picked up.
//   state()        { name, kind } of what the hero holds, or null (for co-op, see TEAMS.md Requests)
//   addKind(k)     things that belong to another folder (src/invent/): k = { kind,
//                    near(reach) -> { ref, x, y, z, name } or null    reach(x, y, z): metres when it is in reach, else -1
//                    take(ref)   -> { obj, name, heavy, r, h, ref? } or null    it is in the hero's arms now
//                    use(ref)    -> true: the use button did something else      input(intent, ref)  before carry clears the buttons
//                    hold(ref, spot, dt)     every frame, after the hero moved    put(ref, { x, y, z, yaw })    toss(ref, { x, y, z, vx, vy, vz, yaw }) }
// Nothing here allocates per frame. Nothing is ever lost: what falls in deep water or leaves the map, or lies away from its place
// untouched for a long while, goes back to where it belongs.
import * as THREE from 'three';
import { G, on, emit, heightAt, waterDepthAt, inWorld, HOME_LOT } from '../core.js';
import { KINDS, SPOTS, figure } from './things.js';
import { all as wildSlimes } from '../anime/slimes.js';
import { itemByType } from '../home/catalog.js';

const GRAV = 18, REACH = 2.5, AWAY_T = 240, HOME_KEY = 'lumenreach:carryHome', OWN = 10000, TURN = Math.PI / 8;
const HUG = new Set([2, 3, 15, 16, 17, 30, 32]), OVER = new Set([20, 21, 22]);
let scene = null, post = null, playing = false, checkT = 0, told = false, aiming = false, atkWas = true;
const props = [], flights = [];
/** What the hero holds: kind 'prop' | 'pet' | 'wild' | 'home'. */
const held = { on: false, kind: '', ref: null, obj: null, name: '', heavy: false, r: 0.3, h: 0.5, t: 0, q: null, squeakT: 0 };
let cand = null, candKind = '', candDist = 0;
const others = new Map();                                     // kind -> what another folder lets the hero carry (addKind)
export function addKind(k) { others.set(k.kind, k); }
const sound = (name, x, z, vol = 0.5) => { const a = G.sys.audio; if (a && a.play) a.play(name, { x, z, vol }); };
const toast = (text) => emit('toast', { text, kind: 'info' });
const petOf = () => (G.sys.pet && G.sys.pet.companion ? G.sys.pet.companion() : null);
const _o = { x: 0, y: 0, z: 0 }, _fx = { x: 0, y: 0, z: 0, count: 6, color: '#fff4c8', scale: 1 };
function puff(type, x, y, z, color) { const f = G.sys.fx; if (!f || !f.spawn) return; _fx.x = x; _fx.y = y; _fx.z = z; _fx.color = color || '#fff4c8'; f.spawn(type, _fx); }

// ---------------------------------------------------------------- the loose things of the village
function makeProp(kind, x, z) {
  const k = KINDS[kind], obj = figure(kind), w = G.sys.world, f = w && w.freeSpot ? w.freeSpot(x, z, k.r) || { x, z } : { x, z };
  const p = { kind, k, obj, x: f.x, y: 0, z: f.z, hx: f.x, hz: f.z, yaw: Math.random() * 6.28, mode: 'rest', obs: 0, goneT: 0, still: 0, stackOn: null };
  p.y = heightAt(p.x, p.z); scene.add(obj); rest(p); return p;
}
function block(p, want) {
  const w = G.sys.world; if (!w || !p.k.stacks || !w.addObstacle) return;
  if (want && !p.obs) p.obs = w.addObstacle({ x: p.x, z: p.z, r: p.k.r + 0.02 }); else if (!want && p.obs) { w.removeObstacle(p.obs); p.obs = 0; }
}
function rest(p) { p.mode = 'rest'; p.still = 0; p.obj.visible = true; p.obj.position.set(p.x, p.y, p.z); p.obj.rotation.set(0, p.yaw, 0); block(p, true); }
/** Back to its own place, with a little puff. */
function goHome(p) {
  block(p, false);
  for (const o of props) if (o.stackOn === p) { o.stackOn = null; if (o.mode === 'rest') fall(o); }
  p.stackOn = null; p.x = p.hx; p.z = p.hz; p.y = heightAt(p.x, p.z); rest(p); puff('dust', p.x, p.y + 0.2, p.z);
}
function vanish(p, t) { block(p, false); p.mode = 'gone'; p.goneT = t; p.obj.visible = false; for (const o of props) if (o.stackOn === p) { o.stackOn = null; fall(o); } }
/** A crate whose support went away drops onto what is below. */
function fall(p) { block(p, false); p.y = floorUnder(p.x, p.z, p.y, p); rest(p); }
/** Top of the resting crates at (x, z), not above y (+5 cm). -1e9 when none. */
function crateTop(x, z, y, skip) {
  let best = -1e9;
  for (let i = 0; i < props.length; i++) {
    const c = props[i]; if (c === skip || c.mode !== 'rest' || !c.k.stacks) continue;
    if (Math.abs(x - c.x) > 0.46 || Math.abs(z - c.z) > 0.46) continue;
    const top = c.y + c.k.h; if (top <= y + 0.05 && top > best) best = top;
  }
  return best;
}
const floorUnder = (x, z, y, skip) => Math.max(heightAt(x, z), crateTop(x, z, y, skip));

// ---------------------------------------------------------------- what can be picked up near the hero
function homeLive() { const h = G.sys.home; return !!(h && h.ready && h.plot && h.owns && h.owns(G.player.pos.x, G.player.pos.z, 2)); }
function homeSmall(q) {
  if (!q) return false;
  if (q[0] >= OWN) { const hm = G.sys.homemade; return !!(hm && hm.build); }
  return !!(itemByType(q[0]) && (HUG.has(q[0]) || OVER.has(q[0])));   // the catalog's 'fixed' means one size only, not bolted down
}
function seatAt(q) { const e = q && q[0] < OWN ? itemByType(q[0]) : null; return !!(e && (e.seat || e.bed)); }
function homeName(q) {
  if (!q) return 'Thing';
  if (q[0] >= OWN) { const hm = G.sys.homemade, o = hm && hm.objectOf ? hm.objectOf(q[0]) : null; return (o && o.name) || 'Something you made'; }
  const e = itemByType(q[0]); return (e && e.name) || 'Thing';
}
/** Distance when (x, y, z) is in reach and roughly in front of the hero, else -1. */
function reach(x, y, z) {
  const P = G.player, dx = x - P.pos.x, dz = z - P.pos.z, d = Math.hypot(dx, dz);
  if (d > candDist || Math.abs(P.pos.y - y) > 1.6) return -1;
  if (d < 0.9) return d;
  return (dx * Math.sin(P.yaw) + dz * Math.cos(P.yaw)) / d > 0.2 ? d : -1;
}
function look() {
  cand = null; candKind = ''; candDist = REACH;
  for (let i = 0; i < props.length; i++) {
    const p = props[i]; if (p.mode !== 'rest') continue;
    if (p.k.stacks && crateTop(p.x, p.z, 99, p) > p.y + p.k.h - 0.05) continue;   // a crate with another on top: the top one first
    if (p.k.stacks && G.player.pos.y > p.y + p.k.h - 0.1) continue;   // not one under the hero's own feet
    const d = reach(p.x, p.y, p.z); if (d >= 0) { cand = p; candKind = 'prop'; candDist = d; }
  }
  const list = wildSlimes();
  for (let i = 0; i < list.length; i++) { const s = list[i]; if (s.held || !s.root || !s.root.visible) continue; const d = reach(s.x, s.root.position.y, s.z); if (d >= 0) { cand = s; candKind = 'wild'; candDist = d; } }
  if (homeLive()) {
    const items = G.sys.home.plot.items;
    for (let n = 0; n < items.length; n++) { const q = items[n]; if (!homeSmall(q)) continue; const x = HOME_LOT.x0 + q[1] / 4, z = HOME_LOT.z0 + q[2] / 4, d = reach(x, heightAt(x, z), z); if (d >= 0) { cand = n; candKind = 'home'; candDist = d; } }
  }
  for (const k of others.values()) { const c = k.near(reach); if (c) { cand = c; candKind = k.kind; candDist = Math.max(0, reach(c.x, c.y, c.z)); } }
  const pet = petOf();   // the slime has its own post (pet/index.js) that calls lift('pet'); leave it the button when it is nearer
  if (cand !== null && pet && pet.fig.root.visible && Math.hypot(pet.s.x - G.player.pos.x, pet.s.z - G.player.pos.z) < candDist + 0.3) cand = null;
}
function candPos(out) {
  if (others.has(candKind)) { out.x = cand.x; out.y = cand.y; out.z = cand.z; }
  else if (candKind === 'prop') { out.x = cand.x; out.z = cand.z; out.y = cand.y; }
  else if (candKind === 'wild') { out.x = cand.x; out.z = cand.z; out.y = cand.root.position.y; }
  else { const q = G.sys.home.plot.items[cand]; out.x = HOME_LOT.x0 + q[1] / 4; out.z = HOME_LOT.z0 + q[2] / 4; out.y = heightAt(out.x, out.z); }
  return out;
}
function candName() { return others.has(candKind) ? cand.name : candKind === 'prop' ? cand.k.name : candKind === 'wild' ? 'Wild slime' : homeName(G.sys.home.plot.items[cand]); }

// ---------------------------------------------------------------- picking up and putting down
function canHold() {
  const P = G.player; return playing && !held.on && G.mode === 'play' && P.state !== 'swim' && P.state !== 'climb' && P.state !== 'glide' && P.state !== 'dead' && P.state !== 'action';
}
function begin(kind, ref, obj, name, heavy, r, h) {
  Object.assign(held, { on: true, kind, ref, obj, name, heavy, r, h, t: 0, squeakT: 2 + Math.random() * 3 });
  G.player.carryMul = heavy ? 0.78 : 0.93; aiming = false; arms(true);
  if (!told) { told = true; toast('Attack throws it. Use sets it down.'); }
  post.prompt = 'Set down'; post.label = name; post.enabled = true; emit('carry:changed', { name, kind });
}
export function lift(id) {
  if (!canHold() || !post) return false;
  if (id === 'pet') {
    const pet = petOf(); if (!pet || !pet.fig.root.visible || (pet.look && pet.look.stay)) return false;
    pet.s.held = true; begin('pet', pet, null, (pet.look && pet.look.name) || 'Slime', false, 0.3, 0.55);
    sound('chime', pet.s.x, pet.s.z, 0.3); return true;
  }
  return false;
}
function pickCand() {
  if (cand === null || !canHold()) return false;
  if (others.has(candKind)) { const c = cand, t = others.get(candKind).take(c.ref); if (!t) return false; begin(candKind, t.ref || c.ref, t.obj, t.name, !!t.heavy, t.r, t.h); cand = null; return true; }
  if (candKind === 'prop') {
    const p = cand; block(p, false); for (const o of props) if (o.stackOn === p) o.stackOn = null;
    p.stackOn = null; p.mode = 'held'; begin('prop', p, p.obj, p.k.name, !!p.k.heavy, p.k.r, p.k.h); sound('ui_click', p.x, p.z, 0.4); return true;
  }
  if (candKind === 'wild') { const s = cand; s.held = true; begin('wild', s, s.root, 'Wild slime', false, 0.32, 0.6); sound('chime', s.x, s.z, 0.35); return true; }
  const home = G.sys.home;
  if (!home.canEdit()) { toast('Only the keeper of this homestead moves things here.'); sound('denied', G.player.pos.x, G.player.pos.z, 0.4); return false; }
  const n = cand, q = home.plot.items[n].slice(), obj = homeFigure(q[0]); if (!obj) return false;
  const res = home.apply({ t: 'item', a: 'del', n }); if (!res || res.ok === false) { toast('That one stays where it is.'); return false; }
  keepPending(q); scene.add(obj);
  const bb = new THREE.Box3().setFromObject(obj), hh = Math.min(1, Math.max(0.2, bb.max.y - bb.min.y)), rr = Math.min(0.5, Math.max(0.15, Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2));   // once per lift: held at its real size
  begin('home', q, obj, homeName(q), OVER.has(q[0]), rr, hh); held.q = q; cand = null; sound('ui_click', G.player.pos.x, G.player.pos.z, 0.4); return true;
}
function homeFigure(type) {
  if (type >= OWN) {
    const hm = G.sys.homemade, g = hm && hm.build ? hm.build(type) : null; if (!g) return null;
    const b = new THREE.Box3().setFromObject(g), w = Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z);
    if (!(w > 0) || w > 1.7) { toast('That is too big to lift.'); return null; } return g;
  }
  const d = G.sys.home.part && G.sys.home.part('decor'), f = d && d.photoFigure ? d.photoFigure(type) : null; if (!f) return null;
  const obj = f.obj; f.free(); return obj;
}
function keepPending(q) { try { localStorage.setItem(HOME_KEY, JSON.stringify(q)); } catch (err) { /* private mode: nothing to keep */ } }
function clearPending() { try { localStorage.removeItem(HOME_KEY); } catch (err) { /* nothing to clear */ } }
/** Index of a record identical to q still in the homestead (a resync can bring back the one in the arms), or -1. */
function sameAt(q) {
  const it = G.sys.home.plot.items;
  for (let i = 0; i < it.length; i++) { const e = it[i]; if (e && e[0] === q[0] && e[1] === q[1] && e[2] === q[2] && e[3] === q[3]) return i; }
  return -1;
}
/** A homestead thing that was in the arms when the game closed goes back to where it stood. */
function restorePending() {
  let q = null; try { q = JSON.parse(localStorage.getItem(HOME_KEY) || 'null'); } catch (err) { q = null; }
  if (!Array.isArray(q)) return true;
  const home = G.sys.home; if (!home || !home.ready || !home.canEdit || !home.canEdit()) return false;
  if (sameAt(q) >= 0) { clearPending(); return true; }   // the saved homestead still has it: never make two
  const r = home.apply({ t: 'item', a: 'put', v: q }); if (r && r.ok !== false) clearPending(); return true;
}
/** Put the homestead thing q at (x, z); if the homestead says no, back where it was. */
function placeHome(q, x, z, yaw) {
  const home = G.sys.home, v = q.slice();
  const old = sameAt(q); if (old >= 0) home.apply({ t: 'item', a: 'del', n: old });   // it came back while held: move that one, do not copy it
  v[1] = Math.round((x - HOME_LOT.x0) * 4); v[2] = Math.round((z - HOME_LOT.z0) * 4); v[3] = ((Math.round(yaw / TURN) % 16) + 16) % 16;
  let r = home.owns(x, z) ? home.apply({ t: 'item', a: 'put', v }) : null;
  if (!r || r.ok === false) { r = home.apply({ t: 'item', a: 'put', v: q }); const bx = HOME_LOT.x0 + q[1] / 4, bz = HOME_LOT.z0 + q[2] / 4; puff('dust', bx, heightAt(bx, bz) + 0.3, bz); }
  clearPending();
}

/** End holding without placing anything: the caller has put it somewhere. */
function release() {
  held.on = false; held.ref = null; held.obj = null; held.q = null; aiming = false; G.player.carryMul = 1; arms(false);
  arc.visible = false; mark.visible = false; post.prompt = 'Pick up'; emit('carry:changed', { name: null });
}
/** Gently, in front of the hero. */
export function setDown() {
  if (!held.on) return false;
  const P = G.player, sx = Math.sin(P.yaw), sz = Math.cos(P.yaw), d = 0.55 + held.r, w = G.sys.world;
  let x = P.pos.x + sx * d, z = P.pos.z + sz * d;
  const kind = held.kind, ref = kind === 'home' ? held.q : held.ref, obj = held.obj;
  if (others.has(kind)) { holdSpot(_o); release(); others.get(kind).put(ref, { x, y: _o.y, z, yaw: P.yaw }); return true; }
  const onCrate = kind === 'prop' && ref.k.stacks && crateTop(x, z, P.pos.y + 0.9, ref) > -1e8;   // a crate goes on top, not pushed aside
  if (!onCrate && w && w.resolveCircle) { const o = w.resolveCircle(x, z, held.r * 0.8, _r); if (o && o.hit) { x = o.x; z = o.z; } }
  release();
  if (kind === 'home') { if (obj) obj.removeFromParent(); placeHome(ref, x, z, P.yaw); sound('ui_click', x, z, 0.25); }
  else land(kind, ref, x, floorUnder(x, z, P.pos.y + 0.9, ref), z, P.yaw, 0, true);
  return true;
}
const _r = { x: 0, z: 0, hit: false };
/** Where a thing comes to rest. soft: set down by hand. speed: how hard it landed. */
function land(kind, ref, x, y, z, yaw, speed, soft) {
  if (!inWorld(x, z, 2) || waterDepthAt(x, z) > 0.45) {   // deep water or the edge of the world: it comes back
    puff('splash', x, Math.max(y, 0), z, '#bfe6ff'); sound('splash', x, z, 0.4);
    if (kind === 'prop') { goHome(ref); return; }
    x = G.player.pos.x; z = G.player.pos.z; y = heightAt(x, z);
  }
  if (kind === 'prop') {
    const p = ref; p.x = x; p.z = z; p.yaw = yaw; p.y = y;
    if (p.k.breaks && speed > 6) { vanish(p, 60); sound('shatter', x, z, 0.6); puff('hitSpark', x, y + 0.3, z, '#e7a17a'); puff('dust', x, y + 0.2, z, '#d9a27c'); return; }
    if (p.k.food && feed(x, z)) { vanish(p, 30); return; }
    if (p.k.hits && speed > 4) stagger(x, z);
    if (p.k.stacks) {
      const top = crateTop(x, z, y + 1.2, p);
      if (top > -1e8) for (const o of props) if (o !== p && o.mode === 'rest' && o.k.stacks && Math.abs(o.x - x) < 0.46 && Math.abs(o.z - z) < 0.46 && Math.abs(o.y + o.k.h - top) < 0.01) { p.x = o.x; p.z = o.z; p.yaw = o.yaw; p.stackOn = o; p.y = top; }
    }
    rest(p); if (!soft) puff('dust', x, y + 0.1, z); sound(soft ? 'ui_click' : 'land', x, z, soft ? 0.25 : 0.45); return;
  }
  if (kind === 'pet') {
    const pet = ref; pet.place(x, y, z, yaw); pet.s.held = false;
    if (soft) { if (G.sys.pet.stroke) G.sys.pet.stroke(); } else { pet.jump(3.2); pet.wobble(1.2); pet.mood('happy', 2.5); sound('chime', x, z, 0.35); puff('dust', x, y + 0.1, z); }
    return;
  }
  if (kind === 'wild') {
    const s = ref; s.x = s.sx = s.ex = x; s.z = s.sz = s.ez = z; s.t = s.dur = 0; s.rest = 1; s.yaw = yaw; s.turn = 0;
    s.root.rotation.set(0, yaw, 0); s.root.position.set(x, heightAt(x, z) + 0.015, z); if (s.body) { s.body.position.y = 0; s.body.scale.set(1, 1, 1); } s.held = false;
    if (!soft) { puff('dust', x, y + 0.1, z); sound('chime', x, z, 0.3); }
  }
}
/** Fruit near a slime is eaten. True when somebody ate it. */
function feed(x, z) {
  const pet = petOf();
  if (pet && pet.fig.root.visible && !pet.s.held && Math.hypot(pet.s.x - x, pet.s.z - z) < 1.8) { pet.mood('happy', 3); pet.jump(3); pet.wobble(1); if (pet.burst) pet.burst(6); sound('chime', x, z, 0.45); emit('carry:fed', { who: 'pet' }); return true; }
  const list = wildSlimes();
  for (let i = 0; i < list.length; i++) { const s = list[i]; if (!s.held && Math.hypot(s.x - x, s.z - z) < 1.5) { puff('heal', s.x, s.root.position.y + 0.5, s.z, '#ffe08a'); sound('chime', x, z, 0.35); emit('carry:fed', { who: 'wild' }); return true; } }
  return false;
}
/** A stone that lands next to a small foe makes it stagger. Never a boss. */
function stagger(x, z) {
  const list = G.enemies || [];
  for (let i = 0; i < list.length; i++) {
    const e = list[i]; if (!e || !e.alive || e.removed || e._dying || e.external || e.boss || (e.def && e.def.boss)) continue;
    const ex = e.pos ? e.pos.x : e.x, ez = e.pos ? e.pos.z : e.z; if (!(Math.hypot(ex - x, ez - z) < 1.7)) continue;
    e.staggerT = Math.max(e.staggerT || 0, 1.2); puff('hitSpark', ex, (e.pos ? e.pos.y : heightAt(ex, ez)) + 0.8, ez); sound('stagger', ex, ez, 0.5); emit('carry:stagger', { id: e.id });
  }
}

// ---------------------------------------------------------------- throwing
const _v = { vx: 0, vy: 0, vz: 0 };
function throwVel(out) { const P = G.player, sp = held.heavy ? 5 : 7; out.vx = Math.sin(P.yaw) * sp; out.vz = Math.cos(P.yaw) * sp; out.vy = held.heavy ? 4 : 4.5; return out; }
function toss() {
  if (!held.on) return;
  throwVel(_v); holdSpot(_o);
  if (others.has(held.kind)) { const k = others.get(held.kind), ref = held.ref; release(); k.toss(ref, { x: _o.x, y: _o.y, z: _o.z, vx: _v.vx, vy: _v.vy, vz: _v.vz, yaw: G.player.yaw }); sound('ui_click', _o.x, _o.z, 0.35); return; }
  const f = { kind: held.kind, ref: held.kind === 'home' ? held.q : held.ref, obj: held.obj, x: _o.x, y: _o.y, z: _o.z, vx: _v.vx, vy: _v.vy, vz: _v.vz, yaw: G.player.yaw, r: held.r, spin: (Math.random() - 0.5) * 6 };
  if (f.kind === 'prop') f.ref.mode = 'fly';
  if (f.kind === 'pet') f.ref.mood('happy', 2);
  flights.push(f); sound('ui_click', f.x, f.z, 0.35); release();
}
function flyStep(f, dt) {
  f.vy -= GRAV * dt; let nx = f.x + f.vx * dt, nz = f.z + f.vz * dt; const w = G.sys.world;
  if (w && w.resolveCircle) { const o = w.resolveCircle(nx, nz, f.r * 0.7, _r); if (o && o.hit) { f.vx *= -0.2; f.vz *= -0.2; nx = o.x; nz = o.z; } }
  f.x = nx; f.z = nz; f.y += f.vy * dt;
  const g = floorUnder(f.x, f.z, f.y + 0.2, f.kind === 'prop' ? f.ref : null);
  if (f.y <= g || f.y < -20) {
    const speed = Math.hypot(f.vx, f.vy, f.vz);
    if (f.kind === 'home') { if (f.obj) f.obj.removeFromParent(); placeHome(f.ref, f.x, f.z, f.yaw); puff('dust', f.x, g + 0.1, f.z); sound('land', f.x, f.z, 0.4); }
    else land(f.kind, f.ref, f.x, g, f.z, f.yaw, speed, false);
    return true;
  }
  if (f.kind === 'pet') { f.ref.place(f.x, f.y, f.z, f.yaw); f.ref.update(dt, true); }
  else if (f.kind === 'wild') f.ref.root.position.set(f.x, f.y, f.z);
  else if (f.obj) { f.obj.position.set(f.x, f.y, f.z); f.obj.rotation.x += f.spin * dt; }
  return false;
}

// ---------------------------------------------------------------- the arc that shows where a throw lands
// Round beads, evenly spaced in time, so the path reads as a dotted line rather than loose squares.
const ARC_N = 40, _am = new THREE.Matrix4();
let arc = null, mark = null;
function makeArc() {
  arc = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff4c8', transparent: true, opacity: 0.85, depthWrite: false }), ARC_N);
  arc.count = 0;
  arc.frustumCulled = false; arc.visible = false; arc.renderOrder = 5; scene.add(arc);
  mark = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 28), new THREE.MeshBasicMaterial({ color: '#fff4c8', transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
  mark.rotation.x = -Math.PI / 2; mark.visible = false; mark.renderOrder = 5; scene.add(mark);
}
function showArc() {
  throwVel(_v); holdSpot(_o);
  let x = _o.x, y = _o.y, z = _o.z, vy = _v.vy, n = 0; const dt = 0.035, skip = held.kind === 'prop' ? held.ref : null;
  for (let i = 0; i < 110; i++) {
    if (n < ARC_N && i > 1) { _am.makeTranslation(x, y, z); arc.setMatrixAt(n, _am); n++; }
    vy -= GRAV * dt; x += _v.vx * dt; z += _v.vz * dt; y += vy * dt;
    const g = floorUnder(x, z, y + 0.2, skip); if (y <= g) { y = g; break; }
  }
  arc.count = n; arc.instanceMatrix.needsUpdate = true; arc.visible = true;
  mark.position.set(x, y + 0.04, z); mark.visible = true;
}

// ---------------------------------------------------------------- the hero's arms
/** Hug: arms round it in front of the chest. Overhead: both arms up. Written onto the hero's pose channels (player.js). */
function heldArms(p) {
  const up = held.heavy;
  p[10] = up ? 2.7 : 1.05; p[11] = up ? 0.15 : 0.45; p[12] = up ? 0.35 : 0.15; p[13] = up ? 0.35 : 0.9;
  p[14] = up ? 2.7 : 1.05; p[15] = up ? 0.15 : 0.45; p[16] = up ? 0.35 : 0.15; p[17] = up ? 0.35 : 0.9;
}
let armed = null;
function arms(want) {
  const h = G.player.hum;
  if (armed && (armed !== h || !want)) { delete armed.heldArms; if (armed.setWeaponVisible) armed.setWeaponVisible(true); armed = null; }
  if (want && h) { h.heldArms = heldArms; if (h.setWeaponVisible) h.setWeaponVisible(false); armed = h; }
}
/** Where a held thing sits, world space. */
function holdSpot(out) {
  const P = G.player, f = held.heavy ? 0.1 : 0.42, s = Math.sin(P.yaw), c = Math.cos(P.yaw);
  out.x = P.pos.x + s * f; out.z = P.pos.z + c * f; out.y = P.pos.y + (held.heavy ? 1.85 : 0.72 - held.h * 0.35);
  return out;
}

// ---------------------------------------------------------------- the frame
export function input() {
  if (!held.on) { aiming = false; atkWas = true; return; }
  const it = G.intent; if (!it) return;
  const k = others.get(held.kind); if (k) { k.input(it, held.ref); if (!held.on) return; }
  // Own edge tracking: the intent levels below are cleared each frame so the
  // sword stays quiet, which also hides the release from input.js.
  const down = !!(it.attackHeld || it.attack);
  if (down && !atkWas) aiming = true;
  if (aiming && !down) toss();
  else if (it.attack && it.attackReleased && !it.attackHeld) toss();   // tap shorter than a frame
  atkWas = down;
  if (it.drop && held.on) setDown();
  it.attack = false; it.attackHeld = false; it.attackReleased = false; it.attackHeldT = 0; it.skill = false; it.ult = false; it.dash = false;
}
let pendingT = 2;
export function update(dt) {
  if (!playing) return;
  if (G.mode !== 'play' && G.mode !== 'dialogue') return;
  if (pendingT > 0) { pendingT -= dt; if (pendingT <= 0 && !restorePending()) pendingT = 2; }
  for (let i = flights.length - 1; i >= 0; i--) if (flyStep(flights[i], dt)) flights.splice(i, 1);
  const P = G.player;
  for (let i = 0; i < props.length; i++) {
    const p = props[i];
    if (p.mode === 'gone') { p.goneT -= dt; if (p.goneT <= 0) goHome(p); continue; }
    if (p.mode !== 'rest') continue;
    if (p.k.stacks) {   // the crate is a wall, unless the hero stands on it
      const top = p.y + p.k.h, near = Math.abs(P.pos.x - p.x) < 1.4 && Math.abs(P.pos.z - p.z) < 1.4;   // wider than the wall, so a jump can clear it
      if (p.obs && near && P.pos.y >= top - 0.06) block(p, false); else if (!p.obs && !(near && P.pos.y >= top - 0.3)) block(p, true);
    }
    if (p.x !== p.hx || p.z !== p.hz) { p.still += dt; if (p.still > AWAY_T && Math.hypot(P.pos.x - p.x, P.pos.z - p.z) > 6) goHome(p); }
  }
  if (held.on) holding(dt);
  checkT -= dt;
  if (checkT <= 0) {
    checkT = 0.12;
    if (G.interactables[0] !== post) { const i = G.interactables.indexOf(post); if (i >= 0) G.interactables.splice(i, 1); G.interactables.unshift(post); }   // first, so it wins a tie
    if (held.on) post.enabled = G.mode === 'play';
    else {
      look(); post.enabled = cand !== null && G.mode === 'play';
      if (post.enabled) { candPos(_o); post.x = _o.x; post.y = _o.y; post.z = _o.z; post.label = candName(); post.prompt = 'Pick up'; }
      post.radius = post.enabled && candKind === 'home' && seatAt(G.sys.home.plot.items[cand]) ? 0.8 : 0.3;   // a seat: 'Sit' from a step away, 'Pick up' right beside it
    }
  }
  if (held.on) { post.x = P.pos.x; post.y = P.pos.y; post.z = P.pos.z; }
}
function holding(dt) {
  const P = G.player; held.t += dt;
  if (P.hum !== armed) arms(true);
  if (P.state === 'swim' || P.state === 'climb' || P.state === 'glide' || P.state === 'dead' || (P.airTime || 0) > 1.2) { setDown(); return; }
  holdSpot(_o); const sp = Math.hypot(P.vel.x, P.vel.z), bob = Math.sin(held.t * 7) * 0.02 * Math.min(1, sp);
  if (held.kind === 'pet') {
    const pet = held.ref; pet.place(_o.x, _o.y - 0.1 + bob, _o.z, P.yaw + Math.PI); pet.update(dt, true); pet.fig.glow((G.env && G.env.night) || 0);
    held.squeakT -= dt; if (held.squeakT <= 0) { held.squeakT = 3 + Math.random() * 4; if (pet.s.mood !== 'sleep') { pet.wobble(0.35); sound('chime', _o.x, _o.z, 0.18); } }
    if (held.t > 8 && pet.s.mood !== 'sleep' && sp < 0.3) pet.mood('sleep', 30);
    else if (pet.s.mood === 'sleep' && sp > 3) pet.mood('calm', 1);
  } else if (held.kind === 'wild') {
    const s = held.ref; s.root.position.set(_o.x, _o.y - 0.15 + bob, _o.z); s.root.rotation.set(-0.3, P.yaw + Math.PI, 0);
    if (s.body) { const st = 1 + Math.sin(held.t * 9) * 0.06, w = 1 / Math.sqrt(st); s.body.scale.set(w, st, w); }
    held.squeakT -= dt; if (held.squeakT <= 0) { held.squeakT = 3 + Math.random() * 4; sound('chime', _o.x, _o.z, 0.15); }
  } else if (others.has(held.kind)) { _o.y += bob; others.get(held.kind).hold(held.ref, _o, dt); }
  else if (held.obj) { held.obj.position.set(_o.x, _o.y + bob, _o.z); held.obj.rotation.set(0, P.yaw, 0); }
  if (aiming) showArc(); else if (arc.visible) { arc.visible = false; mark.visible = false; }
}

/** Put everything back where it belongs, for the title screen or a new game. */
function clearAll() {
  if (held.on) {
    const kind = held.kind, ref = held.ref, obj = held.obj, q = held.q; release();
    if (others.has(kind)) others.get(kind).put(ref, null);
    else if (kind === 'home') { if (obj) obj.removeFromParent(); if (q && G.sys.home && G.sys.home.canEdit && G.sys.home.canEdit()) placeHome(q, HOME_LOT.x0 + q[1] / 4, HOME_LOT.z0 + q[2] / 4, q[3] * TURN); }
    else if (kind === 'pet') ref.s.held = false; else if (kind === 'wild') ref.held = false; else if (kind === 'prop') goHome(ref);
  }
  for (const f of flights) { if (f.kind === 'pet') f.ref.s.held = false; else if (f.kind === 'wild') f.ref.held = false; else if (f.kind === 'prop') goHome(f.ref); else if (f.obj) f.obj.removeFromParent(); }
  flights.length = 0;
}
function start() {
  clearAll(); playing = true; pendingT = 2;
  if (!props.length) for (const [k, x, z] of SPOTS) props.push(makeProp(k, x, z)); else for (const p of props) goHome(p);
  if (!G.interactables.includes(post)) G.interactables.push(post);
}
function use() { const k = held.on && others.get(held.kind); return k && k.use(held.ref) ? true : held.on ? setDown() : pickCand(); }
/** Another folder's thing goes straight into the arms: { ref, obj, name, heavy, r, h }. */
export function give(kind, t) { if (!others.has(kind) || !canHold() || !post) return false; begin(kind, t.ref, t.obj, t.name, !!t.heavy, t.r, t.h); return true; }
/** The thing in the arms went somewhere else: its folder has already dealt with it. */
export function letGo(kind) { if (held.on && held.kind === kind) release(); }
export function state() { return held.on ? { name: held.name, kind: held.kind } : null; }
/** For checks from the console: the props and what is held. */
export function debug() { return { held: held.on ? held.name : null, aiming, cand: cand === null ? null : candName(), flights: flights.length, props: props.map((p) => ({ kind: p.kind, mode: p.mode, x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2) })) }; }

export function init(ctx) {
  scene = ctx.scene; makeArc();
  post = { id: 'carry', kind: 'carry', x: 0, y: 0, z: 0, radius: 0.3, prompt: 'Pick up', label: '', enabled: false, auto: false, obj: null, ref: null, _m: null, use };
  G.player.floorAt = (x, z, y) => crateTop(x, z, y, null);   // player.js: the hero can stand on a crate (TEAMS.md)
  on('game:start', start);
  on('mode:changed', ({ mode }) => { if (mode === 'title' || mode === 'boot') { clearAll(); playing = false; } });
  on('player:teleport', () => { if (held.on) setDown(); });
  on('hit', (ev) => { if (held.on && ev && ev.target === 'hero' && ev.amount > 0) setDown(); });
  if ((G.mode === 'play' || G.mode === 'dialogue') && G.interactables) start();
}
