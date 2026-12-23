// =============================================================================
// Aglitica — anime/hold/fit.js
// Closes a hand around a thing: each finger bends until it touches a handle of the given thickness, then the thumb comes round the
// other side. Worked out once per hand, hold and thickness and kept; every frame only blends towards the result.
//
// Hand space here is the left hand in the T-pose: +X to the fingertips, -Y out of the palm, +Z to the thumb. The right hand is its mirror.
// =============================================================================
import * as THREE from 'three';
import { HOLDS, LIMITS } from './holds.js';

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const Y = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
const KEYS = ['i', 'm', 'r', 'l', 't'];

/** What is needed to know about a hand: joints in hand space (left-handed copy), sizes. One per body and side, shared by copies. */
export function measure(sk, left) {
  const m = left ? 1 : -1, s = sk.v0 ? -1 : 1, F = [];
  for (let f = 0; f < 5; f++) {
    const j = [0, 1, 2].map((n) => sk.fingers.find((q) => q.right === !left && q.f === f && q.j === n));
    if (j.some((q) => !q)) { F.push(null); continue; }
    const at = j.map((q) => { const p = q.node.position; return new THREE.Vector3(p.x * s * m, p.y, p.z * s); });
    const tip = at[2].clone().multiplyScalar(f === 4 ? 0.95 : 0.98);                    // the last bone has no child: about as long as the one before
    F.push({ at, tip, len: [at[1].length(), at[2].length(), tip.length()] });
  }
  if (F.some((q) => !q)) return null;
  const size = F[1].at[0].x / 0.0661;                                                   // 1 = the hand these numbers were made on
  return { F, size, flesh: 0.0078 * size, palm: 0.0135 * size, cache: new Map() };
}

/** Where the middle of a round handle of radius r lies (hand space). */
export function seat(M, r, out) { return out.set(M.F[1].at[0].x * 0.84 - r * 0.25, 0.004 * M.size - M.palm - r, 0.003 * M.size); }

/**
 * Finger joints for a hold: 15 quaternions (index..little, thumb; knuckle to tip) for the left hand.
 * r: radius in model units, 0 = the hold has no handle. lean: how far the handle leans to the fingertips, radians.
 */
export function shape(M, name, r, lean) {
  const H = HOLDS[name] || HOLDS.rest, kr = H.wrap ? Math.round(r / (0.002 * M.size)) : 0, kl = H.wrap ? Math.round(lean / 0.15) : 0, key = name + kr + ',' + kl;
  let out = M.cache.get(key); if (out && out.H === H) return out;
  r = kr * 0.002 * M.size; lean = kl * 0.15;
  out = []; out.H = H; const C = seat(M, r, new THREE.Vector3()), tan = Math.tan(lean), chain = [];
  for (let f = 0; f < 4; f++) {
    const F = M.F[f], k = H[KEYS[f]], a = [k[0], k[1], k[2]];
    if (H.wrap && H.free !== KEYS[f]) {
      const R = r * (1 + (1 / Math.cos(lean) - 1) * 0.7) + M.flesh + Math.abs(tan) * 0.0075 * M.size, cy = C.y, cx = C.x + (F.at[0].z - C.z) * tan;               // the handle where this finger crosses it
      let px = F.at[0].x, py = F.at[0].y, sum = 0;
      for (let j = 0; j < 3; j++) {
        const vx = cx - px, vy = cy - py, d = Math.max(Math.hypot(vx, vy), 1e-4), dir = Math.atan2(-vy, vx) - Math.asin(Math.min(1, R / d));   // the line that just touches
        const L = LIMITS.finger[j], want = clamp(dir - sum, L[0], L[1]); a[j] += (want - a[j]) * H.wrap; a[j] = clamp(a[j], L[0], L[1]); sum += a[j];
        px += Math.cos(sum) * F.len[j]; py -= Math.sin(sum) * F.len[j];
      }
    }
    const sp = clamp(k[3] || 0, -LIMITS.spread, LIMITS.spread), pts = [F.at[0].clone()], q = new THREE.Quaternion().setFromAxisAngle(Y, -sp), acc = q.clone();
    for (let j = 0; j < 3; j++) {
      _q.setFromAxisAngle(_e2, -a[j]); const joint = j ? _q.clone() : q.clone().multiply(_q); out.push(joint);
      acc.copy(j ? acc.multiply(_q) : joint); pts.push((j < 2 ? F.at[j + 1] : F.tip).clone().applyQuaternion(acc).add(pts[j]));
    }
    chain.push(pts);
  }
  const T = M.F[4], set = H.wrap ? reachThumb(M, C, r, lean, chain) : H.t; const p = []; thumb(T, set, p, out);
  M.cache.set(key, out); return out;
}
const _e2 = new THREE.Vector3(0, 0, 1);

/** The thumb's joints from its five numbers. pts gets the three joints and the tip. */
function thumb(T, t, pts, out) {
  const q = new THREE.Quaternion().setFromAxisAngle(_side, t[1]);                           // out of the palm
  q.multiply(_q2.setFromAxisAngle(Y, t[0])).multiply(_q2.setFromAxisAngle(_d.copy(T.at[1]).normalize(), -t[2]));   // across it, then a roll, so bending closes on the palm
  const a = new THREE.Quaternion().setFromAxisAngle(Y, t[3]), b = new THREE.Quaternion().setFromAxisAngle(Y, t[4]), w = q.clone();
  pts.length = 0; pts.push(T.at[0].clone()); pts.push(T.at[1].clone().applyQuaternion(w).add(pts[0])); w.multiply(a);
  pts.push(T.at[2].clone().applyQuaternion(w).add(pts[1])); w.multiply(b); pts.push(T.tip.clone().applyQuaternion(w).add(pts[2]));
  if (out) out.push(q, a, b);
}
const _d = new THREE.Vector3(), _side = new THREE.Vector3(1, 0, 0), _a = new THREE.Vector3(), _ab = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Vector3();
function segDist(p, a, b) { _ab.subVectors(b, a); const t = clamp(_a.subVectors(p, a).dot(_ab) / Math.max(1e-9, _ab.lengthSq()), 0, 1); return _a.copy(a).addScaledVector(_ab, t).distanceTo(p); }

/** Finds the five numbers that bring the thumb round the handle and onto it, or onto the fingers when they already cover it. */
function reachThumb(M, C, r, lean, chain) {
  const T = M.F[4], L = LIMITS.thumb, fl = M.flesh * 1.15, axis = _c.set(Math.sin(lean), 0, Math.cos(lean)).clone(), pts = [];
  const goal = new THREE.Vector3(), z = (M.F[0].at[0].z + M.F[1].at[0].z) / 2;
  goal.set(C.x + (z - C.z) * Math.tan(lean) + r * 0.35, C.y - r - fl, z);
  for (let n = 0; n < 6; n++) { let near = 9; for (let f = 0; f < 2; f++) for (let j = 0; j < 3; j++) near = Math.min(near, segDist(goal, chain[f][j], chain[f][j + 1])); if (near > fl + M.flesh) break; goal.y -= 0.004 * M.size; }
  const cost = (t) => {
    thumb(T, t, pts, null); let e = pts[3].distanceToSquared(goal) * 3 + pts[2].distanceToSquared(goal) * 0.15;
    for (let j = 1; j < 3; j++) for (let u = 0.25; u <= 1; u += 0.25) {
      _p.lerpVectors(pts[j], pts[j + 1], u); _ab.subVectors(_p, C); const d = Math.sqrt(Math.max(0, _ab.lengthSq() - _ab.dot(axis) ** 2)), in1 = r + fl - d;
      if (in1 > 0) e += in1 * in1 * 14;
      let near = 9; for (let f = 0; f < 2; f++) for (let k = 0; k < 3; k++) near = Math.min(near, segDist(_p, chain[f][k], chain[f][k + 1])); const in2 = (fl + M.flesh) * 0.9 - near; if (in2 > 0) e += in2 * in2 * 10;
    }
    return e + 2e-6 * M.size * (t[2] * t[2] + t[3] * t[3] * 0.5 + (t[4] - t[3]) ** 2);
  };
  let best = null, bc = 9;
  for (const start of M.last ? [M.last] : [[0.3, 0.6, 0.6, 0.35, 0.35], [0.6, 0.35, 0.3, 0.5, 0.5], [0, 0.85, 0.9, 0.6, 0.4]]) {   // later ones start from the one before: about a millisecond
    const t = start.slice(); let c = cost(t), step = M.last ? 0.12 : 0.22;
    for (let n = 0; n < 60 && step > 0.004; n++) {
      let moved = false;
      for (let i = 0; i < 5; i++) for (const s of [step, -step]) { const was = t[i]; t[i] = clamp(was + s, L[i][0], L[i][1]); const q = cost(t); if (q < c - 1e-12) { c = q; moved = true; } else t[i] = was; }
      if (!moved) step *= 0.5;
    }
    if (c < bc) { bc = c; best = t; }
  }
  return (M.last = best);
}
