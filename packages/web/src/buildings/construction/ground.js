// =============================================================================
// World — build/ground.js
// Draws shaped shared land (BUILD.md). Only the 3 m island cells that someone changed are drawn here; the island hides exactly
// those cells (world.cutTerrain), so untouched land stays the island's own and the edges meet without cracks. The new ground wears
// the island's own colours and is lit by its real shape. Lawn and wild plants follow it; ponds, brooks and falls are drawn too.
// =============================================================================
import * as THREE from 'three';
import { TERRAIN, biomeWeights } from '../../core.js';
import { W, D, VX, PAINT, WATER, SURFACE_DROP } from '../../worlds/dwamptopia/housing/home/plot.js';
import { paintMat } from '../../worlds/dwamptopia/housing/home/pieces.js';
import { fallShapes, fallMats } from '../../worlds/dwamptopia/housing/home/land.js';
import { terrainMat, waterMat } from '../../characters/look/cohesion.js';
import { REGION_IDS, lin } from '../../characters/look/palette.js';
import { CLIFFS } from '../../rendering/environment/ground.js';
import { reseat } from '../../rendering/environment/flora.js';
import { setRelief } from '../../worlds/dwamptopia/geography/lands/window.js';
import { cutTerrain } from '../../worlds/dwamptopia/geography/world.js';

const CELL = TERRAIN.CELL, NV = TERRAIN.NV, HALF = (NV - 1) * CELL / 2, CI = W / CELL, CJ = D / CELL;     // 20 x 24 island cells per tile
const ROCK = REGION_IDS.map((id) => lin(CLIFFS[id][0][0])), PAINTED = [null, ...['#c99a72', '#b9b0b4', '#c3bfd0', '#a87850', '#7d5548'].map(lin)];
const h1 = (x, z) => { const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return v - Math.floor(v); };
const wt = new Float64Array(REGION_IDS.length);
/** The rock of the banks at a spot, blended from the regions round it. */
function rockAt(x, z) { biomeWeights(x, z, wt); const c = [0, 0, 0]; ROCK.forEach((q, i) => { for (let k = 0; k < 3; k++) c[k] += q[k] * wt[i]; }); return c; }

/** Create the layer for the shared map. stage = the anime stage (its ground texture carries the island's colours). */
export function createGround(scene, map, stage) {
  const group = new THREE.Group(); group.name = 'build-ground'; scene.add(group);
  const main = stage.ground, land = terrainMat(main, { geo: true }), water = waterMat({ ground: main, own: true }), fall = fallMats();
  const drawn = new Map(), dirty = new Set(map.tiles.map((t) => t.n)), touched = new Set(), spots = []; let wait = 0, cutSig = '';
  const cutRect = { x0: -HALF, z0: -HALF, x1: HALF, z1: HALF, test: (x, z) => touched.has(Math.floor(x / CELL) + ',' + Math.floor(z / CELL)) };
  const HT = main.uniforms.uHT.value, lawn = HT.image.data;

  function drop(d) { for (const m of d.meshes) { group.remove(m); m.geometry.dispose(); } d.meshes = []; }
  const mesh = (d, g, m, C = THREE.Mesh) => { const o = new C(g, m); o.matrixAutoUpdate = false; o.raycast = () => {}; o.userData.noOutline = true; g.computeBoundingSphere(); group.add(o); d.meshes.push(o); return o; };
  const buffer = (o) => { const g = new THREE.BufferGeometry(); for (const [k, [a, n]] of Object.entries(o)) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); return g; };

  function draw(n) {
    const tile = map.at(n); let d = drawn.get(n); if (d) { drop(d); wilds(d, null); } if (!tile) { setRelief(n,[],CELL); drawn.delete(n); return; }
    if (!d) drawn.set(n, (d = { meshes: [], keys: [], spots: [], lawn: [], x0: tile.x0, z0: tile.z0, moved: false })); d.keys = []; d.spots = [];
    const far = [];
    const p = tile.plot, E = p.E, base = p.base, cell = p.cell, wet = p.wet, on = new Uint8Array(CI * CJ), bare = new Uint8Array(CI * CJ);
    for (let J = 0; J < CJ; J++) for (let I = 0; I < CI; I++) {
      let hit = false, off = false; const q = (J * VX + I) * CELL, a = E[q], b = E[q + CELL], c = E[q + CELL * VX], e = E[q + CELL * VX + CELL];
      for (let j = 0; j <= CELL; j++) for (let i = 0; i <= CELL; i++) { const k = q + j * VX + i, u = i / CELL, v = j / CELL; if (Math.abs(E[k] - base[k]) > 1e-4) hit = true; if (Math.abs(E[k] - (u + v <= 1 ? a + (b - a) * u + (c - a) * v : e + (c - e) * (1 - u) + (b - e) * (1 - v))) > 0.42) off = true; }
      for (let j = 0; j < CELL; j++) for (let i = 0; i < CELL; i++) { const k = (J * W + I) * CELL + j * W + i; if (cell[k] || wet[k]) hit = off = true; }
      if (hit) {
        const x = tile.x0 + I*CELL, z = tile.z0 + J*CELL;
        if (x < -HALF || x >= HALF || z < -HALF || z >= HALF) {
          far.push([x,z]);
          continue;
        }
        on[J * CI + I] = 1; bare[J * CI + I] = off ? 1 : 0; d.keys.push((tile.x0 / CELL + I) + ',' + (tile.z0 / CELL + J)); }
    }
    setRelief(n,far,CELL);
    if (d.keys.length || d.moved) { d.moved = d.keys.length > 0; wilds(d, tile, on, bare); }
    if (!d.keys.length && !far.length) return;
    if (d.keys.length) drawLocal(n,d,tile,E,on);
    // paint and water, one quad per metre; the depth of the water comes from the ground under each corner
    const pp = [], pc = [], wp = [], wd = [];
    for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) {
      const c = j * W + i, k = j * VX + i, x = tile.x0 + i, z = tile.z0 + j, four = [[x, z, k], [x, z + 1, k + VX], [x + 1, z, k + 1], [x + 1, z, k + 1], [x, z + 1, k + VX], [x + 1, z + 1, k + VX + 1]];
      if (wet[c]) { const y = p.surfaceOf(c); for (const [a, b, v] of four) { wp.push(a, y, b); wd.push(E[v] > y + SURFACE_DROP + 0.3 ? 0.5 : y - E[v]); } continue; }
      const t = cell[c] & PAINT; if (!t || (cell[c] & WATER) || !PAINTED[t]) continue;
      if (t === 4) for (let s = 0; s < 2; s++) strip(pp, pc, E, x, z, k, 0, s / 2 + 0.02, 1, s / 2 + 0.48, PAINTED[4], 0.86 + 0.24 * h1(Math.floor(x / 3) * 3, z * 2 + s));       // planks: two boards a metre
      else if (t === 3) strip(pp, pc, E, x, z, k, 0.05, 0.05, 0.95, 0.95, PAINTED[3], 0.88 + 0.2 * h1(x, z));                                                                 // flagstones with a joint of earth between them
      else strip(pp, pc, E, x, z, k, 0, 0, 1, 1, PAINTED[t], 0.95 + 0.08 * h1(x, z));
    }
    if (pp.length) { const q = buffer({ position: [pp, 3], color: [pc, 3] }); q.computeVertexNormals(); mesh(d, q, paintMat()).receiveShadow = true; }
    if (wp.length) { const q = mesh(d, buffer({ position: [wp, 3], aD: [wd, 1] }), water); q.renderOrder = -1; }
    if (p.water.edges.length) {
      const o = fallShapes(p, tile.x0, tile.z0, d.spots); if (o.idx.length) { const q = buffer({ position: [o.pos, 3], aF: [o.f, 4] }); q.setIndex(o.idx); mesh(d, q, fall.sheet); }
      if (o.mp.length) mesh(d, buffer({ position: [o.mp, 3], aM: [o.ma, 4] }), fall.mist, THREE.Points).renderOrder = 2;
    }
  }
  function drawLocal(n,d,tile,E,on) {
    // land: the whole vertex grid, indexed only where cells changed
    const N = VX * (D + 1), pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), col = new Float32Array(N * 3), rock = [];
    const h = (i, j) => (i < 0 || j < 0 || i > W || j > D ? beyond(tile, i, j) : E[j * VX + i]);
    for (let j = 0; j <= 4; j++) for (let i = 0; i <= 4; i++) rock.push(rockAt(tile.x0 + i * W / 4, tile.z0 + j * D / 4));
    for (let j = 0, k = 0; j <= D; j++) for (let i = 0; i <= W; i++, k++) {
      pos[k * 3] = tile.x0 + i; pos[k * 3 + 1] = E[k]; pos[k * 3 + 2] = tile.z0 + j;
      let nx = h(i - 1, j) - h(i + 1, j), nz = h(i, j - 1) - h(i, j + 1), ny = 2; const l = Math.hypot(nx, ny, nz); nor[k * 3] = nx / l; nor[k * 3 + 1] = ny / l; nor[k * 3 + 2] = nz / l;
      const r = rock[Math.round(j * 4 / D) * 5 + Math.round(i * 4 / W)]; col[k * 3] = r[0]; col[k * 3 + 1] = r[1]; col[k * 3 + 2] = r[2];
    }
    const idx = [];
    for (let J = 0; J < CJ; J++) for (let I = 0; I < CI; I++) if (on[J * CI + I]) for (let j = J * CELL; j < J * CELL + CELL; j++) for (let i = I * CELL; i < I * CELL + CELL; i++) { const a = j * VX + i, b = a + 1, c = a + VX, e = c + 1; idx.push(a, c, b, b, c, e); }
    const g = buffer({ position: [pos, 3], normal: [nor, 3], color: [col, 3] }); g.setIndex(idx); const m = mesh(d, g, land); m.receiveShadow = true; m.name = 'build-land-' + n;
  }
  /** Height one step over the seam, so light runs on without a line. */
  function beyond(t, i, j) { const o = [...map.every()].find((q) => t.x0 + i >= q.x0 && t.x0 + i <= q.x1 && t.z0 + j >= q.z0 && t.z0 + j <= q.z1); return o ? o.plot.E[(t.z0 + j - o.z0) * VX + (t.x0 + i - o.x0)] : t.plot.E[Math.min(D, Math.max(0, j)) * VX + Math.min(W, Math.max(0, i))]; }
  function strip(P, C, E, x, z, k, u0, v0, u1, v1, c, s) {
    const at = (u, v) => (u + v <= 1 ? E[k] + (E[k + 1] - E[k]) * u + (E[k + VX] - E[k]) * v : E[k + VX + 1] + (E[k + VX] - E[k + VX + 1]) * (1 - u) + (E[k + 1] - E[k + VX + 1]) * (1 - v)) + 0.035;
    for (const [u, v] of [[u0, v0], [u0, v1], [u1, v0], [u1, v0], [u0, v1], [u1, v1]]) { P.push(x + u, at(u, v), z + v); C.push(c[0] * s, c[1] * s, c[2] * s); }
  }
  /** The lawn's ground heights and the wild plants of one tile follow it; tile null: back as they were. Where the ground is steep, wet or painted no grass grows. */
  function wilds(d, tile, on, bare) {
    for (const [k, v] of d.lawn) lawn[k] = v; if (d.lawn.length) HT.needsUpdate = true; d.lawn = [];
    if (!tile) { if (d.moved) reseat({ x0: d.x0, z0: d.z0, x1: d.x0 + W, z1: d.z0 + D }, () => 0); return; }
    const p = tile.plot, gx = (tile.x0 + HALF) / CELL, gz = (tile.z0 + HALF) / CELL, is = (A, I, J) => I >= 0 && J >= 0 && I < CI && J < CJ && A[J * CI + I] === 1;
    for (let J = 0; J <= CJ; J++) for (let I = 0; I <= CI; I++) {
      const near = [[I, J], [I - 1, J], [I, J - 1], [I - 1, J - 1]]; if (!near.some(([a, b]) => is(on, a, b))) continue;
      const k = (gz + J) * NV + gx + I; if (gx + I < 0 || gz + J < 0 || gx + I >= NV || gz + J >= NV) continue; d.lawn.push([k, TERRAIN.heights[k]]); lawn[k] = p.E[J * CELL * VX + I * CELL] - (near.some(([a, b]) => is(bare, a, b)) ? 0.9 : 0);
    }
    if (d.lawn.length) HT.needsUpdate = true;
    reseat({ x0: tile.x0, z0: tile.z0, x1: tile.x1 - 1e-3, z1: tile.z1 - 1e-3 }, (x, z, kind) => {
      const u = x - tile.x0, v = z - tile.z0, c = p.cellAt(u, v), q = Math.min(D - 1, v | 0) * VX + Math.min(W - 1, u | 0); if (kind === 'plant' && c >= 0 && (p.wet[c] || p.cell[c])) return null;
      return p.heightAt(u, v) - tri(p.base, u, v, q);
    });
  }
  const tri = (A, x, z, k) => { const u = x - Math.min(W - 1, x | 0), v = z - Math.min(D - 1, z | 0); return u + v <= 1 ? A[k] + (A[k + 1] - A[k]) * u + (A[k + VX] - A[k]) * v : A[k + VX + 1] + (A[k + VX] - A[k + VX + 1]) * (1 - u) + (A[k + 1] - A[k + VX + 1]) * (1 - v); };
  function recut() {
    touched.clear(); spots.length = 0; for (const d of drawn.values()) { for (const k of d.keys) touched.add(k); spots.push(...d.spots); }
    const sig = [...touched].sort().join(';'); if (sig === cutSig) return; cutSig = sig;
    cutTerrain(touched.size ? cutRect : null, 'build');
  }
  return {
    group, spots,
    /** Tile n changed: draw it again soon. */
    mark(n) { dirty.add(n); },
    markAll() { for (const t of map.every()) dirty.add(t.n); for (const n of drawn.keys()) dirty.add(n); },
    /** Every frame. Redraws changed tiles at most about seven times a second. */
    update(dt, now = false) {
      const u = fall.uniforms; u.uT.value = (u.uT.value + dt) % 3600; wait -= dt; if (!dirty.size || (wait > 0 && !now)) return false;
      wait = 0.14; for (const n of dirty) draw(n); dirty.clear(); recut(); return true;
    },
    dispose() { for (const [n,d] of drawn) { setRelief(n,[],CELL); drop(d); wilds(d, null); } scene.remove(group); cutTerrain(null, 'build'); },
  };
}
