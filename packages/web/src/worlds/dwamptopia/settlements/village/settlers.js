// =============================================================================
// World: village/settlers.js
// The people who move into player villages, and the pedlar. Their clothes are cut by anime/villagers.js like everybody else's; more(K) adds what makes
// the outline (anime/folk/parts.js). Each has a trade a new village needs. All our own (skills/character-design).
// =============================================================================
import * as THREE from 'three';
import { registerFolk } from '../villagers.js';
import { kit, V, INK, shade, light } from '../../../../characters/folk/parts.js';
import { SLIGHT, STOUT } from '../../../../characters/folk/builds.js';

const PI = Math.PI, xyz = (p) => ({ x: p.x, y: p.y, z: p.z });
export const SETTLERS = [
  // Wenna Sool, keeps hens and calls them her council. Outline: a round basket of eggs on her back, wider than she is. Coral, cream, moss.
  { id: 'wenna_sool', name: 'Wenna Sool', height: 1.6, skin: '#f0c6a2', hair: ['#a8623c', '#743f34'], eyes: '#5f8a4a', top: '#d9705c', trim: '#fff0d6', low: '#6f7f4c', boots: '#6a4838', accent: '#e8b84a',
    F: { base: 'F', head: 1.12, lower: 'skirt', len: 0.24, sleeve: 'rolled', apron: '#fff0d6', front: 'buttons', motif: 'berry', cheeks: 0.9 },
    more(K) {
      const k = K.k, b = K.fT.p(K.L.chest - 0.05 * k, PI, 0.12 * k), c = '#b98548';
      K.solid(new THREE.CylinderGeometry(0.17 * k, 0.12 * k, 0.24 * k, 18), 'chest', c, { ...xyz(b), sz: 0.8 });
      for (const [y, r] of [[0.115, 0.178], [0.02, 0.16], [-0.07, 0.142]]) K.solid(new THREE.TorusGeometry(r * k, 0.013 * k, 6, 24), 'chest', '#e0b070', { x: b.x, y: b.y + y * k, z: b.z, rx: PI / 2, sy: 0.8 });
      for (let i = 0; i < 9; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 9) * 0.115 * k; K.solid(new THREE.SphereGeometry(0.043 * k, 10, 8), 'chest', i % 3 ? '#fff4e2' : '#e9b996', { x: b.x + Math.sin(a) * r, y: b.y + 0.135 * k + (0.1 * k - r) * 0.35, z: b.z + Math.cos(a) * r * 0.8, sy: 1.25, rz: a }); }
      K.strap('#7a5238', { s: 1, w: 0.015 }); K.strap('#7a5238', { s: -1, w: 0.015 }); K.feather(K.D(-1.75, 0.95, 0.024), 0.11 * K.E, '#fff0d6', { side: -1, tip: '#d9705c', back: 1.1, up: 0.12, w: 0.11 });
    },
    lines: ['My roof does not leak. The hens checked twice.', 'I left something at the door for you. Still warm.', 'The council met this morning. They voted for more corn.'] },
  // Osk Harrowell, roofer who dislikes heights and says so from the ridge. Outline: a stack of tiles on his back, a thick coil of rope across him. Slate, straw, brick.
  { id: 'osk_harrowell', name: 'Osk Harrowell', height: 1.8, skin: '#a86f4c', hair: ['#4c3a3e', '#2e2430'], eyes: '#c08a3a', top: '#5b7394', trim: '#f0dcb0', low: '#6a5348', boots: '#4d3a36', accent: '#c9583e',
    F: { base: 'M', head: 1.04, lower: 'none', sleeve: 'rolled', shirt: '#f0dcb0', front: 'open', beard: 'full', bigArms: 1.12, brows: 1, shape: STOUT },
    more(K) {
      const k = K.k, b = K.fT.p(K.L.chest - 0.02 * k, PI, 0.085 * k);
      for (let i = 0; i < 6; i++) K.solid(K.block(0.27 * k, 0.05 * k, 0.12 * k, 0.35), 'chest', i % 2 ? '#c9583e' : '#a94438', { x: b.x + (i % 2 ? 0.012 : -0.012) * k, y: b.y + (i * 0.056 - 0.12) * k, z: b.z, rz: (i % 3 - 1) * 0.03 });
      for (const x of [-0.075, 0.075]) K.solid(K.block(0.022 * k, 0.37 * k, 0.135 * k, 0.3), 'chest', '#e0b070', { x: b.x + x * k, y: b.y + 0.02 * k, z: b.z });
      for (const e of [0.022, 0.036, 0.05]) K.strap(e === 0.036 ? '#caa062' : '#e6c488', { s: 1, w: 0.013, e });
    },
    lines: ['From up there you can see the whole village. I prefer it from down here.', 'You carried half of this on your back. Sit down.', 'A good roof is a hat for a family.'] },
  // Sefa Dunn, dyer whose own hands are never one colour. Outline: a tall wound headcloth in three colours. Indigo, saffron, rose.
  { id: 'sefa_dunn', name: 'Sefa Dunn', height: 1.7, skin: '#7a4a34', hair: ['#3a2c3c', '#241c2c'], eyes: '#c9803a', top: '#41539a', trim: '#f6e4c4', low: '#d8738c', boots: '#5a3f48', accent: '#eab044',
    F: { base: 'F', head: 1.06, lower: 'robe', len: 0.08, sleeve: 'wide', front: 'sash', motif: 'moth', cheeks: 0.5, shape: SLIGHT },
    more(K) {
      K.hat([[0.001, 1.72], [0.5, 1.7], [0.86, 1.46], [1.06, 1.0], [1.1, 0.55], [1.05, 0.12], [1.0, -0.08]], { col: '#41539a', y0: 0.016, lean: 0.035, dip: (a, v) => 0.012 * Math.sin(a * 2 + v * 9), paint: (p) => { p.grad([[0, '#eab044'], [0.34, '#eab044'], [0.36, '#d8738c'], [0.64, '#d8738c'], [0.66, '#5468b4'], [1, '#41539a']]); for (let i = 0; i < 9; i++) p.line([[0, 0.06 + i * 0.115], [0.5, 0.0 + i * 0.115], [1, 0.06 + i * 0.115]], shade('#41539a', 0.3), 2, false); p.band(0.33, 0.36, '#f6e4c4', INK, 1); } });
      for (const s of [1, -1]) K.solid(new THREE.TorusGeometry(0.018 * K.E, 0.0045 * K.E, 6, 14), 'head', '#eab044', { ...xyz(K.D(s * 1.42, 1.32, 0.008)), ry: 1.2 * s });
      K.hangers(1, 1.3, 1.9, (q, i) => K.solid(K.block(0.05 * K.k, 0.09 * K.k, 0.022 * K.k, 0.4), 'hips', ['#d8738c', '#eab044', '#5fae9a'][(i || 0) % 3], { ...xyz(q) }), { e: 0.045, y: K.L.waist - 0.05 });
    },
    lines: ['Blue takes three days. Red takes one mistake.', 'I am going to dye the banner a little brighter. Do not tell the founder.', 'The bread here comes out purple. That may be my hands.'] },
  // Jory Fennick, digs wells and hums into them to hear how deep they are. Outline: a broad spade and a pick crossed on his back. Teal, sand, copper.
  { id: 'jory_fennick', name: 'Jory Fennick', height: 1.66, skin: '#e2ad84', hair: ['#c9a05a', '#94703f'], eyes: '#3f8f8a', top: '#3f9488', trim: '#f4e6c8', low: '#80664e', boots: '#5a4238', accent: '#d07a3e', scarf: '#d07a3e',
    F: { base: 'S', head: 1.12, lower: 'none', sleeve: 'rolled', front: 'open', shirt: '#f4e6c8', scarf: 1, cheeks: 0.7, legs: '#80664e' },
    more(K) {
      const k = K.k, b = K.fT.p(K.L.chest, PI, 0.055 * k), tool = (a, z) => { const d = V(Math.sin(a), Math.cos(a), 0), at = (l) => V(b.x + d.x * l * k, b.y + d.y * l * k, b.z - z * k); K.solid(new THREE.CylinderGeometry(0.014 * k, 0.016 * k, 0.72 * k, 9), 'chest', '#9a6a42', { ...xyz(at(0)), rz: -a }); return at; };
      let at = tool(0.62, 0); K.solid(K.block(0.16 * k, 0.2 * k, 0.024 * k, 0.45), 'chest', '#a9a7b8', { ...xyz(at(0.42)), rz: -0.62 }); K.solid(K.block(0.09 * k, 0.03 * k, 0.03 * k, 0.4), 'chest', '#d07a3e', { ...xyz(at(-0.36)), rz: -0.62 });
      at = tool(-0.62, 0.034); K.solid(new THREE.TorusGeometry(0.2 * k, 0.018 * k, 7, 16, 1.7), 'chest', '#a9a7b8', { x: at(0.18).x, y: at(0.18).y, z: at(0.18).z, rz: 0.62 + PI / 2 - 0.85 });
      K.strap('#6a4a38', { s: -1, w: 0.015 }); K.satchel('#a9774e', '#e0ad48', { s: 1, size: 0.9 });
    },
    lines: ['Hum into the well. If it hums back a little lower, it is deep enough.', 'I came for a week. That was a while ago.', 'I can hear the grass growing. It is behind schedule.'] },
];
// Tamsin Rake, the pedlar. She knows the price of everything and forgets to charge it. Outline: a pack frame taller than her head with rolled rugs. Pine, plum, apricot.
export const PEDLAR = { id: 'tamsin_rake', name: 'Tamsin Rake', height: 1.62, skin: '#d59a6e', hair: ['#7d5a8c', '#51406a'], eyes: '#5b8a4c', top: '#2f7a6c', trim: '#f4dcae', low: '#6a4a72', boots: '#4d3a3e', accent: '#f09a5a', scarf: '#f09a5a',
  F: { base: 'S', head: 1.12, lower: 'coat', len: 0.32, sleeve: 'cuffed', front: 'buttons', motif: 'coin', scarf: 1, cheeks: 0.7, legs: '#6a4a72' },
  more(K) {
    const k = K.k, b = K.fT.p(K.L.chest, PI, 0.09 * k), z = b.z - 0.02 * k;
    for (const s of [1, -1]) K.solid(new THREE.CylinderGeometry(0.013 * k, 0.015 * k, 0.86 * k, 8), 'chest', '#8a5f40', { x: s * 0.15 * k, y: b.y + 0.17 * k, z: z + 0.03 * k });
    for (const y of [-0.2, 0.2, 0.57]) K.solid(K.block(0.34 * k, 0.026 * k, 0.03 * k, 0.4), 'chest', '#8a5f40', { y: b.y + y * k, z: z + 0.03 * k });
    K.solid(K.block(0.29 * k, 0.32 * k, 0.15 * k, 0.35), 'chest', '#b07a4c', { y: b.y - 0.02 * k, z: z - 0.03 * k }); K.solid(K.block(0.3 * k, 0.13 * k, 0.165 * k, 0.4), 'chest', '#d09a62', { y: b.y + 0.09 * k, z: z - 0.03 * k }); K.solid(K.block(0.05 * k, 0.05 * k, 0.02 * k, 0.4), 'chest', '#e0ad48', { y: b.y + 0.03 * k, z: z - 0.115 * k });
    [['#c9583e', 0.24, 0.062], ['#3f6f9a', 0.36, 0.056], ['#e8b84a', 0.47, 0.05]].forEach(([c, y, r]) => { K.solid(new THREE.CylinderGeometry(r * k, r * k, 0.4 * k, 14), 'chest', c, { y: b.y + y * k, z: z - 0.02 * k, rz: PI / 2 }); for (const s of [1, -1]) K.solid(new THREE.CylinderGeometry(r * 0.62 * k, r * 0.62 * k, 0.012 * k, 14), 'chest', light(c, 0.35), { x: s * 0.2 * k, y: b.y + y * k, z: z - 0.02 * k, rz: PI / 2 }); });
    K.strap('#6a4a38', { s: 1, w: 0.016 }); K.strap('#6a4a38', { s: -1, w: 0.016 }); K.pair(1.2, 0.5, 1.25, 1.35, 0.018, { tip: 0.02, add: true });
  } };

function modelOf(p) {
  return { height: p.height, headScale: p.F.head, build: 'small', skin: p.skin, hair: { color: p.hair[0], shade: p.hair[1], style: 'short', length: 0.3 }, eyes: { color: p.eyes, style: 'round', brow: 'soft' }, mouth: 'smile',
    outfit: { style: 'tunic', top: p.top, trim: p.trim, bottom: p.low, boots: p.boots, gloves: p.skin, accent: p.accent, ...(p.scarf ? { scarf: { color: p.scarf, tail: 0.5 } } : {}) }, extras: [], weapon: null };
}
for (const p of [...SETTLERS, PEDLAR]) registerFolk(p.id, { hair: 'base', ...p.F, more: (c) => p.more(kit(c)) });
/** A new body of this person, or null while the builder is not there. player: G.sys.player */
export const bodyOf = (player, p) => player.buildVillager(p.id, modelOf(p));
