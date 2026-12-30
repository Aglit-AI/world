// World server — wish.mjs
// Reads a wish about clothes ("make her coat dark green with gold trim") into the wardrobe's own form. The model is asked for lines of
// "field = value" and nothing else counts: readForm keeps only fields this hero has and values from the fixed lists, and cleanLook
// (src/characters/wardrobe/look.js) checks the result once more, here and again in the page. No text of the model ever goes further than this file.
import { EXTRAS, FIELDS, PARTS, PART_NAME, PLACES, SHAPES, TINT, cleanLook } from '#game/characters/wardrobe/look.js';
import { readWish } from '#game/characters/wardrobe/words.js';
import { PALETTE } from '#game/buildings/creator/objects.js';

export const WISH_CHARS = 140;
const LINES = 10;
const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
export const heroOf = (id) => (own(FIELDS, id) ? id : null);

// what each colour of the palette is in everyday words
const SAID = {
  ink: 'black', night: 'blue-black', indigo: 'dark blue, navy', violet: 'purple', lilac: 'light purple, lavender', blue: 'blue', sky: 'light blue', ice: 'silver, very pale blue', teal: 'teal, turquoise', mint: 'mint, aqua',
  leaf: 'green', lime: 'yellow-green', pine: 'dark green, forest green', sage: 'grey-green, olive', butter: 'pale yellow, blond', gold: 'gold, yellow', amber: 'orange-yellow', ember: 'orange', red: 'red', clay: 'rust, copper', maroon: 'dark red, wine', rose: 'pink',
  blush: 'light pink', cream: 'cream, ivory', sand: 'beige, tan', oak: 'brown', walnut: 'dark brown', slate: 'grey', iron: 'dark grey', white: 'white',
};
const PLACE = { hat: 'on the head', face: 'on the face', back: 'on the back', hip: 'at the belt' };

// Two words for one colour, and everyday names the palette does not have, become its own word before the model reads the wish.
const DARK = { green: 'pine', blue: 'indigo', red: 'maroon', brown: 'walnut', grey: 'iron', gray: 'iron', purple: 'indigo' }, LIGHT = { green: 'mint', blue: 'sky', pink: 'blush', purple: 'lilac', brown: 'sand', grey: 'slate', gray: 'slate', yellow: 'butter' };
const NAMED = { black: 'ink', navy: 'indigo', silver: 'ice', green: 'leaf', purple: 'violet', brown: 'oak', grey: 'slate', gray: 'slate', pink: 'rose', orange: 'ember', yellow: 'gold', golden: 'gold', blond: 'butter', blonde: 'butter', turquoise: 'teal', beige: 'sand', burgundy: 'maroon' };
const plain = (t) => t.replace(/\s+/g, ' ').replace(/[“”"]/g, '\'').replace(/\b(dark|deep|forest|light|pale|bright)[ -](\w+)\b/gi, (all, how, c) => { const m = /dark|deep|forest/i.test(how) ? DARK : /bright/i.test(how) ? NAMED : LIGHT; c = c.toLowerCase(); return own(m, c) ? m[c] : all; })
  .replace(/\b[a-z]+\b/gi, (w) => (own(NAMED, w.toLowerCase()) ? NAMED[w.toLowerCase()] : w));

/** The job for the model. Only the last part is the player's text, and it is only ever a wish to read. */
export function wishForm(hero, text) {
  const has = FIELDS[hero].map(([f]) => f), ex = (wish, o) => 'Wish: ' + wish + '\n' + Object.entries(o).filter(([f]) => has.includes(f) || own(EXTRAS, f) || own(SHAPES, f)).map(([f, v]) => f + ' = ' + v).join('\n');
  const system = 'You fill in a clothes form. Read the wish and answer only with lines of the form: field = value\n'
    + 'Fields for colours: ' + FIELDS[hero].map(([f, label]) => f + ' (' + label.toLowerCase() + ')').join(', ') + '. Coat, jacket, tunic, top and dress all mean main.\n'
    + 'Colours: ' + Object.keys(PALETTE).map((c) => c + (SAID[c] && SAID[c] !== c ? ' (' + SAID[c] + ')' : '')).join(', ') + '.\n'
    + 'Fields for small things: ' + PLACES.map((p) => p + ' (' + PLACE[p] + '): ' + Object.entries(EXTRAS[p]).map(([id, label]) => id + ' (' + label.toLowerCase() + ')').join(', ')).join('; ') + '.\n'
    + 'Fields for new shapes: ' + PARTS.map((p) => p + ' (' + PART_NAME[p].toLowerCase() + '): ' + Object.entries(SHAPES[p]).map(([id, label]) => id + ' (' + label.toLowerCase() + ')').join(', ')).join('; ') + '.\n'
    + 'Write one line for every part the wish names, and none for parts it does not name. A mood or a theme names no parts: then choose colours that fit it for hair, main and trim, and one or two shapes. Use the value words exactly as listed. If the wish has nothing to do with looks, answer: none\n\n'
    + [ex('indigo coat and walnut boots', { main: 'indigo', shoes: 'walnut' }), ex('red hair, a white jacket and round glasses', { hair: 'red', main: 'white', face: 'rounds' }), ex('like a snowy night', { hair: 'ice', main: 'night', trim: 'white' }), ex('a cosy fire', { hair: 'amber', main: 'ember', trim: 'gold', scarf: 'red', coat: 'puffer' }), ex('a quiet forest', { main: 'pine', trim: 'sage', shoes: 'oak', hat: 'leaves', cape: 'hood' }), 'Wish: tell me a joke\nnone'].join('\n\n');
  return { system, turns: [], text: 'Wish: ' + plain(text), max: 110, temperature: 0 };
}

/** What the wish says outright, a colour close to a part: { look, need, named, whole }. whole: nothing is left for the model to work out.
 *  Which word means which part comes from the wardrobe's word list; the closest pairs go first, and "and", "with" or a comma keep apart. */
export function outright(hero, text) {
  const words = plain(text).toLowerCase().split(/([^a-z]+)/).flatMap((w) => (/^[a-z]+$/.test(w) ? [w] : /[,.;]/.test(w) ? [','] : [])).slice(0, 80), raw = {}, colours = [], parts = [], pairs = [];
  words.forEach((w, i) => { if (own(PALETTE, w)) { colours.push({ i, w }); return; } const r = readWish(w); if (words[i + 1] === 'wings' || words[i + 1] === 'wing') return; if (r.ask) parts.push({ i, f: r.ask.field }); else for (const p of PLACES) if (r.look[p]) raw[p] = r.look[p]; });
  for (const c of colours) for (const p of parts) { const a = Math.min(c.i, p.i), d = Math.abs(c.i - p.i); if (d <= 4) pairs.push({ c, p, d: d + 3 * words.slice(a + 1, a + d).filter((w) => w === ',' || w === 'and' || w === 'with').length + (c.i > p.i ? 0.5 : 0) }); }
  const done = new Set();
  for (const { c, p } of pairs.sort((x, y) => x.d - y.d)) if (!done.has(c) && !done.has(p)) { done.add(c); done.add(p); raw[p.f] = c.w; }
  const look = cleanLook(hero, raw), need = [...new Set(parts.filter((p) => !raw[p.f]).map((p) => p.f))];
  return { look, need, named: colours.map((c) => c.w), whole: Object.keys(look).length > 0 && !need.length && colours.every((c) => done.has(c)) };
}
/** The answer as a look with known fields and values only, or null when nothing in it counts. said: what the wish says outright, which
 *  the model may complete (a part without a colour, a colour without a part) but never change. */
export function readForm(hero, answer, said = null) {
  const raw = {};
  for (const l of String(answer).toLowerCase().split('\n').slice(0, LINES)) { const m = /^[\s\-*•]*([a-z]{2,8})\s*(?:\([^)]{0,30}\)\s*)?[=:]\s*([a-z]{2,10})\b/.exec(l); if (m) raw[own(TINT, m[1]) && own(PALETTE, m[2]) ? TINT[m[1]] : m[1]] = m[2]; }      // "coat = pine" can only mean the coat's colour
  let look = cleanLook(hero, raw);
  if (said && Object.keys(said.look).length) {
    const used = new Set(Object.values(said.look));
    look = { ...Object.fromEntries(Object.entries(look).filter(([f, v]) => said.need.includes(f) || (said.named.includes(v) && !used.has(v)))), ...said.look };
  }
  return Object.keys(look).length ? look : null;
}
