// =============================================================================
// craft/table.js - every number of wear, repair and refunds, in one place (GEAR.md "Wear, repair and breaking").
// Pure: no game state, no DOM. The game (craft/wear.js) and the server (craft/referee.js) read the same table.
//
// Weapons wear by time spent landing blows, not by the number of blows, so a quick focus lasts as long as a slow glaive:
// each landed blow adds the seconds since the blow before it, at most `gap`; the first blow after a pause adds `first`.
// =============================================================================
export const WEAR = {
  weaponMinutes: [45, 45, 60, 75, 95, 120],     // minutes of steady fighting, by rarity (index 0 unused)
  armourBlows: [140, 190, 250, 310, 370],       // blows taken, by tier; about three a minute when the fighting is steady
  gap: 3, first: 1, pause: 8,                   // seconds
  warn: [0.75, 0.9],                            // two plain warnings
  refund: 0.5,                                  // share of the materials a break gives back
  repair: 0.25,                                 // share of the materials a full repair takes
};
/** Tools: how many uses each lasts, and what it does. A bare hand still picks up ore; a pick gets more out of the vein. */
export const TOOLS = {
  rod_reed:  { id: 'rod_reed',  kind: 'rod',  name: 'Reed Rod',      rarity: 1, uses: 45,  icon: 'float', desc: 'Cracked maskwood, a twist of wheat straw and patience. Lands about 45 fish.', items: [['cracked_mask', 2], ['meadow_wheat', 2]] },
  rod_shell: { id: 'rod_shell', kind: 'rod',  name: 'Shellback Rod', rarity: 3, uses: 120, icon: 'float', desc: 'Bends like a reed and holds like a gate. Lands about 120 fish.', items: [['shell_plate', 2], ['wisp_filament', 2], ['pine_nut', 1]] },
  pick_iron: { id: 'pick_iron', kind: 'pick', name: 'Skyiron Pick',  rarity: 2, uses: 45,  icon: 'anvil', bonus: 1, desc: 'One more ore from every vein, for about 45 veins.', items: [['skyiron_ore', 2], ['cracked_mask', 2]] },
  pick_star: { id: 'pick_star', kind: 'pick', name: 'Starsteel Pick', rarity: 4, uses: 120, icon: 'anvil', bonus: 2, desc: 'Two more ore from every vein, for about 120 veins.', items: [['starsteel_ingot', 2], ['stalker_fang', 2]] },
  axe_wood:  { id: 'axe_wood',  kind: 'axe',  name: 'Plain Axe',     rarity: 1, uses: 60,  icon: 'axe', bite: 1, desc: 'Fells a tree in a third of the blows. Good for about 60 trees.', items: [['wood', 2], ['stick', 2], ['cracked_mask', 1]] },
  axe_iron:  { id: 'axe_iron',  kind: 'axe',  name: 'Skyiron Axe',   rarity: 2, uses: 160, icon: 'axe', bite: 2, desc: 'Fells a tree in a fifth of the blows. Good for about 160 trees.', items: [['skyiron_ore', 3], ['wood', 2], ['stick', 3]] },
};
const at = (list, i) => list[Math.max(0, Math.min(list.length - 1, i | 0))];

/** Seconds of fighting a weapon of this rarity lasts. */
export const weaponLife = (rarity) => at(WEAR.weaponMinutes, Math.max(1, rarity)) * 60;
/** Seconds one landed blow adds, `since` seconds after the last one. */
export const blowSeconds = (since) => (!(since >= 0) || since > WEAR.pause ? WEAR.first : Math.min(WEAR.gap, since));
/** Wear 0..1 after `seconds` more of fighting. */
export const wearAfter = (wear, seconds, rarity) => Math.min(1, Math.max(0, +wear || 0) + seconds / weaponLife(rarity));
/** Wear one blow taken adds to an armour piece of this tier. */
export const armourStep = (tier) => 1 / at(WEAR.armourBlows, tier);

/** What a break gives back: half of the materials. Odd ones are shared out from the end of the list, where the rarest part stands. */
export function refundOf(items) {
  const out = items.map(([id, n]) => [id, Math.floor(n * WEAR.refund)]);
  let left = Math.max(1, Math.floor(items.reduce((a, [, n]) => a + n, 0) * WEAR.refund)) - out.reduce((a, [, n]) => a + n, 0);
  for (let i = items.length - 1; i >= 0 && left > 0; i--) if (out[i][1] < items[i][1] * WEAR.refund) { out[i][1]++; left--; }
  return out.filter(([, n]) => n > 0);
}
/** What a repair takes at this much wear: about a quarter of the materials when worn right through, less when it is not, always at least one. */
export function repairOf(items, wear) {
  if (!(wear > 0) || !items.length) return [];
  const out = items.filter(([, n]) => n > 1).map(([id, n]) => [id, Math.ceil(n * WEAR.repair * Math.min(1, wear) - 0.5)]).filter(([, n]) => n > 0);
  return out.length ? out : [[items.reduce((a, b) => (b[1] > a[1] ? b : a))[0], 1]];
}
/** Plain words for a condition, '' while it is fine. */
export function wearWord(w) {
  if (!(w > 0)) return '';
  if (w >= 1) return 'Worn out. It breaks when this fight ends.';
  if (w >= WEAR.warn[1]) return 'Nearly broken. Repair it soon.';
  if (w >= WEAR.warn[0]) return 'Showing wear.';
  return '';
}
