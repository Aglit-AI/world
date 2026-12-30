// =============================================================================
// World: cafe/menu.js
// What one can order at Seb's Cafe. Plain data: src/worlds/dwamptopia/content/data.js puts it among the items and shops, so that saves and the server know it.
// Small change for small comforts: each is a weaker cousin of a dish that exists, under the same bonus, so nothing adds up.
// =============================================================================
const it = (id, name, icon, desc, price, use) => [id, { id, name, type: 'food', rarity: 1, icon, desc, price, use }];
export const CAFE_ITEMS = Object.fromEntries([
  it('cafe_coffee', 'Bellpress Coffee', 'tea', 'Pressed until the little bell on the machine rings. Stamina costs -8% for 90 seconds.', 30, { buff: { id: 'food_stamina', name: 'Wide Awake', dur: 90, stats: { staminaSave: 0.08 } }, target: 'party' }),
  it('cafe_tea', 'Windowsill Tea', 'tea', 'Mint and clover, dried on the sill behind the counter. Heals one hero for 8% HP.', 20, { heal: { frac: 0.08, flat: 30 }, target: 'hero' }),
  it('cafe_cake', 'Plum Crumb Cake', 'cake', 'A corner piece. They are all corner pieces, because the tin is very small. Heals one hero for 14% HP.', 35, { heal: { frac: 0.14, flat: 50 }, target: 'hero' }),
]);
export const CAFE_SHOP = { id: 'sebs_cafe', name: "Seb's Cafe", keeper: 'cindy', stock: [{ item: 'cafe_coffee', price: 30, stock: 6 }, { item: 'cafe_tea', price: 20, stock: 6 }, { item: 'cafe_cake', price: 35, stock: 4 }] };
