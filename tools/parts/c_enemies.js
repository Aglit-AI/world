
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
      atk('swipe', 'melee', { range: [0, 2.2], windup: 0.45, recover: 0.7, cd: 1.6, dmg: 1.0, arc: 1.8, reach: 2.0 }),
      atk('hop', 'lunge', { range: [3, 6.5], windup: 0.55, active: 0.3, recover: 0.8, cd: 4.5, dmg: 1.3, dist: 5, arc: 1.6, reach: 1.8 }),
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
      atk('shove', 'melee', { range: [0, 2], windup: 0.35, recover: 0.8, cd: 3, dmg: 0.6, arc: 1.6, reach: 1.8 }),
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
    drops: [{ id: 'cracked_mask', chance: 1, min: 3, max: 5 }, { id: 'skyiron_ore', chance: 1, min: 1, max: 3 }, { id: 'lore_leaf', chance: 0.6, min: 1, max: 1 }, { id: 'gleam_dust', chance: 0.4, min: 1, max: 2 }],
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
      atk('bite', 'melee', { range: [0, 2.4], windup: 0.35, recover: 0.6, cd: 1.8, weight: 2, dmg: 0.9, element: 'none', arc: 1.6, reach: 2.2 }),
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
      atk('snap', 'melee', { range: [0, 2.6], windup: 0.4, recover: 0.7, cd: 2, weight: 2, dmg: 1.1, arc: 1.8, reach: 2.4 }),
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
      atk('cleave', 'melee', { range: [0, 5], windup: 0.8, recover: 1.0, cd: 2.6, weight: 3, dmg: 1.3, element: 'lumen', arc: 2.8, reach: 4.6 }),
      atk('pound', 'slam', { range: [0, 6], windup: 1.1, recover: 1.3, cd: 6, weight: 2, dmg: 1.6, element: 'lumen', radius: 5, ring: { speed: 10, maxR: 12, width: 1.3 } }),
      atk('lance', 'beam', { range: [6, 22], windup: 1.2, active: 0.5, recover: 1.2, cd: 8, weight: 2, dmg: 1.8, element: 'lumen', length: 24, width: 2.0 }),
      atk('whirl', 'spin', { range: [0, 7], windup: 0.9, active: 2.2, recover: 1.5, cd: 12, weight: 1, dmg: 0.7, element: 'lumen', radius: 4.4, ticks: 5, moveSpeed: 3.5 }),
    ],
    drops: [{ id: 'hollow_core', chance: 1, min: 1, max: 1 }, { id: 'starsteel_ingot', chance: 0.8, min: 1, max: 2 }, { id: 'lore_folio', chance: 0.5, min: 1, max: 1 }, { id: 'insight_scroll', chance: 0.35, min: 1, max: 1 }],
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
    level: 16, hp: 1900, atk: 120, def: 70, poise: 400, speed: 3.2, turn: 2.2, radius: 3.0, height: 4.5,
    aggro: 34, leash: 60, xp: 900, glint: [600, 800], resist: { bloom: 0.7, tide: 0.5, ember: -0.25 }, shield: null,
    arena: { x: 372, z: 300, r: 26, leash: 55 }, requires: null, respawnDays: 1, music: 'boss_bramblemaw',
    attacks: [
      atk('chomp', 'melee', { range: [0, 6.5], windup: 0.8, recover: 1.0, cd: 2.4, weight: 3, dmg: 1.2, arc: 2.2, reach: 6.0 }),
      atk('bellyflop', 'slam', { range: [0, 9], windup: 1.2, recover: 1.5, cd: 7, weight: 2, dmg: 1.7, element: 'tide', radius: 7.5, ring: { speed: 11, maxR: 18, width: 1.5 } }),
      atk('sporeLob', 'rain', { range: [6, 30], windup: 0.9, active: 2.4, recover: 0.9, cd: 9, weight: 2, dmg: 1.1, element: 'bloom', count: 6, radius: 3.2, spreadR: 9, interval: 0.4 }),
      atk('tongue', 'beam', { range: [6, 20], windup: 0.9, active: 0.3, recover: 1.1, cd: 6, weight: 2, dmg: 1.4, element: 'tide', length: 20, width: 2.4 }),
      atk('hatch', 'summon', { range: [0, 40], windup: 1.4, recover: 1.0, cd: 26, weight: 1, dmg: 0, adds: [{ def: 'puffcap_popper', count: 3 }], max: 4 }),
      atk('thrash', 'spin', { range: [0, 9], windup: 1.0, active: 2.6, recover: 1.8, cd: 14, weight: 1, dmg: 0.8, element: 'bloom', radius: 7, ticks: 6, moveSpeed: 4 }),
      atk('rootwall', 'nova', { range: [0, 40], windup: 1.2, recover: 1.2, cd: 16, weight: 1, dmg: 1.0, element: 'bloom', rings: 2, interval: 0.9, speed: 10, maxR: 24, width: 1.5 }),
    ],
    phases: [
      { at: 1.0, name: 'Lord of the Wallow', attacks: ['chomp', 'bellyflop', 'sporeLob', 'tongue'], speedMul: 1.0, intro: 2.2,
        line: 'The pond stands up. It turns out most of the pond was Bramblemaw.' },
      { at: 0.5, name: 'In Full Thorn', attacks: ['chomp', 'bellyflop', 'sporeLob', 'tongue', 'hatch', 'thrash', 'rootwall'], speedMul: 1.25, intro: 2.0,
        line: 'Thorns burst along its back. It looks, if anything, pleased.', shield: { element: 'bloom', hpFrac: 0.12 } },
    ],
    drops: [{ id: 'bramble_heart', chance: 1, min: 1, max: 1 }, { id: 'starsteel_ingot', chance: 1, min: 2, max: 3 }, { id: 'lore_folio', chance: 1, min: 1, max: 2 },
            { id: 'insight_scroll', chance: 1, min: 1, max: 2 }, { id: 'relic:sprig_of_first_spring', chance: 0.5, min: 1, max: 1 }, { id: 'relic:tidewoven_band', chance: 0.5, min: 1, max: 1 }],
    starseeds: 30,
    model: { kind: 'bramblemaw', scale: 1.0, colors: { body: '#3f7a5a', belly: '#d8e6a8', bramble: '#256b3a', thorn: '#f7e6c8', flower: '#ff8fb0', eye: '#fff27a', mouth: '#c8405a' },
      notes: 'A house-sized toad-like marsh beast: wide grinning mouth, small eyes far apart, back overgrown with a briar thicket and one enormous pink flower that opens in phase 2. Stubby legs, heavy belly.' },
    desc: 'Older than the boardwalk and wider than the inn. Sleeps in the deepest wallow and wakes up hungry.',
  },
  noctyra: {
    id: 'noctyra', name: 'Noctyra', title: 'The Unlit Crown', tag: 'boss', ai: 'boss', boss: true, element: 'lumen',
    level: 28, hp: 2400, atk: 135, def: 90, poise: 500, speed: 4.4, turn: 3.2, radius: 1.6, height: 4.2, hover: 0.8,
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
      atk('attendants', 'summon', { range: [0, 40], windup: 1.4, recover: 1.0, cd: 30, weight: 1, dmg: 0, adds: [{ def: 'driftwisp', count: 2 }, { def: 'cinderkin_scrapper', count: 2 }], max: 4 }),
      // phase 3 - "The Unlit Star" (Lumen)
      atk('starfall', 'volley', { range: [0, 40], windup: 1.0, active: 2.4, recover: 1.2, cd: 9, weight: 3, dmg: 0.9, element: 'lumen', waves: 4, perWave: 14, speed: 9, radius: 0.5, life: 3.6, spin: 0.22, interval: 0.6, visual: 'starBolt' }),
      atk('hollowing', 'pull', { range: [0, 40], windup: 0.9, active: 2.2, recover: 1.6, cd: 16, weight: 2, dmg: 2.4, element: 'lumen', radius: 22, strength: 7, then: { radius: 8 } }),
      atk('crownbeam', 'beam', { range: [4, 34], windup: 0.9, active: 0.5, recover: 0.9, cd: 6, weight: 2, dmg: 1.9, element: 'lumen', length: 34, width: 3.0 }),
    ],
    phases: [
      { at: 1.0, name: 'Eclipse', element: 'rime', attacks: ['glaive', 'blink', 'shards', 'thunderfall'], speedMul: 1.0, intro: 3.0,
        line: 'NOCTYRA: Another lamplighter. You hold up a sky that is already gone.' },
      { at: 0.66, name: 'Ember of the Fallen', element: 'ember', attacks: ['glaive', 'blink', 'sunwheel', 'cinderRings', 'meteor', 'attendants'], speedMul: 1.15, intro: 2.4,
        line: 'NOCTYRA: I was the dawn here once. Let me show you what is left of it.', shield: { element: 'ember', hpFrac: 0.08 } },
      { at: 0.33, name: 'The Unlit Star', element: 'lumen', attacks: ['glaive', 'blink', 'thunderfall', 'cinderRings', 'starfall', 'hollowing', 'crownbeam'], speedMul: 1.3, intro: 2.8,
        line: 'NOCTYRA: Then come. See the Hollow from the inside.', shield: { element: 'lumen', hpFrac: 0.1 }, dimArena: true },
    ],
    drops: [{ id: 'crown_fragment', chance: 1, min: 1, max: 2 }, { id: 'hollow_core', chance: 1, min: 2, max: 3 }, { id: 'lore_tome', chance: 1, min: 1, max: 1 },
            { id: 'insight_scroll', chance: 1, min: 2, max: 3 }, { id: 'relic:sigil_of_the_unblinking', chance: 0.4, min: 1, max: 1 }, { id: 'relic:hollow_star_fragment', chance: 0.4, min: 1, max: 1 }],
    starseeds: 80,
    model: { kind: 'noctyra', scale: 1.0, colors: { armor: '#1e1a3a', trim: '#ffe9a8', glass: '#c9b8ff', halo: '#ffffff', cloak: '#2a2460', cloakInner: '#6f5fd0', eye: '#ffe9a8', p2: '#ff8a3a', p3: '#ffffff' },
      notes: 'A tall, slender floating guardian in dark-glass armour with a long tattered star-map cloak, a broken half-ring halo for a crown and six blade-shaped glass shards hovering behind like wings. Faceless helm with one vertical slit of light. Wields a crescent glaive of light. Glow colour shifts per phase.' },
    desc: 'The guardian star that once sat in the Hollow. It fell with the temple, went dark, and has been waiting at the top ever since for someone to argue with.',
  },
};

/** Lookup for any enemy or boss definition by id. */
export function enemyDef(id) { return ENEMIES[id] || BOSSES[id] || null; }
