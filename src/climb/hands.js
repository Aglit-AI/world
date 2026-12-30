// =============================================================================
// World — climb/hands.js
// Palms on the real edge while hanging and pulling up, with the hand system (anime/hold/HOLD.md).
// =============================================================================
import * as THREE from 'three';
import { hold, release, holding } from '../anime/hold/index.js';

const WIDE = 0.23, spots = { left: new THREE.Object3D(), right: new THREE.Object3D() };
const targets = { left: { reach: spots.left, w: 1 }, right: { reach: spots.right, w: 1 } };
let on = null;                                          // the hero whose hands are ours now
/** Every frame: edge = { x, y, z, ux, uz } from the move, or null. */
export function rest(hero, edge) {
  if (on && (!edge || on !== hero)) { release(on); on = null; }
  if (!edge || !hero) return;
  targets.left.w = targets.right.w = edge.weight ?? 1;
  for (const side in spots) { const k = side === 'left' ? -WIDE : WIDE; spots[side].position.set(edge.x + edge.ux * 0.05 - edge.uz * k, edge.y + 0.02 + (edge.stride || 0)*(side === 'left' ? 1 : -1), edge.z + edge.uz * 0.05 + edge.ux * k); }
  if (on || holding(hero, 'left') || holding(hero, 'right')) return;
  on = hero; for (const side in spots) hold(hero, side, 'flat', null, targets[side]);
}
