// =============================================================================
// Aglitica — wardrobe/design.js
// A whole new outfit as data: what Lucas (the model behind him) may answer to a wish, what is saved with a hero and what others in the
// shared world receive. Pure: no three.js, no DOM. The server and the page both run checkDesign; drawing is ours alone (designcut.js).
//   Everything is a number in a range, a word from a list here, or a colour. There is no free text, no name, no address and no code,
//   so there is nothing in a design that could be run, opened or read out. A field that is not listed here makes the design invalid.
//   checkDesign(raw) -> { design, faults: ['sleeves.len: a number from 0.3 to 1', …] }     design is null unless there are no faults
// Clothes always go over the complete outfit a hero comes with, and hems have a lowest height, so no design can undress anybody.
// =============================================================================

export const BYTES = 1300;                      // one packed design: four heroes fit into one message of the shared world
const HEX = /^#[0-9a-f]{6}$/;

// ---- the rules, one line per kind of value ------------------------------------------------------------------------------------
const num = (lo, hi, note) => ({ k: 'num', lo, hi, note }), int = (lo, hi, note) => ({ k: 'int', lo, hi, note }), one = (list, note) => ({ k: 'one', list: Object.freeze(list), note });
const tint = (note) => ({ k: 'tint', note }), obj = (of, note) => ({ k: 'obj', of, note }), maybe = (r) => ({ ...r, none: true }), many = (of, lo, hi, note) => ({ k: 'many', of, lo, hi, note });

export const PATTERNS = ['plain', 'stripes', 'bars', 'checks', 'dots', 'stars', 'moons', 'leaves', 'flowers', 'waves', 'scales', 'diamonds', 'chevrons', 'quilt', 'rain', 'sparks'];
export const HEMS = ['none', 'band', 'double', 'thread', 'teeth', 'beads', 'vine'];
export const EDGES = ['straight', 'point', 'scallop', 'jagged', 'swallow', 'petals', 'slant', 'raised'];
export const BIT_SHAPES = ['star', 'moon', 'sun', 'flower', 'leaf', 'feather', 'bow', 'gear', 'bell', 'shell', 'drop', 'crystal', 'snowflake', 'cloud', 'mushroom', 'key', 'ring', 'button', 'wing', 'horn', 'antler', 'ear', 'berry', 'lantern'];
export const BIT_PLACES = ['crown', 'hair_left', 'hair_right', 'hair_back', 'throat', 'chest', 'back', 'shoulders', 'belt', 'belt_left', 'belt_right', 'knees'];

const CLOTH = obj({
  c: tint('main colour'), d: tint('second colour, for the pattern'), hemc: tint('colour of the hem'),
  pattern: one(PATTERNS), size: num(0, 1, 'size of the pattern'), hem: one(HEMS), hemw: num(0, 1, 'width of the hem'), fold: num(0, 1, 'painted folds: 0 stiff, 1 soft'),
});
export const SCHEMA = obj({
  v: int(1, 1),
  palette: many({ k: 'hex' }, 4, 7, 'colours as #rrggbb; everything else points at them by number, from 0'),
  hair: obj({
    root: tint(), tip: tint('the ends; the same number as root for one colour'),
    base: one(['own', 'short', 'fall'], 'own keeps the hero\'s hair; short is a cap of layers; fall hangs down the back'), len: num(0, 1), volume: num(0, 1), wave: num(0, 1),
    tufts: many(obj({ kind: one(['tail', 'braid', 'bun', 'curl', 'spike']), angle: num(-180, 180, 'round the head: 0 front, 90 its left, 180 back'), up: num(0, 1, 'height on the head'), len: num(0, 1), width: num(0, 1) }), 0, 5),
  }),
  eyes: tint(),
  body: obj({ cloth: CLOTH, len: num(0, 1, '0 hip, 0.5 knee, 1 ankle'), ease: num(0, 1, '0 close, 1 loose'), flare: num(0, 1, 'how far the lower part swings out'), folds: int(0, 24), depth: num(0, 1, 'depth of the folds'), rolls: int(0, 7, 'padded rolls round the chest'),
    front: one(['closed', 'buttons', 'double', 'wrap', 'laces', 'panel', 'ladder']), open: num(0, 1, 'gap at the front below the belt'), edge: one(EDGES), cut: num(0, 1, 'how deep that edge is cut'), tiers: int(1, 4) }),
  sleeves: obj({ cloth: CLOTH, shape: { k: 'row', n: 5, lo: 0, hi: 1, note: 'width at shoulder, upper arm, elbow, forearm, cuff' }, len: num(0.3, 1), drop: num(0, 1, 'how far the cuff hangs down'), rolls: int(0, 8) }),
  legs: obj({ kind: one(['own', 'skirt', 'trousers']), cloth: CLOTH, len: num(0, 1, 'skirt: 0 below the knee, 1 ankle'), flare: num(0, 1), folds: int(0, 28), depth: num(0, 1), tiers: int(1, 5), edge: one(EDGES), cut: num(0, 1) }),
  panels: many(obj({ cloth: CLOTH, angle: num(-180, 180, 'middle of the panel: 0 front, 90 its left, 180 back'), wide: num(10, 200, 'degrees'), top: num(0, 1, '0 hip, 1 waist'), len: num(0.15, 1, '1 almost to the ground'), out: num(0, 1, 'stands off at the lower end'), edge: one(EDGES), cut: num(0, 1), pair: { k: 'yes', note: 'the same on the other side' } }), 0, 4),
  cape: maybe(obj({ cloth: CLOTH, lining: tint(), len: num(0.15, 1), out: num(0, 1), side: one(['both', 'left', 'right']), open: num(0, 1), edge: one(EDGES), cut: num(0, 1), hood: { k: 'yes' } })),
  collar: maybe(obj({ kind: one(['stand', 'ruffle', 'fur', 'flat', 'scarf', 'cowl']), c: tint(), d: tint(), height: num(0, 1), width: num(0, 1) })),
  belt: maybe(obj({ c: tint(), metal: tint(), width: num(0, 1), rows: int(1, 3), buckle: one(['none', 'square', 'round', 'knot']) })),
  boots: maybe(obj({ cloth: CLOTH, height: num(0, 1, '0 ankle, 1 knee'), cuff: num(0, 1), wide: num(0, 1), front: one(['plain', 'laces', 'straps', 'buttons']), sole: tint() })),
  hat: maybe(obj({ kind: one(['beret', 'brim', 'cap', 'cone', 'crown', 'band']), c: tint(), d: tint(), brim: num(0, 1), height: num(0, 1), tilt: num(-1, 1), bend: num(0, 1) })),
  bits: many(obj({ shape: one(BIT_SHAPES), at: one(BIT_PLACES), c: tint(), d: tint('its middle or edge'), size: num(0, 1), n: int(1, 7, 'how many side by side'), spread: num(0, 1), turn: num(-180, 180) }), 0, 6),
});

// ---- the checker -----------------------------------------------------------------------------------------------------------------
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const round = (x) => Math.round(x * 100) / 100;
function walk(r, x, at, st) {
  const bad = (what) => { if (st.faults.length < 12) st.faults.push((at || 'design') + ': ' + what); return null; };
  if (x === null && r.none) return null;
  switch (r.k) {
    case 'num': return typeof x === 'number' && x >= r.lo && x <= r.hi ? round(x) : bad('a number from ' + r.lo + ' to ' + r.hi);
    case 'int': return Number.isInteger(x) && x >= r.lo && x <= r.hi ? x : bad('a whole number from ' + r.lo + ' to ' + r.hi);
    case 'one': return typeof x === 'string' && r.list.includes(x) ? x : bad('one of ' + r.list.join(', '));
    case 'yes': return typeof x === 'boolean' ? x : bad('true or false');
    case 'hex': return typeof x === 'string' && HEX.test(x) ? x : bad('a colour like #a1b2c3, small letters');
    case 'tint': return Number.isInteger(x) && x >= 0 && x < st.colours ? x : bad('the number of a colour in palette, 0 to ' + (st.colours - 1));
    case 'row': return Array.isArray(x) && x.length === r.n && x.every((v) => typeof v === 'number' && v >= r.lo && v <= r.hi) ? x.map(round) : bad(r.n + ' numbers from ' + r.lo + ' to ' + r.hi);
    case 'many': return Array.isArray(x) && x.length >= r.lo && x.length <= r.hi ? x.map((v, i) => walk(r.of, v, at + '[' + i + ']', st)) : bad('a list of ' + r.lo + ' to ' + r.hi);
    default: {
      if (!plain(x)) return bad('an object' + (r.none ? ' or null' : '')); const out = {}, known = Object.keys(r.of), keys = Object.keys(x);
      if (keys.length > known.length + 4 || keys.some((k) => !own(r.of, k))) bad('only the fields ' + known.join(', '));     // the unknown name itself is never repeated
      for (const k of known) { const p = at ? at + '.' + k : k; if (own(x, k)) out[k] = walk(r.of[k], x[k], p, st); else if (st.faults.length < 12) st.faults.push(p + ': is missing'); }
      return out;
    }
  }
}
const bright = (h) => { const n = parseInt(h.slice(1), 16); return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255); };
const apart = (a, b) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16); return Math.abs((p >> 16) - (q >> 16)) + Math.abs(((p >> 8) & 255) - ((q >> 8) & 255)) + Math.abs((p & 255) - (q & 255)); };

export function checkDesign(raw) {
  const st = { faults: [], colours: plain(raw) && Array.isArray(raw.palette) ? Math.min(7, raw.palette.length) : 0 };
  const d = walk(SCHEMA, raw, '', st); if (st.faults.length) return { design: null, faults: st.faults };
  const P = d.palette, say = (t) => st.faults.push(t);                                   // the few rules of taste a machine can check
  if (pack(d).length > BYTES) say('design: too long; use fewer panels, tufts or bits');
  if (Math.max(...P.map(bright)) - Math.min(...P.map(bright)) < 70) say('palette: needs one clearly light and one clearly dark colour');
  for (const k of ['body', 'sleeves', 'legs']) { const c = d[k].cloth; if (c.pattern !== 'plain' && apart(P[c.c], P[c.d]) < 30) say(k + '.cloth.d: cannot be seen on the main colour'); }
  if (d.bits.reduce((n, b) => n + b.n * (/shoulders|knees/.test(b.at) ? 2 : 1), 0) > 16) say('bits: at most 16 pieces in all');
  return { design: st.faults.length ? null : d, faults: st.faults };
}

// ---- packed: only the values, in the order of the schema ----------------------------------------------------------------------------
const shut = (r, x) => (x === null ? null : r.k === 'one' ? r.list.indexOf(x) : r.k === 'yes' ? (x ? 1 : 0) : r.k === 'many' ? x.map((v) => shut(r.of, v)) : r.k === 'obj' ? Object.keys(r.of).map((k) => shut(r.of[k], x[k])) : x);
const wide = (r, x) => (x === null ? null : r.k === 'one' ? r.list[x] : r.k === 'yes' ? (x === 1 ? true : x === 0 ? false : x) : r.k === 'many' ? (Array.isArray(x) && x.length <= r.hi ? x.map((v) => wide(r.of, v)) : x)
  : r.k === 'obj' ? (Array.isArray(x) && x.length === Object.keys(r.of).length ? Object.fromEntries(Object.keys(r.of).map((k, i) => [k, wide(r.of[k], x[i])])) : undefined) : x);
/** A checked design as a short text: what a look, the save and the shared world carry. */
export const pack = (d) => JSON.stringify(shut(SCHEMA, d));
const seen = new Map();
/** The design in a packed text, checked again, or null. Never throws. The answer is shared: do not change it. */
export function unpack(t) {
  if (typeof t !== 'string' || t.length > BYTES) return null; if (seen.has(t)) return seen.get(t);
  let d = null; try { d = checkDesign(wide(SCHEMA, JSON.parse(t))).design; if (d && pack(d) !== t) d = null; } catch (err) { d = null; }
  if (seen.size > 400) seen.clear(); seen.set(t, d); return d;
}

/** Which of the hero's own clothes take which colour, so that what shows beside the new pieces belongs to them. Fields as in look.js. */
export function tintsOf(d) {
  const P = d.palette, c = (i) => P[i]; return { hair: c(d.hair.root), eyes: c(d.eyes), main: c(d.body.cloth.c), trim: c(d.body.cloth.hemc), legs: c(d.legs.cloth.c), accent: c(d.belt ? d.belt.metal : d.body.cloth.d), scarf: c(d.cape ? d.cape.cloth.c : d.collar ? d.collar.c : d.body.cloth.d), shoes: c(d.boots ? d.boots.cloth.c : d.legs.cloth.hemc) };
}
/** Five colours for a small card. */
export const swatchesOf = (d) => [d.hair.root, d.body.cloth.c, d.body.cloth.hemc, d.legs.cloth.c, d.cape ? d.cape.cloth.c : d.sleeves.cloth.c].map((i) => d.palette[i]);

/** The same rules as a JSON Schema, for a model that can be held to one while it writes. */
export function jsonSchema(r = SCHEMA) {
  const note = r.note ? { description: r.note } : {}, x = (() => {
    switch (r.k) {
      case 'num': return { type: 'number', minimum: r.lo, maximum: r.hi }; case 'int': return { type: 'integer', minimum: r.lo, maximum: r.hi }; case 'one': return { type: 'string', enum: [...r.list] };
      case 'yes': return { type: 'boolean' }; case 'hex': return { type: 'string', pattern: '^#[0-9a-f]{6}$' }; case 'tint': return { type: 'integer', minimum: 0, maximum: 6 };
      case 'row': return { type: 'array', items: { type: 'number', minimum: r.lo, maximum: r.hi }, minItems: r.n, maxItems: r.n };
      case 'many': return { type: 'array', items: jsonSchema(r.of), minItems: r.lo, maxItems: r.hi };
      default: return { type: 'object', properties: Object.fromEntries(Object.entries(r.of).map(([k, v]) => [k, jsonSchema(v)])), required: Object.keys(r.of), additionalProperties: false };
    }
  })();
  return r.none ? { anyOf: [{ ...x, ...note }, { type: 'null' }] } : { ...x, ...note };
}
