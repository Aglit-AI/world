// Wild land animals, third batch: Tapanda (highland forest), Ibeleon (badlands), Huskibou and Puffermine (snow).
import { tube, mass, plate, ngon, feather, lock, eyes, marks, mark, keep, move, both, leg, hoof, ear, nose, smile, blush, mound, N, PI, TAU } from './parts.js';
import { climb, pretend, canter, porpoise } from './ways.js';

const oval = (x, y, z, r, k = [1, 1, 1]) => (a, b, c) => r - Math.hypot((Math.abs(a) - x) * k[0], (b - y) * k[1], (c - z) * k[2]);

/** A red panda with a woodpecker's crest and chisel of a beak. */
function tapanda(q) {
  const RED = '#c9553a', DARK = '#3f2a3c', CREAM = '#fff2dc', CREST = '#ff4f4a', BEAK = '#ffc25a', MOSS = '#4fa389', far = q < 0.8;
  const body = marks(tube([[0, 0.2, -0.27, 0.11, 0.11, 0.09], [0, 0.24, -0.13, 0.175, 0.165, 0.14], [0, 0.245, 0.06, 0.16, 0.15, 0.135], [0, 0.285, 0.2, 0.115, 0.12, 0.115]], RED, { n: N(q, 17), m: N(q, 20), round: [0.16, 0.12] }), [[(x, y, z) => 0.185 + Math.max(0, z) * 0.5 - y, DARK]]);
  const C = [0, 0.07, 0.03], R = [0.18, 0.145, 0.145];
  const head = marks(mass(C, R, RED, { n: N(q, 18), m: N(q, 24), bend: (x, y, z) => 1 + 0.1 * Math.abs(x) * Math.max(0, -y) }), [[oval(0.062, 0.028, 0.15, 0.075, [0.9, 1.15, 0.8]), CREAM], [oval(0.07, 0.165, 0.11, 0.032, [0.8, 1.2, 0.8]), CREAM], [(x, y, z) => Math.min(0.02 - Math.abs(Math.abs(x) - 0.118 + (y - 0.04) * 0.35), 0.075 - y, z - 0.03), '#8d3531'], blush(0.1, 0.0, 0.15, 0.02)]);
  const beak = marks(tube([[0, 0.05, 0.145, 0.044, 0.036, 0.034], [0, 0.046, 0.21, 0.031, 0.026, 0.024], [0, 0.04, 0.275, 0.019, 0.016, 0.015], [0, 0.036, 0.325, 0.009, 0.01, 0.007]], BEAK, { n: N(q, 11), m: N(q, 12), round: [0.03, 0.05] }), [[(x, y, z, u, v) => 0.004 - Math.abs(y - 0.05 + (z - 0.145) * 0.075), '#b9742c']]);
  head.push(...beak);
  // the crest: four locks swept up and back
  for (const [x, l, a] of [[0, 1, 0], [0.024, 0.85, 0.02], [-0.024, 0.85, -0.02], [0, 0.75, 0]]) head.push(...lock([[x, 0.185, 0.09 - (l < 0.8 ? 0.09 : 0)], [x * 1.4 + a, 0.25 + 0.03 * l, 0.045 - (l < 0.8 ? 0.09 : 0)], [x * 1.9 + a, 0.27 + 0.05 * l, -0.04 * l - (l < 0.8 ? 0.06 : 0)], [x * 2 + a, 0.255 + 0.05 * l, -0.13 * l - (l < 0.8 ? 0.04 : 0)]], 0.052, CREST, { n: N(q, 9), m: N(q, 8), flat: 0.8 }));
  head.push(...both(ear(q, [0.135, 0.155, -0.005], 0.105, 0.062, CREAM, DARK, { rz: -0.72, rx: -0.05, tip: 0.85, end: 0.25 })));
  const e = eyes({ x: 0.086, y: 0.088, z: 0.152, yaw: 0.5, pitch: 0.1, r: 0.041, tall: 1.27, iris: '#2f6e5a', glow: '#8be0a8', lid: '#8d3531', open: 0.93, slant: 0.02 });
  const wing = []; for (let i = 0; i < 4; i++) wing.push(...move(marks(feather(0.21 - i * 0.026, 0.056, i % 2 ? DARK : MOSS, { bend: 0.035, point: 0.4, n: N(q, 6) }), far ? [] : [[(x, y, z, u) => 0.045 - Math.abs(u - 0.5), CREAM], [(x, y, z, u) => 0.04 - Math.abs(u - 0.78), CREAM]]), { x: 0.012, y: -i * 0.033, z: 0.02 + i * 0.022, ry: PI - 0.2, rz: -1.15 }));
  const tail = marks(tube([[0, 0, 0.04, 0.045], [0, -0.01, -0.09, 0.075], [0.01, 0.03, -0.22, 0.092], [0.02, 0.12, -0.33, 0.086], [0.01, 0.22, -0.38, 0.05]], RED, { n: N(q, 18), m: N(q, 13), round: [0.05, 0.12] }), [[(x, y, z, u) => Math.min(Math.sin(u * 34 + 1) - 0.2, 0.86 - u), '#f0a968'], [(x, y, z, u) => u - 0.87, DARK]]);
  return { body, head, face: e.open, lids: e.shut, leg: leg(q, 0.15, DARK, { w: 0.05, paw: 0.058, claw: 0.5, clawColor: BEAK }), wing, tail };
}

/** An ibex with a chameleon's turret eyes, crest and curled tail. It believes that holding still makes it a rock. */
function ibeleon(q) {
  const JADE = '#4fb39a', DEEP = '#2b7a78', SUN = '#ffcf5e', CORAL = '#f0785a', CREAM = '#fdf0cc', HORN = '#a06a55', far = q < 0.8;
  const body = marks(tube([[0, 0.56, -0.33, 0.11, 0.13, 0.12], [0, 0.58, -0.18, 0.17, 0.17, 0.16], [0, 0.57, 0.04, 0.165, 0.16, 0.165], [0, 0.61, 0.2, 0.15, 0.16, 0.16], [0, 0.66, 0.31, 0.1, 0.11, 0.12]], JADE, { n: N(q, 18), m: N(q, 22), round: [0.13, 0.13] }), [
    ...(far ? [] : [[(x, y, z) => Math.min(0.022 - Math.abs(z + 0.17 + (y - 0.6) * 0.35), y - 0.5), SUN], [(x, y, z) => Math.min(0.022 - Math.abs(z - 0.0 + (y - 0.6) * 0.35), y - 0.5), SUN], [(x, y, z) => Math.min(0.022 - Math.abs(z - 0.16 + (y - 0.6) * 0.35), y - 0.5), CORAL]]), [(x, y, z) => 0.485 + Math.max(0, z) * 0.35 - y, CREAM]]);
  // a comb of soft teeth along the back
  for (let i = 0; i < (far ? 5 : 8); i++) { const u = i / (far ? 4 : 7), z = 0.24 - u * 0.52, h = 0.075 - Math.abs(u - 0.35) * 0.05; body.push(...tube([[0, 0.72 - (u > 0.8 ? 0.025 : 0), z, 0.018, 0.042], [0, 0.735 + h * 0.6, z - 0.015, 0.013, 0.027], [0, 0.735 + h, z - 0.04, 0.003, 0.004]], CORAL, { n: 5, m: 7, round: [0, 0.05] })); }
  const head = tube([[0, -0.1, -0.1, 0.1, 0.115], [0, 0.02, -0.02, 0.078, 0.09], [0, 0.15, 0.03, 0.075, 0.08]], JADE, { n: N(q, 9), m: N(q, 14), round: [0.06, 0.06] });
  head.push(...marks(tube([[0, 0.24, -0.06, 0.09, 0.09], [0, 0.23, 0.04, 0.13, 0.115, 0.1], [0, 0.2, 0.15, 0.095, 0.075, 0.075], [0, 0.175, 0.24, 0.07, 0.056, 0.055], [0, 0.17, 0.28, 0.058, 0.046, 0.045]], JADE, { n: N(q, 17), m: N(q, 20), round: [0.14, 0.14] }), [[(x, y, z) => 0.172 - y + Math.max(0, 0.1 - z) * 0.2 - Math.max(0, -z) , CREAM], blush(0.098, 0.178, 0.12, 0.022, CORAL)]));
  if (!far) head.push(...both(mass([0.026, 0.202, 0.268], [0.008, 0.006, 0.006], DEEP, { n: 5, m: 6 })));
  // horns: two long back-swept curves with raised rings
  const horn = []; const H = [[0.05, 0.31, -0.01], [0.075, 0.45, -0.05], [0.1, 0.54, -0.17], [0.12, 0.53, -0.31], [0.13, 0.45, -0.39]];
  horn.push(...marks(tube(H.map((p, i) => [...p, [0.038, 0.036, 0.029, 0.02, 0.005][i], [0.05, 0.047, 0.037, 0.024, 0.005][i]]), HORN, { n: N(q, 18), m: N(q, 10), round: [0.02, 0.02] }), far ? [] : [[(x, y, z, u) => Math.min(Math.sin(u * 52) - 0.45, 0.85 - u), SUN]])); head.push(...both(horn));
  head.push(...both(ear(q, [0.105, 0.26, -0.03], 0.12, 0.042, DEEP, CORAL, { rz: -1.45, rx: -0.2, tip: 0.85, end: 0.1 })));
  // turret eyes standing out from the sides
  head.push(...both(marks(mass([0.104, 0.248, 0.08], [0.066, 0.068, 0.066], SUN, { n: N(q, 11), m: N(q, 14) }), [])));
  const e = eyes({ x: 0.142, y: 0.253, z: 0.124, yaw: 0.72, pitch: 0.05, r: 0.047, tall: 1.12, iris: '#c24e34', glow: '#ffb64a', lid: DEEP, open: 0.86, slant: 0.0 });
  // tail: a spiral
  const T = [[0, 0.03, 0.05, 0.055], [0, 0.05, -0.07, 0.048]]; for (let i = 0; i <= 10; i++) { const a = PI / 2 - i * 0.78, r = 0.165 - i * 0.0135; T.push([i * 0.005, -0.09 + r * Math.sin(a), -0.17 - r * Math.cos(a), 0.041 - i * 0.0028]); }
  const tail = marks(tube(T, JADE, { n: N(q, 34), m: N(q, 9), round: [0.03, 0.03] }), far ? [] : [[(x, y, z, u) => Math.sin(u * 46) - 0.6, SUN]]);
  // what it takes itself for: a boulder, badly done, with a pair of horns
  const extra = marks(mass([0, 0.24, 0], [0.42, 0.42, 0.48], '#9a5a50', { n: N(q, 9), m: N(q, 11), bend: (x, y, z) => 1 + 0.09 * Math.sin(x * 7 + 1) * Math.sin(y * 6 + 2) + 0.06 * Math.sin(z * 8) }), [[(x, y, z) => y - 0.5 + Math.sin(x * 12) * 0.03, '#d98a5c'], [oval(0.13, 0.4, 0.42, 0.034), SUN]]);
  extra.push(...move(both(horn), { y: 0.16, z: 0.12, s: 1.1 }));
  return { body, head, face: e.open, lids: e.shut, leg: hoof(q, 0.48, 0.034, DEEP, '#5b3a44', null), tail, extra: keep(extra, (x, y) => y + 0.01) };
}

/** A husky under a caribou's velvet antlers: the sled team and the reindeer in one, pulling nothing at all, very proudly. */
function huskibou(q) {
  const STEEL = '#5f7198', NIGHT = '#3d4a70', WHITE = '#fbfcff', VELVET = '#a8705a', TIP = '#ffe2bd', far = q < 0.8;
  const body = marks(tube([[0, 0.62, -0.42, 0.12, 0.13, 0.12], [0, 0.64, -0.26, 0.185, 0.18, 0.17], [0, 0.63, 0.02, 0.185, 0.175, 0.18], [0, 0.67, 0.24, 0.205, 0.2, 0.21], [0, 0.72, 0.4, 0.14, 0.15, 0.16]], STEEL, { n: N(q, 18), m: N(q, 20), round: [0.13, 0.13] }), [[(x, y, z) => 0.55 + Math.max(0, z) * 0.55 - y, WHITE], [(x, y, z) => y - 0.77 + Math.sin(z * 14) * 0.012, NIGHT]]);
  // a thick ruff
  for (let i = 0; i < (far ? 9 : 13); i++) { const a = i / (far ? 9 : 13) * TAU, s = Math.sin(a), c = Math.cos(a); body.push(...lock([[s * 0.13, 0.78 + c * 0.12, 0.36 + c * -0.04], [s * 0.21, 0.74 + c * 0.17, 0.32 - c * 0.05], [s * 0.225, 0.66 + c * 0.165, 0.25 - c * 0.05], [s * 0.2, 0.57 + c * 0.17, 0.2 - c * 0.05]], 0.092, c > 0.3 ? STEEL : WHITE, { n: N(q, 7), m: N(q, 7), flat: 0.55, side: [c, -s, 0] })); }
  const C = [0, 0.14, 0.08], R = [0.185, 0.16, 0.16];
  const head = tube([[0, -0.1, -0.08, 0.12, 0.13], [0, 0.06, 0.02, 0.11, 0.115]], STEEL, { n: N(q, 7), m: N(q, 13), round: [0.1, 0.1] });
  head.push(...marks(mass(C, R, STEEL, { n: N(q, 18), m: N(q, 24), bend: (x, y, z) => 1 + 0.1 * Math.abs(x) * Math.max(0, -y) }), [[oval(0.07, 0.115, 0.19, 0.092, [0.85, 1, 0.75]), WHITE], [oval(0.066, 0.215, 0.18, 0.026, [0.8, 1, 0.8]), WHITE], blush(0.122, 0.09, 0.19, 0.024)]));
  head.push(...marks(tube([[0, 0.115, 0.17, 0.076, 0.062], [0, 0.103, 0.255, 0.055, 0.046], [0, 0.102, 0.305, 0.044, 0.038]], WHITE, { n: N(q, 10), m: N(q, 14), round: [0.03, 0.24] }), []), ...nose(q, [0, 0.13, 0.31], 0.026, '#2b2a44'), ...smile(q, 0.086, 0.31, 0.034, NIGHT));
  head.push(...both(ear(q, [0.115, 0.235, 0.03], 0.13, 0.058, NIGHT, '#f3b2b0', { rz: -0.42, rx: -0.08, tip: 0.66, end: 0.05 })));
  // antlers: one beam back and up, a brow tine, two tines, a paddle at the end; all round and furry
  const beam = [...tube([[0.05, 0.27, 0.04, 0.026], [0.12, 0.39, -0.02, 0.025], [0.21, 0.5, -0.05, 0.023], [0.24, 0.62, 0.0, 0.021]], VELVET, { n: N(q, 11), m: N(q, 9), round: [0.03, 0.08] }), ...tube([[0.075, 0.33, 0.02, 0.019], [0.085, 0.37, 0.1, 0.019], [0.08, 0.43, 0.15, 0.021]], VELVET, { n: N(q, 7), m: N(q, 8), round: [0.04, 0.2] }),
    ...tube([[0.2, 0.49, -0.05, 0.018], [0.28, 0.53, -0.04, 0.018], [0.33, 0.6, -0.01, 0.02]], VELVET, { n: N(q, 7), m: N(q, 8), round: [0.04, 0.2] }), ...tube([[0.235, 0.58, -0.02, 0.02], [0.2, 0.66, 0.02, 0.026], [0.17, 0.72, 0.06, 0.022]], VELVET, { n: N(q, 7), m: N(q, 8), round: [0.04, 0.2] }), ...tube([[0.24, 0.6, 0, 0.02], [0.27, 0.69, 0.03, 0.026], [0.27, 0.76, 0.07, 0.022]], VELVET, { n: N(q, 7), m: N(q, 8), round: [0.04, 0.2] })];
  head.push(...both(marks(beam, [[(x, y, z) => Math.max(y - 0.665, 0.032 - Math.hypot(x - 0.33, y - 0.6, z + 0.01), 0.032 - Math.hypot(x - 0.08, y - 0.43, z - 0.15)), TIP]])));
  const e = eyes({ x: 0.086, y: 0.172, z: 0.226, yaw: 0.5, pitch: 0.08, r: 0.047, tall: 1.2, iris: '#3a86d8', glow: '#b4f0ff', lid: NIGHT, open: 0.86, slant: 0.1 });
  const tail = mark(tube([[0, 0, 0.05, 0.05], [0, 0.08, -0.07, 0.078], [0, 0.22, -0.09, 0.092], [0, 0.33, 0.0, 0.082], [0, 0.34, 0.1, 0.035]], STEEL, { n: N(q, 14), m: N(q, 12), round: [0.05, 0.1] }), (x, y, z, u, v) => Math.max(u - 0.8, v * -1 - 0.25), WHITE);
  const foot = leg(q, 0.52, STEEL, { w: 0.058, foot: WHITE, sock: 0.42, paw: 0.07 });
  return { body, head, face: e.open, lids: e.shut, leg: foot, tail };
}

/** A white weasel with a puffin's painted beak and orange feet; it swims through snow as others do through water. */
function puffermine(q) {
  const WHITE = '#fbfaff', SHADOW = '#cfd6ee', NIGHT = '#35395f', ORANGE = '#ff8a3c', BLUE = '#5a7fc4', SUN = '#ffd35c', far = q < 0.8;
  const body = marks(tube([[0, 0.17, -0.32, 0.07, 0.075], [0, 0.21, -0.2, 0.108, 0.115, 0.095], [0, 0.235, -0.03, 0.098, 0.1, 0.09], [0, 0.24, 0.12, 0.112, 0.112, 0.1], [0, 0.3, 0.22, 0.092, 0.1]], WHITE, { n: N(q, 18), m: N(q, 18), round: [0.13, 0.12] }), [[(x, y, z) => Math.min(y - 0.265 - Math.max(0, z) * 0.2, 0.2 - z), NIGHT], [(x, y, z) => 0.155 - y, SHADOW]]);
  const C = [0, 0.055, 0.04], R = [0.142, 0.13, 0.13];
  const head = marks(mass(C, R, NIGHT, { n: N(q, 18), m: N(q, 24), bend: (x, y, z) => 1 + 0.08 * Math.abs(x) * Math.max(0, -y) }), [[(x, y, z) => Math.min(0.105 - Math.hypot((Math.abs(x) - 0.092) * 0.9, (y - 0.05) * 0.95, (z - 0.1) * 0.75), 1), WHITE], blush(0.108, 0.012, 0.125, 0.024)]);
  // the beak: tall, thin, in bands
  head.push(...marks(tube([[0, 0.052, 0.14, 0.038, 0.056, 0.05], [0, 0.056, 0.19, 0.033, 0.055, 0.047], [0, 0.044, 0.245, 0.022, 0.038, 0.032], [0, 0.022, 0.282, 0.009, 0.014, 0.01]], ORANGE, { n: N(q, 16), m: N(q, 13), round: [0.03, 0.05] }), [[(x, y, z) => 0.172 - z, BLUE], [(x, y, z) => 0.0085 - Math.abs(z - 0.177), SUN], ...(far ? [] : [[(x, y, z) => Math.min(0.0045 - Math.abs(z - 0.222), 1), SUN]])]));
  head.push(...both(ear(q, [0.092, 0.148, 0.0], 0.062, 0.046, NIGHT, '#f7a9b2', { rz: -0.6, tip: 0.95, end: 0.6 })));
  const e = eyes({ x: 0.079, y: 0.078, z: 0.147, yaw: 0.56, pitch: 0.1, r: 0.039, tall: 1.26, iris: '#c2502e', glow: '#ffb03f', lid: SHADOW, open: 0.92, slant: -0.12 });
  const wing = []; for (let i = 0; i < 3; i++) wing.push(...move(mark(feather(0.19 - i * 0.03, 0.05, i % 2 ? BLUE : NIGHT, { bend: 0.03, point: 0.35, n: N(q, 6) }), (x, y, z, u) => u - 0.84, WHITE), { x: 0.01, y: -i * 0.026, z: 0.02 + i * 0.02, ry: PI - 0.18, rz: -1.1 }));
  const tail = mark(tube([[0, 0, 0.04, 0.042], [0, 0.005, -0.08, 0.046], [0, 0.05, -0.2, 0.05], [0, 0.13, -0.29, 0.043], [0, 0.19, -0.33, 0.012]], WHITE, { n: N(q, 13), m: N(q, 11), round: [0.05, 0.08] }), (x, y, z, u) => u - 0.6, NIGHT);
  const foot = [...tube([[0, 0.02, 0, 0.044], [0, -0.05, 0, 0.032], [0, -0.115, 0.004, 0.022]], WHITE, { n: N(q, 7), m: N(q, 9), round: [0.14, 0.04] }), ...move(plate([[-0.018, -0.025], [0.018, -0.025], [0.052, 0.062], [0.026, 0.056], [0, 0.08], [-0.026, 0.056], [-0.052, 0.062]], ORANGE, { t: 0.018, dome: 0.008, bevel: 0.86, rim: '#d9622a' }), { y: -0.127, z: 0.01 })];
  return { body, head, face: e.open, lids: e.shut, leg: foot, wing, tail, extra: mound(q, 0.24, 0.15, '#f4f7ff', '#d6e0f6') };
}

const four = (x, y, z, back = z) => [[x, y, z], [-x, y, z], [x, y, -back], [-x, y, -back]];
export const THIRD = [
  {
    id: 'tapanda', name: 'Tapanda', biome: 'highlands', small: true, size: 1.4, herd: [2, 3], herds: 4, babies: 1,
    gait: 'plod', speed: 0.9, seg: 11, temper: 'curious', habits: ['peck', 'groom', 'tilt', 'peck'], flee: { style: 'climb', way: 'scrambles up the nearest trunk and drums a complaint', at: 3, loud: 9, speed: 6, secs: 4.5 },
    voice: { kind: 'rattle', f: 330, len: 0.6, vol: 0.4 }, food: ['pine_nut', 'sunberry'], fight: { level: 2, hp: 120, def: 10, feeds: 2 },
    drop: { id: 'drum_splinter', name: 'Drum Splinter', icon: 'scale', tint: '#a8744a', trim: '#ffc25a', good: 'forge', desc: 'Wood tapped so evenly that it rings. Every Tapanda has its own tune and will not take requests.' },
    rare: { id: 'crest_ember', name: 'Crest Ember', icon: 'feather', tint: '#ff4f4a', trim: '#ffc25a', good: 'potion', desc: 'A scarlet crest feather. Stands up by itself when it hears good drumming.' },
    line: 'Knocks before entering. Knocks after entering, too.', model: tapanda, move: climb,
    headAt: [0, 0.33, 0.24], legsAt: four(0.095, 0.15, 0.14, 0.16), tailAt: [0, 0.22, -0.29], wingsAt: [0.145, 0.32, 0.06], shadow: 0.3, ink: 0.025,
  },
  {
    id: 'ibeleon', name: 'Ibeleon', biome: 'badlands', small: false, size: 1.3, herd: [2, 4], herds: 4, babies: 1,
    gait: 'trot', speed: 0.7, seg: 12, temper: 'shy', habits: ['look', 'graze', 'tilt', 'look'], flee: { style: 'pretend', way: 'holds still and pretends to be a rock with horns', at: 4, loud: 10, speed: 0, secs: 5 },
    voice: { kind: 'bleat', f: 240, len: 0.6, vol: 0.45 }, food: ['ashpepper', 'emberroot'], fight: { level: 4, hp: 190, def: 22, feeds: 2, butt: 48 },
    drop: { id: 'hue_scale', name: 'Hue Scale', icon: 'scale', tint: '#4fb39a', trim: '#f0785a', good: 'potion', desc: 'Jade on Monday, coral on Tuesday. Nobody has seen it change.' },
    rare: { id: 'spiral_tip', name: 'Spiral Tip', icon: 'horn', tint: '#a06a55', trim: '#ffcf5e', good: 'forge', desc: 'The outermost ring of an Ibeleon\'s horn, wound so tightly that it hums.' },
    line: 'Has never been noticed while pretending to be a rock. Ask it.', model: ibeleon, move: pretend,
    headAt: [0, 0.72, 0.32], legsAt: four(0.095, 0.48, 0.2, 0.22), tailAt: [0, 0.58, -0.34], shadow: 0.42, ink: 0.027,
  },
  {
    id: 'huskibou', name: 'Huskibou', biome: 'peak', small: false, size: 1.35, herd: [5, 7], herds: 3, babies: 2,
    gait: 'trot', speed: 1.6, seg: 10, temper: 'curious', habits: ['look', 'wiggle', 'bow', 'tilt'], flee: { style: 'canter', way: 'the team sets off as if somebody had called a race', at: 0, loud: 7, speed: 8.5, secs: 2.8, herd: true },
    voice: { kind: 'hoot', f: 270, len: 1.1, vol: 0.5 }, food: ['snowpear', 'frostmint'], fight: { level: 5, hp: 200, def: 16, feeds: 2, butt: 50 },
    drop: { id: 'velvet_curl', name: 'Velvet Curl', icon: 'wool', tint: '#a8705a', trim: '#ffe2bd', good: 'forge', desc: 'Soft brown velvet, rubbed off on a pine. Smells of races.' },
    rare: { id: 'team_bell', name: 'Trail Antler', icon: 'horn', tint: '#a8705a', trim: '#ffe2bd', good: 'forge', desc: 'A shed antler tip. When one is tapped, every Huskibou in earshot looks for its place in the line.' },
    line: 'Born in harness order. Pulls anything: sleds, sleeves, conversations.', model: huskibou, move: canter,
    headAt: [0, 0.82, 0.38], legsAt: four(0.115, 0.52, 0.26, 0.28), tailAt: [0, 0.68, -0.42], shadow: 0.48, ink: 0.028,
  },
  {
    id: 'puffermine', name: 'Puffermine', biome: 'peak', small: true, size: 1.45, herd: [3, 5], herds: 4, babies: 2,
    gait: 'trot', speed: 1.5, seg: 7, temper: 'curious', swims: true, habits: ['tilt', 'pounce', 'flap', 'look'], flee: { style: 'porpoise', way: 'dives into the snow and leaps along under it', at: 3, loud: 9, speed: 5.5, secs: 3.4 },
    voice: { kind: 'honk', f: 430, len: 0.26, vol: 0.35 }, food: ['silverfin', 'snowpear'], fight: { level: 4, hp: 100, def: 8, feeds: 1 },
    drop: { id: 'snow_bristle', name: 'Snow Bristle', icon: 'feather', tint: '#fbfaff', trim: '#35395f', good: 'forge', desc: 'White to the root, black at the tip. Artists trade a whole lunch for one.' },
    rare: { id: 'painted_band', name: 'Painted Band', icon: 'shell', tint: '#ff8a3c', trim: '#5a7fc4', good: 'potion', desc: 'A bright band of beak, outgrown each autumn. No two are painted alike.' },
    line: 'Can hold eleven fish in its beak and still tell you all about it.', model: puffermine, move: porpoise,
    headAt: [0, 0.35, 0.22], legsAt: four(0.07, 0.135, 0.13, 0.18), tailAt: [0, 0.17, -0.32], wingsAt: [0.1, 0.29, 0.08], shadow: 0.28, ink: 0.023,
  },
];
