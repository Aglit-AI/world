// =============================================================================
// gearparts.js - weapons the player designs (GEAR.md "Forging", CONTRACT.md NO WISHES)
// =============================================================================
// A design is a weapon type plus four parts, each made from one material:
//   { type: 'sword'|'bow'|'focus'|'glaive', head, grip, core?, finish?, colour?, name? }
// head and grip are required; core and finish are optional. colour is a free tint.
// The material in each slot decides how the weapon looks (shape, colour), what it does
// (element, special move, bonus) and how strong it is (make). Nothing is random:
// the same design always gives the same weapon, and the words of a name never add strength.
// Boss materials fit every type and carry a trait of that boss.
//
// Pure: reads data tables only, never G. core.js registers saved designs on load and
// gearforge.js spends materials and hands the weapon over. Imports data.js only, so core.js
// can import it; gear.js hands over the hunt tables with useHuntTables() (huntdata imports core).
// =============================================================================

import { LOOT_PARTS } from './loot/table.js';
import { WEAPONS, ITEMS } from '../content/data.js';
import { WILD_PARTS, LEAVES } from '../../../wildlife/materials.js';
import { ROAM_PARTS } from './craft/wildparts.js';
import { LOWLAND_PARTS } from '../creatures/monsters/lowlands/data.js';
import { HEIGHTS_PARTS } from '../creatures/monsters/heights/kinds.js';

let MATS = {}, BEASTS = {}, BEAST_IDS = [], HUNT_WEAPONS = {};
/** Give the hunt tables (gear.js does this at import). Beast materials count as parts from then on. */
export function useHuntTables(t) {
  MATS = t.MATS || {}; BEASTS = t.BEASTS || {}; BEAST_IDS = t.BEAST_IDS || []; HUNT_WEAPONS = t.HUNT_WEAPONS || {};
  _mats = null;
}

export const FORGE_TYPES = {
  sword:  { name: 'Sword',  head: 'Blade', grip: 'Hilt',   core: 'Core', finish: 'Finish' },
  bow:    { name: 'Bow',    head: 'Limbs', grip: 'Grip',   core: 'Core', finish: 'Finish' },
  focus:  { name: 'Focus',  head: 'Lens',  grip: 'Handle', core: 'Core', finish: 'Finish' },
  glaive: { name: 'Glaive', head: 'Head',  grip: 'Haft',   core: 'Core', finish: 'Finish' },
};
export const FORGE_SLOTS = ['head', 'grip', 'core', 'finish'];
export const SLOT_REQUIRED = { head: true, grip: true, core: false, finish: false };
/** Materials each slot takes. */
export const SLOT_COST = { head: 3, grip: 2, core: 1, finish: 2 };
/** Make each slot adds, by material rarity 0..5. A full design of rarity-5 parts reaches 30. */
const SLOT_MAKE = { head: [0, 2, 5, 8, 10, 12], grip: [0, 1, 2, 3, 3, 4], core: [0, 2, 4, 6, 8, 10], finish: [0, 1, 2, 3, 3, 4] };

export const ELEMENT_TINT = { ember: '#c9663f', rime: '#8fbfd6', volt: '#a48fdc', bloom: '#7fa65a', tide: '#3d84a3', lumen: '#d8c47a', none: '#9a968d' };

/** Head shapes: how the striking part looks. reach only sizes the weapon you see; no shape changes how it fights. */
export const SHAPES = {
  straight: { name: 'straight', reach: 1.00, speed: 1.00 },
  fine:     { name: 'fine',     reach: 1.00, speed: 1.10 },
  broad:    { name: 'broad',    reach: 1.05, speed: 0.90 },
  hooked:   { name: 'hooked',   reach: 0.95, speed: 1.05 },
  leaf:     { name: 'leaf',     reach: 1.00, speed: 1.05 },
  crown:    { name: 'crowned',  reach: 1.10, speed: 0.95 },
  heavy:    { name: 'heavy',    reach: 1.15, speed: 0.85 },
  jagged:   { name: 'jagged',   reach: 1.05, speed: 0.95 },
  curved:   { name: 'curved',   reach: 1.00, speed: 1.08 },
};
/** Grip builds: length and weight in the hand. */
export const WRAPS = {
  carved:  { name: 'carved',  reach: 1.00, speed: 1.00, sub: 'hpPct',      per: 0.02 },
  corded:  { name: 'corded',  reach: 0.97, speed: 1.06, sub: 'energyRate', per: 0.03 },
  scaled:  { name: 'scaled',  reach: 1.00, speed: 1.00, sub: 'defPct',     per: 0.03 },
  wrapped: { name: 'wrapped', reach: 1.00, speed: 1.02, sub: 'crit',       per: 0.015 },
  bound:   { name: 'bound',   reach: 1.06, speed: 0.96, sub: 'hpPct',      per: 0.025 },
};
/** Special move of a weapon: set by the element of its core (or head when there is no core). */
export const MOVES = {
  none:  { id: 'steady',    name: 'Steady Hand', text: 'A clean, even finisher, with nothing added.' },
  ember: { id: 'kindle',    name: 'Kindle',      text: 'The last blow of a combo leaves the ground smouldering.' },
  rime:  { id: 'stillcut',  name: 'Still Cut',   text: 'The last blow of a combo slows what it touches.' },
  volt:  { id: 'arc',       name: 'Arc',         text: 'The last blow of a combo jumps to a second foe.' },
  bloom: { id: 'thornring', name: 'Thorn Ring',  text: 'The last blow of a combo throws a ring of thorns.' },
  tide:  { id: 'undertow',  name: 'Undertow',    text: 'The last blow of a combo pulls foes in.' },
  lumen: { id: 'flare',     name: 'Flare',       text: 'The last blow of a combo flashes: foes close by slow down and hit softer.' },
};

// ---- materials that can become parts ---------------------------------------
// Field materials, hand placed. slots: which parts the material can become.
const FIELD = {
  skyiron_ore:     { slots: ['head'],           elem: 'volt',  shape: 'straight', tint: '#8d97a6', word: 'Skyiron' },
  starsteel_ingot: { slots: ['head'],           elem: 'lumen', shape: 'fine',     tint: '#c9d3e0', word: 'Starsteel' },
  shell_plate:     { slots: ['head', 'finish'], elem: 'tide',  shape: 'broad',    tint: '#b3c2b9', word: 'Shellplate' },
  stalker_fang:    { slots: ['head'],           elem: null,    shape: 'hooked',   tint: '#d6cfbd', word: 'Fang' },
  lurker_scale:    { slots: ['head', 'grip'],   elem: 'tide',  shape: 'leaf', wrap: 'scaled', tint: '#4f7f78', word: 'Scale' },
  crown_fragment:  { slots: ['head', 'core'],   elem: 'ember', shape: 'crown',    tint: '#c99a4a', word: 'Crown', passiveFrom: 'dawnsplitter' },
  cracked_mask:    { slots: ['grip'],           elem: null,    wrap: 'carved',    tint: '#6e5a44', word: 'Maskwood' },
  wisp_filament:   { slots: ['grip', 'finish'], elem: 'lumen', wrap: 'corded',    tint: '#e4dcc0', word: 'Wisp' },
  lamp_oil:        { slots: ['core', 'finish'], elem: 'ember',                    tint: '#b8783a', word: 'Lamplit' },
  puff_spore:      { slots: ['core', 'finish'], elem: 'bloom',                    tint: '#9fae6a', word: 'Spore' },
  gleam_dust:      { slots: ['core', 'finish'], elem: 'lumen',                    tint: '#e6d48c', word: 'Gleam' },
  hollow_core:     { slots: ['core'],           elem: 'lumen',                    tint: '#6a6fa8', word: 'Hollow', passiveFrom: 'heart_of_the_hollow_star' },
  bramble_heart:   { slots: ['core'],           elem: 'bloom',                    tint: '#5d7f3c', word: 'Bramble', passiveFrom: 'evergreen_oath' },
  ...LOOT_PARTS,                                                    // the foes' own materials (loot/table.js)
  ...WILD_PARTS,                                                    // what the animals leave behind (wildlife/materials.js)
  ...LOWLAND_PARTS,
};
// Parts of the monsters, great foes and temples that load after the game has started. Their names stand here too, so a weapon forged
// from them is known the moment a journey opens. special: what the part lends any weapon (gearmoves.js).
const M = (name, rarity, slots, elem, look, tint, word, from, more) => ({ name, rarity, slots, elem, tint, word, from, ...look, ...more });
const H = (shape) => ({ shape }), W = (wrap) => ({ wrap }), HG = ['head', 'grip', 'core', 'finish'];
const LATE = {
  ...HEIGHTS_PARTS,
  mon_thistle_burr:  M('Thistle Burr', 1, ['finish'], 'bloom', {}, '#a58bc0', 'Thistle', 'Thistlehops'),
  mon_hop_fluff:     M('Hop Fluff', 2, ['grip', 'finish'], null, W('corded'), '#e6dccb', 'Fluff', 'Thistlehops'),
  mon_crown_thistle: M('Crown Thistle', 3, ['head', 'core'], 'bloom', H('crown'), '#9a6fc4', 'Thistlecrown', 'Thistlehops'),
  mon_sweet_hay:     M('Sweet Hay Tuft', 2, ['grip'], 'bloom', W('corded'), '#d9bd62', 'Hay', 'Haybellows'),
  mon_mossy_hide:    M('Mossy Hide', 3, ['grip', 'finish'], 'bloom', W('wrapped'), '#6f8a4a', 'Mosshide', 'Haybellows'),
  mon_bell_chime:    M('Bellflower Chime', 4, ['core'], 'bloom', {}, '#8fb0e0', 'Bellflower', 'Haybellows'),
  mon_pine_scale:    M('Pine Scale', 2, ['head', 'grip'], 'bloom', { shape: 'leaf', wrap: 'scaled' }, '#7a5a3c', 'Pinescale', 'Conebrisks'),
  mon_brisk_tuft:    M('Brisk Tail Tuft', 2, ['grip', 'finish'], null, W('corded'), '#b5653a', 'Brisk', 'Conebrisks'),
  mon_heart_cone:    M('Heart Cone', 3, ['core'], 'ember', {}, '#c47a4a', 'Heartcone', 'Conebrisks'),
  mon_slate_feather: M('Slate Feather', 3, ['head', 'finish'], 'volt', H('fine'), '#8a94a8', 'Slatefeather', 'Cragwhistles'),
  mon_cairn_pebble:  M('Cairn Pebble', 2, ['head', 'core'], null, H('heavy'), '#9a968d', 'Cairnstone', 'Cragwhistles'),
  mon_flute_crest:   M('Flute Crest', 5, ['head', 'core'], 'volt', H('curved'), '#a48fdc', 'Flutecrest', 'Cragwhistles'),
  mon_glowslime:     M('Glowslime', 2, ['core', 'finish'], 'tide', {}, '#7fe0c0', 'Glowslime', 'Wickfrogs'),
  mon_lantern_spore: M('Lantern Spore', 2, ['core', 'finish'], 'lumen', {}, '#ffe08a', 'Lanternspore', 'Wickfrogs'),
  mon_wick_cap:      M('Wick Cap', 3, ['core'], 'lumen', {}, '#ffc870', 'Wickcap', 'Wickfrogs'),
  mon_fen_moss:      M('Fen Moss', 3, ['grip', 'finish'], 'tide', W('wrapped'), '#4f7f68', 'Fenmoss', 'Mossmantles'),
  mon_drip_root:     M('Drip Root', 3, ['head', 'grip'], 'tide', { shape: 'hooked', wrap: 'bound' }, '#c8bfa0', 'Driproot', 'Mossmantles'),
  mon_moonlily:      M('Moonlily', 5, ['core', 'finish'], 'tide', {}, '#d8e4ff', 'Moonlily', 'Mossmantles'),
  mon_warm_scale:    M('Warm Scale', 2, ['head', 'grip'], 'ember', { shape: 'leaf', wrap: 'scaled' }, '#c9563f', 'Warmscale', 'Cinderpips'),
  mon_kettle_ash:    M('Kettle Ash', 3, ['finish'], 'ember', {}, '#7a7078', 'Ash', 'Cinderpips'),
  mon_whistle_lid:   M('Whistle Lid', 4, ['core'], 'ember', {}, '#d08a4a', 'Whistle', 'Cinderpips'),
  mon_soot_wool:     M('Soot Wool', 3, ['grip'], 'ember', W('wrapped'), '#5a5460', 'Sootwool', 'Kilnhorns'),
  mon_kiln_clay:     M('Kiln Clay', 3, ['head', 'finish'], 'ember', H('broad'), '#b5563a', 'Kilnclay', 'Kilnhorns'),
  mon_ember_horn:    M('Ember Horn', 5, ['head', 'core'], 'ember', H('jagged'), '#ff8a4a', 'Emberhorn', 'Kilnhorns'),
  wyndlass_plume:    M('Gale Plume', 4, HG, 'volt', { shape: 'curved', wrap: 'corded' }, '#b8d4e8', 'Gale', 'Wyndlass, the world foe', { special: 'gust' }),
  wyndlass_lung:     M('Stormlung Reed', 5, HG, 'volt', { shape: 'fine', wrap: 'bound' }, '#8fb8e0', 'Stormlung', 'Wyndlass, the world foe', { special: 'gust' }),
  bounce_jelly:      M('Bounce Jelly', 1, ['grip', 'finish'], 'tide', W('wrapped'), '#ff9cc4', 'Bouncy', 'loose slimes'),                      // kevins/items.js
  green_giggle:      M('Green Giggle', 3, ['core', 'finish'], 'bloom', {}, '#8df06a', 'Giggling', 'Tongs, now and then'),                     // kevins/items.js
  bellmother_bronze: M('Bronze Feather', 4, HG, 'tide', { shape: 'broad', wrap: 'scaled' }, '#5f9a82', 'Feather', 'Mother Hen on the Hollow Crown', { special: 'toll' }),
  bellmother_clapper: M('Heart Egg', 5, HG, 'tide', { shape: 'heavy', wrap: 'bound' }, '#7fc0a0', 'Heart Egg', 'Mother Hen on the Hollow Crown', { special: 'toll' }),
  treelliot_longgrain: M('Longgrain Splint', 4, ['head', 'grip'], 'bloom', { shape: 'fine', wrap: 'bound' }, '#dcc08a', 'Longgrain', 'Treelliot, the world foe', { special: 'toll' }),
  treelliot_heartknot: M('Heartknot', 5, ['grip', 'core'], 'bloom', W('corded'), '#c98a5a', 'Heartknot', 'Treelliot, the world foe', { special: 'toll' }),
  sebowl_gloss:      M('Gloss Shard', 4, ['head', 'finish'], null, H('fine'), '#8a3fa8', 'Gloss', 'Sebowl, the world foe', { special: 'gust' }),
  sebowl_core:       M('Rolling Core', 5, ['head', 'core'], null, H('heavy'), '#f2b63c', 'Rolling', 'Sebowl, the world foe', { special: 'gust' }),
  dawn_mote:         M('Dawn Mote', 4, HG, 'lumen', { shape: 'fine', wrap: 'corded' }, '#ffe6a0', 'Dawn', 'the temple Dawnwell', { special: 'glare' }),
  dawn_lens:         M('Dawn Lens', 5, HG, 'lumen', { shape: 'crown', wrap: 'carved' }, '#fff0c0', 'Dawnlens', 'the temple Dawnwell', { special: 'glare' }),
};
/** What boss and temple parts lend a weapon. gearmoves.js makes it happen. */
export const SPECIALS = {
  gust:  { name: 'Gust',  text: 'The last blow of a combo pushes foes back. So does a perfect parry, all around you.' },
  toll:  { name: 'Toll',  text: 'Charged and falling blows ring out and stagger foes beside the one struck. So does a perfect parry.' },
  glare: { name: 'Glare', text: 'The last blow of a combo dazzles: the foe slows and hits softer. A perfect parry dazzles everything close.' },
};
Object.assign(LATE, ROAM_PARTS);
const LEFT_BY = {}; for (const k in LEAVES) for (const D of [LEAVES[k].drop, LEAVES[k].rare]) if (D) LEFT_BY[D.id] = k[0].toUpperCase() + k.slice(1) + 's';
/** Where a late part, or what an animal leaves, comes from, for gearsource.js. */
export const lateSource = (id) => (ROAM_PARTS[id] ? 'Left behind by ' + LATE[id].from + '.' : LATE[id] ? 'Dropped by ' + LATE[id].from + '.' : LEFT_BY[id] ? 'Left behind by ' + LEFT_BY[id] + '.' : '');
/** A material's name, also before the part of the game it comes from has loaded. */
export const matName = (id) => (ITEMS[id] && ITEMS[id].name) || (LATE[id] && LATE[id].name) || id;

// Beast materials: the slot follows the kind of part it is cut from.
const KIND_SLOTS = { c1: ['grip', 'finish'], c2: ['grip', 'finish'], u: ['core', 'finish'], m: ['head'], p: ['head', 'core'], t: ['head'], g: ['core'], chip: ['core', 'finish'] };
const KIND_SHAPE = { m: 'heavy', p: 'jagged', t: 'curved' };
const KIND_WRAP = { c1: 'wrapped', c2: 'bound' };
const BOSS_KINDS = { g: true, p: true };

let _mats = null;
/** Table of every material that can be a part: id -> { id, slots, elem, shape?, wrap?, tint, word, rarity, beast?, boss? }. */
export function forgeMaterials() {
  if (_mats) return _mats;
  const out = {};
  for (const id in FIELD) {
    if (!ITEMS[id]) continue;
    out[id] = Object.assign({ id, rarity: ITEMS[id].rarity || 1, beast: null, boss: false }, FIELD[id]);
  }
  for (const id in LATE) out[id] = { id, beast: null, boss: !!LATE[id].special, shape: null, wrap: null, ...LATE[id] };
  for (const b of BEAST_IDS) {
    const m = MATS[b], beast = BEASTS[b];
    if (!m || !beast) continue;
    for (const kind in m) {
      const id = m[kind];
      if (!id || !ITEMS[id] || !KIND_SLOTS[kind]) continue;
      if (kind === 'chip') { if (!out[id]) out[id] = { id, slots: KIND_SLOTS.chip, elem: null, tint: ELEMENT_TINT.none, word: 'Gallchip', rarity: ITEMS[id].rarity || 1, beast: null, boss: false }; continue; }
      out[id] = {
        id, slots: KIND_SLOTS[kind], elem: beast.element || null, shape: KIND_SHAPE[kind] || null, wrap: KIND_WRAP[kind] || null,
        tint: ELEMENT_TINT[beast.element] || ELEMENT_TINT.none, word: beast.short || beast.name, rarity: ITEMS[id].rarity || 1,
        beast: b, boss: !!BOSS_KINDS[kind], kind,
      };
    }
  }
  _mats = out;
  return out;
}
/** Materials that fit a slot, weakest first. Every one fits every weapon type. */
export function materialsForSlot(slot) {
  const all = forgeMaterials(), out = [];
  for (const id in all) if (all[id].slots.indexOf(slot) >= 0) out.push(all[id]);
  out.sort((a, b) => a.rarity - b.rarity || (a.id < b.id ? -1 : 1));
  return out;
}

/** The trait a boss gives a weapon: the passive of that beast's own hunt weapons. */
export function bossTrait(beastId) {
  const ids = Object.keys(HUNT_WEAPONS).sort();
  for (const id of ids) { const w = HUNT_WEAPONS[id]; if (w.hunt && w.hunt.beast === beastId && w.passive) return JSON.parse(JSON.stringify(w.passive)); }
  return null;
}

// ---- designs ----------------------------------------------------------------
const NAME_OK = /[^A-Za-z0-9 '\-]/g;
/** Clean a player-given name: letters, digits, spaces, apostrophes and dashes, 24 at most. */
export function cleanName(s) { return String(s || '').replace(NAME_OK, '').replace(/\s+/g, ' ').trim().slice(0, 24); }
const HEX = /^#[0-9a-fA-F]{6}$/;

/** Normalised copy of a design, or null when it is not a design at all. */
export function normDesign(d) {
  if (!d || typeof d !== 'object') return null;
  const o = { type: String(d.type || ''), head: d.head || null, grip: d.grip || null, core: d.core || null, finish: d.finish || null };
  if (d.colour && HEX.test(d.colour)) o.colour = d.colour.toLowerCase();
  const n = cleanName(d.name);
  if (n) o.name = n;
  return o;
}
/** Is the design forgeable? Returns { ok, why } with a plain sentence when it is not. */
export function checkDesign(d) {
  const n = normDesign(d);
  if (!n || !Object.hasOwn(FORGE_TYPES, n.type)) return { ok: false, why: 'Choose a weapon type first.' };
  const mats = forgeMaterials(), t = FORGE_TYPES[n.type];
  for (const slot of FORGE_SLOTS) {
    const id = n[slot];
    if (!id) { if (SLOT_REQUIRED[slot]) return { ok: false, why: 'The ' + t[slot].toLowerCase() + ' needs a material.' }; continue; }
    const m = mats[id];
    if (!m || m.slots.indexOf(slot) < 0) return { ok: false, why: matName(id) + ' cannot be a ' + t[slot].toLowerCase() + '.' };
  }
  return { ok: true, why: '' };
}
/** Materials the design takes: [[id, n], ...], same id merged. */
export function designCost(d) {
  const n = normDesign(d), tally = {};
  if (!n) return [];
  for (const slot of FORGE_SLOTS) if (n[slot]) tally[n[slot]] = (tally[n[slot]] || 0) + SLOT_COST[slot];
  return Object.keys(tally).sort().map((id) => [id, tally[id]]);
}
function fnv(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
/** Stable weapon id of a design. The name and colour are looks only: part of the id, never of the strength. */
export function designId(d) {
  const n = normDesign(d);
  return 'fw_' + fnv([n.type, n.head, n.grip, n.core || '', n.finish || '', n.colour || '', n.name || ''].join('|'));
}
/** The strongest make there is (gear.js MAX_MAKE); server/rules.mjs lets nothing above it in. */
export const MAKE_MAX = 30;
/** Rarity band of a make, matching the found weapons (gear.js WEAPON_MAKE: 3 / 7 / 12 / 18 / 24). */
function rarityOfMake(make) { return make >= 24 ? 5 : make >= 18 ? 4 : make >= 12 ? 3 : make >= 7 ? 2 : 1; }
/** Base ATK of a make, on the line the found weapons sit on (make 3 -> 18, make 24 -> 41). */
export const atkOfMake = (make) => Math.round(15 + 1.1 * make);

/**
 * Everything a design gives, with no randomness:
 * { ok, why, type, make, atk, rarity, elem, sub, passive, trait, move, shape, wrap, reach, speed, tint, colour, name, cost, parts }
 */
export function designStats(d) {
  const chk = checkDesign(d);
  if (!chk.ok) return { ok: false, why: chk.why };
  const n = normDesign(d), mats = forgeMaterials(), t = FORGE_TYPES[n.type];
  const head = mats[n.head], grip = mats[n.grip], core = n.core ? mats[n.core] : null, fin = n.finish ? mats[n.finish] : null;
  let make = 0;
  const parts = [];
  for (const slot of FORGE_SLOTS) {
    const m = n[slot] ? mats[n[slot]] : null;
    if (!m) continue;
    const add = SLOT_MAKE[slot][Math.max(0, Math.min(5, m.rarity))];
    make += add;
    parts.push({ slot, label: t[slot], id: m.id, name: matName(m.id), n: SLOT_COST[slot], make: add, elem: m.elem, beast: m.beast, boss: m.boss });
  }
  make = Math.max(1, Math.min(MAKE_MAX, make));
  const elem = (core && core.elem) || head.elem || (fin && fin.elem) || null;
  const sub = {};
  const addSub = (k, v) => { if (v) sub[k] = Math.round(((sub[k] || 0) + v) * 1000) / 1000; };
  if (core) { if (core.elem) addSub('elem_' + core.elem, 0.03 * core.rarity); else addSub('atkPct', 0.025 * core.rarity); }
  const wrap = WRAPS[grip.wrap || 'wrapped'];
  addSub(wrap.sub, wrap.per * grip.rarity);
  if (fin && fin.elem) addSub('elem_' + fin.elem, 0.02 * fin.rarity);
  else if (fin) addSub('critDmg', 0.03 * fin.rarity);
  // trait: a boss part in the core first, then a boss part in the head, then a rare field core
  let trait = null, passive = null;
  const bossPart = (core && core.boss && core.beast) ? core : (head.boss && head.beast) ? head : null;
  if (bossPart) {
    passive = bossTrait(bossPart.beast);
    if (passive) trait = { beast: bossPart.beast, name: passive.name || BEASTS[bossPart.beast].short, text: passive.text || '' };
  } else if (core && core.passiveFrom && WEAPONS[core.passiveFrom] && WEAPONS[core.passiveFrom].passive) {
    passive = JSON.parse(JSON.stringify(WEAPONS[core.passiveFrom].passive));
    trait = { beast: null, name: passive.name || '', text: passive.text || '' };
  }
  const lent = !trait && [core, head, grip, fin].find((m) => m && m.special);
  if (lent) trait = { beast: null, special: lent.special, ...SPECIALS[lent.special] };
  const shape = SHAPES[head.shape || 'straight'];
  const reach = Math.round(shape.reach * wrap.reach * 100) / 100, speed = Math.round(shape.speed * wrap.speed * 100) / 100;
  const tint = head.tint, colour = n.colour || (fin ? fin.tint : head.tint);
  const name = n.name || (head.word + ' ' + t.name);
  return {
    ok: true, why: '', type: n.type, make, atk: atkOfMake(make), rarity: rarityOfMake(make), elem,
    sub: Object.keys(sub).length ? sub : null, passive, trait, move: MOVES[elem || 'none'],
    shape: head.shape || 'straight', wrap: grip.wrap || 'wrapped', reach, speed, tint, colour, name,
    cost: designCost(n), parts,
  };
}

/** A WEAPONS entry for a design (same shape as the found weapons, plus `forged`). */
export function designWeapon(d) {
  const s = designStats(d);
  if (!s.ok) return null;
  const n = normDesign(d), id = designId(n);
  const from = s.parts.map((p) => p.name).join(', ');
  return {
    id, name: s.name, type: s.type, rarity: s.rarity, atk: s.atk, sub: s.sub, passive: s.passive, make: s.make,
    desc: 'Forged by your own hand from ' + from + '.',
    forged: { design: n, elem: s.elem, move: s.move, trait: s.trait, shape: s.shape, wrap: s.wrap, reach: s.reach, speed: s.speed, tint: s.tint, colour: s.colour },
  };
}
/** Put a design's weapon into WEAPONS (idempotent). Returns its id or null. */
export function registerDesign(d) {
  const w = designWeapon(d);
  if (!w) return null;
  if (!WEAPONS[w.id]) WEAPONS[w.id] = w;
  return w.id;
}
/** Register every design an inventory holds (weapon instances and kept designs). Call before stats are read. */
export function registerForged(inv) {
  if (!inv) return 0;
  let k = 0;
  for (const w of inv.weapons || []) if (w && w.design && registerDesign(w.design)) k++;
  for (const d of inv.designs || []) if (registerDesign(d)) k++;
  return k;
}
/** Is this weapon id one the player designed? */
export const isForgedId = (id) => typeof id === 'string' && id.indexOf('fw_') === 0;
