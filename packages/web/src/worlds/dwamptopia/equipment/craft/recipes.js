// =============================================================================
// craft/recipes.js - what everything is made of (GEAR.md "Everything is made"). Pure: tables only, no game state, no DOM.
// Designed weapons cost what gearparts.js says, beast weapons and armour what huntdata.js says, food and potions what
// RECIPES says. This file adds the weapons that are found or sold, the tools, and first designs for a new journey.
//   costOf('weapon', id, design?) -> [[item, n]] | null     the plain materials of a weapon, for making, mending and breaking
// craft/check.mjs proves that every material has a source and a use.
// =============================================================================
import { WEAPONS, HEROES, HERO_IDS, RECIPES } from '../../content/data.js';
import { FORGE_TREE, ARMOR_PIECES } from '../../creatures/huntdata.js';
import { designCost, isForgedId } from '../gearparts.js';
import { TOOLS } from './table.js';
import { SPEAR_COST } from '../spears/rules.js';

/** Weapons with a name of their own. Each takes ordinary parts, and one or two that suit its story. */
export const FOUND = {
  ...SPEAR_COST,
  tollkeepers_cutlass: [['skyiron_ore', 4], ['cracked_mask', 3], ['lamp_oil', 1]],
  coalbiter: [['starsteel_ingot', 2], ['lamp_oil', 4], ['ashpepper', 2]],
  skyglass_saber: [['starsteel_ingot', 3], ['stalker_fang', 3], ['hollow_core', 1], ['insight_scroll', 1]],
  dawnsplitter: [['starsteel_ingot', 4], ['crown_fragment', 1], ['hollow_core', 1], ['insight_scroll', 2]],
  thistlebow: [['skyiron_ore', 3], ['puff_spore', 4], ['pine_nut', 1]],
  frostfern_recurve: [['starsteel_ingot', 2], ['stalker_fang', 3], ['frostmint', 2]],
  hushfall: [['starsteel_ingot', 3], ['wisp_filament', 4], ['hollow_core', 1], ['insight_scroll', 1]],
  aurora_chord: [['starsteel_ingot', 4], ['crown_fragment', 1], ['wisp_filament', 4], ['insight_scroll', 2]],
  pocket_almanac: [['skyiron_ore', 3], ['wisp_filament', 3], ['gleam_dust', 1]],
  stormglass_lens: [['starsteel_ingot', 2], ['shell_plate', 3], ['gleam_dust', 2]],
  gyre_of_small_thunders: [['starsteel_ingot', 3], ['gleam_dust', 4], ['hollow_core', 1], ['insight_scroll', 1]],
  heart_of_the_hollow_star: [['starsteel_ingot', 4], ['crown_fragment', 1], ['hollow_core', 2], ['insight_scroll', 2]],
  hayfork_of_renown: [['skyiron_ore', 4], ['meadow_wheat', 4], ['cracked_mask', 2]],
  briarhook: [['starsteel_ingot', 2], ['puff_spore', 4], ['lurker_scale', 2]],
  mosswarden_halberd: [['starsteel_ingot', 3], ['lurker_scale', 4], ['bramble_heart', 1], ['insight_scroll', 1]],
  evergreen_oath: [['starsteel_ingot', 4], ['crown_fragment', 1], ['bramble_heart', 1], ['insight_scroll', 2]],
};
/** First weapons: ore from any vein and masks from the first Gloomkin camp. */
export const FIRST = ['sword', 'bow', 'focus', 'glaive'].map((type) => ({ type, head: 'skyiron_ore', grip: 'cracked_mask', core: null, finish: null }));

// The one ready-made comfort nobody could make before.
if (!RECIPES.phial_of_dawn) RECIPES.phial_of_dawn = { id: 'phial_of_dawn', result: ['phial_of_dawn', 1], ingredients: [['gleam_dust', 2], ['sunberry', 4], ['honeycomb', 1]], known: true };

const own = (t, id) => (typeof id === 'string' && Object.hasOwn(t, id) ? t[id] : null);
const STARTERS = new Set(HERO_IDS.map((id) => HEROES[id].startWeapon));
/** A hero's plain starting weapon. It never wears, so nobody is ever unarmed. */
export const isStarter = (id) => STARTERS.has(id);

/** Materials of a weapon, or null when it is not one that can be made. */
export function weaponCost(id, design = null) {
  if (isStarter(id)) return null;
  if (isForgedId(id)) { const d = design || (WEAPONS[id] && WEAPONS[id].forged && WEAPONS[id].forged.design); const c = d ? designCost(d) : []; return c.length ? c : null; }
  const node = own(FORGE_TREE, id);
  return node ? node.cost.items : own(FOUND, id);
}
export const armourCost = (id) => { const p = own(ARMOR_PIECES, id); return p ? p.cost.items : null; };
export const toolCost = (id) => { const t = own(TOOLS, id); return t ? t.items : null; };
export function costOf(kind, id, design) { return kind === 'weapon' ? weaponCost(id, design) : kind === 'armour' ? armourCost(id) : kind === 'tool' ? toolCost(id) : null; }
