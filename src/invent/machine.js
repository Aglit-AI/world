// invent/machine.js — a design brought to life in the solver: its bodies, joints, powered parts and lamp oil (INVENT.md). Pure.
// The one who drives (or last touched) an invention runs it here; everybody else shows it as `still`, moved by what they are told.
import { Body, GRAV, rot, cross, dot, qMul, qInv } from './physics.js';
import { PARTS } from './parts.js';
import { bodiesOf, posOf, rotOf } from './design.js';

const FILL = 5, FILL_LAMP = 18, CEIL = 34, REST_T = 0.8, RIDER = 18, HOOK = 0.16;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
let groups = 1;

export class Machine {
  /** at: { p, q } of the first part's frame, or poses: a list from poses(). still: shown only. */
  constructor(world, d, { at = null, poses = null, still = false, oil = 1 } = {}) {
    this.world = world; this.d = d; this.still = still; this.group = groups++;
    const { at: of, n, links } = bodiesOf(d); this.of = of; this.links = links;
    this.org = Array.from({ length: n }, () => [0, 0, 0]);
    for (const [, b, part, up] of links) if (up >= 0) this.org[b] = posOf(d[part]);
    this.pos = d.map(posOf); this.rot = d.map(rotOf);
    const lists = Array.from({ length: n }, () => []);
    d.forEach((r, i) => { const s = PARTS[r[0]], b = of[i]; lists[b].push({ box: s.box, cyl: s.cyl, ball: s.ball, mass: s.mass, float: s.float, grip: s.grip, p: sub(this.pos[i], this.org[b]), q: this.rot[i], part: i }); });
    this.bodies = lists.map((l) => new Body(l, { group: this.group, fixed: still }));
    // which way is ahead and up: the first seat with a bell-pull says so
    const h = d.findIndex((r) => PARTS[r[0]].helm); this.helm = h;
    this.up = h >= 0 ? rot(this.rot[h], [0, 1, 0]) : [0, 1, 0]; this.fwd = h >= 0 ? rot(this.rot[h], [0, 0, 1]) : [0, 0, 1];
    this.right = cross(this.fwd, this.up);
    this.store = 0; for (const r of d) this.store += PARTS[r[0]].store || 0;
    this.oil = clamp(oil, 0, 1) * this.store; this.heat = 0; this.beat = 0; this.calm = 0; this.using = 0; this.riders = new Map(); this.bellK = 0; this.dry = false;
    this.ctl = { go: 0, turn: 0, up: 0, swing: 0, hop: false, on: false };
    this.hooks = []; this.joints = [];
    d.forEach((r, i) => { const s = PARTS[r[0]]; if (s.cord) this.hooks.push({ part: i, len: s.cord[0], min: s.cord[0], max: s.cord[1], body: new Body([{ ball: HOOK, mass: 6, float: 3, p: [0, 0, 0] }], { group: this.group, fixed: still }), rope: null, held: null, grip: null }); });
    this.all = this.bodies.concat(this.hooks.map((k) => k.body));
    if (poses) this.setPoses(poses); else this.stand(at || { p: [0, 0, 0], q: [0, 0, 0, 1] });
    for (const b of this.all) world.add(b);
    if (!still) this.wire();
  }
  wire() {
    const W = this.world, wheels = this.links.filter(([, , i]) => PARTS[this.d[i][0]].joint === 'wheel').map(([, , i]) => dot(this.pos[i], this.fwd)), mid = wheels.length ? (Math.min(...wheels) + Math.max(...wheels)) / 2 : 0;
    for (const [a, b, i, up] of this.links) {
      const s = PARTS[this.d[i][0]], y = rot(this.rot[i], [0, 1, 0]), A = this.bodies[a], B = this.bodies[b], o = { pa: sub(this.pos[i], this.org[a]), pb: sub(this.pos[i], this.org[b]) };
      if (s.joint === 'slide') {
        const away = up >= 0 ? dot(y, sub(this.pos[i], this.pos[up])) : -dot(y, this.pos[this.d.findIndex((r) => r[1] === 0)] || y), ax = away < 0 ? y.map((v) => -v) : y;
        const j = W.join('slide', A, B, { ...o, ax, hertz: 3.2, zeta: 0.45, room: 0.16 }); this.joints.push({ j, i, s, kind: 'pad', kick: 0 });
      } else {
        const j = W.join('hinge', A, B, { ...o, ax: y, bx: y, up: this.up }), along = dot(this.pos[i], this.fwd) - mid;
        this.joints.push({ j, i, s, kind: s.joint, sense: dot(y, cross(this.up, this.fwd)), front: along > 0.2, side: Math.sign(Math.round(dot(this.pos[i], this.right) * 20)) });
      }
    }
    this.steers = this.joints.some((k) => k.kind === 'wheel' && k.front);
    for (const k of this.hooks) { const b = this.bodies[this.of[k.part]]; k.rope = W.join('rope', b, k.body, { pa: sub(add(this.pos[k.part], rot(this.rot[k.part], [0, -0.22, 0])), this.org[this.of[k.part]]), pb: [0, 0, 0], ax: [0, 1, 0], len: k.len }); }
  }
  free() { this.letGo(); for (const b of this.all) this.world.remove(b); }

  // ---- where it is ----
  stand({ p, q }) {
    this.bodies.forEach((b, i) => { b.place(add(p, rot(q, this.org[i])), q); b.v = [0, 0, 0]; b.w = [0, 0, 0]; });
    for (const k of this.hooks) { const c = add(p, rot(q, this.pos[k.part])); k.body.place([c[0], c[1] - 0.22 - k.len, c[2]], [0, 0, 0, 1]); k.body.v = [0, 0, 0]; }
    this.wake();
  }
  poses() { return this.all.map((b) => { const o = b.origin(); return [Math.round(o[0] * 100), Math.round(o[1] * 100), Math.round(o[2] * 100), ...b.q.map((v) => Math.round(v * 1000))].map((v) => v || 0); }); }
  setPoses(l) { this.all.forEach((b, i) => { const r = l[i]; if (r) b.place([r[0] / 100, r[1] / 100, r[2] / 100], [r[3], r[4], r[5], r[6]]); }); for (const k of this.hooks) { const c = this.point(k.part, [0, -0.22, 0]); k.len = clamp(Math.hypot(...sub(k.body.x, c)), k.min, k.max); if (k.rope) k.rope.len = k.len; } }
  /** A point of part i (in its own frame) in the world, and a direction. */
  point(i, v) { const b = this.of[i]; return this.bodies[b].at(add(sub(this.pos[i], this.org[b]), rot(this.rot[i], v))); }
  way(i, v) { return rot(this.bodies[this.of[i]].q, rot(this.rot[i], v)); }
  turnOf(i) { return qMul(this.bodies[this.of[i]].q, this.rot[i]); }
  /** The first part's frame. */
  get root() { const b = this.bodies[0]; return { p: b.at([0, 0, 0]), q: b.q.slice() }; }
  get mid() { return this.bodies[this.of[Math.max(0, this.helm)]].x; }
  get speed() { return this.bodies[this.of[Math.max(0, this.helm)]].speed; }
  /** Heading of the invention on the map. */
  get yaw() { const b = this.bodies[this.of[Math.max(0, this.helm)]], f = rot(b.q, this.fwd); return Math.atan2(f[0], f[2]); }
  get asleep() { return this.bodies[0].sleep; }
  wake() { this.calm = 0; for (const b of this.all) { b.sleep = false; b.wake = false; } }
  rest() { for (const b of this.all) { b.sleep = true; b.v = [0, 0, 0]; b.w = [0, 0, 0]; b.turn(); } for (const j of this.world.joints) if (j.a.group === this.group) j.lam.length = 0; }

  // ---- the bell on the cord ----
  /** Ring the bell: take hold of the nearest thing under it, or let go. Returns the body it holds now, or null. */
  ring() {
    this.wake();
    if (this.hooks.some((k) => k.held)) { this.letGo(); return null; }
    let got = null;
    for (const k of this.hooks) {
      let best = null, bd = 0.6;
      for (const b of this.world.bodies) { if (b.group === this.group || b.fixed || b.mass > 130) continue; if (Math.hypot(...sub(b.x, k.body.x)) > b.reach + 1.2) continue; for (const s of b.shapes) { const c = b.point(s.p), l = rot(qInv(qMul(b.q, s.q)), sub(k.body.x, c)), o = s.box ? s.box.map((h, i) => Math.max(0, Math.abs(l[i]) - h)) : [Math.max(0, Math.hypot(...l) - s.r)], d = Math.hypot(...o) - HOOK; if (d < bd) { bd = d; best = b; } } }
      if (!best) continue;
      best.sleep = false; best.wake = true; k.held = best; got = best; const o = sub(k.body.x, best.x), R = qInv(best.q);
      k.grip = this.world.join('point', k.body, best, { pa: [0, 0, 0], pb: sub(rot(R, o), best.off), ax: [0, 1, 0] });
    }
    return got;
  }
  letGo() { for (const k of this.hooks) { if (k.grip) this.world.unjoin(k.grip); k.grip = null; k.held = null; } }

  // ---- one step of 1/60 s ----
  /** env: { ground(x, z), lamp: true near a lit Waylamp }. Returns what is running, for sound and looks. */
  drive(dt, env) {
    const c = this.ctl, on = c.on, d = this.d, B = this.bodies;
    if (this.all.some((b) => b.wake)) this.wake();
    if (on || this.riders.size) { if (this.asleep) this.wake(); this.calm = 0; }
    if (this.asleep) { this.oil = Math.min(this.store, this.oil + (env.lamp ? FILL_LAMP : FILL) * dt); this.using = 0; return; }
    if (this.dry && this.oil > this.store * 0.35) this.dry = false;
    const live = on && this.oil > 0 && !this.dry, go = live ? clamp(c.go, -1, 1) : 0, turn = on ? clamp(c.turn, -1, 1) : 0;
    const swing = !!c.swing, steer = swing ? 0 : turn; let use = 0;
    this.heat = clamp(this.heat + (live ? (c.up > 0 ? 0.7 : c.up < 0 ? -0.9 : -0.03) : -0.35) * dt, 0, 1);
    this.beat += dt * (go ? 8.5 : 1.2);
    const nose = go && this.helm >= 0 ? rot(B[this.of[this.helm]].q, this.fwd)[1] * Math.sign(go) : 0, dig = 1 + 1.8 * clamp((nose - 0.25) / 0.3, 0, 1);      // uphill the slimes push harder
    for (const k of this.joints) {
      const j = k.j;
      if (k.kind === 'wheel') {
        const want = k.front ? -steer * 0.5 : 0; j.steer += clamp(want - j.steer, -2.2 * dt, 2.2 * dt);
        if (k.s.torque && live && (go || (steer && !this.steers))) { const v = this.steers ? go : clamp(go + (go < 0 ? -1 : 1) * steer * -k.side * 0.55, -1, 1); j.speed = v * k.sense * k.s.spin; j.torque = dig * k.s.torque * (this.steers || Math.abs(v) > 0.1 ? 1 : 0.4); use += k.s.use * Math.abs(v); } else { j.speed = 0; j.torque = on ? (go ? 0.4 : 7) : 45; }
      } else if (k.kind === 'turn') { j.speed = live && swing ? -turn * k.s.spin * Math.sign(dot(j.ax, this.up) || 1) : 0; j.torque = k.s.torque; if (j.speed) use += k.s.use; }
      else { if (c.hop && live && k.kick <= 0) k.kick = 0.55; k.kick -= dt; const up = k.kick > 0.33; j.hertz = up ? 9 : 3.2; j.rest = up ? 0.16 : 0; }
    }
    c.hop = false;
    for (let i = 0; i < d.length; i++) {
      const s = PARTS[d[i][0]], b = B[this.of[i]];
      if (s.push && go) { const p = this.point(i, [0, 0, 0]), f = this.way(i, [0, 0, 1]), v = dot(b.velAt(p), f) * Math.sign(go), k = s.push * (go < 0 ? 0.6 : 1) * (0.72 + 0.28 * Math.sin(this.beat + i)) * clamp(1.15 - v / 13, 0, 1) * go; b.push([f[0] * k, f[1] * k, f[2] * k], p); use += s.use * Math.abs(go); }
      else if (s.lift && this.heat > 0) { const p = this.point(i, [0, 0.25, 0]), h = p[1] - Math.max(0, env.ground(p[0], p[2])); b.push([0, s.lift * GRAV * this.heat * clamp((CEIL - h) / 9, 0, 1), 0], p); if (live) use += s.use * this.heat; }
      else if (s.sail) this.plate(b, i, [0, 1, 0], s.sail, 0.11);
      else if (s.yaw) { this.plate(b, i, [1, 0, 0], 9, 0); if (steer) { const u = rot(b.q, this.up), k = -steer * s.yaw * (0.4 + Math.min(1, b.speed / 6)); b.t[0] += u[0] * k; b.t[1] += u[1] * k; b.t[2] += u[2] * k; } }
      else if (s.helm && on) this.plumb(b, i === this.helm ? steer : 0);
    }
    for (const k of this.hooks) { if (live && c.up) { const far = Math.hypot(...sub(k.body.x, this.point(k.part, [0, -0.22, 0]))); k.len = clamp(k.len - c.up * 1.6 * dt, k.min, Math.min(k.max, Math.max(k.min, far + 0.25))); use += PARTS[d[k.part][0]].use; } k.rope.len = k.len; }
    for (const i of this.riders.keys()) { const b = B[this.of[i]]; b.push([0, -RIDER * GRAV, 0], this.point(i, [0, PARTS[d[i][0]].seat, 0])); }
    this.using = use;
    if (use) { this.oil = Math.max(0, this.oil - use * dt); if (!this.oil) this.dry = true; } else this.oil = Math.min(this.store, this.oil + (env.lamp ? FILL_LAMP : FILL) * dt);
    // nothing moved for a while: sleep until something happens
    let fast = 0; for (const b of this.all) fast = Math.max(fast, b.speed + Math.hypot(...b.w) * 0.4);
    this.calm = fast < 0.09 && !on && this.heat < 0.01 ? this.calm + dt : 0; if (this.calm > REST_T) this.rest();
  }
  /** A flat thing in the wind pushes against the air it runs into; `lean` makes a wing carry even when it lies level. */
  plate(b, i, n0, k, lean) {
    const p = this.point(i, [0, 0, 0]), n = this.way(i, n0), v = b.velAt(p), s = Math.hypot(...v); if (s < 0.3) return;
    let a = dot(v, n); if (lean) { const f = rot(b.q, this.fwd), side = n[1] < 0 ? 1 : -1; a += side * Math.max(0, dot(v, f)) * lean; }
    const F = clamp(-a * s * k, -720, 720); b.push([n[0] * F, n[1] * F, n[2] * F], p);
  }
  /** The plumb bell in the seat: pulls it upright, and gives a little steering where no wheel does. */
  plumb(b, steer) {
    const u = rot(b.q, this.up), e = cross(u, [0, 1, 0]), w = b.w, k = 420, c = 60; b.t[0] += e[0] * k - w[0] * c; b.t[2] += e[2] * k - w[2] * c;
    if (steer && !b.touch) b.t[1] += -steer * 90; if (!b.touch) b.t[1] -= w[1] * 25;
  }
}
