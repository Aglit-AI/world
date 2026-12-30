// =============================================================================
// gearsource.js - where a material comes from, in one plain sentence (GEAR.md "Forging").
// Read from the same tables the game drops from, so it never drifts: ore veins and plants
// (GATHER), foes (ENEMIES, BOSSES), chests (CHEST_TIERS), shops (SHOPS) and hunted beasts
// (huntdata MATS). No game state, no randomness.
//   sourceOf(id) -> 'Ore veins in the Meadow and the Highlands. Jo sells it.'
// =============================================================================
import { ENEMIES, BOSSES, GATHER, SHOPS, CHEST_TIERS, BIOMES, NPCS, ITEMS } from '../content/data.js';
import { MATS, BEASTS, BEAST_IDS } from '../creatures/huntdata.js';
import { playSourcesOf } from './gearloot.js';
import { lateSource } from './gearparts.js';

const KIND_WORD = { c1: 'any hunt', c2: 'any hunt', u: 'a well-timed hunt', m: 'breaking its head or horns', p: 'breaking a part', t: 'breaking its tail', g: 'any hunt', chip: 'any hunt' };
const MODEL_WORD = { oreVein: 'Ore veins', flower: 'Flowers', bush: 'Bushes', mushroom: 'Mushrooms', crystal: 'Crystals' };
const list = (a) => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const nameOf = (t) => (t && t.name) || '';
let cache = null;

function build() {
  const out = {};
  const add = (id, kind, text) => {
    if (!id || !text) return;
    const o = out[id] || (out[id] = { gather: [], foes: [], beasts: [], chest: false, shops: [] });
    if (kind === 'chest') o.chest = true; else if (o[kind].indexOf(text) < 0) o[kind].push(text);
  };
  for (const g of GATHER || []) {
    const b = BIOMES[g.biome];
    add(g.item, 'gather', JSON.stringify([MODEL_WORD[g.model] || 'Found growing', b ? b.name : g.biome]));
  }
  for (const tbl of [ENEMIES, BOSSES]) for (const id in tbl || {}) for (const d of (tbl[id].drops || [])) add(d.id, 'foes', nameOf(tbl[id]) || id);
  for (const t in CHEST_TIERS || {}) {
    const tier = CHEST_TIERS[t];
    for (const k in tier) { const v = tier[k]; if (!Array.isArray(v)) continue; for (const e of v) { const id = Array.isArray(e) ? e[0] : e && e.ref; if (typeof id === 'string') add(id, 'chest', true); } }
  }
  for (const s in SHOPS || {}) for (const e of SHOPS[s].stock || []) { const keeper = NPCS[SHOPS[s].keeper]; add(e.item, 'shops', keeper ? keeper.name : SHOPS[s].name); }
  for (const b of BEAST_IDS || []) { const m = MATS[b]; if (!m || !BEASTS[b]) continue; for (const kind in m) add(m[kind], 'beasts', JSON.stringify([BEASTS[b].name, kind])); }
  return out;
}

/** One or two plain sentences saying where to get a material, or '' when nothing drops it. */
export function sourceOf(id) {
  if (id === 'hm_weatherglass') return 'A reward for the hardest beast hunts, on hard writs.';
  if (id === 'wood') return 'Fell a tree: hit it with any weapon, best with an axe. Pick up the logs.';
  if (id === 'stick' || id === 'tree_seed') return id === 'stick' ? 'Every felled tree drops some.' : 'A felled tree drops one now and then.';
  const late = lateSource(id); if (late) return late;             // monsters, world foes and temples (gearparts.js)
  if (!cache) cache = build();
  const play = playSourcesOf(id);
  const o = cache[id] || (play.length ? { beasts: [], gather: [], foes: [], chest: false, shops: [] } : null);
  if (!o) return '';
  const bits = [];
  if (o.beasts.length) {
    const [beast, kind] = JSON.parse(o.beasts[0]);
    bits.push('Hunt the ' + beast + (kind === 'chip' || kind === 'c1' || kind === 'c2' || kind === 'g' ? '' : ', ' + (KIND_WORD[kind] || 'any hunt')) + '.' + (o.beasts.length > 1 ? ' Other beasts give it too.' : ''));
  }
  if (o.gather.length) {
    const by = {};
    for (const g of o.gather) { const [w, b] = JSON.parse(g); (by[w] = by[w] || []).push(String(b).replace(/^the /i, '')); }
    for (const w in by) { const p = by[w]; bits.push(w + ' in ' + (p.length > 2 ? p.slice(0, 2).join(', ') + ' and ' + (p.length - 2) + ' other ' + (p.length > 3 ? 'lands' : 'land') : list(p)) + '.'); }
  }
  if (o.foes.length) bits.push('Dropped by ' + (o.foes.length > 2 ? o.foes.slice(0, 2).join(', ') + ' and others' : list(o.foes)) + '.');
  // fishing, wildlife, temples and the world boss (gearloot.js); one sentence, the first that fits
  if (play.length && bits.length < 3) bits.push(play[0] + (play.length > 1 ? ', or ' + play[1].charAt(0).toLowerCase() + play[1].slice(1) : '') + '.');
  if (o.chest && bits.length < 2) bits.push('Sometimes in chests.');
  if (o.shops.length) bits.push(list(o.shops) + (o.shops.length > 1 ? ' sell it.' : ' sells it.'));
  return bits.slice(0, 3).join(' ');
}
/** The item's own short description, for the screen's second line. */
export const blurbOf = (id) => (ITEMS[id] && ITEMS[id].desc) || '';
