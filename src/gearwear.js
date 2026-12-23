// gearwear.js — forged weapons wear down with use (GEAR.md, "Wear, care and breaking").
//
//   Only weapons the player designed at the forge wear (ids starting fw_). A hero's starting
//   weapon and the weapons found in the world never wear.
//   Every hit that lands adds 1 / wearBudget(rarity). Plain warnings come at 75% and 90%.
//   A weapon that reaches 100% keeps working until the fight is over, then breaks: it never
//   breaks mid-combo, mid-parry or mid-finisher, because nothing breaks while G.combat.inCombat.
//   Breaking returns half of the materials it was made from (at least one of each), puts the
//   starting weapon back in the hero's hands and keeps the design, so it can be forged again.
//   care(uid) at a forge or a camp costs a little glint and takes the wear back to zero.
//   In a shared room the server must agree wear, breaking and refunds (TEAMS.md, Requests).
//
//   Pure helpers (no game state): wearBudget, careCost, refundOf, wearWord.

import { G, on, emit, grant, weaponByUid } from './core.js';
import { HEROES, HERO_IDS, WEAPONS } from './data.js';
import { designCost, isForgedId } from './gearparts.js';

export const WARN_AT = [0.75, 0.9];

/** Hits a forged weapon of this rarity lands before it breaks. About 400 hits is an hour of steady fighting. */
export function wearBudget(rarity) { return 1500 + 500 * Math.max(1, Math.min(5, rarity | 0 || 1)); }
/** Glint to care for a weapon of this rarity. Glint is earned in play only. */
export function careCost(rarity) { return 20 * Math.max(1, Math.min(5, rarity | 0 || 1)); }
/** Materials a broken design gives back: half of each, rounded down, never less than one. */
export function refundOf(design) {
  return designCost(design).map(([id, k]) => [id, Math.max(1, Math.floor(k / 2))]);
}
/** A short sentence about how worn a weapon is, or '' when it is fine. */
export function wearWord(w) {
  if (!(w > 0)) return '';
  if (w >= 1) return 'Worn out. It breaks when this fight ends.';
  if (w >= WARN_AT[1]) return 'Close to breaking. Care for it soon.';
  if (w >= WARN_AT[0]) return 'Showing wear.';
  return '';
}

/** Does this weapon instance wear at all? */
export function wears(inst) {
  if (!inst || !isForgedId(inst.id)) return false;
  for (const id of HERO_IDS) if (HEROES[id] && HEROES[id].startWeapon === inst.id) return false;
  return true;
}
const rarityOf = (inst) => (WEAPONS[inst.id] && WEAPONS[inst.id].rarity) || 1;
const nameOf = (inst) => (WEAPONS[inst.id] && WEAPONS[inst.id].name) || 'weapon';
const toast = (text, kind) => emit('toast', { text, kind: kind || 'info' });

/** One landed hit by this hero. Returns the new wear, or -1 when the weapon does not wear. */
export function addWear(heroId, hits = 1) {
  const h = G.party && G.party.heroes[heroId];
  const inst = h && weaponByUid(h.weapon);
  if (!wears(inst)) return -1;
  const before = +inst.wear || 0;
  const after = Math.min(1, before + hits / wearBudget(rarityOf(inst)));
  inst.wear = after;
  if (before < WARN_AT[0] && after >= WARN_AT[0] && after < WARN_AT[1]) {
    toast(`Your ${nameOf(inst)} is showing wear. Care for it at a forge or a camp.`, 'info');
    emit('gear:wear', { uid: inst.uid, wear: after, step: 1 });
  } else if (before < WARN_AT[1] && after >= WARN_AT[1] && after < 1) {
    toast(`Your ${nameOf(inst)} will break soon. Care for it at a forge or a camp. It will not break during a fight.`, 'warn');
    emit('gear:wear', { uid: inst.uid, wear: after, step: 2 });
  } else if (before < 1 && after >= 1) {
    toast(`Your ${nameOf(inst)} is worn out. It breaks when this fight ends.`, 'warn');
    emit('gear:wear', { uid: inst.uid, wear: after, step: 3 });
  }
  return after;
}

/** Is it safe to break a weapon now? Never during a fight, so never mid-combo, parry or finisher. */
export function safeToBreak() { return !(G.combat && G.combat.inCombat); }

function starterFor(heroId) {
  const sid = HEROES[heroId] && HEROES[heroId].startWeapon;
  if (!sid) return null;
  const owned = G.inv.weapons.find((w) => w.id === sid);
  return owned || grant('weapon:' + sid, 1, 'break', { silent: true });
}

/** Break one worn-out weapon now. Returns { refund, design } or null. Callers check safeToBreak first. */
export function breakWeapon(uid) {
  const i = G.inv.weapons.findIndex((w) => w.uid === uid);
  if (i < 0) return null;
  const inst = G.inv.weapons[i];
  if (!wears(inst)) return null;
  const name = nameOf(inst), design = inst.design || null;
  G.inv.weapons.splice(i, 1);
  for (const id of HERO_IDS) {
    const h = G.party.heroes[id];
    if (h && h.weapon === uid) { const s = starterFor(id); h.weapon = s ? s.uid : 0; }
  }
  const refund = design ? refundOf(design) : [];
  for (const [mat, k] of refund) grant(mat, k, 'break', { silent: true });
  toast(`Your ${name} broke. Half of its materials are back in your bag, and its design is kept at the forge.`, 'warn');
  emit('gear:broke', { uid, id: inst.id, refund, design });
  emit('equip:changed', {});
  emit('inv:changed', {});
  emit('save:request', {});
  return { refund, design };
}

/** Break every worn-out weapon, if the moment is safe. Returns how many broke. */
export function checkBreaks() {
  if (!safeToBreak() || !G.inv) return 0;
  const due = G.inv.weapons.filter((w) => wears(w) && (+w.wear || 0) >= 1).map((w) => w.uid);
  for (const uid of due) breakWeapon(uid);
  return due.length;
}

/** Care for a weapon at a forge or a camp: costs glint, wear back to zero. Returns { ok, why?, cost }. */
export function care(uid) {
  const inst = weaponByUid(uid);
  if (!wears(inst)) return { ok: false, why: 'This weapon does not wear.', cost: 0 };
  const cost = careCost(rarityOf(inst));
  if (!(inst.wear > 0)) return { ok: false, why: 'It is in good shape.', cost: 0 };
  if ((G.inv.glint | 0) < cost) return { ok: false, why: `Caring for it costs ${cost} glint. You have ${G.inv.glint | 0}.`, cost };
  G.inv.glint -= cost;
  inst.wear = 0;
  toast(`Your ${nameOf(inst)} is cared for and good as new.`, 'info');
  emit('gear:cared', { uid, cost });
  emit('inv:changed', {});
  return { ok: true, cost };
}

let installed = false;
/** Hook landed hits and look for safe moments to break. Called from gear.init. */
export function init() {
  if (installed) return;
  installed = true;
  on('hit', (ev) => {
    if (!ev || ev.target !== 'enemy' || ev.blocked || !ev.heroId) return;
    addWear(ev.heroId, 1);
  });
  if (typeof setInterval === 'function' && typeof window !== 'undefined') setInterval(checkBreaks, 1000);
}
