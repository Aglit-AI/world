// =============================================================================
// Aglitica: chapel/plan.js
// The Church of the Kept Light outside the north gate of Dwampville: where it stands, how large it is, what blocks the way, and when its
// bell rings. Pure numbers (no three.js, no DOM): world.js, climb/referee.js on the server and folk/village.js all read this one file.
// Its custom is our own: a lamp is lit for everybody who is on the road, and nobody lets the great lamp go out (CHAPEL.md).
// Measures are in the church's own frame: +z out of the door, +x to the right of somebody who looks out of it, y from the ground.
// =============================================================================
export const CHAPEL = { id: 'chapel', kind: 'chapel', name: 'Church of the Kept Light', x: 12, z: 259, yaw: -1.5, y: 10, w: 8.8, d: 13.6, roof: '#8c5e8a' };
/** Nave: W wide, D long between the wall lines; FLOOR above the ground; SH the walls; RISE the roof above them; DOOR the open way in. */
export const NAVE = { W: 8.4, D: 13.2, FLOOR: 0.22, SH: 3.9, TOP: 4.12, RISE: 5.17, DOOR: 3.2, HEAD: 3.15, NX: 4, NZ: 6 };
/** Tower: a square of side S beside the door; three storeys of walls up to TOP, an open belfry of height OPEN, then the roof. */
export const TOWER = { x: 5.78, z: 5.05, S: 3.0, STOREYS: [3.9, 3.1, 2.6], TOP: 9.82, OPEN: 2.5, ROOF: 3.9 };
/** Middles of the coloured windows along both long walls, their size, and the round one in the gable behind the great lamp. */
export const GLASS = { z: [2.1, 0, -2.1, -4.2], w: 1.36, y0: 1.52, y1: 3.68, rose: { y: 5.62, r: 1.22 } };
export const PEWS = { z: [2.7, 1.2, -0.3, -1.8], x: 2.35, w: 2.4 };
export const DAIS = { z0: -6.35, z1: -3.7, h: 0.4 };
export const ROPE = { x: 3.1, z: 5.75 };

const C = Math.cos(CHAPEL.yaw), S = Math.sin(CHAPEL.yaw);
/** A place in the church as [x, z] in the world, and a direction in it as a yaw. */
export const at = (lx, lz) => [+(CHAPEL.x + lx * C + lz * S).toFixed(3), +(CHAPEL.z - lx * S + lz * C).toFixed(3)];
export const turn = (yaw) => +(CHAPEL.yaw + yaw).toFixed(3);
/** World place -> [lx, lz]. */
export const local = (x, z) => { const dx = x - CHAPEL.x, dz = z - CHAPEL.z; return [dx * C - dz * S, dx * S + dz * C]; };
/** Its floor above the ground, for people who are not carried by the climbing code. */
export function floorAt(x, z) { const [a, b] = local(x, z); if (Math.abs(a) > NAVE.W / 2 || Math.abs(b) > NAVE.D / 2 + 1.4) return 0; return b > NAVE.D / 2 + 0.15 ? (Math.abs(a) < NAVE.DOOR / 2 + 0.4 ? NAVE.FLOOR - 0.08 : 0) : b < DAIS.z1 ? DAIS.h : NAVE.FLOOR; }
/** Is somebody standing under its roof? */
export function inside(x, z, pad = 0) { const [a, b] = local(x, z); return Math.abs(a) < NAVE.W / 2 + pad && Math.abs(b) < NAVE.D / 2 + pad; }

// ---- what stands in the way -----------------------------------------------------------------------------------------------------------
// [lx, lz, width, depth, lo (null: from the ground), top, kind, 'x' | 'z' ridge, rise]. kind 'roof' is only for feet, hands and the camera.
const N = NAVE, T = TOWER, hw = N.W / 2, hd = N.D / 2, side = (hw - N.DOOR / 2);
/** Somebody who fell behind his day (a long talk on the step) and has to go in or out: the next point on the way through the door, else null. */
const next = { x: 0, z: 0 };
export function doorWay(x, z, tx, tz) {
  const [a, b] = local(x, z), D = NAVE.D / 2, near = (p, q) => Math.abs(p) < NAVE.W / 2 + 3.5 && Math.abs(q) < D + 6, in0 = inside(x, z), in1 = inside(tx, tz); if (in0 === in1 || !near(a, b)) return null;
  const line = Math.abs(a) < 0.8, q = in1 ? (line ? [0, D - 1.6] : [0, D + 1.2]) : line ? [0, D + 1.2] : [0, D - 1.6];
  [next.x, next.z] = at(q[0], q[1]); return next;
}
export const SOLIDS = [
  [-hw, 0, 0.44, N.D + 0.3, null, N.TOP, 'wall'], [hw, 0, 0.44, N.D + 0.3, null, N.TOP, 'wall'],
  [0, -hd, N.W + 0.3, 0.44, null, N.TOP, 'wall'],
  [-(N.DOOR / 2 + side / 2), hd, side, 0.44, null, N.TOP, 'wall'], [N.DOOR / 2 + side / 2, hd, side, 0.44, null, N.TOP, 'wall'],
  [0, hd, N.DOOR + 0.1, 0.44, N.HEAD, N.TOP, 'roof'],
  [0, 0, N.W * 1.117, N.D + 0.3, N.TOP - 0.1, N.TOP + 0.33, 'roof', 'z', N.RISE],
  [0, 0, N.W - 0.4, N.D + 0.3, null, N.FLOOR, 'roof'], [0, hd + 0.75, N.DOOR + 0.8, 1.2, null, N.FLOOR - 0.08, 'roof'],
  [0, (DAIS.z0 + DAIS.z1) / 2, N.W - 0.6, DAIS.z1 - DAIS.z0, null, DAIS.h, 'roof'],
  [0, -5.15, 1.25, 1.25, null, 1.5, 'thing'],
  [-2.55, -5.6, 2.1, 0.8, null, 1.35, 'thing'], [2.55, -5.6, 2.1, 0.8, null, 1.35, 'thing'],
  ...PEWS.z.flatMap((z) => [-1, 1].map((s) => [s * PEWS.x, z, PEWS.w, 0.56, null, N.FLOOR + 0.5, 'thing'])),
  [T.x, T.z, T.S + 0.3, T.S + 0.3, null, T.TOP, 'wall'],
  [T.x, T.z, T.S + 0.7, T.S + 0.7, T.TOP + T.OPEN, T.TOP + T.OPEN + 0.3, 'roof', 'z', T.ROOF * 0.8],
];
export const FLAT = 'roof';                                       // these do not stop anybody on the ground
/** The same as rows for the server (climb/static.js has the form). */
export const ROWS = SOLIDS.map(([lx, lz, w, d, lo, top, kind, ridge, rise]) => { const [x, z] = at(lx, lz), y = CHAPEL.y; return [1, x, z, w / 2, d / 2, CHAPEL.yaw, lo === null ? null : y + lo, y + top, kind, ...(ridge ? [ridge, rise] : [])]; });

// ---- the bell ----------------------------------------------------------------------------------------------------------------------------
/** [hour, strokes]. Matt always gives the rope one pull more than he should: it comes late and soft. */
export const RINGS = [[7, 5], [19, 7]];
export const GAP = 2.7, LATE = 2.1;                               // seconds between strokes; the one too many waits this many gaps
/** Seconds after the hour of stroke k (the last one, k = n, is the one too many). */
export const strokeAt = (k, n) => (k < n ? k * GAP : (n - 1 + LATE) * GAP);
/** How many strokes have sounded `s` seconds after the hour. */
export function strokesBy(s, n) { let k = 0; while (k <= n && strokeAt(k, n) <= s) k++; return k; }
