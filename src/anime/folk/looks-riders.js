// =============================================================================
// Aglitica: anime/folk/looks-riders.js
// The two on bikes (folk/riders.js). Trousers and nothing long: a skirt or a coat would be in the spokes.
// =============================================================================
import * as THREE from 'three';
import { V, PI, light, shade, tube } from './parts.js';
import { LANKY, STOUT, M, pos } from './builds.js';
import { apron } from './apron.js';

// a wheel with six spokes: Cindy's sign
const wheel = (c, r) => { c.lineWidth = r * 0.16; c.beginPath(); c.arc(0, 0, r * 0.82, 0, PI * 2); for (let i = 0; i < 3; i++) { const a = i * PI / 3, x = Math.cos(a) * r * 0.82, y = Math.sin(a) * r * 0.82; c.moveTo(-x, -y); c.lineTo(x, y); } c.stroke(); };

const ROUND = { ...STOUT, hips: [1.14, 1, 1.08], spine: [1.18, 1, 1.12], chest: [1.14, 1, 1.08], upperChest: [1.1, 1, 1.04] };

export const RIDERS_LOOK = {
  // Ash, post rider. Outline: long legs, a big moustache, a short oilcloth cape that flies behind. Moss, oat, brick.
  ash: {
    height: 1.8, skin: '#d9a27e', hair: ['#a08d78', '#6d5c50'], eyes: '#6b7f4a', top: '#66805a', trim: '#efe2c4', low: '#8a7358', boots: '#5a4236', gloves: '#a8704a', accent: '#b5583c', cape: ['#7c8f62', '#efe2c4'],
    F: { base: 'M', head: 1.05, lower: 'none', sleeve: 'cuffed', front: 'buttons', motif: M.letter, beard: 'moustache', scarf: 1, cape: 0.3, old: 1, brows: 1, eye: 0.9, shape: LANKY },
    more(K) {
      const c = K.fT.p(K.L.waist - 0.02, -1.35, 0.045); K.solid(K.block(0.1, 0.12, 0.04, 0.5), 'hips', '#a8623c', { ...pos(c), ry: -1.35 }); K.solid(K.block(0.104, 0.05, 0.046, 0.5), 'hips', '#8c4c2e', { x: c.x, y: c.y + 0.036, z: c.z, ry: -1.35 });
    },
  },
  // Cindy, builds the bikes. Outline: short and square, a headscarf knotted over the brow, a tool belt. Slate, plum, brass.
  cindy: {
    height: 1.54, skin: '#a86f50', hair: ['#716a78', '#474152'], eyes: '#5a4632', top: '#5f7390', trim: '#ead9b8', low: '#6a5a50', boots: '#4e3a34', gloves: '#a86f50', accent: '#7a4f7c',
    F: { base: 'F', head: 1.1, lower: 'none', sleeve: 'rolled', shirt: '#ead9b8', front: 'open', motif: wheel, old: 1, eye: 0.86, bigArms: 1.08, round: 0.016, cheeks: 0.6, shape: ROUND },
    more(K) {
      const E = K.E, c = '#7a4f7c'; K.under(0.012);
      const h = K.hat([[0.001, 0.99], [0.55, 0.95], [0.98, 0.7], [1.08, 0.36], [1.03, 0.06], [1.0, -0.08]], { col: c, y0: 0.012, lean: 0.02, paint: (p) => { p.grad([[0, light(c, 0.18)], [0.75, c], [1, shade(c, 0.22)]]); p.folds(12, shade(c, 0.4), { seed: 5, len: 0.4 }); for (let i = 0; i < 26; i++) p.dot((i * 0.381) % 1, 0.14 + (i * 0.217) % 0.66, 4, '#ead9b8'); } });
      // the knot: one round, two short ends that stand up
      const k = h.P(0.03, 0.78).add(V(0, 0.004 * E, 0.012 * E)), wrap = K.tl.swatch(c, 0.2, 0.2); K.solid(new THREE.SphereGeometry(0.021 * E, 12, 8), 'head', wrap, { ...pos(k), sy: 0.85 });
      for (const s of [1, -1]) K.tl.sheet({ P: tube([k, k.clone().add(V(s * 0.03 * E, 0.018 * E, 0.002)), k.clone().add(V(s * 0.056 * E, 0.045 * E, -0.004))], (v) => [(0.007 + 0.014 * Math.sin(Math.min(1, v * 1.15) * PI * 0.62)) * E, 0.005 * E]), nu: 8, nv: 8, closed: true, region: wrap, weights: 'head' });
      apron(K, '#fbf3e4', '#8c5e8a');                                          // for the cafe; on the road it is not drawn (apron.js)
      // the belt: a spanner, a rag and an oil can
      K.hangers(3, -1.5, 1.5, (q, i, a) => {
        if (i === 0) { K.solid(K.block(0.026, 0.13, 0.012, 0.5), 'hips', '#b9b3bf', { x: q.x, y: q.y - 0.03, z: q.z, ry: a }); K.solid(new THREE.TorusGeometry(0.02, 0.008, 6, 10, 4.6), 'hips', '#b9b3bf', { x: q.x, y: q.y - 0.1, z: q.z, ry: a }); }
        else if (i === 1) K.solid(K.block(0.06, 0.05, 0.028, 0.6), 'hips', '#8a5a3c', { x: q.x, y: q.y, z: q.z });
        else { K.solid(new THREE.CylinderGeometry(0.024, 0.03, 0.06, 10), 'hips', '#d9a441', { x: q.x, y: q.y - 0.03, z: q.z }); K.solid(new THREE.ConeGeometry(0.012, 0.06, 8), 'hips', '#d9a441', { x: q.x, y: q.y + 0.03, z: q.z }); }
      }, { e: 0.045 });
    },
  },
};
