// =============================================================================
// Aglitica: anime/folk/parts.js
// Hair, hats and things people carry, for the townsfolk of anime/folk/looks.js. villagers.js cuts the clothes; a look's `more(kit)` adds
// these on top before the body is finished. Everything is measured from the person's own head and body (villagers.js marks, headMarks).
//
//   const K = kit(c)      c: what villagers.js hands to more(): { sk, tl, L, k, hm, hf, fT, hs, ramp, F, m }
//   K.cap() K.strand() K.fringe() K.back() K.curls() K.braid() K.knot() …
//
// A place on the head is (angle, t): angle 0 = front, + = the person's left; t 0 = crown, 1 = eye level, 1.6 = nape.
// =============================================================================
import * as THREE from 'three';
import { Tailor, V, INK, TORSO, mix, shade, light, lerp, clamp, smooth, rng, tube } from '../garments.js';
import { lock, block, normal, fur, furRegion } from '../costumes.js';

const PI = Math.PI, TAU = PI * 2;
export { V, INK, mix, shade, light, lerp, clamp, smooth, rng, tube, PI, TAU };

export function kit({ sk, tl, L, k, hm, hf, fT, hs, ramp, F, m }) {
  const E = hm.s / 0.075, yE = hm.eye.y, yHi = hm.top - 0.035, H = m.hair;
  const spine = (q) => normal(tl._near(q, TORSO));
  /** Point on the head at angle a and depth t, e metres off the scalp. */
  let flat = null;
  const D = (a, t, e = 0) => {
    if (flat !== null) { const h = yE + (hm.top - yE) * Math.cos(Math.min(1, t) * PI / 2); e *= 1 - 0.72 * smooth(flat - 0.012 * E, flat + 0.012 * E, h); }
    const top = hm.top + e; let y, q = 1;
    if (t <= 1) { y = yE + (top - yE) * Math.cos(t * PI / 2); if (y > yHi) q = Math.sqrt(Math.max(0, 1 - Math.pow((y - yHi) / (top - yHi), 2))); } else y = yE - (t - 1) * (yE - L.head + 0.01);
    const c = hf.c(Math.min(y, yHi)), r = (hf.r(Math.min(y, yHi), a) + e) * q; return V(c[0] + Math.sin(a) * r, y, c[1] + Math.cos(a) * r);
  };
  const out = (v, q) => V(q.x, 0.03 + Math.max(0, q.y - yE) * 0.9, q.z - 0.005);
  const rL = tl.region(150, 250, (p) => p.hair(ramp, { band: 0.36, seed: 7, n: 24 })), W1 = (b) => () => [[b, 1]];
  const hairOf = (col, seed = 5) => tl.region(80, 160, (p) => p.hair([shade(col, 0.45), col, light(col, 0.45)], { band: 0.34, seed, n: 18 }));
  const own = F.hair === 'own';           // false: the base keeps its own hair, and cap, strand, fringe and back do nothing (strand: add: true to add a lock)
  const K = { D, E, V, own,
    /** Say this before any hair when a hat follows: hair above the band lies flat. y0 as in hat(). */
    under(y0 = 0.012) { if (own) flat = yE + (0.05 + y0) * E; },
    tl, L, k, hm, hf, fT, hs, sk, rL, hairOf, spine, F, m,
    /** The hair lying close to the scalp, so no skin shows between locks. front: how far down the forehead it comes (t). */
    cap({ front = 0.56, side = 1.02, back = 1.55, e = 0.011, region = rL } = {}) {
      if (!own) return;
      const line = (a) => { const c = Math.cos(a); return c > 0 ? lerp(side, front, smooth(0.2, 0.7, c)) : lerp(side, back, smooth(0, 0.75, -c)); };
      tl.sheet({ P: (u, v) => D(u * TAU, Math.max(0.001, v) * line(u * TAU), e * E * Math.min(1, 3.2 * (1 - v) + 0.12)), nu: 40, nv: 13, closed: true, region, map: (u, v) => [(u * 3) % 1.0001, v * 0.9], weights: 'head' });
    },
    /** One lock from (a0, t0) to (a1, t1). lift, tip: metres off the head on the way and at the end; drop lowers the end. */
    strand(a0, t0, a1, t1, w, { lift = 0.022, tip = 0.026, bend = 0, drop = 0, reg = rL, flat = 0.42, fat = 0.42, root = 0.55, nv = 11, add = false } = {}) {
      if (!own && !add) return;
      const P = []; for (let i = 0; i <= 4; i++) { const t = i / 4, a = lerp(a0, a1, t) + bend * Math.sin(t * PI), q = D(a, lerp(t0, t1, t), (i === 0 ? 0.014 : lerp(lift, tip, smooth(0.5, 1, t))) * E); if (i === 4) q.y += drop * E; P.push(q); }
      lock(tl, reg, P, w * E, { up: out, flat, nv, nu: 7, root, fat });
    },
    /** Both sides at once. */
    pair(a0, t0, a1, t1, w, o) { K.strand(a0, t0, a1, t1, w, o); K.strand(-a0, t0, -a1, t1, w, o); },
    /** kind: sweep (to one side), part (in the middle), straight, back (combed off the face), wisps */
    fringe(kind = 'sweep', s = 1, o = {}) {
      const S = (a0, a1, t1, w, b = 0.06) => K.strand(s * a0, 0.2, s * a1, t1, w, { lift: 0.026, tip: 0.02, bend: s * b, ...o });
      if (kind === 'sweep') for (const r of [[0.62, 1.04, 1.02, 0.027], [0.55, 0.72, 0.78, 0.025], [0.42, 0.34, 0.72, 0.027], [0.3, 0.02, 0.84, 0.029], [0.16, -0.32, 0.8, 0.029], [0, -0.6, 0.92, 0.029], [-0.2, -0.92, 1.05, 0.027]]) S(...r);
      if (kind === 'part') for (const q of [1, -1]) for (const [a0, a1, t1, w] of [[0.06, 0.36, 0.72, 0.026], [0.1, 0.62, 0.86, 0.029], [0.2, 0.9, 1.04, 0.029]]) K.strand(q * a0, 0.18, q * a1, t1, w, { lift: 0.028, tip: 0.018, bend: q * 0.05, ...o });
      if (kind === 'straight') for (let i = -4; i <= 4; i++) K.strand(i * 0.19, 0.2, i * 0.215, i % 2 ? 0.78 : 0.84, 0.026, { lift: 0.025, tip: 0.016, ...o });
      if (kind === 'back') for (let i = -4; i <= 4; i++) K.strand(i * 0.2, 0.58 + 0.03 * Math.abs(i), i * 0.34, 0.08, 0.03, { lift: 0.022, tip: 0.02, root: 0.7, ...o });
      if (kind === 'wisps') for (const [a0, a1, t1, w] of [[0.3, 0.55, 0.8, 0.014], [-0.2, -0.5, 0.86, 0.014], [0.05, 0.1, 0.72, 0.012]]) S(a0, a1, t1, w);
    },
    /** Short or half-long hair at the sides and back. len: where the ends are (t); flick: how far they turn out. */
    back(len = 1.3, { flick = 0.034, w = 0.04, w0 = 1.25, rows = 2, o = {} } = {}) {
      for (const [a, d, q] of [[1.5, 0, 0.8], [1.9, 0.03, 0.95], [2.35, 0.08, 1], [2.75, 0.1, 1.05], [3.1, 0.06, 1]]) K.pair(a, 0.3, a - 0.08, len + d, w * q, { lift: 0.02, tip: flick * q, drop: 0.004, ...o });
      if (rows > 1) for (const [a, d, q] of [[w0, 0, 0.8], [1.65, 0.08, 0.95], [2.1, 0.04, 1.05], [2.6, 0.1, 1.05], [3.08, 0.06, 1]]) K.pair(a + 0.06, 0.08, a, len * 0.72 + d, w * q, { lift: 0.026, tip: flick * 1.1, drop: 0.008, ...o });
    },
    /** Hair combed from all round towards a point (a, t), for knots and tails. */
    comb(a1, t1, { w = 0.034, from = [0.35, 0.8, 1.25, 1.7, 2.2, 2.7], both = true } = {}) {
      const c = D(a1, t1, 0.012 * E);
      for (const a of from) for (const s of both ? [1, -1] : [Math.sign(a1) || 1]) { const g = Math.abs(a1) > 2 ? s * Math.abs(a1) : a1, p = D(s * a, a < 1 ? 0.62 : 1.0 + 0.16 * smooth(1.2, 2.6, a), -0.004), q = D(lerp(s * a, g, 0.35), lerp(a < 1 ? 0.62 : 1.1, t1, 0.5), 0.014 * E); lock(tl, rL, [p, q, c], w * E, { up: out, flat: 0.42, nv: 9, nu: 7, root: 0.55, fat: 0.5 }); }
      return c;
    },
    /** Wound knot of hair with the centre at p. */
    knot(p, r, reg = rL, bone = 'head') {
      tl.solid(new THREE.SphereGeometry(1, 14, 10), bone, reg, { x: p.x, y: p.y, z: p.z, sx: r, sy: r * 0.88, sz: r * 0.92 });
      for (let i = 0; i < 3; i++) { const Q = []; for (let j = 0; j < 9; j++) { const t = j / 9 * TAU; Q.push(V(p.x + Math.cos(t) * r * 0.95, p.y + Math.sin(t) * r * 0.32 * (i - 1) + (i - 1) * r * 0.42, p.z + Math.sin(t) * r * 0.88)); } tl.sheet({ P: tube(Q, () => [r * 0.25, r * 0.25], { closed: true, up: V(0, 1, 0) }), nu: 6, nv: 22, closed: true, region: reg, weights: bone }); }
    },
    /** A cloud of round curls. keep(a, t): false leaves a place free. size in metres, out: how far the cloud stands off. */
    curls({ size = 0.03, off = 0.02, n = 90, keep = () => true, reg = rL, seed = 3 } = {}) {
      const R = rng(seed), g = new THREE.SphereGeometry(1, 8, 6);
      for (let i = 0; i < n; i++) {
        const y = 1 - (i + 0.5) / n * 1.62, a0 = i * 2.399963, t = Math.acos(clamp(y, -1, 1)) / (PI / 2), a = Math.atan2(Math.sin(a0), Math.cos(a0)); if (!keep(a, t)) continue;
        const p = D(a, t < 1 ? t : 1 + (t - 1) * 1.5, (off + R() * 0.012) * E), s = size * E * (0.8 + 0.45 * R());
        tl.solid(g, 'head', reg, { x: p.x, y: p.y, z: p.z, rx: R() * 3, ry: R() * 6, sx: s, sy: s * 0.86, sz: s });
      }
    },
    /** Tight curls as one soft, bumpy cloud. line(a): where it ends (t) at angle a; off: how far it stands off; low: extra width below. */
    cloud({ off = 0.045, bump = 0.013, size = 0.42, line = (a) => lerp(1.32, 0.5, smooth(0.15, 0.85, Math.cos(a))), seed = 2, edge = 22, col = H.color } = {}) {
      const R = rng(seed), C = []; for (let i = 0; i < 90; i++) { const y = 1 - (i + 0.5) / 90 * 1.75, q = Math.sqrt(1 - y * y), a = i * 2.399963 + R() * 0.3; C.push([Math.sin(a) * q, y, Math.cos(a) * q]); }
      const lump = (a, t) => { const h = t * PI / 2, x = Math.sin(a) * Math.sin(h), y = Math.cos(h), z = Math.cos(a) * Math.sin(h); let b = 9; for (const c of C) b = Math.min(b, Math.hypot(x - c[0], y - c[1], z - c[2])); return Math.sqrt(Math.max(0, 1 - Math.pow(b / size, 2) * 2.4)); };
      const reg = tl.region(220, 160, (p) => { p.grad([[0, light(col, 0.22)], [0.45, col], [1, shade(col, 0.3)]]); const Q = rng(seed + 9); for (let i = 0; i < 70; i++) { const x = Q(), y = Q(), r = 0.03 + Q() * 0.02, L = []; for (let j = 0; j <= 8; j++) { const t = j / 8 * 4.4 + i; L.push([x + Math.cos(t) * r * (1 - j * 0.07), y + Math.sin(t) * r * 1.4 * (1 - j * 0.07)]); } p.line(L, i % 3 ? shade(col, 0.32) : light(col, 0.3), 2.4, false); } });
      tl.sheet({ P: (u, v) => { const a = u * TAU, t = Math.max(0.001, v * line(a)), e = smooth(1.0, 0.86, v); return D(a, t, (0.006 + (off + bump * lump(a, t)) * Math.pow(e, 0.5)) * E); }, nu: 72, nv: 26, closed: true, region: reg, map: (u, v) => [(u * 2) % 1.0001, v], weights: 'head' });
      const g = new THREE.SphereGeometry(1, 8, 6); for (let i = 0; i < edge; i++) { const a = (i / edge - 0.5) * TAU, p = D(a, line(a) * 0.96, (0.016 + R() * 0.008) * E), q = (0.013 + R() * 0.005) * E; tl.solid(g, 'head', reg, { x: p.x, y: p.y, z: p.z, rx: R() * 3, ry: R() * 3, sx: q, sy: q, sz: q }); }
    },
    /** A plait that swings: from p0 along the points; w = half width at the top. tie: ribbon colour. */
    braid(pts, w, { tie = '#d8543e', n = 9, reg = rL, bone = 'head', cols = ['chest', 'armL', 'armR'], tuft = 1 } = {}) {
      const c = new THREE.CatmullRomCurve3(pts), seg = Math.max(2, pts.length - 1), ch = tl.chain(bone, Array.from({ length: seg + 1 }, (_, i) => c.getPoint(i / seg)), { stiff: 1.1, stiffEnd: 0.5, gravity: 0.35, drag: 0.42, hit: 0.018, cols }), at = (v) => () => Tailor.along(ch, v * seg), g = new THREE.SphereGeometry(1, 8, 6), T = V(0, 0, 0);
      for (let i = 0; i < n; i++) for (const s of [1, -1]) {
        const v = clamp((i + (s > 0 ? 0 : 0.5)) / n * 0.92, 0, 1), p = c.getPoint(v), q = w * E * (1 - 0.35 * v); c.getTangent(Math.min(0.99, v), T);
        const side = V(T.y, -T.x, 0); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize();
        tl.solid(g, at(v), reg, { x: p.x + side.x * s * q * 0.42, y: p.y + side.y * s * q * 0.42, z: p.z, rz: Math.atan2(-T.x, -T.y) * -1 + s * 0.6, sx: q * 0.72, sy: q * 1.05, sz: q * 0.78 });
      }
      const e = c.getPoint(0.94), r = w * E * 0.62; tl.solid(new THREE.CylinderGeometry(r, r * 1.05, r * 0.9, 10), at(0.94), tie, { x: e.x, y: e.y, z: e.z });
      if (tuft) lock(tl, reg, [e, e.clone().add(V(0.002, -0.026 * E * tuft, 0.002)), e.clone().add(V(-0.004, -0.058 * E * tuft, 0.006))], w * E * 0.95, { up: V(0, 0, 1), flat: 0.7, root: 0.5, fat: 0.35, weights: at(1) });
      return ch;
    },
    /** Long hair down the back, in `n` swinging bands. len metres below the nape. */
    long(len, { n = 3, w = 0.034, spread = 0.62, reg = rL, wave = 0 } = {}) {
      for (let i = 0; i < n; i++) {
        const a = PI + (i - (n - 1) / 2) * spread, p0 = D(a, 0.75, 0.01), z = Math.min(p0.z, D(PI, 0.9, 0.01).z * 0.75), y1 = L.head - 0.01, pts = [p0, V(p0.x * 1.1, y1, z - 0.012), V(p0.x * 1.16 + wave, y1 - len * 0.45, z - 0.028), V(p0.x * 1.05 - wave, y1 - len, z - 0.03)];
        const ch = tl.chain('head', pts, { stiff: 1.2, stiffEnd: 0.4, gravity: 0.35, drag: 0.45, hit: 0.03, cols: ['chest'] });
        for (const dx of [-0.02, 0.02]) lock(tl, reg, pts.map((p, j) => p.clone().add(V(dx * hs, -Math.abs(dx) * j * (dx > 0 ? 0.6 : 0), 0))), w * hs, { up: V(0, 0, -1), flat: 0.5, nv: 14, fat: 0.5, root: 0.8, weights: (p, u, v) => Tailor.along(ch, v * 3) });
      }
    },
    /** A moustache lying on the lip. curl: the ends turn up (+) or hang (-), metres. */
    tash(reg = hairOf(H.color, 12), { curl = -0.014, len = 1, w = 0.0085 } = {}) {
      const f = hm, my = lerp(f.eye.y, f.chin, 0.62);
      for (const s of [1, -1]) lock(tl, reg, [[0.001, 0.003, 0.002], [0.012, 0.001, 0.004], [0.024 * len, -0.004, 0.003], [0.034 * len, -0.004 + curl, 0.003]].map(([x, y, e]) => f.on(s * x * E, my + y * E, e * E)), w * E, { up: V(s * 0.2, 0.15, 1), flat: 0.5, nv: 10, root: 0.75, fat: 0.4 });
    },
    /** A full beard: rows of locks along the jaw. len metres. plaits: number of tied ends. */
    beard(len, { col = H.color, tash = 1, w = 0.02 } = {}) {
      const rB = hairOf(col, 12), f = hm, my = lerp(f.eye.y, f.chin, 0.66), mz = f.z(0, my);
      if (tash) K.tash(rB);
      for (let i = -4; i <= 4; i++) { const t = i / 4, x = t * f.jaw * 0.97, y = f.chin + 0.03 * E * Math.pow(Math.abs(t), 1.6) + 0.004 + 0.022 * E * Math.pow(Math.abs(t), 5), p = f.on(x * 0.96, y, 0.002), q = 1 - 0.55 * Math.abs(t); if (Math.abs(t) > 0.7) p.z = Math.min(p.z, f.eye.z - 0.012 * E); lock(tl, rB, [p.clone().add(V(0, 0.016 * E, -0.002)), p.clone().add(V(x * 0.05, -0.004, 0.011)), V(x * 0.8, y - len * 0.55 * q, p.z + 0.012), V(x * 0.42, y - len * q, p.z + 0.008)], w * E, { up: V(x * 0.6, 0, 1), flat: 0.62, nv: 10, root: 0.75, fat: 0.45 }); }
    },

    // ---- hats and head gear ------------------------------------------------------------------------------------------------
    /**
     * A hat turned round the head. rows: [[r, y]…] from the tip to the edge; r: 1 = snug round the head, y: metres above the band (head-sized).
     * paint(pen), lean: tip leans back, dip(a, v): extra height by angle. y0: height of the band above the brows.
     */
    hat(rows, { paint, col, lining, y0 = 0.012, lean = 0, dip, wide = 1.02, line = true, nv = 20 } = {}) {
      const y = yE + (0.05 + y0) * E; let R0 = 0; for (let i = 0; i < 16; i++) R0 = Math.max(R0, hf.r(y + 0.02, i / 16 * TAU)); const c = hf.c(y), rc = own ? R0 + 0.013 * E : R0 * 0.955, tall = Math.max(hm.top - y + 0.03 * E, 0.08 * hs), cr = new THREE.CatmullRomCurve3(rows.map(([r, h]) => V(r, h, 0)), false, 'centripetal');
      const reg = tl.region(300, 130, paint || ((p) => p.grad([[0, light(col, 0.2)], [0.6, col], [1, shade(col, 0.15)]])));
      const P = (u, v) => { const a = u * TAU, q = cr.getPoint(v), r = Math.max(0.0005, q.x) * rc; return V(c[0] + Math.sin(a) * r, y + q.y * tall + (dip ? dip(a, v) * hs : 0), c[1] + Math.cos(a) * r * wide - Math.pow(Math.max(0, q.y), 2) * lean * hs); };
      tl.sheet({ P, nu: 36, nv, closed: true, region: reg, lining: lining || shade(col || '#6a5a6a', 0.35), thick: 0.006, weights: 'head', line });
      return { P, y, rc, c, tall };
    },
    /** A band round the head: height t offsets in metres from the brow, half width w. */
    band(col, { dy = 0.02, w = 0.011, e = 0.016, tilt = 0, reg } = {}) {
      if (!own) e *= 0.25; const y = yE + (0.05 + dy) * E, Q = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; Q.push(hf.p(y + tilt * Math.cos(a) * E, a, e * E)); }
      tl.sheet({ P: tube(Q, () => [w * E, 0.004 * E], { closed: true, up: (v, q) => V(q.x, 0, q.z - hf.c(y)[1]) }), nu: 6, nv: 40, closed: true, region: reg || tl.swatch(col), weights: 'head' });
      return (a, x = 0) => hf.p(y + tilt * Math.cos(a) * E, a, (e + x) * E);
    },
    /** Goggles resting on the forehead or hat. */
    goggles(rim, glass, { dy = 0.04, strap = '#5a3a2a', r = 0.024, e = 0.02 } = {}) {
      K.band(strap, { dy, w: 0.009, e: e - 0.006 }); const y = yE + (0.05 + dy) * E;
      for (const s of [1, -1]) { const p = hf.p(y, s * 0.3, (e + 0.006) * E); tl.solid(new THREE.CylinderGeometry(r * E, r * E * 1.1, 0.016 * E, 16), 'head', rim, { x: p.x, y: p.y, z: p.z, rx: PI / 2 - 0.25, rz: 0, ry: 0 }); tl.solid(new THREE.SphereGeometry(r * E * 0.82, 14, 8), 'head', tl.regions.get('gl' + glass) || tl.regions.set('gl' + glass, tl.region(60, 60, (q) => { q.grad([[0, light(glass, 0.6)], [0.5, glass], [1, shade(glass, 0.35)]]); q.poly([[0.2, 0.1], [0.42, 0.1], [0.24, 0.6], [0.06, 0.6]], '#ffffff'); })).get('gl' + glass), { x: p.x, y: p.y + 0.002 * E, z: p.z + 0.007 * E, sz: 0.45 }); }
    },
    /** Round flowers or berries at a point on the head or a hat. */
    flower(p, r, col, mid = '#ffd27a', dir = V(0, 0.3, 1), bone = 'head') {
      const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), dir.clone().normalize()), M = new THREE.Matrix4().compose(p, q, V(1, 1, 1)), g = new THREE.SphereGeometry(1, 7, 5);
      for (let j = 0; j < 5; j++) tl.solid(g, bone, col, M.clone().multiply(new THREE.Matrix4().makeRotationZ(j / 5 * TAU)).multiply(new THREE.Matrix4().compose(V(0, r * 0.6, 0), new THREE.Quaternion(), V(r * 0.42, r * 0.55, r * 0.18)))); tl.solid(g, bone, mid, M.clone().multiply(new THREE.Matrix4().compose(V(0, 0, r * 0.1), new THREE.Quaternion(), V(r * 0.3, r * 0.3, r * 0.22))));
    },
    leaf(p, r, col, ang, bone = 'head') { tl.solid(new THREE.SphereGeometry(1, 7, 5), bone, col, { x: p.x, y: p.y, z: p.z, rz: ang, rx: -0.4, sx: r * 0.34, sy: r, sz: r * 0.12 }); },
    /** A feather stuck in hair or hat. */
    feather(p, len, col, { side = 1, tip, back = 0.7, up = 0.6, w = 0.15 } = {}) {
      const at = (x, y, z) => p.clone().add(V(side * len * x, len * y, -len * z)), pts = [p, at(0.12, up * 0.5, back * 0.25), at(0.24, up * 0.88, back * 0.62), at(0.3, up * 0.9, back)];
      tl.sheet({ P: tube(pts, (v) => { const q = Math.pow(Math.sin(clamp(0.04 + v * 0.95, 0, 1) * PI), 0.7); return [len * w * q, 0.003]; }, { up: V(side, 0.35, 0) }), nu: 8, nv: 14, closed: true, region: tl.region(40, 90, (q) => { q.grad([[0, light(col, 0.3)], [0.6, col], [1, tip || shade(col, 0.2)]]); for (const x of [0, 0.5]) { q.line([[x, 0], [x, 1]], shade(col, 0.4), 2, false); for (let i = 1; i < 7; i++) q.line([[x - 0.18, i / 7 + 0.05], [x, i / 7], [x + 0.18, i / 7 + 0.05]], shade(col, 0.2), 1.5, false); } }), weights: 'head' });
    },

    // ---- carried things ------------------------------------------------------------------------------------------------------
    /** A strap over one shoulder and across the chest. s = 1: over the left shoulder. */
    strap(col, { s = 1, w = 0.013, e = 0.022, low = L.waist - 0.01 } = {}) {
      const Q = [fT.p(low, -s * 2.0, e + 0.006), fT.p(low + 0.01, -s * 1.35, e + 0.004), fT.p(lerp(low, L.top, 0.45), -s * 0.35, e), fT.p(lerp(low, L.top, 0.85), s * 0.55, e), fT.p(L.top - 0.004, s * 1.35, e + 0.004), fT.p(L.top - 0.03, s * 2.3, e + 0.004), fT.p(lerp(low, L.top, 0.5), PI, e + 0.004), fT.p(low + 0.02, -s * 2.5, e + 0.006)];
      tl.sheet({ P: tube(Q, () => [w * k, 0.0045], { up: (v, q) => V(q.x, 0.02, q.z + 0.005) }), nu: 6, nv: 40, closed: true, region: tl.swatch(col), weights: spine });
    },
    /** A flat bag on the hip. s: side. */
    satchel(col, trim, { s = -1, size = 1, y = L.hip + 0.0, flap } = {}) {
      const p = fT.p(L.waist - 0.02, s * 1.5, 0.045), z = p.z + 0.01, w = 0.15 * k * size, h = 0.13 * k * size, x = p.x + s * 0.035 * k; void z;
      tl.solid(block(w * 0.42, h, w, 0.45), 'hips', col, { x, y, z: p.z }); tl.solid(block(w * 0.46, h * 0.56, w * 1.05, 0.5), 'hips', flap || light(col, 0.18), { x: x + s * 0.004, y: y + h * 0.27, z: p.z }); tl.solid(new THREE.SphereGeometry(0.011 * k, 8, 6), 'hips', trim, { x: x + s * w * 0.25, y: y + h * 0.05, z: p.z });
      return { x, y, z: p.z, w, h };
    },
    /** A pole across the back, from the right hip to above the left shoulder. Returns points along it. */
    pole(col, len, { r = 0.0115, s = 1, tilt = 0.5, back = 0.075, y = L.chest } = {}) {
      const c = fT.p(y, PI, back * k), d = V(s * Math.sin(tilt), Math.cos(tilt), 0), at = (t) => c.clone().addScaledVector(d, t * len / 2 * k), a = at(-1), b = at(1);
      tl.sheet({ P: tube([a, c, b], () => [r * k, r * k], { up: V(0, 0, 1) }), nu: 8, nv: 6, closed: true, region: tl.swatch(col), weights: W1('chest'), capTop: true, capEnd: true }); for (const t of [-0.25, 0.25]) { const p = at(t); tl.solid(new THREE.TorusGeometry(r * 1.4 * k, 0.004 * k, 6, 10), 'chest', '#4a3028', { x: p.x, y: p.y, z: p.z, rx: PI / 2, order: 'YXZ' }); }
      return { at, d, c };
    },
    /** Things hanging from the belt: f(point, index, angle). */
    hangers(n, a0, a1, f, { y = L.waist - 0.03, e = 0.03 } = {}) { for (let i = 0; i < n; i++) { const a = lerp(a0, a1, n > 1 ? i / (n - 1) : 0); f(fT.p(Math.max(fT.lo, y), a, e), i, a); } },
    bell(p, r, col = '#e0ad48', bone = 'hips') { tl.solid(new THREE.SphereGeometry(r, 10, 8), bone, col, { x: p.x, y: p.y, z: p.z, sy: 0.95 }); tl.solid(new THREE.TorusGeometry(r * 0.98, r * 0.16, 6, 14), bone, shade(col, 0.25), { x: p.x, y: p.y - r * 0.15, z: p.z, rx: PI / 2 }); tl.solid(new THREE.SphereGeometry(r * 0.28, 6, 5), bone, shade(col, 0.6), { x: p.x, y: p.y - r * 0.9, z: p.z }); },
    /** Roll of fur at a height round the shoulders (r0) or any ring of points. */
    ruff(col, tint, { r = 0.034, rx = 0.105, rz = 0.09, y = L.neck - 0.018 * k } = {}) { const R = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; R.push(V(Math.sin(a) * rx * k, y - 0.02 * k * Math.cos(a), Math.cos(a) * rz * k - 0.012)); } fur(tl, furRegion(tl, col, tint), R, r * k, { closed: true, weights: () => [['chest', 0.8], ['neck', 0.2]], nv: 30 }); },
    solid: (...a) => tl.solid(...a), rest: () => tl.rest(), block, lock: (...a) => lock(tl, ...a), tube, fur: (...a) => fur(tl, ...a), furRegion: (a, b) => furRegion(tl, a, b),
  };
  return K;
}
