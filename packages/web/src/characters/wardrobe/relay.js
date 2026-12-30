// =============================================================================
// wardrobe/relay.js — what others can see on a player: looks, forged weapons and fishing (server/rooms.mjs loads it).
// Pure: no three.js, no DOM.
//   up    fit { l?, w?, f? }      any of the parts, each whole
//     l: { hero: look }           wardrobe looks (look.js); a hero left out wears their own colours
//     w: { hero: [shape, wrap, head colour, trim colour, element] }   forged weapons in hand, as pictures only
//     f: 0 | [phase, x, y, z, fish id or '']   the float: 1 cast and waiting, 2 a bite, 3 on the line, 4 a catch held up
//   down  fit { p, l?, w?, f? }   to everybody else; a newcomer finds the same in the player's card as ft { l, w, f }
// Everything is checked here again and nothing in it has any effect on fights, drops or money. No free text is passed on.
// =============================================================================
import { HERO_IDS } from '../../worlds/dwamptopia/content/data.js';
import { SHAPES, WRAPS, ELEMENT_TINT } from '../../worlds/dwamptopia/equipment/gearparts.js';
import { FISH_BY_ID } from '../../mechanics/fishing/fish.js';
import { cleanLook } from './look.js';

const PER_SEC = 3, BURST = 8, CAST = 40, HEX = /^#[0-9a-f]{6}$/;
const plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o), own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

export function cleanLooks(raw) { const out = {}; if (plain(raw)) for (const h of HERO_IDS) if (own(raw, h)) { const l = cleanLook(h, raw[h]); if (Object.keys(l).length) out[h] = l; } return out; }
export function cleanArm(a) { return Array.isArray(a) && a.length === 5 && own(SHAPES, a[0]) && own(WRAPS, a[1]) && HEX.test(a[2]) && HEX.test(a[3]) && own(ELEMENT_TINT, a[4]) ? a.slice(0, 5) : null; }
export function cleanArms(raw) { const out = {}; if (plain(raw)) for (const h of HERO_IDS) if (own(raw, h)) { const a = cleanArm(raw[h]); if (a) out[h] = a; } return out; }
/** at: where the player stands; a float further away than a cast is not shown. */
export function cleanCast(f, at) {
  if (!Array.isArray(f) || f.length !== 5 || ![1, 2, 3, 4].includes(f[0]) || !f.slice(1, 4).every(Number.isFinite)) return 0;
  if (at && Math.hypot(f[1] - at.x, f[3] - at.z) > CAST || Math.abs(f[2]) > 400) return 0;
  const r = (v) => Math.round(v * 100) / 100;
  return [f[0], r(f[1]), r(f[2]), r(f[3]), own(FISH_BY_ID, f[4]) ? f[4] : ''];
}

export function addFit(SAY) {
  SAY.fit = (link, p, room, m, now) => {
    const b = p.fitB || (p.fitB = { n: BURST, at: now });
    b.n = Math.min(BURST, b.n + Math.max(0, now - b.at) / 1000 * PER_SEC); b.at = now;
    if (b.n < 1) return link.trouble(1, 'fit rate');
    b.n--;
    const fit = p.fit || (p.fit = { l: {}, w: {}, f: 0 }), out = { t: 'fit', p: p.slot };
    if (m.l !== undefined) out.l = fit.l = cleanLooks(m.l);
    if (m.w !== undefined) out.w = fit.w = cleanArms(m.w);
    if (m.f !== undefined) out.f = fit.f = cleanCast(m.f, p);
    return room.cast(out, p);
  };
}
/** What a player's card carries, or nothing while all is as it came. */
export const fitCard = (p) => (p.fit && (p.fit.f || Object.keys(p.fit.l).length || Object.keys(p.fit.w).length) ? { ft: p.fit } : {});
