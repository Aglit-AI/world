// =============================================================================
// Aglit World - anime/line/check.js
// The quiet self-check: whoever is near and has had nothing to show for ten seconds is named in the log with the reason, and made again.
// =============================================================================
import { G } from '../../core.js';
import { asked, hurry } from './line.js';

const EVERY = 3, LONG = 10, told = new Map();
export const found = [];                                      // for tests: [name, seconds, reason]
/** people: the figures; nobody else is looked at. */
export function lookAround(people) {
  if (document.hidden || (G.mode !== 'play' && G.mode !== 'dialogue')) return; const c = G.player.pos;
  for (const h of people) {
    const p = h.root.position, d = Math.hypot(p.x - c.x, p.z - c.z); if (d > 40 || !h.root.parent || !h.root.visible) { h.bare = 0; continue; }
    const b = h.skin || (h.stand && h.stand.skin); if (b && b.group.parent === h.root) { h.bare = 0; continue; }
    h.bare = (h.bare || 0) + EVERY; if (h.bare < LONG) continue; const j = asked(h), why = b ? 'the body came off the figure' : !j ? 'not in the line' : j.state === 'rest' ? 'failed: ' + j.err : j.state === 'files' ? 'its file is not here yet' : j.state === 'work' ? 'being made' : 'waiting in the line';
    const n = told.get(h.who) || 0; if (n < 5) { told.set(h.who, n + 1); console.warn('[bodies] ' + h.who + ', ' + Math.round(d) + ' m away, has had no body for ' + h.bare + ' s: ' + why + '. Trying again.'); } found.push([h.who, h.bare, why]); if (found.length > 50) found.shift();
    if (b) h.root.add(b.group); else if (j) hurry(h); else if (h.wants) h.wants(); h.bare = 0;
  }
}
