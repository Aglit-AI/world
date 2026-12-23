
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
    bio: 'Newest of the Lantern Wardens and the fastest courier Dwampville ever had, mostly because he never ' +
         'remembers to stop. Carries a blade that smoulders when he gets excited, which is always.',
    quote: 'If a dwamp has gone out, somebody has to go and light it. Might as well be somebody quick!',
    colors: { primary: '#e8432e', secondary: '#fff1d6', accent: '#ffc83a', ui: '#ff6a3d' },
    model: {
      height: 1.58, headScale: 1.12, build: 'slim', skin: '#ffe0c4',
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
      name: 'Rising Wheel', desc: 'Spins up off the ground, slashing everything around her twice.' },
    plunge: { mult: 1.5, radius: 3.4, poise: 45 },
    skill: {
      id: 'kindle_rush', name: 'Kindle Rush', cd: 6, energy: 10, element: 'ember',
      anim: 'skill', dur: 0.55, cancel: 0.42, iframes: [0, 0.3], motion: { t0: 0.05, t1: 0.3, dist: 7.5 },
      hits: [{ t: 0.18, mult: 1.6, shape: { type: 'line', length: 8.5, width: 2.6 }, element: 'ember', poise: 35, heavy: true }],
      effects: [{ kind: 'infuse', element: 'ember', dur: 8 }],
      desc: 'Dashes straight through her foes in a line of fire (160% ATK as Ember). For 8 s afterwards her blade ' +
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
      effects: [{ kind: 'shield', hpFrac: 0.16, atkScale: 1.2, dur: 12, element: 'bloom' }],
      desc: 'Plants the glaive: a ring of briars lashes out (120% ATK as Bloom) and a petal ward shields the ' +
            'active hero for 16% of Maren\'s max HP + 120% of her ATK. The ward lasts 12 s and follows a switch.',
    },
    ult: {
      id: 'garden_of_returning', name: 'Garden of Returning', cost: 80, cd: 20, element: 'bloom',
      anim: 'ult', dur: 1.4, cancel: 1.2, iframes: [0, 1.3],
      hits: [{ t: 0.8, mult: 2.4, shape: { type: 'circle', radius: 9, offset: 0 }, element: 'bloom', poise: 80, heavy: true }],
      effects: [{ kind: 'field', at: 'self', radius: 9, dur: 10, tick: 1.0, mult: 0.6, element: 'bloom', healFrac: 0.04,
                  statuses: [{ id: 'rooted', dur: 2.0, once: true }], delay: 0.9 }],
      desc: 'A whole garden comes up at once: 240% ATK as Bloom and roots on everything nearby. For 10 s the ' +
            'garden heals the active hero for 4% max HP per second and its thorns keep cutting (60% ATK).',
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
  skyiron_ore:     it('skyiron_ore', 'Skyiron Ore', 'material', 2, 'ore', 'Dull grey until struck, then it rings like a bell. Weapon upgrade material.', { price: 60 }),
  starsteel_ingot: it('starsteel_ingot', 'Starsteel Ingot', 'material', 3, 'ingot', 'Skyiron folded with starlight. Jo charges extra for the folding.', { price: 320 }),
  hollow_core:     it('hollow_core', 'Hollow Core', 'material', 4, 'core', 'The cold lantern at the centre of a Glasswright. Needed for master-level upgrades.', { sell: 400 }),
  crown_fragment:  it('crown_fragment', 'Fragment of the Crown', 'material', 5, 'crown', 'A sliver of the Unlit Crown. Unlocks the final rank of a technique.', { sell: 900 }),
  gleam_dust:      it('gleam_dust', 'Gleam Dust', 'material', 2, 'dust', 'What is left when a relic is polished. Used to polish other relics.', { price: 80 }),
  insight_scroll:  it('insight_scroll', 'Insight Scroll', 'scroll', 3, 'scroll', 'Notes from Wardens past. Used to improve skills and ultimates.', { sell: 150 }),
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
  wild_egg:        it('wild_egg', 'Speckled Egg', 'gather', 1, 'egg', 'Left in unattended nests by the hill-quail. The quail are very forgetful.', { price: 16 }),
  pine_nut:        it('pine_nut', 'Bluepine Nut', 'gather', 1, 'nut', 'Resinous and rich. The squirrels of Pinecrown consider this theft.', { price: 16 }),
  honeycomb:       it('honeycomb', 'Ridge Honeycomb', 'gather', 2, 'honey', 'Highland bees make it from pine blossom. Dark and smoky.', { price: 34 }),
  glowcap:         it('glowcap', 'Glowcap', 'gather', 2, 'mushroom', 'A marsh mushroom that glows teal. Safe to eat; alarming to digest.', { price: 30 }),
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
  lanternrest_feast: it('lanternrest_feast', 'Dwampville Feast', 'food', 4, 'feast', 'Everything good on one table. Heals the party for 45% HP and grants ATK +10%, DEF +10% for 5 minutes.', { price: 700, use: { heal: { frac: 0.45, flat: 300 }, buff: { id: 'food_feast', name: 'Well Fed', dur: 300, stats: { atkPct: 0.10, defPct: 0.10 } }, target: 'party' } }),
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
    { item: 'lore_leaf', price: 120, stock: 5 }, { item: 'lore_folio', price: 520, stock: 2 }, { item: 'insight_scroll', price: 800, stock: 1 },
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
