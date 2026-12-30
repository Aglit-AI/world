// invent/yard.js — the workbench meadow at the west edge of Dwampville: loose parts and a ready-made cart for whoever comes by (INVENT.md). Pure.
// They belong to nobody (owner -1). Picking up a loose part, or pegging something onto it, makes it that player's; a new one is laid out
// later. The cart is there to drive and to copy: nobody can take it apart, and when it was left somewhere a new one stands here again.
import { PART } from './parts.js';
import { PLANS } from './plans.js';
import { single } from './design.js';

export const NOBODY = -1;
export const BENCH = [-53, 335];                              // the workbench (bench.js), and the middle of the meadow beside it
export const YARD_AT = { x: -48, z: 329 };
const X = YARD_AT.x, Z = YARD_AT.z;
/** [part, x, z, turn]: enough for a small cart that drives. Set apart, so that each can be walked around. */
export const YARD = [
  ['deck', 0, 0, 0], ['slimewheel', -2.6, -1.4, 0], ['slimewheel', -2.6, 0.6, 0.8], ['wheel', 2.6, -1.4, 0.4], ['wheel', 2.6, 0.6, 0],
  ['helm', 0.2, 2.8, 2.9], ['bellows', -2, 2.8, 2.4], ['lantern', 2.6, 3, 0],
].map(([id, x, z, yaw]) => ({ d: single(PART[id].n), x: X + x, z: Z + z, yaw })).concat([{ d: PLANS.find((p) => p.id === 'cart').d(), x: X + 5.2, z: Z - 0.6, yaw: 0 }]);
export const YARD_NEAR = 70, YARD_WAIT = 90000;                 // laid out when somebody is this near; ms until a taken part is replaced
export const YARD_FAR = 9;                                      // m from its place: counts as taken once nobody uses it
