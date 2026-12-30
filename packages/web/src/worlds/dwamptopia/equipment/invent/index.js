// invent/index.js — inventions in the game (INVENT.md): picks parts up through carry/, pegs them together, lets the hero ride and drive, and
// shows what others build. Alone it talks to a Referee of its own; in a shared world the same words go to the server (referee.js).
//   init(ctx) once · input(dt) before the player moves: machines run, riders sit · update(dt) after the friends are drawn
// Whoever is the mover of an invention runs it in the solver; everybody else shows it a moment late, from what the mover sends.
import { G, on, emit, heightAt, normalAt, inWorld } from '../../../../core.js';
import { WAYPOINTS } from '../../content/data.js';
import { STEP, GRAV, Body, qBetween, rot, qMul, qInv, qNorm, qAxis } from './physics.js';
import { PARTS, PART, LIMIT, reach as sizeOf } from './parts.js';
import { cleanRow, posOf, rotOf, single, bodiesOf, posesOf, pegRow, bestTurn, holeTaken, lowest } from './design.js';
import { Machine } from './machine.js';
import { Referee } from './referee.js';
import * as replay from './replay.js';
import { PLANS } from './plans.js';
import { Figure, Chalk, figureOf } from './look.js';
import { sound, running } from './sound.js';
import * as bag from './bag.js';
import * as panel from './panel.js';
import { workbench } from './bench.js';
import { NOBODY, YARD_AT } from './yard.js';
import { HourWorld } from '../../adventure/hours/clock.js';                 // the same solver, in which a body's own clock can run slowly (body.rate)
import { topButton, hintOnce, hintOpen } from '../../../../buildings/construction/ui.js';

const LATE = 130, SEND = 1 / 12, SEAT_H = 0.46, HERO = 18, FAR = 190;
const things = new Map();                                     // id -> what stands in the world
let ctx = null, W = null, judge = null, wasLive = false, playing = false, t = 0, chalk = null, built = false;
let hand = null, riding = null, stand = null, building = false, idleT = 0, waiting = [], undo = [], seat = null, lookT = 0, ringT = -1, findT = 0, thudT = 0, lastHint = 0, bought = false, groundT = 0;
const me = { slot: 0, x: 0, y: 0, z: 0, here: true, dead: false, away: false };
const down = { up: false, low: false, table: false };         // thumb buttons that are held
const posts = [], clampv = (v, a, b) => (v < a ? a : v > b ? b : v);
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const net = () => (G.sys.net && G.sys.net.live ? G.sys.net : null);
const mySlot = () => { const n = net(); return n ? n.you : 0; };
const toast = (text, kind = 'info') => emit('toast', { text, kind });
const send = (o) => { const n = net(); if (n) n.inv(o); else judge.hear(me, { t: 'inv', ...o }, performance.now()); };
const WHY = { show: 'This cart is for everybody to try. Build your own in the workshop.', far: 'Too far away.', mine: 'You have as much out in the world as one player may. Put something away first.', world: 'This world is full of inventions right now.', full: 'This invention is as big as it can be.', fit: 'It does not fit there.', closed: 'Its builder keeps this one to themselves.', holds: 'Something else is pegged to that. Take the outer part first.', taken: 'Somebody is using it.', fast: 'One thing at a time.', gone: 'It is not there any more.', now: 'Not right now.' };

// ---------------------------------------------------------------- the world the solver sees
const _r = { x: 0, z: 0, hit: false };
/** Quick-built walls, floors, ramps and roofs (src/raise): their own boxes are solid here, and the ring the hero is kept out of does not count. */
const quick = (f, ...a) => { const R = G.sys.raise; return R && R[f] ? R[f](...a) : null; };
const standAt = (x, z, y) => { const h = quick('topAt', x, z, y), g = heightAt(x, z); return h > g ? h : g; };
const env = {
  ground: heightAt, normal: normalAt,
  water: (x, z) => { const g = heightAt(x, z); if (g < 0) return 0; const h = G.sys.home, d = h && h.waterAt ? h.waterAt(x, z) : 0; return d > 0.05 ? g + d : -Infinity; },
  walls: (x, z, r, out) => { const w = G.sys.world; if (!w || !w.resolveCircle || quick('raisedAt', x, z, r)) return; w.resolveCircle(x, z, Math.min(r, 1.2), _r); if (_r.hit) { out.x = _r.x; out.z = _r.z; out.hit = true; } },
};
const lampNear = (x, z) => WAYPOINTS.some((w) => Math.abs(w.x - x) < 14 && Math.abs(w.z - z) < 14 && G.world.waypoints[w.id]);

// ---------------------------------------------------------------- what is out there
const isMine = (it) => it.m === mySlot();
function raise(it, poses, at = null) {
  replay.cancel(it);
  const old = it.M, oil = old && old.store ? old.oil / old.store : it.oil / 100, ctl = old && old.ctl;
  if (it.fig) { it.fig.free(); it.fig = null; } if (old) old.free();
  const M = it.M = new Machine(W, it.d, { at, poses, still: !isMine(it), oil }); if (ctl) Object.assign(M.ctl, ctl, { hop: false });
  it.fig = new Figure(ctx.scene, M); it.view = M.all.map(() => ({ p: [0, 0, 0], q: [0, 0, 0, 1] })); it.old = M.all.map(() => null); it.free = null;
  it.size = 1; it.d.forEach((r) => { it.size = Math.max(it.size, Math.hypot(r[2], r[3], r[4]) / 100 + sizeOf(r[0])); }); it.n = { wheels: 0, bellows: 0, lanterns: 0, winches: 0 };
  for (const r of it.d) { const s = PARTS[r[0]]; if (s.torque && s.joint === 'wheel') it.n.wheels++; if (s.push) it.n.bellows++; if (s.lift) it.n.lanterns++; if (s.cord) it.n.winches++; }
  for (const n of it.seats.keys()) M.riders.set(n, true); if (it.h && isMine(it)) M.rest(); look(it, 1);
}
function put(card) {
  drop(card.i); const it = { i: card.i, o: card.o, m: card.m, d: card.d, by: card.by.slice(), seats: new Map(card.s), on: !!card.on, v: card.v, h: card.h ? 1 : 0, oil: card.oil, buf: [], sendT: 0, asleep: false, c: [0, 0, 0, 0] };
  const b = card.b, one = b.length > 1 && b.every((r) => r.every((v, i) => v === b[0][i]));
  if (one) { const r = b[0]; raise(it, null, { p: [r[0] / 100, r[1] / 100, r[2] / 100], q: qNorm(r.slice(3)) }); } else raise(it, b);
  things.set(it.i, it); return it;
}
function drop(i) { const it = things.get(i); if (!it) return; it.fig.free(); it.M.free(); things.delete(i); if (stand && stand.it === it) stand = null; if (riding && riding.it === it) unseat(); }
function clear(keep) { if (keep) for (const it of things.values()) if (it.o === mySlotWas) bag.stow(it.d); for (const i of [...things.keys()]) drop(i); undo = []; waiting = []; }
let mySlotWas = 0;
function noteHere() { const b = bag.get(); b.here = [...things.values()].filter((it) => it.o === mySlot() && it.d.length > 1).map((it) => it.d); }
/** Real poses for a design from an older machine. from[i]: which old part the new part i was, -1 for a new one. */
function carryOver(d, old, from) {
  const { at, n, links } = bodiesOf(d), org = Array.from({ length: n }, () => [0, 0, 0]); for (const [, b, p, up] of links) if (up >= 0) org[b] = posOf(d[p]);
  const P = Array(n).fill(null), V = Array(n).fill(null), seen = (b) => { for (let i = 0; i < d.length; i++) if (at[i] === b && from[i] >= 0) return i; return -1; };
  for (let b = 0; b < n; b++) { const i = seen(b); if (i < 0) continue; const o = from[i], q = qMul(old.turnOf(o), qInv(rotOf(d[i]))); P[b] = { q, p: sub3(old.point(o, [0, 0, 0]), rot(q, sub3(posOf(d[i]), org[b]))) }; const B = old.bodies[old.of[o]]; V[b] = [B.v.slice(), B.w.slice()]; }
  for (let k = 0; k < 2; k++) for (const [a, b] of links) for (const [x, y] of [[a, b], [b, a]]) if (!P[x] && P[y]) { P[x] = { q: P[y].q.slice(), p: add3(P[y].p, rot(P[y].q, sub3(org[x], org[y]))) }; V[x] = V[y]; }
  const rows = P.map((r) => row(r.p, r.q)); d.forEach((r, i) => { if (!PARTS[r[0]].cord) return; const o = from[i], h = o >= 0 ? old.hooks.find((k) => k.part === o) : null, c = P[at[i]], w = add3(c.p, rot(c.q, sub3(posOf(r), org[at[i]]))); rows.push(h ? row(h.body.origin(), h.body.q) : row([w[0], w[1] - 0.78, w[2]], [0, 0, 0, 1])); });
  return { rows, V };
}
const row = (p, q) => [...p.map((v) => Math.round(v * 100) || 0), ...qNorm(q).map((v) => Math.round(v * 1000) || 0)];
function speedUp(M, V) { M.bodies.forEach((b, i) => { if (V[i] && !b.fixed) { b.v = V[i][0].slice(); b.w = V[i][1].slice(); } }); }
/** On the stand: straight, a hand above the ground, and still, whatever is pegged on. gap 0.015: set down softly instead. */
function lift(it, gap = 0.22) {
  const M = it.M, r = M.root; let ax = M.up; if (M.helm < 0) { const l = rot(qInv(r.q), [0, 1, 0]), k = l.reduce((a, v, i) => (Math.abs(v) > Math.abs(l[a]) ? i : a), 0); ax = [0, 0, 0]; ax[k] = Math.sign(l[k]) || 1; }
  const q = qNorm(qMul(qBetween(rot(r.q, ax), [0, 1, 0]), r.q)); M.stand({ p: r.p, q }); let up = -1e9;
  for (let i = 0; i < it.d.length; i++) {
    const p = M.point(i, [0, 0, 0]), lo = p[1] - lowest([[it.d[i][0], -1, 0, 0, 0, ...M.turnOf(i).map((v) => v * 1000)]]), s = Math.min(1, sizeOf(it.d[i][0])); let g = -1e9;
    for (const [a, b] of [[0, 0], [s, 0], [-s, 0], [0, s], [0, -s]]) g = Math.max(g, standAt(p[0] + a, p[2] + b, p[1])); const w = env.water(p[0], p[2]); if (w > -1e6 && gap > 0.1) g = Math.max(g, w); up = Math.max(up, g + gap - lo);
  }
  M.stand({ p: [r.p[0], r.p[1] + up, r.p[2]], q }); if (gap > 0.1) { M.rest(); it.asleep = false; it.sendT = 0; } it.old = M.all.map(() => null); look(it, 1);
}
const letGoOf = (it) => { lift(it, 0.015); it.M.wake(); it.gy = undefined; };
/** The invention the hero stands at: one on the stand first, else (while building) one that could go back on it. */
function atHand() {
  const P = G.player.pos, s = mySlot(); let best = null, bd = 1e9;
  for (const it of things.values()) { if (it.d.length < 2 || it.o === NOBODY || it.seats.size || (it.o !== s && !it.on) || (!it.h && !building)) continue; const r = it.view[0].p, d = Math.hypot(r[0] - P.x, r[2] - P.z) - it.size + (it.h ? 0 : 3); if (d < (it.h ? 3 : 5) && d < bd) { bd = d; best = it; } }
  return best;
}
/** Does X mean Let go (or Back on the stand) right now? Then nobody else should use it. */
export const takesX = () => playing && G.mode === 'play' && !riding && !hand && !G.uiHold && !(G.sys.carry && G.sys.carry.state()) && !!atHand();
const flip = () => { const it = atHand(); if (it) { idleT = 0; send({ a: 'hold', i: it.i, on: it.h ? 0 : 1 }); } return !!it; };
/** A part pegged on from below lifts the whole thing off the ground. */
function clearance(M) { let up = 0; for (let i = 0; i < M.d.length; i++) { const p = M.point(i, [0, 0, 0]), q = M.turnOf(i), lo = p[1] - lowest([[M.d[i][0], -1, 0, 0, 0, ...q.map((v) => v * 1000)]]); up = Math.max(up, standAt(p[0], p[2], p[1]) - lo); } if (up > 0.02 && up < 2) for (const b of M.all) b.x[1] += up + 0.01; }

const puff = (type, p, color) => { const f = G.sys.fx; if (f && f.spawn) f.spawn(type, { x: p[0], y: p[1], z: p[2], count: 7, color, scale: 1 }); };
const HEAR = {
  all(m) { mySlotWas = mySlot(); for (const i of [...things.keys()]) drop(i); undo = []; waiting = []; for (const c of m.l) { put(c); if (c.o === mySlot()) bag.unstow(c.d); if (c.s.some(([, p]) => p === mySlot())) send({ a: 'up' }); } },
  is(m) {
    const old = m.was ? gone.get(m.was) : null, it = put(m), mine = m.o === mySlot();
    if (old && isMine(it)) { const { rows, V } = carryOver(it.d, old, m.parts); raise(it, rows); speedUp(it.M, V); } if (it.h && isMine(it)) lift(it);
    if (m.was) for (const u of undo) if (u.i === m.was && !u.moved) { const k = m.parts.indexOf(u.a === 'cut' ? u.up : u.n); if (k >= 0) { u.i = it.i; u.moved = true; if (u.a === 'cut') { u.row[1] = k; if (m.parts[0] !== 0) u.a = 'void'; } else u.n = k; } }
    if (m.thrown && isMine(it)) for (const b of it.M.bodies) { b.v = m.thrown.map((v) => v / 100); b.w = [1.5 - Math.random() * 3, 0, 1.5 - Math.random() * 3]; }
    if (m.fresh && mine) { waiting = waiting.filter((w) => w.a !== 'new'); if (it.d.length > 1) { undo.push({ a: 'new', i: it.i }); bag.unstow(it.d); sound('bell', it.view[0].p[0], it.view[0].p[2], 0.3); puff('dust', it.view[0].p, '#f3e2c0'); } }
  },
  gone(m) { const it = things.get(m.i); if (!it) return; const p = it.view[0].p; if (it.o === mySlot()) { bag.stow(it.d); if (m.why === 'idle' && it.d.length > 1) toast('Your ' + bag.nameOf(it.d).toLowerCase() + ' was put away. Find it in the workshop.'); } puff('dust', p, '#f3e2c0'); drop(m.i); },
  add(m) {
    const it = things.get(m.i); if (!it) return; const n = it.d.length, from = it.d.map((_, i) => i);
    if (Number.isInteger(m.o) && it.o === NOBODY) { it.o = m.o; it.by = it.by.map(() => m.o); if (m.o === mySlot()) for (const r of it.d) bag.own(r[0], 1); } it.d = [...it.d, m.r]; it.by.push(m.p); it.v = m.v;
    const { rows, V } = carryOver(it.d, it.M, [...from, -1]); it.buf.length = 0; it.h = m.h ? 1 : 0; raise(it, rows); if (isMine(it)) { if (it.h) lift(it); else { speedUp(it.M, V); clearance(it.M); it.M.wake(); } }
    const p = it.M.point(n, [0, 0, 0]); sound('peg', p[0], p[2], 0.6); puff('dust', p, '#e9c48c'); if (m.p === mySlot()) { waiting = waiting.filter((w) => w.a !== 'add'); undo.push({ a: 'add', i: it.i, n }); if (undo.length > 40) undo.shift(); }
  },
  cut(m) {
    const it = things.get(m.i); if (!it) return; const p = it.M.point(m.n, [0, 0, 0]); sound('off', p[0], p[2], 0.5); const mine = mySlot();
    if (m.p === mine && m.o !== mine) bag.own(m.k, 1); if (m.o === mine && m.p !== mine) bag.own(m.k, -1);
    for (const u of undo) u.moved = false; if (it.d.length === 1) for (const u of undo) if (u.i === it.i) u.a = 'void'; gone.set(it.i, it.M); setTimeout(() => gone.delete(m.i), 5000); drop(m.i);
  },
  at(m) { const it = things.get(m.i); if (!it || it.v !== m.v || isMine(it) || !Array.isArray(m.b) || m.b.length !== it.view.length) return; const now = performance.now(); if (it.buf.length && now - it.buf[it.buf.length - 1].t > 500) it.buf = [{ t: now - 100, b: it.buf[it.buf.length - 1].b }]; it.buf.push({ t: now, b: m.b }); if (it.buf.length > 8) it.buf.shift(); it.oil = m.o; it.c = m.c; },
  sit(m) { const it = things.get(m.i); if (!it) return; it.seats.set(m.n, m.p); it.M.riders.set(m.n, true); if (m.p === mySlot()) { if (seatedElsewhere()) send({ a: 'up' }); else sitDown(it, m.n); } },
  up(m) { for (const it of things.values()) for (const [n, p] of it.seats) if (p === m.p) { it.seats.delete(n); it.M.riders.delete(n); } if (m.p === mySlot()) unseat(); else { const f = friend(m.p); if (f && f.deck === SEAT_H) f.deck = null; } },
  mover(m) { const it = things.get(m.i); if (!it || it.m === m.p) return; const was = isMine(it); it.m = m.p; if (was === isMine(it)) return; const l = it.M.poses(), V = it.M.bodies.map((b) => [b.v.slice(), b.w.slice()]); it.buf.length = 0; raise(it, l); if (!was) speedUp(it.M, it.vel || V); },
  hold(m) { const it = things.get(m.i); if (!it) return; replay.cancel(it); it.h = m.on ? 1 : 0; if (isMine(it)) { if (it.h) lift(it); else letGoOf(it); } const p = it.view[0].p; sound(it.h ? 'turn' : 'off', p[0], p[2], 0.5); if (!it.h) puff('dust', p, '#f3e2c0'); },
  open(m) { const it = things.get(m.i); if (it) it.on = !!m.on; },
  back(m) { const it = things.get(m.i); if (!it || it.v !== m.v || !isMine(it)) return; replay.cancel(it); it.M.setPoses(m.b); for (const b of it.M.all) { b.v = [0, 0, 0]; b.w = [0, 0, 0]; } },
  no(m) { if (m.of === 'cut' && hand && hand.from === m.i) { hand.obj.userData.free(); hand = null; G.sys.carry.letGo('invent'); } waiting = waiting.filter((w) => w.a !== m.of); if (WHY[m.why]) { toast(WHY[m.why], 'warn'); sound('dry', G.player.pos.x, G.player.pos.z, 0.25); } },
};
const gone = new Map();
function hear(m) { if (!playing || typeof m.a !== 'string' || !Object.hasOwn(HEAR, m.a)) return; HEAR[m.a](m); if (m.a !== 'at') { noteHere(); if (panel.isOpen()) panel.refresh(); } }
function changeWorld(live) { wasLive = live; clear(true); if (hand) { G.sys.carry.letGo('invent'); empty(); } unseat(); judge.list.clear(); }

// ---------------------------------------------------------------- owned, free, made
function free(k) {
  const s = mySlot(); let n = bag.get().own[PARTS[k].id] - (hand && hand.k === k ? 1 : 0);
  for (const it of things.values()) for (let i = 0; i < it.d.length; i++) if (it.d[i][0] === k && it.by[i] === s) n--;
  for (const w of waiting) for (const q of w.k) if (q === k) n--; return Math.max(0, n);
}
const wait = (a, k) => { if (net()) waiting.push({ a, k, t: t + 3 }); };

// ---------------------------------------------------------------- a part in the hero's arms
const ORDER = new Map();
/** Which of a part's own holes are worth offering, the usual one first. */
function holesOf(k) {
  if (ORDER.has(k)) return ORDER.get(k); const s = PARTS[k], l = s.holes.map((h, i) => ({ h, i })); let out;
  if (s.id === 'beam' || s.id === 'stub') { const z = s.box[2]; out = [l.find(({ h }) => h[2] === 0 && h[4] === -1), l.find(({ h }) => h[5] === 1), l.find(({ h }) => h[5] === -1), l.find(({ h }) => h[4] === -1 && h[2] < -z * 0.6), l.find(({ h }) => h[4] === -1 && h[2] > z * 0.6)]; }
  else if (s.id === 'deck') out = [l.find(({ h }) => h[4] === -1 && !h[0] && !h[2]), l.find(({ h }) => h[3] === 1 && !h[2]), l.find(({ h }) => h[5] === 1 && !h[0]), l.find(({ h }) => h[4] === -1 && h[0] > 0.5 && h[2] > 0.8), l.find(({ h }) => h[4] === 1 && !h[0] && !h[2])];
  else out = l; out = out.filter(Boolean).map((e) => e.i); ORDER.set(k, out); return out;
}
function newHand(k, from = 0) { const s = PARTS[k], obj = figureOf(k); ctx.scene.add(obj); hand = { k, obj, own: 0, turn: 0, skip: 0, goal: null, from }; const hx = s.box ? Math.max(...s.box) : s.cyl ? s.cyl[0] : s.ball; return { ref: hand, obj, name: s.name, kg: s.mass, heavy: s.mass >= 20, r: Math.min(0.5, hx * 0.6), h: s.box ? s.box[1] * 2 : s.cyl ? s.cyl[1] * 2 : 0.9 }; }
function empty() { if (!hand) return; hand.obj.userData.free(); hand = null; chalk.hide(); }
function takePart(k) {
  if (hand) { const was = hand.k; G.sys.carry.letGo('invent'); empty(); if (was === k) return false; }
  if (free(k) < 1 || !G.sys.carry) return false; const g = newHand(k); if (!G.sys.carry.give('invent', g)) { empty(); toast('Your hands are not free.'); return false; }
  building = true; idleT = 0; sound('turn', G.player.pos.x, G.player.pos.z, 0.4); return true;
}
const loose = (it) => it.d.length === 1 && !it.seats.size;
const KIND = {
  kind: 'invent',
  near(reach) {
    let best = null, bd = 1e9; if (riding) return null; const s = mySlot();
    for (const it of things.values()) {
      if (!it.view || Math.hypot(it.view[0].p[0] - G.player.pos.x, it.view[0].p[2] - G.player.pos.z) > it.size + 4) continue;
      if (loose(it)) { if (it.o !== s && !it.on) continue; } else if (!it.h || it.o === NOBODY || it.seats.size) continue;      // only what is on the stand comes apart
      for (let n = 0; n < it.d.length; n++) { if (it.d.length > 1 && ((it.o !== s && it.by[n] !== s) || it.d.some((r) => r[1] === n))) continue; const p = partAt(it, n).p, y = clampv(G.player.pos.y, p[1] - 1.2, p[1]), d = reach(p[0], y, p[2]); if (d >= 0 && d < bd) { bd = d; best = { ref: { i: it.i, n, k: it.d[n][0] }, x: p[0], y, z: p[2], name: PARTS[it.d[n][0]].name + (it.d.length > 1 ? ', off its peg' : '') }; } }
    }
    return best;
  },
  take(ref) { const it = things.get(ref.i); if (!it || !it.d[ref.n] || it.d[ref.n][0] !== ref.k) return null; const g = newHand(ref.k, ref.i), leaf = it.d.length > 1; if (leaf) undo.push({ a: 'cut', i: it.i, up: it.d[ref.n][1], row: it.d[ref.n].slice(), k: ref.k, moved: false }); send({ a: 'cut', i: it.i, n: ref.n, k: ref.k }); return hand ? g : null; },
  input(it) { if (it.attack && hand && hand.goal) { it.attack = it.attackHeld = it.attackReleased = false; peg(); return; } if (it.skill) twist(1); if (it.ult) other(); if (it.dash) next(); },
  use() { return peg(); },
  hold(ref, s) {
    if (s.q) return;                                         // carry has put it in the hands already
    const o = ref.obj, P = G.player, k = PARTS[ref.k], wide = k.box && (k.box[2] > k.box[0] * 1.4), f = k.mass >= 20 ? 0 : Math.max(0, (k.cyl ? k.cyl[0] : k.ball || Math.min(k.box[0], k.box[2])) - 0.2); o.position.set(s.x + Math.sin(P.yaw) * f, s.y + (k.ball ? 0.35 : 0), s.z + Math.cos(P.yaw) * f);
    o.rotation.set(0, P.yaw + ref.turn*Math.PI/4 + (wide ? Math.PI / 2 : 0), 0); if (k.joint === 'wheel') { o.rotation.order = 'YXZ'; o.rotation.x = Math.PI / 2; }
  },
  put(ref, at) { empty(); if (at) letDown(ref.k, { ...at, yaw:at.yaw+ref.turn*Math.PI/4 }, null); },
  toss(ref, a) { empty(); letDown(ref.k, a, [a.vx, a.vy, a.vz]); },
};
function letDown(k, at, v) {
  const d = single(k), q = qAxis(0, 1, 0, at.yaw), g = Math.max(heightAt(at.x, at.z), -0.2), y = Math.max(at.y, g + lowest(d) + 0.02); wait('new', [k]);
  send({ a: 'new', d, at: row([at.x, y, at.z], q), ...(v ? { v: v.map((n) => Math.round(clampv(n, -11, 11) * 100)) } : {}) });
}
function twist(n) { if (hand) { hand.turn += n; findT = 0; sound('turn', G.player.pos.x, G.player.pos.z, 0.4); } }
function other() { if (hand) { hand.own++; hand.turn = 0; findT = 0; sound('turn', G.player.pos.x, G.player.pos.z, 0.4); } }
function next() { if (hand) { hand.skip++; findT = 0; sound('turn', G.player.pos.x, G.player.pos.z, 0.3); } }
function peg() {
  const g = hand && hand.goal; if (!g) return false; if (!g.ok) { sound('dry', G.player.pos.x, G.player.pos.z, 0.25); toast(g.why || WHY.fit, 'warn'); return true; }
  const k = hand.k; empty(); G.sys.carry.letGo('invent'); building = true; wait('add', [k]); send({ a: 'add', i: g.it.i, r: g.row }); idleT = 0; return true;
}
/** Where a part usually belongs: wheels at the sides, near the ends; seats, lanterns and tables on top; pads below. Anything else still works
 *  by looking straight at it, or with Next hole. */
function taste(it, n, h, nn) {
  const k = PARTS[hand.k], base = PARTS[it.d[n][0]], alone = it.d.length === 1; let s = 0;
  if (k.joint === 'wheel') { if (Math.abs(nn[1]) > 0.5) s += 2.2; else if (base.box && base.box[2] > 0.8 && Math.abs(h[2]) < base.box[2] * 0.6) s += 0.7; if (base.box && base.box[2] > 0.8 && Math.abs(h[5]) > 0.5) s += 0.9; }
  else if (k.joint === 'slide') { if (nn[1] > -0.5) s += 1.6; } else if (k.seat || k.lift || k.joint) { if (nn[1] < 0.5) s += 1.8; }
  if (base.joint || !base.box) s += 1.5; if (alone && it.d[0][0] !== PART.deck.n) s += 0.8; return s;
}
/** The peg hole the player looks at: near the middle of the view, near the hero. */
function find() {
  const P = G.player.pos, cam = ctx.camera, s = mySlot(), list = []; hand.goal = null;
  const e = cam.matrixWorld.elements, c = [e[12], e[13], e[14]], f = [-e[8], -e[9], -e[10]];
  for (const it of things.values()) {
    const r = it.view[0].p; if (Math.hypot(r[0] - P.x, r[2] - P.z) > it.size + 6 || (it.o !== s && !it.on) || (it.o === NOBODY && it.d.length > 1)) continue;
    if (!it.free) { it.free = []; it.d.forEach((q, n) => PARTS[q[0]].holes.forEach((h, i) => { if (!holeTaken(it.d, n, i)) it.free.push([n, i]); })); }
    for (const [n, i] of it.free) {
      const a = partAt(it, n), h = PARTS[it.d[n][0]].holes[i], p = add3(a.p, rot(a.q, h)), d = Math.hypot(p[0] - P.x, p[2] - P.z); if (d > 5 || Math.abs(p[1] - P.y - 0.8) > 3.2) continue;
      const v = sub3(p, c), k = Math.max(0.5, v[0] * f[0] + v[1] * f[1] + v[2] * f[2]), off = Math.hypot(v[0] - f[0] * k, v[1] - f[1] * k, v[2] - f[2] * k), nn = rot(a.q, [h[3], h[4], h[5]]), away = nn[0] * f[0] + nn[1] * f[1] + nn[2] * f[2];
      list.push({ it, n, i, p, nn, s: off + d * 0.45 + (away > 0.35 ? 0.5 : 0) + taste(it, n, h, nn) });
    }
  }
  list.sort((a, b) => a.s - b.s); hand.list = list; if (!list.length) return;
  const key = list[0].it.i + ':' + list[0].n + ':' + list[0].i; if (hand.key !== key) { hand.key = key; hand.skip = 0; }
  const g = list[hand.skip % Math.min(list.length, 14)], own = holesOf(hand.k), mine = own[hand.own % own.length], M = g.it.M, d = g.it.d, inv = qInv(partFrame(g.it)), yaw = G.player.yaw;
  const up = rot(inv, [0, 1, 0]), ahead = M.helm >= 0 ? M.fwd : rot(inv, [Math.sin(yaw), 0, Math.cos(yaw)]);
  g.row = pegRow(d, hand.k, g.n, g.i, mine, (bestTurn(d, hand.k, g.n, g.i, mine, up, ahead) + hand.turn) % 8);
  g.ok = d.length < LIMIT.parts && !!cleanRow(g.row, d) && posesOf([...d, g.row]) <= LIMIT.moving; if (!g.ok && (d.length >= LIMIT.parts || posesOf([...d, g.row]) > LIMIT.moving)) g.why = WHY.full; hand.goal = g;
}
const partFrame = (it) => it.view[it.M.of[0]].q;
/** Where part n of a thing is drawn. */
function partAt(it, n) { const M = it.M, b = M.of[n], v = it.view[b]; return { p: add3(v.p, rot(v.q, sub3(M.pos[n], M.org[b]))), q: qMul(v.q, M.rot[n]) }; }
function takeBack() {
  while (undo.length) {
    const u = undo.pop(), it = things.get(u.i); if (u.a === 'void' || !it) continue; idleT = 0;
    if (u.a === 'new') { send({ a: 'home', i: u.i }); return; }
    if (u.a === 'add') { if (!it.d[u.n]) continue; send({ a: 'cut', i: u.i, n: u.n, k: it.d[u.n][0] }); return; }
    if (u.a === 'cut') { if (hand && hand.k === u.k) { empty(); G.sys.carry.letGo('invent'); } if (free(u.k) < 1 || !cleanRow(u.row, it.d)) continue; wait('add', [u.k]); send({ a: 'add', i: u.i, r: u.row }); return; }
  }
  toast('Nothing left to undo.');
}

// ---------------------------------------------------------------- a whole invention at once
/** A place in front of the hero for a design: [pose row] standing on the ground or the water. */
function placeFor(d) {
  const P = G.player, yaw = P.yaw; let r = 1; for (const q of d) r = Math.max(r, Math.hypot(q[2], q[4]) / 100 + sizeOf(q[0]));
  for (const extra of [1.2, 2.4, 3.6]) for (const a of [0, 0.5, -0.5, 1, -1, 2, -2, 3]) {
    const dist = r + extra, x = P.pos.x + Math.sin(yaw + a) * dist, z = P.pos.z + Math.cos(yaw + a) * dist; if (!inWorld(x, z, 6)) continue;
    env.walls(x, z, Math.min(1.2, r), Object.assign(_w, { hit: false })); if (_w.hit || (quick('solidsNear', x, z, r) || []).some((q) => q.p[1] + q.box[1] > P.pos.y + 0.3 && Math.hypot(q.p[0] - x, q.p[2] - z) < r + 2)) continue; if ([...things.values()].some((it) => Math.hypot(it.view[0].p[0] - x, it.view[0].p[2] - z) < it.size + r - 0.6)) continue;
    let g = -1e9; for (let i = 0; i < 9; i++) { const px = x + (i % 3 - 1) * r * 0.6, pz = z + (Math.floor(i / 3) - 1) * r * 0.6, w = env.water(px, pz); g = Math.max(g, standAt(px, pz, P.pos.y + 0.5), w > -1e6 ? w - 0.3 : -1e9); } if (g > P.pos.y + 3 || g < P.pos.y - 6) continue;
    return row([x, g + lowest(d) + 0.04, z], qAxis(0, 1, 0, yaw));
  }
  return null;
}
const _w = { x: 0, z: 0, hit: false };
function buildAll(d) {
  const need = bag.missing(d, free); if (!need.can) { toast('Not enough materials yet.', 'warn'); return false; } const at = placeFor(d); if (!at) { toast('There is no room for it here.', 'warn'); return false; }
  for (const [k, n] of need.list) for (let i = 0; i < n; i++) if (!bag.make(k)) return false; wait('new', d.map((r) => r[0])); send({ a: 'new', d, at }); building = true; idleT = 0; return true;
}
const short = (d) => { const n = bag.missing(d, free); return n.list.length ? 'Needs ' + panel.priceOf(n.cost) : ''; };
// Only rewind parts we own and simulate. Do not drag other riders or hooked bodies.
function eligible(it) {
  if (!isMine(it) || it.o!==mySlot() || it.h || it.M.hooks.some(h=>h.held)) return false;
  for (const slot of it.seats.values()) if (slot!==mySlot()) return false;
  for (const other of things.values()) if (other.M.hooks.some(h=>it.M.all.includes(h.held))) return false;
  return true;
}
export function rewind() {
  if (!playing || G.mode!=='play' || hand || G.player.state==='dead') return false;
  const p=G.player.pos;
  let distance=30, choice=null;
  for (const it of things.values()) {
    if ((riding && riding.it!==it) || !eligible(it) || !it.trail || it.trail.n<3) continue;
    const [x,y,z]=it.view[0].p, d=Math.hypot(p.x-x,p.y-y,p.z-z);
    if (d<distance) { choice=it; distance=d; }
  }
  if (choice && replay.begin(choice)) {
    ringT=-1;
    toast('Rewinding '+bag.nameOf(choice.d)+'…');
    return true;
  }
  toast('Move your own invention first. Stay within 30 m, without passengers or tow lines.');
  return false;
}
const api = {
  rewind,
  renderer: () => G.three.renderer, free, take: takePart, make(k) { if (bag.make(k)) sound('peg', G.player.pos.x, G.player.pos.z, 0.5); }, canMake: (k) => bag.canMake(k), undo: takeBack, canUndo: () => undo.some((u) => u.a !== 'void'),
  finish() { building = false; if (hand) { empty(); G.sys.carry.letGo('invent'); } },
  mine: () => [...things.values()].filter((it) => it.o === mySlot()).map((it) => ({ i: it.i, on: it.on, name: bag.nameOf(it.d), note: it.d.length === 1 ? 'Loose part' : it.d.length + ' parts, ' + Math.round(Math.hypot(it.view[0].p[0] - G.player.pos.x, it.view[0].p[2] - G.player.pos.z)) + ' m away', canSave: it.d.length > 1 && !bag.kept(it.d) })),
  saved: () => { const b = bag.get(); return [...b.favs.map((d) => ({ d })), ...b.away.map((d) => ({ d, away: true }))].map((s) => ({ ...s, name: bag.nameOf(s.d) + ', ' + s.d.length + ' parts', short: short(s.d), can: bag.missing(s.d, free).can })); },
  plans: () => PLANS.map((p) => { const d = p.d(); return { d, name: p.name, use: p.use, short: short(d), can: bag.missing(d, free).can }; }),
  build: (s) => buildAll(s.d), forget: (s) => { bag.forget(s.d); emit('save:request'); },
  save(i) { const it = things.get(i); if (!it) return; const why = bag.keep(it.d); toast(why === 'full' ? 'Your book of inventions is full. Forget one first.' : 'Saved. You can build it again anywhere.', why === 'full' ? 'warn' : 'info'); emit('save:request'); },
  home: (i) => send({ a: 'home', i }), share: (i, v) => send({ a: 'open', i, on: v ? 1 : 0 }), bring(i) { const it = things.get(i), at = it && placeFor(it.d); if (at) send({ a: 'call', i, at }); else toast('There is no room for it here.', 'warn'); },
};

// ---------------------------------------------------------------- sitting and driving
const friend = (slot) => { const n = net(); return n && n.heroes ? n.heroes.get(slot) : null; };
function seatSpot(it, n) { const a = partAt(it, n), p = add3(a.p, rot(a.q, [0, PARTS[it.d[n][0]].seat, 0])), f = rot(a.q, [0, 0, 1]); return { x: p[0], y: p[1] - SEAT_H, z: p[2], yaw: Math.atan2(f[0], f[2]) }; }
/** The camera steps back for a large invention, and returns afterwards. Whoever zooms keeps their own distance. */
let view = null;
function stepBack(dt) {
  const cam = G.cam; if (!cam || !(cam.dist > 0)) return;
  if (riding && !view) view = { was: cam.dist, set: cam.dist };
  if (!view) return;
  if (Math.abs(cam.dist - view.set) > 0.05) { if (!riding) view = null; else view.set = view.was = cam.dist, view.own = true; return; }
  const to = riding && !view.own ? Math.min(10.5, Math.max(view.was, 4.4 + riding.it.size * 1.5)) : view.was;
  cam.dist = view.set = to + (cam.dist - to) * Math.exp(-2.2 * dt); if (!riding && Math.abs(cam.dist - to) < 0.03) { cam.dist = to; view = null; }
}
/** Already on something that is not an invention: a skiff (sea/), a bench at home, a Cat Horse. */
const seatedElsewhere = () => { const P = G.player; return !!((P.deck && P.deck !== seat) || P.seat || P.ride); };
function sitDown(it, n) { riding = { it, n, drive: !!PARTS[it.d[n][0]].helm }; building = false; stand = null; seat = { ...seatSpot(it, n) }; G.player.deck = seat; sound('bell', seat.x, seat.z, riding.drive ? 0.4 : 0.15); if (!bought) { bought = true; } }
function unseat() {
  if (!riding) return; const s = seat, P = G.player; if (riding.it.M) { const c = riding.it.M.ctl; c.on = c.hop = c.swing = false; c.go = c.turn = c.up = 0; } riding = null; seat = null; down.up = down.low = down.table = false;
  if (P.deck !== s || !s) return; P.deck = null; const x = s.x + Math.cos(s.yaw) * 1.35, z = s.z - Math.sin(s.yaw) * 1.35, w = G.sys.world, o = w && w.resolveCircle ? (w.resolveCircle(x, z, 0.4, _r), _r) : { x, z };
  P.pos.x = o.x; P.pos.z = o.z; P.pos.y = Math.max(s.y + 0.15, heightAt(o.x, o.z)); P.fallStart = P.pos.y;
}
function drive(dt) {
  const i = G.intent, M = riding.it.M, c = M.ctl, menu = G.mode !== 'play' || G.uiHold || !!riding.it.replaying;
  if (riding.drive) {
    c.on = !riding.it.replaying; c.go = menu ? 0 : clampv(i.moveZ, -1, 1); c.turn = menu ? 0 : clampv(i.moveX, -1, 1); c.up = menu ? 0 : i.jumpHeld || down.up ? 1 : i.sprint || down.low ? -1 : 0; c.swing = !menu && (i.attackHeld || down.table); if (i.jump && !menu) { c.hop = true; if (riding.it.d.some((r) => r[0] === PART.pad.n)) sound('hop', seat.x, seat.z, 0.4); }
    if (i.skill && !menu && !riding.it.replaying) bell();
    if (Math.abs(i.lookX) > 0.002) lookT = 1.4; else if ((lookT -= dt) < 0 && M.speed > 2 && c.go > 0) { const d = ((M.yaw - G.cam.yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; G.cam.yaw += d * (1 - Math.exp(-1.7 * dt)); }
  }
  const away = i.drop && !menu; i.moveX = i.moveZ = 0; i.jump = i.jumpHeld = i.dash = i.sprint = i.attack = i.attackHeld = i.attackReleased = i.skill = i.ult = i.drop = false; i.attackHeldT = 0; if (away) send({ a: 'up' });
}
function bell() {
  if (riding?.it.replaying) return;
  const it = riding && riding.it; if (!it || !it.M.hooks.length) { if (seat) sound('bell', seat.x, seat.z, 0.4); return; }
  for (const h of it.M.hooks) for (const o of things.values()) if (o !== it && !isMine(o) && !o.seats.size) { const x = h.body.x, p = o.view[0].p; if (Math.hypot(p[0] - x[0], p[1] - x[1], p[2] - x[2]) < o.size + 1) send({ a: 'take', i: o.i }); }
  ringT = net() ? 0.3 : 0.01;
}

// ---------------------------------------------------------------- the hero on, beside and against an invention
/** Top of what is under (x, z), not above y + 25 cm. */
let topIt = null, topB = 0;
function topAt(x, z, y) {
  let best = -1e9; topIt = null;
  for (const it of things.values()) {
    const r = it.view[0].p; if (Math.abs(r[0] - x) > it.size || Math.abs(r[2] - z) > it.size) continue; if (riding && riding.it === it) continue;
    for (let n = 0; n < it.d.length; n++) { const s = PARTS[it.d[n][0]]; if (s.ball) continue; const a = partAt(it, n), h = s.box || [s.cyl[0] * 0.9, s.cyl[1], s.cyl[0] * 0.9], iq = qInv(a.q), l = rot(iq, [x - a.p[0], -a.p[1], z - a.p[2]]), u = rot(iq, [0, 1, 0]); let lo = -1e9, hi = 1e9, ok = true; for (let k = 0; k < 3 && ok; k++) { if (Math.abs(u[k]) < 1e-5) ok = Math.abs(l[k]) <= h[k]; else { const p = (-h[k] - l[k]) / u[k], q = (h[k] - l[k]) / u[k]; lo = Math.max(lo, Math.min(p, q)); hi = Math.min(hi, Math.max(p, q)); ok = lo <= hi; } } if (ok && hi <= y + 0.25 && hi > best) { best = hi; topIt = it; topB = it.M.of[n]; } }
  }
  return best;
}
function onDeck() {      // after the hero has moved: is something of ours underfoot?
  const P = G.player; stand = null; if (riding || P.state === 'swim' || P.state === 'glide' || P.state === 'climb') return; const h = topAt(P.pos.x, P.pos.z, P.pos.y); if (!topIt || Math.abs(h - P.pos.y) > 0.12) return;
  const v = topIt.view[topB]; stand = { it: topIt, b: topB, l: rot(qInv(v.q), sub3([P.pos.x, P.pos.y, P.pos.z], v.p)), q: v.q.slice(), from: [P.pos.x, P.pos.y, P.pos.z] };
}
function carried() {     // it has moved: take the hero along
  const v = stand.it.view[stand.b], P = G.player; if (!v) { stand = null; return; } const p = add3(v.p, rot(v.q, stand.l)), d = sub3(p, stand.from); if (Math.hypot(...d) > 2) { stand = null; return; }
  P.pos.x += d[0]; P.pos.y += d[1]; P.pos.z += d[2]; const a = rot(stand.q, [0, 0, 1]), b = rot(v.q, [0, 0, 1]); P.yaw += Math.atan2(b[0], b[2]) - Math.atan2(a[0], a[2]);
}
function shove() {       // sides are walls, and a hero can push a cart
  const P = G.player, p = P.pos; if (riding || P.deck) return;
  for (const it of things.values()) {
    const r = it.view[0].p; if (Math.hypot(r[0] - p.x, r[2] - p.z) > it.size + 0.6 || (hand && loose(it))) continue;
    for (let n = 0; n < it.d.length; n++) {
      const s = PARTS[it.d[n][0]], a = partAt(it, n), h = s.box || (s.cyl ? [s.cyl[0] * 0.92, s.cyl[1], s.cyl[0] * 0.92] : [s.ball * 0.8, s.ball * 0.8, s.ball * 0.8]);
      if (Math.hypot(a.p[0] - p.x, a.p[2] - p.z) > sizeOf(it.d[n][0]) + 0.5) continue; const iq = qInv(a.q);
      for (const y of [0.62, 1.2]) {
        const l = rot(iq, [p.x - a.p[0], p.y + y - a.p[1], p.z - a.p[2]]), q = l.map((v, k) => clampv(v, -h[k], h[k])); let d = rot(a.q, sub3(l, q)), len = Math.hypot(d[0], d[2]); const all = Math.hypot(...d); if (all > 0.33) continue;
        if (all < 1e-3) { d = [p.x - a.p[0], 0, p.z - a.p[2]]; len = Math.hypot(d[0], d[2]) || 1; } else if (len < 0.05) continue; const k = Math.min(0.12, 0.33 - all), dx = d[0] / len, dz = d[2] / len; p.x += dx * k; p.z += dz * k;
        if (!it.h && P.vel.x * dx + P.vel.z * dz < -0.4) { if (isMine(it)) { const b = it.M.bodies[it.M.of[n]]; it.M.wake(); b.push([-dx * 260, 0, -dz * 260], [p.x, p.y + y, p.z]); } else if (!it.seats.size && (it.o === mySlot() || it.on) && t > (it.askT || 0)) { it.askT = t + 1; send({ a: 'take', i: it.i }); } }
      }
    }
  }
}

// ---------------------------------------------------------------- the frame
/** Where everything is drawn now: between two steps for what runs here, a moment ago for what others move. */
function look(it, k) {
  it.M.all.forEach((b, i) => {
    const v = it.view[i], o = it.old && it.old[i], x = o && k < 1 ? o.x.map((n, j) => n + (b.x[j] - n) * k) : b.x; let q = b.q;
    if (o && k < 1) { const s = o.q[0] * q[0] + o.q[1] * q[1] + o.q[2] * q[2] + o.q[3] * q[3] < 0 ? -1 : 1; q = qNorm(o.q.map((n, j) => n * (1 - k) + q[j] * s * k)); } const f = rot(q, b.off); v.p = [x[0] + f[0], x[1] + f[1], x[2] + f[2]]; v.q = q.slice ? q.slice() : q;
  });
}
function play(it) {
  const B = it.buf; if (!B.length) return; const at = performance.now() - LATE; while (B.length > 2 && B[1].t <= at) B.shift(); const a = B[0], b = B[1] || a, k = b === a ? 1 : clampv((at - a.t) / Math.max(1, b.t - a.t), 0, 1);
  const l = a.b.map((r, i) => { const s = b.b[i], sg = r[3] * s[3] + r[4] * s[4] + r[5] * s[5] + r[6] * s[6] < 0 ? -1 : 1; return r.map((v, j) => (j < 3 ? v + (s[j] - v) * k : v * (1 - k) + s[j] * sg * k)); });
  if (b !== a) { const s = 10 / Math.max(20, b.t - a.t); it.vel = a.b.map((r, i) => [[(b.b[i][0] - r[0]) * s, (b.b[i][1] - r[1]) * s, (b.b[i][2] - r[2]) * s], [0, 0, 0]]); } it.M.setPoses(l); if (b === a) it.vel = null;
}
const placed = new Map(); let placedRev = -1, placedT = 0;
/** Keeps the solver's copies of the quick-built pieces near my machines. A machine that loses or gains one beside it wakes up. */
function pieces(dt, mine) {
  const R = G.sys.raise; if (!R || !R.solidsNear || !W) return; const news = R.rev !== placedRev; if ((placedT -= dt) > 0 && !news) return; placedT = 0.2; placedRev = R.rev;
  const want = new Map(), moved = []; for (const it of mine) { const p = it.M.root.p; for (const q of R.solidsNear(p[0], p[2], it.size + 3)) want.set(q.id + ':' + q.p + ':' + q.q, q); }
  for (const [k, b] of placed) if (!want.has(k)) { W.remove(b); placed.delete(k); moved.push(b); }
  for (const [k, q] of want) if (!placed.has(k)) { const b = new Body([{ box: q.box, p: [0, 0, 0], mass: 1, grip: 0.9, rungs: 2.2 }], { fixed: true }); b.place(q.p, q.q); W.add(b); placed.set(k, b); moved.push(b); }
  if (news && moved.length) for (const it of mine) if (it.M.asleep && moved.some((b) => { const p = it.M.root.p; return Math.hypot(b.x[0] - p[0], b.x[1] - p[1], b.x[2] - p[2]) < b.reach + it.size + 0.5; })) { if (it.h) lift(it); else it.M.wake(); }
}
export function input(dt) {
  if (!playing) return; t += dt; const n = net(), P = G.player; if (!!n !== wasLive) changeWorld(!!n);
  me.x = P.pos.x; me.y = P.pos.y; me.z = P.pos.z; me.dead = P.state === 'dead'; mySlotWas = mySlot();
  if (riding) { if (P.deck !== seat || P.state === 'dead') { const s = riding; send({ a: 'up' }); if (riding === s) unseat(); } else drive(dt); }
  stepBack(dt);
  if (ringT > 0 && (ringT -= dt) <= 0 && riding) { const M = riding.it.M; const had = M.hooks.some((h) => h.held); M.ring(); const p = M.hooks[0].body.x; sound(had ? 'turn' : 'bell', p[0], p[2], 0.6); }
  const all_ = [...things.values()].filter(isMine), run = all_.filter((it) => !it.h && !it.replaying); let busy = false; pieces(dt, all_);
  // the ground can be shaped under something that sleeps
  if ((groundT -= dt) < 0) { groundT = 0.7; for (const it of all_) { if (!it.M.asleep) { it.gy = undefined; continue; } const p = it.view[0].p, g = heightAt(p[0], p[2]); if (it.gy !== undefined && Math.abs(g - it.gy) > 0.03) { if (it.h) lift(it); else it.M.wake(); } it.gy = g; } }
  for (const it of things.values()) { if (!isMine(it)) play(it); else if (!it.h && (!it.M.asleep || it.M.ctl.on)) busy = true; }
  for (const it of all_) if (it.h && it.M.all.some((b) => !b.sleep || b.wake)) { it.M.rest(); for (const b of it.M.all) b.wake = false; }      // nothing knocks it off its stand
  for (const it of run) { const p = it.M.mid; it.lamp = lampNear(p[0], p[2]); }
  W.run(dt, (h) => { for (const it of run) { it.M.all.forEach((b, i) => { const o = it.old[i] || (it.old[i] = { x: [0, 0, 0], q: [0, 0, 0, 1] }); for (let k = 0; k < 3; k++) o.x[k] = b.x[k]; for (let k = 0; k < 4; k++) o.q[k] = b.q[k]; }); if (stand && stand.it === it) { const b = it.M.bodies[stand.b]; if (!b.sleep) b.push([0, -HERO * GRAV, 0], [P.pos.x, P.pos.y, P.pos.z]); } it.M.drive(h, { ground: heightAt, lamp: it.lamp }); } if (busy) knocks(); });
  for (const it of all_) {
    if (it.replaying) {
      if (!eligible(it) || P.state==='dead') replay.cancel(it);
      else replay.reverse(it,dt);
    } else if (it.o===mySlot() && !it.h) replay.remember(it,t);
  }
  for (const it of things.values()) look(it, isMine(it) ? W.acc / STEP : 1);
  if (riding) { Object.assign(seat, seatSpot(riding.it, riding.n)); const w = env.water(seat.x, seat.z); if (w > -1e6 && seat.y < w - 1) send({ a: 'up' }); } else if (stand) carried();
  for (const it of things.values()) for (const [, p] of it.seats) { const f = friend(p); if (f) f.deck = SEAT_H; }
}
function knocks() { if (t < thudT) return; for (const h of W.hits) if (h.v > 2.6) { thudT = t + 0.12; sound('thud', h.x, h.z, Math.min(0.7, h.v * 0.09)); if (h.v > 5) puff('dust', [h.x, h.y, h.z], '#d8c6a4'); break; } }

export function update(dt) {
  if (!playing) return; const P = G.player, night = (G.env && G.env.night) || 0, now = performance.now(); if (!net()) judge.tick(now); if (waiting.length) waiting = waiting.filter((w) => w.t > t);
  if (!riding) { shove(); onDeck(); }
  for (const it of things.values()) {
    const p = it.view[0].p, d = Math.hypot(p[0] - P.pos.x, p[2] - P.pos.z), mine = isMine(it), M = it.M, c = M.ctl, live = mine && c.on && !M.dry && M.oil > 0, s = mine ? { go: live ? c.go : 0, up: live ? c.up : 0, heat: M.heat } : { go: it.c[0], up: it.c[2], heat: it.c[2] > 0 || (it.n.lanterns && p[1] - Math.max(0, heightAt(p[0], p[2])) > 1.5) ? 0.9 : 0.1 };
    it.fig.root.visible = d < FAR; if (d < FAR) it.fig.draw(dt, it.view, { ...s, night, far: d > 70 }); if (d < 32 && (s.go || s.up)) running(it, dt, { x: p[0], z: p[2], ...s, ...it.n });
    if (mine) { if (M.dry && !it.wasDry && riding && riding.it === it) { sound('dry', p[0], p[2], 0.5); toast('The dwamp oil has run out. It fills again by itself, faster by a Waydwamp.'); } it.wasDry = M.dry; const rest = M.asleep && !it.replaying; it.sendT -= dt; if ((!rest && it.sendT <= 0) || (rest && !it.asleep)) { it.sendT = net() ? SEND : 0.25; const l = M.poses(); if (l.every((r) => r.every(Number.isFinite))) send({ a: 'at', i: it.i, v: it.v, b: l, o: M.store ? Math.round(M.oil / M.store * 100) : 100, c: [Math.sign(Math.round(s.go * 4)), Math.sign(Math.round(c.turn * 4)), s.up, c.swing ? 1 : 0] }); } it.asleep = rest; }
    for (const [n, slot] of it.seats) { if (slot === mySlot()) continue; const f = friend(slot); if (!f || !f.shown) continue; const q = seatSpot(it, n); f.shown.root.position.set(q.x, q.y, q.z); f.shown.root.rotation.y = q.yaw; }
  }
  if (hand) {
    if ((findT -= dt) <= 0) { findT = 0.07; find(); } const g = hand.goal;
    if (g && things.has(g.it.i)) { const M = g.it.M, a = bodyFrame(g.it, M.of[g.n]), r = posOf(g.row), v = g.it.view[M.of[g.n]]; chalk.show(hand.k, add3(v.p, rot(v.q, sub3(r, a))), qMul(v.q, rotOf(g.row)), g.ok, t); chalk.holes(hand.list.slice(0, 40).filter((h) => h !== g).map((h) => ({ p: h.p, n: h.nn }))); } else chalk.hide();
  }
  if (hand && hand.goal && G.mode === 'play') { const c = G.interactables.find((q) => q.id === 'carry'); if (c && c.prompt === 'Set down') c.prompt = hand.goal.ok ? 'Peg on' : 'Does not fit'; }   // say what F does now
  if (building) { idleT += dt; if (idleT > 90 && !hand && !panel.isOpen()) building = false; }
  if ((lastHint -= dt) <= 0) { lastHint = 0.1; refreshPosts(); words(); topRow(0.1); }
}
const bodyFrame = (it, b) => it.M.org[b];

// ---------------------------------------------------------------- posts to press F at, and the lines on the screen
function refreshPosts() {
  let n = 0; const P = G.player.pos, s = mySlot(), play_ = G.mode === 'play';
  const post = () => { let p = posts[n++]; if (!p) posts.push(p = { id: 'invent' + n, kind: 'invent', x: 0, y: 0, z: 0, radius: 0.6, prompt: '', label: '', enabled: false, auto: false, obj: null, ref: null, _m: null, use: null }); if (!G.interactables.includes(p)) G.interactables.push(p); p.enabled = play_; return p; };
  if (riding) { const p = post(); p.x = P.x; p.y = P.y; p.z = P.z; p.prompt = 'Get up'; p.label = bag.nameOf(riding.it.d); p.use = () => { send({ a: 'up' }); return true; }; }
  else if (!hand && !seatedElsewhere() && !(G.sys.carry && G.sys.carry.state())) for (const it of things.values()) {
    const r = it.view[0].p; if (Math.hypot(r[0] - P.x, r[2] - P.z) > it.size + 4 || (it.o !== s && !it.on)) continue;
    if (it.h) continue;                                       // on the stand F takes parts off; let go first
    for (let i = 0; i < it.d.length; i++) { const k = PARTS[it.d[i][0]]; if (!k.seat || it.seats.has(i) || (it.d.length === 1 && (building || k.helm))) continue; if (k.helm && [...it.seats.keys()].some((q) => PARTS[it.d[q][0]].helm)) continue; const a = partAt(it, i).p, p = post(); p.x = a[0]; p.y = clampv(P.y, a[1] - 3, a[1] + 1); p.z = a[2]; p.prompt = k.helm ? 'Drive' : 'Sit'; p.label = it.d.length === 1 ? k.name : bag.nameOf(it.d); const id = it.i; p.use = () => { if (seatedElsewhere()) return false; send({ a: 'sit', i: id, n: i }); return true; }; }
  }
  for (; n < posts.length; n++) posts[n].enabled = false;
}
const hold = (k) => (v) => { down[k] = v; }, tap = (f) => (v) => { if (v) f(); };
function words() {
  const M = riding && riding.it.M, page = panel.isOpen() || G.mode !== 'play'; panel.fuel(riding && riding.drive && M.store ? M.oil / M.store : -1, !!M && M.dry);
  if (page) { panel.hint(null); panel.thumbs('', []); return; }
  if (hand) { const g = hand.goal; panel.hint(PARTS[hand.k].name + (g ? '' : ': bring it close to another part'), [...(g ? [['F', 'Peg it on'],  ['E', 'Turn'], ['Q', 'Other side'], ['Shift', 'Next hole']] : [['F', 'Set down'], ['E','Turn']]), ['X', 'Drop']]); panel.thumbs('hand' + !!g, [[g ? 'Peg on' : 'Set down', tap(() => { if (!peg()) G.sys.carry.setDown(); })], ['Turn', tap(() => twist(1))], ...(g ? [['Side', tap(other)], ['Next', tap(next)]] : []), ['Drop', tap(() => G.sys.carry.setDown())]]); return; }
  if (riding) {
    if (!riding.drive) { panel.hint(null); panel.thumbs('ride', [['Get up', tap(() => send({ a: 'up' }))]]); return; } const n = riding.it.n, lift = n.lanterns || n.winches, table = riding.it.d.some((r) => r[0] === PART.turner.n), pads = riding.it.d.some((r) => r[0] === PART.pad.n);
    if (t - (riding.t0 || (riding.t0 = t)) < 9) panel.hint(bag.nameOf(riding.it.d), [['W S', 'Go'], ['A D', 'Steer'], ...(lift ? [['Space', 'Up'], ['Shift', 'Down']] : pads ? [['Space', 'Hop']] : []), ...(table ? [['Mouse', 'Hold to turn the table']] : []), ['E', n.winches ? 'Bell: hold on, let go' : 'Bell'], ['Backspace', 'Rewind'], ['F', 'Get up']]); else panel.hint(null);
    panel.thumbs('drive' + lift + table, [...(lift ? [['Up', hold('up')], ['Down', hold('low')]] : []), ...(table ? [['Table', hold('table')]] : []), ['Rewind', tap(rewind)], ['Bell', tap(bell)], ['Get up', tap(() => send({ a: 'up' }))]]); return;
  }
  const at = atHand();
  if (at && at.h) { panel.hint('On the stand', [['X', 'Let go', flip], ['F', 'Take a part off'], ['8', 'More parts', openShop], ['Z', 'Undo', takeBack]]); panel.thumbs('stand', [['Let go', tap(flip)], ['Parts', tap(openShop)], ['Undo', tap(takeBack)]]); return; }
  if (at) { panel.hint(bag.nameOf(at.d), [['X', 'Back on the stand', flip], ['8', 'Parts', openShop], ['Z', 'Undo', takeBack]]); panel.thumbs('off', [['On the stand', tap(flip)], ['Parts', tap(openShop)], ['Finish', tap(api.finish)]]); return; }
  if (building) { panel.hint('Building', [['8', 'Parts', openShop], ['Z', 'Undo', takeBack]]); panel.thumbs('build', [['Parts', tap(panel.open)], ['Undo', tap(takeBack)], ['Finish', tap(api.finish)]]); return; }
  panel.hint(null); panel.thumbs('', []);
}
function key(e) {
  if (!playing || e.defaultPrevented || e.isComposing || e.target?.isContentEditable || e.repeat || e.metaKey || e.ctrlKey || e.altKey || G.mode !== 'play' || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
  if (e.code==='Backspace' && !G.uiHold && !hand && !G.sys.home?.tending && !G.sys.build?.isOpen?.() && (riding || building || [...things.values()].some(it=>it.o===mySlot()))) {
    e.preventDefault(); e.stopImmediatePropagation(); rewind(); return;
  }
  if (e.code === 'Digit8') { if (panel.isOpen()) { e.stopImmediatePropagation(); panel.close(); } else if (!G.uiHold && !(G.sys.home && G.sys.home.tending) && !(G.sys.build && G.sys.build.isOpen && G.sys.build.isOpen())) { e.stopImmediatePropagation(); openShop(); } }
  else if (e.code === 'KeyX' && !['climb','fly','glide'].includes(G.player.state) && takesX()) { e.stopImmediatePropagation(); e.preventDefault(); flip(); }   // before X means anything else (a snare, letting go of a cliff)
  else if (e.code === 'KeyZ' && ((!G.uiHold && building) || panel.isOpen())) { e.stopImmediatePropagation(); e.preventDefault(); takeBack(); }
}
export function openVehicles() { openShop('own'); }
export function openShop(tab) { if (riding) { toast('Get up first.'); return; } if (hand) { empty(); G.sys.carry.letGo('invent'); } building = true; idleT = 0; panel.open(tab === 'own' ? 'own' : 'parts'); }
/** The Invent button in the top row, and one hint, once, beside the loose parts. */
let button = null, nearT = 0;
function topRow(dt) {
  if (!button) button = topButton({ id: 'invent-open', label: 'Invent', title: 'Build an invention (8)', key: '8', icon: '<circle cx="7" cy="17" r="3.200"/><circle cx="17.500" cy="17" r="3.200"/><path d="M3 11.500h18M8 11.500V5h5l3 6.500"/>', click: () => (panel.isOpen() ? panel.close() : openShop()) });
  const free_ = G.mode === 'play' && !G.uiHold && !riding && !(G.sys.home && G.sys.home.tending) && !(G.sys.build && G.sys.build.isOpen && G.sys.build.isOpen()); button.show(free_);
  const P = G.player.pos; if (!free_ || building || hand || hintOpen() || (G.combat && G.combat.inCombat) || Math.hypot(P.x - YARD_AT.x, P.z - YARD_AT.z) > 11) { nearT = 0; return; }
  if ((nearT += dt) > 1.5) { nearT = -1e9; hintOnce({ id: 'invent', title: 'Loose parts', text: 'Bring one part close to another and peg it on where it glows. It stays up on a stand until you let it go. Try the cart here, or build your own.', yes: ['More parts', openShop], at: button.el }); }
}
/** For the time powers (src/worlds/dwamptopia/adventure/hours/): every machine in the world, and the rules' own list when playing alone. Set `rate` on the bodies of
 *  M.all to slow a machine; read and set b.x, b.q, b.v and b.w (then b.turn()) of one that is moved here (it.m is my place). */
export function each(fn) { for (const it of things.values()) fn(it.M, it.i, it); }
export const cards = () => [...judge.list.values()];
/** For the Try things panel: a plan built at once, with whatever parts it needs. */
export function sample(id) { const p = PLANS.find((q) => q.id === id), d = p.d(); for (const it of [...things.values()]) if (it.o === mySlot()) send({ a: 'home', i: it.i }); for (const [k, n] of bag.missing(d, free).list) bag.own(k, n); return buildAll(d); }
/** For checks from the console. */
export const takeForCheck = takePart, apiForCheck = api;
export function debug() { return { live: wasLive, riding: riding && { i: riding.it.i, drive: riding.drive }, building, hand: hand && { k: PARTS[hand.k].id, goal: hand.goal && { ok: hand.goal.ok, n: hand.goal.n, i: hand.goal.i }, holes: hand.list ? hand.list.length : 0 }, bag: bag.get(), things: [...things.values()].map((it) => ({ i: it.i, o: it.o, m: it.m, parts: it.d.length, at: it.view[0].p.map((v) => +v.toFixed(2)), speed: +it.M.speed.toFixed(2), oil: it.M.store ? +(it.M.oil / it.M.store).toFixed(2) : null, asleep: it.M.asleep, seats: [...it.seats] })) }; }

export function init(c) {
  if (built) return; built = true; ctx = c; W = new HourWorld(env); chalk = new Chalk(c.scene); panel.init(api);
  const copy = (m) => hear(JSON.parse(JSON.stringify(m)));      // like the wire: the rules and the game never share a list
  judge = new Referee({ tell: (p, m) => copy(m), cast: copy, near() {} }, { ground: heightAt, yard: true }); judge.players = () => [me];
  (G.player.floors || (G.player.floors = [])).push((x, z, y) => topAt(x, z, y)); window.addEventListener('keydown', key, true); on('net:inv', (m) => { if (!wasLive) changeWorld(true); hear(m); });
  const start = () => { clear(false); playing = true; wasLive = !!net(); bag.start(); building = false; }; on('game:start', start); if (G.mode === 'play') start();
  on('mode:changed', ({ mode }) => { if (mode === 'title' || mode === 'boot') { panel.close(); unseat(); noteHere(); clear(false); judge.list.clear(); playing = false; panel.hint(null); panel.fuel(-1); panel.thumbs('', []); } });
  const wire = () => { if (!G.sys.carry || !G.sys.carry.addKind) return setTimeout(wire, 500); G.sys.carry.addKind(KIND); return 0; }; wire(); workbench(c, openShop);
}
