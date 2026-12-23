// =============================================================================
// Aglitica: anime/folk/builds.js
// Shared by everybody in anime/folk/: other body shapes, small emblems for the cloth, and things more than one person carries.
// =============================================================================
import * as THREE from 'three';
import { V, shade, light, lerp, smooth, tube, PI, TAU } from './parts.js';

// ---- builds: other proportions on the shared bases (reshape in vrmhero.js; a bone without an entry follows its parent) ------------------
export const ONE = [1, 1, 1];
/** Slender, with a flat front: for the young and wiry. */
export const SLIGHT = { spine: [0.98, 1, 0.98], chest: [0.98, 1, 0.9], upperChest: [0.97, 1, 0.86], neck: ONE, Shoulder: ONE };
export const STOUT = { hips: [1.14, 1, 1.18], spine: [1.18, 1, 1.26], chest: [1.14, 1, 1.18], upperChest: [1.1, 1, 1.1], neck: [1.1, 0.94, 1.1], Shoulder: [1.06, 1, 1], UpperArm: [1, 1.12, 1.12], LowerArm: [1, 1.08, 1.08], Hand: ONE, UpperLeg: [1.1, 0.94, 1.1], LowerLeg: [1.08, 0.94, 1.08], Foot: [1.08, 1, 1.04] };
export const LANKY = { hips: [0.96, 1.02, 0.96], spine: [0.95, 1.04, 0.95], chest: [0.96, 1.04, 0.96], upperChest: [0.98, 1.02, 0.96], neck: [0.96, 1.12, 0.96], Shoulder: [1.02, 1, 1], UpperArm: [1.05, 0.95, 0.95], LowerArm: [1.05, 0.95, 0.95], Hand: ONE, UpperLeg: [0.96, 1.09, 0.96], LowerLeg: [0.96, 1.1, 0.96], Foot: ONE };
export const BROAD = { hips: [1.06, 1, 1.06], spine: [1.1, 1, 1.08], chest: [1.14, 1, 1.1], upperChest: [1.16, 1, 1.1], neck: [1.14, 0.95, 1.12], Shoulder: [1.14, 1, 1], UpperArm: [1, 1.14, 1.14], LowerArm: [1, 1.12, 1.12], Hand: [1.05, 1.05, 1.05], UpperLeg: [1.08, 1.02, 1.08], LowerLeg: [1.06, 1.02, 1.06], Foot: [1.06, 1, 1.04] };
export const SMALL_OLD = { hips: [1.04, 0.94, 1.08], spine: [1.06, 0.92, 1.12], chest: [1.02, 0.94, 1.08], upperChest: [0.98, 0.96, 1.04], neck: [0.98, 0.84, 1], Shoulder: [0.94, 1, 1], UpperArm: [0.95, 1, 1], LowerArm: [0.95, 1, 1], Hand: ONE, UpperLeg: [1.02, 0.88, 1.02], LowerLeg: [1.02, 0.88, 1.02], Foot: ONE };
/** A child's face from a grown one: shorter, rounder jaw, a smaller nose, larger eyes set a little lower. */
export function childFace(p, eye) {
  const sx = Math.sign(p.x) || 1, x0 = Math.abs(p.x), front = smooth(eye.z - 0.035, eye.z - 0.005, p.z);
  const jaw = smooth(eye.y - 0.015, eye.y - 0.08, p.y); p.y += jaw * 0.012 * smooth(eye.y - 0.15, eye.y - 0.085, p.y);
  if (p.z > eye.z - 0.05) p.x *= 1 + 0.15 * smooth(eye.y - 0.045, eye.y - 0.07, p.y) * smooth(eye.y - 0.12, eye.y - 0.08, p.y);
  if (front > 0) {
    p.z -= 0.003 * front * Math.exp(-(p.x * p.x) / 0.00012) * smooth(eye.y - 0.055, eye.y - 0.035, p.y) * (1 - smooth(eye.y - 0.01, eye.y + 0.01, p.y));
    const dx = x0 - eye.x, dy = p.y - eye.y + 0.002, g = front * (1 - smooth(0.62, 1.55, Math.hypot(dx / 0.03, dy / 0.03))); p.x += sx * dx * 0.13 * g; p.y += dy * 0.28 * g - 0.0022 * g;
  }
}
export const CHILD = { face: childFace, hips: [0.94, 0.84, 0.98], spine: [0.9, 0.84, 0.96], chest: [0.88, 0.87, 0.95], upperChest: [0.86, 0.88, 0.95], neck: [0.84, 0.76, 0.84], Shoulder: [0.82, 0.95, 0.95], UpperArm: [0.8, 1, 1], LowerArm: [0.76, 1, 1], Hand: [0.98, 1.04, 1.04], UpperLeg: [0.98, 0.66, 0.98], LowerLeg: [1, 0.65, 1], Foot: [1.3, 1.2, 1.2], Toes: [1.3, 1.2, 1.2] };
export const TWEEN = { face: childFace, hips: [0.95, 0.9, 0.98], spine: [0.92, 0.9, 0.97], chest: [0.9, 0.92, 0.96], upperChest: [0.89, 0.93, 0.96], neck: [0.88, 0.84, 0.88], Shoulder: [0.87, 0.97, 0.97], UpperArm: [0.88, 1, 1], LowerArm: [0.86, 1, 1], Hand: ONE, UpperLeg: [0.98, 0.79, 0.98], LowerLeg: [1, 0.78, 1], Foot: [1.16, 1.1, 1.1], Toes: [1.16, 1.1, 1.1] };

// ---- small emblems: (canvas, radius, colour, second colour) round 0,0 --------------------------------------------------------------------
export const M = {
  letter: (c, r, a, b) => { c.fillRect(-r * 0.8, -r * 0.55, r * 1.6, r * 1.1); c.strokeStyle = b; c.lineWidth = r * 0.16; c.beginPath(); c.moveTo(-r * 0.75, -r * 0.48); c.lineTo(0, r * 0.12); c.lineTo(r * 0.75, -r * 0.48); c.stroke(); },
  wheat: (c, r, a) => { for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * 0.24, -r * 0.7 + i * r * 0.36, r * 0.14, r * 0.28, s * 0.5, 0, TAU); c.fill(); } c.beginPath(); c.moveTo(0, -r * 0.7); c.lineTo(0, r); c.stroke(); },
  flame: (c, r, a, b) => { for (const [k, f] of [[1, a], [0.5, b]]) { c.fillStyle = f; c.beginPath(); c.moveTo(0, -r * k); c.quadraticCurveTo(r * 0.8 * k, r * 0.1, 0, r * 0.8); c.quadraticCurveTo(-r * 0.8 * k, r * 0.1, 0, -r * k); c.fill(); } },
  kite: (c, r, a, b) => { c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.62, -r * 0.15); c.lineTo(0, r * 0.8); c.lineTo(-r * 0.62, -r * 0.15); c.fill(); c.strokeStyle = b; c.beginPath(); c.moveTo(0, -r); c.lineTo(0, r * 0.8); c.moveTo(-r * 0.62, -r * 0.15); c.lineTo(r * 0.62, -r * 0.15); c.stroke(); },
  lotus: (c, r, a, b) => { for (const t of [-0.9, -0.45, 0.45, 0.9, 0]) { c.save(); c.rotate(t); c.beginPath(); c.moveTo(0, r * 0.6); c.quadraticCurveTo(r * 0.42, -r * 0.1, 0, -r * 0.85); c.quadraticCurveTo(-r * 0.42, -r * 0.1, 0, r * 0.6); c.fill(); c.strokeStyle = b; c.lineWidth = r * 0.08; c.stroke(); c.restore(); } },
  ram: (c, r) => { c.lineWidth = r * 0.26; for (const s of [-1, 1]) { c.beginPath(); for (let i = 0; i <= 16; i++) { const t = i / 16 * 4.6, q = r * 0.52 * (1 - i / 22); c.lineTo(s * (r * 0.46 + Math.cos(t + 3.6) * q), -r * 0.1 + Math.sin(t + 3.6) * q); } c.stroke(); } },
  frog: (c, r, a, b) => { c.beginPath(); c.ellipse(0, r * 0.15, r * 0.8, r * 0.55, 0, 0, TAU); c.fill(); for (const s of [-1, 1]) { c.fillStyle = a; c.beginPath(); c.arc(s * r * 0.45, -r * 0.4, r * 0.3, 0, TAU); c.fill(); c.fillStyle = b; c.beginPath(); c.arc(s * r * 0.45, -r * 0.42, r * 0.13, 0, TAU); c.fill(); } c.strokeStyle = b; c.lineWidth = r * 0.1; c.beginPath(); c.arc(0, r * 0.02, r * 0.42, 0.5, Math.PI - 0.5); c.stroke(); },
  comb: (c, r) => { c.lineWidth = r * 0.15; for (const [x, y] of [[0, -0.5], [-0.45, 0.28], [0.45, 0.28]]) { c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(x * r + Math.sin(i / 6 * TAU) * r * 0.48, y * r + Math.cos(i / 6 * TAU) * r * 0.48); c.stroke(); } },
  bulb: (c, r, a, b) => { c.beginPath(); c.ellipse(0, r * 0.25, r * 0.55, r * 0.6, 0, 0, TAU); c.fill(); c.fillRect(-r * 0.12, -r, r * 0.24, r * 0.75); c.fillStyle = b; c.beginPath(); c.ellipse(-r * 0.2, r * 0.1, r * 0.12, r * 0.24, 0.3, 0, TAU); c.fill(); },
  pick: (c, r) => { c.lineWidth = r * 0.24; c.beginPath(); c.moveTo(0, -r * 0.5); c.lineTo(0, r); c.stroke(); c.beginPath(); c.moveTo(-r * 0.85, -r * 0.2); c.quadraticCurveTo(0, -r * 1.1, r * 0.85, -r * 0.2); c.stroke(); },
  poppy: (c, r, a, b) => { for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * PI / 2); c.beginPath(); c.ellipse(0, -r * 0.42, r * 0.5, r * 0.45, 0, 0, TAU); c.fill(); c.restore(); } c.fillStyle = b; c.beginPath(); c.arc(0, 0, r * 0.24, 0, TAU); c.fill(); },
  peak: (c, r, a, b) => { c.beginPath(); c.moveTo(-r, r * 0.6); c.lineTo(-r * 0.15, -r * 0.8); c.lineTo(r * 0.25, -r * 0.1); c.lineTo(r * 0.5, -r * 0.4); c.lineTo(r, r * 0.6); c.fill(); c.fillStyle = b; c.beginPath(); c.moveTo(-r * 0.4, -r * 0.35); c.lineTo(-r * 0.15, -r * 0.8); c.lineTo(r * 0.08, -r * 0.4); c.lineTo(-r * 0.12, -r * 0.22); c.fill(); },
  bell: (c, r, a, b) => { c.beginPath(); c.moveTo(-r * 0.75, r * 0.5); c.quadraticCurveTo(-r * 0.45, r * 0.2, -r * 0.42, -r * 0.3); c.quadraticCurveTo(0, -r * 1.15, r * 0.42, -r * 0.3); c.quadraticCurveTo(r * 0.45, r * 0.2, r * 0.75, r * 0.5); c.fill(); c.beginPath(); c.arc(0, r * 0.68, r * 0.18, 0, TAU); c.fill(); c.fillStyle = b; c.fillRect(-r * 0.55, r * 0.18, r * 1.1, r * 0.1); },
  arch: (c, r) => { c.lineWidth = r * 0.3; c.beginPath(); c.moveTo(-r * 0.6, r * 0.8); c.lineTo(-r * 0.6, 0); c.arc(0, 0, r * 0.6, PI, 0); c.lineTo(r * 0.6, r * 0.8); c.stroke(); },
  bird: (c, r) => { c.beginPath(); c.moveTo(-r, -r * 0.5); c.quadraticCurveTo(-r * 0.4, -r * 0.7, 0, 0); c.quadraticCurveTo(r * 0.4, -r * 0.7, r, -r * 0.5); c.quadraticCurveTo(r * 0.4, -r * 0.2, r * 0.12, r * 0.4); c.lineTo(0, r * 0.75); c.lineTo(-r * 0.12, r * 0.4); c.quadraticCurveTo(-r * 0.4, -r * 0.2, -r, -r * 0.5); c.fill(); },
  beam: (c, r, a, b) => { c.beginPath(); c.moveTo(-r * 0.28, r); c.lineTo(-r * 0.18, -r * 0.3); c.lineTo(r * 0.18, -r * 0.3); c.lineTo(r * 0.28, r); c.fill(); c.fillStyle = b; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 0.15, -r * 0.6); c.lineTo(s * r, -r * 0.95); c.lineTo(s * r, -r * 0.3); c.fill(); } c.beginPath(); c.arc(0, -r * 0.6, r * 0.2, 0, TAU); c.fill(); },
  cup: (c, r, a, b) => { c.beginPath(); c.moveTo(-r * 0.7, -r * 0.1); c.lineTo(r * 0.5, -r * 0.1); c.quadraticCurveTo(r * 0.45, r * 0.8, -r * 0.1, r * 0.8); c.quadraticCurveTo(-r * 0.65, r * 0.8, -r * 0.7, -r * 0.1); c.fill(); c.lineWidth = r * 0.16; c.beginPath(); c.arc(r * 0.55, r * 0.2, r * 0.24, -1.4, 1.5); c.stroke(); c.strokeStyle = b; for (const x of [-0.35, 0.1]) { c.beginPath(); c.moveTo(x * r, -r * 0.3); c.quadraticCurveTo((x + 0.25) * r, -r * 0.6, x * r, -r * 0.95); c.stroke(); } },
  wave: (c, r) => { c.lineWidth = r * 0.24; for (const y of [-0.35, 0.35]) { c.beginPath(); c.moveTo(-r, y * r); c.bezierCurveTo(-r * 0.5, (y - 0.6) * r, -r * 0.1, (y + 0.6) * r, r * 0.2, y * r); c.bezierCurveTo(r * 0.5, (y - 0.5) * r, r * 0.7, (y - 0.2) * r, r, y * r); c.stroke(); } },
};

// ---- shared small things ------------------------------------------------------------------------------------------------------------------------
export const pos = (p) => ({ x: p.x, y: p.y, z: p.z });
/** A little hanging lamp below a point. */
export function lampOn(K, p, r, bone = 'chest') {
  K.solid(new THREE.TorusGeometry(r * 0.3, r * 0.07, 6, 12), bone, '#d88a4a', { x: p.x, y: p.y - r * 0.2, z: p.z }); K.solid(new THREE.ConeGeometry(r * 0.75, r * 0.55, 8), bone, '#b8683a', { x: p.x, y: p.y - r * 0.75, z: p.z });
  K.solid(new THREE.CylinderGeometry(r * 0.52, r * 0.44, r * 1.1, 8), bone, K.tl.regions.get('lamp') || K.tl.regions.set('lamp', K.tl.region(60, 60, (q) => { q.grad([[0, '#ffe9a0'], [0.5, '#fff6cc'], [1, '#ffc050']]); for (let i = 0; i < 8; i++) q.line([[i / 8, 0], [i / 8, 1]], '#b8683a', 5, false); })).get('lamp'), { x: p.x, y: p.y - r * 1.55, z: p.z }); K.solid(new THREE.CylinderGeometry(r * 0.62, r * 0.55, r * 0.22, 8), bone, '#b8683a', { x: p.x, y: p.y - r * 2.15, z: p.z });
}
/** A cloth sash with two ends hanging at the side s. */
export function sash(K, col, s) {
  const { fT, L, k, tl } = K, r = tl.region(160, 60, (p) => { p.grad([[0, light(col, 0.15)], [1, shade(col, 0.15)]]); for (const y of [0.25, 0.5, 0.72]) p.line([[0, y], [1, y + 0.05]], shade(col, 0.4), 3); });
  tl.sheet({ P: (u, v) => fT.p(lerp(L.waist + 0.03 * k, L.waist - 0.035 * k, v), u * TAU, 0.03 + 0.008 * Math.sin(v * PI)), nu: 32, nv: 4, closed: true, region: r, parts: 1, lining: shade(col, 0.4), thick: 0.008 });
  const p = fT.p(L.waist, s * 0.8, 0.045); K.solid(new THREE.SphereGeometry(0.024 * k, 10, 8), 'hips', col, { ...pos(p), sy: 0.8 });
  for (const q of [0, 1]) { const pts = [p, p.clone().add(V(s * (0.012 + q * 0.02), -0.08, 0.012)), p.clone().add(V(s * (0.016 + q * 0.03), -0.2 - q * 0.05, 0.02))], ch = tl.chain('hips', pts, { stiff: 0.7, stiffEnd: 0.3, gravity: 0.35, drag: 0.4, hit: 0.02, cols: ['hip', 'legL', 'legR'] }); tl.sheet({ P: tube(pts, (v) => [lerp(0.014, 0.026, v) * k, 0.005], { up: V(0, 0, 1) }), nu: 6, nv: 8, closed: true, region: r, weights: (a, u, v) => tl.constructor.along(ch, v * 2), capEnd: true }); }
}
