// Only predefined titles travel over the wire. An enemy id resolves to the
// same public name in every client, never to text from a save file.
import { ENEMIES, BOSSES } from '../worlds/dwamptopia/content/data.js';

export const titles = new Map([
  ['traveler', { name: 'Traveler', hint: '', effect: 'Cosmetic', stats: {} }],
  ['big_c', { name: 'Hiked the Big C', hint: 'Stand by the gold C on Charter Hill in Berkeley.', effect: '+8% speed · +5 defense', stats: { moveSpd: 0.08, def: 5 } }],
  ['tower_watch', { name: 'Above the Bells', hint: 'Stand on the Campanile observation deck in Berkeley.', effect: '+5% critical chance', stats: { crit: 0.05 } }],
  ['tide', { name: 'He Who Drowned and Was Reborn', hint: 'Run out of breath and return to shore.', effect: '+25% health · −10% attack', stats: { hpPct: 0.25, atkPct: -0.1 } }],
  ['iris', { name: 'The Relentless Florist', hint: 'Gather a purple iris.', effect: '+12 defense · +5% speed', stats: { def: 12, moveSpd: 0.05 } }],
  ['ride', { name: 'Questionable Transportation', hint: 'Ride a companion.', effect: '+12% speed · −10% defense', stats: { moveSpd: 0.12, defPct: -0.1 } }],
  ['counter', { name: 'Return to Sender', hint: 'Land a perfect counter.', effect: '+8% critical chance · −10% health', stats: { crit: 0.08, hpPct: -0.1 } }],
]);
for (const [id, name, hint] of [
  ['pit_escape','Behind Bars','Get booked after a street pursuit.'],
  ['puma_pages','Field Editor','Finish all three forest stories and return to Inés.'],
  ['river_stars','Star Ferryman','Restore the field guide with Inés in Tiputini.'],
  ['trail_race','Trail Blazer','Run all eight trail gates.'],
  ['puma_seeker', 'Jungle Scout', 'Find Raúl and report back to Eva.'],
  ['puma_bird', 'Macaw Detective', 'Identify the macaw with Inés.'],
  ['puma_rhythm', 'Forest Messenger', 'Carry the rhythm from Luz to Nico.'],
  ['ruby_run', 'Ruby Hill Racer', 'Finish the six gates at Ruby Hill.'],
  ['ruby_duel', 'Downhill Rival', 'Beat a Ruby Hill challenge time.'],
  ['northstar_run', 'Nightfall Racer', 'Ski all eight gates at Northstar.'],
  ['northstar_light', 'Lantern Keeper', 'Recover all three of Mira’s lights.'],
  ['northstar_gold', 'Summit Champion', 'Beat Sol’s time at Northstar.'],
  ['glade_hoops','Free Throw Ace','Sink three of five free throws.'],
  ['glade_roundnet','Rim Runner','Make four contacts in a Spikeball match.'],
  ['glade_volley','Sky Setter','Chain five volleyball touches.'],
  ['glade_ultimate','Disc Runner','Catch three passes in an Ultimate match.'],
  ['glade_tennis','Baseline Ace','Return five consecutive balls.'],
  ['campfire_chef','Campfire Chef','Toast three golden marshmallows in a row.'],
  ['wisp_trail','Wisp Shepherd','Gather five wandering lights.'],
  ['kite_weaver','Wind Weaver','Guide a kite through five rings.'],
  ['pip_pal','Pip’s Pal','Play fetch with Pip five times.'],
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
