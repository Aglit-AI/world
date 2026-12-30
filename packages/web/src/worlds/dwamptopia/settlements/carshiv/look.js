// =============================================================================
// World: carshiv/look.js
// Carshiv, who runs. Their clothes are cut by villagers.js like everybody's; the sash, the knots and the hair are their own.
//   who       36, long legs, always on the way; certain of being late, and cannot remember for what
//   outline   two long tails of a sash that fly behind them like the tail of a kite, each with fat knots, and a tuft of hair blown back
//   head      dark curls with a tied tuft high at the back, wide hopeful eyes
//   colours   cornflower blue, cream, and one loud pink for everything that is tied
//   motif     a knot
//   moves     pats every pocket in turn while running, looks back, and runs on; out of breath, hands on knees, then one finger up: "Ah!", and it is gone again
// =============================================================================
import * as THREE from 'three';
import { registerFolk, registerVillager, figure } from '../villagers.js';
import { kit, V, shade, light, lerp, smooth, tube, PI, TAU } from '../../../../characters/folk/parts.js';
import { LANKY, pos } from '../../../../characters/folk/builds.js';

const BLUE = '#5b7fd6', CREAM = '#fbf1dc', NAVY = '#333f6e', PINK = '#f0628c', HAIR = ['#3b2c3a', '#231a2a'];
export const MODEL = {
  height: 1.77, headScale: 1.06, build: 'small', skin: '#a86f4e', hair: { color: HAIR[0], shade: HAIR[1], style: 'short', length: 0.3 }, eyes: { color: '#8a5a2a', style: 'round', brow: 'soft' }, mouth: 'smile',
  outfit: { style: 'tunic', top: BLUE, trim: CREAM, bottom: NAVY, boots: '#c9506f', gloves: '#a86f4e', accent: PINK }, extras: [], weapon: null,
};
const knotSign = (c, r, a) => { c.lineWidth = r * 0.3; c.strokeStyle = a; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * 0.42, 0, r * 0.42, r * 0.3, s * 0.35, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(-r * 0.15, r * 0.1); c.lineTo(-r * 0.55, r * 0.95); c.moveTo(r * 0.15, r * 0.1); c.lineTo(r * 0.55, r * 0.95); c.stroke(); };

/** One long tail of the sash, with fat knots on the way. */
function tail(K, root, dx, len, w, knots) {
  const { tl, k } = K, N = 6, pts = [root]; for (let i = 1; i <= N; i++) { const t = i / N; pts.push(root.clone().add(V(dx * t, -len * t, -0.075 * Math.sin(t * PI * 0.55) - 0.03 * t))); }
  const ch = tl.chain('hips', pts, { stiff: 0.12, stiffEnd: 0.03, gravity: 0.2, drag: 0.3, calm: 0.1, hit: 0.022,   // hardly calmed: these are meant to fly
    cols: ['hip', 'legL', 'legR'] }), c = new THREE.CatmullRomCurve3(pts), at = (v) => tl.constructor.along(ch, v * N);
  const near = (v) => { let q = 1; for (const s of knots) q = Math.min(q, smooth(0.0, 0.075, Math.abs(v - s))); return q; };
  const reg = tl.region(70, 420, (p) => { p.grad([[0, PINK], [0.6, light(PINK, 0.1)], [1, light(PINK, 0.3)]]); for (const x of [0.3, 0.62]) p.line([[x, 0], [x + 0.05, 1]], shade(PINK, 0.25), 2); p.band(0.955, 1.01, CREAM, shade(PINK, 0.5), 3); });
  tl.sheet({ P: tube(pts, (v) => [lerp(w * 0.62, w, smooth(0, 0.75, v)) * lerp(0.3, 1, near(v)) * k, 0.006 * k], { up: V(0, 0, 1) }), nu: 8, nv: 44, closed: true, region: reg, weights: (a, u, v) => at(v), capEnd: true });
  const g = new THREE.SphereGeometry(1, 12, 9); for (const v of knots) { const p = c.getPoint(v), r = 0.036 * k; for (const [y, s, q] of [[0.3, 1, 0.5], [-0.3, 0.9, -0.5]]) tl.solid(g, () => at(v), y > 0 ? PINK : light(PINK, 0.12), { x: p.x, y: p.y + y * r, z: p.z, rz: q, sx: r * s, sy: r * 0.72, sz: r * 0.86 }); }
}
registerFolk('carshiv', {
  hair: 'base', base: 'M', head: 1.06, lower: 'none', sleeve: 'rolled', shirt: CREAM, front: 'open', motif: knotSign, legs: NAVY, cheeks: 0.9, eye: 1.03, shape: LANKY,
  more: (c) => {
    const K = kit(c), { tl, L, k, fT, E } = K;
    // the sash: wound twice round the waist, a big knot at the back, two tails
    const wound = tl.region(200, 90, (p) => { p.grad([[0, light(PINK, 0.12)], [1, shade(PINK, 0.12)]]); for (const y of [0.24, 0.5, 0.76]) p.line([[0, y], [1, y + 0.06]], shade(PINK, 0.38), 3); });
    tl.sheet({ P: (u, v) => fT.p(lerp(L.waist + 0.036 * k, L.waist - 0.045 * k, v), u * TAU, 0.03 + 0.012 * Math.sin(v * PI)), nu: 36, nv: 5, closed: true, region: wound, parts: 1, lining: shade(PINK, 0.4), thick: 0.009 });
    const b = fT.p(L.waist - 0.004, PI, 0.052), g = new THREE.SphereGeometry(1, 14, 10); K.solid(g, 'hips', PINK, { ...pos(b), sx: 0.044 * k, sy: 0.036 * k, sz: 0.032 * k });
    for (const s of [1, -1]) K.solid(g, 'hips', light(PINK, 0.1), { x: b.x + s * 0.062 * k, y: b.y + 0.012 * k, z: b.z - 0.004, rz: s * 0.45, sx: 0.05 * k, sy: 0.03 * k, sz: 0.02 * k });
    tail(K, b.clone().add(V(0.02, -0.012, -0.012)), 0.07, 0.84, 0.046, [0.3, 0.56, 0.8]); tail(K, b.clone().add(V(-0.02, -0.012, -0.014)), -0.08, 0.68, 0.042, [0.4, 0.72]);
    // a tuft tied high at the back of the head, blown backwards
    const p = K.D(PI, 0.52, 0.012 * E), q = K.D(PI, 0.52, 0.03 * E); K.solid(new THREE.TorusGeometry(0.02 * E, 0.0095 * E, 8, 16), 'head', PINK, { ...pos(q), rx: PI / 2 - 0.85 });
    for (const [x, y, z, w] of [[0, 0.055, -0.13, 0.03], [0.045, 0.03, -0.115, 0.025], [-0.045, 0.03, -0.115, 0.025], [0.022, 0.085, -0.085, 0.024], [-0.024, 0.08, -0.09, 0.024], [0, -0.012, -0.11, 0.026]]) K.lock(K.rL, [p, p.clone().add(V(x * 0.45, y * 0.75 + 0.012, z * 0.45)), p.clone().add(V(x, y, z).multiplyScalar(E))], w * E, { up: (v, a) => V(a.x, 0.06, a.z), flat: 0.5, fat: 0.4 });
    // two loose curls at the front that never stay where they are put
    K.strand(0.25, 0.3, 0.62, 0.8, 0.017, { add: true, lift: 0.026, tip: 0.024 }); K.strand(-0.1, 0.28, -0.42, 0.74, 0.015, { add: true, lift: 0.028, tip: 0.026 });
  },
});
const made = new WeakMap();
/** onFrame(h, dt): called before the pose, returns how fast they move (0..1 of a sprint). It is not called while townfight.js has the body. */
export function onBody(onFrame) {
  registerVillager('carshiv', (model, builder) => {
    const h = figure('carshiv', model, { file: 'tock.vrm', tall: 1.66, shape: LANKY }, { builder }), step = h.update;
    const own = h.update = (dt, m) => { const v = h.update === own ? onFrame(h, dt) : null; step(dt, v === null || v === undefined ? m : v); };
    made.set(h, own); return h;
  });
}
export const isOurs = (h) => made.get(h) === h.update;
