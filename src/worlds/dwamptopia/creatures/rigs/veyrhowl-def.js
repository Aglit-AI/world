// Veyrhowl's numbers. Pure data, so that the co-op server (server/) can read the same ones without three.js.
// hpPerAtk: HP is at least this many times the caller's ATK. weakMul: the most its weak spots multiply a blow by.
// topSpeed: metres per second at the height of a leap (the server's limit for its movement).
import { LOOT, dropsOf } from '../../equipment/loot/table.js';

export const BEAST_DEF = {
  id: 'veyrhowl', name: 'Veyrhowl', tag: 'beast', ai: 'external', external: true, element: null, elite: true, hp: 8200, atk: 90, def: 45, poise: 1000,
  speed: 6, turn: 3, radius: 1.7, height: 4.2, aggro: 60, leash: 120, xp: 900, glint: [200, 300], resist: {}, shield: null, attacks: [], drops: dropsOf(LOOT.veyrhowl),
  hpPerAtk: 290, weakMul: 1.9, topSpeed: 45,
};
