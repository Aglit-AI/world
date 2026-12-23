// Wild land animals, first batch: Quillbrock, Kitemarten, Quaglet (highland forest) and Shagtusk (snow).
import { tube, mass, feather, lock, eyes, marks, mark, move, stand, norm, both, leg, hoof, ear, nose, smile, blush, mound, N, PI, TAU } from './parts.js';
import { burrow, soar, trundle, sway } from './ways.js';

/** Badger's striped mask and strong digging paws under a hedgehog's coat of quills. */
function quillbrock(q) {
  const SLATE = '#5d6a86', DEEP = '#37415c', CREAM = '#fff3df', QUILL = '#e8b866', TIP = '#fff0cf', far = q < 0.8;
  const body = marks(tube([[0, 0.25, -0.36, 0.11, 0.1, 0.09], [0, 0.29, -0.2, 0.235, 0.2, 0.15], [0, 0.29, 0.04, 0.25, 0.21, 0.16], [0, 0.29, 0.24, 0.18, 0.16, 0.13], [0, 0.3, 0.34, 0.12, 0.11, 0.1]], SLATE, { n: N(q, 16), m: N(q, 18), round: [0.14, 0.1] }), [[(x, y, z) => 0.2 - y, DEEP]]);
  // the coat: rows of thick quills lying back, honey with pale tips
  const rows = far ? 5 : 7;
  for (let r = 0; r < rows; r++) {
    const u = r / (rows - 1), z = 0.22 - u * 0.5, w = Math.sqrt(Math.max(0.2, 1 - ((z + 0.05) / 0.4) ** 2)), n = (far ? 5 : 7) - (r % 2);
    for (let i = 0; i < n; i++) {
      const a = (i - (n - 1) / 2) / ((n - 1) / 2) * 1.3, d = [Math.sin(a), Math.cos(a)], at = [d[0] * 0.235 * w, 0.3 + d[1] * 0.19 * w, z], len = 0.17 + 0.05 * Math.sin(u * PI) - Math.abs(a) * 0.03;
      const s = mark(tube([[0, 0, 0, 0.036], [0, len * 0.5, -len * 0.18, 0.027], [0, len, -len * 0.55, 0.004]], QUILL, { n: far ? 3 : 4, m: far ? 4 : 6, round: [0, 0] }), (x, y, zz, uu) => uu - 0.62, TIP);
      body.push(...stand(s, at, norm([d[0], d[1], -0.45]), [0, 0, 1], -0.02));
    }
  }
  // ---- a long, gentle face: cream with one dark band through each eye
  const skull = tube([[0, 0.02, -0.08, 0.12, 0.12], [0, 0.045, 0.03, 0.155, 0.135], [0, 0.02, 0.14, 0.115, 0.1, 0.085], [0, -0.012, 0.225, 0.062, 0.055, 0.052], [0, -0.018, 0.27, 0.05, 0.046, 0.042]], CREAM, { n: N(q, 18), m: N(q, 20), round: [0.12, 0.1] });
  const head = marks(skull, [[(x, y, z) => 0.056 - Math.abs(Math.abs(x) - 0.092 + (z - 0.1) * 0.12) - Math.max(0, z - 0.19) * 1.4 - Math.max(0, -y - 0.01) * 1.6, DEEP], [(x, y, z) => -0.075 - z, SLATE], blush(0.105, -0.03, 0.12, 0.028)]);
  head.push(...nose(q, [0, -0.002, 0.29], 0.03, '#2b2038'), ...smile(q, -0.045, 0.268, 0.034, DEEP));
  head.push(...both(ear(q, [0.105, 0.115, -0.015], 0.075, 0.046, DEEP, '#f7b9ae', { rz: -0.6, rx: -0.15, tip: 0.95, end: 0.6 })));
  const e = eyes({ x: 0.092, y: 0.078, z: 0.14, yaw: 0.72, pitch: 0.24, r: 0.045, tall: 1.25, iris: '#a8641c', glow: '#ffd064', lid: DEEP, open: 0.94, slant: -0.12 });
  const foot = leg(q, 0.17, DEEP, { w: 0.052, paw: 0.066, claw: 0.75, clawColor: CREAM });
  const tail = mark(tube([[0, 0, 0.03, 0.055], [0, 0.03, -0.06, 0.062], [0, 0.07, -0.14, 0.012]], SLATE, { n: N(q, 7), m: N(q, 9), round: [0.1, 0.05] }), (x, y, z, u) => u - 0.6, CREAM);
  return { body, head, face: e.open, lids: e.shut, leg: foot, tail, extra: mound(q, 0.32, 0.17, '#8a6647', '#a98560') };
}

/** Pine marten with a kite's forked tail; a skin of feathers from wrist to ankle opens when it leaps. */
function kitemarten(q) {
  const FUR = '#a65a34', DARK = '#5b3230', BIB = '#ffd58a', SAIL = '#e98a4a', PALE = '#fff0d6', far = q < 0.8;
  const body = marks(tube([[0, 0.25, -0.28, 0.07, 0.075], [0, 0.275, -0.16, 0.112, 0.115, 0.1], [0, 0.265, 0.02, 0.1, 0.1], [0, 0.285, 0.17, 0.107, 0.11, 0.1], [0, 0.33, 0.25, 0.082, 0.09]], FUR, { n: N(q, 16), m: N(q, 16), round: [0.12, 0.12] }), [[(x, y, z) => Math.min(z - 0.06, 0.29 + (z - 0.06) * 0.35 - y), BIB]]);
  const head = marks(mass([0, 0.05, 0.045], [0.135, 0.12, 0.125], FUR, { n: N(q, 16), m: N(q, 20), bend: (x, y, z) => 1 + 0.1 * Math.abs(x) * Math.max(0, -y) }), [[(x, y, z) => 0.07 - Math.hypot((Math.abs(x) - 0.05) * 0.9, (y - 0.0) * 1.1, (z - 0.13) * 0.8), PALE], blush(0.095, 0.012, 0.115, 0.022)]);
  head.push(...marks(tube([[0, 0.022, 0.1, 0.064, 0.055], [0, 0.016, 0.165, 0.045, 0.04], [0, 0.014, 0.195, 0.033, 0.03]], PALE, { n: N(q, 8), m: N(q, 12), round: [0.05, 0.25] }), []), ...nose(q, [0, 0.036, 0.197], 0.02, '#3a2230'), ...smile(q, 0.004, 0.194, 0.026, DARK));
  head.push(...both(ear(q, [0.082, 0.125, 0.005], 0.115, 0.062, DARK, BIB, { rz: -0.42, rx: -0.1, tip: 0.95, end: 0.5 })));
  const e = eyes({ x: 0.069, y: 0.078, z: 0.143, yaw: 0.5, pitch: 0.12, r: 0.037, tall: 1.28, iris: '#7a3f1c', glow: '#ffb14a', lid: DARK, open: 0.93, slant: 0.06 });
  // ---- the sail: fingers of feather fanned from the shoulder down the flank, pale at the edge (drawn open; ways.js folds it)
  const wing = []; const k = far ? 5 : 7;
  for (let i = 0; i < k; i++) { const u = i / (k - 1), a = 1.2 + u * 1.55; wing.push(...move(marks(feather(0.4 - u * 0.12, 0.075, i % 2 ? SAIL : FUR, { bend: 0.03, point: 0.2, n: N(q, 7), t: 0.012 }), [[(x, y, z, uu) => uu - 0.8, PALE], [(x, y, z, uu) => 0.05 - Math.abs(uu - 0.6), DARK]]), { ry: a, z: 0.03 - u * 0.2, y: -u * 0.012, rz: 0 })); }
  // ---- tail: a furry root opening into the kite's fork
  const tail = tube([[0, 0, 0.03, 0.05], [0, 0.03, -0.08, 0.062], [0, 0.075, -0.2, 0.045]], FUR, { n: N(q, 8), m: N(q, 10), round: [0.08, 0.1] });
  for (const [a, l, c] of [[0.42, 0.34, DARK], [0.2, 0.27, SAIL], [0, 0.2, BIB]]) for (const s of a ? [1, -1] : [1]) tail.push(...move(mark(feather(l, 0.056, c, { bend: -0.05 - 0.03 * a, point: 0.25, n: N(q, 7), t: 0.014 }), (x, y, z, u) => u - 0.86, PALE), { ry: PI + a * s, rx: 0.32, y: 0.06, z: -0.15 }));
  return { body, head, face: e.open, lids: e.shut, leg: leg(q, 0.2, FUR, { w: 0.034, foot: DARK, sock: 0.55, paw: 0.041 }), wing, tail };
}

/** Piglet and quail in one round, striped bundle: a snout, a topknot plume, and the whole family in a row behind it. */
function quaglet(q) {
  const ROSE = '#f29a8e', STRIPE = '#fff0cf', BROWN = '#96514a', SNOUT = '#ff7f86', BLUE = '#4d6fa8', far = q < 0.8;
  const body = marks(mass([0, 0.255, -0.02], [0.215, 0.2, 0.245], BROWN, { n: N(q, 18), m: N(q, 22), bend: (x, y, z) => 1 + 0.06 * Math.max(0, -y) + 0.05 * Math.max(0, -z) }), [
    [(x, y, z) => 0.021 - Math.abs(Math.abs(x) - 0.055 - (y - 0.4) * -0.12), STRIPE], [(x, y, z) => 0.02 - Math.abs(Math.abs(x) - 0.145 - (y - 0.33) * -0.3), STRIPE],
    [(x, y, z) => 0.19 + Math.max(0, z) * 0.75 - y, ROSE]]);
  const head = marks(mass([0, 0.045, 0.05], [0.158, 0.142, 0.14], ROSE, { n: N(q, 16), m: N(q, 20), bend: (x, y, z) => 1 + 0.1 * Math.abs(x) * Math.max(0, -y) }), [[(x, y, z) => Math.min(y - 0.1 + Math.abs(x) * 0.35, 0.14 - z), BROWN], blush(0.115, 0.002, 0.13, 0.027, '#ff6f86')]);
  head.push(...marks(tube([[0, 0.022, 0.15, 0.066, 0.052], [0, 0.02, 0.2, 0.06, 0.047], [0, 0.02, 0.226, 0.063, 0.05]], SNOUT, { n: N(q, 9), m: N(q, 14), round: [0.03, 0.1] }), []));
  if (!far) head.push(...both(mass([0.023, 0.024, 0.224], [0.011, 0.017, 0.007], '#a8414e', { n: 5, m: 7 })));
  head.push(...both(ear(q, [0.112, 0.128, 0.03], 0.1, 0.055, BROWN, SNOUT, { rz: -0.75, rx: 0.6, tip: 0.9, end: 0.1 })));
  // topknot: three round plumes leaning forward on thin stalks
  for (const [x, l, c] of [[0, 1, BLUE], [0.035, 0.8, STRIPE], [-0.035, 0.8, STRIPE]]) head.push(...tube([[x * 0.4, 0.17, 0.03, 0.009], [x, 0.17 + 0.09 * l, 0.03, 0.011], [x * 1.5, 0.17 + 0.155 * l, 0.075, 0.034], [x * 1.8, 0.17 + 0.155 * l, 0.125 * l + 0.01, 0.026]], c, { n: N(q, 9), m: N(q, 8), round: [0.02, 0.18] }));
  const e = eyes({ x: 0.082, y: 0.07, z: 0.161, yaw: 0.5, pitch: 0.12, r: 0.037, tall: 1.28, iris: '#2f4a86', glow: '#7fb6ff', lid: ROSE, open: 0.94, slant: -0.08 });
  const wing = []; for (let i = 0; i < 3; i++) wing.push(...move(mark(feather(0.17 - i * 0.025, 0.055, i % 2 ? BROWN : BLUE, { bend: 0.03, point: 0.35, n: N(q, 6) }), (x, y, z, u) => u - 0.76, STRIPE), { x: 0.012 + i * 0.004, y: -i * 0.034, z: 0.03 + i * 0.02, ry: PI - 0.22, rz: -1.2 }));
  const tail = []; for (let i = 0; i < 3; i++) tail.push(...move(feather(0.13, 0.042, i === 1 ? BLUE : BROWN, { bend: -0.03, point: 0.3, n: N(q, 5) }), { ry: PI + (i - 1) * 0.42, rx: 0.75 }));
  return { body, head, face: e.open, lids: e.shut, leg: hoof(q, 0.12, 0.028, SNOUT, '#7a3a46'), wing, tail };
}

/** A hill of a yak behind a walrus's tusks and whiskers. */
function shagtusk(q) {
  const WOOL = '#7f8fc0', SHADE = '#56649a', FROST = '#e9f1ff', MUZZLE = '#ffd9c4', IVORY = '#fff6dc', HORN = '#c98f5e', far = q < 0.8;
  const body = marks(tube([[0, 0.94, -0.86, 0.26, 0.3, 0.3], [0, 0.98, -0.6, 0.5, 0.42, 0.44], [0, 1.02, -0.08, 0.57, 0.5, 0.5], [0, 1.12, 0.36, 0.52, 0.55, 0.5], [0, 1.08, 0.7, 0.32, 0.38, 0.36]], WOOL, { n: N(q, 20), m: N(q, 22), round: [0.14, 0.14] }), [[(x, y, z) => y - 1.36 + Math.sin(z * 9 + x * 5) * 0.035 - Math.max(0, z) * 0.12, FROST]]);
  // the skirt: two rows of heavy locks nearly to the ground, the lower one dark
  for (const [row, n, y0, len, col, out] of [[0, far ? 11 : 16, 0.8, 0.52, SHADE, 0.97], [1, far ? 10 : 15, 1.0, 0.44, WOOL, 1.05]]) for (let i = 0; i < n; i++) {
    const a = (i + row * 0.5) / n * TAU, sx = Math.sin(a), cz = Math.cos(a), x = sx * 0.5 * out, z = -0.08 + cz * 0.72 * out, L = len * (1 + 0.12 * Math.sin(i * 2.3)), w = 0.17;
    body.push(...lock([[x * 0.9, y0 + 0.08, z * 0.95], [x * 1.06, y0 - L * 0.35, z * 1.03], [x * 1.08, y0 - L * 0.72, z * 1.04], [x * 1.0 + 0.03 * cz, y0 - L, z * 1.0 - 0.05 * sx]], w, col, { n: N(q, 6), m: N(q, 6), flat: 0.55, side: [cz, 0, -sx] }));
  }
  // ---- head: broad and low, a pale pillow of a muzzle, tusks, whiskers, a fringe over the brow
  const head = marks(mass([0, 0, 0.1], [0.3, 0.29, 0.3], WOOL, { n: N(q, 16), m: N(q, 20) }), [blush(0.225, -0.05, 0.26, 0.055, '#f29fb0')]);
  head.push(...both(mass([0.1, -0.12, 0.35], [0.155, 0.13, 0.15], MUZZLE, { n: N(q, 12), m: N(q, 14) })), ...mass([0, -0.2, 0.3], [0.13, 0.09, 0.13], MUZZLE, { n: N(q, 8), m: N(q, 10) }), ...nose(q, [0, -0.025, 0.475], 0.058, '#3a3050'));
  head.push(...both(tube([[0.105, -0.16, 0.41, 0.045], [0.118, -0.33, 0.45, 0.041], [0.112, -0.5, 0.42, 0.028], [0.1, -0.58, 0.38, 0.004]], IVORY, { n: N(q, 9), m: N(q, 10), round: [0.02, 0.02] })));
  if (!far) for (const [x, y] of [[0.14, -0.08], [0.19, -0.12], [0.16, -0.17]]) head.push(...both(mass([x, y, 0.485 - (x - 0.1) * 0.7], [0.014, 0.014, 0.01], '#b98078', { n: 5, m: 6 })));
  head.push(...both(marks(tube([[0.21, 0.17, 0.03, 0.075], [0.38, 0.2, 0.05, 0.068], [0.5, 0.32, 0.09, 0.048], [0.49, 0.47, 0.13, 0.006]], HORN, { n: N(q, 11), m: N(q, 10), round: [0.02, 0.02], side: [0, 0, 1] }), [[(x, y, z, u) => u - 0.68, IVORY]])));
  head.push(...both(ear(q, [0.25, 0.09, 0.0], 0.2, 0.085, SHADE, MUZZLE, { rz: -1.85, rx: 0.1, tip: 0.85, end: 0.2 })));
  for (const [x, l, c, d] of [[0, 1, FROST, 0.02], [0.085, 0.9, WOOL, 0], [-0.085, 0.9, WOOL, 0], [0.16, 0.72, FROST, -0.02], [-0.16, 0.72, FROST, -0.02]]) head.push(...lock([[x * 0.7, 0.25, 0.02], [x, 0.31, 0.17], [x * 1.12, 0.24, 0.33 + d], [x * 1.2, 0.24 - 0.13 * l, 0.385 + d]], 0.085, c, { n: N(q, 8), m: N(q, 8), flat: 0.5 }));
  const e = eyes({ x: 0.165, y: 0.052, z: 0.342, yaw: 0.55, pitch: 0.05, r: 0.076, tall: 1.2, iris: '#3d4a92', glow: '#8fd0ff', lid: SHADE, open: 0.8, slant: -0.18 });
  const foot = leg(q, 0.62, SHADE, { w: 0.13, foot: '#4a4468', paw: 0.165, sock: 0.86, toes: 0 });
  const tail = [...tube([[0, 0.05, 0.05, 0.06], [0, -0.05, -0.1, 0.05], [0, -0.25, -0.15, 0.045]], WOOL, { n: N(q, 7), m: N(q, 8) }), ...lock([[0, -0.2, -0.14], [0, -0.32, -0.17], [0.01, -0.45, -0.16], [0.02, -0.58, -0.11]], 0.1, FROST, { n: N(q, 7), m: N(q, 8), flat: 0.9 })];
  return { body, head, face: e.open, lids: e.shut, leg: foot, tail };
}

const four = (x, y, z, back = z) => [[x, y, z], [-x, y, z], [x, y, -back], [-x, y, -back]];
export const FIRST = [
  {
    id: 'quillbrock', name: 'Quillbrock', biome: 'highlands', small: false, size: 1.25, herd: [1, 3], herds: 4, babies: 1,
    gait: 'plod', speed: 0.8, seg: 10, temper: 'shy', habits: ['scratch', 'peck', 'look', 'wiggle'], flee: { style: 'burrow', way: 'digs itself in and tunnels away', at: 3.5, loud: 9, speed: 3.4, secs: 3.6 },
    voice: { kind: 'snort', f: 150, len: 0.4, vol: 0.45 }, food: ['pine_nut', 'glowcap'], fight: { level: 2, hp: 200, def: 34, feeds: 2, butt: 34 },
    drop: { id: 'honey_quill', name: 'Honey Quill', icon: 'scale', tint: '#e8b866', trim: '#fff0cf', good: 'forge', desc: 'A blunt golden quill. Good for pens, needles and winning arguments.' },
    rare: { id: 'brock_burr', name: 'Burrow Star', icon: 'bead', tint: '#5d6a86', trim: '#ffc65c', good: 'potion', desc: 'A bright pebble a Quillbrock carried from deep below, polished by years of being sat on.' },
    line: 'Digs three front doors for every home and then uses the window.', model: quillbrock, move: burrow,
    headAt: [0, 0.31, 0.36], legsAt: four(0.15, 0.17, 0.19, 0.2), tailAt: [0, 0.27, -0.36], shadow: 0.42,
  },
  {
    id: 'kitemarten', name: 'Kitemarten', biome: 'highlands', small: true, size: 1.35, herd: [2, 3], herds: 3, babies: 1,
    gait: 'trot', speed: 1.7, seg: 7, temper: 'curious', habits: ['look', 'pounce', 'groom', 'tilt'], flee: { style: 'soar', way: 'leaps up and sails away', at: 0, loud: 8, speed: 7.5, secs: 2.8 },
    voice: { kind: 'chitter', f: 760, len: 0.45, vol: 0.35 }, food: ['wild_egg', 'honeycomb'], fight: { level: 3, hp: 110, def: 8, feeds: 2 },
    drop: { id: 'sail_down', name: 'Sail Down', icon: 'feather', tint: '#e98a4a', trim: '#fff0d6', good: 'forge', desc: 'Neither quite fur nor quite feather. It always lands the right way up.' },
    rare: { id: 'forked_plume', name: 'Forked Plume', icon: 'feather', tint: '#5b3230', trim: '#ffd58a', good: 'forge', desc: 'A long steering plume from the tail of a Kitemarten. Point it anywhere and the wind agrees.' },
    line: 'Jumps first, chooses where to later. Has never once admitted to being lost.', model: kitemarten, move: soar,
    headAt: [0, 0.38, 0.26], legsAt: four(0.07, 0.2, 0.17, 0.18), tailAt: [0, 0.27, -0.27], wingsAt: [0.075, 0.3, 0.14], shadow: 0.28, ink: 0.024,
  },
  {
    id: 'quaglet', name: 'Quaglet', biome: 'highlands', small: true, size: 1.3, herd: [4, 6], herds: 4, babies: 3,
    gait: 'trot', speed: 1.2, seg: 9, temper: 'curious', habits: ['peck', 'wiggle', 'look', 'peck'], flee: { style: 'trundle', way: 'the whole family scampers off in a row', at: 2.5, loud: 9, speed: 6, secs: 2.6, herd: true },
    voice: { kind: 'squeak', f: 620, len: 0.32, vol: 0.4 }, food: ['pine_nut', 'sunberry'], fight: { level: 1, hp: 90, def: 6, feeds: 1 },
    drop: { id: 'striped_fluff', name: 'Striped Fluff', icon: 'wool', tint: '#96514a', trim: '#fff0cf', good: 'forge', desc: 'Half bristle, half down, all stripes. Nobody has found where one stripe ends.' },
    rare: { id: 'topknot_plume', name: 'Topknot Plume', icon: 'feather', tint: '#4d6fa8', trim: '#fff0cf', good: 'potion', desc: 'The blue middle plume of a Quaglet. It nods when somebody tells the truth.' },
    line: 'Never walks anywhere alone. Never knows who is leading, either.', model: quaglet, move: trundle,
    headAt: [0, 0.31, 0.17], legsAt: four(0.095, 0.12, 0.11, 0.12), tailAt: [0, 0.31, -0.24], wingsAt: [0.2, 0.3, 0.02], shadow: 0.3, ink: 0.026,
  },
  {
    id: 'shagtusk', name: 'Shagtusk', biome: 'peak', small: false, size: 1.45, herd: [2, 3], herds: 3, babies: 1,
    gait: 'plod', speed: 0.55, seg: 18, temper: 'calm', swims: true, habits: ['graze', 'look', 'graze', 'fluff'], flee: { style: 'sway', way: 'grumbles and walks off, in no hurry at all', at: 0, loud: 4, speed: 1.6, secs: 2.5 },
    voice: { kind: 'hum', f: 82, len: 1.5, vol: 0.65 }, food: ['frostmint', 'snowpear', 'silverfin'], fight: { level: 5, hp: 420, def: 40, feeds: 3, butt: 58 },
    drop: { id: 'drift_wool', name: 'Drift Wool', icon: 'wool', tint: '#7f8fc0', trim: '#e9f1ff', good: 'forge', desc: 'Blue wool with snow in it that will not melt. One handful fills a pillow, two fill a room.' },
    rare: { id: 'tusk_ring', name: 'Tusk Ring', icon: 'horn', tint: '#fff6dc', trim: '#c98f5e', good: 'forge', desc: 'A Shagtusk grows one ring of ivory every winter and sheds the oldest. This one remembers a very cold year.' },
    line: 'Stops to think halfway through each step. Birds have raised families in its fringe.', model: shagtusk, move: sway,
    headAt: [0, 1.13, 0.82], legsAt: four(0.3, 0.62, 0.45, 0.55), tailAt: [0, 1.05, -0.86], shadow: 0.85, ink: 0.04,
  },
];
