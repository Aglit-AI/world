// hours/index.js — the time powers in the game (HOURS.md): choosing, aiming, the preview, the lesson, the yards, and showing what
// everybody does. It asks the referee: the server's in a shared world, one of its own when alone. Both say the same words back.
//   init(ctx) once · input(dt) after input.update, before the hero moves · update(dt) after the hero moved
import { G, on, emit, grant, clamp, inWorld, activeHeroId } from '../../../../core.js';
import { atHome } from '../../housing/home/travel.js';
import { NOTE, KEEP, WAX, POWERS, PLAY, breeze, noteAt, noteOver, rateAt, waxNow, hangPath, poseAt, lifeOf, farOf } from './rules.js';
import { YARDS, HALF, SEE, floorY, toWorld, inYard } from './yards.js';
import { Yard, Memory, fromOutline } from './clock.js';
import { Body, rot, qInv, qMul } from '../../equipment/invent/physics.js';
import { Referee, uncm } from './referee.js';
import { Staff, Row, Paper, YardView, Pendulum, groundAt, init as lookInit } from './look.js';
import * as sound from './sound.js';
import * as hud from './hud.js';

const LATE = 180, LESSON = 'aglitica.hours.lesson', CONSENT = 'aglitica.hours.mine';
let ctx = null, judge = null, playing = false, wasLive = false, clock = 1000, tool = -1, held = null, turn = 0, dist = 4.5, aim = null, asked = 0, wax = { wax: WAX.max, at: 0 }, rest = 0, lesson = 0, consent = false, pushT = 0, ride = null, t = 0;
const notes = [], doubles = new Map(), yards = new Map(), yes = new Set(), pends = [], posts = [];
let ghost = null, ghostEnd = null, row = null, paperGhost = null, paperEnd = null;
const me = { slot: 0, x: 0, y: 0, z: 0, here: true, dead: false, away: false };
const net = () => { const n = G.sys.net; return n && n.live && !atHome() ? n : null; };
const you = () => { const n = net(); return n ? n.you : 0; };
/** The clock of the world in ms: the room's, or our own when alone. */
const ms = () => { const n = net(); return n ? n.link.now() : clock; };
const send = (o) => { const n = net(); if (n) n.hr(o); else if (judge) judge.hear(me, { t: 'hr', ...o }, clock); };
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* storage closed */ } return null; };
const keyb = () => !document.documentElement.classList.contains('tc-on');

// ---------------------------------------------------------------- what the referee says
const HEAR = {
  all(m) { clear(); for (const n of m.n || []) HEAR.note(n, true); for (const e of m.e || []) HEAR.dbl(e, true); yes.clear(); for (const p of m.c || []) yes.add(p); if (consent) send({ a: 'mine', on: 1 }); },
  note(m, quiet) { const n = { p: m.p, x: m.x, z: m.z, at: m.at, staff: new Staff() }; notes.push(n); if (!quiet) { sound.long(n.x, n.z); if (m.p === you()) { step('note'); emit('hours:used', { id: 'note' }); } } },
  wax(m) { wax = { wax: m.w, at: ms() }; rest = ms() + m.rest; asked = 0; },
  kept(m) { asked = 0; held = { path: uncm(m.path), s: m.s, until: ms() + KEEP.hold, name: aim && aim.name || 'it' }; turn = 0; dist = 4.5; paperGhost = new Paper(m.s, true); paperEnd = new Paper(m.s, true); step('keep'); },
  fold(m) { sound.fold(m.x / 100, m.z / 100); puff('dust', m.x / 100, m.y / 100, m.z / 100, '#fff6df'); },
  dbl(m, quiet) {
    const path = uncm(m.path), body = new Body(fromOutline(m.s), { fixed: true }), d = { id: m.e, p: m.p, path, fig: new Paper(m.s), body, row: new Row(), t: (m.u || 0) / 1000 + Math.max(0, ms() - m.at) / 1000, life: lifeOf(path) };
    doubles.set(m.e, d); if (m.p === you()) { asked = 0; letGo(); step('hang'); emit('hours:used', { id: 'keep' }); } if (!quiet) sound.unfold(path[0][0], path[0][2]);
  },
  end(m) { const d = doubles.get(m.e); if (d && !d.gone) { d.gone = 0.001; sound.away(d.body.x[0], d.body.x[2]); d.row.hide(); } },
  y(m) { const v = view(m.y); if (v) v.hear(m); },
  bell(m) { const v = yards.get(m.y), b = YARDS[m.y].bells[m.n], [x, z] = toWorld(YARDS[m.y], b.p[0], b.p[2]); sound.bell(x, z, m.y + m.n); if (v) v.fig.ring(m.n); },
  rung(m) { const Y = YARDS[m.y]; sound.won(Y.x, Y.z); for (const b of Y.bells) { const [x, z] = toWorld(Y, b.p[0], b.p[2]); puff('pillar', x, floorY(Y) + b.p[1] - 1, z, '#8fe0d8'); } },
  pay(m) {
    const Y = YARDS[m.y], f = 'hours_' + (Y ? Y.id : ''); if (!Y) return;
    if (G.quests.flags[f]) { hud.say(Y.name, 'The bell knows you already.', 4); return; }
    G.quests.flags[f] = true; for (const [ref, n] of Y.pay) grant(ref, n, 'hours'); const n = YARDS.filter((y) => G.quests.flags['hours_' + y.id]).length;
    hud.say(Y.name, n === YARDS.length ? 'The last sleeping bell is awake. The ringers would be proud.' : 'The bell is awake. ' + n + ' of ' + YARDS.length + ' yards ring again.', 7); emit('save:request', {});
  },
  mine(m) { if (m.on) yes.add(m.p); else yes.delete(m.p); },
  no(m) {
    asked = 0; const W = { far: 'Too far away.', rest: '', wax: '', one: 'One at a time. Yours has not ended yet.', many: 'Too many paper doubles here already.', still: 'It has stood still. There is no moment in it to keep.', gone: 'It is not there any more.', ask: 'Its owner has not said that others may, or somebody sits in it.', none: 'You hold no moment.', place: 'It cannot go there.', now: 'Not right now.', late: 'The kept moment has faded.' };
    if (m.why === 'late' || m.why === 'none') letGo(); sound.no(); hud.shake(); if (W[m.why]) emit('toast', { text: W[m.why], kind: 'warn' });
  },
};
function hear(m) { try { if (Object.hasOwn(HEAR, m.a)) HEAR[m.a](m); } catch (err) { console.warn('[hours] a message was left out:', err); } }
const puff = (type, x, y, z, color) => { const f = G.sys.fx; if (f && f.spawn) f.spawn(type, { x, y, z, color, count: 8, scale: 1, radius: 0.8, dur: 1 }); };
function letGo() { held = null; if (paperGhost) paperGhost.free(); if (paperEnd) paperEnd.free(); paperGhost = paperEnd = null; }
function clear() { for (const n of notes) n.staff.free(); notes.length = 0; for (const d of doubles.values()) { d.fig.free(); d.row.free(); } doubles.clear(); for (const v of yards.values()) v.buf.length = 0; letGo(); ride = null; wax = { wax: WAX.max, at: ms() }; rest = 0; asked = 0; }

// ---------------------------------------------------------------- the yards, a moment late
class Seen {
  constructor(i) { this.i = i; this.Y = YARDS[i]; this.yard = new Yard(this.Y); this.fig = new YardView(this.Y, this.yard); this.buf = []; this.mem = this.yard.things.map(() => new Memory()); this.last = this.yard.things.map((o) => [...o.body.x, ...o.body.q]); this.press = false; this.up = 0; this.memT = 0; this.stone = this.yard.world.bodies.filter((b) => b.fixed && !this.yard.things.some((o) => o.body === b)); for (const b of this.stone) b.turn(); }
  hear(m) { const now = this.last.map((r) => r.slice()); for (const r of m.r) if (now[r[0]]) now[r[0]] = [r[1] / 100, r[2] / 100, r[3] / 100, r[4] / 1000, r[5] / 1000, r[6] / 1000, r[7] / 1000]; const z = this.buf.at(-1); if (z && m.at - z.at > 160) this.buf.push({ at: m.at - 100, l: this.last }); this.buf.push({ at: m.at, l: now }); this.press = m.u > this.up || (m.u > 0 && m.u === this.up); this.up = m.u; this.last = now; if (this.buf.length > 20) this.buf.shift(); }
  update(dt, at) {
    const B = this.buf; while (B.length > 2 && B[1].at <= at) B.shift();
    const a = B[0], b = B[1] || a;
    if (a) { const k = b === a ? 1 : clamp((at - a.at) / Math.max(1, b.at - a.at), 0, 1);
      this.yard.things.forEach((o, i) => {
        const p = a.l[i], q = b.l[i], jump = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) > 3, c = jump ? 1 : k, s = p[3] * q[3] + p[4] * q[4] + p[5] * q[5] + p[6] * q[6] < 0 ? -1 : 1, r = o.body;
        const was = r.x; r.x = [0, 1, 2].map((n) => p[n] + (q[n] - p[n]) * c); const w = [3, 4, 5, 6].map((n) => p[n] + (q[n] * s - p[n]) * c), l = Math.hypot(...w) || 1; r.q = w.map((v) => v / l); r.turn(); if (Math.hypot(r.x[0] - was[0], r.x[1] - was[1], r.x[2] - was[2]) > 3) { this.mem[i].cut(); o.cut = true; } this.fig.set(i, r.x, r.q);
      }); }
    for (this.memT = Math.min(1, this.memT + dt); this.memT >= 1 / KEEP.hz;) { this.memT -= 1 / KEEP.hz; this.yard.things.forEach((o, i) => this.mem[i].note(o.body.x, o.body.q)); }
    if (this.Y.id === 'wheel') { const [x, z] = [this.yard.things[0].body.x, null], c = Math.cos(this.Y.yaw), s = Math.sin(this.Y.yaw), dx = c * (x[0] - this.Y.x) - s * (x[2] - this.Y.z); this.fig.spin = Math.atan2(dx, -(x[1] - this.yard.y0 - 3.4)); void z; }
    this.fig.update(dt, this.press);
  }
  free() { this.fig.free(); }
}
function view(i) { return yards.get(i); }

// ---------------------------------------------------------------- standing on things, leaning on things
/** The highest top of body b above (x, z) that feet at height y can stand on, or -1e9. */
function topOf(b, x, z, y) {
  if (Math.hypot(x - b.x[0], z - b.x[2]) > b.reach) return -1e9; let best = -1e9;
  for (const s of b.shapes) {
    const c = b.point(s.p), q = qInv(qMul(b.q, s.q)), o = rot(q, [x - c[0], 0, z - c[2]]), d = rot(q, [0, 1, 0]); let hi = null;   // the upright through (x, z) in the shape's own frame
    if (s.box) { let lo = -1e9; hi = 1e9; for (let i = 0; i < 3 && hi !== null; i++) { if (Math.abs(d[i]) < 1e-5) { if (Math.abs(o[i]) > s.box[i]) hi = null; continue; } const u = (-s.box[i] - o[i]) / d[i], v = (s.box[i] - o[i]) / d[i]; lo = Math.max(lo, Math.min(u, v)); hi = Math.min(hi, Math.max(u, v)); } if (hi !== null && lo > hi) hi = null; }
    else if (s.cyl) { if (Math.abs(d[1]) > 0.7 && Math.hypot(o[0], o[2]) < s.cyl[0]) hi = (Math.sign(d[1]) * s.cyl[1] - o[1]) / d[1]; }
    else { const r2 = s.ball * s.ball - o[0] * o[0] - o[1] * o[1] - o[2] * o[2]; if (r2 > 0.3 * s.ball * s.ball) hi = Math.sqrt(r2); }
    if (hi !== null && c[1] + hi <= y + 0.5) best = Math.max(best, c[1] + hi);
  }
  return best;
}
function* solids() { for (const v of yards.values()) { for (const b of v.stone) yield b; for (const o of v.yard.things) yield o.body; } for (const d of doubles.values()) if (!d.gone && d.t > 0.35) yield d.body; }
function floors(x, z, y) {
  let h = -1e9; for (const v of yards.values()) if (inYard(v.Y, x, z) && v.yard.y0 <= y + 1.15) h = v.yard.y0;
  for (const b of solids()) h = Math.max(h, topOf(b, x, z, y)); return h;
}
/** Walls and loose things stop the hero; paper never does. Leaning on something light pushes it. */
function bump(dt) {
  const P = G.player.pos, R = 0.34; pushT -= dt;
  for (const v of yards.values()) {
    if (Math.hypot(P.x - v.Y.x, P.z - v.Y.z) > 16) continue;
    const list = [...v.stone.map((b) => [b, null]), ...v.yard.things.map((o) => [o.body, o])];
    for (const [b, o] of list) {
      if (Math.hypot(P.x - b.x[0], P.z - b.x[2]) > b.reach + R) continue;
      for (const s of b.shapes) {
        const c = b.point(s.p); if (s.ball) { if (P.y > c[1] + s.ball * 0.75 || P.y + 1.6 < c[1] - s.ball) continue; const dx = P.x - c[0], dz = P.z - c[2], d = Math.hypot(dx, dz) || 1e-4, g = s.ball + R - d; if (g <= 0) continue; lean(v, o, -dx / d, -dz / d); P.x += dx / d * g; P.z += dz / d * g; continue; }
        const h = s.box || [s.cyl[0], s.cyl[1], s.cyl[0]], q = qMul(b.q, s.q), up = rot(q, [0, 1, 0]); if (o && o.kind === 'cart' && !o.lead) continue;
        const l = rot(qInv(q), [P.x - c[0], P.y + 0.85 - c[1], P.z - c[2]]); if (Math.abs(l[1]) > h[1] + 0.85 - (Math.abs(up[1]) > 0.7 ? 0.3 : 0)) continue;
        const ex = Math.abs(l[0]) - h[0], ez = Math.abs(l[2]) - h[2]; if (ex > R || ez > R) continue;
        const top = topOf(b, clamp(P.x, c[0] - 9, c[0] + 9), P.z, P.y); if (top > P.y - 0.6 && top <= P.y + 0.5) continue;      // one steps onto it instead
        const n = ex > ez ? [Math.sign(l[0]) * (R - ex), 0, 0] : [0, 0, Math.sign(l[2]) * (R - ez)], w = rot(q, n), L = Math.hypot(w[0], w[2]); if (L < 1e-5 || L > 0.8) continue; P.x += w[0]; P.z += w[2]; lean(v, o, -w[0] / L, -w[2] / L);
      }
    }
  }
}
function lean(v, o, dx, dz) { if (!o || o.kind !== 'loose' || pushT > 0) return; const V = G.player.vel; if (V.x * dx + V.z * dz < 0.8) return; pushT = 0.22; send({ a: 'push', i: v.i * 32 + o.id, r: Math.round(Math.atan2(dx, dz) * 100) }); }
/** Whoever stands on something that moves goes with it. */
function carried() {
  const P = G.player, p = P.pos; if (P.grounded && !P.deck) {
    let best = null, top = -1e9; for (const b of solids()) { const h = topOf(b, p.x, p.z, p.y + 0.2); if (h > top && Math.abs(h - p.y) < 0.4) { top = h; best = b; } }
    if (best && ride && ride.b === best) { const l = rot(qInv(ride.q), [p.x - ride.x[0], p.y - ride.x[1], p.z - ride.x[2]]), w = rot(best.q, l), nx = best.x[0] + w[0], nz = best.x[2] + w[2]; if (Math.hypot(nx - p.x, nz - p.z) < 1.5) { p.x = nx; p.z = nz; const h = topOf(best, nx, nz, p.y + 0.6); if (h > -1e8) p.y = h; } }
    ride = best ? { b: best, x: best.x.slice(), q: best.q.slice() } : null;
  } else ride = null;
}

// ---------------------------------------------------------------- aiming
const ray = () => { const c = ctx.camera, d = c.getWorldDirection(c.position.clone()); return { o: c.position, d }; };
function aimNote() {
  const { o, d } = ray(), P = G.player.pos; let x = o.x, z = o.z, hit = false; for (let s = 2; s < 60; s += 0.4) { x = o.x + d.x * s; z = o.z + d.z * s; if (o.y + d.y * s <= groundAt(x, z)) { hit = true; break; } }
  const dx = x - P.x, dz = z - P.z, l = Math.hypot(dx, dz) || 1, k = Math.min(1, NOTE.reach / l); return { x: P.x + dx * k, z: P.z + dz * k, hit };
}
/** Everything whose last seconds may be kept: { k, i, x, y, z, r, path, name }. */
function* keepable() {
  for (const v of yards.values()) for (const o of v.yard.things) { if (o.kind === 'cart' && !o.lead) continue; const b = o.body; yield { k: 'y', i: v.i * 32 + o.id, x: b.x[0], y: b.x[1], z: b.x[2], r: Math.min(1.4, b.reach), path: v.mem[o.id].rows, name: { slab: 'The slab', clapper: 'The clapper', stone: 'The stone', board: 'The board' }[o.look] || (o.kind === 'door' ? 'The door' : 'The cart') }; }
  for (const M of machines()) yield M.aim;
}
function aimKeep() {
  const { o, d } = ray(), P = G.player.pos; let best = null, bs = 0.34;
  for (const c of keepable()) { const vx = c.x - o.x, vy = c.y - o.y, vz = c.z - o.z, l = Math.hypot(vx, vy, vz) || 1, along = (vx * d.x + vy * d.y + vz * d.z) / l; if (along < 0.6 || Math.hypot(c.x - P.x, c.z - P.z) > KEEP.grab) continue; const s = Math.max(0, Math.acos(Math.min(1, along)) - Math.atan(c.r / l) * 0.8) + l * 0.002; if (s < bs) { bs = s; best = c; } }
  return best;
}
/** Where a kept moment would begin: ahead of the hero, level with the feet, higher when looking up. */
function aimHang() {
  const { d } = ray(), P = G.player.pos, f = Math.hypot(d.x, d.z) || 1, b = new Body(fromOutline(held.s), { fixed: true }), p0 = held.path[0]; b.x = [0, 0, 0]; b.q = p0.slice(3); b.turn();
  let top = 0; for (const s of b.shapes) { const c = b.point(s.p), u = rot(qMul(b.q, s.q), [0, 1, 0]), h = s.box ? Math.abs(rot(qInv(qMul(b.q, s.q)), [0, 1, 0])[0]) * s.box[0] + Math.abs(u[1]) * s.box[1] + Math.abs(rot(qInv(qMul(b.q, s.q)), [0, 1, 0])[2]) * s.box[2] : s.cyl ? s.cyl[1] : s.ball; top = Math.max(top, c[1] + b.off[1] * 0 + h); }
  const o = rot(b.q, b.off), lift = clamp(Math.tan(Math.asin(clamp(d.y, -0.9, 0.9)) + 0.3) * 7 - 0.4, 0, KEEP.up), x = P.x + d.x / f * dist, z = P.z + d.z / f * dist; let y = P.y + (lift > 0.25 ? lift : 0.02) - top + o[1] * 0;
  y = clamp(y, P.y - KEEP.down, P.y + KEEP.up); const path = hangPath(held.path, x, y, z, turn); return { x, y, z, path, ok: path.every((r) => inWorld(r[0], r[2])) };
}

// ---------------------------------------------------------------- the inventions (src/invent offers them; without it nothing here breaks)
const moments = new Map();
function* machines() {
  const inv = G.sys.invent; if (!inv || !inv.each) return; const out = []; inv.each((M, i, o) => out.push([M, i, o]));
  for (const [M, i, o] of out) { let e = moments.get(i); if (!e || e.M !== M) moments.set(i, e = { M, mem: new Memory(), at: 0 }); const r = M.root; yield { M, i, o, mem: e, aim: { k: 'm', i, x: r.p[0], y: r.p[1], z: r.p[2], r: 1.4, path: e.mem.rows, name: 'The invention' } }; }
}
function slowMachines() {
  const now = ms(), s = you();
  for (const { M, o, mem } of machines()) {
    if (now - mem.at >= 1000 / KEEP.hz) { mem.at = now; const r = M.root; mem.mem.note(r.p, r.q); }
    if (M.still) continue; const may = notes.filter((n) => (o.o === n.p || o.o === -1 || yes.has(o.o)) && ![...(o.seats ? o.seats.values() : [])].some((q) => q !== n.p)); let k = 1; for (const b of M.all) k = Math.min(k, rateAt(may, b.x[0], b.x[2], now)); for (const b of M.all) b.rate = k; void s;
  }
}

// ---------------------------------------------------------------- the lesson: five steps, each ends when the player has done it
const STEPS = [
  { on: 'open', text: (k) => (k ? 'Press . to take out the hour bell.' : 'Tap Hour bell to take it out.') },
  { on: 'note', text: (k) => 'Long Note. The staff on the ground shows where it will sound, and the pale one where the wind takes it. ' + (k ? 'Click' : 'Tap Ring') + ' to ring it over something that moves.' },
  { on: 'swap', text: (k) => (k ? 'Press . again for the second power.' : 'Tap Hour bell again for the second power.') },
  { on: 'keep', text: (k) => 'Kept Moment. Look at something that has just moved: the small lanterns are its last four seconds. ' + (k ? 'Click' : 'Tap Fold') + ' to fold them up.' },
  { on: 'hang', text: (k) => 'Now hang them. Look up to begin higher' + (k ? ', wheel for nearer or further, Q and E to turn' : ', Turn to turn it') + '. The paper double carries you.' },
];
function step(what) { if (lesson < 1 || lesson > STEPS.length || STEPS[lesson - 1].on !== what) return; lesson++; store(LESSON, String(lesson)); if (lesson > STEPS.length) hud.say('That is all of it.', 'Every yard has a sleeping bell. Wake it any way you like.', 7); else teach(); }
function teach() { if (lesson >= 1 && lesson <= STEPS.length) hud.say('The hour bell', STEPS[lesson - 1].text(keyb()), 60); }
/** Begin the lesson again. */
export function learn() { lesson = 1; teach(); return true; }

// ---------------------------------------------------------------- choosing and using
const may = () => playing && !atHome() && G.mode === 'play' && !G.uiHold && G.player.state !== 'dead' && G.player.state !== 'swim' && G.player.state !== 'climb' && !(G.sys.home && G.sys.home.tending) && !(G.sys.build && G.sys.build.isOpen && G.sys.build.isOpen()) && !(G.sys.carry && G.sys.carry.state());
export function toggle() {
  if (tool < 0) { if (!may()) return; tool = 0; if (!lesson) lesson = 1; step('open'); teach(); sound.tick(); return; }
  if (held) { send({ a: 'drop' }); letGo(); } tool = tool + 1 < POWERS.length ? tool + 1 : -1; if (tool === 1) step('swap'); if (tool < 0 && lesson <= STEPS.length) hud.hush(); sound.tick();
}
export function put() { if (held) { send({ a: 'drop' }); letGo(); return; } tool = -1; hud.hush(); }
export function use() {
  if (tool < 0 || !may() || ms() - asked < 1200) return false; if (!aim) { sound.no(); return false; }
  if (tool === 1 && !held) { asked = ms(); send({ a: 'keep', k: aim.k, i: aim.i }); return true; }
  if (ms() < rest || waxNow(wax, ms()) < WAX.cost) { sound.no(); hud.shake(); return false; }
  asked = ms();
  if (tool === 0) send({ a: 'note', x: aim.x, z: aim.z }); else send({ a: 'hang', x: Math.round(aim.x * 100), y: Math.round(aim.y * 100), z: Math.round(aim.z * 100), r: Math.round(turn * 100) });
  const h = G.player.hum; if (h && G.player.grounded && h.gesture) h.gesture('wave'); return true;
}
const spin = (d) => { turn = Math.atan2(Math.sin(turn + d), Math.cos(turn + d)); sound.tick(); };
function setConsent(v) { consent = v; store(CONSENT, v ? '1' : '0'); send({ a: 'mine', on: v ? 1 : 0 }); emit('toast', { text: v ? 'Others may now use time powers on your inventions.' : 'Only you may use time powers on your inventions.', kind: 'info' }); }

export function input(dt) {
  if (!playing) return; const it = G.intent;
  if (tool >= 0 && !may()) { if (G.mode === 'play') { if (held) send({ a: 'drop' }); letGo(); tool = -1; hud.hush(); } return; }
  if (tool < 0) return;
  if (it.attack || (it.interact && !(G.focus && G.focus.enabled))) use();
  if (held) { if (it.skill) spin(Math.PI / 12); if (it.ult) spin(-Math.PI / 12); if (it.zoom) { dist = clamp(dist - it.zoom * 0.8, 0, KEEP.reach); it.zoom = 0; } }
  it.attack = it.attackHeld = it.attackReleased = false; it.attackHeldT = 0; it.skill = it.ult = false; void dt;
}

// ---------------------------------------------------------------- every frame
export function update(dt) {
  if (!playing) return; t += dt; clock += dt * 1000; const P = G.player, live = !!net();
  if (live !== wasLive) { wasLive = live; clear(); if (!live) judge = alone(); }
  Object.assign(me, { x: P.pos.x, y: P.pos.y, z: P.pos.z, dead: P.state === 'dead' || G.mode === 'dead', here: !atHome() }); if (!live) judge.tick(clock);
  const now = ms(), at = now - LATE;
  YARDS.forEach((Y, i) => { const d = Math.hypot(P.pos.x - Y.x, P.pos.z - Y.z), v = yards.get(i); if (d < SEE + 10 && !atHome()) { if (!v) yards.set(i, new Seen(i)); } else if (v && d > SEE + 25) { v.free(); yards.delete(i); } });
  for (const v of yards.values()) v.update(dt, at);
  // notes
  let np = 0; const slow = (x, y, z) => { const k = rateAt(notes, x, z, now); if (k > 0.95 || np > 11) return; const p = pends[np] || (pends[np] = new Pendulum()); np++; p.at(x, y, z, k, dt); };
  for (let i = notes.length - 1; i >= 0; i--) { const n = notes[i]; if (noteOver(n, now)) { n.staff.free(); notes.splice(i, 1); continue; } const o = noteAt(n, now); n.staff.lay(o.x, o.z, o.s, dt); }
  if (notes.length) { for (const v of yards.values()) for (const o of v.yard.things) if (o.kind !== 'cart' || o.lead) slow(o.body.x[0], o.body.x[1] + 0.95, o.body.x[2]); for (const e of G.enemies) if (e.alive && !e.removed && e.statuses && e.statuses.slow) slow(e.x, e.y + (e.height || 1.4) + 0.75, e.z); }
  for (let i = np; i < pends.length; i++) pends[i].hide();
  // doubles
  for (const [id, d] of doubles) {
    if (d.gone) { d.gone += dt; d.fig.set(poseAt(d.path, 99), Math.max(0, 1 - d.gone * 1.4), d.gone * d.gone * 3); if (d.gone > 0.8) { d.fig.free(); d.row.free(); doubles.delete(id); } continue; }
    const k = rateAt(notes, d.body.x[0], d.body.x[2], now); d.t = Math.min(d.life, d.t + dt * k); const r = poseAt(d.path, d.t), o = rot(r.slice(3), d.body.off); d.body.x = [r[0] - o[0], r[1] - o[1], r[2] - o[2]]; d.body.q = r.slice(3); d.body.turn(); d.fig.set(r, Math.min(1, d.t / 0.7)); d.row.lay(d.path, clamp((d.t - KEEP.lead) / KEEP.secs, 0, 1), false, t);
  }
  slowMachines(); bump(dt); carried(); post(); preview(dt, now); hud.update(dt);
}
function preview(dt, now) {
  aim = null; const on = tool >= 0 && may(); let bad = false;
  if (on && tool === 0) { aim = aimNote(); const b = breeze(now), k = NOTE.drift * (NOTE.full + NOTE.fade * 0.6) / 1000; bad = notes.some((n) => n.p === you()); ghost.show(true); ghostEnd.show(true); ghost.lay(aim.x, aim.z, 1, dt, bad); ghostEnd.lay(aim.x + b[0] * k, aim.z + b[1] * k, 0.15, dt, bad);
    let n = 0; for (const c of keepable()) if (Math.hypot(c.x - aim.x, c.z - aim.z) < NOTE.r) n++; aim.n = n; } else { ghost.show(false); ghostEnd.show(false); }
  let path = null;
  if (on && tool === 1) { if (held) { aim = aimHang(); path = aim.path; bad = !aim.ok; paperGhost.set(path[0]); paperEnd.set(path.at(-1)); if (now > held.until) letGo(); } else { aim = aimKeep(); if (aim) { path = aim.path; bad = path.length < KEEP.least || farOf(path) < KEEP.moved; } } }
  if (path && path.length > 1) row.lay(path, 0, bad, t); else row.hide();
  if (!on) { hud.show(null); hud.touch(playing && G.mode === 'play' && !atHome() && [...yards.values()].some((v) => Math.hypot(G.player.pos.x - v.Y.x, G.player.pos.z - v.Y.z) < 40) ? [['Hour bell', toggle]] : []); return; }
  const w = waxNow(wax, now), p = POWERS[tool], line = tool === 0 ? (aim.n ? aim.n + (aim.n === 1 ? ' thing' : ' things') + ' in the ring.' : p.does) : held ? held.name + ': four seconds, kept.' : aim ? aim.name + (bad ? ' has stood still.' : ': its last four seconds.') : p.does;
  const keys = [['Click', tool === 0 ? 'Ring' : held ? 'Hang' : 'Fold']]; if (held) keys.push(['Q E', 'Turn'], ['Wheel', 'Nearer, further']); keys.push(['.', tool === 0 ? 'Kept Moment' : 'Put away'], ['Shift .', 'Others may touch my inventions: ' + (consent ? 'yes' : 'no')]);
  hud.show({ name: p.name, does: line, keys }, w / WAX.max, WAX.cost / WAX.max);
  hud.touch([['Hour bell', toggle], [keys[0][1], use], ...(held ? [['Turn', () => spin(Math.PI / 6)]] : []), ['Put away', put], ['Others: ' + (consent ? 'yes' : 'no'), () => setConsent(!consent)]]);
}
/** The bells and the notice, for the use button. */
function post() {
  let n = 0; const P = G.player.pos, put_ = (x, y, z, r, prompt, label, use_) => { let p = posts[n++]; if (!p) posts.push(p = { id: 'hours' + n, kind: 'hours', radius: 0, auto: false, obj: null, ref: null, _m: null }); if (!G.interactables.includes(p)) G.interactables.push(p); Object.assign(p, { x, y, z, radius: r, prompt, label, use: use_, enabled: G.mode === 'play' }); };
  for (const v of yards.values()) {
    if (Math.hypot(P.x - v.Y.x, P.z - v.Y.z) > 20) continue;
    v.yard.bells.forEach((b, i) => { if (v.yard.reach(i, P)) put_(b.w[0], P.y, b.w[2], 1, 'Ring', 'Sleeping bell', () => { send({ a: 'ring', y: v.i, n: i }); return true; }); });
    const [sx, sz] = v.fig.sign; if (Math.hypot(P.x - sx, P.z - sz) < 4) put_(sx, v.yard.y0, sz, 0.5, 'Read', v.Y.name, () => { if (lesson > STEPS.length) hud.say(v.Y.name, v.Y.tip, 9); else { emit('toast', { text: v.Y.tip, kind: 'info' }); learn(); } return true; });
    if (!v.told && Math.hypot(P.x - v.Y.x, P.z - v.Y.z) < 15) { v.told = true; if (tool < 0) hud.say(v.Y.name, v.Y.tip + (keyb() ? ' Press . for the hour bell.' : ''), 8); }
  }
  for (; n < posts.length; n++) posts[n].enabled = false;
}

// ---------------------------------------------------------------- alone: the same referee, one player
function alone() {
  delete me.hours;
  const say = (m) => hear(m), r = new Referee({ tell: (_, m) => say(m), cast: say, near: say, pay: (_, m) => say(m) }, {
    ground: groundAt, inside: (x, z) => inWorld(x, z, 2), machines: () => { const inv = G.sys.invent; return inv && inv.cards ? inv.cards() : []; },
    foes(x, z, R) {
      const co = G.sys.combat && G.sys.combat.coop; if (!co) return;
      for (const e of G.enemies) { if (!e.alive || e.removed || e._dying || !e.statuses || clock < (e._shrug || 0) || Math.hypot(e.x - x, e.z - z) > R + (e.radius || 0)) continue; const k = e.boss || e.external ? NOTE.boss : e.elite || (e.radius || 0) >= 1.6 ? NOTE.big : NOTE.foe; e._shrug = clock + NOTE.shrug; co.farStatus(e, 'slow', k.dur, k.power); }
    },
  });
  r.players = () => [me]; r.state(me, clock); if (consent) me.hours.mine = true; return r;
}
function start() { playing = true; tool = -1; clear(); judge = alone(); wasLive = !!net(); lesson = Number(store(LESSON)) || 0; consent = store(CONSENT) === '1'; }
export function init(c) {
  ctx = c; lookInit(c.scene); ghost = new Staff(true); ghostEnd = new Staff(true); row = new Row(); ghost.show(false); ghostEnd.show(false); hud.init(); (G.player.floors || (G.player.floors = [])).push(floors);
  on('net:hr', (m) => { if (!wasLive && net()) { wasLive = true; clear(); } if (net()) hear(m); });
  on('game:start', start); on('mode:changed', ({ mode }) => { if (mode === 'title' || mode === 'boot') { playing = false; clear(); tool = -1; hud.show(null); hud.touch([]); hud.hush(); for (const v of yards.values()) v.free(); yards.clear(); } });
  window.addEventListener('keydown', (e) => { if ((e.code !== 'Period' && e.key !== '.') || e.repeat || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '') || (tool < 0 && !may())) return; e.preventDefault(); if (e.shiftKey && tool >= 0) setConsent(!consent); else toggle(); });
  if (G.mode !== 'boot' && G.mode !== 'title') start();
}
/** For checks from the console. */
export function debug() { return { tool, held: held && { rows: held.path.length }, aim: aim && { ...aim, path: aim.path && aim.path.length }, live: wasLive, wax: Math.round(waxNow(wax, ms())), notes: notes.length, doubles: [...doubles.values()].map((d) => ({ p: d.p, t: d.t, x: d.body.x })), yards: [...yards.keys()], ride: !!ride, lesson, rates: G.enemies.filter((e) => e.statuses && e.statuses.slow).map((e) => [e.defId, e._slow]) }; }
export const seen = yards;
export { PLAY, activeHeroId, HALF };
