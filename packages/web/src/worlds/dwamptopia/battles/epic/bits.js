// src/epic/bits.js: dust, sparks, embers and flying stones.
// Dust, sparks and embers are one draw call. A bit is written once, when it is born; the graphics card moves it from then on, so a
// hundred of them cost the computer nothing per picture. Stones are a second draw call and bounce once.
import * as THREE from 'three';
import { heightAt } from '../../../../core.js';
import { GLSL } from '../../../../characters/look/palette.js';
import { LOOK } from '../../../../characters/look/hooks.js';
import { toonMat } from '../../../../rendering/toon.js';
import { rich, calm } from './set.js';

const MOST = 260, STONES = 36, PUFF = 0, SPARK = 1, EMBER = 2;
const VERT = /* glsl */`
attribute vec4 aPos; attribute vec4 aVel; attribute vec4 aLook; attribute vec4 aCol;    // place + birth | speed + life | size from, size to, kind, seed | colour, drag
uniform float uNow; varying vec2 vP; varying vec4 vC; varying vec3 vI;
void main(){
  float t = uNow - aPos.w, k = t / aVel.w; vC = vec4(aCol.rgb, k); vI = vec3(aLook.z, aLook.w, 0.); vP = position.xy;
  if (k < 0. || k >= 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float drag = aCol.w, run = (1. - exp(-drag * t)) / drag; vec3 p = aPos.xyz + aVel.xyz * run, v = aVel.xyz * exp(-drag * t);
  if (aLook.z > 1.5) { p.x += sin(t * 2.1 + aLook.w * 40.) * .5 * k; p.z += cos(t * 1.7 + aLook.w * 31.) * .5 * k; }
  else if (aLook.z > .5) { p.y -= 9. * t * t * .5; v.y -= 9. * t; }
  float s = mix(aLook.x, aLook.y, aLook.z > .5 ? k : 1. - pow(1. - k, 2.5));
  vec4 m = viewMatrix * vec4(p, 1.); vec2 q = position.xy * s;
  if (aLook.z > .5 && aLook.z < 1.5) { vec2 d = (viewMatrix * vec4(v, 0.)).xy; float l = length(d); d = l > .001 ? d / l : vec2(0., 1.); q = d * position.y * s * (1. + min(l * .35, 7.)) + vec2(d.y, -d.x) * position.x * s * .55; }
  else if (aLook.z < .5) { float a = aLook.w * 6.283 + t * (aLook.w - .5) * .8; q = mat2(cos(a), sin(a), -sin(a), cos(a)) * q; }
  m.xy += q; gl_Position = projectionMatrix * m;
}`;
const FRAG = /* glsl */`
${GLSL.common}
varying vec2 vP; varying vec4 vC; varying vec3 vI; uniform float uSoft;
void main(){
  float r = length(vP), k = vC.w;
  if (vI.x < .5) {                                                 // a drawn puff: three lobes, two tones, eaten away from the inside as it thins
    float a = atan(vP.y, vP.x), edge = .78 + .16 * sin(a * 3. + vI.y * 20.) + .06 * sin(a * 7. + vI.y * 9.);
    if (r > edge) discard;
    float hole = length(vP - vec2(.25 * sin(vI.y * 50.), .2 * cos(vI.y * 33.))); if (hole < smoothstep(.35, 1., k) * 1.15) discard;
    float lit = step(.05, vP.y * .7 + (vI.y - .5) * .4 + (.5 - r) * .35);
    vec3 c = mix(vC.rgb * .62 * uLK[1].rgb, vC.rgb * uLK[0].rgb, .35 + .65 * lit * uLK[0].w);
    float o = .62 * (1. - smoothstep(.72, 1., k)); gl_FragColor = vec4(c * o, o);
  } else {                                                         // light: added, not mixed (alpha 0)
    float b = vI.x < 1.5 ? smoothstep(1., .1, abs(vP.x)) * smoothstep(1., .3, abs(vP.y)) : smoothstep(1., 0., r) * (.7 + .3 * sin(k * 40. + vI.y * 20.) * uSoft);
    gl_FragColor = vec4((vC.rgb + b * b * .6) * b * (1. - k * k) * mix(.6, 1.5, uSoft), 0.);
  }
}`;

let mesh = null, U = null, at = 0, until = 0, now = 0, dirty = false, stones = null, first = 0;
const A = {}, rocks = [], c = new THREE.Color(), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();
const floor = (x, z) => Math.max(heightAt(x, z), 0), rnd = (a, b) => a + Math.random() * (b - a);

export function build(root) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const n of ['aPos', 'aVel', 'aLook', 'aCol']) { A[n] = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4); A[n].setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, A[n]); }
  for (let i = 0; i < MOST; i++) A.aPos.array[i * 4 + 3] = -99;
  g.instanceCount = MOST; U = { uLK: LOOK, uNow: { value: 0 }, uSoft: { value: 1 } };
  mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
  mesh.name = 'epic.bits'; mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.visible = false; mesh.raycast = () => {}; root.add(mesh);
  stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), toonMat('#ffffff'), STONES); stones.name = 'epic.stones'; stones.frustumCulled = false; stones.castShadow = false; stones.visible = false; stones.raycast = () => {};
  m4.makeScale(0, 0, 0); for (let i = 0; i < STONES; i++) { stones.setMatrixAt(i, m4); stones.setColorAt(i, c.set('#8d88a0')); rocks.push({ t: 0, life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, a: 0, w: 0, hit: false }); }
  root.add(stones);
}
function put(kind, x, y, z, vx, vy, vz, life, s0, s1, drag, wait = 0) {
  const i = at * 4; at = (at + 1) % MOST; const born = now + wait;
  A.aPos.array.set([x, y, z, born], i); A.aVel.array.set([vx, vy, vz, life], i); A.aLook.array.set([s0, s1, kind, Math.random()], i); A.aCol.array.set([c.r, c.g, c.b, drag], i);
  until = Math.max(until, born + life); dirty = true;
}
const many = (n) => Math.max(1, Math.round(n * rich()));

/** Dust thrown outwards along the ground from a ring of radius r. */
export function dust(x, z, { r = 1, power = 1, n = 16, color = '#cfc6dc', up = 1.6 } = {}) {
  c.set(color); n = many(n); const off = Math.random() * 6.28;
  for (let i = 0; i < n; i++) { const a = off + i / n * 6.283 + rnd(-0.15, 0.15), px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r, v = rnd(6, 11) * power, s = rnd(0.45, 1.1) * (0.5 + power * 0.5);
    put(PUFF, px, floor(px, pz) + s * 0.35, pz, Math.sin(a) * v, rnd(0.4, up) * power, Math.cos(a) * v, rnd(0.8, 1.5) * (0.7 + power * 0.4), s * 0.35, s * 1.4, 1.9); }
}
/** Sparks bursting from a point. dx, dy, dz: the way the blow went. */
export function sparks(x, y, z, { n = 18, power = 1, color = '#ffd98a', dx = 0, dy = 0.4, dz = 0 } = {}) {
  c.set(color); n = many(n);
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, u = rnd(-0.4, 1), h = Math.sqrt(Math.max(0, 1 - u * u)), v = rnd(5, 15) * power; put(SPARK, x, y, z, (Math.sin(a) * h + dx) * v, (u + dy) * v, (Math.cos(a) * h + dz) * v, rnd(0.3, 0.8), 0.13 * (0.6 + power * 0.5), 0.02, 1.6); }
}
/** Embers that drift up over a disc: the air around a great foe. */
export function embers(x, z, { r = 12, n = 3, color = '#ffd98a', h = 1, rise = 2.2 } = {}) {
  c.set(color); n = many(n);
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d; put(EMBER, px, floor(px, pz) + rnd(0, h), pz, rnd(-0.4, 0.4), rnd(0.5, 1) * rise, rnd(-0.4, 0.4), rnd(2, 4), rnd(0.07, 0.17), 0.02, 0.25); }
}
/** Streaks of light drawn in towards a point: strength being gathered. */
export function gather(x, y, z, { r = 5, n = 2, color = '#ffd98a' } = {}) {
  c.set(color); n = many(n);
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, u = rnd(-0.6, 1), h = Math.sqrt(Math.max(0, 1 - u * u)), L = 0.45, dx = Math.sin(a) * h, dz = Math.cos(a) * h;
    put(EMBER, x + dx * r, y + u * r, z + dz * r, -dx * r / L, -u * r / L, -dz * r / L, L, 0.2, 0.06, 0.05); }
}
/** Stones thrown up out of the ground. */
export function debris(x, z, { r = 1, n = 9, power = 1, color = '#8d88a0' } = {}) {
  n = many(n); c.set(color);
  for (let i = 0; i < n; i++) {
    const o = rocks[first], a = Math.random() * 6.283, v = rnd(2.5, 7) * power; stones.setColorAt(first, c); first = (first + 1) % STONES;
    o.x = x + Math.sin(a) * r; o.z = z + Math.cos(a) * r; o.y = floor(o.x, o.z) + 0.2; o.vx = Math.sin(a) * v; o.vz = Math.cos(a) * v; o.vy = rnd(6, 12) * Math.sqrt(power); o.s = rnd(0.12, 0.42) * (0.6 + power * 0.5); o.a = a; o.w = rnd(4, 11); o.t = 0; o.life = rnd(1.4, 2.2); o.hit = false;
  }
  stones.instanceColor.needsUpdate = true;
}
export function step(dt) {
  now += dt; U.uNow.value = now; U.uSoft.value = calm() ? 0 : 1; mesh.visible = now < until;
  if (!mesh.visible && now > 600) { now = until = 0; for (let i = 0; i < MOST; i++) A.aPos.array[i * 4 + 3] = -99; dirty = true; }      // small numbers stay exact
  if (dirty) { dirty = false; for (const n in A) A[n].needsUpdate = true; }
  let any = false;
  for (let i = 0; i < STONES; i++) {
    const o = rocks[i]; if (!(o.life > 0)) continue; any = true; o.t += dt; o.vy -= 24 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.a += o.w * dt;
    const g = floor(o.x, o.z) + o.s * 0.5; if (o.y < g && o.vy < 0) { o.y = g; o.vy *= o.hit ? 0 : -0.35; o.vx *= 0.4; o.vz *= 0.4; o.w *= 0.3; o.hit = true; }
    const k = o.t >= o.life ? 0 : Math.min(1, (o.life - o.t) * 3); if (!k) o.life = 0;
    stones.setMatrixAt(i, m4.compose(v3.set(o.x, o.y, o.z), q4.setFromEuler(e3.set(o.a, o.a * 0.7, 0)), s3.setScalar(o.s * k)));
  }
  stones.visible = any; if (any) stones.instanceMatrix.needsUpdate = true;
}
/** For one picture everything is shown, so that the first blow does not wait for the graphics card to prepare. */
export function warm() { mesh.visible = stones.visible = true; }
export const count = () => ({ bits: mesh && mesh.visible ? 1 : 0, stones: stones && stones.visible ? 1 : 0 });
