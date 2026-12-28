// =============================================================================
// World: pet/look.js
// What a pet slime looks like, as small plain data, and the one check for it. No three.js, no DOM: the game, the game server and the
// MCP connector all use this file. Whatever comes in, cleanLook() returns a complete, allowed look and never throws.
// The name is plain text. It may hold an apostrophe, so whoever shows it still writes it as text (textContent), never as HTML.
// =============================================================================
export const LOOK_V = 2;                                     // 2: legacy default remains readable
export const NAME_MAX = 16;                                  // characters as a person counts them
export const SIZE = Object.freeze({ min: 0.7, max: 1.35, step: 0.05 });

const list = (...rows) => Object.freeze(rows.map(([id, name]) => Object.freeze({ id, name })));
/** Every choice, in the order it is shown. Ids are saved: add new ones, never rename or reuse one. */
export const CHOICES = Object.freeze({
  finish: list(['solid', 'Solid'], ['clear', 'See-through'], ['pearl', 'Shimmering']),
  pattern: list(['plain', 'Plain'], ['spots', 'Spots'], ['bands', 'Bands'], ['belly', 'Pale belly'], ['dipped', 'Dipped tip'], ['stars', 'Stars'], ['swirl', 'Swirl']),
  eyes: list(['bead', 'Bright'], ['wide', 'Wide'], ['star', 'Starry'], ['sleepy', 'Half shut'], ['tall', 'Tall'], ['dot', 'Happy']),
  mouth: list(['curl', 'Curly'], ['grin', 'Open grin'], ['line', 'Straight'], ['tooth', 'One tooth'], ['oh', 'Oh'], ['tongue', 'Tongue out']),
  cheeks: list(['none', 'None'], ['rosy', 'Rosy'], ['freckles', 'Freckles'], ['strokes', 'Blushing']),
  hat: list(['none', 'None'], ['acorn', 'Acorn cup'], ['lamp', 'Waydwamp'], ['wanderer', 'Bent felt hat'], ['wreath', 'Meadow wreath'], ['toadstool', 'Toadstool'],
    ['pot', 'Stew pot'], ['straw', 'Straw hat'], ['snail', 'A snail'], ['nightcap', 'Nightcap'], ['paper', 'Paper boat'], ['kite', 'Kite bow']),
  neck: list(['none', 'None'], ['scarf', 'Knitted scarf'], ['bell', 'Goat bell'], ['bow', 'Ribbon bow'], ['kerchief', 'Warden kerchief'], ['beads', 'River beads'], ['leaves', 'Leaf collar']),
  trail: list(['none', 'Nothing'], ['dew', 'Dewdrops'], ['bubbles', 'Bubbles'], ['petals', 'Petals'], ['sparks', 'Dwamp sparks'], ['leaves', 'Leaves'], ['snow', 'Snow']),
});
/** Good starting colours: [body, pattern colour, name]. */
export const PRESETS = Object.freeze([
  ['#ff8db8', '#ffe3ee', 'Orchard pink'], ['#ff9c7a', '#ffe2c4', 'Apricot'], ['#ffc95e', '#fff3c9', 'Dwamp yellow'], ['#b9d95c', '#f2f7c4', 'Young pea'],
  ['#6fcf97', '#dcf7d6', 'Mint leaf'], ['#58c9c4', '#d6fbf0', 'Shallow water'], ['#6db7f2', '#e2f3ff', 'Noon sky'], ['#8b93f0', '#dfe2ff', 'Bluebell'],
  ['#b58cec', '#f0dfff', 'Late plum'], ['#e879c9', '#ffd9f2', 'Foxglove'], ['#f3ece2', '#f2b8c6', 'Rice milk'], ['#8f8aa8', '#e6e2f2', 'Rain cloud'],
].map(Object.freeze));

export const DEFAULT_LOOK = Object.freeze({
  v: LOOK_V, name: 'Kevin', body: '#6db7f2', mark: '#e2f3ff', finish: 'solid', pattern: 'plain', eyes: 'bead', mouth: 'curl', cheeks: 'none',
  size: 1, hat: 'none', neck: 'none', trail: 'none', stay: false,          // stay: left at home, so nobody sees it
});
/** Fields in a fixed order: two equal looks give the same text. */
export const FIELDS = Object.freeze(Object.keys(DEFAULT_LOOK));

// ---------- colour ----------
const HEX = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i;
const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => '#' + rgb.map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0')).join('');
/** Relative luminance, 0..1. */
export const luminance = (hex) => { const [r, g, b] = channels(hex).map((c) => toLin(c / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const LIGHT_MIN = 0.17, LIGHT_MAX = 0.94;                    // darker hides the face, lighter burns out in the sun
/** '#rrggbb' pulled into the range in which the face stays readable, or `other` when it is no colour. fitColor(fitColor(x)) = fitColor(x). */
export function fitColor(value, other = DEFAULT_LOOK.body) {
  const m = typeof value === 'string' && value.length <= 7 ? HEX.exec(value) : null;
  if (!m) return other;
  const hex = '#' + (m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1]).toLowerCase();
  const l = luminance(hex), up = l < LIGHT_MIN, end = up ? 255 : 0;
  if (l >= LIGHT_MIN && l <= LIGHT_MAX) return hex;
  const from = channels(hex);
  for (let k = 1; k <= 200; k++) {                           // the smallest step towards white or black that is enough
    const h = toHex(from.map((c) => c + (end - c) * k / 200)), n = luminance(h);
    if (up ? n >= LIGHT_MIN : n <= LIGHT_MAX) return h;
  }
  return other;
}
export function hslToHex(h, s, l) {
  const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
  return toHex([f(0), f(8), f(4)]);
}
/** [hue 0..360, saturation 0..1, lightness 0..1] */
export function hexToHsl(hex) {
  const [r, g, b] = channels(hex).map((c) => c / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  if (!d) return [0, 0, l];
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
}

// ---------- name ----------
/** Letters, digits, spaces and a few marks a name can need; everything else goes. Empty gives `other`. */
export function cleanName(value, other = DEFAULT_LOOK.name) {
  if (typeof value !== 'string') return other;
  const t = value.slice(0, 200).normalize('NFC').replace(/[\u2018\u2019]/g, "'").replace(/\s/g, ' ')
    .replace(/[^\p{L}\p{M}\p{N} '.\-!?]/gu, '').replace(/ +/g, ' ').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/^[\s\p{M}]+/u, '');
  return Array.from(t).slice(0, NAME_MAX).join('').trim() || other;
}

// ---------- the look ----------
const own = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);
const pick = (kind, value, other) => (typeof value === 'string' && CHOICES[kind].some((c) => c.id === value) ? value : other);
/** Any input -> a complete, allowed, new look. Missing or wrong fields come from `base` (the usual look, or the one being changed). */
export function cleanLook(raw, base = DEFAULT_LOOK) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}, out = { v: LOOK_V, name: cleanName(own(r, 'name'), base.name) };
  if (own(r, 'v') === 1 && out.name === 'Dew') out.name = DEFAULT_LOOK.name;      // the first version's name, which nobody had chosen
  out.body = fitColor(own(r, 'body'), base.body); out.mark = fitColor(own(r, 'mark'), base.mark);
  for (const k of ['finish', 'pattern', 'eyes', 'mouth', 'cheeks']) out[k] = pick(k, own(r, k), base[k]);
  const s = own(r, 'size'), n = typeof s === 'number' && Number.isFinite(s) ? Math.min(SIZE.max, Math.max(SIZE.min, s)) : base.size;
  out.size = Math.round(Math.round(n / SIZE.step) * SIZE.step * 100) / 100;
  for (const k of ['hat', 'neck', 'trail']) out[k] = pick(k, own(r, k), base[k]);
  const stay = own(r, 'stay'); out.stay = typeof stay === 'boolean' ? stay : base.stay;
  return out;
}
export const sameLook = (a, b) => FIELDS.every((k) => a[k] === b[k]);
const names = ['Pip','Dewdrop','Boba','Taffy','Mochi','Puddle','Fizz','Pico','Clover','Peaches','Sprout','Pebble','Nori','Miso','Jellybean','Pogo','Puff','Wisp','Biscuit','Lumi','Chai','Bubbles','Plum','Pippa'];
export function slimeName(previous, rnd = Math.random) {
  const pool = names.filter(name => name !== previous);
  return pool[Math.min(pool.length-1, Math.floor(rnd()*pool.length))];
}

/** New slimes get a name. Restyling keeps the owner's name, size and stay preference. */
export function randomLook(keep, rnd = Math.random) {
  keep ??= { ...DEFAULT_LOOK, name: slimeName(null, rnd) };
  const one = (a) => a[Math.min(a.length - 1, Math.floor(rnd() * a.length))], id = (k, none = 0) => (rnd() < none ? CHOICES[k][0].id : one(CHOICES[k]).id);
  const free = rnd() < 0.45, hue = rnd() * 360, p = one(PRESETS);
  return cleanLook({
    body: free ? hslToHex(hue, 0.55 + rnd() * 0.4, 0.6 + rnd() * 0.16) : p[0], mark: free ? hslToHex((hue + one([0, 30, 180, 210])) % 360, 0.8, 0.9) : p[1],
    finish: id('finish', 0.4), pattern: id('pattern', 0.2), eyes: id('eyes'), mouth: id('mouth'), cheeks: id('cheeks', 0.2), hat: id('hat', 0.15), neck: id('neck', 0.3), trail: id('trail', 0.3),
  }, keep);
}
