// =============================================================================
// Lumenreach: Shards of the Hollow Sky - beasts.js
// The animals of the Writs layer (HUNT.md section 5): models, rig, animation, brain, attacks, telegraphs, voices.
// Content and numbers come from huntdata.js; rules (damage, parts, tolls, HP) belong to hunt.js, reached via G.sys.hunt.
//
// The rig is solved in plain typed arrays (one 4x4 frame per joint, world space) and copied into mesh matrices at the
// very end. Hit capsules, telegraph origins and tests therefore never depend on three.js having run.
// Rig space: +Z forward, +Y up, +X = the animal's LEFT. Angles: pitch + = nose up, yaw + = to the left, roll + = left side up.
// =============================================================================
import * as THREE from 'three';
import {
  G, C, emit, clamp, clamp01, lerp, damp, dampAngle, angleDelta, wrapAngle, yawTo, inArc, heightAt, slopeAt, waterDepthAt, inWorld,
  makeRng, TAU, easeInOut, easeOutBack, easeOutCubic,
} from './core.js';
import { VILLAGE, ELEMENTS } from './data.js';
import { toonMat, glowMat, addOutline, canvasTexture } from './toon.js';
import { last as resort } from './worldboss/drama.js';
import { BEASTS, BEAST_IDS, HUNT_TUNE, HUNT_AREAS, HUNT_ROUTES, HUNT_TOOLS, TOLLS, routeBetween, placeOf } from './huntdata.js';

const { sin, cos, abs, min, max, sqrt, atan2, acos, hypot, PI, floor, round } = Math;
const rnd = makeRng((Date.now() ^ 0x6b17e5) >>> 0);          // behaviour and cosmetics only
const rr = (a, b) => a + (b - a) * rnd();
/** Where an attack lands is rolled from its number, which the leading page sends: every hunter sees fire and falling stones in the same places. */
const seedOf = (serial, j) => Math.imul((serial & 65535) + 1, 0x9E3779B1) ^ Math.imul(j + 1, 0x85EBCA6B);
const roll = (R) => { R.seed = (R.seed + 0x6D2B79F5) | 0; let x = Math.imul(R.seed ^ (R.seed >>> 15), R.seed | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const rollIn = (R, a, b) => a + (b - a) * roll(R);
const EMPTY = Object.freeze({});
const hasDom = typeof document !== 'undefined' && !!document.createElement;
const sst = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };   // smoothstep that also runs downhill

// -----------------------------------------------------------------------------
// 1. FRAMES: Float32Array of 4x4 column-major matrices, o = joint * 16
// -----------------------------------------------------------------------------
let SC = 1;                                                    // scale of the beast being solved; local offsets are multiplied by it
function mCopy(A, a, B, b) { for (let i = 0; i < 16; i++) A[a + i] = B[b + i]; }
function mYawAt(F, o, x, y, z, yaw) {
  const s = sin(yaw), c = cos(yaw);
  F[o] = c; F[o + 1] = 0; F[o + 2] = -s; F[o + 3] = 0;
  F[o + 4] = 0; F[o + 5] = 1; F[o + 6] = 0; F[o + 7] = 0;
  F[o + 8] = s; F[o + 9] = 0; F[o + 10] = c; F[o + 11] = 0;
  F[o + 12] = x; F[o + 13] = y; F[o + 14] = z; F[o + 15] = 1;
}
function mMove(F, o, x, y, z) {
  x *= SC; y *= SC; z *= SC;
  F[o + 12] += F[o] * x + F[o + 4] * y + F[o + 8] * z;
  F[o + 13] += F[o + 1] * x + F[o + 5] * y + F[o + 9] * z;
  F[o + 14] += F[o + 2] * x + F[o + 6] * y + F[o + 10] * z;
}
function mSpin(F, a, b, ang) {                                 // columns a, b: a' = a cos + b sin, b' = b cos - a sin
  const s = sin(ang), c = cos(ang);
  for (let i = 0; i < 3; i++) { const p = F[a + i], q = F[b + i]; F[a + i] = p * c + q * s; F[b + i] = q * c - p * s; }
}
const mPitch = (F, o, a) => { if (a) mSpin(F, o + 8, o + 4, a); };
const mYaw = (F, o, a) => { if (a) mSpin(F, o + 8, o, a); };
const mRoll = (F, o, a) => { if (a) mSpin(F, o, o + 4, a); };
/** Basis with +Z along f and +Y as close to u as possible; the origin is left alone. */
function mAim(F, o, fx, fy, fz, ux, uy, uz) {
  let l = hypot(fx, fy, fz) || 1; fx /= l; fy /= l; fz /= l;
  let x = uy * fz - uz * fy, y = uz * fx - ux * fz, z = ux * fy - uy * fx;
  l = hypot(x, y, z);
  if (l < 1e-5) { x = 1; y = 0; z = 0; l = 1; }
  x /= l; y /= l; z /= l;
  F[o] = x; F[o + 1] = y; F[o + 2] = z; F[o + 3] = 0;
  F[o + 4] = fy * z - fz * y; F[o + 5] = fz * x - fx * z; F[o + 6] = fx * y - fy * x; F[o + 7] = 0;
  F[o + 8] = fx; F[o + 9] = fy; F[o + 10] = fz; F[o + 11] = 0; F[o + 15] = 1;
}
const _p = { x: 0, y: 0, z: 0 }, _q = { x: 0, y: 0, z: 0 };
function mPoint(F, o, x, y, z, out) {
  x *= SC; y *= SC; z *= SC;
  out.x = F[o + 12] + F[o] * x + F[o + 4] * y + F[o + 8] * z;
  out.y = F[o + 13] + F[o + 1] * x + F[o + 5] * y + F[o + 9] * z;
  out.z = F[o + 14] + F[o + 2] * x + F[o + 6] * y + F[o + 10] * z;
  return out;
}

// -----------------------------------------------------------------------------
// 2. SHAPES: a small modeller. Vertex colours, smooth or faceted normals, no indices.
// -----------------------------------------------------------------------------
const _colCache = new Map();
let SHADE = 1;                                                 // hard-weather variants are painted 12% darker
function rgb(c) {
  if (Array.isArray(c)) return c;
  const k = c + '|' + SHADE;
  let v = _colCache.get(k);
  if (!v) { const t = new THREE.Color(c); v = [t.r * SHADE, t.g * SHADE, t.b * SHADE]; _colCache.set(k, v); }
  return v;
}
function mix(a, b, t) { a = rgb(a); b = rgb(b); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
/** Hide above, belly below, with a firm edge. */
const twoTone = (hide, belly, at = -0.3) => (nx, ny) => mix(belly, hide, sst(at - 0.12, at + 0.12, ny));
const hash1 = (n) => { const s = sin(n * 127.1) * 43758.5453; return s - floor(s); };

class Shape {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = null; this.at(); }
  /** Placement for everything added next. k = uniform scale, mx = -1 mirrors left and right. */
  at(x = 0, y = 0, z = 0, pitch = 0, yaw = 0, roll = 0, k = 1, mx = 1) {
    const F = this.M = new Float64Array(16), sc = SC;
    SC = 1; mYawAt(F, 0, x * mx, y, z, yaw * mx); mPitch(F, 0, pitch); mRoll(F, 0, roll * mx); SC = sc;
    this.k = k; this.mx = mx;
    return this;
  }
  v(x, y, z, nx, ny, nz, c, u, v) {
    const F = this.M, k = this.k; x *= this.mx; nx *= this.mx;
    this.p.push(F[12] + (F[0] * x + F[4] * y + F[8] * z) * k, F[13] + (F[1] * x + F[5] * y + F[9] * z) * k, F[14] + (F[2] * x + F[6] * y + F[10] * z) * k);
    this.n.push(F[0] * nx + F[4] * ny + F[8] * nz, F[1] * nx + F[5] * ny + F[9] * nz, F[2] * nx + F[6] * ny + F[10] * nz);
    this.c.push(c[0], c[1], c[2]);
    if (this.u) this.u.push(u || 0, v || 0);
  }
  /** Triangle of vertex records [x,y,z,nx,ny,nz,col,u,v]; the winding follows the normals. flat = faceted. */
  tri(a, b, c, flat) {
    const e0 = b[0] - a[0], e1 = b[1] - a[1], e2 = b[2] - a[2], f0 = c[0] - a[0], f1 = c[1] - a[1], f2 = c[2] - a[2];
    let gx = e1 * f2 - e2 * f1, gy = e2 * f0 - e0 * f2, gz = e0 * f1 - e1 * f0;
    const l = hypot(gx, gy, gz);
    if (l < 1e-9) return;
    gx /= l; gy /= l; gz /= l;
    let swap = gx * (a[3] + b[3] + c[3]) + gy * (a[4] + b[4] + c[4]) + gz * (a[5] + b[5] + c[5]) < 0;
    if (swap) { gx = -gx; gy = -gy; gz = -gz; }
    if (this.mx < 0) swap = !swap;
    const put = (r) => (flat ? this.v(r[0], r[1], r[2], gx, gy, gz, a[6], r[7], r[8]) : this.v(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8]));
    put(a); if (swap) { put(c); put(b); } else { put(b); put(c); }
  }
  /** Rows of vertex records -> skin. */
  skin(rows, flat) {
    for (let i = 1; i < rows.length; i++) for (let j = 1; j < rows[i].length; j++) {
      const a = rows[i - 1][j - 1], b = rows[i - 1][j], c = rows[i][j], d = rows[i][j - 1];
      this.tri(a, b, c, flat); this.tri(a, c, d, flat);
    }
    return this;
  }
  ball(x, y, z, rx, ry, rz, col, seg = 12, flat = false) {
    const fn = typeof col === 'function' ? col : null, base = fn ? null : rgb(col), n = max(3, round(seg * 0.6)), rows = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n * PI, row = [];
      for (let j = 0; j <= seg; j++) {
        const a = j / seg * TAU, ux = sin(t) * cos(a), uy = sin(t) * sin(a), uz = cos(t);
        let nx = ux / rx, ny = uy / ry, nz = uz / rz; const l = hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
        const px = x + ux * rx, py = y + uy * ry, pz = z + uz * rz;
        row.push([px, py, pz, nx, ny, nz, fn ? rgb(fn(nx, ny, nz, px, py, pz)) : base]);
      }
      rows.push(row);
    }
    return this.skin(rows, flat);
  }
  /**
   * Skin rings along a path of [x, y, z, rx, ry]. o: { seg, cap:[k0,k1] rounded ends (k x radius long), flat, up:[x,y,z], squash(a) }
   */
  loft(path, col, o = EMPTY) {
    const seg = o.seg || 12, fn = typeof col === 'function' ? col : null, base = fn ? null : rgb(col), pts = path.map((q) => [q[0], q[1], q[2], q[3], q[4] === undefined ? q[3] : q[4]]);
    const cap = o.cap || [0.6, 0.6];
    const end = (a, b, k) => {                                  // dome on end a, away from b
      let dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2]; const l = hypot(dx, dy, dz) || 1, out = [];
      dx /= l; dy /= l; dz /= l;
      const h = k * (a[3] + a[4]) * 0.5;
      for (const t of k > 0 ? [0.5, 0.95, 1.35, PI / 2] : [PI / 2]) { const f = max(0.004, cos(t)); out.push([a[0] + dx * h * sin(t), a[1] + dy * h * sin(t), a[2] + dz * h * sin(t), a[3] * f, a[4] * f]); }
      return out;
    };
    const m = pts.length, all = end(pts[0], pts[1], cap[0]).reverse().concat(pts, end(pts[m - 1], pts[m - 2], cap[1]));
    const U0 = o.up || [0, 1, 0], rows = [], N = all.length, F = new Float64Array(16), sc = SC;
    SC = 1;
    for (let i = 0; i < N; i++) {
      const q = all[i], a = all[max(0, i - 1)], b = all[min(N - 1, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const ds = hypot(tx, ty, tz) || 1e-4;
      mAim(F, 0, tx, ty, tz, U0[0], U0[1], U0[2]);
      const row = [], dx = (b[3] - a[3]) / ds, dy = (b[4] - a[4]) / ds;
      for (let j = 0; j <= seg; j++) {
        const t = (j % seg) / seg * TAU + (o.turn || 0), c = cos(t), s = sin(t);
        const x = F[0] * c * q[3] + F[4] * s * q[4], y = F[1] * c * q[3] + F[5] * s * q[4], z = F[2] * c * q[3] + F[6] * s * q[4];
        let ex = c / max(0.01, q[3]), ey = s / max(0.01, q[4]); const l = hypot(ex, ey); ex /= l; ey /= l;
        const sl = -(dx * c * c + dy * s * s);
        let nx = F[0] * ex + F[4] * ey + F[8] * sl, ny = F[1] * ex + F[5] * ey + F[9] * sl, nz = F[2] * ex + F[6] * ey + F[10] * sl; const k = hypot(nx, ny, nz); nx /= k; ny /= k; nz /= k;
        const X = q[0] + x, Y = q[1] + y, Z = q[2] + z;
        row.push([X, Y, Z, nx, ny, nz, fn ? rgb(fn(nx, ny, nz, X, Y, Z, i / (N - 1))) : base]);
      }
      rows.push(row);
    }
    SC = sc;
    return this.skin(rows, o.flat);
  }
  /** Faceted spike or crystal from a to b. waist > 0 gives a double-ended crystal. */
  spike(a, b, r, col, seg = 5, waist = 0) {
    const w = waist || 0.001, m = [lerp(a[0], b[0], w), lerp(a[1], b[1], w), lerp(a[2], b[2], w)], r0 = waist ? r * 0.55 : r;
    return this.loft([[a[0], a[1], a[2], r0, r0], [m[0], m[1], m[2], r, r], [b[0], b[1], b[2], r * 0.03, r * 0.03]], col, { seg, flat: true, cap: [0, 0], up: abs(b[1] - a[1]) > 0.9 * hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) ? [0, 0, 1] : [0, 1, 0] });
  }
  box(x, y, z, w, h, d, col, top = 1) {
    const c = rgb(col), X = w / 2, Y = h / 2, Z = d / 2, P = (sx, sy, sz, nx, ny, nz) => { const t = sy > 0 ? top : 1; return [x + sx * X * t, y + sy * Y, z + sz * Z * t, nx, ny, nz, c]; };
    const f = (a, b, e, g, n) => { const q = [a, b, e, g].map((s) => P(s[0], s[1], s[2], n[0], n[1], n[2])); this.tri(q[0], q[1], q[2], true); this.tri(q[0], q[2], q[3], true); };
    f([-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1], [0, 1, 0]); f([-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], [0, -1, 0]);
    f([1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1], [1, 0, 0]); f([-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1], [-1, 0, 0]);
    f([-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], [0, 0, 1]); f([-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [0, 0, -1]);
    return this;
  }
  /** Slab cut from a star-shaped outline [[x, y]...] in the local XY plane. o: { col2 edge, uv(x,y)->[u,v], center:[x,y], grad(x,y)->col } */
  slab(pts, th, col, o = EMPTY) {
    const c = rgb(col), e = rgb(o.edge || col), h = th / 2, n = pts.length, gc = (x, y) => (o.grad ? rgb(o.grad(x, y)) : c);
    let cx = 0, cy = 0;
    if (o.center) { cx = o.center[0]; cy = o.center[1]; } else { for (const q of pts) { cx += q[0] / n; cy += q[1] / n; } }
    const rec = (x, y, z, nx, ny, nz, k) => { const uv = o.uv ? o.uv(x, y) : EMPTY; return [x, y, z, nx, ny, nz, k, uv[0], uv[1]]; };
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      for (const s of [1, -1]) this.tri(rec(cx, cy, h * s, 0, 0, s, gc(cx, cy)), rec(a[0], a[1], h * s, 0, 0, s, gc(a[0], a[1])), rec(b[0], b[1], h * s, 0, 0, s, gc(b[0], b[1])), false);
      let nx = b[1] - a[1], ny = a[0] - b[0]; const l = hypot(nx, ny) || 1; nx /= l; ny /= l;
      if (nx * ((a[0] + b[0]) / 2 - cx) + ny * ((a[1] + b[1]) / 2 - cy) < 0) { nx = -nx; ny = -ny; }
      const q0 = rec(a[0], a[1], -h, nx, ny, 0, e), q1 = rec(b[0], b[1], -h, nx, ny, 0, e), q2 = rec(b[0], b[1], h, nx, ny, 0, e), q3 = rec(a[0], a[1], h, nx, ny, 0, e);
      this.tri(q0, q1, q2, true); this.tri(q0, q2, q3, true);
    }
    return this;
  }
  /** Ring (torus) round the local Z axis. */
  hoop(x, y, z, R, r, col, seg = 20, tube = 6) {
    const c = rgb(col), rows = [];
    for (let i = 0; i <= seg; i++) {
      const a = i / seg * TAU, ca = cos(a), sa = sin(a), row = [];
      for (let j = 0; j <= tube; j++) { const t = j / tube * TAU, ct = cos(t), st = sin(t); row.push([x + ca * (R + r * ct), y + sa * (R + r * ct), z + r * st, ca * ct, sa * ct, st, c]); }
      rows.push(row);
    }
    return this.skin(rows);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.c), 3));
    if (this.u) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.u), 2));
    if (g.computeBoundingSphere) g.computeBoundingSphere();
    return g;
  }
}

// -----------------------------------------------------------------------------
// 3. MODELS. One immutable model per (beast, hard) pair: joints, feature springs, mesh recipes. Geometry is shared.
// -----------------------------------------------------------------------------
/** Stance and behaviour of each body plan that is a matter of drawing, not of balance (balance lives in huntdata.js). */
const STANCE = {
  thatchback: { neck: -0.10, head: -0.02, tail: 0.05, foot: 1.12, pole: 0.45, bottom: 1.0, top: 1.55, fall: 1.15, gallop: 4.6, eyeUp: 0.1, snout: 0.6 },
  cairnram:   { neck: 0.62, head: -0.12, tail: -0.5, foot: 1.0, pole: 0.1, bottom: 1.1, top: 1.5, fall: 1.3, gallop: 5.5, neckUp: 0.35, rise: 0.26 },
  skulk:      { neck: 0.02, head: 0.0, tail: -0.03, foot: 1.45, pole: 1.7, bottom: 0.55, top: 0.95, fall: 0.5, gallop: 5.4, eyeUp: 0 },
  kilnback:   { neck: 0.16, head: 0.02, tail: -0.08, foot: 1.08, pole: 0.5, bottom: 0.95, top: 2.5, fall: 0.42, gallop: 99 },
  hushwing:   { neck: 0.0, head: -0.05, tail: -0.25, foot: 1.9, pole: 2.4, bottom: 0.8, top: 1.2, fall: 0.35, gallop: 99, mode: 'moth' },
  stilter:    { neck: 0, head: 0, tail: 0, foot: 1.75, pole: 1.6, bottom: 1.7, top: 1.9, fall: 0.16, gallop: 99, footZ: 2.0, mode: 'stilts' },
  hollowhart: { neck: 0.88, head: -0.12, tail: 0.05, foot: 0.95, pole: 0.08, bottom: 1.05, top: 1.4, fall: 1.3, gallop: 5.8, neckUp: 0.35, rise: 0.3 },
};

class Model {
  constructor(id, hard) {
    const D = BEASTS[id], R = D.rig;
    this.id = id; this.hard = hard; this.data = D; this.R = R; this.st = STANCE[id]; this.nj = 0; this.names = {}; this.feats = []; this.items = []; this.capAt = {}; this.tris = 0;
    const pal = this.pal = D.palette, J = (n) => { this.names[n] = this.nj; return this.nj++; };
    this.root = J('root');
    this.sp = R.spine.map((q, i) => J('spine' + i));
    this.nk = R.neck.map((q, i) => J('neck' + i));
    this.hd = J('head'); this.jw = J('jaw');
    this.tl = []; for (let i = 0; i < R.tail.n; i++) this.tl.push(J('tail' + i));
    if (R.tail.ribbons) for (let i = 0; i < R.tail.n; i++) J('rib' + i);
    this.lg = R.legs.map((l) => [J(l.id + '_u'), J(l.id + '_l'), J(l.id + '_f')]);
    this.wg = [];
    if (R.wings) for (const w of ['front', 'hind']) for (const s of [1, -1]) {
      const js = []; for (let i = 0; i < R.wings[w].panels; i++) js.push(J('wing_' + w + (s > 0 ? 'L' : 'R') + i));
      this.wg.push({ w: R.wings[w], hind: w === 'hind', side: s, js });
    }
    this.len = 0; for (const q of R.spine) this.len += q[0];
    this.partIx = {}; D.parts.forEach((p, i) => { this.partIx[p.id] = i; });
    SHADE = hard ? 0.88 : 1; this.gallK = hard ? 1.45 : 1;
    MAKE[id](this, pal, R, D);
    SHADE = 1;
  }
  /** Extra joint hanging off another. o: { pitch, yaw, roll, spr:[stiffness, damping, how much motion swings it], drv(b, out) adds angles } */
  joint(name, parent, x, y, z, o = EMPTY) {
    const j = this.names[name] = this.nj++;
    this.feats.push({ name, j, parent: this.names[parent], x, y, z, pitch: o.pitch || 0, yaw: o.yaw || 0, roll: o.roll || 0, spr: o.spr || null, drv: o.drv || null });
    return j;
  }
  /**
   * One mesh on a joint. o: { part 'id' (whose hits flash it), mat 'body'|'eye'|'gall'|'glow'|..., st:[from, to] visible for these break stages of `part`,
   * when 'awake'|'asleep'|'gall'|'stump', ink outline width (0 = none), grow channel name that scales it }
   */
  mesh(joint, fn, o = EMPTY) {
    const s = new Shape();
    if (o.uv) s.u = [];
    fn(s);
    this.tris += s.p.length / 9;
    this.items.push({ j: typeof joint === 'number' ? joint : this.names[joint], g: s.geometry(), part: o.part === undefined ? -1 : this.partIx[o.part], mat: o.mat || 'body',
      st: o.st || null, when: o.when || null, ink: o.ink === undefined ? (o.mat && o.mat !== 'body' ? 0 : 0.055) : o.ink, grow: o.grow || null, band: o.band || 0 });
    return this;
  }
  /** Smoothly joined body segment number i of the spine. col(nx,ny,nz,x,y,z). o: { rx, ry multipliers, dy, first, last radii as fractions, part } */
  barrel(i, col, o = EMPTY) {
    const S = this.R.spine, q = S[i], L = q[0], kx = o.rx || 1, ky = o.ry || 1, dy = o.dy || 0;
    const a = S[i - 1] || [0, q[1] * (o.first || 0.8), q[2] * (o.first || 0.8)], b = S[i + 1] || [0, q[1] * (o.last || 0.72), q[2] * (o.last || 0.72)];
    const f0 = i ? 0.5 : 1, f1 = S[i + 1] ? 0.5 : 1, x0 = lerp(q[1], a[1], f0), y0 = lerp(q[2], a[2], f0), x1 = lerp(q[1], b[1], f1), y1 = lerp(q[2], b[2], f1);
    this.mesh('spine' + i, (s) => { s.loft([[0, dy, L / 2, x0 * kx, y0 * ky], [0, dy, L * 0.22, lerp(q[1], x0, 0.25) * kx, lerp(q[2], y0, 0.25) * ky], [0, dy, 0, q[1] * kx, q[2] * ky], [0, dy, -L * 0.22, lerp(q[1], x1, 0.25) * kx, lerp(q[2], y1, 0.25) * ky], [0, dy, -L / 2, x1 * kx, y1 * ky]],
      col, { seg: o.seg || 16, cap: [i ? 0.45 : 0.6, S[i + 1] ? 0.45 : 0.6] }); if (o.add) o.add(s); }, { part: o.part });
  }
  /** Upper and lower leg skins. r = [hip, knee, ankle] radii. */
  leg(k, r, col, part, o = EMPTY) {
    const l = this.R.legs[k], up = [0, 0, 1], kr = o.knee || 1.06;
    this.mesh(this.lg[k][0], (s) => s.loft([[0, r[0] * 0.25, 0, r[0] * 0.9, r[0] * 0.9], [0, -l.upper * 0.35, 0, r[0] * (o.bulge || 0.95), r[0] * (o.bulge || 0.95) * (o.deep || 1)], [0, -l.upper, 0, r[1], r[1]]], col, { seg: o.seg || 9, up, cap: [0.6, 0.6], flat: o.flat }), { part });
    this.mesh(this.lg[k][1], (s) => { s.loft([[0, 0, 0, r[1] * kr, r[1] * kr], [0, -l.lower * 0.3, 0, lerp(r[1], r[2], 0.4), lerp(r[1], r[2], 0.4)], [0, -l.lower, 0, r[2], r[2]]], o.col2 || col, { seg: o.seg || 9, up, cap: [0.6, 0.6], flat: o.flat }); if (o.extra) o.extra(s, l); }, { part, st: o.stL || null });
  }
  /** A pair of eyes (and more pairs): list of [x, y, z, r]; they look outward and forward. */
  eyes(list, o = EMPTY) {
    const pal = this.pal, part = o.part || 'head', slit = o.slit;
    const pupils = (s) => { for (const e of list) for (const m of [1, -1]) {
      const r = e[3], f = o.fwd === undefined ? 0.55 : o.fwd, x = sqrt(max(0, 1 - f * f)), u = o.up || 0;
      s.at(0, 0, 0, 0, 0, 0, 1, m).ball(e[0] + x * r * 0.62, e[1] + u * r, e[2] + f * r * 0.62, r * (slit ? 0.62 : 0.55), r * (slit ? 0.26 : 0.62), r * (slit ? 0.62 : 0.55), '#1b1630', 8);
      s.ball(e[0] + x * r * 0.98, e[1] + r * (0.34 + u), e[2] + f * r * 0.98, r * 0.2, r * 0.2, r * 0.2, '#ffffff', 6);
    } };
    this.mesh('head', (s) => { for (const e of list) for (const m of [1, -1]) s.at(0, 0, 0, 0, 0, 0, 1, m).ball(e[0], e[1], e[2], e[3], e[3], e[3], o.color || pal.eye, 10); if (o.one) pupils(s); }, { mat: 'eye', when: 'awake' });
    if (!o.one) this.mesh('head', pupils, { part, when: 'awake', ink: 0 });
    this.mesh('head', (s) => { for (const e of list) for (const m of [1, -1]) {
      const r = e[3];
      s.at(0, 0, 0, 0, 0, 0, 1, m).ball(e[0], e[1], e[2], r * 1.06, r * 1.06, r * 1.06, o.lid || pal.hide, 9);
      s.ball(e[0] + r * 0.28, e[1] - r * 0.12, e[2] + r * 0.1, r * 0.95, r * 0.13, r * 1.08, '#1b1630', 8);
    } }, { part, when: 'asleep', ink: 0 });
  }
  /** Cluster of gall crystals: list of [x, y, z, height, lean x, lean z]. */
  galls(joint, list, o = EMPTY) {
    const k = this.gallK;
    this.mesh(joint, (s) => { for (const g of list) s.spike([g[0], g[1] - 0.12, g[2]], [g[0] + (g[4] || 0) * k, g[1] + g[3] * k, g[2] + (g[5] || 0) * k], g[3] * 0.3 * k, mix(this.pal.gall, '#ffffff', hash1(g[0] * 7 + g[2] * 3) * 0.35), 5, 0.55); }, { mat: 'gall', when: o.when || 'gall', ink: 0.045 });
  }
}
const MAKE = {};
/** Ring of tufts / blades round the upper half of a barrel. */
function tufts(s, rows, n, from, to, fn) {
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const a = lerp(from, to, (i + (r % 2) * 0.5) / (n - 0.5)); fn(a, r, i, hash1(r * 31 + i * 7 + 3)); }
}

// ---------------------------------------------------------------- Thatchback Delver
MAKE.thatchback = (M, P, R) => {
  const hide = twoTone(P.hide, P.belly, -0.45), dark = mix(P.hide, '#2a1c22', 0.45);
  for (let i = 0; i < 4; i++) M.barrel(i, hide, { part: i === 3 ? 'rump' : 'flank', first: 0.72, last: 0.62 });
  const straw = [P.thatch, mix(P.thatch, '#fff0b8', 0.45), mix(P.thatch, P.hide, 0.4), P.moss];
  const thatch = (i, torn) => (s) => {
    const q = R.spine[i], L = q[0], rx = q[1] * 1.13, ry = q[2] * 1.1;
    if (!torn || i === 0 || i === 3) s.ball(torn ? 0.42 : 0, 0.18, 0, rx * (torn ? 0.72 : 1), ry * 1.02, L * 0.72, (nx, ny, nz, x, y, z) => { const h = hash1(floor(x * 2.3) * 3 + floor(z * 2.5) * 17 + i); return ny < -0.2 ? mix(P.thatch, P.hide, 0.55) : h > 0.72 ? P.moss : h > 0.35 ? P.thatch : straw[1]; }, 14);
    tufts(s, 3, 13, -1.75, 1.75, (a, r, k, h) => {
      if (torn && (a > -0.35 + h * 0.5) !== (i % 2 === 0) && h < 0.85) return;
      const z = (0.42 - r * 0.42) * L, x = sin(a) * rx * 0.97, y = 0.18 + cos(a) * ry * 0.97, l = 0.5 + h * 0.4, edge = abs(a) > 1.25 ? 1.5 : 1;
      s.spike([x * 0.9, y * 0.93, z + 0.12], [x * 1.0 + sin(a) * l * 0.55, y + cos(a) * l * 0.42 - 0.18 * edge, z - l * 0.75], 0.17 + h * 0.06, straw[floor(h * 3.99)], 3);
    });
  };
  for (let i = 0; i < 4; i++) { M.mesh('spine' + i, thatch(i, false), { part: 'thatch', st: [0, 0] }); if (i < 3) M.mesh('spine' + i, thatch(i, true), { part: 'thatch', st: [1, 9] }); }
  M.mesh('spine1', (s) => { for (const c of [[-0.55, 1.0, 0.2, 1.1, -0.35], [0.7, 0.95, -0.35, 0.85, 0.3], [0.15, 1.15, -0.5, 1.25, 0.05]]) s.spike([c[0], c[1], c[2]], [c[0] + c[4], c[1] + c[3], c[2] - 0.25], 0.09, '#dfe9ff', 5, 0.7); }, { part: 'thatch' });
  M.joint('sapling', 'spine2', 0.35, 1.15, 0.05, { spr: [34, 3.2, 0.05], roll: 0.12 });
  M.mesh('sapling', (s) => {
    s.loft([[0, 0, 0, 0.09], [0.05, 0.5, 0, 0.07], [0, 1.0, 0.04, 0.045]], '#7a5236', { seg: 6, up: [0, 0, 1] }).loft([[0.04, 0.55, 0, 0.04], [0.3, 0.85, 0.05, 0.02]], '#7a5236', { seg: 5, up: [0, 0, 1] });
    s.ball(0, 1.22, 0.02, 0.36, 0.3, 0.34, P.moss, 9).ball(0.34, 0.98, 0.06, 0.23, 0.2, 0.22, mix(P.moss, '#fff7a0', 0.25), 8).ball(-0.2, 1.02, -0.08, 0.2, 0.17, 0.2, mix(P.moss, '#2f6a4a', 0.3), 8).ball(0.36, 0.76, 0.2, 0.08, 0.08, 0.08, P.flower, 7);
  }, { part: 'thatch' });
  M.joint('poppies', 'spine1', -0.35, 1.1, 0.25, { spr: [26, 2.4, 0.07] });
  M.mesh('poppies', (s) => { for (const c of [[0, 0, 0.55, 0.1], [0.3, 0.2, 0.42, -0.2], [-0.32, -0.1, 0.38, 0.25], [0.05, -0.42, 0.46, 0.0]]) { s.spike([c[0], -0.1, c[1]], [c[0] + c[3], c[2], c[1]], 0.03, '#5a8f3a', 4); s.ball(c[0] + c[3], c[2] + 0.04, c[1], 0.16, 0.09, 0.16, P.flower, 8).ball(c[0] + c[3], c[2] + 0.1, c[1], 0.06, 0.05, 0.06, '#33203a', 6); } }, { part: 'thatch' });
  M.galls('spine0', [[0, 1.0, -0.35, 0.75, 0.05, -0.1], [0.32, 0.95, -0.2, 0.5, 0.2, 0], [-0.3, 0.95, -0.45, 0.55, -0.2, -0.1], [0.12, 1.0, 0.1, 0.35, 0.05, 0.15]]);
  // neck and wedge head: pale stripes, ears like spoons, star nose
  M.mesh('neck0', (s) => s.loft([[0, 0, -0.3, 0.8, 0.78], [0, -0.02, 0.35, 0.64, 0.6]], hide, { seg: 14 }), { part: 'head' });
  M.mesh('head', (s) => {
    s.loft([[0, 0.02, -0.5, 0.56, 0.55], [0, 0, -0.12, 0.62, 0.55], [0, -0.08, 0.35, 0.47, 0.4], [0, -0.17, 0.82, 0.27, 0.23]], (nx, ny, nz, x, y, z) => (ny < -0.4 ? P.belly : abs(x) < 0.13 + 0.05 * z && ny > 0 ? P.belly : abs(x) > 0.36 && ny < 0.45 ? P.belly : dark), { seg: 18 });
    for (const m of [1, -1]) s.at(0.42, 0.42, -0.32, -0.3, 0.5, -0.5, 1, m).ball(0, 0.08, 0, 0.17, 0.2, 0.09, P.hide, 9).ball(0, 0.08, 0.06, 0.1, 0.13, 0.05, P.nose, 7);
  }, { part: 'head' });
  M.mesh('jaw', (s) => s.loft([[0, 0, -0.05, 0.36, 0.14], [0, 0, 0.4, 0.27, 0.12], [0, 0.02, 0.8, 0.15, 0.08]], P.belly, { seg: 10 }), { part: 'head' });
  M.mesh('head', (s) => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; s.spike([cos(a) * 0.07, -0.17 + sin(a) * 0.07, 0.93], [cos(a) * 0.29, -0.17 + sin(a) * 0.29, 1.08], 0.075, i % 2 ? P.nose : mix(P.nose, '#ffffff', 0.3), 5, 0.5); } s.ball(0, -0.17, 0.96, 0.13, 0.12, 0.1, mix(P.nose, '#7a2f4a', 0.35), 8); }, { part: 'head', ink: 0.035 });
  M.eyes([[0.41, 0.12, 0.28, 0.085]], { fwd: 0.4, lid: '#4a3532' });
  const shovel = (s, x0, x1, len, tilt) => s.loft([[lerp(x0, x1, 0.5), 0.47, -0.02, (x1 - x0) * 0.34, 0.09], [lerp(x0, x1, 0.5), 0.44, 0.35, (x1 - x0) * 0.48, 0.12], [lerp(x0, x1, 0.5), 0.27, 0.82, (x1 - x0) * 0.54, 0.11], [lerp(x0, x1, 0.5), 0.05 + tilt, len, (x1 - x0) * 0.42, 0.05]], (nx, ny, nz, x, y, z) => (z > len - 0.22 ? mix(P.plate, '#a58f78', 0.5) : (floor(z * 6) % 3 === 0 && ny > 0.2) ? mix(P.plate, '#c9b48c', 0.5) : P.plate), { seg: 14, cap: [0.4, 0.2] });
  M.mesh('head', (s) => { shovel(s, -0.62, 0.62, 1.38, 0); for (const m of [1, -1]) s.at(0, 0, 0, 0, 0, 0, 1, m).spike([0.5, 0.3, 0.6], [0.82, 0.12, 1.05], 0.12, P.plate, 5); }, { part: 'plate', st: [0, 0] });
  M.mesh('head', (s) => { s.at(0.1, 0.03, 0, 0, 0.22, -0.18); shovel(s, 0.05, 0.6, 0.98, 0.1); s.at(-0.1, 0, 0, 0, -0.16, 0.24); shovel(s, -0.6, -0.05, 0.8, 0.14); s.at().spike([0.02, 0.5, 0.25], [0.06, 0.62, 0.5], 0.07, '#b59a80', 4); }, { part: 'plate', st: [1, 9] });
  M.capAt.plate = [M.hd, 0, 0.18, 0.75, 0, 0, 1];
  // legs: bowed, heavy shovels in front
  const claw = P.claw;
  R.legs.forEach((l, k) => {
    const fore = k < 2, part = fore ? (k ? 'pawR' : 'pawL') : 'rump', m = l.side;
    M.leg(k, fore ? [0.5, 0.36, 0.3] : [0.52, 0.32, 0.24], fore ? P.hide : hide, part, { deep: 1.1 });
    if (!fore) { M.mesh(M.lg[k][2], (s) => { s.ball(0, 0.14, 0.1, 0.27, 0.16, 0.36, dark, 10); for (const x of [-0.15, 0, 0.15]) s.spike([x, 0.12, 0.36], [x * 1.2, 0.03, 0.58], 0.055, claw, 5); }, { part }); return; }
    const palm = (s) => s.at(0, 0, 0, 0, 0.12, 0, 1, m).ball(0.04, 0.2, 0.06, 0.46, 0.21, 0.42, dark, 12).ball(0.04, 0.32, 0.16, 0.36, 0.13, 0.3, P.hide, 10);
    M.mesh(M.lg[k][2], (s) => { palm(s); for (const x of [-0.27, 0.05, 0.37]) s.loft([[x, 0.2, 0.3, 0.13, 0.1], [x * 1.12, 0.27, 0.65, 0.125, 0.085], [x * 1.25, 0.12, 1.0, 0.07, 0.045], [x * 1.28, 0.01, 1.16, 0.015, 0.015]], claw, { seg: 7, cap: [0.3, 0] }); }, { part, st: [0, 0] });
    M.mesh(M.lg[k][2], (s) => { palm(s); [-0.27, 0.05, 0.37].forEach((x, i) => s.loft([[x, 0.2, 0.3, 0.13, 0.1], [x * 1.1, 0.25, 0.5 + i * 0.07, 0.11, 0.07]], i === 1 ? '#c9b494' : claw, { seg: 6, cap: [0.3, 0], flat: true })); }, { part, st: [1, 9] });
  });
  R.tail.n && M.tl.forEach((j, i) => M.mesh(j, (s) => { s.loft([[0, 0, 0.05, 0.3 - i * 0.09, 0.28 - i * 0.09], [0, 0, -R.tail.len, 0.22 - i * 0.1, 0.2 - i * 0.09]], P.hide, { seg: 8 }); if (i) s.ball(0, 0, -0.36, 0.17, 0.16, 0.2, P.belly, 8); }, { part: 'rump' }));
};

// ---------------------------------------------------------------- Galehorn Cairnram
MAKE.cairnram = (M, P, R) => {
  const hide = twoTone(P.hide, P.belly, -0.4), wool = (nx, ny) => mix(mix(P.fleece, P.hide, 0.42), P.fleece, sst(-0.5, 0.15, ny));
  for (let i = 0; i < 4; i++) M.barrel(i, hide, { part: i === 0 ? 'fleece' : 'flank', first: 0.85, last: 0.7 });
  const puffs = (n, rows, L, rx, ry, dens, r0) => (s) => tufts(s, rows, n, -2.5, 2.5, (a, r, k, h) => { if (h > dens) return; const z = lerp(L / 2, -L / 2, rows > 1 ? r / (rows - 1) : 0.5), q = r0 * (0.8 + h * 0.5); s.ball(sin(a) * rx * 0.92, cos(a) * ry * 0.92, z, q, q, q * 1.05, wool, 7); });
  // the ruff: puffs up as the Charge rises
  M.mesh('spine0', puffs(8, 2, 0.8, 1.02, 1.2, 1, 0.42), { part: 'fleece', st: [0, 0], grow: 'gauge' });
  M.mesh('spine0', puffs(8, 2, 0.8, 0.98, 1.14, 0.32, 0.3), { part: 'fleece', st: [1, 9] });
  M.mesh('neck0', (s) => { s.loft([[0, 0, -0.35, 0.78, 0.85], [0, 0, 0.45, 0.52, 0.56]], hide, { seg: 12 }); puffs(8, 2, 0.6, 0.72, 0.76, 1, 0.33)(s); }, { part: 'fleece', st: [0, 0], grow: 'gauge' });
  M.mesh('neck0', (s) => { s.loft([[0, 0, -0.35, 0.78, 0.85], [0, 0, 0.45, 0.52, 0.56]], mix(P.hide, P.belly, 0.35), { seg: 12 }); puffs(8, 2, 0.6, 0.72, 0.76, 0.3, 0.24)(s); }, { part: 'fleece', st: [1, 9] });
  M.mesh('neck1', (s) => { s.loft([[0, 0, -0.3, 0.52, 0.55], [0, 0, 0.35, 0.36, 0.4]], hide, { seg: 12 }); }, { part: 'fleece' });
  for (const i of [1, 2, 3]) M.mesh('spine' + i, puffs(9, 2, R.spine[i][0] * 0.6, R.spine[i][1] * 0.98, R.spine[i][2] * 0.98, i === 3 ? 0.75 : 0.9, 0.3), { part: 'flank' });
  // cairn: overlapping slates, three rows, bigger over the shoulders
  const slate = [P.plate, mix(P.plate, '#ffffff', 0.18), mix(P.plate, P.hide, 0.45), mix(P.plate, '#9fc4ff', 0.22)];
  const lay = (i, torn) => (s) => {
    const q = R.spine[i];
    for (let r = 0; r < 2; r++) for (const c of [-1, 1, 0]) {
      const h = hash1(i * 13 + r * 5 + c + 2);
      if (torn && h < 0.62) continue;
      const a = c * 0.66, k = (i === 0 ? 1.25 : 1.05 - i * 0.07) * (c ? 0.95 : 1.12), z = (0.28 - r * 0.52) * q[0], lift = c ? 0.12 : 0.24;
      s.at(sin(a) * (q[1] + lift), cos(a) * (q[2] + lift), z, 0, 0, -a);
      const sub = [[-0.46, 0.12], [-0.3, 0.46], [0.26, 0.5], [0.48, 0.06], [0.3, -0.44], [-0.24, -0.5]].map((v) => [v[0] * k * (0.9 + h * 0.2), v[1] * k]), c0 = slate[floor(h * 3.99)], th = 0.17;
      const cc = rgb(c0), ed = mix(c0, P.hide, 0.45), n = sub.length, tilt = 0.3;
      for (let j = 0; j < n; j++) {
        const A = sub[j], B = sub[(j + 1) % n], y = (v, t) => v[1] * tilt * 0.5 + t;
        const top = (v) => [v[0], y(v, th / 2), v[1], 0, 1, 0, cc], bot = (v) => [v[0] * 1.03, y(v, -th / 2), v[1] * 1.03, 0, -1, 0, ed];
        s.tri([0, th / 2 + 0.05, 0, 0, 1, 0, cc], top(A), top(B), true);
        s.tri([0, -th / 2, 0, 0, -1, 0, ed], bot(A), bot(B), true);
        const nx = A[0] + B[0], nz = A[1] + B[1], l = hypot(nx, nz) || 1, w = (rec) => { const o = rec.slice(); o[3] = nx / l; o[4] = 0; o[5] = nz / l; o[6] = ed; return o; };
        s.tri(w(bot(A)), w(bot(B)), w(top(B)), true); s.tri(w(bot(A)), w(top(B)), w(top(A)), true);
      }
    }
    s.at();
  };
  for (let i = 0; i < 4; i++) { M.mesh('spine' + i, lay(i, false), { part: 'cairn', st: [0, 0] }); M.mesh('spine' + i, lay(i, true), { part: 'cairn', st: [1, 9] }); }
  M.galls('spine0', [[0.1, 1.2, -0.2, 0.75, 0.05, -0.05], [-0.28, 1.12, -0.05, 0.5, -0.2, 0.05], [0.34, 1.1, -0.38, 0.45, 0.2, -0.1]]);
  // face
  M.mesh('head', (s) => {
    s.loft([[0, 0.05, -0.34, 0.33, 0.38], [0, 0.02, -0.02, 0.34, 0.37], [0, -0.1, 0.4, 0.23, 0.26], [0, -0.19, 0.78, 0.17, 0.17]], (nx, ny, nz, x, y, z) => (z > 0.62 ? mix(P.hide, '#1f2136', 0.6) : ny > 0.35 && abs(x) < 0.12 ? P.belly : P.hide), { seg: 14 });
    for (const m of [1, -1]) { s.at(0, 0, 0, 0, 0, 0, 1, m).loft([[0.3, 0.08, -0.22, 0.09, 0.05], [0.55, 0.0, -0.3, 0.12, 0.05], [0.76, -0.12, -0.36, 0.03, 0.02]], P.hide, { seg: 7 }); s.ball(0.1, -0.13, 0.86, 0.035, 0.045, 0.05, '#1b1630', 6); }
    s.at().ball(0, 0.36, -0.2, 0.3, 0.2, 0.26, wool, 9);
  }, { part: 'head' });
  M.mesh('jaw', (s) => s.loft([[0, 0, 0, 0.2, 0.12], [0, 0, 0.42, 0.15, 0.1], [0, 0.01, 0.72, 0.1, 0.07]], P.hide, { seg: 9 }), { part: 'head' });
  M.joint('beard', 'jaw', 0, -0.07, 0.5, { spr: [40, 4, 0.05] });
  M.mesh('beard', (s) => s.loft([[0, 0.05, 0, 0.12, 0.12], [0, -0.25, -0.03, 0.13, 0.11], [0, -0.62, -0.1, 0.02, 0.02]], P.fleece, { seg: 7, up: [0, 0, 1] }), { part: 'head' });
  M.eyes([[0.27, 0.1, 0.12, 0.095]], { fwd: 0.45, slit: true });
  // horns: back, round, forward into hooks
  const curl = (t) => { const a = -0.55 + t * 4.9, R0 = lerp(0.6, 0.34, t); return [0.22 + t * 0.78, 0.34 + (sin(a + 1.25) * R0 - 0.38) * 0.98 + 0.05, -0.52 - cos(a + 1.25) * R0 * 1.02 + t * 0.34, lerp(0.2, 0.045, t)]; };
  const horn = (m, t1) => (s) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16 * t1, c = curl(t), k = 1 + (i % 2 ? 0.06 : -0.03); pts.push([c[0], c[1], c[2], c[3] * k, c[3] * k]); } s.at(0, 0, 0, 0, 0, 0, 1, m).loft(pts, (nx, ny, nz, x, y, z, t) => mix(P.horn, t > 0.85 ? '#5d5148' : '#8f7a5a', t > 0.85 ? 0.7 : (floor(t * 17) % 2) * 0.45), { seg: 9, cap: [0.2, t1 < 1 ? 0.1 : 0.4] }); };
  M.mesh('head', horn(1, 1), { part: 'horns' });
  M.mesh('head', horn(-1, 1), { part: 'horns', st: [0, 0] });
  M.mesh('head', horn(-1, 0.5), { part: 'horns', st: [1, 9] });
  for (let i = 0; i < 5; i++) for (const m of [1, -1]) {
    const t = 0.12 + i * 0.17, a = curl(t - 0.018), b = curl(t + 0.018);
    M.mesh('head', (s) => s.at(0, 0, 0, 0, 0, 0, 1, m).loft([[a[0], a[1], a[2], a[3] * 1.2], [b[0], b[1], b[2], b[3] * 1.2]], P.band, { seg: 9, cap: [0.15, 0.15] }), { mat: 'band' + i, part: 'horns', st: m < 0 && i > 2 ? [0, 0] : null });
  }
  M.capAt.horns = [M.hd, 0, 0.35, -0.25, 1, 0, 0];
  R.legs.forEach((l, k) => {
    const part = ['forelegL', 'forelegR', 'hindlegL', 'hindlegR'][k], fore = k < 2;
    M.leg(k, fore ? [0.42, 0.21, 0.15] : [0.5, 0.21, 0.15], P.hide, part, { col2: mix(P.hide, P.hoof, 0.4), extra: (s, q) => s.ball(0, -q.lower + 0.24, -0.04, 0.2, 0.17, 0.2, P.fleece, 8) });
    M.mesh(M.lg[k][2], (s) => { for (const x of [-0.11, 0.11]) s.loft([[x, 0.3, -0.03, 0.1, 0.12], [x * 1.15, 0.0, 0.08, 0.12, 0.19]], P.hoof, { seg: 7, up: [0, 0, 1], cap: [0.4, 0], flat: true }); }, { part, st: fore ? [0, 0] : null });
    if (fore) M.mesh(M.lg[k][2], (s) => { s.loft([[-0.11, 0.3, -0.03, 0.1, 0.12], [-0.12, 0.0, 0.08, 0.12, 0.19]], P.hoof, { seg: 7, up: [0, 0, 1], cap: [0.4, 0], flat: true }).loft([[0.11, 0.3, -0.03, 0.1, 0.12], [0.12, 0.13, 0.02, 0.1, 0.13]], '#7a7f96', { seg: 6, up: [0, 0, 1], cap: [0.4, 0], flat: true }); }, { part, st: [1, 9] });
  });
  M.tl.forEach((j, i) => M.mesh(j, (s) => s.ball(0, 0, -0.12, 0.24 - i * 0.03, 0.24 - i * 0.03, 0.24, wool, 8), { part: 'flank' }));
};

// ---------------------------------------------------------------- Wisplure Skulk
MAKE.skulk = (M, P, R) => {
  const spots = (nx, ny, nz, x, y, z) => { if (ny < -0.35) return P.belly; const h = hash1(floor(x * 3.1) * 7 + floor(z * 3.3) * 31 + 5); return ny > -0.1 && h > 0.86 ? P.spot : mix(P.hide, '#0f2226', sst(0.2, 0.9, ny) * 0.55); };
  for (let i = 0; i < 4; i++) M.barrel(i, spots, { part: 'back', seg: 18, first: 0.92, last: 0.74 });
  for (let i = 0; i < 4; i++) M.mesh('spine' + i, (s) => { const q = R.spine[i]; for (let k = 0; k < 4; k++) { const z = (0.38 - k * 0.25) * q[0], h = 0.2 + 0.09 * sin(k * 2 + i); s.spike([0, q[2] * 0.9, z + 0.16], [0, q[2] + h, z - 0.16], 0.13, mix(P.hide, P.spot, 0.35), 4); } }, { part: 'back', ink: 0.04 });
  M.galls('spine1', [[0.22, 0.66, 0.3, 0.42, 0.12, -0.08], [-0.25, 0.66, -0.05, 0.5, -0.12, -0.1], [0.18, 0.68, -0.45, 0.36, 0.1, -0.1]]);
  M.galls('spine2', [[-0.2, 0.68, 0.35, 0.34, -0.1, -0.1], [0.24, 0.66, -0.1, 0.45, 0.14, -0.1]]);
  M.mesh('neck0', (s) => s.loft([[0, 0, -0.35, 0.95, 0.66], [0, 0, 0.4, 0.98, 0.56]], spots, { seg: 18 }), { part: 'frill' });
  M.mesh('neck0', (s) => s.ball(0, -0.3, 0.25, 0.66, 0.36, 0.56, mix(P.belly, P.frill, 0.18), 12), { part: 'frill', grow: 'puff' });
  // flat shovel of a head; the mouth runs from ear to ear
  M.mesh('head', (s) => {
    s.loft([[0, 0.08, -0.72, 0.92, 0.44], [0, 0.08, -0.2, 1.08, 0.42], [0, 0.05, 0.4, 0.98, 0.32], [0, 0.0, 0.82, 0.62, 0.2]], (nx, ny, nz, x, y, z) => (ny < -0.55 ? P.mouth : ny < -0.12 ? mix(P.belly, P.hide, 0.3) : spots(nx, ny, nz, x, y, z)), { seg: 20 });
    for (const m of [1, -1]) s.at(0, 0, 0, 0, 0, 0, 1, m).ball(0.42, 0.42, -0.1, 0.2, 0.13, 0.26, P.hide, 9).ball(0.18, 0.12, 0.98, 0.05, 0.04, 0.04, '#0f1a20', 6);
    for (let i = 0; i < 9; i++) { const a = lerp(-1.25, 1.25, i / 8); s.at().spike([sin(a) * 0.82, -0.14, 0.02 + cos(a) * 0.86], [sin(a) * 0.8, -0.34, 0.02 + cos(a) * 0.84], 0.055, P.claw, 4); }
  }, { part: 'head' });
  M.mesh('jaw', (s) => {
    s.loft([[0, 0, -0.02, 0.92, 0.22], [0, 0, 0.6, 1.0, 0.22], [0, 0.03, 1.1, 0.84, 0.17], [0, 0.06, 1.46, 0.46, 0.1]], (nx, ny) => (ny > 0.5 ? P.mouth : P.belly), { seg: 18 });
    for (let i = 0; i < 8; i++) { const a = lerp(-1.15, 1.15, i / 7); s.spike([sin(a) * 0.86, 0.12, 0.68 + cos(a) * 0.74], [sin(a) * 0.84, 0.31, 0.68 + cos(a) * 0.72], 0.05, P.claw, 4); }
  }, { part: 'head' });
  M.eyes([[0.5, 0.5, 0.04, 0.1], [0.74, 0.34, 0.2, 0.075], [0.36, 0.42, 0.34, 0.07]], { fwd: 0.5, up: 0.25, lid: P.hide });
  // gill fans: three a side, each side one spring joint that opens when it is cross
  const fan = (torn) => (s) => { for (let i = 0; i < 3; i++) {
    const n = 7, L = 1.0 - i * 0.14, pts = [[0, 0]];
    for (let k = 0; k <= n; k++) { const a = lerp(-0.62, 0.62, k / n), h = hash1(i * 9 + k), r = L * (k % 2 ? 1 : 0.86) * (torn ? (h < 0.45 ? 0.35 : 0.8) : 1); pts.push([cos(a) * r, sin(a) * r]); }
    s.at(0, 0.02, 0.18 - i * 0.26, 0, 0.55 + i * 0.12, 0.62 - i * 0.62).slab(pts, 0.06, P.frill, { center: [0.2, 0], grad: (x, y) => mix(mix(P.frill, P.mouth, 0.55), P.frill, clamp01(hypot(x, y) * 1.2)) });
  } s.at(); };
  for (const m of [1, -1]) {
    const n = 'frill' + (m > 0 ? 'L' : 'R');
    M.joint(n, 'neck0', m * 0.86, 0.12, 0.1, { spr: [30, 3.2, 0.04], drv: (b, o) => { o.yaw = m * (0.75 - 1.05 * b._.r.open); o.roll = m * 0.25 * b._.r.open; } });
    for (const st of [0, 1]) M.mesh(n, (s) => { const f = fan(!!st), t = new Shape(); f(t); for (let i = 0; i < t.p.length; i += 9) { const v = [0, 3, 6].map((k) => [t.p[i + k] * m, t.p[i + k + 1], t.p[i + k + 2], t.n[i + k] * m, t.n[i + k + 1], t.n[i + k + 2], [t.c[i + k], t.c[i + k + 1], t.c[i + k + 2]]]); s.tri(v[0], v[1], v[2]); } }, { part: 'frill', st: st ? [1, 9] : [0, 0], ink: 0.045 });
  }
  // the lure: six whip segments, then the lantern
  let prev = 'head';
  for (let i = 0; i < 6; i++) {
    const n = 'lure' + i;
    M.joint(n, prev, 0, i ? 0 : 0.42, i ? 0.44 : 0.12, { pitch: i ? -0.36 : 1.3, spr: [i < 2 ? 60 : 38, 4.2, 0.035], drv: (b, o) => { const d = b._.r.dark; o.pitch = -0.3 * d + 0.05 * sin(b._.t * 1.7 + i * 0.7) - 0.12 * b._.r.ch[CH.puff]; o.yaw = 0.06 * sin(b._.t * 1.1 + i); } });
    M.mesh(n, (s) => { s.loft([[0, 0, -0.03, 0.085 - i * 0.008], [0, 0, 0.46, 0.077 - i * 0.008]], mix(P.hide, P.spot, i * 0.12), { seg: 7 }); if (i === 5) s.ball(0, 0, 0.5, 0.12, 0.12, 0.1, P.claw, 8); }, { part: 'lure', ink: 0.035 });
    prev = n;
  }
  M.mesh('lure5', (s) => { s.ball(0, 0, 0.78, 0.32, 0.36, 0.32, P.lure, 12); }, { mat: 'lure', part: 'lure', st: [0, 0], ink: 0.04 });
  M.mesh('lure5', (s) => { s.ball(0, 0, 0.78, 0.62, 0.62, 0.62, P.lure, 10); }, { mat: 'halo', part: 'lure', st: [0, 0] });
  M.mesh('lure5', (s) => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; s.spike([cos(a) * 0.14, sin(a) * 0.14, 0.54], [cos(a) * 0.3, sin(a) * 0.3, 0.72 + hash1(i) * 0.22], 0.09, mix(P.lure, '#4a6a70', 0.55), 3); } }, { part: 'lure', st: [1, 9], ink: 0.03 });
  M.capAt.lure = [M.names.lure5, 0, 0, 0.75, 0, 0, 1];
  R.legs.forEach((l, k) => {
    const part = ['forelegL', 'forelegR', 'hindlegL', 'hindlegR'][k], m = l.side, fore = k < 2;
    M.leg(k, [0.34, 0.25, 0.19], twoTone(P.hide, P.belly, -0.6), part);
    const hand = (cut) => (s) => { s.at(0, 0, 0, 0, 0, 0, 1, m).ball(0, 0.12, 0.05, 0.27, 0.12, 0.27, P.hide, 9); [-0.75, -0.25, 0.25, 0.75].forEach((a, i) => { const r = cut && i > 1 ? 0.32 : 0.62; s.loft([[sin(a) * 0.15, 0.1, 0.05 + cos(a) * 0.15, 0.09, 0.07], [sin(a) * r, 0.06, 0.05 + cos(a) * r, 0.05, 0.05]], P.hide, { seg: 6 }); if (!(cut && i > 1)) s.ball(sin(a) * r, 0.07, 0.05 + cos(a) * r, 0.09, 0.07, 0.09, P.spot, 6); }); };
    M.mesh(M.lg[k][2], hand(false), { part, st: fore ? [0, 0] : null });
    if (fore) M.mesh(M.lg[k][2], hand(true), { part, st: [1, 9] });
  });
  const n = R.tail.n;
  M.tl.forEach((j, i) => M.mesh(j, (s) => {
    const r0 = lerp(R.tail.r0, R.tail.r1, i / n), r1 = lerp(R.tail.r0, R.tail.r1, (i + 1) / n), L = R.tail.len, f = (t) => R.tail.paddle * sin(clamp01((t + 0.35) / 1.25) * PI) * 1.0;
    s.loft([[0, 0, 0.06, r0, r0 * 0.95], [0, 0, -L, r1, r1 * 0.95]], spots, { seg: 12, cap: [0.4, 0.4] });
    const a = f(i / n), b = f((i + 1) / n), c = i === n - 1 ? 0.45 : 0;
    s.at(0, 0, 0, 0, PI / 2, 0).slab([[0.04, 0], [0.04, a], [L * 0.5, (a + b) / 2 + 0.05], [L + c * 0.4, b], [L + c, 0], [L + c * 0.4, -b * 0.6], [L * 0.5, -(a + b) * 0.3], [0.04, -a * 0.6]], 0.09, P.hide, { center: [L * 0.5, 0], grad: (x, y) => mix(P.hide, P.spot, clamp01(abs(y) * 0.95 - 0.12)) });
  }, { part: 'tail' }));
};

// ---------------------------------------------------------------- Kilnback Rumbler
MAKE.kilnback = (M, P, R) => {
  const wr = (nx, ny, nz, x, y, z) => (ny < -0.45 ? P.belly : floor(z * 7 + 40) % 2 ? P.hide : mix(P.hide, P.belly, 0.16));
  M.mesh('spine1', (s) => s.ball(0, -0.18, 0, 2.02, 0.86, 2.3, twoTone(P.hide, P.belly, -0.25), 18), { part: 'belly' });
  M.mesh('spine1', (s) => { for (let r = -1; r <= 1; r++) for (const m of [1, -1]) s.box(m * 0.62, -0.96 + abs(r) * 0.12, r * 1.05, 1.14, 0.22, 0.95, r ? P.belly : mix(P.belly, '#ffffff', 0.12)); }, { part: 'belly' });
  const RX = 2.32, RY = 2.35, RZ = 2.62, dome = (a, t, k = 1) => [cos(a) * cos(t) * RX * k, 0.02 + sin(t) * RY * k, sin(a) * cos(t) * RZ * k];
  M.mesh('spine1', (s) => s.ball(0, 0.02, 0, RX * 0.965, RY * 0.965, RZ * 0.965, P.crack, 22), { mat: 'crack' });
  // courses of glazed brick with gaps that let the fire show
  M.mesh('spine1', (s) => {
    const rows = 7;
    for (let r = 0; r < rows; r++) {
      const t0 = -0.02 + r * 0.205, t1 = t0 + 0.19, n = max(6, round(21 * cos((t0 + t1) / 2))), off = (r % 2) * 0.5;
      for (let i = 0; i < n; i++) {
        const h = hash1(r * 57 + i * 3), g = 0.035 / max(0.35, cos(t0)), a0 = (i + off) / n * TAU + g, a1 = (i + 1 + off) / n * TAU - g;
        if (h > 0.955 && r > 0 && r < 6) continue;
        const k = 1.0 + h * 0.035, col = h > 0.78 ? P.glaze : h > 0.3 ? P.shell : mix(P.shell, P.slag, 0.32), c = rgb(col), e = mix(col, P.slag, 0.55);
        const q = [dome(a0, t0, k), dome(a1, t0, k), dome(a1, t1, k), dome(a0, t1, k)], w = [dome(a0, t0, 0.94), dome(a1, t0, 0.94), dome(a1, t1, 0.94), dome(a0, t1, 0.94)];
        const N = dome((a0 + a1) / 2, (t0 + t1) / 2, 1), nl = hypot(N[0], N[1], N[2]), nx = N[0] / nl, ny = N[1] / nl, nz = N[2] / nl, rec = (v, x, y, z, cc) => [v[0], v[1], v[2], x, y, z, cc];
        s.tri(rec(q[0], nx, ny, nz, c), rec(q[1], nx, ny, nz, c), rec(q[2], nx, ny, nz, c), true); s.tri(rec(q[0], nx, ny, nz, c), rec(q[2], nx, ny, nz, c), rec(q[3], nx, ny, nz, c), true);
        const mid = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2, (q[0][2] + q[2][2]) / 2];
        for (let j = 0; j < 4; j++) { const A = q[j], B = q[(j + 1) % 4], x = (A[0] + B[0]) / 2 - mid[0], y = (A[1] + B[1]) / 2 - mid[1], z = (A[2] + B[2]) / 2 - mid[2], C2 = w[(j + 1) % 4], D2 = w[j]; s.tri(rec(A, x, y, z, e), rec(B, x, y, z, e), rec(C2, x, y, z, e), true); s.tri(rec(A, x, y, z, e), rec(C2, x, y, z, e), rec(D2, x, y, z, e), true); }
      }
    }
  }, { part: 'shell', ink: 0.05 });
  M.mesh('spine1', (s) => { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, h = hash1(i + 90); s.at(cos(a) * RX * 1.02, -0.12, sin(a) * RZ * 1.02, 0, PI / 2 - a, 0).box(0, 0, 0, 0.78, 0.36, 0.3, h > 0.5 ? mix(P.shell, P.slag, 0.45) : P.slag, 0.9); } s.at(); }, { part: 'shell' });
  const pipe = (s, x, z, h, lean, rough) => { s.at(x, RY * 0.83, z, 0, 0, lean).loft([[0, -0.1, 0, 0.42], [0, 0.15, 0, 0.33], [0, h - 0.12, 0, 0.3], [0, h, 0, 0.3]], P.shell, { seg: 9, up: [0, 0, 1], cap: [0, rough ? 0 : 0], flat: true }); if (!rough) { s.loft([[0, h - 0.06, 0, 0.4], [0, h + 0.14, 0, 0.42]], P.glaze, { seg: 9, up: [0, 0, 1], cap: [0, 0], flat: true }); s.ball(0, h + 0.14, 0, 0.27, 0.05, 0.27, P.vent, 9); } else for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; s.spike([cos(a) * 0.24, h - 0.05, sin(a) * 0.24], [cos(a) * 0.27, h + 0.1 + hash1(i + x) * 0.22, sin(a) * 0.27], 0.11, mix(P.shell, P.slag, 0.4), 3); } s.at(); };
  M.mesh('spine1', (s) => pipe(s, 0.72, -0.3, 0.92, -0.14), { part: 'vents', st: [0, 0] });
  M.mesh('spine1', (s) => pipe(s, 0.72, -0.3, 0.2, -0.14, true), { part: 'vents', st: [1, 9] });
  M.mesh('spine1', (s) => pipe(s, -0.72, -0.15, 0.92, 0.16), { part: 'vents', st: [0, 1] });
  M.mesh('spine1', (s) => pipe(s, -0.72, -0.15, 0.16, 0.16, true), { part: 'vents', st: [2, 9] });
  M.mesh('spine1', (s) => { for (const x of [0.72, -0.72]) s.ball(x, RY * 0.86 + 0.12, x > 0 ? -0.3 : -0.15, 0.5, 0.3, 0.5, P.vent, 9); }, { mat: 'halo', part: 'vents', st: [2, 9] });
  M.capAt.vents = [M.sp[1], 0, RY + 0.25, -0.22, 1, 0, 0];
  M.galls('spine1', [[0, RY * 0.95, 0.45, 0.62, 0, 0.12], [0.28, RY * 0.93, 0.3, 0.42, 0.16, 0], [-0.26, RY * 0.93, 0.55, 0.4, -0.14, 0.1]]);
  M.nk.forEach((j, i) => M.mesh(j, (s) => { const r0 = [0.78, 0.66, 0.58][i], r1 = [0.66, 0.58, 0.5][i]; s.loft([[0, 0, -0.32, r0, r0], [0, 0, -0.1, r0 * 0.93, r0 * 0.93], [0, 0, 0.1, lerp(r0, r1, 0.6) * 1.04, lerp(r0, r1, 0.6) * 1.04], [0, 0, 0.36, r1, r1]], wr, { seg: 13 }); }, { part: 'head' }));
  M.mesh('head', (s) => {
    s.loft([[0, 0.02, -0.42, 0.48, 0.46], [0, 0.04, 0.0, 0.56, 0.5], [0, 0.0, 0.4, 0.4, 0.36]], (nx, ny, nz, x, y, z) => (ny > 0.55 && hash1(floor(x * 5) + floor(z * 5) * 9) > 0.6 ? mix(P.hide, P.slag, 0.4) : wr(nx, ny, nz, x, y, z)), { seg: 14 });
    s.loft([[0, 0.03, 0.34, 0.37, 0.33], [0, 0.0, 0.68, 0.22, 0.24], [0, -0.22, 0.88, 0.05, 0.08]], P.beak, { seg: 11, cap: [0.2, 0.5] });
    for (const m of [1, -1]) s.at(0, 0, 0, 0, 0, 0, 1, m).ball(0.36, 0.34, 0.16, 0.19, 0.1, 0.24, P.slag, 8).ball(0.44, 0.02, 0.2, 0.13, 0.11, 0.15, mix(P.hide, P.belly, 0.4), 7);
  }, { part: 'head' });
  M.mesh('jaw', (s) => s.loft([[0, 0, 0, 0.38, 0.14], [0, 0, 0.42, 0.29, 0.13], [0, 0.04, 0.72, 0.09, 0.07]], P.beak, { seg: 9 }), { part: 'head' });
  M.joint('whisk', 'jaw', 0, -0.06, 0.42, { spr: [30, 3.4, 0.05] });
  M.mesh('whisk', (s) => { for (const w of [[-0.24, 0.05, 0.55], [-0.12, 0.12, 0.72], [0, 0.14, 0.85], [0.12, 0.12, 0.74], [0.24, 0.05, 0.52]]) s.spike([w[0], 0.05, w[1]], [w[0] * 1.35, -w[2], w[1] - 0.08], 0.1, mix('#d9d2cc', P.slag, hash1(w[0] * 9) * 0.35), 5); }, { part: 'head', ink: 0.035 });
  M.eyes([[0.41, 0.17, 0.24, 0.12]], { fwd: 0.6 });
  R.legs.forEach((l, k) => {
    const part = ['forelegL', 'forelegR', 'hindlegL', 'hindlegR'][k], fore = k < 2;
    M.leg(k, [0.72, 0.58, 0.5], wr, part, { seg: 11 });
    const pot = (broken) => (s) => {
      s.loft([[0, 0.78, 0, 0.44], [0, 0.18, 0, 0.6], [0, 0.16, 0, 0.72], [0, 0.0, 0, 0.72]], (nx, ny, nz, x, y) => (y < 0.2 ? P.glaze : P.shell), { seg: 12, up: [0, 0, 1], cap: [0.1, 0], flat: true });
      if (broken) for (let i = 0; i < 5; i++) { const a = -0.7 + i * 0.5; s.spike([sin(a) * 0.6, 0.02, cos(a) * 0.6], [sin(a) * 0.7, 0.3 + hash1(i) * 0.3, cos(a) * 0.68], 0.17, P.slag, 3); }
      else for (const x of [-0.32, 0, 0.32]) s.ball(x, 0.1, 0.66, 0.15, 0.13, 0.17, P.beak, 7);
    };
    M.mesh(M.lg[k][2], pot(false), { part, st: fore ? [0, 0] : null });
    if (fore) M.mesh(M.lg[k][2], pot(true), { part, st: [1, 9] });
  });
  M.tl.forEach((j, i) => M.mesh(j, (s) => {
    const n = R.tail.n, r0 = lerp(R.tail.r0, R.tail.r1, i / n), r1 = lerp(R.tail.r0, R.tail.r1, (i + 1) / n);
    s.loft([[0, 0, 0.08, r0, r0 * 0.9], [0, 0, -R.tail.len, r1, r1 * 0.9]], wr, { seg: 10 });
    if (i < n - 1) return;
    s.ball(0, 0, -0.95, 0.9, 0.72, 0.86, (nx, ny, nz, x, y, z) => (hash1(floor(x * 4) + floor(y * 4) * 5 + floor(z * 4) * 11) > 0.82 ? P.crack : P.slag), 9, true);
    s.at(0.75, 0.25, -0.8, 0, 0.4, 0).hoop(0, 0, 0, 0.22, 0.055, P.beak, 12, 5).at(-0.6, 0.45, -1.2, 0.5, -0.6, 0).hoop(0, 0, 0, 0.2, 0.05, '#9fc4d8', 12, 5);
    s.at(0.1, 0.62, -0.75, 0.4, 0, 0.3).loft([[0, 0, 0, 0.16], [0, 0.26, 0, 0.23]], '#f1e6d2', { seg: 9, up: [0, 0, 1], cap: [0.3, 0] }).at(-0.62, -0.25, -0.7, 0, 0, 1.4).loft([[0, 0, 0, 0.12], [0, 0.3, 0, 0.18]], P.glaze, { seg: 8, up: [0, 0, 1], cap: [0.3, 0] }).at();
    for (const v of [[0.5, -0.3, -1.6], [-0.35, 0.2, -1.85], [0.85, 0.0, -1.35], [-0.95, 0.05, -1.0]]) s.spike([v[0] * 0.6, v[1] * 0.6, -0.95 + (v[2] + 0.95) * 0.6], v, 0.2, P.slag, 4);
  }, { part: 'club' }));
};

// ---------------------------------------------------------------- Hushwing Greatmoth
/** Frosted-window pattern over a whole wing; u runs from the root to the tip, v from the trailing to the leading edge. */
function wingTexture(P, hind) {
  if (!hasDom) return null;
  return canvasTexture(512, 320, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, hind ? P.wing2 : '#e9f2ff'); g.addColorStop(0.35, P.wing); g.addColorStop(1, hind ? P.wing : P.wing2);
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    const R = makeRng(hind ? 77 : 31);
    for (let i = 0; i < 46; i++) {                              // frost ferns
      let x = R() * w, y = R() * h, a = R() * 6.28;
      c.strokeStyle = 'rgba(255,255,255,' + (0.2 + R() * 0.35) + ')'; c.lineWidth = 1.5 + R() * 2;
      c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 7; k++) { x += cos(a) * 13; y += sin(a) * 13; a += (R() - 0.5) * 0.7; c.lineTo(x, y); c.moveTo(x + cos(a + 1.1) * 12, y + sin(a + 1.1) * 12); c.lineTo(x, y); c.lineTo(x + cos(a - 1.1) * 12, y + sin(a - 1.1) * 12); c.moveTo(x, y); }
      c.stroke();
    }
    c.strokeStyle = '#4a5fa0'; c.lineWidth = 7; c.lineJoin = 'round';   // leading: panes of a window
    for (let i = 1; i < 6; i++) { const x = i / 6 * w; c.beginPath(); c.moveTo(0, h * 0.62); c.quadraticCurveTo(x * 0.7, h * 0.55, x, 0); c.stroke(); }
    for (const y of [0.3, 0.62, 0.88]) { c.beginPath(); c.moveTo(0, h * 0.62); c.quadraticCurveTo(w * 0.5, h * y, w, h * (y - 0.1)); c.stroke(); }
    c.fillStyle = '#4a5fa0'; for (let i = 0; i < 13; i++) { c.beginPath(); c.arc((i + 0.5) / 13 * w, h - 4, 22, 0, 7); c.fill(); }
    c.fillStyle = '#f2f7ff'; for (let i = 0; i < 13; i++) { c.beginPath(); c.arc((i + 0.5) / 13 * w, h - 1, 11, 0, 7); c.fill(); }
    if (hind) {                                                 // the moon-eye
      const x = w * 0.56, y = h * 0.44;
      for (const q of [[78, '#3a4a7a'], [66, P.eyespot], [44, '#fff8e0'], [30, '#1e1a3a']]) { c.fillStyle = q[1]; c.beginPath(); c.arc(x, y, q[0], 0, 7); c.fill(); }
      c.fillStyle = '#fff8e0'; c.beginPath(); c.arc(x + 12, y - 12, 26, 0, 7); c.fill(); c.fillStyle = '#1e1a3a'; c.beginPath(); c.arc(x + 20, y - 16, 24, 0, 7); c.fill();
    }
  });
}
MAKE.hushwing = (M, P, R) => {
  const fur = twoTone(P.hide, P.belly, -0.35), band = (nx, ny, nz, x, y, z) => { const k = floor((z + 5) * 3.4) % 2; return k ? P.belly : ny < -0.4 ? mix(P.belly, P.hide, 0.4) : P.hide; };
  const collar = (rad, L, z, r0, n, lean) => (s) => { for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const a = (i + k * 0.5) / n * TAU, h = hash1(i + k * 20), r = rad * (1 - k * 0.12), l = L * (0.85 + h * 0.35); s.spike([sin(a) * r * 0.72, cos(a) * r * 0.72, z - k * 0.2], [sin(a) * (r + l * 0.7), cos(a) * (r + l * 0.7) - 0.06, z + lean * l - k * 0.25], r0, k ? mix(P.ruff, P.belly, 0.2) : P.ruff, 5, 0.35); } };
  M.barrel(0, fur, { part: 'thorax', first: 0.8, add: collar(0.95, 0.72, 0.42, 0.26, 13, 0.35) }); M.barrel(1, fur, { part: 'thorax' });
  M.barrel(2, band, { part: 'abdomen' }); M.barrel(3, band, { part: 'abdomen', last: 0.55 });
  for (const i of [2, 3]) M.mesh('spine' + i, (s) => { const q = R.spine[i]; for (const z of [0.3, -0.02, -0.34]) { const k = 1.04 - (i === 3 ? 0.18 * (0.3 - z) : 0); s.loft([[0, 0, z + 0.05, q[1] * k, q[2] * k], [0, 0, z - 0.05, q[1] * k, q[2] * k]], '#bfe6ff', { seg: 16, cap: [0, 0] }); } }, { mat: 'glowband', part: 'abdomen' });
  M.mesh('neck0', (s) => { s.ball(0, 0, 0, 0.72, 0.7, 0.5, P.ruff, 12); collar(0.66, 0.5, 0.05, 0.2, 11, 0.55)(s); }, { part: 'head' });
  M.galls('spine0', [[0, 0.86, 0.02, 0.55, 0, -0.1], [0.26, 0.82, -0.2, 0.4, 0.15, -0.1], [-0.26, 0.82, -0.14, 0.44, -0.15, -0.1]]);
  M.mesh('head', (s) => {
    s.ball(0, 0, 0, 0.56, 0.52, 0.5, P.hide, 14).ball(0, -0.2, 0.34, 0.2, 0.16, 0.16, P.belly, 9);
    s.loft([[0, -0.28, 0.44, 0.05], [0, -0.44, 0.5, 0.045], [0, -0.52, 0.38, 0.04], [0, -0.44, 0.3, 0.03]], P.leg, { seg: 6, up: [1, 0, 0] });
    for (let i = 0; i < 7; i++) s.spike([(i - 3) * 0.1, 0.4, 0.12], [(i - 3) * 0.17, 0.74 - abs(i - 3) * 0.05, 0.16], 0.09, P.ruff, 4);
  }, { part: 'head' });
  M.eyes([[0.38, 0.07, 0.24, 0.27]], { fwd: 0.62, color: '#4a3f8a', lid: P.belly, one: true });
  const comb = (m, L, bent) => (s) => {
    const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([sin(t * 1.0) * L * 0.3, t * L * (bent && t > 0.5 ? 0.72 : 0.9), (t * t * 0.55 - (bent ? max(0, t - 0.45) * 1.1 : 0)) * L, 0.055 - t * 0.03]); }
    s.at(0, 0, 0, 0, 0, 0, 1, m).loft(pts, P.antenna, { seg: 6, up: [0, 0, 1] });
    for (let i = 1; i < 9; i++) for (const d of [1, -1]) { const q = pts[min(8, i)], l = 0.46 * sin((i / 9) * PI * 0.85 + 0.35); s.spike([q[0], q[1] - 0.03, q[2]], [q[0] + d * l, q[1] + l * 0.38, q[2] + 0.04], 0.045, i % 2 ? P.antenna : P.wing, 4); }
  };
  for (const m of [1, -1]) {
    const n = 'ant' + (m > 0 ? 'L' : 'R');
    M.joint(n, 'head', m * 0.2, 0.4, 0.12, { pitch: -0.35, roll: -m * 0.12, spr: [28, 3, 0.05], drv: (b, o) => { o.pitch = 0.08 * sin(b._.t * 1.3 + m) - 0.3 * b._.r.ch[CH.puff]; } });
    M.mesh(n, comb(m, 1.8, false), { part: 'antennae', st: [0, 0], ink: 0.035 });
    M.mesh(n, m > 0 ? comb(m, 0.62, false) : comb(m, 1.7, true), { part: 'antennae', st: [1, 9], ink: 0.035 });
  }
  M.capAt.antennae = [M.hd, 0, 1.05, 0.25, 0, 0.94, 0.34];
  // wings: rigid panes hinged to each other. Geometry spans +X, chord along Z, 8 cm thick.
  for (const W of M.wg) {
    const n = W.js.length, L = W.w.len, Cc = W.w.chord, m = W.side, seg = L / n, part = m > 0 ? 'wingL' : 'wingR';
    const lead = (t) => (W.hind ? 0.32 + 0.12 * sin(t * PI) - 0.3 * t * t : 0.16 + 0.34 * sin(t * PI * 0.62) - 0.02 * t) * Cc, trail = (t) => (W.hind ? -0.2 - 0.62 * sin(min(1, t * 0.86 + 0.14) * PI * 0.93) + 0.05 * sin(t * 25) : -0.12 - 0.5 * sin(t * PI * 0.72 + 0.1) * (1 - t * 0.22) + 0.035 * sin(t * 28)) * Cc;
    const outline = (i, hole) => {
      const t0 = i / n, up = [], dn = [], K = 7;
      for (let k = 0; k <= K; k++) {
        const t = t0 + k / K / n, x = (t - t0) * L, tipK = i === n - 1 ? sqrt(max(0, 1 - pow6(k / K))) : 1;
        const mid = (lead(t) + trail(t)) / 2;
        up.push([x, lerp(mid, lead(t), tipK)]); let z = lerp(mid, trail(t), tipK);
        if (hole) z = lerp(z, mid, k === 2 || k === 5 ? 0.78 : k === 3 ? 0.3 : 0.05);
        dn.push([x, z]);
      }
      return up.concat(dn.reverse());
    };
    const pane = (i, hole) => (s) => {
      const uv = (x, y) => [clamp01((x + i * seg) / L), clamp01((y + 0.66 * Cc) / (1.16 * Cc))], pts = outline(i, hole);
      const t = new Shape(); t.u = []; t.slab(pts, 0.1, '#ffffff', { uv, center: [seg * 0.5, (pts[4][1] * 0.6 + pts[pts.length - 5][1] * 0.4)] });
      for (let q = 0; q < t.p.length / 9; q++) { const v = [0, 1, 2].map((k) => { const a = (q * 3 + k) * 3, u = (q * 3 + k) * 2; return [t.p[a] * m, t.p[a + 2], t.p[a + 1], t.n[a] * m, t.n[a + 2], t.n[a + 1], [1, 1, 1], t.u[u], t.u[u + 1]]; }); s.tri(v[0], v[1], v[2], false); }
    };
    W.js.forEach((j, i) => {
      const last = i === n - 1;
      M.mesh(j, pane(i, false), { mat: W.hind ? 'wingH' : 'wingF', part, uv: true, st: last || i === n - 2 ? [0, 0] : null, ink: 0.06 });
      if (i === n - 2) M.mesh(j, pane(i, true), { mat: W.hind ? 'wingH' : 'wingF', part, uv: true, st: [1, 9], ink: 0.06 });
      if (!W.hind) M.mesh(j, (s) => {                            // spar and ice plates on the leading edge
        const a = lead(i / n), b = lead((i + 0.99) / n) * (last ? 0.62 : 1);
        s.at(0, 0, 0, 0, 0, 0, 1, m).loft([[0, 0.02, a - 0.04, 0.16 - i * 0.035], [seg, 0.02, b - 0.04, 0.12 - i * 0.035]], P.belly, { seg: 6, up: [0, 1, 0] });
        for (let k = 0; k < 3; k++) { const t = (k + 0.35) / 3, z = lerp(a, b, t), h = hash1(i * 5 + k); s.spike([t * seg, 0, z - 0.12], [t * seg + 0.45, 0.12 + h * 0.18, z + 0.3], 0.2 - i * 0.03, h > 0.5 ? '#e9fbff' : '#a8dcf8', 5, 0.4); }
      }, { part, st: last ? [0, 0] : null });
    });
  }
  R.legs.forEach((l, k) => {
    M.leg(k, [0.2, 0.12, 0.07], P.leg, 'legs', { seg: 7, extra: (s, q) => { for (let i = 0; i < 3; i++) s.spike([0, -q.lower * (0.3 + i * 0.2), -0.04], [0, -q.lower * (0.36 + i * 0.2), -0.24], 0.045, P.belly, 4); } });
    M.mesh(M.lg[k][2], (s) => { s.ball(0, 0.09, 0, 0.11, 0.1, 0.13, P.leg, 7); for (const x of [-0.07, 0.07]) s.spike([x, 0.08, 0.06], [x * 2, 0.01, 0.27], 0.035, P.antenna, 4); }, { part: 'legs', ink: 0.035 });
  });
  M.capAt.legs = [M.sp[1], 0, -1.0, 0.3, 0, 0, 1];
  for (const pre of ['tail', 'rib']) for (let i = 0; i < R.tail.n; i++) M.mesh(pre + i, (s) => {
    const L = R.tail.len, w = (t) => 0.1 + 0.2 * sin(t * PI * 0.94 + 0.12), a = w(i / R.tail.n), b = w((i + 1) / R.tail.n);
    s.at(0, 0, 0, PI / 2, 0, 0).slab([[-a, 0.03], [a, 0.03], [b, -L], [0, -L - 0.03], [-b, -L]], 0.05, mix(P.streamer, P.eyespot, i / R.tail.n * 0.6), { center: [0, -L / 2] }).at();
    if (i === R.tail.n - 1) s.at(0, 0, -L - 0.1, PI / 2, 0, 0).slab([[0, 0.25], [0.3, 0], [0.16, -0.5], [0, -0.32], [-0.16, -0.5], [-0.3, 0]], 0.06, P.eyespot).at();
  }, { part: 'streamers', ink: 0.03 });
};
const pow6 = (x) => { const y = x * x * x; return y * y; };

// ---------------------------------------------------------------- Skyglass Stilter
MAKE.stilter = (M, P, R) => {
  const shell = (nx, ny, nz, x, y, z) => (ny < -0.35 ? P.belly : abs(y - 0.25) < 0.1 ? P.joint : ny > 0.75 ? mix(P.hide, '#ffffff', 0.4) : P.hide);
  for (let i = 0; i < 3; i++) M.barrel(i, shell, { part: 'pod', seg: 20, first: 0.66, last: 0.6 });
  M.mesh('spine1', (s) => { s.at(0, -1.72, 0, PI / 2, 0, 0).hoop(0, 0, 0, 0.86, 0.16, P.joint, 22, 6).at(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; s.ball(sin(a) * 1.3, -1.5, cos(a) * 1.2, 0.14, 0.12, 0.14, P.joint, 7); } }, { part: 'pod' });
  for (const i of [0, 2]) M.mesh('spine' + i, (s) => { for (const m of [1, -1]) for (let k = 0; k < 3; k++) { const a = 0.75 + k * 0.34; s.at(0, 0, 0, 0, 0, 0, 1, m).spike([sin(a) * R.spine[i][1] * 0.94, cos(a) * R.spine[i][2] * 0.94, (k - 1) * 0.42], [sin(a) * R.spine[i][1] * 1.22, cos(a) * R.spine[i][2] * 1.26, (k - 1) * 0.5 + (i ? -0.3 : 0.3)], 0.17, k % 2 ? P.leg : P.leg2, 5, 0.45); } }, { part: 'pod' });
  // lamp-eye on a gimbal
  M.mesh('head', (s) => { s.hoop(0, 0, 0.12, 0.8, 0.13, P.joint, 24, 7); for (const m of [1, -1]) s.at(0, 0, 0, 0, 0, 0, 1, m).loft([[0.82, 0, 0.05, 0.13], [0.9, 0.42, -0.06, 0.11], [0.62, 0.86, -0.1, 0.12]], P.joint, { seg: 7, up: [0, 0, 1] }); s.at().ball(0, 0, -0.25, 0.7, 0.7, 0.55, P.belly, 14); }, { part: 'eye' });
  M.mesh('head', (s) => s.ball(0, 0, 0, 0.74, 0.74, 0.74, P.eye, 18), { mat: 'eye', part: 'eye', when: 'awake' });
  M.mesh('head', (s) => s.ball(0, 0, 0, 0.76, 0.76, 0.76, (nx, ny) => (abs(ny) < 0.12 ? '#4a3f7a' : P.hide), 18), { part: 'eye', when: 'asleep', ink: 0 });
  M.mesh('head', (s) => { s.ball(0, 0, 0.42, 0.37, 0.37, 0.37, P.iris, 14).ball(0, 0, 0.66, 0.19, 0.24, 0.16, '#1b1630', 10).ball(0.14, 0.17, 0.72, 0.09, 0.09, 0.07, '#ffffff', 7); }, { part: 'eye', when: 'awake', ink: 0 });
  M.mesh('head', (s) => { const o = [0.1, 0.12]; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3, r = 0.4 + hash1(i + 4) * 0.28, p = (k, t) => { const x = o[0] * (1 - t) + cos(a + k) * r * t, y = o[1] * (1 - t) + sin(a + k) * r * t; return [x, y, sqrt(max(0.02, 0.63 - x * x - y * y)) + (t < 0.95 ? 0.03 : 0)]; }; s.loft([[...p(0, 0.02), 0.05], [...p(0.12, 0.5), 0.035], [...p(-0.05, 1), 0.012]], '#2a2350', { seg: 4 }); } }, { part: 'eye', st: [1, 9], ink: 0 });
  // sail
  M.joint('sail', 'spine1', 0, 1.7, -0.1, { spr: [22, 2.6, 0.03], drv: (b, o) => { o.yaw = 0.1 * sin(b._.t * 0.7); o.roll = 0.05 * sin(b._.t * 0.9 + 1); } });
  const fin = (torn) => { const top = [[1.5, 0], [1.25, 0.8], [0.55, 1.75], [-0.5, 2.5], [-1.5, 2.75], [-1.32, 2.05], [-1.75, 1.7], [-1.5, 1.05], [-1.8, 0.6], [-1.45, 0]]; if (!torn) return top; return [[1.5, 0], [1.25, 0.8], [0.8, 1.35], [0.35, 0.7], [0.15, 1.55], [-0.2, 0.95], [-0.75, 1.7], [-0.7, 0.8], [-1.35, 1.1], [-1.2, 0.5], [-1.7, 0.45], [-1.45, 0]]; };
  for (const st of [0, 1]) M.mesh('sail', (s) => s.at(0, 0, 0, 0, -PI / 2, 0).slab(fin(st), 0.09, P.sail, { center: [-0.1, 0.35], grad: (x, y) => mix(P.sail, P.leg2, clamp01(y * 0.3)) }), { mat: 'sail', part: 'sail', st: st ? [1, 9] : [0, 0], ink: 0.05 });
  M.mesh('sail', (s) => { s.at(0, 0, 0, 0, -PI / 2, 0); for (const q of [[1.0, 1.05, 0.95], [0.4, 0.5, 1.72], [-0.3, -0.5, 2.4], [-1.0, -1.42, 2.65]]) s.loft([[q[0], 0, 0, 0.075], [q[1], q[2] * 0.97, 0, 0.03]], P.joint, { seg: 6, up: [0, 0, 1] }); s.loft([[1.55, 0, 0, 0.13], [-1.5, 0, 0, 0.13]], P.joint, { seg: 7 }); }, { part: 'sail', st: [0, 0] });
  M.mesh('sail', (s) => { s.at(0, 0, 0, 0, -PI / 2, 0); for (const q of [[1.0, 1.05, 0.7], [0.4, 0.62, 1.05], [-0.3, -0.5, 1.7], [-1.0, -1.1, 0.7]]) s.loft([[q[0], 0, 0, 0.075], [q[1], q[2], 0, 0.04]], P.joint, { seg: 6, up: [0, 0, 1] }); s.loft([[1.55, 0, 0, 0.13], [-1.5, 0, 0, 0.13]], P.joint, { seg: 7 }); }, { part: 'sail', st: [1, 9] });
  M.capAt.sail = [M.names.sail, 0, 1.15, -0.2, 0, 0, 1];
  M.galls('spine1', [[0.32, 1.72, 0.35, 0.6, 0.18, 0.1], [-0.34, 1.72, 0.1, 0.72, -0.2, 0], [0.3, 1.7, -0.55, 0.5, 0.2, -0.15], [-0.28, 1.7, -0.7, 0.42, -0.12, -0.15]]);
  // crystal legs: surveyor's dividers
  R.legs.forEach((l, k) => {
    const part = ['forelegL', 'forelegR', 'hindlegL', 'hindlegR'][k], up = [0, 0, 1], glass = (nx, ny, nz) => (nz > 0.25 ? P.leg2 : nx > 0 ? P.leg : mix(P.leg, '#ffffff', 0.3)), dark = (nx, ny, nz) => (nz > 0.2 ? '#6d6aa0' : nx > 0 ? '#4c5488' : '#7f86b8');
    M.mesh(M.lg[k][0], (s) => { s.ball(0, 0, 0, 0.44, 0.44, 0.44, P.joint, 11); s.loft([[0, -0.2, 0, 0.2], [0, -l.upper * 0.42, 0, 0.34], [0, -l.upper + 0.12, 0, 0.17]], glass, { seg: 6, up, flat: true, cap: [0, 0] }); }, { part });
    M.mesh(M.lg[k][1], (s) => { s.ball(0, 0, 0, 0.34, 0.34, 0.34, P.joint, 11); s.loft([[0, -0.15, 0, 0.17], [0, -l.lower * 0.24, 0, 0.27], [0, -l.lower * 0.62, 0, 0.19]], glass, { seg: 6, up, flat: true, cap: [0, 0] }); }, { part });
    const y1 = -l.lower * 0.6, y2 = -l.lower + 0.12, ring = -l.lower + 1.4 - 0.18;
    M.mesh(M.lg[k][1], (s) => { s.loft([[0, y1, 0, 0.2], [0, (y1 + y2) / 2, 0, 0.225], [0, y2, 0, 0.12]], glass, { seg: 6, up, flat: true, cap: [0, 0] }); s.at(0, ring, 0, PI / 2, 0, 0).hoop(0, 0, 0, 0.27, 0.085, P.joint, 16, 6).at(); }, { part, st: [0, 0] });
    M.mesh(M.lg[k][1], (s) => { s.loft([[0, y1, 0, 0.2], [0.03, y1 - 0.35, 0, 0.11], [-0.02, (y1 + y2) / 2, 0.02, 0.19], [0.03, y2 + 0.45, 0, 0.09], [0, y2, 0, 0.12]], dark, { seg: 6, up, flat: true, cap: [0, 0] }); s.at(0.03, ring - 0.1, 0, PI / 2 + 0.35, 0, 0).hoop(0, 0, 0, 0.27, 0.07, '#8a7550', 14, 6).at(); for (let i = 0; i < 4; i++) { const a = i * 1.7, y = lerp(y1, y2, 0.2 + i * 0.2); s.spike([cos(a) * 0.1, y, sin(a) * 0.1], [cos(a) * 0.36, y + 0.16, sin(a) * 0.36], 0.08, '#a9b4e8', 4); } }, { part, st: [1, 9] });
    M.mesh(M.lg[k][2], (s) => { s.loft([[0, 0.62, 0, 0.12], [0, 0.3, 0, 0.17], [0, -0.05, 0, 0.03]], P.leg2, { seg: 6, up, flat: true, cap: [0, 0] }); s.at(0, 0.36, 0, PI / 2, 0, 0).hoop(0, 0, 0, 0.17, 0.05, P.joint, 12, 5).at(); }, { part });
  });
  const n = R.tail.n;
  M.tl.forEach((j, i) => M.mesh(j, (s) => {
    s.loft([[0, 0, 0.02, 0.1], [0, 0, -R.tail.len, 0.09]], P.tail, { seg: 7 }).ball(0, 0, 0, 0.17, 0.17, 0.13, P.joint, 8);
    if (i === n - 1) s.loft([[0, 0, -0.35, 0.12], [0, 0, -0.62, 0.3], [0, 0, -1.05, 0.58], [0, 0, -1.4, 0.44]], (nx, ny, nz, x, y, z) => (z > -0.72 && z < -0.6 ? '#fff3cf' : P.weight), { seg: 14, cap: [0.3, 0.75] });
  }, { part: 'plumb' }));
};

// ---------------------------------------------------------------- Hollowhart
let _starTex = null;
function starTexture() {
  if (_starTex || !hasDom) return _starTex;
  _starTex = canvasTexture(256, 256, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7);
    g.addColorStop(0, '#2b2468'); g.addColorStop(0.5, '#15123c'); g.addColorStop(1, '#0b0a22');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    const R = makeRng(4242);
    for (let i = 0; i < 130; i++) { const r = R() < 0.12 ? 2.6 : 0.8 + R() * 0.9; c.fillStyle = ['#ffffff', '#ffe9a8', '#bfe6ff', '#c9b8ff'][floor(R() * 4)]; const x = R() * w, y = R() * h; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (r > 2) { c.fillRect(x - 7, y - 0.6, 14, 1.2); c.fillRect(x - 0.6, y - 7, 1.2, 14); } }
  }, { repeat: true });
  return _starTex;
}
MAKE.hollowhart = (M, P, R) => {
  const hide = (nx, ny) => mix(P.belly, mix(P.hide, '#3a358a', sst(0.3, 1, ny) * 0.45), sst(-0.55, -0.25, ny));
  for (let i = 0; i < 4; i++) M.barrel(i, hide, { part: 'body', first: 0.78, last: 0.68, seg: 18 });
  // constellations: dots and a few joining lines per segment, slowly turning with the coat
  const stars = (joint, rx, ry, L, seed, part) => M.mesh(joint, (s) => {
    const Q = makeRng(seed); let prev = null;
    for (let i = 0; i < 13; i++) {
      const a = Q() * TAU, z = (Q() - 0.5) * L * 0.85, r = Q() < 0.25 ? 0.075 : 0.038 + Q() * 0.015, k = 1.015, p = [sin(a) * rx * k, cos(a) * ry * k, z];
      s.ball(p[0], p[1], p[2], r, r, r, P.star, 5, true);
      if (prev && abs(prev[3] - a) < 1.0) { const m = (a + prev[3]) / 2; s.loft([[prev[0], prev[1], prev[2], 0.012], [sin(m) * rx * 1.02, cos(m) * ry * 1.02, (z + prev[2]) / 2, 0.012], [p[0], p[1], p[2], 0.012]], P.star, { seg: 4, cap: [0, 0] }); }
      prev = [...p, a];
    }
  }, { mat: 'star', part, band: 1 });
  for (let i = 0; i < 4; i++) stars('spine' + i, R.spine[i][1], R.spine[i][2], R.spine[i][0], 50 + i, 'body');
  const nr = [[0.95, 1.0, 0.68, 0.76], [0.68, 0.76, 0.5, 0.56], [0.5, 0.56, 0.38, 0.42]];
  M.nk.forEach((j, i) => M.mesh(j, (s) => s.loft([[0, 0, -0.42, nr[i][0], nr[i][1]], [0, 0, 0.42, nr[i][2], nr[i][3]]], hide, { seg: 14 }), { part: 'mane' }));
  // mane: fourteen flames on springs, darker at the tips than at the roots
  const flame = (s, x, y, z, L, w, pitch, yaw, roll, dull) => s.at(x, y, z, pitch, yaw, roll).slab([[-0.05, -0.1], [-w, L * 0.22], [-w * 0.72, L * 0.52], [-w * 0.95, L * 0.72], [-w * 0.1, L], [w * 0.35, L * 0.7], [w * 0.8, L * 0.42], [w * 0.75, L * 0.16]], 0.07, P.mane, { center: [0, L * 0.35], grad: (a, b) => mix(dull ? mix(P.mane, P.hide, 0.45) : P.mane, P.maneTip, sst(0.25, 0.95, b / L)) });
  const tuft = [['spine0', 0.95, 0.15, 3, 1.35], ['neck0', 0.86, 0.1, 4, 1.35], ['neck1', 0.66, 0.05, 4, 1.15], ['neck2', 0.48, 0, 3, 0.95]];
  tuft.forEach((q, i) => {
    const n = 'mane' + i;
    M.joint(n, q[0], 0, 0, q[2], { spr: [24, 2.6, 0.045], drv: (b, o) => { o.pitch = 0.07 * sin(b._.t * 2.1 - i) - 0.16 * b._.r.ch[CH.puff]; o.yaw = 0.05 * sin(b._.t * 1.6 + i); } });
    for (const st of [0, 1]) M.mesh(n, (s) => { for (let k = 0; k < q[3]; k++) { const a = lerp(-1.5, 1.5, q[3] > 1 ? k / (q[3] - 1) : 0.5), h = hash1(i * 7 + k); if (st && h < 0.4) continue; flame(s, sin(a) * q[1] * 0.8, cos(a) * q[1] * 0.85, 0, q[4] * (0.9 + h * 0.3) * (st ? 0.5 : 1), 0.4 * (st ? 0.7 : 1), 0.95, a * 0.35, -a, st); } s.at(); }, { part: 'mane', st: st ? [1, 9] : [0, 0], ink: 0.045 });
  });
  M.mesh('head', (s) => {
    s.loft([[0, 0.05, -0.38, 0.32, 0.36], [0, 0.04, -0.02, 0.34, 0.36], [0, -0.06, 0.42, 0.21, 0.24], [0, -0.13, 0.82, 0.155, 0.155]], (nx, ny, nz, x, y, z) => (z > 0.86 ? '#0f0d2a' : ny < -0.4 ? P.belly : abs(x) < 0.07 && ny > 0.4 ? P.mane : hide(nx, ny)), { seg: 14 });
    for (const m of [1, -1]) s.at(0, 0, 0, 0, 0, 0, 1, m).loft([[0.27, 0.22, -0.28, 0.07, 0.05], [0.56, 0.32, -0.42, 0.14, 0.045], [0.84, 0.34, -0.56, 0.02, 0.02]], P.belly, { seg: 8 });
  }, { part: 'head' });
  M.mesh('jaw', (s) => s.loft([[0, 0, 0, 0.2, 0.11], [0, 0, 0.42, 0.13, 0.09], [0, 0.02, 0.76, 0.09, 0.06]], P.belly, { seg: 9 }), { part: 'head' });
  M.eyes([[0.27, 0.1, 0.16, 0.1]], { fwd: 0.45, up: 0.1 });
  // antlers: two beams that grow toward each other round a window with no mountain behind it
  M.joint('antler', 'head', 0, 0.3, -0.2, { pitch: 0.1 });
  const ringAt = (t) => { const a = lerp(-1.42, 1.44, t); return [cos(a) * 1.3, 1.5 + sin(a) * 1.36, -0.12 * sin(t * PI)]; };
  const beam = (m, t1, tines) => (s) => {
    const pts = [[0.14, 0.0, 0.02, 0.13]]; for (let i = 0; i <= 12; i++) { const t = i / 12 * t1, q = ringAt(t); pts.push([q[0], q[1], q[2], lerp(0.135, 0.06, t)]); }
    const bone = (nx, ny, nz, x, y) => (ny > 0.8 ? '#ffffff' : mix(P.antler, P.mane, 0.18 * hash1(floor(y * 4))));
    s.at(0, 0, 0, 0, 0, 0, 1, m).loft(pts, bone, { seg: 8, up: [0, 0, 1], cap: [0.4, 0.3] });
    for (const q of tines) { const b = ringAt(q[0]), a = lerp(-1.42, 1.44, q[0]) + (q[2] || 0), L = q[1]; s.loft([[b[0], b[1], b[2], 0.085], [b[0] + cos(a) * L * 0.55, b[1] + sin(a) * L * 0.5 + 0.06, b[2] + 0.08, 0.065], [b[0] + cos(a + 0.35) * L, b[1] + sin(a + 0.35) * L, b[2] + 0.2, 0.012]], bone, { seg: 6, up: [0, 0, 1] }); }
  };
  const full = [[0.22, 0.75, -0.1], [0.42, 1.05, 0], [0.62, 0.95, 0.15], [0.82, 0.7, 0.2]];
  M.mesh('antler', beam(-1, 1, full), { part: 'antlers' });
  M.mesh('antler', beam(1, 1, full), { part: 'antlers', st: [0, 0] });
  M.mesh('antler', beam(1, 1, [full[0], [0.62, 0.22, 0.1]]), { part: 'antlers', st: [1, 1] });
  M.mesh('antler', beam(1, 0.42, [full[0]]), { part: 'antlers', st: [2, 9] });
  const disc = (torn) => (s) => { const pts = [], n = 28; for (let i = 0; i < n; i++) { const a = i / n * TAU, h = hash1(i * 3), r = torn && cos(a) > -0.1 && sin(a) > -0.75 ? 0.3 + h * 0.75 : 1.27; pts.push([cos(a) * r * 0.98, 1.5 + sin(a) * r * 1.03]); } s.slab(pts, 0.02, '#ffffff', { center: [torn ? -0.35 : 0, torn ? 1.2 : 1.5], uv: (x, y) => [x * 0.36 + 0.5, (y - 1.5) * 0.36 + 0.5] }); };
  M.mesh('antler', disc(false), { mat: 'window', uv: true, part: 'antlers', st: [0, 1], ink: 0 });
  M.mesh('antler', disc(true), { mat: 'window', uv: true, part: 'antlers', st: [2, 9], ink: 0 });
  M.mesh('antler', (s) => { for (const q of [[0.35, 1.7, 0.9], [0.55, 1.15, 0.6], [0.2, 2.25, 0.7]]) s.at(q[0], q[1], 0.03, 0, 0, -1.1 + q[2]).slab([[-0.05, 0], [0.05, 0], [0.22, q[2] * 1.5], [-0.16, q[2] * 1.4]], 0.01, '#ffe9a8', { center: [0, 0.4] }); s.at(); }, { mat: 'halo', part: 'antlers', st: [2, 9] });
  M.galls('antler', [[0.02, 1.4, 0, 0.55, 0.05, 0.02], [0.22, 1.35, 0.02, 0.38, 0.12, 0], [-0.2, 1.38, -0.02, 0.42, -0.12, 0]], { when: 'late' });
  M.capAt.antlers = [M.names.antler, 0, 1.45, 0, 1, 0, 0];
  R.legs.forEach((l, k) => {
    const part = ['forelegL', 'forelegR', 'hindlegL', 'hindlegR'][k], fore = k < 2;
    M.leg(k, fore ? [0.5, 0.22, 0.13] : [0.56, 0.22, 0.13], (nx, ny, nz, x, y) => mix(P.hide, P.belly, sst(-0.9, -1.5, y) * 0.7), part, { deep: 1.15, col2: (nx, ny, nz, x, y) => mix(P.belly, P.hoof, sst(-0.95, -1.35, y)) });
    const hoof = (cr) => (s) => { for (const x of [-0.1, 0.1]) if (!(cr && x > 0)) s.loft([[x, 0.3, -0.04, 0.1, 0.11], [x * 1.2, 0, 0.09, 0.12, 0.2]], P.hoof, { seg: 7, up: [0, 0, 1], cap: [0.4, 0], flat: true }); else s.loft([[x, 0.3, -0.04, 0.1, 0.11], [x, 0.14, 0.0, 0.09, 0.12]], P.belly, { seg: 6, up: [0, 0, 1], cap: [0.4, 0], flat: true }); };
    M.mesh(M.lg[k][2], hoof(false), { part, st: fore ? [0, 0] : null });
    if (fore) M.mesh(M.lg[k][2], hoof(true), { part, st: [1, 9] });
  });
  const n = R.tail.n;
  M.tl.forEach((j, i) => M.mesh(j, (s) => {
    const L = R.tail.len, w = (t) => 0.24 + R.tail.plume * pow15(sin(clamp01(t * 1.02) * PI)) * (1 - t * 0.25), a = w(i / n), b = i === n - 1 ? 0.05 : w((i + 1) / n), c = (t) => mix(mix(P.hide, P.maneTip, clamp01(t * 3)), mix(P.tail, '#ffffff', sst(0.7, 1, t)), sst(0.12, 0.75, t));
    s.loft([[0, 0, 0.06, a * 0.72, a * 0.6], [0, 0, -L * 0.5, (a + b) * 0.37, (a + b) * 0.31], [0, 0, -L, b * 0.72, b * 0.6]], (nx, ny, nz, x, y, z) => c((i - z / L) / n), { seg: 9, cap: [0.4, 0.4] });
    for (let k = 0; k < 5; k++) { const g = k / 5 * TAU + i, r = a * 0.55; s.spike([sin(g) * r, cos(g) * r, 0], [sin(g) * a * 1.05, cos(g) * a * 1.0, -L * 1.25], 0.17 * (0.5 + a), c((i + 0.6) / n), 4, 0.4); }
  }, { part: 'comet' }));
};
const pow15 = (x) => x * sqrt(max(0, x));

const _models = new Map();
function modelOf(id, hard) {
  const k = id + (hard ? '!' : '');
  let m = _models.get(k);
  if (!m) { m = new Model(id, !!hard); _models.set(k, m); }
  return m;
}

// -----------------------------------------------------------------------------
// 4. POSES. A pose is a set of channel values; clips say what to hold in the windup and what to snap to on contact.
// -----------------------------------------------------------------------------
const CH = {};
['pitch', 'roll', 'yaw', 'lift', 'fwd', 'down', 'arch', 'bend', 'np', 'ny', 'hp', 'hr', 'jaw', 'ext', 'tp', 'ty', 'pawL', 'pawR', 'kick', 'fold', 'raise', 'flap', 'puff', 'shake', 'tuck', 'sink']
  .forEach((n, i) => { CH[n] = i; });
const NCH = 26;
const MIRROR = new Float32Array(NCH).fill(1);
for (const n of ['roll', 'yaw', 'bend', 'ny', 'hr', 'ty']) MIRROR[CH[n]] = -1;
const pose = (o) => { const a = new Float32Array(NCH); for (const k in o) a[CH[k]] = o[k]; return a; };
const ZERO = pose({});
/** w = windup pose, a = contact pose, keep = the contact pose is held while the attack is active, alt = mirrored on every other contact. */
const clip = (w, a, o) => Object.assign({ w: pose(w), a: pose(a), keep: false, alt: true }, o);
const CLIPS = {
  swipe:  clip({ yaw: 0.22, bend: 0.55, ny: 0.85, hr: 0.3, np: -0.3, roll: 0.1, fwd: -0.25, down: 0.1 }, { yaw: -0.24, bend: -0.6, ny: -0.95, hr: -0.25, np: -0.25, fwd: 0.55, roll: -0.08, jaw: 0.3 }),
  slam:   clip({ pitch: 0.72, np: 0.05, hp: -0.25, pawL: 1, pawR: 1, jaw: 0.35, tp: -0.2 }, { pitch: -0.13, down: 0.3, np: -0.35, fwd: 0.35, jaw: 0.1 }),
  charge: clip({ pitch: -0.09, down: 0.18, np: -0.45, hp: -0.1, fwd: -0.55, tp: 0.25, shake: 0.1 }, { np: -0.38, fwd: 0.25, pitch: -0.05, tp: 0.35, down: 0.05 }, { keep: true, alt: false }),
  body:   clip({ pitch: -0.2, lift: 0.12, fwd: 0.45, tp: 0.7, np: 0.15, ny: 0.35, arch: -0.2 }, { pitch: 0.24, down: 0.45, fwd: -0.85, tp: -0.2, np: 0.25 }),
  burrow: clip({ pitch: 0.42, pawL: 1, pawR: 1, np: 0.1, lift: 0.1 }, { pitch: -0.55, np: -0.4, down: 0.4, tp: 0.4 }, { alt: false }),
  shake:  clip({ down: 0.15, arch: -0.3, np: -0.25, shake: 0.22, puff: 0.7 }, { shake: 1, puff: 1, np: 0.1, arch: 0.1 }, { keep: true, alt: false }),
  rear:   clip({ pitch: 0.92, np: -0.3, hp: -0.3, pawL: 1, pawR: 1, tp: -0.3, jaw: 0.3 }, { pitch: -0.12, down: 0.22, np: -0.25, fwd: 0.35 }),
  kick:   clip({ pitch: 0.1, np: 0.15, ny: 1.0, fwd: 0.3, tp: 0.8, bend: 0.3, down: 0.12 }, { pitch: -0.42, kick: 1, np: -0.35, tp: 0.6, fwd: 0.15 }),
  roar:   clip({ np: -0.45, hp: -0.25, down: 0.16, arch: -0.25, puff: 0.6, pitch: -0.05 }, { np: 0.42, hp: 0.3, jaw: 1, puff: 1, shake: 0.18, arch: 0.18, pitch: 0.1, raise: 0.9, tp: 0.4 }, { keep: true, alt: false }),
  leap:   clip({ down: 0.5, pitch: -0.05, np: -0.15, fwd: -0.35, tp: -0.25, arch: -0.25 }, { down: 0.42, pitch: -0.1, np: -0.25, jaw: 0.2 }, { alt: false }),
  snap:   clip({ fwd: -0.55, ext: -0.4, np: 0.12, jaw: 1, down: 0.12, pitch: 0.06 }, { fwd: 0.75, ext: 0.7, jaw: 0, np: -0.12, pitch: -0.05 }),
  tail:   clip({ yaw: 0.3, bend: 0.7, ty: 0.5, tp: 0.3, np: -0.2, ny: 0.9, down: 0.12 }, { yaw: -0.38, bend: -0.75, ty: -0.62, tp: 0.05, ny: -0.35 }),
  spit:   clip({ np: 0.38, hp: 0.2, puff: 1, fwd: -0.35, arch: 0.1 }, { np: -0.12, hp: -0.08, jaw: 1, fwd: 0.4, ext: 0.25, puff: 0.2 }),
  cast:   clip({ np: -0.4, hp: -0.3, down: 0.12, puff: 0.9, raise: 0.35 }, { np: 0.2, hp: 0.05, puff: 1, raise: 0.85, jaw: 0.4 }, { keep: true, alt: false }),
  beam:   clip({ np: 0.3, hp: 0.1, fwd: -0.45, puff: 1, down: 0.12, jaw: 0.2 }, { np: -0.05, jaw: 1, fwd: 0.3, ext: 0.2, down: 0.1, puff: 0.5 }, { keep: true, alt: false }),
  stomp:  clip({ pawR: 1, roll: 0.13, pitch: 0.1, lift: 0.05, np: 0.12 }, { down: 0.2, roll: -0.07, pitch: -0.05, np: -0.15 }),
  spin:   clip({ down: 0.5, tuck: 1, np: -0.2, shake: 0.12 }, { down: 0.4, tuck: 1 }, { keep: true, alt: false }),
  flap:   clip({ raise: 1.15, pitch: 0.24, np: 0.1, fwd: -0.3, puff: 0.6 }, { raise: -0.05, pitch: -0.05, fwd: 0.35, flap: 0.8 }, { keep: true, alt: false }),
  dive:   clip({ pitch: 0.28, raise: 0.8, lift: 0.8, np: 0.1, puff: 0.5 }, { pitch: -0.28, raise: 0.12, fold: 0.38, np: -0.1 }, { keep: true, alt: false }),
  stab:   clip({ lift: 0.05, roll: 0.05, ny: 0.1 }, { lift: -0.05, roll: -0.05 }),
  step:   clip({ lift: 0.06, puff: 0.4 }, { lift: -0.03 }),
};
/** Where an animal does the same thing its own way. */
const CLIP_FOR = {
  'thatchback:sod_fling': clip({ pawR: 0.15, np: -0.35, roll: 0.12, ny: 0.6, down: 0.2, fwd: -0.2 }, { pawR: 1, roll: -0.16, np: 0.1, ny: -0.3, yaw: -0.15 }, { alt: false }),
  'cairnram:horn_hook': clip({ yaw: 0.25, ny: 0.9, hr: 0.35, np: -0.55, bend: 0.35, fwd: -0.3, down: 0.1 }, { yaw: -0.24, ny: -0.8, hr: -0.45, np: 0.15, bend: -0.35, fwd: 0.55 }),
  'cairnram:thunderclap': clip({ np: -0.5, hp: -0.2, down: 0.2, puff: 1, shake: 0.35, arch: -0.3 }, { pitch: 0.12, np: 0.4, jaw: 1, puff: 1, shake: 0.4, arch: 0.15 }, { keep: true, alt: false }),
  'skulk:body_slam': clip({ pitch: 0.46, pawL: 1, pawR: 1, fwd: -0.5, np: 0.1, jaw: 0.5, down: 0.15 }, { down: 0.85, pitch: -0.05, np: 0.05, jaw: 0.6 }, { alt: false }),
  'skulk:lure_flash': clip({ np: -0.12, down: 0.35, puff: 0.6, fwd: -0.3 }, { np: 0.2, puff: 1, jaw: 0.5, down: 0.2 }, { alt: false }),
  'skulk:tail_sweep': clip({ yaw: 0.35, bend: 0.9, ty: 0.32, ny: 1.0, np: -0.12, down: 0.2 }, { yaw: -0.5, bend: -0.95, ty: -0.36, ny: -0.5, down: 0.2 }),
  'kilnback:slag_lob': clip({ down: 0.3, shake: 0.5, np: -0.2, puff: 1, pitch: -0.06 }, { pitch: 0.16, lift: 0.15, puff: 1, np: 0.15 }, { alt: false }),
  'kilnback:club_swing': clip({ yaw: 0.4, bend: 0.2, ty: 0.42, tp: 0.35, ny: 0.7 }, { yaw: -0.6, ty: -0.5, tp: 0.1, ny: -0.4 }),
  'kilnback:beak_snap': clip({ ext: -0.75, np: 0.05, jaw: 0.9, fwd: -0.2 }, { ext: 0.5, jaw: 0, np: -0.1, fwd: 0.7 }),
  'hushwing:leg_rake': clip({ pitch: 0.3, pawL: 1, pawR: 0.5, np: 0.1, raise: 0.15 }, { pitch: -0.05, pawR: 0.3, fwd: 0.6, np: -0.1 }),
  'hushwing:abdomen_stamp': clip({ pitch: -0.42, tp: 0.8, puff: 1, arch: 0.2, raise: 0.2 }, { pitch: 0.16, down: 0.4, fwd: -0.7, tp: -0.2 }),
  'hushwing:dust_shake': clip({ puff: 1, shake: 0.12, raise: 0.7, np: -0.1 }, { puff: 1, shake: 0.6, raise: 0.55, flap: 0.6 }, { keep: true, alt: false }),
  'hushwing:streamer_lash': clip({ yaw: 0.4, ty: 0.45, tp: 0.7, bend: 0.3, raise: 0.3 }, { yaw: -0.6, ty: -0.5, tp: 0.2, bend: -0.3 }),
  'hushwing:whiteout_gale': clip({ raise: 0.9, pitch: -0.08, np: -0.1, flap: 0.5, down: 0.25, fwd: -0.3 }, { raise: 0.2, pitch: -0.12, flap: 1.4, down: 0.3, puff: 1 }, { keep: true, alt: false }),
  'stilter:plumb_swing': clip({ ty: 0, tp: 1.0, pitch: -0.08, down: 0.06 }, { tp: -0.8, pitch: 0.06, down: 0.06 }, { alt: true }),
  'stilter:plumb_drop': clip({ tp: 0, lift: 0.08, puff: 1, down: 0.05 }, { lift: -0.06, puff: 0 }, { alt: false }),
  'stilter:eye_beam': clip({ down: 0.72, puff: 1 }, { down: 0.72, puff: 0.6, fwd: -0.2 }, { keep: true, alt: false }),
  'stilter:prism_scatter': clip({ puff: 1, down: 0.12 }, { puff: 1, down: 0.05 }, { keep: true, alt: false }),
  'stilter:constellation': clip({ puff: 1, down: 0.2, pitch: 0.06 }, { puff: 1, down: 0.1 }, { keep: true, alt: false }),
  'stilter:stilt_spin': clip({ down: 0.12, lift: 0 }, { down: 0.18 }, { keep: true, alt: false }),
  'hollowhart:antler_sweep': clip({ np: -0.75, ny: 0.75, hr: 0.4, yaw: 0.24, bend: 0.4, fwd: -0.35, down: 0.12, hp: -0.3 }, { np: -0.6, ny: -0.8, hr: -0.4, yaw: -0.3, bend: -0.45, fwd: 0.6, hp: -0.25 }),
  'hollowhart:starfall': clip({ np: -0.9, hp: -0.55, down: 0.1, puff: 1 }, { np: -0.8, hp: -0.7, puff: 1, down: 0.1 }, { keep: true, alt: false }),
  'hollowhart:hollowing': clip({ np: -0.75, hp: -0.4, down: 0.22, puff: 1, fwd: -0.4 }, { np: -0.8, hp: -0.45, down: 0.26, puff: 1, shake: 0.12 }, { keep: true, alt: false }),
  'hollowhart:sig_kiln': clip({ np: -0.3, ny: 0.6, hr: 0.4, puff: 1, fwd: -0.3, bend: 0.3 }, { np: 0.05, shake: 0.7, puff: 1, fwd: 0.3, jaw: 0.5 }, { keep: true, alt: false }),
};
/** Poses of the long states and of the small habits seen while it has not noticed anyone. */
const REST = {
  sleep: pose({ down: 1, np: -0.5, hp: -0.1, bend: 0.55, ty: 0.3, tp: -0.1, fold: 1, ny: 0.35 }),
  topple: pose({ down: 1, roll: 1, np: -0.15, jaw: 0.5, tp: -0.1, bend: -0.2, raise: 0.1 }),
  flipped: pose({ down: 1, np: 0.1, jaw: 0.5, tp: 0.1 }),
  trip: pose({ down: 0.62, pitch: -0.15, np: -0.35, roll: 0.28, jaw: 0.4, ny: 0.2 }),
  bound: pose({ down: 0.42, shake: 0.35, np: 0.1, jaw: 0.4, arch: -0.15 }),
  stuck: pose({ np: -0.6, pitch: -0.1, shake: 0.3, down: 0.12, tp: 0.4 }),
  worn: pose({ np: -0.14, hp: -0.06, jaw: 0.22, down: 0.09 }), stand: pose({ np: -0.26, hp: 0.12, jaw: 0.5, down: 0.18, puff: 0.6, arch: -0.12, fwd: -0.1 }),
  thrown: pose({ np: 0.42, hp: 0.25, pitch: 0.34, fwd: -0.7, jaw: 0.9, pawL: 0.7, pawR: 0.4, roll: 0.08, raise: 0.8 }), knees: pose({ down: 0.6, pitch: -0.14, np: 0.12, jaw: 0.5, fwd: 0.2, roll: -0.06, raise: 0.25 }),
  winded: pose({ np: -0.38, hp: -0.1, jaw: 0.45, down: 0.14 }),
  graze: pose({ np: -0.85, hp: -0.25, down: 0.08 }), scratch: pose({ roll: 0.12, shake: 0.3, ny: 0.6, down: 0.1 }), dig: pose({ np: -0.5, pitch: -0.08, pawL: 0.3 }),
  survey: pose({ np: 0.28, hp: 0.05, pitch: 0.03 }), headbutt: pose({ np: -0.4, fwd: 0.35 }), lurk: pose({ down: 0.75, np: -0.02 }), lure: pose({ down: 0.8, np: 0.05, jaw: 0.35 }),
  soak: pose({ down: 0.9, bend: 0.3, ty: 0.3 }), bask: pose({ down: 0.95, np: 0.15 }), eat_coal: pose({ np: -0.6, hp: -0.2, jaw: 0.4 }), doze: pose({ down: 1, np: -0.4, bend: 0.2 }),
  preen: pose({ ny: 0.9, np: -0.2, raise: 0.25 }), circle: pose({}), lampgaze: pose({ np: 0.35, pitch: 0.12 }), balance: pose({ pawL: 1, lift: 0.03 }), gaze: pose({ np: 0.35, hp: 0.15 }),
};

// -----------------------------------------------------------------------------
// 5. RIG INSTANCE: meshes of one living beast, and the solver
// -----------------------------------------------------------------------------
const GAIT = { swing0: 0.46, swing1: 0.28 };
function makeRig(b, M) {
  const n = M.nj, D = b.data, R = D.rig;
  const r = {
    M, F: new Float32Array(n * 16), ch: new Float32Array(NCH), from: new Float32Array(NCH), goal: new Float32Array(NCH), fadeT: 1, fadeD: 0.2,
    tiltP: 0, tiltR: 0, bendV: 0, trail: b.yaw, bob: 0, phase: rnd() * 6, breath: rnd() * 6, open: 0, dark: 0, free: 0, blink: 1, spin: 0, alpha: 1, headOut: 1,
    lookY: 0, lookP: 0, nose: 0, eyeY: 0, eyeP: 0, roll: 0, height: 0, stepN: 0, winded: 0, warm: false, half: 0, flapPh: 0, wingFold: M.wg.length ? 1 : 0, gall: 1, ink: null,
    legs: R.legs.map((l, k) => ({ d: l, k, px: 0, py: 0, pz: 0, sx: 0, sy: 0, sz: 0, tx: 0, ty: 0, tz: 0, sw: -1, over: false, dur: 0.4, h: 0, yaw: b.yaw, mate: k ^ 1, hipT: 0, ax: 0, ay: 0, az: 0, forced: 0, fx: 0, fy: 0, fz: 0 })),
    tail: null, spr: new Float32Array(M.feats.length * 7), out: { pitch: 0, yaw: 0, roll: 0 }, items: [], mats: {}, matList: [], root: new THREE.Object3D(), vis: true, dirty: true, wingY: [], hd: { x: 0, y: 0, z: 0 },
  };
  let at = 0;
  r.nodeZ = R.spine.map((q) => { const z = M.len / 2 - at - q[0] / 2; at += q[0]; return z; });
  const T = R.tail, chains = T.ribbons || 1;
  r.tail = { n: T.n, len: T.len, chains, p: new Float32Array((T.n + 1) * 3 * chains), q: new Float32Array((T.n + 1) * 3 * chains), ready: false };
  r.cut = T.n;                                                  // first tail segment that is gone
  // materials: one toon material per part (so a hit tints only what was hit) and a handful of glowing ones
  const P = M.pal, mk = (name, mat) => { r.mats[name] = mat; r.matList.push(mat); return mat; };
  for (let i = -1; i < D.parts.length; i++) { const m = mk('p' + i, toonMat('#ffffff', { vertexColors: true, unique: true, emissive: '#ffffff', emissiveIntensity: 0 })); m.userData.base = D.parts[i] && D.parts[i].id === 'comet' ? 0.3 : 0; }
  const need = new Set(M.items.map((q) => q.mat)), lit = (name, c, k) => { if (need.has(name)) { const m = mk(name, toonMat('#ffffff', { vertexColors: true, unique: true, emissive: c, emissiveIntensity: k, rim: 0 })); m.userData.lit = k; } };
  lit('eye', P.eye, D.id === 'hushwing' ? 0.05 : 0.45); lit('gall', P.gall, 0.5); lit('crack', P.crack, 0.4); lit('lure', P.lure, 0.8); lit('star', P.star || '#ffffff', 0.9); lit('glowband', '#7fd8ff', 0.2);
  for (let i = 0; i < 5; i++) lit('band' + i, P.band || '#ffffff', 0);
  const own = (name, mat) => { if (need.has(name)) mk(name, mat); };
  own('halo', need.has('halo') ? glowMat(P.lure || P.vent || P.eye, { opacity: 0.28, unique: true }) : null);
  own('sail', need.has('sail') ? toonMat('#ffffff', { vertexColors: true, unique: true, transparent: true, opacity: 0.8, side: THREE.DoubleSide, emissive: P.sail || '#ffffff', emissiveIntensity: 0.12 }) : null);
  if (need.has('window')) { const tex = starTexture(); own('window', glowMat(tex ? '#ffffff' : P.window, { map: tex || undefined, additive: false, unique: true })); }
  const wingMat = (hind, part) => { const tex = wingTex(M, hind); const m = mk((hind ? 'wingH' : 'wingF') + part, toonMat(tex ? '#ffffff' : (hind ? P.wing2 : P.wing), { map: tex || undefined, unique: true, emissive: '#ffffff', emissiveIntensity: 0, rim: 0.2 })); m.userData.wing = true; return m; };
  if (need.has('wingF')) for (const q of [M.partIx.wingL, M.partIx.wingR]) { wingMat(false, q); wingMat(true, q); }
  r.root.matrixAutoUpdate = false; r.root.name = 'hunt_beast_' + b.id;
  for (const q of M.items) {
    const mat = q.mat === 'body' ? r.mats['p' + q.part] : q.mat[0] === 'w' && q.mat[1] === 'i' && q.mat !== 'window' ? r.mats[q.mat + q.part] : r.mats[q.mat];
    const mesh = new THREE.Mesh(q.g, mat);
    mesh.matrixAutoUpdate = false; mesh.visible = false;
    if (q.big === undefined) { if (!q.g.boundingSphere && q.g.computeBoundingSphere) q.g.computeBoundingSphere(); q.big = !q.g.boundingSphere || q.g.boundingSphere.radius > 0.6; }
    if (!mat.transparent) { mesh.castShadow = q.big; mesh.receiveShadow = true; }                    // small bits stand in the body's shadow anyway
    const ink = q.ink > 0 ? addOutline(mesh, q.ink) : null;
    if (ink) ink.castShadow = false;
    r.root.add(mesh);
    r.items.push({ q, mesh, ink, on: false, tail: M.tl.indexOf(q.j) >= 0 ? M.tl.indexOf(q.j) : -1 });
  }
  if (M.names.rib0 !== undefined) for (const it of r.items) { const k = it.q.j - M.names.rib0; if (k >= 0 && k < T.n) it.tail = k; }
  return r;
}
const _wingTex = new Map();
function wingTex(M, hind) { const k = M.id + hind; if (!_wingTex.has(k)) _wingTex.set(k, wingTexture(M.pal, hind)); return _wingTex.get(k); }

/** Which meshes show: break stages, awake / asleep, severed tail, buried. Called only when something changed. */
function refreshItems(b) {
  const r = b._.r, asleep = b.state === 'sleep' || b.state === 'quelled', late = b.frac < 0.2;
  for (const it of r.items) {
    const q = it.q, st = q.part >= 0 ? b.parts[q.part].stage : 0;
    let on = !q.st || (st >= q.st[0] && st <= q.st[1]);
    if (q.when === 'awake') on = on && !asleep; else if (q.when === 'asleep') on = on && asleep;
    else if (q.when === 'gall') on = on && b.state !== 'quelled' && b.state !== 'leave'; else if (q.when === 'late') on = on && late && b.state !== 'quelled' && b.state !== 'leave';
    if (it.tail >= r.cut && !b.loose) on = false;
    if (b.buried) on = on && b._.lureUp && (q.mat === 'lure' || q.mat === 'halo');
    it.on = on; it.mesh.visible = on;
  }
  r.dirty = false;
}

const _s0 = { x: 0, y: 0, z: 0 };
function ground4(b, r, dt) {
  const s = b.scale, sy = sin(b.yaw), cy = cos(b.yaw), L = r.M.len * 0.42 * s, W = (b.data.rig.legs[0].out + 0.2) * s;
  const hf = heightAt(b.x + sy * L, b.z + cy * L), hb = heightAt(b.x - sy * L, b.z - cy * L), hl = heightAt(b.x + cy * W, b.z - sy * W), hr = heightAt(b.x - cy * W, b.z + sy * W);
  const g = heightAt(b.x, b.z), stilts = r.M.st.mode === 'stilts' ? 0.25 : 1, air = clamp01(1 - b._.alt * 0.6);
  r.tiltP = damp(r.tiltP, clamp(atan2(hf - hb, 2 * L), -0.55, 0.55) * stilts * air, 7, dt);
  r.tiltR = damp(r.tiltR, clamp(atan2(hl - hr, 2 * W), -0.4, 0.4) * 0.7 * stilts * air, 7, dt);
  return g * 0.5 + (hf + hb) * 0.25;
}

/** Advance the animation and write every joint frame, the capsules and the mesh matrices. */
function solve(b, dt) {
  const B = b._, r = B.r, M = r.M, st = M.st, R = b.data.rig, F = r.F, ch = r.ch, s = SC = b.scale, frozen = b.state === 'held';
  const adt = frozen ? 0 : dt;
  B.t += adt;
  if (r.fadeT < 1) r.fadeT = min(1, r.fadeT + adt / r.fadeD);
  const k = easeInOut(r.fadeT);
  if (!frozen) for (let i = 0; i < NCH; i++) ch[i] = k < 1 ? lerp(r.from[i], r.goal[i], k) : r.goal[i];
  const spd = hypot(b.vx, b.vz), size = b.data.hip || R.hip;
  // slow quantities: breath, bob, trailing bend, look
  const winded = b.winded && !b.open ? 1 : 0;
  r.winded = damp(r.winded, winded, 2, adt);
  r.breath += adt * (1.1 + r.winded * 3.2 + (b.rage ? 1.2 : 0)) * (4 / (2 + b.data.radius));
  r.phase += adt * clamp(spd / max(0.6, R.stride * s) * PI, 0, 11);
  const awake = b.state !== 'quelled' && b.state !== 'sleep';
  r.trail = r.trail + angleDelta(r.trail, b.yaw) * (1 - Math.exp(-(2.2 + spd * 0.5) * adt));
  const trailBend = clamp(angleDelta(r.trail, b.yaw), -0.7, 0.7) * (st.mode || R.plan === 'shell' ? 0 : 0.9);
  const sway = (R.sway || 0.06) * sin(r.phase) * clamp01(spd / 1.2) * (R.plan === 'shell' || st.mode ? 0.15 : 1);
  const shake = ch[CH.shake] * sin(B.t * 41) * 0.16, shake2 = ch[CH.shake] * sin(B.t * 33 + 1) * 0.09;
  const g = ground4(b, r, max(adt, 1e-4));
  // height of the spine line above the ground
  let roll = ch[CH.roll] * (b.state === 'topple' && !b.flags.flipped ? st.fall : 1);
  r.roll = damp(r.roll, b.flags.flipped ? PI : 0, b.flags.flipped ? 9 : 5, max(adt, 1e-4)); roll += r.roll;
  const cr = cos(roll), sr = abs(sin(roll)), wide = R.spine[floor(R.spine.length / 2)][1];
  const restH = (cr >= 0 ? cr * st.bottom : -cr * st.top) + sr * wide * 0.92;
  const down = clamp(ch[CH.down] + r.winded * 0.03 + (r.roll > 0.4 ? 1 : 0), 0, 1), gallop = spd > st.gallop && b._.alt < 0.2;
  const bob = (gallop ? sin(r.phase * 1.35) * R.bob * 2.4 : abs(sin(r.phase)) * R.bob) * clamp01(spd / 1.5) + sin(r.breath) * 0.018 * size * (1 + r.winded * 1.6);
  let h = lerp(R.hip + (st.rise || 0), restH, down) * s + bob * s + ch[CH.lift] * size * s;
  r.height = h;
  const sink = ch[CH.sink] * (st.top + R.hip + 0.8) * s;
  const yaw = b.yaw + r.spin, bx = b.x + sin(b.yaw) * ch[CH.fwd] * s, bz = b.z + cos(b.yaw) * ch[CH.fwd] * s;
  mYawAt(F, 0, bx, g + B.alt + h - sink, bz, yaw + ch[CH.yaw] + shake2);
  let pit = ch[CH.pitch] + r.tiltP * (1 - down * 0.3) + (gallop ? cos(r.phase * 1.35) * 0.07 : 0) + clamp(B.pitchV, -0.5, 0.5);
  const pv = ch[CH.pitch] > 0 ? -M.len * 0.36 : M.len * 0.36, lim = ch[CH.pitch];
  mPitch(F, 0, pit - lim); if (lim) { mMove(F, 0, 0, 0, pv); mPitch(F, 0, lim); mMove(F, 0, 0, 0, -pv); }
  mRoll(F, 0, roll + r.tiltR + shake + (st.mode ? 0 : sin(r.phase) * 0.03 * clamp01(spd)));
  // spine: bends toward the middle of its turn, front one way, rear the other
  const n = M.sp.length, bend = clamp(ch[CH.bend] + trailBend, -1.2, 1.2) * (R.plan === 'shell' ? 0.12 : st.mode ? 0.35 : 1), arch = (ch[CH.arch] + (gallop ? sin(r.phase * 1.35 + 0.6) * 0.22 : 0)) * (R.plan === 'shell' || st.mode === 'stilts' ? 0 : 1);
  const mid = (n - 1) / 2, i0 = floor(mid);
  for (let dir = -1; dir <= 1; dir += 2) for (let i = dir < 0 ? i0 : i0 + 1; i >= 0 && i < n; i += dir) {
    const o = M.sp[i] * 16, t = (mid - i) / n, first = dir < 0 ? i === i0 : false, py = bend * t + sway * sin(-i * 0.9 + 1), pp = arch * t;
    if (first) { mCopy(F, o, F, 0); mMove(F, o, 0, 0, r.nodeZ[i]); mYaw(F, o, py); mPitch(F, o, pp); } else {
      const pi = i - dir, a = M.sp[pi] * 16, tt = (mid - pi) / n, qy = bend * tt + sway * sin(-pi * 0.9 + 1), qp = arch * tt;
      mCopy(F, o, F, a); mMove(F, o, 0, 0, -dir * R.spine[pi][0] / 2); mYaw(F, o, py - qy); mPitch(F, o, pp - qp); mMove(F, o, 0, 0, -dir * R.spine[i][0] / 2);
    }
  }
  solveHead(b, r, adt, awake, frozen);
  solveLegs(b, r, dt, adt, spd, gallop, down);
  solveTail(b, r, adt, shake);
  if (M.wg.length) solveWings(b, r, adt, spd);
  solveFeats(b, r, adt);
  writeCaps(b, r);
}

function solveHead(b, r, dt, awake, frozen) {
  const M = r.M, st = M.st, R = b.data.rig, F = r.F, ch = r.ch, B = b._, o0 = M.sp[0] * 16, H = M.hd * 16;
  // look-at: eased, limited, off during committed attacks
  let ly = 0, lp = 0;
  if (awake && B.look && !frozen) {
    mPoint(F, o0, 0, 0, 0, _p);
    const dx = B.lx - _p.x, dz = B.lz - _p.z, d = hypot(dx, dz);
    if (d > 0.5) { ly = clamp(angleDelta(b.yaw + r.spin + ch[CH.yaw], atan2(dx, dz)), -1.22, 1.22); lp = clamp(atan2(B.ly - r.hd.y, d), -0.61, 0.61); if (abs(angleDelta(b.yaw, atan2(dx, dz))) > 2.4) ly *= 0.3; }
  }
  const rate = B.lookFast ? 11 : 4;
  r.lookY = damp(r.lookY, ly, rate, dt); r.lookP = damp(r.lookP, lp, rate, dt);
  const cb = sin(r.phase * 2) * 0.05 * clamp01(hypot(b.vx, b.vz));
  if (R.head.under) {                                           // the Stilter's eye swings on a gimbal under the body
    const c = M.sp[1] * 16; mCopy(F, H, F, c); mMove(F, H, 0, -(R.spine[1][2] + 0.28), 0.1);
    const dx = B.lx - F[H + 12], dy = B.ly - F[H + 13], dz = B.lz - F[H + 14], want = awake && B.eyeOn ? atan2(dx, dz) : b.yaw + r.spin + sin(B.t * 0.5) * 0.6, wp = awake && B.eyeOn ? atan2(dy, hypot(dx, dz)) : -0.7;
    r.eyeY = B.eyeLock ? B.eyeYaw : dampAngle(r.eyeY, want, B.lookFast ? 12 : 5, dt); r.eyeP = damp(r.eyeP, clamp(B.eyeLock ? B.eyePitch : wp, -1.35, 0.5), 6, dt);
    const ey = r.eyeY, ep = r.eyeP; mAim(F, H, sin(ey) * cos(ep), sin(ep), cos(ey) * cos(ep), 0, 1, 0);
    mCopy(F, M.jw * 16, F, H); r.hd.x = F[H + 12]; r.hd.y = F[H + 13]; r.hd.z = F[H + 14];
    return;
  }
  const n = M.nk.length, ext = 1 + ch[CH.ext], out = R.retract ? r.headOut = damp(r.headOut, b.flags.headOut && !ch[CH.tuck] ? 1 : 0, 9, max(dt, 1e-4)) : 1;
  const ny = ch[CH.ny] + r.lookY * 0.8, np = ch[CH.np] + r.lookP * 0.35 + cb - r.winded * 0.12 + r.nose, share = 1 / (n + 1);
  let prev = o0;
  for (let i = 0; i < n; i++) {
    const o = M.nk[i] * 16, L = R.neck[i][0] * max(0.25, ext) * lerp(0.12, 1, out);
    mCopy(F, o, F, prev);
    if (i) mMove(F, o, 0, 0, B.nkL * 0.5); else mMove(F, o, 0, st.neckUp || 0, R.spine[0][0] / 2 - (st.neckUp ? 0.18 : 0.02) - (1 - out) * 0.75);
    mYaw(F, o, ny * share * (i ? 1 : 0.8)); mPitch(F, o, (i ? 0 : st.neck) + np * share * 1.15);
    mMove(F, o, 0, 0, L * 0.5); B.nkL = L; prev = o;
  }
  mCopy(F, H, F, prev); mMove(F, H, 0, 0, B.nkL * 0.5);
  mYaw(F, H, ny * share * 1.2); mPitch(F, H, st.head - st.neck + ch[CH.hp] + np * share * 0.55 + r.lookP * 0.4); mRoll(F, H, ch[CH.hr]);
  mMove(F, H, 0, 0, R.head.len * 0.32);
  const J = M.jw * 16, jy = R.head.r * 0.36, jz = R.head.len * 0.18;
  mCopy(F, J, F, H); mMove(F, J, 0, -jy, -jz); mPitch(F, J, -0.62 * clamp(ch[CH.jaw] + r.winded * (0.3 + 0.25 * sin(r.breath)) + B.munch, 0, 1.2));
  mPoint(F, H, 0, 0, 0, r.hd);
  // keep the muzzle out of the turf
  const tip = R.head.len * 0.62 + (st.snout || 0); mPoint(F, H, 0, -R.head.r * 0.5, tip, _q);
  const pen = b.buried || ch[CH.sink] > 0.05 || abs(r.roll) > 0.5 ? -1 : heightAt(_q.x, _q.z) + 0.1 * SC - _q.y;
  r.nose = clamp(r.nose + clamp(pen, -0.25, 1) * 1.5 / max(1, R.head.len) * min(1, max(dt, 0.004) * 22), 0, 1.3);
}

/** Two-bone reach from the hip to a planted foot; feet stay where they were put until they have drifted too far. */
function solveLegs(b, r, dt, adt, spd, gallop, down) {
  const M = r.M, st = M.st, R = b.data.rig, F = r.F, ch = r.ch, B = b._, s = SC, sy = sin(b.yaw + r.spin), cy = cos(b.yaw + r.spin), tuck = ch[CH.tuck];
  const free = max(clamp01((abs(r.roll) + abs(ch[CH.roll]) * (b.state === 'topple' ? 1 : 0) - 0.45) * 3) * (st.mode === 'stilts' ? 0 : 1), B.alt > 0.25 ? 1 : 0, tuck);
  r.free = damp(r.free, free, free > r.free ? 14 : 7, max(adt, 1e-4));
  const thr = max(0.45 * R.stride * s, spd * 0.17), dur = clamp(lerp(GAIT.swing0, GAIT.swing1, clamp01(max(spd / 5, abs(B.turnV) / 1.3))) * (st.mode === 'stilts' ? 1.15 : 1), 0.28, 0.5);
  for (let i = 0; i < r.legs.length; i++) {
    const q = r.legs[i], l = q.d, side = l.side, zc = M.len / 2 - l.at * M.len, spread = l.out * st.foot + (st.mode === 'stilts' ? 0.6 : 0) + down * l.upper * (st.mode === 'stilts' ? 0.05 : 0.28), nzl = zc + (l.splay ? sign(l.splay) * st.footZ : 0);
    // hip on the spine
    let sg = 0; while (sg < M.sp.length - 1 && r.nodeZ[sg] - R.spine[sg][0] / 2 > zc) sg++;
    const so = M.sp[sg] * 16; mPoint(F, so, side * l.out * 0.78, -R.spine[sg][2] * (st.mode === 'stilts' ? 0.35 : 0.22), zc - r.nodeZ[sg], _p);
    const hx = _p.x, hy = _p.y, hz = _p.z, ah = l.foot * (R.plan === 'shell' ? 1.05 : st.mode ? 0.8 : 0.72) * s;
    // where the foot would like to stand
    const nx = b.x + (sy * nzl + cy * side * spread) * s, nz = b.z + (cy * nzl - sy * side * spread) * s;
    if (!r.warm) { q.px = nx; q.pz = nz; q.py = heightAt(nx, nz); q.yaw = b.yaw; q.sw = -1; }
    let fx, fy, fz, toe = 0;
    if (q.forced > 0) {                                          // an attack has claimed this foot (stabs, steps)
      q.forced -= adt; fx = q.px = q.fx; fy = q.py = q.fy; fz = q.pz = q.fz; q.sw = -1;
    } else if (gallop) {
      const fore = l.at < 0.5, ph = r.phase * 1.35 + (fore ? 0 : 2.4) + (side > 0 ? 0 : 0.55), A = min(l.upper + l.lower, R.stride) * 0.62 * s, c = cos(ph), up = max(0, sin(ph));
      fx = nx + sy * c * A; fz = nz + cy * c * A; fy = heightAt(fx, fz) + up * 0.42 * (l.upper + l.lower) * 0.5 * s; toe = -up * 0.8;
      if (q.h > 0.05 && up <= 0.05) footfall(b, q, fx, fz, 1);
      q.h = up; q.px = fx; q.pz = fz; q.py = heightAt(fx, fz); q.sw = -1; q.yaw = b.yaw;
    } else {
      q.h = 0;
      if (q.sw < 0 && r.free < 0.4 && adt > 0) {
        const dx = nx - q.px, dz = nz - q.pz, d = hypot(dx, dz), mate = r.legs[q.mate], turn = abs(angleDelta(q.yaw, b.yaw));
        const tight = q.over; q.over = false;
        if ((d > thr || tight || (abs(B.turnV) > 0.5 && d > thr * 0.6) || turn > 0.7 || (spd < 0.1 && d > 0.3 * R.stride * s && b.stateT > 0.4)) && (mate.sw < 0 || (tight && mate.sw > 0.55)) && (r.legs.length < 6 || tripodFree(r, i))) { q.sw = 0; q.dur = dur; q.sx = q.px; q.sy = q.py; q.sz = q.pz; }
      }
      if (q.sw >= 0) {
        q.sw += adt / q.dur;
        const lead = q.dur * (1 - q.sw) + thr / max(spd, 0.8) * 0.42, tx = nx + b.vx * lead, tz = nz + b.vz * lead, u = min(1, q.sw), e = easeInOut(u), lift = (st.mode === 'stilts' ? 1.1 : R.plan === 'shell' ? 0.3 : 0.42 * min(1.3, l.lower)) * s * sin(u * PI);
        fx = lerp(q.sx, tx, e); fz = lerp(q.sz, tz, e); fy = lerp(q.sy, heightAt(tx, tz), e) + lift; toe = -sin(u * PI) * 0.6; q.yaw += angleDelta(q.yaw, b.yaw) * e;
        if (q.sw >= 1) { q.sw = -1; q.px = tx; q.pz = tz; q.py = heightAt(tx, tz); fx = tx; fz = tz; fy = q.py; toe = 0; q.yaw = b.yaw; if (r.warm && r.free < 0.3) footfall(b, q, tx, tz, 0.6); }
      } else { fx = q.px; fy = q.py; fz = q.pz; }
    }
    // paws raised in front, hind legs kicked out, legs folded away
    const fore = l.at < 0.3, paw = fore ? (side > 0 ? ch[CH.pawL] : ch[CH.pawR]) : 0, kick = fore ? 0 : ch[CH.kick];
    if (paw > 0.001) { mPoint(F, M.sp[0] * 16, side * l.out * 0.8, -0.35 * l.upper, R.spine[0][0] * 0.5 + l.upper * 0.55 + 0.35, _q); fx = lerp(fx, _q.x, paw); fy = lerp(fy, _q.y - ah, paw); fz = lerp(fz, _q.z, paw); toe = lerp(toe, 0.9, paw); }
    if (kick > 0.001) { mPoint(F, M.sp[M.sp.length - 1] * 16, side * l.out * 0.8, -l.upper * 0.45, -(l.upper + l.lower) * 0.95, _q); fx = lerp(fx, _q.x, kick); fy = lerp(fy, _q.y, kick); fz = lerp(fz, _q.z, kick); toe = lerp(toe, -1.2, kick); }
    if (r.free > 0.01) {
      const w = r.free, wob = b.open && !frozenState(b) ? sin(B.t * 5.5 + i * 2.1) * 0.22 : sin(B.t * 1.4 + i) * 0.04, hold = tuck > 0.5 ? 0.3 : st.mode === 'moth' ? 0.62 : 0.8;
      mPoint(F, so, side * l.out * (tuck > 0.5 ? 0.6 : 1.05), -(l.upper + l.lower) * hold, zc - r.nodeZ[sg] + wob * l.upper + (st.mode === 'moth' ? -0.4 : 0.1), _q);
      fx = lerp(fx, _q.x, w); fy = lerp(fy, _q.y, w); fz = lerp(fz, _q.z, w); toe = lerp(toe, -0.4, w);
      if (w > 0.5) { q.px = fx; q.pz = fz; q.py = heightAt(fx, fz); q.yaw = b.yaw; }
    }
    // the animal favours a leg while it limps
    if (b.state === 'limp' && i === 0 && q.sw >= 0) fy += 0.1 * s;
    // reach
    const L1 = l.upper * s, L2 = l.lower * s; let ax = fx, ay = fy + ah, az = fz, dx = ax - hx, dy = ay - hy, dz = az - hz, d = hypot(dx, dy, dz);
    const lim = (L1 + L2) * 0.995;
    if (d > lim * 0.97 && q.sw < 0) q.over = true;
    if (d > lim) { const kk = lim / d; dx *= kk; dy *= kk; dz *= kk; ax = hx + dx; ay = hy + dy; az = hz + dz; fx = ax; fy = ay - ah; fz = az; d = lim; }
    if (d < 0.05) { d = 0.05; dy = -0.05; }
    const ux = dx / d, uy = dy / d, uz = dz / d, ca = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), e1 = L1 * ca, eh = L1 * sqrt(max(0, 1 - ca * ca));
    // which way the knee points: along the body, and outward for sprawlers and stilts
    const pz = (l.splay ? sign(l.splay) * 0.35 : l.bend) * (st.pole > 1 ? 0.3 : 1), po = st.pole * side, pu = st.pole > 1 ? 1.1 : 0;
    let kx = F[0] * po + F[4] * pu + F[8] * pz, ky = F[1] * po + F[5] * pu + F[9] * pz, kz = F[2] * po + F[6] * pu + F[10] * pz;
    const dt0 = kx * ux + ky * uy + kz * uz; kx -= ux * dt0; ky -= uy * dt0; kz -= uz * dt0; const kl = hypot(kx, ky, kz) || 1; kx /= kl; ky /= kl; kz /= kl;
    const nxk = hx + ux * e1 + kx * eh, nyk = hy + uy * e1 + ky * eh, nzk = hz + uz * e1 + kz * eh, js = M.lg[i];
    const u0 = js[0] * 16, u1 = js[1] * 16, u2 = js[2] * 16;
    limbFrame(F, u0, hx, hy, hz, nxk, nyk, nzk, kx, ky, kz); limbFrame(F, u1, nxk, nyk, nzk, ax, ay, az, kx, ky, kz);
    if (st.pole > 1 && !l.splay) limbTwist(F, u1, sin(q.yaw), cos(q.yaw));
    mYawAt(F, u2, fx, fy, fz, q.yaw + r.spin); mPitch(F, u2, toe);
    q.ax = fx; q.ay = fy; q.az = fz;
  }
  r.warm = true;
}
const sign = (v) => (v < 0 ? -1 : 1);
const frozenState = (b) => b.state === 'held' || b.state === 'sleep' || b.state === 'quelled';
/** The other tripod must be standing before this one lifts. */
function tripodFree(r, i) { const me = (i >> 1) % 2 ^ (i & 1); for (let k = 0; k < 6; k++) if (r.legs[k].sw >= 0 && (((k >> 1) % 2) ^ (k & 1)) !== me) return false; return true; }
/** Limb geometry hangs down -Y from its joint; +Z is the side the knee points to. */
function limbFrame(F, o, x, y, z, tx, ty, tz, kx, ky, kz) {
  let yx = x - tx, yy = y - ty, yz = z - tz; const l = hypot(yx, yy, yz) || 1; yx /= l; yy /= l; yz /= l;
  let d = kx * yx + ky * yy + kz * yz, zx = kx - yx * d, zy = ky - yy * d, zz = kz - yz * d; d = hypot(zx, zy, zz) || 1; zx /= d; zy /= d; zz /= d;
  F[o] = yy * zz - yz * zy; F[o + 1] = yz * zx - yx * zz; F[o + 2] = yx * zy - yy * zx; F[o + 3] = 0;
  F[o + 4] = yx; F[o + 5] = yy; F[o + 6] = yz; F[o + 7] = 0; F[o + 8] = zx; F[o + 9] = zy; F[o + 10] = zz; F[o + 11] = 0; F[o + 12] = x; F[o + 13] = y; F[o + 14] = z; F[o + 15] = 1;
}
function limbTwist(F, o, fx, fz) { limbFrame(F, o, F[o + 12], F[o + 13], F[o + 14], F[o + 12] - F[o + 4], F[o + 13] - F[o + 5], F[o + 14] - F[o + 6], fx, 0, fz); }

/** Verlet chain(s) from the rump; stiffness pulls toward the posed line, a plumb line only ever wants to hang. */
function solveTail(b, r, dt, shake) {
  const T = r.tail, M = r.M, R = b.data.rig, cfg = R.tail, F = r.F, ch = r.ch, st = M.st, s = SC, n = T.n, L = T.len * s, B = b._, hang = !!cfg.hang;
  const base = M.sp[hang ? 1 : M.sp.length - 1] * 16, h = min(dt, 0.034);
  for (let c = 0; c < T.chains; c++) {
    const off = c * (n + 1) * 3, p = T.p, q = T.q, sideX = T.chains > 1 ? (c ? -0.28 : 0.28) : 0;
    const rx = R.spine[R.spine.length - 1];
    if (hang) mPoint(F, base, 0, -R.spine[1][2] * 0.86, -1.05, _p); else mPoint(F, base, sideX, st.mode === 'moth' ? -0.1 : rx[2] * 0.12, -rx[0] / 2 - (st.mode === 'moth' ? 0.35 : 0.1), _p);
    const x0 = _p.x, y0 = _p.y, z0 = _p.z;
    // rest direction of segment i in the body frame, curled by the clip
    const ty = ch[CH.ty] + shake * 2, tp = (hang ? 0 : st.tail) + ch[CH.tp], swing = sin(B.t * 1.5 + c) * 0.07 + sin(r.phase + 2) * 0.2 * clamp01(hypot(b.vx, b.vz) / 2);
    p[off] = x0; p[off + 1] = y0; p[off + 2] = z0;
    let wx = x0, wy = y0, wz = z0;
    const o = base, live = b.state !== 'held';
    if (!T.ready) { q[off] = x0; q[off + 1] = y0; q[off + 2] = z0; }
    for (let i = 1; i <= n; i++) {
      const j = off + i * 3; let dx, dy, dz;
      if (hang) {
        // swings along the body's line of sight like a pendulum; "always perfectly vertical" the moment nothing pulls it
        const a = ch[CH.tp] * 1.02 + sin(B.t * 0.9) * 0.015, sy = sin(b.yaw + r.spin), cy = cos(b.yaw + r.spin);
        dx = sin(a) * sy * -1; dy = -cos(a); dz = sin(a) * cy * -1;
      } else {
        const a = (ty + swing) * (0.35 + 0.65 * i / n) * (1 + i * 0.16), v = tp + (i - 1) * (ch[CH.tp] * 0.12 - 0.02) - (R.plan === 'quadruped' && !cfg.paddle && !cfg.plume ? i * 0.12 : 0);
        const lx = -sin(a) * cos(v) * -1, ly = sin(v), lz = -cos(a) * cos(v);
        dx = F[o] * lx + F[o + 4] * ly + F[o + 8] * lz; dy = F[o + 1] * lx + F[o + 5] * ly + F[o + 9] * lz; dz = F[o + 2] * lx + F[o + 6] * ly + F[o + 10] * lz;
      }
      wx = p[j - 3] + dx * L; wy = p[j - 2] + dy * L; wz = p[j - 1] + dz * L;
      if (!T.ready) { p[j] = q[j] = wx; p[j + 1] = q[j + 1] = wy; p[j + 2] = q[j + 2] = wz; continue; }
      if (dt <= 0 || !live) continue;
      const drag = hang ? 0.94 : 0.9; let vx = (p[j] - q[j]) * drag, vy = (p[j + 1] - q[j + 1]) * drag, vz = (p[j + 2] - q[j + 2]) * drag;
      const vm = hypot(vx, vy, vz), cap = 34 * h; if (vm > cap) { vx *= cap / vm; vy *= cap / vm; vz *= cap / vm; }
      q[j] = p[j]; q[j + 1] = p[j + 1]; q[j + 2] = p[j + 2];
      p[j] += vx; p[j + 1] += vy - (hang || cfg.plume || cfg.ribbons ? 2.5 : 9) * h * h; p[j + 2] += vz;
      const pull = 1 - Math.exp(-(hang ? 13 : 5 + cfg.stiff * 26 + (abs(ty) > 0.05 || abs(ch[CH.tp]) > 0.05 ? 9 : 0)) * h);
      p[j] += (wx - p[j]) * pull; p[j + 1] += (wy - p[j + 1]) * pull; p[j + 2] += (wz - p[j + 2]) * pull;
      const rad = (lerp(cfg.r0, cfg.r1, i / n) * 0.8 + (i === n && cfg.club ? cfg.club * 0.55 : 0)) * s, gy = heightAt(p[j], p[j + 2]) + rad;
      if (p[j + 1] < gy && !b.buried && ch[CH.sink] < 0.1) { p[j + 1] = gy; q[j] = lerp(q[j], p[j], 0.35); q[j + 2] = lerp(q[j + 2], p[j + 2], 0.35); }
      let ex = p[j] - p[j - 3], ey = p[j + 1] - p[j - 2], ez = p[j + 2] - p[j - 1]; const el = hypot(ex, ey, ez) || 1, f = L / el;
      p[j] = p[j - 3] + ex * f; p[j + 1] = p[j - 2] + ey * f; p[j + 2] = p[j - 1] + ez * f;
    }
    const J0 = c ? M.names.rib0 : M.tl[0];
    for (let i = 0; i < n; i++) {
      if (i >= r.cut) break;
      const j = off + i * 3, e = (J0 + i) * 16, u = hang ? M.sp[1] * 16 + 8 : base + 4;
      F[e + 12] = p[j]; F[e + 13] = p[j + 1]; F[e + 14] = p[j + 2];
      mAim(F, e, p[j] - p[j + 3], p[j + 1] - p[j + 4], p[j + 2] - p[j + 5], F[u], F[u + 1], F[u + 2]);
    }
  }
  T.ready = true;
}

function solveWings(b, r, dt, spd) {
  const M = r.M, F = r.F, ch = r.ch, B = b._, W0 = b.data.rig.wings, o = M.sp[0] * 16;
  const air = clamp01(B.alt * 0.7), beat = max(air * (b.atk && (b.atk.clip === 'dive') && b.phase === 'act' ? 0.25 : 1), ch[CH.flap]);
  r.flapPh += dt * W0.flapHz * TAU * (0.75 + beat * 0.5) * (ch[CH.flap] > 0.8 ? 1.7 : 1);
  const spread = max(air, clamp01(abs(ch[CH.raise]) * 1.6), clamp01(ch[CH.flap] * 1.5), b.state === 'topple' ? 0.85 : 0);
  r.wingFold = damp(r.wingFold, clamp01(1 - spread + ch[CH.fold]), 7, max(dt, 1e-4));
  const fold = r.wingFold * W0.fold, amp = 0.62 * beat, base = lerp(0.08, -0.2, r.wingFold) + ch[CH.raise] * (1 - r.wingFold * 0.6) + (b.state === 'topple' ? -0.12 : 0) + sin(B.t * 1.1) * 0.02;
  for (const w of M.wg) {
    const k = w.side, lag = w.hind ? 0.55 : 0, q = w.js, seg = w.w.len / q.length, gone = b.parts[M.partIx[k > 0 ? 'wingL' : 'wingR']].broken ? 0.12 : 0;
    let p = o;
    for (let i = 0; i < q.length; i++) {
      const e = q[i] * 16; mCopy(F, e, F, p);
      if (!i) {
        mMove(F, e, k * w.w.root[0], w.w.root[1] - (w.hind ? 0.1 : 0), w.w.root[2]);
        mYaw(F, e, k * (fold * (w.hind ? 0.86 : 1.06) + (w.hind ? 0.34 : -0.1) * (1 - r.wingFold) - amp * 0.18 * cos(r.flapPh - lag)));
        mRoll(F, e, k * max(B.alt < 1 && b.state !== 'topple' ? -0.14 : -9, base - gone + amp * sin(r.flapPh - lag) + (w.hind ? -0.06 : 0)));
        mPitch(F, e, amp * 0.3 * cos(r.flapPh - lag) + r.wingFold * 0.12);
      } else {
        mMove(F, e, k * seg, 0, 0); mYaw(F, e, k * r.wingFold * (w.hind ? 0.1 : 0.16)); mRoll(F, e, k * (-0.05 - r.wingFold * 0.07 - amp * 0.42 * cos(r.flapPh - lag - i * 0.5) + ch[CH.raise] * 0.12));
      }
      p = e;
    }
  }
}

/** Everything that dangles: angular springs driven by how the thing they hang from was just moved. */
function solveFeats(b, r, dt) {
  const M = r.M, F = r.F, S = r.spr, out = r.out, near = !r.far && dt > 0, h = min(dt, 0.034);
  for (let i = 0; i < M.feats.length; i++) {
    const f = M.feats[i], e = f.j * 16, a = i * 7;
    mCopy(F, e, F, f.parent * 16); mMove(F, e, f.x, f.y, f.z);
    out.pitch = out.yaw = out.roll = 0;
    if (f.drv) f.drv(b, out);
    if (f.spr && near) {                                        // [angP, angR, velP, velR, last x, y, z]
      if (S[a + 4] || S[a + 5] || S[a + 6]) {
        const vx = clamp((F[e + 12] - S[a + 4]) / h, -25, 25), vy = clamp((F[e + 13] - S[a + 5]) / h, -25, 25), vz = clamp((F[e + 14] - S[a + 6]) / h, -25, 25);
        const lz = vx * F[e + 8] + vy * F[e + 9] + vz * F[e + 10], lx = vx * F[e] + vy * F[e + 1] + vz * F[e + 2], g = f.spr[2] * f.spr[0];
        S[a + 2] += (-f.spr[0] * S[a] - f.spr[1] * S[a + 2] + g * lz) * h; S[a + 3] += (-f.spr[0] * S[a + 1] - f.spr[1] * S[a + 3] + g * lx) * h;
        S[a] = clamp(S[a] + S[a + 2] * h, -0.9, 0.9); S[a + 1] = clamp(S[a + 1] + S[a + 3] * h, -0.9, 0.9);
      }
      S[a + 4] = F[e + 12]; S[a + 5] = F[e + 13]; S[a + 6] = F[e + 14];
    }
    mYaw(F, e, f.yaw + out.yaw); mPitch(F, e, f.pitch + out.pitch + S[a]); mRoll(F, e, f.roll + out.roll + S[a + 1]);
  }
}

/** World-space capsule of every part: 7 floats (a, b, r). Hidden, severed and buried parts are parked far below the world. */
function writeCaps(b, r) {
  const M = r.M, F = r.F, c = b.caps, S = b.data.rig.spine, s = SC, st = M.st;
  for (let i = 0; i < b.parts.length; i++) {
    const p = b.parts[i], d = p.data, o = i * 7, hl = d.len * 0.5, bone = d.bone, at = M.capAt[d.id];
    p.active = !p.severed && !b.buried && (!d.when || !!b.flags[d.when]) && b.state !== 'gone';
    if (!p.active) { c[o] = c[o + 3] = b.x; c[o + 1] = c[o + 4] = -500; c[o + 2] = c[o + 5] = b.z; c[o + 6] = 0; continue; }
    let j = 0, x = 0, y = 0, z = 0, ax = 0, ay = 0, az = 1;
    if (at) { j = at[0]; x = at[1]; y = at[2]; z = at[3]; ax = at[4]; ay = at[5]; az = at[6]; }
    else if (bone === 'tail') {
      const T = r.tail, L = T.len, a = max(0, T.n - d.len / L), e = T.n, i0 = floor(a), f = a - i0;
      for (let k = 0; k < 3; k++) { c[o + k] = lerp(T.p[i0 * 3 + k], T.p[min(T.n, i0 + 1) * 3 + k], f); c[o + 3 + k] = T.p[e * 3 + k]; }
      if (T.chains > 1) for (let k = 0; k < 3; k++) c[o + 3 + k] = (c[o + 3 + k] + T.p[(T.n + 1 + e) * 3 + k]) * 0.5;
      c[o + 6] = d.r * s; continue;
    } else if (bone === 'wingL' || bone === 'wingR') {
      const W = M.wg[bone === 'wingL' ? 0 : 1], n = W.js.length, seg = W.w.len / n, reach = p.broken ? seg * (n - 1) : min(W.w.len, d.len + 0.6), k = min(n - 1, floor(reach / seg));
      mPoint(F, W.js[0] * 16, W.side * 0.6, 0, 0, _p); mPoint(F, W.js[k] * 16, W.side * (reach - k * seg), 0, 0, _q);
      c[o] = _p.x; c[o + 1] = _p.y; c[o + 2] = _p.z; c[o + 3] = _q.x; c[o + 4] = _q.y; c[o + 5] = _q.z; c[o + 6] = d.r * s; continue;
    } else if (bone.length === 5 && (bone[0] === 'f' || bone[0] === 'h') && (bone[4] === 'L' || bone[4] === 'R')) {
      let k = 0; while (k < r.legs.length - 1 && r.legs[k].d.id !== bone) k++;
      const q = r.legs[k], kn = M.lg[k][1] * 16, hx = F[M.lg[k][0] * 16 + 12], hy = F[M.lg[k][0] * 16 + 13], hz = F[M.lg[k][0] * 16 + 14], L = d.len * s, l2 = hypot(F[kn + 12] - q.ax, F[kn + 13] - q.ay, F[kn + 14] - q.az), t = clamp01(L / max(0.01, l2)), u = clamp01((L - l2) / max(0.01, q.d.upper * s));
      c[o] = q.ax; c[o + 1] = q.ay + d.r * s * 0.6; c[o + 2] = q.az;
      c[o + 3] = lerp(lerp(q.ax, F[kn + 12], t), hx, u); c[o + 4] = lerp(lerp(q.ay, F[kn + 13], t), hy, u); c[o + 5] = lerp(lerp(q.az, F[kn + 14], t), hz, u); c[o + 6] = d.r * s; continue;
    } else if (bone === 'head') j = M.hd;
    else if (bone === 'neck') { j = M.nk[M.nk.length >> 1]; if (M.nk.length > 1 && !(M.nk.length & 1)) z = -0.2; }
    else if (bone === 'chest') j = M.sp[0];
    else if (bone === 'rump') { j = M.sp[M.sp.length - 1]; if (d.len > S[S.length - 1][0] * 1.5) z = S[S.length - 1][0] * 0.4; }
    else if (bone === 'back') { j = 0; y = max(0.1, st.top - d.r * 0.95); }
    else if (bone === 'belly') { j = 0; y = -max(0, S[S.length >> 1][2] - d.r) * 0.8; }
    j *= 16; mPoint(F, j, x - ax * hl, y - ay * hl, z - az * hl, _p); mPoint(F, j, x + ax * hl, y + ay * hl, z + az * hl, _q);
    c[o] = _p.x; c[o + 1] = _p.y; c[o + 2] = _p.z; c[o + 3] = _q.x; c[o + 4] = _q.y; c[o + 5] = _q.z; c[o + 6] = d.r * s;
  }
}

/** Joint frames -> mesh matrices, and the few material values that show mood. */
function paint(b, dt) {
  const B = b._, r = B.r, F = r.F, s = b.scale, ch = r.ch, gmax = b.data.gauge ? b.data.gauge.max : 1, gk = clamp01(b.gauge / gmax), bl = r.blink;
  if (r.dirty) refreshItems(b);
  r.open = damp(r.open, b.open || b.state === 'sleep' ? 0 : b.rage ? 1 : b.aware ? 0.45 : 0.1, 4, dt);
  r.dark = damp(r.dark, b.flags.dark ? 1 : 0, 3, dt);
  if (b.buried && r.M.capAt.lure) { mPoint(F, r.M.names.lure5 * 16, 0, 0, 0.75, _p); r.lureLift = max(b.groundY, C.SEA_LEVEL) + 1.0 + 0.18 * sin(B.t * 4) - _p.y; }
  for (let i = 0; i < r.items.length; i++) {
    const it = r.items[i]; if (!it.on) continue;
    const m = it.mesh.matrix && it.mesh.matrix.elements; if (!m) continue;
    const o = it.q.j * 16, g = it.q.grow, k = s * (g === 'gauge' ? 1 + gk * 0.2 : g === 'puff' ? 0.75 + ch[CH.puff] * 0.75 : 1);
    m[0] = F[o] * k; m[1] = F[o + 1] * k; m[2] = F[o + 2] * k; m[3] = 0; m[4] = F[o + 4] * k; m[5] = F[o + 5] * k; m[6] = F[o + 6] * k; m[7] = 0;
    m[8] = F[o + 8] * k; m[9] = F[o + 9] * k; m[10] = F[o + 10] * k; m[11] = 0; m[12] = F[o + 12]; m[13] = F[o + 13]; m[14] = F[o + 14]; m[15] = 1;
    if (bl < 0.999) {                                           // "goes out like a lamp": a tall thin sliver about the body's axis
      const w = max(0.02, bl), hh = 1 + (1 - bl) * 0.5, gy = b.groundY;
      for (let c = 0; c < 4; c++) { const q = c * 4, ox = c === 3 ? b.x : 0, oz = c === 3 ? b.z : 0, oy = c === 3 ? gy : 0; m[q] = ox + (m[q] - ox) * w; m[q + 1] = oy + (m[q + 1] - oy) * hh; m[q + 2] = oz + (m[q + 2] - oz) * w; }
    }
    if (b.buried) m[13] += r.lureLift;
    it.mesh.matrixWorldNeedsUpdate = true;
  }
  const M = r.mats, cold = b.state === 'held' ? 0.14 : 0, flash = clamp01(b.hitFlash) * 0.5, tm = B.t, puff = ch[CH.puff];
  for (let i = -1; i < b.parts.length; i++) {
    const e = cold + (i === b.hitPart ? flash : 0) + (i >= 0 ? b.parts[i].glow * 0.35 : 0);
    M['p' + i].emissiveIntensity = M['p' + i].userData.base * (1 + puff) + e;
    if (M['wingF' + i]) { M['wingF' + i].emissiveIntensity = e; M['wingH' + i].emissiveIntensity = e + (B.atkId === 'aurora_spiral' ? puff * 0.3 : 0); }
  }
  const mood = b.rage ? 1 : 0, dim = b.winded || b.open ? 0.55 : 1;
  if (M.eye) M.eye.emissiveIntensity = M.eye.userData.lit * (1 + mood * 1.1) * dim * (b.flags.halfBlind ? (sin(tm * 23) + sin(tm * 37) > -0.4 ? 0.9 : 0.25) : 1) * (B.eyeOn && puff > 0 ? 1 + puff : 1);
  if (M.gall) M.gall.emissiveIntensity = 0.45 + mood * (0.6 + 0.25 * sin(tm * 7)) + 0.1 * sin(tm * 1.7);
  if (M.crack) M.crack.emissiveIntensity = 0.1 + gk * 1.05 + puff * 0.3 + 0.08 * sin(tm * 3);
  if (M.lure) M.lure.emissiveIntensity = B.atkId === 'lure_flash' && b.phase === 'wind' ? max(0, 0.7 - b.phaseT * 1.6) : 0.75 + 0.15 * sin(tm * 2.3);
  if (M.halo) M.halo.opacity = b.data.rig.plan === 'shell' ? 0.2 + gk * 0.35 : B.atkId === 'lure_flash' && b.phase === 'wind' ? 0.04 : 0.24 + 0.06 * sin(tm * 2.3);
  if (M.glowband) M.glowband.emissiveIntensity = 0.12 + puff * (0.5 + 0.4 * sin(tm * 9)) + mood * 0.15;
  if (M.star) M.star.emissiveIntensity = 0.55 + puff * 0.5 + mood * 0.25 + 0.15 * sin(tm * 1.3);
  for (let i = 0; i < 5; i++) if (M['band' + i]) M['band' + i].emissiveIntensity = b.flags.shorn ? 0 : max(gk > (i + 0.35) / 5 ? 0.85 + 0.15 * sin(tm * 9 + i) : 0, B.atkId === 'gale_charge' && b.phase ? (b.phase === 'wind' ? (b.phaseT / b.phaseDur > i / 5 ? 0.9 : 0) : 0.9) : 0);
  if (M.window && M.window.map && M.window.map.offset) { const v = B.atkId === 'hollowing' || B.atkId === 'starfall' ? 0.14 : 0.006; M.window.map.offset.x += dt * v; M.window.map.offset.y += dt * v * 0.6; }
}

/** The severed tail: thrown, bounces, wriggles a little, lies there until the beast is removed. */
function stepLoose(b, dt) {
  const L = b.loose, r = b._.r, M = r.M; if (!L) return;
  if (!L.resting) {
    L.vy -= 22 * dt; L.x += L.vx * dt; L.y += L.vy * dt; L.z += L.vz * dt; L.yaw += L.w * dt; L.roll += L.w * 0.8 * dt;
    const g = heightAt(L.x, L.z) + L.rad;
    if (L.y < g) { L.y = g; if (L.vy < -4) { sound(b, 'step', L.x, L.z, 0.5); fx('dust', L.x, g - L.rad, L.z, 'none', 1.2); } L.vy = abs(L.vy) * 0.32; L.vx *= 0.6; L.vz *= 0.6; L.w *= 0.6; if (L.vy < 0.9) { L.vy = 0; L.resting = true; L.t = 0; } }
  } else L.t += dt;
  const F = r.F, n = r.tail.n, k = L.resting ? max(0, 1 - L.t / 7) : 1; SC = b.scale;
  if (L.resting && L.t > 7.2 && L.done) return;
  L.done = L.resting && L.t > 7.2;
  L.roll = L.resting ? damp(L.roll, round(L.roll / PI) * PI, 6, dt) : L.roll;
  for (let c = 0; c < r.tail.chains; c++) {
    let x = L.x + (c ? 0.5 : 0), z = L.z + (c ? 0.35 : 0), yaw = L.yaw + c * 0.4;
    x += sin(yaw) * L.len * 0.5; z += cos(yaw) * L.len * 0.5;
    const J0 = c ? M.names.rib0 : M.tl[0];
    for (let i = r.cut; i < n; i++) {
      const e = (J0 + i) * 16, bend = 0.16 + 0.35 * k * sin(L.t * 9 - i); yaw += bend * (L.resting ? 1 : 0.4);
      const y = L.resting ? heightAt(x, z) + L.rad * (0.55 + 0.1 * k * abs(sin(L.t * 9 - i))) : L.y;
      mYawAt(F, e, x, y, z, yaw); mRoll(F, e, L.roll);
      x -= sin(yaw) * r.tail.len * b.scale; z -= cos(yaw) * r.tail.len * b.scale;
    }
  }
}

// -----------------------------------------------------------------------------
// 6. THE OUTSIDE WORLD: thin, null-safe calls into fx, hunt and systems
// -----------------------------------------------------------------------------
const hunt = () => G.sys.hunt || EMPTY;
const _fo = {};
function fxReset() { _fo.shape = undefined; _fo.x = _fo.y = _fo.z = undefined; _fo.radius = _fo.arc = _fo.length = _fo.width = _fo.yaw = _fo.dur = _fo.count = _fo.speed = 0; _fo.scale = 1; _fo.element = 'none'; _fo.color = undefined; _fo.follow = undefined; _fo.tx = _fo.ty = _fo.tz = undefined; return _fo; }
/** One-shot effect. */
function fx(type, x, y, z, element, scale, radius, color) {
  const f = G.sys.fx; if (!f || !f.spawn) return 0;
  const o = fxReset(); o.x = x; o.y = y; o.z = z; o.element = element || 'none'; o.scale = scale || 1; o.radius = radius || 0; o.color = color;
  return f.spawn(type, o);
}
/** Warning decal. shape circle | cone | line | ring. `follow` = a point object that may move. Returns a handle (0 = none). */
function warn(shape, x, z, yaw, a, w, dur, element, follow) {
  const f = G.sys.fx; if (!f || !f.spawn) return 0;
  const o = fxReset(); o.shape = shape; o.x = x; o.z = z; o.y = heightAt(x, z); o.yaw = yaw; o.dur = max(0.05, dur); o.element = element || 'none'; o.follow = follow;
  if (shape === 'cone') { o.radius = a; o.arc = w; } else if (shape === 'line') { o.length = a; o.width = w; } else { o.radius = a; o.width = w || 0; }
  return f.spawn('telegraph', o);
}
const unfx = (h) => { if (h && G.sys.fx && G.sys.fx.kill) G.sys.fx.kill(h); return 0; };
function shake(b, amp, x, z) {
  const f = G.sys.fx, p = G.player.pos, k = clamp01(1 - hypot(p.x - x, p.z - z) / 46);
  if (f && f.shake && k > 0) f.shake(amp * k);
}
const _evRoar = { x: 0, y: 0, z: 0, r: 0, why: '' }, _evState = { state: '', prev: '' }, _evAtk = { atkId: '', phase: '', serial: 0 }, _evCrash = { x: 0, z: 0, kind: '' }, _evMove = { beastId: '', area: '' }, _evRage = { beastId: '', on: false };
function tell(b, name) { _evMove.beastId = b.id; _evMove.area = b.area; emit(name, _evMove); }

function footfall(b, q, x, z, w) {
  if (b.figure) return;
  const B = b._, p = G.player.pos, d = hypot(p.x - x, p.z - z), s = b.scale, heavy = clamp(b.data.radius / 2.4, 0.5, 1.3), T = HUNT_TUNE;
  B.steps++;
  if (d > 70) return;
  const moth = B.r.M.st.mode === 'moth', wet = waterDepthAt(x, z) > 0.03;
  if (!moth) { sound(b, wet ? 'wade' : 'step', x, z, w * heavy); if (d < T.stepShakeRange) shake(b, T.shake.step * heavy * (0.6 + w) * (1 - d / T.stepShakeRange) * 1.6, x, z); }
  if (d < 45) { if (wet) fx('splash', x, 0, z, 'none', 0.9 * s); else if (!moth || w > 0.8) fx('dust', x, q.py, z, 'none', (0.5 + w * 0.5) * heavy); }
  if (b.id === 'cairnram' && w > 0.8 && d < 45 && !b.flags.shorn) fx('hitSpark', x, q.py + 0.1, z, 'volt', 0.7);
  if (b.id === 'hollowhart') hoofprint(b, x, z);
}

// Ground dressing that belongs to one beast: expanding ripples, molehills, light hoofprints, beams.
function hoofprint(b, x, z) { const L = b._.prints; if (!L) return; const i = L.i = (L.i + 1) % L.n; L.t[i] = 4; L.x[i] = x; L.z[i] = z; L.y[i] = b.yaw; }
function dotsMesh(b, geo, mat, n) {
  const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = n; b._.r.root.add(m);
  const o = { mesh: m, a: m.instanceMatrix && m.instanceMatrix.array, n, i: 0, t: new Float32Array(n), x: new Float32Array(n), z: new Float32Array(n), y: new Float32Array(n), live: true };
  if (o.a) o.a.fill(0);
  return o;
}
function stepDots(L, dt, life, grow, size, lift) {
  if (!L || !L.a) return;
  let any = false;
  for (let i = 0; i < L.n; i++) {
    if (L.t[i] <= 0) continue;
    L.t[i] -= dt; any = true;
    const k = L.t[i] <= 0 ? 0 : min(1, (life - L.t[i]) / grow) * min(1, L.t[i] / 1.2), o = i * 16, s = sin(L.y[i]), c = cos(L.y[i]), z = k * size;
    L.a[o] = c * z; L.a[o + 1] = 0; L.a[o + 2] = -s * z; L.a[o + 4] = 0; L.a[o + 5] = z; L.a[o + 6] = 0; L.a[o + 8] = s * z; L.a[o + 9] = 0; L.a[o + 10] = c * z; L.a[o + 12] = L.x[i]; L.a[o + 13] = heightAt(L.x[i], L.z[i]) + lift; L.a[o + 14] = L.z[i]; L.a[o + 15] = 1;
  }
  L.mesh.visible = any; if (any || L.live) L.mesh.instanceMatrix.needsUpdate = true; L.live = any;
}
const WSEG = 56;
function makeWave(b) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array((WSEG + 1) * 9), nor = new Float32Array((WSEG + 1) * 9), idx = [];
  for (let i = 0; i <= WSEG; i++) for (let k = 0; k < 3; k++) nor[(i * 3 + k) * 3 + 1] = 1;
  for (let i = 0; i < WSEG; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k, c = a + 3; idx.push(a, a + 1, c, a + 1, c + 1, c); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, glowMat('#fff0c8', { opacity: 0.75, unique: true })); m.frustumCulled = false; m.visible = false; m.matrixAutoUpdate = false; b._.r.root.add(m);
  return { mesh: m, pos, on: false, x: 0, z: 0, r: 0, r1: 0, speed: 0, w: 0, hit: false, dmg: 0, el: 'none', knock: 0, heavy: false, grounded: false, atkId: '', cue: 0 };
}
function drawWave(w) {
  const p = w.pos, r0 = max(0.05, w.r - w.w / 2), r2 = w.r + w.w / 2, hh = 0.75 * clamp01(1.3 - w.r / (w.r1 * 1.15));
  for (let i = 0; i <= WSEG; i++) {
    const a = i / WSEG * TAU, s = sin(a), c = cos(a), y = heightAt(w.x + s * w.r, w.z + c * w.r), o = i * 9;
    p[o] = w.x + s * r0; p[o + 1] = y + 0.08; p[o + 2] = w.z + c * r0; p[o + 3] = w.x + s * w.r; p[o + 4] = y + 0.1 + hh * (0.8 + 0.2 * sin(a * 14)); p[o + 5] = w.z + c * w.r; p[o + 6] = w.x + s * r2; p[o + 7] = y + 0.06; p[o + 8] = w.z + c * r2;
  }
  const at = w.mesh.geometry.getAttribute('position'); at.needsUpdate = true;
  w.mesh.material.opacity = 0.8 * clamp01((w.r1 - w.r) / (w.r1 * 0.25) + 0.15);
}
const elColor = (el, c = '#ffe2b0') => (ELEMENTS[el] ? ELEMENTS[el].color : c);
function startWave(b, x, z, op, spec) {
  const W = b._.waves; let w = null; for (const q of W) if (!q.on) { w = q; break; }
  if (!w) { if (W.length >= 5) return; w = makeWave(b); W.push(w); }
  w.on = true; w.hit = false; w.x = x; w.z = z; w.r = op.r0; w.r1 = op.maxR; w.speed = op.speed; w.w = op.width; w.dmg = spec.dmg; w.el = spec.element; w.knock = spec.knock; w.heavy = spec.heavy; w.grounded = !!op.grounded; w.atkId = spec.atk;
  w.mesh.material.color.set(elColor(w.el)); w.mesh.visible = true; drawWave(w);
  const p = G.player.pos, d = hypot(p.x - x, p.z - z); w.cue = 0;
  if (d > op.r0 && d < op.maxR + 1) w.cue = cueAt(b, 'ring', (d - op.r0) / op.speed, p.x, p.y, p.z);
}
function stepWaves(b, dt) {
  for (const w of b._.waves) {
    if (!w.on) continue;
    w.r += w.speed * dt;
    if (w.r > w.r1) { w.on = false; w.mesh.visible = false; continue; }
    if (!w.hit) { _sh.type = 'ring'; _sh.x = w.x; _sh.z = w.z; _sh.y = heightAt(w.x, w.z); _sh.radius = w.r; _sh.width = w.w; const s = strikeSpec('ring', w.dmg, w.el, w.knock, w.heavy, w.grounded, w.atkId); if (strike(b, s) !== 'miss') w.hit = true; }
    drawWave(w);
  }
}
const _sh = { type: '', x: 0, y: 0, z: 0, yaw: 0, radius: 0, range: 0, arc: 0, length: 0, width: 0 }, _sp = { op: '', dmg: 1, element: 'none', knock: 4, heavy: false, grounded: false, atk: '' };
function strikeSpec(op, dmg, element, knock, heavy, grounded, atk) { _sp.op = op; _sp.dmg = dmg; _sp.element = element; _sp.knock = knock; _sp.heavy = !!heavy; _sp.grounded = !!grounded; _sp.atk = atk; return _sp; }
/** Strike with the shape in _sh. 'hit' | 'guarded' | 'dodged' | 'miss' */
function strike(b, spec) { const h = hunt(); const r = h.strike ? h.strike(b, _sh, spec) || 'miss' : 'miss'; if (r === 'guarded' && b._.final) b._.turned = true; return r; }
function cueAt(b, op, inSec, x, y, z) { const h = hunt(); return h.cue ? h.cue(b, op, max(0, inSec), x, y, z) || 0 : 0; }
function uncue(id) { const h = hunt(); if (id && h.cancelCue) h.cancelCue(id); return 0; }
const _areaStones = new Map();
/** Things a charge can run into: [{ x, z, r }]. hunt.js knows better (it adds unspent cairns); alone we still know the boulders. */
function stonesOf(b) {
  const h = hunt(); if (h.stones) { const l = h.stones(); if (l) return l; }
  let l = _areaStones.get(b.area);
  if (!l) { const a = HUNT_AREAS[b.area]; l = a ? a.stones.map((q) => ({ x: q[0], z: q[1], r: 1.7 })) : []; _areaStones.set(b.area, l); }
  return l;
}

// -----------------------------------------------------------------------------
// 7. ATTACKS: a timeline of ops. All times below are seconds since the windup began.
// -----------------------------------------------------------------------------
const LOCK = 0.25;                                             // the yaw is frozen this long before contact
const newRun = () => ({ op: null, idx: 0, k: '', t0: 0, t1: 0, teleAt: 0, st: 0, x: 0, y: 0, z: 0, yaw: 0, dmg: 1, reach: 1, el: 'none', h: 0, h2: 0, teleT: -9, teleYaw: 0, teled: false, locked: false, cue: 0, hit: false, tick: 0, i: 0, sx: 0, sz: 0, sy: 0, tx: 0, tz: 0, leg: -1, d: 0, dir: 1,
  f: { x: 0, y: 0, z: 0, alive: true, removed: false }, subs: Array.from({ length: 14 }, () => ({ on: false, x: 0, z: 0, at: 0, h: 0, cue: 0, leg: -1 })) });
/** Ops that move or hold the whole animal: the active phase waits for them. */
const HOLDS = { charge: 1, leap: 1, burrow: 1, spin: 1, beam: 1, pull: 1, rain: 0, steps: 1, shoot: 1, lob: 1 };
const opEnd = (op) => op.t + (op.op === 'leap' ? op.air : op.op === 'burrow' || op.op === 'pull' || op.op === 'spin' || op.op === 'beam' ? op.dur : op.op === 'charge' ? op.dist / op.speed + 0.1 : op.op === 'steps' ? op.gap * (op.n - 1) + op.delay : op.op === 'shoot' ? op.gap * ((op.waves || op.n) - 1) : op.op === 'lob' ? op.gap * (op.n - 1) : 0);
/** When, after op.t, the blow lands. */
const contactIn = (op) => (op.op === 'leap' ? op.air : op.op === 'burrow' || op.op === 'pull' ? op.dur : op.op === 'steps' ? op.delay : 0);

const gs = (b) => b.gaugeState || EMPTY;
const atkIndex = (b, id) => b._.index[id];
const windOf = (b, a) => max(HUNT_TUNE.minWind, a.wind * (b.rage ? HUNT_TUNE.anger.wind : 1) * (b._.stand ? LAST.hurry : 1) * (b.winded ? HUNT_TUNE.vigor.wind : 1) * (b.waterlogT > 0 ? TOLLS.tide.wind : 1) * (gs(b).wind || 1));

/** Origin of an op on the ground (or in the air for shots) into R.x/y/z; yaw into R.yaw. */
function placeRun(b, R, op) {
  const s = sin(b.yaw), c = cos(b.yaw), at = op.at || 'body'; let x = b.x, z = b.z, y = b.groundY;
  if (at === 'front' || at === 'rear') { const f = (at === 'rear' ? -1 : 1) * (op.fwd || 0); x += s * f; z += c * f; }
  else if (at === 'head') { const h = b._.r.hd; x = h.x; z = h.z; y = h.y; }
  else if (at === 'hero') { x = b._.ax; z = b._.az; }
  else if (at === 'last') { x = b._.lastX; z = b._.lastZ; }
  else if (at !== 'body') { bonePoint(b, at, _p); x = _p.x; y = _p.y; z = _p.z; }
  if (op.fwd && at !== 'front' && at !== 'rear') { x += s * op.fwd; z += c * op.fwd; }
  if (op.side) { x -= c * op.side; z += s * op.side; }           // to the animal's right
  if (op.centered) { const L = op.length * R.reach * 0.5; x -= s * L; z -= c * L; }
  R.x = x; R.z = z; R.y = y; R.yaw = b.yaw + (op.yaw || 0);
}
/** Real position of a named bone or feature. */
function bonePoint(b, name, out) {
  const r = b._.r, M = r.M; SC = b.scale;
  if (name === 'tail') { const T = r.tail, k = min(T.n, r.cut) * 3; out.x = T.p[k]; out.y = T.p[k + 1]; out.z = T.p[k + 2]; return out; }
  if (name === 'back') return mPoint(r.F, 0, 0, M.st.top * (M.st.mode === 'stilts' ? 0 : 0.9), 0, out);
  const c = name.slice(0, 8) === 'feature:' ? M.capAt[name.slice(8)] : null;
  if (c) return mPoint(r.F, c[0] * 16, c[1], c[2], c[3], out);
  out.x = r.hd.x; out.y = r.hd.y; out.z = r.hd.z; return out;
}

/** The last stand (worldboss/drama.js). Cornered while it limps home, or found at its lair, a beast turns round for good. Now and then it
 *  puts all it has into one blow with a long wind-up: hurt it enough meanwhile, or parry it, and it goes down; stand clear and it is wasted.
 *  Until that first blow is over it will not fall (`holdOn`, read by hunt.js takeHp), unless nobody comes near it for `patience` seconds. */
const LAST = {
  thatchback: ['spade_slam', 'snout_swipe'], cairnram: ['rearing_stomp', 'horn_hook'], skulk: ['body_slam', 'jaw_snap'], kilnback: ['stomp_quake', 'beak_snap'],
  hushwing: ['abdomen_stamp', 'leg_rake'], stilter: ['plumb_drop', 'spike_step'], hollowhart: ['rearing_hooves', 'antler_sweep'],
  wind: 3.4, dmg: 1.6, reach: 1.25, focus: 0.015, again: 22, open: 7, patience: 25, pace: 1.12, hurry: 0.88, near: 11, found: 30, heels: 9, by: 'Stagger it, or parry it',
};
/** It sinks down and trembles first (GATHER), and only then rears up over you. */
const GATHER = pose({ down: 0.5, pitch: -0.08, np: -0.34, hp: -0.1, arch: -0.3, puff: 1, jaw: 0.25, fwd: -0.35, tp: 0.25, raise: 0.25 }), REARED = clip({ pitch: 0.62, np: 0.12, hp: 0.1, pawL: 1, pawR: 1, jaw: 0.9, fwd: -0.4, tp: -0.2, raise: 1, puff: 1 }, { pitch: -0.15, down: 0.36, np: -0.32, fwd: 0.45, jaw: 0.3, raise: 0.1 }, { alt: false });
const coreOf = () => { const h = hunt(); return h.core || null; };
function makeStand(b) {
  const B = b._; B.stand = true; B.rearT = 0; B.resume = ''; b.holdOn = true; B.standT = 0; B.limping = false; B.rested = true; B.grudge = 0; B.finalT = 3; B.path = null; b.dest = null; b.aware = true; B.notice = 1; B.forgetT = 0; b.vx = b.vz = 0;
  const n = nearestArea(b); if (n) enterArea(b, n); B.pause = 0.4; setState(b, 'fight'); gesture(b, 'roar', 'stand'); tell(b, 'hunt:stand');
}
function lastBlow(b) {
  const B = b._, i = (LAST[b.id] || []).map((id) => B.index[id]).find((k) => k !== undefined && !B.mods[k].off), core = coreOf(); if (i === undefined || !core) { B.finalT = 5; return false; }
  B.final = true; B.turned = false; begin(b, i); resort.begin(core, { focus: LAST.focus, by: LAST.by }); sound(b, 'roar', b.x, b.z, 0.8); return true;
}
function endLast(b, broken) { const B = b._, core = coreOf(); B.final = false; B.turned = false; b.holdOn = false; B.finalT = LAST.again; if (core) resort.end(core, broken); }

function startAttack(b, i) {
  const B = b._, a = b.data.attacks[i], mod = B.mods[i], wind = B.final ? LAST.wind : windOf(b, a);
  b.atk = a; b.phase = 'wind'; b.phaseT = 0; b.phaseDur = wind; b.atkSerial++;
  B.atkId = a.id; B.atkI = i; B.at = 0; B.recAdd = 0; B.lastAtk = i; B.locked = false; B.runN = 0; B.actEnd = wind + a.act; B.lastX = b.x; B.lastZ = b.z; B.anyHit = false;
  const S = gs(b), dmg = a.dmg * mod.dmg * (B.final ? LAST.dmg : 1) * (b.rage ? HUNT_TUNE.anger.dmg : 1) * (S.dmg || 1), el = a.element === 'none' && S.element ? S.element : a.element;
  B.nContact = 0;
  for (let j = 0; j < a.ops.length; j++) {
    if (mod.drop.indexOf(j) >= 0) continue;
    const op = a.ops[j], R = B.runs[B.runN++];
    R.op = op; R.idx = j; R.k = op.op; R.t0 = wind + op.t; R.t1 = R.t0 + contactIn(op); R.st = 0; R.dmg = dmg * (op.dmg === undefined ? 1 : op.dmg); R.reach = mod.reach * (B.final ? LAST.reach : 1); R.el = op.element || el;
    R.h = R.h2 = 0; R.teled = false; R.teleT = -9; R.locked = false; R.cue = 0; R.hit = false; R.tick = 0; R.i = 0; R.leg = -1; R.d = 0; R.dir = 1; R.seed = seedOf(b.atkSerial, j);
    R.teleAt = op.t <= 0 ? 0 : max(0, R.t0 - 0.7);
    for (const q of R.subs) { q.on = false; q.h = 0; q.cue = 0; q.leg = -1; }
    if (HOLDS[op.op]) B.actEnd = max(B.actEnd, wind + opEnd(op));
    // moments the body has to be in its contact pose
    const c = R.t1; if (!B.nContact || c - B.contacts[B.nContact - 1] > 0.3) B.contacts[B.nContact++] = c;
  }
  if (!B.nContact) B.contacts[B.nContact++] = wind;
  if (a.flip && a.flip.p > rnd()) B.flipNext = a.flip.dur; else B.flipNext = 0;
  setClip(b, B.final && (b.id === 'kilnback' || b.id === 'hushwing') ? REARED : CLIP_FOR[b.id + ':' + a.id] || CLIPS[a.clip] || CLIPS.swipe, a.ops[0] && a.ops[0].op === 'arc' && B.aa > 0 ? 1 : -1);
  _evAtk.atkId = a.id; _evAtk.phase = 'wind'; _evAtk.serial = b.atkSerial; emit('hunt:attack', _evAtk);
  sound(b, 'wind', b.x, b.z, a.heavy ? 1 : 0.7);
}
/** End now. cancelled = the animal was interrupted: unlaunched ops never happen and their warnings vanish. */
function endAttack(b, cancelled) {
  const B = b._; if (!b.atk) return;
  for (let i = 0; i < B.runN; i++) { const R = B.runs[i]; if (R.st < 2 || cancelled) dropRun(b, R); R.st = 2; }
  const was = b.phase, id = b.atk.id; if (B.final) endLast(b, cancelled);
  B.runN = 0; b.atk = null; b.phase = null; b.phaseT = 0; b.phaseDur = 0; B.atkId = ''; B.eyeLock = false; B.beam(false);
  if (b.buried) { b.buried = false; B.r.dirty = true; }
  B.r.spin = wrapAngle(B.r.spin); B.sinkGoal = 0; B.r.blink = 1; B.lureUp = false; B.motion = '';
  if (cancelled) { B.queueN = 0; B.pause = rr(0.3, 0.7); }
  if (was) { _evAtk.atkId = id; _evAtk.phase = 'end'; _evAtk.serial = b.atkSerial; emit('hunt:attack', _evAtk); }
}
function dropRun(b, R) {
  R.h = unfx(R.h); R.h2 = unfx(R.h2); R.cue = uncue(R.cue); R.f.alive = true;
  for (const q of R.subs) if (q.on) { q.h = unfx(q.h); q.cue = uncue(q.cue); q.on = false; }
}

/** The decal of a pending op, redrawn when the aim has turned (the fx decal can follow a point but not a heading). */
function drawWarning(b, R, t) {
  const op = R.op, left = R.t1 - t, k = R.reach; let shape = 'circle', a = 0, w = 0, len = left;
  switch (R.k) {
    case 'arc': shape = 'cone'; a = op.range * k; w = op.arc; break;
    case 'circle': a = op.radius * k; break;
    case 'line': shape = 'line'; a = op.length * k; w = op.width; break;
    case 'ring': if (R.idx > 0 && b.atk.ops[R.idx - 1].op === 'circle' && op.speed > 1) return; shape = 'ring'; a = op.r0; w = op.width; break;
    case 'charge': shape = 'line'; a = op.dist + chestOf(b) + op.width / 2; w = op.width; len = R.t0 - t + op.dist / op.speed * 0.5; break;
    case 'leap': a = op.radius * k; break;
    case 'beam': if (op.sweep > 0.5) { shape = 'cone'; a = op.length * k; w = op.sweep + 2 * atan2(op.width / 2, op.length * 0.6); } else { shape = 'line'; a = op.length * k; w = op.width; } len = R.t0 - t + op.dur * 0.5; break;
    case 'spin': a = op.radius * k; break;
    case 'flash': shape = 'cone'; a = op.range * k; w = op.arc; break;
    case 'pull': a = op.then * k; break;
    default: return;                                            // lob, rain, steps, clouds: each piece draws its own
  }
  const directed = shape === 'cone' || shape === 'line', turned = abs(angleDelta(R.teleYaw, R.yaw));
  if (R.teled && !(directed && turned > 0.02 && ((R.locked && turned > 0.02) || (turned > 0.1 && t - R.teleT > 0.22)))) return;
  if (R.h) unfx(R.h);
  R.f.x = R.x; R.f.z = R.z; R.f.y = heightAt(R.x, R.z);
  R.h = warn(shape, R.x, R.z, R.yaw, a, w, len, R.el, R.f); R.teled = true; R.teleT = t; R.teleYaw = R.yaw;
}
const chestOf = (b) => b._.r.M.len * 0.36 * b.scale;

function stepAttack(b, dt) {
  const B = b._, a = b.atk; if (!a) return;
  b.phaseT += dt; B.at += dt;
  if (B.final) {
    const core = coreOf(), beat = floor(B.at / 0.55); if (b.phase === 'wind' && beat !== B.beat) { B.beat = beat; fx('dust', b.x + rr(-2, 2), b.groundY, b.z + rr(-2, 2), 'none', 1.4); shake(b, 0.05 + 0.03 * beat, b.x, b.z); }
    if (!B.mirror && (B.turned || (core && b.phase === 'wind' && resort.broken(core)))) { endAttack(b, true); toState(b, 'topple', LAST.open, 'stand'); return; }
    if (b.phase === 'rec') endLast(b, false);
  }
  const t = B.at, wind = B.windEnd = b.phase === 'wind' ? b.phaseDur : B.windEnd;
  if (b.phase === 'wind') {
    if (b.phaseT < b.phaseDur - LOCK) {                          // it keeps you in front of it (or behind it, for a kick)
      const yaw = a.face === 'rear' ? wrapAngle(B.aYaw + PI) : B.aYaw, spins = a.clip === 'spin' && !a.ops[0].at;
      if (!spins || b.data.id === 'stilter') turnTo(b, yaw, b.data.speed.turn * (a.face === 'rear' ? 0.55 : 1.25), dt);
    }
    if (b.phaseT >= b.phaseDur) {
      b.phase = 'act'; b.phaseT = 0; b.phaseDur = max(0.05, B.actEnd - wind);
      B.cd[B.atkI] = a.cd; b.vigor = max(0, b.vigor - a.tire * (b.waterlogT > 0 ? TOLLS.tide.vigor : 1));
      const g = b.data.gauge; if (g && g.rise[a.id]) addGauge(b, g.rise[a.id]);
      _evAtk.atkId = a.id; _evAtk.phase = 'act'; _evAtk.serial = b.atkSerial; emit('hunt:attack', _evAtk);
      if (!b.atk) return;
    }
  }
  let holding = false;
  for (let i = 0; i < B.runN && b.atk; i++) { const R = B.runs[i]; if (R.st < 2) { stepRun(b, R, t, dt); if (b.atk && R.st === 1 && HOLDS[R.k]) holding = true; } }
  if (!b.atk) return;
  if (b.phase === 'act' && b.phaseT >= b.phaseDur && !holding) {
    b.phase = 'rec'; b.phaseT = 0; const m = B.mods[B.atkI];
    b.phaseDur = a.rec * (b.winded ? HUNT_TUNE.vigor.rec : 1) + (a.stuck || 0) + m.rec + B.recAdd; if (B.queueN) b.phaseDur = min(b.phaseDur, 0.35 + (a.stuck || 0));
    B.recStart = t;
    if (B.flipNext) { const d = B.flipNext; endAttack(b, false); flip(b, d); return; }
  }
  if (b.phase === 'rec' && b.phaseT >= b.phaseDur) {
    endAttack(b, false);
    if (!B.queueN) { const q = b.rage ? HUNT_TUNE.anger.rest : HUNT_TUNE.calmRest; B.pause = rr(q[0], q[1]); } else B.pause = 0;
  }
}

function hitWith(b, R, type) { _sh.type = type; _sh.x = R.x; _sh.z = R.z; _sh.y = heightAt(R.x, R.z); _sh.yaw = R.yaw; }
function spec(b, R, k = 1) { const a = b.atk; return strikeSpec(R.k, R.dmg * k, R.el, a.knock, a.heavy, R.op.grounded, a.id); }
/** A parried heavy lunge ends there and then. */
function parried(b, R, res) { if (res !== 'guarded' || !b.atk || !b.atk.heavy || (R.k !== 'charge' && R.k !== 'leap' && R.k !== 'arc')) return false; b._.recAdd += 0.4; b._.recoil = 0.3; return true; }

function stepRun(b, R, t, dt) {
  const B = b._, op = R.op, k = R.reach, lockT = R.t1 - (op.lock !== undefined ? op.lock : LOCK);
  // --- aiming and warning
  if (R.st === 0) {
    if (t < R.teleAt) return;
    if (!R.locked) {
      if (R.k === 'leap') { if (op.t > 0 || t >= R.teleAt) aimLeap(b, R); }
      else if (R.k === 'charge' && op.retarget) { R.x = b.x; R.z = b.z; R.yaw = B.aYaw; if (b.phase === 'act' && !B.motion) turnTo(b, R.yaw, 7, dt); }
      else placeRun(b, R, op);
      if (R.k !== 'leap' && t >= lockT && op.at !== 'last') R.locked = true;
    } else if (op.at !== 'hero' && R.k !== 'leap' && op.at !== 'last') { const y = R.yaw; placeRun(b, R, op); R.yaw = y; }
    R.f.x = R.x; R.f.z = R.z; R.f.y = heightAt(R.x, R.z);
    if (op.foot) footAim(b, R, t);
    if (op.step && t > R.t0 - 0.3) slide(b, op.step * dt / 0.3);
    drawWarning(b, R, t);
    if (!R.cue && !R.i && (CUED[R.k] || (R.k === 'ring' && op.speed < 1)) && B.dist < reachOf(op) * 1.5 + 6) { R.i = 1; R.cue = cueAt(b, R.k, R.t1 - t, R.x, R.y + 0.8, R.z); }
    if (t < R.t0) return;
    R.st = 1; R.i = 0; R.locked = R.k !== 'leap'; beginRun(b, R);
    if (!b.atk || R.st === 2) return;
  }
  RUN[R.k] ? RUN[R.k](b, R, t, dt, op, k) : (R.st = 2);
}
/** Ops whose moment of impact is known from the start; the others announce themselves piece by piece. */
const CUED = { arc: 1, circle: 1, line: 1, leap: 1, pull: 1, spin: 1 };
const reachOf = (op) => (op.range || op.length || op.maxDist || op.dist || op.maxR || 0) + (op.radius || 0) + abs(op.fwd || 0);
function aimLeap(b, R) {
  const B = b._, op = R.op, d = hypot(B.ax - b.x, B.az - b.z), k = d > op.maxDist ? op.maxDist / d : 1; let x = b.x + (B.ax - b.x) * k, z = b.z + (B.az - b.z) * k;
  const A = HUNT_AREAS[b.area]; if (A) { const ex = x - A.x, ez = z - A.z, e = hypot(ex, ez), m = max(A.r + 12, 0); if (e > m && e > 0) { x = A.x + ex * m / e; z = A.z + ez * m / e; } }
  if (!dryLand(b, x, z)) { x = lerp(b.x, x, 0.6); z = lerp(b.z, z, 0.6); if (!dryLand(b, x, z)) { x = b.x; z = b.z; } }
  R.x = x; R.z = z; R.y = heightAt(x, z);
}
/** Stabbing attacks lift the nearest leg over the mark and drive it in. */
function footAim(b, R, t) {
  const r = b._.r; if (r.M.st.mode !== 'stilts') return;
  if (R.leg < 0) { let best = 1e9; for (const q of r.legs) { const d = hypot(q.px - R.x, q.pz - R.z) + (q.forced > 0 ? 50 : 0); if (d < best) { best = d; R.leg = q.k; } } R.sx = r.legs[R.leg].px; R.sz = r.legs[R.leg].pz; }
  stab(b, R.leg, R.sx, R.sz, R.x, R.z, clamp01((t - R.teleAt) / max(0.1, R.t1 - R.teleAt - 0.12)), clamp01((R.t1 - t) / 0.11));
}
/** u: 0..1 carry the foot over the mark; drop: 1 = raised, 0 = in the ground. */
function stab(b, leg, sx, sz, x, z, u, drop) {
  const q = b._.r.legs[leg], e = easeOutCubic(min(1, u * 1.6)); q.forced = 0.12; q.fx = lerp(sx, x, e); q.fz = lerp(sz, z, e); q.fy = heightAt(q.fx, q.fz) + 3.0 * b.scale * easeOutCubic(min(1, u * 2.2)) * drop;
}
function impact(b, R, radius, heavy) {
  const el = R.el; fx('landing', R.x, heightAt(R.x, R.z), R.z, 'none', clamp(radius / 2.4, 0.8, 2.2)); if (el !== 'none') fx('elemBurst', R.x, heightAt(R.x, R.z) + 0.5, R.z, el, 1, radius * 0.8);
  shake(b, HUNT_TUNE.shake.slam * (heavy ? 1 : 0.6), R.x, R.z); sound(b, 'slam', R.x, R.z, heavy ? 1 : 0.65);
}

/** Things that happen on the first frame of an op. */
function beginRun(b, R) {
  const B = b._, op = R.op, p = G.player.pos;
  B.lastX = R.x; B.lastZ = R.z;
  if (R.k === 'charge') {
    B.motion = 'charge'; R.d = 0; if (op.retarget) b.yaw = R.yaw;
    const d = hypot(B.ax - b.x, B.az - b.z) - chestOf(b) - op.width / 2, off = abs(sin(angleDelta(R.yaw, B.aYaw))) * (d + 3);
    if (off < op.width && d < op.dist && cos(angleDelta(R.yaw, B.aYaw)) > 0) R.cue = cueAt(b, 'charge', max(0, d) / op.speed, p.x, p.y + 0.8, p.z);
    sound(b, 'charge', b.x, b.z, 1);
  } else if (R.k === 'leap') { B.motion = 'leap'; R.sx = b.x; R.sz = b.z; R.sy = B.alt; R.f.x = R.x; sound(b, 'leap', b.x, b.z, 1); if (!op.blink) fx('dust', b.x, b.groundY, b.z, 'none', 1.8); else fx('elemBurst', b.x, b.groundY + 1.5, b.z, 'lumen', 1, 2.5); }
  else if (R.k === 'burrow') { B.motion = 'burrow'; R.f.x = b.x; R.f.z = b.z; R.h = unfx(R.h); fx('landing', b.x, b.groundY, b.z, 'none', 1.6); sound(b, 'dig', b.x, b.z, 1); B.sinkGoal = 1; }
  else if (R.k === 'spin') { B.motion = 'spin'; R.h = unfx(R.h); R.h = warn('circle', b.x, b.z, 0, op.radius * R.reach, 0, op.dur, R.el, b.proxy); B.spinV = 0; sound(b, 'charge', b.x, b.z, 0.8); }
  else if (R.k === 'beam') { R.sy = b.yaw; R.dir = angleDelta(b.yaw, B.aYaw) >= 0 ? 1 : -1; B.beam(true, R.el, op.width);
    const e = clamp01(0.5 + angleDelta(b.yaw, B.aYaw) * R.dir / max(0.01, op.sweep)), u = op.sweep < 0.3 ? 0 : e < 0.5 ? sqrt(e / 2) : 1 - sqrt((1 - e) / 2);   // when the sweep will cross the hero
    if (B.dist < op.length * R.reach) R.cue = cueAt(b, 'beam', max(op.tick * 0.5, u * op.dur), p.x, p.y + 0.8, p.z);
    sound(b, 'beam', b.x, b.z, 1, op.dur); }
  else if (R.k === 'pull') sound(b, 'beam', b.x, b.z, 0.8, op.dur);
  else if (R.k === 'arc') sound(b, 'swing', b.x, b.z, b.atk.heavy ? 1 : 0.8);
}

const RUN = {
  arc(b, R, t, dt, op, k) {
    hitWith(b, R, 'arc'); _sh.range = op.range * k; _sh.arc = op.arc;
    const res = strike(b, spec(b, R)); R.hit = res !== 'miss';
    if (R.el !== 'none' || op.range > 11) spray(b, R, op.range * k, op.arc);
    else { const a = R.yaw, d = op.range * k * 0.55; fx('dust', R.x + sin(a) * d, heightAt(R.x + sin(a) * d, R.z + cos(a) * d), R.z + cos(a) * d, 'none', 1.5); }
    if (b.atk && b.atk.heavy) shake(b, HUNT_TUNE.shake.slam * 0.5, R.x, R.z);
    parried(b, R, res); R.st = 2;
  },
  circle(b, R, t, dt, op, k) { hitWith(b, R, 'circle'); _sh.radius = op.radius * k; if (R.leg >= 0) { const q = b._.r.legs[R.leg]; q.forced = 0.35 + (b.atk.stuck || 0); q.fx = R.x; q.fz = R.z; q.fy = heightAt(R.x, R.z) - 0.25; } impact(b, R, op.radius * k, b.atk.heavy); strike(b, spec(b, R)); R.st = 2; },
  line(b, R, t, dt, op, k) { hitWith(b, R, 'line'); _sh.length = op.length * k; _sh.width = op.width; const l = op.length * k * 0.8; fx('dust', R.x + sin(R.yaw) * l, heightAt(R.x + sin(R.yaw) * l, R.z + cos(R.yaw) * l), R.z + cos(R.yaw) * l, 'none', 1.4); sound(b, 'swing', R.x, R.z, 1); strike(b, spec(b, R)); R.st = 2; },
  ring(b, R, t, dt, op, k) {
    if (op.speed < 1) { hitWith(b, R, 'ring'); _sh.radius = op.r0 * k; _sh.width = op.width; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + b.yaw; fx('dust', R.x + sin(a) * op.r0, heightAt(R.x + sin(a) * op.r0, R.z + cos(a) * op.r0), R.z + cos(a) * op.r0, 'none', 1.3); } sound(b, 'swing', R.x, R.z, 1); strike(b, spec(b, R)); } else {
      if (op.at === 'last') { R.x = b._.lastX; R.z = b._.lastZ; }
      startWave(b, R.x, R.z, op, spec(b, R)); if (R.idx === 0) shake(b, HUNT_TUNE.shake.slam, R.x, R.z); sound(b, 'slam', R.x, R.z, 0.6);
    }
    R.st = 2;
  },
  charge(b, R, t, dt, op) {
    const B = b._, el = t - R.t0, dur = op.dist / op.speed;
    if (op.steer) R.yaw += clamp(angleDelta(R.yaw, B.aYaw), -op.steer * dt, op.steer * dt);
    b.yaw = dampAngle(b.yaw, R.yaw, 16, dt);
    const v = op.speed * clamp(el / 0.14, 0.25, 1), s = v * dt, ch = chestOf(b), cx = b.x + sin(R.yaw) * ch, cz = b.z + cos(R.yaw) * ch;
    if (op.air) B.altGoal = el < dur * 0.8 ? 0.7 : b.data.hover; else if (dt > 0) {
      for (const q of stonesOf(b)) if (hypot(q.x - cx, q.z - cz) < q.r + op.width * 0.3 && (q.x - b.x) * sin(R.yaw) + (q.z - b.z) * cos(R.yaw) > 0) { crash(b, R, q, cx, cz); return; }
      if (slopeAt(cx + sin(R.yaw) * 1.5, cz + cos(R.yaw) * 1.5) > 0.75 && op.crash) { crash(b, R, null, cx, cz); return; }
      B.dustT -= dt; if (B.dustT <= 0) { B.dustT = 0.09; fx('dust', b.x - sin(R.yaw) * 1.5, b.groundY, b.z - cos(R.yaw) * 1.5, 'none', 1.5); }
    }
    b.vx = sin(R.yaw) * v; b.vz = cos(R.yaw) * v;
    const ok = shift(b, b.x + sin(R.yaw) * s, b.z + cos(R.yaw) * s, true); R.d += s;
    if (!b.atk) return;                                          // a wall counted as a stone
    if (!R.hit) { _sh.type = 'circle'; _sh.x = b.x + sin(R.yaw) * ch; _sh.z = b.z + cos(R.yaw) * ch; _sh.y = b.groundY; _sh.radius = op.width / 2; const res = strike(b, spec(b, R)); if (res !== 'miss') { R.hit = true; if (parried(b, R, res)) R.d = 1e9; } }
    if (R.d >= op.dist || !ok) { R.st = 2; B.motion = ''; B.slide = R.d > 1e8 ? 0 : v * 0.35; B.slideYaw = R.yaw; if (op.air) B.altGoal = b.data.hover; if (R.cue && !R.hit) R.cue = uncue(R.cue); }
  },
  leap(b, R, t, dt, op, k) {
    const B = b._, u = clamp01((t - R.t0) / op.air);
    if (!R.locked) { if (t >= R.t1 - op.lock) R.locked = true; else { const x = b.x, z = b.z; b.x = R.sx; b.z = R.sz; aimLeap(b, R); b.x = x; b.z = z; } R.f.x = R.x; R.f.z = R.z; }
    const e = u, x = lerp(R.sx, R.x, e), z = lerp(R.sz, R.z, e); if (dt > 0) { b.vx = (x - b.x) / dt; b.vz = (z - b.z) / dt; }
    b.x = x; b.z = z; if (hypot(R.x - R.sx, R.z - R.sz) > 1) b.yaw = dampAngle(b.yaw, atan2(R.x - R.sx, R.z - R.sz), 10, dt);
    B.alt = B.altGoal = lerp(R.sy, 0, u) + op.height * 4 * u * (1 - u); B.altV = 0;
    if (op.blink) B.r.blink = u < 0.3 ? 1 - u / 0.3 : u > 0.72 ? (u - 0.72) / 0.28 : 0;
    if (u < 1) return;
    B.r.blink = 1; B.motion = ''; B.alt = B.altGoal = 0; b.vx = b.vz = 0; B.lastX = R.x; B.lastZ = R.z;
    if (b.aloft) land(b);
    impact(b, R, op.radius * k, true); if (op.blink) fx('elemBurst', b.x, b.groundY + 1.5, b.z, 'lumen', 1, 3);
    hitWith(b, R, 'circle'); _sh.radius = op.radius * k; R.st = 2; parried(b, R, strike(b, spec(b, R)));
  },
  burrow(b, R, t, dt, op, k) {
    const B = b._, el = t - R.t0, up = op.dur - 0.12;
    if (el > 0.32 && !b.buried && el < up) { b.buried = true; B.lureUp = !!op.lure && !b.flags.dark; B.r.dirty = true; }
    const locked = el > op.dur - op.lock;
    if (!locked && el > 0.32) {
      const d = hypot(B.ax - b.x, B.az - b.z), s = min(d, op.speed * dt), yaw = atan2(B.ax - b.x, B.az - b.z); if (d > 0.2) { b.yaw = dampAngle(b.yaw, yaw, 5, dt); shift(b, b.x + sin(yaw) * s, b.z + cos(yaw) * s, false); }
      B.dustT -= dt; if (B.dustT <= 0) { B.dustT = 0.16; if (B.mounds) { const L = B.mounds, i = L.i = (L.i + 1) % L.n; L.t[i] = 3.4; L.x[i] = b.x + rr(-0.4, 0.4); L.z[i] = b.z + rr(-0.4, 0.4); L.y[i] = rr(0, 6); } fx(waterDepthAt(b.x, b.z) > 0.03 ? 'splash' : 'dust', b.x, waterDepthAt(b.x, b.z) > 0.03 ? 0 : b.groundY, b.z, 'none', 1.2); shake(b, 0.05, b.x, b.z); sound(b, 'dig', b.x, b.z, 0.35); }
    }
    if (locked && !R.cue && !R.i) { R.i = 1; if (hypot(B.ax - b.x, B.az - b.z) < op.radius * k + 2.5) R.cue = cueAt(b, 'burrow', op.dur - el, b.x, b.groundY + 0.8, b.z); }
    if (el > op.dur - op.lock - 0.45 && !R.h) { R.f.x = b.x; R.f.z = b.z; R.f.y = b.groundY; R.h = warn('circle', b.x, b.z, 0, op.radius * k, 0, op.dur - el, R.el, R.f); }
    R.x = b.x; R.z = b.z; R.f.x = b.x; R.f.z = b.z;
    if (el > up) { if (b.buried) { b.buried = false; B.lureUp = false; B.r.dirty = true; } B.sinkGoal = 0; B.sinkFast = true; }
    if (el < op.dur) return;
    impact(b, R, op.radius * k, true); fx('dust', b.x, b.groundY, b.z, 'none', 2.4); hitWith(b, R, 'circle'); _sh.radius = op.radius * k; strike(b, spec(b, R));
    B.motion = ''; R.st = 2; B.sinkFast = false; if (b.atk && b.atk.stuck) B.sinkGoal = 0.2;   // stuck to the waist for a while
  },
  lob(b, R, t, dt, op) {
    while (R.i < op.n && t >= R.t0 + R.i * op.gap) {
      const i = R.i++, B = b._; bonePoint(b, op.at || 'head', _q); const a = rollIn(R, 0, TAU), d = i ? sqrt(roll(R)) * op.spread : 0, x = B.ax + sin(a) * d, z = B.az + cos(a) * d;
      warn('circle', x, z, 0, op.aoe, 0, op.flight, R.el);
      shot(b, R, _q.x, _q.y + 0.3, _q.z, 0, 0, 0, 0.45, 0, op.aoe, op.visual, 0, x, z, op.flight);
      const p = G.player.pos; if (hypot(p.x - x, p.z - z) < op.aoe + 1) cueAt(b, 'lob', op.flight, x, heightAt(x, z) + 0.5, z);
      sound(b, 'spit', b.x, b.z, 0.7);
    }
    if (R.i >= op.n) R.st = 2;
  },
  shoot(b, R, t, dt, op) {
    const B = b._, vol = op.radial ? op.waves || 1 : op.n;
    while (R.i < vol && t >= R.t0 + R.i * (op.gap || 0)) {
      const i = R.i++, p = G.player.pos; bonePoint(b, op.at === 'body' ? 'back' : op.at || 'head', _q); let y = _q.y;
      if (op.radial) {
        y = b.groundY + 1.0; _q.x = b.x; _q.z = b.z; for (let j = 0; j < op.n; j++) { const a = b.yaw + (j / op.n) * TAU + i * (op.spin || 0); shot(b, R, _q.x + sin(a) * 1.5, y, _q.z + cos(a) * 1.5, sin(a), 0, cos(a), op.radius, op.speed, 0, op.visual, op.life, 0, 0, 0, 0); }
      } else { const a = atan2(B.ax - _q.x, B.az - _q.z) + (i - (op.n - 1) / 2) * op.spread, d = max(1, hypot(B.ax - _q.x, B.az - _q.z)); shot(b, R, _q.x, y, _q.z, sin(a), (B.ay + 0.9 - y) / d, cos(a), op.radius, op.speed, 0, op.visual, op.life, 0, 0, 0, op.homing || 0); }
      if (B.dist < op.speed * op.life) cueAt(b, 'shoot', hypot(p.x - _q.x, p.z - _q.z) / op.speed, p.x, p.y + 0.9, p.z);
      sound(b, 'spit', b.x, b.z, 0.8);
    }
    if (R.i >= vol) R.st = 2;
  },
  rain(b, R, t, dt, op, k) {
    while (R.i < op.n && t >= R.t0 + R.i * op.gap) {
      const i = R.i++, q = R.subs[i % 14], hero = op.at === 'hero', a = hero ? rollIn(R, 0, TAU) : (i + rollIn(R, -0.3, 0.3)) / op.n * TAU, d = hero ? (i ? sqrt(roll(R)) * op.spreadR : 0) : lerp(0.62, 1, roll(R)) * op.spreadR, cx = hero ? b._.ax : R.x, cz = hero ? b._.az : R.z;
      q.on = true; q.x = cx + sin(a) * d; q.z = cz + cos(a) * d; q.at = t + op.delay;
      if (op.clear) { const keep = op.clear + op.radius * k, ex = q.x - b.x, ez = q.z - b.z, e = hypot(ex, ez); if (e < keep) { const w = e > 0.05 ? atan2(ex, ez) : a; q.x = b.x + sin(w) * keep; q.z = b.z + cos(w) * keep; } }   // dry under the beast
      q.h = warn('circle', q.x, q.z, 0, op.radius * k, 0, op.delay, R.el);
      const p = G.player.pos; q.cue = hypot(p.x - q.x, p.z - q.z) < op.radius + 0.8 ? cueAt(b, 'rain', op.delay, q.x, heightAt(q.x, q.z) + 0.5, q.z) : 0;
      if (G.sys.hunt && b.data.id !== 'hollowhart') { bonePoint(b, 'back', _q); debris(b, _q.x, _q.y, _q.z, q.x, q.z, op.delay, R.el); }
    }
    stepSubs(b, R, t, op.radius * k, 'rain');
  },
  steps(b, R, t, dt, op, k) {
    while (R.i < op.n && t >= R.t0 + R.i * op.gap) {
      const i = R.i++, q = R.subs[i], B = b._; q.on = true; q.x = B.ax; q.z = B.az; q.at = t + op.delay; q.leg = -1;
      q.h = warn('circle', q.x, q.z, 0, op.radius * k, 0, op.delay, R.el); const p = G.player.pos; q.cue = cueAt(b, 'steps', op.delay, p.x, p.y + 0.5, p.z);
      if (op.numbered && i && G.sys.fx) { const o = fxReset(), w = R.subs[i - 1]; o.x = w.x; o.y = heightAt(w.x, w.z) + 0.3; o.z = w.z; o.tx = q.x; o.ty = heightAt(q.x, q.z) + 0.3; o.tz = q.z; o.element = 'lumen'; o.dur = op.delay; G.sys.fx.spawn('chain', o); }
      if (op.foot !== false && B.r.M.st.mode === 'stilts') { let best = 1e9; for (const l of B.r.legs) { const d = hypot(l.px - q.x, l.pz - q.z) + (l.forced > 0 ? 40 : 0); if (d < best) { best = d; q.leg = l.k; } } q.sx = B.r.legs[q.leg].px; q.sz = B.r.legs[q.leg].pz; }
    }
    for (const q of R.subs) if (q.on && q.leg >= 0) { const left = q.at - t; stab(b, q.leg, q.sx, q.sz, q.x, q.z, 1 - (left - 0.1) / max(0.1, op.delay - 0.1), clamp01(left / 0.1)); }
    stepSubs(b, R, t, op.radius * k, 'steps');
  },
  beam(b, R, t, dt, op, k) {
    const B = b._, u = clamp01((t - R.t0) / op.dur), off = (easeInOut(u) - 0.5) * op.sweep * R.dir, L = op.length * k;
    b.yaw = R.sy + off * 0.7; const h = B.r.hd, yaw = R.sy + off; R.x = h.x; R.z = h.z; R.yaw = yaw; B.beamYaw = yaw; B.beamLen = L; B.eyeLock = true; B.eyeYaw = yaw; B.eyePitch = -atan2(max(0, h.y - b.groundY - 0.6), L * 0.6);
    R.tick -= dt;
    if (R.tick <= 0) { R.tick += op.tick; hitWith(b, R, 'line'); _sh.length = L; _sh.width = op.width; strike(b, spec(b, R)); const d = L * rr(0.4, 0.9); fx(R.el === 'none' ? 'dust' : 'elemBurst', h.x + sin(yaw) * d, heightAt(h.x + sin(yaw) * d, h.z + cos(yaw) * d) + 0.3, h.z + cos(yaw) * d, R.el, 1, 1.4); }
    if (u >= 1) { R.st = 2; B.beam(false); B.eyeLock = false; }
  },
  spin(b, R, t, dt, op, k) {
    const B = b._, el = t - R.t0, end = el >= op.dur, v = op.speed * clamp(el / 0.6, 0.2, 1); B.spinV = end ? 0 : 11 * clamp01(el / 0.4) * clamp01((op.dur - el) / 0.35 + 0.2); B.r.spin += B.spinV * dt;
    const dir = B.driftYaw = el < 0.05 ? B.aYaw : B.driftYaw + clamp(angleDelta(B.driftYaw, B.aYaw), -1.5 * dt, 1.5 * dt);
    for (const q of stonesOf(b)) if (dt > 0 && hypot(q.x - b.x, q.z - b.z) < q.r + b.data.radius * b.scale * 0.8 + 0.4 && op.crash) { crash(b, R, q, q.x, q.z); return; }
    b.vx = sin(dir) * v * 0.3; b.vz = cos(dir) * v * 0.3; if (B.dist > 1.5) shift(b, b.x + sin(dir) * v * dt, b.z + cos(dir) * v * dt, true); if (!b.atk) return;
    R.x = b.x; R.z = b.z; R.tick -= dt; B.dustT -= dt; if (B.dustT <= 0) { B.dustT = 0.12; const a = rr(0, TAU); fx('dust', b.x + sin(a) * 3, b.groundY, b.z + cos(a) * 3, 'none', 1.4); }
    if (R.tick <= 0) { R.tick += op.tick; hitWith(b, R, 'circle'); _sh.radius = op.radius * k; strike(b, spec(b, R)); sound(b, 'swing', b.x, b.z, 0.7); if (b.atk && el + op.tick < op.dur && B.d < op.radius * k + op.speed * op.tick + 0.5) R.cue = cueAt(b, 'spin', op.tick, b.x, b.groundY + 1, b.z); if (!b.atk) return; }
    if (end) { R.st = 2; B.motion = ''; B.spinV = 0; b.yaw = wrapAngle(b.yaw + B.r.spin); B.r.spin = 0; B.r.trail = b.yaw; }
  },
  cloud(b, R, t, dt, op) { patches(b, R, op, 'cloud'); },
  pools(b, R, t, dt, op) { patches(b, R, op, 'pool'); },
  flash(b, R, t, dt, op, k) {
    const p = G.player, dx = R.x - p.pos.x, dz = R.z - p.pos.z; bonePoint(b, op.at, _q); fx('elemBurst', _q.x, _q.y, _q.z, 'lumen', 1.6, 3); emit('screen:flash', FLASH); sound(b, 'chime', b.x, b.z, 1);
    if (inArc(R.x, R.z, R.yaw, op.range * k, op.arc, p.pos.x, p.pos.z, 0.4) && abs(angleDelta(p.yaw, atan2(dx, dz))) <= 1.0 && !(p.iframeT > 0) && hunt().stun) hunt().stun(op.stun);
    R.st = 2;
  },
  pull(b, R, t, dt, op, k) {
    const p = G.player.pos, d = hypot(p.x - R.x, p.z - R.z), left = R.t1 - t, rad = op.radius * k;
    if (d < rad && left > 0 && hunt().pull) hunt().pull(R.x, R.z, op.strength * (0.6 + 0.4 * (1 - d / rad)) * clamp01((t - R.t0) / 0.4));
    R.tick -= dt; if (R.tick <= 0) { R.tick += 0.3; const o = fxReset(); if (G.sys.fx && G.sys.fx.spawn) { o.x = R.x; o.z = R.z; o.radius = 2; o.dur = 0.3; o.element = 'lumen'; G.sys.fx.spawn('ring', o); } for (let i = 0; i < 3; i++) { const a = rr(0, TAU); fx('hitSpark', R.x + sin(a) * rad * 0.6 * clamp01(left), R.y + 1, R.z + cos(a) * rad * 0.6 * clamp01(left), 'lumen', 0.7); } }
    if (left > 0) return;
    impact(b, R, op.then * k, true); hitWith(b, R, 'circle'); _sh.radius = op.then * k; strike(b, spec(b, R)); R.st = 2;
  },
};
const FLASH = { color: '#e9fffb', alpha: 0.55, dur: 0.5 };
function stepSubs(b, R, t, radius, k) {
  let open = R.i < R.op.n;
  for (const q of R.subs) {
    if (!q.on) continue; if (t < q.at) { open = true; continue; }
    q.on = false; q.h = 0; _sh.type = 'circle'; _sh.x = q.x; _sh.z = q.z; _sh.y = heightAt(q.x, q.z); _sh.radius = radius;
    const y = _sh.y; if (R.el === 'volt') fx('lightning', q.x, y, q.z, 'volt'); else fx('elemBurst', q.x, y + 0.4, q.z, R.el === 'none' ? 'none' : R.el, 1, radius * 0.85); fx('landing', q.x, y, q.z, 'none', radius * 0.4);
    if (q.leg >= 0) { const l = b._.r.legs[q.leg]; l.forced = 0.3; l.fx = q.x; l.fz = q.z; l.fy = y - 0.2; }
    sound(b, 'slam', q.x, q.z, 0.4); shake(b, 0.12, q.x, q.z); strike(b, strikeSpec(k, R.dmg, R.el, b.atk.knock, b.atk.heavy, R.op.grounded, b.atk.id)); if (!b.atk) return;
  }
  if (!open) R.st = 2;
}
const _shot = { owner: 'enemy', x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0, speed: 0, radius: 0.4, life: 2, aoe: 0, homing: 0, element: 'none', visual: 'pebble', dmg: 1, knock: 3, heavy: false, lob: null }, _lob = { tx: 0, tz: 0, flight: 1 };
function shot(b, R, x, y, z, dx, dy, dz, radius, speed, aoe, visual, life, tx, tz, flight, homing) {
  const h = hunt(); if (!h.shot) return; const o = _shot;
  o.x = x; o.y = y; o.z = z; o.dx = dx; o.dy = dy; o.dz = dz; o.speed = speed; o.radius = radius; o.aoe = aoe; o.visual = visual; o.life = life || 0; o.homing = homing || 0; o.element = R.el; o.dmg = R.dmg; o.knock = b.atk.knock; o.heavy = b.atk.heavy;
  if (flight > 0) { _lob.tx = tx; _lob.tz = tz; _lob.flight = flight; o.lob = _lob; } else o.lob = null;
  h.shot(b, o);
}
const _field = { kind: '', x: 0, z: 0, radius: 0, dur: 0, tick: 0, dmg: 0, element: 'none', stamina: 0, slow: 0, toll: null };
function patches(b, R, op, kind) {
  const h = hunt();
  for (let i = 0; i < op.n && h.field; i++) {
    const a = (i + rollIn(R, -0.3, 0.3)) / op.n * TAU, d = i || op.at !== 'hero' ? rollIn(R, 0.35, 1) * op.spread : 0, f = _field;
    f.kind = kind; f.x = R.x + sin(a) * d; f.z = R.z + cos(a) * d; f.radius = op.radius; f.dur = op.dur; f.tick = op.tick || 0.5; f.dmg = kind === 'pool' ? R.dmg : 0; f.element = R.el; f.stamina = op.stamina || 0; f.slow = op.slow || 0; f.toll = op.toll || null; h.field(f);
  }
  R.st = 2;
}
/** Something visibly thrown up out of the body before it comes down as rain. */
function debris(b, x, y, z, tx, tz, delay, el) { if ((b._.debrisN++ & 1) === 0) fx(el === 'none' ? 'dust' : 'hitSpark', x + rr(-1, 1), y + 0.4, z + rr(-1, 1), el, 1.1); }
/** Breath and gales: a fan of puffs down the cone. */
function spray(b, R, range, arc) {
  for (let i = 0; i < 9; i++) { const a = R.yaw + (((i * 0.37) % 1) - 0.5) * arc * 0.85, d = range * (0.25 + 0.72 * ((i + 0.5) / 9)), x = R.x + sin(a) * d, z = R.z + cos(a) * d; fx(R.el === 'none' ? 'dust' : 'elemBurst', x, heightAt(x, z) + 0.5, z, R.el, R.el === 'none' ? 2 : 1, 1.6); }
}
function crash(b, R, stone, x, z) {
  if (b._.mirror) return;                                         // the leading page says whether it ran into something
  const kind0 = R.op.crash || 'none', B = b._, stick = kind0 === 'stick' && !b.flags.hornless, kind = kind0 === 'stick' && !stick ? 'topple' : kind0, dur = HUNT_TUNE.crashDur;
  R.cue = uncue(R.cue); _evCrash.x = x; _evCrash.z = z; _evCrash.kind = kind; emit('hunt:crash', _evCrash);
  fx('landing', x, b.groundY, z, 'none', 2.2); fx('dust', x, b.groundY + 1, z, 'none', 2.6); shake(b, HUNT_TUNE.shake.crash, x, z); sound(b, 'slam', x, z, 1.2);
  if (hunt().crash) hunt().crash(b, stone, x, z);
  if (kind === 'none') { if (b.atk) { R.st = 2; B.motion = ''; B.recAdd += 0.3; } return; }
  endAttack(b, true); b.vx = b.vz = 0;
  if (b.state !== 'fight') return;                              // whatever fell on it already put it on the ground
  if (kind === 'stick') { setState(b, 'bound', dur); B.stuck = true; } else if (kind === 'flip') flip(b, dur); else toState(b, 'topple', dur, 'crash');
}
function flip(b, dur) { b.flags.flipped = true; b._.r.dirty = true; b._.r.spin = 0; toState(b, 'topple', dur, 'flip'); }

// --- pose for the current moment of an attack
function setClip(b, c, dir) { const B = b._; B.clip = c; B.clipDir = dir; B.fromAct.set(B.r.ch); }
/** Windup with overshoot, hold, snap in at most 0.12 s, slow settle. Several contacts swing alternately from side to side. */
function attackPose(b, out) {
  const B = b._, c = B.clip, t = B.at, n = B.nContact; let i = 0; while (i < n && t >= B.contacts[i]) i++;
  const flipSide = (j) => (c.alt && (j & 1) ? -1 : 1) * B.clipDir, snap = 0.11;
  if (i < n) {
    const t0 = i ? B.contacts[i - 1] + 0.1 : 0, t1 = B.contacts[i], side = flipSide(i), q = t1 - snap;
    if (t >= q) { const u = (t - q) / snap, e = u * u * (3 - 2 * u); for (let k = 0; k < NCH; k++) { const m = side < 0 ? MIRROR[k] : 1; out[k] = lerp(c.w[k] * m, c.a[k] * m, e); } } else {
      const rise = max(0.12, min(0.55, (q - t0) * 0.6)), u = clamp01((t - t0) / rise), e = easeOutBack(u), creep = 1 + 0.06 * clamp01((t - t0 - rise) / 0.6), p = flipSide(i - 1);
      for (let k = 0; k < NCH; k++) { const from = i ? c.a[k] * (p < 0 ? MIRROR[k] : 1) : B.fromAct[k]; out[k] = lerp(from, c.w[k] * (side < 0 ? MIRROR[k] : 1) * creep, e); }
    }
  } else {
    const side = flipSide(n - 1), tl = B.contacts[n - 1], hold = c.keep ? max(0.12, B.actEnd - tl) : 0.14, left = max(0.3, (b.phase === 'rec' ? b.phaseDur : b.atk.rec) * 0.75), u = clamp01((t - tl - hold - (b.atk.stuck || 0) * 0.8) / left), e = 1 - easeInOut(u);
    for (let k = 0; k < NCH; k++) out[k] = c.a[k] * (side < 0 ? MIRROR[k] : 1) * e;
  }
  if (B.final && b.phase === 'wind') {
    const g = easeInOut(clamp01(t / 0.5)), up = easeInOut(clamp01((t / b.phaseDur - 0.5) / 0.18)); for (let q = 0; q < NCH; q++) out[q] = lerp(lerp(B.fromAct[q], GATHER[q], g), out[q], up);
    const k = clamp01(t / (b.phaseDur - 0.3)) * clamp01((b.phaseDur - t) / 0.15); out[CH.shake] += (0.1 + 0.35 * k * k) * k; out[CH.puff] = max(out[CH.puff], k); out[CH.jaw] = max(out[CH.jaw], 0.75 * k); }
}

// -----------------------------------------------------------------------------
// 8. MOVING ABOUT
// -----------------------------------------------------------------------------
const AN = HUNT_TUNE.anger, VG = HUNT_TUNE.vigor;
const speedOf = (b) => b.speedMul * b.slowMul * (b.rage ? AN.speed : 1) * (b._.stand ? LAST.pace : 1) * (b.winded ? VG.speed : 1) * (b.waterlogT > 0 ? TOLLS.tide.speed : 1) * (b.flags.heavyStep ? 0.85 : 1) * (gs(b).speed || 1);
/** Turn toward a heading at a limited rate; returns how far off it still is. */
function turnTo(b, yaw, rate, dt) {
  const B = b._, d = angleDelta(b.yaw, yaw), v = rate * (b.winded ? VG.turn : 1) * (b.waterlogT > 0 ? 0.85 : 1) * (b.flags.deaf ? 0.9 : 1) * b.slowMul;
  B.turnV = damp(B.turnV, clamp(d * 4, -v, v), 9, dt);
  const s = B.turnV * dt; b.yaw = wrapAngle(b.yaw + (abs(s) > abs(d) ? d : s));
  return abs(d);
}
const villageR = VILLAGE.radius + 3;
/** Ground a beast may stand on: inside the world, not in deep water, not in the village. */
function dryLand(b, x, z) { return inWorld(x, z, 8) && waterDepthAt(x, z) <= 0.8 && hypot(x - VILLAGE.x, z - VILLAGE.z) > villageR; }
/** While it fights it will not be drawn further from its ground than this. */
function leashed(b, x, z) {
  if (b.state !== 'fight' && b.state !== 'alert') return true;
  const a = HUNT_AREAS[b.area]; if (!a) return true;
  const d = hypot(x - a.x, z - a.z); return d <= a.r + 14 || d <= hypot(b.x - a.x, b.z - a.z);
}
const _rc = { x: 0, z: 0, hit: false }, _pp = { x: 0, z: 0 };
/** Try to stand at (x, z). rush = a lunge: running into a player's wall counts as running into a boulder. False = could not move. */
function shift(b, x, z, rush) {
  const B = b._, ox = b.x, oz = b.z, R = b.data.radius * b.scale;
  if (!dryLand(b, x, z) || !leashed(b, x, z)) {
    if (rush) return false;
    if (dryLand(b, x, oz) && leashed(b, x, oz)) z = oz; else if (dryLand(b, ox, z) && leashed(b, ox, z)) x = ox; else return false;
  }
  if (B.ghostT <= 0 && b._.alt < 1.5) {                          // trees and houses; a beast that has been stuck for a while just shoulders through
    const w = G.sys.world; if (w && w.resolveCircle) { const o = w.resolveCircle(x, z, R * 0.55, _rc); if (o && o.hit && dryLand(b, o.x, o.z)) { const m = hypot(o.x - ox, o.z - oz), l = hypot(x - ox, z - oz) + 0.6; if (m > l) { x = ox + (o.x - ox) * l / m; z = oz + (o.z - oz) * l / m; } else { x = o.x; z = o.z; } } }
    if (!rush) for (const s of stonesOf(b)) { const dx = x - s.x, dz = z - s.z, d = hypot(dx, dz), q = s.r + R * 0.75; if (d < q && d > 0.01) { x = s.x + dx / d * q; z = s.z + dz / d * q; } }
  }
  b.x = x; b.z = z;
  const sy = G.sys.systems;
  if (sy && sy.foePush && !b.buried) {
    b.proxy.x = x; b.proxy.y = b.y; b.proxy.z = z; _pp.x = x; _pp.z = z;
    sy.foePush(b.proxy, _pp);
    const m = hypot(_pp.x - x, _pp.z - z);
    if (m > 0.001) {
      b.x = _pp.x; b.z = _pp.z;
      if (rush && B.motion === 'charge' && b.atk) { B.wallT += 1; if (B.wallT > 2) { B.wallT = 0; const R0 = B.runs.find((q) => q.op && q.k === 'charge' && q.st === 1); if (R0) crash(b, R0, null, b.x + sin(b.yaw) * chestOf(b), b.z + cos(b.yaw) * chestOf(b)); } }
    } else B.wallT = 0;
  }
  return true;
}
function slide(b, dist) { shift(b, b.x + sin(b.yaw) * dist, b.z + cos(b.yaw) * dist, false); }
/** Walk toward a point. Animals turn first and go second. Returns the remaining distance. */
function walkTo(b, x, z, speed, dt) {
  const B = b._, dx = x - b.x, dz = z - b.z, d = hypot(dx, dz); if (d < 0.05) { B.spd = damp(B.spd, 0, 6, dt); return d; }
  const off = turnTo(b, atan2(dx, dz), b.data.speed.turn, dt), want = speed * speedOf(b) * clamp01(1.25 - off / 1.1) * (d < 2 ? 0.45 + d * 0.27 : 1);
  B.spd = damp(B.spd, want, want > B.spd ? 2.6 : 5, dt); B.moving = true;
  const px = b.x, pz = b.z, k = min(B.spd * dt, d); shift(b, b.x + sin(b.yaw) * k, b.z + cos(b.yaw) * k, false);
  const made = hypot(b.x - px, b.z - pz); if (B.spd > 0.6 && made < k * 0.3) { B.stuckT += dt; if (B.stuckT > 1.4) { B.stuckT = 0; B.ghostT = 2.5; } } else B.stuckT = max(0, B.stuckT - dt);
  return d;
}

// --- routes
/** Joined polyline from one ground to another, through others when there is no direct trail. */
const _paths = new Map();
function pathBetween(a, z) {
  const key = a + '>' + z; if (_paths.has(key)) return _paths.get(key);
  let out = routeBetween(a, z);
  if (!out) {
    const from = { [a]: null }, q = [a];
    while (q.length && !(z in from)) { const n = q.shift(); for (const k in HUNT_ROUTES) { const [u, v] = k.split('>'), m = u === n ? v : v === n ? u : null; if (m && !(m in from)) { from[m] = n; q.push(m); } } }
    if (z in from) { const ids = []; for (let n = z; n; n = from[n]) ids.unshift(n); out = []; for (let i = 1; i < ids.length; i++) for (const p of routeBetween(ids[i - 1], ids[i])) if (!out.length || p[0] !== out[out.length - 1][0] || p[1] !== out[out.length - 1][1]) out.push(p); }
  }
  _paths.set(key, out || null); return out;
}
function setPath(b, dest) {
  const B = b._, p = pathBetween(b.area, dest); b.dest = dest; B.path = p; B.pathI = 0; B.along = 0;
  if (!p) return false;
  // join where it is nearest, never behind
  let best = 1e9; for (let i = 0; i < p.length - 1; i++) { const u = onSeg(p[i], p[i + 1], b.x, b.z); if (_pj.d < best - 0.5) { best = _pj.d; B.pathI = i; B.along = u; } }
  return true;
}
const _pj = { x: 0, z: 0, d: 0, u: 0, len: 0 };
function onSeg(a, c, x, z) { const dx = c[0] - a[0], dz = c[1] - a[1], l2 = dx * dx + dz * dz || 1, u = clamp01(((x - a[0]) * dx + (z - a[1]) * dz) / l2); _pj.x = a[0] + dx * u; _pj.z = a[1] + dz * u; _pj.d = hypot(x - _pj.x, z - _pj.z); _pj.len = sqrt(l2); _pj.u = u; return u; }
/** Pure pursuit, 4 m ahead on the line. True once it has arrived. */
function followPath(b, speed, dt) {
  const B = b._, p = B.path; if (!p) return true;
  const n = p.length, end = p[n - 1]; let i = B.pathI;
  onSeg(p[i], p[i + 1] || p[i], b.x, b.z); while (i < n - 2 && _pj.u > 0.985) { i++; onSeg(p[i], p[i + 1], b.x, b.z); }
  B.pathI = i; const off = _pj.d; let ahead = off > 5 ? 1.5 : 4, tx = _pj.x, tz = _pj.z;
  for (let k = i; ahead > 0 && k < n - 1; k++) { const l = hypot(p[k + 1][0] - tx, p[k + 1][1] - tz); if (l <= ahead) { ahead -= l; tx = p[k + 1][0]; tz = p[k + 1][1]; } else { tx += (p[k + 1][0] - tx) * ahead / l; tz += (p[k + 1][1] - tz) * ahead / l; ahead = 0; } }
  walkTo(b, tx, tz, speed, dt);
  return hypot(b.x - end[0], b.z - end[1]) < 5;
}

// -----------------------------------------------------------------------------
// 9. BRAIN
// -----------------------------------------------------------------------------
const OPEN = { trip: 1, topple: 1, bound: 1, held: 1, sleep: 1 };
function setState(b, st, dur = 0) {
  const prev = b.state; b.state = st; b.stateT = 0; b.stateDur = dur; b.open = !!OPEN[st]; b._.r.dirty = true; b._.idleT = 0; b.healRate = 0;
  if (prev !== st) { _evState.state = st; _evState.prev = prev; emit('hunt:state', _evState); }
}
/** Knocked into a reaction: whatever it was doing ends. */
function toState(b, st, dur, why) {
  const B = b._; if (b.state === 'travel' && B.why === 'move') B.resume = b.dest; if (b.atk) endAttack(b, true); B.gest = ''; B.motion = ''; b.vx = b.vz = 0; B.spd = 0; B.stuck = false; B.why2 = why || '';
  if (st !== 'topple') b.flags.flipped = false;
  if (b.aloft || B.alt > 1.2) { B.falling = true; b.aloft = false; B.airT = 0; }
  B.altGoal = 0; B.queueN = 0; setState(b, st, dur);
  if (st === 'topple') { sound(b, 'yelp', b.x, b.z, 1); if (!B.falling) thump(b); } else if (st === 'trip') { sound(b, 'yelp', b.x, b.z, 0.8); thump(b); } else if (st === 'bound') sound(b, 'yelp', b.x, b.z, 0.7);
}
function thump(b) { fx('landing', b.x, b.groundY, b.z, 'none', 2.2); fx('dust', b.x, b.groundY, b.z, 'none', 2.4); shake(b, HUNT_TUNE.shake.topple, b.x, b.z); sound(b, 'slam', b.x, b.z, 1); }
function land(b) { const B = b._; b.aloft = false; B.airT = 0; B.altGoal = 0; }
function gesture(b, name, why) {
  const B = b._, L = b.data.voice.len; B.gest = name; B.gT = 0; B.gWhy = why || ''; B.gFired = false;
  if (name === 'roar') { B.gAt = why === 'warn' ? 0.55 : 0.7; B.gEnd = B.gAt + L * 0.85 + 0.35; } else { B.gAt = b.data.gauge.liftWind || 1.4; B.gEnd = B.gAt + 0.7; }
}
function stepGesture(b, dt) {
  const B = b._; if (!B.gest) return false; B.gT += dt;
  if (B.gT < B.gAt) turnTo(b, B.aYaw, b.data.speed.turn, dt);
  if (!B.gFired && B.gT >= B.gAt) {
    B.gFired = true;
    if (B.gest === 'roar') { const h = B.r.hd; _evRoar.x = h.x; _evRoar.y = h.y; _evRoar.z = h.z; _evRoar.r = HUNT_TUNE.roarR; _evRoar.why = B.gWhy; emit('hunt:roar', _evRoar); sound(b, 'roar', b.x, b.z, 1); shake(b, HUNT_TUNE.shake.roar, b.x, b.z); const f = G.sys.fx; if (f && f.spawn) { const o = fxReset(); o.x = b.x; o.y = b.groundY + 0.3; o.z = b.z; o.radius = HUNT_TUNE.roarR; o.dur = 0.55; o.element = 'none'; f.spawn('ring', o); } if (b.id !== 'hushwing') for (let i = 0; i < 6; i++) { const a = b.yaw + i / 6 * TAU; fx('dust', b.x + sin(a) * 3, b.groundY, b.z + cos(a) * 3, 'none', 1.3); } } else { b.aloft = true; B.airT = 0; B.altGoal = b.data.hover; fx('dust', b.x, b.groundY, b.z, 'none', 2.6); fx('landing', b.x, b.groundY, b.z, 'none', 1.8); sound(b, 'leap', b.x, b.z, 1); }
  }
  if (B.gT >= B.gEnd) { B.gest = ''; B.pause = max(B.pause, 0.25); return false; }
  return true;
}

const pickN = (n) => floor(rnd() * n) % n;
const _tg = { x: 0, y: 0, z: 0, vx: 0, vz: 0, kind: 'hero' };
function sense(b, dt) {
  const B = b._, h = hunt(), P = G.player, t = h.target ? h.target(_tg) || _tg : _tg;
  if (!h.target) { t.x = P.pos.x; t.y = P.pos.y; t.z = P.pos.z; t.vx = P.vel ? P.vel.x : 0; t.vz = P.vel ? P.vel.z : 0; t.kind = 'hero'; }
  if (!(t.x === t.x && t.z === t.z)) return;
  b.targetKind = t.kind || 'hero'; B.tvx = t.vx || 0; B.tvz = t.vz || 0; B.d = hypot(t.x - b.x, t.z - b.z); B.dist = max(0, B.d - b.data.radius * b.scale);
  let ax = t.x, az = t.z;
  // in smoke, more than 3 m off and not striking: it goes for the spot where it last saw something
  const hid = b.state === 'fight' && b.targetKind === 'hero' && B.seenT <= 0 && B.dist > 3 && !!h.smokeAt && !!h.smokeAt(t.x, t.z);
  if (hid) {
    if (!B.hid) { B.hx = B.ax; B.hz = B.az; }
    B.hx += sin(B.t * 0.8) * 0.6 * dt; B.hz += cos(B.t * 0.6) * 0.6 * dt; ax = B.dzx = B.hx; az = B.dzz = B.hz;
    B.tvx = B.tvz = 0; B.d = hypot(ax - b.x, az - b.z); B.dist = max(0, B.d - b.data.radius * b.scale);
  } else if (b.dazzleT > 0) { B.dzx = damp(B.dzx, t.x + sin(B.t * 0.9) * 4.5, 0.9, dt); B.dzz = damp(B.dzz, t.z + cos(B.t * 0.7) * 4.5, 0.9, dt); ax = B.dzx; az = B.dzz; } else { B.dzx = ax; B.dzz = az; }
  B.hid = hid;
  if (b.flags.halfBlind) { const s = sin(B.errA), c = cos(B.errA), dx = ax - b.x, dz = az - b.z; ax = b.x + dx * c + dz * s; az = b.z + dz * c - dx * s; }
  B.ax = ax; B.ay = t.y; B.az = az; if (hypot(ax - b.x, az - b.z) > 0.05) B.aYaw = atan2(ax - b.x, az - b.z); B.aa = angleDelta(b.yaw, B.aYaw);
}
/** 0..1 how strongly it perceives the hero this moment. */
function perceive(b) {
  const B = b._, S = b.data.senses, h = hunt(), P = G.player, hush = clamp01(h.hushOf ? h.hushOf() || 0 : 0), smoke = h.smokeAt && (h.smokeAt(P.pos.x, P.pos.z) || h.smokeAt(b.x, b.z)) ? HUNT_TOOLS.smokewick.use.sight : 1;
  const dx = P.pos.x - b.x, dz = P.pos.z - b.z, dist = max(0, hypot(dx, dz) - b.data.radius * b.scale), to = atan2(dx, dz); if (abs(P.pos.y - b.y) > 24) return 0;
  const sight = S.sight * (1 - hush) * smoke * (b.flags.halfBlind ? 0.6 : 1) * (B.wary ? 1.3 : 1), loud = P.sprinting || (G.combat && G.combat.attacking) || (G.sys.combat && G.sys.combat.busy && G.sys.combat.busy()) ? 2 : 1, hear = S.hear * (1 - hush) * (b.flags.deaf ? 0.4 : 1) * loud;
  let k = 0; if (dist < sight && abs(angleDelta(b.yaw + B.r.lookY, to)) < S.cone * (B.wary ? 1.4 : 1) * 0.5) k = 0.5 + 1.6 * (1 - dist / sight);
  if (dist < hear && (P.speed > 1 || loud > 1 || dist < 1.5)) k = max(k, 0.9);
  return k;
}
function engage(b, why) {
  const B = b._; if (b.state === 'quelled' || b.state === 'leave') return;
  b.aware = true; B.notice = 1; B.forgetT = 0; B.wary = false; B.habit = ''; b.dest = null; B.pause = 0.2; B.lureT = 0; if (b.aloft && b.data.gauge) B.airT = 0;
  const a = nearestArea(b); if (a) enterArea(b, a);
  setState(b, 'fight'); if (why) gesture(b, 'roar', why);
}
function nearestArea(b) { let best = null, bd = 1e9; const L = b._.homes; for (const id of L) { const a = HUNT_AREAS[id], d = hypot(a.x - b.x, a.z - b.z) - a.r; if (d < bd) { bd = d; best = id; } } return best; }
function calm(b) { const B = b._; b.aware = false; B.notice = 0; B.wary = false; B.pause = 0; if (b.atk) endAttack(b, true); B.gest = ''; if (b.aloft) land(b); if (b.rage) endRage(b, false); b.anger = 0; }
function roam(b, stay) { const B = b._; B.stay = stay || rr(90, 150); B.habit = ''; B.habitT = rr(1, 4); B.goal = false; b.dest = null; setState(b, 'idle'); }
function enterArea(b, id) {
  if (b.area === id && b._.entered) return; b.area = id; b._.entered = true;
  const w = b.data.weather && b.data.weather[id];
  if (w && w !== b.weather) { b.weather = w; paintWeather(b); if (b._.born) emit('hunt:weather', w); }
}
function paintWeather(b) {
  const M = b._.r.mats, w = b.weather; if (!w) return; const c = elColor(w.element);
  for (const k of ['star', 'halo', 'glowband']) if (M[k]) { if (M[k].emissive) M[k].emissive.set(c); else if (M[k].color) M[k].color.set(c); }
}
function go(b, dest, why) {
  const B = b._; if (!dest || !setPath(b, dest)) return false;
  B.why = why; B.habit = ''; B.rearT = 0; B.guardT = 2.5; if (b.atk) endAttack(b, true);
  if (b.data.hover && !B.limping && why !== 'limp') { b.aloft = true; B.altGoal = b.data.hover; }
  setState(b, 'travel'); return true;
}
/** Leave the fight for the next ground on the list (or a given one). */
function moveOn(b, dest) {
  const B = b._, L = b.data.areas; let to = dest;
  if (!to || to === b.area) to = L[(L.indexOf(b.area) + 1) % L.length];
  if (to === b.area) return false;
  B.rears = 0; B.notice = 0; B.gest = '';                        // `aware` stays: it is changing ground, not forgetting you
  if (!go(b, to, 'move')) return false;
  _evMove.beastId = b.id; _evMove.area = to; emit('hunt:move', _evMove); return true;
}
function startLimp(b) {
  const B = b._; if (!B.limping) B.heelT = 0; B.limping = true; B.rearT = 0; B.resume = ''; b.holdOn = true; b.aware = true; if (b.rage) endRage(b, false); if (b.aloft) land(b);
  if (b.atk) endAttack(b, true); B.gest = ''; if (!B.told) { B.told = true; tell(b, 'hunt:limp'); sound(b, 'yelp', b.x, b.z, 0.8); }
  const L = b.data.lair, a = HUNT_AREAS[L]; if (b.area === L) { B.path = [[b.x, b.z], [a.x, a.z]]; B.pathI = 0; b.dest = L; } else setPath(b, L);
  setState(b, 'limp');
}
function startRage(b) {
  const B = b._; B.rageN++; b.anger = 0; b.rage = true; b.rageT = AN.dur * B.rageDurMul * (b.flags.maneless ? 0.8 : 1); b.winded = false; b.windedT = 0; b.vigor = VG.max;
  _evRage.beastId = b.id; _evRage.on = true; emit('hunt:enrage', _evRage); gesture(b, 'roar', 'rage');
}
function endRage(b, tired) { b.rage = false; b.rageT = 0; _evRage.beastId = b.id; _evRage.on = false; emit('hunt:enrage', _evRage); if (tired && VG.afterRage) wind(b); }
function wind(b) { b.winded = true; b.windedT = VG.windedDur; tell(b, 'hunt:winded'); }

const NOT_LOW = { quelled: 1, leave: 1, gone: 1 };
function timers(b, dt) {
  const B = b._, fighting = b.state === 'fight' || b.open || b.state === 'flinch';
  for (let i = 0; i < B.cd.length; i++) if (B.cd[i] > 0) B.cd[i] -= dt;
  if (b.dazzleT > 0) b.dazzleT = max(0, b.dazzleT - dt); if (b.waterlogT > 0) b.waterlogT = max(0, b.waterlogT - dt);
  B.hurtT += dt; if (B.seenT > 0) B.seenT -= dt; if (B.stand && !B.final && b.state === 'fight') { B.finalT -= dt; if (b.holdOn && (B.standT += dt) > LAST.patience) b.holdOn = false; }
  if (b.steadyT > 0) b.steadyT -= dt; if (b.firmT > 0) b.firmT -= dt;
  if (B.ghostT > 0) B.ghostT -= dt; if (B.recoil > 0) B.recoil -= dt; if (B.headT > 0) B.headT -= dt;
  if (NOT_LOW[b.state]) return;
  if (b.rage) { b.rageT -= dt; if (b.rageT <= 0) endRage(b, true); } else if (B.hurtT > 12 || !b.aware) b.anger = max(0, b.anger - AN.decay * dt);   // it cools only once it is left alone
  if (b.winded) { b.windedT -= dt; if (b.windedT <= 0) { b.winded = false; b.windedT = 0; b.vigor = VG.max; } } else if (b.vigor <= 0 && !b.atk) wind(b); else if (!b.atk) b.vigor = min(VG.max, b.vigor + VG.regen * (b.flags.breathless ? 0.6 : 1) * dt);
  const g = b.data.gauge; if (!g) return;
  if (g.aloft) { b.gauge = b.aloft && fighting ? clamp(g.aloft - B.airT, 0, g.max) : 0; b.gaugeState = b.aloft ? g.states[0] : null; } else {
    if (fighting) addGauge(b, g.idle * (b.flags.leaky ? 0.5 : 1) * dt); else b.gauge = damp(b.gauge, g.start, 0.05, dt);
    let st = null, at = -1; for (const s of g.states) { if (s.below !== undefined && b.gauge < s.below) { st = s; break; } if (s.at !== undefined && b.gauge >= s.at && s.at > at) { st = s; at = s.at; } } b.gaugeState = st;
  }
  if (b.id === 'kilnback') b.flags.headOut = !(B.headT > 0 || b.state === 'sleep' || (b.atk && (b.atk.id === 'shell_spin' || b.atk.id === 'vent_burst') && b.phase !== 'rec'));
}
function addGauge(b, v) { const g = b.data.gauge; if (!g || g.aloft) return; b.gauge = g.blocked && b.flags[g.blocked] ? 0 : clamp(b.gauge + v, 0, g.max); }

function think(b, dt) {
  const B = b._; B.moving = false; B.lookFast = false; B.look = true; B.eyeOn = false; B.munch = 0;
  B.lx = B.ax; B.ly = B.ay + 1; B.lz = B.az;
  switch (b.state) {
    case 'idle': case 'feed': case 'travel': unaware(b, dt); break;
    case 'alert': alert(b, dt); break;
    case 'fight': fight(b, dt); break;
    case 'limp': limp(b, dt); break;
    case 'flinch': if (b.stateT >= b.stateDur) recover(b); break;
    case 'trip': case 'topple': case 'bound': case 'held':
      B.look = false; if (B.falling) b.stateT = 0;
      if (b.stateT >= b.stateDur) { if (b.state === 'topple' || b.state === 'trip') B.pause = 0.7; recover(b); } break;
    case 'sleep': B.look = false; if (b.stateDur && b.stateT >= b.stateDur) { B.rested = B.limping || B.rested; B.limping = false; recover(b); } break;
    case 'quelled': B.look = false; break;
    case 'leave': leaving(b, dt); break;
  }
}
function recover(b) {
  const B = b._; if ((b.state === 'trip' || b.state === 'topple') && b.stateDur > 3) b.steadyT = HUNT_TUNE.steady; else if (b.state === 'flinch') b.firmT = HUNT_TUNE.firm; b.flags.flipped = false; B.stuck = false; B.r.dirty = true; b.healRate = 0;
  if (B.resume) { const d = B.resume; B.resume = ''; if (!B.limping && d !== b.area && go(b, d, 'move')) return; }
  if (B.limping) { startLimp(b); return; }
  if (!b.aware || b.dest) { b.aware = true; b.dest = null; B.notice = 1; B.forgetT = 0; const a = nearestArea(b); if (a) enterArea(b, a); }
  B.pause = max(B.pause, 0.35); setState(b, 'fight');
}

/** On its way to other ground, with you at its heels: it turns round for a blow or two (REAR), then goes on. */
const REAR = { near: 11, blows: 2, most: 9, times: 2 };
function turnOn(b, dt) {
  const B = b._; if (B.why !== 'move' || b.aloft || B.limping || B.hid || B.rears >= REAR.times || (B.guardT -= dt) > 0 || B.dist > REAR.near) return false;
  B.rears++; B.resume = b.dest; B.rearT = REAR.most; B.rearN = REAR.blows; B.pause = 0.1; B.idleT = 0; b.vx = b.vz = 0; sound(b, 'roar', b.x, b.z, 0.6); setState(b, 'fight'); return true;
}
function goOn(b, dt) {
  const B = b._; if (!(B.rearT > 0)) return false; B.rearT -= dt; if (B.rearN > 0 && B.rearT > 0 && B.dist < 16) return false;
  const to = B.resume; B.resume = ''; B.rearT = 0; return !!to && go(b, to, 'move');
}
function unaware(b, dt) {
  const B = b._, D = b.data, S = D.speed;
  // something has rung a dinner bell
  if (B.lureT > 0) {
    B.lureT -= dt; B.lx = B.lux; B.lz = B.luz; B.ly = b.groundY; const near = hypot(B.lux - b.x, B.luz - b.z) < D.radius * b.scale + 1.6;
    if (!near) walkTo(b, B.lux, B.luz, S.walk * 1.3, dt); else { B.habit = 'eat'; B.munch = max(0, sin(B.t * 8)) * 0.5; }
    if (B.lureT <= 0) roam(b, rr(30, 60));
    return;
  }
  const moving = b.state === 'travel', busy = moving && B.why !== 'roam';
  if (!busy) {
    const k = perceive(b); B.notice = clamp(B.notice + (k > 0 ? k * 1.1 : -0.35) * dt, 0, 1.2);
    if (B.notice >= 1) {
      if (D.mood === 'ignores') { B.glance = 2.5; B.notice = 0.5; } else { B.alertT = 0; B.nearT = 0; B.habit = ''; setState(b, 'alert'); return; }
    }
  }
  if (B.glance > 0) B.glance -= dt; else { const a = B.t * 0.35; B.look = B.notice > 0.45; if (!B.look && b.state === 'idle' && !B.habit) { B.look = true; B.lx = b.x + sin(b.yaw + sin(a) * 1.1) * 12; B.lz = b.z + cos(b.yaw + sin(a) * 1.1) * 12; B.ly = b.groundY + 2 + sin(a * 1.7); } }
  if (moving) {
    if (busy && b.aware && turnOn(b, dt)) return;
    const fast = busy ? (D.speed.fly && b.aloft ? S.fly * 0.75 : S.run * 0.82) : (b.aloft && S.fly ? S.fly * 0.45 : S.walk);
    if (followPath(b, fast, dt)) {
      const why = B.why; if (b.aloft) land(b); enterArea(b, b.dest);
      if (why === 'move' && b.data.gauge === null && b.id === 'hollowhart') { gesture(b, 'roar', 'phase'); }
      if (why === 'roam' && D.feedAt === b.area && rnd() < 0.8) { b.dest = null; B.stay = rr(90, 150); setState(b, 'feed', rr(16, 26)); } else roam(b, why === 'move' && b.aware ? 1e9 : 0);
      B.wary = why === 'move' && b.aware; B.waitT = 0;
    }
    return;
  }
  if (B.wary) { B.waitT += dt; if (B.gest) { stepGesture(b, dt); return; } if (B.waitT > 150) { b.aware = false; B.wary = false; B.stay = rr(90, 150); } }
  if (b.state === 'feed') {
    B.munch = max(0, sin(B.t * 6.5)) * 0.35; b.healRate = (D.feed ? D.feed.heal : 0) / max(1, b.stateDur); if (b.stateT >= b.stateDur) { b.healRate = 0; setState(b, 'idle'); B.habitT = 1; } return;
  }
  // idling: habits and short strolls inside the clearing
  B.stay -= dt; const a = HUNT_AREAS[b.area];
  if (B.goal) { if (walkTo(b, B.gx, B.gz, S.walk, dt) < 1.6 || (B.goalT -= dt) <= 0) { B.goal = false; B.habitT = rr(0.6, 2); } return; }
  B.habitT -= dt;
  if (B.habitT <= 0) {
    if (B.stay <= 0 && !b.aloft && a) { const L = D.areas, i = L.indexOf(b.area), to = L[(i + 1) % L.length]; if (to !== b.area && go(b, to, 'roam')) return; B.stay = rr(90, 150); }
    if (B.habit || rnd() < 0.4) { B.habit = ''; if (b.aloft) land(b); if (a) { const q = rr(0, TAU), d = sqrt(rnd()) * a.r * 0.62; B.gx = a.x + sin(q) * d; B.gz = a.z + cos(q) * d; B.goal = true; B.goalT = 26; } } else { B.habit = D.habits[pickN(D.habits.length)]; B.habitT = rr(5, 10); if (D.hover && (B.habit === 'circle' || B.habit === 'lampgaze')) { b.aloft = true; B.altGoal = D.hover * 0.75; B.habitT = rr(9, 14); } }
  }
  if (B.habit === 'circle' && a) { const q = atan2(b.x - a.x, b.z - a.z) + 0.6; walkTo(b, a.x + sin(q) * a.r * 0.6, a.z + cos(q) * a.r * 0.6, S.fly * 0.4 || S.walk, dt); }
}
function alert(b, dt) {
  const B = b._, D = b.data; B.lookFast = true; if (stepGesture(b, dt)) { if (!B.gest) engage(b); return; }
  if (B.gFired && B.gWhy === 'warn') { B.gWhy = ''; engage(b); return; }
  B.alertT += dt; turnTo(b, B.aYaw, D.speed.turn * 0.6, dt); const k = perceive(b); B.nearT = B.dist < 12 ? B.nearT + dt : max(0, B.nearT - dt * 0.5); B.forgetT = k > 0 || B.dist < 14 ? 0 : B.forgetT + dt;
  if (D.mood === 'hunts' ? B.alertT > 0.8 : B.nearT > 2) { B.gFired = false; gesture(b, 'roar', 'warn'); return; }
  if (B.forgetT > 5) { calm(b); roam(b, rr(40, 90)); }
}

/** All conditions in `gate` hold. */
function gateOk(b, g) {
  if (!g) return true;
  if (g.below !== undefined && b.frac > g.below) return false; if (g.rage && !b.rage) return false; if (g.gauge !== undefined && b.gauge < g.gauge) return false;
  if (g.state === 'aloft' && !b.aloft) return false; if (g.state === 'ground' && b.aloft) return false; if (g.weather && (!b.weather || b.weather.element !== g.weather)) return false;
  return true;
}
function usable(b, i) { const a = b.data.attacks[i], B = b._; return !B.mods[i].off && gateOk(b, a.gate) && !(b._.limping && (a.gate && a.gate.state === 'aloft')); }
function facing(b, a) { return a.face === 'any' || abs(a.face === 'rear' ? angleDelta(b.yaw + PI, b._.aYaw) : b._.aa) <= a.half; }
function choose(b, slackIn = 0, slackOut = 0) {
  const B = b._, A = b.data.attacks; let sum = 0;
  for (let i = 0; i < A.length; i++) { const a = A[i], ok = B.cd[i] <= 0 && usable(b, i) && B.dist >= a.range[0] - slackIn && B.dist <= a.range[1] + slackOut && facing(b, a); B.w[i] = ok ? a.weight * (i === B.lastAtk ? 0.35 : 1) : 0; sum += B.w[i]; }
  if (sum <= 0) return -1; let r = rnd() * sum; for (let i = 0; i < A.length; i++) { r -= B.w[i]; if (B.w[i] > 0 && r <= 0) return i; }
  return -1;
}
function begin(b, i) {
  const B = b._; B.errA = b.flags.halfBlind ? (rnd() < 0.5 ? -0.15 : 0.15) : 0; B.idleT = 0; B.want = -1; if (B.rearT > 0) B.rearN--; startAttack(b, i);
}
const SMOKE_FORGET = 6;                                        // s in smoke after which the chase is off
function fight(b, dt) {
  const B = b._, D = b.data, S = D.speed, busy = !!b.atk; B.lookFast = true;
  if (B.hid) B.forgetT += dt * D.senses.forget / SMOKE_FORGET;
  if (busy) {
    B.look = b.phase === 'wind' ? !B.locked && b.atk.face !== 'rear' && b.atk.clip !== 'spin' : false; B.eyeOn = D.rig.head.under && b.phase !== 'rec'; if (b.phase === 'rec' && b.phaseT > b.phaseDur * 0.6) B.look = true;
    if (!B.motion && b.phase === 'act') { b.vx = b.vz = 0; }
    return;
  }
  B.eyeOn = true;
  if (stepGesture(b, dt)) return;
  // losing interest
  if (B.hid || B.d > 45 || !(G.player.alive !== false)) { if (!B.hid) B.forgetT += dt; if (B.forgetT > D.senses.forget) { calm(b); const n = nearestArea(b); if (n) { b.area = n; const a = HUNT_AREAS[n]; if (hypot(a.x - b.x, a.z - b.z) > a.r) { B.path = [[b.x, b.z], [a.x, a.z]]; B.pathI = 0; b.dest = n; B.why = 'roam'; setState(b, 'travel'); return; } } roam(b, rr(40, 90)); return; } } else B.forgetT = 0;
  if (goOn(b, dt)) return;
  // the long arc of a hunt
  if (b.frac <= HUNT_TUNE.limpAt && b.frac > 0 && !B.rested && !B.limping) { startLimp(b); return; }
  const ph = D.phases || MOVES;
  if (B.moves < ph.length && b.frac <= ph[B.moves].below && !B.limping && !B.stand && !(B.rearT > 0)) { const q = ph[B.moves++]; if (q.move !== false && moveOn(b, q.last)) return; }
  if (!b.rage && b.anger >= AN.need * Math.pow(AN.growth, B.rageN) * B.angerMul && !B.limping) { startRage(b); return; }
  // the moth's rhythm: up a while, down a while
  if (D.hover) { B.airT += dt; const g = D.gauge; if (!b.aloft && B.airT > g.grounded && !B.limping && !b.winded) { gesture(b, 'lift'); return; } if (b.aloft && B.airT > g.aloft) { land(b); B.pause = 0.9; } }
  if (B.limping && B.grudge <= 0) { startLimp(b); return; }
  if (B.pause > 0) { B.pause -= dt * (b.winded ? 0.75 : 1); turnTo(b, B.aYaw, S.turn * 0.75, dt); B.spd = damp(B.spd, 0, 5, dt); return; }
  if (B.recoil > 0) return;
  while (B.queueN > 0) { const i = B.queue[0]; B.queue[0] = B.queue[1]; B.queue[1] = B.queue[2]; B.queueN--; const a = D.attacks[i]; if (usable(b, i) && B.dist <= a.range[1] * 1.3 + 1 && facing(b, a)) { begin(b, i); return; } }
  if (B.stand && B.finalT <= 0 && !b.aloft && B.dist < LAST.near && !b.winded && lastBlow(b)) return;
  if (B.r.free > 0.35 && B.alt < 0.3) { turnTo(b, B.aYaw, S.turn * 0.4, dt); return; }     // legs back under it first
  B.idleT += dt;
  // chains
  for (const c of D.chains) if ((!c.rage || b.rage) && rnd() < c.p) { const i = atkIndex(b, c.seq[0]), a = D.attacks[i]; if (B.cd[i] <= 0 && usable(b, i) && i !== B.lastAtk && B.dist >= a.range[0] && B.dist <= a.range[1] && facing(b, a)) { for (let k = 1; k < c.seq.length && k < 4; k++) B.queue[k - 1] = atkIndex(b, c.seq[k]); B.queueN = min(3, c.seq.length - 1); begin(b, i); return; } }
  const inLeash = leashed(b, B.ax, B.az) || B.dist < 12;
  let i = choose(b); if (i < 0 && B.idleT > 5) i = choose(b, 3, 4);
  if (i >= 0) { begin(b, i); if (B.limping) B.grudge = 0; return; }
  // nothing fits: go where something will
  B.wantT -= dt; if (B.want < 0 || B.wantT <= 0 || !usable(b, B.want)) {
    B.wantT = 3; let s = 0; const A = D.attacks; for (let k = 0; k < A.length; k++) { const a = A[k], gap = B.dist > a.range[1] ? B.dist - a.range[1] : B.dist < a.range[0] ? (a.range[0] - B.dist) * 2.5 : 0; B.w[k] = usable(b, k) && B.cd[k] < 2 ? a.weight / (1 + gap * 0.35 + max(0, B.cd[k])) * (a.face === 'rear' ? 0.2 : 1) : 0; s += B.w[k]; }
    B.want = -1; let r = rnd() * s; for (let k = 0; k < A.length && s > 0; k++) { r -= B.w[k]; if (B.w[k] > 0 && r <= 0) { B.want = k; break; } }
  }
  const w = B.want >= 0 ? D.attacks[B.want] : null, lo = w ? w.range[0] : 0, hi = w ? w.range[1] : 5, aim = lerp(lo, hi, 0.55), fly = b.aloft ? S.fly * 0.6 : S.run * 0.9;
  if (B.dist > hi - 0.3 && inLeash) { walkTo(b, B.ax, B.az, B.dist > hi + 5 || b.rage ? fly : S.walk * 1.35, dt); } else if (B.dist < lo) {
    // give ground, facing you
    turnTo(b, B.aYaw, S.turn, dt); const v = S.walk * 0.9 * speedOf(b); B.spd = damp(B.spd, v, 3, dt); B.moving = true; const x = b.x - sin(B.aYaw) * B.spd * dt, z = b.z - cos(B.aYaw) * B.spd * dt; if (!shift(b, x, z, false)) B.want = -1; if (B.idleT > 3) B.want = -1;
  } else { const off = turnTo(b, w && w.face === 'rear' ? B.aYaw + PI : B.aYaw, S.turn, dt); B.spd = damp(B.spd, 0, 5, dt); if (off < 0.2 && B.dist > aim) walkTo(b, B.ax, B.az, S.walk, dt); }
}
const MOVES = [{ below: 0.72 }, { below: 0.45 }];

function limp(b, dt) {
  const B = b._, S = b.data.speed, end = B.path && B.path[B.path.length - 1]; B.look = B.dist < 16 && sin(B.t * 0.7) > 0.2;
  if (B.dist < 14) B.heelT += dt;
  if ((B.grudge > 0.015 && B.dist < 9) || (B.heelT > LAST.heels && B.dist < 14)) { makeStand(b); return; }                          // hurt again, or with you at its heels: it turns round, and will not run again
  const near = end && hypot(b.x - end[0], b.z - end[1]) < 5;
  if (near ? walkTo(b, end[0], end[1], S.walk, dt) < 2.2 : followPath(b, lerp(S.walk, S.run, 0.5) * HUNT_TUNE.limpSpeed, dt)) {
    if (!near && end) return;
    if (B.dist < LAST.found && !B.hid) { makeStand(b); return; }                         // followed home
    enterArea(b, b.data.lair); B.limpDone = true; b.holdOn = false; b.vx = b.vz = 0; setState(b, 'sleep', HUNT_TUNE.sleepMax); b.healRate = HUNT_TUNE.sleepRegen; b.aware = false; b.dest = null; sound(b, 'snore', b.x, b.z, 0.8);
  }
}
function leaving(b, dt) {
  const B = b._; if (b.stateT < 2) { B.look = true; B.lookFast = true; return; }
  if (B.leaveD === undefined) { B.leaveD = 0; const a = B.aYaw + PI; B.lvYaw = a; for (let k = 0; k < 8; k++) { const y = a + (k & 1 ? 1 : -1) * ((k + 1) >> 1) * 0.5; if (dryLand(b, b.x + sin(y) * 30, b.z + cos(y) * 30) && slopeAt(b.x + sin(y) * 12, b.z + cos(y) * 12) < 0.6) { B.lvYaw = y; break; } } }
  B.look = false; const px = b.x, pz = b.z; walkTo(b, b.x + sin(B.lvYaw) * 8, b.z + cos(B.lvYaw) * 8, b.data.speed.walk * 1.35, dt); B.leaveD += hypot(b.x - px, b.z - pz);
  if (B.leaveD > 30 || b.stateT > 26) { B.fade = (B.fade || 0) + dt; B.r.blink = clamp01(1 - B.fade / 1.2); if (B.fade === dt) fx('elemBurst', b.x, b.groundY + 1.5, b.z, 'lumen', 1.4, 3); if (B.fade > 1.2) { setState(b, 'gone'); b.root.visible = false; for (let i = 0; i < b.parts.length; i++) b.caps[i * 7 + 6] = 0; } }
}

// --- which pose the body is in
const HIT = [pose({ np: 0.42, pitch: 0.12, fwd: -0.45, jaw: 0.7, ny: 0.5, roll: 0.1, down: 0.12, shake: 0.4 }), pose({ np: 0.42, pitch: 0.12, fwd: -0.45, jaw: 0.7, ny: -0.5, roll: -0.1, down: 0.12, shake: 0.4 })];
const LIFT = clip({ down: 0.35, raise: 1.0, np: -0.1, puff: 0.6 }, { raise: -0.2, lift: 0.2, pitch: 0.12, flap: 1 }, { alt: false });
function posture(b, dt) {
  const B = b._, r = B.r, g = r.goal; let key = ZERO, fade = 0.3;
  if (b.atk) { attackPose(b, g); r.fadeT = 1; key = B.clip; B.poseKey = key; g[CH.sink] = B.sink; return; }
  if (B.gest) {
    const c = B.gest === 'roar' ? CLIPS.roar : LIFT, t = B.gT; key = c;
    if (B.poseKey !== c) { r.from.set(r.ch); r.fadeT = 0; r.fadeD = 0.18; B.poseKey = c; }
    const u = clamp01(t / (B.gAt * 0.7)), hit = clamp01((t - B.gAt + 0.12) / 0.12), out = clamp01((t - B.gEnd + 0.5) / 0.5), e = easeOutBack(u), o = 1 - easeInOut(out);
    for (let i = 0; i < NCH; i++) g[i] = lerp(c.w[i] * e, c.a[i], hit) * o; g[CH.sink] = B.sink; return;
  }
  switch (b.state) {
    case 'quelled':                                              // thrown back by the last blow, on its knees once more, and then it lies down
      if (!B.folded && b.stateT < 0.6) { key = REST.thrown; fade = 0.24; } else if (!B.folded && b.stateT < 1.6) { key = REST.knees; fade = 0.32; } else { key = REST.sleep; fade = B.folded ? 1.1 : 0.7; if (!B.folded && b.stateT > 2.1) { B.folded = true; thump(b); } } break;
    case 'sleep': key = REST.sleep; fade = 1.1; break;
    case 'topple': key = b.flags.flipped ? REST.flipped : REST.topple; fade = 0.32; break;
    case 'trip': key = REST.trip; fade = 0.22; break;
    case 'bound': key = B.stuck ? REST.stuck : REST.bound; fade = 0.2; break;
    case 'flinch': key = HIT[B.flinchSide]; fade = 0.07; if (b.stateT > b.stateDur * 0.45) { key = ZERO; fade = 0.35; } break;
    case 'feed': key = REST.graze; fade = 0.6; break;
    case 'alert': key = REST.survey; fade = 0.35; break;
    case 'idle': case 'travel': if (B.habit === 'eat') key = REST.graze; else if (B.habit && REST[B.habit] && !B.goal) key = REST[B.habit]; fade = 0.7; break;
    case 'leave': key = b.stateT > 0.4 && b.stateT < 1.2 ? CLIPS.shake.a : ZERO; fade = 0.35; break;
    default: key = b.winded ? REST.winded : B.stand ? REST.stand : b.frac <= 1 / 3 ? REST.worn : ZERO; fade = 0.35;
  }
  if (B.poseKey !== key) { r.from.set(r.ch); r.fadeT = 0; r.fadeD = fade; B.poseKey = key; }
  g.set(key); g[CH.sink] = B.sink;
  if (B.habit && b.state === 'idle') { if (B.habit === 'scratch' || B.habit === 'dig') g[CH.pawR] = 0.35 + 0.35 * sin(B.t * 9); if (B.habit === 'headbutt') g[CH.fwd] = 0.5 * max(0, sin(B.t * 2.4)) ** 6; if (B.habit === 'graze') g[CH.np] += 0.06 * sin(B.t * 3); }
  if (b.state === 'topple') { g[CH.shake] = 0.25 * clamp01(b.stateT / b.stateDur * 1.5); if (b.stateDur - b.stateT < 1.1) { const u = clamp01((b.stateDur - b.stateT) / 1.1); for (let i = 0; i < NCH; i++) g[i] *= 0.35 + 0.65 * u; } }
  if (b.state === 'fight' && !b.winded && b.frac <= 1 / 3) { const w = B.stand ? 1 : 0.5, h = sin(B.t * (B.stand ? 5.2 : 3.4)); g[CH.down] += 0.035 * w * h; g[CH.np] -= 0.05 * w * h; g[CH.jaw] += 0.1 * w * h; }      // it pants
  if (b.state === 'bound') g[CH.bend] = 0.35 * sin(B.t * 6);
}

// --- height above the ground
function altitude(b, dt) {
  const B = b._; if (B.motion === 'leap') return;
  if (B.falling || (B.altGoal <= 0 && B.alt > 0 && b.open)) {
    B.altV -= 26 * dt; B.alt += B.altV * dt; if (B.alt <= 0) { B.alt = 0; B.altV = 0; if (B.falling) { B.falling = false; thump(b); } }
  } else { B.altV = 0; const hov = B.altGoal > 1 ? sin(B.t * 1.3) * 0.25 : 0; B.alt = damp(B.alt, max(0, B.altGoal + hov), B.motion === 'charge' ? 5 : 2.4, dt); if (B.altGoal <= 0 && B.alt < 0.05) B.alt = 0; }
}

// -----------------------------------------------------------------------------
// 10. PUBLIC API
// -----------------------------------------------------------------------------
const live = new Set();
let scene = null;
export function init(ctx) { if (ctx && ctx.scene) scene = ctx.scene; wake0(); }
const stageOf = () => scene || (G.three && G.three.scene) || G.scene || null;
/** Build the geometry of one beast ahead of time. */
export function prewarm(beastId) { if (BEASTS[beastId]) modelOf(beastId, false); }

export function createBeast(beastId, opts = EMPTY) {
  const D = BEASTS[beastId]; if (!D) return null;
  const hard = !!opts.hard, M = modelOf(beastId, hard), a0 = opts.area && HUNT_AREAS[opts.area] ? opts.area : D.areas[0], A = HUNT_AREAS[a0], n = D.parts.length, na = D.attacks.length;
  const x = opts.x === undefined ? A.x : opts.x, z = opts.z === undefined ? A.z : opts.z, gy = heightAt(x, z);
  const b = {
    id: beastId, data: D, scale: opts.scale || 1, hard, speedMul: (opts.speedMul || 1) * (hard ? HUNT_TUNE.hard.speed : 1),
    x, y: gy, z, yaw: opts.yaw === undefined ? rr(-PI, PI) : opts.yaw, vx: 0, vz: 0, groundY: gy, state: 'idle', stateT: 0, stateDur: 0, aware: false, targetKind: 'hero',
    atk: null, phase: null, phaseT: 0, phaseDur: 0, atkSerial: floor(rnd() * 60000), area: a0, dest: null, aloft: false, buried: false, open: false, rage: false, rageT: 0, anger: 0, vigor: VG.max, winded: false, windedT: 0,
    gauge: D.gauge ? D.gauge.start || 0 : 0, gaugeState: null, weather: null, flags: {}, dazzleT: 0, waterlogT: 0, slowMul: 1, caps: new Float32Array(7 * n),
    parts: D.parts.map((p, i) => ({ id: p.id, data: p, index: i, stage: 0, broken: false, severed: false, active: true, glow: 0 })), loose: null, root: null, frac: 1, hitFlash: 0, hitPart: -1,
    healRate: 0, proxy: { boss: true, hunt: true, x, y: gy, z, radius: D.radius * (opts.scale || 1), id: HUNT_TUNE.coreId }, _: null,
  };
  if (beastId === 'kilnback') b.flags.headOut = true;
  const B = b._ = {
    t: rr(0, 20), r: null, alt: 0, altV: 0, altGoal: 0, pitchV: 0, falling: false, sink: 0, sinkGoal: 0, sinkFast: false, spd: 0, turnV: 0, moving: false, ghostT: 0, stuckT: 0, wallT: 0, slide: 0, slideYaw: 0,
    look: false, lookFast: false, lx: x, ly: gy, lz: z, eyeOn: false, eyeLock: false, eyeYaw: 0, eyePitch: 0, munch: 0, nkL: 0, lureUp: false, steps: 0, prints: null, mounds: null, waves: [], runs: Array.from({ length: 8 }, newRun), runN: 0, contacts: new Float32Array(16), nContact: 0,
    clip: CLIPS.swipe, clipDir: 1, fromAct: new Float32Array(NCH), at: 0, atkId: '', atkI: 0, actEnd: 0, recAdd: 0, recStart: 0, lastAtk: -1, locked: false, lastX: x, lastZ: z, anyHit: false, windEnd: 0, flipNext: 0,
    mods: [], index: {}, cd: new Float32Array(na), w: new Float32Array(na), queue: [0, 0, 0], queueN: 0, pause: 0, motion: '', beam: null, beamYaw: 0, beamLen: 0, ax: x, ay: gy, az: z + 10, aYaw: 0, aa: 0, d: 99, dist: 99, tvx: 0, tvz: 0, dzx: x, dzz: z, errA: 0,
    recoil: 0, dustT: 0, spinV: 0, driftYaw: 0, debrisN: 0, stuck: false, gest: '', gT: 0, gAt: 0, gEnd: 0, gWhy: '', gFired: false, notice: 0, forgetT: 0, hurtT: 99, seenT: 0, hid: false, hx: x, hz: z, alertT: 0, nearT: 0, glance: 0, wary: false, waitT: 0, habit: '', habitT: rr(1, 3), goal: false, gx: 0, gz: 0, goalT: 0, stay: rr(90, 150),
    path: null, pathI: 0, along: 0, why: '', why2: '', resume: '', first: true, homes: [...new Set([...D.areas, D.lair])], lureT: 0, lux: 0, luz: 0, limping: false, limpDone: false, rested: false, told: false, grudge: 0, rageN: 0, moves: 0, angerMul: opts.angerMul || 1, rageDurMul: opts.rageDurMul || 1, airT: 0, headT: 0, want: -1, wantT: 0, idleT: 0,
    flinchSide: 0, poseKey: ZERO, entered: false, born: false, leaveD: undefined, lvYaw: 0, fade: 0, px: x, pz: z, acc: 0, breathT: 1,
  };
  D.attacks.forEach((q, i) => { B.index[q.id] = i; B.mods.push({ off: false, dmg: 1, reach: 1, rec: 0, drop: [] }); });
  const r = B.r = makeRig(b, M); b.root = r.root;
  // A player wears only the posed geometry. Never spawn a hunt, traps, audio or an AI target.
  if (opts.figure) { b.figure = true; refreshItems(b); return b; }
  const extra = (geo, mat, cnt) => { r.own = r.own || []; r.own.push(geo, mat); return dotsMesh(b, geo, mat, cnt); };
  if (beastId === 'hollowhart') B.prints = extra(ringGeo(0.34, 0.52, 12), glowMat('#ffe9a8', { opacity: 0.8, unique: true }), 28);
  if (beastId === 'thatchback' || beastId === 'skulk') { const s = new Shape(); s.ball(0, 0.02, 0, 0.62, 0.42, 0.62, beastId === 'skulk' ? '#5a6b58' : '#8a5f3c', 9); s.ball(0.34, 0.1, 0.2, 0.3, 0.26, 0.3, beastId === 'skulk' ? '#6d7f66' : '#a4754a', 7); B.mounds = extra(s.geometry(), toonMat('#ffffff', { vertexColors: true, unique: true }), 26); }
  B.beam = D.attacks.some((q) => q.ops.some((o) => o.op === 'beam')) ? makeBeam(b) : () => {};
  for (const k in opts.stages) { const i = M.partIx[k]; if (i !== undefined) for (let s = 1; s <= opts.stages[k]; s++) breakPart(b, i, s, true); }
  for (const k in opts.severed) { const i = M.partIx[k]; if (i !== undefined && opts.severed[k]) severPart(b, i, true); }
  enterArea(b, a0); B.born = true;
  const S = stageOf(); if (S && S.add) S.add(b.root); live.add(b);
  sense(b, 0.016); solve(b, 0.016); refreshItems(b); paint(b, 0.016);
  return b;
}
/** Animate the same skeleton as the hunt using only the player's movements. */
export function poseBeastFigure(b, st, dt) {
  const B = b._, r = B.r, a = st.act;
  if (hypot(b.x - st.x, b.z - st.z) > 4) { r.tail.ready = false; r.warm = false; }
  b.x = st.x; b.z = st.z; b.yaw = st.yaw;
  b.groundY = heightAt(b.x, b.z);
  b.vx = sin(b.yaw) * st.speed; b.vz = cos(b.yaw) * st.speed;
  B.alt = b.id === 'hushwing' ? 0.55 : 0;
  b.y = b.groundY + B.alt;
  B.turnV = st.turn;
  const clip = a && CLIPS[a.name];
  for (let i = 0; i < NCH; i++) {
    const target = clip ? (a.v ? clip.a[i] * (1 - a.v) : clip.w[i] * a.u) : 0;
    r.goal[i] = damp(r.goal[i], target, 20, dt);
  }
  r.spin = a?.name === 'spin' ? easeInOut(a.p) * TAU : 0;
  solve(b, dt); paint(b, dt);
  // The feet solve in terrain coordinates, then the entire rig follows the player vertically.
  b.root.matrix.makeTranslation(0, st.y - b.groundY, 0);
  b.root.matrixWorldNeedsUpdate = true;
}

export function removeBeast(b) {
  if (!b || !b._) return; if (b.atk) { for (let i = 0; i < b._.runN; i++) dropRun(b, b._.runs[i]); b.atk = null; }
  for (const w of b._.waves) { w.on = false; if (w.cue) w.cue = uncue(w.cue); w.mesh.geometry.dispose?.(); w.mesh.material.dispose?.(); }
  live.delete(b); hush(b); const r = b._.r; if (b.root.parent && b.root.parent.remove) b.root.parent.remove(b.root);
  for (const m of r.matList) m.dispose?.(); for (const m of r.own || []) m.dispose?.(); for (const it of r.items) if (it.ink && it.ink.material && it.ink.material.userData && it.ink.material.userData.unique) it.ink.material.dispose?.();
  for (const L of [b._.prints, b._.mounds]) if (L && L.mesh) L.mesh.dispose?.();                  // instance buffers are not part of the geometry
  b.state = 'gone'; b.loose = null;
}
/** One step of the simulation. dt is the game's scaled time: 0 during hit-stop. */
export function updateBeast(b, dt) {
  if (!b || !b._ || b.state === 'gone') return; const B = b._, r = B.r;
  if (!(dt > 0)) { paint(b, 0); return; }
  dt = min(dt, 0.1); const ox = b.x, oz = b.z; b.stateT += dt;
  if (B.first) { B.first = false; const ph = b.data.phases || MOVES; while (B.moves < ph.length && b.frac <= ph[B.moves].below) B.moves++; }   // a hunt picked up again from a save
  if (B.mirror) B.mirror(b, dt); else { sense(b, dt); timers(b, dt); think(b, dt); }                      // mirror: another hunter's page leads it (hunts/follow.js)
  if (b.state === 'gone') return;
  if (b.atk) stepAttack(b, dt);
  if (B.slide > 0.2) { B.slide = damp(B.slide, 0, 4, dt); shift(b, b.x + sin(B.slideYaw) * B.slide * dt, b.z + cos(B.slideYaw) * B.slide * dt, false); }
  if (!B.moving && !B.motion) B.spd = damp(B.spd, 0, 6, dt);
  b.vx = (b.x - ox) / dt; b.vz = (b.z - oz) / dt;
  altitude(b, dt); B.sink = damp(B.sink, B.sinkGoal, B.sinkFast ? 26 : 6, dt); if (!b.atk && !B.stuck) B.sinkGoal = 0;
  B.pitchV = damp(B.pitchV, B.alt > 0.5 ? clamp(-hypot(b.vx, b.vz) * 0.02, -0.3, 0.3) : 0, 4, dt);
  b.groundY = heightAt(b.x, b.z); b.y = b.groundY + B.alt; b.proxy.x = b.x; b.proxy.y = b.y; b.proxy.z = b.z;
  if (B.grudge > 0) B.grudge = max(0, B.grudge - dt * 0.004);
  posture(b, dt); stepWaves(b, dt);
  const p = G.player.pos, d = hypot(p.x - b.x, p.z - b.z); const far = d > 80; if (far !== r.far) { r.far = far; for (const it of r.items) if (it.ink) it.ink.visible = !far; } const seen = d < 140; if (b.root.visible !== seen) b.root.visible = seen;
  B.acc += dt; if (!r.far || (r.half ^= 1)) { solve(b, B.acc); B.acc = 0; if (seen) paint(b, dt); }
  stepLoose(b, dt); stepBeam(b, dt); stepDots(B.prints, dt, 4, 0.15, b.scale, 0.06); stepDots(B.mounds, dt, 3.4, 0.25, 1.15, 0);
  ambience(b, dt, d);
}

export function command(b, name, arg = EMPTY) {
  if (!b || !b._ || b.state === 'gone') return false; const B = b._, st = b.state, dur = arg.dur;
  if (name === 'leave') { if (st === 'leave') return false; if (b.atk) endAttack(b, true); B.gest = ''; b.aware = false; if (b.aloft) land(b); b.flags.flipped = false; B.stuck = false; if (b.rage) endRage(b, false); b.winded = false; B.leaveD = undefined; B.fade = 0; setState(b, 'leave'); return true; }
  if (st === 'quelled' || st === 'leave') return false;
  switch (name) {
    case 'quell': B.folded = !!arg.still; B.stand = false; if (b.atk) endAttack(b, true); B.gest = ''; b.aware = false; B.falling = B.alt > 0.6; b.aloft = false; B.altGoal = 0; B.limping = false; B.stuck = false; b.flags.flipped = false; if (b.rage) endRage(b, false); b.winded = false; b.vx = b.vz = 0; B.slide = 0; if (b.gauge) b.gauge = 0; setState(b, 'quelled'); sound(b, 'sigh', b.x, b.z, 1); fx('elemBurst', b.x, b.groundY + 1.6, b.z, 'lumen', 1.6, 4); for (const w of B.waves) if (w.on) { w.on = false; w.mesh.visible = false; w.cue = uncue(w.cue); } return true;
    case 'flinch': {
      const part = arg.partIndex >= 0 ? b.parts[arg.partIndex] : null; if (part && part.data.bone === 'head') B.headT = 1.5;
      if (part && b.aloft && (part.data.bone === 'wingL' || part.data.bone === 'wingR')) { toState(b, 'topple', HUNT_TUNE.wingCrashDur, 'fall'); return true; }
      if (b.open || B.gest === 'lift' || B.falling || B.final) return false; if (b.atk && b.phase === 'act') return false;
      if (b.atk) endAttack(b, true); B.gest = ''; B.flinchSide ^= 1; b.vx = b.vz = 0; if (st === 'travel' && B.why === 'move') B.resume = b.dest; else if (!b.aware && st !== 'limp') { b.aware = true; b.dest = null; } setState(b, 'flinch', dur || HUNT_TUNE.flinchDur); sound(b, 'yelp', b.x, b.z, 0.7); return true;
    }
    case 'trip': if (st === 'topple' || st === 'held') return false; toState(b, 'trip', dur || HUNT_TUNE.tripDur, 'trip'); B.tripSide = arg.side || 0; wakeUp(b); return true;
    case 'topple': toState(b, 'topple', (b.aloft || B.falling) && arg.why !== 'daze' ? max(dur || 0, HUNT_TUNE.wingCrashDur) : dur || HUNT_TUNE.toppleDur, arg.why || ''); wakeUp(b); return true;
    case 'bound': toState(b, 'bound', dur || 5, arg.by || ''); wakeUp(b); return true;
    case 'held': toState(b, 'held', dur || TOLLS.rime.dur, 'rime'); wakeUp(b); return true;
    case 'sleep': toState(b, 'sleep', dur || TOLLS.bloom.dur, 'drowse'); sound(b, 'snore', b.x, b.z, 0.8); return true;
    case 'wake': if (st !== 'sleep' && !b.open) return false; if (st === 'sleep') { if (B.limpDone) { B.limping = false; B.rested = true; } } wakeUp(b); recover(b); return true;
    case 'alert': if (b.open || st === 'fight' || st === 'limp') return false; if (arg.x !== undefined) { B.lureT = 0; B.ax = arg.x; B.az = arg.z; } B.alertT = 0; B.nearT = 0; B.gFired = false; B.gWhy = ''; B.forgetT = 0; if (b.aloft) land(b); setState(b, 'alert'); return true;
    case 'enrage': if (b.open || b.rage || B.limping) return false; if (b.atk) endAttack(b, true); if (!b.aware) engage(b); startRage(b); return true;
    case 'dazzle': b.dazzleT = max(b.dazzleT, dur || TOLLS.lumen.dur); if (b.aloft) { toState(b, 'topple', HUNT_TUNE.wingCrashDur, 'fall'); } else if (b.atk && b.phase === 'wind') endAttack(b, true); sound(b, 'yelp', b.x, b.z, 0.5); return true;
    case 'waterlog': b.waterlogT = max(b.waterlogT, dur || TOLLS.tide.dur); return true;
    case 'lure': if (b.rage || b.aware || b.open || st === 'fight' || st === 'flinch' || st === 'limp' || arg.x === undefined || (st === 'travel' && B.why !== 'roam')) return false; B.lureT = dur || 14; B.lux = arg.x; B.luz = arg.z; B.habit = ''; B.goal = false; b.dest = null; if (b.aloft) land(b); setState(b, 'idle'); return true;
    case 'repel': if (b.rage || B.stand || b.open || st === 'limp' || B.limping) return false; return moveOn(b);
    case 'travel': if (b.open || B.stand || !HUNT_AREAS[arg.area] || arg.area === b.area) return false; return moveOn(b, arg.area);
    case 'lose': if (b.open || st === 'limp') return false; calm(b); roam(b, rr(40, 90)); return true;
  }
  return false;
}
/** Being knocked about ends any thought of sleep or stealth. */
function wakeUp(b) { const B = b._; B.lureT = 0; B.habit = ''; B.goal = false; if (!B.limping) b.aware = true; B.forgetT = 0; b.healRate = 0; }
export function noteDamage(b, info) {
  if (!b || !b._ || !info) return; const B = b._, st = b.state, f = info.frac || 0;
  if (st === 'quelled' || st === 'leave' || st === 'gone') return;
  B.hurtT = 0; if (!info.dot) B.seenT = 1.5;
  if (!b.rage) b.anger += f; const g = b.data.gauge, v = g && g.onHitElement ? g.onHitElement[info.element] : 0; if (v) addGauge(b, v);
  B.forgetT = 0;
  if (st === 'sleep') { command(b, 'wake'); return; }
  if (B.limping) { B.grudge += f; return; }
  if (st === 'travel' && B.why === 'move') return;                // it has made up its mind to go
  if (!b.open && (st === 'idle' || st === 'feed' || st === 'travel' || st === 'alert')) { b.vx = b.vz = 0; engage(b, 'warn'); }
}
function breakPart(b, i, stage, quiet) {
  const p = b.parts[i], B = b._, o = p.data.onBreak; if (!p || stage <= p.stage) return; const first = p.stage === 0; p.stage = stage; p.broken = true; B.r.dirty = true;
  if (first && o) applyEffects(b, o);
  if (quiet) return;
  capPoint(b, i, 0.5, _q); for (let k = 0; k < 3; k++) fx('dust', _q.x + rr(-0.6, 0.6), _q.y + rr(-0.3, 0.6), _q.z + rr(-0.6, 0.6), 'none', 1.8); fx('hitSpark', _q.x, _q.y, _q.z, 'none', 2); fx('landing', _q.x, b.groundY, _q.z, 'none', 1.2); sound(b, 'crack', b.x, b.z, 1);
}
function applyEffects(b, o) {
  const B = b._; if (o.set) for (const k in o.set) b.flags[k] = o.set[k];
  if (o.disable) for (const id of o.disable) if (B.index[id] !== undefined) B.mods[B.index[id]].off = true;
  if (o.weaken) for (const id in o.weaken) { const w = o.weaken[id], m = B.mods[B.index[id]]; if (!m) continue; if (w.dmg) m.dmg *= w.dmg; if (w.reach) m.reach *= w.reach; if (w.rec) m.rec += w.rec; if (w.drop) for (const q of w.drop) if (m.drop.indexOf(q) < 0) m.drop.push(q); }
  const g = b.data.gauge; if (g && g.blocked && b.flags[g.blocked]) b.gauge = 0;
}
export function applyBreak(b, partIndex, stage) { if (b && b.parts[partIndex]) breakPart(b, partIndex, stage || b.parts[partIndex].stage + 1, false); }
const CUT = { skulk: 3, kilnback: 3, hushwing: 0, stilter: 5, hollowhart: 4 };
function severPart(b, i, quiet) {
  const p = b.parts[i], B = b._, r = B.r; if (!p || p.severed) return; const cut = CUT[b.id] || 0, T = r.tail, k = min(cut, T.n) * 3;
  p.severed = true; p.broken = true; p.stage = max(1, p.stage); r.cut = cut; r.dirty = true; if (p.data.onBreak) applyEffects(b, p.data.onBreak);
  if (quiet) return;
  const x = (T.p[k] + T.p[T.n * 3]) / 2, y = (T.p[k + 1] + T.p[T.n * 3 + 1]) / 2, z = (T.p[k + 2] + T.p[T.n * 3 + 2]) / 2, a = rnd() < 0.5 ? 1.2 : -1.2, yaw = b.yaw + PI + a;
  b.loose = { x, y: max(y, heightAt(x, z) + 0.6), z, resting: false, vx: sin(yaw) * 3.4, vy: 7.5, vz: cos(yaw) * 3.4, w: a * 4, yaw: b.yaw, roll: 0, t: 0, done: false, rad: max(0.15, lerp(b.data.rig.tail.r0, b.data.rig.tail.r1, 0.5) * b.scale), len: (T.n - cut) * T.len * b.scale };
  sound(b, 'crack', b.x, b.z, 1); sound(b, 'yelp', b.x, b.z, 1); fx('hitSpark', x, y, z, 'none', 2.4); fx('dust', x, y, z, 'none', 1.6);
}
/** For hunts/follow.js: what a followed beast is moved with. */
export const inner = { LAST, setState, toState, startAttack, endAttack, gesture, stepGesture, startLimp, roam, enterArea, nearestArea };
export function applySever(b, partIndex) { if (b && b.parts[partIndex]) severPart(b, partIndex, false); }
export function capPoint(b, partIndex, k, out) {
  const c = b.caps, o = partIndex * 7; out.x = lerp(c[o], c[o + 3], k); out.y = lerp(c[o + 1], c[o + 4], k); out.z = lerp(c[o + 2], c[o + 5], k); return out;
}

function ringGeo(r0, r1, n) {
  const g = new THREE.BufferGeometry(), p = [], q = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, c = (i + 1) / n * TAU, v = (r, t) => { p.push(sin(t) * r, 0, cos(t) * r); q.push(0, 1, 0); }; v(r0, a); v(r1, a); v(r1, c); v(r0, a); v(r1, c); v(r0, c); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(q), 3)); return g;
}
/** Beam: three nested tubes from the head to the ground, drawn only while it burns. */
function makeBeam(b) {
  const g = new THREE.BufferGeometry(), N = 8, pos = new Float32Array(N * 6 * 9), m0 = glowMat('#ffffff', { opacity: 0.9, unique: true }), m1 = glowMat('#ffe9a8', { opacity: 0.35, unique: true }), r = b._.r; let o = 0;
  const v = (a, z) => { pos[o++] = sin(a); pos[o++] = cos(a); pos[o++] = z; }; for (let i = 0; i < N; i++) { const a = i / N * TAU, c = (i + 1) / N * TAU; v(a, 0); v(c, 0); v(c, 1); v(a, 0); v(c, 1); v(a, 1); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const ms = [new THREE.Mesh(g, m0), new THREE.Mesh(g, m1)]; for (const m of ms) { m.matrixAutoUpdate = false; m.visible = false; m.frustumCulled = false; r.root.add(m); } r.own = r.own || []; r.own.push(g, m0, m1);
  const st = b._.bm = { on: false, k: 0, w: 1, ms };
  return (on, el, w) => { st.on = on; if (on) { st.w = w || 1; m1.color.set(elColor(el, '#ffe9a8')); } };
}
function stepBeam(b, dt) {
  const B = b._, q = B.bm; if (!q) return; q.k = damp(q.k, q.on ? 1 : 0, q.on ? 14 : 9, dt); const show = q.k > 0.02;
  for (let i = 0; i < 2; i++) {
    const m = q.ms[i]; m.visible = show; const e = m.matrix && m.matrix.elements; if (!show || !e) continue;
    const h = B.r.hd, L = B.beamLen || 20, y = B.beamYaw, p = -atan2(max(0, h.y - b.groundY - 0.6), L * 0.8), fx0 = sin(y) * cos(p), fy = sin(p), fz = cos(y) * cos(p), w = q.w * q.k * (i ? 0.5 : 0.2) * (1 + 0.08 * sin(B.t * 40 + i));
    const rx = cos(y), rz = -sin(y), ux = fy * rz, uy = fz * rx - fx0 * rz, uz = -fy * rx;
    e[0] = rx * w; e[1] = 0; e[2] = rz * w; e[3] = 0; e[4] = ux * w; e[5] = uy * w; e[6] = uz * w; e[7] = 0; e[8] = fx0 * L / cos(p); e[9] = fy * L / cos(p); e[10] = fz * L / cos(p); e[11] = 0; e[12] = h.x; e[13] = h.y; e[14] = h.z; e[15] = 1; m.matrixWorldNeedsUpdate = true;
  }
}

// -----------------------------------------------------------------------------
// 11. VOICES: a small synth of its own. Without an AudioContext every call is a no-op.
// -----------------------------------------------------------------------------
const AC = typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null;
let ac = null, bus = null, noise = null, playing = 0, woke = false;
function wake0() {
  if (woke || !AC || typeof window.addEventListener !== 'function') return; woke = true;
  const up = () => { try { if (!ac) { ac = new AC(); const c = ac.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 5; bus = ac.createGain(); bus.connect(c); c.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * 0.6 + (Math.random() * 2 - 1) * 0.4; d[i] = l * 1.6; } } if (ac.state === 'suspended') ac.resume().catch(() => {}); } catch (err) { ac = null; } };
  window.addEventListener('pointerdown', up, { passive: true }); window.addEventListener('keydown', up, { passive: true });
}
const _voices = new Map();                                       // beast -> gain nodes still sounding
/** A gain node with attack / decay at the right loudness for a spot in the world, or null when nobody would hear it. */
function strip(b, x, z, vol, at, hold, rel) {
  if (!ac || !bus || ac.state !== 'running' || playing > 26) return null;
  const s = G.settings || EMPTY, v = (s.master === undefined ? 1 : s.master) * (s.sfx === undefined ? 1 : s.sfx), p = G.player.pos, d = hypot(p.x - x, p.z - z), k = clamp01(1 - d / 90); if (!(v > 0) || k <= 0) return null;
  const g = ac.createGain(), t = ac.currentTime, a = max(0.0002, vol * v * k * k); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(a, t + at); g.gain.setValueAtTime(a, t + at + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + at + hold + rel);
  if (ac.createStereoPanner) { const q = ac.createStereoPanner(), c = G.cam ? G.cam.yaw || 0 : 0; q.pan.value = clamp(sin(angleDelta(c, atan2(x - p.x, z - p.z))) * -0.6 * clamp01(d / 6), -0.7, 0.7); g.connect(q); q.connect(bus); } else g.connect(bus);
  playing++; let l = _voices.get(b); if (!l) _voices.set(b, l = new Set()); l.add(g); g._end = at + hold + rel; return g;
}
function closes(b, g, node) { node.onended = () => { playing--; const l = _voices.get(b); if (l) l.delete(g); try { g.disconnect(); } catch (e) { /* gone */ } }; }
function hush(b) { const l = _voices.get(b); if (l && ac) for (const g of l) { try { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.05); } catch (e) { /* gone */ } } _voices.delete(b); }
function filt(type, f, q) { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q || 0.7; return n; }
function hiss(b, g, f0, f1, dur, q, type = 'bandpass') { const s = ac.createBufferSource(), f = filt(type, f0, q), t = ac.currentTime; s.buffer = noise; s.loop = true; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(max(20, f1), t + dur); s.connect(f); f.connect(g); s.start(t, Math.random()); s.stop(t + g._end + 0.05); closes(b, g, s); return s; }
function tone(b, g, type, f0, f1, dur, own) { const o = ac.createOscillator(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(max(10, f1), t + dur); o.connect(g); o.start(t); o.stop(t + g._end + 0.05); if (own) closes(b, g, o); return o; }
const CURVE = {                                                  // pitch over the length of a call: [time, times base]
  bellow: [[0, 0.8], [0.15, 1.25], [0.6, 1.1], [1, 0.6]], bray: [[0, 1], [0.12, 1.7], [0.3, 1.2], [0.42, 1.75], [0.62, 1.15], [1, 0.8]], croak: [[0, 0.7], [0.2, 1.0], [0.8, 0.9], [1, 0.5]],
  rumble: [[0, 0.7], [0.3, 1.0], [0.7, 0.95], [1, 0.55]], shimmer: [[0, 1.6], [0.3, 1.0], [0.6, 1.35], [1, 2.1]], glass: [[0, 1], [0.5, 1.02], [1, 0.97]], horncall: [[0, 0.75], [0.12, 1], [0.45, 1], [0.5, 1.5], [1, 1.45]],
};
/** One call of a beast. k = pitch factor, len = seconds, vol 0..1. */
function call(b, x, z, vol, len, k = 1) {
  const V = b.data.voice, g = strip(b, x, z, 0.5 * vol, 0.06, len * 0.55, len * 0.5); if (!g) return;
  const t = ac.currentTime, base = V.base * k / (0.85 + 0.15 * b.scale), cv = CURVE[V.shape] || CURVE.bellow, soft = V.shape === 'glass' || V.shape === 'shimmer', f1 = filt('bandpass', V.formant, 1.1), f2 = filt('bandpass', V.formant * 2.3, 2), low = filt('lowpass', V.formant * (soft ? 6 : 3.2), 0.5), mixv = ac.createGain(), body = ac.createGain();
  body.gain.value = soft ? 0.5 : 0.9; mixv.connect(f1); mixv.connect(f2); mixv.connect(body); body.connect(low); f1.connect(g); f2.connect(g); low.connect(g);
  const parts = soft ? [['sine', 1, 0.6], ['sine', 2.76, 0.35], ['triangle', 5.4, 0.16]] : V.shape === 'horncall' ? [['sawtooth', 1, 0.4], ['triangle', 0.5, 0.5], ['sine', 2, 0.25]] : [['sawtooth', 1, 0.5], ['sawtooth', 1.012, 0.4], ['square', 0.5, 0.3]];
  parts.forEach((q, i) => {
    const o = ac.createOscillator(), a = ac.createGain(); o.type = q[0]; a.gain.value = q[2]; o.frequency.setValueAtTime(base * q[1] * cv[0][1], t); for (const c of cv) o.frequency.linearRampToValueAtTime(base * q[1] * c[1], t + 0.01 + c[0] * len);
    const lfo = ac.createOscillator(), dep = ac.createGain(); lfo.frequency.value = V.shape === 'croak' ? 17 : V.shape === 'rumble' ? 11 : soft ? 5.5 : 26; dep.gain.value = base * q[1] * V.rough * (soft ? 0.02 : 0.09); lfo.connect(dep); dep.connect(o.frequency); lfo.start(t); lfo.stop(t + g._end + 0.05);
    o.connect(a); a.connect(mixv); o.start(t); o.stop(t + g._end + 0.05); if (!i) closes(b, g, o);
  });
  if (V.rough > 0.2) { const s = ac.createBufferSource(), a = ac.createGain(); s.buffer = noise; s.loop = true; a.gain.value = V.rough * 0.5; s.connect(a); a.connect(f1); s.start(t, Math.random()); s.stop(t + g._end + 0.05); }
}
const last = {};
function sound(b, kind, x, z, vol = 1, dur = 0) {
  if (!ac) return; const now = ac.currentTime, big = clamp(b.data.radius / 2.2, 0.7, 1.5); if (last[kind] && now - last[kind] < 0.045) return; last[kind] = now;
  const V = b.data.voice, glassy = V.shape === 'glass' || V.shape === 'shimmer'; let g;
  switch (kind) {
    case 'roar': call(b, x, z, 1.15, V.len); break;
    case 'yelp': call(b, x, z, 0.7 * vol, 0.38, 1.5); break;
    case 'sigh': call(b, x, z, 0.6 * vol, 1.6, 0.62); break;
    case 'snore': g = strip(b, x, z, 0.16 * vol, 0.5, 0.3, 0.8); if (g) hiss(b, g, 180, 320, 1.4, 2); break;
    case 'wind': call(b, x, z, 0.34 * vol, 0.45, 0.85); break;                             // every windup can be heard, on screen or not
    case 'step': g = strip(b, x, z, 0.3 * vol, 0.004, 0.02, 0.2); if (g) { tone(b, g, 'sine', 95 / big, 34 / big, 0.16, true); if (glassy || b.id === 'hollowhart') { const h = strip(b, x, z, 0.05 * vol, 0.002, 0.01, 0.35); if (h) tone(b, h, 'sine', 1900 + rnd() * 500, 1500, 0.3, true); } } break;
    case 'wade': g = strip(b, x, z, 0.16 * vol, 0.01, 0.04, 0.25); if (g) hiss(b, g, 900, 380, 0.25, 0.9); break;
    case 'slam': g = strip(b, x, z, 0.62 * vol, 0.004, 0.05, 0.5); if (g) { tone(b, g, 'sine', 88, 26, 0.35, true); } g = strip(b, x, z, 0.26 * vol, 0.004, 0.03, 0.32); if (g) hiss(b, g, 700, 120, 0.3, 0.6, 'lowpass'); break;
    case 'swing': g = strip(b, x, z, 0.26 * vol, 0.05, 0.03, 0.22); if (g) hiss(b, g, 280, 1100, 0.2, 1.3); break;
    case 'charge': g = strip(b, x, z, 0.3 * vol, 0.12, 0.7, 0.5); if (g) hiss(b, g, 120, 260, 1.2, 0.8, 'lowpass'); call(b, x, z, 0.5 * vol, 0.6, 1.15); break;
    case 'leap': g = strip(b, x, z, 0.3 * vol, 0.04, 0.12, 0.4); if (g) hiss(b, g, 220, 900, 0.45, 1); break;
    case 'dig': g = strip(b, x, z, 0.26 * vol, 0.02, 0.12, 0.25); if (g) hiss(b, g, 240, 110, 0.35, 0.9, 'lowpass'); break;
    case 'spit': g = strip(b, x, z, 0.24 * vol, 0.01, 0.04, 0.2); if (g) tone(b, g, glassy ? 'sine' : 'triangle', glassy ? 1400 : 340, glassy ? 700 : 110, 0.2, true); break;
    case 'beam': g = strip(b, x, z, 0.2 * vol, 0.1, max(0.1, dur - 0.1), 0.3); if (g) { tone(b, g, 'sine', V.base * 4, V.base * 5.2, max(0.2, dur), true); tone(b, g, 'triangle', V.base * 6.02, V.base * 7.5, max(0.2, dur)); } break;
    case 'chime': g = strip(b, x, z, 0.24 * vol, 0.004, 0.03, 1.2); if (g) { tone(b, g, 'sine', 1320, 1318, 1, true); tone(b, g, 'sine', 1980, 1976, 1); } break;
    case 'crack': g = strip(b, x, z, 0.4 * vol, 0.002, 0.02, 0.28); if (g) hiss(b, g, 3200, 500, 0.2, 0.8); g = strip(b, x, z, 0.3 * vol, 0.002, 0.02, 0.4); if (g) tone(b, g, 'triangle', 520, 70, 0.3, true); break;
    case 'breath': g = strip(b, x, z, 0.09 * vol, 0.2, 0.1, 0.4); if (g) hiss(b, g, 420, 240, 0.6, 1.1); break;
    case 'wing': g = strip(b, x, z, 0.2 * vol, 0.08, 0.04, 0.26); if (g) hiss(b, g, 160, 420, 0.3, 0.9, 'lowpass'); break;
  }
}
/** Breath, wingbeats and visible panting. */
function ambience(b, dt, d) {
  const B = b._, r = B.r; if (d > 60 || b.state === 'quelled' || b.state === 'held' || b.buried) return;
  if (B.alt > 0.8) { const w = floor(r.flapPh / TAU); if (w !== B.wingN) { B.wingN = w; if (!(b.atk && b.atk.id === 'silent_swoop')) sound(b, 'wing', b.x, b.z, 0.9); fx('dust', b.x, b.groundY, b.z, 'none', 0.8); } }
  B.breathT -= dt; if (B.breathT > 0) return;
  const hot = b.winded || b.rage; B.breathT = b.state === 'sleep' ? 3.2 : b.winded ? 0.95 : b.rage ? 1.7 : 3.6;
  sound(b, b.state === 'sleep' ? 'snore' : 'breath', b.x, b.z, hot ? 1.5 : 0.8);
  if (hot && d < 45 && !b.data.rig.head.under) { mPoint(r.F, r.M.hd * 16, 0, -0.1, b.data.rig.head.len * 0.8, _q); fx('dust', _q.x, _q.y, _q.z, 'none', 0.55); }
}
