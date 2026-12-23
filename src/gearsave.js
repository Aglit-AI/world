// =============================================================================
// gearsave.js - one-time conversion of saves from before Gear (GEAR.md section 5).
//
// Pure: works on the plain JSON snapshot that core.serialize() writes, imports nothing, touches no storage.
// The same function can check journeys kept on the server. core.applySave calls it before merging and
// keeps the unconverted text under saveKey + '.pregear'.
//
// What it does, once (world.gear marks a converted or new save; a second run changes nothing):
//   hero levels and XP      -> glint and skyiron for every XP point ever earned
//   weapon / relic levels   -> the exact glint and materials that were paid for them
//   skill / ultimate ranks  -> the exact glint and materials that were paid for them
//   lore books (XP items)   -> skyiron, starsteel or a hollow core
// Levels and ranks are then set back to 1; gear.js fills in the hidden values from the gear itself.
// =============================================================================

export const GEAR_FORMAT = 1;

// The old price lists, frozen here so a conversion always pays back what was really spent
// even after data.js stops carrying them.
const OLD_XP = { a: 100, b: 60, c: 12 };
const OLD_WEAPON = { glintPerLevel: 90, tiers: [
  { upTo: 5, items: [['skyiron_ore', 2]] },
  { upTo: 11, items: [['skyiron_ore', 3], ['starsteel_ingot', 1]] },
  { upTo: 16, items: [['starsteel_ingot', 3]] },
  { upTo: 19, items: [['starsteel_ingot', 4], ['hollow_core', 1]] },
] };
const OLD_RELIC = { glintPerLevel: 140, items: [['gleam_dust', 2]] };
const OLD_SKILL = [
  { glint: 400, items: [['insight_scroll', 1]] },
  { glint: 900, items: [['insight_scroll', 2]] },
  { glint: 1800, items: [['insight_scroll', 3], ['hollow_core', 1]] },
  { glint: 3200, items: [['insight_scroll', 4], ['hollow_core', 2]] },
  { glint: 5000, items: [['insight_scroll', 6], ['crown_fragment', 1]] },
];
// Also used by core.grant: a book that still turns up somewhere arrives as these materials instead.
export const BOOKS = {
  lore_leaf: [['skyiron_ore', 2]],
  lore_folio: [['starsteel_ingot', 1], ['skyiron_ore', 3]],
  lore_tome: [['hollow_core', 1], ['skyiron_ore', 2]],
};
const GLINT_PER_XP = 0.3, XP_PER_SKYIRON = 1000;

const num = (v) => (Number.isFinite(+v) ? +v : 0);
const lvl = (v) => Math.max(1, Math.floor(num(v)) || 1);

/** XP needed to go from level L to L+1 under the old curve. */
function oldXpToNext(L) { const k = L - 1; return Math.round(OLD_XP.a + OLD_XP.b * k + OLD_XP.c * k * k); }
/** All XP behind a hero at `level` holding `xp` towards the next one. */
export function totalXp(level, xp) {
  let sum = Math.max(0, num(xp));
  for (let L = 1; L < Math.min(lvl(level), 60); L++) sum += oldXpToNext(L);
  return Math.round(sum);
}

function add(bag, id, n) { if (n > 0) bag.items[id] = (bag.items[id] || 0) + Math.round(n); }
function addList(bag, list, times = 1) { for (const e of list) add(bag, e[0], e[1] * times); }

function weaponRefund(level, bag) {
  for (let l = 1; l < Math.min(lvl(level), 20); l++) {
    bag.glint += OLD_WEAPON.glintPerLevel * l;
    let tier = OLD_WEAPON.tiers[OLD_WEAPON.tiers.length - 1];
    for (const t of OLD_WEAPON.tiers) if (t.upTo >= l) { tier = t; break; }
    addList(bag, tier.items);
  }
}
function relicRefund(level, bag) {
  for (let l = 1; l < Math.min(lvl(level), 10); l++) {
    bag.glint += OLD_RELIC.glintPerLevel * l;
    for (const e of OLD_RELIC.items) add(bag, e[0], Math.ceil((e[1] * l) / 2));
  }
}
function skillRefund(rank, bag) {
  for (let r = 1; r < Math.min(lvl(rank), OLD_SKILL.length + 1); r++) {
    const s = OLD_SKILL[r - 1];
    bag.glint += s.glint;
    addList(bag, s.items);
  }
}

/** True when the snapshot still needs converting. */
export function needsGearConversion(data) {
  return !!(data && typeof data === 'object' && data.party && data.inv && !(data.world && data.world.gear >= GEAR_FORMAT));
}

/**
 * Convert a snapshot in place. Returns { converted, glint, items, xp } where items is { id: n } of everything
 * paid back (books already swapped). converted is false when the save was already in the gear format.
 */
export function convertSave(data) {
  const out = { converted: false, glint: 0, items: {}, xp: 0 };
  if (!needsGearConversion(data)) return out;
  const bag = { glint: 0, items: {} };
  const heroes = (data.party && data.party.heroes) || {};
  for (const id in heroes) {
    const h = heroes[id];
    if (!h || typeof h !== 'object') continue;
    const xp = totalXp(h.level, h.xp);
    out.xp += xp;
    bag.glint += xp * GLINT_PER_XP;
    add(bag, 'skyiron_ore', Math.floor(xp / XP_PER_SKYIRON));
    skillRefund(h.skillLv, bag);
    skillRefund(h.ultLv, bag);
    h.level = 1; h.xp = 0; h.skillLv = 1; h.ultLv = 1;
  }
  const inv = data.inv;
  for (const w of Array.isArray(inv.weapons) ? inv.weapons : []) { if (w) { weaponRefund(w.level, bag); w.level = 1; } }
  for (const r of Array.isArray(inv.relics) ? inv.relics : []) { if (r) { relicRefund(r.level, bag); r.level = 1; } }
  if (!inv.items || typeof inv.items !== 'object') inv.items = {};
  for (const id in BOOKS) {
    const n = Math.max(0, Math.floor(num(inv.items[id])));
    if (!n) continue;
    addList(bag, BOOKS[id], n);
    delete inv.items[id];
  }
  bag.glint = Math.round(bag.glint);
  inv.glint = Math.max(0, Math.round(num(inv.glint))) + bag.glint;
  for (const id in bag.items) inv.items[id] = Math.max(0, Math.floor(num(inv.items[id]))) + bag.items[id];
  if (!data.world || typeof data.world !== 'object') data.world = {};
  data.world.gear = GEAR_FORMAT;
  data.world.gearNote = { glint: bag.glint, items: Object.keys(bag.items).map((id) => [NAMES[id] || id.replace(/_/g, ' '), bag.items[id]]) };
  out.converted = true; out.glint = bag.glint; out.items = bag.items;
  return out;
}

const NAMES = { skyiron_ore: 'Skyiron Ore', starsteel_ingot: 'Starsteel Ingot', hollow_core: 'Hollow Core',
  gleam_dust: 'Gleam Dust', insight_scroll: 'Insight Scroll', crown_fragment: 'Crown Fragment' };
