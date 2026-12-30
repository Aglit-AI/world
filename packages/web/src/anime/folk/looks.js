// =============================================================================
// World: anime/folk/looks.js
// How the folk of folk/cast.js look: one entry per person. villagers.js cuts and paints the clothes from `F` (its FOLK entry), and
// more(K) adds this person's own hair, hat and tools (folk/parts.js). Every design is our own; start a new one from the person's job
// and place (skills/character-design). No two people of one region share an outline.
// =============================================================================
import * as THREE from 'three';
import { registerFolk } from '../../worlds/dwamptopia/settlements/villagers.js';
import { kit, V, INK, shade, light, lerp, smooth, tube, PI, TAU } from './parts.js';
import { SLIGHT, STOUT, BROAD, SMALL_OLD, CHILD, M, pos, lampOn, sash } from './builds.js';
import { WATER } from './looks-water.js';
import { HIGH } from './looks-high.js';
import { ROAD } from './looks-road.js';
import { CHAPEL_LOOK } from './looks-chapel.js';
import { VIK_LOOK } from '../../worlds/dwamptopia/settlements/vik/look.js';
import { RIDERS_LOOK } from './looks-riders.js';

// ---- the wardrobe ---------------------------------------------------------------------------------------------------------------------------
/** id -> { height, skin, hair [colour, shade], eyes, top, trim, low, boots, gloves?, accent, cape? [colour, inner], scarf?, F, more } */
export const LOOKS = {
  // ================= the village and the meadow =====================================================================================
  // Wren Oddy, post runner. Outline: a cap with a long feather and a letter bag as wide as she is. Marigold, plum, white.
  wren_oddy: {
    height: 1.58, skin: '#f0c8a4', hair: ['#7a3f2a', '#4c2420'], eyes: '#4f9a5c', top: '#e8a530', trim: '#fff3dc', low: '#5c3a68', boots: '#6a4030', gloves: '#5c3a68', accent: '#5c3a68',
    F: { base: 'G', head: 1.14, lower: 'skirt', len: 0.46, sleeve: 'cuffed', front: 'buttons', motif: M.letter, legs: '#4a3458', cheeks: 0.7, shape: SLIGHT },
    more(K) {
      K.under(0.016); K.cap({ front: 0.6 }); K.fringe('sweep', -1); K.back(1.25, { rows: 1, flick: 0.02 });
      for (const s of [1, -1]) { K.strand(s * 1.15, 0.4, s * 1.1, 1.3, 0.02, { tip: 0.018 }); const p = K.D(s * 1.75, 1.35, 0.016); K.braid([p, p.clone().add(V(s * 0.012, -0.07, 0.03)), p.clone().add(V(s * 0.004, -0.15, 0.052)), p.clone().add(V(-s * 0.004, -0.22, 0.056))], 0.021, { tie: '#fff3dc', n: 8 }); }
      const h = K.hat([[0.001, 1.06], [0.55, 1.08], [1.03, 0.86], [1.1, 0.5], [1.02, 0.06], [1.0, -0.12]], { col: '#5c3a68', y0: 0.016, lean: -0.012, paint: (p) => { p.grad([[0, light('#5c3a68', 0.2)], [0.7, '#5c3a68'], [1, shade('#5c3a68', 0.2)]]); p.folds(12, shade('#5c3a68', 0.4), { seed: 3, len: 0.5, wid: 0.02 }); p.band(0.84, 0.99, '#e8a530', INK, 3); } });
      K.tl.sheet({ P: (u, v) => { const a = lerp(-0.85, 0.85, u), r = h.rc * (1 + 0.3 * v * Math.cos(a * 1.2)); return V(h.c[0] + Math.sin(a) * h.rc * (1 + 0.1 * v), h.y - 0.008 - 0.024 * v * v, h.c[1] + Math.cos(a) * r * 1.02 + 0.012 * v); }, nu: 14, nv: 4, region: K.tl.swatch('#4a2c56'), lining: '#3a2244', thick: 0.006, weights: 'head' });
      const f = h.P(0.18, 0.86); K.solid(new THREE.SphereGeometry(0.014 * K.E, 8, 6), 'head', '#e8a530', { x: f.x, y: f.y, z: f.z }); K.feather(f, 0.21 * K.E, '#fff3dc', { tip: '#e8a530' });
      K.strap('#8a5a3c', { s: 1, e: 0.024, w: 0.016 }); const b = K.satchel('#a9774e', '#e0ad48', { s: -1, size: 1.5, y: K.L.hip - 0.02, flap: '#c08a5a' });
      for (let i = 0; i < 3; i++) K.solid(K.block(0.012, 0.075, 0.1, 0.1), 'hips', i % 2 ? '#f6dcc0' : '#fff6e6', { x: b.x - 0.016 + i * 0.016, y: b.y + b.h * 0.58, z: b.z + (i - 1) * 0.02, rx: (i - 1) * 0.12 });
    },
  },
  // Bartle Munn, miller. Outline: a ball with a flat, floppy cap. Flour white, sky blue, straw.
  bartle_munn: {
    height: 1.68, skin: '#eec2a0', hair: ['#a87848', '#6e4a30'], eyes: '#5a7ab8', top: '#f0e8d6', trim: '#6fa0cc', low: '#5f80a4', boots: '#7a5a44', gloves: null, accent: '#e8c060',
    F: { base: 'M', head: 1.08, lower: 'none', sleeve: 'rolled', shirt: '#fbf5e8', front: 'open', round: 0.034, beard: 'moustache', apron: '#e9dfc8', cheeks: 0.9, shape: STOUT },
    more(K) {
      K.under(0.014); K.cap({ front: 0.52, back: 1.35 }); K.fringe('sweep'); for (const [a, t] of [[1.2, 1.0], [1.55, 1.12], [2.0, 1.25], [2.5, 1.35], [3.0, 1.35]]) K.pair(a, 0.5, a - 0.05, t, 0.034, { tip: 0.03, lift: 0.024 });
      K.pair(1.28, 0.8, 1.2, 1.45, 0.018, { lift: 0.014, tip: 0.012 });
      K.hat([[0.001, 1.08], [0.65, 0.92], [1.04, 0.72], [1.13, 0.42], [1.05, 0.1], [1.0, -0.04]], { y0: 0.014, lean: 0.03, dip: (a, v) => 0.035 * Math.max(0, Math.sin(a - 0.5)) * -smooth(0, 0.6, v) * (1 - smooth(0.7, 1, v)), col: '#fbf5e8', paint: (p) => { p.grad([[0, '#ffffff'], [0.7, '#fbf5e8'], [1, '#e6dcc8']]); p.folds(16, '#b8b4c8', { seed: 9, top: 0.2, len: 0.6, wid: 0.018 }); p.band(0.86, 1.01, '#6fa0cc', INK, 3); } });
      const p = K.hf.p(K.hm.eye.y + 0.07 * K.E, 0.95, 0.024 * K.E); for (const q of [-0.75, -0.35, 0.05]) K.leaf(V(p.x - Math.sin(q) * 0.03 * K.E, p.y + Math.cos(q) * 0.03 * K.E, p.z), 0.036 * K.E, '#e8c060', q);
      K.hangers(2, 1.35, 1.75, (q, i) => K.solid(K.block(0.05, 0.07, 0.035, 0.7), 'hips', i ? '#d8c8a0' : '#e6d8b4', { x: q.x, y: q.y - 0.03, z: q.z }), { e: 0.045 });
    },
  },
  // Yi, lamplighter. Outline: a small bent figure under a long pole with a lamp. Night blue, copper, silver plaits.
  sabina_crook: {
    height: 1.46, skin: '#8a5a40', hair: ['#e6e2ea', '#a8a2bc'], eyes: '#c88a30', top: '#34466e', trim: '#d88a4a', low: '#27325a', boots: '#3a2c34', gloves: '#d88a4a', accent: '#ffd27a', cape: ['#4a5e94', '#d88a4a'],
    F: { base: 'F', head: 1.18, lower: 'skirt', len: 0.13, sleeve: 'cuffed', front: 'sash', motif: M.flame, cape: 0.36, old: 1, eye: 0.88, shape: SMALL_OLD },
    more(K) {
      K.cap({ front: 0.5 }); K.fringe('back'); K.comb(PI, 0.95, { from: [0.9, 1.3, 1.8, 2.3, 2.8] });
      const ring = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; ring.push([a, K.D(a, 0.52 + 0.14 * Math.max(0, -Math.cos(a)), 0.026)]); } const g = new THREE.SphereGeometry(1, 8, 6);
      ring.forEach(([a, p], i) => { const q = 0.021 * K.E; K.solid(g, 'head', K.rL, { x: p.x, y: p.y + (i % 2 ? 0.007 : -0.007) * K.E, z: p.z, ry: a, sx: q * 1.25, sy: q * 0.82, sz: q * 0.9 }); });
      K.knot(K.D(PI, 1.05, 0.03), 0.036 * K.E); for (const s of [1, -1]) K.bell(K.D(s * 1.55, 1.42, 0.008), 0.0085 * K.E, '#d88a4a', 'head');
      const P = K.pole('#6b4a3a', 1.5, { s: 1, tilt: 0.34, back: 0.11 }), t = P.at(1); lampOn(K, t, 0.05);
      K.strap('#6b4a3a', { s: -1, e: 0.02 });
    },
  },
  // Pip Tansy, nine, kite in his belt. Outline: a mop like a dandelion and a kite on his back. Leaf green, cream, tomato.
  pip_tansy: {
    height: 1.18, skin: '#c98d62', hair: ['#6e3d24', '#54301f'], eyes: '#8a5a24', top: '#7cb45a', trim: '#fff3dc', low: '#4e5a86', boots: '#d8604a', gloves: null, accent: '#d8604a',
    F: { base: 'M', head: 1.42, lower: 'none', sleeve: 'cuffed', front: 'buttons', motif: M.kite, cheeks: 0.9, eye: 1.08, shape: CHILD, child: 1 },
    more(K) {
      K.cap({ front: 0.5, e: 0.012 }); if (K.own) K.cloud({ off: 0.034, bump: 0.02 });
      calmHair(K);
      K.solid(K.block(0.09, 0.05, 0.03, 0.6), 'hips', '#8a5a3c', { ...pos(K.fT.p(K.L.waist - 0.05, 1.5, 0.045)) });
      const c = K.fT.p(K.L.chest, PI, 0.055), s = 0.19 * K.k, r = K.tl.region(170, 200, (p) => { p.poly([[0.5, 0], [1, 0.4], [0.5, 0.4]], '#fff3dc'); p.poly([[0.5, 0], [0, 0.4], [0.5, 0.4]], '#d8604a'); p.poly([[0, 0.4], [0.5, 1], [0.5, 0.4]], '#ffd84a'); p.poly([[1, 0.4], [0.5, 1], [0.5, 0.4]], '#4e9ac0'); p.line([[0.5, 0], [0.5, 1]], '#5a3a2a', 5, false); p.line([[0, 0.4], [1, 0.4]], '#5a3a2a', 5, false); });
      K.tl.sheet({ P: (u, v) => { const w = v < 0.4 ? v / 0.4 : (1 - v) / 0.6; return V(c.x + (u - 0.5) * 2 * s * 0.8 * Math.max(0.02, w), c.y + (0.42 - v) * s * 2.4, c.z - 0.012 - 0.03 * Math.pow(Math.abs(u - 0.5) * 2 * w, 2)); }, nu: 6, nv: 10, region: r, map: (u, v) => { const w = Math.max(0.02, v < 0.4 ? v / 0.4 : (1 - v) / 0.6); return [0.5 + (u - 0.5) * w, v]; }, lining: '#fff3dc', thick: 0.006, weights: 'chest', flip: true });
      const b = V(c.x, c.y - 0.58 * s * 2.4, c.z - 0.01), pts = [b, b.clone().add(V(0.02, -0.08, -0.02)), b.clone().add(V(-0.01, -0.16, -0.03)), b.clone().add(V(0.02, -0.24, -0.04))], ch = K.tl.chain('chest', pts, { stiff: 0.4, stiffEnd: 0.15, gravity: 0.3, drag: 0.3, hit: 0.02, cols: ['hip'] });
      K.tl.sheet({ P: tube(pts, () => [0.004, 0.004]), nu: 5, nv: 9, closed: true, region: K.tl.swatch('#fff3dc'), weights: (q, u, v) => K.tl.constructor.along(ch, v * 3) });
      for (let i = 1; i < 4; i++) for (const q of [1, -1]) K.solid(new THREE.SphereGeometry(1, 7, 5), () => [[ch[Math.min(2, i - 1)], 1]], i % 2 ? '#ffd84a' : '#d8604a', { x: pts[i].x + q * 0.016, y: pts[i].y, z: pts[i].z, rz: q * 0.5, sx: 0.017, sy: 0.009, sz: 0.004 });
    },
  },
  // Ferrin Vale, ferryman of Mirror Lake. Outline: a wide pointed reed hat and an oar over the shoulder. Teal, reed, dark red.
  ferrin_vale: {
    height: 1.82, skin: '#7a4c34', hair: ['#2c2430', '#191420'], eyes: '#3fa0a0', top: '#2f8488', trim: '#ecd9a4', low: '#d9c796', boots: '#5a4034', gloves: null, accent: '#b8443e',
    F: { base: 'M', head: 1.02, lower: 'none', sleeve: 'rolled', shirt: '#ecdfc0', front: 'open', motif: M.wave, beard: 'full', bigArms: 1.08, brows: 1, shape: BROAD },
    more(K) {
      K.cap({ front: 0.55, back: 1.5 }); K.fringe('part'); K.back(1.15, { rows: 1, flick: 0.016 });
      const c = K.D(PI, 1.25, 0.02), pts = [c, c.clone().add(V(0.004, -0.07, -0.03)), c.clone().add(V(0, -0.17, -0.03)), c.clone().add(V(0.004, -0.27, -0.02))]; K.braid(pts, 0.022, { tie: '#b8443e', n: 9 });
      K.hat([[0.001, 1.42], [0.5, 1.06], [1.05, 0.62], [1.65, 0.2], [2.1, -0.08], [2.16, -0.13]], { col: '#dcc080', y0: 0.03, nv: 16, lining: '#a88a54', paint: (p) => { p.grad([[0, '#c89a58'], [0.4, '#e6cc8c'], [1, '#d2b06c']]); for (let i = 0; i < 44; i++) p.line([[i / 44, 0], [i / 44, 1]], i % 2 ? '#b8935a' : '#f2dfa8', 2, false); for (const y of [0.3, 0.55, 0.78]) p.line([[0, y], [1, y]], '#a07c48', 3, false); p.band(0.93, 1.02, '#b8443e', INK, 2); } });
      const P = K.pole('#a9774e', 1.72, { r: 0.014, s: -1, tilt: 0.42, back: 0.09 }), t = P.at(-1), d = P.d;
      K.solid(K.block(0.105 * K.k, 0.34 * K.k, 0.02, 0.9), 'chest', '#c8925c', { x: t.x - d.x * 0.12, y: t.y - d.y * 0.12, z: t.z, rz: Math.atan2(-d.x, d.y) }); K.solid(K.block(0.107 * K.k, 0.05, 0.024, 0.5), 'chest', '#b8443e', { x: t.x - d.x * 0.19, y: t.y - d.y * 0.19, z: t.z, rz: Math.atan2(-d.x, d.y) });
      sash(K, '#b8443e', 1);
    },
  },
  ...WATER,
  ...HIGH,
  ...ROAD,
  ...CHAPEL_LOOK,
  ...VIK_LOOK,
  ...RIDERS_LOOK,
};

// ---- hand them to villagers.js ----------------------------------------------------------------------------------------------------------------------
/** The model colours folk/cast.js puts into the NPC entry. */
export function modelOf(id) {
  const o = LOOKS[id], f = o.F;
  return { height: o.height, headScale: f.head, build: 'small', skin: o.skin, hair: { color: o.hair[0], shade: o.hair[1], style: 'short', length: 0.3 }, eyes: { color: o.eyes, style: 'round', brow: 'soft' }, mouth: 'smile',
    outfit: { style: 'tunic', top: o.top, trim: o.trim, bottom: o.low, boots: o.boots, gloves: o.gloves || o.skin, accent: o.accent, ...(o.cape ? { cape: { color: o.cape[0], inner: o.cape[1], length: 0.8 } } : {}), ...(o.scarf ? { scarf: { color: o.scarf, tail: 0.5 } } : {}) }, extras: [], weapon: null };
}
/** On a child's large head the hair springs of a grown base throw single locks up like horns: hold them near their shape. Call it before adding chains. */
function calmHair(K) { const m = K.sk.vrm.springBoneManager; if (m) for (const j of m.joints) { j.settings.hitRadius = 0; j.settings.stiffness = Math.max(3, j.settings.stiffness * 3); j.settings.dragForce = Math.max(0.6, j.settings.dragForce); } }
/** Everybody keeps the hair of their base, coloured and added to: it looks better than hair made only of locks. For trying: folk-stage.html?own=1. */
const OWN = typeof location !== 'undefined' && /folk-stage/.test(location.pathname) && /[?&]own=1/.test(location.search);
for (const id in LOOKS) registerFolk(id, { hair: 'base', ...LOOKS[id].F, ...(OWN ? { hair: 'own' } : {}), more: (c) => LOOKS[id].more(kit(c)) });
