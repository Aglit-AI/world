// invent/referee.js — who may build, sit, move and take apart what (INVENT.md). Pure: no three.js, no DOM.
// The server keeps one Referee per room (relay at the end); alone, the game keeps one of its own and talks to it in the same words.
// An invention is moved by exactly one player, its mover: who drives it, else its owner while near, else the nearest player.
//   up    inv { a:'new', d, at, v?, h? }  a new one: design, pose [x,y,z cm, quaternion thousandths], throw [cm/s]; h 1: part from my hands
//         inv { a:'add', i, r }           peg one more part on              inv { a:'cut', i, n, k }   take part n out (k: its kind, as I see it)
//         inv { a:'at', i, v, b, o, c }   the mover: poses of every body, oil 0..100, controls [go, turn, up, swing]
//         inv { a:'sit', i, n } inv { a:'up' }   take a seat, leave it      inv { a:'take', i }        let me move it (a loose or empty one)
//         inv { a:'home', i }             put mine away                     inv { a:'open', i, on }    may others build on it
//         inv { a:'call', i, at }         bring mine to me
//   down  inv { a:'all', l:[card] }  inv { a:'is', ...card, was? }  inv { a:'add', i, r, p }  inv { a:'gone', i, why, p }  inv { a:'cut', i, n, k, p, to:[ids] }
//         inv { a:'at', i, v, b, o, c }  inv { a:'sit', i, n, p }  inv { a:'up', p }  inv { a:'mover', i, p }  inv { a:'open', i, on }  inv { a:'no', why, of }
//   card  { i, o: owner, m: mover, d, b: poses, oil, by: [who pegged each part], s: [[part, player]], on: open, v }
// v counts the changes to a design, so a pose for an older shape is dropped.
import { PARTS, LIMIT } from './parts.js';
import { cleanDesign, cleanRow, posesOf, takeOut } from './design.js';
import { rot, qMul, qNorm } from './physics.js';

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const WIDE = 70000, SLACK = 6, LATE = 2500, REACH = LIMIT.near + 3;
const flat = (a, b) => Math.hypot(a.x - b[0] / 100, a.z - b[2] / 100);

/** A pose from outside: seven whole numbers, a real rotation, inside the world. */
export function cleanPose(b) {
  if (!Array.isArray(b) || b.length !== 7) return null;
  for (let i = 0; i < 3; i++) if (!whole(b[i], -WIDE, WIDE)) return null;
  for (let i = 3; i < 7; i++) if (!whole(b[i], -1000, 1000)) return null;
  return Math.abs(Math.hypot(b[3], b[4], b[5], b[6]) - 1000) > 6 ? null : b.slice();
}

export class Referee {
  /** out: { tell(player, message), cast(message, except) } · ground(x, z) · half: edge of the world. Players: { slot, x, y, z, here, dead, away }. */
  constructor(out, { ground, half = 598, max = LIMIT } = {}) { this.out = out; this.ground = ground; this.half = half; this.max = max; this.list = new Map(); this.next = 1; this.players = () => []; this.sweepAt = 0; }
  card(m) { return { i: m.i, o: m.o, m: m.m, d: m.d, b: m.b, oil: m.oil, by: m.by, s: [...m.seats], on: m.on ? 1 : 0, v: m.v }; }
  welcome(p) { this.out.tell(p, { t: 'inv', a: 'all', l: [...this.list.values()].map((m) => this.card(m)) }); }
  partsOf(slot) { let n = 0, big = 0, small = 0; for (const m of this.list.values()) if (m.o === slot) { n += m.d.length; if (m.d.length > 1) big++; else small++; } return { n, big, small }; }
  get parts() { let n = 0; for (const m of this.list.values()) n += m.d.length; return n; }

  /** One message from player p. Returns 0, or how bad it was (for the server's trouble count). */
  hear(p, m, now) {
    if (typeof m.a !== 'string' || !own(SAY, m.a)) return 10;
    const b = p.invB || (p.invB = { at: now, n: 30, f: 40 }), s = Math.max(0, now - b.at) / 1000; b.at = now; b.n = Math.min(30, b.n + s * 5); b.f = Math.min(40, b.f + s * 40);
    if (m.a === 'at') { if (b.f < 1) return 0.2; b.f--; } else { if (b.n < 1) { this.no(p, 'fast', m); return 0.5; } b.n--; }
    let M = null;
    if (m.a !== 'new' && m.a !== 'up') { if (!whole(m.i, 1, 1e9)) return 10; M = this.list.get(m.i); if (!M) { if (m.a !== 'at') this.no(p, 'gone', m); return 0; } }
    if ((p.dead || !p.here) && m.a !== 'at' && m.a !== 'up' && m.a !== 'home') { this.no(p, 'now', m); return 0; }
    return SAY[m.a].call(this, p, m, M, now) || 0;
  }
  no(p, why, m) { this.out.tell(p, { t: 'inv', a: 'no', why, of: m.a, ...(whole(m.i, 1, 1e9) ? { i: m.i } : {}) }); return 0; }
  make(o, mover, d, b, by, oil, now, extra) {
    const m = { i: this.next++, o, m: mover, d, b, by, oil, seats: new Map(), on: true, v: 1, at: now, near: now, ctl: [0, 0, 0, 0], bank: SLACK };
    this.list.set(m.i, m); this.out.cast({ t: 'inv', a: 'is', ...this.card(m), ...extra }); return m;
  }
  /** Room for `more` parts (and one more invention)? '' or the reason why not. */
  room(slot, more, fresh, size) {
    const c = this.partsOf(slot), L = this.max;
    if (c.n + more > L.mineParts) return 'mine';
    if (fresh && (size > 1 ? c.big >= L.mine : c.small >= L.minePieces)) return 'mine';
    if (this.parts + more > L.worldParts || (fresh && this.list.size >= L.world)) return 'world';
    return '';
  }
  okPose(b) { return Math.abs(b[0] / 100) < this.half && Math.abs(b[2] / 100) < this.half && b[1] / 100 < this.ground(b[0] / 100, b[2] / 100) + LIMIT.high + LIMIT.size && b[1] / 100 > this.ground(b[0] / 100, b[2] / 100) - LIMIT.size - 2; }
  setMover(M, slot) { if (M.m === slot) return; M.m = slot; M.bank = SLACK; M.ctl = [0, 0, 0, 0]; this.out.cast({ t: 'inv', a: 'mover', i: M.i, p: slot }); }
  driver(M) { for (const [n, s] of M.seats) if (PARTS[M.d[n][0]].helm) return s; return -1; }
  drop(M, why, p = -1) { this.list.delete(M.i); this.out.cast({ t: 'inv', a: 'gone', i: M.i, why, p }); }
  up(slot) { let any = false; for (const M of this.list.values()) for (const [n, s] of M.seats) if (s === slot) { M.seats.delete(n); any = true; } if (any) this.out.cast({ t: 'inv', a: 'up', p: slot }); }
  /** A player's seat was given up: their inventions go away, others get a new mover. */
  leave(slot) { this.up(slot); for (const M of [...this.list.values()]) { if (M.o === slot) this.drop(M, 'left'); else if (M.m === slot) this.setMover(M, this.pick(M)); } }
  pick(M) { const d = this.driver(M); if (d >= 0) return d; let best = -1, bd = 1e9; for (const q of this.players()) { if (!q.here || q.away) continue; const e = flat(q, M.b[0]) - (q.slot === M.o ? 40 : 0); if (e < bd) { bd = e; best = q.slot; } } return bd < 140 ? best : -1; }
  /** Is part of an invention near (x, z)? For the rule that nobody stands on deep water. */
  under(x, z) { for (const M of this.list.values()) { const r = 1.6 + Math.min(LIMIT.size, 0.7 * M.d.length); for (const b of M.b) if (Math.hypot(x - b[0] / 100, z - b[2] / 100) < r) return true; } return false; }
  /** About once a second. */
  tick(now) {
    if (now - this.sweepAt < 1000) return; this.sweepAt = now;
    const all = [...this.players()], by = new Map(all.map((p) => [p.slot, p]));
    for (const M of [...this.list.values()]) {
      for (const [, s] of M.seats) { const q = by.get(s); if (!q || q.dead || !q.here || (now - (M.sat || 0) > 4000 && flat(q, M.b[0]) > 40)) this.up(s); }
      if (all.some((q) => q.here && flat(q, M.b[0]) < 60)) M.near = now;
      if (now - M.near > LIMIT.idle * 1000) { this.drop(M, 'idle'); continue; }
      const q = by.get(M.m); if (!q || !q.here || q.away || flat(q, M.b[0]) > 150) { const n = this.pick(M); if (n !== M.m) this.setMover(M, n); }
    }
  }
}
const near = (p, b, r = REACH) => flat(p, b) < r && Math.abs(p.y - b[1] / 100) < r;
const SAY = {
  new(p, m, _, now) {
    const d = cleanDesign(m.d), at = cleanPose(m.at); if (!d || !at) return 10;
    if (!near(p, at, REACH + 6) || !this.okPose(at)) return this.no(p, 'far', m);
    let v = null; if (m.v !== undefined) { if (!Array.isArray(m.v) || m.v.length !== 3 || !m.v.every((x) => whole(x, -1200, 1200)) || d.length > 1) return 10; v = m.v.slice(); }
    const why = this.room(p.slot, d.length, true, d.length); if (why) return this.no(p, why, m);
    this.make(p.slot, p.slot, d, Array.from({ length: posesOf(d) }, () => at.slice()), d.map(() => p.slot), 100, now, { fresh: 1, ...(v ? { thrown: v } : {}), ...(m.h === 1 ? { hand: p.slot } : {}) });
    return 0;
  },
  add(p, m, M) {
    if (!near(p, M.b[0], REACH + LIMIT.size)) return this.no(p, 'far', m);
    if (M.o !== p.slot && !M.on) return this.no(p, 'closed', m);
    if (M.d.length >= LIMIT.parts) return this.no(p, 'full', m);
    const r = cleanRow(m.r, M.d); if (!r) return this.no(p, 'fit', m);
    if (posesOf([...M.d, r]) > LIMIT.moving) return this.no(p, 'full', m);
    const why = this.room(M.o, 1, false); if (why) return this.no(p, why, m);
    // a new body stands where its first part does; the mover puts it right with the next pose
    const base = M.b[0], n = posesOf([...M.d, r]); M.d.push(r); M.by.push(p.slot); M.v++; while (M.b.length < n) M.b.push(base.slice());
    this.out.cast({ t: 'inv', a: 'add', i: M.i, r, p: p.slot, v: M.v }); return 0;
  },
  cut(p, m, M, now) {
    if (!whole(m.n, 0, M.d.length - 1) || !whole(m.k, 0, PARTS.length - 1)) return 10;
    if (!near(p, M.b[0], REACH + LIMIT.size)) return this.no(p, 'far', m);
    if (M.d[m.n][0] !== m.k) return this.no(p, 'fit', m);
    if (M.o !== p.slot && M.by[m.n] !== p.slot && !(M.d.length === 1 && this.loose(M, now))) return this.no(p, 'closed', m);
    if (M.d.length > 1 && M.o !== p.slot && M.d.some((r) => r[1] === m.n)) return this.no(p, 'holds', m);      // a guest may not make the owner's work fall apart
    const { rest } = takeOut(M.d, m.n), P = [M.b[0][0] / 100, M.b[0][1] / 100, M.b[0][2] / 100], Q = qNorm(M.b[0].slice(3));
    for (const s of [...M.seats.values()]) this.up(s);
    this.list.delete(M.i); const to = [];
    this.out.cast({ t: 'inv', a: 'cut', i: M.i, n: m.n, k: m.k, p: p.slot, o: M.by[m.n] });
    for (const r of rest) {
      const w = rot(Q, r.p), q = qMul(Q, r.q), pose = [...[0, 1, 2].map((i) => Math.round((P[i] + w[i]) * 100)), ...qNorm(q).map((v) => Math.round(v * 1000))].map((v) => v || 0);
      const N = this.make(M.o, M.m, r.d, Array.from({ length: posesOf(r.d) }, () => pose.slice()), r.parts.map((i) => M.by[i]), M.oil, now, { was: M.i, parts: r.parts }); N.on = M.on; to.push(N.i);
    }
    return 0;
  },
  at(p, m, M, now) {
    if (M.m !== p.slot || m.v !== M.v) return 0;                                  // it was handed on, or changed, a moment ago
    if (!Array.isArray(m.b) || m.b.length !== M.b.length || !whole(m.o, 0, 100) || !Array.isArray(m.c) || m.c.length !== 4 || !m.c.every((v) => whole(v, -1, 1))) return 5;
    const b = []; for (const r of m.b) { const c = cleanPose(r); if (!c) return 10; b.push(c); }
    const dt = Math.min(LATE, Math.max(0, now - M.at)) / 1000; M.at = now; M.bank = Math.min(LIMIT.speed * 2.5, M.bank + dt * LIMIT.speed);
    const go = Math.hypot(b[0][0] - M.b[0][0], b[0][1] - M.b[0][1], b[0][2] - M.b[0][2]) / 100, q = p;
    const wide = b.some((r) => Math.hypot(r[0] - b[0][0], r[1] - b[0][1], r[2] - b[0][2]) / 100 > LIMIT.size * 2.2 + 8);
    if (go > M.bank || wide || !b.every((r) => this.okPose(r)) || flat(q, b[0]) > 170) { this.out.tell(p, { t: 'inv', a: 'back', i: M.i, b: M.b, v: M.v }); return go > M.bank + 20 || wide ? 1 : 0.2; }
    M.bank -= go; M.b = b; M.oil = m.o; M.ctl = m.c;
    this.out.near({ t: 'inv', a: 'at', i: M.i, v: M.v, b, o: m.o, c: m.c }, b[0][0] / 100, b[0][2] / 100, p); return 0;
  },
  sit(p, m, M, now) {
    if (!whole(m.n, 0, M.d.length - 1)) return 10;
    const s = PARTS[M.d[m.n][0]]; if (!s.seat) return 5;
    if (!near(p, M.b[0], REACH + LIMIT.size)) return this.no(p, 'far', m);
    if (M.seats.has(m.n)) return this.no(p, 'taken', m);
    if (s.helm && M.o !== p.slot && !M.on) return this.no(p, 'closed', m);
    if (s.helm && this.driver(M) >= 0) return this.no(p, 'taken', m);
    this.up(p.slot); M.seats.set(m.n, p.slot); M.sat = now; this.out.cast({ t: 'inv', a: 'sit', i: M.i, n: m.n, p: p.slot });
    if (s.helm) this.setMover(M, p.slot); return 0;
  },
  up(p) { this.up(p.slot); return 0; },
  take(p, m, M, now) { if (M.m === p.slot || !near(p, M.b[0], 24)) return 0; if (this.driver(M) >= 0 || (M.took && now - M.took < 700)) return this.no(p, 'taken', m); if (M.d.length > 1 && M.o !== p.slot && !M.on) return this.no(p, 'closed', m); M.took = now; this.setMover(M, p.slot); return 0; },
  home(p, m, M) { if (M.o !== p.slot) return this.no(p, 'closed', m); for (const s of [...M.seats.values()]) this.up(s); this.drop(M, 'home', p.slot); return 0; },
  open(p, m, M) { if (M.o !== p.slot || (m.on !== 0 && m.on !== 1)) return 5; M.on = m.on === 1; this.out.cast({ t: 'inv', a: 'open', i: M.i, on: m.on }); return 0; },
  call(p, m, M, now) {
    const at = cleanPose(m.at); if (!at) return 10;
    if (M.o !== p.slot) return this.no(p, 'closed', m); if ([...M.seats.values()].some((s) => s !== p.slot)) return this.no(p, 'taken', m);
    if (!near(p, at, REACH + 6) || !this.okPose(at)) return this.no(p, 'far', m);
    this.up(p.slot); M.b = M.b.map(() => at.slice()); M.bank = SLACK; M.at = now; M.v++; this.setMover(M, p.slot); this.out.cast({ t: 'inv', a: 'is', ...this.card(M), fresh: 1 }); return 0;
  },
};
/** A single part nobody is using may be picked up by anybody; it stays its owner's on paper only until then. */
Referee.prototype.loose = function loose(M) { return M.d.length === 1 && !M.seats.size && M.on; };

// ---- the room's side (server/rooms.mjs) ----
export function addInvent(SAY_, { ground, half, see }) {
  const refOf = (room) => {
    if (room.invent) return room.invent;
    const r = new Referee({
      tell: (p, m) => room.tell(p, m), cast: (m) => room.cast(m),
      near: (m, x, z, but) => { const s = JSON.stringify(m); for (const q of room.present()) if (q !== but && Math.hypot(q.x - x, q.z - z) < see) q.link.raw(s); },
    }, { ground, half });
    r.players = () => room.present();
    (room.decks || (room.decks = [])).push((x, z) => r.under(x, z));                 // nobody walks on water, but a raft carries (src/sea/referee.js)
    return (room.invent = r);
  };
  SAY_.inv = (link, p, room, m, now) => { const bad = refOf(room).hear(p, m, now); if (bad) link.trouble(bad, 'invention ' + (typeof m.a === 'string' ? m.a.slice(0, 5) : '')); };
}
export function inventWelcome(room, p) { if (room.invent) room.invent.welcome(p); else room.tell(p, { t: 'inv', a: 'all', l: [] }); }
export function inventUnseat(room, p) { if (room.invent) room.invent.leave(p.slot); }
export function inventTick(room, now) { if (room.invent) room.invent.tick(now); }
