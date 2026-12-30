// =============================================================================
// sea/index.js — crossing water (src/worlds/dwamptopia/geography/sailing/SEA.md): the Petalskiff, a boat anyone can call and share, and the Glasstide, water held still.
//   9 (or the boat button)   at a shore: call a skiff; beside one: step aboard; aboard: step off
//   - (or the ice button)    freeze the water in front of the hero
// Who sails, who is aboard and where ice may be is decided by referee.js: on the server in a shared world, and by the same code here
// for a player on their own. This file asks, draws the answers and steers. player.js reads P.deck (pinned to a seat) and P.floors (ice).
// =============================================================================
import { G, on, emit, heightAt } from '../../../../core.js';
import { PF, PLAYER_STATES } from '../../../../net/protocol.js';
import { BOAT, SEATS, ICE, spot, floats, glide, landing, offIce, onIce, depthAt } from './rules.js';
import { addSea, seaTick, seaUnseat } from './referee.js';
import { buildSkiff, swell } from './boat.js';
import { makeWake, initSwells, updateSwells } from './water.js';
import { makeIce } from './ice.js';
import * as islets from './islets.js';
import { say as sound } from './sound.js';

const damp = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const NO = {
  soon: 'One moment, then again.', here: 'Not from here.', gone: 'That boat has gone.', busy: 'Friends are still aboard your boat.', water: 'Stand closer to the sea to call your boat.', room: 'No room for a boat here. Try a little further along.',
  far: 'Go closer to the boat.', full: 'This boat is full.', many: 'Enough ice for now. Some has to melt first.', dry: 'Face the water to freeze it.', small: 'Too little water here to freeze.', edge: 'The sea is too wild here.',
  house: 'Not beside a house.', village: 'Not this close to the village.', arena: 'The water here will not hold still.', boat: 'A boat is in the way.',
};
const boats = new Map(), sheets = new Map();
const HOP = 0.45, NEAR = 230;
let scene = null, playing = false, hop = null, me = null, asked = 0, quietT = 0, hintT = 0, washT = 0, spun = 0, post = null, lone = null, where = '', aboardAt = 0;
const toast = (t, kind = 'info') => emit('toast', { text: t, kind });
const net = () => (G.sys.net && G.sys.net.live ? G.sys.net : null);
const slot = () => { const n = net(); return n ? n.you : 0; };
const touch = () => document.documentElement.classList.contains('tc-on');
const allowed = () => playing && G.mode === 'play' && !G.uiHold && !G.env.indoors && !(G.sys.home && G.sys.home.owns && G.sys.home.owns(G.player.pos.x, G.player.pos.z, 4)) && !(G.sys.temples && G.sys.temples.info && G.sys.temples.info().inside);

// ---- on your own: the referee runs here, with one player ----------------------------------------------------------------
function alone() {
  const p = { slot: 0, x: 0, y: 0, z: 0, yaw: 0, state: 0, flags: 0, here: true, dead: false }, SAY = {}, link = { trouble() {}, send: (m) => hear(m) }; addSea(SAY);
  const room = { present: () => [p], cast: (m) => hear(m), tell: (q, m) => hear(m), get now() { return performance.now(); } };
  const sync = () => { const P = G.player; p.x = P.pos.x; p.y = P.pos.y; p.z = P.pos.z; p.yaw = P.yaw; p.dead = P.state === 'dead'; p.flags = P.grounded ? PF.GROUNDED : 0; p.state = PLAYER_STATES.indexOf(P.state); if (p.seaAt) { p.seaAt.x = p.x; p.seaAt.z = p.z; } };
  return { ask(o) { sync(); SAY.sea(link, p, room, { t: 'sea', ...o }, performance.now()); }, tick() { sync(); seaTick(room, performance.now()); }, end() { seaUnseat(room, p); } };
}
function ask(o) { const n = net(); if (n) n.sea(o); else if (lone) lone.ask(o); }

// ---- what the referee says -----------------------------------------------------------------------------------------------
function hear(m) {
  if (m.a === 'all') { for (const i of [...boats.keys()]) if (!m.b.some((b) => b.i === i)) sink(i, true); for (const b of m.b) boat(b, true); for (const i of [...sheets.keys()]) if (!m.l.some((l) => l.i === i)) dropIce(i); for (const l of m.l) ice(l, true); }
  else if (m.a === 'boat') boat(m.b);
  else if (m.a === 'gone') sink(m.i);
  else if (m.a === 'ice') for (const l of m.l) ice(l);
  else if (m.a === 'crack') { const s = sheets.get(m.i); if (s) { s.look.crack(); s.cracked = true; sound('crack', ...mid(s), 0.8); if (underfoot(s)) toast('The ice is cracking!', 'warn'); } }
  else if (m.a === 'melt') { const s = sheets.get(m.i); if (s) { s.off = true; s.look.melt(); sound('melt', ...mid(s), 0.55); fx('splash', mid(s)[0], mid(s)[1], 1.5); } }
  else if (m.a === 'no') { if (NO[m.why]) toast(NO[m.why]); }
}
const fx = (type, x, z, scale = 1, more = {}) => { if (G.sys.fx) G.sys.fx.spawn(type, { x, y: 0.05, z, scale, ...more }); };
function boat(r, old = false) {
  let b = boats.get(r.i);
  if (!b) {
    b = { i: r.i, x: r.x, z: r.z, yaw: r.w, v: 0, turn: 0, up: old ? 1 : 0, off: 0, sail: 0, ox: 0, oz: 0, px: r.x, pz: r.z, pyaw: r.w, seats: [-1, -1, -1, -1], helmAt: 0, look: buildSkiff(), wake: makeWake(scene), seed: r.i * 1.7 };
    boats.set(r.i, b); scene.add(b.look.root); if (!old) { sound('come', r.x, r.z, 0.75); fx('splash', r.x, r.z, 1.6); fx('ring', r.x, r.z, 1, { radius: 4, dur: 0.9, color: '#fff3d0' }); }
  }
  const was = b.seats, mine = slot(); b.row = r; b.owner = r.o; b.seats = r.s;
  if (was[0] !== r.s[0]) { b.helmAt = G.time.now; if (r.s[0] !== mine) { b.v = 0; } }
  if (!old) for (const q of r.s) if (q >= 0 && !was.includes(q)) sound('step', b.x, b.z, 0.6);
  const k = r.s.indexOf(mine);
  if (k >= 0 && !me && performance.now() > quietT) aboard(b, k);
  else if (k >= 0 && me && me.b === b && me.k !== k) { me.k = k; if (k === 0) { b.v = 0; toast('You have the helm.'); } }
  else if (k < 0 && me && me.b === b) letGo(null);
}
function sink(i, now = false) { const b = boats.get(i); if (!b) return; if (me && me.b === b) letGo(null); if (now) { b.look.dispose(); b.wake.dispose(); boats.delete(i); } else { b.gone = true; fx('splash', b.x, b.z, 1.3); } }
const mid = (s) => { const q = spot(s.x, s.z, s.yaw, [0, s.len / 2]); return [q.x, q.z]; };
const underfoot = (s) => onIce(s, G.player.pos.x, G.player.pos.z) && Math.abs(G.player.pos.y - ICE.top) < 0.6;
function ice(l, old = false) {
  if (sheets.has(l.i)) return;
  const s = { i: l.i, p: l.p, x: l.x, z: l.z, yaw: l.w, len: l.n, off: false, cracked: false, look: makeIce(l) }; sheets.set(l.i, s); scene.add(s.look.root);
  if (old) { s.look.tick(2); if (l.c <= 0) { s.look.crack(); s.cracked = true; } return; }
  sound('freeze', ...mid(s), 0.7); fx('ring', l.x, l.z, 1, { radius: 2.6, dur: 0.5, color: '#cfc4ff' });
}
function dropIce(i) { const s = sheets.get(i); if (s) { s.look.dispose(); sheets.delete(i); } }
function clear() { if (me || hop) letGo(null); for (const i of [...boats.keys()]) sink(i, true); for (const i of [...sheets.keys()]) dropIce(i); }
/** player.js: the ice under (x, z) for feet at height y. */
function iceFloor(x, z, y) { if (y < ICE.top - 0.35) return -1e9; for (const s of sheets.values()) if (!s.off && onIce(s, x, z)) return ICE.top; return -1e9; }
const frozen = (x, z, pad = 0) => { for (const s of sheets.values()) if (!s.off && onIce(s, x, z, pad)) return true; return false; };

// ---- aboard --------------------------------------------------------------------------------------------------------------
function aboard(b, k) {
  if (taken()) { quietT = performance.now() + 700; ask({ a: 'off' }); return; }
  const p = G.player; if (G.sys.mount && G.sys.mount.isRiding()) G.sys.mount.dismount();
  me = { b, k }; aboardAt = G.time.now; b.v = 0; hop = { t: 0, dur: HOP, x: p.pos.x, y: Math.max(p.pos.y, -0.6), z: p.pos.z, yaw: p.yaw, to: null };
  if (p.lockTarget !== undefined) p.lockTarget = null;
  pin(0); emit('sea:aboard', { helm: k === 0 });
  if (!hinted('sea.sail')) toast(k === 0 ? (touch() ? 'Steer with the stick. Hold sprint for full sail. Tap the boat button to step off.' : 'Steer with W A S D. Hold Shift for full sail. Press 9 to step off.') : 'You are aboard. Sit back and enjoy the ride.');
}
/** to: { x, y, z } to hop to, or null to let go where the hero is. */
// The seat (P.deck) is shared with other things one can ride (invent/): only ever clear the one put there here.
let mySeat = null;
const taken = () => !!G.player.deck && G.player.deck !== mySeat;
function free() { if (mySeat && G.player.deck === mySeat) G.player.deck = null; mySeat = null; }
function letGo(to) {
  const p = G.player, b = me && me.b; me = null; quietT = performance.now() + 700; emit('sea:ashore', {});
  if (!to || !b) { hop = null; free(); if (p.pos.y > -0.6 && !to && b) p.pos.y = Math.max(p.pos.y, heightAt(p.pos.x, p.pos.z)); return; }
  const d = Math.hypot(to.x - p.pos.x, to.z - p.pos.z); hop = { t: 0, dur: clamp(d / 14, 0.35, 0.62), x: p.pos.x, y: p.pos.y, z: p.pos.z, yaw: Math.atan2(to.x - p.pos.x, to.z - p.pos.z), to };
  sound('step', b.x, b.z, 0.5);
}
const _r = { x: 0, z: 0, hit: false };
function blocked(x, z) { const w = G.sys.world; if (!w || !w.resolveCircle) return false; _r.hit = false; w.resolveCircle(x, z, 0.5, _r); return !!_r.hit || Math.hypot(_r.x - x, _r.z - z) > 0.05; }
function stepOff() {
  if (!me || hop) return false;
  const b = me.b, at = landing(b.x, b.z, { blocked, ice: (x, z) => frozen(x, z, -0.7) });
  if (!at && b.v > 2.5) { toast('Slow down first, or sail to a shore.'); return false; }
  ask({ a: 'off' });
  if (at) letGo(at); else { const s = spot(b.x, b.z, b.yaw, [2.3, 0]); letGo({ x: s.x, y: -0.4, z: s.z, wet: true }); }      // out at sea: over the side, into the water
  return true;
}
/** Where the hero belongs this frame: on the seat, or on the way to or from it. */
function pin(dt) {
  const p = G.player; let q = null;
  if (taken()) { if (me) ask({ a: 'off' }); letGo(null); return; }                // sitting on something else by now
  if (me) { const b = me.b, s = spot(b.x, b.z, b.yaw, SEATS[me.k]); q = { x: s.x, y: BOAT.deck + lift(b), z: s.z, yaw: b.yaw }; }
  if (hop) {
    hop.t += dt; const k = Math.min(1, hop.t / hop.dur), to = hop.to || q, e = k * k * (3 - 2 * k); if (!to) { hop = null; free(); return; }
    q = { x: hop.x + (to.x - hop.x) * e, y: hop.y + (to.y - hop.y) * e + Math.sin(k * Math.PI) * 0.75, z: hop.z + (to.z - hop.z) * e, yaw: hop.yaw + (hop.to ? 0 : wrap(q.yaw - hop.yaw) * e) };
    if (k >= 1) { const done = hop.to; hop = null; if (done) { free(); p.pos.x = done.x; p.pos.y = done.y; p.pos.z = done.z; p.vel.x = p.vel.y = p.vel.z = 0; if (done.wet) fx('splash', done.x, done.z, 1); return; } }
  }
  p.deck = mySeat = q;
}
const lift = (b) => swell(b.x, b.z, G.time.now) * 0.8;
/** The helm: point where you want to go; the bow comes round and the wind helps or holds back a little. */
function steer(b, dt) {
  const i = G.intent, p = G.player, yaw = G.cam.yaw, s = Math.sin(yaw), c = Math.cos(yaw), busy = G.mode !== 'play' || G.uiHold || (hop && !hop.to) || G.time.now - aboardAt < 0.9;
  // the server moved the hero back: the skiff goes with them
  if (b.at && !hop && Math.hypot(p.pos.x - b.at.x, p.pos.z - b.at.z) > 1.5) { const q = spot(p.pos.x, p.pos.z, b.yaw, [0, -SEATS[0][1]]); if (floats(q.x, q.z, b.yaw, 0.3)) { b.x = q.x; b.z = q.z; b.v = 0; } }
  const mx = busy ? 0 : i.moveX, mz = busy ? 0 : i.moveZ, mag = Math.min(1, Math.hypot(mx, mz)), wx = s * mz - c * mx, wz = c * mz + s * mx;
  let want = 0, turn = 0;
  if (mag > 0.1) {
    const d = wrap(Math.atan2(wx, wz) - b.yaw), tail = Math.cos(b.yaw - Math.atan2(G.env.windX, G.env.windZ)) * Math.min(1, Math.hypot(G.env.windX, G.env.windZ));
    turn = clamp(d * 2.6, -BOAT.turn, BOAT.turn) * (0.55 + 0.45 * Math.min(1, b.v / 5));
    want = mag * (i.sprint ? BOAT.full : BOAT.speed) * (0.2 + 0.8 * Math.max(0, Math.cos(d))) * (0.94 + 0.06 * tail);
  }
  b.turn = damp(b.turn, turn, 5, dt); b.v = damp(b.v, want, want > b.v ? 0.9 : 0.75, dt); b.sail = mag > 0.1 ? (i.sprint ? 1 : 0.75) : b.v > 3 ? 0.4 : 0.12;
  const was = b.v, y1 = wrap(b.yaw + b.turn * dt), hit = glide(b, y1, wx, wz, mag, dt, (x, z) => !jam(b, x, z));
  if (hit && !b.hit && was > 2) sound('bump', b.x, b.z, Math.min(0.8, was / 10)); b.hit = hit;
}
/** Coming closer to another skiff or to ice than there is room for. */
function jam(b, x, z) {
  for (const o of boats.values()) if (o !== b && !o.gone) { const d = Math.hypot(o.x - x, o.z - z); if (d < 3.4 && d < Math.hypot(o.x - b.x, o.z - b.z)) return true; }
  for (const s of sheets.values()) if (!s.off) { const d = offIce(s, x, z); if (d < ICE.r + 1.5 && d < offIce(s, b.x, b.z)) return true; }
  return false;
}

// ---- the player's commands -----------------------------------------------------------------------------------------------
function nearest() { const p = G.player.pos; let best = null, bd = BOAT.board; for (const b of boats.values()) { if (b.gone || b.up < 0.8 || !b.seats.includes(-1)) continue; const d = Math.hypot(b.x - p.x, b.z - p.z); if (d < bd) { bd = d; best = b; } } return best; }
const can = () => allowed() && !hop && !G.player.deck && !G.player.seat && G.player.state !== 'dead' && G.player.state !== 'climb' && !(G.player.carryMul && G.player.carryMul !== 1);
export function callBoat() {
  if (me) return stepOff();
  if (!can() || performance.now() < asked) return false;
  asked = performance.now() + 400;
  const b = nearest(); if (b) { ask({ a: 'on', i: b.i }); return true; }
  // on a flat beach it waits farther out: wade to it rather than call it to the same place again
  const p = G.player.pos; for (const o of boats.values()) if (!o.gone && o.owner === slot() && o.seats.every((q) => q < 0) && Math.hypot(o.x - p.x, o.z - p.z) < BOAT.call) { toast('Your Petalskiff is waiting. Go a little closer to step aboard.'); return false; }
  ask({ a: 'call', yaw: wrap(G.player.yaw) }); return true;
}
export function freeze() {
  if (me) { toast('Not from the boat.'); return false; }
  if (!can() || performance.now() < asked) return false;
  asked = performance.now() + 350;
  ask({ a: 'ice', yaw: wrap(G.player.yaw) }); return true;
}
const hinted = (id) => { const f = G.quests && G.quests.flags; if (!f || f[id]) return true; f[id] = 1; return false; };
/** Try things: to the south shore, a skiff's length from the sea. */
export function visit() { G.player.teleport ? G.player.teleport(0, 465, 0) : G.sys.player.teleport(0, 465, 0); }

// ---- once a frame, before player.update ----------------------------------------------------------------------------------
export function update(dt) {
  if (!playing) { buttons(false, false); return; }
  const n = net(), at = n ? 'net:' + n.room + ':' + n.you : 'own';
  if (at !== where) { if (lone) { lone.end(); lone = null; } clear(); where = at; if (n) n.sea({ a: 'want' }); else lone = alone(); }
  if (lone) lone.tick();
  const p = G.player, t = G.time.now;
  if (me && (p.state === 'dead' || !boats.has(me.b.i))) { ask({ a: 'off' }); letGo(null); }
  for (const b of [...boats.values()]) sail(b, dt, n);
  if (me || hop) pin(dt); if (me && me.k === 0) b0(me.b);
  // a swimmer under fresh ice is lifted onto it
  if (sheets.size && !p.deck && p.pos.y < ICE.top - 0.3 && p.pos.y > -1.9 && depthAt(p.pos.x, p.pos.z) > ICE.deep && frozen(p.pos.x, p.pos.z, -0.15)) { p.pos.y = ICE.top; p.vel.y = 0; }
  for (const s of [...sheets.values()]) { s.look.tick(dt); if (s.look.done) dropIce(s.i); }
  const h = heightAt(p.pos.x, p.pos.z), sea = nearSea(p.pos.x, p.pos.z, h, dt);
  updateSwells(t, sea && !G.env.indoors);
  if (sea && (washT -= dt) <= 0) { washT = 3.4 + Math.random() * 3; sound('wash', p.pos.x, p.pos.z, 0.25); }
  islets.update(dt, t);
  const ok = can() && sea; buttons(ok || !!me, ok && !me);
  prompt(ok);
  if (ok && h > 0.2 && (hintT += dt) > 1.5 && !hinted('sea.met')) toast(touch() ? 'The sea! Tap the boat button to call your Petalskiff, or the crystal to freeze a path.' : 'The sea! Press 9 to call your Petalskiff, or - to freeze a path.');
}
function b0(b) { const s = spot(b.x, b.z, b.yaw, SEATS[0]); b.at = b.at || { x: 0, z: 0 }; b.at.x = s.x; b.at.z = s.z; }
let seaT = 0, seaSeen = false;
function nearSea(x, z, h, dt) { if ((seaT -= dt) > 0) return seaSeen; seaT = 0.3; if (h < -0.3) return (seaSeen = true); if (h > 9) return (seaSeen = false); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; for (const r of [5, 10, 14]) if (depthAt(x + Math.sin(a) * r, z + Math.cos(a) * r) > 0.8) return (seaSeen = true); } return (seaSeen = false); }
function sail(b, dt, n) {
  if (b.gone) { b.off += dt * 1.4; if (b.off >= 1) { b.look.dispose(); b.wake.dispose(); boats.delete(b.i); return; } }
  b.up = Math.min(1, b.up + dt * 1.3);
  const helm = b.seats[0], x0 = b.x, z0 = b.z, y0 = b.yaw;
  if (me && me.b === b && me.k === 0) steer(b, dt);
  else {
    const f = helm >= 0 && n ? n.heroes.get(helm) : null; let x = b.row.x, z = b.row.z, yaw = b.row.w;
    if (f && f.seen && b.lead && b.lead.slot === helm && G.time.now - b.helmAt > 1.1) { const q = spot(b.lead.x, b.lead.z, f.yaw, [-SEATS[0][0], -SEATS[0][1]]); x = q.x; z = q.z; yaw = f.yaw; b.row.x = x; b.row.z = z; b.row.w = yaw; }
    const far = Math.hypot(x - b.x, z - b.z) > 12, k = far ? 1 : 1 - Math.exp(-dt * (f ? 16 : 5)); b.x += (x - b.x) * k; b.z += (z - b.z) * k; b.yaw = wrap(b.yaw + wrap(yaw - b.yaw) * k);
    if (dt > 0) { b.v = damp(b.v, far ? 0 : ((b.x - x0) * Math.sin(b.yaw) + (b.z - z0) * Math.cos(b.yaw)) / dt, 8, dt); b.turn = damp(b.turn, wrap(b.yaw - y0) / dt, 8, dt); }
    b.sail = helm < 0 ? 0 : b.v > 6 ? 1 : b.v > 1 ? 0.75 : 0.12;
  }
}
/** The one prompt: board the skiff beside you, or step off at a shore. */
function prompt(ok) {
  if (!G.interactables.includes(post)) G.interactables.push(post);
  const b = ok ? nearest() : null; post.enabled = false;
  if (b) { post.x = G.player.pos.x + (b.x - G.player.pos.x) * 0.3; post.y = G.player.pos.y; post.z = G.player.pos.z + (b.z - G.player.pos.z) * 0.3; post.prompt = 'Step aboard'; post.label = 'Petalskiff'; post.enabled = true; }
  else if (me && !hop && G.mode === 'play' && me.b.v < 3) { if ((spun -= 1) < 0) { spun = 12; post.shore = !!landing(me.b.x, me.b.z, { blocked, ice: (x, z) => frozen(x, z, -0.7) }); } post.x = G.player.pos.x; post.y = G.player.pos.y; post.z = G.player.pos.z; post.prompt = 'Step off'; post.label = ''; post.enabled = post.shore; }
}
// ---- after everybody was moved: skiffs are drawn, and friends sit where the skiff is ----------------------------------------
export function late(dt) {
  if (!playing) return;
  const n = net(), t = G.time.now, c = G.cam;
  if (n) for (const f of n.heroes.all()) f.deck = null;
  // where the friends at a helm really are, before they are put on the drawn seat below: sail() follows it next frame
  for (const b of boats.values()) { const f = n && b.seats[0] >= 0 && b.seats[0] !== n.you ? n.heroes.get(b.seats[0]) : null; b.lead = f ? { slot: f.slot, x: f.pos.x, z: f.pos.z } : null; }
  for (const b of boats.values()) {
    const seen = Math.hypot(c.x - b.x, c.z - b.z) < NEAR, y = lift(b), r = b.look.root; r.visible = seen; b.wake.tick(dt, b.x, b.z, b.yaw, seen ? b.v : 0); if (!seen) continue;
    r.position.set(b.x, y - b.off * 1.8, b.z); r.rotation.y = b.yaw;
    b.look.tick(dt, { v: b.v, turn: b.turn, sail: b.sail, windYaw: wrap(Math.atan2(G.env.windX, G.env.windZ) - b.yaw), t, up: b.up, seed: b.seed });
    if (n) b.seats.forEach((q, k) => { const f = q >= 0 && q !== n.you ? n.heroes.get(q) : null; if (!f || !f.shown || G.time.now - b.helmAt < 0.4) return; const s = spot(b.x, b.z, b.yaw, SEATS[k]); f.deck = BOAT.bench; f.pos.x = s.x; f.pos.y = BOAT.deck + y; f.pos.z = s.z; f.shown.root.position.set(s.x, BOAT.deck + y, s.z); f.shown.root.rotation.y = b.yaw; });
  }
}

// ---- touch buttons and keys ----------------------------------------------------------------------------------------------
let bb = null, bi = null;
function makeButtons() {
  const make = (cls, label, svg, fn) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'sea-b ' + cls; e.hidden = true; e.setAttribute('aria-label', label); e.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + svg + '</svg>'; e.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); fn(); }); e.addEventListener('click', (ev) => { if (ev.detail === 0) fn(); }); e.addEventListener('contextmenu', (ev) => ev.preventDefault()); document.body.append(e); return e; };
  bb = make('boat', 'Petalskiff: call it, step aboard or step off', '<path d="M3 15c2 4 5 5 9 5s7-1.500 9-6c-6 1.500-12 1.500-18 1Z"/><path d="M12 15V3c5 3 6 7 5 10.500"/>', callBoat);
  bi = make('ice', 'Glasstide: freeze the water in front of you', '<path d="m9 3 3 4 1 9-4 4-4-4 1-9 3-4Z"/><path d="m16 9 3 3v6l-3 2-1-4"/>', freeze);
}
function buttons(a, b) { if (bb) { bb.hidden = !a; bi.hidden = !b; } }
function onKey(e) {
  if ((e.code !== 'Digit9' && e.code !== 'Minus') || e.repeat || e.metaKey || e.ctrlKey || e.altKey || !playing || G.mode !== 'play' || G.uiHold) return;
  const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
  if (!allowed()) return;                                       // at the homestead these keys belong to its tools
  if (e.code === 'Digit9') callBoat(); else freeze();
}
export function init(ctx) {
  scene = ctx.scene; initSwells(scene); islets.init(ctx); makeButtons();
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./sea.css', import.meta.url).href; document.head.append(css);
  post = { id: 'sea', kind: 'sea', x: 0, y: 0, z: 0, radius: 2.2, prompt: 'Step aboard', label: 'Petalskiff', enabled: false, auto: false, obj: null, ref: null, _m: null, use: () => callBoat() };
  if (!G.player.floors) G.player.floors = []; G.player.floors.push(iceFloor);
  addEventListener('keydown', onKey);
  on('net:sea', hear);
  on('game:start', () => { playing = true; where = ''; islets.start(); });
  on('mode:changed', ({ mode }) => { if (mode === 'title' || mode === 'boot') { clear(); if (lone) lone.end(); lone = null; playing = false; where = ''; updateSwells(0, false); } });
  on('player:teleport', () => { if (me || hop) { ask({ a: 'off' }); letGo(null); } });       // doors, Waylamps, waking up ashore
  if (G.mode === 'play') playing = true, islets.start();                                   // loaded after the journey began
  window.__sea = { boats, sheets, callBoat, freeze, visit, me: () => me, ask, islets };
}
