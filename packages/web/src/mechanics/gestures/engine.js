// =============================================================================
// gestures/engine.js - plays a movement of moves.js on any anime body: the player's hero, a friend's copy or a villager.
//   play(h, id, { mate, dur, quiet, rate, things }) -> true when it began       h: a Humanoid (player.js); it needs its anime body (h.skin)
//     rate: how fast (1);  things: [Object3D, …] shown instead of our own props, same place and axes (the fish really caught, that potion)
//   stop(h, fast)                       ends it: eased, or at once when fast
//   playing(h) -> id or ''              clear(h): takes everything away now
// The body is bent from look/personality.js (one call per frame, h.gesture), the hands are placed last of all, after the feet stand
// (h.gestureHands). Arms and fingers are solved by anime/hold/, nobody else's arithmetic is repeated here.
// Fishing (fishing/gear.js) reads h.gest.props[0].at.tip and sets h.gest.raw and h.gest.rate: keep these three.
// A thing is always drawn where the hand that carries it really is, so a hand can never miss it.
// =============================================================================
import * as THREE from 'three';

import { MOVES } from './moves.js';
import { make } from './props.js';
import { reach, PARENT, got } from '../../characters/hold/arm.js';
import { hands } from './fingers.js';
import { sound, note } from './sound.js';

const NB = 22, HIPS = 0, SPINE = 1, CHEST = 2, UCHEST = 3, NECK = 4, HEAD = 5, LSH = 6, LUA = 7, LHA = 9, RSH = 10, RUA = 11, RHA = 13, LUL = 14, LLL = 15, LFO = 16, RUL = 18, RLL = 19, RFO = 20;
const BONE = { hips: HIPS, spine: SPINE, chest: CHEST, neck: NECK, head: HEAD }, LEG = { L: LUL, R: RUL };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), ID = Q();
const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), ease = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t;
const _e = new THREE.Euler(), _q = Q(), _q1 = Q(), _q2 = Q(), _a = V(), _b = V(), _d = V(), _x = V(), _y = V(), _z = V(), _m = new THREE.Matrix4();
const LEGS_OK = { idle: 1, talk: 1 }, WALKS = { walk: 1, run: 1, sprint: 1 };

/** Body-space turns and places of every bone of a pose, in the body's own units. */
function fk(sk, O) {
  const W = sk.wq, P = sk.wp, R = sk.rest;
  W[0].copy(O.q[0]); P[0].set(R[0].x + O.hx * sk.hipH, O.hy * sk.hipH, R[0].z + O.hz * sk.hipH);
  for (let i = 1; i < NB; i++) { const k = PARENT[i]; W[i].copy(W[k]).multiply(O.q[i]); P[i].copy(R[i]).applyQuaternion(W[k]).add(P[k]); }
}
/** A turn from the way the thumb side points and the way the palm faces. */
function turnOf(up, palm, out) { _z.copy(up).normalize(); _y.copy(palm).addScaledVector(_z, -palm.dot(_z)).normalize().negate(); _x.crossVectors(_y, _z); return out.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }

// ---- the helpers a movement is written with ------------------------------------------------------------------------------------
function helpers(S) {
  const h = S.h, pool = []; let used = 0;
  const vec = () => pool[used++] || (pool.push(V()), used = pool.length, pool[used - 1]);
  const c = {
    t: 0, w: 0, dt: 0, F: null, go: 0, child: h.height * h.root.scale.y < 1.3, mate: null, st: {},
    _begin() { used = 0; },
    // --- body
    bend(bone, x, y = 0, z = 0) { if (bone === 'shoulders') { S.shrug += x * c.w; return; } _e.set(x * c.w, y * c.w, z * c.w, 'YXZ'); S.O.q[BONE[bone]].multiply(_q.setFromEuler(_e)); },
    bendLegs(x) { for (const i of [LUL, RUL]) { _q.setFromEuler(_e.set(x * c.w, 0, 0, 'XYZ')); S.O.q[i].premultiply(_q); } },
    low(v) { S.O.hy = lerp(S.O.hy, v, c.w); S.O.stick = lerp(S.O.stick, 0, c.w); S.low = true; },
    jump(v) { S.O.hy += v * S.u / S.sk.hipH * c.w; S.O.stick *= 1 - c.w; },
    shift(x, z) { S.O.hx += x * S.u / S.sk.hipH * c.w; S.O.hz += z * S.u / S.sk.hipH * c.w; },
    spin(a) { a = Math.atan2(Math.sin(a), Math.cos(a)); S.O.q[HIPS].premultiply(_q.setFromAxisAngle(_a.set(0, 1, 0), a * c.w)); S.spin = a * c.w; },
    lie(k) { _q.setFromAxisAngle(_a.set(0, 0, 1), Math.PI / 2 * k); S.O.q[HIPS].slerp(_q, c.w); },
    tap(side, hz) { S.O.q[side === 'L' ? LFO : RFO].multiply(_q.setFromAxisAngle(_a.set(1, 0, 0), -0.22 * Math.max(0, Math.sin(c.t * hz * Math.PI * 2)) * c.w)); },
    /** Hip and knee by hand: hip forward, knee closed, both turned to the side by `side`. */
    fold(n, hip, knee, side = 0) { const i = LEG[n]; S.O.q[i].slerp(_q.setFromEuler(_e.set(-hip, 0, side, 'ZXY')), c.w); S.O.q[i + 1].slerp(_q.setFromAxisAngle(_a.set(1, 0, 0), knee), c.w); S.O.q[i + 2].slerp(_q.setFromAxisAngle(_a.set(1, 0, 0), 0.5), c.w); },
    kneel(gap) { for (const [n, s] of [['L', 1], ['R', -1]]) { const i = LEG[n]; S.O.q[i].slerp(_q.setFromEuler(_e.set(-1.42, s * gap, 0, 'YXZ')), c.w); S.O.q[i + 1].slerp(_q.setFromAxisAngle(_a.set(1, 0, 0), 2.72), c.w); S.O.q[i + 2].slerp(_q.setFromAxisAngle(_a.set(1, 0, 0), 0.95), c.w); S.O.q[i + 3].slerp(ID, c.w); } },
    foot(n, x, y, z, knee, out = 0, flex = 0) { const f = S.feet[n]; f.on = true; f.p.set(x, y, z); f.k.fromArray(knee).normalize(); f.out = out; f.flex = flex; },
    // --- places, in body space
    at(name, x = 0, y = 0, z = 0) {
      const v = vec().set(x, y, z).multiplyScalar(S.u), W = S.sk.wq, P = S.sk.wp;
      if (name === 'ground') return v;
      if (name === 'mouth' || name === 'eyes' || name === 'crown') { const f = S.face; v.x += f.x; v.y += name === 'mouth' ? f.mouthY : name === 'eyes' ? f.eyeY : f.crownY; v.z += name === 'crown' ? 0 : name === 'mouth' ? f.mouthZ : f.eyeZ; return v.applyQuaternion(W[HEAD]).add(P[HEAD]); }
      if (name === 'chest') return v.applyQuaternion(W[UCHEST]).add(_a.addVectors(P[LUA], P[RUA]).multiplyScalar(0.5));
      if (name === 'belly') return v.applyQuaternion(W[SPINE]).add(P[CHEST]);
      if (name === 'hips') return v.applyQuaternion(W[HIPS]).add(P[HIPS]);
      if (name === 'upperL' || name === 'upperR') { const i = name === 'upperL' ? LUA : RUA; return v.applyQuaternion(W[UCHEST]).add(_a.lerpVectors(P[i], P[i + 1], 0.55)); }
      if (name === 'kneeL' || name === 'kneeR') return v.add(P[name === 'kneeL' ? LLL : RLL]);
      if (name === 'thighL' || name === 'thighR') { const i = name === 'thighL' ? LUL : RUL; return v.add(_a.lerpVectors(P[i], P[i + 1], 0.62)); }
      if (name === 'shins') return v.add(_a.addVectors(P[LLL], P[RLL]).add(P[LFO]).add(P[RFO]).multiplyScalar(0.25));
      return v;
    },
    mix(a, b, t) { return vec().lerpVectors(a, b, t); },
    arc(a, b, t, x, y, z) { const v = vec().lerpVectors(a, b, t), k = Math.sin(Math.PI * t) * S.u; v.x += x * k; v.y += y * k; v.z += z * k; return v; },
    lerp(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; },
    of(i, point, x = 0, y = 0, z = 0) { const p = S.props[i], q = point && p.at[point]; return vec().set(x + (q ? q[0] : 0), y + (q ? q[1] : 0), z + (q ? q[2] : 0)).multiplyScalar(S.u).applyQuaternion(p.q).add(p.p); },
    // --- the other one of two. Both use the same middle, so their hands arrive at one place.
    meet(up) { return S.sk.wp[LUA].y * (1 + c.mate.k) / 2 + up * S.u * (1 + c.mate.k) / 2; },
    between(x, y, z) { return vec().set(x * S.u, y, c.mate.d / S.sk.scale / 2 - z * S.u); },
    back(x, y, pat) { const k = c.mate.k; return vec().set(x * S.u * k, S.sk.wp[LUA].y * k + y * S.u * k, c.mate.d / S.sk.scale + (0.105 + pat) * S.u * k); },
    // --- things
    put(i, o) {
      const p = S.props[i]; if (!p) return; _y.fromArray(o.y).normalize(); _z.fromArray(o.z); _x.crossVectors(_y, _z).normalize(); _z.crossVectors(_x, _y); p.q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
      if (o.tilt) p.q.multiply(_q.setFromAxisAngle(_a.set(0, 0, 1), o.tilt)); if (o.swing) p.swing = o.swing;
      const at = o.point && p.at[o.point], k = S.u * (o.pointW === undefined ? 1 : o.pointW); p.p.copy(o.at); if (at) p.p.sub(_a.fromArray(at).multiplyScalar(k).applyQuaternion(p.q)); if (at && o.pointW === undefined) { p.pin = at; p.pinAt.copy(o.at); } else p.pin = null;
      p.k = o.s || 1; if (o.open !== undefined && p.parts.top) { const s = 0.18 + 0.82 * o.open; p.parts.top.scale.set(s, 1.5 - 0.5 * o.open, s); p.parts.top.position.y = -0.4 * (1 - o.open); }
      p.put = true;
    },
    floor(i, o) { c.put(i, o); S.props[i].grow = c.w; },
    grip(n, i, p = null) { carry(S, n, i, p); },
    fist(n, i) { carry(S, n, i, null); },
    touch(n, i, p, fingers, palm, curl) { c.hand(n, c.of(i, null, ...p), fingers, palm, curl); },
    on(n, i, up) { const p = S.props[i], left = n === 'L', a = left ? LHA : RHA; _a.copy(S.palm[n]).applyQuaternion(S.sk.wq[a]); p.q.copy(ID); p.p.copy(S.sk.wp[a]).add(_a); p.p.y += up * S.u; p.k = 1; p.put = true; p.led = true; },
    hand(n, at, fingers, palm, curl = 0.3, w = 1, name = '') {
      const left = n === 'L'; _x.fromArray(fingers).normalize(); _y.fromArray(palm); if (S.spin) { _q.setFromAxisAngle(_a.set(0, 1, 0), S.spin); _x.applyQuaternion(_q); _y.applyQuaternion(_q); } _y.addScaledVector(_x, -_y.dot(_x)).normalize(); _d.crossVectors(_x, _y); if (left) _d.negate();
      const turn = turnOf(_d, _y, S.turn); solve(S, n, at, null, turn, S.palm[n], c.w * w);
      S.fingers(n, name || (curl > 0.8 ? 'fist' : curl > 0.38 ? 'cup' : curl > 0.14 ? 'rest' : 'flat'), 0, c.w * w);
    },
    squeeze(i, w) { S.props[i].open(w); },
    part(i, name, x, y, z) { S.props[i].parts[name].rotation.set(x, y, z); },
    glow(i, v) { const g = S.props[i].parts.glow; g.scale.set(0.94 + v * 0.03, 1.18 + v * 0.03, 0.94 + v * 0.03); },
    drops(i, point) { S.pour = c.of(i, point); },
    // --- sound and time
    hit(name, every, at) { const n = Math.floor((c.t - at) / every), key = name + every + '/' + at, was = S.hits[key]; S.hits[key] = n; if (n < 0 || was === n || was === undefined || c.w < 0.6) return false; if (name && !S.quiet) sound(name, h.root.position); return true; },
    note(kind, n) { if (!S.quiet) note(kind, n, h.root.position); },
  };
  return c;
}

const POLE = { L: V(0.55, -0.8, -0.35).normalize(), R: V(-0.55, -0.8, -0.35).normalize() }, _o = { axis: null, turn: null, pole: null, palm: null, tilt: 0, w: 1, drop: 0 }, _pole = V(), _t = V();
function solve(S, n, at, axis, turn, palm, w, tilt = 0) {
  _o.axis = axis; _o.turn = turn; _o.palm = palm; _o.tilt = tilt; _o.w = w; _o.mem = S.m.afresh ? null : S.arm[n]; _o.drop = -S.shrug; _o.pole = _pole.copy(POLE[n]).applyQuaternion(S.sk.wq[UCHEST]);
  reach(S.sk, S.O, n === 'L', at, _o); if (S.log) S.log(n, at, palm, got);                    // bench.html measures
}
/** Close a hand on a thing. The first hand to do so carries it: afterwards the thing is moved to where that hand ended up. */
function carry(S, n, i, place) {
  const p = S.props[i], g = p && p.grip[n], left = n === 'L'; if (!g) return;
  const H = S.hold(p, n), k = S.u * p.k, palm = H.seat;
  _t.fromArray(place || g.p).multiplyScalar(k).applyQuaternion(p.q); const at = S.goal.copy(p.p).add(_t);
  const up = S.axis.fromArray(g.up).normalize().applyQuaternion(p.q);
  if (H.wrap) {
    // the end that works (a ladle's cup, a spade's edge, a rim) stays where it has to be: the hand moves round it when the wrist cannot.
    // How far is kept from picture to picture and found little by little; found afresh each time it can swing between two answers.
    const pin = p.pin && !p.led && !p.hang;
    if (pin) { p.q.premultiply(p.fix); p.p.copy(p.pinAt).sub(_t.fromArray(p.pin).multiplyScalar(k).applyQuaternion(p.q)); at.copy(p.p).add(_t.fromArray(place || g.p).multiplyScalar(k).applyQuaternion(p.q)); up.fromArray(g.up).normalize().applyQuaternion(p.q); }
    solve(S, n, at, up, null, palm, S.w, H.tilt);
    if (pin) { _q.setFromUnitVectors(up, got.axis); p.fix.premultiply(_q1.copy(ID).slerp(_q, 0.3)).slerp(ID, 0.02); const far = 2 * Math.acos(Math.min(1, Math.abs(p.fix.w))); if (far > 0.6) p.fix.slerp(ID, 1 - 0.6 / far); }
  }
  else { _d.fromArray(g.palm).applyQuaternion(p.q); solve(S, n, at, null, turnOf(up, _d, S.turn), palm, S.w); }
  S.fingers(n, H.name, H.r * p.k, S.w, H.wrap ? H.tilt + got.lean : 0);
  if (p.led) return; p.led = true;
  if (H.wrap && !p.hang) { _q.setFromUnitVectors(up, got.axis); p.q.premultiply(_q); }                     // what the wrist could not do, the thing gives
  const a = left ? LHA : RHA; _t.fromArray(place || g.p).multiplyScalar(k).applyQuaternion(p.q);
  p.p.copy(palm).applyQuaternion(S.sk.wq[a]).add(S.sk.wp[a]).sub(_t);
}

/** One leg brought to an ankle on the ground plan. */
function leg(S, n) {
  const f = S.feet[n], sk = S.sk, O = S.O, W = sk.wq, P = sk.wp, u = LEG[n], l = u + 1, a = u + 2, w = S.w; if (!f.on || w < 0.002) return; f.on = false;
  const A = sk.rest[l].length(), B = sk.rest[a].length(); _b.copy(f.p).multiplyScalar(S.u); _b.y += sk.ankleY; _b.x += O.hx * 0;
  if (S.spin) _b.applyQuaternion(_q.setFromAxisAngle(_a.set(0, 1, 0), S.spin / Math.max(w, 0.01)));
  _d.subVectors(_b, P[u]); let d = _d.length(); _d.normalize(); d = Math.min((A + B) * 0.998, Math.max(Math.abs(A - B) + 0.02, d));
  _t.copy(f.k); if (S.spin) _t.applyQuaternion(_q); _t.addScaledVector(_d, -_t.dot(_d)).normalize();
  const ca = Math.min(1, Math.max(-1, (A * A + d * d - B * B) / (2 * A * d))), sa = Math.sqrt(1 - ca * ca);
  _x.copy(_d).multiplyScalar(ca).addScaledVector(_t, sa); _y.copy(_d).multiplyScalar(d).addScaledVector(_x, -A).normalize();       // thigh and shin
  const bone = (dir, out) => { _z.copy(_t).addScaledVector(dir, -_t.dot(dir)).normalize(); const yy = _a.copy(dir).negate(); const xx = V().crossVectors(yy, _z); return out.setFromRotationMatrix(_m.makeBasis(xx, yy, _z)); };
  bone(_x, _q1); O.q[u].slerp(_q2.copy(W[PARENT[u]]).invert().multiply(_q1), w); const q1i = _q1.clone().invert();
  bone(_y, _q1); O.q[l].slerp(_q2.copy(q1i).multiply(_q1), w); const shin = _q1.clone().invert();
  const s = n === 'L' ? 1 : -1; if (f.flex) { O.q[a].slerp(_q2.setFromEuler(_e.set(0.35, 0, 0, 'XYZ')), w); return; }              // a crossed leg rests on the side of the foot
  _q1.setFromAxisAngle(_a.set(0, 1, 0), s * f.out + (S.spin || 0)); O.q[a].slerp(shin.multiply(_q1), w); O.q[a + 1].slerp(ID, w);
}

// ---- one movement on one body ----------------------------------------------------------------------------------------------------
const eyes = new Map();
/** Mouth and eyes in the head's own space, measured from the eye bones. */
function faceOf(sk) {
  const L = sk.bones.leftEye, k = sk.bones.head ? sk.bones.head.scale.x : 1, s = sk.v0 ? -1 : 1; let f = eyes.get(sk.id);
  if (!f) { const y = L ? L.position.y * k : 0.09, z = L ? L.position.z * s * k : 0.03, e = Math.abs(L ? L.position.x * k : 0.02); f = { x: 0, eyeY: y, eyeZ: z + 0.03 * k, mouthY: y - Math.max(0.045, e * 2.6), mouthZ: z + 0.042 * k, crownY: y + 0.14 * k }; eyes.set(sk.id, f); }
  return f;
}
export function play(h, id, { mate = null, dur = 0, quiet = false, rate = 1, things = null } = {}) {
  const m = MOVES[id], sk = h && h.skin; if (!m || !sk) return false;
  const old = h.gest; if (old && old.m === m && !old.ending && !m.dur) return true;
  if (old) clear(h);
  const S = h.gest = { h, m, sk, w: 0, raw: 0, ending: false, fast: false, dur: dur || m.dur || 0, props: [], feet: { L: { p: V(), k: V() }, R: { p: V(), k: V() } }, hits: {}, arm: { L: {}, R: {} }, turn: Q(), axis: V(), goal: V(), shrug: 0, spin: 0, quiet, rate, pour: null, O: null,
    u: h.height / 1.6 / sk.scale, face: faceOf(sk), palm: null, fingers: null, hold: null, group: new THREE.Group(), was: h.gesture };
  hands.bind(S);
  S.group.name = 'gesture-things'; h.root.add(S.group);
  for (const name of m.props) { const p = make(name), own = things && things[S.props.length]; if (own) { p.dispose(); p.o.clear(); p.o.add(own); p.dispose = () => { own.removeFromParent(); p.o.removeFromParent(); }; } p.p = V(); p.q = Q(); p.fix = Q(); p.pinAt = V(); p.pin = null; p.k = 1; p.led = p.put = false; p.swing = null; p.grow = 0; S.props.push(p); S.group.add(p.o); p.o.visible = false; }
  S.c = helpers(S); S.c.mate = mate;
  if (m.still && h.weapon && h.weaponShown) { S.hid = true; h.setWeaponVisible(false); }                 // nobody lies on a sword
  h.gesture = bodyStep; h.gestureHands = handStep;
  return true;
}
export const playing = (h) => (h && h.gest && !h.gest.ending ? h.gest.m.id : '');
export function stop(h, fast = false) { const S = h && h.gest; if (S) { S.ending = true; S.fast = S.fast || fast; } }
export function clear(h) {
  const S = h && h.gest; if (!S) return; h.gest = null; h.gesture = h.gestureHands = null; hands.free(S); if (S.hid) h.setWeaponVisible(true);
  for (const p of S.props) p.dispose(); if (S.water) S.water.dispose(); S.group.removeFromParent();
}

/** From personaPose: true while a movement shows, so the hero's own small moments wait. */
function bodyStep(sk, O, dt, move01, F) {
  const h = sk.h, S = h.gest; if (!S) return false;
  if (S.sk !== sk) { clear(h); return false; }
  const a = h.anim, ok = !h.atk && (LEGS_OK[a] || (S.m.walk && (WALKS[a] || a === 'land')) || (a === 'ride' && (S.m.ride || S.m.walk)) || ((a === 'sit') && !S.m.still && !S.low));
  if (h.stowed) S.stowed = true; else if (S.stowed) { S.ending = true; S.fast = true; }           // the weapon is drawn: a fight, so the hands must be free
  if (!ok) { S.ending = true; S.fast = true; }
  const c = S.c; dt *= S.rate; c.t += dt; c.dt = dt; c.F = F; c.go = move01;
  if (S.dur && c.t > S.dur - S.m.out) S.ending = true;
  S.raw = cl(S.raw + (S.ending ? -dt / (S.fast ? 0.13 : S.m.out) : dt / S.m.in));
  if (S.ending && S.raw <= 0) { clear(h); return false; }
  S.w = c.w = ease(S.raw); S.O = O; S.sk = sk; S.shrug = 0; S.spin = 0; S.low = false;
  if (S.w > 0.002) {
    c._begin(); if (S.m.body) S.m.body(c);
    for (const k in F) F[k] *= S.w;
    if (S.feet.L.on || S.feet.R.on) { O.stick *= 1 - S.w; fk(sk, O); leg(S, 'L'); leg(S, 'R'); }
  }
  return true;
}
/** After the feet stand: the things and the hands. */
function handStep(sk, O, dt) {
  const S = sk.h.gest; if (!S || S.sk !== sk) return;
  const c = S.c; S.O = O; c._begin(); fk(sk, O); S.pour = null;
  for (const p of S.props) p.led = p.put = false;
  if (S.m.hands) S.m.hands(c);
  const g = S.group; g.rotation.copy(sk.group.rotation); g.scale.copy(sk.group.scale); g.visible = sk.group.visible;
  for (const p of S.props) {
    p.o.visible = p.put && S.w > 0.04; if (!p.o.visible) continue;
    p.o.position.copy(p.p).multiplyScalar(sk.scale); p.o.position.y += sk.footLift; p.o.quaternion.copy(p.q);
    if (p.swing) p.o.quaternion.multiply(_q.setFromEuler(_e.set(p.swing[0] - c.go * 0.35, p.swing[1], p.swing[2], 'XYZ')));
    p.o.scale.setScalar(S.h.height / 1.6 * p.k * ease(S.w / 0.45));                                        // out of the bag as the hand comes up
  }
  water(S, dt);
}
const drop = new THREE.SphereGeometry(0.009, 6, 5), wet = new THREE.MeshBasicMaterial({ color: '#a8def4' });
function water(S, dt) {
  if (!S.pour && !S.water) return;
  if (!S.water) { S.water = new THREE.InstancedMesh(drop, wet, 26); S.water.frustumCulled = false; S.group.add(S.water); S.wt = 0; }
  S.wt += dt; const s = S.sk.scale, y0 = S.pour ? S.pour.y * s + S.sk.footLift : 0; S.water.visible = !!S.pour; if (!S.pour) return;
  const T = Math.sqrt(2 * Math.max(0.05, y0) / 9.8) + 0.06;
  for (let i = 0; i < 26; i++) { const t = ((S.wt + i * T / 26) % T), a = i * 2.4, r = 0.13 * (0.3 + (i * 0.37) % 0.7); _m.makeTranslation(S.pour.x * s + Math.cos(a) * r * t, y0 + 0.3 * t - 4.9 * t * t, S.pour.z * s + (0.35 + Math.sin(a) * r) * t); S.water.setMatrixAt(i, _m); }
  S.water.instanceMatrix.needsUpdate = true;
}

