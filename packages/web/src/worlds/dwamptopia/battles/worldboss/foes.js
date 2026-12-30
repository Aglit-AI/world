// The great foes a shared world keeps together, as plain data (no three.js: the server reads this file too).
// home: where it lives. hp and level feed enemyStats, as everywhere. back: seconds until it returns after a fall ('day' = one day
// of the island). floor: the share of its health at which the fight is over (the Bell Mother falls silent, she does not die).
import './loot.js';
import { MONSTERS } from '../../creatures/monsters/kinds.js';
import { HEIGHTS_FOES } from '../../creatures/monsters/heights/kinds.js';

export const FOES = {
  wyndlass:      { home: { x: -372, z: 112 }, level: 22, hp: 5300, back: 'day', floor: 0 },
  bellmother:    { home: { x: 30, z: -37 }, level: 24, hp: 2600, back: 300, floor: 0.04 },
  treelliot:     { home: { x: -260, z: 372 }, level: 16, hp: 2700, back: 300, floor: 0 },
  sebowl:        { home: { x: 412, z: -44 }, level: 20, hp: 2800, back: 300, floor: 0 },
  umbral_warden: { home: { x: -570, z: -428 }, level: 14, hp: 5000, back: 60, floor: 0 },
};
for (const id in MONSTERS) {
  const k = MONSTERS[id];
  if (k.big) FOES['mon_' + id] = { home: { x: k.home.x, z: k.home.z }, level: k.danger, hp: k.stats.hp, back: 240, floor: 0 };
}
for (const id in HEIGHTS_FOES) {        // monsters/heights: small ones too, each with its own limits (rule, checked by the referee)
  if (Object.hasOwn(FOES, id)) throw new Error('two foes are called ' + id);
  FOES[id] = HEIGHTS_FOES[id];
}
export const PER_FRIEND = 0.7;        // each further helper adds this share of its health
