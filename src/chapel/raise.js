// =============================================================================
// Aglitica: chapel/raise.js
// Puts the church on its ground while world.js builds the village. put = world.js' dress() for its site; wall, top = its colliders.
// The server reads the same walls as ROWS in plan.js.
// =============================================================================
import { CHAPEL, NAVE, TOWER, SOLIDS, FLAT, at } from './plan.js';

export function raise({ put, wall, top, stage }) {
  const { x, z, y, yaw } = CHAPEL; put('chapel', x, y, z, yaw, {});
  for (const [lx, lz, w, d, lo, h, kind, ridge, rise] of SOLIDS) { const [px, pz] = at(lx, lz), o = { y, h, ...(lo === null ? {} : { lo: lo }), ...(ridge ? { ridge, rise } : {}) }; (kind === FLAT ? top : wall)(px, pz, w, d, yaw, o, kind); }
  stage.addClearing({ x, z, hx: NAVE.W / 2 + 0.3, hz: NAVE.D / 2 + 0.4, ry: yaw, r: 0.5 }); const [tx, tz] = at(TOWER.x, TOWER.z), [sx, sz] = at(0, NAVE.D / 2 + 1); stage.addClearing({ x: tx, z: tz, r: TOWER.S / 2 + 0.5 }); stage.addClearing({ x: sx, z: sz, hx: 1.6, hz: 1, ry: yaw, r: 0.6 });
  for (let b = 8.6; b < 16; b += 1.1) { const [px, pz] = at(0, b); stage.addClearing({ x: px, z: pz, r: 1.0 }); }
  stage.addOccluder({ x, z, hx: NAVE.W / 2 - 0.2, hz: NAVE.D / 2 - 0.2, ry: yaw, r: 1.4, s: 0.5 }); stage.addOccluder({ x: tx, z: tz, hx: 1.3, hz: 1.3, ry: yaw, r: 1.4, s: 0.5 });
}
