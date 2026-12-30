// =============================================================================
// gestures/props.js - the everyday things people hold, all modelled here in code.
//   make(name) -> { name, o, grip: { R, L }, at: { point: [x, y, z] }, move(part, fn), dispose() }
// Sizes are metres for a figure 1.6 m tall; the engine scales a thing with whoever holds it.
// A grip says how a hand holds the thing, in the thing's own space:
//   p     the point the hand closes around
//   up    the way the thumb side of the fist points
//   palm  the way the palm faces
//   hold, r  the shared hold and the thickness, from HOLD below
// Right-hand tools with their shaft along y have palm [1, 0, 0], so the thing's own +z is where the fingers point.
// Moving parts are children named in `parts`, so a bell's clapper or a bellows can move on its own.
// =============================================================================
import * as THREE from 'three';
import { toonMat, addOutline, part, mergeGeometries, canvasTexture } from '../../rendering/toon.js';

const PI = Math.PI, H = PI / 2;
const WOOD = '#a8703f', DARK = '#7a4c2c', BRASS = '#e0b45a', IRON = '#7f8794', STEEL = '#c3ccd6', CREAM = '#fff3dc', CLAY = '#c9764a', TEAL = '#3f8f8a', INK = '#2f2a4a';
const cyl = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), ring = (r, t, n = 24, arc = PI * 2) => new THREE.TorusGeometry(r, t, 8, n, arc);
const lathe = (pts, n = 18) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
/** Pieces [geometry, colour, place] as one mesh with one ink line. */
function solid(list, line = 0.004, both = false) {
  const g = mergeGeometries(list.map(([geo, c, t]) => part(geo, c, t || {})));
  for (const [geo] of list) geo.dispose();
  const m = new THREE.Mesh(g, toonMat('#ffffff', { vertexColors: true, side: both ? THREE.DoubleSide : THREE.FrontSide }));
  m.castShadow = true; m.frustumCulled = false; if (line) addOutline(m, line).frustumCulled = false;
  return m;
}
const flat = (color) => new THREE.MeshBasicMaterial({ color });
/** A sheet of paper, w wide and h high in x and y, drawn on by `draw`, a little curved. Its writing faces +z. */
function sheet(w, h, draw, bend = 0.02) {
  const g = new THREE.PlaneGeometry(w, h, 10, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, -bend * (1 - Math.pow(p.getX(i) / (w / 2), 2)));
  g.computeVertexNormals();
  const tex = canvasTexture(256, Math.round(256 * h / w), draw), o = new THREE.Group();
  const front = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex, side: THREE.FrontSide })), back = new THREE.Mesh(g, toonMat('#eadbb8', { side: THREE.BackSide }));
  for (const m of [front, back]) { m.castShadow = m === front; m.frustumCulled = false; o.add(m); }
  o.userData.free = () => { tex.dispose(); front.material.dispose(); };
  return o;
}
const paper = (c, w, h, col = '#f8ecd0') => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(122,84,44,.5)'; c.lineWidth = 5; c.strokeRect(5, 5, w - 10, h - 10); };
const lines = (c, w, h, n, seed) => { c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const y = h * (0.2 + 0.66 * i / n); let x = w * 0.12; while (x < w * 0.86) { const l = w * (0.05 + 0.09 * Math.abs(Math.sin(seed + i * 5.1 + x))); c.beginPath(); c.moveTo(x, y); c.lineTo(Math.min(x + l, w * 0.88), y); c.stroke(); x += l + w * 0.035; } } };

const shaft = (y = 0) => ({ p: [0, y, 0], up: [0, 1, 0], palm: [1, 0, 0] });
const _hq = new THREE.Quaternion(); let haloTex = null;
const haloMap = () => haloTex || (haloTex = canvasTexture(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,214,130,.95)'); g.addColorStop(0.3, 'rgba(255,186,90,.38)'); g.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }));
/** Each maker returns { o, R?, L?, at?, parts? }. */
const MAKE = {
  // ---- food and drink
  flask() {
    const o = solid([[lathe([[0, 0], [0.036, 0.003], [0.052, 0.035], [0.05, 0.075], [0.026, 0.108], [0.018, 0.125], [0.018, 0.158], [0.024, 0.165], [0.016, 0.165], [0.012, 0.13]]), '#7fc9b8'], [cyl(0.0535, 0.0535, 0.018, 18), CREAM, { y: 0.056 }]], 0.0035);
    return { o, R: { p: [0, 0.055, 0], up: [0, 1, 0], palm: [1, 0, 0] }, at: { rim: [0, 0.166, 0] } };
  },
  cup() {
    const o = solid([[lathe([[0, 0], [0.032, 0], [0.036, 0.008], [0.041, 0.085], [0.037, 0.085], [0.032, 0.012], [0, 0.012]]), CLAY], [cyl(0.0365, 0.036, 0.002, 18), '#7a4a2c', { y: 0.072 }], [ring(0.024, 0.006, 14, PI), CLAY, { x: -0.04, y: 0.044, rz: H }], [cyl(0.0412, 0.0405, 0.012, 18), CREAM, { y: 0.066 }]], 0.0035);
    return { o, R: { p: [0, 0.044, 0], up: [0, 1, 0], palm: [1, 0, 0] }, at: { rim: [0, 0.086, -0.038] } };
  },
  bun() {
    const o = solid([[ball(0.052, 18, 12), '#d99a4e', { sy: 0.68 }], [ball(0.046, 16, 10), '#f3d9a0', { y: -0.012, sy: 0.6 }], ...[-0.022, 0, 0.022].map((x) => [box(0.005, 0.004, 0.05), '#f8e4b8', { x, y: 0.033 - Math.abs(x) * 0.18, rz: -x * 7, ry: 0.4 }])], 0.0035);
    return { o, R: { p: [-0.018, 0, 0.018], up: [0, 1, 0], palm: [0.35, 0, -0.94] }, at: { bite: [0, 0, -0.05] } };
  },
  bowl() {
    const o = solid([[lathe([[0, 0], [0.03, 0], [0.034, 0.008], [0.062, 0.03], [0.075, 0.064], [0.07, 0.064], [0.056, 0.034], [0, 0.014]], 22), TEAL], [cyl(0.0655, 0.06, 0.003, 22), '#e2a24a', { y: 0.05 }], [ball(0.012), '#e8693c', { x: 0.02, y: 0.052, sy: 0.5 }], [ball(0.011), '#7fa04a', { x: -0.022, y: 0.052, z: 0.014, sy: 0.5 }], [ball(0.012), CREAM, { x: 0.002, y: 0.052, z: -0.026, sy: 0.5 }]], 0.0035);
    return { o, L: { p: [0, 0.002, 0], up: [0.85, 0, 0.5], palm: [0, 1, 0] }, at: { food: [0, 0.052, 0] } };
  },
  spoon() {
    const o = solid([[cyl(0.0045, 0.006, 0.15, 8), WOOD, { y: 0.02 }], [ball(0.019, 12, 8), WOOD, { y: 0.106, sy: 1.25, sz: 0.42 }]], 0.003);
    return { o, R: { p: [0, -0.01, 0], up: [0, 1, 0], palm: [0, 0, 1] }, at: { tip: [0, 0.118, 0.004] } };
  },
  // ---- light and weather
  lantern() {
    const o = solid([[ring(0.038, 0.005, 20), BRASS, { y: -0.036 }], [lathe([[0, 0], [0.026, -0.004], [0.052, -0.034], [0.05, -0.04], [0, -0.034]]), TEAL, { y: -0.078 }], [cyl(0.05, 0.044, 0.018, 16), TEAL, { y: -0.226 }],
      ...[0, 1, 2, 3].map((i) => [cyl(0.0035, 0.0035, 0.1, 6), BRASS, { x: Math.cos(i * H + PI / 4) * 0.043, z: Math.sin(i * H + PI / 4) * 0.043, y: -0.166 }])], 0.0035);
    const glow = new THREE.Mesh(ball(0.031, 14, 10), flat('#fff0b0')); glow.scale.y = 1.25; glow.position.y = -0.166; glow.userData.noOutline = true; o.add(glow);
const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: haloMap(), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); halo.position.y = -0.166; halo.userData.noOutline = true; halo.onBeforeRender = (r, sc, cam) => { halo.parent.getWorldQuaternion(_hq).invert(); halo.quaternion.copy(_hq.multiply(cam.quaternion)); }; o.add(halo);   // no real light: one more would rebuild every material
    return { o, R: { p: [0, 0, 0], up: [1, 0, 0], palm: [0, -1, 0] }, parts: { glow, halo }, hang: true };
  },
  umbrella() {
    // eight waxed panels with a scalloped edge
    const N = 8, R = 0.62, g = new THREE.BufferGeometry(), P = [], C = [], a = new THREE.Color('#d9603f'), b = new THREE.Color('#ffd9a0'), row = 6, seg = N * 4, at = (i, j) => { const u = i / seg * PI * 2, v = j / row, rib = Math.abs(Math.sin(u * N / 2)), r = R * v * (1 - 0.05 * v * rib); return [Math.cos(u) * r, 0.8 - 0.25 * v * v + 0.03 * v * v * rib, Math.sin(u) * r]; };
    for (let i = 0; i < seg; i++) for (let j = 0; j < row; j++) { const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], c = (i >> 2) % 2 || j === row - 1 ? a : b; for (const k of [0, 1, 2, 0, 2, 3]) { P.push(...q[k]); C.push(c.r, c.g, c.b); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
    const o = new THREE.Group(), top = new THREE.Mesh(g, toonMat('#ffffff', { vertexColors: true, side: THREE.DoubleSide })); top.castShadow = true; top.frustumCulled = false; o.add(top);
    o.add(solid([[cyl(0.008, 0.008, 0.92, 8), DARK, { y: 0.38 }], [cyl(0.014, 0.014, 0.13, 10), WOOD, { y: -0.01 }], [ring(0.026, 0.008, 12, PI), WOOD, { x: 0.026, y: -0.075, rx: PI }], [cyl(0.004, 0.012, 0.05, 8), BRASS, { y: 0.835 }],
      ...Array.from({ length: N }, (_, i) => [cyl(0.0025, 0.0025, 0.3, 4), DARK, { x: Math.cos(i / N * PI * 2) * 0.14, z: Math.sin(i / N * PI * 2) * 0.14, y: 0.69, rz: Math.cos(i / N * PI * 2) * -1.1, rx: Math.sin(i / N * PI * 2) * 1.1 }])], 0.003));
    return { o, R: { ...shaft(0), palm: [1, 0, 0] }, parts: { top } };
  },
  // ---- paper
  map() {
    const o = sheet(0.4, 0.28, (c, w, h) => { paper(c, w, h); c.fillStyle = '#9cc7b4'; c.beginPath(); c.ellipse(w * 0.52, h * 0.5, w * 0.34, h * 0.33, 0.2, 0, 7); c.fill(); c.strokeStyle = '#5f7f6a'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#c9a27a'; for (const [x, y] of [[0.42, 0.4], [0.5, 0.33], [0.6, 0.44]]) { c.beginPath(); c.moveTo(w * x, h * y); c.lineTo(w * (x - 0.05), h * (y + 0.14)); c.lineTo(w * (x + 0.05), h * (y + 0.14)); c.fill(); }
      c.setLineDash([9, 8]); c.strokeStyle = '#c9503a'; c.lineWidth = 5; c.beginPath(); c.moveTo(w * 0.28, h * 0.62); c.quadraticCurveTo(w * 0.5, h * 0.85, w * 0.72, h * 0.56); c.stroke(); }, 0.03);
    const e = { up: [0, 1, 0] };
    return { o, R: { ...e, p: [0.192, -0.03, 0], palm: [-0.95, 0, 0.3] }, L: { ...e, p: [-0.192, -0.03, 0], palm: [0.95, 0, 0.3] } };
  },
  letter() {
    const o = sheet(0.17, 0.23, (c, w, h) => { paper(c, w, h, '#fdf6e4'); lines(c, w, h * 0.92, 8, 1.7); c.fillStyle = '#c9503a'; c.beginPath(); c.arc(w * 0.76, h * 0.89, w * 0.07, 0, 7); c.fill(); }, 0.012), e = { up: [0, 1, 0] };
    return { o, R: { ...e, p: [0.083, -0.05, 0], palm: [-0.95, 0, 0.3] }, L: { ...e, p: [-0.083, -0.05, 0], palm: [0.95, 0, 0.3] } };
  },
  notebook() {
    const o = new THREE.Group(); o.add(solid([[box(0.17, 0.23, 0.016), '#7a4a6a', { z: -0.012 }], [box(0.156, 0.216, 0.004), CREAM, { z: -0.002 }], [box(0.05, 0.014, 0.012), BRASS, { y: 0.112 }]], 0.0035));
    const s = sheet(0.15, 0.208, (c, w, h) => { paper(c, w, h, '#fdf6e4'); lines(c, w, h * 0.7, 6, 4.2); }, 0); s.position.z = 0.0015; o.add(s); o.userData.free = s.userData.free;
    return { o, L: { p: [0, -0.03, -0.03], up: [-0.76, 0.65, 0], palm: [0, 0, 1] }, at: { line: [0, 0.03, 0.002] } };
  },
  quill() {
    const o = solid([[cyl(0.0022, 0.0035, 0.09, 6), CREAM, { y: 0.045 }], [new THREE.ConeGeometry(0.0035, 0.014, 6), INK, { y: -0.006, rx: PI }], [ball(0.02, 12, 10), '#8fb8ff', { y: 0.15, sy: 3.4, sz: 0.16, sx: 0.85 }], [cyl(0.0014, 0.0022, 0.14, 5), CREAM, { y: 0.15, z: 0.002 }]], 0.0025);
    return { o, R: { p: [0, 0.03, 0], up: [0, 1, 0], palm: [1, 0, 0] }, at: { nib: [0, -0.013, 0] } };
  },
  // ---- tools: the shaft runs along y, the working end is up
  hammer() {
    const o = solid([[cyl(0.0125, 0.015, 0.34, 10), WOOD, { y: 0.11 }], [cyl(0.026, 0.026, 0.1, 12), IRON, { y: 0.275, rx: H }], [cyl(0.031, 0.031, 0.022, 12), STEEL, { y: 0.275, z: 0.052, rx: H }], [new THREE.ConeGeometry(0.026, 0.05, 10), IRON, { y: 0.275, z: -0.07, rx: -H }]], 0.004);
    return { o, R: shaft(0), at: { face: [0, 0.275, 0.064] } };
  },
  saw() {
    // the blade runs forward out of the fist, teeth down
    const teeth = Array.from({ length: 13 }, (_, i) => [new THREE.ConeGeometry(0.011, 0.018, 4), STEEL, { z: 0.09 + i * 0.03, y: -0.045 + i * 0.0012, rx: PI, sx: 0.25 }]);
    const o = solid([[box(0.004, 0.07, 0.42), STEEL, { z: 0.27, y: -0.005 }], ...teeth, [box(0.024, 0.12, 0.034), WOOD], [box(0.02, 0.075, 0.035), DARK, { z: 0.07, y: -0.004 }]], 0.0035);
    return { o, R: shaft(0), at: { edge: [0, -0.055, 0.24] } };
  },
  spade() {
    const o = solid([[cyl(0.014, 0.014, 0.86, 10), WOOD, { y: -0.1 }], [cyl(0.013, 0.013, 0.12, 10), DARK, { y: 0.335, rz: H }], [box(0.15, 0.19, 0.012), IRON, { y: -0.6 }], [cyl(0.075, 0.075, 0.012, 16, 1), IRON, { y: -0.695, rx: H, sz: 0.7 }], [box(0.15, 0.012, 0.03), STEEL, { y: -0.505 }], [cyl(0.02, 0.018, 0.09, 10), STEEL, { y: -0.48 }]], 0.0045);
    return { o, R: { p: [0, 0.335, 0], up: [1, 0, 0], palm: [0, -1, 0] }, L: { p: [0, 0.16, 0], up: [0, 1, 0], palm: [-1, 0, 0] }, at: { edge: [0, -0.75, 0] } };
  },
  broom() {
    const straw = Array.from({ length: 11 }, (_, i) => [cyl(0.006, 0.012, 0.26, 5), i % 2 ? '#e8c77a' : '#d0a24e', { x: (i - 5) * 0.017, y: -0.78, z: (i % 3 - 1) * 0.012, rz: (i - 5) * 0.045 }]);
    const o = solid([[cyl(0.012, 0.012, 1.12, 10), WOOD, { y: -0.08 }], ...straw, [box(0.11, 0.035, 0.05), '#c9503a', { y: -0.665 }]], 0.004);
    return { o, R: { p: [0, 0.3, 0], up: [0, 1, 0], palm: [1, 0, 0] }, L: { p: [0, 0.1, 0], up: [0, 1, 0], palm: [-1, 0, 0] }, at: { edge: [0, -0.9, 0] } };
  },
  can() {
    const o = solid([[cyl(0.075, 0.085, 0.15, 18), '#6f9fc0', { y: -0.17 }], [ring(0.078, 0.007, 20), STEEL, { y: -0.095, rx: H }], [ring(0.066, 0.009, 18, PI), '#4f7fa4', { y: -0.066 }], [cyl(0.011, 0.019, 0.24, 10), '#6f9fc0', { y: -0.13, z: 0.175, rx: 0.95 }], [cyl(0.034, 0.014, 0.034, 12), STEEL, { y: -0.054, z: 0.283, rx: 0.95 }]], 0.004);
    return { o, R: { p: [0, 0, 0], up: [1, 0, 0], palm: [0, -1, 0] }, at: { rose: [0, -0.043, 0.3] } };
  },
  ladle() {
    const o = solid([[cyl(0.008, 0.01, 0.62, 8), WOOD, { y: -0.02 }], [ball(0.04, 14, 10), WOOD, { y: -0.35, sy: 0.7 }]], 0.0035);
    return { o, R: { p: [0, 0.2, 0], up: [0, 1, 0], palm: [1, 0, 0] }, at: { cup: [0, -0.35, 0] } };
  },
  pot() {
    const o = solid([[lathe([[0, 0], [0.1, 0.006], [0.165, 0.07], [0.172, 0.15], [0.15, 0.2], [0.168, 0.215], [0.158, 0.222], [0.138, 0.2], [0.152, 0.15], [0, 0.06]], 24), '#4d5160'], [cyl(0.135, 0.155, 0.5, 14), DARK, { y: -0.248 }], [cyl(0.125, 0.125, 0.012, 14), WOOD, { y: 0.002 }], [cyl(0.146, 0.146, 0.004, 24), '#e2a24a', { y: 0.165 }], [ball(0.022), '#e8693c', { x: 0.06, y: 0.166, z: 0.03, sy: 0.4 }], [ball(0.02), '#7fa04a', { x: -0.05, y: 0.166, z: 0.06, sy: 0.4 }], ...[1, -1].map((s) => [ring(0.03, 0.008, 12, PI), IRON, { x: s * 0.172, y: 0.15, rz: -s * H }])], 0.005);
    return { o, at: { soup: [0, 0.168, 0] } };
  },
  plank() {
    const o = solid([[box(0.62, 0.035, 0.15), '#d6a66a', { y: -0.018 }], [box(0.6, 0.004, 0.012), '#b98548', { y: 0.001, z: 0.03 }], ...[-0.24, 0.24].map((x) => [box(0.035, 0.78, 0.05), DARK, { x, y: -0.42, z: 0.07, rx: -0.2 }]), ...[-0.24, 0.24].map((x) => [box(0.035, 0.78, 0.05), DARK, { x, y: -0.42, z: -0.07, rx: 0.2 }])], 0.005);
    return { o, at: { top: [0, 0, 0] } };
  },
  // ---- sound
  bell() {
    const o = solid([[cyl(0.013, 0.016, 0.1, 10), DARK, { y: 0 }], [ball(0.018), BRASS, { y: 0.055 }], [lathe([[0, 0], [0.02, -0.004], [0.034, -0.03], [0.042, -0.075], [0.062, -0.105], [0.056, -0.105], [0.036, -0.075], [0, -0.02]], 20), BRASS, { y: -0.048 }]], 0.0035);
    const clap = new THREE.Group(), c = solid([[cyl(0.003, 0.003, 0.07, 5), IRON, { y: -0.035 }], [ball(0.014, 10, 8), IRON, { y: -0.075 }]], 0); clap.add(c); clap.position.y = -0.07; o.add(clap);
    return { o, R: { p: [0, 0, 0], up: [0, 1, 0], palm: [1, 0, 0] }, parts: { clap } };
  },
  // The loopharp: strings across a bent willow hoop with a small gourd at its foot. The left hand carries the hoop, the right plucks.
  loopharp() {
    const S = [-0.085, -0.051, -0.017, 0.017, 0.051, 0.085], half = (x) => Math.sqrt(0.13 * 0.13 - x * x);
    const o = solid([[ring(0.135, 0.011, 34), WOOD, { sy: 1.12 }], [ball(0.05, 16, 12), '#d98a3f', { y: -0.17, z: -0.012, sz: 0.8 }], [cyl(0.018, 0.018, 0.004, 14), INK, { y: -0.165, z: 0.029, rx: H }], [ball(0.015), BRASS, { y: 0.158 }], [ball(0.012), '#c9503a', { x: 0.045, y: 0.148 }], [ball(0.012), TEAL, { x: -0.045, y: 0.148 }]], 0.004);
    const strings = S.map((x) => { const m = new THREE.Mesh(cyl(0.0014, 0.0014, half(x) * 2.2, 4), flat('#fff6dc')); m.position.x = x; m.userData.noOutline = true; m.frustumCulled = false; o.add(m); return m; });
    return { o, L: { p: [0.135, -0.01, 0], up: [0, 1, 0], palm: [-0.9, 0, -0.4] }, at: { pluck: [0, 0.01, 0.012] }, parts: { strings } };
  },
  // The breezebox: a folded leather lung between two carved shells. Both hands press it; it sighs in and sings out.
  breezebox() {
    const o = new THREE.Group(), side = (s) => solid([[ball(0.082, 18, 12), s > 0 ? '#e07a5f' : TEAL, { sx: 0.42 }], [ring(0.074, 0.008, 22), BRASS, { ry: H, x: -s * 0.012 }], ...[0.03, 0, -0.03].map((z) => [ball(0.009), CREAM, { x: s * 0.03, y: 0.042, z }])], 0.004), a = side(1), b = side(-1), folds = [];
    for (let i = 0; i < 7; i++) { const m = solid([[cyl(0.066, 0.066, 0.012, 20), i % 2 ? '#8a5a4a' : '#c99a7a', { rz: H }]], 0); m.scale.set(1, i % 2 ? 1.08 : 0.9, i % 2 ? 1.08 : 0.9); folds.push(m); o.add(m); }
    o.add(a, b);
    /** w: how far open, metres between the shells. */
    const open = (w) => { a.position.x = w / 2; b.position.x = -w / 2; folds.forEach((m, i) => { m.position.x = (i / 6 - 0.5) * w * 0.86; }); };
    open(0.14);
    return { o, R: { p: [-0.11, 0, 0], up: [0, 0.95, -0.3], palm: [1, 0, 0] }, L: { p: [0.11, 0, 0], up: [0, 0.95, -0.3], palm: [-1, 0, 0] }, open };
  },
  // ---- riding: a loop of soft leather, both fists on it
  reins() {
    const o = solid([[cyl(0.007, 0.007, 0.17, 8), '#8a4a3a', { rz: H }], [cyl(0.007, 0.006, 0.3, 8), '#8a4a3a', { x: 0.075, y: -0.02, z: 0.15, rx: H + 0.14 }], [cyl(0.007, 0.006, 0.3, 8), '#8a4a3a', { x: -0.075, y: -0.02, z: 0.15, rx: H + 0.14 }]], 0.003);
    return { o, R: { p: [-0.075, 0, 0], up: [0.3, 0.95, 0], palm: [1, 0, 0] }, L: { p: [0.075, 0, 0], up: [-0.3, 0.95, 0], palm: [-1, 0, 0] } };
  },
  rod() {
    const o = solid([[cyl(0.004, 0.012, 1.7, 8), WOOD, { y: 0.83 }], [cyl(0.018, 0.017, 0.3, 10), '#3f6a5a', { y: 0.02 }], [cyl(0.034, 0.034, 0.03, 14), BRASS, { x: -0.035, y: 0.2, rz: H }], ...[0.42, 0.9, 1.35, 1.66].map((y) => [ring(0.011, 0.003, 10), BRASS, { y, z: 0.012, rx: H }])], 0.0035);
    const crank = solid([[cyl(0.004, 0.004, 0.05, 6), STEEL, { y: 0.025 }], [ball(0.012), DARK, { y: 0.052, x: -0.012 }]], 0.002); crank.position.set(-0.055, 0.2, 0); o.add(crank);
    return { o, L: { p: [0, 0.03, 0], up: [0, 1, 0], palm: [-1, 0, 0] }, R: { p: [-0.07, 0.2, 0], up: [0, 0.6, 0.8], palm: [1, 0, 0] }, parts: { crank }, at: { tip: [0, 1.68, 0] } };
  },
  // a plain silver fish for showing off when no real catch is at hand
  fish() {
    const o = solid([[ball(0.1, 20, 14), '#8fc4d4', { sx: 1.9, sy: 0.62, sz: 0.42 }], [ball(0.09, 18, 12), '#f4f8ee', { sx: 1.85, sy: 0.5, sz: 0.42, y: -0.014 }], [new THREE.ConeGeometry(0.07, 0.11, 4), '#e8a04a', { x: -0.22, rz: -H, sz: 0.2 }], [new THREE.ConeGeometry(0.05, 0.09, 4), '#e8a04a', { x: -0.02, y: 0.075, rz: 0.5, sz: 0.2 }], ...[1, -1].map((s) => [ball(0.012), INK, { x: 0.135, y: 0.014, z: s * 0.03 }])], 0.004);
    return { o, R: { p: [-0.13, -0.045, 0], up: [-0.9, 0, 0.4], palm: [0, 1, 0] }, L: { p: [0.1, -0.05, 0], up: [0.9, 0, 0.4], palm: [0, 1, 0] } };
  },
};
/** Which shared hold (anime/hold/holds.js) closes each hand, and how thick the thing is there: its radius in metres. */
export const HOLD = {
  flask: { R: ['mug', 0.05] }, cup: { R: ['mug', 0.039] }, bun: { R: ['round', 0.044] }, bowl: { L: ['tray', 0] }, spoon: { R: ['tool', 0.0055] }, lantern: { R: ['hook', 0.005] }, umbrella: { R: ['tool', 0.014] }, map: { R: ['pinch', 0], L: ['pinch', 0] }, letter: { R: ['pinch', 0], L: ['pinch', 0] }, notebook: { L: ['tray', 0] }, quill: { R: ['pinch', 0] }, hammer: { R: ['tool', 0.0145] }, 
  saw: { R: ['grip', 0.02] }, spade: { R: ['hook', 0.013], L: ['shaft', 0.014] }, broom: { R: ['shaft', 0.012], L: ['shaft', 0.012] }, can: { R: ['hook', 0.009] }, ladle: { R: ['tool', 0.0095] }, bell: { R: ['tool', 0.0145] }, loopharp: { L: ['grip', 0.011] }, breezebox: { R: ['hug', 0], L: ['hug', 0] }, reins: { R: ['hook', 0.007], L: ['hook', 0.007] }, 
  rod: { L: ['rod', 0.0175], R: ['pinch', 0] }, fish: { R: ['cup', 0], L: ['cup', 0] },
};
export const PROPS = Object.keys(MAKE);

export function make(name) {
  const m = MAKE[name](), o = new THREE.Group(); o.name = 'held:' + name; o.add(m.o);
  for (const n of 'RL') if (m[n]) [m[n].hold, m[n].r] = HOLD[name][n];
  return { name, o, grip: { R: m.R || null, L: m.L || null }, at: m.at || {}, parts: m.parts || {}, open: m.open || null, hang: !!m.hang,
    dispose() { o.removeFromParent(); o.traverse((q) => { if (q.geometry) q.geometry.dispose(); if (q.userData.free) q.userData.free(); }); } };
}
