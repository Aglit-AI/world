// The start area that everyone may shape (BUILD.md): where it lies, how it is cut into tiles, and which ground stays as it is.
// Pure: no three.js, no DOM. The server imports this too.
import { VILLAGE, WORLD } from '../data.js';
import { TERRAIN, heightAt, reservedZones } from '../core.js';
import { W, D } from '../home/plot.js';

/** Lanternrest and the land around it, in world metres. It meets the homestead lot along z = 381. */
export const AREA = Object.freeze({ x0: -108, z0: 237, x1: 72, z1: 381 });
export const COLS = 3, ROWS = 2;
/** Six tiles of one home-lot size each (60 x 72 m), so the home tools work unchanged. */
export const TILES = Object.freeze(Array.from({ length: COLS * ROWS }, (_, n) => {
  const c = n % COLS, r = (n / COLS) | 0, x0 = AREA.x0 + c * W, z0 = AREA.z0 + r * D;
  return Object.freeze({ n, c, r, x0, z0, x1: x0 + W, z1: z0 + D });
}));
export const inArea = (x, z, pad = 0) => x >= AREA.x0 - pad && x <= AREA.x1 + pad && z >= AREA.z0 - pad && z <= AREA.z1 + pad;
/** The tile under (x,z), or null outside the area. */
export function tileAt(x, z) {
  if (!inArea(x, z)) return null;
  const c = Math.min(COLS - 1, Math.max(0, Math.floor((x - AREA.x0) / W))), r = Math.min(ROWS - 1, Math.max(0, Math.floor((z - AREA.z0) / D)));
  return TILES[r * COLS + c];
}
/** Tiles a circle touches. */
export const tilesNear = (x, z, r) => TILES.filter((t) => x + r >= t.x0 && x - r <= t.x1 && z + r >= t.z0 && z - r <= t.z1);

/** The ground as the world made it, ignoring any shaped land laid over it. */
export function naturalAt(x, z) {
  const p = TERRAIN.patch, ps = TERRAIN.patches; TERRAIN.patch = null; TERRAIN.patches = [];
  try { return heightAt(x, z); } finally { TERRAIN.patch = p; TERRAIN.patches = ps; }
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
/** Kept vertices over the whole area, worked out once: 1 = outer border, 3 = kept ground. */
let grid = null;
const GX = AREA.x1 - AREA.x0 + 1, GZ = AREA.z1 - AREA.z0 + 1;
function keptGrid() {
  if (grid) return grid;
  grid = new Uint8Array(GX * GZ);
  for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) grid[j * GX + i] = i === 0 || j === 0 || i === GX - 1 || j === GZ - 1 ? 1 : keptBy(AREA.x0 + i, AREA.z0 + j) ? 3 : 0;
  return grid;
}
/** keep(i, j, edge) for createPlot on one tile: inner seams stay open, so land runs on across them. */
export function keepFor(t) { const g = keptGrid(); return (i, j) => g[(t.z0 - AREA.z0 + j) * GX + (t.x0 - AREA.x0 + i)]; }
