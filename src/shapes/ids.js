// =============================================================================
// shapes/ids.js — the creatures a player can be, by id, and the one check for a choice. Pure: no three.js, no DOM; the
// game server uses this file too. A choice is { s: id, k?: slime look }, or null for the hero's own shape.
// Ids are saved with the journey: add new ones, never rename or reuse one. What each one is: kinds.js.
// =============================================================================
import { cleanLook } from '../pet/look.js';

export const SHAPE_IDS = Object.freeze([
  'veyrhowl', 'slime', 'mudgulp', 'kilnwallow',
  'haybellow', 'kilnhorn', 'cragwhistle', 'mossmantle', 'thistlehop', 'conebrisk', 'wickfrog', 'cinderpip',
  'cluckhorn', 'plumebuck', 'kilnscale', 'domewaddle', 'curlbeak', 'ringstilt', 'hushfin', 'fleecoil', 'jackadune', 'mothkit', 'glimmerfrill',
  'quillbrock', 'kitemarten', 'quaglet', 'shagtusk', 'meermole', 'flaptoad', 'camadillo', 'marmopard', 'tapanda', 'ibeleon', 'huskibou', 'puffermine',
]);
const KNOWN = new Set(SHAPE_IDS);

/** Whatever comes in, out comes a complete, allowed choice or null. A slime's name is dropped: strangers never see words from it. */
export function cleanShape(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || typeof raw.s !== 'string' || !KNOWN.has(raw.s)) return null;
  if (raw.s !== 'slime') return { s: raw.s };
  const k = cleanLook(raw.k); delete k.name; delete k.stay;
  return { s: 'slime', k };
}
export const sameShape = (a, b) => JSON.stringify(a || null) === JSON.stringify(b || null);
