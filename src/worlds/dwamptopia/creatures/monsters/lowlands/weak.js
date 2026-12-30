// monsters/lowlands/weak.js — where a foe is soft. combat.js multiplies a hero's blow by weakPoint(); the server allows it up to def.weakMul.
import { G } from '../../../../../core.js';

/** Is this foe open right now to a blow from the hero on this screen? */
export function open(e) {
  const w = e && e.def && e.def.weak; if (!w || !w.when) return false;
  if (w.when === 'spent') return e.state === 'recover' || e._stun === true;
  const p = G.player.pos, dx = p.x - e.x, dz = p.z - e.z, l = Math.hypot(dx, dz) || 1;
  return (Math.sin(e.yaw) * dx + Math.cos(e.yaw) * dz) / l < -0.25;                          // behind
}
export const weakPoint = (e) => (open(e) ? e.def.weak.mul : 1);
