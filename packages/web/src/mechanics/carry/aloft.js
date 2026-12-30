// =============================================================================
// carry/aloft.js — a slime in the arms of a hero who glides away: it slips out, flies along on wings of its own (pet/soar.js) and comes back
// into the arms once both stand again. To the server it was carried all the time, so friends work out the same by themselves.
//   aloft(c, slot, dt)   c: the Carrier. True while the slime looks after itself; the arms are free so long.
// =============================================================================
import * as THREE from 'three';
import { soar, gliding } from '../../pets/soar.js';
import { DEFAULT_LOOK } from '../../pets/look.js';
import * as hands from './hands.js';

const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), CALM = { speed: 9, rain: false, idle: 0 };
export function aloft(c, slot, dt) {
  const T = c.thing; if (!T.live || !T.size) return false;
  if (!c.sky) {
    if (c.down || !gliding(slot, dt)) return false; const p = T.obj.position; _e.setFromQuaternion(T.obj.quaternion, 'YXZ');
    c.sky = { x: p.x, y: p.y, z: p.z, yaw: _e.y, s: 1, v: 0, k: T.gather, seen: false }; if (c.h) hands.drop(c.h); c.h = null;
  }
  const b = c.sky, look = T.look || DEFAULT_LOOK; soar(b, slot, 0, look, dt); if (!b.fly) { c.sky = null; c.back = true; T.scaleNow = 1; T.size(T.gather); return false; }
  c.t += dt; b.k += (1 - b.k) * (1 - Math.exp(-dt * 6)); b.v += (-150 * (b.s - 1) - 9 * b.v) * Math.min(dt, 0.034); b.s = Math.max(0.75, Math.min(1.25, b.s + b.v * Math.min(dt, 0.034)));
  c.at.set(b.x, b.y + 0.3, b.z); if (T.pre) T.pre(dt, c, CALM);
  T.size(b.k); T.scaleNow = b.k / T.gather; const w = 1 / Math.sqrt(b.s); if (T.squash) { T.squash.set(w, b.s, w); T.calm(false); }
  T.obj.position.copy(_v.set(b.x, b.y + 0.015 + (b.bob || 0), b.z)); T.obj.quaternion.copy(_q.setFromEuler(_e.set(b.lean || 0, b.yaw, b.roll || 0, 'YXZ'))); return true;
}
