// =============================================================================
// Aglit World — build/ground.js
// Draws the shaped start area (BUILD.md). Only the 3 m island cells that someone changed are drawn here; the island hides
// exactly those cells (world.cutTerrain), so untouched land stays the island's own and the edges meet without cracks.
// Lit by the real shape of the ground, so a raised hill reads as a hill.
// =============================================================================
import * as THREE from 'three';
import { W, D, VX, PAINT, WATER } from '../home/plot.js';
import { paintMat } from '../home/pieces.js';
import { cutTerrain } from '../world.js';
import { AREA } from './area.js';

const CELL = 3, CI = W / CELL, CJ = D / CELL;                 // 20 x 24 island cells per tile
const lin = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };   // THREE.Color reads sRGB hex into linear
const GRASS = lin('#8fc566'), ROCK = lin('#ada6b8');
const PAINTED = [null, lin('#b08a5e'), lin('#b8b2a8'), lin('#a9a3b4'), lin('#b07a4c'), lin('#7a5a44')];

/** Create the layer for the map's tiles. Returns { mark(n), update(dt), dispose() }. */
export function createGround(scene, map) {
  const group = new THREE.Group(); group.name = 'build-ground'; scene.add(group);
  const water = new THREE.MeshLambertMaterial({ color: 0x4fb3c8, transparent: true, opacity: 0.78, depthWrite: false });
  const drawn = map.tiles.map(() => ({ land: null, paint: null, water: null, keys: [] }));
  const dirty = new Set(map.tiles.map((t) => t.n)); let wait = 0, cutSig = '';
  const touched = new Set();
  const cutRect = { x0: AREA.x0, z0: AREA.z0, x1: AREA.x1, z1: AREA.z1, test: (x, z) => touched.has(Math.floor(x / CELL) + ',' + Math.floor(z / CELL)) };

  function drop(m) { if (m) { group.remove(m); m.geometry.dispose(); } return null; }
  function draw(tile) {
    const d = drawn[tile.n], p = tile.plot, E = p.E, base = p.base, cell = p.cell, wet = p.wet; d.land = drop(d.land); d.paint = drop(d.paint); d.water = drop(d.water); d.keys = [];
    const on = new Uint8Array(CI * CJ);
    for (let J = 0; J < CJ; J++) for (let I = 0; I < CI; I++) {
      let hit = false;
      for (let j = J * CELL; j <= J * CELL + CELL && !hit; j++) for (let i = I * CELL; i <= I * CELL + CELL; i++) { const k = j * VX + i; if (Math.abs(E[k] - base[k]) > 1e-4) { hit = true; break; } }
      for (let j = J * CELL; j < J * CELL + CELL && !hit; j++) for (let i = I * CELL; i < I * CELL + CELL; i++) { const c = j * W + i; if (cell[c] || wet[c]) { hit = true; break; } }
      if (hit) { on[J * CI + I] = 1; d.keys.push((tile.x0 / CELL + I) + ',' + (tile.z0 / CELL + J)); }
    }
    if (!d.keys.length) return;
    // land: the whole vertex grid, indexed only where cells changed
    const NV = VX * (D + 1), pos = new Float32Array(NV * 3), nor = new Float32Array(NV * 3), col = new Float32Array(NV * 3);
    const h = (i, j) => E[Math.min(D, Math.max(0, j)) * VX + Math.min(W, Math.max(0, i))];
    for (let j = 0, k = 0; j <= D; j++) for (let i = 0; i <= W; i++, k++) {
      pos[k * 3] = tile.x0 + i; pos[k * 3 + 1] = E[k]; pos[k * 3 + 2] = tile.z0 + j;
      let nx = h(i - 1, j) - h(i + 1, j), nz = h(i, j - 1) - h(i, j + 1), ny = 2; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
      const r = Math.min(1, Math.max(0, (0.86 - ny) / 0.14)); for (let q = 0; q < 3; q++) col[k * 3 + q] = GRASS[q] + (ROCK[q] - GRASS[q]) * r;
    }
    const idx = [];
    for (let J = 0; J < CJ; J++) for (let I = 0; I < CI; I++) if (on[J * CI + I]) for (let j = J * CELL; j < J * CELL + CELL; j++) for (let i = I * CELL; i < I * CELL + CELL; i++) {
      const a = j * VX + i, b = a + 1, c = a + VX, e = c + 1; idx.push(a, c, b, b, c, e);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
    d.land = new THREE.Mesh(g, paintMat()); d.land.receiveShadow = true; d.land.name = 'build-land-' + tile.n; group.add(d.land);
    // paths and water, one quad per metre
    const pp = [], pc = [], wp = [];
    for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) {
      const c = j * W + i, k = j * VX + i, x = tile.x0 + i, z = tile.z0 + j;
      if (wet[c]) { const y = p.surfaceOf(c); wp.push(x, y, z, x, y, z + 1, x + 1, y, z, x + 1, y, z, x, y, z + 1, x + 1, y, z + 1); continue; }
      const t = cell[c] & PAINT; if (!t || (cell[c] & WATER) || !PAINTED[t]) continue; const y0 = E[k] + 0.04, y1 = E[k + 1] + 0.04, y2 = E[k + VX] + 0.04, y3 = E[k + VX + 1] + 0.04;
      pp.push(x, y0, z, x, y2, z + 1, x + 1, y1, z, x + 1, y1, z, x, y2, z + 1, x + 1, y3, z + 1); for (let q = 0; q < 6; q++) pc.push(...PAINTED[t]);
    }
    if (pp.length) { const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute(pc, 3)); pg.computeVertexNormals(); d.paint = new THREE.Mesh(pg, paintMat()); d.paint.receiveShadow = true; group.add(d.paint); }
    if (wp.length) { const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.computeVertexNormals(); d.water = new THREE.Mesh(wg, water); d.water.renderOrder = 2; group.add(d.water); }
  }
  function recut() {
    touched.clear(); for (const d of drawn) for (const k of d.keys) touched.add(k);
    const sig = [...touched].sort().join(';'); if (sig === cutSig) return; cutSig = sig;
    cutTerrain(touched.size ? cutRect : null, 'build');
  }
  return {
    group,
    /** Tile n changed: draw it again soon. */
    mark(n) { dirty.add(n); },
    markAll() { for (const t of map.tiles) dirty.add(t.n); },
    /** Every frame. Redraws changed tiles at most about seven times a second. */
    update(dt, now = false) { wait -= dt; if (!dirty.size || (wait > 0 && !now)) return; wait = 0.14; for (const n of dirty) draw(map.tiles[n]); dirty.clear(); recut(); },
    dispose() { for (const d of drawn) { drop(d.land); drop(d.paint); drop(d.water); } scene.remove(group); cutTerrain(null, 'build'); },
  };
}
