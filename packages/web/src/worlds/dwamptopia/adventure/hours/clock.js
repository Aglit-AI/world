// hours/clock.js — bodies whose own clock can run slowly, the moments they leave behind, and one practice yard in motion (HOURS.md).
// Built on the solver of the inventions (src/worlds/dwamptopia/equipment/invent/physics.js), which stays as it is. Pure: the server and a game alone both run it.
import { World, Body, GRAV, STEP, rot, qMul, qInv, qNorm, qAxis, cross } from '../../equipment/invent/physics.js';
import { Machine } from '../../equipment/invent/machine.js';
import { build } from '../../equipment/invent/plans.js';
import { heightAt, normalAt } from '../../../../core.js';
import { KEEP, rateAt, poseAt, lifeOf } from './rules.js';
import { floorY, toWorld, toYard, inYard, BELL_R, SOUND, HALF } from './yards.js';

/** A solver in which every body may have its own `rate`: 1 is ordinary time, 0.2 a fifth of it. Speeds stay what they are; only the
 *  clock is slow, so a thing leaves slow time exactly as fast as it came in. */
export class HourWorld extends World {
  water(b) {                                                   // called for every moving body before the forces are used
    super.water(b); const k = b.rate; if (k === undefined || k >= 1) return;
    for (let i = 0; i < 3; i++) { b.f[i] *= k; b.t[i] *= k; }
    b.f[1] += (1 - k) * b.mass * GRAV;                         // step() adds the whole weight; give back what slow time does not feel
  }
  move(b) {
    const k = b.rate; if (k === undefined || k >= 1) { super.move(b); return; }
    for (let i = 0; i < 3; i++) { b.v[i] *= k; b.w[i] *= k; }
    super.move(b);
    for (let i = 0; i < 3; i++) { b.v[i] /= k; b.w[i] /= k; }
  }
}
/** Something that follows a given path and pushes others without being pushed. */
export function lead(b, p, q, dt) {
  for (let i = 0; i < 3; i++) b.v[i] = (p[i] - b.x[i]) / dt;
  const d = qMul(q, qInv(b.q)), s = d[3] < 0 ? -2 : 2; for (let i = 0; i < 3; i++) b.w[i] = d[i] * s / dt;
  b.goP = p.slice(0, 3); b.goQ = q.slice();
}
export function arrive(b) { if (b.goP) { b.x = b.goP; b.q = qNorm(b.goQ); b.goP = null; b.turn(); } }
/** How far the surface of a body is from a point (0 inside). */
export function gapTo(b, p) {
  let best = 1e9;
  for (const s of b.shapes) {
    const c = b.point(s.p), l = rot(qInv(qMul(b.q, s.q)), [p[0] - c[0], p[1] - c[1], p[2] - c[2]]);
    const o = s.box ? [0, 1, 2].map((i) => Math.max(0, Math.abs(l[i]) - s.box[i])) : s.cyl ? [Math.max(0, Math.hypot(l[0], l[2]) - s.cyl[0]), Math.max(0, Math.abs(l[1]) - s.cyl[1]), 0] : [Math.max(0, Math.hypot(...l) - s.ball), 0, 0];
    best = Math.min(best, Math.hypot(...o));
  }
  return best;
}
const r3 = (v) => Math.round(v * 1000) / 1000;
/** The outline of a body for others to draw and stand on: [kind, a, b, c, x, y, z, qx, qy, qz, qw] per shape. */
export const outline = (b) => b.shapes.slice(0, 24).map((s) => [...(s.box ? [0, ...s.box] : s.cyl ? [1, s.cyl[0], s.cyl[1], 0] : [2, s.ball, 0, 0]), ...s.p, ...s.q].map(r3));
export const fromOutline = (l) => l.map((r) => ({ ...(r[0] === 0 ? { box: [r[1], r[2], r[3]] } : r[0] === 1 ? { cyl: [r[1], r[2]] } : { ball: r[1] }), p: [r[4], r[5], r[6]], q: r.slice(7, 11), mass: 1, grip: 1.2 }));

/** The last KEEP.secs seconds of one thing, KEEP.hz rows a second. */
export class Memory {
  constructor() { this.rows = []; }
  cut() { this.rows.length = 0; }                               // it was put back somewhere: that jump is not a moment of its own
  note(p, q) { this.rows.push([p[0], p[1], p[2], q[0], q[1], q[2], q[3]]); if (this.rows.length > KEEP.secs * KEEP.hz + 1) this.rows.shift(); }
  take() { return this.rows.map((r) => r.slice()); }
}

/** A paper double: a path, a shape and its own clock. */
export class Double {
  constructor(id, owner, path, shapes, at) { this.id = id; this.owner = owner; this.path = path; this.shapes = shapes; this.at = at; this.t = 0; this.life = lifeOf(path); this.body = new Body(fromOutline(shapes), { fixed: true }); this.off = this.body.off; this._p = []; this.set(); this.rate = 1; }
  /** The body's middle for the pose of the path (whose rows are poses of the outline's own frame). */
  where(t) { const r = poseAt(this.path, t, this._p), q = [r[3], r[4], r[5], r[6]], o = rot(q, this.off); return { p: [r[0] - o[0], r[1] - o[1], r[2] - o[2]], q }; }
  set() { const w = this.where(this.t); this.body.x = w.p; this.body.q = w.q; this.body.turn(); }
  run(notes, ms, dt) { this.rate = rateAt(notes, this.body.x[0], this.body.x[2], ms); this.t += dt * this.rate; const w = this.where(this.t); lead(this.body, w.p, w.q, dt); }
  get over() { return this.t >= this.life; }
}

const CART = build('deck', [['wheel', 0, [1, 0, 0.9]], ['wheel', 0, [-1, 0, 0.9]], ['wheel', 0, [1, 0, -0.9]], ['wheel', 0, [-1, 0, -0.9]]]);
/** One yard. Things have fixed numbers: loose ones and carts first, then boards, then the door. */
export class Yard {
  constructor(def) {
    this.def = def; this.y0 = floorY(def); this.q0 = qAxis(0, 1, 0, def.yaw); this.things = []; this.bells = []; this.up = 0; this.done = 0; this.rung = false; this.k = 0;
    const g = (x, z) => (inYard(def, x, z) ? this.y0 : heightAt(x, z));
    this.world = new HourWorld({ ground: g, normal: (x, z, o) => { if (inYard(def, x, z)) { o.x = 0; o.y = 1; o.z = 0; } else normalAt(x, z, o); }, water: () => -Infinity });
    for (const s of def.stone || []) { const b = new Body([{ box: s.h, p: [0, 0, 0], mass: 1, grip: 0.9 }], { fixed: true }); b.place(this.out(s.p), this.turn(s.tilt || 0)); this.world.add(b); }
    for (const l of def.loose || []) this.thing({ ...l, kind: 'loose', body: this.world.add(new Body([{ ball: l.ball, cyl: l.cyl, box: l.box, p: [0, 0, 0], mass: l.mass, grip: 0.8 }])) });
    if (def.cart) { const c = def.cart, m = new Machine(this.world, CART, {}); for (const j of m.joints) j.j.torque = 0; m.bodies.forEach((b, i) => this.thing({ ...c, kind: 'cart', cart: m, body: b, lead: i === 0 })); }
    for (const k of def.kin || []) this.thing({ ...k, kind: 'kin', body: this.world.add(new Body([{ ball: k.ball, box: k.box, p: [0, 0, 0], mass: 1, grip: 1.2 }], { fixed: true })) });
    if (def.door) this.thing({ ...def.door, kind: 'door', body: this.world.add(new Body([{ box: def.door.box, p: [0, 0, 0], mass: 1 }], { fixed: true })) });
    for (const b of def.bells) this.bells.push({ ...b, w: this.out(b.p), s: 0, near: false });
    this.reset();
  }
  thing(o) { o.id = this.things.length; o.t = o.phase ? -o.phase : 0; o.mem = new Memory(); o.body.rate = 1; this.things.push(o); return o; }
  out(p) { const [x, z] = toWorld(this.def, p[0], p[2]); return [x, this.y0 + p[1], z]; }
  turn(a) { return a ? qMul(this.q0, qAxis(0, 0, 1, a)) : this.q0.slice(); }
  /** Back to its first place. */
  home(o) {
    if (o.kind === 'cart') { if (!o.lead) return; o.cart.stand({ p: this.out(o.p), q: qMul(this.turn(o.tilt), qAxis(0, 1, 0, Math.PI / 2)) }); const f = rot(this.turn(o.tilt), [o.push || 0, 0, 0]); for (const b of o.cart.all) b.v = f.slice(); for (const t of this.things) if (t.cart === o.cart) t.mem.cut(); }
    else { const b = o.body; b.x = this.out(o.p); b.q = this.q0.slice(); b.v = [0, 0, 0]; b.w = [0, 0, 0]; b.sleep = false; b.turn(); o.mem.cut(); }
  }
  reset() { for (const o of this.things) { o.t = o.phase ? -o.phase : 0; if (o.kind === 'loose' || o.kind === 'cart') this.home(o); else { const w = this.pose(o); o.body.x = w.p; o.body.q = w.q; o.body.turn(); o.mem.cut(); } } for (const b of this.bells) { b.s = 0; b.near = false; } this.up = 0; }
  pose(o) { if (o.kind === 'door') return { p: this.out([o.p[0], o.p[1] + this.up, o.p[2]]), q: this.q0.slice() }; const r = o.pose(Math.max(0, o.t)); return { p: this.out(r), q: this.turn(r[3]) }; }
  strike(b) { b.s = SOUND; this.struck = true; }

  /** One step of STEP seconds. people: [{ x, y, z }] · doubles near here. Returns true when all bells sound together for the first time. */
  step(ms, notes, people, doubles) {
    const W = this.world, dt = STEP; this.struck = false;
    let press = false; const pl = this.def.plate;
    if (pl) {
      const on = (x, y, z) => { const [a, b] = toYard(this.def, x, z); return Math.abs(a - pl.x) < pl.hx && Math.abs(b - pl.z) < pl.hz && y < this.y0 + 0.9 && y > this.y0 - 0.5; };
      press = people.some((p) => on(p.x, p.y, p.z)) || this.things.some((o) => o.kind !== 'door' && on(o.body.x[0], o.body.x[1] - 0.4, o.body.x[2])) || doubles.some((d) => on(d.body.x[0], d.body.x[1] - 0.4, d.body.x[2]));
    }
    this.press = press;
    for (const o of this.things) {
      const b = o.body, h = o.hub ? this.out([o.hub[0], 0, o.hub[1]]) : b.x, k = rateAt(notes, h[0], h[2], ms); b.rate = o.kind === 'cart' ? 1 : k; o.rate = k; o.t += dt * k;
      if (o.kind === 'door') { this.up = Math.max(0, Math.min(o.up, this.up + (press ? 1 : -1) * o.speed * dt * k)); const w = this.pose(o); lead(b, w.p, w.q, dt); }
      else if (o.kind === 'kin') { const w = this.pose(o); lead(b, w.p, w.q, dt); }
      else if (o.every && (o.kind === 'loose' || o.lead) && o.t >= o.every) { o.t -= o.every; this.home(o); }
      else if (o.phase && o.t < 0) this.home(o);                 // still waiting for its first turn
      else if (o.kind === 'loose' && !inYard(this.def, b.x[0], b.x[2]) && (o.lost = (o.lost || 0) + dt) > 6) { o.lost = 0; this.home(o); }
    }
    for (const o of this.things) if (o.lead) { let k = 1; for (const t of this.things) if (t.cart === o.cart) k = Math.min(k, t.rate); for (const t of this.things) if (t.cart === o.cart) t.body.rate = k; }   // one clock for the whole cart
    W.step();
    for (const b of W.bodies) arrive(b);
    // whatever touches a bell while moving makes it sound
    for (const bell of this.bells) {
      bell.s = Math.max(0, bell.s - dt * rateAt(notes, bell.w[0], bell.w[2], ms));
      let near = false;
      for (const b of [...this.things.map((o) => o.body), ...doubles.map((d) => d.body)]) { if (Math.hypot(b.x[0] - bell.w[0], b.x[1] - bell.w[1], b.x[2] - bell.w[2]) > b.reach + BELL_R + 0.2) continue; if (gapTo(b, bell.w) < BELL_R + 0.05) { near = true; if (!bell.near && Math.hypot(...b.v) > 0.5) this.strike(bell); } }
      bell.near = near;
    }
    if (++this.k % Math.round(1 / STEP / KEEP.hz) === 0) for (const o of this.things) { const b = o.body; if (o.phase && o.t < 0) continue; o.mem.note(b.x, b.q); }
    return this.struck && this.bells.every((b) => b.s > 0);
  }
  /** May somebody standing at p reach bell n with a hand? */
  reach(n, p) {
    const b = this.bells[n]; if (!b || Math.hypot(p.x - b.w[0], p.z - b.w[2]) > 2.2 || Math.abs(p.y - (b.w[1] - 1.1)) > 0.8) return false;
    if (b.room) { const [x, z] = toYard(this.def, p.x, p.z); return x > b.room[0] && x < b.room[1] && z > b.room[2] && z < b.room[3]; } return true;
  }
  rows() { return this.things.map((o) => { const b = o.body; return [o.id, ...b.x.map((v) => Math.round(v * 100)), ...b.q.map((v) => Math.round(v * 1000))]; }); }
}
export { HALF, cross };
