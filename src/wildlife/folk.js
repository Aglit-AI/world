// Wildlife: how each kind is built, from forms.js. One builder per kind: build[id](F, q) -> parts, each a list of triangles around its own
// pivot (kinds.js: headAt, legsAt, tailAt, wingsAt): body, head, face (eyes, no ink line), lids (shut eyes), leg, hind, tail, wing, glow.
// q is 1 near and about 0.55 for the simpler far version. Three colours per animal, plus a light neutral.
import * as F from './forms.js';
import { KINDS } from './kinds.js';
import { flock } from './flock.js';

const { tube, mass, eyes, marks, mirror, norm, PI } = F;
const both = (l) => [...l, ...mirror(l)];
const N = (q, n) => Math.max(5, Math.round(n * q));

export const build = {
  ...flock,
  // a living teapot: plump lilac grazer, a turned-up snout for a spout, a looped tail for a handle, a glazed clay lid with a knob
  domewaddle(q) {
    const LILAC = '#b9a5e4', DEEP = '#8a73c2', BLUSH = '#f3a3b8', CREAM = '#fff1da', CLAY = '#d9683f', BAND = '#a8482f', GOLD = '#f2c04e', HOOF = '#5b4a86', far = q < 0.8;
    // ---- body: round as a pot, pale underneath
    const body = marks(tube([[0, 0.31, -0.44, 0.1, 0.1, 0.08], [0, 0.31, -0.3, 0.255, 0.18, 0.155], [0, 0.305, 0, 0.315, 0.2, 0.18], [0, 0.32, 0.27, 0.25, 0.2, 0.17], [0, 0.35, 0.42, 0.13, 0.14, 0.13]], LILAC, { n: N(q, 18), m: N(q, 22), round: [0.12, 0.14] }),
      [[(x, y, z) => 0.235 + Math.max(0, z) * 0.16 - y, CREAM]]);
    // ---- the lid: turned on a wheel, so everything is rings. [height, how wide] from the rim to the top
    const C = [0, -0.03], prof = [[0.375, 1.0], [0.36, 1.12], [0.385, 1.16], [0.415, 1.08], [0.45, 1.03], [0.52, 0.97], [0.585, 0.86], [0.64, 0.7], [0.665, 0.57], [0.69, 0.55], [0.705, 0.44], [0.725, 0.24], [0.735, 0.13], [0.76, 0.11]], m = N(q, 40), rings = far ? prof.filter((_, i) => i % 2 === 0 || i > 11) : prof;
    const lid = [], at = (i, j) => { const [y, w] = rings[i], a = j / m * PI * 2; return [Math.sin(a) * w * 0.33, y, C[1] + Math.cos(a) * w * 0.4]; }, nor = (i, j) => { const a = j / m * PI * 2, p = rings[Math.max(0, i - 1)], n = rings[Math.min(rings.length - 1, i + 1)], dy = n[0] - p[0], dw = (n[1] - p[1]) * 0.36; return norm([Math.sin(a) * dy, -dw, Math.cos(a) * dy]); };
    const v = (i, j) => [...at(i, j), ...nor(i, j), i / (rings.length - 1), 1];
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < m; j++) lid.push([v(i, j), v(i, j + 1), v(i + 1, j + 1), CLAY], [v(i, j), v(i + 1, j + 1), v(i + 1, j), CLAY]);
    // cream glaze poured over the top: it runs down in tongues of different lengths; a groove and the rim stay bare
    const run = (x, z) => { const a = Math.atan2(x, z); return 0.55 - 0.05 * Math.sin(a * 5 + 0.7) - 0.045 * Math.sin(a * 8 + 2) - 0.02 * Math.sin(a * 13); };
    body.push(...marks(lid, [[(x, y) => 0.408 - y, BAND], [(x, y, z) => y - run(x, z - C[1]), CREAM], [(x, y) => 0.011 - Math.abs(y - 0.664), GOLD]]));
    body.push(...marks(mass([0, 0.805, C[1]], [0.072, 0.066, 0.072], GOLD, { n: N(q, 10), m: N(q, 14) }), [[(x, y) => 0.775 - y, BAND]]));
    // ---- head: cheeks, round ears, and the snout: a short spout that turns up at the end
    const hc = [0, 0.07, 0.09], hr = [0.185, 0.165, 0.17];
    const head = marks(mass(hc, hr, LILAC, { n: N(q, 18), m: N(q, 22), bend: (x, y, z) => 1 + 0.12 * Math.max(0, Math.abs(x) - 0.4) * Math.max(0, 0.25 - y) }), [[(x, y, z) => 0.0 + Math.abs(x) * 0.12 - y, CREAM], [(x, y, z) => 0.032 - Math.hypot(Math.abs(x) - 0.14, (y - 0.022) * 1.4, (z - 0.17) * 0.5), BLUSH]]);
    head.push(...marks(tube([[0, 0.055, 0.19, 0.092, 0.08, 0.075], [0, 0.045, 0.265, 0.07, 0.062, 0.058], [0, 0.055, 0.33, 0.052, 0.046, 0.046], [0, 0.095, 0.38, 0.05, 0.044, 0.044], [0, 0.135, 0.4, 0.058, 0.05, 0.05]], LILAC, { n: N(q, 16), m: N(q, 16), round: [0.03, 0.09] }), [[(x, y, z, u) => (far ? -1 : 0.022 - Math.abs(u - 0.42)), DEEP], [(x, y, z, u) => (far ? -1 : 0.022 - Math.abs(u - 0.56)), DEEP], [(x, y, z, u) => u - 0.88, BLUSH]]));
    if (!far) head.push(...both(mass([0.021, 0.139, 0.418], [0.01, 0.014, 0.011], HOOF, { n: 5, m: 7 })));
    head.push(...both(marks(tube([[0.1, 0.175, 0.05, 0.03, 0.022], [0.145, 0.235, 0.04, 0.062, 0.03], [0.175, 0.285, 0.035, 0.06, 0.026], [0.19, 0.315, 0.032, 0.03, 0.014]], LILAC, { n: N(q, 10), m: N(q, 12), round: [0.05, 0.3], side: [0.8, -0.6, 0] }), [[(x, y, z) => (z > 0.047 ? 0.041 - Math.hypot(x - 0.158, (y - 0.255) * 0.8) : -1), BLUSH]])));
    const e = eyes({ x: 0.102, y: 0.1, z: 0.226, yaw: 0.52, pitch: 0.04, r: 0.043, tall: 1.3, iris: '#3b5fa8', glow: '#8fd0f2', lid: DEEP, open: 0.92, slant: -0.08 });
    // ---- tail: the handle, out, up and back in to the lid
    const tail = marks(tube([[0, -0.02, 0.05, 0.055, 0.055], [0, -0.02, -0.08, 0.044, 0.044], [0, 0.04, -0.2, 0.037, 0.037], [0, 0.155, -0.235, 0.034, 0.034], [0, 0.245, -0.165, 0.033, 0.033], [0, 0.255, -0.06, 0.04, 0.04]], LILAC, { n: N(q, 22), m: N(q, 11), round: [0.05, 0.07] }), [[(x, y, z, u) => u - 0.8, DEEP]]);
    // ---- leg: a stout little pillar on three round toes
    const leg = tube([[0, 0.06, 0, 0.1, 0.11], [0, -0.05, 0, 0.086, 0.09], [0, -0.13, 0.004, 0.08, 0.084], [0, -0.196, 0.008, 0.09, 0.096]], LILAC, { n: N(q, 9), m: N(q, 14), round: [0.1, 0.09] });
    for (const a of [-0.62, 0, 0.62]) leg.push(...mass([Math.sin(a) * 0.072, -0.172, 0.012 + Math.cos(a) * 0.076], [0.031, 0.028, 0.027], HOOF, { n: N(q, 7), m: N(q, 9) }));
    return { body, head, face: e.open, lids: e.shut, leg, tail };
  },
};
/** The finished parts of a kind. */
export const partsOf = (k, q) => build[k.id](q);
export { KINDS };
