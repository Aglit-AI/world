// Wildlife: Angus, the Apple Cow of Dwampville. There is one, at the south end of Lamp Lane, the same for everybody. A round glossy apple on four short legs: the stem and two leaves grow from its
// back, its ears are leaves too, and the tail ends in one. It wobbles when it walks, and when frightened it bounces away like a
// dropped apple. Brush it (Pet) and an apple rolls out. Same fields as kinds.js. Pure: no three.js.
import { tube, mass, feather, eyes, mark, marks, move, mirror, PI } from '../../../../wildlife/forms.js';

const both = (l) => [...l, ...mirror(l)], N = (q, n) => Math.max(5, Math.round(n * q)), { sin, cos, abs, max, min, hypot, exp } = Math;
const RED = '#e2383f', DEEP = '#b3203a', GOLD = '#ffc65a', GLOSS = '#ff8a7c', CREAM = '#fff3dc', PINK = '#f7a9ad', LEAF = '#5fb84a', LIME = '#a9dc62', BARK = '#7a4a30', PIP = '#4a2a2c';
const C = [0, 0.65, -0.03], R = [0.5, 0.46, 0.5];

/** An apple leaf along +z from its stalk, folded a little along a pale rib. */
const leaf = (q, l, w, c = LEAF) => mark(feather(l, w, c, { bend: 0.03, point: 0.75, n: N(q, 10), t: 0.02 }), (x, y, z, u) => (u > 0.02 ? 0.0065 * (1.15 - u) * (l / 0.2) - abs(x) : -1), LIME);

function model(q) {
  const far = q < 0.8;
  // ---- the apple: wide shoulders, a deep hollow for the stem, narrower below
  const flesh = mass(C, R, RED, { n: N(q, 30), m: N(q, 34), bend: (x, y, z) => { const r = hypot(x, z); return 1 + 0.07 * y - (y > 0 ? 0.34 * exp(-((r / 0.33) ** 2)) : 0.1 * exp(-((r / 0.3) ** 2))) + (y < 0 ? 0.022 * cos(5 * Math.atan2(x, z)) * -y : 0); } });
  const glow = (x, y, z) => { const a = Math.atan2(x, z - C[2]), r = hypot(x, z - C[2]); return y > 0.7 ? 0.27 + 0.045 * sin(a * 6 + 1) + 0.03 * sin(a * 11) - r : -1; };
  const body = marks(flesh, [[(x, y, z) => 0.345 + 0.018 * sin(Math.atan2(x, z) * 7) - y, DEEP], [glow, GOLD],
    // the shine of a polished apple: one long gleam and a small one on each shoulder
    [(x, y, z) => (abs(x) > 0.2 ? 0.1 - hypot((z - 0.14) * 0.85, (y - 0.86 + (z - 0.14) * 0.35) * 1.9) : -1), GLOSS], [(x, y, z) => (abs(x) > 0.2 ? 0.032 - hypot(z + 0.03, (y - 0.9) * 1.2) : -1), GLOSS]]);
  // ---- stem and leaves in the hollow
  body.push(...marks(tube([[0, 0.9, -0.03, 0.04, 0.04], [0, 1.03, -0.035, 0.027, 0.027], [0.012, 1.13, -0.06, 0.028, 0.028], [0.02, 1.2, -0.1, 0.04, 0.036]], BARK, { n: N(q, 10), m: N(q, 9), round: [0, 0.07] }), [[(x, y, z, u) => u - 0.93, '#a87348']]));
  body.push(...move(leaf(q, 0.38, 0.135), { x: 0.01, y: 1.06, z: -0.04, ry: 1.2, rx: -0.42, rz: 0.75 }), ...move(leaf(q, 0.26, 0.095), { x: -0.005, y: 1.03, z: -0.04, ry: -1.3, rx: -0.5, rz: -0.75 }));
  // ---- head: a broad kind face, blaze down the middle, soft muzzle
  const hc = [0, 0.06, 0.1], hr = [0.215, 0.2, 0.185];
  const head = marks(mass(hc, hr, RED, { n: N(q, 18), m: N(q, 24), bend: (x, y, z) => 1 + 0.08 * max(0, abs(x) - 0.4) * max(0, 0.3 - y) }), [[(x, y, z) => (z > 0.08 ? 0.05 + max(0, 0.13 - y) * 0.42 - abs(x) : -1), CREAM], [(x, y, z) => 0.036 - hypot(abs(x) - 0.158, (y - 0.0) * 1.3, (z - 0.2) * 0.5), PINK]]);
  head.push(...marks(mass([0, -0.03, 0.245], [0.155, 0.108, 0.1], CREAM, { n: N(q, 14), m: N(q, 20), bend: (x, y) => 1 + 0.07 * abs(x) - 0.04 * max(0, y) }), [[(x, y, z) => 0.05 - hypot((abs(x) - 0.058) * 0.9, (y - 0.008) * 1.25, (z - 0.34) * 0.5), PINK]]));
  if (!far) {
    head.push(...both(mass([0.057, 0.012, 0.338], [0.014, 0.019, 0.01], PIP, { n: 6, m: 9 })));
    head.push(...both(tube([[0, -0.08, 0.338, 0.006], [0.036, -0.08, 0.334, 0.006], [0.072, -0.064, 0.32, 0.005], [0.094, -0.042, 0.305, 0.003]], PIP, { n: 7, m: 5, round: [0, 0.05] })));
  }
  // budding twigs for horns, leaves for ears, a curl on the brow
  head.push(...both(marks(tube([[0.085, 0.215, 0.07, 0.027, 0.027], [0.115, 0.275, 0.075, 0.021, 0.021], [0.122, 0.325, 0.09, 0.024, 0.024]], BARK, { n: N(q, 9), m: N(q, 9), round: [0, 0.16] }), [[(x, y) => y - 0.302, LIME]])));
  head.push(...both(move(leaf(q, 0.26, 0.098), { x: 0.17, y: 0.15, z: 0.05, ry: 1.5, rx: 0.1, rz: 1.0 })));
  for (const [x, w] of [[0.022, 0.05], [-0.022, 0.044]]) head.push(...tube([[x * 0.4, 0.262, 0.05, w * 0.7, w * 0.6], [x * 1.6, 0.275, 0.13, w, w * 0.7], [x * 2.8, 0.225, 0.2, w * 0.75, w * 0.5], [x * 2.2 + 0.012, 0.18, 0.225, 0.004, 0.004]], x > 0 ? CREAM : '#ffe2b8', { n: N(q, 10), m: N(q, 9), round: [0.12, 0] }));
  const e = eyes({ x: 0.125, y: 0.087, z: 0.246, yaw: 0.52, pitch: 0.03, r: 0.047, tall: 1.3, iris: '#6b3a1f', glow: '#e0964a', lid: DEEP, open: 0.92, slant: -0.14 });
  // ---- short legs on hoofs like two apple pips
  const leg = marks(tube([[0, 0.1, 0, 0.11, 0.115], [0, -0.04, 0, 0.088, 0.092], [0, -0.17, 0, 0.074, 0.078], [0, -0.22, 0.004, 0.08, 0.084]], RED, { n: N(q, 10), m: N(q, 14), round: [0.12, 0.05] }), [[(x, y) => -0.1 + 0.012 * sin(x * 60) - y, CREAM]]);
  leg.push(...both(mass([0.04, -0.262, 0.022], [0.043, 0.05, 0.072], PIP, { n: N(q, 9), m: N(q, 10), bend: (x, y, z) => 1 - 0.18 * max(0, z) * abs(x) })));
  const tail = [...tube([[0, 0, 0.05, 0.026, 0.026], [0, 0.01, -0.06, 0.02, 0.02], [0, -0.07, -0.14, 0.016, 0.016], [0, -0.17, -0.15, 0.014, 0.014]], RED, { n: N(q, 12), m: N(q, 8), round: [0.05, 0.02] }), ...move(leaf(q, 0.21, 0.07), { y: -0.16, z: -0.15, rx: 1.25, ry: PI })];
  return { body, head, face: e.open, lids: e.shut, leg, tail };
}

/** A wobble from hoof to hoof; frightened it tucks its legs in and bounces off, softer each time; at rest it chews, and now and then sits. */
function wobble(a, f, dt, v, t, b) {
  const m = a.mv, e = a.fl, s = a.stride * 0.9, sc = a.k.size * (a.baby ? 0.55 : 1), P = a.ph * 6.28;
  f.body.rotation.z += sin(s) * 0.11 * m * (1 - e); f.body.rotation.y += sin(s + 0.8) * 0.06 * m; f.body.position.y += abs(sin(s)) * 0.035 * m;
  if (f.head) { f.head.rotation.z -= sin(s - 0.5) * 0.09 * m * (1 - e); f.head.position.x += sin(t * 5.2 + P) * 0.008 * (1 - m) * (b.sleep ? 0 : 1); f.head.scale.y *= 1 + sin(t * 10.4 + P) * 0.012 * (1 - m); }
  if (f.tail) { const flick = max(0, sin(t * 0.9 + P * 3) - 0.75) * 4; f.tail.rotation.z += sin(t * 9) * 0.55 * flick + sin(t * 1.3 + P) * 0.12; }
  // sits down with a plop, front legs straight
  a.sit = (a.sit || 0) + ((!b.sleep && m < 0.1 && e < 0.1 && !a.mad && a.k.habits[(a.seed + b.i) % 4] === 'sit' && b.rest > 1.2 ? 1 : 0) - (a.sit || 0)) * min(1, dt * 7);
  if (a.sit > 0.01) { const k = a.sit; f.body.rotation.x -= 0.34 * k; f.body.position.y -= 0.1 * k; f.legs.forEach((l, i) => { if (i > 1) { l.rotation.x -= 1.35 * k; l.position.y -= 0.12 * k; l.position.z = a.k.legsAt[i][2] + 0.12 * k; } }); if (f.head) f.head.rotation.x += 0.3 * k; }
  else f.legs.forEach((l, i) => { l.position.z = a.k.legsAt[i][2]; });
  if (e > 0.01) {
    const u = (t * 1.75 + a.ph) % 1, h = 4 * u * (1 - u) * 0.62 * e / sc, flat = max(0, 1 - min(u, 1 - u) * 7) * e;
    f.body.position.y += h - 0.2 * e; f.body.scale.y *= 1 - 0.24 * flat + 0.06 * e * (1 - flat); f.body.scale.x *= 1 + 0.15 * flat; f.body.scale.z *= 1 + 0.15 * flat; f.body.rotation.x += sin(u * 6.28) * 0.24 * e;
    f.legs.forEach((l) => { l.scale.setScalar(max(0.05, 1 - e)); l.position.y += h; });
    if (f.head) { f.head.position.z -= 0.1 * e; f.head.rotation.x -= 0.15 * e; }
    if (f.shadow) f.shadow.scale.setScalar(a.k.shadow * (1 - 0.35 * (1 - flat) * e));
  }
}
/** A warm, round moo that slides up, then settles. */
function moo(g, f, L, { osc }) {
  osc(g, 'triangle', f * 0.82, f * 1.12, 0, L * 0.34, 0.01, 5, 0.75); osc(g, 'triangle', f * 1.12, f * 0.78, L * 0.3, L * 0.7, 0.018, 5, 0.75);
  osc(g, 'sine', f * 1.64, f * 2.2, 0, L * 0.34, 0.01, 5, 0.28); osc(g, 'sine', f * 2.2, f * 1.56, L * 0.3, L * 0.7, 0.018, 5, 0.28); osc(g, 'sine', f * 0.5, f * 0.5, 0, L * 0.9, 0, 5, 0.35);
}

/** His patch of grass: beside the south end of Lamp Lane, a short walk from where every journey begins. */
const PASTURE = { x: -2, z: 349, r: 6.5 };

export const ORCHARD = [{
  id: 'angus', name: 'Angus', biome: 'meadow', small: false, size: 1.1, herd: [1, 1], herds: 1, babies: 0, back: 120000, named: 14,      // back: ms until he is here again; named: from how many metres his name can be read
  // on the grass beside the lane, inside the village, where no other animal lives
  spot: (x, z) => Math.hypot(x - PASTURE.x, z - PASTURE.z) < PASTURE.r, anchors: () => [{ ...PASTURE, r: 1.5 }], range: 5,
  gait: 'plod', speed: 0.75, seg: 12, temper: 'curious', habits: ['graze', 'sit', 'look', 'sit'], flee: { style: 'bounce', way: 'bounces away like a dropped apple', at: 0, loud: 2.2, speed: 4.5, secs: 1.8 },
  voice: { kind: 'hum', f: 165, len: 1.15, vol: 0.55 }, call: moo, food: ['meadow_wheat', 'sunberry', 'dew_pearl'], fight: { level: 1, hp: 210, def: 16, feeds: 2, butt: 28 },
  brush: true,                       // petting always brings an apple, once in a while
  line: 'The apple cow of World. Answers to Angus, and to apples. Brush him and see what falls off.',
  model, move: wobble, headAt: [0, 0.68, 0.42], legsAt: [[0.22, 0.31, 0.2], [-0.22, 0.31, 0.2], [0.22, 0.31, -0.24], [-0.22, 0.31, -0.24]], tailAt: [0, 0.68, -0.5], shadow: 0.6, ink: 0.03,
}];
