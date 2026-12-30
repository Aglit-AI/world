// worldboss/bramblebody.js: the body of Bramblemaw, a piece of the fen that stood up. bodies.js poses it; its numbers are in data.js.
// A toad as wide as a barn with a hill on its back. Two dead thorn trees grow out of that hill, light glows in its throat and along its
// sides, vines hang from the branches, and between the trees sits one great flower. What each phase changes:
//   1 the flower is a bud and the lights are pond green   2 it opens, thorns break out, pink light   3 one tree snaps off, red light
//   build(rig, def, c, geo)     the parts, under the names bodies.js moves (sink, body, jaw, legL, legR, eyes, tongue, thorns, flower, petals)
//   live(e, rig, a, dt, b, q, L)  once a frame after the pose: vines, light, wind-ups, impacts, sky, entrance and fall
// Nothing here changes a rule: it is drawn by every player's game from what that game already knows.
import * as THREE from 'three';
import { G, heightAt } from '../../../../core.js';
import { toonMat, part, mergeGeometries } from '../../../../rendering/toon.js';
import * as epic from '../epic/index.js';
import * as wallow from './wallow.js';
import { clamp01, smooth } from './motion.js';
const { sin, cos, max, min, abs, hypot, PI } = Math, TAU = PI * 2;

export const SIZE = 1.25;
const SKIN = '#2f6650', BACK = '#1c4038', PALE = '#cdd09a', MOSS = '#5f8f3c', SOD = '#3c6a34', BARK = '#4b3a44', BARK2 = '#7d6058', BONE = '#f3e3c2', GUM = '#a83252', DEEP = '#2a0f26';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ground = (x, z) => max(heightAt(x, z), 0);
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const LIGHT = ['#8dfbd2', '#ff9ccb', '#ff5b3c'];

// ---- shapes --------------------------------------------------------------------------------------------------------------------
/** A round shape with bumps, painted by a rule: paint(x, y, z on the unit ball) -> colour. */
function lump(sx, sy, sz, paint, bump = 0.05, at = {}, w = 34, h = 24) {
  const g = new THREE.SphereGeometry(1, w, h), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + bump * (sin(x * 7 + z * 3) * sin(y * 6 + 1) + 0.6 * sin(z * 11 + y * 9) * sin(x * 10));
    c.set(paint(x, y, z)).toArray(col, i * 3); p.setXYZ(i, x * k * sx + (at.x || 0), y * k * sy + (at.y || 0), z * k * sz + (at.z || 0));
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
/** A limb through points: thick at first, thin at the end. */
function limb(pts, r0, r1, low, high, seg = 12, sides = 7) {
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, 1, sides), p = g.attributes.position, curve = g.parameters.path;
  const col = new Float32Array(p.count * 3), a = new THREE.Color(low), b = new THREE.Color(high), c = new THREE.Color(), o = V();
  for (let i = 0; i < p.count; i++) {
    const k = ((i / (sides + 1)) | 0) / seg, r = (r0 + (r1 - r0) * k ** 0.8) * (1 + 0.14 * sin(k * 19 + (i % (sides + 1)) * 2)); curve.getPointAt(k, o);
    p.setXYZ(i, o.x + (p.getX(i) - o.x) * r, o.y + (p.getY(i) - o.y) * r, o.z + (p.getZ(i) - o.z) * r); c.copy(a).lerp(b, k).toArray(col, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
const CONE = new THREE.ConeGeometry(1, 1, 6), BALL = new THREE.SphereGeometry(1, 12, 9), CYL = new THREE.CylinderGeometry(1, 1, 1, 8);
const q0 = new THREE.Quaternion(), e0 = new THREE.Euler(), UP = V(0, 1, 0), n0 = V();
/** A thorn at (x, y, z) that points along (nx, ny, nz). */
function thorn(x, y, z, nx, ny, nz, r, h, color) { e0.setFromQuaternion(q0.setFromUnitVectors(UP, n0.set(nx, ny, nz).normalize())); return part(CONE, color, { x: x + n0.x * h * 0.42, y: y + n0.y * h * 0.42, z: z + n0.z * h * 0.42, sx: r, sy: h, sz: r, rx: e0.x, ry: e0.y, rz: e0.z }); }
/** A dead thorn tree that leans out to the side s. tips: where its branches end, for the vines and the trails. */
function tree(s, tips) {
  const l = [], r = seeded(s > 0 ? 71 : 1933), limbTo = (pts, a, b) => { l.push(limb(pts, a, b, BARK, BARK2, 11, 6)); const e = pts[pts.length - 1]; tips.push(V(...e)); };
  l.push(limb([[0, -0.6, 0], [s * 0.35, 1.2, -0.1], [s * 0.2, 2.5, 0.25], [s * 0.95, 3.9, 0.1], [s * 1.5, 5.2, 0.4]], 0.5, 0.13, BARK, BARK2, 18, 8)); tips.push(V(s * 1.5, 5.2, 0.4));
  limbTo([[s * 0.25, 2.2, 0.2], [s * 1.3, 2.7, 0.7], [s * 2.2, 3.5, 0.9], [s * 3.0, 3.6, 1.2]], 0.26, 0.05);
  limbTo([[s * 0.5, 3.2, 0.2], [-s * 0.3, 4.1, 0.0], [-s * 0.5, 5.0, 0.5], [-s * 1.0, 5.7, 0.4]], 0.22, 0.05);
  limbTo([[s * 0.9, 3.8, 0.1], [s * 1.9, 4.6, -0.4], [s * 2.7, 5.5, -0.4], [s * 3.0, 6.4, 0]], 0.2, 0.04);
  limbTo([[s * 0.35, 1.5, 0], [s * 1.2, 1.7, -0.9], [s * 2.1, 2.3, -1.3]], 0.22, 0.05);
  for (let i = 0; i < 26; i++) { const t = tips[tips.length - 5 + (i % 5)], k = 0.35 + 0.6 * r(), a = r() * TAU; l.push(thorn(t.x * k + s * 0.12, 1 + (t.y - 1) * k, t.z * k, cos(a), 0.5, sin(a), 0.07, 0.5 + r() * 0.35, BONE)); }
  for (let i = 0; i < 4; i++) l.push(part(BALL, i % 2 ? MOSS : SOD, { x: s * (0.2 + i * 0.12), y: 0.3 + i * 0.65, z: 0.1, sx: 0.55 - i * 0.08, sy: 0.22, sz: 0.55 - i * 0.08 }));
  return l;
}

export function build(rig, def, c, geo) {
  const p = rig.p, grp = (o, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); o.add(g); return g; };
  const keep = (o) => { rig.nodes.push({ o, px: o.position.x, py: o.position.y, pz: o.position.z, rx: o.rotation.x, ry: o.rotation.y, rz: o.rotation.z, sx: o.scale.x, sy: o.scale.y, sz: o.scale.z }); return o; };
  const mesh = (o, name, make, x = 0, y = 0, z = 0, mat = rig.mat) => { const m = new THREE.Mesh(geo(name, make), mat); m.position.set(x, y, z); o.add(m); return m; };
  const plain = (m) => { m.userData.noOutline = m.userData.noShadow = true; return m; };
  rig.baseScale = SIZE * ((def.model && def.model.scale) || 1);
  p.sink = keep(grp(rig.root, 0, 0, 0));
  // the light in it: one material for every lamp on the body, so that a blow can make them all blaze
  rig.lamp = new THREE.MeshBasicMaterial({ color: LIGHT[0] }); rig.inner = new THREE.MeshBasicMaterial({ color: LIGHT[0], transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending });

  const skin = (x, y, z) => (y < -0.12 && z > -0.5 ? PALE : y > 0.5 ? BACK : sin(x * 9 + z * 5) * sin(y * 8 + z * 7) > 0.42 ? '#4a8a62' : SKIN);
  p.body = keep(mesh(p.sink, 'body', () => {
    const r = seeded(7717), l = [lump(3.05, 2.1, 2.95, skin, 0.05, { y: 2.1 }), lump(2.62, 1.6, 2.4, () => PALE, 0.03, { y: 1.7, z: 0.6 }, 24, 16)];
    l.push(lump(2.62, 0.82, 1.62, (x, y, z) => (y < -0.25 ? GUM : y > 0.55 ? BACK : skin(x, 0, z)), 0.05, { y: 2.98, z: 1.66 }, 30, 16));                       // the upper jaw
    l.push(part(CYL, DEEP, { y: 2.2, z: 1.8, sx: 2.15, sy: 0.1, sz: 1.25 }));
    for (const s of [-1, 1]) {
      l.push(lump(0.72, 0.62, 0.74, (x, y) => (y > 0.2 ? BACK : SKIN), 0.05, { x: s * 1.62, y: 3.66, z: 1.35 }, 16, 12));                                       // eye sockets under a heavy brow
      l.push(limb([[s * 0.72, 3.78, 2.1], [s * 1.2, 4.28, 2.2], [s * 1.9, 4.38, 1.85], [s * 2.5, 4.02, 1.1]], 0.3, 0.12, BACK, SKIN, 9, 6));
      for (let i = 0; i < 4; i++) l.push(thorn(s * (0.95 + i * 0.44), 4.2 + sin(i * 1.1) * 0.18, 2.12 - i * 0.24, s * (0.1 + i * 0.22), 1, 0.4 - i * 0.2, 0.13, 0.75 + (i % 2) * 0.35, BONE));
      l.push(part(BALL, DEEP, { x: s * 0.42, y: 3.42, z: 3.02, sx: 0.13, sy: 0.08, sz: 0.1 }));
      l.push(lump(1.25, 1.15, 1.5, skin, 0.05, { x: s * 2.3, y: 1.0, z: -1.2 }, 16, 12), limb([[s * 2.4, 0.4, -1.4], [s * 3.1, 0.2, -0.6], [s * 3.3, 0.16, 0.2]], 0.42, 0.2, SKIN, PALE, 7, 6));
      for (let i = 0; i < 3; i++) l.push(thorn(s * (3.05 + i * 0.26), 0.16, 0.2 - i * 0.14, s * 0.5 * i, -0.05, 1, 0.13, 0.55, BONE));
    }
    for (let i = -5; i <= 5; i++) l.push(part(CONE, BONE, { x: i * 0.41, y: 2.36, z: 3.08 - abs(i) * 0.15, sx: 0.12 + (i % 2 ? 0.05 : 0), sy: 0.5 + (i % 2 ? 0.34 : 0), sz: 0.12, rx: PI }));      // the upper teeth
    // the hill it carries: turf, stones, rushes and a cold pool in the middle
    l.push(lump(2.55, 1.0, 2.2, (x, y, z) => (y > 0.35 ? (sin(x * 12) * sin(z * 10) > 0 ? MOSS : '#74a544') : SOD), 0.12, { y: 3.45, z: -0.95 }, 24, 14));
    for (let i = 0; i < 14; i++) { const a = r() * TAU, d = 0.8 + r() * 1.5; l.push(limb([[sin(a) * d, 4.0, -0.95 + cos(a) * d * 0.8], [sin(a) * d * 1.08, 4.9, -0.95 + cos(a) * d * 0.85], [sin(a) * d * 1.3, 5.3 + r() * 0.7, -0.95 + cos(a) * d]], 0.06, 0.02, SOD, '#a8c05c', 5, 4)); }
    for (let i = 0; i < 9; i++) { const a = PI + (r() - 0.5) * 3.6, el = 0.05 + r() * 0.5; l.push(part(BALL, i % 3 ? '#6e7276' : MOSS, { x: sin(a) * 2.9 * cos(el), y: 2.2 + sin(el) * 2.1, z: cos(a) * 2.8 * cos(el), sx: 0.4, sy: 0.3, sz: 0.36 })); }
    for (let i = 0; i < 16; i++) { const a = PI + (r() - 0.5) * 4.2, el = 0.1 + r() * 0.7, x = sin(a) * cos(el), y = sin(el), z = cos(a) * cos(el); l.push(thorn(x * 2.95, 2.1 + y * 2, z * 2.85, x, y, z, 0.13, 0.7 + r() * 0.4, i % 2 ? BONE : BARK)); }
    return l;
  }));
  plain(mesh(p.body, 'lamps', () => {                                                          // mushrooms of light along its sides
    const l = [], r = seeded(5150);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = s * (0.75 + i * 0.2 + r() * 0.12), el = -0.05 + (i % 3) * 0.24, d = 0.12 + r() * 0.13; l.push(part(BALL, null, { x: sin(a) * 3.08 * cos(el), y: 2.15 + sin(el) * 2.15, z: cos(a) * 2.98 * cos(el), sx: d, sy: d * 0.8, sz: d })); }
    return l;
  }, 0, 0, 0, rig.lamp));

  p.eyes = [];
  const eyeMat = toonMat('#ffd84a', { emissive: '#ffb52a', emissiveIntensity: 0.85, rim: 0 }), black = toonMat('#160c20', { rim: 0 }), white = toonMat('#fffaf2', { rim: 0, emissive: '#fffaf2', emissiveIntensity: 0.5 });
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(BALL, eyeMat); eye.position.set(s * 1.62, 3.72, 1.82); eye.rotation.y = s * 0.2; eye.scale.setScalar(0.44); p.body.add(keep(eye)); p.eyes.push(eye);
    const slit = plain(new THREE.Mesh(BALL, black)); slit.position.z = 0.78; slit.scale.set(0.72, 0.24, 0.34); eye.add(slit);
    const spark = plain(new THREE.Mesh(BALL, white)); spark.position.set(-0.3, 0.36, 0.92); spark.scale.set(0.15, 0.15, 0.08); eye.add(spark);
  }
  p.jaw = keep(mesh(p.sink, 'jaw', () => {
    const l = [lump(2.52, 0.82, 1.78, (x, y) => (y > 0.3 ? GUM : y > -0.05 ? SKIN : PALE), 0.03, { y: -0.35, z: 0.55 }, 28, 14), part(CYL, DEEP, { y: 0.1, z: 0.62, sx: 2.2, sy: 0.08, sz: 1.5 }), part(BALL, '#d9587e', { y: 0.16, z: 0.45, sx: 1.05, sy: 0.24, sz: 1.0 })];
    for (let i = -5; i <= 5; i++) if (i) l.push(part(CONE, BONE, { x: i * 0.42, y: 0.42 + (abs(i) === 4 ? 0.26 : 0), z: 2.1 - abs(i) * 0.15, sx: abs(i) === 4 ? 0.2 : 0.13, sy: abs(i) === 4 ? 1.25 : 0.5 + (i % 2 ? 0.2 : 0), sz: 0.13, rz: -i * 0.03 }));
    return l;
  }, 0, 2.0, 1.15));
  // the throat: a bag of light under the jaw, and the glow that comes up between its teeth
  p.sac = keep(plain(mesh(p.jaw, 'sac', () => [part(BALL, null, { sx: 1.75, sy: 0.75, sz: 1.2 })], 0, -0.72, 0.55, rig.inner)));
  p.maw = keep(plain(mesh(p.sink, 'maw', () => [part(BALL, null, { sx: 1.7, sy: 0.55, sz: 0.9 })], 0, 2.2, 1.7, rig.inner)));
  p.tongue = mesh(p.sink, 'tongue', () => [part(CYL, '#d9587e', { rx: PI / 2, z: 0.5 }), part(BALL, '#ff86a4', { z: 1, sx: 1.7, sy: 1.7, sz: 0.05 })], 0, 2.0, 2.4);
  p.tongue.scale.set(0.34, 0.26, 1); p.tongue.visible = false; keep(p.tongue); plain(p.tongue);
  const leg = (s) => () => {
    const l = [lump(0.78, 1.15, 0.84, skin, 0.05, { y: -0.42 }, 14, 10), limb([[0, -0.7, 0.1], [s * 0.2, -1.0, 0.55], [s * 0.15, -1.1, 1.0]], 0.46, 0.34, SKIN, SKIN, 6, 7), lump(0.95, 0.2, 0.8, () => '#7fa276', 0.03, { x: s * 0.1, y: -1.12, z: 1.05 }, 14, 8)];
    for (let i = -1.5; i <= 1.5; i++) l.push(limb([[s * 0.1 + i * 0.3, -1.05, 1.0], [s * 0.1 + i * 0.5, -0.98, 1.6], [s * 0.1 + i * 0.62, -1.12, 2.0]], 0.2, 0.13, SKIN, PALE, 5, 6), thorn(s * 0.1 + i * 0.64, -1.12, 1.98, i * 0.2, -0.15, 1, 0.11, 0.6, BONE));
    for (let i = 0; i < 3; i++) l.push(thorn(s * 0.6, 0.2 - i * 0.35, -0.2 + i * 0.1, s, 0.5, -0.2, 0.12, 0.6, BONE));
    return l;
  };
  p.legL = keep(mesh(p.sink, 'legL', leg(-1), -2.12, 1.3, 1.5)); p.legR = keep(mesh(p.sink, 'legR', leg(1), 2.12, 1.3, 1.5));
  p.thorns = keep(mesh(p.sink, 'thorns', () => {
    const l = [], r = seeded(3131);
    for (let i = 0; i < 20; i++) { const a = PI + (r() - 0.5) * 4.4, el = 0.1 + r() * 1.05, x = cos(el) * sin(a), y = sin(el), z = cos(el) * cos(a), h = 1.3 + r() * 1.5; l.push(limb([[x * 2.7, y * 1.9, z * 2.6], [x * 3.3, y * 2.4 + h * 0.3, z * 3.2], [x * (3.2 + h * 0.3), y * 2.4 + h, z * (3.1 + h * 0.3)]], 0.3, 0.02, '#7c2f4e', BONE, 7, 6)); }
    return l;
  }, 0, 2.1, 0));
  // the trees, and the light in their branches
  rig.tips = { L: [], R: [] };
  for (const [k, s] of [['L', -1], ['R', 1]]) {
    const list = tree(s, rig.tips[k]), g = keep(grp(p.sink, s * 1.35, 3.9, -0.95)); p['tree' + k] = g; mesh(g, 'tree' + k, () => list);
    plain(mesh(g, 'fruit' + k, () => rig.tips[k].map((t, i) => part(BALL, null, { x: t.x, y: t.y - 0.25, z: t.z, sx: 0.17, sy: 0.24 + (i % 2) * 0.1, sz: 0.17 })), 0, 0, 0, rig.lamp));
  }
  p.stump = keep(mesh(p.sink, 'stump', () => [limb([[0, -0.6, 0], [0.3, 0.5, -0.05], [0.4, 1.2, 0.05]], 0.52, 0.34, BARK, BARK2, 6, 8), ...[0, 1, 2, 3, 4].map((i) => thorn(0.4 + 0.22 * cos(i * 1.26), 1.15, 0.05 + 0.22 * sin(i * 1.26), 0.3 * cos(i * 1.26), 1, 0.3 * sin(i * 1.26), 0.13, 0.6 + (i % 2) * 0.5, '#e8b48a'))], 1.35, 3.9, -0.95)); p.stump.visible = false;
  // the flower: six great petals, six small ones and a heart of light
  p.flower = keep(grp(p.sink, 0, 4.35, -0.75)); p.flower.rotation.x = 0.3;
  mesh(p.flower, 'bud', () => [part(CYL, SOD, { y: 0.2, sx: 0.24, sy: 0.9, sz: 0.24 }), ...[0, 1, 2, 3, 4].map((i) => part(BALL, SOD, { x: sin(i * 1.257) * 0.42, z: cos(i * 1.257) * 0.42, y: 0.55, sx: 0.3, sy: 0.12, sz: 0.3 }))]);
  plain(mesh(p.flower, 'heart', () => { const l = [part(BALL, null, { y: 0.78, sx: 0.42, sy: 0.32, sz: 0.42 })]; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; l.push(part(CYL, null, { x: sin(a) * 0.38, z: cos(a) * 0.38, y: 1.15, sx: 0.025, sy: 0.7, sz: 0.025, rx: cos(a) * 0.4, rz: -sin(a) * 0.4 }), part(BALL, null, { x: sin(a) * 0.53, z: cos(a) * 0.53, y: 1.5, s: 0.08 })); } return l; }, 0, 0, 0, rig.lamp));
  const petal = (len, wide, a, b) => () => { const g = new THREE.SphereGeometry(1, 14, 9), v = g.attributes.position, col = new Float32Array(v.count * 3), A = new THREE.Color(a), B = new THREE.Color(b), C = new THREE.Color(); for (let i = 0; i < v.count; i++) { const k = (v.getZ(i) + 1) / 2, y = v.getY(i); C.copy(A).lerp(B, smooth(k)).toArray(col, i * 3); v.setXYZ(i, v.getX(i) * wide * (0.55 + 0.75 * k), y * 0.07 + 0.5 * k * k + 0.12 * abs(v.getX(i)), k * len); } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return [g]; };
  p.petals = [];
  for (let i = 0; i < 6; i++) { const m = mesh(p.flower, 'petal', petal(2.1, 0.72, '#8c2360', '#ff9cc4'), 0, 0.7, 0); m.rotation.order = 'YXZ'; m.rotation.y = i * TAU / 6; keep(m); p.petals.push(m); }
  p.ruff = keep(mesh(p.flower, 'ruff', () => { const g = petal(1.25, 0.42, '#d23f86', '#ffe0ea')()[0], l = []; for (let i = 0; i < 6; i++) l.push(part(g, null, { rx: -0.55 }).rotateY((i + 0.5) * TAU / 6)); return l; }, 0, 0.8, 0));
  vines(rig);
  rig.veil = [rig.vineMat, rig.lamp, rig.inner];
}

// ---- vines: strings of points that hang from the branches and are dragged along ---------------------------------------------------
const N = 7, SEG = 0.5;
function vines(rig) {
  const from = []; for (const k of ['L', 'R']) rig.tips[k].forEach((t, i) => { from.push({ g: rig.p['tree' + k], at: V(t.x * 0.98, t.y - 0.05, t.z), n: 0.75 + (i % 3) * 0.3, k }); if (i) from.push({ g: rig.p['tree' + k], at: V(t.x * 0.62, 1.2 + (t.y - 1.2) * 0.66, t.z * 0.6), n: 0.6 + (i % 2) * 0.35, k }); });
  const n = from.length * N * 2, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [], c = new THREE.Color(), a = new THREE.Color('#2c5236'), b = new THREE.Color('#9cc25e');
  from.forEach((s, i) => { s.x = new Float32Array(N * 3); s.o = new Float32Array(N * 3); s.on = false; for (let j = 0; j < N; j++) for (let k = 0; k < 2; k++) { const q = (i * N + j) * 2 + k; c.copy(a).lerp(b, j / N * (k ? 1 : 0.6)).toArray(col, q * 3); if (j < N - 1 && !k) idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  rig.vineMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, color: '#b8b8c8' });
  const m = new THREE.Mesh(g, rig.vineMat); m.frustumCulled = false; m.matrixAutoUpdate = false; m.userData.noOutline = m.userData.noShadow = true; rig.outer.add(m); rig.vines = { m, from, pos };
}
const top = V(), wind = V(), eyeAt = V();
function swing(rig, dt, t, gust) {
  const { m, from, pos } = rig.vines, h = min(dt, 1 / 30), h2 = h * h, keep = Math.exp(-1.2 * h), S = rig.baseScale, less = epic.rich() < 0.6;
  m.matrix.copy(rig.outer.matrixWorld).invert(); m.matrixWorldNeedsUpdate = true; eyeAt.copy(G.cam);
  for (let i = 0; i < from.length; i++) {
    const s = from[i], X = s.x, O = s.o, base = i * N * 6, off = !s.g.visible || (less && i % 2 === 1);
    if (off) { pos.fill(0, base, base + N * 6); s.on = false; continue; }
    top.copy(s.at); s.g.localToWorld(top); const L = SEG * s.n * S;
    if (!s.on || hypot(X[0] - top.x, X[1] - top.y, X[2] - top.z) > 8) { s.on = true; for (let j = 0; j < N; j++) { X[j * 3] = O[j * 3] = top.x; X[j * 3 + 1] = O[j * 3 + 1] = top.y - j * L; X[j * 3 + 2] = O[j * 3 + 2] = top.z; } }
    X[0] = top.x; X[1] = top.y; X[2] = top.z;
    for (let j = 1; j < N; j++) {
      const q = j * 3, x = X[q], y = X[q + 1], z = X[q + 2], w = 1.6 + gust; X[q] += (x - O[q]) * keep + (sin(t * 1.4 + i + j * 0.5) * w + wind.x) * h2; X[q + 1] += (y - O[q + 1]) * keep + (-13 + wind.y) * h2; X[q + 2] += (z - O[q + 2]) * keep + (cos(t * 1.1 + i * 2 + j * 0.4) * w + wind.z) * h2; O[q] = x; O[q + 1] = y; O[q + 2] = z;
    }
    for (let k = 0; k < 2; k++) for (let j = 1; j < N; j++) { const u = (j - 1) * 3, v = j * 3, dx = X[v] - X[u], dy = X[v + 1] - X[u + 1], dz = X[v + 2] - X[u + 2], d = hypot(dx, dy, dz) || 1e-4, f = (d - L) / d, w = j === 1 ? 1 : 0.5; X[v] -= dx * f * w; X[v + 1] -= dy * f * w; X[v + 2] -= dz * f * w; if (j > 1) { X[u] += dx * f * 0.5; X[u + 1] += dy * f * 0.5; X[u + 2] += dz * f * 0.5; } }
    const ex = eyeAt.x - top.x, ez = eyeAt.z - top.z, el = hypot(ex, ez) || 1, sx = ez / el, sz = -ex / el;
    for (let j = 0; j < N; j++) { const w = (j === N - 1 ? 0.02 : 0.07 + 0.09 * (j % 2)) * S, q = base + j * 6; pos[q] = X[j * 3] - sx * w; pos[q + 1] = X[j * 3 + 1]; pos[q + 2] = X[j * 3 + 2] - sz * w; pos[q + 3] = X[j * 3] + sx * w; pos[q + 4] = X[j * 3 + 1] + 0.12 * (j % 2); pos[q + 5] = X[j * 3 + 2] + sz * w; }
  }
  m.geometry.attributes.position.needsUpdate = true; wind.multiplyScalar(Math.exp(-3 * dt));
}

// ---- what happens around it ----------------------------------------------------------------------------------------------------
const SKY = [{ sun: '#dcecaa', shade: '#3e5f68', haze: '#4b7c70', low: '#86ab78', high: '#17363f', rim: '#e6ffb4', dark: 0.5, thick: 1.4 },
  { sun: '#ffc6b8', shade: '#5c4272', haze: '#7c4870', low: '#cc708c', high: '#2a173c', rim: '#ffb4d2', dark: 0.6, thick: 1.5 },
  { sun: '#ffa27c', shade: '#4a284e', haze: '#5e2440', low: '#c84450', high: '#170a20', rim: '#ff9070', dark: 0.74, thick: 1.8 }];
const DAWN = { sun: '#ffe6bc', shade: '#86a8a0', haze: '#ffd8d8', low: '#ffd0c4', high: '#6cb0d0', rim: '#fff0c8', dark: 0.12, thick: 0.8 };
const MUD = { stone: '#5c5648', dusty: '#b9b79a' }, WET = { stone: '#5c5648', dusty: '#c8ece4', color: '#9fe8ff' };
// what each blow does to the ground when it lands: how far ahead of its feet, and how hard
const HITS = { chomp: { z: 5.2, power: 0.6, r: 5.5 }, bellyflop: { z: 0, power: 1.25, r: 9.5, ...WET }, tongue: { z: 0, power: 0.55, r: 4.5, ...WET, tip: true }, hatch: { z: 0, power: 0.4, r: 5, crack: false }, rootwall: { z: 2.4, power: 0.95, r: 8 }, lastgulp: { z: 6.4, power: 1.15, r: 12 } };
const tint = new THREE.Color(), hot = new THREE.Color('#fff4d8'), at = V(), far = V();
const put = (o, x, y, z, out = at) => o.localToWorld(out.set(x, y, z));
let seen = -1e9;

export function live(e, rig, a, dt, b, q, L) {
  const p = rig.p, S = rig.baseScale, ph = min(2, max(0, e._phase || 0)), asleep = e.state === 'dormant', t = a.t, d = hypot(G.player.pos.x - e.x, G.player.pos.z - e.z), near = d < 75;
  if (L.stage === undefined) { L.stage = asleep ? -1 : ph; L.broken = !asleep && ph >= 2; L.blaze = 0; L.gust = 0; }
  if (asleep) { L.stage = -1; L.broken = L.fell = false; L.open = 0; }
  const id = b.on ? b.a.id : '', wound = b.on && b.t < b.W ? clamp01(b.t / b.W) : 0, dying = e._dying ? e._deathT : -1;
  rig.outer.updateMatrixWorld(true);

  // the trees sway a moment after the body; the broken one is gone
  const sway = 0.03 * sin(t * 0.9), jolt = L.hit.v * 0.05 + 0.02 * L.gust * sin(t * 23);
  p.treeL.rotation.z += sway - 0.1 * L.tip.v - q.roll * 0.12; p.treeR.rotation.z += sway * 0.8 - 0.1 * L.tip.v - q.roll * 0.12;
  p.treeL.rotation.x += jolt - q.pitch * 0.18; p.treeR.rotation.x += jolt - q.pitch * 0.18; p.treeR.visible = !L.broken; p.stump.visible = L.broken;

  // light: pond green, pink, red. It breathes with it, blazes before a blow and goes out when it falls
  const want = max(wound * wound, id === 'lastgulp' ? wound : 0, e.state === 'intro' ? smooth(a.intro * 2.4) : 0);
  L.blaze += (want - L.blaze) * (1 - Math.exp(-9 * dt)); L.gust *= Math.exp(-2.2 * dt);
  if (rig.bubble) rig.bubble.position.y = e.height * 0.62 * (1 - 0.6 * clamp01(abs(q.roll)));
  const life = asleep ? 0.35 : dying >= 0 ? max(0.05, 1 - dying / 2.6) : 1, pulse = 0.72 + 0.16 * sin(t * (1.6 + ph)) + 0.5 * L.blaze;
  tint.set(LIGHT[asleep ? 0 : ph]); rig.glow = rig.glow || new THREE.Color(LIGHT[0]); rig.glow.lerp(tint, 1 - Math.exp(-2.5 * dt));
  rig.lamp.color.copy(rig.glow).lerp(hot, 0.45 * L.blaze).multiplyScalar(pulse * life + 0.08); rig.inner.color.copy(rig.glow); if (!(rig.thin > 0)) rig.inner.opacity = life * (0.16 + 0.1 * a.bloom + 0.55 * L.blaze) * (epic.calm() ? 0.7 : 1);
  p.sac.scale.multiplyScalar(1 + 0.32 * q.puff + 0.03 * sin(t * 1.5)); p.maw.scale.y *= 1 + 0.9 * max(0, q.jaw);
  p.ruff.scale.multiplyScalar(0.25 + 0.75 * a.bloom); p.ruff.rotation.y += 0.05 * sin(t * 1.2);
  if (L.x0 !== undefined && dt > 0) { wind.x -= (e.x - L.x0) / dt * 0.5 * dt * 8; wind.z -= (e.z - L.z0) / dt * 0.5 * dt * 8; } L.x0 = e.x; L.z0 = e.z;
  if (near || d < 110) swing(rig, dt, t, L.gust * 6);
  if (asleep || !near) return;

  // the sky, the ring of roots and the camera
  if (dying > 2.4) { epic.mood(DAWN); wallow.want(e, 0, 0); } else { epic.mood(SKY[ph]); wallow.want(e, ph, max(L.blaze * 0.6, id === 'lastgulp' ? wound : 0)); if (id === 'lastgulp') epic.back('maw', 9); }
  if (Math.random() < dt * (3 + 3 * ph)) epic.embers(e.x, e.z, { r: 20, n: 2, h: 7, rise: 1.4, color: LIGHT[ph] });
  put(p.treeL, rig.tips.L[3].x, rig.tips.L[3].y, rig.tips.L[3].z);

  // a new phase: the body and the fen change with it
  if (e.state === 'intro' && L.stage !== ph) { L.stage = ph; L.intro = 0; }
  if (e.state === 'intro') enter(e, rig, dt, ph, L); else L.intro = undefined;
  if (dying >= 0) { fall(e, rig, dying, dt, L); return; }

  // the wind-up shows where the blow will come from
  const color = LIGHT[ph], o = { color, r: 3.5 };
  if (wound) {
    if (id === 'sporeLob' || id === 'hatch') put(p.flower, 0, 1.1, 0); else if (id === 'thrash') put(p.treeL, 0, 3, 0); else if (id === 'rootwall') put(p.sink, 0, 1.2, 3.2); else put(p.sink, 0, 2.2, 2.9);
    o.r = id === 'lastgulp' ? 3 + 2.2 * wound : id === 'bellyflop' ? 5 : 3.8; epic.glow('maw', at.x, at.y, at.z, id === 'lastgulp' ? 0.75 * wound : wound * wound, o);
    if (id === 'lastgulp') { L.gust = 1; const g = 6 + 9 * Math.random(), y = e.yaw + (Math.random() - 0.5) * 1.8; if (Math.random() < dt * 26) epic.dust(e.x + sin(y) * g, e.z + cos(y) * g, { r: 1.5, power: 0.3, n: 2, color: MUD.dusty }); }
    if (id === 'rootwall' && Math.random() < dt * 14) epic.dust(e.x + (Math.random() - 0.5) * 9, e.z + (Math.random() - 0.5) * 9, { r: 1, power: 0.35, n: 2, color: MUD.dusty });
  }
  if (id === 'tongue' && p.tongue.visible) { put(p.tongue, 0, 0, 0.4); put(p.tongue, 0, 0, 1, far); epic.trail('maw', at.x, at.y, at.z, far.x, far.y, far.z, { color: '#ff9ab4', life: 0.16 }); }
  if (id === 'thrash' && b.t > b.W && b.t < b.W + b.act) {
    for (const k of L.broken ? ['L'] : ['L', 'R']) { const T = rig.tips[k]; put(p['tree' + k], T[1].x * 0.5, T[1].y * 0.6, 0); put(p['tree' + k], T[1].x, T[1].y, T[1].z, far); epic.trail('maw' + k, at.x, at.y, at.z, far.x, far.y, far.z, { color, life: 0.34 }); }
    if (Math.random() < dt * 24) epic.dust(e.x + (Math.random() - 0.5) * 6, e.z + (Math.random() - 0.5) * 6, { r: 3, power: 0.6, n: 4, color: MUD.dusty }); L.gust = 0.8;
  }
  if (id === 'sporeLob' && b.t > b.W && b.t < b.W + b.act && Math.random() < dt * 20) { put(p.flower, 0, 1.4, 0); epic.sparks(at.x, at.y, at.z, { n: 5, power: 1.1, color, dy: 1 }); }
  // and the ground shows where it landed
  if (b.on && b.t >= b.W && L.struck !== e._atkN) {
    L.struck = e._atkN; const h = HITS[id]; L.gust = 1.2;
    if (h) {
      let x = e.x + sin(e.yaw) * h.z, z = e.z + cos(e.yaw) * h.z; if (h.tip) { put(p.tongue, 0, 0, 1); x = at.x; z = at.z; }
      epic.impact(x, z, { ...MUD, color, ...h });
      if (id === 'bellyflop') { wallow.splash(e.x, e.z); wind.y += 120; }
      if (id === 'rootwall') wallow.wave(e.x, e.z, b.a, e.radius * 0.5);
      if (id === 'hatch') { put(p.flower, 0, 1.2, 0); epic.sparks(at.x, at.y, at.z, { n: 26, power: 1.4, color, dy: 1 }); }
      if (id === 'lastgulp') epic.hold(0.9);
    }
  }
}

function enter(e, rig, dt, ph, L) {
  const was = L.intro || 0, now = (L.intro = was + dt), at_ = (s) => was < s && now >= s, x = e.x, z = e.z, y = ground(x, z), fx = sin(e.yaw), fz = cos(e.yaw), side = (k) => [x + fx * k[0] + fz * k[1], z + fz * k[0] - fx * k[1]];
  if (was === 0) {
    if (ph === 0 && G.time.now - seen > 20) {                                                   // seen once: low over the pond, up along the trees, to its face
      seen = G.time.now; const [ax, az] = side([19, -7]), [bx, bz] = side([13.5, 3.5]);
      epic.shot({ from: { x: ax, y: y + 1.3, z: az }, to: { x: bx, y: y + 2.6, z: bz }, look: { x, y: y + 5.5, z }, lookTo: { x, y: y + 5.8, z }, dur: e._introDur + 0.2 });
    } else if (ph) { const [ax, az] = side([13, ph === 1 ? 8 : -8]), [bx, bz] = side([15, ph === 1 ? 4 : -4]); epic.phaseShot({ from: { x: ax, y: y + 7, z: az }, to: { x: bx, y: y + 9, z: bz }, look: { x, y: y + 6.5, z }, dur: 2.4, ease: 0.4 }); }
    epic.impact(x, z, { ...MUD, power: ph ? 0.8 : 0.5, color: LIGHT[ph], r: 9, still: ph === 0 });
  }
  const D = e._introDur;
  if (ph === 0) {                                                                               // the pond trembles, stands up and roars
    if (now < D * 0.55 && Math.random() < dt * 18) { const a = Math.random() * TAU, r = 3 + Math.random() * 4; epic.dust(x + sin(a) * r, z + cos(a) * r, { r: 1, power: 0.7, n: 3, color: WET.dusty, up: 2 }); L.gust = 0.8; }
    if (at_(D * 0.3)) { wallow.splash(x, z); epic.impact(x, z, { ...MUD, ...WET, power: 1, r: 11 }); wind.y += 90; }
    if (at_(D * 0.3)) epic.card(e.name, e.def.title, { color: '#e4ffc0', dur: D * 0.72 });
    if (at_(D * 0.55)) roar(e, rig, L, ph);
  } else {
    if (at_(D * 0.38)) { epic.surge(x, y + 7, z, LIGHT[ph]); roar(e, rig, L, ph); epic.flash(LIGHT[ph], 0.4); put(rig.p.flower, 0, 1.2, 0); epic.sparks(at.x, at.y, at.z, { n: 40, power: 1.7, color: LIGHT[ph], dy: 1 }); epic.embers(x, z, { r: 8, n: 26, h: 9, rise: 3, color: ph === 1 ? '#ffb4d2' : LIGHT[2] }); }
    if (ph === 2 && !L.broken && now > D * 0.38) { L.broken = true; wallow.timber(rig.p.treeR); put(rig.p.stump, 0.4, 1.2, 0); epic.sparks(at.x, at.y, at.z, { n: 30, power: 1.5, color: '#ffc28a', dy: 1 }); epic.debris(at.x, at.z, { r: 1.5, n: 9, power: 1, color: BARK2 }); epic.hold(0.6); }
  }
  if (now > D * 0.55 && now < D * 0.92) { L.gust = 1.2; if (Math.random() < dt * 10) epic.kick(0.14); }
}
/** The roar goes out over the ground as rings. */
function roar(e, rig, L, ph) { for (let i = 0; i < 3; i++) epic.ring(e.x, e.z, { r: 14 + i * 5, dur: 0.9, color: LIGHT[ph], wait: i * 0.18 }); epic.kick(0.8); wind.x -= sin(e.yaw) * 60; wind.z -= cos(e.yaw) * 60; L.gust = 1.4; }

/** It rears up once more, topples forward, and where it lies the fen comes into flower. */
export const LAND = 1.7;
function fall(e, rig, t, dt, L) {
  const p = rig.p;
  if (!L.fell && t >= LAND) { L.fell = true; epic.impact(e.x + sin(e.yaw) * 2, e.z + cos(e.yaw) * 2, { ...MUD, power: 1.5, r: 13, color: LIGHT[2] }); epic.hold(0.7); wallow.splash(e.x, e.z); wind.y += 160; L.gust = 1.4; }
  if (t > 2.4 && !L.bloomed) { L.bloomed = true; wallow.bloom(e.x, e.z); for (let i = 0; i < 3; i++) epic.ring(e.x, e.z, { r: 12 + i * 5, dur: 1.6, color: '#ffd0e0', wait: i * 0.35 }); }
  if (t > 2.4 && t < 6.6 && Math.random() < dt * 26) epic.embers(e.x, e.z, { r: 7, n: 3, h: 6, rise: 3.6, color: Math.random() < 0.5 ? '#ffc4dc' : '#fff0b8' });
}
