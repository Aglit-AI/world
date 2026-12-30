// =============================================================================
// World: daylight/blend.js
// Weather as amounts instead of a name. Between two weathers the sky moves in stages: clouds gather, then the wind rises and the light
// dims, then the first drops fall. On the way out the rain thins first and the clouds part last.
// Pure: the server uses TURN and STRETCH, the check runs it in Node.
//   stage(from, to, k, out)     k 0..1 = how far the change is; from / to are sets of amounts (PURE[id])
//   nameAt(a, b, k)             which weather's name (and rules) counts by then
// =============================================================================
import { WEATHER } from '../../worlds/dwamptopia/content/data.js';
import { WEATHER_LOOK } from '../../characters/look/palette.js';

export const TURN = 100;                 // seconds from the first clouds to full rain, and back
export const STRETCH = 2.8;              // weathers last this much longer than data.js says, since the day became longer too
const LIGHT = ['density', 'light', 'key', 'grey', 'fog', 'lum'];
const FALL = ['rain', 'snow', 'ash', 'mist', 'storm'];
export const KEYS = ['cloud', 'wind', 'clear', ...LIGHT, ...FALL];
const WIND = { storm: 1.7, rain: 1.15, snow: 0.95, ashfall: 0.95 }, DROPS = { rain: { rain: 0.8 }, storm: { rain: 1, storm: 1 }, snow: { snow: 1 }, ashfall: { ash: 1 }, mist: { mist: 1 } };
/** Every weather in full: what the painted sky needs (density .. cloud), what world.js needs (fog, lum, wind) and what falls. */
export const PURE = {};
for (const id in WEATHER) PURE[id] = { ...(WEATHER_LOOK[id] || WEATHER_LOOK.clear), fog: WEATHER[id].fog, lum: WEATHER[id].light, wind: WIND[id] || 0.7, clear: id === 'clear' ? 1 : 0, rain: 0, snow: 0, ash: 0, mist: 0, storm: 0, ...DROPS[id] };

const step = (a, b, k) => { const t = k <= a ? 0 : k >= b ? 1 : (k - a) / (b - a); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
export const blank = () => ({ ...PURE.clear });
export function stage(A, B, k, out) {
  const worse = B.cloud >= A.cloud, cloud = worse ? step(0, 0.6, k) : step(0.4, 1, k), wind = worse ? step(0.2, 0.75, k) : step(0.15, 0.8, k), light = worse ? step(0.15, 0.95, k) : step(0.05, 0.85, k);
  out.cloud = lerp(A.cloud, B.cloud, cloud); out.wind = lerp(A.wind, B.wind, wind); out.clear = lerp(A.clear, B.clear, cloud);
  for (const n of LIGHT) out[n] = lerp(A[n], B[n], light);
  for (const n of FALL) out[n] = A[n] > 0 && B[n] > 0 ? lerp(A[n], B[n], step(0.2, 0.9, k)) : A[n] * (1 - step(0, 0.45, k)) + B[n] * step(0.5, 1, k);
  return out;
}
/** The name changes with the first drops, and on the way out when the last ones have fallen. */
export const nameAt = (a, b, k) => (k < (PURE[b] && PURE[a] && PURE[b].cloud >= PURE[a].cloud ? 0.55 : 0.4) ? a : b);
