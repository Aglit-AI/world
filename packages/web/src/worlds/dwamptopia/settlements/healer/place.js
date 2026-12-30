// =============================================================================
// World: healer/place.js
// Jichen's place on the grass: a bench, a kettle over embers, a rack of drying herbs, a mint pot. One mesh, one outline, made in code.
// =============================================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { G, heightAt } from '../../../../core.js';
import { toonMat, addOutline } from '../../../../rendering/toon.js';

const W = '#8a5a3c', D = '#5c3d34', GREEN = '#2f5f52', GOLD = '#e3a83a', CORAL = '#e8735a', PI = Math.PI;
const P = [];
function put(g, col, x, y, z, { rx = 0, ry = 0, rz = 0, s = 1 } = {}) {
  g = g.index ? g.toNonIndexed() : g; for (const n in g.attributes) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
  const c = new THREE.Color(col), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s))); P.push(g);
}
const cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), ball = (r) => new THREE.SphereGeometry(r, 12, 9);
/** Where things stand, seen from Jichen: x to their left, z in front of them. r: how wide they block. */
const BENCH = { x: 1.9, z: 0.5 }, FIRE = { x: -1.55, z: 0.35 }, RACK = { x: 0.1, z: -1.5 };
const BLOCKS = [[BENCH.x, BENCH.z - 0.45, 0.32], [BENCH.x, BENCH.z + 0.45, 0.32], [FIRE.x, FIRE.z, 0.45], [RACK.x - 1.15, RACK.z, 0.16], [RACK.x + 1.15, RACK.z, 0.16]];

function shape() {
  P.length = 0;
  // the bench: a split log on two round feet, with a cushion for whoever is hurt
  put(cyl(0.26, 0.26, 1.75, 14), W, BENCH.x, 0.42, BENCH.z, { rx: PI / 2, s: [1, 1, 0.42] });
  for (const s of [-1, 1]) put(cyl(0.17, 0.2, 0.36), D, BENCH.x, 0.18, BENCH.z + s * 0.52);
  put(ball(0.25), CORAL, BENCH.x, 0.57, BENCH.z + 0.42, { s: [1, 0.36, 1] }); put(cyl(0.05, 0.05, 0.03, 8), GOLD, BENCH.x, 0.655, BENCH.z + 0.42);
  // the kettle on three legs over stones
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; put(ball(0.12), i % 2 ? '#a9a4b4' : '#938ea2', FIRE.x + Math.sin(a) * 0.36, 0.05, FIRE.z + Math.cos(a) * 0.36, { s: [1, 0.75, 1] }); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.3; put(cyl(0.022, 0.028, 1.36, 6), D, FIRE.x + Math.sin(a) * 0.2, 0.64, FIRE.z + Math.cos(a) * 0.2, { rx: -Math.cos(a) * 0.29, rz: Math.sin(a) * 0.29 }); put(cyl(0.045, 0.05, 0.42, 7), '#6b4a3a', FIRE.x + Math.sin(a) * 0.1, 0.09, FIRE.z + Math.cos(a) * 0.1, { rz: PI / 2, ry: a }); }
  put(cyl(0.008, 0.008, 0.5, 5), D, FIRE.x, 1.02, FIRE.z);
  put(ball(0.21), GREEN, FIRE.x, 0.56, FIRE.z, { s: [1, 0.84, 1] }); put(cyl(0.12, 0.13, 0.04, 14), GOLD, FIRE.x, 0.735, FIRE.z); put(ball(0.035), GOLD, FIRE.x, 0.775, FIRE.z);
  put(cyl(0.022, 0.045, 0.24, 8), GREEN, FIRE.x + 0.25, 0.62, FIRE.z, { rz: -0.85 }); put(new THREE.TorusGeometry(0.17, 0.014, 6, 16, PI), D, FIRE.x, 0.67, FIRE.z);
  // the rack: two forked poles, a bar, bundles head down
  for (const s of [-1, 1]) { put(cyl(0.045, 0.06, 1.95, 8), W, RACK.x + s * 1.15, 0.95, RACK.z); for (const q of [-1, 1]) put(cyl(0.025, 0.035, 0.26, 6), W, RACK.x + s * 1.15 + q * 0.06, 1.99, RACK.z, { rz: -q * 0.5 }); }
  put(cyl(0.035, 0.035, 2.6, 8), D, RACK.x, 1.92, RACK.z, { rz: PI / 2 });
  const herbs = ['#7fae5a', '#b9a0dc', '#5f9a68', '#e6c65a', '#8fb85c', '#e8735a', '#6f9f78'];
  herbs.forEach((c, i) => { const x = RACK.x - 0.9 + i * 0.3, l = 0.34 + 0.1 * ((i * 5) % 3); put(cyl(0.008, 0.008, 0.16, 5), D, x, 1.84, RACK.z); put(ball(0.035), CORAL, x, 1.75, RACK.z, { s: [1, 0.7, 1] });
    for (const s of [-1, 0, 1]) put(ball(1), s ? c : '#' + new THREE.Color(c).lerp(new THREE.Color('#fff3dc'), 0.22).getHexString(), x + s * 0.045, 1.73 - l / 2, RACK.z, { rz: s * 0.16, s: [0.05, l / 2, 0.05] }); });
  // the mint they warn everybody about, in the houseplant's old pot
  put(cyl(0.16, 0.11, 0.24, 12), CORAL, 1.25, 0.12, 1.45); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 0.1 : 0; put(ball(0.075), i % 2 ? '#7fce9a' : '#5fb884', 1.25 + Math.sin(a) * r, 0.29 + (i % 3) * 0.035, 1.45 + Math.cos(a) * r, { s: [1, 0.6, 1] }); }
  return mergeGeometries(P);
}

let root = null, embers = null, light = 0, tried = false;
export function build(scene, at) {
  const place = (x, z) => ({ x: at.x + Math.cos(at.yaw) * x + Math.sin(at.yaw) * z, z: at.z - Math.sin(at.yaw) * x + Math.cos(at.yaw) * z });
  for (const [x, z, r] of BLOCKS) try { G.sys.world.addObstacle({ ...place(x, z), r }); } catch (_) { /* only looks */ }
  return (dt, d) => {                                                                             // built when somebody comes near
    if (!root) { if (d > 120 || tried) return; tried = true;
      root = new THREE.Mesh(shape(), toonMat('#ffffff', { vertexColors: true })); root.castShadow = root.receiveShadow = true;
      root.position.set(at.x, heightAt(at.x, at.z), at.z); root.rotation.y = at.yaw; try { addOutline(root, 0.018); } catch (_) { /* fine without */ }
      embers = new THREE.Mesh(ball(0.13), new THREE.MeshBasicMaterial({ color: '#ff9a4a' })); embers.position.set(FIRE.x, 0.13, FIRE.z); embers.scale.y = 0.6; root.add(embers); scene.add(root); }
    root.visible = d < 130; light += dt; const s = 1 + 0.12 * Math.sin(light * 5) + 0.05 * Math.sin(light * 13); embers.scale.set(s, 0.6 * s, s);
  };
}
