// The animals of the shore: Skitterbun, Tidemop, Lanternwhelk, Paddlequiff. Fields as in ../kinds.js and ../wild/index.js, plus the sea's own (index.js).
import { both, eyes, feather, keep, lock, look, marks, mass, move, N, norm, on, oval, plate, smile, tube, PI, TAU } from './parts.js';
import { bury, barrel, lamp, surf } from './ways.js';
import { TIDE } from './places.js';

// a toasted bun of a shore crab: soft, round, a twist on top, two mittens
function skitterbun(q) {
  const TOAST = '#f0a95a', CREAM = '#fff0d6', CORAL = '#f2705f', DEEP = '#c9543f', C = [0, 0, 0], R = [0.25, 0.185, 0.225];
  const head = marks(mass(C, R, TOAST, { n: N(q, 20), m: N(q, 28), bend: (x, y, z) => (y < -0.45 ? 1 - (-0.45 - y) * 0.28 : 1 + 0.1 * Math.pow(Math.max(0, y), 6)) }), [
    [(x, y, z) => -0.012 + Math.cos(Math.atan2(x, z) * 8) * 0.012 - y, CREAM],
    [(x, y, z) => 0.036 - Math.hypot(Math.abs(x) - 0.155, (y + 0.035) * 1.5, (z - 0.165) * 0.8), '#ff9c8e'],
  ]);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; head.push(...lock([[Math.sin(a) * 0.075, 0.155, Math.cos(a) * 0.075], [Math.sin(a + 0.6) * 0.055, 0.2, Math.cos(a + 0.6) * 0.055], [Math.sin(a + 1.5) * 0.03, 0.232, Math.cos(a + 1.5) * 0.03], [Math.sin(a + 2.6) * 0.012, 0.25, Math.cos(a + 2.6) * 0.012]], 0.043, i === 1 ? CREAM : TOAST, { n: N(q, 9), m: N(q, 9) })); }
  head.push(...smile(C, R, -0.2, 0.17, '#5a2a30'));
  const e = look(C, R, 0.42, 0.14, { r: 0.041, tall: 1.35, iris: '#5b3326', glow: '#e08a44', lid: '#d98f42' });
  const wing = [...tube([[0, 0, 0, 0.026], [0.05, -0.012, 0.03, 0.028], [0.085, 0.005, 0.07, 0.036]], CORAL, { n: N(q, 7), m: N(q, 9) }),
    ...marks(mass([0.09, 0.035, 0.105], [0.056, 0.068, 0.05], CORAL, { n: N(q, 11), m: N(q, 13) }), [[(x, y) => y - 0.07, CREAM]]), ...tube([[0.055, 0.02, 0.12, 0.024], [0.028, 0.055, 0.135, 0.024], [0.03, 0.092, 0.13, 0.012]], DEEP, { n: N(q, 7), m: N(q, 8) })];
  const leg = []; for (const z of [0.09, 0, -0.09]) leg.push(...tube([[0, 0.02, z * 0.8, 0.022], [0.06, 0.012, z, 0.021], [0.095, -0.04, z * 1.25, 0.015], [0.1, -0.082, z * 1.35, 0.007]], CORAL, { n: N(q, 7), m: N(q, 8), round: [0.1, 0.15] }));
  return { head, face: e.open, lids: e.shut, wing, leg };
}
// a seal pup under a mop of kelp
function tidemop(q) {
  const SKIN = '#b3b9df', DEEP = '#8089bd', CREAM = '#fff4e6', KELP = '#2f9c86', LIGHT = '#74cfa0', far = q < 0.8;
  const body = marks(tube([[0, 0.1, -0.5, 0.05, 0.05, 0.045], [0, 0.14, -0.35, 0.13, 0.1, 0.1], [0, 0.2, -0.12, 0.235, 0.19, 0.18], [0, 0.25, 0.14, 0.25, 0.22, 0.23], [0, 0.34, 0.33, 0.17, 0.19, 0.24]], SKIN, { n: N(q, 20), m: N(q, 20), round: [0.08, 0.14] }),
    [[(x, y, z) => 0.13 + Math.max(0, z) * 0.42 - y, CREAM], ...(far ? [] : [[oval(0, 0.42, -0.1, 0.05, 1, 3, 1.3), DEEP], [oval(0.12, 0.36, -0.24, 0.032, 1, 3, 1), DEEP], [oval(-0.13, 0.36, 0.0, 0.034, 1, 3, 1), DEEP], [oval(-0.07, 0.3, -0.34, 0.026, 1, 3, 1), DEEP]])]);
  const C = [0, 0.12, 0.07], R = [0.24, 0.215, 0.225];
  const head = marks(mass(C, R, SKIN, { n: N(q, 18), m: N(q, 22) }), [[(x, y, z) => 0.026 - Math.hypot(Math.abs(x) - 0.172, (y - 0.055) * 1.5, (z - 0.2) * 0.6), '#f7a6bd']]);
  head.push(...both(mass([0.046, 0.055, 0.28], [0.062, 0.05, 0.052], CREAM, { n: N(q, 10), m: N(q, 12) })), ...mass([0, 0.092, 0.322], [0.032, 0.021, 0.022], '#3a2b47', { n: N(q, 8), m: N(q, 10) }));
  // the mop: locks from the crown, parted over the face, curling out at the ends
  const mop = far ? 13 : 19;
  head.push(...keep(mass([C[0], C[1] + 0.022, C[2] - 0.016], [0.252, 0.225, 0.238], KELP, { n: N(q, 14), m: N(q, 18) }), (x, y, z) => y - 0.2 - (z - 0.07) * 0.3));
  for (let i = 0; i < mop; i++) {
    const a = (i + 0.5) / mop * TAU, front = Math.max(0, Math.cos(a)), side = Math.sin(a) >= 0 ? 1 : -1, len = (1 - front * 0.47) * (i % 2 ? 1.2 : 0.95), yaw = a + side * front * 0.25, p = [];
    for (let j = 0; j < 5; j++) { const s = j / 4, w = on(C, R, yaw + side * s * front * 0.35, 1.35 - s * 1.95 * len, 1.1 + Math.max(0, s - 0.45) * 0.62); p.push([w.at[0] + Math.sin(j * 1.9 + i * 2) * 0.014, w.at[1] + (j === 4 ? 0.055 : 0), w.at[2]]); }
    head.push(...lock(p, 0.068, i % 3 === 1 ? LIGHT : KELP, { n: N(q, 9), m: N(q, 8), flat: 0.55, side: norm([Math.cos(a), 0, -Math.sin(a)]) }));
  }
  for (const [x, k, c] of [[0.1, 1, LIGHT], [-0.09, 0.85, KELP], [0.02, 1.15, KELP]]) head.push(...lock([[x * 0.2, 0.3, 0.05], [x * 0.7, 0.37 * k + 0.01, 0.09], [x * 1.3, 0.36 * k, 0.17], [x * 1.9, 0.33 * k - 0.01, 0.22]], 0.05, c, { n: N(q, 9), m: N(q, 8) }));
  const e = look(C, R, 0.45, 0.0, { r: 0.05, tall: 1.3, iris: '#1f5f63', glow: '#59c7b4', lid: DEEP });
  const wing = move(marks(feather(0.29, 0.085, DEEP, { bend: 0.05, point: 0.15, t: 0.026, n: N(q, 9), m: 3 }), [[(x, y, z, u) => u - 0.78, SKIN]]), { ry: 1.0, rx: 0.42 });
  const tail = both(move(marks(feather(0.24, 0.075, DEEP, { bend: 0.02, point: 0.2, t: 0.022, n: N(q, 8), m: 3 }), [[(x, y, z, u) => u - 0.75, SKIN]]), { ry: PI - 0.5, x: 0.012 }));
  return { body, head, face: e.open, lids: e.shut, wing, tail };
}
// a sleepy snail with a tall spiral shell and a light at its tip
function lanternwhelk(q) {
  const SOFT = '#f6c3b4', PALE = '#fff0e2', SHELL = '#6f63c0', BAND = '#f5d58a', DARK = '#4a3f94';
  const body = marks(tube([[0, 0.03, -0.42, 0.03, 0.02, 0.028], [0, 0.05, -0.25, 0.11, 0.055, 0.048], [0, 0.075, 0.02, 0.145, 0.09, 0.073], [0, 0.1, 0.24, 0.125, 0.1, 0.098], [0, 0.2, 0.33, 0.095, 0.1, 0.1]], SOFT, { n: N(q, 18), m: N(q, 18), round: [0.06, 0.14] }), [[(x, y, z) => 0.045 + Math.sin(z * 40) * 0.006 - y, PALE]]);
  // the shell: one egg pulled to a point; ridge and gold band run round it as a spiral
  const turns = (z) => 3.4 * Math.pow((z + 1) / 2, 0.8) * TAU, wind = (x, y, z) => turns(z) + Math.atan2(y, x);
  const egg = mass([0, 0, 0], [1, 1, 1], SHELL, { n: N(q, 40), m: N(q, 26), bend: (x, y, z) => (z > 0 ? 1 + 0.95 * Math.pow(z, 8) - 1.0 * z * z * (1 - z * z) : 1) * (1 + 0.085 * Math.sin(wind(x, y, z)) * (1 - z * z * 0.6)) });
  const unit = (f) => (x, y, z, u) => f(x, y, -Math.cos(u * PI));
  const shell = move(marks(egg, [[unit((x, y, z) => -0.72 - Math.sin(wind(x, y, z))), DARK], [unit((x, y, z) => Math.sin(wind(x, y, z)) - 0.62), BAND]]), { sx: 0.225, sy: 0.235, sz: 0.27, rx: -2.3, y: 0.31, z: -0.1 });
  body.push(...shell);
  const C = [0, 0.1, 0.05], R = [0.135, 0.12, 0.125];
  const head = marks(mass(C, R, SOFT, { n: N(q, 16), m: N(q, 20) }), [[oval(0, 0.035, 0.16, 0.07, 1.2, 0.8, 1), PALE], [(x, y, z) => 0.02 - Math.hypot(Math.abs(x) - 0.095, (y - 0.068) * 1.5, (z - 0.13) * 0.7), '#ff8fa0']]);
  head.push(...both([...tube([[0.055, 0.19, 0.05, 0.022], [0.075, 0.26, 0.055, 0.018], [0.105, 0.32, 0.075, 0.017]], SOFT, { n: N(q, 9), m: N(q, 9), round: [0.05, 0.1] }), ...mass([0.11, 0.335, 0.08], [0.031, 0.031, 0.031], BAND, { n: N(q, 9), m: N(q, 11) })]), ...smile(C, R, -0.22, 0.2, '#7a3548', 0.006));
  const e = look(C, R, 0.46, 0.12, { r: 0.032, tall: 1.3, iris: '#3b2f7d', glow: '#9a8cf0', lid: '#e8a898', open: 0.78 });
  return { body, head, face: e.open, lids: e.shut, glow: mass([0, 0.7, -0.44], [0.06, 0.06, 0.06], '#fff2a8', { n: N(q, 10), m: N(q, 12) }) };
}
// a round little bird with a breaking wave for a crest and feet too big for it
function paddlequiff(q) {
  const TEAL = '#2b8fb0', DEEP = '#1c5f8a', FOAM = '#f7fbff', CORAL = '#ff8a5c', DARK = '#d9603c', far = q < 0.8;
  const body = marks(mass([0, 0.225, -0.02], [0.215, 0.165, 0.24], TEAL, { n: N(q, 18), m: N(q, 22), bend: (x, y, z) => 1 + 0.12 * Math.max(0, -y) * Math.max(0, z) }), [[(x, y, z) => Math.min(0.215 - y - x * x * 0.8 + z * 0.35, 0.2 + z), FOAM]]);
  const C = [0, 0.09, 0.03], R = [0.18, 0.155, 0.165];
  const head = marks(mass(C, R, TEAL, { n: N(q, 18), m: N(q, 22) }), [[(x, y, z) => 0.095 - Math.hypot((Math.abs(x) - 0.058) * 1.05, (y - 0.075) * 0.95, (z - 0.15) * 0.8), FOAM], [(x, y, z) => 0.02 - Math.hypot(Math.abs(x) - 0.112, (y - 0.045) * 1.4, (z - 0.135) * 0.7), '#ffb3a6']]);
  head.push(...marks(tube([[0, 0.066, 0.165, 0.04, 0.04, 0.03], [0, 0.066, 0.215, 0.031, 0.03, 0.022], [0, 0.05, 0.262, 0.013, 0.012, 0.012]], CORAL, { n: N(q, 10), m: N(q, 12), round: [0.02, 0.2] }), [[(x, y, z, u, v) => -v - 0.15, DARK]]));
  // the wave: rises from the back of the head and breaks over the brow
  for (const [x, k, w, c] of [[0, 1, 0.075, DEEP], [0.052, 0.84, 0.055, TEAL], [-0.052, 0.84, 0.055, TEAL]]) {
    const P = [[x, 0.17, -0.09], [x * 1.1, 0.27 * k + 0.02, -0.1], [x * 1.1, 0.375 * k, -0.02], [x, 0.385 * k, 0.085], [x * 0.9, 0.315 * k + 0.01, 0.14], [x * 0.8, 0.285 * k + 0.02, 0.105]];
    head.push(...marks(lock(P, w, c, { n: N(q, 14), m: N(q, 10), flat: 0.62 }), [[(a, b, z, u) => u - 0.62 + Math.sin(a * 120) * 0.03, FOAM]]));
  }
  const e = look(C, R, 0.44, 0.06, { r: 0.034, tall: 1.35, iris: '#1a4668', glow: '#54bfe0', lid: TEAL });
  const wing = move(marks(feather(0.21, 0.075, DEEP, { bend: 0.03, point: 0.3, t: 0.022, n: N(q, 8), m: 3 }), [[(x, y, z, u) => u - 0.8, FOAM]]), { rx: 0.95, ry: PI - 0.28, rz: -0.9 });
  const web = plate([[-0.024, -0.035], [0.024, -0.035], [0.045, 0.03], [0.09, 0.1], [0.045, 0.088], [0, 0.135], [-0.045, 0.088], [-0.09, 0.1], [-0.045, 0.03]], CORAL, { t: 0.022, dome: 0.01, bevel: 0.84, rim: DARK });
  const leg = [...tube([[0, 0.03, 0, 0.026], [0, -0.03, 0, 0.021], [0, -0.075, 0.005, 0.024]], CORAL, { n: N(q, 6), m: N(q, 9) }), ...move(web, { y: -0.085, z: 0.02 })];
  const tail = []; for (let i = 0; i < 3; i++) tail.push(...move(marks(feather(0.15 - Math.abs(i - 1) * 0.02, 0.042, i === 1 ? DEEP : TEAL, { bend: -0.03, n: N(q, 6) }), far ? [] : [[(x, y, z, u) => u - 0.78, FOAM]]), { ry: PI + (i - 1) * 0.42, rx: 0.4 }));
  return { body, head, face: e.open, lids: e.shut, wing, leg, tail };
}

export const SHORE = [
  {
    id: 'skitterbun', name: 'Skitterbun', biome: 'shore', where: 'the beaches', small: true, size: 1.25, herd: [4, 6], herds: 6, babies: 2, ...TIDE,
    gait: 'own', speed: 1.5, seg: 6, temper: 'curious', swims: true, habits: ['look', 'wiggle', 'spin', 'tilt'], flee: { style: 'bury', way: 'wriggles into the sand until only its twist shows', at: 0, loud: 8, speed: 0.2, secs: 3.4 },
    voice: { kind: 'own', f: 900, len: 0.36, vol: 0.4 }, call(g, f, L, { osc }) { for (let i = 0; i < 4; i++) osc(g, 'triangle', f * (1 + i * 0.12), f * (0.8 + i * 0.12), i * L / 4, L / 9, 0, 7, 0.6); },
    food: ['meadow_wheat', 'sunberry'], fight: { level: 1, hp: 95, def: 20, feeds: 1 },
    line: 'Walks sideways, thinks straight ahead. Waves at strangers with whichever mitten is free.', model: skitterbun, move: bury,
    headAt: [0, 0.23, 0], legsAt: [[0.15, 0.1, 0], [-0.15, 0.1, 0]], wingsAt: [0.2, 0.17, 0.1], shadow: 0.3, ink: 0.024,
  },
  {
    id: 'tidemop', name: 'Tidemop', biome: 'shore', where: 'the beaches', small: false, size: 1.45, herd: [2, 4], herds: 5, babies: 2, ...TIDE,
    gait: 'own', speed: 0.8, seg: 12, temper: 'calm', swims: true, habits: ['look', 'fluff', 'tilt', 'bow'], flee: { style: 'barrel', way: 'tips over and rolls away like a barrel', at: 0, loud: 6, speed: 5.5, secs: 2.4 },
    voice: { kind: 'own', f: 230, len: 0.7, vol: 0.5 }, call(g, f, L, { osc }) { osc(g, 'triangle', f, f * 1.7, 0, L * 0.4, 0.03, 8, 0.7); osc(g, 'triangle', f * 1.6, f * 1.1, L * 0.42, L * 0.55, 0.06, 12, 0.6); },
    food: ['silverfin'], fight: { level: 2, hp: 190, def: 16, feeds: 2 },
    line: 'Combs its hair with the ebb and ruins it with the flood. Twice a day, every day.', model: tidemop, move: barrel,
    headAt: [0, 0.42, 0.33], tailAt: [0, 0.1, -0.48], wingsAt: [0.17, 0.17, 0.16], shadow: 0.42,
  },
  {
    id: 'lanternwhelk', name: 'Lanternwhelk', biome: 'shore', where: 'the beaches', small: true, size: 1.2, herd: [2, 4], herds: 5, babies: 2, ...TIDE,
    gait: 'glide', speed: 0.22, seg: 16, temper: 'shy', swims: true, habits: ['look', 'stalks', 'graze', 'stalks'], flee: { style: 'lamp', way: 'pulls its head in and puts out its dwamp', at: 2, loud: 8, speed: 0.05, secs: 4 },
    voice: { kind: 'own', f: 520, len: 1.1, vol: 0.35 }, call(g, f, L, { osc }) { osc(g, 'sine', f, f * 1.02, 0, L, 0.01, 5, 0.6); osc(g, 'sine', f * 2.76, f * 2.76, 0, L * 0.5, 0, 7, 0.25); osc(g, 'sine', f * 1.5, f * 1.5, L * 0.35, L * 0.6, 0.01, 5, 0.35); },
    food: ['fen_lotus', 'glowcap'], fight: { level: 2, hp: 150, def: 60, feeds: 2 },
    line: 'Climbs the highest rock at dusk, which takes until dawn, and is very proud of the view.', model: lanternwhelk, move: lamp,
    headAt: [0, 0.2, 0.33], shadow: 0.34, ink: 0.026,
  },
  {
    id: 'paddlequiff', name: 'Paddlequiff', biome: 'shore', where: 'the beaches', small: true, size: 1.2, herd: [4, 7], herds: 5, babies: 3, ...TIDE,
    gait: 'own', speed: 1.9, seg: 5, temper: 'curious', swims: true, habits: ['peck', 'flap', 'look', 'preen'], flee: { style: 'surf', way: 'skims away over the waves, slapping its feet', at: 2, loud: 9, speed: 7.5, secs: 2.8, herd: true },
    voice: { kind: 'own', f: 640, len: 0.42, vol: 0.4 }, call(g, f, L, { osc }) { osc(g, 'square', f, f * 1.35, 0, L * 0.3, 0, 7, 0.22); osc(g, 'square', f * 1.35, f * 0.75, L * 0.36, L * 0.6, 0.05, 17, 0.26); },
    food: ['silverfin', 'pine_nut'], fight: { level: 1, hp: 100, def: 8, feeds: 2 },
    line: 'Chases every wave out and is chased by every wave in. Calls the score a draw.', model: paddlequiff, move: surf,
    headAt: [0, 0.28, 0.08], legsAt: [[0.085, 0.1, 0.01], [-0.085, 0.1, 0.01]], tailAt: [0, 0.27, -0.22], wingsAt: [0.19, 0.29, 0.03], shadow: 0.3, ink: 0.024,
  },
];
