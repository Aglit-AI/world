// =============================================================================
// Aglitica: earth/camps.js — where trouble lives on the far shores. Plain data, pushed into CAMPS and CHESTS by data.js, so the server
// spawns, counts and rewards it like every other camp. No imports: data.js reads this before anything else exists.
// =============================================================================
const lair = (id, name, x, z, level, biome, spawns, chest = 'wicker', respawn = 480) => ({ id, name, x, z, r: 12, level, biome, spawns: spawns.map(([def, count]) => ({ def, count })), respawn, chest, wild: true });
export const EARTH_CAMPS = [
  // Honeystone: gold ground between the towns path and Goldstep
  lair('c_far_roll', 'Goldstep Rollers', 1588, -240, 18, 'badlands', [['quernling', 3]]),
  lair('c_far_shell', 'Six-Sided Shelf', 1796, -179, 19, 'badlands', [['whorlbore', 2], ['ashkite', 2]], 'gilded'),
  lair('c_far_arch', 'The Step That Woke', 1720, -402, 21, 'badlands', [['lintelgrim', 1], ['flintpeck', 2]], 'gilded', 1200),
  // Rainmantle: Mosswade and the wet ground on the way to the Rain Bowl
  lair('c_far_wade', 'Mosswade Hats', -1525, -10, 14, 'marsh', [['lillop', 4], ['tottereed', 1]]),
  lair('c_far_wheeze', 'Under the Late Rain', -1740, -178, 16, 'marsh', [['mirebellow', 2]], 'gilded'),
];
export const EARTH_CHESTS = EARTH_CAMPS.map((c) => ({ id: 'ch_' + c.id, tier: c.chest, x: c.x + 5, z: c.z - 4, biome: c.biome, lock: { camp: c.id } }));
