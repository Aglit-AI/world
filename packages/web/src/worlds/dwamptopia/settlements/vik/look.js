// =============================================================================
// World: vik/look.js
// How Vik looks. Works like the entries of anime/folk/looks.js, which hands him to villagers.js.
//
//   who      34, owns the place, louder than his kitchen; swears to keep a recipe secret and then whispers it
//   outline  a ladle as long as a sword across his back, its bowl above the shoulder, and a wide apron
//   head     thick dark brown hair, a knot at the back of the crown, a rolled band, a short full beard, warm amber eyes
//   colours  marigold shirt, cream apron, sea teal for band and cloth; copper only on the ladle, like his pots
//   motif    a pot whose lid will not stay shut
//   habit    stirs, tastes, laughs with his whole chest
// =============================================================================
import * as THREE from 'three';
import { V, INK, shade, light, lerp, tube, PI, TAU } from '../../../../characters/folk/parts.js';
import { pos } from '../../../../characters/folk/builds.js';

/** Broad in the chest and shoulders, but no giant. */
const HOST = { hips: [1.03, 1, 1.05], spine: [1.07, 1, 1.08], chest: [1.1, 1, 1.08], upperChest: [1.12, 1, 1.07], neck: [1.1, 0.97, 1.08], Shoulder: [1.1, 1, 1], UpperArm: [1, 1.1, 1.1], LowerArm: [1, 1.09, 1.09], Hand: [1.03, 1.03, 1.03], UpperLeg: [1.04, 1.03, 1.04], LowerLeg: [1.03, 1.03, 1.03], Foot: [1.04, 1, 1.03] };
/** The pot with the lid ajar: (canvas, radius, colour, second colour). */
export function pot(c, r, a, b) {
  c.beginPath(); c.moveTo(-r * 0.7, -r * 0.05); c.lineTo(r * 0.7, -r * 0.05); c.quadraticCurveTo(r * 0.72, r * 0.85, 0, r * 0.85); c.quadraticCurveTo(-r * 0.72, r * 0.85, -r * 0.7, -r * 0.05); c.fill();
  c.lineWidth = r * 0.16; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 0.68, r * 0.1); c.lineTo(s * r * 0.95, r * 0.1); c.stroke(); }
  c.save(); c.translate(-r * 0.05, -r * 0.42); c.rotate(-0.36); c.beginPath(); c.ellipse(0, 0, r * 0.78, r * 0.2, 0, PI, TAU); c.lineTo(r * 0.78, r * 0.08); c.lineTo(-r * 0.78, r * 0.08); c.fill(); c.beginPath(); c.arc(0, -r * 0.27, r * 0.13, 0, TAU); c.fill(); c.restore();
  c.strokeStyle = b; c.lineWidth = r * 0.12; c.beginPath(); c.moveTo(r * 0.45, -r * 0.3); c.quadraticCurveTo(r * 0.75, -r * 0.55, r * 0.5, -r * 0.8); c.stroke();
}

const TEAL = '#1f8587', GOLD = '#eda236', CREAM = '#f9edd2', COPPER = '#cf7443', WOOD = '#8a5638', HAIR = ['#1c1014', '#3d241b', '#6b4029'];
export const VIK_LOOK = {
  vik: {
    height: 1.83, skin: '#a5694a', hair: [HAIR[1], HAIR[0]], eyes: '#b8742a', top: GOLD, trim: CREAM, low: '#4b3552', boots: '#6b4030', gloves: null, accent: TEAL,
    F: { base: 'M', head: 1.04, lower: 'none', sleeve: 'rolled', front: 'plain', apron: CREAM, apronUp: 0.4, motif: pot, beard: 'full', brows: 1, cheeks: 0.35, eye: 1.02, bigArms: 1.04, shape: HOST },
    more(K) {
      const { E, k } = K;
      // the base's own hair, in a warm brown without its pale shine, and tied up in a knot at the back of the crown
      K.sk.tint(/HairBack|_HAIR_0/, HAIR); { const p = K.D(PI, 0.5, 0.02 * E); K.knot(p, 0.037 * E); K.solid(new THREE.TorusGeometry(0.026 * E, 0.007 * E, 8, 16), 'head', TEAL, { x: p.x, y: p.y - 0.02 * E, z: p.z + 0.016 * E, rx: 1.0 }); }
      K.band(TEAL, { dy: 0.03, w: 0.013, e: 0.03, tilt: 0.012 });
      { const p = K.D(-2.35, 0.84, 0.02 * E); K.solid(new THREE.SphereGeometry(0.016 * E, 10, 8), 'head', shade(TEAL, 0.08), pos(p));
        for (const [dx, dy] of [[-0.02, -0.075], [0.022, -0.06]]) { const P = [p, p.clone().add(V(dx * 0.5, dy * 0.5, -0.018)), p.clone().add(V(dx, dy, -0.012))], ch = K.tl.chain('head', P, { stiff: 0.7, stiffEnd: 0.3, gravity: 0.35, drag: 0.4, hit: 0.01 }); K.tl.sheet({ P: tube(P, (v) => [lerp(0.009, 0.015, v) * E, 0.0035], { up: V(0, 0, -1) }), nu: 6, nv: 8, closed: true, region: K.tl.swatch(TEAL), weights: (q, u, v) => K.tl.constructor.along(ch, v * 2), capEnd: true }); } }
      // the ladle, carried like a sword, pushed through the apron's ties
      const L = K.pole(WOOD, 1.02, { r: 0.0145, s: -1, tilt: 0.62, back: 0.115 }), t = L.at(1), d = L.d, b = t.clone().addScaledVector(d, 0.06 * k), R = 0.088 * k;
      const bowl = K.tl.region(120, 60, (p) => { p.grad([[0, light(COPPER, 0.5)], [0.45, COPPER], [1, shade(COPPER, 0.3)]]); p.line([[0, 0.9], [1, 0.9]], shade(COPPER, 0.5), 3, false); });
      K.solid(new THREE.SphereGeometry(R, 18, 10, 0, TAU, PI * 0.46, PI * 0.54), 'chest', bowl, { x: b.x, y: b.y + 0.02 * k, z: b.z - 0.012, rx: PI / 2 }); K.solid(new THREE.SphereGeometry(R * 0.93, 18, 6, 0, TAU, 0, PI * 0.46), 'chest', shade(COPPER, 0.32), { x: b.x, y: b.y + 0.02 * k, z: b.z - 0.012, rx: PI / 2, sy: 0.12 });
      K.solid(new THREE.TorusGeometry(R, 0.007 * k, 6, 24), 'chest', light(COPPER, 0.3), { x: b.x, y: b.y + 0.02 * k, z: b.z - 0.012 }); K.solid(new THREE.CylinderGeometry(0.019 * k, 0.019 * k, 0.05 * k, 10), 'chest', COPPER, { x: t.x - d.x * 0.03, y: t.y - d.y * 0.03, z: t.z, rz: Math.atan2(-d.x, d.y) });
      // his secret recipes, sticking out of the apron pocket for all to read; a teal cloth on the other side
      const q = K.fT.p(K.L.waist - 0.055 * k, 0.62, 0.05), card = K.tl.region(60, 80, (p) => { p.fill('#fffaf0'); for (let i = 0; i < 5; i++) p.line([[0.16, 0.2 + i * 0.14], [i === 4 ? 0.5 : 0.84, 0.2 + i * 0.14]], '#6a5a78', 4, false); });
      for (const [dx, dy, rz] of [[-0.012, 0.012, 0.16], [0.016, 0, -0.14]]) K.solid(K.block(0.052 * k, 0.082 * k, 0.004, 0.1), 'hips', card, { x: q.x + dx, y: q.y + dy + 0.02, z: q.z + 0.006 + dx * 0.2, rz, ry: 0.5 });
      const c = K.fT.p(K.L.waist - 0.004, -1.15, 0.05), P = [c, c.clone().add(V(-0.012, -0.08 * k, 0.012)), c.clone().add(V(-0.016, -0.18 * k, 0.012))], ch = K.tl.chain('hips', P, { stiff: 0.8, stiffEnd: 0.4, gravity: 0.35, drag: 0.4, hit: 0.02, cols: ['hip', 'legR'] });
      const cloth = K.tl.region(60, 120, (p) => { p.grad([[0, TEAL], [1, shade(TEAL, 0.12)]]); for (const y of [0.78, 0.86]) p.rect(0, y, 1, y + 0.035, CREAM); p.line([[0, 0.99], [1, 0.99]], INK, 2, false); });
      K.tl.sheet({ P: tube(P, (v) => [lerp(0.022, 0.042, v) * k, 0.007], { up: V(-0.5, 0, 1) }), nu: 8, nv: 9, closed: true, region: cloth, weights: (o, u, v) => K.tl.constructor.along(ch, v * 2), capEnd: true });
    },
  },
};
