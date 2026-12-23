// The animals of still and slow water: Lilyloaf, Brookloop, Puddlepuff, Skimmerling. Fields as in shore.js.
import { both, eyes, feather, keep, lock, look, marks, mass, move, N, norm, on, oval, smile, tube, PI, TAU } from './parts.js';
import { balloon, loops, raft, skate } from './ways.js';
import { STILL } from './places.js';

// a loaf of an animal that wears the lily it lives under
function lilyloaf(q) {
  const COCOA = '#d59a78', DEEP = '#a86850', CREAM = '#fff0da', PAD = '#4fae6a', RIM = '#2f8558', PETAL = '#ff9cc2', far = q < 0.8;
  const body = marks(tube([[0, 0.24, -0.38, 0.15, 0.15, 0.12], [0, 0.25, -0.22, 0.265, 0.225, 0.17], [0, 0.26, 0.02, 0.285, 0.24, 0.185], [0, 0.28, 0.24, 0.23, 0.2, 0.18]], COCOA, { n: N(q, 18), m: N(q, 20), round: [0.16, 0.16] }), [[(x, y, z) => 0.14 + Math.sin(z * 26) * 0.007 - y, CREAM]]);
  const C = [0, 0.05, 0.07], R = [0.225, 0.185, 0.215];
  const head = marks(mass(C, R, COCOA, { n: N(q, 18), m: N(q, 22), bend: (x, y, z) => 1 + 0.13 * Math.max(0, z) * Math.max(0, 0.6 - Math.abs(y)) }), [[(x, y, z) => 0.1 - Math.hypot(x * 0.78, (y - 0.0) * 1.15, (z - 0.3) * 0.75), CREAM], [(x, y, z) => 0.026 - Math.hypot(Math.abs(x) - 0.15, (y - 0.025) * 1.5, (z - 0.19) * 0.6), '#ff9f8f']]);
  head.push(...mass([0, 0.078, 0.292], [0.038, 0.024, 0.022], '#4a2a35', { n: N(q, 8), m: N(q, 12) }));
  head.push(...both(marks(mass([0.135, 0.185, -0.02], [0.05, 0.052, 0.032], COCOA, { n: N(q, 9), m: N(q, 11) }), [[oval(0.137, 0.186, 0.012, 0.03), '#f6b9a4']])));
  head.push(...tube([[-0.05, 0.036, 0.285, 0.003], [-0.022, 0.018, 0.297, 0.007], [0.022, 0.018, 0.297, 0.007], [0.05, 0.036, 0.285, 0.003]], '#4a2a35', { n: 9, m: 6, side: [0, 1, 0] }));
  // the lily leaf: a wide notched dish with a turned-up rim, set at a tilt like a hat, and its flower
  const leaf = []; const spokes = far ? 14 : 22;
  for (let i = 0; i < spokes; i++) {
    const a0 = 0.16 + (i / spokes) * (TAU - 0.32), a1 = 0.16 + ((i + 1) / spokes) * (TAU - 0.32), p = (a, r, y) => { const k = 1 + 0.025 * Math.sin(a * 9); return [Math.sin(a) * r * k, y, Math.cos(a) * r * k]; };
    const quad = (a, b, c, d, col) => { const n = norm([0, 1, 0]); const v = (w, s) => [...w, 0, s, 0, 0, s]; leaf.push([v(a, n[1]), v(b, 1), v(c, 1), col], [v(a, 1), v(c, 1), v(d, 1), col], [v(a, -1), v(c, -1), v(b, -1), RIM], [v(a, -1), v(d, -1), v(c, -1), RIM]); };
    const c = [0, 0.0, 0], m0 = p(a0, 0.2, 0.012), m1 = p(a1, 0.2, 0.012), r0 = p(a0, 0.285, 0.022), r1 = p(a1, 0.285, 0.022), t0 = p(a0, 0.305, 0.055), t1 = p(a1, 0.305, 0.055);
    leaf.push([[...c, 0, 1, 0, 0, 1], [...m0, 0, 1, 0, 0, 1], [...m1, 0, 1, 0, 0, 1], i % 2 ? PAD : '#5cbb74'], [[...c, 0, -1, 0, 0, 1], [...m1, 0, -1, 0, 0, 1], [...m0, 0, -1, 0, 0, 1], RIM]);
    quad(m0, r0, r1, m1, i % 2 ? PAD : '#5cbb74'); quad(r0, t0, t1, r1, RIM);
  }
  const flower = [...mass([0, 0.055, 0], [0.034, 0.03, 0.034], '#ffd85e', { n: N(q, 8), m: N(q, 10) })];
  for (const [n, r, up, l] of [[7, 0.02, 0.45, 0.13], [5, 0.012, 1.0, 0.105]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + up; flower.push(...move(marks(feather(l, 0.042, PETAL, { bend: -0.035, point: 0.6, n: N(q, 6) }), far ? [] : [[(x, y, z, u) => 0.42 - u, '#fff0f6']]), { rx: -up, ry: a, x: Math.sin(a) * r, y: 0.03, z: Math.cos(a) * r })); }
  head.push(...move([...leaf, ...move(flower, { x: 0.075, z: -0.05 })], { rx: 0.1, rz: -0.13, ry: 0.5, y: 0.232, z: 0.0 }));
  const e = look(C, R, 0.5, 0.17, { r: 0.05, tall: 1.2, iris: '#5a3327', glow: '#d79a5c', lid: DEEP, open: 0.8, slant: -0.12 });
  const leg = [...tube([[0, 0.05, 0, 0.07, 0.075], [0, -0.03, 0, 0.055, 0.06], [0, -0.09, 0.008, 0.052, 0.058]], DEEP, { n: N(q, 8), m: N(q, 11) }), ...keep(mass([0, -0.105, 0.022], [0.06, 0.036, 0.076], DEEP, { n: N(q, 8), m: N(q, 12) }), (x, y) => y + 0.128)];
  const tail = mass([0, 0.01, -0.02], [0.055, 0.05, 0.05], DEEP, { n: N(q, 9), m: N(q, 11) });
  return { body, head, face: e.open, lids: e.shut, leg, tail };
}
// a ribbon of the brook: a head, three loops of back that rise one after another, and a fan of a tail
function brookloop(q) {
  const JADE = '#2fae9b', DEEP = '#17777f', CREAM = '#fdf3d3', GOLD = '#ffbe4d', far = q < 0.8;
  const stripes = far ? [] : [[(x, y, z, u, v) => (v > 0.1 ? 0.03 - Math.abs(Math.abs(u - 0.5) - 0.2) : -1), DEEP]];
  const body = marks(tube([[0, -0.12, -0.24, 0.08], [0, 0.06, -0.15, 0.108], [0, 0.22, -0.01, 0.11], [0, 0.35, 0.08, 0.11]], JADE, { n: N(q, 14), m: N(q, 14), round: [0.05, 0.05], side: [1, 0, 0] }), [[(x, y, z) => z * 1.1 - y * 0.7 + 0.12, CREAM]]);
  const fin = (y, z, l, r) => move(marks(feather(l, 0.05, GOLD, { bend: -0.03, point: 0.75, n: N(q, 6) }), [[(x, a, b, u) => 0.3 - u, '#ff8f4a']]), { rx: r + PI, rz: PI / 2, y, z });
  body.push(...fin(0.24, -0.075, 0.13, 0.5), ...fin(0.1, -0.185, 0.11, 0.35));
  const C = [0, 0.05, 0.07], R = [0.15, 0.13, 0.17];
  const head = marks(mass(C, R, JADE, { n: N(q, 18), m: N(q, 22), bend: (x, y, z) => 1 + 0.1 * Math.max(0, z) }), [[(x, y, z) => 0.022 + Math.max(0, z - 0.1) * 0.25 - y, CREAM], [(x, y, z) => 0.022 - Math.hypot(Math.abs(x) - 0.118, (y - 0.03) * 1.5, (z - 0.15) * 0.6), '#ff9d92']]);
  head.push(...both([...move(marks(feather(0.21, 0.058, GOLD, { bend: 0.05, point: 0.8, n: N(q, 7) }), [[(x, y, z, u) => 0.28 - u, '#ff8f4a']]), { x: 0.11, y: 0.105, z: 0.0, ry: PI - 0.85, rx: -0.45, rz: -0.5 }),
    ...tube([[0.09, 0.0, 0.2, 0.011], [0.17, -0.035, 0.24, 0.009], [0.235, 0.0, 0.215, 0.007], [0.27, 0.05, 0.19, 0.004]], GOLD, { n: N(q, 9), m: 6 })]));
  head.push(...lock([[0, 0.165, 0.09], [0, 0.235, 0.04], [0, 0.255, -0.05], [0, 0.225, -0.12]], 0.05, GOLD, { n: N(q, 9), m: N(q, 8) }), ...smile(C, [R[0], R[1], R[2] * 1.09], -0.2, 0.28, '#12525c', 0.007), ...both(mass([0.022, 0.075, 0.252], [0.009, 0.007, 0.006], DEEP, { n: 5, m: 7 })));
  const e = look(C, [R[0], R[1], R[2] * 1.05], 0.52, 0.2, { r: 0.038, tall: 1.3, iris: '#125a68', glow: '#ffcf62', lid: DEEP });
  // one loop of its back: an arch with both feet under water, a small golden sail on the crown
  const leg = marks(tube([[0, -0.2, -0.27, 0.07], [0, 0.02, -0.235, 0.092], [0, 0.185, -0.1, 0.1], [0, 0.2, 0.05, 0.1], [0, 0.05, 0.2, 0.092], [0, -0.2, 0.25, 0.07]], JADE, { n: N(q, 18), m: N(q, 13), round: [0.03, 0.03] }), [[(x, y, z, u, v) => (v < -0.45 ? 0.05 : -1), CREAM], ...stripes]);
  for (const [z, l] of [[-0.11, 0.13], [-0.01, 0.16], [0.09, 0.12]]) leg.push(...fin(0.27 - Math.abs(z + 0.01) * 0.3, z, l, 0.75));
  const tail = marks(tube([[0, -0.2, 0.12, 0.07], [0, 0.0, 0.02, 0.07], [0, 0.13, -0.1, 0.05], [0, 0.2, -0.2, 0.03]], JADE, { n: N(q, 11), m: N(q, 11) }), []);
  for (const a of [-0.55, 0, 0.55]) tail.push(...move(marks(feather(0.23 - Math.abs(a) * 0.06, 0.066, GOLD, { bend: -0.05, point: 0.6, n: N(q, 7) }), [[(x, y, z, u) => 0.3 - u, '#ff8f4a']]), { rx: PI + 0.75 + a, rz: PI / 2, y: 0.18, z: -0.17 }));
  return { body, head: grow(head), face: grow(e.open), lids: grow(e.shut), leg, tail };
}
const grow = (l) => move(l, { s: 1.42, z: -0.03 });
// a round pond fish that holds its breath when it is cross, and floats off
function puddlepuff(q) {
  const LEMON = '#ffd75a', CREAM = '#fffbe8', AQUA = '#37b9c9', DEEP = '#1d8aa6', ORANGE = '#ff9a3d', far = q < 0.8, C = [0, 0, 0], R = [0.215, 0.2, 0.225];
  const dots = []; for (const [yaw, up, r] of [[2.4, 0.75, 0.034], [-2.7, 0.55, 0.03], [1.35, 0.72, 0.026], [-1.5, 0.78, 0.034], [3.1, 1.1, 0.036], [2.0, 0.35, 0.026], [-2.05, 0.3, 0.024]]) { const p = on(C, R, yaw, up); dots.push([oval(p.at[0], p.at[1], p.at[2], r), ORANGE]); }
  const head = marks(mass(C, R, LEMON, { n: N(q, 20), m: N(q, 26) }), [[(x, y, z) => -0.045 + Math.cos(Math.atan2(x, z) * 10) * 0.01 - y, CREAM], [(x, y, z) => 0.034 - Math.hypot(Math.abs(x) - 0.145, (y + 0.02) * 1.5, (z - 0.165) * 0.7), '#ff9f8a'], ...(far ? dots.slice(0, 4) : dots)]);
  // soft little spikes all over the back, and a pout
  for (let ring = 0; ring < 3; ring++) { const n = [9, 7, 4][ring]; for (let i = 0; i < n; i++) { const yaw = PI + (i - (n - 1) / 2) * (ring === 0 ? 0.5 : ring === 1 ? 0.62 : 1.1), p = on(C, R, yaw, 0.12 + ring * 0.42, 0.985); head.push(...stick(p, 0.05, q)); } }
  head.push(...marks(mass([0, -0.032, 0.222], [0.034, 0.028, 0.026], ORANGE, { n: N(q, 9), m: N(q, 14) }), [[(x, y, z) => 0.013 - Math.hypot(x, (y + 0.032) * 1.2, (z - 0.25) * 0.5), '#8f3a2a']]));
  for (const [x, l, r] of [[0, 0.17, 0.5], [0.028, 0.135, 0.75], [-0.028, 0.135, 0.75]]) head.push(...move(marks(feather(l, 0.036, AQUA, { bend: 0.03, point: 0.6, n: N(q, 6) }), [[(a, y, z, u) => u - 0.72, CREAM]]), { rx: 1.0 + PI, rz: PI / 2, ry: x * 9, x: x * 0.5, y: 0.185, z: 0.03 - Math.abs(x) * 2 }));
  const e = look(C, R, 0.5, 0.17, { r: 0.05, tall: 1.18, iris: '#17647c', glow: '#58d3dd', lid: '#f0be3e' });
  const wing = []; for (let i = 0; i < 3; i++) wing.push(...move(marks(feather(0.15 - i * 0.02, 0.042, i === 1 ? DEEP : AQUA, { bend: 0.02, point: 0.3, n: N(q, 6) }), [[(x, y, z, u) => u - 0.76, CREAM]]), { ry: 1.35 + i * 0.42, rx: 0.12 + i * 0.12, rz: 0 }));
  const tail = []; for (const [a, l] of [[0.95, 0.17], [0.4, 0.2], [-0.15, 0.17]]) tail.push(...move(marks(feather(l, 0.05, a === 0.4 ? DEEP : AQUA, { bend: -0.02, point: 0.25, n: N(q, 7) }), [[(x, y, z, u) => u - 0.76, CREAM]]), { rx: PI + a - 0.4, rz: PI / 2 }));
  return { head, face: e.open, lids: e.shut, wing, tail };
}
function stick(p, l, q) { const a = p.at, n = p.n; return tube([[a[0] - n[0] * 0.012, a[1] - n[1] * 0.012, a[2] - n[2] * 0.012, 0.019], [a[0] + n[0] * l * 0.5, a[1] + n[1] * l * 0.5, a[2] + n[2] * l * 0.5, 0.012], [a[0] + n[0] * l, a[1] + n[1] * l, a[2] + n[2] * l, 0.002]], '#ff9a3d', { n: 5, m: N(q, 7), round: [0, 0.2] }); }
// a ball of blue fluff on four long skates
function skimmerling(q) {
  const BLUE = '#6f86e8', DEEP = '#4256b8', PALE = '#e9efff', PINK = '#ff8fb5', far = q < 0.8, C = [0, 0, 0], R = [0.165, 0.155, 0.165];
  const head = marks(mass(C, R, BLUE, { n: N(q, 18), m: N(q, 22) }), [[(x, y, z) => 0.12 - Math.hypot(x * 0.85, (y + 0.035) * 1.05, (z - 0.13) * 0.9), PALE], [(x, y, z) => 0.022 - Math.hypot(Math.abs(x) - 0.105, (y + 0.03) * 1.5, (z - 0.12) * 0.7), '#ffa3bd']]);
  // fluff: a collar of short locks swept back
  for (let ring = 0; ring < (far ? 2 : 3); ring++) for (let i = 0; i < 9; i++) { const yaw = PI + (i - 4) * (0.5 - ring * 0.05), up = 0.05 + ring * 0.45, p = on(C, R, yaw, up, 0.93), n = p.n; head.push(...lock([p.at, [p.at[0] + n[0] * 0.045, p.at[1] + n[1] * 0.045 + 0.004, p.at[2] + n[2] * 0.045 - 0.015], [p.at[0] + n[0] * 0.075, p.at[1] + n[1] * 0.075 + 0.028, p.at[2] + n[2] * 0.075 - 0.03]], 0.042, (i + ring) % 3 === 0 ? DEEP : BLUE, { n: 5, m: N(q, 7), side: norm([Math.cos(yaw), 0, -Math.sin(yaw)]) })); }
  head.push(...both([...tube([[0.045, 0.14, 0.06, 0.011], [0.075, 0.235, 0.1, 0.008], [0.12, 0.3, 0.17, 0.007]], DEEP, { n: N(q, 9), m: 7 }), ...mass([0.123, 0.305, 0.177], [0.03, 0.03, 0.03], PINK, { n: N(q, 9), m: N(q, 11) })]), ...smile(C, R, -0.24, 0.17, '#39407f', 0.006));
  const e = look(C, R, 0.44, 0.06, { r: 0.043, tall: 1.3, iris: '#35368a', glow: '#ff8fb5', lid: DEEP });
  // a leg reaches out and down, with a round float for a foot
  const leg = [...tube([[0, 0, 0, 0.022], [0.12, 0.11, 0, 0.017], [0.25, 0.04, 0, 0.013], [0.32, -0.16, 0, 0.011]], DEEP, { n: N(q, 14), m: N(q, 8), side: [0, 0, 1] }), ...marks(mass([0.325, -0.19, 0], [0.056, 0.034, 0.074], PINK, { n: N(q, 9), m: N(q, 13) }), [[(x, y) => -0.198 - y, PALE]])];
  const wing = move(marks(feather(0.2, 0.062, '#d5f0ff', { bend: -0.02, point: 0.2, t: 0.008, n: N(q, 7) }), [[(x, y, z, u) => u - 0.8, '#9fd3f5']]), { ry: PI - 0.5, rx: -0.5 });
  return { head, face: e.open, lids: e.shut, leg, wing };
}

export const RIVER = [
  {
    id: 'lilyloaf', name: 'Lilyloaf', biome: 'water', where: 'quiet water', small: false, size: 1.3, herd: [3, 5], herds: 4, babies: 2, ...STILL,
    gait: 'plod', speed: 0.35, seg: 18, temper: 'calm', swims: true, habits: ['look', 'graze', 'tilt', 'fluff'], flee: { style: 'raft', way: 'sinks until only its lily leaf is left', at: 0, loud: 7, speed: 0.5, secs: 4.5 },
    voice: { kind: 'own', f: 190, len: 0.9, vol: 0.45 }, call(g, f, L, { osc }) { osc(g, 'triangle', f, f * 0.82, 0, L * 0.7, 0.02, 5, 0.8); osc(g, 'sine', f * 2, f * 1.6, L * 0.05, L * 0.6, 0.02, 5, 0.25); osc(g, 'sine', f * 1.2, f * 2.6, L * 0.8, L * 0.12, 0, 7, 0.4); },
    food: ['fen_lotus', 'sunberry'], fight: { level: 2, hp: 230, def: 14, feeds: 2 },
    line: 'Has never been in a hurry. Changes its hat when the lily does.', model: lilyloaf, move: raft,
    headAt: [0, 0.35, 0.32], legsAt: [[0.13, 0.13, 0.17], [-0.13, 0.13, 0.17], [0.14, 0.13, -0.22], [-0.14, 0.13, -0.22]], tailAt: [0, 0.27, -0.42], shadow: 0.44,
  },
  {
    id: 'brookloop', name: 'Brookloop', biome: 'water', where: 'quiet water', small: false, size: 1.35, herd: [1, 2], herds: 4, babies: 1, ...STILL,
    gait: 'own', speed: 1.3, seg: 9, temper: 'curious', swims: true, habits: ['look', 'tilt', 'look', 'tilt'], flee: { style: 'loops', way: 'goes under, one loop at a time', at: 1.5, loud: 9, speed: 5, secs: 3.4 },
    voice: { kind: 'own', f: 480, len: 0.9, vol: 0.4 }, call(g, f, L, { osc }) { for (let i = 0; i < 5; i++) osc(g, 'sine', f * (i % 2 ? 1.5 : 1), f * (i % 2 ? 1 : 1.5), i * L / 5, L / 4.6, 0, 7, 0.6 - i * 0.07); },
    food: ['silverfin', 'honeycomb'], fight: { level: 3, hp: 210, def: 18, feeds: 3 },
    line: 'Counts its own loops every morning. The answer is always three, and it is always relieved.', model: brookloop, move: loops,
    headAt: [0, 0.38, 0.12], legsAt: [[0, 0.1, -0.52], [0, 0.07, -1.06], [0, 0.03, -1.56]], tailAt: [0, 0.02, -1.98], shadow: 0.3, ink: 0.026,
  },
  {
    id: 'puddlepuff', name: 'Puddlepuff', biome: 'water', where: 'quiet water', small: true, size: 1.35, herd: [4, 6], herds: 5, babies: 3, ...STILL,
    gait: 'own', speed: 0.7, seg: 7, temper: 'curious', swims: true, habits: ['look', 'tilt', 'puff', 'wiggle'], flee: { style: 'balloon', way: 'puffs itself up and floats off like a balloon', at: 0, loud: 8, speed: 2.4, secs: 3.6 },
    voice: { kind: 'own', f: 420, len: 0.4, vol: 0.4 }, call(g, f, L, { osc, hiss }) { osc(g, 'sine', f * 0.8, f * 2.1, 0, L * 0.35, 0, 7, 0.7); hiss(g, 700, 1800, L * 0.4, L * 0.5, 2, 'bandpass', 0.35); },
    food: ['glowcap', 'meadow_wheat'], fight: { level: 1, hp: 90, def: 24, feeds: 1 },
    line: 'Holds its breath when cross and forgets why halfway up.', model: puddlepuff, move: balloon,
    headAt: [0, 0.22, 0], tailAt: [0, 0.23, -0.2], wingsAt: [0.185, 0.2, 0.02], shadow: 0.24, ink: 0.026,
  },
  {
    id: 'skimmerling', name: 'Skimmerling', biome: 'water', where: 'quiet water', small: true, size: 1.2, herd: [4, 7], herds: 5, babies: 2, ...STILL,
    gait: 'own', speed: 2.2, seg: 4, temper: 'shy', swims: true, habits: ['look', 'spin', 'tilt', 'spin'], flee: { style: 'zigzag', way: 'skates off in quick zigzags', at: 3.5, loud: 10, speed: 7, secs: 2.4 },
    voice: { kind: 'own', f: 1250, len: 0.3, vol: 0.3 }, call(g, f, L, { osc }) { osc(g, 'sine', f, f * 1.12, 0, L * 0.3, 0, 7, 0.5); osc(g, 'sine', f * 1.5, f * 1.68, L * 0.32, L * 0.3, 0, 7, 0.45); osc(g, 'sine', f * 1.12, f, L * 0.68, L * 0.3, 0, 7, 0.4); },
    food: ['sunberry', 'honeycomb'], fight: { level: 2, hp: 75, def: 4, feeds: 2 },
    line: 'Writes its name on the pond every morning, and signs it again in case nobody saw.', model: skimmerling, move: skate,
    headAt: [0, 0.3, 0], legsAt: [[0.09, 0.225, 0.08], [-0.09, 0.225, 0.08], [0.09, 0.225, -0.07], [-0.09, 0.225, -0.07]], wingsAt: [0.05, 0.4, -0.09], shadow: 0.26, ink: 0.02,
  },
];
