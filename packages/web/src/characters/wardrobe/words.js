// =============================================================================
// World — wardrobe/words.js
// The wardrobe's own plain reading of what a player writes ("a long red coat, silver hair and glasses"): colours, clothes, shapes,
// small things and a few moods; nothing else is understood or kept. Pure; no network. When a stronger reader is set
// (G.sys.wardrobe.setReader), its answer has the same form and passes the same check in panel.js.
// Answer: { look: { field: PALETTE name | EXTRAS id | SHAPES id }, off: [fields to give back], ask: null | { q, field, options: [PALETTE names] },
//           heard: bool, whole: bool }.  whole: every colour and every part in the text was used, so nothing is left to ask a model.
// =============================================================================
import { PALETTE } from '../../buildings/creator/objects.js';
import { EXTRAS } from './look.js';

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const COLOUR = {
  black: 'ink', grey: 'slate', gray: 'slate', silver: 'ice', white: 'white', snow: 'white', crimson: 'red', scarlet: 'red', wine: 'maroon', burgundy: 'maroon', orange: 'ember', copper: 'clay', rust: 'clay',
  yellow: 'gold', golden: 'gold', blond: 'butter', blonde: 'butter', green: 'leaf', olive: 'sage', moss: 'sage', navy: 'indigo', azure: 'sky', cyan: 'teal', turquoise: 'teal', aqua: 'mint', purple: 'violet', lavender: 'lilac',
  pink: 'rose', peach: 'blush', brown: 'oak', chestnut: 'walnut', beige: 'sand', tan: 'sand', ivory: 'cream', steel: 'iron',
};
for (const k of Object.keys(PALETTE)) COLOUR[k] = k;
const DARK = { green: 'pine', blue: 'indigo', red: 'maroon', brown: 'walnut', grey: 'iron', gray: 'iron', purple: 'indigo', pink: 'maroon', orange: 'clay', yellow: 'amber' };
const LIGHT = { green: 'mint', blue: 'sky', pink: 'blush', purple: 'lilac', brown: 'sand', grey: 'ice', gray: 'ice', yellow: 'butter', red: 'rose', orange: 'amber' };

const FIELD = {
  hair: 'hair', hairs: 'hair', fringe: 'hair', bangs: 'hair', eye: 'eyes', eyes: 'eyes',
  coat: 'main', jacket: 'main', top: 'main', shirt: 'main', hoodie: 'main', tunic: 'main', vest: 'main', dress: 'main', robe: 'main', sweater: 'main', jumper: 'main', clothes: 'main', outfit: 'main', sleeves: 'main',
  trousers: 'legs', pants: 'legs', skirt: 'legs', leggings: 'legs', jeans: 'legs', legs: 'legs',
  boots: 'shoes', boot: 'shoes', shoes: 'shoes', shoe: 'shoes', cape: 'scarf', cloak: 'scarf', scarf: 'scarf', neckerchief: 'scarf', shawl: 'scarf',
  trim: 'trim', trims: 'trim', edges: 'trim', edging: 'trim', stripes: 'trim', stripe: 'trim', collar: 'trim', belt: 'accent', buttons: 'accent', flowers: 'accent', lining: 'accent',
  ponytail: 'hair', braid: 'hair', bob: 'hair', buns: 'hair', bun: 'hair', pigtails: 'hair', twintails: 'hair',
};
const THING = { beret: 'beret', ribbon: 'ribbon', bow: 'ribbon', leaves: 'leaves', circlet: 'leaves', wreath: 'leaves', crown: 'leaves', stars: 'stars', star: 'stars', pins: 'stars', feelers: 'feelers', antennae: 'feelers', cap: 'lampcap', hat: 'lampcap',
  glasses: 'rounds', spectacles: 'rounds', petal: 'petal', wings: 'wings', wing: 'wings', scrolls: 'scrolls', map: 'scrolls', pouch: 'pouch', bag: 'pouch', bell: 'bell', book: 'book' };
/** Words that name a cut. With `needs`, one of these words must stand up to two places before it ("long coat", "bell sleeves"). */
const CUT = [
  ['ponytail', 'cut', 'tail'], ['bob', 'cut', 'bob'], ['buns', 'cut', 'buns'], ['bun', 'cut', 'buns'], ['braid', 'cut', 'braid'], ['braids', 'cut', 'braid'], ['plait', 'cut', 'braid'], ['pigtails', 'cut', 'twins'], ['twintails', 'cut', 'twins'], ['tails', 'cut', 'twins', /twin|two/],
  ['hair', 'cut', 'long', /long|loose|flowing/], ['hair', 'cut', 'bob', /short|shorter/], ['hair', 'cut', 'braid', /braided/],
  ['coat', 'coat', 'long', /long|longer|big/], ['coat', 'coat', 'puffer', /puffy|warm|winter|padded/], ['overcoat', 'coat', 'long'], ['jacket', 'coat', 'puffer', /puffy|warm|winter|padded|big/], ['puffer', 'coat', 'puffer'], ['robe', 'coat', 'robe'], ['robes', 'coat', 'robe'],
  ['sleeves', 'sleeve', 'bell', /bell|long|wide|flowing/], ['sleeves', 'sleeve', 'puff', /puff|puffy|puffed|round|short/], ['cuffs', 'sleeve', 'cuff'],
  ['skirt', 'hem', 'knee', /^knee$/], ['skirt', 'hem', 'midi', /^(midi|calf)$/], ['skirt', 'hem', 'maxi', /^(maxi|long|longer|ankle)$/], ['skirt', 'hem', 'short', /^(mini|short)$/],
  ['skirt', 'lower', 'tiers', /layered|tiered|frilly|ruffled/], ['skirt', 'lower', 'pleats'], ['trousers', 'lower', 'wide', /wide|baggy|loose/], ['pants', 'lower', 'wide', /wide|baggy|loose/],
  ['boots', 'boot', 'snow', /snow|fur|furry|warm|winter/], ['boots', 'boot', 'tall', /tall|high|long|riding/], ['boots', 'boot', 'laced', /laced|lace|short|walking/],
  ['cape', 'cape', 'hood', /hooded/], ['cloak', 'cape', 'hood', /hooded/], ['hood', 'cape', 'hood'], ['cape', 'cape', 'short', /short|shoulder|small/], ['cape', 'cape', 'long'], ['cloak', 'cape', 'long'],
  ['collar', 'collar', 'fur', /fur|furry|fluffy/], ['collar', 'collar', 'ruffle', /ruffle|ruffled|frilly|lace/], ['collar', 'collar', 'high', /high|tall|standing/], ['ruffles', 'collar', 'ruffle'], ['fur', 'collar', 'fur'],
];
/** A mood names no parts; it becomes a whole change. */
const MOOD = [
  [/^(winter|snowy|frost|frosty|cold|icy|ice)$/, { hair: 'ice', main: 'sky', trim: 'white', coat: 'puffer', collar: 'fur', boot: 'snow' }],
  [/^(forest|nature|elf|elven|garden|woods|ranger)$/, { main: 'pine', trim: 'sage', legs: 'oak', scarf: 'sage', hat: 'leaves', bits: 'leaf', cape: 'hood' }],
  [/^(fire|fiery|flame|sun|sunny|summer|autumn|cosy|cozy)$/, { main: 'ember', trim: 'gold', legs: 'maroon', scarf: 'red', sleeve: 'cuff' }],
  [/^(night|dark|gothic|goth|shadow|spooky|mysterious|witch|vampire)$/, { hair: 'ink', main: 'ink', trim: 'violet', legs: 'night', scarf: 'maroon', coat: 'long', cape: 'long', collar: 'high' }],
  [/^(cute|sweet|kawaii|soft|spring|cherry|princess|pretty|lovely)$/, { hair: 'blush', main: 'cream', trim: 'rose', legs: 'rose', hat: 'ribbon', bits: 'rose', sleeve: 'puff', cut: 'twins' }],
  [/^(royal|noble|king|queen|prince|elegant|fancy|rich|knight|hero|heroic)$/, { main: 'indigo', trim: 'gold', legs: 'white', scarf: 'maroon', coat: 'long', cape: 'long', collar: 'high', boot: 'tall' }],
  [/^(sea|ocean|sailor|pirate|water|beach)$/, { main: 'indigo', trim: 'white', legs: 'cream', scarf: 'red', coat: 'long', boot: 'tall' }],
  [/^(wizard|mage|magic|magical|scholar|star|starry|moon)$/, { main: 'violet', trim: 'gold', legs: 'indigo', scarf: 'indigo', coat: 'robe', sleeve: 'bell', hat: 'stars', bits: 'gold' }],
  [/^(cool|modern|storm|ninja|tough|warrior|badass)$/, { hair: 'slate', main: 'iron', trim: 'teal', legs: 'ink', scarf: 'teal', cape: 'hood', boot: 'laced' }],
  [/^(bright|colourful|colorful|rainbow|fun|crazy|happy|festival|party)$/, { hair: 'sky', main: 'gold', trim: 'rose', legs: 'teal', scarf: 'violet', lower: 'tiers', hat: 'stars', bits: 'rose' }],
];
const NOT = /^(no|without|remove|less|off)$/, placeOf = (id) => Object.keys(EXTRAS).find((p) => own(EXTRAS[p], id));
export const SAY = { hair: 'the hair', eyes: 'the eyes', main: 'the coat', legs: 'the trousers or skirt', shoes: 'the boots', scarf: 'the cape or scarf', trim: 'the trim', accent: 'the small parts' };
/** A few colours that suit each field, offered as taps when the text names a field without a colour. */
export const SUGGEST = {
  hair: ['ink', 'walnut', 'gold', 'ice', 'rose', 'sky'], eyes: ['amber', 'leaf', 'blue', 'violet', 'walnut', 'red'],
  main: ['red', 'indigo', 'pine', 'cream', 'violet', 'ink'], legs: ['ink', 'oak', 'indigo', 'slate', 'cream', 'pine'],
  shoes: ['walnut', 'ink', 'white', 'oak', 'red', 'iron'], scarf: ['gold', 'teal', 'rose', 'cream', 'red', 'sky'],
  trim: ['gold', 'white', 'teal', 'ember', 'lilac', 'sky'], accent: ['gold', 'oak', 'red', 'ink', 'teal', 'cream'],
};

export function readWish(text) {
  const words = String(text || '').toLowerCase().normalize('NFKD').split(/([^a-z]+)/).flatMap((w) => (/^[a-z]+$/.test(w) ? [w] : /[,.;]/.test(w) ? [','] : [])).slice(0, 80);
  const look = {}, off = [], colours = [], fields = [], shaped = new Set(), denied = new Set();
  const no = (i) => { for (let k = i - 1; k >= Math.max(0, i - 3) && words[k] !== ',' && words[k] !== 'and' && words[k] !== 'with'; k--) if (NOT.test(words[k])) return true; return false; };
  words.forEach((w, i) => {
    if (own(FIELD, w)) { if (no(i)) denied.add(i); else fields.push({ i, f: FIELD[w] }); }
    if (own(THING, w) && !(w === 'bell' && /^sleeve/.test(words[i + 1] || ''))) { const p = placeOf(THING[w]); if (no(i)) off.push(p); else { look[p] = THING[w]; if (/^wings?$/.test(w)) fields.push({ i, f: 'bits' }); } }
    for (const [word, part, id, needs] of CUT) {
      if (w !== word || shaped.has(part)) continue;
      if (no(i)) { if (!off.includes(part)) off.push(part); continue; }
      if (needs && ![words[i - 1], words[i - 2], words[i - 3]].some((q, k, a) => q && !a.slice(0, k + 1).some((x) => x === ',' || x === 'and' || x === 'with') && needs.test(q))) continue;
      look[part] = id; shaped.add(part);
    }
  });
  for (let i = 0; i < words.length; i++) {
    const w = words[i], n = words[i + 1], how = /^(dark|deep|darker)$/.test(w) ? DARK : /^(light|pale|lighter|pastel)$/.test(w) ? LIGHT : null;
    if (how && n && own(COLOUR, n)) { colours.push({ i: i + 1, c: how[n] || COLOUR[n] }); i++; } else if (own(COLOUR, w)) colours.push({ i, c: COLOUR[w] });
  }
  // a colour belongs to the closest part; "and", "with" and commas keep apart, and a colour usually stands before its part
  const pairs = [], done = new Set();
  for (const c of colours) for (const p of fields) { const a = Math.min(c.i, p.i), d = Math.abs(c.i - p.i); if (d <= 5) pairs.push({ c, p, d: d + 3 * words.slice(a + 1, a + d).filter((w) => w === ',' || w === 'and' || w === 'with').length + (c.i > p.i ? 0.5 : 0) }); }
  for (const { c, p } of pairs.sort((x, y) => x.d - y.d)) if (!done.has(c) && !done.has(p)) { done.add(c); done.add(p); look[p.f] = c.c; }
  const left = colours.filter((c) => !done.has(c));
  if (left.length && !look.main) { look.main = left[0].c; done.add(left[0]); }
  const named = Object.keys(look).length > 0 || off.length > 0;
  if (!named) for (const w of words) { const m = MOOD.find(([re]) => re.test(w)); if (m) { Object.assign(look, m[1]); break; } }
  const bare = named && words.length > 1 && (shaped.size || off.length) ? null : fields.find((x) => x.f !== 'bits' && !done.has(x) && !look[x.f]);
  const ask = bare ? { q: 'Which colour for ' + SAY[bare.f] + '?', field: bare.f, options: SUGGEST[bare.f] } : null;
  return { look, off, ask, heard: Object.keys(look).length > 0 || off.length > 0 || !!ask, whole: named && !ask && colours.every((c) => done.has(c)) };
}
