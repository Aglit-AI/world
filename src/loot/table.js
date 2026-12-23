// =============================================================================
// loot/table.js - what every foe leaves behind, in one place. Pure data and arithmetic: the game, the forge and the server all read it.
//
//   AMOUNTS   how many pieces a small foe, a strong one and a boss leave. Change the numbers here and every foe follows.
//   LOOT      one row per foe: { size, common, second, rare, more }. common and rare are its own; more is what else it brings.
//   burst()   the pieces one fall leaves, from a seed. In the shared world the server sends the seed with the fall and names who helped,
//             so it decides what each helper gets; alone the game draws its own seed.
//
// A new foe needs one row. The pieces are thrown with emit('drop:spawn', { x, y, z, glint, items: burst(...) }) (quests.js lets them
// bounce, shine and fly to the hero, and says it all in one line).
// =============================================================================

export const AMOUNTS = {
  small:  { common: [2, 3], second: [1, 2], rare: [1, 1], rareChance: 0.35, skilled: 0.75 },     // 3 to 5 pieces, sometimes a rare one on top
  strong: { common: [4, 6], second: [2, 4], rare: [1, 1], rareChance: 1, skilled: 1 },           // 6 to 10 and always a rare one
  boss:   { common: [6, 8], second: [3, 5], rare: [1, 2], rareChance: 1, skilled: 1, extra: 1 },  // 10 to 20, two of them its own
};

const item = (id, name, rarity, icon, desc, part) => ({ id, name, type: 'material', rarity, icon, desc, sell: [0, 12, 30, 80, 260, 500][rarity], part });
/** Materials that exist only here: each kind's own common or rarer piece. part: how the forge uses it (gearparts.js). */
const OWN = [
  item('zean_stitch', 'Neverending Stitch', 3, 'filament', 'Pull on one end and a glove grows on the other.', { slots: ['grip', 'finish'], elem: 'bloom', wrap: 'corded', tint: '#bc66b4', word: 'Knitted' }),
  item('dawn_mane', 'Dawn Mane', 4, 'filament', 'One warm streak of sunrise from Veyrhowl’s mane.', { slots: ['grip', 'finish'], elem: 'lumen', wrap: 'bound', tint: '#ffb969', word: 'Dawn' }),
  item('mon_watchwood', 'Watchwood', 3, 'shard', 'Knock twice and it knocks back.', { slots:['grip','head'], elem:null, tint:'#bd652b', word:'Knocking' }),
  item('mon_watchbat', 'Midnight Bat', 5, 'core', 'The whole village is awake now.', { slots:['core'], elem:'volt', tint:'#ebad50', word:'Midnight' }),
  item('mon_royal', 'Royal Gambit', 5, 'core', 'One move ahead of the other pieces.', { slots:['core'], elem:'rime', tint:'#83dfee', word:'Royal' }),
  item('mon_chiming_tile', 'Chiming Tile', 3, 'shard', 'A red roof tile that hums on the hour.', { slots: ['head', 'finish'], elem: null, shape: 'broad', tint: '#c94737', word: 'Chiming' }),
  item('mon_clock_spring', 'Supper Spring', 4, 'filament', 'Uncoils whenever dinner is served.', { slots: ['grip', 'finish'], elem: 'volt', wrap: 'corded', tint: '#238878', word: 'Clockwork' }),
  item('mon_late_key', 'Key of the Thirteenth Hour', 5, 'core', 'One extra hour, beautifully wrapped. Always arrives late.', { slots: ['core'], elem: 'volt', tint: '#ffc248', word: 'Thirteenth' }),
  item('gloom_wick', 'Stolen Wick', 3, 'filament', 'A dwamp wick a Gloomkin carried like a treasure. It lights by itself when nobody is looking.', { slots: ['core', 'finish'], elem: 'ember', tint: '#e8b04a', word: 'Wick' }),
  item('sling_pebble', 'Lucky Pebble', 3, 'shard', 'The one pebble a slinger never throws. Worn smooth by worry.', { slots: ['core'], elem: null, tint: '#a9a39a', word: 'Lucky' }),
  item('breaker_crest', 'Lampbreaker Crest', 4, 'crown', 'Bent brass from forty broken dwamps, hammered into something proud.', { slots: ['head', 'core'], elem: 'ember', shape: 'heavy', tint: '#c98f3c', word: 'Breaker' }),
  item('cinder_mask', 'Cindered Mask', 1, 'mask', 'Charred at the edges and still warm on the inside.', { slots: ['grip'], elem: 'ember', wrap: 'carved', tint: '#8c4a35', word: 'Cindermask' }),
  item('cinder_bead', 'Cinder Bead', 3, 'core', 'An ember that learned to hold still.', { slots: ['core', 'finish'], elem: 'ember', tint: '#ff7a45', word: 'Cinder' }),
  item('rimed_mask', 'Rimed Mask', 1, 'mask', 'Frost has drawn a second, politer face on it.', { slots: ['grip'], elem: 'rime', wrap: 'carved', tint: '#9fc4dc', word: 'Rimemask' }),
  item('rime_bead', 'Rime Bead', 3, 'core', 'A cold little pearl. It ticks when it thaws and never quite does.', { slots: ['core', 'finish'], elem: 'rime', tint: '#a6e4ff', word: 'Rimebead' }),
  item('mossy_mask', 'Mossy Mask', 1, 'mask', 'Something is growing on it. It seems to be doing well.', { slots: ['grip'], elem: 'bloom', wrap: 'carved', tint: '#7c9455', word: 'Mossmask' }),
  item('spore_bead', 'Spore Bead', 3, 'spore', 'A green pearl that smells of rain. Plant it only if you mean it.', { slots: ['core', 'finish'], elem: 'bloom', tint: '#9ccf5a', word: 'Sporebead' }),
  item('bulwark_boss', 'Bulwark Boss', 3, 'plate', 'The thick round middle of a Shellback shield plate. Blows slide off it, embarrassed.', { slots: ['head', 'finish'], elem: null, shape: 'heavy', tint: '#b9ad94', word: 'Bulwark' }),
  item('ember_pearl', 'Ember Shell Pearl', 3, 'core', 'Grown grain by grain inside a hot shell.', { slots: ['core'], elem: 'ember', tint: '#ff9a5a', word: 'Emberpearl' }),
  item('rime_pearl', 'Rime Shell Pearl', 3, 'core', 'Grown grain by grain inside a cold shell.', { slots: ['core'], elem: 'rime', tint: '#8fd6ff', word: 'Rimepearl' }),
  item('volt_pearl', 'Volt Shell Pearl', 3, 'core', 'It hums, and so do your teeth.', { slots: ['core'], elem: 'volt', tint: '#c39bff', word: 'Voltpearl' }),
  item('drift_heart', 'Drift Heart', 3, 'filament', 'The knot at the middle of a Driftwisp, where all its threads meet.', { slots: ['core', 'finish'], elem: 'lumen', tint: '#ffe9a8', word: 'Drift' }),
  item('dew_filament', 'Dew Filament', 2, 'filament', 'A thread of water that forgot to fall.', { slots: ['grip', 'finish'], elem: 'tide', wrap: 'corded', tint: '#7fd0e8', word: 'Dewthread' }),
  item('tide_heart', 'Tide Heart', 3, 'heart', 'It swells and settles twice a day, wherever you keep it.', { slots: ['core'], elem: 'tide', tint: '#4fb3e6', word: 'Tideheart' }),
  item('popper_cap', 'Popper Cap', 3, 'spore', 'A whole Puffcap lid, unpopped. Store it far from anything you like.', { slots: ['head', 'core'], elem: 'bloom', shape: 'broad', tint: '#d9718a', word: 'Popper' }),
  item('ash_spore', 'Ash Spore', 1, 'spore', 'Like a Puff Spore with a temper.', { slots: ['finish'], elem: 'ember', tint: '#a5746a', word: 'Ashspore' }),
  item('cinder_cap', 'Cinder Cap', 3, 'spore', 'It glows along the rim, like a pan somebody forgot.', { slots: ['core'], elem: 'ember', tint: '#ff8a5a', word: 'Cindercap' }),
  item('howl_crystal', 'Howl Crystal', 3, 'shard', 'Breath from a Rimefang, frozen in the shape of its howl.', { slots: ['head', 'core'], elem: 'rime', shape: 'jagged', tint: '#bfeaff', word: 'Howl' }),
  item('lure_light', 'Lure Light', 3, 'core', 'The lantern a Mire Lurker holds out to the curious. You were curious.', { slots: ['core', 'finish'], elem: 'tide', tint: '#7af7e0', word: 'Lure' }),
  item('glass_splinter', 'Wright Glass', 2, 'shard', 'A long clean splinter from a Glasswright. The edge is still perfect.', { slots: ['head', 'finish'], elem: 'lumen', shape: 'fine', tint: '#c5bff0', word: 'Wrightglass' }),
  item('ashen_glass', 'Ashen Glass', 2, 'shard', 'Smoke turned solid. Look through it and everything seems like evening.', { slots: ['head', 'finish'], elem: 'ember', shape: 'jagged', tint: '#8a6a70', word: 'Ashglass' }),
  item('frost_glass', 'Frostbound Glass', 2, 'shard', 'It never warms in the hand. The hand gives up first.', { slots: ['head', 'finish'], elem: 'rime', shape: 'fine', tint: '#b5def2', word: 'Frostglass' }),
  item('tyrant_thorn', 'Tyrant Thorn', 4, 'fang', 'As long as a forearm, from the back of the Fen Tyrant.', { slots: ['head', 'grip'], elem: 'bloom', shape: 'hooked', wrap: 'bound', tint: '#6f8f3e', word: 'Tyrant' }),
  item('starless_glass', 'Starless Glass', 5, 'shard', 'Dark glass from Noctyra\'s armour. On clear nights one small light moves in it.', { slots: ['head', 'finish'], elem: 'lumen', shape: 'fine', tint: '#5a4f9c', word: 'Starless' }),
];
export const LOOT_ITEMS = Object.fromEntries(OWN.map(({ part, ...it }) => [it.id, it]));
export const LOOT_PARTS = Object.fromEntries(OWN.map((it) => [it.id, it.part]));

const row = (size, common, second, rare, more) => ({ size, common, second, rare, more: more || [] });
export const LOOT = {
  zean: row('small', 'wisp_filament', 'dew_filament', 'zean_stitch'),
  veyrhowl: row('boss', 'stalker_fang', 'howl_crystal', 'dawn_mane'),
  gloomkin_scrapper: row('small', 'cracked_mask', 'lamp_oil', 'gloom_wick'),
  gloomkin_slinger: row('small', 'cracked_mask', 'lamp_oil', 'sling_pebble'),
  gloomkin_lampbreaker: row('strong', 'cracked_mask', 'skyiron_ore', 'breaker_crest', [['gleam_dust', 1, 2]]),
  cinderkin_scrapper: row('small', 'cinder_mask', 'ashpepper', 'cinder_bead'),
  cinderkin_slinger: row('small', 'cinder_mask', 'emberroot', 'cinder_bead'),
  frostkin_scrapper: row('small', 'rimed_mask', 'frostmint', 'rime_bead'),
  frostkin_slinger: row('small', 'rimed_mask', 'frostmint', 'rime_bead'),
  sporekin_slinger: row('small', 'mossy_mask', 'glowcap', 'spore_bead'),
  shellback_bulwark: row('small', 'shell_plate', 'skyiron_ore', 'bulwark_boss'),
  shellback_ember: row('small', 'shell_plate', 'skyiron_ore', 'ember_pearl'),
  shellback_rime: row('small', 'shell_plate', 'skyiron_ore', 'rime_pearl'),
  shellback_volt: row('small', 'shell_plate', 'skyiron_ore', 'volt_pearl'),
  driftwisp: row('small', 'wisp_filament', 'gleam_dust', 'drift_heart'),
  tidewisp: row('small', 'dew_filament', 'fen_lotus', 'tide_heart'),
  puffcap_popper: row('small', 'puff_spore', 'glowcap', 'popper_cap'),
  cinderpuff: row('small', 'ash_spore', 'ashpepper', 'cinder_cap'),
  rimefang_stalker: row('small', 'stalker_fang', 'frostmint', 'howl_crystal'),
  mire_lurker: row('small', 'lurker_scale', 'silverfin', 'lure_light'),
  glasswright_sentinel: row('strong', 'glass_splinter', 'starsteel_ingot', 'hollow_core', [['insight_scroll', 1, 1, 0.35]]),
  ashen_sentinel: row('strong', 'ashen_glass', 'starsteel_ingot', 'hollow_core', [['insight_scroll', 1, 1, 0.35]]),
  frostbound_sentinel: row('strong', 'frost_glass', 'starsteel_ingot', 'hollow_core', [['insight_scroll', 1, 1, 0.35]]),
  // the island's bosses
  bramblemaw: row('boss', 'tyrant_thorn', 'starsteel_ingot', 'bramble_heart', [['insight_scroll', 1, 2], ['relic:sprig_of_first_spring', 1, 1, 0.5], ['relic:tidewoven_band', 1, 1, 0.5]]),
  noctyra: row('boss', 'starless_glass', 'hollow_core', 'crown_fragment', [['insight_scroll', 2, 3], ['relic:sigil_of_the_unblinking', 1, 1, 0.4], ['relic:hollow_star_fragment', 1, 1, 0.4]]),
  // great foes and the temple: their own materials are made by their own modules
  wyndlass: row('boss', 'wyndlass_plume', 'gleam_dust', 'wyndlass_lung', [['starsteel_ingot', 1, 3]]),
  bellmother: row('boss', 'bellmother_bronze', 'starsteel_ingot', 'bellmother_clapper', [['gleam_dust', 2, 3], ['hollow_core', 1, 1]]),
  treelliot: row('boss', 'treelliot_longgrain', 'gleam_dust', 'treelliot_heartknot', [['starsteel_ingot', 1, 3]]),
  sebowl: row('boss', 'sebowl_gloss', 'gleam_dust', 'sebowl_core', [['starsteel_ingot', 1, 3]]),
  warden: row('boss', 'dawn_mote', 'gleam_dust', 'dawn_lens', [['starsteel_ingot', 1, 3]]),
};

/** The same foes in the shape data.js uses for `drops`: { id, chance, min, max }. */
export function dropsOf(r) {
  const A = AMOUNTS[r.size], d = (id, [min, max], chance) => ({ id, chance, min, max });
  return [d(r.common, A.common, 1), d(r.second, A.second, 1), d(r.rare, A.rare, A.rareChance), ...r.more.map(([id, min, max, chance]) => d(id, [min, max], chance || 1))];
}
/** For data.js: the new materials, and generous drops for every foe that has a row. */
export function applyLoot(items, ...tables) {
  Object.assign(items, LOOT_ITEMS);
  for (const t of tables) for (const id in t) if (LOOT[id]) t[id].drops = dropsOf(LOOT[id]);
}

/** Small, fast and the same on every computer. */
export function dice(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** One helper's own seed, from the seed the server sent with the fall and that helper's seat. */
export const seedFor = (seed, seat) => (Math.imul((seed >>> 0) ^ 0x9E3779B9, 0x85EBCA6B) + Math.imul((seat | 0) + 1, 0xC2B2AE35)) >>> 0;
/** The pieces of one fall, [{ ref, count }], from a list of drops. */
export function roll(drops, seed) {
  const r = dice(seed), out = [];
  for (const d of drops) { const hit = r(), n = r(); if (hit < (d.chance === undefined ? 1 : d.chance)) { const lo = d.min || 1, hi = d.max || lo; out.push({ ref: d.id, count: lo + Math.floor(n * (hi - lo + 1)) }); } }
  return out;
}
/** For foes with their own modules: a row of LOOT by id, or [common, second, rare] ids with a size. skilled: a weak point broken or fine parries. */
export function burst(foe, seed, skilled) {
  const r = typeof foe === 'string' ? LOOT[foe] : foe; if (!r) return [];
  const A = AMOUNTS[r.size], list = dropsOf({ more: [], ...r });
  if (skilled) { list[2] = { ...list[2], chance: A.skilled, min: list[2].max }; }
  return roll(list, seed);
}
export const anySeed = () => (Math.random() * 4294967296) >>> 0;
