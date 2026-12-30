// mikelex/round.js: where Mikelex is on the round. It depends on the clock alone, so everybody in a shared world sees the same. Pure numbers.
import { MIKELEX } from './who.js';
import { seconds } from '../folk/day.js';

const S = MIKELEX.round.map(([x, z, wait, yaw, doing], i, all) => { const n = all[(i + 1) % all.length], len = Math.hypot(n[0] - x, n[1] - z); return { x: MIKELEX.x + x, z: MIKELEX.z + z, wait, yaw, doing, len, way: Math.atan2(n[0] - x, n[1] - z), time: wait + len / MIKELEX.pace }; });
export const LOOP = S.reduce((a, q) => a + q.time, 0);
const out = { x: 0, z: 0, yaw: 0, walking: false, doing: '', into: 0, stop: 0 };
/** hours: the clock of the game. Returns a shared object; into = seconds since this stop began. */
export function whereNow(hours) {
  let t = seconds(0, hours) % LOOP, i = 0; while (i < S.length - 1 && t >= S[i].time) t -= S[i++].time;
  const a = S[i], w = t - a.wait, k = w > 0 ? Math.min(1, w * MIKELEX.pace / a.len) : 0;
  out.stop = i; out.into = t; out.walking = w > 0; out.doing = w > 0 ? 'walk' : a.doing; out.yaw = w > 0 ? a.way : a.yaw; out.x = a.x + Math.sin(a.way) * a.len * k; out.z = a.z + Math.cos(a.way) * a.len * k;
  return out;
}
