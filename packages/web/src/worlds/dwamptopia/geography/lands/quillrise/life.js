// =============================================================================
// World: earth/quillrise/life.js — who lives on Quillrise: camps, chests and animals. Plain data that imports nothing but
// origin.js, because src/worlds/dwamptopia/content/data.js takes CAMPS and CHESTS from here, so the server spawns, counts and rewards them like every other camp.
// They join the game together with the land itself: two lines in data.js, beside those of earth/camps.js.
// =============================================================================
import { ORIGIN } from './origin.js';

const at = (u, v) => ({ x: ORIGIN.x + u, z: ORIGIN.z + v });
const lair = (id, name, u, v, level, spawns, chest = 'wicker', respawn = 480) => ({ id, name, ...at(u, v), r: 12, level, biome: 'meadow', spawns: spawns.map(([def, count]) => ({ def, count })), respawn, chest, wild: true });
export const QUILL_CAMPS = [
  lair('c_quill_toll', 'Footbridge Toll', 158, 140, 15, [['lillop', 3], ['tottereed', 1]]),
  lair('c_quill_overdue', 'The Overdue Shelf', 414, -160, 17, [['gloomkin_scrapper', 3], ['gloomkin_slinger', 1]], 'gilded'),
  lair('c_quill_row', 'The Quiet Row', 786, 212, 19, [['shellback_bulwark', 1], ['puffcap_popper', 3]]),
  lair('c_quill_north', 'Headwater Watch', 782, -314, 20, [['driftwisp', 3], ['flintpeck', 1]], 'gilded'),
  lair('c_quill_high', 'The Step Above the Wood', 1072, 238, 22, [['lintelgrim', 1], ['driftwisp', 2]], 'gilded', 1200),
];
export const QUILL_CHESTS = [
  ...QUILL_CAMPS.map((c) => ({ id: 'ch_' + c.id, tier: c.chest, x: c.x + 5, z: c.z - 4, biome: c.biome, lock: { camp: c.id } })),
  { id: 'ch_quill_grove', tier: 'gilded', ...at(346, 90), biome: 'meadow', lock: null },      // among the roots of the giants
  { id: 'ch_quill_shore', tier: 'wicker', ...at(110, -306), biome: 'meadow', lock: null },    // the north meadow, where no way goes
  { id: 'ch_quill_wood', tier: 'gilded', ...at(1068, -284), biome: 'meadow', lock: null },    // high in the wood, above the spring
];
/** Ground that trees leave free: [u, v, radius]. */
export const CLEAR = [...QUILL_CAMPS.map((c) => [c.x - ORIGIN.x, c.z - ORIGIN.z, 14]), ...QUILL_CHESTS.map((c) => [c.x - ORIGIN.x, c.z - ORIGIN.z, 3.5])];
/** Animals: they come when somebody is near and leave when nobody looks. A + marks a young one. */
export const HERDS = [
  { ...at(120, -60), r: 16, who: ['fleecoil', 'fleecoil', 'fleecoil+'] },            // the shore meadow
  { ...at(262, 96), r: 10, who: ['glimmerfrill', 'glimmerfrill', 'glimmerfrill+'] }, // where the waters meet
  { ...at(566, -112), r: 13, who: ['quaglet', 'quaglet', 'quaglet', 'quaglet+'] },   // Slow Glade
  { ...at(690, 116), r: 16, who: ['plumebuck', 'plumebuck', 'plumebuck+'] },         // the middle slope
  { ...at(870, -90), r: 12, who: ['tapanda', 'tapanda+'] },                          // the first trees of the hill
  { ...at(1072, 60), r: 14, who: ['ibeleon', 'ibeleon', 'ibeleon+'] },               // under the brow
];
