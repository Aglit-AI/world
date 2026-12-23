// =============================================================================
// Aglitica — wardrobe/paint.js
// Puts a hero look (creator/doc.js: colour fields are PALETTE names) on a hero's live body, and takes it off again.
// Only each material's main picture is recoloured; Looks works out shade, sheen and outlines from it (TEAMS.md), so
// every change ends with 'hero:dressed'. The stock-and-costume picture is kept before the first change, so a preview
// can always be taken back exactly.
// =============================================================================
import { emit } from '../core.js';
import { PALETTE } from '../creator/objects.js';
import { getSkin } from '../anime/vrmhero.js';

/** Which body materials each look field recolours. Fields without a material here (trim, accent, cut) are kept in the look only. */
export const SLOTS = Object.freeze({
  hair: /HairBack|_HAIR_0/,
  eyes: /EyeIris/,
  main: /Tops/,
  legs: /Bottoms/,
  shoes: /Shoes/,
  scarf: /AccessoryNeck/,
});
const ANY = new RegExp(Object.values(SLOTS).map((r) => r.source).join('|'));

const hex = (h) => { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((c, i) => Math.round(c + (y[i] - c) * t).toString(16).padStart(2, '0')).join(''); };
/** [dark, mid, light] for one PALETTE name: the colour itself in the middle, a cool deep shade below, a soft light above. */
export function ramp(name) { const c = PALETTE[name]; if (!c) return null; return [mix(c, '#241f3d', 0.6), c, mix(c, '#ffffff', 0.5)]; }

const kept = new WeakMap();           // skin -> { materialKey: ImageData } as it was before the wardrobe touched it
function keep(sk) {
  let k = kept.get(sk); if (k) return k; k = {};
  sk.tint(ANY, ['#000000', '#000000', '#000000'], 0);         // amount 0 changes nothing but makes each picture editable
  for (const key of Object.keys(sk.materials)) {
    const c = sk.materials[key].canvas; if (!c || !ANY.test(key)) continue;
    k[key] = c.ctx.getImageData(0, 0, c.w, c.h);
  }
  kept.set(sk, k); return k;
}
function restore(sk) {
  const k = kept.get(sk); if (!k) return;
  for (const key of Object.keys(k)) { const c = sk.materials[key] && sk.materials[key].canvas; if (c) { c.ctx.putImageData(k[key], 0, 0); c.commit(); } }
}

/** Dress the shown hero in `look` (null or {} = the hero's own clothes). Returns false when the body is not loaded. */
export function paint(heroId, look) {
  const sk = getSkin(heroId); if (!sk || !sk.tint || !sk.materials) return false;
  keep(sk); restore(sk);
  for (const field of Object.keys(SLOTS)) {
    const r = look && look[field] ? ramp(look[field]) : null; if (!r) continue;
    sk.tint(SLOTS[field], r, field === 'eyes' ? 0.9 : 0.92);
  }
  emit('hero:dressed', { hero: heroId, id: heroId });
  return true;
}
