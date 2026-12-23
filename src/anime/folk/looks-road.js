// =============================================================================
// Aglitica: anime/folk/looks-road.js
// The ruins, the south coast and those who are always on the road. How an entry works: folk/looks.js.
// =============================================================================
import * as THREE from 'three';
import { V, INK, shade, light, lerp, tube, PI, TAU } from './parts.js';
import { SLIGHT, STOUT, BROAD, M, pos, lampOn } from './builds.js';

export const ROAD = {
  // Quill Haverby, scholar of ruins. Outline: a bundle of paper tubes over one shoulder and a pen behind the ear. Olive, parchment, ink red.
  quill_haverby: {
    height: 1.7, skin: '#e3b590', hair: ['#3f5a50', '#263a38'], eyes: '#a0682c', top: '#77804e', trim: '#efe0ba', low: '#5b4a52', boots: '#5e4636', gloves: '#e3b590', accent: '#c04a3e', scarf: '#c04a3e',
    F: { base: 'S', head: 1.1, lower: 'coat', len: 0.3, sleeve: 'cuffed', front: 'buttons', motif: M.arch, scarf: 1, glasses: '#4a3a34', legs: '#5b4a52' },
    more(K) {
      const E = K.E, k = K.k; K.cap({ front: 0.54, back: 1.45 }); K.fringe('part'); K.strand(0.1, 0.1, -0.42, 0.6, 0.024, { lift: 0.045, tip: 0.036 }); K.strand(-0.6, 0.12, -1.2, 0.7, 0.028, { lift: 0.04, tip: 0.05 }); K.strand(0.7, 0.12, 1.3, 0.72, 0.028, { lift: 0.04, tip: 0.05 }); K.back(1.1, { flick: 0.022, w: 0.034, rows: 1 });
      const c = K.comb(PI, 0.92, { w: 0.03, from: [1.4, 1.9, 2.4, 2.9] }), T = [c, c.clone().add(V(0.01, -0.03, -0.045)), c.clone().add(V(0.004, -0.1, -0.05)), c.clone().add(V(0.02, -0.17, -0.03))], ch = K.tl.chain('head', T, { stiff: 1, stiffEnd: 0.4, gravity: 0.35, drag: 0.4, hit: 0.02, cols: ['chest'] }); for (const d of [-0.012, 0.012]) K.lock(K.rL, T.map((p, i) => p.clone().add(V(d * (1 + i * 0.5), 0, 0))), 0.024 * E, { up: V(0, 0, -1), flat: 0.6, fat: 0.6, root: 0.5, weights: (p, u, v) => K.tl.constructor.along(ch, v * 3) }); K.solid(new THREE.TorusGeometry(0.017 * E, 0.007 * E, 6, 12), 'head', '#c04a3e', { ...pos(c) });
      const q = K.D(-1.36, 0.82, 0.024); K.feather(q, 0.1 * E, '#efe0ba', { side: -1, tip: '#c04a3e', back: 0.8, up: 0.5, w: 0.12 });
      const b = K.fT.p(K.L.chest, PI, 0.085 * k); [['#efe0ba', '#c04a3e', -0.05, 0.42], ['#d9c08a', '#5b4a52', 0.005, 0.5], ['#efe0ba', '#77804e', 0.06, 0.38]].forEach(([a, e, x, l], i) => { const rz = -0.42, d = V(Math.sin(0.42), Math.cos(0.42), 0), o = V(b.x + x * k * 0.95, b.y - x * k * 0.4, b.z - (i % 2) * 0.03 * k); K.solid(new THREE.CylinderGeometry(0.03 * k, 0.03 * k, l * k, 12), 'chest', a, { ...pos(o), rz }); for (const s of [1, -1]) { const p = o.clone().addScaledVector(d, s * l * k / 2); K.solid(new THREE.CylinderGeometry(0.034 * k, 0.034 * k, 0.035 * k, 12), 'chest', e, { ...pos(p), rz }); } });
      K.strap('#5e4636', { s: 1, w: 0.013, e: 0.022 }); const g = K.satchel('#8a6a4a', '#e0ad48', { s: -1, size: 1.1, flap: '#a8845c' }); K.solid(K.block(0.03, 0.1, 0.085, 0.15), 'hips', '#efe0ba', { x: g.x - 0.006, y: g.y + g.h * 0.55, z: g.z, rx: 0.15 });
    },
  },
  // Nomi Larkwell, storyteller. Outline: grey locks under a tall patched cap, a round lute on her back. Saffron, indigo, brick, green.
  nomi_larkwell: {
    height: 1.6, skin: '#5e3a2c', hair: ['#b9b2c0', '#7c7490'], eyes: '#b8782c', top: '#d99a34', trim: '#f2e4c6', low: '#3f4a86', boots: '#4a3430', gloves: '#5e3a2c', accent: '#b8483a', cape: ['#3f4a86', '#b8483a'],
    F: { base: 'F', head: 1.12, lower: 'skirt', len: 0.1, sleeve: 'wide', front: 'sash', motif: M.bird, cape: 0.5, old: 1, eye: 0.88, shape: SLIGHT },
    more(K) {
      const E = K.E, k = K.k; K.under(0.018); K.cap({ front: 0.54, back: 1.45 }); K.fringe('part', 1, { lift: 0.018 });
      for (const s of [1, -1]) for (const [a, l] of [[1.35, 0.2], [1.75, 0.17], [2.2, 0.15]]) { const p = K.D(s * a, 1.12, 0.018), z = a < 1.6 ? 0.03 : -0.012; K.braid([p, p.clone().add(V(s * 0.012, -l * 0.35, z)), p.clone().add(V(s * 0.006, -l * 0.7, z * 1.7)), p.clone().add(V(0, -l, z * 1.8))], 0.0135, { tie: ['#b8483a', '#f2e4c6', '#5f8f6a'][(a * 4 | 0) % 3], n: 9, tuft: 0.4 }); }
      const cols = ['#d99a34', '#3f4a86', '#b8483a', '#5f8f6a', '#f2e4c6'];
      const h = K.hat([[0.001, 1.55], [0.35, 1.45], [0.68, 1.12], [0.92, 0.7], [1.03, 0.28], [1.06, 0.0], [1.02, -0.06]], { col: '#b8483a', y0: 0.018, lean: 0.03, paint: (p) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { const c = cols[(i * 2 + j * 3) % 5]; p.rect(i / 8, j / 5, (i + 1) / 8, (j + 1) / 5, c); p.line([[i / 8, j / 5], [(i + 1) / 8, j / 5], [(i + 1) / 8, (j + 1) / 5]], shade(c, 0.45), 2, false); } p.band(0.86, 1.02, '#f2e4c6', INK, 2); } });
      // the lute
      const b = K.fT.p(K.L.chest - 0.1 * k, PI, 0.125 * k), a = -0.6, d = V(-Math.sin(a), Math.cos(a), 0), W = '#b9793f'; K.solid(new THREE.SphereGeometry(0.13 * k, 16, 12), 'chest', W, { ...pos(b), rz: a, sx: 0.92, sy: 1.12, sz: 0.5 });
      const n = b.clone().addScaledVector(d, 0.26 * k); K.solid(K.block(0.034 * k, 0.3 * k, 0.026 * k, 0.3), 'chest', '#6b4030', { ...pos(n), rz: a }); const e = b.clone().addScaledVector(d, 0.42 * k); K.solid(K.block(0.052 * k, 0.075 * k, 0.03 * k, 0.4), 'chest', '#8a5236', { ...pos(e), rz: a }); for (const s of [1, -1]) for (const y of [-0.02, 0.02]) K.solid(new THREE.SphereGeometry(0.0085 * k, 6, 5), 'chest', '#f2e4c6', { x: e.x + Math.cos(a) * s * 0.036 * k + d.x * y * k, y: e.y + Math.sin(a) * s * 0.036 * k + d.y * y * k, z: e.z });
      for (let i = -1; i < 2; i++) { const o = b.clone().add(V(Math.cos(a) * i * 0.04 * k, Math.sin(a) * i * 0.04 * k, -0.062 * k)); K.solid(K.block(0.008 * k, 0.2 * k, 0.006 * k, 0.4), 'chest', '#e0b070', { ...pos(o), rz: a }); }
      K.strap('#5f8f6a', { s: -1, w: 0.013, e: 0.02 });
    },
  },
  // Rook Dannick, retired road guard. Outline: a slab of a man with one steel shoulder and a round shield on his back. Faded navy, brass, grey.
  rook_dannick: {
    height: 1.88, skin: '#c58e6a', hair: ['#a9a7b2', '#6d6a7c'], eyes: '#5a7090', top: '#4d5c80', trim: '#c9b98c', low: '#5a5250', boots: '#443634', gloves: '#6b4a3a', accent: '#d0a046',
    F: { base: 'M', head: 1.0, lower: 'none', sleeve: 'cuffed', front: 'officer', motif: 'lamp', beard: 'full', pauldron: 1, bigArms: 1.12, brows: 1, old: 1, eye: 0.9, shape: BROAD },
    more(K) {
      const E = K.E, k = K.k; K.cap({ front: 0.46, side: 1.0, back: 1.35, e: 0.012 }); for (let i = -3; i <= 3; i++) K.strand(i * 0.26, 0.5 + 0.02 * Math.abs(i), i * 0.3, 0.2, 0.03, { lift: 0.034, tip: 0.045, root: 0.7 }); for (const [a, t] of [[1.25, 1.02], [1.6, 1.1], [2.05, 1.2], [2.55, 1.28], [3.0, 1.3]]) K.pair(a, 0.4, a, t, 0.034, { lift: 0.02, tip: 0.02 }); for (const a of [0, 1.0, 2.0, 3.1]) K.pair(a || 0.001, 0.02, a * 1.02, 0.55, 0.036, { lift: 0.03, tip: 0.034 });
      // the shield: a lantern worn almost smooth
      const c = K.fT.p(K.L.chest - 0.04 * k, PI, 0.075 * k), r = 0.23 * k, face = K.tl.region(200, 200, (p) => { p.fill('#4d5c80'); const ring = (q, w, col) => { const L = []; for (let i = 0; i <= 40; i++) L.push([0.5 + Math.cos(i / 40 * TAU) * q, 0.5 + Math.sin(i / 40 * TAU) * q]); p.line(L, col, w, false); }; for (let i = 0; i < 5; i++) p.line([[0, 0.2 * i + 0.1], [1, 0.2 * i + 0.1]], '#40506f', 3, false); p.poly([[0.38, 0.4], [0.62, 0.4], [0.66, 0.7], [0.34, 0.7]], '#d0a046'); p.poly([[0.42, 0.45], [0.58, 0.45], [0.6, 0.65], [0.4, 0.65]], '#ffe39a'); p.poly([[0.5, 0.26], [0.66, 0.38], [0.34, 0.38]], '#d0a046'); p.line([[0.2, 0.3], [0.42, 0.62]], '#36445f', 4, false); p.line([[0.7, 0.55], [0.82, 0.78]], '#36445f', 4, false); ring(0.44, 12, '#a9a4b4'); });
      K.tl.sheet({ P: (u, v) => { const a = u * TAU, q = Math.max(0.001, v) * r; return V(c.x + Math.sin(a) * q, c.y + Math.cos(a) * q, c.z - 0.055 * k * (1 - v * v) - 0.01); }, nu: 30, nv: 7, closed: true, region: face, map: (u, v) => [0.5 - Math.sin(u * TAU) * v * 0.5, 0.5 - Math.cos(u * TAU) * v * 0.5], lining: '#6b4a3a', thick: 0.01, weights: 'chest' });
      const Q = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; Q.push(V(c.x + Math.sin(a) * r, c.y + Math.cos(a) * r, c.z - 0.012)); } K.tl.sheet({ P: tube(Q, () => [0.013 * k, 0.013 * k], { closed: true, up: V(0, 0, 1) }), nu: 8, nv: 48, closed: true, region: K.tl.swatch('#a9a4b4'), weights: () => [['chest', 1]] });
      K.strap('#6b4a3a', { s: -1, w: 0.017, e: 0.022 }); K.hangers(1, 1.4, 1.4, (q) => lampOn(K, V(q.x, q.y + 0.03, q.z), 0.042 * k, 'hips'), { e: 0.05, y: K.L.waist - 0.05 });
    },
  },
  // Magda Thole, lighthouse keeper. Outline: a long storm coat, a short red cape, a flat keeper's cap, a brass spyglass. Sea navy, white, signal red.
  magda_thole: {
    height: 1.78, skin: '#eebfa0', hair: ['#c99a80', '#8a6458'], eyes: '#4a8890', top: '#2f4a6a', trim: '#f4efe4', low: '#4a5668', boots: '#b04a3a', gloves: '#f4efe4', accent: '#e0ad48', cape: ['#c8453c', '#f4efe4'],
    F: { base: 'F', head: 1.02, lower: 'coat', len: 0.24, sleeve: 'cuffed', front: 'officer', motif: M.beam, collar: 1, cape: 0.34, cheeks: 0.9, old: 1, eye: 0.92, legs: '#4a5668', shape: BROAD },
    more(K) {
      const E = K.E, k = K.k; K.under(0.012); K.cap({ front: 0.56 }); K.fringe('sweep', 1); K.pair(1.15, 0.5, 1.2, 1.24, 0.02, { tip: 0.02 }); const c = K.comb(PI, 1.12, { from: [1.2, 1.6, 2.1, 2.6, 3.0] }); K.knot(c.clone().add(V(0, -0.004, -0.024 * E)), 0.04 * E);
      const G = K.hairOf('#ece6ee', 4); for (const s of [1, -1]) K.strand(s * 1.2, 0.42, s * 1.32, 1.06, 0.015, { lift: 0.03, tip: 0.028, reg: G });
      const h = K.hat([[0.001, 1.04], [0.7, 1.05], [1.14, 0.92], [1.16, 0.62], [1.03, 0.34], [1.03, -0.06]], { col: '#2f4a6a', y0: 0.014, paint: (p) => { p.grad([[0, light('#2f4a6a', 0.2)], [0.6, '#2f4a6a'], [1, shade('#2f4a6a', 0.25)]]); p.band(0.68, 1.0, '#24384f', INK, 2); p.line([[0, 0.74], [1, 0.74]], '#e0ad48', 6, false); } });
      K.tl.sheet({ P: (u, v) => { const a = lerp(-0.95, 0.95, u); return V(h.c[0] + Math.sin(a) * h.rc * (1 + 0.08 * v), h.y - 0.006 - 0.03 * v * v, h.c[1] + Math.cos(a) * h.rc * (1.02 + 0.28 * v * Math.cos(a * 1.1))); }, nu: 14, nv: 4, region: K.tl.swatch('#22303f'), lining: '#1c2633', thick: 0.006, weights: 'head' }); const b = h.P(0, 0.72); K.solid(new THREE.SphereGeometry(0.0145 * E, 10, 8), 'head', '#ffe39a', { x: b.x, y: b.y, z: b.z + 0.006, sz: 0.6 }); for (let i = 0; i < 6; i++) K.leaf(V(b.x + Math.cos(i / 6 * TAU) * 0.021 * E, b.y + Math.sin(i / 6 * TAU) * 0.021 * E, b.z + 0.004), 0.009 * E, '#e0ad48', i / 6 * TAU - PI / 2);
      const s = K.fT.p(K.L.waist - 0.05, -1.35, 0.075), a = 0.5; K.solid(new THREE.CylinderGeometry(0.023, 0.023, 0.12, 12), 'hips', '#c89a40', { ...pos(s), rz: a }); K.solid(new THREE.CylinderGeometry(0.028, 0.03, 0.09, 12), 'hips', '#e0ad48', { x: s.x + Math.sin(a) * 0.085, y: s.y - Math.cos(a) * 0.085, z: s.z, rz: a }); K.solid(new THREE.CylinderGeometry(0.033, 0.033, 0.014, 12), 'hips', '#8a5a3c', { x: s.x + Math.sin(a) * 0.13, y: s.y - Math.cos(a) * 0.13, z: s.z, rz: a });
      const Q = [], o = K.fT.p(K.L.chest, PI, 0.055 * k); for (let i = 0; i < 18; i++) { const t = i / 18 * TAU; Q.push(V(o.x + Math.sin(t) * 0.12 * k, o.y - 0.03 * k + Math.cos(t) * 0.13 * k, o.z - 0.006)); } for (const d of [0, 0.024]) K.tl.sheet({ P: tube(Q.map((p) => p.clone().add(V(d * 0.3, -d, -d * 0.8))), () => [0.012 * k, 0.012 * k], { closed: true, up: V(0, 0, 1) }), nu: 7, nv: 34, closed: true, region: K.tl.swatch('#e6d6a8'), weights: () => [['chest', 1]] });       // a coil of rope
      K.strap('#e6d6a8', { s: 1, w: 0.011, e: 0.024 });
    },
  },
  // Cobb Merriday, travelling tea seller. Outline: a teapot as big as a drum on his back, cups that swing. Tea green, peach, white.
  cobb_merriday: {
    height: 1.6, skin: '#f0cba6', hair: ['#3a2c34', '#221a24'], eyes: '#6a5a30', top: '#8aa86a', trim: '#fff6e6', low: '#7a5a54', boots: '#5a4036', gloves: '#f0cba6', accent: '#f0996a',
    F: { base: 'M', head: 1.16, lower: 'none', sleeve: 'rolled', shirt: '#fff6e6', apron: '#f0b48a', front: 'open', motif: M.cup, cheeks: 0.9, round: 0.02, shape: STOUT },
    more(K) {
      const E = K.E, k = K.k; K.under(0.02); K.cap({ front: 0.56, back: 1.35 }); K.fringe('straight', 1, { flat: 0.4 }); K.back(1.1, { rows: 1, flick: 0.014 });
      // a wound cloth cap, peach and white
      K.hat([[0.001, 0.96], [0.55, 0.94], [0.98, 0.68], [1.09, 0.34], [1.02, 0.0]], { col: '#fff6e6', y0: 0.02, paint: (p) => { p.fill('#fff6e6'); for (let i = -2; i < 7; i++) p.poly([[i / 5, 1], [(i + 0.5) / 5, 1], [(i + 2.5) / 5, 0], [(i + 2) / 5, 0]], '#f0996a'); p.folds(14, '#c8a894', { seed: 4, len: 0.8, wid: 0.012 }); p.band(0.84, 1.01, '#f0996a', INK, 2); } });
      // the pot: on a wooden frame, with a spout to one side and steam holes
      const b = K.fT.p(K.L.chest - 0.03 * k, PI, 0.17 * k), pot = K.tl.region(200, 120, (p) => { p.grad([[0, '#fffaf0'], [0.6, '#f4ead8'], [1, '#d8c8c0']]); for (let i = 0; i < 6; i++) { const x = (i + 0.5) / 6; for (const [dx, dy] of [[-0.03, 0], [0, -0.07], [0.03, 0], [0, 0.07]]) p.dot(x + dx, 0.5 + dy, 9, '#f0996a'); p.dot(x, 0.5, 6, '#8aa86a'); } p.band(0.78, 0.86, '#8aa86a'); });
      K.solid(new THREE.SphereGeometry(0.17 * k, 22, 14), 'chest', pot, { ...pos(b), sy: 0.86, sz: 0.82 }); K.solid(new THREE.SphereGeometry(0.085 * k, 14, 6, 0, TAU, 0, PI / 2), 'chest', '#8aa86a', { x: b.x, y: b.y + 0.135 * k, z: b.z, sy: 0.6 }); K.solid(new THREE.SphereGeometry(0.02 * k, 8, 6), 'chest', '#f0996a', { x: b.x, y: b.y + 0.195 * k, z: b.z });
      const S = [V(b.x - 0.14 * k, b.y - 0.03 * k, b.z), V(b.x - 0.2 * k, b.y + 0.01 * k, b.z), V(b.x - 0.22 * k, b.y + 0.08 * k, b.z), V(b.x - 0.26 * k, b.y + 0.12 * k, b.z)]; K.tl.sheet({ P: tube(S, (v) => [lerp(0.034, 0.017, v) * k, lerp(0.034, 0.017, v) * k], { up: V(0, 0, 1) }), nu: 9, nv: 12, closed: true, region: K.tl.swatch('#f4ead8'), weights: () => [['chest', 1]], capEnd: true });
      const H = []; for (let i = 0; i <= 10; i++) { const a = lerp(-0.4, PI + 0.4, i / 10); H.push(V(b.x + 0.15 * k + Math.sin(a) * 0.075 * k, b.y + Math.cos(a) * 0.085 * k, b.z)); } K.tl.sheet({ P: tube(H, () => [0.0125 * k, 0.0125 * k], { up: V(0, 0, 1) }), nu: 7, nv: 16, closed: true, region: K.tl.swatch('#8aa86a'), weights: () => [['chest', 1]] });
      for (const s of [1, -1]) K.strap('#7a5a54', { s, w: 0.015, e: 0.02, low: K.L.waist + 0.05 });
      K.hangers(4, 1.0, 1.95, (q, i) => { const c = ['#fff6e6', '#f0996a', '#fff6e6', '#8aa86a'][i]; K.solid(new THREE.CylinderGeometry(0.024, 0.017, 0.032, 12), 'hips', c, { x: q.x, y: q.y, z: q.z, rz: 0.3 }); K.solid(new THREE.TorusGeometry(0.011, 0.0035, 5, 10), 'hips', c, { x: q.x, y: q.y + 0.022, z: q.z }); }, { e: 0.045, y: K.L.waist - 0.055 }); 
    },
  },
};
