// =============================================================================
// carry/share.js — carrying in a shared world: tells the room what this player does and shows what the others hold (relay.js has the words).
//   init(hooks)   hooks (index.js): find(k, i, owner, look, friend) -> { kind, ref, thing } or null; down(it, x, y, z, yaw, how); fly(it, m, slot); landed(slot); mine(it, m);
//                 lost(k, i); back(k, i); all(list); holding() -> my message to say again, or null
//   up(o)         one message; true when it went out        live()   in a room now
//   late(dt, st)  after the friends were posed (main.js, behind net.end)
//   near(P, r)    the friend within reach ahead, for giving and helping        offer   { slot, name, t } when somebody holds something out
// =============================================================================
import { G, on } from '../../core.js';
import { Carrier } from './carrier.js';
import { aloft } from './aloft.js';
import { KINDS, SPOTS } from './kinds.js';

const arms = new Map();                   // slot -> { it, c, k, i, two, wait }
let H = null, was = false;
export const offer = { slot: -1, name: '', t: 0 };
const net = () => { const n = G.sys.net; return n && n.live && n.link ? n : null; };
export const live = () => !!net();
export const you = () => { const n = net(); return n ? n.you : -1; };
export function up(o) { const n = net(); return !!(n && n.cy && n.cy(o) !== false); }
const friend = (slot) => { const n = net(); return n ? n.heroes.get(slot) : null; };
export const holderOf = (k, i) => { for (const [s, a] of arms) if (a.k === k && a.i === i) return s; return -1; };
export const armsOf = (slot) => arms.get(slot) || null;

function take(slot, k, i, w, s, o, l, from) {
  const f = friend(slot); if (!f) return;
  let it = null, at = null;
  if (from !== undefined) { const b = arms.get(from); if (b) { it = b.it; if (it) at = it.thing.obj; if (b.c) b.c.end(); arms.delete(from); } else it = H.landed(from, true); }
  drop(slot); const a = { it, c: null, k, i, w, s, o, l, two: -1, wait: 0, at: at || (it && it.thing.obj) }; arms.set(slot, a); if (it) grab(f, a);
}
function grab(f, a) { a.c = new Carrier(a.it.thing, a.w, a.s); if (f.shown) { a.c.follow(f.shown); if (a.at) a.c.liftFrom(a.at, a.at !== a.it.thing.obj); else a.c.liftFrom(a.it.thing.obj); } else a.c.fresh = true; }
/** Their hands are empty now; the thing stays for whoever asked. */
function drop(slot) { const a = arms.get(slot); if (!a) return null; if (a.c) a.c.end(); arms.delete(slot); return a.it; }

function hear(m) {
  const me = m.p === you();
  switch (m.a) {
    case 'all':
      settle(); H.all(m.o || []); for (const h of m.h || []) { take(h[0], h[1], h[2], h[3], h[4], h[7] < 0 ? undefined : h[7], h[5]); const a = arms.get(h[0]); if (a) a.two = h[6]; }
      { const mine = H.holding(); if (mine) up(mine); } break;
    case 'take':
      if (me) { const b = arms.get(m.f), it = b ? drop(m.f) : m.f === undefined ? null : H.landed(m.f, true); H.mine(it || H.find(m.k, m.i, m.o, m.l), m); if (offer.slot === m.f) offer.slot = -1; } else { if (m.f === you()) H.given(m); take(m.p, m.k, m.i, m.w, m.s, m.o, m.l, m.f === you() ? undefined : m.f); }
      break;
    case 'way': { const a = arms.get(m.p); if (a) { a.w = m.w; a.s = m.s; if (a.c && a.c.h) a.c.setWay(m.w, m.s); } break; }
    case 'aim': { const a = arms.get(m.p); if (a) a.aim = m.n ? 0.8 : 0; break; }
    case 'put': case 'land': {
      if (me) { H.settled(m); break; }
      const it = drop(m.p) || H.landed(m.p, true) || (m.k === 'prop' ? H.find('prop', m.i) : null); if (it) H.down(it, m.x, m.y, m.z, m.r, m.a); break;
    }
    case 'toss': { const it = drop(m.p); if (it) H.fly(it, m, m.p); break; }
    case 'back': { if (me && m.p >= 0) break; const it = drop(m.p) || H.landed(m.p, true); H.back(m.k, m.i, it); break; }
    case 'no': H.lost(m.k, m.i); break;
    case 'offer': { const f = friend(m.p); if (f && !(G.sys.net.muted && G.sys.net.muted(m.p))) { offer.slot = m.p; offer.name = f.name; offer.t = 8; } break; }
    case 'help': if (m.q === you()) H.helped(m.p); else { const a = arms.get(m.q); if (a) a.two = m.p; if (me) H.helping(m.q); } break;
    case 'part': if (m.q === you()) H.helped(-1); else { const a = arms.get(m.q); if (a) a.two = -1; H.helping(-1, m.q); } break;
    default:
  }
}
/** Something of another folder (index.js friendHolds) in a friend's hands; that folder says who holds it and puts it down. No thing: hands empty. */
export function other(slot, thing, w, s) {
  const b = arms.get(slot), f = friend(slot); if (!thing) { if (b && b.k === 'other') { const it = drop(slot); if (it.thing.free) it.thing.free(); } return false; }
  if (!f || (b && b.k !== 'other')) return false; if (b) other(slot, null); const a = { it: { thing }, c: null, k: 'other', i: -1, w, s, two: -1, wait: 0, at: null }; arms.set(slot, a); grab(f, a); return true;
}
/** Down on the spot: its own folder does that for what is not mine. */
function fallen(k, it) { if (k === 'other') { if (it.thing.free) it.thing.free(); return; } const p = it.thing.obj.position; H.down(it, p.x, null, p.z, 0, 'put'); }
/** The line is gone, or the room is another one: whatever others held stands on the ground now. */
export function settle() { for (const [s, a] of [...arms]) { const it = drop(s); if (it) fallen(a.k, it); else if (a) arms.delete(s); } offer.slot = -1; }

export function init(hooks) { H = hooks; on('net:cy', (m) => { try { hear(m); } catch (err) { console.warn('[carry] a message was left out:', err); } }); }
const ST = { speed: 0, turn: 0, rain: false, idle: 0, aim: false, mate: null, ground: null };
export function late(dt, ground, rain, mine) {
  const n = net(); if (!n) { if (was) { was = false; settle(); H.alone(); } return; } was = true;
  if (offer.slot >= 0 && ((offer.t -= dt) <= 0 || !arms.get(offer.slot))) offer.slot = -1;
  for (const [slot, a] of [...arms]) {
    const f = n.heroes.get(slot); if (!f) { const it = drop(slot); if (it) fallen(a.k, it); continue; }
    if (!a.it) { if ((a.wait -= dt) > 0) continue; a.wait = 1; a.it = H.find(a.k, a.i, a.o, a.l, f); if (!a.it) continue; grab(f, a); }
    const h = f.shown, seen = !!h && f.visible; a.it.thing.obj.visible = seen && h.root.visible; if (!seen) { if (a.c.h) { a.c.end(); a.c.fresh = true; } continue; }
    if (aloft(a.c, slot, dt)) continue; if (a.c.back) { a.c.back = false; a.c.liftFrom(a.it.thing.obj, true); }      // it flies beside them
    a.c.follow(h); if (a.c.fresh) { a.c.fresh = false; a.c.lift = 1; }
    a.still = f.speed < 0.2 ? (a.still || 0) + dt : 0;
    const q = a.two < 0 ? null : a.two === n.you ? G.player.pos : (n.heroes.get(a.two) || {}).pos || null;
    ST.speed = f.speed; ST.turn = f.turn; ST.rain = rain; ST.idle = a.still; ST.mate = q; ST.ground = ground; ST.aim = a.aim || 0; if (q ? a.c.way !== 'pair' : a.c.way === 'pair') a.c.setWay(q ? 'pair' : a.w, a.s);
    a.c.update(dt, ST);
  }
  void mine;
}
export function near(P, r) {
  const n = net(); if (!n) return null; let best = null, bd = r;
  for (const f of n.heroes.all()) { if (!f.seen || f.idle || f.dead || !f.visible) continue; const dx = f.pos.x - P.pos.x, dz = f.pos.z - P.pos.z, d = Math.hypot(dx, dz); if (d < bd && Math.abs(f.pos.y - P.pos.y) < 1.5 && (d < 0.8 || (dx * Math.sin(P.yaw) + dz * Math.cos(P.yaw)) / d > 0.3)) { bd = d; best = f; } }
  return best;
}
/** Somebody near holds a thing for two and has nobody at the other end. */
export function needsHelp(P) { const f = near(P, 3); if (!f) return null; const a = arms.get(f.slot); return a && a.k === 'prop' && a.two < 0 && KINDS[SPOTS[a.i][0]].kg >= 14 ? f : null; }
