// hours/referee.js — who may use which time power, where and how often; it also moves the yards (HOURS.md). Pure: no three.js, no DOM.
// The server keeps one per room (relay at the end); a game alone keeps one of its own and talks to it in the same words.
//   up    hr { a:'note', x, z }            ring a Long Note there
//         hr { a:'keep', k, i }            fold the last seconds of thing i. k 'y': i = yard * 32 + thing · k 'm': an invention
//         hr { a:'hang', x, y, z, r }      hang it: where its first moment begins (cm), turned by r (hundredths of a radian)
//         hr { a:'drop' }                  let the kept moment go
//         hr { a:'ring', y, n }            strike bell n of yard y by hand      hr { a:'push', i, r }   lean on a loose thing, direction r
//         hr { a:'mine', on }              may others' powers touch my inventions? 0 until said otherwise
//   down  hr { a:'all', n:[note], e:[double], y:[[yard, rows]], c:[slots who said yes] }
//         hr { a:'note', p, x, z, at }  hr { a:'kept', p, k, i, path, s }  (path and shape only to the one who keeps it)
//         hr { a:'dbl', e, p, path, s, at, t }  hr { a:'end', e }  hr { a:'y', y, at, r:[row], u: door, b:[sound left] }
//         hr { a:'bell', y, n }  hr { a:'rung', y, p:[slots] }  hr { a:'pay', y }  hr { a:'mine', p, on }
//         hr { a:'wax', w, rest }  after every use, to the user       hr { a:'no', why, of }
// A player never sends a path, a speed or a time. People are never slowed, moved or held by anything here.
import { NOTE, KEEP, WAX, noteAt, noteOver, waxNow, hangPath, farOf, lifeOf } from './rules.js';
import { YARDS, WAKE, SEE } from './yards.js';
import { Yard, Double, Memory, outline } from './clock.js';
import { World, STEP } from '../../equipment/invent/physics.js';
import { Machine } from '../../equipment/invent/machine.js';

const whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
const flat = (p, x, z) => Math.hypot(p.x - x, p.z - z);
const cm = (path) => path.map((r) => [Math.round(r[0] * 100), Math.round(r[1] * 100), Math.round(r[2] * 100), ...r.slice(3).map((v) => Math.round(v * 1000))]);
export const uncm = (path) => path.map((r) => [r[0] / 100, r[1] / 100, r[2] / 100, r[3] / 1000, r[4] / 1000, r[5] / 1000, r[6] / 1000]);
const REACH = 2.4, TELL = 100;

export class Referee {
  /** out: { tell(player, m), cast(m), near(m, x, z, r) } · foes(x, z, r, fn): slows the monsters there · ground(x, z) · half: edge of the world.
   *  machines(): inventions as { i, o owner, d design, b poses, seats: Map(part -> slot) } */
  constructor(out, { ground, inside, foes = null, machines = null }) {
    Object.assign(this, { out, ground, inside, foes, machines }); this.players = () => [];
    this.notes = []; this.doubles = []; this.next = 1; this.yards = new Map(); this.moments = new Map(); this.last = 0; this.acc = 0; this.sendAt = 0; this.memAt = 0;
  }
  state(p, ms) { return p.hours || (p.hours = { wax: WAX.max, at: ms, rest: 0, kept: null, mine: false, b: { n: 14, at: ms } }); }
  welcome(p, ms) { this.state(p, ms); this.out.tell(p, { t: 'hr', a: 'all', n: this.notes.map((n) => this.card(n)), e: this.doubles.map((d) => this.dbl(d, ms)), y: [...this.yards].map(([i, Y]) => [i, Y.rows()]), c: [...this.players()].filter((q) => q.hours && q.hours.mine).map((q) => q.slot) }); }
  card(n) { return { p: n.p, x: n.x, z: n.z, at: n.at }; }
  dbl(d, ms) { return { t: 'hr', a: 'dbl', e: d.id, p: d.owner, path: cm(d.path), s: d.shapes, at: ms, u: Math.round(d.t * 1000) }; }
  no(p, why, m) { this.out.tell(p, { t: 'hr', a: 'no', why, of: m.a }); return 0; }

  hear(p, m, ms) {
    if (typeof m.a !== 'string' || !Object.hasOwn(SAY, m.a)) return 10;
    const s = this.state(p, ms), b = s.b; b.n = Math.min(14, b.n + Math.max(0, ms - b.at) / 1000 * 6); b.at = ms;
    if (b.n < 1) return 0.5; b.n--;
    if ((p.dead || !p.here || p.away) && m.a !== 'mine' && m.a !== 'drop') return this.no(p, 'now', m);
    return SAY[m.a].call(this, p, m, s, ms) || 0;
  }
  /** Enough wax, and the bell has stopped humming? Then burn it. */
  burn(p, s, m, ms) {
    if (ms < s.rest) { this.no(p, 'rest', m); return false; }
    const w = waxNow(s, ms); if (w < WAX.cost) { this.no(p, 'wax', m); return false; }
    s.wax = w - WAX.cost; s.at = ms; s.rest = ms + WAX.rest; this.out.tell(p, { t: 'hr', a: 'wax', w: Math.round(s.wax), rest: WAX.rest }); return true;
  }
  /** Is this invention the player's to touch? Its owner is them, nobody (-1) or has said yes, and nobody else sits in it. */
  mayTouch(p, M) {
    for (const s of M.seats.values()) if (s !== p.slot) return false;
    if (M.o === p.slot || M.o === -1) return true;
    for (const q of this.players()) if (q.slot === M.o) return !!(q.hours && q.hours.mine); return false;
  }
  /** Does note n slow invention M? The games ask the same thing before they slow one. */
  slows(n, M) { for (const q of this.players()) if (q.slot === n.p) return this.mayTouch(q, M); return false; }
  yard(i) { let Y = this.yards.get(i); if (!Y) this.yards.set(i, Y = new Yard(YARDS[i])); return Y; }

  /** Called often, with the clock of the world in ms. */
  tick(ms) {
    const dt = Math.min(250, Math.max(0, ms - (this.last || ms))) / 1000; this.last = ms;
    const people = [...this.players()].filter((p) => p.here && !p.away && !p.dead);
    for (let i = this.notes.length - 1; i >= 0; i--) if (noteOver(this.notes[i], ms)) this.notes.splice(i, 1);
    if (this.foes) for (const n of this.notes) if (ms - (n.foeAt || 0) >= 400) { n.foeAt = ms; const o = noteAt(n, ms); if (o.s > 0.5) this.foes(o.x, o.z, NOTE.r, ms); }
    YARDS.forEach((d, i) => { const seen = people.some((p) => flat(p, d.x, d.z) < (this.yards.has(i) ? WAKE + 15 : WAKE)); if (seen) this.yard(i); else this.yards.delete(i); });
    this.acc = Math.min(this.acc + dt, 0.25);
    while (this.acc >= STEP) {
      this.acc -= STEP;
      for (const d of this.doubles) d.run(this.notes, ms, STEP);
      for (const [i, Y] of this.yards) {
        const D = this.doubles.filter((d) => Math.hypot(d.body.x[0] - Y.def.x, d.body.x[2] - Y.def.z) < 30);
        for (const d of D) Y.world.add(d.body);
        const was = Y.bells.map((b) => b.s), all = Y.step(ms, this.notes, people, D);
        for (const d of D) Y.world.remove(d.body);
        Y.bells.forEach((b, n) => { if (b.s > was[n]) this.out.near({ t: 'hr', a: 'bell', y: i, n }, Y.def.x, Y.def.z, SEE); });
        if (all) this.solved(i, Y, ms);
      }
      for (const d of this.doubles) if (d.body.goP) { d.body.x = d.body.goP; d.body.q = d.body.goQ; d.body.goP = null; d.body.turn(); }
    }
    for (let i = this.doubles.length - 1; i >= 0; i--) if (this.doubles[i].over) { this.out.cast({ t: 'hr', a: 'end', e: this.doubles[i].id }); this.doubles.splice(i, 1); }
    if (ms - this.sendAt >= TELL) {
      this.sendAt = ms;
      for (const [i, Y] of this.yards) {
        const was = Y.told || (Y.told = new Map()), r = Y.rows().filter((row) => { const k = row.join(); if (was.get(row[0]) === k) return false; was.set(row[0], k); return true; });
        if (r.length || ms - (Y.toldAt || 0) > 1000) { if (ms - (Y.fullAt || 0) > 2000) { Y.fullAt = ms; was.clear(); } Y.toldAt = ms; this.out.near({ t: 'hr', a: 'y', y: i, at: Math.round(ms), r, u: Math.round(Y.up * 100), b: Y.bells.map((b) => Math.round(b.s * 100)) }, Y.def.x, Y.def.z, SEE); }
      }
    }
    if (this.machines && ms - this.memAt >= 1000 / KEEP.hz) this.remember(ms);
    for (const p of people) { const k = p.hours && p.hours.kept; if (k && ms > k.until) { p.hours.kept = null; this.no(p, 'late', { a: 'keep' }); } }
  }
  /** Inventions tell the room where they are; their last seconds are written down here, not taken from anybody's word. */
  remember(ms) {
    this.memAt = ms; const seen = new Set();
    for (const M of this.machines()) {
      seen.add(M.i); let e = this.moments.get(M.i); if (!e || e.v !== M.v) this.moments.set(M.i, e = { v: M.v, mem: new Memory() });
      const b = M.b[0], l = e.mem.rows.at(-1), p = [b[0] / 100, b[1] / 100, b[2] / 100]; if (l && Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]) > 3) e.mem.cut();
      e.mem.note(p, [b[3] / 1000, b[4] / 1000, b[5] / 1000, b[6] / 1000]);
    }
    for (const i of this.moments.keys()) if (!seen.has(i)) this.moments.delete(i);
  }
  solved(i, Y, ms) {
    if (ms < Y.done) return; Y.done = ms + 8000;
    const who = [...this.players()].filter((p) => p.here && !p.away && !p.dead && flat(p, Y.def.x, Y.def.z) < 30);
    this.out.near({ t: 'hr', a: 'rung', y: i, p: who.map((p) => p.slot) }, Y.def.x, Y.def.z, SEE);
    for (const p of who) (this.out.pay || this.out.tell)(p, { t: 'hr', a: 'pay', y: i });
  }
  /** Somebody left: their notes stop with them, their doubles fold up. */
  leave(slot) { this.notes = this.notes.filter((n) => n.p !== slot); for (const d of this.doubles) if (d.owner === slot) d.t = 1e9; }
}
const SAY = {
  note(p, m, s, ms) {
    if (!num(m.x, -1e5, 1e5) || !num(m.z, -1e5, 1e5)) return 10;
    if (flat(p, m.x, m.z) > NOTE.reach + 2 || !this.inside(m.x, m.z)) return this.no(p, 'far', m);
    if (this.notes.some((n) => n.p === p.slot && !noteOver(n, ms))) return this.no(p, 'one', m);
    if (!this.burn(p, s, m, ms)) return 0;
    const n = { p: p.slot, x: Math.round(m.x * 100) / 100, z: Math.round(m.z * 100) / 100, at: Math.round(ms) }; this.notes.push(n); this.out.cast({ t: 'hr', a: 'note', ...this.card(n) }); return 0;
  },
  keep(p, m, s, ms) {
    if (!whole(m.i, 0, 1e9) || (m.k !== 'y' && m.k !== 'm')) return 10;
    let rows = null, shapes = null, at = null;
    if (m.k === 'y') {
      const Y = this.yards.get(m.i >> 5), o = Y && Y.things[m.i & 31]; if (!o) return this.no(p, 'gone', m);
      rows = o.mem.take(); at = o.body.x; shapes = o.kind === 'cart' ? cartShapes(Y, o) : outline(o.body);
      if (o.kind === 'cart') { const c = Y.things.find((t) => t.cart === o.cart && t.lead); rows = c.mem.take(); }
      // rows are poses of the body's middle; so is the outline
    } else {
      const M = this.machines && [...this.machines()].find((q) => q.i === m.i); if (!M) return this.no(p, 'gone', m);
      if (!this.mayTouch(p, M)) return this.no(p, 'ask', m);
      const e = this.moments.get(M.i); rows = e ? e.mem.take() : []; at = [M.b[0][0] / 100, 0, M.b[0][2] / 100]; shapes = machineShapes(M.d);
    }
    if (flat(p, at[0], at[2]) > KEEP.grab + 2) return this.no(p, 'far', m);
    if (rows.length < KEEP.least || farOf(rows) < KEEP.moved) return this.no(p, 'still', m);
    s.kept = { path: rows, shapes, until: ms + KEEP.hold };
    this.out.tell(p, { t: 'hr', a: 'kept', p: p.slot, k: m.k, i: m.i, path: cm(rows), s: shapes }); this.out.near({ t: 'hr', a: 'fold', p: p.slot, x: Math.round(at[0] * 100), y: Math.round(rows.at(-1)[1] * 100), z: Math.round(at[2] * 100) }, p.x, p.z, SEE); return 0;
  },
  hang(p, m, s, ms) {
    if (!whole(m.x, -1e7, 1e7) || !whole(m.y, -1e5, 1e5) || !whole(m.z, -1e7, 1e7) || !whole(m.r, -700, 700)) return 10;
    if (!s.kept) return this.no(p, 'none', m);
    const x = m.x / 100, y = m.y / 100, z = m.z / 100;
    if (flat(p, x, z) > KEEP.reach + 1.5 || y > p.y + KEEP.up + 0.6 || y < p.y - KEEP.down - 0.6) return this.no(p, 'far', m);
    const path = hangPath(s.kept.path, x, y, z, m.r / 100);
    if (!path.every((r) => this.inside(r[0], r[2]) && r[1] < Math.max(0, this.ground(r[0], r[2])) + KEEP.high)) return this.no(p, 'place', m);
    if (this.doubles.some((d) => d.owner === p.slot)) return this.no(p, 'one', m);
    if (this.doubles.length >= KEEP.all) return this.no(p, 'many', m);
    if (!this.burn(p, s, m, ms)) return 0;
    const d = new Double(this.next++, p.slot, path, s.kept.shapes, ms); s.kept = null; this.doubles.push(d); this.out.cast(this.dbl(d, ms)); return 0;
  },
  drop(p, m, s) { s.kept = null; return 0; },
  mine(p, m, s) { if (m.on !== 0 && m.on !== 1) return 5; s.mine = m.on === 1; this.out.cast({ t: 'hr', a: 'mine', p: p.slot, on: m.on }); return 0; },
  ring(p, m, s, ms) {
    if (!whole(m.y, 0, YARDS.length - 1) || !whole(m.n, 0, 3)) return 10;
    const Y = this.yards.get(m.y); if (!Y || !Y.reach(m.n, p)) return 0;
    Y.strike(Y.bells[m.n]); this.out.near({ t: 'hr', a: 'bell', y: m.y, n: m.n }, Y.def.x, Y.def.z, SEE);
    if (Y.bells.every((b) => b.s > 0)) this.solved(m.y, Y, ms); return 0;
  },
  push(p, m) {
    if (!whole(m.i, 0, 255) || !whole(m.r, -700, 700)) return 10;
    const Y = this.yards.get(m.i >> 5), o = Y && Y.things[m.i & 31]; if (!o || o.kind !== 'loose') return 0;
    const b = o.body; if (b.mass > 60 || Math.hypot(p.x - b.x[0], p.z - b.x[2]) > REACH || Math.abs(p.y - b.x[1]) > 1.6) return 0;
    const a = m.r / 100, dx = Math.sin(a), dz = Math.cos(a), v = b.v[0] * dx + b.v[2] * dz, add = Math.min(1.1, Math.max(0, 3.2 - v)); b.v[0] += dx * add; b.v[2] += dz * add; b.sleep = false; return 0;
  },
};
/** Every shape of an invention, as one stiff thing in the frame of its first part. */
const _shapes = new Map();
function rigid(bodies, base) {
  const out = [], o = base ? base.x : [0, 0, 0];
  for (const b of bodies) for (const r of outline(b)) { const p = b.point([r[4], r[5], r[6]]); out.push([...r.slice(0, 4), p[0] - o[0], p[1] - o[1], p[2] - o[2], ...r.slice(7)].map((v) => Math.round(v * 1000) / 1000)); }
  return out.slice(0, 24);
}
function machineShapes(d) { const k = JSON.stringify(d); let s = _shapes.get(k); if (!s) { const M = new Machine(new World({}), d, { still: true }); s = rigid(M.bodies, null); if (_shapes.size > 60) _shapes.clear(); _shapes.set(k, s); } return s; }
let _cart = null;
function cartShapes(Y, o) { if (!_cart) { const M = new Machine(new World({}), o.cart.d, { still: true }); _cart = rigid(M.bodies, M.bodies[0]); } return _cart; }

// ---- the room's side (server/rooms.mjs) ----
const refOf = (room) => room.hoursRef;
/** foes(room): how monsters of a room are slowed (server/hours.mjs). */
export function openHours(room, opts) { if (!room.hoursRef) { const r = room.hoursRef = new Referee(opts.out, opts); r.players = () => room.present(); } return room.hoursRef; }
export { refOf, lifeOf };
