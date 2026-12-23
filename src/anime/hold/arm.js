// =============================================================================
// Aglitica — anime/hold/arm.js
// Two-bone arms that end exactly where a hand has to be, with an elbow that points somewhere sensible, a forearm that turns with the
// hand, and a wrist that stops where a wrist stops. Works on a pose of vrmhero.js: p.q (local turns), sk.wq / sk.wp (body space).
// Nothing here allocates.
// =============================================================================
import * as THREE from 'three';
import { LIMITS } from './holds.js';

export const LSH = 6, LUA = 7, LLA = 8, LHA = 9, RSH = 10, RUA = 11, RLA = 12, RHA = 13, UCHEST = 3;
export const PARENT = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20];
const PI = Math.PI, clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const v = () => new THREE.Vector3(), q4 = () => new THREE.Quaternion();
const _n = v(), _u = v(), _f = v(), _pole = v(), _x = v(), _y = v(), _z = v(), _t = v(), _r = v(), _wt = v(), _th = v(), _qa = q4(), _qb = q4(), _base = q4(), _m = new THREE.Matrix4(), _e = new THREE.Euler();
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), QID = q4();

/** Body-space turns and places of one arm again, from its local turns. */
export function fkArm(sk, p, left) {
  const W = sk.wq, P = sk.wp, a = left ? LSH : RSH;
  for (let i = a; i < a + 4; i++) { const k = PARENT[i]; W[i].copy(W[k]).multiply(p.q[i]); P[i].copy(sk.rest[i]).applyQuaternion(W[k]).add(P[k]); }
}
/** A bone turned so that its own direction `rest` lies along `dir`, with `bend` telling where its joint opens. */
function boneTurn(out, rest, dir, bend, m) {
  _z.copy(bend).addScaledVector(dir, -bend.dot(dir)); if (_z.lengthSq() < 1e-8) _z.set(0, 0, 1).addScaledVector(dir, -dir.z); _z.normalize();
  _x.copy(dir).multiplyScalar(m); _y.crossVectors(_z, _x); out.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
  _t.copy(rest).normalize().applyQuaternion(out); return out.premultiply(_qb.setFromUnitVectors(_t, dir));      // the bone's joints are not quite on its axis
}
const twistOf = (q) => { let t = 2 * Math.atan2(q.x, q.w); if (t > PI) t -= 2 * PI; else if (t < -PI) t += 2 * PI; return t; };

/** What the last solve found: how askew the handle lies in the palm, and what could not be reached. */
export const got = { lean: 0, axis: v(), short: 0, over: 0 };

/**
 * The hand for a forearm that points along f: thumb side towards the axis, the rest shared by the wrist and by how the handle lies in the
 * palm. H gets the hand's turn (body space), got.axis what the handle can really do. tilt: the hold's own lean.
 */
function handForAxis(H, f, axis, tilt, m, was) {
  const c = clamp(axis.dot(f), -1, 1); _th.copy(axis).addScaledVector(f, -c); const s = _th.length();
  if (s < 0.2) { _t.set(0, 0, 1).applyQuaternion(was); _t.addScaledVector(f, -_t.dot(f)).normalize(); _th.multiplyScalar(1 / Math.max(s, 1e-4)).lerp(_t, 1 - s / 0.2); if (_th.lengthSq() < 1e-6) _th.copy(_t); }
  _th.normalize();
  const need = PI / 2 - tilt - Math.acos(c), B = LIMITS.bend, L = LIMITS.lean; let bend = clamp(need * 0.5, B[0], B[1]); const lean = clamp(need - bend, L[0], L[1]); bend = clamp(need - lean, B[0], B[1]);
  const cb = Math.cos(bend), sb = Math.sin(bend);
  _z.copy(_th).multiplyScalar(cb).addScaledVector(f, sb); _x.copy(f).multiplyScalar(cb).addScaledVector(_th, -sb).multiplyScalar(m); _y.crossVectors(_z, _x);
  H.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
  got.lean = lean; got.short = need - bend - lean; const a = PI / 2 - tilt - bend - lean;
  got.axis.copy(f).multiplyScalar(Math.cos(a)).addScaledVector(_th, Math.sin(a)).normalize();
}
/** Share the turn about the forearm between forearm and wrist. base: the forearm without any turn. */
function shareTurn(sk, p, left, base, H) {
  const W = sk.wq, li = left ? LLA : RLA, hi = li + 1, T = LIMITS.turn;
  _qa.copy(base).invert().multiply(H); const raw = twistOf(_qa), t = clamp(raw, T[0], T[1]); got.over = raw - t;
  W[li].copy(base).multiply(_qb.setFromAxisAngle(X, t * 0.6)); W[hi].copy(H);
  p.q[li].copy(W[li - 1]).invert().multiply(W[li]); p.q[hi].copy(W[li]).invert().multiply(H);
}

/**
 * Bring the held point of a hand to `target` (body space, model units).
 *   o.axis   where the handle points; or o.turn: the whole hand's turn (quaternion); or neither: the hand follows the forearm, turned by o.roll
 *   o.pole   where the elbow points      o.palm  held point in the hand's own space      o.tilt  the hold's lean      o.w  0..1
 *   o.drop   shoulder pulled down by weight, radians
 */
export function reach(sk, p, left, target, o) {
  const w = o.w === undefined ? 1 : o.w; if (w <= 0.002) return;
  const W = sk.wq, P = sk.wp, m = left ? 1 : -1, si = left ? LSH : RSH, ui = si + 1, li = si + 2, hi = si + 3, keep = sk._keep || (sk._keep = [q4(), q4(), q4(), q4()]);
  for (let i = 0; i < 4; i++) keep[i].copy(p.q[si + i]);
  const a = sk.rest[li].length(), b = sk.rest[hi].length();
  // collarbone: follows a raised or reaching arm, more when the reach is long
  _t.subVectors(target, P[ui]).applyQuaternion(_qa.copy(W[UCHEST]).invert()); const far = _t.length() / (a + b), up = smooth(-0.35, 1, _t.y / Math.max(_t.length(), 1e-4)), fwd = clamp(_t.z / (a + b), -0.6, 1), more = 1 + smooth(0.9, 1.15, far) * 0.8;
  _e.set(0, -m * fwd * 0.24 * more, m * (up * 0.4 * more - (o.drop || 0)), 'XYZ'); p.q[si].setFromEuler(_e); fkArm(sk, p, left);
  const H = _hand.copy(W[hi]), S = P[ui]; _pole.copy(o.pole);
  for (let n = 0; n < 4; n++) {
    _wt.copy(o.palm).applyQuaternion(H).negate().add(target); _n.subVectors(_wt, S); let d = _n.length(); if (d < 1e-4) return; _n.multiplyScalar(1 / d);
    d = clamp(d, Math.abs(a - b) + 0.12 * a, (a + b) * 0.992);
    _r.copy(_pole).addScaledVector(_n, -_pole.dot(_n)); if (_r.lengthSq() < 1e-5) _r.set(0, -1, -0.3).addScaledVector(_n, _n.y + 0.3 * _n.z); _r.normalize();
    const ca = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
    _u.copy(_n).multiplyScalar(ca * a).addScaledVector(_r, sa * a); _f.copy(_n).multiplyScalar(d).sub(_u).normalize(); _u.normalize(); _r.negate();
    boneTurn(W[ui], sk.rest[li], _u, _r, m); boneTurn(_base, sk.rest[hi], _f, _r, m);
    if (o.axis) handForAxis(H, _f, o.axis, o.tilt || 0, m, H);
    else if (o.turn) { _qa.copy(_base).invert().multiply(o.turn); const t = twistOf(_qa); _qb.setFromAxisAngle(X, t); _qa.multiply(_qb.invert()); const g = 2 * Math.acos(clamp(Math.abs(_qa.w), 0, 1)); if (g > LIMITS.flex) _qa.slerp(QID, 1 - LIMITS.flex / g); H.copy(_base).multiply(_qa).multiply(_qb.invert()); got.lean = 0; got.short = Math.max(0, g - LIMITS.flex); }
    else { H.copy(_base).multiply(_qb.setFromAxisAngle(X, o.roll || 0)).multiply(_qb.setFromAxisAngle(_side, -m * (o.flex || 0))); got.lean = got.short = 0; }
    P[li].copy(sk.rest[li]).applyQuaternion(W[ui]).add(S); P[hi].copy(sk.rest[hi]).applyQuaternion(_base).add(P[li]);
    p.q[ui].copy(W[si]).invert().multiply(W[ui]); shareTurn(sk, p, left, _base, H);
    if (n < 3 && Math.abs(got.over) > 0.02) _pole.applyAxisAngle(_n, clamp(got.over * 0.8 * m, -0.7, 0.7));    // the elbow gives way before the wrist is wrung
  }
  if (w < 0.998) { for (let i = 0; i < 4; i++) p.q[si + i].copy(keep[i].slerp(p.q[si + i], w)); fkArm(sk, p, left); }
}
const _hand = q4(), _side = new THREE.Vector3(0, 0, 1);

/** Only the hand and the turn of the forearm: elbow and wrist stay where a clip or a keyed pose put them. */
export function aim(sk, p, left, axis, tilt) {
  const W = sk.wq, P = sk.wp, m = left ? 1 : -1, hi = left ? LHA : RHA, li = hi - 1, ui = li - 1;
  _u.subVectors(P[li], P[ui]).normalize(); _f.subVectors(P[hi], P[li]).normalize(); _r.copy(_f).addScaledVector(_u, -_f.dot(_u));
  if (_r.lengthSq() < 0.004) _r.set(0, 0, 1).applyQuaternion(W[ui]);
  boneTurn(_base, sk.rest[hi], _f, _r, m); _hand.copy(W[hi]); handForAxis(_hand, _f, axis, tilt, m, W[hi]); shareTurn(sk, p, left, _base, _hand);
}
