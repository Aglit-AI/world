// Room pasture slots hold public animal appearances only. No account ids, pet names or inventory.
import { KIND } from './kinds.js';

export const FARM = { x: -14, z: 353, reach: 36 };
const starters = ['chicken', 'bunhen', 'axolay', 'squirrelhen'];
export const nearFarm = (p) => Math.hypot(p.x - FARM.x, p.z - FARM.z) < FARM.reach;
export function animal(q) {
  return q && typeof q.k === 'string' && Object.hasOwn(KIND, q.k) ? { k: q.k, b: q.b === 1 ? 1 : 0 } : null;
}
export const herd = (raw) => starters.map((k, i) => animal(raw?.[i]) || { k, b: 0 });
