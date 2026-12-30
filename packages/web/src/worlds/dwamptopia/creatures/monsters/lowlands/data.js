// =============================================================================
// monsters/lowlands/data.js — the monsters of the marsh and the badlands, as plain data (no three.js, no DOM, no imports).
// src/worlds/dwamptopia/content/data.js adds these to its own tables, so the server knows every limit (health, blows, summons, speed) from the same numbers.
// They are ordinary camp foes (src/worlds/dwamptopia/creatures/enemies.js runs them, alone and in the shared world). Bodies: marsh.js, badlands.js.
//   weight   1 = a Gloomkin; how hard it is to push about        fall   seconds its defeat takes
//   weak     { when, mul, text }  when: 'behind' (struck from behind), 'spent' (while it recovers from a blow, or reels)
//   dry      it digs through dust, not water
//   parts    what a dropped material can become at the forge (gearparts.js)
// =============================================================================
const atk = (id, kind, o) => ({ id, kind, range: [0, 3], windup: 0.5, active: 0.15, recover: 0.6, cd: 2, weight: 1, dmg: 1, element: 'none', ...o });
const foe = (id, name, kind, o) => ({ id, name, tag: 'lowland', element: null, resist: {}, shield: null, turn: 5, leash: 34, fall: 0.7, weakMul: o.weak.mul, ...o, model: { kind, scale: 1, colors: {}, ...o.model } });
/** The amounts of src/loot/table.js. Every kill: 3 to 5 pieces of two kinds, and often a rare one. A strong one: 6 to 10, and always a rare one. */
const drops = (own, other, rare) => [{ id: own, chance: 1, min: 2, max: 3 }, { id: other, chance: 1, min: 1, max: 2 }, { id: rare, chance: 0.35, min: 1, max: 1 }];
const hoard = (own, other, rare, extra) => [{ id: own, chance: 1, min: 4, max: 6 }, { id: other, chance: 1, min: 2, max: 4 }, { id: rare, chance: 1, min: 1, max: 1 }, { id: extra, chance: 0.6, min: 1, max: 2 }];
const table = (list) => Object.fromEntries(list.map((x) => [x.id, x]));

export const LOWLAND_FOES = table([
  // ---------------------------------------------------------------- the marsh
  foe('lillop', 'Lillop', 'lillop', {
    ai: 'rusher', element: 'tide', hp: 130, atk: 46, def: 14, poise: 22, speed: 5.0, turn: 7, radius: 0.5, height: 1.15, weight: 0.6,
    aggro: 15, xp: 20, glint: [8, 14], resist: { tide: 0.5, ember: -0.25 }, fall: 1.05,
    attacks: [
      atk('tip', 'shoot', { range: [4.5, 13], windup: 0.75, recover: 0.8, cd: 3.4, weight: 2, dmg: 0.8, element: 'tide', count: 1, speed: 13, radius: 0.4, life: 2, gravity: 5, visual: 'tideGlob' }),
      atk('skid', 'lunge', { range: [3, 7.5], windup: 0.65, active: 0.4, recover: 1.1, cd: 4.5, weight: 2, dmg: 1.1, dist: 6.5, arc: 1.6, reach: 1.7 }),
      atk('bonk', 'melee', { range: [0, 2.2], windup: 0.65, recover: 0.7, cd: 2, dmg: 0.9, arc: 1.8, reach: 2.0 }),
    ],
    weak: { when: 'behind', mul: 1.6, text: 'Its hat covers its face, not its back.' },
    drops: drops('pad_film', 'fen_lotus', 'lotus_bud'),
    desc: 'A dumpling of pond water that wears a lily pad and will not hear a word against it. They slide about in fours and pour their hats over people.',
  }),
  foe('tottereed', 'Tottereed', 'tottereed', {
    ai: 'rusher', element: 'bloom', hp: 270, atk: 66, def: 28, poise: 48, speed: 3.9, turn: 5, radius: 0.75, height: 2.9, weight: 1.2,
    aggro: 17, xp: 42, glint: [16, 28], resist: { bloom: 0.5, ember: -0.25 }, fall: 1.35,
    attacks: [
      atk('spike', 'melee', { range: [0, 3.6], windup: 0.7, recover: 1.5, cd: 2.4, weight: 3, dmg: 1.3, arc: 1.1, reach: 3.6 }),
      atk('twirl', 'spin', { range: [0, 4], windup: 0.8, active: 1.2, recover: 1.0, cd: 8, weight: 1, dmg: 0.7, radius: 2.7, ticks: 3, moveSpeed: 2.6 }),
      atk('fluff', 'rain', { range: [5, 15], windup: 0.8, active: 1.2, recover: 0.9, cd: 7, weight: 2, dmg: 0.9, element: 'bloom', count: 3, radius: 2.1, spreadR: 4, interval: 0.35 }),
    ],
    weak: { when: 'spent', mul: 1.7, text: 'After it stabs, its leg is stuck in the mud.' },
    drops: drops('reed_shin', 'glowcap', 'cattail_plume'),
    desc: 'Three long reeds and a round body that would rather be anywhere lower. It stabs well. Getting the leg back out is another matter.',
  }),
  foe('mirebellow', 'Mirebellow', 'mirebellow', {
    ai: 'rusher', element: 'tide', hp: 460, atk: 76, def: 42, poise: 85, speed: 2.7, turn: 3.2, radius: 1.0, height: 1.5, weight: 2.6,
    aggro: 16, xp: 64, glint: [24, 42], resist: { tide: 0.5, volt: -0.25 }, fall: 1.4,
    attacks: [
      atk('blast', 'beam', { range: [3, 11], windup: 1.05, active: 0.35, recover: 1.7, cd: 5, weight: 3, dmg: 1.3, element: 'tide', length: 12, width: 2.2 }),
      atk('flump', 'slam', { range: [0, 3.6], windup: 0.8, recover: 1.0, cd: 3.2, weight: 3, dmg: 1.2, radius: 3.3 }),
      atk('gasp', 'pull', { range: [3, 8], windup: 0.7, active: 1.2, recover: 1.3, cd: 13, weight: 1, dmg: 1.2, element: 'tide', radius: 9, strength: 5, then: { radius: 3.4 } }),
    ],
    weak: { when: 'spent', mul: 1.7, text: 'Once it has blown all its air out it lies flat and soft.' },
    drops: drops('bellows_hide', 'silverfin', 'humming_reed'),
    desc: 'A living squeezebox. It breathes in for a very long time, and then everybody nearby hears about it.',
  }),
  foe('ferrygrudge', 'Ferrygrudge', 'ferrygrudge', {
    ai: 'elite', elite: true, element: 'tide', hp: 1150, atk: 94, def: 55, poise: 200, speed: 3.0, turn: 2.3, radius: 1.9, height: 3.2, weight: 9,
    aggro: 19, leash: 40, xp: 180, glint: [90, 140], starseeds: 3, resist: { tide: 0.5, volt: -0.2 }, fall: 1.5, shield: { element: 'tide', hpFrac: 0.2 },
    attacks: [
      atk('haymaker', 'melee', { range: [0, 5], windup: 0.85, recover: 1.0, cd: 2.6, weight: 3, dmg: 1.2, arc: 2.3, reach: 4.8 }),
      atk('capsize', 'slam', { range: [0, 6], windup: 1.15, recover: 1.4, cd: 7, weight: 2, dmg: 1.5, element: 'tide', radius: 5, ring: { speed: 9, maxR: 12, width: 1.3 } }),
      atk('ram', 'lunge', { range: [6, 13], windup: 0.95, active: 0.6, recover: 1.5, cd: 8, weight: 2, dmg: 1.5, dist: 11, arc: 1.6, reach: 3.2 }),
      atk('bail', 'rain', { range: [5, 18], windup: 0.9, active: 1.8, recover: 1.0, cd: 10, weight: 2, dmg: 0.9, element: 'tide', count: 5, radius: 2.6, spreadR: 6, interval: 0.32 }),
      atk('shut', 'shieldUp', { range: [0, 30], windup: 1.5, recover: 0.7, cd: 24, weight: 1, dmg: 0, element: 'tide', hpFrac: 0.2 }),
      atk('muster', 'summon', { range: [0, 20], windup: 1.2, recover: 0.8, cd: 26, weight: 1, dmg: 0, adds: [{ def: 'lillop', count: 2 }], max: 2 }),
    ],
    weak: { when: 'behind', mul: 1.6, text: 'The boat does not cover its tail.' },
    drops: hoard('ferry_plank', 'pad_film', 'grudge_lantern', 'skyiron_ore'),
    desc: 'The ferry sank forty years ago. Something moved in, turned it over, hung the lantern back up, and has not forgiven anybody since.',
  }),
  // ---------------------------------------------------------------- the badlands
  foe('quernling', 'Quernling', 'quernling', {
    ai: 'rusher', element: null, hp: 330, atk: 74, def: 44, poise: 65, speed: 4.4, turn: 5, radius: 0.8, height: 1.55, weight: 2.2,
    aggro: 17, xp: 52, glint: [20, 36], resist: { ember: 0.4, tide: -0.25 }, fall: 1.2,
    attacks: [
      atk('trundle', 'lunge', { range: [4, 10], windup: 0.8, active: 0.55, recover: 1.5, cd: 4.5, weight: 3, dmg: 1.3, dist: 9.5, arc: 1.5, reach: 1.9 }),
      atk('topple', 'slam', { range: [0, 3], windup: 0.75, recover: 1.6, cd: 4, weight: 2, dmg: 1.3, radius: 2.8 }),
      atk('grit', 'shoot', { range: [5, 14], windup: 0.8, recover: 0.8, cd: 5, weight: 1, dmg: 0.6, count: 3, spread: 0.45, speed: 15, radius: 0.32, life: 1.6, gravity: 3, visual: 'pebble' }),
    ],
    weak: { when: 'spent', mul: 1.7, text: 'After a long roll it is dizzy, and after a fall it lies on its side.' },
    drops: drops('quern_chip', 'emberroot', 'warm_dough'),
    desc: 'Two millstones and the dough that would not be bread. It has been rolling downhill ever since, including uphill.',
  }),
  foe('ashkite', 'Ashkite', 'ashkite', {
    ai: 'flyer', element: 'ember', hover: 2.8, hp: 165, atk: 60, def: 16, poise: 24, speed: 5.0, turn: 5.5, radius: 0.75, height: 0.95, weight: 0.7,
    aggro: 20, leash: 40, xp: 34, glint: [14, 24], resist: { ember: 0.6, rime: -0.3 }, fall: 1.3,
    attacks: [
      atk('stoop', 'swoop', { range: [5, 13], windup: 0.8, active: 0.65, recover: 1.6, cd: 5, weight: 2, dmg: 1.2, element: 'ember', dist: 13, width: 1.9 }),
      atk('cinders', 'shoot', { range: [4, 15], windup: 0.7, recover: 0.8, cd: 3.6, weight: 2, dmg: 0.6, element: 'ember', count: 3, spread: 0.55, speed: 13, radius: 0.34, life: 2, visual: 'pebble' }),
    ],
    weak: { when: 'spent', mul: 1.7, text: 'After a dive it hangs in the air, out of breath.' },
    drops: drops('kite_ribbon', 'ashpepper', 'warm_wing'),
    desc: 'Somebody let go of the string. Nobody was ever holding the string. They fly in threes above the vents and take turns being brave.',
  }),
  foe('flintpeck', 'Flintpeck', 'flintpeck', {
    ai: 'stalker', element: 'ember', hp: 175, atk: 62, def: 22, poise: 28, speed: 6.4, turn: 8, radius: 0.5, height: 1.25, weight: 0.8,
    aggro: 17, leash: 36, xp: 30, glint: [12, 20], resist: { ember: 0.5, tide: -0.25 }, fall: 1.0,
    attacks: [
      atk('dart', 'lunge', { range: [4, 9], windup: 0.64, active: 0.35, recover: 0.8, cd: 3.4, weight: 3, dmg: 1.1, dist: 7.5, arc: 1.4, reach: 1.8 }),
      atk('peck', 'melee', { range: [0, 3.6], windup: 0.62, recover: 0.7, cd: 1.8, weight: 2, dmg: 0.9, arc: 1.4, reach: 3.1 }),
      atk('strike', 'nova', { range: [0, 7], windup: 0.95, recover: 1.0, cd: 10, weight: 1, dmg: 0.8, element: 'ember', rings: 1, interval: 0, speed: 8, maxR: 7, width: 1.1 }),
    ],
    weak: { when: 'behind', mul: 1.5, text: 'All its armour is in front of its face.' },
    drops: drops('flint_flake', 'ashpepper', 'spark_crest'),
    desc: 'A small bird at the back of a large stone beak. They strike sparks to talk to each other. It is mostly gossip.',
  }),
  foe('whorlbore', 'Whorlbore', 'whorlbore', {
    ai: 'lurker', element: null, dry: true, hp: 320, atk: 78, def: 38, poise: 60, speed: 3.6, turn: 4.5, radius: 0.75, height: 2.1, weight: 1.6,
    aggro: 10, leash: 32, xp: 54, glint: [20, 36], resist: { rime: -0.25 }, fall: 1.2,
    attacks: [
      atk('under', 'burrow', { range: [3, 14], windup: 0.8, active: 1.2, recover: 1.5, cd: 7, weight: 3, dmg: 1.4, emergeRadius: 3 }),
      atk('whirl', 'spin', { range: [0, 6], windup: 0.8, active: 1.6, recover: 1.8, cd: 8, weight: 2, dmg: 0.7, radius: 2.3, ticks: 4, moveSpeed: 4.2 }),
      atk('spit', 'lob', { range: [5, 14], windup: 0.65, recover: 0.8, cd: 3.4, weight: 2, dmg: 0.9, flight: 1.0, aoe: 2.3, visual: 'pebble' }),
    ],
    weak: { when: 'spent', mul: 1.7, text: 'It gets just as dizzy as you would.' },
    drops: drops('whorl_turn', 'skyiron_ore', 'auger_tip'),
    desc: 'Lives point upwards, travels point downwards. What looks like a pretty shell in the sand is the last thing to go under and the first to come up.',
  }),
  foe('lintelgrim', 'Lintelgrim', 'lintelgrim', {
    ai: 'elite', elite: true, element: 'ember', hp: 1500, atk: 106, def: 74, poise: 240, speed: 2.9, turn: 2.0, radius: 2.0, height: 4.9, weight: 14,
    aggro: 21, leash: 42, xp: 240, glint: [130, 190], starseeds: 4, resist: { ember: 0.6, rime: -0.2 }, fall: 1.6,
    attacks: [
      atk('stamp', 'slam', { range: [0, 6], windup: 0.95, recover: 1.1, cd: 3, weight: 3, dmg: 1.3, radius: 4.8 }),
      atk('quake', 'nova', { range: [0, 14], windup: 1.2, recover: 1.2, cd: 9, weight: 2, dmg: 1.1, rings: 2, interval: 0.8, speed: 9, maxR: 15, width: 1.3 }),
      atk('glare', 'beam', { range: [6, 21], windup: 1.3, active: 0.5, recover: 2.0, cd: 8, weight: 3, dmg: 1.7, element: 'ember', length: 23, width: 2.4 }),
      atk('shed', 'rain', { range: [4, 20], windup: 1.0, active: 2.0, recover: 1.1, cd: 11, weight: 2, dmg: 1.0, count: 6, radius: 2.7, spreadR: 7, interval: 0.3 }),
      atk('whistleup', 'summon', { range: [0, 20], windup: 1.2, recover: 0.8, cd: 28, weight: 1, dmg: 0, adds: [{ def: 'flintpeck', count: 2 }], max: 2 }),
    ],
    weak: { when: 'spent', mul: 1.6, text: 'After each blow its keystone hangs loose. Longest of all after the glare.' },
    drops: hoard('banded_stone', 'flint_flake', 'keystone_heart', 'starsteel_ingot'),
    desc: 'It held up nothing for nine thousand years and was proud of how well it did it. Then somebody walked underneath without asking.',
  }),
]);

/** Their homes: camps with no fire and no tents. chest offset is fixed: [5, -4]. */
const lair = (id, name, x, z, level, biome, spawns, chest = 'wicker', respawn = 480) => ({ id, name, x, z, r: 12, level, biome, spawns: spawns.map(([def, count]) => ({ def, count })), respawn, chest, wild: true });
export const LOWLAND_CAMPS = [
  lair('c_low_lillop', 'Lillop Puddles', 277, 276, 11, 'marsh', [['lillop', 4]]),
  lair('c_low_totter', 'Tottereed Stand', 350, 200, 12, 'marsh', [['tottereed', 2], ['lillop', 1]]),
  lair('c_low_bellow', 'Wheezing Hollow', 199, 349, 13, 'marsh', [['mirebellow', 2]]),
  lair('c_low_ferry', 'Upturned Ferry', 290, 120, 15, 'marsh', [['ferrygrudge', 1], ['lillop', 2]], 'gilded', 1200),
  lair('c_low_quern', 'Rolling Terrace', 240, -280, 17, 'badlands', [['quernling', 3]]),
  lair('c_low_kite', 'Kite Shelf', 192, -46, 16, 'badlands', [['ashkite', 3]]),
  lair('c_low_flint', 'Flintpeck Rookery', 277, 0, 16, 'badlands', [['flintpeck', 4]]),
  lair('c_low_whorl', 'Pretty Shell Flat', 170, -100, 18, 'badlands', [['whorlbore', 3]]),
  lair('c_low_lintel', 'Lonely Arch', 440, 0, 20, 'badlands', [['lintelgrim', 1], ['flintpeck', 2]], 'gilded', 1200),
];
export const LOWLAND_CHESTS = LOWLAND_CAMPS.map((c) => ({ id: 'ch_' + c.id, tier: c.chest, x: c.x + 5, z: c.z - 4, biome: c.biome, lock: { camp: c.id } }));

// ---- what they leave: [id, name, rarity, icon, sell, words, forge part]
const LEFT = [
  ['pad_film', 'Pad Film', 1, 'scale', 14, 'The waxy skin of a Lillop hat. Water runs off it, looking embarrassed.', { slots: ['grip', 'finish'], elem: 'tide', wrap: 'wrapped', tint: '#7fbf8a', word: 'Padfilm' }],
  ['lotus_bud', 'Hatpin Bud', 3, 'lotus', 70, 'The bud from the very top of a Lillop hat. It was waiting for the right day to open.', { slots: ['core', 'finish'], elem: 'tide', tint: '#ff9fc4', word: 'Budlit' }],
  ['reed_shin', 'Reed Shin', 2, 'root', 28, 'One third of what kept a Tottereed up. Light, straight and springy.', { slots: ['head', 'grip'], elem: 'bloom', shape: 'fine', wrap: 'bound', tint: '#9aa65a', word: 'Reedshin' }],
  ['cattail_plume', 'Cattail Plume', 3, 'filament', 80, 'The brown velvet crown of a Tottereed, one good shake away from being everywhere.', { slots: ['core', 'finish'], elem: 'bloom', tint: '#8a5a38', word: 'Cattail' }],
  ['bellows_hide', 'Bellows Hide', 2, 'plate', 34, 'A pleated fold of Mirebellow. It sighs when you put it down.', { slots: ['grip'], elem: 'tide', wrap: 'corded', tint: '#8a6fa8', word: 'Bellows' }],
  ['humming_reed', 'Humming Reed', 4, 'core', 160, 'The one note a Mirebellow has, still trembling. Smiths set it where a blade should sing.', { slots: ['core'], elem: 'tide', tint: '#ffd98a', word: 'Humming' }],
  ['ferry_plank', 'Ferry Plank', 3, 'plate', 60, 'Forty years under water and still painted. Whoever built that ferry knew how.', { slots: ['head', 'grip'], elem: 'tide', shape: 'broad', wrap: 'bound', tint: '#3f8f94', word: 'Ferrywood' }],
  ['grudge_lantern', 'Grudge Lantern', 4, 'ember', 240, 'It has burned since the ferry went down, on no oil that anybody can find.', { slots: ['core', 'finish'], elem: 'tide', tint: '#ffd36a', word: 'Grudge' }],
  ['quern_chip', 'Quern Chip', 2, 'ore', 32, 'A grooved red chip from a Quernling. Good stone, badly travelled.', { slots: ['head', 'finish'], elem: null, shape: 'heavy', tint: '#c9674a', word: 'Quernstone' }],
  ['warm_dough', 'Unbaked Heart', 3, 'heart', 90, 'A knob of Quernling dough. Still warm, still rising, still against the idea of bread.', { slots: ['core'], elem: 'ember', tint: '#ffe2b0', word: 'Doughheart' }],
  ['kite_ribbon', 'Kite Ribbon', 2, 'filament', 30, 'A bow from an Ashkite tail. It pulls upwards, very gently.', { slots: ['grip', 'finish'], elem: 'ember', wrap: 'corded', tint: '#ff7a5a', word: 'Kiteribbon' }],
  ['warm_wing', 'Thermal Skin', 3, 'scale', 90, 'Wing skin from an Ashkite. Hold it over a candle and it leaves without you.', { slots: ['grip', 'core'], elem: 'ember', wrap: 'wrapped', tint: '#8a5f86', word: 'Thermal' }],
  ['flint_flake', 'Flint Flake', 2, 'fang', 30, 'A sharp curl off a Flintpeck beak. It grows back pointier.', { slots: ['head'], elem: 'ember', shape: 'jagged', tint: '#5d6b86', word: 'Flint' }],
  ['spark_crest', 'Spark Crest', 3, 'ember', 90, 'Three crest feathers from a Flintpeck that smell of struck matches.', { slots: ['core', 'finish'], elem: 'ember', tint: '#ffd35c', word: 'Sparkcrest' }],
  ['whorl_turn', 'Turn of Whorl', 2, 'scale', 34, 'One full turn of a Whorlbore shell. There is always a smaller one inside.', { slots: ['head', 'grip'], elem: null, shape: 'curved', wrap: 'scaled', tint: '#ffd9a6', word: 'Whorl' }],
  ['auger_tip', 'Auger Tip', 4, 'fang', 170, 'The very point of a Whorlbore, which has been through more rock than you have.', { slots: ['head'], elem: 'volt', shape: 'fine', tint: '#e8705a', word: 'Auger' }],
  ['banded_stone', 'Banded Stone', 3, 'ore', 62, 'Nine thousand years in four colours, chipped from a Lintelgrim.', { slots: ['head', 'finish'], elem: 'ember', shape: 'heavy', tint: '#e58a5c', word: 'Bandstone' }],
  ['keystone_heart', 'Keystone Heart', 4, 'core', 280, 'The warm middle of a Lintelgrim keystone. Things set around it do not fall down.', { slots: ['core'], elem: 'ember', tint: '#ffd9a6', word: 'Keystone' }],
];
export const LOWLAND_ITEMS = Object.fromEntries(LEFT.map(([id, name, rarity, icon, sell, desc]) => [id, { id, name, type: 'material', rarity, icon, desc, sell }]));
export const LOWLAND_PARTS = Object.fromEntries(LEFT.map(([id, , , , , , part]) => [id, part]));
