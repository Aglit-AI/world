// =============================================================================
// carshiv/relay.js - the server's side of Carshiv (server/rooms.mjs loads it). Pure: no three.js, no DOM.
// Where they run follows from the clock alone. The only thing to tell is that somebody holds them up, and how late that made them.
//   up and down   carshiv { l, h }     l: seconds late, 0 to LATE; h: 1 while somebody holds them up
// They make it up again: CATCH seconds in every second. Everybody counts that down alike.
// =============================================================================
export const LATE = 600, CATCH = 0.2, HOLD_MS = 8000;
const PER_SEC = 2, BURST = 8, r1 = (v) => Math.round(v * 10) / 10;
/** How late now, from what was told `ms` ago. */
export const lateNow = (l, h, ms) => { const held = h ? Math.min(ms, HOLD_MS) : 0; return Math.min(LATE, Math.max(0, l + held / 1000 - (ms - held) / 1000 * CATCH)); };

export function addCarshiv(SAY) {
  SAY.carshiv = (link, p, room, m, now) => {
    if (!Number.isFinite(m.l) || m.l < 0 || m.l > LATE || (m.h !== 0 && m.h !== 1)) return link.trouble(5, 'carshiv');
    const b = p.carshivB || (p.carshivB = { n: BURST, at: now }); b.n = Math.min(BURST, b.n + Math.max(0, now - b.at) / 1000 * PER_SEC); b.at = now; if (b.n < 1) return link.trouble(1, 'carshiv rate'); b.n--;
    // nobody can make them later than the time that has really passed since the last word
    const was = room.carshiv, l = r1(Math.min(m.l, was ? lateNow(was.l, was.h, now - was.at) + Math.min(12, (now - was.at) / 1000 + 1.5) : 12));
    room.carshiv = { l, h: m.h, at: now }; return room.cast({ t: 'carshiv', l, h: m.h }, p);
  };
}
/** For somebody who has just come in. */
export function carshivWelcome(room, p, now) { const k = room.carshiv; if (!k) return; const l = r1(lateNow(k.l, k.h, now - k.at)); if (l > 0.3) p.link.send({ t: 'carshiv', l, h: k.h && now - k.at < HOLD_MS ? 1 : 0 }); }
