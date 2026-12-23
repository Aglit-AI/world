// =============================================================================
// Aglitica — wardrobe/words.js
// The wardrobe's own plain reading of what a player writes ("a red coat, silver hair and glasses"): colour, clothes and hat words
// only, nothing else is understood or kept. Pure; no network. When a stronger reader is set (G.sys.wardrobe.setReader),
// its answer must have the same form and passes the same check in panel.js.
// Answer: { look: { field: PALETTE name | EXTRAS id }, ask: null | { q, field, options: [PALETTE names] }, heard: bool }
// =============================================================================
import { PALETTE } from '../creator/objects.js';
import { EXTRAS } from './look.js';

const COLOUR = {
  black: 'ink', dark: 'ink', grey: 'slate', gray: 'slate', silver: 'ice', white: 'white', snow: 'white',
  red: 'red', crimson: 'red', scarlet: 'red', wine: 'maroon', burgundy: 'maroon', orange: 'amber', copper: 'clay', rust: 'clay',
  yellow: 'butter', golden: 'gold', blond: 'butter', blonde: 'butter', green: 'leaf', forest: 'pine', olive: 'sage', moss: 'sage',
  blue: 'blue', navy: 'indigo', azure: 'sky', cyan: 'teal', turquoise: 'teal', aqua: 'mint', purple: 'violet', lavender: 'lilac',
  pink: 'rose', peach: 'blush', brown: 'oak', chestnut: 'walnut', beige: 'sand', tan: 'sand', ivory: 'cream', steel: 'iron',
};
for (const k of Object.keys(PALETTE)) COLOUR[k] = k;

const FIELD = {
  hair: 'hair', hairs: 'hair', fringe: 'hair', bangs: 'hair', braid: 'hair', ponytail: 'hair',
  eye: 'eyes', eyes: 'eyes',
  coat: 'main', jacket: 'main', top: 'main', shirt: 'main', hoodie: 'main', tunic: 'main', vest: 'main', dress: 'main', cloak: 'main', robe: 'main', sweater: 'main', jumper: 'main', clothes: 'main', outfit: 'main',
  trousers: 'legs', pants: 'legs', skirt: 'legs', shorts: 'legs', leggings: 'legs', jeans: 'legs', legs: 'legs',
  boots: 'shoes', boot: 'shoes', shoes: 'shoes', shoe: 'shoes', sandals: 'shoes', trainers: 'shoes',
  cape: 'scarf', scarf: 'scarf', collar: 'scarf', necklace: 'scarf', neckerchief: 'scarf', shawl: 'scarf',
  trim: 'trim', edges: 'trim', stripes: 'trim', stripe: 'trim', belt: 'accent', sash: 'accent', buttons: 'accent',
};
const THING = { beret: 'beret', ribbon: 'ribbon', bow: 'ribbon', leaves: 'leaves', circlet: 'leaves', wreath: 'leaves', crown: 'leaves', stars: 'stars', star: 'stars', pins: 'stars', feelers: 'feelers', antennae: 'feelers', moth: 'feelers', cap: 'lampcap', hat: 'lampcap',
  glasses: 'rounds', spectacles: 'rounds', petal: 'petal', wings: 'wings', wing: 'wings', scrolls: 'scrolls', map: 'scrolls', pouch: 'pouch', bag: 'pouch', bell: 'bell', book: 'book' };
const placeOf = (id) => Object.keys(EXTRAS).find((p) => EXTRAS[p][id]);
const SAY = { hair: 'the hair', eyes: 'the eyes', main: 'the coat', legs: 'the trousers', shoes: 'the shoes', scarf: 'the scarf', trim: 'the trim', accent: 'the belt' };
/** A few colours that suit each field, offered as taps when the text names a field without a colour. */
export const SUGGEST = {
  hair: ['ink', 'walnut', 'gold', 'ice', 'rose', 'sky'], eyes: ['amber', 'leaf', 'blue', 'violet', 'walnut', 'red'],
  main: ['red', 'indigo', 'pine', 'cream', 'violet', 'ink'], legs: ['ink', 'oak', 'indigo', 'slate', 'cream', 'pine'],
  shoes: ['walnut', 'ink', 'white', 'oak', 'red', 'iron'], scarf: ['gold', 'teal', 'rose', 'cream', 'red', 'sky'],
  trim: ['gold', 'white', 'teal', 'ember', 'lilac', 'sky'], accent: ['gold', 'oak', 'red', 'ink', 'teal', 'cream'],
};

export function readWish(text) {
  const words = String(text || '').toLowerCase().normalize('NFKD').replace(/[^a-z\s-]/g, ' ').split(/[\s-]+/).filter(Boolean).slice(0, 60);
  const look = {}, colours = [], fields = [];
  words.forEach((w, i) => { if (COLOUR[w]) colours.push({ i, c: COLOUR[w] }); if (FIELD[w]) fields.push({ i, f: FIELD[w] }); if (THING[w]) look[placeOf(THING[w])] = THING[w]; });
  const used = new Set();
  for (const { i, c } of colours) {                     // a colour belongs to the next clothes word, else to the one just before
    let f = fields.find((x) => x.i > i && x.i - i <= 3 && !used.has(x.i)) || [...fields].reverse().find((x) => x.i < i && i - x.i <= 3 && !used.has(x.i));
    if (f) { used.add(f.i); look[f.f] = c; } else if (!look.main) look.main = c;
  }
  const bare = fields.find((x) => !used.has(x.i) && !look[x.f]);
  const ask = bare ? { q: 'Which colour for ' + SAY[bare.f] + '?', field: bare.f, options: SUGGEST[bare.f] } : null;
  return { look, ask, heard: Object.keys(look).length > 0 || !!ask };
}
