// =============================================================================
// wood/rules.js - felling trees as plain numbers (WOOD.md). Pure: no three.js, no DOM. The game and the server read the same table.
// Metres and milliseconds.
// =============================================================================
export const KINDS = ['roundTree', 'blossomTree', 'pine', 'snowPine', 'willow', 'charTree'];      // the order is written into trees.js: append only
/** What a tree is called, and how tall its figure stands at size 1 (for where it falls). */
export const TREE = {
  roundTree: { name: 'Meadow Tree', tall: 6 }, blossomTree: { name: 'Blossom Tree', tall: 4.8 }, pine: { name: 'Pine', tall: 7.6 },
  snowPine: { name: 'Snow Pine', tall: 6.8 }, willow: { name: 'Fen Willow', tall: 5.4 }, charTree: { name: 'Charred Tree', tall: 4.6 },
};
export const WOOD = {
  REACH: 4.6,            // from the player to the trunk
  GAP: 280,              // between two blows that count
  BLOW: [1, 3, 5],       // what a blow takes off: any weapon, a plain axe, a good axe
  HEAL: 60000,           // a tree nobody hits for this long is whole again
  CREAK: 900, FALL: 1200, LIE: 1500,       // it creaks, topples, and lies there before it is logs
  BACK: [7 * 60000, 11 * 60000],           // until it stands again
  SPROUT: 0.45,          // share of that time after which the stump shows green
  LOG: 2,                // wood in one log
  LOG_LIFE: 5 * 60000, LOG_MINE: 12000,    // logs lie this long; the first moments they belong to who felled the tree
  LOGS: 120,             // lying about in one world
  TAKE: 3.6,             // from the player to a log
  SEED: 0.3,             // chance of a seed for each helper
  HOUR: 40,              // trees one player may fell in an hour
  DOWN: 160,             // stumps in one world: the oldest grows back early for one more
  GROVE: 40, GROVE_SHARE: 0.6,             // no more than this share of the trees within so many metres may be down at once
  GROW: 6 * 60000, OLD: 60 * 60000,        // a planted seed needs this long, and stands this long
  SAPS: 60, SAPS_EACH: 5, APART: 3,        // planted trees in one world, for each player, and metres to the next tree
  CRUSH: 0.12, CRUSH_WIDE: 1.5,            // share of a monster's health a trunk takes (never the last of it), and how wide it hits
};
export const hpOf = (scale) => Math.round(7 + 5 * scale);
export const logsOf = (scale) => (scale < 0.95 ? 2 : scale < 1.35 ? 3 : 4);
export const sticksOf = (scale) => (scale < 1.2 ? 2 : 3);
export const lengthOf = (kind, scale) => TREE[KINDS[kind]].tall * scale;

const it = (id, name, icon, desc, sell) => ({ id, name, type: 'material', rarity: 1, icon, desc, sell });
export const WOOD_ITEMS = Object.fromEntries([
  it('wood', 'Wood', 'log', 'A good honest piece of tree. Houses start as this. Fell a tree to get some: any weapon works, an axe is much faster.', 6),
  it('stick', 'Sticks', 'stick', 'What a tree drops on its way down. Handles, pegs, and arguments with small dogs.', 2),
  it('tree_seed', 'Tree Seed', 'seed', 'Falls out of a felled tree now and then. Plant it, and a tree stands there a few minutes later.', 10),
].map((i) => [i.id, i]));
Object.assign(WOOD_ITEMS.tree_seed, { type: 'seed', use: { plant: true } });      // the satchel offers Use: quests.useItem -> wood/index.js plant()
