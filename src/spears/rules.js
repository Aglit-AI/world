// =============================================================================
// spears/rules.js - the spear as plain data (SPEARS.md). Pure: no imports, no three.js, no DOM; the game and the server read the same numbers.
//   thrusts   the longest reach of any blade, and the narrowest: three thrusts, then a leap that comes down point first
//   guarded   an attack right after the parry button: a short poke from behind the shaft
//   charge    hold the attack button: a run behind the lowered point, seven metres
//   throw     the key above Tab, or the thumb button: it sticks where it lands. The same again pulls it back through whatever is between
// The form is that of a hero's kit in data.js. A throw and a pull are told to others as a charged attack with a number of their own (ALT.i).
// =============================================================================
const line = (length, width) => ({ type: 'line', length, width });
const hit = (t, mult, shape, poise, heavy) => ({ t, mult, shape, element: 'none', poise, ...(heavy ? { heavy: true } : {}) });

/** Moves that take the place of the ordinary one for a moment. i: the number others are told; the server allows them as charged attacks. */
export const ALT = {
  poke: { i: 0, anim: 'poke', dur: 0.36, cancel: 0.24, iframes: [0, 0.24], hits: [hit(0.12, 0.56, line(4.6, 1.3), 26)] },
  throw: { i: 1, anim: 'throw', dur: 0.62, cancel: 0.46, stamina: 10, far: true,
    hits: [hit(0.31, 1.2, { type: 'proj', speed: 34, radius: 0.5, life: 0.8, gravity: 4, visual: 'spear' }, 36, true)] },
  pull: { i: 2, anim: 'pull', dur: 0.5, cancel: 0.34, hits: [] },
};
export const SPEAR = {
  normal: [
    { anim: 'n1', dur: 0.48, cancel: 0.31, motion: { t0: 0.05, t1: 0.17, dist: 0.7 }, hits: [hit(0.17, 0.56, line(5.0, 1.2), 14)] },
    { anim: 'n2', dur: 0.48, cancel: 0.31, motion: { t0: 0.05, t1: 0.17, dist: 0.7 }, hits: [hit(0.17, 0.58, line(5.0, 1.2), 14)] },
    { anim: 'n3', dur: 0.66, cancel: 0.46, motion: { t0: 0.05, t1: 0.34, dist: 1.1 }, hits: [hit(0.15, 0.36, line(5.2, 1.3), 10), hit(0.35, 0.44, line(5.4, 1.3), 16)] },
    { anim: 'n4', dur: 0.98, cancel: 0.7, motion: { t0: 0.12, t1: 0.46, dist: 2.8, hop: 1.5 }, hits: [hit(0.48, 1.12, { type: 'circle', radius: 2.7, offset: 1.8 }, 42, true)] },
  ],
  charged: { anim: 'charged', dur: 1.02, cancel: 0.78, stamina: 24, motion: { t0: 0.14, t1: 0.62, dist: 7 },
    hits: [hit(0.24, 0.4, line(4.4, 1.7), 16), hit(0.4, 0.4, line(4.4, 1.7), 16), hit(0.58, 0.68, line(4.8, 1.9), 40, true)],
    name: 'Long Run', desc: 'Lowers the spear and runs 7 m behind its point, striking three times for 148% ATK.',
    alts: [null, ALT.throw, ALT.pull] },
  plunge: { mult: 1.55, radius: 3.0, poise: 48 },
  element: 'none',
  text: 'Lowers the spear and runs 7 m behind its point, striking three times for 148% ATK. The key above Tab throws the spear, again pulls it back.',
};
export const FLIGHT = { BACK: 30, MULT: 0.8, POISE: 24, KEEP: 20, FAR: 26 };       // pulled back at m/s with this strength; seconds it stays stuck; metres after which it comes by itself

const wp = (id, name, rarity, atk, sub, passive, desc) => ({ id, name, type: 'spear', rarity, atk, sub, passive, desc });
export const SPEARS = Object.fromEntries([
  wp('reedpoint', 'Reedpoint', 1, 18, null, null, 'A long reed, a sharp stone and a good knot. Keeps trouble at arm\'s length, and then some.'),
  wp('lanternpike', 'Lanternpike', 2, 24, { energyRate: 0.08 }, null, 'It was made to reach the high dwamps. Everything it reaches lights up a little.'),
  wp('thornlance', 'Thornlance', 3, 29, { crit: 0.07 },
    { kind: 'onKill', healFrac: 0.05, name: 'Sharp Kindness', text: 'Defeating a foe heals the wielder for 5% of max HP.' }, 'Grown, not forged. In spring the shaft tries to flower, always at a bad moment.'),
  wp('tideneedle', 'Tideneedle', 4, 34, { critDmg: 0.24 },
    { kind: 'afterSkill', dur: 10, stats: { atkPct: 0.18 }, name: 'Undertow', text: 'After an elemental skill: ATK +18% for 10 s.' }, 'Thrown at the sea it always comes back with the next wave. Usually wet, sometimes with a fish.'),
].map((w) => [w.id, w]));
/** Looks: blade, shaft, light. head: which point it carries (look.js). */
export const LOOKS = {
  reedpoint: { a: '#aeb6ad', b: '#c9ae6a', glow: '#f3e3a0', head: 'stone' }, lanternpike: { a: '#f2c65c', b: '#6b4632', glow: '#ffb84a', head: 'lamp' },
  thornlance: { a: '#d9eecb', b: '#5c7f45', glow: '#ff8fb0', head: 'thorn' }, tideneedle: { a: '#c4f0f4', b: '#2f6d8f', glow: '#6fe6ff', head: 'wave' },
};
/** What they are made of (craft/recipes.js FOUND). The first comes from what the first camps and meadows give. */
export const SPEAR_COST = {
  reedpoint: [['skyiron_ore', 1], ['meadow_wheat', 4], ['cracked_mask', 1]],
  lanternpike: [['skyiron_ore', 3], ['lamp_oil', 3], ['cracked_mask', 2]],
  thornlance: [['starsteel_ingot', 2], ['puff_spore', 4], ['stalker_fang', 2]],
  tideneedle: [['starsteel_ingot', 3], ['lurker_scale', 4], ['hollow_core', 1], ['insight_scroll', 1]],
};
