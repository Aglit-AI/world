// =============================================================================
// Aglitica — wardrobe/look.js
// What a hero look may hold, for the wardrobe, for the save and for the server (relay.js). Pure: no three.js, no DOM.
//   look = { hair, eyes, main, trim, legs, shoes, accent, scarf, bits: PALETTE names, hat, face, back, hip: EXTRAS ids }
// A field that is missing means the hero's own. Looks only change colours and add small things: every hero keeps the
// complete outfit they come with, so no look can take a piece of clothing away.
// =============================================================================
import { PALETTE } from '../creator/objects.js';

/** What each hero can change, in the order the wardrobe shows it. */
export const FIELDS = Object.freeze({
  sorrel: [['hair', 'Hair'], ['main', 'Jacket'], ['trim', 'Trim'], ['scarf', 'Scarf'], ['legs', 'Trousers'], ['shoes', 'Boots'], ['eyes', 'Eyes']],
  niv: [['hair', 'Hair'], ['main', 'Coat'], ['trim', 'Trim'], ['legs', 'Skirt and cape'], ['accent', 'Buttons'], ['eyes', 'Eyes']],
  tock: [['hair', 'Hair'], ['main', 'Coat'], ['trim', 'Trim'], ['accent', 'Lining'], ['legs', 'Trousers'], ['shoes', 'Boots'], ['eyes', 'Eyes']],
  maren: [['hair', 'Hair'], ['main', 'Tunic'], ['scarf', 'Cape'], ['trim', 'Trim'], ['accent', 'Flowers'], ['legs', 'Skirt'], ['shoes', 'Boots'], ['eyes', 'Eyes']],
});
export const COLOURS = Object.freeze(['hair', 'eyes', 'main', 'trim', 'legs', 'shoes', 'accent', 'scarf', 'bits']);
/** Small things to wear on top. One per place. */
export const EXTRAS = Object.freeze({
  hat: { beret: 'Baker beret', ribbon: 'Big ribbon', leaves: 'Leaf circlet', stars: 'Star pins', feelers: 'Moth feelers', lampcap: 'Lamplighter cap' },
  face: { rounds: 'Round glasses', halfmoon: 'Half-moon glasses', petal: 'Petal on the cheek' },
  back: { wings: 'Moth wings', sash: 'Festival bow', scrolls: 'Map case' },
  hip: { pouch: 'Seed pouch', bell: 'Little bell', book: 'Pocket book' },
});
export const PLACES = Object.freeze(['hat', 'face', 'back', 'hip']);
const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

/** A clean copy with only what this hero can wear; never throws. */
export function cleanLook(hero, raw) {
  const out = {}; if (!has(FIELDS, hero) || !raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [f] of FIELDS[hero]) if (has(PALETTE, raw[f])) out[f] = raw[f];
  for (const p of PLACES) if (has(EXTRAS[p], raw[p])) out[p] = raw[p];
  if (has(PALETTE, raw.bits) && PLACES.some((p) => out[p])) out.bits = raw.bits;
  return out;
}
/** The same look gives the same text, whatever order it was made in. */
export const lookKey = (l) => { let s = ''; for (const k of [...COLOURS, ...PLACES]) if (l && l[k]) s += k + ':' + l[k] + ';'; return s; };

/** Whole looks for one tap. Fields a hero does not have are left out by cleanLook. */
export const SETS = Object.freeze([
  ['Midnight', { main: 'indigo', trim: 'ice', scarf: 'lilac', legs: 'ink', shoes: 'iron', accent: 'sky' }],
  ['Orchard', { main: 'pine', trim: 'butter', scarf: 'cream', legs: 'oak', shoes: 'walnut', accent: 'red', hat: 'leaves', bits: 'leaf' }],
  ['Sakura tea', { hair: 'blush', main: 'cream', trim: 'rose', scarf: 'rose', legs: 'maroon', shoes: 'walnut', accent: 'leaf', hat: 'ribbon', bits: 'rose' }],
  ['Storm', { hair: 'slate', main: 'iron', trim: 'teal', scarf: 'teal', legs: 'night', shoes: 'ink', accent: 'mint' }],
  ['Baker', { hair: 'oak', main: 'white', trim: 'sand', scarf: 'clay', legs: 'oak', shoes: 'walnut', accent: 'gold', hat: 'beret', bits: 'clay' }],
  ['Moth court', { hair: 'lilac', main: 'violet', trim: 'butter', scarf: 'blush', legs: 'indigo', shoes: 'ink', accent: 'gold', hat: 'feelers', back: 'wings', bits: 'butter' }],
  ['Frost', { hair: 'ice', main: 'sky', trim: 'white', scarf: 'white', legs: 'slate', shoes: 'iron', accent: 'blue', eyes: 'blue' }],
  ['Lantern night', { hair: 'ink', main: 'ink', trim: 'gold', scarf: 'ember', legs: 'maroon', shoes: 'ink', accent: 'amber', eyes: 'amber', hat: 'lampcap', bits: 'gold' }],
]);
