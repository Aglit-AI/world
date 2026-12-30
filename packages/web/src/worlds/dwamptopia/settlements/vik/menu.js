// =============================================================================
// World: vik/menu.js
// What Vik cooks himself, and what The Open Secret sells. Plain data: src/worlds/dwamptopia/content/data.js puts the dishes among the items, so that saves, trades
// and the server know them; who.js gives the stock to his shop. Pella's shelf in the village stays hers.
// =============================================================================
const it = (id, name, rarity, icon, desc, price, use) => [id, { id, name, type: 'food', rarity, icon, desc, price, use }];
export const VIK_DISHES = Object.fromEntries([
  it('never_tell_dumplings', 'Never-Tell Dumplings', 2, 'broth', 'Vik will never tell what is inside. (Fennel and brown butter. He told everybody.) DEF +15% for 3 minutes.', 150, { buff: { id: 'food_def', name: 'Well Kept', dur: 180, stats: { defPct: 0.15 } }, target: 'party' }),
  it('big_table_rice', 'Big Table Rice', 2, 'curry', 'Golden rice from one wide pan, meant to be shared. Heals the whole party for 18% HP.', 170, { heal: { frac: 0.18, flat: 90 }, target: 'party' }),
]);
export const VIK_STOCK = [
  { item: 'never_tell_dumplings', price: 150, stock: 4 }, { item: 'big_table_rice', price: 170, stock: 4 }, { item: 'glowcap_skewer', price: 170, stock: 2 },
  { item: 'fen_lotus_tea', price: 170, stock: 2 }, { item: 'emberroot_curry', price: 300, stock: 1 },
];
