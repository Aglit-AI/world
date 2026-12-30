// =============================================================================
// mount/relay.js — the server's side of Cat Horses in a shared world (server/rooms.mjs loads it). Pure: no three.js, no DOM.
//   up    ride { k?, r }      k: the look; r: 1 riding, 2 out beside its rider, 0 at home
//   down  ride { p, k, r }    to everybody else; a newcomer finds the same in the player's card as rd { k, r }
// The look is cleaned again here, and the Cat Horse's name stays with its owner: strangers never see words from it.
// =============================================================================
import {isPremium,petsFree} from '../../pets/catalog.js';
import { outfit } from '../../pets/outfits.js';
import { cleanLook } from './look.js';
import { titles } from '../../ui/title-data.js';
import { SHAPE_IDS } from '../../worlds/dwamptopia/creatures/shapes/ids.js';
const forms = new Set([...SHAPE_IDS, 'tock', 'sorrel', 'maren', 'niv', 'winged_buffalo', 'dolphin_cat', 'galactic_bear', 'bike']);
export function mountLook(raw, form = raw?.form) {
  const k = cleanLook(raw);
  k.outfit=outfit(form||'cat_horse',raw?.outfit);
  if (titles.has(raw?.rank)) k.rank = raw.rank;
  if (forms.has(form)||isPremium(form)) k.form = form;
  return k;
}

const PER_SEC = 2, BURST = 4;
const wire = (raw) => { const k = mountLook(raw); delete k.name; return k; };

export function addRide(SAY) {
  SAY.ride = (link, p, room, m, now) => {
    if (m.r !== 0 && m.r !== 1 && m.r !== 2) return link.trouble(10, 'ride');
    const b = p.rideB || (p.rideB = { n: BURST, at: now });
    b.n = Math.min(BURST, b.n + Math.max(0, now - b.at) / 1000 * PER_SEC); b.at = now;
    if (b.n < 1) return link.trouble(1, 'ride rate');
    b.n--;
    const k=m.k===undefined&&p.ride?p.ride.k:wire(m.k);
    if(k.form==='dolphin_cat'&&m.r===1)return;
    if(!petsFree&&isPremium(k.form)&&(!link.account||!link.hub.opts.ownsPet?.(link.account,k.form)))return;
    p.ride = { k, r: m.r };
    return room.cast({ t: 'ride', p: p.slot, ...p.ride }, p);
  };
}
/** What a player's card carries, or nothing while they never called their Cat Horse. */
export const rideCard = (p) => (p.ride && (p.ride.r || p.ride.k.rank) ? { rd: p.ride } : {});
