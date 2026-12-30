// invent/physics.js — the solver under every invention (INVENT.md). Pure JS: no three.js, no DOM, runs in node.
// Rigid bodies made of boxes, cylinders and balls; ground, walls, water; joints: point, hinge (with motor), slide (spring), rope.
// Fixed step of 1/60 s cut into 4 smaller ones. Every contact and joint is a "row": one direction in which two bodies push on each
// other. Rows are softened so that a strained joint gives a little instead of exploding.
// Ground and water come from outside: env = { ground(x,z), normal(x,z,out), water(x,z) -> surface height or -Infinity, walls(x,z,r,out) }.
export const STEP = 1 / 60, SUBS = 4, GRAV = 12;
export const MAX_V = 16, MAX_W = 26;              // m/s and rad/s; the server allows a little more (referee.js)
const H = STEP / SUBS, MARGIN = 0.06, PUSH = 3, MAX_ROWS = 1400, WALL_H = 3.2;

// ---- small vector and quaternion helpers (arrays [x,y,z,w]) ----
export const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qInv = (q) => [-q[0], -q[1], -q[2], q[3]];
export const qNorm = (q) => { const l = Math.hypot(q[0], q[1], q[2], q[3]); return l > 1e-9 ? [q[0] / l, q[1] / l, q[2] / l, q[3] / l] : [0, 0, 0, 1]; };
export const qAxis = (x, y, z, a) => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; };
export function rot(q, v) {
  const x = q[0], y = q[1], z = q[2], w = q[3], tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
}
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** The shortest turn that takes unit vector a to unit vector b. */
export function qBetween(a, b) {
  const d = dot(a, b);
  if (d < -0.99999) { const s = Math.abs(a[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], c = cross(a, s), l = Math.hypot(...c); return [c[0] / l, c[1] / l, c[2] / l, 0]; }
  const c = cross(a, b); return qNorm([c[0], c[1], c[2], 1 + d]);
}
/** Any two directions square to n and to each other. */
function sides(n) { const s = Math.abs(n[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0], a = cross(n, s), l = Math.hypot(a[0], a[1], a[2]); a[0] /= l; a[1] /= l; a[2] /= l; return [a, cross(n, a)]; }
const soft = (hertz, zeta) => { const o = 2 * Math.PI * hertz, a1 = 2 * zeta + H * o, a2 = H * o * a1, a3 = 1 / (1 + a2); return { rate: o / a1, mass: a2 * a3, imp: a3 }; };
const FIRM = soft(60, 2), GROUND = soft(30, 5);

let uid = 1;
const RIM = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
/** Points of a shape that can touch something, in the shape's own frame. */
function cornersOf(s) {
  const out = [];
  if (s.box) {
    const [x, y, z] = s.box;
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) out.push([a * x, b * y, c * z]);
    if (x > 0.5 && z > 0.8) for (const b of [-1, 1]) out.push([0, b * y, 0]);                                  // the middle of a deck, over a bump
    if (z > 0.8) for (const a of [-1, 1]) for (const b of [-1, 1]) out.push([a * x, b * y, 0]);
    if (x > 0.7) for (const b of [-1, 1]) for (const c of [-1, 1]) out.push([0, b * y, c * z]);
  } else if (s.cyl) for (const h of [-1, 1]) for (const [c, n] of RIM) out.push([c * s.cyl[0], h * s.cyl[1], n * s.cyl[0]]);
  return out;
}
const reachOf = (s) => (s.box ? Math.hypot(...s.box) : s.cyl ? Math.hypot(...s.cyl) : s.ball);
/** Moments of a solid shape about its own middle. */
function momentOf(s, m) {
  if (s.box) { const [x, y, z] = s.box; return [m / 3 * (y * y + z * z), m / 3 * (x * x + z * z), m / 3 * (x * x + y * y)]; }
  if (s.cyl) { const [r, h] = s.cyl, a = m * (r * r / 4 + h * h / 3); return [a, m * r * r / 2, a]; }
  const a = 0.4 * m * s.ball * s.ball; return [a, a, a];
}
function invert(m) {
  const [a, b, c, d, e, f] = m;                      // xx yy zz xy xz yz
  const A = b * c - f * f, B = e * f - d * c, C = d * f - b * e, det = a * A + d * B + e * C || 1e-9;
  return [A / det, (a * c - e * e) / det, (a * b - d * d) / det, B / det, C / det, (d * e - a * f) / det];
}

export class Body {
  /** shapes: [{ box:[hx,hy,hz] | cyl:[radius, half height] (axis y) | ball: r, p:[x,y,z], q:[x,y,z,w], mass, float, grip }] in the maker's frame.
   *  The body keeps `off`: where that frame's origin lies from the middle of mass. */
  constructor(shapes, { group = 0, fixed = false } = {}) {
    this.id = uid++; this.group = group; this.fixed = fixed; this.mass = 0;
    const c = [0, 0, 0];
    for (const s of shapes) { this.mass += s.mass; for (let i = 0; i < 3; i++) c[i] += s.p[i] * s.mass; }
    for (let i = 0; i < 3; i++) c[i] /= this.mass;
    this.off = [-c[0], -c[1], -c[2]]; this.reach = 0;
    const I = [0, 0, 0, 0, 0, 0];
    this.shapes = shapes.map((s) => {
      const p = [s.p[0] - c[0], s.p[1] - c[1], s.p[2] - c[2]], q = s.q || [0, 0, 0, 1], mo = momentOf(s, s.mass);
      const ax = [rot(q, [1, 0, 0]), rot(q, [0, 1, 0]), rot(q, [0, 0, 1])];
      for (let k = 0; k < 3; k++) { const v = ax[k]; I[0] += mo[k] * v[0] * v[0]; I[1] += mo[k] * v[1] * v[1]; I[2] += mo[k] * v[2] * v[2]; I[3] += mo[k] * v[0] * v[1]; I[4] += mo[k] * v[0] * v[2]; I[5] += mo[k] * v[1] * v[2]; }
      const m = s.mass; I[0] += m * (p[1] * p[1] + p[2] * p[2]); I[1] += m * (p[0] * p[0] + p[2] * p[2]); I[2] += m * (p[0] * p[0] + p[1] * p[1]); I[3] -= m * p[0] * p[1]; I[4] -= m * p[0] * p[2]; I[5] -= m * p[1] * p[2];
      const r = reachOf(s); this.reach = Math.max(this.reach, Math.hypot(...p) + r);
      const pts = cornersOf(s).map((v) => { const w = rot(q, v); return [w[0] + p[0], w[1] + p[1], w[2] + p[2]]; });
      return { ...s, p, q, r, pts, uid: uid++, wp: [0, 0, 0], wq: [0, 0, 0, 1], grip: s.grip === undefined ? 0.7 : s.grip };
    });
    this.im = fixed ? 0 : 1 / this.mass; this.Ii = invert(I);
    this.x = [0, 0, 0]; this.q = [0, 0, 0, 1]; this.v = [0, 0, 0]; this.w = [0, 0, 0]; this.f = [0, 0, 0]; this.t = [0, 0, 0];
    this.R = new Float64Array(9); this.J = new Float64Array(9); this.dx = [0, 0, 0]; this.da = [0, 0, 0];
    this.wet = 0; this.touch = 0; this.sleep = false; this.good = null;
  }
  /** Put the maker's frame at p, q. */
  place(p, q) { this.q = qNorm(q); const o = rot(this.q, this.off); this.x = [p[0] - o[0], p[1] - o[1], p[2] - o[2]]; this.turn(); }
  /** Where the maker's frame is now. */
  origin() { const o = rot(this.q, this.off); return [this.x[0] + o[0], this.x[1] + o[1], this.x[2] + o[2]]; }
  /** A point of the maker's frame in the world. */
  at(p) { const o = rot(this.q, [p[0] + this.off[0], p[1] + this.off[1], p[2] + this.off[2]]); return [this.x[0] + o[0], this.x[1] + o[1], this.x[2] + o[2]]; }
  velAt(p) { const r = [p[0] - this.x[0], p[1] - this.x[1], p[2] - this.x[2]], c = cross(this.w, r); return [this.v[0] + c[0], this.v[1] + c[1], this.v[2] + c[2]]; }
  /** Push with force F (newtons, for this step) at world point p. */
  push(F, p) { const f = this.f, t = this.t; f[0] += F[0]; f[1] += F[1]; f[2] += F[2]; if (p) { const c = cross([p[0] - this.x[0], p[1] - this.x[1], p[2] - this.x[2]], F); t[0] += c[0]; t[1] += c[1]; t[2] += c[2]; } }
  turn() {
    const [x, y, z, w] = this.q, R = this.R, I = this.Ii, J = this.J;
    R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - z * w); R[2] = 2 * (x * z + y * w);
    R[3] = 2 * (x * y + z * w); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - x * w);
    R[6] = 2 * (x * z - y * w); R[7] = 2 * (y * z + x * w); R[8] = 1 - 2 * (x * x + y * y);
    if (this.fixed) { J.fill(0); return; }
    for (let i = 0; i < 3; i++) {
      const a = R[i * 3], b = R[i * 3 + 1], c = R[i * 3 + 2], u = a * I[0] + b * I[3] + c * I[4], v = a * I[3] + b * I[1] + c * I[5], s = a * I[4] + b * I[5] + c * I[2];
      for (let j = 0; j < 3; j++) J[i * 3 + j] = u * R[j * 3] + v * R[j * 3 + 1] + s * R[j * 3 + 2];
    }
  }
  spin(v) { const J = this.J; return [J[0] * v[0] + J[1] * v[1] + J[2] * v[2], J[3] * v[0] + J[4] * v[1] + J[5] * v[2], J[6] * v[0] + J[7] * v[1] + J[8] * v[2]]; }
  point(p) { const R = this.R; return [this.x[0] + R[0] * p[0] + R[1] * p[1] + R[2] * p[2], this.x[1] + R[3] * p[0] + R[4] * p[1] + R[5] * p[2], this.x[2] + R[6] * p[0] + R[7] * p[1] + R[8] * p[2]]; }
  dir(p) { const R = this.R; return [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]]; }
  get speed() { return Math.hypot(...this.v); }
}

/** One row. l: direction (pushes b forward, a back) · ra, rb: from each body's middle to the point · C: how far off now. */
function row(a, b, l, ra, rb, C, o) {
  const aa = ra ? cross(l, ra) : [0, 0, 0], ab = rb ? cross(rb, l) : [0, 0, 0];         // -(ra × l) = l × ra
  return finish({ a, b, l, aa, ab, C }, o);
}
/** A row that only turns: b by +t, a by -t. */
const twist = (a, b, t, C, o) => finish({ a, b, l: [0, 0, 0], aa: [-t[0], -t[1], -t[2]], ab: t, C }, o);
function finish(r, o) {
  r.ia = r.a ? r.a.spin(r.aa) : null; r.ib = r.b.spin(r.ab);
  const ll = dot(r.l, r.l), k = ll * ((r.a ? r.a.im : 0) + r.b.im) + (r.a ? dot(r.aa, r.ia) : 0) + dot(r.ab, r.ib);
  r.m = k > 1e-12 ? 1 / k : 0; r.lam = 0; r.lo = -Infinity; r.hi = Infinity; r.kind = 0; r.want = 0; r.soft = FIRM; r.mu = 0; r.n = null; r.keep = null; r.key = 0;
  return Object.assign(r, o);
}
const HOLD = 0, TOUCH = 1, MOTOR = 2, SPRING = 3, RUB = 4;
function apply(r, L) {
  const b = r.b, a = r.a, l = r.l;
  if (a && a.im) { const k = L * a.im; a.v[0] -= l[0] * k; a.v[1] -= l[1] * k; a.v[2] -= l[2] * k; const i = r.ia; a.w[0] += i[0] * L; a.w[1] += i[1] * L; a.w[2] += i[2] * L; }
  if (b.im) { const k = L * b.im; b.v[0] += l[0] * k; b.v[1] += l[1] * k; b.v[2] += l[2] * k; const i = r.ib; b.w[0] += i[0] * L; b.w[1] += i[1] * L; b.w[2] += i[2] * L; }
}
function solve(r, useBias) {
  const a = r.a, b = r.b, l = r.l;
  let cd = dot(l, b.v) + dot(r.ab, b.w), C = r.C;
  if (a) cd += dot(r.aa, a.w) - dot(l, a.v);
  let bias = 0, ms = 1, is = 0, lo = r.lo, hi = r.hi;
  if (r.kind === RUB) { const f = r.mu * r.n.lam; lo = -f; hi = f; }
  else if (r.kind === MOTOR) bias = -r.want;
  else {
    if (r.kind === SPRING && !useBias) return;
    C += dot(l, b.dx) + dot(r.ab, b.da); if (a) C += dot(r.aa, a.da) - dot(l, a.dx);
    if (r.kind === TOUCH && C > 0) bias = C / H;
    else if (useBias) { bias = r.soft.rate * C; if (r.kind === TOUCH) bias = Math.max(bias, -r.push); ms = r.soft.mass; is = r.soft.imp; }
  }
  const was = r.lam;
  let L = was - r.m * ms * (cd + bias) - is * was;
  L = L < lo ? lo : L > hi ? hi : L; r.lam = L;
  if (L !== was) apply(r, L - was);
}

/** A shape's own directions in the world: a box's three, a cylinder's one. */
function axesOf(b, s) { const q = (v) => b.dir(rot(s.q, v)); return s.box ? { list: [q([1, 0, 0]), q([0, 1, 0]), q([0, 0, 1])], round: false } : { list: [q([0, 1, 0])], round: true }; }
/** From a cylinder's axis straight towards the other shape. */
function around(ax, d) { const k = dot(ax, d), v = [d[0] - ax[0] * k, d[1] - ax[1] * k, d[2] - ax[2] * k], l = Math.hypot(...v); return l > 0.02 ? [v[0] / l, v[1] / l, v[2] / l] : null; }
/** Half the length of a shape along x. */
function extent(s, A, x) { if (s.box) return Math.abs(dot(A.list[0], x)) * s.box[0] + Math.abs(dot(A.list[1], x)) * s.box[1] + Math.abs(dot(A.list[2], x)) * s.box[2]; const k = Math.abs(dot(A.list[0], x)); return k * s.cyl[1] + Math.sqrt(Math.max(0, 1 - k * k)) * s.cyl[0]; }
function within(s, A, c, p) { const d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], e = 0.025; if (s.box) return A.list.every((x, i) => Math.abs(dot(x, d)) < s.box[i] + e); const k = dot(A.list[0], d); return Math.abs(k) < s.cyl[1] + e && Math.hypot(d[0] - A.list[0][0] * k, d[1] - A.list[0][1] * k, d[2] - A.list[0][2] * k) < s.cyl[0] + e; }

export class World {
  constructor(env) { this.env = env; this.bodies = []; this.joints = []; this.warm = new Map(); this.rows = []; this.acc = 0; this._n = { x: 0, y: 1, z: 0 }; this._w = { x: 0, z: 0, hit: false }; this.hits = []; }
  add(b) { this.bodies.push(b); return b; }
  remove(b) { const i = this.bodies.indexOf(b); if (i >= 0) this.bodies.splice(i, 1); this.joints = this.joints.filter((j) => j.a !== b && j.b !== b); }
  /** type 'point' | 'hinge' | 'slide' | 'rope'. pa, pb: anchor in each maker's frame · ax: axis in a's frame, bx: the same in b's.
   *  hinge: speed + torque (motor), steer (radians the axis is turned about `up`) · slide: rest, hertz, zeta, room · rope: len */
  join(type, a, b, o) {
    const j = { type, a, b, pa: o.pa.map((v, i) => v + a.off[i]), pb: o.pb.map((v, i) => v + b.off[i]), ax: o.ax, bx: o.bx || o.ax, up: o.up || null, rel: o.rel || null, speed: 0, torque: 0, steer: 0, rest: 0, hertz: o.hertz || 3, zeta: o.zeta || 0.5, room: o.room || 0.25, len: o.len || 1, max: o.max || Infinity, lam: [] };
    this.joints.push(j); return j;
  }
  unjoin(j) { const i = this.joints.indexOf(j); if (i >= 0) this.joints.splice(i, 1); }

  /** Run whole steps for dt seconds (at most 3; time left over beyond that is dropped). before(): called ahead of every step. */
  run(dt, before) { this.acc = Math.min(this.acc + dt, STEP * 3.01); let n = 0; while (this.acc >= STEP) { this.acc -= STEP; if (before) before(STEP); this.step(); n++; } return n; }

  step() {
    const live = this.bodies.filter((b) => !b.sleep && !b.fixed), rows = this.rows; rows.length = 0; this.hits.length = 0;
    for (const b of this.bodies) { if (b.sleep) continue; b.turn(); b.dx[0] = b.dx[1] = b.dx[2] = b.da[0] = b.da[1] = b.da[2] = 0; b.touch = 0; for (const s of b.shapes) { s.wp = b.point(s.p); s.wq = null; } }
    for (const j of this.joints) if (!j.a.sleep || !j.b.sleep) this.joint(j);
    for (const b of live) { this.water(b); this.land(b); }
    this.pairs(live);
    const warm = this.warm;
    for (const r of rows) if (r.key) { const w = warm.get(r.key); if (w !== undefined) r.lam = w * 0.95; } else if (r.keep) r.lam = (r.keep.lam[r.slot] || 0) * 0.98;
    for (let s = 0; s < SUBS; s++) {
      for (const b of live) { const k = H * b.im, t = b.spin(b.t); b.v[0] += b.f[0] * k; b.v[1] += b.f[1] * k - GRAV * H; b.v[2] += b.f[2] * k; b.w[0] += t[0] * H; b.w[1] += t[1] * H; b.w[2] += t[2] * H; }
      for (const r of rows) if (r.lam) apply(r, r.lam);
      for (const r of rows) solve(r, true);
      for (const b of live) this.move(b);
      for (const r of rows) solve(r, false);
    }
    warm.clear();
    for (const r of rows) if (r.key) { if (r.lam) warm.set(r.key, r.lam); } else if (r.keep) r.keep.lam[r.slot] = r.lam;
    for (const b of live) {
      b.f[0] = b.f[1] = b.f[2] = b.t[0] = b.t[1] = b.t[2] = 0;
      const d = Math.exp(-STEP * 0.06), e = Math.exp(-STEP * 0.5); for (let i = 0; i < 3; i++) { b.v[i] *= d; b.w[i] *= e; }
      if (Number.isFinite(b.x[0] + b.x[1] + b.x[2] + b.q[0] + b.q[3] + b.v[0] + b.v[1] + b.v[2] + b.w[0] + b.w[1] + b.w[2])) b.good = [b.x.slice(), b.q.slice()];
      else { if (b.good) { b.x = b.good[0].slice(); b.q = b.good[1].slice(); } else { b.x = [0, 50, 0]; b.q = [0, 0, 0, 1]; } b.v = [0, 0, 0]; b.w = [0, 0, 0]; warm.clear(); for (const j of this.joints) j.lam.length = 0; }
      b.turn();
    }
  }
  move(b) {
    const v = b.v, w = b.w, s = Math.hypot(v[0], v[1], v[2]), u = Math.hypot(w[0], w[1], w[2]);
    if (s > MAX_V) for (let i = 0; i < 3; i++) v[i] *= MAX_V / s;
    if (u > MAX_W) for (let i = 0; i < 3; i++) w[i] *= MAX_W / u;
    for (let i = 0; i < 3; i++) { b.x[i] += v[i] * H; b.dx[i] += v[i] * H; b.da[i] += w[i] * H; }
    const q = b.q, k = H / 2, x = w[0] * k, y = w[1] * k, z = w[2] * k;
    b.q = qNorm([q[0] + x * q[3] + y * q[2] - z * q[1], q[1] + y * q[3] + z * q[0] - x * q[2], q[2] + z * q[3] + x * q[1] - y * q[0], q[3] - x * q[0] - y * q[1] - z * q[2]]);
  }

  joint(j) {
    const { a, b } = j, rows = this.rows, pa = a.point(j.pa), pb = b.point(j.pb), ra = [pa[0] - a.x[0], pa[1] - a.x[1], pa[2] - a.x[2]], rb = [pb[0] - b.x[0], pb[1] - b.x[1], pb[2] - b.x[2]], e = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]];
    const add = (r) => { r.keep = j; r.slot = rows.length - at; rows.push(r); }, at = rows.length;
    if (j.type === 'rope') { const d = Math.hypot(...e) || 1e-6; rows.push(row(a, b, [-e[0] / d, -e[1] / d, -e[2] / d], ra, rb, j.len - d, { kind: TOUCH, lo: 0, soft: FIRM, push: 6, keep: j, slot: 0 })); return; }
    let ax = null;
    if (j.type !== 'point') { ax = a.dir(j.steer && j.up ? rot(qAxis(j.up[0], j.up[1], j.up[2], j.steer), j.ax) : j.ax); }
    if (j.type === 'slide') {
      const want = qMul(a.q, j.rel || [0, 0, 0, 1]), er = qMul(b.q, qInv(want)), s = er[3] < 0 ? -2 : 2;
      for (const [i, t] of [[0, [1, 0, 0]], [1, [0, 1, 0]], [2, [0, 0, 1]]]) add(twist(a, b, t, er[i] * s));
      for (const t of sides(ax)) add(row(a, b, t, ra, rb, dot(e, t)));
      const c = dot(e, ax);
      add(row(a, b, ax, ra, rb, c - j.rest, { kind: SPRING, soft: soft(j.hertz, j.zeta) }));
      add(row(a, b, ax, ra, rb, c + j.room, { kind: TOUCH, lo: 0, push: PUSH })); add(row(a, b, [-ax[0], -ax[1], -ax[2]], ra, rb, j.room - c, { kind: TOUCH, lo: 0, push: PUSH }));
      return;
    }
    if (j.type === 'hinge') {
      const er = cross(ax, b.dir(j.bx));
      for (const t of sides(ax)) add(twist(a, b, t, dot(t, er)));
      const T = j.torque * H; if (T > 0) add(twist(a, b, ax, 0, { kind: MOTOR, want: j.speed, lo: -T, hi: T }));
    }
    const cap = j.max * H;
    for (const [i, t] of [[0, [1, 0, 0]], [1, [0, 1, 0]], [2, [0, 0, 1]]]) add(row(a, b, t, ra, rb, e[i], { lo: -cap, hi: cap }));
  }

  /** A touch between b (pushed along n) and a (or the world). */
  touch(a, b, n, p, C, mu, key, push = PUSH) {
    const rows = this.rows; if (rows.length > MAX_ROWS) return;
    const rb = [p[0] - b.x[0], p[1] - b.x[1], p[2] - b.x[2]], ra = a ? [p[0] - a.x[0], p[1] - a.x[1], p[2] - a.x[2]] : null;
    const r = row(a, b, n, ra, rb, C, { kind: TOUCH, lo: 0, hi: Infinity, soft: GROUND, push, key: key * 3 + 1 }); rows.push(r);
    const [s, t] = sides(n);
    rows.push(row(a, b, s, ra, rb, 0, { kind: RUB, n: r, mu, key: key * 3 + 2 })); rows.push(row(a, b, t, ra, rb, 0, { kind: RUB, n: r, mu, key: key * 3 + 3 }));
    if (C < 0.01) { b.touch++; if (a) a.touch++; }
    const hit = -(dot(b.velAt(p), n) - (a ? dot(a.velAt(p), n) : 0)); if (hit > 2.5 && C < 0.02) this.hits.push({ x: p[0], y: p[1], z: p[2], v: hit, a, b });
  }
  land(b) {
    const env = this.env, N = this._n, g0 = env.ground(b.x[0], b.x[2]);
    if (b.x[1] - b.reach < g0 + 2.5 + b.reach) for (const s of b.shapes) {
      const c = s.wp; env.normal(c[0], c[2], N);
      const g = env.ground(c[0], c[2]); if ((c[1] - g) * N.y > s.r + 1.2 + MARGIN) continue;
      let pts;
      if (s.ball) pts = [[c[0] - N.x * s.r, c[1] - N.y * s.r, c[2] - N.z * s.r]];
      else if (s.cyl) {
        const ax = b.dir(rot(s.q, [0, 1, 0])), d = ax[0] * N.x + ax[1] * N.y + ax[2] * N.z, R = s.cyl[0], h = s.cyl[1];
        if (Math.abs(d) < 0.93) { let u = [d * ax[0] - N.x, d * ax[1] - N.y, d * ax[2] - N.z]; const l = Math.hypot(...u); u = u.map((v) => v / l * R); pts = [-h, h].map((k) => [c[0] + u[0] + ax[0] * k, c[1] + u[1] + ax[1] * k, c[2] + u[2] + ax[2] * k]); }
        else { const [u, v] = sides(ax), k = d > 0 ? -h : h; pts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([m, n]) => [c[0] + ax[0] * k + (u[0] * m + v[0] * n) * R, c[1] + ax[1] * k + (u[1] * m + v[1] * n) * R, c[2] + ax[2] * k + (u[2] * m + v[2] * n) * R]); }
      } else pts = s.pts.map((p) => b.point(p));
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], y = env.ground(p[0], p[2]), C = (p[1] - y) * N.y; if (C > MARGIN) continue;
        this.touch(null, b, [N.x, N.y, N.z], p, C, s.grip, s.uid * 64 + i);
      }
    }
    if (env.walls && b.x[1] - g0 < WALL_H + b.reach) for (const s of b.shapes) {
      const c = s.wp, r = Math.min(s.r, s.box ? Math.max(0.12, Math.min(s.box[0], s.box[2])) : s.r), W = this._w; if (c[1] - g0 > WALL_H) continue;
      W.hit = false; env.walls(c[0], c[2], r, W); if (!W.hit) continue;
      const dx = W.x - c[0], dz = W.z - c[2], d = Math.hypot(dx, dz); if (d < 1e-4) continue;
      this.touch(null, b, [dx / d, 0, dz / d], [c[0] - dx / d * r, c[1], c[2] - dz / d * r], -d, 0.2, s.uid * 64 + 40);
    }
  }
  /** Floating and the drag of water, shape by shape: `float` is the weight in kg a shape can carry when it is all under. */
  water(b) {
    b.wet = 0; let n = 0;
    for (const s of b.shapes) {
      const c = s.wp, w = this.env.water(c[0], c[2]); n++; if (w - c[1] < -s.r) continue;
      const probe = s.box || s.cyl ? s.pts : [s.p], half = s.box ? Math.min(...s.box) + 0.05 : s.cyl ? Math.min(...s.cyl) : s.ball;
      let under = 0; const k = (s.float || 0) * GRAV / probe.length;
      for (const p of probe) {
        const q = b.point(p), t = [(q[0] + c[0]) / 2, (q[1] + c[1]) / 2, (q[2] + c[2]) / 2], f = Math.max(0, Math.min(1, (w - t[1]) / (2 * half) + 0.5)); if (!f) continue;
        under += f; const v = b.velAt(t), m = s.mass * f / probe.length;
        b.push([-v[0] * m * 0.9, k * f - v[1] * m * 4, -v[2] * m * 0.9], t);
      }
      b.wet += under / probe.length;
    }
    b.wet /= n || 1;
    if (b.wet) for (let i = 0; i < 3; i++) b.w[i] *= 1 - 0.03 * Math.min(1, b.wet * 3);
  }
  /** Bodies of different machines: corners of one inside the other, both ways round. */
  pairs(live) {
    const all = this.bodies;
    for (const b of live) for (const a of all) {
      if (a === b || (a.group === b.group && a.group) || (!a.fixed && !a.sleep && a.id > b.id)) continue;
      const d = Math.hypot(a.x[0] - b.x[0], a.x[1] - b.x[1], a.x[2] - b.x[2]); if (d > a.reach + b.reach) continue;
      let met = false;
      for (const s of a.shapes) { if (a.sleep || a.fixed) s.wp = a.point(s.p); for (const t of b.shapes) {
        if (Math.hypot(s.wp[0] - t.wp[0], s.wp[1] - t.wp[1], s.wp[2] - t.wp[2]) > s.r + t.r) continue;
        if (s.ball || t.ball ? this.dig(a, s, b, t, 1) | this.dig(b, t, a, s, -1) : this.meet(a, s, b, t)) met = true;
      } }
      if (met && a.sleep && b.speed > 0.4) a.wake = true;
    }
  }
  /** Two solid shapes: the direction in which they overlap least, then every corner of one that is inside the other. */
  meet(a, s, b, t) {
    const S = s.wp, T = t.wp, d = [T[0] - S[0], T[1] - S[1], T[2] - S[2]], aS = axesOf(a, s), aT = axesOf(b, t);
    if ((s.rungs && t.cyl) || (t.rungs && s.cyl)) {      // a wheel over a quick-built piece rolls smoothly on its top, across the seams too
      const on = !!s.rungs, f = on ? s : t, F = on ? S : T, A = on ? aS : aT, w = on ? t : s, c = on ? T : S, ax = (on ? aT : aS).list[0], u = A.list[1], h = (c[0] - F[0]) * u[0] + (c[1] - F[1]) * u[1] + (c[2] - F[2]) * u[2] - f.box[1];
      const k = dot(ax, u), r = [u[0] - ax[0] * k, u[1] - ax[1] * k, u[2] - ax[2] * k], l = Math.hypot(...r);
      if (h > 0 && l > 0.3) {
        let any = false; for (const e of [-1, 1]) {
          const p = c.map((v, i) => v - r[i] / l * w.cyl[0] + ax[i] * e * w.cyl[1]), q = [p[0] - F[0], p[1] - F[1], p[2] - F[2]], C = dot(q, u) - f.box[1];
          if (C > 0.02 || Math.abs(dot(q, A.list[0])) > f.box[0] || Math.abs(dot(q, A.list[2])) > f.box[2]) continue;
          this.part(a, b, on ? u : [-u[0], -u[1], -u[2]], p, C, f.rungs, (s.uid * 65536 + t.uid) * 64 + (e > 0 ? 61 : 62)); any = true;
        }
        return any;
      }
    }
    let best = 1e9, n = null, eS = 0, eT = 0;
    for (const x of [...aS.list, ...aT.list, aS.round && around(aS.list[0], d), aT.round && around(aT.list[0], d)]) {
      if (!x) continue; const p = extent(s, aS, x), q = extent(t, aT, x), c = dot(d, x), o = p + q - Math.abs(c); if (o < -0.02) return false;
      if (o < best - 0.004) { best = o; n = c < 0 ? [-x[0], -x[1], -x[2]] : x; eS = p; eT = q; }
    }
    if (!n) return false;
    const mu = (s.rungs && t.cyl) || (t.rungs && s.cyl) || Math.min(s.grip, t.grip), k = (s.uid * 65536 + t.uid) * 64, face = dot(S, n) + eS, back = dot(T, n) - eT; let m = 0;
    for (let i = 0; i < t.pts.length; i++) { const p = b.point(t.pts[i]), C = dot(p, n) - face; if (C < 0.02 && within(s, aS, S, p)) { this.part(a, b, n, p, C, mu, k + i); m++; } }
    for (let i = 0; i < s.pts.length; i++) { const p = a.point(s.pts[i]), C = back - dot(p, n); if (C < 0.02 && within(t, aT, T, p)) { this.part(a, b, n, p, C, mu, k + 24 + i); m++; } }
    if (!m) { const w = eS / (eS + eT || 1), p = [S[0] + d[0] * w, S[1] + d[1] * w, S[2] + d[2] * w]; this.part(a, b, n, p, -best, mu, k + 63); }
    return true;
  }
  /** One touch between two bodies; a sleeping or fixed one is not pushed. */
  part(a, b, n, p, C, mu, key) { if (b.sleep || b.fixed) this.touch(b.fixed ? b : null, a, [-n[0], -n[1], -n[2]], p, C, mu, key, 2); else this.touch(a.sleep ? null : a, b, n, p, C, mu, key, 2); }
  /** Corners of t (on b) inside s (on a). sign 1: the row pushes b. */
  dig(a, s, b, t, sign) {
    const pts = t.ball ? [t.p] : t.pts, pad = t.ball || 0; let any = false;
    for (let i = 0; i < pts.length; i++) {
      const p = b.point(pts[i]), R = a.R, dx = p[0] - a.x[0], dy = p[1] - a.x[1], dz = p[2] - a.x[2];
      let l = [R[0] * dx + R[3] * dy + R[6] * dz - s.p[0], R[1] * dx + R[4] * dy + R[7] * dz - s.p[1], R[2] * dx + R[5] * dy + R[8] * dz - s.p[2]]; l = rot(qInv(s.q), l);
      let n, C;
      if (s.box) { let best = 1e9, k = -1; for (let m = 0; m < 3; m++) { const o = s.box[m] + pad - Math.abs(l[m]); if (o < best) { best = o; k = m; } } if (best <= -0.02) continue; n = [0, 0, 0]; n[k] = l[k] < 0 ? -1 : 1; C = -best; }
      else if (s.cyl) { const r = Math.hypot(l[0], l[2]), o = s.cyl[0] + pad - r, h = s.cyl[1] + pad - Math.abs(l[1]); if (o <= -0.02 || h <= -0.02) continue; if (o < h) { n = r > 1e-5 ? [l[0] / r, 0, l[2] / r] : [1, 0, 0]; C = -o; } else { n = [0, l[1] < 0 ? -1 : 1, 0]; C = -h; } }
      else { const r = Math.hypot(...l), o = s.ball + pad - r; if (o <= -0.02) continue; n = r > 1e-5 ? [l[0] / r, l[1] / r, l[2] / r] : [0, 1, 0]; C = -o; }
      n = a.dir(rot(s.q, n)); any = true;
      const q = [p[0] - n[0] * pad, p[1] - n[1] * pad, p[2] - n[2] * pad], mu = Math.min(s.grip, t.grip), key = (sign > 0 ? s.uid * 65536 + t.uid : t.uid * 65536 + s.uid) * 64 + (sign > 0 ? i : 32 + i);
      this.part(a, b, n, q, C, mu, key);
    }
    return any;
  }
}
