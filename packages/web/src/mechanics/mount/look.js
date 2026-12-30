// =============================================================================
// mount/look.js — what a Cat Horse looks like, as plain checked data.
// Pure: no three.js, no DOM. The server imports this too (server/rooms.mjs re-cleans every
// look it relays), so a look on the wire is only palette names, choice ids and one stepped
// number. Ids may be added, never renamed or reused (old saves and other players keep them).
// =============================================================================
import { cleanName as petName } from '../../pets/look.js';

export const LOOK_V = 1;
export const NAME_MAX = 16;
export const SIZE = Object.freeze({ min: 0.9, max: 1.1, step: 0.05 });

/** Named colours. A look names them; the hex lives only here, so nothing else can be sent. */
export const COATS = Object.freeze({
  cream: '#f3e2c4', ginger: '#e79a4e', orange: '#f07a2a', chocolate: '#6e4a33', black: '#2c2a33',
  charcoal: '#4a4852', grey: '#8f8e99', silver: '#c9cbd6', white: '#fbf8f3', fawn: '#d8b58c',
  lilac: '#c8b7cf', cinnamon: '#a9663f', blue: '#7f8ea8', golden: '#e9bd5c',
  rose: '#f2a9bf', mint: '#a8e2cc', sky: '#a9cdf2',
});
export const EYE_COLORS = Object.freeze({
  green: '#5fc46a', gold: '#f0b832', amber: '#e98a24', blue: '#4f9bea', ice: '#9fdcf5',
  copper: '#c9683a', violet: '#a571e0', rose: '#ef6f9c', odd: '#4f9bea',           // odd: one blue, one gold
});
export const TACK_COLORS = Object.freeze({
  red: '#d9504a', navy: '#36457a', forest: '#3f7a4f', plum: '#7a3f74', teal: '#2f8f8f',
  sun: '#f0b23a', brown: '#7b5236', cream: '#efe0c0', sky: '#5aa6e0', rose: '#e47ea4',
});

const list = (o, names) => Object.freeze(Object.keys(o).map((id) => Object.freeze({ id, name: (names && names[id]) || id[0].toUpperCase() + id.slice(1) })));
export const CHOICES = Object.freeze({
  pattern: list({ solid: 1, tabby: 1, calico: 1, tuxedo: 1, points: 1 }, { points: 'Points (Siamese)' }),
  coat: list(COATS), second: list(COATS),
  eyes: list({ round: 1, almond: 1, sleepy: 1, sparkle: 1 }),
  eyeColor: list(EYE_COLORS, { odd: 'Odd (blue and gold)' }),
  ears: list({ pointy: 1, round: 1, folded: 1, tufted: 1, big: 1 }, { tufted: 'Tufted (lynx)' }),
  mane: list({ soft: 1, flowing: 1, short: 1, braided: 1 }),
  maneColor: list(COATS),
  tail: list({ long: 1, fluffy: 1, bobbed: 1, plume: 1, curl: 1 }),
  tack: list({ plain: 1, travel: 1, festival: 1, bare: 1 }, { bare: 'None' }),
  tackColor: list(TACK_COLORS),
});
const KINDS = Object.keys(CHOICES);

export const DEFAULT_LOOK = Object.freeze({
  v: LOOK_V, name: 'Mochi', pattern: 'tabby', coat: 'ginger', second: 'cinnamon', eyes: 'round', eyeColor: 'green',
  ears: 'pointy', mane: 'soft', maneColor: 'cream', tail: 'long', tack: 'plain', tackColor: 'red', size: 1,
});
export const FIELDS = Object.freeze(Object.keys(DEFAULT_LOOK));

/** Ready-made starting points for the styling page (and a fair spread for new players). */
export const PRESETS = Object.freeze([
  { name: 'Mochi', pattern: 'tabby', coat: 'ginger', second: 'cinnamon', eyeColor: 'green', maneColor: 'cream', tackColor: 'red' },
  { name: 'Tux', pattern: 'tuxedo', coat: 'black', second: 'white', eyeColor: 'gold', maneColor: 'black', tackColor: 'sky', ears: 'tufted' },
  { name: 'Patches', pattern: 'calico', coat: 'white', second: 'orange', eyeColor: 'amber', maneColor: 'black', tackColor: 'forest', tail: 'fluffy' },
  { name: 'Saffi', pattern: 'points', coat: 'cream', second: 'chocolate', eyeColor: 'blue', eyes: 'almond', maneColor: 'chocolate', tackColor: 'navy', ears: 'big' },
  { name: 'Smoke', pattern: 'solid', coat: 'grey', second: 'charcoal', eyeColor: 'copper', maneColor: 'silver', tackColor: 'plum', mane: 'flowing', ears: 'round' },
  { name: 'Petal', pattern: 'tabby', coat: 'rose', second: 'lilac', eyeColor: 'violet', eyes: 'sparkle', maneColor: 'white', tackColor: 'sun', tack: 'festival', tail: 'plume' },
]);

/** The hex for a palette id of a kind ('coat', 'eye', 'tack'); unknown ids give the default's. */
export const coatHex = (id) => COATS[id] || COATS[DEFAULT_LOOK.coat];
export const eyeHex = (id) => EYE_COLORS[id] || EYE_COLORS[DEFAULT_LOOK.eyeColor];
export const tackHex = (id) => TACK_COLORS[id] || TACK_COLORS[DEFAULT_LOOK.tackColor];

/** Same rules as the slime's name: letters, digits and ' . - ! ? only, at most 16 characters. */
export const cleanName = (value, other = DEFAULT_LOOK.name) => Array.from(petName(value, other)).slice(0, NAME_MAX).join('').trim() || other;

const own = (o, k) => (o && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);
const pick = (kind, value, other) => (typeof value === 'string' && value.length < 24 && CHOICES[kind].some((c) => c.id === value) ? value : other);
/** Any input -> a complete, allowed, new look. Never throws. Missing or wrong fields come from `base`. */
export function cleanLook(raw, base = DEFAULT_LOOK) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const b = base && typeof base === 'object' && base !== DEFAULT_LOOK ? cleanLook(base) : DEFAULT_LOOK;
  const out = { v: LOOK_V, name: cleanName(own(r, 'name'), b.name) };
  for (const k of KINDS) out[k] = pick(k, own(r, k), b[k]);
  const s = own(r, 'size'), n = typeof s === 'number' && Number.isFinite(s) ? Math.min(SIZE.max, Math.max(SIZE.min, s)) : b.size;
  out.size = Math.round(Math.round(n / SIZE.step) * SIZE.step * 100) / 100;
  return out;
}
export const sameLook = (a, b) => !!a && !!b && FIELDS.every((k) => a[k] === b[k]);

/** A new look by chance; name and size are kept. rnd() gives 0..1. */
export function randomLook(keep = DEFAULT_LOOK, rnd = Math.random) {
  const one = (a) => a[Math.min(a.length - 1, Math.floor(rnd() * a.length))];
  const p = one(PRESETS), out = { name: keep.name, size: keep.size };
  for (const k of KINDS) out[k] = one(CHOICES[k]).id;
  // keep most of them believable: natural coat colours unless the dice say otherwise
  if (rnd() < 0.6) Object.assign(out, { coat: p.coat, second: p.second, maneColor: p.maneColor, pattern: p.pattern });
  return cleanLook(out, keep);
}

/** The look a new journey starts with: one of the presets, chosen from a seed so it is stable. */
export function starterLook(seed = 0) {
  const p = PRESETS[Math.abs(Math.floor(seed)) % PRESETS.length];
  return cleanLook(p);
}
