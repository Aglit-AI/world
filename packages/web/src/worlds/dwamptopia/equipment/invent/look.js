// invent/look.js — how inventions look (INVENT.md): ash wood and brass from a village workshop, paper lanterns, sailcloth, bronze bells
// and slimes who enjoy the work. Everything that moves as one is one mesh; only what breathes, glows or runs is a mesh of its own.
//   figureOf(kind)              one loose part, for the hero's arms · Figure(scene, machine)   a whole invention
//   Chalk(scene)                the carpenter's chalk marks: where a peg would go, and how the part would sit
import * as THREE from 'three';
import { toonMat, part, mergeGeometries, addOutline, softDotTexture } from '../../../../rendering/toon.js';
import { PARTS, PART } from './parts.js';

const ASH = '#d3a266', ASH2 = '#b98249', BARK = '#8d5b36', BRASS = '#e0ae4a', BRONZE = '#b9793a', PAPER = '#ffe3ae', RED = '#cf5544', CLOTH = '#f3ead2', TEAL = '#3f9c97', INKY = '#3a2a3d', PINK = '#ff97bf', MINT = '#8fe0b8', LEATHER = '#9a5440', GLASS = '#c9f2e6';
const box = new THREE.BoxGeometry(1, 1, 1), tube = new THREE.CylinderGeometry(1, 1, 1, 18), hex = new THREE.CylinderGeometry(1, 1, 1, 8), ball = new THREE.SphereGeometry(1, 16, 12), ring = new THREE.TorusGeometry(1, 0.1, 6, 20), cone = new THREE.CylinderGeometry(0.5, 1, 1, 16);
const PI = Math.PI, H = PI / 2;
const B = (c, x, y, z, w, h, d, o) => part(box, c, { x, y, z, sx: w, sy: h, sz: d, ...o });
const T = (c, x, y, z, r, h, o) => part(tube, c, { x, y, z, sx: r, sy: h, sz: r, ...o });
const S = (c, x, y, z, r, o) => part(ball, c, { x, y, z, s: r, ...o });
const R = (c, x, y, z, r, o) => part(ring, c, { x, y, z, s: r, ...o });
const peg = (x, y, z, o) => part(hex, BRASS, { x, y, z, sx: 0.045, sy: 0.03, sz: 0.045, ...o });
/** Two dots and a smile, looking along +z, on a ball of radius r. */
const face = (y, z, r) => [S(INKY, -r * 0.34, y, z, r * 0.12, { sy: 1.25 }), S(INKY, r * 0.34, y, z, r * 0.12, { sy: 1.25 }), part(new THREE.TorusGeometry(r * 0.13, r * 0.035, 5, 8, PI), INKY, { y: y - r * 0.14, z: z + r * 0.03, rz: PI })];
function beam(half) {
  const l = [B(ASH, 0, 0, 0, 0.22, 0.22, half * 2 - 0.1), B(ASH2, 0, 0.112, 0, 0.13, 0.006, half * 1.7), B(ASH2, 0.112, 0.03, 0, 0.006, 0.03, half * 1.5), B(ASH2, -0.112, -0.03, 0, 0.006, 0.03, half * 1.6)];
  for (const s of [-1, 1]) { l.push(B(BRASS, 0, 0, s * (half - 0.08), 0.246, 0.246, 0.09), B(BARK, 0, 0, s * (half - 0.02), 0.19, 0.19, 0.04)); for (const z of half > 0.8 ? [0.45] : []) l.push(peg(0, 0.125, s * z), peg(0.125, 0, s * z, { rz: H }), peg(-0.125, 0, s * z, { rz: H })); }
  l.push(peg(0, 0.125, 0), peg(0.125, 0, 0, { rz: H }), peg(-0.125, 0, 0, { rz: H })); return l;
}
function wheelBody(r, h, wood, rim) {      // axis y; +y is outside
  const l = [T(rim, 0, 0, 0, r, h * 2 - 0.03), T(wood, 0, 0.012, 0, r * 0.86, h * 2 + 0.01), T(BRASS, 0, 0.02, 0, r * 0.22, h * 2 + 0.05), T(BARK, 0, -h - 0.04, 0, 0.06, 0.12)];
  for (let i = 0; i < 3; i++) l.push(B(BARK, 0, h + 0.016, 0, r * 1.62, 0.012, 0.022, { ry: i * PI / 3 + 0.3 })); l.push(B(RED, r * 0.55, h + 0.02, 0, 0.12, 0.014, 0.12, { ry: 0.7 })); return l;
}
// each entry: the still geometry of a part; `live` names what is drawn on its own (LIVE below)
const MAKE = {
  beam: () => beam(1), stub: () => beam(0.5),
  deck: () => { const l = []; for (let i = 0; i < 5; i++) l.push(B(i % 2 ? ASH : '#dcae74', (i - 2) * 0.316, 0.012, 0, 0.3, 0.13, 2.36)); for (const z of [-0.9, 0, 0.9]) l.push(B(BARK, 0, -0.045, z, 1.58, 0.07, 0.16)); for (const x of [-1, 1]) for (const z of [-0.9, 0, 0.9]) l.push(B(BRASS, x * 0.785, 0, z, 0.045, 0.15, 0.2)); for (const x of [-0.55, 0, 0.55]) for (const z of [-0.9, 0, 0.9]) l.push(peg(x, 0.084, z)); return l; },
  cask: () => { const l = [T('#c58f57', 0, 0, 0, 0.36, 1.06), T('#d09c63', 0, 0, 0, 0.395, 0.5)]; for (const y of [-0.42, -0.2, 0.2, 0.42]) l.push(R(BRASS, 0, y, 0, y * y > 0.1 ? 0.365 : 0.385, { rx: H })); l.push(T(BARK, 0, 0.53, 0, 0.31, 0.02), T(BARK, 0, -0.53, 0, 0.31, 0.02), S('#e9c08a', 0, 0, 0.385, 0.07)); return l; },
  wheel: () => wheelBody(0.45, 0.1, ASH, ASH2),
  slimewheel: () => { const l = [part(new THREE.TorusGeometry(0.44, 0.06, 7, 24), TEAL, { y: 0.1, rx: H }), part(new THREE.TorusGeometry(0.44, 0.06, 7, 24), TEAL, { y: -0.1, rx: H }), T(BARK, 0, -0.17, 0, 0.06, 0.1), T(BRASS, 0, -0.13, 0, 0.12, 0.04)]; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; l.push(B(ASH, Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45, 0.05, 0.26, 0.12, { ry: -a })); } for (let i = 0; i < 3; i++) l.push(B(ASH2, 0, -0.12, 0, 0.86, 0.03, 0.05, { ry: i * PI / 3 })); return l; },
  bellows: () => [B(ASH2, 0, -0.215, 0, 0.44, 0.045, 0.72), B(BRASS, 0, -0.19, 0.3, 0.3, 0.05, 0.08), part(cone, BRASS, { z: -0.4, rx: -H, sx: 0.12, sy: 0.14, sz: 0.12 }), T(BARK, 0, 0, -0.33, 0.17, 0.05, { rx: H }), B(ASH2, 0.215, -0.04, -0.24, 0.03, 0.34, 0.06), B(ASH2, -0.215, -0.04, -0.24, 0.03, 0.34, 0.06), peg(0, 0.17, -0.3)],
  lantern: () => [T(BRASS, 0, -0.52, 0, 0.2, 0.05), T(BARK, 0, -0.64, 0, 0.045, 0.24), T(BRASS, 0, 0.52, 0, 0.16, 0.05), S(RED, 0, 0.58, 0, 0.06), T(BRASS, 0, -0.76, 0, 0.09, 0.04), B(RED, 0.16, -0.62, 0, 0.03, 0.18, 0.02), B(RED, -0.16, -0.62, 0, 0.03, 0.18, 0.02)],
  wing: () => { const l = [B(ASH2, 0, 0, 0.47, 2.18, 0.07, 0.06), B(BARK, 0, 0, 0, 0.14, 0.075, 0.96)]; for (const s of [-1, 1]) { l.push(B(CLOTH, s * 0.56, 0, 0.02, 0.98, 0.022, 0.86), B(TEAL, s * 0.86, 0, 0.02, 0.2, 0.026, 0.862), B(ASH2, s * 0.35, 0.014, 0, 0.03, 0.03, 0.92), B(ASH2, s * 0.74, 0.014, 0, 0.03, 0.03, 0.9)); for (let i = 0; i < 3; i++) l.push(part(new THREE.CylinderGeometry(0.17, 0.17, 0.022, 3), i % 2 ? CLOTH : TEAL, { x: s * (0.26 + i * 0.32), z: -0.45, ry: PI })); } l.push(peg(0, 0.05, 0), peg(0, 0.05, 0.3)); return l; },
  vane: () => [B(BARK, 0, -0.02, 0.02, 0.05, 0.74, 0.05), B(TEAL, 0, 0.02, -0.2, 0.03, 0.62, 0.36), B(CLOTH, 0, 0.02, -0.2, 0.036, 0.1, 0.36), S(RED, 0, 0.24, 0.17, 0.1, { sx: 0.5 }), S(RED, 0, 0.1, 0.12, 0.14, { sx: 0.45 }), part(cone, BRASS, { y: 0.24, z: 0.31, rx: H, sx: 0.02, sy: 0.1, sz: 0.035 }), S(BRASS, 0, 0.36, 0.17, 0.045, { sx: 0.5 }), T(BRASS, 0, -0.37, 0, 0.07, 0.05), S(INKY, 0.05, 0.27, 0.2, 0.017), S(INKY, -0.05, 0.27, 0.2, 0.017)],
  pad: () => [T(ASH2, 0, 0.135, 0, 0.3, 0.05), T(BRASS, 0, 0.125, 0, 0.31, 0.02)],
  turner: () => { const l = [T(ASH, 0, -0.03, 0, 0.4, 0.15), T(TEAL, 0, 0.085, 0, 0.37, 0.05), T(BRASS, 0, 0.1, 0, 0.08, 0.05), R(BRASS, 0, 0.03, 0, 0.4, { rx: H })]; for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; l.push(B(BRASS, Math.cos(a) * 0.4, -0.04, Math.sin(a) * 0.4, 0.035, 0.07 + (i * 5 % 4) * 0.012, 0.025, { ry: -a })); } for (let i = 0; i < 4; i++) l.push(S(CLOTH, Math.cos(i * H) * 0.25, 0.113, Math.sin(i * H) * 0.25, 0.03, { sy: 0.3 })); return l; },
  winch: () => [B(BARK, 0, 0.18, 0, 0.42, 0.06, 0.42), B(ASH2, 0.19, 0, 0, 0.04, 0.4, 0.3), B(ASH2, -0.19, 0, 0, 0.04, 0.4, 0.3), T(CLOTH, 0, -0.02, 0, 0.12, 0.3, { rz: H }), R(BRASS, 0.12, -0.02, 0, 0.13, { ry: H }), R(BRASS, -0.12, -0.02, 0, 0.13, { ry: H }), T(BRASS, 0.23, -0.02, 0, 0.05, 0.05, { rz: H })],
  glowjar: () => [T(BARK, 0, -0.175, 0, 0.12, 0.05), T(BRASS, 0, 0.165, 0, 0.09, 0.05), S(BRASS, 0, 0.2, 0, 0.03), T(MINT, 0, -0.1, 0, 0.025, 0.11), T('#e8fff2', 0.04, -0.11, 0.03, 0.02, 0.08)],
  wickjar: () => [T('#7a4fa0', 0, -0.02, 0, 0.185, 0.42), T('#8f63b8', 0, 0.02, 0, 0.198, 0.2), T(BRASS, 0, -0.255, 0, 0.17, 0.05), T(BRASS, 0, 0.2, 0, 0.12, 0.06), T(CLOTH, 0, 0.255, 0, 0.03, 0.08), B(CLOTH, 0, 0.02, 0.192, 0.15, 0.12, 0.02), S(BRASS, 0, 0.02, 0.2, 0.035, { sy: 1.5 })],
  helm: () => [B(ASH, 0, 0, -0.04, 0.54, 0.4, 0.54), B(RED, 0, 0.215, -0.04, 0.5, 0.05, 0.5), B(ASH2, 0, 0.42, -0.31, 0.5, 0.42, 0.06), S(BRASS, 0, 0.68, -0.31, 0.06), B(BRASS, 0, -0.05, 0.235, 0.36, 0.2, 0.02), B(BARK, 0.23, 0.32, 0.22, 0.045, 0.5, 0.045), B(BARK, -0.23, 0.32, 0.22, 0.045, 0.5, 0.045), B(BARK, 0, 0.57, 0.22, 0.54, 0.05, 0.05), part(cone, BRONZE, { y: 0.45, z: 0.22, sx: 0.085, sy: 0.13, sz: 0.085 }), S(BRONZE, 0, 0.38, 0.22, 0.03), B(CLOTH, 0, 0.33, 0.22, 0.015, 0.1, 0.015)],
  bench: () => [B(ASH, 0, 0.13, 0, 0.82, 0.07, 0.48), B(TEAL, 0, 0.18, 0.01, 0.74, 0.04, 0.42), B(BARK, 0.32, -0.05, 0, 0.07, 0.3, 0.42), B(BARK, -0.32, -0.05, 0, 0.07, 0.3, 0.42), B(ASH2, 0, 0.36, -0.23, 0.8, 0.16, 0.05), B(ASH2, 0.3, 0.24, -0.23, 0.06, 0.24, 0.05), B(ASH2, -0.3, 0.24, -0.23, 0.06, 0.24, 0.05)],
};
// ---- what breathes, glows or runs ----
const jelly = (c) => [S(c, 0, 0, 0, 1, { sy: 0.86 }), ...face(0.12, 0.93, 1), S('#ffffff', -0.36, 0.6, 0.5, 0.12, { sy: 0.7 })];
const LIVE = {
  slimewheel: { geo: () => jelly(MINT).map((g) => { g.scale(0.17, 0.17, 0.17); return g; }), ink: 0.012 },
  bellows: { geo: () => { const l = [B(ASH2, 0, 0.2, 0, 0.44, 0.045, 0.72), B(BRASS, 0, 0.23, 0.28, 0.1, 0.05, 0.16)]; for (let i = 0; i < 3; i++) l.push(B(i % 2 ? '#b56a50' : LEATHER, 0, -0.1 + i * 0.1, 0.02, 0.4 - (i % 2) * 0.06, 0.1, 0.62 - (i % 2) * 0.06)); return l; }, ink: 0.014 },
  lantern: { geo: () => { const l = []; for (let i = 0; i < 5; i++) { const y = (i - 2) * 0.2, r = Math.sqrt(1 - (y / 0.62) ** 2) * 0.54; l.push(S(i === 2 ? '#ffb070' : PAPER, 0, y, 0, 1, { sx: r, sy: 0.14, sz: r })); } for (let i = 0; i < 4; i++) { const a = i * H + 0.4; l.push(S(RED, Math.cos(a) * 0.52, 0, Math.sin(a) * 0.52, 0.07, { sy: 1.5 })); } return l; }, ink: 0.016, paper: true },
  pad: { geo: () => { const l = [S(PINK, 0, -0.02, 0, 1, { sx: 0.35, sy: 0.15, sz: 0.35 })]; l.push(S(INKY, -0.1, 0.0, 0.325, 0.028), S(INKY, 0.1, 0.0, 0.325, 0.028), B(INKY, 0, -0.04, 0.335, 0.05, 0.012, 0.01)); return l; }, ink: 0.014 },
  glowjar: { geo: () => [S(GLASS, 0, -0.01, 0, 1, { sx: 0.13, sy: 0.16, sz: 0.13 }), S('#fffbd8', 0, 0, 0.09, 0.06)], ink: 0.01, paper: true },
};
const cache = new Map();
const geoOf = (key, make) => { let g = cache.get(key); if (!g) cache.set(key, (g = mergeGeometries(make()))); return g; };
const still = (k) => geoOf(PARTS[k].id, MAKE[PARTS[k].id]);
const liveGeo = (id) => geoOf('live ' + id, LIVE[id].geo);
let paint = null, bellGeo = null, dot = null;
const mat = () => paint || (paint = toonMat('#ffffff', { vertexColors: true }));
const paperMat = () => toonMat('#ffffff', { vertexColors: true, emissive: '#ff9a3c', emissiveIntensity: 0.05, unique: true });
const bell = () => bellGeo || (bellGeo = mergeGeometries([part(cone, BRONZE, { y: 0.02, sx: 0.17, sy: 0.24, sz: 0.17 }), S(BRONZE, 0, 0.13, 0, 0.09), T(BRASS, 0, -0.1, 0, 0.18, 0.04), S(BRASS, 0, -0.14, 0, 0.05), R(BRASS, 0, 0.23, 0, 0.05)]));
const shadowed = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
function liveMesh(id) {
  const L = LIVE[id], m = shadowed(new THREE.Mesh(liveGeo(id), L.paper ? paperMat() : mat())); addOutline(m, L.ink); m.userData.id = id;
  if (L.paper) { dot = dot || softDotTexture(); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: id === 'lantern' ? '#ffb65c' : '#a8ffd8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(id === 'lantern' ? 2.6 : 1.9); m.add(s); m.userData.glow = s; }
  return m;
}
const freeLive = (m) => { if (m.userData.glow) { m.userData.glow.material.dispose(); m.material.dispose(); } m.removeFromParent(); };

/** One loose part as an object of its own, middle at the part's middle. Call .userData.free() when done. */
export function figureOf(k) {
  const g = new THREE.Group(), m = shadowed(new THREE.Mesh(still(k), mat())), id = PARTS[k].id; addOutline(m, 0.016); g.add(m);
  const l = LIVE[id] ? liveMesh(id) : null; if (l) { g.add(l); pose(l, id, 0, 0, 0, 0, 0); }
  if (id === 'winch') { const b = new THREE.Mesh(bell(), mat()); addOutline(b, 0.012); b.position.y = -0.4; g.add(b); }
  g.userData.free = () => { if (l) freeLive(l); g.removeFromParent(); }; return g;
}
/** How a live detail looks at time t. use: 0..1 how hard it works, night 0..1, spin: the wheel's own turn. */
function pose(m, id, t, use, heat, night, spin) {
  if (id === 'slimewheel') { const a = -spin, hop = use ? Math.abs(Math.sin(t * 11)) * 0.07 : Math.sin(t * 2) * 0.006; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.userData.base = [a, hop]; }
  else if (id === 'bellows') { const k = use ? 0.5 + 0.5 * Math.sin(t * 8.5) : 0; m.scale.set(1 + k * 0.05, 1 - k * 0.42, 1); m.position.y = -k * 0.08; }
  else if (id === 'lantern') { const k = 1 + heat * 0.09 + Math.sin(t * 3) * 0.008 * (0.3 + heat); m.scale.set(k, 1 + (k - 1) * 0.6, k); m.material.emissiveIntensity = 0.06 + heat * 0.5 + night * 0.12; m.userData.glow.material.opacity = heat * (0.2 + night * 0.35); }
  else if (id === 'pad') { const k = 1 + Math.sin(t * 2.4) * 0.03; m.scale.set(1 / Math.sqrt(k), k * (1 - use * 0.3), 1 / Math.sqrt(k)); }
  else if (id === 'glowjar') { m.material.emissive.set('#7dffc0'); m.material.emissiveIntensity = 0.12 + night * 0.7; m.userData.glow.material.opacity = 0.08 + night * 0.5; }
}
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), _m = new THREE.Matrix4(), ONE = new THREE.Vector3(1, 1, 1);
const cordGeo = new THREE.CylinderGeometry(0.018, 0.018, 1, 6);

/** A whole invention. view: [{ p, q }] of every body's frame and then every bell's, from index.js. */
export class Figure {
  constructor(scene, M) {
    this.M = M; this.root = new THREE.Group(); this.root.name = 'invention'; this.live = []; this.t = Math.random() * 9;
    const lists = M.bodies.map(() => []);
    M.d.forEach((r, i) => {
      const b = M.of[i], g = still(r[0]).clone(), p = M.pos[i], o = M.org[b], id = PARTS[r[0]].id;
      _m.compose(_v.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]), _q.set(...M.rot[i]), ONE); g.applyMatrix4(_m); lists[b].push(g);
      if (LIVE[id]) { const m = liveMesh(id), h = new THREE.Group(); h.position.copy(_v); h.quaternion.copy(_q); h.add(m); this.live.push({ m, h, b, i, id, spin: 0 }); }
    });
    this.meshes = lists.map((l, b) => { const g = mergeGeometries(l), m = shadowed(new THREE.Mesh(g, mat())); addOutline(m, 0.016); l.forEach((x) => x.dispose()); this.root.add(m); for (const v of this.live) if (v.b === b) m.add(v.h); return m; });
    this.bells = M.hooks.map(() => { const m = shadowed(new THREE.Mesh(bell(), mat())), c = new THREE.Mesh(cordGeo, mat()); addOutline(m, 0.012); this.root.add(m, c); return { m, c }; });
    if (!cordGeo.attributes.color) cordGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(cordGeo.attributes.position.count * 3).fill(0.85), 3));
    scene.add(this.root);
  }
  /** s: { go, up, heat, night, far } */
  draw(dt, view, s) {
    this.t += dt; const t = this.t, M = this.M;
    this.meshes.forEach((m, b) => { const v = view[b]; m.position.set(v.p[0], v.p[1], v.p[2]); m.quaternion.set(v.q[0], v.q[1], v.q[2], v.q[3]); });
    if (!s.far) for (const l of this.live) {
      const use = l.id === 'pad' ? 0 : s.go ? 1 : 0; pose(l.m, l.id, t, use, s.heat, s.night, 0);
      if (l.id === 'slimewheel') {      // the slime stays at the bottom of its wheel and runs, whichever way the wheel has turned
        const w = this.meshes[l.b].quaternion; _q.copy(w).multiply(l.h.quaternion); _q2.copy(_q).invert(); _a.set(0, -1, 0).applyQuaternion(_q2); _a.y = 0; if (_a.lengthSq() < 0.05) _a.set(1, 0, 0); _a.normalize();
        const hop = l.m.userData.base[1]; l.m.position.set(_a.x * (0.25 - hop), 0, _a.z * (0.25 - hop)); _b.set(-_a.x, 0, -_a.z); _v.set(_a.z, 0, -_a.x).multiplyScalar(s.go < 0 ? -1 : 1); _m.makeBasis(new THREE.Vector3().crossVectors(_b, _v), _b, _v); l.m.quaternion.setFromRotationMatrix(_m);
        if (s.go) l.m.scale.set(1, 1 + Math.sin(t * 22) * 0.12, 1); else l.m.scale.setScalar(1);
      }
    }
    this.bells.forEach((k, n) => {
      const v = view[M.bodies.length + n], h = M.hooks[n], b = M.of[h.part], w = this.meshes[b]; k.m.position.set(v.p[0], v.p[1] - 0.1, v.p[2]);
      _a.set(M.pos[h.part][0] - M.org[b][0], M.pos[h.part][1] - M.org[b][1], M.pos[h.part][2] - M.org[b][2]).add(_v.set(0, -0.1, 0).applyQuaternion(_q.set(...M.rot[h.part]))).applyQuaternion(w.quaternion).add(w.position);
      _b.set(v.p[0], v.p[1] + 0.13, v.p[2]); const len = _a.distanceTo(_b); k.c.position.copy(_a).add(_b).multiplyScalar(0.5); k.c.scale.set(1, Math.max(0.02, len), 1); k.c.quaternion.setFromUnitVectors(UP, _v.copy(_a).sub(_b).normalize()); k.m.quaternion.copy(k.c.quaternion);
    });
  }
  free() { for (const l of this.live) freeLive(l.m); for (const m of this.meshes) { m.geometry.dispose(); for (const c of m.children) if (c.userData.isOutline) c.geometry !== m.geometry && c.geometry.dispose(); } this.root.removeFromParent(); }
}

/** Chalk: hand-drawn white lines round the part where it would sit, and little crosses at the peg holes that are free. */
const lines = new Map();
function chalkLines(k) {
  let g = lines.get(k); if (g) return g;
  const e = new THREE.EdgesGeometry(PARTS[k].box ? new THREE.BoxGeometry(...PARTS[k].box.map((v) => v * 2)) : PARTS[k].cyl ? new THREE.CylinderGeometry(PARTS[k].cyl[0], PARTS[k].cyl[0], PARTS[k].cyl[1] * 2, 14) : new THREE.IcosahedronGeometry(PARTS[k].ball, 1), 20), a = e.attributes.position, out = [];
  let seed = 7; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
  for (let i = 0; i < a.count; i += 2) for (let n = 0; n < 2; n++) {      // every line twice, a little beside itself, like a quick hand
    _a.fromBufferAttribute(a, i); _b.fromBufferAttribute(a, i + 1); const l = _a.distanceTo(_b), over = Math.min(0.06, l * 0.12); _v.copy(_b).sub(_a).normalize(); _a.addScaledVector(_v, -over * (0.4 + r())); _b.addScaledVector(_v, over * (0.4 + r()));
    const j = 0.016, A = [_a.x + r() * j, _a.y + r() * j, _a.z + r() * j], Z = [_b.x + r() * j, _b.y + r() * j, _b.z + r() * j], M = [(A[0] + Z[0]) / 2 + r() * j, (A[1] + Z[1]) / 2 + r() * j, (A[2] + Z[2]) / 2 + r() * j]; out.push(...A, ...M, ...M, ...Z);
  }
  g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); e.dispose(); lines.set(k, g); return g;
}
const MARKS = 48;
const wide = new Map();
/** The part a little larger all round, for the bright rim of the preview. */
function rim(k) { if (!wide.has(k)) { const g = still(k).clone(), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * 0.035, p.getY(i) + n.getY(i) * 0.035, p.getZ(i) + n.getZ(i) * 0.035); wide.set(k, g); } return wide.get(k); }
export class Chalk {
  constructor(scene) {
    this.g = new THREE.Group(); this.g.visible = false; scene.add(this.g); this.k = -1;
    this.ink = new THREE.LineBasicMaterial({ color: '#fffdf2', transparent: true, opacity: 0.95, depthTest: false, fog: false }); this.fill = new THREE.MeshBasicMaterial({ color: '#fff3cf', transparent: true, opacity: 0.3, depthWrite: false, depthTest: false, fog: false });
    this.line = new THREE.LineSegments(chalkLines(0), this.ink); this.body = new THREE.Mesh(still(0), this.fill); this.line.renderOrder = 7; this.body.renderOrder = 6; this.g.add(this.body, this.line);
    this.halo = new THREE.Mesh(rim(0), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.BackSide, transparent: true, opacity: 0.6, depthWrite: false, depthTest: false, fog: false })); this.halo.renderOrder = 5; this.g.add(this.halo);
    const c = mergeGeometries([part(box, '#fffdf2', { sx: 0.13, sy: 0.006, sz: 0.02, ry: 0.8 }), part(box, '#fffdf2', { sx: 0.12, sy: 0.006, sz: 0.02, ry: -0.75 })]);
    this.marks = new THREE.InstancedMesh(c, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, depthWrite: false, fog: false }), MARKS); this.marks.count = 0; this.marks.frustumCulled = false; this.marks.renderOrder = 5; scene.add(this.marks);
  }
  /** kind at p, q; ok: it fits there. */
  show(k, p, q, ok, t) { if (k !== this.k) { this.k = k; this.line.geometry = chalkLines(k); this.body.geometry = still(k); this.halo.geometry = rim(k); } this.halo.material.color.set(ok ? '#fffdf2' : '#ff8a70'); this.g.visible = true; this.g.position.set(...p); this.g.quaternion.set(...q); const c = ok ? '#fffdf2' : '#ff9d86'; this.ink.color.set(c); this.fill.color.set(ok ? '#fff3cf' : '#ff9d86'); this.fill.opacity = 0.4 + Math.sin(t * 5) * 0.12; }
  /** list: [{ p, n }] */
  holes(list) { let n = 0; for (const h of list) { if (n >= MARKS) break; _q.setFromUnitVectors(UP, _v.set(...h.n)); _m.compose(_a.set(h.p[0] + h.n[0] * 0.02, h.p[1] + h.n[1] * 0.02, h.p[2] + h.n[2] * 0.02), _q, ONE); this.marks.setMatrixAt(n++, _m); } this.marks.count = n; this.marks.instanceMatrix.needsUpdate = true; }
  hide() { this.g.visible = false; this.marks.count = 0; }
}
/** Small pictures of the parts for the workshop page, drawn once each with the game's own renderer. */
const shots = new Map();
export function picture(renderer, k, size = 112) {
  if (shots.has(k)) return shots.get(k);
  const f = figureOf(k), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 40), rt = new THREE.WebGLRenderTarget(size, size, { colorSpace: THREE.SRGBColorSpace, samples: 4 }), was = renderer.getRenderTarget(), color = new THREE.Color(), alpha = renderer.getClearAlpha(); renderer.getClearColor(color);
  f.traverse((o) => { if (o.isSprite) o.visible = false; }); f.rotation.set(0, PARTS[k].id === 'beam' || PARTS[k].id === 'stub' ? 0.9 : -0.55, 0); if (PARTS[k].joint === 'wheel') f.rotation.set(0.95, 0.35, 0.3);
  scene.add(f, new THREE.HemisphereLight(0xffffff, 0xc8b8d8, 2.2)); const sun = new THREE.DirectionalLight(0xfff0d8, 2.4); sun.position.set(-2, 4, 4); scene.add(sun);
  const bb = new THREE.Box3().setFromObject(f), c = bb.getCenter(new THREE.Vector3()), r = bb.getSize(new THREE.Vector3()).length() / 2; cam.position.set(c.x, c.y + r * 1.9, c.z + r * 4.4); cam.lookAt(c);
  renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, cam);
  const px = new Uint8Array(size * size * 4); renderer.readRenderTargetPixels(rt, 0, 0, size, size, px); renderer.setRenderTarget(was); renderer.setClearColor(color, alpha); rt.dispose(); f.userData.free();
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const x = cv.getContext('2d'), im = x.createImageData(size, size); for (let y = 0; y < size; y++) im.data.set(px.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), y * size * 4);
  for (let i = 0; i < im.data.length; i += 4) if (im.data[i + 3]) for (let n = 0; n < 3; n++) { const v = im.data[i + n] / 255; im.data[i + n] = 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); }
  x.putImageData(im, 0, 0); shots.set(k, cv); return cv;
}
export const LOOKS = Object.keys(MAKE).length === PARTS.length && !!PART.helm;
