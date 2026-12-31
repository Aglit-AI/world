// =============================================================================
// Lumenreach: Shards of the Hollow Sky — data.js
// All game content. PURE DATA + tiny pure helpers. No imports, no three.js, no DOM.
// Positions are world metres: +X east, +Z south, +Y up. Map "north" is -Z.
// Colours are CSS hex strings ('#rrggbb'); convert with new THREE.Color(hex).
// =============================================================================

import { POTION_ITEMS, POTION_RECIPES, POTION_STOCK, WARD_MEND } from '../equipment/potions/list.js';
import { VIK_DISHES } from '../settlements/vik/menu.js';
import { CAFE_ITEMS } from '../settlements/cafe/menu.js';
import { CAFE } from '../settlements/cafe/plan.js';
import { WILD_ITEMS } from '../../../wildlife/materials.js';
import { SPEARS } from '../equipment/spears/rules.js';
import { TRAP_ITEMS } from '../creatures/trapping/rules.js';
import { SLIME_ITEMS } from '../settlements/kevins/items.js';
import { WOOD_ITEMS } from '../settlements/wood/rules.js';
import { applyLoot } from '../equipment/loot/table.js';
import { LOWLAND_FOES, LOWLAND_CAMPS, LOWLAND_CHESTS, LOWLAND_ITEMS } from '../creatures/monsters/lowlands/data.js';
import { EARTH_CAMPS, EARTH_CHESTS } from '../geography/lands/camps.js';
import { RACHEL, RACHEL_TALK } from '../settlements/rachel/who.js';
export const GAME = {
  title: 'Aglit',
  subtitle: 'The world as we know it',
  version: '1.0.0',
  saveVersion: 1,
  saveKey: 'lumenreach.save.v1',
};

// -----------------------------------------------------------------------------
// ELEMENTS
// -----------------------------------------------------------------------------
// Six elements. A hit with an element leaves an AURA on the target for
// C.AURA_DUR seconds. A hit with a DIFFERENT element on an aura consumes it and
// triggers the reaction for that pair (see REACTIONS). 'none' = physical.
// weakTo: an enemy SHIELD of this element takes x2.2 from those elements.
// heroStatus: status applied to the active hero by an enemy hit of this element.
export const ELEMENT_IDS = ['ember', 'rime', 'volt', 'bloom', 'tide', 'lumen'];

export const ELEMENTS = {
  ember: {
    id: 'ember', name: 'Ember', icon: 'ember',
    color: '#ff6a3d', color2: '#ffd27a', dark: '#8a2414',
    weakTo: ['tide', 'rime'],
    heroStatus: { id: 'burn', dur: 4, power: 0.012 },
    desc: 'Living coal-light. Bites hard and keeps biting.',
  },
  rime: {
    id: 'rime', name: 'Rime', icon: 'rime',
    color: '#7fd8ff', color2: '#e9fbff', dark: '#2a5c8f',
    weakTo: ['ember', 'volt'],
    heroStatus: { id: 'chill', dur: 4, power: 0.3 },
    desc: 'The hush of first frost. Slows, stills and shatters.',
  },
  volt: {
    id: 'volt', name: 'Volt', icon: 'volt',
    color: '#c18bff', color2: '#fff27a', dark: '#4b2a8f',
    weakTo: ['bloom', 'rime'],
    heroStatus: { id: 'jolt', dur: 2, power: 30 },
    desc: 'Bottled thunder. Leaps between anything careless enough to stand close.',
  },
  bloom: {
    id: 'bloom', name: 'Bloom', icon: 'bloom',
    color: '#7be06a', color2: '#ffb3d1', dark: '#256b3a',
    weakTo: ['ember', 'rime'],
    heroStatus: { id: 'snare', dur: 3.5, power: 0.25 },
    desc: 'Root, thorn and petal. Mends friends and tangles everything else.',
  },
  tide: {
    id: 'tide', name: 'Tide', icon: 'tide',
    color: '#3fa7ff', color2: '#b8f1ff', dark: '#1b3f9a',
    weakTo: ['volt', 'bloom'],
    heroStatus: { id: 'soaked', dur: 6, power: 0.5 },
    desc: 'Rain, fen-water and sea. Rarely dangerous alone; never alone for long.',
  },
  lumen: {
    id: 'lumen', name: 'Lumen', icon: 'lumen',
    color: '#ffe9a8', color2: '#ffffff', dark: '#b08a2e',
    weakTo: ['volt', 'ember'],
    heroStatus: { id: 'dazzle', dur: 5, power: 0.5 },
    desc: 'Starlight fallen through the Hollow. Turns other elements strange and generous.',
  },
};

/** Colour used for physical ('none') hits and neutral UI. */
export const PHYSICAL = { id: 'none', name: 'Physical', icon: 'none', color: '#f4efe6', color2: '#ffffff', dark: '#6b6560' };

// -----------------------------------------------------------------------------
// STATUSES (timed effects on enemies and/or heroes; combat.js owns ticking)
// -----------------------------------------------------------------------------
// kind: 'dot'   power = damage per second (enemy: absolute hp/s, hero: fraction of max HP/s)
//       'stun'  cannot act or move        'root' cannot move, may attack
//       'slow'  power = fraction of move speed removed
//       'stat'  power = fraction, see `stat`
//       'buff'  hero-side positive effect, `stats` merged while active
// bossImmune statuses are converted for bosses: see `bossAs`.
export const STATUSES = {
  burn:    { id: 'burn',    name: 'Burning',  kind: 'dot',  tick: 0.5, element: 'ember', color: '#ff6a3d', icon: 'ember' },
  frozen:  { id: 'frozen',  name: 'Frozen',   kind: 'stun', color: '#bfefff', icon: 'rime', bossImmune: true, bossAs: { id: 'slow', power: 0.45, durMul: 0.6 },
             shatterScale: 2.0, reapplyLock: 4 }, // heavy hits (charged / plunge / ult) break it early for a shatter burst
  rooted:  { id: 'rooted',  name: 'Rooted',   kind: 'root', color: '#7be06a', icon: 'bloom', bossImmune: true, bossAs: { id: 'slow', power: 0.35, durMul: 0.6 } },
  stagger: { id: 'stagger', name: 'Staggered', kind: 'stun', color: '#ffffff', icon: 'none', bossImmune: true, bossAs: null },
  slow:    { id: 'slow',    name: 'Slowed',   kind: 'slow', color: '#9fd0ff', icon: 'tide' },
  defDown: { id: 'defDown', name: 'Brittle',  kind: 'stat', stat: 'def', color: '#c18bff', icon: 'volt' },
  atkDown: { id: 'atkDown', name: 'Scalded',  kind: 'stat', stat: 'atk', color: '#ffb08a', icon: 'ember' },
  taunted: { id: 'taunted', name: 'Distracted', kind: 'taunt', color: '#e9fbff', icon: 'rime', bossImmune: true, bossAs: null },
  // Hero debuffs from monster signatures and elemental hits
  sleep: { id: 'sleep', name: 'Asleep', kind: 'stun', color: '#d5c4ff', icon: 'bloom', hero: true },
  paralysis: { id: 'paralysis', name: 'Paralysis', kind: 'stun', color: '#ffe782', icon: 'volt', hero: true },
  curse: { id: 'curse', name: 'Death curse', kind: 'curse', color: '#ff78ae', icon: 'boss', hero: true },
  chill:   { id: 'chill',   name: 'Chilled',  kind: 'slow', color: '#7fd8ff', icon: 'rime', hero: true },
  jolt:    { id: 'jolt',    name: 'Jolted',   kind: 'drain', color: '#fff27a', icon: 'volt', hero: true },   // on apply: lose `power` stamina
  snare:   { id: 'snare',   name: 'Snared',   kind: 'slow', color: '#7be06a', icon: 'bloom', hero: true, noDash: true },
  soaked:  { id: 'soaked',  name: 'Soaked',   kind: 'stat', stat: 'staminaRegen', color: '#3fa7ff', icon: 'tide', hero: true },
  dazzle:  { id: 'dazzle',  name: 'Dazzled',  kind: 'stat', stat: 'energyGain', color: '#ffe9a8', icon: 'lumen', hero: true },
};

// -----------------------------------------------------------------------------
// REACTIONS (15 = every unordered pair of the six elements)
// -----------------------------------------------------------------------------
// Fields (combat.js implements them generically):
//   pair      two element ids (order irrelevant)
//   mult      multiplier applied to the damage of the triggering hit (1 = none)
//   burst     { radius, scale, element } extra AoE around the target; damage =
//             reactionBase(attackerLevel) * scale * (1 + attacker elem bonus)
//   statuses  [{ id, dur, power? }] applied to the target ...
//   spread    ... and to every enemy within this radius of it (0 = target only)
//   special   one of:
//     { kind:'energy',    amount }                         flat energy to the whole party
//     { kind:'chain',     jumps, radius, scale, falloff, element }  lightning hops enemy to enemy
//     { kind:'seekers',   count, scale, radius, element }  homing bolts launched at nearby enemies
//     { kind:'crystal',   shieldFrac, dur, life }          drops a shield crystal the hero walks over
//     { kind:'healZone',  radius, dur, healFrac, dmgScale, element }  ground zone: heals hero / hurts enemies per second
//     { kind:'healParty', frac }                           heals every living hero by frac of max HP
//     { kind:'veil',      dur, stats }                     party buff
// Power for 'burn' here is a multiple of reactionBase per second.
export const REACTIONS = {
  thawburst: {
    id: 'thawburst', name: 'Thawburst', pair: ['ember', 'rime'], color: '#ffb27a',
    mult: 1.75, burst: null, statuses: [], spread: 0, special: null,
    desc: 'Frost flash-boils. The triggering hit strikes for 175%.',
  },
  flashfire: {
    id: 'flashfire', name: 'Flashfire', pair: ['ember', 'volt'], color: '#ff9a5e',
    mult: 1, burst: { radius: 4.5, scale: 2.2, element: 'ember' }, statuses: [{ id: 'stagger', dur: 0.8 }], spread: 4.5, special: null,
    desc: 'A spark finds the coal. Explodes around the target and staggers everything caught in it.',
  },
  wildfire: {
    id: 'wildfire', name: 'Wildfire', pair: ['bloom', 'ember'], color: '#ffa23a',
    mult: 1, burst: null, statuses: [{ id: 'burn', dur: 6, power: 0.9 }], spread: 5, special: null,
    desc: 'Dry briar catches. The target and its neighbours burn for six seconds.',
  },
  scald: {
    id: 'scald', name: 'Scald', pair: ['ember', 'tide'], color: '#ffd0c0',
    mult: 1.5, burst: null, statuses: [{ id: 'atkDown', dur: 8, power: 0.3 }], spread: 0, special: null,
    desc: 'A burst of steam. The hit strikes for 150% and the target hits 30% softer for a while.',
  },
  sunflare: {
    id: 'sunflare', name: 'Sunflare', pair: ['ember', 'lumen'], color: '#fff0a0',
    mult: 1.25, burst: { radius: 3.5, scale: 1.2, element: 'lumen' }, statuses: [{ id: 'stagger', dur: 1.5 }], spread: 0,
    special: { kind: 'energy', amount: 6 },
    desc: 'A little noon, briefly. Blinds the target and feeds the party energy.',
  },
  shatterarc: {
    id: 'shatterarc', name: 'Shatterarc', pair: ['rime', 'volt'], color: '#b9c8ff',
    mult: 1, burst: { radius: 3.5, scale: 1.4, element: 'rime' }, statuses: [{ id: 'defDown', dur: 8, power: 0.35 }], spread: 3.5, special: null,
    desc: 'Lightning cracks the ice. Nearby foes turn Brittle: 35% less defence.',
  },
  frostbriar: {
    id: 'frostbriar', name: 'Frostbriar', pair: ['bloom', 'rime'], color: '#a8f0d0',
    mult: 1, burst: { radius: 3, scale: 1.0, element: 'bloom' }, statuses: [{ id: 'rooted', dur: 3.5 }], spread: 3, special: null,
    desc: 'Frozen thorns erupt from the ground and hold nearby foes in place.',
  },
  glaciate: {
    id: 'glaciate', name: 'Glaciate', pair: ['rime', 'tide'], color: '#bfefff',
    mult: 1, burst: null, statuses: [{ id: 'frozen', dur: 3.5 }], spread: 0, special: null,
    desc: 'Wet things freeze solid. A heavy hit shatters the ice for bonus damage.',
  },
  prism: {
    id: 'prism', name: 'Prism', pair: ['lumen', 'rime'], color: '#e6f4ff',
    mult: 1.1, burst: null, statuses: [], spread: 0,
    special: { kind: 'crystal', shieldFrac: 0.16, dur: 12, life: 10 },
    desc: 'Starlight sets in ice. Leaves a shield crystal; walk over it to be warded.',
  },
  sporestorm: {
    id: 'sporestorm', name: 'Sporestorm', pair: ['bloom', 'volt'], color: '#d6ff7a',
    mult: 1, burst: null, statuses: [], spread: 0,
    special: { kind: 'seekers', count: 3, scale: 0.9, radius: 12, element: 'bloom' },
    desc: 'Charged pollen bursts into three seeking spores.',
  },
  conduct: {
    id: 'conduct', name: 'Conduct', pair: ['tide', 'volt'], color: '#9fb8ff',
    mult: 1, burst: null, statuses: [{ id: 'stagger', dur: 0.5 }], spread: 0,
    special: { kind: 'chain', jumps: 4, radius: 9, scale: 1.1, falloff: 0.85, element: 'volt' },
    desc: 'Lightning takes the wet road and hops through up to four more foes.',
  },
  starpulse: {
    id: 'starpulse', name: 'Starpulse', pair: ['lumen', 'volt'], color: '#f3e0ff',
    mult: 1, burst: { radius: 5, scale: 1.3, element: 'lumen' }, statuses: [], spread: 0,
    special: { kind: 'energy', amount: 10 },
    desc: 'A ringing pulse of light. Hurts foes, and charges every ultimate a little.',
  },
  overgrowth: {
    id: 'overgrowth', name: 'Overgrowth', pair: ['bloom', 'tide'], color: '#74e0b0',
    mult: 1, burst: null, statuses: [], spread: 0,
    special: { kind: 'healZone', radius: 4.5, dur: 6, healFrac: 0.025, dmgScale: 0.5, element: 'bloom' },
    desc: 'A watered garden springs up: mends whoever stands in it and nettles your foes.',
  },
  radiantbloom: {
    id: 'radiantbloom', name: 'Radiant Bloom', pair: ['bloom', 'lumen'], color: '#f2ffb0',
    mult: 1, burst: null, statuses: [], spread: 0,
    special: { kind: 'healParty', frac: 0.12 },
    desc: 'A flower opens to the starlight. Every hero is healed for 12% of max HP.',
  },
  mirrormist: {
    id: 'mirrormist', name: 'Mirrormist', pair: ['lumen', 'tide'], color: '#cfe8ff',
    mult: 1, burst: null, statuses: [{ id: 'slow', dur: 6, power: 0.4 }], spread: 5,
    special: { kind: 'veil', dur: 8, stats: { atkPct: 0.2, moveSpd: 0.1 } },
    desc: 'A shining fog. Foes wade through it slowly; the party strikes 20% harder.',
  },
};

/** Order-independent key for a pair of element ids. */
export function pairKey(a, b) { return a < b ? a + '|' + b : b + '|' + a; }

/** pairKey -> reaction id. Built once at import. */
export const REACTION_BY_PAIR = (() => {
  const m = {};
  for (const id in REACTIONS) { const r = REACTIONS[id]; m[pairKey(r.pair[0], r.pair[1])] = id; }
  return m;
})();

// -----------------------------------------------------------------------------
// BIOMES
// -----------------------------------------------------------------------------
// anchors: soft Voronoi sites ({x,z,r}); core.js blends heights by them.
// palette: terrain vertex colours + prop colours. veg: scatter rules for world.js
//   (density = instances per 100 m x 100 m; world.js may scale by quality).
// music: seed parameters for audio.js (root = MIDI note; scale = key into SCALES).
export const BIOME_IDS = ['meadow', 'highlands', 'marsh', 'badlands', 'peak', 'crown'];

export const BIOMES = {
  meadow: {
    id: 'meadow', name: 'Sunmeadow Vale', blurb: 'Rolling gold-green hills around World.',
    anchors: [{ x: 0, z: 250, r: 300 }, { x: -150, z: 330, r: 220 }, { x: 110, z: 60, r: 150 }],
    surface: 'grass', levels: [1, 5],
    palette: {
      grassLo: '#7fd46a', grassHi: '#c9ec7a', dirt: '#c9a06a', rock: '#a9a6b8', cliff: '#8d87a3', sand: '#f3e2ae',
      leaf: ['#5fc86a', '#8fdc5a', '#ffb7c8'], trunk: '#8a5a3c', flowers: ['#ffffff', '#ffd84a', '#ff8fb0', '#8fb8ff'],
      fog: '#cfeeff', accent: '#ffd84a',
    },
    veg: [
      { kind: 'roundTree', density: 5, minScale: 0.9, maxScale: 1.6 },
      { kind: 'blossomTree', density: 1.2, minScale: 0.9, maxScale: 1.3 },
      { kind: 'bush', density: 6, minScale: 0.6, maxScale: 1.2 },
      { kind: 'flowerPatch', density: 16, minScale: 0.8, maxScale: 1.4 },
      { kind: 'grassTuft', density: 90, minScale: 0.7, maxScale: 1.3 },
      { kind: 'rock', density: 2.5, minScale: 0.5, maxScale: 1.5 },
    ],
    ambience: 'birdsong', music: { root: 62, scale: 'majorPent', bpm: 88, lead: 'flute', mood: 'bright' },
    weather: { clear: 0.7, rain: 0.25, storm: 0.05 },
  },
  highlands: {
    id: 'highlands', name: 'Pinecrown Highlands', blurb: 'Windy ridges of blue pine and old stone.',
    anchors: [{ x: -330, z: 30, r: 290 }],
    surface: 'grass', levels: [6, 11],
    palette: {
      grassLo: '#4fae7a', grassHi: '#86cf8a', dirt: '#a8835c', rock: '#8f93a8', cliff: '#6f7391', sand: '#d9cfa8',
      leaf: ['#2f8f7a', '#3fa58a', '#58b89a'], trunk: '#6b4a3a', flowers: ['#d9c8ff', '#ffffff', '#ffe08a'],
      fog: '#c7e6e6', accent: '#58b89a',
    },
    veg: [
      { kind: 'pine', density: 9, minScale: 0.9, maxScale: 1.9 },
      { kind: 'bush', density: 3, minScale: 0.6, maxScale: 1.1 },
      { kind: 'grassTuft', density: 55, minScale: 0.7, maxScale: 1.2 },
      { kind: 'boulder', density: 2.2, minScale: 0.8, maxScale: 2.4 },
      { kind: 'rock', density: 4, minScale: 0.5, maxScale: 1.4 },
      { kind: 'flowerPatch', density: 5, minScale: 0.7, maxScale: 1.1 },
    ],
    ambience: 'wind', music: { root: 57, scale: 'dorian', bpm: 76, lead: 'pluck', mood: 'wistful' },
    weather: { clear: 0.55, rain: 0.25, storm: 0.2 },
  },
  marsh: {
    id: 'marsh', name: 'Glimmerfen', blurb: 'A drowned garden lit by its own mushrooms.',
    anchors: [{ x: 320, z: 240, r: 260 }],
    surface: 'mud', levels: [10, 15],
    palette: {
      grassLo: '#3f8f7a', grassHi: '#6fc7a0', dirt: '#5a5f52', rock: '#6f7f8a', cliff: '#56657a', sand: '#8fae96',
      leaf: ['#3fae9a', '#6f6fd0', '#58d0c0'], trunk: '#4a4a5c', flowers: ['#7af7e0', '#c9a0ff', '#f0ff9a'],
      fog: '#9fe0d6', accent: '#7af7e0',
    },
    veg: [
      { kind: 'glowMushroom', density: 4.5, minScale: 0.8, maxScale: 2.6 },
      { kind: 'willow', density: 3, minScale: 1.0, maxScale: 1.6 },
      { kind: 'reed', density: 40, minScale: 0.7, maxScale: 1.3 },
      { kind: 'lilyPad', density: 14, minScale: 0.7, maxScale: 1.4 },
      { kind: 'rock', density: 1.5, minScale: 0.5, maxScale: 1.2 },
    ],
    ambience: 'frogs', music: { root: 59, scale: 'lydian', bpm: 70, lead: 'bell', mood: 'mysterious' },
    weather: { clear: 0.35, rain: 0.4, mist: 0.25 },
  },
  badlands: {
    id: 'badlands', name: 'Cinderscar', blurb: 'Terraced red mesas over a sleeping forge-vein.',
    anchors: [{ x: 330, z: -150, r: 290 }],
    surface: 'stone', levels: [15, 21],
    palette: {
      grassLo: '#c8684a', grassHi: '#e8a060', dirt: '#8a4a3a', rock: '#6a4a52', cliff: '#52323e', sand: '#e6b07a',
      leaf: ['#3a2a30', '#ff8a3a', '#ffc04a'], trunk: '#2e2228', flowers: ['#ff8a3a', '#ffd04a'],
      fog: '#f0b890', accent: '#ff8a3a',
    },
    veg: [
      { kind: 'charTree', density: 2.6, minScale: 0.9, maxScale: 1.7 },
      { kind: 'emberBush', density: 4, minScale: 0.6, maxScale: 1.2 },
      { kind: 'basaltSpire', density: 2.4, minScale: 0.8, maxScale: 2.8 },
      { kind: 'rock', density: 6, minScale: 0.5, maxScale: 1.6 },
      { kind: 'lavaCrack', density: 1.4, minScale: 1.0, maxScale: 2.5 },
    ],
    ambience: 'embers', music: { root: 55, scale: 'phrygian', bpm: 96, lead: 'reed', mood: 'tense' },
    weather: { clear: 0.6, ashfall: 0.35, storm: 0.05 },
  },
  peak: {
    id: 'peak', name: 'Mount Halcyon', blurb: 'The quiet mountain. Snow that glows faintly at night.',
    anchors: [{ x: -40, z: -360, r: 260 }],
    surface: 'snow', levels: [20, 26],
    palette: {
      grassLo: '#e6f2ff', grassHi: '#ffffff', dirt: '#b8c6dc', rock: '#8fa0c0', cliff: '#6f82aa', sand: '#dfe9f5',
      leaf: ['#dff3ff', '#a8d8f0', '#7fbfe0'], trunk: '#5a5068', flowers: ['#bfefff', '#ffffff'],
      fog: '#e4f2ff', accent: '#9fe0ff',
    },
    veg: [
      { kind: 'snowPine', density: 4.5, minScale: 0.9, maxScale: 1.8 },
      { kind: 'iceSpike', density: 2.5, minScale: 0.7, maxScale: 2.6 },
      { kind: 'boulder', density: 2.5, minScale: 0.8, maxScale: 2.2 },
      { kind: 'rock', density: 3, minScale: 0.5, maxScale: 1.3 },
    ],
    ambience: 'coldwind', music: { root: 60, scale: 'aeolian', bpm: 64, lead: 'glass', mood: 'still' },
    weather: { clear: 0.45, snow: 0.45, storm: 0.1 },
  },
  crown: {
    id: 'crown', name: 'The Hollow Crown', blurb: 'A sky-temple that fell most of the way and then thought better of it.',
    anchors: [{ x: 30, z: -30, r: 105 }],
    surface: 'stone', levels: [26, 28],
    palette: {
      grassLo: '#b8b07a', grassHi: '#e6dca0', dirt: '#a09a8a', rock: '#c8c2d6', cliff: '#9a94b4', sand: '#e0d8c0',
      leaf: ['#e6dca0', '#c9b8ff', '#ffffff'], trunk: '#8a84a0', flowers: ['#ffe9a8', '#c9b8ff'],
      fog: '#e0d8ff', accent: '#ffe9a8',
    },
    veg: [
      { kind: 'ruinPillar', density: 2.2, minScale: 0.8, maxScale: 1.8 },
      { kind: 'grassTuft', density: 40, minScale: 0.7, maxScale: 1.2 },
      { kind: 'rock', density: 5, minScale: 0.6, maxScale: 1.8 },
      { kind: 'floatRock', density: 1.2, minScale: 0.8, maxScale: 2.4 },
    ],
    ambience: 'hollow', music: { root: 58, scale: 'wholeTone', bpm: 60, lead: 'choir', mood: 'awe' },
    weather: { clear: 0.8, storm: 0.2 },
  },
};

/** Scales for the generative music (semitone offsets from root). */
export const SCALES = {
  majorPent: [0, 2, 4, 7, 9],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  aeolian: [0, 2, 3, 5, 7, 8, 10],
  wholeTone: [0, 2, 4, 6, 8, 10],
  minorPent: [0, 3, 5, 7, 10],
  major: [0, 2, 4, 5, 7, 9, 11],
};

/** Extra music cues (audio.js). Layered over / instead of the biome theme. */
export const MUSIC_CUES = {
  title:   { root: 62, scale: 'major', bpm: 72, lead: 'bell', mood: 'hopeful' },
  village: { root: 65, scale: 'major', bpm: 100, lead: 'pluck', mood: 'cosy' },
  night:   { bpmMul: 0.82, lead: 'glass', mood: 'hushed' },          // modifier applied to the biome theme at night
  combat:  { scale: 'minorPent', bpmMul: 1.5, drums: true, mood: 'driving' }, // layer added while G.combat.inCombat
  boss_bramblemaw: { root: 52, scale: 'phrygian', bpm: 138, lead: 'reed', mood: 'stomping' },
  boss_noctyra:    { root: 50, scale: 'aeolian', bpm: 150, lead: 'choir', mood: 'grand' },
  victory: { root: 62, scale: 'major', bpm: 110, lead: 'bell', mood: 'fanfare' },
};

// -----------------------------------------------------------------------------
// SKY / TIME / WEATHER
// -----------------------------------------------------------------------------
// Hours run 0..24. Phases: night [20.5,4.5), dawn [4.5,7), day [7,17.5), dusk [17.5,20.5).
// world.js lerps between these keyframes (sorted by hour, wraps at 24).
export const SKY_KEYS = [
  { hour: 0,    top: '#0b1030', horizon: '#243066', sun: '#9fb8ff', ambient: '#3a4a8a', fog: '#1a2450', rim: '#7f9cff', light: 0.32, stars: 1.0, cloud: '#3a4680' },
  { hour: 4.5,  top: '#1a2050', horizon: '#5a4a80', sun: '#b0a8ff', ambient: '#4a5090', fog: '#3a3a6a', rim: '#9f9cff', light: 0.38, stars: 0.8, cloud: '#5a5590' },
  { hour: 6,    top: '#5a78c8', horizon: '#ffb48a', sun: '#ffd0a0', ambient: '#a890b0', fog: '#f0c0a8', rim: '#ffc890', light: 0.75, stars: 0.1, cloud: '#ffd8c8' },
  { hour: 8,    top: '#3f8fe8', horizon: '#bfe6ff', sun: '#fff4d8', ambient: '#b8d0f0', fog: '#cfeaff', rim: '#fff0c0', light: 1.0,  stars: 0.0, cloud: '#ffffff' },
  { hour: 13,   top: '#2f7fe6', horizon: '#c8ecff', sun: '#fffaf0', ambient: '#c0d8f8', fog: '#d6efff', rim: '#ffffff', light: 1.08, stars: 0.0, cloud: '#ffffff' },
  { hour: 17,   top: '#4a78d8', horizon: '#ffd8a0', sun: '#ffe0a8', ambient: '#c8b8c8', fog: '#f4d8b8', rim: '#ffd890', light: 0.95, stars: 0.0, cloud: '#fff0dc' },
  { hour: 19,   top: '#3a3a90', horizon: '#ff8a70', sun: '#ff9a70', ambient: '#9a70a0', fog: '#d88a90', rim: '#ff9a80', light: 0.7,  stars: 0.25, cloud: '#ff9aa0' },
  { hour: 20.5, top: '#141a48', horizon: '#3a3a80', sun: '#a8b0ff', ambient: '#444a90', fog: '#28306a', rim: '#8f9cff', light: 0.38, stars: 0.9, cloud: '#4a4a8a' },
  { hour: 24,   top: '#0b1030', horizon: '#243066', sun: '#9fb8ff', ambient: '#3a4a8a', fog: '#1a2450', rim: '#7f9cff', light: 0.32, stars: 1.0, cloud: '#3a4680' },
];

export const DAY_PHASES = [
  { id: 'night', from: 20.5, to: 4.5 },
  { id: 'dawn',  from: 4.5,  to: 7 },
  { id: 'day',   from: 7,    to: 17.5 },
  { id: 'dusk',  from: 17.5, to: 20.5 },
];

// fog: multiplier on fog density; light: multiplier on sun light; wet: enemies/heroes outdoors get a Tide aura.
export const WEATHER = {
  clear:   { id: 'clear',   name: 'Clear',     fog: 1.0, light: 1.0,  particles: null,   wet: false, minDur: 150, maxDur: 320 },
  rain:    { id: 'rain',    name: 'Rain',      fog: 1.6, light: 0.78, particles: 'rain', wet: true,  minDur: 80,  maxDur: 170 },
  storm:   { id: 'storm',   name: 'Thunderstorm', fog: 1.9, light: 0.6, particles: 'rain', wet: true, lightning: true, minDur: 60, maxDur: 120 },
  mist:    { id: 'mist',    name: 'Glowmist',  fog: 2.6, light: 0.85, particles: 'motes', wet: false, minDur: 90, maxDur: 180 },
  ashfall: { id: 'ashfall', name: 'Ashfall',   fog: 1.7, light: 0.85, particles: 'ash',  wet: false, minDur: 90,  maxDur: 180 },
  snow:    { id: 'snow',    name: 'Snowfall',  fog: 1.8, light: 0.9,  particles: 'snow', wet: false, minDur: 100, maxDur: 220 },
};

// -----------------------------------------------------------------------------
// WORLD LAYOUT (fixed anchors the terrain function in core.js is built around)
// -----------------------------------------------------------------------------
export const WORLD = {
  size: 1200, half: 600, seaLevel: 0,
  seed: 20261,
  islandInner: 455, islandOuter: 580,     // coast falloff band (distance from centre, after warp)
  peak: { x: -40, z: -360, height: 204 }, // summit of Mount Halcyon
  spawn: { x: -18.6, z: 323, yaw: 3.2 }, // new-game start: on Lamp Lane, looking up it to the Warden Hall
  overlook: { x: -228, z: 150, yaw: -2.12 }, // dawn above the valley, separate from the opening cast
  titleCam: { x: -28, z: 372, radius: 80, height: 30, speed: 0.045 }, // where the title cast stands (anime/titlecast.js); a slow orbit until it is ready
};

// Village of Dwampville. Building coords are ABSOLUTE world x,z. w = width (x), d = depth (z), h = wall height.
// world.js builds meshes + colliders from this list (kind decides the look), free to add fences/lamps/props.
export const VILLAGE = {
  id: 'lanternrest', name: 'World', x: -20, z: 300, radius: 62, groundY: 10,
  // Where people walk: [x, z] points and half the paved width. Lamp Lane runs from the south field up to the Warden Hall; the rest leave it.
  // world.js paves these, core.js reads them for footsteps, and the trails outside (world.js ROADS) join their ends.
  lanes: [
    { id: 'lamp', w: 2.5, pts: [[-9.5, 352], [-13, 344], [-17, 334.5], [-19, 324], [-18.4, 314], [-20, 304], [-20.6, 294], [-19.6, 285], [-19.4, 279]] },
    { id: 'north', w: 1.8, pts: [[-18, 282.5], [-10, 277.6], [-6.6, 270], [-6.4, 262], [-8, 250]] },
    { id: 'east', w: 2.0, pts: [[-19, 297], [-10, 295], [3, 294.4], [12, 297.6], [25, 301.2]] },
    { id: 'west', w: 2.0, pts: [[-20, 306], [-27, 309.4], [-38, 310.2], [-49, 308]] },
    { id: 'star', w: 1.4, pts: [[11, 297.6], [12.2, 308], [8, 316], [6.4, 320.5]] },
    { id: 'post', w: 1.4, pts: [[-14, 341], [-19.5, 345], [-24, 345.6]] },
  ],
  greens: [{ x: -20, z: 299.5, r: 6.6 }, { x: -26.5, z: 301, r: 3.4 }, { x: -13, z: 288, r: 3.2 }, { x: -13, z: 304, r: 3.0 }, { x: -19.6, z: 279.6, r: 4.2 }],   // where a lane widens to a small square
  buildings: [
    { id: 'elder_hall', kind: 'hall',    x: -19, z: 268, yaw: 0.04,   w: 16, d: 11, h: 6.0, roof: '#d9603f', wall: '#fff1d6', trim: '#8a5a3c', sign: 'Warden Hall' },
    { id: 'kettle_inn', kind: 'inn',     x: -35, z: 300, yaw: 1.57,   w: 12, d: 10, h: 5.0, roof: '#3f9ad9', wall: '#fff6e6', trim: '#6b4a3a', sign: 'The Simmering Kettle' },
    { id: 'smithy',     kind: 'smithy',  x: -5,  z: 286.6, yaw: -1.45, w: 10, d: 9, h: 4.4, roof: '#5a5a6e', wall: '#e6d8c8', trim: '#3a3a48', sign: 'Jojo\'s Flint' },
    { id: 'starwell',   kind: 'tower',   x: 14,  z: 328, yaw: -2.0,   w: 9,  d: 9,  h: 11,  roof: '#6f5fd0', wall: '#eee6ff', trim: '#4a3f8a', sign: 'Starwell Observatory' },
    { id: 'house_a',    kind: 'house',   x: -32.5, z: 333.5, yaw: 1.75, w: 9, d: 8, h: 4.2, roof: '#e0a03a', wall: '#fff1d6', trim: '#8a5a3c' },
    { id: 'house_b',    kind: 'house',   x: -30.6, z: 320, yaw: 1.42, w: 8,  d: 8,  h: 4.2, roof: '#5fb86a', wall: '#fff6e6', trim: '#6b4a3a' },
    { id: 'house_c',    kind: 'house',   x: -9.2, z: 322, yaw: -1.72, w: 9,  d: 7,  h: 4.0, roof: '#d9603f', wall: '#fbead0', trim: '#8a5a3c' },
    { id: 'house_d',    kind: 'house',   x: -33, z: 283.6, yaw: 1.22, w: 8,  d: 7,  h: 4.0, roof: '#d0609a', wall: '#fff1d6', trim: '#6b4a3a' },
    { id: 'house_e',    kind: 'house',   x: 9,   z: 287.6, yaw: 0.12, w: 9,  d: 8,  h: 4.2, roof: '#3fb8b0', wall: '#fff6e6', trim: '#6b4a3a' },
    { id: 'house_f',    kind: 'house',   x: -6.6, z: 336.5, yaw: -1.2, w: 8, d: 7,  h: 4.0, roof: '#5a5a6e', wall: '#fbead0', trim: '#6b4a3a' },
    { id: 'house_g',    kind: 'house',   x: 2.6, z: 306, yaw: 2.98,   w: 8,  d: 7,  h: 4.0, roof: '#d0609a', wall: '#fff6e6', trim: '#8a5a3c' },
    { id: 'loomhouse',  kind: 'loomhouse', x: -8.6, z: 304, yaw: -1.6, w: 6.4, d: 4.8, h: 3.3, roof: '#8c5e8a', wall: '#e6d8c8', trim: '#6b4a3a' },
    CAFE,                                                                                          // Seb's Cafe on the lane to the Starwell: cafe/plan.js
    { id: 'post',       kind: 'watchpost', x: -22, z: 352, yaw: 3.14, w: 6,  d: 6,  h: 7.5, roof: '#d9603f', wall: '#e6d8c8', trim: '#8a5a3c', sign: 'Warden Post' },
    { id: 'stall_a',    kind: 'stall',   x: -28.4, z: 291, yaw: 1.3,  w: 4,  d: 3,  h: 2.6, roof: '#ffd84a', wall: '#c9a06a', trim: '#8a5a3c' },
    { id: 'stall_b',    kind: 'stall',   x: -12.8, z: 312.6, yaw: -1.6, w: 4, d: 3, h: 2.6, roof: '#ff8fb0', wall: '#c9a06a', trim: '#8a5a3c' },
    { id: 'well',       kind: 'well',    x: -24, z: 297.4, yaw: 0.5,  w: 3,  d: 3,  h: 2.4, roof: '#8a5a3c', wall: '#b8b4c8', trim: '#6b4a3a' },
  ],
  // Fixed service props (quests.js creates interactables here; world.js leaves these spots clear).
  props: {
    loom:      { x: -8.8, z: 304, yaw: -1.6 },   // the Skyloom, under its own roof beside the square
    cookpot:   { x: -27.4, z: 304.4 },           // outside the Simmering Kettle
    anvil:     { x: -11.2, z: 285.6, yaw: -1.45 }, // under the smithy's lean-to
    starAltar: { x: 6,   z: 322 },   // in front of the Starwell
    board:     { x: -24, z: 344 },   // commission board by the Warden Post
  },
};

// The Hollow Crown: a round plateau carrying the ruined sky-temple (boss arena).
export const TEMPLE = {
  id: 'hollow_crown', name: 'The Hollow Crown', x: 30, z: -30, plateauR: 46, plateauH: 96, arenaR: 32,
  gate: { x: 30, z: 20 },              // sealed gate at the top of the causeway (quest object 'crown_gate')
  causeway: { x0: 30, z0: 150, x1: 30, z1: 14, width: 7 }, // walkable ramp up the south face
  pillars: 12, pillarRingR: 37,        // world.js: ring of broken pillars around the arena (colliders)
  bossSpawn: { x: 30, z: -38 },
};

// Explicit terrain edits applied after the biome blend (core.js). Derived pads for
// waypoints / shrines / camps / structures are added automatically by core.js.
//   flat: blend to height h inside r, easing out over `fall` metres. h:null = keep the height found at the centre.
//   ramp: straight walkable ramp of half-width w from (x0,z0,h0) to (x1,z1,h1); h0:null = natural height at start.
export const TERRAIN_ZONES = [
  { type: 'flat', id: 'village',   x: -20,  z: 300,  r: 58, fall: 42, h: 10 },
  { type: 'flat', id: 'lake',      x: -165, z: 205,  r: 34, fall: 52, h: -5 },   // Mirror Lake basin
  { type: 'flat', id: 'tarn',      x: -375, z: 110,  r: 16, fall: 30, h: null, dh: -7 }, // highland tarn (dh = offset from natural)
  { type: 'flat', id: 'fenArena',  x: 372,  z: 300,  r: 30, fall: 24, h: 1.4 },  // Bramblemaw's wallow
  { type: 'flat', id: 'forge',     x: 372,  z: -232, r: 24, fall: 20, h: null }, // Forge Hollow
  { type: 'flat', id: 'summit',    x: -40,  z: -360, r: 15, fall: 26, h: 198 },
  { type: 'flat', id: 'crown',     x: 30,   z: -30,  r: 46, fall: 30, h: 96 },
  // two islets off the south coast (src/sea/): a wide shelf to wade on, then the hump
  { type: 'flat', id: 'tuffet',    x: -152, z: 546,  r: 13, fall: 24, h: -0.6 },
  { type: 'flat', id: 'tuffetTop', x: -152, z: 546,  r: 5,  fall: 11, h: 3.6 },
  { type: 'flat', id: 'kettle',    x: 66,   z: 547,  r: 14, fall: 23, h: -0.6 },
  { type: 'flat', id: 'kettleTop', x: 66,   z: 547,  r: 6,  fall: 11, h: 2.9 },
  { type: 'ramp', id: 'causeway',  x0: 30, z0: 150, h0: null, x1: 30, z1: 14, h1: 96, w: 5, fall: 9 },
];

// Rising air columns. While gliding inside one the hero is lifted (up to top = ground + h).
export const UPDRAFTS = [
  { id: 'up_windmill', x: 96,   z: 176,  r: 5, h: 42, strength: 11 },
  { id: 'up_ridge',    x: -246, z: 96,   r: 5, h: 55, strength: 12 },
  { id: 'up_crown',    x: -32,  z: -28,  r: 6, h: 70, strength: 14 },
  { id: 'up_vent_a',   x: 296,  z: -172, r: 6, h: 60, strength: 14 },
  { id: 'up_vent_b',   x: 402,  z: -96,  r: 5, h: 48, strength: 12 },
  { id: 'up_peak',     x: -92,  z: -268, r: 5, h: 65, strength: 13 },
  { id: 'up_fen',      x: 312,  z: 214,  r: 5, h: 36, strength: 10 },
];

// Named places: quests.js emits 'area:entered' for the banner on each visit.
export const AREAS = [
  { id: 'lanternrest',  name: 'World',            subtitle: 'Village of the Lantern Wardens', x: -20,  z: 300,  r: 70, music: 'village' },
  { id: 'windmill',     name: 'Windmill Rise',          subtitle: 'Sunmeadow Vale',                 x: 92,   z: 186,  r: 45 },
  { id: 'mirror_lake',  name: 'Mirror Lake',            subtitle: 'Sunmeadow Vale',                 x: -165, z: 205,  r: 70 },
  { id: 'pine_gate',    name: 'Pinecrown Gate',         subtitle: 'Pinecrown Highlands',            x: -232, z: 118,  r: 50 },
  { id: 'tinker_bluff', name: "Tinker's Bluff",         subtitle: 'Pinecrown Highlands',            x: -362, z: -24,  r: 55 },
  { id: 'boardwalk',    name: 'Glimmerfen Boardwalk',   subtitle: 'Glimmerfen',                     x: 250,  z: 248,  r: 55 },
  { id: 'wallow',       name: "The Tyrant's Wallow",    subtitle: 'Glimmerfen',                     x: 372,  z: 300,  r: 45 },
  { id: 'cinder_rim',   name: 'Cinderscar Rim',         subtitle: 'Cinderscar',                     x: 232,  z: -84,  r: 55 },
  { id: 'forge_hollow', name: 'Forge Hollow',           subtitle: 'Cinderscar',                     x: 372,  z: -232, r: 50 },
  { id: 'foothold',     name: 'Halcyon Foothold',       subtitle: 'Mount Halcyon',                  x: -112, z: -222, r: 50 },
  { id: 'summit',       name: 'The Quiet Summit',       subtitle: 'Mount Halcyon',                  x: -40,  z: -360, r: 40 },
  { id: 'crownfoot',    name: 'Crownfoot Causeway',     subtitle: 'The Hollow Crown',               x: 30,   z: 128,  r: 40 },
  { id: 'hollow_crown', name: 'The Hollow Crown',       subtitle: 'Where the sky came down',        x: 30,   z: -30,  r: 50 },
  { id: 'tuffet',       name: 'Tuffet Rock',            subtitle: 'Off the south coast',            x: -152, z: 546,  r: 24 },
  { id: 'kettle',       name: 'Kettle Islet',           subtitle: 'Off the south coast',            x: 66,   z: 547,  r: 24 },
];

// -----------------------------------------------------------------------------
// LEVEL CURVES & ECONOMY CONSTANTS
// -----------------------------------------------------------------------------
export const LEVELS = {
  maxHero: 40, maxWeapon: 20, maxRelic: 10, maxSkill: 6,
  // xp needed to go from level L to L+1 = a + b*(L-1) + c*(L-1)^2   (see core.xpToNext)
  heroXp: { a: 100, b: 60, c: 12 },
  heroGrowth: { hp: 0.085, atk: 0.07, def: 0.06 },   // stat = base * (1 + g*(L-1))
  weaponGrowth: 0.11,                                 // atk = base * (1 + g*(L-1)); sub stat grows 0.04/level
  weaponSubGrowth: 0.04,
  relicGrowth: 0.12,
  skillGrowth: 0.12,                                  // skill/ult multipliers x (1 + g*(skillLv-1))
  enemy: { hpA: 0.16, hpB: 0.012, atk: 0.10, def: 0.05, xp: 0.15, glint: 0.08 }, // see core.enemyStats
  baseCrit: 0.05, baseCritDmg: 0.5,
  offFieldXp: 0.7,      // share of kill XP for heroes not on the field
  offFieldEnergy: 0.6,  // share of energy for heroes not on the field
};

// Weapon level-up cost: glint = glintPerLevel * currentLevel, plus items of the tier whose `upTo` >= currentLevel.
export const WEAPON_UPGRADE = {
  glintPerLevel: 90,
  tiers: [
    { upTo: 5,  items: [['skyiron_ore', 2]] },
    { upTo: 11, items: [['skyiron_ore', 3], ['starsteel_ingot', 1]] },
    { upTo: 16, items: [['starsteel_ingot', 3]] },
    { upTo: 19, items: [['starsteel_ingot', 4], ['hollow_core', 1]] },
  ],
};
export const RELIC_UPGRADE = { glintPerLevel: 140, items: [['gleam_dust', 2]] }; // items x currentLevel (rounded up /2)
// Skill / ultimate upgrade to level N (index N-2): glint + items.
export const SKILL_UPGRADE = [
  { glint: 400,  items: [['insight_scroll', 1]] },
  { glint: 900,  items: [['insight_scroll', 2]] },
  { glint: 1800, items: [['insight_scroll', 3], ['hollow_core', 1]] },
  { glint: 3200, items: [['insight_scroll', 4], ['hollow_core', 2]] },
  { glint: 5000, items: [['insight_scroll', 6], ['crown_fragment', 1]] },
];

// The Skyloom in its open house by the village square: offer Hollow Shards to weave new stamina.
// Every `perLevel` shards offered = one loom level.
export const LOOM = {
  perLevel: 5, maxLevel: 12, staminaPerLevel: 8,
  rewards: { starseeds: 24, glint: 300 },                 // every level
  milestones: { 3: [['insight_scroll', 1]], 6: [['relic:couriers_knot', 1]], 9: [['insight_scroll', 2]], 12: [['weapon:skyglass_saber', 1]] },
};

export const RARITY = {
  1: { id: 1, name: 'Plain',    color: '#b9b4ac' },
  2: { id: 2, name: 'Sturdy',   color: '#7fc98a' },
  3: { id: 3, name: 'Fine',     color: '#6fb0ff' },
  4: { id: 4, name: 'Lustrous', color: '#c08cff' },
  5: { id: 5, name: 'Radiant',  color: '#ffcf5a' },
};

export const CURRENCIES = {
  glint:     { id: 'glint',     name: 'Glint',     icon: 'glint',     desc: 'Chips of skyglass polished by many pockets. World runs on them.' },
  starseeds: { id: 'starseeds', name: 'Starseeds', icon: 'starseed',  desc: 'Warm little lights that fall through the Hollow. The Creator takes them for a new look, a weapon shape or a flourish, never for strength. Found only by adventuring.' },
  shards:    { id: 'shards',    name: 'Hollow Shards', icon: 'shard', desc: 'Splinters of the missing sky. Offer them at the Skyloom.' },
};

// -----------------------------------------------------------------------------
// HEROES
// -----------------------------------------------------------------------------
// MODEL SPEC (shared by heroes and NPCs; player.js `buildHumanoid(model)` consumes it):
//   height      total standing height in metres (anime proportions: head ~ 1/5 of height x headScale)
//   headScale   multiplier on head size (1.0 = already large; kids 1.3)
//   build       'slim' | 'sturdy' | 'tall' | 'small' | 'round'
//   skin        hex
//   hair        { color, shade, style, ahoge?, length? }  style: 'spiky' | 'twintails' | 'messy' | 'braid' | 'bob' |
//               'ponytail' | 'bun' | 'short' | 'long' | 'bald' | 'curly'
//   eyes        { color, style: 'round' | 'sharp' | 'sleepy' | 'wide', brow: 'flat' | 'arched' | 'stern' | 'soft' }
//   mouth       'smile' | 'neutral' | 'cat' | 'open' | 'grin' | 'frown'
//   outfit      { style: 'jacket' | 'coat' | 'tunic' | 'dress' | 'robe' | 'apron' | 'armor' | 'vest',
//                 top, trim, bottom, boots, gloves, accent, skirt?:bool,
//                 cape?: { color, inner, length (0..1) }, scarf?: { color, tail (0..1) } }
//   extras      any of: 'goggles','flowerCrown','wideHat','satchel','pauldron','earmuffs','lantern','glasses','beard',
//               'hood','backpack','headband','eyepatch','moustache','bow','apron','cap','pipe','starPin'
//   weapon      null | { type: 'sword' | 'bow' | 'focus' | 'glaive', a, b, glow }   (procedural weapon colours)
//
// KIT SPEC (combat.js resolves hits, player.js plays `anim` for `dur` seconds and applies `motion`):
//   action  { anim, dur, cancel, hits:[hit], motion?, stamina?, iframes? }
//     dur     total length in seconds; cancel = time after which the next action / movement may interrupt it
//     motion  { t0, t1, dist, hop? }  between t0..t1 move the hero `dist` m along its facing (collision checked);
//             hop = peak visual height in m (model offset only, physics stays grounded)
//     iframes [t0, t1] invulnerable window
//   hit     { t, mult, shape, element, poise, heavy?, tag? }
//     t       seconds after action start;  mult = fraction of ATK;  element = 'none' | element id
//     heavy   true = shatters Frozen, bigger hit-stop/shake
//     shape   { type:'arc', range, arc }            sector in front of the hero (arc = full angle, radians)
//             { type:'circle', radius, offset }     circle centred `offset` m ahead (0 = on the hero)
//             { type:'line', length, width }        box ahead of the hero
//             { type:'proj', speed, radius, life, gravity?, pierce?, homing?, count?, spread?, aoe?, visual }
//                 projectile(s) from chest height along the aim direction; aoe = splash radius on impact
//   effects (skill / ult only): persistent things combat.js runs after the action starts, see each `kind` below.
//     { kind:'infuse', element, dur }                          normal/charged/plunge hits of this hero become `element`
//     { kind:'field',  at:'self'|'target', radius, dur, tick, mult, element, healFrac?, statuses?, delay? }
//     { kind:'decoy',  dur, tick, mult, radius, tauntRadius, burstMult, element, throw }
//     { kind:'drone',  dur, tick, mult, range, element }       follows the ACTIVE hero, persists through switching
//     { kind:'orbit',  dur, count, radius, tick, mult, element, endMult, endRadius }
//     { kind:'shield', hpFrac, atkScale, dur, element }        absorbs damage for the active hero (party-wide)
// Multipliers of skill / ult hits and effects scale with skill level: x (1 + LEVELS.skillGrowth * (lv - 1)).
export const HERO_IDS = ['sorrel', 'niv', 'tock', 'maren'];

export const HEROES = {
  // ---------------------------------------------------------------- Sorrel
  sorrel: {
    id: 'sorrel', name: 'Sorrel', fullName: 'Sorrel Embergale', title: 'Junior Lantern Warden',
    element: 'ember', weaponType: 'sword', startWeapon: 'wardens_brand',
    base: { hp: 980, atk: 24, def: 48 },
    bio: 'Newest of the Lantern Wardens and the fastest courier World ever had, mostly because he never ' +
         'remembers to stop. Carries a blade that smoulders when he gets excited, which is always.',
    quote: 'If a dwamp has gone out, somebody has to go and light it. Might as well be somebody quick!',
    colors: { primary: '#e8432e', secondary: '#fff1d6', accent: '#ffc83a', ui: '#ff6a3d' },
    model: {
      height: 1.66, headScale: 1.06, build: 'slim', skin: '#ffe0c4',
      hair: { color: '#d9562e', shade: '#a8361e', style: 'spiky', ahoge: true, length: 0.35 },
      eyes: { color: '#ffb020', style: 'wide', brow: 'arched' }, mouth: 'grin',
      outfit: { style: 'jacket', top: '#e8432e', trim: '#ffc83a', bottom: '#3a3a52', boots: '#6b3a2a', gloves: '#3a3a52', accent: '#fff1d6',
                scarf: { color: '#fff1d6', tail: 0.9 }, cape: null },
      extras: ['lantern', 'headband'],
      weapon: { type: 'sword', a: '#f4efe6', b: '#e8432e', glow: '#ff9a3a' },
    },
    normal: [
      { anim: 'n1', dur: 0.42, cancel: 0.26, motion: { t0: 0.02, t1: 0.16, dist: 0.9 },
        hits: [{ t: 0.14, mult: 0.52, shape: { type: 'arc', range: 2.7, arc: 2.3 }, element: 'none', poise: 12 }] },
      { anim: 'n2', dur: 0.42, cancel: 0.26, motion: { t0: 0.02, t1: 0.16, dist: 0.8 },
        hits: [{ t: 0.14, mult: 0.50, shape: { type: 'arc', range: 2.7, arc: 2.3 }, element: 'none', poise: 12 }] },
      { anim: 'n3', dur: 0.55, cancel: 0.36, motion: { t0: 0.04, t1: 0.22, dist: 1.2 },
        hits: [{ t: 0.14, mult: 0.34, shape: { type: 'arc', range: 2.8, arc: 2.6 }, element: 'none', poise: 10 },
               { t: 0.28, mult: 0.38, shape: { type: 'arc', range: 2.8, arc: 2.6 }, element: 'none', poise: 12 }] },
      { anim: 'n4', dur: 0.78, cancel: 0.52, motion: { t0: 0.10, t1: 0.30, dist: 1.6, hop: 0.5 },
        hits: [{ t: 0.32, mult: 0.96, shape: { type: 'arc', range: 3.1, arc: 3.0 }, element: 'none', poise: 30, heavy: true }] },
    ],
    charged: { anim: 'charged', dur: 0.85, cancel: 0.62, stamina: 20, motion: { t0: 0.05, t1: 0.4, dist: 1.4, hop: 1.0 },
      hits: [{ t: 0.20, mult: 0.62, shape: { type: 'circle', radius: 3.0, offset: 0 }, element: 'none', poise: 20 },
             { t: 0.46, mult: 0.92, shape: { type: 'circle', radius: 3.2, offset: 0 }, element: 'none', poise: 40, heavy: true }],
      name: 'Rising Wheel', desc: 'Spins up off the ground, slashing everything around him twice.' },
    plunge: { mult: 1.5, radius: 3.4, poise: 45 },
    skill: {
      id: 'kindle_rush', name: 'Kindle Rush', cd: 6, energy: 10, element: 'ember',
      anim: 'skill', dur: 0.55, cancel: 0.42, iframes: [0, 0.3], motion: { t0: 0.05, t1: 0.3, dist: 7.5 },
      hits: [{ t: 0.18, mult: 1.6, shape: { type: 'line', length: 8.5, width: 2.6 }, element: 'ember', poise: 35, heavy: true }],
      effects: [{ kind: 'infuse', element: 'ember', dur: 8 }],
      desc: 'Dashes straight through his foes in a line of fire (160% ATK as Ember). For 8 s afterwards his blade ' +
            'stays lit and every sword hit deals Ember damage.',
    },
    ult: {
      id: 'daybreak_verdict', name: 'Daybreak Verdict', cost: 60, cd: 15, element: 'ember',
      anim: 'ult', dur: 1.5, cancel: 1.3, iframes: [0, 1.4], motion: { t0: 0.2, t1: 0.8, dist: 3, hop: 4.5 },
      hits: [{ t: 0.85, mult: 4.2, shape: { type: 'circle', radius: 7, offset: 1.5 }, element: 'ember', poise: 120, heavy: true }],
      effects: [{ kind: 'field', at: 'self', radius: 6, dur: 6, tick: 0.5, mult: 0.42, element: 'ember', delay: 0.9 }],
      desc: 'Leaps and brings down a small sunrise: 420% ATK as Ember in a wide circle, leaving a burning field ' +
            'that scorches foes for 6 s.',
    },
  },

  // ---------------------------------------------------------------- Niv
  niv: {
    id: 'niv', name: 'Niv', fullName: 'Nivienne Frostmere', title: 'Cartographer of Cold Places',
    element: 'rime', weaponType: 'bow', startWeapon: 'reedstring_bow',
    base: { hp: 820, atk: 27, def: 40 },
    bio: 'Maps the island one careful pace at a time and has opinions about people who run through her survey ' +
         'lines. Her arrows arrive with a small, polite snowfall.',
    quote: 'I measured that cliff twice. It is exactly as tall as you are about to regret.',
    colors: { primary: '#5fb8f0', secondary: '#f4fbff', accent: '#2a3f7a', ui: '#7fd8ff' },
    model: {
      height: 1.60, headScale: 1.1, build: 'slim', skin: '#fbe6dc',
      hair: { color: '#cfe6f7', shade: '#8fb8dc', style: 'twintails', ahoge: false, length: 0.8 },
      eyes: { color: '#3f8fd8', style: 'sleepy', brow: 'flat' }, mouth: 'neutral',
      outfit: { style: 'coat', top: '#f4fbff', trim: '#5fb8f0', bottom: '#2a3f7a', boots: '#2a3f7a', gloves: '#5fb8f0', accent: '#ffd27a',
                cape: { color: '#2a3f7a', inner: '#7fd8ff', length: 0.45 }, scarf: null, skirt: true },
      extras: ['earmuffs', 'satchel'],
      weapon: { type: 'bow', a: '#e9fbff', b: '#5fb8f0', glow: '#bfefff' },
    },
    normal: [
      { anim: 'n1', dur: 0.46, cancel: 0.30,
        hits: [{ t: 0.16, mult: 0.46, shape: { type: 'proj', speed: 48, radius: 0.35, life: 1.1, visual: 'arrow' }, element: 'none', poise: 8 }] },
      { anim: 'n2', dur: 0.46, cancel: 0.30,
        hits: [{ t: 0.16, mult: 0.48, shape: { type: 'proj', speed: 48, radius: 0.35, life: 1.1, visual: 'arrow' }, element: 'none', poise: 8 }] },
      { anim: 'n3', dur: 0.72, cancel: 0.50, motion: { t0: 0.02, t1: 0.2, dist: -1.2 },
        hits: [{ t: 0.24, mult: 0.42, shape: { type: 'proj', speed: 50, radius: 0.35, life: 1.1, count: 3, spread: 0.22, visual: 'arrow' }, element: 'none', poise: 9 }] },
    ],
    charged: { anim: 'charged', dur: 0.9, cancel: 0.7, stamina: 18,
      hits: [{ t: 0.50, mult: 1.55, shape: { type: 'proj', speed: 60, radius: 0.55, life: 1.4, pierce: 3, visual: 'frostArrow' }, element: 'rime', poise: 30, heavy: true }],
      name: 'Longwinter Shot', desc: 'Draws fully and looses a piercing arrow of Rime (155% ATK) that passes through up to three foes.' },
    plunge: { mult: 1.2, radius: 3.0, poise: 35 },
    skill: {
      id: 'snowglobe_decoy', name: 'Snowglobe Decoy', cd: 11, energy: 12, element: 'rime',
      anim: 'skill', dur: 0.6, cancel: 0.4, motion: { t0: 0.05, t1: 0.3, dist: -2.2, hop: 0.6 },
      hits: [],
      effects: [{ kind: 'decoy', dur: 6, tick: 1.0, mult: 0.55, radius: 4.5, tauntRadius: 11, burstMult: 1.8, element: 'rime', throw: 6 }],
      desc: 'Hops back and tosses a jingling snowglobe 6 m ahead. Foes nearby attack it instead of you; it pulses ' +
            'Rime (55% ATK) each second and bursts for 180% when its 6 s are up.',
    },
    ult: {
      id: 'aurora_volley', name: 'Aurora Volley', cost: 70, cd: 18, element: 'rime',
      anim: 'ult', dur: 1.2, cancel: 1.0, iframes: [0, 1.1],
      hits: [],
      effects: [{ kind: 'field', at: 'target', radius: 8, dur: 6, tick: 0.4, mult: 0.5, element: 'rime',
                  statuses: [{ id: 'slow', dur: 1.2, power: 0.35 }], delay: 0.7 }],
      desc: 'Fires one arrow straight up. It comes back as a great many: for 6 s a curtain of ice arrows rains on ' +
            'the target area (50% ATK as Rime every 0.4 s), slowing everything beneath.',
    },
  },

  // ---------------------------------------------------------------- Tock
  tock: {
    id: 'tock', name: 'Tock', fullName: 'Tobiah "Tock" Quillfeather', title: 'Self-Appointed Stormwright',
    element: 'volt', weaponType: 'focus', startWeapon: 'tinkers_orrery',
    base: { hp: 780, atk: 25, def: 38 },
    bio: 'Lives in a workshop on a bluff because the village asked nicely after the third roof. Keeps thunder in ' +
         'jars, labels the jars, and loses the labels.',
    quote: 'Technically nothing exploded. Several things were rapidly reorganised.',
    colors: { primary: '#8a5fe0', secondary: '#ffe95e', accent: '#3fd0c0', ui: '#c18bff' },
    model: {
      height: 1.50, headScale: 1.2, build: 'small', skin: '#f6d6b8',
      hair: { color: '#b9a0f0', shade: '#7a5fc0', style: 'messy', ahoge: true, length: 0.3 },
      eyes: { color: '#3fd0c0', style: 'round', brow: 'soft' }, mouth: 'cat',
      outfit: { style: 'coat', top: '#8a5fe0', trim: '#ffe95e', bottom: '#4a3f6a', boots: '#3a3048', gloves: '#ffe95e', accent: '#3fd0c0',
                cape: null, scarf: null },
      extras: ['goggles', 'backpack'],
      weapon: { type: 'focus', a: '#ffe95e', b: '#8a5fe0', glow: '#fff27a' },
    },
    normal: [
      { anim: 'n1', dur: 0.48, cancel: 0.30,
        hits: [{ t: 0.18, mult: 0.44, shape: { type: 'proj', speed: 30, radius: 0.45, life: 1.2, homing: 3.5, visual: 'voltOrb' }, element: 'volt', poise: 8 }] },
      { anim: 'n2', dur: 0.48, cancel: 0.30,
        hits: [{ t: 0.18, mult: 0.46, shape: { type: 'proj', speed: 30, radius: 0.45, life: 1.2, homing: 3.5, visual: 'voltOrb' }, element: 'volt', poise: 8 }] },
      { anim: 'n3', dur: 0.8, cancel: 0.55,
        hits: [{ t: 0.30, mult: 0.70, shape: { type: 'proj', speed: 26, radius: 0.6, life: 1.3, homing: 3.5, aoe: 2.4, visual: 'voltOrbBig' }, element: 'volt', poise: 20 }] },
    ],
    charged: { anim: 'charged', dur: 0.95, cancel: 0.7, stamina: 28,
      hits: [{ t: 0.42, mult: 1.35, shape: { type: 'arc', range: 7.5, arc: 1.1 }, element: 'volt', poise: 30, heavy: true }],
      name: 'Overclock', desc: 'Winds the orrery too far on purpose: a forking cone of lightning for 135% ATK as Volt.' },
    plunge: { mult: 1.2, radius: 3.0, poise: 35 },
    skill: {
      id: 'pocket_storm', name: 'Pocket Storm', cd: 14, energy: 12, element: 'volt',
      anim: 'skill', dur: 0.6, cancel: 0.4,
      hits: [{ t: 0.25, mult: 0.9, shape: { type: 'circle', radius: 4, offset: 0 }, element: 'volt', poise: 20 }],
      effects: [{ kind: 'drone', dur: 12, tick: 1.5, mult: 0.6, range: 11, element: 'volt' }],
      desc: 'Opens the Stormbrolly: a small sulky cloud that follows whoever is fighting for 12 s and zaps the ' +
            'nearest foe every 1.5 s (60% ATK as Volt). It keeps working when Tock steps back.',
    },
    ult: {
      id: 'grand_orrery', name: 'Grand Orrery', cost: 70, cd: 18, element: 'volt',
      anim: 'ult', dur: 1.3, cancel: 1.1, iframes: [0, 1.2],
      hits: [{ t: 0.7, mult: 2.2, shape: { type: 'circle', radius: 6.5, offset: 0 }, element: 'volt', poise: 80, heavy: true }],
      effects: [{ kind: 'orbit', dur: 10, count: 5, radius: 3.6, tick: 0.5, mult: 0.38, element: 'volt', endMult: 2.4, endRadius: 6.5 }],
      desc: 'Throws the orrery wide: 220% ATK as Volt around him, then five thunder-moons orbit the active hero ' +
            'for 10 s, shocking what they touch, and collapse in a final 240% burst.',
    },
  },

  // ---------------------------------------------------------------- Maren
  maren: {
    id: 'maren', name: 'Maren', fullName: 'Maren Thistlewood', title: 'Hedge-Warden of the Fen Road',
    element: 'bloom', weaponType: 'glaive', startWeapon: 'garden_glaive',
    base: { hp: 1150, atk: 21, def: 58 },
    bio: 'Tends the herb gardens at the edge of the Glimmerfen and the people who wander into them. Speaks softly ' +
         'and carries a glaive she insists is a pruning tool.',
    quote: 'Everything grows back. Sit down, drink this, and let it.',
    colors: { primary: '#4fae6a', secondary: '#f7e6c8', accent: '#ff8fb0', ui: '#7be06a' },
    model: {
      height: 1.74, headScale: 1.0, build: 'tall', skin: '#e6b890',
      hair: { color: '#6b4a3a', shade: '#4a3028', style: 'braid', ahoge: false, length: 1.0 },
      eyes: { color: '#4fae6a', style: 'sleepy', brow: 'soft' }, mouth: 'smile',
      outfit: { style: 'tunic', top: '#4fae6a', trim: '#f7e6c8', bottom: '#7a5a3c', boots: '#5a3f2a', gloves: '#7a5a3c', accent: '#ff8fb0',
                cape: { color: '#2f6f4a', inner: '#ffb3d1', length: 0.7 }, scarf: null, skirt: true },
      extras: ['flowerCrown', 'pauldron'],
      weapon: { type: 'glaive', a: '#c8d6c0', b: '#7a5a3c', glow: '#9af07a' },
    },
    normal: [
      { anim: 'n1', dur: 0.56, cancel: 0.36, motion: { t0: 0.04, t1: 0.2, dist: 0.8 },
        hits: [{ t: 0.20, mult: 0.60, shape: { type: 'arc', range: 3.6, arc: 2.6 }, element: 'none', poise: 16 }] },
      { anim: 'n2', dur: 0.56, cancel: 0.36, motion: { t0: 0.04, t1: 0.2, dist: 0.8 },
        hits: [{ t: 0.20, mult: 0.62, shape: { type: 'arc', range: 3.6, arc: 2.6 }, element: 'none', poise: 16 }] },
      { anim: 'n3', dur: 0.62, cancel: 0.42, motion: { t0: 0.04, t1: 0.22, dist: 1.4 },
        hits: [{ t: 0.22, mult: 0.74, shape: { type: 'line', length: 4.6, width: 1.6 }, element: 'none', poise: 20 }] },
      { anim: 'n4', dur: 0.9, cancel: 0.62, motion: { t0: 0.1, t1: 0.3, dist: 0.6 },
        hits: [{ t: 0.36, mult: 1.08, shape: { type: 'circle', radius: 3.9, offset: 0 }, element: 'none', poise: 40, heavy: true }] },
    ],
    charged: { anim: 'charged', dur: 0.9, cancel: 0.66, stamina: 24, motion: { t0: 0.18, t1: 0.42, dist: 4.5 },
      hits: [{ t: 0.34, mult: 1.3, shape: { type: 'line', length: 6.5, width: 1.8 }, element: 'none', poise: 45, heavy: true }],
      name: 'Hedge-Breaker', desc: 'Lowers the glaive and charges 4.5 m, piercing everything in the lane for 130% ATK.' },
    plunge: { mult: 1.6, radius: 3.6, poise: 50 },
    skill: {
      id: 'verdant_ward', name: 'Verdant Ward', cd: 13, energy: 10, element: 'bloom',
      anim: 'skill', dur: 0.7, cancel: 0.5,
      hits: [{ t: 0.3, mult: 1.2, shape: { type: 'circle', radius: 5, offset: 0 }, element: 'bloom', poise: 30 }],
      effects: [{ kind: 'shield', hpFrac: 0.16, atkScale: 1.2, dur: 12, element: 'bloom' }, WARD_MEND],
      desc: 'Plants the glaive: a ring of briars lashes out (120% ATK as Bloom) and a petal ward shields the ' +
            'active hero for 16% of Maren\'s max HP + 120% of her ATK. The ward lasts 12 s and follows a switch. ' +
            'The petals also heal the whole party and every friend within 9 m for 12% max HP and clear sleep, paralysis and burn.',
    },
    ult: {
      id: 'garden_of_returning', name: 'Garden of Returning', cost: 80, cd: 20, element: 'bloom',
      anim: 'ult', dur: 1.4, cancel: 1.2, iframes: [0, 1.3],
      hits: [{ t: 0.8, mult: 2.4, shape: { type: 'circle', radius: 9, offset: 0 }, element: 'bloom', poise: 80, heavy: true }],
      effects: [{ kind: 'field', at: 'self', radius: 9, dur: 10, tick: 1.0, mult: 0.6, element: 'bloom', healFrac: 0.04,
                  statuses: [{ id: 'rooted', dur: 2.0, once: true }], delay: 0.9 }],
      desc: 'A whole garden comes up at once: 240% ATK as Bloom and roots on everything nearby. For 10 s the ' +
            'garden heals the whole party and every friend standing in it for 4% max HP per second, clears sleep, paralysis, burn and death curses, and deals 60% ATK.',
    },
  },
};

// -----------------------------------------------------------------------------
// WEAPONS
// -----------------------------------------------------------------------------
// atk = base weapon ATK at level 1. sub = secondary stat (stat key -> value at level 1).
// STAT KEYS (weapons, relics, food buffs, statuses all use these; core.heroStats sums them):
//   flat: hp, atk, def | percent: hpPct, atkPct, defPct | crit (rate), critDmg | elemAll, elem_<elementId> |
//   energyRate, healBonus, staminaSave (fraction of stamina costs removed), skillCdr, moveSpd, physBonus
// passive kinds (combat.js):
//   any passive may carry `always: {stats}` = always-on stats while equipped (core.heroStats already includes them)
//   { kind:'stat', always }                                  nothing else
//   { kind:'procHit', chance, cd, scale, radius, element }   normal/charged hit may add an AoE of scale x ATK
//   { kind:'nthHit', n, scale, radius, element }             every n-th normal hit adds an AoE
//   { kind:'afterSkill', dur, stats } / { kind:'afterUlt', dur, stats }   timed party buff id = 'wp_'+weaponId
//   { kind:'onKill', healFrac?, energy? }
//   { kind:'onReaction', dur, stats, energy? }
//   { kind:'lowHp', below, stats } / { kind:'highHp', above, stats }      conditional, checked live by combat
//   { kind:'onSwitchIn', dur, stats }
function wp(id, name, type, rarity, atk, sub, passive, desc) {
  return { id, name, type, rarity, atk, sub, passive, desc };
}
export const WEAPONS = {
  lane_broom: wp('lane_broom', 'Dwamp Lane Broom', 'broom', 1, 18, null, null,
    'Sweeps the lane and the occasional monster. Cannot parry.'),
  hearth_hammer: wp('hearth_hammer', 'Hearth Hammer', 'hammer', 1, 18, null, null,
    "Jo's short forge hammer. Its broad head staggers enemies and catches incoming blows."),
  // swords
  wardens_brand:    wp('wardens_brand', "Warden's Brand", 'sword', 1, 18, null, null,
    'Standard issue. The grip has been re-wrapped by at least six previous owners.'),
  tollkeepers_cutlass: wp('tollkeepers_cutlass', "Tollkeeper's Cutlass", 'sword', 2, 22, { hpPct: 0.06 }, null,
    'Once persuaded travellers to pay the bridge toll. There is no bridge any more. The cutlass is unbothered.'),
  coalbiter:        wp('coalbiter', 'Coalbiter', 'sword', 3, 27, { atkPct: 0.06 },
    { kind: 'procHit', chance: 0.25, cd: 4, scale: 0.6, radius: 2.5, element: 'ember', name: 'Banked Coals', text: 'Sword hits have a 25% chance to spit embers: 60% ATK as Ember nearby (4 s cooldown).' },
    'Kept in the forge overnight to keep it "in the mood".'),
  skyglass_saber:   wp('skyglass_saber', 'Skyglass Saber', 'sword', 4, 33, { crit: 0.08 },
    { kind: 'afterSkill', dur: 8, stats: { atkPct: 0.18 }, name: 'Clear Edge', text: 'After using an elemental skill, ATK +18% for 8 s.' },
    'Ground from a single pane of fallen sky. You can see yesterday\'s weather in it.'),
  dawnsplitter:     wp('dawnsplitter', 'Dawnsplitter', 'sword', 5, 41, { critDmg: 0.24 },
    { kind: 'nthHit', n: 3, scale: 0.8, radius: 3, element: 'ember', always: { elem_ember: 0.12 }, name: 'Last Ember of Day', text: 'Ember damage +12%. Every third sword hit releases a flare: 80% ATK as Ember around the target.' },
    'They say the first Warden cut the morning loose with this when the sky went dark. It still remembers how.'),
  // bows
  reedstring_bow:   wp('reedstring_bow', 'Reedstring Bow', 'bow', 1, 17, null, null,
    'Light, reliable, and very slightly out of tune.'),
  thistlebow:       wp('thistlebow', 'Thistlebow', 'bow', 2, 21, { crit: 0.04 }, null,
    'A hedge-cutter\'s hunting bow. Prickly to string, kind to aim.'),
  frostfern_recurve: wp('frostfern_recurve', 'Frostfern Recurve', 'bow', 3, 26, { elem_rime: 0.10 },
    { kind: 'highHp', above: 0.8, stats: { crit: 0.10 }, name: 'Steady Breath', text: 'While above 80% HP, crit rate +10%.' },
    'The limbs are carved like fern fronds that never quite thaw.'),
  hushfall:         wp('hushfall', 'Hushfall', 'bow', 4, 32, { atkPct: 0.10 },
    { kind: 'onReaction', dur: 6, stats: { elemAll: 0.16 }, energy: 2, name: 'Quiet After', text: 'Triggering a reaction grants +16% elemental damage for 6 s and 2 energy.' },
    'Arrows from this bow make no sound. Neither, shortly afterwards, do their targets.'),
  aurora_chord:     wp('aurora_chord', 'Aurora Chord', 'bow', 5, 40, { crit: 0.14 },
    { kind: 'afterUlt', dur: 12, stats: { atkPct: 0.24, elem_rime: 0.15 }, name: 'Northern Lights', text: 'After an ultimate, ATK +24% and Rime damage +15% for 12 s.' },
    'Strung with a single thread of aurora. Plucked gently, it plays a note only snow can hear.'),
  // foci
  tinkers_orrery:   wp('tinkers_orrery', "Tinker's Orrery", 'focus', 1, 17, null, null,
    'Three brass moons on a wire. Two of them are buttons.'),
  pocket_almanac:   wp('pocket_almanac', 'Pocket Almanac', 'focus', 2, 21, { energyRate: 0.08 }, null,
    'Predicts the weather with great confidence and a small, consistent error.'),
  stormglass_lens:  wp('stormglass_lens', 'Stormglass Lens', 'focus', 3, 26, { elem_volt: 0.10 },
    { kind: 'onKill', energy: 3, name: 'Static Harvest', text: 'Defeating a foe restores 3 energy to the wielder.' },
    'Look through it at a cloud and the cloud looks nervous.'),
  gyre_of_small_thunders: wp('gyre_of_small_thunders', 'Gyre of Small Thunders', 'focus', 4, 31, { energyRate: 0.18 },
    { kind: 'procHit', chance: 0.3, cd: 3, scale: 0.7, radius: 3, element: 'volt', name: 'Loose Wiring', text: 'Hits have a 30% chance to arc: 70% ATK as Volt nearby (3 s cooldown).' },
    'A dozen tiny storms chasing each other in a ring. Do not feed them.'),
  heart_of_the_hollow_star: wp('heart_of_the_hollow_star', 'Heart of the Hollow Star', 'focus', 5, 39, { elemAll: 0.18 },
    { kind: 'onSwitchIn', dur: 10, stats: { elemAll: 0.2, energyRate: 0.2 }, name: 'First Light', text: 'When the wielder takes the field: elemental damage +20% and energy gain +20% for 10 s.' },
    'It is warm, and it beats very slowly, and nobody at the Starwell will say where it came from.'),
  ...SPEARS,                                                   // spears/rules.js
  // glaives
  garden_glaive:    wp('garden_glaive', 'Garden Glaive', 'glaive', 1, 19, null, null,
    'For hedges. Mostly.'),
  hayfork_of_renown: wp('hayfork_of_renown', 'Hayfork of Renown', 'glaive', 2, 23, { defPct: 0.08 }, null,
    'Renowned locally. Among hay.'),
  briarhook:        wp('briarhook', 'Briarhook', 'glaive', 3, 28, { hpPct: 0.10 },
    { kind: 'onKill', healFrac: 0.06, name: 'Second Growth', text: 'Defeating a foe heals the wielder for 6% of max HP.' },
    'The thorns along the shaft have never once pricked its owner.'),
  mosswarden_halberd: wp('mosswarden_halberd', 'Mosswarden Halberd', 'glaive', 4, 34, { defPct: 0.16 },
    { kind: 'lowHp', below: 0.5, stats: { atkPct: 0.22, healBonus: 0.2 }, name: 'Stubborn Green', text: 'While below 50% HP: ATK +22% and healing received +20%.' },
    'Left leaning on a wall for a century. The wall is gone. The moss stayed on out of loyalty.'),
  evergreen_oath:   wp('evergreen_oath', 'Evergreen Oath', 'glaive', 5, 42, { hpPct: 0.22 },
    { kind: 'afterSkill', dur: 12, stats: { elem_bloom: 0.2, healBonus: 0.25, defPct: 0.15 }, name: 'What Was Promised', text: 'After an elemental skill: Bloom damage +20%, healing +25% and DEF +15% for 12 s.' },
    'Sworn on by every Hedge-Warden since the first. It has never let a promise wilt.'),
};

// -----------------------------------------------------------------------------
// RELICS (two slots per hero: 'charm' and 'sigil')
// -----------------------------------------------------------------------------
function rl(id, name, slot, rarity, stats, desc) { return { id, name, slot, rarity, stats, desc }; }
export const RELICS = {
  lampwick_charm:    rl('lampwick_charm', 'Lampwick Charm', 'charm', 2, { hpPct: 0.08 }, 'A braided wick. Wardens tie one on before every patrol.'),
  couriers_knot:     rl('couriers_knot', "Courier's Knot", 'charm', 3, { staminaSave: 0.14, moveSpd: 0.04 }, 'Tied so the wearer never tires before the letter arrives.'),
  sunberry_brooch:   rl('sunberry_brooch', 'Sunberry Brooch', 'charm', 3, { healBonus: 0.18, hpPct: 0.06 }, 'Enamelled berries. Pella swears food tastes better near it.'),
  emberheart_pendant: rl('emberheart_pendant', 'Ember-heart Pendant', 'charm', 4, { elem_ember: 0.18, atkPct: 0.06 }, 'A coal that refuses to go out, set in copper.'),
  rimebell:          rl('rimebell', 'Rimebell', 'charm', 4, { elem_rime: 0.18, crit: 0.05 }, 'Rings only when frost is near. Rings quite a lot around Niv.'),
  voltaic_coil_ring: rl('voltaic_coil_ring', 'Voltaic Coil Ring', 'charm', 4, { elem_volt: 0.18, energyRate: 0.10 }, 'Makes your hair stand up. This is considered a feature.'),
  sprig_of_first_spring: rl('sprig_of_first_spring', 'Sprig of First Spring', 'charm', 4, { elem_bloom: 0.18, healBonus: 0.12 }, 'Cut from the first thing to grow after the sky fell.'),
  hollow_star_fragment: rl('hollow_star_fragment', 'Hollow Star Fragment', 'charm', 5, { crit: 0.12, critDmg: 0.25 }, 'A piece of whatever used to be up there. It hums at night.'),
  wardens_seal:      rl('wardens_seal', "Warden's Seal", 'sigil', 2, { defPct: 0.10 }, 'Wax, twine and a promise to come back.'),
  gloomkin_trophy_mask: rl('gloomkin_trophy_mask', 'Gloomkin Trophy Mask', 'sigil', 3, { atkPct: 0.08, crit: 0.04 }, 'Worn on the belt. The eyes still follow lanterns.'),
  seal_of_the_long_road: rl('seal_of_the_long_road', 'Seal of the Long Road', 'sigil', 3, { energyRate: 0.16 }, 'Stamped at every Waydwamp on the island, twice.'),
  crown_sigil_replica: rl('crown_sigil_replica', 'Crown Sigil Replica', 'sigil', 4, { atkPct: 0.14 }, 'A fair copy of the keys to the Hollow Crown. Opens nothing; inspires plenty.'),
  tidewoven_band:    rl('tidewoven_band', 'Tidewoven Band', 'sigil', 4, { hpPct: 0.14, skillCdr: 0.08 }, 'Fen-reed plaited wet and never allowed to dry.'),
  sigil_of_the_unblinking: rl('sigil_of_the_unblinking', 'Sigil of the Unblinking', 'sigil', 5, { elemAll: 0.20, skillCdr: 0.10 }, 'An eye in pale stone. It has been open since before the fall.'),
};

// -----------------------------------------------------------------------------
// ITEMS
// -----------------------------------------------------------------------------
// type: 'material' | 'gather' | 'food' | 'xp' | 'scroll' | 'key'
// food.use: { heal?: {frac, flat}, revive?: frac, buff?: { id, name, dur, stats }, target: 'hero' | 'party' }
//   target 'hero'  = the hero chosen in the UI (default: active hero); revive items need a fallen hero
//   target 'party' = every living hero
// price: buy price in Glint where sold; sell = floor(price * 0.3) (or `sell` if given).
function it(id, name, type, rarity, icon, desc, extra) { return Object.assign({ id, name, type, rarity, icon, desc }, extra || {}); }
export const ITEMS = {
  // --- forge materials
  skyiron_ore:     it('skyiron_ore', 'Skyiron Ore', 'material', 2, 'ore', 'Dull grey until struck, then it rings like a bell. Jo forges blades from it.', { price: 60 }),
  starsteel_ingot: it('starsteel_ingot', 'Starsteel Ingot', 'material', 3, 'ingot', 'Skyiron folded with starlight. Jo charges extra for the folding.', { price: 320 }),
  hollow_core:     it('hollow_core', 'Hollow Core', 'material', 4, 'core', 'The cold lantern at the centre of a Glasswright. The heart of the finest forged pieces.', { sell: 400 }),
  crown_fragment:  it('crown_fragment', 'Fragment of the Crown', 'material', 5, 'crown', 'A sliver of the Unlit Crown. Only the last pieces of a weapon line ask for one.', { sell: 900 }),
  gleam_dust:      it('gleam_dust', 'Gleam Dust', 'material', 2, 'dust', 'What is left when a relic is polished. Used to polish other relics.', { price: 80 }),
  insight_scroll:  it('insight_scroll', 'Insight Scroll', 'scroll', 3, 'scroll', 'Notes from Wardens past on how a weapon should be shaped. Jo asks for them.', { sell: 150 }),
  // --- monster drops
  cracked_mask:    it('cracked_mask', 'Cracked Mask', 'material', 1, 'mask', 'Gloomkin wear them. Nobody has seen what is underneath, and everyone has agreed not to look.', { sell: 12 }),
  lamp_oil:        it('lamp_oil', 'Stolen Dwamp Oil', 'material', 1, 'oil', 'Gloomkin collect it by the thimble. Burns blue.', { sell: 14 }),
  wisp_filament:   it('wisp_filament', 'Wisp Filament', 'material', 2, 'filament', 'A glowing thread from a Driftwisp. Faintly ticklish.', { sell: 26 }),
  shell_plate:     it('shell_plate', 'Shell Plate', 'material', 2, 'plate', 'A slab of Shellback carapace, still humming with its element.', { sell: 34 }),
  puff_spore:      it('puff_spore', 'Puff Spore', 'material', 1, 'spore', 'Handle gently. Handle very gently.', { sell: 12 }),
  stalker_fang:    it('stalker_fang', 'Rimefang Tooth', 'material', 2, 'fang', 'Cold enough to frost a glass.', { sell: 30 }),
  lurker_scale:    it('lurker_scale', 'Lurker Scale', 'material', 2, 'scale', 'Slippery, iridescent, and it smells like a pond.', { sell: 28 }),
  bramble_heart:   it('bramble_heart', 'Bramble Heart', 'material', 4, 'heart', 'The knotted heartwood of the Fen Tyrant. Still growing, slowly.', { sell: 600 }),
  // --- gathered ingredients
  sunberry:        it('sunberry', 'Sunberry', 'gather', 1, 'berry', 'Sweet, warm and slightly fizzy. Restores a sliver of health raw.', { price: 14, use: { heal: { frac: 0.04, flat: 20 }, target: 'hero' } }),
  meadow_wheat:    it('meadow_wheat', 'Meadow Wheat', 'gather', 1, 'wheat', 'Grows wild on every sunny slope of the Vale.', { price: 10 }),
  wild_egg:        it('wild_egg', 'Speckled Egg', 'gather', 1, 'egg', 'Look for pairs in meadow nests. Hill-quail return every 7 minutes. Resting adult hens lay eggs too.', { price: 16 }),
  pine_cone:       it('pine_cone', 'Pine Cone', 'gather', 1, 'nut', 'Its scales open on sunny days. A dab of sap still sticks to your thumb.', { sell: 4 }),
  acorn:           it('acorn', 'Acorn', 'gather', 1, 'nut', 'A glossy oak seed in a tiny cap. A squirrel is watching you closely.', { sell: 4 }),
  redwood_cone:    it('redwood_cone', 'Redwood Cone', 'gather', 1, 'nut', 'A cone from a towering redwood. It fits inside a closed fist.', { sell: 4 }),
  palm_frond:      it('palm_frond', 'Palm Frond', 'gather', 1, 'leaf', 'A strip of palm frond, neatly folded by the wind.', { sell: 2 }),
  fallen_leaf:     it('fallen_leaf', 'Fallen Leaf', 'gather', 1, 'leaf', 'Hold it up to the light and trace the little rivers running through it.', { sell: 1 }),
  pine_nut:        it('pine_nut', 'Bluepine Nut', 'gather', 1, 'nut', 'Resinous and rich. The squirrels of Pinecrown consider this theft.', { price: 16 }),
  honeycomb:       it('honeycomb', 'Ridge Honeycomb', 'gather', 2, 'honey', 'Highland bees make it from pine blossom. Dark and smoky.', { price: 34 }),
  glowcap:         it('glowcap', 'Glowcap', 'gather', 2, 'mushroom', 'A marsh mushroom that glows teal. Safe to eat; alarming to digest.', { price: 30 }),
  wild_daisy:      it('wild_daisy', 'Wild Daisy', 'gather', 1, 'lotus', 'A little white daisy with a golden centre.', { price: 3 }),
  dandelion:       it('dandelion', 'Dandelion', 'gather', 1, 'lotus', 'A bright yellow flower from an open lawn. A few seeds still cling to your sleeve.', { price: 3 }),
  purple_iris:     it('purple_iris', 'Purple Iris', 'gather', 2, 'lotus', 'Three violet petals held high and three hanging low. Apu and Yi trade the first flowers of spring.', { price: 22 }),
  fen_lotus:       it('fen_lotus', 'Fen Lotus', 'gather', 2, 'lotus', 'Opens only in rain. Brews into a tea that sharpens the mind.', { price: 36 }),
  silverfin:       it('silverfin', 'Silverfin', 'gather', 2, 'fish', 'A quick little fish found at reedy shorelines.', { price: 32 }),
  emberroot:       it('emberroot', 'Emberroot', 'gather', 2, 'root', 'A tuber that grows beside lava cracks and comes out of the ground already roasted.', { price: 34 }),
  ashpepper:       it('ashpepper', 'Ashpepper', 'gather', 2, 'pepper', 'Tiny, black, furious.', { price: 30 }),
  frostmint:       it('frostmint', 'Frostmint', 'gather', 2, 'mint', 'So cold it squeaks when you pick it.', { price: 34 }),
  snowpear:        it('snowpear', 'Snowpear', 'gather', 3, 'pear', 'Ripens above the snowline. Crisp as a clear morning.', { price: 60 }),
  // --- cooked food
  wardens_flatbread: it('wardens_flatbread', "Warden's Flatbread", 'food', 1, 'bread', 'Patrol rations. Honest, chewy, there for you.', { price: 40, use: { heal: { frac: 0.18, flat: 60 }, target: 'hero' } }),
  sunberry_stew:   it('sunberry_stew', 'Sunberry Stew', 'food', 2, 'stew', "Pella's signature. Tastes like being told everything will be fine.", { price: 120, use: { heal: { frac: 0.32, flat: 200 }, target: 'hero' } }),
  honey_pine_brittle: it('honey_pine_brittle', 'Honey-Pine Brittle', 'food', 2, 'brittle', 'Climbers\' sweet. Stamina costs -20% for 3 minutes.', { price: 150, use: { buff: { id: 'food_stamina', name: 'Light Feet', dur: 180, stats: { staminaSave: 0.2 } }, target: 'party' } }),
  glowcap_skewer:  it('glowcap_skewer', 'Glowcap Skewers', 'food', 2, 'skewer', 'Grilled until they stop glowing. ATK +15% for 3 minutes.', { price: 160, use: { buff: { id: 'food_atk', name: 'Bright-Eyed', dur: 180, stats: { atkPct: 0.15 } }, target: 'party' } }),
  fen_lotus_tea:   it('fen_lotus_tea', 'Fen Lotus Tea', 'food', 2, 'tea', 'Clears the head. Energy gain +25% for 3 minutes.', { price: 160, use: { buff: { id: 'food_energy', name: 'Clear-Headed', dur: 180, stats: { energyRate: 0.25 } }, target: 'party' } }),
  silverfin_broth: it('silverfin_broth', 'Silverfin Broth', 'food', 3, 'broth', 'Clear, salty, restorative. Heals the whole party for 30% HP.', { price: 260, use: { heal: { frac: 0.30, flat: 150 }, target: 'party' } }),
  emberroot_curry: it('emberroot_curry', 'Emberroot Curry', 'food', 3, 'curry', 'Brings a tear to the eye. Crit rate +10% and crit damage +20% for 3 minutes.', { price: 280, use: { buff: { id: 'food_crit', name: 'Fired Up', dur: 180, stats: { crit: 0.10, critDmg: 0.20 } }, target: 'party' } }),
  frostmint_sorbet: it('frostmint_sorbet', 'Frostmint Sorbet', 'food', 3, 'sorbet', 'Numbs the tongue and, apparently, the rest of you. DEF +30% for 3 minutes.', { price: 240, use: { buff: { id: 'food_def', name: 'Cool-Headed', dur: 180, stats: { defPct: 0.30 } }, target: 'party' } }),
  lantern_cake:    it('lantern_cake', 'Lantern Cake', 'food', 3, 'cake', 'A festival cake with a sugar flame. Revives a fallen hero with 35% HP.', { price: 300, use: { revive: 0.35, target: 'hero' } }),
  lanternrest_feast: it('lanternrest_feast', 'World Feast', 'food', 4, 'feast', 'Everything good on one table. Heals the party for 45% HP and grants ATK +10%, DEF +10% for 5 minutes.', { price: 700, use: { heal: { frac: 0.45, flat: 300 }, buff: { id: 'food_feast', name: 'Well Fed', dur: 300, stats: { atkPct: 0.10, defPct: 0.10 } }, target: 'party' } }),
  phial_of_dawn:   it('phial_of_dawn', 'Phial of Dawn', 'food', 4, 'phial', 'Bottled first light. Revives a fallen hero with 60% HP.', { price: 520, use: { revive: 0.60, target: 'hero' } }),
  // --- experience
  lore_leaf:       it('lore_leaf', 'Lore Leaf', 'xp', 2, 'leaf', 'A pressed page of field notes. Grants 250 XP to a hero.', { price: 120, xp: 250 }),
  lore_folio:      it('lore_folio', 'Lore Folio', 'xp', 3, 'folio', 'A bundle of patrol journals. Grants 1,200 XP to a hero.', { price: 520, xp: 1200 }),
  lore_tome:       it('lore_tome', 'Lore Tome', 'xp', 4, 'tome', 'Everything a Warden learned in a lifetime. Grants 5,000 XP to a hero.', { sell: 500, xp: 5000 }),
  // --- key items (never sold or consumed by use)
  windkite:        it('windkite', 'Windkite', 'key', 4, 'kite', 'A folding kite of waxed sailcloth. Hold Jump in the air to glide. Property of the Lantern Wardens (please return).'),
  stormbrolly:     it('stormbrolly', 'The Stormbrolly', 'key', 4, 'brolly', "Tock's weather-umbrella. Hums when it sulks."),
  antidote_posy:   it('antidote_posy', 'Glowcap Posy', 'key', 2, 'posy', 'A bundle of Glowcaps tied the way Maren likes them.'),
  crown_sigil_ember: it('crown_sigil_ember', 'Crown Sigil of Cinders', 'key', 5, 'sigil', 'One of two keys to the Hollow Crown, warm as a hearthstone.'),
  crown_sigil_frost: it('crown_sigil_frost', 'Crown Sigil of Silence', 'key', 5, 'sigil', 'One of two keys to the Hollow Crown, cold as a held breath.'),
  lucky_float:     it('lucky_float', "Fenwick's Lucky Float", 'key', 2, 'float', 'A cork fishing float painted like a ladybird. It has never caught a fish.'),
};

// -----------------------------------------------------------------------------
// RECIPES (cooked at any cookpot). known:true = available from the start.
// -----------------------------------------------------------------------------
export const RECIPES = {
  wardens_flatbread: { id: 'wardens_flatbread', result: ['wardens_flatbread', 2], ingredients: [['meadow_wheat', 2]], known: true },
  sunberry_stew:     { id: 'sunberry_stew', result: ['sunberry_stew', 1], ingredients: [['sunberry', 3], ['meadow_wheat', 1]], known: true },
  honey_pine_brittle: { id: 'honey_pine_brittle', result: ['honey_pine_brittle', 1], ingredients: [['honeycomb', 1], ['pine_nut', 2]], known: false },
  glowcap_skewer:    { id: 'glowcap_skewer', result: ['glowcap_skewer', 1], ingredients: [['glowcap', 2], ['ashpepper', 1]], known: false },
  fen_lotus_tea:     { id: 'fen_lotus_tea', result: ['fen_lotus_tea', 1], ingredients: [['fen_lotus', 2], ['honeycomb', 1]], known: false },
  silverfin_broth:   { id: 'silverfin_broth', result: ['silverfin_broth', 1], ingredients: [['silverfin', 2], ['meadow_wheat', 1], ['frostmint', 1]], known: false },
  emberroot_curry:   { id: 'emberroot_curry', result: ['emberroot_curry', 1], ingredients: [['emberroot', 2], ['ashpepper', 2], ['wild_egg', 1]], known: false },
  frostmint_sorbet:  { id: 'frostmint_sorbet', result: ['frostmint_sorbet', 1], ingredients: [['frostmint', 2], ['snowpear', 1]], known: false },
  lantern_cake:      { id: 'lantern_cake', result: ['lantern_cake', 1], ingredients: [['meadow_wheat', 2], ['wild_egg', 2], ['honeycomb', 1]], known: false },
  lanternrest_feast: { id: 'lanternrest_feast', result: ['lanternrest_feast', 1], ingredients: [['silverfin', 2], ['sunberry', 3], ['emberroot', 1], ['snowpear', 1]], known: false },
  // What Seb's Cafe and The Open Secret sell (cafe/menu.js, vik/menu.js). The ingredients are worth a little more than the dish costs there.
  cafe_coffee:       { id: 'cafe_coffee', result: ['cafe_coffee', 1], ingredients: [['pine_nut', 2]], known: true },
  cafe_tea:          { id: 'cafe_tea', result: ['cafe_tea', 1], ingredients: [['frostmint', 1]], known: true },
  cafe_cake:         { id: 'cafe_cake', result: ['cafe_cake', 1], ingredients: [['meadow_wheat', 1], ['wild_egg', 1], ['sunberry', 1]], known: true },
  never_tell_dumplings: { id: 'never_tell_dumplings', result: ['never_tell_dumplings', 1], ingredients: [['meadow_wheat', 2], ['wild_egg', 2], ['frostmint', 2], ['honeycomb', 1]], known: true },
  big_table_rice:    { id: 'big_table_rice', result: ['big_table_rice', 1], ingredients: [['meadow_wheat', 5], ['wild_egg', 2], ['emberroot', 2], ['ashpepper', 1]], known: true },
};

// -----------------------------------------------------------------------------
// SHOPS. stock = units per in-game day (restocks at 'env:newDay'). item ids may be prefixed:
//   'weapon:<id>' / 'relic:<id>' / 'recipe:<id>' ; unprefixed = ITEMS id.
// -----------------------------------------------------------------------------
export const SHOPS = {
  pella: { id: 'pella', name: 'The Simmering Kettle', keeper: 'pella', stock: [
    { item: 'wardens_flatbread', price: 40, stock: 6 }, { item: 'sunberry_stew', price: 120, stock: 3 },
    { item: 'meadow_wheat', price: 10, stock: 12 }, { item: 'wild_egg', price: 16, stock: 8 }, { item: 'honeycomb', price: 34, stock: 4 },
    { item: 'recipe:lantern_cake', price: 450, stock: 1 },
  ] },
  brannoc: { id: 'brannoc', name: 'Jojo\'s Flint', keeper: 'brannoc', stock: [
    { item: 'skyiron_ore', price: 60, stock: 10 }, { item: 'starsteel_ingot', price: 320, stock: 3 }, { item: 'gleam_dust', price: 80, stock: 6 },
    { item: 'weapon:tollkeepers_cutlass', price: 900, stock: 1 }, { item: 'weapon:thistlebow', price: 900, stock: 1 },
    { item: 'weapon:pocket_almanac', price: 900, stock: 1 }, { item: 'weapon:hayfork_of_renown', price: 900, stock: 1 },
    { item: 'relic:wardens_seal', price: 700, stock: 1 }, { item: 'relic:lampwick_charm', price: 700, stock: 1 },
  ] },
  orrin: { id: 'orrin', name: 'Starwell Sundries', keeper: 'orrin', stock: [
    { item: 'insight_scroll', price: 800, stock: 1 },
    { item: 'phial_of_dawn', price: 520, stock: 1 },
  ] },
  brindle: { id: 'brindle', name: "Gen's Travelling Emporium", keeper: 'brindle', stock: [
    { item: 'emberroot', price: 34, stock: 6 }, { item: 'ashpepper', price: 30, stock: 6 }, { item: 'frostmint', price: 34, stock: 4 },
    { item: 'recipe:glowcap_skewer', price: 500, stock: 1 },
    { item: 'recipe:lanternrest_feast', price: 1500, stock: 1 },
    { item: 'starsteel_ingot', price: 300, stock: 2 }, { item: 'relic:gloomkin_trophy_mask', price: 1600, stock: 1 },
  ] },
  hesper: { id: 'hesper', name: "Hesper's Kettle-on-the-Mountain", keeper: 'hesper', stock: [
    { item: 'frostmint_sorbet', price: 240, stock: 2 }, { item: 'snowpear', price: 60, stock: 3 }, { item: 'lantern_cake', price: 300, stock: 1 },
    { item: 'recipe:frostmint_sorbet', price: 600, stock: 1 }, { item: 'recipe:fen_lotus_tea', price: 500, stock: 1 },
  ] },
};

Object.assign(ITEMS, POTION_ITEMS); Object.assign(RECIPES, POTION_RECIPES); SHOPS.brindle.stock.push(...POTION_STOCK);
SHOPS.doctor = { id: 'doctor', keeper: 'doctor', name: 'Village Dispensary', stock: POTION_STOCK.filter(q => ['potion_dewpetal','potion_slowbell','potion_petalflask'].includes(q.item)) };   // potions/list.js
Object.assign(ITEMS, VIK_DISHES);   // vik/menu.js
Object.assign(ITEMS, CAFE_ITEMS);   // cafe/menu.js

// -----------------------------------------------------------------------------
// ENEMIES
// -----------------------------------------------------------------------------
// Stats are for LEVEL 1; core.enemyStats(def, level) scales them. Distances in metres, times in seconds.
// ai archetypes (enemies.js implements one state machine per archetype):
//   'rusher'   closes distance, circles briefly, melee / lunge.
//   'ranged'   keeps `keepRange` from the hero, strafes, shoots; backs off when approached.
//   'shield'   slow advance behind an elemental shield (def.shield); heavy melee; shield regrows via 'shieldUp'.
//   'flyer'    hovers at def.hover above ground, drifts around the hero, shoots / swoops.
//   'exploder' sprints at the hero, lights a fuse when close, detonates (dies). Killing it early = small pop only.
//   'stalker'  fast flanker: circles at mid range, pounces, retreats.
//   'lurker'   hides (untargetable, half-sunk) until the hero is close, burrows and re-emerges, spits.
//   'elite'    big telegraphed attacks chosen by weight & range; cannot be staggered except by poise break.
//   'boss'     see BOSSES (phased).
// attack fields: id, kind, range:[min,max] band (distance to target) in which the AI may start it,
//   windup (telegraph time), active, recover, cd, weight (pick chance), dmg (x enemy ATK), element ('none'|id), plus per kind:
//   'melee'   arc (full angle), reach                 sector in front
//   'lunge'   dist, arc, reach                       dash `dist` toward the target during `active`, then sector hit
//   'shoot'   count, spread, speed, radius, life, gravity?, homing?, burst?, interval?, visual   projectiles
//   'lob'     flight, aoe, visual                    arcing shot landing on the hero's position after `flight` s (circle telegraph)
//   'explode' radius                                 self-destruct AoE at the end of windup
//   'slam'    radius, ring?:{speed,maxR,width}       circle AoE on self; optional expanding ground ring (jump over it)
//   'spin'    radius, ticks, moveSpeed               whirls toward the hero for `active`, hitting `ticks` times
//   'beam'    length, width, sweep?                  line telegraph then beam; sweep = radians rotated over `active`
//   'swoop'   dist, width                            flyer dives through the hero along a line
//   'summon'  adds:[{def,count}], max                spawns adds around self (level = own level - 2)
//   Boss summon casts with a call line are one-shot phase openers, never picked at random.
//   'rain'    count, radius, spreadR, interval       `count` telegraphed circles around the hero, `interval` apart
//   'nova'    rings, interval, speed, maxR, width    expanding ground rings from self; hits heroes standing on the ground
//   'pull'    radius, strength, then:{radius}        drags the hero inward for `active`, then slams
//   'burrow'  emergeRadius                           dive, travel under the hero, burst out
//   'volley'  waves, perWave, speed, radius, life, spin, interval, visual   radial bullet rings
//   'shieldUp' element, hpFrac                       regrow elemental shield
// drops: [{ id, chance, min, max }]  (id may be 'weapon:<id>' / 'relic:<id>')
function atk(id, kind, o) { return Object.assign({ id, kind, range: [0, 3], windup: 0.5, active: 0.15, recover: 0.6, cd: 2, weight: 1, dmg: 1, element: 'none' }, o); }

const GLOOM_COLORS = { body: '#2a2440', belly: '#3d3560', mask: '#f4efe6', eye: '#ffd84a', accent: '#8a7fc0' };

const ENEMY_BASE = {
  // ------------------------------------------------------------ Gloomkin
  gloomkin_scrapper: {
    id: 'gloomkin_scrapper', name: 'Gloomkin Scrapper', tag: 'gloomkin', ai: 'rusher', element: null,
    hp: 150, atk: 55, def: 20, poise: 30, speed: 4.6, turn: 7, radius: 0.5, height: 1.1,
    aggro: 16, leash: 34, xp: 20, glint: [8, 16], resist: {}, shield: null,
    attacks: [
      atk('swipe', 'melee', { range: [0, 2.2], windup: 0.65, recover: 0.7, cd: 1.6, dmg: 1.0, arc: 1.8, reach: 2.0 }),
      atk('hop', 'lunge', { range: [3, 6.5], windup: 0.62, active: 0.3, recover: 0.8, cd: 4.5, dmg: 1.3, dist: 5, arc: 1.6, reach: 1.8 }),
    ],
    drops: [{ id: 'cracked_mask', chance: 0.6, min: 1, max: 2 }, { id: 'lamp_oil', chance: 0.35, min: 1, max: 1 }],
    model: { kind: 'gloomkin', scale: 1.0, colors: GLOOM_COLORS, prop: 'lampClub',
      notes: 'Knee-high soot-indigo imp, round body, stubby limbs, two bent-wick horns, white ceramic mask with one glowing slit eye. Waddles; hops when excited.' },
    desc: 'Small, masked and fond of anything that glows. They steal dwamp oil and unscrew Waydwamps for the fun of it.',
  },
  gloomkin_slinger: {
    id: 'gloomkin_slinger', name: 'Gloomkin Slinger', tag: 'gloomkin', ai: 'ranged', element: null, keepRange: 11,
    hp: 110, atk: 50, def: 15, poise: 20, speed: 3.8, turn: 6, radius: 0.5, height: 1.1,
    aggro: 20, leash: 36, xp: 22, glint: [8, 18], resist: {}, shield: null,
    attacks: [
      atk('sling', 'shoot', { range: [5, 18], windup: 0.7, recover: 0.8, cd: 2.4, dmg: 0.9, count: 1, spread: 0, speed: 17, radius: 0.35, life: 2.2, gravity: 4, visual: 'pebble' }),
      atk('shove', 'melee', { range: [0, 2], windup: 0.62, recover: 0.8, cd: 3, dmg: 0.6, arc: 1.6, reach: 1.8 }),
    ],
    drops: [{ id: 'cracked_mask', chance: 0.5, min: 1, max: 2 }, { id: 'lamp_oil', chance: 0.5, min: 1, max: 2 }],
    model: { kind: 'gloomkin', scale: 0.95, colors: GLOOM_COLORS, prop: 'sling', hat: 'funnel',
      notes: 'Same imp wearing an upturned dwamp-funnel as a hat, twirling a sling.' },
    desc: 'Prefers to stay well back and express itself with rocks.',
  },
  gloomkin_lampbreaker: {
    id: 'gloomkin_lampbreaker', name: 'Gloomkin Lampbreaker', tag: 'gloomkin', ai: 'elite', element: null, elite: true,
    hp: 760, atk: 88, def: 45, poise: 140, speed: 3.4, turn: 3.5, radius: 0.95, height: 2.3,
    aggro: 18, leash: 38, xp: 110, glint: [60, 100], resist: {}, shield: null,
    attacks: [
      atk('overhead', 'slam', { range: [0, 4], windup: 0.9, recover: 1.1, cd: 3, weight: 3, dmg: 1.5, radius: 3.2 }),
      atk('sweep', 'melee', { range: [0, 3.8], windup: 0.6, recover: 0.9, cd: 2.5, weight: 2, dmg: 1.1, arc: 3.4, reach: 3.6 }),
      atk('bullrush', 'lunge', { range: [5, 12], windup: 0.8, active: 0.55, recover: 1.2, cd: 7, weight: 2, dmg: 1.6, dist: 10, arc: 1.6, reach: 2.6 }),
      atk('rally', 'summon', { range: [0, 20], windup: 1.2, recover: 1, cd: 22, weight: 1, dmg: 0, adds: [{ def: 'gloomkin_scrapper', count: 2 }], max: 3 }),
    ],
    drops: [{ id: 'cracked_mask', chance: 1, min: 3, max: 5 }, { id: 'skyiron_ore', chance: 1, min: 1, max: 3 }, { id: 'skyiron_ore', chance: 0.6, min: 1, max: 1 }, { id: 'gleam_dust', chance: 0.4, min: 1, max: 2 }],
    starseeds: 2,
    model: { kind: 'gloomkin', scale: 2.1, colors: { body: '#241e3a', belly: '#3d3560', mask: '#f4efe6', eye: '#ff8a3a', accent: '#c9b8ff' }, prop: 'lampPost', masks: 2,
      notes: 'A hulking Gloomkin with a second mask on its shoulder, dragging an uprooted dwamp-post.' },
    desc: 'What a Gloomkin becomes after its hundredth stolen dwamp. Leads the others, loosely.',
  },
  // ------------------------------------------------------------ Shellbacks
  shellback_bulwark: {
    id: 'shellback_bulwark', name: 'Tidal Shellback', tag: 'shellback', ai: 'shield', element: 'tide',
    hp: 420, atk: 75, def: 60, poise: 90, speed: 2.5, turn: 2.6, radius: 0.9, height: 1.7,
    aggro: 15, leash: 30, xp: 60, glint: [24, 44], resist: { tide: 0.6 }, shield: { element: 'tide', hpFrac: 0.6 },
    attacks: [
      atk('bash', 'melee', { range: [0, 3], windup: 0.75, recover: 1.0, cd: 2.8, weight: 3, dmg: 1.3, arc: 2.0, reach: 2.8, element: 'tide' }),
      atk('quake', 'slam', { range: [0, 5], windup: 1.0, recover: 1.2, cd: 6, weight: 2, dmg: 1.2, radius: 4, element: 'tide', ring: { speed: 9, maxR: 9, width: 1.2 } }),
      atk('regrow', 'shieldUp', { range: [0, 30], windup: 1.6, recover: 0.6, cd: 20, weight: 1, dmg: 0, element: 'tide', hpFrac: 0.5 }),
    ],
    drops: [{ id: 'shell_plate', chance: 0.9, min: 1, max: 2 }, { id: 'skyiron_ore', chance: 0.4, min: 1, max: 2 }],
    model: { kind: 'shellback', scale: 1.0, colors: { body: '#4a6a8a', shell: '#3fa7ff', crystal: '#b8f1ff', eye: '#fff27a', belly: '#d8e6f0' },
      notes: 'Hunched, wide two-legged tortoise-beast hiding behind a slab of its own crystal shell held like a tower shield. Tiny suspicious eyes over the rim.' },
    desc: 'Grows an elemental shell and hides behind it. Hit the shell with what it is weak to, or be there all day.',
  },
  // ------------------------------------------------------------ Driftwisps
  driftwisp: {
    id: 'driftwisp', name: 'Driftwisp', tag: 'wisp', ai: 'flyer', element: 'volt', hover: 3.2,
    hp: 120, atk: 48, def: 10, poise: 18, speed: 4.2, turn: 5, radius: 0.55, height: 1.0,
    aggro: 20, leash: 40, xp: 26, glint: [10, 20], resist: { volt: 0.7 }, shield: null,
    attacks: [
      atk('spark', 'shoot', { range: [4, 16], windup: 0.6, recover: 0.7, cd: 2.6, weight: 3, dmg: 0.8, element: 'volt', count: 1, speed: 14, radius: 0.4, life: 2.4, homing: 1.5, visual: 'voltOrb' }),
      atk('dive', 'swoop', { range: [5, 12], windup: 0.7, active: 0.6, recover: 1.0, cd: 6, weight: 1, dmg: 1.2, element: 'volt', dist: 12, width: 1.6 }),
    ],
    drops: [{ id: 'wisp_filament', chance: 0.7, min: 1, max: 2 }],
    model: { kind: 'wisp', scale: 1.0, colors: { body: '#fff27a', glow: '#c18bff', ribbon: '#8a5fe0', eye: '#2a2440' },
      notes: 'Floating paper-lantern jellyfish: a glowing bell with a sleepy face and four trailing ribbon tentacles that ripple.' },
    desc: 'A lantern that got loose and went feral. Bobs just out of sword reach, which it knows.',
  },
  // ------------------------------------------------------------ Puffcaps
  puffcap_popper: {
    id: 'puffcap_popper', name: 'Puffcap Popper', tag: 'puffcap', ai: 'exploder', element: 'bloom',
    hp: 90, atk: 110, def: 5, poise: 10, speed: 6.2, turn: 6, radius: 0.55, height: 1.0,
    aggro: 17, leash: 40, xp: 18, glint: [6, 12], resist: { bloom: 0.5 }, shield: null,
    attacks: [
      atk('pop', 'explode', { range: [0, 2.6], windup: 1.1, recover: 0, cd: 0, dmg: 1.0, element: 'bloom', radius: 4.2 }),
    ],
    drops: [{ id: 'puff_spore', chance: 0.7, min: 1, max: 2 }, { id: 'glowcap', chance: 0.25, min: 1, max: 1 }],
    model: { kind: 'puffcap', scale: 1.0, colors: { cap: '#7be06a', spots: '#ffb3d1', stem: '#f7e6c8', eye: '#2a2440', glow: '#d6ff7a' },
      notes: 'A fat mushroom on two stubby legs with a worried face on the stem. Swells and blinks faster as the fuse runs down.' },
    desc: 'Runs at you, inflates, apologises (probably), and explodes.',
  },
  // ------------------------------------------------------------ Rimefangs
  rimefang_stalker: {
    id: 'rimefang_stalker', name: 'Rimefang Stalker', tag: 'rimefang', ai: 'stalker', element: 'rime',
    hp: 230, atk: 70, def: 30, poise: 40, speed: 7.6, turn: 8, radius: 0.7, height: 1.2,
    aggro: 22, leash: 45, xp: 40, glint: [16, 30], resist: { rime: 0.7 }, shield: null,
    attacks: [
      atk('pounce', 'lunge', { range: [4, 9], windup: 0.5, active: 0.35, recover: 0.7, cd: 3.2, weight: 3, dmg: 1.3, element: 'rime', dist: 8, arc: 1.4, reach: 2.0 }),
      atk('bite', 'melee', { range: [0, 2.4], windup: 0.62, recover: 0.6, cd: 1.8, weight: 2, dmg: 0.9, element: 'none', arc: 1.6, reach: 2.2 }),
      atk('howl', 'nova', { range: [0, 8], windup: 0.9, recover: 0.9, cd: 12, weight: 1, dmg: 0.8, element: 'rime', rings: 1, interval: 0, speed: 8, maxR: 8, width: 1.2 }),
    ],
    drops: [{ id: 'stalker_fang', chance: 0.7, min: 1, max: 2 }, { id: 'frostmint', chance: 0.2, min: 1, max: 1 }],
    model: { kind: 'rimefang', scale: 1.0, colors: { body: '#e9fbff', mane: '#7fd8ff', eye: '#ffd27a', nose: '#2a3f7a', claws: '#bfefff' },
      notes: 'Lanky fox-wolf of packed snow with a mane and tail of icicles, long ears, narrow glowing eyes. Leaves frost prints.' },
    desc: 'Hunts in threes and is very patient about it.',
  },
  // ------------------------------------------------------------ Mire Lurkers
  mire_lurker: {
    id: 'mire_lurker', name: 'Mire Lurker', tag: 'lurker', ai: 'lurker', element: 'tide',
    hp: 260, atk: 68, def: 35, poise: 50, speed: 3.4, turn: 4, radius: 0.85, height: 0.9,
    aggro: 9, leash: 30, xp: 44, glint: [16, 32], resist: { tide: 0.7 }, shield: null,
    attacks: [
      atk('spit', 'lob', { range: [5, 15], windup: 0.6, recover: 0.8, cd: 3, weight: 3, dmg: 1.0, element: 'tide', flight: 1.0, aoe: 2.6, visual: 'tideGlob' }),
      atk('ambush', 'burrow', { range: [3, 14], windup: 0.8, active: 1.1, recover: 1.0, cd: 7, weight: 2, dmg: 1.4, element: 'tide', emergeRadius: 3.2 }),
      atk('snap', 'melee', { range: [0, 2.6], windup: 0.62, recover: 0.7, cd: 2, weight: 2, dmg: 1.1, arc: 1.8, reach: 2.4 }),
    ],
    drops: [{ id: 'lurker_scale', chance: 0.75, min: 1, max: 2 }, { id: 'silverfin', chance: 0.25, min: 1, max: 1 }],
    model: { kind: 'lurker', scale: 1.0, colors: { body: '#2f6f6a', belly: '#bfe8c8', fin: '#58d0c0', lure: '#7af7e0', eye: '#fff27a' },
      notes: 'Flat wide-mouthed newt with a frilled back fin and a glowing lure on a stalk. Only the lure shows while hidden.' },
    desc: 'That pretty light bobbing over the water is attached to something with a great many teeth.',
  },
  // ------------------------------------------------------------ Glasswright Sentinels
  glasswright_sentinel: {
    id: 'glasswright_sentinel', name: 'Glasswright Sentinel', tag: 'glasswright', ai: 'elite', element: 'lumen', elite: true,
    hp: 1600, atk: 105, def: 80, poise: 220, speed: 3.0, turn: 2.6, radius: 1.3, height: 3.6,
    aggro: 20, leash: 40, xp: 220, glint: [120, 180], resist: { lumen: 0.6 }, shield: null,
    attacks: [
      atk('cleave', 'melee', { range: [0, 5], windup: 0.8, recover: 1.0, cd: 2.6, weight: 3, dmg: 1.3, element: 'lumen', arc: 2.8, reach: 4.6, chain: 'pound' }),
      atk('pound', 'slam', { range: [0, 6], windup: 1.1, recover: 1.3, cd: 6, weight: 2, dmg: 1.6, element: 'lumen', radius: 5, ring: { speed: 10, maxR: 12, width: 1.3 } }),
      atk('lance', 'beam', { range: [6, 22], windup: 1.2, active: 0.5, recover: 1.2, cd: 8, weight: 2, dmg: 1.8, element: 'lumen', length: 24, width: 2.0 }),
      atk('whirl', 'spin', { range: [0, 7], windup: 0.9, active: 2.2, recover: 1.5, cd: 12, weight: 1, dmg: 0.7, element: 'lumen', radius: 4.4, ticks: 5, moveSpeed: 3.5 }),
      // the last resort (worldboss/drama.js): both blades in the ground, all its light drawn in, and then the panes burst
      atk('shatter', 'slam', { range: [0, 14], windup: 3.6, recover: 2.4, cd: 24, weight: 9, dmg: 2.6, element: 'lumen', radius: 11, below: 1 / 3, last: { focus: 0.05, by: 'Break its light, or parry it', open: 4 } }),
    ],
    climb: 0.55,                  // about 31 degrees: it goes round steeper rock, or waits at its foot (enemies.js wayRound)
    worn: { speedMul: 1.2 },      // below a third of its health it cracks for good (enemies.js, worldboss/sentinel.js)
    drops: [{ id: 'hollow_core', chance: 1, min: 1, max: 1 }, { id: 'starsteel_ingot', chance: 0.8, min: 1, max: 2 }, { id: 'starsteel_ingot', chance: 0.5, min: 1, max: 1 }, { id: 'insight_scroll', chance: 0.35, min: 1, max: 1 }],
    starseeds: 4,
    model: { kind: 'sentinel', scale: 1.0, colors: { frame: '#4a4670', glass: '#ffe9a8', glass2: '#c9b8ff', core: '#ffffff', joints: '#2a2440' },
      notes: 'Tall, narrow guardian assembled from stained skyglass panes in a dark lead frame around a hollow lantern chest. Long arms ending in pane-blades, no head: a floating diamond lens.' },
    desc: 'Built by whoever raised the Hollow Crown, to guard it from whoever might want to. Nobody told them the job was over.',
  },
};

// Elemental variants: same archetype, different element / palette / home biome.
function variant(baseId, id, name, o) {
  const b = ENEMY_BASE[baseId];
  const v = Object.assign({}, b, o, { id, name });
  v.model = Object.assign({}, b.model, o.model || {});
  v.model.colors = Object.assign({}, b.model.colors, (o.model && o.model.colors) || {});
  if (o.element && !o.attacks) {
    // re-flavour elemental attacks of the base to the variant's element
    v.attacks = b.attacks.map(a => Object.assign({}, a, (a.element !== 'none' || o.infuseAll) ? { element: o.element } : null));
  }
  delete v.infuseAll;
  return v;
}

export const ENEMIES = Object.assign({}, ENEMY_BASE, {
  zean: variant('gloomkin_slinger', 'zean', 'Zean', {
    height: 1.38, radius: 0.56, tag: 'knitter',
    model: { kind: 'zean', scale: 1, hat: null, prop: 'needles', notes: 'A ball of plum wool knitting a striped scarf.' },
    attacks: [
      atk('purl', 'shoot', { range: [4, 18], windup: 0.9, recover: 0.85, cd: 2.8, dmg: 0.85, count: 1, spread: 0, speed: 14, radius: 0.35, life: 2.2, gravity: 3, visual: 'yarn' }),
      atk('cross_stitch', 'melee', { range: [0, 2.5], windup: 0.7, recover: 0.9, cd: 3, dmg: 0.65, arc: 1.8, reach: 2.1 }),
    ],
    drops: [{ id: 'wisp_filament', chance: 1, min: 1, max: 2 }],
    desc: 'Zean knits a scarf for every traveler. If the yarn runs out, stand very still.',
  }),
  cinderkin_scrapper: variant('gloomkin_scrapper', 'cinderkin_scrapper', 'Cinderkin Scrapper', {
    element: 'ember', infuseAll: true, resist: { ember: 0.6, rime: -0.25 },
    drops: [{ id: 'cracked_mask', chance: 0.6, min: 1, max: 2 }, { id: 'ashpepper', chance: 0.3, min: 1, max: 1 }],
    model: { colors: { body: '#40222a', belly: '#6a3030', eye: '#ff8a3a', accent: '#ff6a3d' }, prop: 'coalClub' },
    desc: 'A Gloomkin that fell in love with the forge-vein. Its club is on fire and it could not be happier.' }),
  cinderkin_slinger: variant('gloomkin_slinger', 'cinderkin_slinger', 'Cinderkin Slinger', {
    element: 'ember', infuseAll: true, resist: { ember: 0.6, rime: -0.25 },
    drops: [{ id: 'cracked_mask', chance: 0.5, min: 1, max: 2 }, { id: 'emberroot', chance: 0.3, min: 1, max: 1 }],
    model: { colors: { body: '#40222a', belly: '#6a3030', eye: '#ff8a3a', accent: '#ff6a3d' } },
    desc: 'Throws coals. Catches them first, which explains the mittens.' }),
  frostkin_scrapper: variant('gloomkin_scrapper', 'frostkin_scrapper', 'Frostkin Scrapper', {
    element: 'rime', infuseAll: true, resist: { rime: 0.6, ember: -0.25 },
    drops: [{ id: 'cracked_mask', chance: 0.6, min: 1, max: 2 }, { id: 'frostmint', chance: 0.3, min: 1, max: 1 }],
    model: { colors: { body: '#2a3f6a', belly: '#5a7ab0', eye: '#bfefff', accent: '#7fd8ff' }, prop: 'icicleClub', scarf: true },
    desc: 'Wears a scarf. Will not say where it got the scarf.' }),
  frostkin_slinger: variant('gloomkin_slinger', 'frostkin_slinger', 'Frostkin Slinger', {
    element: 'rime', infuseAll: true, resist: { rime: 0.6, ember: -0.25 },
    drops: [{ id: 'cracked_mask', chance: 0.5, min: 1, max: 2 }, { id: 'frostmint', chance: 0.3, min: 1, max: 1 }],
    model: { colors: { body: '#2a3f6a', belly: '#5a7ab0', eye: '#bfefff', accent: '#7fd8ff' }, scarf: true },
    desc: 'Packs a mean snowball. There is a rock in it. There is always a rock in it.' }),
  sporekin_slinger: variant('gloomkin_slinger', 'sporekin_slinger', 'Sporekin Slinger', {
    element: 'bloom', infuseAll: true, resist: { bloom: 0.6, ember: -0.25 },
    drops: [{ id: 'cracked_mask', chance: 0.5, min: 1, max: 2 }, { id: 'glowcap', chance: 0.35, min: 1, max: 1 }],
    model: { colors: { body: '#1f4a44', belly: '#3f8f7a', eye: '#7af7e0', accent: '#7be06a' }, hat: 'mushroom' },
    desc: 'Has a mushroom growing on its head and has decided this makes it the smart one.' }),
  shellback_ember: variant('shellback_bulwark', 'shellback_ember', 'Cinder Shellback', {
    element: 'ember', resist: { ember: 0.6 }, shield: { element: 'ember', hpFrac: 0.6 },
    model: { colors: { body: '#6a3a3a', shell: '#ff6a3d', crystal: '#ffd27a', belly: '#f0d0b0' } },
    desc: 'Its shell is hot enough to fry an egg. Hill-quail avoid it.' }),
  shellback_rime: variant('shellback_bulwark', 'shellback_rime', 'Glacial Shellback', {
    element: 'rime', resist: { rime: 0.6 }, shield: { element: 'rime', hpFrac: 0.65 },
    model: { colors: { body: '#5a7ab0', shell: '#7fd8ff', crystal: '#ffffff', belly: '#e9fbff' } },
    desc: 'A walking glacier with opinions.' }),
  shellback_volt: variant('shellback_bulwark', 'shellback_volt', 'Storm Shellback', {
    element: 'volt', resist: { volt: 0.6 }, shield: { element: 'volt', hpFrac: 0.6 },
    model: { colors: { body: '#4a3f6a', shell: '#c18bff', crystal: '#fff27a', belly: '#e0d8f0' } },
    desc: 'Stands on hilltops in thunderstorms on purpose.' }),
  tidewisp: variant('driftwisp', 'tidewisp', 'Fenwisp', {
    element: 'tide', resist: { tide: 0.7 },
    drops: [{ id: 'wisp_filament', chance: 0.7, min: 1, max: 2 }, { id: 'fen_lotus', chance: 0.2, min: 1, max: 1 }],
    model: { colors: { body: '#b8f1ff', glow: '#3fa7ff', ribbon: '#58d0c0' } },
    desc: 'Drips. Constantly. It is the main way you know one is above you.' }),
  cinderpuff: variant('puffcap_popper', 'cinderpuff', 'Cinderpuff', {
    element: 'ember', resist: { ember: 0.5 },
    drops: [{ id: 'puff_spore', chance: 0.7, min: 1, max: 2 }, { id: 'ashpepper', chance: 0.25, min: 1, max: 1 }],
    model: { colors: { cap: '#3a2a30', spots: '#ff8a3a', stem: '#e6b07a', glow: '#ffd04a' } },
    desc: 'A Puffcap that grew on the forge-vein. Pops hotter, sulks longer.' }),
  ashen_sentinel: variant('glasswright_sentinel', 'ashen_sentinel', 'Ashen Glasswright', {
    element: 'ember', resist: { ember: 0.7, rime: -0.2 },
    model: { colors: { frame: '#3a2228', glass: '#ff8a3a', glass2: '#ffd04a', core: '#fff0a0' } },
    desc: 'Stood too long over the forge-vein. Its panes have run and reset like candle wax.' }),
  frostbound_sentinel: variant('glasswright_sentinel', 'frostbound_sentinel', 'Frostbound Glasswright', {
    element: 'rime', resist: { rime: 0.7, ember: -0.2 },
    model: { colors: { frame: '#3a4a7a', glass: '#bfefff', glass2: '#7fd8ff', core: '#ffffff' } },
    desc: 'Iced over mid-stride a century ago. Thawing has not improved its mood.' }),
});

// -----------------------------------------------------------------------------
// BOSSES
// -----------------------------------------------------------------------------
// A boss is an enemy def (ai:'boss', boss:true) plus `phases`. Phase i is active while hpFrac <= phases[i].at and
// > phases[i+1].at. On entering a phase: brief invulnerable roar (`intro` seconds), optional lines, shield, etc.
// arena: the fight starts when the hero comes within `arena.r` of (x,z) (and `requires` holds) and resets
// (full heal, 'boss:reset') if the party wipes or leaves `arena.leash`.
export const BOSSES = {
  bramblemaw: {
    id: 'bramblemaw', name: 'Bramblemaw', title: 'Tyrant of the Fen', tag: 'boss', ai: 'boss', boss: true, element: 'bloom',
    level: 16, hp: 5800, atk: 120, def: 70, poise: 400, speed: 3.2, turn: 2.2, radius: 3.0, height: 4.5,
    aggro: 34, leash: 60, xp: 900, glint: [600, 800], resist: { bloom: 0.7, tide: 0.5, ember: -0.25 }, shield: null,
    arena: { x: 372, z: 300, r: 26, leash: 55 }, requires: null, respawnDays: 1, music: 'boss_bramblemaw',
    attacks: [
      atk('chomp', 'melee', { range: [0, 6.5], windup: 0.8, recover: 1.0, cd: 2.4, weight: 3, dmg: 1.0, arc: 2.2, reach: 6.0, chain: 'bellyflop' }),
      atk('bellyflop', 'slam', { range: [0, 9], windup: 1.2, recover: 1.5, cd: 7, weight: 2, dmg: 1.45, element: 'tide', radius: 7.5, ring: { speed: 11, maxR: 18, width: 1.5 } }),
      atk('sporeLob', 'rain', { range: [6, 30], windup: 0.9, active: 2.4, recover: 0.9, cd: 9, weight: 2, dmg: 1.1, element: 'bloom', count: 6, radius: 3.2, spreadR: 9, interval: 0.4 }),
      atk('tongue', 'beam', { range: [6, 20], windup: 0.9, active: 0.3, recover: 1.1, cd: 6, weight: 2, dmg: 1.4, element: 'tide', length: 20, width: 2.4, chain: 'chomp' }),
      atk('hatch', 'summon', { range: [0, 40], windup: 1.4, recover: 1.0, cd: 26, dmg: 0, element: 'bloom', call: 'Bramblemaw cracks the seed pods. Watch for puffcaps!', adds: [{ def: 'puffcap_popper', count: 2 }], max: 4 }),
      atk('thrash', 'spin', { range: [0, 9], windup: 1.0, active: 2.6, recover: 1.8, cd: 14, weight: 1, dmg: 0.6, element: 'bloom', radius: 7, ticks: 4, moveSpeed: 4 }),
      atk('rootwall', 'nova', { range: [0, 40], windup: 1.2, recover: 1.2, cd: 16, weight: 1, dmg: 1.0, element: 'bloom', rings: 2, interval: 0.9, speed: 10, maxR: 24, width: 1.5 }),
      // the last resort (worldboss/drama.js): one great breath, then one bite. Hurting it enough or parrying the bite tips it over
      atk('lastgulp', 'melee', { range: [0, 24], windup: 3.2, active: 0.2, recover: 2.2, cd: 24, weight: 5, dmg: 2.6, element: 'tide', arc: 2.4, reach: 8.5, last: { focus: 0.018, draw: 3.4, open: 3.6, by: 'Break its breath' } }),
      atk('fenchorus', 'summon', { range: [0, 55], windup: 1.35, recover: 0.85, cd: 30, dmg: 0, element: 'tide', call: 'A chorus answers from the fen!', adds: [{ def: 'tidewisp', count: 1 }, { def: 'sporekin_slinger', count: 1 }], max: 4 }),
    ],
    phases: [
      { at: 1.0, name: 'Lord of the Wallow', attacks: ['chomp', 'bellyflop', 'sporeLob', 'tongue'], speedMul: 1.0, intro: 4.2,
        line: 'The pond stands up. It turns out most of the pond was Bramblemaw.' },
      { at: 0.5, name: 'In Full Thorn', attacks: ['chomp', 'bellyflop', 'sporeLob', 'tongue', 'hatch', 'thrash', 'rootwall'], speedMul: 1.25, intro: 2.8,
        line: 'Thorns burst along its back. It looks, if anything, pleased.', shield: { element: 'bloom', hpFrac: 0.04 } },
      { at: 0.33, name: 'Nothing Left but Teeth', attacks: ['chomp', 'bellyflop', 'tongue', 'thrash', 'rootwall', 'lastgulp', 'fenchorus'], speedMul: 1.45, intro: 2.6,
        line: 'Two petals fall. Bramblemaw is breathing hard, and it has stopped playing.' },
    ],
    drops: [{ id: 'bramble_heart', chance: 1, min: 1, max: 1 }, { id: 'starsteel_ingot', chance: 1, min: 2, max: 3 }, { id: 'starsteel_ingot', chance: 1, min: 1, max: 2 },
            { id: 'insight_scroll', chance: 1, min: 1, max: 2 }, { id: 'relic:sprig_of_first_spring', chance: 0.5, min: 1, max: 1 }, { id: 'relic:tidewoven_band', chance: 0.5, min: 1, max: 1 }],
    starseeds: 30,
    model: { kind: 'bramblemaw', scale: 1.0, colors: { body: '#3f7a5a', belly: '#d8e6a8', bramble: '#256b3a', thorn: '#f7e6c8', flower: '#ff8fb0', eye: '#fff27a', mouth: '#c8405a' },
      notes: 'A house-sized toad-like marsh beast: wide grinning mouth, small eyes far apart, back overgrown with a briar thicket and one enormous pink flower that opens in phase 2. Stubby legs, heavy belly.' },
    desc: 'Older than the boardwalk and wider than the inn. Sleeps in the deepest wallow and wakes up hungry.',
  },
  noctyra: {
    id: 'noctyra', name: 'Noctyra', title: 'The Unlit Crown', tag: 'boss', ai: 'boss', boss: true, element: 'lumen',
    level: 28, hp: 5400, atk: 135, def: 90, poise: 500, speed: 4.4, turn: 3.2, radius: 1.6, height: 4.2, hover: 0.8,
    aggro: 40, leash: 44, xp: 3000, glint: [2000, 2400], resist: { lumen: 0.5 }, shield: null,
    arena: { x: 30, z: -34, r: 24, leash: 44 }, requires: { flag: 'crown_open' }, respawnDays: 2, music: 'boss_noctyra',
    attacks: [
      // phase 1 - "Eclipse" (Rime + Volt)
      atk('glaive', 'melee', { range: [0, 6], windup: 0.7, recover: 0.9, cd: 2.2, weight: 3, dmg: 1.2, element: 'rime', arc: 2.9, reach: 5.6 }),
      atk('blink', 'lunge', { range: [7, 22], windup: 0.6, active: 0.3, recover: 0.8, cd: 5, weight: 2, dmg: 1.5, element: 'volt', dist: 18, arc: 2.0, reach: 4.0 }),
      atk('shards', 'shoot', { range: [6, 30], windup: 0.8, recover: 0.9, cd: 5, weight: 2, dmg: 0.8, element: 'rime', count: 5, spread: 0.9, speed: 20, radius: 0.5, life: 2.2, burst: 2, interval: 0.35, visual: 'glassShard' }),
      atk('thunderfall', 'rain', { range: [0, 40], windup: 0.8, active: 2.4, recover: 0.8, cd: 10, weight: 2, dmg: 1.3, element: 'volt', count: 7, radius: 3.0, spreadR: 8, interval: 0.3 }),
      // phase 2 - "Ember of the Fallen"
      atk('sunwheel', 'beam', { range: [0, 30], windup: 1.3, active: 3.0, recover: 1.4, cd: 13, weight: 2, dmg: 1.5, element: 'ember', length: 30, width: 2.4, sweep: 4.2 }),
      atk('cinderRings', 'nova', { range: [0, 40], windup: 1.0, recover: 1.2, cd: 11, weight: 2, dmg: 1.2, element: 'ember', rings: 3, interval: 0.8, speed: 11, maxR: 30, width: 1.4 }),
      atk('meteor', 'lob', { range: [0, 40], windup: 1.0, recover: 1.0, cd: 8, weight: 2, dmg: 2.0, element: 'ember', flight: 1.4, aoe: 5.5, visual: 'meteor' }),
      atk('attendants', 'summon', { range: [0, 40], windup: 1.4, recover: 1.0, cd: 30, dmg: 0, element: 'ember', call: 'Noctyra calls her ember guard!', adds: [{ def: 'cinderkin_scrapper', count: 1 }, { def: 'cinderkin_slinger', count: 1 }], max: 4 }),
      // phase 3 - "The Unlit Star" (Lumen)
      atk('starfall', 'volley', { range: [0, 40], windup: 1.0, active: 2.4, recover: 1.2, cd: 9, weight: 3, dmg: 0.9, element: 'lumen', waves: 4, perWave: 14, speed: 9, radius: 0.5, life: 3.6, spin: 0.22, interval: 0.6, visual: 'starBolt' }),
      atk('hollowing', 'pull', { range: [0, 40], windup: 0.9, active: 2.2, recover: 1.6, cd: 16, weight: 2, dmg: 2.4, element: 'lumen', radius: 22, strength: 7, then: { radius: 8 } }),
      atk('crownbeam', 'beam', { range: [4, 34], windup: 0.9, active: 0.5, recover: 0.9, cd: 6, weight: 2, dmg: 1.9, element: 'lumen', length: 34, width: 3.0 }),
      // the last resort (worldboss/drama.js): she gathers what light she has left over her head and brings it down once
      atk('lastlight', 'melee', { range: [0, 26], windup: 3.4, active: 0.2, recover: 2.2, cd: 26, weight: 5, dmg: 2.4, element: 'lumen', arc: 2.2, reach: 8.5, last: { focus: 0.015, draw: 3, open: 3.6, by: 'Put out the star' } }),
      atk('starcourt', 'summon', { range: [0, 44], windup: 1.5, recover: 1, cd: 30, dmg: 0, element: 'lumen', call: 'The star court descends to defend Noctyra!', adds: [{ def: 'shellback_volt', count: 1 }, { def: 'driftwisp', count: 1 }], max: 4 }),
    ],
    phases: [
      { at: 1.0, name: 'Eclipse', element: 'rime', attacks: ['glaive', 'blink', 'shards', 'thunderfall'], speedMul: 1.0, intro: 5.0,
        line: 'NOCTYRA: Another lamplighter. You hold up a sky that is already gone.' },
      { at: 0.66, name: 'Ember of the Fallen', element: 'ember', attacks: ['glaive', 'blink', 'sunwheel', 'cinderRings', 'meteor', 'attendants'], speedMul: 1.15, intro: 3.2,
        line: 'NOCTYRA: I was the dawn here once. Let me show you what is left of it.', shield: { element: 'ember', hpFrac: 0.045 } },
      { at: 0.33, name: 'The Unlit Star', element: 'lumen', attacks: ['glaive', 'blink', 'thunderfall', 'cinderRings', 'starfall', 'hollowing', 'crownbeam', 'lastlight', 'starcourt'], speedMul: 1.3, intro: 3.4,
        line: 'NOCTYRA: Then come. See the Hollow from the inside.', shield: { element: 'lumen', hpFrac: 0.055 } },
    ],
    drops: [{ id: 'crown_fragment', chance: 1, min: 1, max: 2 }, { id: 'hollow_core', chance: 1, min: 2, max: 3 }, { id: 'hollow_core', chance: 1, min: 1, max: 1 },
            { id: 'insight_scroll', chance: 1, min: 2, max: 3 }, { id: 'relic:sigil_of_the_unblinking', chance: 0.4, min: 1, max: 1 }, { id: 'relic:hollow_star_fragment', chance: 0.4, min: 1, max: 1 }],
    starseeds: 80,
    model: { kind: 'noctyra', scale: 1.0, colors: { armor: '#1e1a3a', trim: '#ffe9a8', glass: '#c9b8ff', halo: '#ffffff', cloak: '#2a2460', cloakInner: '#6f5fd0', eye: '#ffe9a8', p2: '#ff8a3a', p3: '#ffffff' },
      notes: 'A tall, slender floating guardian in dark-glass armour with a long tattered star-map cloak, a broken half-ring halo for a crown and six blade-shaped glass shards hovering behind like wings. Faceless helm with one vertical slit of light. Wields a crescent glaive of light. Glow colour shifts per phase.' },
    desc: 'The guardian star that once sat in the Hollow. It fell with the temple, went dark, and has been waiting at the top ever since for someone to argue with.',
  },
};

/** Lookup for any enemy or boss definition by id. */
export function enemyDef(id) { return ENEMIES[id] || BOSSES[id] || null; }

// -----------------------------------------------------------------------------
// NPCS
// -----------------------------------------------------------------------------
// x,z absolute world position (y from terrain). yaw: facing (0 = +Z/south, PI = north).
// hero: uses HEROES[hero].model (story stand-ins for heroes not yet in the party).
// showWhen: condition (see core.checkCond) - NPC exists only while it holds (null = always).
// shop: SHOPS id. services: extra menu entries offered at the end of idle talk
//   ('cook' | 'forge' | 'loom' | 'commissions' | 'rest').
// talk: ordered list of { when, dialogue } for idle conversation - first whose `when` holds is used
//   (quest objectives and quest offers targeting this NPC take priority, see CONTRACT quests.js).
// barks: one-liners shown as a small speech bubble when the hero walks past.
export const NPCS = {
  elder_wick: {
    id: 'elder_wick', name: 'Apu', title: 'Village Elder · Keeper of the Skyloom', x: -20.6, z: 278.4, yaw: 0.1, showWhen: null,
    model: { height: 1.42, headScale: 1.2, build: 'small', skin: '#f0d0b0',
      hair: { color: '#f4f0ff', shade: '#c9c0e0', style: 'bun', length: 0.4 }, eyes: { color: '#8a6fd0', style: 'sleepy', brow: 'soft' }, mouth: 'smile',
      outfit: { style: 'robe', top: '#6f5fd0', trim: '#ffd84a', bottom: '#4a3f8a', boots: '#3a3048', gloves: '#f0d0b0', accent: '#ffe9a8', cape: { color: '#4a3f8a', inner: '#ffd84a', length: 0.8 } },
      extras: ['lantern', 'glasses'], weapon: null },
    talk: [
      { when: { questDone: 'mq6' }, dialogue: 'wick_idle_epilogue' },
      { when: null, dialogue: 'wick_idle' },
    ],
    services: ['loom'],
    barks: ['My best friend Yi brings me purple irises. I save the prettiest one for her.', 'The sky looks a touch steadier today.', 'Have you eaten? You look like you have not eaten.'],
  },
  doctor: {
    id: 'doctor', name: 'Dr. Jichen', title: 'Village Doctor', x: -25.5, z: 302.4, yaw: 0.65, showWhen: null, shop: 'doctor',
    model: { height: 1.64, headScale: 1.04, build: 'slim', skin: '#cc926c',
      hair: { color: '#43364a', shade: '#271d32', style: 'bun', length: 0.38 }, eyes: { color: '#386e66', style: 'round', brow: 'arched' }, mouth: 'smile',
      outfit: { style: 'coat', top: '#fcf7eb', trim: '#11857e', bottom: '#364560', boots: '#59403a', gloves: '#e6f9f3', accent: '#dd5667' },
      extras: ['glasses'], weapon: null },
    talk: [{ when: null, dialogue: 'doctor_idle' }], services: ['cook'],
    barks: ['Free checkups, even for monsters!', 'Three sunberries and one puff spore make two draughts.'],
  },
  pella: {
    id: 'pella', name: 'Pella Marrowby', title: 'Cook, The Simmering Kettle', x: -28.6, z: 302.4, yaw: 1.3, showWhen: null, shop: 'pella',
    model: { height: 1.55, headScale: 1.08, build: 'round', skin: '#e8b890',
      hair: { color: '#c8562e', shade: '#8a361e', style: 'curly', length: 0.5 }, eyes: { color: '#5a8a3a', style: 'round', brow: 'arched' }, mouth: 'grin',
      outfit: { style: 'apron', top: '#3f9ad9', trim: '#fff6e6', bottom: '#6b4a3a', boots: '#5a3f2a', gloves: '#e8b890', accent: '#ffd84a', skirt: true },
      extras: ['apron', 'cap'], weapon: null },
    talk: [{ when: null, dialogue: 'pella_idle' }],
    services: ['cook'],
    barks: ['Stew is on!', 'Somebody has been at my sunberries again.', 'Wardens eat free. Wardens also wash up.'],
  },
  brannoc: {
    id: 'brannoc', name: 'Jo', title: 'Smith, Jojo\'s Flint', x: -11, z: 288, yaw: -1.2, showWhen: null, shop: 'brannoc',
    model: { height: 1.78, headScale: 0.98, build: 'sturdy', skin: '#c89a70',
      hair: { color: '#3a3a48', shade: '#22222e', style: 'short', length: 0.2 }, eyes: { color: '#6a5a4a', style: 'sharp', brow: 'stern' }, mouth: 'neutral',
      outfit: { style: 'vest', top: '#5a5a6e', trim: '#d9603f', bottom: '#3a3a48', boots: '#2a2a34', gloves: '#6b4a3a', accent: '#ff8a3a' },
      extras: ['beard', 'apron'], weapon: null },
    talk: [{ when: null, dialogue: 'brannoc_idle' }],
    services: ['forge'],
    barks: ['Fresh bread at noon. Follow your nose!', 'The daughter is the sign-painter. I just hit things.', 'Bring ore. I am not made of ore.'],
  },
  orrin: {
    id: 'orrin', name: 'Orrin Dabble', title: 'Stargazer of the Starwell', x: 8.4, z: 324.6, yaw: -2.2, showWhen: null, shop: 'orrin',
    model: { height: 1.70, headScale: 1.05, build: 'slim', skin: '#f6dcc0',
      hair: { color: '#2a3f7a', shade: '#1a2850', style: 'long', length: 0.9 }, eyes: { color: '#ffd84a', style: 'wide', brow: 'arched' }, mouth: 'open',
      outfit: { style: 'robe', top: '#2a2460', trim: '#ffe9a8', bottom: '#1e1a3a', boots: '#1e1a3a', gloves: '#2a2460', accent: '#c9b8ff', cape: { color: '#1e1a3a', inner: '#6f5fd0', length: 0.9 } },
      extras: ['wideHat', 'starPin'], weapon: null },
    talk: [{ when: null, dialogue: 'orrin_idle' }],
    services: [],
    barks: ['Seventeen new stars last night! Or one very fast one.', 'Do not lick the Starwell. Again.', 'The Hollow is exactly as big as yesterday. Good, good.'],
  },
  juno: {
    id: 'juno', name: 'Juno Tallow', title: 'Lampmoth Wrangler (Age 8)', x: -23.6, z: 314.6, yaw: 1.5, showWhen: null,
    model: { height: 1.12, headScale: 1.32, build: 'small', skin: '#ffe0c4',
      hair: { color: '#ffd84a', shade: '#d0a030', style: 'ponytail', ahoge: true, length: 0.4 }, eyes: { color: '#3f9ad9', style: 'wide', brow: 'arched' }, mouth: 'open',
      outfit: { style: 'tunic', top: '#ff8fb0', trim: '#fff6e6', bottom: '#5a6ab0', boots: '#8a5a3c', gloves: '#ffe0c4', accent: '#ffd84a', skirt: true },
      extras: ['bow', 'satchel'], weapon: null },
    talk: [
      { when: { questDone: 'sq_moths' }, dialogue: 'juno_idle_done' },
      { when: null, dialogue: 'juno_idle' },
    ],
    services: [],
    barks: ['Biscuit says hi!', 'I am going to be a Warden. I already have the running.', 'Do you know how many moths is too many moths? Trick question.'],
  },
  ilse: {
    id: 'ilse', name: 'Captain Ilse Verrow', title: 'Captain of the Lantern Wardens', x: -18, z: 345, yaw: 3.0, showWhen: null,
    model: { height: 1.76, headScale: 1.0, build: 'tall', skin: '#d8a880',
      hair: { color: '#8a8aa0', shade: '#5a5a70', style: 'ponytail', length: 0.6 }, eyes: { color: '#d9603f', style: 'sharp', brow: 'stern' }, mouth: 'neutral',
      outfit: { style: 'armor', top: '#d9603f', trim: '#ffd84a', bottom: '#3a3a52', boots: '#2a2a3a', gloves: '#3a3a52', accent: '#fff1d6', cape: { color: '#d9603f', inner: '#fff1d6', length: 0.6 } },
      extras: ['pauldron', 'eyepatch'], weapon: null },
    talk: [{ when: null, dialogue: 'ilse_idle' }],
    services: ['commissions'],
    barks: ['Patrol in pairs.', 'Report anything that glows and should not.', 'Stand up straight, Embergale.'],
  },
  fenwick: {
    id: 'fenwick', name: 'Fenwick', title: 'Optimistic Angler', x: -108, z: 214, yaw: -1.6, showWhen: null,
    model: { height: 1.62, headScale: 1.05, build: 'round', skin: '#e0b088',
      hair: { color: '#b8b4ac', shade: '#8a867e', style: 'bald', length: 0 }, eyes: { color: '#4a6a8a', style: 'sleepy', brow: 'soft' }, mouth: 'smile',
      outfit: { style: 'vest', top: '#8fae96', trim: '#f3e2ae', bottom: '#5a6a52', boots: '#3a4a3a', gloves: '#e0b088', accent: '#d9603f' },
      extras: ['wideHat', 'moustache', 'pipe'], weapon: null },
    talk: [
      { when: { questDone: 'sq_float' }, dialogue: 'fenwick_idle_done' },
      { when: null, dialogue: 'fenwick_idle' },
    ],
    services: [],
    barks: ['Any minute now.', 'They are biting somewhere, I am sure of it.', 'Shh. You will scare the... well. You would, if there were any.'],
  },
  brindle: {
    id: 'brindle', name: 'Gen', title: 'Travelling Merchant (and Mr. Brianton)', x: 31, z: 304.2, yaw: 3.14, showWhen: null, shop: 'brindle',
    model: { height: 1.50, headScale: 1.12, build: 'small', skin: '#c89070',
      hair: { color: '#3fb8b0', shade: '#2a8a84', style: 'bob', length: 0.45 }, eyes: { color: '#ffb020', style: 'sharp', brow: 'arched' }, mouth: 'cat',
      outfit: { style: 'coat', top: '#e0a03a', trim: '#3fb8b0', bottom: '#6b4a3a', boots: '#4a3028', gloves: '#3fb8b0', accent: '#fff1d6', scarf: { color: '#3fb8b0', tail: 0.5 } },
      extras: ['wideHat', 'backpack'], weapon: null },
    pet: { kind: 'packSnail', name: 'Mr. Brianton', dx: -2.6, dz: 0.4 }, // world-space offset; quests.js asks world.makeProp('packSnail')
    talk: [{ when: null, dialogue: 'brindle_idle' }],
    services: [],
    barks: ['Fine goods! Slightly singed!', 'Mr. Brianton sets the prices. I only apologise for them.', 'No refunds. He is very firm about that.'],
  },
  hesper: {
    id: 'hesper', name: 'Old Hesper', title: 'Hermit of the Foothold', x: -108, z: -218, yaw: 0.4, showWhen: null, shop: 'hesper',
    model: { height: 1.52, headScale: 1.1, build: 'small', skin: '#d8b8a0',
      hair: { color: '#e9fbff', shade: '#a8c8dc', style: 'long', length: 1.0 }, eyes: { color: '#5fb8f0', style: 'sleepy', brow: 'flat' }, mouth: 'neutral',
      outfit: { style: 'coat', top: '#5a7ab0', trim: '#e9fbff', bottom: '#3a4a7a', boots: '#2a3050', gloves: '#e9fbff', accent: '#ffd27a', scarf: { color: '#e9fbff', tail: 0.7 } },
      extras: ['hood', 'beard', 'lantern'], weapon: null },
    talk: [{ when: null, dialogue: 'hesper_idle' }],
    services: ['rest'],
    barks: ['Kettle is hot.', 'The mountain is listening. Speak kindly.', 'Close the flap, you are letting the quiet out.'],
  },
  rachel: RACHEL,                       // rachel/who.js
  // --- heroes as NPCs before they join
  niv_npc: {
    id: 'niv_npc', name: 'Niv', title: 'Cartographer', x: 98, z: 198, yaw: 2.6, hero: 'niv',
    showWhen: [{ questActive: 'mq1' }, { notFlag: 'niv_joined' }],
    talk: [{ when: null, dialogue: 'niv_wait' }], services: [], barks: [],
  },
  tock_npc: {
    id: 'tock_npc', name: 'Tock', title: 'Stormwright', x: -360, z: -20, yaw: 1.2, hero: 'tock',
    showWhen: [{ notFlag: 'tock_joined' }],
    talk: [{ when: null, dialogue: 'tock_wait' }], services: [], barks: ['No, no, the OTHER left-handed sprocket.', 'It was right here. It was RIGHT here.'],
  },
  maren_npc: {
    id: 'maren_npc', name: 'Maren', title: 'Hedge-Warden', x: 252, z: 244, yaw: -1.2, hero: 'maren',
    showWhen: [{ notFlag: 'maren_joined' }],
    talk: [{ when: null, dialogue: 'maren_wait' }], services: [], barks: ['Careful where you step. That one is a herb. That one is also a herb.'],
  },
};

// -----------------------------------------------------------------------------
// DIALOGUES
// -----------------------------------------------------------------------------
// { lines: [[speakerId, text], ...], choices?: [{ text, goto?, actions?, when? }], actions?: [...], next?: dialogueId }
//   speakerId: an NPCS id, a HEROES id, or 'narrator'.
//   After the last line: if `choices` -> show them (a choice may `goto` another dialogue and/or run actions),
//   else run `actions`, then continue with `next` if set, else close.
// actions (run by quests.js): ['startQuest', questId] (ignores `requires`) ['flag', name] ['give', ref, n]
//   ['take', itemId, n] (removes up to n, never fails)
//   ['glint', n] ['starseeds', n] ['unlockHero', heroId] ['teach', recipeId] ['healParty']
//   ['openShop', shopId] ['openMenu', 'cooking'|'forge'|'loom'|'commissions'] ['setTime', hour]
//   ref = item id, or 'weapon:<id>' / 'relic:<id>'.
const D = {};

// ---- idle / services --------------------------------------------------------
D.wick_idle = { lines: [
  ['elder_wick', "The Skyloom weaves what the Hollow drops. Bring me shards, dear, and I shall weave you a second wind."],
], choices: [
  { text: 'Offer Hollow Shards', actions: [['openMenu', 'loom']] },
  { text: 'What is the Hollow, exactly?', goto: 'wick_lore' },
  { text: 'I should go.' },
] };
D.wick_lore = { lines: [
  ['elder_wick', "Look up. See the patch with no stars, like a pane knocked out of a window? That is the Hollow."],
  ['elder_wick', "Long ago the sky over World cracked and a piece of it fell, temple and all. The Waydwamps were raised to prop up what was left."],
  ['elder_wick', "So we keep them lit. It is not a glamorous job. It is only the one keeping the roof on."],
] };
D.wick_idle_epilogue = { lines: [
  ['elder_wick', "Three new stars in the Hollow last night. Orrin fainted twice. It is mending, dear. Slowly, the way good things do."],
], choices: [
  { text: 'Offer Hollow Shards', actions: [['openMenu', 'loom']] },
  { text: 'Just checking on you.' },
] };
D.doctor_idle = { lines: [
  ['doctor', 'Healing here is free. For the road, buy a bottle or bring three sunberries and a puff spore to the pot. That makes two Dewpetal Draughts.'],
], choices: [
  { text: 'Heal me for free', actions: [['healParty']] },
  { text: 'Buy healing potions', actions: [['openShop', 'doctor']] },
  { text: 'Brew at the village cookpot', actions: [['openMenu', 'cooking']] },
  { text: 'See you later.' },
] };
D.pella_idle = { lines: [
  ['pella', "Sit, sit! Or stand, if you are in a hurry, but stand near the pot. What will it be?"],
], choices: [
  { text: 'Browse the Kettle', actions: [['openShop', 'pella']] },
  { text: 'Use the cookpot', actions: [['openMenu', 'cooking']] },
  { text: 'Nothing, thanks.' },
] };
D.brannoc_idle = { lines: [
  ['brannoc', "I like to bake on the side. Try a cinnamon roll while I sharpen that blade. Same trick with both — get the heat just right."],
], choices: [
  { text: 'Browse the forge', actions: [['openShop', 'brannoc']] },
  { text: 'Forge equipment', actions: [['openMenu', 'forge']] },
  { text: 'Later.' },
] };
D.orrin_idle = { lines: [
  ['orrin', "Ah! A fellow looker-upper! The Starwell is humming tonight. Or today. It hums constantly, I have stopped keeping track."],
], choices: [
  { text: 'Browse Starwell Sundries', actions: [['openShop', 'orrin']] },
  { text: 'What are Starseeds for?', goto: 'orrin_explain' },
  { text: 'Goodbye, Orrin.' },
] };
D.orrin_explain = { lines: [
  ['orrin', "Starseeds are bits of starlight that fell through the Hollow. The well used to swallow them. Now it just hums, which is cheaper."],
  ['orrin', "The Creator takes them instead. A new look, a weapon shape of your own, a flourish for your swing. You see it first and pay only if you keep it."],
  ['orrin', "What they never buy is strength. That comes out of the forge, from ore and beast and boss. Jo will tell you so, at length."],
  ['orrin', "You only find Starseeds out there, mind. Chests, deeds, favours. Nobody sells them. Believe me, I asked."],
] };
D.juno_idle = { lines: [
  ['juno', "Biscuit is my lampmoth. She is the best lampmoth. She is also currently the ONLY lampmoth, which is a whole other problem."],
] };
D.juno_idle_done = { lines: [
  ['juno', "Biscuit, Crumb, Dumpling and Sir Flaps are all home! I am training them to carry letters. So far they carry mostly my sandwich."],
] };
D.ilse_idle = { lines: [
  ['ilse', "Warden. The board has postings. Clear them and the village sleeps easier, which means I sleep at all."],
], choices: [
  { text: 'Check the Warden Board', actions: [['openMenu', 'commissions']] },
  { text: 'Any advice, Captain?', goto: 'ilse_advice' },
  { text: 'As you were.' },
] };
D.ilse_advice = { lines: [
  ['ilse', "Shells break to the right element. Fire on ice, storm on water. Hit a shield with its own kind and you are just polishing it."],
  ['ilse', "And mix your elements. One Warden lights the fuse, the next one is the spark. That is what a patrol is FOR."],
  ['ilse', "Also: glide. Embergale, you have a Windkite. I have watched you jog down a cliff."],
] };
D.fenwick_idle = { lines: [
  ['fenwick', "Mirror Lake. Finest fishing on the island. I have been here eleven years and I can feel my first one coming."],
] };
D.fenwick_idle_done = { lines: [
  ['fenwick', "With the old float back I can feel it, young'un. This is the year. Silverfin hug the reedy banks, if you fancy trying yourself."],
] };
D.brindle_idle = { lines: [
  ['brindle', "Welcome, welcome, to the only shop outside the east gate and therefore the best! Mr. Brianton, show the customer your shell."],
  ['narrator', "The enormous snail does nothing, with dignity."],
], choices: [
  { text: 'Browse the Emporium', actions: [['openShop', 'brindle']] },
  { text: 'Not today.' },
] };
D.hesper_idle = { lines: [
  ['hesper', "Mm. Climbers. Sit by the kettle. The mountain will still be there in ten minutes; it is very reliable that way."],
], choices: [
  { text: "Browse Hesper's kettle", actions: [['openShop', 'hesper']] },
  { text: 'Rest by the fire (heal party)', actions: [['healParty']] },
  { text: 'Wait until morning', actions: [['setTime', 7], ['healParty']] },
  { text: 'Thank you, no.' },
] };
D.niv_wait = { lines: [['niv', "The dwamp, Warden. Then conversation."]] };
D.tock_wait = { lines: [['tock', "If you see a small furious raincloud on a stick, that is mine, and I would like it back."]] };
D.maren_wait = { lines: [['maren', "Mind the boardwalk. The third plank is more of a suggestion."]] };

// ---- MQ1: A Lantern for the Road ---------------------------------------------
D.mq1_intro = { lines: [
  ['elder_wick', "There you are, Sorrel. Late, out of breath, and with jam on your collar. A Warden in every respect."],
  ['sorrel', "I ran the whole way! Mostly! There was a very interesting beetle."],
  ['elder_wick', "The Waydwamp on Windmill Rise went dark in the night. That is the third this month. The sky does not hold itself up, dear."],
  ['sorrel', "I can light it! I am extremely good at lighting things. Sometimes on purpose!"],
  ['elder_wick', "Hm. Take this. It was mine, when my knees were on speaking terms with me."],
  ['narrator', "Elder Apu hands over a folded Windkite. It smells of beeswax and old adventures."],
  ['elder_wick', "Jump, then hold on. It will do the rest. Follow the north road to the windmill, and Sorrel: LOOK before you leap."],
  ['sorrel', "Look, then leap. Got it. Definitely in that order."],
], actions: [['give', 'windkite', 1], ['flag', 'windkite']] };
D.mq1_niv = { lines: [
  ['niv', "Stop. You are standing on my baseline. I had this whole hill measured before THEY arrived."],
  ['sorrel', "They?"],
  ['niv', "Gloomkin. Four, possibly five; they will not hold still to be counted. They unscrewed the dwamp and are drinking the oil."],
  ['sorrel', "I am Sorrel! Lantern Warden! I am here about the dwamp!"],
  ['niv', "Nivienne Frostmere. Cartographer. I am here about my tripod, which one of them is wearing as a hat."],
  ['niv', "You hit the near ones. I will discourage the far ones. Try not to stand in front of my arrows; it ruins the trajectory."],
  ['narrator', "Niv will see this through with you. Mix elements with the environment or your friends to trigger reactions."],
], actions: [['unlockHero', 'niv'], ['flag', 'niv_joined']] };
D.mq1_end = { lines: [
  ['elder_wick', "I saw it flare up from the porch. Well lit, Sorrel. And you have brought a guest."],
  ['niv', "Nivienne. Your Warden trampled a week of survey flags. I am staying until he has helped me replace them."],
  ['sorrel', "She shoots SNOW, Elder! And when my fire hits her frost everything goes FWOOM!"],
  ['elder_wick', "Thawburst, we used to call that. Good. You will want every trick. That dwamp did not go out by itself, and neither did the other two."],
  ['elder_wick', "The Gloomkin are being bold because something has them stirred up. Something at the top of the island, I think."],
  ['elder_wick', "I know a boy who can tell us for certain. Lives on a bluff in the Pinecrown, where we asked him to. Tobiah Quillfeather. Bring him a kind word and stand well back."],
], actions: [] };

// ---- MQ2: The Tinker on the Bluff --------------------------------------------
D.mq2_tock = { lines: [
  ['tock', "Don't touch that! Or that. That one is fine. Actually no, that one is the worst one."],
  ['sorrel', "Are you Tobiah? Elder Apu sent us! Something is putting the Waydwamps out!"],
  ['tock', "It is TOCK, and I know. I measured it. The whole sky is sagging toward the Crown like a wet tent. I had the proof right here on my Stormbrolly."],
  ['niv', "Had."],
  ['tock', "Gloomkin took it! Marched off down to the Gate camp with my life's work held over their heads like a parade."],
  ['tock', "And they snuffed the shrine that powers my Waydwamp on the way out, purely to be rude."],
  ['sorrel', "We will get your umbrella back!"],
  ['tock', "Storm. Brolly. It is a precision instrument that happens to be umbrella-shaped."],
] };
D.mq2_shrine = { lines: [
  ['tock', "My Stormbrolly! Oh, you beautiful sulky thing, did they shake you? They shook you."],
  ['tock', "Right. The shrine just uphill. Three stone braziers; they like fire and they like it in a hurry. Light all three and the dwamp wakes up."],
  ['niv', "Sorrel. This is the single task you are suited for."],
  ['sorrel', "I KNOW! I am so excited!"],
], actions: [['give', 'stormbrolly', 1]] };
D.mq2_end = { lines: [
  ['tock', "There. Dwamp is lit, brolly is home, and my readings are... oh. Oh, that is worse than I thought."],
  ['tock', "It is not sagging. It is being PULLED. Something up on the Hollow Crown is reeling the sky in like a fish."],
  ['niv', "The Crown is sealed. It has been sealed since before the maps."],
  ['tock', "Then we unseal it! I am coming. Somebody has to carry the instruments, and it is going to be you two, but I shall supervise."],
  ['narrator', "Tock is coming along. His Stormbrolly keeps zapping foes even after he steps back: start a reaction, then switch."],
  ['sorrel', "First we tell the Elder. Then... Maren! Maren knows the old paths. She will be down in the Glimmerfen with her herbs."],
], actions: [['unlockHero', 'tock'], ['flag', 'tock_joined']] };

// ---- MQ3: Roots in the Glimmerfen --------------------------------------------
D.mq3_maren = { lines: [
  ['maren', "Sorrel. You have grown. Sideways, mostly; you are still very short."],
  ['sorrel', "Maren! We need you! The sky is being reeled in like a fish!"],
  ['maren', "Mm. That does sound urgent. But so is this."],
  ['maren', "Two of my gatherers took a Lurker's spit yesterday. They will mend, but I need Glowcaps for the posy, and the patch is past a Shellback that has decided the road is its."],
  ['tock', "Tidal shell? Ha! Water and lightning are old friends. Point me at it."],
  ['maren', "Three Glowcaps first, please. The teal ones. Then the Shellback. People before monsters; that is the order."],
] };
D.mq3_end = { lines: [
  ['maren', "That will do nicely. They will be on their feet by supper."],
  ['narrator', "Maren ties the Glowcaps into a neat posy and hands it to a waiting gatherer."],
  ['maren', "Now. The Hollow Crown. There is a causeway on the south face and a gate at the top that wants two keys. We called them the Crown Sigils."],
  ['niv', "You know where they are."],
  ['maren', "One sleeps in Forge Hollow, in the Cinderscar, with something glass standing over it. The other is on the Quiet Summit of Halcyon, where it is very cold and nobody talks."],
  ['maren', "I will come. Somebody ought to keep you three watered."],
  ['narrator', "Maren comes too. Her ward shields whoever is fighting, and Bloom mends as readily as it tangles."],
], actions: [['take', 'glowcap', 3], ['unlockHero', 'maren'], ['flag', 'maren_joined']] };

// ---- MQ4: Cinders and Keys ----------------------------------------------------
D.mq4_intro = { lines: [
  ['elder_wick', "All four of you, and nobody on fire. I am so proud. Maren has told you about the Sigils, then."],
  ['sorrel', "Forge Hollow and the Quiet Summit! We are going to both!"],
  ['elder_wick', "Cinders first. The road east past the Rim is open. A peddler called Gen keeps a stall by our east gate. Buy something before you go; the snail remembers who does not."],
  ['elder_wick', "The thing in the Hollow is a Glasswright. They were made to guard, and they are very thorough. Watch its arms, dear. When it draws back, move."],
] };
D.mq4_end = { lines: [
  ['narrator', "The Glasswright folds in on itself with a sound like a window sighing. Among the cooling panes lies a warm stone disc."],
  ['tock', "The Sigil of Cinders! Do not lick it. I say this to everyone about everything."],
  ['maren', "One key. The other is a long way up. Hesper keeps a kettle at the Foothold; he will know if the summit is passable."],
  ['niv', "It is passable. I mapped it. I simply did not enjoy it."],
], actions: [['give', 'crown_sigil_ember', 1]] };

// ---- MQ5: The Quiet Summit ----------------------------------------------------
D.mq5_hesper = { lines: [
  ['hesper', "Four of you. Loud ones. The mountain heard you from the treeline."],
  ['sorrel', "Sorry! We need the Crown Sigil from the summit! It is for the sky!"],
  ['hesper', "Mm. It is up there. In the shrine. The shrine likes its pillars rung in order, the way they light up. Rush it and it sulks."],
  ['hesper', "Climb where the rock is rough. Rest on the ledges. When your breath runs out the mountain does not wait, it just lets go of you."],
  ['hesper', "There is an updraft past the second ridge, if you have a kite. Tea first. No one climbs Halcyon on an empty cup."],
], actions: [['give', 'frostmint_sorbet', 2], ['healParty']] };
D.mq5_end = { lines: [
  ['narrator', "The last pillar rings. The note hangs in the air for a long time, and when it fades there is a cold stone disc in the snow."],
  ['niv', "The Sigil of Silence. It is exactly where the old survey said. I would like that noted."],
  ['sorrel', "Noted! Two keys! We can open the Crown!"],
  ['maren', "Home first. Apu will want to see you before you go up, and so will Pella's stew."],
], actions: [['give', 'crown_sigil_frost', 1]] };

// ---- MQ6: The Unlit Crown -----------------------------------------------------
D.mq6_intro = { lines: [
  ['elder_wick', "Both Sigils. Well. I had hoped it would be someone taller, but I am glad it is you."],
  ['elder_wick', "What sits on the Crown was a star, once. The one that used to fill the Hollow. It fell with the temple and it has been dark and alone up there ever since."],
  ['elder_wick', "I think it is pulling the sky down the way a child pulls a blanket. Not out of spite. Because it is cold."],
  ['sorrel', "Then we light it! That is the whole job!"],
  ['elder_wick', "...Yes. Yes, I suppose it is. Take this, all of you. Eat before the gate, not after."],
], actions: [['give', 'lanternrest_feast', 1], ['give', 'lantern_cake', 2], ['healParty']] };
D.mq6_gate = { lines: [
  ['narrator', "The two Sigils settle into the gate, one warm, one cold. Stone that has not moved in an age decides, grudgingly, to move."],
  ['tock', "The pull is coming from dead ahead. My needles are all pointing the same way, which has never happened before and I do not care for it."],
  ['maren', "Stay close. Trade places often. Nobody stands alone up here."],
], actions: [['take', 'crown_sigil_ember', 1], ['take', 'crown_sigil_frost', 1], ['flag', 'crown_open']] };
D.mq6_victory = { lines: [
  ['narrator', "Noctyra kneels. The dark glass is cracked through, and behind the cracks something very small is glowing."],
  ['noctyra', "...Warm. I had forgotten. You carry it around with you. All of you. How careless."],
  ['sorrel', "We could carry you too. Down to the village. There is a loom that mends sky."],
  ['noctyra', "I do not go down, lamplighter. But I could, I think, go up again. A little way. If someone kept a dwamp lit to steer by."],
  ['sorrel', "That is LITERALLY my job!"],
  ['narrator', "The broken halo rises, turning slowly, and settles into the Hollow like a coin into a palm. For the first time in an age there is a star in the gap."],
], actions: [['flag', 'star_relit']] };
D.mq6_end = { lines: [
  ['elder_wick', "I watched it go up. The whole village did. Orrin is lying down in the square and refuses to stop pointing."],
  ['elder_wick', "One star does not mend a sky, mind. There are shards still to gather and dwamps that will need lighting again by Tuesday."],
  ['niv', "Then I will need to redraw the night charts. All of them."],
  ['tock', "And I need new needles. Mine have all fallen in love with that star."],
  ['maren', "And I need to sit down. Stew, I think."],
  ['sorrel', "And tomorrow we light the next one!"],
  ['elder_wick', "Tomorrow, dear. Tonight you look up."],
], actions: [['flag', 'epilogue'], ['healParty']] };

// ---- Side quests --------------------------------------------------------------
D.sq_cook_offer = { lines: [
  ['pella', "You! Warden! You have a hungry look and an empty satchel. That is a recipe for disaster, and I only stock recipes for stew."],
  ['pella', "Fetch me three Sunberries and a sheaf of Meadow Wheat from the Vale and I will show you how the pot works. A Warden who cannot cook is just a tourist with a sword."],
], choices: [
  { text: 'I will fetch them.', actions: [['startQuest', 'sq_cook']] },
  { text: 'Another time.' },
] };
D.sq_cook_teach = { lines: [
  ['pella', "Lovely. Now, the pot is right there. Sunberries in first, wheat to thicken, and DO NOT wander off. Go on, I am watching."],
] };
D.sq_cook_end = { lines: [
  ['pella', "Oh, that is not half bad! A bit enthusiastic with the berries, but who isn't."],
  ['pella', "Here, take my grandmother's brittle recipe. Honeycomb and bluepine nuts; you will find both up in the Pinecrown. Keeps your legs going on a long climb."],
], actions: [['teach', 'honey_pine_brittle']] };
D.sq_smith_offer = { lines: [
  ['brannoc', "That brand of yours. I can hear it from here. It sounds like a spoon."],
  ['brannoc', "Bring me four lumps of Skyiron. Gloomkin bosses hoard it, and there are veins in the grey rock all over the island. Then I will show you what an edge is."],
], choices: [
  { text: 'Four ore. Understood.', actions: [['startQuest', 'sq_smith']] },
  { text: 'It is a very nice spoon.' },
] };
D.sq_smith_teach = { lines: [
  ['brannoc', "That is ore. Good. Now use the anvil: pick a weapon, feed it ore and Glint, and it levels. Do one. I will watch and wince."],
] };
D.sq_smith_end = { lines: [
  ['brannoc', "Hm. You did not ruin it. From me, that is a parade."],
  ['brannoc', "Take this. Made it for a Warden who never came back for it. It runs hot. You will get along."],
] };
D.sq_moths_offer = { lines: [
  ['juno', "EMERGENCY. Biscuit had babies and they all flew off after a firefly and now there are three lampmoths loose and they are VERY small and VERY brave."],
  ['juno', "They like lantern light! They will be somewhere around the village, sitting on something glowy. Please please please."],
], choices: [
  { text: 'On it, Wrangler Juno.', actions: [['startQuest', 'sq_moths']] },
  { text: 'Maybe later.' },
] };
D.sq_moths_end = { lines: [
  ['juno', "CRUMB! DUMPLING! SIR FLAPS! You are all grounded. That is a joke because you are moths."],
  ['juno', "Thank you thank you. Here, this is my lucky wick. And these fell out of the sky into my hat, so they are probably important."],
] };
D.sq_stars_offer = { lines: [
  ['orrin', "You there! Yes! You have the look of someone who walks into things because they are staring upward. Splendid. I need a field assistant."],
  ['orrin', "Hollow Shards. Little splinters of the missing sky, they float about humming. Collect five, give them to Apu's loom, then come and tell me what it wove so I can take notes."],
], choices: [
  { text: 'For science.', actions: [['startQuest', 'sq_stars']] },
  { text: 'I have dwamps to light.' },
] };
D.sq_stars_end = { lines: [
  ['orrin', "Marvellous! A whole thread of new sky, and a little crooked at the end. I have named it 'The Slightly Singed Courier'."],
  ['orrin', "Your wages, assistant. Starseeds for the Creator, and a starsteel ingot for Jo's forge. I shall be watching what you make, with a notebook."],
] };
D.sq_float_offer = { lines: [
  ['fenwick', "Ah, a Warden. Tragic news. My lucky float. The ladybird one. I lent it to a cousin fishing the Glimmerfen and a Lurker took it clean off the line."],
  ['fenwick', "He says there is a nest of them by the boardwalk, with all their shiny pickings heaped in the reeds. I would go myself, but, well. Teeth."],
], choices: [
  { text: 'I will find your float.', actions: [['startQuest', 'sq_float']] },
  { text: 'Sorry, Fenwick.' },
] };
D.sq_float_end = { lines: [
  ['fenwick', "There she is! Not a scratch on her. Eleven years, that float and I. Never caught a thing. Would not change a day of it."],
  ['fenwick', "Here, for your trouble. My cousin's broth recipe, and a few Silverfin he caught. Do not tell me how."],
], actions: [['take', 'lucky_float', 1], ['teach', 'silverfin_broth']] };
D.sq_tyrant_offer = { lines: [
  ['ilse', "Embergale. Thistlewood tells me the fen road is open, which leaves one problem, and it is the size of the inn."],
  ['ilse', "Bramblemaw. The Fen Tyrant. It has been eating the boardwalk a plank at a time. Its wallow is in the south-east of the Glimmerfen."],
  ['ilse', "Take everyone. Bring fire. Do not stand in front of the mouth, behind the tail, or anywhere it is about to sit."],
], choices: [
  { text: 'Consider it handled, Captain.', actions: [['startQuest', 'sq_tyrant']] },
  { text: 'I need to prepare first.' },
] };
D.sq_tyrant_end = { lines: [
  ['ilse', "You actually did it. I had the condolence letter half drafted."],
  ['ilse', "This halberd belonged to the last Warden who tried. She would want it carried by someone who finished the job. Dismissed. And well done."],
] };
D.sq_rounds_offer = { lines: [
  ['ilse', "New Wardens walk rounds. Three Gloomkin camps, any three, cleared out and their loot chest opened so I know you did not just wave at them."],
], choices: [
  { text: 'Yes, Captain.', actions: [['startQuest', 'sq_rounds']] },
  { text: 'Not yet, Captain.' },
] };
D.sq_rounds_end = { lines: [
  ['ilse', "Three camps. Adequate. Here is your seal; it means you are officially my problem now."],
] };
D.sq_snail_offer = { lines: [
  ['brindle', "A moment of your time! Mr. Brianton is off his food. He will eat only Emberroot, freshly dug, and I cannot leave the stall. He sulks if I leave the stall."],
  ['brindle', "Three roots! They grow by the lava cracks. I will make it worth your while. He will not thank you, but I will thank you on his behalf, at length."],
], choices: [
  { text: 'Three Emberroot for the snail.', actions: [['startQuest', 'sq_snail']] },
  { text: 'He looks fine to me.' },
] };
D.sq_snail_end = { lines: [
  ['narrator', "Mr. Brianton eats all three Emberroots in complete silence over the course of a full minute. Everyone watches."],
  ['brindle', "He is delighted. That was delight. Here: a seal from the long road, and my curry recipe. Mind the Ashpepper. He does not, but you should."],
], actions: [['take', 'emberroot', 3], ['teach', 'emberroot_curry']] };

Object.assign(D, RACHEL_TALK);
export const DIALOGUES = D;

/** Extra speakers that are not NPCS or HEROES. */
export const SPEAKERS = {
  narrator: { id: 'narrator', name: '', color: '#e0d8ff' },
  noctyra:  { id: 'noctyra', name: 'Noctyra', color: '#ffe9a8' },
};

// -----------------------------------------------------------------------------
// QUESTS
// -----------------------------------------------------------------------------
// { id, type:'main'|'side', name, giver, summary, requires (cond), offer (dialogue id, side quests), autoStart?, next?, steps, rewards }
//   autoStart: started automatically on a new game.  next: quest id started automatically the moment this one completes.
// step: { text, objectives:[obj], onComplete?: [actions], say?: dialogueId (auto-played, no NPC, when the step completes) }
//   A step completes when ALL its objectives are complete. Progress counters reset per step.
// objective types (quests.js tracks them; core.objectiveMarker gives the map marker):
//   { type:'talk', npc, dialogue }            done when that dialogue has been played to the end with that NPC
//   { type:'reach', x, z, r, label }          hero within r of the point
//   { type:'clearCamp', camp }                camp cleared (already-cleared camps count immediately)
//   { type:'clearCamps', count }              any `count` camp clears since the step began
//   { type:'kill', tag?|def?|elite?, count }  kills since the step began (tag = def.tag, def = def id, elite:true = any elite; none = any enemy)
//   { type:'boss', boss }                     boss defeated since the step began
//   { type:'collect', item, count }           inventory holds >= count (live; not consumed unless an action takes it)
//   { type:'activate', waypoint }             Waylamp lit (already lit counts)
//   { type:'shrine', shrine }                 shrine solved (already solved counts)
//   { type:'interact', target }               QUEST_OBJECTS id used
//   { type:'cook', recipe?, count }           dishes cooked since the step began
//   { type:'upgradeWeapon', count }           weapons forged since the step began (the id is kept for saves)
//   ('starcall' is retired: there is no wishing. Old quest progress on it is simply ignored.)
//   { type:'shards', count }                  total Hollow Shards ever collected >= count
//   { type:'loom', level }                    Skyloom level >= level
//   { type:'chests', count }                  chests opened since the step began
//   { type:'flag', flag }                     a quest flag is set (by a module, such as wood/)
// rewards: { xp (to every unlocked hero), glint, starseeds, items:[[ref,n]] }
export const QUEST_ORDER = ['mq1', 'mq2', 'mq3', 'mq4', 'mq5', 'mq6', 'sq_cook', 'sq_smith', 'sq_moths', 'sq_stars', 'sq_rounds', 'sq_float', 'sq_tyrant', 'sq_snail', 'sq_roof', 'sq_tiputini'];

export const QUESTS = {
  mq1: {
    id: 'mq1', type: 'main', chapter: 1, next: 'mq2', name: 'A Lantern for the Road', giver: 'elder_wick', requires: null, autoStart: true,
    summary: 'The Waydwamp on Windmill Rise has gone dark. A Warden lights dwamps. You are, as of last Tuesday, a Warden.',
    steps: [
      { text: 'Speak with Elder Apu outside the Warden Hall', objectives: [{ type: 'talk', npc: 'elder_wick', dialogue: 'mq1_intro' }] },
      { text: 'Follow the north road to Windmill Rise', objectives: [{ type: 'reach', x: 96, z: 196, r: 26, label: 'Windmill Rise' }] },
      { text: 'Talk to the mapmaker by the dark Waydwamp', objectives: [{ type: 'talk', npc: 'niv_npc', dialogue: 'mq1_niv' }] },
      { text: 'Drive the Gloomkin off Windmill Rise', objectives: [{ type: 'clearCamp', camp: 'c_meadow_1' }] },
      { text: 'Light the Windmill Rise Waydwamp', objectives: [{ type: 'activate', waypoint: 'wl_meadow' }] },
      { text: 'Report back to Elder Apu', objectives: [{ type: 'talk', npc: 'elder_wick', dialogue: 'mq1_end' }] },
    ],
    rewards: { glint: 400, starseeds: 40, items: [['wardens_flatbread', 3], ['skyiron_ore', 4]] },
  },
  mq2: {
    id: 'mq2', type: 'main', chapter: 2, next: 'mq3', name: 'The Tinker on the Bluff', giver: 'elder_wick', requires: { questDone: 'mq1' },
    summary: 'A young stormwright in the Pinecrown Highlands may know why the dwamps keep failing.',
    steps: [
      { text: "Travel west to Tinker's Bluff in the Pinecrown Highlands", objectives: [{ type: 'reach', x: -360, z: -20, r: 30, label: "Tinker's Bluff" }] },
      { text: 'Speak with Tock', objectives: [{ type: 'talk', npc: 'tock_npc', dialogue: 'mq2_tock' }] },
      { text: 'Recover the Stormbrolly from the Pinecrown Gate camp', objectives: [{ type: 'clearCamp', camp: 'c_ridge_1' }, { type: 'interact', target: 'brolly_crate' }], say: 'mq2_shrine' },
      { text: 'Relight the Shrine of Kindled Stone (strike each brazier with Ember)', objectives: [{ type: 'shrine', shrine: 'sh_ridge' }] },
      { text: "Light the Tinker's Bluff Waydwamp", objectives: [{ type: 'activate', waypoint: 'wl_highlands' }] },
      { text: 'Return to Tock', objectives: [{ type: 'talk', npc: 'tock_npc', dialogue: 'mq2_end' }] },
    ],
    rewards: { glint: 800, starseeds: 60, items: [['skyiron_ore', 6], ['skyiron_ore', 4], ['insight_scroll', 1]] },
  },
  mq3: {
    id: 'mq3', type: 'main', chapter: 3, next: 'mq4', name: 'Roots in the Glimmerfen', giver: 'tock_npc', requires: { questDone: 'mq2' },
    summary: 'Maren the Hedge-Warden knows the old way up the Hollow Crown. She is somewhere in the glowing marsh to the east.',
    steps: [
      { text: 'Find Maren at the Glimmerfen Boardwalk', objectives: [{ type: 'talk', npc: 'maren_npc', dialogue: 'mq3_maren' }] },
      { text: 'Gather 3 Glowcaps in the Glimmerfen', objectives: [{ type: 'collect', item: 'glowcap', count: 3 }] },
      { text: 'Break the Tidal Shellback holding the fen road (Volt and Bloom crack Tide shells)', objectives: [{ type: 'clearCamp', camp: 'c_fen_3' }] },
      { text: 'Return to Maren', objectives: [{ type: 'talk', npc: 'maren_npc', dialogue: 'mq3_end' }] },
    ],
    rewards: { glint: 1200, starseeds: 60, items: [['starsteel_ingot', 1], ['starsteel_ingot', 2], ['sunberry_stew', 2]] },
  },
  mq4: {
    id: 'mq4', type: 'main', chapter: 4, next: 'mq5', name: 'Cinders and Keys', giver: 'maren_npc', requires: { questDone: 'mq3' },
    summary: 'Two Crown Sigils open the gate of the Hollow Crown. The first lies in Forge Hollow, deep in the Cinderscar.',
    steps: [
      { text: 'Tell Elder Apu what you have learned', objectives: [{ type: 'talk', npc: 'elder_wick', dialogue: 'mq4_intro' }] },
      { text: 'Cross the Cinderscar to Forge Hollow', objectives: [{ type: 'reach', x: 372, z: -232, r: 34, label: 'Forge Hollow' }] },
      { text: 'Defeat the Ashen Glasswright', objectives: [{ type: 'clearCamp', camp: 'c_forge' }], say: 'mq4_end' },
    ],
    rewards: { glint: 1800, starseeds: 80, items: [['starsteel_ingot', 2], ['insight_scroll', 2], ['relic:emberheart_pendant', 1]] },
  },
  mq5: {
    id: 'mq5', type: 'main', chapter: 5, next: 'mq6', name: 'The Quiet Summit', giver: 'maren_npc', requires: { questDone: 'mq4' },
    summary: 'The second Sigil waits at the top of Mount Halcyon, in a shrine that dislikes being hurried.',
    steps: [
      { text: 'Speak with Old Hesper at the Halcyon Foothold', objectives: [{ type: 'talk', npc: 'hesper', dialogue: 'mq5_hesper' }] },
      { text: 'Climb to the Quiet Summit', objectives: [{ type: 'reach', x: -40, z: -360, r: 22, label: 'The Quiet Summit' }] },
      { text: 'Ring the pillars of the summit shrine in the order they light', objectives: [{ type: 'shrine', shrine: 'sh_summit' }], say: 'mq5_end' },
      { text: 'Light the Quiet Summit Waydwamp', objectives: [{ type: 'activate', waypoint: 'wl_summit' }] },
    ],
    rewards: { glint: 2400, starseeds: 80, items: [['starsteel_ingot', 3], ['insight_scroll', 2], ['relic:rimebell', 1]] },
  },
  mq6: {
    id: 'mq6', type: 'main', chapter: 6, name: 'The Unlit Crown', giver: 'elder_wick', requires: { questDone: 'mq5' },
    summary: 'Both Sigils in hand. Something at the top of the island is pulling the sky down, and it is time to ask it to stop.',
    steps: [
      { text: 'Show the Sigils to Elder Apu', objectives: [{ type: 'talk', npc: 'elder_wick', dialogue: 'mq6_intro' }] },
      { text: 'Climb the Crownfoot Causeway and open the Crown Gate', objectives: [{ type: 'interact', target: 'crown_gate' }], say: 'mq6_gate' },
      { text: 'Face Noctyra, the Unlit Crown', objectives: [{ type: 'boss', boss: 'noctyra' }], say: 'mq6_victory' },
      { text: 'Return to Elder Apu', objectives: [{ type: 'talk', npc: 'elder_wick', dialogue: 'mq6_end' }] },
    ],
    rewards: { glint: 6000, starseeds: 160, items: [['hollow_core', 2], ['relic:crown_sigil_replica', 1], ['phial_of_dawn', 2]] },
  },
  // ------------------------------------------------------------------ side quests
  sq_tiputini: {
    id:'sq_tiputini',type:'side',name:'A Flash Above the Crossing',giver:'puma_ines',offer:'puma_ines',
    summary:'Meet Inés at the Tiputini crossing in the Amazon Rainforest. Reconstruct a bird from three eyewitness accounts.',
    steps:[
      {text:'Follow three trails from Inés in any order',objectives:[
        {type:'flag',flag:'puma_gold',label:'Leo · 24 m north'},
        {type:'flag',flag:'puma_tail',label:'Paz · 24 m east'},
        {type:'flag',flag:'puma_beak',label:'Teo · 24 m west'}
      ]},
      {text:'Name the bird for Inés in red at the crossing',objectives:[
        {type:'flag',flag:'puma_identified',label:'Identify the bird'}
      ]}
    ],
    rewards:{}
  },
  sq_cook: {
    id: 'sq_cook', type: 'side', name: 'Soup for the Soul', giver: 'pella', requires: { flag: 'windkite' }, offer: 'sq_cook_offer',
    summary: 'Pella will teach you the cookpot, if you bring the groceries.',
    steps: [
      { text: 'Gather 3 Sunberries and 1 Meadow Wheat in Sunmeadow Vale', objectives: [{ type: 'collect', item: 'sunberry', count: 3 }, { type: 'collect', item: 'meadow_wheat', count: 1 }] },
      { text: 'Bring the ingredients to Pella', objectives: [{ type: 'talk', npc: 'pella', dialogue: 'sq_cook_teach' }] },
      { text: 'Cook Sunberry Stew at the cookpot', objectives: [{ type: 'cook', recipe: 'sunberry_stew', count: 1 }] },
      { text: 'Let Pella taste it', objectives: [{ type: 'talk', npc: 'pella', dialogue: 'sq_cook_end' }] },
    ],
    rewards: { glint: 300, starseeds: 20, items: [['wardens_flatbread', 4], ['honeycomb', 2], ['pine_nut', 4]] },
  },
  sq_smith: {
    id: 'sq_smith', type: 'side', name: 'Edge of Reason', giver: 'brannoc', requires: { flag: 'windkite' }, offer: 'sq_smith_offer',
    summary: 'Jo has opinions about your sword. Four lumps of Skyiron might change them.',
    steps: [
      { text: 'Collect 4 Skyiron Ore (grey ore veins, Gloomkin camp chests)', objectives: [{ type: 'collect', item: 'skyiron_ore', count: 4 }] },
      { text: 'Show the ore to Jo', objectives: [{ type: 'talk', npc: 'brannoc', dialogue: 'sq_smith_teach' }] },
      { text: 'Forge a weapon at the anvil', objectives: [{ type: 'upgradeWeapon', count: 1 }] },
      { text: 'Speak with Jo', objectives: [{ type: 'talk', npc: 'brannoc', dialogue: 'sq_smith_end' }] },
    ],
    rewards: { glint: 500, starseeds: 20, items: [['weapon:coalbiter', 1], ['skyiron_ore', 4]] },
  },
  sq_moths: {
    id: 'sq_moths', type: 'side', name: 'Biscuit and the Runaway Lampmoths', giver: 'juno', requires: { flag: 'windkite' }, offer: 'sq_moths_offer',
    summary: "Three baby lampmoths have escaped. They will be sitting on something that glows, somewhere around World.",
    steps: [
      { text: 'Find the three lampmoths around World', objectives: [{ type: 'interact', target: 'moth_crumb' }, { type: 'interact', target: 'moth_dumpling' }, { type: 'interact', target: 'moth_flaps' }] },
      { text: 'Return the lampmoths to Juno', objectives: [{ type: 'talk', npc: 'juno', dialogue: 'sq_moths_end' }] },
    ],
    rewards: { glint: 200, starseeds: 30, items: [['relic:lampwick_charm', 1]] },
  },
  sq_stars: {
    id: 'sq_stars', type: 'side', name: 'Counting on Stars', giver: 'orrin', requires: { flag: 'windkite' }, offer: 'sq_stars_offer',
    summary: 'Orrin needs a field assistant: collect Hollow Shards and feed the Skyloom while he takes notes.',
    steps: [
      { text: 'Collect 5 Hollow Shards', objectives: [{ type: 'shards', count: 5 }] },
      { text: 'Offer the shards at the Skyloom, in its open house by the square', objectives: [{ type: 'loom', level: 1 }] },
      { text: 'Report to Orrin', objectives: [{ type: 'talk', npc: 'orrin', dialogue: 'sq_stars_end' }] },
    ],
    rewards: { glint: 300, starseeds: 64, items: [['starsteel_ingot', 1]] },
  },
  sq_rounds: {
    id: 'sq_rounds', type: 'side', name: "Captain's Rounds", giver: 'ilse', requires: { questDone: 'mq1' }, offer: 'sq_rounds_offer',
    summary: 'Captain Verrow wants three enemy camps cleared, and proof.',
    steps: [
      { text: 'Clear 3 enemy camps and open 3 chests', objectives: [{ type: 'clearCamps', count: 3 }, { type: 'chests', count: 3 }] },
      { text: 'Report to Captain Verrow', objectives: [{ type: 'talk', npc: 'ilse', dialogue: 'sq_rounds_end' }] },
    ],
    rewards: { glint: 800, starseeds: 30, items: [['relic:wardens_seal', 1], ['skyiron_ore', 4]] },
  },
  sq_float: {
    id: 'sq_float', type: 'side', name: 'The One That Got Away', giver: 'fenwick', requires: { questDone: 'mq2' }, offer: 'sq_float_offer',
    summary: "A Mire Lurker made off with Fenwick's lucky float. The nest is near the Glimmerfen Boardwalk.",
    steps: [
      { text: 'Clear the Lurker nest near the Glimmerfen Boardwalk', objectives: [{ type: 'clearCamp', camp: 'c_fen_1' }] },
      { text: 'Search the reed pile for the float', objectives: [{ type: 'interact', target: 'float_reeds' }], onComplete: [['give', 'lucky_float', 1]] },
      { text: 'Return the float to Fenwick at Mirror Lake', objectives: [{ type: 'talk', npc: 'fenwick', dialogue: 'sq_float_end' }] },
    ],
    rewards: { glint: 700, starseeds: 30, items: [['silverfin', 4], ['frostmint', 2]] },
  },
  sq_tyrant: {
    id: 'sq_tyrant', type: 'side', name: 'Tyrant of the Fen', giver: 'ilse', requires: { questDone: 'mq3' }, offer: 'sq_tyrant_offer',
    summary: "Bramblemaw is eating the boardwalk. Captain Verrow would like it to stop, permanently if possible.",
    steps: [
      { text: "Defeat Bramblemaw in the Tyrant's Wallow (south-east Glimmerfen)", objectives: [{ type: 'boss', boss: 'bramblemaw' }] },
      { text: 'Report to Captain Verrow', objectives: [{ type: 'talk', npc: 'ilse', dialogue: 'sq_tyrant_end' }] },
    ],
    rewards: { glint: 2500, starseeds: 80, items: [['weapon:mosswarden_halberd', 1], ['starsteel_ingot', 2]] },
  },
  sq_roof: {                                  // starts with the first tree a player fells: wood/index.js
    id: 'sq_roof', type: 'side', name: 'A Roof of Your Own', giver: 'brannoc', requires: { flag: 'woodfirst' }, byItself: true,
    summary: 'You have felled a tree. The next step, historically, is a house.',
    steps: [
      { text: 'Fell trees and pick up the logs', objectives: [{ type: 'collect', item: 'wood', count: 16 }, { type: 'collect', item: 'stick', count: 6 }] },
      { text: 'Build a house in a village: found one with a banner, or help in a friend\u2019s', objectives: [{ type: 'flag', flag: 'woodhouse', label: 'House finished' }] },
    ],
    rewards: { xp: 300, glint: 400, items: [['tree_seed', 3]] },
  },
  sq_snail: {
    id: 'sq_snail', type: 'side', name: "Mr. Brianton's Day Out", giver: 'brindle', requires: null, offer: 'sq_snail_offer',
    summary: 'A very large snail has very specific tastes.',
    steps: [
      { text: 'Dig up 3 Emberroot near the lava cracks of the Cinderscar', objectives: [{ type: 'collect', item: 'emberroot', count: 3 }] },
      { text: 'Feed Mr. Brianton (talk to Gen)', objectives: [{ type: 'talk', npc: 'brindle', dialogue: 'sq_snail_end' }] },
    ],
    rewards: { glint: 900, starseeds: 30, items: [['relic:seal_of_the_long_road', 1], ['ashpepper', 3]] },
  },
};

// -----------------------------------------------------------------------------
// COMMISSIONS (shown to the player as "Warden's rounds": postings on the Warden Board)
// -----------------------------------------------------------------------------
// Each in-game day quests.js picks `perDay` distinct entries (seeded by day number) whose `requires` holds.
// objective uses the quest objective types above (counted from the moment the day's list is rolled).
export const COMMISSIONS = {
  perDay: 3,
  reward: { glint: 250, starseeds: 10, items: [['skyiron_ore', 2]] },   // per commission
  bonus: { starseeds: 20, glint: 400, items: [['insight_scroll', 1]] },        // all of the day's commissions claimed
  pool: [
    { id: 'cm_gloomkin',  name: 'Dwamp-Oil Thieves',     text: 'Defeat 6 Gloomkin of any kind.',            objective: { type: 'kill', tag: 'gloomkin', count: 6 }, requires: null },
    { id: 'cm_wisps',     name: 'Loose Lanterns',       text: 'Defeat 4 Driftwisps or Fenwisps.',          objective: { type: 'kill', tag: 'wisp', count: 4 }, requires: { questDone: 'mq1' } },
    { id: 'cm_puffs',     name: 'Controlled Demolition', text: 'Defeat 4 Puffcaps before they pop.',       objective: { type: 'kill', tag: 'puffcap', count: 4 }, requires: { questDone: 'mq2' } },
    { id: 'cm_shells',    name: 'Shell Game',           text: 'Defeat 2 Shellbacks.',                      objective: { type: 'kill', tag: 'shellback', count: 2 }, requires: { questDone: 'mq3' } },
    { id: 'cm_fangs',     name: 'Cold Trail',           text: 'Defeat 3 Rimefang Stalkers.',               objective: { type: 'kill', tag: 'rimefang', count: 3 }, requires: { questDone: 'mq4' } },
    { id: 'cm_camp',      name: 'Dwamps Out',            text: 'Clear any enemy camp.',                     objective: { type: 'clearCamps', count: 1 }, requires: null },
    { id: 'cm_camps2',    name: 'Double Shift',         text: 'Clear 2 enemy camps.',                      objective: { type: 'clearCamps', count: 2 }, requires: { questDone: 'mq2' } },
    { id: 'cm_cook',      name: 'Pot Luck',             text: 'Cook any 2 dishes.',                        objective: { type: 'cook', count: 2 }, requires: { questDone: 'sq_cook' } },
    { id: 'cm_chests',    name: 'Lost and Found',       text: 'Open 2 chests.',                            objective: { type: 'chests', count: 2 }, requires: null },
    { id: 'cm_berries',   name: 'Kettle Run',           text: 'Gather 5 Sunberries for the Kettle.',       objective: { type: 'collect', item: 'sunberry', count: 5 }, requires: null },
    { id: 'cm_ore',       name: 'Forge Fodder',         text: 'Mine or find 3 Skyiron Ore for the smithy.', objective: { type: 'collect', item: 'skyiron_ore', count: 3 }, requires: { questDone: 'mq1' } },
    { id: 'cm_elite',     name: 'Big Game',             text: 'Defeat a Lampbreaker or a Glasswright.',    objective: { type: 'kill', elite: true, count: 1 }, requires: { questDone: 'mq2' } },
  ],
};

// -----------------------------------------------------------------------------
// NO WISHES (CONTRACT.md, 2026-12-22). The old Star Call table is gone: nothing is decided by chance.
// Starseeds pay the Creator for looks, designs and moves; strength comes from the forge (GEAR.md).
// -----------------------------------------------------------------------------

// -----------------------------------------------------------------------------
// CHESTS
// -----------------------------------------------------------------------------
// Opening grants: glint (range), starseeds, `always` items, plus `rolls` weighted picks from `table`
// (entry { ref, min, max, w }). Biome flavour: also 1-2 of a random gather item of the chest's biome for wicker/gilded.
export const CHEST_TIERS = {
  wicker: {
    id: 'wicker', name: 'Wicker Cache', color: '#c9a06a', glint: [60, 140], starseeds: 2, always: [], rolls: 2,
    table: [
      { ref: 'skyiron_ore', min: 1, max: 1, w: 3 }, { ref: 'skyiron_ore', min: 1, max: 2, w: 3 }, { ref: 'wardens_flatbread', min: 1, max: 2, w: 2 },
      { ref: 'gleam_dust', min: 1, max: 1, w: 1.5 }, { ref: 'sunberry', min: 2, max: 3, w: 2 }, { ref: 'cracked_mask', min: 1, max: 2, w: 1 },
    ],
  },
  gilded: {
    id: 'gilded', name: 'Gilded Coffer', color: '#ffcf5a', glint: [220, 380], starseeds: 6, always: [['skyiron_ore', 4]], rolls: 3,
    table: [
      { ref: 'skyiron_ore', min: 2, max: 4, w: 3 }, { ref: 'starsteel_ingot', min: 1, max: 1, w: 2 }, { ref: 'starsteel_ingot', min: 1, max: 1, w: 2 },
      { ref: 'gleam_dust', min: 2, max: 3, w: 2 }, { ref: 'sunberry_stew', min: 1, max: 2, w: 1.5 }, { ref: 'insight_scroll', min: 1, max: 1, w: 1 },
      { ref: 'relic:lampwick_charm', min: 1, max: 1, w: 0.4 }, { ref: 'relic:sunberry_brooch', min: 1, max: 1, w: 0.4 }, { ref: 'relic:wardens_seal', min: 1, max: 1, w: 0.4 },
      { ref: 'weapon:tollkeepers_cutlass', min: 1, max: 1, w: 0.25 }, { ref: 'weapon:thistlebow', min: 1, max: 1, w: 0.25 },
      { ref: 'weapon:pocket_almanac', min: 1, max: 1, w: 0.25 }, { ref: 'weapon:hayfork_of_renown', min: 1, max: 1, w: 0.25 },
    ],
  },
  starbound: {
    id: 'starbound', name: 'Starbound Reliquary', color: '#c9b8ff', glint: [600, 900], starseeds: 16, always: [['starsteel_ingot', 1], ['insight_scroll', 1]], rolls: 3,
    table: [
      { ref: 'starsteel_ingot', min: 2, max: 3, w: 3 }, { ref: 'hollow_core', min: 1, max: 1, w: 1.5 }, { ref: 'hollow_core', min: 1, max: 1, w: 1 },
      { ref: 'phial_of_dawn', min: 1, max: 1, w: 1.5 }, { ref: 'gleam_dust', min: 3, max: 5, w: 2 },
      { ref: 'relic:voltaic_coil_ring', min: 1, max: 1, w: 0.5 }, { ref: 'relic:tidewoven_band', min: 1, max: 1, w: 0.5 }, { ref: 'relic:gloomkin_trophy_mask', min: 1, max: 1, w: 0.6 },
      { ref: 'weapon:frostfern_recurve', min: 1, max: 1, w: 0.5 }, { ref: 'weapon:stormglass_lens', min: 1, max: 1, w: 0.5 }, { ref: 'weapon:briarhook', min: 1, max: 1, w: 0.5 },
    ],
  },
};

// -----------------------------------------------------------------------------
// GATHER NODES (rule based; core.gatherNodes() expands these deterministically into positions)
// -----------------------------------------------------------------------------
// count nodes are scattered in `biome` where minH <= height <= maxH and slope <= maxSlope (radians).
// shore:true = must be within 6 m of water (height between 0.2 and 1.6). respawn in game seconds.
// model: prop kind for world.makeProp('gather', { model, item }).
export const GATHER = [
  { item: 'sunberry',     biome: 'meadow',    count: 34, minH: 2,  maxH: 60,  maxSlope: 0.45, respawn: 300, model: 'berryBush', yield: [1, 2] },
  { item: 'meadow_wheat', biome: 'meadow',    count: 26, minH: 2,  maxH: 60,  maxSlope: 0.35, respawn: 300, model: 'wheat',     yield: [1, 2] },
  { item: 'wild_egg',     biome: 'meadow',    count: 12, minH: 3,  maxH: 60,  maxSlope: 0.4,  respawn: 420, model: 'nest',      yield: [2, 2] },
  { item: 'pine_nut',     biome: 'highlands', count: 24, minH: 10, maxH: 140, maxSlope: 0.5,  respawn: 300, model: 'pineCone',  yield: [1, 2] },
  { item: 'honeycomb',    biome: 'highlands', count: 12, minH: 10, maxH: 140, maxSlope: 0.5,  respawn: 480, model: 'hive',      yield: [1, 1] },
  { item: 'glowcap',      biome: 'marsh',     count: 26, minH: 0.3, maxH: 30, maxSlope: 0.5,  respawn: 300, model: 'glowcap',   yield: [1, 2] },
  { item: 'fen_lotus',    biome: 'marsh',     count: 14, minH: 0.2, maxH: 2.0, maxSlope: 0.4, respawn: 420, model: 'lotus',     yield: [1, 1] },
  { item: 'silverfin',    biome: 'marsh',     count: 10, minH: 0.2, maxH: 1.6, maxSlope: 0.5, respawn: 420, model: 'fishRipple', yield: [1, 1], shore: true },
  { item: 'silverfin',    biome: 'meadow',    count: 8,  minH: 0.2, maxH: 1.6, maxSlope: 0.5, respawn: 420, model: 'fishRipple', yield: [1, 1], shore: true },
  { item: 'emberroot',    biome: 'badlands',  count: 20, minH: 4,  maxH: 120, maxSlope: 0.45, respawn: 360, model: 'emberroot', yield: [1, 2] },
  { item: 'ashpepper',    biome: 'badlands',  count: 16, minH: 4,  maxH: 120, maxSlope: 0.5,  respawn: 360, model: 'pepperBush', yield: [1, 2] },
  { item: 'frostmint',    biome: 'peak',      count: 20, minH: 20, maxH: 210, maxSlope: 0.55, respawn: 360, model: 'frostmint', yield: [1, 2] },
  { item: 'snowpear',     biome: 'peak',      count: 8,  minH: 90, maxH: 210, maxSlope: 0.6,  respawn: 600, model: 'pearTree',  yield: [1, 1] },
  { item: 'skyiron_ore',  biome: 'meadow',    count: 8,  minH: 3,  maxH: 80,  maxSlope: 0.7,  respawn: 600, model: 'oreVein',   yield: [1, 2] },
  { item: 'skyiron_ore',  biome: 'highlands', count: 14, minH: 10, maxH: 140, maxSlope: 0.8,  respawn: 600, model: 'oreVein',   yield: [1, 3] },
  { item: 'skyiron_ore',  biome: 'badlands',  count: 14, minH: 4,  maxH: 120, maxSlope: 0.8,  respawn: 600, model: 'oreVein',   yield: [2, 3] },
  { item: 'skyiron_ore',  biome: 'peak',      count: 10, minH: 20, maxH: 210, maxSlope: 0.8,  respawn: 600, model: 'oreVein',   yield: [2, 3] },
  { item: 'skyiron_ore',  biome: 'crown',     count: 5,  minH: 20, maxH: 120, maxSlope: 0.8,  respawn: 600, model: 'oreVein',   yield: [2, 3] },
  // Append so previous gather IDs and saved cooldowns remain stable.
  ...Object.entries({ meadow: 48, highlands: 32, marsh: 36, badlands: 28, peak: 24, crown: 12 })
    .map(([biome, count]) => ({ item: 'purple_iris', biome, count, minH: 0.4, maxH: 250, maxSlope: 0.55,
      respawn: 300, model: 'iris', yield: [1, 2] })),
];

// -----------------------------------------------------------------------------
// UI THEME + STRINGS
// -----------------------------------------------------------------------------
// The visual identity of the interface (ui.js / index.html). "Lantern paper": warm cream paper panels with
// deep-indigo ink, lantern-gold accents, soft rounded "paper lantern" shapes (pill + notched corners) and thin
// constellation line-work as decoration. No hard sci-fi chrome, no dark glass panels.
export const UI_THEME = {
  fonts: { display: "'Philosopher', 'Palatino', serif", body: "'Alegreya Sans', 'Gill Sans', sans-serif" },
  fontUrl: 'assets/fonts/fonts.css',
  colors: {
    ink: '#2a2440', inkSoft: '#5a5280', paper: '#fff8ea', paperShade: '#f2e6cc', gold: '#ffc83a', goldDeep: '#d98a1e',
    night: '#1e1a3a', nightSoft: '#3a3468', rose: '#ff8fb0', teal: '#3fd0c0', danger: '#e8432e', ok: '#5fc86a',
    hp: '#ff6b6b', hpBack: '#5a2a3a', stamina: '#ffd84a', energy: '#c9b8ff', shield: '#bfefff', xp: '#7be06a',
  },
  radius: { panel: 22, pill: 999, chip: 12 },
};

export const TIPS = [
  'Two different elements on the same foe trigger a reaction. Start with one hero, switch, finish with another.',
  'An elemental shell breaks fastest to the elements it is weak to. Its own element barely scratches it.',
  'Hold Jump in mid-air to open the Windkite. Updrafts will carry you upward.',
  'Any steep surface can be climbed. Watch the stamina ring; when it empties, you let go.',
  'Tock\'s Stormbrolly keeps zapping after you switch away. So does every reaction it starts.',
  'Frozen foes shatter under heavy hits: a charged attack, a plunge or an ultimate.',
  'Rain soaks everything, friend and foe. Rime freezes soaked enemies solid.',
  'Hollow Shards hum. If you can hear one, look up.',
  'Offer Hollow Shards at the Skyloom in World to weave more stamina.',
  'Cooked food heals far more than raw ingredients. Pella\'s cookpot is always free to use.',
  'Starseeds are found in chests, quests and Warden rounds. They cannot be bought, only earned.',
  'Open the map (M) to travel to any Waydwamp or distant shore, even on your first day.',
  'Captain Verrow posts three new rounds on the Warden Board every morning.',
  'Attack while falling from a height to plunge. It hits everything around the landing.',
  'A tap of Sprint is a dash with a moment of invulnerability. Holding it runs.',
];

// -----------------------------------------------------------------------------
// PLACEMENTS (generated by tools/gen-placements.mjs against the terrain in core.js; do not hand-edit)
// -----------------------------------------------------------------------------
// Waylamps (teleport waypoints). start:true = lit in a new game.
export const WAYPOINTS = [
  {id: "wl_village", name: "World Waydwamp", x: -10, z: 248, biome: "meadow", start: true},
  {id: "wl_meadow", name: "Windmill Rise Waydwamp", x: 90.4, z: 187, biome: "meadow"},
  {id: "wl_lake", name: "Mirror Lake Waydwamp", x: -211.6, z: 268.2, biome: "meadow"},
  {id: "wl_ridge", name: "Pinecrown Gate Waydwamp", x: -232, z: 122, biome: "highlands"},
  {id: "wl_highlands", name: "Tinker's Bluff Waydwamp", x: -351.5, z: -9.4, biome: "highlands"},
  {id: "wl_fen", name: "Glimmerfen Boardwalk Waydwamp", x: 244, z: 262, biome: "marsh"},
  {id: "wl_fen_deep", name: "Drowned Lantern Waydwamp", x: 396, z: 204, biome: "marsh"},
  {id: "wl_cinder", name: "Cinderscar Rim Waydwamp", x: 228.4, z: -89, biome: "badlands"},
  {id: "wl_forge", name: "Forge Hollow Waydwamp", x: 352, z: -214, biome: "badlands"},
  {id: "wl_peak_base", name: "Halcyon Foothold Waydwamp", x: -134.2, z: -208.3, biome: "peak"},
  {id: "wl_summit", name: "Quiet Summit Waydwamp", x: -32, z: -350, biome: "peak"},
  {id: "wl_crown", name: "Crownfoot Waydwamp", x: 44, z: 152, biome: "meadow"},
];
// Resonance shrines. type: sequence | element | timetrial | trial (see CONTRACT quests.js). Reward chest id = "ch_" + shrine id.
export const SHRINES = [
  {id: "sh_meadow", name: "Shrine of First Steps", x: -42, z: 188, type: "sequence", pillars: 4, order: [2, 0, 3, 1], hint: "Strike the pillars in the order they chime.", reward: {chest: "gilded", starseeds: 10, items: [["insight_scroll", 1]]}, biome: "meadow"},
  {id: "sh_ridge", name: "Shrine of Kindled Stone", x: -302, z: 58, type: "element", totems: [{element: "ember"}, {element: "ember"}, {element: "ember"}], time: 14, hint: "Light all three braziers with Ember before the first one gutters.", reward: {chest: "gilded", starseeds: 10, items: [["insight_scroll", 1]]}, biome: "highlands"},
  {id: "sh_fen", name: "Shrine of Three Rains", x: 202.2, z: 303.6, type: "element", totems: [{element: "rime"}, {element: "volt"}, {element: "bloom"}], time: 22, hint: "Each totem wants its own element. Wake all three before the first sleeps.", reward: {chest: "gilded", starseeds: 12, items: [["insight_scroll", 1], ["fen_lotus", 3]]}, biome: "marsh"},
  {id: "sh_cinder", name: "Shrine of Racing Embers", x: 304.7, z: -104.2, type: "timetrial", motes: 8, time: 40, radius: 32, hint: "Touch the altar, then catch every ember mote before the time runs out.", reward: {chest: "gilded", starseeds: 12, items: [["insight_scroll", 1], ["starsteel_ingot", 1]]}, biome: "badlands"},
  {id: "sh_summit", name: "Shrine of the Quiet Summit", x: -40, z: -362, type: "sequence", pillars: 5, order: [3, 1, 4, 0, 2], hint: "Five pillars. Listen first; ring them in the order they light.", reward: {chest: "starbound", starseeds: 20, items: [["insight_scroll", 2]]}, biome: "peak"},
  {id: "sh_crown", name: "Shrine of Hollow Echoes", x: 122.2, z: 7.4, type: "trial", level: 24, time: 120, waves: [[{def: "driftwisp", count: 3}, {def: "frostkin_scrapper", count: 2}], [{def: "glasswright_sentinel", count: 1}]], hint: "Touch the altar and outlast what answers.", reward: {chest: "starbound", starseeds: 20, items: [["insight_scroll", 2], ["hollow_core", 1]]}, biome: "meadow"},
];
// Enemy camps. spawns are placed inside radius r; respawn = play seconds after being cleared. Camp chest id = "ch_" + camp id.
export const CAMPS = [
  {id: "c_meadow_1", name: "Windmill Rise Raiders", x: 129.7, z: 157.8, r: 12, level: 1, biome: "meadow", spawns: [{def: "gloomkin_scrapper", count: 3}], respawn: 420, chest: "wicker"},
  {id: "c_meadow_2", name: "Lakeside Pilferers", x: -96, z: 150, r: 12, level: 2, biome: "meadow", spawns: [{def: "gloomkin_scrapper", count: 3}, {def: "gloomkin_slinger", count: 1}], respawn: 420, chest: "wicker"},
  {id: "c_meadow_3", name: "East Road Ambush", x: 141, z: 289.7, r: 12, level: 3, biome: "meadow", spawns: [{def: "gloomkin_scrapper", count: 2}, {def: "gloomkin_slinger", count: 1}, {def: "zean", count: 1}, {def: "puffcap_popper", count: 1}], respawn: 420, chest: "wicker"},
  {id: "c_meadow_4", name: "Lampbreaker's Hollow", x: -235, z: 335, r: 12, level: 5, biome: "meadow", spawns: [{def: "gloomkin_lampbreaker", count: 1}, {def: "gloomkin_scrapper", count: 3}], respawn: 420, chest: "gilded"},
  {id: "c_meadow_5", name: "South Down Lanterns", x: 40, z: 410, r: 12, level: 3, biome: "meadow", spawns: [{def: "driftwisp", count: 3}], respawn: 420, chest: "wicker"},
  {id: "c_meadow_6", name: "Crownfoot Squatters", x: 98, z: 72, r: 12, level: 5, biome: "meadow", spawns: [{def: "gloomkin_scrapper", count: 3}, {def: "gloomkin_slinger", count: 2}], respawn: 420, chest: "wicker"},
  {id: "c_ridge_1", name: "Pinecrown Gate Camp", x: -262, z: 92, r: 12, level: 6, biome: "highlands", spawns: [{def: "gloomkin_scrapper", count: 4}, {def: "gloomkin_slinger", count: 2}], respawn: 420, chest: "gilded"},
  {id: "c_ridge_2", name: "Whistling Shelf", x: -405, z: 65, r: 12, level: 8, biome: "highlands", spawns: [{def: "driftwisp", count: 3}, {def: "gloomkin_slinger", count: 2}], respawn: 420, chest: "wicker"},
  {id: "c_ridge_3", name: "Old Quarry", x: -335, z: -95, r: 12, level: 9, biome: "highlands", spawns: [{def: "gloomkin_lampbreaker", count: 1}, {def: "gloomkin_scrapper", count: 3}], respawn: 420, chest: "gilded"},
  {id: "c_ridge_4", name: "Thunderhead Knoll", x: -445, z: -45, r: 12, level: 10, biome: "highlands", spawns: [{def: "shellback_volt", count: 1}, {def: "gloomkin_slinger", count: 2}], respawn: 420, chest: "gilded"},
  {id: "c_ridge_5", name: "Sporefall Glade", x: -228, z: -18, r: 12, level: 7, biome: "highlands", spawns: [{def: "puffcap_popper", count: 4}], respawn: 420, chest: "wicker"},
  {id: "c_fen_1", name: "Lurker Nest", x: 262.7, z: 202, r: 12, level: 10, biome: "marsh", spawns: [{def: "mire_lurker", count: 3}], respawn: 420, chest: "wicker"},
  {id: "c_fen_2", name: "Popper Patch", x: 347.6, z: 161.5, r: 12, level: 11, biome: "marsh", spawns: [{def: "puffcap_popper", count: 4}, {def: "sporekin_slinger", count: 2}], respawn: 420, chest: "wicker"},
  {id: "c_fen_3", name: "Fen Road Blockade", x: 370.8, z: 234.1, r: 12, level: 12, biome: "marsh", spawns: [{def: "shellback_bulwark", count: 1}, {def: "mire_lurker", count: 2}], respawn: 420, chest: "gilded"},
  {id: "c_fen_4", name: "Drowned Lantern Shoal", x: 281.8, z: 330.3, r: 12, level: 13, biome: "marsh", spawns: [{def: "tidewisp", count: 4}], respawn: 420, chest: "wicker"},
  {id: "c_fen_5", name: "Reedking's Court", x: 423.8, z: 182.1, r: 12, level: 14, biome: "marsh", spawns: [{def: "gloomkin_lampbreaker", count: 1}, {def: "mire_lurker", count: 2}, {def: "sporekin_slinger", count: 2}], respawn: 420, chest: "gilded"},
  {id: "c_cinder_1", name: "Rimwatch", x: 255, z: -125, r: 12, level: 15, biome: "badlands", spawns: [{def: "cinderkin_scrapper", count: 3}, {def: "cinderkin_slinger", count: 2}], respawn: 600, chest: "wicker"},
  {id: "c_cinder_2", name: "Puffvent Terrace", x: 335, z: -62, r: 12, level: 16, biome: "badlands", spawns: [{def: "cinderpuff", count: 5}], respawn: 600, chest: "wicker"},
  {id: "c_cinder_3", name: "Slagshell Ledge", x: 405, z: -145, r: 12, level: 17, biome: "badlands", spawns: [{def: "shellback_ember", count: 1}, {def: "cinderkin_slinger", count: 2}], respawn: 600, chest: "gilded"},
  {id: "c_cinder_4", name: "Kiln Row", x: 281.7, z: -246, r: 12, level: 18, biome: "badlands", spawns: [{def: "driftwisp", count: 3}, {def: "gloomkin_lampbreaker", count: 1}], respawn: 600, chest: "gilded"},
  {id: "c_cinder_5", name: "Coalpickers' Camp", x: 222, z: -205, r: 12, level: 17, biome: "badlands", spawns: [{def: "cinderkin_scrapper", count: 4}, {def: "cinderpuff", count: 2}], respawn: 600, chest: "wicker"},
  {id: "c_forge", name: "Forge Hollow", x: 372, z: -232, r: 18, level: 19, biome: "badlands", spawns: [{def: "ashen_sentinel", count: 1}], respawn: 1800, chest: "starbound"},
  {id: "c_peak_1", name: "Foothold Pack", x: -177.5, z: -222.7, r: 12, level: 20, biome: "peak", spawns: [{def: "rimefang_stalker", count: 3}], respawn: 600, chest: "wicker"},
  {id: "c_peak_2", name: "Icefall Pickets", x: -1.8, z: -259.6, r: 12, level: 21, biome: "peak", spawns: [{def: "frostkin_slinger", count: 3}, {def: "shellback_rime", count: 1}], respawn: 600, chest: "gilded"},
  {id: "c_peak_3", name: "Howling Shelf", x: -226.3, z: -335.2, r: 12, level: 23, biome: "peak", spawns: [{def: "rimefang_stalker", count: 4}], respawn: 600, chest: "gilded"},
  {id: "c_peak_4", name: "The Stilled Guard", x: 44.3, z: -391, r: 12, level: 24, biome: "peak", spawns: [{def: "frostbound_sentinel", count: 1}, {def: "driftwisp", count: 2}], respawn: 1800, chest: "starbound"},
  {id: "c_peak_5", name: "Summit Stair", x: -114, z: -305.8, r: 12, level: 25, biome: "peak", spawns: [{def: "frostkin_scrapper", count: 3}, {def: "frostkin_slinger", count: 2}, {def: "rimefang_stalker", count: 1}], respawn: 600, chest: "gilded"},
  {id: "c_crown_1", name: "Crown Approach", x: -45, z: 8, r: 12, level: 26, biome: "crown", spawns: [{def: "glasswright_sentinel", count: 1}, {def: "driftwisp", count: 2}], respawn: 1800, chest: "starbound"},
  {id: "c_crown_2", name: "Fallen Colonnade", x: 112, z: -74, r: 12, level: 27, biome: "badlands", spawns: [{def: "glasswright_sentinel", count: 1}, {def: "frostkin_scrapper", count: 2}, {def: "cinderkin_scrapper", count: 2}], respawn: 1800, chest: "gilded"},
];
// Chests. lock: null | {camp} | {shrine} | {boss} = hidden/sealed until that is cleared/solved/defeated.
export const CHESTS = [
  {id: "ch_c_meadow_1", tier: "wicker", x: 134.7, z: 153.8, biome: "meadow", lock: {camp: "c_meadow_1"}},
  {id: "ch_c_meadow_2", tier: "wicker", x: -91, z: 146, biome: "meadow", lock: {camp: "c_meadow_2"}},
  {id: "ch_c_meadow_3", tier: "wicker", x: 146, z: 285.7, biome: "meadow", lock: {camp: "c_meadow_3"}},
  {id: "ch_c_meadow_4", tier: "gilded", x: -230, z: 331, biome: "meadow", lock: {camp: "c_meadow_4"}},
  {id: "ch_c_meadow_5", tier: "wicker", x: 45, z: 406, biome: "meadow", lock: {camp: "c_meadow_5"}},
  {id: "ch_c_meadow_6", tier: "wicker", x: 103, z: 68, biome: "meadow", lock: {camp: "c_meadow_6"}},
  {id: "ch_c_ridge_1", tier: "gilded", x: -257, z: 88, biome: "highlands", lock: {camp: "c_ridge_1"}},
  {id: "ch_c_ridge_2", tier: "wicker", x: -400, z: 61, biome: "highlands", lock: {camp: "c_ridge_2"}},
  {id: "ch_c_ridge_3", tier: "gilded", x: -330, z: -99, biome: "highlands", lock: {camp: "c_ridge_3"}},
  {id: "ch_c_ridge_4", tier: "gilded", x: -440, z: -49, biome: "highlands", lock: {camp: "c_ridge_4"}},
  {id: "ch_c_ridge_5", tier: "wicker", x: -223, z: -22, biome: "highlands", lock: {camp: "c_ridge_5"}},
  {id: "ch_c_fen_1", tier: "wicker", x: 267.7, z: 198, biome: "marsh", lock: {camp: "c_fen_1"}},
  {id: "ch_c_fen_2", tier: "wicker", x: 352.6, z: 157.5, biome: "marsh", lock: {camp: "c_fen_2"}},
  {id: "ch_c_fen_3", tier: "gilded", x: 375.8, z: 230.1, biome: "marsh", lock: {camp: "c_fen_3"}},
  {id: "ch_c_fen_4", tier: "wicker", x: 286.8, z: 326.3, biome: "marsh", lock: {camp: "c_fen_4"}},
  {id: "ch_c_fen_5", tier: "gilded", x: 428.1, z: 175.2, biome: "marsh", lock: {camp: "c_fen_5"}},
  {id: "ch_c_cinder_1", tier: "wicker", x: 260, z: -129, biome: "badlands", lock: {camp: "c_cinder_1"}},
  {id: "ch_c_cinder_2", tier: "wicker", x: 340, z: -66, biome: "badlands", lock: {camp: "c_cinder_2"}},
  {id: "ch_c_cinder_3", tier: "gilded", x: 410, z: -149, biome: "badlands", lock: {camp: "c_cinder_3"}},
  {id: "ch_c_cinder_4", tier: "gilded", x: 286.7, z: -250, biome: "badlands", lock: {camp: "c_cinder_4"}},
  {id: "ch_c_cinder_5", tier: "wicker", x: 227, z: -209, biome: "badlands", lock: {camp: "c_cinder_5"}},
  {id: "ch_c_forge", tier: "starbound", x: 377, z: -236, biome: "badlands", lock: {camp: "c_forge"}},
  {id: "ch_c_peak_1", tier: "wicker", x: -172.5, z: -226.7, biome: "peak", lock: {camp: "c_peak_1"}},
  {id: "ch_c_peak_2", tier: "gilded", x: 3.2, z: -263.6, biome: "peak", lock: {camp: "c_peak_2"}},
  {id: "ch_c_peak_3", tier: "gilded", x: -221.3, z: -339.2, biome: "peak", lock: {camp: "c_peak_3"}},
  {id: "ch_c_peak_4", tier: "starbound", x: 49.3, z: -395, biome: "peak", lock: {camp: "c_peak_4"}},
  {id: "ch_c_peak_5", tier: "gilded", x: -109, z: -309.8, biome: "peak", lock: {camp: "c_peak_5"}},
  {id: "ch_c_crown_1", tier: "starbound", x: -40, z: 4, biome: "crown", lock: {camp: "c_crown_1"}},
  {id: "ch_c_crown_2", tier: "gilded", x: 117, z: -78, biome: "badlands", lock: {camp: "c_crown_2"}},
  {id: "ch_sh_meadow", tier: "gilded", x: -42, z: 191.5, biome: "meadow", lock: {shrine: "sh_meadow"}},
  {id: "ch_sh_ridge", tier: "gilded", x: -302, z: 61.5, biome: "highlands", lock: {shrine: "sh_ridge"}},
  {id: "ch_sh_fen", tier: "gilded", x: 202.2, z: 307.1, biome: "marsh", lock: {shrine: "sh_fen"}},
  {id: "ch_sh_cinder", tier: "gilded", x: 304.7, z: -100.7, biome: "badlands", lock: {shrine: "sh_cinder"}},
  {id: "ch_sh_summit", tier: "starbound", x: -40, z: -358.5, biome: "peak", lock: {shrine: "sh_summit"}},
  {id: "ch_sh_crown", tier: "starbound", x: 122.2, z: 10.9, biome: "meadow", lock: {shrine: "sh_crown"}},
  {id: "ch_tarn", tier: "gilded", x: -375, z: 128, biome: "highlands", lock: null},
  {id: "ch_windmill", tier: "gilded", x: 110.5, z: 192.6, biome: "meadow", lock: null},
  {id: "ch_lakeshore", tier: "gilded", x: -223.6, z: 147, biome: "highlands", lock: null},
  {id: "ch_fen_islet", tier: "gilded", x: 330, z: 232, biome: "marsh", lock: null},
  {id: "ch_mesa", tier: "gilded", x: 300, z: -190, biome: "badlands", lock: null},
  {id: "ch_peak_ledge", tier: "gilded", x: -100, z: -330, biome: "peak", lock: null},
  {id: "ch_crown_base", tier: "gilded", x: -36, z: -86, biome: "crown", lock: null},
  {id: "ch_lighthouse", tier: "gilded", x: -138, z: 445.3, biome: "meadow", lock: null},
  {id: "ch_summit", tier: "starbound", x: -30, z: -368, biome: "peak", lock: null},
  {id: "ch_west_cape", tier: "starbound", x: -500, z: 20, biome: "highlands", lock: null},
  {id: "ch_ember_cape", tier: "starbound", x: 470, z: -150, biome: "badlands", lock: null},
  {id: "ch_crown_vault", tier: "starbound", x: 30, z: -64, biome: "crown", lock: {boss: "noctyra"}},
  {id: "ch_wallow", tier: "starbound", x: 372, z: 322, biome: "marsh", lock: {boss: "bramblemaw"}},
  {id: "ch_meadow_1", tier: "wicker", x: -16.9, z: 119.4, biome: "meadow", lock: null},
  {id: "ch_meadow_2", tier: "wicker", x: 88.8, z: 343.7, biome: "meadow", lock: null},
  {id: "ch_meadow_3", tier: "wicker", x: -92.5, z: 471, biome: "meadow", lock: null},
  {id: "ch_meadow_4", tier: "wicker", x: 178.5, z: 56.5, biome: "meadow", lock: null},
  {id: "ch_meadow_5", tier: "wicker", x: -263.8, z: 427.9, biome: "meadow", lock: null},
  {id: "ch_highlands_1", tier: "wicker", x: -353.4, z: -255.7, biome: "highlands", lock: null},
  {id: "ch_highlands_2", tier: "wicker", x: -283, z: -48.3, biome: "highlands", lock: null},
  {id: "ch_highlands_3", tier: "wicker", x: -352.1, z: 185.5, biome: "highlands", lock: null},
  {id: "ch_highlands_4", tier: "wicker", x: -374.5, z: -175.2, biome: "highlands", lock: null},
  {id: "ch_marsh_1", tier: "wicker", x: 168.1, z: 359.6, biome: "marsh", lock: null},
  {id: "ch_marsh_2", tier: "wicker", x: 406.6, z: 128.1, biome: "marsh", lock: null},
  {id: "ch_marsh_3", tier: "wicker", x: 163.9, z: 239.8, biome: "marsh", lock: null},
  {id: "ch_badlands_1", tier: "wicker", x: 323.3, z: 1.9, biome: "badlands", lock: null},
  {id: "ch_badlands_2", tier: "wicker", x: 393.4, z: -72.2, biome: "badlands", lock: null},
  {id: "ch_badlands_3", tier: "wicker", x: 351.7, z: -129.3, biome: "badlands", lock: null},
  {id: "ch_badlands_4", tier: "wicker", x: 160.4, z: -163.4, biome: "badlands", lock: null},
  {id: "ch_peak_1", tier: "wicker", x: -16.1, z: -146.6, biome: "peak", lock: null},
  {id: "ch_peak_2", tier: "wicker", x: -233.5, z: -251.1, biome: "peak", lock: null},
  {id: "ch_peak_3", tier: "wicker", x: 105.5, z: -251.2, biome: "peak", lock: null},
  {id: "ch_tuffet", tier: "gilded", x: -154.5, z: 548.5, biome: "meadow", lock: null},
  {id: "ch_kettle", tier: "gilded", x: 69, z: 549, biome: "meadow", lock: null},
];
// Hollow Shards. Float at max(ground, sea level) + yOff. kind is a hint: ground | glide | updraft | water.
export const SHARDS = [
  {id: "hs_01", x: 96, z: 176, yOff: 26, biome: "meadow", kind: "updraft"},
  {id: "hs_02", x: -246, z: 96, yOff: 34, biome: "highlands", kind: "updraft"},
  {id: "hs_03", x: -32, z: -28, yOff: 43, biome: "crown", kind: "updraft"},
  {id: "hs_04", x: 296, z: -172, yOff: 37, biome: "badlands", kind: "updraft"},
  {id: "hs_05", x: 402, z: -96, yOff: 30, biome: "badlands", kind: "updraft"},
  {id: "hs_06", x: -92, z: -268, yOff: 40, biome: "peak", kind: "updraft"},
  {id: "hs_07", x: 312, z: 214, yOff: 22, biome: "marsh", kind: "updraft"},
  {id: "hs_08", x: -165, z: 205, yOff: 1, biome: "meadow", kind: "water"},
  {id: "hs_09", x: -150, z: 222, yOff: 1, biome: "meadow", kind: "water"},
  {id: "hs_10", x: -16, z: 254, yOff: 1.4, biome: "meadow", kind: "ground"},
  {id: "hs_11", x: 10, z: -6, yOff: 1.4, biome: "crown", kind: "ground"},
  {id: "hs_12", x: -40, z: -346, yOff: 1.4, biome: "peak", kind: "ground"},
  {id: "hs_13", x: -282.5, z: 280, yOff: 8, biome: "meadow", kind: "glide"},
  {id: "hs_14", x: -91.9, z: 5.7, yOff: 6, biome: "meadow", kind: "glide"},
  {id: "hs_15", x: -339.4, z: 316.9, yOff: 7, biome: "meadow", kind: "glide"},
  {id: "hs_16", x: 50, z: 84, yOff: 5, biome: "meadow", kind: "glide"},
  {id: "hs_17", x: -98, z: 62.2, yOff: 1.4, biome: "meadow", kind: "ground"},
  {id: "hs_18", x: -126.6, z: 117.8, yOff: 1.4, biome: "meadow", kind: "ground"},
  {id: "hs_19", x: -172.1, z: 306.1, yOff: 1.4, biome: "meadow", kind: "ground"},
  {id: "hs_20", x: 67.9, z: 135.4, yOff: 1.4, biome: "meadow", kind: "ground"},
  {id: "hs_21", x: -155.5, z: 398.3, yOff: 1.4, biome: "meadow", kind: "ground"},
  {id: "hs_22", x: -117.3, z: 335.6, yOff: 1.4, biome: "meadow", kind: "ground"},
  {id: "hs_23", x: 70.6, z: 34.1, yOff: 1.4, biome: "meadow", kind: "ground"},
  {id: "hs_24", x: -73.7, z: 402.7, yOff: 1.4, biome: "meadow", kind: "ground"},
  {id: "hs_25", x: -412.4, z: 296.2, yOff: 5, biome: "highlands", kind: "glide"},
  {id: "hs_26", x: -503.4, z: -88.8, yOff: 4, biome: "highlands", kind: "glide"},
  {id: "hs_27", x: -472.5, z: -144.1, yOff: 7, biome: "highlands", kind: "glide"},
  {id: "hs_28", x: -439.5, z: 132.4, yOff: 1.4, biome: "highlands", kind: "ground"},
  {id: "hs_29", x: -439.1, z: -207, yOff: 1.4, biome: "highlands", kind: "ground"},
  {id: "hs_30", x: -354.5, z: 35.6, yOff: 1.4, biome: "highlands", kind: "ground"},
  {id: "hs_31", x: -163, z: 85.5, yOff: 1.4, biome: "highlands", kind: "ground"},
  {id: "hs_32", x: -513.2, z: 43.9, yOff: 1.4, biome: "highlands", kind: "ground"},
  {id: "hs_33", x: -437.2, z: -114.4, yOff: 1.4, biome: "highlands", kind: "ground"},
  {id: "hs_34", x: -293, z: -185.8, yOff: 1.4, biome: "highlands", kind: "ground"},
  {id: "hs_35", x: 361.6, z: 78.9, yOff: 6, biome: "marsh", kind: "glide"},
  {id: "hs_36", x: 272.5, z: 60.4, yOff: 7, biome: "marsh", kind: "glide"},
  {id: "hs_37", x: 316.8, z: 87.7, yOff: 1.4, biome: "marsh", kind: "ground"},
  {id: "hs_38", x: 471, z: 88.3, yOff: 1.4, biome: "marsh", kind: "ground"},
  {id: "hs_39", x: 195.8, z: 431.8, yOff: 1.4, biome: "marsh", kind: "ground"},
  {id: "hs_40", x: 246.4, z: 377.7, yOff: 1.4, biome: "marsh", kind: "ground"},
  {id: "hs_41", x: 510.7, z: 18, yOff: 4, biome: "badlands", kind: "glide"},
  {id: "hs_42", x: 447.1, z: -224.6, yOff: 8, biome: "badlands", kind: "glide"},
  {id: "hs_43", x: 332.9, z: -314.7, yOff: 4, biome: "badlands", kind: "glide"},
  {id: "hs_44", x: 181, z: -234.1, yOff: 1.4, biome: "badlands", kind: "ground"},
  {id: "hs_45", x: 438.1, z: -267.4, yOff: 1.4, biome: "badlands", kind: "ground"},
  {id: "hs_46", x: 387.9, z: 20.4, yOff: 1.4, biome: "badlands", kind: "ground"},
  {id: "hs_47", x: 150.6, z: -221.9, yOff: 1.4, biome: "badlands", kind: "ground"},
  {id: "hs_48", x: 405.2, z: -268.8, yOff: 1.4, biome: "badlands", kind: "ground"},
  {id: "hs_49", x: 315.4, z: -223.8, yOff: 1.4, biome: "badlands", kind: "ground"},
  {id: "hs_50", x: -269.6, z: -391, yOff: 5, biome: "peak", kind: "glide"},
  {id: "hs_51", x: 83, z: -385.2, yOff: 8, biome: "peak", kind: "glide"},
  {id: "hs_52", x: -68.7, z: -435.4, yOff: 1.4, biome: "peak", kind: "ground"},
  {id: "hs_53", x: -122, z: -400.1, yOff: 1.4, biome: "peak", kind: "ground"},
  {id: "hs_54", x: -8.6, z: -462.9, yOff: 1.4, biome: "peak", kind: "ground"},
  {id: "hs_55", x: 125.2, z: -457.6, yOff: 1.4, biome: "peak", kind: "ground"},
  {id: "hs_56", x: -95.8, z: -367.4, yOff: 1.4, biome: "peak", kind: "ground"},
  {id: "hs_57", x: 131.7, z: -403, yOff: 1.4, biome: "peak", kind: "ground"},
  {id: "hs_58", x: -7.6, z: 34.8, yOff: 8, biome: "crown", kind: "glide"},
  {id: "hs_59", x: 14.5, z: -99.2, yOff: 1.4, biome: "crown", kind: "ground"},
  {id: "hs_60", x: -59.3, z: -55.4, yOff: 1.4, biome: "crown", kind: "ground"},
];
// Quest objects: interactables that exist only while showWhen holds; `requires` must hold to use them.
export const QUEST_OBJECTS = [
  {id: "brolly_crate", kind: "crate", name: "Suspicious Crate", prompt: "Search", x: -266, z: 95, model: "brollyCrate", showWhen: {questActive: "mq2", step: 2}, requires: {campCleared: "c_ridge_1"}, lockedText: "The Gloomkin are still guarding it."},
  {id: "moth_crumb", kind: "critter", name: "Crumb the Lampmoth", prompt: "Scoop up", x: -61, z: 284, yOff: 1.6, model: "lampmoth", showWhen: {questActive: "sq_moths"}},
  {id: "moth_dumpling", kind: "critter", name: "Dumpling the Lampmoth", prompt: "Scoop up", x: 21, z: 336, yOff: 1.6, model: "lampmoth", showWhen: {questActive: "sq_moths"}},
  {id: "moth_flaps", kind: "critter", name: "Sir Flaps the Lampmoth", prompt: "Scoop up", x: -7.5, z: 246.5, yOff: 1.6, model: "lampmoth", showWhen: {questActive: "sq_moths"}},
  {id: "float_reeds", kind: "pile", name: "Heap of Shiny Things", prompt: "Search", x: 266.7, z: 206, model: "reedPile", showWhen: {questActive: "sq_float", step: 1}},
  {id: "crown_gate", kind: "gate", name: "Crown Gate", prompt: "Place the Sigils", x: 30, z: 20, model: "crownGate", showWhen: {notFlag: "crown_open"}, requires: [{questActive: "mq6", stepMin: 1}, {hasItem: ["crown_sigil_ember", 1]}, {hasItem: ["crown_sigil_frost", 1]}], lockedText: "Two round hollows in the stone: one warm, one cold. Both are empty."},
];
// Scenic structures world.js builds (kind decides the model). Ground around each is flattened by core.js.
export const STRUCTURES = [
  {id: "st_windmill", kind: "windmill", x: 106, z: 180, yaw: 0.6},
  {id: "st_workshop", kind: "workshop", x: -367.6, z: -33, yaw: 1.2},
  {id: "st_boardwalk", kind: "boardwalk", x: 235.9, z: 243.6, yaw: 0},
  {id: "st_forge", kind: "forgeRuin", x: 372, z: -246, yaw: 0},
  {id: "st_tent", kind: "tent", x: -115.7, z: -206.2, yaw: 0.4},
  {id: "st_stall", kind: "stall", x: 30.5, z: 308.2, yaw: 3.14},
  {id: "st_lighthouse", kind: "lighthouse", x: -150, z: 452, yaw: 0},
  {id: "st_jetty", kind: "jetty", x: -113, z: 213.5, yaw: -1.6},
  {id: "st_arch_a", kind: "ruinArch", x: 96, z: 22, yaw: 0.3},
  {id: "st_arch_b", kind: "ruinArch", x: -92, z: -64, yaw: 1.1},
  {id: "st_arch_c", kind: "ruinArch", x: 150, z: -24, yaw: 2},
  {id: "st_arch_d", kind: "ruinArch", x: -252, z: -122, yaw: 0.7},
  {id: "st_arch_e", kind: "ruinArch", x: 30, z: 162, yaw: 0},
];

// -----------------------------------------------------------------------------
// LOOKUPS
// -----------------------------------------------------------------------------
Object.assign(ITEMS, WILD_ITEMS);      // what the native animals leave: wildlife/materials.js
Object.assign(ITEMS, TRAP_ITEMS);      // snare, pit and net: trapping/rules.js
Object.assign(ITEMS, SLIME_ITEMS);     // what a beaten slime leaves: kevins/items.js
Object.assign(ITEMS, WOOD_ITEMS);      // wood, sticks and tree seeds: wood/rules.js
CAMPS.push(...LOWLAND_CAMPS); CHESTS.push(...LOWLAND_CHESTS); Object.assign(ENEMIES, LOWLAND_FOES); Object.assign(ITEMS, LOWLAND_ITEMS);   // monsters/lowlands
CAMPS.push(...EARTH_CAMPS); CHESTS.push(...EARTH_CHESTS);   // the far shores (src/earth)
applyLoot(ITEMS, ENEMIES, BOSSES);      // what every foe leaves: loot/table.js
function indexById(list) { const m = {}; for (const e of list) m[e.id] = e; return m; }
export const WAYPOINT_MAP = indexById(WAYPOINTS);
export const SHRINE_MAP = indexById(SHRINES);
export const CAMP_MAP = indexById(CAMPS);
export const CHEST_MAP = indexById(CHESTS);
export const SHARD_MAP = indexById(SHARDS);
export const QUEST_OBJECT_MAP = indexById(QUEST_OBJECTS);
export const STRUCTURE_MAP = indexById(STRUCTURES);
