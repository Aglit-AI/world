// =============================================================================
// World — home/catalog.js
// What can stand on Lamplea (HOME.md sections 6 and 7): furnishings, house options and ready-made houses.
// Pure data: no three, no DOM, no G. plot.js validates against it, a server may import it.
// Numbers in `type` are saved in players' homes: append only, never reuse or renumber.
// =============================================================================
import { ITEMS, WAYPOINTS, BOSSES } from '../../content/data.js';

// ---------- colours a player can choose ----------
const CLOTH = [['Coral', '#e4766c'], ['Reed green', '#5fa58f'], ['Lilac', '#9a86d6'], ['Barley', '#e6b95a'], ['Cream', '#efdfc2'], ['Slime pink', '#f598bb'], ['Night blue', '#4d5a9c'], ['Leaf', '#86b56c']];
const WOOD = [['Oak', '#a9744f'], ['Honey', '#d19a5b'], ['Plum wood', '#7d5268'], ['Driftwood', '#a99c98'], ['Painted white', '#ece2d2'], ['Painted blue', '#6f8fb4']];
const GLOW = [['Gold', 'gold'], ['Coral', 'coral'], ['Lilac', 'lilac'], ['Skyglass blue', 'sky']];
export const GLOWS = { gold: '#ffdc94', coral: '#ffb09a', lilac: '#d6c4f6', sky: '#a8e4ff', ember: '#ffa45e', waylamp: '#ffe9ae' };
const STONE = [['Pale stone', '#b9b3c1'], ['Warm stone', '#c9a894'], ['Blue slate', '#8390b4']];
const BLOOM = [['Coral flowers', 0], ['Pink flowers', 1], ['Cream flowers', 2]];

/** The groups of the furnishing list, in the order it shows them. */
export const GROUPS_HOME = [['rest', 'Rest'], ['table', 'Table'], ['store', 'Store'], ['light', 'Light'], ['garden', 'Garden'], ['edges', 'Edges'], ['water', 'Water'], ['show', 'Showpieces']];

/**
 * { type, id, name, group, words, r: radius of the solid part (0 = walk through), box: [half x, half z] when it is a box, size: [half x, half z] of what it covers, h: height,
 *   top: height at which small things stand on it, onTop: a small thing, wall: height at which it hangs, wet: may stand in water, flat: lies on the ground,
 *   seat: { h, z } or bed: { h }, light: [height, reach], glow: colour, tints: [[name, value]…], fixed: only the normal size, cosy: slimes like it, run: ends may touch and cross,
 *   cost: { glint, items: [[id, n]…] } or cond: { …, text }: how the pattern is learned. Neither = known from the start }
 */
const E = (type, id, name, group, words, o) => ({ type, id, name, group, words, r: 0, size: [0.5, 0.5], h: 1, tints: null, ...o });
// Field recipes use the same stable inventory IDs as the gather nodes. A replica is decorative.
const wild = (type, item, name, words, radius, h, extra = {}) =>
  E(type, 'wild_' + item, name, 'garden', 'wild replica ' + item.replace(/_/g, ' ') + ' ' + words,
    { fieldCraft: true, size: [radius, radius], h, cost: { glint: 0, items: [[item, 1]] }, ...extra });
const panel = (type, id, name, words, items, tints, extra = {}) =>
  E(type, id, name, 'edges', words, { fieldCraft: true, size: [1, 0.16], box: [1, 0.13], h: 2.4,
    fixed: true, run: true, tints, cost: { glint: 0, items }, ...extra });
const canopy = (type, id, name, words, items, h) =>
  E(type, id, name, 'edges', 'roof shelter canopy ' + words, { fieldCraft: true, size: [1, 1], h, fixed: true, run: true,
    solids: [[-0.91, -0.91, 0.08], [0.91, -0.91, 0.08], [-0.91, 0.91, 0.08], [0.91, 0.91, 0.08]], cost: { glint: 0, items } });
export const ITEMS_HOME = [
  E(1, 'wick_bed', 'Wickwork Bed', 'rest', 'bed sleep basket', { box: [0.62, 1.12], size: [0.66, 1.16], h: 1.0, bed: { h: 0.56 }, tints: CLOTH, fixed: true }),
  E(2, 'jelly_stool', 'Jelly Stool', 'rest', 'stool chair seat slime', { r: 0.26, size: [0.32, 0.32], h: 0.55, seat: { h: 0.46, z: 0 }, tints: [CLOTH[5], CLOTH[1], CLOTH[2], CLOTH[3]], fixed: true, cosy: 1 }),
  E(3, 'slime_cushion', 'Slime Cushion', 'rest', 'cushion pillow floor seat', { size: [0.46, 0.46], h: 0.3, seat: { h: 0.2, z: 0 }, tints: [CLOTH[5], CLOTH[0], CLOTH[1], CLOTH[2], CLOTH[3], CLOTH[4]], fixed: true, cosy: 1 }),
  E(4, 'long_bench', 'Long Bench', 'rest', 'bench seat', { box: [1.15, 0.24], size: [1.2, 0.3], h: 0.6, seat: { h: 0.5, z: 0 }, fixed: true, cosy: 1 }),
  E(5, 'warden_cot', "Warden's Cot", 'rest', 'bed sleep camp field', { box: [0.5, 1.05], size: [0.54, 1.1], h: 0.7, bed: { h: 0.47 }, tints: CLOTH, fixed: true, cost: { glint: 250, items: [['meadow_wheat', 3]] } }),
  E(6, 'star_rug', 'Star-chart Rug', 'rest', 'rug carpet round stars', { size: [1.3, 1.3], h: 0.06, flat: true, tints: [CLOTH[6], CLOTH[2], CLOTH[0], CLOTH[1]], cost: { glint: 300, items: [['wisp_filament', 2]] } }),
  E(7, 'loom_rug', 'Loom-thread Rug', 'rest', 'rug carpet stripes long', { size: [1.5, 0.95], h: 0.06, flat: true, tints: CLOTH, cost: { glint: 200, items: [['meadow_wheat', 4]] } }),
  E(8, 'shell_chair', 'Shellback Chair', 'rest', 'armchair seat turtle', { r: 0.42, size: [0.5, 0.5], h: 1.2, seat: { h: 0.45, z: 0.08 }, tints: CLOTH, fixed: true, cost: { glint: 450, items: [['shell_plate', 2]] } }),
  E(10, 'round_table', 'Round Table', 'table', 'table dining', { r: 0.62, size: [0.72, 0.72], h: 0.8, top: 0.78, tints: WOOD }),
  E(11, 'work_table', 'Work Table', 'table', 'table desk long', { box: [1.36, 0.5], size: [1.42, 0.55], h: 0.82, top: 0.81 }),
  E(12, 'kettle_hearth', 'Kettle Hearth', 'table', 'stove oven kitchen fire cook warm', { box: [0.62, 0.42], size: [0.68, 0.48], h: 2.0, light: [0.45, 2.6], glow: 'ember', tints: STONE }),
  E(13, 'crockery_shelf', 'Crockery Shelf', 'table', 'plates cups kitchen cupboard', { box: [0.62, 0.24], size: [0.66, 0.28], h: 1.85, tints: WOOD }),
  E(14, 'honey_larder', 'Honeycomb Larder', 'table', 'food pantry cupboard bees', { box: [0.56, 0.3], size: [0.6, 0.34], h: 1.7, tints: WOOD, cost: { glint: 400, items: [['honeycomb', 3]] } }),
  E(15, 'tea_tray', 'Tea Tray', 'table', 'tea cups pot small', { size: [0.28, 0.2], h: 0.3, onTop: true, tints: CLOTH, cost: { glint: 150, items: [['fen_lotus', 2]] } }),
  E(16, 'posy_jar', 'Posy Jar', 'table', 'flowers vase small', { size: [0.14, 0.14], h: 0.5, onTop: true, tints: CLOTH }),
  E(17, 'supper_board', 'Supper Board', 'table', 'food bread pear small', { size: [0.3, 0.2], h: 0.2, onTop: true }),
  E(20, 'crate', 'Crate', 'store', 'box wood', { box: [0.42, 0.42], size: [0.45, 0.45], h: 0.88, top: 0.86 }),
  E(21, 'barrel', 'Barrel', 'store', 'cask', { r: 0.36, size: [0.36, 0.36], h: 0.9, top: 0.89 }),
  E(22, 'sack', 'Sack', 'store', 'bag grain', { r: 0.28, size: [0.34, 0.3], h: 0.8 }),
  E(23, 'boot_rack', 'Boot Rack', 'store', 'shoes boots door', { box: [0.5, 0.18], size: [0.54, 0.22], h: 0.55, tints: WOOD }),
  E(24, 'chart_cabinet', 'Chart Cabinet', 'store', 'books maps bookcase shelf', { box: [0.66, 0.24], size: [0.7, 0.28], h: 1.95, tints: WOOD }),
  E(25, 'shard_case', 'Shard Case', 'store', 'glass trophy display', { box: [0.42, 0.32], size: [0.46, 0.36], h: 1.25, tints: WOOD, cond: { shards: 1, text: 'Find a Hollow Shard' } }),
  E(26, 'coffer_shelf', 'Coffer Shelf', 'store', 'chest treasure', { box: [0.52, 0.32], size: [0.56, 0.36], h: 0.8, top: 0.72, tints: WOOD, cond: { chests: 1, text: 'Open a coffer' } }),
  E(30, 'lantern', 'Lantern', 'light', 'dwamp small night glow', { size: [0.16, 0.16], h: 0.5, onTop: true, light: [0.24, 1.9], tints: GLOW }),
  E(31, 'post_lamp', 'Post Dwamp', 'light', 'dwamp street tall night glow', { r: 0.16, size: [0.3, 0.3], h: 2.6, light: [2.05, 3.2], tints: GLOW }),
  E(32, 'moth_jar', 'Dwamp Moth Jar', 'light', 'dwamp insects glass night glow', { size: [0.16, 0.16], h: 0.42, onTop: true, light: [0.2, 1.5], glow: 'waylamp' }),
  E(33, 'window_lamp', 'Skyglass Window Dwamp', 'light', 'wall dwamp hanging night glow', { wall: 1.95, size: [0.2, 0.2], h: 0.6, light: [0, 2.2], glow: 'sky', cost: { glint: 350, items: [['wisp_filament', 2]] } }),
  E(34, 'spore_lantern', 'Puff-spore Lantern', 'light', 'mushroom dwamp night glow', { r: 0.2, size: [0.4, 0.4], h: 1.1, light: [0.85, 2.4], tints: [GLOW[2], GLOW[1], GLOW[3]], cost: { glint: 300, items: [['puff_spore', 3]] } }),
  E(35, 'little_waylamp', 'Little Waydwamp', 'light', 'dwamp tower night glow', { r: 0.42, size: [0.5, 0.5], h: 2.3, light: [1.75, 4], glow: 'waylamp', cond: { lamps: 3, text: 'Light three Waydwamps' } }),
  E(40, 'round_tree', 'Meadow Tree', 'garden', 'tree leaves shade', { cost: { glint: 0, items: [['pine_nut', 1]] }, r: 0.34, size: [0.6, 0.6], h: 5 }),
  E(41, 'pine', 'Pine', 'garden', 'tree fir', { cost: { glint: 0, items: [['pine_nut', 1]] }, r: 0.34, size: [0.6, 0.6], h: 6 }),
  E(42, 'blossom_tree', 'Blossom Tree', 'garden', 'tree pink petals', { cost: { glint: 0, items: [['purple_iris', 1]] }, r: 0.32, size: [0.6, 0.6], h: 4.4 }),
  E(43, 'bush', 'Bush', 'garden', 'shrub green', { cost: { glint: 0, items: [['sunberry', 1]] }, size: [0.7, 0.7], h: 1.0 }),
  E(44, 'bloom_bush', 'Flowering Bush', 'garden', 'shrub flowers', { cost: { glint: 0, items: [['purple_iris', 1]] }, size: [0.7, 0.7], h: 1.0, tints: BLOOM }),
  E(45, 'flower_bed', 'Flower Bed', 'garden', 'flowers box planted', { cost: { glint: 0, items: [['purple_iris', 1]] }, size: [1.0, 0.45], h: 0.5, tints: BLOOM, cosy: 1 }),
  E(46, 'tall_flowers', 'Tall Flowers', 'garden', 'flowers wild', { cost: { glint: 0, items: [['purple_iris', 1]] }, size: [0.4, 0.4], h: 0.9, tints: BLOOM }),
  E(47, 'fern', 'Fern', 'garden', 'plant green', { cost: { glint: 0, items: [['frostmint', 1]] }, size: [0.6, 0.6], h: 0.5 }),
  E(48, 'grass_tuft', 'Grass Tuft', 'garden', 'plant tall grass', { cost: { glint: 0, items: [['meadow_wheat', 1]] }, size: [0.3, 0.3], h: 0.9, wet: true }),
  E(49, 'mushrooms', 'Mushroom Ring', 'garden', 'toadstool', { cost: { glint: 0, items: [['glowcap', 1]] }, size: [0.6, 0.6], h: 0.4 }),
  E(50, 'garden_stones', 'Garden Stones', 'garden', 'rocks boulders', { cost: { glint: 0, items: [['skyiron_ore', 1]] }, r: 0.55, size: [0.8, 0.7], h: 0.9, wet: true }),
  E(51, 'stepping_stones', 'Stepping Stones', 'garden', 'path stones', { cost: { glint: 0, items: [['skyiron_ore', 1]] }, size: [0.5, 1.4], h: 0.1, flat: true, wet: true }),
  E(52, 'kitchen_row', 'Kitchen Row', 'garden', 'vegetables soil crops', { cost: { glint: 0, items: [['meadow_wheat', 1]] }, size: [0.5, 1.5], h: 0.4 }),
  E(53, 'shell_planter', 'Shellback Planter', 'garden', 'pot flowers turtle', { r: 0.42, size: [0.5, 0.5], h: 1.0, tints: BLOOM, cost: { glint: 300, items: [['shell_plate', 1]] } }),
  E(54, 'moth_trellis', 'Mothlight Trellis', 'garden', 'arch climbing plant lights night glow', { size: [1.1, 0.3], h: 2.5, solids: [[-0.95, 0, 0.12], [0.95, 0, 0.12]], light: [2.0, 2.4], glow: 'waylamp', cost: { glint: 450, items: [['wisp_filament', 3]] } }),
  E(55, 'twisted_tree', 'Old Fen Tree', 'garden', 'tree twisted willow', { r: 0.42, size: [0.8, 0.8], h: 6, cost: { glint: 400, items: [['glowcap', 3]] } }),
  E(60, 'wood_fence', 'Wood Fence', 'edges', 'fence rail', { cost: { glint: 0, items: [['pine_nut', 1]] }, box: [1.0, 0.09], size: [1.0, 0.12], h: 0.85, run: true, fixed: true }),
  E(61, 'garden_gate', 'Garden Gate', 'edges', 'gate fence door open', { cost: { glint: 0, items: [['pine_nut', 1]] }, size: [1.0, 0.2], h: 1.3, solids: [[-0.92, 0, 0.12], [0.92, 0, 0.12]], run: true, fixed: true, tints: WOOD }),
  E(62, 'hedge', 'Hedge', 'edges', 'bush wall green', { cost: { glint: 0, items: [['sunberry', 1]] }, box: [1.0, 0.36], size: [1.0, 0.42], h: 1.0, run: true, fixed: true }),
  E(63, 'stone_wall', 'Low Stone Wall', 'edges', 'wall rocks', { cost: { glint: 0, items: [['skyiron_ore', 1]] }, box: [1.0, 0.24], size: [1.0, 0.28], h: 0.8, run: true, fixed: true, tints: STONE }),
  E(64, 'bunting', 'Dwamp Bunting', 'edges', 'flags party string', { size: [2.0, 0.2], h: 2.7, solids: [[-2, 0, 0.1], [2, 0, 0.1]], run: true, fixed: true, cost: { glint: 200, items: [['cracked_mask', 2]] } }),
  E(65, 'banner', 'Meadow Banner', 'edges', 'flag cloth', { r: 0.12, size: [0.4, 0.2], h: 2.7, tints: CLOTH, cost: { glint: 200, items: [['meadow_wheat', 3]] } }),
  E(66, 'snail_post', 'Snail Post', 'edges', 'mail letters box', { r: 0.18, size: [0.3, 0.3], h: 1.3, tints: CLOTH, cost: { glint: 250, items: [['lurker_scale', 1]] } }),
  E(70, 'plank_crossing', 'Plank Crossing', 'water', 'bridge brook planks', { size: [0.8, 2.0], h: 0.6, wet: true, fixed: true, bridge: true, tints: WOOD }),
  E(71, 'reeds', 'Reed Clump', 'water', 'plant pond', { size: [0.4, 0.4], h: 1.4, wet: true }),
  E(72, 'lily_pads', 'Lily Pads', 'water', 'plant pond flower lotus', { size: [0.7, 0.7], h: 0.15, wet: true, floats: true }),
  E(73, 'wellspout', 'Wellspout', 'water', 'fountain bird bath', { r: 0.6, size: [0.7, 0.7], h: 1.3, wet: true, tints: STONE, cost: { glint: 600, items: [['silverfin', 2]] } }),
  E(74, 'skyglass_chime', 'Skyglass Chime', 'water', 'bells wind music', { r: 0.12, size: [0.4, 0.3], h: 2.2, wet: true, cost: { glint: 400, items: [['skyiron_ore', 2]] } }),
  E(80, 'windkite_stand', 'Windkite Stand', 'show', 'kite glider sail', { r: 0.3, size: [0.9, 0.5], h: 2.3, tints: CLOTH, cost: { glint: 300, items: [['wood', 6], ['pine_nut', 4]] } }),
  E(81, 'bell_gate', 'Bell Gate', 'show', 'arch gate bell', { size: [1.7, 0.4], h: 3.3, solids: [[-1.45, 0, 0.2], [1.45, 0, 0.2]], cost: { glint: 400, items: [['wood', 10], ['skyiron_ore', 3]] } }),
  E(82, 'market_stall', 'Market Stall', 'show', 'shop awning', { box: [0.95, 0.5], size: [1.0, 0.6], h: 2.6, tints: [['Coral', 'cloth'], ['Cream', 'clothAlt'], ['Teal', 'roof3'], ['Blue', 'roof']], cost: { glint: 300, items: [['wood', 10], ['cracked_mask', 2]] } }),
  E(83, 'wagon', 'Hay Wagon', 'show', 'cart wheels', { box: [0.95, 1.25], size: [1.0, 1.4], h: 1.5, top: 0.8, cost: { glint: 300, items: [['wood', 8], ['meadow_wheat', 6]] } }),
  E(84, 'bramble_keepsake', "Bramblemaw's Root", 'show', 'boss trophy', { r: 0.4, size: [0.5, 0.5], h: 1.7, cond: { bossDefeated: 'bramblemaw', text: 'Defeat Bramblemaw' } }),
  E(85, 'noctyra_keepsake', "Noctyra's Ember", 'show', 'boss trophy star night glow', { r: 0.4, size: [0.5, 0.5], h: 1.9, light: [1.45, 3], glow: 'lilac', cond: { bossDefeated: 'noctyra', text: 'Defeat Noctyra' } }),
  E(86, 'drowned_bell', 'Drowned Hand-bell', 'show', 'bell bronze lake keepsake willow', { r: 0.3, size: [0.4, 0.4], h: 1.4, cond: { flag: 'bellmother_sung', text: 'Help Mother Hen finish her song' } }),
  wild(100, 'sunberry', 'Sunberry Bush', 'berries berry fruit shrub', 0.66, 0.95),
  wild(101, 'meadow_wheat', 'Meadow Wheat Patch', 'grain wheat crop', 0.4, 1.12),
  wild(102, 'wild_egg', 'Speckled Egg Nest', 'nest eggs bird chicken', 0.42, 0.38),
  wild(103, 'pine_nut', 'Bluepine Sapling', 'tree pine cone nut', 0.46, 1.28),
  wild(104, 'honeycomb', 'Ridge Beehive', 'hive bees honey', 0.55, 1.72, { r: 0.1 }),
  wild(105, 'glowcap', 'Glowcap Cluster', 'mushroom fungus', 0.42, 0.6),
  wild(106, 'fen_lotus', 'Fen Lotus', 'flower water lily pond', 0.56, 0.35, { wet: true, floats: true }),
  wild(107, 'silverfin', 'Silverfin Ripple', 'fish ripple pond water', 0.63, 0.32, { wet: true, floats: true }),
  wild(108, 'emberroot', 'Emberroot Outcrop', 'flame root rock', 0.48, 0.65),
  wild(109, 'ashpepper', 'Ashpepper Bush', 'pepper chilli chili fruit shrub', 0.66, 0.95),
  wild(110, 'frostmint', 'Frostmint Sprig', 'herb ice mint', 0.38, 0.6),
  wild(111, 'snowpear', 'Snowpear Tree', 'fruit pear snow', 0.85, 2.7, { r: 0.25 }),
  wild(112, 'skyiron_ore', 'Skyiron Vein', 'rock crystal ore vein', 0.77, 1.12, { r: 0.57 }),
  wild(113, 'purple_iris', 'Purple Iris', 'flower violet irises', 0.4, 0.99),
  panel(114, 'timber_wall', 'Half-timber Wall', 'wall wood plaster beam', [['wood', 3]], WOOD),
  panel(115, 'mason_wall', 'Coursed Stone Wall', 'wall brick block stone', [['skyiron_ore', 2]], STONE),
  panel(116, 'lattice_wall', 'Lattice Window Wall', 'wall pane glass lattice window', [['wood', 2], ['gleam_dust', 1]], WOOD),
  panel(117, 'gateway_wall', 'Archway Wall', 'wall doorway open gate arch', [['wood', 2], ['skyiron_ore', 1]], STONE,
    { box: null, solids: [[-0.82, 0, 0.18], [0.82, 0, 0.18]] }),
  canopy(118, 'thatch_roof', 'Wheatsheaf Roof', 'thatch straw gable', [['wood', 2], ['meadow_wheat', 3]], 3.2),
  canopy(119, 'tile_roof', 'Blue Tile Roof', 'hipped tile pavilion', [['wood', 2], ['skyiron_ore', 2]], 3.35),
  canopy(120, 'vine_roof', 'Flowering Pergola Roof', 'trellis flat garden vine flowers', [['wood', 3], ['purple_iris', 1]], 2.64),
];
// a renamed item or boss must never lock a pattern: then it is simply known
for (const e of ITEMS_HOME) {
  if (e.cost && !(e.cost.items || []).every(([id]) => ITEMS[id])) delete e.cost;
  if (e.cond && ((e.cond.bossDefeated && !BOSSES[e.cond.bossDefeated]) || (e.cond.lamps && WAYPOINTS.length < e.cond.lamps))) delete e.cond;
  if (e.box) e.r = Math.hypot(e.box[0], e.box[1]); e.solid = !!(e.r || e.solids);
}
const byType = new Map(ITEMS_HOME.map((e) => [e.type, e])), byId = new Map(ITEMS_HOME.map((e) => [e.id, e]));
export const itemByType = (n) => byType.get(n) || null;
export const itemById = (id) => byId.get(id) || null;

// ---------- houses ----------
/** Limits and option counts of a house. A bay is 2 m. */
export const HOUSE = {
  max: 4, bay: 2, w: [2, 5], d: [2, 4], storeys: [1, 2], walls: 4, roofs: 4, floors: 4, papers: 5,
  bays: 'wDWnoa',          // letters allowed in `bays`: wall, Door, Wide window, narrow window, open arch, low rail
  doors: 'Do',             // letters one can walk through
};
export const HOUSE_WORDS = {
  bays: { w: 'Wall', D: 'Door', W: 'Wide window', n: 'Narrow window', o: 'Open arch', a: 'Low rail' },
  walls: [['Lime plaster', '#f0e3cc'], ['Stone footing', '#cfc2b4'], ['Timber lattice', '#a9744f'], ['Fieldstone', '#a8a1b0']],
  roofs: [['Dusk blue', '#5b6ba8'], ['Plum', '#8c5e8a'], ['Pond teal', '#4f949c'], ['Barley', '#cf9a68']],
  floors: [['Pale planks', '#deb47b'], ['Dark planks', '#905442'], ['Flagstones', '#9daebb'], ['Reed matting', '#d3c47c']],
  papers: [['Cream', '#efe2ca'], ['Sage', '#b4cba6'], ['Dawn pink', '#eebfb4'], ['Lilac', '#c5b8e0'], ['Pond blue', '#a4c8d2']],
};
/** Bits of `add`. */
export const EXTRAS = [['porch', 'Porch', 1], ['chimney', 'Chimney', 2], ['dormer', 'Dormer', 4], ['awning', 'Side awning', 8], ['balcony', 'Balcony', 16], ['vines', 'Eave vines', 32], ['lamp', 'Door dwamp', 64], ['shutters', 'Shutters', 128], ['boxes', 'Flower boxes', 256]];
/** Houses to begin with. bays run round the house from its front: front (w), right (d), back (w), left (d). */
export const HOMES = [
  { id: 'lamp_cottage', name: 'Dwamp Cottage', v: { w: 3, d: 2, s: 1, wall: 1, roof: 3, ridge: 0, floor: 0, paper: 0, bays: 'WDW' + 'nw' + 'wWw' + 'wn', add: 2 + 32 + 64 + 128 + 256 } },
  { id: 'long_hall', name: 'Long Hall', v: { w: 5, d: 2, s: 1, wall: 2, roof: 1, ridge: 0, floor: 1, paper: 2, bays: 'nWDWn' + 'wn' + 'wWwWw' + 'nw', add: 1 + 2 + 64 } },
  { id: 'two_storey', name: 'Two-Storey', v: { w: 3, d: 3, s: 2, wall: 0, roof: 2, ridge: 1, floor: 0, paper: 1, bays: 'WDW' + 'wWw' + 'nwn' + 'wWw', add: 2 + 16 + 32 + 64 + 128 } },
  { id: 'stone_den', name: 'Stone Den', v: { w: 2, d: 2, s: 1, wall: 3, roof: 0, ridge: 1, floor: 2, paper: 4, bays: 'Dn' + 'wn' + 'nw' + 'wW', add: 2 + 64 } },
  { id: 'open_barn', name: 'Open Barn', v: { w: 4, d: 3, s: 1, wall: 2, roof: 3, ridge: 0, floor: 3, paper: 0, bays: 'aooa' + 'wnw' + 'wwww' + 'wnw', add: 8 + 64 } },
];
export const LIMITS = { items: 400, large: 60, lights: 24 };
/** Files index.js loads and drives. Each may export init, rebuild, update, colliders, slimeSpot, tending, setLive (HOME.md section 10). */
export const MODULES = ['./house.js', './decor.js', './life.js'];
