// worldboss/noctbody.js: the body of Noctyra, a fallen star in black glass, nine metres tall. bodies.js poses her; her numbers are in data.js.
// Behind her head hangs a small black sun inside a broken ring of gold. Six wings of blades, a cape cut from the night sky, and a crown
// of nine blades: three are left when the fight begins, six when she burns, all nine when she is the star again.
//   build(rig, def, c, geo)       the parts, under the names bodies.js moves
//   live(e, rig, a, dt, b, q, L)  once a frame after the pose: cape, crown, light, wind-ups, impacts, sky, entrance and fall
// Nothing here changes a rule: every player's game draws it from what that game already knows.
import * as THREE from 'three';
import { G, on, heightAt } from '../../../../core.js';
import { toonMat, part, mergeGeometries, canvasTexture, instancedOutline } from '../../../../rendering/toon.js';
import * as epic from '../epic/index.js';
import * as crown from './crown.js';
import { clamp01, smooth } from './motion.js';
const { sin, cos, max, min, abs, hypot, PI } = Math, TAU = PI * 2;

export const SIZE = 2.15;
const NIGHT = '#17132e', PLATE = '#2b2450', EDGE = '#6a5cc0', GOLD = '#f0cf86', DARKGOLD = '#a98646';
export const LIGHT = ['#b8dcff', '#ff8a3a', '#fff6dc'];
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ground = (x, z) => max(heightAt(x, z), 0);
const BALL = new THREE.SphereGeometry(1, 14, 10), CYL = new THREE.CylinderGeometry(1, 1, 1, 10), CONE = new THREE.ConeGeometry(1, 1, 6), OCT = new THREE.OctahedronGeometry(1, 0);
const lathe = (pts, seg = 20) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
/** A blade of glass that stands on 0 and points up: broad below, thin above, bright along its tip. */
function blade(len, wide, low = NIGHT, high = '#d9ccff', thick = 0.32, bend = 0) {
  const n = 7, pos = [], col = [], idx = [], a = new THREE.Color(low), b = new THREE.Color(high), c = new THREE.Color();
  for (let i = 0; i <= n; i++) {
    const k = i / n, w = wide * (k < 0.28 ? 0.35 + 0.65 * k / 0.28 : 1 - ((k - 0.28) / 0.72) ** 1.4), y = k * len, x = bend * k * k; c.copy(a).lerp(b, k * k);
    for (const [px, pz] of [[-w, 0], [0, w * thick], [w * 0.8, 0], [0, -w * thick]]) { pos.push(px + x, y, pz); col.push(c.r, c.g, c.b); }
    if (i < n) for (let j = 0; j < 4; j++) { const p = i * 4 + j, q = i * 4 + (j + 1) % 4; idx.push(p, q, p + 4, q, q + 4, p + 4); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const f = g.toNonIndexed(); f.computeVertexNormals(); return f;                              // flat faces: it is cut glass
}
/** The black sun's fire: a ring of light with long uneven rays. Used behind her head and in the sky. */
export function corona(color, size) {
  const u = { uC: { value: new THREE.Color(color) }, uT: { value: 0 }, uK: { value: 1 }, uOpen: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vP; uniform vec3 uC; uniform float uT, uK, uOpen;
void main(){ float r = length(vP), a = atan(vP.y, vP.x), R = .42 * (1. - uOpen);
  float ray = .55 + .25 * sin(a * 7. + uT * .3) + .2 * sin(a * 17. - uT * .5) + .16 * sin(a * 31. + uT * .9);
  float disc = 1. - smoothstep(R - .008, R + .004, r), ring = smoothstep(R + .05, R, r) * step(R, r) * 1.6, fire = step(R, r) * pow(max(0., 1. - (r - R) / (.56 * (.55 + .45 * ray))), 2.4);
  vec3 c = uC * fire * .8 + mix(uC, vec3(1.), .7) * (ring + uOpen * smoothstep(.5, 0., r)); gl_FragColor = vec4(c * uK, disc * uK);
}` })); m.scale.setScalar(size); m.userData.noOutline = m.userData.noShadow = true; m.raycast = () => {}; return m;
}
/** Night sky for the cape. lit: only its stars and lines, for the part that shines. */
function sky(lit) {
  return canvasTexture(256, 512, (x, w, h) => {
    let s = 407; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    if (lit) { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); } else { x.clearRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#15112c'); g.addColorStop(0.55, '#2c2560'); g.addColorStop(1, '#6a58c8'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    const P = []; for (let i = 0; i < 34; i++) P.push([10 + r() * (w - 20), 20 + r() * (h - 90)]);
    x.strokeStyle = lit ? 'rgba(255,255,255,.5)' : 'rgba(190,176,255,.5)'; x.lineWidth = 1.6; for (let i = 0; i < 30; i += 5) { x.beginPath(); x.moveTo(...P[i]); for (let j = 1; j < 5; j++) x.lineTo(...P[i + j]); x.stroke(); }
    x.fillStyle = '#fff'; for (let i = 0; i < 34; i++) { x.beginPath(); x.arc(P[i][0], P[i][1], i % 4 ? 2.4 : 4.4, 0, TAU); x.fill(); }
    if (lit) { const g = x.createLinearGradient(0, h * 0.72, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.75)'); x.fillStyle = g; x.fillRect(0, h * 0.7, w, h * 0.3); }
    else { x.fillStyle = GOLD; x.fillRect(0, 0, 5, h); x.fillRect(w - 5, 0, 5, h); x.globalCompositeOperation = 'destination-out'; for (let q = 0; q < w; q += 22) { const d = 24 + r() * 90; x.beginPath(); x.moveTo(q - 2, h + 1); x.lineTo(q + 8 + r() * 6, h - d); x.lineTo(q + 22, h + 1); x.fill(); } }
  });
}
let maps = null;

export function build(rig, def, c, geo) {
  const p = rig.p, grp = (o, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); o.add(g); return g; };
  const keep = (o) => { rig.nodes.push({ o, px: o.position.x, py: o.position.y, pz: o.position.z, rx: o.rotation.x, ry: o.rotation.y, rz: o.rotation.z, sx: o.scale.x, sy: o.scale.y, sz: o.scale.z }); return o; };
  const mesh = (o, name, make, x = 0, y = 0, z = 0, mat = rig.mat) => { const m = new THREE.Mesh(geo(name, make), mat); m.position.set(x, y, z); o.add(m); return m; };
  const plain = (m) => { m.userData.noOutline = m.userData.noShadow = true; return m; };
  rig.baseScale = SIZE * ((def.model && def.model.scale) || 1); rig.wide = 1.8;
  rig.glowU = toonMat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 1, rim: 0, unique: true }); rig.glowDim = new THREE.Color('#4a4488'); rig.glowTarget = new THREE.Color(LIGHT[0]);
  rig.glowPhase = LIGHT.map((q) => new THREE.Color(q)); rig.glowU.color.copy(rig.glowDim); rig.glowU.emissive.copy(rig.glowDim);
  rig.inner = new THREE.MeshBasicMaterial({ color: LIGHT[0], transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending });
  p.sink = keep(grp(rig.root, 0, 0, 0));
  mesh(p.sink, 'torso', () => {
    const l = [part(lathe([[0.02, 0.35], [0.12, 1.2], [0.24, 1.85], [0.21, 2.05], [0.3, 2.35], [0.44, 2.62], [0.4, 2.85], [0.16, 2.98], [0.09, 3.1]]), NIGHT, { sz: 0.78 })];
    l.push(part(lathe([[0.27, 1.86], [0.31, 1.95], [0.25, 2.04]]), GOLD, { sz: 0.85 }), part(lathe([[0.2, 2.94], [0.27, 3.12], [0.24, 3.13], [0.15, 2.98]]), GOLD, { sz: 0.9 }));
    for (const s of [-1, 1]) {                                                                  // breastplate, collar horns
      l.push(part(BALL, PLATE, { x: s * 0.19, y: 2.52, z: 0.16, sx: 0.24, sy: 0.27, sz: 0.2 }), part(blade(1.0, 0.13, PLATE, EDGE), null, { x: s * 0.2, y: 2.86, z: -0.12, rz: -s * 0.62, rx: -0.3 }));
      for (let i = 0; i < 3; i++) l.push(part(CYL, GOLD, { x: s * (0.19 - i * 0.025), y: 2.28 - i * 0.12, z: 0.2 - i * 0.015, sx: 0.014, sy: 0.3, sz: 0.014, rz: s * 1.05, rx: 0.2 }));
    }
    for (let i = 0; i < 9; i++) {                                                               // long plates in place of legs, each ending in a point of light
      const a = (i + 0.5) / 9 * TAU, front = cos(a), len = 1.55 + 0.42 * (i % 2) + 0.22 * abs(front); l.push(part(blade(len, 0.23, PLATE, i % 2 ? '#8f80e0' : EDGE), null, { rx: PI, ry: 0 }).rotateX(-0.24).rotateY(a).translate(sin(a) * 0.2, 1.95, cos(a) * 0.17));
      if (i % 3 === 0) l.push(part(blade(len * 0.62, 0.1, GOLD, DARKGOLD), null, { rx: PI }).rotateX(-0.32).rotateY(a).translate(sin(a) * 0.27, 1.94, cos(a) * 0.23));
    }
    // the helm: a smooth face without a face, swept back into horns
    l.push(part(lathe([[0.02, 0], [0.12, 0.05], [0.2, 0.2], [0.24, 0.42], [0.19, 0.62], [0.02, 0.74]], 18), NIGHT, { y: 3.04, z: 0.02, sz: 1.12 }), part(blade(0.62, 0.06, GOLD, GOLD), null, { y: 3.62, z: 0.12, rx: -0.45 }));
    for (const s of [-1, 1]) l.push(part(blade(0.85, 0.1, PLATE, GOLD, 0.4), null, { x: s * 0.19, y: 3.5, z: -0.02, rz: -s * 0.75, rx: -0.4 }), part(blade(0.5, 0.07, PLATE, EDGE, 0.4), null, { x: s * 0.21, y: 3.36, z: 0, rz: -s * 1.25, rx: -0.3 }), part(CYL, GOLD, { x: s * 0.13, y: 3.35, z: 0.235, sx: 0.012, sy: 0.4, sz: 0.012, rz: s * 0.2 }));
    return l;
  });
  plain(mesh(p.sink, 'slit', () => [part(OCT, null, { sx: 0.035, sy: 0.26, sz: 0.03 })], 0, 3.36, 0.275, rig.glowU));
  plain(mesh(p.sink, 'core', () => [part(lathe([[0.02, 0.2], [0.16, 0.9], [0.24, 1.7], [0.02, 1.95]], 12), null, { sz: 0.85 })], 0, 0, 0, rig.inner));                  // light between the plates
  p.star = plain(mesh(p.sink, 'star', () => [part(OCT, null, {}), part(OCT, null, { rz: PI / 4, s: 0.62 })], 0, 2.44, 0.37, rig.glowU)); p.star.scale.set(0.1, 0.15, 0.05); keep(p.star);
  // the small black sun behind her head
  p.halo = keep(grp(p.sink, 0, 3.4, -0.55)); p.halo.rotation.z = -0.25; rig.nodes[rig.nodes.length - 1].rz = -0.25; rig.sun = corona(LIGHT[0], 2.25); p.halo.add(rig.sun);
  mesh(p.halo, 'ring', () => { const l = [new THREE.TorusGeometry(1.42, 0.045, 6, 40, PI * 1.42), new THREE.TorusGeometry(1.26, 0.018, 5, 40, PI * 1.3)].map((g) => part(g, GOLD)); for (let i = 0; i < 13; i++) { const a = 0.08 + i * 0.345; l.push(part(blade(i % 3 ? 0.28 : 0.62, 0.06, GOLD, '#fff2cc'), null, { x: cos(a) * 1.44, y: sin(a) * 1.44, rz: a - PI / 2 })); } return l; });
  // arms: stacked shoulder plates, thin forearms, long hands
  const arm = (s) => () => {
    const l = [part(CYL, NIGHT, { y: -0.4, sx: 0.065, sy: 0.8, sz: 0.065 }), part(lathe([[0.06, -0.92], [0.13, -0.6], [0.1, -0.45]], 12), PLATE), part(lathe([[0.11, -0.47], [0.14, -0.44], [0.1, -0.41]], 12), GOLD), part(BALL, NIGHT, { y: -0.98, sx: 0.07, sy: 0.1, sz: 0.05 })];
    for (let i = 0; i < 3; i++) l.push(part(blade(0.8 - i * 0.17, 0.2 - i * 0.03, PLATE, i ? EDGE : GOLD, 0.6), null, { x: s * i * 0.03, y: 0.1 - i * 0.13, rz: -s * (1.0 + i * 0.32) })); l.push(part(blade(0.62, 0.06, EDGE, '#d9ccff'), null, { x: s * 0.06, y: -0.62, z: -0.06, rx: -0.5, rz: -s * 0.3 }));
    for (let i = 0; i < 4; i++) l.push(part(CONE, NIGHT, { x: (i - 1.5) * 0.035, y: -1.14 - (i % 3 ? 0.03 : 0), z: 0.02, sx: 0.016, sy: 0.24, sz: 0.016, rx: PI + 0.15 })); return l;
  };
  p.armL = mesh(p.sink, 'armL', arm(-1), -0.55, 2.74, 0); p.armL.rotation.z = -0.14; keep(p.armL);
  p.armR = mesh(p.sink, 'armR', arm(1), 0.55, 2.74, 0); p.armR.rotation.z = 0.14; keep(p.armR);
  // the glaive: a crescent moon on a shaft
  p.glaive = keep(mesh(p.armR, 'glaive', () => { const l = [part(CYL, DARKGOLD, { y: -0.35, sx: 0.028, sy: 2.7, sz: 0.028 }), part(blade(0.5, 0.06, GOLD, '#fff2cc'), null, { y: 0.98 }), part(BALL, GOLD, { y: -1.68, sx: 0.1, sy: 0.13, sz: 0.1 })]; for (const s of [-1, 1]) l.push(part(blade(0.36, 0.06, GOLD, GOLD), null, { y: -1.62, rx: s * 1.1 })); return l; }, 0, -0.95, 0.06));
  plain(mesh(p.glaive, 'moon', () => {
    const o = 0.95, sh = new THREE.Shape(); sh.absarc(0, 0, o, -0.62 * PI, 0.42 * PI, false); sh.absarc(-0.24, 0.05, o * 0.9, 0.39 * PI, -0.62 * PI, true);
    return [new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: false, curveSegments: 22 })];
  }, 0, -1.75, 0, rig.glowU)).rotation.set(0, -PI / 2, -0.35);
  p.edge = new THREE.Object3D(); p.edge.position.set(0, -2.75, 0.35); p.glaive.add(p.edge); p.hilt = new THREE.Object3D(); p.hilt.position.set(0, -1.3, 0); p.glaive.add(p.hilt);
  // wings: six fans of blades
  p.wings = keep(grp(p.sink, 0, 2.75, -0.62)); p.shards = [];
  for (let i = 0; i < 6; i++) {
    const s = i < 3 ? -1 : 1, k = i % 3, m = mesh(p.wings, 'wing' + i, () => [part(blade(2.5 - k * 0.32, 0.2, '#241c50', '#e4daff', 0.3, s * 0.35), null), part(blade(1.75 - k * 0.2, 0.15, NIGHT, '#a898f0', 0.3, s * 0.3), null, { x: s * 0.2, rz: -s * 0.2, z: -0.04 }), part(blade(0.95, 0.09, GOLD, '#fff2cc', 0.5), null, { x: -s * 0.09, z: 0.06, rz: s * 0.06 })], s * (0.5 + k * 0.3), 0.55 - k * 0.5, 0);
    m.rotation.z = -s * (0.4 + k * 0.52); keep(m); p.shards.push(m);
  }
  // the crown: nine blades that stand over her head
  rig.crown = new THREE.InstancedMesh(geo('crown', () => [blade(0.95, 0.11, GOLD, '#ffffff', 0.5)]), new THREE.MeshBasicMaterial({ vertexColors: true, color: '#ffffff' }), 9); rig.crown.frustumCulled = false; rig.crown.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const line = instancedOutline(rig.crown, 0.02); plain(rig.crown); p.sink.add(rig.crown, line);
  // the bones of the old cape stay for the pose; the cape itself is one sheet of points
  p.cloak = []; p.cloak2 = []; for (let i = 0; i < 5; i++) { p.cloak.push(keep(new THREE.Object3D())); p.cloak2.push(keep(new THREE.Object3D())); }
  cape(rig); rig.veil = [rig.inner];
}

// ---- the cape ----------------------------------------------------------------------------------------------------------------------
const C = 11, R = 12, LEN = 0.35;
function cape(rig) {
  maps = maps || [sky(false), sky(true)];
  const n = C * R, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [];
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) { uv.set([i / (C - 1), 1 - j / (R - 1)], (j * C + i) * 2); if (i < C - 1 && j < R - 1) { const q = j * C + i; idx.push(q, q + C, q + 1, q + 1, q + C, q + C + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const mat = (rig.capeMat = toonMat('#ffffff', { map: maps[0], side: THREE.DoubleSide, alphaTest: 0.5, rim: 0.3, unique: true })); mat.emissiveMap = maps[1]; mat.emissive.set(LIGHT[0]); mat.emissiveIntensity = 0.8;
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.matrixAutoUpdate = false; m.castShadow = true; m.userData.noOutline = true; rig.outer.add(m); rig.cape = { m, pos, x: new Float32Array(n * 3), o: new Float32Array(n * 3), on: false };
}
const top = V(), mid = V(), wind = V();
function drape(rig, dt, t, blow) {
  const { m, pos, x: X, o: O } = rig.cape, S = rig.baseScale, h = min(dt, 1 / 30), h2 = h * h, keep = Math.exp(-1.6 * h), sink = rig.p.sink; m.matrix.copy(rig.outer.matrixWorld).invert(); m.matrixWorldNeedsUpdate = true;
  mid.set(0, 1.6, 0); sink.localToWorld(mid); const floor = ground(mid.x, mid.z) + 0.08, L = LEN * S; let fresh = !rig.cape.on;
  for (let i = 0; i < C; i++) { const a = (i / (C - 1) - 0.5) * 2.5; top.set(sin(a) * 0.62, 2.98 - 0.16 * abs(a) * abs(a) * 0.6, -0.02 - cos(a) * 0.3); sink.localToWorld(top); if (!fresh && hypot(X[i * 3] - top.x, X[i * 3 + 1] - top.y, X[i * 3 + 2] - top.z) > 9) fresh = true; X[i * 3] = top.x; X[i * 3 + 1] = top.y; X[i * 3 + 2] = top.z; }
  if (fresh) { rig.cape.on = true; for (let j = 1; j < R; j++) for (let i = 0; i < C; i++) { const q = (j * C + i) * 3; X[q] = O[q] = X[i * 3]; X[q + 1] = O[q + 1] = X[i * 3 + 1] - j * L; X[q + 2] = O[q + 2] = X[i * 3 + 2]; } }
  const bx = -sin(rig.yaw), bz = -cos(rig.yaw);
  for (let j = 1; j < R; j++) for (let i = 0; i < C; i++) {
    const q = (j * C + i) * 3, f = j / R, w = 1.8 + blow, x = X[q], y = X[q + 1], z = X[q + 2];
    X[q] += (x - O[q]) * keep + (sin(t * 1.3 + i * 0.5 + j * 0.45) * w * f + wind.x * f + bx * (1.6 + blow * 1.3)) * h2; X[q + 1] += (y - O[q + 1]) * keep + (-8.5 + sin(t * 1.7 + i * 0.7) * w * 0.6 * f + wind.y * f + blow * 1.2) * h2; X[q + 2] += (z - O[q + 2]) * keep + (cos(t * 1.1 + i * 0.6 + j * 0.4) * w * f + wind.z * f + bz * (1.6 + blow * 1.3)) * h2; O[q] = x; O[q + 1] = y; O[q + 2] = z;
    const dx = X[q] - mid.x, dz = X[q + 2] - mid.z, d = hypot(dx, dz) || 1, r = 0.42 * S; if (d < r) { X[q] = mid.x + dx / d * r; X[q + 2] = mid.z + dz / d * r; } if (X[q + 1] < floor) { X[q + 1] = floor; O[q] += (X[q] - O[q]) * 0.3; O[q + 2] += (X[q + 2] - O[q + 2]) * 0.3; }
  }
  for (let k = 0; k < 3; k++) for (let j = 1; j < R; j++) for (let i = 0; i < C; i++) {
    const b = (j * C + i) * 3, a = b - C * 3; let dx = X[b] - X[a], dy = X[b + 1] - X[a + 1], dz = X[b + 2] - X[a + 2], d = hypot(dx, dy, dz) || 1e-4, e = (d - L) / d, w = j === 1 ? 1 : 0.5; X[b] -= dx * e * w; X[b + 1] -= dy * e * w; X[b + 2] -= dz * e * w; if (j > 1) { X[a] += dx * e * 0.5; X[a + 1] += dy * e * 0.5; X[a + 2] += dz * e * 0.5; }
    if (i) { const s = b - 3, want = (0.13 + 0.024 * j) * S; dx = X[b] - X[s]; dy = X[b + 1] - X[s + 1]; dz = X[b + 2] - X[s + 2]; d = hypot(dx, dy, dz) || 1e-4; e = (d - want) / d * 0.3; X[b] -= dx * e; X[b + 1] -= dy * e; X[b + 2] -= dz * e; X[s] += dx * e; X[s + 1] += dy * e; X[s + 2] += dz * e; }
  }
  pos.set(X); m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals(); wind.multiplyScalar(Math.exp(-3 * dt));
}

// ---- what happens around her -------------------------------------------------------------------------------------------------------
const SKY = [{ sun: '#a8c8ff', shade: '#3c3c78', haze: '#2c2f68', low: '#5a62b0', high: '#0a0a24', rim: '#c4e0ff', dark: 0.68, thick: 1.5 },
  { sun: '#ffb27a', shade: '#54305e', haze: '#5c2a44', low: '#c85a3c', high: '#1c0a1e', rim: '#ffb070', dark: 0.7, thick: 1.6 },
  { sun: '#e4dcff', shade: '#2e2a52', haze: '#16132e', low: '#3a3268', high: '#030208', rim: '#ffffff', dark: 0.86, thick: 1.5 }];
const DAWN = { sun: '#ffe9c0', shade: '#9a92cc', haze: '#ffdcc4', low: '#ffd2a8', high: '#7fa6e0', rim: '#fff4d8', dark: 0.05, thick: 0.8 };
const STONE = { stone: '#9a92b4', dusty: '#c4bcd8' };
const HITS = { glaive: { z: 4.4, power: 0.6, r: 6 }, blink: { z: 1.5, power: 0.7, r: 6.5 }, shards: null, thunderfall: { z: 0, power: 0.3, r: 5, crack: false }, sunwheel: { z: 0, power: 0.6, r: 7 }, cinderRings: { z: 0, power: 1, r: 9 }, meteor: null, attendants: { z: 0, power: 0.4, r: 8, crack: false },
  starfall: { z: 0, power: 0.6, r: 10, crack: false }, hollowing: null, crownbeam: { z: 6, power: 0.8, r: 6 }, lastlight: { z: 5.5, power: 1.3, r: 13 } };
const at = V(), far = V(), m4 = new THREE.Matrix4(), qu = new THREE.Quaternion(), eu = new THREE.Euler(), pv = V(), sv = V(), hot = new THREE.Color('#ffffff');
const put = (o, x, y, z, out = at) => o.localToWorld(out.set(x, y, z));
let seen = -1e9;

export function live(e, rig, a, dt, b, q, L) {
  const p = rig.p, ph = min(2, max(0, e._phase || 0)), asleep = e.state === 'dormant', t = a.t, d = hypot(G.player.pos.x - e.x, G.player.pos.z - e.z), near = d < 80, id = b.on ? b.a.id : '', wound = b.on && b.t < b.W ? clamp01(b.t / b.W) : 0, dying = e._dying ? e._deathT : -1;
  if (L.stage === undefined) { L.stage = asleep ? -1 : ph; L.blaze = 0; L.blow = 0; L.full = 0; } if (asleep) { L.stage = -1; L.fell = L.gone = false; }
  rig.yaw = e.yaw; rig.outer.updateMatrixWorld(true); if (rig.light) rig.light.visible = false;      // the star of her last light is drawn below
  const opening = e.state === 'intro' && !e._phase ? smooth((a.intro - 0.25) / 0.4) : asleep ? 0 : 1;

  // light: moon blue, ember, white
  const want = max(wound * wound, id === 'lastlight' ? wound : 0, e.state === 'intro' ? smooth(a.intro * 2) : 0); L.blaze += (want - L.blaze) * (1 - Math.exp(-9 * dt)); L.blow *= Math.exp(-1.8 * dt);
  const life = dying >= 0 ? max(0, 1 - max(0, dying - 2.6) / 1.4) : 0.25 + 0.75 * opening, C0 = rig.glowU.color;
  rig.inner.color.copy(C0); if (!(rig.thin > 0)) rig.inner.opacity = life * (0.34 + 0.12 * sin(t * 2) + 0.5 * L.blaze) * (epic.calm() ? 0.7 : 1);
  const cu = rig.sun.material.uniforms; cu.uC.value.copy(C0); cu.uT.value = t; cu.uK.value = life * (rig.thin > 0 ? 1 - 0.8 * rig.thin : 1) * (0.8 + 0.35 * L.blaze); cu.uOpen.value = dying > 2 ? 0.9 * smooth((dying - 2) / 1.6) : 0; rig.sun.scale.setScalar(2.25 * (0.55 + 0.45 * opening) * (1 + 0.22 * L.blaze + 0.12 * ph)); rig.sun.rotation.z = -p.halo.rotation.z;
  rig.capeMat.emissive.copy(C0); rig.capeMat.emissiveIntensity = life * (0.55 + 0.35 * ph + 0.6 * L.blaze);
  for (let i = 0; i < 6; i++) { const s = p.shards[i], side = i < 3 ? -1 : 1; s.scale.y *= (0.45 + 0.55 * opening) * (1 + 0.1 * ph); s.rotation.z += side * 0.45 * (1 - opening) - side * 0.05 * sin(t * 1.5 + i); }

  // her crown fills as she remembers what she was
  L.full += ((asleep ? 0 : dying > 2.8 ? 0 : 3 + 3 * ph) - L.full) * (1 - Math.exp(-2 * dt));
  for (let i = 0; i < 9; i++) { const n = [0, 3, 6, 1, 4, 7, 2, 5, 8][i], k = smooth(L.full - i), w = n / 9 * TAU + t * (0.35 + 0.5 * ph * L.blaze), r = 0.62 + 0.1 * ph + 0.25 * L.blaze; m4.compose(pv.set(sin(w) * r, 4.05 + 0.05 * sin(t * 2 + n) + 0.25 * L.blaze, cos(w) * r - 0.08), qu.setFromEuler(eu.set(0.24, w, 0, 'YXZ')), sv.setScalar(max(0.001, k * (0.8 + 0.12 * ph)))); rig.crown.setMatrixAt(i, m4); }
  rig.crown.instanceMatrix.needsUpdate = true; rig.crown.visible = !(rig.thin > 0.3); rig.crown.material.color.copy(C0).lerp(hot, 0.35 + 0.4 * L.blaze);
  if (L.x0 !== undefined && dt > 0) { wind.x -= (e.x - L.x0) * 3; wind.z -= (e.z - L.z0) * 3; } L.x0 = e.x; L.z0 = e.z;
  if (d < 110) drape(rig, dt, t, 1.2 * ph + 7 * L.blow + (id === 'lastlight' ? 6 * wound : 0));
  if (asleep || !near) return;

  if (dying > 2.6) { epic.mood(DAWN); crown.want(e, ph, 0, true); } else { epic.mood(SKY[ph]); crown.want(e, ph, L.blaze, false); }
  const color = LIGHT[ph]; if (Math.random() < dt * (3 + 4 * ph)) epic.embers(e.x, e.z, { r: 22, n: 2, h: 9, rise: ph === 1 ? 3 : 1.2, color });
  if (e.state === 'intro' && L.stage !== ph) { L.stage = ph; L.intro = 0; } if (e.state === 'intro') enter(e, rig, dt, ph, L); else L.intro = undefined;
  if (dying >= 0) { fall(e, rig, dying, dt, L); return; }

  // the blade draws its path; the light gathers where the blow will come from
  if ((id === 'glaive' || id === 'blink' || id === 'lastlight') && b.t > b.W - 0.2 && b.t < b.W + 0.35 || id === 'blink' && e.state === 'active') { put(p.hilt, 0, 0, 0); put(p.edge, 0, 0, 0, far); epic.trail('noct', at.x, at.y, at.z, far.x, far.y, far.z, { color, life: 0.3 }); }
  if (id === 'blink' && e.state === 'active') { put(p.sink, 0, 2.4, 0); epic.sparks(at.x, at.y, at.z, { n: 3, power: 0.7, color }); }
  if (wound) {
    if (id === 'glaive' || id === 'blink') p.edge.getWorldPosition(at); else if (id === 'shards') put(p.armL, 0, -1.1, 0); else if (id === 'hollowing') put(p.sink, 0, 2.4, 0.9); else if (id === 'lastlight') put(p.sink, 0, 5.4, 0.6); else if (id === 'meteor' || id === 'thunderfall' || id === 'starfall') put(p.sink, 0, 4.9, 0); else put(p.sink, 0, 3.4, 0.4);
    const last = id === 'lastlight'; epic.glow('noct', at.x, at.y, at.z, last ? wound : wound * wound, { color, r: last ? 2.5 + 5 * wound : 3 }); if (last) { L.blow = max(L.blow, wound); if (Math.random() < dt * 12) epic.sparks(at.x, at.y, at.z, { n: 3, power: 0.9, color }); }
  }
  if (id === 'hollowing' && e.state === 'active') { put(p.sink, 0, 2.4, 0.9); epic.glow('noct', at.x, at.y, at.z, 0.5 + 0.5 * clamp01(e.stateT / e._actDur), { color, r: 5 }); if (Math.random() < dt * 24) { const w = Math.random() * TAU, r = 6 + 10 * Math.random(); epic.dust(e.x + sin(w) * r, e.z + cos(w) * r, { r: 1, power: 0.35, n: 2, color: STONE.dusty }); } L.pull = true; L.blow = 1; }
  else if (L.pull) { L.pull = false; if (e.state === 'recover') { epic.impact(e.x, e.z, { ...STONE, color, power: 1.1, r: 11 }); epic.hold(0.6); } }
  if (id === 'sunwheel' && e.state === 'active') {
    L.ray = (L.ray || 0) - dt; const w = e._beamYaw; put(p.sink, 0, 3.4, 0.4); epic.glow('noct', at.x, at.y, at.z, 0.8, { color, r: 4 });
    if (L.ray < 0) { L.ray = 0.13; const r = 6 + 16 * Math.random(); epic.sparks(e.x + sin(w) * r, ground(e.x, e.z) + 0.4, e.z + cos(w) * r, { n: 7, power: 0.9, color }); epic.embers(e.x + sin(w) * r, e.z + cos(w) * r, { r: 2, n: 3, h: 1, rise: 3, color }); }
    L.crack = (L.crack || 0) - dt; if (L.crack < 0) { L.crack = 0.55; epic.cracks(e.x + sin(w) * 11, e.z + cos(w) * 11, { r: 5, dur: 5, color }); }
  }
  if (id === 'starfall' && e.state === 'active' && e._sub !== L.wave) { L.wave = e._sub; epic.ring(e.x, e.z, { r: 16, dur: 0.8, color }); epic.kick(0.25); L.blow = 1; }
  if (id === 'thunderfall' && e.state === 'active' && e._sub !== L.wave) { L.wave = e._sub; if (e._sub % 2) epic.flash('#cfe4ff', 0.3); }
  // it lands. A lunge lands where its dash ends
  if (b.on && b.t >= b.W && L.struck !== e._atkN && (id !== 'blink' || e.state === 'recover')) {
    L.struck = e._atkN; L.wave = -1; L.blow = 1; const h = HITS[id]; if (h) epic.impact(e.x + sin(e.yaw) * h.z, e.z + cos(e.yaw) * h.z, { ...STONE, color, ...h });
    if (id === 'crownbeam') for (let i = 1; i < 4; i++) epic.cracks(e.x + sin(e._beamYaw) * i * 8, e.z + cos(e._beamYaw) * i * 8, { r: 4.5, dur: 6, color });
    if (id === 'cinderRings' || id === 'lastlight') crown.pulse(); if (id === 'lastlight') { epic.flash('#fff4d8', 0.6); epic.hold(0.95); }
  }
}
/** Her meteors: the ground breaks where one comes down. */
on('proj:hit', (m) => { const q = m && (m.proj || m.projectile || m); if (q && q.visual === 'meteor' && q.src && q.src.defId === 'noctyra') epic.impact(q.x, q.z, { ...STONE, color: LIGHT[1], power: 0.95, r: 8 }); });

function enter(e, rig, dt, ph, L) {
  const was = L.intro || 0, now = (L.intro = was + dt), D = e._introDur, on_ = (s) => was < s && now >= s, x = e.x, z = e.z, y = ground(x, z), side = (f, r) => ({ x: x + sin(e.yaw) * f + cos(e.yaw) * r, z: z + cos(e.yaw) * f - sin(e.yaw) * r }), color = LIGHT[ph];
  if (was === 0) {
    if (ph === 0 && G.time.now - seen > 20) { seen = G.time.now; const f = side(9, -4), g = side(17, 3); epic.shot({ from: { ...f, y: y + 1.1 }, to: { ...g, y: y + 2.4 }, look: { x, y: y + 5, z }, lookTo: { x, y: y + 9, z }, dur: D + 0.2 }); }
    else if (ph) { const f = side(15, ph === 1 ? 9 : -9), g = side(17, ph === 1 ? 2 : -2); epic.phaseShot({ from: { ...f, y: y + 2.2 }, to: { ...g, y: y + 3 }, look: { x, y: y + 8, z }, dur: D * 0.86, ease: 0.45 }); }
  }
  if (on_(D * 0.12) && !ph) { epic.ring(x, z, { r: 26, dur: 1.6, color }); epic.kick(0.3); }
  if (on_(D * 0.4)) {                                                                            // she opens her wings: light runs out over the whole floor
    if (ph) epic.surge(x, y + 8, z, color, 7);
    crown.pulse(); L.blow = 1.4; for (let i = 0; i < 3; i++) epic.ring(x, z, { r: 14 + 7 * i, dur: 1, color, wait: 0.16 * i }); epic.kick(0.7); epic.flash(color, ph === 2 ? 0.7 : 0.45);
    put(rig.p.sink, 0, 2.6, 0); epic.sparks(at.x, at.y, at.z, { n: 44, power: 1.8, color }); if (ph) { epic.impact(x, z, { ...STONE, color, power: 1, r: 12 }); epic.hold(0.6); }
    if (!ph) epic.card(e.name, e.def.title, { color: '#dcecff', dur: D * 0.62 });
  }
  if (now > D * 0.4 && now < D * 0.9) { L.blow = max(L.blow, 0.7); if (Math.random() < dt * 14) epic.embers(x, z, { r: 10, n: 4, h: 8, rise: 3, color }); }
}
/** She is thrown back, sinks on one knee, and the black sun opens. Then she goes up again, a little way. */
function fall(e, rig, t, dt, L) {
  if (t > 0.95 && !L.fell) { L.fell = true; epic.impact(e.x, e.z, { ...STONE, color: '#ffe9c0', power: 1, r: 10 }); }
  if (t > 2.6 && !L.gone) { L.gone = true; crown.dawn(e.x, e.z); epic.flash('#fff0cc', 0.6); epic.kick(0.6); for (let i = 0; i < 4; i++) epic.ring(e.x, e.z, { r: 12 + 7 * i, dur: 1.7, color: '#ffe9b8', wait: 0.3 * i }); put(rig.p.sink, 0, 2.4, 0); epic.sparks(at.x, at.y, at.z, { n: 60, power: 2, color: '#fff0c8' }); wind.y += 40; L.blow = 1.4; }
  if (t > 2.6 && Math.random() < dt * 30) epic.embers(e.x, e.z, { r: 5 + t, n: 4, h: 9, rise: 5, color: Math.random() < 0.6 ? '#fff0c8' : '#c9b8ff' });
}
