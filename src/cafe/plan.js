// =============================================================================
// Aglitica: cafe/plan.js
// Seb's Cafe on the lane to the observatory in Dwampville: where it stands, how large it is and what blocks the way. Pure numbers (no
// three.js, no DOM): world.js, the server's climb/referee.js and whoever works there read this one file (CAFE.md).
// Measures are in the cafe's own frame: +z out of its open front, +x to the right of somebody who stands on the lane and looks in.
// =============================================================================
export const CAFE = { id: 'sebs_cafe', kind: 'cafe', x: -0.3, z: 318.3, yaw: 1.9, w: 6.6, d: 5.0, h: 3.2, y: 10, roof: '#8c5e8a', wall: '#fbf3e4', trim: '#8a6353', sign: "Seb's Cafe" };
/** Between the wall lines: W wide, D deep; SH the walls, RISE the gable above them, AWN how far the awning comes out. */
export const HOUSE = { W: 6.2, D: 4.6, SH: 3.2, RISE: 2.7, AWN: 1.5 };
export const COUNTER = { x: 0.75, z: 0.15, w: 4.1, d: 0.7, h: 1.02 }, CASE = { x: 1.95, w: 1.5, h: 1.46 }, SHELF = { x: 0.6, z: -1.98, w: 4.4, d: 0.42, h: 1.05 };
/** Small square tables in front, and at each two chairs: the side they stand on. The way in between the first and the second stays free. */
export const TABLES = [[-2.75, 3.35], [0.65, 4.7], [2.45, 3.45]];
export const REACH = 0.74, SEAT = 0.46;
/** Every chair: [x, z, yaw it faces] */
export const CHAIRS = TABLES.flatMap(([x, z]) => [[x - REACH, z, Math.PI / 2], [x + REACH, z, -Math.PI / 2]]);

const C = Math.cos(CAFE.yaw), S = Math.sin(CAFE.yaw), r3 = (v) => Math.round(v * 1000) / 1000;
/** From the cafe's own metres to the island's, and back. */
export const at = (x, z) => [r3(CAFE.x + x * C + z * S), r3(CAFE.z - x * S + z * C)];
export const local = (x, z) => { const dx = x - CAFE.x, dz = z - CAFE.z; return [dx * C - dz * S, dx * S + dz * C]; };
const spot = (x, z, yaw = 0) => { const [X, Z] = at(x, z); return { x: X, z: Z, yaw: r3(CAFE.yaw + yaw) }; };

/** Where the one behind the counter stands, and the way there from the lane: past the first table, round the end of the counter. */
export const COUNTER_SPOT = spot(0.05, -0.75);
export const WAY_IN = [at(-0.95, 6.1), at(-0.95, 2.9), at(-2.1, 1.2), at(-2.1, -0.75), at(0.05, -0.75)];
/** Beside the bicycle stand, on the side of the lane; a bicycle there looks north, the way out of the village. */
export const BIKE_SPOT = spot(3.0, 6.2, Math.PI / 2);

const { W, D, SH, RISE } = HOUSE, T = 0.24;
/** [x, z, width, depth, lo (null: from the ground), top, kind, ridge, rise]; round things: [x, z, radius, null, null, top, kind]. 'roof' stops only feet, hands and the camera. */
export const SOLIDS = [
  [-W / 2, 0, T, D + T, null, SH, 'wall'], [W / 2, 0, T, D + T, null, SH, 'wall'], [0, -D / 2, W, T, null, SH, 'wall'],
  [0, 0, W * 1.117, D + 0.4, SH - 0.05, SH + 0.32, 'roof', 'z', RISE],
  [COUNTER.x, COUNTER.z, COUNTER.w, COUNTER.d, null, COUNTER.h, 'thing'], [CASE.x, COUNTER.z, CASE.w, COUNTER.d, null, CASE.h, 'thing'],
  [SHELF.x, SHELF.z, SHELF.w, SHELF.d, null, 2.2, 'thing'],
  ...TABLES.map(([x, z]) => [x, z, 0.66, 0.66, null, 0.76, 'thing']), ...CHAIRS.map(([x, z]) => [x, z, 0.2, null, null, SEAT, 'thing']),
  ...[-1, 1].map((s) => [s * 3.02, 2.72, 0.24, null, null, 0.55, 'thing']),
  [3.0, 5.75, 1.3, 0.16, null, 0.62, 'thing'], [-1.7, 5.15, 0.26, null, null, 0.95, 'thing'],
];
/** The same as rows for the server (climb/static.js has the form). */
export const ROWS = SOLIDS.map(([lx, lz, w, d, lo, top, kind, ridge, rise]) => { const [x, z] = at(lx, lz), y = CAFE.y, l = lo === null ? null : y + lo; return d === null ? [0, x, z, w, 0, 0, l, y + top, kind] : [1, x, z, w / 2, d / 2, CAFE.yaw, l, y + top, kind, ...(ridge ? [ridge, rise] : [])]; });
