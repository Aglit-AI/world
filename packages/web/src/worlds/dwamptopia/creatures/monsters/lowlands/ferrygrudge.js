// monsters/lowlands/ferrygrudge.js — the marsh's great foe: something with claws that has moved into an upturned ferry boat.
import * as THREE from 'three';
import { sin, cos, abs, max, PI, TAU, clamp01, ease, ball, bead, rod, ring, turned, tube, part, fade, tools, look, squash, feel, vanish } from './kit.js';
import { bakeColor } from '../../../../../rendering/toon.js';

export const BUILD = {}, ANIM = {};
const LONG = 2.55, WIDE = 1.5, TALL = 1.55;
const beam = (u) => Math.pow(max(0, 1 - Math.pow(abs(u), 2.6)), 0.62);
/** The hull, keel up: rounded planks from end to end, one colour a plank. */
function hull() {
  const N = 34, M = 28, p = [], idx = [], out = [], top = (u) => 0.72 + 0.28 * beam(u) + 0.16 * Math.pow(abs(u), 3);
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const u = -1 + 2 * i / N, a = PI * j / M, w = beam(u), lap = 1 + 0.03 * (1 - ((j * 8 / M) % 1)); p.push(-cos(a) * WIDE * w * lap, Math.pow(sin(a), 0.86) * TALL * top(u) * (0.25 + 0.75 * w) * lap, u * LONG); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push([a, b, a + 1, a + 1, b, b + 1, Math.floor(j * 8 / M + 0.02)]); }
  const all = new THREE.BufferGeometry(); all.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); all.setIndex(idx.flatMap((q) => q.slice(0, 6))); all.computeVertexNormals();
  const tone = ['#c4573f', '#3f8f94', '#4ea3a4', '#3f8f94', '#3f8f94', '#4ea3a4', '#3f8f94', '#c4573f'];
  for (let s = 0; s < 8; s++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', all.attributes.position); g.setAttribute('normal', all.attributes.normal); g.setIndex(idx.filter((q) => q[6] === s).flatMap((q) => q.slice(0, 6))); out.push(bakeColor(g.toNonIndexed(), tone[s])); }
  return out;
}
const claw = (big) => {                                             // a rounded pincer pointing along +z, its thumb below
  const s = big ? 1 : 0.55;
  return { palm: [part(ball, '#ff8a68', { z: 0.36 * s, sx: 0.5 * s, sy: 0.56 * s, sz: 0.6 * s }), part(ball, '#ffc9a0', { z: 0.4 * s, y: -0.16 * s, sx: 0.4 * s, sy: 0.4 * s, sz: 0.5 * s }), part(tube([[0, 0.2 * s, 0.7 * s], [0, 0.44 * s, 1.16 * s], [0, 0.2 * s, 1.68 * s]], (q) => (0.3 * (1 - q) + 0.05) * s, 18, 12), '#ff8a68'), part(ball, '#fff0d8', { y: 0.2 * s, z: 1.66 * s, s: 0.085 * s })],
    thumb: [part(tube([[0, 0, 0], [0, -0.16 * s, 0.42 * s], [0, 0.04 * s, 0.86 * s]], (q) => (0.21 * (1 - q) + 0.045) * s, 16, 12), '#f0714f'), part(ball, '#fff0d8', { y: 0.04 * s, z: 0.86 * s, s: 0.07 * s })] };
};
BUILD.ferrygrudge = (rig, def) => {
  const k = tools(rig, def), p = rig.p;
  p.crab = k.group(rig.root, 0, 0.95, 0);
  k.mesh(p.crab, 'crab', () => [
    fade(part(ball, null, { z: 1.25, y: 0.0, sx: 1.02, sy: 0.66, sz: 0.95 }), '#dd5a42', '#ffa583', -0.5, 0.5), part(ball, '#ffc9a0', { z: 1.5, y: -0.2, sx: 0.8, sy: 0.45, sz: 0.76 }), part(ball, '#e8694c', { z: -0.2, sx: 0.85, sy: 0.5, sz: 1.4 }),
    ...[-1, 1].map((s) => part(tube([[s * 0.1, -0.12, 2.13], [s * 0.34, -0.2, 2.16], [s * 0.56, -0.44, 2.0]], (q) => 0.105 * (1 - q * 0.75), 14, 10), '#fff0d8')),          // a drooping white moustache
  ]);
  p.stalks = k.group(p.crab, 0, 0.36, 1.86);
  k.mesh(p.stalks, 'stalks', () => [-1, 1].flatMap((s) => [part(tube([[s * 0.28, -0.1, 0], [s * 0.36, 0.14, 0.1], [s * 0.4, 0.3, 0.2]], 0.085, 12, 10), '#ff8a68'), part(ball, '#fff6e6', { x: s * 0.42, y: 0.38, z: 0.25, s: 0.235 })]));
  k.eyes(p.stalks, { x: 0.42, y: 0.38, z: 0.455, r: 0.15, brow: '#a13c2a', turn: 0.12, iris: '#2f9fa8' });
  // the soft tail it is so careful about
  p.tail = k.group(p.crab, 0, -0.1, -1.75);
  k.mesh(p.tail, 'tail', () => [part(ball, '#ffb3c6', { sx: 0.6, sy: 0.5, sz: 0.62 }), part(ball, '#ffc4d2', { z: -0.5, y: -0.02, sx: 0.47, sy: 0.4, sz: 0.45 }), part(ball, '#ffd6df', { z: -0.86, y: 0.1, sx: 0.33, sy: 0.29, sz: 0.32 }), part(ball, '#ffb3c6', { z: -1.08, y: 0.28, s: 0.17 })]);
  p.legs = [];
  for (let i = 0; i < 6; i++) {
    const s = i % 2 ? 1 : -1, row = i >> 1, g = k.group(rig.root, s * 0.8, 0.86, 0.75 - row * 0.85); g.rotation.y = s * (0.35 - row * 0.38); rig.nodes[rig.nodes.length - 1].ry = g.rotation.y;
    k.mesh(g, 'leg' + s, () => [part(tube([[0, 0, 0], [s * 0.6, 0.3, 0], [s * 1.02, -0.06, 0], [s * 1.24, -0.84, 0]], (q) => 0.17 * (1 - q * 0.72), 24, 11), '#f0714f'), part(ball, '#ffc9a0', { x: s * 0.72, y: 0.28, s: 0.15 })]);
    p.legs.push(g);
  }
  p.armR = k.group(rig.root, 1.02, 1.0, 1.55); const R = claw(true), L = claw(false);
  k.mesh(p.armR, 'armR', () => [part(tube([[-0.3, 0, -0.35], [0.2, 0.02, -0.12], [0.22, 0, 0.2]], 0.19, 14, 10), '#f0714f'), ...R.palm.map((g) => { g.translate(0.2, 0, 0.1); return g; })]);
  p.thumbR = k.group(p.armR, 0.2, -0.34, 0.85); k.mesh(p.thumbR, 'thumbR', () => R.thumb);
  p.armL = k.group(rig.root, -1.0, 0.85, 1.7);
  k.mesh(p.armL, 'armL', () => [part(tube([[0.3, 0, -0.35], [-0.08, 0, -0.1], [0, 0, 0.1]], 0.13, 12, 9), '#f0714f'), ...L.palm]);
  p.thumbL = k.group(p.armL, 0, -0.19, 0.42); k.mesh(p.thumbL, 'thumbL', () => L.thumb);
  p.hull = k.group(rig.root, 0, 1.22, -0.2);
  k.mesh(p.hull, 'hull', () => {
    const keel = [], rim = [-1, 1].map((s) => part(tube(Array.from({ length: 13 }, (_, i) => { const u = -1 + i / 6; return [s * WIDE * beam(u) * 1.03, 0.02, u * LONG]; }), 0.085, 40, 8), '#f2d7a0'));
    for (let i = 0; i <= 12; i++) { const u = -0.97 + i / 12 * 1.94; keel.push([0, TALL * (0.72 + 0.28 * beam(u) + 0.16 * Math.pow(abs(u), 3)) * (0.25 + 0.75 * beam(u)) + 0.03, u * LONG]); }
    const cone = turned([[0.17, 0], [0.16, 0.07], [0.09, 0.17], [0.055, 0.18], [0.04, 0.12]], 14, 0, TAU, 14), shells = [[0.95, 0.88, -1.1, -0.7], [1.12, 0.72, -0.8, -0.85], [0.84, 1.08, -0.72, -0.6], [-1.12, 0.7, 0.5, 0.85], [-0.98, 0.95, 0.24, 0.7]];
    return [...hull(), ...rim, part(tube(keel, 0.1, 36, 9), '#f2d7a0'),
      ...shells.map(([x, y, z, rz], i) => part(cone, i % 2 ? '#fff0d8' : '#e9dcc8', { x, y, z, rz, s: i % 3 ? 0.95 : 1.3 })),
      part(ball, '#7fb85e', { x: 0.42, y: 1.36, z: 0.72, sx: 0.5, sy: 0.12, sz: 0.62, rz: -0.32 }), part(ball, '#9ccc72', { x: 0.2, y: 1.5, z: 0.95, sx: 0.28, sy: 0.1, sz: 0.3 }), part(ball, '#7fb85e', { x: -0.62, y: 1.24, z: -0.9, sx: 0.4, sy: 0.11, sz: 0.5, rz: 0.5 })];
  });
  p.lampArm = k.group(p.hull, 0, 0.95, LONG * 0.93);
  k.mesh(p.lampArm, 'lampArm', () => [part(tube([[0, -0.1, -0.1], [0, 0.42, 0.2], [0, 0.5, 0.58], [0, 0.3, 0.72]], 0.055, 20, 9), '#6a4a3a')]);
  p.lamp = k.group(p.lampArm, 0, 0.26, 0.72);
  k.mesh(p.lamp, 'lampCage', () => [part(turned([[0, 0.02], [0.15, 0], [0.17, -0.06], [0, -0.07]], 16, 0, TAU, 12), '#6a4a3a'), part(turned([[0, -0.42], [0.14, -0.42], [0.15, -0.36], [0, -0.35]], 16, 0, TAU, 12), '#6a4a3a'), ...[0, 1, 2, 3].map((i) => part(rod, '#6a4a3a', { x: sin(i * PI / 2) * 0.145, z: cos(i * PI / 2) * 0.145, y: -0.21, sx: 0.015, sy: 0.32, sz: 0.015 }))]);
  p.flame = k.plain(p.lamp, 'flame', () => [part(ball, '#ffffff', { y: -0.21, sx: 0.115, sy: 0.145, sz: 0.115 })], 0, 0, 0, k.glow('#ffd36a', 0.7));
};
ANIM.ferrygrudge = (e, rig, a) => {
  const p = rig.p, at = e._atk, id = at ? at.id : '', u = ease(a.wu), r = e.state === 'recover' && at ? clamp01(e.stateT / at.recover) : 1, dk = e._dying ? clamp01(e._deathT / e._deathDur) : 0;
  const f = feel(rig, e, a); p.hull.rotation.z += f.lag('hull', -f.x * f.hurt * 0.4, 70, 5); p.lamp.rotation.x += f.lag('lamp', f.z * f.hurt * 1.2, 40, 2.5);
  if (f.seen < 1) { const q = 4 * f.seen * (1 - f.seen); p.hull.position.y += 0.45 * q; p.stalks.position.y += 0.3 * q; p.armR.rotation.x -= 0.9 * q; p.armL.rotation.x -= 0.9 * q; }                    // the boat lifts, and two eyes look out
  if (e.state === 'windup') { rig.root.position.x += sin(a.t * 46) * 0.018 * a.wu; }
  if (a.act || e.state === 'recover') f.once('down'); if (a.act && id === 'ram') for (let i = 0; i < 4; i++) if (a.act > i * 0.25) f.once('run' + i);
  const breath = sin(a.t * 1.6), step = a.ph * 1.1; let tuck = 0, tip = 0, lift = 0;
  p.hull.position.y += breath * 0.035; p.hull.rotation.z += sin(step) * 0.055 * a.mv; p.hull.rotation.x += sin(step * 2) * 0.02 * a.mv; p.crab.position.y += breath * 0.025;
  p.stalks.position.y += sin(a.t * 0.9) * 0.05; p.stalks.rotation.z += sin(a.t * 0.7) * 0.05; p.tail.rotation.y += sin(a.t * 2.2) * 0.18; p.lamp.rotation.x += sin(a.t * 1.9) * 0.14 + sin(step) * 0.2 * a.mv; p.lamp.rotation.z += sin(a.t * 1.4) * 0.12;
  for (let i = 0; i < 6; i++) { const q = step + (i % 2) * PI + (i >> 1) * 2.1, s = i % 2 ? 1 : -1; p.legs[i].rotation.y += sin(q) * 0.28 * a.mv; p.legs[i].rotation.z += s * max(0, cos(q)) * 0.28 * a.mv; }
  p.armR.rotation.y += -0.18 + sin(a.t * 1.3) * 0.05; p.armR.rotation.x += sin(a.t * 1.6) * 0.04; p.armL.rotation.y += 0.24; p.thumbL.rotation.x += 0.12 + 0.18 * max(0, sin(a.t * 5)) * (sin(a.t * 0.8) > 0.5 ? 1 : 0);
  if (id === 'haymaker') { const w = u * (a.act || e.state === 'recover' ? 0 : 1), s = a.act ? 1 : a.st; p.armR.rotation.y += 1.15 * w - 1.35 * s; p.armR.rotation.x += -0.75 * w; p.armR.position.z += -0.3 * w + 0.65 * s; p.thumbR.rotation.x += 0.75 * w; p.hull.rotation.y += 0.16 * w - 0.24 * s; p.crab.rotation.y += 0.2 * w - 0.3 * s; }
  if (id === 'haymaker' && (a.act || a.st > 0.45)) f.swing('claw', p.armR, [0.2, 0, 0.5], [0.2, 0.2, 1.75], '#ffe0b8');
  if (e.state === 'windup' && id !== 'haymaker') f.gather(p.lamp, [0, -0.2, 0], a.wu, id === 'ram' ? '#ffb45a' : '#ffe07a', 1.8);
  if (id === 'capsize') { const up = u * (a.act || e.state === 'recover' ? 0 : 1); tip = -0.5 * up; lift = 0.55 * up; tuck = 0.55 * a.st; p.armR.rotation.x -= 0.9 * up; p.armL.rotation.x -= 0.9 * up; }
  else if (id === 'ram') { const go = a.act ? 1 : 0; tip = 0.1 * u + 0.09 * go; p.hull.position.z += -0.3 * u * (1 - go) + 0.25 * go; p.crab.position.z += -0.25 * u * (1 - go); p.hull.rotation.z += sin(a.t * 32) * 0.03 * a.wu; for (let i = 0; i < 6; i++) p.legs[i].rotation.y += go * sin(a.t * 40 + i * 2) * 0.35; }
  else if (id === 'bail') { const go = a.act ? 1 : 0; tip = -0.26 * u; p.armL.rotation.x += -1.0 * u - go * sin(a.t * 16) * 0.55; p.armR.rotation.x += -0.6 * u + go * sin(a.t * 16) * 0.35; }
  else if (id === 'shut' || id === 'muster') { tuck = u * 0.9 * (id === 'shut' ? 1 : 0.15); if (id === 'muster') { p.lampArm.rotation.x += sin(a.t * 20) * 0.22 * a.wu; p.thumbR.rotation.x += abs(sin(a.t * 14)) * 0.7 * a.wu; } if (id === 'shut' && !a.act && a.wu === 0) tuck = 0.9 * (1 - ease(r)); }
  tuck = max(tuck, dk ? ease(dk * 2.4) * 1.1 : 0);
  p.hull.position.y += lift - tuck * 0.95; p.hull.rotation.x += tip; p.crab.position.y -= tuck * 0.32; p.crab.position.z -= tuck * 0.55; p.stalks.position.y -= tuck * 0.35;
  if (tuck) { p.armR.position.z -= tuck * 0.75; p.armR.position.y -= tuck * 0.4; p.armL.position.z -= tuck * 0.7; p.armL.position.y -= tuck * 0.4; for (const g of p.legs) { g.scale.multiplyScalar(1 - 0.6 * tuck); g.position.x *= 1 - 0.45 * tuck; } }
  if (dk) { if (dk > 0.4) f.once('sink'); p.hull.position.y += 1.1 * max(0, 4 * (dk / 0.4) * (1 - dk / 0.4)) * (dk < 0.4 ? 1 : 0); vanish(rig, f, dk, 0.88); p.hull.rotation.z += sin(dk * 22) * 0.16 * (1 - dk); p.lampArm.rotation.x += 0.9 * ease(dk * 2); p.tail.rotation.x += 0.5 * ease(dk * 2); }
  const G = p.flame.material; G.emissiveIntensity = dk ? 0.7 * (1 - dk) : 0.7 + sin(a.t * 9) * 0.08 + 1.5 * a.wu; p.flame.scale.multiplyScalar(1 + 0.3 * a.wu);
  look(rig, e, a);
};
