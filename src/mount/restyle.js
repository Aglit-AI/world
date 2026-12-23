// =============================================================================
// mount/restyle.js — the Creator restyles a Cat Horse from plain words ("a black tuxedo with gold eyes and a
// festival saddle"). Pure: no three.js, no DOM. Words only ever become the same checked fields as "Your Cat Horse"
// (look.js cleanLook), so nothing a sentence says can reach past the palette and choice ids.
// =============================================================================
import { CHOICES, PRESETS, cleanLook, cleanName } from './look.js';

// words people use -> a palette id
const COAT_WORDS = {
  ginger: 'ginger', red: 'ginger', marmalade: 'orange', orange: 'orange', cream: 'cream', beige: 'cream', chocolate: 'chocolate', brown: 'chocolate',
  black: 'black', charcoal: 'charcoal', dark: 'charcoal', grey: 'grey', gray: 'grey', silver: 'silver', white: 'white', snow: 'white', fawn: 'fawn', tan: 'fawn',
  lilac: 'lilac', lavender: 'lilac', purple: 'lilac', cinnamon: 'cinnamon', blue: 'blue', golden: 'golden', gold: 'golden', yellow: 'golden',
  rose: 'rose', pink: 'rose', mint: 'mint', green: 'mint', sky: 'sky',
};
const EYE_WORDS = { green: 'green', emerald: 'green', gold: 'gold', golden: 'gold', yellow: 'gold', amber: 'amber', orange: 'amber', blue: 'blue', ice: 'ice', icy: 'ice',
  copper: 'copper', violet: 'violet', purple: 'violet', rose: 'rose', pink: 'rose', odd: 'odd', mismatched: 'odd' };
const TACK_WORDS = { red: 'red', navy: 'navy', blue: 'navy', forest: 'forest', green: 'forest', plum: 'plum', purple: 'plum', teal: 'teal', sun: 'sun', yellow: 'sun', gold: 'sun',
  brown: 'brown', leather: 'brown', cream: 'cream', white: 'cream', sky: 'sky', rose: 'rose', pink: 'rose' };
const SHAPES = {
  pattern: { solid: 'solid', plain: 'solid', tabby: 'tabby', striped: 'tabby', stripes: 'tabby', stripy: 'tabby', calico: 'calico', patchy: 'calico', tortie: 'calico', tuxedo: 'tuxedo', tux: 'tuxedo', points: 'points', pointed: 'points', siamese: 'points' },
  eyes: { round: 'round', almond: 'almond', sleepy: 'sleepy', sparkle: 'sparkle', sparkly: 'sparkle', starry: 'sparkle' },
  ears: { pointy: 'pointy', pointed: 'pointy', 'round-eared': 'round', folded: 'folded', fold: 'folded', tufted: 'tufted', lynx: 'tufted', big: 'big', huge: 'big' },
  mane: { soft: 'soft', flowing: 'flowing', long: 'flowing', short: 'short', cropped: 'short', braided: 'braided', braids: 'braided' },
  tail: { 'long-tailed': 'long', fluffy: 'fluffy', bushy: 'fluffy', bobbed: 'bobbed', bob: 'bobbed', stubby: 'bobbed', plume: 'plume', feathery: 'plume', curl: 'curl', curly: 'curl' },
  tack: { plain: 'plain', simple: 'plain', travel: 'travel', travelling: 'travel', saddlebags: 'travel', festival: 'festival', fancy: 'festival', festive: 'festival', bare: 'bare', bareback: 'bare' },
};
// "<colour> eyes", "<colour> mane", "<colour> saddle", "<colour> stripes": the noun picks the field
const NOUNS = { eyes: 'eyeColor', eye: 'eyeColor', mane: 'maneColor', hair: 'maneColor', saddle: 'tackColor', tack: 'tackColor', bridle: 'tackColor', reins: 'tackColor',
  stripes: 'second', patches: 'second', points: 'second', socks: 'second', spots: 'second', markings: 'second' };
const PAL = { eyeColor: EYE_WORDS, maneColor: COAT_WORDS, tackColor: TACK_WORDS, second: COAT_WORDS };

/** Plain words -> { look, changed: [field names] }. Unknown words are ignored; the base look fills the rest. */
export function wordsToLook(text, base) {
  const t = String(text || '').toLowerCase().slice(0, 300), w = t.match(/[a-z]+(?:-[a-z]+)?/g) || [], out = {}, changed = new Set();
  const set = (k, v) => { if (v && CHOICES[k].some((c) => c.id === v)) { out[k] = v; changed.add(k); } };
  const named = /\b(?:called|named)\s+([a-z][a-z0-9 .!?'-]{0,15})/i.exec(String(text || '')); if (named) { out.name = cleanName(named[1].trim().split(/\s+(?:with|and)\b/)[0], ''); if (out.name) changed.add('name'); }
  for (const p of PRESETS) if (w.includes(p.name.toLowerCase()) && !named) { Object.assign(out, p, { name: undefined }); delete out.name; for (const k of Object.keys(p)) if (k !== 'name') changed.add(k); }
  let coatsSeen = 0;
  for (let i = 0; i < w.length; i++) {
    const a = w[i], nx = w[i + 1], nx2 = w[i + 2];
    const noun = NOUNS[nx] || (nx === 'and' ? null : NOUNS[nx2] && !COAT_WORDS[nx] ? NOUNS[nx2] : null);
    if (noun && PAL[noun][a]) { set(noun, PAL[noun][a]); i++; continue; }
    for (const k of Object.keys(SHAPES)) if (SHAPES[k][a]) { if (k === 'pattern' && NOUNS[a] && i > 0 && PAL.second[w[i - 1]]) continue; set(k, SHAPES[k][a]); }
    if (a === 'round' && nx === 'ears') set('ears', 'round');
    if (a === 'long' && nx === 'tail') set('tail', 'long');
    if (a === 'big' || a === 'large' || a === 'tall') { out.size = 1.1; changed.add('size'); }
    if (a === 'small' || a === 'little' || a === 'petite') { out.size = 0.9; changed.add('size'); }
    if (COAT_WORDS[a] && !noun && !EYE_ONLY.has(a)) { set(coatsSeen++ ? 'second' : 'coat', COAT_WORDS[a]); }
    if (a === 'bareback' || (a === 'no' && (nx === 'saddle' || nx === 'tack'))) set('tack', 'bare');
  }
  return { look: cleanLook(out, base), changed: [...changed] };
}
const EYE_ONLY = new Set(['emerald', 'icy', 'mismatched']);
