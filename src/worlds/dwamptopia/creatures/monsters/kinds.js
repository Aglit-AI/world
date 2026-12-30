// =============================================================================
// monsters/kinds.js - the wild monsters of World, as plain data (Monsters team, MONSTERS.md).
// Shared definitions, including the watchman adapted from the supplied reference. No three.js or DOM.
//
// A kind:
//   id, name, region (BIOME id), big (made for friends) or small (made for one hero), danger (fixed strength, dangerWord),
//   stats { hp, atk, def, poise, radius, height, speed }, home { x, z, r } (where it lives; the nest sits at the centre),
//   count (how many share the home), night (awake at night instead of by day), rival (kind it squabbles with),
//   habits { day, dusk, night } words shown on its card, warn (what it does when you come near its nest),
//   moves { name: { kind, windup, active, recover, range, dmg, shape, tell } }
//     kind is what src/timing answers (ANSWER in timing/rules.js); shape is how the blow lands:
//     arc (in front), line (a lane), circle (around it), target (a spot at the hero), ring (a wave to jump);
//     tell is the warning sign, in words, for its card and the hunting notes.
//   weak { part, when, text }  when: 'behind' (from behind or above), 'above', 'low' (while it recovers or staggers),
//     'front' (from in front while it staggers).
//   mats [sure, sure, rare] rare comes from breaking the weak point (or, for big ones, three perfect parries).
// =============================================================================

import { registerTwins } from './twins.js';
import { LOOT_ITEMS } from '../../equipment/loot/table.js';

export const MONSTERS = {
  // ---------------------------------------------------------------- Sunmeadow Vale -----------------------------------------
  dondolo: {
    id: 'dondolo', name: 'Don Din Dondolo', title: 'The Thirteenth Hour', boss: true, region: 'meadow', big: true, danger: 18, count: 1, night: false, rival: null,
    look: 'A clocktower drummer west of World. Three taps settle the argument between its bells. Dodge on the fourth beat.',
    stats: { hp: 3100, atk: 104, def: 60, poise: 330, radius: 2, height: 6.2, speed: 4 },
    home: { x: -135, z: 300, r: 26 },
    habits: { day: 'marches in time', dusk: 'rings for supper', night: 'dreams of being a kitchen timer' },
    warn: 'winds its clock',
    moves: {
      tick: { kind: 'melee', windup: 0.9, active: 0.2, recover: 0.7, range: 6, dmg: 1, shape: 'arc', tell: 'the hands tilt left' },
      noon: { kind: 'ring', windup: 1.2, active: 0.3, recover: 1, range: 12, dmg: 1.2, shape: 'ring', tell: 'both hands point straight up' },
      alarm: { kind: 'beam', windup: 1.5, active: 0.35, recover: 1.2, range: 21, dmg: 1.3, shape: 'line', tell: 'the hands tilt right' },
    },
    weak: { part: 'key', when: 'behind', text: 'the brass winding key on its back, from behind or above' },
    mats: ['mon_chiming_tile', 'mon_clock_spring', 'mon_late_key'].map((id, i) => ({ ...LOOT_ITEMS[id], n: i ? 1 : 2 })),
  },
  thistlehop: {
    id: 'thistlehop', name: 'Thistlehop', region: 'meadow', big: false, danger: 3, count: 3, night: false, rival: 'haybellow',
    look: 'A cream-furred hopper the size of a cat, with ears longer than its legs and a purple thistle crown it is very proud of.',
    stats: { hp: 230, atk: 50, def: 18, poise: 40, radius: 0.6, height: 1.1, speed: 5.2 },
    home: { x: 92, z: 318, r: 16 },
    habits: { day: 'nibbles clover and hops in little circles', dusk: 'chases its own tail fluff', night: 'sleeps in a ball inside its fluff burrow' },
    warn: 'thumps the ground and puffs its crown',
    moves: {
      kick:  { kind: 'melee', windup: 0.55, active: 0.15, recover: 0.5, range: 2.4, dmg: 0.9, shape: 'arc', tell: 'its ears fold flat' },
      toss:  { kind: 'lob',   windup: 0.9,  active: 0.2,  recover: 0.6, range: 12,  dmg: 0.8, shape: 'target', tell: 'its crown swells and blushes pink' },
      twirl: { kind: 'spin',  windup: 0.7,  active: 0.25, recover: 0.7, range: 3,   dmg: 0.8, shape: 'circle', tell: 'it turns slowly on one foot' },
    },
    weak: { part: 'tail', when: 'behind', text: 'its fluffy tail, from behind' },
    mats: [
      { id: 'mon_thistle_burr', name: 'Thistle Burr', rarity: 1, n: 2, icon: 'bloom', desc: 'A soft burr shed by a Thistlehop. It clings to cloth and to blades.' },
      { id: 'mon_hop_fluff', name: 'Hop Fluff', rarity: 2, n: 1, icon: 'filament', desc: 'Tail fluff from a Thistlehop, lighter than air on a warm day.' },
      { id: 'mon_crown_thistle', name: 'Crown Thistle', rarity: 3, n: 1, icon: 'bloom', desc: 'The whole proud crown of a Thistlehop. It grows back, slowly and sulkily.' },
    ],
  },
  haybellow: {
    id: 'haybellow', name: 'Haybellow', region: 'meadow', big: true, danger: 6, count: 1, night: false, rival: 'thistlehop',
    look: 'A hill of mossy gold hair on four short legs, with curled little horns and a great blue bellflower growing from its back.',
    stats: { hp: 1150, atk: 70, def: 40, poise: 240, radius: 2.0, height: 3.6, speed: 3.6 },
    home: { x: 130, z: 352, r: 24 },
    habits: { day: 'grazes in a slow loop around its hay nest', dusk: 'shoos Thistlehops off its clover', night: 'sleeps under the blossom trees, ringing softly as it breathes' },
    warn: 'lowers its head and rings its bellflower',
    moves: {
      butt:   { kind: 'melee',   windup: 0.8, active: 0.2,  recover: 0.7, range: 4.5, dmg: 1.0, shape: 'arc', tell: 'it pulls its head back' },
      charge: { kind: 'lunge',   windup: 1.1, active: 0.45, recover: 1.0, range: 16,  dmg: 1.2, shape: 'line', tell: 'it paws the ground three times' },
      stomp:  { kind: 'nova',    windup: 1.0, active: 0.2,  recover: 0.9, range: 7,   dmg: 1.1, shape: 'circle', tell: 'its bellflower rings and glows' },
      sneeze: { kind: 'explode', windup: 1.25, active: 0.25, recover: 0.8, range: 6,  dmg: 0.9, shape: 'arc', tell: 'its nose twitches and its head tips back' },
    },
    weak: { part: 'bell', when: 'behind', text: 'the bellflower on its back, from behind or above' },
    mats: [
      { id: 'mon_sweet_hay', name: 'Sweet Hay Tuft', rarity: 2, n: 3, icon: 'filament', desc: 'Gold hair from a Haybellow. It smells of a summer afternoon.' },
      { id: 'mon_mossy_hide', name: 'Mossy Hide', rarity: 3, n: 2, icon: 'shard', desc: 'A springy patch of Haybellow hide, moss and all. Tough and forgiving.' },
      { id: 'mon_bell_chime', name: 'Bellflower Chime', rarity: 4, n: 1, icon: 'core', desc: 'The ringing heart of a Haybellow bellflower. It hums when a blow lands true.' },
    ],
  },

  // ---------------------------------------------------------------- Pinecrown Highlands ------------------------------------
  conebrisk: {
    id: 'conebrisk', name: 'Conebrisk', region: 'highlands', big: false, danger: 8, count: 3, night: false, rival: 'cragwhistle',
    look: 'A pinecone on long deer legs, with a bushy russet tail and round surprised eyes. Asleep, it is just a pinecone.',
    stats: { hp: 300, atk: 64, def: 26, poise: 50, radius: 0.6, height: 1.2, speed: 5.6 },
    home: { x: -292, z: -36, r: 18 },
    habits: { day: 'buries seeds and forgets where', dusk: 'steals twigs from Cragwhistle nests', night: 'curls up as a pinecone under the pines' },
    warn: 'rattles its scales and stamps',
    moves: {
      nip:   { kind: 'melee', windup: 0.5,  active: 0.15, recover: 0.5, range: 2.2, dmg: 0.9, shape: 'arc', tell: 'it ducks its head' },
      roll:  { kind: 'lunge', windup: 0.8,  active: 0.4,  recover: 1.1, range: 11,  dmg: 1.0, shape: 'line', tell: 'it curls up and rattles' },
      flick: { kind: 'shoot', windup: 0.7,  active: 0.15, recover: 0.6, range: 14,  dmg: 0.8, shape: 'line', tell: 'its tail fluffs up big' },
    },
    weak: { part: 'belly', when: 'low', text: 'its soft belly, while it is dizzy after a roll or a parry' },
    mats: [
      { id: 'mon_pine_scale', name: 'Pine Scale', rarity: 2, n: 2, icon: 'shard', desc: 'A hard, resin-sweet scale from a Conebrisk.' },
      { id: 'mon_brisk_tuft', name: 'Brisk Tail Tuft', rarity: 2, n: 1, icon: 'filament', desc: 'Russet tail hair from a Conebrisk. Quick to dry, quick to spring back.' },
      { id: 'mon_heart_cone', name: 'Heart Cone', rarity: 3, n: 1, icon: 'core', desc: 'The warm seed a Conebrisk keeps at its middle. It smells of rain on pine.' },
    ],
  },
  cragwhistle: {
    id: 'cragwhistle', name: 'Cragwhistle', region: 'highlands', big: true, danger: 11, count: 1, night: false, rival: 'conebrisk',
    look: 'A slate-grey wading bird taller than a house, with a mossy cape and a long beak bored with holes like a flute.',
    stats: { hp: 1500, atk: 86, def: 50, poise: 280, radius: 1.8, height: 5.2, speed: 4.2 },
    home: { x: -258, z: -82, r: 24 },
    habits: { day: 'fishes the cold streams with sudden stabs', dusk: 'whistles one long note from its cairn', night: 'roosts on one leg over its speckled eggs' },
    warn: 'spreads its cape and lets out a warning trill',
    moves: {
      stab:    { kind: 'melee', windup: 0.7, active: 0.15, recover: 0.9, range: 6,  dmg: 1.0, shape: 'line', tell: 'it draws its neck back into an S' },
      whistle: { kind: 'beam',  windup: 1.2, active: 0.35, recover: 0.9, range: 22, dmg: 1.1, shape: 'line', tell: 'the holes in its beak light up one by one' },
      hop:     { kind: 'swoop', windup: 1.0, active: 0.4,  recover: 0.9, range: 12, dmg: 1.1, shape: 'target', tell: 'it crouches and spreads its wings' },
      pebbles: { kind: 'rain',  windup: 1.3, active: 0.2,  recover: 0.8, range: 18, dmg: 0.8, shape: 'rain', tell: 'it scratches the ground and kicks stones up high' },
    },
    weak: { part: 'crest', when: 'low', text: 'its crest, when its head is low after a stab or a parry' },
    mats: [
      { id: 'mon_slate_feather', name: 'Slate Feather', rarity: 3, n: 3, icon: 'filament', desc: 'A stiff grey feather from a Cragwhistle. It sings in the wind.' },
      { id: 'mon_cairn_pebble', name: 'Cairn Pebble', rarity: 2, n: 2, icon: 'shard', desc: 'A round stone from a Cragwhistle nest, polished by years of sitting.' },
      { id: 'mon_flute_crest', name: 'Flute Crest', rarity: 5, n: 1, icon: 'core', desc: 'The crest of a Cragwhistle. Hold it up and the wind plays a note.' },
    ],
  },

  // ---------------------------------------------------------------- Glimmerfen ---------------------------------------------
  wickfrog: {
    id: 'wickfrog', name: 'Wickfrog', region: 'marsh', big: false, danger: 12, count: 3, night: true, rival: 'mossmantle',
    look: 'A squat teal frog with a glowing toadstool on its head, carried like a lantern. It is brightest when it is cross.',
    stats: { hp: 340, atk: 72, def: 30, poise: 55, radius: 0.65, height: 1.0, speed: 4.8 },
    home: { x: 356, z: 286, r: 16 }, wades: true,
    habits: { day: 'dozes in the shade with its lantern dimmed', dusk: 'sings in rings with the other Wickfrogs', night: 'hunts glow-moths across the lily pads' },
    warn: 'brightens its lantern and croaks a deep warning',
    moves: {
      spit:   { kind: 'lob',  windup: 0.8, active: 0.2,  recover: 0.6, range: 12, dmg: 0.8, shape: 'target', tell: 'its lantern flares bright' },
      tongue: { kind: 'pull', windup: 0.6, active: 0.2,  recover: 0.7, range: 8,  dmg: 0.6, shape: 'line', tell: 'its cheeks puff out round' },
      flop:   { kind: 'slam', windup: 0.9, active: 0.3,  recover: 0.8, range: 2.8, dmg: 1.0, shape: 'leap', tell: 'it crouches low and wiggles' },
    },
    weak: { part: 'cap', when: 'behind', text: 'its lantern cap, from behind or above' },
    mats: [
      { id: 'mon_glowslime', name: 'Glowslime', rarity: 2, n: 2, icon: 'bloom', desc: 'Cool, glowing slime from a Wickfrog. It lights a pocket for a night.' },
      { id: 'mon_lantern_spore', name: 'Lantern Spore', rarity: 2, n: 1, icon: 'bloom', desc: 'A drifting spore from a Wickfrog lantern.' },
      { id: 'mon_wick_cap', name: 'Wick Cap', rarity: 3, n: 1, icon: 'core', desc: 'The glowing cap of a Wickfrog. It never quite goes out.' },
    ],
  },
  mossmantle: {
    id: 'mossmantle', name: 'Mossmantle', region: 'marsh', big: true, danger: 15, count: 1, night: false, rival: 'wickfrog',
    look: 'A slow mound of dripping moss with long dangling arms, a small sleepy face and a pale moonlily open on its back.',
    stats: { hp: 1800, atk: 96, def: 56, poise: 300, radius: 2.2, height: 4.4, speed: 3.0 },
    home: { x: 300, z: 196, r: 24 }, wades: true,
    habits: { day: 'combs the shallows for water weed', dusk: 'chases Wickfrogs off its lily pads', night: 'sits so still that reeds grow on it' },
    warn: 'stands tall, dripping, and its moonlily closes',
    moves: {
      swipe:  { kind: 'melee',   windup: 0.9, active: 0.25, recover: 0.8, range: 5.5, dmg: 1.0, shape: 'arc', tell: 'it lifts one long arm behind it' },
      whirl:  { kind: 'spin',    windup: 1.0, active: 0.35, recover: 1.0, range: 6,   dmg: 1.0, shape: 'circle', tell: 'it spreads both arms wide' },
      wave:   { kind: 'ring',    windup: 1.2, active: 0.3,  recover: 0.9, range: 11,  dmg: 1.0, shape: 'ring', tell: 'it raises both arms high to slap the mud' },
      spores: { kind: 'explode', windup: 1.3, active: 0.25, recover: 0.9, range: 6.5, dmg: 1.0, shape: 'circle', tell: 'its moonlily swells and puffs' },
    },
    weak: { part: 'lily', when: 'behind', text: 'the moonlily on its back, from behind or above' },
    mats: [
      { id: 'mon_fen_moss', name: 'Fen Moss', rarity: 3, n: 3, icon: 'bloom', desc: 'A soaked handful of Mossmantle moss. It never dries out.' },
      { id: 'mon_drip_root', name: 'Drip Root', rarity: 3, n: 2, icon: 'filament', desc: 'A long pale root from a Mossmantle arm, strong as rope.' },
      { id: 'mon_moonlily', name: 'Moonlily', rarity: 5, n: 1, icon: 'core', desc: 'The flower from a Mossmantle back. It opens only at night, even in a pocket.' },
    ],
  },

  // ---------------------------------------------------------------- Cinderscar ---------------------------------------------
  cinderpip: {
    id: 'cinderpip', name: 'Cinderpip', region: 'badlands', big: false, danger: 16, count: 3, night: false, rival: 'kilnhorn',
    look: 'A little red lizard with a round kettle belly and a spout on its back. When it is angry, it whistles.',
    stats: { hp: 380, atk: 80, def: 34, poise: 60, radius: 0.6, height: 0.9, speed: 5.0 },
    home: { x: 300, z: -196, r: 16 },
    habits: { day: 'basks on hot stones with its eyes shut', dusk: 'squabbles over the warmest rock', night: 'huddles in a pile around a warm vent' },
    warn: 'steams from its spout and starts to whistle',
    moves: {
      ember: { kind: 'shoot',   windup: 0.7, active: 0.15, recover: 0.6, range: 13, dmg: 0.8, shape: 'line', tell: 'its spout glows orange' },
      flick: { kind: 'melee',   windup: 0.5, active: 0.15, recover: 0.5, range: 2.4, dmg: 0.9, shape: 'arc', tell: 'its tail curls up over its head' },
      pop:   { kind: 'explode', windup: 1.1, active: 0.2,  recover: 1.0, range: 3.6, dmg: 1.1, shape: 'circle', tell: 'it whistles louder and louder and shakes' },
    },
    weak: { part: 'lid', when: 'behind', text: 'the kettle lid on its back, from behind or above' },
    mats: [
      { id: 'mon_warm_scale', name: 'Warm Scale', rarity: 2, n: 2, icon: 'ember', desc: 'A red scale from a Cinderpip that stays warm for days.' },
      { id: 'mon_kettle_ash', name: 'Kettle Ash', rarity: 3, n: 1, icon: 'shard', desc: 'Fine ash from inside a Cinderpip. Smiths like it for polishing.' },
      { id: 'mon_whistle_lid', name: 'Whistle Lid', rarity: 4, n: 1, icon: 'core', desc: 'The little lid of a Cinderpip kettle. Blow through it and it whistles.' },
    ],
  },
  kilnhorn: {
    id: 'kilnhorn', name: 'Kilnhorn', region: 'badlands', big: true, danger: 20, count: 1, night: false, rival: 'cinderpip',
    look: 'A great clay-red ram in a coat of soot-grey puffs. Its curled horns are hollow like kiln pipes and glow at the tips.',
    stats: { hp: 2100, atk: 108, def: 62, poise: 320, radius: 2.1, height: 4.2, speed: 4.0 },
    home: { x: 368, z: -120, r: 26 },
    habits: { day: 'grazes on cinder moss among the vents', dusk: 'climbs a rock and puffs smoke rings at the sunset', night: 'sleeps while Cinderpips warm themselves on its back' },
    warn: 'snorts sparks and scrapes a hoof',
    moves: {
      ram:     { kind: 'lunge', windup: 1.0, active: 0.45, recover: 1.1, range: 18, dmg: 1.2, shape: 'line', tell: 'its horn tips glow white and it scrapes a hoof' },
      sweep:   { kind: 'spin',  windup: 0.85, active: 0.3, recover: 0.8, range: 5.5, dmg: 1.0, shape: 'circle', tell: 'it swings its head low to one side' },
      ring:    { kind: 'ring',  windup: 1.1, active: 0.3,  recover: 0.9, range: 11, dmg: 1.0, shape: 'ring', tell: 'it breathes in and its coat puffs up' },
      cinders: { kind: 'rain',  windup: 1.4, active: 0.2,  recover: 0.8, range: 18, dmg: 0.9, shape: 'rain', tell: 'smoke pours from its horns and sparks rise' },
    },
    weak: { part: 'horns', when: 'front', text: 'its horns, from in front while it staggers' },
    mats: [
      { id: 'mon_soot_wool', name: 'Soot Wool', rarity: 3, n: 3, icon: 'filament', desc: 'Grey wool from a Kilnhorn. It will not burn.' },
      { id: 'mon_kiln_clay', name: 'Kiln Clay', rarity: 3, n: 2, icon: 'shard', desc: 'Hard red clay flaked from a Kilnhorn coat.' },
      { id: 'mon_ember_horn', name: 'Ember Horn', rarity: 5, n: 1, icon: 'ember', desc: 'A horn tip from a Kilnhorn, still glowing. It keeps a forge hot by itself.' },
    ],
  },
  sahur: {
    id:'sahur', name:'Tung Tung Tung Sahur', title:'The Night Watch', boss:true, region:'meadow', big:true, danger:20, count:1, night:false, rival:null,
    look:'A wooden watchman with a bat. Count three knocks and jump the shockwave or dodge the swing.',
    stats:{ hp:4400, atk:109, def:63, poise:360, radius:1.23, height:6.05, speed:5.3 },
    home:{ x:-82, z:367, r:27 },
    habits:{day:'inspects the road',dusk:'calls the village',night:'checks every door'}, warn:'taps the ground three times',
    moves:{
      bonk:{kind:'melee', windup:1.05,active:0.28,recover:0.9,range:6,dmg:1.1,shape:'arc',tell:'the bat rises overhead'},
      wake:{kind:'ring',windup:1.5,active:0.3,recover:1.35,range:13,dmg:1.24,shape:'ring',tell:'the watchman stamps three times'},
      rush:{kind:'lunge',windup:1.2,active:0.55,recover:1.12,range:17,dmg:1.35,shape:'line',tell:'he leans into a long stride'},
    },
    weak:{part:'knot',when:'behind',text:'the knot in the wood on his back'},
    mats:['mon_watchwood','mon_clock_spring','mon_watchbat'].map(id=>({...LOOT_ITEMS[id],n:1})),
  },
  christcrane: {
    id:'christcrane',name:'Christ Crane',title:'King of the Midnight Court',boss:true,region:'peak',big:true,danger:30,count:1,night:false,rival:null,
    look:'Northhem’s giant chess king. Step between the five marked squares and strike the diamond belt when he bows.',
    stats:{hp:8600,atk:129,def:82,poise:470,radius:2.48,height:9.3,speed:4.6},
    home:{x:-904,z:-2860,r:28},
    habits:{day:'counts pawns',dusk:'practises castling',night:'plays both sides'},warn:'announces check',
    moves:{
      check:{kind:'rain',windup:1.7,active:0.25,recover:1.3,range:19,dmg:1.24,shape:'rain',tell:'five squares glow in a cross'},
      castle:{kind:'lunge',windup:1.15,active:0.6,recover:1.45,range:18,dmg:1.18,shape:'line',tell:'the king slides along a file'},
      mate:{kind:'spin',windup:1.22,active:0.55,recover:1.35,range:9,dmg:1.14,shape:'circle',tell:'the crown tilts'},
    },
    weak:{part:'diamond belt',when:'low',text:'his diamond belt during recovery'},
    mats:['mon_chiming_tile','mon_watchwood','mon_royal'].map(id=>({...LOOT_ITEMS[id],n:1})),
  },
};

// These three share the smaller beasts’ rigs, attack patterns and crafting drops.
for (const [id, base, name, x, z, scale] of [
  ['nightflute','cragwhistle','Nightfall Piper',-776,-2860,1.85],
  ['ashhorn','kilnhorn','Ashhorn',1456,1820,2.35],
  ['gloomlily','mossmantle','Gloomlily',1584,1820,2.45],
]) {
  const b = MONSTERS[base], t = b.stats;
  MONSTERS[id] = { ...b, id, name, base, scale, title:z<0?'Giant of Northhem':'Giant of Southhem', boss:true, rival:null,
    look:name + ' guards the ' + (z<0?'northern violet cliffs.':'southern black sands.'), home:{x,z,r:29}, danger:28,
    stats:{...t, hp:t.hp*4, atk:t.atk+26, radius:t.radius*scale, height:t.height*scale, poise:t.poise*1.5},
    moves:Object.fromEntries(Object.entries(b.moves).map(([n,m])=>[n,{...m,range:m.range<10?m.range*1.6:m.range,windup:m.windup+0.2}])) };
}
MONSTERS.creatorlucas = {
  id:'creatorlucas', name:'Lucas', title:'A Challenge from the Creator', boss:true, region:'peak', big:true,
  danger:38, count:1, night:false, rival:null, home:{x:-3400,z:1080,r:42},
  look:'The Creator tests the party. Break blue armor with three hammer strikes or a perfect parry. Dodge or parry the red execution mark at impact.',
  stats:{hp:18200,atk:148,def:95,poise:760,radius:2.6,height:10,speed:5.2},
  habits:{day:'forges constellations',dusk:'inspects his sentries',night:'counts stars'},warn:'raises the orbital crown',
  moves:{
    sweep:{kind:'melee',windup:1.1,active:.25,recover:1.3,range:10,dmg:1.05,shape:'arc',tell:'the gauntlet pulls back'},
    judgment:{kind:'melee',windup:2,active:.24,recover:1.7,range:38,dmg:1,shape:'circle',lethal:true,tell:'the red circle closes. Parry or roll at impact'},
    decree:{kind:'melee',windup:1.35,active:.2,recover:1.25,range:39,dmg:1,shape:'circle',lethal:true,tell:'the shorter red circle closes. Parry or roll at impact'},
    legion:{kind:'rain',windup:2.1,active:.25,recover:1.8,range:30,dmg:.92,shape:'rain',tell:'five stars fall and the guards awaken'},
    zenith:{kind:'melee',windup:1.7,active:.22,recover:1.6,range:42,dmg:1,shape:'circle',lethal:true,tell:'his crown turns red. Parry or roll at impact'},
  },
  weak:{part:'blue armor',when:'low',text:'Three hammer blows or one perfect parry bring him to his knees.'},
  mats:['mon_watchbat','mon_royal','mon_clock_spring'].map(id=>({...LOOT_ITEMS[id],n:2})),
};
// The second and third signatures unlock at 65% and 30%. One shared set of
// attack shapes keeps parry windows and danger markers consistent across lands.
const blows = {
  sweep:['melee','arc',9,1,.24,1,1.08,'a wide fan opens in front'],
  rush:['lunge','line',21,1.3,.68,1.55,1.26,'a lane lights up along its charge'],
  quake:['ring','ring',14,1.55,.3,1.45,1.25,'jump as the circle fills'],
  wheel:['spin','circle',10,1.32,.6,1.2,1.11,'step outside its reach'],
  blast:['beam','line',31,1.46,.34,1.3,1.33,'step sideways across the beam'],
  storm:['rain','rain',26,1.72,.25,1.4,1.19,'run clear of the marked impacts'],
  dive:['swoop','target',23,1.18,1.16,1.8,1.42,'leave the landing mark and shoot with a bow in flight'],
  orb:['lob','target',24,1.06,.23,1.2,1,'the target glows underfoot'],
};
function giant(id,name,title,x,z,level,hp,speed,element,loot,pattern,signatures,look,habit) {
  const moves={};
  for (const key of pattern) {
    const [kind,shape,range,windup,active,recover,dmg,tell]=blows[key];
    moves[key]={kind,shape,range,windup,active,recover,dmg,tell};
  }
  const part=id==='mammoth'?'brow jewel':'chest gem';
  MONSTERS[id]={
    id,name,title,element,home:{x,z,r:34},region:'peak',big:true,boss:true,count:1,night:false,rival:null,danger:level,
    stats:{hp,atk:level*3+39,def:level*2+17,poise:level*17,radius:2.55,height:id==='megalodon'?5:9,speed},
    habits:{day:habit,dusk:'patrols its arena',night:'sleeps beside its nest'},warn:'its '+part+' pulses',
    look:look+(moves.dive?' Use a bow in flight or strike after it lands.':''),
    moves,signatures:signatures.map((label,i)=>[pattern[i+2],label]),
    weak:{part,when:'low',text:'the '+part+' as it recovers or staggers'},
    mats:MONSTERS[loot].mats.map(m=>({...m,n:m.rarity>=4?1:3})),
  };
}
giant('basaltgolem','Basalt Golem','Heart of Rustwater',4960,140,30,12800,3.7,'ember','kilnhorn',
  ['sweep','orb','quake','rush'],['Fault Line','Landslide'],'Jump the tremor, then step sideways as its fists fall.','piles up stones');
giant('mammoth','Mammoth','Windlea’s Last Herd',-4580,-2400,29,11200,4.7,'none','haybellow',
  ['sweep','rush','wheel','quake'],['Ivory Carousel','Thunderstep'],'Stay clear of the tusks. A long charge leaves its brow exposed.','combs the grass with its tusks');
giant('reaper','Grim Reaper','Harvester of Cinders',1580,1960,34,12500,6,'none','gloomlily',
  ['rush','sweep','wheel','storm'],['Black Harvest','Graveyard Shift'],'Step beyond the scythe, then weave through falling tombstones.','counts the lost');
giant('lich','Lich','Crown of Cloverholm',5120,-2350,32,10900,4.3,'rime','christcrane',
  ['orb','wheel','storm','blast'],['Burial Rites','Winter Edict'],'Keep moving between spells. The final beam leaves a narrow path to the chest.','reads the names on its crown');
giant('pyredrake','Pyredrake','Caldera Sovereign',-4300,-700,33,13000,5.3,'ember','kilnhorn',
  ['sweep','dive','blast','storm'],['Furnace Breath','Molten Sky'],'Evade the flame lane and watch for falling lava.','warms its wings over the vents');
giant('megalodon','Megalodon','Terror of the Reef',-3400,-290,33,12300,6.4,'none','mossmantle',
  ['rush','sweep','quake','wheel'],['Breaker','Maelstrom'],'The shark swims through the air pocket. Jump the breaker and avoid its tail.','circles the pearl');
giant('stormcoil','Stormcoil','Thunder in the Void',-4200,300,35,13200,5.8,'volt','dondolo',
  ['blast','sweep','storm','dive'],['Starfall','Lightning Rod'],'Dodge the lightning lane and leave the marked ground.','chases sparks between craters');
giant('ferryman','The Ferryman','Keeper of the Last Crossing',-5020,-1580,37,15300,5.2,'ember','kilnhorn',
  ['sweep','orb','quake','blast'],['Toll of the Lost','River of Fire'],'Jump the toll wave, then dodge across the beam and strike the coal in his chest.','counts the lamps of the departed');
giant('rimewing','Rimewing','The Frozen Updraft',-5000,1300,36,14100,5.5,'rime','cragwhistle',
  ['dive','wheel','quake','blast'],['Glacial Wake','Whiteout'],'Jump the ice wave, then sidestep the frost beam.','listens to the cloud harp');
registerTwins(giant);
export const MONSTER_IDS = Object.keys(MONSTERS);

/** Every material any monster leaves, by id: { ...mat, monster }. */
export const MATS = {};
for (const id of MONSTER_IDS) for (const m of MONSTERS[id].mats) MATS[m.id] ??= Object.assign({ monster: id }, m);

/** Which part of the day a monster is in, from the shared clock (0..24 hours): 'awake' | 'dusk' | 'asleep'. */
export function dayPart(kind, hours) {
  const h = ((hours % 24) + 24) % 24;
  const dusk = h >= 17.5 && h < 20;
  if (dusk) return 'dusk';
  const day = h >= 6 && h < 17.5;
  return (kind.night ? !day : day) ? 'awake' : 'asleep';
}
