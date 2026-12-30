// src/epic/marks.js: shapes with a hard drawn edge: shock rings and cracks on the ground, the trail of a swung limb, a glow that builds.
// All pooled; a shape that is not on screen is not drawn. They follow the ground, so they also lie right on a slope.
import * as THREE from 'three';
import { heightAt } from '../../../../core.js';
import { calm, clamp01, smooth } from './set.js';

const GRID = 14, TRAIL = 18;
const NOISE = `float h(vec2 p){ vec3 a = fract(vec3(p.xyx)*.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y)*a.z); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }`;
const G_VERT = 'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
// uK: age 0..1. uKind 0: a ring that runs outwards and breaks up. 1: cracks that shoot out, glow and cool down
const G_FRAG = /* glsl */`
varying vec2 v; uniform vec3 uC; uniform float uK, uKind, uSeed, uDim; ${NOISE}
void main(){
  float r = length(v), a = atan(v.y, v.x); if (r > 1.) discard;
  if (uKind < .5) {
    float R = 1. - pow(1. - uK, 2.6), w = .15 * (1. - uK) + .012, wob = (n(vec2(a * 3.5 + uSeed, R * 3.)) - .5) * .06, d = R * .96 + wob - r;
    float body = step(0., d) * step(d, w), tail = step(w, d) * step(d, w * 3.2) * step(.55 + uK * .4, n(vec2(a * 9. + uSeed, r * 7. - uK * 3.)));
    float o = max(body, tail * .55) * (1. - uK * uK); if (o < .02) discard;
    float hot = step(d, w * .4) * body; gl_FragColor = vec4(mix(uC, vec3(1.), hot * .75) * o * uDim, 0.);
  } else {
    float reach = smoothstep(0., .07, uK), c = 0., s = 0.;
    for (int i = 0; i < 3; i++) { float f = float(i), t = a * (1.6 + f * 1.1) + uSeed * (f + 1.) + (n(v * (4. + f * 5.) + uSeed) - .5) * (2.4 + f), l = abs(fract(t / 3.14159) - .5) * 2.; float wd = (.07 - f * .012) * (1.15 - r) / max(r * (1.4 + f), .12); s = max(s, step(1. - wd, l) * step(r, reach * (.95 - f * .2) * (.75 + .25 * n(vec2(t * .3, uSeed))))); }
    float pit = step(r, .13 * reach * (.8 + .4 * n(v * 14. + uSeed))); s = max(s, pit); if (s < .5) discard;
    float heat = pow(1. - uK, 3.) * (1. - r * .6), fade = 1. - smoothstep(.72, 1., uK), dark = .8 * fade;
    gl_FragColor = vec4((uC * heat * 1.9 * uDim + vec3(.05, .04, .09) * dark), dark);
  }
}`;
const T_VERT = 'attribute vec2 aUV; varying vec2 v; void main(){ v = aUV; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }';
// v.x: 0 newest .. 1 oldest; v.y: 0 inner edge .. 1 tip
const T_FRAG = /* glsl */`
varying vec2 v; uniform vec3 uC; uniform float uA, uSeed; ${NOISE}
void main(){ float q = n(vec2(v.y * 9. + uSeed, v.x * 2.2)), cut = v.y - v.x * .9 - (q - .5) * .35 * (.3 + v.x); if (cut < 0.) discard;
  float tip = smoothstep(.62, .98, v.y), o = (1. - v.x) * uA; gl_FragColor = vec4(mix(uC, vec3(1.), step(.86, v.y - v.x * .25) * .8) * o * (.45 + tip * .9), 0.); }`;
const O_VERT = 'varying vec2 v; uniform float uS; void main(){ v = position.xy; vec4 m = viewMatrix * vec4(modelMatrix[3].xyz, 1.); m.xy += position.xy * uS; m.z += uS * .25; gl_Position = projectionMatrix * m; }';
const O_FRAG = /* glsl */`
varying vec2 v; uniform vec3 uC; uniform float uK, uT, uSoft;
void main(){ float r = length(v); if (r > 1.) discard; float a = atan(v.y, v.x), beat = 1. + .12 * sin(uT * (9. + uK * 16.)) * uSoft;
  float core = smoothstep(.30 * uK * beat, .12 * uK, r), halo = pow(max(0., 1. - r), 3.) * .7 * uK, ray = step(.62, sin(a * 7. + uT * 1.4) * .5 + sin(a * 4. - uT * 2.1) * .5) * smoothstep(.2 + .7 * uK, .1, r) * .5 * uK;
  float in1 = 1. - fract(uT * (.9 + uK)), ring = smoothstep(.035, .0, abs(r - in1)) * (1. - in1) * .8 * uK;
  gl_FragColor = vec4((mix(uC, vec3(1.), core * .85) * core * 1.6 + uC * (halo + ray + ring)) * mix(.6, 1., uSoft), 0.); }`;
const ADD = { transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };

let root = null, time = 0;
const marks = [], trails = [], glows = [];
const finish = (m, order) => { m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = order; m.visible = false; m.raycast = () => {}; root.add(m); return m; };
function mark() {
  let o = marks.find((q) => !q.on); if (o) return o;
  if (marks.length >= 14) { o = marks.reduce((a, b) => (a.t / a.dur > b.t / b.dur ? a : b)); return o; }
  const g = new THREE.PlaneGeometry(2, 2, GRID, GRID); g.rotateX(-Math.PI / 2); g.attributes.position.setUsage(THREE.DynamicDrawUsage);
  const U = { uC: { value: new THREE.Color() }, uK: { value: 0 }, uKind: { value: 0 }, uSeed: { value: 0 }, uDim: { value: 1 } };
  o = { on: false, t: 0, dur: 1, U, m: finish(new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: G_VERT, fragmentShader: G_FRAG, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, ...ADD })), 2) };
  marks.push(o); return o;
}
function lay(kind, x, z, r, dur, color, wait) {
  const o = mark(), p = o.m.geometry.attributes.position, a = p.array;
  for (let i = 0, k = 0; i <= GRID; i++) for (let j = 0; j <= GRID; j++, k += 3) { const px = x + (j / GRID * 2 - 1) * r, pz = z + (i / GRID * 2 - 1) * r; a[k] = px; a[k + 1] = Math.max(heightAt(px, pz), 0) + (kind ? 0.07 : 0.12); a[k + 2] = pz; }
  p.needsUpdate = true; o.on = true; o.t = -(wait || 0); o.dur = dur; o.U.uC.value.set(color); o.U.uKind.value = kind; o.U.uSeed.value = Math.random() * 40;
}
/** A shock ring that runs out to r metres. */
export const ring = (x, z, { r = 10, dur = 0.7, color = '#ffe9c0', wait = 0 } = {}) => lay(0, x, z, r, dur, color, wait);
/** Cracks in the ground that glow, cool down and close again. */
export const cracks = (x, z, { r = 5, dur = 6, color = '#ffb14a', wait = 0 } = {}) => lay(1, x, z, r, dur, color, wait);

/** The trail of something swung. Call it every frame with its inner and outer end; when the calls stop, it runs out. */
export function trail(key, ax, ay, az, bx, by, bz, { color = '#ffe9c0', life = 0.22, k = 1 } = {}) {
  let o = trails.find((q) => q.key === key) || trails.find((q) => !q.on);
  if (!o) {
    if (trails.length >= 6) return;
    const g = new THREE.BufferGeometry(), idx = [], uv = new Float32Array(TRAIL * 4); for (let i = 0; i < TRAIL - 1; i++) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL * 6), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aUV', new THREE.BufferAttribute(uv, 2).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
    const U = { uC: { value: new THREE.Color() }, uA: { value: 1 }, uSeed: { value: Math.random() * 9 } };
    o = { on: false, key: null, U, pts: [], m: finish(new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: T_VERT, fragmentShader: T_FRAG, ...ADD })), 5) }; trails.push(o);
  }
  if (!o.on || o.key !== key) { o.pts.length = 0; o.on = true; o.key = key; }
  o.life = life; o.U.uC.value.set(color); o.U.uA.value = k * (calm() ? 0.6 : 1);
  const l = o.pts[0]; if (l && Math.hypot(l[3] - bx, l[4] - by, l[5] - bz) < 0.04) { l[6] = time; return; }
  o.pts.unshift([ax, ay, az, bx, by, bz, time]); if (o.pts.length > TRAIL) o.pts.pop();
}
/** A glow that builds before a blow. k: 0..1, how far. Call it every frame; when the calls stop, it goes out. */
export function glow(key, x, y, z, k, { color = '#ffd98a', r = 2.5 } = {}) {
  let o = glows.find((q) => q.key === key) || glows.find((q) => !q.on);
  if (!o) {
    if (glows.length >= 4) return;
    const U = { uC: { value: new THREE.Color() }, uK: { value: 0 }, uT: { value: 0 }, uS: { value: 1 }, uSoft: { value: 1 } };
    o = { on: false, key: null, U, m: finish(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: O_VERT, fragmentShader: O_FRAG, ...ADD })), 7) }; glows.push(o);
  }
  o.on = true; o.key = key; o.said = time; o.k = clamp01(k); o.U.uC.value.set(color); o.U.uS.value = r; o.m.matrix.setPosition(x, y, z); o.m.matrixWorldNeedsUpdate = true;
}

export function build(r) { root = r; }
export function step(dt) {
  time += dt;
  for (const o of marks) { if (!o.on) continue; o.t += dt; if (o.t >= o.dur) { o.on = o.m.visible = false; continue; } o.m.visible = o.t >= 0; o.U.uK.value = clamp01(o.t / o.dur); o.U.uDim.value = calm() ? 0.55 : 1; }
  for (const o of trails) {
    if (!o.on) continue; while (o.pts.length && time - o.pts[o.pts.length - 1][6] > o.life) o.pts.pop();
    const n = o.pts.length; o.m.visible = n > 1; if (!n) { o.on = false; continue; } if (n < 2) continue;
    const p = o.m.geometry.attributes.position, u = o.m.geometry.attributes.aUV;
    for (let i = 0; i < n; i++) { const q = o.pts[i], age = clamp01((time - q[6]) / o.life); for (let j = 0; j < 6; j++) p.array[i * 6 + j] = q[j]; u.array[i * 4] = u.array[i * 4 + 2] = age; u.array[i * 4 + 1] = 0; u.array[i * 4 + 3] = 1; }
    p.needsUpdate = u.needsUpdate = true; o.m.geometry.setDrawRange(0, (n - 1) * 6);
  }
  for (const o of glows) { if (!o.on) continue; if (time - o.said > 0.05) o.k -= dt * 7; if (o.k <= 0) { o.on = o.m.visible = false; continue; } o.m.visible = true; o.U.uK.value = smooth(o.k); o.U.uT.value = time % 100; o.U.uSoft.value = calm() ? 0 : 1; }
}
export function warm() { ring(0, 0, { r: 0.01, dur: 0.05 }); trail('warm', 0, -50, 0, 0, -51, 0); trail('warm', 1, -50, 0, 1, -51, 0); glow('warm', 0, -50, 0, 0.01, { r: 0.01 }); for (const l of [marks, trails, glows]) for (const o of l) if (o.on) o.m.visible = true; }
export const count = () => ({ marks: marks.filter((o) => o.m.visible).length, trails: trails.filter((o) => o.m.visible).length, glows: glows.filter((o) => o.m.visible).length });
