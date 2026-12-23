// =============================================================================
// Aglitica: cafe/raise.js
// Puts Seb's Cafe on its ground while world.js builds the village. put = world.js' dress() for its site; wall, round, top = its colliders.
// The server reads the same walls as ROWS in plan.js.
// =============================================================================
import { CAFE, SOLIDS, at } from './plan.js';

export function raise({ put, wall, round, top, sign, stage }) {
  const { x, z, y, yaw } = CAFE; put('cafe', x, y, z, yaw, {}); sign(CAFE, y);
  for (const [lx, lz, w, d, lo, h, kind, ridge, rise] of SOLIDS) { const [px, pz] = at(lx, lz), o = { y, h, ...(lo === null ? {} : { lo }), ...(ridge ? { ridge, rise } : {}) }; if (d === null) round(px, pz, w, o, kind); else (kind === 'roof' ? top : wall)(px, pz, w, d, yaw, o, kind); }
  stage.addClearing({ x, z, hx: 3.1, hz: 2.3, ry: yaw, r: 0.5 }); const [tx, tz] = at(0, 3.95); stage.addClearing({ x: tx, z: tz, hx: 3.3, hz: 1.5, ry: yaw, r: 0.35 }); const [bx, bz] = at(3, 5.8); stage.addClearing({ x: bx, z: bz, r: 0.9 });
  stage.addOccluder({ x, z, hx: 2.9, hz: 2.1, ry: yaw, r: 1.4, s: 0.5 });
}
