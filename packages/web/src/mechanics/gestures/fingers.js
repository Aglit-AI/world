// =============================================================================
// gestures/fingers.js - closes the hands with the shared hold system (anime/hold/), so there is one way fingers work in the whole game.
// A movement asks for a named hold per hand; hold() keeps it, moves the hand's own holding point to match, and shapes the fingers.
// engine.js then only has to bring that point (sk.palmL, sk.palmR) to the thing.
// =============================================================================
import { hold, release, holding } from '../../characters/hold/index.js';
import { HOLDS } from '../../characters/hold/holds.js';

const SIDE = { L: 'left', R: 'right' };
export const hands = {
  bind(S) {
    const h = S.h, sk = S.sk, now = { L: null, R: null };
    S.palm = { get L() { return sk.palmL; }, get R() { return sk.palmR; } };                 // the hold system replaces and moves these
    S.hold = (p, n) => { const g = p.grip[n], H = HOLDS[g.hold] || HOLDS.tool; return { name: g.hold, r: g.r || H.r0 || 0, tilt: H.tilt || 0, wrap: H.wrap > 0, seat: S.palm[n] }; };
    S.let = (n) => { if (now[n] && holding(h, SIDE[n]) === now[n].name) release(h, SIDE[n]); now[n] = null; };
    /** r: metres on a 1.6 m hero. */
    S.fingers = (n, name, r, w, lean) => {
      if (S.ending && w < 0.3) { if (now[n]) S.let(n); return; }
      let a = now[n];
      if (!a || a.name !== name || holding(h, SIDE[n]) !== name) {
        a = now[n] = { name, o: { r } }; hold(h, SIDE[n], name, null, a.o);
      }
      a.o.r = r; if (sk.hands) sk.hands.lean[n === 'L' ? 0 : 1] = lean;
    };
  },
  free(S) { if (S.let) { S.let('L'); S.let('R'); } },
};
