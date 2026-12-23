// =============================================================================
// craft/wildparts.js - how the forge uses what the forest, highland, badland and snow animals leave (their kinds load after the game
// has started and bring three.js with them, so their names and parts stand here as plain data, for the game and the server).
// Row: name, rarity, slots, element, shape or wrap, tint, word in a weapon's name, who leaves it. craft/check.mjs compares the ids.
// =============================================================================
const P = (name, rarity, slots, elem, look, tint, word, from) => ({ name, rarity, slots, elem, tint, word, from, ...look });
const H = (shape) => ({ shape }), W = (wrap) => ({ wrap });
export const ROAM_PARTS = {
  blush_apple:    P('Blush Apple', 1, ['core', 'finish'], 'bloom', {}, '#e2383f', 'Blush', 'Anguses'),
  star_pip:       P('Star Pip', 3, ['core'], 'bloom', {}, '#ffd86a', 'Starpip', 'Anguses'),
  honey_quill:    P('Honey Quill', 1, ['head', 'grip'], null, { shape: 'fine', wrap: 'bound' }, '#e8b866', 'Honeyquill', 'Quillbrocks'),
  brock_burr:     P('Burrow Star', 3, ['core'], 'lumen', {}, '#5d6a86', 'Burrowstar', 'Quillbrocks'),
  sail_down:      P('Sail Down', 1, ['grip', 'finish'], 'volt', W('corded'), '#e98a4a', 'Saildown', 'Kitemartens'),
  forked_plume:   P('Forked Plume', 3, ['head', 'finish'], 'volt', H('curved'), '#5b3230', 'Forkplume', 'Kitemartens'),
  striped_fluff:  P('Striped Fluff', 1, ['grip'], 'bloom', W('wrapped'), '#96514a', 'Stripe', 'Quaglets'),
  topknot_plume:  P('Topknot Plume', 3, ['core', 'finish'], 'bloom', {}, '#4d6fa8', 'Topknot', 'Quaglets'),
  drift_wool:     P('Drift Wool', 1, ['grip'], 'rime', W('wrapped'), '#7f8fc0', 'Drift', 'Shagtusks'),
  tusk_ring:      P('Tusk Ring', 3, ['head'], 'rime', H('heavy'), '#fff6dc', 'Tusk', 'Shagtusks'),
  digger_claw:    P('Digger\'s Claw', 1, ['head'], null, H('hooked'), '#fff0d4', 'Digger', 'Meermoles'),
  warm_geode:     P('Watch Pebble', 3, ['core'], 'ember', {}, '#a85f3c', 'Watchstone', 'Meermoles'),
  ember_wart:     P('Ember Wart', 1, ['core', 'finish'], 'ember', {}, '#ff9c50', 'Wart', 'Flaptoads'),
  wing_silk:      P('Wing Silk', 3, ['grip', 'finish'], 'ember', W('corded'), '#ff9c50', 'Wingsilk', 'Flaptoads'),
  hump_plate:     P('Hump Plate', 1, ['head', 'finish'], null, H('broad'), '#4f8f95', 'Hump', 'Camadillos'),
  dew_flask:      P('Dew Stone', 3, ['core'], 'tide', {}, '#5fb8d8', 'Dewstone', 'Camadillos'),
  rosette_fur:    P('Rosette Fur', 1, ['grip'], 'rime', W('wrapped'), '#e6e9f5', 'Rosette', 'Marmopards'),
  scarf_ring:     P('Scarf Ring', 3, ['grip', 'finish'], 'rime', W('corded'), '#8d94b5', 'Scarf', 'Marmopards'),
  drum_splinter:  P('Drum Splinter', 1, ['head', 'grip'], null, { shape: 'jagged', wrap: 'bound' }, '#a8744a', 'Drum', 'Tapandas'),
  crest_ember:    P('Crest Ember', 3, ['core', 'finish'], 'ember', {}, '#ff4f4a', 'Crestfire', 'Tapandas'),
  hue_scale:      P('Hue Scale', 1, ['finish'], 'lumen', {}, '#4fb39a', 'Hue', 'Ibeleons'),
  spiral_tip:     P('Spiral Tip', 3, ['head'], 'ember', H('curved'), '#a06a55', 'Spiral', 'Ibeleons'),
  velvet_curl:    P('Velvet Curl', 1, ['grip'], 'rime', W('wrapped'), '#a8705a', 'Velvet', 'Huskibous'),
  team_bell:      P('Trail Antler', 3, ['head'], 'rime', H('crown'), '#a8705a', 'Trailhorn', 'Huskibous'),
  snow_bristle:   P('Snow Bristle', 1, ['grip', 'finish'], 'rime', W('bound'), '#fbfaff', 'Bristle', 'Puffermines'),
  painted_band:   P('Painted Band', 3, ['core', 'finish'], 'rime', {}, '#ff8a3c', 'Paintband', 'Puffermines'),
};
