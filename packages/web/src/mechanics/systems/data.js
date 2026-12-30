// =============================================================================
// Lumenreach — src/mechanics/systems/data.js
// ALL content of the four connected systems: blocks + signals, engineering,
// timed defence, score plan, and the yard lesson. Pure data: no imports, no DOM,
// no side effects. Contract and meaning of every field: SYSTEMS.md.
// Units: metres, seconds, kilograms. Cell (x,y,z) fills [x,x+1) on each axis.
// Costs are [[itemId, n], ...] with ids from data.js ITEMS or SYS_ITEMS.
// =============================================================================

// -----------------------------------------------------------------------------
// 1. LIMITS AND TUNING
// -----------------------------------------------------------------------------
export const LIMITS = {
  yMin: -16, yMax: 200,            // allowed cell rows
  blocksMax: 3000,                 // placed blocks in the whole world
  signalMax: 400,                  // signal parts in the whole world
  chunk: 16, remeshPerFrame: 2,
  placeReach: 6, stepUp: 0.38,
  tick: 0.1, ticksPerFrameMax: 3,  // signal clock; a late frame drops ticks, it never catches up in a burst
  bodiesMax: 60, partsPerRig: 24, jointsMax: 40, rigsSaved: 6, partsSaved: 48,
  physStep: 1 / 60, substeps: 4, stepsPerFrameMax: 3,
  gravity: 18, linMax: 28, angMax: 14, heroPushMax: 8, heroLoad: 40,
  sleepLin: 0.12, sleepAng: 0.18, sleepT: 0.6,
  hurtSpeed: 4, bodyLeash: 90,     // bodies further than this from the hero freeze where they are
};

// Beasts and blocks: which foes smash placed blocks. Rank: 0 small, 1 elite (or radius >= 0.9), 2 boss or hunted beast.
export const SMASH = { rankFor: { small: 0, elite: 1, boss: 2 }, dropBack: 1, cooldown: 0.35, perHitMax: 6 };

// -----------------------------------------------------------------------------
// 2. MATERIALS (registered into data.js ITEMS by systems/index.js)
// -----------------------------------------------------------------------------
const mat = (id, name, rarity, icon, desc, extra) => Object.assign({ id, name, type: 'material', rarity, icon, desc }, extra || {});
export const SYS_ITEMS = {
  lampwood:      mat('lampwood', 'Lampwood', 1, 'board', 'Fallen boughs from the trees that lean toward Waydwamps. Light, straight, and faintly warm.', { price: 8, sell: 2 }),
  ragstone:      mat('ragstone', 'Ragstone', 1, 'plate', 'Torn-edged grey stone. Half the walls of World are made of it. The other half are made of arguments.', { price: 8, sell: 2 }),
  slip_clay:     mat('slip_clay', 'Slip Clay', 1, 'pot', 'Blue-grey bank clay. It remembers every thumb that ever touched it.', { price: 10, sell: 3 }),
  reed_tuft:     mat('reed_tuft', 'Reed Tuft', 1, 'wheat', 'Tough stems that split into good thread. Itchy in every season.', { price: 6, sell: 2 }),
  bellcopper:    mat('bellcopper', 'Bellcopper', 2, 'ingot', 'A pink ore that hums when lamplight runs through it. Every signal in the Reach travels on this.', { price: 26, sell: 8 }),
  chime_crystal: mat('chime_crystal', 'Chime Crystal', 3, 'gem', 'Grows in the dark and rings when it is moved. Keeps a note for days.', { price: 70, sell: 22 }),
};

// Appended to data.js GATHER (always at the end: node ids are index based).
const ROCKS = 'looseStone', WOOD = 'deadfall';
const gather = (item, biome, count, model, yieldRange, extra) => Object.assign({ item, biome, count, minH: 2, maxH: 200, maxSlope: 0.5, respawn: 240, model, yield: yieldRange }, extra || {});
export const SYS_GATHER = [
  gather('lampwood', 'meadow', 18, WOOD, [3, 5]), gather('lampwood', 'highlands', 16, WOOD, [3, 5]), gather('lampwood', 'marsh', 10, WOOD, [3, 5], { minH: 0.6 }),
  gather('ragstone', 'meadow', 12, ROCKS, [3, 5]), gather('ragstone', 'highlands', 12, ROCKS, [3, 5]), gather('ragstone', 'badlands', 12, ROCKS, [3, 5]), gather('ragstone', 'peak', 8, ROCKS, [3, 5]),
  gather('slip_clay', 'meadow', 10, 'clayBank', [2, 4]), gather('slip_clay', 'marsh', 12, 'clayBank', [3, 5], { minH: 0.6 }),
  gather('reed_tuft', 'meadow', 14, 'fibreTuft', [2, 4]), gather('reed_tuft', 'marsh', 14, 'fibreTuft', [3, 5], { minH: 0.6 }),
  gather('bellcopper', 'badlands', 8, 'copperVein', [2, 3], { respawn: 480 }), gather('bellcopper', 'highlands', 6, 'copperVein', [2, 3], { respawn: 480 }),
  gather('chime_crystal', 'peak', 6, 'crystalBud', [1, 2], { respawn: 700 }), gather('chime_crystal', 'highlands', 4, 'crystalBud', [1, 2], { respawn: 700 }),
];
// Looks of the new nodes; blocks.js builds them with toon.js parts and adds them to world.GATHER_MODELS (hook W1).
export const GATHER_LOOKS = {
  deadfall:   { r: 0.5, h: 0.6, text: 'two crossed boughs, pale cut ends, one tuft of lantern moss', colors: ['#a87848', '#7a5236', '#ffd98a'] },
  looseStone: { r: 0.6, h: 0.7, text: 'three flat stones stacked off-centre, one with a chalk mark', colors: ['#a9a4b8', '#7f7a94', '#e8e2f0'] },
  clayBank:   { r: 0.6, h: 0.4, text: 'a slumped blue-grey mound with a spade cut in it', colors: ['#8fa0b0', '#6f8092', '#c8d4dc'] },
  fibreTuft:  { r: 0.3, h: 0.9, text: 'a leaning sheaf of seven stems, tips tied by nobody', colors: ['#b8c070', '#8a9a50', '#f0e2a0'] },
  copperVein: { r: 0.7, h: 1.0, text: 'dark rock with pink ribbon seams that pulse once every few seconds', colors: ['#6a5a70', '#f08a80', '#ffc0a8'] },
  crystalBud: { r: 0.5, h: 0.9, text: 'a closed bud of four milky blades around a violet core', colors: ['#dfe6ff', '#a89cf0', '#fff6d8'] },
};
export const GATHER_PROMPTS = { deadfall: 'Gather', looseStone: 'Lift', clayBank: 'Dig', fibreTuft: 'Cut', copperVein: 'Mine', crystalBud: 'Pick' };

// -----------------------------------------------------------------------------
// 3. BLOCKS
// -----------------------------------------------------------------------------
// shape: cube | slab | stair | slope | post | rail | screen | door | planter | bench | flat | device
// solid: full | half | ramp | post | thin | door | none   (collision class, SYSTEMS.md §4.2)
// tough: smallest foe rank that smashes it (9 = nobody). sinks: seconds of quarry digging for natural cells.
// look: base colour, shade colour, accent, pattern id (drawn in vertex colour / one shared canvas atlas, never a copied texture)
const block = (id, name, group, shape, solid, tough, look, desc, extra) => Object.assign({ id, name, group, shape, solid, tough, look, desc }, extra || {});
const look = (base, shade, accent, pattern) => ({ base, shade, accent, pattern });
export const BLOCKS = {
  // --- building
  wattle_block:   block('wattle_block', 'Wattle Block', 'build', 'cube', 'full', 1, look('#e6d3a8', '#c4a878', '#9a7a4a', 'weave'), 'Reeds woven round a clay heart. Cheap, cosy, no match for a charge.'),
  lampwood_block: block('lampwood_block', 'Lampwood Block', 'build', 'cube', 'full', 1, look('#c99a62', '#a3764a', '#ffe0a0', 'boards'), 'Three boards and a brass pin on every face.'),
  ragstone_block: block('ragstone_block', 'Ragstone Block', 'build', 'cube', 'full', 2, look('#b4aec6', '#8a849e', '#d8d2e4', 'rubble'), 'Fitted without mortar. Elite foes bounce off it.'),
  glazed_block:   block('glazed_block', 'Glazed Block', 'build', 'cube', 'full', 2, look('#5fb8b0', '#3f8f92', '#fff1d6', 'scallop'), 'Fired clay under a teal glaze, with one cream moon on each side.', { tints: ['#5fb8b0', '#e88a6a', '#8a7ad0', '#f0c05a'] }),
  chimeglass:     block('chimeglass', 'Chimeglass', 'build', 'cube', 'full', 1, look('#cfe8f4', '#a8c8e0', '#ffffff', 'leaded'), 'Leaded glass that lets the lamplight through.', { clear: 0.35 }),
  lampwood_slab:  block('lampwood_slab', 'Lampwood Floor', 'build', 'slab', 'half', 1, look('#c99a62', '#a3764a', '#ffe0a0', 'boards'), 'Half a block high. Floors, shelves, low walls.'),
  lampwood_steps: block('lampwood_steps', 'Lampwood Steps', 'build', 'stair', 'ramp', 1, look('#c99a62', '#a3764a', '#ffe0a0', 'boards'), 'Walk straight up without a hop.'),
  ragstone_steps: block('ragstone_steps', 'Ragstone Steps', 'build', 'stair', 'ramp', 2, look('#b4aec6', '#8a849e', '#d8d2e4', 'rubble'), 'Worn in the middle before anybody has used them.'),
  shingle_slope:  block('shingle_slope', 'Shingle Slope', 'build', 'slope', 'ramp', 1, look('#5a5a86', '#44446a', '#ffcf7a', 'shingle'), 'A roof, or a ramp, or a very short slide.'),
  ragstone_post:  block('ragstone_post', 'Ragstone Post', 'build', 'post', 'post', 2, look('#b4aec6', '#8a849e', '#ffcf7a', 'rubble'), 'Holds things up. Has opinions about it.'),
  rope_rail:      block('rope_rail', 'Rope Rail', 'build', 'rail', 'thin', 0, look('#8a6242', '#6b4a32', '#f3e2ae', 'rope'), 'Two pegs and a rope. Keeps toddlers in and Gloomkin mildly annoyed.'),
  paper_screen:   block('paper_screen', 'Paper Screen', 'build', 'screen', 'thin', 0, look('#fff3da', '#e6d3ae', '#d9603f', 'lattice'), 'A thin wall of oiled paper. Stops pebbles. Once.'),
  planter_box:    block('planter_box', 'Planter Box', 'build', 'planter', 'half', 1, look('#a3764a', '#6b4a32', '#6fbf6a', 'boards'), 'Plant one berry, wheat sheaf or reed; pick more in a while.', { use: 'plant', grows: { sunberry: 3, meadow_wheat: 3, reed_tuft: 3 }, growSec: 300 }),
  tinkers_bench:  block('tinkers_bench', "Tinker's Bench", 'build', 'bench', 'full', 2, look('#8a5a3c', '#6b4430', '#ffc83a', 'boards'), 'Craft blocks, signal parts and machine parts here.', { use: 'bench' }),
  // --- quarry cells (natural; gives = item when dug, sinks = seconds with the pick)
  sod:            block('sod', 'Sod', 'natural', 'cube', 'full', 9, look('#8fc866', '#7a5c44', '#c8e89a', 'turf'), 'Grass on top, worms underneath.', { gives: null, sinks: 0.35 }),
  loam:           block('loam', 'Loam', 'natural', 'cube', 'full', 9, look('#8a6a50', '#6b4f3c', '#a88868', 'crumb'), 'Plain brown earth, doing its best.', { gives: null, sinks: 0.35 }),
  clay_seam:      block('clay_seam', 'Clay Seam', 'natural', 'cube', 'full', 9, look('#93a4b4', '#728496', '#c8d4dc', 'band'), 'A wet blue band in the wall.', { gives: ['slip_clay', 2], sinks: 0.5 }),
  rag_bed:        block('rag_bed', 'Ragstone Bed', 'natural', 'cube', 'full', 9, look('#9a94ae', '#777190', '#bdb6cc', 'rubble'), 'Good stone, if you ask it firmly.', { gives: ['ragstone', 1], sinks: 0.7 }),
  copper_seam:    block('copper_seam', 'Bellcopper Seam', 'natural', 'cube', 'full', 9, look('#7d7490', '#625a78', '#f28a7c', 'ribbon'), 'Pink ribbons in grey rock. Put your ear to it.', { gives: ['bellcopper', 2], sinks: 0.95 }),
  sky_seam:       block('sky_seam', 'Skyiron Seam', 'natural', 'cube', 'full', 9, look('#77748e', '#5c5a74', '#9fc8ff', 'fleck'), 'Dull flecks that ring under the pick.', { gives: ['skyiron_ore', 1], sinks: 1.2 }),
  chime_seam:     block('chime_seam', 'Chime Seam', 'natural', 'cube', 'full', 9, look('#6e6890', '#565076', '#cabcff', 'blade'), 'Crystal blades folded into the stone.', { gives: ['chime_crystal', 1], sinks: 1.4 }),
  heelstone:      block('heelstone', 'Heelstone', 'natural', 'cube', 'full', 9, look('#4a4664', '#393552', '#5e5a7c', 'slab'), 'The island standing on its own foot. It does not dig.', { gives: null, sinks: 0 }),
};

// -----------------------------------------------------------------------------
// 4. SIGNAL PARTS (blocks too: they live in the same grid; `group: 'signal'`)
// -----------------------------------------------------------------------------
// Faces are local: F front (+Z at rot 0), B back, L left, R right, U up, D down. A net joins glowthread and every face that
// touches it. inp: faces read; out: faces driven ('*' = all six). delay in ticks. params: [{key,label,values,def}] cycled with Interact.
const sig = (id, name, role, shape, solid, inp, out, color, desc, extra) =>
  Object.assign({ id, name, group: 'signal', role, shape, solid, tough: 1, inp, out, delay: 1, look: look('#f2e6cc', '#4a4270', color, 'device'), desc, params: [] }, extra || {});
const HUES = [0, 1, 2, 3, 4, 5];
export const CHANNELS = [
  { id: 0, name: 'Marigold', color: '#ffc83a', mark: 'one dot' }, { id: 1, name: 'Rosehip', color: '#ff7f9c', mark: 'two dots' },
  { id: 2, name: 'Duckweed', color: '#6fd08a', mark: 'three dots' }, { id: 3, name: 'Harebell', color: '#8f9cff', mark: 'one bar' },
  { id: 4, name: 'Rainpool', color: '#5fd6e0', mark: 'two bars' }, { id: 5, name: 'Chalk', color: '#fff6e6', mark: 'a ring' },
];
export const SIGNALS = {
  // sources and wire
  everwick:   sig('everwick', 'Everwick', 'source', 'device', 'post', [], ['*'], '#ffc83a', 'A wick that never goes out. Always on.', { delay: 0 }),
  glowthread: sig('glowthread', 'Glowthread', 'wire', 'flat', 'none', ['*'], ['*'], '#ffb86a', 'Carries a signal along the floor and up one step. Joins its four neighbours.', { delay: 0, tough: 9 }),
  // hands and feet
  tugcord:    sig('tugcord', 'Tugcord', 'switch', 'device', 'post', ['*'], ['*'], '#ff7f9c', 'Pull once for on, again for off. Joins the threads beside it only while it is on.', { use: 'toggle', passes: true, delay: 0 }),
  footstone:  sig('footstone', 'Footstone', 'plate', 'flat', 'none', [], ['*'], '#b4aec6', 'On while something stands on it.', { params: [{ key: 'min', label: 'Weight', values: [1, 42, 120], names: ['anyone', 'a loaded drum', 'a beast'], def: 0 }] }),
  // senses
  daywatch:   sig('daywatch', 'Daywatch', 'light', 'device', 'half', [], ['*'], '#fff0a0', 'Opens its petals to the sun and gives a signal while they are open.', { params: [{ key: 'when', label: 'Awake', values: ['day', 'night'], names: ['by day', 'by night'], def: 0 }] }),
  prowlwatch: sig('prowlwatch', 'Prowlwatch', 'beast', 'device', 'post', [], ['*'], '#ff8f5a', 'An owl-eared vane that stiffens when a foe comes near.', { params: [{ key: 'r', label: 'Range', values: [4, 8, 14], names: ['near', 'middling', 'far'], def: 1 }] }),
  // time and thought
  sandglass:  sig('sandglass', 'Sandglass', 'timer', 'device', 'half', ['B'], ['F'], '#f3d9a0', 'Stays on for a while after its input goes on, or beats on its own when told to.', { params: [{ key: 'sec', label: 'Time', values: [0.5, 1, 2, 4, 8], names: ['half a second', 'one second', 'two seconds', 'four seconds', 'eight seconds'], def: 1 }, { key: 'mode', label: 'Habit', values: ['stretch', 'beat'], names: ['stretch the signal', 'keep a beat'], def: 0 }] }),
  both_knot:  sig('both_knot', 'Both-Knot', 'and', 'flat', 'none', ['L', 'R'], ['F'], '#8f9cff', 'On when both sides are on.'),
  either_knot: sig('either_knot', 'Either-Knot', 'or', 'flat', 'none', ['L', 'R', 'B'], ['F'], '#6fd08a', 'On when any side is on.'),
  never_knot: sig('never_knot', 'Never-Knot', 'not', 'flat', 'none', ['B'], ['F'], '#ff7f9c', 'Contrary. On when its back is off.'),
  minding_knot: sig('minding_knot', 'Minding-Knot', 'latch', 'flat', 'none', ['L', 'R'], ['F'], '#cabcff', 'Left ties it on, right unties it. It keeps its mind in between.'),
  // outputs
  hush_door:  sig('hush_door', 'Hush Door', 'door', 'door', 'door', ['*'], [], '#c99a62', 'Two blocks tall. Opens by hand or by signal, without a creak.', { use: 'door', tall: 2 }),
  paper_lamp: sig('paper_lamp', 'Paper Dwamp', 'lamp', 'device', 'post', ['*'], [], '#ffd98a', 'Glows on its own; wire it and it waits to be told.', { light: { color: '#ffd98a', r: 9 } }),
  riser:      sig('riser', 'Riser', 'lift', 'device', 'full', ['*'], [], '#5fd6e0', 'While on, pushes a stone top up to three blocks high with whatever is standing on it.', { reach: 3, speed: 1.6, tough: 2 }),
  flinger:    sig('flinger', 'Flinger', 'launcher', 'device', 'half', ['*'], [], '#ffb03a', 'A sprung tray. Tosses heroes, foes and loose things the way it faces when a signal arrives.', { tossUp: 13, tossOut: 9, coolSec: 0.8 }),
  jabstone:   sig('jabstone', 'Jabstone', 'jab', 'flat', 'none', ['*'], [], '#e8432e', 'Blunt stone thumbs that jab upward when a signal arrives. Foes only.', { mult: 0.9, poise: 14, coolSec: 1.2, r: 1.1 }),
  holdfast:   sig('holdfast', 'Holdfast', 'snare', 'flat', 'none', ['*'], [], '#7be06a', 'Briar loops that catch whatever foe is above them. Big beasts only slow down.', { status: 'rooted', dur: 2.5, coolSec: 8, r: 1.4 }),
  callbell:   sig('callbell', 'Callbell', 'bell', 'device', 'half', ['*'], [], '#ffc83a', 'Rings in a colour while on; every machine part of that colour within 60 metres wakes up.', { range: 60, params: [{ key: 'chan', label: 'Colour', values: HUES, names: CHANNELS.map((c) => c.name), def: 0 }] }),
};

// -----------------------------------------------------------------------------
// 5. MACHINE PARTS
// -----------------------------------------------------------------------------
// size: box [x,y,z] full extents; cyl {r,len,axis}. Forward is local +Z. snaps: [px,py,pz, nx,ny,nz] local point + outward normal.
// joint: how it fastens ('weld' unless stated). power: charge per second while running. chan: listens to a colour (def 0).
const boxSnaps = (x, y, z, ends) => {
  const a = x / 2, b = y / 2, c = z / 2;
  const s = [[0, b, 0, 0, 1, 0], [0, -b, 0, 0, -1, 0], [a, 0, 0, 1, 0, 0], [-a, 0, 0, -1, 0, 0], [0, 0, c, 0, 0, 1], [0, 0, -c, 0, 0, -1]];
  if (ends) for (const k of [-1, 1]) {      // extra points toward both ends, for wheels and struts
    const w = k * (c - 0.5);
    s.push([a, 0, w, 1, 0, 0], [-a, 0, w, -1, 0, 0], [0, b, w, 0, 1, 0], [0, -b, w, 0, -1, 0]);
  }
  return s;
};
const box = (id, name, kind, mass, size, desc, extra) => Object.assign({ id, name, kind, mass, shape: 'box', size, float: 0.5, joint: 'weld', power: 0, snaps: boxSnaps(size[0], size[1], size[2], size[2] >= 2), desc, colors: ['#c99a62', '#a3764a', '#ffe0a0'] }, extra || {});
const cyl = (id, name, kind, mass, r, len, axis, desc, extra) => {
  const n = axis === 'x' ? [1, 0, 0] : axis === 'y' ? [0, 1, 0] : [0, 0, 1], h = len / 2, s = [];
  for (const k of [1, -1]) s.push([n[0] * h * k, n[1] * h * k, n[2] * h * k, n[0] * k, n[1] * k, n[2] * k]);
  const side = axis === 'y' ? [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]] : axis === 'z' ? [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0]] : [[0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const d of side) s.push([d[0] * r, d[1] * r, d[2] * r, d[0], d[1], d[2]]);
  return Object.assign({ id, name, kind, mass, shape: 'cyl', size: { r, len, axis }, float: 0.5, joint: 'weld', power: 0, snaps: s, desc, colors: ['#c99a62', '#a3764a', '#ffe0a0'] }, extra || {});
};
const BRASS = ['#e0a84a', '#a86f2a', '#fff1d6'], PAPER = ['#fff1d6', '#e0c898', '#d9603f'], STONE = ['#b4aec6', '#8a849e', '#d8d2e4'];
const spout = (el, name, color, desc) => box('spout_' + el, name, 'spout', 10, [0.5, 0.5, 0.7], desc, { element: el, power: 6, reach: 5, arc: 0.7, tick: 0.5, mult: 0.35, colors: [color, '#4a4270', '#fff1d6'] });
export const PARTS = {
  // --- plain
  deckboard:   box('deckboard', 'Deckboard', 'plain', 14, [1, 0.2, 2], 'Two metres of plank. Everything starts with one.', { float: 0.75 }),
  longbeam:    box('longbeam', 'Longbeam', 'plain', 16, [0.3, 0.3, 3], 'For reaching across things, or for poking them.', { float: 0.75 }),
  broadpanel:  box('broadpanel', 'Broadpanel', 'plain', 36, [2, 0.2, 3], 'A deck, a wall, a roof or a very blunt shield.', { float: 0.75 }),
  bowlog:      cyl('bowlog', 'Bowlog', 'plain', 40, 0.3, 3, 'z', 'A whole trunk with the bark on. Floats well, rolls better.', { float: 0.9 }),
  caskdrum:    cyl('caskdrum', 'Caskdrum', 'plain', 45, 0.45, 1, 'x', 'Heavy enough to hold down a Footstone.', { float: 0.8 }),
  cratebox:    box('cratebox', 'Cratebox', 'plain', 20, [1, 1, 1], 'Says THIS WAY UP on all six sides.', { float: 0.7 }),
  ballast:     box('ballast', 'Ballast Stone', 'plain', 110, [0.8, 0.8, 0.8], 'Goes down. Keeps other things from going up.', { float: 0, colors: STONE }),
  // --- moving
  barrowwheel: cyl('barrowwheel', 'Barrowwheel', 'wheel', 12, 0.5, 0.3, 'x', 'Turns itself when powered. Steers if it sits ahead of the stool.', { joint: 'axle', power: 1.5, torque: 170, speed: 16, grip: 1.1, colors: BRASS }),
  idlewheel:   cyl('idlewheel', 'Idlewheel', 'wheel', 9, 0.4, 0.25, 'x', 'Rolls when pushed. Otherwise at leisure.', { joint: 'axle', grip: 1.0 }),
  gustbox:     box('gustbox', 'Gustbox', 'fan', 14, [0.8, 0.8, 0.4], 'A caged wind. Pushes its own rig forward and blows light foes back.', { power: 2.5, force: 720, blow: 6, colors: PAPER }),
  skysheet:    box('skysheet', 'Skysheet', 'sail', 12, [4, 0.1, 1.6], 'Waxed sailcloth on a bow frame. Lifts when it is moving.', { float: 0.6, lift: 9.5, drag: 0.35, stall: 0.5, colors: PAPER }),
  corkpod:     box('corkpod', 'Corkpod', 'float', 6, [0.6, 0.5, 1.2], 'Refuses to sink. Has been asked nicely.', { float: 6 }),
  hopcoil:     box('hopcoil', 'Hopcoil', 'spring', 10, [0.7, 0.5, 0.7], 'Squashes flat, then gives it all back at once when called.', { power: 0, burst: 4, impulse: 760, coolSec: 1.2, colors: BRASS }),
  fizzlepot:   cyl('fizzlepot', 'Fizzlepot', 'thruster', 12, 0.3, 0.8, 'z', 'Shakes, hisses, then pushes very hard for five seconds. Needs twenty to brew again.', { power: 0, force: 2300, burnSec: 5, brewSec: 20, colors: ['#e88a6a', '#8a4a4a', '#ffe0a0'] }),
  // --- joining
  elbow_pin:   box('elbow_pin', 'Elbow Pin', 'hinge', 5, [0.4, 0.4, 0.4], 'Lets one side swing around the other, up to a right angle each way.', { joint: 'hinge', axis: [1, 0, 0], limit: 1.57, colors: BRASS }),
  towline:     { id: 'towline', name: 'Towline', kind: 'rope', mass: 0, shape: 'rope', size: { max: 6 }, float: 0, joint: 'rope', power: 0, snaps: [], desc: 'Tie two things together with up to six metres of slack.', colors: ['#f3e2ae', '#8a6242', '#ffc83a'] },
  // --- control and power
  pilot_stool: box('pilot_stool', 'Pilot Stool', 'seat', 10, [0.6, 0.6, 0.6], 'Sit down, lean, go. Holds a little charge of its own.', { store: 40, refill: 4, lean: 190, colors: ['#8a5a3c', '#5a5280', '#ffc83a'] }),
  glowjar:     box('glowjar', 'Glowjar', 'battery', 6, [0.4, 0.4, 0.4], 'A jar of patient lightning. Fills by itself when nothing is running.', { store: 120, refill: 10, colors: ['#fff0a0', '#4a4270', '#ffc83a'] }),
  // --- trouble
  knockpost:   box('knockpost', 'Knockpost', 'ram', 34, [0.5, 0.5, 1.2], 'An iron-shod log. Hits three times as hard as anything else on the cart.', { ram: 3, poise: 2.5, colors: ['#8a5a3c', '#5a5a6e', '#d8d2e4'] }),
  spout_ember: spout('ember', 'Ember Spout', '#ff7a4a', 'Breathes a short tongue of flame.'),
  spout_rime:  spout('rime', 'Rime Spout', '#8fe0ff', 'Breathes a cold that settles on things.'),
  spout_volt:  spout('volt', 'Volt Spout', '#c79cff', 'Spits a crackling fan.'),
  spout_tide:  spout('tide', 'Tide Spout', '#5fa8ff', 'Sprays. Puts out grass fires and tempers.'),
};

// -----------------------------------------------------------------------------
// 6. RECIPES (Tinker's Bench). out: [stockId, n]; blocks, signals and parts all go to the `stock` bag of the save slice.
// -----------------------------------------------------------------------------
// needs: null (known from the start) or a quest flag. hand: true = also craftable without a bench (so nobody is ever stuck).
const make = (out, n, tab, cost, needs, hand) => ({ id: out, out: [out, n], tab, cost, needs: needs || null, hand: !!hand });
export const BENCH_TABS = [{ id: 'build', name: 'Building', icon: 'board' }, { id: 'signal', name: 'Signals', icon: 'lamp' }, { id: 'machine', name: 'Machines', icon: 'gear' }, { id: 'tools', name: 'Tools', icon: 'hand' }];
export const SYS_RECIPES = {};
for (const r of [
  make('wattle_block', 4, 'build', [['reed_tuft', 2], ['slip_clay', 1]]),
  make('lampwood_block', 4, 'build', [['lampwood', 2]], null, true),
  make('ragstone_block', 4, 'build', [['ragstone', 3]], null, true),
  make('glazed_block', 4, 'build', [['slip_clay', 3], ['lamp_oil', 1]]),
  make('chimeglass', 4, 'build', [['slip_clay', 1], ['chime_crystal', 1]]),
  make('lampwood_slab', 6, 'build', [['lampwood', 2]]),
  make('lampwood_steps', 3, 'build', [['lampwood', 2]]),
  make('ragstone_steps', 3, 'build', [['ragstone', 3]]),
  make('shingle_slope', 3, 'build', [['lampwood', 1], ['slip_clay', 1]]),
  make('ragstone_post', 4, 'build', [['ragstone', 2]]),
  make('rope_rail', 6, 'build', [['lampwood', 1], ['reed_tuft', 1]]),
  make('paper_screen', 4, 'build', [['reed_tuft', 2], ['lampwood', 1]]),
  make('planter_box', 1, 'build', [['lampwood', 2], ['slip_clay', 1]]),
  make('tinkers_bench', 1, 'build', [['lampwood', 4], ['ragstone', 2]], null, true),

  make('everwick', 1, 'signal', [['bellcopper', 1], ['lampwood', 1]]),
  make('glowthread', 8, 'signal', [['bellcopper', 1], ['reed_tuft', 1]]),
  make('tugcord', 1, 'signal', [['reed_tuft', 2], ['lampwood', 1]]),
  make('footstone', 1, 'signal', [['ragstone', 2], ['bellcopper', 1]]),
  make('daywatch', 1, 'signal', [['bellcopper', 2], ['slip_clay', 1]], 'sys_done'),
  make('prowlwatch', 1, 'signal', [['bellcopper', 2], ['cracked_mask', 1]], 'sys_done'),
  make('sandglass', 1, 'signal', [['bellcopper', 1], ['slip_clay', 2]], 'sys_door'),
  make('both_knot', 1, 'signal', [['bellcopper', 1], ['reed_tuft', 1]], 'sys_door'),
  make('either_knot', 1, 'signal', [['bellcopper', 1], ['reed_tuft', 1]], 'sys_door'),
  make('never_knot', 1, 'signal', [['bellcopper', 1], ['reed_tuft', 1]], 'sys_door'),
  make('minding_knot', 1, 'signal', [['bellcopper', 2], ['reed_tuft', 1]], 'sys_door'),
  make('hush_door', 1, 'signal', [['lampwood', 3], ['bellcopper', 1]]),
  make('paper_lamp', 2, 'signal', [['reed_tuft', 1], ['lampwood', 1]]),
  make('riser', 1, 'signal', [['ragstone', 4], ['bellcopper', 2]], 'sys_door'),
  make('flinger', 1, 'signal', [['lampwood', 3], ['bellcopper', 2]], 'sys_door'),
  make('jabstone', 1, 'signal', [['ragstone', 3], ['bellcopper', 1]], 'sys_done'),
  make('holdfast', 1, 'signal', [['reed_tuft', 4], ['bellcopper', 1]], 'sys_done'),
  make('callbell', 1, 'signal', [['bellcopper', 3], ['lampwood', 1]], 'sys_shuttle'),

  make('deckboard', 2, 'machine', [['lampwood', 2]], 'sys_shuttle'),
  make('longbeam', 2, 'machine', [['lampwood', 2]], 'sys_shuttle'),
  make('broadpanel', 1, 'machine', [['lampwood', 3]], 'sys_shuttle'),
  make('bowlog', 1, 'machine', [['lampwood', 3]], 'sys_shuttle'),
  make('caskdrum', 1, 'machine', [['lampwood', 2], ['ragstone', 2]], 'sys_shuttle'),
  make('cratebox', 1, 'machine', [['lampwood', 2]], 'sys_shuttle'),
  make('ballast', 1, 'machine', [['ragstone', 4]], 'sys_shuttle'),
  make('idlewheel', 2, 'machine', [['lampwood', 2]], 'sys_shuttle'),
  make('barrowwheel', 2, 'machine', [['lampwood', 2], ['bellcopper', 1]], 'sys_shuttle'),
  make('gustbox', 1, 'machine', [['reed_tuft', 2], ['bellcopper', 2]], 'sys_shuttle'),
  make('skysheet', 1, 'machine', [['reed_tuft', 5], ['lampwood', 2]], 'sys_shuttle'),
  make('corkpod', 2, 'machine', [['lampwood', 1], ['reed_tuft', 1]], 'sys_shuttle'),
  make('hopcoil', 1, 'machine', [['bellcopper', 2], ['ragstone', 1]], 'sys_shuttle'),
  make('fizzlepot', 1, 'machine', [['slip_clay', 2], ['puff_spore', 1], ['lamp_oil', 1]], 'sys_done'),
  make('elbow_pin', 2, 'machine', [['bellcopper', 1]], 'sys_shuttle'),
  make('towline', 2, 'machine', [['reed_tuft', 3]], 'sys_shuttle'),
  make('pilot_stool', 1, 'machine', [['lampwood', 2], ['bellcopper', 1]], 'sys_shuttle'),
  make('glowjar', 1, 'machine', [['slip_clay', 1], ['bellcopper', 1], ['wisp_filament', 1]], 'sys_shuttle'),
  make('knockpost', 1, 'machine', [['lampwood', 3], ['skyiron_ore', 1]], 'sys_done'),
  make('spout_ember', 1, 'machine', [['bellcopper', 2], ['emberroot', 2]], 'sys_done'),
  make('spout_rime', 1, 'machine', [['bellcopper', 2], ['frostmint', 2]], 'sys_done'),
  make('spout_volt', 1, 'machine', [['bellcopper', 2], ['wisp_filament', 2]], 'sys_done'),
  make('spout_tide', 1, 'machine', [['bellcopper', 2], ['silverfin', 1]], 'sys_done'),
]) SYS_RECIPES[r.id] = r;

// Buildable examples: shown on the bench as "Patterns", and the acceptance test of the solver.
// parts: [partId, x, y, z, yaw=0, pitch=0]; neighbours touch at a face. joins: [i, j] index pairs.
export const PATTERNS = {
  market_cart:  { id: 'market_cart', name: 'Market Cart', text: 'Four wheels, a deck and somewhere to sit.', parts: [['broadpanel', 0, 0.6, 0], ['barrowwheel', 1.15, 0.6, 1], ['barrowwheel', -1.15, 0.6, 1], ['barrowwheel', 1.15, 0.6, -1], ['barrowwheel', -1.15, 0.6, -1], ['pilot_stool', 0, 1.0, 0], ['glowjar', 0, 0.9, -1]], joins: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6]], proves: 'drives 60 m on the village flat, steers, stops when you stand up' },
  mere_skiff:   { id: 'mere_skiff', name: 'Mere Skiff', text: 'Two logs and a caged wind.', parts: [['broadpanel', 0, 0.7, 0], ['bowlog', 0.7, 0.3, 0], ['bowlog', -0.7, 0.3, 0], ['gustbox', 0, 1.2, -1.2], ['pilot_stool', 0, 1.1, 0.5], ['glowjar', 0.7, 1.0, -0.2]], joins: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5]], proves: 'floats level with a hero aboard and crosses Mirror Lake' },
  ridge_glider: { id: 'ridge_glider', name: 'Ridge Glider', text: 'Needs a hill, some nerve, or both.', parts: [['skysheet', 0, 1.25, 0], ['pilot_stool', 0, 1.6, 0], ['gustbox', 0, 1.7, -0.6], ['glowjar', 0.7, 1.5, 0]], joins: [[0, 1], [0, 2], [0, 3]], proves: 'glides from a 20 m drop for at least 80 m' },
  porch_lift:   { id: 'porch_lift', name: 'Porch Lift', text: 'Four winds under one floor. Wire a Callbell to it.', parts: [['broadpanel', 0, 0.5, 0], ['gustbox', 0.6, 0.2, 1, 0, -1.5708], ['gustbox', -0.6, 0.2, 1, 0, -1.5708], ['gustbox', 0.6, 0.2, -1, 0, -1.5708], ['gustbox', -0.6, 0.2, -1, 0, -1.5708], ['glowjar', 0, 0.8, 0]], joins: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5]], proves: 'lifts one hero, settles again when the bell stops' },
  gully_bridge: { id: 'gully_bridge', name: 'Gully Bridge', text: 'Nine metres of floor in one piece.', parts: [['broadpanel', 0, 0.1, -3], ['broadpanel', 0, 0.1, 0], ['broadpanel', 0, 0.1, 3]], joins: [[0, 1], [1, 2]], proves: 'spans a 7 m gap with a hero in the middle' },
  tusk_cart:    { id: 'tusk_cart', name: 'Tusk Cart', text: 'For introducing yourself to beasts.', parts: [['broadpanel', 0, 0.6, 0], ['barrowwheel', 1.15, 0.6, 1], ['barrowwheel', -1.15, 0.6, 1], ['barrowwheel', 1.15, 0.6, -1], ['barrowwheel', -1.15, 0.6, -1], ['pilot_stool', 0, 1.0, -0.4], ['knockpost', 0, 0.6, 2.1], ['gustbox', 0, 1.1, -1.2]], joins: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7]], proves: 'a run-up breaks the stance of an elite foe' },
};

// -----------------------------------------------------------------------------
// 7. HAND TOOLS AND UPGRADES
// -----------------------------------------------------------------------------
export const TOOLS = {
  pick:     { id: 'pick', name: 'Pick and Trowel', order: 1, needs: null, icon: 'ore', color: '#c99a62',
    desc: 'Place, turn, take back and dig.', verbs: { primary: 'Place', secondary: 'Take back / dig (hold)', turn: 'Turn', cycle: 'Next block' } },
  shuttle:  { id: 'shuttle', name: 'Wayshuttle', order: 2, needs: 'sys_shuttle', icon: 'hand', color: '#ffc83a',
    desc: "A weaver's shuttle that throws a ribbon of lamplight. Hoist loose things, stitch them, unpick them.",
    look: { ribbon: ['#fff1d6', '#ffc83a', '#5a5280'], width: 0.16, beads: 5, held: 'dashed cream stitches run along the edges of the held thing', join: 'three gold cross-stitches and a knot' },
    verbs: { primary: 'Hoist / Stitch', secondary: 'Let go', turn: 'Turn a step', cycle: 'Nearer / farther', shake: 'Unpick' },
    base: { reach: 12, mass: 150, joins: 16, snapDist: 0.55, holdMin: 2.2, holdMax: 9, turnStep: Math.PI / 4, carry: 7, shakeTurns: 4, shakeSec: 0.8 } },
  backbell: { id: 'backbell', name: 'Backbell', order: 3, needs: 'sys_backbell', icon: 'arrow', color: '#8f9cff',
    desc: 'A cracked hand bell. Ring a thing and it walks back along the way it came; ring again and it hangs in the note; ring a third time and it remembers its hurry.',
    look: { trail: ['#8f9cff', '#fff6e6'], beads: 12, held: 'a slow ring of chalk ticks turning the wrong way' },
    verbs: { primary: 'Ring back / Hang / Loose', secondary: 'Hush', turn: null, cycle: null },
    base: { reach: 16, history: 8, sampleHz: 15, hang: 3, coolSec: 6, speed: 1, foeMult: 1.2 } },
};
export const UPGRADES = {
  long_ribbon:  { id: 'long_ribbon', name: 'Long Ribbon', tool: 'shuttle', text: 'Reach farther.', levels: [{ set: { reach: 16, holdMax: 12 }, cost: [['chime_crystal', 1], ['reed_tuft', 6]] }, { set: { reach: 20, holdMax: 15 }, cost: [['chime_crystal', 3], ['wisp_filament', 3]] }] },
  strong_warp:  { id: 'strong_warp', name: 'Strong Warp', tool: 'shuttle', text: 'Hoist heavier things.', levels: [{ set: { mass: 260 }, cost: [['skyiron_ore', 2], ['reed_tuft', 6]] }, { set: { mass: 420 }, cost: [['starsteel_ingot', 1], ['chime_crystal', 2]] }] },
  deep_basket:  { id: 'deep_basket', name: 'Deep Basket', tool: 'shuttle', text: 'More stitches in one machine.', levels: [{ set: { joins: 23 }, cost: [['bellcopper', 6], ['gleam_dust', 1]] }] },
  long_echo:    { id: 'long_echo', name: 'Long Echo', tool: 'backbell', text: 'Walk farther back.', levels: [{ set: { history: 12 }, cost: [['chime_crystal', 2], ['bellcopper', 4]] }] },
  slow_note:    { id: 'slow_note', name: 'Slow Note', tool: 'backbell', text: 'Hang for longer.', levels: [{ set: { hang: 5 }, cost: [['chime_crystal', 2], ['gleam_dust', 2]] }] },
  quick_hands:  { id: 'quick_hands', name: 'Quick Hands', tool: 'pick', text: 'Dig half again as fast.', levels: [{ set: { digMul: 1.5 }, cost: [['skyiron_ore', 2], ['lampwood', 4]] }, { set: { digMul: 2.2 }, cost: [['starsteel_ingot', 1], ['skyiron_ore', 4]] }] },
};

// -----------------------------------------------------------------------------
// 8. QUARRIES (3 m aligned squares: x and z are multiples of 3, half = 9). Flattened by TERRAIN_ZONES before the terrain is built.
// -----------------------------------------------------------------------------
// h: rim height = top face of the sod layer. floor: lowest cell row is h - depth (always heelstone). strata: [cellId, rows] from the top.
// seams: `blobs` random walks of `size` cells between depth rows from..to (seeded, deterministic).
const TOP = [['sod', 1], ['loam', 1]];
export const QUARRIES = [
  { id: 'q_lark', name: 'Larkfoot Cut', x: 24, z: 222, half: 9, r: 14, fall: 12, h: 15, depth: 9, seed: 4101, strata: [...TOP, ['clay_seam', 1], ['rag_bed', 5], ['heelstone', 1]],
    seams: [{ cell: 'clay_seam', blobs: 4, size: 9, from: 1, to: 4 }, { cell: 'copper_seam', blobs: 9, size: 7, from: 2, to: 7 }, { cell: 'sky_seam', blobs: 3, size: 4, from: 5, to: 7 }] },
  { id: 'q_kettle', name: 'Kettlestone Pit', x: -183, z: 87, half: 9, r: 14, fall: 12, h: 62, depth: 11, seed: 4102, strata: [...TOP, ['rag_bed', 8], ['heelstone', 1]],
    seams: [{ cell: 'copper_seam', blobs: 7, size: 8, from: 2, to: 9 }, { cell: 'sky_seam', blobs: 7, size: 6, from: 4, to: 9 }, { cell: 'chime_seam', blobs: 3, size: 4, from: 7, to: 9 }] },
  { id: 'q_sear', name: 'The Sear Steps', x: 222, z: -12, half: 9, r: 14, fall: 12, h: 50, depth: 11, seed: 4103, strata: [['loam', 2], ['rag_bed', 8], ['heelstone', 1]],
    seams: [{ cell: 'copper_seam', blobs: 12, size: 9, from: 2, to: 9 }, { cell: 'sky_seam', blobs: 5, size: 6, from: 4, to: 9 }] },
  { id: 'q_hush', name: 'Hush Hollow', x: -75, z: -120, half: 9, r: 14, fall: 12, h: 48, depth: 12, seed: 4104, strata: [['loam', 1], ['rag_bed', 10], ['heelstone', 1]],
    seams: [{ cell: 'chime_seam', blobs: 8, size: 6, from: 3, to: 10 }, { cell: 'sky_seam', blobs: 6, size: 6, from: 3, to: 10 }] },
];

// The way out: offered as an interactable that follows the hero while he or she stands in a pit more than `minDeep` below the rim.
export const WINCH = { prompt: 'Whistle', label: 'Call the winch', minDeep: 1.9, liftSec: 1.6 };

// -----------------------------------------------------------------------------
// 9. TIMED DEFENCE
// -----------------------------------------------------------------------------
export const ASSIST = {
  gentle: { id: 'gentle', name: 'Gentle', text: 'Wide timing. A missed parry still softens the blow.', parry: 0.28, perfect: 0.10, dodge: 0.42, whiff: 0.12, soften: 0.5 },
  steady: { id: 'steady', name: 'Steady', text: 'The timing the fights were built around.', parry: 0.15, perfect: 0.06, dodge: 0.32, whiff: 0.30, soften: 1 },
  strict: { id: 'strict', name: 'Strict', text: 'For Wardens who hum while they do it.', parry: 0.11, perfect: 0.045, dodge: 0.24, whiff: 0.42, soften: 1 },
};
export const DEFENCE = {
  assistDefault: 'steady',
  glintLead: 0.42,                 // the glint always starts this long before a real impact; a feint never glints
  parry: { stamina: 0, freeze: 0.07, energy: 4, poise: 16, step: 0.4, guardAfter: 0.12 },
  perfect: { freeze: 0.13, energy: 9, poise: 34, flash: 0.28, backbell: 0.5 },   // backbell: fraction of its cooldown given back
  dodge: { cadenceKeep: true, energy: 2, slow: 0.35, slowSec: 0.25 },             // a dodge inside the glint keeps the Cadence
  cadence: { fadeSec: 7, onHit: 'half', perfectAdds: 2, max: 12 },
  reprise: { openSec: 1.2, iframes: 0.5, reach: 4.2, tiers: [{ at: 3, name: 'Reprise', mult: 3.2, poise: 70 }, { at: 6, name: 'Bright Reprise', mult: 5.0, poise: 120 }, { at: 10, name: 'Grand Reprise', mult: 8.0, poise: 220 }] },
  deflect: { speedMul: 1.4, mult: 1.6 },                                          // parried shots fly back at their owner
  // What each attack kind asks of the player. parry = both answers work, dodge = step through or away, jump = hop it.
  answers: { melee: 'parry', lunge: 'parry', swoop: 'parry', shoot: 'parry', spin: 'parry', beam: 'parry', burrow: 'parry', slam: 'parry', volley: 'parry', lob: 'dodge', explode: 'dodge', rain: 'dodge', pull: 'dodge', ring: 'jump', nova: 'jump', summon: null, shieldUp: null },
  // Colour AND shape differ, so the cue reads without colour. sound: names defence.js synthesises.
  cues: {
    parry: { color: '#ffd98a', shape: 'four-point spark that closes to a dot', sound: 'cueBright' },
    dodge: { color: '#ff7fb0', shape: 'two brackets that slide apart', sound: 'cueLow' },
    jump:  { color: '#5fd6e0', shape: 'a flat bar with an upward tick', sound: 'cueHop' },
  },
};

// Attack strings: openers replace a plain attack `a` of the listed foes (see SYSTEMS.md §6.4).
// beats: { a: attack id, w: seconds from the start of the beat to its impact (lunges: to the start of the dash), tell, feint?, mul? }
// tell: quick | steady | held | false. Rule: real beats w >= 0.45 on the first and >= 0.36 after; the last beat is always real.
const beat = (a, w, tell, mul) => ({ a, w, tell: tell || 'steady', mul: mul || 1 });
const feint = (a, w) => ({ a, w, tell: 'false', feint: true, mul: 0 });
const KIN = ['gloomkin_scrapper', 'cinderkin_scrapper', 'frostkin_scrapper'], SLING = ['gloomkin_slinger', 'cinderkin_slinger', 'frostkin_slinger', 'sporekin_slinger'];
const SHELL = ['shellback_bulwark', 'shellback_ember', 'shellback_rime', 'shellback_volt'], GLASS = ['glasswright_sentinel', 'ashen_sentinel', 'frostbound_sentinel'];
const str = (id, name, foes, chance, minLevel, beats, rest) => ({ id, name, foes, opener: beats[0].a, chance, minLevel, beats, rest });
export const STRINGS = [
  str('kin_pitpat', 'Pit-Pat', KIN, 0.45, 2, [beat('swipe', 0.5), beat('swipe', 0.4, 'quick', 0.8)], 1.0),
  str('kin_fibber', 'The Fibber', KIN, 0.25, 6, [feint('swipe', 0.4), beat('swipe', 0.55, 'steady', 1.1)], 1.1),
  str('sling_shoo', 'Shoo, Shoo', SLING, 0.3, 4, [beat('shove', 0.45), beat('shove', 0.42, 'quick')], 1.0),
  str('lamp_toll', 'Three for the Toll', ['gloomkin_lampbreaker'], 0.5, 1, [beat('sweep', 0.65), beat('sweep', 0.5, 'quick'), beat('overhead', 0.95, 'held', 1.2)], 1.5),
  str('lamp_liar', 'The Long Hoist', ['gloomkin_lampbreaker'], 0.3, 8, [feint('overhead', 0.6), beat('sweep', 0.5, 'quick'), beat('overhead', 0.8, 'held')], 1.5),
  str('shell_knock', 'Knock, Knock', SHELL, 0.45, 3, [beat('bash', 0.75), beat('bash', 0.5, 'quick')], 1.3),
  str('shell_door', 'Who Is There', SHELL, 0.25, 10, [beat('bash', 0.75), feint('bash', 0.45), beat('quake', 0.95, 'held')], 1.6),
  str('wolf_waltz', 'Winter Waltz', ['rimefang_stalker'], 0.5, 6, [beat('bite', 0.48), beat('bite', 0.38, 'quick'), beat('bite', 0.38, 'quick', 1.2)], 1.1),
  str('lurk_snapsnap', 'Snap and a Half', ['mire_lurker'], 0.4, 5, [beat('snap', 0.48), feint('snap', 0.35), beat('snap', 0.42, 'quick', 1.2)], 1.2),
  str('glass_chime', 'Half-Hour Chime', GLASS, 0.5, 8, [beat('cleave', 0.8), beat('cleave', 0.62), beat('pound', 1.05, 'held')], 1.7),
  str('glass_rest', 'The Rest Before the Note', GLASS, 0.35, 14, [beat('cleave', 0.7), feint('cleave', 0.5), beat('cleave', 0.42, 'quick'), beat('pound', 1.2, 'held', 1.2)], 1.9),
  str('maw_supper', 'Second Supper', ['bramblemaw'], 0.5, 1, [beat('chomp', 0.8), beat('chomp', 0.55, 'quick')], 1.4),
  str('maw_grace', 'Saying Grace', ['bramblemaw'], 0.35, 1, [beat('chomp', 0.8), feint('chomp', 0.6), beat('bellyflop', 1.15, 'held')], 1.9),
  str('noc_reel', 'Reel of the Unlit', ['noctyra'], 0.5, 1, [beat('glaive', 0.7), beat('glaive', 0.42, 'quick'), beat('glaive', 0.42, 'quick'), beat('glaive', 0.85, 'held', 1.3)], 1.3),
  str('noc_courtesy', 'False Courtesy', ['noctyra'], 0.35, 1, [beat('glaive', 0.6), feint('glaive', 0.7), beat('glaive', 0.4, 'quick'), beat('glaive', 0.6)], 1.3),
];
// Tempo shapes for the hunt builders: seconds between impacts, no attack ids. A minus sign marks a feint (no glint, no hit).
export const HUNT_RHYTHMS = {
  plod:      { id: 'plod', name: 'Plod', beats: [1.0, 1.0, 1.4], use: 'heavy walkers; teaches the player the beast' },
  gallop:    { id: 'gallop', name: 'Gallop', beats: [0.8, 0.4, 0.4, 0.9], use: 'charging hoof and claw strings' },
  hiccup:    { id: 'hiccup', name: 'Hiccup', beats: [0.8, 0.45, -0.5, 0.45], use: 'a beast that catches itself mid-swing' },
  long_draw: { id: 'long_draw', name: 'Long Draw', beats: [0.7, -0.8, 1.3], use: 'one huge blow after a lie' },
  downpour:  { id: 'downpour', name: 'Downpour', beats: [0.9, 0.38, 0.38, 0.38, 0.38, 1.2], use: 'enraged only; ends in a long rest' },
};
export const SPARRING = { // Nanny Knock, the practice post. Never hurts; plays these in turn, one step up after three clean parries.
  id: 'nanny_knock', name: 'Nanny Knock', prompt: 'Spar', reach: 2.6, look: 'a barrel-bodied post on a spring, two padded arms, a painted grandmother face with one raised eyebrow',
  sets: [{ id: 'one', beats: [1.2] }, { id: 'two', beats: [1.0, 0.8] }, { id: 'three', beats: [0.9, 0.5, 0.9] }, { id: 'fib', beats: [0.9, -0.6, 0.6] }], restSec: 1.4,
};

// -----------------------------------------------------------------------------
// 10. SCORE PLAN (notes are MIDI numbers; durations in beats). The music builder writes the full parts in scoredata.js.
// -----------------------------------------------------------------------------
// Main theme "The Lamp Left Burning", E minor leaning to G, 3/4, sixteen bars. Every bar sums to 3 beats.
export const THEME = {
  id: 'lamp_left_burning', name: 'The Dwamp Left Burning', key: 'Em', meter: [3, 4], bpm: 92,
  cell: [[76, 2], [78, 1], [71, 3]],       // the first two bars: a step up, then a fifth down. Every cue quotes this shape.
  bars: [
    [[76, 2], [78, 1]], [[71, 3]], [[74, 1.5], [72, 0.5], [69, 1]], [[71, 3]],
    [[76, 2], [79, 1]], [[78, 1.5], [74, 0.5], [81, 1]], [[79, 1], [76, 1], [72, 1]], [[74, 2], [71, 1]],
    [[72, 2], [76, 1]], [[81, 3]], [[79, 1.5], [78, 0.5], [74, 1]], [[76, 2], [71, 1]],
    [[72, 1], [74, 1], [69, 1]], [[71, 1.5], [67, 0.5], [66, 1]], [[67, 1], [69, 1], [71, 1]], [[64, 3]],
  ],
  chords: ['C', 'G/B', 'Am7', 'Em', 'C', 'D', 'C', 'G/B', 'Am', 'D/A', 'G', 'Em', 'Am', 'Bm', 'C', 'Em'],
};
// layers: 0 bed, 1 pulse, 2 tune, 3 heat (Cadence 3+), 4 blaze (Cadence 6+ or enraged). cue ids match data.js MUSIC_CUES / biome names.
export const SCORE_CUES = {
  title:     { id: 'title', meter: [3, 4], bpm: 76, key: 'Em', feel: 'rubato piano alone, pad enters at bar 9', theme: 'whole', layers: 3 },
  village:   { id: 'village', meter: [3, 4], bpm: 104, key: 'G', feel: 'light waltz: piano, plucked bass, two-part strings', theme: 'whole, in the major', layers: 3 },
  field:     { id: 'field', meter: [3, 4], bpm: 84, key: 'Em', feel: 'sparse piano phrases with silences of 8 to 20 seconds, strings underneath', theme: 'phrases one at a time', layers: 3 },
  high:      { id: 'high', meter: [6, 8], bpm: 66, key: 'Bm', feel: 'glassy piano high up, choir pad, long breaths; highlands, peak and crown', theme: 'cell in slow notes', layers: 3 },
  low:       { id: 'low', meter: [5, 4], bpm: 80, key: 'C#m', feel: 'low piano ostinato and bowed drone; marsh and badlands', theme: 'cell upside down', layers: 3 },
  skirmish:  { id: 'skirmish', meter: [7, 8], bpm: 138, key: 'Em', feel: 'hand percussion 2+2+3, bass, short strings', theme: 'cell as a bass figure', layers: 5 },
  hunt:      { id: 'hunt', meter: [7, 4], bpm: 126, key: 'Cm', feel: 'big drums 4+3, bass riff, piano stabs, choir on layer 4', theme: 'bars 1 to 8 in broad strings on layer 2', layers: 5 },
  boss:      { id: 'boss', meter: [5, 4], bpm: 144, key: 'Dm', feel: 'driving 3+2, running piano left hand, choir; phase raises the key', theme: 'whole, against the running left hand', layers: 5 },
  resolve:   { id: 'resolve', meter: [3, 4], bpm: 92, key: 'E', feel: 'one bar of silence, then bars 13 to 16 turned to the major', theme: 'last phrase', layers: 1, once: true },
  hush:      { id: 'hush', meter: [3, 4], bpm: 60, key: 'Em', feel: 'single piano line; the party has fallen', theme: 'cell, unfinished', layers: 1, once: true },
};
export const CUE_FOR = { biome: { meadow: 'field', highlands: 'high', peak: 'high', crown: 'high', marsh: 'low', badlands: 'low' }, boss: 'boss', hunt: 'hunt', combat: 'skirmish', village: 'village', title: 'title', victory: 'resolve', dead: 'hush' };

// -----------------------------------------------------------------------------
// 11. THE TINKER'S YARD (east side of Dwampville, ground height 10)
// -----------------------------------------------------------------------------
const cells = (id, list, rot) => list.map((c) => [c[0], c[1], c[2], id, rot || 0]);
const span = (x0, x1, y0, y1, z0, z1, skip) => { const o = []; for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) if (!skip || !skip(x, y, z)) o.push([x, y, z]); return o; };
export const YARD = {
  id: 'yard', name: "The Tinker's Yard", rect: { x0: 20, z0: 308, x1: 32, z1: 320 }, y: 10,
  npc: { x: 21.6, z: 312.4, yaw: -1.57 },
  // fixtures: [x, y, z, id, rot, params?] (params hold value indexes). They belong to the yard: nobody can take or smash them.
  fixtures: [
    ...cells('ragstone_post', [[28, 10, 309], [30, 10, 309], [28, 10, 311], [30, 10, 311], [28, 11, 309], [30, 11, 309], [28, 11, 311], [30, 11, 311]]),
    ...cells('lampwood_block', span(28, 30, 12, 12, 309, 311)),                                                  // the loft, top at 13
    ...cells('wattle_block', span(22, 25, 10, 11, 317, 319, (x, y, z) => (x > 22 && x < 25 && z === 318) || (x === 24 && z === 317))),
    ...cells('lampwood_slab', span(22, 25, 12, 12, 317, 319)),                                                   // the shed roof
    [24, 10, 317, 'hush_door', 2],
    [26, 10, 316, 'everwick', 0],
    [26, 10, 313, 'footstone', 0, { min: 1 }], [27, 10, 313, 'paper_lamp', 0],
    ...cells('ragstone_post', [[20, 10, 308], [20, 11, 308], [20, 12, 308]]),
    ...cells('lampwood_block', span(20, 21, 13, 13, 308, 309)),                                                  // the perch, top at 14
    [20, 10, 311, 'tinkers_bench', 1],
    ...cells('rope_rail', [[25, 10, 308], [26, 10, 308], [27, 10, 308], [28, 10, 308], [29, 10, 308], [30, 10, 308]], 0),
    ...cells('rope_rail', [[31, 10, 309], [31, 10, 310], [31, 10, 311], [31, 10, 312], [31, 10, 315], [31, 10, 316], [31, 10, 317], [31, 10, 318]], 1),
    ...cells('rope_rail', [[27, 10, 319], [28, 10, 319], [29, 10, 319], [30, 10, 319]], 2),
  ],
  // ghost: where the lesson suggests placing something; it unlocks nothing by itself, any arrangement that works is right.
  ghosts: { loft: [[25, 10, 310, 'lampwood_steps', 1], [26, 10, 310, 'lampwood_block', 0], [26, 11, 310, 'lampwood_steps', 1], [27, 10, 310, 'lampwood_block', 0], [27, 11, 310, 'lampwood_block', 0], [27, 12, 310, 'lampwood_steps', 1]],
    door: [[25, 10, 316, 'tugcord', 0], [24, 10, 316, 'glowthread', 0]] },
  // cells nobody may build in: the slab's shaft and the ring round the sparring post [x0, z0, x1, z1]
  noBuild: [[22, 308, 25, 311], [27, 313, 30, 315]],
  // loose bodies: [partId, x, y(bottom), z, yaw]. "Tidy the Yard" puts them back.
  bodies: [['broadpanel', 28.5, 10, 316.5, 1.5708], ['idlewheel', 26.6, 10, 318.2, 0], ['idlewheel', 27.4, 10, 318.4, 0], ['idlewheel', 30.6, 10, 318.2, 0], ['idlewheel', 30.6, 10, 314.4, 0], ['caskdrum', 24.5, 10, 312.6, 0]],
  // the lesson slab: a 3 x 0.6 x 3 stone, 300 kg, that starts level with the perch and sinks when sys_backbell is set
  slab: { x: 23.5, z: 309.5, top: 14, bottom: 10.6, size: [3, 0.6, 3], mass: 300, sinkSec: 4 },
  sparring: { x: 28.6, z: 313.9, yaw: -1.57 },
  shuttleAt: { x: 23.5, y: 10, z: 318.5 },
  tidy: { x: 20.4, z: 316.4, prompt: 'Tidy', label: 'Tidy the Yard' },
  // small heaps outside the west side; same behaviour as gather nodes, short refill
  heaps: [{ id: 'yh_wood', item: 'lampwood', x: 18, z: 310.5, n: 6, model: 'deadfall' }, { id: 'yh_stone', item: 'ragstone', x: 18, z: 316.5, n: 4, model: 'looseStone' }, { id: 'yh_reed', item: 'reed_tuft', x: 17.6, z: 318.8, n: 4, model: 'fibreTuft' }, { id: 'yh_clay', item: 'slip_clay', x: 17.6, z: 308.6, n: 3, model: 'clayBank' }],
  heapRefill: 60,
  // stock handed over once, when the flag first becomes true
  gifts: { sys_loft: [['glowthread', 8], ['tugcord', 1]], sys_done: [['everwick', 1], ['callbell', 1], ['barrowwheel', 4], ['pilot_stool', 1], ['glowjar', 1]] },
};

export const SYS_NPCS = {
  tuppence: {
    id: 'tuppence', name: 'Tuppence Flint', title: 'Sign-painter, Tinker, Daughter', x: 21.6, z: 312.4, yaw: -1.57, showWhen: null,
    model: { height: 1.52, headScale: 1.12, build: 'small', skin: '#d8a078',
      hair: { color: '#e8743a', shade: '#b04a2a', style: 'bob', length: 0.4 }, eyes: { color: '#4a8a6a', style: 'sharp', brow: 'arched' }, mouth: 'smile',
      outfit: { style: 'vest', top: '#5a5280', trim: '#ffc83a', bottom: '#6b4a3a', boots: '#3a3048', gloves: '#fff1d6', accent: '#5fd6e0' }, extras: ['backpack'], weapon: null },
    talk: [{ when: { questDone: 'sq_yard' }, dialogue: 'tup_idle_done' }, { when: { questActive: 'sq_yard' }, dialogue: 'tup_idle_busy' }, { when: null, dialogue: 'tup_idle' }],
    services: [], barks: ['Hold this. No, the other this.', 'It is meant to wobble.', 'Dad hits things. I introduce things to each other.'],
  },
};
export const SYS_DIALOGUES = {
  tup_offer: { lines: [
    ['tuppence', "Warden! You have hands. Two of them! I have been doing this with one hand and a doorstop."],
    ['tuppence', "My best tool is locked in that shed, the latch cord is up in that loft, and I have sold the ladder. Help me and I will teach you everything I know. It takes about ten minutes."],
  ], choices: [{ text: 'Show me where to start.', actions: [['startQuest', 'sq_yard']] }, { text: 'I will come back.' }] },
  tup_bench: { lines: [
    ['tuppence', "That will do nicely. The bench turns heaps into blocks. Make some Steps and a few Lampwood Blocks, then build your way up to the loft."],
    ['tuppence', "There is no wrong staircase. There are only surprising ones."],
  ] },
  tup_door: { lines: [
    ['tuppence', "You have the cord! The little dwamp by the shed is an Everwick. It is always on. The door only wants to hear from it."],
    ['tuppence', "Put the Tugcord beside the wick, run Glowthread to the door, and pull."],
  ] },
  tup_shuttle: { lines: [
    ['tuppence', "The Wayshuttle! It throws a ribbon at things and the ribbon does not mind how heavy they are. Much."],
    ['tuppence', "Hoist the wheels onto that panel and stitch them. Then get the drum onto the Footstone over there. Roll it, carry it, argue with it."],
  ] },
  tup_backbell: { lines: [
    ['tuppence', "Look at that dwamp go. Right. This is the Backbell. It has a crack in it, so it rings a little bit into yesterday."],
    ['tuppence', "That big slab was level with the perch until just now. Stand on it. Ring it. Try to look as if you expected it."],
  ], actions: [['flag', 'sys_backbell']] },
  tup_spar: { lines: [
    ['tuppence', "Last lesson. That is Nanny Knock. I built her because Gloomkin do not hold still for practice."],
    ['tuppence', "Watch for the glint and meet it. Three in a row and she will leave you an opening. If there is no glint, she is fibbing."],
  ] },
  tup_end: { lines: [
    ['tuppence', "You are better at this than I was, and I was very good. Take these. That is most of a cart."],
    ['tuppence', "There is a dig outside the north gate, Larkfoot Cut, with Bellcopper right through it. Build anywhere that is not somebody's doorstep."],
  ], actions: [['flag', 'sys_done']] },
  tup_idle: { lines: [['tuppence', "Mind the paint. And the rope. And that, whatever that is."]] },
  tup_idle_busy: { lines: [['tuppence', "Stuck? Pull the Tidy cord by the fence and everything loose goes back where it started. Except you."]] },
  tup_idle_done: { lines: [['tuppence', "I saw something with six wheels go past this morning. I am so proud."]] },
};

const flag = (id, label, x, z) => ({ type: 'flag', flag: id, label, x, z });
export const SYS_QUESTS = {
  sq_yard: {
    id: 'sq_yard', type: 'side', name: "The Tinker's Yard", giver: 'tuppence', requires: null, offer: 'tup_offer',
    summary: 'Tuppence Flint has locked her best tool in her own shed. She calls this a teaching opportunity.',
    steps: [ // `say` plays when its step is finished (quests.js), so it introduces the NEXT step
      { text: 'Gather from the heaps by the yard fence', say: 'tup_bench', objectives: [{ type: 'collect', item: 'lampwood', count: 4 }, { type: 'collect', item: 'ragstone', count: 2 }] },
      { text: "Craft Lampwood Steps at the Tinker's Bench", objectives: [flag('sys_craft', "Craft at the Tinker's Bench", 20.5, 311.5)] },
      { text: 'Build your way up to the loft', say: 'tup_door', objectives: [flag('sys_loft', 'Stand on the loft', 29.5, 310.5)] },
      { text: 'Bring a signal to the shed door', objectives: [flag('sys_door', 'Open the shed with a signal', 24.5, 316.5)] },
      { text: 'Take the Wayshuttle from the shed', say: 'tup_shuttle', objectives: [flag('sys_shuttle', 'Take the Wayshuttle', 23.5, 318.5)] },
      { text: 'Stitch a cart and weigh down the Footstone', objectives: [flag('sys_cart', 'Stitch two wheels to the panel', 28.5, 316.5), flag('sys_plate', 'Rest the drum on the Footstone', 26.5, 313.5)] },
      { text: 'Show Tuppence the lit dwamp', objectives: [{ type: 'talk', npc: 'tuppence', dialogue: 'tup_backbell' }] },
      { text: 'Ring the slab and ride it back up', say: 'tup_spar', objectives: [flag('sys_ride', 'Reach the perch', 21, 309)] },
      { text: 'Spar with Nanny Knock', objectives: [flag('sys_parry', 'Parry three blows', 28.6, 313.9), flag('sys_reprise', 'Answer with a Reprise', 28.6, 313.9)] },
      { text: 'Tell Tuppence you are finished', objectives: [{ type: 'talk', npc: 'tuppence', dialogue: 'tup_end' }] },
    ],
    rewards: { xp: 300, glint: 300, starseeds: 40, items: [['bellcopper', 8], ['lampwood', 10], ['reed_tuft', 6]] },
  },
};
export const SYS_QUEST_ORDER = ['sq_yard'];

// -----------------------------------------------------------------------------
// 12. TUTORIAL (first ten minutes). `at` = planned minute. done: the flag, item or quest state that ends the step.
// -----------------------------------------------------------------------------
// keys: action names from BINDINGS, shown with the prompt style of the current input device.
export const TUTORIAL = [
  { id: 'hear', at: 0.0, title: 'Tapping from the east', text: 'Somebody is hammering beyond the smithy. Follow the sound.', keys: [], done: { quest: 'sq_yard' }, owner: 'index' },
  { id: 'gather', at: 0.7, title: 'Heaps', text: 'Pick up Lampwood and Ragstone from the heaps by the fence.', keys: ['interact'], done: { item: ['lampwood', 4] }, owner: 'blocks' },
  { id: 'craft', at: 1.3, title: 'The bench', text: "Open the Tinker's Bench and craft Lampwood Steps.", keys: ['interact'], done: { flag: 'sys_craft' }, owner: 'blocks' },
  { id: 'build', at: 2.0, title: 'Build', text: 'Take out the Pick and Trowel. Place blocks up to the loft. Turn a block before you place it.', keys: ['belt', 'primary', 'turn', 'secondary'], done: { flag: 'sys_loft' }, owner: 'blocks' },
  { id: 'signal', at: 3.4, title: 'Signals', text: 'Wick, cord, thread, door. Threads that carry a signal glow.', keys: ['belt', 'primary', 'interact'], done: { flag: 'sys_door' }, owner: 'blocks' },
  { id: 'hoist', at: 4.6, title: 'Hoist', text: 'Aim the Wayshuttle at something loose and hoist it. Bring two things close and stitch where the gold knot shows.', keys: ['belt', 'primary', 'turn', 'cycle'], done: { flag: 'sys_cart' }, owner: 'machines' },
  { id: 'weigh', at: 5.8, title: 'Weigh it down', text: 'The Footstone wants a loaded drum. Shake a held thing loose if the stitch is wrong.', keys: ['primary', 'shake'], done: { flag: 'sys_plate' }, owner: 'machines' },
  { id: 'ride', at: 6.8, title: 'Ring it back', text: 'Stand on the slab, ring the Backbell at it, and step off at the top. Ring again to make it hang.', keys: ['belt', 'primary'], done: { flag: 'sys_ride' }, owner: 'machines' },
  { id: 'parry', at: 7.8, title: 'Meet the glint', text: 'Parry as the spark closes. No glint means no blow.', keys: ['parry', 'dash'], done: { flag: 'sys_parry' }, owner: 'defence' },
  { id: 'reprise', at: 8.8, title: 'Reprise', text: 'Three parries open a Reprise. Attack while the ring is bright.', keys: ['attack'], done: { flag: 'sys_reprise' }, owner: 'defence' },
  { id: 'onward', at: 9.6, title: 'Out of the gate', text: 'Larkfoot Cut lies outside the north gate. Bring the cart.', keys: [], done: { flag: 'sys_done' }, owner: 'index' },
];
export const FLAGS = ['sys_craft', 'sys_loft', 'sys_door', 'sys_shuttle', 'sys_cart', 'sys_plate', 'sys_backbell', 'sys_ride', 'sys_parry', 'sys_reprise', 'sys_done'];

// -----------------------------------------------------------------------------
// 13. INPUT (listened to by systems/input.js; none of these is used by src/mechanics/controls/input.js, except those marked `takes`)
// -----------------------------------------------------------------------------
// takes: existing intents swallowed while a tool is out. `label` strings are what prompts print.
export const BINDINGS = {
  parry:     { id: 'parry', name: 'Parry', key: 'KeyR', mouse: 2, pad: 6, touch: 'parry', label: { key: 'R', mouse: 'RMB', pad: 'LT' }, when: 'no tool out' },
  belt:      { id: 'belt', name: 'Tool belt', key: 'KeyV', mouse: null, pad: 7, touch: 'belt', label: { key: 'V', pad: 'RT' }, when: 'always (tap: hands or last tool; hold: ring)' },
  primary:   { id: 'primary', name: 'Use tool', key: null, mouse: 0, pad: 2, touch: 'attack', label: { mouse: 'LMB', pad: 'X' }, takes: ['attack', 'attackHeld', 'attackReleased'], when: 'tool out' },
  secondary: { id: 'secondary', name: 'Take back', key: 'KeyX', mouse: 2, pad: 6, touch: 'parry', label: { key: 'X', mouse: 'RMB', pad: 'LT' }, takes: ['drop'], when: 'tool out' },
  turn:      { id: 'turn', name: 'Turn', key: 'KeyZ', mouse: null, pad: 10, touch: 'turn', label: { key: 'Z', pad: 'LS' }, takes: ['drop'], when: 'tool out' },
  cycle:     { id: 'cycle', name: 'Next', key: 'KeyH', mouse: 'wheel', pad: 'dpad', touch: 'cycle', label: { key: 'H', mouse: 'Wheel', pad: 'D-pad' }, takes: ['zoom', 'switchTo'], when: 'tool out' },
  shake:     { id: 'shake', name: 'Unpick', key: 'KeyK', mouse: 'shake', pad: 11, touch: 'cycle', label: { key: 'K', mouse: 'Shake', pad: 'RS' }, takes: ['lockOn'], when: 'holding with the Wayshuttle' },
  interact:  { id: 'interact', name: 'Interact', existing: true, label: { key: 'F', pad: 'LB' } },
  attack:    { id: 'attack', name: 'Attack', existing: true, label: { mouse: 'LMB', pad: 'X' } },
  dash:      { id: 'dash', name: 'Dash', existing: true, label: { key: 'Shift', pad: 'B' } },
};

// -----------------------------------------------------------------------------
// 14. SAVE SLICE (G.world.systems; created on first use, so old saves load unchanged)
// -----------------------------------------------------------------------------
export const SAVE_VERSION = 1;
export const freshSave = () => ({
  v: SAVE_VERSION,
  stock: {},            // { blockOrPartId: n }
  upgrades: {},         // { upgradeId: level }
  tool: 'hands', slot: { pick: 'lampwood_block' },
  blocks: {},           // { "cx,cy,cz": packed string }   blocks.js owns the format
  params: {},           // { "x,y,z": { paramKey: index, on?, plant?, at? } }
  dug: {},              // { quarryId: packed string of removed cells }
  rigs: [],             // [{ parts:[[id,x,y,z,qx,qy,qz,qw,chan]], joins:[[i,j,kind]] }]
  gifts: {},            // { flag: true } once handed over
  best: { cadence: 0, perfects: 0 },
});

// Everything the stock bag may hold, in one lookup.
export const PLACEABLE = Object.assign({}, BLOCKS, SIGNALS);
export const STOCKABLE = Object.assign({}, PLACEABLE, PARTS);
