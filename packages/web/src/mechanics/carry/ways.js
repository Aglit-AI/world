// =============================================================================
// carry/ways.js — how something is carried, chosen from its size, shape and weight. Pure: no three.js, no DOM; the server reads it too.
//   shapeOf({ w, h, d, kg, ... })     measures in metres and kilograms -> a clean shape
//   waysFor(shape, body)              every way that suits it, the best first
//   place(way, shape, body, out)      where its middle is and how it is turned, in the hero's own space
// Hero space: metres, +Z ahead, +X to the hero's left, y up from the soles. Turns are Euler angles in the order YXZ.
// Nothing here knows any object or animal by name: a new one only needs its measures.
// =============================================================================
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

/** Measures of a body, from its height. `arm`: shoulder to palm. `front` and `back`: how far the clothes stand out at the chest. */
export function bodyOf(height = 1.6) {
  const H = clamp(+height || 1.6, 0.9, 2.4);
  // measured on the four heroes in their clothes: 1.50, 1.60, 1.66 and 1.74 m tall
  return { H, shoulderY: H * 0.765, shoulderX: H * 0.068, chestY: H * 0.7, bellyY: H * 0.6, hipY: H * 0.52, headY: H * 0.985, front: H * 0.06, back: H * 0.135, side: H * 0.14, arm: H * 0.285, can: 26 * (H / 1.6) };
}

/**
 * w, h, d: width, height and depth as it stands. kg: its weight; without one it is worked out from the size.
 * live: an animal or a slime. soft: gives way in the arms (0..1). grip: it has a handle on top. flat top and a wide foot: it stands on a head.
 */
export function shapeOf(o) {
  const w = clamp(+o.w || 0.3, 0.05, 4), h = clamp(+o.h || 0.3, 0.05, 4), d = clamp(+o.d || 0.3, 0.05, 4), vol = w * h * d;
  const kg = Number.isFinite(o.kg) ? clamp(o.kg, 0.05, 400) : clamp(vol * (o.live ? 160 : 210), 0.1, 400);
  const s = [w, h, d].sort((a, b) => a - b);
  return { w, h, d, kg, live: !!o.live, soft: clamp(+o.soft || 0, 0, 1), grip: !!o.grip, round: !!o.round, thin: s[0], mid: s[1], long: s[2] };
}

/**
 * Every way: two (hands on it), who it is for, how much slower it makes the hero (pace at a light load), and how well it suits a shape
 * (0 = not at all). `anchor`: what it moves with, 'root' the whole hero, 'chest' the upper body, 'head', 'ground' for what is dragged.
 */
export const WAYS = {
  palm:     { hands: 1, anchor: 'root',   pace: 1,    fit: (s) => (!s.live && s.long <= 0.42 && s.kg <= 2.5 ? 9 : 0) },
  handle:   { hands: 1, anchor: 'root',   pace: 0.98, fit: (s) => (!s.live && s.grip && s.long <= 0.75 && s.kg <= 9 ? 10 : 0) },
  underarm: { hands: 1, anchor: 'chest',  pace: 0.95, fit: (s) => (!s.live && s.thin <= 0.34 && s.mid <= 0.5 && s.long >= 0.3 && s.long <= 1.3 && s.kg <= 9 && s.kg > 1 ? 7 : 0) },
  front:    { hands: 2, anchor: 'root',   pace: 0.92, fit: (s) => (!s.live && s.w <= 0.95 && s.h <= 0.95 && s.long >= 0.24 && s.kg <= 16 ? 6 : 0) },
  low:      { hands: 2, anchor: 'root',   pace: 0.72, fit: (s) => (!s.live && s.w <= 1.05 && s.h <= 0.8 && s.d <= 1.05 && s.kg > 9 && s.kg <= 60 ? 7.5 : 0) },
  hug:      { hands: 2, anchor: 'root',   pace: 0.88, fit: (s) => (!s.live && s.h >= 0.45 && s.w <= 0.85 && s.w >= 0.25 && s.h <= 1.25 && s.kg <= 30 ? 5.5 + (s.h > s.w * 1.3 ? 1.5 : 0) : 0) },
  shoulder: { hands: 1, anchor: 'chest',  pace: 0.85, fit: (s) => (!s.live && s.long >= 1 && s.long <= 3.2 && s.mid <= 0.42 && s.kg <= 45 ? 9 : 0) },
  back:     { hands: 2, anchor: 'chest',  pace: 0.8,  fit: (s) => (s.long >= 0.6 && s.long <= 1.5 && s.w <= 1.1 && s.kg >= 6 && s.kg <= 60 ? (s.live ? (s.long > 1 ? 7 : 4.5) : 5) : 0) },
  head:     { hands: 1, anchor: 'head',   pace: 0.86, fit: (s) => (!s.live && s.h <= 0.8 && s.w >= 0.3 && s.w <= 0.9 && s.d >= 0.3 && s.d <= 0.9 && s.kg <= 14 ? (s.h < Math.min(s.w, s.d) ? 5.8 : 4) : 0) },
  overhead: { hands: 2, anchor: 'root',   pace: 0.76, fit: (s) => (!s.live && s.w >= 0.35 && s.w <= 1.2 && s.kg >= 4 && s.kg <= 40 ? 4.5 : 0) },
  drag:     { hands: 2, anchor: 'ground', pace: 0.5,  fit: (s) => (!s.live && (s.kg > 32 || s.long > 1.5) && s.kg <= 160 ? (s.kg > 60 || s.long > 3.2 ? 9 : 4) : 0) },
  // two people, one at each end; offered when a second one takes hold
  pair:     { hands: 2, anchor: 'root',   pace: 0.82, fit: () => 0 },
  // ---- living ones
  squash:   { hands: 2, anchor: 'root',   pace: 0.94, live: 1, fit: (s) => (s.live && s.soft >= 0.5 && s.long <= 1.1 ? 9 : 0) },
  cradle:   { hands: 2, anchor: 'root',   pace: 0.95, live: 1, fit: (s) => (s.live && s.long <= 0.75 && s.kg <= 14 ? 7 : 0) },
  perch:    { hands: 0, anchor: 'chest',  pace: 1,    live: 1, fit: (s) => (s.live && s.long <= 0.42 && s.kg <= 5 ? 6.5 : 0) },
  hood:     { hands: 0, anchor: 'chest',  pace: 1,    live: 1, fit: (s) => (s.live && s.long <= 0.5 && s.mid <= 0.42 && s.kg <= 6 ? 6 : 0) },
  drape:    { hands: 2, anchor: 'chest',  pace: 0.86, live: 1, fit: (s) => (s.live && s.long >= 0.6 && s.long <= 1.6 && s.long >= 1.6 * s.mid && s.mid <= 0.45 && s.kg <= 40 ? 9 : 0) },
  embrace:  { hands: 2, anchor: 'root',   pace: 0.82, live: 1, fit: (s) => (s.live && s.long > 0.5 && s.long <= 1.3 && s.w <= 0.9 && s.kg <= 45 ? 6.8 : 0) },
};
export const WAY_IDS = Object.keys(WAYS);

/** The ways that suit it, best first. `body.can` is what this hero lifts alone; what is beyond that is dragged. */
export function waysFor(shape, body = bodyOf()) {
  const out = [];
  for (const id of WAY_IDS) {
    let n = WAYS[id].fit(shape);
    if (n <= 0) continue;
    if (id !== 'drag' && shape.kg > body.can * 1.6) continue;
    if ((id === 'front' || id === 'low') && shape.w > body.H * 0.72) n -= 3;             // wider than the arms can open
    if (n > 0) out.push([n, id]);
  }
  out.sort((a, b) => b[0] - a[0]);
  if (!out.length) out.push([1, shape.live ? 'embrace' : shape.kg > body.can ? 'drag' : 'front']);
  return out.map((e) => e[1]);
}
/** 0 for a feather, 1 for the most this hero can carry. Drives the lean, the steps and the bending. */
export const loadOf = (shape, body) => clamp(shape.kg / body.can, 0, 1);
/** What walking speed is multiplied by. `hands`: 2 when two people share it. */
export function paceOf(way, shape, body, hands = 1) {
  const W = WAYS[way] || WAYS.front, load = loadOf(shape, body) / hands;
  return clamp(W.pace * (1 - 0.32 * load), 0.32, 1);
}

/** Half sizes of a box w, h, d after turning by quarter turns (rx about X, ry about Y, rz about Z); any other angle grows it a little. */
export function halfAfter(s, rx, ry, rz) {
  const c = [Math.abs(Math.cos(rx)), Math.abs(Math.sin(rx)), Math.abs(Math.cos(ry)), Math.abs(Math.sin(ry)), Math.abs(Math.cos(rz)), Math.abs(Math.sin(rz))];
  let x = s.w / 2, y = s.h / 2, z = s.d / 2, t;
  t = x * c[4] + y * c[5]; y = x * c[5] + y * c[4]; x = t;             // Z first, as three.js applies 'YXZ'
  t = y * c[0] + z * c[1]; z = y * c[1] + z * c[0]; y = t;
  t = x * c[2] + z * c[3]; z = x * c[3] + z * c[2]; x = t;
  return { x, y, z };
}
const Q = Math.PI / 2;

/**
 * Middle of the thing (x, y, z) and its turn (rx, ry, rz) in hero space, standing still. side: 1 left, -1 right hand or shoulder.
 * hold: the points where hands go, as [where the ray starts, where it points at], both relative to the middle: grip.js finds the real surface.
 */
export function place(way, s, b, out = {}, side = -1) {
  let rx = 0, ry = 0, rz = 0, x = 0, y = 0, z = 0, L = null, R = null; const gap = 0.015; out.over = false;
  const wide = s.w >= s.d;                                               // its long side already lies across
  const across = (n) => { const e = n || halfAfter(s, rx, ry, rz); return e; };
  let e;
  switch (way) {
    case 'palm': e = across(); x = side * b.H * 0.15; y = b.bellyY + e.y + 0.02; z = b.front + 0.09 + e.z; R = [[0, -1, 0], [0, 0, 0]]; break;
    case 'handle': ry = wide ? Q : 0; e = across(); x = side * (0.118 * b.H + e.x); y = b.H * 0.605 - e.y; z = 0.03; R = [[side, 0.88, 0], [0, 0.88, 0]]; break;
    case 'underarm': ry = wide ? Q : 0; if (s.h > Math.max(s.w, s.d)) rx = Q; e = across(); x = side * (b.side + e.x + gap); y = b.shoulderY - 0.125 * b.H - Math.min(e.y, 0.25); z = 0.04; R = [[side, -0.7, 0.25], [0, -0.1, 0.1]]; break;
    case 'front': e = across(); y = Math.min(b.bellyY + Math.min(e.y, 0.3) * 0.55, b.shoulderY + 0.05 * b.H - e.y); z = b.front + e.z + gap; L = [[1, -0.15, -0.35], [0, -0.1, -0.35]]; R = [[-1, -0.15, -0.35], [0, -0.1, -0.35]]; break;
    case 'low': e = across(); y = b.hipY + 0.035 * b.H + e.y * 0.75; z = b.front + e.z + gap; L = [[0.75, -1, -0.45], [0.75, 0, -0.45]]; R = [[-0.75, -1, -0.45], [-0.75, 0, -0.45]]; break;
    case 'hug': e = across(); if (e.z > 0.16) { y = b.chestY - 0.12 * b.H + Math.max(0, e.y - 0.35) * 0.3; z = b.front + e.z + gap; L = [[1, 0.1, 0.2], [0, 0.1, 0.2]]; R = [[-1, -0.3, 0.2], [0, -0.3, 0.2]]; break; } y = b.chestY - 0.12 * b.H + Math.max(0, e.y - 0.35) * 0.3; z = b.front + e.z + gap; L = [[0.7, 0.05, 1], [0.25, 0.05, 0]]; R = [[-0.7, -0.35, 1], [-0.25, -0.35, 0]]; break;
    case 'shoulder': if (s.h >= s.w && s.h >= s.d) rx = Q; else ry = wide ? Q : 0; e = across(); rx -= 0.14; x = side * Math.max(b.shoulderX + 0.055 * b.H, e.x + 0.066 * b.H); y = b.shoulderY + 0.018 * b.H + e.y; z = 0.12 * s.long; R = [[side, 0.2, 0], [0, 0, 0]]; out.reach = 0.3 * b.H; break;
    case 'back': ry = wide ? 0 : Q; if (s.live) ry = 0; e = across(); rx = -0.06; y = b.chestY - 0.05 * b.H; z = -(b.back + e.z + 0.03);
      if (!s.live && e.y < 0.36) { rx = 0; y = b.shoulderY + 0.05 * b.H - e.y; z = -(b.back * 0.86 + e.z); const u = 0.1 * b.H / e.x, v = 1 - 0.05 / e.z; L = [[u, 1.6, v], [u, 0, v]]; R = [[-u, 1.6, v], [-u, 0, v]]; out.over = true; break; }      // held by its upper edge, over the shoulders
      L = [[1, -0.2, 0.8], [0, -0.2, 0.8]]; R = [[-1, -0.2, 0.8], [0, -0.2, 0.8]]; break;
    case 'head': e = across(); y = b.headY + e.y; z = 0.0; (side > 0 ? (L = [[1, -0.8, 0.1], [0, -0.8, 0.1]]) : (R = [[-1, -0.8, 0.1], [0, -0.8, 0.1]])); break;
    case 'overhead': e = across(); y = b.headY + 0.02 + e.y; z = 0.05; L = [[0.7, -1, 0], [0.7, 0, 0]]; R = [[-0.7, -1, 0], [-0.7, 0, 0]]; break;
    case 'drag': ry = wide ? Q : 0; e = across(); rx = -0.16; y = e.y * 1.02 + Math.sin(0.16) * e.z; z = -(b.back + 0.5 + e.z); L = [[0.6, 0.3, 1], [0.6, 0.3, 0]]; R = [[-0.6, 0.3, 1], [-0.6, 0.3, 0]]; break;   // on two ropes: carrier.js
    case 'pair': ry = wide ? Q : 0; e = across(); y = b.hipY + 0.05 * b.H + e.y * 0.6; z = b.front + e.z + 0.05; L = [[0.8, -1, -0.92], [0.8, 0, -0.92]]; R = [[-0.8, -1, -0.92], [-0.8, 0, -0.92]]; break;
    case 'squash': e = across(); y = b.bellyY + 0.08 * b.H; z = b.front + e.z * 0.86; ry = side * 0.3; L = [[1, -0.25, 0.25], [0, -0.2, 0.1]]; R = [[-1, -0.5, 0.25], [0, -0.4, 0.1]]; break;
    case 'cradle': ry = -side * Q; rz = 0; e = across(); rx = 0; y = b.bellyY + 0.1 * b.H; z = b.front + e.z + 0.01; L = [[0.7, -1, 0.3], [0.5, 0, 0.1]]; R = [[-0.7, -1, 0.3], [-0.5, 0, 0.1]]; break;
    case 'perch': e = across(); x = side * Math.min(0.17 * b.H, Math.max(b.shoulderX + 0.035 * b.H, e.x + 0.07 * b.H)); y = b.shoulderY + 0.012 * b.H + e.y; z = -0.02; ry = -side * 0.25; break;
    case 'hood': e = across(); y = b.shoulderY - 0.02 * b.H + e.y * 0.3; z = -(b.back * 0.8 + e.z * 0.72); ry = side * -0.3; x = side * 0.05; break;
    case 'drape': ry = wide ? 0 : Q; e = across(); y = b.shoulderY - 0.015 * b.H - e.y * 0.1; z = -(0.09 * b.H + e.z); L = [[0.75, -1, 0.6], [0.75, 0, 0]]; R = [[-0.75, -1, 0.6], [-0.75, 0, 0]]; break;
    default: e = across(); y = b.chestY - 0.1 * b.H; z = b.front + e.z + 0.005; ry = s.d > s.w * 1.5 ? -side * Q : Math.PI; e = halfAfter(s, rx, ry, rz); z = b.front + e.z + 0.005; L = [[1, 0.05, 0.4], [0, 0.05, 0]]; R = [[-1, -0.45, 0.4], [0, -0.45, 0]];
  }
  if (z > 0 && WAYS[way] && WAYS[way].anchor === 'root' && WAYS[way].hands === 2 && way !== 'overhead' && way !== 'pair') z += y - e.y < b.hipY + 0.06 ? 0.035 * b.H : 0.008 * b.H;      // clear of the thighs when it hangs that low
  if (WAYS[way] && WAYS[way].hands === 1 && R && side > 0 && !L) { L = R; R = null; }
  out.arms = way === 'drag' ? null : { L: [b.shoulderX, b.shoulderY, 0.02], R: [-b.shoulderX, b.shoulderY, 0.02], reach: b.arm * 0.84 };
  out.way = way; out.x = x; out.y = y; out.z = z; out.rx = rx; out.ry = ry; out.rz = rz; out.half = e; out.L = L; out.R = R; out.side = side;
  return out;
}
/** Words for the small line under the name. */
export const WAY_NAMES = {
  palm: 'In one hand', handle: 'By the handle', underarm: 'Under the arm', front: 'In both hands', low: 'From below', hug: 'Arms around it', shoulder: 'On the shoulder', back: 'On the back',
  head: 'On the head', overhead: 'Above the head', drag: 'Dragging it', pair: 'Together', squash: 'Squeezed', cradle: 'In the crook of the arms', perch: 'On the shoulder', hood: 'In the hood', drape: 'Around the neck', embrace: 'Hugged',
};
