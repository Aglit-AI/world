// =============================================================================
// Aglitica: anime/folk/looks-high.js
// The folk of Cinderscar and Mount Halcyon. How an entry works: folk/looks.js.
// =============================================================================
import * as THREE from 'three';
import { V, INK, shade, light, tube, PI, TAU } from './parts.js';
import { SLIGHT, BROAD, LANKY, M, pos, sash } from './builds.js';

export const HIGH = {
  // Oren Slake, glassblower. Outline: a shaved head with goggles, a forked beard, a long pipe with a glass bulb. Charcoal, ember, sea glass.
  oren_slake: {
    height: 1.76, skin: '#a86a48', hair: ['#c2542c', '#7c2c24'], eyes: '#4a9a94', top: '#4a4450', trim: '#e8893a', low: '#5a4a44', boots: '#3c3238', gloves: '#8a5a3c', accent: '#7fd0c0',
    F: { beard: 'full', base: 'M', head: 1.04, lower: 'none', sleeve: 'rolled', shirt: '#e9d6b4', apron: '#8a5236', front: 'open', motif: M.bulb, bigArms: 1.1, brows: 1, shape: LANKY },
    more(K) {
      const E = K.E; K.cap({ front: 0.5, side: 0.98, back: 1.4, e: 0.0025, region: K.tl.swatch('#8a4a38', 0.1, 0.1) });
      const f = K.hm; for (const s of [1, -1]) { const p = f.on(s * 0.013 * E, f.chin + 0.004 * E, -0.002); K.braid([p, p.clone().add(V(s * 0.014, -0.05 * E, 0.008)), p.clone().add(V(s * 0.026, -0.1 * E, 0.004))], 0.0135, { tie: '#7fd0c0', n: 5, tuft: 0.6 }); }
      K.goggles('#d0a04a', '#5fc8bc', { dy: 0.032, strap: '#3c3238', r: 0.025 });
      const P = K.pole('#8f8a98', 1.55, { r: 0.0085, s: 1, tilt: 0.4, back: 0.1 }), t = P.at(1), g = K.tl.region(70, 70, (p) => { p.grad([[0, '#fff0b0'], [0.4, '#ffb45a'], [0.75, '#e8703a'], [1, '#b8443e']]); p.poly([[0.2, 0.15], [0.32, 0.15], [0.24, 0.5], [0.14, 0.5]], '#fffbe8'); });
      K.solid(new THREE.SphereGeometry(0.05, 14, 10), 'chest', g, { x: t.x + P.d.x * 0.03, y: t.y + P.d.y * 0.03, z: t.z, sy: 1.2 });
      K.hangers(4, 0.9, 1.9, (q, i) => { const c = ['#7fd0c0', '#8fb0e8', '#f0a8b8', '#c8d870'][i]; K.solid(new THREE.SphereGeometry(0.024, 10, 8), 'hips', c, { ...pos(q) }); K.solid(new THREE.CylinderGeometry(0.008, 0.009, 0.026, 8), 'hips', light(c, 0.35), { x: q.x, y: q.y + 0.03, z: q.z }); K.solid(new THREE.SphereGeometry(0.0095, 6, 5), 'hips', '#b98a58', { x: q.x, y: q.y + 0.046, z: q.z }); }, { e: 0.05, y: K.L.waist - 0.065 });
    },
  },
  // Sunniva Dray, prospector. Outline: a crest of silver hair and a pack with a pick and a pan bigger than she is. Rust, bone, turquoise.
  sunniva_dray: {
    height: 1.55, skin: '#d2a07a', hair: ['#e4e0e6', '#a7a1b4'], eyes: '#2f8a94', top: '#b8563a', trim: '#f0e0bc', low: '#6a6470', boots: '#5a4034', gloves: '#8a5a3c', accent: '#3fb0a8',
    F: { base: 'G', head: 1.12, lower: 'none', sleeve: 'rolled', shirt: '#f0e0bc', front: 'open', motif: M.pick, old: 1, eye: 0.88, shape: SLIGHT },
    more(K) {
      K.cap({ front: 0.5, back: 1.3 }); for (const [a0, t0, a1, t1] of [[0.0, 0.42, 0.5, 0.5], [0.0, 0.3, 0.75, 0.66], [0.1, 0.14, 1.0, 0.6]]) K.strand(a0, t0, a1, t1, 0.03, { lift: 0.045, tip: 0.055, drop: 0.012 });
      K.back(1.12, { rows: 2, flick: 0.03, w: 0.034 }); for (const [t, l] of [[0.4, 0.05], [0.2, 0.062], [0.02, 0.066]]) K.strand(0.05, t, 0.28, Math.max(0.02, t - 0.22), 0.03, { lift: l, tip: l + 0.022 }); K.pair(1.3, 0.5, 1.3, 1.16, 0.022, { tip: 0.02 });
      // the pack: a roll on top, a pan, a pick through the straps
      const k = K.k, b = K.fT.p(K.L.chest - 0.05 * k, PI, 0.1 * k); K.solid(K.block(0.27 * k, 0.29 * k, 0.15 * k, 0.4), 'chest', '#9a7450', { ...pos(b) }); K.solid(K.block(0.28 * k, 0.12 * k, 0.16 * k, 0.4), 'chest', '#b58a60', { x: b.x, y: b.y + 0.1 * k, z: b.z - 0.004 }); K.solid(new THREE.CylinderGeometry(0.06 * k, 0.06 * k, 0.36 * k, 12), 'chest', '#3fb0a8', { x: b.x, y: b.y + 0.21 * k, z: b.z, rz: PI / 2 }); for (const s of [1, -1]) K.solid(new THREE.TorusGeometry(0.061 * k, 0.007 * k, 6, 14), 'chest', '#5a4034', { x: b.x + s * 0.11 * k, y: b.y + 0.21 * k, z: b.z, ry: PI / 2 });
      K.solid(new THREE.CylinderGeometry(0.12 * k, 0.085 * k, 0.03 * k, 18), 'chest', '#8f8a98', { x: b.x, y: b.y - 0.04 * k, z: b.z - 0.095 * k, rx: -PI / 2 }); K.solid(new THREE.CylinderGeometry(0.095 * k, 0.095 * k, 0.006 * k, 18), 'chest', '#6a6676', { x: b.x, y: b.y - 0.04 * k, z: b.z - 0.111 * k, rx: -PI / 2 });
      const P = K.pole('#8a5a3c', 1.12, { r: 0.0125, s: -1, tilt: 0.75, back: 0.2 }), t = P.at(0.86), Q = []; for (let i = 0; i <= 8; i++) { const v = (i / 8 - 0.5) * 2; Q.push(V(t.x + P.d.y * v * 0.17 * k + P.d.x * (0.02 - v * v * 0.05) * k, t.y - P.d.x * v * 0.17 * k + P.d.y * (0.02 - v * v * 0.05) * k, t.z)); }
      K.tl.sheet({ P: tube(Q, (v) => { const w = Math.sin(v * PI); return [(0.005 + 0.014 * w) * k, (0.005 + 0.012 * w) * k]; }, { up: V(0, 0, 1) }), nu: 8, nv: 14, closed: true, region: K.tl.swatch('#a9a4b4'), weights: () => [['chest', 1]], capTop: true, capEnd: true });
      for (const s of [1, -1]) K.strap('#5a4034', { s, w: 0.013, e: 0.018, low: K.L.waist + 0.05 });
    },
  },
  // Mirelle Ash, grows a garden in cinders. Outline: long white hair and a frame of flowerpots on her back. Ash violet, leaf, poppy.
  mirelle_ash: {
    height: 1.62, skin: '#7e4e3a', hair: ['#efeaf2', '#b3aac6'], eyes: '#b86aa0', top: '#8d86a8', trim: '#efe8dc', low: '#5f7d56', boots: '#57444c', gloves: '#5f7d56', accent: '#e2503e',
    F: { base: 'F', head: 1.1, hair: 'long', lower: 'skirt', len: 0.18, sleeve: 'cuffed', apron: '#5f7d56', front: 'buttons', motif: M.poppy, cheeks: 0.5 },
    more(K) {
      const E = K.E, k = K.k; K.cap({ front: 0.54 }); K.fringe('part'); K.back(1.4, { rows: 1, flick: 0.02 }); if (K.own) K.long(0.3, { n: 5, w: 0.034, spread: 0.42, wave: 0.02 });
      for (const s of [1, -1]) K.strand(s * 1.05, 0.42, s * 0.98, 1.55, 0.02, { tip: 0.016, drop: -0.02 });
      for (const [a, t, r] of [[1.0, 0.62, 0.024], [1.28, 0.56, 0.018], [0.78, 0.55, 0.016]]) K.flower(K.D(a, t, 0.036), r * E, '#e2503e', '#4a3a48', V(Math.sin(a), 0.35, Math.cos(a)));
      const b = K.fT.p(K.L.chest - 0.02 * k, PI, 0.13 * k); for (const s of [1, -1]) K.solid(new THREE.CylinderGeometry(0.011 * k, 0.011 * k, 0.46 * k, 8), 'chest', '#a9774e', { x: b.x + s * 0.13 * k, y: b.y, z: b.z + 0.03 * k }); for (const y of [-0.17, 0.05]) K.solid(K.block(0.32 * k, 0.018 * k, 0.13 * k, 0.3), 'chest', '#c08f60', { x: b.x, y: b.y + y * k, z: b.z });
      let i = 0; for (const y of [-0.17, 0.05]) for (const x of [-0.09, 0.09]) { const px = b.x + x * k, py = b.y + (y + 0.05) * k; K.solid(new THREE.CylinderGeometry(0.052 * k, 0.038 * k, 0.085 * k, 12), 'chest', i % 2 ? '#c8664a' : '#d98a5a', { x: px, y: py, z: b.z }); for (let j = 0; j < 5; j++) K.leaf(V(px + Math.sin(j * 1.3) * 0.028 * k, py + 0.07 * k, b.z + Math.cos(j * 1.3) * 0.02 * k), 0.045 * k, j % 2 ? '#7fae62' : '#5f8f50', (j - 2) * 0.4, 'chest'); if (y > 0 || i === 1) K.flower(V(px, py + 0.115 * k, b.z - 0.02 * k), 0.034 * k, ['#e2503e', '#ffd27a', '#f3a8c0', '#e2503e'][i], '#4a3a48', V(x * 3, 0.5, -1), 'chest'); i++; }
      for (const s of [1, -1]) K.strap('#a9774e', { s, w: 0.011, e: 0.02, low: K.L.waist + 0.05 });
    },
  },
  // Tovald Skree, snow guide. Outline: shoulders like a bear, a ring of fur, snowshoes crossed on his back. Ice blue, red, white fur.
  tovald_skree: {
    height: 1.9, skin: '#f0c4a4', hair: ['#e2bd6e', '#a87c40'], eyes: '#4a90c0', top: '#4f86a8', trim: '#f6f1e6', low: '#5a5468', boots: '#7a5a48', gloves: '#c2453c', accent: '#c2453c',
    F: { beard: 'full', base: 'M', head: 1.0, lower: 'coat', len: 0.4, sleeve: 'cuffed', front: 'sash', motif: M.peak, bigArms: 1.12, brows: 1, legs: '#5a5468', shape: BROAD },
    more(K) {
      const E = K.E, k = K.k; K.under(0.0); K.cap({ front: 0.55 }); K.fringe('sweep', 1); K.back(1.3, { rows: 1, flick: 0.018 });
      const f = K.hm, p = f.on(0, f.chin + 0.004 * E, -0.002); K.braid([p, p.clone().add(V(0, -0.05 * E, 0.012)), p.clone().add(V(0.004, -0.11 * E, 0.01))], 0.02, { tie: '#c2453c', n: 5, tuft: 0.8 });
      K.hat([[0.001, 1.12], [0.55, 1.08], [1.0, 0.78], [1.08, 0.34], [1.05, 0.06]], { col: '#c2453c', y0: 0.018, paint: (q) => { q.grad([[0, light('#c2453c', 0.2)], [1, '#c2453c']]); for (let i = 0; i < 26; i++) q.line([[i / 26, 0], [i / 26, 1]], shade('#c2453c', 0.25), 2.5, false); q.band(0.52, 0.66, '#f6f1e6', INK, 2); for (let i = 0; i < 13; i++) q.poly([[(i + 0.2) / 13, 0.64], [(i + 0.5) / 13, 0.54], [(i + 0.8) / 13, 0.64]], '#4f86a8'); } });
      const R = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; R.push(K.hf.p(K.hm.eye.y + 0.066 * E, a, 0.02 * E)); } K.fur(K.furRegion('#f6f1e6', '#d6cfe0'), R, 0.019 * E, { closed: true, weights: () => [['head', 1]], nv: 32 });
      const top = V(K.hf.c(K.hm.top - 0.05)[0], K.hm.top + 0.05 * E, K.hf.c(K.hm.top - 0.05)[1]); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 1 - i / 4.5; K.solid(new THREE.SphereGeometry(0.02 * E, 7, 5), 'head', '#f6f1e6', { x: top.x + Math.sin(a) * 0.018 * E * Math.sqrt(1 - y * y * 0.9), y: top.y + y * 0.016 * E, z: top.z + Math.cos(a) * 0.018 * E * Math.sqrt(1 - y * y * 0.9) }); }
      K.ruff('#f6f1e6', '#d6cfe0', { r: 0.056, rx: 0.13, rz: 0.112, y: K.L.neck - 0.045 * k });
      for (const s of [1, -1]) { const c = K.fT.p(K.L.chest - 0.03 * k, PI, 0.1 * k + (s > 0 ? 0 : 0.024)), a = s * 0.5, Q = []; for (let i = 0; i < 16; i++) { const t = i / 16 * TAU, x = Math.sin(t) * (0.075 - 0.02 * Math.cos(t)) * k * 1.2, y = Math.cos(t) * 0.26 * k; Q.push(V(c.x + x * Math.cos(a) + y * Math.sin(a), c.y - x * Math.sin(a) + y * Math.cos(a), c.z)); } K.tl.sheet({ P: tube(Q, () => [0.0085 * k, 0.0085 * k], { closed: true, up: V(0, 0, 1) }), nu: 6, nv: 34, closed: true, region: K.tl.swatch('#a9774e'), weights: () => [['chest', 1]] }); for (const [i, j] of [[2, 14], [4, 12], [5, 11], [7, 9], [1, 6], [15, 10]]) K.tl.sheet({ P: tube([Q[i], Q[i].clone().lerp(Q[j], 0.5), Q[j]], () => [0.0035 * k, 0.0035 * k], { up: V(0, 0, 1) }), nu: 4, nv: 3, closed: true, region: K.tl.swatch('#f0e2c4'), weights: () => [['chest', 1]] }); }
      sash(K, '#c2453c', -1);
    },
  },
  // Ysanne Toll, bell-tuner. Outline: narrow robe, a great tuning fork, rows of bells that hang from a yoke. Plum, silver, saffron.
  ysanne_toll: {
    height: 1.67, skin: '#ecc9a2', hair: ['#2a2838', '#171624'], eyes: '#7a5a9a', top: '#6b3f66', trim: '#e6dcea', low: '#4a3352', boots: '#38303e', gloves: '#e6dcea', accent: '#eeb044',
    F: { base: 'F', head: 1.06, lower: 'robe', len: 0.07, sleeve: 'wide', front: 'sash', motif: M.bell, collar: 1, shape: SLIGHT },
    more(K) {
      const E = K.E, k = K.k; K.cap({ front: 0.52, back: 1.4 }); K.fringe('sweep', -1); K.back(1.16, { flick: 0.016, w: 0.036 }); K.pair(1.2, 0.4, 1.12, 1.3, 0.024, { tip: 0.014 });
      const W = K.hairOf('#f2eef6', 4); K.strand(-0.3, 0.18, -0.86, 1.06, 0.02, { lift: 0.036, tip: 0.03, reg: W }); K.strand(-0.42, 0.16, -1.1, 1.2, 0.016, { lift: 0.034, tip: 0.028, reg: W });
      for (const s of [1, -1]) K.bell(K.D(s * 1.55, 1.42, 0.008), 0.0085 * E, '#eeb044', 'head');
      const P = K.pole('#c9c4d6', 1.5, { r: 0.0105, s: 1, tilt: 0.24, back: 0.1 }), t = P.at(0.98), w = 0.045 * k; for (const s of [1, -1]) { const Q = [t, V(t.x + s * w * 0.8, t.y + 0.02 * k, t.z), V(t.x + s * w, t.y + 0.07 * k, t.z), V(t.x + s * w, t.y + 0.24 * k, t.z)]; K.tl.sheet({ P: tube(Q, () => [0.009 * k, 0.009 * k], { up: V(0, 0, 1) }), nu: 8, nv: 12, closed: true, region: K.tl.swatch('#c9c4d6'), weights: () => [['chest', 1]], capEnd: true }); }
      K.hangers(7, -1.25, 1.25, (q, i) => { const r = (0.012 + 0.0032 * (3 - Math.abs(i - 3))) * k; K.solid(new THREE.CylinderGeometry(0.0022, 0.0022, 0.03, 4), 'hips', '#e6dcea', { x: q.x, y: q.y + 0.018, z: q.z }); K.bell(V(q.x, q.y - 0.008, q.z), r, i % 2 ? '#c9c4d6' : '#eeb044'); }, { e: 0.022, y: K.L.waist - 0.055 });
      sash(K, '#eeb044', 1);
    },
  },
};
