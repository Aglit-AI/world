// The great foes a shared world keeps together, as plain data (no three.js: the server reads this file too).
// home: where it lives. hp and level feed enemyStats, as everywhere. back: seconds until it returns after a fall ('day' = one day
// of the island). floor: the share of its health at which the fight is over (the Bell Mother falls silent, she does not die).
import { MONSTERS } from '../monsters/kinds.js';

export const FOES = {
  wyndlass:      { home: { x: -372, z: 112 }, level: 22, hp: 2300, back: 'day', floor: 0 },
  bellmother:    { home: { x: -192, z: 242 }, level: 24, hp: 2600, back: 'day', floor: 0.04 },
  umbral_warden: { home: { x: -570, z: -428 }, level: 14, hp: 1100, back: 60, floor: 0 },
};
for (const id in MONSTERS) {
  const k = MONSTERS[id];
  if (k.big) FOES['mon_' + id] = { home: { x: k.home.x, z: k.home.z }, level: k.danger, hp: k.stats.hp, back: 240, floor: 0 };
}
export const PER_FRIEND = 0.7;        // each further helper adds this share of its health
