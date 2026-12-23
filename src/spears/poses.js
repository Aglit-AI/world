// =============================================================================
// spears/poses.js - how a body moves with a spear (SPEARS.md). Keyed poses in the form of ATTACKS in player.js; pure data.
// A thrust starts in the back foot: hands drawn to the hip, then everything goes forward along one line. The shaft stays level because the
// wrist comes from WRIST, which aim.js works out on the real body: change a pose, run that again. The other hand finds the shaft by itself.
// =============================================================================
import { WRIST } from './wrist.js';
/** name -> { o: the pose, up: radians the point is raised above straight ahead }, for aim.js. */
export const AIMED = {};
const level = (name, o, up = 0) => { AIMED[name] = { o, up }; const w = WRIST[name] || [(o.arx || 0) + (o.er || 0) + 1.55 - (o.brx || 0) - up, 0]; return { ...o, wrx: w[0], wrz: w[1] }; };

export const STANCE = level('stance', { bry: -0.55, hry: 0.5, llx: 0.42, kl: 0.4, lrx: -0.38, kr: 0.42, by: -0.09, arx: 0.2, ary: 0.2, er: 1.35, alx: 0.95, aly: 0.55, el: 0.55 }, 0.12);
// drawn back to the hip, and the whole body behind the point
const BACK = { bry: -0.95, try: -0.3, hry: 0.75, llx: 0.3, kl: 0.55, lrx: -0.25, kr: 0.6, by: -0.13, arx: -0.55, ary: 0.1, er: 1.75, alx: 1.1, aly: 0.35, el: 0.35 }, back = level('back', BACK, 0.03);
const OUT = { bry: 0.3, try: 0.35, hry: -0.1, brx: 0.24, hrx: -0.2, llx: 0.95, kl: 0.75, lrx: -0.75, kr: 0.22, by: -0.17, arx: 1.45, ary: 0.2, er: 0.05, alx: 0.7, aly: 0.75, el: 1.05 }, out = level('out', OUT);
const high = level('high', { bry: -0.8, try: -0.25, hry: 0.65, llx: 0.35, kl: 0.4, lrx: -0.3, kr: 0.45, by: -0.05, arx: 0.35, ary: -0.1, er: 2.15, alx: 1.5, aly: 0.4, el: 0.4 }, -0.18);
const outHigh = level('outHigh', { bry: 0.2, try: 0.3, hry: 0, brx: 0.18, hrx: -0.15, llx: 0.8, kl: 0.6, lrx: -0.6, kr: 0.25, by: -0.1, arx: 1.75, ary: 0.15, er: 0.05, alx: 1.1, aly: 0.7, el: 0.85 }, -0.1);
const run = (a) => level(a > 0 ? 'runL' : 'runR', { bry: -0.15, hry: 0.1, brx: 0.42, hrx: -0.35, by: -0.12, arx: 0.55, ary: 0.2, er: 1.0, alx: 1.05, aly: 0.6, el: 0.5, llx: a, kl: a > 0 ? 0.5 : 0.9, lrx: -a, kr: a > 0 ? 0.9 : 0.5 }, -0.04);

export const MOVES = {
  n1: { len: 0.48, keys: [[0.16, back], [0.35, out, 1], [0.6, { _: 1, by: -0.15 }], [1, {}]] },
  n2: { len: 0.48, keys: [[0.16, high], [0.35, outHigh, 1], [0.6, { _: 1 }], [1, {}]] },
  // two in one breath: short, then long
  n3: { len: 0.66, keys: [[0.1, back], [0.23, level('short', { ...OUT, brx: 0.12 }), 1], [0.38, { ...back, by: -0.16 }], [0.53, { ...out, llx: 1.1, by: -0.21 }, 1], [0.74, { _: 1 }], [1, {}]] },
  // off the ground, knees up, and down on the point
  n4: { len: 0.98, keys: [
    [0.13, { ...back, by: -0.3, kl: 1.1, kr: 1.1, llx: 0.7, lrx: 0.3 }],
    [0.32, level('leapUp', { bry: -0.2, hry: 0.1, brx: -0.2, hrx: 0.25, arx: 2.5, ary: 0.1, er: 0.75, alx: 2.4, aly: 0.3, el: 0.6, llx: 1.0, kl: 1.5, lrx: 0.3, kr: 1.4, by: 0.02, sq: 0.04 }, -0.45)],
    [0.49, level('leapDown', { bry: 0, hry: 0, brx: 0.5, hrx: -0.35, arx: 1.0, ary: 0.25, er: 0.35, alx: 1.0, aly: 0.6, el: 0.8, llx: 1.0, kl: 1.0, lrx: -0.4, kr: 1.0, by: -0.34 }, -0.75), 1],
    [0.7, { _: 1 }], [1, {}]] },
  charged: { len: 1.02, keys: [
    [0.13, { ...back, by: -0.24, kl: 0.9, kr: 0.9 }],
    [0.22, run(0.95), 1], [0.32, run(-0.95)], [0.42, run(0.95)], [0.51, run(-0.95)],
    [0.6, level('end', { ...OUT, llx: 1.15, by: -0.24, brx: 0.34 }), 1], [0.78, { _: 1 }], [1, {}]] },
  // the throw: turned side on, the arm behind the ear, then the whole body after it
  throw: { len: 0.62, keys: [
    [0.3, level('aim', { bry: -1.15, try: -0.35, hry: 1.0, brx: -0.14, llx: 0.5, kl: 0.3, lrx: -0.3, kr: 0.75, by: -0.1, arx: 1.1, arz: 0.95, er: 2.0, alx: 1.5, aly: 0.2, el: 0.1 }, 0.1)],
    [0.5, { bry: 0.55, try: 0.45, hry: -0.35, brx: 0.36, hrx: -0.25, llx: 0.95, kl: 0.6, lrx: -0.7, kr: 0.35, by: -0.12, arx: 1.35, ary: 0.5, er: 0.05, alx: -0.6, alz: 0.55, el: 0.6 }, 1],
    [0.74, { _: 1, arx: 0.7 }], [1, { arx: 0.1, er: 0.4, alx: 0.1, el: 0.4 }]] },
  // the call back: an open hand, a tug, and the catch
  pull: { len: 0.5, keys: [
    [0.24, { bry: 0.25, hry: -0.15, arx: 1.5, ary: 0.1, er: 0.05, alx: -0.2, alz: 0.4, el: 0.5, llx: 0.4, kl: 0.4, lrx: -0.35, kr: 0.4, by: -0.1 }],
    [0.55, { bry: -0.6, try: -0.25, hry: 0.45, brx: -0.1, arx: 0.2, er: 1.7, alx: -0.1, alz: 0.4, el: 0.7, llx: 0.45, kl: 0.55, lrx: -0.3, kr: 0.6, by: -0.14 }, 1],
    [1, {}]] },
};
MOVES.poke = { len: 0.36, keys: [[0.12, { ...STANCE, by: -0.14 }], [0.34, level('poke', { ...OUT, brx: 0.1, llx: 0.6, by: -0.14 }), 1], [1, {}]] };

/** Puts them into player.js's tables before those are compiled. Skills and bursts with a spear are those with a glaive. */
export function addSpear(stances, attacks) {
  stances.spear = STANCE;
  const s = attacks.spear = { ...MOVES };
  for (const k in attacks.glaive) if (!s[k] && (k.startsWith('skill') || k.startsWith('ult'))) s[k] = attacks.glaive[k];
  if (!s['skill@glaive']) { s['skill@glaive'] = attacks.glaive.skill; s['ult@glaive'] = attacks.glaive.ult; }
}
