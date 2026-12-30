// =============================================================================
// World: carshiv/pose.js
// How Carshiv moves, laid over the ordinary run of vrmhero.js: patting one pocket after the other without slowing down, a look back over the
// shoulder, running on the spot while they talk, and catching their breath: hands on knees, then up with one finger ("Ah!"), and it is gone.
//   const m = moves(h);  m.set({ run, jog, breath, idea, look, beat })     0..1 each; look: -1..1 to the left; beat: seconds, drives everything
//   m.off()
// h.carryBody bends the body before the feet are set on the ground, h.carryHands puts the palms where they belong at the end.
// =============================================================================
import * as THREE from 'three';
import { hold, release } from '../../../../characters/hold/index.js';
import { reach } from '../../../../characters/hold/arm.js';

const LUL = 14, RUL = 18, HEAD = 5, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
const _q = Q(), _t = Q(), _e = new THREE.Euler(), _p = V(), _x = V(), _y = V(), _z = V(), _m = new THREE.Matrix4(), O = { palm: V(), pole: V(), turn: null, axis: null, w: 1, drop: 0 };
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, bump = (a, b, c, d, x) => ss(a, b, x) * (1 - ss(c, d, x));
const bend = (p, i, x, y = 0, z = 0) => p.q[i].multiply(_q.setFromEuler(_e.set(x, y, z, 'YXZ')));
export const PAT = 9.5;                                                        // seconds from one search of all pockets to the next

export function moves(h) {
  const want = { run: 0, jog: 0, breath: 0, idea: 0, look: 0, beat: 0 }, now = { ...want }, names = ['', '']; let first = true, tap = 0;
  const finger = (i, name) => { if (names[i] === name) return; names[i] = name; const side = i ? 'right' : 'left'; if (name) hold(h, side, name); else release(h, side); };

  const body = (sk, p, dt) => {
    for (const k of ['run', 'jog', 'breath', 'idea', 'look']) now[k] = first ? want[k] : now[k] + (want[k] - now[k]) * (1 - Math.exp(-(k === 'breath' ? 5 : 8) * dt)); now.beat = want.beat; first = false;
    const { run, jog, breath: b, idea, look } = now, t = now.beat, s = t % PAT;
    // running: chest out as if the finish were in sight, chin up
    if (run > 0.01) { bend(p, 1, 0.05 * run); bend(p, 3, 0.05 * run); bend(p, HEAD, -0.09 * run); const over = bump(5.6, 5.9, 6.7, 7.05, s) * run; if (over > 0.01) { bend(p, 2, 0, 0.22 * over); bend(p, 3, 0, 0.3 * over); bend(p, 4, 0, 0.4 * over); bend(p, HEAD, 0, 0.55 * over); } }
    if (Math.abs(look) > 0.01) { const l = look * (1 - b * 0.4); bend(p, 3, 0, l * 0.2); bend(p, 4, 0, l * 0.35); bend(p, HEAD, 0, l * 0.5); }
    // on the spot: one knee after the other; the other leg carries, so nothing slides
    if (jog > 0.01) {
      const a = t * 8.4, l = Math.pow(Math.max(0, Math.sin(a)), 0.8), r = Math.pow(Math.max(0, -Math.sin(a)), 0.8); p.stick *= 1 - jog; p.hy += (0.045 * Math.abs(Math.sin(a)) - 0.012) * jog; p.hz += 0.02 * jog;
      for (const [u, k] of [[LUL, l], [RUL, r]]) { p.q[u].slerp(_t.identity(), 0.7 * jog); p.q[u + 1].slerp(_t.identity(), 0.7 * jog); p.q[u + 2].slerp(_t.identity(), 0.7 * jog); bend(p, u, (-0.95 * k - 0.05) * jog); bend(p, u + 1, (1.45 * k + 0.1) * jog); bend(p, u + 2, (0.4 * k - 0.05) * jog); }
      bend(p, 0, 0.05 * jog, 0.1 * Math.sin(a) * jog, 0.035 * Math.sin(a) * jog); bend(p, 2, 0.03 * jog, -0.16 * Math.sin(a) * jog, -0.03 * Math.sin(a) * jog);
    }
    // out of breath
    if (b > 0.01) {
      const k = b * (1 - idea), pant = Math.sin(t * 6.2); p.stick = Math.max(p.stick, b);
      bend(p, 0, 0.5 * k); bend(p, 1, 0.24 * k); bend(p, 2, (0.2 + 0.035 * pant) * k); bend(p, 3, (0.14 + 0.05 * pant) * k); bend(p, 4, -0.3 * k); bend(p, HEAD, -0.32 * k + 0.05 * pant * k); p.hz -= 0.24 * k;
      for (const [u, q] of [[LUL, 1], [RUL, -1]]) { for (const i of [u, u + 1, u + 2]) p.q[i].slerp(_t.identity(), 0.9 * k); bend(p, u, -0.98 * k, q * 0.16 * k, q * 0.13 * k); bend(p, u + 1, 0.86 * k); bend(p, u + 2, -0.38 * k); }
      if (idea > 0.01) { bend(p, 3, -0.08 * idea); bend(p, 4, -0.06 * idea, 0, 0.05 * idea); bend(p, HEAD, -0.12 * idea, 0, 0.08 * idea); }
    }
  };
  /** Palm of one hand at a point (body space, model units) with the fingers along f and the back of the hand along n. */
  const put = (sk, p, left, w, f, n, pole) => {
    if (w < 0.004) return; const m = left ? 1 : -1; _y.copy(n).normalize(); _x.copy(f).addScaledVector(_y, -f.dot(_y)).normalize().multiplyScalar(m); _z.crossVectors(_x, _y).normalize(); O.turn = _t.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
    const palm = left ? sk.palmL : sk.palmR; O.palm.set(palm.x * 0.95, -0.0145 * h.k / sk.scale, palm.z); O.pole.copy(pole); O.w = w; reach(sk, p, left, _p, O);
  };
  const F = V(), N = V(), P = V();
  const arms = (sk, p) => {
    const { run, jog, breath: b, idea } = now, t = now.beat, s = t % PAT, B = sk.wp, u = 1 / sk.scale * h.height / 1.6;
    const r1 = bump(2.6, 2.85, 3.1, 3.3, s), l1 = bump(3.05, 3.3, 3.55, 3.75, s), both = bump(3.6, 3.85, 4.5, 4.8, s), pats = run * (1 - b); tap = Math.max(r1, l1, both) * pats;
    for (const left of [true, false]) {
      const m = left ? 1 : -1, i = left ? LUL : RUL, side = left ? l1 : r1, a = t * 8.4 + (left ? Math.PI : 0), hit = 0.014 * Math.max(0, Math.sin(t * 21)) * u;
      // pockets: hip, other hip, then the chest with both hands
      _p.copy(B[i]).add(V(m * 0.075 * u, 0.0, 0.06 * u + hit)); put(sk, p, left, side * pats, F.set(-m * 0.25, -0.9, 0.35), N.set(m * 0.75, 0.05, 0.65), P.set(m * 0.75, -0.1, -0.65));
      _p.copy(B[3]).add(V(m * 0.06 * u, -0.005 * u, 0.135 * u + hit).applyQuaternion(sk.wq[3])); put(sk, p, left, both * pats, F.set(-m * 0.8, 0.45, 0.1), N.set(0, 0.1, 1), P.set(m * 0.9, -0.55, 0.1));
      // on the spot: loose fists that pump beside the ribs
      if (jog > 0.01) { _p.copy(B[2]).add(V(m * 0.2 * u, (-0.03 + 0.05 * Math.sin(a)) * u, (0.13 + 0.11 * Math.sin(a)) * u)); put(sk, p, left, jog * 0.92, F.set(-m * 0.2, 0.35, 0.9), N.set(m, 0.1, 0.1), P.set(m * 0.45, -0.7, -0.7)); }
      // hands on knees, elbows out
      const k = b * (1 - (left ? idea * 0.9 : idea)); _p.copy(B[i + 1]).lerp(B[i], 0.12).add(V(m * 0.012 * u, 0.055 * u, 0.045 * u)); put(sk, p, left, k, F.set(-m * 0.5, -0.62, 0.5), N.set(m * 0.15, 0.75, 0.62), P.set(m * 0.95, 0.1, -0.25));
      // "Ah!"
      if (!left && idea > 0.01) { _p.copy(B[HEAD]).add(V(-0.2 * u, 0.07 * u, 0.17 * u)); put(sk, p, false, idea, F.set(0.05, 1, 0.12), N.set(-0.25, 0, -1), P.set(-0.75, -0.65, 0)); }
    }
    finger(0, jog > 0.5 || (run > 0.6 && tap < 0.1) ? 'fist' : b > 0.5 || tap > 0.1 ? 'flat' : ''); finger(1, idea > 0.4 ? 'point' : jog > 0.5 || (run > 0.6 && tap < 0.1) ? 'fist' : b > 0.5 || tap > 0.1 ? 'flat' : '');
  };
  h.carryBody = body; h.carryHands = arms;
  return { set(v) { Object.assign(want, v); }, now, off() { if (h.carryBody === body) h.carryBody = null; if (h.carryHands === arms) h.carryHands = null; finger(0, ''); finger(1, ''); } };
}
