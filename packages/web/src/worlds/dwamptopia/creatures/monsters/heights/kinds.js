// =============================================================================
// monsters/heights/kinds.js — the monsters of the highlands, the snowy peak and the open sky, as plain data.
// No three.js, no DOM: the server reads HEIGHTS_FOES through worldboss/foes.js, so health, falls and pay are decided there.
//
//   stats   hp, atk, def, poise as in data.js; radius, height, speed in metres; weight 1 = a Gloomkin (how far a blow shoves it)
//   gait    'hop' in bounds, 'glide' along its own heading, 'drift' on the air, 'shuffle' in small steps
//   hover   [at rest, in a fight, after a blow] metres above the ground; a flyer always comes down to blade height to fight
//   moves   kind is what src/timing answers (parry, dodge or jump). shape: arc, line, circle, ring (jump it), target, rain.
//           rush: it travels to the mark and hits on arrival. over: it floats above the mark while it warns.
//   weak    when: 'full' while it winds up, 'low' while it recovers or staggers, 'behind', 'under' (stand beneath it),
//           'stuck' behind it while it recovers
//   mats    [common, second common, rare], how many: loot/table.js. part: how the forge uses it (gearparts.js)
//   rule    the server's pace for one player's blows, as shares of its health: one blow, a second of blows, a burst
// =============================================================================
const SMALL = { BLOW: 0.34, RATE: 0.12, STORE: 0.7 }, GREAT = { BLOW: 0.1, RATE: 0.035, STORE: 0.25 };

export const KINDS = {
  skirlsack: {
    name: 'Skirlsack', region: 'highlands', danger: 8, count: 2, gait: 'hop', hover: [0, 0, 0],
    look: 'A plump plum-coloured windbag with three pipes on top. It has one tune and it is not a good one.',
    fall: 2.4,
    stats: { hp: 290, atk: 60, def: 24, poise: 50, radius: 0.62, height: 1.5, speed: 4.4, weight: 0.8 }, resist: { volt: -0.25, bloom: 0.15 },
    home: { x: -292, z: 24, r: 14 }, warn: 'fills its bag and drones at you',
    moves: {
      blare:  { kind: 'beam',  windup: 1.05, active: 0.2, recover: 0.9, range: 12, width: 1.7, dmg: 0.9, knock: 7, shape: 'line', tell: 'its bag swells and the pipes tip forward' },
      bounce: { kind: 'slam',  windup: 0.75, active: 0.45, recover: 0.8, range: 7, r: 2.4, dmg: 1, knock: 5, shape: 'target', rush: true, tell: 'it squats flat' },
      phut:   { kind: 'lunge', windup: 0.7, active: 0.5, recover: 1.7, range: 10, width: 1.5, dmg: 0.9, knock: 5, shape: 'line', rush: true, tell: 'it turns its pipes backwards and shakes' },
    },
    weak: { when: 'full', part: 'full bag', text: 'its bag, while it is full of air' },
    mats: [
      { id: 'hi_reed', name: 'Drone Reed', rarity: 2, icon: 'filament', desc: 'A springy reed from a Skirlsack pipe. It hums when you walk fast.', part: { slots: ['grip', 'finish'], elem: 'volt', wrap: 'bound', tint: '#d9b36a', word: 'Reed' } },
      { id: 'hi_pipe_cork', name: 'Pipe Cork', rarity: 1, icon: 'core', desc: 'It kept a Skirlsack quiet for nearly a whole afternoon.', part: { slots: ['grip'], elem: null, wrap: 'corded', tint: '#c79a68', word: 'Cork' } },
      { id: 'hi_windbag', name: 'Patched Windbag', rarity: 3, icon: 'core', desc: 'A Skirlsack bag with a new hole in it. Squeeze gently.', part: { slots: ['core', 'grip'], elem: 'volt', wrap: 'wrapped', tint: '#a8507c', word: 'Windbag' } },
    ],
  },
  stonelull: {
    name: 'Stonelull', region: 'highlands', danger: 10, count: 2, gait: 'drift', hover: [1.2, 0.25, 0],
    look: 'A drowsy sky-blue floater that keeps itself near the ground by carrying a stone in its tail. It sleeps better holding it.',
    fall: 2.6,
    stats: { hp: 320, atk: 66, def: 28, poise: 60, radius: 0.7, height: 2.5, speed: 3.6, weight: 1.2 }, resist: { rime: -0.25, tide: 0.15 },
    home: { x: -352, z: -228, r: 15 }, warn: 'hugs its stone and hums crossly',
    moves: {
      drop:  { kind: 'lob',   windup: 1.25, active: 0.3, recover: 2.0, range: 11, r: 2.5, dmg: 1.15, knock: 5, shape: 'target', over: true, tell: 'it rises over you, holding the stone out' },
      swing: { kind: 'spin',  windup: 0.8, active: 0.3, recover: 0.8, range: 3.3, dmg: 0.9, knock: 6, shape: 'circle', tell: 'its tail winds up tight' },
      heave: { kind: 'lunge', windup: 0.85, active: 0.45, recover: 0.9, range: 9, width: 1.8, dmg: 1, knock: 6, shape: 'line', rush: true, tell: 'it swings the stone far back' },
    },
    weak: { when: 'low', part: 'soft underside', text: 'its underside, when it comes down to pick up the stone' },
    mats: [
      { id: 'hi_lull_stone', name: 'Lull Stone', rarity: 2, icon: 'shard', desc: 'A river stone a Stonelull has hugged smooth. Still a little warm.', part: { slots: ['head', 'core'], elem: null, shape: 'heavy', tint: '#8e97a6', word: 'Lullstone' } },
      { id: 'hi_lull_tassel', name: 'Lull Tassel', rarity: 1, icon: 'filament', desc: 'The pale bobble from the tip of a Stonelull. It nods when you hum.', part: { slots: ['finish'], elem: 'tide', tint: '#f2e4a8', word: 'Tassel' } },
      { id: 'hi_float_bladder', name: 'Float Bladder', rarity: 3, icon: 'bloom', desc: 'It keeps trying to leave your bag. Brewers use a sliver to make a draught go down lightly.', part: { slots: ['core', 'finish'], elem: 'tide', tint: '#9db8f4', word: 'Floating' } },
    ],
  },
  glissel: {
    name: 'Glissel', region: 'peak', danger: 14, count: 2, gait: 'glide', hover: [0, 0, 0],
    look: 'A long white belly-slider with an ice keel and a fan for a tail. It turns beautifully and stops badly.',
    fall: 2.3,
    stats: { hp: 340, atk: 74, def: 30, poise: 55, radius: 0.75, height: 1.1, speed: 6.4, weight: 1.5 }, resist: { ember: -0.3, rime: 0.4 },
    home: { x: -124, z: -144, r: 17 }, warn: 'raises its tail fan and scrapes a circle',
    moves: {
      skim:  { kind: 'lunge',   windup: 0.8, active: 0.5, recover: 1.8, range: 13, width: 1.7, dmg: 1.05, knock: 7, shape: 'line', rush: true, element: 'rime', tell: 'it draws itself back like a bow' },
      spray: { kind: 'explode', windup: 0.95, active: 0.2, recover: 0.8, range: 5.5, arc: 1.5, dmg: 0.85, knock: 4, shape: 'arc', element: 'rime', tell: 'its tail fan opens wide and glitters' },
      carve: { kind: 'spin',    windup: 0.7, active: 0.35, recover: 0.8, range: 3.4, dmg: 0.9, knock: 5, shape: 'circle', element: 'rime', tell: 'it curls head to tail' },
    },
    weak: { when: 'stuck', part: 'tail fan', text: 'its tail fan, from behind, while its keel is stuck after a slide' },
    mats: [
      { id: 'hi_keel_ice', name: 'Keel Ice', rarity: 2, icon: 'shard', desc: 'A curved sliver that will not melt in the hand.', part: { slots: ['head', 'finish'], elem: 'rime', shape: 'curved', tint: '#a9e2f5', word: 'Keel' } },
      { id: 'hi_slide_wax', name: 'Slide Wax', rarity: 1, icon: 'bloom', desc: 'What a Glissel rubs on its belly before a long hill.', part: { slots: ['finish'], elem: 'rime', tint: '#dff3fb', word: 'Waxed' } },
      { id: 'hi_fan_rib', name: 'Glitterfan Rib', rarity: 4, icon: 'filament', desc: 'One rib of a Glissel tail. Swing it and frost hangs in the air behind.', part: { slots: ['head', 'grip'], elem: 'rime', shape: 'fine', wrap: 'corded', tint: '#7fb8ec', word: 'Glitterfan' } },
    ],
  },
  hushcap: {
    name: 'Hushcap', region: 'peak', danger: 15, count: 2, gait: 'shuffle', hover: [0, 0, 0],
    look: 'It wears a snowdrift as a hat and believes nobody can see it. Under the brim are two very round eyes.',
    fall: 2.6,
    stats: { hp: 360, atk: 76, def: 34, poise: 60, radius: 0.75, height: 1.5, speed: 3.8, weight: 1.3 }, resist: { ember: -0.3, rime: 0.3 },
    home: { x: 224, z: -388, r: 14 }, warn: 'peeks out from under its snow and holds its breath',
    moves: {
      popup:  { kind: 'burrow',  windup: 1.0, active: 0.35, recover: 1.0, range: 12, r: 2.3, dmg: 1.05, knock: 6, shape: 'target', rush: true, element: 'rime', tell: 'it sinks until only its hat shows' },
      sneeze: { kind: 'explode', windup: 1.1, active: 0.2, recover: 1.5, range: 6, arc: 1.3, dmg: 0.95, knock: 7, shape: 'arc', element: 'rime', tell: 'its hat tips back, further and further' },
      stamp:  { kind: 'ring',    windup: 0.95, active: 0.25, recover: 0.8, range: 6.5, dmg: 0.85, knock: 4, shape: 'ring', element: 'rime', tell: 'it jumps up on its toes' },
    },
    weak: { when: 'behind', part: 'snow hat', text: 'its snow hat, from behind or from above' },
    mats: [
      { id: 'hi_hush_snow', name: 'Hush Snow', rarity: 2, icon: 'bloom', desc: 'Snow that swallows sound. Drop a spoon in it and wait.', part: { slots: ['core', 'finish'], elem: 'rime', tint: '#e8f4ff', word: 'Hushed' } },
      { id: 'hi_soft_icicle', name: 'Soft Icicle', rarity: 1, icon: 'shard', desc: 'It bends. Nobody has worked out why it bends.', part: { slots: ['finish'], elem: 'rime', tint: '#b9e6fa', word: 'Icicle' } },
      { id: 'hi_brim_felt', name: 'Brim Felt', rarity: 3, icon: 'filament', desc: 'Thick grey felt from under a Hushcap hat. Warm on one side only.', part: { slots: ['grip', 'finish'], elem: 'rime', wrap: 'wrapped', tint: '#8794b8', word: 'Brimfelt' } },
    ],
  },
  tottercairn: {
    name: 'Tottercairn', region: 'highlands', danger: 9, count: 2, gait: 'totter', hover: [0, 0, 0],
    look: 'Four round stones that decided to stay together. The top one does the thinking and is always a little behind.',
    fall: 2.7,
    stats: { hp: 340, atk: 64, def: 40, poise: 75, radius: 0.7, height: 2.3, speed: 3.2, weight: 4 }, resist: { tide: -0.25, volt: 0.3 },
    home: { x: -184, z: 60, r: 13 }, warn: 'rattles from bottom to top',
    moves: {
      topple:  { kind: 'slam', windup: 0.95, active: 0.18, recover: 1.9, range: 5.2, width: 1.9, dmg: 1.15, knock: 6, shape: 'line', heavy: true, tell: 'it leans back, stone by stone' },
      lob:     { kind: 'lob',  windup: 1.0, active: 0.35, recover: 1.0, range: 13, r: 2.1, dmg: 0.95, knock: 5, shape: 'target', tell: 'its head sinks and springs' },
      scatter: { kind: 'spin', windup: 0.85, active: 0.35, recover: 1.0, range: 3.7, dmg: 0.95, knock: 6, shape: 'circle', tell: 'its stones begin to turn against each other' },
    },
    weak: { when: 'low', part: 'heart pebble', text: 'the glowing pebble that shows between its stones after it falls over' },
    mats: [
      { id: 'hi_cairn_chip', name: 'Tumbled Chip', rarity: 2, icon: 'shard', desc: 'It rolls uphill if you are not looking.', part: { slots: ['head', 'finish'], elem: null, shape: 'broad', tint: '#a59a8c', word: 'Tumblestone' } },
      { id: 'hi_cairn_moss', name: 'Cairn Moss', rarity: 1, icon: 'bloom', desc: 'It held four stones together, more by being fond of them than by strength.', part: { slots: ['grip'], elem: 'bloom', wrap: 'wrapped', tint: '#7fa24e', word: 'Cairnmoss' } },
      { id: 'hi_heart_pebble', name: 'Heart Pebble', rarity: 4, icon: 'core', desc: 'The small warm stone that kept four big ones company.', part: { slots: ['core', 'head'], elem: 'ember', shape: 'heavy', tint: '#ffb066', word: 'Heartpebble' } },
    ],
  },
  floehold: {
    name: 'Floehold', region: 'peak', danger: 19, count: 1, big: true, gait: 'shuffle', hover: [0, 0, 0],
    look: 'A walking arch of old ice with a mossy brow and a frozen pool on its back. Something blue is alight beneath the arch.',
    fall: 3.2,
    stats: { hp: 950, atk: 100, def: 58, poise: 320, radius: 2.3, height: 5, speed: 2.7, weight: 12, under: 3 }, resist: { ember: -0.25, rime: 0.6 },
    home: { x: -280, z: -312, r: 18 }, warn: 'creaks and lowers its brow',
    moves: {
      pound:  { kind: 'slam',  windup: 1.1, active: 0.25, recover: 1.7, range: 9, r: 3.4, dmg: 1.15, knock: 8, shape: 'target', element: 'rime', tell: 'it rears up on its back legs' },
      breath: { kind: 'beam',  windup: 1.4, active: 0.4, recover: 1.5, range: 20, width: 3.4, dmg: 1.1, knock: 8, shape: 'line', element: 'rime', tell: 'the blue light under it climbs into its throat' },
      quake:  { kind: 'ring',  windup: 1.25, active: 0.3, recover: 1.6, range: 12, dmg: 1, knock: 6, shape: 'ring', element: 'rime', tell: 'it bends all four knees' },
      hail:   { kind: 'rain',  windup: 1.5, active: 0.25, recover: 1.4, range: 20, r: 2.3, n: 7, spread: 1, dmg: 0.85, knock: 4, shape: 'rain', element: 'rime', tell: 'the icicles on its back rattle' },
    },
    weak: { when: 'under', part: 'blue heart light', text: 'the blue light under its arch: run beneath it and strike up' },
    mats: [
      { id: 'hi_old_ice', name: 'Old Ice', rarity: 3, icon: 'shard', desc: 'Ice from before the island had a name. There is a bubble of very old air inside.', part: { slots: ['head', 'finish'], elem: 'rime', shape: 'jagged', tint: '#8fd0ee', word: 'Oldice' } },
      { id: 'hi_floe_moss', name: 'Brow Moss', rarity: 2, icon: 'bloom', desc: 'The only green thing for a mile. A Floehold grows it over its eyes against the glare.', part: { slots: ['grip', 'finish'], elem: 'bloom', wrap: 'wrapped', tint: '#5f9a58', word: 'Browmoss' } },
      { id: 'hi_floe_heart', name: 'Floe Heart', rarity: 5, icon: 'core', desc: 'The light from under a Floehold. Cold to look at, warm to hold.', part: { slots: ['core', 'head'], elem: 'rime', shape: 'crown', tint: '#5fb4ff', word: 'Floeheart' } },
    ],
  },
  twirlsam: {
    name: 'Twirlsam', region: 'highlands', danger: 9, count: 2, gait: 'drift', flies: true, hover: [2.6, 0.7, 0],
    look: 'A round brown seed with one enormous wing. It can only fly by spinning, and only stop by falling over.',
    fall: 2.8,
    stats: { hp: 280, atk: 62, def: 22, poise: 45, radius: 0.6, height: 1.6, speed: 5.4, weight: 0.35 }, resist: { ember: -0.3, bloom: 0.3 },
    home: { x: -460, z: 36, r: 16 }, warn: 'spins faster and faster on the spot',
    moves: {
      drill:  { kind: 'swoop', windup: 0.9, active: 0.4, recover: 1.9, range: 11, r: 2.1, dmg: 1.05, knock: 5, shape: 'target', rush: true, tell: 'it climbs and points its nose down' },
      flail:  { kind: 'spin',  windup: 0.75, active: 0.4, recover: 0.9, range: 3.6, dmg: 0.9, knock: 7, shape: 'circle', tell: 'its wing dips low and hums' },
      sow:    { kind: 'rain',  windup: 1.2, active: 0.2, recover: 0.9, range: 13, r: 1.7, n: 4, spread: 0.9, dmg: 0.75, knock: 3, shape: 'rain', element: 'bloom', tell: 'it shakes, and small seeds twirl down' },
    },
    weak: { when: 'low', part: 'stem bud', text: 'its green bud, while it lies dizzy after a dive' },
    mats: [
      { id: 'hi_twirl_husk', name: 'Twirl Husk', rarity: 2, icon: 'filament', desc: 'Let go of it and it takes the long way down.', part: { slots: ['grip', 'finish'], elem: 'bloom', wrap: 'bound', tint: '#b98a52', word: 'Husk' } },
      { id: 'hi_twirl_bud', name: 'Dizzy Bud', rarity: 1, icon: 'bloom', desc: 'Set it down and it turns to face the wind, twice.', part: { slots: ['core'], elem: 'bloom', tint: '#a6d668', word: 'Budding' } },
      { id: 'hi_wing_vein', name: 'Whole Wing', rarity: 3, icon: 'bloom', desc: 'The entire wing of a Twirlsam, without a tear. Light as a promise.', part: { slots: ['head', 'finish'], elem: 'bloom', shape: 'leaf', tint: '#e3c46c', word: 'Wholewing' } },
    ],
  },
  thunderloaf: {
    name: 'Thunderloaf', region: 'highlands', danger: 11, count: 2, gait: 'drift', flies: true, hover: [1.6, 0.35, 0],
    look: 'A small thundercloud, freshly risen. It is soft, warm and extremely easy to offend.',
    fall: 2.8,
    stats: { hp: 330, atk: 70, def: 26, poise: 55, radius: 0.85, height: 1.4, speed: 3.9, weight: 0.5 }, resist: { rime: -0.25, volt: 0.6 },
    home: { x: -172, z: -84, r: 15 }, warn: 'goes dark at the edges and grumbles',
    moves: {
      bolts: { kind: 'rain', windup: 1.15, active: 0.2, recover: 1.0, range: 14, r: 1.8, n: 4, spread: 1, dmg: 0.85, knock: 3, shape: 'rain', fx: 'lightning', element: 'volt', tell: 'it frowns and the ground prickles' },
      flop:  { kind: 'slam', windup: 0.85, active: 0.45, recover: 1.8, range: 8, r: 2.6, dmg: 1.05, knock: 6, shape: 'target', rush: true, tell: 'it breathes in until it is round' },
      fizz:  { kind: 'ring', windup: 0.9, active: 0.25, recover: 0.9, range: 6, dmg: 0.8, knock: 3, shape: 'ring', element: 'volt', tell: 'sparks run round its rim' },
    },
    weak: { when: 'low', part: 'soft middle', text: 'its soft middle, when it has rained itself flat' },
    mats: [
      { id: 'hi_cloud_crumb', name: 'Cloud Crumb', rarity: 2, icon: 'bloom', desc: 'It is wet, then dry, then wet again. Good in a draught.', part: { slots: ['core', 'finish'], elem: 'volt', tint: '#dfe5f6', word: 'Cloudcrumb' } },
      { id: 'hi_warm_drop', name: 'Warm Raindrop', rarity: 1, icon: 'core', desc: 'One leg of a Thunderloaf. It has not noticed that it left.', part: { slots: ['finish'], elem: 'tide', tint: '#8fd0ff', word: 'Raindrop' } },
      { id: 'hi_thunder_yeast', name: 'Thunder Yeast', rarity: 4, icon: 'core', desc: 'What makes a Thunderloaf rise. Keep the jar away from bread.', part: { slots: ['core'], elem: 'volt', tint: '#ffd84f', word: 'Thunderyeast' } },
    ],
  },
  galleoon: {
    name: 'Galleoon', region: 'highlands', danger: 17, count: 1, big: true, gait: 'drift', flies: true, hover: [4.2, 1.6, 0],
    look: 'A water bird the size of a ship and rigged like one: two pairs of sails, a mast for a crest, and an anchor it is very proud of.',
    fall: 3.3,
    stats: { hp: 880, atk: 94, def: 50, poise: 300, radius: 2.2, height: 4.6, speed: 5.4, weight: 7 }, resist: { volt: -0.2, bloom: 0.2 },
    home: { x: -400, z: -150, r: 22, leash: 40 }, warn: 'reefs its sails and sounds its horn',
    moves: {
      anchor:    { kind: 'slam',    windup: 1.25, active: 0.35, recover: 3.4, range: 16, r: 3.6, dmg: 1.15, knock: 8, shape: 'target', over: true, tell: 'it stops over you and swings its anchor' },
      ram:       { kind: 'lunge',   windup: 1.15, active: 0.6, recover: 1.3, range: 22, width: 4.2, dmg: 1.15, knock: 9, shape: 'line', rush: true, tell: 'it leans back and all its sails fill' },
      gust:      { kind: 'explode', windup: 1.2, active: 0.3, recover: 1.2, range: 11, arc: 1.5, dmg: 0.85, knock: 9, shape: 'arc', element: 'volt', tell: 'it spreads every sail wide' },
      broadside: { kind: 'rain',    windup: 1.45, active: 0.25, recover: 1.2, range: 20, r: 2.3, n: 7, spread: 1, dmg: 0.85, knock: 4, shape: 'rain', tell: 'little hatches open along its side' },
    },
    weak: { when: 'low', part: 'anchor leg', text: 'its anchor leg, while it is moored to the ground' },
    mats: [
      { id: 'hi_sailfeather', name: 'Sailfeather', rarity: 3, icon: 'filament', desc: 'As long as an arm, hemmed along one edge. Nobody knows who does the hemming.', part: { slots: ['grip', 'finish'], elem: 'volt', wrap: 'wrapped', tint: '#f3e2c0', word: 'Sailfeather' } },
      { id: 'hi_loon_porthole', name: 'Feathered Porthole', rarity: 2, icon: 'shard', desc: 'A brass ring from the side of a Galleoon. Something small used to look out of it.', part: { slots: ['core', 'finish'], elem: null, tint: '#e8a94a', word: 'Porthole' } },
      { id: 'hi_loon_anchor', name: 'Loon Anchor Fluke', rarity: 5, icon: 'shard', desc: 'One point of a Galleoon anchor. Whatever it is part of stays where it is put.', part: { slots: ['head', 'core'], elem: 'volt', shape: 'hooked', tint: '#5f8fb0', word: 'Anchorloon' } },
    ],
  },
};
for (const id in KINDS) { const k = KINDS[id]; k.id = id; k.rule = k.big ? GREAT : SMALL; for (const n in k.moves) k.moves[n].id = n; }
/** Those that are finished and live in the world. */
const READY = ['skirlsack', 'stonelull', 'glissel', 'hushcap', 'tottercairn', 'floehold', 'twirlsam', 'thunderloaf', 'galleoon'];
export const KIND_IDS = READY.filter((id) => Object.hasOwn(KINDS, id));

/** Where each one lives: two of a kind keep a few metres apart. */
export const homeOf = (k, i) => { const a = i * Math.PI + 0.7, r = k.count > 1 ? 7 : 0; return { x: Math.round(k.home.x + Math.cos(a) * r), z: Math.round(k.home.z + Math.sin(a) * r) }; };
export const foeId = (id, i) => 'hi_' + id + '_' + i;
/** How far from home it may go: the server refuses anything beyond referee.js RULE.REACH. */
export const leashOf = (k) => k.home.leash || k.home.r + (k.big ? 32 : 24);

/** For worldboss/foes.js: one entry for every single monster, small ones too. */
export const HEIGHTS_FOES = {};
/** For gearparts.js: what the forge makes of what they leave. */
export const HEIGHTS_PARTS = {};
export const MATS = {};
for (const id of KIND_IDS) {
  const k = KINDS[id];
  for (let i = 0; i < k.count; i++) HEIGHTS_FOES[foeId(id, i)] = { home: homeOf(k, i), level: k.danger, hp: k.stats.hp, back: k.big ? 300 : 150, floor: 0, rule: k.rule };
  for (const m of k.mats) { MATS[m.id] = { ...m, monster: id }; HEIGHTS_PARTS[m.id] = { name: m.name, rarity: m.rarity, from: k.name + 's', ...m.part }; }
}
/** What it leaves, as a row for burst() in loot/table.js, which holds the amounts and lets the server's seed decide. */
export const lootRow = (k) => ({ size: k.big ? 'strong' : 'small', common: k.mats[0].id, second: k.mats[1].id, rare: k.mats[2].id });
