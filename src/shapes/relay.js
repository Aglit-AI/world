// =============================================================================
// shapes/relay.js — the server's side of being a creature in a shared world (server/rooms.mjs loads it). Pure.
//   up    shape { s, k? }       s: a creature id (ids.js) or 0 for the hero; k: a slime's look
//   down  shape { p, s, k? }    to everybody else; a newcomer finds the same in the player's card as sh { s, k? }
// Only what is seen changes. Speed, reach and damage stay those of the hero on the field, checked as always (rules.mjs).
// =============================================================================
import { cleanShape } from './ids.js';

const PER_SEC = 1, BURST = 5;

export function addShape(SAY) {
  SAY.shape = (link, p, room, m, now) => {
    const to = m.s === 0 ? null : cleanShape(m);
    if (m.s !== 0 && !to) return link.trouble(5, 'shape');
    const b = p.shapeB || (p.shapeB = { n: BURST, at: now });
    b.n = Math.min(BURST, b.n + Math.max(0, now - b.at) / 1000 * PER_SEC); b.at = now;
    if (b.n < 1) return link.trouble(1, 'shape rate');
    b.n--;
    p.shape = to;
    return room.cast({ t: 'shape', p: p.slot, ...(to || { s: 0 }) }, p);
  };
}
/** What a player's card carries, or nothing while they are their hero. */
export const shapeCard = (p) => (p.shape ? { sh: p.shape } : {});
