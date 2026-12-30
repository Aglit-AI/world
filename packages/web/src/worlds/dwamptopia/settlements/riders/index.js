// =============================================================================
// World: riders/index.js
// Ash and Cindy on their bikes (folk/riders.js says who they are, ways.js where they go, loop.js when). folk/index.js calls move() for them.
//
// The place comes from the clock, so everybody sees the same. Whoever stops one makes that rider late: the others are told by one short
// message (relay.js), and the rider makes it up by going a little faster. They ring before people, go round them, or brake and wait.
// Hit, running or down (townfight.js): the body is let go at once and the bike waits on its stand. Afterwards they walk back to it.
// =============================================================================
import { G, on, heightAt } from '../../../../core.js';
import { rideAt } from './loop.js';
import { seconds } from '../folk/hours.js';
import { makeBike, BASE } from './bike.js';
import { sitOn, seatFor } from './pose.js';
import { RIDERS, CATCH, HOLD_MS, LATE } from './relay.js';
import { ring } from './sound.js';
import { dress } from '../../../../characters/folk/apron.js';
import { setJob } from '../../../../mechanics/gestures/jobs.js';
import { clear } from '../../../../mechanics/gestures/engine.js';

const STOP_FOR = 5, GAP = 0.9, KEEP = 0.6, HANDS = () => {}, LANE = 1.35, SEEN = 90, clamp = (x, a, b) => (x < a ? a : x > b ? b : x), ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const states = new Map(), _q = { x: 0, z: 0, hit: false }, near = [];
const net = () => { const n = G.sys.net; return n && n.live && n.link ? n : null; };

function state(r) {
  let s = states.get(r.p.id); if (s) return s;
  s = { id: r.p.id, i: RIDERS.indexOf(r.p.id), late: 0, rate: 1, off: 0, wantOff: 0, wait: 0, passed: false, keep: 0, keepMine: false, told: 0, quiet: 0, held: false, far: null, struck: false, bike: null, seat: null, body: null, on: 1, go: 0, v: 0, lean: 0, steer: 0, turn: 0, foot: 0, pitch: 0, bx: 0, bz: 0, byaw: 0, ringCd: 0, lost: false, obs: null, stopWas: null, last: -1 };
  states.set(r.p.id, s); return s;
}
on('net:bike', (m) => { const s = states.get(RIDERS[m.i]); if (!s) return; s.late = m.l; s.far = m.h ? { until: performance.now() + HOLD_MS } : null; });
/** Somebody hit a rider: the game of whoever did it tells how late that makes them, until they are back on the bike. */
on('net:vh', (m) => { const s = states.get(m.i), n = net(); if (s && n && (m.a === 'hit' || m.a === 'down')) s.struck = m.p === n.you; });
on('game:start', () => { for (const s of states.values()) { drop(s); if (s.bike) s.bike.dispose(); } states.clear(); });

/** Tell the others: at once when it changes, but never more than once in GAP seconds, and every 3 s while it lasts. */
function tell(s, held, dt) { const n = net(); s.told -= dt; s.quiet -= dt; if (!n) { s.held = held; return; } if (s.quiet > 0 || (s.held === held && (!held || s.told > 0))) return; s.held = held; s.told = 3; s.quiet = GAP; n.link.send({ t: 'bike', i: s.i, l: Math.round(clamp(s.late, 0, LATE) * 10) / 10, h: held ? 1 : 0 }); }
function drop(s) { if (s.seat) { s.seat.off(); s.seat = null; if (s.body) { if (s.body.heldArms === HANDS) { if (s.armsWere) s.body.heldArms = s.armsWere; else delete s.body.heldArms; } s.body.root.rotation.x = s.body.root.rotation.z = 0; } } s.body = null; }
/** A standing bike is as long as it looks: three small circles, so nobody walks through a wheel. */
function unblock(s) { if (s.obs) { for (const o of s.obs) try { G.sys.world.removeObstacle(o); } catch (_) { /* the world was rebuilt */ } s.obs = null; } }
function block(s, x, z, fx, fz) { if (s.obs) return; s.obs = []; for (const f of [-0.62, 0, 0.62]) try { s.obs.push(G.sys.world.addObstacle({ x: x + fx * f, z: z + fz * f, r: f ? 0.3 : 0.36 })); } catch (_) { /* no world yet */ } }

/** People and things in the way: how far to the side to go, and whether to brake. fx, fz: ahead; lx, lz: to the left. */
function look(s, r, w) {
  const p = r.plan.ride, i0 = w.i, P = G.player.pos, v0 = Math.max(s.v, w.v), near1 = s.passed ? 0.9 : 1.25, far = 2.4 + v0 * 1.7; let brake = false, first = 99, want = 0, mine = false, asked = false, cap = 9; near.length = 0; near.push(P);
  const n = net(); if (n && n.heroes) for (const f of n.heroes.all()) if (f.pos && !f.hidden) near.push(f.pos); const people = near.length; for (const q of G.npcs) if (q !== r.npc && q.visible && !q._indoor) near.push(q);
  for (let i = 0; i < near.length; i++) {
    const o = near[i], hero = i < people;
    if (Math.hypot(o.x - w.x, o.z - w.z) > far + 5) continue;
    // how far along the lane, which may bend, and how far to its left
    let j = 0, bd = 1e9; for (let k = 0, n = Math.ceil((far + 5) / p.ds); k <= n; k++) { const q = (i0 + k) % p.m, d = (p.X[q] - o.x) ** 2 + (p.Z[q] - o.z) ** 2; if (d < bd) { bd = d; j = k; } }
    const q = (i0 + j) % p.m, sn = Math.sin(p.Y[q]), cs = Math.cos(p.Y[q]), dx = o.x - p.X[q], dz = o.z - p.Z[q], f = (j - w.f) * p.ds + dx * sn + dz * cs, l = dx * cs - dz * sn; if (f < -0.6 || Math.abs(l) > 2.6) continue;
    if (o.y !== undefined && Math.abs(o.y - r.npc.y) > 2.2) continue;
    if (o === P && s.ringCd <= 0 && f > 1.5) { ring(w.x, w.z, r.p.ride.bike.bell); s.ringCd = 9; if (r.p.doing && r.p.doing.ride && Math.random() < 0.5) say(r.npc, r.p.doing.ride[0]); }
    if (f > far || f > first) continue; const l0 = l; if (Math.abs(l0 - s.off) > 0.95 && Math.abs(l0) > 0.95) continue;
    first = f; const a = l0 + 1.1, b = l0 - 1.1; want = Math.abs(a) < Math.abs(b) ? a : b; if (Math.abs(want) > LANE) want = Math.abs(a) < Math.abs(b) ? b : a; const no = Math.abs(want) > LANE;
    // standing right in front of a bike is asking it to stop; after a while they go round
    const asks = hero && Math.abs(l0) < 0.62 && !s.passed; if (hero && o !== P) { if (asks) want = s.off; continue; }     // their own game brakes for them and tells it (tell), so no screen makes a rider late on its own
    if ((asks && f < 1.8 + v0 * 0.62) || (Math.abs(l0 - s.off) < 0.8 && f < near1 + s.v * (s.passed ? 0.3 : 0.55)) || no) { brake = true; mine = o === P; asked = hero; if (Math.abs(l0 - s.off) < 0.8) cap = Math.min(cap, Math.sqrt(Math.max(0, f - (asks ? 1.95 : near1 - 0.1)) * 1.9 / Math.max(1, v0))); } if (asks) want = s.off;
  }
  // built or grown on the way since: round it if there is room
  if (first > 50 && G.sys.world.resolveCircle) { const at = (o, d) => { const i = (i0 + Math.round(d / p.ds)) % p.m, q = G.sys.world.resolveCircle(p.X[i] + Math.cos(p.Y[i]) * o, p.Z[i] - Math.sin(p.Y[i]) * o, 0.34, _q); return !!(q && q.hit); }, blockedAt = (o) => at(o, 1.4) || at(o, 2.6 + s.v * 0.5); if (blockedAt(0)) { const f = [0.7, -0.7, 1.3, -1.3].find((o) => !blockedAt(o)); if (f !== undefined) want = f; } }
  s.wantOff = clamp(want, -LANE, LANE); return { brake, mine, asked, cap };
}
function say(npc, text, t = 3) { const b = npc._bark; if (!b) return; b.text = text; b.t = t; npc.bark = b; npc._barkCd = Math.max(npc._barkCd || 0, 9); }

/** One rider, one frame. talking: the player speaks with them. theirs: townfight has the body. */
export function move(r, dt, { talking, theirs, d0 }) {
  const s = state(r);
  const npc = r.npc, plan = r.plan.ride, h = npc.humanoid, hours = G.time.hours, close = d0 < SEEN;
  // time passes for them as it does on the clock their place comes from: the game shortens its own step when pictures are slow, the shared clock does not
  const gone = s.last >= 0 && hours >= s.last ? seconds(s.last, hours) : 0; if (gone < 12) dt = gone;
  if (s.last >= 0 && hours < s.last - 1) s.late = 0; s.last = hours; if (s.ringCd > 0) s.ringCd -= dt;
  if (s.far && performance.now() > s.far.until) s.far = null;
  let w = rideAt(plan, hours, s.late);
  const taken = theirs || !!npc.down; if (taken && w.phase === 'on') s.lost = true;                     // on foot or at work there is no bike to go back to
  // --- held up?
  let cap = 9, hold = taken || s.lost || talking, mine = talking || (s.struck && (taken || s.lost)); const riding = w.phase === 'on' && !hold;
  if (riding && close) { const e = look(s, r, w); cap = e.cap; if (e.brake) { s.keep = KEEP; s.keepMine = e.mine; s.asked = e.asked; } else s.keep -= dt; if (s.keep > 0) { hold = true; mine = s.keepMine; } } else if (!riding) s.wantOff = s.off;
  if (!talking && riding && (hold ? s.asked : s.far)) s.wait += dt; else if (!hold) s.wait = Math.max(0, s.wait - dt * 0.4); if (s.wait > STOP_FOR) s.passed = true; else if (s.wait === 0) s.passed = false;      // waited long enough: go round
  if ((w.phase === 'in' || w.phase === 'job') && !talking) { hold = false; s.late = 0; }
  tell(s, !!(hold && mine), dt); if (s.far) hold = true;
  const rate = hold ? 0 : s.late > 0.25 ? 1 + CATCH : 1; s.rate = close ? (rate < s.rate ? Math.max(rate, s.rate - dt * (s.v > 0.1 ? 0.95 : 9)) : Math.min(rate, s.rate + dt * 0.5)) : rate;
  if (cap < s.rate) s.rate = cap;                    // never into anybody, however slow the pictures come
  s.late = clamp(s.late + dt * (1 - s.rate), 0, LATE); if (s.late < 0.02 && s.rate >= 1) s.late = 0;
  w = rideAt(plan, hours, s.late);
  // --- the bike
  if (!s.bike && close) { s.bike = makeBike({ ...r.p.ride.bike, seat: 0.84 }); G.three.scene.add(s.bike.root); }
  const on = w.phase === 'on' && !s.lost, bx = s.lost ? s.bx : w.phase === 'on' ? w.x : plan.X[0], bz = s.lost ? s.bz : w.phase === 'on' ? w.z : plan.Z[0], yaw = s.lost ? s.byaw : w.phase === 'on' ? w.yaw : plan.Y[0];
  const off0 = s.off, out = (s.passed ? 0.85 : 0.42) * Math.min(3, w.v * s.rate) * dt;
  s.v = on ? w.v * s.rate : 0; s.off = on ? s.off + clamp(s.wantOff - s.off, -out, out) : s.lost ? s.off : ease(s.off, 0, 2, dt);
  const side = s.lost ? 0 : s.off, x = bx + Math.cos(yaw) * side, z = bz - Math.sin(yaw) * side, fx = Math.sin(yaw), fz = Math.cos(yaw), hf = heightAt(x + fx * BASE / 2, z + fz * BASE / 2), hb = heightAt(x - fx * BASE / 2, z - fz * BASE / 2), y = (hf + hb) / 2;
  s.go += Math.hypot(x - s.px || 0, z - s.pz || 0) < 3 ? s.v * dt : 0; s.px = x; s.pz = z;
  s.turn = ease(s.turn, on && s.v > 0.15 && dt > 0 ? Math.atan(clamp((s.off - off0) / (s.v * dt), -1, 1)) : 0, 7, dt);      // the bike points where it goes
  const drift = s.v > 0.3 ? clamp((s.wantOff - s.off) * 0.5, -0.22, 0.22) : 0, standing = on && s.v < 0.25 ? 1 : 0, alone = !on;
  s.foot = ease(s.foot, standing, standing ? 6 : 4.5, dt); s.lean = ease(s.lean, alone ? 0.09 : standing ? 0.11 : Math.atan(s.v * s.v * w.bend / 9.8) + drift * 0.3, 5, dt); s.steer = ease(s.steer, alone ? 0.35 : clamp(Math.atan(BASE * w.bend) + drift, -0.6, 0.6), 7, dt); s.pitch = -Math.atan2(hf - hb, BASE);
  s.bx = s.lost ? s.bx : x; s.bz = s.lost ? s.bz : z; s.byaw = s.lost ? s.byaw : yaw;
  if (s.bike) { const b = s.bike.root; b.visible = close; b.position.set(x, y, z); b.rotation.set(s.pitch, yaw + (on ? s.turn : 0), -s.lean, 'YXZ'); }
  const lamp = hours < 6.8 || hours > 18.3 ? 1 : 0, st = { steer: s.steer, lamp: alone ? 0 : lamp, stand: alone ? 1 : 0 };
  // --- the person
  if (!taken) {
    if (s.lost) {                                                                  // back to the bike they were thrown from
      const tx = s.bx + Math.cos(s.byaw) * 0.55, tz = s.bz - Math.sin(s.byaw) * 0.55, dx = tx - npc.x, dz = tz - npc.z, d = Math.hypot(dx, dz);
      if (d < 0.3 || !close || d > 60) s.lost = false; else { drop(s); const k = Math.min(d, 1.7 * dt); place(r, npc.x + dx / d * k, npc.z + dz / d * k, Math.atan2(dx, dz), h, talking ? 'idle' : 'walk'); }
    } else if (on) {
      if (h && h.skin && (!s.seat || s.body !== h)) mount(s, r, h);
      npc.x = x; npc.z = z; npc.y = y; npc._it.x = x; npc._it.y = y; npc._it.z = z; npc.yaw = npc.def.yaw = yaw; r.anim = npc._anim = 'idle';
      if (h) { if (h.anim !== 'idle') h.setAnim('idle'); const R = h.root; R.position.set(x, y, z); R.rotation.set(s.pitch, yaw + s.turn, -s.lean, 'YXZ'); }
      if (s.seat) { const P = G.player.pos, a = d0 < 9 ? wrap(Math.atan2(P.x - x, P.z - z) - yaw) : 0; s.seat.set({ foot: s.foot, lean: s.lean, look: standing || talking ? clamp(a, -1.1, 1.1) : clamp(w.bend * 3 + (Math.abs(a) < 1.2 ? a * 0.5 : 0), -0.8, 0.8), effort: clamp(-s.pitch * 4, 0, 1), state: st }); }
    } else { drop(s); const inside = w.phase === 'in' && !talking; place(r, w.x, w.z, w.yaw, h, w.v > 0 && !talking && !hold ? 'walk' : 'idle'); r.inside = inside; if (npc.visible === inside) { npc.visible = !inside; npc._it.enabled = !inside; if (h) h.root.visible = !inside; if (inside) npc.bark = null; } }
  } else drop(s);
  const work = w.phase === 'job' && !taken; if (h && h.skin && r.p.ride.job && (s.work !== work || s.dressed !== h.skin)) { s.work = work; s.dressed = h.skin; clear(h); npc.def.rainHat = work; dress(h.skin, work); setJob(r.p.id, work ? r.p.job.hands : { work: ['think'], talk: [] }); }
  if (on && (r.inside || !npc.visible)) { r.inside = false; npc.visible = true; npc._it.enabled = true; if (h) h.root.visible = close; }
  // the body turns wheels and pedals itself, in the moment its feet are placed; without a body nearby they turn here
  if (s.bike && (!s.seat || d0 > 74 || performance.now() - s.seat.ticked > 250)) { s.bike.tick(dt, { go: s.go, ...st, back: alone }); s.go = 0; }
  const parked = alone || (s.v < 0.05 && on); if (parked && close) { if (Math.hypot((s.ox || 0) - x, (s.oz || 0) - z) > 0.3) unblock(s); if (d0 > 0.75) { s.ox = x; s.oz = z; block(s, x, z, fx, fz); } } else unblock(s);
  if (npc._obs) { try { G.sys.world.removeObstacle(npc._obs); } catch (_) { /* gone */ } npc._obs = 0; }
  if (on && w.stop && s.stopWas !== w.stop) { if (d0 < 34 && (w.stop.doing === 'ring' || w.stop.doing === 'post')) ring(x, z, r.p.ride.bike.bell); if (d0 < 12 && r.p.doing && r.p.doing[w.stop.doing]) say(npc, r.p.doing[w.stop.doing][0]); } s.stopWas = on ? w.stop : null;
  r.doing = on ? (w.stop || s.v < 0.05 ? 'rest' : 'ride') : w.phase === 'in' ? 'sleep' : work ? 'work' : 'walk';
}
function mount(s, r, h) {
  drop(s); if (s.bike) s.bike.dispose(); const seat = clamp(seatFor(h), 0.62, 1.2); s.bike = makeBike({ ...r.p.ride.bike, seat }); G.three.scene.add(s.bike.root); s.body = h; s.armsWere = h.heldArms; h.heldArms = HANDS; clear(h);        // no umbrella or cup comes along on the bike
  s.seat = sitOn(h, s.bike); s.seat.before = (dt, st) => { s.bike.tick(dt, { go: s.go, ...st }); s.go = 0; };
}
function place(r, x, z, yaw, h, anim) {
  const npc = r.npc; npc.x = x; npc.z = z; npc.y = heightAt(x, z); npc._it.x = x; npc._it.y = npc.y; npc._it.z = z; npc.def.yaw = yaw; if (anim === 'walk') npc.yaw = yaw; if (!h) return;
  h.root.position.set(x, npc.y, z); if (anim === 'walk') h.root.rotation.set(0, yaw, 0); if (npc._anim !== anim || r.anim !== anim) { r.anim = npc._anim = anim; try { h.setAnim(anim); } catch (_) { /* a missing pose is no reason to stop */ } }
}
/** For checks: how late, how fast, and what the parts of a bike do now. */
export const report = () => [...states.values()].map((s) => ({ id: s.id, late: +s.late.toFixed(2), v: +s.v.toFixed(2), off: +s.off.toFixed(2), lean: +s.lean.toFixed(3), foot: +s.foot.toFixed(2), held: s.held, lost: s.lost, x: +s.bx.toFixed(2), z: +s.bz.toFixed(2), slip: s.seat ? s.seat.slip() : null }));
/** Where a rider will be in `sec` seconds if nobody stops them. A shared object. */
export const ahead = (r, sec) => rideAt(r.plan.ride, G.time.hours, state(r).late - sec);
