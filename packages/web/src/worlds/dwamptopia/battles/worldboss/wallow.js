// worldboss/wallow.js: the ground Bramblemaw fights on. A dark wet hollow, a ring of thorned roots that grows with each phase, thorns that
// run with its waves, the tree it loses, and the flowers that come where it fell. Pictures only: nothing here stops or hurts anyone.
//   want(e, phase, heat)   once a frame while it fights; when the calls stop, everything goes back into the ground
//   splash(x, z)  wave(x, z, attack, from)  timber(tree)  bloom(x, z)  init({ scene })  update(dt)
import * as THREE from 'three';
import { G, heightAt } from '../../../../core.js';
import { BOSSES } from '../../content/data.js';
import { toonMat, addOutline, instancedOutline, part, mergeGeometries } from '../../../../rendering/toon.js';
import * as epic from '../epic/index.js';
import { clamp01, smooth } from './motion.js';
const { sin, cos, max, min, abs, hypot, PI } = Math, TAU = PI * 2;
const HOME = BOSSES.bramblemaw.arena, POOL = 15, ROOTS = 30, SPIKES = 72, BLOOMS = 220;
const ground = (x, z) => max(heightAt(x, z), 0), rnd = (n) => { const v = sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

let scene = null, kit = null, time = 0;
const S = { said: -9, foe: null, face: null, phase: 0, heat: 0, up: 0, waves: [], fallen: null, bloom: -1, bx: 0, bz: 0 };
const m4 = new THREE.Matrix4(), pos = new THREE.Vector3(), quat = new THREE.Quaternion(), eul = new THREE.Euler(), siz = new THREE.Vector3(), col = new THREE.Color(), cold = new THREE.Color('#ffffff'), warm = new THREE.Color('#ff9a86');

const thorny = (x, y, z, a, tilt, r, h, c) => part(new THREE.ConeGeometry(1, 1, 5), c, { x: x + sin(a) * h * 0.35, y, z: z + cos(a) * h * 0.35, sx: r, sy: h, sz: r, rx: tilt * cos(a), rz: -tilt * sin(a) });
/** One great briar that arches over the ring: two stems wound round each other, hooked thorns, dark leaves. Its foot is at 0, it leans towards +z. */
function rootGeo() {
  const pts = [[0, -1.2, -0.6], [0.25, 1.6, -0.9], [-0.15, 4.0, -0.4], [0.3, 6.2, 0.9], [0.1, 7.2, 2.8], [0, 6.9, 4.2]].map((p) => new THREE.Vector3(...p)), curve = new THREE.CatmullRomCurve3(pts), seg = 16, sides = 7, g = new THREE.TubeGeometry(curve, seg, 1, sides);
  const p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color('#33283a'), b = new THREE.Color('#8a5a5c'), o = new THREE.Vector3(), l = [g];
  for (let i = 0; i < p.count; i++) { const k = ((i / (sides + 1)) | 0) / seg, r = (0.95 * (1 - k) ** 0.75 + 0.03) * (1 + 0.13 * sin(k * 23 + (i % (sides + 1)) * 2)); curve.getPointAt(k, o); p.setXYZ(i, o.x + (p.getX(i) - o.x) * r, o.y + (p.getY(i) - o.y) * r, o.z + (p.getZ(i) - o.z) * r); col.copy(a).lerp(b, k).toArray(c, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals();
  const twin = [], hook = new THREE.ConeGeometry(1, 1, 5), t = new THREE.Vector3(), n = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i <= 12; i++) { const k = i / 12, r = 0.85 * (1 - k) ** 0.7 + 0.12; curve.getPointAt(k, o); twin.push(new THREE.Vector3(o.x + sin(k * 17) * r, o.y + 0.2 * r, o.z + cos(k * 17) * r)); }
  l.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(twin), 44, 0.17, 5), '#5d7a3c'));
  for (let i = 0; i < 24; i++) {                                                                // thorns stand off the bark and hook upwards
    const k = 0.1 + i * 0.037, r = 0.95 * (1 - k) ** 0.75, h = 1.5 * (1.12 - k), a_ = i * 2.4; curve.getPointAt(k, o); curve.getTangentAt(k, t); n.set(sin(a_), 0.1, cos(a_)).addScaledVector(t, -n.dot(t)).addScaledVector(t, 0.45).normalize(); e.setFromQuaternion(q.setFromUnitVectors(up, n)); const d = r + h * 0.36;
    l.push(part(hook, i % 4 ? '#f0dcbc' : '#c8506a', { x: o.x + n.x * d, y: o.y + n.y * d, z: o.z + n.z * d, sx: 0.2 * (1.2 - k), sy: h, sz: 0.2 * (1.2 - k), rx: e.x, ry: e.y, rz: e.z }));
    if (i % 3 === 1) l.push(part(new THREE.SphereGeometry(1, 7, 5), i % 2 ? '#3f6a3a' : '#6f9a48', { x: o.x - n.x * (r + 0.5), y: o.y - n.y * r, z: o.z - n.z * (r + 0.5), sx: 0.55, sy: 0.1, sz: 0.34, ry: a_, rz: 0.5 * sin(i) }));
  }
  return mergeGeometries(l);
}
function many(geo, n, mat, line) {
  const m = new THREE.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.visible = false; m.raycast = () => {}; scene.add(m);
  if (line) { m.line = instancedOutline(m, line); m.line.visible = false; scene.add(m.line); } return m;
}
/** The hollow follows the land: a grid of rings, dark in the middle and gone at its edge. */
function poolMesh() {
  const R = 9, A = 40, p = [], c = [], idx = [], a = new THREE.Color('#2f3a34'), b = new THREE.Color('#5a5a40');
  for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) { const an = j / A * TAU, k = i / R, r = POOL * k * (1 + 0.1 * sin(an * 5 + 1) + 0.07 * sin(an * 9)), x = HOME.x + sin(an) * r, z = HOME.z + cos(an) * r; p.push(x, ground(x, z) + 0.05, z); col.copy(a).lerp(b, k * k); c.push(col.r, col.g, col.b, 0.92 * (1 - smooth((k - 0.62) / 0.38))); if (i < R && j < A) { const q = i * (A + 1) + j; idx.push(q, q + A + 1, q + 1, q + 1, q + A + 1, q + A + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshToonMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.raycast = () => {}; m.name = 'wallow'; scene.add(m); return m;
}
function build() {
  const wood = toonMat('#ffffff', { vertexColors: true, rim: 0.5 }), k = (kit = {});
  k.pool = poolMesh(); k.roots = many(rootGeo(), ROOTS, wood, 0.05); k.roots.castShadow = true;
  k.spikes = many(mergeGeometries([thorny(0, 0.75, 0, 0, 0.25, 0.32, 2.1, '#7c3450'), thorny(0.35, 0.4, 0.1, 1.6, 0.5, 0.22, 1.3, '#f0dcbc'), thorny(-0.35, 0.4, -0.1, 4.6, 0.5, 0.2, 1.2, '#f0dcbc')]), SPIKES, wood, 0.035);
  const petals = [part(new THREE.CylinderGeometry(0.02, 0.03, 0.5, 4), '#5f8f3c', { y: 0.25 }), part(new THREE.SphereGeometry(0.1, 6, 5), '#ffe28a', { y: 0.55 })]; for (let i = 0; i < 5; i++) petals.push(part(new THREE.SphereGeometry(1, 6, 4), '#ffffff', { x: sin(i * 1.2566) * 0.2, z: cos(i * 1.2566) * 0.2, y: 0.54, sx: 0.16, sy: 0.05, sz: 0.16 }));
  k.blooms = many(mergeGeometries(petals), BLOOMS, wood, 0);
  for (let i = 0; i < BLOOMS; i++) k.blooms.setColorAt(i, col.set(['#ffb4d2', '#fff4e4', '#ff8fb8', '#e8c4ff'][i % 4])); for (let i = 0; i < ROOTS; i++) k.roots.setColorAt(i, cold);
}
const place = (m, i, x, y, z, yaw, lean, sx, sy = sx) => m.setMatrixAt(i, m4.compose(pos.set(x, y, z), quat.setFromEuler(eul.set(lean, yaw, 0, 'YXZ')), siz.set(sx, sy, sx)));
const show = (m, on) => { m.visible = on; if (m.line) m.line.visible = on; if (on) { m.instanceMatrix.needsUpdate = true; if (m.line) m.line.count = m.count; } };

export function init(ctx) { scene = ctx.scene; }
export function want(e, phase, heat = 0) { S.said = time; S.foe = e; S.phase = phase; S.heat = heat; }
/** Water and mud thrown up in a ring. */
export function splash(x, z) {
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; epic.dust(x + sin(a) * 4.5, z + cos(a) * 4.5, { r: 1.4, power: 1.2, n: 3, color: '#c8ece4', up: 4.5 }); }
  for (let i = 0; i < 3; i++) epic.ring(x, z, { r: 9 + i * 4, dur: 1.1, color: '#a8ecff', wait: i * 0.16 });
  epic.sparks(x, ground(x, z) + 1, z, { n: 30, power: 1.6, color: '#c4f4ff', dy: 1.2 });
}
/** Thorns that burst out of the ground where its waves run. attack: its rings, speed and reach, as in data.js. */
export function wave(x, z, a, from) { for (let i = 0; i < min(3, a.rings || 1); i++) S.waves.push({ x, z, r: from, wait: i * (a.interval || 0), speed: a.speed, end: a.maxR }); }
/** Its tree snaps off, topples and lies there until the fight is over. */
export function timber(tree) {
  if (!scene) return; drop(); tree.updateWorldMatrix(true, false); const src = tree.children[0], g = new THREE.Group(); tree.matrixWorld.decompose(g.position, g.quaternion, g.scale);
  const m = new THREE.Mesh(src.geometry, toonMat('#ffffff', { vertexColors: true })); m.castShadow = true; addOutline(m, 0.05); g.add(m); scene.add(g);
  const out = new THREE.Vector3(1, 0, 0).applyQuaternion(g.quaternion).setY(0).normalize();
  S.fallen = { g, q: g.quaternion.clone(), axis: new THREE.Vector3(out.z, 0, -out.x), out, x: g.position.x, y: g.position.y, z: g.position.z, t: 0, hit: false, sink: 0 };
}
function drop() { if (S.fallen) { scene.remove(S.fallen.g); S.fallen = null; } }
export function bloom(x, z) { S.bloom = 0; S.bx = x; S.bz = z; }

export function update(dt) {
  if (!scene || !(dt > 0)) return; time += dt; const p = G.player.pos, d = hypot(p.x - HOME.x, p.z - HOME.z);
  if (!kit) { if (d > 120) return; build(); }
  kit.pool.visible = d < 170; const on = time - S.said < 0.3, foe = on ? S.foe : null;
  if (foe) { S.face = S.face || { x: 0, z: 0, y: 0, h: 9.5, r: 3.8 }; S.face.x = foe.x; S.face.z = foe.z; S.face.y = ground(foe.x, foe.z); G.boss.tall = S.face; epic.back('wallow', 6.5); }      // the view takes in its trees as well
  else if (S.face) { if (G.boss.tall === S.face) G.boss.tall = null; S.face = null; }
  // the ring of roots: a few tips in the first phase, higher in the second, over your head and glowing with heat in the third
  const goal = on ? [0.2, 0.68, 1][S.phase] : 0; S.up += (goal - S.up) * (1 - Math.exp(-(goal > S.up ? 1.5 : 0.8) * dt)); if (!goal && S.up < 0.01) S.up = 0;
  if (S.up > 0) {
    const c = G.cam, n = epic.rich() < 0.6 ? 20 : ROOTS; kit.roots.count = n;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + rnd(i) * 0.12, r = HOME.r + 4 + 4 * rnd(i + 40), x = HOME.x + sin(a) * r, z = HOME.z + cos(a) * r, s = 0.75 + 0.55 * rnd(i + 9);
      const k = clamp01(S.up * 1.25 - 0.25 * rnd(i + 70)) * clamp01((hypot(c.x - x, c.z - z) - 5) / 5), h = smooth(k);              // none may stand between the camera and the hero
      place(kit.roots, i, x, ground(x, z) - 8 * s * (1 - h), z, a + PI + 0.5 * (rnd(i + 3) - 0.5), 0.05 * sin(time * 0.8 + i) + (h < 0.98 && h > 0.02 ? 0.03 * sin(time * 31 + i) : 0), s);
      if (S.phase === 2 || S.heat > 0) kit.roots.setColorAt(i, col.copy(cold).lerp(warm, (S.phase === 2 ? 0.45 : 0) + 0.5 * S.heat * (0.6 + 0.4 * sin(time * 5 + i)))); else kit.roots.setColorAt(i, cold);
    }
    kit.roots.instanceColor.needsUpdate = true;
  }
  show(kit.roots, S.up > 0);
  // thorns along the waves
  let n = 0;
  for (let w = S.waves.length - 1; w >= 0; w--) {
    const q = S.waves[w]; if ((q.wait -= dt) > 0) continue; q.r += q.speed * dt; if (q.r > q.end) { S.waves.splice(w, 1); continue; }
    const many_ = min(24, 8 + (q.r * 1.1 | 0)); for (let i = 0; i < many_ && n < SPIKES; i++) { const a = i / many_ * TAU + q.r * 0.02, r = q.r - 0.2 - 0.5 * rnd(i), x = q.x + sin(a) * r, z = q.z + cos(a) * r, h = 0.55 + 0.45 * abs(sin(q.r * 2.2 + i * 1.7)); place(kit.spikes, n++, x, ground(x, z) - 0.25, z, a, 0.35, 0.8, h * clamp01((q.end - q.r) / 3)); }
  }
  kit.spikes.count = n; show(kit.spikes, n > 0);
  // the lost tree
  const f = S.fallen;
  if (f) {
    f.t += dt; const k = min(1, (f.t / 1.05) ** 2.4), a = 1.72 * k - (k >= 1 ? 0.09 * Math.exp(-5 * (f.t - 1.05)) * abs(sin((f.t - 1.05) * 9)) : 0), far = 3.4 * min(1, f.t / 1.05);
    quat.setFromAxisAngle(f.axis, a); f.g.quaternion.copy(quat).multiply(f.q); const x = f.x + f.out.x * far, z = f.z + f.out.z * far; if (!on && f.t > 3) f.sink += dt;
    f.g.position.set(x, f.y + (ground(x, z) + 0.7 - f.y) * k * k - f.sink * 0.8, z);
    if (k >= 1 && !f.hit) { f.hit = true; epic.impact(x + f.out.x * 3.5, z + f.out.z * 3.5, { power: 0.9, r: 8, color: '#ff9a70', stone: '#7d6058', dusty: '#b9b79a' }); }
    if (f.sink > 4) drop();
  }
  // flowers where it fell
  if (S.bloom >= 0) {
    S.bloom += dt; const t = S.bloom, c = min(BLOOMS, (BLOOMS * epic.rich()) | 0); kit.blooms.count = c;
    if (t < 8 || t > 70) for (let i = 0; i < c; i++) { const r = 1.5 + 14 * Math.sqrt(rnd(i + 200)), a = rnd(i + 500) * TAU, x = S.bx + sin(a) * r, z = S.bz + cos(a) * r, k = smooth((t - r * 0.16) / 0.9) * (1 - smooth((t - 70 - r * 0.2) / 2)), s = k * (0.6 + 0.6 * rnd(i + 31)) * (1 + 0.25 * sin(min(1, k) * PI)); place(kit.blooms, i, x, ground(x, z), z, a * 3, 0.2 * sin(i), max(0.001, s)); }
    if (t > 78) S.bloom = -1;
  }
  show(kit.blooms, S.bloom >= 0);
}
