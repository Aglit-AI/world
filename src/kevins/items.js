// kevins/items.js: what a beaten slime leaves behind. Pure data, so data.js can take it.
const it = (id, name, rarity, price, desc) => ({ id, name, type: 'material', rarity, icon: 'bead', desc, price });
export const SLIME_ITEMS = {
  bounce_jelly: it('bounce_jelly', 'Bounce Jelly', 1, 10, 'A wobbling pink drop. Put it down and it is somewhere else when you look again.'),
  green_giggle: it('green_giggle', 'Green Giggle', 3, 70, 'A bright green drop that laughs when nobody is looking. Mostly found where a Tong has been.'),
};
export const COMMON = 'bounce_jelly', RARE = 'green_giggle';
