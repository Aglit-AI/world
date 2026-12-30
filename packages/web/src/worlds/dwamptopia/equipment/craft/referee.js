// =============================================================================
// craft/referee.js - the server's side of wear, breaks, repairs and making (server/rooms.mjs loads it). Pure: no three.js, no DOM.
//   up    gear { k: 'mend' | 'made' | 'broke', i?, w: 'weapon' | 'armour' | 'tool', id, d?, v? }
//         w, id: which thing; d: the design when the player made it up; v: wear it had in thousandths; i: number of the question
//   down  gear { i, k, l }  allowed; l: [[item, n]] what it costs, or what a break gives back   |   gear { i, no: 'far' | 'fight' | 'rate' | 'none' }
// The server counts wear itself, from the blows it accepted. A weapon used far beyond its life without a repair or a break
// strikes like the hero's plain starting weapon until it is mended or replaced. Amounts always come from the tables here;
// a number in a message can only make a thing more worn, never less. The bag stays with the player (PROTOCOL.md says so).
// =============================================================================
import { HEROES, HERO_IDS, WEAPONS } from '../../content/data.js';
import { FORGE_SLOTS, designWeapon, designId, forgeMaterials, isForgedId } from '../gearparts.js';
import { blowSeconds, weaponLife, repairOf, refundOf } from './table.js';
import { costOf, isStarter } from './recipes.js';
import { nearFire } from './places.js';

const PER_SEC = 1, BURST = 6, QUIET = 6000;
export const OVER = 3;                                // lives a weapon may use up here before the server steps in: a fight may run on, and two of a kind count as one
const KINDS = new Set(['weapon', 'armour', 'tool']), ASKS = new Set(['mend', 'made', 'broke']);
const book = (p) => p.gearBook || (p.gearBook = { wear: new Map(), at: Object.create(null), hitAt: -1e9, n: BURST, t: 0 });

/** A design with nothing in it but known parts, or null. */
function cleanDesign(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d) || typeof d.type !== 'string') return null;
  const mats = forgeMaterials(), o = { type: d.type };
  for (const k of FORGE_SLOTS) { const v = d[k]; if (v === null || v === undefined) continue; if (typeof v !== 'string' || !Object.hasOwn(mats, v)) return null; o[k] = v; }
  return designWeapon(o) ? o : null;
}
/**
 * One accepted blow of n damage by this hero (rooms.mjs strike): the weapon wears by it. Returns what the blow is worth: n, or no more
 * than the starting weapon's share of it once the weapon should long have broken. read: readProfile of server/rules.mjs.
 */
export function gearBlow(p, hero, n, now, read) {
  const s = p.prof.heroes[hero], m = s && s.made; if (!m || isStarter(m[0])) return n;
  const b = book(p), since = b.at[hero] === undefined ? Infinity : (now - b.at[hero]) / 1000; b.at[hero] = b.hitAt = now;
  if (b.wear.size > 64 && !b.wear.has(m[0])) b.wear.delete(b.wear.keys().next().value);
  const worn = (b.wear.get(m[0]) || 0) + blowSeconds(since) / weaponLife(m[1]); b.wear.set(m[0], worn);
  if (!(worn > OVER)) return n;
  if (s.bare === undefined) { const id = HERO_IDS[hero], r = read([{ id, lv: 1, w: [HEROES[id].startWeapon, 1], c: null, s: null, sk: 1, ul: 1 }]); s.bare = r ? Math.min(1, r.heroes[hero].atk / Math.max(1, s.atk)) : 1; }
  return Math.max(1, Math.round(n * s.bare));
}
export function addCraft(SAY) {
  SAY.gear = (link, p, room, m, now) => {
    if (!ASKS.has(m.k) || !KINDS.has(m.w) || typeof m.id !== 'string' || m.id.length > 64 || (m.i !== undefined && !(Number.isInteger(m.i) && m.i > 0 && m.i < 10000)) || (m.v !== undefined && !(Number.isInteger(m.v) && m.v >= 0 && m.v <= 1000))) return link.trouble(10, 'gear');
    const b = book(p); b.n = Math.min(BURST, b.n + Math.max(0, now - b.t) / 1000 * PER_SEC); b.t = now;
    const answer = (o) => { if (m.i !== undefined) link.send({ t: 'gear', i: m.i, ...o }); };
    if (b.n < 1) { link.trouble(0.5, 'gear rate'); return answer({ no: 'rate' }); }
    b.n--;
    let id = m.id, design = null;
    if (m.w === 'weapon' && isForgedId(id)) { design = cleanDesign(m.d); if (!design) return answer({ no: 'none' }); id = designId(design); }   // the id is worked out here, so a design cannot borrow another's
    else if (m.w === 'weapon' && !Object.hasOwn(WEAPONS, id)) return answer({ no: 'none' });
    const cost = costOf(m.w, id, design);
    if (!cost) return answer({ no: 'none' });
    if (m.k === 'made') { if (m.w === 'weapon') b.wear.delete(id); return answer({ k: 'made', l: cost }); }
    if (m.k === 'broke') {
      if (m.w === 'weapon') {
        b.wear.delete(id);
        if (!isStarter(id) && p.prof?.heroes[p.hero]?.made?.[0] === id) p.brokenWeapon = { id, until: now + 1500 };
      }
      return answer({ k: 'broke', l: refundOf(cost) });
    }
    if (now - b.hitAt < QUIET) return answer({ no: 'fight' });
    if (!nearFire(p.x, p.z)) return answer({ no: 'far' });
    const l = repairOf(cost, Math.max((m.v || 0) / 1000, m.w === 'weapon' ? b.wear.get(id) || 0 : 0, 0.01));
    if (m.w === 'weapon') b.wear.delete(id);
    return answer({ k: 'mend', l });
  };
}
