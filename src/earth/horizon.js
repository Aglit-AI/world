// =============================================================================
// Aglitica: earth/horizon.js — what is seen from far away.
//   shapes   every open land as one coarse mesh (24 m steps), so a shore is a shape on the horizon before it is ground under a boat
//   Mend     the line of sky-stone arches down the middle of the world (WORLD.md): one arch, drawn many times
//   Hem Fog  the bank of cloud round the open sea. Behind it lie the lands that are not ready.
// =============================================================================
import * as THREE from 'three';
import * as P from '../anime/look/palette.js';
import { pairMat, LOOK } from '../anime/look/cohesion.js';
import { heightAt, biomeAt, hash2 } from '../core.js';
import { CHUNK, CELL, CV, chunkAt, landId, isOpen, stitch } from './shape.js';
import { OPEN, MEND } from './lands.js';
import { lookOf, SKYSTONE } from './looks.js';

const STEP = 24, M = CHUNK / STEP, HOME = 600;

// ---- shapes ------------------------------------------------------------------------------------------------------------------
/** Built a little per frame: call work(ms) until it returns true. hide(rect) leaves out what the ground window draws itself. */
export function makeShapes() {
  const todo = [], pos = [], col = [], quads = []; let mesh = null, geo = null, home = false;
  for (let j = Math.floor(Math.min(...OPEN.map((b) => b.z0)) / CHUNK); j * CHUNK < Math.max(...OPEN.map((b) => b.z1)); j++) for (let i = Math.floor(Math.min(...OPEN.map((b) => b.x0)) / CHUNK); i * CHUNK < Math.max(...OPEN.map((b) => b.x1)); i++) if (isOpen((i + 0.5) * CHUNK, (j + 0.5) * CHUNK)) todo.push([i, j]);
  const ISLE = { meadow: '#8fc36a', highlands: '#6fa56a', marsh: '#5f9c86', badlands: '#c98a66', peak: '#dfe6f4', crown: '#b9c08c' }, tone = new Map(), T = (hex) => { let c = tone.get(hex); if (!c) tone.set(hex, c = P.lin(hex)); return c; };
  function add(x0, z0, n, hAt, cAt) {
    const base = pos.length / 3, hs = []; let top = -99; for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++) { const h = hAt(x0 + a * STEP, z0 + b * STEP, a, b); hs.push(h); top = Math.max(top, h); } if (top < 0.5) return;
    for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++) { const x = x0 + a * STEP, z = z0 + b * STEP, h = hs[b * (n + 1) + a], c = cAt(x, z, h), k = 0.9 + 0.2 * hash2(Math.round(x), Math.round(z), 5); pos.push(x, h - 5, z); col.push(c[0] * k, c[1] * k, c[2] * k); }
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const p = base + b * (n + 1) + a, q = p + 1, r = p + n + 1; if (Math.max(hs[b * (n + 1) + a], hs[b * (n + 1) + a + 1], hs[(b + 1) * (n + 1) + a], hs[(b + 1) * (n + 1) + a + 1]) > 0.2) quads.push([x0 + (a + 0.5) * STEP, z0 + (b + 0.5) * STEP, p, r, q, q, r, r + 1]); }
  }
  const S = {
    group: new THREE.Group(), ready: false,
    work(ms) {
      if (S.ready) return true; const t0 = performance.now();
      while (todo.length && performance.now() - t0 < ms) { const [i, j] = todo.pop(), c = chunkAt(i, j), look = lookOf(landId((i + 0.5) * CHUNK, (j + 0.5) * CHUNK) || [[1, 1], [M - 1, 1], [1, M - 1], [M - 1, M - 1], [M >> 1, 0], [0, M >> 1]].map(([a, b]) => landId(i * CHUNK + a * STEP, j * CHUNK + b * STEP)).find(Boolean) || ''); if (c.max < 1) continue;
        add(i * CHUNK, j * CHUNK, M, (x, z, a, b) => c.h[b * (STEP / CELL) * CV + a * (STEP / CELL)] + (c.h[b * (STEP / CELL) * CV + a * (STEP / CELL)] > 4 ? 4 : 0), (x, z, h) => T(h < 2.2 ? look.sand[0] : h > 26 ? look.cliff[0] : look.far[0])); }
      if (todo.length) return false;
      if (!home) { home = true; add(-HOME, -HOME, HOME * 2 / STEP, (x, z) => heightAt(Math.max(-599, Math.min(599, x)), Math.max(-599, Math.min(599, z))), (x, z, h) => T(h < 2 ? '#ecdcb4' : h > 125 ? ISLE.peak : ISLE[biomeAt(Math.max(-599, Math.min(599, x)), Math.max(-599, Math.min(599, z)))] || ISLE.meadow)); return false; }
      geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(quads.length * 6), 1));
      const all = geo.index.array; quads.forEach((q, i) => all.set(q.slice(2), i * 6)); geo.computeVertexNormals(); pos.length = col.length = 0;
      mesh = new THREE.Mesh(geo, pairMat('rock', ['#ffffff', '#8d8fc0'], { vertexColors: true })); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.userData.noOutline = true; mesh.raycast = () => {}; S.group.add(mesh); S.ready = true; return true;
    },
    /** window rect {x, y, z: size} or null; onIsle: the first island draws itself */
    hide(rect, size, onIsle) {
      if (!mesh) return; const a = geo.index.array; let n = 0;
      for (const q of quads) { const x = q[0], z = q[1]; if (rect && x > rect.x && z > rect.y && x < rect.x + size && z < rect.y + size && !(Math.abs(x) < HOME && Math.abs(z) < HOME)) continue; if (onIsle && Math.abs(x) < HOME && Math.abs(z) < HOME) continue; for (let k = 2; k < 8; k++) a[n++] = q[k]; }
      geo.setDrawRange(0, n); geo.index.needsUpdate = true;
    },
  };
  return S;
}

// ---- the Mend ----------------------------------------------------------------------------------------------------------------
/** An arch from (-1, 0) to (1, 0), 1 high: a thick, faceted drop that ran down both sides and froze. */
function archGeo() {
  const A = 26, R = 9, p = [], id = [], col = [];
  for (let a = 0; a <= A; a++) {
    const t = a / A, ang = Math.PI * t, cx = -Math.cos(ang), cy = Math.pow(Math.sin(ang), 0.82), tx = Math.sin(ang), ty = Math.cos(ang), l = Math.hypot(tx, ty) || 1, foot = Math.abs(t - 0.5) * 2;
    const r = 0.085 + 0.13 * foot ** 3 + 0.022 * Math.sin(a * 2.3) + 0.03 * (hash2(a, 1, 44) - 0.5), knot = 1 + 0.35 * Math.exp(-(((t - 0.5) * 9) ** 2));
    for (let i = 0; i < R; i++) { const b = i / R * Math.PI * 2 + a * 0.21, q = r * knot * (0.86 + 0.28 * hash2(a, i, 45)), u = Math.cos(b) * q, v = Math.sin(b) * q; p.push(cx - ty / l * u, cy + tx / l * u - (foot > 0.9 ? 0.25 : 0), v * 1.15); const vein = Math.abs(Math.sin(b * 1.5 + a * 0.55)) < 0.18 ? 1 : 0; col.push(vein, vein, vein); }
  }
  for (let a = 0; a < A; a++) for (let i = 0; i < R; i++) { const q = a * R + i, r = a * R + (i + 1) % R; id.push(q, r, q + R, r, r + R, q + R); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g = g.toNonIndexed(); g.computeVertexNormals(); g.computeBoundingSphere(); return g;      // hard facets, like cooled glass
}
export function makeMend() {
  const list = [], box = OPEN[0]; for (let i = Math.ceil((box.z0 - 200) / MEND.step); i * MEND.step < box.z1 + 200; i++) list.push(stitch(i));
  const mat = pairMat('rock', SKYSTONE.stone, { tip: SKYSTONE.top, vary: true, emissive: [0.0101, 0.0101, 0.0101] }), g = archGeo(), im = new THREE.InstancedMesh(g, mat, list.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  const drops = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), mat, list.length * 5);
  list.forEach((s, i) => { const w = Math.hypot(s.bx - s.ax, s.bz - s.az) / 2, yaw = -Math.atan2(s.bz - s.az, s.bx - s.ax); q.setFromAxisAngle(Y, yaw); im.setMatrixAt(i, m.compose(new THREE.Vector3((s.ax + s.bx) / 2, -3, (s.az + s.bz) / 2), q, new THREE.Vector3(w, s.h + 3, w * 0.9)));
    for (let k = 0; k < 5; k++) { const a = hash2(i, k, 60) * 6.28, r = 12 + 26 * hash2(i, k, 61), k2 = 0.8 + 2.4 * hash2(i, k, 62), f = k & 1 ? [s.ax, s.az] : [s.bx, s.bz], px = f[0] + Math.cos(a) * r * 0.55, pz = f[1] + Math.sin(a) * r * 0.55; drops.setMatrixAt(i * 5 + k, m.compose(new THREE.Vector3(px, 0.4 * k2 - 0.6, pz), q.setFromAxisAngle(Y, a * 3), new THREE.Vector3(k2 * 0.7, k2 * 1.5, k2 * 0.7))); } });
  im.castShadow = im.receiveShadow = true; im.userData.noOutline = drops.userData.noOutline = true; im.computeBoundingSphere(); drops.computeBoundingSphere(); const group = new THREE.Group(); group.name = 'earth-mend'; group.add(im, drops);
  const emis = mat.userData.look.u.uEmis.value;
  return { group, list, /** the seams keep a little of the old sky's light at night */ light(night) { emis.set(...SKYSTONE.seam).multiplyScalar(0.015 + 0.16 * night); }, feet: () => list.flatMap((s) => [{ x: s.ax, z: s.az, r: 9 }, { x: s.bx, z: s.bz, r: 9 }]) };
}

// ---- the Hem Fog ---------------------------------------------------------------------------------------------------------------
/** The outline of the open boxes: the parts of each side that no other box covers. */
function hem() {
  const out = [];
  OPEN.forEach((b, n) => { const sides = [[b.x0, b.z0, b.x1, b.z0], [b.x1, b.z0, b.x1, b.z1], [b.x1, b.z1, b.x0, b.z1], [b.x0, b.z1, b.x0, b.z0]];
    for (const [ax, az, bx, bz] of sides) { const L = Math.hypot(bx - ax, bz - az), k = Math.ceil(L / 60), ux = (bx - ax) / L, uz = (bz - az) / L; for (let i = 0; i < k; i++) { const s = i / k * L, t = (i + 1) / k * L, mx = ax + ux * (s + t) / 2, mz = az + uz * (s + t) / 2; if (OPEN.some((o, q) => q !== n && mx > o.x0 && mx < o.x1 && mz > o.z0 && mz < o.z1) || (n > 0 && OPEN.slice(0, n).some((o) => mx >= o.x0 && mx <= o.x1 && mz >= o.z0 && mz <= o.z1))) continue; out.push([ax + ux * s, az + uz * s, ax + ux * t, az + uz * t, uz, -ux]); } } });
  return out;
}
export function makeFog() {
  const p = [], a = [], id = [], LAYERS = [[26, 74, 0.55], [70, 110, 0.8], [130, 150, 1]];
  for (const [ax, az, bx, bz, nx, nz] of hem()) for (const [off, h, k] of LAYERS) { const o = p.length / 3; for (const [x, z] of [[ax, az], [bx, bz]]) for (const y of [-2, h]) { p.push(x + nx * (off - 40), y, z + nz * (off - 40)); a.push(y < 0 ? 0 : 1, k); } id.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(a, 2)); g.setIndex(id);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, uniforms: { uLK: LOOK }, vertexShader: 'attribute vec2 aF; varying vec2 vF; varying vec3 vW; void main(){ vF = aF; vW = position; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }',
    fragmentShader: P.GLSL.common + P.GLSL.noise + `varying vec2 vF; varying vec3 vW; void main(){ vec3 ray = vW - cameraPosition; float t = uLK[7].z, s = (vW.x + vW.z); vec2 q = vec2(s*.012 + t*.010*vF.y, vF.x*1.7 - t*.012);
      float n = .55*lkNoise(q*1.3 + vF.y*9.) + .3*lkNoise(q*3.1 - t*.02) + .15*lkNoise(q*7.), top = .50 + .5*n, a = (1. - smoothstep(top - .42, top, vF.x))*smoothstep(.0, .05, vF.x + .05);
      vec3 h = lkHaze(normalize(ray)), lit = mix(h, vec3(lkLum(uLK[0].rgb)*.62), .35)*(1. + .16*step(.52, n)*smoothstep(.2, .7, vF.x)), c = mix(lit, h, smoothstep(300., 1100., length(ray)));
      a *= mix(.75, 1., vF.y)*(1. - smoothstep(1100., 1450., length(ray))); a *= smoothstep(2., 26., length(ray)); gl_FragColor = vec4(c, a); }` });
  const m = new THREE.Mesh(g, mat); m.name = 'earth-fog'; m.renderOrder = 3; m.frustumCulled = false; m.matrixAutoUpdate = false; m.userData.noOutline = true; m.raycast = () => {}; return m;
}
