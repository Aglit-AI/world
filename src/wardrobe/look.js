// =============================================================================
// Aglitica — wardrobe/look.js
// What a hero look may hold, for the wardrobe, for the save and for the server (relay.js). Pure: no three.js, no DOM.
//   look = { hair, eyes, main, trim, legs, shoes, accent, scarf, bits: PALETTE names, hat, face, back, hip: EXTRAS ids,
//            cut, coat, sleeve, lower, boot, cape, collar: SHAPES ids }
//   or { design }: a whole outfit of its own as packed text, checked by design.js; it stands alone, without the fields above.
// A field that is missing means the hero's own. New shapes are cut to go OVER the outfit a hero comes with (shapes.js), so
// every look is a complete outfit and none can take a piece of clothing away.
// =============================================================================
import { PALETTE } from '../creator/objects.js';
import { unpack, tintsOf } from './design.js';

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
/** Another cut for a part of the outfit, or for the hair. One per part, for every hero. */
export const SHAPES = Object.freeze({
  cut: { sweep: 'Side sweep', lob: 'Wavy lob', bob: 'Short bob', tail: 'High ponytail', twins: 'Twin tails', buns: 'Two buns', long: 'Long and loose', braid: 'Long braid' },
  coat: { long: 'Long coat', robe: 'Wrapped robe', puffer: 'Puffy jacket' },
  sleeve: { bell: 'Bell sleeves', puff: 'Puff sleeves', cuff: 'Wide cuffs' },
  lower: { pleats: 'Pleated skirt', tiers: 'Layered skirt', wide: 'Wide trousers' },
  boot: { tall: 'Tall boots', snow: 'Snow boots', laced: 'Laced boots' },
  cape: { short: 'Shoulder cape', long: 'Long cape', hood: 'Hooded cape' },
  collar: { fur: 'Fur collar', ruffle: 'Ruffled collar', high: 'High collar' },
});
export const PARTS = Object.freeze(Object.keys(SHAPES));
export const PART_NAME = Object.freeze({ cut: 'Hairstyle', coat: 'Coat', sleeve: 'Sleeves', lower: 'Trousers or skirt', boot: 'Boots', cape: 'Cape', collar: 'Collar' });
/** Which colour a shape takes. A hero without that colour field gets it with the shape. */
export const TINT = Object.freeze({ coat: 'main', sleeve: 'main', lower: 'legs', boot: 'shoes', cape: 'scarf', collar: 'trim' });
const TINT_NAME = { main: 'Coat', legs: 'Trousers or skirt', shoes: 'Boots', scarf: 'Cape', trim: 'Trim' };
/** The colours this hero can choose while wearing `look`: [[field, name]…]. */
export function fieldsOf(hero, look) {
  const out = (FIELDS[hero] || []).map((f) => [...f]);
  for (const p in TINT) if (look && look[p] && !out.some(([f]) => f === TINT[p])) out.splice(-1, 0, [TINT[p], TINT_NAME[TINT[p]]]);
  return out;
}
const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

export const SKIN = Object.freeze({
  pearl: '#ffe5d4', peach: '#f6c8a7', honey: '#dfa377', amber: '#bd7955',
  chestnut: '#995b40', umber: '#754331', espresso: '#522e27',
});
// Jaw width, cheek width, chin length. The eyes and hairline stay anchored.
export const FACES = Object.freeze({
  diamond: [-.12,.11,.045], square: [.2,.05,-.025], soft: [.06,.035,-.035],
  oval: [0, 0, 0], round: [.15, .075, -.045], heart: [-.14, .075, .015],
  angular: [.17, -.035, .045], slender: [-.08, -.075, .065],
});
export function features(raw) {
  const body = {};
  if (has(SKIN, raw?.skin)) body.skin = raw.skin;
  if (has(FACES, raw?.jaw)) body.jaw = raw.jaw;
  if (Number.isInteger(raw?.stature) && raw.stature >= 90 && raw.stature <= 110) body.stature = raw.stature;
  if (Number.isInteger(raw?.build) && raw.build >= 80 && raw.build <= 125) body.build = raw.build;
  if (Number.isInteger(raw?.chest) && raw.chest >= 85 && raw.chest <= 120) body.chest = raw.chest;
  return body;
}

/** A clean copy with only what this hero can wear; never throws. */
export function cleanLook(hero, raw) {
  const out = {}; if (!has(FIELDS, hero) || !raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  Object.assign(out, features(raw));
  if (raw.design !== undefined && unpack(raw.design)) return { ...out, design: raw.design };
  for (const p of PARTS) if (has(SHAPES[p], raw[p])) out[p] = raw[p];
  for (const [f] of fieldsOf(hero, out)) if (has(PALETTE, raw[f])) out[f] = raw[f];
  for (const p of PLACES) if (has(EXTRAS[p], raw[p])) out[p] = raw[p];
  if (has(PALETTE, raw.bits) && PLACES.some((p) => out[p])) out.bits = raw.bits;
  return out;
}
/** The same look gives the same text, whatever order it was made in. */
export const lookKey = (l) => { let s = l && l.design ? 'design:' + l.design + ';' : ''; for (const k of [...COLOURS, ...PLACES, ...PARTS, 'skin', 'jaw', 'stature', 'build', 'chest']) if (l && l[k]) s += k + ':' + l[k] + ';'; return s; };

/** Whole looks for one tap. Fields a hero does not have are left out by cleanLook. */
export const SETS = Object.freeze([
  ['Glade varsity', { main:'indigo', trim:'gold', legs:'ink', shoes:'cream', accent:'cream', sleeve:'cuff', boot:'laced', lower:'wide' }],
  ['Cedar walk', { main:'pine', trim:'sand', legs:'walnut', shoes:'ink', scarf:'cream', coat:'long', boot:'tall' }],
  ['Strawberry Creek', { main:'cream', trim:'rose', legs:'maroon', shoes:'walnut', accent:'rose', lower:'pleats', sleeve:'puff', boot:'laced' }],
  ['Evening lecture', { main:'ink', trim:'ice', legs:'slate', shoes:'night', collar:'high', lower:'wide', face:'rounds' }],
  ['Fogbound', { main:'slate', trim:'cream', legs:'indigo', scarf:'teal', shoes:'ink', cape:'short', boot:'tall' }],
  ['Midnight rider', { main: 'indigo', trim: 'ice', scarf: 'night', legs: 'ink', shoes: 'iron', accent: 'sky', coat: 'long', cape: 'long', boot: 'tall' }],
  ['Orchard', { main: 'pine', trim: 'butter', scarf: 'cream', legs: 'oak', shoes: 'walnut', accent: 'red', hat: 'leaves', bits: 'leaf', sleeve: 'cuff', lower: 'tiers' }],
  ['Sakura tea', { hair: 'blush', main: 'cream', trim: 'rose', scarf: 'rose', legs: 'maroon', shoes: 'walnut', accent: 'leaf', hat: 'ribbon', bits: 'rose', coat: 'robe', cut: 'buns' }],
  ['Storm', { hair: 'slate', main: 'iron', trim: 'teal', scarf: 'teal', legs: 'night', shoes: 'ink', accent: 'mint', cape: 'hood', boot: 'laced' }],
  ['Baker', { hair: 'oak', main: 'white', trim: 'sand', scarf: 'clay', legs: 'oak', shoes: 'walnut', accent: 'gold', hat: 'beret', bits: 'clay', sleeve: 'puff', cut: 'bob' }],
  ['Moth court', { hair: 'lilac', main: 'violet', trim: 'butter', scarf: 'blush', legs: 'indigo', shoes: 'ink', accent: 'gold', hat: 'feelers', back: 'wings', bits: 'butter', sleeve: 'bell', lower: 'pleats' }],
  ['Frost', { hair: 'ice', main: 'sky', trim: 'white', scarf: 'white', legs: 'slate', shoes: 'iron', accent: 'blue', eyes: 'blue', coat: 'puffer', collar: 'fur', boot: 'snow' }],
  ['Lantern night', { hair: 'ink', main: 'ink', trim: 'gold', scarf: 'ember', legs: 'maroon', shoes: 'ink', accent: 'amber', eyes: 'amber', hat: 'lampcap', bits: 'gold', cape: 'short', cut: 'braid', collar: 'high' }],
]);
/** The colours of a look as #rrggbb, by field. Only fields that are changed. */
export function coloursOf(l) {
  if (l && l.design) { const d = unpack(l.design); return d ? tintsOf(d) : {}; }
  const out = {}; for (const f of COLOURS) if (l && has(PALETTE, l[f])) out[f] = PALETTE[l[f]]; return out;
}
