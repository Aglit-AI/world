// =============================================================================
// gear.js - strength comes from what the player builds (GEAR.md).
//
// There are no hero levels any more. Every weapon, relic and armour piece has a fixed hidden "make";
// the older stat code still reads hero.level / inst.level / skillLv, so syncGear() keeps those
// fields filled from the gear the hero carries. They are mirrors for the old formulas and the
// co-op wire, never shown and never earned.
//
//   weapon make  -> weapon ATK, hero ATK, skill and ultimate strength      (hero.level, skillLv, ultLv)
//   armour make  -> hero HP and DEF                                        (hero.body)
//   relic make   -> its stats, fixed by rarity                             (inst.level)
//
// Danger is fixed per enemy and region and is told in words (dangerWord / dangerFor).
// =============================================================================
import { G, on, emit, weaponByUid, heroStats } from './core.js';
import { HERO_IDS, WEAPONS, RELICS } from './data.js';
import { ARMOR_PIECES, MATS, BEASTS, BEAST_IDS, HUNT_WEAPONS } from './huntdata.js';
import { useHuntTables } from './gearparts.js';
import * as wear from './gearwear.js';
import * as playLoot from './gearloot.js';

useHuntTables({ MATS, BEASTS, BEAST_IDS, HUNT_WEAPONS });   // beast materials become weapon parts (gearparts.js)

/** Make of an ordinary weapon by rarity (index = rarity). */
export const WEAPON_MAKE = [1, 3, 7, 12, 18, 24];
/** Make of a beast weapon by the beast it was forged from. */
export const BEAST_MAKE = { thatchback: 6, cairnram: 9, skulk: 14, kilnback: 18, hushwing: 23, stilter: 26, hollowhart: 30 };
/** Make of a relic by rarity. */
export const RELIC_MAKE = [1, 1, 3, 5, 7, 9];
/** Make of an armour piece by tier at temper 1; each further temper notch adds 1. Tier 0 = the Lampwarden set. */
export const ARMOR_MAKE = { 0: 4, 1: 8, 2: 16, 3: 24, 4: 30 };
export const MAX_MAKE = 30;

/** Hidden make of a weapon id. */
export function weaponMake(id) {
  const w = WEAPONS[id];
  if (!w) return 1;
  if (w.hunt && BEAST_MAKE[w.hunt.beast]) return BEAST_MAKE[w.hunt.beast];
  if (w.make) return w.make;
  return WEAPON_MAKE[w.rarity] || 1;
}
/** Hidden make of a relic id. */
export function relicMake(id) { const r = RELICS[id]; return (r && RELIC_MAKE[r.rarity]) || 1; }
/** Make of one armour piece at a temper notch (1..5). */
export function pieceMake(pieceId, temper) {
  const p = ARMOR_PIECES[pieceId];
  if (!p || !temper) return 1;
  return (ARMOR_MAKE[p.tier] || 1) + Math.max(0, (temper | 0) - 1);
}
/** Skill and ultimate rank (1..6) that a weapon make carries. */
export const skillRank = (make) => Math.max(1, Math.min(6, 1 + Math.floor(((make - 1) * 5) / (MAX_MAKE - 1))));

const SLOTS = ['crest', 'mantle', 'treads'];
/** Armour make of a hero: the average over the three slots, an empty slot counting 1. */
export function bodyMake(heroId) {
  const hunt = G.world && G.world.hunt, armor = hunt && hunt.armor;
  const worn = armor && armor.worn && armor.worn[heroId];
  if (!worn) return 1;
  let sum = 0;
  for (const s of SLOTS) { const id = worn[s]; sum += id ? pieceMake(id, armor.owned && armor.owned[id]) : 1; }
  return Math.max(1, Math.round(sum / SLOTS.length));
}
/** Weapon make of a hero (1 bare-handed). */
export function handMake(heroId) {
  const h = G.party.heroes[heroId], w = h && weaponByUid(h.weapon);
  return w ? weaponMake(w.id) : 1;
}

/** Fill the hidden mirrors from the gear. Cheap; safe to call often. Returns true when anything changed. */
export function syncGear() {
  if (!G.party || !G.inv) return false;
  let changed = false;
  for (const w of G.inv.weapons) { const m = weaponMake(w.id); if (w.level !== m) { w.level = m; changed = true; } }
  for (const r of G.inv.relics) { const m = relicMake(r.id); if (r.level !== m) { r.level = m; changed = true; } }
  for (const id of HERO_IDS) {
    const h = G.party.heroes[id];
    if (!h) continue;
    const hand = handMake(id), body = bodyMake(id), rank = skillRank(hand);
    if (h.level !== hand || h.body !== body || h.skillLv !== rank || h.ultLv !== rank || h.xp) changed = true;
    h.level = hand; h.body = body; h.skillLv = rank; h.ultLv = rank; h.xp = 0;
  }
  return changed;
}

// ---- danger in words ---------------------------------------------------------
const FIXED = [[5, 'Gentle'], [10, 'Steady'], [14, 'Testing'], [19, 'Hard'], [25, 'Fierce'], [Infinity, 'Deadly']];
/** One word for a fixed enemy / region strength. */
export function dangerWord(strength) { for (const [top, w] of FIXED) if (strength <= top) return w; return 'Deadly'; }
/** How a strength compares with the gear the active hero holds now. { word, gap, tone: 'easy'|'fair'|'hard'|'grim' } */
export function dangerFor(strength, heroId) {
  const id = heroId || (G.party.members[G.party.active] || 'sorrel');
  const gap = Math.round(strength - handMake(id));
  if (gap <= -4) return { word: 'Easy for your gear', gap, tone: 'easy' };
  if (gap <= 2) return { word: 'Fair for your gear', gap, tone: 'fair' };
  if (gap <= 6) return { word: 'Hard going with your gear', gap, tone: 'hard' };
  return { word: 'Very dangerous for your gear', gap, tone: 'grim' };
}

// ---- wiring ------------------------------------------------------------------
let installed = false;
function refresh() { if (syncGear()) emit('gear:changed', {}); }
/** Called once at boot (main.js). */
export function init() {
  if (installed) return;
  installed = true;
  wear.init();                 // forged weapons wear with use and break only after a fight (gearwear.js)
  // fishing, wildlife, temples and the world boss give forge materials too (gearloot.js)
  // fish sizes come from the fishing system once it has loaded itself (G.sys.fishing); gear never imports fishing/
  import('./core.js').then((core) => playLoot.init(core, (id) => { const F = G.sys.fishing && G.sys.fishing.FISH_BY_ID, f = F && F[id]; return (f && f.size) || null; })).catch((e) => console.warn('play loot', e));
  // the forge screen (gearforgeui.js) loads only where there is a page to draw on
  if (typeof document !== 'undefined') {
    import('./gearforgeui.js').then((m) => { m.init(); G.sys.forgeUi = m; }).catch((e) => console.warn('forge screen', e));
    import('./gearmoves.js').then((m) => m.init()).catch((e) => console.warn('special moves', e));     // what a forged weapon does in a fight
    import('./gearworn.js').then((m) => m.init()).catch((e) => console.warn('forged weapon models', e));   // ... and how it looks in the hand
  }
  for (const ev of ['equip:changed', 'inv:changed', 'hunt:gear', 'hunt:temper']) on(ev, refresh);
  // a new companion arrives with full health for the gear it carries
  on('hero:unlocked', (e) => { refresh(); const h = e && G.party.heroes[e.heroId]; if (h) h.hp = heroStats(e.heroId).maxHp; });
  on('game:start', () => {
    refresh();
    for (const id of HERO_IDS) { const h = G.party.heroes[id]; if (h && h.unlocked) h.hp = Math.min(h.hp, heroStats(id).maxHp); }
    const note = G.world && G.world.gearNote;
    if (note && typeof note === 'object') {
      // the save keeps the note until the player has read it
      setTimeout(() => import('./gearnote.js').then((m) => m.show(note, () => { delete G.world.gearNote; emit('save:request', {}); })).catch(() => {}), 2500);
    }
  });
  refresh();
}
