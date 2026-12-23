// =============================================================================
// Aglitica: sounds/wood.js
// Felling a tree, made in code: the blade biting, the trunk giving way, leaves rushing, the landing, a log set down.
//   import { wood } from '../sounds/wood.js';
//   wood('wood_chop', { x, z, vol, pitch });      everything but the name is optional; without x and z it sounds at the hero
// An example of a feature with sounds of its own: write recipes from note, air and thud, and hand one to soundAt.
// =============================================================================
import { soundAt, note, air, thud } from './index.js';

const chop = (f, bright, chip) => (s) => {                         // edge, the hollow knock of the trunk, a flying chip
  air(s, bright, 900, 0, 0.05, 0.5, { q: 0.9, rise: 0.002 });
  note(s, 'triangle', [f * 1.5, f], 0, 0.13, 0.55, { rise: 0.002 }); note(s, 'sine', [f * 2.7, f * 2.4], 0, 0.06, 0.24, { rise: 0.002 });
  air(s, 3000, 2100, chip, 0.03, 0.14, { q: 3 });
};
const CHOPS = [chop(185, 3400, 0.09), chop(168, 2900, 0.12), chop(204, 3900, 0.075)];
const SOUNDS = {                                                   // level: evened out by measuring
  wood_creak: { reach: 45, level: 1.2, make: (s) => {                          // fibres letting go one by one, faster and higher, 1.2 seconds
    note(s, 'sawtooth', [70, 96, 150], 0, 1.2, 0.2, { cut: 700, wob: 0.12, rate: 23, rise: 0.25 });
    for (let i = 0; i < 13; i++) { const k = i / 13, at = 1.12 * (1 - (1 - k) ** 1.7); note(s, 'triangle', [300 + 380 * k, 240 + 300 * k], at, 0.035, 0.12 + 0.2 * k, { rise: 0.002 }); air(s, 1500 + 1200 * k, 1200, at, 0.025, 0.16 + 0.2 * k, { q: 2.5, rise: 0.002 }); }
  } },
  wood_rush: { reach: 45, level: 1.7, make: (s) => {                           // leaves and air, swelling as the crown comes down, 1 second
    air(s, 700, 2600, 0, 1, 0.42, { q: 0.6, rise: 0.6 }); air(s, 3600, 6200, 0.1, 0.9, 0.18, { q: 0.7, rise: 0.55 });
    for (let i = 0; i < 9; i++) air(s, 4200, 3000, 0.1 + i * 0.09, 0.05, 0.08 + i * 0.012, { q: 2 });
  } },
  wood_fall: { reach: 70, level: 0.5, make: (s) => {                           // the ground, the crack along the trunk, leaves settling
    thud(s, 0, 0.95, 0.75); note(s, 'sine', [74, 34], 0.01, 0.6, 0.5, { rise: 0.006 });
    air(s, 3800, 700, 0, 0.09, 0.6, { q: 0.8, rise: 0.002 }); note(s, 'triangle', [420, 170], 0, 0.12, 0.36, { rise: 0.002 });
    for (const at of [0.07, 0.13, 0.22]) air(s, 2600, 1300, at, 0.04, 0.26 - at * 0.5, { q: 2, rise: 0.002 });
    air(s, 3200, 1500, 0.12, 0.8, 0.16, { q: 0.6, rise: 0.05 });
  } },
  wood_log: { reach: 30, level: 0.9, make: (s) => {                            // two hollow knocks: one end, then the other
    for (const [at, f, v] of [[0, 150, 0.5], [0.09, 178, 0.3]]) { note(s, 'triangle', [f * 1.4, f], at, 0.12, v, { rise: 0.003 }); air(s, 700, 300, at, 0.07, v * 0.6, { type: 'lowpass', rise: 0.003 }); }
  } },
};
let last = 0;
const pick = (name) => { if (name !== 'wood_chop') return SOUNDS[name]; last = (last + 1 + (Math.random() * 2 | 0)) % 3; return { reach: 45, level: 0.8, make: CHOPS[last] }; };   // never the same chop twice in a row

export const WOOD_SOUNDS = ['wood_chop', ...Object.keys(SOUNDS)];
/** Returns true when it sounded (false: sound off, too far away, or an unknown name). */
export function wood(name, { x, z, vol = 1, pitch = 1 } = {}) {
  const w = pick(name); if (!w) return false;
  return soundAt(w.make, { x, z, vol: 0.6 * w.level * vol, reach: w.reach, pitch: pitch * (0.97 + Math.random() * 0.06) });
}
/** For the sound bench: render one into any audio context; n picks the chop. */
export function renderWood(ac, out, name, n = 0) { const s = { ac, g: out, t: 0, p: 1, end: 0 }; (name === 'wood_chop' ? CHOPS[n] : SOUNDS[name].make)(s); return s.end; }
