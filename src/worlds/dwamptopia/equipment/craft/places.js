// craft/places.js - where things can be repaired: a forge or a camp. Pure, read by the game and the server.
import { VILLAGE } from '../../content/data.js';
import { HUNT_CAMPS, HUNT_BENCH } from '../../creatures/huntdata.js';
const at = (o, r) => ({ x: o.x, z: o.z, r });
export const PLACES = [at(VILLAGE.props.anvil, 7), at(VILLAGE.props.cookpot, 6), at(HUNT_BENCH, 6), ...Object.values(HUNT_CAMPS).map((c) => at(c, 9))];
export const nearFire = (x, z) => PLACES.some((p) => Math.hypot(p.x - x, p.z - z) <= p.r);
