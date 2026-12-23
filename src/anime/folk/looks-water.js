// =============================================================================
// Aglitica: anime/folk/looks-water.js
// The folk of the marsh, the lake and the near highlands. How an entry works: folk/looks.js.
// =============================================================================
import * as THREE from 'three';
import { V, INK, shade, light, lerp, smooth, tube, PI, TAU } from './parts.js';
import { STOUT, BROAD, LANKY, TWEEN, M, pos, sash } from './builds.js';

export const WATER = {
  // Nettie Sedge, marsh herbalist. Outline: a drooping hat like a toadstool and a basket of herbs on her back. Moss, clay, lotus pink.
  nettie_sedge: {
    height: 1.52, skin: '#c99a74', hair: ['#8f4a34', '#5a2a28'], eyes: '#6a8a3a', top: '#6d8a4c', trim: '#f0dcb8', low: '#8a5a48', boots: '#4e4238', gloves: '#c99a74', accent: '#e88aa8',
    F: { base: 'F', head: 1.14, lower: 'skirt', len: 0.2, sleeve: 'rolled', apron: '#e2c79a', front: 'buttons', motif: M.lotus, cheeks: 0.7, eye: 0.92, old: 1, round: 0.014, shape: STOUT },
    more(K) {
      K.under(0.004); K.cap({ front: 0.58 }); K.fringe('part'); K.back(1.2, { rows: 1, flick: 0.012 });
      for (const s of [1, -1]) { const p = K.D(s * 1.55, 1.2, 0.02); K.braid([p, p.clone().add(V(s * 0.02, -0.06, 0.03)), p.clone().add(V(s * 0.012, -0.13, 0.055)), p.clone().add(V(0, -0.19, 0.06))], 0.024, { tie: '#e88aa8', n: 7 }); }
      const c = '#a5603f', h = K.hat([[0.001, 1.22], [0.55, 1.14], [1.02, 0.84], [1.34, 0.42], [1.56, 0.02], [1.62, -0.12], [1.54, -0.18]], { col: c, y0: 0.022, lining: '#e9cfa4', dip: (a, v) => -0.016 * smooth(0.55, 1, v) * (1 + Math.cos(a * 3 + 1)), paint: (p) => { p.grad([[0, light(c, 0.25)], [0.6, c], [1, shade(c, 0.22)]]); for (const [x, y, r] of [[0.08, 0.34, 0.05], [0.22, 0.6, 0.035], [0.36, 0.3, 0.04], [0.5, 0.55, 0.055], [0.66, 0.32, 0.045], [0.8, 0.62, 0.04], [0.92, 0.4, 0.035]]) { const L = []; for (let i = 0; i <= 12; i++) L.push([x + Math.cos(i / 12 * TAU) * r * 0.55, y + Math.sin(i / 12 * TAU) * r * 1.3]); p.poly(L, '#f3e2c0'); } p.band(0.93, 1.02, '#f0dcb8', INK, 2); } });
      const q = h.P(0.1, 0.72); K.flower(q.add(V(0, 0.01, 0.012)), 0.034 * K.E, '#f3a8c0', '#ffe39a', V(0.4, 0.5, 1)); K.leaf(h.P(0.14, 0.76).add(V(0.02, 0, 0.012)), 0.036 * K.E, '#5f8a4a', -0.9);
      // the basket: woven, full of reeds and glowing caps
      const b = K.fT.p(K.L.chest - 0.04 * K.k, PI, 0.105 * K.k), k = K.k, wv = K.tl.region(140, 100, (p) => { p.fill('#b98a52'); for (let i = 0; i < 10; i++) for (let j = 0; j < 7; j++) p.rect((i + (j % 2) * 0.5) / 10, j / 7, (i + (j % 2) * 0.5 + 0.44) / 10, (j + 0.7) / 7, i % 2 ? '#d3a86c' : '#c79a5e'); });
      K.solid(new THREE.CylinderGeometry(0.115 * k, 0.085 * k, 0.24 * k, 14, 1), 'chest', wv, { x: b.x, y: b.y, z: b.z, sz: 0.72 }); K.solid(new THREE.TorusGeometry(0.115 * k, 0.012 * k, 6, 18), 'chest', '#8f6238', { x: b.x, y: b.y + 0.12 * k, z: b.z, rx: PI / 2, sy: 0.72 });
      for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.06 * k, x = b.x + Math.sin(a) * r, z = b.z + Math.cos(a) * r * 0.6, l = (0.1 + (i % 3) * 0.045) * k; if (i % 3 === 2) { K.solid(new THREE.CylinderGeometry(0.008 * k, 0.009 * k, l, 6), 'chest', '#e9dfc4', { x, y: b.y + 0.12 * k + l * 0.4, z }); K.solid(new THREE.SphereGeometry(0.03 * k, 10, 6, 0, TAU, 0, PI / 2), 'chest', '#5fc8bc', { x, y: b.y + 0.12 * k + l * 0.85, z }); } else K.leaf(V(x, b.y + 0.12 * k + l * 0.6, z), l, i % 2 ? '#7fa858' : '#5f8a4a', (i - 4) * 0.12, 'chest'); }
      for (const s of [1, -1]) K.strap('#8f6238', { s, w: 0.011, e: 0.02, low: K.L.waist + 0.04 });
    },
  },
  // Corin Ashby, shepherd and carver. Outline: a great woolly collar and a crook taller than a door. Cream wool, heather, pine.
  corin_ashby: {
    height: 1.72, skin: '#e6b48e', hair: ['#d9b878', '#9c7648'], eyes: '#5b78a8', top: '#7a6796', trim: '#f4ead4', low: '#5d6b52', boots: '#7a5a42', gloves: '#e6b48e', accent: '#c8a24a',
    F: { base: 'M', head: 1.06, lower: 'none', sleeve: 'cuffed', front: 'sash', motif: M.ram, shape: LANKY },
    more(K) {
      K.cap({ front: 0.52, back: 1.4 }); K.fringe('sweep', 1); K.back(1.12, { flick: 0.036, w: 0.034 }); K.strand(0.3, 0.02, -0.3, 0.36, 0.03, { lift: 0.04, tip: 0.045 }); K.strand(2.6, 0.02, 3.2, 0.5, 0.032, { lift: 0.045, tip: 0.055 });
      K.ruff('#f4ead4', '#d9c8b0', { r: 0.05, rx: 0.118, rz: 0.105, y: K.L.neck - 0.034 * K.k });
      const P = K.pole('#9a6a44', 1.62, { r: 0.0125, s: 1, tilt: 0.3, back: 0.125 }), t = P.at(1), R = 0.075 * K.k, Q = []; for (let i = 0; i <= 14; i++) { const a = lerp(-0.1, 4.1, i / 14); Q.push(V(t.x - R + Math.cos(a) * R, t.y + Math.sin(a) * R, t.z)); }
      K.tl.sheet({ P: tube(Q, (v) => [lerp(0.0125, 0.009, v) * K.k, lerp(0.0125, 0.009, v) * K.k], { up: V(0, 0, 1) }), nu: 8, nv: 20, closed: true, region: K.tl.swatch('#9a6a44'), weights: () => [['chest', 1]], capEnd: true });
      K.bell(V(t.x - R * 1.95, t.y - 0.03 * K.k, t.z), 0.018 * K.k, '#e0ad48', 'chest'); sash(K, '#c8a24a', -1);
      K.hangers(1, -1.3, -1.3, (q) => { K.solid(K.block(0.055, 0.06, 0.03, 0.8), 'hips', '#d9b07a', { ...pos(q) }); K.solid(new THREE.SphereGeometry(0.02, 8, 6), 'hips', '#d9b07a', { x: q.x, y: q.y + 0.032, z: q.z + 0.022 }); }, { e: 0.04, y: K.L.waist - 0.06 });       // a half-carved ewe
      K.strand(0.55, 0.36, 0.7, 0.9, 0.014, { tip: 0.012 });
    },
  },
  // Dovie Reed, twelve, counts frogs. Outline: a rain cape like a bell, two short plaits, a round brim, a net. Coral oilskin, mint, ink blue.
  dovie_reed: {
    height: 1.34, skin: '#e2b890', hair: ['#2b2f4a', '#191a30'], eyes: '#3c8a78', top: '#8fcdb6', trim: '#fff3dc', low: '#4e5a86', boots: '#3f8f86', gloves: null, accent: '#ffd27a', cape: ['#e8755a', '#fff3dc'],
    F: { base: 'M', head: 1.32, lower: 'none', sleeve: 'cuffed', front: 'buttons', motif: M.frog, cape: 0.42, cheeks: 0.8, eye: 1.06, shape: TWEEN, child: 1 },
    more(K) {
      K.under(0.004); K.cap({ front: 0.6 }); K.fringe('straight'); K.back(1.34, { rows: 1, flick: 0.004, w: 0.042 }); K.pair(1.15, 0.4, 1.12, 1.34, 0.03, { tip: 0.012, lift: 0.02 }); for (const s of [1, -1]) { const p = K.D(s * 1.75, 1.22, 0.014); K.braid([p, p.clone().add(V(s * 0.034, -0.03, 0.006)), p.clone().add(V(s * 0.046, -0.085, 0.014)), p.clone().add(V(s * 0.04, -0.14, 0.02))], 0.023, { tie: '#ffd27a', n: 5, tuft: 0.9 }); }
      const c = '#e8755a', h = K.hat([[0.001, 1.12], [0.6, 1.08], [0.98, 0.78], [1.04, 0.3], [1.03, 0.06], [1.32, -0.08], [1.42, -0.14]], { col: c, y0: 0.018, lining: '#fff3dc', dip: (a, v) => -0.022 * smooth(0.75, 1, v) * Math.max(0, -Math.cos(a)), paint: (p) => { p.grad([[0, light(c, 0.25)], [0.6, c], [1, shade(c, 0.15)]]); for (let i = 0; i < 8; i++) p.line([[i / 8, 0], [i / 8, 0.7]], shade(c, 0.3), 2.5, false); p.band(0.66, 0.74, '#fff3dc', INK, 2); } });
      for (const s of [1, -1]) { const q = h.P(0.075 * s + (s < 0 ? 1 : 0), 0.3); K.solid(new THREE.SphereGeometry(0.02 * K.E, 10, 8), 'head', '#fff8ea', { x: q.x, y: q.y + 0.012 * K.E, z: q.z }); K.solid(new THREE.SphereGeometry(0.011 * K.E, 8, 6), 'head', '#2b2f4a', { x: q.x, y: q.y + 0.014 * K.E, z: q.z + 0.012 * K.E }); }       // two frog eyes on the hat
      const P = K.pole('#c79a5e', 1.12, { r: 0.0095, s: -1, tilt: 0.36, back: 0.12 }), t = P.at(1), r = 0.085 * K.k; K.solid(new THREE.TorusGeometry(r, 0.007 * K.k, 6, 18), 'chest', '#6b4a3a', { x: t.x, y: t.y + r, z: t.z });
      const net = K.tl.region(80, 80, (p) => { p.fill('#f4fbf4'); for (let i = 0; i <= 8; i++) { p.line([[i / 8, 0], [i / 8, 1]], '#9cc4bc', 2, false); p.line([[0, i / 8], [1, i / 8]], '#9cc4bc', 2, false); } }); K.solid(new THREE.ConeGeometry(r * 0.98, 0.2 * K.k, 14, 1, true), 'chest', net, { x: t.x, y: t.y + r, z: t.z - 0.1 * K.k, rx: -PI / 2 });
    },
  },
  // Halden Broke, beekeeper. Outline: a barrel of a man under a hat with a veil gathered at the shoulders. Honey, linen, walnut.
  halden_broke: {
    height: 1.84, skin: '#b87a52', hair: ['#5a3a2c', '#38221f'], eyes: '#9a6a28', top: '#e6d2a2', trim: '#d99a3a', low: '#7a6a58', boots: '#5a4034', gloves: '#e9dcc0', accent: '#d99a3a',
    F: { base: 'M', head: 1.04, lower: 'coat', len: 0.42, sleeve: 'cuffed', front: 'buttons', motif: M.comb, beard: 'full', bigArms: 1.08, brows: 1, legs: '#7a6a58', shape: BROAD },
    more(K) {
      K.under(0.012); K.cap({ front: 0.55, back: 1.45 }); K.fringe('sweep', -1); K.back(1.2, { rows: 1, flick: 0.012 });
      const c = '#e2c07a', h = K.hat([[0.001, 1.04], [0.7, 1.02], [1.02, 0.86], [1.05, 0.34], [1.04, 0.08], [1.62, 0.0], [1.72, -0.05]], { col: c, y0: 0.02, lining: '#b98f4e', paint: (p) => { p.grad([[0, light(c, 0.2)], [1, c]]); for (let i = 0; i < 20; i++) p.line([[0, i / 20], [1, i / 20]], i % 2 ? shade(c, 0.2) : light(c, 0.3), 2, false); p.band(0.5, 0.64, '#d99a3a', INK, 3); } });
      // the veil, thrown back over the brim and tied behind
      const vr = K.tl.region(160, 90, (p) => { p.fill('#f7efd9'); for (let i = 0; i < 26; i++) p.line([[i / 26, 0], [i / 26, 1]], '#d8c8a4', 1.5, false); for (let i = 0; i < 9; i++) p.line([[0, i / 9], [1, i / 9]], '#d8c8a4', 1.5, false); });
      K.tl.sheet({ P: (u, v) => { const a = lerp(1.0, TAU - 1.0, u), r = h.rc * lerp(1.6, 1.2, smooth(0, 1, v)) * (1 + 0.03 * Math.sin(u * 40)), y = lerp(h.y + 0.004, K.L.neck + 0.05 * K.k, v); return V(h.c[0] + Math.sin(a) * r, y, h.c[1] + Math.cos(a) * r - 0.01); }, nu: 30, nv: 7, region: vr, lining: '#efe4c6', thick: 0.004, weights: (q, u, v) => [['head', 1 - 0.5 * v], ['neck', 0.5 * v + 1e-3]] });
      // smoker on one side, honey jars on the other
      const s = K.fT.p(K.L.waist - 0.05, -1.45, 0.075); K.solid(new THREE.CylinderGeometry(0.034, 0.038, 0.1, 12), 'hips', '#b8b4c0', { ...pos(s) }); K.solid(new THREE.ConeGeometry(0.036, 0.055, 12), 'hips', '#9a96a6', { x: s.x, y: s.y + 0.075, z: s.z }); K.solid(K.block(0.03, 0.08, 0.05, 0.5), 'hips', '#8a5a3c', { x: s.x - 0.03, y: s.y, z: s.z - 0.03 });
      K.hangers(2, 1.05, 1.5, (q, i) => { K.solid(new THREE.CylinderGeometry(0.026, 0.028, 0.055, 10), 'hips', i ? '#e8a030' : '#f0b848', { ...pos(q) }); K.solid(new THREE.CylinderGeometry(0.029, 0.029, 0.014, 10), 'hips', '#fff3dc', { x: q.x, y: q.y + 0.032, z: q.z }); }, { e: 0.055, y: K.L.waist - 0.06 });
    },
  },
  // Zephine Kort, kite maker. Outline: long and thin, hair wound up high with ribbons, two spools and a folded kite. Sky, coral, cream.
  zephine_kort: {
    height: 1.8, skin: '#6a4232', hair: ['#4a3350', '#2c1f36'], eyes: '#c8803a', top: '#5aa6d0', trim: '#fff3dc', low: '#e8755a', boots: '#4a3a48', gloves: '#fff3dc', accent: '#ffd27a',
    F: { base: 'F', head: 1.02, lower: 'skirt', len: 0.3, sleeve: 'wide', front: 'sash', motif: M.kite, shape: LANKY },
    more(K) {
      K.cap({ front: 0.46, back: 1.35 }); K.fringe('back'); K.comb(PI, 0.22, { w: 0.03 });
      const p = K.D(PI, 0.16, 0.03), E = K.E; K.knot(p.clone().add(V(0, 0.028 * E, 0)), 0.05 * E); K.knot(p.clone().add(V(0.004, 0.088 * E, -0.006)), 0.036 * E); K.solid(new THREE.TorusGeometry(0.045 * E, 0.011 * E, 8, 18), 'head', '#ffd27a', { x: p.x, y: p.y + 0.002, z: p.z, rx: PI / 2 });
      for (const [s, c, l] of [[1, '#e8755a', 0.3], [-1, '#ffd27a', 0.26], [0.25, '#fff3dc', 0.36]]) { const a = p.clone().add(V(s * 0.02, 0.004, -0.03)), P = [a, a.clone().add(V(s * 0.05, -0.03, -0.06)), a.clone().add(V(s * 0.075, -l * 0.55, -0.09)), a.clone().add(V(s * 0.06, -l, -0.085))], ch = K.tl.chain('head', P, { stiff: 0.6, stiffEnd: 0.2, gravity: 0.28, drag: 0.32, hit: 0.015, cols: ['chest'] }); K.tl.sheet({ P: tube(P, (v) => [lerp(0.008, 0.013, v) * E, 0.003], { up: V(0, 0, 1) }), nu: 6, nv: 14, closed: true, region: K.tl.swatch(c), weights: (q, u, v) => K.tl.constructor.along(ch, v * 3), capEnd: true }); }
      for (const s of [1, -1]) K.solid(new THREE.SphereGeometry(0.0095 * E, 8, 6), 'head', '#ffd27a', pos(K.D(s * 1.55, 1.38, 0.006)));
      // two spools of line at the belt, a rolled kite with a tail across the back
      K.hangers(2, -1.75, -1.2, (q, i) => { K.solid(new THREE.CylinderGeometry(0.026, 0.026, 0.05, 12), 'hips', i ? '#fff3dc' : '#e8755a', { ...pos(q) }); for (const y of [-0.028, 0.028]) K.solid(new THREE.CylinderGeometry(0.035, 0.035, 0.009, 12), 'hips', '#8a5a3c', { x: q.x, y: q.y + y, z: q.z }); }, { e: 0.055, y: K.L.waist - 0.06 });
      const P = K.pole('#c79a5e', 1.3, { r: 0.01, s: -1, tilt: 0.52, back: 0.1 }); const roll = K.tl.region(60, 160, (q) => { q.grad([[0, '#fff3dc'], [1, '#f2e0c0']]); q.rect(0, 0, 1, 0.24, '#e8755a'); q.rect(0, 0.42, 1, 0.6, '#ffd27a'); q.rect(0, 0.8, 1, 1, '#5aa6d0'); q.line([[0.5, 0], [0.5, 1]], shade('#f2e0c0', 0.3), 3, false); });
      const a = P.at(-0.55), b = P.at(0.95); K.tl.sheet({ P: tube([a, P.c, b], (v) => { const w = (0.024 + 0.02 * Math.sin(v * PI)) * K.k; return [w, w * 0.8]; }, { up: V(0, 0, 1) }), nu: 10, nv: 10, closed: true, region: roll, weights: () => [['chest', 1]], capTop: true, capEnd: true });
    },
  },
};
