// =============================================================================
// Lumenreach — anime/vrmhero.js
// Native Aglit human, using the Humanoid action clock and the existing
// library of baked motions. The skin joints are in pose space already.
// Keep the public entry points compatible with saved characters and peers.
//
//   createVrmHero(heroId, model, humanoid, opts?) -> the same humanoid, upgraded in the background
//   whenSkinned(heroId) -> Promise<skin>          getSkin(heroId) -> skin | null
//   registerCostume(fn)  fn(skin) runs once per loaded body, before it is first shown (see the skin API at buildSkin)
//
// Pose space ("canonical"): the T-pose is the identity, the figure faces +Z, its left is +X, up is +Y.
// =============================================================================
import { greeting } from './greeting.js';
import * as THREE from 'three';
import { G, C } from '../core.js';
import { balance, groundFeet } from './footing.js';
import { compactGraphics } from '../quality/index.js';
import { kitOf } from '../arms.js';
import { lentClips, ownType } from '../armposes.js';
import { lightFigure } from './look/herolight.js';
import { humanRig, BONES, PARENT } from './human.js';
import { file } from './line/files.js';
import { ask } from './line/line.js';
import { giveStand, useMaker } from './line/stand.js';
import { personaPose, personaFace } from './look/personality.js';
import { turnSteps, swing } from './look/turnsteps.js';
import { settle } from './hold/arm.js';
import { arms, hands, aimWeapon } from './hold/index.js';   // hands, arms and what they hold (hold/HOLD.md)

const PI = Math.PI, TAU = PI * 2, HALF_PI = PI / 2;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), clamp01 = (x) => clamp(x, 0, 1), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

// ---- per-hero set-up ----------------------------------------------------------------------------------------------
// head: extra head scale. walk: walk clip. idleAlt: relaxed idle that takes over after a few seconds.
const SETUP = {
  sorrel: { file: 'human',   head: 1.0,  walk: 'walk', idleAlt: null },   // a young man: the male base, dressed and shaped apart from Tock
  niv:    { file: 'human',    head: 1.0,  walk: 'walkFormal', idleAlt: null },
  tock:   { file: 'human',   head: 1.0,  walk: 'walk', idleAlt: null },
  maren:  { file: 'human',  head: 1.0,  walk: 'walkFormal', idleAlt: null },
};
// Attacks played from clips. Each segment: a clip and [action time, clip time] pairs; 'h0'/'h1' = the action's own hit times from
// data.js, 'end' = its duration. So the swing always crosses the front exactly when the damage lands. Everything not listed
// (bow draws, focus casts, spins, thrusts) uses the Humanoid's keyed poses, which are timed to the same hits.
const CLIP_ATTACKS = {
  sword: {
    n1: [{ clip: 'swordA', keys: [[0, 0.11], ['h0', 0.235], ['end', 0.43]] }],
    n2: [{ clip: 'swordB', keys: [[0, 0.09], ['h0', 0.236], ['end', 0.53]] }],
    n3: [{ clip: 'swordHeavy', keys: [[0, 0.3], ['h0', 0.455], [0.2, 0.55]] }, { clip: 'swordHeavy', from: 0.19, keys: [[0.19, 0.98], ['h1', 1.12], [0.4, 1.3], ['end', 1.42]] }],
    n4: [{ clip: 'swordHeavy', keys: [[0, 2.16], [0.24, 2.5], ['h0', 2.59], [0.42, 2.7], ['end', 3.2]] }],
    skill: [{ clip: 'swordDash', keys: [[0, 0.16], [0.1, 0.27], ['h0', 0.325], [0.3, 0.46], ['end', 1.05]] }],
    ult: [{ clip: 'swordHeavy', keys: [[0, 2.02], [0.4, 2.4], [0.76, 2.53], ['h0', 2.59], [1.0, 2.75], ['end', 3.25]] }],
  },
  glaive: {
    n1: [{ clip: 'swordA', keys: [[0, 0.1], ['h0', 0.235], ['end', 0.43]] }],
    n2: [{ clip: 'swordB', keys: [[0, 0.07], ['h0', 0.236], ['end', 0.53]] }],
    n4: [{ clip: 'swordHeavy', keys: [[0, 1.52], ['h0', 1.785], [0.5, 1.95], ['end', 2.1]] }],
  },
  bow: { skill: [{ clip: 'toss', keys: [[0, 0.06], [0.28, 0.38], [0.42, 0.5], ['end', 0.95]] }] },
  focus: {},
};
const LOOPS = { talk: 'talk' };                                 // looping anims played straight from a clip
const CALM = { idle: 1, talk: 1 };
const PLANTED = { idle: 1, talk: 1, hit: 1, land: 1, wave: 1, walk: 1, run: 1, sprint: 1, death: 1, dash: 1 };

// ---- pose channels of the code-built Humanoid (same order as player.js §4) ----------------------------------------------
const BY = 0, BRX = 1, BRY = 2, BRZ = 3, TRX = 4, TRY = 5, TRZ = 6, HRX = 7, HRY = 8, HRZ = 9, ALX = 10, ALY = 11, ALZ = 12, EL = 13, ARX = 14, ARY = 15,
  ARZ = 16, ER = 17, LLX = 18, LLZ = 19, KL = 20, LRX = 21, LRZ = 22, KR = 23, WRX = 24, WRY = 25, WRZ = 26, BZ = 31;

// ---- skeleton ----------------------------------------------------------------------------------------------------------
const NB = BONES.length, HIPS = 0, SPINE = 1, CHEST = 2, UCHEST = 3, NECK = 4, HEAD = 5, LSH = 6, LUA = 7, LLA = 8, LHA = 9, RSH = 10, RUA = 11, RLA = 12, RHA = 13,
  LUL = 14, LLL = 15, LFO = 16, LTO = 17, RUL = 18, RLL = 19, RFO = 20, RTO = 21;
const LEGS = [LUL, LLL, LFO, LTO, RUL, RLL, RFO, RTO];
const FINGERS = [];
for (const s of ['left', 'right']) ['Index', 'Middle', 'Ring', 'Little', 'Thumb'].forEach((f, n) => (n < 4 ? ['Proximal', 'Intermediate', 'Distal'] : ['Metacarpal', 'Proximal', 'Distal']).forEach((j, i) => FINGERS.push([s + f + j, s === 'left' ? 0 : 1, n, i])));

/** A pose: local rotations, hips position in hip heights, and how far the held weapon is turned inside the grip. */
function makePose() { const p = { q: [], hx: 0, hy: 1, hz: 0, wr: new THREE.Quaternion(), stick: 0 }; for (let i = 0; i < NB; i++) p.q.push(new THREE.Quaternion()); return p; }
function copyPose(a, b) { for (let i = 0; i < NB; i++) a.q[i].copy(b.q[i]); a.hx = b.hx; a.hy = b.hy; a.hz = b.hz; a.wr.copy(b.wr); a.stick = b.stick; }
/** a = mix(a, b, t) */
function mixPose(a, b, t) {
  if (t <= 0) return; if (t >= 1) { copyPose(a, b); return; }
  for (let i = 0; i < NB; i++) a.q[i].slerp(b.q[i], t);
  a.hx = lerp(a.hx, b.hx, t); a.hy = lerp(a.hy, b.hy, t); a.hz = lerp(a.hz, b.hz, t); a.wr.slerp(b.wr, t); a.stick = lerp(a.stick, b.stick, t);
}

const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _q4 = new THREE.Quaternion(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion();
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3(), _v5 = new THREE.Vector3(), _v6 = new THREE.Vector3(), _v7 = new THREE.Vector3(), _ahead = new THREE.Vector3(), _m1 = new THREE.Matrix4(), _e = new THREE.Euler();
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const QID = new THREE.Quaternion();
const HANG_L = new THREE.Quaternion().setFromAxisAngle(Z, -HALF_PI), HANG_R = new THREE.Quaternion().setFromAxisAngle(Z, HALF_PI);   // T-pose arm -> hanging arm
const HANG_LI = HANG_L.clone().invert(), HANG_RI = HANG_R.clone().invert();

// =============================================================================
// 1. FILES (each fetched once; bodies are parsed one after another so the game never stutters twice at once)
// =============================================================================
let _moves = null;
const _skins = new Map(), _waiting = new Map(), _costumes = [];
function moves() {
  if (!_moves) _moves = file('moves.bin').then((buf) => {
    const n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), data = new Int16Array(buf, 4 + n);
    for (const k in head.clips) { head.clips[k].data = data; head.clips[k].name = k; }
    return head;
  }).catch((err) => { _moves = null; throw err; });
  return _moves;
}
/** Start downloading a hero's files early (no parsing). */
export function preload(heroId) { const s = SETUP[heroId]; if (s) moves().catch(() => {}); }
export function getSkin(heroId) { return _skins.get(heroId) || null; }
export function whenSkinned(heroId) { const s = _skins.get(heroId); if (s) return Promise.resolve(s); return new Promise((res) => { const l = _waiting.get(heroId) || []; l.push(res); _waiting.set(heroId, l); }); }
export function registerCostume(fn, native=false) {
  if (!native) return; // legacy atlas painters do not run on a generated body
  _costumes.push(fn); for (const s of _skins.values()) runCostume(fn, s); }
async function runCostume(fn, skin) { try { await fn(skin); } catch (err) { console.error('[anime] costume failed for ' + skin.id, err); skin.undressed = err; } }

// =============================================================================
// 2. CLIP SAMPLING AND CARRIED-OVER POSES
// =============================================================================
const STRIDE = NB * 4 + 3, _s0 = new THREE.Quaternion(), _s1 = new THREE.Quaternion();
/** Read `clip` at time t (seconds; loops wrap, others clamp) into pose p. */
function sample(moves, name, t, p) {
  const c = moves.clips[name], n = c.n, d = c.data;
  let u = c.loop ? ((t / c.dur) % 1 + 1) % 1 : clamp01(t / c.dur);
  u *= n - 1; let f = Math.min(n - 2, Math.floor(u)); u -= f;
  let a = c.off + f * STRIDE, b = a + STRIDE;
  for (let i = 0; i < NB; i++, a += 4, b += 4) {
    const x = d[a], y = d[a + 1], z = d[a + 2], w = d[a + 3];
    p.q[i].set(x + (d[b] - x) * u, y + (d[b + 1] - y) * u, z + (d[b + 2] - z) * u, w + (d[b + 3] - w) * u).normalize();
  }
  p.hx = (d[a] + (d[b] - d[a]) * u) / 8192 - moves.hipsRest[0]; p.hy = (d[a + 1] + (d[b + 1] - d[a + 1]) * u) / 8192; p.hz = (d[a + 2] + (d[b + 2] - d[a + 2]) * u) / 8192 - moves.hipsRest[2];
  p.wr.identity(); p.stick = 0;
  return p;
}
const euler = (q, x, y, z, order) => q.setFromEuler(_e.set(x, y, z, order));
const _body = new THREE.Quaternion(), _torso = new THREE.Quaternion(), _arm = new THREE.Quaternion(), _fore = new THREE.Quaternion(), _sho = new THREE.Quaternion();
/** One arm of the Humanoid (hanging rest) -> shoulder, upper arm and forearm of the T-posed skeleton. */
function carryArm(ch, left, p) {
  const s = left ? 1 : -1, hang = left ? HANG_L : HANG_R, hangI = left ? HANG_LI : HANG_RI;
  if (left) euler(_arm, -ch[ALX], -ch[ALY], ch[ALZ], 'YXZ'); else euler(_arm, -ch[ARX], ch[ARY], -ch[ARZ], 'YXZ');
  _fore.setFromAxisAngle(X, -(left ? ch[EL] : ch[ER]));
  _v1.set(0, -1, 0).applyQuaternion(_arm);                                    // where the upper arm points, in chest space
  const up = smooth(-0.5, 1, _v1.y), fwd = clamp(_v1.z, -0.6, 1);             // the collarbone follows raised and reaching arms
  euler(_sho, 0, -s * fwd * 0.2, s * up * 0.42);
  p.q[left ? LSH : RSH].copy(_sho);
  p.q[left ? LUA : RUA].copy(_sho).invert().multiply(_arm).multiply(hang);
  p.q[left ? LLA : RLA].copy(hangI).multiply(_fore).multiply(hang);
}
/** Channels of a Humanoid pose -> pose p (hands and weapon are solved afterwards by holdWeapon). */
function carryPose(h, ch, p) {
  euler(_body, ch[BRX], ch[BRY], ch[BRZ], 'YXZ'); euler(_torso, ch[TRX], ch[TRY], ch[TRZ]);
  p.q[HIPS].copy(_body);
  _q1.copy(QID).slerp(_torso, 1 / 3); p.q[SPINE].copy(_q1); p.q[CHEST].copy(_q1); p.q[UCHEST].copy(_q1);
  euler(_q2, ch[HRX], ch[HRY], ch[HRZ]); p.q[NECK].copy(QID).slerp(_q2, 0.4); p.q[HEAD].copy(QID).slerp(_q2, 0.6);
  carryArm(ch, true, p); carryArm(ch, false, p);
  p.q[LHA].identity(); p.q[RHA].identity();
  euler(p.q[LUL], -ch[LLX], 0, ch[LLZ]); euler(p.q[RUL], -ch[LRX], 0, -ch[LRZ]);
  p.q[LLL].setFromAxisAngle(X, ch[KL]); p.q[RLL].setFromAxisAngle(X, ch[KR]);
  p.q[LFO].identity(); p.q[RFO].identity(); p.q[LTO].identity(); p.q[RTO].identity();
  p.hx = 0; p.hy = 1 + ch[BY] * h.k / h.hipY; p.hz = ch[BZ] * h.k / h.hipY;
  p.wr.identity(); p.stick = 0;
}
/** Orientation the Humanoid's pose gives the held weapon, in body space. */
function weaponWorld(ch, left, out) {
  euler(_body, ch[BRX], ch[BRY], ch[BRZ], 'YXZ'); euler(_torso, ch[TRX], ch[TRY], ch[TRZ]);
  if (left) euler(_arm, -ch[ALX], -ch[ALY], ch[ALZ], 'YXZ'); else euler(_arm, -ch[ARX], ch[ARY], -ch[ARZ], 'YXZ');
  _fore.setFromAxisAngle(X, -(left ? ch[EL] : ch[ER])); euler(_q4, ch[WRX], ch[WRY], ch[WRZ]);
  return out.copy(_body).multiply(_torso).multiply(_arm).multiply(_fore).multiply(_q4);
}

// =============================================================================
// 3. THE SKIN: a loaded body bound to one Humanoid
// =============================================================================
/** World rotations and positions (unscaled model units) of every bone of pose p. */
function fk(sk, p) {
  const W = sk.wq, P = sk.wp, R = sk.rest;
  W[0].copy(p.q[0]); P[0].set(R[0].x + p.hx * sk.hipH, p.hy * sk.hipH, R[0].z + p.hz * sk.hipH);
  for (let i = 1; i < NB; i++) { const k = PARENT[i]; W[i].copy(W[k]).multiply(p.q[i]); P[i].copy(R[i]).applyQuaternion(W[k]).add(P[k]); }
}
/** Two-bone IK of an arm or leg (ui = its upper bone) towards `target` (model units), keeping the elbow / knee on the side it already is. */
function limbIK(sk, p, ui, target, w, ahead = null, pole = null) {
  if (w <= 0.001) return;
  const li = ui + 1, hi = ui + 2, W = sk.wq, P = sk.wp, S = P[ui], E = P[li], H = P[hi];
  _v6.copy(H).lerp(target, w);
  const a = sk.rest[li].length(), b = sk.rest[hi].length(); _v1.subVectors(_v6, S); let d = _v1.length(); if (d < 1e-4) return;
  d = clamp(d, Math.abs(a - b) + 0.01, (a + b) * 0.995); _v1.normalize();
  _v2.subVectors(E, S); _v3.copy(_v2).addScaledVector(_v1, -_v2.dot(_v1));      // elbow direction, perpendicular to the reach
  if (_v3.lengthSq() < 1e-6) { if (ui >= LUL) _v3.set(0, 0, 1).applyQuaternion(W[0]); else _v3.set(0, -1, -0.3); _v3.addScaledVector(_v1, -_v3.dot(_v1)); }
  if(pole){
    _v7.copy(pole).addScaledVector(_v1,-pole.dot(_v1));
    if(_v7.lengthSq()>.0001)_v3.lerp(_v7.normalize().multiplyScalar(a),w);
  }
  if (ahead) _v3.addScaledVector(_v7.copy(ahead).addScaledVector(_v1, -ahead.dot(_v1)), 0.12 * a);       // a leg that is almost straight has no knee to go by: it would jump from side to side
  _v3.normalize();
  const ca = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
  _v4.copy(_v1).multiplyScalar(ca * a).addScaledVector(_v3, sa * a);             // new elbow relative to the shoulder
  _v5.copy(_v1).multiplyScalar(d).sub(_v4);                                      // new forearm vector
  _qa.copy(W[hi]);
  _q1.setFromUnitVectors(_v2.normalize(), _v4.normalize()); W[ui].premultiply(_q1); W[li].premultiply(_q1);
  _v2.copy(sk.rest[hi]).applyQuaternion(W[li]).normalize(); _q1.setFromUnitVectors(_v2, _v5.normalize()); W[li].premultiply(_q1);
  p.q[ui].copy(W[PARENT[ui]]).invert().multiply(W[ui]); p.q[li].copy(W[ui]).invert().multiply(W[li]);
  W[hi].copy(W[li]).multiply(p.q[hi]);
  P[li].copy(sk.rest[li]).applyQuaternion(W[ui]).add(P[ui]); P[hi].copy(sk.rest[hi]).applyQuaternion(W[li]).add(P[li]);
}
/** Flatten feet that are near the ground and let hanging feet point down (carried poses have no ankles of their own). */
function solveFeet(sk, p, air) {
  const P = sk.wp, W = sk.wq, lo = Math.min(P[LFO].y, P[RFO].y);
  for (let s = 0; s < 2; s++) {
    const f = s ? RFO : LFO, k = PARENT[f], flat = air ? 0 : 1 - smooth(0.04, 0.22, P[f].y - lo);
    _v1.copy(Z).applyQuaternion(W[k]); const yaw = Math.atan2(_v1.x, _v1.z); _v2.copy(Y).applyQuaternion(W[k]);
    const flip = _v2.y < 0.15 ? 0 : 1;                                           // shin near horizontal: leave the ankle alone
    _q1.setFromAxisAngle(Y, yaw); _q2.copy(W[k]).invert().multiply(_q1);
    _q3.setFromAxisAngle(X, 0.45); p.q[f].copy(_q3).slerp(_q2, flat * flip);
    W[f].copy(W[k]).multiply(p.q[f]); P[f + 1].copy(sk.rest[f + 1]).applyQuaternion(W[f]).add(P[f]);
  }
}
/** Both feet of a grounded pose really stand on the ground: the hips sink as far as the longer step needs, the knees do the rest. */
function plantFeet(sk, p, w) {
  const P = sk.wp, len = (sk.rest[LLL].length() + sk.rest[LFO].length()) * 0.985; let drop = 0;
  for (let s = 0; s < 2; s++) {
    const f = s ? RFO : LFO, u = f - 2; _v1.copy(P[f]); if (sk.steps) swing(_v1, sk.steps[s].lag); _v1.sub(P[u]); _v2.copy(Z).applyQuaternion(sk.wq[0]).setY(0).normalize();
    const back = smooth(0.1, 0.4, -_v1.dot(_v2) / sk.hipH * 0.9), y = sk.ankleY + back * 0.075 * sk.hipH; sk.heel[s] = back; sk.footY[s] = y;
    drop = Math.max(drop, P[u].y - y - Math.sqrt(Math.max(0.05, len * len - _v1.x * _v1.x - _v1.z * _v1.z)));
  }
  drop = Math.min(drop, 0.3 * sk.hipH) * w; p.hy -= drop / sk.hipH; for (let i = 0; i < NB; i++) P[i].y -= drop;
  for (let s = 0; s < 2; s++) {
    const f = s ? RFO : LFO, k = f - 1; _v5.copy(P[f]); _v5.y = sk.footY[s]; const st = sk.steps && sk.steps[s], lag = st ? st.lag : 0; if (st) { swing(_v5, lag); _v5.y += st.up / sk.scale; swing(_ahead.copy(Z).applyQuaternion(sk.wq[0]).setY(0).normalize(), lag * 0.6); } limbIK(sk, p, f - 2, _v5, w, st ? _ahead : null);
    _v1.copy(Z).applyQuaternion(sk.wq[k]); _q1.setFromAxisAngle(Y, Math.atan2(_v1.x, _v1.z) + lag); _q3.setFromAxisAngle(X, sk.heel[s] * 0.6); _q1.multiply(_q3);
    _q2.copy(sk.wq[k]).invert().multiply(_q1); p.q[f].slerp(_q2, w); p.q[f + 1].slerp(_q3.invert(), w);
  }
}
/** How far the lowest sole is above (+) or below (-) the ground. */
function soleHeight(sk) {
  const P = sk.wp;
  return Math.min(P[LFO].y - sk.ankleY, P[RFO].y - sk.ankleY, P[LTO].y - sk.toeY, P[RTO].y - sk.toeY);
}

function keyTime(sk, spec, act, dur) {
  if (typeof spec === 'number') return act ? spec * dur / act.dur : spec;
  if (spec === 'end') return dur;
  const i = +spec.slice(1), hit = act && act.hits && act.hits[i]; return hit ? hit.t * dur / act.dur : dur * 0.4;
}
function warp(sk, keys, act, dur, t) {
  let t0 = keyTime(sk, keys[0][0], act, dur), c0 = keys[0][1];
  if (t <= t0) return c0;
  for (let i = 1; i < keys.length; i++) { const t1 = keyTime(sk, keys[i][0], act, dur), c1 = keys[i][1]; if (t < t1) return c0 + (c1 - c0) * (t - t0) / Math.max(1e-4, t1 - t0); t0 = t1; c0 = c1; }
  return c0;
}
function actionData(heroId, anim, type) {
  const d = kitOf(heroId, type); if (!d) return null;
  return anim === 'charged' ? d.charged : anim === 'skill' ? d.skill : anim === 'ult' ? d.ult : /^n\d$/.test(anim) ? d.normal[+anim[1] - 1] : null;
}
const _t2 = makePose(), _t3 = makePose();

// One side of a stride, sampled from contact through push-off and recovery.
// Angles in degrees in the hip, knee and ankle frames. Both sides trace the
// same arc, half a stride apart, even when the source clip favours one leg.
const sprintArms = new Float32Array(18);
const jogThigh = [-43, -34, -11, 14, 25, 15, -9, -36, -58, -66, -62, -51];
const jogKnee  = [ 23,  34,  27, 12, 23, 54, 81,  91,  81,  61,  40,  26];
const jogAnkle = [  8, -10, -19, -8,  7, 12,  7,   1,  -7,  -5,   5,  12];
function strideAngle(keys, phase) {
  const n = keys.length, u = (phase - Math.floor(phase)) * n;
  const i = Math.floor(u), t = u - i;
  const a = keys[(i+n-1)%n], b = keys[i], c = keys[(i+1)%n], d = keys[(i+2)%n];
  return (b + 0.5*t*((c-a) + t*((2*a-5*b+4*c-d) + t*(3*(b-c)+d-a)))) * Math.PI / 180;
}
// Keep touchdown aligned with the jog. At speed the heel folds under
// the hip earlier, leaving time for a high knee and a downward strike.
const dashThigh = [-43, -34, -11, 14, 27, 12, -22, -61, -83, -86, -72, -54];
const dashKnee  = [ 23,  34,  27, 12, 27, 69, 107, 117, 101,  75,  43,  25];
const dashAnkle = [  8, -10, -19, -8, 10, 21,  15,   6,  -2,  -7,   0,   9];
function sprintLeg(p, j, phase, side, sprint) {
  const thigh = lerp(0.84 * strideAngle(jogThigh, phase), strideAngle(dashThigh, phase), sprint);
  const knee = lerp(0.86 * strideAngle(jogKnee, phase), strideAngle(dashKnee, phase), sprint);
  euler(p.q[j], thigh, 0, side * 0.035);
  p.q[j+1].setFromAxisAngle(X, knee);
  p.q[j+2].setFromAxisAngle(X, lerp(strideAngle(jogAnkle, phase), strideAngle(dashAnkle, phase), sprint));
}
/** Walk / jog / sprint mix at `cyc` strides (0 = left heel strike), into T. */
function sampleGait(sk, cyc, run, sprint, T) {
  const m = sk.moves, W = sk.set.walk;
  if (run < 0.999) sample(m, W, (cyc + 0.03) * m.clips[W].dur, T);
  if (run > 0.001) {
    runningPose(sk, cyc, sprint);
    balanceStride(_t2, cyc, sprint);
    if (run < 0.999) mixPose(T, _t2, run);
    else copyPose(T, _t2);
  }

}
// One continuous gait from jog through sprint. Keep both feet on the same
// contact clock instead of blending clips with different footfall timings.
function runningPose(sk, cyc, sprint) {
  const m = sk.moves;
  // Move through stance more quickly than recovery. The sole then travels
  // farther per cycle without speeding up the swing of the arms and legs.
  const step = cyc + (0.039 + 0.005 * sprint) * Math.sin(2 * TAU * (cyc - 0.09));
  sample(m, 'sprint', (cyc + 0.055) * m.clips.sprint.dur, _t2);
  // The opposite hand drives forward as each thigh rises. Keep the
  // elbow close to the ribs and open it slightly behind the body.
  const drive = (0.68 + 0.62 * sprint) * Math.cos(TAU * (cyc - 0.33 + 0.035 * sprint));
  sprintArms[ALX] = 0.03 + 0.08 * sprint + 0.69 * drive;
  sprintArms[ARX] = 0.03 + 0.08 * sprint - 0.69 * drive;
  sprintArms[ALZ] = sprintArms[ARZ] = 0.16;
  sprintArms[EL] = 1.36 + 0.23 * drive;
  sprintArms[ER] = 1.36 - 0.23 * drive;
  carryArm(sprintArms, true, _t2);
  carryArm(sprintArms, false, _t2);
  sprintLeg(_t2, LUL, step, 1, sprint);
  sprintLeg(_t2, RUL, step + 0.5, -1, sprint);
  // One compression per footfall. Terrain contact is solved after blending.
  _t2.hy = 0.968 - (0.026 + 0.01 * sprint) * Math.cos(2 * TAU * (cyc - 0.075));
}
// Center the weight over the supporting foot, keeping the gaze level.
// Drive the trunk from one periodic curve. The old sprint clip twists the
// two chest bones in the same direction and tilts both shoulders with them.
function balanceStride(p, cyc, sprint) {
  const angle = TAU * cyc, weight = Math.sin(angle + 0.37);
  const swing = Math.cos(angle + 0.56);
  const pitch = 0.09 + 0.095 * sprint;
  const twist = swing * (0.19 + 0.065 * sprint);
  const roll = weight * 0.036;
  p.hx = weight * 0.011;
  euler(p.q[HIPS], pitch, -0.042 * swing, -roll, 'YXZ');
  euler(p.q[SPINE], 0.025, twist * 0.24, roll * 0.65);
  euler(p.q[CHEST], 0.077, twist * 0.45, roll * 0.35);
  euler(p.q[UCHEST], 0.025, twist * 0.31, roll * 0.35);
  euler(p.q[NECK], -pitch * 0.38, -twist * 0.38, -roll * 0.16);
  euler(p.q[HEAD], -pitch * 0.62 - 0.085, -twist * 0.46, -roll * 0.19);
}
/** Metres this body really covers per stride for a gait mix: the median backward speed of whichever sole is on the ground. */
function strideLength(sk, run, sprint) {
  const N = 96, v = [], P = sk.wp, y = [[], []], z = [[], []]; let lo = 9;
  for (let i = 0; i <= N; i++) { sampleGait(sk, i / N, run, sprint, sk.target); fk(sk, sk.target); for (let s = 0; s < 2; s++) { const f = s ? RTO : LTO; y[s].push(P[f].y); z[s].push(P[f].z); lo = Math.min(lo, P[f].y); } }
  for (let s = 0; s < 2; s++) for (let i = 0; i < N; i++) if (y[s][i] < lo + 0.022 && y[s][i + 1] < lo + 0.022) v.push((z[s][i] - z[s][i + 1]) * N);
  v.sort((a, b) => a - b); return Math.max(0.5, v[v.length >> 1] || 1) * sk.scale;
}
// Measure each pair of native legs with the clip actually in use. Store
// distances per unit scale so an NPC never needs to resample an entire walk.
const strides = new Map();
function refitGait(sk) {
  const key = sk.humanMesh.geometry.userData.rig + '/' + sk.set.walk;
  if (!strides.has(key)) {
    const samples = [0, .25, .5, .75, 1].map(k => strideLength(sk, k, 0));
    samples.push(strideLength(sk, 1, 1));
    strides.set(key, samples.map(v => v / sk.scale));
  }
  sk.cycle = strides.get(key).map(v => v * sk.scale);
}
/** Fill sk.target with what the Humanoid is doing right now. */
function evaluate(sk, dt, move01) {
  const h = sk.h, a = h.anim, m = sk.moves, T = sk.target, wt = h.wtype, ch = h.target;
  const t = sk.t; let hold = 0, proc = false, air = false;
  const armed = wt && wt !== 'focus' && !h.stowed && h.weaponShown;
  if (h.atk) {
    const lent = lentClips(h, a), segs = CLIP_ATTACKS[lent] && CLIP_ATTACKS[lent][a], dur = h.animLen / (h.animSpeed || 1), at = h.animT * dur;
    if (segs) {
      const act = actionData(sk.id, a, wt);
      sample(m, segs[0].clip, warp(sk, segs[0].keys, act, dur, at), T);
      for (let i = 1; i < segs.length; i++) { const f = keyTime(sk, segs[i].from, act, dur); if (at > f) { sample(m, segs[i].clip, warp(sk, segs[i].keys, act, dur, at), _t2); mixPose(T, _t2, smooth(0, 0.06, at - f)); } }
    } else { proc = true; carryPose(h, ch, T); T.stick = 1; hold = armed ? 1 : 0; air = a === 'charged' && wt === 'sword'; if (air) T.stick = 0; }
  } else if (a === 'walk' || a === 'run' || a === 'sprint') {
    // one stride clock (h.phase) drives all three gaits, so they blend without the feet crossing
    const speed = move01 * C.SPRINT_SPEED || (a === 'walk' ? 1.4 : a === 'sprint' ? C.SPRINT_SPEED : C.WALK_SPEED);
    const fresh = sk.gaitAge > 0.1, k = fresh ? 1 : 1 - Math.exp(-9 * dt);
    sk.gRun = lerp(sk.gRun, smooth(1.85, 3.6, speed), k);
    const drive = a === 'sprint' ? smooth(C.WALK_SPEED, C.SPRINT_SPEED, speed) : 0;
    sk.gSprint = fresh ? drive : damp(sk.gSprint, drive, 18, dt);
    sk.gaitAge = 0;
    sampleGait(sk, h.phase / TAU - 0.25, sk.gRun, sk.gSprint, T);
    const g = sk.gRun * 4, gi = Math.min(3, Math.floor(g));
    h.cycleM = lerp(lerp(sk.cycle[gi], sk.cycle[gi + 1], g - gi), sk.cycle[5], sk.gSprint) * (sk.stature || 1);
    hold = armed ? 1 : 0;
  } else if (a === 'idle' || a === 'wave') {
    const ready = armed && (!sk.hands || sk.hands.alert); sample(m, ready && wt === 'sword' ? 'idleSword' : 'idle', t, T);
    const alt = G.mode === 'title' ? null : sk.set.idleAlt, want = alt && !armed && t > 5 ? 1 : 0; sk.altW = damp(sk.altW, want, 3, dt);
    if (alt && sk.altW > 0.002) { sample(m, alt, t, _t2); mixPose(T, _t2, sk.altW); }
    // Let the arms hang beside the ribs, with a slight offset and a
    // soft bend at each elbow. Preserve the clip's breathing and weight shift.
    if (!ready) {
      const breath = Math.sin(t * 1.65);
      if(G.mode==='title'&&h.titleSelected){
        // The portrait should hold the gaze while the chest breathes.
        for(const i of [HIPS,SPINE,CHEST,UCHEST,NECK,HEAD])T.q[i].slerp(QID,.84);
      }
      for (const side of [1,-1]) {
        const left = side === 1, hang = left ? HANG_L : HANG_R;
        T.q[left ? LSH : RSH].identity();
        const spread=sk.humanMesh.geometry.userData.armSpread;
        euler(_arm,.018,0,side*(spread + breath*.016));
        T.q[left ? LUA : RUA].copy(_arm).multiply(hang);
        _fore.setFromAxisAngle(X,left ? -.145 : -.205);
        T.q[left ? LLA : RLA].copy(left ? HANG_LI : HANG_RI).multiply(_fore).multiply(hang);
        T.q[left ? LHA : RHA].setFromAxisAngle(X,-.84);
      }
    }
    // the library idle is a broad guard stance: bring the feet together unless a blade is out
    if (!ready) { for (const i of LEGS) T.q[i].slerp(QID, G.mode==='title'?.94:.75); T.stick = 1; }
  } else if (LOOPS[a]) { sample(m, LOOPS[a], t, T); for (const i of LEGS) T.q[i].slerp(QID, 0.5); T.stick = 1; }
  else if (a === 'jump') { sample(m, 'jump', 0.05 + t * 1.5, T); air = true; }
  else if (a === 'fall') { sample(m, 'air', t, T); air = true; }
  else if (a === 'land') { sample(m, 'land', 0.03 + t * 1.25, T); }
  else if (a === 'hit') sample(m, 'hit', t, T);
  else if (a === 'death') sample(m, 'death', t * 1.15, T);
  else if (a === 'rise') sample(m, 'death', Math.max(0, 0.95 - t) * 1.15, T);      // helped up: the way down, backwards
  else if (a === 'swim') {
    sample(m, 'tread', t, T); const w = smooth(0.12, 0.6, h.moveAmt);
    sk.swimT += dt * (0.75 + move01 * 0.7);
    if (w > 0.002) { sample(m, 'swim', sk.swimT, _t2); mixPose(T, _t2, w); }
    T.hy += (C.SWIM_DEPTH - 0.2) / (sk.hipH * sk.scale * (sk.stature || 1)) + 0.03; air = true;   // the clips have the water line at the root, the controller at chest height
  } else {                                                                     // glide, climb, dash, plunge, wave, anything new
    proc = true; carryPose(h, ch, T);
    if (a === 'ride') {
      // Clear the rounded flank by turning the knees outward. Keep the
      // thigh axes fixed so both knees stay planted against the saddle.
      T.q[LUL].multiply(_q1.setFromAxisAngle(Y, -0.32));
      T.q[RUL].multiply(_q1.setFromAxisAngle(Y, 0.32));
      T.q[LLL].setFromAxisAngle(X, ch[KL] * 0.88);
      T.q[RLL].setFromAxisAngle(X, ch[KR] * 0.88);
    }
    air = a === 'launch' || a === 'glide' || a === 'climb' || a === 'plunge' || a === 'dash' || a === 'sit' || a === 'rest' || a === 'ride' || a === 'hang' || a === 'vault' || a === 'pull'; T.stick = air ? 0 : 1;
    if (a === 'ride' || a === 'sit') T.hy *= h.hipY / (sk.hipH * sk.scale * (sk.stature || 1));     // the seat is a height in metres: longer legs must not lift the hips off it
    hold = armed ? 1 : 0;
  }
  if (a !== 'walk' && a !== 'run' && a !== 'sprint') sk.gaitAge += dt;
  if (a !== 'idle') sk.altW = 0;

  const left = wt === 'bow';
  sk.hold = hold;
  if (h.heldArms && !proc) { carryArm(ch, true, T); carryArm(ch, false, T); }   // carry/: both arms around what is held (TEAMS.md)
  fk(sk, T);
  if (hold && proc) { weaponWorld(ch, left, sk.dirQ); aimWeapon(sk, T, left, sk.dirQ); }   // keyed attacks; everything else is arranged by hold/ after blending
  if (proc) { solveFeet(sk, T, air); }
}

/** Per-frame update, called at the end of player.js updateHumanoid. */
function updateSkin(sk, dt, move01) {
  const h = sk.h;
  // --- a new animation started: remember what is on screen and blend away from it
  if (sk.seq !== h.animSeq) {
    const was = sk.anim, atk = sk.wasAtk;
    sk.seq = h.animSeq; sk.anim = h.anim; sk.wasAtk = !!h.atk; sk.t = 0;
    // Both clips already blend on the live stride clock. Preserve any
    // entry blend in progress instead of freezing a step on Shift changes.
    const changingPace = (was === 'run' && h.anim === 'sprint') || (was === 'sprint' && h.anim === 'run');
    if (!changingPace) {
      copyPose(sk.from, CALM[was] && (CALM[h.anim] || h.turnSteps) ? sk.plain : sk.out); sk.bt = 0;                      // what is laid on top (glances, gestures) goes on by itself: blending from it would count it twice
      sk.bd = h.blendT === h.blendDur ? 0 : h.atk ? (atk ? 0.09 : 0.07) : h.anim === 'idle' ? (atk ? 0.34 : 0.24) : h.anim === 'fall' ? 0.28 : h.anim === 'hit' ? 0.05 : atk ? 0.2 : Math.max(0.1, h.blendDur);
    }
    if (h.anim === 'hit') sk.flash = 1;
    if (was === 'death' && h.anim === 'idle') sk.bd = 0.5;
  } else sk.t += dt * (h.atk ? 1 : h.animSpeed || 1);
  evaluate(sk, dt, move01);
  const O = sk.out; copyPose(O, sk.target);
  if (sk.bt < sk.bd) { sk.bt += dt; const u = clamp01(sk.bt / sk.bd); copyPose(_t3, O); copyPose(O, sk.from); mixPose(O, _t3, u * u * (3 - 2 * u)); }
  copyPose(sk.plain, O);
  personaPose(sk, O, dt, move01);                                                   // each hero's own walk, idle moments, emotes (look/personality.js)
  if (h.carryBody) h.carryBody(sk, O, dt);                                          // carry/hands.js: bending and leaning with a load

  const support = balance(sk, O, dt, move01);
  // --- soles on the ground: never below it, and carried poses are pressed down onto it
  fk(sk, O);
  const planted = PLANTED[h.anim] || h.atk, lo = soleHeight(sk);
  sk.plant = damp(sk.plant, planted ? 1 : 0, planted ? 40 : 14, dt);
  if (sk.plant > 0.01) { const dy = (lo < 0 ? -lo : -lo * O.stick) * sk.plant; O.hy += dy / sk.hipH; for (let i = 0; i < NB; i++) sk.wp[i].y += dy; if (O.stick > 0.02) { sk.steps = turnSteps(sk, dt); plantFeet(sk, O, O.stick * sk.plant); } }
  if (support && sk.plant > 0.01) {
    if (O.stick > 0.02) fk(sk, O);
    groundFeet(sk, O, dt, support, limbIK);
  }
  arms(sk, O, dt, h.atk && h.anim !== 'skill' && !(h.anim === 'ult' && ownType(h) !== 'bow') ? actionData(sk.id, h.anim, h.wtype) : false);
  if(h.anim==='climb'&&!h.carryHands){
    // Keep a stable bend plane even at the end of a reach. The opposite
    // foot unweights while a hand advances. Plant toes, not the ankle joint.
    const k=smooth(0,.24,sk.t),phase=h.phase||0;
    const wall=clamp(.38/(sk.scale*(sk.stature||1)*Math.sqrt(sk.build||1)),.29,.53);
    O.hz=lerp(O.hz,-.041,k);
    fk(sk,O);
    for(const side of [1,-1]){
      const step=side*Math.sin(phase),release=side*Math.cos(phase);
      const arm=side>0?LUA:RUA,leg=side>0?LUL:RUL;
      const hand=arm+2,foot=leg+2;
      _v5.set(side*(.209-.022*step),sk.wp[arm].y+.16+.132*step,wall-.031-.085*Math.max(0,release));
      limbIK(sk,O,arm,_v5,k,null,_ahead.set(side*.64,-.94,-.31));
      // Fingers along the wall, palm facing it, with a small outward cant.
      euler(_q1,-HALF_PI,0,side*1.415,'ZXY');
      _q2.copy(sk.wq[arm+1]).invert().multiply(_q1);
      O.q[hand].slerp(_q2,k);
      _v5.set(side*(.137-.021*step),sk.wp[leg].y-.607-.11*step,wall-.172-.076*Math.max(0,-release));
      limbIK(sk,O,leg,_v5,k,null,_ahead.set(side*.91,.18,.53));
      euler(_q1,.24,-side*.14,0);
      _q2.copy(sk.wq[leg+1]).invert().multiply(_q1);
      O.q[foot].slerp(_q2,k);
    }
  }
  if(h.onStrap&&!h.gest&&!h.atk){
    const u=sk.t,rock=.088*Math.sin(3.45*u);
    for(const side of [1,-1]){
      const i=side>0?LUA:RUA;
      O.q[i-1].identity();
      euler(O.q[i],0,-side*.12,-side*.16+rock);
      euler(O.q[i+1],0,-side*.136,side*.09+rock*.38);
      O.q[i+2].identity();
    }
  }
  if (h.carryHands) h.carryHands(sk, O, dt);                                        // carry/hands.js: palms on what is carried
  if (h.gestureHands) h.gestureHands(sk, O, dt);                                    // gestures/: things in the hands, and gestures
  if (h.gest || (sk._settle && sk._settle.on)) settle(sk, O, dt, h.gest, !!h.atk);      // no arm turns faster than an arm can, also when it is broken off

  // This view is strictly for fitting clothes. Never persist a preview pose.
  if(G.mode==='title'&&h.inspectPose){
    for(const q of O.q)q.identity();
    sk.wp[0].set(0,sk.hipH,0);
  }
  // --- write the skeleton
  const s = sk.v0 ? -1 : 1, N = sk.nodes;
  for (let i = 0; i < NB; i++) { const q = O.q[i]; N[i].quaternion.set(q.x * s, q.y, q.z * s, q.w); }
  if (sk.slouch) {
    // Pose data is written afresh above. Share the curve across the spine
    // and lift the chin slightly so the eyes still meet the viewer.
    N[1].rotateX(sk.slouch*.55); N[2].rotateX(sk.slouch*.45);
    N[4].rotateX(-sk.slouch*.58);
  }
  const p0 = sk.wp[0]; N[0].position.set(p0.x * s, p0.y, p0.z * s);
  hands(sk, O, dt);
  greeting(sk);
  if(G.mode==='title'&&h.inspectPose){
    for(const f of sk.fingers)f.node.quaternion.identity();
    if(h.inspectPose==='hand')N[LHA].rotation.set(-Math.PI/2,0,0);
  }
  sk.group.rotation.copy(h.rig.rotation); sk.group.scale.copy(h.rig.scale).multiplyScalar(sk.stature || 1);
  const build = sk.build || 1;
  sk.group.scale.x *= build;
  sk.group.scale.z *= Math.sqrt(build);
  // Counter-scale at the neck to preserve facial proportions.
  const chest = sk.bones.chest, neck = sk.bones.neck;
  if (chest && neck) {
    sk.restChest ??= chest.scale.clone();
    sk.restNeck ??= neck.scale.clone();
    const depth = sk.chestSize || 1, width = Math.sqrt(depth) * (sk.shoulderWidth || 1);
    chest.scale.copy(sk.restChest);
    chest.scale.x *= width; chest.scale.z *= depth;
    neck.scale.copy(sk.restNeck).multiplyScalar(sk.headSize || 1);
    neck.scale.x /= width * build; neck.scale.z /= depth * Math.sqrt(build);
  }
  h.handR.quaternion.copy(h.wtype === 'bow' ? QID : O.wr); h.handL.quaternion.copy(h.wtype === 'bow' ? O.wr : QID);
  sk.mounts.backMount.visible = h.wtype === 'sword' || (h.anim !== 'glide' && h.anim !== 'swim');   // a long bow or glaive on the back would pierce the Windkite
  sk.bodyMount.position.copy(h.body.position); sk.bodyMount.quaternion.copy(h.body.quaternion);
  if (h.kite && h.kite.visible) placeKite(sk, h);

  // --- face
  const x = sk.vrm.expressionManager;
  if (x) {
    const F = sk.face;
    personaFace(sk, F, dt);                                                          // moods, winks, sleepy lids and comic touches
    for (const k in F) x.setValue(k, F[k] < 0.01 ? 0 : F[k]);
    if(G.mode==='title'&&h.titleSelected&&(h.inspectPose||G.sys.titlepick?.editing())){
      x.setValue('blink',0);
      sk.bones.leftEye.quaternion.identity();sk.bones.rightEye.quaternion.identity();
    }
  }
  // --- hit flash (rim light pushed over the whole figure for a moment)
  if (sk.flash > 0 || sk.flashOn) {
    sk.flash = Math.max(0, sk.flash - dt * 6); const f = sk.flash * 0.55; sk.flashOn = sk.flash > 0;
    for (let i = 0; i < sk.mtoon.length; i++) { const e = sk.mtoon[i]; if (sk.flashOn) { e.mat.parametricRimLiftFactor = 1; e.mat.parametricRimColorFactor.setRGB(e.rim.r + f, e.rim.g + f * 0.75, e.rim.b + f * 0.7); } else { e.mat.parametricRimLiftFactor = e.lift; e.mat.parametricRimColorFactor.copy(e.rim); } }
  }
  // --- cloth and hair: settle at once after a teleport or a switch instead of whipping across the map
  h.root.updateWorldMatrix(true, false); _v1.setFromMatrixPosition(h.root.matrixWorld);
  if (sk.light) sk.light.update(_v1.x, _v1.y, _v1.z, dt);
  const jump = _v1.distanceToSquared(sk.lastPos) > 6.25 || !sk.shown; sk.lastPos.copy(_v1); sk.shown = true;
  sk.vrm.update(Math.min(dt, 1 / 30));
  if (jump && sk.vrm.springBoneManager) sk.vrm.springBoneManager.reset();
}

/** _v3 = point the hand closes around, _qb = weapon orientation (both body space, model units). */
function gripPoint(sk, p, left) {
  const hi = left ? LHA : RHA;
  _v3.copy(left ? sk.palmL : sk.palmR).applyQuaternion(sk.wq[hi]).add(sk.wp[hi]);
  _qb.copy(sk.wq[hi]).multiply(sk.gripQ).multiply(p.wr);
}
/** The hand bar of the Windkite sits in both fists and pitches with the body. */
function placeKite(sk, h) {
  gripPoint(sk, sk.out, true); _v5.copy(_v3); gripPoint(sk, sk.out, false); _v5.add(_v3).multiplyScalar(0.5 * sk.scale); _v5.y += sk.footLift;
  h.kite.position.copy(_v5); h.kite.quaternion.copy(QID).slerp(h.body.quaternion, 0.5);
}

// Built-in human bodies are generated locally. Only motion clips are fetched.
async function buildSkin(id, h, set) {
  const mv = await moves();
  const model = { ...h.model, frame: h.model.frame || set.frame || (id === 'niv' || id === 'maren' ? 'female' : 'male') };
  const vrm = humanRig(BONES, PARENT, model, !!set.small);
  const hum = vrm.humanoid, v0 = false, s = 1;
  const sk = {
    id, h, vrm, v0, set, moves: mv, model, nativeHuman:true,
    group: new THREE.Group(), scale: 1,
    /** name -> { mats: [MToonMaterial…], mesh } for every material of the body */
    materials: {},
    /** attach groups: metre-scaled, axes = figure axes in the T-pose (+Z front, +Y up, +X its left) */
    attach: {},
    bones: {},                                                                 // VRM bone name -> raw bone (Object3D)
    nodes: [], fingers: [], rest: [], wq: [], wp: [], from: makePose(), target: makePose(), out: makePose(), plain: makePose(),
    seq: -1, anim: '', wasAtk: false, t: 0, bt: 1, bd: 0, plant: 1, hold: 0, gRun: 0, gSprint: 0, gaitAge: 9, altW: 0, swimT: 0, leftOn: 0, drawW: 0, flash: 0, flashOn: false,
    face: { happy: 0, sad: 0, angry: 0, aa: 0, blink: 0 }, dirQ: new THREE.Quaternion(), lastPos: new THREE.Vector3(1e6, 0, 0), shown: false, mtoon: [], cycle: null, heel: [0, 0], footY: [0, 0],
    string: null, arrow: null,
    canvas(name) { return materialCanvas(sk, name); },
    tint(name, ramp, amount, only) { tintMaterial(sk, name, ramp, amount, only); },
    hide(name, on) { for (const k in sk.materials) if (matches(k, name)) for (const m of sk.materials[k].mats) m.visible = on === false; },
    update(dt, move01) {
      try { updateSkin(sk, dt, move01); } catch (err) { console.error('[anime] ' + id + ' went back to the built-in figure:', err); takeOff(h, sk); }
    },
  };
  for (let i = 0; i < NB; i++) {
    const n = hum.getNormalizedBoneNode(BONES[i]); if (!n) throw new Error(set.file + ' has no bone ' + BONES[i]);
    sk.nodes.push(n); sk.rest.push(new THREE.Vector3(n.position.x * s, n.position.y, n.position.z * s)); sk.wq.push(new THREE.Quaternion()); sk.wp.push(new THREE.Vector3());
  }
  for (const [n, right, f, j] of FINGERS) { const node = hum.getNormalizedBoneNode(n); if (node) sk.fingers.push({ node, right: !!right, f, j }); }
  for (const b in hum.humanBones) if (hum.humanBones[b]) sk.bones[b] = hum.getRawBoneNode(b);



  // --- size: soles on the floor, top of the hair at the hero's height
  const box = new THREE.Box3(), b1 = new THREE.Box3();
  vrm.scene.traverse((o) => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); b1.copy(o.geometry.boundingBox); box.union(b1); o.frustumCulled = false; });
  const headUp = (set.head - 1) * (box.max.y - fkRestY(sk, HEAD)), tall = box.max.y - box.min.y + headUp;
  sk.scale = h.height / tall; sk.footLift = -box.min.y * sk.scale;
  sk.hipH = sk.rest[0].y; fk(sk, sk.out); sk.ankleY = sk.wp[LFO].y; sk.toeY = sk.wp[LTO].y; sk.armLen = sk.rest[LLA].length() + sk.rest[LHA].length();
  sk.refitGait = refitGait;
  vrm.scene.scale.setScalar(sk.scale); vrm.scene.position.y = sk.footLift;
  sk.group.name = 'human:' + id; sk.group.add(vrm.scene);
  if (sk.bones.head && set.head !== 1) sk.bones.head.scale.setScalar(set.head);

  // --- attach points, measured in the T-pose
  sk.group.updateMatrixWorld(true);
  const at = (name, bone) => { const g = new THREE.Group(); g.name = 'attach:' + name; const b = sk.bones[bone]; _m1.copy(b.matrixWorld).invert().decompose(_v1, g.quaternion, g.scale); b.add(g); sk.attach[name] = g; return g; };
  at('head', 'head'); at('neck', 'neck'); at('chest', sk.bones.upperChest ? 'upperChest' : 'chest'); at('spine', 'spine'); at('hips', 'hips'); at('handL', 'leftHand'); at('handR', 'rightHand');
  at('foreL', 'leftLowerArm'); at('foreR', 'rightLowerArm'); at('upperL', 'leftUpperArm'); at('upperR', 'rightUpperArm'); at('legL', 'leftUpperLeg'); at('legR', 'rightUpperLeg'); at('shinL', 'leftLowerLeg'); at('shinR', 'rightLowerLeg'); at('footL', 'leftFoot'); at('footR', 'rightFoot');

  // --- materials by name
  vrm.scene.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      const n = m.name.replace(/ \(Outline\)$/, ''), e = sk.materials[n] || (sk.materials[n] = { mats: [], mesh: o });
      if (e.mats.indexOf(m) < 0) e.mats.push(m);
      if (m.isMToonMaterial && !m.isOutline && m.parametricRimColorFactor) sk.mtoon.push({ mat: m, rim: m.parametricRimColorFactor.clone(), lift: m.parametricRimLiftFactor });
    }
    if (!/Eye|Brow|Mouth/.test(o.material.name || '')) o.castShadow = true;
  });
  sk.humanMesh = sk.materials['Aglit cloth'].mesh;
  refitGait(sk);
  for (const fn of _costumes) await runCostume(fn, sk);

  // --- where the weapon, the Windkite and the lantern go
  const inv = 1 / sk.scale, u = h.height / 1.6;
  sk.palmL = new THREE.Vector3(0.072 * u * inv, -0.026 * u * inv, 0.006 * inv); sk.palmR = new THREE.Vector3(-0.072 * u * inv, -0.026 * u * inv, 0.006 * inv);
  sk.gripL = new THREE.Group(); sk.gripR = new THREE.Group(); sk.gripL.position.copy(sk.palmL).multiplyScalar(sk.scale); sk.gripR.position.copy(sk.palmR).multiplyScalar(sk.scale);
  sk.attach.handL.add(sk.gripL); sk.attach.handR.add(sk.gripR);
  sk.mounts = { handL: new THREE.Group(), handR: new THREE.Group(), backMount: new THREE.Group(), focusMount: new THREE.Group() };
  sk.gripL.add(sk.mounts.handL); sk.gripR.add(sk.mounts.handR);
  sk.mounts.backMount.position.set(0, 0.02 * u, -0.15 * u); sk.attach.chest.add(sk.mounts.backMount);
  sk.bodyMount = new THREE.Group(); sk.group.add(sk.bodyMount); sk.bodyMount.add(sk.mounts.focusMount);
  gripFor(sk, h);
  sk.light = lightFigure(sk.group); for (const e of sk.mtoon) e.rim.setRGB(0, 0, 0);   // the rim now comes from the sun; the hit flash still adds to it
  return sk;
}
/**
 * Other proportions on the same base, for example a child: shape = { hips: [x, y, z], leftUpperLeg: … } stretches the flesh around each
 * bone (figure axes, 1 = as it was; 'UpperLeg' alone means both sides). The mesh, the skeleton and the pose solver all move together, so
 * nothing shears when a joint bends. Fingers follow the hand; the head's size is set.head, and its form may be changed by
 * shape.face(p, eye): moves the point p (metres, figure axes; eye = the middle of the left iris). The face's expressions follow.
 * Runs in the T-pose, before anything is measured.
 */
function reshape(sk, shape) {
  const scene = sk.vrm.scene, names = new Map(), W0 = new Map(), W1 = new Map(), S = new Map(), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(), d = new THREE.Vector3();
  for (const n in sk.bones) names.set(sk.bones[n], n); scene.updateMatrixWorld(true);
  const pick = (n) => { const a = shape[n] || shape[n.replace(/^(left|right)/, '')]; return a ? new THREE.Vector3(...a) : null; };
  const walk = (o, par) => {
    const n = names.get(o), was = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); W0.set(o, was);
    S.set(o, n === 'head' ? one : (n && pick(n)) || (par ? S.get(par) : one));
    W1.set(o, par ? was.clone().sub(W0.get(par)).multiply(S.get(par)).add(W1.get(par)) : was.clone()); for (const c of o.children) if (c.isBone || names.has(c)) walk(c, o);
  };
  const hips = sk.bones.hips; walk(hips, null);
  const foot = sk.bones.leftFoot; let sole = Infinity; const pos = new Set(), skel = new Set(), meshes = []; scene.traverse((o) => { if (o.isSkinnedMesh) { meshes.push(o); o.geometry.computeBoundingBox(); sole = Math.min(sole, o.geometry.boundingBox.min.y); } });
  const lift = sole - (W1.get(foot).y - (W0.get(foot).y - sole) * S.get(foot).y); for (const p of W1.values()) p.y += lift;                 // still standing on the floor
  let eye = null; scene.traverse((o) => {                                       // the middle of the left iris
    if (eye || !o.isSkinnedMesh || ![].concat(o.material).some((q) => /EyeIris/.test(q.name))) return; const P = o.geometry.attributes.position, c = new THREE.Box3(), M = new THREE.Matrix4().multiplyMatrices(o.skeleton.bones[0].matrixWorld, o.skeleton.boneInverses[0]).multiply(o.bindMatrix);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); if (v.x > 0) c.expandByPoint(v); } if (!c.isEmpty()) eye = c.getCenter(new THREE.Vector3());
  });
  const warp = shape.face && eye ? (p) => { shape.face(p, eye); return p; } : null, head = sk.bones.head, u = new THREE.Vector3(), t = new THREE.Vector3();
  // the flesh: every vertex goes where its bones take it
  for (const m of meshes) {
    const g = m.geometry, P = g.attributes.position, B = m.skeleton.bones, si = g.attributes.skinIndex, sw = g.attributes.skinWeight; if (pos.has(P)) continue; pos.add(P);
    const to = new THREE.Matrix4().multiplyMatrices(B[0].matrixWorld, m.skeleton.boneInverses[0]).multiply(m.bindMatrix), back = to.clone().invert(), M = g.morphAttributes.position || [];
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(to); d.set(0, 0, 0); let w = 0;
      if (warp) {
        let k = 0; for (let j = 0; j < 4; j++) { let b = B[si.getComponent(i, j)]; while (b && b !== head) b = b.parent; if (b) k += sw.getComponent(i, j); }
        if (k > 0) { u.copy(v); warp(v); for (const q of M) { t.fromBufferAttribute(q, i); if (t.lengthSq() < 1e-14) continue; t.add(d.fromBufferAttribute(P, i)).applyMatrix4(to); warp(t).applyMatrix4(back).sub(d.copy(v).applyMatrix4(back)); q.setXYZ(i, t.x, t.y, t.z); } v.sub(u).multiplyScalar(k).add(u); d.set(0, 0, 0); }
      }
      for (let j = 0; j < 4; j++) { const k = sw.getComponent(i, j), b = B[si.getComponent(i, j)]; if (!k || !W1.has(b)) continue; const s = S.get(b), a = W0.get(b), c = W1.get(b); d.x += k * (c.x + (v.x - a.x) * s.x); d.y += k * (c.y + (v.y - a.y) * s.y); d.z += k * (c.z + (v.z - a.z) * s.z); w += k; }
      if (w > 0) { d.multiplyScalar(1 / w).applyMatrix4(back); P.setXYZ(i, d.x, d.y, d.z); }
    }
    P.needsUpdate = true; for (const q of M) q.needsUpdate = true;
  }
  // the skeleton, and the rest pose the mesh is bound to
  const rest = new Map(); for (const m of meshes) if (!skel.has(m.skeleton)) { skel.add(m.skeleton); rest.set(m.skeleton, new THREE.Matrix4().multiplyMatrices(m.skeleton.bones[0].matrixWorld, m.skeleton.boneInverses[0])); }
  const put = (o) => { o.position.copy(W1.get(o)).applyMatrix4(_m1.copy(o.parent.matrixWorld).invert()); o.updateMatrix(); o.updateMatrixWorld(true); for (const c of o.children) if (W1.has(c)) put(c); }; put(hips);
  for (const [k, M] of rest) for (let i = 0; i < k.bones.length; i++) k.boneInverses[i].copy(k.bones[i].matrixWorld).invert().multiply(M);
  // the solver's own copy
  const s = sk.v0 ? -1 : 1; for (let i = 0; i < NB; i++) { const b = W1.get(sk.bones[BONES[i]]), k = PARENT[i]; if (k < 0) { sk.rest[i].y += b.y - W0.get(sk.bones[BONES[i]]).y; } else sk.rest[i].subVectors(b, W1.get(sk.bones[BONES[k]])); sk.nodes[i].position.set(sk.rest[i].x * s, sk.rest[i].y, sk.rest[i].z * s); }
}
function fkRestY(sk, i) { let y = 0; for (let k = i; k >= 0; k = PARENT[k]) y += sk.rest[k].y; return y; }
/** The hand, the grip in it and the string for the weapon that is there now: when a body is made, copied or handed another weapon (player.js rearm). */
function gripFor(sk, h) {
  const bow = h.wtype === 'bow', tilt = bow ? 0 : 0.22, c = Math.cos(tilt), n = Math.sin(tilt), w = h.weapon;
  if (bow) _m1.makeBasis(Y, Z, X); else _m1.makeBasis(_v1.set(-c, 0, -n), _v2.set(-n, 0, c), Y);
  sk.gripQ = new THREE.Quaternion().setFromRotationMatrix(_m1); sk.gripAxis = new THREE.Vector3(0, 1, 0).applyQuaternion(sk.gripQ);      // new ones: copies of a body share the old
  sk.gripL.quaternion.copy(bow ? sk.gripQ : QID); sk.gripR.quaternion.copy(bow ? QID : sk.gripQ);
  sk.string = sk.arrow = null; sk.drawW = 0; sk.leftOn = 0;
  if (bow && w) { if (w.string) { sk.string = w.string; sk.arrow = w.string.children[0]; } else { addBowString(sk, h); w.string = sk.string; } sk.string.visible = false; }
}
function addBowString(sk, h) {
  const R = 0.72 * h.k, ty = R * Math.sin(0.92), tz = R * Math.cos(0.92) - R, glow = (h.model.weapon && h.model.weapon.glow) || '#ffffff';
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, ty, tz, 0, 0, tz, 0, -ty, tz]), 3));
  sk.string = new THREE.Line(g, new THREE.LineBasicMaterial({ color: glow })); sk.string.visible = false; sk.string.frustumCulled = false; sk.string.userData.noOutline = true;
  sk.arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.007 * h.k, 0.007 * h.k, 0.8 * h.k, 5), new THREE.MeshBasicMaterial({ color: glow })); sk.arrow.rotation.x = HALF_PI; sk.arrow.userData.noOutline = true;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.024 * h.k, 0.09 * h.k, 5), sk.arrow.material); tip.position.y = 0.43 * h.k; sk.arrow.add(tip);
  sk.string.add(sk.arrow); h.weapon.obj.add(sk.string);
}

/** Replace the visible body of the Humanoid with the loaded one. */
function wear(h, sk) {
  const w = h.weapon, M = sk.mounts; gripFor(sk, h);                            // it may have changed while the body was loading
  sk.old = { headPos: h.headPos, kiteParent: h.kite && h.kite.parent, kitePos: h.kite && h.kite.position.clone(), mounts: {} };
  for (const k in M) { const old = h[k]; sk.old.mounts[k] = old; if (w && w.obj.parent === old) M[k].add(w.obj); if (k === 'focusMount') M[k].position.copy(old.position); h[k] = M[k]; }
  if (h.kite) sk.group.add(h.kite);
  // The native outfit has no lantern. Keep it on the hidden source rig.
  h.rig.visible = false;
  h.root.add(sk.group);
  h.headPos = (out) => { const b = sk.attach.head; b.updateWorldMatrix(true, false); _v1.set(0, 0.09 * h.k, 0).applyMatrix4(b.matrixWorld); out.x = _v1.x; out.y = _v1.y; out.z = _v1.z; return out; };
  h.skin = sk; h.vrm = sk.vrm;
  copyPose(sk.out, sk.target); sk.seq = -1; h.blendT = h.blendDur;              // no blend from the T-pose: the first shown frame is a real pose
  if (h.stand) h.stand.leave(sk);
  updateSkin(sk, 1 / 60, 0);
  h.rig.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); // frees the GPU copy only; it would be uploaded again if ever shown
}

/** Back to the code-built figure (only after an unexpected error). */
function takeOff(h, sk) {
  const w = h.weapon, o = sk.old; h.skin = null; h.vrm = null; h.cycleM = 0;
  for (const k in o.mounts) { if (w && w.obj.parent === sk.mounts[k]) o.mounts[k].add(w.obj); h[k] = o.mounts[k]; }
  if (h.kite) { o.kiteParent.add(h.kite); h.kite.position.copy(o.kitePos); h.kite.quaternion.identity(); }
  if (sk.attach.lantern) { o.lampParent.add(sk.attach.lantern); sk.attach.lantern.position.copy(o.lampPos); }
  h.headPos = o.headPos; h.rig.visible = true; h.root.remove(sk.group);
  sk.dispose?.();
}

// Only for independently parsed villagers. Record the meshes left after
// baking, before wear() can attach props or equipment from other owners.
function ownVillagerBody(sk) {
  const owned = new Set(), canvases = new Set();
  for (const [name, { mesh, mats, canvas }] of Object.entries(sk.materials)) {
    if (canvas?.canvas) canvases.add(canvas.canvas);
    if (name === 'costume' && sk.releaseBaked) continue; // separate atlas and LOD lifetime
    owned.add(mesh.geometry);
    if (mesh.skeleton) owned.add(mesh.skeleton);
    for (const m of mats) {
      owned.add(m);
      // pictures() shares the decoded source, but gives each parse its own
      // texture objects. Never close or resize the source here.
      for (const key of ['map', 'shadeMultiplyTexture', 'normalMap', 'matcapTexture', 'emissiveMap', 'rimMultiplyTexture', 'shadingShiftTexture', 'outlineWidthMultiplyTexture', 'uvAnimationMaskTexture']) {
        if (m[key]?.isTexture && !sk.nativeHuman) owned.add(m[key]);
      }
    }
  }
  sk.dispose = () => {
    sk.releaseBaked?.();
    for (const resource of owned) resource.dispose();
    for (const image of canvases) image.width = image.height = 0;
    owned.clear(); canvases.clear();
  };
}

// =============================================================================
// 4. MATERIAL HELPERS (for this file's base colours and for costume work)
// =============================================================================
const matches = (name, q) => (q instanceof RegExp ? q.test(name) : name === q || name.indexOf(q) >= 0);
/** Editable copy of a material's texture: { canvas, ctx, w, h, texture, commit(), reset() }. Call commit() after drawing; reset() brings the stock picture back. `name`: exact, part of it, or a RegExp. */
function materialCanvas(sk, name) {
  const key = Object.keys(sk.materials).find((k) => matches(k, name)); if (!key) return null;
  const e = sk.materials[key]; if (e.canvas) return e.canvas;
  const src = e.mats.find((m) => m.map); if (!src) return null;
  const img = src.map.image, cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv); const o = src.map;
  tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = o.flipY; tex.wrapS = o.wrapS; tex.wrapT = o.wrapT; tex.magFilter = o.magFilter; tex.minFilter = o.minFilter; tex.offset.copy(o.offset); tex.repeat.copy(o.repeat); tex.anisotropy = 4; tex.name = key + ' (canvas)';
  for (const m of e.mats) { if (m.map) m.map = tex; if (m.shadeMultiplyTexture) m.shadeMultiplyTexture = tex; m.needsUpdate = true; }
  return (e.canvas = { canvas: cv, ctx, w: cv.width, h: cv.height, texture: tex, commit() { tex.needsUpdate = true; }, reset() { ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(img, 0, 0); tex.needsUpdate = true; } });
}
/**
 * Recolour a texture by its brightness: ramp = [dark, mid, light] hex colours, amount 0..1. Painted detail survives.
 * only: optional (r, g, b) => bool picking the pixels to touch (0..255), e.g. COOL to recolour painted cloth but not the skin beside it.
 */
function tintMaterial(sk, name, ramp, amount = 1, only = null) {
  for (const key of Object.keys(sk.materials)) {
    if (!matches(key, name)) continue;
    const c = materialCanvas(sk, key); if (!c) continue;
    const id = c.ctx.getImageData(0, 0, c.w, c.h), d = id.data, R = ramp.map((x) => { const v = parseInt(x.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; });
    let lo = 255, hi = 0; const hist = new Uint32Array(256); let tot = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40 && (!only || only(d[i], d[i + 1], d[i + 2]))) { hist[(d[i] * 77 + d[i + 1] * 151 + d[i + 2] * 28) >> 8]++; tot++; }
    for (let i = 0, a = 0; i < 256; i++) { a += hist[i]; if (a > tot * 0.02) { lo = i; break; } } for (let i = 255, a = 0; i >= 0; i--) { a += hist[i]; if (a > tot * 0.02) { hi = i; break; } }
    const span = Math.max(60, hi - lo), mid = (hi + lo) / 2;
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3] || (only && !only(d[i], d[i + 1], d[i + 2]))) continue;
      const u = clamp01(0.5 + ((d[i] * 77 + d[i + 1] * 151 + d[i + 2] * 28) / 256 - mid) / span) * 2, a = u < 1 ? R[0] : R[1], b = u < 1 ? R[1] : R[2], f = u < 1 ? u : u - 1;
      for (let k = 0; k < 3; k++) d[i + k] = lerp(d[i + k], a[k] + (b[k] - a[k]) * f, amount);
    }
    c.ctx.putImageData(id, 0, 0); c.commit();
  }
}
const mixHex = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
export const COOL = (r, g, b) => b > r * 1.04 || g > r * 1.08;
// first-pass cloth colours, [dark, mid, light] per material; the finished costumes come from registerCostume
const CLOTH = {
  sorrel: [[/Tops/, ['#3a1524', '#d63a2c', '#ffd070']], [/AccessoryNeck/, ['#8a6a4a', '#fff1d6', '#ffffff']], [/Bottoms/, ['#1c1c2c', '#3a3a52', '#6a6a8a']], [/Shoes/, ['#33201f', '#7a4030', '#ffc83a']]],
  niv: [[/HAIR_03/, ['#1f2f5e', '#2a3f7a', '#5fb8f0']], [/Tops/, ['#2a3f7a', '#8cc6ee', '#f7fcff']], [/Shoes/, ['#1f2f5e', '#34508f', '#9fd8ff']]],
  tock: [[/Tops/, ['#35246a', '#7d55d2', '#fff3c4']], [/AccessoryNeck/, ['#1c7f78', '#3fd0c0', '#c8fff4']], [/Bottoms/, ['#2c2546', '#4a3f6a', '#7d6fae']], [/Shoes/, ['#241d30', '#4a3a58', '#ffe95e']]],
  maren: [[/Tops/, ['#1f5236', '#4fae6a', '#fbeed6']], [/AccessoryNeck/, ['#b8506e', '#ff8fb0', '#ffe0ea']], [/Bottoms/, ['#4a3423', '#7a5a3c', '#c9a274']], [/Shoes/, ['#33231a', '#5a3f2a', '#a37a4e']]],
};
/** First pass of our own colours: hair, brows, eyes, skin and cloth, so nobody ever sees the stock avatar. */
function baseColours(sk) {
  const m = sk.h.model, hair = m.hair, eye = m.eyes.color;
  const warm = parseInt(hair.color.slice(1, 3), 16) > parseInt(hair.color.slice(5), 16);
  sk.tint(/HairBack|_HAIR_0/, [mixHex(hair.shade, '#241f3d', 0.25), hair.color, warm ? mixHex(hair.color, '#ffd9a0', 0.32) : mixHex(hair.color, '#ffffff', 0.45)]);
  sk.tint(/EyeIris/, [mixHex(eye, '#1a1430', 0.72), eye, mixHex(eye, '#ffffff', 0.75)], 0.9);
  for (const [n, ramp, only] of CLOTH[sk.id] || []) sk.tint(n, ramp, 0.94, only);
  if (sk.id === 'sorrel') sk.hide(/HAIR_03/);                                     // the stock avatar's head gear
  const shade = new THREE.Color(hair.shade);
  for (const k in sk.materials) {
    const e = sk.materials[k];
    if (/HAIR/.test(k)) for (const mt of e.mats) { if (mt.color) mt.color.set('#ffffff'); if (mt.shadeColorFactor) mt.shadeColorFactor.set(hair.shade).lerp(new THREE.Color('#ffffff'), 0.4); }
    if (/FaceBrow/.test(k)) for (const mt of e.mats) { if (mt.color) mt.color.copy(shade); if (mt.shadeColorFactor) mt.shadeColorFactor.copy(shade); }
    if (/Face_00_SKIN|Body.*SKIN/.test(k)) for (const mt of e.mats) if (mt.color && mt.isMToonMaterial) { const c = new THREE.Color(m.skin); c.multiplyScalar(1 / Math.max(c.r, c.g, c.b)); mt.color.set('#ffffff').lerp(c, sk.id === 'maren' ? 0.8 : 0.3); }
  }
}

// =============================================================================
// 5. ENTRY POINT
// =============================================================================
const idle = () => new Promise((r) => setTimeout(r, 60));
/**
 * Upgrade a Humanoid made by buildHumanoid(model). Returns it at once, unchanged in use; the anime body appears when ready.
 * opts.npc: a story stand-in (own instance, not registered as the playable skin). opts.failed(err): called instead of the usual
 * warning when the body could not be made. opts.set.shape: other proportions on the same base (see reshape).
 */
export function createVrmHero(heroId, model, humanoid, opts) {
  const set = (opts && opts.set) || SETUP[heroId], npc = !!(opts && opts.npc), h = humanoid;   // set: townsfolk bring their own (villagers.js)
  if (!set || !h || h.skin) return h;
  h.skin = null; h.who = h.who || heroId;
  giveStand(h, { file: set.file, head: set.head });                            // shown until the body is ready
  // the line (line/line.js) decides when: nearest and in view first for townsfolk, the hero being played before everybody
  ask({ key: h, name: heroId, files: ['moves.bin'], order: (opts && opts.order) || (() => {
    if (!npc && !h.peerRequested && G.mode === 'title' && !document.body.classList.contains('op-on') && G.sys.titlepick) {
      return h.titleSelected ? -10000 : null;
    }
    // Hidden party members stay queued until selected or needed by a peer.
    if ((compactGraphics || G.sys.real) && !npc && !h.peerRequested && !h.root.visible && G.player?.heroId !== heroId) return null;
    if (npc && G.sys.real && !h.playable && !h.peerRequested && h.root.position.distanceToSquared(G.player.pos) > 70 ** 2) return null;
    return G.player && G.player.heroId === heroId ? -10000 : npc ? 10 : 45;
  }), work: async (late) => {
    if (h.skin || late()) return;
    const sk = await buildSkin(heroId, h, set);
    if (npc) ownVillagerBody(sk);
    const stale = () => late() || !!h.skin;
    let mounted = false;
    try {
      if (stale()) return;
      if (sk.undressed) throw new Error('costume failed: ' + (sk.undressed.message || sk.undressed));
      await ready(sk, stale);
      if (stale()) return;
      wear(h, sk);
      mounted = true;
    } finally {
      if (!mounted) {
        if (h.skin === sk) takeOff(h, sk); // first pose failed after attaching
        else if (sk.dispose) sk.dispose();
        else sk.releaseBaked?.();
      }
    }
    if (!npc) { _skins.set(heroId, sk); const l = _waiting.get(heroId); if (l) { _waiting.delete(heroId); l.forEach((f) => f(sk)); } }
  }, failed: (err, tries) => { console.warn('[anime] ' + heroId + ' could not get a body (try ' + tries + '), trying again:', err); if (opts && opts.failed) opts.failed(err); } });
  return h;
}
/** Shaders and textures up front, spread out, so that a new body does not make the picture hitch. */
async function ready(sk, stale) {
  await idle(); const r = G.three.renderer, cam = G.three.camera, scene = G.three.scene, seen = new Set(); if (!r || !cam || !scene) return;
  for (const k in sk.materials) for (const m of sk.materials[k].mats) for (const t of [m.map, m.normalMap, m.shadeMultiplyTexture, m.matcapTexture]) if (t && t.image && !seen.has(t.source)) {
    if (stale?.()) return;
    seen.add(t.source); r.initTexture(t); await new Promise((q) => setTimeout(q, 0));
  }
  if (stale?.()) return;
  if (r.compileAsync) { try { await Promise.race([r.compileAsync(sk.group, cam, scene), new Promise((q) => setTimeout(q, 3000))]); } catch (err) { /* it will compile on first use */ } }
}
useMaker({ buildSkin, ready });
/** For src/net/figure.js: other players' heroes are copies of these bodies, moved by the same code. */
export { updateSkin, wear, takeOff, gripFor };
export const bodyOf = (heroId) => ({ file: SETUP[heroId].file, head: SETUP[heroId].head });
