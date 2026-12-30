// Stable purchase identifiers shared with the account server and the ride relay.
export const premium = Object.freeze({
  moon_hare: {name:'Moon Hare',colors:['#e2deff','#7066bc']},
  bloom_fox: {name:'Bloom Fox',colors:['#ff9878','#c44164']},
  star_kirin: {name:'Star Kirin',colors:['#72ddd0','#245088']},
});
export const isPremium=id=>typeof id==='string'&&Object.hasOwn(premium,id);
// Temporary access for all players. Keep the receipt price for pending payments.
export const petsFree=true;
export const priceCents=500;
