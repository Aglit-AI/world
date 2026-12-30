// Only predefined titles travel over the wire. An enemy id resolves to the
// same public name in every client, never to text from a save file.
import { ENEMIES, BOSSES } from '../worlds/dwamptopia/content/data.js';

export const titles = new Map([
  ['big_c', { name: 'Hiked the Big C', hint: 'Stand by the gold C on Charter Hill in Berkeley.', effect: '+8% speed · +5 defense', stats: { moveSpd: 0.08, def: 5 } }],
  ['tower_watch', { name: 'Above the Bells', hint: 'Stand on the Campanile observation deck in Berkeley.', effect: '+5% critical chance', stats: { crit: 0.05 } }],
  ['tide', { name: 'He Who Drowned and Was Reborn', hint: 'Run out of breath and return to shore.', effect: '+25% health · −10% attack', stats: { hpPct: 0.25, atkPct: -0.1 } }],
  ['iris', { name: 'The Relentless Florist', hint: 'Gather a purple iris.', effect: '+12 defense · +5% speed', stats: { def: 12, moveSpd: 0.05 } }],
  ['ride', { name: 'Questionable Transportation', hint: 'Ride a companion.', effect: '+12% speed · −10% defense', stats: { moveSpd: 0.12, defPct: -0.1 } }],
  ['counter', { name: 'Return to Sender', hint: 'Land a perfect counter.', effect: '+8% critical chance · −10% health', stats: { crit: 0.08, hpPct: -0.1 } }],
]);
for (const [id, name, hint] of [
  ['moonwalker', 'Moonwalker', 'Land on the Moon.'],
  ['martian', 'Martian', 'Land on Mars.'],
  ['sun_chaser', 'Sun Chaser', 'Reach the Sun.'],
  ['interstellar', 'Interstellar', 'Visit a star beyond the Sun.'],
  ['beyond_milky_way', 'Beyond the Milky Way', 'Visit another galaxy.'],
]) titles.set(id, { name, hint, effect: 'Cosmetic', stats: {} });
export const sweep = { name: 'He Who Slayed … With a Broom', hint: 'Defeat a monster with a broom strike.', effect: '+30 attack · −15% defense', stats: { atk: 30, defPct: -0.15 } };
for (const [id, enemy] of Object.entries({ ...ENEMIES, ...BOSSES })) {
  titles.set('sweep_' + id, { ...sweep, name: 'He Who Slayed ' + enemy.name + ' With a Broom' });
}
