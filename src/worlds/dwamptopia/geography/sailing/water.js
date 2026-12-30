// =============================================================================
// sea/water.js — what moves on the water: the wake behind a skiff, and soft swells that run with the wind around the player.
// =============================================================================
import * as THREE from 'three';
import { G, heightAt } from '../../../../core.js';

const N = 46, LIFE = 3.4;
const foam = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true });
/** Two foam lines that spread from the bow and a churned one behind the rudder. */
export function makeWake(scene) {
  const strips = 3, verts = N * 2 * strips, P = new Float32Array(verts * 3), K = new Float32Array(verts * 4).fill(1), I = [];
  for (let s = 0; s < strips; s++) for (let i = 0; i < N - 1; i++) { const a = (s * N + i) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(K, 4)); g.setIndex(I);
  const m = new THREE.Mesh(g, foam); m.frustumCulled = false; m.renderOrder = 1; m.visible = false; m.userData.noOutline = true; scene.add(m);
  const trail = []; let gap = 0, lx = NaN, lz = 0;
  return {
    /** (x, z) the hull's middle, yaw its heading, v its speed. */
    tick(dt, x, z, yaw, v) {
      if (!(Math.hypot(x - lx, z - lz) < 6)) trail.length = 0;
      lx = x; lz = z; for (const q of trail) q.age += dt;
      while (trail.length && trail[trail.length - 1].age > LIFE) trail.pop();
      if ((gap -= dt) <= 0 && v > 0.6) { gap = LIFE / (N - 3); trail.unshift({ x, z, s: Math.sin(yaw), c: Math.cos(yaw), age: 0, k: Math.min(1, v / 7) }); if (trail.length > N - 1) trail.pop(); }
      m.visible = trail.length > 2; if (!m.visible) return;
      const head = { x, z, s: Math.sin(yaw), c: Math.cos(yaw), age: 0, k: Math.min(1, Math.max(0, v) / 7) };
      for (let i = 0; i < N; i++) {
        const q = i === 0 ? head : trail[Math.min(i - 1, trail.length - 1)], a = q.age / LIFE, fade = i > trail.length ? 0 : q.k * (1 - a) * (1 - a);
        for (let s = 0; s < strips; s++) {
          const side = s - 1, mid = side === 0, out = mid ? 0 : side * (0.72 + q.age * 0.95), w = mid ? 0.34 + q.age * 0.3 : 0.07 + q.age * 0.16, back = mid ? -2.0 : 0.75, wob = Math.sin(q.x * 1.9 + q.z * 1.7 + s) * 0.07 * (1 + q.age), n = (s * N + i) * 2;
          for (let e = 0; e < 2; e++) { const o = out + wob + (e ? w : -w), k = (n + e) * 3; P[k] = q.x + q.c * o + q.s * back; P[k + 1] = 0.035; P[k + 2] = q.z - q.s * o + q.c * back; K[(n + e) * 4 + 3] = fade * (mid ? 0.28 : 0.8); }
        }
      }
      g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true;
    },
    dispose() { scene.remove(m); g.dispose(); },
  };
}

// ---- swells: short pale crescents that rise, run a little way with the wind and lie down again ----
const COUNT = 44, CELL = 13;
let swells = null; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), S = new THREE.Vector3();
const h = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
export function initSwells(scene) {
  const P = [], K = [], I = [], n = 14; for (let i = 0; i <= n; i++) { const a = (i / n - 0.5) * 1.5, e = Math.pow(Math.cos((i / n - 0.5) * Math.PI), 0.8); for (const o of [0, 1]) { const r = 3 + (o ? 0.13 : -0.13) * e; P.push(Math.sin(a) * r, 0, Math.cos(a) * r - 3); K.push(1, 1, 1, 0.5 * e); } if (i < n) { const q = i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 4)); g.setIndex(I);
  swells = new THREE.InstancedMesh(g, foam, COUNT); swells.frustumCulled = false; swells.renderOrder = 1; swells.visible = false; swells.userData.noOutline = true; scene.add(swells);
}
/** near: is the player at or on the sea? */
export function updateSwells(t, near) {
  if (!swells) return; swells.visible = near; if (!near) return;
  const p = G.player.pos, w = Math.atan2(G.env.windX || 0.5, G.env.windZ || 0.5), side = Math.ceil(Math.sqrt(COUNT)), cx = Math.floor(p.x / CELL), cz = Math.floor(p.z / CELL); Q.setFromAxisAngle(UP, w); let n = 0;
  for (let j = 0; j < side && n < COUNT; j++) for (let i = 0; i < side && n < COUNT; i++) {
    const gx = cx + i - (side >> 1), gz = cz + j - (side >> 1), seed = h(gx, gz), T = t / (5 + seed * 3) + seed * 9, k = T - Math.floor(T), r = h(gx + Math.floor(T), gz), run = (k - 0.5) * 7;
    const x = (gx + r) * CELL + Math.sin(w) * run, z = (gz + h(gz, gx + Math.floor(T))) * CELL + Math.cos(w) * run, deep = -heightAt(x, z), s = Math.sin(k * Math.PI) * (0.55 + 0.6 * seed) * Math.min(1, Math.max(0, deep - 1.6) / 3);
    A.set(x, 0.03, z); S.set(s, 1, Math.max(0.001, s) * (0.6 + 0.4 * k)); swells.setMatrixAt(n++, M.compose(A, Q, S));
  }
  swells.count = n; swells.instanceMatrix.needsUpdate = true;
}
