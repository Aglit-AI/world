// =============================================================================
// World: pet/wear.js
// The hats and the things around the neck, all built from code. Measures are the slime's own: its body is 0.94 wide and 0.64 high, the
// face looks along +z. A hat and a neck piece are merged into one shape with vertex colours, so everything worn costs one draw and its ink line.
// =============================================================================
import * as THREE from 'three';
import { part, bakeColor, mergeGeometries } from '../rendering/toon.js';

const TAU = Math.PI * 2, V = THREE.Vector3;
// part() clones each template. Clone the exact buffers without
// constructing a default sphere and discarding its vertices every time.
const ball = new THREE.BufferGeometry().copy(new THREE.SphereGeometry(1, 14, 10));
const bead = new THREE.BufferGeometry().copy(new THREE.SphereGeometry(1, 8, 6));
const oval = (c, x, y, z, sx, sy, sz, t = {}) => part(ball, c, { x, y, z, sx, sy, sz, ...t });
const nub = (c, x, y, z, s) => part(bead, c, { x, y, z, s });
const ring = (c, r, tube, y, t = {}) => part(new THREE.TorusGeometry(r, tube, 8, 36), c, { y, rx: Math.PI / 2, ...t });
const turned = (c, pts, seg = 28) => part(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), seg), c, { ry: Math.PI });
/** Colours above 1 keep lamps lit at night. */
const lit = (g, k) => { const a = g.getAttribute('color'); for (let i = 0; i < a.array.length; i++) a.array[i] *= k; return g; };
const _c = new THREE.Color();
/** Colour every corner by where it is: fn(x, y, z) -> colour. */
function tint(g, fn) {
  const p = g.getAttribute('position'), a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { _c.set(fn(p.getX(i), p.getY(i), p.getZ(i))); a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
/** Move every corner: fn(v) changes v. */
function shape(g, fn) { const p = g.getAttribute('position'), v = new V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
/** A tube through points whose thickness changes: pts [[x, y, z, r], …]. colour: one colour or fn(0..1 along). Ends are closed. */
export function sweep(pts, colour, { sides = 12, steps = 28, squash = 1 } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new V(p[0], p[1], p[2]))), pos = [], col = [], idx = [], n = new V(0, 0, 1), t = new V(), b = new V(), at = new V();
  for (let j = 0; j <= steps; j++) {
    const k = j / steps, f = k * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), e = f - i, s = e * e * (3 - 2 * e), r = pts[i][3] + (pts[i + 1][3] - pts[i][3]) * s;
    curve.getPoint(k, at); curve.getTangent(k, t); n.addScaledVector(t, -n.dot(t)); if (n.lengthSq() < 1e-6) n.set(1, 0, 0).addScaledVector(t, -t.x); n.normalize(); b.crossVectors(t, n);
    _c.set(typeof colour === 'function' ? colour(k) : colour);
    for (let q = 0; q < sides; q++) { const a = q / sides * TAU, u = Math.cos(a) * r * squash, w = Math.sin(a) * r; pos.push(at.x + n.x * u + b.x * w, at.y + n.y * u + b.y * w, at.z + n.z * u + b.z * w); col.push(_c.r, _c.g, _c.b); }
  }
  for (let j = 0; j < steps; j++) for (let q = 0; q < sides; q++) { const a = j * sides + q, c = j * sides + (q + 1) % sides; idx.push(a, c, a + sides, c, c + sides, a + sides); }
  for (let q = 1; q < sides - 1; q++) { idx.push(0, q + 1, q); const o = steps * sides; idx.push(o, o + q, o + q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Flat-sided shape from corner points and faces (each a list of corners, counter-clockwise from outside). */
function folded(faces) {
  const pos = [], col = [];
  for (const [c, ...q] of faces) { _c.set(c); for (let i = 1; i < q.length - 1; i++) for (const p of [q[0], q[i], q[i + 1]]) { pos.push(...p); col.push(_c.r, _c.g, _c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
let leafGeometry;
const leaf = (c, t) => part(leafGeometry ??= shape(ball.clone(), (v) => { const k = 1 - 0.55 * Math.max(0, v.z); v.x *= 0.42 * k * (1 - 0.3 * Math.max(0, -v.z)); v.y = v.y * 0.1 + 0.12 * v.x * v.x * 4 - 0.12 * v.z * v.z; }), c, t);
function flower(c, mid, t, s = 1) {
  const g = []; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.push(oval(c, Math.sin(a) * 0.036, Math.cos(a) * 0.036, 0, 0.026, 0.026, 0.011)); }
  g.push(oval(mid, 0, 0, 0.009, 0.02, 0.02, 0.013)); return part(mergePetParts(g), null, { ...t, s });
}
/** Two loops and a knot, facing +z. */
function bow(c, dark, w, h) {
  const g = [];
  for (const s of [-1, 1]) {
    g.push(part(shape(ball.clone(), (v) => { const k = Math.abs((v.x + 1) / 2); v.x = (v.x + 1) * 0.5 * w; v.y *= h * (0.28 + 0.72 * Math.sqrt(k)); v.z *= 0.045 + 0.03 * k; }), c, { ry: s < 0 ? Math.PI : 0, rz: s * 0.16 }));
    g.push(part(shape(ball.clone(), (v) => { v.x *= w * 0.2 * (0.7 - 0.5 * v.y); v.y = (v.y - 0.8) * h * 0.72; v.z *= 0.018; }), dark, { rz: s * 0.5 }));
  }
  g.push(oval(dark, 0, 0, 0.035, w * 0.21, h * 0.4, 0.05)); return mergePetParts(g);
}

// ---------- hats ----------
const HATS = {
  acorn() {
    const g = [turned('#9c6b3d', [[0, 0.49], [0.31, 0.49], [0.365, 0.51], [0.36, 0.56], [0.3, 0.65], [0.19, 0.72], [0.08, 0.745], [0, 0.75]]), ring('#7c512e', 0.345, 0.034, 0.508)];
    for (const [r, y, n, o] of [[0.352, 0.565, 17, 0], [0.31, 0.632, 15, 0.5], [0.235, 0.693, 12, 0], [0.145, 0.733, 8, 0.5]]) for (let i = 0; i < n; i++) { const a = (i + o) / n * TAU; g.push(part(bead, i % 2 ? '#b17d49' : '#a87443', { x: Math.sin(a) * r, y, z: Math.cos(a) * r, ry: a, sx: 0.05, sy: 0.034, sz: 0.026 })); }
    g.push(sweep([[0, 0.73, 0, 0.034], [0.012, 0.8, 0, 0.026], [0.06, 0.855, 0, 0.034]], '#5d3b22', { sides: 8, steps: 8 })); return { g };
  },
  lamp() {
    const g = [turned('#4b4468', [[0, 0.595], [0.2, 0.58], [0.225, 0.6], [0.2, 0.635], [0.12, 0.65], [0, 0.65]]), lit(turned('#ffd977', [[0, 0.65], [0.1, 0.65], [0.15, 0.7], [0.165, 0.77], [0.15, 0.84], [0.1, 0.885], [0, 0.885]]), 1.35),
      turned('#4b4468', [[0, 0.88], [0.17, 0.875], [0.185, 0.895], [0.1, 0.94], [0.035, 0.975], [0, 0.98]]), part(new THREE.TorusGeometry(0.045, 0.011, 6, 16), '#4b4468', { y: 1.015 })];
    for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * TAU, s = Math.sin(a), c = Math.cos(a); g.push(sweep([[s * 0.115, 0.64, c * 0.115, 0.009], [s * 0.168, 0.77, c * 0.168, 0.009], [s * 0.115, 0.89, c * 0.115, 0.009]], '#4b4468', { sides: 5, steps: 8 })); }
    return { g };
  },
  wanderer() {
    const lean = (v) => { const k = Math.max(0, v.y - 0.62); v.x += 1.15 * k * k; v.z -= 0.35 * k; v.y -= 0.85 * k * k; };
    const wave = (v) => { const r = Math.hypot(v.x, v.z); if (v.y < 0.56 && r > 0.33) v.y += 0.028 * Math.sin(Math.atan2(v.x, v.z) * 3 + 0.8) * (r - 0.33) / 0.17 - 0.02 * (r - 0.33) / 0.17; };
    const cone = shape(new THREE.LatheGeometry([[0, 0.5], [0.33, 0.5], [0.5, 0.488], [0.515, 0.5], [0.5, 0.515], [0.335, 0.54], [0.315, 0.6], [0.262, 0.72], [0.19, 0.84], [0.115, 0.95], [0.05, 1.04], [0, 1.06]].map((p) => new THREE.Vector2(...p)), 32), (v) => { wave(v); lean(v); });
    const band = shape(new THREE.LatheGeometry([[0.32, 0.542], [0.346, 0.545], [0.333, 0.606], [0.3, 0.612]].map((p) => new THREE.Vector2(...p)), 32), lean);
    return { g: [bakeColor(cone, '#43707c'), bakeColor(band, '#e3b45c'), part(leaf('#e8634a', { sx: 0.13, sy: 0.12, sz: 0.17 }), null, { x: 0.29, y: 0.68, z: 0.2, rx: -1.15, ry: 0.5 }), nub('#fff0c4', 0.28, 0.575, 0.21, 0.03)] };
  },
  wreath() {
    const R = 0.318, g = [ring('#5b9455', R, 0.024, 0.525)], tones = [['#fff6ec', '#ffcf57'], ['#ff9db8', '#fff0c4'], ['#8fb6f5', '#fff0c4'], ['#ffd76a', '#e08a3c']];
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.12, [c, m] = tones[i % 4], s = i % 3 === 0 ? 1.45 : 1.12; g.push(part(flower(c, m, { rx: -0.55 }, s), null, { x: Math.sin(a) * (R + 0.02), y: 0.54, z: Math.cos(a) * (R + 0.02), ry: a })); }
    for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 9 * TAU + 0.12; g.push(part(leaf(i % 2 ? '#79b765' : '#4f8a52', { s: 0.075 }), null, { x: Math.sin(a) * (R + 0.02), y: 0.525 + (i % 2) * 0.02, z: Math.cos(a) * (R + 0.02), ry: a + (i % 2 ? 0.9 : -0.8), rx: -0.25 })); }
    return { g };
  },
  toadstool() {
    const top = [[0.44, 0.505], [0.455, 0.54], [0.43, 0.62], [0.36, 0.71], [0.24, 0.785], [0.1, 0.82], [0, 0.825]], g = [turned('#f1e6d2', [[0, 0.545], [0.28, 0.54], [0.42, 0.5], [0.442, 0.506]]), turned('#6d63bd', [[0.44, 0.503], ...top.slice(1)])];
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.push(part(new THREE.BoxGeometry(0.008, 0.02, 0.15), '#cdbfae', { x: Math.sin(a) * 0.345, y: 0.518, z: Math.cos(a) * 0.345, ry: a, rx: 0.28 })); }
    for (const [a, r, y, s] of [[0.35, 0.375, 0.685, 0.062], [1.5, 0.42, 0.625, 0.05], [2.7, 0.36, 0.7, 0.066], [3.9, 0.425, 0.615, 0.046], [5.2, 0.4, 0.655, 0.058], [0.1, 0.13, 0.808, 0.056], [2.2, 0.21, 0.785, 0.036], [4.5, 0.22, 0.782, 0.044], [5.95, 0.435, 0.585, 0.034]]) { const up = Math.atan2(r * 1.05, (y - 0.36) * 1.0); g.push(part(part(ball, '#d8f3e2', { sx: s, sy: 0.014, sz: s, rx: up }), null, { x: Math.sin(a) * r, y, z: Math.cos(a) * r, ry: a })); }
    return { g };
  },
  pot() {
    const g = [], tilt = { rz: -0.1, x: 0.05, y: 0.012 }, iron = '#69758a';
    g.push(turned(iron, [[0, 0.47], [0.33, 0.47], [0.36, 0.48], [0.36, 0.515], [0.333, 0.53], [0.33, 0.68], [0.3, 0.755], [0.22, 0.785], [0, 0.79]]), ring('#8b98ad', 0.348, 0.018, 0.497));
    for (const s of [-1, 1]) g.push(part(new THREE.TorusGeometry(0.062, 0.017, 7, 14, Math.PI), '#3f4658', { x: s * 0.325, y: 0.645, rz: -s * Math.PI / 2, rx: 0 }));
    g.push(turned('#8b98ad', [[0, 0.785], [0.115, 0.785], [0.12, 0.797], [0.115, 0.81], [0, 0.81]]));
    g.push(oval('#8b98ad', 0.17, 0.655, 0.278, 0.035, 0.05, 0.012, { ry: 0.55 }));          // a dent that caught the light
    return { g: g.map((q) => part(q, null, tilt)) };
  },
  straw() {
    const weave = (x, y, z) => { const r = Math.hypot(x, z), k = Math.floor((r > 0.34 ? r * 30 : y * 34)) % 2; return k ? '#e9c877' : '#d9b161'; };
    const g = [tint(shape(new THREE.LatheGeometry([[0, 0.5], [0.3, 0.505], [0.4, 0.495], [0.5, 0.475], [0.58, 0.45], [0.592, 0.46], [0.585, 0.473], [0.5, 0.5], [0.42, 0.52], [0.345, 0.53], [0.33, 0.56], [0.325, 0.6], [0.31, 0.65], [0.27, 0.7], [0.19, 0.735], [0.09, 0.748], [0, 0.75]].map((p) => new THREE.Vector2(...p)), 36), (v) => { const r = Math.hypot(v.x, v.z); if (r > 0.36) v.y += 0.03 * Math.sin(Math.atan2(v.x, v.z) * 2 + 0.6) * (r - 0.36) / 0.2; }), weave),
      turned('#c9503f', [[0.32, 0.535], [0.348, 0.537], [0.344, 0.596], [0.32, 0.6]])];
    g.push(part(bow('#c9503f', '#a53c31', 0.12, 0.075), null, { x: -0.27, y: 0.565, z: -0.235, ry: Math.PI + 0.85 })); return { g: g.map((q) => part(q, null, { y: 0.03, rx: -0.07 })) };
  },
  snail() {
    const g = [], pts = [];
    for (let i = 0; i <= 22; i++) { const k = i / 22, a = -0.7 + k * TAU * 1.85, r = 0.012 + 0.108 * k; pts.push([0.012 * (1 - k) * 3, 0.815 + Math.sin(a) * r, -0.05 - Math.cos(a) * r, 0.018 + 0.05 * k]); }
    for (const s of [-1, 1]) g.push(sweep(pts.map(([x, y, z, r]) => [s * x, y, z, r]), (k) => (Math.floor(k * 9) % 2 ? '#e39a5c' : '#c56f45'), { sides: 9, steps: 60 }));
    g.push(sweep([[0, 0.638, -0.31, 0.012], [0, 0.668, -0.2, 0.055], [0, 0.685, -0.02, 0.078], [0, 0.685, 0.13, 0.066], [0, 0.735, 0.215, 0.056], [0, 0.785, 0.245, 0.044]], '#f0dcae', { sides: 10, steps: 24 }));
    for (const s of [-1, 1]) { g.push(sweep([[s * 0.02, 0.8, 0.245, 0.013], [s * 0.045, 0.87, 0.275, 0.011], [s * 0.055, 0.905, 0.285, 0.011]], '#f0dcae', { sides: 6, steps: 6 }), nub('#30182b', s * 0.056, 0.92, 0.288, 0.021)); }
    return { g: g.map((q) => part(q, null, { ry: 0.95, y: 0.004 })) };
  },
  nightcap() {
    const c = (k) => (Math.floor(k * 11) % 2 ? '#f4ead2' : '#5a78c4');
    const g = [sweep([[0, 0.5, 0, 0.33], [0, 0.6, 0, 0.3], [0.04, 0.72, -0.02, 0.225], [0.17, 0.79, -0.03, 0.155], [0.33, 0.735, 0, 0.1], [0.43, 0.6, 0.03, 0.055], [0.46, 0.5, 0.05, 0.03]], c, { sides: 18, steps: 44 }), part(new THREE.TorusGeometry(0.325, 0.05, 9, 32), '#f4ead2', { y: 0.515, rx: Math.PI / 2 })];
    for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 1 - i / 4, r = Math.sqrt(Math.max(0, 1 - y * y)) * 0.032; g.push(nub('#ffd977', 0.468 + Math.cos(a) * r, 0.45 + y * 0.032, 0.05 + Math.sin(a) * r, 0.042)); }
    return { g };
  },
  paper() {
    const y0 = 0.5, white = '#fbf8f0', shade = '#e6e6ea', flap = '#fffdf6', in_ = '#d3d5de', p = (x, y, z) => [x, y0 + y, z];
    const A = p(0, 0.4, 0), faces = [], W = 0.4, D = 0.29, w2 = 0.445, d2 = 0.325, h = 0.13;
    for (const s of [1, -1]) {
      const L = p(-W * s, 0.05, 0), R = p(W * s, 0.05, 0), F = p(0, 0.02, D * s); faces.push([white, L, F, A], [shade, F, R, A]);
      const l0 = p(-w2 * s, 0.0, 0), l1 = p(-w2 * 1.06 * s, h, 0), f0 = p(0, -0.035, d2 * s), f1 = p(0, h - 0.015, (d2 + 0.03) * s), r0 = p(w2 * s, 0, 0), r1 = p(w2 * 1.06 * s, h, 0);
      faces.push([flap, l0, f0, f1, l1], [flap, f0, r0, r1, f1], [in_, l1, f1, F, L], [in_, f1, r1, R, F], [in_, l0, p(0, 0, 0), f0], [in_, f0, p(0, 0, 0), r0]);
    }
    const g = [folded(faces)];                               // somebody's old map: two roads and a cross
    const on = (u, v, s) => { const x = u * w2, z = (d2 + 0.012) * (1 - Math.abs(u)) + 0.03 * v; return [x * s, y0 - 0.02 + v * h + 0.018 * Math.abs(u), z * s, 0.006]; };
    g.push(sweep([on(-0.75, 0.3, 1), on(-0.5, 0.6, 1), on(-0.25, 0.35, 1), on(-0.06, 0.55, 1)], '#6b9ad0', { sides: 5, steps: 14 }), sweep([on(0.32, 0.25, 1), on(0.46, 0.7, 1)], '#d4553f', { sides: 5, steps: 3 }), sweep([on(0.32, 0.7, 1), on(0.46, 0.25, 1)], '#d4553f', { sides: 5, steps: 3 }));
    return { g: g.map((q) => part(q, null, { ry: 0.14, y: 0.012, rz: 0.05 })) };
  },
  kite() {
    const sail = part(bow('#f2efe2', '#4a7fa8', 0.29, 0.2), null, { x: 0.17, y: 0.6, z: 0.17, rz: -0.42, rx: -0.42, ry: 0.42 });
    const rib = (s) => part(sweep([[s * 0.05, 0.01, 0.055, 0.009], [s * 0.16, 0.045, 0.07, 0.009], [s * 0.27, 0.05, 0.03, 0.008]], '#d9774a', { sides: 5, steps: 8 }), null, { x: 0.17, y: 0.6, z: 0.17, rz: -0.42, rx: -0.42, ry: 0.42 });
    return { g: [sail, rib(1), rib(-1)] };
  },
};

// ---------- around the neck: a slime has none, so these sit under the mouth ----------
const NY = 0.158, NR = 0.402;
const NECKS = {
  scarf() {
    const stripe = (a) => (Math.floor((a + 8) * 2.2) % 3 === 0 ? '#f6e7c8' : '#d2604a'), knit = (x, y, z) => stripe(Math.atan2(x, z));
    const wrap = shape(new THREE.TorusGeometry(NR, 0.066, 9, 60).rotateX(Math.PI / 2), (v) => { const a = Math.atan2(v.x, v.z), k = 1 + 0.018 * Math.sin(a * 30); v.x *= k; v.z *= k; v.y = v.y * 0.95 + NY + 0.012 * Math.sin(a * 2 + 1); });
    const g = [tint(wrap, knit), oval('#d2604a', 0.2, NY - 0.004, 0.408, 0.07, 0.066, 0.05, { ry: 0.45 })], tail = (x, z, dx) => sweep([[x, NY, z, 0.055], [x + dx * 0.5, NY - 0.055, z + 0.05, 0.062], [x + dx, 0.042, z + 0.075, 0.066]], (k) => (k > 0.55 && k < 0.8 ? '#f6e7c8' : '#d2604a'), { sides: 10, steps: 12, squash: 0.36 });
    g.push(tail(0.19, 0.4, -0.03), tail(0.24, 0.385, 0.1)); for (let i = 0; i < 6; i++) for (const [x, z, t] of [[0.108 + i * 0.021, 0.476, 0.04], [0.288 + i * 0.021, 0.464 - i * 0.004, -0.22]]) g.push(part(new THREE.BoxGeometry(0.0105, 0.042, 0.012), '#f6e7c8', { x: x + t * -0.05, y: 0.03, z, rz: -t + (i - 2.5) * 0.05 })); return g;
  },
  bell() {
    const g = [ring('#8a4f3a', NR + 0.012, 0.022, NY + 0.012)]; g.push(part(turned('#f0bd4b', [[0, -0.075], [0.07, -0.075], [0.086, -0.062], [0.08, -0.04], [0.06, 0.01], [0.05, 0.045], [0.026, 0.062], [0, 0.064]], 18), null, { y: NY - 0.035, z: NR + 0.062 }), oval('#6b4a22', 0, NY - 0.116, NR + 0.062, 0.022, 0.02, 0.022), part(new THREE.TorusGeometry(0.02, 0.007, 6, 12), '#c48f2c', { y: NY + 0.03, z: NR + 0.05 }), ring('#c48f2c', 0.078, 0.007, NY - 0.088, { z: NR + 0.062 }));
    return g;
  },
  bow: () => [ring('#c94f7c', NR + 0.008, 0.03, NY), part(bow('#e8699a', '#c94f7c', 0.2, 0.115), null, { y: NY + 0.005, z: NR + 0.045 })],
  kerchief() {
    const g = [ring('#e39a3b', NR + 0.004, 0.036, NY + 0.01)], pos = [], idx = [], N = 10, M = 6;          // the cloth hangs from the ring in front
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const k = j / M, a = (i / N * 2 - 1) * 0.8 * (1 - k * 0.94), r = NR + 0.034 + 0.03 * k; pos.push(Math.sin(a) * r, NY + 0.012 - k * 0.128, Math.cos(a) * r); }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const cloth = new THREE.BufferGeometry(); cloth.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cloth.setIndex(idx); cloth.computeVertexNormals(); g.push(bakeColor(cloth, '#e39a3b'));
    g.push(oval('#fff0c4', 0, NY - 0.045, NR + 0.055, 0.028, 0.034, 0.01), oval('#5a4a78', 0, NY - 0.008, NR + 0.049, 0.02, 0.007, 0.009), oval('#5a4a78', 0, NY - 0.082, NR + 0.061, 0.015, 0.006, 0.009));
    g.push(part(bow('#e39a3b', '#c47e28', 0.12, 0.06), null, { y: NY + 0.01, z: -NR - 0.04, ry: Math.PI })); return g;
  },
  beads() {
    const g = [], c = ['#5fc3c9', '#f4ead2', '#3f8fb5', '#f4ead2', '#e88f6b', '#f4ead2'];
    for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, s = i === 0 ? 0.052 : 0.035 + (i % 2 ? 0 : 0.006), dip = 0.02 * Math.cos(a); g.push(nub(i === 0 ? '#e88f6b' : c[i % 6], Math.sin(a) * (NR + 0.022), NY - dip + 0.01, Math.cos(a) * (NR + 0.022), s)); } return g;
  },
  leaves() {
    const g = [ring('#4f7f4a', NR, 0.028, NY + 0.02)];
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, low = i % 2; g.push(part(leaf(low ? '#4f8f52' : i % 4 ? '#8cc56a' : '#b7d873', { s: low ? 0.12 : 0.1, z: 0.07 }), null, { x: Math.sin(a) * (NR - 0.01), y: NY + (low ? 0 : 0.03), z: Math.cos(a) * (NR - 0.01), ry: a, rx: low ? 0.5 : 0.2 })); } return g;
  },
};

// Pet parts already carry their final normals and baked colours. Expand
// each source index straight into the merged buffers in triangle order.
export function mergePetParts(parts) {
  let count = 0, hasUV = false;
  for (const g of parts) {
    const {position, normal, color, uv} = g.attributes;
    const plain = (a, size) => a?.itemSize === size && !a.normalized &&
      a.array instanceof Float32Array && !a.isInterleavedBufferAttribute;
    if (!plain(position, 3) || !plain(normal, 3) || !plain(color, 3) ||
        (uv && !plain(uv, 2))) return mergeGeometries(parts);
    count += g.index?.count ?? position.count;
    if (uv) hasUV = true;
  }
  const out = new THREE.BufferGeometry();
  function gather(key, width) {
    const dst = new Float32Array(count * width);
    let offset = 0;
    for (const g of parts) {
      const src = g.attributes[key]?.array, idx = g.index?.array;
      if (!src) { offset += (idx?.length ?? g.attributes.position.count) * width; continue; }
      if (!idx) { dst.set(src, offset); offset += src.length; continue; }
      for (let j = 0; j < idx.length; j++) {
        const k = idx[j] * width;
        dst[offset++] = src[k]; dst[offset++] = src[k + 1];
        if (width === 3) dst[offset++] = src[k + 2];
      }
    }
    out.setAttribute(key, new THREE.BufferAttribute(dst, width));
  }
  gather('position', 3); gather('normal', 3);
  if (hasUV) gather('uv', 2);
  gather('color', 3);
  out.computeBoundingSphere(); out.computeBoundingBox();
  return out;
}

// Like toon.outlineGeometry for the non-indexed outfit. Keep the same
// corner weighting and accumulation order, normalize once per welded point.
const outlines = new WeakMap();
export function wearOutline(geo) {
  const cached = outlines.get(geo);
  if (cached) return cached;
  const {position, normal} = geo.attributes;
  const p = position.array, n = normal.array, groups = new Map();
  const corners = new Array(position.count);
  for (let i = 0; i < p.length; i += 3) {
    const x = Math.round(p[i] * 2000), y = Math.round(p[i+1] * 2000), z = Math.round(p[i+2] * 2000);
    // Exact 14-bit digits for local coordinates within ±4 m. Retain
    // the original text key for anything outside this range.
    const key = x >= -8192 && x < 8192 && y >= -8192 && y < 8192 && z >= -8192 && z < 8192
      ? ((x + 8192) * 16384 + y + 8192) * 16384 + z + 8192 : x + '_' + y + '_' + z;
    let sum = groups.get(key);
    if (!sum) { sum = [0, 0, 0]; groups.set(key, sum); }
    sum[0] += n[i]; sum[1] += n[i+1]; sum[2] += n[i+2];
    corners[i / 3] = sum;
  }
  for (const sum of groups.values()) {
    const length = Math.hypot(sum[0], sum[1], sum[2]) || 1;
    sum[0] /= length; sum[1] /= length; sum[2] /= length;
  }
  const normals = new Float32Array(p.length);
  for (let i = 0; i < corners.length; i++) {
    const v = corners[i];
    normals[3*i] = v[0]; normals[3*i+1] = v[1]; normals[3*i+2] = v[2];
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', position);
  out.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  if (geo.boundingSphere) out.boundingSphere = geo.boundingSphere.clone();
  if (geo.boundingBox) out.boundingBox = geo.boundingBox.clone();
  outlines.set(geo, out);
  return out;
}

const made = new Map();
/** The merged shape for a hat and a neck piece, or null when nothing is worn. Shared by every slime that wears the same. */
export function wearShape(hat, neck) {
  const key = hat + '|' + neck, hit = made.get(key); if (hit) return hit.geo;
  const g = [...(HATS[hat] ? HATS[hat]().g : []), ...(NECKS[neck] ? NECKS[neck]() : [])]; if (!g.length) return null;
  const geo = mergePetParts(g); if (made.size > 40) { const [k, old] = made.entries().next().value; made.delete(k); old.geo.dispose(); }      // a slime still wearing it simply uploads it again
  made.set(key, { geo }); return geo;
}
const OPEN = { none: 1, wreath: 1, kite: 1, lamp: 1, snail: 1, pot: 1 };
/** Is the painted shine still in the open? */
export const showsShine = (hat) => !!OPEN[hat];
