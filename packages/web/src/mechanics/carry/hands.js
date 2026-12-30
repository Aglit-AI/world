// =============================================================================
// carry/hands.js — the hero's side of carrying. Fingers, weapon and the arms themselves belong to the shared holds (src/characters/hold/): this file
// only says where the palms go and how the body bears the weight. vrmhero.js calls h.carryBody before the feet are set and h.carryHands after.
//   take(h, pose)   from now on this body follows `pose` (carrier.js)      show(h, pose)   once a frame
//   drop(h)         let go: the arms come back over a third of a second     toss(h)   the same, with a follow-through of the throw
//   gaps(h)         for checks: how far each palm is from its point, metres
// =============================================================================
import * as THREE from 'three';
import { hold, release } from '../../characters/hold/index.js';
import { reach, PARENT } from '../../characters/hold/arm.js';

const HIPS = 0, SPINE = 1, CHEST = 2, UCHEST = 3, NECK = 4, HEAD = 5, LUL = 14, RUL = 18, NB = 22;
const V = () => new THREE.Vector3(), Q4 = () => new THREE.Quaternion();
const _p = V(), _x = V(), _y = V(), _z = V(), _v = V(), _n = V(), _k = V(), _q = Q4(), _t1 = Q4(), _e = new THREE.Euler(), _m = new THREE.Matrix4();
const O = { palm: V(), pole: V(), turn: null, axis: null, w: 1, drop: 0 }, clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const ONE = new THREE.Quaternion();
const bodies = new Map();        // Humanoid -> { pose, w, end, toss, arms }

function fk(sk, p) {
  const W = sk.wq, P = sk.wp, R = sk.rest; W[0].copy(p.q[0]); P[0].set(R[0].x + p.hx * sk.hipH, p.hy * sk.hipH, R[0].z + p.hz * sk.hipH);
  for (let i = 1; i < NB; i++) { const k = PARENT[i]; W[i].copy(W[k]).multiply(p.q[i]); P[i].copy(R[i]).applyQuaternion(W[k]).add(P[k]); }
}
const bend = (p, i, x, y) => { if (x || y) p.q[i].multiply(_q.setFromEuler(_e.set(x, y, 0, 'YXZ'))); };

/** Back, hips and head: bending down, leaning against the weight, looking at what is held. */
function body(sk, p) {
  const b = bodies.get(sk.h); if (!b) return; const o = b.pose, w = b.w; if (w < 0.002) return; if (b.end && b.toss) { o.lean += (0.34 - o.lean) * 0.3; o.twist += (-o.twist0 * 0.8 - o.twist) * 0.3; }   // the body follows the throw
  bend(p, HIPS, o.lean * 0.35 * w, o.twist * 0.2 * w); bend(p, SPINE, o.lean * 0.25 * w, o.twist * 0.2 * w); bend(p, CHEST, o.lean * 0.2 * w, o.twist * 0.3 * w); bend(p, UCHEST, o.lean * 0.2 * w, o.twist * 0.3 * w);
  bend(p, NECK, (o.headX * 0.45 - o.lean * 0.3) * w, o.headY * 0.4 * w); bend(p, HEAD, (o.headX * 0.55 - o.lean * 0.3) * w, o.headY * 0.6 * w);
  if (o.short > 0.01) { for (const i of [LUL, LUL + 1, RUL, RUL + 1]) p.q[i].slerp(ONE, Math.min(0.85, o.short * w)); p.hy += 0.02 * o.short * w; }   // shorter steps under a load, and no knees into it
  p.hz += -o.lean * 0.16 * w;                                                  // the hips go the other way, so the weight stays over the feet
}
/** Knees: the hips sink, the feet stay where they are. */
function sink(sk, p, d) {
  const P = sk.wp, W = sk.wq;
  for (const u of [LUL, RUL]) { sk._foot = sk._foot || {}; (sk._foot[u] || (sk._foot[u] = V())).copy(P[u + 2]); (sk._footQ = sk._footQ || {})[u] = (sk._footQ[u] || Q4()).copy(W[u + 2]); }
  p.hy -= d / sk.hipH; fk(sk, p);
  for (const u of [LUL, RUL]) {
    const S = P[u], T = sk._foot[u], a = sk.rest[u + 1].length(), c = sk.rest[u + 2].length(); _n.subVectors(T, S); const l = clamp(_n.length(), 0.3 * a, (a + c) * 0.998); _n.normalize();
    _k.subVectors(P[u + 1], S); _k.addScaledVector(_n, -_k.dot(_n)); _v.set(0, 0, 0.12 * a).applyQuaternion(W[HIPS]); _k.add(_v).addScaledVector(_n, -_k.dot(_n)).normalize();
    const ca = clamp((a * a + l * l - c * c) / (2 * a * l), -1, 1), sa = Math.sqrt(1 - ca * ca); _x.copy(_n).multiplyScalar(ca).addScaledVector(_k, sa);             // the thigh points there
    _y.copy(sk.rest[u + 1]).normalize().applyQuaternion(W[u]); _q.setFromUnitVectors(_y, _x); W[u].premultiply(_q); p.q[u].copy(W[PARENT[u]]).invert().multiply(W[u]);
    P[u + 1].copy(sk.rest[u + 1]).applyQuaternion(W[u]).add(S); W[u + 1].copy(W[u]).multiply(p.q[u + 1]);
    _z.copy(S).addScaledVector(_n, l).sub(P[u + 1]).normalize(); _y.copy(sk.rest[u + 2]).normalize().applyQuaternion(W[u + 1]); _q.setFromUnitVectors(_y, _z); W[u + 1].premultiply(_q); p.q[u + 1].copy(W[u]).invert().multiply(W[u + 1]);
    W[u + 2].copy(sk._footQ[u]); p.q[u + 2].copy(W[u + 1]).invert().multiply(W[u + 2]);
  }
  fk(sk, p);
}
/** Last of all: each palm on its point, facing the thing. */
function place(sk, p, dt) {
  const h = sk.h, b = bodies.get(h); if (!b) return; const o = b.pose;
  if (b.hid && h.atk) { b.hid = false; arm(h); } if (b.end) { b.w = Math.max(0, b.w - dt / (b.toss ? 0.5 : 0.3)); if (b.w <= 0) { clear(h); return; } } else b.w = Math.min(1, b.w + dt * 7);
  const u = 1 / sk.scale, ease = b.w * b.w * (3 - 2 * b.w); if (o.drop * ease > 0.004) sink(sk, p, o.drop * ease * u);
  for (let s = 0; s < 2; s++) {
    const left = s === 0, g = left ? o.L : o.R, m = left ? 1 : -1; if (!(g.on > 0.002)) continue;
    _p.copy(g.p); if (b.end) { const f = b.toss ? 0.34 : 0.02; _p.z += f * (1 - b.w); _p.y += (b.toss ? 0.12 : 0) * (1 - b.w); } _p.y -= sk.footLift; _p.multiplyScalar(u);
    _y.copy(g.n); _x.copy(g.f).multiplyScalar(m); _z.crossVectors(_x, _y).normalize(); _x.crossVectors(_y, _z); O.turn = _t1.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
    const palm = left ? sk.palmL : sk.palmR; O.palm.set(palm.x * 0.95, -0.0145 * h.k * u, palm.z); O.pole.copy(g.e); O.axis = null; O.w = ease * g.on; O.drop = 0.12 * b.load; reach(sk, p, left, _p, O);
    const W = sk.wq, i = left ? 9 : 13; _v.copy(O.palm).applyQuaternion(W[i]).add(sk.wp[i]); g.gap = _v.distanceTo(_p) * sk.scale; g.face = _v.set(0, 1, 0).applyQuaternion(W[i]).dot(_y);
  }
}
/** The simple figure that stands in while a body loads: both arms round it, or up. */
const plain = (h) => (p) => { if (h.skin) return; const b = bodies.get(h); if (!b || !b.pose.L) return; const up = b.pose.R.p.y > h.height * 0.9 || b.pose.L.p.y > h.height * 0.9; p[10] = p[14] = up ? 2.7 : 1.05; p[11] = p[15] = up ? 0.15 : 0.45; p[12] = p[16] = up ? 0.35 : 0.15; p[13] = p[17] = up ? 0.35 : 0.9; };

export function take(h, pose) {
  clear(h); const b = { pose, w: 0, end: false, toss: 0, load: 0, arms: plain(h) }; bodies.set(h, b); h.carryBody = body; h.carryHands = place; h.heldArms = b.arms; if (h.setWeaponVisible) h.setWeaponVisible(false);
}
export function show(h, pose) {
  const b = bodies.get(h); if (!b || b.end) return; b.pose = pose; b.load = clamp(-pose.lean * 3, 0, 1);
  for (const s of ['left', 'right']) { const g = s === 'left' ? pose.L : pose.R, want = g.on > 0.3 ? pose.fingers || 'hug' : null; if (b[s] === want) continue; b[s] = want; if (want) hold(h, s, want); else release(h, s); }
}
export function drop(h) { const b = bodies.get(h); if (b && !b.end) { b.end = true; loose(h, b); } }
export function toss(h) { const b = bodies.get(h); if (b) { b.toss = 1; b.pose.twist0 = b.pose.twist || 0; drop(h); } }
function loose(h, b) { release(h); if (h.heldArms === b.arms) delete h.heldArms; if (b.toss) b.hid = true; else arm(h); }
const arm = (h) => { if (h.setWeaponVisible) h.setWeaponVisible(true); };             // after a throw the weapon waits until the arms are back
function clear(h) { const b = bodies.get(h); if (!b) return; if (!b.end) loose(h, b); if (b.hid) arm(h); bodies.delete(h); h.carryBody = h.carryHands = null; }
export const gaps = (h) => { const b = bodies.get(h); return b ? { L: b.pose.L.on > 0.5 ? [+b.pose.L.gap.toFixed(3), +b.pose.L.face.toFixed(2)] : null, R: b.pose.R.on > 0.5 ? [+b.pose.R.gap.toFixed(3), +b.pose.R.face.toFixed(2)] : null } : null; };
