// Veyrhowl — an original Lumenreach spirit beast for the character lab (drop-in replacement for beast.js).
// Lore: "It ran ahead of the first dawn, and has never learned how to stop."
// Parts: head = amber brow blades (snap off: a sealed third eye tears open), crest = the streaming mane (gutters to burnt
//        tatters and bares the howl core in its chest), tail = ribbon tails (two of three cut), legs = wind-anklets (it falls).
// The skin is one seamless skinned mesh polygonised once from a smooth-union anatomy field; mane, tails and
// streamers are verlet locks written in place into one buffer.
import * as THREE from 'three';
import { toonMat, softDotTexture } from '../../../../rendering/toon.js';

export const BEAST_NAME = 'Veyrhowl';
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };

// ------------------------------------------------------------------------------------------------ palette
const PAL = {
  calm: { coat: '#fbf6ff', dusk: '#43357f', mark: '#a35cf2', mA: '#33267a', mB: '#9d6cf0', mC: '#ffcbe0', gold: '#ffc247', eye: '#ffab1f', ink: '#241f3d', shade: '#b6aaf0' },
  rage: { coat: '#6d5272', dusk: '#260b26', mark: '#ff6a2a', mA: '#3d0a24', mB: '#ff3a34', mC: '#ffe07a', gold: '#ff8a2e', eye: '#ff2f1f', ink: '#1f0a20', shade: '#b58ac8' },
};

// ------------------------------------------------------------------------------------------------ rest skeleton (all bones unrotated)
const REST = {
  trunk: [0, 3.3, -0.2], pelvis: [0, 3.36, -1.2], spine: [0, 3.34, -0.4], chest: [0, 3.25, 0.5], neck1: [0, 3.62, 1.35], neck2: [0, 4.1, 1.92], head: [0, 4.52, 2.4],
  jaw: [0, 4.36, 2.6], ear: [0.2, 4.82, 2.5],
};
// leg joint chains, right side (+x is the beast's left; mirrored by sign)
const FL = { hip: [0.46, 2.95, 1.22], knee: [0.52, 2.16, 0.74], hock: [0.5, 1.12, 0.98], ankle: [0.5, 0.3, 0.92], bend: -1 };
const HL = { hip: [0.4, 3.2, -1.5], knee: [0.52, 2.28, -0.92], hock: [0.5, 1.22, -1.98], ankle: [0.5, 0.3, -1.74], bend: 1 };
const BONES = ['pelvis', 'spine', 'chest', 'neck1', 'neck2', 'head', 'jaw', 'earL', 'earR'];
const LEGS = ['FL', 'FR', 'HL', 'HR'];
for (const l of LEGS) for (const s of ['U', 'L', 'M', 'T']) BONES.push(l + s);
const BI = {}; BONES.forEach((n, i) => { BI[n] = i; });

// ------------------------------------------------------------------------------------------------ anatomy field
// prim: bone, a, ra, b, rb, blend k, x-flatten
function prim(bone, a, ra, b, rb, k, sx = 1) {
  const bx = (b[0] - a[0]), by = b[1] - a[1], bz = b[2] - a[2]; const l2 = bx * bx + by * by + bz * bz, rr = ra - rb;
  return { bone, ax: a[0], ay: a[1], az: a[2], bx, by, bz, l2, il2: 1 / l2, rr, a2: l2 - rr * rr, ra, rb, k, isx: 1 / sx };
}
function dPrim(q, x, y, z) {
  const px = (x - q.ax) * q.isx, py = y - q.ay, pz = z - q.az; const yy = px * q.bx + py * q.by + pz * q.bz, zz = yy - q.l2;
  const ex = px * q.l2 - q.bx * yy, ey = py * q.l2 - q.by * yy, ez = pz * q.l2 - q.bz * yy; const x2 = ex * ex + ey * ey + ez * ez;
  const y2 = yy * yy * q.l2, z2 = zz * zz * q.l2, k = Math.sign(q.rr) * q.rr * q.rr * x2;
  if (Math.sign(zz) * q.a2 * z2 > k) return Math.sqrt(x2 + z2) * q.il2 - q.rb;
  if (Math.sign(yy) * q.a2 * y2 < k) return Math.sqrt(x2 + y2) * q.il2 - q.ra;
  return (Math.sqrt(x2 * q.a2 * q.il2) + yy * q.rr) * q.il2 - q.ra;
}
function field(prims, cuts = []) {
  return (x, y, z) => { x = Math.abs(x); let d = 1e3;
    for (let i = 0; i < prims.length; i++) { const q = prims[i], e = dPrim(q, x, y, z), k = q.k; const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * 0.25; }
    for (let i = 0; i < cuts.length; i++) { const q = cuts[i], e = -dPrim(q, x, y, z), k = q.k; const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.max(d, e) + h * h * k * 0.25; }
    return d; };
}
function legPrims(L, f, front) {
  const { hip, knee, hock, ankle } = L; const z = ankle[2], x = ankle[0]; const out = front ? [
    prim('chest', [0.40, 3.62, 0.72], 0.24, [0.47, 2.95, 1.2], 0.33, 0.3, 0.8),
    prim(f + 'U', hip, 0.34, knee, 0.185, 0.24, 0.8), prim(f + 'L', knee, 0.2, hock, 0.112, 0.14, 0.9),
  ] : [
    prim(f + 'U', [0.36, 3.24, -1.55], 0.5, [0.48, 2.5, -1.05], 0.3, 0.34, 0.66), prim(f + 'U', [0.46, 2.75, -1.3], 0.33, knee, 0.19, 0.2, 0.75),
    prim(f + 'L', knee, 0.21, [0.51, 1.7, -1.5], 0.15, 0.16, 0.9), prim(f + 'L', [0.51, 1.8, -1.42], 0.15, hock, 0.1, 0.12),
  ];
  out.push(prim(f + 'M', hock, 0.118, ankle, 0.098, 0.1), prim(f + 'T', [x, 0.2, z + 0.03], 0.135, [x, 0.14, z + 0.24], 0.13, 0.12));
  for (const o of [-0.13, -0.045, 0.045, 0.13]) out.push(prim(f + 'T', [x + o, 0.12, z + 0.26], 0.085, [x + o * 1.15, 0.085, z + 0.42 - Math.abs(o) * 0.5], 0.068, 0.045));
  return out;
}
const bodyPrims = [
  prim('chest', [0, 3.12, 1.25], 0.66, [0, 3.14, 0.25], 0.70, 0.3, 0.72), prim('chest', [0, 2.72, 1.2], 0.36, [0, 2.7, 0.3], 0.42, 0.4, 0.62),
  prim('chest', [0, 3.74, 0.75], 0.22, [0, 3.72, 0.1], 0.2, 0.4, 0.8), prim('spine', [0, 3.22, 0.3], 0.62, [0, 3.44, -0.95], 0.42, 0.35, 0.74),
  prim('pelvis', [0, 3.46, -0.95], 0.42, [0, 3.34, -1.8], 0.38, 0.35, 0.85), prim('pelvis', [0, 3.42, -1.8], 0.28, [0, 3.44, -2.15], 0.15, 0.25),
  prim('neck1', [0, 3.42, 1.25], 0.56, [0, 4.05, 1.92], 0.36, 0.4, 0.78), prim('neck2', [0, 4.05, 1.9], 0.36, [0, 4.5, 2.42], 0.27, 0.2, 0.84),
  ...legPrims(FL, 'F', true), ...legPrims(HL, 'H', false),
];
const bodySDF = field(bodyPrims);
// head, local space: origin at the skull base, +z along the muzzle
const headPrims = [
  prim('head', [0, 0.11, 0.04], 0.33, [0, 0.13, 0.36], 0.25, 0.1, 1.02), prim('head', [0, 0.085, 0.50], 0.150, [0, -0.02, 1.24], 0.070, 0.16, 0.92),
  prim('head', [0, -0.05, 0.42], 0.165, [0, -0.085, 1.2], 0.080, 0.12, 0.95), prim('head', [0, 0.010, 1.285], 0.042, [0, -0.012, 1.315], 0.030, 0.04, 1.35),
  prim('head', [0.23, -0.04, 0.16], 0.14, [0.07, -0.07, 0.88], 0.070, 0.14), prim('head', [0.25, -0.12, 0.02], 0.16, [0.17, -0.12, 0.38], 0.09, 0.16),
  prim('head', [0.070, 0.165, 0.72], 0.045, [0.285, 0.330, 0.30], 0.080, 0.08), // brow ridge, angled down to the muzzle
];
const headSDF = field(headPrims, [prim('head', [0.215, 0.09, 0.74], 0.085, [0.385, 0.18, 0.44], 0.105, 0.08)]);
const jawPrims = [prim('jaw', [0, -0.185, 0.2], 0.11, [0, -0.185, 1.16], 0.058, 0.1, 1.15), prim('jaw', [0.13, -0.17, 0.12], 0.08, [0.035, -0.175, 1.08], 0.05, 0.1)];
const jawSDF = field(jawPrims);

const _g = V(0, 0, 0);
function grad(f, x, y, z, e = 0.006) { _g.set(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)); const l = _g.length() || 1; _g.multiplyScalar(1 / l); return l / (2 * e); }
// naive surface nets with the vertices snapped back onto the true surface
function surfaceNets(f, min, max, h) {
  const nx = Math.ceil((max[0] - min[0]) / h) + 1, ny = Math.ceil((max[1] - min[1]) / h) + 1, nz = Math.ceil((max[2] - min[2]) / h) + 1;
  const S = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) S[id(i, j, k)] = f(min[0] + i * h, min[1] + j * h, min[2] + k * h);
  const vid = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
  const C = []; for (let c = 0; c < 8; c++) C.push([c & 1, (c >> 1) & 1, (c >> 2) & 1]);
  const E = []; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) { const x = a ^ b; if (x === 1 || x === 2 || x === 4) E.push([a, b]); }
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let c = 0; c < 8; c++) if (S[id(i + C[c][0], j + C[c][1], k + C[c][2])] < 0) m |= 1 << c; if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of E) { if (((m >> a) & 1) === ((m >> b) & 1)) continue; const A = C[a], B = C[b]; const sa = S[id(i + A[0], j + A[1], k + A[2])], sb = S[id(i + B[0], j + B[1], k + B[2])]; const t = sa / (sa - sb);
      x += A[0] + (B[0] - A[0]) * t; y += A[1] + (B[1] - A[1]) * t; z += A[2] + (B[2] - A[2]) * t; n++; }
    let px = min[0] + (i + x / n) * h, py = min[1] + (j + y / n) * h, pz = min[2] + (k + z / n) * h;
    for (let r = 0; r < 3; r++) { const l = grad(f, px, py, pz); const d = clamp(f(px, py, pz) / Math.max(l, 0.3), -h * 0.5, h * 0.5); px -= _g.x * d; py -= _g.y * d; pz -= _g.z * d; }
    vid[id(i, j, k)] = pos.length / 3; pos.push(px, py, pz);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const s = S[id(i, j, k)] < 0;
    if (s !== (S[id(i + 1, j, k)] < 0)) quad(vid[id(i, j - 1, k - 1)], vid[id(i, j, k - 1)], vid[id(i, j, k)], vid[id(i, j - 1, k)], !s);
    if (s !== (S[id(i, j + 1, k)] < 0)) quad(vid[id(i - 1, j, k - 1)], vid[id(i - 1, j, k)], vid[id(i, j, k)], vid[id(i, j, k - 1)], !s);
    if (s !== (S[id(i, j, k + 1)] < 0)) quad(vid[id(i - 1, j - 1, k)], vid[id(i, j - 1, k)], vid[id(i, j, k)], vid[id(i - 1, j, k)], !s); }
  return { pos, idx };
}

// ------------------------------------------------------------------------------------------------ mask atlas: R glow marking, G dusk fur, B ink linework
// left half = side view of the body in its rest pose; right half = head unrolled (u = angle from the top, v = along the muzzle)
const BZ0 = -2.9, BZ1 = 3.1, BY0 = -0.1, BY1 = 5.0;
const bodyUV = (y, z) => [clamp((z - BZ0) / (BZ1 - BZ0), 0.01, 0.99) * 0.5, clamp((y - BY0) / (BY1 - BY0), 0.01, 0.99)];
const headAxisY = (z) => lerp(0.09, -0.06, clamp(z / 1.3, 0, 1));
const headUV = (x, y, z) => [0.5 + 0.5 * clamp(Math.atan2(Math.abs(x), y - headAxisY(z)) / Math.PI, 0.004, 0.996), clamp((z + 0.35) / 1.9, 0.01, 0.99)];
function paintMask() {
  const W = 2048, Hh = 1024, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, W, Hh);
  c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
  const bp = ([z, y]) => [(z - BZ0) / (BZ1 - BZ0) * W * 0.5, (1 - (y - BY0) / (BY1 - BY0)) * Hh];
  const hp = ([a, z]) => [W * 0.5 + a / 180 * W * 0.5, (1 - (z + 0.35) / 1.9) * Hh];
  // tapered brush stroke through points (Catmull-Rom), width swells in the middle
  const brush = (map, pts, w, color, taper = 1) => { const P = pts.map(map), n = 46, L = [], R = [];
    const at = (t) => { const s = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i; const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      const q = (k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * f + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f * f + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * f * f * f); return [q(0), q(1)]; };
    for (let i = 0; i <= n; i++) { const t = i / n, a = at(t), b = at(Math.min(1, t + 0.01)), o = at(Math.max(0, t - 0.01)); let dx = b[0] - o[0], dy = b[1] - o[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const ww = w * Math.pow(Math.sin(Math.PI * Math.pow(t, taper) * 0.98 + 0.02), 0.8) * 0.5; L.push([a[0] - dy * ww, a[1] + dx * ww]); R.push([a[0] + dy * ww, a[1] - dx * ww]); }
    c.fillStyle = color; c.beginPath(); L.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); R.reverse().forEach((p) => c.lineTo(p[0], p[1])); c.closePath(); c.fill(); };
  const RD = '#f00', BL = '#00f';
  c.save(); c.beginPath(); c.rect(0, 0, W / 2, Hh); c.clip();
  // dusk stockings with a torn, flame-like upper edge
  const stocking = (pts) => { c.fillStyle = '#0f0'; c.beginPath(); pts.forEach((p, i) => { const q = bp(p); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.closePath(); c.fill(); };
  const torn = (z0, z1, yLo, yHi, n, lean) => { const a = [[z0, -0.1]]; for (let i = 0; i <= n; i++) { const t = i / n, z = lerp(z0, z1, t); a.push([z + (i % 2 ? lean : 0), i % 2 ? yHi - Math.abs(t - 0.45) * 0.7 : yLo]); } a.push([z1, -0.1]); return a; };
  stocking(torn(0.35, 1.7, 1.45, 2.15, 9, -0.05)); stocking(torn(-2.7, -0.55, 1.35, 1.95, 11, 0.06));
  // soft dusk along the spine and tail root
  const g = c.createLinearGradient(0, bp([0, 4.02])[1], 0, bp([0, 3.5])[1]); g.addColorStop(0, 'rgba(0,255,0,.55)'); g.addColorStop(1, 'rgba(0,255,0,0)'); c.fillStyle = g; c.fillRect(0, 0, bp([1.3, 0])[0], bp([0, 3.5])[1]);
  const g2 = c.createLinearGradient(bp([-2.2, 0])[0], 0, bp([-1.7, 0])[0], 0); g2.addColorStop(0, 'rgba(0,255,0,.6)'); g2.addColorStop(1, 'rgba(0,255,0,0)'); c.fillStyle = g2; c.fillRect(0, 0, bp([-1.7, 0])[0], bp([0, 3])[1]);
  // flowing glow lines: shoulder current, flank wave, haunch spiral, leg streams
  brush(bp, [[1.75, 3.45], [1.25, 3.0], [0.75, 3.05], [0.55, 3.45], [0.85, 3.65], [1.1, 3.42]], 20, RD, 0.8);
  brush(bp, [[1.35, 2.75], [0.9, 2.72], [0.3, 3.0], [-0.35, 3.32], [-0.95, 3.4], [-1.45, 3.62]], 17, RD, 1.1);
  brush(bp, [[0.75, 2.6], [0.2, 2.76], [-0.3, 3.04], [-0.75, 3.14]], 10, RD);
  brush(bp, [[-0.95, 2.35], [-1.0, 2.85], [-1.35, 3.2], [-1.78, 3.1], [-1.82, 2.72], [-1.5, 2.6], [-1.36, 2.82]], 20, RD, 0.9);
  brush(bp, [[-1.1, 2.1], [-1.3, 2.5], [-1.62, 2.42]], 10, RD);
  brush(bp, [[1.18, 2.7], [1.0, 2.35], [0.78, 1.9], [0.88, 1.4], [0.98, 1.0], [0.92, 0.5]], 13, RD, 0.8);
  brush(bp, [[-1.06, 2.12], [-1.42, 1.82], [-1.82, 1.42], [-1.93, 1.02], [-1.8, 0.45]], 12, RD, 0.8);
  // star nodes strung along the glow lines
  const star = (map, p, r) => { const q = map(p); c.fillStyle = RD; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, k = i % 4 === 0 ? r : i % 2 === 0 ? r * 0.5 : r * 0.24; c.lineTo(q[0] + Math.sin(a) * k, q[1] - Math.cos(a) * k); } c.closePath(); c.fill(); };
  for (const [z, y, r] of [[1.32, 2.98, 24], [0.52, 3.5, 30], [-0.35, 3.32, 26], [-0.02, 2.88, 17], [-1.45, 3.66, 22], [-1.8, 3.02, 28], [-1.36, 2.86, 18], [0.84, 1.62, 17], [-1.62, 1.62, 16], [-0.78, 3.14, 15], [0.2, 3.62, 14], [-0.95, 2.72, 14]]) star(bp, [z, y], r);
  // ink fur ticks
  const tick = (z, y, s, a) => { for (let i = 0; i < 3; i++) { const o = i * 0.11 * s; brush(bp, [[z - o * 0.6, y - o], [z - 0.1 * s - o * 0.6, y - 0.05 * s - o + a * 0.05], [z - 0.24 * s - o * 0.6, y - 0.02 * s - o + a * 0.12]], 5, BL); } };
  tick(0.1, 3.4, 0.9, 1); tick(-0.5, 3.0, 0.8, 1); tick(-1.05, 3.12, 0.7, 1);
  c.restore();
  // --- head ---
  c.save(); c.beginPath(); c.rect(W / 2, 0, W / 2, Hh); c.clip();
  // dusk blaze sweeping from the eye back to the ear, and a dusk muzzle ridge
  brush(hp, [[62, 0.86], [58, 0.6], [50, 0.35], [40, 0.05], [30, -0.2]], 150, '#0f0', 0.8);
  brush(hp, [[0, 1.42], [0, 1.0], [0, 0.72], [0, 0.4]], 110, '#0f0', 0.5);
  // glowing brow line, cheek stream, tear line, muzzle strokes
  brush(hp, [[14, 0.92], [20, 0.62], [16, 0.3], [6, 0.02], [0, -0.3]], 26, RD, 0.9);
  brush(hp, [[84, 0.70], [100, 0.45], [104, 0.2], [90, -0.05], [74, -0.25]], 30, RD, 0.9);
  brush(hp, [[98, 0.74], [116, 0.52], [122, 0.25]], 16, RD);
  brush(hp, [[62, 1.2], [70, 1.02], [84, 0.88]], 14, RD);
  brush(hp, [[88, 0.92], [80, 0.80], [79, 0.66], [84, 0.5]], 60, '#0f0', 0.8); // dark kohl under the eye, drawn down toward the jaw
  star(hp, [100, 0.47], 24); star(hp, [20, 0.28], 18);
  { c.fillStyle = BL; const q = hp([0, 1.235]), e = hp([96, 1.275]), t = hp([110, 1.31]); c.beginPath(); c.moveTo(q[0] - 9, q[1]); c.quadraticCurveTo(hp([60, 0])[0], hp([0, 1.225])[1], e[0], e[1]); c.quadraticCurveTo(t[0] + 40, t[1], t[0] - 10, 0); c.lineTo(q[0] - 9, 0); c.closePath(); c.fill(); }
  for (const [a, z] of [[92, 1.18], [104, 1.24], [100, 1.1]]) { const q = hp([a, z]); c.fillStyle = BL; c.beginPath(); c.arc(q[0], q[1], 5, 0, 7); c.fill(); }
  c.restore();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 4; return tex;
}

// ------------------------------------------------------------------------------------------------ geometry assembly (cached: a respawn costs nothing)
let CACHE = null;
class Geo {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.si = []; this.sw = []; this.i = []; this.w = []; this.m = []; this.ink = 1; this.mo = 0; this.gold = 0; this.core = 0; }
  get count() { return this.p.length / 3; }
  vert(x, y, z, nx, ny, nz, u, v, col, si, sw) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.uv.push(u, v); this.c.push(col.r, col.g, col.b); this.w.push(this.ink); this.m.push(this.mo, this.gold, this.core); this.si.push(si[0], si[1], si[2], si[3]); this.sw.push(sw[0], sw[1], sw[2], sw[3]); }
  build() { const g = new THREE.BufferGeometry(); const f = (a, s) => new THREE.BufferAttribute(new Float32Array(a), s); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('uv', f(this.uv, 2)); g.setAttribute('color', f(this.c, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(this.si), 4)); g.setAttribute('skinWeight', f(this.sw, 4)); g.setAttribute('aW', f(this.w, 1)); g.setAttribute('aM', f(this.m, 3)); g.setIndex(this.i); return g; }
}
const WHITE = new THREE.Color('#fff'), INKC = new THREE.Color('#2b2547'), MOUTH = new THREE.Color('#7d2350'), TOOTH = new THREE.Color('#fffaf0'), CLAW = new THREE.Color('#3a3560'), EARIN = new THREE.Color('#d9a7d8');
function skinAt(x, y, z) { // weights from the same primitives that shaped the surface
  const ax = Math.abs(x), W = {}; let dm = 1e9; const ds = bodyPrims.map((q) => { const d = dPrim(q, ax, y, z); if (d < dm) dm = d; return d; });
  bodyPrims.forEach((q, i) => { const w = Math.exp(-(ds[i] - dm) * 13); if (w > (W[q.bone] || 0)) W[q.bone] = w; });
  const side = x >= 0 ? 'L' : 'R'; const e = Object.entries(W).map(([b, w]) => [/^[FH][ULMT]$/.test(b) ? b[0] + side + b[1] : b, w]).sort((a, b) => b[1] - a[1]).slice(0, 4); while (e.length < 4) e.push(['pelvis', 0]);
  const s = e.reduce((a, b) => a + b[1], 0); return [e.map((q) => BI[q[0]]), e.map((q) => q[1] / s)];
}
const CORE = V(0, 3.2, 1.9);
const RIGID = (b) => [[BI[b], 0, 0, 0], [1, 0, 0, 0]];
const _t = V(0, 0, 0), _s = V(0, 0, 0), _u = V(0, 0, 0), _a = V(0, 0, 0), _b = V(0, 0, 0);
// tapered lens-section blade through a quadratic curve; blendN mixes the lens normal with a base normal so fur sits in the coat
function blade(G, p0, p1, p2, w, th, up, skin, uvf, col, { rings = 7, sides = 6, prof = (t) => Math.pow(1 - t, 0.9) * (0.75 + 0.75 * Math.min(t * 3, 1) * (1 - t * 0.5)), blendN = null, bn = 0, gold = false } = {}) {
  const base = G.count, fur = !!blendN;
  for (let i = 0; i <= rings; i++) { const t = i / rings, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; const x = p0.x * a + p1.x * b + p2.x * c, y = p0.y * a + p1.y * b + p2.y * c, z = p0.z * a + p1.z * b + p2.z * c;
    _t.set((p1.x - p0.x) * (1 - t) + (p2.x - p1.x) * t, (p1.y - p0.y) * (1 - t) + (p2.y - p1.y) * t, (p1.z - p0.z) * (1 - t) + (p2.z - p1.z) * t).normalize(); _s.crossVectors(up, _t).normalize(); _u.crossVectors(_t, _s);
    const ww = Math.max(0.0015, w * prof(t)), tt = ww * th; G.ink = fur ? smooth(0.2, 0.55, t) * (1 - 0.6 * smooth(0.65, 1, t)) : 1; G.gold = gold ? 0.5 + 0.5 * t : col === WHITE || col === CLAW ? 0 : 0.1; // 0.1 = own colour, never tinted by the coat
    for (let j = 0; j < sides; j++) { const q = j / sides * Math.PI * 2, cs = Math.cos(q), sn = Math.sin(q); _a.copy(_s).multiplyScalar(cs * tt).addScaledVector(_u, sn * ww).normalize(); if (blendN) _a.lerp(blendN, bn * (1 - t * 0.6)).normalize();
      const X = x + _s.x * cs * ww + _u.x * sn * tt, Y = y + _s.y * cs * ww + _u.y * sn * tt, Z = z + _s.z * cs * ww + _u.z * sn * tt; const uv = uvf(X, Y, Z, t); G.vert(X, Y, Z, _a.x, _a.y, _a.z, uv[0], uv[1], col, skin[0], skin[1]); } }
  G.ink = 1; G.gold = 0;
  for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { const a = base + i * sides + j, b = base + i * sides + (j + 1) % sides, c = a + sides, d = b + sides; G.i.push(a, b, c, b, d, c); }
}
function project(f, o, d, out) { out.copy(o); for (let i = 0; i < 60; i++) { const s = f(out.x, out.y, out.z); if (s < 0.001) break; out.addScaledVector(d, Math.max(s * 0.7, 0.002)); } return out; }

function buildAll() {
  if (CACHE) return CACHE;
  const G = new Geo(), HO = REST.head;
  // body skin
  { const m = surfaceNets(bodySDF, [-1.0, -0.06, -2.55], [1.0, 4.95, 2.85], 0.096), b0 = G.count;
    for (let i = 0; i < m.pos.length; i += 3) { const x = m.pos[i], y = m.pos[i + 1], z = m.pos[i + 2]; grad(bodySDF, x, y, z, 0.012); const nx = _g.x, ny = _g.y, nz = _g.z, s = skinAt(x, y, z), uv = bodyUV(y, z); G.vert(x, y, z, nx, ny, nz, uv[0], uv[1], WHITE, s[0], s[1]); }
    for (const i of m.idx) G.i.push(i + b0); }
  // head and jaw
  const col = new THREE.Color();
  for (const [sdf, bone, mn, mx] of [[headSDF, 'head', [-0.48, -0.36, -0.36], [0.48, 0.48, 1.44]], [jawSDF, 'jaw', [-0.3, -0.36, -0.02], [0.3, -0.02, 1.36]]]) {
    const m = surfaceNets(sdf, mn, mx, 0.034), b0 = G.count, s = RIGID(bone);
    for (let i = 0; i < m.pos.length; i += 3) { const x = m.pos[i], y = m.pos[i + 1], z = m.pos[i + 2]; grad(sdf, x, y, z, 0.01); const uv = headUV(x, y, z); col.copy(WHITE);
      const c1 = (v) => clamp(0.5 + v, 0, 1); G.mo = bone === 'head' ? Math.min(c1((-_g.y - 0.62) * 2.2), c1((z - 0.3) * 7), c1((1.19 - z) * 9), c1((0.135 - Math.abs(x)) * 12)) : Math.min(c1((_g.y - 0.62) * 2.2), c1((z - 0.25) * 7), c1((1.15 - z) * 9));
      G.vert(x + HO[0], y + HO[1], z + HO[2], _g.x, _g.y, _g.z, uv[0], uv[1], col, s[0], s[1]); }
    G.mo = 0; for (const i of m.idx) G.i.push(i + b0); }
  const plain = (gv, r = 0) => () => [0.5 + 0.001, 0.5]; const hs = RIGID('head'), js = RIGID('jaw');
  const HV = (x, y, z) => V(x + HO[0], y + HO[1], z + HO[2]); const huv = (x, y, z) => headUV(x - HO[0], y - HO[1], z - HO[2]);
  const whiteUV = () => [0.985, 0.97]; void plain;
  for (const sx of [-1, 1]) {
    // teeth: long upper canine, small premolars, lower canine
    blade(G, HV(sx * 0.082, -0.10, 1.10), HV(sx * 0.108, -0.22, 1.15), HV(sx * 0.094, -0.33, 1.08), 0.033, 0.8, V(0, 0, 1), hs, whiteUV, TOOTH, { rings: 5, sides: 6, prof: (t) => Math.pow(1 - t, 0.7) });
    blade(G, HV(sx * 0.055, -0.17, 1.07), HV(sx * 0.06, -0.09, 1.09), HV(sx * 0.058, 0.0, 1.05), 0.024, 0.8, V(0, 0, 1), js, whiteUV, TOOTH, { rings: 5, sides: 6, prof: (t) => Math.pow(1 - t, 0.7) });
    for (let i = 0; i < 4; i++) { const z = 0.98 - i * 0.12, x = 0.085 + i * 0.012; blade(G, HV(sx * x, -0.13, z), HV(sx * x, -0.17, z), HV(sx * x, -0.205, z - 0.02), 0.024, 0.5, V(1, 0, 0), hs, whiteUV, TOOTH, { rings: 3, sides: 5, prof: (t) => 1 - t }); }
    // cheek ruff: layered swept tufts
    for (const [a, z, L, w, dy, dx] of [[80, 0.10, 0.62, 0.11, 0.30, 1.0], [96, 0.16, 0.78, 0.125, 0.02, 1.05], [112, 0.18, 0.84, 0.13, -0.30, 0.95], [128, 0.20, 0.80, 0.12, -0.62, 0.72], [146, 0.24, 0.66, 0.11, -0.86, 0.42], [104, 0.00, 0.80, 0.13, -0.14, 1.0], [122, 0.02, 0.78, 0.13, -0.50, 0.8]]) {
      const r = a / 180 * Math.PI, d = V(-Math.sin(r) * sx, -Math.cos(r), 0), o = V(Math.sin(r) * sx * 0.6, headAxisY(z) + Math.cos(r) * 0.6, z); project(headSDF, o, d, _b); grad(headSDF, _b.x, _b.y, _b.z); const n = _g.clone();
      const p0 = _b.clone().addScaledVector(n, -0.04), p1 = p0.clone().add(V(sx * dx * L * 0.42, dy * L * 0.30, -0.20 * L)).addScaledVector(n, 0.05), p2 = p0.clone().add(V(sx * dx * L * 0.78, dy * L * 0.95, -0.62 * L)); const h = HV(0, 0, 0);
      blade(G, p0.add(h), p1.add(h), p2.add(h), w, 0.34, n, hs, huv, WHITE, { rings: 8, blendN: n, bn: 0.55, prof: (t) => Math.pow(1 - t, 0.95) * (0.7 + 0.9 * Math.min(t * 3, 1) * (1 - t * 0.5)) }); }
    // ear: tall cupped leaf
    { const base = HV(sx * 0.17, 0.27, 0.10), b0 = G.count, s = RIGID(sx > 0 ? 'earL' : 'earR'); const nv = 12, nu = 8, axis = V(sx * 0.36, 0.9, -0.42).normalize(), sideV = V(sx * 0.62, -0.10, 0.62).normalize(), fr = V(0, 0, 0).crossVectors(axis, sideV).normalize().multiplyScalar(sx); sideV.crossVectors(fr, axis).multiplyScalar(sx).normalize();
      if (fr.z < 0) fr.negate();
      for (const face of [1, -1]) for (let i = 0; i <= nv; i++) { const t = i / nv, L = 1.06, w = 0.225 * Math.pow(1 - t, 0.72) * (0.86 + 0.75 * t * (1 - t) * 2) + 0.001, bend = t * t * 0.26;
        for (let j = 0; j <= nu; j++) { const u = j / nu * 2 - 1, cup = (1 - u * u) * w * 0.95, thick = (1 - u * u) * 0.045 * (1 - t * 0.6) + 0.006; G.ink = 1 - smooth(0.7, 1, t) * 0.75; const p = _b.copy(base).addScaledVector(axis, t * L).addScaledVector(sideV, u * w).addScaledVector(fr, -bend - cup + face * thick);
          _a.copy(fr).multiplyScalar(face).addScaledVector(sideV, (face > 0 ? -1 : 1) * u * 0.75).normalize(); const inner = face > 0 && Math.abs(u) < 0.74; const tip = smooth(0.42, 0.62, t + (j % 2) * 0.07);
          G.vert(p.x, p.y, p.z, _a.x, _a.y, _a.z, 0.985, 0.97, inner ? EARIN : col.set('#ffffff').lerp(INKC.clone().set('#4c4f97'), tip), s[0], s[1]); } }
      const R = nu + 1; for (let f = 0; f < 2; f++) for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const a = b0 + f * (nv + 1) * R + i * R + j, b = a + 1, c = a + R, d = c + 1; const flip = (f === 0) === (sx > 0); if (flip) G.i.push(a, b, c, b, d, c); else G.i.push(a, c, b, b, c, d); }
      INKC.set('#2b2547'); G.ink = 1; }
  }
  // tongue
  blade(G, HV(0, -0.12, 0.3), HV(0, -0.055, 0.75), HV(0, -0.11, 1.08), 0.075, 0.28, V(0, 1, 0), js, whiteUV, new THREE.Color('#ee7f98'), { rings: 7, sides: 6, prof: (t) => Math.pow(Math.max(0, 1 - Math.pow(t, 5)), 0.5) });
  // chin tuft
  for (const sx of [-1, 0, 1]) blade(G, HV(sx * 0.05, -0.20, 0.86), HV(sx * 0.07, -0.31, 0.72), HV(sx * 0.09, -0.36, 0.46), 0.07, 0.5, V(0, 1, 0.2), js, huv, WHITE);
  // forelock between the ears
  for (const [x, L, y] of [[0, 0.5, 0.2], [0.09, 0.4, 0.16], [-0.09, 0.4, 0.16]]) blade(G, HV(x, 0.36, 0.28), HV(x * 1.5, 0.5, 0.1), HV(x * 2.4, 0.36 + y, 0.2 - L), 0.075, 0.5, V(0, 1, 0.3), hs, huv, WHITE);
  // coat tufts: position, direction of the tip, length, width
  const tufts = [];
  const T2 = (x, y, z, dx, dy, dz, L, w) => tufts.push([x, y, z, dx, dy, dz, L, w], [-x, y, z, -dx, dy, dz, L, w]), T1 = (...a) => tufts.push(a);
  T2(0.55, 2.2, 0.55, 0.15, -0.35, -1, 0.5, 0.11); T2(0.52, 2.38, 0.58, 0.2, -0.1, -1, 0.45, 0.11); T2(0.5, 1.95, 0.66, 0.1, -0.55, -0.8, 0.42, 0.09); T2(0.5, 1.6, 0.74, 0.05, -0.7, -0.6, 0.34, 0.07); T2(0.5, 1.3, 0.8, 0.05, -0.6, -0.8, 0.3, 0.06);
  T2(0.5, 1.32, -2.05, 0.05, 0.1, -1, 0.42, 0.09); T2(0.5, 1.15, -2.05, 0.05, -0.45, -0.9, 0.4, 0.08); T2(0.5, 0.95, -1.98, 0.05, -0.6, -0.7, 0.3, 0.06); T2(0.5, 1.6, -1.72, 0.1, -0.2, -1, 0.4, 0.09);
  T2(0.42, 2.95, -2.0, 0.12, -1, -0.42, 0.62, 0.15); T2(0.5, 2.7, -1.85, 0.15, -1, -0.5, 0.6, 0.15); T2(0.52, 2.42, -1.6, 0.12, -0.9, -0.62, 0.5, 0.12); T2(0.32, 3.2, -2.1, 0.1, -1, -0.45, 0.6, 0.14); T2(0.3, 2.75, -1.9, -0.1, -1, -0.45, 0.55, 0.14);
  T2(0.6, 2.9, 0.75, 0.3, -0.35, -0.9, 0.5, 0.13); T2(0.58, 2.65, 0.7, 0.3, -0.45, -0.8, 0.5, 0.13); T2(0.45, 2.45, 0.35, 0.1, -0.28, -1, 0.55, 0.15); T2(0.3, 2.4, 0.0, 0.05, -0.25, -1, 0.55, 0.15); T2(0.3, 2.6, -0.35, 0.05, -0.15, -1, 0.46, 0.12);
  for (let i = 0; i < 6; i++) T1((i % 2 - 0.5) * 0.16, 2.3 + (i > 3 ? (i - 3) * 0.13 : 0), 0.95 - i * 0.3, 0, -0.26, -1, 0.56 - i * 0.04, 0.17);
  for (let i = 0; i < 8; i++) T1((i % 2 - 0.5) * 0.12, 3.93 - i * 0.012, 0.55 - i * 0.33, 0, 0.2, -1, 0.5 - i * 0.015, 0.15);
  const c0 = V(0, 0, 0);
  for (const [x, y, z, dx, dy, dz, L, w] of tufts) { c0.set(x, y, z); for (let r = 0; r < 14; r++) { const l = grad(bodySDF, c0.x, c0.y, c0.z, 0.012); c0.addScaledVector(_g, -clamp(bodySDF(c0.x, c0.y, c0.z) / Math.max(l, 0.3), -0.2, 0.2)); } grad(bodySDF, c0.x, c0.y, c0.z, 0.012); const n = _g.clone(), d = V(dx, dy, dz).normalize(), sk = skinAt(c0.x, c0.y, c0.z), tuv = bodyUV(c0.y, c0.z);
    const p0 = c0.clone().addScaledVector(n, -0.07).addScaledVector(d, -0.12), p1 = p0.clone().addScaledVector(d, L * 0.7).addScaledVector(n, 0.07 * L + 0.06), p2 = p0.clone().addScaledVector(d, L * 1.3).addScaledVector(n, -0.03 * L);
    blade(G, p0, p1, p2, w * 1.55, 0.3, n, sk, () => tuv, WHITE, { blendN: n, bn: 0.92, sides: 5, prof: (t) => Math.pow(1 - t, 1.25) * (0.7 + 1.0 * Math.min(t * 3, 1)) }); }
  // dawn crescents: a ridge down the spine, a swept pair of scythes on each shoulder, and the howl core caged in the chest
  const X1 = V(1, 0, 0), gp = (t) => Math.pow(1 - t, 0.62) * (0.5 + 0.95 * Math.min(1, t * 3.2) * (1 - 0.35 * t));
  for (let i = 0; i < 7; i++) { const z = 0.42 - i * 0.37, k = [0.7, 1, 1.12, 1.05, 0.88, 0.7, 0.5][i], o = V(0, 4.6, z); project(bodySDF, o, V(0, -1, 0), _b); const c = _b.clone(), sk = skinAt(0, c.y - 0.05, c.z); blade(G, V(0, c.y - 0.1, c.z + 0.05), V(0, c.y + 0.42 * k, c.z - 0.06), V(0, c.y + 0.44 * k, c.z - 0.72 * k), 0.125 * k, 0.32, X1, sk, whiteUV, WHITE, { rings: 7, sides: 6, gold: true, prof: gp }); }
  for (const sx of [-1, 1]) for (const [a, b, c, w] of [[[0.40, 3.62, 0.85], [0.98, 4.35, 0.25], [1.42, 4.62, -1.55], 0.17], [[0.46, 3.40, 0.62], [0.98, 3.82, -0.05], [1.34, 3.82, -1.25], 0.12]]) blade(G, V(a[0] * sx, a[1], a[2]), V(b[0] * sx, b[1], b[2]), V(c[0] * sx, c[1], c[2]), w, 0.3, V(0.85 * sx, -0.5, 0.1), RIGID('chest'), whiteUV, WHITE, { rings: 11, sides: 8, gold: true, prof: gp });
  { project(bodySDF, V(0, 3.2, 2.9), V(0, 0, -1), _b); const z = _b.z; CORE.set(0, 3.2, z + 0.12); G.core = 1; blade(G, V(0, 3.62, z - 0.05), V(0, 3.2, z + 0.2), V(0, 2.74, z - 0.08), 0.2, 0.75, V(0, 0, 1), RIGID('chest'), whiteUV, WHITE, { rings: 8, sides: 8, prof: (t) => Math.pow(Math.sin(Math.PI * clamp(t * 0.96 + 0.02, 0, 1)), 0.8) }); G.core = 0;
    for (const sx of [-1, 1]) for (const [y, dy] of [[3.5, -0.1], [3.2, 0], [2.92, 0.1]]) blade(G, V(sx * 0.42, y, z - 0.3), V(sx * 0.36, y + dy * 0.4, z + 0.14), V(sx * 0.1, y + dy, z + 0.17), 0.055, 0.6, V(0, 0, 1), RIGID('chest'), whiteUV, WHITE, { rings: 6, sides: 6, gold: true }); }
  // claws
  for (const [L, f] of [[FL, 'F'], [HL, 'H']]) for (const sx of [-1, 1]) for (const o of [-0.13, -0.045, 0.045, 0.13]) { const x = sx * (L.ankle[0] + o * 1.15), z = L.ankle[2] + 0.44 - Math.abs(o) * 0.5; blade(G, V(x, 0.1, z), V(x, 0.12, z + 0.12), V(x, 0.0, z + 0.19), 0.036, 0.8, V(0, 1, 0), RIGID(f + (sx > 0 ? 'L' : 'R') + 'T'), whiteUV, CLAW, { rings: 4, sides: 6, prof: (t) => Math.pow(1 - t, 0.6) }); }
  const skin = G.build(), L = new Geo();
  { const m = surfaceNets(bodySDF, [-1.0, -0.06, -2.55], [1.0, 4.95, 2.85], 0.2), w = whiteUV(); for (let i = 0; i < m.pos.length; i += 3) { const x = m.pos[i], y = m.pos[i + 1], z = m.pos[i + 2]; grad(bodySDF, x, y, z, 0.012); const nx = _g.x, ny = _g.y, nz = _g.z, k = skinAt(x, y, z); L.vert(x, y, z, nx, ny, nz, w[0], w[1], WHITE, k[0], k[1]); } L.i.push(...m.idx);
    const h = surfaceNets(headSDF, [-0.48, -0.36, -0.36], [0.48, 0.48, 1.44], 0.09), b0 = L.count; for (let i = 0; i < h.pos.length; i += 3) { grad(headSDF, h.pos[i], h.pos[i + 1], h.pos[i + 2], 0.01); L.vert(h.pos[i], h.pos[i + 1] + HO[1], h.pos[i + 2] + HO[2], _g.x, _g.y, _g.z, w[0], w[1], WHITE, hs[0], hs[1]); } for (const i of h.idx) L.i.push(i + b0);
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, f = (i % 4) / 3, sn = Math.sin(a), cs = Math.cos(a), p0 = V(sn * 0.3, lerp(3.7, 4.5, f) + cs * 0.25, lerp(1.4, 2.3, f)); blade(L, p0, p0.clone().add(V(sn * 0.5, cs * 0.5, -0.8)), p0.clone().add(V(sn * 0.6, cs * 0.5 + 0.1, -2)), 0.24, 0.5, V(sn, cs, 0), RIGID(f > 0.4 ? 'neck2' : 'neck1'), whiteUV, WHITE, { rings: 5, sides: 5 }); }
    for (const x of [-1, 0, 1]) { const p0 = V(x * 0.1, 3.44, -2.0); blade(L, p0, V(x * 0.8, 4.0, -3.6), V(x * 1.5, 3.6, -6.2), 0.42, 0.5, V(x * 0.8, 0.5, 0.2), RIGID('pelvis'), whiteUV, WHITE, { rings: 8, sides: 5, prof: (t) => 1.1 * Math.sin(Math.PI * Math.pow(t, 0.8) * 0.96 + 0.1) }); }
    for (const sx of [-1, 1]) { const p0 = HV(sx * 0.2, 0.3, 0.1); blade(L, p0, p0.clone().add(V(sx * 0.2, 0.5, -0.15)), p0.clone().add(V(sx * 0.35, 0.95, -0.6)), 0.18, 0.4, V(sx, 0, 1), hs, whiteUV, WHITE, { rings: 4, sides: 5 }); } }
  const ghostG = L.build();
  // eyes: patches pressed onto the skull, both in one geometry; aSide mirrors the gaze
  const E = { p: [], uv: [], s: [], i: [] }, nu = 16, nv = 12;
  for (const sx of [-1, 1]) { const inn = V(0.118, 0.070, 0.76), out = V(0.315, 0.215, 0.36), ex = out.clone().sub(inn), hw = ex.length() * 0.5; ex.normalize(); const en = V(0.72, 0.26, 0.64); en.addScaledVector(ex, -en.dot(ex)).normalize(); const ey = V(0, 0, 0).crossVectors(ex, en).normalize(); if (ey.y < 0) ey.negate(); const c = inn.clone().add(out).multiplyScalar(0.5), b0 = E.p.length / 3, dn = en.clone().negate();
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu * 2.6 - 1.3, v = j / nv * 2.4 - 1.2; const o = c.clone().addScaledVector(ex, u * hw).addScaledVector(ey, v * hw * 0.68).addScaledVector(en, 0.2); project(headSDF, o, dn, _b); if (_b.distanceTo(o) > 0.36) _b.copy(o).addScaledVector(dn, 0.36); _b.addScaledVector(en, 0.012); E.p.push(_b.x * sx, _b.y, _b.z); E.uv.push(u, v); E.s.push(sx); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b0 + j * (nu + 1) + i, b = a + 1, d = a + nu + 1, e = d + 1; E.i.push(a, b, d, b, e, d); } }
  { const b0 = E.p.length / 3, dn = V(0, -0.93, -0.36).normalize(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu * 2.6 - 1.3, v = j / nv * 2.4 - 1.2; const o = V(v * 0.13, 0.62, 0.62 + u * 0.21).addScaledVector(dn, -0.05); project(headSDF, o, dn, _b); _b.addScaledVector(dn, -0.014); E.p.push(_b.x, _b.y, _b.z); E.uv.push(u, v); E.s.push(0); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b0 + j * (nu + 1) + i, b = a + 1, d = a + nu + 1, e = d + 1; E.i.push(a, b, d, b, e, d); } }
  const eyes = new THREE.BufferGeometry(); eyes.setAttribute('position', new THREE.Float32BufferAttribute(E.p, 3)); eyes.setAttribute('uv', new THREE.Float32BufferAttribute(E.uv, 2)); eyes.setAttribute('aSide', new THREE.Float32BufferAttribute(E.s, 1)); eyes.setIndex(E.i);
  // brow blades (whole + snapped) in head space; colours come from the gold uniform
  const mk = (k) => { const B = new Geo(), z = RIGID('head'), up = V(1, 0, 0);
    const add = (x, y, zz, dx, dy, dz, L, w, bow) => { const p0 = V(x, y, zz), d = V(dx, dy, dz).normalize(), l = L * k; blade(B, p0, p0.clone().addScaledVector(d, l * 0.55).add(V(0, bow * k, 0)), p0.clone().addScaledVector(d, l).add(V(0, 0, 0)), w, 0.34, V(sgn(x) * 0.9 + (x ? 0 : 1), 0.2, 0), z, (X, Y, Z, t) => [0, t], WHITE, { rings: 9, sides: 8, prof: (t) => (k < 1 ? (t > 0.72 ? 0.35 : 1) : 1) * Math.pow(1 - t, k < 1 ? 0.35 : 0.65) * (0.55 + 0.9 * Math.min(1, t * 3) * (1 - 0.4 * t)) }); }; const sgn = Math.sign;
    add(0, 0.27, 0.52, 0, 0.62, -0.8, 1.05, 0.085, 0.16); add(0.1, 0.29, 0.42, 0.28, 0.5, -0.85, 0.72, 0.062, 0.1); add(-0.1, 0.29, 0.42, -0.28, 0.5, -0.85, 0.72, 0.062, 0.1); void up; return B.build(); };
  CACHE = { skin, ghost: ghostG, eyes, blades: mk(1), stumps: mk(0.3), mask: paintMask() };
  return CACHE;
}

// ------------------------------------------------------------------------------------------------ materials
const RIMFIX = 0.55;
function coatMaterial(U, mask) {
  const m = toonMat('#ffffff', { map: mask, rim: RIMFIX, unique: true }); m.vertexColors = true; const base = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { base(sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'attribute vec3 aM; varying vec3 vM;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vM = aM;');
    sh.fragmentShader = 'varying vec3 vM; uniform vec3 uCoat,uDusk,uMark,uInk,uShade,uGold,uC,uB;uniform float uGlow,uTime,uFlash,uCore,uRage;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `vec4 mk = texture2D( map, vMapUv ); float gl = smoothstep( .3, .7, mk.r ); vec3 coat = mix( uCoat, uDusk, smoothstep( .06, .94, mk.g ) ); coat = mix( coat, uInk, smoothstep( .3, .8, mk.b ) * .96 ); coat = mix( coat, uMark, gl );
        float isG = step( .25, vM.y ), gt = clamp( vM.y * 2. - 1., 0., 1. ), isC = step( .5, vM.z ); vec3 gold = mix( uGold * vec3( .62, .42, .50 ), uGold, smoothstep( .02, .34, gt ) ); gold = mix( gold, uC, smoothstep( .80, .97, gt ) );
        float aa = fwidth( vM.x ) + .002; float mo = smoothstep( .5 - aa, .5 + aa, vM.x ), lip = smoothstep( .36 - aa, .36 + aa, vM.x );
        coat = mix( coat, uInk, lip ); coat = mix( coat, mix( vec3( .20, .025, .10 ), vec3( .52, .06, .17 ), smoothstep( .55, 1., vM.x ) ), mo ); coat = mix( coat, vec3( 1. ), step( .05, vM.y ) * ( 1. - isG ) ); coat = mix( coat, gold, isG ); coat = mix( coat, mix( uB, uC, .6 ), isC ); gl *= ( 1. - isG ) * ( 1. - isC ); diffuseColor.rgb *= coat;`)
      .replace('#include <emissivemap_fragment>', `float pulse = .72 + .28 * sin( uTime * 2.4 - vMapUv.x * 34. + vMapUv.y * 9. ); totalEmissiveRadiance += uMark * gl * uGlow * pulse + gold * isG * .16 + mix( uMark, uC, .45 ) * isC * uCore * ( .7 + .3 * sin( uTime * 5. ) );`)
      .replace('#include <opaque_fragment>', `
        #if NUM_DIR_LIGHTS > 0
        float nl = dot( normal, directionalLights[0].direction ); outgoingLight *= mix( uShade * 1.22, mix( vec3( 1.10, 1.10, 1.30 ), vec3( 1. ), smoothstep( .48, .52, nl ) ), clamp( smoothstep( -.02, .02, nl ) + gl + isC, 0., 1. ) );
        #endif
        outgoingLight = mix( outgoingLight, vec3( 1. ), uFlash );
        #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'veyr-coat2'; return m;
}
function lockMaterial(U) {
  const m = toonMat('#ffffff', { rim: 0.3, unique: true, side: THREE.DoubleSide }); m.defines.USE_UV = ''; const base = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { base(sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'attribute vec2 aS; varying vec2 vS;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vS = aS;');
    sh.fragmentShader = 'uniform vec3 uCoat,uDusk,uMark,uShade,uA,uB,uC,uGold;uniform float uGlow,uTime,uFlash,uMane,uGut; varying vec2 vS;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `
        float t = vUv.y, u = abs( vUv.x ), sd = vS.y; vec3 c; float em = 0.;
        float lick = .10 * sin( t * 9. - uTime * 3. + sd * 20. );
        if ( vS.x < .5 ) { // mane: indigo root, bright flame core, pale tips
          c = mix( uA, uB, smoothstep( .16, .50, t + ( sd - .5 ) * .26 ) ); c = mix( c, uC, smoothstep( .50, .92, t + lick * .5 ) );
          float core = step( u, ( .52 + lick ) * smoothstep( .12, .5, t ) * ( 1. - t * .35 ) ); vec3 hot = mix( uB, uC, smoothstep( .2, .75, t ) ) * 1.08; c = mix( c, hot, core * .72 );
          em = ( smoothstep( .25, 1., t ) * .30 + core * .16 ) * uMane; float ash = uGut * step( .02, uGut ); vec3 burnt = mix( uA * .55, uMark, smoothstep( .62 + lick, .80 + lick, t ) ); c = mix( c, burnt, ash ); em = mix( em, smoothstep( .7, 1., t ) * .8, ash );
        } else if ( vS.x < 1.5 ) { // tail ribbon: coat, then dusk, then lit tips with a glowing vein
          c = mix( uCoat, uB, smoothstep( .40, .62, t + lick * .5 + ( u - .5 ) * .22 ) ); c = mix( c, uC, smoothstep( .72, .95, t + lick * .3 ) );
          float vein = 1. - step( .13 + .05 * sin( t * 26. - uTime * 4. ), abs( vUv.x - .45 * sin( t * 11. + sd * 6. ) ) ); vein *= smoothstep( .08, .16, t ) * smoothstep( .98, .8, t ); c = mix( c, uMark, vein * .9 );
          em = vein * .55 * uGlow + smoothstep( .6, 1., t ) * .35;
        } else { c = mix( uGold, uC, smoothstep( .55, 1., t ) ); em = .35; }
        diffuseColor.rgb *= c;`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += c * em;')
      .replace('#include <opaque_fragment>', `
        #if NUM_DIR_LIGHTS > 0
        float nl = dot( normal, directionalLights[0].direction ); outgoingLight *= mix( uShade, vec3( 1. ), clamp( smoothstep( -.02, .02, nl ) + em, 0., 1. ) );
        #endif
        outgoingLight = mix( outgoingLight, vec3( 1. ), uFlash * .8 );
        #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'veyr-lock2'; return m;
}
function inkMaterial(U, w) { // inverted hull, line weight steady on screen
  const m = new THREE.MeshBasicMaterial({ side: THREE.BackSide });
  const uW = { value: 0.03 }; m.onBeforeCompile = (sh) => { sh.uniforms.uW = uW; sh.uniforms.uInk = U.uInk; sh.vertexShader = 'uniform float uW; attribute float aW;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize( normal ) * ( uW * aW - step( aW, .02 ) * .03 );');
    sh.fragmentShader = 'uniform vec3 uInk;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb = uInk;'); };
  m.customProgramCacheKey = () => 'veyr-ink';
  m.userData.fit = (center) => (r, s, cam) => { const d = cam.getWorldPosition(_a).distanceTo(center); uW.value = clamp(d * 0.0021 * w, 0.006 * w, 0.055 * w); }; return m;
}
const EYE_VS = 'attribute float aSide; varying vec2 vP; varying float vSd; void main(){ vP=uv; vSd=aSide; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const EYE_FS = `varying vec2 vP; varying float vSd; uniform vec3 uEye,uInk,uC; uniform vec2 uLook; uniform float uOpen,uTime,uFlash,uRage,uCrack;
void third(){ vec2 p=vP; if(uCrack<.01) discard; float ax=abs(p.x), jag=.10*sin(p.x*13.)+.07*sin(p.x*29.+1.); // sealed eye behind the split brow
  float lid=.62*uCrack*pow(max(0.,1.-ax*ax*1.25),.8); float ins=step(abs(p.y),lid); float seam=step(abs(p.y-jag*(1.-smoothstep(.0,.6,lid))),.10*(1.3-ax)+.0)*step(ax,1.28);
  float br=0.; for(int i=0;i<4;i++){ float f=float(i)*1.57+.6; vec2 d=vec2(cos(f),sin(f)); float t=dot(p,d); float o=dot(p,vec2(-d.y,d.x))+.07*sin(t*15.+f); br=max(br,step(.35,t)*step(t,1.15)*step(abs(o),.075*(1.2-t))); }
  float a=max(max(ins,step(abs(p.y),lid+.11)*step(.02,lid)*step(ax,.96)),max(seam,br)); if(a<.5) discard;
  vec3 col=uInk*.5; if(br>.5) col=uEye*1.2; if(ins>.5){ vec2 q=p-vec2(0.,-uLook.x*.9); float r=length(q*vec2(.8,1.)); col=mix(uEye*1.25,vec3(1.,.95,.7),smoothstep(.5,.1,r)); col=mix(col,uInk*.3,step(length(q*vec2(1.05,4.2)),.42)); }
  gl_FragColor=vec4(mix(col,vec3(1.),uFlash*.6),1.); }
void main(){ if(abs(vSd)<.5){ third(); } else { vec2 p=vP; float o=uOpen; float x=clamp(p.x,-1.,1.);
  float cap=pow(max(0.,1.-pow(abs(x),2.6)),.6); float yu=(o*(.08+.56*(x*.5+.5))-.02)*cap+.16*x-.04*(1.-cap); float yl=-(.50*(.6+.4*o))*pow(max(0.,1.-x*x),.75)*(1.-.18*x)+.16*x-.03;
  float inside=step(p.y,yu)*step(yl,p.y)*step(abs(p.x),1.);
  float wing=smoothstep(1.32,.35,p.x)*smoothstep(-1.28,-.7,p.x); float yc=p.x>1.?.16*x+(p.x-1.)*.7:(p.x<-1.?.16*x+(p.x+1.)*.5:yu); float lash=step(yc-.03,p.y)*step(p.y,yc+(.12+.17*smoothstep(-.9,.9,p.x))*wing);
  float und=step(abs(p.y-yl),.045+.03*smoothstep(.2,1.,p.x))*step(abs(p.x),1.); float a=max(inside,max(lash,und)); if(a<.5) discard;
  vec3 scl=mix(mix(uEye,vec3(1.),.80),vec3(1.,.80,.26),uRage); vec3 col=scl*mix(mix(.46,.86,uRage),1.,smoothstep(yu-.05,yu-.26,p.y));
  vec2 q=p-vec2(uLook.x*vSd-.08,uLook.y)-vec2(-.02,-.03); float r=length(q*vec2(1.10,.94));
  vec3 iris=mix(uEye*vec3(.34,.16,.12),uEye*1.25+.08,smoothstep(.34,-.30,q.y)); float ray=.5+.5*sin(atan(q.y,q.x)*22.); iris*=.90+.16*ray*smoothstep(.12,.34,r); iris=mix(iris,uEye*1.2+vec3(.35,.30,.12),smoothstep(.31,.33,r)*smoothstep(.0,-.24,q.y)*.8);
  iris=mix(iris,vec3(1.,.97,.8),.75*smoothstep(.26,.0,length((q+vec2(0.,.25))*vec2(.9,1.5))));
  col=mix(col,uInk*.4,step(r,.52)); col=mix(col,iris,step(r,.45)); float pu=length(q*vec2(mix(4.4,5.6,uRage),1.10)); col=mix(col,uInk*.22,step(pu,.39));
  col=mix(col,vec3(1.),step(length((q-vec2(-.17,.15))*vec2(1.,1.2)),.125)); col=mix(col,vec3(1.),step(length(q-vec2(.18,-.17)),.055));
  if(inside<.5||p.y>yu-.03) col=uInk*.5; if(und>.5) col=mix(uInk*.6,uEye*1.3,uRage);
  gl_FragColor=vec4(mix(col,vec3(1.),uFlash*.6),1.); }
  #include <colorspace_fragment>
}`;
// uK 0 disc (fills outward), 1 lane, 2 cone (fills across in the direction of the claw), 3 disc swept around by the tails
const MARK_FS = `varying vec2 vP; uniform float uO,uT,uP,uK,uA0,uDir; void main(){ float r=length(vP),e=0.,f=0.,s=0.,pt=0.,ed=0.,in1=1.;
  if(uK<.5||uK>2.5){ in1=step(r,1.); float ang=atan(vP.x,vP.y); e=smoothstep(.93,.945,r)+smoothstep(.835,.845,r)*(1.-smoothstep(.855,.865,r))*.8; float a=ang/6.28318; pt=step(.5,fract(a*28.+uT*.35))*smoothstep(.875,.88,r)*(1.-smoothstep(.915,.92,r));
    if(uK<.5){ s=step(r,uP); ed=step(abs(r-uP),.018); } else { float w=mod((ang-uA0)*uDir,6.28318)/6.28318; s=step(w,uP); ed=step(uP-w,.012)*step(w,uP); } }
  else if(uK<1.5){ float x=abs(vP.x); in1=step(x,1.)*smoothstep(1.,.985,vP.y); e=smoothstep(.88,.90,x)+smoothstep(.975,.98,vP.y); float ch=fract(vP.y*6.-uT*1.6-x*.5); pt=step(.66,ch)*step(x,.76); s=step(vP.y,uP); ed=step(abs(vP.y-uP),.010); }
  else { float a=atan(vP.x,vP.y); in1=step(abs(a),1.05)*step(r,1.); e=max(smoothstep(.94,.95,r),smoothstep(1.0,1.012,abs(a))); float w=(a*uDir+1.05)/2.1; s=step(w,uP); ed=step(abs(w-uP),.014); pt=step(.80,fract(r*5.-uT*1.2)); }
  e=min(e,1.); ed*=step(uP,.985)*step(.02,uP); float al=(.56+.24*s+.12*pt)*in1; vec3 c=mix(vec3(.80,.035,.075),vec3(1.,.02,.035),s); c=mix(c,vec3(1.,.09,.06),pt*.8); c=mix(c,vec3(1.,.62,.36),max(e,ed*.9)); al=max(al,max(e,ed)*in1*.97); al*=clamp(uP*40.,0.,1.)*uO; if(al<.01) discard;
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  gl_FragColor=vec4(gl_FragColor.rgb,al);
}`;

let SIGIL = null;
function sigilTexture() { // a drawn ring of stars and crescents that opens behind the head when it howls
  if (SIGIL) return SIGIL; const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'); c.translate(S / 2, S / 2); c.strokeStyle = c.fillStyle = '#fff'; c.lineCap = 'round';
  const ring = (r, w) => { c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }; ring(196, 7); ring(180, 2); ring(128, 2);
  for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * 6.2832); const r = i % 3 === 0 ? 34 : 15; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832, q = k % 2 ? r * 0.2 : r; c.lineTo(Math.sin(a) * q, -196 - Math.cos(a) * q); } c.closePath(); c.fill(); if (i % 3) { c.beginPath(); c.moveTo(-26, -140); c.quadraticCurveTo(0, -182, 30, -146); c.quadraticCurveTo(2, -164, -26, -140); c.fill(); } c.restore(); }
  c.globalAlpha = 0.55; c.beginPath(); c.arc(0, 0, 160, 0.55, 2.59); c.quadraticCurveTo(0, 216, 136, 84); c.closePath(); c.fill(); c.globalAlpha = 1; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; SIGIL = t; return t; }

// ================================================================================================ the beast
export function createBeast(scene, H, fx) {
  const A = buildAll(); const root = new THREE.Group(), rig = new THREE.Group(), dyn = new THREE.Group(); root.name = 'veyrhowl'; root.add(rig); scene.add(root, dyn);
  const own = []; const keep = (o) => { own.push(o); return o; };
  const colr = (k) => ({ value: new THREE.Color(PAL.calm[k]) });
  const U = { uCoat: colr('coat'), uDusk: colr('dusk'), uMark: colr('mark'), uInk: colr('ink'), uShade: colr('shade'), uA: colr('mA'), uB: colr('mB'), uC: colr('mC'), uGold: colr('gold'), uEye: colr('eye'),
    uGlow: { value: 0.6 }, uTime: { value: 0 }, uFlash: { value: 0 }, uMane: { value: 1 }, uLook: { value: new THREE.Vector2() }, uOpen: { value: 1 }, uRage: { value: 0 }, uCore: { value: 0.3 }, uGut: { value: 0 }, uCrack: { value: 0 } };
  const PK = [['uCoat', 'coat'], ['uDusk', 'dusk'], ['uMark', 'mark'], ['uInk', 'ink'], ['uShade', 'shade'], ['uA', 'mA'], ['uB', 'mB'], ['uC', 'mC'], ['uGold', 'gold'], ['uEye', 'eye']].map(([u, k]) => [U[u].value, new THREE.Color(PAL.calm[k]), new THREE.Color(PAL.rage[k])]);

  const LIT = [null, null, '#fff0c0', null, null, '#c8481e', '#ffa62e', '#fff4c8', '#fff0b8', null].map((c) => (c ? new THREE.Color(c) : null));       // its last third: the fire turns to daylight
  const ASH = ['#dfe0ee', '#5a5f86', '#8f98c4', null, '#a9aed0', '#4a4f78', '#8088b4', '#d3d8ee', '#b9ae96', '#8d8898'].map((c) => (c ? new THREE.Color(c) : null));

  // ---------- skeleton ----------
  const B = {}; const bone = (n, parent, at, from) => { const b = new THREE.Bone(); b.name = n; b.position.set(at[0] - from[0], at[1] - from[1], at[2] - from[2]); parent.add(b); B[n] = b; return b; };
  const trunk = new THREE.Group(); trunk.position.fromArray(REST.trunk); rig.add(trunk);
  bone('pelvis', trunk, REST.pelvis, REST.trunk); bone('spine', trunk, REST.spine, REST.trunk); bone('chest', trunk, REST.chest, REST.trunk); bone('neck1', B.chest, REST.neck1, REST.chest); bone('neck2', B.neck1, REST.neck2, REST.neck1); bone('head', B.neck2, REST.head, REST.neck2);
  bone('jaw', B.head, REST.jaw, REST.head); bone('earL', B.head, REST.ear, REST.head); bone('earR', B.head, [-REST.ear[0], REST.ear[1], REST.ear[2]], REST.head);
  const legs = LEGS.map((n, i) => { const front = i < 2, sx = i % 2 ? -1 : 1, L = front ? FL : HL; const m = (p) => V(p[0] * sx, p[1], p[2]); const o = { n, front, sx, bend: L.bend, hip: m(L.hip), knee: m(L.knee), hock: m(L.hock), ankle: m(L.ankle), b: [], q0: [], foot: m(L.ankle), off: 0, lift: 0, flex: 0, cur: m(L.ankle), K: V(0, 0, 0), C: V(0, 0, 0), HP: V(0, 0, 0) };
    [['U', L.hip], ['L', L.knee], ['M', L.hock], ['T', L.ankle]].forEach(([s, p]) => { const b = bone(n + s, rig, [p[0] * sx, p[1], p[2]], [0, 0, 0]); o.b.push(b); });
    o.d1 = o.knee.clone().sub(o.hip); o.L1 = o.d1.length(); o.d1.normalize(); o.d2 = o.hock.clone().sub(o.knee); o.L2 = o.d2.length(); o.d2.normalize(); o.d3 = o.ankle.clone().sub(o.hock); o.L3 = o.d3.length(); o.d3.normalize();
    o.par = front ? B.chest : B.pelvis; const pr = front ? REST.chest : REST.pelvis; o.hipLocal = o.hip.clone().sub(V(...pr)); return o; });
  rig.updateMatrixWorld(true); const skel = new THREE.Skeleton(BONES.map((n) => B[n]));
  const coat = keep(coatMaterial(U, A.mask)), ink = keep(inkMaterial(U, 1)), ink2 = keep(inkMaterial(U, 0.8)), lockM = keep(lockMaterial(U));
  const center = V(0, 3, 0);
  const skin = new THREE.SkinnedMesh(A.skin, coat); skin.frustumCulled = false; rig.add(skin); skin.bind(skel, new THREE.Matrix4());
  const skinInk = new THREE.SkinnedMesh(A.skin, ink); skinInk.frustumCulled = false; rig.add(skinInk); skinInk.bind(skel, new THREE.Matrix4()); skinInk.onBeforeRender = ink.userData.fit(center);

  // ---------- face ----------
  const eyeM = keep(new THREE.ShaderMaterial({ uniforms: { uEye: U.uEye, uInk: U.uInk, uLook: U.uLook, uOpen: U.uOpen, uRage: U.uRage, uTime: U.uTime, uFlash: U.uFlash, uC: U.uC, uCrack: U.uCrack }, vertexShader: EYE_VS, fragmentShader: EYE_FS, side: THREE.DoubleSide }));
  const eyes = new THREE.Mesh(A.eyes, eyeM); B.head.add(eyes);
  const goldM = keep(toonMat('#ffffff', { rim: 0.6, unique: true, emissive: '#ffffff', emissiveIntensity: 0.32 })); goldM.color = U.uGold.value; goldM.emissive = U.uGold.value;
  const blades = new THREE.Mesh(A.blades, goldM), stumps = new THREE.Mesh(A.stumps, goldM); stumps.visible = false; for (const m of [blades, stumps]) { const o = new THREE.Mesh(m.geometry, ink2); o.onBeforeRender = ink2.userData.fit(center); m.add(o); B.head.add(m); }
  const spr = (parent, x, y, z, s, op) => { const m = keep(new THREE.SpriteMaterial({ map: softDotTexture(), blending: THREE.AdditiveBlending, transparent: true, opacity: op, depthWrite: false, fog: false })); const o = new THREE.Sprite(m); o.position.set(x, y, z); o.scale.setScalar(s); o.userData.op = op; parent.add(o); return o; };
  const halo = [spr(B.head, 0.31, 0.13, 0.56, 0.46, 0.07), spr(B.head, -0.31, 0.13, 0.56, 0.46, 0.07), spr(B.head, 0, 0.3, 0.62, 0.7, 0.07), spr(B.chest, 0, CORE.y - REST.chest[1], CORE.z - REST.chest[2] + 0.12, 1.5, 0.16)]; halo[3].material.color = U.uC.value; halo[0].material.color = halo[1].material.color = U.uEye.value; halo[2].material.color = U.uGold.value;

  // ---------- locks: mane, tails, streamers, anklets ----------
  const R = rnd(77), strands = [], SD = 6; let nodes = 0, rows = 0;
  const lock = (b, rest, at, d0, d1, up, len, n, w, th, style, o = {}) => { const s = { b, p: V(at[0] - rest[0], at[1] - rest[1], at[2] - rest[2]), d0: V(...d0).normalize(), d1: V(...d1).normalize(), up: V(...up).normalize(), len, n, w, th, style, seed: R(), k0: 0.5, k1: 0.10, amp: 0.3, fr: 2.6, wl: 3.4, scale: 1, goal: 1, grp: 'mane', free: style !== 1, o: nodes, v: rows, twist: 0, ...o }; nodes += n + 1; rows += n * 2 + 1; strands.push(s); return s; };
  { // mane: rows wound around the neck, longest along the top
    const ax = V(0, 0.62, 0.785), bk = V(0, 0.785, -0.62);
    const row = (f, cnt, shift, lenK, wK, amp) => { const c = V(0, lerp(3.42, 4.6, f), lerp(1.16, 2.44, f)), rad = lerp(0.56, 0.3, f); for (let j = 0; j < cnt; j++) { const ph = ((j + shift) / cnt) * Math.PI * 2 + (R() - 0.5) * 0.25, cs = Math.cos(ph), sn = Math.sin(ph), top = cs * 0.5 + 0.5, out = V(sn, bk.y * cs, bk.z * cs);
        if (f > 0.7 && cs > 0.1 && Math.abs(sn) > 0.3) continue; const at = c.clone().addScaledVector(out, rad * 0.7); at.x *= 0.84; const len = lerp(1.25, 2.9, Math.pow(top, 1.2)) * lerp(1.0, 0.8, f) * (0.8 + R() * 0.45) * lenK; const d0 = out.clone().multiplyScalar(0.8).addScaledVector(ax, -0.55), d1 = V(sn * 0.5, lerp(-0.55, 0.5, top) + (R() - 0.5) * 0.3, -1);
        const bn = f > 0.45 ? 'neck2' : f > 0.12 ? 'neck1' : 'chest'; lock(B[bn], REST[bn], [at.x, at.y, at.z], d0.toArray(), d1.toArray(), out.toArray(), len, 8, lerp(0.17, 0.25, top) * (0.75 + R() * 0.5) * wK, 0.46, 0, { amp: lerp(0.24, 0.5, top) * amp, wl: 2.6 + R() * 1.6 }); } };
    for (let r = 0; r < 6; r++) row(r / 5 * 0.94, 9, (r % 2) * 0.5, 1, 1, 1);
    row(0.9, 7, 0.25, 1.15, 0.42, 1.3); row(0.6, 8, 0.6, 1.2, 0.42, 1.3); row(0.25, 8, 0.1, 1.2, 0.42, 1.3); // thin wisps between the big flames
    for (let i = 0; i < 9; i++) { const x = ((i % 3) - 1) * 0.17, k = (i / 3) | 0; lock(k ? B.neck2 : B.head, k ? REST.neck2 : REST.head, [x, 4.34 - k * 0.2, 2.5 - k * 0.17 - Math.abs(x) * 0.3], [x * 2, -0.75, 0.35], [x * 1.6, -1, -0.45], [x, -0.2, 1], 0.95 + R() * 0.3, 6, 0.16, 0.5, 0, { amp: 0.14, k0: 0.55, k1: 0.16 }); }
    for (let i = 0; i < 6; i++) { const x = (i % 3 - 1) * 0.2, z = 1.0 - i * 0.2; lock(B.chest, REST.chest, [x, 3.78, z], [x, 0.9, -0.7], [x * 1.4, 0.45, -1], [0, 1, 0.3], 2.0 - i * 0.14, 8, 0.2, 0.46, 0, { amp: 0.42 }); }
    // chest ruff: three overlapping tiers from the throat down to the keel
    for (const [y, z, n, L] of [[3.62, 1.72, 5, 1.0], [3.3, 1.86, 6, 1.05], [2.98, 1.84, 5, 1.0]]) for (let i = 0; i < n; i++) { const x = (i / (n - 1) * 2 - 1) * 0.4; lock(B.chest, REST.chest, [x, y, z - x * x * 1.6], [x * 1.4, -0.15, 0.9], [x * 1.3, -1, -0.3], [x, 0.15, 1], L * (0.85 + R() * 0.35), 6, 0.17 + R() * 0.05, 0.5, 0, { amp: 0.14, k0: 0.6, k1: 0.2 }); } }
  const tails = [];
  for (const sx of [0, -1, 1]) { const T = { grp: 'tail' + (sx + 1), k0: 0.42, k1: 0.05, amp: 0.34, fr: 1.7, wl: 3.0, tail: sx };
    const at = [sx * 0.13, 3.44 + (sx ? 0 : 0.06), -2.05], d0 = [sx * 0.42, sx ? 0.5 : 0.95, -1], d1 = [sx * 0.55, sx ? -0.12 : 0.22, -1];
    tails.push(lock(B.pelvis, REST.pelvis, at, d0, d1, [sx * 0.8, 0.5, 0.25], 5.9 - Math.abs(sx) * 0.5, 16, 0.44, 0.36, 1, { ...T, twist: 1.1 }));
    for (const k of [-1, 1]) lock(B.pelvis, REST.pelvis, [at[0] + k * 0.05, at[1] - 0.03, at[2]], [d0[0] + k * 0.16, d0[1] - 0.1, d0[2]], [d1[0] + k * 0.22, d1[1] - 0.12 * k, d1[2]], [sx * 0.8, 0.5, 0.25], 4.1 + R() * 0.9, 13, 0.2, 0.4, 1, { ...T, twist: 1.6, amp: 0.4 }); }
  for (const sx of [-1, 1]) for (const k of [0, 1]) lock(B.head, REST.head, [sx * (0.25 - k * 0.03), 4.66 - k * 0.16, 2.28], [sx * 0.45, 0.10 - k * 0.2, -1], [sx * 0.30, 0.02 - k * 0.25, -1], [sx, 0.5, 0], 3.0 - k * 0.9, 13, 0.085 - k * 0.02, 0.5, 2, { grp: 'stream', amp: 0.34, k0: 0.4, k1: 0.07, fr: 2.1 });
  for (const l of legs) for (const k of [0, 1, 2]) { const a = l.hock; lock(l.b[2], a.toArray(), [a.x + l.sx * 0.08 * (k - 0.6), a.y - 0.06 - k * 0.07, a.z - 0.08], [l.sx * (k - 0.4) * 0.8, 0.5, -1], [l.sx * 0.25, 0.65 - k * 0.3, -1], [l.sx, 0.4, 0], 1.15 - k * 0.2, 6, 0.1, 0.45, 0, { free: false, grp: 'ankle', amp: 0.34, k1: 0.14 }); }
  const P = new Float32Array(nodes * 3), Q = new Float32Array(nodes * 3); const NV = rows * SD, lp = new Float32Array(NV * 3), ln = new Float32Array(NV * 3), lu = new Float32Array(NV * 2), ls = new Float32Array(NV * 2), lw = new Float32Array(NV), li = [];
  const CS = [], SN = []; for (let j = 0; j < SD; j++) { CS.push(Math.cos(j / SD * Math.PI * 2)); SN.push(Math.sin(j / SD * Math.PI * 2)); }
  for (const s of strands) for (let i = 0; i <= s.n * 2; i++) for (let j = 0; j < SD; j++) { const v = (s.v + i) * SD + j, t = i / (s.n * 2); lu[v * 2] = CS[j]; lu[v * 2 + 1] = t; ls[v * 2] = s.style; ls[v * 2 + 1] = s.seed; lw[v] = smooth(0, 0.25, t) * lerp(1, 0.45, t); if (i < s.n * 2) { const b = (s.v + i) * SD + (j + 1) % SD; li.push(v, b, v + SD, b, b + SD, v + SD); } }
  const lg = keep(new THREE.BufferGeometry()); const aP = new THREE.BufferAttribute(lp, 3).setUsage(THREE.DynamicDrawUsage), aN = new THREE.BufferAttribute(ln, 3).setUsage(THREE.DynamicDrawUsage); lg.setAttribute('position', aP); lg.setAttribute('normal', aN); lg.setAttribute('uv', new THREE.BufferAttribute(lu, 2)); lg.setAttribute('aS', new THREE.BufferAttribute(ls, 2)); lg.setAttribute('aW', new THREE.BufferAttribute(lw, 1)); lg.setIndex(li);
  const locks = new THREE.Mesh(lg, lockM), locksInk = new THREE.Mesh(lg, ink2); locks.frustumCulled = locksInk.frustumCulled = false; locksInk.onBeforeRender = ink2.userData.fit(center); dyn.add(locks, locksInk);
  const v0 = V(0, 0, 0), v1 = V(0, 0, 0), v2 = V(0, 0, 0), v3 = V(0, 0, 0), v4 = V(0, 0, 0), vT = V(0, 0, 0), vF = V(0, 0, 0), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), qW = new THREE.Quaternion(), qB = new THREE.Quaternion(), m0 = new THREE.Matrix4(), XA = V(1, 0, 0);
  const pf = [(t) => Math.pow(1 - t, 1.12) * (0.12 + 1.55 * smooth(-0.06, 0.34, t)), (t) => (0.3 + 0.88 * smooth(0.04, 0.55, t)) * Math.pow(Math.max(0, 1 - Math.pow(t, 2.1)), 1.15), (t) => 0.25 + 1.0 * Math.sin(Math.PI * Math.pow(t, 1.6)) * (t < 0.72 ? 0.55 : 1) - 0.25 * smooth(0.9, 1, t)];

  function simLocks(dt, reset) {
    const tm = b.time, P1 = b.pose, f = dt * 60, dead = b.deadK, limp = P1.roll, wh = P1.whip; rig.getWorldQuaternion(qB);
    for (const s of strands) { qW.copy(s.q); v0.copy(s.p).applyMatrix4(s.b.matrixWorld); let o = s.o * 3; s.scale = lerp(s.scale, s.goal, 1 - Math.exp(-dt * 3)); const seg = s.len * s.scale / s.n;
      const isT = s.tail !== undefined; const flare = isT ? 0 : P1.flare; let dy0 = 0, dy1 = 0, dx1 = 0, dz1 = 0; if (isT) { dy0 = P1.tail * 0.9; dy1 = P1.tail * 0.95; dx1 = s.tail * P1.fan * 0.9 + P1.tailX; dz1 = P1.tail > 0 ? P1.tail * 0.5 : 0; }
      const cx = (v0.x - P[o]) * 0.72, cy = (v0.y - P[o + 1]) * 0.8, cz = (v0.z - P[o + 2]) * 0.72; P[o] = v0.x; P[o + 1] = v0.y; P[o + 2] = v0.z; let px = v0.x, py = v0.y, pz = v0.z; let hx = 0, hy = 0, hz = 0; const bendC = isT ? 0.93 : 0.91; const ph = s.seed * 6.283, amp = s.amp * (1 + flare * 0.5) * (1 - dead * 0.85) * (isT ? 1 - wh * 0.8 : 1), fr = s.fr * (1 + b.rageK * 0.5);
      v3.copy(s.up).applyQuaternion(qW);
      for (let i = 1; i <= s.n; i++) { o += 3; const t = i / s.n, e = Math.pow(t, 0.75);
        vT.set(lerp(s.d0.x, s.d1.x + dx1, e), lerp(s.d0.y + dy0 + flare * 0.4, s.d1.y + dy1 + flare * 0.38, e), lerp(s.d0.z, s.d1.z + dz1, e)); if (isT) vT.y += Math.sin(t * 5.2 - 0.6) * 0.32 * (1 - dead) * (1 - wh); vT.normalize(); if (s.free) { v4.copy(vT).applyQuaternion(qB); vT.applyQuaternion(qW).lerp(v4, 0.25 + 0.65 * Math.min(1, t * 1.8)); } else vT.applyQuaternion(qW);
        const w = Math.sin(tm * fr - t * s.wl * 2 + ph) * amp * (0.35 + t * 0.65); vT.addScaledVector(v3, w * 0.9); v4.crossVectors(v3, vT); vT.addScaledVector(v4, Math.cos(tm * fr * 0.8 - t * s.wl * 1.6 + ph * 1.7) * amp * 0.7 * (0.35 + t * 0.65)); vT.y -= (dead * (isT ? 1.6 : 1.3) + limp * (isT ? 0.5 : 0.8)) * t; vT.normalize();
        const tx = px + vT.x * seg, ty = py + vT.y * seg, tz = pz + vT.z * seg; let x, y, z;
        if (reset) { x = tx; y = ty; z = tz; Q[o] = x; Q[o + 1] = y; Q[o + 2] = z; } else { P[o] += cx; P[o + 1] += cy; P[o + 2] += cz; Q[o] += cx; Q[o + 1] += cy; Q[o + 2] += cz; const dm = Math.pow(0.9, f); x = P[o] + (P[o] - Q[o]) * dm; y = P[o + 1] + (P[o + 1] - Q[o + 1]) * dm; z = P[o + 2] + (P[o + 2] - Q[o + 2]) * dm; const k = 1 - Math.pow(1 - lerp(s.k0, s.k1, Math.pow(t, 0.6)) + (isT ? wh * 0.42 : 0), f); x += (tx - x) * k; y += (ty - y) * k; z += (tz - z) * k; Q[o] = P[o]; Q[o + 1] = P[o + 1]; Q[o + 2] = P[o + 2]; }
        let dx = x - px, dy = y - py, dz = z - pz; let l = 1 / (Math.hypot(dx, dy, dz) || 1); dx *= l; dy *= l; dz *= l; { const cl = isT ? lerp(0.7, -0.1, t) : lerp(0.86, 0.45, t), dg = dx * vT.x + dy * vT.y + dz * vT.z; if (dg < cl) { const m = (cl - dg) * 1.15 + 0.02; dx += vT.x * m; dy += vT.y * m; dz += vT.z * m; l = 1 / (Math.hypot(dx, dy, dz) || 1); dx *= l; dy *= l; dz *= l; } } if (i > 1) { const dt0 = dx * hx + dy * hy + dz * hz; if (dt0 < bendC) { const m = (bendC - dt0) * 1.7 + 0.12; dx += hx * m; dy += hy * m; dz += hz * m; l = 1 / Math.hypot(dx, dy, dz); dx *= l; dy *= l; dz *= l; } } hx = dx; hy = dy; hz = dz; px += dx * seg; py += dy * seg; pz += dz * seg; if (isT || dead > 0.2 || b.pose.roll > 0.3) { const gy = b.ground + 0.1; if (py < gy) py = gy; }
        P[o] = px; P[o + 1] = py; P[o + 2] = pz; } }
  }
  const quats = []; for (const s of strands) { let e = quats.find((k) => k.b === s.b); if (!e) quats.push(e = { b: s.b, q: new THREE.Quaternion() }); s.q = e.q; }
  const refreshQ = () => { for (const e of quats) e.b.matrixWorld.decompose(v1, e.q, v2); };
  const RC = new Float32Array(200);
  function skinLocks() {
    for (const s of strands) { qW.copy(s.q); v3.copy(s.up).applyQuaternion(qW); const pr = pf[s.style], sc = lerp(0.35, 1, s.scale) * smooth(0.02, 0.16, s.scale) * (s.thin || 1);
      const M = s.n * 2, o0 = s.o * 3, oN = (s.o + s.n) * 3; for (let i = 0; i <= M; i++) { const o = o0 + (i >> 1) * 3, r = i * 3; if (i & 1) { const a = Math.max(o0, o - 3), c = o + 3, d = Math.min(oN, o + 6); for (let q = 0; q < 3; q++) RC[r + q] = (9 * (P[o + q] + P[c + q]) - P[a + q] - P[d + q]) * 0.0625; } else for (let q = 0; q < 3; q++) RC[r + q] = P[o + q]; }
      for (let i = 0; i <= M; i++) { const o = i * 3, a = i ? o - 3 : o, c = i < M ? o + 3 : o; vT.set(RC[c] - RC[a], RC[c + 1] - RC[a + 1], RC[c + 2] - RC[a + 2]).normalize(); if (i) v1.copy(vF).addScaledVector(vT, -vF.dot(vT)).normalize(); else v1.crossVectors(v3, vT).normalize(); vF.copy(v1); v2.crossVectors(vT, v1);
        const t = i / M; if (s.twist) { const tw = Math.sin(b.time * 0.9 - t * 4 + s.seed * 6) * s.twist * t + 1.2 * (s.tail || 0.2); const c1 = Math.cos(tw), s1 = Math.sin(tw); v4.copy(v1).multiplyScalar(c1).addScaledVector(v2, s1); v2.multiplyScalar(c1).addScaledVector(v1, -s1); v1.copy(v4); }
        const w = Math.max(0.002, s.w * pr(t) * sc), h = w * s.th; let k = (s.v + i) * SD * 3;
        for (let j = 0; j < SD; j++, k += 3) { const cw = CS[j] * w, sh = SN[j] * h; lp[k] = RC[o] + v1.x * cw + v2.x * sh; lp[k + 1] = RC[o + 1] + v1.y * cw + v2.y * sh; lp[k + 2] = RC[o + 2] + v1.z * cw + v2.z * sh; const nc = CS[j] * s.th, ns = SN[j], nl = 1 / Math.hypot(nc, ns); ln[k] = (v1.x * nc + v2.x * ns) * nl; ln[k + 1] = (v1.y * nc + v2.y * ns) * nl; ln[k + 2] = (v1.z * nc + v2.z * ns) * nl; } } }
    aP.needsUpdate = aN.needsUpdate = true;
  }

  // ---------- afterimages, eye trails, motes, ground marks, light pillars, shadow ----------
  const ghosts = []; for (let i = 0; i < 3; i++) { const u = { uC: { value: new THREE.Color() }, uO: { value: 0 } }; const m = keep(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: true, fog: false }));
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, u); sh.vertexShader = 'varying vec3 vN2,vV2;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vN2 = normalize( normalMatrix * objectNormal ); vV2 = normalize( -mvPosition.xyz );').replace('#include <begin_vertex>', '#include <begin_vertex>').replace('#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )', '#if 1');
      sh.fragmentShader = 'uniform vec3 uC;uniform float uO;varying vec3 vN2,vV2;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'float fr = 1. - abs( dot( normalize( vN2 ), normalize( vV2 ) ) ); diffuseColor = vec4( mix( uC, vec3( 1., .9, .7 ), smoothstep( .62, .7, fr ) * .55 ), uO * ( .80 + .20 * smoothstep( .3, .62, fr ) ) );'); }; m.customProgramCacheKey = () => 'veyr-ghost2';
    const sk = new THREE.Skeleton(skel.bones, skel.boneInverses); sk.update = () => {}; sk.computeBoneTexture(); const g = new THREE.SkinnedMesh(A.ghost, m); g.frustumCulled = false; g.bind(sk, new THREE.Matrix4()); g.visible = false; g.renderOrder = 3; dyn.add(g); ghosts.push({ g, sk, u, t: 9 }); keep({ dispose: () => sk.dispose() }); }
  let gi = 0; const ghost = () => { const h = ghosts[gi++ % 3]; skel.update(); h.sk.boneMatrices.set(skel.boneMatrices); h.sk.boneTexture.needsUpdate = true; h.t = 0; h.g.visible = true; h.u.uC.value.copy(U.uB.value).lerp(U.uC.value, 0.08); };
  const TN = 16, tp = new Float32Array(2 * TN * 2 * 3), ta = new Float32Array(2 * TN * 2), tI = []; for (let e = 0; e < 2; e++) for (let i = 0; i < TN; i++) for (let k = 0; k < 2; k++) { const v = (e * TN + i) * 2 + k; ta[v] = 1 - i / (TN - 1); if (i < TN - 1 && !k) tI.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); }
  const tg = keep(new THREE.BufferGeometry()), tA = new THREE.BufferAttribute(tp, 3).setUsage(THREE.DynamicDrawUsage); tg.setAttribute('position', tA); tg.setAttribute('aA', new THREE.BufferAttribute(ta, 1)); tg.setIndex(tI);
  const trailO = { value: 0 }, trailM = keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uEye: U.uEye, uO: trailO }, vertexShader: 'attribute float aA;varying float vA;void main(){vA=aA;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'varying float vA;uniform vec3 uEye;uniform float uO;void main(){gl_FragColor=vec4(mix(uEye,vec3(1.),vA*.5),vA*uO);\n#include <colorspace_fragment>\n}' })); const trail = new THREE.Mesh(tg, trailM); trail.frustumCulled = false; dyn.add(trail);
  const trailStep = (reset) => { for (let e = 0; e < 2; e++) { v0.set(e ? 0.3 : -0.3, 0.13, 0.5).applyMatrix4(B.head.matrixWorld); const s = e * TN * 6; if (reset) for (let i = 0; i < TN; i++) for (let k = 0; k < 2; k++) { tp[s + i * 6 + k * 3] = v0.x; tp[s + i * 6 + k * 3 + 1] = v0.y; tp[s + i * 6 + k * 3 + 2] = v0.z; } else { tp.copyWithin(s + 6, s, s + (TN - 1) * 6); tp[s] = tp[s + 3] = v0.x; tp[s + 1] = v0.y + 0.05; tp[s + 4] = v0.y - 0.05; tp[s + 2] = tp[s + 5] = v0.z; } } tA.needsUpdate = true; };
  const MN = 72, moG = keep(new THREE.OctahedronGeometry(0.045, 0)); moG.scale(0.42, 1.7, 0.42); const moM = keep(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.92, depthWrite: false, fog: false })); const motes = new THREE.InstancedMesh(moG, moM, MN); motes.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MN * 3), 3); motes.frustumCulled = false; dyn.add(motes); keep(motes);
  const mo = []; for (let i = 0; i < MN; i++) mo.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 9, d: 1, s: 1, g: 0 }); let mi = 0;
  const mote = (x, y, z, vx, vy, vz, d, s, c, g = 0) => { const k = mi++ % MN, m = mo[k]; m.x = x; m.y = y; m.z = z; m.vx = vx; m.vy = vy; m.vz = vz; m.t = 0; m.d = d; m.s = s; m.g = g; motes.instanceColor.setXYZ(k, c.r, c.g, c.b); motes.instanceColor.needsUpdate = true; };
  const burst = (p, n, c, sp) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, e = Math.random() * 1.4; mote(p.x, p.y, p.z, Math.cos(a) * Math.cos(e) * sp * (0.5 + Math.random()), Math.sin(e) * sp * (0.4 + Math.random()), Math.sin(a) * Math.cos(e) * sp * (0.5 + Math.random()), 0.7 + Math.random() * 0.8, 1.2 + Math.random() * 2, c, 7); } };
  const MVS = 'varying vec2 vP;void main(){vP=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
  // marks are pulled a stride toward the eye in depth only, so tall grass cannot hide a warning
  const MARK_VS = 'varying vec2 vP;void main(){vP=uv;vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float l=length(m.xyz);vec4 q=projectionMatrix*vec4(m.xyz*(1.-min(1.3,l*.3)/max(l,.01)),1.);if(q.w>0.&&gl_Position.w>0.)gl_Position.z=q.z/q.w*gl_Position.w;}';
  const mark = (kind, nu, nv) => { const g = keep(kind === 1 ? new THREE.PlaneGeometry(2, 1, nu, nv) : new THREE.RingGeometry(0.02, 1.02, nu, nv)); const src = Float32Array.from(g.attributes.position.array); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { if (kind === 1) src[i * 3 + 1] += 0.5; uv.setXY(i, src[i * 3], src[i * 3 + 1]); }
    const m = keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uP: { value: 0 }, uT: U.uTime, uK: { value: kind }, uO: { value: 0 }, uA0: { value: 0 }, uDir: { value: 1 } }, vertexShader: MARK_VS, fragmentShader: MARK_FS, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.visible = false; o.renderOrder = 1; dyn.add(o);
    const pa = g.attributes.position; return { o, m, goal: 0, x: 0, z: 0, place(x, z, yaw, sx, sz) { this.x = x; this.z = z; const c = Math.cos(yaw), s = Math.sin(yaw); for (let i = 0; i < pa.count; i++) { const lx = src[i * 3] * sx, lz = src[i * 3 + 1] * sz; const wx = x + lx * c + lz * s, wz = z - lx * s + lz * c; pa.setXYZ(i, wx, H(wx, wz) + 0.14, wz); } pa.needsUpdate = true; } }; };
  const lanes = [mark(1, 4, 30), mark(1, 4, 30), mark(1, 4, 30)], disc = mark(0, 56, 5), sweep = mark(3, 56, 5), cone = mark(2, 56, 5), stars = []; for (let i = 0; i < 8; i++) stars.push({ ...mark(0, 32, 4), on: false, t: 0 }); const marks = [...lanes, disc, sweep, cone, ...stars];
  const show = (m, p) => { m.goal = 1; m.m.uniforms.uP.value = clamp(p, 0, 1); };
  const pilG = keep(new THREE.CylinderGeometry(0.55, 1, 1, 20, 1, true)); pilG.translate(0, 0.5, 0); const pillars = stars.map(() => { const m = keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uB: U.uB, uC: U.uC, uO: { value: 0 }, uT: U.uTime }, vertexShader: 'varying vec2 vP;void main(){vP=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vP;uniform vec3 uB,uC;uniform float uO,uT;void main(){float s=step(.45,fract(vP.x*9.+sin(vP.y*5.-uT*9.)*.22));float a=pow(1.-vP.y,1.4)*(.55+.4*s)*uO;gl_FragColor=vec4(mix(uB,uC*1.1,s*.8*(1.-vP.y*.6)),a);\n#include <colorspace_fragment>\n}' })); const o = new THREE.Mesh(pilG, m); o.visible = false; dyn.add(o); return { o, m, t: 9 }; });
  // slash: one ring of light, used low and wide for the tails and tilted for the claws
  const slG = keep(new THREE.RingGeometry(0.24, 1, 72, 3)), slS = Float32Array.from(slG.attributes.position.array); { const uv = slG.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, slS[i * 3], slS[i * 3 + 1]); }
  const slU = { uB: U.uB, uC: U.uC, uO: { value: 0 }, uHead: { value: 0 }, uDir: { value: 1 }, uK: { value: 0 }, uT: U.uTime };
  const slash = new THREE.Mesh(slG, keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: slU, vertexShader: MVS, fragmentShader: `varying vec2 vP; uniform vec3 uB,uC; uniform float uO,uHead,uDir,uK,uT; void main(){ float r=length(vP), w=mod((uHead-atan(vP.x,vP.y))*uDir,6.28318); float L=uK<.5?2.7:1.5; float t=w/L; if(t>1.) discard; float a;
      if(uK<.5){ float st=sin(r*34.+sin(w*3.)*1.4); float bd=smoothstep(.26+.5*t*t,.34+.5*t*t,r)*(1.-smoothstep(.97,1.,r)); a=bd*(.42+.58*step(-.1+t*1.1,st))*pow(1.-t,.8); }
      else { float q=(r-.42)/.58*3., f=fract(q)-.5; float wd=.36*sin(3.14159*clamp(1.-t,.0,1.)); a=step(abs(f),wd)*step(0.,q)*step(q,3.); }
      vec3 c=mix(uB,uC,smoothstep(.75,.15,t)); c=mix(c,vec3(1.,.97,.92),smoothstep(.22,.0,t)); gl_FragColor=vec4(c*1.1,a*uO); if(gl_FragColor.a<.01) discard;
      #include <colorspace_fragment>
    }` }))); slash.frustumCulled = false; slash.visible = false; slash.renderOrder = 2; dyn.add(slash);
  let slT = 9, slD = 0.3; const slashAt = (kind, head, dir) => { slU.uK.value = kind; slU.uHead.value = head; slU.uDir.value = dir; slU.uO.value = 1; slT = 0; slash.visible = true; const pa = slG.attributes.position, c = Math.cos(b.yaw), sn = Math.sin(b.yaw), R0 = kind ? 6.1 : 7.1; for (let i = 0; i < pa.count; i++) { const x = slS[i * 3] * R0, z = slS[i * 3 + 1] * R0, fx1 = x * sn + z * c, sd = x * c - z * sn; pa.setXYZ(i, b.x + x, kind ? b.ground + 1.15 + sd * 0.34 * dir + fx1 * -0.06 : H(b.x + x, b.z + z) + 0.42 + Math.hypot(x, z) * 0.02, b.z + z); } pa.needsUpdate = true; };
  // shock ring: a knee-high crest that runs outward and can be jumped
  const WN = 80, wvG = keep(new THREE.BufferGeometry()), wvP = new Float32Array((WN + 1) * 9), wvU = new Float32Array((WN + 1) * 6), wvI = []; for (let i = 0; i <= WN; i++) for (let k = 0; k < 3; k++) { wvU[(i * 3 + k) * 2] = i / WN; wvU[(i * 3 + k) * 2 + 1] = k / 2; if (i < WN && k < 2) { const v = i * 3 + k; wvI.push(v, v + 3, v + 1, v + 1, v + 3, v + 4); } }
  const wvA = new THREE.BufferAttribute(wvP, 3).setUsage(THREE.DynamicDrawUsage); wvG.setAttribute('position', wvA); wvG.setAttribute('uv', new THREE.BufferAttribute(wvU, 2)); wvG.setIndex(wvI); const wvO = { value: 0 };
  const wave = new THREE.Mesh(wvG, keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uB: U.uB, uC: U.uC, uO: wvO, uT: U.uTime }, vertexShader: MVS, fragmentShader: `varying vec2 vP; uniform vec3 uB,uC; uniform float uO,uT; void main(){ float k=vP.y*2.; float lick=.5+.5*sin(vP.x*188.5+sin(uT*9.+vP.x*62.8)*1.5); float a; vec3 c; if(k<1.){ a=smoothstep(0.,1.,k)*.75*step(.25+.35*lick*(1.-k),k+.12); a=max(a,.5*k); c=mix(uB*.8,uB,k); } else { float h=k-1.; a=step(h,.35+.6*lick); c=mix(mix(uB,uC,h*1.4),uC,step(h,.12+.3*lick)); c=mix(c,vec3(1.,.97,.9),step(h,.02+.16*lick)); } gl_FragColor=vec4(c*1.08,a*uO); if(gl_FragColor.a<.01) discard;
      #include <colorspace_fragment>
    }` }))); wave.frustumCulled = false; wave.visible = false; wave.renderOrder = 2; dyn.add(wave);
  const wv = { on: false, t: 0, r: 0, x: 0, z: 0, hit: false }; const waveAt = (x, z) => { wv.on = true; wv.t = 0; wv.x = x; wv.z = z; wv.hit = false; };
  const waveStep = (dt, pl) => { if (!wv.on) return; wv.t += dt; const r = wv.r = 2.6 + wv.t * 11.5, a = clamp((15 - r) / 4, 0, 1); if (a <= 0 || b.dead) { wv.on = false; wave.visible = false; return; } wave.visible = true; wvO.value = a; const hh = 0.95 * Math.min(1, wv.t * 9) * (0.4 + 0.6 * a);
    for (let i = 0; i <= WN; i++) { const q = i / WN * Math.PI * 2, s = Math.sin(q), c = Math.cos(q), o = i * 9; for (let k = 0; k < 3; k++) { const rr = r + (k === 0 ? -1.7 : k === 1 ? 0 : -0.22), x = wv.x + s * rr, z = wv.z + c * rr; wvP[o + k * 3] = x; wvP[o + k * 3 + 1] = H(x, z) + (k === 2 ? hh : 0.12); wvP[o + k * 3 + 2] = z; } } wvA.needsUpdate = true;
    const ex = pl.pos.x - wv.x, ez = pl.pos.z - wv.z, d = Math.hypot(ex, ez); if (!wv.hit && Math.abs(d - r) < 0.5 && a > 0.25) { if (pl.pos.y - H(pl.pos.x, pl.pos.z) < 0.5) { wv.hit = true; fx.hitPlayer(16, ex / (d || 1), ez / (d || 1)); } } };
  // below a third of its life its paws leave fire behind: ground to keep off for a while
  const fireG = keep(new THREE.CylinderGeometry(0.22, 0.8, 1, 30, 3, true)), fireH = keep(fireG.clone()); fireG.translate(0, 0.5, 0); fireH.rotateY(0.4); fireH.translate(0, 0.5, 0);
  const fires = []; for (let i = 0; i < 14; i++) { const m = keep(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uB: U.uB, uC: U.uC, uO: { value: 0 }, uT: U.uTime, uS: { value: i * 1.7 } }, vertexShader: 'varying vec2 vP;uniform float uT,uS;void main(){vP=uv;vec3 p=position;p.x+=sin(uT*7.+uS+uv.y*4.)*.12*uv.y;p.z+=cos(uT*6.+uS+uv.y*3.)*.12*uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader: 'varying vec2 vP;uniform vec3 uB,uC;uniform float uO,uT,uS;void main(){float w=abs(sin(vP.x*15.708+sin(uT*5.+uS+vP.x*12.566)*.7)),h=(.16+.84*w*(.72+.28*sin(uT*11.+uS+floor(vP.x*5.)*2.1)))*uO;if(vP.y>h)discard;float q=vP.y/h;vec3 c=q<.16?vec3(1.,.95,.74):q<.52?uC*vec3(1.,.86,.5):uB;gl_FragColor=vec4(c*1.05,1.);\n#include <colorspace_fragment>\n}' })), o = new THREE.Mesh(i % 2 ? fireG : fireH, m); o.visible = false; dyn.add(o); fires.push({ o, m, t: 9, x: 0, z: 0 }); }
  let fi = 0, scald = 0; const FIRE = 5.5; const fireAt = (x, z) => { const f = fires[fi++ % fires.length]; f.t = 0; f.x = x; f.z = z; f.o.position.set(x, H(x, z) - 0.05, z); };
  const fireStep = (dt) => { scald -= dt; for (let i = 0; i < fires.length; i++) { const f = fires[i]; if (b.dead && f.t < FIRE - 0.5) f.t = FIRE - 0.5; f.t += dt; const k = Math.min(1, f.t * 4) * clamp((FIRE - f.t) / 0.6, 0, 1); f.o.visible = k > 0.01; if (!f.o.visible) continue; const w = 1 + 0.07 * Math.sin(b.time * 9 + i * 2); f.o.scale.set(1.05 * w, 2.1, 1.05 * w); f.m.uniforms.uO.value = k;
    if (k > 0.8 && scald <= 0 && fx.area && fx.area(6, f.x, f.z, 1.2, 0.7, false)) scald = 0.9; } };
  // the last howl: it draws the dawn together above its head, and brings it down
  const sunU = { uB: U.uB, uC: U.uC, uT: U.uTime, uK: { value: 0 } }, sun = new THREE.Mesh(keep(new THREE.IcosahedronGeometry(1, 5)), keep(new THREE.ShaderMaterial({ uniforms: sunU, vertexShader: 'varying vec3 vN,vV,vO;uniform float uT;void main(){vO=position;float w=sin(position.y*7.+uT*5.)*sin(position.x*6.-uT*4.)*sin(position.z*6.+uT*3.);vec4 p=modelViewMatrix*vec4(position*(1.+.09*w),1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying vec3 vN,vV,vO;uniform vec3 uB,uC;uniform float uT,uK;void main(){float f=dot(normalize(vN),normalize(vV));float s=sin(atan(vO.x,vO.z)*3.+vO.y*6.-uT*4.)*.12;vec3 a=uB*vec3(1.,.72,.6),h=mix(uB,uC,.45);vec3 c=mix(a,uB,step(.3,f+s));c=mix(c,h,step(.52,f+s*1.6));c=mix(c,vec3(1.,.97,.86),step(.9-.14*uK,f+s*.8));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' }))); sun.visible = false; dyn.add(sun);
  let sunK = 0, sunGoal = 0, sunDrop = 0;
  const sigM = keep(new THREE.SpriteMaterial({ map: sigilTexture(), transparent: true, opacity: 0, depthWrite: false, fog: false }));  const sigil = new THREE.Sprite(sigM); sigil.visible = false; dyn.add(sigil); let sigK = 0;
  const shG = keep(new THREE.RingGeometry(0.001, 1, 28, 3)), shS = Float32Array.from(shG.attributes.position.array), shM = keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide, uniforms: { uO: { value: 0.34 } }, vertexShader: MVS, fragmentShader: 'varying vec2 vP;uniform float uO;void main(){float r=length(vP);gl_FragColor=vec4(.10,.10,.30,uO*(step(r,.72)*.55+step(r,1.)*.45));}' })); { const uv = shG.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, shS[i * 3], shS[i * 3 + 1]); } const shadow = new THREE.Mesh(shG, shM); shadow.frustumCulled = false; dyn.add(shadow);
  const layShadow = (h) => { const pa = shG.attributes.position, c = Math.cos(b.yaw), s = Math.sin(b.yaw), k = 1 / (1 + h * 0.12), wx = lerp(1.05, 2.0, b.pose.roll); for (let i = 0; i < pa.count; i++) { const lx = shS[i * 3] * wx * k, lz = shS[i * 3 + 1] * 2.9 * k; const x = b.x + lx * c + lz * s, z = b.z - lx * s + lz * c; pa.setXYZ(i, x, H(x, z) + 0.07, z); } pa.needsUpdate = true; shM.uniforms.uO.value = 0.36 * k; };

  // ---------- state ----------
  const pose0 = { y: 0, pit: 0, arch: 0, neck: 0, head: 0, look: 0, jaw: 0, squint: 0, ear: 0, tail: 0, tailX: 0, fan: 0, flare: 0, roll: 0, sit: 0, pawL: 0, pawR: 0, pawZ: 0, lean: 0, spread: 0, tilt: 0, aim: 0, str: 0, fold: 0, whip: 0 };
  const b = { root, name: BEAST_NAME, maxHp: 3900, hp: 3900, part: { head: 560, crest: 520, tail: 480 }, broken: {}, legsNext: 560, legsLimit: 560, enraged: false, rage: 1, rageK: 0, deadK: 0, x: 0, z: -34, yaw: 0, s: { name: 'idle', t: 0 },
    pose: { ...pose0 }, gait: 0, run: 0, phase: 0, speed: 0, air: 0, time: 0, dead: false, flash: 0, ground: 0, last: '', side: 1, blink: 2, mAng: 0, ax: 0, ay: 0, airT: 0, sigil: 0, debugFreeze: false,
    low: false, lowK: 0, finalIn: 0, lands: -1, blow: 0, holdT: 0, jolt: 0, joltS: 1 };   // low: below a third, for good. lands: when in this state (s.t) the next blow arrives, or -1; blow: which blow it is
  const T = { ...pose0 }, KEYS = Object.keys(pose0); const set = (name) => { if (b.s.name !== 'chase' && b.s.name !== 'stagger') b.last = b.s.name; b.s = { name, t: 0 }; }; b.setState = set;
  const wp = V(0, 0, 0), hitNodes = [
    { id: 'head', r: 1.0, w: -0.3, at: () => wp.set(0, 0, 0.55).applyMatrix4(B.head.matrixWorld) }, { id: 'crest', r: 1.05, w: -0.6, at: () => wp.set(0, 0.2, 0.1).applyMatrix4(B.neck1.matrixWorld) },
    { id: 'crest', r: 0.9, w: -0.4, at: () => wp.set(0, -0.1, 1.35).applyMatrix4(B.chest.matrixWorld) }, ...[6, 9, 12, 15].map((i) => ({ id: 'tail', r: 0.9, w: -0.4, at: () => { const o = (tails[0].o + i) * 3; return wp.set(P[o], P[o + 1], P[o + 2]); } })), { id: 'tail', r: 0.8, at: () => { const o = (tails[0].o + 3) * 3; return wp.set(P[o], P[o + 1], P[o + 2]); } },
    ...legs.map((l) => ({ id: 'legs', r: 0.66, w: 0.05, at: () => l.b[2].getWorldPosition(wp) })), { id: 'body', r: 1.25, at: () => B.spine.getWorldPosition(wp) }, { id: 'body', r: 1.2, at: () => B.chest.getWorldPosition(wp) }, { id: 'body', r: 1.1, at: () => B.pelvis.getWorldPosition(wp) }];
  b.hitNodes = hitNodes; const best = { id: '', pos: V(0, 0, 0) };
  b.queryHit = (p, radius) => { if (b.dead) return null; let bd = 1e9, id = null; for (const h of hitNodes) { const c = h.at(); const d = Math.hypot(c.x - p.x, (c.y - p.y) * 0.9, c.z - p.z) - h.r - radius; const pri = d + (h.w === undefined ? (h.id === 'body' ? 0.7 : -0.3) : h.w); if (d < 0 && pri < bd) { bd = pri; id = h.id; best.pos.copy(c); } } return id ? { id, pos: best.pos.clone() } : null; };

  const MULT = { head: 1.35, crest: 1.0, tail: 1.05, legs: 0.9, body: 0.8 };
  b.damage = (id, raw) => { if (b.dead) return null; const bare = b.broken.crest && (id === 'body' || id === 'crest'); const mult = (MULT[id] || 1) * (bare ? 1.55 : 1) * (b.s.name === 'topple' ? 1.2 : 1); const dealt = Math.round(raw * mult); b.hp -= dealt; b.flash = 0.55; let broke = null;
    if (id === 'legs') { b.legsNext -= dealt; if (b.legsNext <= 0 && b.s.name !== 'topple') { b.legsLimit *= 1.4; b.legsNext = b.legsLimit; broke = 'legs'; set('topple'); for (const q of stars) q.on = false; for (const l of legs) burst(l.b[2].getWorldPosition(v0), 5, U.uC.value, 3); fx.toast(BEAST_NAME + ' is grounded!'); fx.shake(0.7); } }
    else if (b.part[id] !== undefined && !b.broken[id]) { b.part[id] -= dealt; if (b.part[id] <= 0) { b.broken[id] = true; broke = id;
      if (id === 'head') { blades.visible = false; stumps.visible = true; burst(v0.set(0, 0.5, 0.4).applyMatrix4(B.head.matrixWorld), 22, U.uGold.value, 5); fx.toast('Brow blades snapped — a sealed eye tears open'); }
      if (id === 'crest') { for (const s of strands) if (s.grp === 'mane') { const k = s.seed; s.goal = k < 0.42 ? 0.42 + k * 0.5 : 0.01; s.thin = 0.62; } burst(B.neck1.getWorldPosition(v0), 30, U.uC.value, 5); fx.toast('Mane guttered — the howl core and its back are exposed'); }
      if (id === 'tail') { for (const s of strands) if (s.tail === 1 || s.tail === -1) s.goal = 0.2; for (const k of [1, 2]) { const o = (tails[k].o + 6) * 3; burst(v0.set(P[o], P[o + 1], P[o + 2]), 14, U.uC.value, 4); } fx.toast('Two ribbon tails cut'); }
      fx.shake(0.6); if (b.s.name !== 'topple') set('stagger'); } }
    if (b.hp <= 0) { b.hp = 0; b.dead = true; set('dead'); for (const s of stars) s.on = false; fx.toast(BEAST_NAME + ' lies down, and the dawn catches up with it.'); fx.shake(0.9); }
    else if (!b.enraged && b.hp < b.maxHp * 0.5) { b.enraged = true; b.rage = 1.25; if (b.s.name !== 'topple') set('roar'); fx.toast(BEAST_NAME + ' is enraged'); }
    else if (b.enraged && !b.low && b.hp < b.maxHp / 3) { b.low = true; b.finalIn = 6; if (b.s.name !== 'topple') set('roar'); fx.toast(BEAST_NAME + ' burns what it has left. Its paws leave fire.'); }
    return { dealt, quality: mult >= 1.2 ? 'weak' : mult < 0.85 ? 'tough' : 'normal', broke, killed: b.dead }; };

  const callStar = (x, z, delay) => { for (const s of stars) if (!s.on) { s.on = true; s.t = -delay; s.place(x, z, 0, 2.7, 2.7); return; } };

  // ---------- brain ----------
  function choose(dist, a) { const r = Math.random(), e = b.enraged, L = b.last;
    if (b.low && b.finalIn <= 0) return 'dawn';
    if (dist < 5.2) return a > 1.7 && L !== 'whip' ? 'whip' : r < 0.34 && L !== 'rake' ? 'rake' : r < 0.52 && L !== 'whip' ? 'whip' : r < 0.70 ? 'bite' : r < 0.84 && L !== 'howl' ? 'howl' : e && L !== 'weave' ? 'weave' : 'pounce';
    if (dist < 10) return r < 0.34 ? 'bite' : r < 0.6 ? 'pounce' : r < 0.8 ? (e && L !== 'weave' ? 'weave' : 'bite') : L === 'howl' ? 'bite' : 'howl';
    return r < 0.3 ? 'pounce' : r < 0.55 && L !== 'howl' ? 'howl' : e && r < 0.8 && L !== 'weave' ? 'weave' : 'bite'; }
  // per-frame context shared by the small action helpers (no closures are created while fighting)
  let px = 0, pz = 0, dx = 0, dz = 0, dist = 0, diff = 0, R1 = 1, nx = 0, nz = 0, DT = 0, grounded = true, gait = 0, run = 0, spd = 0;
  const turn = (r) => { b.yaw += clamp(diff, -r * DT, r * DT); T.lean = clamp(-diff, -1, 1) * 0.06; };
  const step = (v, ang = 0) => { b.x += Math.sin(b.yaw + ang) * v * DT; b.z += Math.cos(b.yaw + ang) * v * DT; spd = v; mAng = ang; };
  let mAng = 0;
  const hit = (d) => { if (!b.s.hit) { b.s.hit = true; b.holdT = 0.08; fx.hitPlayer(d, nx, nz); } };       // the blow stays in what it met for a moment
  const JAWS = 3.9; const lands = (t, n) => { b.lands = t; if (b.s.bn !== n) { b.s.bn = n; b.blow++; } };
  // one dash along a fixed lane; returns true while running
  const dash = (t0, lane, sp, dmg) => { const s = b.s, u = s.t - t0; if (s.lane !== lane) { s.lane = lane; s.hit = false; s.gT = 0; s.fT = 0; b.yaw = lane.yaw; s.e = 0; }
    const L = lane.len, D = L / sp, k = clamp(u / D, 0, 1), e = k < 0.85 ? k * 1.08 : 1 - Math.pow((1 - k) / 0.15, 2) * 0.082; b.x += Math.sin(lane.yaw) * L * (e - s.e); b.z += Math.cos(lane.yaw) * L * (e - s.e); s.e = e; /* in steps, so the land can turn it aside */ spd = sp * (1 - k * 0.4); gait = 1; run = 1; if (u < D) { b.run = Math.max(b.run, 0.95); b.gait = 1; b.phase = (0.34 + smooth(0.28, 0.66, k)) % 1; b.hop = 0.5 * (1 - Math.abs(2 * smooth(0.28, 0.66, k) - 1)); } T.neck = 0.55; T.head = -0.45; T.jaw = k < 0.72 ? 1.15 : 0.05; T.y = -0.42; T.aim = 0.35; T.str = 0.5; T.pit = 0.03; T.ear = 1; T.squint = 0.7; T.look = 0; T.tail = 0.02; b.kPose = 18;
    head2.set(0, 0, 0.6).applyMatrix4(B.head.matrixWorld); const ahead = dx * Math.sin(lane.yaw) + dz * Math.cos(lane.yaw) - JAWS; if (!s.hit && ahead > 0) b.lands = s.t + ahead / (sp * 1.08); if (u < D && (Math.hypot(head2.x - px, head2.z - pz) < 1.6 || dist < 1.6)) hit(dmg); if (b.low && u < D && u - s.fT > 0.1) { s.fT = u; fireAt(b.x - Math.sin(lane.yaw) * 2, b.z - Math.cos(lane.yaw) * 2); } if (b.enraged && u < D && u - (s.gT || 0) > 0.055) { s.gT = u; ghost(); } return u < D; };
  const aim = (lane, x, z, tx, tz, over) => { const ax = tx - x, az = tz - z; lane.yaw = Math.atan2(ax, az); lane.len = clamp(Math.hypot(ax, az) + over, 9, 26); lane.place(x, z, lane.yaw, 1.7, lane.len); lane.ex = x + Math.sin(lane.yaw) * lane.len; lane.ez = z + Math.cos(lane.yaw) * lane.len; };
  const DONE = () => set('chase');
  function think(dt, player) {
    const s = b.s; s.t += dt; for (let i = 0; i < KEYS.length; i++) T[KEYS[i]] = 0; for (const m of marks) m.goal = 0;
    px = player.pos.x; pz = player.pos.z; dx = px - b.x; dz = pz - b.z; dist = Math.hypot(dx, dz); diff = wrap(Math.atan2(dx, dz) - b.yaw); R1 = b.rage; nx = dx / (dist || 1); nz = dz / (dist || 1); DT = dt; grounded = player.pos.y - H(px, pz) < 1.1; gait = run = spd = 0; mAng = 0; b.air = 0; b.kPose = 7; b.sigG = 0; b.lands = -1; sunGoal = 0; T.aim = 1; if (b.low) b.finalIn -= dt;
    T.look = clamp(diff, -1, 1); T.neck = 0.5; T.head = -0.30; T.squint = 0.32;
    switch (s.name) {
      case 'idle': T.neck = -0.02; T.head = 0.02; T.squint = 0.2; T.tail = 0.05; if ((dist < 30 || b.hp < b.maxHp) && !b.debugFreeze) set('roar'); break;
      case 'roar': { turn(1.4); if (s.back === undefined) s.back = b.enraged && (b.rageK < 0.5 || (b.low && b.lowK < 0.5)) && dist < 10 ? 0.62 : 0; const u = s.t - s.back; // the change happens where the player can see it: it springs clear first
        if (u < 0) { const k = s.t / s.back; step(-lerp(24, 12, k)); spd = 0; b.air = Math.sin(k * Math.PI) * 1.7; b.airT = lerp(0.15, 0.85, k); T.pit = lerp(-0.35, 0.1, k); T.str = -0.4; T.neck = 0.7; T.head = -0.3; T.jaw = 0.7; T.squint = 1; T.ear = 1; T.tail = 0.7; T.fan = 1; b.kPose = 14; } else if (u < 0.75) { T.neck = 0.95; T.head = 0.35; T.y = -0.75; T.pit = 0.12; T.str = -0.5; T.aim = 0; T.squint = 0.95; T.ear = 0.8; T.arch = 0.25; T.flare = -0.25; } else { T.neck = 0.30; T.head = -0.10 + Math.sin(u * 9) * 0.03; T.jaw = 1.3; T.pit = -0.12; T.y = 0.1; T.aim = 0.75; T.flare = 1; T.tail = 0.6; T.fan = 1; T.ear = 0.8; T.squint = 0.45; T.spread = 0.5; b.kPose = 11; b.sigG = b.enraged ? 1 : 0.6; if (b.enraged) { T.y = -0.85; T.pit = 0.16; T.neck = 0.72; T.spread = 1; T.arch = 0.3; T.str = -0.2; } if (!s.f) { s.f = 1; fx.shake(0.85); fx.roar(); v0.set(b.x, b.ground + 0.3, b.z); burst(v0, 34, U.uC.value, 7); if (b.enraged) { ghost(); burst(B.neck1.getWorldPosition(v0), 26, U.uC.value, 6); } } } if (u > 2.5 && !b.debugFreeze) DONE(); break; }
      case 'chase': { if (!s.w) { s.w = (b.low ? 0.8 : b.enraged ? 1.0 : 1.3) + Math.random() * 0.9; b.side = Math.random() < 0.5 ? 1 : -1; } gait = 1;
        if (dist > 11) { turn(2.6 * R1); step((dist > 18 ? 9 : 6) * R1); run = dist > 18 ? 0.8 : 0.35; T.neck = 0.55; } // stalk: head low, chest toward the player, circling sideways without breaking eye contact
        else { const near = 1 - smooth(5, 8.5, dist), want = wrap(diff - b.side * 0.34); b.yaw += clamp(want, -1.9 * R1 * dt, 1.9 * R1 * dt); step(lerp(3.6, 2.2, near) * R1, b.side * lerp(0.6, 1.8, near)); T.neck = 1.05; T.head = -0.42; T.y = -0.62; T.pit = 0.09; T.squint = 0.55; T.ear = 0.35; T.tail = -0.42; T.fan = 0.5; T.jaw = 0.18; }
        if (b.low) { const l = Math.sin(b.phase * 6.283); T.y -= 0.16 + 0.12 * Math.max(0, l); T.jaw = 0.7 + 0.16 * Math.sin(b.time * 7); T.lean += 0.07 * l; T.flare = 0.7; T.tail = -0.55; T.neck += 0.1 * l; }                // worn: it drags one side, jaws open, and burns higher
        if (s.t > s.w && dist < 24 && !b.debugFreeze) set(choose(dist, Math.abs(diff))); break; }
      case 'bite': { const W = (s.n ? 0.7 : 0.9) / (s.n ? 1 : R1 * 0.97), l = lanes[0]; if (s.t < W) lands(W + Math.max(0, dist - JAWS) / 36.7, 0); else if (s.t < W + 0.5) b.lands = s.land || W; if (s.t < W) s.land = b.lands; if (s.t < W) { if (s.t < W * 0.6) { turn(6); aim(l, b.x, b.z, px, pz, 6); s.yl = l.yaw; } b.yaw += clamp(wrap(l.yaw - b.yaw), -8 * dt, 8 * dt); show(l, s.t / W); // chest to the ground, haunches high, shuffling back onto the spring
          if (s.t < W * 0.75) step(-1.5); T.y = -0.95; T.pit = 0.36; T.neck = 0.62; T.head = -0.55; T.jaw = 0.55; T.squint = 1.05; T.ear = 1; T.tail = 0.55; T.fan = 0.35; T.flare = 0.15; T.arch = 0.2; T.str = -0.55; T.spread = 0.55; T.tilt = Math.sin(s.t * 34) * 0.02 * s.t; b.kPose = 9; }
        else if (dash(W, l, 34, 22)) show(l, 1); else { const u = s.t - W - l.len / 34; T.neck = 0.8; T.head = -0.2; T.spread = 0.5; if (u < 0.38) { T.y = -0.8; T.pit = -0.20; T.str = -0.4; T.jaw = 0; b.kPose = 14; if (!s.sk) { s.sk = 1; for (let i = 0; i < 10; i++) mote(b.x + (Math.random() - 0.5) * 2, b.ground + 0.15, b.z + (Math.random() - 0.5) * 2, Math.sin(b.yaw) * 5 + (Math.random() - 0.5) * 3, 1 + Math.random() * 2, Math.cos(b.yaw) * 5 + (Math.random() - 0.5) * 3, 0.6, 1.6, U.uC.value, 6); } } else { T.y = -0.4; T.jaw = 0.45; T.tail = -0.6; if (u > 0.7) turn(2.0); } if (!s.n && b.enraged && u > 0.45) { b.s = { name: 'bite', t: 0, n: 1 }; } else if (u > 1.25) DONE(); } break; }
      case 'pounce': { const W = 0.92 / R1, A1 = 0.66; if (s.t < W + A1 + 0.1) lands(W + A1, 0); if (s.t < W) { turn(5); s.tx = px - nx * 0.6; s.tz = pz - nz * 0.6; if (s.t < W * 0.8) { disc.place(s.tx, s.tz, 0, 3.8, 3.8); } else { s.tx = disc.x; s.tz = disc.z; } show(disc, s.t / (W + A1)); // weight thrown back onto folded haunches, forepaws light, tails fanned high
          T.y = -1.15; T.pit = -0.34; T.str = -0.5; T.neck = 0.75; T.head = -0.25; T.squint = 0.95; T.ear = 0.7; T.tail = 0.95; T.fan = 1.25; T.jaw = 0.3; T.flare = 0.35; const l = b.side > 0 ? 'pawL' : 'pawR'; T[l] = 0.22 + 0.1 * Math.sin(s.t * 11); b.kPose = 9; }
        else if (s.t < W + A1) { if (!s.f) { s.f = 1; s.sx = b.x; s.sz = b.z; s.tx = disc.x; s.tz = disc.z; b.yaw = Math.atan2(s.tx - b.x, s.tz - b.z); v0.set(b.x, b.ground + 0.2, b.z); burst(v0, 10, U.uC.value, 4); } const k = (s.t - W) / A1; b.airT = k; b.x += (s.tx - s.sx) * (k - (s.k || 0)); b.z += (s.tz - s.sz) * (k - (s.k || 0)); s.k = k; b.air = Math.sin(Math.pow(k, 0.86) * Math.PI) * 4.4; show(disc, s.t / (W + A1)); T.pit = lerp(-0.85, 0.85, smooth(0.08, 0.95, k)); T.str = k < 0.32 ? 0.9 : k < 0.62 ? -0.7 : 0.55; T.arch = k > 0.3 && k < 0.65 ? 0.55 : -0.12; T.neck = lerp(0.35, 0.3, k); T.head = -0.3; T.aim = 0.7; T.jaw = k > 0.45 ? 1.2 : 0.2; T.ear = 1; T.flare = k > 0.6 ? 0.7 : 0.1; T.tail = lerp(-0.45, 0.5, k); T.fan = k; b.kPose = 15; if (b.enraged && s.t - (s.gT || 0) > 0.11) { s.gT = s.t; ghost(); } }
        else { const u = s.t - W - A1; if (!s.g) { s.g = 1; fx.shake(0.95); v0.set(b.x, b.ground + 0.2, b.z); burst(v0, 26, U.uC.value, 7); b.x += (s.tx - s.sx) * (1 - (s.k || 0)); b.z += (s.tz - s.sz) * (1 - (s.k || 0)); if (Math.hypot(px - disc.x, pz - disc.z) < 3.8 && Math.hypot(b.x - disc.x, b.z - disc.z) < 3.5 && grounded) hit(30); if (b.enraged) waveAt(b.x, b.z); if (b.low) for (let i = 0; i < 5; i++) fireAt(b.x + Math.sin(b.yaw + 1.2 + i * 0.97) * 3.4, b.z + Math.cos(b.yaw + 1.2 + i * 0.97) * 3.4); } T.y = u < 0.3 ? -1.75 : u < 0.6 ? -0.9 : -0.35; T.pit = u < 0.3 ? 0.2 : 0.03; T.arch = u < 0.3 ? 0.3 : 0; T.str = u < 0.3 ? -0.3 : 0; T.jaw = u < 0.2 ? 0.9 : 0.45; T.neck = u < 0.4 ? 0.12 : 0.8; T.head = u < 0.4 ? 0.1 : -0.3; T.aim = u < 0.4 ? 0.3 : 1; T.flare = u < 0.35 ? 0.9 : 0; T.spread = u < 0.5 ? 1.2 : 0.3; T.tail = u < 0.3 ? 0.4 : -0.65; T.fan = 0.8; b.kPose = u < 0.3 ? 20 : 6; if (u > 1.25) DONE(); } break; }
      case 'whip': { const W = 0.95 / R1, S1 = 0.62, tn = (tails[0].o + 13) * 3, ta = Math.atan2(P[tn] - b.x, P[tn + 2] - b.z); if (!s.dir) s.dir = diff > 0 ? 1 : -1; { const from = s.t < W ? b.yaw + Math.PI : s.a0 || 0, rel = ((Math.atan2(dx, dz) - from) * s.dir % 6.28318 + 6.28318) % 6.28318; if (s.t < W) lands(W + 0.12 + Math.max(0, rel - 0.25) / 10.5, 0); else if (s.t < W + S1 + 0.2) { if (!s.hit && s.sw !== undefined && s.sw < rel - 0.25) s.land = s.t + (rel - 0.25 - s.sw) / 10.5; b.lands = s.land || W; } } if (s.t < W) { b.yaw -= s.dir * 0.55 * dt; sweep.place(b.x, b.z, 0, 7, 7); sweep.m.uniforms.uA0.value = b.yaw + Math.PI; sweep.m.uniforms.uDir.value = s.dir; show(sweep, s.t / W); // tails gathered high and to one side, hips cocked
          T.tail = 1.0; T.fan = 0.35; T.tailX = -s.dir * 1.0; T.y = -0.7; T.pit = 0.2; T.neck = 0.45; T.squint = 0.95; T.ear = 0.8; T.flare = 0.2; T.lean = s.dir * 0.22; T.arch = 0.3; T.str = -0.35; T.spread = 0.5; T.jaw = 0.35; }
        else if (s.t < W + S1 + 0.2) { const k = (s.t - W) / S1; if (!s.f) { s.f = 1; s.a0 = b.yaw + Math.PI; s.pa = ta; s.sw = 0; slashAt(0, ta, s.dir); fx.shake(0.3); } show(sweep, 1); if (k < 1) b.yaw += s.dir * Math.PI * 2 * dt / S1 * (1.3 - 0.6 * k); s.sw += wrap(ta - s.pa) * s.dir; s.pa = ta; slU.uHead.value = ta; slT = 0; // the hit follows the tails themselves
          T.tail = -0.62; T.whip = 1; T.fan = 0.45; T.tailX = -s.dir * 0.25; T.y = -0.65; T.pit = -0.05; T.lean = -s.dir * 0.28; T.aim = 0; T.look = 0; T.spread = 0.6; gait = 0.6; run = 0.4; T.jaw = 0.8; b.kPose = 16; const rel = ((Math.atan2(dx, dz) - s.a0) * s.dir % 6.28318 + 6.28318) % 6.28318; if (dist < (b.broken.tail ? 4.6 : 6.9) && s.sw > rel - 0.25 && s.sw < rel + 1.0 && player.pos.y - H(px, pz) < 0.85) hit(26); if (b.enraged && s.t - (s.gT || 0) > 0.1) { s.gT = s.t; ghost(); } }
        else { T.y = -0.6; T.neck = 0.95; T.jaw = 0.6; T.str = -0.1; T.tail = -0.75; T.fan = 0.9; T.spread = 0.5; if (s.t > W + S1 + 1.6) DONE(); } break; }
      case 'howl': { const W = 0.9 / R1, N = b.enraged ? 8 : 5; if (s.t < W) { turn(3); T.neck = 0.75; T.head = 0.25; T.aim = 0.2; T.sit = 0.9; T.squint = 0.95; T.flare = -0.2; T.ear = 0.6; b.sigG = 0.35; } else { T.sit = 1; T.neck = 0.34 + Math.sin(s.t * 2.2) * 0.05; T.head = -0.44; T.aim = 0; T.look = b.side * (0.95 + Math.sin(s.t * 1.5) * 0.12); T.jaw = 0.95; T.flare = 0.8; T.tail = 0.25; T.fan = 1.2; T.ear = 1; T.squint = 1.2; b.sigG = 1; if (!s.f) { s.f = 1; fx.roar(); fx.shake(0.45); for (let i = 0; i < N; i++) { const a = i * 2.4 + Math.random(), r = i === 0 ? 0 : 2.6 + (i % 3) * 1.7; callStar(px + Math.cos(a) * r, pz + Math.sin(a) * r, i * 0.16); } } if (s.t > W + 2.2) { T.jaw = 0.15; T.neck = 0.7; T.head = 0; T.aim = 0.8; T.flare = 0; b.sigG = 0; } if (s.t > W + 2.9) DONE(); } break; }
      case 'rake': { const W = 0.76 / Math.min(R1, 1.2), l = b.side > 0 ? 'pawL' : 'pawR', S2 = 0.2; if (s.t < W + 0.2) lands(W + 0.07, 0); if (s.t < W) { const k = smooth(0, 0.55, s.t / W), up = smooth(0.35, 0.95, s.t / W); turn(3.2); cone.place(b.x, b.z, b.yaw, 6.1, 6.1); cone.m.uniforms.uDir.value = -b.side; show(cone, s.t / W); // sinks onto its haunches, then rises over them with the paw drawn back past its ear
          T[l] = 0.5 * k + 1.25 * up; T.pawZ = -0.55 * up; T.pit = -0.12 * k - 0.5 * up; T.y = -0.75 * k + 0.62 * up; T.neck = 0.5 + 0.4 * up; T.head = -0.1; T.look = b.side * 0.55 * up; T.lean = -b.side * (0.14 * k + 0.26 * up); T.str = -0.55 * k; T.arch = 0.25 * k; T.jaw = 0.35 + 0.6 * up; T.squint = 0.95; T.ear = 0.9; T.tail = 0.35 + 0.4 * up; T.fan = 0.7; T.spread = 0.35 * k; if (s.t < W * 0.5) step(-1.3); b.kPose = 13; }
        else if (s.t < W + S2) { const k = (s.t - W) / S2; if (!s.f) { s.f = 1; slashAt(1, b.yaw + 1.05 * b.side, -b.side); fx.shake(0.35); } slU.uHead.value = b.yaw + b.side * lerp(1.05, -1.5, k); slT = 0; show(cone, 1); T[l] = 0.3; T.pawZ = 1.9; T.pit = 0.32; T.y = -0.85; T.neck = 0.55; T.look = -b.side * 0.5; T.jaw = 1.1; T.lean = b.side * 0.34; T.str = 0.6; T.arch = -0.12; step(13); b.kPose = 30; if (k > 0.35 && dist < 5.9 && Math.abs(diff) < 1.0 && grounded) hit(20); }
        else { const u = s.t - W - S2; if (u < 0.22) { T.pit = 0.32; T.y = -0.95; T.lean = b.side * 0.3; T.look = -b.side * 0.4; T.neck = 0.6; T.jaw = 0.8; T.spread = 0.5; T.str = 0.35; b.kPose = 20; } else { T.y = -0.4; T.pit = 0.05; T.neck = 0.8; T.jaw = 0.3; } if (b.enraged && !s.n && u > 0.3) { b.side *= -1; b.s = { name: 'rake', t: 0.04, n: 1 }; } else if (u > 0.95) DONE(); } break; }
      case 'weave': { // enraged: three crossing lanes drawn at once, then run in order
        const W = 1.1; if (s.t < W) { lands(W + Math.max(0, dist - JAWS) / 41, 0); s.land = b.lands; turn(4); if (s.t < W * 0.6) { aim(lanes[0], b.x, b.z, px, pz, 6.5); const a = lanes[0].yaw; for (let i = 1; i < 3; i++) { const p = lanes[i - 1]; aim(lanes[i], p.ex, p.ez, px + Math.cos(a) * (i === 1 ? 1.6 : -1.6), pz - Math.sin(a) * (i === 1 ? 1.6 : -1.6), 6.5); } } for (let i = 0; i < 3; i++) show(lanes[i], s.t / W - i * 0.12); T.y = -1.1; T.pit = 0.34; T.neck = 0.62; T.head = -0.5; T.squint = 1; T.ear = 1; T.flare = 0.6; T.tail = 0.8; T.fan = 1.2; T.arch = 0.25; T.str = -0.55; T.spread = 0.7; T.jaw = 0.8; b.kPose = 9; if (s.t - (s.gT || 0) > 0.2) { s.gT = s.t; ghost(); } }
        else { let t0 = W, run2 = false; for (let i = 0; i < 3; i++) { const D = lanes[i].len / 38 + 0.24; if (s.t < t0 + D) { for (let j = i; j < 3; j++) show(lanes[j], 1); b.lands = s.land; const run3 = dash(t0, lanes[i], 38, 20); s.land = b.lands; if (i < 2 && (s.hit || b.lands < s.t - 0.02)) { const n = lanes[i + 1], far = (px - lanes[i].ex) * Math.sin(n.yaw) + (pz - lanes[i].ez) * Math.cos(n.yaw) - JAWS; lands(t0 + D + Math.max(0, far) / 41, i + 1); s.land = b.lands; } if (!run3 && i < 2) { b.yaw += clamp(wrap(lanes[i + 1].yaw - b.yaw), -14 * dt, 14 * dt); T.y = -0.6; T.lean = 0.2; } run2 = true; break; } t0 += D; } if (!run2) { const u = s.t - t0; T.y = -0.95 + Math.sin(s.t * 7) * 0.05; T.pit = 0.24; T.neck = 1.0; T.head = -0.15; T.jaw = 0.75 + Math.sin(s.t * 7) * 0.12; T.squint = 0.6; T.spread = 0.9; T.tail = -0.35; T.ear = 0.7; T.aim = 0.35; if (u > 2.1) DONE(); } } break; }
      case 'dawn': { const L = DAWN, B0 = 0.62; if (s.back === undefined) { s.back = dist < 11 ? 1 : 0; b.finalIn = 26; } if (s.t < L + 0.1) lands(L, 0); // the last howl: clear, seated, the dawn gathering over its head; then it rears and brings it down on everybody
        if (s.t < B0) { if (s.back) { const k = s.t / B0; turn(5); step(-lerp(24, 12, k)); spd = 0; b.air = Math.sin(k * Math.PI) * 1.8; b.airT = lerp(0.15, 0.85, k); T.pit = lerp(-0.35, 0.1, k); T.str = -0.4; T.neck = 0.7; T.jaw = 0.7; T.squint = 1; T.ear = 1; T.tail = 0.7; T.fan = 1; b.kPose = 14; } else { T.y = -0.7; T.neck = 0.9; T.head = 0.2; } }
        else if (s.t < L - 0.62) { const k = (s.t - B0) / (L - 0.62 - B0), sh = k * k * 0.035; turn(1.5); T.sit = 1; T.neck = 0.14 + Math.sin(s.t * 31) * sh; T.head = -0.62; T.aim = 0; T.look = Math.sin(s.t * 23) * sh * 2; T.jaw = 1.0; T.flare = 0.5 + 0.6 * k; T.tail = 0.4 + 0.5 * k; T.fan = 1.3; T.ear = 1; T.squint = 1.2; b.sigG = 1; sunGoal = 0.25 + 0.75 * k; if (!s.r) { s.r = 1; fx.roar(); } if ((s.mT = (s.mT || 0) - dt) < 0) { s.mT = 0.035; const a = Math.random() * 6.28, q = 5 + Math.random() * 3; mote(sun.position.x + Math.cos(a) * q, sun.position.y - 2 + Math.random() * 4, sun.position.z + Math.sin(a) * q, -Math.cos(a) * q * 1.6, 0.4, -Math.sin(a) * q * 1.6, 0.6, 2.4, U.uC.value); } }
        else if (s.t < L) { const k = (s.t - L + 0.62) / 0.62; sunGoal = 1; sunDrop = smooth(0.72, 1, k); b.sigG = 1; if (k < 0.72) { T.pit = -0.72; T.y = 0.15; T.pawL = T.pawR = 1.3; T.pawZ = -0.2; T.neck = 0.35; T.head = -0.4; T.str = -0.4; T.jaw = 1.2; T.tail = -0.3; T.fan = 1.3; T.aim = 0.2; b.kPose = 13; } else { T.pit = 0.4; T.y = -1.3; T.pawL = T.pawR = 0.2; T.pawZ = 1.2; T.neck = 0.3; T.head = 0.2; T.jaw = 1.3; T.str = 0.5; b.kPose = 28; } T.squint = 1.1; T.ear = 1; T.flare = 1; }
        else { const u = s.t - L; if (!s.f) { s.f = 1; b.holdT = 0.1; sunK = 0; fx.shake(1); v0.set(b.x + Math.sin(b.yaw) * 2.6, b.ground + 0.4, b.z + Math.cos(b.yaw) * 2.6); burst(v0, 40, U.uC.value, 12); waveAt(b.x, b.z); wv.hit = true; for (let i = 0; i < 6; i++) fireAt(b.x + Math.sin(i * 1.047) * 5, b.z + Math.cos(i * 1.047) * 5); if (fx.area) fx.area(52, b.x, b.z, 34, 99, true); } // spent: a long opening
          T.y = u < 0.5 ? -1.7 : -1.25 + Math.sin(s.t * 6) * 0.06; T.pit = 0.22; T.spread = 1.1; T.neck = 0.2; T.head = 0.15; T.jaw = 0.8 + Math.sin(s.t * 6) * 0.15; T.aim = 0; T.tail = -0.7; T.fan = 0.2; T.squint = 0.8; T.ear = 0.8; b.kPose = u < 0.3 ? 20 : 5; if (u > 3.0) DONE(); } break; }
      case 'stagger': { const k = s.k === undefined ? 0.7 : s.k, D = 0.75 + 1.0 * k, q = clamp(s.t / D, 0, 1), o = 1 - q, sd = b.joltS; // by strength: the head is thrown aside, it is driven back over its own paws, catches itself, shakes its head clear
        if (s.t < 0.16) { T.neck = 1.0; T.head = 0.35; T.look = sd * 1.0; T.tilt = sd * 0.5 * k; T.pit = -0.34 * k; T.y = -0.35; T.lean = -sd * 0.3 * k; T.jaw = 1.2; T.str = -0.5; step(-15 * k, sd * 0.5); b.kPose = 24; }
        else if (s.t < 0.62) { const a = (s.t - 0.16) / 0.46; gait = 1; step(-5.5 * k * (1 - a), sd * 0.7); T.neck = 0.4; T.head = 0.25; T.look = sd * 0.7 * (1 - a); T.tilt = -sd * 0.22 * k; T.pit = 0.16 * k; T.y = -0.9 * k - 0.2; T.lean = sd * 0.26 * k; T.spread = 0.9; T.jaw = 0.8; b.kPose = 12; }
        else { T.neck = 0.2 + 0.25 * q; T.head = 0.15; T.y = -0.75 * o * k - 0.35; T.pit = 0.12 * k; T.spread = 0.7 * o; T.jaw = 0.6; T.look = Math.sin(s.t * 19) * 0.55 * o; T.tilt = Math.sin(s.t * 19 + 0.7) * 0.42 * o * k; b.kPose = 15; }
        T.squint = 1; T.ear = 1; T.aim = 0; T.tail = -0.4; T.fan = 0.2; if (s.t > D) DONE(); break; }
      case 'topple': T.roll = 1; T.jaw = 0.45; T.neck = 0.25 + Math.sin(s.t * 3) * 0.12; T.head = 0.1; T.squint = 0.7; T.ear = 0.8; T.look = 0; T.aim = 0; T.tail = -0.25; const lie = s.long ? 5.2 : 4.1; if (s.t > lie) { T.roll = 0; T.y = -1.2; } if (s.t > lie + 0.8 && !b.debugFreeze) { if (b.enraged && (b.rageK < 0.5 || (b.low && b.lowK < 0.5))) set('roar'); else DONE(); } break;
      case 'dead': { const u = s.t - 0.45; T.aim = 0; T.look = 0; T.ear = 0.6; if (u < 0) { T.look = b.joltS * 0.9; T.neck = 0.95; T.head = 0.4; T.tilt = b.joltS * 0.4; T.pit = 0.2; T.y = -1.15; T.spread = 1; T.jaw = 1.2; T.squint = 1.2; T.tail = -0.5; step(-6 * (1 + u / 0.45)); b.kPose = 20; } else if (u < 1.5) { // one last howl, the light leaving it upward; then it folds down over its forepaws as if to sleep
          T.neck = -0.12; T.head = -0.72; T.jaw = 0.9; T.squint = 1.2; T.flare = 1; T.y = -0.2; T.spread = 0.5; T.tail = 0.3; T.fan = 0.8; b.sigG = 1; } else if (u < 2.5) { T.neck = 0.55; T.head = 0.1; T.y = -1.35; T.fold = 0.55; T.jaw = 0.25; T.squint = 1.35; b.kPose = 4; b.sigG = 0.4; } else { T.y = -2.2; T.fold = 1; T.neck = 0.66; T.head = 0.12; T.jaw = 0; T.squint = 1.9; T.tail = -0.35; T.fan = 0.3; T.tilt = 0.12; b.kPose = 3; } break; }
    }
    if (b.jolt > 0.01) { const j = b.jolt; T.neck += 0.55 * j; T.head += 0.4 * j; T.tilt += 0.45 * j * b.joltS; T.look += 0.6 * j * b.joltS; T.pit -= 0.16 * j; T.y -= 0.3 * j; T.jaw = Math.max(T.jaw, j); b.kPose = Math.max(b.kPose, 9 + 14 * j); b.jolt = Math.max(0, j - dt * 3.4); }
    b.gait = lerp(b.gait, gait, Math.min(1, dt * 8)); b.run = lerp(b.run, run, Math.min(1, dt * 9)); b.speed = lerp(b.speed, Math.abs(spd), Math.min(1, dt * 14)); b.mAng += clamp(mAng - b.mAng, -5 * dt, 5 * dt); b.sigil = lerp(b.sigil, b.sigG, Math.min(1, dt * 6));
  }
  const DAWN = 5.4; b.DAWN = DAWN;
  const head2 = V(0, 0, 0), aimP = V(0, 0, 0), OFFW = [0.25, 0.75, 0, 0.5], OFFR = [0.5, 0.62, 0, 0.12];

  // ---------- pose → bones ----------
  function solve(dt) {
    const p = b.pose, tm = b.time, k = Math.min(1, dt * b.kPose); for (let i = 0; i < KEYS.length; i++) p[KEYS[i]] = lerp(p[KEYS[i]], T[KEYS[i]], k);
    b.ground = H(b.x, b.z); root.position.set(b.x, b.ground, b.z); root.rotation.y = b.yaw; const alive = 1 - b.deadK, br = Math.sin(tm * 1.9) * alive, g = b.gait, r = b.run;
    const duty = lerp(0.62, 0.34, r), reach = lerp(0.62, 1.6, r); b.phase = (b.phase + dt * Math.max(0.55, b.speed) * duty / (2 * reach) * (g > 0.02 ? 1 : 0)) % 1; const gp = b.phase * Math.PI * 2;
    const slope = (H(b.x + Math.sin(b.yaw) * 1.6, b.z + Math.cos(b.yaw) * 1.6) - H(b.x - Math.sin(b.yaw) * 1.6, b.z - Math.cos(b.yaw) * 1.6)) / 3.2;
    const roll = smooth(0, 1, p.roll) * 1.5, cy = 3.25; rig.rotation.z = roll + p.lean * 0.5; rig.position.set(cy * Math.sin(roll), b.air + (roll > 0.01 ? lerp(0, 1, smooth(0, 1.2, roll)) * (0.72 - cy * Math.cos(roll)) * Math.min(1, roll) : 0), 0); const cm = Math.cos(b.mAng), sm = Math.sin(b.mAng);
    const bob = g * (Math.sin(gp * (r > 0.5 ? 1 : 2)) * lerp(0.05, 0.2, r)), gal = g * r * Math.sin(gp + 0.8); const sit = p.sit;
    trunk.position.set(0, REST.trunk[1] + p.y * 0.95 + bob + br * 0.025 - sit * 1.42, REST.trunk[2] - sit * 0.3); trunk.rotation.set(p.pit - slope * 0.8 * (1 - p.roll) + gal * 0.17 - sit * 0.78, 0, p.lean); const str = p.str + gal * 0.45; B.chest.position.z = REST.chest[2] - REST.trunk[2] + str * 0.34; B.pelvis.position.z = REST.pelvis[2] - REST.trunk[2] - str * 0.30;
    const arch = p.arch - gal * 0.24; B.pelvis.rotation.x = -arch - sit * 0.15; B.spine.rotation.x = 0; B.chest.rotation.x = arch * 0.7 - br * 0.012 + sit * 0.1; B.pelvis.rotation.y = Math.sin(gp) * 0.06 * g * (1 - r); B.chest.rotation.y = -Math.sin(gp) * 0.05 * g * (1 - r);
    const nk = p.neck, tp = p.pit; B.neck1.rotation.set(nk * 0.95 - tp * 0.5 + br * 0.02 - gal * 0.12, p.look * 0.3, 0); B.neck2.rotation.set(nk * 0.75 - tp * 0.3 + Math.sin(tm * 1.9 - 0.7) * 0.02 * alive, p.look * 0.35, 0); B.head.rotation.set(p.head * 1.15 + Math.sin(tm * 1.9 - 1.3) * 0.025 * alive - gal * 0.08 - nk * 0.55 + b.ax * 0.7, p.look * 0.45 + b.ay, p.tilt + p.look * -0.08); B.neck2.rotation.x += b.ax * 0.3;
    B.jaw.rotation.x = p.jaw * 0.66 + (p.jaw > 0.7 ? Math.sin(tm * 31) * 0.02 : 0);
    // Ears turn toward the gaze before the heavy mane follows. Offset their
    // flicks and soften both ends of each impulse so the silhouette never pops.
    const listen = alive * (1 - p.ear) * (1 - 0.7 * g * r);
    const flick = listen * Math.pow(Math.max(0, Math.sin(tm * 1.6)), 36);
    const bearing = clamp(p.look * .34 + b.ay * .4, -.32, .32) * listen;
    B.earL.rotation.set(-p.ear * .75 + flick * Math.sin(tm * 32) * .15, bearing, -p.ear * .22 - flick * .18);
    B.earR.rotation.set(-p.ear * .75 + flick * Math.sin(tm * 32 - 1.4) * .08, bearing, p.ear * .22 + flick * .11);
    rig.updateMatrix(); trunk.updateMatrix(); root.updateMatrixWorld(true); m0.copy(rig.matrixWorld).invert();
    const cyw = Math.cos(b.yaw), syw = Math.sin(b.yaw), flat = 1 - Math.min(1, p.roll * 1.6), airK = smooth(0, 1.4, b.air);
    for (let i = 0; i < 4; i++) { const l = legs[i]; let ph = b.phase + lerp(OFFW[i], OFFR[i], r > 0.5 ? 1 : 0); ph -= Math.floor(ph); let fz = 0, up = 0, fl = 0; if (ph < duty) fz = reach * (1 - 2 * ph / duty); else { const u = (ph - duty) / (1 - duty); fz = reach * (-1 + 2 * smooth(0, 1, u)); up = Math.sin(u * Math.PI) * lerp(0.34, 0.75, r); fl = Math.sin(u * Math.PI) * lerp(0.7, 1.15, r); } const fz0 = fz;
      const paw = l.front ? (l.sx > 0 ? p.pawL : p.pawR) : 0; let x = l.ankle.x * l.sx * l.sx + l.sx * (p.spread * 0.4) + l.sx * -0.12 * g * r + fz0 * g * sm * 0.75, y = l.ankle.y + up * g, z = l.ankle.z + fz * g * cm; const fo = l.front ? p.fold : Math.max(p.fold, sit * 0.92); fl *= g;
      if (l.front) { z += p.spread * 0.45 - sit * 0.55; } else { z += -p.spread * 0.3 + sit * 0.35; } y += paw * 1.55; z += paw * (0.55 + p.pawZ * 0.9); fl += paw * (0.9 - Math.max(0, p.pawZ) * 0.9); x -= l.sx * paw * Math.max(0, p.pawZ) * 0.5;
      if (airK > 0) { const kk = p.pit; const q = b.airT, up1 = smooth(0.1, 0.5, q), dn = smooth(0.5, 0.9, q); void kk; z = lerp(z, l.ankle.z + (l.front ? lerp(lerp(0.75, 0.55, up1), 1.75, dn) : lerp(lerp(-1.9, 0.5, up1), -0.7, dn)), airK); y = lerp(y, l.front ? lerp(lerp(1.75, 1.7, up1), 0.35, dn) : lerp(lerp(0.0, 1.25, up1), 1.15, dn), airK); fl = lerp(fl, l.front ? lerp(1.5, 0.1, dn) : lerp(lerp(0.9, 0.6, up1), 1.1, dn), airK); }
      if (flat > 0) { const wx = b.x + x * cyw + z * syw, wz = b.z - x * syw + z * cyw; y += (H(wx, wz) - b.ground) * flat * (1 - airK); } if (p.roll > 0.02) { const kick = b.dead ? 0 : Math.sin(tm * 5 + i * 1.7) * 0.22; z = lerp(z, l.ankle.z + (l.front ? 0.55 : 0.35) + kick, p.roll); y = lerp(y, l.front ? 0.8 : 0.65, p.roll); x = lerp(x, l.ankle.x * (l.sx > 0 ? 0.35 : 1.15), p.roll); fl = lerp(fl, l.front ? 0.75 : 0.35, p.roll); }
      if (fo > 0.01) { z = lerp(z, l.ankle.z + (l.front ? 1.2 : sit > 0.2 ? 0.95 : 0.85), fo); y = lerp(y, 0.17, fo); x = lerp(x, l.ankle.x * (l.front ? 0.78 : 1.45), fo); fl *= 1 - fo; }
      const A0 = l.cur; A0.x = x; A0.y = y; A0.z = z;
      l.HP.copy(l.hipLocal).applyMatrix4(l.par.matrixWorld).applyMatrix4(m0); q0.setFromAxisAngle(XA, lerp(l.front ? fl : fl * 0.55, l.front ? -1.42 : -1.32, fo)); v1.copy(l.d3).applyQuaternion(q0); l.C.copy(A0).addScaledVector(v1, -l.L3); // hock above the ankle
      v2.copy(l.C).sub(l.HP); let D = v2.length(); const mx = (l.L1 + l.L2) * 0.992; if (D > mx) { l.C.copy(l.HP).addScaledVector(v2, mx / D); A0.copy(l.C).addScaledVector(v1, l.L3); v2.copy(l.C).sub(l.HP); D = mx; } const mn = Math.abs(l.L1 - l.L2) + 0.12; if (D < mn) D = mn; v2.normalize();
      const a = Math.acos(clamp((l.L1 * l.L1 + D * D - l.L2 * l.L2) / (2 * l.L1 * D), -1, 1)); v3.set(l.sx * 0.12, 0, l.bend).addScaledVector(v2, -(l.bend * v2.z + l.sx * 0.12 * v2.x)).normalize(); l.K.copy(l.HP).addScaledVector(v2, Math.cos(a) * l.L1).addScaledVector(v3, Math.sin(a) * l.L1);
      v0.copy(l.K).sub(l.HP).normalize(); l.b[0].position.copy(l.HP); l.b[0].quaternion.setFromUnitVectors(l.d1, v0); v0.copy(l.C).sub(l.K).normalize(); l.b[1].position.copy(l.K); l.b[1].quaternion.setFromUnitVectors(l.d2, v0); l.b[2].position.copy(l.C); l.b[2].quaternion.setFromUnitVectors(l.d3, v1); l.b[3].position.copy(A0); q1.setFromAxisAngle(XA, fl * 0.95 - (l.front ? 0 : 0)); l.b[3].quaternion.copy(q1); }
    root.updateMatrixWorld(true); B.spine.getWorldPosition(center);
    // eye contact: whatever the pose, the muzzle is brought to bear on the player (measured now, applied next frame)
    head2.copy(aimP); B.head.worldToLocal(head2); const ea = clamp(Math.atan2(head2.x, Math.max(0.05, head2.z)), -1.2, 1.2), eb = clamp(-Math.atan2(head2.y - 0.05, Math.hypot(head2.x, head2.z)), -1, 1), ke = Math.min(1, dt * 7);
    b.ay = clamp(lerp(b.ay, (b.ay + ea) * p.aim, ke), -0.75, 0.75); b.ax = clamp(lerp(b.ax, (b.ax + eb) * p.aim, ke), -0.75, 1.0);
  }

  let first = true, lx = 0, lz = 0, acc = 0, tAcc = 0;
  /** A blow it feels without losing its step: k 0..1, side -1 or 1 (where its head is thrown). */
  b.flinch = (k, side) => { if (b.dead) return; b.joltS = side < 0 ? -1 : 1; b.jolt = Math.max(b.jolt, Math.min(1, k)); };
  b.update = (dt, player) => {
    if (b.holdT > 0) { b.holdT -= dt; dt *= 0.12; }
    b.time += dt; U.uTime.value = b.time; const s0 = b.s; think(dt, player); if (b.s !== s0) b.kPose = 7; aimP.copy(player.pos); aimP.y += 1.75; solve(dt);
    // gaze and lids
    head2.copy(player.pos); head2.y += 1.2; B.head.worldToLocal(head2); const yw = Math.atan2(head2.x, Math.max(0.2, head2.z)), pt = Math.atan2(head2.y, Math.hypot(head2.x, head2.z)); U.uLook.value.x = lerp(U.uLook.value.x, clamp(yw * 0.45, -0.26, 0.26), Math.min(1, dt * 9)); U.uLook.value.y = lerp(U.uLook.value.y, clamp(pt * 0.5, -0.24, 0.12), Math.min(1, dt * 9));
    b.blink -= dt; const bl = b.blink < 0.13 ? 0 : 1; if (b.blink < 0) b.blink = 2 + Math.random() * 3.5; U.uOpen.value = lerp(U.uOpen.value, clamp((1.10 - b.pose.squint * 0.62) * bl, 0.02, 1.1), Math.min(1, dt * 26));
    // palette
    b.rageK = lerp(b.rageK, b.enraged && b.s.t > (b.s.name === 'roar' ? 0.75 + (b.s.back || 0) : 0) ? 1 : 0, 1 - Math.exp(-dt * 3.2)); b.deadK = lerp(b.deadK, b.dead && b.s.t > 1.2 ? 1 : 0, 1 - Math.exp(-dt * 1.3)); const rk = b.rageK * (1 - b.deadK * 0.8); U.uRage.value = rk; const pl = 0.5 + 0.5 * Math.sin(b.time * 6); for (let i = 0; i < PK.length; i++) PK[i][0].copy(PK[i][1]).lerp(PK[i][2], rk); b.lowK = lerp(b.lowK, b.low && b.s.t > (b.s.name === 'roar' ? 0.75 + (b.s.back || 0) : 0) ? 1 : 0, 1 - Math.exp(-dt * 2.6)); if (b.lowK > 0.01) for (let i = 0; i < PK.length; i++) if (LIT[i]) PK[i][0].lerp(LIT[i], b.lowK * (1 - b.deadK) * (0.86 + 0.14 * pl));
    U.uGlow.value = (0.45 + b.rageK * 0.5 + b.pose.flare * 0.5 + b.pose.squint * 0.15 + rk * pl * 0.2) * (1 - b.deadK); U.uMane.value = (1 + b.pose.flare * 0.6 + rk * 0.3) * (1 - b.deadK * 0.9) * (b.broken.crest ? 0.5 : 1); U.uGut.value = lerp(U.uGut.value, b.broken.crest ? 1 : 0, Math.min(1, dt * 2.5)); U.uGlow.value *= 1 - U.uGut.value * 0.45; U.uCore.value = (0.25 + U.uGut.value * (0.55 + 0.25 * pl) + b.pose.flare * 0.25) * (1 - b.deadK); U.uCrack.value = lerp(U.uCrack.value, b.broken.head ? (b.dead ? 0.02 : 1) : 0, Math.min(1, dt * 5)); if (b.deadK > 0.01) { for (let i = 0; i < PK.length; i++) if (ASH[i]) PK[i][0].lerp(ASH[i], b.deadK * 0.74); }
    b.flash = Math.max(0, b.flash - dt * 4.5); U.uFlash.value = b.flash * 0.6; for (const h of halo) h.material.opacity = h.userData.op * (0.6 + b.rageK * 1.9 + b.pose.squint * 0.4) * (1 - b.deadK); halo[2].material.opacity *= 1 + U.uCrack.value * 3; halo[3].material.opacity = (0.05 + U.uGut.value * (0.16 + pl * 0.10)) * (1 - b.deadK);
    sigil.visible = b.sigil > 0.02; if (sigil.visible) { sigK = b.sigil; B.neck2.getWorldPosition(v0); sigil.position.set(v0.x - Math.sin(b.yaw) * 0.6, v0.y + 0.35, v0.z - Math.cos(b.yaw) * 0.6); sigil.scale.setScalar(6.4 * (0.55 + 0.45 * sigK)); sigM.rotation = b.time * 0.25; sigM.color.copy(U.uC.value).lerp(U.uB.value, 0.45 * b.rageK); sigM.opacity = 0.72 * sigK; }
    slT += dt; slU.uO.value = Math.max(0, 1 - slT / slD); slash.visible = slT < slD; waveStep(dt, player); fireStep(dt);
    sunK = lerp(sunK, sunGoal, 1 - Math.exp(-dt * (sunGoal > sunK ? 5 : 9))); sun.visible = sunK > 0.03; if (sun.visible) { if (b.s.name !== 'dawn') sunDrop = 0; const f = lerp(0.9, 3.0, sunDrop); sun.position.set(b.x + Math.sin(b.yaw) * f, b.ground + lerp(7.4, 0.8, sunDrop * sunDrop), b.z + Math.cos(b.yaw) * f); sun.scale.setScalar(2.1 * sunK * (1 + 0.05 * Math.sin(b.time * 17))); sun.rotation.y = b.time * 0.7; sunU.uK.value = sunK; } else sunDrop = 0;
    // locks (fixed small steps keep the springs steady at any frame rate)
    refreshQ(); const jump = first || Math.hypot(b.x - lx, b.z - lz) > 8; if (jump) { b.time += 0.0001; simLocks(1 / 60, true); trailStep(true); first = false; } else { acc = Math.min(acc + dt, 0.05); let n = 0; while (acc > 0.0001 && n < 3) { const h = Math.min(acc, 1 / 58); simLocks(h, false); acc -= h; n++; } } lx = b.x; lz = b.z; skinLocks();
    tAcc += dt; if (tAcc > 0.016) { tAcc = 0; trailStep(false); } trailO.value = lerp(trailO.value, b.dead ? 0 : clamp((b.speed - 7) / 14 + (b.air > 0.5 ? 0.6 : 0), 0, 0.95), Math.min(1, dt * 8)); trail.visible = trailO.value > 0.02;
    for (const h of ghosts) { if (!h.g.visible) continue; h.t += dt; h.u.uO.value = 0.62 * Math.pow(Math.max(0, 1 - h.t / 0.42), 1.2); if (h.t > 0.42) h.g.visible = false; }
    // motes shed from mane and tails
    b.shed = (b.shed || 0) + dt * (b.dead ? 60 * Math.max(0, 1 - b.s.t / 5) : 7 + b.rageK * 9 + b.speed * 0.5); if (b.shed > 1) { b.shed -= 1; const s = strands[(Math.random() * strands.length) | 0], o = (s.o + ((s.n * (0.5 + Math.random() * 0.5)) | 0)) * 3; mote(P[o], P[o + 1], P[o + 2], (Math.random() - 0.5) * 0.7, (b.dead ? 2.4 : 0.5) + Math.random() * 0.8, (Math.random() - 0.5) * 0.7, 1 + Math.random(), 0.5 + Math.random() * 0.8, U.uC.value); }
    for (let i = 0; i < MN; i++) { const m = mo[i]; m.t += dt; const a = m.t / m.d; if (a >= 1) m0.makeScale(0, 0, 0); else { m.vy -= m.g * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; q0.setFromAxisAngle(XA, b.time * 1.5 + i); v0.set(m.x, m.y, m.z); v1.setScalar(m.s * (1 - a) * Math.min(1, a * 8)); m0.compose(v0, q0, v1); } motes.setMatrixAt(i, m0); } motes.instanceMatrix.needsUpdate = true;
    // called strikes: 1.05 s of warning each, then a pillar of light
    for (let i = 0; i < stars.length; i++) { const s = stars[i], p = pillars[i]; if (s.on) { s.t += dt; if (s.t > 0) show(s, s.t / 1.05); if (s.t > 1.05) { s.on = false; s.goal = 0; p.t = 0; p.o.position.set(s.x, H(s.x, s.z), s.z); fx.shake(0.28); v0.copy(p.o.position); burst(v0, 6, U.uC.value, 5); const ex = player.pos.x - s.x, ez = player.pos.z - s.z, d = Math.hypot(ex, ez); if (d < 2.6 && player.pos.y - H(player.pos.x, player.pos.z) < 3) fx.hitPlayer(18, ex / (d || 1), ez / (d || 1)); } }
      p.t += dt; const a = p.t / 0.5; p.o.visible = a < 1; if (a < 1) { p.o.scale.set(2.5 * (1 - a * 0.55), 11 * Math.min(1, a * 6), 2.5 * (1 - a * 0.55)); p.m.uniforms.uO.value = 1 - a; } }
    for (const m of marks) { const o = m.m.uniforms.uO; o.value = lerp(o.value, b.dead ? 0 : m.goal, Math.min(1, dt * 34)); m.o.visible = o.value > 0.12; }
    layShadow(b.air);
  };
  b.dispose = () => { scene.remove(root, dyn); for (const o of own) if (o.dispose) o.dispose(); skel.dispose(); };
  // name the lab's part chips after this creature's anatomy
  if (typeof document !== 'undefined') for (const [k, t] of [['head', 'Brow blades'], ['crest', 'Mane'], ['tail', 'Ribbon tails'], ['legs', 'Anklets']]) { const e = document.getElementById('p-' + k); if (e) e.textContent = t; }
  return b;
}
