// =============================================================================
// World — wardrobe/look.js
// What a hero look may hold, for the wardrobe, for the save and for the server (relay.js). Pure: no three.js, no DOM.
//   look = { hair, eyes, main, trim, legs, shoes, accent, scarf, bits: PALETTE names, hat, face, back, hip: EXTRAS ids,
//            cut, coat, sleeve, lower, boot, cape, collar: SHAPES ids }
//   or { design }: a whole outfit of its own as packed text, checked by design.js; it stands alone, without the fields above.
// Unspecified fields inherit the character's measurements and colors.
// =============================================================================
import { topNames, bottomNames } from './tailoring.js';
import { PALETTE } from '../../buildings/creator/objects.js';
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
  hat: { orbitHelmet:'Orbital helmet', blossom:'Peach blossom', starclip:'Shooting star', ears:'Cat ears', phones:'Headphones', halo:'Golden halo', crown:'Little crown', beanie:'Pom beanie', pins:'Twin pins', beret: 'Baker beret', ribbon: 'Big ribbon', leaves: 'Leaf circlet', stars: 'Star pins', feelers: 'Moth feelers', lampcap: 'Lamplighter cap',
    bearskin:'Guard bearskin', campaign:'Campaign hat', alpine:'Alpine hat', conical:'Conical hat', boater:'Straw boater', flatbrim:'Flat brim', bowler:'Bowler', fez:'Fez', pillbox:'Pillbox cap', charro:'Charro hat' },
  face: { diveMask:'Dive mask and regulator', hoops:'Gold hoops', spark:'Star earrings', pearls:'Pearl studs', drops:'Drop earrings', rounds: 'Round glasses', halfmoon: 'Half-moon glasses', petal: 'Petal on the cheek' },
  back: { airTank:'Scuba cylinder', lifeSupport:'Life support', pack:'Daypack', wings: 'Moth wings', sash: 'Festival bow', scrolls: 'Map case' },
  aura: { petals:'Cherry blossoms', embers:'Flying embers', stars:'Starlight', frost:'Frost crystals', fireflies:'Fireflies', lilac:'Wisteria' },
  hip: { charm:'Star charm', pouch: 'Seed pouch', bell: 'Little bell', book: 'Pocket book' },
});
export const PLACES = Object.freeze(['hat', 'face', 'back', 'hip', 'aura']);
/** Another cut for a part of the outfit, or for the hair. One per part, for every hero. */
export const textiles=Object.freeze({
  check:'Plaid',diamond:'Diamonds',stripe:'Woven bands',dot:'Polka dots',
  pinstripe:'Pinstripes',herringbone:'Herringbone'
});
export const SHAPES = Object.freeze({
  cut: { bramble:'Feathered bob', spikes:'Brushed crop', fringe:'Split bangs', hime:'Hime cut', pony:'Low ponytail', tails:'Twin bunches', wispy:'Wispy layers', swept:'Windswept', part:'Curtain part', ivy:'Ivy part', shag:'Tousled shag', knot:'High knot', curls:'Soft crop', low:'Twin braids', sweep: 'Side sweep', lob: 'Wavy lob', bob: 'Short bob', tail: 'High ponytail', twins: 'Twin tails', buns: 'High pigtails', long: 'Long and loose', braid: 'Long braid' },
  coat: { ...topNames, cove:'Cove shirt and tie', grove:'Grove uniform', coast:'Coast hoodie', bay:'Bay jacket', dawn:'Dawn knit', fieldday:'Field shirt', studio:'Studio pullover', club:'Bow blazer', blazer:'Campus blazer', varsity:'Letter jacket', field:'Field jacket', sailor:'Sailor knit', long: 'Long coat', robe: 'Wrapped robe', puffer: 'Hoodie', guard:'Parade tunic' },
  sleeve: { bell: 'Bell sleeves', puff: 'Puff sleeves', cuff: 'Wide cuffs' },
  legwear: { bare:'Bare legs', socks:'Knee socks', tights:'Tights' },
  topWeave:textiles, weave:textiles,
  lower: { ...bottomNames, tapered:'Tapered trousers', pleats: 'Pleated skirt', tiers: 'Layered skirt', wide: 'Wide trousers' },
  boot: { tall: 'Tall boots', snow: 'Snow boots', laced: 'Laced boots' },
  cape: { short: 'Shoulder cape', long: 'Long cape', hood: 'Hooded cape' },
  collar: { fur: 'Fur collar', ruffle: 'Ruffled collar', high: 'High collar' },
});
// Length belongs to the skirt, independently of the coat and fabric dye.
export const HEMS = Object.freeze({short:'Short', knee:'Knee-length', midi:'Mid-calf', maxi:'Ankle-length'});
export function wearsSkirt(lower,coat,female) {
  if(lower)return lower==='aline'||lower==='pleats'||lower==='tiers';
  return coat==='robe'||coat==='long'||(female&&coat!=='field');
}
export const PARTS = Object.freeze(Object.keys(SHAPES));
export const PART_NAME = Object.freeze({ topWeave:'Top pattern', weave:'Bottom pattern', cut: 'Hairstyle', coat: 'Coat', sleeve: 'Sleeves', lower: 'Trousers or skirt', legwear: 'Legwear', boot: 'Boots', cape: 'Cape', collar: 'Collar' });
/** Which colour a shape takes. A hero without that colour field gets it with the shape. */
export const TINT = Object.freeze({ topWeave:'trim', weave:'trim', coat: 'main', sleeve: 'main', lower: 'legs', boot: 'shoes', cape: 'scarf', collar: 'trim' });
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
export const FRINGES = { curtain:'Curtain bangs', wisps:'Wispy fringe', side:'Deep side part', curl:'Loose curls' };
export const BEARDS={ moustache:'Moustache', full:'Short beard', long:'Long beard' };
export const DETAILS = { lines:'Fine lines', weathered:'Deep lines', freckles:'Freckles', beauty:'Beauty mark' };
export const MIN_STATURE = 60, MAX_STATURE = 125;
const measurements = ['flare','volume','hairLength','waist','hips','eyeSpace','eyeSize','eyeTilt','eyeOpen','brow','browSlope','nose','mouth','smile','chin','cheeks','jawWidth','shoulders','headSize','posture'];
export function features(raw) {
  const body = {};
  if (['male','female','any'].includes(raw?.gender)) body.gender=raw.gender;
  if (['male','female'].includes(raw?.frame)) body.frame=raw.frame;
  if (has(SKIN, raw?.skin)) body.skin = raw.skin;
  if (has(FACES, raw?.jaw)) body.jaw = raw.jaw;
  if (Number.isInteger(raw?.stature) && raw.stature >= MIN_STATURE && raw.stature <= MAX_STATURE) body.stature = raw.stature;
  if (Number.isInteger(raw?.build) && raw.build >= 80 && raw.build <= 125) body.build = raw.build;
  if (Number.isInteger(raw?.chest) && raw.chest >= 85 && raw.chest <= 120) body.chest = raw.chest;
  for (const key of measurements) {
    const value = raw?.[key];
    if (Number.isInteger(value) && value >= 80 && value <= 120) body[key] = value;
  }
  if(has(BEARDS,raw?.beard))body.beard=raw.beard;
  if (has(DETAILS,raw?.detail)) body.detail=raw.detail;
  return body;
}

/** A clean copy with only what this hero can wear; never throws. */
export function cleanLook(hero, raw) {
  const out = {}; if (!has(FIELDS, hero) || !raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  Object.assign(out, features(raw));
  if (raw.design !== undefined && unpack(raw.design)) return { ...out, design: raw.design };
  if (has(HEMS,raw.hem)) out.hem=raw.hem;
  if (has(FRINGES,raw.fringe)) out.fringe=raw.fringe;
  for (const p of PARTS) if (has(SHAPES[p], raw[p])) out[p] = raw[p];
  for (const f of COLOURS) if (has(PALETTE, raw[f])) out[f] = raw[f];
  for (const p of PLACES) if (has(EXTRAS[p], raw[p])) out[p] = raw[p];
  if (has(PALETTE, raw.bits) && PLACES.some((p) => out[p])) out.bits = raw.bits;
  return out;
}
/** The same look gives the same text, whatever order it was made in. */
export const lookKey = (l) => { let s = l && l.design ? 'design:' + l.design + ';' : ''; for (const k of [...COLOURS, ...PLACES, ...PARTS, 'hem', 'skin', 'jaw', 'stature', 'build', 'chest', 'fringe', 'detail','beard', 'gender', 'frame', ...measurements]) if (l && l[k]) s += k + ':' + l[k] + ';'; return s; };

/** Whole looks for one tap. Fields a hero does not have are left out by cleanLook. */
export const SETS = Object.freeze([
  ['Glade varsity', { main:'indigo', trim:'gold', legs:'ink', shoes:'cream', accent:'cream', coat:'varsity', boot:'laced', lower:'wide' }],
  ['Cedar walk', { main:'pine', trim:'sand', legs:'walnut', shoes:'ink', scarf:'cream', coat:'long', boot:'tall' }],
  ['Strawberry Creek', { main:'cream', trim:'rose', legs:'maroon', shoes:'walnut', accent:'rose', lower:'pleats', coat:'sailor', boot:'laced' }],
  ['Evening lecture', { main:'ink', trim:'ice', legs:'slate', shoes:'night', coat:'field', collar:'high', lower:'wide', face:'rounds' }],
  ['Fogbound', { main:'slate', trim:'cream', legs:'indigo', scarf:'teal', shoes:'ink', cape:'short', boot:'tall' }],
  ['Botanic garden', { main:'pine', trim:'sand', legs:'walnut', shoes:'ink', coat:'field', boot:'laced', hat:'beret' }],
  ['Harbor blue', { main:'indigo', trim:'cream', legs:'slate', shoes:'cream', coat:'sailor', lower:'wide' }],
  ['Rose bowl', { main:'maroon', trim:'cream', legs:'ink', shoes:'walnut', coat:'varsity', lower:'pleats', boot:'tall' }],
  ['Midnight rider', { main: 'indigo', trim: 'ice', scarf: 'night', legs: 'ink', shoes: 'iron', accent: 'sky', coat: 'long', cape: 'long', boot: 'tall' }],
  ['Orchard', { main: 'pine', trim: 'butter', scarf: 'cream', legs: 'oak', shoes: 'walnut', accent: 'red', hat: 'leaves', bits: 'leaf', sleeve: 'cuff', lower: 'tiers' }],
  ['Sakura tea', { hair: 'blush', main: 'cream', trim: 'rose', scarf: 'rose', legs: 'maroon', shoes: 'walnut', accent: 'leaf', hat: 'ribbon', bits: 'rose', coat: 'robe', cut: 'buns' }],
  ['Storm', { hair: 'slate', main: 'iron', trim: 'teal', scarf: 'teal', legs: 'night', shoes: 'ink', accent: 'mint', cape: 'hood', boot: 'laced' }],
  ['Baker', { hair: 'oak', main: 'white', trim: 'sand', scarf: 'clay', legs: 'oak', shoes: 'walnut', accent: 'gold', hat: 'beret', bits: 'clay', sleeve: 'puff', cut: 'bob' }],
  ['Moth court', { hair: 'lilac', main: 'violet', trim: 'butter', scarf: 'blush', legs: 'indigo', shoes: 'ink', accent: 'gold', hat: 'feelers', back: 'wings', bits: 'butter', sleeve: 'bell', lower: 'pleats' }],
  ['Frost', { hair: 'ice', main: 'sky', trim: 'white', scarf: 'white', legs: 'slate', shoes: 'iron', accent: 'blue', eyes: 'blue', coat: 'puffer', collar: 'fur', boot: 'snow' }],
  ['Glade club', {main:'ink', trim:'gold', legs:'ink', accent:'ice', scarf:'maroon', coat:'club', lower:'pleats', legwear:'socks', shoes:'walnut', boot:'tall', hat:'pins', bits:'ink'}],
  ['Sather hall', {main:'night', trim:'gold', legs:'maroon', accent:'cream', coat:'blazer', lower:'pleats', shoes:'walnut', boot:'tall', face:'drops'}],
  ['Scuba diver', { main:'ink', trim:'teal', legs:'ink', shoes:'teal', accent:'gold', coat:'field', collar:'high', lower:'tapered', boot:'tall', face:'diveMask', back:'airTank' }],
  ['Astronaut', { main:'cream', trim:'ember', legs:'cream', shoes:'ice', accent:'indigo', coat:'field', collar:'high', lower:'wide', boot:'snow', hat:'orbitHelmet', back:'lifeSupport' }],
  ['Lantern night', { hair: 'ink', main: 'ink', trim: 'gold', scarf: 'ember', legs: 'maroon', shoes: 'ink', accent: 'amber', eyes: 'amber', hat: 'lampcap', bits: 'gold', cape: 'short', cut: 'braid', collar: 'high' }],
]);
/** The colours of a look as #rrggbb, by field. Only fields that are changed. */
export function coloursOf(l) {
  if (l && l.design) { const d = unpack(l.design); return d ? tintsOf(d) : {}; }
  const out = {}; for (const f of COLOURS) if (l && has(PALETTE, l[f])) out[f] = PALETTE[l[f]]; return out;
}

// Prize hats are valid for saves and peers. Keep them out of starter lists and shuffles.
import {critters} from './critters.js';
for(const [,id,label] of critters)Object.defineProperty(EXTRAS.hat,id,{value:label});
