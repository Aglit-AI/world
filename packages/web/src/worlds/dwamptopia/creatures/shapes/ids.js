// =============================================================================
// shapes/ids.js — the creatures a player can be, by id, and the one check for a choice. Pure: no three.js, no DOM; the
// game server uses this file too. A choice is { s: id, k?: slime look }, or null for the hero's own shape.
// Ids are saved with the journey: add new ones, never rename or reuse one. What each one is: kinds.js.
// =============================================================================
import { ENEMIES } from '../../content/data.js';
import { KIND_IDS } from '../monsters/heights/kinds.js';
import { FOUNDERS, MARKET_NAMES } from '../../geography/lands/residents.js';
import { cleanLook } from '../../../../pets/look.js';

// Story characters and the people registered after terrain creation. The relay must know
// every permitted id even before the client loads the corresponding costume or dialogue.
export const VILLAGERS = Object.freeze({
  lucas_npc: 'Lucas',
  brindle: 'Gen',
  elder_wick: 'Apu',
  doctor: 'Dr. Jichen',
  pella: 'Pella Marrowby',
  brannoc: 'Jo',
  orrin: 'Orrin Dabble',
  juno: 'Juno Tallow',
  ilse: 'Captain Ilse Verrow',
  fenwick: 'Fenwick',
  hesper: 'Old Hesper',
  rachel: 'Rachel',
  jichen: 'Jichen',
  carshiv: 'Carshiv',
  mikelex: 'Mikelex',
  wren_oddy: 'Wren Oddy',
  bartle_munn: 'Bartle Munn',
  sabina_crook: 'Yi',
  pip_tansy: 'Pip Tansy',
  ferrin_vale: 'Ferrin Vale',
  nettie_sedge: 'Nettie Sedge',
  corin_ashby: 'Corin Ashby',
  dovie_reed: 'Dovie Reed',
  halden_broke: 'Halden Broke',
  zephine_kort: 'Zephine Kort',
  oren_slake: 'Oren Slake',
  sunniva_dray: 'Sunniva Dray',
  mirelle_ash: 'Mirelle Ash',
  tovald_skree: 'Tovald Skree',
  ysanne_toll: 'Ysanne Toll',
  quill_haverby: 'Weimoment',
  nomi_larkwell: 'Nomi Larkwell',
  rook_dannick: 'Timilian',
  magda_thole: 'Izzy',
  cobb_merriday: 'Jon',
  vik: 'Vik',
  matt_ryan: 'Matt Ryan',
  dave: 'Dave',
  julie: 'Julie',
  ash: 'Ash',
  cindy: 'Cindy',
  ...Object.fromEntries(Object.entries(FOUNDERS).map(([id,p])=>[id,p.name])),
  felele: 'Felele',
  ...MARKET_NAMES,
});

// Keep the server independent of huntdata.js, which installs game hooks.
export const HUNT_FORMS = Object.freeze({
  thatchback: ['Thatchback Delver', 0.39, 1.15], cairnram: ['Galehorn Cairnram', 0.34, 1.5],
  skulk: ['Wisplure Skulk', 0.29, 1.0], kilnback: ['Kilnback Rumbler', 0.28, 1.4],
  hushwing: ['Hushwing Greatmoth', 0.18, 1.35], stilter: ['Skyglass Stilter', 0.19, 1.7],
  hollowhart: ['Hollowhart', 0.26, 1.55],
});

export const SHAPE_IDS = Object.freeze([
  'ferryman', 'brianton', 'sahur', 'christcrane', 'creatorlucas', 'basaltgolem', 'pyredrake', 'rimewing', 'stormcoil', 'mammoth', 'megalodon', 'reaper', 'lich', 'nightflute', 'ashhorn', 'gloomlily', 'dondolo', 'bongobun', 'teapotato', 'flapjacktopus',
  'bramblemaw', 'noctyra', 'wyndlass', 'umbral_warden', 'sebowl', 'bellmother', 'choirhen', 'treelliot',
  'veyrhowl', 'slime', 'kevin', 'tong', 'shivmel', 'kellers', 'alx', 'elon2x', 'rileyna', 'alexjen', 'somfong', 'shijade', 'angus', 'kaya', 'toro', 'ellie', 'momo', 'mudgulp', 'kilnwallow',
  'haybellow', 'kilnhorn', 'cragwhistle', 'mossmantle', 'thistlehop', 'conebrisk', 'wickfrog', 'cinderpip',
  'chicken', 'bunhen', 'axolay', 'squirrelhen', 'cluckhorn', 'plumebuck', 'kilnscale', 'domewaddle', 'curlbeak', 'ringstilt', 'hushfin', 'fleecoil', 'jackadune', 'mothkit', 'glimmerfrill',
  'quillbrock', 'kitemarten', 'quaglet', 'shagtusk', 'meermole', 'flaptoad', 'camadillo', 'marmopard', 'tapanda', 'ibeleon', 'huskibou', 'puffermine',
  ...Object.keys(VILLAGERS).map((id) => 'npc_' + id),
  ...Object.keys(ENEMIES).map((id) => 'enemy_' + id),
  ...KIND_IDS.map((id) => 'enemy_' + id),
  ...Object.keys(HUNT_FORMS).map((id) => 'enemy_' + id),
]);
const KNOWN = new Set(SHAPE_IDS);

/** Whatever comes in, out comes a complete, allowed choice or null. A slime's name is dropped: strangers never see words from it. */
export function cleanShape(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || typeof raw.s !== 'string' || !KNOWN.has(raw.s)) return null;
  if (raw.s !== 'slime') return { s: raw.s };
  const k = cleanLook(raw.k); delete k.name; delete k.stay;
  return { s: 'slime', k };
}
export const sameShape = (a, b) => JSON.stringify(a || null) === JSON.stringify(b || null);
