// monsters/lowlands/lintelgrim.js — the badlands' great foe: a natural arch that got up. You can run between its legs.
import * as THREE from 'three';
import { sin, cos, abs, max, PI, TAU, clamp01, ease, ball, turned, tube, part, fade, tools, look, feel, vanish } from './kit.js';

export const BUILD = {}, ANIM = {};
const BANDS = ['#c25d45', '#e58a5c', '#f6c48e', '#d9704e'];
/** A weathered stack of rounded layers from y0 up: widths in metres, one colour a layer. */
const stack = (y0, step, widths, first = 0, deep = 0.86) => widths.map((w, i) => part(turned([[0, -0.5], [w * 0.86, -0.5], [w, -0.28], [w, 0.28], [w * 0.86, 0.5], [0, 0.5]], 26, 0, TAU, 22), BANDS[(i + first) % 4], { x: (i % 2 ? 0.03 : -0.03), y: y0 + step * (i + 0.5), sy: step * 1.08, sz: deep }));
BUILD.lintelgrim = (rig, def) => {
  const k = tools(rig, def), p = rig.p;
  p.legs = [-1, 1].map((s) => { const g = k.group(rig.root, s * 1.55, 2.5, 0); k.mesh(g, 'leg' + s, () => [...stack(-2.5, 0.42, [0.98, 0.86, 0.74, 0.68, 0.7, 0.76], s > 0 ? 0 : 2), part(ball, '#9a4636', { x: s * 0.2, y: -2.42, z: 0.62, sx: 0.4, sy: 0.17, sz: 0.34 }), part(ball, '#9a4636', { x: -s * 0.35, y: -2.42, z: 0.58, sx: 0.3, sy: 0.15, sz: 0.3 })]); return g; });
  p.top = k.group(rig.root, 0, 2.6, 0);
  const arc = (r, y, n = 15) => Array.from({ length: n }, (_, i) => { const t = PI * i / (n - 1); return [-cos(t) * r, y + sin(t) * r * 0.62, 0]; });
  k.mesh(p.top, 'span', () => {
    const out = [part(tube(arc(1.56, -0.1), (q) => 0.7 + 0.08 * sin(q * PI), 40, 18), '#e58a5c'), part(tube(arc(1.62, 0.28), (q) => 0.56 + 0.07 * sin(q * PI), 40, 16), '#c25d45'), part(tube(arc(1.2, -0.1), (q) => 0.52, 34, 14), '#f6c48e')];
    for (const [x, h, w, c] of [[-1.35, 0.75, 0.24, 0], [-0.72, 0.5, 0.2, 2], [0.95, 0.95, 0.27, 1], [1.55, 0.45, 0.19, 3]]) { const y = 0.28 + Math.sqrt(max(0, 1 - (x / 1.95) ** 2)) * 1.42; out.push(part(turned([[0, -0.2], [w * 0.8, -0.2], [w * 0.55, h * 0.45], [w * 0.62, h * 0.8], [0, h * 0.86]], 18, 0, TAU, 18), BANDS[c], { x, y, rz: -x * 0.14 }), part(turned([[0, 0], [w * 1.25, 0.02], [w * 1.35, 0.13], [w * 0.8, 0.27], [0, 0.31]], 20, 0, TAU, 18), '#9a4636', { x: x * 1.0 + x * 0.14 * h * 0.8, y: y + h * 0.78, rz: -x * 0.14 })); }
    out.push(part(ball, '#a8c26a', { x: -0.35, y: 1.62, z: 0.12, sx: 0.5, sy: 0.12, sz: 0.4 }), part(ball, '#c3d67f', { x: -0.55, y: 1.66, z: 0.25, sx: 0.26, sy: 0.1, sz: 0.22 }));
    return out;
  });
  // the keystone: its face, and the part that comes loose
  p.key = k.group(p.top, 0, 0.84, 0.3);
  const block = () => { const g = new THREE.SphereGeometry(1, 34, 24), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), m = Math.pow(Math.pow(abs(x), 4) + Math.pow(abs(y), 4) + Math.pow(abs(z), 4), -0.25); q.setXYZ(i, x * m * (0.72 + 0.17 * y * m), y * m * 0.78, z * m * 0.62); } g.computeVertexNormals(); return g; };
  k.mesh(p.key, 'key', () => [fade(block(), '#e9a56e', '#ffeac4', -0.7, 0.6), part(ball, '#e58a5c', { y: 0.42, z: 0.52, sx: 0.78, sy: 0.17, sz: 0.24 }), part(ball, '#f6c48e', { y: -0.2, z: 0.62, sx: 0.2, sy: 0.24, sz: 0.2 }), part(ball, '#e58a5c', { y: -0.76, z: 0.42, sx: 0.4, sy: 0.24, sz: 0.24 })]);
  p.sad = k.plain(p.key, 'mouth', () => [part(tube([[-0.26, -0.55, 0.6], [-0.12, -0.46, 0.64], [0.12, -0.46, 0.64], [0.26, -0.55, 0.6]], 0.03, 16, 7), '#30182b')]);
  k.eyes(p.key, { x: 0.37, y: 0.1, z: 0.62, r: 0.175, brow: '#7d3528', turn: 0.16, iris: '#ff8a2e' });
  p.seams = k.plain(p.top, 'seams', () => [-1, 1].map((s) => part(tube([[s * 0.72, 0.12, 0.62], [s * 0.9, 0.5, 0.68], [s * 0.86, 0.9, 0.62], [s * 0.98, 1.24, 0.4]], (q) => 0.05 * sin(q * PI) + 0.012, 20, 7), '#ffffff')), 0, 0, 0, k.glow('#ff9a3c', 0.6));
};
ANIM.lintelgrim = (e, rig, a) => {
  const p = rig.p, R = rig.root, at = e._atk, id = at ? at.id : '', u = ease(a.wu), dk = e._dying ? clamp01(e._deathT / e._deathDur) : 0, r = e.state === 'recover' && at ? clamp01(e.stateT / at.recover) : 1, wind = a.act || e.state === 'recover' ? 0 : u;
  const f = feel(rig, e, a); p.key.rotation.z += f.lag('key', -f.x * f.hurt * 0.5, 80, 5); p.top.rotation.x += f.lag('top', f.z * f.hurt * 0.12, 60, 5);
  if (f.seen < 1) { const q = 4 * f.seen * (1 - f.seen); p.key.position.y += 0.25 * q; p.key.position.z += 0.2 * q; p.top.position.y += 0.05 * q; }
  if (a.act || e.state === 'recover') f.once('down'); if (a.mv > 0.5) { const q = sin(a.ph * 0.9); if (abs(q) > 0.3) f.said.delete('step'); else f.once('step'); }
  const step = sin(a.ph * 0.9), lift = [max(0, -step), max(0, step)]; let heat = 0.6 + sin(a.t * 1.7) * 0.12 + 1.6 * a.wu, loose = e.state === 'recover' ? 1 - ease(r * 3 - 2) : a.sg;
  R.rotation.z += step * 0.075 * a.mv; for (let i = 0; i < 2; i++) { p.legs[i].position.y += lift[i] * 0.34 * a.mv; p.legs[i].rotation.x -= cos(a.ph * 0.9) * (i ? 1 : -1) * 0.2 * a.mv; }
  p.top.position.y += sin(a.t * 1.3) * 0.045; p.key.position.y += sin(a.t * 1.3 - 0.6) * 0.03; p.key.rotation.z += sin(a.t * 0.6) * 0.03;
  if (id === 'stamp') { const s = a.act ? 1 : a.st; R.rotation.z += 0.2 * wind - 0.05 * s; p.legs[1].position.y += 1.05 * wind; p.legs[1].rotation.x -= 0.5 * wind; p.top.rotation.x += 0.1 * s; p.top.position.y -= 0.16 * s; }
  else if (id === 'quake') { const s = a.act ? 1 : a.st, j = ease(a.wu * 2 - 1) * (a.act || e.state === 'recover' ? 0 : 1); R.position.y += 0.8 * j; p.top.position.y += -0.35 * ease(a.wu * 2) * (1 - j) * (wind ? 1 : 0) - 0.3 * s; }
  else if (id === 'glare') { p.key.position.z += 0.3 * wind + (a.act ? 0.45 : 0); p.key.rotation.x += -0.22 * wind + (a.act ? 0.16 : 0); p.top.rotation.x -= 0.07 * wind; p.key.position.x += sin(a.t * 60) * 0.02 * a.wu; if (a.act) heat = 3; }
  else if (id === 'shed') { const s = wind + (a.act ? 1 : 0); p.top.rotation.y += sin(a.t * 24) * 0.075 * s; p.top.position.x += sin(a.t * 31) * 0.05 * s; }
  else if (id === 'stride') { const go = a.act ? 1 : 0; p.top.rotation.x += -0.2 * wind + 0.2 * go; p.legs[0].rotation.x += 0.35 * wind; p.legs[1].rotation.x += -0.6 * wind + (go ? sin(a.act * TAU) * 0.7 : 0); p.legs[0].rotation.x -= go ? sin(a.act * TAU) * 0.7 : 0; }
  else if (id === 'whistleup') p.key.rotation.x -= 0.35 * wind;
  if (loose > 0.01 && !dk) { p.key.position.y -= 0.22 * loose; p.key.position.z += 0.34 * loose; p.key.rotation.x += 0.24 * loose; p.key.rotation.z += sin(a.t * 5) * 0.09 * loose; }
  if (dk) { if (dk > 0.35) f.once('stone'); if (dk > 0.62) f.once('ruin'); vanish(rig, f, dk, 0.9); }
  if (dk) { const f = ease(dk * 1.6), g = ease(dk * 1.8 - 0.35); p.key.position.y -= 2.6 * f; p.key.position.z += 1.3 * f; p.key.rotation.x += 1.2 * f; p.legs[0].rotation.z += 0.42 * g; p.legs[1].rotation.z -= 0.42 * g; p.legs[0].position.x -= 0.6 * g; p.legs[1].position.x += 0.6 * g; p.top.position.y -= 1.9 * g; p.top.rotation.z += 0.12 * g; heat *= 1 - dk; }
  if (e.state === 'windup' && (id === 'glare' || id === 'quake')) f.gather(p.key, [0, 0.1, 0.6], a.wu, '#ff9a4a', id === 'quake' ? 3.2 : 2.4);
  if (id === 'stamp' && (a.act || a.st > 0.6)) f.swing('foot', p.legs[1], [0, -1.6, 0.5], [0, -2.45, 0.6], '#ffc9a0');
  p.seams.material.emissiveIntensity = heat; look(rig, e, a);
};
