// =============================================================================
// carry/grip.js — where the palms go: on the real surface of the thing, found once when it is picked up or held another way.
//   measure(obj)                      size and middle of what is really there, in the object's own space
//   grips(obj, box, spot, out)        spot from ways.js place(): out.L / out.R = { p, n } (point and outward direction, object space) or null
// Rays go from outside towards the thing; the first surface they meet is where the palm lies. A miss falls back to its box.
// =============================================================================
import * as THREE from 'three';

const _b = new THREE.Box3(), _b1 = new THREE.Box3(), _m = new THREE.Matrix4(), _inv = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _o = new THREE.Vector3(), _d = new THREE.Vector3(), _n3 = new THREE.Matrix3();
const ray = new THREE.Raycaster();
/** Solid parts only: no ink lines, shadows, glows or marks. */
export function solids(obj) {
  const out = [];
  obj.traverse((o) => { if (!o.isMesh || !o.geometry || o.userData.isOutline || o.userData.noGrip) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || m.isOutline || m.side === THREE.BackSide || (m.transparent && m.opacity < 0.5)) return; out.push(o); });
  return out;
}
/** Box in the object's own space (its root's turn and place left out, its scale kept): { w, h, d, mid } */
export function measure(obj) {
  obj.updateWorldMatrix(true, true); own(obj); _b.makeEmpty();
  for (const o of solids(obj)) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); _b1.copy(o.geometry.boundingBox).applyMatrix4(_m.multiplyMatrices(_inv, o.matrixWorld)); _b.union(_b1); }
  if (_b.isEmpty()) _b.set(_o.set(-0.2, 0, -0.2), _d.set(0.2, 0.4, 0.2));
  const c = _b.getCenter(new THREE.Vector3()), s = _b.getSize(new THREE.Vector3());
  return { w: s.x, h: s.y, d: s.z, mid: c };
}
/** _inv: world -> metres along the object's own axes. */
function own(obj) { obj.matrixWorld.decompose(_o, _q, _s); _inv.compose(_o, _q, _s.set(1, 1, 1)).invert(); }

/**
 * The surface where the way wants the hand; when the arm is too short for that, along the thing towards the shoulder until it reaches.
 * spot.arms: { L, R: shoulder in hero space, reach: metres }
 */
function one(obj, list, box, spot, h, left) {
  if (!h) return null; const A = spot.arms; if (!A) return cast(obj, list, box, spot, h);
  const H = spot.half, S = left ? A.L : A.R, near = [(S[0] - spot.x) / H.x, (S[1] - spot.y) / H.y, (S[2] - spot.z) / H.z].map((v) => Math.max(-0.88, Math.min(0.88, v))), d = [0, 1, 2].map((i) => h[1][i] - h[0][i]), along = [H.x, H.y, H.z];
  let len = 0; for (let i = 0; i < 3; i++) len = Math.max(len, Math.abs(d[i] * along[i])); let best = null, bd = 1e9;
  for (let t = 0; t <= 1.001; t += 0.2) {
    const a = h[0].slice(), b = h[1].slice(); for (let i = 0; i < 3; i++) { if (Math.abs(d[i] * along[i]) > len * 0.7) continue; const by = (near[i] - b[i]) * t; a[i] += by; b[i] += by; }
    const g = cast(obj, list, box, spot, [a, b]); _o.copy(g.p).sub(box.mid).applyQuaternion(_q.setFromEuler(_e.set(spot.rx, spot.ry, spot.rz, 'YXZ'))); const far = Math.hypot(_o.x + spot.x - S[0], _o.y + spot.y - S[1], _o.z + spot.z - S[2]) + (g.miss ? 1 : 0);      // past a round body there is only air: rather a longer reach
    if (far < bd - 0.004) { bd = far; best = g; } if (far <= A.reach) return g;
  }
  return best;
}
function cast(obj, list, box, spot, h) {
  // hero space (relative to the middle, in half sizes) -> object space
  _q.setFromEuler(_e.set(spot.rx, spot.ry, spot.rz, 'YXZ')).invert();
  const H = spot.half, from = new THREE.Vector3(h[0][0] * H.x + 0.003, h[0][1] * H.y + 0.002, h[0][2] * H.z + 0.004), to = new THREE.Vector3(h[1][0] * H.x, h[1][1] * H.y, h[1][2] * H.z), dir = to.clone().sub(from).normalize();
  from.addScaledVector(dir, -2.5).applyQuaternion(_q).add(box.mid); dir.applyQuaternion(_q);
  obj.updateWorldMatrix(true, true); own(obj); _m.copy(_inv).invert();
  ray.set(_o.copy(from).applyMatrix4(_m), _d.copy(dir).transformDirection(_m)); ray.far = 6;
  const hit = ray.intersectObjects(list, false)[0];
  if (hit && hit.face) {
    const n = hit.face.normal.clone().applyNormalMatrix(_n3.getNormalMatrix(hit.object.matrixWorld)).transformDirection(_inv); if (n.dot(dir) > 0) n.negate();
    n.lerp(dir.clone().negate(), 0.35).normalize();                         // bumps and planks do not twist the hand
    return { p: hit.point.clone().applyMatrix4(_inv), n };
  }
  const p = to.applyQuaternion(_q).add(box.mid), n = dir.clone().negate();   // the box, along the ray
  let far = 9; for (const k of ['x', 'y', 'z']) if (Math.abs(n[k]) > 1e-3) { const half = (k === 'x' ? box.w : k === 'y' ? box.h : box.d) / 2, a = (Math.sign(n[k]) * half + box.mid[k] - p[k]) / n[k]; if (a >= 0) far = Math.min(far, a); }
  return { p: p.addScaledVector(n, far < 9 ? far : 0), n, miss: true };
}
export function grips(obj, box, spot, out = {}, parts = null) {
  const list = parts || solids(obj); for (const o of list) if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
  out.L = one(obj, list, box, spot, spot.L, true); out.R = one(obj, list, box, spot, spot.R, false); return out;
}
