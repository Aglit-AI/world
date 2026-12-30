// What grows, glows and flies around a great foe: bent and tapered wood, light that runs through it, leaves on the wind, a field of
// flowers. All of it is moved by the graphics chip or only while it changes, so that a weak computer can draw it.
import { THREE } from './clay.js';
import { mergeGeometries } from '../../../../rendering/toon.js';
import { G } from '../../../../core.js';
import * as epic from '../epic/index.js';

const { sin, cos, min, max, PI } = Math;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Share of the small things to draw, by the player's quality setting. */
export const plenty = () => { const q = G.settings && G.settings.quality; return q === 'low' ? 0.3 : q === 'medium' ? 0.6 : 1; };
export const calm = () => !!G.settings && G.settings.flashes === 'reduced';

/** Bent wood through points [[x, y, z], ...], thick at first and thin at the end; painted from `low` to `high`. knots: how bumpy. */
export function horn(points, r0, r1, { seg = 14, sides = 8, low = '#4a3040', high = '#9a6a48', knots = 0.12, power = 1 } = {}) {
  const c = new THREE.CatmullRomCurve3(points.map((p) => V(...p))), f = c.computeFrenetFrames(seg, false), pos = [], col = [], idx = [], a = new THREE.Color(low), b = new THREE.Color(high), q = new THREE.Color(), at = V();
  for (let i = 0; i <= seg; i++) {
    const k = i / seg, r = (r0 + (r1 - r0) * k ** power) * (1 + knots * sin(i * 2.4)); c.getPointAt(k, at);
    for (let j = 0; j <= sides; j++) { const t = j / sides * PI * 2 + k * 1.6, w = r * (1 + knots * 0.8 * sin(t * 3)), n = f.normals[i], m = f.binormals[i]; pos.push(at.x + (n.x * cos(t) + m.x * sin(t)) * w, at.y + (n.y * cos(t) + m.y * sin(t)) * w, at.z + (n.z * cos(t) + m.z * sin(t)) * w); q.copy(a).lerp(b, k).multiplyScalar(0.92 + 0.16 * (j % 2)).toArray(col, col.length); }
  }
  const row = sides + 1; for (let i = 0; i < seg; i++) for (let j = 0; j < sides; j++) { const p = i * row + j; idx.push(p, p + 1, p + row, p + 1, p + row + 1, p + row); }
  const top = pos.length / 3; c.getPointAt(1, at); pos.push(at.x, at.y, at.z); q.copy(b).toArray(col, col.length); for (let j = 0; j < sides; j++) idx.push(seg * row + j, seg * row + j + 1, top);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/** Light inside wood. Its geometry says with `k` (0..1) how far along the way each point lies; light runs from 0 to 1.
 *  uniforms: t (the clock), power 0..1 (how much shines), charge 0..1 (blazing before a blow), way 1 or -1, dim, warm, hot (colours). */
export function sap({ dim = '#3a2632', warm = '#ffc24a', hot = '#fffbe0', through = false, waves = 1.5 } = {}) {
  const u = { t: { value: 0 }, power: { value: 0.5 }, charge: { value: 0 }, way: { value: 1 }, dim: { value: new THREE.Color(dim) }, warm: { value: new THREE.Color(warm) }, hot: { value: new THREE.Color(hot) } };
  const m = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: through, depthWrite: !through, side: through ? THREE.DoubleSide : THREE.FrontSide }); m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { sT: u.t, sPower: u.power, sCharge: u.charge, sWay: u.way, sDim: u.dim, sWarm: u.warm, sHot: u.hot });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float k; varying float vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = k;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float sT, sPower, sCharge, sWay; uniform vec3 sDim, sWarm, sHot; varying float vK;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float w = pow(0.5 + 0.5 * sin(6.2832 * (vK * ${waves.toFixed(2)} * sWay - sT)), 3.0), lit = clamp(sPower * (0.4 + 0.75 * w) + sCharge, 0.0, 1.0);
        diffuseColor.rgb = mix(mix(sDim, sWarm, lit), sHot, clamp(sCharge * 0.75 + w * sPower * 0.45, 0.0, 1.0)); ${through ? 'diffuseColor.a = lit * smoothstep(0.0, 0.06, vK) * smoothstep(1.0, 0.8, vK);' : ''}`);
  };
  m.customProgramCacheKey = () => 'sap' + through + waves; return m;
}
/** Give a geometry its `k`, from its height or from f(x, y, z). */
export function along(g, f = (x, y) => y) { const p = g.attributes.position, a = new Float32Array(p.count); for (let i = 0; i < p.count; i++) a[i] = f(p.getX(i), p.getY(i), p.getZ(i)); g.setAttribute('k', new THREE.BufferAttribute(a, 1)); return g; }
/** A vein that winds round a limb of length 1, from radius r0 to r1. */
export function vein(r0, r1, turns, start, thick) {
  const pts = []; for (let i = 0; i <= 22; i++) { const k = i / 22, a = start + k * turns * PI * 2, r = r0 + (r1 - r0) * k; pts.push(V(cos(a) * r, k, sin(a) * r)); }
  return along(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 26, thick, 4));
}
export const veins = (...all) => { const list = all.map((g) => (g.index ? g.toNonIndexed() : g)), m = mergeGeometries(list), k = new Float32Array(m.attributes.position.count); let at = 0; for (const g of list) { k.set(g.attributes.k.array, at); at += g.attributes.k.count; } m.setAttribute('k', new THREE.BufferAttribute(k, 1)); return m; };

const seeds = (n) => { const s = new Float32Array(n * 4); let x = 7; for (let i = 0; i < s.length; i++) { x = (x * 16807) % 2147483647; s[i] = x / 2147483647; } return s; };
/** One bent leaf, a metre long, its stalk at the origin. */
export function leafShape(wide = 0.3) {
  const g = new THREE.PlaneGeometry(1, 1, 2, 4); g.translate(0, 0.5, 0); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i) * 2 * wide * sin(PI * min(1, y * 0.94 + 0.05)); p.setXYZ(i, x, y, Math.abs(x) * 0.35 - y * y * 0.22); }
  g.computeVertexNormals(); return g;
}
/** Leaves on the wind about a place. They sink from its crown (storm 0) or race round it (storm 1); burst: metres flung outwards. */
export function wind(scene, many, colors) {
  const g = leafShape(0.32), s = seeds(many), mat = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide }), u = { t: { value: 0 }, at: { value: V() }, high: { value: 15 }, wide: { value: 6 }, storm: { value: 0 }, burst: { value: 0 }, much: { value: 0 } };
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(s, 4));
  mat.onBeforeCompile = (h) => {
    Object.assign(h.uniforms, { wT: u.t, wAt: u.at, wHigh: u.high, wWide: u.wide, wStorm: u.storm, wBurst: u.burst, wMuch: u.much });
    h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 seed; uniform float wT, wHigh, wWide, wStorm, wBurst, wMuch; uniform vec3 wAt;').replace('#include <begin_vertex>', `
      float p = fract(wT / (5.0 + 4.0 * seed.y) + seed.x), a1 = 6.2832 * seed.w + p * 3.0 + sin(wT * 0.7 + seed.z * 9.0) * 0.4, a2 = 6.2832 * seed.w + wT * (0.75 + 0.55 * seed.y);
      vec3 calmly = vec3(sin(a1) * wWide * (0.35 + seed.z + p * 1.2), (1.0 - p) * wHigh, cos(a1) * wWide * (0.35 + seed.z + p * 1.2));
      vec3 wildly = vec3(sin(a2) * (12.0 + 14.0 * seed.z), 0.7 + pow(seed.x, 1.6) * 15.0 + sin(wT * 1.7 + seed.y * 20.0), cos(a2) * (12.0 + 14.0 * seed.z));
      vec3 where = mix(calmly, wildly, wStorm); where += normalize(vec3(where.x, 1.5 * seed.y, where.z) + 0.001) * wBurst * (0.4 + seed.y); where.y = max(where.y, 0.12);
      float turn = wT * (1.5 + 4.0 * seed.y) + seed.x * 20.0, c1 = cos(turn), s1 = sin(turn), c2 = cos(turn * 0.7 + seed.z * 6.0), s2 = sin(turn * 0.7 + seed.z * 6.0);
      vec3 v = position * (0.32 + 0.4 * seed.z) * smoothstep(seed.y - 0.08, seed.y, wMuch); v = vec3(v.x, v.y * c1 - v.z * s1, v.y * s1 + v.z * c1); v = vec3(v.x * c2 + v.z * s2, v.y, v.z * c2 - v.x * s2);
      vec3 transformed = v + where + wAt;`);
  };
  const m = new THREE.InstancedMesh(g, mat, many), e = new THREE.Matrix4(); for (let i = 0; i < many; i++) m.setMatrixAt(i, e);
  const tint = () => { const c = new THREE.Color(), lists = colors.map((l) => l.map((q) => new THREE.Color(q))); return (stage) => { for (let i = 0; i < many; i++) m.setColorAt(i, c.copy(lists[stage][i % lists[stage].length])); m.instanceColor.needsUpdate = true; }; };
  m.frustumCulled = false; m.visible = false; scene.add(m); const paintAll = tint(); let was = -1;
  return { u, update(dt, stage) { m.visible = u.much.value > 0.02; if (!m.visible) return; if (stage !== was) { was = stage; paintAll(stage); } u.t.value += dt; m.count = Math.round(many * plenty()); } };
}
/** Flowers that open from a place outwards. ground(x, z) says how high they stand. front: how far they have opened, fade 0..1. */
export function meadow(scene, H, R, many, ground, colors) {
  const petal = leafShape(0.42), list = [], tint = (g, c) => { const q = new THREE.Color(c), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) q.toArray(a, i); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  for (let i = 0; i < 6; i++) { const q = petal.clone(); q.scale(0.34, 0.34, 0.34); q.rotateX(1.05); q.rotateY(i / 6 * PI * 2); q.translate(0, 0.62, 0); list.push(tint(q, i % 2 ? '#ffffff' : '#ece4f4')); }
  const heart = new THREE.SphereGeometry(0.075, 6, 5); heart.translate(0, 0.66, 0); list.push(tint(heart, '#ffd95a'));
  const g = mergeGeometries(list), s = seeds(many), mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), u = { at: { value: V() }, front: { value: 0 }, fade: { value: 0 }, t: { value: 0 } };
  mat.onBeforeCompile = (h) => {
    Object.assign(h.uniforms, { mAt: u.at, mFront: u.front, mFade: u.fade, mT: u.t });
    h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 mAt; uniform float mFront, mFade, mT;').replace('#include <begin_vertex>', `
      vec3 o = instanceMatrix[3].xyz; float far = distance(o.xz, mAt.xz), open = clamp((mFront - far) / 2.2, 0.0, 1.0); open = open * (1.0 + 0.45 * sin(open * 3.1416)) * (1.0 - mFade);
      vec3 transformed = position * open; transformed.x += sin(mT * 1.6 + o.x) * 0.08 * position.y * open;`);
  };
  const m = new THREE.InstancedMesh(g, mat, many), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < many; i++) { const a = s[i * 4] * PI * 2, r = R * Math.sqrt(s[i * 4 + 1]), x = H.x + sin(a) * r, z = H.z + cos(a) * r; o.position.set(x, ground(x, z), z); o.rotation.set(0, a * 9, 0); o.scale.setScalar(0.85 + s[i * 4 + 2] * 1.1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(colors[i % colors.length])); }
  m.frustumCulled = false; m.visible = false; scene.add(m); void max;
  return { u, mesh: m, update(dt) { m.visible = u.front.value > 0 && u.fade.value < 1; if (m.visible) { u.t.value += dt; m.count = Math.round(many * plenty()); } } };
}
/** Is this place between the camera and the hero (or what a camera shot shows, `at`), or right before the camera? What is only there to be
 *  looked at then ducks out of the way. */
export function inTheWay(x, z, wide = 3, at = null) {
  const c = G.three && G.three.camera ? G.three.camera.position : G.cam, p = epic.showing() && at ? at : G.player.pos, dx = c.x - p.x, dz = c.z - p.z, k = ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz || 1), gap = (a, b) => Math.sqrt(a * a + b * b);
  return k > 0.05 && k < 1.15 && gap(p.x + dx * k - x, p.z + dz * k - z) < wide || gap(c.x - x, c.z - z) < wide * 3.4;
}
/** A shell that breaks: cracks and whole pieces through which molten light shows. For a ball with the usual uv.
 *  uniforms: crack 0..1 (how wide), gone 0..1 (share of the pieces that are missing), heat 0..1, t, warm, hot. keep(x, y, z): pieces that go last. */
export function shell(pieces, keep, { warm = '#ff7a3c', hot = '#fff2c0' } = {}) {
  const W = 512, H = 256, data = new Uint8Array(W * H * 4), pts = []; let q = 5; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < pieces; i++) { const y = 1 - 2 * (i + 0.5) / pieces + (rnd() - 0.5) * 0.06, a = i * 2.39996 + (rnd() - 0.5) * 0.9, r = Math.sqrt(max(0, 1 - y * y)); const v = [cos(a) * r, y, sin(a) * r]; v.push(keep(...v) ? 0.86 + rnd() * 0.12 : rnd() * 0.84 + 0.02); pts.push(v); }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = i / W * PI * 2, v = (1 - j / (H - 1)) * PI, y = cos(v), x = -cos(u) * sin(v), z = sin(u) * sin(v), wob = 0.045 * sin(x * 19 + z * 13) + 0.03 * sin(y * 31 + x * 23); let a = 9, b = 9, id = 0;
    for (const p of pts) { const d = Math.sqrt((p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2) + wob * p[3]; if (d < a) { b = a; a = d; id = p[3]; } else if (d < b) b = d; }
    const n = (j * W + i) * 4; data[n] = min(255, (b - a) * 900); data[n + 1] = id * 255; data[n + 2] = 127 + 127 * sin(x * 6 + sin(y * 7 + z * 5) * 2); data[n + 3] = 255;
  }
  const map = new THREE.DataTexture(data, W, H); map.wrapS = THREE.RepeatWrapping; map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
  const ids = new THREE.DataTexture(data, W, H); ids.wrapS = THREE.RepeatWrapping; ids.needsUpdate = true;                 // a piece's number must not be blended with its neighbour's
  const u = { crack: { value: 0 }, gone: { value: 0 }, heat: { value: 0.5 }, t: { value: 0 }, warm: { value: new THREE.Color(warm) }, hot: { value: new THREE.Color(hot) }, map: { value: map }, ids: { value: ids } };
  const m = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false }); m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { cCrack: u.crack, cGone: u.gone, cHeat: u.heat, cT: u.t, cWarm: u.warm, cHot: u.hot, cMap: u.map, cIds: u.ids });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float cCrack, cGone, cHeat, cT; uniform vec3 cWarm, cHot; uniform sampler2D cMap, cIds; varying vec2 vU;').replace('#include <color_fragment>', `#include <color_fragment>
      vec4 q = texture2D(cMap, vU); float id = texture2D(cIds, vU).g, w = cCrack * (0.10 + 0.22 * q.b), line = (1.0 - smoothstep(w * 0.6, w + 0.02, q.r)) * step(0.004, cCrack), hole = step(id, cGone), edge = hole * (1.0 - smoothstep(0.05, 0.16, q.r));
      float beat = 0.5 + 0.5 * sin(cT * 6.2832 + q.b * 7.0), lit = clamp(cHeat * (0.45 + 0.7 * beat) + hole * 0.15, 0.0, 1.0); vec3 c = mix(mix(cWarm * 0.55, cWarm, smoothstep(0.0, 0.5, lit)), cHot, smoothstep(0.55, 1.0, lit));
      diffuseColor.rgb = mix(c, cWarm * 0.35, edge); diffuseColor.a = max(line, hole);`);
  };
  m.customProgramCacheKey = () => 'shell'; return m;
}
