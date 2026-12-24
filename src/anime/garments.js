// =============================================================================
// Lumenreach — anime/garments.js
// A small tailor for the anime bodies. Everything a hero wears on top of the stock body is cut here, in code, from the body itself:
//   shell()   lifts part of the body surface off the skin (jackets, sleeves, gloves), cut along any curve
//   field()   measures how wide the body is around an axis, so belts, boots and skirts fit
//   sheet()   any parametric cloth or solid: skirts, capes, scarves, hair locks
//   solid()   small rigid parts (buckles, goggles, bags)
//   chain()   spring bones for whatever should swing, simulated by the VRM spring system with the hair
// All pieces of a hero end up in ONE skinned mesh with ONE painted atlas: two draw calls (surface and ink line).
//
// Space: metres, the figure in its T-pose, +Z front, +Y up, +X its left. Only works while the body is still in the T-pose, so
// costumes must be registered before a hero is loaded.
// =============================================================================
import * as THREE from 'three';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI, TAU = PI * 2;
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function rng(seed) { let s = seed * 7919 + 13; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
const _ca = new THREE.Color(), _cb = new THREE.Color();
export const mix = (a, b, t) => { _ca.setStyle(a, THREE.LinearSRGBColorSpace); _cb.setStyle(b, THREE.LinearSRGBColorSpace); return '#' + _ca.lerp(_cb, t).getHexString(THREE.LinearSRGBColorSpace); };
/** Our shade is indigo, our light is cream: never plain darker or plain whiter. */
export const shade = (c, k = 0.3) => mix(c, '#2e2358', k), light = (c, k = 0.3) => mix(c, '#fff6e2', k);
export const INK = '#2a2142';

// body part classes
export const TORSO = 1, NECK = 2, HEAD = 4, ARM = 8, HAND = 16, LEG = 32, FOOT = 64;
const CLASS_OF = (n) => (/^(hips|spine|chest|upperChest|leftShoulder|rightShoulder)$/.test(n) ? TORSO : n === 'neck' ? NECK : /^(head|jaw|leftEye|rightEye)$/.test(n) ? HEAD : /(Upper|Lower)Arm$/.test(n) ? ARM
  : /(Upper|Lower)Leg$/.test(n) ? LEG : /(Foot|Toes)$/.test(n) ? FOOT : HAND);

// =============================================================================
// PEN: 2D painting of one atlas region, in the region's own units
// =============================================================================
export class Pen {
  constructor(ctx, r) { this.c = ctx; this.r = r; this.w = r.w; this.h = r.h; }
  X(a) { const r = this.r; return (a - r.a0) / (r.a1 - r.a0) * r.w; }
  Y(b) { const r = this.r; return (b - r.b0) / (r.b1 - r.b0) * r.h; }
  fill(col) { this.c.fillStyle = col; this.c.fillRect(-8, -8, this.w + 16, this.h + 16); return this; }
  /** vertical gradient, stops [[0..1, colour]…] top to bottom */
  grad(stops, across) { const g = across ? this.c.createLinearGradient(0, 0, this.w, 0) : this.c.createLinearGradient(0, 0, 0, this.h); for (const [t, c] of stops) g.addColorStop(t, c); return this.fill(g); }
  rect(a0, b0, a1, b1, col) { this.c.fillStyle = col; this.c.fillRect(this.X(a0), this.Y(b0), this.X(a1) - this.X(a0), this.Y(b1) - this.Y(b0)); return this; }
  path(pts, curved) {
    const c = this.c; c.beginPath(); const q = pts.map(([a, b]) => [this.X(a), this.Y(b)]);
    if (!curved || q.length < 3) q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    else { c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length - 1; i++) { const e = i === q.length - 2 ? q[i + 1] : [(q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2]; c.quadraticCurveTo(q[i][0], q[i][1], e[0], e[1]); } }
    return c;
  }
  poly(pts, col, curved) { const c = this.path(pts, curved); c.closePath(); c.fillStyle = col; c.fill(); return this; }
  line(pts, col, px = 3, curved = true, dash) { const c = this.path(pts, curved); c.strokeStyle = col; c.lineWidth = px; c.lineCap = dash ? 'butt' : 'round'; c.lineJoin = 'round'; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); return this; }
  /** trim band between two heights with ink lines on both sides */
  band(b0, b1, col, ink = INK, px = 2) { const a0 = this.r.a0 - 1, a1 = this.r.a1 + 1; this.rect(a0, b0, a1, b1, col); if (px) { this.line([[a0, b0], [a1, b0]], ink, px, false); this.line([[a0, b1], [a1, b1]], ink, px, false); } return this; }
  /** ribbon along a curve: ink, colour, then a light thread */
  trim(pts, col, px, ink = INK, thread) { this.line(pts, ink, px + 4); this.line(pts, col, px); if (thread) this.line(pts, thread, Math.max(1.2, px * 0.2)); return this; }
  dot(a, b, px, col, ink) { const c = this.c; c.beginPath(); c.arc(this.X(a), this.Y(b), px, 0, TAU); c.fillStyle = col; c.fill(); if (ink) { c.strokeStyle = ink; c.lineWidth = Math.max(1.5, px * 0.25); c.stroke(); } return this; }
  /** crisp painted folds: tapered shade wedges with a light lip, running down (or along `slant`) */
  folds(n, col, { seed = 1, top = 0, len = 0.6, wid = 0.03, slant = 0, lip, alpha = 0.55, from = 0, to = 1 } = {}) {
    const R = rng(seed), c = this.c; c.save();
    for (let i = 0; i < n; i++) {
      const x = lerp(from, to, (i + 0.25 + R() * 0.5) / n) * this.w, y = (top + R() * 0.12) * this.h, L = len * (0.6 + R() * 0.6) * this.h, W = wid * (0.6 + R() * 0.8) * this.w, s = (slant + (R() - 0.5) * 0.25) * L;
      if (lip) { c.globalAlpha = alpha * 0.9; c.fillStyle = lip; c.beginPath(); c.moveTo(x + W * 0.3, y); c.quadraticCurveTo(x + s * 0.5 + W * 1.7, y + L * 0.5, x + s + W, y + L); c.quadraticCurveTo(x + s * 0.5 + W * 0.9, y + L * 0.5, x + W * 0.3, y); c.fill(); }
      // A narrow line of bounce beside the fold, fading into the fabric.
      if (!lip && W > 2) {
        c.globalAlpha = alpha * 0.26; c.fillStyle = '#fff6de';
        c.beginPath(); c.moveTo(x, y);
        c.quadraticCurveTo(x + s * 0.28 + W * 1.3, y + L * 0.3, x + s * 0.78 + W * 0.81, y + L * 0.78);
        c.quadraticCurveTo(x + s * 0.28 + W * 0.8, y + L * 0.3, x, y); c.fill();
      }
      // Pool colour in the pinched part of the fold, releasing into the hem.
      const shade = c.createLinearGradient(x, y, x, y + L);
      shade.addColorStop(0, col); shade.addColorStop(0.48, col);
      shade.addColorStop(1, 'transparent');
      c.globalAlpha = alpha; c.fillStyle = shade; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s * 0.5 + W, y + L * 0.55, x + s + W * 0.7, y + L); c.quadraticCurveTo(x + s * 0.5 - W * 0.35, y + L * 0.5, x, y); c.fill();
    }
    c.restore(); return this;
  }
  /** short radiating creases around a point */
  creases(a, b, n, r0, r1, col, a0 = 0, a1 = TAU, px = 5, alpha = 0.5) {
    const c = this.c, x = this.X(a), y = this.Y(b); c.save(); c.globalAlpha = alpha; c.fillStyle = col;
    for (let i = 0; i < n; i++) { const t = a0 + (a1 - a0) * (i + 0.5) / n, k = 0.75 + 0.5 * ((i * 7) % 5) / 5, dx = Math.cos(t), dy = Math.sin(t), e = r1 * k; c.beginPath(); c.moveTo(x + dx * r0 - dy * px, y + dy * r0 + dx * px); c.quadraticCurveTo(x + dx * (r0 + e) / 2 - dy * px, y + dy * (r0 + e) / 2 + dx * px, x + dx * e, y + dy * e); c.quadraticCurveTo(x + dx * (r0 + e) / 2, y + dy * (r0 + e) / 2, x + dx * r0 + dy * px, y + dy * r0 - dx * px); c.fill(); }
    c.restore(); return this;
  }
  /** soft shade towards one side of the region */
  fade(col, from, to, alpha = 0.5, across) { const g = across ? this.c.createLinearGradient(from * this.w, 0, to * this.w, 0) : this.c.createLinearGradient(0, from * this.h, 0, to * this.h); g.addColorStop(0, col + '00'); g.addColorStop(1, col + Math.round(alpha * 255).toString(16).padStart(2, '0')); this.c.fillStyle = g; const f = Math.min(from, to), t = Math.max(from, to); if (across) this.c.fillRect(from < to ? f * this.w : -8, -8, from < to ? this.w * (1 - f) + 8 : t * this.w + 8, this.h + 16); else this.c.fillRect(-8, from < to ? f * this.h : -8, this.w + 16, from < to ? this.h * (1 - f) + 8 : t * this.h + 8); return this; }
  /** hair: strands along v with a light band, colours [dark, mid, light] */
  hair([d, m, l], { seed = 3, band = 0.3, n = 26 } = {}) {
    const R = rng(seed), c = this.c;
    this.grad([[0, mix(d, m, 0.42)], [0.2, m], [0.63, mix(m, d, 0.17)], [0.88, m], [1, mix(m, d, 0.38)]]);
    c.save();
    for (let i = 0; i < n; i++) { const x = R() * this.w, W = (0.01 + R() * 0.045) * this.w, y0 = -R() * 0.2 * this.h, y1 = (0.5 + R() * 0.6) * this.h; c.globalAlpha = 0.28 + R() * 0.25; c.fillStyle = R() < 0.62 ? mix(m, d, 0.6) : mix(m, l, 0.6); c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + W, (y0 + y1) / 2, x + W * 0.5, y1); c.quadraticCurveTo(x - W * 0.6, (y0 + y1) / 2, x, y0); c.fill(); }
    if (band > 0 && band < 1) {
      // A broad, quiet sheen with broken, swept highlights. The glints
      // follow each lock and taper off instead of forming a zigzag stripe.
      const H = this.h * 0.057, y = this.h * band;
      const gloss = c.createLinearGradient(0, y - H * 2.2, 0, y + H * 1.9);
      gloss.addColorStop(0, l + '00'); gloss.addColorStop(0.54, l); gloss.addColorStop(1, l + '00');
      c.globalAlpha = 0.31; c.fillStyle = gloss; c.fillRect(-2, y - H * 2.2, this.w + 4, H * 4.1);
      const N = Math.max(6, Math.round(n / 2)), step = this.w / N, glint = light(l, 0.3);
      for (let i = 0; i < N; i++) {
        const x = step * (i + 0.12), w = step * (0.47 + R() * 0.45);
        const a = y + H * (Math.cos(i / N * TAU) * 0.29 + R() * 0.25);
        const rise = H * (0.31 + R() * 0.78), drop = H * (0.21 + R() * 0.82);
        c.globalAlpha = 0.49 + R() * 0.42; c.fillStyle = i % 4 === 1 ? glint : l;
        c.beginPath(); c.moveTo(x, a - rise);
        c.quadraticCurveTo(x + 0.22 * w, a, x + w, a - rise * 0.38);
        c.lineTo(x + w * 0.8, a + drop);
        c.quadraticCurveTo(x + w * 0.52, a, x, a + drop * 0.4);
        c.closePath(); c.fill();
      }
    }
    c.restore(); return this;
  }
}

// =============================================================================
// TAILOR
// =============================================================================
export class Tailor {
  constructor(sk, { size = 2048, tall = size } = {}) {
    this.sk = sk; this.root = sk.group; sk.group.updateMatrixWorld(true);
    this.cv = document.createElement('canvas'); this.cv.width = size; this.cv.height = tall; this.ctx = this.cv.getContext('2d', { willReadFrequently: true }); this.ctx.fillStyle = '#ffffff'; this.ctx.fillRect(0, 0, size, tall);
    this.shelves = []; this.floor = 4; this.regions = new Map();
    this.bones = []; this.inv = []; this.boneOf = new Map();
    this.pos = []; this.nor = []; this.uv = []; this.si = []; this.sw = []; this.lined = []; this.plain = [];
    this.joints = []; this.cols = {}; this.t0 = performance.now();
    this._source();
  }

  /** Let the game draw a frame if this has been busy for a while. */
  async rest() { if (!document.hidden && performance.now() - this.t0 > 14) { await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); }); this.t0 = performance.now(); } }

  // ---- bones --------------------------------------------------------------------------------------------------------
  bone(o) {
    if (typeof o === 'string') o = this.sk.attach[o] || this.sk.bones[o];
    let i = this.boneOf.get(o); if (i !== undefined) return i;
    o.updateWorldMatrix(true, false); i = this.bones.length; this.bones.push(o); this.inv.push(o.matrixWorld.clone().invert()); this.boneOf.set(o, i); return i;
  }
  /** The body's surface in the T-pose: triangles per material, vertices with position, class and weights. */
  _source() {
    const sk = this.sk, cls = new Map(), real = new Map(); this.src = []; const names = new Map(); for (const n in sk.bones) names.set(sk.bones[n], n);
    const up = (b) => { let o = b; while (o && !names.has(o)) o = o.parent; return o || sk.bones.hips; };
    for (const k in sk.materials) {
      if (!/Body_00_SKIN|Tops|Bottoms|Shoes|Face_00_SKIN|HAIR/.test(k) || !sk.materials[k].mats[0].visible) continue;
      const m = sk.materials[k].mesh, g = m.geometry, S = m.skeleton, n = g.attributes.position.count, P = new Float32Array(n * 3), C = new Uint8Array(n), D = new Int8Array(n), W = new Array(n), v = V(0, 0, 0), I = g.index.array;
      const map = S.bones.map((b) => { let r = real.get(b); if (!r) { r = up(b); real.set(b, r); cls.set(r, CLASS_OF(names.get(r))); } return r; });
      const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; m.updateMatrixWorld(true); S.update();
      for (let i = 0; i < n; i++) {
        m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z;
        const w = new Map(); let best = 0; for (let j = 0; j < 4; j++) { const x = sw.getComponent(i, j); if (x > 0) { const b = map[si.getComponent(i, j)]; const t = (w.get(b) || 0) + x; w.set(b, t); if (t > best) { best = t; C[i] = cls.get(b); const nm = names.get(b); D[i] = nm.startsWith('left') ? 1 : nm.startsWith('right') ? -1 : 0; } } } W[i] = w;
      }
      const cnt = m.geometry.groups.length ? m.geometry.groups[0].count : I.length;
      this.src.push({ name: k, mesh: m, P, C, D, W, I: I.subarray ? I.subarray(0, cnt) : I.slice(0, cnt), uv: g.attributes.uv });
    }
  }
  _near(p, mask, only, half = 0) {
    const key = mask + '|' + (only || '') + '|' + half; this.near = this.near || new Map(); let L = this.near.get(key);
    if (!L) {                                                                    // wanted vertices, sorted into 4 cm cells
      const q = [], w = [], cells = new Map(), S = 25; for (const s of this.src) { if (only && !only.test(s.name)) continue; const P = s.P, C = s.C; for (let i = 0, j = 0; i < C.length; i++, j += 3) { if (!(C[i] & mask) || (half && s.D[i] === -half)) continue; const c = Math.floor(P[j] * S) * 1e6 + Math.floor(P[j + 1] * S) * 1e3 + Math.floor(P[j + 2] * S), n = w.length; q.push(P[j], P[j + 1], P[j + 2]); w.push(s.W[i]); const e = cells.get(c); if (e) e.push(n); else cells.set(c, [n]); } }
      L = { q: new Float32Array(q), w, cells, S }; this.near.set(key, L);
    }
    const b = [1e9, 1e9, 1e9], k = [-1, -1, -1], { q, w, cells, S } = L;
    const see = (n) => { const j = n * 3, dx = q[j] - p.x, dy = q[j + 1] - p.y, dz = q[j + 2] - p.z, d = dx * dx + dy * dy + dz * dz; if (d >= b[2]) return; let i = d < b[0] ? 0 : d < b[1] ? 1 : 2; b.splice(i, 0, d); k.splice(i, 0, n); b.length = k.length = 3; };
    const x = Math.floor(p.x * S), y = Math.floor(p.y * S), z = Math.floor(p.z * S); for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (let e = -1; e < 2; e++) { const l = cells.get((x + a) * 1e6 + (y + c) * 1e3 + z + e); if (l) for (const n of l) see(n); }
    if (b[2] > 0.0016) for (let n = 0; n < w.length; n++) if (k.indexOf(n) < 0) see(n);   // nothing certain nearby: look everywhere
    const out = new Map(); for (let i = 0; i < 3; i++) if (k[i] >= 0) { const f = 1 / (b[i] + 4e-5); for (const [o, v] of w[k[i]]) out.set(o, (out.get(o) || 0) + v * f); } return out;
  }

  // ---- atlas --------------------------------------------------------------------------------------------------------
  /** Reserve and paint a w x h pixel region. dom = [a0, a1, b0, b1]: the units the painter and the mapping use. */
  region(w, h, paint, dom = [0, 1, 0, 1]) {
    const P = 6; w = Math.round(w); h = Math.round(h);
    let S = null; for (const q of this.shelves) if (q.x + w + P <= this.cv.width && q.h >= h && (!S || q.h < S.h)) S = q; if (S && S.h > h * 2.2 && this.floor + h + P < this.cv.height * 0.9) S = null;
    if (!S) { S = { x: 4, y: this.floor, h }; this.floor += h + P; this.shelves.push(S); if (this.floor > this.cv.height) console.warn('[anime] costume atlas of ' + this.sk.id + ' is full'); }
    const r = { x: S.x, y: S.y, w, h, a0: dom[0], a1: dom[1], b0: dom[2], b1: dom[3] }; S.x += w + P;
    const c = this.ctx; c.save(); c.beginPath(); c.rect(r.x - 2, r.y - 2, w + 4, h + 4); c.clip(); c.translate(r.x, r.y); paint(new Pen(c, r)); c.restore();
    return r;
  }
  /** A plain colour, lighter at the top and shaded at the bottom. */
  swatch(col, dark = 0.3, lit = 0.18) { const k = col + dark + lit; let r = this.regions.get(k); if (!r) { r = this.region(20, 36, (p) => p.grad([[0, light(col, lit)], [0.35, col], [0.7, col], [1, shade(col, dark)]])); this.regions.set(k, r); } return r; }

  // ---- raw output ------------------------------------------------------------------------------------------------------
  vert(p, n, r, a, b, w) {
    const i = this.pos.length / 3; this.pos.push(p.x, p.y, p.z); this.nor.push(n.x, n.y, n.z);
    const u = clamp((a - r.a0) / (r.a1 - r.a0), 0, 1), v = clamp((b - r.b0) / (r.b1 - r.b0), 0, 1); this.uv.push((r.x + 1 + u * (r.w - 2)) / this.cv.width, (r.y + 1 + v * (r.h - 2)) / this.cv.height);
    const e = [...w].sort((x, y) => y[1] - x[1]).slice(0, 4); let s = 0; for (const x of e) s += x[1]; for (let k = 0; k < 4; k++) { this.si.push(e[k] ? (typeof e[k][0] === 'number' ? e[k][0] : this.bone(e[k][0])) : 0); this.sw.push(e[k] ? e[k][1] / s : 0); } return i;
  }

  // ---- shell ------------------------------------------------------------------------------------------------------------
  /**
   * Cloth lifted off the body.
   *  from: RegExp of materials, parts: class mask, cut: [f(p) > 0 stays …], ease: metres or f(p), relax: smoothing passes, thick, lining: colour,
   *  charts: [{ keep?: f(p), region, map(p) -> [a, b], wrap?: period of a }], shape?: f(p, p0) moves a finished point, weightsFrom?: class mask
   */
  shell({ from = /Body/, parts, cut = [], ease = 0.01, relax = 6, thick = 0.006, lining = '#6a5a6a', charts, shape, minEase = 0.6, noLine }) {
    // weld
    const vs = [], key = new Map(), tris = [];
    for (const s of this.src) {
      if (!from.test(s.name)) continue; const id = new Int32Array(s.C.length).fill(-1);
      const get = (i) => { if (id[i] >= 0) return id[i]; const x = s.P[i * 3], y = s.P[i * 3 + 1], z = s.P[i * 3 + 2], k = Math.round(x * 4000) + '_' + Math.round(y * 4000) + '_' + Math.round(z * 4000); let j = key.get(k); if (j === undefined) { j = vs.length; key.set(k, j); vs.push({ p0: V(x, y, z), n0: V(0, 0, 0), w: s.W[i], c: s.C[i] }); } return (id[i] = j); };
      for (let t = 0; t < s.I.length; t += 3) { const a = s.I[t], b = s.I[t + 1], c = s.I[t + 2]; if (!((s.C[a] & parts) || (s.C[b] & parts) || (s.C[c] & parts))) continue; const x = get(a), y = get(b), z = get(c); if (x !== y && y !== z && x !== z) tris.push([x, y, z]); }
    }
    const e1 = V(0, 0, 0), e2 = V(0, 0, 0), nn = V(0, 0, 0);
    const normals = (T, pk, nk) => { for (const v of vs) if (v[nk]) v[nk].set(0, 0, 0); else v[nk] = V(0, 0, 0); for (const [a, b, c] of T) { e1.subVectors(vs[b][pk], vs[a][pk]); e2.subVectors(vs[c][pk], vs[a][pk]); nn.crossVectors(e1, e2); vs[a][nk].add(nn); vs[b][nk].add(nn); vs[c][nk].add(nn); } for (const v of vs) if (v[nk].lengthSq() > 0) v[nk].normalize(); };
    normals(tris, 'p0', 'n0');
    const clip = (T, f) => {
      const d = vs.map((v) => { let x = f(v.p0, v); return Math.abs(x) < 1e-5 ? 1e-5 : x; }), edge = new Map(), out = [];
      const mid = (a, b) => { const k = a < b ? a * 1e5 + b : b * 1e5 + a; let m = edge.get(k); if (m !== undefined) return m; const t = d[a] / (d[a] - d[b]), A = vs[a], B = vs[b], w = new Map(); for (const [o, x] of A.w) w.set(o, x * (1 - t)); for (const [o, x] of B.w) w.set(o, (w.get(o) || 0) + x * t); const v = { p0: A.p0.clone().lerp(B.p0, t), n0: A.n0.clone().lerp(B.n0, t).normalize(), w, c: A.c }; if (A.p) { v.p = A.p.clone().lerp(B.p, t); v.n = A.n.clone().lerp(B.n, t).normalize(); v.q = A.q.clone().lerp(B.q, t); v.rim = A.rim && B.rim; if (A.s && B.s) v.s = A.s.clone().add(B.s).normalize(); } m = vs.length; vs.push(v); edge.set(k, m); return m; };
      for (const t of T) { const s = t.map((i) => d[i] > 0), k = s[0] + s[1] + s[2]; if (k === 3) { out.push(t); continue; } if (!k) continue; const r = k === 1 ? s.indexOf(true) : s.indexOf(false), a = t[r], b = t[(r + 1) % 3], c = t[(r + 2) % 3]; if (k === 1) out.push([a, mid(a, b), mid(a, c)]); else { const x = mid(a, b), y = mid(a, c); out.push([x, b, c], [x, c, y]); } }
      return out;
    };
    let T = tris; for (const f of cut) T = clip(T, f);
    // rim edges and neighbours
    const ec = new Map(), nb = vs.map(() => new Set()); for (const [a, b, c] of T) for (const [x, y] of [[a, b], [b, c], [c, a]]) { nb[x].add(y); nb[y].add(x); const k = x < y ? x * 1e5 + y : y * 1e5 + x, o = ec.get(k); if (o) o.n++; else ec.set(k, { a: x, b: y, n: 1 }); }
    const rim = []; for (const e of ec.values()) if (e.n === 1) { rim.push(e); vs[e.a].rim = vs[e.b].rim = true; }
    const rn = vs.map(() => []); for (const e of rim) { rn[e.a].push(e.b); rn[e.b].push(e.a); }
    const used = new Set(); for (const t of T) for (const i of t) used.add(i);
    const ez = typeof ease === 'number' ? () => ease : ease;
    for (const i of used) { const v = vs[i]; v.e = ez(v.p0, v.n0); v.p = v.p0.clone().addScaledVector(v.n0, v.e); }
    const ids = [...used], NB = ids.map((i) => (vs[i].rim ? rn[i] : [...nb[i]])), buf = new Float64Array(ids.length * 3);
    for (let k = 0; k < relax; k++) {
      for (let q = 0; q < ids.length; q++) { const v = vs[ids[q]], N = NB[q], c = N.length; let x = 0, y = 0, z = 0; if (c < 2) { buf[q * 3] = v.p.x; buf[q * 3 + 1] = v.p.y; buf[q * 3 + 2] = v.p.z; continue; } for (let a = 0; a < c; a++) { const o = vs[N[a]].p; x += o.x; y += o.y; z += o.z; } const f = v.rim ? 0.5 : 0.6; buf[q * 3] = v.p.x + (x / c - v.p.x) * f; buf[q * 3 + 1] = v.p.y + (y / c - v.p.y) * f; buf[q * 3 + 2] = v.p.z + (z / c - v.p.z) * f; }
      for (let q = 0; q < ids.length; q++) { const v = vs[ids[q]], me = v.e * minEase * (v.rim ? 0.5 : 1); v.p.set(buf[q * 3], buf[q * 3 + 1], buf[q * 3 + 2]); const lift = (v.p.x - v.p0.x) * v.n0.x + (v.p.y - v.p0.y) * v.n0.y + (v.p.z - v.p0.z) * v.n0.z; if (lift < me) v.p.addScaledVector(v.n0, me - lift); }
    }
    if (shape) for (const i of used) shape(vs[i].p, vs[i].p0, vs[i].n0);
    normals(T, 'p', 'n');
    // rims lean outwards so that the ink line closes around them
    const side = new Map(); for (const t of T) for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], e = ec.get(a < b ? a * 1e5 + b : b * 1e5 + a); if (e.n !== 1) continue; e.a = a; e.b = b; const d = e1.subVectors(vs[b].p, vs[a].p).cross(vs[a].n).normalize(); for (const i of [a, b]) { const s = side.get(i) || side.set(i, V(0, 0, 0)).get(i); s.add(d); } }
    for (const i of used) { const v = vs[i]; v.q = v.p.clone().addScaledVector(v.n, -thick); v.s = side.get(i); if (v.s) v.s.normalize(); }
    // charts
    const list = noLine ? this.plain : this.lined;
    for (const ch of charts) {
      let U = T; if (ch.keep) U = clip(T, (p, v) => ch.keep(p, v)); const memo = new Map();
      const put = (i, a, b, k) => { const id = i + '|' + k; let o = memo.get(id); if (o === undefined) { const v = vs[i]; if (!v.p) return 0; const n = v.s ? v.n.clone().addScaledVector(v.s, 0.55).normalize() : v.n; o = this.vert(v.p, n, ch.region, a, b, v.w); memo.set(id, o); } return o; };
      const spots = ch.place ? [] : null;
      for (const t of U) { const m = t.map((i) => ch.map(vs[i].p0, vs[i])); let hi = 0; if (ch.wrap) { const mx = Math.max(m[0][0], m[1][0], m[2][0]); for (const q of m) if (mx - q[0] > ch.wrap / 2) { q[0] += ch.wrap; hi = 1; } } const o = t.map((i, k) => put(i, m[k][0], m[k][1], hi)); list.push(o[0], o[1], o[2]); if (spots) spots.push([m, t.map((i) => vs[i].p0)]); }
      if (spots) this._place(ch.region, spots, ch.place);
    }
    // lining and edge
    if (lining) {
      const r = this.swatch(lining, 0.35, 0), memo = new Map(), put = (i) => { let o = memo.get(i); if (o === undefined) { const v = vs[i], n = v.n.clone().negate(); if (v.s) n.addScaledVector(v.s, 1.1).normalize(); o = this.vert(v.q, n, r, 0.5, 0.5, v.w); memo.set(i, o); } return o; };
      for (const t of T) { if (thick < 0.003 && !(vs[t[0]].rim || vs[t[1]].rim || vs[t[2]].rim)) continue; list.push(put(t[0]), put(t[2]), put(t[1])); }
      const hem = this.swatch(shade(lining, 0.15), 0.1, 0);
      for (const e of rim) { const A = vs[e.a], B = vs[e.b]; if (!A.s || !B.s) continue; const a = this.vert(A.p, A.s, hem, 0.5, 0.4, A.w), b = this.vert(B.p, B.s, hem, 0.5, 0.4, B.w), c = this.vert(A.q, A.s, hem, 0.5, 0.6, A.w), d = this.vert(B.q, B.s, hem, 0.5, 0.6, B.w); list.push(a, c, b, b, c, d); }
    }
    return { vs, T };
  }

  /** Colour region pixels by the place on the body they end up at: f(x, y, z) -> '#rrggbb' or null. */
  _place(r, spots, f) {
    const id = this.ctx.getImageData(r.x - 2, r.y - 2, r.w + 4, r.h + 4), d = id.data, W = r.w + 4, H = r.h + 4, X = (a) => (a - r.a0) / (r.a1 - r.a0) * (r.w - 2) + 3, Y = (b) => (b - r.b0) / (r.b1 - r.b0) * (r.h - 2) + 3;
    for (const [m, p] of spots) raster(W, H, X(m[0][0]), Y(m[0][1]), X(m[1][0]), Y(m[1][1]), X(m[2][0]), Y(m[2][1]), 1.5, (k, u, v, w) => { const c = f(p[0].x * u + p[1].x * v + p[2].x * w, p[0].y * u + p[1].y * v + p[2].y * w, p[0].z * u + p[1].z * v + p[2].z * w); if (!c) return; const q = rgb(c); d[k * 4] = q[0]; d[k * 4 + 1] = q[1]; d[k * 4 + 2] = q[2]; });
    this.ctx.putImageData(id, r.x - 2, r.y - 2);
  }

  // ---- body measurements ----------------------------------------------------------------------------------------------------
  /** How far the body reaches around an axis. axis 'y': angle 0 = front, + = its left; axis 'x' (arms): angle 0 = front, + = up. hull: span hollows like cloth does. */
  field(parts, { axis = 'y', lo, hi, nt = 20, na = 48, hull = true, side = 0, from = /Body|Tops|Bottoms/, center, blur = 1 }) {
    const R = Array.from({ length: nt + 1 }, () => new Float32Array(na)), mm = Array.from({ length: nt + 1 }, () => [1e9, -1e9, 1e9, -1e9]), pts = [], dt = (hi - lo) / nt;
    for (const s of this.src) { if (!from.test(s.name)) continue; const P = s.P, I = s.I; for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (!(s.C[a] & s.C[b] & s.C[c] & parts) && !((s.C[a] | s.C[b] | s.C[c]) & parts && parts & (parts - 1))) continue; if (side && Math.sign(P[a * 3] + P[b * 3] + P[c * 3]) !== side) continue;
      for (const [x, y, z] of parts === HEAD ? CORNER : SAMPLES) { const px = P[a * 3] * x + P[b * 3] * y + P[c * 3] * z, py = P[a * 3 + 1] * x + P[b * 3 + 1] * y + P[c * 3 + 1] * z, pz = P[a * 3 + 2] * x + P[b * 3 + 2] * y + P[c * 3 + 2] * z; const h = axis === 'y' ? py : Math.abs(px), q = axis === 'y' ? px : py; if (h < lo - dt || h > hi + dt) continue; const i = clamp(Math.round((h - lo) / dt), 0, nt); pts.push(i, q, pz); const m = mm[i]; m[0] = Math.min(m[0], q); m[1] = Math.max(m[1], q); m[2] = Math.min(m[2], pz); m[3] = Math.max(m[3], pz); } } }
    let last = null; for (const m of mm) { if (m[0] > m[1]) { if (last) m.splice(0, 4, ...last); } else last = [...m]; } for (let i = nt; i >= 0; i--) if (mm[i][0] > mm[i][1] && i < nt) mm[i] = [...mm[i + 1]];
    const cq = mm.map((m) => (m[0] + m[1]) / 2), cz = mm.map((m) => (m[2] + m[3]) / 2); if (center) for (let i = 0; i <= nt; i++) { const c = center(lo + i * dt); cq[i] = c[0]; cz[i] = c[1]; } else for (let k = 0; k < 3; k++) for (const a of [cq, cz]) { const o = a.slice(); for (let i = 1; i < nt; i++) a[i] = (o[i - 1] + 2 * o[i] + o[i + 1]) / 4; }
    for (let k = 0; k < pts.length; k += 3) { const i = pts[k], dq = pts[k + 1] - cq[i], dz = pts[k + 2] - cz[i], r = Math.hypot(dq, dz), a = Math.round(((Math.atan2(dq, dz) / TAU + 1) % 1) * na) % na; if (r > R[i][a]) R[i][a] = r; }
    for (let i = 0; i <= nt; i++) {
      const row = R[i]; let any = false; for (const x of row) if (x) any = true; if (!any) { if (i) row.set(R[i - 1]); continue; }
      for (let a = 0; a < na; a++) if (!row[a]) { let l = 1, r = 1; while (!row[(a - l + na) % na] && l < na) l++; while (!row[(a + r) % na] && r < na) r++; row[a] = -(row[(a - l + na) % na] * r + row[(a + r) % na] * l) / (l + r); } for (let a = 0; a < na; a++) row[a] = Math.abs(row[a]);
      if (hull) { const q = []; for (let a = 0; a < na; a++) { const t = a / na * TAU; q.push([Math.sin(t) * row[a], Math.cos(t) * row[a]]); } const H = convex(q); for (let a = 0; a < na; a++) { const t = a / na * TAU; row[a] = Math.max(row[a], rayHull(H, Math.sin(t), Math.cos(t))); } }
      for (let k = 0; k < blur; k++) { const o = row.slice(); for (let a = 0; a < na; a++) row[a] = (o[(a - 1 + na) % na] + 2 * o[a] + o[(a + 1) % na]) / 4; }
    }
    for (let k = 0; k < blur; k++) for (let a = 0; a < na; a++) { let p = R[0][a]; for (let i = 1; i < nt; i++) { const c = R[i][a]; R[i][a] = (p + 2 * c + R[i + 1][a]) / 4; p = c; } }
    const at = (arr, t) => { const f = clamp((t - lo) / dt, 0, nt), i = Math.min(nt - 1, Math.floor(f)); return lerp(arr[i], arr[i + 1], f - i); };
    const F = { lo, hi, c: (t) => [at(cq, t), at(cz, t)], r(t, ang) { const f = clamp((t - lo) / dt, 0, nt), i = Math.min(nt - 1, Math.floor(f)), g = ((ang / TAU % 1) + 1) % 1 * na, a = Math.floor(g) % na, b = (a + 1) % na, k = g - Math.floor(g); return lerp(lerp(R[i][a], R[i][b], k), lerp(R[i + 1][a], R[i + 1][b], k), f - i); },
      /** point at height / length t, angle, `e` metres off the body */
      p(t, ang, e = 0, rt = t) { const [q, z] = F.c(rt), r = F.r(rt, ang) + e; return axis === 'y' ? V(q + Math.sin(ang) * r, t, z + Math.cos(ang) * r) : V(t * (side || 1), q + Math.sin(ang) * r, z + Math.cos(ang) * r); } };
    return F;
  }

  // ---- parametric surfaces ------------------------------------------------------------------------------------------------------
  /**
   * P(u, v) -> point, u around / across, v along. region: painted atlas region with domain 0..1 x 0..1 (or its own: then map(u, v) -> [a, b]).
   * weights: 'body' (copied from the nearest body part, `parts` mask), a bone name, or f(p, u, v) -> [[bone, w]…]. lining: colour of the back; null = one-sided closed solid.
   * flip: turn the surface inside out. caps: close the ends of a tube.
   */
  sheet({ P, nu = 12, nv = 8, closed = false, region, map, weights = 'body', parts = 127, from, half = 0, lining = null, liningRegion, thick = 0.006, flip = false, line = true, capTop, capEnd }) {
    const us = [], vs = [], eps = 0.012; for (let i = 0; i <= nu; i++) us.push(i / nu); for (let i = 0; i <= nv; i++) vs.push(i / nv);
    const twoSided = lining !== null || liningRegion; if (twoSided) { if (!closed) { us.splice(1, 0, eps); us.splice(us.length - 1, 0, 1 - eps); } vs.splice(1, 0, eps); vs.splice(vs.length - 1, 0, 1 - eps); }
    const U = us.length, N = vs.length, p = [], n = [], sgn = flip ? -1 : 1, e1 = V(0, 0, 0), e2 = V(0, 0, 0), at = (i, j) => j * U + i;
    for (const v of vs) for (const u of us) { p.push(P(closed && u === 1 ? 0 : u, v)); n.push(V(0, 0, 0)); }
    const quad = []; for (let j = 0; j < N - 1; j++) for (let i = 0; i < U - 1; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); quad.push([a, c, b], [b, c, d]); }
    for (const [a, b, c] of quad) { e1.subVectors(p[b], p[a]); e2.subVectors(p[c], p[a]); e1.cross(e2).multiplyScalar(sgn); n[a].add(e1); n[b].add(e1); n[c].add(e1); }
    if (closed) for (let j = 0; j < N; j++) { const a = n[at(0, j)], b = n[at(U - 1, j)]; a.add(b); b.copy(a); }
    for (const x of n) if (x.lengthSq() > 1e-16) x.normalize(); else x.set(0, 1, 0);
    // pointed ends: every vertex of the tip looks along the tube
    for (const j of [0, N - 1]) { let same = true; for (let i = 1; i < U; i++) if (p[at(i, j)].distanceToSquared(p[at(0, j)]) > 1e-8) { same = false; break; } if (same) { const k = j ? j - 1 : 1; const m = V(0, 0, 0); for (let i = 0; i < U; i++) m.add(p[at(i, k)]); m.multiplyScalar(1 / U); m.subVectors(p[at(0, j)], m).normalize(); for (let i = 0; i < U; i++) n[at(i, j)].copy(m); } }
    const memo = new Map(), W = p.map((q, i) => { const u = us[i % U], v = vs[Math.floor(i / U)]; if (typeof weights === 'string' && weights !== 'body') return [[weights, 1]]; if (weights === 'body') { const k = closed && i % U === U - 1 ? i - U + 1 : i; if (memo.has(k)) return memo.get(k); const w = this._near(q, parts, from, half); memo.set(i, w); return w; } return weights(q, closed && u === 1 ? 0 : u, v); });
    const side = (i, j) => { const s = V(0, 0, 0); if (!closed) { if (i === 0) s.subVectors(p[at(0, j)], p[at(1, j)]).normalize(); else if (i === U - 1) s.subVectors(p[at(U - 1, j)], p[at(U - 2, j)]).normalize(); } if (j === 0) s.add(e1.subVectors(p[at(i, 0)], p[at(i, 1)]).normalize()); else if (j === N - 1) s.add(e1.subVectors(p[at(i, N - 1)], p[at(i, N - 2)]).normalize()); return s.lengthSq() > 0 ? s.normalize() : null; };
    const list = line ? this.lined : this.plain, m = map || ((u, v) => [u, v]); const out = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < U; i++) { const k = at(i, j), s = twoSided ? side(i, j) : null, [a, b] = m(us[i], vs[j]); out.push(this.vert(p[k], s ? n[k].clone().addScaledVector(s, 0.55).normalize() : n[k], region, a, b, W[k])); }
    for (const [a, b, c] of quad) if (flip) list.push(out[a], out[c], out[b]); else list.push(out[a], out[b], out[c]);
    if (twoSided) {
      const r = liningRegion || this.swatch(lining, 0.35, 0), back = [];
      for (let j = 0; j < N; j++) for (let i = 0; i < U; i++) { const k = at(i, j), s = side(i, j), nn = n[k].clone().negate(); if (s) nn.addScaledVector(s, 1.1).normalize(); const [a, b] = liningRegion ? m(us[i], vs[j]) : [0.5, lerp(0.2, 0.7, vs[j])]; back.push(this.vert(p[k].clone().addScaledVector(n[k], -thick), nn, r, a, b, W[k])); }
      for (const [a, b, c] of quad) if (flip) list.push(back[a], back[b], back[c]); else list.push(back[a], back[c], back[b]);
      const hem = this.swatch(shade(lining || '#8a7a8a', 0.12), 0.1, 0), ring = [];
      if (!closed) { for (let j = 0; j < N; j++) ring.push([0, j]); for (let i = 1; i < U; i++) ring.push([i, N - 1]); for (let j = N - 2; j >= 0; j--) ring.push([U - 1, j]); for (let i = U - 2; i >= 0; i--) ring.push([i, 0]); this._edge(ring, at, p, n, W, side, hem, thick, list, flip); }
      else for (const j of [0, N - 1]) { const q = []; for (let i = 0; i < U; i++) q.push([i, j]); if (!j) q.reverse(); this._edge(q, at, p, n, W, side, hem, thick, list, flip); }
    }
    for (const [cap, j] of [[capTop, 0], [capEnd, N - 1]]) if (cap) { const c = V(0, 0, 0); for (let i = 0; i < U - 1; i++) c.add(p[at(i, j)]); c.multiplyScalar(1 / (U - 1)); const d = V(0, 0, 0); for (let i = 0; i < U - 1; i++) d.add(p[at(i, j ? N - 2 : 1)]); d.multiplyScalar(1 / (U - 1)); const nn = c.clone().sub(d).normalize(), o = this.vert(c.clone().addScaledVector(nn, cap === true ? 0 : cap), nn, region, ...m(0.5, j ? 1 : 0), W[at(0, j)]); const e = []; for (let i = 0; i < U; i++) e.push(this.vert(p[at(i, j)], n[at(i, j)].clone().add(nn).normalize(), region, ...m(us[i], j ? 1 : 0), W[at(i, j)])); for (let i = 0; i < U - 1; i++) if ((j > 0) !== flip) list.push(o, e[i + 1], e[i]); else list.push(o, e[i], e[i + 1]); }
    return { p, U, N };
  }
  _edge(ring, at, p, n, W, side, hem, thick, list, flip) {
    let last = null; for (const [i, j] of ring) { const k = at(i, j), s = side(i, j) || n[k], a = this.vert(p[k], s, hem, 0.5, 0.3, W[k]), b = this.vert(p[k].clone().addScaledVector(n[k], -thick), s, hem, 0.5, 0.6, W[k]); if (last) { if (flip) list.push(last[0], a, last[1], a, b, last[1]); else list.push(last[0], last[1], a, a, last[1], b); } last = [a, b]; }
  }

  /** Rigid part from a three.js geometry. at: Matrix4 or { x, y, z, rx, ry, rz, s, sx, sy, sz } in figure space. col: colour or region ('uv' uses the geometry's own uv). */
  solid(geo, bone, col, at = {}, line = true) {
    const g = geo.index ? geo : geo.clone(), m = at.isMatrix4 ? at : new THREE.Matrix4().compose(V(at.x || 0, at.y || 0, at.z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(at.rx || 0, at.ry || 0, at.rz || 0, at.order || 'XYZ')), V((at.sx || 1) * (at.s || 1), (at.sy || 1) * (at.s || 1), (at.sz || 1) * (at.s || 1)));
    const P = g.attributes.position, N = g.attributes.normal, T = g.attributes.uv, nm = new THREE.Matrix3().getNormalMatrix(m), reg = typeof col === 'string' ? this.swatch(col) : col, own = typeof col !== 'string', w = typeof bone === 'function' ? bone : null, W = w ? null : [[bone, 1]], base = this.pos.length / 3, pts = [], nor = []; let lo = 1e9, hi = -1e9;
    for (let i = 0; i < P.count; i++) { const v = V(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(m), n = V(N.getX(i), N.getY(i), N.getZ(i)).applyMatrix3(nm).normalize(); pts.push(v); nor.push(n); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); }
    // sharp corners: ink line needs shared normals, so blend a little of the smooth one in
    const sum = new Map(), key = (v) => Math.round(v.x * 5000) + '_' + Math.round(v.y * 5000) + '_' + Math.round(v.z * 5000); pts.forEach((v, i) => { const k = key(v); (sum.get(k) || sum.set(k, V(0, 0, 0)).get(k)).add(nor[i]); });
    pts.forEach((v, i) => { const s = sum.get(key(v)).clone().normalize(); const n = nor[i].clone().lerp(s, 0.5).normalize(); this.vert(v, n, reg, own && T ? T.getX(i) * (reg.a1 - reg.a0) + reg.a0 : (reg.a0 + reg.a1) / 2, own && T ? reg.b0 + (1 - T.getY(i)) * (reg.b1 - reg.b0) : (hi - v.y) / Math.max(1e-4, hi - lo), W || w(v)); });
    const list = line ? this.lined : this.plain, I = g.index; if (I) for (let i = 0; i < I.count; i++) list.push(base + I.getX(i)); else for (let i = 0; i < P.count; i++) list.push(base + i);
  }

  // ---- springs --------------------------------------------------------------------------------------------------------------------
  /** Collision body: a sphere, or a capsule to `to` (both in figure space), riding on a bone. */
  collider(name, bone, r, a, to) {
    const L = this.sk.lib, par = this.sk.attach[bone], inv = par.matrixWorld.clone().invert(), o = a.clone().applyMatrix4(inv), shape = to ? new L.VRMSpringBoneColliderShapeCapsule({ radius: r, offset: o, tail: to.clone().applyMatrix4(inv) }) : new L.VRMSpringBoneColliderShapeSphere({ radius: r, offset: o }), c = new L.VRMSpringBoneCollider(shape);
    par.add(c); this.cols[name] = { colliders: [c], name };
  }
  /** Row of spring bones through `pts` (figure space); returns the bones that move, one per segment. */
  chain(parent, pts, { stiff = 0.8, gravity = 0.3, drag = 0.35, hit = 0.015, cols = [], stiffEnd = stiff, calm = 0.6 } = {}) {
    const L = this.sk.lib, M = this.sk.vrm.springBoneManager; let par = typeof parent === 'string' ? this.sk.attach[parent] : parent; const out = [];
    for (let i = 0; i < pts.length; i++) { const b = new THREE.Bone(); b.name = 'costume'; par.updateWorldMatrix(true, false); b.position.copy(pts[i]).applyMatrix4(par.matrixWorld.clone().invert()); if (i) b.quaternion.identity(); par.add(b); b.updateWorldMatrix(false, false); out.push(b); par = b; }
    for (let i = 0; i < out.length - 1; i++) { const k = out.length > 2 ? i / (out.length - 2) : 0, j = new L.VRMSpringBoneJoint(out[i], out[i + 1], { hitRadius: hit, stiffness: lerp(stiff, stiffEnd, k), gravityPower: gravity, dragForce: drag }, cols.map((c) => this.cols[c])); out[i].updateMatrix(); j.center = still(this.sk, calm); this.joints.push(j); if (M) M.addJoint(j); }
    for (const b of out) this.bone(b); out.pop(); return out;
  }
  /** Weights of a point at position s (0..number of segments) along a chain. */
  static along(ch, s, w = 1) { const n = ch.length, k = clamp(s - 0.5, 0, n - 1), i = Math.min(n - 1, Math.floor(k)), f = smooth(0, 1, k - i); return f > 0.001 && i < n - 1 ? [[ch[i], w * (1 - f)], [ch[i + 1], w * f]] : [[ch[i], w]]; }
  /** Weights inside a cloth of several chains: x 0..chains-1 across, s 0..segments down. closed: the last chain borders the first. */
  static grid(chains, x, s, closed) { const n = chains.length, i = closed ? Math.floor(x) % n : Math.min(n - 1, Math.floor(x)), j = closed ? (i + 1) % n : Math.min(n - 1, i + 1), f = x - Math.floor(x); if (f < 0.001 || i === j) return Tailor.along(chains[i], s); return [...Tailor.along(chains[i], s, 1 - f), ...Tailor.along(chains[j], s, f)]; }

  // ---- finish ------------------------------------------------------------------------------------------------------------------------
  build({ line = 0.0016, ink = INK, shadeTint = '#b8a2cc', name = 'costume' } = {}) {
    const sk = this.sk, g = new THREE.BufferGeometry(), idx = this.lined.concat(this.plain);
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); g.setIndex(idx); g.addGroup(0, idx.length, 0); g.addGroup(0, this.lined.length, 1);
    const tex = new THREE.CanvasTexture(this.cv); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.name = sk.id + ' costume';
    const key = Object.keys(sk.materials).find((k) => /Tops/.test(k)), mats = sk.materials[key].mats, main = mats.find((m) => !m.isOutline).clone(), out = mats.find((m) => m.isOutline).clone();
    for (const m of [main, out]) { m.map = tex; m.shadeMultiplyTexture = tex; m.normalMap = m.emissiveMap = m.matcapTexture = m.rimMultiplyTexture = m.shadingShiftTexture = m.outlineWidthMultiplyTexture = null; m.alphaTest = 0; m.color.set('#ffffff'); m.shadeColorFactor.set(shadeTint); m.normalScale.set(1, 1); m.outlineWidthFactor = line; m.outlineColorFactor.set(ink); m.visible = true; m.needsUpdate = true; }
    main.name = name; out.name = name + ' (Outline)'; main.side = THREE.FrontSide; out.side = THREE.BackSide;
    const mesh = new THREE.SkinnedMesh(g, [main, out]); mesh.name = name; mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = false; sk.group.add(mesh); mesh.updateMatrixWorld(true);
    mesh.bind(new THREE.Skeleton(this.bones, this.inv), new THREE.Matrix4());
    sk.materials[name] = { mats: [main, out], mesh }; if (sk.vrm.materials) sk.vrm.materials.push(main, out);
    if (main.parametricRimColorFactor) sk.mtoon.push({ mat: main, rim: main.parametricRimColorFactor.clone(), lift: main.parametricRimLiftFactor });
    if (sk.vrm.springBoneManager) for (const j of sk.vrm.springBoneManager.joints) if (!j.center) j.center = still(sk, 0.6);
    for (const j of this.joints) { j.bone.updateMatrix(); j.bone.updateWorldMatrix(true, false); j.setInitState(); }
    this.mesh = mesh; this.src = null; this.near = null; return mesh;
  }
}
/**
 * What a swinging part measures its speed against. Without it a sprint blows every skirt out flat; with it only 1 - calm of the
 * run is felt, while the body's own movement still swings the cloth fully. One shared object per hero and strength.
 */
export function still(sk, calm) {
  const M = sk.vrm.springBoneManager, list = sk._still || (sk._still = []); let e = list.find((q) => q.calm === calm); if (e) return e.o;
  e = { calm, o: new THREE.Object3D(), x: 0, y: 0, z: 0, a: 0 }; e.o.matrixAutoUpdate = e.o.matrixWorldAutoUpdate = false; list.push(e);
  if (list.length === 1 && M) {
    const p = V(0, 0, 0), l = V(0, 0, 0); let la = 0;
    // each frame the reference makes `calm` of the body's step and of its turn (about the body, not about the world's origin)
    const sync = (fresh) => {
      sk.group.updateWorldMatrix(true, false); const w = sk.group.matrixWorld.elements; p.set(w[12], w[13], w[14]); const flat = Math.hypot(w[8], w[10]), a = flat > 0.3 * Math.hypot(w[8], w[9], w[10]) ? Math.atan2(w[8], w[10]) : la, da = Math.atan2(Math.sin(a - la), Math.cos(a - la));
      for (const q of list) {
        if (fresh) { q.x = p.x; q.y = p.y; q.z = p.z; q.a = a; } else { const t = da * q.calm, c = Math.cos(t), s = Math.sin(t), x = q.x - l.x, z = q.z - l.z; q.x = l.x + (p.x - l.x) * q.calm + x * c + z * s; q.y += (p.y - l.y) * q.calm; q.z = l.z + (p.z - l.z) * q.calm - x * s + z * c; q.a += t; }
        q.o.matrixWorld.makeRotationY(q.a).setPosition(q.x, q.y, q.z);
      }
      l.copy(p); la = a;
    };
    const up = M.update, re = M.reset; M.update = function (...b) { sync(false); return up.apply(this, b); }; M.reset = function (...b) { sync(true); return re.apply(this, b); }; sync(true);
  }
  return e.o;
}
const CORNER = [[1, 0, 0]];
const SAMPLES = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [1 / 3, 1 / 3, 1 / 3]];
function convex(p) { p = p.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = []; for (const pass of [p, p.slice().reverse()]) { const s = h.length; for (const q of pass) { while (h.length >= s + 2 && cr(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); } return h; }
function rayHull(H, dx, dy) { let best = 0; for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length], ex = b[0] - a[0], ey = b[1] - a[1], d = dx * ey - dy * ex; if (Math.abs(d) < 1e-12) continue; const t = (a[0] * ey - a[1] * ex) / d, u = (a[0] * dy - a[1] * dx) / d; if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6) best = Math.max(best, t); } return best; }

/** Swept tube through points: R(v) -> [half width, half depth]; up = direction the depth points to. Returns P(u, v). ridge > 0 pinches the sides like a hair lock. */
export function tube(pts, R, { up = V(0, 0, 1), closed = false, twist = 0, ridge = 0 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts, closed, 'centripetal'), T = V(0, 0, 0), S = V(0, 0, 0), U = V(0, 0, 0);
  return (u, v) => { const p = c.getPoint(clamp(v, 0, 1)); c.getTangent(clamp(v, 0.001, 0.999), T); const upv = typeof up === 'function' ? up(v, p) : up; S.crossVectors(upv, T).normalize(); U.crossVectors(T, S); const a = u * TAU + twist * v, [w, d] = R(v), sn = Math.sin(a), cs = Math.cos(a); return p.clone().addScaledVector(S, cs * w).addScaledVector(U, -Math.sign(sn) * Math.pow(Math.abs(sn), 1 + ridge) * d); };
}

// =============================================================================
// PAINT THE STOCK TEXTURES BY PLACE ON THE BODY
// =============================================================================
const _rgb = new Map();
function rgb(h) { let v = _rgb.get(h); if (!v) { const n = parseInt(h.slice(1), 16); v = [n >> 16, (n >> 8) & 255, n & 255]; _rgb.set(h, v); } return v; }
/** Visit the pixels of a triangle, grown by m pixels: f(index, u, v, w, inside). */
function raster(W, H, ax, ay, bx, by, ex, ey, m, f) {
  const den = (by - ey) * (ax - ex) + (ex - bx) * (ay - ey); if (Math.abs(den) < 1e-6) return; const A = Math.abs(den);
  const x0 = Math.max(0, Math.floor(Math.min(ax, bx, ex) - m)), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, ex) + m)), y0 = Math.max(0, Math.floor(Math.min(ay, by, ey) - m)), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, ey) + m)), ha = A / Math.hypot(bx - ex, by - ey), hb = A / Math.hypot(ax - ex, ay - ey), hc = A / Math.hypot(ax - bx, ay - by);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5, u = ((by - ey) * (px - ex) + (ex - bx) * (py - ey)) / den, v = ((ey - ay) * (px - ex) + (ax - ex) * (py - ey)) / den, w = 1 - u - v, inside = u >= 0 && v >= 0 && w >= 0;
    if (inside || (u * ha >= -m && v * hb >= -m && w * hc >= -m)) f(y * W + x, u, v, w, inside);
  }
}
/** Repaint a body texture by where each pixel sits on the figure: f(x, y, z, part) -> '#rrggbb' or null (leave). keep 0..1: how much of the old light and dark survives. */
export async function paintByPlace(tl, name, f, keep = 0) {
  const s = tl.src.find((q) => name.test(q.name)), c = tl.sk.canvas(s.name), id = c.ctx.getImageData(0, 0, c.w, c.h), d = id.data, d0 = keep ? d.slice() : d, { P, C, I, uv } = s, W = c.w, H = c.h, done = new Uint8Array(W * H);
  for (let t = 0; t < I.length; t += 3) {
    if (t % 384 === 0) await tl.rest();
    const a = I[t], b = I[t + 1], e = I[t + 2], part = C[a] | C[b] | C[e];
    raster(W, H, uv.getX(a) * W, uv.getY(a) * H, uv.getX(b) * W, uv.getY(b) * H, uv.getX(e) * W, uv.getY(e) * H, 3, (k, u, v, w, inside) => {
      if (done[k] === 2 || (done[k] === 1 && !inside)) return;
      const col = f(P[a * 3] * u + P[b * 3] * v + P[e * 3] * w, P[a * 3 + 1] * u + P[b * 3 + 1] * v + P[e * 3 + 1] * w, P[a * 3 + 2] * u + P[b * 3 + 2] * v + P[e * 3 + 2] * w, part); done[k] = inside ? 2 : 1; if (!col) return;
      const q = rgb(col), i = k * 4, l = keep ? lerp(1, clamp(((d0[i] + d0[i + 1] + d0[i + 2]) / 3) / 200, 0.5, 1.15), keep) : 1; for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, q[j] * l); d[i + 3] = 255;
    });
  }
  await tl.rest(); c.ctx.putImageData(id, 0, 0); c.commit();
}

/** Remove whole strands of stock hair: drop({ x0, x1, y0, y1, z0, z1 }) sees the box of each strand (T-pose, metres). */
export function cutHair(sk, name, drop) {
  for (const k in sk.materials) {
    if (!name.test(k)) continue; const m = sk.materials[k].mesh, g = m.geometry, n = g.attributes.position.count, v = V(0, 0, 0), I = g.index.array, out = [], up = new Int32Array(n), pos = new Float32Array(n * 3), seen = new Map(), box = new Map(); m.updateMatrixWorld(true); m.skeleton.update();
    const top = (x) => { while (up[x] !== x) x = up[x] = up[up[x]]; return x; };
    for (let i = 0; i < n; i++) { up[i] = i; m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); pos.set([v.x, v.y, v.z], i * 3); const q = Math.round(v.x * 20000) + '_' + Math.round(v.y * 20000) + '_' + Math.round(v.z * 20000), o = seen.get(q); if (o === undefined) seen.set(q, i); else up[i] = top(o); }
    for (let t = 0; t < I.length; t += 3) { const a = top(I[t]); up[top(I[t + 1])] = a; up[top(I[t + 2])] = a; }
    for (let i = 0; i < n; i++) { const r = top(i); let b = box.get(r); if (!b) box.set(r, (b = { x0: 9, x1: -9, y0: 9, y1: -9, z0: 9, z1: -9 })); const j = i * 3; b.x0 = Math.min(b.x0, pos[j]); b.x1 = Math.max(b.x1, pos[j]); b.y0 = Math.min(b.y0, pos[j + 1]); b.y1 = Math.max(b.y1, pos[j + 1]); b.z0 = Math.min(b.z0, pos[j + 2]); b.z1 = Math.max(b.z1, pos[j + 2]); }
    for (const b of box.values()) b.drop = drop(b); for (let t = 0; t < I.length; t += 3) if (!box.get(top(I[t])).drop) out.push(I[t], I[t + 1], I[t + 2]); g.setIndex(out);
  }
}
/** Bigger irises: the eye mesh grows around each eye's own centre. */
export function growIris(sk, kx, ky) {
  for (const k in sk.materials) {
    if (!/EyeIris/.test(k)) continue; const p = sk.materials[k].mesh.geometry.attributes.position, c = [[1e9, -1e9, 1e9, -1e9], [1e9, -1e9, 1e9, -1e9]];
    for (let i = 0; i < p.count; i++) { const q = c[p.getX(i) > 0 ? 1 : 0]; q[0] = Math.min(q[0], p.getX(i)); q[1] = Math.max(q[1], p.getX(i)); q[2] = Math.min(q[2], p.getY(i)); q[3] = Math.max(q[3], p.getY(i)); }
    for (let i = 0; i < p.count; i++) { const q = c[p.getX(i) > 0 ? 1 : 0], x = (q[0] + q[1]) / 2, y = (q[2] + q[3]) / 2; p.setXY(i, x + (p.getX(i) - x) * kx, y + (p.getY(i) - y) * ky); } p.needsUpdate = true;
  }
}
