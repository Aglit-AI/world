// =============================================================================
// Lumenreach: Shards of the Hollow Sky — data.js
// All game content. PURE DATA + tiny pure helpers. No imports, no three.js, no DOM.
// Positions are world metres: +X east, +Z south, +Y up. Map "north" is -Z.
// Colours are CSS hex strings ('#rrggbb'); convert with new THREE.Color(hex).
// =============================================================================

export const GAME = {
  title: 'Aglitica',
  subtitle: 'Shards of the Hollow Sky',
  version: '1.0.0',
  saveVersion: 1,
  saveKey: 'lumenreach.save.v1',
  tagline: 'Keep the lamps lit. Hold up the sky.',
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
  // hero-side debuffs (from ELEMENTS[*].heroStatus)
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
    id: 'meadow', name: 'Sunmeadow Vale', blurb: 'Rolling gold-green hills around Lanternrest.',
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
  titleCam: { x: -28, z: 372, radius: 80, height: 30, speed: 0.045 }, // where the title cast stands (anime/titlecast.js); a slow orbit until it is ready
};

// Village of Lanternrest. Building coords are ABSOLUTE world x,z. w = width (x), d = depth (z), h = wall height.
// world.js builds meshes + colliders from this list (kind decides the look), free to add fences/lamps/props.
export const VILLAGE = {
  id: 'lanternrest', name: 'Lanternrest', x: -20, z: 300, radius: 62, groundY: 10,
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
    { id: 'smithy',     kind: 'smithy',  x: -5,  z: 286.6, yaw: -1.45, w: 10, d: 9, h: 4.4, roof: '#5a5a6e', wall: '#e6d8c8', trim: '#3a3a48', sign: 'Flint & Daughter' },
    { id: 'starwell',   kind: 'tower',   x: 14,  z: 328, yaw: -2.0,   w: 9,  d: 9,  h: 11,  roof: '#6f5fd0', wall: '#eee6ff', trim: '#4a3f8a', sign: 'Starwell Observatory' },
    { id: 'house_a',    kind: 'house',   x: -32.5, z: 333.5, yaw: 1.75, w: 9, d: 8, h: 4.2, roof: '#e0a03a', wall: '#fff1d6', trim: '#8a5a3c' },
    { id: 'house_b',    kind: 'house',   x: -30.6, z: 320, yaw: 1.42, w: 8,  d: 8,  h: 4.2, roof: '#5fb86a', wall: '#fff6e6', trim: '#6b4a3a' },
    { id: 'house_c',    kind: 'house',   x: -9.2, z: 322, yaw: -1.72, w: 9,  d: 7,  h: 4.0, roof: '#d9603f', wall: '#fbead0', trim: '#8a5a3c' },
    { id: 'house_d',    kind: 'house',   x: -33, z: 283.6, yaw: 1.22, w: 8,  d: 7,  h: 4.0, roof: '#d0609a', wall: '#fff1d6', trim: '#6b4a3a' },
    { id: 'house_e',    kind: 'house',   x: 9,   z: 287.6, yaw: 0.12, w: 9,  d: 8,  h: 4.2, roof: '#3fb8b0', wall: '#fff6e6', trim: '#6b4a3a' },
    { id: 'house_f',    kind: 'house',   x: -6.6, z: 336.5, yaw: -1.2, w: 8, d: 7,  h: 4.0, roof: '#5a5a6e', wall: '#fbead0', trim: '#6b4a3a' },
    { id: 'house_g',    kind: 'house',   x: 2.6, z: 306, yaw: 2.98,   w: 8,  d: 7,  h: 4.0, roof: '#d0609a', wall: '#fff6e6', trim: '#8a5a3c' },
    { id: 'loomhouse',  kind: 'loomhouse', x: -8.6, z: 304, yaw: -1.6, w: 6.4, d: 4.8, h: 3.3, roof: '#8c5e8a', wall: '#e6d8c8', trim: '#6b4a3a' },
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

// Named places: quests.js emits 'area:entered' (banner + jingle) the first time each visit.
export const AREAS = [
  { id: 'lanternrest',  name: 'Lanternrest',            subtitle: 'Village of the Lantern Wardens', x: -20,  z: 300,  r: 70, music: 'village' },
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
  glint:     { id: 'glint',     name: 'Glint',     icon: 'glint',     desc: 'Chips of skyglass polished by many pockets. Lumenreach runs on them.' },
  starseeds: { id: 'starseeds', name: 'Starseeds', icon: 'starseed',  desc: 'Warm little lights that fall through the Hollow. The Starwell hums when you carry enough of them. Found only by adventuring.' },
  shards:    { id: 'shards',    name: 'Hollow Shards', icon: 'shard', desc: 'Splinters of the missing sky. Offer them at the Skyloom.' },
};
