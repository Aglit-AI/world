// =============================================================================
// Lumenreach: Shards of the Hollow Sky - huntdata.js
// ALL content of the big-beast layer ("Writs"): tuning, places, beasts, signs, contracts, materials, tools,
// suppers, weapons, harness sets, field book, strings. Pure data + tiny pure helpers. No three import; runs in Node.
//
// IMPORTING THIS MODULE REGISTERS the hunt items / weapons / music cues into data.js's ITEMS, WEAPONS and
// MUSIC_CUES (idempotent). That must happen before any save is applied, which a static import guarantees.
// Conventions as everywhere: metres, seconds, radians; yaw 0 = +Z; +X east, +Z south; stats are fractions (0.1 = 10%).
// The meaning of every field is specified in HUNT.md. Check with: node tools/validate-hunt.mjs
// =============================================================================
import { on, reservedZones, gatherNodes } from './core.js';
import { ITEMS, WEAPONS, MUSIC_CUES } from './data.js';

const freeze = Object.freeze;

// -----------------------------------------------------------------------------
// 1. TUNING (every number of the hunt rules; modules must not hard-code their own copies)
// -----------------------------------------------------------------------------
export const HUNT_TUNE = {
  saveVersion: 1,
  coreId: 900001,                      // G.enemies id of the single beast entity
  // --- what kind of blow each weapon type lands (index into part.zone: edge / haft / point)
  blow: { sword: 'edge', glaive: 'edge', spear: 'point', bow: 'point', focus: 'haft' },
  blowOverride: { 'maren:n4': 'haft', 'maren:plunge': 'haft', 'sorrel:plunge': 'haft' }, // '<hero>:<anim or kind>'
  // how much of the part's zone a hit feels (the rest counts as 1.0): bursts and fields care less where they land
  zoneShare: { normal: 1, charged: 1, plunge: 1, skill: 0.6, ult: 0.5, field: 0.35, dot: 0, reaction: 0.35, drone: 0.6, orbit: 0.6, proc: 0.5 },
  zoneShareDefault: 0.5,
  // damage-number quality by the multiplier the blow met
  quality: [
    { id: 'tender',   min: 1.20, color: '#ffc83a', scale: 1.28, label: 'Tender' },
    { id: 'solid',    min: 0.80, color: '#fff8ea', scale: 1.0,  label: 'Solid' },
    { id: 'glancing', min: 0.40, color: '#b9c0d8', scale: 0.88, label: 'Glancing' },
    { id: 'warded',   min: 0,    color: '#7f86a0', scale: 0.76, label: 'Warded' },
  ],
  // --- reach: a melee swing touches a part whose lowest point is at most this far above the hero's feet
  reach: { melee: 3.2, plunge: 6.0, below: 1.5 },
  focusHold: 0.35,                     // s a chosen part stays the focus before proximity may move it
  // --- commitment (applied from 'action:start' through G.player.dashCdT)
  commit: { margin: 0.05, normal: 1, charged: 1, skill: 0, ult: 0 },   // 1 = no dash until the last hit of the action is out
  dodge: { iframeBonus: 0.04, perfect: 0.14, perfectStamina: 12 },
  // --- hit-stop / shake by event
  stop: { tender: 0.045, heavy: 0.07, flinch: 0.08, trip: 0.10, topple: 0.12, break: 0.16, sever: 0.22, quell: 0.45 },
  shake: { step: 0.05, slam: 0.32, roar: 0.4, break: 0.35, topple: 0.45, crash: 0.5 },
  stepShakeRange: 22,
  // --- wounds
  flinchGrowth: 1.25, tripGrowth: 1.3, toppleGrowth: 1.35, breakStuns: 1.1,
  steady: 18, firm: 6,                 // s on its feet after a fall / after a flinch in which nothing of that kind gets it again (breaking a part always does)
  flinchDur: 1.0, tripDur: 4.5, toppleDur: 7.0, crashDur: 5.0, wingCrashDur: 6.0,
  openMul: 1.10,                       // damage multiplier while tripped / toppled / bound (on top of the zone)
  sneakMul: 2.5, wakeMul: 2.0,         // first hit on an unaware beast / on a sleeping one
  // plunges and vaults (a jump attack over a back) fill a topple meter; need x toppleGrowth^times. reach / up: how near and how high a
  // back may be for a vault, hop: m/s back into the air, gap: s between two vaults
  cling: { plunge: 36, need: 100, decay: 1.5, reach: 1.0, up: 2.4, minAir: 0.5, hop: 6.5, gap: 0.8 },
  // --- temper of the beast
  anger: { need: 0.12, growth: 1.2, decay: 0.004, dur: 70, speed: 1.15, wind: 0.85, dmg: 1.15, rest: [0.45, 0.85] },
  calmRest: [0.75, 1.5],               // pause between recovery and the next windup
  minWind: 0.42,                       // hard floor after every multiplier
  vigor: { max: 100, regen: 1.6, windedDur: 15, wind: 1.3, rec: 1.6, turn: 0.6, speed: 0.7, afterRage: true },
  limpAt: 0.20, limpSpeed: 0.72, sleepRegen: 0.0025, sleepMax: 40, forceWakeR: 4,
  roarR: 11, cower: 0.55,
  // --- statuses ("tolls")
  toll: { need: 100, growth: 1.35, decay: 1.2,
    build: { normal: 6, charged: 14, plunge: 14, skill: 18, ult: 40, field: 4, dot: 0, reaction: 10, drone: 4, orbit: 4, proc: 6 },
    stars: [0, 0.5, 1, 1.5], physical: 0, headDaze: { heavy: 16, haft: 5, need: 100 } },
  // --- parrying. The timed defence of src/systems (G.sys.defence, SYSTEMS.md 6) IS the hunt's guard: same key, same glint.
  // The hunt adds what a parry is worth against a beast, one habit per hero. fallback = used only while G.sys.defence is missing.
  guard: {
    parryDaze: 0.5, cleanVigor: 3,       // daze per point of parry poise; vigor the beast loses to a clean dodge
    fallback: { window: 0.25, perfect: 0.10, whiff: 0.35 },
    maren:  { kind: 'brace',   name: 'Brace',       after: 0.2, chip: 0.15, stamina: 12, staminaPerDmg: 10, arc: 2.2, move: 0.35, text: 'Keep the parry held and she plants the glaive: only 15% of a blow from the front comes through, at the price of stamina.' },
    sorrel: { kind: 'riposte', name: 'Riposte',     mul: 1.35, dur: 3, text: 'After a parry, three seconds of sword hits bite 35% deeper.' },
    niv:    { kind: 'spring',  name: 'Light Feet',  stamina: 25, partDmg: 0.35, dur: 3, text: 'A parry gives back 25 stamina, and for three seconds her arrows crack parts 35% faster.' },
    tock:   { kind: 'static',  name: 'Loose Wiring', toll: ['volt', 20], text: 'Whatever he parries gets a mild shock, and a note from Tock saying sorry.' },
  },
  // --- Temper (weapon edge), one gauge per hero
  temper: { max: 100, start: 100,
    tiers: [
      { id: 'bright', name: 'Bright', min: 75, atk: 0.08, recoil: false, color: '#ffe27a' },
      { id: 'true',   name: 'True',   min: 40, atk: 0,    recoil: false, color: '#f4efe6' },
      { id: 'dulled', name: 'Dulled', min: 15, atk: -0.12, recoil: true, color: '#c98a5a' },
      { id: 'spent',  name: 'Spent',  min: 0,  atk: -0.30, recoil: true, color: '#8a5a5a' },
    ],
    wearByZone: [[0.80, 0.5], [0.55, 1], [0.35, 2], [0, 3]],      // [zone multiplier at least, wear per hit]
    weapon: { sword: 1, glaive: 1.2, spear: 1, bow: 0.5, focus: 0.4 },
    recoilStun: 0.34, hone: { stroke: 0.65, strokes: 3, gain: 17, move: 0.35 } },
  // --- tracking
  trail: { need: 100, watch: 2, watchR: 60, lampwardMin: 25, senseR: 34, pulseCd: 6, readR: 2.4, signs: [10, 14], livePrints: 64, freshDecay: 0 },
  // --- contract rules
  wicks: 3, gleanBody: 3, gleanTail: 1, gleanHold: 1.1, quellTime: 60, carcassR: 5.5,
  // a failed or abandoned writ keeps everything already gathered; no reward glint or reward rolls are paid
  hard: { hp: 1.45, atk: 1.18, speed: 1.06, xp: 1.6, glint: 1.7, gallBonus: 0.05 },
  size: { min: 0.9, max: 1.16, runt: 0.93, giant: 1.13 }, // cosmetic scale; stamps for the Field Book
  partyLevelNote: 4,                   // a contract is flagged "hard going" when party level < beast level - 4
  camera: { pull: 0.3, max: 6, base: 1.6 },
  hud: { feedMax: 4, floatMax: 40 },
};

/** Physical kinds of blow, in the order used by part.zone. */
export const BLOWS = ['edge', 'haft', 'point'];
export const BLOW_NAMES = { edge: 'Edge', haft: 'Haft', point: 'Point' };
export const BLOW_TEXT = { edge: 'Swords and glaives', haft: 'Foci, plunges, heavy sweeps', point: 'Arrows' };

/** Status build-ups ("tolls"), one per element plus Daze. id === element (or 'daze'). */
export const TOLLS = {
  ember: { id: 'ember', name: 'Flashover',  color: '#ff6a3d', dur: 0,   effect: 'burst',  frac: 0.030, partDmg: 420, text: 'The fire gets under the skin and goes off at once: a burst of damage that also cracks the nearest part.' },
  rime:  { id: 'rime',  name: 'Stillfrost', color: '#7fd8ff', dur: 4.0, effect: 'hold',   mul: 1.5, text: 'Frozen mid-stride for four seconds. A heavy blow breaks the ice early, and that one lands half again as hard.' },
  volt:  { id: 'volt',  name: 'Lockjolt',   color: '#c18bff', dur: 5.0, effect: 'bind',   text: 'Every muscle argues with every other. It cannot move or strike for five seconds.' },
  bloom: { id: 'bloom', name: 'Drowse',     color: '#7be06a', dur: 24,  effect: 'sleep',  mul: 2.5, text: 'Pollen-heavy eyes. It lies down and sleeps until struck, and the first blow counts for two and a half.' },
  tide:  { id: 'tide',  name: 'Waterlog',   color: '#3fa7ff', dur: 26,  effect: 'slow',   speed: 0.78, wind: 1.15, vigor: 2, text: 'Soaked to the marrow: slower on its feet, slower to strike and twice as quick to tire.' },
  lumen: { id: 'lumen', name: 'Starstruck', color: '#ffe9a8', dur: 12,  effect: 'dazzle', tender: 0.12, text: 'It swings at afterimages for twelve seconds, and its soft places glow: tender hits deal 12% more.' },
  daze:  { id: 'daze',  name: 'Daze',       color: '#fff27a', dur: 5.5, effect: 'topple', text: 'Heavy blows and blunt ones to the head add up. Enough of them and the whole animal sits down.' },
};

/** Perk keys used by harness sets, suppers, weapons and writ modifiers. v => text. HUNT.md says who applies which. */
const pct = (v) => (v > 0 ? '+' : '') + Math.round(v * 100) + '%';
export const PERKS = {
  wick:      { name: 'Spare Wick',      text: (v) => 'The party can fall ' + (v === 1 ? 'once' : v + ' times') + ' more before the writ is lost.' },
  glean:     { name: 'Careful Hands',   text: (v) => 'Glean ' + (v === 1 ? 'one extra piece' : v + ' extra pieces') + ' from the body.' },
  sense:     { name: 'Good Nose',       text: (v) => 'Signs teach ' + Math.round(v * 100) + '% more Trailsense.' },
  wear:      { name: 'Oiled Edge',      text: (v) => 'Temper wears ' + Math.round(-v * 100) + '% slower.' },
  partDmg:   { name: 'Plate-Cracker',   text: (v) => pct(v) + ' damage toward breaking and severing parts.' },
  toll:      { name: 'Heavy Weather',   text: (v) => pct(v) + ' status build-up on beasts.' },
  tender:    { name: 'Soft Spots',      text: (v) => 'Tender hits deal ' + pct(v) + ' damage.' },
  open:      { name: 'While It Is Down', text: (v) => pct(v) + ' damage to a tripped, toppled or bound beast.' },
  roar:      { name: 'Wool in the Ears', text: () => 'Roars no longer make you cower.' },
  guard:     { name: 'Planted Feet',    text: (v) => 'Parries daze beasts ' + Math.round(v * 100) + '% more, and bracing costs that much less stamina.' },
  iframe:    { name: 'Slippery',        text: (v) => 'Dodges stay safe ' + v.toFixed(2) + ' s longer.' },
  heal:      { name: 'Good Medicine',   text: (v) => 'Tonics restore ' + Math.round(v * 100) + '% more.' },
  trap:      { name: 'Tight Knots',     text: (v) => 'Traps hold ' + Math.round(v * 100) + '% longer.' },
  hush:      { name: 'Soft Tread',      text: (v) => 'Beasts notice you from ' + Math.round(v * 100) + '% less far away.' },
  lowDmg:    { name: 'Back to the Wall', text: (v) => pct(v) + ' damage while below 40% HP.' },
  resistAll: { name: 'Weatherproof',    text: (v) => pct(v) + ' resistance to every element.' },
  cling:     { name: 'Burr-fingered',   text: (v) => 'Plunges and vaults onto a back build topple ' + Math.round(v * 100) + '% faster.' },
  tools:     { name: 'Deep Pockets',    text: (v) => 'Carry ' + v + ' more of every restocked tool.' },
  gall:      { name: 'Lucky Lantern',   text: (v) => pct(v) + ' chance of a gall when gleaning.' },
};

// -----------------------------------------------------------------------------
// 2. PLACES (all verified against the terrain by tools/validate-hunt.mjs)
// -----------------------------------------------------------------------------
/** The contract board and the gallwork bench in Dwampville. hunt.js nudges them off colliders with world.resolveCircle. */
export const HUNT_SLATE = { id: 'hunt_slate', name: 'The Beastwrit Slate', prompt: 'Read', x: -12, z: 354, yaw: Math.PI, radius: 1.4, unlock: { questDone: 'mq1' },
  lockedText: 'Captain Verrow has turned the slate to face the wall. "Dwamps first. Livestock later."' };
export const HUNT_BENCH = { id: 'hunt_bench', name: 'Gallwork Bench', prompt: 'Work galls', x: 1, z: 297, yaw: 1.2, radius: 1.2, unlock: { questDone: 'mq1' },
  lockedText: 'Brannoc has hung a cloth over it. The cloth is twitching.' };

/** Hunting grounds. r = radius of the open floor; stones = boulders a charging beast can crash into [x, z]. */
function area(id, name, biome, x, z, r, stones, blurb) { return { id, name, biome, x, z, r, stones, blurb }; }
export const HUNT_AREAS = {
  furrowfield:      area('furrowfield', 'Furrowfield', 'meadow', 104, 256, 21, [[85.1, 258.2], [122.9, 259.9], [118, 268.5], [88.8, 244.2]], 'Nobody planted these rows. Nobody has been brave enough to harvest them either.'),
  windmill_lea:     area('windmill_lea', 'Windmill Lea', 'meadow', 80, 134, 21, [[97.4, 140.8], [98.7, 130.8], [62.1, 140.7], [80.4, 115]], 'Flat grass below the mill, combed by the wind into a parting.'),
  stonefall_green:  area('stonefall_green', 'Stonefall Green', 'meadow', 144, 64, 19, [[153.2, 49.6], [160.3, 62.2], [128.2, 55.7], [137, 79.9]], 'Pieces of the Crown came down here in the first week. The grass has been polite about it.'),
  needlefall_shelf: area('needlefall_shelf', 'Needlefall Shelf', 'highlands', -268, 138, 20, [[-281.8, 125.7], [-277.4, 153.7], [-261.3, 155.7], [-258.2, 123.3]], 'Ankle-deep in blue needles, and springy as a mattress.'),
  kindled_rise:     area('kindled_rise', 'Kindled Rise', 'highlands', -272, 32, 20, [[-265.1, 15.3], [-287, 22.4], [-284.9, 43.7], [-273.6, 49.6]], 'Lightning is fond of this hill. The trees have learned to grow somewhere else.'),
  stillpine_saddle: area('stillpine_saddle', 'Stillpine Saddle', 'highlands', -160, -56, 19, [[-153.1, -40.3], [-171.3, -69.5], [-176.2, -52.3], [-166.6, -40.5]], 'A dip between two winds, where neither has ever quite arrived.'),
  reedglass_flats:  area('reedglass_flats', 'Reedglass Flats', 'marsh', 208, 216, 20, [[190.7, 214.9], [196.8, 202.7], [200, 231.7], [211.6, 199]], 'The reeds chime. It is lovely until they stop.'),
  lotus_shallows:   area('lotus_shallows', 'Lotus Shallows', 'marsh', 320, 280, 20, [[338.7, 280.5], [322.4, 298.1], [322.5, 262.3], [331.8, 294]], 'More pad than pond. Walk where the flowers are shut.'),
  southmere_bank:   area('southmere_bank', 'Southmere Bank', 'marsh', 216, 392, 20, [[217.7, 410.5], [204.6, 405.4], [233.6, 387.8], [198.2, 394.7]], 'Dry ground, by Glimmerfen standards. Your boots will disagree.'),
  drowned_steps:    area('drowned_steps', 'The Drowned Steps', 'marsh', 244, 330, 17, [[259.9, 328], [233, 341.4], [257.5, 338.2], [229.7, 323.4]], 'A stair that goes down into the water and, presumably, keeps going.'),
  cinder_shelf:     area('cinder_shelf', 'Cinder Shelf', 'badlands', 252, -35, 20, [[259.8, -50.4], [234.7, -41.1], [239.2, -20.8], [258.1, -18.4]], 'Warm enough underfoot to dry socks. Several expeditions have.'),
  coalpicker_flat:  area('coalpicker_flat', 'Coalpicker Flat', 'badlands', 192, -134, 20, [[178.5, -144.8], [206.9, -143.5], [204.8, -122.4], [174.2, -133]], 'Picked clean twice. Something keeps putting the coal back.'),
  kiln_floor:       area('kiln_floor', 'The Old Kiln Floor', 'badlands', 160, -192, 18, [[175.6, -196.5], [166.7, -206.2], [147.1, -200.7], [174.2, -184.3]], 'Bricks from a pottery nobody remembers. The biggest pot is asleep in the middle.'),
  foothold_snowfield: area('foothold_snowfield', 'Foothold Snowfield', 'peak', -146, -170, 19, [[-134.7, -182.6], [-138.4, -155.2], [-158.7, -158.5], [-154.6, -185.4]], 'The last place on the mountain where you can still smell somebody\'s stove.'),
  packrun_drift:    area('packrun_drift', 'Packrun Drift', 'peak', -222, -230, 19, [[-231.7, -216.7], [-205, -226.6], [-225.8, -246.9], [-210.2, -242]], 'Criss-crossed by paw prints that all turn round at the same spot.'),
  howling_flats:    area('howling_flats', 'The Howling Flats', 'peak', -288, -304, 20, [[-305.2, -297.2], [-298, -319.2], [-272.6, -295], [-283.2, -287.4]], 'Badly named. On the nights that matter there is no sound here at all.'),
  crownshadow_shelf: area('crownshadow_shelf', 'Crownshadow Shelf', 'crown', -64, -48, 17, [[-57.2, -33.9], [-67.7, -33.4], [-74.9, -57.7], [-78.2, -44]], 'Under the ruin, where noon comes twice a day and neither one is warm.'),
  north_lip:        area('north_lip', 'The North Lip', 'crown', -48, -102, 17, [[-60.2, -111.6], [-32.2, -101], [-40.9, -116], [-51.7, -116.6]], 'Glass gravel. Every step sounds like dropping a tray.'),
  underhang:        area('underhang', 'The Underhang', 'crown', 10, -122, 15, [[-2.2, -127.5], [24.1, -121.6], [5.8, -134.5], [15.8, -134.9]], 'The Crown leans out overhead. Best not to look up and do the sum.'),
  ashfall_verge:    area('ashfall_verge', 'Ashfall Verge', 'badlands', 104, -120, 18, [[119.7, -118.6], [102.5, -104.3], [98.6, -135.4], [91.7, -109.6]], 'Where Cinderscar blows up against the foot of the sky.'),
};

/** Bivouacs. Lit once by hand, then "Set out" goes straight there. fire = 'waypoint' fallback for the first walk. */
export const HUNT_CAMPS = {
  wf_windmill:  { id: 'wf_windmill',  name: 'Windmill Wayfire',  biome: 'meadow',    x: 76,   z: 185,  yaw: -2.4, waypoint: 'wl_meadow',    blurb: 'The mill creaks all night. You stop hearing it by the second cup.' },
  wf_pinegate:  { id: 'wf_pinegate',  name: 'Pinegate Wayfire',  biome: 'highlands', x: -222, z: 112,  yaw: 2.4,  waypoint: 'wl_ridge',     blurb: 'Somebody has carved the winners of a pine-cone tournament into the bench. It goes back sixty years.' },
  wf_boardwalk: { id: 'wf_boardwalk', name: 'Boardwalk Wayfire', biome: 'marsh',     x: 246,  z: 276,  yaw: -0.6, waypoint: 'wl_fen',       blurb: 'Built on stilts, then on taller stilts, then given up on and moved.' },
  wf_rimwatch:  { id: 'wf_rimwatch',  name: 'Rimwatch Wayfire',  biome: 'badlands',  x: 214,  z: -87,  yaw: 2.8,  waypoint: 'wl_cinder',    blurb: 'You do not need to light the fire so much as introduce the wood to the ground.' },
  wf_foothold:  { id: 'wf_foothold',  name: 'Foothold Wayfire',  biome: 'peak',      x: -120, z: -142, yaw: -2.4, waypoint: 'wl_peak_base', blurb: 'Hesper leaves soup. Nobody has ever caught her leaving soup.' },
  wf_crownside: { id: 'wf_crownside', name: 'Crownside Wayfire', biome: 'highlands', x: -134, z: -88,  yaw: 1.6,  waypoint: 'wl_peak_base', blurb: 'The smoke goes sideways, then up, then thinks better of it.' },
};

/** Ground a beast walks between grounds and camps: [x, z] polylines, slope < 0.57, never through reserved spots. Use routeBetween(). */
export const HUNT_ROUTES = {
  'wf_windmill>furrowfield': [[76, 185], [104, 256]],
  'wf_windmill>windmill_lea': [[76, 185], [80, 134]],
  'furrowfield>windmill_lea': [[104, 256], [80, 180], [80, 134]],
  'windmill_lea>stonefall_green': [[80, 134], [144, 64]],
  'furrowfield>stonefall_green': [[104, 256], [120, 172], [112, 156], [140, 68], [144, 64]],
  'wf_pinegate>needlefall_shelf': [[-222, 112], [-244, 116], [-268, 138]],
  'wf_pinegate>kindled_rise': [[-222, 112], [-272, 32]],
  'needlefall_shelf>kindled_rise': [[-268, 138], [-284, 68], [-272, 32]],
  'needlefall_shelf>stillpine_saddle': [[-268, 138], [-220, 72], [-160, -56]],
  'kindled_rise>stillpine_saddle': [[-272, 32], [-184, -28], [-160, -56]],
  'wf_boardwalk>reedglass_flats': [[246, 276], [216, 248], [208, 216]],
  'wf_boardwalk>lotus_shallows': [[246, 276], [320, 280]],
  'wf_boardwalk>southmere_bank': [[246, 276], [216, 320], [216, 392]],
  'reedglass_flats>lotus_shallows': [[208, 216], [260, 236], [320, 280]],
  'reedglass_flats>southmere_bank': [[208, 216], [220, 304], [216, 392]],
  'lotus_shallows>southmere_bank': [[320, 280], [264, 324], [216, 392]],
  'reedglass_flats>drowned_steps': [[208, 216], [224, 256], [252, 304], [244, 330]],
  'lotus_shallows>drowned_steps': [[320, 280], [244, 330]],
  'southmere_bank>drowned_steps': [[216, 392], [244, 330]],
  'wf_rimwatch>cinder_shelf': [[214, -87], [252, -35]],
  'wf_rimwatch>coalpicker_flat': [[214, -87], [192, -134]],
  'cinder_shelf>coalpicker_flat': [[252, -35], [192, -134]],
  'cinder_shelf>kiln_floor': [[252, -35], [160, -188], [160, -192]],
  'coalpicker_flat>kiln_floor': [[192, -134], [160, -192]],
  'wf_foothold>foothold_snowfield': [[-120, -142], [-146, -170]],
  'wf_foothold>packrun_drift': [[-120, -142], [-208, -216], [-222, -230]],
  'foothold_snowfield>packrun_drift': [[-146, -170], [-222, -230]],
  'foothold_snowfield>howling_flats': [[-146, -170], [-232, -240], [-288, -304]],
  'packrun_drift>howling_flats': [[-222, -230], [-288, -304]],
  'wf_crownside>crownshadow_shelf': [[-134, -88], [-72, -68], [-64, -48]],
  'wf_crownside>north_lip': [[-134, -88], [-48, -102]],
  'crownshadow_shelf>north_lip': [[-64, -48], [-48, -102]],
  'crownshadow_shelf>underhang': [[-64, -48], [10, -122]],
  'north_lip>underhang': [[-48, -102], [10, -122]],
  'wf_crownside>stillpine_saddle': [[-134, -88], [-160, -56]],
  'crownshadow_shelf>stillpine_saddle': [[-64, -48], [-144, -56], [-160, -56]],
  'stillpine_saddle>foothold_snowfield': [[-160, -56], [-160, -144], [-146, -170]],
  'crownshadow_shelf>foothold_snowfield': [[-64, -48], [-108, -136], [-146, -170]],
  'crownshadow_shelf>ashfall_verge': [[-64, -48], [0, -104], [88, -116], [104, -120]],
  'foothold_snowfield>ashfall_verge': [[-146, -170], [88, -120], [104, -120]],
  'stillpine_saddle>ashfall_verge': [[-160, -56], [-72, -100], [16, -108], [104, -120]],
};
const _routeCache = new Map();
/** Polyline from place a to place b (ids of HUNT_AREAS / HUNT_CAMPS) in walking order, or null. Cached: do not mutate. */
export function routeBetween(a, b) {
  const k = a + '>' + b;
  let r = _routeCache.get(k);
  if (r !== undefined) return r;
  const back = HUNT_ROUTES[b + '>' + a];
  r = HUNT_ROUTES[k] || (back ? back.slice().reverse() : null);
  _routeCache.set(k, r);
  return r;
}
/** Position record of any hunt place id. */
export function placeOf(id) { return HUNT_AREAS[id] || HUNT_CAMPS[id] || null; }

/** Useful scenery. One use per writ (charges), re-armed on the next. trigger: how it goes off. */
export const HAZARD_KINDS = {
  cairn:     { id: 'cairn', name: 'Hanging Cairn', element: 'none', hits: 3, radius: 4.6, warn: 1.0, dmgFrac: 0.028, toll: null, topple: true, heroDmg: 0.35, height: 6.5, strike: { y: 1.2, r: 1.3 }, icon: 'ore',
    text: 'Seven boulders and one bad idea. Three solid hits, or one careless beast, brings the lot down.' },
  snarevine: { id: 'snarevine', name: 'Snarevine Thicket', element: 'bloom', hits: 0, radius: 3.6, warn: 0, dmgFrac: 0, bind: 6.5, heroSlow: 0.5, height: 0.9, strike: null, icon: 'leaf',
    text: 'It ignores anything lighter than a cart. Lead a beast across and it will not let go for a while.' },
  glowmire:  { id: 'glowmire', name: 'Glowmire Pool', element: 'tide', hits: 1, needs: 'volt', radius: 5.2, warn: 0.5, dmgFrac: 0.018, toll: ['volt', 70], heroDmg: 0.15, height: 0.4, strike: { y: 0.3, r: 1.8 }, icon: 'drop',
    text: 'Conducts beautifully. Strike it with Volt while something large is standing in it.' },
  vent:      { id: 'vent', name: 'Cinder Vent', element: 'ember', hits: 2, radius: 4.8, warn: 0.9, dmgFrac: 0.024, toll: ['ember', 60], heroDmg: 0.35, height: 1.2, strike: { y: 0.6, r: 1.3 }, icon: 'ember',
    text: 'Knock the crust off and stand well back. It has been holding that breath for years.' },
  rimeshelf: { id: 'rimeshelf', name: 'Rime Shelf', element: 'rime', hits: 1, needs: 'ember', radius: 5.0, warn: 0.8, dmgFrac: 0.022, toll: ['rime', 70], heroDmg: 0.3, height: 7, strike: { y: 1.4, r: 1.6 }, icon: 'rime',
    text: 'A ton of ice on a pillar of older ice. It has strong feelings about Ember.' },
  prism:     { id: 'prism', name: 'Skyglass Prism', element: 'lumen', hits: 1, radius: 16, width: 2.2, warn: 0.7, dmgFrac: 0.022, toll: ['lumen', 80], heroDmg: 0, height: 3.4, strike: { y: 1.4, r: 1.2 }, icon: 'lumen',
    text: 'Feed it any element and it turns round and gives a brighter one to whoever is biggest.' },
};
function hz(kind, areaId, x, z) { return { id: 'hz_' + areaId + '_' + kind, kind, area: areaId, x, z }; }
export const HUNT_HAZARDS = [
  hz('cairn', 'furrowfield', 102.6, 267), hz('snarevine', 'furrowfield', 113.9, 252),
  hz('snarevine', 'windmill_lea', 68.7, 131.3), hz('cairn', 'windmill_lea', 87.5, 143.1),
  hz('cairn', 'stonefall_green', 137.3, 57.3), hz('prism', 'stonefall_green', 153.3, 69.2),
  hz('cairn', 'needlefall_shelf', -256.3, 137.1), hz('snarevine', 'needlefall_shelf', -278, 141.9),
  hz('cairn', 'kindled_rise', -273.1, 21.6), hz('snarevine', 'kindled_rise', -261.7, 31.4),
  hz('cairn', 'stillpine_saddle', -168.8, -60.3), hz('snarevine', 'stillpine_saddle', -151.9, -50.2),
  hz('glowmire', 'reedglass_flats', 217.9, 212.5), hz('snarevine', 'reedglass_flats', 199.4, 222.3),
  hz('glowmire', 'lotus_shallows', 314.8, 270.1), hz('snarevine', 'lotus_shallows', 315.4, 289.8),
  hz('snarevine', 'southmere_bank', 226.6, 393.7), hz('cairn', 'southmere_bank', 210.6, 383.3),
  hz('glowmire', 'drowned_steps', 244.9, 338.8),
  hz('vent', 'cinder_shelf', 245.8, -25.4), hz('cairn', 'cinder_shelf', 252.3, -46.7),
  hz('vent', 'coalpicker_flat', 192.9, -144.6), hz('cairn', 'coalpicker_flat', 202.7, -132.9),
  hz('cairn', 'kiln_floor', 156.6, -201.3), hz('vent', 'kiln_floor', 155.5, -183),
  hz('rimeshelf', 'foothold_snowfield', -143.7, -179.4), hz('cairn', 'foothold_snowfield', -156.1, -170.1),
  hz('rimeshelf', 'packrun_drift', -219.4, -239.3), hz('cairn', 'packrun_drift', -221.2, -219.5),
  hz('rimeshelf', 'howling_flats', -292.8, -294.5), hz('cairn', 'howling_flats', -289.7, -314.4),
  hz('prism', 'crownshadow_shelf', -55.1, -48),
  hz('prism', 'north_lip', -41.8, -94.2), hz('cairn', 'north_lip', -55.4, -95.9),
  hz('prism', 'underhang', 14.2, -115.2),
  hz('vent', 'ashfall_verge', 112.8, -125.1), hz('cairn', 'ashfall_verge', 95.4, -125.7),
];

// -----------------------------------------------------------------------------
// 3. BEASTS
// -----------------------------------------------------------------------------
// part(id, name, bone, r, len, zone:[edge, haft, point], o)
//   o.el {element: factor}  local override of beast.elem     o.flinch / o.trip   damage that makes it flinch / fall over
//   o.brk [hp, hp2..]       break stages                     o.sever hp          cut off (edge and point blows only)
//   o.after [e,h,p]         zone once broken                 o.open [e,h,p]      zone while the beast is toppled
//   o.onBreak { disable:[attackId], weaken:{attackId:{dmg,reach,drop:[opIndex],rec}}, set:{flag:true}, topple, say }
//   o.back true = plunge / cling target                      o.when 'flag'       only hittable while beast.flags[flag]
function part(id, name, bone, r, len, zone, o) {
  return Object.assign({ id, name, bone, r, len, zone, el: null, flinch: 0, trip: 0, brk: null, sever: 0, after: null, open: null, onBreak: null, back: false, when: null, drop: null }, o || {});
}
/** The same part on both sides: ids get 'L' / 'R'. */
function pair(id, name, bone, r, len, zone, o) {
  return [part(id + 'L', 'Left ' + name, bone + 'L', r, len, zone, o), part(id + 'R', 'Right ' + name, bone + 'R', r, len, zone, o)];
}
// atk(id, name, clip, o): wind -> active -> rec. ops run at `t` seconds after the active phase begins (see HUNT.md 5.4).
function atk(id, name, clip, o) {
  return Object.assign({ id, name, clip, weight: 2, range: [0, 6], face: 'front', half: 0.9, wind: 0.9, act: 0.25, rec: 1.1, cd: 5, dmg: 1, element: 'none', knock: 5, heavy: false,
    tire: 6, gate: null, stuck: 0, flip: null, ops: [], tell: '', answer: '' }, o);
}
const T = Math.PI / 180;

/** Attack kind an op reports to the timed defence (keys of DEFENCE.answers in src/systems/data.js). null = no cue, cannot be parried. */
export const ANSWER_KIND = { arc: 'melee', circle: 'slam', line: 'melee', ring: 'ring', charge: 'lunge', leap: 'slam', burrow: 'burrow', lob: 'lob', shoot: 'shoot',
  rain: 'rain', steps: 'rain', beam: 'beam', spin: 'spin', pull: 'pull', cloud: null, pools: null, flash: null };
/** What each kind asks of the player ('answer' of defence.cue). Mirrors DEFENCE.answers; the validator compares them. */
export const ANSWERS = { melee: 'parry', slam: 'parry', ring: 'jump', lunge: 'parry', burrow: 'parry', lob: 'dodge', shoot: 'parry', rain: 'dodge', beam: 'parry', spin: 'parry', pull: 'dodge' };

export const BEASTS = {
  // =========================================================================== I - Thatchback Delver
  thatchback: {
    id: 'thatchback', name: 'Thatchback Delver', short: 'Thatchback', epithet: 'The field that got up and left', tier: 1, level: 5, biome: 'meadow',
    element: 'bloom', elem: { ember: 1.30, rime: 1.15, volt: 1.0, bloom: 0.45, tide: 0.9, lumen: 1.0 }, best: ['ember', 'rime'],
    toll: { ember: 3, rime: 2, volt: 2, bloom: 1, tide: 2, lumen: 2, daze: 2 },
    hp: 15000, atk: 280, def: 65, xp: 900, radius: 1.9, height: 2.6, length: 6.5, hover: 0, reachUp: 2.6,
    speed: { walk: 2.6, run: 7.5, turn: 1.6 },
    areas: ['furrowfield', 'windmill_lea'], lair: 'stonefall_green', camp: 'wf_windmill', feedAt: 'furrowfield',
    senses: { sight: 20, cone: 1.9, hear: 7, forget: 14 }, mood: 'defends',   // 'defends' warns first | 'hunts' attacks on sight | 'ignores' until struck
    look: 'An old field-digger the size of a hay wagon. Low wedge head with a shovel-shaped bone plate over the snout, tiny amber eyes, velvet star-shaped nose. The whole back is living thatch: straw, moss, poppies and one small confused apple sapling. Enormous spade forepaws, short bowed hindlegs, a stub of a tail it is embarrassed about. Sky-splinters stick out of the thatch like garden canes.',
    palette: { hide: '#7a5a44', belly: '#d8bd94', plate: '#e8dcc0', thatch: '#c9a24a', moss: '#6fae4a', flower: '#e8574a', claw: '#f0e4c8', nose: '#d98a8a', eye: '#ffb84a', gall: '#8fe06a' },
    voice: { base: 74, formant: 420, rough: 0.55, len: 1.5, shape: 'bellow' }, music: 'hunt_vale',
    rig: { plan: 'quadruped', gait: 'amble', hip: 1.25, stride: 1.7, bob: 0.10,
      spine: [[1.15, 1.05, 0.95], [1.2, 1.25, 1.15], [1.2, 1.3, 1.2], [1.0, 1.05, 1.0]], neck: [[0.5, 0.7]], head: { len: 1.25, r: 0.62, jaw: true },
      tail: { n: 2, len: 0.35, r0: 0.28, r1: 0.12, stiff: 0.8 },
      legs: [{ id: 'foreL', at: 0.10, side: 1, out: 0.95, upper: 0.75, lower: 0.65, foot: 0.52, bend: -1 }, { id: 'foreR', at: 0.10, side: -1, out: 0.95, upper: 0.75, lower: 0.65, foot: 0.52, bend: -1 },
             { id: 'hindL', at: 0.88, side: 1, out: 0.85, upper: 0.7, lower: 0.65, foot: 0.36, bend: 1 }, { id: 'hindR', at: 0.88, side: -1, out: 0.85, upper: 0.7, lower: 0.65, foot: 0.36, bend: 1 }],
      features: ['ploughplate over the snout (part plate; broken: split down the middle, pink snout visible)', 'thatch shell on spine 0-3 (part thatch; broken: half torn away, bare furred spine)', 'spade claws 3 per forepaw (parts pawL/pawR; broken: claws snapped short)', 'sapling and poppies on spring joints', 'green gall crystals between the shoulders'] },
    parts: [
      part('plate', 'Ploughplate', 'feature:plate', 0.55, 0.9, [0.45, 0.55, 0.35], { brk: [1300], after: [0.95, 1.0, 0.85], drop: 'plate', onBreak: { weaken: { furrow_charge: { dmg: 0.75, rec: 1.0 }, spade_slam: { dmg: 0.85 } }, set: { bareNose: true }, say: 'The ploughplate splits. It is going to have to push the world around by hand.' } }),
      part('head', 'Brow', 'head', 0.55, 0.7, [1.35, 1.25, 1.40], { flinch: 260 }),
      part('thatch', 'Thatch', 'back', 1.05, 3.0, [0.65, 0.70, 0.75], { el: { ember: 1.65, bloom: 0.2 }, brk: [1700], after: [1.30, 1.20, 1.20], back: true, drop: 'thatch', onBreak: { disable: ['thatch_shake'], set: { bareBack: true }, say: 'Half the roof comes off. Underneath it is just a very large, very surprised animal.' } }),
      ...pair('paw', 'Spade', 'fore', 0.5, 0.9, [0.85, 0.95, 0.60], { trip: 420, brk: [1300], after: [1.1, 1.1, 0.85], drop: 'paw', onBreak: { weaken: { spade_slam: { dmg: 0.8, drop: [1] }, sod_fling: { dmg: 0.8 } }, say: 'Claws scatter like dropped spoons.' } }),
      part('flank', 'Flanks', 'belly', 1.1, 2.4, [0.95, 0.95, 0.85], { flinch: 420, open: [1.25, 1.2, 1.2] }),
      part('rump', 'Rump', 'rump', 0.95, 1.0, [1.10, 1.0, 1.0], { flinch: 340 }),
    ],
    gauge: null, phases: [{ below: 0.55, move: true }],      // one change of ground: it is a slow walker, and the fight is what you came for
    attacks: [
      atk('snout_swipe', 'Snout Swipe', 'swipe', { weight: 4, range: [0, 5], wind: 0.8, rec: 1.1, cd: 3.2, dmg: 0.9, tire: 4, ops: [{ t: 0, op: 'arc', at: 'body', range: 5.6, arc: 150 * T }], tell: 'Head goes low and to one side, like someone about to clear a table.', answer: 'Dodge toward the shoulder it swings from.' }),
      atk('spade_slam', 'Spade Slam', 'slam', { weight: 3, range: [0, 5.5], wind: 1.1, rec: 1.6, cd: 6, dmg: 1.4, heavy: true, knock: 8, tire: 8, stuck: 0.9, ops: [{ t: 0, op: 'circle', at: 'front', fwd: 2.6, radius: 3.6 }, { t: 0.08, op: 'ring', at: 'front', fwd: 2.6, r0: 3, speed: 10, maxR: 9, width: 1.3, dmg: 0.6, grounded: true }], tell: 'Rears up and shows you both palms. It is not surrendering.', answer: 'Roll through the landing, or jump the ripple. The paws stay buried a moment.' }),
      atk('furrow_charge', 'Furrow Charge', 'charge', { weight: 2, range: [8, 24], half: 0.6, wind: 1.2, act: 2.0, rec: 1.8, cd: 11, dmg: 1.6, heavy: true, knock: 10, tire: 12, ops: [{ t: 0, op: 'charge', dist: 22, speed: 12.5, width: 3.4, steer: 0.25, crash: 'topple' }], tell: 'Plate to the ground, back legs kicking dirt into a neat pile.', answer: 'Sidestep late. Better: stand in front of a boulder first.' }),
      atk('sod_fling', 'Sod Fling', 'swipe', { weight: 2, range: [7, 20], wind: 0.9, rec: 1.0, cd: 7, dmg: 0.7, element: 'bloom', tire: 6, ops: [{ t: 0, op: 'lob', at: 'head', n: 3, spread: 2.6, flight: 1.1, aoe: 2.6, gap: 0.18, visual: 'spore' }], tell: 'Digs one paw in and looks at you sidelong.', answer: 'Keep walking. It throws where you were.' }),
      atk('rump_bump', 'Rump Bump', 'body', { weight: 3, range: [0, 4.5], face: 'rear', half: 0.9, wind: 0.7, rec: 1.0, cd: 4, dmg: 1.0, knock: 9, tire: 4, ops: [{ t: 0, op: 'circle', at: 'rear', fwd: 2.6, radius: 3.3 }], tell: 'Shuffles its feet and lifts what tail it has.', answer: 'Do not celebrate behind it. Circle to the flank.' }),
      atk('burrow_ambush', 'Burrow Ambush', 'burrow', { weight: 2, range: [5, 30], face: 'any', wind: 1.0, act: 3.0, rec: 2.2, cd: 18, dmg: 1.8, heavy: true, knock: 9, tire: 14, stuck: 1.2, gate: { below: 0.70 }, ops: [{ t: 0, op: 'burrow', speed: 6.5, dur: 2.3, lock: 0.7, radius: 3.4 }], tell: 'Dives. A line of molehills comes looking for you.', answer: 'Run in a curve, then stop curving. It surfaces stuck to the waist.' }),
      atk('triple_swipe', 'Harrowing', 'swipe', { weight: 3, range: [0, 6], wind: 0.8, act: 1.5, rec: 1.7, cd: 9, dmg: 0.85, tire: 10, gate: { rage: true }, ops: [{ t: 0, op: 'arc', at: 'body', range: 5.4, arc: 140 * T, step: 1.2 }, { t: 0.6, op: 'arc', at: 'body', range: 5.4, arc: 140 * T, step: 1.2 }, { t: 1.3, op: 'arc', at: 'body', range: 6.2, arc: 170 * T, dmg: 1.2 }], tell: 'Both ears flat, breath like a bellows: three passes, the last one wide.', answer: 'Back out of the first, stay out for the third, then walk straight in.' }),
      atk('thatch_shake', 'Thatch Shake', 'shake', { weight: 2, range: [0, 12], face: 'any', wind: 1.0, act: 0.9, rec: 1.2, cd: 14, dmg: 0.6, element: 'bloom', tire: 6, ops: [{ t: 0, op: 'rain', at: 'body', n: 6, radius: 2.3, spreadR: 7, gap: 0.12, delay: 0.8 }], tell: 'Shivers from the nose back. Straw stands on end.', answer: 'Clumps fall in a ring around it. Close in, right against the ribs, is dry.' }),
    ],
    chains: [{ seq: ['snout_swipe', 'spade_slam'], p: 0.3 }, { seq: ['sod_fling', 'furrow_charge'], p: 0.25, rage: true }],
    habits: ['graze', 'scratch', 'dig'], feed: { item: 'turnips it has clearly stolen', heal: 0 },
    signs: { print: 'A paw print you could bathe a dog in, edges still crumbling.', mark: 'A gatepost, scratched to splinters at exactly itching height.', shed: 'A tussock of thatch with a live poppy in it.', feed: 'A trench of pulled turnips. The small ones have been left, sorted by size.' },
    drops: {
      body: [['c1', 38, 2], ['c2', 34, 1], ['u', 18, 1], ['m', 8, 1], ['g', 3, 1]], shed: [['c1', 70, 1], ['c2', 30, 1]], reward: [['c1', 34, 2], ['c2', 34, 1], ['u', 16, 1], ['chip', 16, 1]],
      plate: [['p', 80, 1], ['c2', 20, 2]], thatch: [['c1', 60, 3], ['g', 6, 1], ['m', 34, 1]], paw: [['u', 78, 1], ['c2', 22, 1]],
    },
    book: { silhouette: 'Something under the turf, going the other way.', habitat: 'Sunmeadow Vale, wherever the ground is soft enough to argue with.',
      manner: 'Placid until crowded, then briefly geological. Turns badly. Digs well.', tip: 'Take the plate off and the charge loses its nerve. Fire does the gardening for you.',
      story: 'Delvers used to be the size of a wheelbarrow, and farmers left the gate open for them because nothing turns a field so well. Then a splinter of sky came down in the Furrowfield and one of them slept on it for a winter. Pull the gall and it remembers what size it is on the inside: last spring a quelled Delver ploughed the whole east field, unasked, in straight lines.' },
  },

  // =========================================================================== I - Galehorn Cairnram
  cairnram: {
    id: 'cairnram', name: 'Galehorn Cairnram', short: 'Cairnram', epithet: 'Weather with hooves', tier: 1, level: 10, biome: 'highlands',
    element: 'volt', elem: { ember: 0.9, rime: 1.2, volt: 0.3, bloom: 1.30, tide: 1.1, lumen: 0.95 }, best: ['bloom', 'rime'],
    toll: { ember: 2, rime: 2, volt: 0, bloom: 3, tide: 3, lumen: 1, daze: 1 },
    hp: 20000, atk: 340, def: 80, xp: 1700, radius: 2.1, height: 4.4, length: 7.6, hover: 0, reachUp: 3.6,
    speed: { walk: 3.0, run: 9.5, turn: 1.9 },
    areas: ['needlefall_shelf', 'kindled_rise'], lair: 'stillpine_saddle', camp: 'wf_pinegate', feedAt: 'needlefall_shelf',
    senses: { sight: 26, cone: 2.2, hear: 6, forget: 12 }, mood: 'defends',
    look: 'A mountain ram built like a dry-stone wall. Slate plates overlap along the spine and shoulders as if somebody stacked them; between them, thick storm-grey fleece that crackles. Two horns sweep back, then round, then forward into hooks, ringed with blue-white bands that light one by one as it charges. Narrow solemn face, rectangular pupils, small beard, cloven hooves that strike sparks.',
    palette: { hide: '#5b6076', belly: '#b9bccb', plate: '#8a90a6', fleece: '#e6e8f2', horn: '#c9b48c', band: '#9fc4ff', hoof: '#33364a', eye: '#ffe95e', gall: '#c18bff' },
    voice: { base: 96, formant: 560, rough: 0.7, len: 1.3, shape: 'bray' }, music: 'hunt_vale',
    rig: { plan: 'quadruped', gait: 'trot', hip: 2.2, stride: 2.4, bob: 0.12,
      spine: [[1.1, 0.95, 1.15], [1.25, 1.1, 1.25], [1.15, 1.0, 1.1], [0.9, 0.85, 0.95]], neck: [[0.7, 0.62], [0.65, 0.52]], head: { len: 1.05, r: 0.42, jaw: true },
      tail: { n: 3, len: 0.25, r0: 0.16, r1: 0.08, stiff: 0.5 },
      legs: [{ id: 'foreL', at: 0.12, side: 1, out: 0.6, upper: 1.15, lower: 1.15, foot: 0.28, bend: -1 }, { id: 'foreR', at: 0.12, side: -1, out: 0.6, upper: 1.15, lower: 1.15, foot: 0.28, bend: -1 },
             { id: 'hindL', at: 0.90, side: 1, out: 0.55, upper: 1.2, lower: 1.2, foot: 0.28, bend: 1 }, { id: 'hindR', at: 0.90, side: -1, out: 0.55, upper: 1.2, lower: 1.2, foot: 0.28, bend: 1 }],
      features: ['two spiral horns with 5 glow bands each (part horns; broken: one horn snapped at the second turn)', 'slate cairn plates in 3 rows on spine 0-3 (part cairn; broken: gaps, fleece poking through)', 'fleece ruff that puffs up with Charge (part fleece; broken: shorn patches)', 'beard on a spring', 'violet gall wedged between the shoulder slates'] },
    parts: [
      part('horns', 'Horns', 'feature:horns', 0.5, 1.6, [0.35, 0.50, 0.30], { brk: [2100], after: [0.70, 0.85, 0.65], drop: 'horns', onBreak: { weaken: { horn_hook: { reach: 0.7 }, gale_charge: { dmg: 0.85 }, zigzag: { dmg: 0.85 } }, set: { hornless: true }, say: 'A horn goes over the edge. You hear it land some time later.' } }),
      part('head', 'Face', 'head', 0.45, 0.6, [1.30, 1.20, 1.45], { flinch: 380 }),
      part('fleece', 'Fleece', 'chest', 0.95, 1.4, [0.90, 0.85, 0.80], { el: { bloom: 1.5, volt: 0.1 }, brk: [2200], after: [1.20, 1.15, 1.05], drop: 'fleece', onBreak: { disable: ['thunderclap'], set: { shorn: true }, say: 'Shorn. The static has nowhere to stand.' } }),
      part('cairn', 'Cairn Plates', 'back', 0.95, 3.0, [0.40, 0.55, 0.35], { brk: [1900], after: [1.0, 1.05, 0.95], back: true, drop: 'cairn', onBreak: { disable: ['rock_shrug'], set: { bareBack: true }, say: 'The wall comes down, one slate at a time and then all at once.' } }),
      ...pair('foreleg', 'Foreleg', 'fore', 0.34, 1.9, [0.85, 1.0, 0.65], { trip: 620, brk: [1800], after: [1.05, 1.15, 0.85], drop: 'leg', onBreak: { weaken: { rearing_stomp: { dmg: 0.8, drop: [1] } }, say: 'It is favouring that hoof.' } }),
      ...pair('hindleg', 'Hindleg', 'hind', 0.34, 1.9, [0.95, 1.05, 0.70], { trip: 680 }),
      part('flank', 'Belly', 'belly', 0.9, 2.0, [1.0, 0.95, 0.95], { flinch: 620, open: [1.3, 1.25, 1.25] }),
    ],
    phases: [{ below: 0.55, move: true }],
    gauge: { id: 'charge', name: 'Charge', max: 100, start: 0, idle: 1.2, onHitElement: { bloom: -6, tide: -8 }, rise: { gale_charge: 25, rearing_stomp: 15, bolt_leap: -100, thunderclap: -100 }, blocked: 'shorn',
      states: [{ id: 'charged', at: 70, element: 'volt', dmg: 1.1, text: 'Every band alight. Physical blows now carry Volt.' }] },
    attacks: [
      atk('horn_hook', 'Horn Hook', 'swipe', { weight: 3, range: [0, 5], wind: 0.8, rec: 1.2, cd: 5, dmg: 1.0, tire: 4, ops: [{ t: 0, op: 'arc', at: 'body', range: 5.2, arc: 120 * T }], tell: 'Tucks its chin and turns its head away, measuring.', answer: 'Dodge under the horn it turned toward you.' }),
      atk('rearing_stomp', 'Rearing Stomp', 'rear', { weight: 3, range: [0, 6], wind: 1.0, rec: 1.7, cd: 9, dmg: 1.25, heavy: true, knock: 8, tire: 8, ops: [{ t: 0, op: 'circle', at: 'front', fwd: 2.2, radius: 4.2 }, { t: 0.08, op: 'ring', at: 'front', fwd: 2.2, r0: 3.5, speed: 11, maxR: 12, width: 1.4, dmg: 0.6, grounded: true }], tell: 'Up on the hind legs, front hooves tucked like a cat.', answer: 'The space under its belly is empty for a whole second. Use it.' }),
      atk('gale_charge', 'Gale Charge', 'charge', { weight: 3, range: [9, 28], half: 0.6, wind: 1.2, act: 2.3, rec: 1.6, cd: 10, dmg: 1.7, heavy: true, knock: 11, tire: 12, ops: [{ t: 0, op: 'charge', dist: 28, speed: 15, width: 3.4, steer: 0.35, crash: 'stick' }], tell: 'Paws the ground three times. It always counts to three.', answer: 'Boulders. With both horns whole it sticks fast in them for four seconds.' }),
      atk('buck_kick', 'Buck Kick', 'kick', { weight: 3, range: [0, 5], face: 'rear', half: 0.9, wind: 0.7, rec: 0.9, cd: 3.5, dmg: 1.2, knock: 11, tire: 5, ops: [{ t: 0, op: 'arc', at: 'rear', fwd: 1.6, range: 4.6, arc: 100 * T, yaw: Math.PI }], tell: 'Weight rolls forward, tail goes up.', answer: 'You are behind a goat. Be somewhere else.' }),
      atk('rock_shrug', 'Rock Shrug', 'shake', { weight: 2, range: [6, 18], face: 'any', wind: 1.0, rec: 1.1, cd: 12, dmg: 0.8, tire: 6, ops: [{ t: 0, op: 'lob', at: 'back', n: 5, spread: 4.5, flight: 1.2, aoe: 2.3, gap: 0.12, visual: 'pebble' }], tell: 'Slates rattle from tail to shoulder.', answer: 'They fall in a loose fan. Go toward it, between them.' }),
      atk('thunderclap', 'Thunderclap', 'roar', { weight: 5, range: [0, 16], face: 'any', wind: 1.3, act: 1.0, rec: 2.0, cd: 16, dmg: 1.3, element: 'volt', heavy: true, tire: 16, gate: { gauge: 70 }, ops: [{ t: 0, op: 'ring', at: 'body', r0: 1.5, speed: 13, maxR: 18, width: 1.6, grounded: true }, { t: 0.65, op: 'ring', at: 'body', r0: 1.5, speed: 13, maxR: 18, width: 1.6, grounded: true }], tell: 'Fleece on end, all ten bands lit, a taste of pennies.', answer: 'Jump twice. Afterwards it is as flat as an old battery.' }),
      atk('zigzag', 'Forked Charge', 'charge', { weight: 3, range: [9, 26], half: 0.8, wind: 1.0, act: 2.6, rec: 1.9, cd: 13, dmg: 1.35, heavy: true, knock: 9, tire: 14, gate: { rage: true }, ops: [{ t: 0, op: 'charge', dist: 12, speed: 15, width: 3.2, yaw: 0.55, steer: 0 }, { t: 0.95, op: 'charge', dist: 12, speed: 16, width: 3.2, steer: 0.2, retarget: true, crash: 'stick' }], tell: 'Looks past your shoulder instead of at you.', answer: 'Hold still for the first leg. Dodge the second.' }),
      atk('bolt_leap', 'Bolt Leap', 'leap', { weight: 3, range: [8, 24], wind: 1.0, act: 1.1, rec: 1.8, cd: 15, dmg: 1.9, element: 'volt', heavy: true, knock: 9, tire: 14, stuck: 0.8, gate: { rage: true, gauge: 40 }, ops: [{ t: 0, op: 'leap', air: 0.95, lock: 0.35, radius: 5.0, maxDist: 24, height: 7 }], tell: 'Gathers itself small. The clouds lean in.', answer: 'The mark on the ground stops following just before it lands. Move then.' }),
    ],
    chains: [{ seq: ['horn_hook', 'rearing_stomp'], p: 0.3 }, { seq: ['zigzag', 'thunderclap'], p: 0.35, rage: true }],
    habits: ['graze', 'survey', 'headbutt'], feed: { item: 'moss scraped off the sunny side', heal: 0 },
    signs: { print: 'Two crescents pressed into solid rock. The rock looks apologetic.', mark: 'A pine with a spiral worn into the bark at shoulder height. Your shoulder is not the one it means.', shed: 'A tuft of fleece that jumps to your glove by itself.', feed: 'Moss grazed to a perfectly straight line. It stops where the shade does.' },
    drops: {
      body: [['c1', 38, 2], ['c2', 34, 1], ['u', 18, 1], ['m', 8, 1], ['g', 3, 1]], shed: [['c1', 70, 1], ['c2', 30, 1]], reward: [['c1', 34, 2], ['c2', 34, 1], ['u', 16, 1], ['chip', 16, 1]],
      horns: [['p', 82, 1], ['c2', 18, 2]], fleece: [['c1', 60, 3], ['u', 34, 1], ['g', 6, 1]], cairn: [['m', 72, 1], ['c2', 28, 2]], leg: [['c2', 74, 1], ['u', 26, 1]],
    },
    book: { silhouette: 'Hoofbeats, uphill, faster than you are going down.', habitat: 'Pinecrown Highlands, on whichever hill has the storm.',
      manner: 'Proud, punctual and easily offended. Always squares up before it charges.', tip: 'Stand in front of something harder than you are. Bloom grounds the fleece.',
      story: 'Every shepherd in Pinecrown has the same grandfather story, in which Grandfather loses a race to a ram and wins a wife. The ram is always described the same way, down to the chipped left hoof. There is only one Cairnram on the ridge at a time. When it is quelled it stands up, shakes itself, and goes to look at its reflection in the tarn for the rest of the afternoon.' },
  },

  // =========================================================================== II - Wisplure Skulk
  skulk: {
    id: 'skulk', name: 'Wisplure Skulk', short: 'Skulk', epithet: 'The lantern you should not follow', tier: 2, level: 14, biome: 'marsh',
    element: 'tide', elem: { ember: 0.85, rime: 0.95, volt: 1.35, bloom: 1.15, tide: 0.35, lumen: 1.05 }, best: ['volt', 'bloom'],
    toll: { ember: 1, rime: 2, volt: 2, bloom: 2, tide: 0, lumen: 2, daze: 2 },
    hp: 34000, atk: 380, def: 95, xp: 2900, radius: 2.0, height: 2.3, length: 13, hover: 0, reachUp: 2.8,
    speed: { walk: 2.4, run: 7.0, turn: 1.5 },
    areas: ['reedglass_flats', 'lotus_shallows', 'southmere_bank'], lair: 'drowned_steps', camp: 'wf_boardwalk', feedAt: 'southmere_bank',
    senses: { sight: 16, cone: 1.6, hear: 12, forget: 10 }, mood: 'hunts',
    look: 'Thirteen metres of black-green salamander that would like you to think it is a small lost light. Flat wide head, mouth from ear to ear if it had ears, six pale eyes no bigger than coins. From the brow curves a long whip of cartilage with a glass lantern of cold teal fire at the tip. Feathered pink gill frills open like fans when it is cross. Short sprawling legs, belly the colour of candle wax, a tall paddle of a tail.',
    palette: { hide: '#1f3f42', belly: '#dfe6c0', spot: '#3fd0c0', frill: '#ff7fa8', lure: '#9ff7ea', mouth: '#6a2f50', claw: '#cfd8c0', eye: '#f4ffd8', gall: '#3fa7ff' },
    voice: { base: 58, formant: 300, rough: 0.8, len: 1.9, shape: 'croak' }, music: 'hunt_deep',
    rig: { plan: 'quadruped', gait: 'sprawl', hip: 0.95, stride: 1.8, bob: 0.05, sway: 0.35,
      spine: [[1.2, 0.95, 0.65], [1.35, 1.1, 0.75], [1.35, 1.05, 0.75], [1.2, 0.85, 0.65]], neck: [[0.55, 0.8]], head: { len: 1.7, r: 0.75, jaw: true },
      tail: { n: 7, len: 0.8, r0: 0.62, r1: 0.18, stiff: 0.25, paddle: 0.95 },
      legs: [{ id: 'foreL', at: 0.12, side: 1, out: 1.25, upper: 0.8, lower: 0.75, foot: 0.34, bend: 1 }, { id: 'foreR', at: 0.12, side: -1, out: 1.25, upper: 0.8, lower: 0.75, foot: 0.34, bend: 1 },
             { id: 'hindL', at: 0.90, side: 1, out: 1.2, upper: 0.8, lower: 0.75, foot: 0.34, bend: 1 }, { id: 'hindR', at: 0.90, side: -1, out: 1.2, upper: 0.8, lower: 0.75, foot: 0.34, bend: 1 }],
      features: ['lure stalk: 6 spring segments from the brow, 2.6 m, lantern bulb r 0.32 with glow (part lure; broken: bulb shattered, stalk droops)', 'three gill fans each side (part frill; broken: ragged)', 'paddle fin along the tail (part tail; severed at segment 3)', 'throat sac that inflates before spits', 'blue gall crystals along the back ridge'] },
    parts: [
      part('lure', 'Lure', 'feature:lure', 0.42, 0.3, [1.20, 1.0, 1.60], { brk: [1700], after: [0.8, 0.8, 0.8], drop: 'lure', onBreak: { disable: ['lure_flash'], set: { dark: true }, say: 'The little lantern goes out. All over the fen, frogs start up again.' } }),
      part('head', 'Jaws', 'head', 0.8, 1.2, [1.10, 1.05, 1.15], { flinch: 760 }),
      part('frill', 'Gill Frills', 'neck', 0.85, 0.7, [1.45, 1.30, 1.45], { el: { volt: 1.6 }, brk: [2700], after: [1.25, 1.15, 1.25], drop: 'frill', onBreak: { weaken: { mud_spit: { dmg: 0.8 }, tidal_belch: { dmg: 0.75, reach: 0.8 } }, set: { breathless: true }, say: 'Torn frills. It has to breathe with its mouth open now, which is not a dignified look.' } }),
      part('back', 'Slick Back', 'back', 0.95, 4.0, [0.62, 0.65, 0.58], { back: true, flinch: 900, open: [1.35, 1.25, 1.25] }),
      ...pair('foreleg', 'Foreleg', 'fore', 0.4, 1.1, [0.85, 0.95, 0.70], { trip: 900, brk: [2300], after: [1.05, 1.1, 0.9], drop: 'leg', onBreak: { weaken: { body_slam: { dmg: 0.85 } }, say: 'It lands on that leg wrong, and knows it.' } }),
      ...pair('hindleg', 'Hindleg', 'hind', 0.4, 1.1, [0.85, 0.95, 0.70], { trip: 900 }),
      part('tail', 'Paddle Tail', 'tail', 0.6, 4.2, [1.05, 1.0, 0.90], { sever: 3300, drop: 'tailbreak', onBreak: { weaken: { tail_sweep: { reach: 0.6, dmg: 0.8 }, submerge: { rec: 0.8 } }, set: { tailless: true }, say: 'The tail keeps swimming for a while without it.' } }),
    ],
    gauge: null, phases: [{ below: 0.55, move: true }],
    attacks: [
      atk('jaw_snap', 'Jaw Snap', 'snap', { weight: 4, range: [0, 6.5], half: 0.7, wind: 0.75, rec: 1.1, cd: 3, dmg: 1.3, heavy: true, tire: 5, ops: [{ t: 0, op: 'arc', at: 'body', range: 6.8, arc: 80 * T }], tell: 'The mouth opens a little early, as if it has already won.', answer: 'It bites straight ahead only. One step to the side is plenty.' }),
      atk('tail_sweep', 'Tail Sweep', 'tail', { weight: 3, range: [0, 8], face: 'rear', half: 1.6, wind: 0.9, rec: 1.2, cd: 5, dmg: 1.2, knock: 8, tire: 6, ops: [{ t: 0, op: 'arc', at: 'body', range: 8.6, arc: 200 * T, yaw: Math.PI, grounded: true }], tell: 'Plants its chin and looks back along its own spine.', answer: 'Low and wide. Jump it, or be at the shoulder.' }),
      atk('mud_spit', 'Mud Spit', 'spit', { weight: 3, range: [7, 24], wind: 0.8, act: 0.7, rec: 0.9, cd: 6, dmg: 0.8, element: 'tide', tire: 5, ops: [{ t: 0, op: 'shoot', at: 'head', n: 3, gap: 0.28, spread: 0.24, speed: 19, radius: 0.55, life: 1.8, visual: 'tideGlob' }], tell: 'Throat swells like a bagpipe.', answer: 'Three globs, evenly spaced. Walk through the gaps toward it.' }),
      atk('lure_flash', 'Lure Flash', 'cast', { weight: 1, range: [0, 15], half: 0.8, wind: 1.1, rec: 1.4, cd: 16, dmg: 0.2, tire: 8, ops: [{ t: 0, op: 'flash', at: 'feature:lure', range: 16, arc: 120 * T, stun: 1.6 }], tell: 'The lantern dims to nothing. Everything else gets very interested.', answer: 'Turn your back, or get behind it. Do not look at the pretty light.' }),
      atk('body_slam', 'Belly Flop', 'body', { weight: 2, range: [3, 10], half: 0.6, wind: 1.0, act: 0.55, rec: 2.0, cd: 11, dmg: 1.4, element: 'tide', heavy: true, knock: 8, tire: 12, flip: { p: 0.65, dur: 2.4 }, ops: [{ t: 0, op: 'leap', air: 0.5, lock: 0.5, radius: 3.8, maxDist: 8, height: 1.8 }, { t: 0.5, op: 'line', at: 'body', length: 7, width: 5.4 }], tell: 'Rocks backward and lifts both hands, like a diver.', answer: 'It lands belly-up more often than not. Be standing beside that.' }),
      atk('submerge', 'Something in the Mud', 'burrow', { weight: 3, range: [0, 32], face: 'any', wind: 1.0, act: 3.2, rec: 1.6, cd: 20, dmg: 1.9, element: 'tide', heavy: true, knock: 9, tire: 14, gate: { below: 0.80 }, ops: [{ t: 0, op: 'burrow', speed: 8, dur: 2.5, lock: 0.75, radius: 4.4, lure: true }], tell: 'Sinks. A small teal light comes bobbing up out of the mud, looking lost.', answer: 'The light is the mouth. Lead it to a pool and give it a shock.' }),
      atk('frenzy_thrash', 'Reedbreaker', 'tail', { weight: 3, range: [0, 7], face: 'any', wind: 0.85, act: 1.9, rec: 1.9, cd: 13, dmg: 0.95, tire: 14, gate: { rage: true }, ops: [{ t: 0, op: 'arc', at: 'body', range: 6.6, arc: 110 * T }, { t: 0.75, op: 'arc', at: 'body', range: 8.4, arc: 200 * T, yaw: Math.PI, grounded: true }, { t: 1.6, op: 'circle', at: 'body', radius: 6.2, dmg: 1.2 }], tell: 'Frills snap wide open: bite, tail, then everything at once.', answer: 'Leave after the tail. Come back when it is catching its breath.' }),
      atk('tidal_belch', 'Tidal Belch', 'beam', { weight: 3, range: [5, 22], half: 0.7, wind: 1.1, act: 1.3, rec: 1.8, cd: 15, dmg: 1.5, element: 'tide', heavy: true, knock: 7, tire: 14, gate: { below: 0.65 }, ops: [{ t: 0, op: 'beam', at: 'head', length: 22, width: 2.8, sweep: 1.2, dur: 1.2, tick: 0.3 }], tell: 'Inhales. The nearest pond gets noticeably shallower.', answer: 'Run the way the head is not turning, or go in under the chin.' }),
    ],
    chains: [{ seq: ['mud_spit', 'body_slam'], p: 0.3 }, { seq: ['lure_flash', 'jaw_snap'], p: 0.7 }],
    habits: ['lurk', 'lure', 'soak'], feed: { item: 'silverfin, several hundred', heal: 0.03 },
    signs: { print: 'A hand-shaped puddle. The fingers are the wrong length.', mark: 'A long smear of glimmering slime, tidily following the boardwalk.', shed: 'A strip of shed skin, see-through, with somebody\'s boot print in it.', feed: 'A great many fish heads, all looking the same way.' },
    drops: {
      body: [['c1', 38, 2], ['c2', 34, 2], ['u', 24, 1], ['g', 4, 1]], shed: [['c1', 62, 1], ['c2', 38, 1]], reward: [['c1', 32, 2], ['c2', 32, 1], ['u', 18, 1], ['chip', 18, 1]],
      lure: [['p', 88, 1], ['c2', 12, 2]], frill: [['u', 80, 1], ['g', 8, 1], ['c2', 12, 2]], leg: [['c1', 60, 2], ['u', 40, 1]], tail: [['t', 86, 1], ['g', 6, 1], ['c1', 8, 3]],
    },
    book: { silhouette: 'A small friendly light, moving away. Always moving away.', habitat: 'Glimmerfen, under whatever you were about to step on.',
      manner: 'Patient, sly, sore loser. Hears very well and sees rather badly.', tip: 'Knock the lure out first; a Skulk that cannot flash has to be brave. Volt goes through it like gossip.',
      story: 'The fen-folk hang a dwamp at the end of every jetty and paint an eye on it, so that a lost traveller can tell an honest light from the other sort: an honest light looks back. Skulks have been doing this for longer than there have been jetties. Maren says that with the gall out they sleep a whole season, and that the frogs hold what she can only describe as a party.' },
  },

  // =========================================================================== II - Kilnback Rumbler
  kilnback: {
    id: 'kilnback', name: 'Kilnback Rumbler', short: 'Kilnback', epithet: 'The pottery that walked away', tier: 2, level: 19, biome: 'badlands',
    element: 'ember', elem: { ember: 0.4, rime: 1.30, volt: 1.0, bloom: 0.8, tide: 1.35, lumen: 1.05 }, best: ['tide', 'rime'],
    toll: { ember: 0, rime: 3, volt: 2, bloom: 1, tide: 3, lumen: 2, daze: 3 },
    hp: 27000, atk: 300, def: 120, xp: 4300, radius: 3.0, height: 5.0, length: 9, hover: 0, reachUp: 3.4,
    speed: { walk: 1.9, run: 5.0, turn: 1.1 },
    areas: ['cinder_shelf', 'coalpicker_flat'], lair: 'kiln_floor', camp: 'wf_rimwatch', feedAt: 'coalpicker_flat',
    senses: { sight: 18, cone: 1.8, hear: 9, forget: 18 }, mood: 'ignores',
    look: 'A tortoise wearing a brick kiln. The dome is glazed terracotta in overlapping courses, cracked with orange light, with two chimney vents that puff as it breathes. Beaked, whiskered, elderly face on a thick wrinkled neck. Feet like upturned flowerpots. The tail ends in a fused club of slag and other people\'s crockery.',
    palette: { hide: '#6b5148', belly: '#d9b48a', shell: '#b5603a', glaze: '#e8a060', crack: '#ff8a3a', vent: '#ffd04a', slag: '#3f3540', beak: '#e8d4a8', eye: '#ffcf6a', gall: '#ff5a3a' },
    voice: { base: 44, formant: 240, rough: 0.6, len: 2.2, shape: 'rumble' }, music: 'hunt_deep',
    rig: { plan: 'shell', gait: 'crawl', hip: 1.7, stride: 1.8, bob: 0.06,
      spine: [[1.5, 1.9, 1.5], [1.7, 2.3, 1.9], [1.5, 1.9, 1.5]], neck: [[0.7, 0.62], [0.7, 0.55], [0.6, 0.5]], head: { len: 1.15, r: 0.55, jaw: true }, retract: true,
      tail: { n: 5, len: 0.62, r0: 0.5, r1: 0.35, stiff: 0.45, club: 0.95 },
      legs: [{ id: 'foreL', at: 0.10, side: 1, out: 1.75, upper: 0.95, lower: 0.95, foot: 0.62, bend: -1 }, { id: 'foreR', at: 0.10, side: -1, out: 1.75, upper: 0.95, lower: 0.95, foot: 0.62, bend: -1 },
             { id: 'hindL', at: 0.92, side: 1, out: 1.65, upper: 0.95, lower: 0.95, foot: 0.6, bend: 1 }, { id: 'hindR', at: 0.92, side: -1, out: 1.65, upper: 0.95, lower: 0.95, foot: 0.6, bend: 1 }],
      features: ['kiln dome of brick courses, cracks brighten with Heat (part shell)', 'two chimney vents 0.9 m tall with smoke puffs (part vents; stage 1: one toppled, stage 2: both, dome glows through)', 'slag club with crockery handles sticking out (part club; severed at segment 3)', 'beard of ash whiskers', 'red gall in the crown of the dome'] },
    parts: [
      part('head', 'Head', 'head', 0.6, 1.4, [1.30, 1.20, 1.40], { flinch: 1000, when: 'headOut' }),
      part('shell', 'Kiln Dome', 'back', 2.2, 2.4, [0.25, 0.35, 0.22], { el: { rime: 1.6, tide: 1.7 }, back: true, open: [0.5, 0.6, 0.45] }),
      part('vents', 'Chimneys', 'feature:vents', 0.7, 0.8, [0.95, 0.95, 1.15], { back: true, el: { tide: 1.6, rime: 1.5 }, brk: [2700, 3200], after: [1.15, 1.15, 1.30], drop: 'vents', onBreak: { weaken: { vent_burst: { dmg: 0.8 }, eruption: { dmg: 0.8, drop: [2] } }, set: { leaky: true }, say: 'A chimney goes. It whistles now when it breathes, in B flat.' } }),
      ...pair('foreleg', 'Foreleg', 'fore', 0.62, 1.4, [0.72, 0.90, 0.55], { trip: 1500, brk: [3000], after: [1.0, 1.1, 0.8], drop: 'leg', onBreak: { weaken: { stomp_quake: { dmg: 0.8, drop: [1] } }, say: 'Flowerpot, broken. It is now a wobbly table.' } }),
      ...pair('hindleg', 'Hindleg', 'hind', 0.6, 1.4, [0.78, 0.95, 0.60], { trip: 1500 }),
      part('club', 'Slag Club', 'tail', 0.75, 2.4, [0.75, 0.70, 0.45], { sever: 4300, drop: 'tailbreak', onBreak: { disable: ['club_swing'], set: { tailless: true }, say: 'The club rolls away downhill, clinking.' } }),
      part('belly', 'Belly', 'belly', 1.7, 2.4, [1.55, 1.45, 1.50], { when: 'flipped' }),
    ],
    phases: [{ below: 0.55, move: true }],
    gauge: { id: 'heat', name: 'Heat', max: 100, start: 30, idle: 0.9, onHitElement: { ember: 3, tide: -4, rime: -3 }, rise: { stomp_quake: 6, shell_spin: 18, ember_belch: -20, vent_burst: -45, eruption: -100 }, blocked: null,
      states: [{ id: 'banked', below: 20, wind: 1.15, speed: 0.85, text: 'Gone grey at the edges. Slow, sulky, cool enough to lean on.' }, { id: 'stoked', at: 70, element: 'ember', dmg: 1.2, zone: { shell: [0.60, 0.65, 0.55] }, text: 'Glowing through the brickwork. Hits harder, but hot clay is soft clay.' }] },
    attacks: [
      atk('beak_snap', 'Beak Snap', 'snap', { weight: 4, range: [0, 6], half: 0.5, wind: 0.7, rec: 0.9, cd: 2.8, dmg: 1.2, tire: 4, ops: [{ t: 0, op: 'line', at: 'body', length: 7.4, width: 2.2 }], tell: 'The neck pulls in, link by link.', answer: 'It goes out exactly as far as it went in. Step aside and hit the neck.' }),
      atk('stomp_quake', 'Stomp Quake', 'stomp', { weight: 3, range: [0, 7], face: 'any', wind: 1.0, rec: 1.3, cd: 6, dmg: 1.3, heavy: true, knock: 7, tire: 7, ops: [{ t: 0, op: 'circle', at: 'front', fwd: 1.5, radius: 5.4 }, { t: 0.08, op: 'ring', at: 'front', fwd: 1.5, r0: 4.5, speed: 11, maxR: 14, width: 1.5, dmg: 0.6, grounded: true }], tell: 'One foot comes up very slowly. You have time to consider your choices.', answer: 'Choose to jump.' }),
      atk('club_swing', 'Club Swing', 'tail', { weight: 3, range: [0, 8], face: 'rear', half: 1.5, wind: 1.0, rec: 1.4, cd: 6, dmg: 1.6, heavy: true, knock: 11, tire: 7, ops: [{ t: 0, op: 'arc', at: 'body', range: 8.4, arc: 180 * T, yaw: Math.PI }], tell: 'Crockery clinks. The club lifts off the ground.', answer: 'Tight against a hindleg, the club passes over your head.' }),
      atk('ember_belch', 'Ember Belch', 'spit', { weight: 2, range: [0, 15], half: 0.6, wind: 1.0, act: 0.6, rec: 1.5, cd: 18, dmg: 1.1, element: 'ember', tire: 8, ops: [{ t: 0, op: 'arc', at: 'body', range: 15, arc: 70 * T }, { t: 0.2, op: 'pools', at: 'front', fwd: 7, n: 3, spread: 5, radius: 2.4, dur: 6, tick: 0.8, dmg: 0.25 }], tell: 'Chimneys stop smoking. The smoke is going the other way.', answer: 'Get beside the head. It cannot look round its own shell.' }),
      atk('vent_burst', 'Vent Burst', 'shake', { weight: 3, range: [0, 14], face: 'any', wind: 1.2, act: 1.2, rec: 1.7, cd: 13, dmg: 1.1, element: 'ember', tire: 10, gate: { gauge: 45 }, ops: [{ t: 0, op: 'rain', at: 'body', n: 7, radius: 2.8, spreadR: 9, gap: 0.14, delay: 0.9 }], tell: 'Lid rattles. Somebody has left the pot on.', answer: 'Watch the ground, not the sky. It cools off a great deal afterwards.' }),
      atk('shell_spin', 'Potter\'s Wheel', 'spin', { weight: 2, range: [0, 20], face: 'any', wind: 1.3, act: 3.0, rec: 2.4, cd: 20, dmg: 0.8, heavy: true, knock: 9, tire: 18, gate: { below: 0.75 }, stuck: 1.0, ops: [{ t: 0, op: 'spin', radius: 4.8, dur: 3.0, tick: 0.9, speed: 8.5, crash: 'flip' }], tell: 'Head, legs and dignity all go inside. The kiln begins to turn.', answer: 'Get a boulder between you. A Kilnback on its back is an open pantry.' }),
      atk('eruption', 'Firing Day', 'roar', { weight: 4, range: [0, 20], face: 'any', wind: 1.5, act: 1.8, rec: 2.2, cd: 24, dmg: 0.8, element: 'ember', heavy: true, tire: 22, gate: { rage: true, gauge: 70 }, ops: [{ t: 0, op: 'ring', at: 'body', r0: 3, speed: 11, maxR: 20, width: 1.6, grounded: true }, { t: 0.6, op: 'ring', at: 'body', r0: 3, speed: 11, maxR: 20, width: 1.6, grounded: true }, { t: 1.2, op: 'ring', at: 'body', r0: 3, speed: 11, maxR: 20, width: 1.6, grounded: true }], tell: 'Every brick lights up from the bottom course to the top.', answer: 'Three rings, one breath apart. Jump, jump, jump, then collect your prize.' }),
      atk('slag_lob', 'Slag Lob', 'tail', { weight: 2, range: [10, 28], face: 'any', wind: 1.1, rec: 1.5, cd: 12, dmg: 1.7, element: 'ember', heavy: true, tire: 10, ops: [{ t: 0, op: 'lob', at: 'back', n: 2, spread: 5, flight: 1.4, aoe: 4.6, gap: 0.5, visual: 'meteor' }], tell: 'Something large rolls about inside the dome.', answer: 'Two of them. The second is aimed at where you ran to.' }),
    ],
    chains: [{ seq: ['stomp_quake', 'beak_snap'], p: 0.35 }, { seq: ['club_swing', 'stomp_quake'], p: 0.3, rage: true }],
    habits: ['bask', 'eat_coal', 'doze'], feed: { item: 'coal, roof tiles, a wheelbarrow', heal: 0.03 },
    signs: { print: 'A round print, baked hard. You could drink soup out of it.', mark: 'A boulder rubbed glossy on one side and labelled, in chalk, "NOT A CHAIR".', shed: 'A roof tile that is not from any roof.', feed: 'Half a coal seam, with a beak-shaped bite out of it.' },
    drops: {
      body: [['c1', 38, 2], ['c2', 34, 2], ['u', 24, 1], ['g', 4, 1]], shed: [['c1', 62, 1], ['c2', 38, 1]], reward: [['c1', 32, 2], ['c2', 32, 1], ['u', 18, 1], ['chip', 18, 1]],
      vents: [['p', 86, 1], ['g', 7, 1], ['c2', 7, 3]], leg: [['c1', 58, 2], ['u', 42, 1]], tail: [['t', 86, 1], ['g', 6, 1], ['c2', 8, 3]],
    },
    book: { silhouette: 'A hill with smoke coming out of it. It was over there this morning.', habitat: 'Cinderscar, near coal, or where there used to be coal.',
      manner: 'Will not start a fight and will not lose an argument. Runs hot: the angrier it is, the softer the shell.', tip: 'Cool it to slow it, or stoke it to crack it. Both are plans. Doing neither is not.',
      story: 'The Old Kiln Floor turned out the best plates on the island until the night the kiln got up. The potters followed it as far as the rim and then, being practical people, moved to the coast. Brannoc owns one of those plates. He says it is still warm, and that on cold mornings he has caught himself talking to it.' },
  },

  // =========================================================================== III - Hushwing Greatmoth
  hushwing: {
    id: 'hushwing', name: 'Hushwing Greatmoth', short: 'Hushwing', epithet: 'The quiet before snow', tier: 3, level: 24, biome: 'peak',
    element: 'rime', elem: { ember: 1.35, rime: 0.25, volt: 1.2, bloom: 1.0, tide: 0.7, lumen: 1.1 }, best: ['ember', 'volt'],
    toll: { ember: 3, rime: 0, volt: 2, bloom: 2, tide: 1, lumen: 3, daze: 2 },
    hp: 96000, atk: 450, def: 125, xp: 6800, radius: 1.8, height: 3.6, length: 7.5, hover: 5.2, reachUp: 3.0, span: 16,
    phases: [{ below: 0.55, move: true }],
    speed: { walk: 2.6, run: 6.0, fly: 12, turn: 2.2 },
    areas: ['foothold_snowfield', 'packrun_drift'], lair: 'howling_flats', camp: 'wf_foothold', feedAt: 'packrun_drift',
    senses: { sight: 26, cone: 2.6, hear: 16, forget: 14 }, mood: 'ignores',
    look: 'A moth sixteen metres from wingtip to wingtip and nearly silent. Thick white ruff like a winter collar, body banded in silver and dusk-blue fur, comb antennae taller than a door. Four wings patterned like frosted windows, with a round moon-eye on each hindwing; ice plates along the leading edge. Two long ribbon streamers trail from the abdomen. It folds up into something the size of a tent and looks at you with enormous kind black eyes.',
    palette: { hide: '#dfe9f7', belly: '#8fa8d8', ruff: '#ffffff', wing: '#a9c8f0', wing2: '#5f7fc0', eyespot: '#ffe9a8', antenna: '#f4efe6', streamer: '#c9b8ff', leg: '#3a4a7a', eye: '#1e1a3a', gall: '#7fd8ff' },
    voice: { base: 210, formant: 900, rough: 0.35, len: 1.8, shape: 'shimmer' }, music: 'hunt_high',
    rig: { plan: 'moth', gait: 'hexapod', hip: 1.5, stride: 1.3, bob: 0.05,
      spine: [[1.2, 1.0, 1.0], [1.3, 1.05, 1.05], [1.3, 0.95, 0.95], [1.1, 0.75, 0.75]], neck: [[0.35, 0.7]], head: { len: 0.8, r: 0.6, jaw: false },
      tail: { n: 6, len: 0.75, r0: 0.09, r1: 0.05, stiff: 0.1, ribbons: 2 },
      wings: { front: { root: [0.55, 0.9, 0.5], len: 7.6, chord: 4.6, panels: 3 }, hind: { root: [0.5, 0.75, -0.7], len: 5.4, chord: 4.2, panels: 2 }, flapHz: 1.6, fold: 1.25 },
      legs: [{ id: 'legL1', part: 'legs', at: 0.10, side: 1, out: 0.7, upper: 1.0, lower: 1.1, foot: 0.16, bend: 1 }, { id: 'legR1', part: 'legs', at: 0.10, side: -1, out: 0.7, upper: 1.0, lower: 1.1, foot: 0.16, bend: 1 },
             { id: 'legL2', part: 'legs', at: 0.32, side: 1, out: 0.8, upper: 1.0, lower: 1.1, foot: 0.16, bend: 1 }, { id: 'legR2', part: 'legs', at: 0.32, side: -1, out: 0.8, upper: 1.0, lower: 1.1, foot: 0.16, bend: 1 },
             { id: 'legL3', part: 'legs', at: 0.52, side: 1, out: 0.7, upper: 1.05, lower: 1.15, foot: 0.16, bend: 1 }, { id: 'legR3', part: 'legs', at: 0.52, side: -1, out: 0.7, upper: 1.05, lower: 1.15, foot: 0.16, bend: 1 }],
      features: ['comb antennae 1.8 m on springs (part antennae; broken: one snapped, one bent)', 'white ruff', 'four wings of 2-3 flat rigid panels each with canvasTexture frosted-window pattern, never thin enough to z-fight (parts wingL/wingR; broken: outer panel gone, holes)', 'two ribbon streamers (part streamers; severed at the root)', 'abdomen glow bands that pulse before dust attacks', 'pale blue gall under the ruff'] },
    parts: [
      part('antennae', 'Antennae', 'feature:antennae', 0.45, 1.4, [1.15, 1.0, 1.40], { brk: [2500], after: [0.9, 0.9, 1.0], drop: 'antennae', onBreak: { weaken: { silent_swoop: { dmg: 0.85 }, whiteout_gale: { reach: 0.8 } }, set: { deaf: true }, say: 'Off balance, and a little deaf. It turns twice before it finds you.' } }),
      part('head', 'Head', 'head', 0.6, 0.6, [1.20, 1.15, 1.30], { flinch: 1500, el: { ember: 1.5 } }),
      part('thorax', 'Thorax', 'chest', 0.95, 1.4, [0.80, 0.82, 0.85], { back: true }),
      part('abdomen', 'Abdomen', 'rump', 0.95, 2.2, [1.40, 1.25, 1.35], { flinch: 1500, el: { ember: 1.55 }, back: true }),
      ...pair('wing', 'Wing', 'wing', 0.7, 5.0, [0.90, 0.80, 1.10], { brk: [3400], after: [1.1, 1.0, 1.2], drop: 'wing', flinch: 1700, onBreak: { weaken: { wing_buffet: { dmg: 0.85, reach: 0.85 }, aurora_spiral: { dmg: 0.85 } }, topple: true, say: 'A pane goes out of the window. Cold comes in, and light.' } }),
      part('legs', 'Legs', 'foreL', 0.55, 1.6, [0.85, 0.95, 0.70], { trip: 1700 }),
      part('streamers', 'Streamers', 'tail', 0.5, 3.4, [1.05, 0.7, 0.80], { sever: 3700, drop: 'tailbreak', onBreak: { disable: ['streamer_lash'], set: { tailless: true }, say: 'The ribbons drift down on their own time.' } }),
    ],
    gauge: { id: 'air', name: 'Aloft', max: 14, start: 0, idle: 0, onHitElement: {}, rise: {}, blocked: null,
      states: [{ id: 'aloft', text: 'Up for about fourteen seconds, down for about sixteen. A flinched wing or a Glint Flare brings it down in a heap.' }], aloft: 14, grounded: 16, liftWind: 1.4 },
    attacks: [
      atk('wing_buffet', 'Wing Buffet', 'flap', { weight: 3, range: [0, 8], half: 0.8, wind: 0.8, rec: 1.0, cd: 5, dmg: 0.7, knock: 12, tire: 5, ops: [{ t: 0, op: 'arc', at: 'body', range: 9, arc: 140 * T }], tell: 'All four wings go back like somebody shaking out a tablecloth.', answer: 'It is mostly wind. Hold your ground from the side.' }),
      atk('leg_rake', 'Leg Rake', 'swipe', { weight: 4, range: [0, 4.5], half: 1.0, wind: 0.6, rec: 0.8, cd: 2.6, dmg: 0.9, tire: 4, gate: { state: 'ground' }, ops: [{ t: 0, op: 'arc', at: 'body', range: 4.8, arc: 160 * T }], tell: 'Front feet fidget.', answer: 'Quick and short. One step back.' }),
      atk('abdomen_stamp', 'Bustle', 'body', { weight: 3, range: [0, 5.5], face: 'rear', half: 1.0, wind: 0.8, rec: 1.2, cd: 5, dmg: 1.2, heavy: true, tire: 6, gate: { state: 'ground' }, ops: [{ t: 0, op: 'circle', at: 'rear', fwd: 2.6, radius: 3.8 }], tell: 'The abdomen tilts up and its bands light in order.', answer: 'It leaves the soft side open once it has landed. Wait, then hit it.' }),
      atk('dust_shake', 'Hushfall Dust', 'shake', { weight: 2, range: [0, 16], face: 'any', wind: 1.0, act: 0.8, rec: 1.2, cd: 14, dmg: 0.0, element: 'rime', tire: 6, ops: [{ t: 0, op: 'cloud', at: 'hero', n: 4, radius: 2.6, spread: 7, dur: 8, stamina: 14, slow: 0.25, toll: 'rime' }], tell: 'Shivers all over, slowly, from the ruff down.', answer: 'The clouds take your breath, not your blood. A gust from a dodge or any Ember clears one.' }),
      atk('silent_swoop', 'Silent Swoop', 'dive', { weight: 4, range: [0, 32], half: 0.9, wind: 1.0, act: 1.5, rec: 1.3, cd: 8, dmg: 1.6, heavy: true, knock: 10, tire: 10, gate: { state: 'aloft' }, ops: [{ t: 0, op: 'charge', dist: 30, speed: 21, width: 4.0, steer: 0.1, air: true }], tell: 'Everything goes quiet. If you notice the quiet, that is the warning.', answer: 'Look for the shadow. Dodge across its path, never along it.' }),
      atk('scale_rain', 'Pane Fall', 'cast', { weight: 3, range: [0, 28], face: 'any', wind: 1.0, act: 1.6, rec: 1.0, cd: 11, dmg: 1.0, element: 'rime', tire: 8, gate: { state: 'aloft' }, ops: [{ t: 0, op: 'rain', at: 'hero', n: 8, radius: 2.5, spreadR: 7, gap: 0.18, delay: 0.8 }], tell: 'Hangs still in the air and lets go of something glittering.', answer: 'Keep moving in one direction and do not double back.' }),
      atk('streamer_lash', 'Ribbon Lash', 'tail', { weight: 3, range: [0, 9], face: 'any', wind: 0.9, act: 0.7, rec: 1.2, cd: 7, dmg: 1.2, element: 'rime', tire: 7, ops: [{ t: 0, op: 'arc', at: 'body', range: 9, arc: 180 * T, yaw: Math.PI }, { t: 0.55, op: 'arc', at: 'body', range: 9, arc: 180 * T, dmg: 0.8 }], tell: 'The ribbons float up against the wind.', answer: 'Behind first, then in front. Swap sides between the two.' }),
      atk('dive_pin', 'Lampdive', 'dive', { weight: 3, range: [0, 26], face: 'any', wind: 1.1, act: 0.9, rec: 2.6, cd: 14, dmg: 2.0, heavy: true, knock: 9, tire: 14, stuck: 1.4, gate: { state: 'aloft', below: 0.75 }, ops: [{ t: 0, op: 'leap', air: 0.8, lock: 0.32, radius: 4.4, maxDist: 26, height: 3 }], tell: 'Climbs until it covers the moon. You are, briefly, the brightest thing on the mountain.', answer: 'Last-moment dodge. It knocks itself silly on the ice for nearly three seconds.' }),
      atk('aurora_spiral', 'Aurora Spiral', 'cast', { weight: 3, range: [0, 24], face: 'any', wind: 1.2, act: 2.2, rec: 1.6, cd: 18, dmg: 0.8, element: 'rime', tire: 14, gate: { rage: true }, ops: [{ t: 0, op: 'shoot', at: 'body', n: 12, radial: true, waves: 3, gap: 0.7, spin: 0.26, speed: 10, radius: 0.5, life: 2.6, visual: 'glassShard' }], tell: 'The moon-eyes on its wings open.', answer: 'Three wheels of glass, each turned a little from the last. Stand still in a gap, then step.' }),
      atk('whiteout_gale', 'Whiteout', 'flap', { weight: 3, range: [0, 26], half: 1.0, wind: 1.2, act: 1.8, rec: 2.0, cd: 20, dmg: 1.3, element: 'rime', heavy: true, knock: 8, tire: 18, gate: { rage: true, state: 'ground' }, ops: [{ t: 0, op: 'beam', at: 'head', length: 26, width: 4.6, sweep: 1.9, dur: 1.7, tick: 0.35 }], tell: 'Digs in with six feet and starts to beat its wings, faster and faster.', answer: 'It turns slowly. Run round behind and enjoy the shelter.' }),
    ],
    chains: [{ seq: ['silent_swoop', 'scale_rain'], p: 0.3 }, { seq: ['wing_buffet', 'streamer_lash'], p: 0.35 }],
    habits: ['preen', 'circle', 'lampgaze'], feed: { item: 'moonlight, and somebody\'s washing', heal: 0.03 },
    signs: { print: 'Six pinpricks in fresh snow, and nothing either side of them.', mark: 'A window drawn in frost on a bare rock. There is a light on inside it.', shed: 'A drift of silver dust that your breath will not melt.', feed: 'A scarf with one end neatly eaten.' },
    drops: {
      body: [['c1', 38, 3], ['c2', 34, 2], ['u', 23, 1], ['g', 5, 1]], shed: [['c1', 60, 2], ['c2', 40, 1]], reward: [['c1', 30, 3], ['c2', 32, 2], ['u', 19, 1], ['chip', 19, 1]],
      antennae: [['u', 88, 2], ['g', 12, 1]], wing: [['p', 84, 1], ['c2', 10, 3], ['g', 6, 1]], tail: [['t', 87, 1], ['g', 7, 1], ['c1', 6, 4]],
    },
    book: { silhouette: 'You cannot hear anything. That is what it sounds like.', habitat: 'Mount Halcyon above the Foothold, on nights that ought to be windy.',
      manner: 'Curious about dwamps. Gentle until frightened. Frightened of nearly everything.', tip: 'Break a wing to bring it down. Fire warms it up in ways it does not enjoy. Never whistle.',
      story: 'Hesper keeps one dwamp in her upstairs window with the shutter half closed, and will not say who it is for. Lampmoths live a summer. This one has been coming to that window for eleven years, getting larger, since the night the sky fell and something cold settled in its wings. It only ever wanted the light. The gall wanted the rest.' },
  },

  // =========================================================================== III - Skyglass Stilter
  stilter: {
    id: 'stilter', name: 'Skyglass Stilter', short: 'Stilter', epithet: 'It walks where the ceiling was', tier: 3, level: 27, biome: 'crown',
    element: 'lumen', elem: { ember: 1.15, rime: 0.8, volt: 1.35, bloom: 1.0, tide: 0.9, lumen: 0.2 }, best: ['volt', 'ember'],
    toll: { ember: 2, rime: 1, volt: 3, bloom: 2, tide: 1, lumen: 0, daze: 2 },
    hp: 115000, atk: 880, def: 140, xp: 8200, radius: 2.6, height: 9.0, length: 7, hover: 0, reachUp: 3.2,
    speed: { walk: 3.4, run: 8.0, turn: 1.3 },
    areas: ['crownshadow_shelf', 'north_lip'], lair: 'underhang', camp: 'wf_crownside', feedAt: 'north_lip',
    senses: { sight: 34, cone: 1.2, hear: 5, forget: 20 }, mood: 'hunts',
    look: 'A pale round body the size of a cottage, carried eight metres up on four thin legs of clear blue-violet crystal, jointed like a surveyor\'s dividers. One huge dwamp-like eye underneath, ringed with gold, that swings to look at things. A translucent fin-sail on top catches a wind nobody else can feel. Below hangs a long plumb-line tail with a teardrop weight, always perfectly vertical, whatever the rest of it is doing. It steps with terrible delicacy.',
    palette: { hide: '#d8d4ee', belly: '#a99fd0', leg: '#9fb4ff', leg2: '#c9b8ff', joint: '#ffd98a', sail: '#bfefff', eye: '#ffe9a8', iris: '#7a5fd0', tail: '#8a84b8', weight: '#ffd98a', gall: '#fff4c8' },
    voice: { base: 160, formant: 1300, rough: 0.15, len: 2.4, shape: 'glass' }, music: 'hunt_high',
    rig: { plan: 'stilter', gait: 'stilts', hip: 7.4, stride: 4.6, bob: 0.22,
      spine: [[1.6, 2.1, 1.7], [1.7, 2.4, 1.9], [1.5, 1.9, 1.5]], neck: [], head: { len: 0.6, r: 0.8, jaw: false, under: true },
      tail: { n: 7, len: 0.85, r0: 0.16, r1: 0.12, stiff: 0.05, weight: 0.6, hang: true },
      legs: [{ id: 'foreL', at: 0.10, side: 1, out: 2.2, upper: 4.6, lower: 4.8, foot: 0.32, bend: 1, splay: 0.9 }, { id: 'foreR', at: 0.10, side: -1, out: 2.2, upper: 4.6, lower: 4.8, foot: 0.32, bend: 1, splay: 0.9 },
             { id: 'hindL', at: 0.90, side: 1, out: 2.2, upper: 4.6, lower: 4.8, foot: 0.32, bend: 1, splay: -0.9 }, { id: 'hindR', at: 0.90, side: -1, out: 2.2, upper: 4.6, lower: 4.8, foot: 0.32, bend: 1, splay: -0.9 }],
      features: ['crystal shins with a gold ankle ring at 1.4 m (leg parts; broken: cracked and dark, chips missing)', 'dwamp-eye on a gimbal under the body (part eye; broken: cracked lens, flickers)', 'fin sail (part sail; broken: torn)', 'plumb tail with teardrop weight that always hangs true (part plumb; severed at segment 5)', 'white gall set into the sail base'] },
    parts: [
      ...pair('foreleg', 'Fore Stilt', 'fore', 0.5, 2.8, [0.72, 0.98, 0.55], { el: { volt: 1.5 }, trip: 2300, brk: [3500], after: [1.05, 1.2, 0.85], drop: 'leg', onBreak: { weaken: { spike_step: { dmg: 0.85 }, trample: { dmg: 0.85 }, stilt_spin: { dmg: 0.85 } }, topple: true, say: 'A long bright crack. Then a long slow fall.' } }),
      ...pair('hindleg', 'Hind Stilt', 'hind', 0.5, 2.8, [0.72, 0.98, 0.55], { el: { volt: 1.5 }, trip: 2300, brk: [3500], after: [1.05, 1.2, 0.85], drop: 'leg', onBreak: { weaken: { trample: { dmg: 0.85 } }, topple: true, say: 'The far corner of the sky comes down.' } }),
      part('eye', 'Dwamp-Eye', 'head', 0.8, 0.4, [1.45, 1.30, 1.60], { brk: [2900], after: [1.2, 1.15, 1.3], drop: 'eye', flinch: 1500, onBreak: { weaken: { eye_beam: { dmg: 0.75, reach: 0.8 }, prism_scatter: { drop: [1] } }, set: { halfBlind: true }, say: 'The lens cracks. Every shadow on the shelf gains a second shadow.' } }),
      part('pod', 'Body', 'belly', 2.0, 2.2, [0.65, 0.65, 0.65], { open: [1.40, 1.30, 1.30], back: true }),
      part('sail', 'Sail', 'back', 0.9, 2.2, [0.90, 0.80, 1.15], { brk: [3100], after: [1.0, 0.9, 1.2], drop: 'sail', back: true, onBreak: { set: { heavyStep: true }, say: 'It has lost the wind. It walks heavier now, and you can hear it coming.' } }),
      part('plumb', 'Plumb Tail', 'tail', 0.55, 1.6, [0.90, 1.0, 0.70], { sever: 4300, drop: 'tailbreak', onBreak: { disable: ['plumb_swing', 'plumb_drop'], set: { tailless: true }, say: 'Without its weight it no longer knows which way is down.' } }),
    ],
    gauge: null,
    attacks: [
      atk('spike_step', 'Pinpoint', 'stab', { weight: 5, range: [0, 7], face: 'any', wind: 0.8, rec: 1.2, cd: 2.8, dmg: 1.3, tire: 5, stuck: 1.0, ops: [{ t: 0, op: 'circle', at: 'hero', lock: 0.3, radius: 2.4, foot: true }], tell: 'One leg lifts and hangs there, thinking about you.', answer: 'It commits a third of a second early and sticks in the ground. That ankle is yours.' }),
      atk('trample', 'Four Corners', 'step', { weight: 3, range: [0, 10], face: 'any', wind: 0.9, act: 2.0, rec: 1.4, cd: 9, dmg: 1.0, tire: 10, ops: [{ t: 0, op: 'steps', n: 4, gap: 0.5, delay: 0.55, radius: 2.4 }], tell: 'Taps each foot once, lightly, like a pianist.', answer: 'Four stabs in the same rhythm. Dodge on the beat, not the movement.' }),
      atk('plumb_swing', 'Pendulum', 'tail', { weight: 3, range: [0, 14], half: 1.2, wind: 1.0, act: 1.3, rec: 1.3, cd: 8, dmg: 1.5, heavy: true, knock: 11, tire: 8, ops: [{ t: 0, op: 'line', at: 'back', length: 16, width: 3.0, centered: true }, { t: 0.95, op: 'line', at: 'back', length: 16, width: 3.0, centered: true, dmg: 0.8 }], tell: 'The weight draws back. It is the first time you have seen it not straight.', answer: 'There and back along one line. Step off the line and stay off it.' }),
      atk('plumb_drop', 'Sounding', 'slam', { weight: 2, range: [0, 12], face: 'any', wind: 1.2, rec: 1.6, cd: 12, dmg: 1.9, heavy: true, tire: 10, ops: [{ t: 0, op: 'circle', at: 'hero', lock: 0.4, radius: 3.6 }, { t: 0.08, op: 'ring', at: 'last', r0: 3, speed: 12, maxR: 14, width: 1.4, dmg: 0.55, grounded: true }], tell: 'The weight goes up and does not come down. Yet.', answer: 'Move late. The ripple can be jumped.' }),
      atk('eye_beam', 'Lamplight', 'beam', { weight: 3, range: [7, 30], half: 0.8, wind: 1.2, act: 0.7, rec: 1.8, cd: 9, dmg: 1.7, element: 'lumen', heavy: true, knock: 8, tire: 10, ops: [{ t: 0, op: 'beam', at: 'head', length: 30, width: 2.4, sweep: 0.35, dur: 0.6, tick: 0.3 }], tell: 'Stoops, all four knees out, until the eye is nearly at ground level.', answer: 'Stooping puts the lens in reach. A brave hero stands just beside the beam.' }),
      atk('prism_scatter', 'Broken Light', 'cast', { weight: 2, range: [6, 26], face: 'any', wind: 1.0, act: 0.9, rec: 1.1, cd: 11, dmg: 0.9, element: 'lumen', tire: 8, ops: [{ t: 0, op: 'lob', at: 'head', n: 4, spread: 6, flight: 1.2, aoe: 2.6, gap: 0.1, visual: 'glassShard' }, { t: 0.5, op: 'lob', at: 'head', n: 3, spread: 3, flight: 1.1, aoe: 2.6, gap: 0.1, visual: 'glassShard' }], tell: 'The eye splits into seven colours.', answer: 'First four fall wide, last three fall on you. Stand still, then go.' }),
      atk('constellation', 'Constellation', 'cast', { weight: 3, range: [0, 30], face: 'any', wind: 1.2, act: 2.8, rec: 1.8, cd: 22, dmg: 1.5, element: 'lumen', heavy: true, tire: 18, gate: { rage: true }, ops: [{ t: 0, op: 'steps', n: 5, gap: 0.45, delay: 1.1, radius: 3.4, numbered: true, foot: false }], tell: 'Draws five circles on the ground, joined by a line, in order.', answer: 'They go off in the order they were drawn. The first one is the safest place to stand second.' }),
      atk('stilt_spin', 'Dividers', 'spin', { weight: 3, range: [0, 12], face: 'any', wind: 1.1, act: 1.6, rec: 2.2, cd: 18, dmg: 1.3, heavy: true, knock: 10, tire: 16, gate: { rage: true }, stuck: 0.6, ops: [{ t: 0, op: 'ring', at: 'body', r0: 5.6, speed: 0.01, maxR: 5.7, width: 2.4, grounded: true }, { t: 0.9, op: 'ring', at: 'body', r0: 5.6, speed: 0.01, maxR: 5.7, width: 2.4, grounded: true }], tell: 'One foot plants at the centre. The others trace a circle.', answer: 'Right underneath it is perfectly safe. So is a well-timed jump, twice.' }),
    ],
    chains: [{ seq: ['spike_step', 'spike_step', 'plumb_drop'], p: 0.3 }, { seq: ['trample', 'eye_beam'], p: 0.35, rage: true }],
    habits: ['survey', 'balance', 'gaze'], feed: { item: 'broken glass, one careful piece at a time', heal: 0.03 },
    signs: { print: 'A perfectly round hole, a hand wide and an arm deep. The next is nine metres off.', mark: 'A line scored across the glass gravel. It is straighter than anything you own.', shed: 'A splinter of blue crystal that points at the ground however you hold it.', feed: 'A cleared circle where every shard has been picked up and put in order of size.' },
    drops: {
      body: [['c1', 38, 3], ['c2', 34, 2], ['u', 23, 1], ['g', 5, 1]], shed: [['c1', 60, 2], ['c2', 40, 1]], reward: [['c1', 30, 3], ['c2', 32, 2], ['u', 19, 1], ['chip', 19, 1]],
      eye: [['p', 90, 1], ['g', 10, 1]], leg: [['u', 82, 1], ['c1', 18, 3]], sail: [['c2', 62, 3], ['u', 30, 1], ['g', 8, 1]], tail: [['t', 87, 1], ['g', 7, 1], ['c1', 6, 4]],
    },
    book: { silhouette: 'Four holes in the ground and nothing above them but sky. You did look up?', habitat: 'Under the Hollow Crown, keeping very exact patrols.',
      manner: 'Precise. Considers you an error in the floor.', tip: 'Work one leg until it goes, then the body and the eye come down to your height. Blunt blows and Volt crack crystal.',
      story: 'Orrin has a theory. The temple builders needed the great dome level, and there is no level long enough, so they grew one: something patient on four legs that would always know which way was down. Then the floor it was measuring fell out of the sky. Orrin says that when it is quelled and the light goes soft, it stoops, sets its weight on the ground at the exact centre of the Crown, and does not move until morning.' },
  },

  // =========================================================================== Lodestar - Hollowhart
  hollowhart: {
    id: 'hollowhart', name: 'Hollowhart', short: 'Hollowhart', epithet: 'The window that learned to run', tier: 4, level: 30, biome: 'crown',
    element: 'lumen', elem: { ember: 1.0, rime: 1.0, volt: 1.0, bloom: 1.0, tide: 1.0, lumen: 1.0 }, best: [],
    toll: { ember: 2, rime: 2, volt: 2, bloom: 1, tide: 2, lumen: 1, daze: 2 },
    hp: 165000, atk: 1000, def: 150, xp: 12000, radius: 2.4, height: 5.6, length: 12, hover: 0, reachUp: 3.8,
    speed: { walk: 3.2, run: 11.0, turn: 2.0 },
    areas: ['crownshadow_shelf', 'stillpine_saddle', 'foothold_snowfield', 'ashfall_verge'], lair: 'crownshadow_shelf', camp: 'wf_crownside', feedAt: 'stillpine_saddle',
    senses: { sight: 40, cone: 2.4, hear: 14, forget: 25 }, mood: 'defends',
    look: 'A stag with a lion\'s shoulders and a comet for a tail. Midnight-indigo velvet hide with constellations that move slowly across it; a mane of pale fire-shadow, darker at the tips than at the roots. The antlers are enormous, dead-white, and grow toward each other until they almost close a ring, and inside the ring there is no mountain behind it, only stars. Its hooves leave prints of light that go out one by one. It wears whatever weather it stands in.',
    palette: { hide: '#1e1a4a', belly: '#4a3f8a', star: '#fff4d0', mane: '#c9b8ff', maneTip: '#3a2f7a', antler: '#f6f2ff', window: '#0b0a22', hoof: '#e8dcff', tail: '#bfe6ff', eye: '#ffffff', gall: '#ffffff' },
    voice: { base: 88, formant: 700, rough: 0.3, len: 2.8, shape: 'horncall' }, music: 'hunt_apex',
    rig: { plan: 'quadruped', gait: 'pace', hip: 2.7, stride: 3.0, bob: 0.12,
      spine: [[1.3, 1.1, 1.35], [1.45, 1.1, 1.25], [1.35, 0.95, 1.1], [1.1, 0.9, 1.05]], neck: [[0.85, 0.75], [0.8, 0.6], [0.7, 0.5]], head: { len: 1.2, r: 0.42, jaw: true },
      tail: { n: 9, len: 0.62, r0: 0.3, r1: 0.06, stiff: 0.15, plume: 0.9 },
      legs: [{ id: 'foreL', at: 0.10, side: 1, out: 0.7, upper: 1.4, lower: 1.4, foot: 0.32, bend: -1 }, { id: 'foreR', at: 0.10, side: -1, out: 0.7, upper: 1.4, lower: 1.4, foot: 0.32, bend: -1 },
             { id: 'hindL', at: 0.90, side: 1, out: 0.65, upper: 1.45, lower: 1.45, foot: 0.32, bend: 1 }, { id: 'hindR', at: 0.90, side: -1, out: 0.65, upper: 1.45, lower: 1.45, foot: 0.32, bend: 1 }],
      features: ['antler ring 2.6 m across with a window disc of stars inside, unlit material with canvasTexture (part antlers; stage 1: left tine gone, stage 2: ring open, window torn and leaking light)', 'mane of 14 flame-shaped cards on springs (part mane)', 'constellation dots on the hide recoloured by weather', 'comet plume tail with glow gradient (part comet; severed at segment 4)', 'light hoofprints (decal ring)', 'no visible gall until the last fifth, when the window is seen to hold it'] },
    parts: [
      part('antlers', 'Window Antlers', 'feature:antlers', 0.8, 2.0, [0.40, 0.50, 0.35], { brk: [4300, 5400], after: [0.9, 0.95, 0.85], drop: 'antlers', onBreak: { weaken: { antler_sweep: { reach: 0.85, dmg: 0.9 }, hart_charge: { dmg: 0.88 }, starfall: { dmg: 0.85 }, hollowing: { reach: 0.8, dmg: 0.85 } }, set: { windowTorn: true }, say: 'The ring opens. For a moment every star in it looks at you.' } }),
      part('head', 'Head', 'head', 0.5, 0.9, [1.25, 1.15, 1.35], { flinch: 2000 }),
      part('mane', 'Mane', 'neck', 0.95, 1.6, [0.92, 0.88, 0.85], { flinch: 2300, brk: [3800], after: [1.1, 1.05, 1.05], drop: 'mane', onBreak: { set: { maneless: true }, say: 'The mane gutters. Underneath, it is thinner than you thought, and older.' } }),
      part('body', 'Body', 'belly', 1.05, 2.8, [0.95, 0.95, 0.92], { back: true, open: [1.25, 1.2, 1.2] }),
      ...pair('foreleg', 'Foreleg', 'fore', 0.38, 2.3, [0.82, 0.98, 0.62], { trip: 2600, brk: [4000], after: [1.05, 1.15, 0.85], drop: 'leg', onBreak: { weaken: { rearing_hooves: { dmg: 0.85, drop: [2] } }, say: 'Its light stumbles.' } }),
      ...pair('hindleg', 'Hindleg', 'hind', 0.38, 2.3, [0.90, 1.0, 0.66], { trip: 2600 }),
      part('comet', 'Comet Tail', 'tail', 0.55, 3.2, [1.05, 0.95, 0.90], { sever: 5200, drop: 'tailbreak', onBreak: { weaken: { tail_comet: { reach: 0.7, drop: [1] } }, set: { tailless: true }, say: 'A shooting star, going the wrong way. Make something of it.' } }),
    ],
    // The Hart wears the weather of the ground it stands on. weather -> element of its hide (resists it) and what undoes it.
    weather: {
      crownshadow_shelf:  { element: 'lumen', best: ['volt', 'ember'], name: 'Hollow Light', signature: 'sig_eclipse',  line: 'It stands in the Crown\'s shadow and the shadow stands back.' },
      stillpine_saddle:   { element: 'volt',  best: ['bloom', 'rime'], name: 'Storm Coat',   signature: 'sig_skirl',    line: 'Pine-wind gets into its mane. Its hooves begin to spark.' },
      foothold_snowfield: { element: 'rime',  best: ['ember', 'volt'], name: 'Hoar Coat',    signature: 'sig_hoar',     line: 'Snow falls toward it from every side and does not land.' },
      ashfall_verge:      { element: 'ember', best: ['rime', 'tide'],  name: 'Cinder Coat',  signature: 'sig_kiln',     line: 'Ash settles on its back, and each flake lights.' },
      own: 0.35, bestMul: 1.35, other: 0.95,
    },
    phases: [{ below: 0.80, move: true }, { below: 0.58, move: true }, { below: 0.36, move: true }],   // four grounds, four coats; the limp home is the fifth walk
    gauge: null,
    attacks: [
      atk('antler_sweep', 'Antler Sweep', 'swipe', { weight: 4, range: [0, 7], wind: 0.75, rec: 1.0, cd: 3, dmg: 1.2, heavy: true, tire: 5, ops: [{ t: 0, op: 'arc', at: 'body', range: 7.4, arc: 160 * T }], tell: 'Bows, courteously, to one side.', answer: 'Return the bow: under the antlers and past the neck.' }),
      atk('rearing_hooves', 'Rearing Hooves', 'rear', { weight: 3, range: [0, 7], wind: 0.95, act: 0.8, rec: 1.4, cd: 7, dmg: 1.3, heavy: true, knock: 8, tire: 8, ops: [{ t: 0, op: 'circle', at: 'front', fwd: 2.6, side: 1.4, radius: 3.4 }, { t: 0.45, op: 'circle', at: 'front', fwd: 2.6, side: -1.4, radius: 3.4 }, { t: 0.55, op: 'ring', at: 'front', fwd: 2.6, r0: 3, speed: 12, maxR: 13, width: 1.4, dmg: 0.55, grounded: true }], tell: 'Stands up into the sky it carries.', answer: 'Left hoof, right hoof, ripple. The hindlegs are holding all of that up.' }),
      atk('hart_charge', 'Falling Star', 'charge', { weight: 3, range: [10, 30], half: 0.6, wind: 1.1, act: 2.0, rec: 1.6, cd: 10, dmg: 1.8, heavy: true, knock: 12, tire: 12, ops: [{ t: 0, op: 'charge', dist: 30, speed: 18, width: 3.8, steer: 0.35, crash: 'topple' }], tell: 'Hoofprints appear in front of it, before it has moved.', answer: 'It has shown you the whole path. Leave the path. Mind the boulders; it does not.' }),
      atk('back_kick', 'Backward Glance', 'kick', { weight: 3, range: [0, 6], face: 'rear', half: 0.9, wind: 0.65, rec: 0.9, cd: 4, dmg: 1.3, knock: 11, tire: 5, ops: [{ t: 0, op: 'arc', at: 'rear', fwd: 1.6, range: 5.6, arc: 100 * T, yaw: Math.PI }], tell: 'Looks over its shoulder. It is not looking at the view.', answer: 'Be beside the hip when it looks.' }),
      atk('tail_comet', 'Tail Comet', 'tail', { weight: 3, range: [0, 11], face: 'any', wind: 0.95, act: 0.6, rec: 1.2, cd: 7, dmg: 1.2, element: 'lumen', knock: 8, tire: 7, ops: [{ t: 0, op: 'arc', at: 'body', range: 9, arc: 220 * T, yaw: Math.PI, grounded: true }, { t: 0.2, op: 'shoot', at: 'tail', n: 3, spread: 0.5, gap: 0, speed: 15, radius: 0.5, life: 2, homing: 0.6, visual: 'starBolt' }], tell: 'The plume brightens from the root to the tip.', answer: 'Jump the tail, then let the three sparks chase you in a curve.' }),
      atk('bound', 'Bound', 'leap', { weight: 3, range: [8, 26], wind: 0.9, act: 1.0, rec: 1.5, cd: 10, dmg: 1.8, heavy: true, knock: 9, tire: 11, stuck: 0.6, ops: [{ t: 0, op: 'leap', air: 0.9, lock: 0.32, radius: 5.2, maxDist: 26, height: 8 }], tell: 'Every star on its flank gathers at the haunches.', answer: 'Wait for the mark to stop. Then do not be on it.' }),
      atk('starfall', 'Window, Open', 'cast', { weight: 2, range: [0, 30], face: 'any', wind: 1.1, act: 2.0, rec: 1.4, cd: 14, dmg: 1.1, element: 'lumen', tire: 10, gate: { below: 0.85 }, ops: [{ t: 0, op: 'rain', at: 'hero', n: 9, radius: 2.8, spreadR: 9, gap: 0.2, delay: 0.85, clear: 4.5 }], tell: 'Lowers its head so the ring faces the ground. Things fall through it.', answer: 'Under the beast there is no window. Go there.' }),
      atk('hollowing', 'The Hollowing', 'beam', { weight: 3, range: [0, 22], face: 'any', wind: 1.2, act: 2.5, rec: 2.2, cd: 24, dmg: 2.1, element: 'lumen', heavy: true, tire: 20, gate: { below: 0.66 }, ops: [{ t: 0, op: 'pull', at: 'front', fwd: 3, radius: 18, strength: 6.2, dur: 2.1, then: 7.5 }], tell: 'The stars in the window begin to move outward. No: you are moving in.', answer: 'Sprint straight away from it. If that fails, dodge through the moment it closes.' }),
      atk('sig_eclipse', 'Eclipse Step', 'leap', { weight: 4, range: [5, 28], face: 'any', wind: 1.0, act: 2.4, rec: 1.7, cd: 16, dmg: 1.4, element: 'lumen', heavy: true, tire: 14, gate: { weather: 'lumen' }, ops: [{ t: 0, op: 'leap', air: 0.6, lock: 0.3, radius: 4.2, maxDist: 20, height: 1, blink: true }, { t: 0.85, op: 'leap', air: 0.6, lock: 0.3, radius: 4.2, maxDist: 20, height: 1, blink: true }, { t: 1.7, op: 'leap', air: 0.6, lock: 0.3, radius: 4.8, maxDist: 20, height: 1, blink: true, dmg: 1.2 }], tell: 'Goes out like a dwamp. Three times.', answer: 'It comes back where the ring of light is brightest. Same beat each time.' }),
      atk('sig_skirl', 'Skirl', 'roar', { weight: 4, range: [0, 20], face: 'any', wind: 1.1, act: 1.8, rec: 1.7, cd: 16, dmg: 1.2, element: 'volt', heavy: true, tire: 14, gate: { weather: 'volt' }, ops: [{ t: 0, op: 'ring', at: 'body', r0: 2, speed: 14, maxR: 20, width: 1.5, grounded: true }, { t: 0.4, op: 'rain', at: 'hero', n: 5, radius: 2.6, spreadR: 6, gap: 0.24, delay: 0.7 }], tell: 'Calls, and the hill calls back in a higher key.', answer: 'Jump the ring, then keep walking while the bolts look for you.' }),
      atk('sig_hoar', 'Hoar Breath', 'beam', { weight: 4, range: [4, 22], half: 0.8, wind: 1.1, act: 1.5, rec: 1.7, cd: 16, dmg: 1.3, element: 'rime', heavy: true, tire: 14, gate: { weather: 'rime' }, ops: [{ t: 0, op: 'beam', at: 'head', length: 20, width: 3.2, sweep: 1.7, dur: 1.4, tick: 0.35 }, { t: 1.4, op: 'cloud', at: 'front', fwd: 8, n: 3, radius: 2.8, spread: 6, dur: 7, stamina: 14, slow: 0.25, toll: 'rime' }], tell: 'Breathes in, and your own breath goes with it.', answer: 'Follow the sweep round to the far shoulder.' }),
      atk('sig_kiln', 'Kiln Wind', 'flap', { weight: 4, range: [0, 18], half: 1.0, wind: 1.1, act: 1.2, rec: 1.7, cd: 16, dmg: 1.4, element: 'ember', heavy: true, tire: 14, gate: { weather: 'ember' }, ops: [{ t: 0, op: 'arc', at: 'body', range: 14, arc: 110 * T }, { t: 0.3, op: 'pools', at: 'front', fwd: 8, n: 5, spread: 8, radius: 2.4, dur: 7, tick: 0.8, dmg: 0.25 }], tell: 'Shakes its mane and the ash in it wakes up.', answer: 'Behind it is cool. Rime puts the puddles out.' }),
      atk('last_light', 'Last Light', 'charge', { weight: 5, range: [0, 30], face: 'any', wind: 1.2, act: 3.4, rec: 2.8, cd: 26, dmg: 1.5, element: 'lumen', heavy: true, knock: 10, tire: 24, gate: { rage: true, below: 0.33 }, ops: [{ t: 0, op: 'charge', dist: 18, speed: 19, width: 3.8, steer: 0.1 }, { t: 1.15, op: 'charge', dist: 18, speed: 20, width: 3.8, steer: 0.1, retarget: true }, { t: 2.3, op: 'leap', air: 0.9, lock: 0.3, radius: 6.0, maxDist: 24, height: 9, dmg: 1.9 }], tell: 'It looks at the Crown, then at you, and decides.', answer: 'Pass, pass, fall. Then it lies there a while, breathing. So may you.' }),
    ],
    chains: [{ seq: ['antler_sweep', 'rearing_hooves'], p: 0.3 }, { seq: ['bound', 'antler_sweep', 'rearing_hooves'], p: 0.3, rage: true }, { seq: ['hart_charge', 'tail_comet'], p: 0.3 }],
    habits: ['survey', 'graze', 'gaze'], feed: { item: 'nothing you can see; it chews, though', heal: 0.02 },
    signs: { print: 'A hoofprint made of light. It goes out while you are looking at it.', mark: 'A tree with a slice of night sky where the bark has been rubbed away.', shed: 'A strip of velvet from the antlers. It weighs slightly less than nothing.', feed: 'A ring of grass standing perfectly still in the wind.' },
    drops: {
      body: [['c1', 36, 3], ['c2', 34, 2], ['u', 25, 1], ['g', 5, 1]], shed: [['c1', 58, 2], ['c2', 42, 1]], reward: [['c1', 28, 3], ['c2', 32, 2], ['u', 21, 1], ['chip', 19, 1]],
      antlers: [['p', 82, 1], ['u', 18, 2]], mane: [['c2', 70, 3], ['u', 24, 1], ['g', 6, 1]], leg: [['c1', 60, 3], ['u', 40, 1]], tail: [['t', 88, 1], ['g', 7, 1], ['c1', 5, 4]],
    },
    book: { silhouette: 'Something is standing where the stars are missing.', habitat: 'In a circle about the Hollow Crown: shadow, pine, snow and ash.',
      manner: 'Watches first. Always. Whatever it was before, it had manners.', tip: 'Read the coat, not the beast. It resists the weather it wears, and hates what that weather hates. It moves on when hurt; pack four kinds of trouble.',
      story: 'When the sky fell there was a hole left over. Holes want to be somewhere, and this one was near a deer. That is all anyone knows; the rest is Captain Verrow, who has gone up there every autumn for nine years and come home without a scratch or a word. This year she wrote it on the slate in her own hand and went and stood by the window. Quell it, and for one night the ring in its antlers shows not the Hollow, but the sky that used to be there. People come out into the street in Dwampville to look up. Then it walks away through the snow, and the prints stay lit until morning.' },
  },
};

/** Order used by every list (Field Book, slate). */
export const BEAST_IDS = ['thatchback', 'cairnram', 'skulk', 'kilnback', 'hushwing', 'stilter', 'hollowhart'];
export const TIER_NAMES = { 1: 'Trail Mark I', 2: 'Trail Mark II', 3: 'Trail Mark III', 4: 'Trail Mark Lodestar' };
export const TIER_SHORT = { 1: 'I', 2: 'II', 3: 'III', 4: 'Lodestar' };

// -----------------------------------------------------------------------------
// 4. MATERIALS (registered into ITEMS: type 'material', never sold in shops)
// -----------------------------------------------------------------------------
// Slots used by drop tables and recipes: c1 / c2 common, u uncommon, m tier I extra, p break-only trophy, t sever-only
// trophy, g gall (rare), chip = Gallchip of the beast's tier.
export const MATS = {
  thatchback: { c1: 'hm_thatch_bristle', c2: 'hm_delver_hide', u: 'hm_spade_claw', m: 'hm_burrow_marrow', p: 'hm_ploughplate_shard', t: null, g: 'hm_meadowheart_gall', chip: 'hm_gallchip_1' },
  cairnram:   { c1: 'hm_stormfleece_tuft', c2: 'hm_cairn_hoof', u: 'hm_static_gland', m: 'hm_stacked_slate', p: 'hm_spiral_horn_shard', t: null, g: 'hm_thunderknot_gall', chip: 'hm_gallchip_1' },
  skulk:      { c1: 'hm_fen_slickhide', c2: 'hm_glimmer_mucus', u: 'hm_gill_frill', m: null, p: 'hm_lure_glass', t: 'hm_paddle_fin', g: 'hm_drowned_star_gall', chip: 'hm_gallchip_2' },
  kilnback:   { c1: 'hm_kiln_shale', c2: 'hm_slag_bead', u: 'hm_ember_toenail', m: null, p: 'hm_vent_collar', t: 'hm_clubstone', g: 'hm_banked_heart_gall', chip: 'hm_gallchip_2' },
  hushwing:   { c1: 'hm_hushdown', c2: 'hm_rime_scale_dust', u: 'hm_comb_antenna', m: null, p: 'hm_wing_pane', t: 'hm_veil_streamer', g: 'hm_stillwinter_gall', chip: 'hm_gallchip_3' },
  stilter:    { c1: 'hm_skyglass_splinter', c2: 'hm_stilt_sinew', u: 'hm_knee_facet', m: null, p: 'hm_lampeye_lens', t: 'hm_plumb_weight', g: 'hm_zenith_gall', chip: 'hm_gallchip_3' },
  hollowhart: { c1: 'hm_hollow_velvet', c2: 'hm_starburnt_hide', u: 'hm_crown_tine', m: null, p: 'hm_window_shard', t: 'hm_comet_tuft', g: 'hm_unlit_heartgall', chip: 'hm_gallchip_3' },
};
function mat(id, name, rarity, icon, sell, desc) { return { id, name, type: 'material', rarity, icon, desc, sell, hunt: true }; }
export const HUNT_ITEMS = {
  // Thatchback Delver
  hm_thatch_bristle:   mat('hm_thatch_bristle', 'Thatch Bristle', 1, 'wheat', 18, 'Half straw, half hair. Still trying to grow.'),
  hm_delver_hide:      mat('hm_delver_hide', 'Delver Hide', 1, 'plate', 22, 'Smells of rain on a ploughed field. Not unpleasant.'),
  hm_spade_claw:       mat('hm_spade_claw', 'Spade Claw', 2, 'fang', 46, 'Wider than your hand, and kept sharper than your kitchen.'),
  hm_burrow_marrow:    mat('hm_burrow_marrow', 'Burrow Marrow', 2, 'heart', 60, 'Dense and earthy. Tent pegs swell if you store them next to it.'),
  hm_ploughplate_shard: mat('hm_ploughplate_shard', 'Ploughplate Shard', 3, 'plate', 90, 'A corner of the brow-plate, polished by a lifetime of not going round things. Breaks off only in an argument.'),
  hm_meadowheart_gall: mat('hm_meadowheart_gall', 'Meadowheart Gall', 4, 'gem', 320, 'Green crystal with a seed at the centre. If you hold it to your ear, something is mowing.'),
  // Galehorn Cairnram
  hm_stormfleece_tuft: mat('hm_stormfleece_tuft', 'Stormfleece Tuft', 1, 'spore', 22, 'Clings to everything, particularly you.'),
  hm_cairn_hoof:       mat('hm_cairn_hoof', 'Cairn Hoof Paring', 1, 'ore', 26, 'Trimmed off by the mountain itself. Strikes a spark on wool.'),
  hm_static_gland:     mat('hm_static_gland', 'Static Gland', 2, 'filament', 54, 'Tock has asked for these by the jar and will not say what the last jar did.'),
  hm_stacked_slate:    mat('hm_stacked_slate', 'Stacked Slate', 2, 'ingot', 64, 'Five flat stones that refuse to be separated. They like the order they are in.'),
  hm_spiral_horn_shard: mat('hm_spiral_horn_shard', 'Spiral Horn Shard', 3, 'fang', 104, 'One and a half turns of storm-banded horn. Only comes loose at speed.'),
  hm_thunderknot_gall: mat('hm_thunderknot_gall', 'Thunderknot Gall', 4, 'gem', 360, 'A lightning bolt that tied itself up trying to leave.'),
  // Wisplure Skulk
  hm_fen_slickhide:    mat('hm_fen_slickhide', 'Fen Slickhide', 2, 'scale', 40, 'Water will not stay on it. Neither will a knife, the first few tries.'),
  hm_glimmer_mucus:    mat('hm_glimmer_mucus', 'Glimmer Mucus', 2, 'oil', 44, 'Sold in the city as face cream, under another name.'),
  hm_gill_frill:       mat('hm_gill_frill', 'Gill Frill', 3, 'filament', 96, 'Pink, feathery, and still opening and closing a little.'),
  hm_lure_glass:       mat('hm_lure_glass', 'Lure Glass', 3, 'shard', 150, 'A curved pane of the false lantern. You keep thinking you see a road in it.'),
  hm_paddle_fin:       mat('hm_paddle_fin', 'Paddle Fin', 3, 'fish', 150, 'Longer than a rowing boat and a good deal more willing.'),
  hm_drowned_star_gall: mat('hm_drowned_star_gall', 'Drowned Star Gall', 4, 'gem', 520, 'Something bright fell in the fen and the fen decided to keep it.'),
  // Kilnback Rumbler
  hm_kiln_shale:       mat('hm_kiln_shale', 'Kiln Shale', 2, 'plate', 48, 'Glazed on one side. On the other, a thumbprint nobody has claimed.'),
  hm_slag_bead:        mat('hm_slag_bead', 'Slag Bead', 2, 'core', 52, 'A drop of glass with a tiny crackling weather inside.'),
  hm_ember_toenail:    mat('hm_ember_toenail', 'Ember Toenail', 3, 'fang', 110, 'Brannoc uses one as a doorstop. In winter he uses it as a stove.'),
  hm_vent_collar:      mat('hm_vent_collar', 'Vent Collar', 3, 'core', 168, 'The rim of a chimney that used to be part of an animal. Whistles in a draught.'),
  hm_clubstone:        mat('hm_clubstone', 'Clubstone', 3, 'ore', 168, 'Slag, iron and at least three teapots.'),
  hm_banked_heart_gall: mat('hm_banked_heart_gall', 'Banked Heart Gall', 4, 'gem', 560, 'Ember that has learned patience. Do not store with butter.'),
  // Hushwing Greatmoth
  hm_hushdown:         mat('hm_hushdown', 'Hushdown', 2, 'spore', 74, 'Drop it and listen. Exactly.'),
  hm_rime_scale_dust:  mat('hm_rime_scale_dust', 'Rime Scale-dust', 2, 'dust', 80, 'Draws frost ferns on the inside of the jar, a different one each night.'),
  hm_comb_antenna:     mat('hm_comb_antenna', 'Comb Antenna', 3, 'leaf', 160, 'Turns, very slowly, to face the nearest lit window.'),
  hm_wing_pane:        mat('hm_wing_pane', 'Wing Pane', 4, 'shard', 260, 'A leaf of living frosted glass, cold on both sides. It comes away only when a wing breaks.'),
  hm_veil_streamer:    mat('hm_veil_streamer', 'Veil Streamer', 4, 'filament', 260, 'Four metres of nothing much. It hangs upward.'),
  hm_stillwinter_gall: mat('hm_stillwinter_gall', 'Stillwinter Gall', 5, 'gem', 900, 'Inside, one snowflake has been falling for eleven years.'),
  // Skyglass Stilter
  hm_skyglass_splinter: mat('hm_skyglass_splinter', 'Skyglass Splinter', 2, 'shard', 82, 'A sliver of yesterday\'s ceiling.'),
  hm_stilt_sinew:      mat('hm_stilt_sinew', 'Stilt Sinew', 2, 'filament', 88, 'Pull it tight and it hums a perfect fifth. Pull it tighter and apologise.'),
  hm_knee_facet:       mat('hm_knee_facet', 'Knee Facet', 3, 'gem', 172, 'Cut on forty faces by nothing but walking.'),
  hm_lampeye_lens:     mat('hm_lampeye_lens', 'Dwamp-Eye Lens', 4, 'star', 280, 'Look through and the world has a ruler laid over it.'),
  hm_plumb_weight:     mat('hm_plumb_weight', 'Plumb Weight', 4, 'drop', 280, 'It knows where down is, and is slightly smug about it.'),
  hm_zenith_gall:      mat('hm_zenith_gall', 'Zenith Gall', 5, 'gem', 960, 'White, warm and weightless at exactly noon.'),
  // Hollowhart
  hm_hollow_velvet:    mat('hm_hollow_velvet', 'Hollow Velvet', 3, 'dust', 140, 'Stroke it one way and it is fur. Stroke it the other and it is evening.'),
  hm_starburnt_hide:   mat('hm_starburnt_hide', 'Star-burnt Hide', 3, 'plate', 150, 'Pinpricks of light, not quite where they were an hour ago.'),
  hm_crown_tine:       mat('hm_crown_tine', 'Crown Tine', 4, 'crown', 320, 'One point of the ring. It aches when the moon is new.'),
  hm_window_shard:     mat('hm_window_shard', 'Window Shard', 5, 'star', 700, 'There is a sky in it. It is not this one.'),
  hm_comet_tuft:       mat('hm_comet_tuft', 'Comet Tuft', 5, 'starseed', 700, 'Leaves a streak across the table when you put it down.'),
  hm_unlit_heartgall:  mat('hm_unlit_heartgall', 'Unlit Heartgall', 5, 'moon', 1600, 'The only one that does not shine. Hold a dwamp near it and it leans toward the light, like anyone.'),
  // shared
  hm_gallchip_1:       mat('hm_gallchip_1', 'Gallchip', 1, 'gem', 30, 'A crumb of gall crystal, dull green. Eight of them make a decent argument at the bench.'),
  hm_gallchip_2:       mat('hm_gallchip_2', 'Bright Gallchip', 2, 'gem', 70, 'A clearer crumb. It rings if you flick it.'),
  hm_gallchip_3:       mat('hm_gallchip_3', 'Star Gallchip', 3, 'gem', 150, 'It would rather be higher up. Put it on a shelf and it creeps to the edge.'),
  hm_weatherglass:     mat('hm_weatherglass', 'Weatherglass', 4, 'storm', 420, 'Forms only in beasts that have lived through one winter too many. Whatever the forecast, it shows it upside down.'),
};
/** Trade at the bench: `chips` chips of the beast's tier buy one gall of any beast already quelled. */
export const GALL_TRADE = { chips: 8, glint: { 1: 300, 2: 700, 3: 1500, 4: 4000 }, extra: { 4: [['hm_window_shard', 1]] } };

// -----------------------------------------------------------------------------
// 5. STAT TEXT (single source of wording, so numbers and prose can never disagree)
// -----------------------------------------------------------------------------
export const STAT_NAMES = { hp: 'HP', atk: 'ATK', def: 'DEF', hpPct: 'max HP', atkPct: 'ATK', defPct: 'DEF', crit: 'crit rate', critDmg: 'crit damage', elemAll: 'elemental damage',
  physBonus: 'physical damage', energyRate: 'energy gain', healBonus: 'healing', staminaSave: 'stamina saved', skillCdr: 'skill cooldown reduction', moveSpd: 'movement speed',
  elem_ember: 'Ember damage', elem_rime: 'Rime damage', elem_volt: 'Volt damage', elem_bloom: 'Bloom damage', elem_tide: 'Tide damage', elem_lumen: 'Lumen damage' };
const FLAT_STATS = { hp: 1, atk: 1, def: 1 };
const EL_NAMES = { ember: 'Ember', rime: 'Rime', volt: 'Volt', bloom: 'Bloom', tide: 'Tide', lumen: 'Lumen' };
export function statText(stats) {
  const out = [];
  for (const k in stats || {}) out.push((STAT_NAMES[k] || k) + ' ' + (FLAT_STATS[k] ? (stats[k] > 0 ? '+' : '') + Math.round(stats[k]) : pct(stats[k])));
  return out.join(', ');
}
export function perkText(perks) {
  const out = [];
  for (const k in perks || {}) if (PERKS[k]) out.push(PERKS[k].text(perks[k]));
  return out.join(' ');
}
function passiveText(p) {
  const n = (x) => String(Math.round(x * 100) / 100);
  let s = p.always ? statText(p.always) + '. ' : '';
  switch (p.kind) {
    case 'procHit': return s + 'Hits have a ' + Math.round(p.chance * 100) + '% chance to loose ' + Math.round(p.scale * 100) + '% ATK as ' + EL_NAMES[p.element] + ' within ' + n(p.radius) + ' m (' + n(p.cd) + ' s cooldown).';
    case 'nthHit': return s + 'Every ' + ['', '', 'second', 'third', 'fourth', 'fifth'][p.n] + ' normal hit adds ' + Math.round(p.scale * 100) + '% ATK as ' + EL_NAMES[p.element] + ' within ' + n(p.radius) + ' m.';
    case 'afterSkill': return s + 'After an elemental skill: ' + statText(p.stats) + ' for ' + n(p.dur) + ' s.';
    case 'afterUlt': return s + 'After an ultimate: ' + statText(p.stats) + ' for ' + n(p.dur) + ' s.';
    case 'onReaction': return s + 'Triggering a reaction: ' + statText(p.stats) + ' for ' + n(p.dur) + ' s' + (p.energy ? ' and ' + p.energy + ' energy' : '') + '.';
    case 'onSwitchIn': return s + 'On taking the field: ' + statText(p.stats) + ' for ' + n(p.dur) + ' s.';
    case 'lowHp': return s + 'Below ' + Math.round(p.below * 100) + '% HP: ' + statText(p.stats) + '.';
    case 'highHp': return s + 'Above ' + Math.round(p.above * 100) + '% HP: ' + statText(p.stats) + '.';
    default: return s.trim();
  }
}

// -----------------------------------------------------------------------------
// 6. GALLWORK: 28 weapons, two lines per hero, meeting at the Hart
// -----------------------------------------------------------------------------
const WTYPE = { sorrel: 'sword', niv: 'bow', tock: 'focus', maren: 'glaive' };
const W_ATK = { thatchback: 26, cairnram: 28, skulk: 32, kilnback: 34, hushwing: 37, stilter: 38, hollowhart: 43 };
const W_TYPE_ATK = { sword: 0, bow: -1, focus: -2, glaive: 1 };
const W_RAR = { thatchback: 3, cairnram: 3, skulk: 4, kilnback: 4, hushwing: 5, stilter: 5, hollowhart: 5 };
const W_WEAR = { thatchback: 0.85, cairnram: 1, skulk: 0.95, kilnback: 0.7, hushwing: 1.05, stilter: 1.1, hollowhart: 0.9 };   // Temper wear multiplier
const W_LINE = { thatchback: 'earth', kilnback: 'earth', stilter: 'earth', cairnram: 'sky', skulk: 'sky', hushwing: 'sky', hollowhart: 'crown' };
function wCost(b) {
  const m = MATS[b], t = BEASTS[b].tier;
  if (t === 1) return { glint: 600, items: [[m.c1, 3], [m.c2, 2], [m.u, 1], [m.p, 1]] };
  if (t === 2) return { glint: 1800, items: [[m.c1, 4], [m.c2, 3], [m.u, 1], [m.p, 1], [m.t, 1], [b === 'kilnback' ? MATS.thatchback.m : MATS.cairnram.m, 1], ['starsteel_ingot', 2]] };
  if (t === 3) return { glint: 4000, items: [[m.c1, 5], [m.c2, 4], [m.u, 2], [m.p, 1], [m.t, 1], [m.g, 1], ['starsteel_ingot', 3]] };
  return { glint: 9000, items: [[m.c1, 5], [m.c2, 4], [m.u, 3], [m.p, 1], [m.t, 1], [m.g, 1], ['hollow_core', 1]] };
}
export const HUNT_WEAPONS = {};
function gw(id, name, hero, beast, sub, passive, toll, perks, desc) {
  const type = WTYPE[hero];
  if (passive && !passive.text) passive.text = passiveText(passive);
  HUNT_WEAPONS[id] = { id, name, type, rarity: W_RAR[beast], atk: W_ATK[beast] + W_TYPE_ATK[type], sub, passive, desc,
    hunt: { beast, hero, line: W_LINE[beast], tier: BEASTS[beast].tier, wear: W_WEAR[beast], toll, perks: perks || null } };
}
const P = (kind, name, o) => Object.assign({ kind, name }, o);
// --- Sorrel (swords)
gw('hw_furrowblade', 'Furrowblade', 'sorrel', 'thatchback', { hpPct: 0.08 }, P('highHp', 'Broad Shoulders', { above: 0.7, stats: { defPct: 0.15, atkPct: 0.06 } }), { element: 'bloom', add: 2 }, null,
  'Forged flat and wide from one brow-plate. Cuts beautifully; also useful for turnips.');
gw('hw_skirlhorn_falchion', 'Skirlhorn Falchion', 'sorrel', 'cairnram', { crit: 0.06 }, P('procHit', 'Second Turn', { chance: 0.25, cd: 4, scale: 0.6, radius: 2.5, element: 'volt' }), { element: 'volt', add: 2 }, null,
  'The horn was already the right shape. Brannoc mostly just agreed with it.');
gw('hw_wisplight_cutter', 'Wisplight Cutter', 'sorrel', 'skulk', { energyRate: 0.12 }, P('nthHit', 'False Lantern', { n: 4, scale: 0.6, radius: 2.8, element: 'tide' }), { element: 'tide', add: 3 }, { hush: 0.10 },
  'Lit from inside by something that wants you to come closer. Hold it by the other end.');
gw('hw_kilnmouth_cleaver', 'Kilnmouth Cleaver', 'sorrel', 'kilnback', { atkPct: 0.10 }, P('afterSkill', 'Door Open', { dur: 8, stats: { elem_ember: 0.18, atkPct: 0.08 } }), { element: 'ember', add: 3 }, { partDmg: 0.10 },
  'A fire-door on a handle. Kindle Rush opens it.');
gw('hw_hushfall_saber', 'Hushfall Saber', 'sorrel', 'hushwing', { critDmg: 0.20 }, P('onSwitchIn', 'Nobody Heard', { dur: 8, stats: { crit: 0.12, moveSpd: 0.06 } }), { element: 'rime', add: 3 }, { hush: 0.15 },
  'Drawn, it makes the room quieter. Sheathed, you notice the clock again.');
gw('hw_plumbline_edge', 'Plumbline Edge', 'sorrel', 'stilter', { elemAll: 0.10 }, P('procHit', 'True Vertical', { chance: 0.25, cd: 5, scale: 0.8, radius: 3, element: 'lumen' }), { element: 'lumen', add: 3 }, { tender: 0.08 },
  'Let go of the hilt and it stands on its point, waiting.');
gw('hw_hollowcrown_brand', 'Hollowcrown Brand', 'sorrel', 'hollowhart', { atkPct: 0.12 }, P('nthHit', 'What the Window Saw', { n: 3, scale: 0.8, radius: 3, element: 'lumen', always: { elemAll: 0.08 } }), { element: 'lumen', add: 4 }, { tender: 0.10 },
  'The blade is there because the sky around it is not.');
// --- Niv (bows)
gw('hw_thatchstring', 'Thatchstring', 'niv', 'thatchback', { hpPct: 0.08 }, P('highHp', 'Hide in the Hay', { above: 0.8, stats: { crit: 0.10 } }), { element: 'bloom', add: 2 }, { sense: 0.10 },
  'Bristle and straw, plaited in a pattern Niv describes as "correct".');
gw('hw_ramshorn_recurve', 'Ramshorn Recurve', 'niv', 'cairnram', { crit: 0.06 }, P('onReaction', 'Leading Stroke', { dur: 6, stats: { elemAll: 0.12 }, energy: 2 }), { element: 'volt', add: 2 }, null,
  'Stiff as a grudge. The arrows leave with a little crackle of relief.');
gw('hw_lurelight_bow', 'Lurelight Bow', 'niv', 'skulk', { energyRate: 0.12 }, P('procHit', 'Follow Me', { chance: 0.22, cd: 5, scale: 0.7, radius: 2.8, element: 'tide' }), { element: 'tide', add: 3 }, { trap: 0.15 },
  'The sight is a small teal light. Targets tend to look straight at it.');
gw('hw_bellows_bow', 'Bellows Bow', 'niv', 'kilnback', { atkPct: 0.08 }, P('nthHit', 'Full Draught', { n: 3, scale: 0.6, radius: 2.6, element: 'ember' }), { element: 'ember', add: 3 }, { partDmg: 0.12 },
  'Breathes in when drawn. Niv says the heat haze is ruining her measurements.');
gw('hw_mothwing_longbow', 'Mothwing Longbow', 'niv', 'hushwing', { critDmg: 0.22 }, P('afterSkill', 'Dwamp in a Window', { dur: 10, stats: { crit: 0.12, elem_rime: 0.12 } }), { element: 'rime', add: 4 }, { hush: 0.20 },
  'Limbs like folded wings. After dark they open a little by themselves.');
gw('hw_zenith_stavebow', 'Zenith Stave-Bow', 'niv', 'stilter', { elemAll: 0.10 }, P('highHp', 'Dead Level', { above: 0.6, stats: { critDmg: 0.24, crit: 0.05 } }), { element: 'lumen', add: 3 }, { tender: 0.12 },
  'Has a plumb line where other bows have an arrow rest. It has never once been wrong.');
gw('hw_hartstring', 'Hartstring', 'niv', 'hollowhart', { crit: 0.12 }, P('afterUlt', 'Constellation, Corrected', { dur: 12, stats: { atkPct: 0.22, elemAll: 0.14 } }), { element: 'lumen', add: 4 }, { tender: 0.12 },
  'Niv has redrawn the star chart three times to fit what she sees along this string, and is no longer sure which is mistaken.');
// --- Tock (foci)
gw('hw_sodturners_ledger', "Sodturner's Ledger", 'tock', 'thatchback', { hpPct: 0.08 }, P('onReaction', 'Good Tilth', { dur: 7, stats: { defPct: 0.12, energyRate: 0.10 } }), { element: 'bloom', add: 3 }, { sense: 0.10 },
  'A book bound in hide. It keeps the accounts of every field it has ever been hit with.');
gw('hw_stormfleece_spindle', 'Stormfleece Spindle', 'tock', 'cairnram', { elem_volt: 0.09 }, P('procHit', 'Carding', { chance: 0.28, cd: 4, scale: 0.6, radius: 2.8, element: 'volt' }), { element: 'volt', add: 2 }, null,
  'Spins thunder into yarn. Tock is knitting something and will not be drawn on what.');
gw('hw_wisp_jar', 'Wisp Jar', 'tock', 'skulk', { energyRate: 0.14 }, P('onSwitchIn', 'Lid Off', { dur: 9, stats: { elemAll: 0.14, moveSpd: 0.05 } }), { element: 'tide', add: 4 }, null,
  'Labelled, for once: "NOT A LANTERN".');
gw('hw_kiln_bellowsbox', 'Kiln Bellows-Box', 'tock', 'kilnback', { atkPct: 0.08 }, P('nthHit', 'Third Firing', { n: 3, scale: 0.8, radius: 3, element: 'ember' }), { element: 'ember', add: 4 }, { partDmg: 0.10 },
  'An accordion that only knows one note, and the note is on fire.');
gw('hw_hush_lantern', 'Hush Lantern', 'tock', 'hushwing', { critDmg: 0.18 }, P('afterSkill', 'Shutter Half Closed', { dur: 12, stats: { elemAll: 0.18 } }), { element: 'rime', add: 4 }, { hush: 0.15 },
  'Throws a small circle of silence. Tock talks louder to compensate.');
gw('hw_skyglass_orrery', 'Skyglass Orrery', 'tock', 'stilter', { elemAll: 0.12 }, P('procHit', 'Transit', { chance: 0.25, cd: 5, scale: 0.9, radius: 3.2, element: 'lumen' }), { element: 'lumen', add: 4 }, { toll: 0.10 },
  'Seven crystal moons on true orbits. Not one of them is a button.');
gw('hw_hollow_astrolabe', 'Hollow Astrolabe', 'tock', 'hollowhart', { elemAll: 0.16 }, P('onSwitchIn', 'Somewhere Else\'s Weather', { dur: 10, stats: { atkPct: 0.18, energyRate: 0.20 } }), { element: 'lumen', add: 5 }, { toll: 0.15 },
  'It gives your position with great accuracy, relative to a place that is not there any more.');
// --- Maren (glaives)
gw('hw_spadeclaw_glaive', 'Spadeclaw Glaive', 'maren', 'thatchback', { defPct: 0.10 }, P('highHp', 'Well Dug In', { above: 0.7, stats: { defPct: 0.15, elem_bloom: 0.08 } }), { element: 'bloom', add: 3 }, { guard: 0.10 },
  'Finally, a glaive that is openly a gardening tool.');
gw('hw_cairnhook', 'Cairnhook', 'maren', 'cairnram', { hpPct: 0.10 }, P('procHit', 'Dry Lightning', { chance: 0.25, cd: 4, scale: 0.7, radius: 3, element: 'volt' }), { element: 'volt', add: 3 }, { guard: 0.10 },
  'A shepherd\'s crook for a very particular sheep.');
gw('hw_finreach_glaive', 'Finreach Glaive', 'maren', 'skulk', { energyRate: 0.12 }, P('lowHp', 'Tide Turns', { below: 0.5, stats: { atkPct: 0.18, healBonus: 0.20 } }), { element: 'tide', add: 4 }, { heal: 0.15 },
  'It cuts wet. The fen parts for it out of old habit.');
gw('hw_slagcrook', 'Slagcrook', 'maren', 'kilnback', { atkPct: 0.08 }, P('nthHit', 'Broken Crockery', { n: 4, scale: 0.9, radius: 3.2, element: 'ember' }), { element: 'ember', add: 3 }, { partDmg: 0.15 },
  'There is a teacup handle fused into the haft. It is exactly where your thumb goes.');
gw('hw_streamer_glaive', 'Streamer Glaive', 'maren', 'hushwing', { critDmg: 0.20 }, P('afterSkill', 'Slow Ribbons', { dur: 12, stats: { crit: 0.10, atkPct: 0.10 } }), { element: 'rime', add: 4 }, { hush: 0.10 },
  'Two ribbons trail from the blade and arrive a moment after it does.');
gw('hw_stiltlimb_glaive', 'Stiltlimb Glaive', 'maren', 'stilter', { elemAll: 0.10 }, P('procHit', 'Measured Step', { chance: 0.25, cd: 5, scale: 0.9, radius: 3.2, element: 'lumen' }), { element: 'lumen', add: 3 }, { open: 0.10 },
  'Taller than Maren by a knee. It would prefer to be carried exactly upright.');
gw('hw_tine_of_the_hart', 'Tine of the Hart', 'maren', 'hollowhart', { hpPct: 0.18 }, P('afterSkill', 'Everything Grows Back', { dur: 12, stats: { atkPct: 0.18, healBonus: 0.20, elemAll: 0.10 } }), { element: 'lumen', add: 4 }, { guard: 0.15, heal: 0.15 },
  'One antler, given or lost; Maren will not say which. In spring it puts out a single white leaf.');

/** Forge nodes, one per weapon. parents: any ONE of them may be reforged (keeps uid and level); [] = forged from new. */
export const FORGE_TREE = {};
for (const id in HUNT_WEAPONS) {
  const w = HUNT_WEAPONS[id], h = w.hunt, sib = (b) => Object.keys(HUNT_WEAPONS).filter((k) => HUNT_WEAPONS[k].hunt.hero === h.hero && HUNT_WEAPONS[k].hunt.beast === b);
  const parents = { thatchback: [], cairnram: [], kilnback: sib('thatchback'), skulk: sib('cairnram'), stilter: sib('kilnback'), hushwing: sib('skulk'), hollowhart: sib('stilter').concat(sib('hushwing')) }[h.beast];
  FORGE_TREE[id] = { id, weapon: id, hero: h.hero, beast: h.beast, line: h.line, tier: h.tier, parents, cost: wCost(h.beast), outright: 1.6 };   // outright: glint and item multiplier (ceil) without a parent
}
export const LINE_NAMES = { earth: 'The Earth Line', sky: 'The Sky Line', crown: 'Where They Meet' };

// -----------------------------------------------------------------------------
// 7. HARNESS (armour). A forged piece is cut to fit everyone: all four heroes may wear it at once.
// -----------------------------------------------------------------------------
export const ARMOR_SLOTS = ['crest', 'mantle', 'treads'];
export const ARMOR_SLOT_NAMES = { crest: 'Crest', mantle: 'Mantle', treads: 'Treads' };
export const ARMOR_SETS = {
  // the first set: no beast needed, only what the meadow gives. temper: what its notches cost instead of beast chips and galls
  lampwarden:  { id: 'lampwarden', name: 'Lampwarden', beast: null, tier: 0, temper: { chip: 'skyiron_ore', g: 'starsteel_ingot' }, def: [8, 12, 7], res: { ember: 0.04 }, colors: { a: '#4a4570', b: '#e8b04a', c: '#fff1d6' },
    two: { name: 'Night Round', stats: { staminaSave: 0.05 }, perks: {} }, three: { name: 'Light Feet', stats: { staminaSave: 0.05, moveSpd: 0.03 }, perks: {} },
    desc: 'Quilted patrol cloth with a mask-wood collar. Every Warden sews their own, and every Warden says theirs is the straight one.', pieces: ['Lampwarden Hood', 'Lampwarden Coat', 'Lampwarden Boots'] },
  sodwarden:   { id: 'sodwarden', name: 'Sodwarden', beast: 'thatchback', tier: 1, def: [14, 20, 12], res: { bloom: 0.08, ember: -0.04 }, colors: { a: '#7a5a44', b: '#c9a24a', c: '#6fae4a' },
    two: { name: 'Forager', stats: { staminaSave: 0.08 }, perks: { sense: 0.30, glean: 1 } }, three: { name: 'Dig In', stats: { defPct: 0.10 }, perks: { guard: 0.25, heal: 0.15 } },
    desc: 'Quilted hide with a straw collar. Warm, honest and never entirely free of beetles.', pieces: ['Sodwarden Hood', 'Sodwarden Coat', 'Sodwarden Boots'] },
  stormfleece: { id: 'stormfleece', name: 'Stormfleece', beast: 'cairnram', tier: 1, def: [16, 22, 14], res: { volt: 0.09, bloom: -0.04 }, colors: { a: '#5b6076', b: '#e6e8f2', c: '#9fc4ff' },
    two: { name: 'Static Wool', stats: { energyRate: 0.12 }, perks: { toll: 0.15 } }, three: { name: 'Ramheart', stats: { atkPct: 0.08 }, perks: { roar: 1, open: 0.10 } },
    desc: 'A shearling coat that greets you with a small shock each morning.', pieces: ['Stormfleece Horns', 'Stormfleece Shearling', 'Stormfleece Hobnails'] },
  fenlamp:     { id: 'fendwamp', name: 'Fendwamp', beast: 'skulk', tier: 2, def: [26, 36, 22], res: { tide: 0.09, volt: -0.05 }, colors: { a: '#1f3f42', b: '#3fd0c0', c: '#ff7fa8' },
    two: { name: 'Lure-Light', stats: { skillCdr: 0.08 }, perks: { trap: 0.30, hush: 0.15 } }, three: { name: 'Slickhide', stats: { moveSpd: 0.05 }, perks: { iframe: 0.06 } },
    desc: 'Close-fitting and faintly luminous. You will never lose each other in fog, for better or worse.', pieces: ['Fendwamp Cowl', 'Fendwamp Slicker', 'Fendwamp Waders'] },
  kilnplate:   { id: 'kilnplate', name: 'Kilnplate', beast: 'kilnback', tier: 2, def: [34, 46, 28], res: { ember: 0.11, tide: -0.06 }, colors: { a: '#b5603a', b: '#3f3540', c: '#ffd04a' },
    two: { name: 'Banked Heat', stats: { atkPct: 0.08 }, perks: { partDmg: 0.15 } }, three: { name: 'Bulwark', stats: { defPct: 0.12, hpPct: 0.08 }, perks: { guard: 0.35 } },
    desc: 'Glazed tile over leather. Clinks. Somebody has painted a little blue ship on the inside.', pieces: ['Kilnplate Helm', 'Kilnplate Hauberk', 'Kilnplate Greaves'] },
  hushdown:    { id: 'hushdown', name: 'Hushdown', beast: 'hushwing', tier: 3, def: [40, 56, 34], res: { rime: 0.11, ember: -0.06 }, colors: { a: '#dfe9f7', b: '#8fa8d8', c: '#ffe9a8' },
    two: { name: 'Soft Tread', stats: { crit: 0.06 }, perks: { hush: 0.35, wear: -0.15 } }, three: { name: 'Stillwinter', stats: { critDmg: 0.18 }, perks: { tender: 0.12 } },
    desc: 'A white ruff, a long quiet coat. People tend to finish their sentences more gently around it.', pieces: ['Hushdown Ruff', 'Hushdown Longcoat', 'Hushdown Slippers'] },
  skyglass:    { id: 'skyglass', name: 'Surveyor', beast: 'stilter', tier: 3, def: [44, 60, 38], res: { lumen: 0.11, volt: -0.06 }, colors: { a: '#d8d4ee', b: '#9fb4ff', c: '#ffd98a' },
    two: { name: 'Prismatic', stats: { elemAll: 0.10 }, perks: { toll: 0.20 } }, three: { name: 'Dead Level', stats: { staminaSave: 0.12 }, perks: { iframe: 0.04, cling: 0.40, open: 0.15 } },
    desc: 'Crystal joints, gold rivets, perfect posture. You stand up straighter just looking at it.', pieces: ['Surveyor Circlet', 'Surveyor Tabard', 'Surveyor Stilt-Boots'] },
  hollowcrown: { id: 'hollowcrown', name: 'Hollowcrown', beast: 'hollowhart', tier: 4, def: [52, 70, 44], res: { ember: 0.06, rime: 0.06, volt: 0.06, bloom: 0.06, tide: 0.06, lumen: 0.06 }, colors: { a: '#1e1a4a', b: '#c9b8ff', c: '#fff4d0' },
    two: { name: 'Fourth Lantern', stats: { atkPct: 0.08 }, perks: { wick: 1 } }, three: { name: 'Wears the Weather', stats: { elemAll: 0.12, critDmg: 0.12 }, perks: { resistAll: 0.12, lowDmg: 0.15, gall: 0.05 } },
    desc: 'Velvet the colour of ten past midnight. The stars on it are right for the date, though not always for this year.', pieces: ['Hollowcrown Antlers', 'Hollowcrown Mantle', 'Hollowcrown Steps'] },
};
function aCost(setId, slot) {
  if (setId === 'lampwarden') return { glint: 0, items: { crest: [['cracked_mask', 2], ['meadow_wheat', 2]], mantle: [['cracked_mask', 3], ['lamp_oil', 2], ['meadow_wheat', 3]], treads: [['cracked_mask', 2], ['skyiron_ore', 1], ['meadow_wheat', 2]] }[slot] };
  const s = ARMOR_SETS[setId], m = MATS[s.beast], g = [0, 260, 800, 1800, 3600][s.tier];
  if (slot === 'crest') return { glint: g, items: [[m.c1, 2], [m.c2, 1], [m.u, 1]] };
  if (slot === 'treads') return { glint: g, items: [[m.c1, 2], [m.c2, 3]] };
  const items = [[m.c1, 3], [m.c2, 2], [m.p, 1]];
  if (m.t) items.push([m.t, 1]);
  if (s.tier >= 3) items.push([m.g, 1]);
  return { glint: Math.round(g * 1.5), items };
}
export const ARMOR_PIECES = {};
for (const sid in ARMOR_SETS) ARMOR_SLOTS.forEach((slot, i) => {
  const s = ARMOR_SETS[sid], id = 'ha_' + sid + '_' + slot;
  ARMOR_PIECES[id] = { id, set: sid, slot, name: s.pieces[i], tier: s.tier, def: s.def[i], res: s.res, cost: aCost(sid, slot) };
});
/** Tempering a piece: level 1 -> 5. DEF x (1 + defPer * (level - 1)). chips = MATS[set.beast].chip; gall = MATS[set.beast].g; glint x tierMul[tier]. */
export const ARMOR_UPGRADE = { max: 5, defPer: 0.12, steps: [{ glint: 300, chips: 2 }, { glint: 700, chips: 3 }, { glint: 1500, chips: 4 }, { glint: 3000, chips: 5, gall: 1, items: [['hm_weatherglass', 1]] }], tierMul: { 0: 0.5, 1: 1, 2: 1.5, 3: 2, 4: 3 } };

// -----------------------------------------------------------------------------
// 8. TOOLS (belt) - counts live in the hunt save slice, not in the satchel
// -----------------------------------------------------------------------------
// carry = refilled free at the slate and every Wayfire; max = how many fit on the belt after crafting; craft null = free only.
export const HUNT_TOOLS = {
  temperstone: { id: 'temperstone', name: 'Temperstone', icon: 'ore', carry: -1, max: -1, mark: 1, cast: 0.65, craft: null, use: { kind: 'hone' },
    desc: 'Three unhurried strokes bring an edge back. Also bound to its own key, because you will need it at a bad moment.' },
  suntonic:    { id: 'suntonic', name: 'Suntonic', icon: 'phial', carry: 5, max: 8, mark: 1, cast: 1.1, craft: { yields: 1, items: [['sunberry', 2], ['honeycomb', 1]] }, use: { kind: 'heal', at: 0.65, frac: 0.35, flat: 60, over: 1.2, move: 0.3 },
    desc: 'Bottled afternoon. Heals 35% HP. You have to stand still enough to swallow.' },
  springroot:  { id: 'springroot', name: 'Springroot Chew', icon: 'root', carry: 2, max: 5, mark: 1, cast: 0.8, craft: { yields: 2, items: [['emberroot', 1], ['frostmint', 1]] }, use: { kind: 'stamina', at: 0.5, frac: 1, stats: { staminaSave: 0.25 }, dur: 45, move: 0.4 },
    desc: 'Fills your lungs right down to the bottom. All stamina back, and dodges cost a quarter less for 45 s.' },
  snarevine:   { id: 'snarevine', name: 'Snarevine Coil', icon: 'leaf', carry: 1, max: 3, mark: 1, cast: 1.2, craft: { yields: 1, items: [['puff_spore', 2], ['meadow_wheat', 3]] }, use: { kind: 'trap', at: 0.9, radius: 2.8, arm: 1.0, life: 90, hold: 8, worn: 0.65, toll: null, move: 0 },
    desc: 'Set it, step back, look tasty. Holds a beast for eight seconds; a little less each time it falls for it.' },
  joltcoil:    { id: 'joltcoil', name: 'Jolt Coil', icon: 'filament', carry: 1, max: 3, mark: 2, cast: 1.2, craft: { yields: 1, items: [['wisp_filament', 2], ['skyiron_ore', 1]] }, use: { kind: 'trap', at: 0.9, radius: 2.8, arm: 1.0, life: 90, hold: 5.5, worn: 0.7, toll: ['volt', 45], move: 0 },
    desc: 'One of Tock\'s. The label says "PROBABLY". Holds for a shorter time and leaves a good deal of Volt behind.' },
  glintflare:  { id: 'glintflare', name: 'Glint Flare', icon: 'star', carry: 2, max: 5, mark: 1, cast: 0.5, craft: { yields: 2, items: [['gleam_dust', 1], ['lamp_oil', 1]] }, use: { kind: 'flash', at: 0.3, range: 20, arc: 2.4, dur: 9, fade: 0.7, move: 0.7 },
    desc: 'A handful of noon. Blinds anything looking your way and drops whatever is flying.' },
  kettlechime: { id: 'kettlechime', name: 'Kettle Chime', icon: 'pot', carry: 1, max: 3, mark: 1, cast: 0.7, craft: { yields: 2, items: [['skyiron_ore', 1], ['pine_nut', 1]] }, use: { kind: 'lure', at: 0.4, range: 70, dur: 14, move: 0.5 },
    desc: 'It sounds exactly like dinner. A beast that is not already cross will come and stand on it.' },
  sourbloom:   { id: 'sourbloom', name: 'Sourbloom Pod', icon: 'posy', carry: 1, max: 3, mark: 1, cast: 0.5, craft: { yields: 2, items: [['glowcap', 1], ['ashpepper', 1]] }, use: { kind: 'repel', at: 0.3, range: 14, dur: 10, move: 0.7 },
    desc: 'Smells like the inside of a boot in a different boot. The beast will move to its next ground.' },
  smokewick:   { id: 'smokewick', name: 'Smoke Wick', icon: 'mist', carry: 1, max: 4, mark: 1, cast: 0.4, craft: { yields: 2, items: [['lamp_oil', 1], ['puff_spore', 1]] }, use: { kind: 'smoke', at: 0.25, radius: 5, dur: 9, sight: 0.25, move: 0.8 },
    desc: 'A quiet grey corner to drink something in. Beasts lose track of you inside it.' },
  dreamcap:    { id: 'dreamcap', name: 'Dreamcap Bomb', icon: 'mushroom', carry: 0, max: 2, mark: 2, cast: 0.6, craft: { yields: 1, items: [['glowcap', 2], ['fen_lotus', 1]] }, use: { kind: 'bomb', at: 0.35, throw: 9, radius: 4, dmgFrac: 0, toll: ['bloom', 60], move: 0.6 },
    desc: 'Lullaby, with a fuse. Two will send most things to sleep. Choose your alarm clock carefully.' },
  kilnpot:     { id: 'kilnpot', name: 'Kiln Pot', icon: 'ember', carry: 0, max: 3, mark: 2, cast: 0.9, craft: { yields: 1, items: [['ashpepper', 2], ['emberroot', 1], ['lamp_oil', 1]] }, use: { kind: 'bomb', at: 0.6, throw: 3, fuse: 2.2, radius: 4.5, dmgFrac: 0.018, partDmg: 900, wake: true, heroDmg: 0.3, toll: ['ember', 25], move: 0.4 },
    desc: 'Set it by a sleeping beast, retire to a sensible distance, reconsider the distance.' },
  glowdab:     { id: 'glowdab', name: 'Glowdab', icon: 'float', carry: 2, max: 4, mark: 1, cast: 0.4, craft: { yields: 3, items: [['glowcap', 1]] }, use: { kind: 'mark', at: 0.2, range: 30, dur: 240, move: 0.8 },
    desc: 'A sticky dollop of teal light. Whatever you hit with it shows on the Lampward for four minutes.' },
  homingwick:  { id: 'homingwick', name: 'Homing Wick', icon: 'lamp', carry: 1, max: 2, mark: 1, cast: 1.6, craft: { yields: 1, items: [['lamp_oil', 2], ['wisp_filament', 1]] }, use: { kind: 'home', at: 1.5, move: 0 },
    desc: 'Light one end here and you are standing by the Wayfire at the other. Works mid-fight if you can hold still that long.' },
};
export const TOOL_IDS = Object.keys(HUNT_TOOLS);
/** Belt order for cycling (temperstone has its own key too). */
export const BELT_ORDER = ['suntonic', 'springroot', 'temperstone', 'glintflare', 'snarevine', 'joltcoil', 'kettlechime', 'sourbloom', 'smokewick', 'dreamcap', 'kilnpot', 'glowdab', 'homingwick'];

// -----------------------------------------------------------------------------
// 9. TRAIL SUPPERS (one per writ, eaten at the slate or a Wayfire; lasts the whole writ)
// -----------------------------------------------------------------------------
export const SUPPERS = {
  wheat_egg_hash:   { id: 'wheat_egg_hash', name: 'Wheat-and-Egg Hash', icon: 'egg', mark: 1, cost: { glint: 40, items: [['meadow_wheat', 2], ['wild_egg', 1]] }, stats: { hpPct: 0.12 }, perks: { heal: 0.10 },
    desc: 'Fried hard on one side and forgiven on the other.' },
  honey_porridge:   { id: 'honey_porridge', name: 'Pine-Honey Porridge', icon: 'honey', mark: 1, cost: { glint: 60, items: [['meadow_wheat', 1], ['pine_nut', 2], ['honeycomb', 1]] }, stats: { staminaSave: 0.15 }, perks: { guard: 0.15 },
    desc: 'You could climb a mountain on this. People have, mostly to get more honey.' },
  sharpener_stew:   { id: 'sharpener_stew', name: "Grinder's Stew", icon: 'stew', mark: 1, cost: { glint: 60, items: [['sunberry', 2], ['skyiron_ore', 1]] }, stats: { atkPct: 0.06 }, perks: { wear: -0.30 },
    desc: 'There is a whetstone at the bottom. You are supposed to leave it there.' },
  fen_hotpot:       { id: 'fen_hotpot', name: 'Fen Hotpot', icon: 'pot', mark: 1, cost: { glint: 120, items: [['silverfin', 1], ['glowcap', 1], ['fen_lotus', 1]] }, stats: { energyRate: 0.18, skillCdr: 0.05 }, perks: { toll: 0.15 },
    desc: 'It glows, then you do, then everyone feels very clever.' },
  carvers_dumpling: { id: 'carvers_dumpling', name: "Carver's Dumplings", icon: 'bread', mark: 2, cost: { glint: 200, items: [['meadow_wheat', 2], ['silverfin', 1], ['ashpepper', 1]] }, stats: { crit: 0.05 }, perks: { glean: 1, sense: 0.20 },
    desc: 'Pleated by hand, twelve folds each. If you can fold these you can take a gall out clean.' },
  loaf_stew:        { id: 'loaf_stew', name: 'Emberroot Loaf-Stew', icon: 'curry', mark: 2, cost: { glint: 220, items: [['emberroot', 2], ['ashpepper', 1], ['meadow_wheat', 1]] }, stats: { atkPct: 0.12 }, perks: { partDmg: 0.10 },
    desc: 'The bowl is also the bread. The bread is also on fire.' },
  snowpear_compote: { id: 'snowpear_compote', name: 'Snowpear Compote', icon: 'pear', mark: 3, cost: { glint: 380, items: [['snowpear', 1], ['frostmint', 1], ['honeycomb', 1]] }, stats: { critDmg: 0.18, crit: 0.05 }, perks: { tender: 0.08 },
    desc: 'So cold and clear that you can see tomorrow in the spoon. It is Tuesday.' },
  wickkeepers_feast: { id: 'wickkeepers_feast', name: "Wick-Keeper's Feast", icon: 'feast', mark: 3, cost: { glint: 600, items: [['lanternrest_feast', 1], ['snowpear', 1], ['fen_lotus', 1]] }, stats: { hpPct: 0.10, atkPct: 0.10, defPct: 0.10 }, perks: { wick: 1 },
    desc: 'Every dwamp in the Kettle is lit for it. Pella counts them when you leave, and counts them when you come home.' },
};
/** One supper a day is "today's kettle": its glint and ingredient cost is waived. Index = day % length. */
export const KETTLE_ROTA = ['wheat_egg_hash', 'honey_porridge', 'sharpener_stew', 'fen_hotpot', 'carvers_dumpling', 'loaf_stew'];

// -----------------------------------------------------------------------------
// 10. WRITS (contracts)
// -----------------------------------------------------------------------------
// needs: { mark, done:[writ ids], cond (core.checkCond) }. A finished writ can always be taken again (repeat pays 60% glint).
function writ(id, name, beast, tier, o) {
  const b = BEASTS[beast], hard = !!o.hard;
  return Object.assign({ id, name, beast, tier, hard, level: b.level + (hard ? (o.lift || 6) : 0), limit: 25 * 60, wicks: 3, camp: b.camp, start: b.areas[0], hours: null, weather: null,
    needs: { mark: Math.min(tier, 4) }, rewards: { glint: 500, starseeds: 0, items: [] }, first: { starseeds: 10, items: [] }, key: false }, o);
}
export const HUNTS = {
  w_furrow: writ('w_furrow', 'The Field That Moved', 'thatchback', 1, { limit: 20 * 60, key: true, poster: 'Pella Marrowby', start: 'furrowfield', rewards: { glint: 700, items: [['hm_gallchip_1', 2]] }, first: { starseeds: 10, items: [['hm_meadowheart_gall', 1]] },
    brief: 'My turnips have gone. Not eaten, GONE. There is a trench where the field was, and the scarecrow is up the windmill. Whatever did it is wearing the rest of the field. I am not angry with it. I would like it to stop.', note: 'A good first quelling. Bring Ember and something to stand behind.' }),
  w_masonry: writ('w_masonry', 'Loose Masonry', 'cairnram', 1, { limit: 20 * 60, key: true, poster: 'Niv', start: 'needlefall_shelf', rewards: { glint: 900, items: [['hm_gallchip_1', 3]] }, first: { starseeds: 10, items: [['hm_thunderknot_gall', 1]] },
    brief: 'I built a survey cairn on Needlefall Shelf. The next day it was on Kindled Rise. The day after that it charged me. I have marked it on the map as "variable". Please make it stop varying.', note: 'It sticks in boulders when both horns are whole. Bloom takes the storm out of it.' }),
  w_wrong_lamp: writ('w_wrong_lamp', 'The Wrong Lantern', 'skulk', 2, { key: true, poster: 'Maren', start: 'reedglass_flats', needs: { mark: 2 }, rewards: { glint: 1700, items: [['hm_gallchip_2', 2]] }, first: { starseeds: 15, items: [['hm_drowned_star_gall', 1]] },
    brief: 'Three travellers this week have come to my door soaked to the eyebrows, and each of them says the same thing: they were following me. I was at home. Something out on the flats has learned how high I carry my dwamp.', note: 'It hears better than it sees. Volt, and the pools.' }),
  w_crockery: writ('w_crockery', 'Breakages Must Be Paid For', 'kilnback', 2, { key: true, poster: 'Brannoc Flint', start: 'cinder_shelf', needs: { mark: 2 }, rewards: { glint: 2000, items: [['hm_gallchip_2', 3]] }, first: { starseeds: 15, items: [['hm_banked_heart_gall', 1]] },
    brief: 'The Kilnback is walking the coal road again and it has sat on Gen\'s stall. No one hurt. Eleven teapots. It does not hold a grudge, it does not hold anything, it is a kiln, but the thing in its lid is cooking it from the inside. Cool it down for me. I am fond of it.', note: 'Get it to spin into a boulder and it will show you its belly.' }),
  w_overgrown: writ('w_overgrown', 'Overgrown', 'thatchback', 2, { hard: true, lift: 10, poster: 'Juno Tallow (Age 8)', start: 'windmill_lea', needs: { mark: 2, done: ['w_furrow'] }, rewards: { glint: 1900, items: [['hm_weatherglass', 1], ['hm_gallchip_2', 1]] },
    brief: 'THERE IS ANOTHER ONE and it has a WHOLE TREE on it and there is a BIRD in the tree. please do not hurt the bird. I have drawn you a picture of the bird so you know which one it is. it is the one on the tree', note: 'A hard-weather Delver. Same manners, more of them.' }),
  w_no_sound: writ('w_no_sound', 'No Sound on the Mountain', 'hushwing', 3, { limit: 30 * 60, key: true, poster: 'Old Hesper', start: 'foothold_snowfield', needs: { mark: 3 }, rewards: { glint: 3800, items: [['hm_gallchip_3', 2]] }, first: { starseeds: 20, items: [['hm_stillwinter_gall', 1]] },
    brief: 'You will think I am being sentimental. It used to sit on the sill and I used to read to it. Now it comes and the sound goes out of the house, and in the morning the milk is ice. Be quick, and be kind, and shut the gate after you.', note: 'Bring it down by the wings. Flares work. Ember works better.' }),
  w_out_of_true: writ('w_out_of_true', 'Out of True', 'stilter', 3, { limit: 30 * 60, key: true, poster: 'Orrin Dabble', start: 'crownshadow_shelf', needs: { mark: 3 }, rewards: { glint: 4300, items: [['hm_gallchip_3', 3]] }, first: { starseeds: 20, items: [['hm_zenith_gall', 1]] },
    brief: 'Splendid news: my theory is correct and it is walking about under the Crown on four legs! Less splendid: it has found the island to be three degrees out and is attempting to correct this by removing the parts that stick up. We, regrettably, stick up.', note: 'One leg. Always the same leg. Then everything comes down to your height.' }),
  w_old_wall: writ('w_old_wall', 'The Old Wall', 'cairnram', 3, { hard: true, lift: 15, limit: 25 * 60, poster: 'Captain Ilse Verrow', start: 'kindled_rise', needs: { mark: 3, done: ['w_masonry'] }, rewards: { glint: 3600, items: [['hm_weatherglass', 2], ['hm_gallchip_3', 1]] },
    brief: 'Grandfather\'s ram. The actual one. It has been struck by lightning so many times that it has started to expect it. My compliments to it, and then please move it off the Waydwamp line.', note: 'Always one leap more than you budgeted for.' }),
  w_deep_light: writ('w_deep_light', 'A Light Under the Steps', 'skulk', 3, { hard: true, lift: 12, limit: 30 * 60, poster: 'Fenwick', start: 'southmere_bank', needs: { mark: 3, done: ['w_wrong_lamp'] }, hours: [20.5, 4.5], rewards: { glint: 3900, items: [['hm_weatherglass', 2], ['hm_gallchip_3', 1]] },
    brief: 'Got a bite. Big one. Been three days now and I have worked out that I am not the one holding the rod.', note: 'Night work. Two lanterns on the water; one of them is Fenwick.' }),
  w_verrows_autumn: writ('w_verrows_autumn', "Verrow's Autumn", 'hollowhart', 4, { limit: 35 * 60, key: true, poster: 'Captain Ilse Verrow', start: 'crownshadow_shelf', needs: { mark: 4 }, rewards: { glint: 9000, items: [['hm_gallchip_3', 6]] }, first: { starseeds: 60, items: [['hm_unlit_heartgall', 1], ['hollow_core', 1]] },
    brief: 'Nine years I have gone up there and not drawn my sword. It looks at me and I look at it, and I come home. I do not think it is dangerous. I think it is a hole that has been asked to be a deer, and it is tired. I would go myself, but it already knows my face. Take all four dwamps.', note: 'It wears the weather. Read the coat.' }),
  w_second_firing: writ('w_second_firing', 'Second Firing', 'kilnback', 4, { hard: true, lift: 12, limit: 30 * 60, poster: 'Gen', start: 'coalpicker_flat', needs: { mark: 4, done: ['w_crockery'] }, rewards: { glint: 6500, items: [['hm_weatherglass', 3], ['hm_gallchip_3', 2]] },
    brief: 'Replaced the stall. Replaced the teapots. Mr. Brianton says he heard clinking. Mr. Brianton is a snail and has no ears, and he has gone in and shut the door.', note: 'It starts Stoked and stays there.' }),
  w_unlit: writ('w_unlit', 'The Hart, Unlit', 'hollowhart', 4, { hard: true, lift: 8, hpMul: 0.7, limit: 35 * 60, wicks: 2, poster: '(no name; the chalk is still wet)', start: 'ashfall_verge', needs: { mark: 4, done: ['w_verrows_autumn'] }, hours: [20.5, 4.5], rewards: { glint: 14000, starseeds: 5, items: [['hm_weatherglass', 4], ['hm_gallchip_3', 5]] }, first: { starseeds: 60, items: [['crown_fragment', 1]] },
    brief: 'It came down to the edge of the village last night and stood by the slate until dawn. There were no prints in the morning. There was only this, already written.', note: 'Two Wicks. The window is all the way open.' }),
};
export const HUNT_IDS = Object.keys(HUNTS);
/** Trail Marks. A mark is reached when every listed writ has been finished once. */
export const MARKS = [
  { mark: 1, name: 'Trail Mark I',    need: [], text: 'You have a dwamp, a blade and permission to make things worse.' },
  { mark: 2, name: 'Trail Mark II',   need: ['w_furrow', 'w_masonry'], text: 'The captain has stopped checking your bootlaces.' },
  { mark: 3, name: 'Trail Mark III',  need: ['w_wrong_lamp', 'w_crockery'], text: 'Somebody has named a sandwich after you at the Kettle.' },
  { mark: 4, name: 'Trail Mark Lodestar', need: ['w_no_sound', 'w_out_of_true'], text: 'Verrow turns the slate round. There was writing on the back the whole time.' },
];

/** Posted writs: two a day, any beast already quelled, one modifier each. rolled by huntgear.postedWrits(day). */
export const POSTED = { perDay: 2, glint: 1.25, starseeds: 6, limitBase: 25 * 60 };
export const MODIFIERS = {
  short_candle: { id: 'short_candle', name: 'Short Candle', text: 'Fourteen minutes on the clock.', set: { limit: 14 * 60 }, reward: 1.5, chips: 2 },
  one_wick:     { id: 'one_wick', name: 'One Wick', text: 'The first fall ends it.', set: { wicks: 1 }, reward: 1.7, chips: 3 },
  bare_belt:    { id: 'bare_belt', name: 'Empty Belt', text: 'Suntonics and a Temperstone. Nothing else.', set: { tools: ['suntonic', 'temperstone'] }, reward: 1.35, chips: 2 },
  no_supper:    { id: 'no_supper', name: 'No Supper', text: 'The kettle is off. Pella is not speaking to anyone.', set: { supper: false }, reward: 1.25, chips: 1 },
  big_one:      { id: 'big_one', name: 'The Big One', text: 'Half as tough again, and visibly larger.', set: { hp: 1.35, scale: 1.14 }, reward: 1.6, chips: 3 },
  bad_mood:     { id: 'bad_mood', name: 'Bad Mood', text: 'It angers twice as easily and stays that way.', set: { anger: 0.5, rageDur: 1.4 }, reward: 1.5, chips: 2 },
  true_storm:   { id: 'true_storm', name: 'Under Weather', text: 'Rain from start to finish. Everything is soaked, including you.', set: { weather: 'rain' }, reward: 1.3, chips: 2 },
  trophy:       { id: 'trophy', name: 'Collector\'s Eye', text: 'Break three parts, or the extra pay is not paid.', set: { breaks: 3 }, reward: 1.8, chips: 4 },
};

// -----------------------------------------------------------------------------
// 11. FIELD BOOK
// -----------------------------------------------------------------------------
export const LORE = {
  ranks: [
    { rank: 0, at: 0,   name: 'Rumour',   shows: ['silhouette'] },
    { rank: 1, at: 40,  name: 'Sighted',  shows: ['name', 'look', 'habitat', 'best'] },
    { rank: 2, at: 120, name: 'Studied',  shows: ['manner', 'tolls', 'breakables', 'signs'] },
    { rank: 3, at: 260, name: 'Known',    shows: ['zones', 'materials', 'attacks'], trailStart: 45 },
    { rank: 4, at: 480, name: 'Familiar', shows: ['odds', 'story', 'condition'], trailStart: 100 },
  ],
  points: { sign: 3, reveal: 12, attackSeen: 4, partBreak: 10, partFirst: 18, tollFirst: 14, glean: 3, quell: 45, hardQuell: 60, fail: 10 },
};
export const CONDITION = [   // what the hunt HUD says instead of a health bar (frac = hp left at most)
  { at: 1.0,  id: 'fresh',    text: 'Fresh as paint' }, { at: 0.8, id: 'ruffled', text: 'Ruffled' }, { at: 0.6, id: 'hurting', text: 'Breathing hard' },
  { at: 0.4,  id: 'worn',     text: 'Badly worn' },     { at: 0.2, id: 'limping', text: 'Barely standing' }, { at: 0.06, id: 'last', text: 'Nearly quelled' },
];

// -----------------------------------------------------------------------------
// 12. KEYS, MUSIC, STRINGS
// -----------------------------------------------------------------------------
/** Keyboard codes owned by hunt.js (free in input.js). F (intent.interact) is shared through G.focus. */
// R (parry), V, Z, H, K, RMB, LT and RT belong to src/systems/input.js. `brace` only WATCHES whether the parry key is still held.
export const HUNT_KEYS = { use: 'Tab', cycle: 'Digit5', hone: 'Digit6', aim: 'KeyY', pulse: 'KeyN', book: 'KeyO', brace: 'KeyR' };
export const HUNT_KEY_LABELS = { use: 'Tab', cycle: '5', hone: '6', aim: 'Y', pulse: 'N', book: 'O', brace: 'R' };

export const HUNT_MUSIC = {
  hunt_trail: { root: 57, scale: 'dorian',    bpm: 84,  lead: 'pluck', mood: 'hushed' },
  hunt_vale:  { root: 55, scale: 'dorian',    bpm: 132, lead: 'reed',  mood: 'stomping' },
  hunt_deep:  { root: 50, scale: 'phrygian',  bpm: 126, lead: 'reed',  mood: 'driving' },
  hunt_high:  { root: 54, scale: 'wholeTone', bpm: 138, lead: 'glass', mood: 'driving' },
  hunt_apex:  { root: 49, scale: 'aeolian',   bpm: 146, lead: 'choir', mood: 'grand' },
};

export const HUNT_TEXT = {
  layer: 'Writs', slateTitle: 'The Beastwrit Slate', benchTitle: 'Gallwork Bench', bookTitle: 'The Field Book',
  tabs: { writs: 'Writs', kettle: 'Kettle', belt: 'Belt', gallwork: 'Gallwork', harness: 'Harness', book: 'Field Book' },
  intro: 'Pieces of the fallen sky lodge in things. In a dwamp they make a Waydwamp; in a rock, a shrine. In an animal they make a gall, and the animal gets very large and very unhappy. A writ asks you to go and take it out.',
  accept: 'Take the writ', setOut: 'Set out', abandon: 'Give up the writ', abandonAsk: 'Give up this writ? You keep what you have gathered.', repeat: 'Take it again',
  lockedMark: (n) => 'Needs ' + (TIER_NAMES[n] || ''), lockedDone: (name) => 'First finish "' + name + '"', nightOnly: 'After dark only', waitDark: 'Nothing here by daylight. Set out from the slate, or wait for dark.', hardGoing: 'Hard going at your level',
  accepted: (n) => 'Writ taken: ' + n, firstFire: (n) => 'Light the ' + n + ' and you can set straight out to it from now on.', fireLit: (n) => n + ' is lit', restocked: 'Belt refilled',
  signRead: { print: 'You read the print', mark: 'You read the mark', shed: 'You pocket what it shed', feed: 'You study its leavings' },
  revealed: (n) => n + ' found: the Lampward points the way', lost: 'It has slipped away. The Lampward gutters.', sees: 'It has seen you', unaware: 'It has not noticed you',
  roar: 'It roars', enraged: (n) => n + ' is furious', winded: (n) => n + ' is winded', limping: (n) => n + ' is limping for its den', standing: (n) => n + ' turns to make its last stand', sleeping: (n) => n + ' has fallen asleep', moving: (n) => n + ' is moving on',
  broke: (p) => p + ' broken', severed: (p) => p + ' severed', topple: 'It is down', bound: 'It is held fast', flipped: 'It is on its back',
  temper: { dulled: 'Your edge is dulled. Hone it.', spent: 'Your edge is gone', bright: 'Edge bright' },
  wick: (left) => left > 0 ? 'A Wick goes out. ' + left + (left === 1 ? ' is' : ' are') + ' left.' : 'The last Wick is burning', failWicks: 'The last Wick is out', failTime: 'The writ has burned down', failGone: 'You leave it for another day',
  quelled: (n) => n + ' is quelled', quelledSub: 'The gall is loose. Glean what it no longer needs.', wakes: 'It gets up, shakes itself, looks at you for a while, and goes home.', wakesApex: 'It bows. The stars in the ring are the old ones.',
  glean: 'Glean', gleanTail: 'Glean the tail', gather: 'Gather', read: 'Read', study: 'Study', rest: 'Rest at', light: 'Light', gall: 'A gall!',
  goHome: 'Return to Dwampville', stay: 'Stay a while', result: { ok: 'Writ fulfilled', fail: 'Writ unfulfilled' }, best: 'Best time', newBest: 'New best time', size: { runt: 'Smallest yet', giant: 'Biggest yet', smallStamp: 'Runt', bigStamp: 'Giant' },
  mark: (n) => n + ' earned', forged: (n) => n + ' forged', reforged: (a, b) => a + ' becomes ' + b, worn: (n) => n + ' fitted', cannot: { mode: 'Not now', combat: 'Not while something that size is watching', items: 'Not enough materials', glint: 'Not enough Glint', max: 'No more will fit', none: 'None left', trait: 'Not on this writ', supper: 'You have already eaten', locked: 'Not yet' },
  hud: { wicks: 'Wicks', time: 'Time', trail: 'Trailsense', temper: 'Temper', aim: 'Aim', brace: 'Brace', hone: 'Hone', use: 'Use', cycle: 'Next', aimAuto: 'Nearest part' },
  tips: [
    'The number\'s colour is the part\'s opinion: gold is tender, slate is glancing. Aim (Y) at what glows gold.',
    'You cannot dodge out of a swing until it has landed. Start fewer swings.',
    'Boulders stop charges. So does nothing else.',
    'Broken parts change the fight. Severed tails change the shopping.',
    'A sleeping beast takes the first blow very badly. Make it a big one.',
    'Every sign you read is a sign you never have to read again: the Field Book remembers.',
    'If your blade skids, stop and hone. If it still skids, you are hitting the wrong end.',
    'Read the coat, not the beast.',
    'Jump at its back and strike. A few of those and it sits down to think about it.',
  ],
};

// -----------------------------------------------------------------------------
// 13. SMALL PURE HELPERS shared by the four modules
// -----------------------------------------------------------------------------
/** Resolve a drop-table slot ('c1', 'g', 'chip'...) of a beast to an item id. */
export function matOf(beastId, slot) { const m = MATS[beastId]; return (m && m[slot]) || null; }
/** The part record of a beast by id. */
export function partOf(beastId, partId) { const b = BEASTS[beastId]; if (!b) return null; for (const p of b.parts) if (p.id === partId) return p; return null; }
/** Number of the damage-quality band for a multiplier: index into HUNT_TUNE.quality. */
export function qualityIndex(mul) { const q = HUNT_TUNE.quality; for (let i = 0; i < q.length; i++) if (mul >= q[i].min) return i; return q.length - 1; }
/** Drop table of a carve source: 'body' | 'shed' | 'reward' | 'tail' | part.drop key. Rows [slot, weight, count]. */
export function dropTable(beastId, source) { const b = BEASTS[beastId]; return b ? b.drops[source] || null : null; }
/** Every known way to get an item id from beasts: [{ beast, source, chance }]. For the Field Book and forge hints. */
export function sourcesOf(itemId) {
  const out = [];
  for (const bid of BEAST_IDS) {
    const d = BEASTS[bid].drops;
    for (const src in d) {
      let sum = 0, w = 0;
      for (const r of d[src]) { sum += r[1]; if (MATS[bid][r[0]] === itemId) w += r[1]; }
      if (w > 0) out.push({ beast: bid, source: src, chance: w / sum });
    }
  }
  return out;
}
/** Level-scaled fight numbers of a writ: { hp, atk, def, level, xp }. mod = MODIFIERS entry or null. */
export function fightStats(writId, mod, out) {
  const w = typeof writId === 'string' ? HUNTS[writId] : writId, b = BEASTS[w.beast], h = HUNT_TUNE.hard, o = out || {};
  const lift = w.level - b.level, k = lift > 0 ? 1 + lift * 0.075 : 1, set = (mod && mod.set) || {};
  o.level = w.level;
  o.hp = Math.round(b.hp * k * (w.hard ? h.hp : 1) * (w.hpMul || 1) * (set.hp || 1));
  o.atk = Math.round(b.atk * (lift > 0 ? 1 + lift * 0.045 : 1) * (w.hard ? h.atk : 1));
  o.def = Math.round(b.def * (lift > 0 ? 1 + lift * 0.03 : 1));
  o.xp = 0;   // heroes have no levels (GEAR.md); beasts pay in parts and materials
  return o;
}

// -----------------------------------------------------------------------------
// 14. REGISTRATION (runs once, at import)
// -----------------------------------------------------------------------------
let _registered = false;
/** Put hunt items / weapons / cues into the shared tables. Idempotent; called at import. */
export function registerHuntContent() {
  if (_registered) return;
  _registered = true;
  for (const id in HUNT_ITEMS) if (!ITEMS[id]) ITEMS[id] = HUNT_ITEMS[id];
  for (const id in HUNT_WEAPONS) if (!WEAPONS[id]) WEAPONS[id] = HUNT_WEAPONS[id];
  for (const id in HUNT_MUSIC) if (!MUSIC_CUES[id]) MUSIC_CUES[id] = HUNT_MUSIC[id];
}
registerHuntContent();

let _cleared = false;
/**
 * Keep the open floors of the hunting grounds, the Wayfires and the beast trails free of trees and boulders.
 * core.gatherNodes() is expanded and cached FIRST so that no existing gather node moves; then the circles are added to
 * the reserved list world.js reads while scattering. Must run after buildTerrain() and before world.init().
 * releaseHuntGrounds() takes the grounds and trails off the list again right after, because the block builder refuses to
 * place on reserved ground and players may well want a wall in there. The Wayfires stay reserved.
 */
export function reserveHuntGrounds() {
  if (_cleared) return false;
  _cleared = true;
  gatherNodes();
  const r = reservedZones(), seen = new Set();
  for (const id in HUNT_AREAS) { const a = HUNT_AREAS[id]; r.push({ id: 'hunt_open', x: a.x, z: a.z, r: a.r }); }
  for (const id in HUNT_CAMPS) { const c = HUNT_CAMPS[id]; r.push({ id: 'hunt_' + id, x: c.x, z: c.z, r: 6 }); }
  for (const s of [HUNT_SLATE, HUNT_BENCH]) r.push({ id: s.id, x: s.x, z: s.z, r: 2.2 });
  for (const k in HUNT_ROUTES) {
    const p = HUNT_ROUTES[k];
    for (let i = 1; i < p.length; i++) {
      const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), n = Math.max(1, Math.round(L / 5));
      for (let j = 0; j <= n; j++) {
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * j / n, z = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * j / n;
        const key = Math.round(x / 3) + ',' + Math.round(z / 3);
        if (seen.has(key)) continue;
        seen.add(key);
        r.push({ id: 'hunt_open', x, z, r: 2.6 });
      }
    }
  }
  return true;
}
export function releaseHuntGrounds() {
  const r = reservedZones();
  let w = 0;
  for (let i = 0; i < r.length; i++) if (r[i].id !== 'hunt_open') r[w++] = r[i];
  r.length = w;
}
// main.js emits 'boot:progress' { frac: 0.3 } between core.buildTerrain() and world.init(), and 0.66 right after it.
on('boot:progress', (e) => {
  if (!e) return;
  if (e.frac >= 0.25 && e.frac < 0.6) reserveHuntGrounds();
  else if (e.frac >= 0.6) releaseHuntGrounds();
});

freeze(HUNT_TUNE); freeze(BEAST_IDS); freeze(HUNT_IDS); freeze(TOOL_IDS);
