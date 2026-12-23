// Wildlife: the figures of the other native animals, built like the Domewaddle in folk.js (which joins them; read its notes first).
// Every builder takes q (1 near, about 0.55 far) and returns its parts around the pivots in kinds.js. Left side (+x) only for legs and wings.
import { tube, mass, plate, ngon, feather, lock, eyes, mark, marks, move, stand, mirror, norm, PI, TAU } from './forms.js';

const both = (l) => [...l, ...mirror(l)];
const N = (q, n) => Math.max(5, Math.round(n * q));
const dir = (yaw, up) => [Math.sin(yaw) * Math.cos(up), Math.sin(up), Math.cos(yaw) * Math.cos(up)];
/** A spot on an egg-shaped mass: where, and which way is out. */
const on = (c, r, yaw, up, k = 1) => { const d = dir(yaw, up); return { at: [c[0] + d[0] * r[0] * k, c[1] + d[1] * r[1] * k, c[2] + d[2] * r[2] * k], n: norm([d[0] / r[0], d[1] / r[1], d[2] / r[2]]) }; };
/** Eyes set on a mass, looking the way its skin does (a little more to the front). */
const eyesOn = (c, r, yaw, up, o) => { const p = on(c, r, yaw, up, 0.975); return eyes({ x: p.at[0], y: p.at[1], z: p.at[2], yaw: Math.atan2(p.n[0], p.n[2]) * 0.92, pitch: Math.asin(p.n[1]) * 0.6, ...o }); };
const dot = (x, y, z, r, k = [1, 1, 1]) => (a, b, c) => r - Math.hypot((a - x) * k[0], (b - y) * k[1], (c - z) * k[2]);
const pair = (x, y, z, r, k = [1, 1, 1]) => (a, b, c) => r - Math.hypot((Math.abs(a) - x) * k[0], (b - y) * k[1], (c - z) * k[2]);
/** A cat's or fox's ear, standing on its root: bent plate with a paler inside facing +z. */
const ear = (h, w, color, inner, q, o = {}) => mark(tube([[0, -0.01, 0, w * 0.8, w * 0.3], [0, h * 0.35, 0.004, w, w * 0.3], [0, h * 0.72, 0, w * (o.mid || 0.6), w * 0.2], [0, h, -0.006, w * (o.tip || 0.08), w * 0.06]], color, { n: N(q, 8), m: N(q, 10), round: [0, o.round || 0] }), (x, y, z, u, v) => (v < -0.2 ? w * 0.68 * (1 - u * 0.75) - Math.abs(x) : -1), inner);
const toes = (list, r, color, q) => list.flatMap(([a, l]) => tube([[0, 0.012, 0, r, r], [Math.sin(a) * l * 0.55, 0.016, Math.cos(a) * l * 0.55, r * 0.95, r], [Math.sin(a) * l, 0.004, Math.cos(a) * l, r * 0.45, r * 0.4]], color, { n: N(q, 5), m: N(q, 7), round: [0, 0.2] }));

export const flock = {
  // rust hen behind, dark shaggy bison in front, golden beak and horns, scarlet comb
  cluckhorn(q) {
    const RUST = '#c2683a', DEEP = '#8f4427', MANE = '#53341f', SHAG = '#6d4730', CREAM = '#f6e2bd', GOLD = '#f0b23c', DARKG = '#b97a22', RED = '#df4238', far = q < 0.8;
    const body = marks(tube([[0, 1.0, -0.66, 0.1, 0.1, 0.09], [0, 0.98, -0.45, 0.3, 0.26, 0.23], [0, 0.96, -0.1, 0.4, 0.36, 0.34], [0, 1.06, 0.2, 0.42, 0.42, 0.42], [0, 1.12, 0.46, 0.27, 0.3, 0.34]], RUST, { n: N(q, 16), m: N(q, 20), round: [0.1, 0.16] }), [[(x, y, z) => 0.8 - y + z * 0.12, CREAM]]);
    // the cape of wool, with locks hanging from it in two rows
    body.push(...mass([0, 1.14, 0.2], [0.47, 0.46, 0.38], MANE, { n: N(q, 12), m: N(q, 18), bend: (x, y, z) => 1 + 0.12 * Math.max(0, y) - 0.12 * Math.max(0, -y) }));
    for (const [row, cnt, up, len] of [[0, 11, -0.12, 0.3], [1, 9, 0.42, 0.26]]) for (let i = 0; i < cnt; i++) {
      if (far && i % 2) continue;
      const a = (i + row * 0.5) / cnt * TAU, p = on([0, 1.14, 0.2], [0.47, 0.46, 0.38], a, up), o = p.n, s = Math.cos(a) < -0.5 ? 0.75 : 1;
      body.push(...lock([[p.at[0] * 0.97, p.at[1] + 0.05, 0.2 + (p.at[2] - 0.2) * 0.97], [p.at[0] + o[0] * 0.06, p.at[1] - len * 0.35 * s, p.at[2] + o[2] * 0.06], [p.at[0] + o[0] * 0.05, p.at[1] - len * 0.75 * s, p.at[2] + o[2] * 0.05], [p.at[0] + o[0] * 0.1, p.at[1] - len * s, p.at[2] + o[2] * 0.1 + 0.03]], 0.125, (i + row) % 2 ? SHAG : MANE, { n: N(q, 7), m: N(q, 8), side: [Math.cos(a), 0, -Math.sin(a)], flat: 0.45 }));
    }
    // folded wings: three long feathers over a shoulder
    const wing = []; for (let i = 0; i < 4; i++) wing.push(...move(mark(feather(0.5 - i * 0.05, 0.1, i % 2 ? RUST : DEEP, { bend: 0.05, point: 0.35, n: N(q, 7), t: 0.02 }), (x, y, z, u) => u - 0.78, CREAM), { x: 0.375 - i * 0.004, y: 1.08 - i * 0.075, z: -0.02 + i * 0.03, ry: PI - 0.12, rz: -1.35, rx: 0.12 + i * 0.06 }));
    body.push(...both(wing));
    const hc = [0, 0.05, 0.1], hr = [0.2, 0.19, 0.2];
    const head = marks(mass(hc, hr, MANE, { n: N(q, 14), m: N(q, 18), bend: (x, y, z) => 1 + 0.1 * Math.max(0, -y) * Math.max(0, z) }), [[pair(0.105, 0.075, 0.27, 0.088, [1, 0.95, 0.5]), CREAM]]);
    const beak = tube([[0, 0.0, 0.24, 0.088, 0.07, 0.06], [0, -0.012, 0.33, 0.066, 0.052, 0.05], [0, -0.05, 0.42, 0.03, 0.028, 0.03], [0, -0.095, 0.45, 0.006, 0.006]], GOLD, { n: N(q, 12), m: N(q, 14), round: [0.03, 0.05] });
    head.push(...marks(beak, [[(x, y, z, u, v) => -v - 0.28, DARKG], [(x, y, z, u, v) => (v > 0 ? 0.013 - Math.hypot(Math.abs(x) - 0.032, z - 0.31) : -1), DARKG]]));
    head.push(...both(marks(tube([[0.15, 0.13, 0.05, 0.062, 0.062], [0.27, 0.135, 0.06, 0.054, 0.054], [0.37, 0.21, 0.075, 0.04, 0.04], [0.385, 0.32, 0.09, 0.022, 0.022], [0.345, 0.4, 0.1, 0.004, 0.004]], CREAM, { n: N(q, 14), m: N(q, 10), round: [0, 0.03], side: [0, 0, 1] }), [[(x, y, z, u) => u - 0.72, '#7a5a44'], [(x, y, z, u) => (u < 0.4 ? Math.sin(u * 80) - 0.75 : -1), '#d8bd90']])));
    for (const [z, y, r] of [[0.2, 0.235, 0.05], [0.12, 0.27, 0.064], [0.03, 0.26, 0.054]]) head.push(...mass([0, y, z], [0.024, r, r * 0.78], RED, { n: N(q, 7), m: N(q, 9) }));
    head.push(...both(tube([[0.036, -0.06, 0.29, 0.016, 0.02], [0.044, -0.12, 0.3, 0.032, 0.03], [0.04, -0.175, 0.295, 0.024, 0.022]], RED, { n: N(q, 7), m: N(q, 8), round: [0, 0.35] })));
    for (const [x, l] of [[0, 1], [0.07, 0.8], [-0.07, 0.8]]) head.push(...lock([[x, 0.2, 0.17], [x * 1.5, 0.23, 0.25], [x * 1.7, 0.18, 0.31 * (0.9 + l * 0.1)], [x * 1.5, 0.13, 0.315]], 0.05, SHAG, { n: N(q, 7), m: N(q, 7) }));
    const e = eyesOn(hc, hr, 0.62, 0.13, { r: 0.046, tall: 1.22, iris: '#7a3f12', glow: '#eda23a', lid: SHAG, open: 0.8, slant: 0.22 });
    const leg = tube([[0, 0.06, 0, 0.13, 0.15], [0, -0.09, 0.0, 0.12, 0.13], [0, -0.2, 0, 0.066, 0.07], [0, -0.24, 0, 0.04, 0.04]], RUST, { n: N(q, 9), m: N(q, 12), round: [0.15, 0.06] });
    leg.push(...marks(tube([[0, -0.18, 0, 0.044, 0.046], [0, -0.4, -0.012, 0.036, 0.038], [0, -0.585, 0, 0.044, 0.05]], GOLD, { n: N(q, 9), m: N(q, 9), round: [0, 0.04] }), far ? [] : [[(x, y) => Math.sin(y * 70) - 0.72, DARKG]]), ...move(toes([[0, 0.2], [0.62, 0.17], [-0.62, 0.17], [PI, 0.11]], 0.034, GOLD, q), { y: -0.605 }));
    const tail = []; for (let i = 0; i < 7; i++) { tail.push(...move(mark(feather(0.6 - Math.abs(i - 3) * 0.04, 0.115, i % 2 ? RUST : DEEP, { bend: i % 2 ? 0.05 : -0.05, point: 0.25, n: N(q, 7), t: 0.016 }), (x, y, z, u) => u - 0.82, i % 2 ? GOLD : CREAM), { rx: -0.35 - i * 0.2, rz: PI / 2, ry: PI + (i % 2 ? 0.1 : -0.1), x: i % 2 ? 0.02 : -0.02, y: -0.06, z: 0.1 })); }
    return { body, head, face: e.open, lids: e.shut, leg, tail };
  },

  // a sheep's face on a snail's foot under one great coil of wool
  fleecoil(q) {
    const SKIN = '#f3c9b2', SOLE = '#d99d86', WOOL = '#fbf5e9', SHADE = '#e6d6c2', FACE = '#57434a', GOLD = '#f2b84a', far = q < 0.8;
    const body = marks(tube([[0, 0.03, -0.38, 0.02, 0.02, 0.015], [0, 0.05, -0.24, 0.11, 0.045, 0.04], [0, 0.065, 0, 0.15, 0.07, 0.055], [0, 0.085, 0.16, 0.125, 0.09, 0.07], [0, 0.19, 0.245, 0.082, 0.08, 0.08], [0, 0.29, 0.262, 0.07, 0.07, 0.07]], SKIN, { n: N(q, 16), m: N(q, 16), round: [0.06, 0.05] }), [[(x, y) => 0.032 - y, SOLE]]);
    const path = [], turns = 2.15, steps = 22; for (let i = 0; i <= steps; i++) { const t = i / steps, a = -0.9 - t * turns * TAU, r = 0.018 + Math.pow(t, 0.9) * 0.172, w = 0.05 + t * 0.028; path.push([0, 0.292 + Math.sin(a) * r, -0.07 + Math.cos(a) * r, 0.085 + t * 0.05 - Math.max(0, t - 0.85) * 0.45, w * (1 - Math.max(0, t - 0.9) * 5), w * (1 - Math.max(0, t - 0.9) * 5)]); }
    // tufts: the coil swells and sinks along its length, and every sink is drawn a little darker
    let coil = tube(path, WOOL, { n: far ? 26 : 62, m: N(q, 12), round: [0.02, 0.05] });
    if (!far) coil = mark(coil, (x, y, z, u) => Math.sin(u * 92 + Math.abs(x) * 26) - 0.86, SHADE);
    body.push(...coil);
    if (!far) for (let i = 0; i < 9; i++) { const a = -0.3 + i / 9 * TAU * 0.86; body.push(...mass([0, 0.292 + Math.sin(a) * 0.196, -0.07 + Math.cos(a) * 0.196], [0.105, 0.062, 0.062], WOOL, { n: 6, m: 9 })); }
    const hc = [0, 0.045, 0.045], hr = [0.092, 0.088, 0.1];
    const head = marks(mass(hc, hr, FACE, { n: N(q, 14), m: N(q, 16), bend: (x, y, z) => 1 + 0.18 * Math.max(0, z) * Math.max(0, -y + 0.2) }), [[dot(0, 0.012, 0.15, 0.048, [0.85, 1.1, 0.6]), '#8a6d70'], [(x, y, z) => (z > 0.12 ? 0.0055 - Math.abs(y - 0.004 - Math.abs(x) * 0.5) - Math.max(0, Math.abs(x) - 0.024) : -1), '#3a2a32'], [(x, y, z) => (z > 0.13 ? 0.013 - Math.hypot(x, (y - 0.036) * 1.5) : -1), '#e98f9c']]);
    for (const [x, y, z, r] of [[0, 0.135, 0.03, 0.05], [0.05, 0.12, 0.03, 0.042], [-0.05, 0.12, 0.03, 0.042], [0, 0.12, 0.085, 0.036], [0, 0.11, -0.03, 0.046]]) head.push(...mass([x, y, z], [r, r * 0.8, r], WOOL, { n: N(q, 7), m: N(q, 10) }));
    head.push(...both(move(mark(feather(0.1, 0.032, FACE, { bend: 0.035, point: 0.3, n: N(q, 6), t: 0.012 }), (x, y, z, u, v) => (v < 0 ? 0.016 - Math.abs(x) : -1), '#e9a3a3'), { x: 0.078, y: 0.075, z: 0.03, ry: PI / 2 - 0.25, rx: 0.25 })));
    head.push(...both([...tube([[0.03, 0.14, 0.05, 0.012, 0.012], [0.05, 0.2, 0.06, 0.0095, 0.0095], [0.075, 0.245, 0.065, 0.009, 0.009]], SKIN, { n: N(q, 7), m: N(q, 7), round: [0, 0] }), ...mass([0.08, 0.258, 0.066], [0.022, 0.022, 0.022], GOLD, { n: N(q, 7), m: N(q, 9) })]));
    const e = eyesOn(hc, hr, 0.62, 0.16, { r: 0.026, tall: 1.25, iris: '#6a4a8a', glow: '#c79be8', lid: '#6d565d', open: 0.8, slant: -0.12 });
    return { body, head, face: e.open, lids: e.shut };
  },

  // dusk-violet fox kit with moth wings
  mothkit(q, named = false) {
    const FUR = named ? '#48bb97' : '#8672c4', DEEP = '#5c4a98', CREAM = '#fbeedd', TEAL = '#6fc3c0', ROSE = '#f79bb8', GOLD = '#f1c65c', far = q < 0.8;
    const body = marks(tube([[0, 0.23, -0.2, 0.05, 0.05], [0, 0.225, -0.13, 0.092, 0.085, 0.08], [0, 0.215, 0, 0.092, 0.085, 0.08], [0, 0.24, 0.12, 0.09, 0.09, 0.095], [0, 0.29, 0.17, 0.06, 0.06, 0.07]], FUR, { n: N(q, 14), m: N(q, 16), round: [0.12, 0.12] }), [[(x, y, z) => 0.178 + z * 0.2 - y, CREAM]]);
    for (let i = 0; i < 7; i++) { if (far && i % 2) continue; const a = (i - 3) * 0.5; body.push(...lock([[Math.sin(a) * 0.055, 0.31, 0.14 + Math.cos(a) * 0.03], [Math.sin(a) * 0.1, 0.27, 0.15 + Math.cos(a) * 0.06], [Math.sin(a) * 0.1, 0.215, 0.145 + Math.cos(a) * 0.065], [Math.sin(a) * 0.085, 0.175 - Math.cos(a) * 0.02, 0.14 + Math.cos(a) * 0.06]], 0.045, CREAM, { n: N(q, 7), m: N(q, 7), side: [Math.cos(a), 0, -Math.sin(a)], flat: 0.5 })); }
    const hc = [0, 0.055, 0.03], hr = [0.115, 0.1, 0.1];
    const head = marks(mass(hc, hr, FUR, { n: N(q, 16), m: N(q, 20), bend: (x, y, z) => 1 + 0.16 * Math.max(0, Math.abs(x) - 0.4) * Math.max(0, 0.3 - y) }), [[(x, y, z) => 0.034 + Math.abs(x) * 0.28 - y + (z - 0.1) * 0.12, CREAM], [pair(0.062, 0.066, 0.085, 0.05, [1, 0.9, 0.6]), CREAM], [(x, y, z) => (z > 0 ? 0.017 - Math.hypot(x * 1.7, (y - 0.128) * 0.7) : -1), GOLD]]);
    head.push(...marks(tube([[0, 0.03, 0.1, 0.05, 0.036, 0.034], [0, 0.026, 0.14, 0.032, 0.024, 0.023], [0, 0.028, 0.168, 0.016, 0.014, 0.012]], CREAM, { n: N(q, 9), m: N(q, 12), round: [0, 0.2] }), [[(x, y, z, u, v) => (v > -0.1 ? 0.4 - Math.abs(x) * 30 - (1 - u) * 3 : -1), FUR]]), ...mass([0, 0.036, 0.168], [0.015, 0.011, 0.01], '#3b2747', { n: 6, m: 8 }));
    head.push(...both(move(ear(0.135, 0.052, FUR, ROSE, q), { x: 0.066, y: 0.115, z: 0.02, rz: -0.34, ry: 0.3 })));
    head.push(...both([...tube([[0.024, 0.14, 0.06, 0.006, 0.006], [0.04, 0.19, 0.085, 0.005, 0.005], [0.062, 0.225, 0.115, 0.004, 0.004]], GOLD, { n: 6, m: 5, round: [0, 0] }), ...move(mark(feather(0.12, 0.026, GOLD, { bend: 0.03, point: 0.6, n: N(q, 7), t: 0.006 }), (x, y, z, u) => (far ? -1 : Math.sin(u * 40 + Math.abs(x) * 90) - 0.6), '#c98f35'), { x: 0.045, y: 0.195, z: 0.09, rx: -0.75, ry: 0.5 })]));
    const e = eyesOn(hc, hr, 0.56, 0.06, { r: 0.037, tall: 1.26, iris: '#2f9fa0', glow: '#a8f5de', lid: '#a593dc', open: 0.98, slant: 0.1 });
    // wings: a scalloped fore wing with an eye spot over a rounder hind wing
    const fore = [[0, -0.05], [0.02, 0.05], [0.14, 0.13], [0.29, 0.17], [0.38, 0.12], [0.39, 0.03], [0.35, -0.06], [0.27, -0.1], [0.14, -0.1]], hind = [[0, 0.04], [0.12, 0.05], [0.24, 0], [0.27, -0.08], [0.22, -0.17], [0.13, -0.19], [0.04, -0.11]];
    const cen = (l) => { const c = l.reduce((s, p) => [s[0] + p[0] / l.length, s[1] + p[1] / l.length], [0, 0]); return [l.map((p) => [p[0] - c[0], p[1] - c[1]]), c]; };
    const [f0, fc] = cen(fore), [h0, hc2] = cen(hind);
    const paintW = (t, x0, z0, r, base) => marks(t, [[(x, y, z) => r * 1.0 - Math.hypot(x - x0, z - z0), ROSE], [(x, y, z) => r * 0.62 - Math.hypot(x - x0, z - z0), CREAM], [(x, y, z) => r * 0.36 - Math.hypot(x - x0, z - z0), DEEP], [(x, y, z) => 0.045 - Math.hypot(x, z) * 0.5 - Math.abs(z * 0.4), base]]);
    const wing = [...paintW(move(plate(h0.map((p) => p).reverse(), '#5aa6b4', { t: 0.012, dome: 0.004, bevel: 0.84, rim: DEEP }), { x: hc2[0], y: -0.012, z: hc2[1] - 0.05 }), 0.17, -0.14, 0.035, FUR), ...paintW(move(plate(f0, TEAL, { t: 0.014, dome: 0.006, bevel: 0.86, rim: CREAM }), { x: fc[0], y: 0.006, z: fc[1], rz: 0.05 }), 0.27, 0.05, 0.055, FUR)];
    const tail = marks(tube([[0, 0, 0.02, 0.03, 0.03], [0, 0.02, -0.07, 0.06, 0.06], [0, 0.08, -0.17, 0.085, 0.085], [0, 0.18, -0.22, 0.07, 0.07], [0, 0.27, -0.2, 0.01, 0.01]], FUR, { n: N(q, 14), m: N(q, 12), round: [0.05, 0.04] }), [[(x, y, z, u, v) => u - 0.66 - 0.05 * Math.sin(Math.atan2(x, v) * 5), CREAM]]);
    const leg = marks(tube([[0, 0.05, 0, 0.034, 0.038], [0, -0.05, 0, 0.026, 0.026], [0, -0.12, 0, 0.022, 0.023], [0, -0.145, 0.012, 0.028, 0.02]], FUR, { n: N(q, 9), m: N(q, 10), round: [0.12, 0.12] }), [[(x, y) => -0.09 - y, DEEP]]);
    return { body, head, face: e.open, lids: e.shut, leg, tail, wing };
  },

  // kiln-red roof of scales behind a great painted beak
  kilnscale(q) {
    const HIDE = '#b5785a', CLAY = '#cf6440', LIGHT = '#eda058', DEEP = '#93412f', CREAM = '#f7dfb8', GOLD = '#ffb63c', RED = '#e4503a', DARK = '#33242c', far = q < 0.8;
    const body = marks(tube([[0, 0.31, -0.44, 0.1, 0.1, 0.08], [0, 0.325, -0.28, 0.2, 0.17, 0.15], [0, 0.34, 0, 0.225, 0.2, 0.18], [0, 0.34, 0.24, 0.18, 0.17, 0.15], [0, 0.35, 0.4, 0.1, 0.11, 0.1]], HIDE, { n: N(q, 14), m: N(q, 18), round: [0.1, 0.12] }), [[(x, y) => 0.24 - y, CREAM]]);
    const at = (z) => { const k = Math.max(0.2, Math.sqrt(Math.max(0, 1 - (z / 0.47) ** 2))); return [0.232 * Math.pow(k, 0.7), 0.21 * Math.pow(k, 0.7), 0.33 + 0.015 * k]; };
    const rows = far ? 5 : 7; for (let r = 0; r < rows; r++) { const z = 0.33 - r * (0.72 / (rows - 1)), [w, h, y] = at(z), cnt = r % 2 ? 4 : 5; for (let i = 0; i < cnt; i++) { const a = (i - (cnt - 1) / 2) * 0.52, s = (far ? 1.25 : 1) * (0.78 + 0.25 * w / 0.232); let t = plate([[-0.062 * s, 0.05 * s], [-0.066 * s, -0.03 * s], [-0.035 * s, -0.075 * s], [0, -0.095 * s], [0.035 * s, -0.075 * s], [0.066 * s, -0.03 * s], [0.062 * s, 0.05 * s]].reverse(), (i + r) % 2 ? CLAY : LIGHT, { t: 0.026, dome: 0.012, bevel: 0.76, rim: DEEP }); body.push(...stand(t, [Math.sin(a) * w, y + Math.cos(a) * h, z], norm([Math.sin(a), Math.cos(a), -0.32]), [0, 0, 1], 0)); } }
    const hc = [0, 0.05, 0.05], hr = [0.14, 0.135, 0.15];
    const head = marks(mass(hc, hr, HIDE, { n: N(q, 14), m: N(q, 18) }), [[pair(0.085, 0.055, 0.15, 0.088, [1, 0.95, 0.55]), CREAM]]);
    for (const [x, z, s] of [[0, 0.05, 1], [0.062, 0.01, 0.82], [-0.062, 0.01, 0.82], [0, -0.05, 0.95]]) { const k = [x, 0.05 + 0.137 * Math.sqrt(1 - (x / 0.14) ** 2 - ((z - 0.05) / 0.17) ** 2), z]; head.push(...stand(plate(ngon(6, 0.055 * s, 0.07 * s), x ? LIGHT : CLAY, { t: 0.022, dome: 0.01, bevel: 0.76, rim: DEEP }), k, norm([x * 1.5, 0.14, (z - 0.05) * 0.8 - 0.02]), [0, 0, 1], -0.004)); }
    const beak = tube([[0, 0.02, 0.14, 0.076, 0.09, 0.075], [0, 0.035, 0.24, 0.07, 0.092, 0.072], [0, 0.03, 0.36, 0.055, 0.072, 0.056], [0, -0.015, 0.465, 0.033, 0.042, 0.036], [0, -0.075, 0.51, 0.006, 0.008]], GOLD, { n: N(q, 18), m: N(q, 16), round: [0.05, 0.04] });
    head.push(...marks(beak, [[(x, y, z, u) => 0.03 - Math.abs(u - 0.3 - y * 0.35), RED], [(x, y, z, u) => 0.02 - Math.abs(u - 0.44 - y * 0.35), '#4fb3a6'], [(x, y, z, u) => u - 0.76, DARK], [(x, y, z, u, v) => (u < 0.76 ? 0.035 - Math.abs(v + 0.22) : -1), '#a3502a']]));
    const e = eyesOn(hc, hr, 0.68, 0.14, { r: 0.048, tall: 1.2, iris: '#2d7f96', glow: '#8fe4e4', lid: CLAY, open: 0.97, slant: -0.04 });
    const leg = tube([[0, 0.05, 0, 0.075, 0.085], [0, -0.05, 0.005, 0.06, 0.066], [0, -0.13, 0, 0.05, 0.054], [0, -0.17, 0.02, 0.064, 0.05]], HIDE, { n: N(q, 9), m: N(q, 12), round: [0.12, 0.16] });
    for (const x of [-0.036, 0, 0.036]) leg.push(...tube([[x, -0.165, 0.06, 0.015, 0.016], [x * 1.15, -0.172, 0.1, 0.012, 0.013], [x * 1.2, -0.192, 0.13, 0.002, 0.002]], CREAM, { n: 5, m: N(q, 7), round: [0, 0.05] }));
    const tail = tube([[0, 0, 0.06, 0.13, 0.1], [0, -0.03, -0.1, 0.105, 0.075], [0, -0.1, -0.27, 0.065, 0.045], [0, -0.12, -0.42, 0.012, 0.012]], HIDE, { n: N(q, 10), m: N(q, 12), round: [0.04, 0.05] });
    for (let i = 0; i < 4; i++) for (const s of i < 3 ? [-1, 0, 1] : [0]) { const z = -0.02 - i * 0.105, w = 0.1 - i * 0.022, y = 0.075 - i * 0.04 - i * i * 0.004; tail.push(...stand(plate(ngon(5, 0.052 - i * 0.006, 0.075 - i * 0.007, PI), (i + s + 4) % 2 ? CLAY : LIGHT, { t: 0.02, dome: 0.008, bevel: 0.76, rim: DEEP }), [s * w * 0.78, y - Math.abs(s) * w * 0.4, z], norm([s * 0.9, 1, -0.05]), [0, -0.3, 1], -0.004)); }
    return { body, head, face: e.open, lids: e.shut, leg, tail };
  },

  // desert hare with a gecko's eyes, toe pads and fat banded tail
  jackadune(q, named = false) {
    const SAND = named ? '#ffad91' : '#efbc70', CREAM = '#fff0d2', TEAL = '#3fa198', PLUM = '#80475e', PINK = '#f4a596', far = q < 0.8;
    const spots = [[0.055, 0.3, -0.04, 0.024], [-0.05, 0.285, -0.11, 0.022], [0.012, 0.3, -0.1, 0.02], [0.09, 0.23, -0.12, 0.024], [-0.095, 0.22, -0.06, 0.022], [-0.015, 0.31, -0.02, 0.018], [0.07, 0.2, -0.2, 0.02], [-0.06, 0.21, -0.2, 0.022]];
    const body = marks(tube([[0, 0.14, -0.22, 0.06, 0.06], [0, 0.165, -0.13, 0.115, 0.115, 0.1], [0, 0.2, -0.01, 0.105, 0.105, 0.105], [0, 0.245, 0.09, 0.08, 0.08, 0.1], [0, 0.29, 0.12, 0.055, 0.05, 0.07]], SAND, { n: N(q, 14), m: N(q, 18), round: [0.13, 0.1] }), [[(x, y, z) => 0.125 + Math.max(0, z + 0.05) * 0.75 - y, CREAM], ...spots.slice(0, far ? 4 : 8).map((s) => [dot(s[0], s[1], s[2], s[3] * 1.35, [1, 0.45, 1]), TEAL])]);
    body.push(...both(mass([0.085, 0.14, -0.1], [0.062, 0.095, 0.105], SAND, { n: N(q, 11), m: N(q, 13) })));
    const hc = [0, 0.055, 0.04], hr = [0.105, 0.092, 0.11];
    const head = marks(mass(hc, hr, SAND, { n: N(q, 16), m: N(q, 20), bend: (x, y, z) => 1 + 0.1 * Math.max(0, Math.abs(x) - 0.3) * Math.max(0, 0.2 - y) }), [[(x, y, z) => 0.026 + (z - 0.1) * 0.35 - y, CREAM], [(x, y, z) => (z < 0.05 ? 0.018 - Math.hypot(x, z - 0.0) : -1), TEAL], [(x, y, z) => (z > 0.13 ? 0.0042 - Math.abs(y - 0.026 - Math.abs(x) * 0.35) - Math.max(0, Math.abs(x) - 0.028) : -1), PLUM]]);
    head.push(...mass([0, 0.052, 0.148], [0.017, 0.012, 0.012], '#d0627e', { n: 6, m: 9 }));
    head.push(...both(move(mark(ear(0.3, 0.05, SAND, PINK, q, { mid: 0.92, tip: 0.25, round: 0.1 }), (x, y) => y - 0.24, PLUM), { x: 0.05, y: 0.115, z: 0.01, rz: -0.24, ry: 0.35, rx: -0.12 })));
    const e = eyesOn(hc, hr, 0.62, 0.16, { r: 0.034, tall: 1.18, iris: '#f0b12e', glow: '#ffe486', lid: '#dba257', open: 0.9, slant: 0.1, slit: true });
    const pads = (r, z, y) => [-0.032, 0, 0.032].flatMap((x) => mass([x, y, z - Math.abs(x) * 0.4], [r, r * 0.62, r], TEAL, { n: N(q, 6), m: N(q, 8) }));
    const leg = [...tube([[0, 0.06, -0.01, 0.034, 0.038], [0, -0.03, 0, 0.024, 0.026], [0, -0.075, 0.006, 0.024, 0.022], [0, -0.088, 0.04, 0.03, 0.014]], SAND, { n: N(q, 9), m: N(q, 10), round: [0.1, 0.1] }), ...pads(0.016, 0.068, -0.09)];
    const hind = [...tube([[0, 0.02, -0.06, 0.035, 0.04], [0, -0.08, -0.05, 0.03, 0.03], [0, -0.112, 0.02, 0.036, 0.02], [0, -0.114, 0.09, 0.036, 0.016]], SAND, { n: N(q, 10), m: N(q, 10), round: [0.12, 0.1] }), ...pads(0.018, 0.118, -0.118)];
    const tail = marks(tube([[0, 0, 0.04, 0.05, 0.05], [0, -0.03, -0.07, 0.078, 0.07], [0, -0.02, -0.19, 0.07, 0.06], [0, 0.07, -0.3, 0.036, 0.034], [0, 0.15, -0.33, 0.006, 0.006]], SAND, { n: far ? 14 : 30, m: N(q, 12), round: [0.06, 0.04] }), [[(x, y, z, u) => (u > 0.12 ? Math.sin((u - 0.12) * 36) - 0.05 : -1), PLUM]]);
    return { body, head, face: e.open, lids: e.shut, leg, hind, tail };
  },

  // snow seal with an owl's heart-shaped face
  hushfin(q, named = false) {
    const SNOW = named ? '#ffdfaa' : '#f5f8ff', SKY = '#b9c9e6', SLATE = '#7d92bd', NIGHT = '#4b5d8c', GOLD = '#f5b544', far = q < 0.8;
    const flecks = [[0, 0.44, 0.06], [0.1, 0.4, -0.02], [-0.1, 0.4, -0.02], [0, 0.42, -0.1], [0.11, 0.35, -0.17], [-0.11, 0.35, -0.17], [0, 0.35, -0.24], [0.17, 0.32, 0.03], [-0.17, 0.32, 0.03]];
    const body = marks(tube([[0, 0.12, -0.47, 0.05, 0.045], [0, 0.15, -0.32, 0.14, 0.12, 0.11], [0, 0.2, -0.05, 0.25, 0.22, 0.19], [0, 0.23, 0.18, 0.24, 0.23, 0.22], [0, 0.31, 0.32, 0.16, 0.17, 0.19]], SNOW, { n: N(q, 16), m: N(q, 20), round: [0.08, 0.15] }), [[(x, y, z) => y - 0.2 - Math.max(0, z) * 0.35 + Math.max(0, -z) * 0.22 + 0.01 * Math.sin(z * 55), SKY], ...flecks.slice(0, far ? 4 : 9).map(([x, y, z]) => [dot(x, y, z, 0.034, [1, 0.35, 0.66]), SLATE])]);
    const hc = [0, 0.07, 0.03], hr = [0.205, 0.19, 0.18];
    // the heart: two round discs that meet at the brow and run together to a point under the beak
    const heart = (k) => (x, y, z) => (z > hc[2] - 0.03 ? k - Math.hypot((Math.abs(x) - 0.072) * 0.92, (y - 0.085) * (y > 0.085 ? 1.02 : 0.72) + Math.abs(x) * (y < 0.085 ? 0.34 : 0)) : -1);
    const head = marks(mass(hc, hr, SKY, { n: N(q, 18), m: N(q, 24), bend: (x, y, z) => 1 - 0.06 * Math.max(0, z - 0.5) }), [[heart(0.125), SLATE], [heart(0.108), SNOW], [pair(0.13, 0.015, 0.16, 0.024, [1, 1.5, 0.5]), '#f9b9ca']]);
    head.push(...marks(tube([[0, 0.075, 0.195, 0.022, 0.022], [0, 0.05, 0.235, 0.026, 0.024], [0, 0.005, 0.238, 0.014, 0.014], [0, -0.022, 0.222, 0.002, 0.002]], GOLD, { n: N(q, 9), m: N(q, 10), round: [0.1, 0.05] }), [[(x, y) => 0.014 - y, '#c98525']]));
    head.push(...both([...lock([[0.1, 0.215, 0.05], [0.15, 0.27, 0.035], [0.19, 0.31, 0.0], [0.215, 0.35, -0.045]], 0.052, SLATE, { n: N(q, 8), m: N(q, 8) }), ...lock([[0.13, 0.19, 0.03], [0.18, 0.225, 0.01], [0.225, 0.24, -0.03]], 0.036, NIGHT, { n: N(q, 7), m: N(q, 7) })]));
    const e = eyesOn(hc, hr, 0.42, 0.1, { r: 0.05, tall: 1.16, iris: '#26406e', glow: '#6fb0ea', lid: SKY, open: 0.86, slant: -0.05 });
    // flippers: an arm with four broad feathers
    const wing = tube([[-0.02, 0.02, 0, 0.06, 0.04], [0.09, -0.05, -0.01, 0.062, 0.028], [0.18, -0.115, -0.04, 0.045, 0.018]], SKY, { n: N(q, 9), m: N(q, 12), round: [0.1, 0.15], side: [0, 0, 1] });
    for (let i = 0; i < 4; i++) wing.push(...move(mark(feather(0.2 - i * 0.02, 0.044, i % 2 ? SLATE : SKY, { bend: 0.03, point: 0.3, n: N(q, 6), t: 0.014 }), (x, y, z, u) => u - 0.74, SNOW), { x: 0.13 - i * 0.03, y: -0.085 + i * 0.022, z: -0.02 - i * 0.02, ry: PI / 2 + 0.25 + i * 0.33, rx: 0.42 - i * 0.05 }));
    const tail = both([0, 1].flatMap((i) => move(mark(feather(0.24 - i * 0.05, 0.062, i ? SLATE : SKY, { bend: 0.02, point: 0.25, n: N(q, 6), t: 0.018 }), (x, y, z, u) => u - 0.76, i ? SNOW : SLATE), { x: 0.02, y: -0.01 + i * 0.012, z: 0.02, ry: PI - 0.42 + i * 0.3 })));
    return { body, head, face: e.open, lids: e.shut, wing, tail };
  },

  // penguin with a ram's curled horns and a woolly collar
  curlbeak(q) {
    const BLUE = '#4c639c', DEEP = '#34447a', CREAM = '#fff4de', WOOL = '#fdf8ee', SHADE = '#e4d9c6', HORN = '#e2b878', RING = '#b98750', ORANGE = '#ff9a3c', DARKO = '#cf6d1e', far = q < 0.8;
    const body = marks(tube([[0, 0.09, -0.02, 0.15, 0.13, 0.13], [0, 0.22, -0.02, 0.235, 0.21, 0.21], [0, 0.4, 0, 0.235, 0.21, 0.21], [0, 0.58, 0.01, 0.175, 0.16, 0.16], [0, 0.72, 0.02, 0.11, 0.11, 0.11]], BLUE, { n: N(q, 16), m: N(q, 22), round: [0.12, 0.08] }), [[(x, y, z) => (z > 0 ? 0.172 * Math.sqrt(Math.max(0, 1 - ((y - 0.34) / 0.36) ** 2)) - Math.abs(x) : -1), CREAM]]);
    const cnt = far ? 8 : 13; for (const [r, y, s, off] of far ? [[0.15, 0.655, 0.085, 0]] : [[0.155, 0.625, 0.062, 0], [0.13, 0.69, 0.056, 0.5]]) for (let i = 0; i < cnt; i++) { const a = (i + off) / cnt * TAU; body.push(...mass([Math.sin(a) * r, y - Math.cos(a) * 0.022, Math.cos(a) * r * 0.95 + 0.012], [s, s * 0.9, s], (i + off * 2) % 3 === 0 ? SHADE : WOOL, { n: 6, m: 8 })); }
    const hc = [0, 0.07, 0.005], hr = [0.16, 0.155, 0.155];
    const head = marks(mass(hc, hr, BLUE, { n: N(q, 16), m: N(q, 20) }), [[(x, y, z) => (z > 0.02 ? 0.1 - Math.hypot((Math.abs(x) - 0.062) * 1.0, (y - 0.055) * 0.95) : -1), CREAM], [pair(0.112, 0.022, 0.1, 0.022, [1, 1.5, 0.5]), '#ffb3a4']]);
    for (const [x, y, z, s] of [[0, 0.215, 0.03, 0.055], [0.05, 0.205, 0.01, 0.046], [-0.05, 0.205, 0.01, 0.046], [0, 0.21, -0.04, 0.05]]) head.push(...mass([x, y, z], [s, s * 0.8, s], WOOL, { n: 6, m: 9 }));
    head.push(...marks(tube([[0, 0.05, 0.135, 0.046, 0.034, 0.032], [0, 0.045, 0.19, 0.034, 0.026, 0.022], [0, 0.025, 0.25, 0.015, 0.014, 0.012], [0, 0.0, 0.272, 0.003, 0.003]], ORANGE, { n: N(q, 11), m: N(q, 12), round: [0.03, 0.05] }), [[(x, y, z, u, v) => -v - 0.2, DARKO]]));
    // horns: from the temple back, down and round to the front again
    const path = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = 1.75 + t * 5.0, r = 0.1 - t * 0.052; path.push([0.125 + t * 0.075, 0.075 + Math.sin(a) * r, -0.03 + Math.cos(a) * -r, 0.044 * (1 - t * 0.88), 0.044 * (1 - t * 0.88)]); }
    head.push(...both(mark(tube(path, HORN, { n: far ? 14 : 34, m: N(q, 10), round: [0.03, 0.03] }), (x, y, z, u) => Math.sin(u * 72) - 0.45, RING)));
    const e = eyesOn(hc, hr, 0.44, 0.06, { r: 0.037, tall: 1.26, iris: '#5a3a86', glow: '#b48be8', lid: BLUE, open: 0.86, slant: -0.08 });
    const wingR = plate([[-0.085, 0.02], [-0.06, 0.12], [0, 0.17], [0.05, 0.12], [0.075, 0], [0.07, -0.14], [0.02, -0.2], [-0.05, -0.17], [-0.085, -0.08]].reverse(), BLUE, { t: 0.03, dome: 0.02, bevel: 0.74, rim: DEEP });
    const flap = mark(stand(wingR, [-0.012, -0.15, 0], [1, 0.3, 0], [0, 1, 0]), (x, y) => -0.27 - y, CREAM);
    const web = plate([[-0.036, -0.045], [0.036, -0.045], [0.054, 0.03], [0.1, 0.105], [0.05, 0.095], [0, 0.145], [-0.05, 0.095], [-0.1, 0.105], [-0.054, 0.03]], ORANGE, { t: 0.024, dome: 0.012, bevel: 0.82, rim: DARKO });
    const leg = [...tube([[0, 0.03, 0, 0.055, 0.055], [0, -0.04, 0, 0.036, 0.036], [0, -0.08, 0.005, 0.034, 0.036]], ORANGE, { n: N(q, 6), m: N(q, 9), round: [0.1, 0.05] }), ...move(web, { y: -0.09, z: 0.03 })];
    const tail = [[0, 0, -0.03, 0.07], [0.045, 0.02, -0.03, 0.05], [-0.045, 0.02, -0.03, 0.05], [0, 0.05, -0.04, 0.052], [0, 0.0, -0.085, 0.045]].flatMap(([x, y, z, s], i) => mass([x, y, z], [s, s, s], i === 3 ? SHADE : WOOL, { n: 6, m: 9 }));
    return { body, head, face: e.open, lids: e.shut, wing: flap, leg, tail };
  },

  // slim deer under a squirrel's plume, twigs in leaf for antlers
  plumebuck(q) {
    const FOX = '#cc7743', DEEP = '#8f4a2a', CREAM = '#fff0d6', BARK = '#80583c', LEAF = '#52b78c', LIME = '#a4db85', far = q < 0.8;
    const spots = []; for (const [x, z] of [[0.05, 0.1], [0.075, -0.02], [0.045, -0.12], [0.085, -0.2], [0.03, 0.0]]) spots.push([pair(x, 0.745 - x * 0.35, z, 0.02, [1, 0.6, 1]), CREAM]);
    const body = marks(tube([[0, 0.61, -0.33, 0.075, 0.08], [0, 0.61, -0.2, 0.135, 0.14, 0.13], [0, 0.6, 0, 0.125, 0.135, 0.125], [0, 0.625, 0.18, 0.125, 0.14, 0.15], [0, 0.7, 0.29, 0.085, 0.09, 0.12]], FOX, { n: N(q, 16), m: N(q, 18), round: [0.1, 0.1] }), [[(x, y, z) => 0.545 + Math.max(0, z - 0.1) * 0.75 - y, CREAM], ...(far ? [] : spots)]);
    const hc = [0, 0.27, 0.1], hr = [0.092, 0.088, 0.105];
    const head = marks(tube([[0, -0.07, -0.02, 0.085, 0.09], [0, 0.05, 0.015, 0.064, 0.066], [0, 0.17, 0.045, 0.054, 0.056], [0, 0.27, 0.075, 0.06, 0.06]], FOX, { n: N(q, 11), m: N(q, 13), round: [0.05, 0.05] }), [[(x, y, z) => z - 0.045 - Math.max(0, y) * 0.22 - Math.abs(x) * 0.4 + 0.02, CREAM]]);
    head.push(...marks(mass(hc, hr, FOX, { n: N(q, 14), m: N(q, 18) }), [[(x, y, z) => 0.232 - y + (z - 0.1) * 0.12, CREAM]]));
    head.push(...marks(tube([[0, 0.245, 0.15, 0.06, 0.052, 0.046], [0, 0.232, 0.215, 0.041, 0.034, 0.032], [0, 0.228, 0.258, 0.03, 0.026, 0.024]], CREAM, { n: N(q, 9), m: N(q, 12), round: [0, 0.22] }), [[(x, y, z, u, v) => v - 0.35 + u * 0.35 - Math.abs(x) * 5, FOX], [(x, y, z, u, v) => (z > 0.225 ? 0.004 - Math.abs(y - 0.219 - Math.abs(x) * 0.25) : -1), DEEP]]), ...mass([0, 0.246, 0.262], [0.021, 0.015, 0.014], '#46293a', { n: 6, m: 9 }));
    head.push(...both(move(mark(feather(0.17, 0.046, FOX, { bend: -0.01, point: 0.55, n: N(q, 7), t: 0.016 }), (x, y, z, u, v) => (v < 0 && u > 0.08 ? 0.026 * (1 - u * 0.7) - Math.abs(x) : -1), '#f7b9a4'), { x: 0.066, y: 0.315, z: 0.05, ry: PI / 2 - 0.35, rx: -0.38, rz: -0.6 })));
    const twig = (l, r) => tube(l.map((p, i) => [...p, r * (1 - i / l.length * 0.7), r * (1 - i / l.length * 0.7)]), BARK, { n: N(q, 8), m: N(q, 6), round: [0, 0.04] });
    const leaf = (x, y, z, l, ry, rx, c) => move(far ? feather(l, l * 0.3, c, { bend: 0.01, n: 4 }) : mark(feather(l, l * 0.3, c, { bend: 0.015, point: 0.7, n: 6, t: 0.008 }), (a, b, d, u, v) => (v > 0 ? 0.0032 - Math.abs(a) : -1), CREAM), { x, y, z, ry, rx });
    head.push(...both([...twig([[0.036, 0.33, 0.075], [0.062, 0.42, 0.055], [0.1, 0.5, 0.05], [0.11, 0.6, 0.075]], 0.017), ...twig([[0.07, 0.44, 0.055], [0.13, 0.475, 0.075], [0.175, 0.54, 0.08]], 0.012), ...twig([[0.1, 0.51, 0.05], [0.15, 0.565, 0.02], [0.17, 0.635, 0.015]], 0.01),
      ...leaf(0.11, 0.595, 0.075, 0.1, 0.3, -1.1, LEAF), ...leaf(0.11, 0.59, 0.075, 0.075, -1.3, -0.5, LIME), ...leaf(0.175, 0.535, 0.08, 0.095, 1.2, -0.75, LEAF), ...leaf(0.17, 0.63, 0.015, 0.09, 1.9, -0.9, LIME), ...leaf(0.09, 0.47, 0.055, 0.07, -0.6, -0.3, LEAF)]));
    const e = eyesOn(hc, hr, 0.86, 0.12, { r: 0.034, tall: 1.28, iris: '#3f7a4c', glow: '#a8dc7a', lid: '#b4633a', open: 0.9, slant: 0.05 });
    const leg = marks(tube([[0, 0.08, -0.01, 0.062, 0.08], [0, -0.06, 0, 0.043, 0.05], [0, -0.2, 0.006, 0.026, 0.03], [0, -0.25, 0.004, 0.029, 0.031], [0, -0.4, -0.004, 0.02, 0.022], [0, -0.445, 0, 0.027, 0.03]], FOX, { n: N(q, 14), m: N(q, 10), round: [0.1, 0.02] }), [[(x, y) => -0.27 - y, CREAM]]);
    leg.push(...tube([[0, -0.43, 0.0, 0.03, 0.033], [0, -0.465, 0.008, 0.035, 0.04], [0, -0.5, 0.012, 0.037, 0.043]], '#4c3140', { n: 5, m: N(q, 9), round: [0.02, 0.02] }));
    const tail = marks(tube([[0, -0.02, 0.03, 0.045, 0.045], [0, 0.03, -0.09, 0.075, 0.08], [0, 0.17, -0.18, 0.11, 0.125], [0, 0.36, -0.18, 0.125, 0.14], [0, 0.52, -0.2, 0.105, 0.12], [0, 0.6, -0.31, 0.065, 0.075], [0, 0.545, -0.4, 0.008, 0.008]], FOX, { n: N(q, 22), m: N(q, 16), round: [0.04, 0.03] }), [[(x, y, z, u, v) => (v < -0.15 ? 0.05 + u * 0.02 - Math.abs(x) + 0.012 * Math.sin(u * 60) : -1), DEEP], [(x, y, z, u, v) => u - 0.8 + 0.03 * Math.sin(Math.atan2(x * 9, v) * 4), CREAM]]);
    if (!far) for (const [y, z, s] of [[0.2, -0.27, 1], [0.36, -0.3, 1.05]]) tail.push(...both(lock([[0.075, y, z + 0.06], [0.115 * s, y + 0.06, z + 0.03], [0.125 * s, y + 0.13, z + 0.02], [0.105 * s, y + 0.2, z + 0.03]], 0.04, FOX, { n: 7, m: 7 })));
    return { body, head, face: e.open, lids: e.shut, leg, tail };
  },

  // stilt-legged crane with a lemur's mask and ringed tail
  ringstilt(q) {
    const LILAC = '#cdc3ea', PLUM = '#4a3f68', MID = '#8f84b8', WHITE = '#fdf9ff', AMBER = '#ffa03a', LEG = '#ea9d5c', DARKL = '#b86f3a', far = q < 0.8;
    const body = marks(tube([[0, 0.9, -0.3, 0.05, 0.05], [0, 0.9, -0.18, 0.115, 0.11, 0.1], [0, 0.885, 0, 0.145, 0.145, 0.13], [0, 0.9, 0.16, 0.115, 0.115, 0.125], [0, 0.95, 0.235, 0.06, 0.065, 0.08]], LILAC, { n: N(q, 15), m: N(q, 18), round: [0.1, 0.12] }), [[(x, y, z) => 0.85 + Math.max(0, z) * 0.25 - y, WHITE]]);
    for (let i = 0; i < 7; i++) { if (far && i % 2) continue; const a = (i - 3) * 0.36; body.push(...lock([[Math.sin(a) * 0.07, 0.95, 0.18 + Math.cos(a) * 0.045], [Math.sin(a) * 0.12, 0.89, 0.18 + Math.cos(a) * 0.065], [Math.sin(a) * 0.12, 0.81, 0.17 + Math.cos(a) * 0.06], [Math.sin(a) * 0.1, 0.745, 0.17 + Math.cos(a) * 0.05]], 0.042, WHITE, { n: N(q, 7), m: N(q, 7), side: [Math.cos(a), 0, -Math.sin(a)], flat: 0.45 })); }
    const hc = [0, 0.445, 0.065], hr = [0.122, 0.112, 0.112];
    const head = marks(tube([[0, -0.03, 0.0, 0.055, 0.055], [0, 0.08, 0.05, 0.042, 0.042], [0, 0.2, 0.06, 0.036, 0.036], [0, 0.32, 0.03, 0.039, 0.039], [0, 0.41, 0.045, 0.05, 0.05]], LILAC, { n: N(q, 14), m: N(q, 12), round: [0.04, 0.05] }), [[(x, y) => 0.02 - Math.abs(y - 0.27), PLUM]]);
    head.push(...marks(mass(hc, hr, WHITE, { n: N(q, 16), m: N(q, 20) }), [[(x, y, z) => y - 0.49 + Math.max(0, z - 0.06) * 0.55 - Math.abs(x) * 0.12, MID], [(x, y, z) => (z > 0.06 ? 0.057 - Math.hypot((Math.abs(x) - 0.056) * 0.92, (y - 0.455) * 0.92 + (Math.abs(x) - 0.056) * 0.3) : -1), PLUM]]));
    head.push(...both(marks(move(mass([0, 0.03, 0], [0.044, 0.052, 0.022], MID, { n: N(q, 9), m: N(q, 12) }), { x: 0.088, y: 0.525, z: 0.035, rz: -0.5, ry: 0.25 }), [[(x, y, z) => (z > 0.035 ? 0.03 - Math.hypot(Math.abs(x) - 0.102, (y - 0.551) * 0.85) : -1), '#ffdbe8']])));
    head.push(...marks(tube([[0, 0.42, 0.15, 0.03, 0.026, 0.026], [0, 0.412, 0.21, 0.02, 0.018], [0, 0.395, 0.29, 0.011, 0.01], [0, 0.38, 0.35, 0.002, 0.002]], PLUM, { n: N(q, 10), m: N(q, 10), round: [0.04, 0.04] }), [[(x, y, z, u) => 0.08 - Math.abs(u - 0.18), AMBER]]));
    const e = eyesOn(hc, hr, 0.5, 0.08, { r: 0.037, tall: 1.1, iris: '#e27a18', glow: '#ffd05a', lid: '#6a5c8e', open: 0.96, slant: 0.05 });
    const wing = tube([[0.0, 0.03, 0.08, 0.035, 0.06], [0.028, 0.01, 0.0, 0.034, 0.095], [0.028, -0.02, -0.12, 0.026, 0.08], [0.02, -0.05, -0.22, 0.01, 0.03]], MID, { n: N(q, 11), m: N(q, 12), round: [0.12, 0.08] });
    for (let i = 0; i < 4; i++) wing.push(...move(mark(feather(0.3 - i * 0.035, 0.042, i % 2 ? WHITE : PLUM, { bend: 0.03, point: 0.4, n: N(q, 6), t: 0.01 }), (x, y, z, u) => u - 0.78, i % 2 ? PLUM : WHITE), { x: 0.046 - i * 0.003, y: 0.005 - i * 0.036, z: -0.07 + i * 0.012, ry: PI - 0.06, rz: -1.35, rx: 0.2 + i * 0.05 }));
    const leg = [...tube([[0, 0.07, 0, 0.056, 0.064], [0, -0.05, 0, 0.044, 0.05], [0, -0.12, 0, 0.02, 0.022]], LILAC, { n: N(q, 8), m: N(q, 10), round: [0.12, 0.1] }), ...marks(tube([[0, -0.1, 0, 0.017, 0.017], [0, -0.34, -0.006, 0.0145, 0.0145], [0, -0.38, -0.008, 0.026, 0.026], [0, -0.42, -0.006, 0.0145, 0.0145], [0, -0.74, 0, 0.0155, 0.0155]], LEG, { n: N(q, 22), m: N(q, 8), round: [0, 0] }), [[(x, y) => 0.03 - Math.abs(y + 0.38), DARKL]]), ...move(toes([[0, 0.13], [0.6, 0.11], [-0.6, 0.11], [PI, 0.07]], 0.0155, LEG, q), { y: -0.758 })];
    const path = []; for (let i = 0; i <= 9; i++) { const a = i / 9; path.push([0, a * 0.66 - 0.01, -0.02 - Math.sin(a * 2.6) * 0.18 + a * a * 0.1, 0.05 - Math.abs(a - 0.45) * 0.02 - (a > 0.9 ? 0.02 : 0), 0.05 - Math.abs(a - 0.45) * 0.02 - (a > 0.9 ? 0.02 : 0)]); }
    const tail = mark(tube(path, WHITE, { n: far ? 20 : 40, m: N(q, 12), round: [0.03, 0.08] }), (x, y, z, u) => Math.sin(u * 38 + 1) + 0.05, PLUM);
    return { body, head, face: e.open, lids: e.shut, leg, tail, wing };
  },

  // frilled salamander with a beetle's amber wing cases and a firefly's lamp
  glimmerfrill(q) {
    const ROSE = '#f9a5c2', PALE = '#ffe6ee', DEEP = '#d9688f', TEAL = '#33b3aa', MINT = '#a6f5de', AMBER = '#f2a232', RUSTY = '#b9582a', far = q < 0.8;
    const body = marks(tube([[0, 0.11, -0.21, 0.045, 0.045], [0, 0.115, -0.1, 0.085, 0.07, 0.065], [0, 0.12, 0.04, 0.092, 0.075, 0.072], [0, 0.13, 0.16, 0.07, 0.06, 0.06]], ROSE, { n: N(q, 13), m: N(q, 16), round: [0.1, 0.12] }), [[(x, y) => 0.098 - y, PALE]]);
    const hc = [0, 0.03, 0.055], hr = [0.135, 0.085, 0.105];
    const head = marks(mass(hc, hr, ROSE, { n: N(q, 16), m: N(q, 22), bend: (x, y, z) => 1 + 0.1 * Math.max(0, Math.abs(x) - 0.5) * Math.max(0, z + 0.3) }), [[(x, y, z) => 0.004 + Math.abs(x) * 0.16 - y, PALE], [(x, y, z) => (z > 0.07 ? 0.0045 - Math.abs(y - 0.0 - x * x * 3.4) - Math.max(0, Math.abs(x) - 0.066) * 2 : -1), '#a8406c'], [pair(0.098, 0.022, 0.12, 0.018, [1, 1.4, 0.6]), '#ff7fa8'], ...(far ? [] : [[pair(0.03, 0.105, 0.06, 0.013), DEEP], [dot(0, 0.112, 0.03, 0.011), DEEP]])]);
    // three gill plumes a side: a stem with a fringe, mint at the tips
    for (let i = 0; i < 3; i++) { const a = 0.95 - i * 0.62, l = 0.17 - Math.abs(i - 0.6) * 0.018, x0 = 0.112, y0 = 0.05 + Math.sin(a) * 0.03, z0 = 0.02 - i * 0.006; const tip = (k) => [x0 + Math.cos(a) * l * k, y0 + Math.sin(a) * l * k + 0.02 * k * k, z0 - 0.05 * k];
      head.push(...both([...tube([[...tip(0), 0.015, 0.015], [...tip(0.5), 0.011, 0.011], [...tip(1), 0.004, 0.004]], ROSE, { n: N(q, 7), m: N(q, 7), round: [0, 0.1] }), ...[0.35, 0.6, 0.85].flatMap((k, j) => (far && j === 0 ? [] : [-1, 1].flatMap((s) => { const p = tip(k), b = a + s * 0.75, m = 0.055 - j * 0.008; return mark(lock([p, [p[0] + Math.cos(b) * m * 0.6, p[1] + Math.sin(b) * m * 0.6, p[2] - 0.008], [p[0] + Math.cos(b) * m * 1.15, p[1] + Math.sin(b) * m * 1.15, p[2] - 0.02]], 0.0155, TEAL, { n: N(q, 6), m: 6 }), (x, y, z, u) => u - 0.6, MINT); })))])); }
    const e = eyesOn(hc, hr, 0.62, 0.42, { r: 0.032, tall: 1.2, iris: '#7a2f66', glow: '#f07fc0', lid: DEEP, open: 0.95, slant: -0.1 });
    // wing cases: two polished half shells that meet along the back
    const cases = marks(tube([[0.028, 0, 0.03, 0.02, 0.02, 0.012], [0.042, 0.012, -0.03, 0.048, 0.036, 0.02], [0.042, 0.004, -0.13, 0.05, 0.034, 0.02], [0.03, -0.022, -0.21, 0.018, 0.014, 0.01]], AMBER, { n: N(q, 12), m: N(q, 14), round: [0.1, 0.12] }), [[(x, y, z) => (y > 0 ? 0.0145 - Math.hypot(x - 0.06, z + 0.035) : -1), RUSTY], [(x, y, z) => (y > 0 ? 0.0135 - Math.hypot(x - 0.05, z + 0.105) : -1), RUSTY], [(x, y, z, u, v) => (v > 0.4 ? 0.008 - Math.hypot((x - 0.03) * 1.6, (z + 0.045) * 0.3) : -1), '#ffe3a0'], [(x, y) => 0.0 - y - 0.004, RUSTY]]);
    const leg = [...tube([[-0.012, 0.03, 0, 0.026, 0.028], [0.008, -0.02, 0, 0.019, 0.02], [0.012, -0.05, 0.004, 0.018, 0.018]], ROSE, { n: N(q, 7), m: N(q, 9), round: [0.12, 0.1] }), ...move([[-0.6], [0], [0.6]].flatMap(([a]) => mass([Math.sin(a) * 0.026, 0, Math.cos(a) * 0.026], [0.013, 0.009, 0.017], PALE, { n: 5, m: 7 })), { x: 0.012, y: -0.06, z: 0.008 })];
    const tail = [...marks(tube([[0, 0, 0.03, 0.05, 0.05], [0, 0, -0.07, 0.04, 0.042], [0, 0.03, -0.16, 0.024, 0.028], [0, 0.075, -0.215, 0.014, 0.016]], ROSE, { n: N(q, 11), m: N(q, 11), round: [0.05, 0.1] }), [[(x, y, z) => -0.022 - y - z * 0.1, PALE]]), ...stand(plate([[-0.012, 0.09], [0.038, 0.03], [0.05, -0.03], [0.036, -0.09], [0, -0.115], [-0.006, 0]].reverse(), TEAL, { t: 0.01, dome: 0.004, bevel: 0.75, rim: MINT }), [0, 0.052, -0.095], [1, 0, 0], [0, 0, 1], -0.005)];
    const glow = [...mass([0, 0.1, -0.235], [0.05, 0.054, 0.05], '#f4ff8a', { n: N(q, 10), m: N(q, 12) })];
    return { body, head, face: e.open, lids: e.shut, leg, tail, wing: cases, glow };
  },
};
