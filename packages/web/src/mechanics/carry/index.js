// src/mechanics/carry/index.js — team Carry (TEAMS.md): pick things up with the use button, carry them, set them down or throw them.
// The hero's own slime, wild slimes, loose things of the village (things.js), small furniture at home and small things made in the Creator.
//   init(ctx)      once, after the homestead and the Creator have loaded (main.js)
//   input(dt)      after input.update: while carrying, holding attack aims, letting go throws, a tap sets down (throw.js, impact.js)
//   update(dt)     after the slimes and the pet: moves what is held and what flies
//   lift(id)       'pet' picks up the hero's slime (pet/index.js calls it). True when it was picked up.
//   late(dt)       after the friends were moved: what they hold (share.js)
//   state()        { name, kind, way } of what the hero holds, or null
// How it is held: ways.js chooses from size and weight, carrier.js moves it with the body, hands.js puts the palms on it. CARRY.md
//   addKind(k)     things that belong to another folder (src/worlds/dwamptopia/equipment/invent/): k = { kind,
//                    near(reach) -> { ref, x, y, z, name } or null    reach(x, y, z): metres when it is in reach, else -1
//                    take(ref)   -> { obj, name, heavy, r, h, kg?, grip?, live?, soft?, squash?, ref? } or null    it is in the hero's arms now
//                    use(ref)    -> true: the use button did something else      input(intent, ref)  before carry clears the buttons
//                    hold(ref, spot, dt)     every frame, after the hero moved; obj already is at spot { x, y, z, q }    put(ref, { x, y, z, yaw })    toss(ref, { x, y, z, vx, vy, vz, yaw }) }
//   friendHolds(slot, t)   shows a friend with a thing of another folder in their hands; null: empty again
// Nothing here allocates per frame. Nothing is ever lost: what falls in deep water or leaves the map, or lies away from its place
// untouched for a long while, goes back to where it belongs.
import * as THREE from 'three';
import { G, on, emit, heightAt, waterDepthAt, inWorld, HOME_LOT } from '../../core.js';
import { KINDS, SPOTS, figure } from './things.js';
import { all as wildSlimes } from '../../worlds/dwamptopia/creatures/slimes.js';
import { itemByType } from '../../worlds/dwamptopia/housing/home/catalog.js';
import { buildSlime, SCALE } from '../../pets/model.js';
import { cleanLook } from '../../pets/look.js';
import { waysFor, bodyOf, paceOf, WAYS, WAY_NAMES } from './ways.js';
import { Carrier } from './carrier.js';
import * as living from './living.js';
import * as share from './share.js';
import * as hands from './hands.js';
import * as hit from './impact.js';
import { aloft } from './aloft.js';
import { GRAV, HOLD, FULL, speedOf, riseOf, bounce, rebound } from './throw.js';

const REACH = 2.5, AWAY_T = 240, HOME_KEY = 'lumenreach:carryHome', OWN = 10000, TURN = Math.PI / 8;
const HUG = new Set([2, 3, 15, 16, 17, 30, 32]), OVER = new Set([20, 21, 22]);
let scene = null, post = null, playing = false, checkT = 0, told = false, aiming = false, atkWas = true, atkT = -1, aimT = 0, charge = 0;
const props = [], flights = [];
/** What the hero holds: kind 'prop' | 'pet' | 'wild' | 'home'. */
const held = { on: false, kind: '', ref: null, obj: null, name: '', heavy: false, r: 0.3, h: 0.5, t: 0, q: null, squeakT: 0, thing: null, c: null, ways: [], net: null, down: null, helper: -1, away: 0 };
/** I hold the other end of a friend's thing: their seat, or -1. */
let helpingAt = -1, still = 0, tossT = 0, tossV = null;
const rain = () => !!(G.env && !G.env.indoors && /rain|storm/.test(G.env.weather || ''));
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
  const W = G.sys.wildlife;
  if (W && W.liftable) for (const a of W.liftable()) { const d = reach(a.x, a.root.position.y, a.z); if (d >= 0) { cand = a; candKind = 'animal'; candDist = d; } }
  const mine = W && W.pets && W.pets.mineNow ? W.pets.mineNow() : null;
  if (mine && !mine.held && mine.root && mine.root.visible && still > 0.3) { const d = reach(mine.x, mine.root.position.y, mine.z); if (d >= 0 && d < 1.4) { cand = mine; candKind = 'mypet'; candDist = d; } }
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
  else if (candKind !== 'home') { out.x = cand.x; out.z = cand.z; out.y = cand.root.position.y; }
  else { const q = G.sys.home.plot.items[cand]; out.x = HOME_LOT.x0 + q[1] / 4; out.z = HOME_LOT.z0 + q[2] / 4; out.y = heightAt(out.x, out.z); }
  return out;
}
const petName = (a) => { const q = G.sys.wildlife.pets, e = q.list()[q.outNow()]; return (e && e.n) || a.name; };
function candName() { return others.has(candKind) ? cand.name : candKind === 'prop' ? cand.k.name : candKind === 'wild' ? 'Kevin' : candKind === 'animal' ? cand.name : candKind === 'mypet' ? petName(cand) : homeName(G.sys.home.plot.items[cand]); }

// ---------------------------------------------------------------- picking up and putting down
function canHold() {
  const P = G.player; return playing && !held.on && G.mode === 'play' && P.state !== 'swim' && P.state !== 'climb' && P.state !== 'glide' && P.state !== 'dead' && P.state !== 'action';
}
function begin(kind, ref, obj, name, thing, from) {
  const P = G.player, body = bodyOf(P.hum ? P.hum.height : 1.6), ways = waysFor(thing.shape, body), side = Math.random() < 0.3 ? 1 : -1;
  // of the ways that suit it nearly as well as the best, not always the same one
  const best = ways.length > 1 && WAYS[ways[1]].fit(thing.shape) > WAYS[ways[0]].fit(thing.shape) - 1.1 && Math.random() < 0.4 ? 1 : 0;
  Object.assign(held, { on: true, kind, ref, obj, name, thing, ways, heavy: thing.shape.kg > 12, r: Math.min(0.5, Math.max(thing.box.w, thing.box.d) / 2), h: thing.box.h, t: 0, squeakT: 2 + Math.random() * 3, net: null, down: null, helper: -1, away: 0 });
  held.c = new Carrier(thing, ways[best], side); if (P.hum) held.c.follow(P.hum); held.c.liftFrom(from || thing.obj, !!from); pace(); aiming = false; tossV = null;
  if (!told) { told = true; toast('Hold attack to aim, let go to throw. A tap sets it down. T holds it another way.'); }
  post.prompt = 'Set down'; post.label = name; post.enabled = true; emit('carry:changed', { name, kind, way: held.c.way });
}
function pace() { const c = held.c; G.player.carryMul = Math.min(0.999, paceOf(c.way, held.thing.shape, c.body || bodyOf(), held.helper >= 0 ? 2 : 1)); }
/** Tell the room. Home things and what the Creator placed stay on this screen: nobody else has them. */
function tell(k, i, l) { held.net = { k, i, l }; share.up(takeMsg()); }
const takeMsg = () => ({ a: 'take', k: held.net.k, i: held.net.i, w: held.c.way, s: held.c.side, ...(held.net.l === undefined ? {} : { l: held.net.l }) });
const free = (c) => { if (c.thing.free) c.thing.free(); };
/** Hold it another way. */
export function another() {
  if (!held.on || held.down || held.helper >= 0 || held.ways.length < 2 && !WAYS[held.c.way].hands) return false;
  const n = held.ways.indexOf(held.c.way), next = held.ways[(n + 1) % held.ways.length], side = n + 1 >= held.ways.length ? -held.c.side : held.c.side;
  held.c.setWay(next, side); pace(); if (held.net) share.up({ a: 'way', w: next, s: side }); post.label = held.name + ', ' + WAY_NAMES[next].toLowerCase(); sound('ui_click', G.player.pos.x, G.player.pos.z, 0.25); emit('carry:changed', { name: held.name, kind: held.kind, way: next }); return true;
}
export function lift(id) {
  if (!canHold() || !post) return false;
  if (id === 'pet') {
    const pet = petOf(); if (!pet || !pet.fig.root.visible || (pet.look && pet.look.stay)) return false;
    pet.s.held = true; begin('pet', pet, pet.fig.root, (pet.look && pet.look.name) || 'Slime', living.ofPet(pet)); tell('own', 0, pet.look);
    sound('chime', pet.s.x, pet.s.z, 0.3); return true;
  }
  return false;
}
function pickCand() {
  if (cand === null || !canHold()) return false;
  if (others.has(candKind)) { const c = cand, t = others.get(candKind).take(c.ref); if (!t) return false; begin(candKind, t.ref || c.ref, t.obj, t.name, living.ofOther(t)); cand = null; return true; }
  if (candKind === 'prop') {
    const p = cand; block(p, false); for (const o of props) if (o.stackOn === p) o.stackOn = null;
    p.stackOn = null; p.mode = 'held'; begin('prop', p, p.obj, p.k.name, living.ofProp(p.obj, p.k)); tell('prop', props.indexOf(p)); sound('ui_click', p.x, p.z, 0.4); return true;
  }
  if (candKind === 'wild') { const s = cand; s.held = true; begin('wild', s, s.root, 'Kevin', living.ofWild(s)); if (!s.made) tell('wild', wildSlimes().indexOf(s)); sound('chime', s.x, s.z, 0.35); return true; }
  if (candKind === 'animal') { const a = cand; a.held = true; begin('animal', a, a.root, a.name, living.ofAnimal(a)); if (!a.made && Number.isInteger(a.id)) tell('animal', a.id); return true; }
  if (candKind === 'mypet') { const a = cand; a.held = true; begin('mypet', a, a.root, petName(a), living.ofAnimal(a)); tell('pet', a.k.id, a.baby ? 1 : 0); return true; }
  const home = G.sys.home;
  if (!home.canEdit()) { toast('Only the keeper of this homestead moves things here.'); sound('denied', G.player.pos.x, G.player.pos.z, 0.4); return false; }
  const n = cand, q = home.plot.items[n].slice(), obj = homeFigure(q[0]); if (!obj) return false;
  const res = home.apply({ t: 'item', a: 'del', n }); if (!res || res.ok === false) { toast('That one stays where it is.'); return false; }
  keepPending(q); scene.add(obj);
  obj.position.set(HOME_LOT.x0 + q[1] / 4, 0, HOME_LOT.z0 + q[2] / 4); obj.position.y = heightAt(obj.position.x, obj.position.z); obj.rotation.set(0, (q[3] || 0) * TURN, 0);
  begin('home', q, obj, homeName(q), living.ofHome(obj, HUG.has(q[0]))); held.q = q; cand = null; sound('ui_click', G.player.pos.x, G.player.pos.z, 0.4); return true;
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
function release(thrown) {
  const c = held.c; if (c) { if (thrown && c.h) hands.toss(c.h); free(c); c.end(); }
  held.on = false; held.ref = null; held.obj = null; held.q = null; held.c = null; held.thing = null; held.net = null; held.down = null; held.helper = -1; held.away = 0; aiming = false; atkT = -1; tossV = null; G.player.carryMul = 1;
  arc.visible = false; mark.visible = false; post.prompt = 'Pick up'; emit('carry:changed', { name: null });
}
const _sq = new THREE.Quaternion(), _sv = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
/** Gently, in front of the hero: down with the knees, then let go. now: at once, on this spot (falling, swimming, hit, a jump across the map). */
export function setDown(now = true) {
  if (!held.on) return false;
  if (held.down) { if (now) finish(); return true; }
  if (held.c.sky && !now) return true;                        // it is flying: it comes back by itself
  const P = G.player, sx = Math.sin(P.yaw), sz = Math.cos(P.yaw), way = held.c.way, s = held.c.spot, w = G.sys.world, back = way === 'drag' || way === 'back' ? -1 : 1, d = (0.3 + (back < 0 ? Math.abs(s.half.z) : held.r)) * back;
  let x = P.pos.x + sx * d, z = P.pos.z + sz * d;
  const kind = held.kind, ref = kind === 'home' ? held.q : held.ref;
  const onCrate = kind === 'prop' && ref.k.stacks && crateTop(x, z, P.pos.y + 0.9, ref) > -1e8;   // a crate goes on top, not pushed aside
  if (!onCrate && w && w.resolveCircle) { const o = w.resolveCircle(x, z, held.r * 0.8, _r); if (o && o.hit) { x = o.x; z = o.z; } }
  const yaw = P.yaw + (s.ry || 0), y = floorUnder(x, z, P.pos.y + 0.9, kind === 'prop' ? ref : null);
  held.down = { x, y, z, yaw, px: P.pos.x, pz: P.pos.z }; if (now) { finish(); return true; }
  _sq.setFromAxisAngle(UP, yaw); held.c.lowerTo(_sv.copy(held.thing.box.mid).applyQuaternion(_sq).add(_v3.set(x, y, z)), _sq); return true;
}
const _v3 = new THREE.Vector3();
function finish() {
  const { x, y, z, yaw } = held.down, kind = held.kind, ref = kind === 'home' ? held.q : held.ref, obj = held.obj, sent = held.net; release();
  if (others.has(kind)) { others.get(kind).put(ref, { x, y, z, yaw }); sound('ui_click', x, z, 0.25); return; }
  if (kind === 'home') { if (obj) obj.removeFromParent(); placeHome(ref, x, z, yaw); sound('ui_click', x, z, 0.25); } else land(kind, ref, x, y, z, yaw, 0, true);
  if (sent) share.up({ a: 'put', ...restingAt(kind, ref, x, y, z, yaw) });
}
const restingAt = (kind, ref, x, y, z, r) => (kind === 'prop' ? { x: ref.x, y: ref.y, z: ref.z, r: ref.yaw } : { x, y, z, r });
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
    rest(p); if (soft) sound('ui_click', x, z, 0.25); return;
  }
  if (kind === 'animal' || kind === 'mypet') {
    const a = ref; a.x = x; a.z = z; a.y = y; a.yaw = yaw; if (a.vx !== undefined) { a.vx = a.vz = 0; a.still = 0; } a.root.position.set(x, y, z); a.root.rotation.set(0, yaw, 0); a.held = false; if (!soft) { a.hop = 0.6; puff('dust', x, y + 0.1, z); } return;
  }
  if (kind === 'figure') { const gone = ref.gone; ref.thing.obj.position.set(x, y, z); ref.thing.obj.rotation.set(0, yaw, 0); if (gone) gone(); return; }   // a friend's pet or slime: it trots after them again
  if (kind === 'pet') {
    const pet = ref; pet.place(x, y, z, yaw); pet.s.held = false; pet.fig.root.rotation.set(0, yaw, 0); if (pet.s.mood === 'sleep') pet.mood('happy', 1.2);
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
/** Stronger the longer it was drawn back; the lighter, the further; living ones only a little way, and softly. */
function throwVel(out) {
  const P = G.player, T = held.thing.shape, sp = speedOf(T.kg, held.thing.live, charge, held.helper >= 0), up = riseOf((G.cam && G.cam.pitch) || 0), flat = Math.cos(up) * sp;
  out.vx = Math.sin(P.yaw) * flat + P.vel.x * 0.4; out.vz = Math.cos(P.yaw) * flat + P.vel.z * 0.4; out.vy = Math.sin(up) * sp; return out;
}
const canThrow = () => held.on && !held.down && held.t > 0.3 && !held.c.sky;
/** Drawn back: in both hands, whatever it lay on before. */
function draw() {
  aiming = true; aimT = 0; charge = 0; if (held.net) share.up({ a: 'aim', n: 1 }); const c = held.c, T = held.thing; if (held.helper >= 0 || (WAYS[c.way].anchor === 'root' && WAYS[c.way].hands)) return;
  const way = T.size ? 'squash' : T.live ? (T.shape.kg < 6 ? 'cradle' : 'embrace') : T.shape.kg > 12 ? 'low' : 'overhead'; c.setWay(way); pace(); if (held.net) share.up({ a: 'way', w: way, s: c.side });
}
function undraw() { if (!aiming) return; aiming = false; if (held.on && held.net) share.up({ a: 'aim', n: 0 }); }
/** The arms come forward first; it leaves the hands a moment later. */
function toss() { if (!canThrow()) { undraw(); return; } if (!tossV) { tossV = true; tossT = 0.11; aiming = false; } }
function letFly() {
  throwVel(_v); holdSpot(_o);
  if (others.has(held.kind)) { const k = others.get(held.kind), ref = held.ref, p = held.obj ? held.obj.position : _o, to = { x: p.x, y: p.y, z: p.z, vx: _v.vx, vy: _v.vy, vz: _v.vz, yaw: G.player.yaw + (held.c.spot.ry || 0) }; const kg = held.thing.shape.kg; release(true); k.toss(ref, to); hit.noise('throw', to.x, to.z, 0.5, kg); return; }
  const f = { kind: held.kind, ref: held.kind === 'home' ? held.q : held.ref, obj: held.obj, mid: held.thing.box.mid.clone(), x: _o.x, y: _o.y, z: _o.z, vx: _v.vx, vy: _v.vy, vz: _v.vz, yaw: G.player.yaw + (held.c.spot.ry || 0), r: held.r, h: held.h / 2, spin: spinOf(held.thing), slot: -1, sent: !!held.net, t: 0, thing: held.thing };
  if (f.kind === 'prop') f.ref.mode = 'fly';
  if (f.kind === 'pet') f.ref.mood('happy', 2);
  if (f.sent) share.up({ a: 'toss', x: f.x, y: f.y, z: f.z, vx: f.vx, vy: f.vy, vz: f.vz });
  flights.push(f); hit.noise('throw', f.x, f.z, 0.5, f.thing.shape.kg); release(true); showFlight(f);
}
const spinOf = (T) => (T.live ? 0 : 7 / (1 + T.shape.kg * 0.25));
/** x, y, z: its middle. */
function flyStep(f, dt) {
  f.t += dt; if (f.wait) { f.wait -= dt; return f.wait <= 0 && !!ground(f, 0); }              // a friend's throw has landed here: their word for it is on the way
  f.vy -= GRAV * dt; let nx = f.x + f.vx * dt, nz = f.z + f.vz * dt; const w = G.sys.world;
  if (w && w.resolveCircle) { const o = inTheWay(w, nx, nz, f.r * 0.7, f.y - f.h); if (o && o.hit) { const dx = o.x - nx, dz = o.z - nz, d = Math.hypot(dx, dz) || 1, was = Math.hypot(f.vx, f.vz); rebound(f, dx / d, dz / d); if (was > 2) hit.smack(f, f.thing.live); nx = o.x; nz = o.z; } }
  f.x = nx; f.z = nz; f.y += f.vy * dt;
  const m = hit.meet(f); if (m) { (f.met || (f.met = [])).push(m.who); if (f.slot < 0) hit.strike(f, m); hit.smack(f, f.thing.live); rebound(f, m.nx, m.nz); }
  const g = floorUnder(f.x, f.z, f.y - f.h + 0.2, f.kind === 'prop' ? f.ref : null);
  if (f.y - f.h <= g || f.y < -20) {
    const kg = f.thing.shape.kg, live = f.thing.live, fast = Math.hypot(f.vx, f.vy, f.vz), dry = inWorld(f.x, f.z, 2) && waterDepthAt(f.x, f.z) < 0.45;
    if (dry && f.y > -20 && !(f.kind === 'prop' && f.ref.k.breaks && fast > 6)) {      // a pot breaks at the first hard landing
      const hard = bounce(f, kg, live); if (hard) { f.y = g + f.h; hit.thud(f.x, g, f.z, kg, live, hard, f.r); if (live && f.n === 1) hit.voice(f.x, f.z, fast > 8); if (f.kind === 'pet') f.ref.wobble(0.8); showFlight(f); return false; }
    }
    if (dry) hit.thud(f.x, g, f.z, kg, live, Math.max(1.5, -f.vy), f.r);
    if (f.slot >= 0) { f.y = g + f.h; f.wait = 2.5; f.vx = f.vz = f.vy = 0; f.obj.rotation.set(0, f.yaw, 0); showFlight(f); return false; }
    ground(f, fast); return true;
  }
  if (f.obj && f.spin) f.obj.rotation.x += f.spin * dt; else if (f.obj) f.obj.rotation.set(0, f.yaw, 0);
  if (f.kind === 'pet') { f.ref.place(f.x, f.y - f.h, f.z, f.yaw); f.ref.update(dt, true); f.obj.rotation.set(0, f.yaw, 0); }
  showFlight(f); return false;
}
/** What stops a flight there. Crates and stones that lie lower do not. */
function inTheWay(w, x, z, r, low) {
  const o = w.resolveCircle(x, z, r, _r, low + 0.05); if (!o || !o.hit) return o; let n = 0;
  for (const p of props) if (p.obs && p.y + p.k.h <= low && Math.hypot(p.x - x, p.z - z) < r + p.k.r + 0.03) { block(p, false); n++; }
  if (!n) return o; w.resolveCircle(x, z, r, _r, low + 0.05); for (const p of props) if (p.mode === 'rest' && !p.obs) block(p, true); return _r;
}
function showFlight(f) { const T = f.thing; if (T && T.size && f.obj) { const u = Math.min(1, f.t / 0.28), k = T.gather + (1 - T.gather) * u * u * (3 - 2 * u); T.size(k); T.scaleNow = k / T.gather; } if (f.obj) f.obj.position.copy(_v3.copy(f.mid).multiplyScalar(-((T && T.scaleNow) || 1)).applyQuaternion(f.obj.quaternion)).add(_sv.set(f.x, f.y, f.z)); }
/** It comes down. */
function ground(f, speed) {
  const g = floorUnder(f.x, f.z, f.y - f.h + 0.3, f.kind === 'prop' ? f.ref : null);
  if (f.kind === 'home') { if (f.obj) f.obj.removeFromParent(); placeHome(f.ref, f.x, f.z, f.yaw); puff('dust', f.x, g + 0.1, f.z); sound('land', f.x, f.z, 0.4); }
  else land(f.kind, f.ref, f.x, g, f.z, f.yaw, speed, speed === 0);
  if (f.slot < 0 && f.sent) share.up({ a: 'land', ...restingAt(f.kind, f.ref, f.x, g, f.z, f.yaw), ...(f.kind === 'prop' && (f.ref.mode === 'gone' || (f.ref.x === f.ref.hx && f.ref.z === f.ref.hz)) ? { g: 1 } : {}) });
  return true;
}
/** What a friend throws at me, or past me: caught when my hands are free and I look that way. */
function catching() {
  if (!canHold() || helpingAt >= 0) return; const P = G.player;
  for (let i = 0; i < flights.length; i++) {
    const f = flights[i]; if (f.slot < 0 || f.asked || f.wait || f.n || f.met || f.t < 0.12) continue; const dx = f.x - P.pos.x, dz = f.z - P.pos.z, d = Math.hypot(dx, dz), y = f.y - P.pos.y;
    if (d > 1.25 || y < 0.35 || y > 2.1 || (d > 0.4 && (dx * Math.sin(P.yaw) + dz * Math.cos(P.yaw)) / d < 0.25) || f.thing.shape.kg > 42) continue;
    const w = waysFor(f.thing.shape, bodyOf(P.hum ? P.hum.height : 1.6)), two = w.find((q) => WAYS[q].hands === 2) || w[0]; f.asked = true; share.up({ a: 'catch', p: f.slot, w: two, s: -1 }); return;
  }
}

// ---------------------------------------------------------------- the arc that shows where a throw lands
// Round beads, evenly spaced in time, so the path reads as a dotted line rather than loose squares.
const ARC_N = 40, _am = new THREE.Matrix4();
let arc = null, mark = null;
function makeArc() {
  arc = new THREE.InstancedMesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff4c8', transparent: true, opacity: 1, depthWrite: false, depthTest: false, toneMapped: false }), ARC_N);      // over the hero too: the camera stands right behind them
  arc.count = 0;
  arc.frustumCulled = false; arc.visible = false; arc.renderOrder = 5; scene.add(arc);
  mark = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 28), new THREE.MeshBasicMaterial({ color: '#fff4c8', transparent: true, opacity: 0.8, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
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
  arc.count = n; arc.instanceMatrix.needsUpdate = true; arc.visible = true; const u = 0.8 + 0.5 * charge; mark.scale.set(u, u, 1); arc.material.color.setHSL(0.13 - 0.07 * charge, 1, 0.86 - 0.22 * charge); mark.material.color.copy(arc.material.color);
  mark.position.set(x, y + 0.04, z); mark.visible = true;
}

/** Where the middle of the held thing is, world space. */
function holdSpot(out) { return held.c.mid(out); }

// ---------------------------------------------------------------- others in the shared world (share.js)
/** What a message means here: { kind, ref, thing }, or null while this screen does not have it. */
function find(k, i, o, l, f) {
  if (k === 'prop') { const p = props[i]; if (!p) return null; block(p, false); for (const q of props) if (q.stackOn === p) { q.stackOn = null; fall(q); } p.stackOn = null; p.mode = 'held'; p.obj.visible = true; return { kind: 'prop', ref: p, thing: living.ofProp(p.obj, p.k) }; }
  if (k === 'wild') { const s = wildSlimes()[i]; if (!s || s.made || !s.root) return null; s.held = true; s.root.visible = true; return { kind: 'wild', ref: s, thing: living.ofWild(s) }; }
  const W = G.sys.wildlife;
  if (k === 'animal') { const a = W && W.all ? W.all().find((q) => q.id === i && !q.made) : null; if (!a || !a.fig) return null; a.held = true; return { kind: 'animal', ref: a, thing: living.ofAnimal(a) }; }
  if (k === 'own') {
    if (o === share.you()) { const pet = petOf(); if (!pet) return null; pet.s.held = true; return { kind: 'pet', ref: pet, thing: living.ofPet(pet) }; }
    const look = cleanLook(l), fig = buildSlime(look); scene.add(fig.root); const thing = living.ofSlimeFigure(fig, SCALE * look.size), ref = { thing, gone: thing.free }; thing.free = null; return { kind: 'figure', ref, thing };
  }
  if (k === 'pet') {
    if (o === share.you()) { const a = W && W.pets.mineNow(); if (!a || !a.fig) return null; a.held = true; return { kind: 'mypet', ref: a, thing: living.ofAnimal(a) }; }
    if (!W || !W.bring) return null; const at = f ? f.pos : G.player.pos, a = W.bring(i, at.x, at.z, { roam: 0, baby: l === 1 }); if (!a) return null; if (!a.fig) { W.dismiss(a); return null; } a.held = true;
    const own = f || null; let pt = null; if (own && own.pt) { pt = own.pt; own.pt = null; }
    const ref = { thing: living.ofAnimal(a), gone: () => { W.dismiss(a); if (own && own.alive && !own.pt) own.pt = pt; } }; return { kind: 'figure', ref, thing: ref.thing };
  }
  return null;
}
const hooks = {
  find,
  down(it, x, y, z, yaw, how) { if (it.thing.free) it.thing.free(); if (y === null) y = floorUnder(x, z, it.thing.obj.position.y + 0.4, it.kind === 'prop' ? it.ref : null); it.thing.obj.visible = true; if (it.kind === 'prop') { const p = it.ref; p.x = x; p.y = y; p.z = z; p.yaw = yaw; rest(p); if (how === 'land') { puff('dust', x, y + 0.1, z); sound('land', x, z, 0.35); } } else land(it.kind, it.ref, x, y, z, yaw, 0, how !== 'land'); },
  fly(it, m, slot) { if (it.kind === 'prop') it.ref.mode = 'fly'; it.thing.obj.visible = true; const s = it.thing.shape; flights.push({ kind: it.kind, ref: it.ref, obj: it.thing.obj, mid: it.thing.box.mid.clone(), x: m.x, y: m.y, z: m.z, vx: m.vx, vy: m.vy, vz: m.vz, yaw: Math.atan2(m.vx, m.vz), r: Math.min(0.5, Math.max(s.w, s.d) / 2), h: it.thing.box.h / 2, spin: spinOf(it.thing), slot, t: 0, thing: it.thing, it }); },
  /** The flight of this thrower ends in somebody's hands or on the ground. */
  landed(slot) { const me = slot === share.you(); for (let i = 0; i < flights.length; i++) { const f = flights[i]; if (me ? f.slot >= 0 : f.slot !== slot) continue; flights.splice(i, 1); return f.it || { kind: f.kind, ref: f.ref, thing: f.thing }; } return null; },
  /** The room gives it to me: caught, or handed over. */
  mine(it, m) {
    if (!it) return; if (held.on) { if (held.net && held.net.k === m.k && held.net.i === m.i) return; setDown(true); }
    if (it.kind === 'prop') it.ref.mode = 'held'; const was = { position: it.thing.obj.position.clone(), quaternion: it.thing.obj.quaternion.clone() };
    begin(it.kind, it.ref, it.thing.obj, nameOf(it), it.thing, was); held.c.setWay(m.w, m.s, true); pace(); held.net = { k: m.k, i: m.i, l: m.l }; sound('ui_click', G.player.pos.x, G.player.pos.z, 0.4); if (m.c) { puff('dust', was.position.x, was.position.y, was.position.z); emit('carry:caught', { name: held.name }); }
  },
  /** It went out of my hands into somebody else's. */
  given() { if (held.on) { const it = held.thing; held.thing.free = null; release(); void it; } },
  /** Too late: somebody else has it. */
  lost(k, i) { if (!held.on || !held.net || held.net.k !== k || held.net.i !== i) return; const kind = held.kind, ref = held.ref, obj = held.obj; const elsewhere = share.holderOf(k, i) >= 0; release(); if (!elsewhere) land(kind, ref, obj.position.x, floorUnder(obj.position.x, obj.position.z, G.player.pos.y + 0.5, kind === 'prop' ? ref : null), obj.position.z, G.player.yaw, 0, true); toast('Somebody else was quicker.'); },
  back(k, i, it) { if (k === 'prop') { const p = props[i]; if (p && !(held.on && held.ref === p)) goHome(p); } else if (it) { if (it.thing.free) it.thing.free(); land(it.kind, it.ref, it.thing.obj.position.x, heightAt(it.thing.obj.position.x, it.thing.obj.position.z), it.thing.obj.position.z, 0, 0, true); } },
  settled(m) { if (m.k !== 'prop' || (held.on && held.ref === props[m.i])) return; for (let i = 0; i < flights.length; i++) if (flights[i].ref === props[m.i]) flights.splice(i--, 1); const p = props[m.i]; if (p && p.mode !== 'gone' && (p.mode !== 'rest' || Math.hypot(p.x - m.x, p.z - m.z) > 0.3)) { block(p, false); p.x = m.x; p.y = m.y; p.z = m.z; p.yaw = m.r; rest(p); } },
  all(list) { const out = new Map(list.map((o) => [o[0], o])); props.forEach((p, i) => { if ((held.on && held.ref === p) || flights.some((f) => f.ref === p)) return; const o = out.get(i); block(p, false); p.stackOn = null; if (o) { p.x = o[1]; p.y = o[2]; p.z = o[3]; p.yaw = o[4]; } else { p.x = p.hx; p.z = p.hz; p.y = heightAt(p.x, p.z); } rest(p); }); },
  holding: () => (held.on && held.net ? takeMsg() : null),
  helped(slot) { held.helper = slot; if (!held.on || held.down) return; held.c.setWay(slot >= 0 ? 'pair' : held.ways[0]); pace(); post.label = held.name; if (slot >= 0) sound('ui_click', G.player.pos.x, G.player.pos.z, 0.4); },
  helping(slot, q) { if (slot < 0 && q !== undefined && q !== helpingAt) return; endHelp(); if (slot >= 0) { helpingAt = slot; G.player.carryMul = 0.8; } },
  alone() { held.helper = -1; endHelp(); for (let i = flights.length - 1; i >= 0; i--) if (flights[i].slot >= 0) { ground(flights[i], 0); flights.splice(i, 1); } if (held.on && !held.down && held.c.way === 'pair') { held.c.setWay(held.ways[0]); pace(); } },
};

const nameOf = (it) => (it.kind === 'prop' ? it.ref.k.name : it.kind === 'wild' ? 'Kevin' : it.kind === 'pet' ? (it.ref.look && it.ref.look.name) || 'Slime' : it.kind === 'mypet' ? petName(it.ref) : it.kind === 'animal' ? it.ref.name : "A friend's pet");
/** My hands on the other end of a friend's heavy thing. */
const end = { pose: null, h: null };
function endHelp() { if (helpingAt < 0 && !end.h) return; helpingAt = -1; if (end.h) hands.drop(end.h); end.h = null; if (!held.on) G.player.carryMul = 1; }
function helpEnd(dt) {
  if (helpingAt < 0) return; const a = share.armsOf(helpingAt), P = G.player, h = P.hum; if (!a || !a.c || !h || P.state !== 'ground' || G.mode !== 'play') { share.up({ a: 'part' }); endHelp(); return; }
  { // the thing does not stretch: whoever helps steps along to its length
    const q = a.c.h ? a.c.h.root.position : P.pos, dx = P.pos.x - q.x, dz = P.pos.z - q.z, d = Math.hypot(dx, dz) || 1, off = d - (a.c.spot.half.z * 2 + 0.32 * a.c.body.H / 1.6); if (off > 3) { share.up({ a: 'part' }); endHelp(); return; }
    if (Math.abs(off) > 0.05) { const m = Math.max(-5 * dt, Math.min(5 * dt, off * Math.min(1, 8 * dt))), w = G.sys.world; let x = P.pos.x - dx / d * m, z = P.pos.z - dz / d * m; if (w && w.resolveCircle) { const o = w.resolveCircle(x, z, 0.35, _r); if (o && o.hit) { x = o.x; z = o.z; } } P.pos.x = x; P.pos.z = z; }
  }
  const c = a.c, S = c.spot; if (end.h !== h) { if (end.h) hands.drop(end.h); end.h = h; end.pose = JSON.parse(JSON.stringify(c.pose)); for (const s of ['L', 'R']) for (const v of ['p', 'n', 'f', 'e']) end.pose[s][v] = new THREE.Vector3(); hands.take(h, end.pose); }
  h.root.updateWorldMatrix(true, false); const inv = _im.copy(h.root.matrixWorld).invert(), long = S.half.z, wide = S.half.x, low = c.g.L && S.rx === 0 ? c.thing.box.mid.y - c.g.L.p.y : S.half.y;   // its real underside
  _sv.set(0, 0, 1).applyQuaternion(_sq.setFromAxisAngle(UP, Math.atan2(P.pos.x - c.h.root.position.x, P.pos.z - c.h.root.position.z)));       // from them to me
  for (const s of ['L', 'R']) { const g = end.pose[s], m = s === 'L' ? 1 : -1; g.on = 1; g.p.copy(c.at).addScaledVector(_sv, long * 0.95); g.p.y -= low; g.p.x += -_sv.z * wide * 0.8 * m; g.p.z += _sv.x * wide * 0.8 * m; g.p.applyMatrix4(inv); g.n.set(0, -1, 0); g.f.set(-m * 0.5, 0, 0.8).normalize(); g.e.set(m * 0.6, -1, -0.35); }
  Object.assign(end.pose, { lean: -0.12, drop: 0.03, twist: 0, headX: 0.12, headY: 0 }); hands.show(h, end.pose);
}
const _im = new THREE.Matrix4();
export function late(dt) { if (playing) { share.late(dt, floorAt, rain()); helpEnd(dt); } }
const floorAt = (x, z) => heightAt(x, z);
/** The one button near a friend: take what they hold out, hold out mine, or take the other end. */
const mate = { what: '', slot: -1 };
function nearMate() {
  mate.what = ''; if (!share.live() || held.down) return; const P = G.player;
  if (held.on) { const f = held.net && held.helper < 0 ? share.near(P, 2.4) : null; if (f && !share.armsOf(f.slot)) { mate.what = 'give'; mate.slot = f.slot; mate.name = f.name; } return; }
  if (helpingAt >= 0) { mate.what = 'part'; mate.name = ''; return; } if (!canHold()) return;
  if (share.offer.slot >= 0) { const n = G.sys.net.heroes.get(share.offer.slot); if (n && Math.hypot(n.pos.x - P.pos.x, n.pos.z - P.pos.z) < 3.5) { mate.what = 'accept'; mate.slot = n.slot; mate.name = n.name; return; } }
  const f = share.needsHelp(P); if (f) { mate.what = 'help'; mate.slot = f.slot; mate.name = f.name; }
}
function useMate() {
  if (mate.what === 'give') { share.up({ a: 'offer', p: mate.slot }); post.label = 'You hold it out to ' + mate.name; held.away = 1.2; return true; }
  if (mate.what === 'accept') { const a = share.armsOf(mate.slot), w = a && a.it ? waysFor(a.it.thing.shape, bodyOf(G.player.hum ? G.player.hum.height : 1.6))[0] : 'front'; share.up({ a: 'accept', p: mate.slot, w, s: -1 }); return true; }
  if (mate.what === 'help') { share.up({ a: 'help', p: mate.slot }); return true; }
  if (mate.what === 'part') { share.up({ a: 'part' }); endHelp(); return true; }
  return false;
}
const WORDS = { give: 'Hand over to', accept: 'Take it from', help: 'Take the other end with', part: 'Let go' };

// ---------------------------------------------------------------- the frame
export function input(dt = 0.016) {
  if (!held.on) { aiming = false; atkWas = true; atkT = -1; if (helpingAt >= 0 && G.intent) { const q = G.intent; if (q.drop || q.jump || q.dash) { share.up({ a: 'part' }); endHelp(); } q.attack = q.attackHeld = q.attackReleased = q.skill = q.ult = q.jump = false; } return; }
  const it = G.intent; if (!it) return;
  const k = others.get(held.kind); if (k) { k.input(it, held.ref); if (!held.on) return; }
  // Own edge tracking: the intent levels below are cleared each frame so the
  // sword stays quiet, which also hides the release from input.js.
  const down = !!(it.attackHeld || it.attack);
  if (it.attack && it.attackReleased && !it.attackHeld) { atkT = -1; atkWas = false; setDown(false); }   // a tap shorter than a frame
  else { if (down && !atkWas) atkT = 0; else if (!down && atkWas && atkT >= 0) { if (aiming) toss(); else setDown(false); atkT = -1; } atkWas = down; }
  if (atkT >= 0 && held.on && !held.down) { atkT += dt; if (!aiming && atkT > HOLD && canThrow()) draw(); if (aiming) { aimT += dt; charge = Math.min(1, aimT / FULL); } }
  if (it.drop && held.on) { undraw(); atkT = -1; setDown(false); }
  if (it.lockOn && held.on && !aiming) another();
  it.lockOn = false; if (held.c && (held.c.way === 'drag' || held.heavy)) it.jump = false;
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
  const sp0 = Math.hypot(P.vel.x, P.vel.z); still = sp0 > 0.3 ? 0 : still + dt; if (held.on) holding(dt); else if (helpingAt < 0 && flights.length) catching();
  if (held.away > 0) held.away -= dt; checkT -= dt;
  if (checkT <= 0) {
    checkT = 0.12;
    if (G.interactables[0] !== post) { const i = G.interactables.indexOf(post); if (i >= 0) G.interactables.splice(i, 1); G.interactables.unshift(post); }   // first, so it wins a tie
    nearMate();
    if (mate.what && !(held.away > 0)) { post.enabled = G.mode === 'play'; post.prompt = WORDS[mate.what]; post.label = mate.name; post.radius = 0.3; post.x = P.pos.x; post.y = P.pos.y; post.z = P.pos.z; }
    else if (held.on) { post.enabled = G.mode === 'play'; if (!(held.away > 0)) { post.prompt = 'Set down'; if (!post.label.startsWith(held.name)) post.label = held.name; } }
    else {
      look(); post.enabled = cand !== null && G.mode === 'play';
      if (post.enabled) { candPos(_o); post.x = _o.x; post.y = _o.y; post.z = _o.z; post.label = candName(); post.prompt = 'Pick up'; }
      post.radius = post.enabled && candKind === 'home' && seatAt(G.sys.home.plot.items[cand]) ? 0.8 : 0.3;   // a seat: 'Sit' from a step away, 'Pick up' right beside it
    }
  }
  if (held.on) { post.x = P.pos.x; post.y = P.pos.y; post.z = P.pos.z; }
}
const ST = { speed: 0, turn: 0, rain: false, idle: 0, aim: false, mate: null, ground: floorAt };
let yaw0 = 0; const _spot = { x: 0, y: 0, z: 0, q: null };
function holding(dt) {
  const P = G.player, c = held.c; held.t += dt;
  if (aloft(c, -1, dt)) { undraw(); tossV = null; if (others.has(held.kind)) { const p = held.thing.obj.position; _spot.x = p.x; _spot.y = p.y; _spot.z = p.z; _spot.q = held.thing.obj.quaternion; others.get(held.kind).hold(held.ref, _spot, dt); } arc.visible = mark.visible = false; return; }      // a slime flies beside a hero who glides
  if (c.back) { c.back = false; c.liftFrom(held.thing.obj, true); } if (P.hum && c.h !== P.hum) c.follow(P.hum);
  if (P.state === 'swim' || P.state === 'climb' || P.state === 'dead' || (!(held.thing.live && held.thing.size) && (P.state === 'glide' || (P.airTime || 0) > 1.2))) { setDown(true); return; }
  if (held.down && Math.hypot(P.pos.x - held.down.px, P.pos.z - held.down.pz) > 0.5) { finish(); return; }     // walked off while bending
  const f = held.helper >= 0 && G.sys.net ? G.sys.net.heroes.get(held.helper) : null; if (held.helper >= 0 && !f) hooks.helped(-1);
  ST.speed = Math.hypot(P.vel.x, P.vel.z); ST.turn = dt > 0 ? Math.max(-12, Math.min(12, Math.atan2(Math.sin(P.yaw - yaw0), Math.cos(P.yaw - yaw0)) / dt)) : 0; yaw0 = P.yaw; ST.rain = rain(); if (aiming) { const d = Math.atan2(Math.sin(G.cam.yaw - P.yaw), Math.cos(G.cam.yaw - P.yaw)); P.yaw += d * Math.min(1, 10 * dt); } ST.idle = still; ST.aim = aiming ? 0.45 + 0.55 * charge : 0; ST.mate = f ? f.pos : null;
  c.update(dt, ST); if (c.done) { finish(); return; }
  if (others.has(held.kind)) { const p = held.thing.obj.position; _spot.x = p.x; _spot.y = p.y; _spot.z = p.z; _spot.q = held.thing.obj.quaternion; others.get(held.kind).hold(held.ref, _spot, dt); if (!held.on) return; }
  if (tossV) { tossT -= dt; if (tossT <= 0) { letFly(); return; } }
  if (held.kind === 'pet') held.ref.fig.glow((G.env && G.env.night) || 0);
  if (held.thing.live && (held.squeakT -= dt) <= 0) { held.squeakT = 3 + Math.random() * 5; if (held.kind === 'pet' || held.kind === 'wild') sound('chime', c.at.x, c.at.z, 0.16); }
  if (aiming && canThrow()) showArc(); else if (arc.visible) { arc.visible = false; mark.visible = false; }
}

/** Put everything back where it belongs, for the title screen or a new game. */
function clearAll() {
  if (held.on) {
    const kind = held.kind, ref = held.ref, obj = held.obj, q = held.q; if (held.net) share.up({ a: 'put', x: G.player.pos.x, y: G.player.pos.y, z: G.player.pos.z, r: 0 }); release();
    if (others.has(kind)) others.get(kind).put(ref, null);
    else if (kind === 'home') { if (obj) obj.removeFromParent(); if (q && G.sys.home && G.sys.home.canEdit && G.sys.home.canEdit()) placeHome(q, HOME_LOT.x0 + q[1] / 4, HOME_LOT.z0 + q[2] / 4, q[3] * TURN); }
    else if (kind === 'pet') ref.s.held = false; else if (kind === 'wild' || kind === 'animal' || kind === 'mypet') ref.held = false; else if (kind === 'figure') ref.gone(); else if (kind === 'prop') goHome(ref);
  }
  for (const f of flights) { if (f.kind === 'pet') f.ref.s.held = false; else if (f.kind === 'wild' || f.kind === 'animal' || f.kind === 'mypet') f.ref.held = false; else if (f.kind === 'figure') f.ref.gone(); else if (f.kind === 'prop') goHome(f.ref); else if (f.obj) f.obj.removeFromParent(); }
  flights.length = 0;
}
function start() {
  clearAll(); playing = true; pendingT = 2;
  if (!props.length) for (const [k, x, z] of SPOTS) props.push(makeProp(k, x, z)); else for (const p of props) goHome(p);
  if (!G.interactables.includes(post)) G.interactables.push(post);
}
function use() { const k = held.on && !held.down && others.get(held.kind); if (k && k.use(held.ref)) return true; if (mate.what && !(held.away > 0) && useMate()) return true; return held.on ? setDown(false) : pickCand(); }
/** Another folder's thing goes straight into the arms: { ref, obj, name, heavy, r, h }. */
export function give(kind, t) { if (!others.has(kind) || !canHold() || !post) return false; begin(kind, t.ref, t.obj, t.name, living.ofOther(t)); return true; }
/** Show a friend (their seat) holding a thing of another folder: { obj, kg?, live?, soft?, squash?, way?, side? }, or null when their hands are empty again. */
export function friendHolds(slot, t) {
  if (!t) return share.other(slot, null); const f = G.sys.net && G.sys.net.heroes && G.sys.net.heroes.get(slot); if (!f) return false;
  const thing = living.ofOther(t); return share.other(slot, thing, WAYS[t.way] ? t.way : waysFor(thing.shape, bodyOf(f.shown ? f.shown.height : 1.6))[0], t.side === 1 ? 1 : -1);
}
/** The thing in the arms went somewhere else: its folder has already dealt with it. */
export function letGo(kind) { if (held.on && held.kind === kind) release(); }
export function state() { return held.on ? { name: held.name, kind: held.kind, way: held.c.way } : null; }
/** For checks from the console: the props and what is held. */
export function debug() { return { held: held.on ? held.name : null, way: held.on ? held.c.way : null, ways: held.ways.slice(), box: held.on ? { half: [held.thing.box.w / 2, held.thing.box.h / 2, held.thing.box.d / 2], q: held.c.q.toArray(), at: held.c.at.toArray() } : null, hands: G.player.hum ? hands.gaps(G.player.hum) : null, helper: held.helper, helping: helpingAt, mate: mate.what, aiming, charge, air: flights.map((f) => [+f.x.toFixed(2), +f.y.toFixed(2), +f.z.toFixed(2), f.n || 0, f.asked ? 1 : 0, f.met ? f.met.length : 0]), cand: cand === null ? null : candName(), flights: flights.length, props: props.map((p) => ({ kind: p.kind, mode: p.mode, x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2) })) }; }

/** On a phone the thumb stays on the attack button and drags to aim (touch.js holds the button and the pointer). */
const drag = { id: -1, x: 0, y: 0 };
function thumb(e) {
  if (!held.on || e.pointerType === 'mouse' || !e.target || !e.target.closest || !e.target.closest('[data-tc="attack"]')) { if (drag.id === e.pointerId) drag.id = -1; return; }
  if (atkT < 0) { drag.id = -1; return; }
  if (drag.id === e.pointerId && G.sys.input && G.sys.input.addVirtualLook) G.sys.input.addVirtualLook((e.clientX - drag.x) * 0.008, (e.clientY - drag.y) * 0.008);
  drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY;
}

export function init(ctx) {
  scene = ctx.scene; makeArc(); share.init(hooks);
  post = { id: 'carry', kind: 'carry', x: 0, y: 0, z: 0, radius: 0.3, prompt: 'Pick up', label: '', enabled: false, auto: false, obj: null, ref: null, _m: null, use };
  G.player.floorAt = (x, z, y) => crateTop(x, z, y, null);   // player.js: the hero can stand on a crate (TEAMS.md)
  on('game:start', start);
  on('mode:changed', ({ mode }) => { if (mode === 'title' || mode === 'boot') { clearAll(); playing = false; } });
  on('player:teleport', () => { if (held.on) setDown(true); });
  on('hit', (ev) => { if (held.on && ev && ev.target === 'hero' && ev.amount > 0) setDown(true); });
  window.addEventListener('pointermove', thumb, { passive: true });
  if ((G.mode === 'play' || G.mode === 'dialogue') && G.interactables) start();
}
