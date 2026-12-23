// worldboss/bellbody.js: the body of the Bell Mother. bellmother.js decides what she does; here is what she looks like.
// A hooded figure of dusk-blue glass and porcelain, twenty metres tall. Her gown is a bell with a light inside it. Behind her turns a wheel
// of hanging bells. Long cloths trail from her shoulders and sleeves, and six chains hold her to the posts beside and behind her.
//   build(scene) -> R        R.pose(q, s, dt) once a frame. q: the channels of her movement, s: what is happening (see bellmother.js)
//   R.stage(n)               2: half her chains snap and a second wheel opens. 3: the rest snap, her gown breaks and the wheel loses a piece
//   R.dropBell(x, z, t, o)   one of her bells comes down there in t seconds and sticks in the floor
// Rigid parts are merged into a few meshes, so she costs fewer draws than her first, much smaller body.
import * as THREE from 'three';
import { heightAt } from '../core.js';
import { toonMat, glowMat, addOutline, instancedOutline, part, mergeGeometries } from '../toon.js';
import * as epic from '../epic/index.js';
import { clamp01, smooth } from './motion.js';

const DUSK = '#3a3473', DEEP = '#262150', GOLD = '#e8b655', DARK = '#a4743a', CLAY = '#f3e9f2', BRONZE = '#5f8f7c', TAU = Math.PI * 2;
export const K = 1.25, WAIST = 8.6;                                      // her size, and where her upper body bends
const ground = (x, z) => Math.max(heightAt(x, z), 0), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lathe = (pts, seg = 28, from = 0, len = TAU) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg, from, len);
export const bellGeo = (s, seg = 14) => lathe([[0.02, 1], [0.3, 0.98], [0.4, 0.86], [0.44, 0.58], [0.52, 0.28], [0.7, 0.06], [0.74, 0], [0.66, 0.02], [0.45, 0.3], [0.36, 0.8]].map(([x, y]) => [x * s, y * s]), seg);
const torus = (R, r, seg = 40, arc = TAU) => new THREE.TorusGeometry(R, r, 7, seg, arc), hoop = (R, r, y, c = GOLD, seg = 40) => part(torus(R, r, seg), c, { y, rx: Math.PI / 2 });
const tube = (pts, r, seg = 14) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, 5);
const GOWN = [[4.3, 0.35], [3.75, 0.8], [3.0, 2.2], [2.45, 4.2], [2.0, 6.3], [1.45, 7.9], [1.0, 8.8]];

export function build(scene) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.visible = false; scene.add(root);
  const solid = toonMat('#ffffff', { vertexColors: true, side: THREE.DoubleSide, rim: 0.6 });
  const mesh = (list, p, shadow = true, line = 0.05) => { const m = new THREE.Mesh(mergeGeometries(list), solid); m.castShadow = shadow; addOutline(m, line); p.add(m); return m; };
  const light = (c, o) => { const m = glowMat(c, { opacity: o, unique: true }); return m; };

  // the gown, whole and broken
  const ribs = (n, r, c = GOLD) => { const l = []; for (let i = 0; i < n; i++) l.push(part(tube(GOWN.map(([x, y]) => [0, y, x + 0.04]), r, 16), c, { ry: i / n * TAU })); return l; };
  const hem = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; hem.push(part(bellGeo(0.62, 10), i % 2 ? GOLD : BRONZE, { x: Math.sin(a) * 4.25, z: Math.cos(a) * 4.25, y: -0.3 })); }
  const bands = [hoop(4.3, 0.2, 0.4), hoop(3.35, 0.08, 1.5), hoop(3.0, 0.12, 2.2), hoop(2.04, 0.09, 6.2), hoop(1.1, 0.2, 8.75)];
  const whole = mesh([part(lathe(GOWN), DUSK), part(lathe(GOWN.slice(0, 4).map(([x, y]) => [x * 0.9, y])), DEEP), ...ribs(12, 0.07), ...bands, ...hem], body);
  const torn = []; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + (i % 3) * 0.11, top = 3 + (i * 37 % 5), cut = GOWN.filter(([, y], k) => k > 2 - i % 3 || y > top); torn.push(part(lathe(cut, 5, a, 0.42 + (i % 3) * 0.12), i % 2 ? DUSK : '#4a4390')); }
  const broken = mesh([...torn, ...ribs(12, 0.1), ...bands, ...hem.filter((_, i) => i % 3)], body); broken.visible = false;
  const soulMat = light('#c9a8ff', 0), soul = new THREE.Mesh(lathe(GOWN.map(([x, y]) => [x * 0.62, y]), 20), soulMat); soul.renderOrder = 3; body.add(soul);
  const seamMat = light('#7fe0c0', 0.5), seams = new THREE.Mesh(mergeGeometries([...Array(12)].map((_, i) => part(tube(GOWN.map(([x, y]) => [0, y, x + 0.05]), 0.035, 12), null, { ry: (i + 0.5) / 12 * TAU }))), seamMat); body.add(seams);
  const clapper = mesh([part(new THREE.SphereGeometry(1.0, 16, 12), BRONZE, { y: 0.4 }), part(new THREE.CylinderGeometry(0.12, 0.2, 7.5, 8), DARK, { y: 4.4 })], body);

  // the upper body
  const upper = new THREE.Group(); upper.position.y = WAIST; body.add(upper);
  const cage = []; for (let i = -2; i <= 2; i++) { const a = i * 0.36; cage.push(part(tube([[Math.sin(a) * 0.9, 0.4, Math.cos(a) * 0.95], [Math.sin(a) * 1.75, 1.6, 0.4 + Math.cos(a) * 1.75], [Math.sin(a) * 1.5, 3.1, Math.cos(a) * 1.3]], 0.06), GOLD)); }
  mesh([part(lathe([[1.0, 0], [0.82, 0.7], [1.0, 1.9], [1.5, 3.1], [1.25, 3.8], [0.5, 4.2], [0.36, 5.0]]), DUSK), part(lathe([[0.42, 4.1], [0.36, 5.1]]), CLAY), hoop(1.62, 0.16, 3.15, GOLD), hoop(0.62, 0.13, 4.2), hoop(0.9, 0.1, 0.65),
    part(lathe([[2.5, 3.0], [2.3, 3.5], [1.4, 4.05], [0.6, 4.35]], 24), DEEP), hoop(2.5, 0.1, 3.0), ...cage,
    ...[-1, 1].flatMap((s) => [part(new THREE.SphereGeometry(0.72, 14, 10), GOLD, { x: s * 2.1, y: 3.35 }), part(new THREE.ConeGeometry(0.3, 1.9, 7), GOLD, { x: s * 2.6, y: 4.35, rz: -s * 0.4 })])], upper);
  const heart = new THREE.Group(); heart.position.set(0, 1.15, 1.2); upper.add(heart);
  const heartMat = toonMat('#8fc4d8', { unique: true, emissive: '#7fe0c0', emissiveIntensity: 0.6, side: THREE.DoubleSide }), hb = new THREE.Mesh(bellGeo(1.7, 20), heartMat); addOutline(hb, 0.04); heart.add(hb);
  const crack = new THREE.Mesh(tube([[0.1, 1.5, 0.62], [0.34, 1.1, 0.72], [0.1, 0.8, 0.78], [0.3, 0.45, 0.86], [0.12, 0.1, 1.14]], 0.045, 10), light('#fff2c8', 0.9)); heart.add(crack);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), light('#fff2c8', 0.9)); core.position.y = 0.2; heart.add(core);

  // the head: a porcelain mask inside a dark hood, under a crown of spires
  const head = new THREE.Group(); head.position.set(0, 4.9, 0.15); upper.add(head);
  const spires = []; for (let i = -3; i <= 3; i++) { const a = i * 0.42, h = 2.7 - Math.abs(i) * 0.45; spires.push(part(new THREE.ConeGeometry(0.17, h, 6), GOLD, { x: Math.sin(a) * 1.7, y: 3.0 + h / 2 - Math.abs(i) * 0.36, z: -0.25, rz: -a * 0.75 })); }
  const O = 0.86, hood = lathe([[1.75, -0.7], [1.62, 0.4], [1.72, 1.4], [1.5, 2.4], [0.95, 3.15], [0.1, 3.5]], 26, O, TAU - 2 * O), rimPts = (s) => [[1.75, -0.7], [1.62, 0.4], [1.72, 1.4], [1.5, 2.4], [0.95, 3.15], [0.1, 3.5]].map(([r, y]) => [Math.sin(O) * r * s, y, Math.cos(O) * r]);
  mesh([part(hood, DUSK), part(tube(rimPts(1), 0.1, 18), GOLD), part(tube(rimPts(-1), 0.1, 18), GOLD), ...spires, part(new THREE.OctahedronGeometry(0.36), GOLD, { y: 3.05, z: 1.0, sy: 1.6 })], head);
  const mask = mesh([part(new THREE.SphereGeometry(1.12, 28, 22), CLAY, { y: 1.05, z: 0.32, sx: 0.9, sy: 1.22, sz: 0.82 }), part(new THREE.ConeGeometry(0.13, 0.62, 5), CLAY, { y: 0.98, z: 1.24, rx: -0.16 }),
    part(tube([[0.42, 2.12, 0.83], [0.58, 1.78, 0.98], [0.44, 1.5, 1.14], [0.6, 1.0, 1.1], [0.5, 0.55, 1.03]], 0.028, 12), GOLD), part(new THREE.SphereGeometry(0.17, 10, 8), '#a3486e', { y: 0.36, z: 1.05, sx: 1.25, sy: 0.4, sz: 0.4 })], head, false, 0.03);
  const eyeMat = light('#ffe6a0', 1), lids = [], trails = light('#bfe9ff', 0.55);
  for (const s of [-1, 1]) {
    const eye = new THREE.Group(); eye.position.set(s * 0.42, 1.24, 1.09); eye.rotation.set(0, s * 0.42, -s * 0.24); head.add(eye);
    const dark = new THREE.Mesh(new THREE.SphereGeometry(0.33, 14, 10), toonMat('#1a1438')); dark.scale.set(1.1, 0.62, 0.22); eye.add(dark);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), eyeMat); iris.scale.set(0.95, 0.52, 0.3); iris.position.z = 0.04; eye.add(iris); lids.push(eye);
    const tear = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 1.15), trails); tear.position.set(s * 0.46, 0.55, 1.13); tear.rotation.set(-0.12, s * 0.42, 0); head.add(tear);
  }

  // the wheel behind her: bells that hang straight however it turns. A quarter of its rim is a piece of its own
  const wheel = new THREE.Group(), WR = 5.6; wheel.position.set(0, 3.9, -1.7); upper.add(wheel);
  const spoke = (a, r0, r1, w, c) => part(new THREE.BoxGeometry(w, r1 - r0, w), c, { x: Math.sin(a) * (r0 + r1) / 2, y: Math.cos(a) * (r0 + r1) / 2, rz: -a }), thorn = (a, r, h) => part(new THREE.ConeGeometry(0.16, h, 5), GOLD, { x: Math.sin(a) * (r + h / 2), y: Math.cos(a) * (r + h / 2), rz: -a });
  const rim = [part(torus(WR, 0.2, 48, TAU * 0.75), GOLD), part(torus(WR - 0.75, 0.08, 48, TAU * 0.75), DARK)], bit = [part(torus(WR, 0.2, 16, TAU * 0.25), GOLD, { rz: -TAU * 0.25 }), part(torus(WR - 0.75, 0.08, 16, TAU * 0.25), DARK, { rz: -TAU * 0.25 })];
  for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU, l = a > TAU / 4 && a < TAU / 2 ? bit : rim; l.push(spoke(a, WR - 1.9, WR, 0.11, DARK), thorn(a, WR, i % 3 ? 0.9 : 1.7)); }
  rim.push(part(torus(WR - 1.9, 0.12, 36), GOLD));
  mesh(rim, wheel); const piece = mesh(bit, wheel);
  const outer = new THREE.Group(); outer.position.copy(wheel.position); outer.position.z -= 0.35; upper.add(outer); const far = [part(torus(7.7, 0.11, 56), GOLD)];
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; far.push(thorn(a, 7.7, i % 2 ? 0.7 : 1.9), part(new THREE.SphereGeometry(0.2, 8, 6), GOLD, { x: Math.sin(a) * 7.7, y: Math.cos(a) * 7.7 })); }
  mesh(far, outer); outer.visible = false;
  const discMat = light('#7fe0c0', 0.1), disc = new THREE.Mesh(new THREE.RingGeometry(WR - 1.8, WR - 0.1, 48), discMat); disc.position.z = -0.05; wheel.add(disc);
  const many = (geo, n, p, line = 0.05, mat = solid) => { const m = new THREE.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; const o = instancedOutline(m, line); p.add(m, o); m.line = o; return m; };
  const oneBell = mergeGeometries([part(bellGeo(1.25, 14), GOLD, { y: -1.45 }), part(new THREE.SphereGeometry(0.2, 8, 6), DARK, { y: -1.45 }), part(new THREE.CylinderGeometry(0.035, 0.035, 0.4, 5), DARK, { y: -0.05 })]);
  const hung = many(oneBell, 12, upper), off = new Array(12).fill(0);                    // off: this bell has fallen

  // arms with wide sleeves, long hands
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * 2.1, 3.3, 0); upper.add(arm);
    mesh([part(new THREE.CylinderGeometry(0.34, 0.3, 3.3, 12), DUSK, { y: -1.7 }), part(new THREE.SphereGeometry(0.42, 12, 10), GOLD, { y: -3.4 }), hoop(0.4, 0.07, -1.2, GOLD, 18)], arm);
    const fore = new THREE.Group(); fore.position.y = -3.4; arm.add(fore); const f = [];
    f.push(part(lathe([[1.5, -3.3], [1.3, -3.0], [0.8, -1.8], [0.46, -0.4], [0.3, 0.05]], 20), DUSK), part(lathe([[1.3, -3.1], [0.6, -1.5]], 20), DEEP), hoop(1.5, 0.12, -3.3, GOLD, 26), hoop(0.82, 0.06, -1.8, GOLD, 20), part(new THREE.CylinderGeometry(0.24, 0.2, 2.2, 10), CLAY, { y: -3.0 }), part(new THREE.SphereGeometry(0.5, 14, 10), CLAY, { y: -4.2, sy: 1.15, sz: 0.55 }));
    for (let k = 0; k < 4; k++) { const x = (k - 1.5) * 0.25, L = 1.5 - Math.abs(k - 1.4) * 0.16; f.push(part(tube([[x, -4.5, 0], [x * 1.4, -4.5 - L * 0.5, 0.12], [x * 1.6, -4.5 - L, 0.4]], 0.1, 7), CLAY), part(new THREE.ConeGeometry(0.11, 0.42, 6), GOLD, { x: x * 1.62, y: -4.62 - L, z: 0.5, rx: Math.PI - 0.75 })); }
    f.push(part(tube([[-s * 0.4, -4.0, 0], [-s * 0.72, -4.4, 0.16], [-s * 0.74, -4.9, 0.36]], 0.11, 6), CLAY));
    mesh(f, fore); const palm = new THREE.Object3D(); palm.position.set(0, -4.6, 0.2); fore.add(palm); const wrist = new THREE.Object3D(); wrist.position.set(0, -1.6, 0); fore.add(wrist);
    arms.push({ arm, fore, palm, wrist, s, at: V(), was: V(), in: V(), fast: 0 });
  }

  // cloth: strips of points that keep their distance, dragged along by her movement
  const N = 10, strips = []; for (let i = 0; i < 8; i++) strips.push({ p: upper, at: V(Math.sin(Math.PI + (i - 3.5) * 0.42) * 2.35, 3.2, Math.cos(Math.PI + (i - 3.5) * 0.42) * 2.1), len: 1.45 + (i % 3) * 0.12, w: 0.78, a: Math.PI + (i - 3.5) * 0.42 });
  for (const q of arms) for (const k of [-1, 1]) strips.push({ p: q.fore, at: V(k * 0.7, -3.2, -0.9), len: 0.72, w: 0.42, a: Math.PI });
  const cn = strips.length * N * 4, cp = new Float32Array(cn * 3), cc = new Float32Array(cn * 3), ci = [], c = new THREE.Color(), pale = new THREE.Color('#8f86d8'), dark = new THREE.Color(DUSK), gold = new THREE.Color(GOLD);
  strips.forEach((s, i) => { s.x = new Float32Array(N * 3); s.o = new Float32Array(N * 3); s.top = V(); s.ready = false;
    for (let j = 0; j < N; j++) for (let k = 0; k < 4; k++) { const n = (i * N + j) * 4 + k; c.copy(dark).lerp(pale, (j / N) ** 2 * 0.9); if (k === 0 || k === 3 || j === N - 1) c.copy(gold); cc.set([c.r, c.g, c.b], n * 3); if (j < N - 1 && k < 3) ci.push(n, n + 1, n + 4, n + 1, n + 5, n + 4); } });
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(cp, 3).setUsage(THREE.DynamicDrawUsage)); cg.setAttribute('color', new THREE.BufferAttribute(cc, 3)); cg.setIndex(ci); cg.computeVertexNormals();
  const cloth = new THREE.Mesh(cg, solid); cloth.frustumCulled = false; cloth.castShadow = true; cloth.visible = false; scene.add(cloth);
  const gust = V(), side = V(), cen = V();
  function drape(dt, t, wind) {
    const h = Math.min(dt, 1 / 30), h2 = h * h, keep = Math.exp(-1.5 * h); cen.setFromMatrixPosition(root.matrixWorld);
    for (let i = 0; i < strips.length; i++) {
      const s = strips[i], X = s.x, O = s.o; s.top.copy(s.at); s.p.localToWorld(s.top);
      if (!s.ready || Math.hypot(X[0] - s.top.x, X[1] - s.top.y, X[2] - s.top.z) > 7) { for (let j = 0; j < N; j++) { X[j * 3] = O[j * 3] = s.top.x; X[j * 3 + 1] = O[j * 3 + 1] = s.top.y - j * s.len; X[j * 3 + 2] = O[j * 3 + 2] = s.top.z; } s.ready = true; }
      X[0] = s.top.x; X[1] = s.top.y; X[2] = s.top.z;
      for (let j = 1; j < N; j++) {
        const n = j * 3, f = j / N, wx = Math.sin(t * 1.3 + i * 1.9 + j * 0.55) * wind * f + gust.x * f, wz = Math.cos(t * 1.05 + i * 1.3 + j * 0.6) * wind * f + gust.z * f, wy = -11 + Math.sin(t * 1.7 + i + j * 0.8) * wind * 0.5 * f + gust.y * f;
        const x = X[n], y = X[n + 1], z = X[n + 2]; X[n] += (x - O[n]) * keep + wx * h2; X[n + 1] += (y - O[n + 1]) * keep + wy * h2; X[n + 2] += (z - O[n + 2]) * keep + wz * h2; O[n] = x; O[n + 1] = y; O[n + 2] = z;
        const dx = X[n] - cen.x, dz = X[n + 2] - cen.z, d = Math.hypot(dx, dz) || 1, hgt = (X[n + 1] - cen.y) / K, r = (hgt < 0 ? 4.6 : hgt > WAIST ? 0.6 : 4.5 - hgt * 0.36) * K; if (d < r) { X[n] = cen.x + dx / d * r; X[n + 2] = cen.z + dz / d * r; }
        const g = cen.y + 0.1; if (X[n + 1] < g) { X[n + 1] = g; O[n] += (X[n] - O[n]) * 0.4; O[n + 2] += (X[n + 2] - O[n + 2]) * 0.4; }
      }
      for (let k = 0; k < 3; k++) for (let j = 1; j < N; j++) { const a = (j - 1) * 3, b = j * 3, dx = X[b] - X[a], dy = X[b + 1] - X[a + 1], dz = X[b + 2] - X[a + 2], d = Math.hypot(dx, dy, dz) || 1e-4, e = (d - s.len * K) / d, m = j === 1 ? 1 : 0.5; X[b] -= dx * e * m; X[b + 1] -= dy * e * m; X[b + 2] -= dz * e * m; if (j > 1) { X[a] += dx * e * 0.5; X[a + 1] += dy * e * 0.5; X[a + 2] += dz * e * 0.5; } }
      const a = root.rotation.y + s.a + Math.PI / 2; side.set(Math.sin(a), 0, Math.cos(a));
      for (let j = 0; j < N; j++) { const w = s.w * K * (0.75 + 0.75 * j / N), n = (i * N + j) * 12; for (let k = 0; k < 4; k++) { const u = (k === 0 ? -1 : k === 1 ? -0.84 : k === 2 ? 0.84 : 1) * w; cp[n + k * 3] = X[j * 3] + side.x * u; cp[n + k * 3 + 1] = X[j * 3 + 1]; cp[n + k * 3 + 2] = X[j * 3 + 2] + side.z * u; } }
    }
    gust.multiplyScalar(Math.exp(-3.2 * dt)); cg.attributes.position.needsUpdate = true; cg.computeVertexNormals();
  }

  // chains from her collar to the posts (set by R.posts)
  const LINKS = 28, ROPES = 6, link = mergeGeometries([part(new THREE.TorusGeometry(0.42, 0.13, 5, 9), DARK, { sy: 1.55 })]), chains = many(link, LINKS * ROPES, scene, 0.04); chains.visible = chains.line.visible = false;
  const lines = [...Array(ROPES)].map((_, i) => ({ i, post: null, t: -1, a: V(), v: V(), dir: V() })), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), q5 = new THREE.Quaternion(), up = V(0, 1, 0), pa = V(), pb = V(), pc = V(), one = V(1, 1, 1), tmp = V();
  const sagAt = (l, k, out, sag) => { out.lerpVectors(l.a, l.post, k); out.y -= sag * 4 * k * (1 - k); const g = ground(out.x, out.z) + 0.16; if (out.y < g) out.y = g; return out; };
  function hang(dt, t, tight) {
    for (const l of lines) {
      if (l.t < 0) { const a = Math.atan2(l.post.x - root.position.x, l.post.z - root.position.z) - root.rotation.y; l.a.set(Math.sin(a) * 2.5, 3.1, Math.cos(a) * 2.5); upper.localToWorld(l.a); }
      else { l.t += dt; l.v.y -= 26 * dt; l.a.addScaledVector(l.v, dt); const g = ground(l.a.x, l.a.z) + 0.2; if (l.a.y < g) { l.a.y = g; l.v.multiplyScalar(Math.exp(-6 * dt)); l.v.y = 0; if (!l.hit) { l.hit = true; epic.dust(l.a.x, l.a.z, { r: 1.5, power: 0.6, n: 8 }); } } }
      const sag = l.t < 0 ? 5 - 4 * tight + Math.sin(t * 1.4 + l.i) * 0.35 * (1 - tight) + Math.sin(t * 31 + l.i) * 0.1 * tight : 5 + Math.min(6, l.t * 7);
      for (let j = 0; j < LINKS; j++) { const k = (j + 0.5) / LINKS; sagAt(l, k - 0.02, pa, sag); sagAt(l, k + 0.02, pb, sag); pc.subVectors(pb, pa).normalize(); q4.setFromUnitVectors(up, pc).multiply(q5.setFromAxisAngle(up, j % 2 ? Math.PI / 2 : 0)); sagAt(l, k, pa, sag); chains.setMatrixAt(l.i * LINKS + j, m4.compose(pa, q4, tmp.setScalar(0.88))); }
    }
    chains.instanceMatrix.needsUpdate = true;
  }
  function snap(l) { if (l.t >= 0) return; l.t = 0; l.hit = false; l.dir.subVectors(l.post, l.a).setY(0).normalize(); l.v.copy(l.dir).multiplyScalar(9 + l.i % 3 * 3); l.v.y = 5; epic.sparks(l.a.x, l.a.y, l.a.z, { n: 14, power: 1.4, color: '#ffd98a' }); }

  // bells that come down, stick in the floor and sink away
  const FALL = 18, bigBell = mergeGeometries([part(bellGeo(2.9, 16), GOLD), part(torus(0.4, 0.11, 14), DARK, { y: 3.15 }), part(torus(2.05, 0.09, 26), DARK, { rx: Math.PI / 2, y: 0.12 })]), drops = many(bigBell, FALL, scene, 0.05); drops.castShadow = true; drops.visible = drops.line.visible = false;
  const down = [...Array(FALL)].map(() => ({ on: false })), zero = new THREE.Matrix4().makeScale(0, 0, 0), eu = new THREE.Euler(); let nextDrop = 0; for (let i = 0; i < FALL; i++) drops.setMatrixAt(i, zero);
  function rain(dt) {
    let any = false;
    for (let i = 0; i < FALL; i++) {
      const o = down[i]; if (!o.on) continue; any = true; o.t += dt; const k = o.t / o.fall; let y, s = o.size, tilt = o.tilt;
      if (k < 0) { drops.setMatrixAt(i, zero); continue; }
      if (k < 1) { y = o.g + o.from * (1 - k * k); tilt = o.tilt * k; s *= Math.min(1, k * 5 + 0.2); }
      else { if (!o.hit) { o.hit = true; o.land && o.land(); } const u = o.t - o.fall, sink = Math.max(0, u - o.stay); y = o.g - 0.45 * o.size - sink * 1.6; tilt += Math.sin(u * 26) * 0.1 * Math.exp(-u * 5); if (sink > 2.4) { o.on = false; drops.setMatrixAt(i, zero); continue; } }
      drops.setMatrixAt(i, m4.compose(pa.set(o.x, y, o.z), q4.setFromEuler(eu.set(tilt, o.turn, tilt * 0.6)), tmp.setScalar(s)));
    }
    drops.visible = drops.line.visible = any; if (any || rain.was) drops.instanceMatrix.needsUpdate = true; rain.was = any;
  }

  const R = { root, body, upper, head, heart, arms, wheel, chains: lines, at: { heart: V(), head: V(), wheel: V() }, level: 1, turn: 0, open: 0,
    posts(list) { list.forEach((p, i) => { lines[i].post = V(p.x, p.y, p.z); }); },
    dropBell(x, z, t, { size = 0.75, from = 30, stay = 4, land = null, wait = 0 } = {}) { const o = down[nextDrop]; nextDrop = (nextDrop + 1) % FALL; const fall = Math.min(t, 0.75); Object.assign(o, { on: true, x, z, g: ground(x, z), t: fall - t - wait, fall, from, size, stay, land, hit: false, tilt: (Math.random() - 0.5) * 0.7, turn: Math.random() * 6 }); },
    /** One of the bells of her wheel comes loose. */
    shed(i, land) { if (off[i] || !root.visible || (R.level === 3 && i > 3 && i < 6)) return false; off[i] = 1; hung.getMatrixAt(i, m4); pa.setFromMatrixPosition(m4); upper.localToWorld(pa); R.dropBell(pa.x, pa.z, 0.75, { size: 0.55, from: Math.max(3, pa.y - ground(pa.x, pa.z)), stay: 9, land }); return true; },
    stage(n, quiet) {
      if (n === R.level) return; const was = R.level; R.level = n;
      if (n >= 2 && was < 2) for (const l of lines) if (l.i % 2) snap(l);
      if (n >= 3) { for (const l of lines) snap(l); whole.visible = false; broken.visible = true;
        if (!quiet) { const p = root.position; epic.debris(p.x, p.z, { r: 5, n: 16, power: 1.5, color: '#6a62b8' }); epic.sparks(p.x, p.y + 6, p.z, { n: 40, power: 1.8, color: '#c9a8ff' }); } }
    },
    /** A phrase was broken off: bells that have not begun to fall stay up. */
    hush() { for (const o of down) if (o.on && o.t < 0) o.on = false; },
    letGo() { for (const l of lines) snap(l); },
    reset() { R.level = 1; whole.visible = true; broken.visible = false; off.fill(0); R.open = 0; R.lost = 0; piece.visible = true; piece.position.set(0, 0, 0); piece.rotation.set(0, 0, 0); for (const l of lines) { l.t = -1; l.v.set(0, 0, 0); } for (const s of strips) s.ready = false; },
    blow(x, y, z) { gust.set(x, y, z); },
    show(v) { root.visible = v; cloth.visible = chains.visible = chains.line.visible = v && R.near; hung.visible = hung.line.visible = v; if (!v) for (const s of strips) s.ready = false; },
    late(dt) { rain(dt); },
    /** s: { t: her own time, stage, on, color, heartK, quiet, blink, look, tight, spin, wind, fl, flash, soul, droop } */
    pose(q, s, dt) {
      heartMat.emissive.set(s.color); heartMat.emissiveIntensity = s.heartK; core.scale.setScalar(0.8 + 0.2 * Math.sin(s.t * 2.2) + 0.35 * Math.max(0, q.heart) + s.flash);
      seamMat.color.set(s.color); seamMat.opacity = (0.25 + 0.45 * s.pulse + 0.4 * s.flash) * s.quiet; soulMat.color.set(s.color); soulMat.opacity += ((R.level === 3 ? 0.55 : 0.0) * s.quiet + 0.25 * s.pulse * (R.level === 3) - soulMat.opacity) * Math.min(1, dt * 5); soul.visible = soulMat.opacity > 0.01;
      eyeMat.opacity = clamp01(s.quiet * 0.95 + 0.1); eyeMat.color.set(s.stage === 3 ? '#ffd0f0' : '#ffe6a0'); trails.opacity = s.stage === 3 ? 0.9 * s.quiet : 0.3 * s.quiet;
      for (const l of lids) l.scale.y = 1 - s.blink * 0.93;
      clapper.rotation.set(s.swing * 0.12, 0, Math.sin(s.t * 1.9) * 0.06);
      for (const a of arms) {
        const n = a.s > 0 ? '1' : '2', r = q['r' + n]; a.arm.rotation.set(-q['p' + n], -a.s * q['h' + n], a.s * (0.2 + 0.05 * Math.sin(s.t + a.s) + r)); a.fore.rotation.x = -0.35 - 0.25 * Math.min(1, r) - 0.3 * q['p' + n];
      }
      R.turn += dt * s.spin; wheel.rotation.set(s.tip * 0.25 + s.droop * 0.5, 0, R.turn + s.droop * 0.4); const e = R.level >= 2 ? 1 : 0; R.open += (e - R.open) * Math.min(1, dt * 1.6); outer.visible = R.open > 0.02; outer.scale.setScalar(0.65 + 0.35 * smooth(R.open)); outer.rotation.set(s.tip * 0.4 + s.droop, Math.sin(s.t * 0.6) * 0.16 * R.open, -R.turn * 1.4);
      discMat.color.set(s.color); discMat.opacity = (0.05 + 0.16 * s.pulse + 0.2 * Math.max(0, q.heart)) * s.quiet;
      if (R.level === 3 && piece.visible) { R.lost += dt; const k = R.lost; piece.position.set(k * 1.6, -k * k * 9, -k * 1.2); piece.rotation.z = k * 1.8; if (piece.position.y < -16) { piece.visible = false; const p = root.position; epic.impact(p.x + 6, p.z - 5, { power: 0.8, color: s.color }); } }
      const cr = Math.cos(wheel.rotation.z), sr = Math.sin(wheel.rotation.z);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x0 = Math.sin(a) * WR, y0 = Math.cos(a) * WR; if (off[i] || (R.level === 3 && i > 3 && i < 6)) { hung.setMatrixAt(i, zero); continue; }
        hung.setMatrixAt(i, m4.compose(pa.set(x0 * cr - y0 * sr, wheel.position.y + x0 * sr + y0 * cr - 0.15, wheel.position.z + 0.05), q4.setFromEuler(eu.set(Math.cos(s.t * 5 + i) * s.jig * 0.6 - s.tip * 0.3, 0, Math.sin(s.t * 6 + i * 1.7) * s.jig)), one)); }
      hung.instanceMatrix.needsUpdate = true;
      root.updateMatrixWorld(true);
      heart.getWorldPosition(R.at.heart); R.at.heart.y += 0.8; head.getWorldPosition(R.at.head); R.at.head.y += 1.4; wheel.getWorldPosition(R.at.wheel);
      for (const a of arms) { a.was.copy(a.at); a.palm.getWorldPosition(a.at); a.wrist.getWorldPosition(a.in); a.fast = dt > 0 ? a.was.distanceTo(a.at) / dt : 0; }
      if (R.near) { drape(dt, s.t, s.wind); if (lines[0].post) hang(dt, s.t, s.tight); }
    },
  };
  R.near = true; R.lost = 0;
  return R;
}
