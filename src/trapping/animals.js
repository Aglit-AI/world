// trapping/animals.js - wild animals and traps, on the server: may animal w be standing on a trap at (x, z)? And taking a trapped one home.
// (referee.js, wildlife/herds.js, server/wilds.mjs)
import { layout, placeAt, STRAY } from '../wildlife/herds.js';
import { parts } from './referee.js';

const DRIFT = 5, O = { x: 0, z: 0 };       // metres for a late message and a clock a little off
let herds = null;
const animals = () => { if (!herds) { herds = new Map(); for (const h of layout()) for (const a of h.members) herds.set(a.i, a); } return herds; };
const free = (room, i) => { const a = animals().get(i); return a && !a.baby && room.wild && !room.wild.w.gone(i) ? a : null; };
parts.animal = (room, w, x, z, r) => {
  const a = free(room, w); if (!a) return null;
  let d = 1e9;
  for (const sleep of [false, true]) { placeAt(a, Date.now() / 1000, sleep, O); d = Math.min(d, Math.hypot(x - O.x, z - O.z)); }
  return d > r + STRAY + DRIFT ? null : { k: 'w', i: w, x, z, size: 'small' };
};
/** Held at the trap (the referee knows where that is). An animal needs no wearing down: a bun is enough. */
parts.about = (room, i) => (free(room, i) ? { size: 'animal', share: 1 } : null);
parts.take = (room, i, p) => {
  const a = free(room, i); if (!a) return null;
  return { d: a.k.id, x: 0, z: 0, l: [], after: () => { if (room.wild.w.tame(i, room.now)) room.cast({ t: 'wild', a: 'mine', i, p: p.slot }); } };
};
