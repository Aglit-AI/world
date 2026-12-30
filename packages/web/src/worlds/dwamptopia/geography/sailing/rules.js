// =============================================================================
// sea/rules.js — what a Petalskiff and a Glasstide may do (src/worlds/dwamptopia/geography/sailing/SEA.md). Pure: core.js and data only, no three.js, no DOM.
// The browser and the server (referee.js) read the same numbers and the same questions about water here.
// Land and sea are only ever asked through heightAt / slopeAt / inWorld, so more islands need no change here.
// =============================================================================
import { C, heightAt, slopeAt, inWorld, HOME_LOT } from '../../../../core.js';
import { VILLAGE, BOSSES } from '../../content/data.js';
import { AREA } from '../../../../buildings/construction/area.js';
import { FOES } from '../../battles/worldboss/foes.js';

const SEA = C.SEA_LEVEL;
/** Metres and seconds. draft: water a skiff needs under it. call: how far from the hero it may appear. */
export const BOAT = Object.freeze({ speed: 9, full: 11.5, turn: 1.5, draft: 0.7, half: 2.1, beam: 1, call: 14, board: 9.5, land: 9.5, edge: 14, idle: 240, lost: 5, deck: 0.16, bench: 0.46 });
/** Where each one sits, [side, along the keel], the helm first. */
export const SEATS = Object.freeze([[0, -1.3], [-0.42, 0.05], [0.42, 0.05], [0, 1.05]]);
/** life: seconds a Glasstide lasts, crack: when it starts to warn, hold: how many it carries, own: how many of one player's stay whole,
 *  most: how many of one player's exist at all (cracking ones too), room: how many a whole world has, every / burst: how often. */
export const ICE = Object.freeze({ len: 10, r: 1.9, min: 2.5, top: 0.12, deep: 0.3, start: 5, life: 16, crack: 12.5, warn: 2.5, hold: 3, own: 4, most: 6, room: 24, every: 2.2, burst: 2, clear: 3.6 });

export const fwd = (yaw) => [Math.sin(yaw), Math.cos(yaw)];
export const depthAt = (x, z) => SEA - heightAt(x, z);
/** World spot of a point [side, along] of something at (x, z) that faces yaw. */
export function spot(x, z, yaw, p) { const s = Math.sin(yaw), c = Math.cos(yaw); return { x: x + p[0] * c + p[1] * s, z: z - p[0] * s + p[1] * c }; }

// ---- skiffs -----------------------------------------------------------------------------------------------------------
/** Can a skiff float here? Bow, middle and stern need water, and it stays off the edge of the map. */
export function floats(x, z, yaw, draft = BOAT.draft) {
  if (!inWorld(x, z, BOAT.edge)) return false;
  const [s, c] = fwd(yaw);
  for (const k of [-BOAT.half, 0, BOAT.half]) if (depthAt(x + s * k, z + c * k) < draft) return false;
  return true;
}
/** One step of a skiff b { x, z, yaw, v } that turns to y1 while its helm wants to go to (wx, wz). clear(x, z): nothing else is in the way.
 *  Aground it slides along, else it is eased off sideways to where they want to go, so a steep beach never holds it. True if it touched. */
export function glide(b, y1, wx, wz, mag, dt, clear = () => true) {
  const may = (x, z, a) => floats(x, z, a) && clear(x, z), go = (dx, dz, a) => { if (!may(b.x + dx, b.z + dz, a)) return false; b.x += dx; b.z += dz; b.yaw = a; return true; }, [s, c] = fwd(y1);
  if (go(s * b.v * dt, c * b.v * dt, y1)) return false;
  for (const side of [0.5, -0.5, 1, -1]) { const k = b.v * dt * 0.5; if (b.v > 0.5 && go(Math.sin(y1 + side) * k, Math.cos(y1 + side) * k, y1)) { b.v *= Math.exp(-dt * 1.5); return true; } }
  b.v *= Math.exp(-dt * 8); if (go(0, 0, y1)) return true;
  if (mag < 0.1) return true;
  const k = dt * 1.6, l = Math.hypot(wx, wz) || 1, x = wx / l * k, z = wz / l * k;
  if (go(x, z, y1) || go(x, z, b.yaw)) return true;                                                     // off towards where they want to go
  for (const e of [-1, 1]) if (go(s * k * e, c * k * e, y1)) return true;                                 // turning on the spot needs a little room
  for (const e of [0.8, -0.8, 1.4, -1.4]) if (go(x * Math.cos(e) + z * Math.sin(e), z * Math.cos(e) - x * Math.sin(e), b.yaw)) return true;
  return true;
}
/** Water for a new skiff near a hero, looking first where they look. Returns { x, z, yaw } or null. */
export function mooring(px, pz, look) {
  for (let r = 3; r <= BOAT.call - 1; r += 1.2) for (let i = 0; i < 24; i++) {
    const a = look + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 12), x = px + Math.sin(a) * r, z = pz + Math.cos(a) * r;
    for (const yaw of [a + Math.PI / 2, a]) if (floats(x, z, yaw, BOAT.draft + 0.2)) return { x, z, yaw: Math.atan2(Math.sin(yaw), Math.cos(yaw)) };
  }
  return null;
}
/** The nearest place to step off: dry ground, else ice, else water one can stand in. blocked(x, z): something is in the way. Or null. */
export function landing(x, z, { blocked = () => false, ice = () => false } = {}) {
  let wade = null, cold = null;
  for (let r = 1.6; r <= BOAT.land; r += 0.5) for (let i = 0; i < 28; i++) {
    const a = i / 28 * Math.PI * 2, lx = x + Math.sin(a) * r, lz = z + Math.cos(a) * r, h = heightAt(lx, lz);
    if (!inWorld(lx, lz, 4) || h > 4 || blocked(lx, lz)) continue;
    if (h > SEA + 0.05 && slopeAt(lx, lz) < C.MAX_WALK_SLOPE * 0.85) return { x: lx, z: lz, y: h };
    if (!cold && ice(lx, lz)) cold = { x: lx, z: lz, y: SEA + ICE.top };
    else if (!wade && h <= SEA + 0.05 && h > SEA - 0.8) wade = { x: lx, z: lz, y: h };
  }
  return cold || wade;
}

// ---- ice --------------------------------------------------------------------------------------------------------------
// Places that keep their water: [x, z, radius] and boxes. Houses (the homestead) and the shared building land are boxes.
const QUIET = [[VILLAGE.x, VILLAGE.z, VILLAGE.radius + 35]];
for (const id in BOSSES) { const a = BOSSES[id].arena; if (a) QUIET.push([a.x, a.z, Math.max(a.r + 10, a.leash || 0)]); }
for (const id in FOES) QUIET.push([FOES[id].home.x, FOES[id].home.z, 32]);
const inBox = (b, x, z, pad) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad;
/** '' where ice may form, else why not: 'house', 'village', 'arena', 'edge'. */
export function quiet(x, z) {
  if (!inWorld(x, z, 6)) return 'edge';
  if (inBox(HOME_LOT, x, z, 8)) return 'house';
  if (Math.hypot(x - QUIET[0][0], z - QUIET[0][1]) < QUIET[0][2] || inBox(AREA, x, z, 4)) return 'village';
  for (let i = 1; i < QUIET.length; i++) if (Math.hypot(x - QUIET[i][0], z - QUIET[i][1]) < QUIET[i][2]) return 'arena';
  return '';
}
/** The strip of ice a hero at (x, z) facing yaw makes: { x, z, yaw, len } from its first metre of water, or { why }. */
export function plan(x, z, yaw) {
  const [s, c] = fwd(yaw); let a = -1, b = -1, why = 'dry';
  for (let d = 0.5; d <= ICE.start + ICE.len; d += 0.5) {
    const px = x + s * d, pz = z + c * d, wet = depthAt(px, pz) > ICE.deep, no = wet ? quiet(px, pz) : '';
    if (a < 0) { if (d > ICE.start) break; if (no) { why = no; break; } if (wet) { a = b = d; } continue; }
    if (!wet || no || d - a > ICE.len) break;
    b = d;
  }
  if (a < 0) return { why };
  if (b - a < ICE.min) return { why: 'small' };
  return { x: x + s * a, z: z + c * a, yaw, len: b - a };
}
/** Metres from (x, z) to the middle line of a strip of ice. */
export function offIce(i, x, z) {
  const [s, c] = fwd(i.yaw), dx = x - i.x, dz = z - i.z, t = Math.min(i.len, Math.max(0, dx * s + dz * c));
  return Math.hypot(dx - s * t, dz - c * t);
}
export const onIce = (i, x, z, pad = 0) => offIce(i, x, z) <= ICE.r + pad;
