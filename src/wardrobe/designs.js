// =============================================================================
// Aglitica — wardrobe/designs.js
// Three outfits designed by hand, one line per part, in the language of design.js. They set the bar for what Lucas answers, and are shown
// to him as examples of how full a design should be (server/design/). Each starts from a job and a place in our own world.
//   lamplighter   somebody who oils the Waylamps on wet nights: broad brim, oilcloth coat with a lantern-yellow lining, tool panels
//   tidegarden    keeper of the salt gardens under the cliffs: shell collar, layered foam skirt, seaweed ribbons, braids with shells
//   moonbaker     bakes before sunrise: padded jacket like rising dough, striped apron tails, soft cap, crescent rolls on the belt
// =============================================================================
const cloth = (c, d, hemc, pattern = 'plain', hem = 'band', o = {}) => ({ c, d, hemc, pattern, size: 0.4, hem, hemw: 0.4, fold: 0.4, ...o });

export const HAND_MADE = Object.freeze({
  lamplighter: { v: 1, palette: ['#22485a', '#f4b942', '#f7ead0', '#16283a', '#a4573a', '#6fb3b0'],
    hair: { root: 4, tip: 1, base: 'short', len: 0.45, volume: 0.6, wave: 0.6, tufts: [{ kind: 'braid', angle: 62, up: 0.35, len: 0.4, width: 0.2 }] }, eyes: 1,
    body: { cloth: cloth(0, 5, 1, 'rain', 'double', { size: 0.35, hemw: 0.35 }), len: 0.66, ease: 0.5, flare: 0.62, folds: 0, depth: 0, rolls: 0, front: 'double', open: 0.42, edge: 'swallow', cut: 0.35, tiers: 1 },
    sleeves: { cloth: cloth(0, 5, 1, 'plain', 'band', { hemw: 0.6 }), shape: [0.35, 0.3, 0.3, 0.45, 0.75], len: 0.95, drop: 0, rolls: 0 },
    legs: { kind: 'trousers', cloth: cloth(3, 0, 5, 'stripes', 'thread', { size: 0.2 }), len: 0.75, flare: 0.35, folds: 0, depth: 0, tiers: 1, edge: 'straight', cut: 0 },
    panels: [{ cloth: cloth(4, 1, 2, 'plain', 'beads', { hemw: 0.4 }), angle: 58, wide: 38, top: 0.9, len: 0.34, out: 0.2, edge: 'point', cut: 0.5, pair: true }],
    cape: { cloth: cloth(3, 1, 1, 'plain', 'teeth', { hemw: 0.5 }), lining: 1, len: 0.3, out: 0.35, side: 'both', open: 0.5, edge: 'scallop', cut: 0.3, hood: false },
    collar: { kind: 'stand', c: 0, d: 1, height: 0.5, width: 0.6 }, belt: { c: 4, metal: 1, width: 0.6, rows: 1, buckle: 'round' },
    boots: { cloth: cloth(4, 3, 2), height: 0.75, cuff: 0.6, wide: 0.4, front: 'straps', sole: 3 }, hat: { kind: 'brim', c: 3, d: 1, brim: 0.62, height: 0.25, tilt: 0.25, bend: 0 },
    bits: [{ shape: 'lantern', at: 'belt_left', c: 3, d: 1, size: 0.9, n: 1, spread: 0, turn: 0 }, { shape: 'drop', at: 'hair_right', c: 5, d: 2, size: 0.2, n: 1, spread: 0, turn: 0 }] },
  tidegarden: { v: 1, palette: ['#f6efe4', '#2f8f95', '#f2917c', '#17475a', '#ffd9a8', '#a8dcd1'],
    hair: { root: 3, tip: 5, base: 'fall', len: 0.6, volume: 0.6, wave: 0.8, tufts: [{ kind: 'braid', angle: 78, up: 0.45, len: 0.55, width: 0.3 }, { kind: 'braid', angle: -78, up: 0.45, len: 0.55, width: 0.3 }] }, eyes: 1,
    body: { cloth: cloth(1, 5, 0, 'scales', 'vine', { size: 0.3, hemw: 0.5 }), len: 0.24, ease: 0.25, flare: 0.9, folds: 0, depth: 0, rolls: 0, front: 'panel', open: 0.3, edge: 'petals', cut: 0.7, tiers: 1 },
    sleeves: { cloth: cloth(0, 5, 2, 'waves', 'thread', { size: 0.4 }), shape: [0.3, 0.2, 0.3, 0.7, 1], len: 0.92, drop: 0.55, rolls: 0 },
    legs: { kind: 'skirt', cloth: cloth(0, 5, 5, 'waves', 'band', { size: 0.5, hemw: 0.35 }), len: 0.78, flare: 0.6, folds: 0, depth: 0, tiers: 3, edge: 'scallop', cut: 0.15 },
    panels: [{ cloth: cloth(1, 5, 4, 'leaves', 'beads'), angle: 28, wide: 16, top: 0.8, len: 0.62, out: 0.5, edge: 'swallow', cut: 0.4, pair: true }, { cloth: cloth(3, 1, 4, 'plain', 'thread'), angle: 180, wide: 70, top: 1, len: 0.5, out: 0.6, edge: 'swallow', cut: 0.7, pair: false }],
    cape: null, collar: { kind: 'ruffle', c: 0, d: 2, height: 0.4, width: 0.6 }, belt: { c: 3, metal: 4, width: 0.4, rows: 2, buckle: 'knot' },
    boots: { cloth: cloth(3, 1, 4), height: 0.5, cuff: 0.3, wide: 0.1, front: 'laces', sole: 4 }, hat: { kind: 'band', c: 1, d: 4, brim: 0, height: 0.2, tilt: 0, bend: 0 },
    bits: [{ shape: 'shell', at: 'crown', c: 2, d: 4, size: 0.42, n: 3, spread: 0.5, turn: 0 }, { shape: 'shell', at: 'belt_right', c: 2, d: 0, size: 0.5, n: 1, spread: 0, turn: 0 }, { shape: 'drop', at: 'throat', c: 5, d: 0, size: 0.3, n: 1, spread: 0, turn: 0 }] },
  moonbaker: { v: 1, palette: ['#f8e6c8', '#6c4ba0', '#e59a4c', '#3a2a55', '#fffaf0', '#d9675f'],
    hair: { root: 2, tip: 0, base: 'short', len: 0.2, volume: 0.9, wave: 0.9, tufts: [{ kind: 'bun', angle: 125, up: 0.86, len: 0, width: 0.45 }, { kind: 'bun', angle: -125, up: 0.86, len: 0, width: 0.45 }] }, eyes: 1,
    body: { cloth: cloth(0, 2, 5, 'plain', 'band', { fold: 0.1, hemw: 0.5 }), len: 0.08, ease: 0.7, flare: 0.5, folds: 0, depth: 0, rolls: 4, front: 'ladder', open: 0, edge: 'straight', cut: 0, tiers: 1 },
    sleeves: { cloth: cloth(0, 2, 5, 'plain', 'band', { fold: 0.1, hemw: 0.4 }), shape: [0.4, 0.75, 0.7, 0.6, 0.25], len: 0.9, drop: 0, rolls: 5 },
    legs: { kind: 'skirt', cloth: cloth(1, 0, 2, 'moons', 'double', { size: 0.42, hemw: 0.45 }), len: 0.5, flare: 0.75, folds: 12, depth: 0.5, tiers: 1, edge: 'straight', cut: 0 },
    panels: [{ cloth: cloth(4, 5, 5, 'stripes', 'thread', { size: 0.25 }), angle: 0, wide: 74, top: 1, len: 0.48, out: 0.35, edge: 'raised', cut: 0.25, pair: false }, { cloth: cloth(5, 4, 4, 'dots', 'none', { size: 0.1 }), angle: 172, wide: 18, top: 1, len: 0.55, out: 0.5, edge: 'slant', cut: 0.4, pair: true }],
    cape: null, collar: { kind: 'scarf', c: 5, d: 4, height: 0.5, width: 0.35 }, belt: { c: 5, metal: 2, width: 0.5, rows: 1, buckle: 'none' },
    boots: { cloth: cloth(3, 1, 2), height: 0.35, cuff: 0.8, wide: 0.8, front: 'buttons', sole: 2 }, hat: { kind: 'beret', c: 4, d: 5, brim: 0.75, height: 0.7, tilt: 0.35, bend: 0 },
    bits: [{ shape: 'moon', at: 'belt_left', c: 2, d: 0, size: 0.75, n: 1, spread: 0, turn: -20 }, { shape: 'moon', at: 'hair_right', c: 2, d: 0, size: 0.35, n: 2, spread: 0.5, turn: 15 }, { shape: 'bow', at: 'back', c: 5, d: 4, size: 0.9, n: 1, spread: 0, turn: 0 }] },
});
