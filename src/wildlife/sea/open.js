// The animals of the sea: Driftbonnet, Sailkit, Loopfin and, far out, the Grandmurmur. Fields as in shore.js.
import { both, eyes, feather, keep, lock, look, marks, mass, move, N, norm, on, oval, smile, tube, PI, TAU } from './parts.js';
import { drift, leap, murmur, tack } from './ways.js';
import { BAY, OPEN } from './places.js';

// a bonnet that floats over the waves, with ribbons to tie it and nobody to wear it
function driftbonnet(q) {
  const PEACH = '#ffb59e', ROSE = '#ee7f9c', CREAM = '#fff3e2', PLUM = '#8d5fae', far = q < 0.8, C = [0, 0.06, 0], R = [0.27, 0.27, 0.27], k = 10;
  const wave = (x, z) => Math.cos(Math.atan2(x, z) * k);
  // the bell, drawn in at the brim, then a frill of rounded scallops
  const head = marks(keep(mass(C, R, PEACH, { n: N(q, 22), m: N(q, 30), bend: (x, y, z) => 1 - 0.06 * Math.max(0, -y) }), (x, y) => y + 0.03), [
    [(x, y, z) => y - 0.225 - 0.018 * Math.cos(Math.atan2(x, z) * 5), ROSE], [(x, y, z) => 0.02 - Math.abs(y + 0.0), PLUM], [(x, y, z) => 0.033 - Math.hypot(Math.abs(x) - 0.17, (y - 0.045) * 1.5, (z - 0.2) * 0.7), '#ff8391']]);
  for (let i = 0; i < k; i++) { const a = (i + 0.5) / k * TAU; head.push(...move(marks(feather(0.135, 0.088, CREAM, { bend: 0.05, point: 0, t: 0.02, n: N(q, 7), m: 3 }), [[(x, y, z, u) => 0.3 - u, ROSE]]), { ry: a, rx: 0.62, x: Math.sin(a) * 0.235, y: -0.012, z: Math.cos(a) * 0.235 })); }
  head.push(...mass([0, -0.03, 0], [0.235, 0.03, 0.235], PLUM, { n: N(q, 8), m: N(q, 18) }));
  // a bow on the crown
  head.push(...both(marks(tube([[0.0, 0.335, 0, 0.02, 0.02], [0.06, 0.375, 0, 0.045, 0.055], [0.12, 0.38, 0, 0.05, 0.062], [0.155, 0.36, 0, 0.03, 0.04]], ROSE, { n: N(q, 10), m: N(q, 10), side: [0, 0, 1] }), [[(x) => x - 0.125, CREAM]])), ...mass([0, 0.338, 0], [0.034, 0.032, 0.034], PLUM, { n: N(q, 8), m: N(q, 10) }), ...smile(C, R, 0.02, 0.17, '#7b3552', 0.007));
  const e = look(C, R, 0.4, 0.3, { r: 0.048, tall: 1.25, iris: '#6a3f94', glow: '#f29ac0', lid: ROSE, open: 0.86 });
  // four long ribbons with a curl at the end, and a soft tassel in the middle
  const leg = marks(tube([[0, 0.02, 0, 0.05, 0.01], [0.015, -0.14, 0.02, 0.046, 0.009], [-0.012, -0.3, -0.012, 0.04, 0.009], [0.018, -0.44, 0.03, 0.034, 0.008], [-0.01, -0.55, 0.0, 0.016, 0.006]], CREAM, { n: N(q, 18), m: 8, side: [1, 0, 0] }), [[(x, y) => Math.sin(y * 42) - 0.35, ROSE]]);
  const tail = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; tail.push(...lock([[Math.sin(a) * 0.03, 0.02, Math.cos(a) * 0.03], [Math.sin(a) * 0.065, -0.09, Math.cos(a) * 0.065], [Math.sin(a) * 0.055, -0.19, Math.cos(a) * 0.055], [Math.sin(a) * 0.09, -0.26, Math.cos(a) * 0.09]], 0.05, i % 2 ? PEACH : PLUM, { n: N(q, 8), m: N(q, 7) })); }
  return { head, face: e.open, lids: e.shut, leg, tail };
}
// a kitten of the waves: whiskers, paws, and a sail it hoists out of its own back
function sailkit(q) {
  const SAND = '#f3cf94', DEEP = '#c98f58', CREAM = '#fff6e4', SAIL = '#46c3cf', RIB = '#1f7f9c', far = q < 0.8;
  const body = marks(tube([[0, 0.17, -0.38, 0.075, 0.075], [0, 0.185, -0.22, 0.145, 0.125, 0.13], [0, 0.195, 0.02, 0.165, 0.14, 0.15], [0, 0.23, 0.22, 0.135, 0.13, 0.14]], SAND, { n: N(q, 16), m: N(q, 18), round: [0.1, 0.16] }), [[(x, y, z) => 0.135 + Math.max(0, z) * 0.3 - y, CREAM], ...(far ? [] : [[(x, y, z) => (y > 0.24 ? 0.017 - Math.abs(Math.abs(z + 0.02) - 0.13) - Math.abs(x) * 0.05 : -1), DEEP]])]);
  const C = [0, 0.1, 0.05], R = [0.19, 0.165, 0.175];
  const head = marks(mass(C, R, SAND, { n: N(q, 18), m: N(q, 22), bend: (x, y, z) => 1 + 0.07 * Math.max(0, -y) * Math.abs(x) }), [[(x, y, z) => 0.08 - Math.hypot(x * 0.75, (y - 0.03) * 1.1, (z - 0.21) * 0.8), CREAM], [(x, y, z) => 0.024 - Math.hypot(Math.abs(x) - 0.135, (y - 0.06) * 1.5, (z - 0.155) * 0.6), '#ff9d92'], [(x, y, z) => (y > 0.2 ? 0.014 - Math.abs(Math.abs(x) - 0.035) : -1), DEEP]]);
  head.push(...both(marks(tube([[0.105, 0.205, 0.03, 0.062, 0.034], [0.135, 0.265, 0.022, 0.046, 0.026], [0.162, 0.32, 0.01, 0.012, 0.012]], SAND, { n: N(q, 9), m: N(q, 11), round: [0.05, 0.1] }), [[(x, y, z) => (z > 0.034 ? 0.034 - Math.hypot((x - 0.13) * 1.2, (y - 0.25) * 0.65) : -1), '#ffb3a3']])));
  // round cheek fins, like a frill of little sails
  for (let i = 0; i < 3; i++) head.push(...both(move(marks(feather(0.13 - i * 0.015, 0.04, SAIL, { bend: 0.02, point: 0.45, n: N(q, 6) }), [[(x, y, z, u) => 0.3 - u, RIB]]), { x: 0.165, y: 0.085 - i * 0.035, z: 0.02, ry: PI - 1.05 + i * 0.08, rx: -0.35 + i * 0.4 })));
  head.push(...mass([0, 0.075, 0.226], [0.022, 0.015, 0.014], '#e0657c', { n: 6, m: N(q, 10) }), ...tube([[-0.04, 0.047, 0.214, 0.003], [-0.018, 0.034, 0.223, 0.006], [0.018, 0.034, 0.223, 0.006], [0.04, 0.047, 0.214, 0.003]], '#6b3a3f', { n: 9, m: 6, side: [0, 1, 0] }));
  const e = look(C, R, 0.44, 0.1, { r: 0.043, tall: 1.25, iris: '#186f86', glow: '#6fe0df', lid: DEEP, slant: 0.06 });
  // half of the sail: a fan of ribs that stands up from the spine (ways.js folds the two halves down)
  const wing = []; for (let i = 0; i < 6; i++) { const a = -0.62 + i * 0.29, l = 0.44 - Math.abs(i - 2.2) * 0.045; wing.push(...move(marks(feather(l, 0.078, i % 2 ? '#7bdde0' : SAIL, { bend: 0, point: 0.12, t: 0.01, n: N(q, 8) }), [[(x, y, z, u) => 0.0065 - Math.abs(x), RIB], [(x, y, z, u) => u - 0.88, CREAM]]), { rx: -PI / 2 - a, rz: PI / 2, z: 0.1 - i * 0.055 })); }
  const leg = [...tube([[0, 0.03, 0, 0.05, 0.055], [0, -0.04, 0, 0.041, 0.045], [0, -0.085, 0.01, 0.043, 0.05]], SAND, { n: N(q, 8), m: N(q, 10) }), ...keep(mass([0, -0.095, 0.025], [0.05, 0.033, 0.062], CREAM, { n: N(q, 7), m: N(q, 11) }), (x, y) => y + 0.115)];
  const tail = [...tube([[0, 0, 0.03, 0.06], [0, 0.015, -0.1, 0.052], [0, 0.045, -0.2, 0.04]], SAND, { n: N(q, 9), m: N(q, 11) })]; for (const [a, l] of [[0.55, 0.19], [0, 0.22], [-0.55, 0.19]]) tail.push(...move(marks(feather(l, 0.062, SAIL, { bend: -0.03, point: 0.3, n: N(q, 7) }), [[(x, y, z, u) => 0.0075 - Math.abs(x), RIB], [(x, y, z, u) => u - 0.84, CREAM]]), { ry: PI + a, rx: -0.22, y: 0.045, z: -0.17 }));
  return { body, head, face: e.open, lids: e.shut, wing, leg, tail };
}
// a fat drop of midnight blue that would rather be a bird
function loopfin(q) {
  const NIGHT = '#3b4f9e', DEEP = '#273674', BELLY = '#ffcfa0', TIP = '#ff8b6a', far = q < 0.8, C = [0, 0.3, 0.22], R = [0.24, 0.225, 0.27];
  const skin = tube([[0, 0.34, -0.68, 0.045, 0.045], [0, 0.32, -0.46, 0.095, 0.1, 0.1], [0, 0.3, -0.16, 0.2, 0.19, 0.19], [0, 0.3, 0.14, 0.25, 0.23, 0.22], [0, 0.285, 0.37, 0.19, 0.17, 0.17], [0, 0.265, 0.5, 0.085, 0.07, 0.07]], NIGHT, { n: N(q, 24), m: N(q, 24), round: [0.05, 0.12] });
  // everything is one drop, so the whole drop is its head: it looks where it goes
  const wave = (z) => 0.255 + Math.sin(z * 9 + 0.6) * 0.03, stars = far ? [] : [[0.11, 0.49, 0.0, 0.02], [-0.09, 0.5, -0.1, 0.016], [0.05, 0.5, -0.24, 0.018], [-0.12, 0.47, 0.1, 0.014], [0.0, 0.53, 0.06, 0.013]].map(([x, y, z, r]) => [oval(x, y, z, r, 1, 3, 1), '#cfe0ff']);
  const head = marks(skin, [[(x, y, z) => wave(z) - y, BELLY], [(x, y, z) => 0.03 - Math.hypot(Math.abs(x) - 0.205, (y - 0.268) * 1.5, (z - 0.31) * 0.6), '#ff8f8a'], ...stars]);
  head.push(...both(tube([[0.004, 0.238, 0.497, 0.007], [0.075, 0.232, 0.468, 0.008], [0.128, 0.25, 0.405, 0.007], [0.15, 0.275, 0.36, 0.003]], '#2a2452', { n: N(q, 9), m: 6 })));
  // a crest of three curved fins down the back
  for (const [y, z, l] of [[0.5, 0.12, 0.17], [0.495, -0.02, 0.23], [0.455, -0.19, 0.16]]) head.push(...lock([[0, y - 0.02, z + 0.04], [0, y + l * 0.55, z - 0.02], [0, y + l * 0.85, z - l * 0.55], [0, y + l * 0.8, z - l * 0.95]], 0.055, TIP, { n: N(q, 9), m: N(q, 8), flat: 1.25, side: [1, 0, 0] }).map((t) => t.map((v) => (Array.isArray(v) ? [v[0] * 0.5, ...v.slice(1)] : v))));
  const e = eyes({ x: 0.158, y: 0.335, z: 0.392, yaw: 0.72, pitch: 0.18, r: 0.058, tall: 1.25, iris: '#34499f', glow: '#8fc4ff', lid: DEEP, open: 0.95 });
  const wing = marks(tube([[0, 0, 0, 0.1, 0.03], [0.16, 0.03, -0.03, 0.1, 0.027], [0.33, 0.025, -0.11, 0.075, 0.02], [0.47, -0.02, -0.23, 0.022, 0.01]], NIGHT, { n: N(q, 14), m: N(q, 11), side: [0, 0, 1], round: [0.05, 0.1] }), [[(x) => x - 0.33 + 0, TIP], [(x) => 0.018 - Math.abs(x - 0.29), BELLY]]);
  const tail = both(marks(tube([[0.0, 0, 0.03, 0.045, 0.028], [0.075, 0.012, -0.075, 0.07, 0.022], [0.19, 0.02, -0.16, 0.055, 0.016], [0.29, 0.02, -0.235, 0.014, 0.008]], NIGHT, { n: N(q, 12), m: N(q, 10), side: [0, 0, 1], round: [0.05, 0.1] }), [[(x) => x - 0.17, TIP]]));
  return { head, face: e.open, lids: e.shut, wing, tail };
}
// the old one: as long as a street, slow as a tide, with a reef for a crown
function grandmurmur(q) {
  const SLATE = '#6a8fb8', DEEP = '#476a96', CREAM = '#fdf2dc', MOSS = '#5fb38c', GLOW = '#ffe9a0', CORAL = '#ff8f7d', far = q < 0.7;
  const body = tube([[0, 0.3, -1.12, 0.07, 0.07, 0.06], [0, 0.3, -0.82, 0.15, 0.13, 0.13], [0, 0.32, -0.42, 0.33, 0.25, 0.27], [0, 0.34, 0.05, 0.46, 0.33, 0.35], [0, 0.34, 0.5, 0.44, 0.31, 0.34], [0, 0.31, 0.82, 0.3, 0.22, 0.26]], SLATE, { n: N(q, 30), m: N(q, 32), round: [0.04, 0.18] });
  const groove = (x, y, z) => (z > -0.35 && y < 0.2 ? 0.0085 - Math.abs(((Math.abs(x) + 1) % 0.082) - 0.041) : -1), jaw = (z) => 0.24 + Math.max(0, z - 0.2) * 0.04;
  // one long drop again: the whole of it is `head`, so it turns as one
  const head = marks(body, [[(x, y, z) => jaw(z) - y - Math.max(0, -z) * 0.14, CREAM], ...(far ? [] : [[groove, '#d9ccb8']]), [(x, y, z) => 0.055 - Math.hypot(Math.abs(x) - 0.4, (y - 0.295) * 1.6, (z - 0.52) * 0.6), '#f2a0a0'],
    [(x, y, z) => y - 0.612 + Math.sin(x * 14) * 0.012 + Math.sin(z * 11) * 0.016, MOSS]]);
  head.push(...both(tube([[0.0, 0.262, 0.812, 0.009], [0.15, 0.258, 0.772, 0.01], [0.285, 0.262, 0.665, 0.01], [0.365, 0.285, 0.55, 0.007], [0.39, 0.312, 0.49, 0.003]], '#33476e', { n: N(q, 12), m: 6 })));
  // freckles that glow at night, in two rows along the flank
  for (let i = 0; i < 8; i++) { const z = 0.36 - i * 0.135, w = z > -0.42 ? 0.33 + (0.46 - 0.33) * Math.sin(Math.min(1, (z + 0.42) / 0.47) * PI / 2) : 0.33 + (z + 0.42) * 0.45; head.push(...both(mass([w * 0.965, 0.375 + Math.sin(i * 1.4) * 0.024 * Math.min(1, z + 1), z], [0.017, 0.021, 0.026], i % 3 ? GLOW : '#fff7d6', { n: 6, m: 9 }))); }
  // the reef on its back: soft mounds, branching coral, a few curled fronds
  for (const [x, z, r] of [[0.1, 0.2, 0.085], [-0.12, 0.04, 0.1], [0.06, -0.16, 0.08], [-0.05, 0.32, 0.06]]) head.push(...mass([x, 0.635, z], [r, r * 0.62, r], r > 0.082 ? MOSS : '#7fcf9c', { n: N(q, 8), m: N(q, 12) }));
  const twig = (x, z, h, c, lean) => { head.push(...tube([[x, 0.62, z, 0.022], [x + lean * 0.4, 0.62 + h * 0.5, z, 0.019], [x + lean, 0.62 + h, z + 0.01, 0.017]], c, { n: N(q, 7), m: N(q, 8), round: [0, 0.2] })); if (!far) for (const s of [1, -1]) head.push(...tube([[x + lean * 0.35, 0.62 + h * 0.45, z, 0.014], [x + lean * 0.4 + s * h * 0.28, 0.62 + h * 0.66, z + s * 0.015, 0.014], [x + lean * 0.5 + s * h * 0.34, 0.62 + h * 0.92, z + s * 0.02, 0.013]], c, { n: 6, m: 7, round: [0, 0.25] })); };
  twig(0.0, 0.12, 0.2, CORAL, 0.03); twig(-0.18, -0.08, 0.15, '#ffd06b', -0.03); twig(0.16, 0.05, 0.14, '#c58be0', 0.03);
  const e = eyes({ x: 0.4, y: 0.365, z: 0.545, yaw: 0.98, pitch: 0.12, r: 0.066, tall: 1.05, iris: '#2f4b7c', glow: '#ffdc8a', lid: DEEP, open: 0.72, slant: -0.14 });
  const wing = marks(tube([[0, 0, 0, 0.15, 0.05], [0.17, -0.02, -0.03, 0.16, 0.044], [0.38, -0.05, -0.12, 0.13, 0.032], [0.56, -0.1, -0.27, 0.05, 0.015]], SLATE, { n: N(q, 16), m: N(q, 14), side: [0, 0, 1], round: [0.05, 0.14] }), [[(x, y, z) => x - 0.45 - Math.sin(z * 26) * 0.012, CREAM]]);
  const tail = both(marks(tube([[0, 0, 0.05, 0.065, 0.045], [0.11, 0.02, -0.1, 0.13, 0.034], [0.3, 0.05, -0.2, 0.11, 0.024], [0.47, 0.07, -0.32, 0.03, 0.01]], DEEP, { n: N(q, 14), m: N(q, 12), side: [0, 0, 1], round: [0.05, 0.1] }), [[(x, y, z) => x - 0.34 - Math.sin(z * 26) * 0.012, CREAM]]));
  // its breath: a soft white fountain that opens at the top (ways.js shows it when it comes up)
  const extra = [...tube([[0, 0, 0, 0.03], [0, 0.16, 0, 0.034], [0, 0.3, 0, 0.055]], '#f4fbff', { n: N(q, 7), m: N(q, 9) })]; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, r = 0.09; extra.push(...mass([Math.sin(a) * r, 0.33 + (i % 2) * 0.035, Math.cos(a) * r], [0.062, 0.055, 0.062], '#ffffff', { n: N(q, 7), m: N(q, 9) })); }
  return { head, face: e.open, lids: e.shut, wing, tail, extra };
}

export const SEAFOLK = [
  {
    id: 'driftbonnet', name: 'Driftbonnet', biome: 'sea', where: 'the sea near the coast', small: true, size: 1.5, herd: [4, 6], herds: 7, babies: 2, ...BAY,
    gait: 'own', speed: 0.6, seg: 14, temper: 'curious', swims: true, habits: ['tilt', 'spin', 'look', 'tilt'], flee: { style: 'drift', way: 'shoots straight up and comes down like a parasol', at: 0, loud: 8, speed: 1.6, secs: 3.8 },
    voice: { kind: 'own', f: 700, len: 1.3, vol: 0.32 }, call(g, f, L, { osc }) { osc(g, 'sine', f, f * 1.26, 0, L * 0.8, 0.012, 4, 0.5); osc(g, 'sine', f * 1.5, f * 1.89, L * 0.15, L * 0.8, 0.012, 4, 0.3); osc(g, 'sine', f * 2, f * 2.5, L * 0.3, L * 0.65, 0.01, 5, 0.18); },
    food: ['fen_lotus', 'frostmint'], fight: { level: 3, hp: 110, def: 10, feeds: 2 },
    line: 'Looks for a head its size. Tries on every gull it meets.', model: driftbonnet, move: drift,
    headAt: [0, 0.62, 0], legsAt: [[0.13, 0.6, 0.11], [-0.13, 0.6, 0.11], [0.13, 0.6, -0.11], [-0.13, 0.6, -0.11]], tailAt: [0, 0.6, 0], shadow: 0.3, ink: 0.026,
  },
  {
    id: 'sailkit', name: 'Sailkit', biome: 'sea', where: 'the sea near the coast', small: true, size: 1.4, herd: [3, 5], herds: 7, babies: 2, ...BAY,
    gait: 'trot', speed: 1.8, seg: 8, temper: 'curious', swims: true, habits: ['groom', 'look', 'wiggle', 'tilt'], flee: { style: 'tack', way: 'hoists its sail and runs before the wind', at: 1.5, loud: 9, speed: 8.5, secs: 3 },
    voice: { kind: 'own', f: 540, len: 0.5, vol: 0.4 }, call(g, f, L, { osc }) { osc(g, 'triangle', f, f * 1.5, 0, L * 0.35, 0, 7, 0.6); osc(g, 'triangle', f * 1.5, f * 1.05, L * 0.34, L * 0.6, 0.05, 21, 0.55); },
    food: ['silverfin', 'honeycomb'], fight: { level: 3, hp: 150, def: 12, feeds: 2 },
    line: 'Hates getting wet. Lives at sea. Will not discuss it.', model: sailkit, move: tack,
    headAt: [0, 0.28, 0.24], legsAt: [[0.09, 0.115, 0.14], [-0.09, 0.115, 0.14], [0.09, 0.115, -0.19], [-0.09, 0.115, -0.19]], tailAt: [0, 0.18, -0.38], wingsAt: [0.012, 0.31, 0.02], shadow: 0.34, ink: 0.026,
  },
  {
    id: 'loopfin', name: 'Loopfin', biome: 'sea', where: 'the sea near the coast', small: false, size: 1.7, herd: [3, 5], herds: 7, babies: 1, ...BAY,
    gait: 'own', speed: 2.6, seg: 7, temper: 'curious', swims: true, habits: ['tilt', 'look', 'tilt', 'look'], flee: { style: 'leap', way: 'bounds away in one high leap after another', at: 0, loud: 7, speed: 8, secs: 3, herd: true },
    voice: { kind: 'own', f: 820, len: 0.6, vol: 0.4 }, call(g, f, L, { osc }) { osc(g, 'sine', f, f * 2.2, 0, L * 0.3, 0, 7, 0.6); osc(g, 'sine', f * 2.2, f * 1.2, L * 0.3, L * 0.3, 0, 7, 0.55); for (let i = 0; i < 4; i++) osc(g, 'triangle', f * 2, f * 1.7, L * (0.68 + i * 0.08), L * 0.05, 0, 7, 0.4); },
    food: ['silverfin', 'snowpear'], fight: { level: 4, hp: 260, def: 20, feeds: 3, butt: 46 },
    line: 'Has measured the sky many times and is certain it is nearly high enough.', model: loopfin, move: leap,
    headAt: [0, 0, 0], tailAt: [0, 0.34, -0.66], wingsAt: [0.2, 0.24, 0.12], shadow: 0.4, ink: 0.03,
  },
  {
    id: 'grandmurmur', name: 'Grandmurmur', biome: 'sea', where: 'the open sea, far out', small: false, size: 9, pet: 1.1, view: 2.4, herd: [1, 1], herds: 4, babies: 1, ...OPEN,
    gait: 'own', speed: 1.1, seg: 40, temper: 'calm', swims: true, habits: ['look'], flee: { style: 'murmur', way: 'sighs, and goes down for a while', at: 0, loud: 0, speed: 1.4, secs: 9 },
    voice: { kind: 'own', f: 74, len: 3.4, vol: 0.9 }, call(g, f, L, { osc }) { osc(g, 'sine', f, f * 1.5, 0, L * 0.45, 0.01, 3, 0.8); osc(g, 'sine', f * 1.5, f * 1.12, L * 0.45, L * 0.5, 0.012, 3, 0.8); osc(g, 'triangle', f * 3, f * 4.5, L * 0.05, L * 0.4, 0.01, 4, 0.22); osc(g, 'triangle', f * 4.5, f * 3.36, L * 0.45, L * 0.5, 0.012, 4, 0.22); },
    food: ['glowcap', 'fen_lotus', 'silverfin'], fight: { level: 8, hp: 1400, def: 60, feeds: 3 },
    line: 'Remembers when the island was smaller. Comes up twice an hour to see how it is getting on.', model: grandmurmur, move: murmur,
    headAt: [0, 0, 0], tailAt: [0, 0.3, -1.1], wingsAt: [0.38, 0.2, 0.22], shadow: 0.5, ink: 0.018,
  },
];
