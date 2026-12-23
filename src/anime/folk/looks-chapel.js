// =============================================================================
// Aglitica: anime/folk/looks-chapel.js
// Matt Ryan of the Church of the Kept Light (chapel/matt.js). How an entry works: folk/looks.js. An invented person, drawn from his work:
//   Who       46, unhurried, a good listener; gentle in everything except with a bell rope
//   Outline   a bell with a head: a long robe that widens to the floor, a short round cape over it like the bell's shoulder
//   Head      ash-brown hair a little unruly, a full beard, tired kind eyes
//   Colours   pine green, warm cream, and the honey yellow of lamplight
//   Motif     a flame, round the hem of the cape; the woollen grip of an old bell rope hangs from his belt
//   Movement  stands with his weight on both feet, head a little to one side; pulls the rope once more than he should
// =============================================================================
import * as THREE from 'three';
import { V, lerp, smooth, tube } from './parts.js';
import { TORSO, NECK, ARM } from '../garments.js';
import { M } from './builds.js';

const BUILD = { hips: [1.05, 1.02, 1.06], spine: [1.06, 1.02, 1.08], chest: [1.08, 1.02, 1.06], upperChest: [1.08, 1, 1.05], neck: [1.08, 1, 1.08], Shoulder: [1.08, 1, 1], UpperArm: [1.02, 1.06, 1.06], LowerArm: [1.02, 1.05, 1.05], Hand: [1.03, 1.03, 1.03], UpperLeg: [1.04, 1.05, 1.04], LowerLeg: [1.03, 1.05, 1.03], Foot: [1.04, 1, 1.03] };
const at = (p) => ({ x: p.x, y: p.y, z: p.z });
// The pair carry matching little songbooks at opposite hips.
function songbook(K, side, cover) {
  K.hangers(1, side * 1.3, side * 1.3, q => {
    const pages = K.block(0.044, 0.067, 0.017, 0.8);
    K.solid(pages, 'hips', '#ffeac0', at(q));
    for (const f of [-1, 1]) {
      K.solid(K.block(0.048, 0.071, 0.003, 0.8), 'hips', cover, { x: q.x, y: q.y, z: q.z + f * 0.02 });
    }
    K.solid(K.block(0.007, 0.071, 0.022, 0.8), 'hips', '#dda74d', { x: q.x - side * 0.044, y: q.y, z: q.z });
  }, { e: 0.058, y: K.L.waist - 0.07 });
}

export const CHAPEL_LOOK = {
  dave: {
    height: 1.83, skin: '#be815a', hair: ['#503334', '#311f29'], eyes: '#855438', top: '#2f527c', trim: '#ffeca9',
    low: '#293455', boots: '#533936', accent: '#efb947', scarf: '#6ab6bc',
    F: { base: 'M', head: 1.06, lower: 'coat', len: 0.33, sleeve: 'cuffed', front: 'buttons', motif: M.bell, scarf: 1, beard: 'full', legs: '#283150' },
    more(K) { songbook(K, 1, '#2f527c'); },
  },
  julie: {
    height: 1.64, skin: '#e7af86', hair: ['#a74732', '#5c2631'], eyes: '#4d887b', top: '#8b395f', trim: '#ffeca9',
    low: '#562d53', boots: '#552f3a', accent: '#efb947', cape: ['#fcdfba', '#9c4263'],
    F: { base: 'F', head: 1.08, hair: 'long', lower: 'skirt', len: 0.17, sleeve: 'wide', front: 'sash', motif: M.bird, cape: 0.32, cheeks: 0.6 },
    more(K) { songbook(K, -1, '#8b395f'); },
  },
  matt_ryan: {
    height: 1.82, skin: '#edc3a0', hair: ['#6e4a34', '#43302c'], eyes: '#5f7f56', top: '#3f6b58', trim: '#f0ddb4', low: '#345a4c', boots: '#6a4632', gloves: null, accent: '#eeb044', cape: ['#f3e6cb', '#e2a94a'],
    F: { base: 'M', head: 1.05, lower: 'robe', len: 0.035, sleeve: 'wide', front: 'sash', motif: M.flame, collar: 1, beard: 'full', eye: 0.95, cheeks: 0.45, shape: BUILD },
    more(K) {
      const k = K.k, L = K.L;
      // the round shoulder of a bell: one short cape cut from his own shoulders, so it lies over both sleeves and moves with the arms. far(): 0 at the collar, 1 at the hem
      const cream = '#f3e6cb', far = (p) => { const y = Math.max(0, L.top + 0.012 * k - p.y) / (L.top - L.chest + 0.024 * k) * (1 - smooth(L.ax + 0.02 * k, L.ax + 0.07 * k, Math.abs(p.x))), q = Math.max(0, Math.abs(p.x) - 0.06 * k) / L.ax; return Math.pow(Math.pow(y, 4) + Math.pow(q, 4), 0.25); };
      const cape = K.tl.region(900, 220, (p) => { p.grad([[0, '#fbf2de'], [0.5, cream], [1, '#dcc6a4']]); p.folds(18, '#b79f94', { seed: 6, top: 0.3, len: 0.6, wid: 0.007 }); for (let i = 0; i < 16; i++) { const c = p.c; c.save(); c.translate(p.X((i + 0.5) / 16), p.Y(0.68)); M.flame(c, 13, '#e2873c', '#ffdf90'); c.restore(); } p.rect(0, 0.87, 1, 1, '#eeb044'); p.line([[0, 0.865], [1, 0.865]], '#6a4632', 4, false); });
      const cap = K.tl.region(300, 120, (p) => { p.grad([[0, cream], [1, '#e2cfae']]); for (let i = 0; i < 6; i++) { const c = p.c; c.save(); c.translate(p.X((i + 0.5) / 6), p.Y(0.6)); M.flame(c, 11, '#e2873c', '#ffdf90'); c.restore(); } p.rect(0, 0.82, 1, 1, '#eeb044'); p.line([[0, 0.815], [1, 0.815]], '#6a4632', 4, false); });
      K.tl.shell({ from: /Tops/, parts: TORSO | NECK | ARM, relax: 14, thick: 0.008, lining: '#b98a5c', cut: [(p) => 1 - far(p), (p) => L.top + 0.012 * k - p.y], ease: (p) => (0.036 + 0.012 * far(p)) * k, charts: [{ region: cape, map: (p) => [Math.atan2(p.x * 0.55, p.z) / (Math.PI * 2) + 0.5, Math.min(far(p), lerp(1, 0.5, smooth(L.ax - 0.03 * k, L.ax + 0.01 * k, Math.abs(p.x))))], wrap: 1 }] });
      // over each arm a cap, cut and weighted like the sleeve below it: whatever the arm does, the sleeve stays under it
      for (const s of [1, -1]) { const fa = K.tl.field(ARM, { axis: 'x', lo: L.ax + 0.02, hi: L.wx, nt: 18, side: s, from: /Body|Tops/, blur: 3 }), x0 = L.ax - 0.012 * k, x1 = L.ax + 0.115 * k; K.tl.sheet({ P: (u, v) => { const x = lerp(x0, x1, v); return fa.p(x, u * Math.PI * 2, (0.03 + 0.016 * v) * k, Math.max(L.ax + 0.05, x)); }, nu: 24, nv: 8, closed: true, region: cap, parts: ARM | TORSO, from: /Body|Tops/, half: s, lining: '#b98a5c', flip: s < 0 }); }
      K.solid(new THREE.SphereGeometry(0.017 * k, 12, 8), 'chest', '#eeb044', { ...at(K.fT.p(L.top - 0.014, 0, 0.042 * k)), sz: 0.6 });
      // the bell rope round his waist, and its striped woollen grip down his left side
      const rope = K.tl.region(200, 60, (p) => { p.grad([[0, '#f3dfb0'], [1, '#d3b47c']]); for (let i = 0; i < 22; i++) p.line([[i / 22, 0], [i / 22 + 0.05, 1]], '#9a7848', 4, false); });
      K.tl.sheet({ P: (u, v) => { const a = u * Math.PI * 2, q = v * Math.PI * 2; return K.fT.p(K.L.waist - 0.01 * k + Math.sin(q) * 0.015 * k, a, 0.034 + Math.cos(q) * 0.013); }, nu: 36, nv: 8, closed: true, region: rope, parts: 1 });
      const p = K.fT.p(K.L.waist - 0.01, 0.62, 0.05), pts = [p, p.clone().add(V(0.012, -0.1 * k, 0.014)), p.clone().add(V(0.02, -0.24 * k, 0.03)), p.clone().add(V(0.022, -0.42 * k, 0.044))], ch = K.tl.chain('hips', pts, { stiff: 0.7, stiffEnd: 0.35, gravity: 0.35, drag: 0.4, hit: 0.03, cols: ['hip', 'legL', 'legR'] });
      const wool = K.tl.region(80, 300, (q) => { q.grad([[0, '#d3b47c'], [0.3, '#d3b47c'], [0.301, '#eeb044'], [1, '#eeb044']]); for (const [a, b, c] of [[0.38, 0.5, '#c8543e'], [0.58, 0.7, '#f6ead2'], [0.78, 0.9, '#c8543e']]) q.rect(0, a, 1, b, c); });
      K.tl.sheet({ P: tube(pts, (v) => { const w = v < 0.3 ? 0.009 : lerp(0.021, 0.025, (v - 0.3) / 0.7); return [w * k, w * k]; }, { up: V(0, 0, 1) }), nu: 10, nv: 16, closed: true, region: wool, weights: (q, u, v) => K.tl.constructor.along(ch, v * 3), capEnd: true });
      K.solid(new THREE.SphereGeometry(0.019 * k, 10, 8), 'hips', '#e4c88e', { x: p.x, y: p.y, z: p.z });
    },
  },
};
