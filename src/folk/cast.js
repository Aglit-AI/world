// =============================================================================
// Aglitica: folk/cast.js
// Everybody who joined after the first nine. One file per part of the island; the bodies are in anime/folk/. All people, names and
// stories are our own. How an entry works: folk/village.js, at the top. After a change run  node src/folk/check.mjs
// =============================================================================
import { VILLAGE_FOLK } from './village.js';
import { WATER_FOLK } from './water.js';
import { HIGH_FOLK } from './high.js';
import { ROAD_FOLK } from './road.js';
import { CHOIR } from '../chapel/choir.js';
import { CHAPEL_FOLK } from '../chapel/matt.js';
import { VIK_FOLK } from '../vik/who.js';
import { RIDER_FOLK } from './riders.js';
import { voicesOf } from './voices.js';

export const EVERYBODY = [...VILLAGE_FOLK, ...VIK_FOLK, ...WATER_FOLK, ...HIGH_FOLK, ...ROAD_FOLK, ...CHAPEL_FOLK, ...RIDER_FOLK, ...CHOIR];
/** Only people whose finished body was looked at in the game walk about. ?folk=all shows the others too, for looking at them. */
const SEEN = [
  'wren_oddy', 'bartle_munn', 'sabina_crook', 'pip_tansy', 'ferrin_vale',
  'nettie_sedge', 'corin_ashby', 'dovie_reed', 'halden_broke', 'zephine_kort',
  'oren_slake', 'sunniva_dray', 'mirelle_ash', 'tovald_skree', 'ysanne_toll',
  'vik', 'quill_haverby', 'nomi_larkwell', 'rook_dannick', 'magda_thole', 'cobb_merriday', 'matt_ryan',
  'ash', 'cindy', 'dave', 'julie',
];
const all = typeof location !== 'undefined' && /[?&]folk=all\b/.test(location.search);
export const PEOPLE = EVERYBODY.filter((p) => all || SEEN.includes(p.id));
/** Plain data for the spoken replies (server/voice). Everybody, seen or not. */
export const CAST_FOLK = voicesOf(EVERYBODY);
