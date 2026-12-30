// =============================================================================
// strays/figure.js: one animal on the screen. One mesh, one ink line and one small mesh for the eyes; every frame its spine, tail and legs are
// laid along bent lines (skin), and every paw stays where it was put down until it steps.
//   const f = makeFigure(who)          f.root goes into the scene
//   f.update(dt, P, o)                 P from placeAt (rules.js); o: { look: { x, y, z, w } | null, floor(x, z, y): height under a paw, t: seconds }
//   f.happy(n) · f.mouth(sec) · f.head (world place of its head)
// =============================================================================
import * as THREE from 'three';
import { toonMat, outlineMat } from '../../../../rendering/toon.js';
import { COATS } from './coat.js';
import { bodyOf } from './bodies.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, k) => a + (b - a) * k, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), ease = (k) => k * k * (3 - 2 * k);
const M = 28, _c = new THREE.Color();

// ---------------------------------------------------------------- lines and skins
/** 12 numbers for each of M + 1 places along a line of points: place, side, up, along. */
function frames(P, sx, sy, sz, out) {
  const n = P.length - 1; let X = [sx, sy, sz];
  for (let q = 0; q <= M; q++) {
    const f = Math.min(n - 1e-6, q / M * n), i = Math.floor(f), k = f - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)], k2 = k * k, k3 = k2 * k, o = q * 12, T = [0, 0, 0];
    for (let j = 0; j < 3; j++) { out[o + j] = 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3); T[j] = 0.5 * ((c[j] - a[j]) + 2 * (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k + 3 * (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k2); }
    let l = Math.hypot(T[0], T[1], T[2]); if (l < 1e-6) { T[0] = c[0] - b[0]; T[1] = c[1] - b[1]; T[2] = c[2] - b[2]; l = Math.hypot(T[0], T[1], T[2]) || 1; } T[0] /= l; T[1] /= l; T[2] /= l;
    const w = X[0] * T[0] + X[1] * T[1] + X[2] * T[2]; X = [X[0] - T[0] * w, X[1] - T[1] * w, X[2] - T[2] * w]; l = Math.hypot(X[0], X[1], X[2]) || 1; X[0] /= l; X[1] /= l; X[2] /= l;
    out[o + 3] = X[0]; out[o + 4] = X[1]; out[o + 5] = X[2]; out[o + 6] = T[1] * X[2] - T[2] * X[1]; out[o + 7] = T[2] * X[0] - T[0] * X[2]; out[o + 8] = T[0] * X[1] - T[1] * X[0]; out[o + 9] = T[0]; out[o + 10] = T[1]; out[o + 11] = T[2];
  }
  return out;
}
const _f = new Float64Array(12);
function frameAt(F, u, o = _f) { const f = clamp(u, 0, 1) * M, i = Math.min(M - 1, Math.floor(f)), k = f - i; for (let j = 0; j < 12; j++) o[j] = F[i * 12 + j] * (1 - k) + F[i * 12 + 12 + j] * k; return o; }

/** Chunks from bodies.js as one geometry whose corners know which chunk they belong to. */
function build(chunks) {
  const P = [], N = [], C = [], ix = [], list = [];
  for (const c of chunks) {
    const seen = new Map(), from = P.length / 3, U = [], F = c.bend ? frames(c.line, 1, 0, 0, new Float64Array((M + 1) * 12)) : null;
    for (const [a, b, d, hex] of c.tris) { _c.set(hex); for (const v of [a, b, d]) {
      const key = v[0].toFixed(5) + v[1].toFixed(5) + v[2].toFixed(5) + hex + v[3].toFixed(2) + v[4].toFixed(2) + (F ? v[6].toFixed(4) : ''); let i = seen.get(key);
      if (i === undefined) {
        i = P.length / 3; seen.set(key, i); C.push(_c.r, _c.g, _c.b);
        if (F) { const f = frameAt(F, v[6]), x = v[0] - f[0], y = v[1] - f[1], z = v[2] - f[2]; U.push(v[6]); P.push(x * f[3] + y * f[4] + z * f[5], x * f[6] + y * f[7] + z * f[8], x * f[9] + y * f[10] + z * f[11]); N.push(v[3] * f[3] + v[4] * f[4] + v[5] * f[5], v[3] * f[6] + v[4] * f[7] + v[5] * f[8], v[3] * f[9] + v[4] * f[10] + v[5] * f[11]); }
        else { P.push(v[0], v[1], v[2]); N.push(v[3], v[4], v[5]); }
      }
      ix.push(i);
    } }
    list.push({ ...c, tris: null, from, to: P.length / 3, U: F ? Float32Array.from(U) : null });
  }
  const g = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array(P), 3), nor = new THREE.BufferAttribute(new Float32Array(N), 3); pos.setUsage(THREE.DynamicDrawUsage); nor.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', pos); g.setAttribute('normal', nor); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.4, 0), 1.6);
  return { g, list, P: Float32Array.from(P), N: Float32Array.from(N), pos, nor };
}
/** Lay a bent chunk along its line; fat widens it. */
function bend(S, c, F, fat = 1) {
  const { P, N } = S, p = S.pos.array, n = S.nor.array;
  for (let i = c.from; i < c.to; i++) {
    const f = Math.min(M - 1e-6, c.U[i - c.from] * M), q = f | 0, k = f - q, h = 1 - k, a = q * 12, b = a + 12, j = i * 3, x = P[j] * fat, y = P[j + 1] * fat, z = P[j + 2], u = N[j], v = N[j + 1], w = N[j + 2];
    for (let e = 0; e < 3; e++) { const X = F[a + 3 + e] * h + F[b + 3 + e] * k, Y = F[a + 6 + e] * h + F[b + 6 + e] * k, Z = F[a + 9 + e] * h + F[b + 9 + e] * k; p[j + e] = F[a + e] * h + F[b + e] * k + X * x + Y * y + Z * z; n[j + e] = X * u + Y * v + Z * w; }
  }
}
/** Put a stiff chunk where frame f (place, side, up, along) is. */
function stiff(S, c, f, s = 1) {
  const { P, N } = S, p = S.pos.array, n = S.nor.array;
  for (let i = c.from; i < c.to; i++) { const j = i * 3, x = P[j] * s, y = P[j + 1] * s, z = P[j + 2] * s, u = N[j], v = N[j + 1], w = N[j + 2]; for (let e = 0; e < 3; e++) { p[j + e] = f[e] + f[3 + e] * x + f[6 + e] * y + f[9 + e] * z; n[j + e] = f[3 + e] * u + f[6 + e] * v + f[9 + e] * w; } }
}
/** A frame turned by yaw (to the left), pitch (nose down) and roll, in the axes of `of` or the animal's own. */
function turned(x, y, z, yaw, pitch, roll, of = null) {
  const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch), e = Math.cos(roll), g = Math.sin(roll), Z = [b * c, -d, a * c], X0 = [a, 0, -b], Y0 = [b * d, c, a * d], X = X0.map((v, i) => v * e + Y0[i] * g), Y = Y0.map((v, i) => v * e - X0[i] * g);
  if (!of) return [x, y, z, ...X, ...Y, ...Z]; const w = (v) => [0, 1, 2].map((i) => of[3 + i] * v[0] + of[6 + i] * v[1] + of[9 + i] * v[2]), o = w([x, y, z]); return [of[0] + o[0], of[1] + o[1], of[2] + o[2], ...w(X), ...w(Y), ...w(Z)];
}

// ---------------------------------------------------------------- how they hold themselves
// hy, cy: hips and chest, share of standing height · z: body forward · np, hp: neck up, nose down · hw, hr: head turned, tilted · ar: back up · cu: curled round
// tb, tc, ts: tail up at the root, more with every joint, to the side · f*, h*: paws of the front and hind legs, z and x · ff, hf: lower leg flat · mo: mouth · ey: eyes shut · er: ears back · wa: wag · lk: looks at you
const STAND = [{ hy: 1, cy: 1.02, z: 0, np: 1.24, hp: 0.0, hw: 0, hr: 0, ar: 0, cu: 0, tb: 0.22, tc: 0.08, ts: 0, fz: 0.225, fx: 0.082, hz: -0.27, hx: 0.085, ff: 0, hf: 0, mo: 0.12, ey: 0, er: 0, wa: 0.25, lk: 1, fat: 1 },
  { hy: 1, cy: 1, z: 0, np: 0.72, hp: 0.02, hw: 0, hr: 0, ar: 0, cu: 0, tb: 0.35, tc: 0.13, ts: 0, fz: 0.14, fx: 0.045, hz: -0.165, hx: 0.052, ff: 0, hf: 0, mo: 0, ey: 0, er: 0, wa: 0.08, lk: 0.3, fat: 1 }];
const POSE = [{
  walk: { np: 1.22, tb: 0.27, tc: 0.09, wa: 0.22, mo: 0.15, lk: 0.4 }, turn: { np: 1.22, mo: 0.1, lk: 0.2 }, stand: {}, wag: { wa: 1, mo: 0.6, np: 1.24 },
  sit: { hy: 0.37, cy: 1.02, np: 1.36, tb: 0.1, tc: 0.12, fz: 0.19, fx: 0.06, hz: 0.05, hx: 0.12, hf: 1, mo: 0.25, wa: 0.3 }, lie: { hy: 0.3, cy: 0.35, np: 1.18, tb: 0.02, tc: 0.03, ts: 0.5, fz: 0.47, fx: 0.095, hz: -0.07, hx: 0.145, ff: 1, hf: 1, mo: 0.45, wa: 0.1 },
  sleep: { hy: 0.28, cy: 0.28, cu: 3.2, np: -0.12, hp: 0.1, hw: 0.85, tb: 0, tc: 0, ts: -1.3, fz: 0.24, fx: 0.06, hz: -0.05, hx: 0.1, ff: 1, hf: 1, mo: 0, ey: 1, wa: 0, lk: 0, er: 0.3 },
  bow: { hy: 1.02, cy: 0.44, np: 1.05, fz: 0.45, fx: 0.11, ff: 1, tb: 1.2, wa: 1, mo: 0.8 }, stretch: { hy: 1.02, cy: 0.46, np: 0.75, fz: 0.47, ff: 1, ey: 0.8, mo: 1, wa: 0.1, lk: 0 }, sniff: { np: -0.62, hp: 0.75, tb: 0.9, wa: 0.5, mo: 0, lk: 0, cy: 0.94 },
  bark: { np: 1.0, hp: -0.12, hz: -0.32, hx: 0.11, fz: 0.27, fx: 0.11, cy: 0.97, tb: 1.0, wa: 0.15, lk: 0, er: -0.3 }, scratch: { hy: 0.38, cy: 0.93, np: 1.05, hw: -0.35, hr: 0.45, hz: 0.05, hx: 0.12, hf: 1, tb: 0.05, tc: 0.1, ey: 0.75, mo: 0.4, lk: 0 },
  sad: { hy: 0.3, cy: 0.34, np: 0.12, hp: 0.1, hw: 0.75, tb: -0.05, tc: 0, ts: -0.3, fz: 0.47, ff: 1, hz: -0.07, hx: 0.14, hf: 1, er: 1, mo: 0, wa: 0, lk: 0, ey: 0.25 },
  stroke: { np: 1.05, hp: -0.22, hr: 0.22, ey: 0.95, er: 0.55, wa: 1.2, mo: 0.6, lk: 0 }, stroke2: { hy: 0.37, cy: 0.96, np: 1.25, hp: -0.4, hr: 0.3, fz: 0.2, hz: 0.05, hx: 0.125, hf: 1, tb: 0.1, tc: 0.15, ey: 1, er: 0.7, wa: 1.3, mo: 1, lk: 0 },
  eat: { np: -0.5, hp: 0.7, wa: 0.9, lk: 0, cy: 0.95 }, wind: { hy: 0.7, cy: 0.68, np: 1.1, lk: 0 }, air: { np: 0.75, tb: 0.9, lk: 0, er: 0.5 }, land: { hy: 0.86, cy: 0.74, np: 0.9, lk: 0 }, run: { np: 0.74, tb: 0.5, tc: 0.2, mo: 0.8, er: 0.6, lk: 0 },
}, {
  walk: { tb: 1.05, tc: 0.1, wa: 0.12, lk: 0.1, np: 0.62 }, turn: { tb: 0.5 }, stand: {}, sit: { hy: 0.36, cy: 1.06, np: 1.2, tb: 0, tc: 0, ts: 1.9, fz: 0.125, fx: 0.03, hz: 0.02, hx: 0.075, hf: 1, lk: 0.15 },
  nap: { hy: 0.3, cy: 0.3, cu: 3.5, np: -0.15, hp: 0.12, hw: 0.95, tb: 0, tc: 0, ts: -1.5, fz: 0.15, fx: 0.035, hz: -0.03, hx: 0.06, ff: 1, hf: 1, ey: 1, wa: 0, lk: 0 }, loaf: { hy: 0.34, cy: 0.37, np: 0.95, tb: 0, tc: 0, ts: 2.1, fz: 0.17, fx: 0.03, hz: -0.07, hx: 0.07, ff: 1, hf: 1, ey: 0.62, lk: 0 },
  stretch: { hy: 1.12, cy: 0.42, np: 0.75, hp: -0.2, fz: 0.29, fx: 0.055, ff: 1, tb: 1.15, tc: 0.12, ey: 1, mo: 1, lk: 0 }, groom: { hy: 0.37, cy: 0.98, np: 0.75, hp: 0.62, hw: 0.32, hr: 0.2, tb: 0, tc: 0, ts: 1.9, fz: 0.125, fx: 0.035, hz: 0.02, hx: 0.075, hf: 1, ey: 0.85, lk: 0 },
  arch: { hy: 1.18, cy: 1.1, ar: 0.085, np: 0.35, hp: 0.1, hr: 0.15, tb: 1.45, tc: 0.02, fz: 0.1, hz: -0.11, er: 1, mo: 1, fat: 1.7, lk: 0 }, swat: { hy: 0.8, cy: 1.08, np: 0.7, hp: 0.25, er: 0.9, tb: 0.5, ts: 0.6, lk: 0 },
  stalk: { hy: 0.68, cy: 0.52, np: 0.3, hp: 0.0, tb: -0.1, tc: 0.03, wa: 0.7, fz: 0.18, hz: -0.12, ff: 0.6, hf: 0.6, lk: 0 }, bat: { hy: 0.5, cy: 1.35, np: 1.1, hp: -0.3, hz: -0.02, hx: 0.075, hf: 0.9, tb: 0.05, ts: 0.6, lk: 0 },
  rub: { np: 0.72, hp: -0.15, hr: 0.5, hw: 0.35, tb: 1.35, tc: 0.13, ey: 0.95, ar: 0.02, lk: 0 }, stroke: { hy: 0.42, cy: 1.06, np: 1.1, hp: -0.42, hr: 0.28, tb: 0.1, ts: 1.3, fz: 0.125, fx: 0.035, hz: 0.01, hx: 0.075, hf: 1, ey: 1, er: 0.25, lk: 0 },
  enough: { hy: 0.5, cy: 1, np: 0.9, hw: 0.7, er: 1, tb: 0.15, ts: 0.6, wa: 1.6, hz: 0, hx: 0.075, hf: 0.9, lk: 0 }, eat: { hy: 0.62, cy: 0.62, np: -0.3, hp: 0.55, ts: 0.6, tb: 0, lk: 0 }, wind: { hy: 0.56, cy: 0.52, np: 1.0, hp: -0.25, tb: 0.1, wa: 0.6, lk: 0 },
  air: { np: 0.55, tb: 0.35, tc: 0.02, lk: 0 }, land: { hy: 0.92, cy: 0.66, np: 0.8, tb: 0.8, lk: 0 }, run: { np: 0.42, tb: 0.25, tc: 0.06, er: 0.4, lk: 0 },
}];
const KEYS = Object.keys(STAND[0]);
const GAIT = { walk: [0.64, [0.25, 0.75, 0, 0.5]], trot: [0.5, [0, 0.5, 0.5, 0]], run: [0.34, [0.5, 0.62, 0, 0.1]] };

export function makeFigure(id) {
  const who = id ? 1 : 0, coat = COATS[id], B = bodyOf(who, coat), b = B.bones, skin = build(B.chunks), face = build(B.plain), size = coat.size, G1 = b.gauge;
  const root = new THREE.Group(), mesh = new THREE.Mesh(skin.g, toonMat('#ffffff', { vertexColors: true })), ink = new THREE.Mesh(skin.g, outlineMat(b.ink)), eyes = new THREE.Mesh(face.g, mesh.material);
  mesh.castShadow = true; for (const m of [mesh, ink, eyes]) { m.frustumCulled = false; root.add(m); } ink.userData.isOutline = true; ink.raycast = () => {}; root.scale.setScalar(size); root.name = ['Kaya', 'Toro', 'Ellie', 'Momo'][id];
  const S = { ...STAND[who] }, F = { body: new Float64Array((M + 1) * 12), tail: new Float64Array((M + 1) * 12), leg: new Float64Array((M + 1) * 12) }, line = B.chunks[0].line;
  const len = []; for (let i = 1; i < line.length; i++) len.push(Math.hypot(line[i][1] - line[i - 1][1], line[i][2] - line[i - 1][2]));
  const feet = [0, 1, 2, 3].map((i) => ({ i, x: NaN, y: 0, z: 0, yaw: 0, up: 0, w: 1, fx: 0, fy: 0, fz: 0, fw: 0, T: 0.18, go: false })), at = { x: 0, y: 0, z: 0, yaw: 0 }, head = new THREE.Vector3();
  let phase = 0, gait = 'walk', t = Math.random() * 9, blink = 2, joy = 0, talk = 0, lookYaw = 0, lookUp = 0, gh = 0, gf = 0, wagT = 0, seen = false;

  function wants(P) { let a = P.act; if (a === 'stroke' && who && P.n > 3) a = 'enough'; if (a === 'stroke' && !who && P.n > 1) a = 'stroke2'; if (a === 'walk' && P.v > (who ? 3.4 : 3.8)) a = 'run'; return [a, POSE[who][a] || {}]; }
  /** Where a paw belongs when it stands: in the world. */
  function home(f, o) { const hind = f.i > 1, s = f.i % 2 ? -1 : 1, lx = s * (hind ? S.hx : S.fx), lz = (hind ? S.hz : S.fz) + S.z, c = Math.cos(at.yaw), n = Math.sin(at.yaw); o.x = at.x + (lx * c + lz * n) * size; o.z = at.z + (-lx * n + lz * c) * size; return o; }
  const H = { x: 0, z: 0 };
  function step(dt, P, act, floor) {
    const air = P.act === 'air', fast = P.v > 0.08 || P.act === 'turn', v = P.act === 'turn' ? 0.55 * G1 : P.v, [s0, s1, s2] = b.stride, stride = Math.min(s2, s0 + s1 * v) * size; gait = v > (who ? 3.4 : 3.8) ? 'run' : v > (who ? 1.25 : 1.6) ? 'trot' : 'walk';
    const [duty, off] = GAIT[gait]; if (fast && !air) phase = (phase + v * dt / stride) % 1; const dx = Math.sin(at.yaw), dz = Math.cos(at.yaw), busy = feet.filter((f) => f.go).length; let started = 0;
    for (const f of feet) {
      home(f, H); if (!Number.isFinite(f.x)) { f.x = H.x; f.z = H.z; f.y = floor(H.x, H.z, at.y); f.yaw = at.yaw; }
      if (air) {                                             // hind legs push off and trail, front legs reach; then the other way round
        const k = P.k, hind = f.i > 1, ahead = (hind ? mix(-0.62, 0.35, ease(k)) : mix(0.2, 0.55, ease(Math.min(1, k * 1.4)))) * b.back, low = (hind ? mix(0.06, 0.42, Math.sin(Math.min(1, k * 1.2) * Math.PI)) : mix(0.5, 0.05, ease(clamp(k * 1.5 - 0.5, 0, 1)))) * b.back;
        const e = 1 - Math.exp(-dt * 22); f.x += (H.x + dx * ahead * size - f.x) * e + P.v * dx * dt * (1 - e); f.z += (H.z + dz * ahead * size - f.z) * e + P.v * dz * dt * (1 - e); f.y += (at.y + low * size - f.y) * Math.min(1, e * 1.6); f.up = 0; f.go = false; f.w = 1; f.yaw = at.yaw; f.air = true; continue;
      }
      if (f.air) { f.air = false; f.y = floor(f.x, f.z, at.y); f.x = mix(f.x, H.x, 0.7); f.z = mix(f.z, H.z, 0.7); f.yaw = at.yaw; }
      if (fast) {
        const q = (phase + off[f.i]) % 1, w = q < duty ? -1 : (q - duty) / (1 - duty);
        if (w < 0) { if (f.go) { f.go = false; f.up = 0; } if (Math.hypot(H.x - f.x, H.z - f.z) > stride * 0.8 + 0.1) { f.x = H.x; f.z = H.z; f.y = floor(H.x, H.z, at.y); f.yaw = at.yaw; } continue; }
        if (!f.go) { f.go = true; f.fx = f.x; f.fz = f.z; f.fy = f.y; f.fw = f.yaw; } const lead = P.act === 'turn' ? 0 : ((1 - w) * (1 - duty) + duty * 0.5) * stride, tx = H.x + dx * lead, tz = H.z + dz * lead, e = ease(w);
        f.x = mix(f.fx, tx, e); f.z = mix(f.fz, tz, e); f.y = mix(f.fy, floor(tx, tz, at.y), e); f.yaw = f.fw + wrap(at.yaw - f.fw) * e; f.up = Math.sin(Math.PI * Math.min(1, w * 1.05)) * (gait === 'run' ? 0.2 : gait === 'trot' ? 0.17 : who ? 0.12 : 0.16) * b.back; f.w = w; continue;
      }
      const far = Math.hypot(H.x - f.x, H.z - f.z);           // standing: a paw that is out of place takes one small step
      if (!f.go) { f.up = 0; if (far > 0.035 * size && busy + started < 2 && !(started && Math.abs(started - 1 - f.i) !== 3)) { f.go = true; started = f.i + 1; f.w = 0; f.fx = f.x; f.fz = f.z; f.fy = f.y; f.fw = f.yaw; f.T = 0.15 + Math.min(0.12, far * 0.3); } continue; }
      if (f.w >= 1) f.w = 0; f.w = Math.min(1, f.w + dt / f.T); const e = ease(f.w); f.x = mix(f.fx, H.x, e); f.z = mix(f.fz, H.z, e); f.y = mix(f.fy, floor(H.x, H.z, at.y), e); f.yaw = f.fw + wrap(at.yaw - f.fw) * e; f.up = Math.sin(Math.PI * f.w) * Math.min(0.09, 0.03 + far * 0.3) * b.back * 2; if (f.w >= 1) { f.go = false; f.up = 0; }
    }
  }
  /** Two bones from a to c with the joint towards `pole`. */
  function joint(a, c, l1, l2, pole) {
    let dx = c[0] - a[0], dy = c[1] - a[1], dz = c[2] - a[2], d = Math.hypot(dx, dy, dz) || 1e-5; const D = clamp(d, Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3); dx /= d; dy /= d; dz /= d; const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), w = pole[0] * dx + pole[1] * dy + pole[2] * dz; let px = pole[0] - dx * w, py = pole[1] - dy * w, pz = pole[2] - dz * w; const l = Math.hypot(px, py, pz) || 1; px /= l; py /= l; pz /= l; void d;
    return [a[0] + dx * x + px * h, a[1] + dy * x + py * h, a[2] + dz * x + pz * h];
  }

  function draw(P, act) {
    const wave = Math.sin(phase * TAU), wave2 = Math.sin(phase * 2 * TAU), moving = P.v > 0.08 && P.act === 'walk', amp = moving ? (gait === 'run' ? 0.05 : gait === 'trot' ? (who ? 0.026 : 0.018) : 0.012) * b.back * 2 : 0, breath = Math.sin(t * (S.ey > 0.8 ? 1.5 : who ? 2.1 : S.mo > 0.4 ? 9 : 2.6)) * 0.006 * b.back * 2;
    let hy = b.back * S.hy + gh, cy = b.back * S.cy + gf + breath, arch = S.ar, tilt = 0; if (moving) { if (gait === 'run') { hy += wave * amp; cy -= wave * amp * 0.8; arch += Math.cos(phase * TAU) * 0.05 * b.back; } else { hy += wave2 * amp; cy += Math.sin(phase * 2 * TAU + 0.8) * amp; } }
    if (P.act === 'air') { const p = clamp(Math.atan2(P.vy, Math.max(1.2, P.v)), -0.75, 0.9); tilt = p; cy += Math.sin(p) * b.D * 0.5; hy -= Math.sin(p) * b.D * 0.5; }
    if (act === 'scratch') { hy += 0.004 * Math.sin(t * 38); } if (act === 'stalk') S.sway = Math.sin(t * 13) * 0.016 * clamp((P.k - 0.7) * 3, 0, 1); else S.sway = act === 'wag' || (S.wa > 0.8 && !who) ? Math.sin(wagT) * 0.016 : 0; if (act === 'bark') { const k = (P.k * 1.55) % 1; cy += k < 0.2 ? Math.sin(k * 5 * Math.PI) * 0.035 : 0; }
    // ---- spine, from the chest backwards
    const cz = b.D / 2 + S.z, p = Math.asin(clamp((cy - hy) / b.D, -0.95, 0.95)), pts = []; let x = 0, y = cy, z = cz; pts[4] = [x, y, z];
    for (let i = 3; i >= 0; i--) { const l = len[i], h = S.cu * ((i + 0.5) / 4 - 0.5) - S.cu * 0.5 * (i === 0 ? 0.25 : 0), q = i === 0 ? p * 0.6 - (S.hy < 0.6 && S.cy > 0.8 ? 0.35 : 0) : p; x -= Math.sin(h) * Math.cos(q) * l; y -= Math.sin(q) * l; z -= Math.cos(h) * Math.cos(q) * l; pts[i] = [x, y, z]; }
    pts[2][1] += arch; pts[3][1] += arch * 0.8; pts[1][1] += arch * 0.25; for (let i = 0; i < 3; i++) pts[i][0] += S.sway * (3 - i) / 2;
    const hc = S.cu * 0.5, hw = S.hw + lookYaw, n1 = hc + hw * 0.3, n2 = hc + hw * 0.55, a1 = mix(p, S.np, 0.45), nod = moving ? -wave2 * 0.03 : 0, a2 = S.np + nod + lookUp * 0.35; const L4 = len[4], L5 = len[5];
    pts[5] = [pts[4][0] + Math.sin(n1) * Math.cos(a1) * L4, pts[4][1] + Math.sin(a1) * L4, pts[4][2] + Math.cos(n1) * Math.cos(a1) * L4]; pts[6] = [pts[5][0] + Math.sin(n2) * Math.cos(a2) * L5, pts[5][1] + Math.sin(a2) * L5, pts[5][2] + Math.cos(n2) * Math.cos(a2) * L5];
    if (S.cu > 0.05) { let mx = 0, mz = 0; for (const q of pts) { mx += q[0] / 7; mz += q[2] / 7; } const k = Math.min(1, S.cu); for (const q of pts) { q[0] -= mx * k; q[2] -= mz * k; } }
    for (const q of pts) q[1] = Math.max(q[1], 0.05 * b.back * 2 + Math.min(gh, gf)); const h0 = -S.cu * 0.6; frames(pts, Math.cos(h0), 0, -Math.sin(h0), F.body);
    // ---- head
    const jolt = act === 'bark' ? Math.max(0, Math.sin(((P.k * 1.55) % 1) * 5 * Math.PI) * (((P.k * 1.55) % 1) < 0.2 ? 1 : 0)) : 0, lick = act === 'groom' ? Math.sin(t * 7) : 0, chew = act === 'eat' ? Math.sin(t * 13) : 0;
    const hp = S.hp - lookUp * 0.65 - jolt * 0.25 + lick * 0.09 + chew * 0.05 + (act === 'sniff' ? Math.sin(t * 5) * 0.05 : 0) + (act === 'stroke' || act === 'stroke2' ? Math.sin(t * 3.4) * 0.07 : 0), yaw = hc + hw + (act === 'sniff' ? Math.sin(t * 1.9) * 0.3 : 0), roll = S.hr + (joy > 0 ? Math.sin(t * 8) * 0.1 : 0) + (S.tiltHead || 0);
    const R0 = turned(0, 0, 0, yaw, hp, roll), hx0 = pts[6][0], hy0 = pts[6][1], hz0 = pts[6][2], hb = b.head, hd = [hx0, hy0, hz0].map((v, i) => v + R0[6 + i] * hb[1] + R0[9 + i] * hb[2]); if (hd[1] < (who ? 0.085 : 0.115) + gf) hd[1] = (who ? 0.085 : 0.115) + gf; const HF = [...hd, ...R0.slice(3)];
    const open = clamp(S.mo * (who ? 0.5 : 0.24) + jolt * 0.5 + Math.abs(chew) * 0.18 + (talk > 0 ? 0.28 : 0) + (!who && S.mo > 0.4 ? Math.sin(t * 9) * 0.03 : 0), 0, 0.75), JF = turned(b.jaw[0], b.jaw[1], b.jaw[2], 0, open, 0, HF);
    const flick = Math.sin(t * 0.9) > 0.97 ? Math.sin(t * 40) * 0.16 : 0, bob = !who && moving ? wave2 * 0.12 : 0, ear = [0, 1].map((i) => { const s = i ? -1 : 1, e = b.ears[i]; return turned(e[0], e[1], e[2], s * (0.25 + S.er * 0.55), -0.05 - S.er * 0.75 + bob + (i ? flick : 0), -s * (0.24 + S.er * 0.38) , HF); });
    // ---- tail
    const rump = frameAt(F.body, 0.01), hb0 = Math.atan2(rump[9], rump[11]), tp = [], nT = B.chunks.find((c) => c.bend === 'tail').line.length; let tx = rump[0] + rump[6] * 0.01, ty = rump[1] + rump[7] * 0.015, tz = rump[2]; const wa = S.wa * (who ? 0.35 : 0.42) + (joy > 0 && !who ? 0.3 : 0), low = (who ? 0.03 : 0.06) + gh;
    for (let i = 0; i < nT; i++) { tp.push([tx, Math.max(ty, low), tz]); const e = S.tb + tilt * -0.4 + S.tc * i + (who ? Math.sin(t * 1.3 - i * 0.7) * 0.05 : 0), side = S.ts * (i + 0.6) / nT * 1.25 + Math.sin(wagT - i * 0.45) * wa * (0.5 + i / nT) + (who ? Math.sin(t * 0.8 - i * 0.6) * 0.09 : 0), h = hb0 + Math.PI + side; tx += Math.sin(h) * Math.cos(e) * b.tail; ty += Math.sin(e) * b.tail; tz += Math.cos(h) * Math.cos(e) * b.tail; }
    frames(tp, Math.cos(hb0 + Math.PI), 0, -Math.sin(hb0 + Math.PI), F.tail);
    // ---- legs
    const c = Math.cos(at.yaw), n = Math.sin(at.yaw), CH = frameAt(F.body, 4 / 6 - 0.02, new Float64Array(12)), HI = frameAt(F.body, 1 / 6 + 0.015, new Float64Array(12)), legF = [], pawF = [];
    for (const f of feet) {
      const hind = f.i > 1, s = f.i % 2 ? -1 : 1, X = hind ? HI : CH, w = (hind ? b.hipW : b.w) * s, down = hind ? b.haunch : b.shoulder, a = [X[0] + X[3] * w + X[6] * down, X[1] + X[4] * w + X[7] * down, X[2] + X[5] * w + X[8] * down];
      const gx = (f.x - at.x) / size, gz = (f.z - at.z) / size; let q = [gx * c - gz * n, (f.y - at.y) / size + f.up, gx * n + gz * c], fp = f.go || f.air ? (hind ? 0.55 : 0.4) * Math.sin(Math.PI * clamp(f.w, 0, 1)) + (f.air ? 0.7 : 0) : 0;
      if (S.cu > 0.3) { const k = Math.min(1, S.cu - 0.3); q = [mix(q[0], X[0] + X[9] * (hind ? 0.14 : 0.1) * G1 + X[3] * w, k), q[1], mix(q[2], X[2] + X[11] * (hind ? 0.14 : 0.1) * G1 + X[5] * w, k)]; }
      if (act === 'scratch' && f.i === 3) { q = [HF[0] - 0.12, HF[1] - 0.1 + Math.sin(t * 38) * 0.03, HF[2] - 0.05 + Math.cos(t * 38) * 0.025]; q[0] = Math.max(q[0], -0.2); fp = -0.6; }
      if (who && f.i === 0) { if (act === 'groom') { q = [HF[0] + HF[9] * 0.115 + 0.012, HF[1] + HF[10] * 0.115 - 0.05 + lick * 0.012, HF[2] + HF[11] * 0.115 + 0.012]; fp = -1.1; } else if (act === 'swat' || act === 'enough') { const k = clamp((P.k - (act === 'swat' ? 0.1 : 0.25)) / 0.5, 0, 1), hit = k < 0.55 ? ease(k / 0.55) : 1 - ease((k - 0.55) / 0.45), y0 = Math.sin(k * Math.PI); q = [q[0] * (1 - hit * 0.7), q[1] + y0 * 0.24, q[2] + hit * 0.2]; fp = -0.9 * y0; } }
      if (who && act === 'bat' && !hind) { const k = Math.sin(P.k * 15 + (s > 0 ? 0 : Math.PI)); q = [q[0] * 0.8, X[1] + 0.02 + k * 0.06, X[2] + 0.13 + 0.03 * k]; fp = -0.8; }
      const flat = hind ? S.hf : S.ff, fy = f.yaw - at.yaw, fw = S.cu > 0.3 ? Math.atan2(X[9], X[11]) : fy, bx = Math.sin(fw), bz = Math.cos(fw), up = (hind ? mix(0.135, 0.035, flat) : mix(0.055, 0.03, flat)) * 2 * b.back * (who ? 1.05 : 1), back = (hind ? mix(0.045, 0.14, flat) : mix(0.008, 0.1, flat)) * 2 * b.back, lift = fp > 0 ? fp * 0.05 : 0;
      const wr = [q[0] - bx * (back + lift), q[1] + up, q[2] - bz * (back + lift)], l = hind ? b.hind : b.front, k = joint(a, wr, l[0], l[1], hind ? [X[9] + X[3] * s * 0.35, 0.25 * flat, X[11] + X[5] * s * 0.35] : [-X[9] + X[3] * s * 0.25, 0, -X[11] + X[5] * s * 0.25]);
      legF.push([a, k, wr, [q[0], q[1] + 0.022 * 2 * b.back * 0.9, q[2]]]); pawF.push(turned(q[0], q[1], q[2], fw, fp, 0));
    }
    // ---- lay the skin
    const sides = [Math.cos(hc), 0, -Math.sin(hc)];
    for (const q of skin.list) {
      if (q.bend === 'body') bend(skin, q, F.body, 1); else if (q.bend === 'tail') bend(skin, q, F.tail, S.fat); else if (q.bend) { const i = +q.bend[3]; frames(legF[i], ...(i > 1 ? [HI[3], HI[4], HI[5]] : sides), F.leg); bend(skin, q, F.leg); }
      else if (q.stiff === 'head') stiff(skin, q, HF); else if (q.stiff === 'jaw') stiff(skin, q, JF); else if (q.stiff === 'at') stiff(skin, q, frameAt(F.body, q.u)); else if (q.stiff[0] === 'e') stiff(skin, q, ear[+q.stiff[3]]); else stiff(skin, q, pawF[+q.stiff[3]]);
    }
    const shut = S.ey > 0.55 || blink < 0; for (const q of face.list) stiff(face, q, q.stiff === 'jaw' ? JF : HF, q.eye === undefined ? (q.tongue && open < 0.08 && !(act === 'groom' && lick > 0) ? 0.001 : 1) : (q.eye === 1) === !shut ? 1 : 0.001);
    skin.pos.needsUpdate = skin.nor.needsUpdate = face.pos.needsUpdate = face.nor.needsUpdate = true; root.position.set(at.x, at.y, at.z); root.rotation.y = at.yaw; head.set(hd[0], hd[1], hd[2]).multiplyScalar(size).applyAxisAngle(UP, at.yaw).add(root.position);
  }
  const _floor = (x, z, y) => y;
  return {
    root, head, feet, get gait() { return gait; },
    happy(n = 1.5) { joy = Math.max(joy, n); }, mouth(s) { talk = Math.max(talk, s); },
    /** Forget where the paws were (it was out of sight, or somewhere else). */
    place() { seen = false; },
    update(dt, P, { look = null, floor = _floor, skipDraw = false } = {}) {
      dt = Math.min(dt, 0.1); t += dt; const [act, W] = wants(P); if (seen && Math.hypot(P.x - at.x, P.z - at.z) > 3) seen = false;
      at.x = P.x; at.y = P.y; at.z = P.z; at.yaw = P.yaw; if (!seen) for (const f of feet) { f.x = NaN; f.go = false; }
      const quick = P.act === 'air' || P.act === 'land' || P.act === 'wind' || act === 'swat' || act === 'arch' ? 16 : act === 'run' ? 11 : act === 'sleep' || act === 'nap' || act === 'lie' || act === 'loaf' ? 3.4 : who ? 6.5 : 5, e = seen ? 1 - Math.exp(-dt * quick) : 1; for (const k of KEYS) S[k] += ((W[k] === undefined ? STAND[who][k] : W[k]) - S[k]) * e;
      wagT += dt * (who ? (S.wa > 0.5 ? 8 : 2.2) : 6 + 9 * Math.min(1.2, S.wa)); joy -= dt; talk -= dt; if ((blink -= dt) < -0.12) blink = 1.6 + Math.random() * 4;
      let ly = 0, lu = 0; if (look && S.lk > 0.05) { const dx = look.x - head.x, dy = look.y - head.y, dz = look.z - head.z, a = wrap(Math.atan2(dx, dz) - at.yaw); if (Math.abs(a) < 2.1) { ly = clamp(a, -1.15, 1.15) * S.lk * look.w; lu = clamp(Math.atan2(dy, Math.hypot(dx, dz)), -0.6, 0.75) * S.lk * look.w; } }
      const g = 1 - Math.exp(-dt * 5); lookYaw += (ly - lookYaw) * g; lookUp += (lu - lookUp) * g; S.tiltHead = !who && look && look.w > 0.9 && act === 'sit' ? Math.sin(t * 0.5) > 0.4 ? 0.28 : 0 : 0;
      step(dt, P, act, floor); const lev = (i, j) => (P.act === 'air' ? 0 : (feet[i].y + feet[j].y) / 2 - at.y) / size, k = seen ? 1 - Math.exp(-dt * 12) : 1; gf += (lev(0, 1) - gf) * k; gh += (lev(2, 3) - gh) * k; seen = true; if (!skipDraw) draw(P, act);
    },
    dispose() { skin.g.dispose(); face.g.dispose(); },
  };
}
const UP = new THREE.Vector3(0, 1, 0);
