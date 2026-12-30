// =============================================================================
// World: village/rules.js
// What a village is: where one may stand, what can be built there, what it costs and what it is good for. Plain data and sums,
// used by the game and by the server (server/village.mjs), so both always give the same answer. Nothing here draws or stores.
// =============================================================================
import { heightAt, slopeAt, inWorld, HOME_LOT } from '../../../../core.js';
import { VILLAGE, CAMPS, BOSSES, SHRINES, WAYPOINTS } from '../../content/data.js';
import { AREA } from '../../../../buildings/construction/area.js';
import { FOES } from '../../battles/worldboss/foes.js';

export const VIL = Object.freeze({
  R: 32,                 // metres from the banner to the village edge
  WALL: 29,              // the wall stands this far out, houses stay inside BUILD
  BUILD: 25,
  SHORE: 60,             // a boat landing may stand this far from the banner, or it would never reach the water
  HELP: 45,              // how close to the banner one must stand to give, build or mend
  REACH: 9,              // how close to a building one must stand to take what it offers
  PER_WORLD: 24, PER_PLAYER: 1,
  APART: 110,            // banner to banner
  NAME: [3, 24],
  OPEN: 4,               // projects that wait for materials at the same time
  CHOSEN: 12,            // people a founder can choose
  GIVES_HOUR: 240,       // materials one player may give in an hour, over all villages
  EMPTY_DAYS: 120,       // nobody came for this long: the land is free again
  RAID_AFTER: 3,         // finished projects before monsters take an interest
  RAID_GAP_MS: 25 * 60000, RAID_MS: 6 * 60000,
  MERCHANT_AFTER: 2,
});

/** The price of the banner: carried by the founder alone. */
export const FOUND = Object.freeze([['wood', 6], ['meadow_wheat', 4], ['cracked_mask', 2]]);

/**
 * need: [material, how many] · max: how many a village may have · auto: the village lays it out by itself around the banner
 * r: metres of ground it takes · use: what it does, in the words the panel shows · gift: what it hands out once a day to each visitor
 */
export const PROJECTS = Object.freeze({
  paths: { name: 'Paths', use: 'Stamina comes back faster here.', auto: true, max: 1, r: 0, need: [['shell_plate', 4], ['meadow_wheat', 10]] },
  lanterns: { name: 'Lanterns', use: 'Their light slowly heals you.', auto: true, max: 1, r: 0, need: [['lamp_oil', 8], ['glowcap', 4]] },
  well: { name: 'Well', use: 'A drink heals your whole party.', max: 1, r: 2.4, need: [['skyiron_ore', 6], ['lurker_scale', 4]] },
  workshop: { name: 'Workshop', use: 'Forge weapons here.', max: 1, r: 4.6, need: [['wood', 8], ['skyiron_ore', 8], ['stalker_fang', 3]] },
  kitchen: { name: 'Cooking place', use: 'Cook meals here.', max: 1, r: 3.2, need: [['wood', 6], ['emberroot', 3], ['shell_plate', 3]] },
  landing: { name: 'Boat landing', use: 'Nets with fish for you every day.', max: 1, r: 3, shore: true, need: [['wood', 12], ['lurker_scale', 4], ['puff_spore', 4]], gift: [['silverfin', 2]] },
  house: { name: 'House', use: 'Somebody moves in, with a small gift every day.', max: 4, r: 4.8, need: [['wood', 16], ['stick', 6], ['meadow_wheat', 6]], gift: [['sunberry', 2], ['wild_egg', 1]] },
  wall: { name: 'Wall', use: 'Fewer monsters dare to come.', auto: true, max: 1, r: 0, need: [['wood', 24], ['skyiron_ore', 6], ['cracked_mask', 6]] },
});
export const KINDS = Object.freeze(Object.keys(PROJECTS));
export const TOTAL = KINDS.reduce((n, k) => n + PROJECTS[k].max, 0);
/** Mending what a raid hurt: a small part of the first material, given in one go. */
export const mendCost = (k) => [PROJECTS[k].need[0][0], Math.max(2, Math.ceil(PROJECTS[k].need[0][1] / 4))];
/** Who may choose and place projects. Giving materials is always open to everybody. */
export const MAY = Object.freeze({ all: 'Everyone', chosen: 'People I choose', me: 'Only me' });

const flat = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const DOOR = [-244, 130];                    // the temple door (src/temples/index.js, which the server cannot load)
const arenas = [...Object.values(BOSSES).map((b) => [b.arena.x, b.arena.z, (b.arena.leash || b.arena.r) + 10]), ...Object.values(FOES).map((f) => [f.home.x, f.home.z, 62])];

/** Why no village can be founded here, in words for the player, or ''. others: [{ x, z }] */
export function placeProblem(x, z, others = []) {
  if (!Number.isFinite(x) || !Number.isFinite(z) || !inWorld(x, z, VIL.R + 6)) return 'Too close to the edge of the world.';
  if (heightAt(x, z) < 0.6) return 'Too wet here.';
  if (flat(x, z, VILLAGE.x, VILLAGE.z) < 150) return 'Too close to World.';
  const pad = VIL.R + 8;
  if (x > AREA.x0 - pad && x < AREA.x1 + pad && z > AREA.z0 - pad && z < AREA.z1 + pad) return 'Too close to World.';
  if (x > HOME_LOT.x0 - pad && x < HOME_LOT.x1 + pad && z > HOME_LOT.z0 - pad && z < HOME_LOT.z1 + pad) return 'Too close to the home meadow.';
  for (const [ax, az, r] of arenas) if (flat(x, z, ax, az) < r) return 'A great monster fights here.';
  for (const c of CAMPS) if (flat(x, z, c.x, c.z) < c.r + VIL.R) return 'Monsters camp too close.';
  for (const s of SHRINES) if (flat(x, z, s.x, s.z) < 45) return 'Too close to a shrine.';
  if (flat(x, z, DOOR[0], DOOR[1]) < 55) return 'Too close to the temple.';
  for (const w of WAYPOINTS) if (flat(x, z, w.x, w.z) < 22) return 'Too close to a Waydwamp.';
  for (const o of others) if (flat(x, z, o.x, o.z) < VIL.APART) return 'Another village is too close.';
  let steep = 0, wet = 0;
  for (let i = 0; i < 24; i++) { const a = i * 2.4, r = VIL.BUILD * Math.sqrt((i + 0.5) / 24), u = x + Math.sin(a) * r, v = z + Math.cos(a) * r; steep += slopeAt(u, v); if (heightAt(u, v) < 0.4) wet++; }
  if (wet > 7) return 'Too wet here.';
  if (steep / 24 > 0.28 || slopeAt(x, z) > 0.35) return 'Too steep here.';
  return '';
}

/** Is there open water a few steps ahead of a landing that looks along yaw? */
const facesWater = (x, z, yaw) => { for (const d of [5, 7, 9]) if (heightAt(x + Math.sin(yaw) * d, z + Math.cos(yaw) * d) < -0.25) return true; return false; };
/** A yaw that looks out over the water from here, or null. */
export function shoreYaw(x, z) {
  let best = null, low = -0.25;
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, h = heightAt(x + Math.sin(a) * 8, z + Math.cos(a) * 8); if (h < low) { low = h; best = a; } }
  return best;
}

/** Why project k cannot stand at x, z in village v ({ x, z, b: [{ k, x, z }] }), or ''. */
export function siteProblem(v, k, x, z, yaw) {
  const p = Object.hasOwn(PROJECTS, k) ? PROJECTS[k] : null;
  if (!p) return 'That cannot be built.';
  if (v.b.filter((b) => b.k === k).length >= p.max) return p.max > 1 ? 'There is no room for more of these.' : 'The village already has this.';
  if (p.auto) return '';
  if (![x, z, yaw].every(Number.isFinite)) return 'That cannot be built.';
  const d = flat(x, z, v.x, v.z);
  if (d > (p.shore ? VIL.SHORE : VIL.BUILD)) return 'Too far from the banner.';
  if (d < p.r + 2.4) return 'Too close to the banner.';
  if (heightAt(x, z) < (p.shore ? 0.1 : 0.5)) return 'Too wet here.';
  if (p.shore && (heightAt(x, z) > 2.2 || !facesWater(x, z, yaw))) return 'It must look out over the water.';
  if (p.shore && Math.abs(d - VIL.WALL) < 4) return 'The wall needs this place.';
  if (!p.shore) {
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, h = heightAt(x + Math.sin(a) * p.r * 0.8, z + Math.cos(a) * p.r * 0.8); lo = Math.min(lo, h); hi = Math.max(hi, h); }
    if (lo < 0.3) return 'Too wet here.';
    if (hi - lo > 2.2) return 'Too steep here.';
  }
  for (const b of v.b) { const q = PROJECTS[b.k]; if (q && !q.auto && flat(x, z, b.x, b.z) < p.r + q.r + 0.8) return 'Too close to the ' + q.name.toLowerCase() + '.'; }
  return '';
}

/** What a building still misses: [[material, how many]]. got: { material: given } */
export const missing = (b) => PROJECTS[b.k].need.map(([id, n]) => [id, n - ((b.got && b.got[id]) || 0)]).filter(([, n]) => n > 0);
/** 0..1 */
export function share(b) { let a = 0, t = 0; for (const [id, n] of PROJECTS[b.k].need) { t += n; a += Math.min(n, (b.got && b.got[id]) || 0); } return a / t; }
export const done = (v) => v.b.filter((b) => b.done);
/** Finished and not hurt. */
export const works = (v, k) => v.b.find((b) => b.k === k && b.done && !b.hurt) || null;

/** The travelling merchant: by day, every other day, once there is something to come for. */
export function merchantHere(v, day, hours) { return done(v).length >= VIL.MERCHANT_AFTER && (day + (v.id ?? v.i)) % 2 === 0 && hours >= 8 && hours < 19; }

/** The wall: posts in a ring with four open gates, the first one towards yaw 0. Wet or very steep places stay open. */
export function wallRuns(v) {
  const out = [], N = 48;
  for (let i = 0; i < N; i++) {
    if (i % 12 === 0 || i % 12 === 11) continue;                 // a gate about seven metres wide
    const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2, x0 = v.x + Math.sin(a0) * VIL.WALL, z0 = v.z + Math.cos(a0) * VIL.WALL, x1 = v.x + Math.sin(a1) * VIL.WALL, z1 = v.z + Math.cos(a1) * VIL.WALL, h0 = heightAt(x0, z0), h1 = heightAt(x1, z1);
    if (h0 < 0.2 || h1 < 0.2 || Math.abs(h0 - h1) > 2.6) continue;
    out.push([x0, h0, z0, x1, h1, z1]);
  }
  return out;
}
/** Lantern places: a ring between the houses and the wall, and none in the water. */
export function lanternSpots(v) {
  const out = [];
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2, r = i % 2 ? 26.8 : 6.5, x = v.x + Math.sin(a) * r, z = v.z + Math.cos(a) * r; if (heightAt(x, z) > 0.3 && !v.b.some((b) => !PROJECTS[b.k].auto && flat(x, z, b.x, b.z) < PROJECTS[b.k].r + 0.5)) out.push([x, z]); }
  return out;
}
/** The planks of a boat landing: from the shore out over the water, along its yaw. */
export const DECK = Object.freeze({ from: -1.4, to: 8.6, half: 1.15, y: 0.55 });
export function onDeck(b, x, z, pad = 0) {
  const dx = x - b.x, dz = z - b.z, s = Math.sin(b.w), c = Math.cos(b.w), f = dx * s + dz * c, r = dx * c - dz * s;
  return Math.abs(r) <= DECK.half + pad && f >= DECK.from - pad && f <= DECK.to + pad;
}
