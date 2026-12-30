// =============================================================================
// World: vik/house.js
// The Open Secret: a floor of warm tiles without a door or a roof. Hearth and counter at the back, a small pantry with the only roof,
// five round tables, lanterns on ropes. village.js hands over its small builders (like anime/env/lanternlife.js) and merges it all.
// Where things stand comes from who.js, so walls, climbing and the server agree with the picture.
// =============================================================================
import * as THREE from 'three';
import { pairMat } from '../../../../characters/look/cohesion.js';
import { TABLES, STOOLS, BAR, COUNTER, HEARTH, PANTRY, SITE } from './who.js';

/** Where it steams, in the restaurant's own metres: [x, height, z, size]. index.js draws it. */
export const STEAM = [[HEARTH.x - 0.62, 1.55, HEARTH.z + 0.18, 1.2], [HEARTH.x + 0.72, 1.4, HEARTH.z + 0.18, 0.8], [-2.55, 1.3, COUNTER.z, 0.7], [-0.7, 1.35, COUNTER.z, 0.8], [TABLES[1][0], 1.0, TABLES[1][1], 0.6], [TABLES[4][0], 1.0, TABLES[4][1], 0.6]];
/** The hearth's fire, same metres. */
export const FIRE = [HEARTH.x, 0.42, HEARTH.z + 0.5];

export function vikKinds({ piece, box, tube, turned, lantern, mat, flue }) {
  const P = (lit, dark, o) => pairMat('prop', [lit, dark], o || {});
  const ball = new THREE.SphereGeometry(1, 12, 8), half = new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  const put = (g, geo, m, x, y, z, sx, sy = sx, sz = sx, ry = 0, rz = 0) => { const q = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); q.position.set(x, y, z); q.scale.set(sx, sy, sz); q.rotation.set(0, ry, rz); q.castShadow = true; g.add(q); return q; };
  return { vik(d, g) {
    const TILE = [P('#e0a981', '#a8707a'), P('#cf9170', '#955f70')], TEAL = P('#3d9a98', '#2a6480'), RED = 'cloth', CREAM = 'clothAlt', COPPER = P('#dd8c5a', '#94506a'), DOUGH = P('#f3d7a0', '#bd8c78'), RICE = P('#f6cf6a', '#c08a58'), GREEN = P('#7fae5a', '#4a7a66'), BROTH = P('#e0803c', '#9c4c48');
    const W = SITE.w, D = SITE.d, L = [];
    // floor: big square tiles in two tones with a stone edge
    const nx = 10, nz = 8, tw = (W - 0.4) / nx, td = (D - 0.4) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) box(g, TILE[(i + j) % 2], tw - 0.03, 0.2, td - 0.03, -W / 2 + 0.2 + (i + 0.5) * tw, -0.055, -D / 2 + 0.2 + (j + 0.5) * td).castShadow = false;
    box(g, 'stone', W, 0.2, D, 0, -0.075, 0).castShadow = false;
    for (const s of [-1, 1]) { box(g, 'stone', W + 0.1, 0.24, 0.22, 0, -0.05, s * D / 2); box(g, 'stone', 0.22, 0.24, D + 0.1, s * W / 2, -0.05, 0); }

    // the hearth: a stone block with a round mouth, a chimney with a copper hood, two pots
    const h = HEARTH; box(g, 'stone', h.w, h.h, h.d, h.x, h.h / 2, h.z); box(g, 'stone', h.w + 0.16, 0.12, h.d + 0.14, h.x, h.h, h.z);
    const fire = P('#ffb45a', '#e8643c', { emissive: [1.6, 0.5, 0.1] }), mouth = P('#5a3a46', '#3a2438'), front = h.z + h.d / 2;
    box(g, mouth, 0.92, 0.36, 0.06, h.x, 0.28, front + 0.005); put(g, new THREE.CircleGeometry(0.46, 20, 0, Math.PI), mouth, h.x, 0.46, front + 0.036, 1);
    for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; box(g, 'stone', 0.17, 0.2, 0.14, h.x + Math.cos(a) * 0.55, 0.46 + Math.sin(a) * 0.55, front + 0.05, 0, 0, a - Math.PI / 2); } for (const s of [-1, 1]) box(g, 'stone', 0.2, 0.42, 0.14, h.x + s * 0.55, 0.21, front + 0.05);
    for (const [x, s] of [[-0.2, 0.15], [0.04, 0.21], [0.24, 0.13]]) put(g, ball, fire, h.x + x, 0.2 + s * 0.8, front + 0.05, s * 0.72, s * 1.5, 0.05); for (const s of [-1, 1]) tube(g, 'timber', 0.055, 0.055, 0.7, h.x + s * 0.03, 0.14, front + 0.1, 7, 0, Math.PI / 2 + s * 0.16);
    box(g, 'stone', 1.3, 1.08, 0.72, h.x, 1.59, h.z - 0.2); turned(g, COPPER, [[1.0, 0], [0.98, 0.08], [0.5, 0.62], [0.46, 0.7]], 18, h.x, 2.05, h.z - 0.02); box(g, 'stone', 0.92, 1.9, 0.66, h.x, 3.4, h.z - 0.22); box(g, 'stone', 1.12, 0.16, 0.86, h.x, 4.38, h.z - 0.22); flue(g, h.x, 4.55, h.z - 0.22, 0.8);
    const kettle = (x, y, z, s, c) => { turned(g, c, [[0.02, 0], [0.26, 0.02], [0.36, 0.16], [0.35, 0.34], [0.38, 0.38], [0.38, 0.41], [0.33, 0.41]].map(([a, b]) => [a * s, b * s]), 16, x, y, z); tube(g, BROTH, 0.33 * s, 0.33 * s, 0.02, x, y + 0.36 * s, z, 16); for (const q of [-1, 1]) box(g, 'brass', 0.1 * s, 0.05 * s, 0.12 * s, x + q * 0.4 * s, y + 0.3 * s, z); };
    kettle(h.x - 0.62, h.h + 0.06, h.z + 0.18, 1.0, COPPER); kettle(h.x + 0.72, h.h + 0.06, h.z + 0.18, 0.8, TEAL);
    { const lid = put(g, half, COPPER, h.x - 0.88, h.h + 0.47, h.z + 0.16, 0.37, 0.12, 0.37, 0, 0.5); put(lid, ball, 'brass', 0, 1.15, 0, 0.13, 0.4, 0.13); }                  // the lid that never stays shut
    tube(g, 'timber', 0.018, 0.018, 0.75, h.x + 0.9, h.h + 0.55, h.z + 0.18, 6, 0, -0.5);

    // the counter: teal boards under a thick top, with the dishes on show
    const c = COUNTER, n = 8; box(g, 'timber', c.w - 0.2, 0.9, c.d - 0.2, c.x, 0.47, c.z); for (let i = 0; i < n; i++) box(g, i % 2 ? TEAL : P('#358786', '#265a75'), (c.w - 0.12) / n - 0.03, 0.82, 0.06, c.x + (i - (n - 1) / 2) * (c.w - 0.12) / n, 0.46, c.z + c.d / 2 - 0.08); box(g, 'timber', c.w + 0.14, 0.1, c.d + 0.12, c.x, 0.97, c.z);
    const T = 1.02, plate = (x, z, r, m = CREAM) => turned(g, m, [[0.01, 0.02], [r * 0.7, 0.02], [r, 0.06], [r * 0.96, 0.075], [r * 0.66, 0.035]], 18, x, T, z);
    { const x = -2.55; plate(x, c.z, 0.34); for (let i = 0; i < 10; i++) { const l = i < 6 ? 0 : i < 9 ? 1 : 2, a = i * (l ? 2.09 : 1.047) + l, r = [0.2, 0.1, 0][l]; put(g, ball, DOUGH, x + Math.sin(a) * r, T + 0.1 + l * 0.1, c.z + Math.cos(a) * r, 0.105, 0.075, 0.09, a); put(g, ball, DOUGH, x + Math.sin(a) * r, T + 0.165 + l * 0.1, c.z + Math.cos(a) * r, 0.035); } }            // Never-Tell Dumplings
    { const x = -0.7; turned(g, 'iron', [[0.01, 0], [0.44, 0], [0.5, 0.1], [0.47, 0.1], [0.42, 0.04]], 22, x, T, c.z); for (const s of [-1, 1]) box(g, 'iron', 0.14, 0.03, 0.12, x + s * 0.54, T + 0.09, c.z); put(g, half, RICE, x, T + 0.06, c.z, 0.44, 0.1, 0.44); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.08 + 0.28 * ((i * 7) % 10) / 10; put(g, ball, i % 3 ? (i % 3 === 1 ? GREEN : mat(RED)) : BROTH, x + Math.sin(a) * r, T + 0.155 - r * 0.12, c.z + Math.cos(a) * r, 0.045, 0.03, 0.045); } }      // Big Table Rice
    { const x = 1.0; box(g, 'timber', 0.8, 0.05, 0.42, x, T + 0.025, c.z); for (let i = 0; i < 4; i++) { const z = c.z - 0.14 + i * 0.095; tube(g, 'rope', 0.009, 0.009, 0.76, x, T + 0.1, z, 5, 0, Math.PI / 2); for (let j = 0; j < 4; j++) put(g, ball, j % 2 ? P('#6fd0c0', '#3f7f94') : P('#c9784a', '#84485a'), x - 0.24 + j * 0.16, T + 0.1, z, 0.066, 0.05, 0.042); } }      // skewers
    piece(g, 'vase_tall', 1.72, T, c.z - 0.05, 0, 0.62); piece(g, 'plant_low', 1.72, T + 0.24, c.z - 0.05, 30, 0.24, { kind: 'plant' }); for (let i = 0; i < 3; i++) turned(g, i % 2 ? TEAL : CREAM, [[0.05, 0], [0.16, 0.09], [0.145, 0.09], [0.04, 0.02]], 14, -3.2 + i * 0.005, T + i * 0.045, c.z + 0.06);
    for (const x of BAR) { tube(g, 'timber', 0.05, 0.08, 0.56, x, 0.3, -1.12, 8); tube(g, RED, 0.19, 0.17, 0.09, x, 0.6, -1.12, 14); }

    // tables and stools, laid for whoever comes
    TABLES.forEach(([x, z], i) => {
      turned(g, 'timber', [[0.34, 0], [0.3, 0.07], [0.09, 0.16], [0.08, 0.6], [0.28, 0.7], [0.56, 0.72], [0.58, 0.75], [0.56, 0.79], [0.01, 0.79]], 20, x, 0.03, z);
      tube(g, i % 2 ? CREAM : TEAL, 0.36, 0.36, 0.012, x, 0.826, z, 20); lantern(g, x, 1.0, z, 0.24, i % 2 ? 'coral' : 'gold');
      for (const a of [0.8, 2.6, 4.4].slice(0, i % 2 ? 3 : 2)) { const px = x + Math.sin(a + i) * 0.33, pz = z + Math.cos(a + i) * 0.33; turned(g, i % 2 ? TEAL : CREAM, [[0.05, 0], [0.13, 0.075], [0.115, 0.075], [0.01, 0.03]], 14, px, 0.83, pz); put(g, half, i % 2 ? BROTH : RICE, px, 0.87, pz, 0.105, 0.045, 0.105); }
    });
    STOOLS.forEach(([x, z], i) => { for (let q = 0; q < 3; q++) { const a = q * 2.09 + i; tube(g, 'timber', 0.028, 0.035, 0.42, x + Math.sin(a) * 0.12, 0.23, z + Math.cos(a) * 0.12, 6); } tube(g, i % 3 ? 'timber' : RED, 0.2, 0.19, 0.07, x, 0.45, z, 14); });

    // the pantry: four plaster walls, a plank door, the only roof of the place
    const p = PANTRY, hh = p.h - 0.35; box(g, 'stone', p.w, 0.4, p.d, p.x, 0.18, p.z); box(g, 'plaster', p.w - 0.1, hh, p.d - 0.1, p.x, 0.35 + hh / 2, p.z);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 'timber', 0.2, p.h, 0.2, p.x + sx * (p.w / 2 - 0.05), p.h / 2, p.z + sz * (p.d / 2 - 0.05)); for (const s of [-1, 1]) { box(g, 'timber', p.w + 0.1, 0.18, 0.18, p.x, p.h - 0.05, p.z + s * (p.d / 2 - 0.05)); box(g, 'timber', 0.18, 0.18, p.d, p.x + s * (p.w / 2 - 0.05), p.h - 0.05, p.z); }
    const fz = p.z + p.d / 2; box(g, TEAL, 0.95, 2.0, 0.08, p.x, 1.05, fz); for (const s of [-1, 1]) box(g, 'timber', 0.13, 2.15, 0.16, p.x + s * 0.54, 1.08, fz); box(g, 'timber', 1.3, 0.15, 0.18, p.x, 2.14, fz); for (const y of [0.5, 1.55]) box(g, 'iron', 0.8, 0.05, 0.1, p.x, y, fz + 0.01); put(g, ball, 'brass', p.x + 0.34, 1.05, fz + 0.07, 0.045);
    piece(g, 'roof_4x4', p.x, p.h + 0.2, p.z, 90, [0.66, 0.42, 0.68], { slots: { MI_RoundTiles: 'roof3' } });
    for (let i = 0; i < 4; i++) { const x = p.x - p.w / 2 - 0.02, z = p.z - 0.75 + i * 0.42; tube(g, 'rope', 0.008, 0.008, 0.3, x - 0.08, 2.2, z, 4); if (i % 2) put(g, ball, P('#c9493a', '#7f3450'), x - 0.1, 1.98, z, 0.06, 0.17, 0.06); else for (let q = 0; q < 3; q++) put(g, ball, CREAM, x - 0.1, 2.02 - q * 0.1, z, 0.065); }      // peppers and garlic

    // low walls, a shelf with jars, flower boxes, the four corner posts and two in the front that carry the sign
    box(g, 'stone', 9.6, 0.5, 0.26, -1.6, 0.25, -5.2); box(g, 'plaster', 9.6, 0.7, 0.18, -1.6, 0.85, -5.2); box(g, 'timber', 9.7, 0.09, 0.32, -1.6, 1.23, -5.2);
    box(g, 'stone', 0.26, 0.4, 4.3, -6.4, 0.2, -2.95); box(g, 'plaster', 0.18, 0.46, 4.3, -6.4, 0.62, -2.95); box(g, 'timber', 0.32, 0.09, 4.4, -6.4, 0.9, -2.95);
    box(g, 'timber', 1.4, 0.07, 0.6, -5.5, 0.62, -4.55); box(g, 'timber', 1.4, 0.07, 0.6, -5.5, 1.12, -4.55); for (const s of [-1, 1]) box(g, 'timber', 0.08, 1.16, 0.6, -5.5 + s * 0.68, 0.58, -4.55);
    for (let i = 0; i < 5; i++) for (const y of [0.65, 1.15]) { const m = [TEAL, 'clothAlt', COPPER, RED, GREEN][(i + (y > 1 ? 2 : 0)) % 5]; tube(g, m, 0.085, 0.095, 0.22, -6.02 + i * 0.26, y + 0.12, -4.5, 10); tube(g, 'timber', 0.06, 0.06, 0.05, -6.02 + i * 0.26, y + 0.25, -4.5, 8); } piece(g, 'sack', -5.85, 0.03, -4.5, 20, 0.7, { lod: 1 }); piece(g, 'sack', -5.2, 0.03, -4.5, 70, 0.7, { lod: 1 });
    const bed = (x, z, len, k) => { box(g, 'timber', 0.5, 0.5, len, x, 0.27, z); box(g, 'timber', 0.58, 0.07, len + 0.08, x, 0.52, z); for (let i = 0; i < Math.round(len / 0.55); i++) piece(g, 'bush_flowers', x, 0.42, z - len / 2 + 0.32 + i * 0.55, i * 77 + k, [0.3, 0.34, 0.3], { kind: 'bush', lod: 1, accent: (i + k) % 3 }); }; bed(-6.35, 2.9, 4.0, 0); bed(6.35, 1.5, 3.4, 1);
    const post = (x, z, y) => { tube(g, 'stone', 0.17, 0.23, 0.3, x, 0.13, z, 8); tube(g, 'timber', 0.07, 0.1, y, x, y / 2, z, 8); put(g, ball, 'brass', x, y + 0.04, z, 0.1); };
    for (const [x, z] of [[-6.3, 5.1], [6.3, 5.1], [-6.3, -5.1]]) post(x, z, 3.5); for (const s of [-1, 1]) { post(s * 1.95, 5.2, 4.9); lantern(g, s * 2.55, 3.1, 5.2, 0.5, s > 0 ? 'gold' : 'coral'); box(g, 'timber', 0.75, 0.07, 0.07, s * 2.3, 3.52, 5.2); L.push([s * 2.55, 3.1, 5.2, s > 0 ? '#ffd27a' : '#ff9ab0']); }
    box(g, 'timber', 4.3, 0.16, 0.18, 0, 4.72, 5.2);
    // over the sign: the pot whose lid is always a little open
    turned(g, COPPER, [[0.02, 0], [0.3, 0.02], [0.4, 0.2], [0.38, 0.4], [0.42, 0.44], [0.42, 0.48], [0.36, 0.48]], 18, 0, 4.8, 5.2); for (const s of [-1, 1]) box(g, 'brass', 0.13, 0.06, 0.1, s * 0.45, 5.1, 5.2); { const lid = put(g, half, COPPER, -0.06, 5.38, 5.2, 0.42, 0.16, 0.42, 0, 0.36); put(lid, ball, 'brass', 0, 1.2, 0, 0.14, 0.4, 0.14); }

    // ropes with small lanterns, high enough that no camera looks through them
    const rope = (a, b, k) => { const N = 12, Q = []; for (let s = 0; s <= N; s++) { const t = s / N; Q.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.55, a[2] + (b[2] - a[2]) * t)); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Q), 24, 0.012, 4), mat('rope')));
      const m = Math.round(Math.hypot(a[0] - b[0], a[2] - b[2]) / 1.7); for (let s = 1; s < m; s++) { const t = s / m, y = a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.55 - 0.3, x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t, col = ['gold', 'coral', 'gold', 'lilac'][(s + k) % 4]; lantern(g, x, y, z, 0.26, col); if (s % 2) L.push([x, y, z, col === 'gold' ? '#ffd27a' : col === 'coral' ? '#ff9ab0' : '#c9b8ff', 1]); } };
    const top = [h.x, 4.2, h.z + 0.2]; rope(top, [-6.3, 3.45, 5.1], 0); rope(top, [6.3, 3.45, 5.1], 1); rope([-6.3, 3.45, 5.1], [-1.95, 4.3, 5.2], 2); rope([1.95, 4.3, 5.2], [6.3, 3.45, 5.1], 3); rope([-6.3, 3.45, -5.1], [-6.3, 3.45, 5.1], 1);
    lantern(g, p.x - 0.95, 1.95, fz + 0.28, 0.4); box(g, 'timber', 0.05, 0.05, 0.45, p.x - 0.95, 2.35, fz + 0.14); L.push([p.x - 0.95, 1.95, fz + 0.28], [FIRE[0], 0.6, FIRE[2] + 0.3, '#ff8a3a']);
    return L;
  } };
}
