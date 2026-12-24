import { HALLS, FORECOURT } from './earth/quillrise/halls.js';
// Threadgate destinations and loadout rules share one set of coordinates.
import { G, C, heightAt } from './core.js';
import { VILLAGE, WAYPOINTS } from './data.js';
import { PLACE, SHORES, PORTS } from './earth/lands.js';
import { PLOTS } from './earth/plots.js';

const town = (id, x, z, yaw) => ({ id, name: PLACE[id].name, land: PLACE[id].land, x: PLACE[id].x + x, z: PLACE[id].z + z, yaw });
export const GATES = [
  { id: 'lanternrest', name: VILLAGE.name, land: 'lumenreach', x: -14.6, z: 301.2, yaw: -0.9 },
  town('e_waxwick', 12.5, 6, -1.9), town('e_drumleaf', 13, 3, -1.75),
  ...SHORES.map(({ land, x, z }) => ({ id: land, name: PORTS[land][0], land, x, z, yaw: 0 })),
  ...PLOTS.map((p) => ({ id: p.id, name: p.gate.name || p.name, land: p.id, x: p.x + p.gate.u, z: p.z + p.gate.v, yaw: p.gate.yaw })),
  ...HALLS.map(h => ({ ...town(h.id, 0, FORECOURT, Math.PI), campus: true })),
  town('q_landing', 22, -5.5, Math.PI / 2), // Keep the old pier as a second campus waypoint.
];

export function atWaypoint(p, radius = 5) {
  const close = w => (p.x - w.x) ** 2 + (p.z - w.z) ** 2 <= radius ** 2;
  return (WAYPOINTS.some(close) || GATES.some(close)) && Math.abs(p.y - heightAt(p.x, p.z)) <= 4;
}

// Recheck on the actual change. A menu or a held shortcut may outlive safe proximity.
export function loadoutLock() {
  if (G.combat.inCombat || G.time.now - G.combat.lastT < C.COMBAT_EXIT) return 'Finish combat before changing gear at a waypoint.';
  if (!atWaypoint(G.player.pos)) return 'Visit a waypoint or Threadgate to change weapons, elements or characters.';
  if (G.player.action) return 'Finish your move first.';
  return '';
}
