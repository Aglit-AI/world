// =============================================================================
// World: raise/rules.js
// Walls, floors, ramps and roofs that snap to a grid (RAISE.md): what a piece is, what it costs and where one may stand. Plain data and
// sums for the game and the server (server/raise.mjs), so both always give the same answer. No three.js, no DOM.
//
// The land is cut into cells of S x S metres. A piece is a row of whole numbers:
//   [id, k, i, j, y, r, m, o, cut, fl, hurt, age]
//   k kind   i, j cell (a wall: the corner its edge starts from)   y its foot in quarter metres   m material   o owner's seat, -1 nobody
//   r  wall 0: along x from corner (i, j), 1: along z · ramp 0..3: climbs towards +z, +x, -z, -x · roof 0, 1: ridge along x, z
//   cut  openings, one bit for each cell of the piece    fl  1: stands on the ground, 2: its door is open
//   hurt lost health, age ms since it was put up (it grows to full strength)
// =============================================================================
import { heightAt, inWorld, reservedZones, HOME_LOT } from '../../../../core.js';
import { box } from '../../../../mechanics/climb/solids.js';
import { WORLD_BOX } from '../../geography/lands/lands.js';
import { inArea, keptBy, inTown } from '../../../../buildings/construction/area.js';
import { YARDS, inYard } from '../../adventure/hours/yards.js';
import { YARD_AT } from '../../equipment/invent/yard.js';
import { SITE } from '../../settlements/kevins/rules.js';

export const S = 4, H = 3, UP = 12;                   // metres of a cell, metres and quarter metres of a storey
export const WALL = 0, FLOOR = 1, RAMP = 2, ROOF = 3;
export const NAMES = ['Wall', 'Floor', 'Ramp', 'Roof'], THICK = 0.14, SLAB = 0.2, EAVE = 0.12, RIDGE = 1.7;
/** Wood is quick, iron is strong. full: health · grow: seconds to full strength · share: how much of LIMIT.stock and back one has of it
 *  item: what pays from the bag when that stock is empty */
export const MATS = Object.freeze([
  { id: 'wood', name: 'Wood', full: 120, grow: 4, cost: 2, share: 1, item: 'wood' },
  { id: 'stone', name: 'Stone', full: 240, grow: 10, cost: 2, share: 0.6 },
  { id: 'iron', name: 'Iron', full: 400, grow: 20, cost: 2, share: 0.3 },
]);
export const MEND = 0.5, MOST_CUT = 6;                 // share of its health one mending gives back, for one unit; cells that may be open at once
export const FRESH = 0.4;                              // share of its strength a new piece has
export const LIMIT = Object.freeze({
  mine: 400, area: 500, span: 48, world: 2500,         // pieces of one player, on one square of span metres, in one world
  reach: 13, high: 14,                                 // metres from the hero to the piece
  top: 60,                                             // metres above the ground
  rate: 9, burst: 24,                                  // pieces a second
  idle: 10 * 60, near: 60,                             // seconds nobody was within near metres: it falls apart
  stock: 120, back: 0.2,                                 // what everybody starts with; how much comes back each second
});
export const DIR = [[0, 1], [1, 0], [0, -1], [-1, 0]];  // the way r points, as cells: +z, +x, -z, -x

const whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
/** A piece from outside, or null: only known numbers. */
export function cleanPiece(m) {
  if (!m || !whole(m.k, 0, 3) || !whole(m.i, Math.floor(WORLD_BOX.x0/S), Math.floor(WORLD_BOX.x1/S)) || !whole(m.j, Math.floor(WORLD_BOX.z0/S), Math.floor(WORLD_BOX.z1/S)) || !whole(m.y, -80, 1600) || !whole(m.r, 0, 3) || !whole(m.m, 0, MATS.length - 1)) return null;
  const r = m.k === FLOOR ? 0 : m.k === RAMP ? m.r : m.r & 1;
  return { id: 0, k: m.k, i: m.i, j: m.j, y: m.y, r, m: m.m, o: -1, cut: 0, fl: 0, hurt: 0, at: 0 };
}
export const rowOf = (p, now) => [p.id, p.k, p.i, p.j, p.y, p.r, p.m, p.o, p.cut, p.fl, Math.round(p.hurt), Math.max(0, Math.min(MATS[p.m].grow * 1000, Math.round(now - p.at)))];
export const readRow = (q, now) => ({ id: q[0], k: q[1], i: q[2], j: q[3], y: q[4], r: q[5], m: q[6], o: q[7], cut: q[8], fl: q[9], hurt: q[10], at: now - q[11] });
/** A stored row that may be damaged: a sound piece or null. */
export function safeRow(q, now) {
  if (!Array.isArray(q) || q.length !== 12) return null; const p = cleanPiece({ k: q[1], i: q[2], j: q[3], y: q[4], r: q[5], m: q[6] }); if (!p) return null;
  p.cut = canCut(p, q[8]) ? q[8] : 0; p.fl = whole(q[9], 0, 3) ? q[9] : 0; p.hurt = Number.isFinite(q[10]) && q[10] > 0 ? Math.min(q[10], MATS[p.m].full * 0.9) : 0; p.at = now - 1e6; return p;
}
/** Health right now. */
export const strength = (p, now) => { const t = MATS[p.m]; return t.full * (FRESH + (1 - FRESH) * Math.max(0, Math.min(1, (now - p.at) / (t.grow * 1000)))) - p.hurt; };

// ---- shape -------------------------------------------------------------------------------------------------------------
/** Middle of a piece's foot, in metres. */
export function centre(p) {
  if (p.k === WALL) return p.r ? [p.i * S, p.y / 4, (p.j + 0.5) * S] : [(p.i + 0.5) * S, p.y / 4, p.j * S];
  return [(p.i + 0.5) * S, p.y / 4, (p.j + 0.5) * S];
}
export const yawOf = (p) => (p.k === RAMP ? p.r * Math.PI / 2 : p.r * -Math.PI / 2);
/** What hands and feet meet, for climb/solids.js. */
export function solidsOf(p) {
  const [x, y, z] = centre(p), h = S / 2, more = { piece: p };
  if (p.cut && p.k <= FLOOR) return blocksOf(p.cut).map(([a, b, c, d]) => {                 // what is left between the openings
    const u = (a + b) / 2 * C3 - h, hu = (b - a) / 2 * C3, v = (c + d) / 2 * C3 - h, hv = (d - c) / 2 * C3;
    if (p.k === FLOOR) return box(x + u, z + v, hu, hv, 0, y - SLAB, y, 'wall', more);
    return box(p.r ? x : x + u, p.r ? z + u : z, p.r ? THICK : hu, p.r ? hu : THICK, 0, y + c - (c === 0 && p.fl & 1 ? 1.5 : 0), y + d, 'wall', more);
  });
  if (p.k === FLOOR) return [box(x, z, h, h, 0, y - SLAB, y, 'wall', more)];
  if (p.k === RAMP) return [box(x, z, h, h, yawOf(p), y - 0.02, y, 'wall', { tilt: H, thick: 0.3, piece: p })];
  if (p.k === ROOF) return [box(x, z, h, h, 0, y - 0.05, y + EAVE, 'roof', { ridge: p.r ? 'z' : 'x', rise: RIDGE, piece: p })];
  return [box(x, z, p.r ? THICK : h, p.r ? h : THICK, 0, y - (p.fl & 1 ? 1.5 : 0), y + H, 'wall', more)];
}
// ---- openings: a wall and a floor are three by three cells, bit = row * 3 + column. Wall: row 0 is the lowest, columns run along x or z. Floor: columns x, rows z.
export const C3 = S / 3, openAt = (cut, col, row) => col >= 0 && col < 3 && row >= 0 && row < 3 && (cut >> (row * 3 + col) & 1) === 1;
export const canCut = (p, cut) => (p.k === WALL || p.k === FLOOR) && whole(cut, 0, 511) && cut.toString(2).replace(/0/g, '').length <= MOST_CUT;
/** What is left, as few blocks as possible: [column from, to, row from, to]. */
export function blocksOf(cut) {
  const out = [];
  for (let c = 0; c < 3; c++) { let r = 0; while (r < 3) { if (openAt(cut, c, r)) { r++; continue; } const a = r; while (r < 3 && !openAt(cut, c, r)) r++; const same = out.find((q) => q[1] === c && q[2] === a && q[3] === r); if (same) same[1] = c + 1; else out.push([c, c + 1, a, r]); } }
  return out;
}
/** The column of a doorway (one cell wide, two high), which gets a door, or -1. */
export function doorOf(p) { if (p.k === WALL && p.cut) for (let c = 0; c < 3; c++) if (openAt(p.cut, c, 0) && openAt(p.cut, c, 1) && !openAt(p.cut, c, 2) && !openAt(p.cut, c - 1, 0) && !openAt(p.cut, c - 1, 1) && !openAt(p.cut, c + 1, 0) && !openAt(p.cut, c + 1, 1)) return c; return -1; }
/** Its door, which people push open and animals and monsters do not. */
export function leavesOf(p) { const c = doorOf(p); if (c < 0) return []; const [x, y, z] = centre(p), u = (c + 0.5) * C3 - S / 2; return [box(p.r ? x : x + u, p.r ? z + u : z, p.r ? 0.08 : C3 / 2, p.r ? C3 / 2 : 0.08, 0, y - 1.5, y + 2, 'wall', { piece: p })]; }
/** The edges a piece can hold on by. Two pieces with an edge in common hold each other. */
export function edgesOf(p) {
  const { i, j, y } = p, X = (a, b, h) => 'x' + a + ',' + b + ',' + h, Z = (a, b, h) => 'z' + a + ',' + b + ',' + h, V = (a, b) => 'v' + a + ',' + b + ',' + y;
  if (p.k === WALL) return p.r ? [Z(i, j, y), Z(i, j, y + UP), V(i, j), V(i, j + 1)] : [X(i, j, y), X(i, j, y + UP), V(i, j), V(i + 1, j)];
  if (p.k !== RAMP) return [X(i, j, y), X(i, j + 1, y), Z(i, j, y), Z(i + 1, j, y)];
  const side = [X(i, j + 1, 0), Z(i + 1, j, 0), X(i, j, 0), Z(i, j, 0)].map((e) => e.slice(0, -1));
  return [side[(p.r + 2) % 4] + y, side[p.r] + (y + UP)];
}
/** Where a piece sits: pieces with the same slot need `room` quarter metres between their feet. */
export const slotOf = (p) => (p.k === WALL ? (p.r ? 'z' : 'x') : p.k === FLOOR ? 'f' : 'c') + p.i + ',' + p.j;
export const roomOf = (p) => (p.k === FLOOR ? 8 : UP);
/** Spots under its foot: [x, z]. */
export function footprint(p) {
  const x = p.i * S, z = p.j * S, h = S / 2;
  if (p.k === WALL) return p.r ? [[x, z], [x, z + h], [x, z + S]] : [[x, z], [x + h, z], [x + S, z]];
  if (p.k === RAMP) { const [dx, dz] = DIR[p.r], cx = x + h - dx * h, cz = z + h - dz * h; return [[cx, cz], [cx + dz * h, cz + dx * h], [cx - dz * h, cz - dx * h]]; }
  return [[x, z], [x + S, z], [x, z + S], [x + S, z + S], [x + h, z + h]];
}
/** 1: it stands on the ground, 0: it needs something to hold on to, -1: it would be under the ground. */
export function standing(p, ground = heightAt) {
  const y = p.y / 4, g = footprint(p).map(([x, z]) => ground(x, z)), most = Math.max(...g), least = Math.min(...g), tall = p.k === FLOOR ? 0.7 : p.k === ROOF ? 1.2 : 2.2;
  return least > y + tall ? -1 : most >= y - 0.5 ? 1 : 0;
}

// ---- where ----------------------------------------------------------------------------------------------------------------
export const atLot = (x, z, pad = 0) => x > HOME_LOT.x0 - pad && x < HOME_LOT.x1 + pad && z > HOME_LOT.z0 - pad && z < HOME_LOT.z1 + pad;
const shut = new Map(), DOOR = [-244, 130];
/** May nobody build at this spot? Squares, lanes, houses, quest places, camps, yards. The homestead is asked for elsewhere. */
export function keptAt(x, z) {
  if (!inWorld(x, z, 6) || inTown(x,z)) return true;
  if (inArea(x, z) && keptBy(x, z)) return true;
  for (const q of reservedZones()) if (q.id !== 'village' && Math.hypot(x - q.x, z - q.z) <= q.r) return true;
  return YARDS.some((Y) => inYard(Y, x, z)) || Math.hypot(x - YARD_AT.x, z - YARD_AT.z) < 7 || Math.hypot(x - SITE.x, z - SITE.z) < 9 || Math.hypot(x - DOOR[0], z - DOOR[1]) < 16;
}
/** The same for a whole piece, remembered: none of this ever moves. */
export function keptFor(p) {
  const key = slotOf(p); let v = shut.get(key);
  if (v === undefined) { if (shut.size > 20000) shut.clear(); const [x, , z] = centre(p), h = S / 2 - 0.1; v = [[0, 0], [h, h], [h, -h], [-h, h], [-h, -h]].some(([a, b]) => (p.k === WALL ? keptAt(x + (p.r ? 0 : a), z + (p.r ? b : 0)) : keptAt(x + a, z + b))); shut.set(key, v); }
  return v;
}
/** Does somebody with feet at (x, y, z) stand in the way of piece p? */
export function inside(p, x, y, z, pad = 0.38) {
  const [cx, , cz] = centre(p), h = S / 2, dx = Math.abs(x - cx), dz = Math.abs(z - cz), f = p.y / 4;
  if (p.k === WALL) return (p.r ? dx < THICK + pad && dz < h + pad : dz < THICK + pad && dx < h + pad) && y < f + H && y + 1.7 > f;
  if (dx > h + pad * 0.5 || dz > h + pad * 0.5) return false;
  if (p.k === FLOOR) return y < f - 0.5 && y + 1.7 > f - SLAB;
  if (p.k === ROOF) return y < f + EAVE + RIDGE * 0.6 && y + 1.7 > f;
  const [ux, uz] = DIR[p.r], s = f + H * Math.max(0, Math.min(1, ((x - cx) * ux + (z - cz) * uz) / S + 0.5)); return y < s - 0.5 && y + 1.7 > s - 0.3;
}
/** Does any stored row (rowOf) reach into the circle? For whoever wants to put something else there. */
export const piecesNear = (rows, x, z, r) => rows.some((q) => { const w = q[1] === WALL, x0 = q[2] * S, z0 = q[3] * S, x1 = x0 + (w && q[5] ? 0 : S), z1 = z0 + (w && !q[5] ? 0 : S); return Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)) < r; });
export const WHY = Object.freeze({
  taken: 'Something of this kind stands there.', kept: 'This place stays free.', air: 'It needs the ground or another piece to hold on to.', deep: 'That is under the ground.', far: 'Too far away.',
  body: 'Somebody stands there.', stock: 'Not enough of that.', whole: 'Nothing is broken there.', cut: 'A piece needs something left of it.', mine: 'You have as many pieces out as one player may.', area: 'This place is full of pieces.', world: 'This world is full of pieces.',
  village: 'Only who may build in this village can do that.', fast: 'Slow down a little.', home: 'That is not your home.', now: 'Not right now.', gone: 'It is gone already.', high: 'That is too high.', yours: 'This piece belongs to somebody else.',
});
