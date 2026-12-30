// The land that everyone may shape (BUILD.md): the start area round Dwampville and the open land of the island, cut into the same
// home-lot tiles, and which ground stays as it is.
// Pure: no three.js, no DOM. The server imports this too.
import { VILLAGE, WORLD } from '../../worlds/dwamptopia/content/data.js';
import { TERRAIN, HOME_LOT, heightAt, reservedZones, gatherNodes } from '../../core.js';
import { WORLD_BOX, PLACES } from '../../worlds/dwamptopia/geography/lands/lands.js';
import { W, D } from '../../worlds/dwamptopia/housing/home/plot.js';

/** Dwampville and the land around it, in world metres. It meets the homestead lot along z = 381. */
export const AREA = Object.freeze({ x0: -108, z0: 237, x1: 72, z1: 381 });
export const COLS = 3, ROWS = 2;
/** Six tiles of one home-lot size each (60 x 72 m), so the home tools work unchanged. */
export const TILES = Object.freeze(Array.from({ length: COLS * ROWS }, (_, n) => {
  const c = n % COLS, r = (n / COLS) | 0, x0 = AREA.x0 + c * W, z0 = AREA.z0 + r * D;
  return Object.freeze({ n, c, r, x0, z0, x1: x0 + W, z1: z0 + D });
}));
export const inArea = (x, z, pad = 0) => x >= AREA.x0 - pad && x <= AREA.x1 + pad && z >= AREA.z0 - pad && z <= AREA.z1 + pad;
/** Open land: the same grid carried on over the island. Tile numbers 0..5 are the start area, 100 and up the open land (saved: never renumber). */
const C0 = -8, C1 = 10, R0 = -11, R1 = 4, OPEN = 100, SPAN = C1 - C0 + 1, tileCache = new Map();
// Keep the original 19-column save layout. New numbers begin past its
// entire range, with one canonical address per cell, including at seams.
export const FAR_START = 1000;
const WEST = Math.floor((WORLD_BOX.x0 - AREA.x0) / W), EAST = Math.ceil((WORLD_BOX.x1 - AREA.x0) / W);
const NORTH = Math.floor((WORLD_BOX.z0 - AREA.z0) / D), SOUTH = Math.ceil((WORLD_BOX.z1 - AREA.z0) / D);
const STRIDE = EAST - WEST;
function numAt(c,r) {
  if (c < WEST || c >= EAST || r < NORTH || r >= SOUTH) return -1;
  if (c >= 0 && c < COLS && r >= 0 && r < ROWS) return r * COLS + c;
  if (c >= C0 && c <= C1 && r >= R0 && r <= R1) return OPEN + (r-R0) * SPAN + c-C0;
  return FAR_START + (r-NORTH) * STRIDE + c-WEST;
}
export function tileNo(n) {
  if (!Number.isSafeInteger(n) || n < 0) return null;
  if (n < TILES.length) return TILES[n];
  const had = tileCache.get(n); if (had) return had;
  const far = n >= FAR_START, k = n - (far ? FAR_START : OPEN), stride = far ? STRIDE : SPAN;
  const r = Math.floor(k / stride) + (far ? NORTH : R0), c = k % stride + (far ? WEST : C0);
  if (k < 0 || numAt(c,r) !== n) return null;
  const x0 = AREA.x0 + c * W, z0 = AREA.z0 + r * D;
  if (x0 === HOME_LOT.x0 && z0 === HOME_LOT.z0) return null;
  const t = Object.freeze({ n,c,r,x0,z0,x1:x0+W,z1:z0+D });
  tileCache.set(n,t);
  return t;
}
export function numUnder(x,z) {
  if (!(x >= WORLD_BOX.x0 && z >= WORLD_BOX.z0 && x < WORLD_BOX.x1 && z < WORLD_BOX.z1)) return -1;
  return numAt(Math.floor((x-AREA.x0)/W),Math.floor((z-AREA.z0)/D));
}
export function tileAt(x,z) {
  if (inArea(x,z)) return TILES[Math.min(ROWS-1,Math.floor((z-AREA.z0)/D))*COLS + Math.min(COLS-1,Math.floor((x-AREA.x0)/W))];
  return tileNo(numUnder(x,z));
}
/** Tiles a circle touches. */
export function tilesNear(x, z, r) {
  const out = []; for (let j = Math.floor((z - r - AREA.z0) / D); j <= Math.floor((z + r - AREA.z0) / D); j++) for (let i = Math.floor((x - r - AREA.x0) / W); i <= Math.floor((x + r - AREA.x0) / W); i++) { const t = tileNo(numAt(i, j)); if (t) out.push(t); }
  return out;
}
/** The tile right beside t (dc, dr = -1, 0 or 1), or null. */
export const beside = (t, dc, dr) => tileNo(numAt(t.c + dc, t.r + dr));

/** Run fn while the ground is the one the world made. */
function untouched(fn) { const p = TERRAIN.patch, ps = TERRAIN.patches, o = TERRAIN.open; TERRAIN.patch = null; TERRAIN.patches = []; TERRAIN.open = null; try { return fn(); } finally { TERRAIN.patch = p; TERRAIN.patches = ps; TERRAIN.open = o; } }
/** The ground as the world made it, ignoring any shaped land laid over it. */
export function naturalAt(x, z) {
  if (TERRAIN.far && (Math.abs(x) > WORLD.half || Math.abs(z) > WORLD.half)) return TERRAIN.far.heightAt(x,z);
  return untouched(() => heightAt(x,z));
}

// ---------- ground that stays as it is: lanes, squares, buildings, quest places, the spawn ----------
const segDist = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz, t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)) : 0; return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
/** Why (x,z) is kept, or null when anyone may shape it. */
export function keptBy(x, z) {
  for (const l of VILLAGE.lanes) for (let s = 1; s < l.pts.length; s++) if (segDist(x, z, l.pts[s - 1], l.pts[s]) <= l.w + 1.5) return 'lane';
  for (const g of VILLAGE.greens) if (Math.hypot(x - g.x, z - g.z) <= g.r + 1.5) return 'square';
  for (const b of VILLAGE.buildings) { const c = Math.cos(b.yaw), s = Math.sin(b.yaw), dx = x - b.x, dz = z - b.z, u = Math.abs(dx * c - dz * s), v = Math.abs(dx * s + dz * c), e = Math.max(b.w, b.d) / 2 + 2; if (u <= e && v <= e) return 'building'; }   // either turn of the yaw: the larger side both ways
  for (const id in VILLAGE.props) { const p = VILLAGE.props[id]; if (Math.hypot(x - p.x, z - p.z) <= 3) return 'place'; }
  if (Math.hypot(x - WORLD.spawn.x, z - WORLD.spawn.z) <= 4) return 'spawn';
  for (const q of reservedZones()) if (q.id !== 'village' && Math.hypot(x - q.x, z - q.z) <= q.r) return 'place';
  return null;
}
// Open land keeps the sea and its shore, quest places, camps, Waylamps, temples and shrines, and a step round everything that is gathered.
const SHORE = 0.6;
const towns = PLACES.filter(p => p.kind === 'town');
export const inTown = (x,z) => towns.some(p => (x-p.x)**2 + (z-p.z)**2 <= (p.r+1)**2);
/** Spots that keep their ground near one tile: [x, z, r]. Gathering spots are worked out before any land is shaped. */
function zonesFor(t) {
  const out = [], near = (x, z, r) => { if (x + r >= t.x0 && x - r <= t.x1 && z + r >= t.z0 && z - r <= t.z1) out.push([x, z, r]); };
  for (const p of towns) near(p.x,p.z,p.r+1);
  if (t.x0 < WORLD.half && t.x1 > -WORLD.half && t.z0 < WORLD.half && t.z1 > -WORLD.half) {
    for (const q of reservedZones()) if (q.id !== 'village') near(q.x,q.z,q.r+1);
    for (const g of untouched(() => gatherNodes())) near(g.x,g.z,1.6);
  }
  return out;
}
/** Kept vertices of the start area, worked out once: 1 = the edge towards the home lot, 3 = kept ground. */
let grid = null;
const GX = AREA.x1 - AREA.x0 + 1, GZ = AREA.z1 - AREA.z0 + 1, atHome = (x, z) => x >= HOME_LOT.x0 && x <= HOME_LOT.x1 && z >= HOME_LOT.z0 && z <= HOME_LOT.z1;
function keptGrid() {
  if (grid) return grid;
  grid = new Uint8Array(GX * GZ);
  for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) grid[j * GX + i] = atHome(AREA.x0 + i, AREA.z0 + j) ? 1 : keptBy(AREA.x0 + i, AREA.z0 + j) ? 3 : 0;
  return grid;
}
/** keep(i, j, edge) for createPlot on one tile: seams stay open, so land runs on across them. */
export function keepFor(t) {
  if (t.n < TILES.length) { const g = keptGrid(); return (i, j) => g[(t.z0 - AREA.z0 + j) * GX + (t.x0 - AREA.x0 + i)]; }
  const g = new Uint8Array((W + 1) * (D + 1)), zones = zonesFor(t), meets = t.x1 >= AREA.x0 && t.x0 <= AREA.x1 && t.z1 >= AREA.z0 && t.z0 <= AREA.z1;
  for (let j = 0, k = 0; j <= D; j++) for (let i = 0; i <= W; i++, k++) {
    const x = t.x0 + i, z = t.z0 + j; if (x <= WORLD_BOX.x0 || x >= WORLD_BOX.x1 || z <= WORLD_BOX.z0 || z >= WORLD_BOX.z1 || atHome(x,z)) { g[k] = 1; continue; }
    g[k] = naturalAt(x, z) < SHORE || zones.some((q) => Math.hypot(x - q[0], z - q[1]) <= q[2]) || (meets && inArea(x, z) && keptBy(x, z)) ? 3 : 0;
  }
  return (i, j) => g[j * (W + 1) + i];
}
