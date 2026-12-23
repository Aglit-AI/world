// =============================================================================
// Aglit World — net/choice.js
// How this window plays: in a shared world (the default), in a private room of its own, or alone.
// Remembered on this device under its own key; the journey save is never touched.
// =============================================================================
const KEY = 'aglit-world.play';
export const CHOICES = ['world', 'private', 'alone'];
let held = '';                                             // this visit's pick, for when the device will not store it

export function choice() {
  let v = held;
  try { v = localStorage.getItem(KEY) || held; } catch { /* storage closed: the pick of this visit */ }
  return CHOICES.includes(v) ? v : 'world';
}
export function choose(v) {
  if (!CHOICES.includes(v)) return false;
  held = v;
  try { localStorage.setItem(KEY, v); } catch { /* private window: it holds for this visit only */ }
  return true;
}

/** Waiting before the next quiet try to find a shared world: half a minute, doubling, at most five minutes. */
export const FIRST_WAIT = 30000, LAST_WAIT = 300000;
export const nextWait = (w) => Math.min(LAST_WAIT, Math.max(FIRST_WAIT, w * 2));
