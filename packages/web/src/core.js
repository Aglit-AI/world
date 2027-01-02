// =============================================================================
// Lumenreach: Shards of the Hollow Sky — core.js
// Shared kernel: event bus, constants, math, RNG/noise, pools, TERRAIN (height /
// biome queries shared by every module), the single game-state object G, game
// rules (stats, XP, inventory grants) and save/load.
// PURE JS: imports only data.js. No three.js, no DOM (window is touched only
// behind typeof guards) so it can be imported and tested in Node.
// See CONTRACT.md for the full API description.
// =============================================================================
import { titles } from './ui/title-data.js';
import { activePerk } from './mechanics/mount/perks.js';
import {
  GAME, WORLD, BIOMES, BIOME_IDS, TERRAIN_ZONES, VILLAGE, TEMPLE, UPDRAFTS,
  ELEMENTS, ELEMENT_IDS, REACTIONS, REACTION_BY_PAIR, pairKey,
  HEROES, HERO_IDS, WEAPONS, RELICS, ITEMS, RECIPES, RARITY, LEVELS, LOOM,
  ENEMIES, BOSSES, NPCS, SPEAKERS, QUESTS, GATHER, DAY_PHASES,
  WAYPOINTS, SHRINES, CAMPS, CHESTS, QUEST_OBJECTS, STRUCTURES,
  WAYPOINT_MAP, SHRINE_MAP, CAMP_MAP, QUEST_OBJECT_MAP,
} from './worlds/dwamptopia/content/data.js';
import { needsGearConversion, convertSave, gearBackupSuffix, BOOKS as BOOK_SWAP } from './worlds/dwamptopia/equipment/gearsave.js';   // pure, no imports: old saves lose their levels once (GEAR.md)
import { registerForged } from './worlds/dwamptopia/equipment/gearparts.js';   // pure, data.js only: forged weapons exist again before the bag is read
import { saveProblem } from './savecheck.js';      // pure, data.js only: strict types, limits and ids (server uses the same)

// -----------------------------------------------------------------------------
// 1. EVENT BUS
// -----------------------------------------------------------------------------
const _listeners = new Map();

/** Subscribe. Returns an unsubscribe function. */
export function on(name, fn) {
  let arr = _listeners.get(name);
  if (!arr) { arr = []; _listeners.set(name, arr); }
  arr.push(fn);
  return () => off(name, fn);
}
export function off(name, fn) {
  const arr = _listeners.get(name);
  if (!arr) return;
  const i = arr.indexOf(fn);
  if (i >= 0) arr.splice(i, 1);
}
export function once(name, fn) {
  const un = on(name, (p) => { un(); fn(p); });
  return un;
}
/** Emit synchronously. A throwing listener is logged and does not stop the others. */
export function emit(name, payload) {
  const arr = _listeners.get(name);
  if (!arr || arr.length === 0) return;
  // iterate over a snapshot only when a listener might unsubscribe during dispatch
  const list = arr.length === 1 ? arr : arr.slice();
  for (let i = 0; i < list.length; i++) {
    try { list[i](payload); } catch (err) { console.error('[bus] listener for "' + name + '" failed:', err); }
  }
}

// -----------------------------------------------------------------------------
// 2. CONSTANTS
// -----------------------------------------------------------------------------
export const C = Object.freeze({
  // world
  WORLD_SIZE: WORLD.size, WORLD_HALF: WORLD.half, SEA_LEVEL: WORLD.seaLevel,
  CELL: 3, GRID: 400,                 // terrain grid: GRID x GRID cells of CELL metres (GRID+1 vertices per side)
  DAY_LENGTH: 2400,                   // real seconds per 24 game hours; daylight/clock.js says how they are shared out
  // hero body
  HERO_RADIUS: 0.4, HERO_HEIGHT: 1.65, EYE_HEIGHT: 1.45,
  // movement (m/s, m/s^2)
  GRAVITY: 9.80665, WALK_SPEED: 5.4, SPRINT_SPEED: 8.8, SWIM_SPEED: 3.4, SWIM_FAST_SPEED: 5.2, CLIMB_SPEED: 2.5,
  GLIDE_SPEED: 9.5, GLIDE_FALL: 1.9, JUMP_SPEED: 6, CLIMB_JUMP: 2.6, AIR_CONTROL: 0.55,
  DASH_SPEED: 17, DASH_TIME: 0.26, DASH_IFRAME: 0.32, DASH_CD: 0.55,
  MAX_WALK_SLOPE: 0.84,               // rad (~48 deg): steeper ground cannot be walked up, heroes slide / climb
  CLIMB_SLOPE: 0.96,                  // rad (~55 deg): pushing into ground at least this steep starts a climb
  SWIM_DEPTH: 1.15,                   // water deeper than this = swimming; hero floats with feet at -SWIM_DEPTH+0.2
  TERMINAL_FALL: 55, FALL_DMG_SPEED: 24, FALL_DMG_PER: 0.035, // hp fraction lost per m/s above the threshold
  // stamina
  STAMINA_BASE: 100, STAMINA_REGEN: 30, STAMINA_REGEN_DELAY: 1.1,
  COST_SPRINT: 9, COST_DASH: 15, COST_CLIMB: 6.5, COST_CLIMB_JUMP: 18, COST_GLIDE: 4.5, COST_SWIM: 4, COST_SWIM_FAST: 12,
  // combat pacing
  SWITCH_CD: 1.0, CHARGE_HOLD: 0.36, COMBO_RESET: 0.9, PLUNGE_MIN_HEIGHT: 3.0,
  AURA_DUR: 9, REACTION_ICD: 0.35, COMBAT_EXIT: 6,
  HIT_IFRAME: 0.45,                   // hero invulnerability after taking a hit
  ENERGY_NORMAL: 1.2, ENERGY_CHARGED: 2.5, ENERGY_KILL: 3,
  // ranges
  ENEMY_ACTIVE_RANGE: 95, ENEMY_DESPAWN_RANGE: 125, INTERACT_RANGE: 2.8, PICKUP_RANGE: 1.4, MAGNET_RANGE: 6,
  SHARD_RANGE: 1.8, LANDMARK_VIS_RANGE: 190, BAR_RANGE: 42,
  // camera
  CAM_DIST: 5.2, CAM_DIST_MIN: 1.9, CAM_DIST_MAX: 11, CAM_PITCH_MIN: -1.25, CAM_PITCH_MAX: 1.2, CAM_FOV: 50,
  CAM_FIGHT: 1.5,                     // metres the camera eases back while foes are near
  // misc
  AUTOSAVE_SEC: 30, MAX_DT: 1 / 20, MAX_PARTY: 4,
});

// -----------------------------------------------------------------------------
// 3. MATH HELPERS (allocation free)
// -----------------------------------------------------------------------------
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => (a === b ? 0 : (v - a) / (b - a));
export const remap = (v, a, b, c, d) => c + (d - c) * clamp01((v - a) / (b - a));
/** Hermite 0..1 between edges. Works for e0 > e1 too (falling edge). */
export function smoothstep(e0, e1, x) {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}
/** Frame-rate independent exponential approach: move `a` toward `b`, `rate` ~ 1/seconds. */
export const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));
/** Move `a` toward `b` by at most `step`. */
export function approach(a, b, step) { return a < b ? Math.min(a + step, b) : Math.max(a - step, b); }
/** Wrap an angle to (-PI, PI]. */
export function wrapAngle(a) {
  a = (a + Math.PI) % TAU;
  if (a < 0) a += TAU;
  return a - Math.PI;
}
/** Shortest signed difference b - a. */
export const angleDelta = (a, b) => wrapAngle(b - a);
export const lerpAngle = (a, b, t) => a + angleDelta(a, b) * t;
export const dampAngle = (a, b, rate, dt) => a + angleDelta(a, b) * (1 - Math.exp(-rate * dt));
export const dist2 = (ax, az, bx, bz) => Math.hypot(bx - ax, bz - az);
export const distSq2 = (ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az; return dx * dx + dz * dz; };
export const dist3 = (ax, ay, az, bx, by, bz) => Math.hypot(bx - ax, by - ay, bz - az);
/** Yaw (rotation about +Y) whose forward vector (sin yaw, 0, cos yaw) points from a to b. */
export const yawTo = (ax, az, bx, bz) => Math.atan2(bx - ax, bz - az);
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeInOut = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };
export const easeOutBack = (t) => { t = clamp01(t); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
/** Is point p inside the sector at (ox,oz) facing `yaw`, radius `range`, full angle `arc`? `pad` grows the radius. */
export function inArc(ox, oz, yaw, range, arc, px, pz, pad = 0) {
  const dx = px - ox, dz = pz - oz;
  const d = Math.hypot(dx, dz);
  if (d > range + pad) return false;
  if (d < 0.6 + pad) return true; // point-blank always connects
  return Math.abs(angleDelta(yaw, Math.atan2(dx, dz))) <= arc * 0.5 + Math.atan2(pad, d);
}
/** Is point p inside the box starting at (ox,oz), extending `length` along `yaw`, total `width`? */
export function inLine(ox, oz, yaw, length, width, px, pz, pad = 0) {
  const dx = px - ox, dz = pz - oz;
  const s = Math.sin(yaw), c = Math.cos(yaw);
  const along = dx * s + dz * c;
  const side = dx * c - dz * s;
  return along >= -pad && along <= length + pad && Math.abs(side) <= width * 0.5 + pad;
}
/** Format helpers for UI. */
export const fmtInt = (n) => Math.round(n).toLocaleString('en-US');
export function fmtClock(hours) {
  const h = Math.floor(hours) % 24, m = Math.floor((hours % 1) * 60);
  return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
}

// -----------------------------------------------------------------------------
// 4. RNG + NOISE
// -----------------------------------------------------------------------------
/** String -> 32-bit seed. */
export function hashStr(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
/**
 * Seeded PRNG (mulberry32). rng() -> [0,1). Extras: rng.range(a,b), rng.int(a,b) inclusive,
 * rng.pick(arr), rng.chance(p), rng.sign(), rng.weighted(list, key='w').
 */
export function makeRng(seed) {
  let s = (typeof seed === 'string' ? hashStr(seed) : seed) >>> 0;
  const rng = () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rng.range = (a, b) => a + (b - a) * rng();
  rng.int = (a, b) => a + Math.floor(rng() * (b - a + 1));
  rng.pick = (arr) => arr[Math.floor(rng() * arr.length)];
  rng.chance = (p) => rng() < p;
  rng.sign = () => (rng() < 0.5 ? -1 : 1);
  rng.weighted = (list, key = 'w') => {
    let total = 0;
    for (let i = 0; i < list.length; i++) total += list[i][key] || 0;
    let r = rng() * total;
    for (let i = 0; i < list.length; i++) { r -= list[i][key] || 0; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  };
  return rng;
}
/** Shared non-deterministic RNG for gameplay rolls (crits, drops). Same extras as makeRng. */
export const rand = makeRng((Date.now() ^ 0x9E3779B9) >>> 0);

/** Integer lattice hash -> [0,1). */
export function hash2(ix, iz, seed = 0) {
  let h = Math.imul(ix | 0, 374761393) ^ Math.imul(iz | 0, 668265263) ^ Math.imul((seed | 0) + 1, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
/** Smooth value noise, [0,1). */
export function valueNoise2(x, z, seed = 0) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz, seed), b = hash2(ix + 1, iz, seed), c = hash2(ix, iz + 1, seed), d = hash2(ix + 1, iz + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
/** Fractal value noise normalised to [0,1]. */
export function fbm2(x, z, octaves = 4, seed = 0, lacunarity = 2, gain = 0.5) {
  let amp = 1, sum = 0, norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += amp * valueNoise2(x, z, seed + o * 17);
    norm += amp; amp *= gain; x *= lacunarity; z *= lacunarity;
  }
  return sum / norm;
}
/** Ridged fractal noise, [0,1], sharp crests. */
export function ridge2(x, z, octaves = 3, seed = 0) {
  let amp = 1, sum = 0, norm = 0;
  for (let o = 0; o < octaves; o++) {
    const n = 1 - Math.abs(valueNoise2(x, z, seed + o * 31) * 2 - 1);
    sum += amp * n * n; norm += amp; amp *= 0.5; x *= 2; z *= 2;
  }
  return sum / norm;
}

// -----------------------------------------------------------------------------
// 5. OBJECT POOL
// -----------------------------------------------------------------------------
/**
 * makePool(create, reset?) -> { get(), release(obj), releaseAll(), active:[], free:[] }
 * `active` is a dense array you may iterate (iterate backwards if you release while iterating).
 * Objects get a hidden `_pi` index; do not touch it.
 */
export function makePool(create, reset) {
  const pool = {
    active: [], free: [],
    get() {
      const o = pool.free.length ? pool.free.pop() : create();
      o._pi = pool.active.length;
      pool.active.push(o);
      if (reset) reset(o);
      return o;
    },
    release(o) {
      const i = o._pi;
      if (i === undefined || i < 0 || pool.active[i] !== o) return;
      const last = pool.active.pop();
      if (last !== o) { pool.active[i] = last; last._pi = i; }
      o._pi = -1;
      pool.free.push(o);
    },
    releaseAll() { while (pool.active.length) pool.release(pool.active[pool.active.length - 1]); },
  };
  return pool;
}

// -----------------------------------------------------------------------------
// 6. TERRAIN  (ground truth for every module; world.js builds its meshes from it)
// -----------------------------------------------------------------------------
const N = C.GRID, CELL = C.CELL, HALF = C.WORLD_HALF, NV = N + 1;
const BIOME_COUNT = BIOME_IDS.length;
const BIOME_SHARP = 13;
const BI = {}; BIOME_IDS.forEach((id, i) => { BI[id] = i; });

/** Terrain grid. heights[iz * (GRID+1) + ix] is the height at x = -HALF + ix*CELL, z = -HALF + iz*CELL. */
export const TERRAIN = { N, CELL, NV, heights: null, biome: null, ready: false, minH: 0, maxH: 0, patch: null, patches: [], open: null };
TERRAIN.far = null;                 // the wide world outside this square (src/worlds/dwamptopia/geography/lands/shape.js, WORLD.md)
/** The homestead (HOME.md): the one lot whose land players may shape. Nothing is scattered on it. src/home/ sets TERRAIN.patch
 *  = { x0, z0, x1, z1, at(x, z) -> height, waterAt(x, z) -> depth } while shaped land is live; without it the lot is natural ground. */
export const HOME_LOT = Object.freeze({ x0: -48, z0: 381, x1: 12, z1: 453 });
const inPatch = (x, z) => { const p = TERRAIN.patch; return p !== null && x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1; };
/** Shaped land at (x,z) or null: the homestead patch, else a start-area tile from TERRAIN.patches (BUILD.md, same shape as patch). */
export function patchAt(x, z) {
  if (TERRAIN.patch !== null && inPatch(x, z)) return TERRAIN.patch;
  const ps = TERRAIN.patches;
  for (let i = 0; i < ps.length; i++) { const p = ps[i]; if (x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1) return p; }
  return TERRAIN.open === null ? null : TERRAIN.open(x, z);     // shaped stretches of open land, found by grid square (src/build/)
}

const _w = new Float64Array(BIOME_COUNT);

/**
 * Soft biome weights at (x,z). Fills `out` (length BIOME_IDS.length, same order, sums to 1) and returns it.
 * Analytic (does not need buildTerrain) but not cheap: use for mesh building, not per-frame queries.
 */
export function biomeWeights(x, z, out = _w) {
  if (TERRAIN.far !== null && !inSquare(x, z, -60)) return TERRAIN.far.weights(x, z, out);
  const wx = x + (fbm2(x * 0.0035 + 11.3, z * 0.0035 + 7.1, 3, 101) - 0.5) * 150;
  const wz = z + (fbm2(x * 0.0035 - 5.7, z * 0.0035 + 19.9, 3, 202) - 0.5) * 150;
  let sum = 0;
  for (let i = 0; i < BIOME_COUNT; i++) {
    const anchors = BIOMES[BIOME_IDS[i]].anchors;
    let best = -9;
    for (let a = 0; a < anchors.length; a++) {
      const s = 1 - Math.hypot(wx - anchors[a].x, wz - anchors[a].z) / anchors[a].r;
      if (s > best) best = s;
    }
    const w = Math.exp(BIOME_SHARP * best);
    out[i] = w; sum += w;
  }
  for (let i = 0; i < BIOME_COUNT; i++) out[i] /= sum;
  return out;
}

function terrace(t, step, flat) {
  const k = t / step, f = Math.floor(k), r = k - f;
  const s = clamp01((r - flat) / (1 - flat));
  return (f + s * s * (3 - 2 * s)) * step;
}

/** Height from the biome blend + island mask only (no zones). */
function blendHeight(x, z, w = biomeWeights(x, z, _w)) {
  const n1 = fbm2(x * 0.004, z * 0.004, 4, 1);
  const n2 = fbm2(x * 0.013, z * 0.013, 3, 2);
  const n3 = fbm2(x * 0.05, z * 0.05, 2, 3);
  const rg = ridge2(x * 0.009, z * 0.009, 3, 4);
  let h = 0;
  h += w[BI.meadow] * (6 + 15 * n1 + 5 * n2 + 1.0 * n3);
  h += w[BI.highlands] * (34 + 44 * n1 + 16 * rg + 2 * n3);
  if (w[BI.marsh] > 0.001) {
    const pool = smoothstep(0.5, 0.66, fbm2(x * 0.028 + 50, z * 0.028 + 50, 2, 5));
    h += w[BI.marsh] * (0.7 + 4.2 * n2 - 3.8 * pool + 0.4 * n3);
  }
  if (w[BI.badlands] > 0.001) {
    h += w[BI.badlands] * (terrace(12 + 54 * n1 + 12 * n2, 10, 0.72) + 1.5 * n3);
  }
  if (w[BI.peak] > 0.001) {
    const cone = clamp01(1 - Math.hypot(x - WORLD.peak.x, z - WORLD.peak.z) / 245);
    h += w[BI.peak] * (40 + (WORLD.peak.height - 44) * Math.pow(cone, 1.55) + 22 * rg * (0.35 + 0.65 * cone) + 3 * n3);
  }
  h += w[BI.crown] * (40 + 14 * n1 + 4 * n2);
  // island mask: sink everything below the sea toward the rim of the map
  const dc = Math.hypot(x, z) + (fbm2(x * 0.006 + 100, z * 0.006 + 100, 3, 9) - 0.5) * 150;
  const mask = smoothstep(WORLD.islandOuter, WORLD.islandInner, dc);
  return lerp(-16, h, mask);
}

// Terrain zones: explicit (data) + pads derived from landmarks. Heights with h:null resolve lazily.
let _zones = null;
function padKindRadius(kind) {
  switch (kind) {
    case 'windmill': return 9; case 'workshop': return 10; case 'lighthouse': return 7; case 'boardwalk': return 12;
    case 'forgeRuin': return 12; case 'ruinArch': return 6; case 'tent': return 6; case 'stall': return 6;
    case 'jetty': return 0; // a pier over the shore: no pad
    default: return 6;
  }
}
function buildZones() {
  const zones = [];
  const add = (z) => zones.push(z);
  for (const z of TERRAIN_ZONES) add(Object.assign({}, z));
  for (const w of WAYPOINTS) add({ type: 'flat', id: w.id, x: w.x, z: w.z, r: 4.5, fall: 7, h: null });
  for (const s of SHRINES) add({ type: 'flat', id: s.id, x: s.x, z: s.z, r: 10, fall: 10, h: null });
  for (const c of CAMPS) add({ type: 'flat', id: c.id, x: c.x, z: c.z, r: c.r || 12, fall: 10, h: null });
  for (const s of STRUCTURES) if (padKindRadius(s.kind) > 0) add({ type: 'flat', id: s.id, x: s.x, z: s.z, r: padKindRadius(s.kind), fall: 8, h: null });
  for (const id in NPCS) {
    const n = NPCS[id];
    if (Math.hypot(n.x - VILLAGE.x, n.z - VILLAGE.z) > VILLAGE.radius) add({ type: 'flat', id: 'npc_' + id, x: n.x, z: n.z, r: 4, fall: 6, h: null });
  }
  return zones;
}
function applyZone(zn, x, z, h, upTo) {
  if (zn.type === 'flat') {
    const d = Math.hypot(x - zn.x, z - zn.z);
    if (d >= zn.r + zn.fall) return h;
    if (zn._h === undefined) zn._h = zn.h !== null && zn.h !== undefined ? zn.h : rawHeightUpTo(zn.x, zn.z, upTo) + (zn.dh || 0);
    return lerp(h, zn._h, smoothstep(zn.r + zn.fall, zn.r, d));
  }
  if (zn.type === 'ramp') {
    const ax = zn.x1 - zn.x0, az = zn.z1 - zn.z0;
    const len2 = ax * ax + az * az;
    let t = ((x - zn.x0) * ax + (z - zn.z0) * az) / len2;
    t = clamp01(t);
    const px = zn.x0 + ax * t, pz = zn.z0 + az * t;
    const d = Math.hypot(x - px, z - pz);
    if (d >= zn.w + zn.fall) return h;
    if (zn._h0 === undefined) zn._h0 = zn.h0 !== null && zn.h0 !== undefined ? zn.h0 : rawHeightUpTo(zn.x0, zn.z0, upTo);
    return lerp(h, lerp(zn._h0, zn.h1, t), smoothstep(zn.w + zn.fall, zn.w, d));
  }
  return h;
}
/** Height with only the first `count` zones applied (used to resolve h:null pads against what lies beneath). */
function rawHeightUpTo(x, z, count) {
  let h = blendHeight(x, z);
  for (let i = 0; i < count; i++) h = applyZone(_zones[i], x, z, h, i);
  return h;
}
/**
 * Analytic terrain height (slow: many noise octaves). Identical to the grid at grid vertices.
 * Use heightAt() at runtime; this exists for tools and for sampling off the grid during generation.
 */
export function terrainHeightRaw(x, z) {
  if (!_zones) _zones = buildZones();
  return Math.max(-30, rawHeightUpTo(x, z, _zones.length));
}

/**
 * Build the height + biome grids. Synchronous (~0.3-0.8 s). Call once at boot (main.js) before any heightAt.
 * onProgress(frac) is called every 20 rows. Safe to call twice (no-op).
 */
export function buildTerrain(onProgress) {
  if (TERRAIN.ready) return TERRAIN;
  if (!_zones) _zones = buildZones();
  const heights = new Float32Array(NV * NV);
  const biome = new Uint8Array(NV * NV);
  // Cull zones once per row. Preserve the source index and order for
  // overlapping pads and ramps whose bases depend on earlier zones.
  const spans = _zones.map((zone, i) => {
    const ramp = zone.type === 'ramp';
    const r = (ramp ? zone.w : zone.r) + zone.fall;
    return { i, zone,
      x0: (ramp ? Math.min(zone.x0, zone.x1) : zone.x) - r,
      x1: (ramp ? Math.max(zone.x0, zone.x1) : zone.x) + r,
      z0: (ramp ? Math.min(zone.z0, zone.z1) : zone.z) - r,
      z1: (ramp ? Math.max(zone.z0, zone.z1) : zone.z) + r };
  });
  let minH = Infinity, maxH = -Infinity;
  for (let iz = 0; iz < NV; iz++) {
    const z = -HALF + iz * CELL;
    const row = spans.filter(b => z >= b.z0 && z <= b.z1);
    for (let ix = 0; ix < NV; ix++) {
      const x = -HALF + ix * CELL;
      // Read the biome label before applying pads can reuse the scratch weights.
      const w = biomeWeights(x, z, _w);
      let bi = 0, bw = -1;
      for (let i = 0; i < BIOME_COUNT; i++) if (w[i] > bw) { bw = w[i]; bi = i; }
      biome[iz * NV + ix] = bi;
      let h = blendHeight(x, z, w);
      for (let j = 0; j < row.length; j++) {
        const b = row[j];
        if (x >= b.x0 && x <= b.x1) h = applyZone(b.zone, x, z, h, b.i);
      }
      h = Math.max(-30, h);
      heights[iz * NV + ix] = h;
      if (h < minH) minH = h;
      if (h > maxH) maxH = h;
    }
    if (onProgress && iz % 20 === 0) onProgress(iz / NV);
  }
  TERRAIN.heights = heights; TERRAIN.biome = biome; TERRAIN.minH = minH; TERRAIN.maxH = maxH; TERRAIN.ready = true;
  if (onProgress) onProgress(1);
  return TERRAIN;
}

/**
 * Ground height at (x,z), metres. Interpolates the grid with the SAME triangulation world.js must use:
 * cell corners a=(ix,iz) b=(ix+1,iz) c=(ix,iz+1) d=(ix+1,iz+1); triangles (a,c,b) and (b,c,d) (diagonal b-c).
 * Outside the map it returns the deep-sea floor. Builds the terrain on first use if main.js has not.
 */
export function heightAt(x, z) {
  if (!TERRAIN.ready) buildTerrain();
  const sp = patchAt(x, z); if (sp !== null) return sp.at(x, z);
  let fx = (x + HALF) / CELL, fz = (z + HALF) / CELL;
  if (fx < 0 || fz < 0 || fx > N || fz > N) return TERRAIN.far !== null ? TERRAIN.far.heightAt(x, z) : -16;
  let ix = fx | 0, iz = fz | 0;
  if (ix >= N) ix = N - 1;
  if (iz >= N) iz = N - 1;
  const u = fx - ix, v = fz - iz;
  const hts = TERRAIN.heights, i0 = iz * NV + ix;
  const a = hts[i0], b = hts[i0 + 1], c = hts[i0 + NV], d = hts[i0 + NV + 1];
  return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}

const _n = { x: 0, y: 1, z: 0 };
/** Smoothed unit ground normal at (x,z). Fills and returns `out` ({x,y,z}); default is a shared scratch object. */
export function normalAt(x, z, out = _n) {
  const e = patchAt(x, z) !== null ? 0.5 : 1.5;                                   // shaped land has 1 m banks
  const dx = heightAt(x + e, z) - heightAt(x - e, z);
  const dz = heightAt(x, z + e) - heightAt(x, z - e);
  const inv = 1 / Math.hypot(dx, 2 * e, dz);
  out.x = -dx * inv; out.y = 2 * e * inv; out.z = -dz * inv;
  return out;
}
/** Ground slope in radians (0 = flat, PI/2 = vertical). */
export function slopeAt(x, z) {
  const fine = patchAt(x, z) !== null, e = fine ? 0.5 : 1.2;
  const dx = heightAt(x + e, z) - heightAt(x - e, z);
  const dz = heightAt(x, z + e) - heightAt(x, z - e);
  const s = Math.atan(Math.hypot(dx, dz) / (2 * e));
  return fine && s >= C.MAX_WALK_SLOPE && s < C.CLIMB_SLOPE + 0.01 ? C.CLIMB_SLOPE + 0.01 : s;   // shaped banks are walkable or climbable, never neither
}
/** Biome id at (x,z) (nearest grid vertex). */
export function biomeAt(x, z) {
  if (!TERRAIN.ready) buildTerrain();
  if (TERRAIN.far !== null && !inSquare(x, z)) return TERRAIN.far.biomeAt(x, z);
  const ix = clamp(Math.round((x + HALF) / CELL), 0, N), iz = clamp(Math.round((z + HALF) / CELL), 0, N);
  return BIOME_IDS[TERRAIN.biome[iz * NV + ix]];
}
/** Depth of water above the ground at (x,z); 0 on dry land. */
export function waterDepthAt(x, z) {
  const water=G.sys.real?.water;
  if(water?.local(x,z))return water.depthAt(x,z)??0;
  const h = heightAt(x, z);
  return h < C.SEA_LEVEL ? C.SEA_LEVEL - h : 0;
}
/** True if (x,z) is inside the first island's square. */
export const inSquare = (x, z, pad = 0) => x > -HALF + pad && x < HALF - pad && z > -HALF + pad && z < HALF - pad;
/** True if (x,z) is inside the playable world: that square and the open part of the wide world. */
export const inWorld = (x, z, pad = 0) => inSquare(x, z, pad) || (TERRAIN.far !== null && TERRAIN.far.open(x, z, pad));
/** Metres inside the edge of the village's paved lanes and squares (VILLAGE.lanes, greens); negative outside, -99 far away. */
export function laneInside(x, z) {
  let best = -99;
  if (Math.hypot(x - VILLAGE.x, z - VILLAGE.z) > VILLAGE.radius + 4) return best;
  for (const g of VILLAGE.greens) best = Math.max(best, g.r - Math.hypot(x - g.x, z - g.z));
  for (const l of VILLAGE.lanes) for (let i = 0; i < l.pts.length - 1; i++) {
    const a = l.pts[i], b = l.pts[i + 1], ax = b[0] - a[0], az = b[1] - a[1];
    const t = clamp01(((x - a[0]) * ax + (z - a[1]) * az) / (ax * ax + az * az));
    best = Math.max(best, l.w - Math.hypot(x - a[0] - ax * t, z - a[1] - az * t));
  }
  return best;
}
/**
 * Footstep / material surface at (x,z): 'water' | 'sand' | 'stone' | 'wood' | 'snow' | 'mud' | 'grass'.
 */
export function surfaceAt(x, z) {
  const h = heightAt(x, z);
  if (h < -0.05) return 'water';
  const sp = patchAt(x, z); if (sp !== null && sp.waterAt(x, z) > 0.05) return 'water';
  if (laneInside(x, z) > -0.3) return 'stone';
  if (Math.hypot(x - TEMPLE.x, z - TEMPLE.z) < TEMPLE.plateauR + 4) return 'stone';
  const b = biomeAt(x, z);
  if (h < 1.3 && b !== 'marsh') return 'sand';
  if (slopeAt(x, z) > 0.7) return 'stone';
  return BIOMES[b].surface;
}
/**
 * March a ray against the terrain. Returns the distance to the first hit (0..maxDist) or -1.
 * Direction need not be normalised (distance is then in units of |d|).
 */
export function raycastTerrain(ox, oy, oz, dx, dy, dz, maxDist) {
  const step = 1.2;
  let prev = 0;
  if (oy < heightAt(ox, oz)) return 0;
  for (let t = step; t <= maxDist + step; t += step) {
    const tt = t > maxDist ? maxDist : t;
    const y = oy + dy * tt;
    if (y < heightAt(ox + dx * tt, oz + dz * tt)) {
      let lo = prev, hi = tt;
      for (let i = 0; i < 6; i++) {
        const mid = (lo + hi) * 0.5;
        if (oy + dy * mid < heightAt(ox + dx * mid, oz + dz * mid)) hi = mid; else lo = mid;
      }
      return lo;
    }
    prev = tt;
    if (tt === maxDist) break;
  }
  return -1;
}
/** Updraft covering (x,z) (data UPDRAFTS entry) or null. */
export function updraftAt(x, z) {
  for (let i = 0; i < UPDRAFTS.length; i++) {
    const u = UPDRAFTS[i];
    const dx = x - u.x, dz = z - u.z;
    if (dx * dx + dz * dz < u.r * u.r) return u;
  }
  return null;
}

// Reserved circles: spots where world.js must NOT scatter trees/rocks (landmarks, pads, village, arena).
let _reserved = null;
/** [{x,z,r,id}] built lazily from data. */
export function reservedZones() {
  if (_reserved) return _reserved;
  const r = [];
  r.push({ id: 'village', x: VILLAGE.x, z: VILLAGE.z, r: VILLAGE.radius });
  r.push({ id: 'temple', x: TEMPLE.x, z: TEMPLE.z, r: TEMPLE.plateauR + 6 });
  for (const z of TERRAIN_ZONES) if (z.type === 'flat' && z.id !== 'village' && z.id !== 'crown') r.push({ id: z.id, x: z.x, z: z.z, r: z.r });
  const cw = TEMPLE.causeway, steps = 14;
  for (let i = 0; i <= steps; i++) r.push({ id: 'causeway', x: lerp(cw.x0, cw.x1, i / steps), z: lerp(cw.z0, cw.z1, i / steps), r: cw.width + 3 });
  for (const w of WAYPOINTS) r.push({ id: w.id, x: w.x, z: w.z, r: 6 });
  for (const s of SHRINES) r.push({ id: s.id, x: s.x, z: s.z, r: 13 });
  for (const c of CAMPS) r.push({ id: c.id, x: c.x, z: c.z, r: (c.r || 12) + 2 });
  for (const c of CHESTS) r.push({ id: c.id, x: c.x, z: c.z, r: 2.5 });
  for (const s of STRUCTURES) r.push({ id: s.id, x: s.x, z: s.z, r: Math.max(4, padKindRadius(s.kind)) + 2 });
  for (const q of QUEST_OBJECTS) r.push({ id: q.id, x: q.x, z: q.z, r: 2.5 });
  for (const id in NPCS) r.push({ id: 'npc_' + id, x: NPCS[id].x, z: NPCS[id].z, r: 3.5 });
  for (const u of UPDRAFTS) r.push({ id: u.id, x: u.x, z: u.z, r: u.r });
  _reserved = r;
  return r;
}
/** True if (x,z) is within `pad` of any reserved circle. */
export function isReserved(x, z, pad = 0) {
  if (x > HOME_LOT.x0 - pad && x < HOME_LOT.x1 + pad && z > HOME_LOT.z0 - pad && z < HOME_LOT.z1 + pad) return true;
  const r = reservedZones();
  for (let i = 0; i < r.length; i++) {
    const dx = x - r[i].x, dz = z - r[i].z, rr = r[i].r + pad;
    if (dx * dx + dz * dz < rr * rr) return true;
  }
  return false;
}

let _gather = null;
/**
 * Deterministic gather nodes expanded from data GATHER: [{ id, item, x, z, model, respawn, yield:[min,max], biome }].
 * Requires the terrain (builds it if needed). Cached.
 */
export function gatherNodes() {
  if (_gather) return _gather;
  if (!TERRAIN.ready) buildTerrain();
  const out = [];
  for (let gi = 0; gi < GATHER.length; gi++) {
    const g = GATHER[gi];
    const rng = makeRng(WORLD.seed * 31 + gi * 977);
    const anchors = BIOMES[g.biome].anchors;
    let placed = 0, tries = 0;
    while (placed < g.count && tries < 6000) {
      tries++;
      const a = anchors[Math.floor(rng() * anchors.length)];
      const ang = rng() * TAU, rad = Math.sqrt(rng()) * a.r * 1.05;
      const x = a.x + Math.sin(ang) * rad, z = a.z + Math.cos(ang) * rad;
      if (!inWorld(x, z, 20) || biomeAt(x, z) !== g.biome) continue;
      const h = heightAt(x, z);
      if (h < g.minH || h > g.maxH || slopeAt(x, z) > g.maxSlope) continue;
      if (isReserved(x, z, 3)) continue;
      if (g.shore) {
        let wet = false;
        for (let k = 0; k < 8 && !wet; k++) wet = heightAt(x + Math.sin(k * 0.785) * 6, z + Math.cos(k * 0.785) * 6) < -0.3;
        if (!wet) continue;
      }
      let ok = true;
      for (let i = out.length - 1; i >= 0 && ok; i--) if (distSq2(out[i].x, out[i].z, x, z) < 64) ok = false;
      if (!ok) continue;
      out.push({ id: 'g' + gi + '_' + placed, item: g.item, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, model: g.model, respawn: g.respawn, yield: g.yield, biome: g.biome });
      placed++;
    }
  }
  _gather = out;
  return out;
}

// -----------------------------------------------------------------------------
// 7. GAME STATE
// -----------------------------------------------------------------------------
/** Fresh input-agnostic intent object (input.js fills it every frame; everything else only reads). */
export function createIntent() {
  return {
    moveX: 0, moveZ: 0,           // -1..1, camera relative: +X = right, +Z = forward (away from the camera)
    lookX: 0, lookY: 0,           // radians to add to camera yaw / pitch THIS frame (sensitivity already applied)
    zoom: 0,                      // camera distance delta this frame (metres, + = out)
    jump: false, jumpHeld: false, // edge / level
    sprint: false, dash: false,   // level / edge (sprint pressed this frame)
    attack: false, attackHeld: false, attackHeldT: 0, attackReleased: false,
    skill: false, ult: false,     // edges
    interact: false, interactHeld: false, // edge / level
    switchTo: 0,                  // edge: 0 = none, 1..4 = party slot
    dropHeld: false,              // sustained vertical movement underwater
    lockOn: false, drop: false,   // edges (toggle target lock / let go of a climb, cancel glide)
    menu: null,                   // edge: null | 'pause' | 'map' | 'character' | 'inventory' | 'quests' | 'starcall'
    confirm: false, cancel: false, // edges (menus, dialogue)
    device: 'kbm',                // 'kbm' | 'touch' | 'gamepad' (last used)
    pointerLocked: false,
  };
}
/** Zero the per-frame (edge / delta) fields. input.js calls this in endFrame(). */
export function clearIntentEdges(i) {
  i.lookX = 0; i.lookY = 0; i.zoom = 0;
  i.jump = false; i.dash = false; i.attack = false; i.attackReleased = false;
  i.skill = false; i.ult = false; i.interact = i.interactHeld = false; i.switchTo = 0;
  i.lockOn = false; i.drop = false; i.menu = null; i.confirm = false; i.cancel = false;
}

function defaultSettings() {
  // Invert the slider’s v^1.5 curve to reduce default music gain by 30%.
  return { master: 0.8, music: 0.6 * 0.7 ** (2 / 3), sfx: 0.85, sens: 1.0, invertY: false, quality: 'high', rainEffects: 'auto', shake: 1.0,
           friendlyFire: true, dmgNumbers: true, touch: 'auto', autoTarget: true, showFps: false, fps: 'auto' };
}
function freshHero(id) {
  return { id, unlocked: false, level: 1, xp: 0, hp: 1, energy: 0, weapon: null, relics: { charm: null, sigil: null },
           skillLv: 1, ultLv: 1, skillCd: 0, ultCd: 0 };
}
function freshPersistent() {
  const heroes = {};
  for (const id of HERO_IDS) heroes[id] = freshHero(id);
  return {
    party: { members: [], active: 0, heroes },
    inv: { glint: 0, starseeds: 0, shards: 0, items: {}, weapons: [], relics: [], recipes: {}, nextUid: 1 },
    quests: { active: {}, done: {}, tracked: null, flags: {} },
    world: { waypoints: {}, chests: {}, shards: {}, shardsTotal: 0, shrines: {}, camps: {}, campsEver: {}, gather: {},
             questObjects: {}, loomLevel: 0, bosses: {}, shop: {}, shopDay: 0, areas: {}, lastWaypoint: null, gear: 1 },
    starcall: { pity5: 0, pity4: 0, total: 0, history: [] },
    commissions: { day: 0, list: [], bonusClaimed: false },
    stats: { kills: 0, chests: 0, reactions: 0, calls: 0, deaths: 0, cooked: 0, bossKills: 0 },
  };
}

/**
 * THE game state. One object, mutated in place, never replaced (modules may keep references to sub-objects
 * EXCEPT the persistent slices party/inv/quests/world/starcall/commissions/stats, which newGame()/applySave()
 * replace wholesale: always reach those through G.<slice>).
 * Ownership of each field is listed in CONTRACT.md.
 */
export const G = {
  version: GAME.saveVersion,
  mode: 'boot',                 // 'boot' | 'title' | 'play' | 'dialogue' | 'menu' | 'dead'   (change only via setMode)
  menu: null,                   // id of the open menu while mode === 'menu' (ui.js)
  time: { now: 0, dt: 0, frame: 0, hours: 8, day: 1, phase: 'day', scale: 1, playSec: 0, hitstop: 0 },
  three: { renderer: null, scene: null, camera: null, canvas: null },
  sys: { world: null, player: null, input: null, combat: null, enemies: null, fx: null, audio: null, quests: null, ui: null },
  intent: createIntent(),
  settings: defaultSettings(),
  env: { biome: 'meadow', weather: 'clear', weatherT: 120, wetness: 0, night: 0, light: 1,
         windX: 0.7, windZ: 0.3, sunX: 0.3, sunY: 0.8, sunZ: 0.5, area: null, inVillage: true, indoors: false },
  cam: { yaw: Math.PI, pitch: 0.2, dist: C.CAM_DIST, x: 0, y: 0, z: 0, fx: 0, fy: 0, fz: -1,
         shake: 0, focus: null, fov: C.CAM_FOV },
  player: {
    heroId: 'sorrel', pos: { x: WORLD.spawn.x, y: 0, z: WORLD.spawn.z }, vel: { x: 0, y: 0, z: 0 }, yaw: WORLD.spawn.yaw,
    state: 'ground',            // 'ground' | 'air' | 'glide' | 'climb' | 'swim' | 'dash' | 'action' | 'plunge' | 'hitstun' | 'dead'
    grounded: true, moving: false, sprinting: false, speed: 0, airTime: 0, fallStart: 0,
    stamina: C.STAMINA_BASE, maxStamina: C.STAMINA_BASE, staminaLockT: 0,
    action: null,               // current combat action info (see CONTRACT: ActionInfo) or null
    combo: 0, comboT: 0, iframeT: 0, hitstunT: 0, switchCdT: 0, dashCdT: 0,
    targetId: 0, lockOn: false, // current auto/locked target enemy id (combat.js picks; 0 = none)
    aimX: 0, aimY: 0, aimZ: 1,  // unit aim direction for projectiles (combat.js fills at action start)
    safeX: WORLD.spawn.x, safeZ: WORLD.spawn.z, // last dry, walkable position (for drowning / falling out of the world)
    model: null,                // THREE.Group of the active hero (player.js)
  },
  // party-wide runtime combat state (combat.js)
  partyFx: { shield: null, buffs: [], statuses: {}, infuse: {} },
  combat: { inCombat: false, lastT: -99, hits: 0 },
  boss: { active: false, id: null, enemy: null, phase: 0, name: '', title: '' },
  enemies: [],                  // live enemies (enemies.js)
  projectiles: [],              // live projectiles (combat.js; fx.js renders)
  npcs: [],                     // live NPC entities (quests.js)
  interactables: [],            // live interactables (quests.js)
  focusChoices: [],             // in-range World actions in HUD order
  numberedChoices: [],          // only actions competing for F, in shortcut order
  pendingChoice: null,          // displayed action requested before the next frame
  focus: null,                  // interactable currently offered to the player (quests.js) or null
  strikeTargets: [],            // things hero attacks can hit besides enemies (quests.js owns; combat.js tests) - see CONTRACT
  dialogue: { active: false, id: null, npcId: null, index: 0, speaker: '', name: '', color: '#ffffff', text: '', choices: null },
  // --- persistent slices (saved) ---
  party: null, inv: null, quests: null, world: null, starcall: null, commissions: null, stats: null,
};
Object.assign(G, freshPersistent());

/** Change G.mode and emit 'mode:changed' { mode, prev }. No-op if unchanged. */
export function setMode(mode) {
  if (G.mode === mode) return;
  const prev = G.mode;
  G.mode = mode;
  if (mode !== 'menu') G.menu = null;
  emit('mode:changed', { mode, prev });
}

// -----------------------------------------------------------------------------
// 8. RULES (pure game logic shared by several modules)
// -----------------------------------------------------------------------------
/** XP needed to go from `level` to level+1. */
export function xpToNext(level) {
  const k = level - 1, c = LEVELS.heroXp;
  return Math.round(c.a + c.b * k + c.c * k * k);
}
/** Base damage of reaction bursts / DoTs for an attacker of this level. */
export const reactionBase = (level) => 12 + 6 * level + 0.12 * level * level;
/** Fraction of damage that gets through `def` when the attacker has `attackerLevel`. */
export const defFactor = (def, attackerLevel) => 1 - def / (def + 150 + 10 * attackerLevel);
/** Reaction definition for two element ids, or null (same element, 'none', unknown). */
export function reactionFor(a, b) {
  if (!a || !b || a === b || a === 'none' || b === 'none') return null;
  const id = REACTION_BY_PAIR[pairKey(a, b)];
  return id ? REACTIONS[id] : null;
}
/** Damage multiplier of an attack of `element` against an enemy elemental shield of `shieldElement`. */
export function shieldMult(element, shieldElement) {
  if (!element || element === 'none') return 0.5;
  if (element === shieldElement) return 0.25;
  const s = ELEMENTS[shieldElement];
  return s && s.weakTo.indexOf(element) >= 0 ? 2.2 : 1;
}

/** Multiplier applied to skill / ultimate damage for a technique level (1..LEVELS.maxSkill). */
export const skillScale = (lv) => 1 + LEVELS.skillGrowth * (lv - 1);
/** Energy an ultimate needs (HEROES[id].ult.cost). */
export const ultCost = (heroId) => HEROES[heroId].ult.cost;
/** Effective skill / ultimate cooldown in seconds for a hero (after skillCdr). which = 'skill' | 'ult'. */
export const cooldownOf = (heroId, which) => HEROES[heroId][which].cd * (1 - heroStats(heroId).skillCdr);

/** Enemy or boss definition by id. */
export function enemyDef(id) { return ENEMIES[id] || BOSSES[id] || null; }
/**
 * Level-scaled enemy stats. Fills `out` (or a new object): { maxHp, atk, def, xp, glintMin, glintMax, level }.
 */
export function enemyStats(def, level, out = {}) {
  const k = level - 1, e = LEVELS.enemy;
  out.level = level;
  out.maxHp = Math.round(def.hp * (1 + e.hpA * k + e.hpB * k * k));
  out.atk = Math.round(def.atk * (1 + e.atk * k));
  out.def = Math.round(def.def * (1 + e.def * k));
  out.xp = Math.round(def.xp * (1 + e.xp * k));
  out.glintMin = Math.round(def.glint[0] * (1 + e.glint * k));
  out.glintMax = Math.round(def.glint[1] * (1 + e.glint * k));
  return out;
}

/** Weapon instance {uid,id,level} by uid, or null. */
export function weaponByUid(uid) {
  if (!uid) return null;
  const list = G.inv.weapons;
  for (let i = 0; i < list.length; i++) if (list[i].uid === uid) return list[i];
  return null;
}
/** Relic instance {uid,id,level} by uid, or null. */
export function relicByUid(uid) {
  if (!uid) return null;
  const list = G.inv.relics;
  for (let i = 0; i < list.length; i++) if (list[i].uid === uid) return list[i];
  return null;
}
/** ATK of a weapon instance at its level. */
export const weaponAtk = (inst) => Math.round(WEAPONS[inst.id].atk * (1 + LEVELS.weaponGrowth * (inst.level - 1)));
/** Sub-stat multiplier of a weapon instance at its level. */
export const weaponSubMul = (inst) => 1 + LEVELS.weaponSubGrowth * (inst.level - 1);
/** Stat multiplier of a relic instance at its level. */
export const relicMul = (inst) => 1 + LEVELS.relicGrowth * (inst.level - 1);
/** Hero id (or null) that has this weapon / relic uid equipped. */
export function equippedBy(uid) {
  for (const id of HERO_IDS) {
    const h = G.party.heroes[id];
    if (h.weapon === uid || h.relics.charm === uid || h.relics.sigil === uid) return id;
  }
  return null;
}

const STAT_KEYS = ['hp', 'atk', 'def', 'hpPct', 'atkPct', 'defPct', 'crit', 'critDmg', 'elemAll', 'physBonus',
  'energyRate', 'healBonus', 'staminaSave', 'skillCdr', 'moveSpd'];
const _acc = {};
function accReset() { for (const k of STAT_KEYS) _acc[k] = 0; for (const e of ELEMENT_IDS) _acc['elem_' + e] = 0; }
function accAdd(stats, mul) { if (!stats) return; for (const k in stats) if (k in _acc) _acc[k] += stats[k] * mul; }
const _statCache = {};

/**
 * Final stats of a hero: level + weapon + relics + always-on / conditional weapon passives + active party buffs.
 * Returns a per-hero cached object, refreshed on every call (do not hold it across frames):
 * { heroId, level, maxHp, atk, def, baseAtk, weaponAtk, crit, critDmg, physBonus, elemAll,
 *   elem: { ember, rime, volt, bloom, tide, lumen }   (each already includes elemAll),
 *   energyRate, healBonus, staminaSave, skillCdr, moveSpd }
 */
export function heroStats(heroId) {
  // no hero levels (GEAR.md): h.level mirrors the weapon's make, h.body the armour's (gear.js keeps both)
  const h = G.party.heroes[heroId], def = HEROES[heroId], g = LEVELS.heroGrowth, k = h.level - 1, kb = (h.body || h.level) - 1;
  accReset();
  const w = weaponByUid(h.weapon);
  let wAtk = 0, passive = null;
  if (w) {
    const wd = WEAPONS[w.id];
    wAtk = weaponAtk(w);
    accAdd(wd.sub, weaponSubMul(w));
    passive = wd.passive;
    if (passive && passive.always) accAdd(passive.always, 1);
  }
  const charm = relicByUid(h.relics.charm), sigil = relicByUid(h.relics.sigil);
  if (charm) accAdd(RELICS[charm.id].stats, relicMul(charm));
  if (sigil) accAdd(RELICS[sigil.id].stats, relicMul(sigil));
  if (G.world?.title && G.world.earnedTitles?.[G.world.title] === true) accAdd(titles.get(G.world.title)?.stats, 1);
  accAdd(activePerk(G.world)?.stats, 1);
  const buffs = G.partyFx.buffs;
  for (let i = 0; i < buffs.length; i++) if (!buffs[i].heroId || buffs[i].heroId === heroId) accAdd(buffs[i].stats, 1);
  const baseHp = def.base.hp * (1 + g.hp * kb), baseAtk = def.base.atk * (1 + g.atk * k), baseDef = def.base.def * (1 + g.def * kb);
  let maxHp = Math.round(baseHp * (1 + _acc.hpPct) + _acc.hp);
  if (passive && (passive.kind === 'lowHp' || passive.kind === 'highHp')) {
    const frac = maxHp > 0 ? h.hp / maxHp : 1;
    if ((passive.kind === 'lowHp' && frac < passive.below) || (passive.kind === 'highHp' && frac > passive.above)) {
      accAdd(passive.stats, 1);
      maxHp = Math.round(baseHp * (1 + _acc.hpPct) + _acc.hp);
    }
  }
  const s = _statCache[heroId] || (_statCache[heroId] = { heroId, elem: {} });
  s.level = h.level;
  s.maxHp = maxHp;
  s.baseAtk = Math.round(baseAtk); s.weaponAtk = wAtk;
  s.atk = Math.round((baseAtk + wAtk) * (1 + _acc.atkPct) + _acc.atk);
  s.def = Math.round(baseDef * (1 + _acc.defPct) + _acc.def);
  s.crit = clamp01(LEVELS.baseCrit + _acc.crit);
  s.critDmg = LEVELS.baseCritDmg + _acc.critDmg;
  s.physBonus = _acc.physBonus; s.elemAll = _acc.elemAll;
  for (const e of ELEMENT_IDS) s.elem[e] = _acc.elemAll + _acc['elem_' + e];
  s.energyRate = 1 + _acc.energyRate; s.healBonus = 1 + _acc.healBonus;
  s.staminaSave = clamp(_acc.staminaSave, 0, 0.6); s.skillCdr = clamp(_acc.skillCdr, 0, 0.5); s.moveSpd = 1 + _acc.moveSpd;
  return s;
}
/** Party-level stamina cost multiplier (best staminaSave among buffs + active hero gear). */
export function staminaCostMul() { return 1 - heroStats(activeHeroId()).staminaSave; }
/** Max stamina from the Skyloom level. */
export const maxStamina = () => C.STAMINA_BASE + G.world.loomLevel * LOOM.staminaPerLevel;

/** Id of the hero currently on the field. */
export const activeHeroId = () => G.party.members[G.party.active] || G.party.members[0] || 'sorrel';
/** Persistent state of the hero currently on the field. */
export const activeHero = () => G.party.heroes[activeHeroId()];
/** True if at least one party member has hp > 0. */
export function anyHeroAlive() {
  for (const id of G.party.members) if (G.party.heroes[id].hp > 0) return true;
  return false;
}

/**
 * Add or refresh a timed party buff. buff = { id, name, stats, dur, icon?, heroId? }. Same id replaces.
 * combat.js ticks `t` down and removes expired buffs. Emits 'buff:added' { buff }.
 */
export function addBuff(buff) {
  const list = G.partyFx.buffs;
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === buff.id) { list[i].t = buff.dur; list[i].dur = buff.dur; list[i].stats = buff.stats; emit('buff:added', { buff: list[i] }); return list[i]; }
  }
  const b = { id: buff.id, name: buff.name || '', stats: buff.stats, dur: buff.dur, t: buff.dur, icon: buff.icon || 'buff', heroId: buff.heroId || null };
  list.push(b);
  emit('buff:added', { buff: b });
  return b;
}

// ---- references ('item id' | 'weapon:<id>' | 'relic:<id>' | 'recipe:<id>' | 'glint' | 'starseeds' | 'shards') ----
const _ref = { kind: 'item', id: '' };
/** Parse a reference string. Returns a SHARED object { kind, id } - copy the fields if you keep them. */
export function parseRef(ref) {
  const i = ref.indexOf(':');
  if (i > 0) { _ref.kind = ref.slice(0, i); _ref.id = ref.slice(i + 1); }
  else if (ref === 'glint' || ref === 'starseeds' || ref === 'shards') { _ref.kind = ref; _ref.id = ref; }
  else { _ref.kind = 'item'; _ref.id = ref; }
  return _ref;
}
/** Display info for any reference: { kind, id, name, rarity, icon, desc, color }. New object each call (UI use). */
export function refInfo(ref) {
  const { kind, id } = parseRef(ref);
  let name = id, rarity = 1, icon = 'gem', desc = '';
  if (kind === 'item' && ITEMS[id]) { name = ITEMS[id].name; rarity = ITEMS[id].rarity; icon = ITEMS[id].icon; desc = ITEMS[id].desc; }
  else if (kind === 'weapon' && WEAPONS[id]) { name = WEAPONS[id].name; rarity = WEAPONS[id].rarity; icon = WEAPONS[id].type; desc = WEAPONS[id].desc; }
  else if (kind === 'relic' && RELICS[id]) { name = RELICS[id].name; rarity = RELICS[id].rarity; icon = RELICS[id].slot; desc = RELICS[id].desc; }
  else if (kind === 'recipe' && RECIPES[id]) { const r = ITEMS[RECIPES[id].result[0]]; name = 'Recipe: ' + r.name; rarity = r.rarity; icon = 'recipe'; desc = 'Teaches how to cook ' + r.name + '.'; }
  else if (kind === 'glint') { name = 'Glint'; rarity = 2; icon = 'glint'; }
  else if (kind === 'starseeds') { name = 'Starseeds'; rarity = 5; icon = 'starseed'; }
  else if (kind === 'shards') { name = 'Hollow Shard'; rarity = 4; icon = 'shard'; }
  return { kind, id, name, rarity, icon, desc, color: RARITY[rarity].color };
}
/** How many of an ITEMS id the party holds. */
export const itemCount = (id) => G.inv.items[id] || 0;

// The Bag shows flowers picked by hand, not rewards or drops. Older saves have
// no source counts. The two park flowers were only obtainable by picking them.
export const BAG_FLOWERS = ['wild_daisy', 'dandelion', 'purple_iris', 'fen_lotus'];
export function pickedCount(id) {
  const owned = itemCount(id);
  const picked = G.inv.pickedFlowers?.[id];
  if (Number.isSafeInteger(picked)) return Math.min(owned, Math.max(0, picked));
  return id === 'wild_daisy' || id === 'dandelion' ? owned : 0;
}
/** True if the inventory holds every [id, n] pair. */
export function hasItems(list, times = 1) {
  for (let i = 0; i < list.length; i++) if (itemCount(list[i][0]) < list[i][1] * times) return false;
  return true;
}
/** Remove n of an item. Returns false (and changes nothing) if there are not enough. Emits 'inv:changed'. */
export function removeItem(id, n = 1) {
  const have = G.inv.items[id] || 0;
  if (have < n) return false;
  if (have === n) delete G.inv.items[id]; else G.inv.items[id] = have - n;
  if (BAG_FLOWERS.includes(id) && G.inv.pickedFlowers) G.inv.pickedFlowers[id] = pickedCount(id);
  emit('inv:changed', { id });
  return true;
}
/** Spend Glint / Starseeds. Returns false if short. Emits 'inv:changed'. */
export function spend(kind, n) {
  if ((G.inv[kind] || 0) < n) return false;
  G.inv[kind] -= n;
  emit('inv:changed', { id: kind });
  return true;
}
/**
 * The ONE way to add anything to the inventory. ref as above, n = amount, source = short tag for the toast
 * ('chest' | 'quest' | 'drop' | 'gather' | 'shop' | 'starcall' | 'cook' | 'loom' | ...).
 * Weapons / relics create n new instances (level 1). Recipes are learned. Emits 'item:gained'
 * { ref, kind, id, count, name, rarity, source, uid? } and 'inv:changed'. Returns the last created instance or null.
 * opts.silent = true suppresses 'item:gained' (no toast), for bulk initial setup.
 */
export function grant(ref, n = 1, source = '', opts) {
  const { kind, id } = parseRef(ref);
  // Lore books gave XP; heroes have no levels now (GEAR.md), so a book arrives as forge materials.
  if (kind === 'item' && BOOK_SWAP[id]) { let last = null; for (const [m, k] of BOOK_SWAP[id]) last = grant(m, k * n, source, opts); return last; }
  let inst = null;
  if (kind === 'item') {
    if (!ITEMS[id]) { console.warn('[grant] unknown item', id); return null; }
    if (BAG_FLOWERS.includes(id)) {
      G.inv.pickedFlowers ||= {};
      G.inv.pickedFlowers[id] = pickedCount(id) + (source === 'gather' ? n : 0);
    }
    G.inv.items[id] = itemCount(id) + n;
  }
  else if (kind === 'weapon') { if (!WEAPONS[id]) { console.warn('[grant] unknown weapon', id); return null; } for (let i = 0; i < n; i++) { inst = { uid: G.inv.nextUid++, id, level: 1 }; G.inv.weapons.push(inst); } }
  else if (kind === 'relic') { if (!RELICS[id]) { console.warn('[grant] unknown relic', id); return null; } for (let i = 0; i < n; i++) { inst = { uid: G.inv.nextUid++, id, level: 1 }; G.inv.relics.push(inst); } }
  else if (kind === 'recipe') { G.inv.recipes[id] = true; }
  else if (kind === 'glint') G.inv.glint += n;
  else if (kind === 'starseeds') G.inv.starseeds += n;
  else if (kind === 'shards') { G.inv.shards += n; G.world.shardsTotal += n; }
  if (!opts || !opts.silent) {
    const info = refInfo(ref);
    emit('item:gained', { ref, kind: info.kind, id: info.id, count: n, name: info.name, rarity: info.rarity, source, uid: inst ? inst.uid : 0 });
  }
  emit('inv:changed', { id });
  return inst;
}
/** Is the recipe known (default-known or learned)? */
export const recipeKnown = (id) => !!(RECIPES[id] && (RECIPES[id].known || G.inv.recipes[id]));

// Heroes have no levels any more (GEAR.md): XP is never earned. Kept as no-ops so older callers stay harmless.
export function grantXp(heroId, amount) { return 0; }
export function grantPartyXp(amount) { /* no levels */ }

/**
 * Unlock a hero and add it to the party (full HP; its strength is its gear, see gear.js).
 * Emits 'hero:unlocked' { heroId, index }. No-op if already unlocked.
 */
export function unlockHero(heroId) {
  const h = G.party.heroes[heroId];
  if (!h || h.unlocked) return false;
  h.unlocked = true; h.xp = 0; h.energy = 0;
  // Story unlocks never replace or expand the player's chosen roster.
  h.hp = heroStats(heroId).maxHp;
  emit('hero:unlocked', { heroId, index: G.party.members.indexOf(heroId) });
  return true;
}

// ---- conditions & quest helpers ----
/**
 * Evaluate a condition: null/undefined = true; an array = AND of its entries; an object = AND of its keys:
 *   questActive:id (+ optional step:n = exactly that step, stepMin:n) | questDone:id | questNotDone:id |
 *   questNotStarted:id | flag:name | notFlag:name | hasItem:[id,n] | heroUnlocked:id | level:n (active hero) |
 *   loomLevel:n | bossDefeated:id | waypoint:id | campCleared:id
 */
export function checkCond(cond) {
  if (!cond) return true;
  if (Array.isArray(cond)) { for (let i = 0; i < cond.length; i++) if (!checkCond(cond[i])) return false; return true; }
  const q = G.quests;
  if (cond.questActive !== undefined) {
    const a = q.active[cond.questActive];
    if (!a) return false;
    if (cond.step !== undefined && a.step !== cond.step) return false;
    if (cond.stepMin !== undefined && a.step < cond.stepMin) return false;
  }
  if (cond.questDone !== undefined && !q.done[cond.questDone]) return false;
  if (cond.questNotDone !== undefined && q.done[cond.questNotDone]) return false;
  if (cond.questNotStarted !== undefined && (q.done[cond.questNotStarted] || q.active[cond.questNotStarted])) return false;
  if (cond.flag !== undefined && !q.flags[cond.flag]) return false;
  if (cond.notFlag !== undefined && q.flags[cond.notFlag]) return false;
  if (cond.hasItem !== undefined && itemCount(cond.hasItem[0]) < cond.hasItem[1]) return false;
  if (cond.heroUnlocked !== undefined && !G.party.heroes[cond.heroUnlocked].unlocked) return false;
  if (cond.level !== undefined && activeHero().level < cond.level) return false;
  if (cond.loomLevel !== undefined && G.world.loomLevel < cond.loomLevel) return false;
  if (cond.bossDefeated !== undefined && !(G.world.bosses[cond.bossDefeated] && G.world.bosses[cond.bossDefeated].kills > 0)) return false;
  if (cond.waypoint !== undefined && !G.world.waypoints[cond.waypoint]) return false;
  if (cond.campCleared !== undefined && !G.world.campsEver[cond.campCleared]) return false;
  return true;
}
/** Quest state: 'done' | 'active' | 'available' (requirements met, not started) | 'locked'. */
export function questState(id) {
  if (G.quests.done[id]) return 'done';
  if (G.quests.active[id]) return 'active';
  return checkCond(QUESTS[id].requires) ? 'available' : 'locked';
}
/** Current step definition of an active quest, or null. */
export function questStep(id) {
  const a = G.quests.active[id];
  return a ? QUESTS[id].steps[a.step] || null : null;
}
/** Count an objective needs to be complete. */
export const objectiveTarget = (o) => (o.count !== undefined ? o.count : o.level !== undefined ? o.level : 1);
const _mk = { x: 0, z: 0 };
/** World position {x,z} to mark for an objective, or null. Returns a SHARED object. */
export function objectiveMarker(o) {
  let src = null;
  switch (o.type) {
    case 'talk': src = NPCS[o.npc]; break;
    case 'reach': src = o; break;
    case 'clearCamp': src = CAMP_MAP[o.camp]; break;
    case 'activate': src = WAYPOINT_MAP[o.waypoint]; break;
    case 'shrine': src = SHRINE_MAP[o.shrine]; break;
    case 'interact': src = QUEST_OBJECT_MAP[o.target]; break;
    case 'boss': src = BOSSES[o.boss] && BOSSES[o.boss].arena; break;
    case 'loom': src = VILLAGE.props.loom; break;
    case 'starcall': src = VILLAGE.props.starAltar; break;
    case 'cook': src = VILLAGE.props.cookpot; break;
    case 'upgradeWeapon': src = VILLAGE.props.anvil; break;
    default: src = null;
  }
  if (!src) return null;
  _mk.x = src.x; _mk.z = src.z;
  return _mk;
}
/** Display name + colour for a dialogue speaker id (NPC, hero, or SPEAKERS entry). Returns a new object. */
export function speakerInfo(id) {
  if (HEROES[id]) return { id, name: HEROES[id].name, color: HEROES[id].colors.ui };
  if (NPCS[id]) return { id, name: NPCS[id].name, color: NPCS[id].hero ? HEROES[NPCS[id].hero].colors.ui : '#ffc83a' };
  if (SPEAKERS[id]) return { id, name: SPEAKERS[id].name, color: SPEAKERS[id].color };
  return { id, name: id, color: '#ffffff' };
}
/** Day phase id for an hour 0..24: 'night' | 'dawn' | 'day' | 'dusk'. */
export function phaseForHour(hours) {
  for (const p of DAY_PHASES) {
    if (p.from < p.to ? (hours >= p.from && hours < p.to) : (hours >= p.from || hours < p.to)) return p.id;
  }
  return 'day';
}

// -----------------------------------------------------------------------------
// 9. NEW GAME / SAVE / LOAD
// -----------------------------------------------------------------------------
/**
 * Reset every persistent slice to a brand-new game: Sorrel unlocked, no weapons equipped for any
 * four heroes, starter items, village Waylamp lit. Does NOT emit 'game:start' (main.js does).
 */
export function newGame() {
  Object.assign(G, freshPersistent());
  G.partyFx.shield = null; G.partyFx.buffs.length = 0; G.partyFx.statuses = {}; G.partyFx.infuse = {};
  G.time.hours = 8; G.time.day = 1; G.time.playSec = 0; G.time.phase = 'day';
  const silent = { silent: true };
  const s = G.party.heroes.sorrel;
  s.unlocked = true;
  G.party.members = ['sorrel'];
  G.party.active = 0;
  s.hp = heroStats('sorrel').maxHp;
  grant('wardens_flatbread', 3, 'start', silent);
  grant('sunberry', 4, 'start', silent);
  G.inv.glint = 200;
  for (const w of WAYPOINTS) if (w.start) { G.world.waypoints[w.id] = true; G.world.lastWaypoint = w.id; }
  const p = G.player;
  p.heroId = 'sorrel';
  p.pos.x = WORLD.spawn.x; p.pos.z = WORLD.spawn.z; p.pos.y = TERRAIN.ready ? heightAt(p.pos.x, p.pos.z) : VILLAGE.groundY;
  p.vel.x = p.vel.y = p.vel.z = 0; p.yaw = WORLD.spawn.yaw; p.state = 'ground';
  p.maxStamina = maxStamina(); p.stamina = p.maxStamina;
  p.safeX = p.pos.x; p.safeZ = p.pos.z;
  G.cam.yaw = WORLD.spawn.yaw; G.cam.pitch = 0.2; G.cam.dist = C.CAM_DIST;
  G.env.weather = 'clear'; G.env.weatherT = 200;
}

/** Plain-JSON snapshot of everything that is saved. */
export function serialize() {
  // Loot still lying on the ground belongs to the party: quests.js hands it over when the save is loaded.
  const q = G.sys.quests, loot = q && typeof q.pendingLoot === 'function' ? q.pendingLoot() : [];
  const clock = (G.sys.net && G.sys.net.ownTime) || G.time;       // in a shared room the hour is the room's: the save keeps the player's own
  const savedQuest=G.sys.real?.returnQuest;
  const tracked=savedQuest && G.quests.active[savedQuest] ? savedQuest : G.quests.tracked;
  return JSON.parse(JSON.stringify({
    v: GAME.saveVersion, savedAt: Date.now(),
    party: G.party, inv: G.inv, quests: Object.assign({}, G.quests, { pendingLoot: loot, tracked }), world: G.world, starcall: G.starcall, commissions: G.commissions, stats: G.stats,
    settings: G.settings,
    time: { hours: G.sys.real?.returnSky?.hours ?? clock.hours, day: G.sys.real?.returnSky?.day ?? clock.day, playSec: G.time.playSec },
    env: G.sys.real?.returnSky?.env || { weather: G.env.weather, weatherT: G.env.weatherT },
    player: G.sys.real?.returnPoint || { x: G.player.safeX, z: G.player.safeZ, yaw: G.player.yaw, stamina: G.player.stamina, camYaw: G.cam.yaw, camPitch: G.cam.pitch },
  }));
}
/** True when a snapshot has the shape and the version this build can load. */
export function isUsableSave(d) { return !!(d && typeof d === 'object' && d.party && d.inv && d.v === GAME.saveVersion) && !saveProblem(d); }
function mergeInto(dst, src) {
  for (const k of Object.keys(src)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    const sv = src[k], dv = dst[k];
    if (sv && typeof sv === 'object' && !Array.isArray(sv) && dv && typeof dv === 'object' && !Array.isArray(dv)) mergeInto(dv, sv);
    else dst[k] = sv;
  }
  return dst;
}
/**
 * Load a snapshot produced by serialize() into G (on top of fresh defaults, so fields added later keep their
 * defaults). Returns false (and leaves a clean new game) if the data is unusable. Does not emit 'game:start'.
 */
export function applySave(data) {
  try {
    if (!isUsableSave(data)) return false;
    if (needsGearConversion(data)) {         // a save from before Gear: convert once, keep the original beside it
      const raw = JSON.stringify(data);
      const keep = GAME.saveKey + gearBackupSuffix(data);   // '.pregear' before Gear, '.prewish' before NO WISHES
      data = JSON.parse(raw);
      convertSave(data);
      try { if (hasWindow && window.localStorage && !window.localStorage.getItem(keep)) window.localStorage.setItem(keep, raw); } catch (err) { /* no room for a copy */ }
    }
    newGame();
    const fresh = freshPersistent();
    for (const slice of ['party', 'inv', 'quests', 'world', 'starcall', 'commissions', 'stats']) {
      if (data[slice]) G[slice] = mergeInto(fresh[slice], JSON.parse(JSON.stringify(data[slice])));
    }
    registerForged(G.inv);                    // designed weapons are not in data.js; bring them back from the save
    if (data.settings) mergeInto(G.settings, data.settings);
    if (data.time) { G.time.hours = +data.time.hours || 8; G.time.day = data.time.day | 0 || 1; G.time.playSec = +data.time.playSec || 0; G.time.phase = phaseForHour(G.time.hours); }
    if (data.env) { G.env.weather = data.env.weather || 'clear'; G.env.weatherT = +data.env.weatherT || 120; }
    // sanity: party must hold at least one living, unlocked hero
    G.party.members = G.party.members.filter((id) => G.party.heroes[id] && G.party.heroes[id].unlocked);
    if (G.party.members.length === 0) { G.party.heroes.sorrel.unlocked = true; G.party.members = ['sorrel']; }
    G.party.active = clamp(G.party.active | 0, 0, G.party.members.length - 1);
    // Keep the active character of older party saves, even when loading after a knockout.
    G.party.members = [G.party.members[G.party.active]]; G.party.active = 0;
    for (const id of HERO_IDS) { const h = G.party.heroes[id]; h.skillCd = 0; h.ultCd = 0; if (!weaponByUid(h.weapon)) h.weapon = null; }
    if (!anyHeroAlive()) for (const id of G.party.members) G.party.heroes[id].hp = Math.round(heroStats(id).maxHp * 0.5);
    if (G.party.heroes[G.party.members[G.party.active]].hp <= 0) G.party.active = G.party.members.findIndex((id) => G.party.heroes[id].hp > 0);
    const p = G.player, sp = data.player || {};
    p.heroId = activeHeroId();
    p.pos.x = Number.isFinite(sp.x) ? sp.x : WORLD.spawn.x; p.pos.z = Number.isFinite(sp.z) ? sp.z : WORLD.spawn.z;
    // Restoring the western shoreline submerged some old island checkpoints.
    // Keep dry ones in place, but never set a drowning respawn below sea level.
    if (TERRAIN.ready && p.pos.x >= -4090 && p.pos.x <= -2440 && p.pos.z >= -2320 && p.pos.z <= -1280 &&
        heightAt(p.pos.x, p.pos.z) <= WORLD.seaLevel) {
      p.pos.x = WORLD.spawn.x; p.pos.z = WORLD.spawn.z;
    }
    p.pos.y = TERRAIN.ready ? Math.max(heightAt(p.pos.x, p.pos.z), 0) : VILLAGE.groundY;
    p.yaw = Number.isFinite(sp.yaw) ? sp.yaw : WORLD.spawn.yaw;
    p.vel.x = p.vel.y = p.vel.z = 0; p.state = 'ground';
    p.maxStamina = maxStamina(); p.stamina = clamp(+sp.stamina || p.maxStamina, 0, p.maxStamina);
    p.safeX = p.pos.x; p.safeZ = p.pos.z;
    G.cam.yaw = Number.isFinite(sp.camYaw) ? sp.camYaw : p.yaw; G.cam.pitch = Number.isFinite(sp.camPitch) ? sp.camPitch : 0.28;
    return true;
  } catch (err) {
    console.error('[save] applySave failed, starting fresh', err);
    newGame();
    return false;
  }
}

const hasWindow = typeof window !== 'undefined';
/** The stored text when it is a save this build cannot load (another version, or damaged), else null. */
export function staleSaveText() {
  try {
    const raw = hasWindow && window.localStorage ? window.localStorage.getItem(GAME.saveKey) : null;
    if (!raw) return null;
    let d = null;
    try { d = JSON.parse(raw); } catch (err) { d = null; }
    return isUsableSave(d) ? null : raw;
  } catch (err) { return null; }
}
let staleChecked = false;
/** Before the first write of a session: set a save from another version aside instead of overwriting it. */
function keepStaleSave() {
  if (staleChecked) return;
  staleChecked = true;
  const raw = staleSaveText();
  if (raw) { try { window.localStorage.setItem(GAME.saveKey + '.bak', raw); } catch (err) { /* no room for a copy */ } }
}
/** Write the save to localStorage (never throws). Emits 'save:done' { ok }. */
export function saveToStorage() {
  if (G.accountDeleted) return false; // The final pagehide must not recreate this journey.
  if (G.sys.real && !G.sys.real.returnPoint) return false;
  let ok = false, savedAt;
  keepStaleSave();
  try {
    if (hasWindow && window.localStorage) {
      const snapshot = serialize();
      window.localStorage.setItem(GAME.saveKey, JSON.stringify(snapshot));
      savedAt = snapshot.savedAt; ok = true;
    }
  } catch (err) { ok = false; }
  emit('save:done', { ok, savedAt });
  return ok;
}
/** Save object from localStorage, or null when there is none this build can load. Never throws. */
export function loadFromStorage() {
  try {
    if (!hasWindow || !window.localStorage) return null;
    const raw = window.localStorage.getItem(GAME.saveKey);
    const d = raw ? JSON.parse(raw) : null;
    return isUsableSave(d) ? d : null;
  } catch (err) { return null; }
}
export function clearStorage() { try { if (hasWindow && window.localStorage) window.localStorage.removeItem(GAME.saveKey); } catch (err) { /* ignore */ } }
/** Save data to boot from: the host's hot-reload snapshot if present, else localStorage, else null. */
export function getBootSave() {
  try { const hot = hasWindow && window.claude && window.claude.hot && window.claude.hot.data; if (isUsableSave(hot)) return hot; } catch (err) { /* ignore */ }
  return loadFromStorage();
}
/** Register the hot-reload snapshot provider (host keeps the latest save object across reloads). Safe if absent. */
export function installHotSnapshot(snapshot = serialize) {
  try { if (hasWindow && window.claude && window.claude.hot && typeof window.claude.hot.snapshot === 'function') window.claude.hot.snapshot(snapshot); } catch (err) { /* ignore */ }
}
/** Persist only the settings into an existing save (or a tiny settings-only record) so they survive on the title screen. */
export function saveSettings() {
  try {
    if (!hasWindow || !window.localStorage) return;
    window.localStorage.setItem(GAME.saveKey + '.settings', JSON.stringify(G.settings));
  } catch (err) { /* ignore */ }
}
export function loadSettings() {
  try {
    if (!hasWindow || !window.localStorage) return;
    const raw = window.localStorage.getItem(GAME.saveKey + '.settings');
    if (raw) mergeInto(G.settings, JSON.parse(raw));
  } catch (err) { /* ignore */ }
}
