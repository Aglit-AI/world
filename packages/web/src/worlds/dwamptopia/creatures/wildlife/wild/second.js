// Wild land animals, second batch: Meermole, Flaptoad, Camadillo (badlands) and Marmopard (snow).
import { tube, mass, plate, ngon, lock, eyes, marks, mark, keep, move, both, leg, ear, nose, smile, blush, mound, N, PI, TAU } from './parts.js';
import { burrow, flutter, armour, climb } from './ways.js';

const oval = (x, y, z, r, k = [1, 1, 1]) => (a, b, c) => r - Math.hypot((Math.abs(a) - x) * k[0], (b - y) * k[1], (c - z) * k[2]);

/** A meerkat that stands guard on a mole's shovel hands, with a mole's pink star of a nose. */
function meermole(q) {
  const SAND = '#efb970', BAND = '#a85f3c', CREAM = '#fff0d4', PLUM = '#573a50', PINK = '#ff8fa0', far = q < 0.8;
  const body = marks(tube([[0, 0.1, -0.06, 0.1, 0.1], [0, 0.17, -0.03, 0.145, 0.14], [0, 0.3, 0.0, 0.13, 0.12], [0, 0.42, 0.015, 0.105, 0.095], [0, 0.5, 0.02, 0.075, 0.07]], SAND, { n: N(q, 15), m: N(q, 18), round: [0.16, 0.08] }), [
    ...[0.2, 0.285, 0.37].map((h) => [(x, y, z) => Math.min(0.015 - Math.abs(y - h - Math.abs(x) * 0.2), -z + 0.01), BAND]), [(x, y, z) => Math.min(z - 0.045, 0.085 - Math.abs(x)), CREAM]]);
  // shovel hands held against the belly
  body.push(...both([...tube([[0.085, 0.43, 0.03, 0.036], [0.15, 0.36, 0.06, 0.034], [0.13, 0.29, 0.13, 0.032]], SAND, { n: N(q, 9), m: N(q, 9) }), ...mass([0.115, 0.275, 0.155], [0.052, 0.05, 0.036], PINK, { n: N(q, 9), m: N(q, 11) }),
    ...(far ? [] : [-1, 0, 1].flatMap((i) => tube([[0.115 + i * 0.03, 0.255, 0.17, 0.014], [0.115 + i * 0.036, 0.215, 0.185, 0.012], [0.115 + i * 0.036, 0.19, 0.178, 0.002]], CREAM, { n: 5, m: 6, round: [0.02, 0] })))]));
  const head = marks(mass([0, 0.07, 0.02], [0.135, 0.118, 0.13], SAND, { n: N(q, 17), m: N(q, 21), bend: (x, y, z) => 1 + 0.08 * Math.max(0, -y) * Math.abs(x) }), [
    [(x, y, z) => Math.min(0.072 - Math.hypot((Math.abs(x) - 0.066) * 0.85, y - 0.075, (z - 0.11) * 0.8), 1), PLUM], [(x, y, z) => Math.min(z - 0.03, 0.022 - y), CREAM]]);
  head.push(...tube([[0, 0.052, 0.1, 0.056, 0.048], [0, 0.047, 0.165, 0.038, 0.034], [0, 0.047, 0.2, 0.026, 0.025]], CREAM, { n: N(q, 9), m: N(q, 13), round: [0.03, 0.18] }));
  // the star: a round nose in a ring of soft fingers
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + PI / 2, s = Math.sin(a), c = Math.cos(a); head.push(...tube([[c * 0.012, 0.049 + s * 0.012, 0.203, 0.009], [c * 0.034, 0.049 + s * 0.034, 0.214, 0.0085], [c * 0.046, 0.049 + s * 0.046, 0.227, 0.006]], PINK, { n: far ? 4 : 6, m: far ? 5 : 7, round: [0.1, 0.25] })); }
  head.push(...mass([0, 0.049, 0.214], [0.019, 0.019, 0.015], '#e2546e', { n: 7, m: 9 }));
  head.push(...both(ear(q, [0.115, 0.095, -0.02], 0.062, 0.042, PLUM, PINK, { rz: -1.05, rx: 0, tip: 0.95, end: 0.6 })));
  const e = eyes({ x: 0.069, y: 0.092, z: 0.125, yaw: 0.52, pitch: 0.12, r: 0.037, tall: 1.28, iris: '#a0522a', glow: '#ffbe58', lid: PLUM, open: 0.96, slant: -0.05 });
  const tail = mark(tube([[0, 0, 0.03, 0.036], [0, -0.055, -0.07, 0.032], [0, -0.075, -0.18, 0.026], [0, -0.03, -0.27, 0.02], [0, 0.03, -0.31, 0.012]], SAND, { n: N(q, 11), m: N(q, 9), round: [0.05, 0.08] }), (x, y, z, u) => u - 0.74, PLUM);
  return { body, head, face: e.open, lids: e.shut, leg: leg(q, 0.12, SAND, { w: 0.042, foot: PINK, sock: 0.72, paw: 0.046 }), tail, extra: mound(q, 0.22, 0.14, '#c07a4c', '#e2a468') };
}

/** A plump toad with a bat's ears and a bat's wings, which it opens at the top of every hop. */
function flaptoad(q) {
  const PLUM = '#8a4f8f', DARK = '#4d2f5e', EMBER = '#ff9c50', PEACH = '#ffdcb8', ROSE = '#ff7d8e', far = q < 0.8;
  const body = marks(mass([0, 0.17, -0.02], [0.225, 0.165, 0.225], PLUM, { n: N(q, 18), m: N(q, 24), bend: (x, y, z) => 1 + 0.08 * Math.max(0, -y) - 0.04 * Math.max(0, y) * Math.max(0, -z) }), [[(x, y, z) => 0.135 + Math.max(0, z) * 0.24 - y, PEACH], ...(far ? [] : [[oval(0.09, 0.3, -0.09, 0.034, [1, 0.8, 1]), EMBER], [oval(0.145, 0.235, -0.16, 0.026), EMBER], [oval(0, 0.29, -0.17, 0.03, [1, 0.8, 1]), EMBER]])]);
  const C = [0, 0.03, 0.02], R = [0.205, 0.14, 0.165];
  const head = marks(mass(C, R, PLUM, { n: N(q, 18), m: N(q, 24), bend: (x, y, z) => 1 + 0.06 * Math.abs(x) * Math.max(0, z) }), [[(x, y, z) => Math.min(-0.008 - y - x * x * -1.1, z + 0.05), PEACH], [oval(0.152, 0.002, 0.13, 0.03, [1, 1.5, 0.7]), ROSE], [oval(0, 0.15, -0.02, 0.03), EMBER]]);
  // a very wide smile on the line between plum and peach
  const L = []; for (let i = -5; i <= 5; i++) { const x = i / 5 * 0.142, y = -0.008 + x * x * 1.1, k = 1 - ((y - C[1]) / R[1]) ** 2 - (x / R[0]) ** 2; L.push([x, y, C[2] + R[2] * Math.sqrt(Math.max(0, k)) * (1 + 0.012) + 0.001, 0.0062 - Math.abs(i) * 0.0006]); }
  head.push(...tube(L, DARK, { n: N(q, 14), m: 6, round: [0.04, 0.04], side: [0, 1, 0] }));
  // eyes on two domes, as toads wear them
  head.push(...both(mass([0.098, 0.125, 0.07], [0.068, 0.068, 0.066], PLUM, { n: N(q, 11), m: N(q, 14) })), ...both(mass([0.022, 0.052, 0.183], [0.0065, 0.005, 0.005], DARK, { n: 5, m: 6 })));
  head.push(...both(ear(q, [0.13, 0.13, -0.02], 0.19, 0.074, DARK, EMBER, { rz: -0.72, rx: -0.12, tip: 0.72, end: 0.06 })));
  const e = eyes({ x: 0.111, y: 0.134, z: 0.128, yaw: 0.4, pitch: 0.12, r: 0.05, tall: 1.12, iris: '#c9502a', glow: '#ffc84f', lid: DARK, open: 0.86, slant: 0.02 });
  // ---- wing: an arm, three fingers and the skin between them, scalloped
  const wing = [], tips = [[0.36, 0.1], [0.42, -0.06], [0.33, -0.2], [0.13, -0.24]], sk = [];
  const P = [[0.02, 0.05]]; for (let i = 0; i < tips.length; i++) { P.push(tips[i]); if (i < 3) { const n = tips[i + 1]; P.push([(tips[i][0] + n[0]) / 2 * 0.86, (tips[i][1] + n[1]) / 2 * 0.86]); } } P.push([0.0, -0.13]);
  const mx = P.reduce((s, p) => s + p[0], 0) / P.length, mz = P.reduce((s, p) => s + p[1], 0) / P.length;
  sk.push(...move(plate(P.map(([x, z]) => [x - mx, z - mz]).reverse(), EMBER, { t: 0.01, dome: 0.016, bevel: 0.93, rim: DARK }), { x: mx, z: mz }));
  wing.push(...sk); for (const [x, z] of tips.slice(0, 3)) wing.push(...tube([[0.02, 0.012, 0.03, 0.017], [x * 0.55, 0.03, z * 0.5 + 0.035, 0.013], [x, 0.008, z, 0.006]], DARK, { n: N(q, 7), m: N(q, 7), round: [0.05, 0.1] }));
  const foot = leg(q, 0.09, PLUM, { w: 0.048, foot: EMBER, sock: 0.5, paw: 0.054 });
  const hind = [...mass([0.035, 0.02, 0.0], [0.07, 0.085, 0.105], PLUM, { n: N(q, 10), m: N(q, 13) }), ...[-0.5, 0, 0.5].flatMap((a) => tube([[0.03, -0.075, 0.02, 0.024, 0.016], [0.03 + Math.sin(a) * 0.09, -0.076, 0.02 + Math.cos(a) * 0.1, 0.02, 0.014], [0.03 + Math.sin(a) * 0.125, -0.074, 0.02 + Math.cos(a) * 0.138, 0.024, 0.014]], EMBER, { n: 6, m: N(q, 8), round: [0.1, 0.2] }))];
  return { body, head, face: e.open, lids: e.shut, leg: foot, hind, wing };
}

/** A camel whose two humps are roofed like an armadillo, band over band. */
function camadillo(q, named = false) {
  const DUNE = named ? '#f7c587' : '#e6a86a', DEEP = '#a8623f', CREAM = '#ffe9c6', far = q < 0.8;
  const PLATE = named ? '#9362ce' : '#4f8f95', EDGE = named ? '#513680' : '#2f5f6e';
  const body = marks(tube([[0, 0.93, -0.5, 0.17, 0.2, 0.17], [0, 0.93, -0.32, 0.27, 0.25, 0.23], [0, 0.91, 0.02, 0.28, 0.22, 0.25], [0, 0.96, 0.32, 0.25, 0.24, 0.27], [0, 1.02, 0.5, 0.15, 0.17, 0.18]], DUNE, { n: N(q, 18), m: N(q, 20), round: [0.13, 0.13] }), [[(x, y, z) => 0.78 + Math.max(0, z) * 0.18 - y, CREAM]]);
  // each hump: five bands, every one flaring out over the next, with a pale lip
  const frac = (z) => { const u = (z + 1) * 2.5; return u - Math.floor(u); };
  for (const [z0, h] of [[0.235, 0.5], [-0.255, 0.45]]) body.push(...keep(marks(mass([0, 0.9, z0], [0.335, h, 0.285], PLATE, { n: far ? 15 : 25, m: N(q, 18), bend: (x, y, z) => 0.93 + 0.13 * frac(z) * Math.min(1, (1 - Math.abs(z)) * 5) }),
    [[(x, y, z) => frac((z - z0) / 0.285) - 0.66, '#9ad4c4'], [(x, y, z) => 0.845 - y, EDGE]]), (x, y) => y - 0.8));
  const head = tube([[0, -0.12, -0.12, 0.13, 0.14], [0, -0.1, 0.05, 0.105, 0.115], [0, 0.06, 0.18, 0.08, 0.088], [0, 0.28, 0.2, 0.075, 0.08], [0, 0.42, 0.2, 0.085, 0.085]], DUNE, { n: N(q, 14), m: N(q, 14), round: [0.06, 0.06] });
  head.push(...marks(mass([0, 0.505, 0.24], [0.172, 0.158, 0.17], DUNE, { n: N(q, 16), m: N(q, 20) }), [blush(0.13, 0.45, 0.33, 0.034, '#f58f80')]));
  head.push(...marks(tube([[0, 0.475, 0.3, 0.098, 0.082], [0, 0.45, 0.4, 0.09, 0.075], [0, 0.44, 0.47, 0.084, 0.07]], CREAM, { n: N(q, 10), m: N(q, 15), round: [0.03, 0.3] }), []), ...nose(q, [0, 0.482, 0.47], 0.033, '#5a3442'), ...smile(q, 0.432, 0.492, 0.04, DEEP));
  head.push(...both(ear(q, [0.125, 0.615, 0.17], 0.14, 0.058, DEEP, '#f7b39a', { rz: -0.85, tip: 0.85, end: 0.2 })));
  // a cap of three plates and a fringe under it
  for (const [y, z, s, rx] of [[0.658, 0.25, 1.1, 0.05], [0.626, 0.145, 1.05, -0.6], [0.632, 0.35, 0.8, 0.65]]) head.push(...move(plate(ngon(6, 0.085 * s, 0.062 * s, PI / 6), PLATE, { t: 0.026, dome: 0.012, bevel: 0.8, rim: '#8fc7bd' }), { y, z, rx }));
  for (const [x, l] of [[0, 1], [0.05, 0.8], [-0.05, 0.8]]) head.push(...lock([[x, -0.14, 0.12], [x * 1.3, -0.24, 0.16], [x * 1.4, -0.36 * (0.8 + l * 0.2), 0.12]], 0.055, DEEP, { n: N(q, 6), m: N(q, 7) }));
  const e = eyes({ x: 0.112, y: 0.54, z: 0.352, yaw: 0.6, pitch: 0.1, r: 0.056, tall: 1.22, iris: '#1f6f78', glow: '#74e0cf', lid: DEEP, open: 0.74, slant: -0.12 });
  const foot = leg(q, 0.74, DUNE, { w: 0.082, foot: DEEP, sock: 0.9, paw: 0.105, toes: 0 }); foot.push(...mass([0, -0.36, 0.02], [0.092, 0.08, 0.092], DEEP, { n: N(q, 8), m: N(q, 10) }));
  const tail = []; for (let i = 0; i < 5; i++) tail.push(...mark(tube([[0, -i * 0.085 + 0.04, -i * 0.028 + 0.03, 0.07 - i * 0.0095], [0, -i * 0.085 - 0.065, -i * 0.028 - 0.01, 0.063 - i * 0.0095]], PLATE, { n: N(q, 6), m: N(q, 9), round: [0.12, 0.2] }), (x, y, z, u) => u - 0.72, '#8fc7bd')); tail.push(...lock([[0, -0.38, -0.12], [0, -0.47, -0.15], [0, -0.58, -0.13]], 0.055, DEEP, { n: 6, m: N(q, 8), flat: 0.9 }));
  return { body, head, face: e.open, lids: e.shut, leg: foot, tail };
}

/** A round marmot in a snow leopard's rosettes, with a leopard's scarf of a tail. */
function marmopard(q) {
  const SNOW = '#e6e9f5', SMOKE = '#8d94b5', INK = '#4b4f74', WHITE = '#ffffff', PINK = '#ff93a6', far = q < 0.8;
  const ring = (x, y, z, r) => [[oval(x, y, z, r), INK], [oval(x, y, z, r * 0.52), SMOKE]];
  const body = marks(tube([[0, 0.2, -0.27, 0.13, 0.13, 0.11], [0, 0.24, -0.13, 0.215, 0.205, 0.165], [0, 0.25, 0.06, 0.195, 0.185, 0.16], [0, 0.29, 0.21, 0.13, 0.135, 0.13]], SNOW, { n: N(q, 18), m: N(q, 24), round: [0.16, 0.13] }), [
    ...(far ? [] : [...ring(0.09, 0.43, -0.12, 0.046), ...ring(0.185, 0.35, -0.04, 0.045), ...ring(0.075, 0.42, 0.035, 0.038), ...ring(0.195, 0.31, -0.18, 0.045), ...ring(0.06, 0.36, -0.25, 0.04), ...ring(0.175, 0.33, 0.1, 0.034)]), [(x, y, z) => Math.min(0.2 + Math.max(0, z) * 0.6 - y, 0.17 - Math.abs(x)), WHITE]]);
  const C = [0, 0.06, 0.04], R = [0.17, 0.148, 0.15];
  const head = marks(mass(C, R, SNOW, { n: N(q, 18), m: N(q, 24), bend: (x, y, z) => 1 + 0.14 * Math.abs(x) * Math.max(0, -y) }), [[(x, y, z) => Math.min(0.03 - y + Math.abs(x) * 0.15, z), WHITE], blush(0.128, 0.012, 0.13, 0.027, PINK),
    ...(far ? [] : [[oval(0, 0.19, 0.09, 0.022, [1, 1, 0.55]), INK], [oval(0.055, 0.19, 0.055, 0.02, [1, 1, 0.6]), INK], [oval(0.15, 0.1, 0.04, 0.02, [1, 1, 0.5]), INK]])]);
  head.push(...both(mass([0.036, 0.018, 0.178], [0.046, 0.036, 0.034], WHITE, { n: N(q, 9), m: N(q, 11) })), ...nose(q, [0, 0.045, 0.2], 0.021, PINK));
  if (!far) head.push(...both(move(plate([[-0.012, -0.018], [0.012, -0.018], [0.012, 0.018], [-0.012, 0.018]], '#fff3c8', { t: 0.01, dome: 0.002, bevel: 0.85 }), { x: 0.0125, y: -0.024, z: 0.186, rx: PI / 2 })));
  head.push(...both(ear(q, [0.108, 0.158, 0.0], 0.068, 0.054, SMOKE, PINK, { rz: -0.6, tip: 1, end: 0.65 })));
  const e = eyes({ x: 0.081, y: 0.088, z: 0.166, yaw: 0.48, pitch: 0.12, r: 0.042, tall: 1.25, iris: '#2f7f9a', glow: '#8ff0e0', lid: SMOKE, open: 0.92, slant: 0.05 });
  const tail = marks(tube([[0, 0, 0.04, 0.05], [0, 0.0, -0.1, 0.068], [0.02, 0.06, -0.24, 0.078], [0.03, 0.2, -0.31, 0.082], [0.02, 0.33, -0.27, 0.078], [0, 0.39, -0.17, 0.056]], SNOW, { n: N(q, 18), m: N(q, 13), round: [0.05, 0.12] }), [[(x, y, z, u) => Math.min(Math.sin(u * 30) - 0.35, 0.85 - u), SMOKE], [(x, y, z, u) => u - 0.87, INK]]);
  return { body, head, face: e.open, lids: e.shut, leg: leg(q, 0.13, SNOW, { w: 0.058, foot: SMOKE, sock: 0.6, paw: 0.068 }), tail };
}

const four = (x, y, z, back = z, wide = x) => [[x, y, z], [-x, y, z], [wide, y, -back], [-wide, y, -back]];
export const SECOND = [
  {
    id: 'meermole', name: 'Meermole', biome: 'badlands', small: true, size: 1.35, herd: [4, 6], herds: 4, babies: 2,
    gait: 'strut', speed: 0.9, seg: 9, temper: 'curious', habits: ['look', 'scratch', 'look', 'tilt'], flee: { style: 'burrow', way: 'whistles, and the whole watch drops into the ground', at: 3, loud: 11, speed: 3.2, secs: 3.2, herd: true },
    voice: { kind: 'whistle', f: 980, len: 0.28, vol: 0.35 }, food: ['emberroot', 'ashpepper'], fight: { level: 3, hp: 100, def: 8, feeds: 1 }, deep: 0.8,
    drop: { id: 'digger_claw', name: 'Digger\'s Claw', icon: 'horn', tint: '#fff0d4', trim: '#ff8fa0', good: 'forge', desc: 'A worn little shovel of a claw. The next one had already grown in underneath.' },
    rare: { id: 'warm_geode', name: 'Watch Pebble', icon: 'bead', tint: '#a85f3c', trim: '#ffbe58', good: 'potion', desc: 'The pebble a Meermole hands to whoever has the next watch. Slightly warm. Taken very seriously.' },
    line: 'One of them is always on watch. The others are always asking what it can see.', model: meermole, move: burrow,
    headAt: [0, 0.5, 0.02], legsAt: [[0.07, 0.12, 0.0], [-0.07, 0.12, 0.0]], tailAt: [0, 0.12, -0.12], shadow: 0.26, ink: 0.024,
  },
  {
    id: 'flaptoad', name: 'Flaptoad', biome: 'badlands', small: true, size: 1.4, herd: [3, 5], herds: 4, babies: 2,
    gait: 'hop', speed: 1.1, seg: 8, temper: 'calm', swims: true, habits: ['puff', 'look', 'flap', 'tilt'], flee: { style: 'flutter', way: 'hops, opens its wings and flutters off', at: 2, loud: 8, speed: 5.5, secs: 2.6 },
    voice: { kind: 'croak', f: 170, len: 0.4, vol: 0.45 }, food: ['ashpepper', 'glowcap'], fight: { level: 3, hp: 120, def: 14, feeds: 2 },
    drop: { id: 'ember_wart', name: 'Ember Wart', icon: 'bead', tint: '#ff9c50', trim: '#8a4f8f', good: 'potion', desc: 'It fell off by itself, honestly. Glows when somebody hums near it.' },
    rare: { id: 'wing_silk', name: 'Wing Silk', icon: 'feather', tint: '#ff9c50', trim: '#4d2f5e', good: 'forge', desc: 'Shed wing skin, thinner than paper and stronger than rope.' },
    line: 'Certain that every hop is the one that becomes flying. Right about one time in three.', model: flaptoad, move: flutter,
    headAt: [0, 0.23, 0.12], legsAt: four(0.115, 0.09, 0.13, 0.09, 0.17), wingsAt: [0.15, 0.24, -0.04], shadow: 0.3, ink: 0.026,
  },
  {
    id: 'camadillo', name: 'Camadillo', biome: 'badlands', small: false, size: 1.4, herd: [3, 5], herds: 3, babies: 1,
    gait: 'wade', speed: 0.9, seg: 14, temper: 'calm', habits: ['look', 'graze', 'look', 'preen'], flee: { style: 'armour', way: 'kneels down and waits under its roof', at: 0, loud: 7, speed: 0.2, secs: 3.4, herd: true },
    voice: { kind: 'bellowcluck', f: 74, len: 0.8, vol: 0.5 }, food: ['emberroot', 'meadow_wheat'], fight: { level: 4, hp: 300, def: 52, feeds: 3, butt: 46 },
    drop: { id: 'hump_plate', name: 'Hump Plate', icon: 'shell', tint: '#4f8f95', trim: '#9ad4c4', good: 'forge', desc: 'One band of a Camadillo\'s roof. Rain runs off it even when there is no rain.' },
    rare: { id: 'dew_flask', name: 'Dew Stone', icon: 'bead', tint: '#5fb8d8', trim: '#ffe9c6', good: 'potion', desc: 'A blue stone from under the second hump. Hold it to your ear and you can hear a well.' },
    line: 'Carries its own roof, its own water and a long list of complaints.', model: camadillo, move: armour,
    headAt: [0, 1.04, 0.5], legsAt: four(0.17, 0.74, 0.33, 0.37), tailAt: [0, 0.98, -0.54], shadow: 0.62, ink: 0.034,
  },
  {
    id: 'marmopard', name: 'Marmopard', biome: 'peak', small: true, size: 1.4, herd: [2, 4], herds: 4, babies: 1,
    gait: 'trot', speed: 1.3, seg: 9, temper: 'shy', habits: ['groom', 'look', 'pounce', 'fluff'], flee: { style: 'climb', way: 'springs for the nearest rock or tree and clings to it', at: 4.5, loud: 10, speed: 7, secs: 4 },
    voice: { kind: 'squeak', f: 440, len: 0.4, vol: 0.4 }, food: ['snowpear', 'silverfin'], fight: { level: 5, hp: 150, def: 12, feeds: 2 },
    drop: { id: 'rosette_fur', name: 'Rosette Fur', icon: 'wool', tint: '#e6e9f5', trim: '#4b4f74', good: 'forge', desc: 'Grey and white and ringed. It purrs in a dry wind.' },
    rare: { id: 'scarf_ring', name: 'Scarf Ring', icon: 'wool', tint: '#8d94b5', trim: '#ffffff', good: 'forge', desc: 'One whole ring of tail fluff, warm enough for a wrist and vain enough for a finger.' },
    line: 'Uses its tail as scarf, pillow, balance and alibi.', model: marmopard, move: climb,
    headAt: [0, 0.33, 0.24], legsAt: four(0.115, 0.13, 0.14, 0.16), tailAt: [0, 0.22, -0.3], shadow: 0.32, ink: 0.026,
  },
];
