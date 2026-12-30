// Fisheph: a floppy little fish that badly imitates whatever is near it. What it copies, and when, is decided in guise.js; here are the
// fish, its ten home-made disguises (simple parts, one crown each) and the way it flops about in them. Fields as in shore.js.
import { both, eyes, feather, keep, lock, marks, mass, move, N, on, oval, tube, PI, TAU } from './parts.js';
import { SHALLOW } from './places.js';
import { HOLD, shown } from './guise.js';

const MINT = '#9ad9c3', TEAL = '#4f9d95', CREAM = '#fff4dc', LILAC = '#8f9ce6', INK = '#3c4a78', FIN = '#f6cf7d';
const C = [0, 0.27, 0.04], R = [0.275, 0.25, 0.25];

function fisheph(q) {
  const far = q < 0.8, sag = (x, y, z) => 1 + 0.17 * Math.max(0, -y) * (1 - Math.max(0, -y - 0.6) * 1.6) - 0.05 * Math.max(0, y) + 0.07 * x * y;      // heavier below, and not quite even
  const patch = (yaw, up, w) => [[oval(...on(C, R, yaw, up).at, w), LILAC]];
  const head = marks(mass(C, R, MINT, { n: N(q, 24), m: N(q, 28), bend: sag }), [[(x, y, z) => 0.185 + Math.sin(x * 13 + 1) * 0.014 + Math.max(0, -z) * 0.25 - y, CREAM], ...patch(-0.95, 0.72, 0.095), ...patch(1.75, 0.1, 0.075),
    [(x, y, z) => 0.034 - Math.hypot(Math.abs(x) - 0.205, (y - 0.235) * 1.4, (z - 0.2) * 0.7), '#ffab9c']]);
  // a mouth that never quite decides, and the tip of a tongue
  const path = []; for (let i = 0; i <= 8; i++) { const u = i / 4 - 1, p = on(C, R, 0.04 + u * 0.36, -0.2 + Math.sin(u * 5.2) * 0.05 + u * 0.05, 1.045); path.push([...p.at, 0.0095 * (1.15 - Math.abs(u) * 0.6)]); }
  head.push(...tube(path, INK, { n: N(q, 16), m: 6 }), ...mass(on(C, R, 0.2, -0.34, 1.05).at, [0.032, 0.028, 0.016], '#ff8f9c', { n: 6, m: N(q, 10) }));
  // one top fin, bent over to the side as if somebody had slept on it
  head.push(...marks(tube([[0.02, 0.48, -0.06, 0.075, 0.03], [0.045, 0.565, -0.09, 0.066, 0.024], [0.115, 0.61, -0.12, 0.045, 0.02], [0.18, 0.585, -0.14, 0.018, 0.012]], TEAL, { n: N(q, 10), m: N(q, 10), side: [0, 0, 1], round: [0.1, 0.2] }), [[(x) => x - 0.125, FIN]]));
  // eyes that belong to two different moods
  const at = (yaw, up, o) => { const p = on(C, R, yaw, up, 0.975); return eyes({ x: p.at[0], y: p.at[1], z: p.at[2], yaw: Math.atan2(p.n[0], p.n[2]) * 0.85, pitch: Math.asin(p.n[1]) * 0.7, iris: '#3a55a8', glow: '#8ee0f0', lid: TEAL, ...o }); };
  const big = at(0.47, 0.2, { r: 0.064, tall: 1.2, open: 1, cross: 0.24 }), sleepy = at(0.5, 0.14, { r: 0.05, tall: 1.15, open: 0.42, cross: -0.05 });
  const half = (l, s) => l.filter(([a, b, c]) => (a[0] + b[0] + c[0]) * s > 0), pair = (k) => [...half(big[k], 1), ...half(sleepy[k], -1)];
  const wing = marks(tube([[0, 0, 0, 0.055, 0.025], [0.09, -0.015, -0.02, 0.078, 0.022], [0.19, -0.05, -0.05, 0.07, 0.018], [0.265, -0.1, -0.075, 0.025, 0.012]], TEAL, { n: N(q, 11), m: N(q, 11), side: [0, 0, 1], round: [0.08, 0.18] }), [[(x) => x - 0.165, FIN]]);
  // a tail like a wet noodle with a rag on the end
  const tail = [...marks(tube([[0, 0, 0.06, 0.13, 0.12], [0, -0.02, -0.08, 0.085, 0.08], [0.015, -0.055, -0.2, 0.05, 0.05], [0.0, -0.075, -0.31, 0.04, 0.04]], MINT, { n: N(q, 12), m: N(q, 14), round: [0, 0.1] }), [[(x, y, z) => -0.05 + z * 0.3 - y, CREAM], [(x, y, z) => 0.012 - Math.abs(z + 0.24), LILAC]]),
    ...move(marks(feather(0.2, 0.085, TEAL, { bend: 0.07, point: 0.1, t: 0.014, n: N(q, 7) }), [[(x, y, z, u) => u - 0.7, FIN]]), { ry: PI - 0.5, y: -0.07, z: -0.29 }), ...move(marks(feather(0.13, 0.06, TEAL, { bend: 0.02, point: 0.1, t: 0.014, n: N(q, 7) }), [[(x, y, z, u) => u - 0.7, FIN]]), { ry: PI + 0.6, y: -0.07, z: -0.29 })];
  const out = { head, face: pair('open'), lids: pair('shut'), wing, tail };
  for (const k of Object.keys(DRESS)) out['as_' + k] = DRESS[k](q);
  return out;
}

// ---- the disguises. Each stands on the crown: 0, 0, 0 is the top of the fish, whose middle is 0.25 below ----
const wig = (q, color, fringe, long = -0.2) => keep(mass([0, -0.225, -0.015], [0.3, 0.285, 0.275], color, { n: N(q, 18), m: N(q, 24) }), (x, y, z) => y - (z > 0.02 ? fringe(x) : long + Math.sin(x * 25 + z * 25) * 0.02));
const DRESS = {
  sorrel: (q) => {                                          // a blaze of hair, mostly on one side
    const h = wig(q, '#d9562e', (x) => -0.075 + Math.abs(Math.sin(x * 15 + 0.6)) * 0.05);
    for (const [x, z, h1, l] of [[-0.12, 0.04, 0.15, -0.1], [-0.02, 0.07, 0.2, -0.05], [0.09, 0.03, 0.17, 0.08], [0.02, -0.1, 0.19, 0.03], [0.17, -0.06, 0.1, 0.12]]) h.push(...lock([[x, -0.02 - Math.abs(x) * 0.35, z], [x + l * 0.3, h1 * 0.55, z - 0.01], [x + l, h1, z - 0.05]], 0.07, l > 0.1 ? '#a8361e' : '#d9562e', { n: N(q, 8), m: N(q, 8), flat: 0.8 }));
    return h;
  },
  niv: (q) => {                                             // smooth and pale, one side longer, a bow that slips
    const h = wig(q, '#dfeaff', (x) => -0.09 + x * 0.16); for (const [s, l] of [[1, 0.3], [-1, 0.2]]) h.push(...tube([[s * 0.24, -0.1, 0.07, 0.05, 0.06], [s * 0.3, -0.1 - l * 0.5, 0.075, 0.055, 0.06], [s * 0.275, -0.1 - l, 0.09, 0.02, 0.025]], '#c4d6fb', { n: N(q, 9), m: N(q, 10) }));
    const bow = both(tube([[0.0, 0, 0, 0.02, 0.02], [0.05, 0.03, 0, 0.042, 0.05], [0.105, 0.025, 0, 0.03, 0.045]], '#5aa4f0', { n: N(q, 8), m: N(q, 9), side: [0, 0, 1] })); h.push(...move([...bow, ...mass([0, 0, 0], [0.028, 0.028, 0.03], '#3b7fd0', { n: 7, m: N(q, 9) })], { x: 0.16, y: 0.035, z: 0.08, rz: -0.55 }));
    return h;
  },
  tock: (q) => {                                            // a lavender mop and goggles for a bigger face
    const h = wig(q, '#b9a0e6', (x) => -0.055 + Math.sin(x * 20) * 0.03); for (const [x, z, l] of [[-0.19, 0.02, -0.13], [0.2, 0.0, 0.12], [0.05, -0.06, 0.07]]) h.push(...lock([[x, -0.06, z], [x + l * 0.5, 0.07, z], [x + l * 1.3, 0.06, z - 0.02]], 0.075, '#9c80d2', { n: N(q, 8), m: N(q, 8), flat: 0.8 }));
    const lens = (r) => [...tube(Array.from({ length: 13 }, (_, i) => [Math.sin(i / 12 * TAU) * r, Math.cos(i / 12 * TAU) * r, 0, 0.017]), '#d79a3c', { n: N(q, 24), m: 7, round: [0, 0], side: [0, 0, 1] }), ...mass([0, 0, -0.004], [r, r, 0.02], '#7fe0a0', { n: N(q, 7), m: N(q, 14) })];
    return [...h, ...move([...move(lens(0.075), { x: -0.095 }), ...move(lens(0.06), { x: 0.085 }), ...mass([0, 0, 0], [0.04, 0.014, 0.014], '#d79a3c', { n: 6, m: 8 })], { y: 0.0, z: 0.215, rx: -0.55, rz: 0.2 })];
  },
  maren: (q) => {                                           // two plaits, not the same length, and flowers
    const h = wig(q, '#8a5636', (x) => -0.085 + Math.abs(x) * 0.12); for (const [s, n] of [[1, 4], [-1, 3]]) { for (let i = 0; i < n; i++) h.push(...mass([s * (0.27 + i * 0.012), -0.17 - i * 0.075, 0.06 + i * 0.01], [0.05 - i * 0.004, 0.047, 0.05 - i * 0.004], i % 2 ? '#6f4229' : '#8a5636', { n: N(q, 8), m: N(q, 10) })); h.push(...mass([s * (0.27 + n * 0.012), -0.15 - n * 0.075, 0.06 + n * 0.01], [0.03, 0.022, 0.03], '#57b86a', { n: 7, m: N(q, 9) })); }
    for (const [x, y, z, r, c] of [[-0.12, 0.02, 0.14, 0.05, '#ffd9e6'], [0.0, 0.055, 0.1, 0.06, '#fff4dc'], [0.13, 0.015, 0.13, 0.045, '#ffb6cd']]) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; h.push(...mass([x + Math.sin(a) * r * 0.62, y + Math.cos(a) * r * 0.5, z + 0.02 - Math.cos(a) * r * 0.3], [r * 0.45, r * 0.4, r * 0.3], c, { n: 5, m: 6 })); } h.push(...mass([x, y + 0.006, z + 0.035], [r * 0.32, r * 0.32, r * 0.26], '#ffc23c', { n: 6, m: 8 })); }
    return h;
  },
  ears: (q) => {                                            // one up, one not
    const ear = (p) => { const l = tube(p, '#d8a878', { n: N(q, 12), m: N(q, 12), round: [0.06, 0.16] }); return l; };
    const inner = (p) => tube(p, '#ffc9bd', { n: N(q, 10), m: N(q, 9), round: [0.1, 0.2] });
    return [...ear([[-0.12, -0.06, 0, 0.055, 0.035], [-0.15, 0.1, 0, 0.07, 0.035], [-0.16, 0.26, -0.02, 0.055, 0.03], [-0.15, 0.36, -0.03, 0.02, 0.02]]), ...inner([[-0.145, 0.04, 0.03, 0.03, 0.014], [-0.158, 0.16, 0.026, 0.042, 0.014], [-0.158, 0.28, 0.01, 0.02, 0.01]]),
      ...ear([[0.12, -0.06, 0, 0.055, 0.035], [0.17, 0.08, 0, 0.066, 0.035], [0.29, 0.11, 0.03, 0.062, 0.034], [0.37, -0.02, 0.06, 0.045, 0.028], [0.37, -0.1, 0.07, 0.015, 0.015]]), ...mass([0, 0.01, 0.02], [0.17, 0.045, 0.1], '#d8a878', { n: N(q, 8), m: N(q, 14) })];
  },
  twigs: (q) => {                                           // two sticks it found, and a leaf that came along
    const l = [...mass([0, 0.0, 0], [0.19, 0.035, 0.1], '#6f9c4e', { n: N(q, 8), m: N(q, 14) })], stick = (...p) => l.push(...tube(p, '#9a6b45', { n: N(q, 9), m: N(q, 8), round: [0, 0.12] }));
    stick([-0.11, -0.02, 0, 0.026], [-0.17, 0.13, 0, 0.022], [-0.15, 0.3, 0.01, 0.014]); stick([-0.168, 0.12, 0, 0.018], [-0.25, 0.19, 0.01, 0.015], [-0.28, 0.27, 0.02, 0.01]); stick([-0.163, 0.2, 0, 0.015], [-0.09, 0.26, 0.02, 0.01]);
    stick([0.11, -0.02, 0, 0.026], [0.2, 0.06, 0.02, 0.022], [0.3, 0.07, 0.04, 0.014]); stick([0.2, 0.06, 0.02, 0.018], [0.22, 0.16, 0.02, 0.011]);
    l.push(...move(marks(feather(0.15, 0.055, '#7cc05a', { bend: 0.03, point: 0.7, n: N(q, 7) }), [[(x) => 0.006 - Math.abs(x), '#4f8a3a']]), { x: 0.215, y: 0.16, z: 0.02, ry: 1.2, rx: -0.5 })); return l;
  },
  shell: (q) => {                                           // far too small to hide in
    const l = [], P = ['#f08a6e', '#ffe2b8']; for (let i = 0; i < 5; i++) { const r = 0.17 * Math.pow(0.72, i); l.push(...mass([i * 0.022, 0.035 + i * 0.075 - i * i * 0.005, -i * 0.008], [r, r * 0.52 + 0.012, r], P[i % 2], { n: N(q, 9), m: N(q, 18) })); }
    return [...l, ...tube([[-0.17, 0.02, 0.1, 0.02], [0, 0.0, 0.185, 0.032], [0.17, 0.02, 0.1, 0.02]], '#ffe2b8', { n: N(q, 10), m: N(q, 8) })];
  },
  jelly: (q) => {                                           // a wobbling cap with streamers in its eyes
    const l = marks(keep(mass([0, -0.03, 0], [0.27, 0.23, 0.26], '#7fb6f2', { n: N(q, 16), m: N(q, 24) }), (x, y, z) => y + 0.035 + Math.cos(Math.atan2(x, z) * 9) * 0.018), [[(x, y, z) => y - 0.125 - 0.015 * Math.cos(Math.atan2(x, z) * 6), '#c3e2ff']]);
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.45, x = Math.sin(a), z = Math.cos(a), n = 0.2 + (i % 3) * 0.06; l.push(...tube([[x * 0.235, -0.03, z * 0.225, 0.018, 0.012], [x * 0.3, -0.03 - n * 0.5, z * 0.285, 0.022, 0.012], [x * 0.29, -0.03 - n, z * 0.28, 0.01, 0.008]], i % 2 ? '#ffb8d8' : '#7fb6f2', { n: N(q, 9), m: 7 })); }
    return l;
  },
  beak: (q) => {                                            // tied on, a little too high
    const l = [...marks(tube([[0, -0.2, 0.2, 0.1, 0.06, 0.05], [0, -0.215, 0.31, 0.066, 0.05, 0.035], [0, -0.25, 0.41, 0.014, 0.02, 0.012]], '#ff9f45', { n: N(q, 10), m: N(q, 14), round: [0.05, 0.1] }), [[(x, y, z) => -0.222 - (z - 0.2) * 0.12 - y, '#e87a2c']])];
    for (const [x, h, c] of [[-0.05, 0.16, '#ff6f61'], [0.015, 0.22, '#ffc857'], [0.075, 0.13, '#4fb7c9']]) l.push(...lock([[x, -0.02, 0], [x * 1.4, h * 0.6, -0.03], [x * 2.2, h, -0.11]], 0.05, c, { n: N(q, 8), m: N(q, 8), flat: 0.6 }));
    return l;
  },
  drip: (q) => [                                            // round, pink and running down on one side
    ...keep(mass([0, -0.215, -0.005], [0.302, 0.285, 0.28], '#f08bbb', { n: N(q, 18), m: N(q, 26) }), (x, y, z) => y + 0.09 + 0.05 * Math.sin(Math.atan2(x, z) * 4 + 0.8) - 0.03 * x),
    ...tube([[0, -0.03, -0.01, 0.13, 0.13], [0, 0.07, -0.02, 0.075, 0.075], [0.03, 0.16, -0.05, 0.03, 0.03], [0.075, 0.2, -0.07, 0.01, 0.01]], '#f08bbb', { n: N(q, 11), m: N(q, 14), round: [0, 0.1] }), ...mass([0.15, 0.24, -0.05], [0.045, 0.045, 0.045], '#f7a9cd', { n: N(q, 9), m: N(q, 12) }), ...mass([-0.12, -0.005, 0.15], [0.035, 0.022, 0.02], '#ffe3f0', { n: 6, m: 9 })],
};

// ---- how it goes ----
const { sin, cos, abs, max, min } = Math, clamp = (x) => max(0, min(1, x)), ease = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const FALL = 0.7;
function flop(a, f, dt, v, t) {
  const b = f.body, H = f.head, m = a.mv, e = a.fl, sl = a.sl, ph = a.ph * 6.28, s = shown(a, t), on = sl > 0.5 || e > 0.5 || a.bye > 0 ? -1 : s.g;
  // a new idea, or the old one falls off
  if (on !== a.guise) { if (a.guise >= 0) { a.lost = a.guise; a.lostT = 0; a.sqV -= 2.6; } a.guise = on; if (on >= 0) a.sqV += 3.4; }
  if (a.lost >= 0) { a.lostT += dt; if (a.lostT > FALL) a.lost = -1; }
  const age = s.age, left = HOLD - age, up = on >= 0 ? ease(age / 0.35) : 0; a.proud = (a.proud || 0) + (up - (a.proud || 0)) * min(1, dt * 7);
  const p = a.proud, late = on >= 0 ? ease((1.4 - left) / 1.4) : 0;
  f.guises.forEach((g, i) => {
    const mine = i === on, gone = !mine && i === a.lost; g.visible = mine || gone; if (!g.visible) return;
    const at = a.k.guiseAt; g.position.set(at[0], at[1], at[2]); g.rotation.set(0, 0, 0);
    if (mine) {                                             // pops on too big, sits crooked, slips, trembles
      const q = clamp(age / 0.4), pop = q < 1 ? sin(q * PI * 0.5) * (1 + 0.35 * sin(q * PI)) : 1; g.scale.setScalar(max(0.01, pop));
      g.rotation.z = 0.1 + sin(t * 3.1 + ph) * 0.05 + late * 0.3 + sin(t * 31) * 0.05 * late; g.rotation.x = sin(t * 2.3 + ph) * 0.04; g.position.x += late * 0.05; g.position.y -= late * 0.02;
    } else { const u = a.lostT / FALL; g.position.x += 0.1 + u * 0.55; g.position.y += sin(u * PI) * 0.3 - u * u * 0.6; g.rotation.set(u * 2, 0, -0.4 - u * 4); g.scale.setScalar(max(0.01, 1 - u * u)); }
  });
  // lie: how far over on its side. Out of the water it can only flop; pretending, it sits up; frightened, it plays dead, belly up
  const c = 0.27, dry = a.swim ? 0 : 1, side = a.ph > 0.5 ? 1 : -1, q = t * (0.9 + 0.5 * m) + a.ph * 5, u = q - Math.floor(q), hop = u < 0.38 ? sin(u / 0.38 * PI) : 0;
  let lie = side * dry * (1.15 + 0.25 * sin(q * 1.7)) * (1 - p) * (1 - 0.4 * hop); lie += (side * PI - lie) * ease(e * 1.3);
  const roll = a.swim && !m ? ease(((t + a.ph * 19) % 19 - 16) / 2.4) * TAU * (1 - p) * (1 - e) * (1 - sl) : 0, r = lie + roll + (a.swim ? sin(t * 1.3 + ph) * 0.2 * (1 - e) : 0);
  b.rotation.z += r; b.position.x += sin(r) * c; b.position.y += c - cos(r) * c + (a.swim ? sin(t * 1.9 + ph) * 0.03 - 0.02 : 0);
  if (!a.swim || p > 0.1) b.position.y += hop * (a.swim ? 0.1 : 0.2) * (1 - e) * (1 - sl) * (0.35 + 0.65 * max(m, dry * (1 - p)));
  b.rotation.x += -0.34 * p + (hop - 0.3) * 0.25 * (1 - p) * dry; b.rotation.y += sin(q * 2.1) * 0.35 * dry * (1 - p) * (1 - e);
  // how it thinks the others move
  if (p > 0.05 && on >= 0) {
    if (on < 4) { b.rotation.z += sin(t * 6) * 0.13 * p; b.position.y += abs(sin(t * 6)) * 0.05 * p; }                    // walks like a hero
    else if (on === 4) b.position.y += abs(sin(t * 5.2)) * 0.16 * p;                                                       // hops
    else if (on === 5) { if (H) H.rotation.x += max(0, sin(t * 2.4)) * 0.4 * p; }                                          // bows
    else if (on === 6) b.scale.y *= 1 - 0.16 * p * abs(sin(t * 1.6));                                                      // hides
    else if (on === 7) { b.position.y += (0.12 + sin(t * 2.6) * 0.08) * p; b.scale.x *= 1 + sin(t * 2.6) * 0.07 * p; }       // drifts
    else if (on === 9) { const k = abs(sin(t * 4)); b.position.y += k * 0.14 * p; b.scale.y *= 1 + (k - 0.5) * 0.22 * p; b.scale.x *= 1 - (k - 0.5) * 0.14 * p; }   // bounces
  }
  f.wings.forEach((w, i) => { const g = i ? -1 : 1, k = i ? 0.58 : 1.12; w.scale.set(g * k, k, k); w.rotation.z = g * ((on === 8 ? sin(t * 24) * 0.8 : sin(t * (3 + 9 * m) + i * 1.3) * (0.25 + 0.3 * m) + 0.75 * hop * dry) * (1 - e) - 0.2 + 0.35 * p); w.rotation.y = g * 0.25 * p; });
  if (f.tail) f.tail.rotation.set(-0.12 + 0.6 * hop * dry * (1 - e) + 0.35 * p, (sin(t * (3.5 + 6 * m) + ph) * (0.35 + 0.35 * m) + 0.3 * late) * (1 - e), sin(t * 2.2) * 0.2);
  if (f.shadow) f.shadow.visible = !a.swim;
}

export const ODD = [
  {
    id: 'fisheph', name: 'Fisheph', biome: 'sea', where: 'shallow water, ponds and coasts', small: true, size: 1.3, herd: [2, 3], herds: 9, babies: 1, ...SHALLOW,
    gait: 'own', speed: 0.7, seg: 10, temper: 'curious', swims: true, mimic: true, habits: ['tilt', 'look', 'wiggle'], flee: { style: 'flop', way: 'rolls belly up and pretends it was never alive', at: 0, loud: 3, speed: 0.4, secs: 2.6 },
    voice: { kind: 'own', f: 330, len: 0.7, vol: 0.42 }, call(g, f, L, { osc, hiss }) { osc(g, 'triangle', f, f * 1.7, 0, L * 0.3, 0.05, 9, 0.6); osc(g, 'triangle', f * 1.62, f * 0.8, L * 0.32, L * 0.45, 0.09, 6, 0.6); osc(g, 'sine', f * 0.5, f * 0.36, L * 0.84, L * 0.14, 0, 7, 0.7); },
    food: ['meadow_wheat', 'fen_lotus', 'glowcap'], fight: { level: 1, hp: 70, def: 4, feeds: 2 },
    line: 'Has never once fooled anybody. Has never once noticed.', model: fisheph, move: flop,
    headAt: [0, 0, 0], tailAt: [0, 0.25, -0.2], wingsAt: [0.245, 0.2, 0.05], guiseAt: [0, 0.525, 0.04], guises: Object.keys(DRESS).map((k) => 'as_' + k), shadow: 0.34, ink: 0.026,
  },
];
