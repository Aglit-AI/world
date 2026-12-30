// =============================================================================
// World — net/heroes.js
// The other players: where they are (played back a moment late, so it is smooth), what their hero does, and the show of their attacks.
// Nothing here can hurt anybody: damage arrives through net/mobs.js.
// =============================================================================
import * as THREE from 'three';
import { G, emit, C, clamp, clamp01, damp, angleDelta, heightAt, slopeAt } from '../core.js';
import { HEROES, HERO_IDS, WEAPONS, RARITY, ELEMENTS } from '../worlds/dwamptopia/content/data.js';
import { kitOf, knownType } from '../worlds/dwamptopia/equipment/arms.js';
import { stowWeapon, rearm } from '../characters/player.js';
import { PLAYER_STATES, PF } from './protocol.js';
import { createTrack, playback } from './play.js';
import { exception } from '../session.js';
import { makeFigure, dropFigure } from './figure.js';

const FAR_HIDE = 150, CLOTH = 20, SHADOW = 32, LINES = 16, SNAP = 7;         // metres
const COLORS = ['#ffc83a', '#3fd0c0', '#ff8fb0', '#8fb8ff', '#b6e26a', '#ffa45c', '#c9a2ff', '#f4efe6'];   // one per seat
const friends = new Map();                                  // slot -> friend
let scene = null, camera = null, link = null;
const frustum = new THREE.Frustum(), pm = new THREE.Matrix4(), ball = new THREE.Sphere();

export function init(ctx, l) { scene = ctx.scene; camera = ctx.camera; link = l; }
export const all = () => friends.values();
export const get = (slot) => friends.get(slot) || null;
export const playerMapColor = '#ffe34d';
export const colorOf = (slot) => COLORS[slot & 7];

export function add(card) {
  drop(card.p);
  const f = {
    slot: card.p, name: card.n, gs: card.gs ? { id: card.gs, fresh: true } : null, rd: card.rd || null, pt: card.pt || null, shape: card.sh || null, tall: 0, did: null, fit: card.ft || null, rideH: null, color: colorOf(card.p), look: new Map(), idle: !!card.idle, hero: card.h, figures: {}, shown: null, hiddenFor: 0, cold: false, retry: 0,
    pos: { x: card.x, y: card.y, z: card.z }, yaw: 0, speed: 0, state: 'ground', hp: 1, flags: 0, seen: false, dead: false, known: true,
    buf: [], track: createTrack(), far: null, vy: 0, turn: 0, bank: 0, tilt: 0, actT: 0, landT: 0, emoteT: 0, stowT: 0, queue: [], shows: [], fx: [], alive: true, removed: false, visible: false, lod: 0, acc: 0,
  };
  f.ff = !!card.d;                                         // friendly fire: src/duel/
  friends.set(card.p, f);
  look(card.p, card.l);
  return f;
}
export function look(slot, list) {
  const f = friends.get(slot);
  if (!f || !Array.isArray(list)) return;
  f.look = new Map(list.map((r) => [r[0], { level: r[1], weapon: r[2], type: knownType(r[3]) ? r[3] : Object.hasOwn(WEAPONS, r[2]) && knownType(WEAPONS[r[2]].type) ? WEAPONS[r[2]].type : null }]));
  for (const id in f.figures) tint(f, HERO_IDS.indexOf(id));
}
export function drop(slot) {
  const f = friends.get(slot);
  if (!f) return;
  f.alive = false; f.removed = true;
  for (const h of f.fx) kill(h);
  releaseBodies(f);
  friends.delete(slot);
}
export function clear() { for (const s of [...friends.keys()]) drop(s); }

const kill = (h) => { if (h && G.sys.fx) G.sys.fx.kill(h); };
const show = (type, o) => (G.sys.fx ? G.sys.fx.spawn(type, o) || 0 : 0);

// ---- what the room says -------------------------------------------------------------------------------------------------
export function sample(time, rows) {
  const here = new Set();
  for (const r of rows) {
    const f = friends.get(r.slot);
    if (!f) continue;
    here.add(r.slot);
    r.t = time;
    if (!f.seen) { f.buf.length = 0; f.track.live = false; }
    f.seen = true; f.far = null;
    f.buf.push(r);
    if (f.buf.length > 24) f.buf.shift();
  }
  for (const f of friends.values()) if (f.seen && !here.has(f.slot)) { f.seen = false; f.buf.length = 0; }
}
export function farRows(list) { for (const [slot, x, z, hero, hp] of list) { const f = friends.get(slot); if (f && !f.seen) { f.far = { x, z }; f.pos.x = x; f.pos.z = z; f.hero = hero; f.hp = hp / 100; } } }
export function jump(slot, x, y, z) {
  const f = friends.get(slot);
  if (!f) return;
  const T = G.sys.travel, ox = f.pos.x, oy = f.pos.y, oz = f.pos.z;
  f.buf.length = 0; f.track.live = false; f.pos.x = x; f.pos.y = y; f.pos.z = z;
  if (T) { if (f.visible) T.puff(ox, oy, oz, 'out'); T.puff(x, y, z, 'in'); }   // the poof at both ends (src/mechanics/move/teleport.js)
  else if (f.visible) show('teleport', { x, y, z });
}
/** A friend went to their own house (seat kept, PF.HOME) or came back to it: the poof where the seat waits. */
function homeFlip(f, home) {
  const T = G.sys.travel;
  if (f.seen && T) T.puff(f.pos.x, f.pos.y, f.pos.z, home ? 'out' : 'in'); else if (f.seen) show('teleport', { x: f.pos.x, y: f.pos.y, z: f.pos.z });
}
export function act(m) { const f = friends.get(m.p); if (f && f.queue.length < 8) f.queue.push({ ...m, at: link.now() - link.trip }); }
export function emote(slot, id) { const f = friends.get(slot); if (f) { f.emoteT = 1.8; f.emote = id; const h = f.shown; if (h && f.state === 'ground' && f.speed < 0.5) gesture(h, id); } }
/** Our own small set of gestures, made from the figures' own moves; the little picture over the head comes from net/panel.js. */
export function gesture(h, id) {
  h.setFace(id === 'puzzled' ? 'talk' : 'happy');
  h.moodT = 1.8;
  h.setAnim(id === 'cheer' || id === 'spark' ? 'jump' : id === 'rest' || id === 'bow' || id === 'puzzled' ? 'talk' : 'wave', { restart: true, dur: id === 'cheer' ? 0.6 : 1.8 });
}

// ---- every frame ----------------------------------------------------------------------------------------------------------
const nearby = [];
function releaseBodies(f) {
  f.shown = null;
  f.visible = false;
  for (const id in f.figures) {
    const h = f.figures[id];
    delete f.figures[id];
    dropFigure(h);
  }
}
function hide(f, dt) {
  if (f.shown) f.shown.root.visible = false;
  f.shown = null;
  f.visible = false;
  // Keep bodies through short gaps in snapshots, not for every player
  // we've ever met in this channel. Other followers use the same grace.
  if (f.hiddenFor < 12 && (f.hiddenFor += dt) >= 12) {
    f.cold = true;
    releaseBodies(f);
    f.queue.length = f.shows.length = 0;
    f.actT = f.emoteT = 0;
  }
}
function failed(f, error) {
  if (!f.warned) {
    f.warned = true;
    exception(error, 'peer');
    console.error('[net] Could not draw a nearby player', error);
  }
  f.retry = 5;
  releaseBodies(f);
}

export function update(dt) {
  const t = link.frameTime;
  camera.updateMatrixWorld();
  frustum.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  nearby.length = 0;
  for (const f of friends.values()) {
    try {
      place(f, t, dt);
      f.dist = Math.hypot(f.pos.x - G.player.pos.x, f.pos.z - G.player.pos.z);
      if (f.retry > 0) f.retry -= dt;
      if (!f.seen || !(f.dist < FAR_HIDE) || f.hidden || (f.flags & PF.HOME) || f.retry > 0) {
        hide(f, dt);
        continue;
      }
      f.hiddenFor = 0;
      f.cold = false;
      nearby.push(f);
    } catch (err) { failed(f, err); }
  }
  // Rank current positions once. Only one new rig per frame, nearest
  // first. Already visible players keep animating at the usual rate.
  nearby.sort((a, b) => a.dist - b.dist || a.slot - b.slot);
  let built = false;
  for (let i = 0; i < nearby.length; i++) {
    const f = nearby[i];
    f.rank = i;
    try {
      const id = HERO_IDS[f.hero] || 'sorrel';
      if (!f.figures[id]) {
        if (built) { hide(f, 0); continue; }
        built = true;
      }
      const h = figure(f, id);
      while (f.queue.length && f.queue[0].at <= t) begin(f, h, f.queue.shift());
      for (let j = f.shows.length - 1; j >= 0; j--) { const s = f.shows[j]; s.t -= dt; if (s.t <= 0) { f.shows.splice(j, 1); try { s.fn(); } catch (err) { /* a missing spark is no reason to stop */ } } }
      animate(f, h, f.dist, dt);
    } catch (err) { failed(f, err); }
  }
  nearby.length = 0;
}

function place(f, t, dt) {
  const b = f.buf;
  if (!b.length) return;
  const m = playback(f.track, b, t, SNAP, 0, link.localTime), a = m.a, c = m.c, k = m.k, x = m.x, y = m.y, z = m.z;
  const s = k > 0.5 ? c : a, y0 = f.pos.y, yaw0 = f.yaw;
  f.pos.x = x; f.pos.y = y; f.pos.z = z;
  f.yaw = a.yaw + angleDelta(a.yaw, c.yaw) * k;
  f.speed = a.speed + (c.speed - a.speed) * k;
  const st = PLAYER_STATES[s.state];
  if (f.state === 'air' && st === 'ground' && f.vy < -5) f.landT = 0.18;
  if (f.flagsIn && (f.flags ^ s.flags) & PF.HOME) homeFlip(f, (s.flags & PF.HOME) !== 0);
  f.flagsIn = true;
  f.state = st; f.dead = st === 'dead'; f.hero = s.hero; f.hp = s.hp; f.flags = s.flags;
  if (dt > 0) { f.vy = damp(f.vy, clamp((y - y0) / dt, -40, 20), 14, dt); f.turn = damp(f.turn, clamp(angleDelta(yaw0, f.yaw) / dt, -12, 12), 10, dt); }
}

function figure(f, id) {
  if (f.shown && f.shown.heroId !== id) { f.shown.root.visible = false; f.actT = 0; f.shown = null; }
  f.visible = true;
  let h = f.figures[id];
  if (!h) {
    h = f.figures[id] = makeFigure(id, (ready) => { ready.shadows = ready.lines = undefined; tint(f, HERO_IDS.indexOf(id)); });
    h.heroId = id; h.root.name = 'friend:' + f.slot + ':' + id; h.root.visible = false;
    scene.add(h.root);
    tint(f, f.hero);
    stowWeapon(h, true);
  }
  if (f.shown !== h) { f.shown = h; h.setAnim('idle', { restart: true }); h.blendT = h.blendDur; }
  ball.center.set(f.pos.x, f.pos.y + 1, f.pos.z); ball.radius = 2.6;
  h.onScreen = frustum.intersectsSphere(ball);
  h.root.visible = h.onScreen;
  return h;
}
/** What this player's hero fights with: told by the room, else the hero's own type. */
function typeOf(f, heroIndex) { const l = f.look.get(heroIndex); return (l && l.type) || HEROES[HERO_IDS[heroIndex]].weaponType; }
function tint(f, heroIndex) {
  const h = f.figures[HERO_IDS[heroIndex]], l = f.look.get(heroIndex);
  if (!h || !h.weapon) return;
  const type = typeOf(f, heroIndex); if (h.wtype !== type) { if (h.atk) { h.setAnim('idle'); f.actT = 0; } rearm(h, type); h.shadows = h.lines = undefined; }
  const w = l && l.weapon && WEAPONS[l.weapon], col = (RARITY[w ? w.rarity : 1] || RARITY[1]).color;
  if (h.weapon.gemMat) { h.weapon.gemMat.color.set(col); h.weapon.gemMat.emissive.set(col); }
}

function animate(f, h, d, dt) {
  // --- weapon in hand while fighting
  h.alert = !!(f.flags & PF.COMBAT);                                               // ready stance or relaxed (anime/hold/)
  if (f.actT > 0 || (f.flags & PF.COMBAT)) { f.stowT = 4; stowWeapon(h, false); } else if (f.stowT > 0 && (f.stowT -= dt) <= 0) stowWeapon(h, true);
  let name = null, sp = 0;
  if (f.actT > 0) f.actT -= dt;
  if (f.landT > 0) f.landT -= dt;
  if (f.riseT > 0) f.riseT -= dt;
  if (f.emoteT > 0) { f.emoteT -= dt; if (f.speed > 0.6 || f.state !== 'ground') f.emoteT = 0; }
  if (f.dead) { name = 'death'; f.actT = 0; }
  else if (f.state === 'hitstun') { name = 'hit'; f.actT = 0; }
  else if (f.actT > 0 && (f.state === 'action' || f.state === 'ground' || f.state === 'air')) name = null;
  else switch (f.state) {
    case 'ground': if (f.landT > 0) name = 'land'; else if (f.speed > 0.5) { name = (f.flags & PF.SPRINT) && f.speed > C.WALK_SPEED * 1.05 ? 'sprint' : f.speed > 3 ? 'run' : 'walk'; sp = f.speed / C.SPRINT_SPEED; } else name = f.riseT > 0 ? 'rise' : f.flags & PF.LIFT ? 'help' : f.emoteT > 0 ? null : 'idle'; break;
    case 'air': name = f.vy > 1.5 ? 'jump' : 'fall'; break;
    case 'glide': name = 'glide'; break;
    case 'climb': name = 'climb'; sp = Math.min(1.6, Math.max(Math.abs(f.vy), f.speed) / C.CLIMB_SPEED * 0.6); break;
    case 'swim': name = 'swim'; sp = f.speed / C.SWIM_FAST_SPEED; break;
    case 'dash': name = 'dash'; break;
    case 'plunge': name = 'plunge'; break;
    default: name = f.actT > 0 ? null : 'idle';
  }
  if (f.rideH && name && !f.dead) name = 'ride'; h.rideH = f.rideH;   // astride their Cat Horse (src/mechanics/mount/friends.js)
  if (f.deck && name && !f.dead) name = 'sit'; h.seatH = f.deck || null;   // aboard a skiff (src/worlds/dwamptopia/geography/sailing/)
  if (name) h.setAnim(name);
  const run = f.state === 'ground' ? clamp01(f.speed / C.SPRINT_SPEED) : 0;
  f.bank = damp(f.bank, clamp(-f.turn * 0.045 * run, -0.3, 0.3), 8, dt);
  f.tilt = damp(f.tilt, f.state === 'climb' && slopeAt(f.pos.x, f.pos.z) > C.MAX_WALK_SLOPE - 0.1 ? clamp(Math.PI / 2 - slopeAt(f.pos.x, f.pos.z), 0, 0.75) * 0.9 : 0, 10, dt);
  h.root.position.set(f.pos.x, f.pos.y + (f.state === 'swim' ? Math.sin(G.time.now * 2.1 + f.slot) * 0.035 : 0), f.pos.z);
  h.root.rotation.y = f.yaw;
  // --- the further away, the fewer the poses: 60 a second close by, about 20 and then 10 beyond
  f.acc += dt;
  const step = !h.onScreen ? 0.25 : d < CLOTH ? 0 : d < 50 ? 1 / 32 : d < 90 ? 1 / 20 : 1 / 10;
  if (f.acc < step) return;
  const adt = Math.min(f.acc, 0.25); f.acc = 0;
  h.rig.rotation.set(f.tilt, 0, f.bank);
  h.motion.fwd = f.speed; h.motion.up = f.vy; h.motion.turn = f.turn;
  if (h.skin && h.skin.copy) h.skin.vrm.near = d < CLOTH && h.onScreen && f.rank < 3;
  const sh = d < SHADOW && f.rank < (h.shadows ? 4 : 3), line = d < (h.lines ? LINES + 2 : LINES) && f.rank < (h.lines ? 4 : 3);     // a hero is drawn up to three times: itself, its ink line, its shadow
  if (h.lines !== line && h.skin && h.skin.copy) { h.lines = line; h.root.traverse((o) => { if (!o.isMesh || !(o.userData.both || (Array.isArray(o.material) && o.material.length === 2 && o.material[1].isOutline))) return; const b = o.userData.both || (o.userData.both = o.material); o.material = line ? b : b[0]; }); }
  if (h.shadows !== sh && (h.skin || h.shadows === undefined)) { h.shadows = sh; h.root.traverse((o) => { if (!o.isMesh) return; if (o.userData.cast === undefined) o.userData.cast = o.castShadow; o.castShadow = sh && o.userData.cast; }); }
  h.update(adt, sp);
}

// ---- attacks ---------------------------------------------------------------------------------------------------------------
function defOf(f, hero, k, i) { const H = kitOf(hero, typeOf(f, HERO_IDS.indexOf(hero))); return k === 'normal' ? H.normal[i % H.normal.length] : k === 'charged' ? (i && H.charged.alts && H.charged.alts[i]) || H.charged : k === 'skill' ? H.skill : k === 'ult' ? H.ult : H.plunge; }
function begin(f, h, m) {
  const id = HERO_IDS[m.h];
  if (id !== h.heroId) return;
  const def = defOf(f, id, m.k, m.i), el0 = HEROES[id].element, near = f.dist < 90;
  if (!def) return;
  if (m.k==='ult' && f.dist<32) emit('ally:ultimate',{heroId:id,kind:m.k,friend:f});
  f.shows.length = 0; f.yaw = m.y; f.did = m;
  if (m.k === 'plunge') { if (near) show('ring', { x: f.pos.x, y: ground(f.pos), z: f.pos.z, radius: def.radius, dur: 0.4, element: 'none' }); return; }
  if (m.k === 'charged' && G.sys.spears) G.sys.spears.others(f, m);
  stowWeapon(h, false);
  h.setAnim(def.anim, { restart: true, dur: def.dur });
  f.actT = def.dur * 0.92; f.emoteT = 0;
  if (!near) return;
  const later = (t, fn) => f.shows.push({ t, fn }), el = m.k === 'skill' || m.k === 'ult' ? el0 : null;
  if (def.motion && def.motion.dist > 3) show('trail', { follow: f, dur: (def.motion.t1 || 0.3) + 0.1, element: el || 'none' });
  for (const [i, hit] of (def.hits || []).entries()) later(hit.t, () => blow(f, m, hit, i, hit.element && hit.element !== 'none' ? hit.element : el || 'none'));
  const t0 = def.hits && def.hits.length ? def.hits[0].t : 0.25;
  for (const e of def.effects || []) later(e.delay || (e.kind === 'decoy' ? 0.22 : t0 + 0.05), () => lasting(f, m, e));
}
const ground = (p) => Math.max(heightAt(p.x, p.z), 0);
function blow(f, m, hit, i, element) {
  const p = f.pos, yaw = m.y, sn = Math.sin(yaw), cs = Math.cos(yaw), sh = hit.shape;
  if (sh.type === 'arc') show('slash', { x: p.x, y: p.y + 1, z: p.z, yaw, radius: sh.range, arc: sh.arc, element, tilt: (m.i % 2 ? -1 : 1) * 0.35, dir: (m.i + i) % 2 ? -1 : 1, scale: 1 });
  else if (sh.type === 'line') show('slash', { x: p.x + sn * 1.2, y: p.y + 1, z: p.z + cs * 1.2, yaw, radius: Math.min(4.5, sh.length * 0.6), arc: 0.9, element });
  else if (sh.type === 'circle') {
    const x = p.x + sn * (sh.offset || 0), z = p.z + cs * (sh.offset || 0), y = Math.max(heightAt(x, z), 0);
    show('slash', { x, y: p.y + 1, z, yaw, radius: sh.radius, arc: 6.2, element });
    if (m.k === 'skill' || m.k === 'ult') show('ring', { x, y, z, radius: sh.radius, dur: 0.45, element });
    if (m.k === 'ult') show('elemBurst', { x, y: y + 1, z, radius: sh.radius * 0.6, element });
  } else if (sh.type === 'proj' && G.sys.combat) {
    const a = m.a || [p.x + sn * 20, p.y + 1, p.z + cs * 20], n = sh.count || 1;
    let dx = a[0] - p.x, dy = a[1] - (p.y + 1.15), dz = a[2] - p.z; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
    for (let k = 0; k < n; k++) {
      const off = n > 1 ? (k - (n - 1) / 2) * (sh.spread || 0) : 0, c = Math.cos(off), s = Math.sin(off), vx = dx * c + dz * s, vz = dz * c - dx * s;
      // a picture of a shot: it flies and ends where it lands, and touches nobody (-1 in _hit = this player's hero is already passed)
      const pr = G.sys.combat.spawnProjectile({ owner: 'enemy', x: p.x + vx * 0.6, y: p.y + 1.15, z: p.z + vz * 0.6, dx: vx, dy, dz: vz, speed: sh.speed, radius: sh.radius, life: Math.min(sh.life, (l + 1.5) / sh.speed), element: element, visual: sh.visual, dmg: 0, kind: 'normal' });
      if (pr) { pr._hit.push(-1); pr.aoe = 0; }
    }
  }
}
function lasting(f, m, e) {
  const p = f.pos, yaw = m.y; let h = 0, h2 = 0;
  if (e.kind === 'infuse') h = show('aura', { follow: f, element: e.element, dur: e.dur });
  else if (e.kind === 'drone') h = show('drone', { follow: f, dur: e.dur, element: e.element });
  else if (e.kind === 'orbit') h = show('orbit', { follow: f, count: e.count, radius: e.radius, dur: e.dur, element: e.element });
  else if (e.kind === 'shield') h = show('shieldBubble', { follow: f, element: e.element, dur: Math.min(e.dur, 12) });
  else if (e.kind === 'decoy') { const x = p.x + Math.sin(yaw) * (e.throw || 0), z = p.z + Math.cos(yaw) * (e.throw || 0); h = show('decoy', { x, y: Math.max(heightAt(x, z), 0), z, dur: e.dur, radius: e.radius, element: e.element }); }
  else if (e.kind === 'field') {
    const far = e.at === 'target', a = far && m.a ? m.a : [p.x + (far ? Math.sin(yaw) * 9 : 0), 0, p.z + (far ? Math.cos(yaw) * 9 : 0)], y = Math.max(heightAt(a[0], a[2]), 0);
    h = show('zone', { x: a[0], y, z: a[2], radius: e.radius, dur: e.dur, element: e.element });
    if (far) h2 = show('arrowRain', { x: a[0], y, z: a[2], radius: e.radius, dur: e.dur, element: e.element });
  }
  f.fx = f.fx.concat(h || [], h2 || []).slice(-6);
}
/** Where a small picture or a name belongs. */
export function headOf(f, out) { const h = HEROES[HERO_IDS[f.hero] || 'sorrel']; out.x = f.pos.x; out.y = f.pos.y + (f.dead ? 0.9 : (f.tall || h.model.height || 1.6) + 0.24); out.z = f.pos.z; return out; }
export const elementColor = (f) => { const e = ELEMENTS[HEROES[HERO_IDS[f.hero] || 'sorrel'].element]; return e ? e.color : '#f4efe6'; };
