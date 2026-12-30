// =============================================================================
// World: pet/wings.js
// The great wings of a slime that flies with its hero (soar.js says when and where). All wings of all slimes are ONE instanced mesh, its ink
// line and a plainer one for far away: the shape is made once, the colours and the pose of each pair are a few numbers per pair, and the
// graphics chip bends the feathers. So a new look costs nothing and nothing is built while playing.
//   init(scene)               once
//   tints(look)               { deep, body, tip }: the three tones of a look; made once per colour
//   put(w, m, tint)           this pair is drawn at matrix m (the slime's root). w: { open, a0, a1, twist } and a place of its own in `slot`
//   drop(w)                   the pair is gone                     shed(x, y, z, tint, n)    a few loose feathers
//   frame(dt)                 once a frame: loose feathers fall; pairs nobody has put for a while are cleared away
// =============================================================================
import * as THREE from 'three';
import { G, heightAt } from '../core.js';
import { toonMat, outlineMat, outlineGeometry } from '../rendering/toon.js';
import { hexToHsl, hslToHex } from './look.js';
import * as audio from '../audio/audio.js';

const CAP = 28, FAR = 24, LOOSE = 30, SPAN = 0.93;            // SPAN: one wing in units of a slime of size 1, so that both are three slimes wide
const V = () => new THREE.Vector3(), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;

// ---------- the shape: a right and a left wing lying flat. x: outwards, z: forwards ----------
/** One feather as a thin lens. row: [x, z, y], a: its direction (0 = outwards, PI / 2 = straight back), tones: at the root, in the middle, at the tip. */
function feather(out, side, x, y, z, a, len, wide, tones, cuts, sag = 0.05) {
  const cx = Math.cos(a), cz = -Math.sin(a), px = -cz, pz = cx, base = out.p.length / 3, rows = cuts.length;
  for (const t of cuts) {
    const w = wide * (0.42 + 0.58 * Math.min(1, t / 0.45)) * (t > 0.7 ? Math.sqrt(Math.max(0, 1 - ((t - 0.7) / 0.3) ** 2)) : 1), bow = t * t * 0.1 * len, d = 0.02 * (1 - t * 0.7);
    const mx = x + cx * len * t + px * bow, mz = z + cz * len * t + pz * bow, my = y - sag * len * t * t, k = t < 0.5 ? mix(tones[0], tones[1], t * 2) : mix(tones[1], tones[2], t * 2 - 1);
    for (const [u, h] of [[-1, 0], [0, d], [1, 0], [0, -d]]) { out.p.push(side * (mx + px * w * u), my + h, mz + pz * w * u); out.t.push(clamp(k + Math.abs(u) * 0.3 * t, 0, 2), Math.abs(u) * (0.4 + 0.6 * t), side); }
  }
  const f = (i, j, k) => (side > 0 ? out.i.push(i, j, k) : out.i.push(i, k, j));
  for (let r = 0; r < rows - 1; r++) for (let q = 0; q < 4; q++) { const n = (q + 1) % 4, A = base + r * 4 + q, B = base + r * 4 + n, C = A + 4, D = B + 4; f(A, B, C); f(B, D, C); }
}
/** The arm along the front edge: thick at the shoulder, fine at the hand. */
function arm(out, side, pts, round) {
  const base = out.p.length / 3; for (const [x, y, z, r] of pts) for (let q = 0; q < round; q++) { const a = q / round * Math.PI * 2; out.p.push(side * x, y + Math.sin(a) * r * 0.8, z + Math.cos(a) * r); out.t.push(1.15, 0.2, side); }
  const f = (i, j, k) => (side > 0 ? out.i.push(i, k, j) : out.i.push(i, j, k));
  for (let r = 0; r < pts.length - 1; r++) for (let q = 0; q < round; q++) { const n = (q + 1) % round, A = base + r * round + q, B = base + r * round + n; f(A, B, A + round); f(B, B + round, A + round); }
}
const BONE = [[-0.1, 0, -0.05, 0.05], [0.1, 0.014, 0.05, 0.062], [0.27, 0.022, 0.13, 0.056], [0.4, 0.018, 0.145, 0.045], [0.54, 0.008, 0.09, 0.03], [0.66, 0, 0.01, 0.01]];
function onBone(x) { for (let i = 1; i < BONE.length; i++) if (x <= BONE[i][0] || i === BONE.length - 1) { const a = BONE[i - 1], b = BONE[i], k = clamp((x - a[0]) / (b[0] - a[0]), 0, 1); return mix(a[2], b[2], k); } return 0; }
function shape(fine) {
  const out = { p: [], t: [], i: [] }, cuts = fine ? [0, 0.22, 0.45, 0.7, 0.86, 0.95, 1] : [0, 0.5, 0.86, 1], H = Math.PI / 2, step = fine ? 1 : 2;
  for (const side of [1, -1]) {
    // the long feathers of the hand, spread like fingers, then those of the arm; two shorter rows lie over them
    for (let i = 0; i < 10; i += step) { const k = i / 9, x = mix(0.4, 0.66, k); feather(out, side, x, -0.022 + 0.0022 * i, onBone(x) - 0.012, mix(H * 0.97, H * 0.1, k ** 1.05), mix(0.68, 0.5, k) + 0.1 * Math.sin(k * Math.PI), 0.052 * (step > 1 ? 1.7 : 1), [0, 0.8, 2], cuts); }
    for (let i = 0; i < 9; i += step) { const k = i / 8, x = mix(0.03, 0.385, k); feather(out, side, x, -0.03 + 0.001 * i, onBone(x) - 0.012, mix(H * 1.1, H * 0.99, k), mix(0.4, 0.67, k), 0.05 * (step > 1 ? 1.7 : 1), [0, 0.7, 1.9], cuts); }
    for (let i = 0; i < 12; i += step) { const k = i / 11, x = mix(0.03, 0.62, k); feather(out, side, x, 0.008 + 0.001 * i, onBone(x) + 0.004, mix(H * 1.08, H * 0.24, k ** 1.9), mix(0.3, 0.38, Math.sin(k * 2.4)), 0.046 * (step > 1 ? 1.7 : 1), [0.35, 0.9, 1.45], cuts); }
    if (fine) for (let i = 0; i < 12; i++) { const k = i / 11, x = mix(0.02, 0.56, k); feather(out, side, x, 0.04 + 0.0006 * i, onBone(x) + 0.03, mix(H * 1.05, H * 0.34, k ** 1.8), 0.19, 0.039, [1, 1.3, 1.8], cuts); }
    arm(out, side, BONE, fine ? 7 : 4);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out.p, 3)); g.setAttribute('aTone', new THREE.Float32BufferAttribute(out.t, 3)); g.setIndex(out.i); g.computeVertexNormals(); return g;
}

// ---------- the bend, on the graphics chip ----------
const HEAD = `attribute vec4 aPose; attribute vec3 aDeep; attribute vec3 aBody; attribute vec3 aTip; attribute vec3 aTone;
varying vec3 vWing; varying float vEdge;
/** aPose: how far open, the angle at the shoulder, the angle at the tips (they come later), how the back edge is turned. */
void wingBend( inout vec3 p, inout vec3 n ) {
  float side = aTone.z, open = aPose.x, x = p.x * side, s = clamp( x / 1.1, 0.0, 1.0 );
  float f = ( 1.0 - open ) * ( 0.75 + 0.75 * s ), cf = cos( f ), sf = sin( f ), k = ${SPAN.toFixed(3)} * smoothstep( 0.0, 0.75, open );
  vec3 q = vec3( x * cf + p.z * sf, p.y, p.z * cf - x * sf ); vec3 m = vec3( n.x * side * cf + n.z * sf, n.y, n.z * cf - n.x * side * sf );
  q.y += q.z * ( aPose.w + ( aPose.z - aPose.y ) * 0.3 ) - ( 1.0 - open ) * 0.18 * s;
  float mid = mix( aPose.y, aPose.z, s * 0.5 ), end = mix( aPose.y, aPose.z, s ), cm = cos( mid ), sm = sin( mid ), ce = cos( end ), se = sin( end );
  p = vec3( ( q.x * cm - q.y * sm ) * k * side, ( q.x * sm + q.y * cm ) * k, q.z * k ) ;
  #ifdef HUMAN_WINGS
    p.x += side * 0.036;
  #else
    p += vec3( side * mix( 0.14, 0.28, open ), 0.4, -0.12 );
  #endif
  n = normalize( vec3( ( m.x * ce - m.y * se ) * side, m.x * se + m.y * ce, m.z ) );
}
`;
const START = `void main() {
vec3 wingP = position, wingN = normal; wingBend( wingP, wingN );
vWing = aTone.x < 1.0 ? mix( aDeep, aBody, aTone.x ) : mix( aBody, aTip, aTone.x - 1.0 ); vEdge = aTone.y;
`;
function skinMat() {
  const m = toonMat('#ffffff', { unique: true, rim: 0.45 }), base = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    base(s, r); s.vertexShader = HEAD + s.vertexShader.replace('void main() {', START).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = wingN;').replace('#include <begin_vertex>', 'vec3 transformed = wingP;');
    s.fragmentShader = 'varying vec3 vWing; varying float vEdge;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vWing;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vWing * ( 0.2 + 0.3 * vEdge * vEdge );');
  };
  m.customProgramCacheKey = () => 'slime-wings'; return m;
}
function inkMat() {
  const from = outlineMat(0.0085, '#ffffff'), m = from.clone(); m.userData.outline = from.userData.outline;
  m.onBeforeCompile = (s, r) => {
    from.onBeforeCompile(s, r); s.vertexShader = HEAD + s.vertexShader.replace('void main() {', START).replace('vec3 transformed = vec3( position ) + normalize( normal )', 'vec3 transformed = wingP + wingN');
    s.fragmentShader = 'varying vec3 vWing; varying float vEdge;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vWing;');
  };
  m.customProgramCacheKey = () => 'slime-wings-ink'; return m;
}

// ---------- the colours ----------
const tones = new Map(), GOLD = '#ffd873';
/** Three tones of the slime's own colour. A Tong's wings end in gold. */
export function tints(look) {
  const gold = look.name === 'Tong' && look.body === '#6fd35c', key = look.body + (gold ? 'g' : ''), hit = tones.get(key); if (hit) return hit;
  const [h, s, l] = hexToHsl(look.body), c = (H, S, L) => new THREE.Color(hslToHex((H + 360) % 360, clamp(S, 0, 1), clamp(L, 0, 1)));
  const t = { deep: c(h - 8, s * 0.95, l * 0.72), body: c(h, s, l), tip: gold ? new THREE.Color(GOLD) : c(h + 10, s, Math.max(0.9, l + (1 - l) * 0.72)), ink: c(h - 10, Math.min(0.55, s), 0.24) };
  if (tones.size > 40) tones.delete(tones.keys().next().value); tones.set(key, t); return t;
}

// ---------- the pairs ----------
let near = null, ink = null, far = null, loose = null, warm = 0, at = -1;
const pairs = new Array(CAP).fill(null), bits = Array.from({ length: LOOSE }, () => ({ t: 9, life: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: 0, s: 1 }));
const _m = new THREE.Matrix4(), _p = V(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = V(); let nextBit = 0;
function crowd(geo, mat, data) {
  const m = new THREE.InstancedMesh(geo, mat, CAP); m.count = 0; m.frustumCulled = false; m.raycast = () => {}; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = false;
  for (const [k, a] of Object.entries(data)) geo.setAttribute(k, a); return m;
}
const numbers = () => { const a = (n) => new THREE.InstancedBufferAttribute(new Float32Array(CAP * n), n).setUsage(THREE.DynamicDrawUsage); return { aPose: a(4), aDeep: a(3), aBody: a(3), aTip: a(3) }; };
// The same feather layers and bend shader as a flying companion. Attach a
// single local pair to the skeleton so it inherits banking and body scale.
let backSkin, backInk, backShape, backLine;
export function backWings(h) {
  if (!backShape) {
    backShape = shape(true);
    backLine = outlineGeometry(backShape).clone();
    backLine.setAttribute('aTone', backShape.attributes.aTone);
    backSkin = skinMat(); backInk = inkMat();
    for (const mat of [backSkin, backInk]) mat.defines = {...mat.defines, HUMAN_WINGS:1};
  }
  const pair = new THREE.Group(), pose = { m:new THREE.Matrix4(), tint:tints({body:'#91c9fa'}) };
  pair.name = 'Flight feathers';
  const skin = crowd(backShape.clone(), backSkin, numbers());
  const line = crowd(backLine.clone(), backInk, numbers());
  line.userData.isOutline = true;
  pair.add(skin, line);
  let open = 0;
  return (dt, state, motion) => {
    pair.visible = state === 'glide';
    if (!pair.visible) { open = 0; return; }
    const chest = h.skin?.attach.chest || h.torso;
    if (pair.parent !== chest) chest.add(pair);
    const { phase, amplitude, beat, cruise } = motion;
    open = Math.min(1, open + dt / 0.38);
    pose.open = open;
    pose.a0 = 0.22 + 0.5 * beat + (1 - open) * 0.48;
    pose.a1 = 0.38 + amplitude * 0.76 * Math.sin(phase - 0.84);
    pose.twist = 0.09 + amplitude * (0.24 * Math.cos(phase - 0.25) + 0.055 * Math.sin(phase * 2));
    pair.position.set(0, chest === h.torso ? h.armL.position.y - 0.07*h.k : 0.025*h.k, -0.105*h.k);
    pair.rotation.x = -1.07 - 0.13 * cruise;
    pair.scale.setScalar(h.k * 1.68);
    fill(skin, 0, pose, false); fill(line, 0, pose, true);
    done(skin, 1); done(line, 1);
  };
}
export function init(scene) {
  if (near) return; const skin = skinMat(), g = shape(true), line = outlineGeometry(g).clone(), inkNumbers = numbers(); line.setAttribute('aTone', g.attributes.aTone);
  near = crowd(g, skin, numbers()); ink = crowd(line, inkMat(), inkNumbers); far = crowd(shape(false), skin, numbers()); ink.userData.isOutline = true;
  const f = { p: [], t: [], i: [] }; feather(f, 1, -0.5, 0, 0, 0, 1, 0.17, [0.8, 1.2, 2], [0, 0.3, 0.6, 0.85, 1], 0.12); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(f.p, 3)); q.setIndex(f.i); q.computeVertexNormals();
  loose = new THREE.InstancedMesh(q, toonMat('#ffffff', { unique: true, emissive: '#ffffff', emissiveIntensity: 0.12 }), LOOSE); loose.count = LOOSE; loose.frustumCulled = false; loose.raycast = () => {}; loose.setColorAt(0, new THREE.Color('#ffffff'));
  _m.makeScale(0, 0, 0); for (let i = 0; i < LOOSE; i++) loose.setMatrixAt(i, _m);
  const all = new THREE.Group(); all.name = 'Slime wings'; all.add(near, ink, far, loose); scene.add(all); warm = 4;                      // drawn empty for a few frames: the shaders are ready before the first takeoff
}
/** This pair, now. */
export function put(w, m, tint, dist) {
  if (!near || w.open <= 0.01) { drop(w); return; } if (w.slot === undefined || pairs[w.slot] !== w) { const i = pairs.indexOf(null); if (i < 0) return; pairs[i] = w; w.slot = i; w.m = w.m || new THREE.Matrix4(); }
  w.m.copy(m); w.tint = tint; w.far = dist > (w.far ? FAR - 2 : FAR); w.seen = G.time.frame;
}
export function drop(w) { if (w.slot !== undefined && pairs[w.slot] === w) pairs[w.slot] = null; w.slot = undefined; }
const three = (a, i, c) => a.setXYZ(i, c.r, c.g, c.b);
function fill(mesh, i, w, line) {
  const g = mesh.geometry.attributes, t = w.tint; mesh.setMatrixAt(i, w.m); g.aPose.setXYZW(i, w.open, w.a0, w.a1, w.twist);
  if (line) { three(g.aDeep, i, t.ink); three(g.aBody, i, t.ink); three(g.aTip, i, t.ink); } else { three(g.aDeep, i, t.deep); three(g.aBody, i, t.body); three(g.aTip, i, t.tip); }
}
function done(mesh, n) { mesh.count = n; mesh.visible = n > 0 || warm > 0; if (n) { mesh.instanceMatrix.needsUpdate = true; for (const k of ['aPose', 'aDeep', 'aBody', 'aTip']) mesh.geometry.attributes[k].needsUpdate = true; } }
/** After everybody has flown: main.js calls it once, before the picture is drawn. */
let ran = 0;
/** Frames played so far; it stands still while the game does. */
export const played = () => ran;
export function frame(dt) {
  if (!near || at === G.time.frame) return; at = G.time.frame; let n = 0, f = 0;
  const waits = G.mode !== 'play' && G.mode !== 'dialogue' && !(G.sys.net && G.sys.net.live);      // the game stands still: so do they
  if (!waits) ran++;
  for (const w of pairs) { if (!w) continue; if (waits) w.seen = at; else if (at - w.seen > 3) { drop(w); continue; } if (w.far) fill(far, f++, w); else { fill(near, n, w); fill(ink, n++, w, true); } }
  done(near, n); done(ink, n); done(far, f); fall(dt); if (warm > 0) warm--;
}

// ---------- loose feathers and the sound of the wings ----------
export function shed(x, y, z, tint, n = 7, wide = 0.9) {
  if (!loose) return; for (let i = 0; i < n; i++) { const j = nextBit = (nextBit + 1) % LOOSE, b = bits[j], a = i / n * 6.283 + Math.random(), v = 0.7 + Math.random() * 1.1; Object.assign(b, { t: 0, life: 1.5 + Math.random() * 1.1, x: x + Math.sin(a) * wide * 0.5, y: y + Math.random() * 0.3, z: z + Math.cos(a) * wide * 0.5, vx: Math.sin(a) * v, vy: 0.9 + Math.random(), vz: Math.cos(a) * v, a: Math.random() * 6.283, s: 0.13 + Math.random() * 0.08 }); loose.setColorAt(j, i % 3 ? tint.tip : tint.body); }
  loose.instanceColor.needsUpdate = true;
}
function fall(dt) {
  let any = false; for (let i = 0; i < LOOSE; i++) {
    const b = bits[i]; if (b.t > b.life) continue; b.t += dt; any = true; const k = b.t / b.life; b.vx *= 1 - Math.min(1, 1.9 * dt); b.vz *= 1 - Math.min(1, 1.9 * dt); b.vy = Math.max(-0.55, b.vy - 3.4 * dt);
    const sway = Math.sin(b.a + b.t * 3.1); b.x += (b.vx + Math.cos(b.a) * sway * 0.35) * dt; b.z += (b.vz + Math.sin(b.a) * sway * 0.35) * dt; b.y = Math.max(heightAt(b.x, b.z) + 0.03, b.y + b.vy * dt);
    _m.compose(_p.set(b.x, b.y, b.z), _q.setFromEuler(_e.set(sway * 0.7, b.a + b.t * 0.9, Math.cos(b.a + b.t * 3.1) * 0.6, 'YXZ')), _s.setScalar(k >= 1 ? 0 : b.s * Math.min(1, b.t * 10) * Math.min(1, (1 - k) * 4))); loose.setMatrixAt(i, _m);
  }
  loose.visible = any || warm > 0; if (any) loose.instanceMatrix.needsUpdate = true;
}
let air = null;
/** A soft beat. strong 0..1: the opening is the strongest. */
export function whoosh(x, z, strong) {
  const o = audio.sfxOut && audio.sfxOut(); if (!o) return; const d = Math.hypot(x - G.player.pos.x, z - G.player.pos.z), v = 0.34 * strong * Math.max(0, 1 - d / 26); if (v < 0.012) return;
  const ac = o.ac, t = ac.currentTime, len = 0.24 + strong * 0.26; if (!air || air.sampleRate !== ac.sampleRate) { air = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = air.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = air; f.type = 'lowpass'; f.Q.value = 0.6; f.frequency.setValueAtTime(240, t); f.frequency.exponentialRampToValueAtTime(760, t + len * 0.4); f.frequency.exponentialRampToValueAtTime(190, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + len * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + len); n.connect(f); f.connect(g); g.connect(o.out); n.start(t, Math.random() * 0.4); n.stop(t + len + 0.03); n.onended = () => g.disconnect();
}
export const count = () => pairs.filter(Boolean).length;
