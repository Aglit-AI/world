// World — walls.mjs: buildings of the villages players found (village.mjs) count as walls too, like the island's own (src/mechanics/climb/referee.js).
import { villageAt } from './village.mjs';
import { villageSolids } from '#game/worlds/dwamptopia/settlements/village/solids.js';
import { box, createSolids, createStore, round, through } from '#game/mechanics/climb/solids.js';

const made = new WeakMap();                                  // village -> { sig, S }
/** Its solids, made again only when a building was added, finished, damaged, mended or taken away. */
function solidsAt(v) {
  let sig = ''; for (const b of v.b) sig += b.n + (b.done ? 'd' : '-') + (b.hurt ? 'h' : '-') + ' ';
  let e = made.get(v); if (e && e.sig === sig) return e.S;
  const store = createStore(); for (const q of villageSolids(v, box, round)) store.add(q);
  made.set(v, (e = { sig, S: createSolids([store]) })); return e.S;
}
/** May somebody go straight from p to s, as far as a village there is concerned? */
export function villageStep(hub, p, s, room) {
  if (Math.hypot(s.x - p.x, s.z - p.z) < 0.02) return true;
  const v = villageAt(hub, s.x, s.z, room) || villageAt(hub, p.x, p.z, room);
  return !v || !v.b.length || !through(solidsAt(v), p, s);
}
