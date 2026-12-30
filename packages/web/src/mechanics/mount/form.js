// mount/form.js: the shape of a Cat Horse for a given look, made with ../wildlife/forms.js. Pure (no three.js); model.js poses it.
// Figure space: facing +z, ground at y 0. Every part comes back around its own pivot (the P table).
import * as F from '../../wildlife/forms.js';
import { coatHex, eyeHex, tackHex } from './look.js';

const { plate, eyes, marks, keep, move, stand, mirror, norm, PI, TAU } = F, FINE = 0.68;      // FINE: how many of the rings and corners below are really made
const less = (o, n, m) => ({ ...o, n: Math.max(4, Math.round((o.n || n) * FINE)), m: Math.max(5, Math.round((o.m || m) * FINE)) });
const tube = (p, c, o = {}) => F.tube(p, c, less(o, 14, 14)), mass = (a, r, c, o = {}) => F.mass(a, r, c, less(o, 14, 18)), lock = (p, w, c, o = {}) => F.lock(p, w, c, less(o, 7, 7));

export const P = { body: [0, 1.05, 0], head: [0, 1.62, 0.84], tail: [0, 1.18, -0.8], ear: [0.15, 1.95, 0.93], legs: [[0.2, 0.95, 0.44], [-0.2, 0.95, 0.44], [0.21, 0.95, -0.46], [-0.21, 0.95, -0.46]] };
// tail shapes: segments, length, rest bend of the root and of each segment, half width along it
export const TAILS = {
  long: { n: 5, L: 0.21, root: 0.95, bend: [-0.35, -0.25, -0.1, 0.18, 0.4], r: (t) => 0.078 - t * 0.022 },
  fluffy: { n: 5, L: 0.18, root: 0.9, bend: [-0.3, -0.25, -0.1, 0.15, 0.35], r: (t) => 0.085 + Math.sin(Math.min(1, t * 1.05) * PI * 0.85) * 0.075 },
  bobbed: { n: 1, L: 0.15, root: 0.8, bend: [0], r: () => 0.13 },
  plume: { n: 5, L: 0.18, root: 1.25, bend: [-0.12, -0.22, -0.3, -0.35, -0.35], r: (t) => 0.062 + Math.max(0, t - 0.25) * 0.17 },
  curl: { n: 5, L: 0.16, root: 1.35, bend: [-0.6, -0.7, -0.8, -0.8, -0.8], r: (t) => 0.08 - t * 0.018 },
};
const both = (l) => [...l, ...mirror(l)];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const blend = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const light = (h) => { const [r, g, b] = rgb(h); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };
const WHITE = '#fffaf2', PINK = '#f4a7b6', NOSE = '#e87f96', DARK = '#2b2030', LEATHER = '#8a5a3a', STRAP = '#5f3b2a', GOLD = '#f2bd4a';
const sin = Math.sin, abs = Math.abs, hyp = Math.hypot;

/** The coat: base colour of a region, and what is painted over it (figure space; for the tail x is 0..1 along it). */
function coat(look) {
  const A = coatHex(look.coat), B = coatHex(look.second), D = blend(B, DARK, 0.5), S = blend(A, WHITE, 0.62), M = blend(A, B, 0.55);
  const belly = (x, y, z) => 0.86 + Math.max(0, z - 0.25) * 0.55 - y, throat = (x, y, z) => Math.min(0.19 - abs(x), z - 0.68 - (y - 1.15) * 0.72), chin = (x, y, z) => 1.655 + abs(x) * 0.12 - y + (z - 1.1) * 0.25, sock = (x, y) => 0.24 - y;
  const none = [], R = { A, B, soft: S };
  const nose = (x, y, z) => (z > 0.95 ? 0.062 + Math.max(0, 1.86 - y) * 0.16 - abs(x) - Math.max(0, y - 1.86) * 0.4 : -1);
  switch (look.pattern) {
    case 'tabby': return { ...R, light: S,
      body: [[(x, y, z) => sin(z * 15 + sin(y * 6) * 1.2 + abs(x) * 2) - 0.5 - Math.max(0, 0.98 - y) * 3, B], [(x, y, z) => (y > 1.2 ? 0.055 - abs(x) : -1) * (z < 0.5 ? 1 : -1), B], [belly, S], [throat, S]],
      head: [[(x, y, z) => (y > 1.86 && z > 0.95 ? sin(abs(x) * 48 + 1.4) - 0.35 : -1), B], [(x, y, z) => (abs(x) > 0.2 && y < 1.82 ? sin(y * 52 + z * 10) - 0.45 : -1), B], [chin, S]],
      leg: [[(x, y) => (y > 0.26 ? sin(y * 21) - 0.6 : -1), B], [sock, S]], ear: none, tail: [[(x) => sin(x * 26) - 0.4, B], [(x) => x - 0.87, B]] };
    case 'calico': { const n = (x, y, z, q = 0) => sin(x * 5.3 + z * 3.1 + 1.7 + q) + sin(z * 4.4 - y * 5.7) + sin(x * 6.9 + y * 3.7 + z * 1.3 - q), a = (x, y, z) => n(x, y, z) - 0.8, b = (x, y, z) => -1.0 - n(x, y, z);
      return { ...R, light: WHITE, body: [[a, B], [b, D], [belly, WHITE], [throat, WHITE]], head: [[(x, y) => Math.min(x - 0.03, y - 1.7), B], [(x, y) => Math.min(-x - 0.08, y - 1.8), D], [nose, A], [chin, WHITE]], leg: [[a, B], [b, D], [(x, y) => 0.4 - y, WHITE]], ear: none, earOdd: [B, D], tail: [[(x) => sin(x * 9 + 0.6) - 0.35, B], [(x) => -0.55 - sin(x * 9 + 0.6), D]] }; }
    case 'tuxedo': return { ...R, light: WHITE, body: [[belly, WHITE], [throat, WHITE], [(x, y, z) => (z > 0.3 ? 0.2 - abs(x) - Math.max(0, y - 1.25) * 0.5 : -1), WHITE]], head: [[nose, WHITE], [chin, WHITE]], leg: [[(x, y) => 0.3 - y, WHITE]], ear: none, tail: [[(x) => x - 0.84, WHITE]] };
    case 'points': return { ...R, light: S, body: [[belly, S], [throat, S]], head: [[(x, y, z) => 0.235 - hyp(x * 0.95, (y - 1.74) * 0.95) - (z < 1 ? 1 : 0), M], [(x, y, z) => 0.17 - hyp(x * 0.95, (y - 1.7) * 0.85) - (z < 1 ? 1 : 0), B]],
      leg: [[(x, y) => 0.6 - y, M], [(x, y) => 0.4 - y, B]], ear: none, earOdd: [B, B], muzzle: blend(B, WHITE, 0.18), tail: [[(x) => x - 0.12, M], [(x) => x - 0.36, B]] };
    default: return { ...R, light: S, body: [[belly, S], [throat, S]], head: [[chin, S]], leg: [[sock, S]], ear: none, tail: none };
  }
}

/** All parts of one look: { body, head, face, lids, fine, ears: [left, right], fore, hind (left; mirrored for the right), tail: [segments] } */
export function form(look) {
  const K = coat(look), A = K.A, mane = coatHex(look.maneColor), maneLo = blend(mane, light(mane) > 0.5 ? '#8a6a78' : '#120d18', 0.22), tack = tackHex(look.tackColor), tackHi = blend(tack, WHITE, 0.45), muz = K.muzzle || K.light;
  const paint = (l, m) => marks(l, m), skin = (l, region) => paint(l, K[region]);

  // ---- body and neck: one skin from rump to throat
  const body = skin(tube([[0, 1.1, -0.86, 0.13, 0.14, 0.13], [0, 1.09, -0.66, 0.33, 0.33, 0.32], [0, 1.09, -0.42, 0.39, 0.37, 0.37], [0, 1.09, -0.08, 0.345, 0.33, 0.35], [0, 1.1, 0.25, 0.36, 0.36, 0.39], [0, 1.15, 0.5, 0.36, 0.4, 0.42], [0, 1.27, 0.68, 0.26, 0.31, 0.33], [0, 1.42, 0.8, 0.19, 0.21, 0.23], [0, 1.6, 0.88, 0.16, 0.16, 0.17]], A, { n: 32, m: 32, round: [0.1, 0.03] }), 'body');
  for (const z of [0.44, -0.46]) body.push(...skin(both(mass([0.215, 1.0, z], [0.17, z > 0 ? 0.27 : 0.31, z > 0 ? 0.2 : 0.25], A, { n: 14, m: 16 })), 'body'));      // shoulders and thighs
  // chest ruff: three rows of soft points
  for (const [cnt, y, z, w, len] of [[7, 1.24, 0.62, 0.3, 0.3], [6, 1.38, 0.7, 0.235, 0.27], [5, 1.5, 0.78, 0.19, 0.22]]) for (let i = 0; i < cnt; i++) {
    const a = (i - (cnt - 1) / 2) * (2.3 / cnt), s = sin(a), c = Math.cos(a), l = len * (0.72 + 0.28 * c);
    body.push(...lock([[s * w * 0.8, y + 0.05, z + c * w * 0.72], [s * w * 1.08, y - l * 0.3, z + c * w * 1.05], [s * w * 1.05, y - l * 0.7, z + c * w * 1.02], [s * w * 0.92, y - l, z + c * w * 0.98]], 0.095, K.light, { n: 7, m: 8, side: [c, 0, -s], flat: 0.55 }));
  }
  // mane: from the withers up to between the ears. at(t) is a point on the crest, `out` points away from the neck
  const crest = (t) => [0, 1.43 + t * 0.36 + sin(t * PI) * 0.015, 0.42 + t * 0.32];
  if (look.mane === 'soft') for (let i = 0; i < 8; i++) { const t = i / 7, c = crest(t); for (const s of [1, -1]) body.push(...lock([[s * 0.02, c[1] - 0.02, c[2] + 0.03], [s * 0.1, c[1] + 0.085, c[2] - 0.05], [s * 0.185, c[1] + 0.01, c[2] - 0.12], [s * 0.21, c[1] - 0.12, c[2] - 0.13]], 0.092, (i + (s > 0 ? 1 : 0)) % 2 ? mane : maneLo, { n: 9, m: 8 })); }
  else if (look.mane === 'flowing') for (let i = 0; i < 9; i++) { const t = i / 8, c = crest(t), l = 0.36 + 0.1 * sin(i * 2.4); body.push(...lock([[-0.03, c[1] - 0.03, c[2] + 0.02], [0.08, c[1] + 0.085, c[2] - 0.03], [0.225, c[1] - 0.04, c[2] - 0.05], [0.29, c[1] - l * 0.62, c[2] - 0.02], [0.27, c[1] - l, c[2] - 0.09]], 0.098, i % 2 ? mane : maneLo, { n: 12, m: 8, flat: 0.5 })); }
  else if (look.mane === 'short') for (let i = 0; i < 9; i++) { const t = i / 8, c = crest(t); body.push(...lock([[0, c[1] - 0.04, c[2] + 0.03], [0, c[1] + 0.07, c[2] - 0.05], [0, c[1] + 0.15, c[2] - 0.15]], 0.068, i % 2 ? mane : maneLo, { n: 7, m: 8, flat: 1.1 })); }
  else for (let i = 0; i < 8; i++) { const t = i / 7, c = crest(t); for (const s of [1, -1]) body.push(...mass([s * 0.032, c[1] + 0.02, c[2] - 0.02], [0.05, 0.045, 0.062], (i + (s > 0 ? 1 : 0)) % 2 ? mane : maneLo, { n: 7, m: 9 })); if (i === 0) body.push(...lock([[0, c[1], c[2] - 0.03], [0.05, c[1] + 0.01, c[2] - 0.12], [0.12, c[1] - 0.02, c[2] - 0.2]], 0.05, mane), ...mass([0.02, c[1], c[2] - 0.06], [0.05, 0.05, 0.022], tack, { n: 6, m: 10 })); }
  if (look.tack !== 'bare') {
    // blanket over the back, saddle on it, girth round the belly
    const arc = (w0, z0, z1, r, y, col, lift) => { const L = [], n = 14, m = 6, pt = (i, j) => { const a = (i / n - 0.5) * 2 * w0, z = z0 + (z1 - z0) * j / m, k = 1 - 0.05 * Math.cos((j / m - 0.5) * PI); return [sin(a) * r * 1.02 * (1 + lift), y + Math.cos(a) * r * k * (1 + lift), z]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1), v = (p) => { const nn = norm([p[0], p[1] - y, 0]); return [...p, ...nn, 0, 1]; }; L.push([v(a), v(c), v(b), col], [v(a), v(d), v(c), col]); } return L; };
    const cloth = arc(1.36, -0.36, 0.27, 0.398, 1.055, tack, 0);
    body.push(...marks(cloth, [[(x, y, z) => Math.max(z - 0.22, -0.31 - z, 1.185 - y), tackHi]]));
    body.push(...tube([[0, 1.43, -0.4, 0.15, 0.05, 0.03], [0, 1.475, -0.33, 0.21, 0.09, 0.05], [0, 1.45, -0.2, 0.2, 0.045, 0.07], [0, 1.435, -0.04, 0.17, 0.04, 0.07], [0, 1.45, 0.1, 0.145, 0.06, 0.07], [0, 1.52, 0.18, 0.07, 0.07, 0.08], [0, 1.555, 0.215, 0.04, 0.035, 0.05]], LEATHER, { n: 20, m: 16, round: [0.05, 0.05] }));
    const flap = plate([[-0.12, 0.14], [0.1, 0.15], [0.13, -0.02], [0.05, -0.16], [-0.08, -0.15], [-0.13, 0]], LEATHER, { t: 0.026, dome: 0.012, bevel: 0.8, rim: STRAP });
    body.push(...both(stand(flap, [0.365, 1.255, -0.06], norm([1, 0.42, 0]), [0, 1, 0], -0.004)));
    const ring = []; for (let i = 0; i <= 14; i++) { const a = 1.25 + i / 14 * (TAU - 2.5); ring.push([sin(a) * 0.36, 1.085 + Math.cos(a) * 0.36, 0.1, 0.02, 0.05]); }
    body.push(...tube(ring, STRAP, { n: 24, m: 8, round: [0, 0], side: [0, 0, 1] }), ...both(mass([0.374, 1.03, 0.1], [0.016, 0.04, 0.036], GOLD, { n: 6, m: 8 })));
    if (look.tack === 'travel') {
      for (const s of [1, -1]) { const bag = marks(mass([s * 0.44, 1.14, -0.31], [0.085, 0.145, 0.15], LEATHER, { n: 10, m: 14, bend: (x, y, z) => 1 / Math.pow(Math.pow(abs(x), 4) + Math.pow(abs(y), 4) + Math.pow(abs(z), 4), 0.25) * 0.86 }), [[(x, y) => y - 1.17, STRAP], [(x, y, z) => (y > 1.08 ? 0.02 - abs(z + 0.31) : -1), GOLD]]); body.push(...bag); }
      body.push(...marks(tube([[-0.3, 1.53, -0.42, 0.075, 0.075], [0.3, 1.53, -0.42, 0.075, 0.075]], '#efe0c0', { n: 10, m: 12, round: [0.06, 0.06], side: [0, 0, 1] }), [[(x) => 0.02 - abs(abs(x) - 0.17), tack]]));
    } else if (look.tack === 'festival') {
      for (let i = 0; i < 9; i++) { const a = -1.45 + i * 0.3625, c = [sin(a) * 0.3, 1.3 - Math.cos(a) * 0.09, 0.66 + Math.cos(a) * 0.36], n = norm([sin(a), 0.1, Math.cos(a)]), col = i % 2 ? '#fff4f0' : '#f07fa6'; for (let k = 0; k < 5; k++) { const b = k / 5 * TAU; body.push(...mass([c[0] + Math.cos(a) * Math.cos(b) * 0.034, c[1] + sin(b) * 0.034, c[2] - sin(a) * Math.cos(b) * 0.034], [0.026, 0.026, 0.026], col, { n: 4, m: 6 })); } body.push(...mass([c[0] + n[0] * 0.022, c[1], c[2] + n[2] * 0.022], [0.02, 0.02, 0.02], GOLD, { n: 5, m: 6 })); }
      for (const z of [-0.33, -0.06, 0.21]) body.push(...both(tube([[0.392, 1.13, z, 0.012, 0.012], [0.4, 1.1, z, 0.026, 0.026], [0.405, 1.03, z, 0.034, 0.034]], GOLD, { n: 6, m: 8, round: [0.1, 0.03] })));
    }
  }

  // ---- head: a broad skull, cheeks with tufts, a small soft muzzle
  const hc = [0, 1.765, 0.98], hr = [0.29, 0.255, 0.265];
  const head = skin(mass(hc, hr, A, { n: 34, m: 40, bend: (x, y, z) => 1 + 0.13 * Math.max(0, abs(x) - 0.35) * Math.max(0, 0.3 - y) - 0.05 * Math.max(0, y - 0.6) }), 'head');
  // Guard hairs give each cheek tuft a lighter edge using the same material.
  for(const y of [1.701,1.635])head.push(...both(lock([[.205,y,1.099],[.261,y-.012,1.077],[.312,y-.04,1.018]],.021,blend(A,WHITE,.45),{n:7,m:7})));
  head.push(...both(marks(mass([0.055, 1.652, 1.2], [0.08, 0.062, 0.066], muz, { n: 12, m: 14 }), look.pattern === 'points' ? [] : [])), ...mass([0, 1.606, 1.165], [0.062, 0.042, 0.06], muz, { n: 9, m: 12 }));
  head.push(...tube([[0, 1.79, 1.2, 0.03, 0.02], [0, 1.735, 1.235, 0.036, 0.026], [0, 1.705, 1.252, 0.03, 0.026]], look.pattern === 'points' ? K.B : look.pattern === 'tuxedo' ? WHITE : A, { n: 7, m: 10, round: [0.15, 0.1] }));
  head.push(...tube([[-0.036, 1.706, 1.258, 0.004, 0.004], [-0.018, 1.704, 1.268, 0.017, 0.014], [0, 1.698, 1.274, 0.02, 0.019], [0.018, 1.704, 1.268, 0.017, 0.014], [0.036, 1.706, 1.258, 0.004, 0.004]], NOSE, { n: 10, m: 8, round: [0.1, 0.1], side: [0, 0, 1] }));
  for (const [y, l, d] of [[1.72, 0.14, 0.02], [1.655, 0.15, -0.03], [1.6, 0.12, -0.075]]) head.push(...both(lock([[0.22, y, 1.0], [0.285, y - 0.005, 0.98], [0.3 + l * 0.32, y + d, 0.945], [0.29 + l * 0.62, y + d * 1.8, 0.9]], 0.062, look.pattern === 'points' ? A : K.light, { n: 8, m: 8 })));
  if (look.mane === 'braided') head.push(...mass([0, 1.995, 0.9], [0.07, 0.062, 0.07], mane, { n: 8, m: 10 }), ...mass([0, 1.96, 0.9], [0.055, 0.02, 0.055], tack, { n: 6, m: 10 }));
  else for (const [x, l, s] of look.mane === 'short' ? [[-0.035, 0.1, 0.05], [0.035, 0.12, 0.05], [0, 0.15, 0.055]] : [[-0.05, 0.17, 0.062], [0.055, 0.2, 0.066], [0, 0.23, 0.07]]) head.push(...lock([[x * 0.6, 1.985, 0.86], [x, 2.055, 0.96], [x * 1.5 + 0.02, 2.04, 1.07], [x * 1.9 + 0.035, 2.02 - l * 0.5, 1.16]], s, x > 0 ? mane : x ? maneLo : mane, { n: 10, m: 8 }));
  if (look.tack !== 'bare') {
    const band = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU; band.push([sin(a) * 0.176, 1.672 + Math.cos(a) * 0.118, 1.135 - abs(sin(a)) * 0.05, 0.0125, 0.02]); }
    head.push(...tube(band, tack, { n: 28, m: 7, round: [0, 0], side: [0, 0, 1] }), ...both(mass([0.18, 1.672, 1.088], [0.022, 0.032, 0.032], GOLD, { n: 6, m: 9 })));
  }
  // Layered temple locks and a pearl brow clasp on dressed mounts.
  for(const [y,length] of [[1.86,.155],[1.795,.222]]) {
    head.push(...both(lock([[.194,y,1.04],[.261,y+.012,.956],[.302,y+.034,.94-length]],.038,blend(mane,WHITE,.19),{n:8,m:6})));
  }
  if(look.tack!=='bare')head.push(...mass([0,1.859,1.194],[.034,.052,.019],tack,{n:8,m:10}),
    ...mass([0,1.863,1.211],[.021,.035,.012],eyeHex(look.eyeColor==='odd'?'blue':look.eyeColor),{n:7,m:8}));
  // eyes: set on the skull, looking the way its skin does
  const sh = { round: { tall: 1.24, open: 0.9 }, almond: { tall: 0.92, open: 0.78, slant: 0.34 }, sleepy: { tall: 1.1, open: 0.38, slant: -0.1 }, sparkle: { tall: 1.34, open: 0.98, r: 0.076 } }[look.eyes] || { tall: 1.24, open: 0.9 };
  const yaw = 0.435, up = 0.035, d = [sin(yaw) * Math.cos(up), sin(up), Math.cos(yaw) * Math.cos(up)], n = norm(d.map((v, i) => v / hr[i])), lid = look.pattern === 'points' ? blend(A, K.B, 0.7) : A;
  const pairOf = (hex) => eyes({ x: hc[0] + d[0] * hr[0] * 0.985, y: hc[1] + d[1] * hr[1], z: hc[2] + d[2] * hr[2] * 0.985, yaw: Math.atan2(n[0], n[2]) * 0.8, pitch: 0.03, r: 0.077, iris: blend(hex, '#1d2038', 0.3), glow: blend(hex, WHITE, 0.32), lid, lash: '#2b1c33', slit: look.eyes === 'almond', ...sh });
  const side = (l, s) => l.filter((t) => (t[0][0] + t[1][0] + t[2][0]) * s > 0), odd = look.eyeColor === 'odd', E1 = pairOf(eyeHex(odd ? 'blue' : look.eyeColor)), E2 = odd ? pairOf(eyeHex('gold')) : null;
  const face = E2 ? [...side(E1.open, 1), ...side(E2.open, -1)] : E1.open;
  // whiskers and mouth: dropped far away
  const wh = light(A) < 0.42 ? '#fbf4ee' : '#5a4a5c', fine = both([0, 1, 2].flatMap((i) => tube([[0.1, 1.66 + (i - 1) * 0.02, 1.235, 0.0045], [0.21, 1.675 + (i - 1) * 0.05, 1.235, 0.0038], [0.34, 1.66 + (i - 1) * 0.085, 1.18, 0.001]], wh, { n: 7, m: 4, round: [0, 0] })));
  fine.push(...both(tube([[0, 1.678, 1.262, 0.005], [0.002, 1.648, 1.263, 0.0055], [0.026, 1.628, 1.264, 0.0055], [0.06, 1.632, 1.252, 0.005], [0.08, 1.65, 1.235, 0.003]], '#4a2f42', { n: 10, m: 5, round: [0, 0] })));

  // ---- ears
  const ear = (s) => {
    const base = K.earOdd ? K.earOdd[s > 0 ? 0 : 1] : A, big = look.ears === 'big' ? 1.4 : 1, h = 0.235 * big, w = 0.108 * big, shape = look.ears === 'round' ? [[0, 0.95], [0.4, 1.12], [0.75, 0.95], [1, 0.5]] : [[0, 1], [0.35, 0.93], [0.72, 0.52], [1, 0.07]];
    let l = tube(shape.map(([u, k]) => [0, u * h * (look.ears === 'round' ? 0.72 : 1) - 0.02, u * u * (look.ears === 'folded' ? 0.12 : -0.015), w * k, 0.036 * (1 - u * 0.6)]), base, { n: 11, m: 14, round: [0, look.ears === 'round' ? 0.3 : 0.02] });
    if (look.ears === 'folded') l = l.map((t) => { const f = (v) => { const k = Math.max(0, v[1] - h * 0.42); return [v[0], v[1] - k * 1.45, v[2] + k * 0.75, v[3], v[4], v[5], v[6], v[7]]; }; return [f(t[0]), f(t[1]), f(t[2]), t[3]]; });
    else l = marks(l, [[(x, y, z, u, v) => (v < -0.15 ? w * (look.ears === 'round' ? 0.7 * Math.sqrt(Math.max(0, 1 - u * u)) : 0.66 * (1 - u * 0.95)) - abs(x) : -1), PINK]]);
    if (look.ears !== 'folded') l.push(...lock([[-s * 0.05 * big, 0.0, 0.03], [-s * 0.035 * big, 0.06 * big, 0.055], [-s * 0.005, 0.12 * big, 0.045]], 0.03, K.light, { n: 6, m: 6 }));
    if (look.ears === 'tufted') l.push(...lock([[0, h * 0.86, -0.01], [s * 0.005, h * 1.12, -0.012], [s * 0.03, h * 1.42, 0.0]], 0.026, light(A) < 0.25 ? '#8f8e99' : DARK, { n: 6, m: 6 }));
    return move(l, { ry: s * 0.28, rz: -s * 0.3 });
  };

  // ---- legs: slim, with a big soft paw and toes. Built for the left side, round the hip
  const leg = (back) => {
    const x = P.legs[back ? 2 : 0][0], z = P.legs[back ? 2 : 0][2];
    const l = tube(back ? [[x, 1.08, z - 0.01, 0.12, 0.18], [x, 0.86, z + 0.015, 0.135, 0.185], [x, 0.66, z - 0.005, 0.095, 0.115], [x, 0.44, z - 0.05, 0.068, 0.076], [x, 0.24, z - 0.025, 0.064, 0.068], [x, 0.07, z + 0.0, 0.07, 0.076]] : [[x, 1.08, z, 0.11, 0.15], [x, 0.86, z, 0.12, 0.145], [x, 0.64, z, 0.086, 0.094], [x, 0.44, z + 0.006, 0.072, 0.076], [x, 0.24, z, 0.066, 0.07], [x, 0.07, z + 0.01, 0.072, 0.078]], A, { n: 18, m: 14, round: [0.12, 0.02] });
    l.push(...keep(mass([x, 0.062, z + 0.045], [0.105, 0.075, 0.135], A, { n: 12, m: 16 }), (a, b) => b - 0.004));
    for (const i of [-1, 0, 1]) l.push(...keep(mass([x + i * 0.062, 0.045, z + 0.15 - abs(i) * 0.022], [0.04, 0.045, 0.046], A, { n: 8, m: 10 }), (a, b) => b - 0.003));
    return skin(l, 'leg');
  };

  // ---- tail: nested segments, each a tube along -z whose ends match the next
  const T = TAILS[look.tail] || TAILS.long, tail = [], step = T.L;
  for (let i = 0; i < T.n; i++) {
    const at = (u) => T.r((i + u) / T.n), end = i === T.n - 1, plume = look.tail === 'plume' && i >= 2, base = plume ? mane : A, path = [];
    for (const u of [-0.12, 0.1, 0.5, 0.9]) path.push([0, 0, -u * step, at(Math.max(0, u)) * (u < 0 ? 0.85 : 1)]);
    path.push(end ? [0, 0, -step * (T.n === 1 ? 1.25 : 1.55), at(1) * (look.tail === 'long' || look.tail === 'curl' ? 0.72 : 0.25)] : [0, 0, -step * 1.15, at(1) * 0.86]);
    let l = tube(path, base, { n: 12, m: 14, round: [0.12, 0.1] });
    if (!plume) l = marks(l, K.tail.map(([f, c]) => [(x, y, z) => f(Math.min(1, Math.max(0, (i - z / step) / T.n))), c]));
    if (look.tail === 'fluffy' || plume || look.tail === 'bobbed') for (let k = 0; k < 5; k++) { const a = (k + i * 0.5) / 5 * TAU, r = at(0.6), c = Math.cos(a), s = sin(a); l.push(...lock([[c * r * 0.72, s * r * 0.72, -step * 0.35], [c * r * 1.05, s * r * 1.05, -step * 0.75], [c * r * 1.16, s * r * 1.16, -step * 1.2]], 0.045, plume ? (k % 2 ? mane : maneLo) : (K.tail.reduce((v, [f, col]) => (f((i + 0.7) / T.n) > 0 ? col : v), A)), { n: 6, m: 6 })); }
    tail.push(l);
  }
  const about = (l, p) => move(l, { x: -p[0], y: -p[1], z: -p[2] });
  return { body: about(body, P.body), head: about(head, P.head), face: about(face, P.head), lids: about(E1.shut, P.head), fine: about(fine, P.head), ears: [ear(1), ear(-1)], fore: about(leg(false), P.legs[0]), hind: about(leg(true), P.legs[2]), tail };
}
