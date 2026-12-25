// =============================================================================
// Aglitica: earth/lands.js — the lands of the wide world, as plain data. No three.js, no DOM: browser and server read the same file.
// Metres in the game's own coordinates (+x east, +z south; the first island, Lumenreach, keeps -600..600 exactly as it was).
//   LANDS   which coasts make a land, how far it drifted (dx, dz), its name, whether it is open to sail to yet
//   OPEN    the part of the sea that is clear. Outside it stands the Hem Fog: closed lands stay hidden until they are good (WORLD.md)
//   PLACES  settlements and landmarks: found on foot or by boat, kept in the save as G.world.areas
//   PADS    level ground under them; PATHS trodden earth between them
// =============================================================================
import { plotLands, plotPlaces, plotPaths } from './plots.js';

export const M_PER_DEG = 30;
export const LAT0 = -16.7;                 // this latitude lies on z = 0: Lumenreach sits in the great western gulf
export const LANDS = {
  honeystone: { name: 'Honeystone', coasts: ['africa', 'madagascar'], dx: 1060, dz: 0, open: true, line: 'Gold grass on stone that grew in six-sided steps. The wind plays it.' },
  rainmantle: { name: 'Rainmantle', coasts: ['southam'], dx: -300, dz: 0, open: true, line: 'A land under leaves so broad that the rain arrives a minute late.' },
  windlea: { name: 'Windlea', coasts: ['northam'], dx: -300, dz: -60, open: false },
  cloverholm: { name: 'Cloverholm', coasts: ['eurasia', 'britain', 'japan'], dx: 1060, dz: -90, open: false },
  farsteps: { name: 'The Farsteps', coasts: ['borneo', 'sumatra', 'newguinea', 'newzealand'], dx: 1060, dz: 0, open: false },
  rustwater: { name: 'Rustwater', coasts: ['australia'], dx: 1060, dz: 0, open: false },
  northhem: { name: 'Northhem', coasts: ['greenland'], dx: 200, dz: -90, open: false },
  southhem: { name: 'Southhem', coasts: ['antarctica'], dx: 400, dz: 60, open: false },
  ...plotLands(),
};
export const LAND_IDS = Object.keys(LANDS);
/** The whole map, for the map screen: west, north, east, south. */
export const WORLD_BOX = { x0: -5500, z0: -3150, x1: 6600, z1: 2250 };
// One continuous navigable sea shared by movement, the atlas and the room server.
export const OPEN = [WORLD_BOX];
export const SHORES = [
  ['windlea', -4440, -2460, 'Western grasslands around Kite Hollow.'],
  ['cloverholm', 5120, -2500, 'The high green islands of the northeast.'],
  ['farsteps', 4480, -460, 'Cross the straits between the scattered islands.'],
  ['rustwater', 5120, 180, 'Ochre hills above a copper shoreline.'],
  ['northhem', -840, -2860, 'A dark polar continent of violet cliffs. Two giants guard the midnight court.'],
  ['southhem', 1520, 1820, 'A dark continent of black sand and glowing embers. Two giants walk the ash.'],
].map(([land, x, z, line]) => ({ land, x, z, line }));
export const PORTS = {
  windlea: ['Kite Hollow', 'teal', 'mill'],
  cloverholm: ['Clovercross', 'leafA', 'clock'],
  farsteps: ['Shellbridge', 'paint2', 'beacon'],
  rustwater: ['Copper Kilns', 'comb', 'forge'],
  northhem: ['Nightwatch', 'bark', 'spire'],
  southhem: ['Cinderpost', 'paint', 'brazier'],
};
for (const q of SHORES) Object.assign(LANDS[q.land], { open: true, line: q.line });
/** The Mend: the line of arches down the middle of the world, from the north ice to the south ice. x at a given z. */
export const MEND = { step: 118, half: 46, height: 62, x: (z) => -905 + 74 * Math.sin(z / 610 + 0.6) + 26 * Math.sin(z / 233) };
export const PLACES = [
  { id: 'e_waxwick', kind: 'town', land: 'honeystone', name: 'Waxwick', subtitle: 'Honeystone, the candle harbour', x: 1535, z: -152, r: 46 },
  { id: 'e_comb', kind: 'mark', land: 'honeystone', name: 'The Humming Comb', subtitle: 'Honeystone', x: 1500, z: -342, r: 44 },
  { id: 'e_goldstep', kind: 'wild', land: 'honeystone', name: 'Goldstep', subtitle: 'Honeystone', x: 1740, z: -185, r: 90 },
  { id: 'e_drumleaf', kind: 'town', land: 'rainmantle', name: 'Drumleaf', subtitle: 'Rainmantle, the village under the leaves', x: -1528, z: -204, r: 46 },
  { id: 'e_rainbowl', kind: 'mark', land: 'rainmantle', name: 'The Rain Bowl', subtitle: 'Rainmantle', x: -1812, z: -196, r: 50 },
  { id: 'e_mosswade', kind: 'wild', land: 'rainmantle', name: 'Mosswade', subtitle: 'Rainmantle', x: -1535, z: 10, r: 80 },
  { id: 'e_mend', kind: 'mark', land: '', name: 'The Mend', subtitle: 'Where the two halves of the world were stitched', x: -930, z: -40, r: 150 },
];

PLACES.push(...plotPlaces(), ...SHORES.map(({land,x,z}) => ({
  id: 'port_' + land, land, x, z, kind: 'town', name: PORTS[land][0], subtitle: LANDS[land].name, r: 29,
})));
// A route starts in an open lane of the port, skirts the polar boss arenas and
// ends on its own flat ground. Keep six metres south of the centre clear for travel.
const excursions = {
  windlea: ['Kite Parade', -220, -80, 19, 'west', 'fleecoil', 'meadow_wheat', 'The huge kites mark the hill where Fleecoils graze.'],
  cloverholm: ['The Clover Orrery', 220, -140, 14, 'east', 'plumebuck', 'purple_iris', 'Look for the Plumebucks under the little brass planets.'],
  farsteps: ['Pearl Fan', 80, -100, 15, 'east', 'glimmerfrill', 'fen_lotus', 'A colony of Glimmerfrills guards a pearl taller than a boat.'],
  rustwater: ['Redstone Organ', -140, 100, 18, 'west', 'kilnscale', 'skyiron_ore', 'The Kilnscales bask between the sun-warmed pipes.'],
  northhem: ['Aurora Arch', -100, 100, 16, 'south', 'hushfin', 'frostmint', 'Hushfins nest beneath a frozen ribbon of light.'],
  southhem: ['Crown of Cinders', -160, 160, 13, 'south', 'ringstilt', 'emberroot', 'Ringstilts watch the embers rise from a broken crown.'],
};
export const TRAILS = SHORES.map(({land,x,z}) => {
  const [name, dx, dz, h, exit, animal, gift, subtitle] = excursions[land];
  const south = exit === 'south', sign = exit === 'west' ? -1 : 1;
  const lane = d => south ? [x,z+d] : [x+sign*d,z];
  const path = [lane(south ? 18 : 17), lane(south ? 34 : 32), [x+dx,z+dz]];
  const end = { id: 'trail_'+land, kind: 'mark', land, name, subtitle, x:x+dx, z:z+dz, r:20, gift };
  return { end, h, path, animal, exit };
});
PLACES.push(...TRAILS.map(t => t.end));
export const PLACE = Object.fromEntries(PLACES.map((p) => [p.id, p]));
// The same court, approach and encounter radius are used by the map and both simulators.
export const WOLF_COURT = { x:-674, z:-2950, h:18, r:42, fall:23, wake:52, leave:78 };
export const PADS = [
  WOLF_COURT,
  // Giant courts beyond the port roads. Blend into the sampled local elevation.
  ...[[-936,-2944,15],[4588,-472,10],[-4580,-2400,15],[5120,-2350,11],[4960,140,5],[1580,1960,19]]
    .map(([x,z,h])=>({x,z,h,r:36,fall:20})),
  ...TRAILS.map(({end,h}) => ({ x:end.x, z:end.z, r:15, fall:13, h })),
  ...SHORES.map(({ x, z }) => ({ x, z, r: 23, fall: 15, h: 11 })),
  ...SHORES.filter(q => q.land.endsWith('hem')).flatMap(q => [-64,64].map(dx => ({ x:q.x+dx, z:q.z, r:32, fall:17, h:14 }))),
  { x: 1535, z: -152, r: 34, fall: 22, h: 4.2 },
  { x: 1500, z: -342, r: 17, fall: 20, h: 38 },
  { x: -1528, z: -204, r: 34, fall: 22, h: 9 },
  { x: -1812, z: -196, r: 17, fall: 24, h: 22 },
  // landing moles: ground that reaches into the sea, so a boat has somewhere to stop
  { x: 1530, z: -108, r: 4, fall: 5, h: 1.5 }, { x: 1530, z: -101, r: 4, fall: 5, h: 1.5 }, { x: 1530, z: -94, r: 4.5, fall: 6, h: 1.5 },
  { x: -1497, z: -163, r: 4, fall: 5, h: 1.5 }, { x: -1493, z: -157, r: 4, fall: 5, h: 1.5 }, { x: -1489, z: -151, r: 4.5, fall: 6, h: 1.5 },
];
export const PATHS = [
  ...TRAILS.map(t => t.path),
  ...SHORES.flatMap(({x,z}) => [[[x-17,z],[x+17,z]],[[x,z-16],[x,z+18]]]),
  [[1530, -112], [1534, -132], [1535, -152], [1548, -196], [1560, -250], [1548, -300], [1518, -332]],
  [[1535, -152], [1508, -150], [1476, -146]],
  [[-1498, -166], [-1510, -184], [-1528, -204], [-1552, -232], [-1570, -262]],
  [[-1528, -204], [-1490, -214], [-1450, -222]],
];
PATHS.push(...plotPaths());
