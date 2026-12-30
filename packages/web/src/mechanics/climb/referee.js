// =============================================================================
// World — climb/referee.js
// The server's side of walls and roofs (CLIMB.md): asked about every position a player sends. Going over things is free, going through a
// wall is not. The island's own walls come from static.js, things on shared land from the room's own map. Pure: no three.js, no DOM.
// =============================================================================
import { createStore, createSolids, through } from './solids.js';
import { ROWS } from './static.js';
import { ROWS as CHAPEL } from '../../worlds/dwamptopia/settlements/chapel/plan.js';
import { ROWS as VIK } from '../../worlds/dwamptopia/settlements/vik/who.js';
import { LIBRARY_ROWS } from '../../worlds/dwamptopia/settlements/rachel/who.js';
import { ROWS as CAFE } from '../../worlds/dwamptopia/settlements/cafe/plan.js';
import { itemByType } from '../../worlds/dwamptopia/housing/home/catalog.js';
import { solidsOf, topOf } from '../../worlds/dwamptopia/housing/home/rules.js';

export const readRow = ([k, x, z, a, b, yaw, lo, top, kind, ridge, rise]) => ({ x, z, ...(k ? { hx: a, hz: b, c: Math.cos(yaw), s: Math.sin(yaw) } : { r: a }), lo: lo === null ? -Infinity : lo, top: top === null ? Infinity : top, kind, ...(ridge === 'o' ? { dome: rise } : ridge ? { ridge, rise } : null) });
const land = createStore(); for (const row of [...ROWS, ...CAFE, ...VIK, ...CHAPEL, ...LIBRARY_ROWS]) land.add(readRow(row));

/** The things on a room's shared land, made again when that land changed. */
function thingsOf(room) {
  const map = room.bld && room.bld.map; if (!map) return null; const had = room.climb; if (had && had.rev === map.rev && had.map === map) return had.store;
  const store = createStore(); for (const t of map.every()) for (const q of t.plot.items) { const e = itemByType(q[0]); if (!e || e.flat || e.floats) continue; const y = t.plot.heightAt(q[1] / 4, q[2] / 4); for (const o of solidsOf(e, q)) store.add({ ...o, c: Math.cos(o.a || 0), s: Math.sin(o.a || 0), lo: -Infinity, ...topOf(e, q, y), x: o.x + t.x0, z: o.z + t.z0 }); }
  room.climb = { rev: map.rev, map, store }; return store;
}
const alone = createSolids([land]);
/** May this player go straight from where the server knows them (p) to s? */
export function wallStep(room, p, s) {
  if (Math.hypot(s.x - p.x, s.z - p.z) < 0.02) return true;
  const things = thingsOf(room), raised = room.raise && room.raise.size ? room.raise.grid : null;                       // raised: snapped walls and ramps (src/raise)
  return !through(things || raised ? createSolids([land, things, raised].filter(Boolean)) : alone, p, s);
}
