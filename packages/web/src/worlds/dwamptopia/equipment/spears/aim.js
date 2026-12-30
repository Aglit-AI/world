// =============================================================================
// spears/aim.js - a tool for whoever changes a pose. In the running game, with a spear in hand:
//   (await import('/src/worlds/dwamptopia/equipment/spears/aim.js')).solve(__game.player.hum)      -> the new contents of wrist.js
// It puts the real body into each pose and turns the wrist until the shaft points straight ahead. Nothing in the game loads this file.
// =============================================================================
import * as THREE from 'three';
import { AIMED } from './poses.js';

/** Channels as numbered in player.js (section 4). */
const IDX = {}; 'by brx bry brz trx try trz hrx hry hrz alx aly alz el arx ary arz er llx llz kl lrx lrz kr wrx wry wrz fx fy fz sq bz'.split(' ').forEach((n, i) => { IDX[n] = i; });
export function solve(h) {
  const out = {}, a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), miss = {};
  for (const name in AIMED) {
    const { o, up } = AIMED[name];
    const point = (wx, wz) => {
      h.setAnim('idle'); h.setAnim('n1', { restart: true }); const def = h.atk, base = new Float32Array(def.ck[0].p); for (const ch in o) base[IDX[ch]] = o[ch]; base[IDX.wrx] = wx; base[IDX.wrz] = wz;
      h.atk = { ...def, ck: [{ t: 0, p: base }, { t: 1, p: base }] }; h.animSpeed = 0.001; for (let i = 0; i < 16; i++) h.update(1 / 30, 0);
      h.root.updateWorldMatrix(true, true); h.weapon.tip.getWorldPosition(a); h.weapon.obj.getWorldPosition(b); a.sub(b).normalize().applyQuaternion(h.root.getWorldQuaternion(q).invert());
      return [Math.atan2(a.x, a.z), Math.asin(a.y), a.x, a.z];
    };
    let wx = (o.arx || 0) + (o.er || 0) + 1.55 - (o.brx || 0) - up, wz = 0, best = null;
    const err = (r) => { const d = new THREE.Vector3(r[2], Math.sin(r[1]), r[3]); return Math.acos(Math.max(-1, Math.min(1, d.dot(new THREE.Vector3(0, Math.sin(up), Math.cos(up)))))); };
    for (let s of [0.6, 0.3, 0.15, 0.07, 0.03]) for (let n = 0; n < 6; n++) {
      if (!best) best = err(point(wx, wz)); let moved = false;
      for (const [dx, dz] of [[s, 0], [-s, 0], [0, s], [0, -s]]) { const e = err(point(wx + dx, wz + dz)); if (e < best - 1e-4) { best = e; wx += dx; wz += dz; moved = true; break; } }
      if (!moved) break;
    }
    out[name] = [+wx.toFixed(2), +wz.toFixed(2)]; miss[name] = +best.toFixed(2);
  }
  h.setAnim('idle'); return { WRIST: out, miss };
}
