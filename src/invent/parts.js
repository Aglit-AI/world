// invent/parts.js — everything an invention can be made of (INVENT.md). Pure data, shared by the game and the server.
// Our own parts, from this world's workshops: ash wood and brass bands, paper lanterns, bellows, bells, and slimes who like to help.
// Sizes are half sizes in metres, in the part's own frame (y up, z forward). holes: [x, y, z, nx, ny, nz], where a peg fits and which
// way it points. mass in kg. float: kg it carries when it is under water. joint: how the part moves against what it is pegged to.
const HOLES_BEAM = (h) => { const out = [], zs = h > 0.8 ? [-0.9, -0.45, 0, 0.45, 0.9] : [-0.35, 0, 0.35]; for (const z of zs) for (const [x, y] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) out.push([x * 0.12, y * 0.12, z, x, y, 0]); out.push([0, 0, h, 0, 0, 1], [0, 0, -h, 0, 0, -1]); return out; };
const HOLES_DECK = (() => { const out = []; for (const y of [-1, 1]) for (const z of [0, -0.45, 0.45, -0.9, 0.9]) for (const x of [0, -0.55, 0.55]) out.push([x, y * 0.08, z, 0, y, 0]); for (const x of [-1, 1]) for (const z of [0, -0.9, 0.9]) out.push([x * 0.8, 0, z, x, 0, 0]); for (const z of [-1, 1]) for (const x of [0, -0.55, 0.55]) out.push([x, 0, z * 1.2, 0, 0, z]); return out; })();
const BOX = (x, y, z) => [[0, -y, 0, 0, -1, 0], [0, y, 0, 0, 1, 0], [x, 0, 0, 1, 0, 0], [-x, 0, 0, -1, 0, 0], [0, 0, z, 0, 0, 1], [0, 0, -z, 0, 0, -1]];

const LIST = [
  { id: 'beam', name: 'Ash beam', note: 'Two metres of village carpentry.', mass: 12, box: [0.12, 0.12, 1], float: 20, holes: HOLES_BEAM(1), cost: [['pine_nut', 1]] },
  { id: 'stub', name: 'Short beam', note: 'The other half of a beam.', mass: 6, box: [0.12, 0.12, 0.5], float: 10, holes: HOLES_BEAM(0.5), cost: [['pine_nut', 1]] },
  { id: 'deck', name: 'Plank deck', note: 'Room to stand on, pegs on every side.', mass: 24, box: [0.8, 0.08, 1.2], float: 48, holes: HOLES_DECK, cost: [['pine_nut', 2]] },
  { id: 'cask', name: 'Cork cask', note: 'Floats, whatever happens above it.', mass: 9, cyl: [0.4, 0.55], float: 95, holes: [[0.4, 0, 0, 1, 0, 0], [-0.4, 0, 0, -1, 0, 0], [0, 0, 0.4, 0, 0, 1], [0, 0, -0.4, 0, 0, -1], [0, 0.55, 0, 0, 1, 0], [0, -0.55, 0, 0, -1, 0]], cost: [['pine_nut', 1], ['cracked_mask', 1]] },
  { id: 'wheel', name: 'Lid wheel', note: 'A barrel lid on a brass pin. Rolls freely; steers at the front.', mass: 9, cyl: [0.45, 0.1], float: 12, grip: 1.1, holes: [[0, -0.18, 0, 0, -1, 0], [0, 0.12, 0, 0, 1, 0]], joint: 'wheel', cost: [['cracked_mask', 1]] },
  { id: 'slimewheel', name: 'Slime wheel', note: 'A small slime runs inside and turns it.', mass: 14, cyl: [0.5, 0.15], float: 16, grip: 1.3, holes: [[0, -0.22, 0, 0, -1, 0], [0, 0.17, 0, 0, 1, 0]], joint: 'wheel', torque: 150, spin: 17, use: 0.7, cost: [['cracked_mask', 1], ['puff_spore', 1]] },
  { id: 'bellows', name: 'Gust bellows', note: 'Two leather lungs that blow out behind and push ahead.', mass: 9, box: [0.24, 0.24, 0.4], float: 12, holes: BOX(0.24, 0.24, 0.4), push: 290, use: 1, cost: [['pine_nut', 1], ['puff_spore', 1]] },
  { id: 'lantern', name: 'Sky lantern', note: 'Warm air in painted paper. It wants to go up.', mass: 4, ball: 0.55, float: 25, holes: [[0, -0.78, 0, 0, -1, 0]], lift: 46, use: 0.9, cost: [['lamp_oil', 1], ['wisp_filament', 1]] },
  { id: 'wing', name: 'Kite wing', note: 'Sailcloth on ribs. Holds you up while you move.', mass: 5, box: [1.1, 0.04, 0.5], float: 12, holes: [[0, -0.04, 0, 0, -1, 0], [0, 0.04, 0, 0, 1, 0], [1.1, 0, 0, 1, 0, 0], [-1.1, 0, 0, -1, 0, 0], [0, 0, 0.5, 0, 0, 1], [0, 0, -0.5, 0, 0, -1]], sail: 22, cost: [['pine_nut', 1], ['meadow_wheat', 2]] },
  { id: 'vane', name: 'Weathercock', note: 'Turns the whole invention where you lean, in air and water.', mass: 5, box: [0.05, 0.4, 0.4], float: 8, holes: [[0, -0.4, 0, 0, -1, 0], [0, 0.4, 0, 0, 1, 0], [0, 0, 0.4, 0, 0, 1], [0, 0, -0.4, 0, 0, -1]], yaw: 150, cost: [['shell_plate', 1]] },
  { id: 'pad', name: 'Wobble pad', note: 'A squashed slime. Soft to ride on, and it hops.', mass: 8, cyl: [0.34, 0.16], float: 14, grip: 1.1, holes: [[0, -0.16, 0, 0, -1, 0], [0, 0.16, 0, 0, 1, 0]], joint: 'slide', use: 0, cost: [['puff_spore', 2]] },
  { id: 'turner', name: 'Tune table', note: 'A music box that turns whatever stands on it.', mass: 12, cyl: [0.42, 0.12], float: 14, holes: [[0, -0.12, 0, 0, -1, 0], [0, 0.12, 0, 0, 1, 0], [0.42, 0, 0, 1, 0, 0], [-0.42, 0, 0, -1, 0, 0], [0, 0, 0.42, 0, 0, 1], [0, 0, -0.42, 0, 0, -1]], joint: 'turn', torque: 900, spin: 1.3, use: 0.4, cost: [['shell_plate', 1], ['gleam_dust', 1]] },
  { id: 'winch', name: 'Bell winch', note: 'Lets a bronze bell down on a cord. The bell holds on to things.', mass: 10, box: [0.22, 0.22, 0.22], float: 10, holes: BOX(0.22, 0.22, 0.22).slice(1), cord: [0.55, 7], use: 0.4, cost: [['shell_plate', 1], ['wisp_filament', 1]] },
  { id: 'glowjar', name: 'Glow jar', note: 'A jar of glowcap light for the night road.', mass: 2, box: [0.14, 0.2, 0.14], float: 6, holes: [[0, -0.2, 0, 0, -1, 0], [0, 0, -0.14, 0, 0, -1]], light: 1, cost: [['glowcap', 1]] },
  { id: 'wickjar', name: 'Wick jar', note: 'More dwamp oil, so everything runs longer.', mass: 6, cyl: [0.2, 0.28], float: 8, holes: [[0, -0.28, 0, 0, -1, 0], [0.2, 0, 0, 1, 0, 0], [-0.2, 0, 0, -1, 0, 0]], store: 100, cost: [['lamp_oil', 2]] },
  { id: 'helm', name: 'Bell-pull seat', note: 'Sit here to drive. A plumb bell inside keeps you upright.', mass: 16, box: [0.3, 0.24, 0.34], float: 20, holes: [[0, -0.24, 0, 0, -1, 0], [0, 0, -0.34, 0, 0, -1], [0.3, 0, 0, 1, 0, 0], [-0.3, 0, 0, -1, 0, 0]], seat: 0.24, store: 100, helm: 1, cost: [['shell_plate', 1], ['lamp_oil', 1]] },
  { id: 'bench', name: 'Company bench', note: 'A seat for somebody who comes along.', mass: 10, box: [0.42, 0.2, 0.26], float: 16, holes: [[0, -0.2, 0, 0, -1, 0], [0, 0, -0.26, 0, 0, -1], [0.42, 0, 0, 1, 0, 0], [-0.42, 0, 0, -1, 0, 0]], seat: 0.2, cost: [['pine_nut', 1]] },
];
/** The order is what travels and what is saved: only ever add at the end. */
export const PARTS = Object.freeze(LIST.map((p, i) => Object.freeze({ n: i, grip: 0.7, use: 0, ...p })));
export const PART = Object.freeze(Object.fromEntries(PARTS.map((p) => [p.id, p])));
export const reach = (k) => { const p = PARTS[k]; return p.box ? Math.hypot(...p.box) : p.cyl ? Math.hypot(...p.cyl) : p.ball + 0.25; };

/** The limits, the same in the game and on the server. */
export const LIMIT = Object.freeze({
  parts: 24,          // in one invention
  moving: 12,         // bodies in one invention (every wheel, pad and tune table is one more)
  size: 7,            // metres from the first part
  mine: 3, minePieces: 6, mineParts: 48,      // built inventions, loose parts, and parts altogether for one player
  world: 24, worldParts: 160,                 // inventions and parts in one shared world
  speed: 18, high: 45,                        // m/s; metres above the ground
  near: 9,                                    // metres from the hero to where a part is put or taken
  idle: 600,                                  // seconds nobody came near before one is put away
  saved: 8,                                   // favourites
});
/** What everybody has from the first minute: enough for a cart, a raft or a small flyer. */
export const STARTER = Object.freeze({ beam: 4, stub: 2, deck: 2, cask: 4, wheel: 4, slimewheel: 2, bellows: 2, lantern: 4, wing: 2, vane: 1, pad: 2, turner: 1, winch: 1, glowjar: 2, wickjar: 1, helm: 1, bench: 1 });
