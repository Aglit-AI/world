// =============================================================================
// potions/list.js — every potion and healing skill, as plain numbers. Pure: no three.js, no DOM.
// src/worlds/dwamptopia/content/data.js puts the items, recipes and Gen's stock on sale; server/heals.mjs reads the same numbers, so what a potion
// restores is never taken from a message. Healing is a share of the drinker's full health.
//   kind 'heal'  frac at once                 'over'  frac a second, for `ticks` seconds
//   kind 'wind'  stamina back, plus a buff    'buff'  a short buff
//   kind 'throw' frac to everybody within `radius` of where it lands, at most `range` metres away
// Potions of one group share their rest: `cd` seconds after any of them.
// =============================================================================
export const POTIONS = {
  dewpetal: { id: 'dewpetal', item: 'potion_dewpetal', kind: 'heal', group: 'mend', cd: 14, frac: 0.35, color: '#7fe39a', key: 'Heals 35%' },
  slowbell: { id: 'slowbell', item: 'potion_slowbell', kind: 'over', group: 'mend', cd: 14, frac: 0.06, ticks: 10, color: '#b6e26a', key: '6% a second, 10 s' },
  larkwater: { id: 'larkwater', item: 'potion_larkwater', kind: 'wind', group: 'brisk', cd: 20, color: '#8fd8ff', key: 'Stamina back' },
  coalsip: { id: 'coalsip', item: 'potion_coalsip', kind: 'buff', group: 'brisk', cd: 20, color: '#ff8a5a', key: 'Attack +22%, 20 s' },
  shellmilk: { id: 'shellmilk', item: 'potion_shellmilk', kind: 'buff', group: 'brisk', cd: 20, color: '#e8d3ac', key: 'Defence +40%, 20 s' },
  petalflask: { id: 'petalflask', item: 'potion_petalflask', kind: 'throw', group: 'mend', cd: 14, frac: 0.28, radius: 5, range: 16, color: '#ff9fc0', key: 'Throw: heals 28% around it' },
};
export const POTION_IDS = Object.keys(POTIONS);
export const BY_ITEM = Object.fromEntries(POTION_IDS.map((id) => [POTIONS[id].item, POTIONS[id]]));

const it = (id, name, rarity, desc, price, use) => ({ id, name, type: 'potion', rarity, icon: 'phial', desc, price, use: { potion: true, target: 'party', ...use } });
export const POTION_ITEMS = Object.fromEntries([
  it('potion_dewpetal', 'Dewpetal Draught', 2, 'Sunberries steeped overnight under a puff spore. Heals 35% of full health in one swallow.', 90),
  it('potion_slowbell', 'Slowbell Cordial', 2, 'Fen Lotus in dark honey. It takes its time: 6% of full health a second for ten seconds.', 110),
  it('potion_larkwater', 'Larkwater', 2, 'Frostmint water with a wisp thread fizzing in it. All stamina back, and stamina costs a fifth less for 20 seconds.', 90, { buff: { id: 'potion_wind', name: 'Lark-Lunged', dur: 20, stats: { staminaSave: 0.2 } } }),
  it('potion_coalsip', 'Coalsip', 3, 'Ashpepper on a cold fang. The fang stops it catching fire. Mostly. A short, hot burst of strength.', 150, { buff: { id: 'potion_strength', name: 'Coals in the Belly', dur: 20, stats: { atkPct: 0.22 } } }),
  it('potion_shellmilk', 'Shellmilk', 3, 'Ground Shellback plate stirred into wheat milk. Chalky. For a short while so are you.', 150, { buff: { id: 'potion_guard', name: 'Shell-Skinned', dur: 20, stats: { defPct: 0.4 } } }),
  it('potion_petalflask', 'Petalburst Flask', 3, 'Do not drink, throw. It bursts into warm petals and heals 28% of full health for every friend standing close to it.', 160),
].map((i) => [i.id, i]));
const rc = (id, n, ingredients) => ({ id, result: [id, n], ingredients, known: true });
/** Brewed at any cookpot, known from the start: gathered plants plus something a monster leaves behind. */
export const POTION_RECIPES = Object.fromEntries([
  rc('potion_dewpetal', 2, [['sunberry', 3], ['puff_spore', 1]]),
  rc('potion_slowbell', 2, [['fen_lotus', 1], ['honeycomb', 1], ['lurker_scale', 1]]),
  rc('potion_larkwater', 2, [['frostmint', 1], ['wisp_filament', 1]]),
  rc('potion_coalsip', 2, [['ashpepper', 2], ['stalker_fang', 1]]),
  rc('potion_shellmilk', 2, [['meadow_wheat', 3], ['shell_plate', 1]]),
  rc('potion_petalflask', 2, [['glowcap', 1], ['sunberry', 2], ['puff_spore', 2]]),
].map((r) => [r.id, r]));
/** On Gen's shelf, after what is there already (a save remembers sold units by position). */
export const POTION_STOCK = Object.values(POTION_ITEMS).map((i) => ({ item: i.id, price: i.price, stock: i.rarity > 2 ? 3 : 5 }));

/** Hero skills that heal: Maren mends her party and everybody near her. data.js puts these into her kit. */
export const WARD_MEND = { kind: 'mend', radius: 9, frac: 0.12 };
export const SKILL_HEALS = {
  maren: {
    skill: { radius: WARD_MEND.radius, frac: WARD_MEND.frac, delay: 0.3, ticks: 1, tick: 1 },
    ult: { radius: 9, frac: 0.04, delay: 0.9, ticks: 10, tick: 1 },
  },
};
