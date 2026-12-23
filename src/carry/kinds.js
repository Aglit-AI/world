// =============================================================================
// carry/kinds.js — the loose things of Dwampville: measures, weight and where each one belongs. Pure, so the server reads it too.
// r: footprint radius. h: height. kg: weight. w, d: width and depth when it is not round. grip: a handle on top.
// The order of SPOTS is each thing's number in a shared world: append only.
// =============================================================================
export const KINDS = {
  pot:    { name: 'Clay pot',      r: 0.36, h: 0.78, kg: 6,   breaks: true, round: true },
  stone:  { name: 'River stone',   r: 0.28, h: 0.36, kg: 9.5, hits: true },
  crate:  { name: 'Plank crate',   r: 0.48, h: 0.62, kg: 18,  w: 0.9, d: 0.9, stacks: true },   // low enough to jump onto
  plum:   { name: 'Sunplum',       r: 0.18, h: 0.34, kg: 0.4, food: true, round: true },
  cap:    { name: 'Dewcap',        r: 0.2,  h: 0.36, kg: 0.3, food: true, round: true },
  log:    { name: 'Alder log',     r: 0.3,  h: 0.28, kg: 16,  w: 1.9, d: 0.28 },
  basket: { name: 'Reed basket',   r: 0.28, h: 0.44, kg: 2.6, w: 0.5, d: 0.38, grip: true },
  roll:   { name: 'Rolled mat',    r: 0.2,  h: 0.2,  kg: 2.4, w: 0.86, d: 0.2 },
  tub:    { name: 'Wash tub',      r: 0.36, h: 0.27, kg: 4.5, round: true, hat: true },
  bale:   { name: 'Hay bale',      r: 0.42, h: 0.5,  kg: 8.5, w: 0.86, d: 0.5 },
  block:  { name: 'Quarry block',  r: 0.55, h: 0.6,  kg: 74,  w: 1.15, d: 0.66 },
};
/** Near the spawn at (-18.6, 323). */
export const SPOTS = [
  ['pot', -13.6, 326.4], ['pot', -12.8, 327.3], ['pot', -12.4, 325.9],
  ['stone', -22.6, 329.8], ['stone', -23.6, 331.0], ['stone', -21.6, 331.6],
  ['crate', -15.6, 317.6], ['crate', -14.5, 317.8], ['crate', -16.2, 318.8],
  ['plum', -24.2, 320.6], ['plum', -24.9, 321.4],
  ['cap', -20.4, 335.6], ['cap', -19.6, 336.4],
  ['log', -26.4, 334.2], ['log', -27.2, 335.6], ['basket', -23.4, 319.4], ['roll', -11.8, 320.2], ['tub', -10.9, 328.8],
  ['bale', -28.4, 326.6], ['bale', -29.4, 327.8], ['block', -30.2, 331.4],
];
/** Measures for ways.js. */
export const measuresOf = (k) => ({ w: k.w || k.r * 2, h: k.h, d: k.d || k.r * 2, kg: k.kg, grip: k.grip, round: k.round });
