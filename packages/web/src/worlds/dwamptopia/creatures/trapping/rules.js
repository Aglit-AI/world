// =============================================================================
// trapping/rules.js - traps as plain numbers (TRAPPING.md). Pure: no three.js, no DOM. The game and the server read the same table.
//   snare  a loop of living vine: quick to lay, holds one creature that walks       pit  dug and lidded with leaves: slow, holds longest, heavy ones too
//   net    four bent stakes and a net: catches up to three at once, flyers as well
// Metres and milliseconds.
// =============================================================================
export const TRAPS = {
  snare: { id: 'snare', item: 'trap_snare', r: 1.3, lay: 700, arm: 700, life: 180000, hold: 7000, most: 1, flyers: false, color: '#8fe07a', key: 'One creature, quick to lay' },
  pit: { id: 'pit', item: 'trap_pit', r: 1.7, lay: 1500, arm: 1200, life: 240000, hold: 11000, most: 1, flyers: false, heavy: true, color: '#f0b46a', key: 'Holds longest, heavy ones too' },
  net: { id: 'net', item: 'trap_net', r: 2.6, lay: 1000, arm: 900, life: 150000, hold: 5000, most: 3, flyers: true, color: '#8fd8ff', key: 'Up to three, flyers too' },
};
/** Hushing: a worn-down creature in a trap takes a bun, gets drowsy and goes home happy. It leaves more than one that fell. */
export const HUSH = {
  item: 'hush_bun', REACH: 8,       // metres from the player to the creature
  MS: 1700,                         // from the bun to the moment it is hushed; nothing can hurt it meanwhile
  WORN: { small: 0.4, strong: 0.28 },   // this share of its health or less: worn down. Animals need no wearing down
};
export const isWorn = (size, share) => share > 0 && share <= (HUSH.WORN[size] || 0);
export const TRAP_IDS = Object.keys(TRAPS);
export const LIMIT = {
  EACH: 3,            // traps one player may have lying about: the oldest folds up for a fourth
  ROOM: 60,           // in one world
  REACH: 4.5,         // from the player to where a trap is laid
  APART: 2.6,         // between two traps
  GREAT: 2500,        // a great foe is held this long the first time
  GREAT_WORN: 0.6,    // and each time only this share of the time before
  WORN: 0.7,          // the same for everything else
  LEAST: 800,         // shorter than this is no hold at all: it tears the trap to pieces
  HEAVY: 0.55,        // a strong creature in a trap that is not made for heavy ones
  REST: 4000,         // after a hold, nothing catches it for this long
  FORGET: 300000,     // and after this long it has forgotten what traps look like
};
/** How long a creature is held. size: 'small' | 'strong' | 'great'; n: how often a trap has caught it lately. 0: it breaks free at once. */
export function holdTime(kind, size, n) {
  const T = TRAPS[kind];
  const ms = size === 'great' ? LIMIT.GREAT * LIMIT.GREAT_WORN ** n : T.hold * (size === 'strong' && !T.heavy ? LIMIT.HEAVY : 1) * LIMIT.WORN ** n;
  return ms < LIMIT.LEAST ? 0 : Math.round(ms);
}

const it = (id, name, rarity, icon, desc) => ({ id, name, type: 'tool', rarity, icon, desc });
export const TRAP_ITEMS = Object.fromEntries([
  it('trap_snare', 'Loopvine Snare', 1, 'leaf', 'A vine that hugs whatever steps on it. Lay it with Tab and lead something over it.'),
  it('trap_pit', 'Leaf-Lid Pit', 2, 'mask', 'A folding spade and a very convincing lid of leaves. Holds longest, even heavy creatures.'),
  it('trap_net', 'Springnet', 2, 'filament', 'Four bent stakes with opinions. Catches up to three at once, and whatever flies past.'),
  it('hush_bun', 'Hush Bun', 1, 'bread', 'Warm, soft and impossible to stay angry at. For a tired creature in a trap: it naps, and leaves you more than it would in a fight.'),
].map((i) => [i.id, i]));
/** Made anywhere, from what the first camps and meadows give. n: how many one making gives. */
export const TRAP_RECIPES = {
  trap_snare: { n: 2, items: [['meadow_wheat', 2], ['puff_spore', 1]] },
  trap_pit: { n: 1, items: [['cracked_mask', 2], ['meadow_wheat', 2]] },
  hush_bun: { n: 2, items: [['sunberry', 1], ['meadow_wheat', 1]] },
  trap_net: { n: 1, items: [['cracked_mask', 1], ['lamp_oil', 1], ['meadow_wheat', 3]] },
};
/** What every journey finds in the bag, once. */
export const FIRST_KIT = [['trap_snare', 3], ['trap_pit', 1], ['trap_net', 2], ['hush_bun', 3]];
