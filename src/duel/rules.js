// =============================================================================
// duel/rules.js — friendly fire between players: pure numbers, no DOM. The server (server/duel.mjs) decides with them,
// the game (duel/index.js) only shows them. FRIENDLYFIRE.md describes how it plays.
// =============================================================================
export const DUEL = Object.freeze({
  ARM: 5,              // seconds from switching it on until it counts
  HOLD: 8,             // seconds after a blow given or taken in which it cannot be switched off
  CALM: 5,             // seconds nobody can be hurt, or hurt anybody, after joining, travelling and getting up
  PER_MULT: 0.06,      // share of full health per 1.0 of the move's own strength. Levels and gear do not count between players
  MOST: Object.freeze({ normal: 0.1, charged: 0.14, plunge: 0.14, skill: 0.16, ult: 0.25 }),      // no single blow takes more
  FLOW: 0.2, STORE: 0.45,      // share of full health one player can take from another per second, and at one go
  VILLAGE: 'lanternrest',      // the area where nobody can be hurt
});
/** The bout as the server runs it, in milliseconds. */
export const BOUT = Object.freeze({
  ANSWER: 700,         // so long the game that was hit has to say how the blow ended; after that it stands
  DELAY: 250,          // allowance for the line
  PARRY: 450, LATE: 140,       // a parry press counts this long before a blow arrives, and this long after (the widest setting of timing/rules.js)
  AGAIN: 200,          // a parry also turns the rest of the same swing
  PRESS_EVERY: 900, DASH_EVERY: 700, STORE: 5,       // presses and dashes nobody makes faster for long
});
/** How a blow ended, told by the player it was meant for. */
export const TOOK = Object.freeze({ HIT: 0, DODGED: 1, PARRIED: 2 });
