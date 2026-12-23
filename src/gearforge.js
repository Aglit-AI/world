// =============================================================================
// gearforge.js - forging a designed weapon (GEAR.md "Forging")
// =============================================================================
// gearparts.js says what a design is; this file checks the materials, takes them, puts the
// weapon in the bag and keeps the design so it can be forged again. No waiting, no chance
// of failure, no random stats, no payment other than the materials shown.
//   preview(design)          -> what it would be, what it takes, what is missing, against the weapon in hand
//   forge(design, heroId?)   -> { ok, why, inst }   emits 'forge:made' { inst, id, design }
//   keptDesigns()            -> designs forged before, newest first
// =============================================================================

import { G, emit, itemCount, removeItem, grant, weaponByUid, weaponAtk } from './core.js';
import { HEROES, HERO_IDS, WEAPONS, ITEMS, LEVELS } from './data.js';
import { designStats, designWeapon, normDesign, registerDesign, designId } from './gearparts.js';

/** First party hero (members first) who carries this weapon type, or null. */
export function heroForType(type) {
  const order = G.party.members.concat(HERO_IDS.filter((id) => G.party.members.indexOf(id) < 0));
  for (const id of order) if (HEROES[id] && HEROES[id].weaponType === type && G.party.heroes[id] && G.party.heroes[id].unlocked) return id;
  for (const id of HERO_IDS) if (HEROES[id] && HEROES[id].weaponType === type) return id;
  return null;
}

/**
 * Everything the forge screen shows for a design:
 * { ok, why, stats, cost: [{ id, name, need, have }], missing: [{ id, name, short }], canForge,
 *   hero, hand: { name, atk, make } | null, delta: { atk, make } | null }
 */
export function preview(design, heroId) {
  const stats = designStats(design);
  if (!stats.ok) return { ok: false, why: stats.why, canForge: false };
  const cost = stats.cost.map(([id, need]) => ({ id, name: ITEMS[id] ? ITEMS[id].name : id, need, have: itemCount(id) }));
  const missing = cost.filter((c) => c.have < c.need).map((c) => ({ id: c.id, name: c.name, short: c.need - c.have }));
  const hero = heroId && HEROES[heroId] && HEROES[heroId].weaponType === stats.type ? heroId : heroForType(stats.type);
  let hand = null, delta = null;
  const inst = hero ? weaponByUid(G.party.heroes[hero].weapon) : null;
  if (inst && WEAPONS[inst.id]) {
    const w = WEAPONS[inst.id];
    hand = { name: w.name, atk: weaponAtk(inst), make: inst.level || 1 };
    // the new weapon's ATK once worn, the same way the game counts the one in hand
    const atk = Math.round(stats.atk * (1 + LEVELS.weaponGrowth * (stats.make - 1)));
    delta = { atk: atk - hand.atk, make: stats.make - hand.make, newAtk: atk };
  }
  return { ok: true, why: '', stats, cost, missing, canForge: missing.length === 0, hero, hand, delta };
}

/** Designs forged before (kept even when the weapon breaks), newest first. */
export function keptDesigns() { return (G.inv.designs || []).slice().reverse(); }

function keepDesign(n) {
  if (!G.inv.designs) G.inv.designs = [];
  const id = designId(n), list = G.inv.designs;
  for (let i = list.length - 1; i >= 0; i--) if (designId(list[i]) === id) list.splice(i, 1);
  list.push(n);
  if (list.length > 40) list.splice(0, list.length - 40);
}

/** Forge a design: take the materials, hand over the weapon. Returns { ok, why, inst }. */
export function forge(design, heroId) {
  const p = preview(design, heroId);
  if (!p.ok) return { ok: false, why: p.why, inst: null };
  if (!p.canForge) {
    const m = p.missing[0];
    return { ok: false, why: 'Not enough ' + m.name + ': ' + m.short + ' more.', inst: null };
  }
  const n = normDesign(design), w = designWeapon(n);
  if (!w) return { ok: false, why: 'That design does not hold together.', inst: null };
  for (const c of p.cost) if (!removeItem(c.id, c.need)) return { ok: false, why: 'The materials moved. Try again.', inst: null };
  registerDesign(n);
  const inst = grant('weapon:' + w.id, 1, 'forge');
  if (!inst) return { ok: false, why: 'The forge went cold.', inst: null };
  inst.design = n;
  inst.level = w.make;
  keepDesign(n);
  emit('forge:made', { inst, id: w.id, design: n });
  emit('inv:changed', { id: w.id });
  return { ok: true, why: '', inst };
}
