// worldboss/crown.js: the Hollow Crown while Noctyra fights on it. A black sun slides over the sky, stars come out, the star map in the
// floor lights up from its middle, broken stones rise round the rim. When she falls the sun opens and light comes down. Pictures only.
//   want(e, phase, heat, over)   once a frame while she fights; when the calls stop, everything fades away
//   pulse()  a wave of light over the floor     dawn(x, z)  the light at the end     init({ scene })  update(dt)
import * as THREE from 'three';
import { G, heightAt } from '../../../../core.js';
import { TEMPLE, BOSSES } from '../../content/data.js';
import { toonMat, instancedOutline, canvasTexture } from '../../../../rendering/toon.js';
import * as epic from '../epic/index.js';
import { corona, LIGHT } from './noctbody.js';
import { clamp01, smooth } from './motion.js';
const { sin, cos, max, hypot, PI } = Math, TAU = PI * 2, STONES = 26, STARS = 420, R = TEMPLE.arenaR;
const rnd = (n) => { const v = sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

let scene = null, K = null, time = 0;
const S = { said: -9, foe: null, face: null, phase: 0, heat: 0, over: false, k: 0, rise: 0, wave: 9, beam: -1, bx: 0, bz: 0 };
const color = new THREE.Color(), aim = new THREE.Color(), m4 = new THREE.Matrix4(), pos = new THREE.Vector3(), quat = new THREE.Quaternion(), eul = new THREE.Euler(), siz = new THREE.Vector3();
const ADD = { transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending };

/** The lines of the floor: rings, houses of the sky, and stars joined by threads. */
function chart() {
  return canvasTexture(1024, 1024, (x, w) => {
    const c = w / 2; x.fillStyle = '#000'; x.fillRect(0, 0, w, w); x.strokeStyle = '#fff'; x.fillStyle = '#fff';
    for (const [r, l] of [[0.27, 5], [0.29, 2], [0.56, 3], [0.78, 3], [0.94, 7], [0.975, 2]]) { x.lineWidth = l; x.beginPath(); x.arc(c, c, r * c, 0, TAU); x.stroke(); }
    x.lineWidth = 2.5; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r0 = i % 2 ? 0.78 : 0.29, r1 = i % 2 ? 0.94 : 0.56; x.beginPath(); x.moveTo(c + cos(a) * r0 * c, c + sin(a) * r0 * c); x.lineTo(c + cos(a) * r1 * c, c + sin(a) * r1 * c); x.stroke(); }
    x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, r = (i % 2 ? 0.1 : 0.27) * c; x.lineTo(c + cos(a) * r, c + sin(a) * r); } x.stroke();
    for (let k = 0; k < 9; k++) { let a = k / 9 * TAU + 0.2, r = 0.62 + 0.1 * rnd(k); x.beginPath(); const P = []; for (let i = 0; i < 5; i++) { P.push([c + cos(a) * r * c, c + sin(a) * r * c]); a += 0.09 + 0.07 * rnd(k * 9 + i); r += (rnd(k * 7 + i) - 0.5) * 0.16; } x.lineWidth = 2; P.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); x.stroke(); for (const q of P) { x.beginPath(); x.arc(q[0], q[1], 5 + 5 * rnd(q[0]), 0, TAU); x.fill(); } }
  });
}
function build() {
  const y = max(heightAt(TEMPLE.x, TEMPLE.z), 0); K = { y };
  const add = (m, order) => { m.renderOrder = order; m.frustumCulled = false; m.visible = false; m.raycast = () => {}; m.userData.noOutline = m.userData.noShadow = true; scene.add(m); return m; };
  const fu = (K.fu = { uMap: { value: chart() }, uC: { value: color }, uK: { value: 0 }, uR: { value: 0 }, uW: { value: 9 }, uT: { value: 0 } });
  K.floor = add(new THREE.Mesh(new THREE.CircleGeometry(R, 64).rotateX(-PI / 2), new THREE.ShaderMaterial({ uniforms: fu, ...ADD, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D uMap; uniform vec3 uC; uniform float uK, uR, uW, uT; varying vec2 vU;
void main(){ vec2 p = vU * 2. - 1.; float r = length(p), l = texture2D(uMap, vU).r, in_ = smoothstep(uR, uR - .12, r), w = smoothstep(.14, 0., abs(r - uW)) * (1. - uW * .7);
  float e = l * in_ * (.55 + .2 * sin(uT * 1.6 + r * 14.)) + l * w * 1.5 + w * .22 + smoothstep(.05, 0., abs(r - uR)) * .5 * step(uR, .99); gl_FragColor = vec4(uC * e * uK, 1.); }` })), 2); K.floor.position.set(TEMPLE.x, y + 0.09, TEMPLE.z);
  K.sun = add(corona(LIGHT[0], 74), 1);
  const sp = new Float32Array(STARS * 3); for (let i = 0; i < STARS; i++) { const a = rnd(i) * TAU, h = 0.06 + 0.94 * rnd(i + 900) ** 1.3, q = Math.sqrt(1 - h * h); sp.set([cos(a) * q * 300, h * 300, sin(a) * q * 300], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); K.stars = add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 3, sizeAttenuation: false, color: '#dfe6ff', ...ADD })), 0); K.stars.position.set(TEMPLE.x, y, TEMPLE.z);
  K.beam = add(new THREE.Mesh(new THREE.CylinderGeometry(9, 13, 120, 28, 1, true), new THREE.ShaderMaterial({ uniforms: (K.bu = { uK: { value: 0 }, uT: fu.uT }), ...ADD, side: THREE.DoubleSide, vertexShader: 'varying vec2 vU; varying float vF; void main(){ vU = uv; vec3 n = normalize(normalMatrix * normal), v = normalize((modelViewMatrix * vec4(position, 1.)).xyz); vF = abs(dot(n, v)); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float uK, uT; varying vec2 vU; varying float vF; void main(){ float s = .7 + .3 * sin(vU.x * 60. + uT * .6) * sin(vU.x * 23. - uT * .4); gl_FragColor = vec4(vec3(1., .9, .68) * uK * s * vF * vF * smoothstep(1., .35, vU.y), 1.); }' })), 8);
  K.stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), toonMat('#8f86b4', { rim: 0.6 }), STONES); K.stones.instanceMatrix.setUsage(THREE.DynamicDrawUsage); K.stones.frustumCulled = false; K.stones.visible = false; K.stones.raycast = () => {}; K.line = instancedOutline(K.stones, 0.05); K.line.visible = false; scene.add(K.stones, K.line);
}
export function init(ctx) { scene = ctx.scene; color.set(LIGHT[0]); }
export function want(e, phase, heat = 0, over = false) { S.said = time; S.foe = e; S.phase = phase; S.heat = heat; S.over = over; }
export function pulse() { S.wave = 0; }
export function dawn(x, z) { S.beam = 0; S.bx = x; S.bz = z; S.wave = 0; }

export function update(dt) {
  if (!scene || !(dt > 0)) return; time += dt; const on = time - S.said < 0.3; if (!K) { if (!on) return; build(); }
  const foe = on ? S.foe : null;
  if (foe) { S.face = S.face || { x: 0, y: 0, z: 0, h: 10.5, r: 2.6 }; S.face.x = foe.x; S.face.z = foe.z; S.face.y = max(heightAt(foe.x, foe.z), 0); G.boss.tall = S.face; epic.back('crown', 5.5 + 2.5 * S.heat); }
  else if (S.face) { if (G.boss.tall === S.face) G.boss.tall = null; S.face = null; }
  S.k += Math.max(-dt * 0.5, Math.min(dt * 0.45, (on ? 1 : 0) - S.k)); const k = smooth(S.k), dim = epic.calm() ? 0.6 : 1; color.lerp(aim.set(S.over ? '#ffe6b0' : LIGHT[S.phase]), 1 - Math.exp(-2 * dt));
  const show = k > 0.002; K.floor.visible = K.sun.visible = show; K.stars.visible = show; S.wave += dt * 0.75;
  if (show) {
    K.fu.uK.value = k * dim * (0.75 + 0.5 * S.heat); K.fu.uT.value = time; K.fu.uW.value = S.wave; const reach = [0.32, 0.62, 1.05][S.phase]; K.fu.uR.value += ((on ? reach : 0) - K.fu.uR.value) * (1 - Math.exp(-1.4 * dt));
    // the black sun stands behind her as she is seen from the gate, and comes nearer with every phase
    const u = K.sun.material.uniforms; u.uC.value.copy(color); u.uT.value = time; u.uK.value = k * dim; u.uOpen.value += ((S.over ? 1 : 0) - u.uOpen.value) * (1 - Math.exp(-0.9 * dt)); const s = 66 + 16 * S.phase + 4 * S.heat;
    const A = BOSSES.noctyra.arena; K.sun.position.set(A.x - 60 * (1 - k), K.y + 88 + 8 * S.phase - 20 * (1 - k), A.z - 210); K.sun.scale.setScalar(s); K.sun.lookAt(G.cam.x, G.cam.y, G.cam.z);
    K.stars.material.opacity = k * (S.over ? 0.25 : 0.55 + 0.2 * S.phase); K.stars.rotation.y = time * 0.006;
  }
  const high = on && !S.over ? [0.12, 0.6, 1][S.phase] : 0; S.rise += (high - S.rise) * (1 - Math.exp(-0.9 * dt)); const up = S.rise > 0.01; K.stones.visible = K.line.visible = up;
  if (up) {
    for (let i = 0; i < STONES; i++) { const a = i / STONES * TAU + 0.2 * rnd(i) + time * 0.02, r = R + 3 + 9 * rnd(i + 30), s = 0.7 + 1.9 * rnd(i + 60), w = clamp01(S.rise * 1.3 - 0.3 * rnd(i + 90)); m4.compose(pos.set(TEMPLE.x + sin(a) * r, K.y - 3.5 + w * (5 + 15 * rnd(i + 120)) + 0.5 * sin(time * 0.7 + i), TEMPLE.z + cos(a) * r), quat.setFromEuler(eul.set(time * 0.13 * (rnd(i + 5) - 0.5) * 3 + i, i * 2 + time * 0.1, i)), siz.set(s * 1.3, s * 0.75, s)); K.stones.setMatrixAt(i, m4); }
    K.stones.instanceMatrix.needsUpdate = true;
  }
  K.beam.visible = S.beam >= 0;
  if (S.beam >= 0) { S.beam += dt; K.bu.uK.value = 0.85 * dim * smooth(S.beam / 0.7) * (1 - smooth((S.beam - 6) / 4)); K.beam.position.set(S.bx, K.y + 60, S.bz); if (S.beam > 10) { S.beam = -1; K.beam.visible = false; } }
}
