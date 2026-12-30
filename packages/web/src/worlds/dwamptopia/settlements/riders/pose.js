// =============================================================================
// World: riders/pose.js
// A person on a bike: hips on the seat, palms on the handles, soles on the pedals, or one foot on the ground while the bike stands.
// It goes in last, in place of whatever the body was doing (vrmhero.js, h.carryHands), so nothing can pull a hand off the bar.
//   const r = sitOn(h, bike);  r.set({ foot: 0..1 the left foot stands on the ground, lean: radians of the bike, look: -1..1, effort: 0..1 });  r.off()
// The body's root has the same place and turn as the bike's, so both speak of the same metres.
// =============================================================================
import * as THREE from 'three';
import { reach, got, PARENT } from '../../../../characters/hold/arm.js';
import { hold, release } from '../../../../characters/hold/index.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), NB = 22, LUL = 14, RUL = 18;
const _e = new THREE.Euler(), _a = V(), _b = V(), _u = V(), _s = V(), _p = V(), _x = V(), _y = V(), _z = V(), _r = V(), _q = Q(), _g = V(), _d = V(), _m = new THREE.Matrix4(), POLE = [V(0.75, -0.6, -0.45), V(-0.75, -0.6, -0.45)];
const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

/** Turns a leg bone so that it points along `dir`, its front towards `front`. */
function along(out, rest, dir, front) {
  _y.copy(dir).negate(); _z.copy(front).addScaledVector(_y, -front.dot(_y)).normalize(); _x.crossVectors(_y, _z); out.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
  _r.copy(rest).normalize().applyQuaternion(out); return out.premultiply(_q.setFromUnitVectors(_r, dir));
}
function leg(sk, O, ui, ankle, front, flex) {
  const W = sk.wq, P = sk.wp, R = sk.rest, li = ui + 1, fi = ui + 2, a = R[li].length(), b = R[fi].length(); _a.subVectors(ankle, P[ui]); const d = Math.min((a + b) * 0.996, Math.max(Math.abs(a - b) + 0.02, _a.length())); _a.normalize();
  _p.copy(front).addScaledVector(_a, -front.dot(_a)).normalize(); const c = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))), s = Math.sqrt(1 - c * c);
  _u.copy(_a).multiplyScalar(c * a).addScaledVector(_p, s * a); _s.copy(_a).multiplyScalar(d).sub(_u).normalize(); _u.normalize();
  along(W[ui], R[li], _u, _p); P[li].copy(R[li]).applyQuaternion(W[ui]).add(P[ui]); along(W[li], R[fi], _s, _p); P[fi].copy(R[fi]).applyQuaternion(W[li]).add(P[li]);
  W[fi].setFromEuler(_e.set(flex, Math.atan2(front.x, front.z) * 0.6, 0, 'YXZ')); P[fi + 1].copy(R[fi + 1]).applyQuaternion(W[fi]).add(P[fi]);
  O.q[ui].copy(W[0]).invert().multiply(W[ui]); O.q[li].copy(W[ui]).invert().multiply(W[li]); O.q[fi].copy(W[li]).invert().multiply(W[fi]);
}
const turn = (q, x, y = 0, z = 0) => q.setFromEuler(_e.set(x, y, z, 'YXZ'));

/** Metres in one unit of the body's own space: a person's root is scaled by their height as well. */
const unit = (sk, h) => sk.scale * h.root.scale.y;
/** How high a seat this body needs, metres: the leg is almost straight when its pedal is at the bottom. */
export function seatFor(h) { const sk = h.skin, k = unit(sk, h), R = sk.rest; return 0.335 - 0.145 + sk.ankleY * k + (R[LUL + 1].length() + R[LUL + 2].length()) * k * 0.955 - 0.045; }

export function sitOn(h, bike) {
  const o = { foot: 0, lean: 0, look: 0, effort: 0, state: {} }, me = { ticked: 0, before: null }, miss = [0, 0, 0, 0], was = h.carryHands; let look = 0, breath = Math.random() * 6;
  const pose = (sk, O, dt) => {
    if (me.before) me.before(dt, o.state); me.ticked = performance.now();
    const m = unit(sk, h), k = 1 / m, W = sk.wq, P = sk.wp, R = sk.rest, y0 = sk.footLift * h.root.scale.y, ph = bike.phase, f = smooth(o.foot); breath += dt; look += (o.look - look) * Math.min(1, dt * 5);
    // hips on the seat; standing on one foot they slide forward off it and towards that side
    const rock = Math.sin(ph) * 0.012 * (1 - f); _d.copy(bike.at.seat); const hipY = _d.y + 0.045 - R[LUL].y * m; O.hx = (0.06 * f + rock) * k / sk.hipH - R[0].x / sk.hipH; O.hy = ((hipY - 0.17 * f) - y0) * k / sk.hipH; O.hz = (_d.z + 0.23 * f) * k / sk.hipH - R[0].z / sk.hipH;
    turn(O.q[0], 0.2 + 0.05 * o.effort - 0.1 * f, 0, rock * 1.5 + o.lean * 0.25); turn(O.q[1], 0.09 + 0.04 * o.effort - 0.05 * f, 0, -rock * 1.2); turn(O.q[2], 0.06 - 0.03 * f + Math.sin(breath * 1.7) * 0.008, look * 0.1, o.lean * 0.15); turn(O.q[3], 0.03, look * 0.12, 0); turn(O.q[4], -0.1, look * 0.3, o.lean * 0.2); turn(O.q[5], -0.16 - 0.06 * o.effort + 0.08 * f, look * 0.42, o.lean * 0.25);
    O.q[6].identity(); O.q[10].identity(); O.stick = 0;
    W[0].copy(O.q[0]); P[0].set(R[0].x + O.hx * sk.hipH, O.hy * sk.hipH, R[0].z + O.hz * sk.hipH); for (let i = 1; i < NB; i++) { const j = PARENT[i]; W[i].copy(W[j]).multiply(O.q[i]); P[i].copy(R[i]).applyQuaternion(W[j]).add(P[j]); }
    // soles: the ball of the foot on the pedal
    for (const s of [1, -1]) {
      const ui = s > 0 ? LUL : RUL, a = ph + (s > 0 ? 0 : Math.PI), flex = 0.16 + 0.2 * Math.sin(a), ball = (R[ui + 3].z) * 0.92; bike.pedal(s, _g); _g.x *= 0.92; _g.y += 0.012; _g.multiplyScalar(k); _g.y -= y0 * k;
      _b.set(_g.x, _g.y + sk.ankleY + Math.sin(flex) * ball, _g.z - Math.cos(flex) * ball); let fx = flex; _d.set(s * 0.1, 0.1, 1);
      if (s > 0 && f > 0) { const l = o.lean, gx = 0.245, gy = -Math.tan(-l) * gx; _g.set(gx * k, (gy - y0 + 0.0) * k + sk.ankleY, (bike.at.seat.z + 0.26) * k); _b.lerp(_g, f); _b.y += Math.sin(f * Math.PI) * 0.09 * k; fx = flex * (1 - f); _d.x = 0.1 + 0.12 * f; }
      leg(sk, O, ui, _b, _d.normalize(), fx); miss[s > 0 ? 0 : 1] = sk.wp[ui + 2].distanceTo(_b) * m;
    }
    for (const s of [1, -1]) { const L = s > 0; _g.copy(L ? bike.at.gripL : bike.at.gripR).multiplyScalar(k); _g.y -= y0 * k; reach(sk, O, L, _g, { axis: L ? bike.at.inL : bike.at.inR, pole: POLE[L ? 0 : 1], palm: L ? sk.palmL : sk.palmR, tilt: 0.15 }); if (sk.hands) sk.hands.lean[L ? 0 : 1] = 0.15 + got.lean;   // a gesture before this may have left none
      _a.copy(L ? sk.palmL : sk.palmR).applyQuaternion(sk.wq[L ? 9 : 13]).add(sk.wp[L ? 9 : 13]); miss[L ? 2 : 3] = _a.distanceTo(_g) * m; }
  };
  for (const s of ['left', 'right']) hold(h, s, 'tool', null, { r: 0.018 }); h.carryHands = pose;
  /** slip: how far, in metres, each foot and each palm is from where it belongs (left foot, right foot, left palm, right palm). */
  return Object.assign(me, { slip: () => miss.map((x) => +x.toFixed(3)), set(v) { Object.assign(o, v); }, off() { if (h.carryHands === pose) h.carryHands = was === pose ? null : was || null; release(h); } });
}
