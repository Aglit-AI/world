// monsters/lowlands/badlands.js — bodies and motion of the badlands monsters: Quernling, Ashkite, Flintpeck, Whorlbore. The arguments of ANIM: marsh.js.
import * as THREE from 'three';
import { bakeColor } from '../../../../../rendering/toon.js';
import { sin, cos, abs, min, max, PI, TAU, clamp01, ease, ball, bead, rod, ring, turned, tube, part, fade, tools, look, squash, feel, vanish, habit, swell } from './kit.js';

export const BUILD = {}, ANIM = {};
const rest = (e) => (e.state === 'recover' && e._atk ? clamp01(e.stateT / e._atk.recover) : 1);
const gone = (e) => (e._dying ? clamp01(e._deathT / e._deathDur) : 0);
/** Up, over and down again: a hop from 0 to 1. */
const arc = (x) => (x > 0 && x < 1 ? 4 * x * (1 - x) : 0);

// ---------------------------------------------------------------- Quernling: dough between two millstones
BUILD.quernling = (rig, def) => {
  const k = tools(rig, def), p = rig.p;
  p.lean = k.group(rig.root, 0, 0, 0); p.all = k.group(p.lean, 0, 0.76, 0);
  p.body = k.group(p.all);
  k.mesh(p.body, 'body', () => [fade(part(ball, null, { sx: 0.4, sy: 0.64, sz: 0.72 }), '#e9a860', '#fff0c8', -0.5, 0.45), part(ball, '#fff8e4', { y: -0.17, z: 0.32, sx: 0.29, sy: 0.33, sz: 0.42 }),
    ...[-0.7, 0, 0.7].map((q) => part(turned([[0, 0], [0.07, 0.04], [0.085, 0.14], [0.03, 0.27], [0, 0.29]], 12, 0, TAU, 12), '#ffc56e', { x: q * 0.11, y: 0.56, z: 0.02, rz: -q * 0.55 }))]);
  k.plain(p.body, 'face', () => [-1, 1].map((s) => part(ball, '#ff8d7a', { x: s * 0.265, y: -0.07, z: 0.57, sx: 0.058, sy: 0.038, sz: 0.024, ry: s * 0.75 })));
  k.eyes(p.body, { x: 0.155, y: 0.09, z: 0.645, r: 0.102, brow: '#a8662f', turn: 0.38, iris: '#c9702c' });
  k.mouth(p.body, { y: -0.12, z: 0.745, w: 0.062 });
  const stone = (s) => () => {
    const disc = turned([[0, -0.15], [0.6, -0.15], [0.715, -0.11], [0.75, 0], [0.715, 0.11], [0.6, 0.15], [0, 0.15]], 40, 0, TAU, 40), out = [fade(disc, '#a9483a', '#e8845c', -0.12, 0.12).rotateZ(PI / 2 * -s), part(ring, '#e58a5c', { x: s * 0.13, ry: PI / 2, sx: 0.55, sy: 0.55, sz: 0.28 }), part(ball, '#ffc56e', { x: s * 0.15, sx: 0.1, sy: 0.17, sz: 0.17 })];
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; out.push(part(ball, '#8d3f34', { x: s * 0.146, y: sin(a) * 0.35, z: cos(a) * 0.35, sx: 0.02, sy: 0.145, sz: 0.032, rx: PI / 2 - a + 0.45 })); }
    return out;
  };
  p.stones = [-1, 1].map((s) => k.mesh(p.all, 'stone' + s, stone(s), s * 0.41, 0, 0));
};
ANIM.quernling = (e, rig, a) => {
  const p = rig.p, id = e._atk ? e._atk.id : '', u = ease(a.wu), r = rest(e), dk = gone(e), wind = a.act || e.state === 'recover' ? 0 : u;
  const f = feel(rig, e, a), hit = a.act ? 1 : 0; if (f.wob) squash(p.body, 1 + f.wob);
  if (!e._dying) { rig.roll = ((rig.roll || 0) + f.dt * (id === 'trundle' && a.act ? 25 : id === 'trundle' && wind ? 34 * a.wu : a.mv * 5.1)) % TAU; }
  if (f.seen < 1) { const j = arc(f.seen * 1.3); p.all.position.y += 0.4 * j; p.stones[0].position.x -= 0.16 * j; p.stones[1].position.x += 0.16 * j; }                       // it starts, and claps its stones together
  const rock = habit(e, a, 7.9, 2.4), nap = habit(e, a, 12.1, 2.6, 5);
  if (rock) { const w = swell(rock), q = sin(rock * TAU * 2); p.lean.rotation.x += 0.22 * q * w; p.lean.position.z += 0.2 * q * w; for (const s of p.stones) s.rotation.x += 0.5 * q * w; p.body.rotation.z += 0.12 * cos(rock * TAU * 2) * w; }
  if (nap) { const w = swell(nap); p.body.position.y += 0.16 * w; p.body.rotation.y += sin(nap * TAU) * 0.6 * w; squash(p.body, 1 + 0.1 * w); }                                                       // it cranes up to look about
  for (const s of p.stones) s.rotation.x += rig.roll || 0;
  squash(p.body, 1 + sin(a.t * 3) * 0.03); p.all.position.y += abs(sin(a.ph * 0.7)) * 0.04 * a.mv; p.lean.rotation.z += sin(a.ph * 0.5) * 0.07 * a.mv + sin(a.t * 1.5) * 0.02; p.body.rotation.x += 0.12 * a.mv + sin(a.t * 1.5) * 0.04;
  if (id === 'trundle') { p.all.position.x += sin(a.t * 55) * 0.02 * wind; p.lean.rotation.x += -0.24 * wind + (a.act ? 0.3 : 0); p.lean.position.z -= 0.22 * wind; if (wind && a.wu > 0.3) f.once(a.wu > 0.65 ? 'spin2' : 'spin1'); if (hit) for (let i = 0; i < 4; i++) if (a.act > i * 0.25) f.once('roll' + i); if (e.state === 'recover') { const d = 1 - ease(r * 1.5 - 0.5); p.lean.rotation.z += sin(a.t * 7) * 0.24 * d; p.lean.rotation.y += sin(a.t * 3.5) * 0.35 * d; p.body.rotation.z += sin(a.t * 9) * 0.16 * d; } }
  else if (id === 'topple') {                                                                              // it tips up on one stone, then falls flat and lies there
    const down = a.act ? 1 : e.state === 'recover' ? 1 - ease(r * 3 - 2) : 0; if (down) f.once('down'); p.body.rotation.z -= 0.3 * wind; p.lean.position.x += 0.55 * down; p.lean.rotation.z += 0.42 * wind - 1.5 * down; p.lean.position.y += 0.35 * wind + 0.5 * down; p.lean.position.y += down * abs(sin(r * 24)) * 0.04 * (1 - r);
  } else if (id === 'grit') { p.stones[0].rotation.x += a.t * 14 * a.wu; p.stones[1].rotation.x -= a.t * 14 * a.wu; p.stones[0].position.x += 0.1 * wind; p.stones[1].position.x -= 0.1 * wind; squash(p.body, 1 + 0.18 * wind); p.body.position.z += 0.16 * a.st; }
  if (dk) { if (dk > 0.2) f.once('clack'); if (dk > 0.55) f.once('plop'); p.body.position.y += 0.5 * arc(dk * 2); p.body.rotation.y += TAU * ease(dk * 2); vanish(rig, f, dk);
    p.stones[0].position.x -= 0.75 * ease(dk * 1.6); p.stones[1].position.x += 0.75 * ease(dk * 1.6); p.stones[0].rotation.z += 1.45 * ease(dk * 2 - 0.4); p.stones[1].rotation.z -= 1.45 * ease(dk * 2 - 0.4); for (const s of p.stones) s.position.y -= 0.6 * ease(dk * 2 - 0.4); p.body.position.y -= 0.45 * ease(dk * 1.8); squash(p.body, 1 - 0.45 * ease(dk * 1.8)); }
  look(rig, e, a);
};

// ---------------------------------------------------------------- Ashkite: a living kite that rides the hot air
/** Half of a soft diamond, thin at its edge; side: -1 or 1. Colours by distance from the middle. */
function wing(side, y0) {
  const N = 26, M = 14, pos = [], idx = [[], [], []], tone = ['#6b4a72', '#8a5f86', '#ff9a56'];
  for (const up of [1, -1]) for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    const t = -PI / 2 + PI * i / N, q = j / M, c = cos(t), s = sin(t), n = 1.32, R = 1 / Math.pow(Math.pow(abs(c) / 1.45, n) + Math.pow(abs(s) / (s > 0 ? 0.72 : 1.0), n), 1 / n);
    pos.push(side * c * R * q, y0 + up * 0.105 * Math.sqrt(max(0, 1 - q * q)) + 0.16 * Math.pow(c * R * q / 1.45, 2), s * R * q);
  }
  const W = M + 1, half = (N + 1) * W;
  for (let f = 0; f < 2; f++) for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const o = f * half + i * W + j, b = o + W, flip = (f === 0) !== (side > 0), z = j >= M - 3 ? 2 : j >= M - 6 ? 1 : 0; idx[z].push(...(flip ? [o, o + 1, b, o + 1, b + 1, b] : [o, b, o + 1, o + 1, b, b + 1])); }
  const all = new THREE.BufferGeometry(); all.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); all.setIndex([].concat(...idx)); all.computeVertexNormals();
  return idx.map((list, i) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', all.attributes.position); g.setAttribute('normal', all.attributes.normal); g.setIndex(list); return bakeColor(g.toNonIndexed(), tone[i]); });
}
BUILD.ashkite = (rig, def) => {
  const k = tools(rig, def), p = rig.p;
  p.all = k.group(rig.root, 0, 0.45, 0);
  p.wings = [-1, 1].map((s) => { const g = k.group(p.all, 0, 0, 0); k.mesh(g, 'wing' + s, () => wing(s, 0)); return g; });
  p.body = k.group(p.all);
  k.mesh(p.body, 'body', () => [fade(part(ball, null, { z: 0.2, sx: 0.34, sy: 0.27, sz: 0.62 }), '#7a4a7c', '#b987b0', -0.2, 0.25), part(ball, '#ffe0bd', { z: 0.3, y: -0.08, sx: 0.27, sy: 0.2, sz: 0.5 }), fade(part(ball, null, { z: 0.66, y: 0.03, sx: 0.33, sy: 0.29, sz: 0.28 }), '#7a4a7c', '#c291ba', -0.2, 0.28),
    ...[-1, 1].map((s) => part(tube([[s * 0.16, 0.22, 0.62], [s * 0.25, 0.42, 0.52], [s * 0.4, 0.52, 0.36]], (q) => 0.05 * (1 - q) + 0.008, 12, 8), '#ff9a56'))]);
  k.plain(p.body, 'face', () => [-1, 1].map((s) => part(ball, '#ff7f7a', { x: s * 0.225, y: -0.045, z: 0.845, sx: 0.05, sy: 0.032, sz: 0.024, ry: s * 0.85 })));
  k.eyes(p.body, { x: 0.142, y: 0.07, z: 0.892, r: 0.09, brow: '#4a2f55', turn: 0.44, iris: '#e8713a' });
  k.mouth(p.body, { y: -0.075, z: 0.925, w: 0.048 });
  p.tail = []; let from = k.group(p.all, 0, 0, -0.85);
  for (let i = 0; i < 4; i++) {
    k.mesh(from, 'string', () => [part(tube([[0, 0, 0.04], [0, 0.015, -0.2], [0, 0, -0.44]], 0.024, 8, 7), '#ffe0bd')]);
    k.mesh(from, 'bow' + (i % 2), () => [-1, 1].map((s) => part(ball, i % 2 ? '#ffcf6a' : '#ff7a5a', { x: s * 0.13, z: -0.4, sx: 0.135, sy: 0.05, sz: 0.085, ry: s * 0.3 })).concat(part(bead, '#ffe0bd', { z: -0.4, s: 0.045 })));
    p.tail.push(from); from = k.group(from, 0, 0, -0.44);
  }
};
ANIM.ashkite = (e, rig, a) => {
  const p = rig.p, id = e._atk ? e._atk.id : '', u = ease(a.wu), dk = gone(e), r = rest(e), wind = a.act || e.state === 'recover' ? 0 : u, tired = e.state === 'recover' && id === 'stoop' ? 1 - ease(r * 2 - 1) : 0;
  const f = feel(rig, e, a); squash(p.body, 1 + f.wob); if (f.seen < 1) { const j = arc(f.seen); p.all.position.y += 0.35 * j; p.all.rotation.x -= 0.5 * j; }
  const loop = habit(e, a, 9.1, 1.8), glide = habit(e, a, 6.7, 2.2, 4);
  if (loop) { p.all.rotation.z += TAU * ease(loop); p.all.position.y += 0.4 * arc(loop); }                                                          // for no reason at all it rolls over once
  if (glide) { const w = swell(glide); p.all.rotation.z += sin(glide * TAU) * 0.4 * w; p.all.rotation.y += sin(glide * TAU) * 0.3 * w; }
  let flap = sin(a.t * (3.2 + 3 * a.mv)) * 0.22, tip = -0.08 + 0.12 * a.mv;
  p.all.position.y += sin(a.t * 2) * 0.1; p.all.rotation.z += sin(a.t * 1.1) * 0.12; squash(p.body, 1 + sin(a.t * 2.7) * 0.03);
  if (id === 'stoop') { flap = a.act ? 0.5 : flap * (1 - wind) - 0.55 * wind; tip += -0.55 * wind + (a.act ? 0.75 * cos(a.act * PI) : 0); if (a.act) { p.all.rotation.z += sin(a.act * TAU) * 0.3; if (a.act > 0.45) f.once('low'); } p.all.position.y += 0.35 * wind - 0.35 * tired; p.all.rotation.z += sin(a.t * 30) * 0.05 * wind; flap += tired * sin(a.t * 17) * 0.22 - tired * 0.35; }
  else if (id === 'cinders') { flap = flap * (1 - wind) + 0.6 * wind - 0.8 * a.st; tip += -0.3 * wind + 0.35 * a.st; p.all.rotation.y += sin(a.t * 40) * 0.04 * wind; }
  else if (id === 'dustfall') { p.all.rotation.y += (wind + (a.act ? 1 : 0)) * a.t * 5; flap += 0.3; }
  if (dk) {                                                                                    // it flutters down in a spiral like paper and settles
    const d = clamp01(dk / 0.7), high = e.hover ? 2.6 : 0.3; if (dk > 0.7) f.once('settle'); p.all.rotation.y += TAU * 1.6 * ease(d); p.all.rotation.z += (0.5 + sin(d * 16) * 0.35) * (1 - ease(d * 3 - 2)); p.all.position.x += sin(d * 9) * 0.5 * (1 - d); p.all.position.y -= high * d + (e.hover ? 0.2 * arc(d) : 0); flap = -0.75 * (1 - d) + sin(d * 20) * 0.3 * (1 - d); tip = 0.3 * (1 - d); vanish(rig, f, dk);
  }
  p.all.rotation.x += tip; p.wings[0].rotation.z -= flap; p.wings[1].rotation.z += flap; if (id === 'stoop' && a.act) for (const s of [0, 1]) f.swing('wing' + s, p.wings[s], [(s ? 1 : -1) * 0.95, 0.07, 0], [(s ? 1 : -1) * 1.44, 0.16, 0], '#ffc08a');
  for (let i = 0; i < 4; i++) { p.tail[i].rotation.y += sin(a.t * 3 - i * 0.9) * 0.3; p.tail[i].rotation.x += sin(a.t * 2.2 - i * 0.8) * 0.16 - 0.12 + (a.act ? 0.1 : 0); }
  look(rig, e, a);
};

// ---------------------------------------------------------------- Flintpeck: mostly beak
BUILD.flintpeck = (rig, def) => {
  const k = tools(rig, def), p = rig.p;
  p.body = k.group(rig.root, 0, 0.3, 0);
  k.mesh(p.body, 'body', () => [fade(turned([[0, -0.06], [0.25, -0.03], [0.43, 0.14], [0.45, 0.36], [0.36, 0.6], [0.21, 0.75], [0, 0.8]]), '#e8833a', '#ffd884', 0, 0.7), part(ball, '#fff1d2', { y: 0.22, z: 0.13, sx: 0.33, sy: 0.27, sz: 0.32 }),
    ...[-0.6, 0, 0.6].map((q) => part(turned([[0, 0], [0.09, 0.08], [0.085, 0.2], [0.02, 0.36], [0, 0.37]], 12, 0, TAU, 12), q ? '#5cc4c0' : '#ff7d5c', { x: q * 0.17, y: 0.16, z: -0.36, rx: -1.0, rz: -q * 0.45, s: 0.95 }))]);
  p.crest = k.group(p.body, 0, 0.74, -0.02);
  k.mesh(p.crest, 'crest', () => [[-0.05, 0.3, 0], [0.24, 0.24, 0.3], [-0.3, 0.2, -0.32]].map(([z, h, t], i) => part(tube([[0, 0, 0], [0, h * 0.7, z * 0.3 - 0.06], [0, h * 1.25, z - 0.13]], (q) => 0.055 * sin((0.25 + q * 0.75) * PI) + 0.006, 12, 8), i ? '#ff7d5c' : '#ffd35c')));
  p.wings = [-1, 1].map((s) => { const g = k.group(p.body, s * 0.38, 0.42, 0); k.mesh(g, 'wing' + s, () => [part(ball, '#ff9c4a', { x: s * 0.03, y: -0.12, sx: 0.07, sy: 0.19, sz: 0.15 }), part(ball, '#5cc4c0', { x: s * 0.045, y: -0.25, z: -0.02, sx: 0.055, sy: 0.09, sz: 0.1 })]); return g; });
  p.beak = k.group(p.body, 0, 0.42, 0.28);
  const wedge = (r, len, drop) => { const g = new THREE.ConeGeometry(r, len, 7, 1); g.rotateX(PI / 2); g.translate(0, 0, len / 2); const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const z = q.getZ(i) / len; q.setY(i, q.getY(i) * 0.86 + drop * z * z); } const f = g.toNonIndexed(); f.computeVertexNormals(); return f; };
  k.mesh(p.beak, 'beak', () => [part(wedge(0.27, 0.86, -0.2), '#5d6b86', { y: 0.05 }), part(wedge(0.12, 0.3, 0), '#a9bbd3', { y: 0.13, z: 0.12, rx: 0.06 }), part(ball, '#e58a3c', { y: 0.04, z: 0.03, sx: 0.25, sy: 0.23, sz: 0.09 })]);
  p.jaw = k.group(p.beak, 0, -0.1, 0.02); k.mesh(p.jaw, 'jaw', () => [part(wedge(0.17, 0.55, -0.05), '#48536c')]);
  k.eyes(p.body, { x: 0.285, y: 0.53, z: 0.265, r: 0.105, brow: '#a35a22', turn: 0.8, iris: '#1fa3a0' });
  p.legs = [-1, 1].map((s) => { const g = k.group(rig.root, s * 0.17, 0.32, 0); k.mesh(g, 'leg', () => [part(rod, '#e58a3c', { y: -0.15, sx: 0.038, sy: 0.24, sz: 0.038 }), ...[-0.5, 0, 0.5].map((q) => part(ball, '#e58a3c', { x: q * 0.15, y: -0.29, z: 0.09, sx: 0.036, sy: 0.026, sz: 0.1, ry: q }))]); return g; });
};
ANIM.flintpeck = (e, rig, a) => {
  const p = rig.p, id = e._atk ? e._atk.id : '', u = ease(a.wu), dk = gone(e), wind = a.act || e.state === 'recover' ? 0 : u, hop = abs(sin(a.ph * 0.6)) * a.mv, f = feel(rig, e, a), peek = sin(a.t * 0.8 + e.id) > 0.72 && !e.aggro ? 1 : 0;
  if (f.seen < 1) { const j = arc(f.seen * 1.2); rig.root.position.y += 0.5 * j; p.crest.scale.multiplyScalar(1 + 0.7 * j); for (let i = 0; i < 2; i++) p.wings[i].rotation.z += (i ? 1 : -1) * 1.6 * j; }
  const preen = habit(e, a, 7.1, 1.9), tap = habit(e, a, 10.3, 1.6, 4);
  if (preen) { const w = swell(preen); p.body.rotation.y += 0.8 * w; p.body.rotation.z -= 0.22 * w; p.body.rotation.x += (0.25 + 0.12 * sin(a.t * 26)) * w; p.wings[1].rotation.z += 1.1 * w; }                    // a feather is out of place
  if (tap) { const q = max(0, sin(tap * TAU * 3)); p.body.rotation.x += 0.75 * q; p.body.position.z += 0.1 * q; if (q > 0.9) f.once('tap' + Math.floor(tap * 3)); if (tap < 0.05) f.said.clear(); }                      // is this stone a good one?
  rig.root.position.y += hop * 0.3; squash(p.body, 1 + f.wob + sin(a.t * 3.6) * 0.025 + (hop - 0.4) * 0.16 * a.mv); p.body.rotation.x += 0.1 * a.mv; p.body.rotation.z += peek * 0.28; p.crest.rotation.x += sin(a.t * 3.1) * 0.1 - 0.3 * hop; p.crest.scale.multiplyScalar(1 + 0.45 * wind);
  for (let i = 0; i < 2; i++) { p.legs[i].rotation.x += (hop > 0.2 ? 0.6 : 0) * a.mv; p.wings[i].rotation.z += (i ? 1 : -1) * (0.12 + sin(a.t * 3.6) * 0.05 + hop * 0.9 + 0.7 * wind); }
  if (id === 'peck') { const s = a.act ? 1 : a.st; if (s) f.once('down'); p.body.rotation.x += -0.8 * wind + 1.0 * s; p.body.position.y += 0.1 * wind; p.body.position.z += -0.12 * wind + 0.25 * s; p.jaw.rotation.x += 0.4 * wind; }
  else if (id === 'strike') { const s = a.act ? 1 : a.st; if (wind > 0.35) f.once('scrape' + Math.min(2, Math.floor(a.wu * 3))); p.body.rotation.x += 0.95 * wind + 0.7 * s; p.body.rotation.y += sin(a.t * 26) * 0.3 * wind; p.body.position.y -= 0.04 * wind; p.body.position.z += 0.1 * wind; }
  else if (id === 'dart') { squash(p.body, 1 - 0.28 * wind + (a.act ? 0.12 : 0)); if (a.act) { rig.root.position.y += sin(a.act * PI) * 0.5; p.body.rotation.x += 0.7; for (let i = 0; i < 2; i++) { p.wings[i].rotation.z += (i ? 1 : -1) * 0.8; p.legs[i].rotation.x += 1.1; } } }
  if (id === 'peck' && (a.act || a.st > 0.6)) f.swing('beak', p.beak, [0, 0, 0.3], [0, -0.15, 0.88], '#e6f0ff');
  if (dk) { const j = f, up = clamp01(dk / 0.45); if (dk > 0.45) j.once('thump'); vanish(rig, j, dk); rig.root.position.y += 0.9 * arc(up) + 0.16 * arc((dk - 0.45) / 0.18); p.body.rotation.x -= TAU * ease(up); }
  if (dk) { const f = ease(dk * 1.9); p.body.rotation.x -= 1.5 * f; p.body.position.y -= 0.02 * f; for (let i = 0; i < 2; i++) { p.legs[i].rotation.x -= 1.5 * f; p.legs[i].position.z += 0.36 * f; p.legs[i].position.y += 0.12 * f; p.wings[i].rotation.z += (i ? 1 : -1) * 1.1 * f; } p.jaw.rotation.x += 0.5 * f; }
  look(rig, e, a);
};

// ---------------------------------------------------------------- Whorlbore: it lives point upwards and travels point down
BUILD.whorlbore = (rig, def) => {
  const k = tools(rig, def), p = rig.p;
  p.all = k.group(rig.root);
  p.foot = k.group(p.all);
  k.mesh(p.foot, 'foot', () => [fade(turned([[0, 0.0], [0.45, 0.0], [0.66, 0.07], [0.6, 0.19], [0.42, 0.34], [0.36, 0.52], [0, 0.56]]), '#4a63b8', '#93b4f4', 0, 0.45), part(ball, '#d9e6ff', { y: 0.17, z: 0.26, sx: 0.34, sy: 0.16, sz: 0.31 }),
    ...[0, 1, 2, 3, 4, 5, 6].map((i) => part(ball, '#8fb0ee', { x: sin(i / 7 * TAU + 0.45) * 0.6, z: cos(i / 7 * TAU + 0.45) * 0.6, y: 0.075, sx: 0.12, sy: 0.07, sz: 0.12 }))]);
  p.head = k.group(p.foot, 0, 0.36, 0.3);
  k.mesh(p.head, 'head', () => [fade(part(ball, null, { sx: 0.37, sy: 0.31, sz: 0.31 }), '#4f6cc4', '#a5c4fb', -0.2, 0.28), part(ball, '#d9e6ff', { y: -0.09, z: 0.07, sx: 0.26, sy: 0.17, sz: 0.24 }), ...[-1, 1].map((s) => part(tube([[s * 0.22, 0.06, 0.12], [s * 0.38, 0.13, 0.27], [s * 0.44, 0.06, 0.4]], (q) => 0.05 - 0.02 * q, 12, 8), '#8fb0ee'))]);
  k.plain(p.head, 'face', () => [...[-1, 1].map((s) => part(ball, '#ff8fae', { x: s * 0.245, y: -0.055, z: 0.232, sx: 0.052, sy: 0.034, sz: 0.022, ry: s * 0.8 }))]);
  k.eyes(p.head, { x: 0.148, y: 0.065, z: 0.268, r: 0.094, brow: '#34498c', turn: 0.46, iris: '#4f7be0' });
  k.mouth(p.head, { y: -0.085, z: 0.312, w: 0.046 });
  p.shell = k.group(p.all, 0, 0.42, -0.06);
  k.mesh(p.shell, 'shell', () => {
    const turns = 5.4, H = 1.75, w = (q) => 0.47 * Math.pow(1 - q, 0.85) + 0.02, coil = [], ridge = [];
    for (let i = 0; i <= 90; i++) { const q = i / 90, a = q * turns * TAU, r = w(q) * 0.62; coil.push([sin(a) * r, q * H, cos(a) * r]); ridge.push([sin(a) * w(q) * 1.12, q * H + 0.1 * (1 - q), cos(a) * w(q) * 1.12]); }
    return [part(tube(coil, (q) => w(q) * 0.56 + 0.012, 200, 18), '#ffd9a6'), part(tube(ridge, (q) => 0.062 * (1 - q) + 0.012, 190, 7), '#e8705a'), part(turned([[0, 0], [w(0) * 0.95, 0.02], [w(0.5) * 0.9, H * 0.5], [0.01, H * 0.97], [0, H]], 34), '#f0b488'), part(ball, '#fff3d6', { y: H + 0.01, s: 0.045 })];
  });
};
ANIM.whorlbore = (e, rig, a) => {
  const p = rig.p, id = e._atk ? e._atk.id : '', u = ease(a.wu), dk = gone(e), r = rest(e), wind = a.act || e.state === 'recover' ? 0 : u, dizzy = e.state === 'recover' && id !== 'spit' ? 1 - ease(r * 1.6 - 0.6) : 0;
  const f = feel(rig, e, a); p.shell.rotation.z += f.lag('sz', -f.x * f.hurt * 0.7, 60, 4); p.shell.rotation.x += f.lag('sx', f.z * f.hurt * 0.7, 60, 4); if (a.pop > 0.9) f.once('burst');
  if (f.seen < 1) { const j = arc(f.seen); p.all.position.y += 0.3 * j; p.shell.position.y += 0.22 * j; p.shell.rotation.y += TAU * ease(f.seen); }
  const hide = habit(e, a, 8.7, 2.6), spin = habit(e, a, 11.9, 2, 5);
  if (hide) { const w = swell(hide, 0.18); p.head.position.z -= 0.26 * w; p.head.scale.multiplyScalar(1 - 0.45 * w); p.shell.position.y -= 0.16 * w; p.shell.rotation.z += sin(a.t * 14) * 0.03 * w; }        // was that a noise?
  if (spin) p.shell.rotation.y += TAU * 2 * ease(spin);
  squash(p.foot, 1 + f.wob + sin(a.t * 2.6) * 0.04 + sin(a.ph) * 0.1 * a.mv); p.shell.rotation.z += sin(a.t * 1.5) * 0.05 + sin(a.ph * 0.5) * 0.12 * a.mv; p.shell.rotation.x += -0.1 - 0.1 * a.mv + sin(a.t * 1.2) * 0.03; p.head.position.z += 0.04 * sin(a.t * 1.3) + 0.06 * a.mv;
  if (id === 'under') { p.shell.rotation.y += a.t * 16 * a.wu; p.all.position.y += 0.35 * sin(min(1, a.wu * 2.6) * PI); }
  else if (id === 'whirl') { p.shell.rotation.y += wind * a.t * 6; p.shell.rotation.z -= 0.35 * wind; if (a.act) { p.all.rotation.y += a.t * 17; p.all.rotation.z += 0.24; for (let i = 0; i < 5; i++) if (a.act > i * 0.2) f.once('sweep' + i); } squash(p.foot, 1 - 0.2 * wind); p.head.position.y -= 0.06 * wind; }
  else if (id === 'spit') { p.head.position.z += -0.12 * wind + 0.22 * a.st; p.head.scale.multiplyScalar(1 + 0.24 * wind); p.shell.rotation.x -= 0.24 * wind - 0.3 * a.st; }
  if (dizzy) { p.shell.rotation.z += sin(a.t * 6) * 0.26 * dizzy; p.shell.rotation.x += cos(a.t * 6) * 0.2 * dizzy; p.head.rotation.z += sin(a.t * 6 + 1) * 0.25 * dizzy; }
  p.all.position.y -= 1.75 * a.sink; if (a.sink > 0.02) p.shell.rotation.y += a.t * 1.2 * a.sink; if (a.pop) { p.all.position.y += 0.9 * sin(a.pop * PI); p.shell.rotation.y += a.pop * 10; }
  if (dk) { if (dk > 0.5) f.once('topple'); p.all.position.y += 0.45 * arc(dk * 3); vanish(rig, f, dk); }
  if (dk) { p.shell.rotation.z += 1.45 * ease(dk * 1.7); p.shell.position.x -= 0.35 * ease(dk * 1.7); p.shell.position.y -= 0.12 * ease(dk * 1.7); p.shell.rotation.y += dk * 6; squash(p.foot, 1 - 0.6 * ease(dk * 2)); }
  look(rig, e, a);
};
