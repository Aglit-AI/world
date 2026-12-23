// Wildlife: how each kind is built, from forms.js. One builder per kind: build[id](F, q) -> parts, each a list of triangles around its own
// pivot (kinds.js: headAt, legsAt, tailAt, wingsAt): body, head, face (eyes, no ink line), lids (shut eyes), leg, hind, tail, wing, glow.
// q is 1 near and about 0.55 for the simpler far version. Three colours per animal, plus a light neutral.
import * as F from './forms.js';
import { KINDS } from './kinds.js';
import { flock } from './flock.js';

const { tube, mass, plate, ngon, feather, lock, eyes, mark, marks, move, stand, mirror, norm, PI } = F;
const both = (l) => [...l, ...mirror(l)];
const N = (q, n) => Math.max(5, Math.round(n * q));

export const build = {
  ...flock,
  // lilac duck, terracotta shell, teal bill and feet
  domewaddle(q) {
    const LILAC = '#b7a2e0', DEEP = '#8f78c4', CREAM = '#fff1da', CLAY = '#dd7146', RIDGE = '#9c4330', TEAL = '#35aea8', DARK = '#1f7d80', far = q < 0.8;
    // ---- body: a duck's boat-shaped hull, breast up, cream below
    const body = marks(tube([[0, 0.31, -0.42, 0.05, 0.05, 0.04], [0, 0.3, -0.3, 0.19, 0.12, 0.1], [0, 0.27, -0.05, 0.27, 0.16, 0.15], [0, 0.29, 0.22, 0.235, 0.2, 0.16], [0, 0.37, 0.41, 0.13, 0.15, 0.15]], LILAC, { n: N(q, 18), m: N(q, 20), round: [0.1, 0.16] }),
      [[(x, y, z) => 0.265 + Math.max(0, z) * 0.2 - y, CREAM]]);
    // ---- shell: a high dome of three rows of bevelled plates over a scalloped skirt
    const C = [0, 0.365, -0.05], R = [0.32, 0.3, 0.375], on = (yaw, up) => { const d = [Math.sin(yaw) * Math.cos(up), Math.sin(up), Math.cos(yaw) * Math.cos(up)]; return { at: [C[0] + d[0] * R[0], C[1] + d[1] * R[1], C[2] + d[2] * R[2]], n: norm([d[0] / R[0], d[1] / R[1], d[2] / R[2]]) }; };
    body.push(...F.keep(mass(C, R, RIDGE, { n: N(q, 9), m: N(q, 16) }), (x, y) => y - 0.345));
    const tile = (yaw, up, w, l, sides, turn = 0) => { const p = on(yaw, up), f = [0, up > 1.2 ? 0 : 1, up > 1.2 ? 1 : 0]; let t = plate(ngon(sides, w, l, turn), CLAY, { t: 0.034, dome: 0.016, bevel: 0.76, rim: '#c15a38' }); if (!far) t = mark(t, (x, y, z) => (y > 0.03 ? 0.034 - Math.hypot(x, z) : -1), '#f4a56c'); body.push(...stand(t, p.at, p.n, f, -0.006)); };
    tile(0, PI / 2, 0.125, 0.115, 6, PI / 6);
    for (let i = 0; i < 6; i++) tile(i / 6 * PI * 2, 0.83, 0.125, 0.105, 6, PI / 6);
    for (let i = 0; i < (far ? 7 : 9); i++) tile(i / (far ? 7 : 9) * PI * 2 + 0.35, 0.3, 0.12, 0.078, 5, 0);
    // the skirt: twelve flat, overlapping tiles that flare outwards, each with a pale lip
    for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * PI * 2, p = on(a, -0.04), out = [Math.sin(a), 0, Math.cos(a)]; let t = plate(far ? [[-0.1, -0.055], [0.1, -0.055], [0.08, 0.05], [0, 0.08], [-0.08, 0.05]] : [[-0.1, -0.055], [0.1, -0.055], [0.104, 0.02], [0.06, 0.066], [0, 0.08], [-0.06, 0.066], [-0.104, 0.02]], '#c15a38', { t: 0.026, dome: 0.006, bevel: 0.86, rim: RIDGE }); t = mark(t, (x, y, z) => (y > 0 ? z - 0.028 + x * x * 2.2 : -1), CREAM); body.push(...stand(t, [p.at[0] * 1.02, 0.352 - 0.02 * Math.cos(a), (p.at[2] - C[2]) * 1.02 + C[2]], norm([out[0] * 0.62, 1, out[2] * 0.62]), out)); }
    // ---- wing tips showing below the skirt: three feathers a side, the longest dipped in the deep colour
    const wing = []; for (let i = 0; i < 3; i++) wing.push(...move(mark(feather(0.27 - i * 0.045, 0.06, LILAC, { bend: 0.04, point: 0.5, n: N(q, 6) }), (x, y, z, u) => u - 0.68, DEEP), { x: 0.255, y: 0.285 - i * 0.033, z: 0.04 + i * 0.055, ry: PI - 0.12, rz: -1.15, rx: 0.1 }));
    body.push(...both(wing));
    // ---- neck and head
    const head = marks(tube([[0, -0.08, -0.02, 0.135, 0.13], [0, 0.05, 0.03, 0.098, 0.098], [0, 0.17, 0.035, 0.078, 0.08], [0, 0.3, 0.02, 0.085, 0.085]], LILAC, { n: N(q, 12), m: N(q, 14), round: [0.05, 0.05] }), [[(x, y, z) => 0.022 - Math.abs(y - 0.11 - z * 0.25), CREAM]]);
    const skull = mass([0, 0.385, 0.065], [0.165, 0.15, 0.165], LILAC, { n: N(q, 16), m: N(q, 20), bend: (x, y, z) => 1 + 0.12 * Math.max(0, -y) * Math.max(0, z + 0.3) * Math.abs(x) - 0.05 * Math.max(0, y) * Math.max(0, z) });
    head.push(...marks(skull, [[(x, y, z) => 0.085 - Math.hypot((Math.abs(x) - 0.12) * 1.0, (y - 0.318) * 1.2, (z - 0.12) * 0.8), CREAM], [(x, y, z) => 0.026 - Math.hypot(Math.abs(x) - 0.135, (y - 0.335) * 1.5, (z - 0.16) * 0.6), '#f7a3b4'], [(x, y, z) => y - 0.468 + (z - 0.07) * 0.3, DEEP]]));
    // the bill: broad, dished, with a turned-up tip, a darker lower half and two nostrils
    const bill = tube([[0, 0.355, 0.18, 0.068, 0.054, 0.04], [0, 0.345, 0.24, 0.066, 0.036, 0.032], [0, 0.33, 0.295, 0.082, 0.022, 0.023], [0, 0.336, 0.35, 0.074, 0.015, 0.015]], TEAL, { n: N(q, 14), m: N(q, 16), round: [0.02, 0.24] });
    head.push(...marks(bill, [[(x, y, z, u, v) => -v - 0.1, DARK], [(x, y, z, u, v) => (v > 0 ? 0.0085 - Math.hypot(Math.abs(x) - 0.024, (z - 0.255) * 0.6) : -1), DARK]]));
    // crest: three locks swept back and curled up
    for (const [x, l, w, c] of [[0, 1, 0.034, DEEP], [0.03, 0.78, 0.027, LILAC], [-0.03, 0.78, 0.027, LILAC]]) head.push(...lock([[x, 0.5, 0.09], [x * 1.8, 0.585, 0.045], [x * 2.6, 0.605, -0.04 * l], [x * 3.2, 0.565 + 0.01 * l, -0.105 * l], [x * 3.4, 0.575, -0.135 * l]], w * 1.35, c, { n: N(q, 9), m: N(q, 8) }));
    const e = eyes({ x: 0.097, y: 0.402, z: 0.187, yaw: 0.6, pitch: 0.02, r: 0.047, tall: 1.28, iris: '#8a4a1e', glow: '#f2a83c', lid: DEEP, open: 0.92, slant: -0.1 });
    // ---- tail: a fan of five, turned up
    const tail = []; for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.3; tail.push(...move(mark(feather(0.27 - Math.abs(i - 2) * 0.03, 0.056, i % 2 ? LILAC : DEEP, { bend: -0.05, point: 0.35, n: N(q, 6) }), (x, y, z, u) => u - 0.8, CREAM), { ry: PI + a, rx: 0.42, y: -0.02 - Math.abs(i - 2) * 0.008, z: 0.02 })); }
    // ---- leg: thick and scaly to the ankle, then a webbed foot
    const leg = marks(tube([[0, 0.07, -0.005, 0.1, 0.105], [0, -0.03, 0.005, 0.078, 0.08], [0, -0.13, 0, 0.052, 0.054], [0, -0.185, 0.008, 0.056, 0.062]], TEAL, { n: N(q, 9), m: N(q, 12), round: [0.1, 0.08] }), far ? [] : [[(x, y) => Math.sin(y * 105) - 0.72, DARK]]);
    const web = plate([[-0.034, -0.045], [0.034, -0.045], [0.052, 0.03], [0.098, 0.105], [0.05, 0.09], [0, 0.145], [-0.05, 0.09], [-0.098, 0.105], [-0.052, 0.03]], TEAL, { t: 0.022, dome: 0.012, bevel: 0.84, rim: DARK });
    leg.push(...move(web, { y: -0.19, z: 0.02 }));
    return { body, head, face: e.open, lids: e.shut, leg, tail };
  },
};
/** The finished parts of a kind. */
export const partsOf = (k, q) => build[k.id](q);
export { KINDS };
