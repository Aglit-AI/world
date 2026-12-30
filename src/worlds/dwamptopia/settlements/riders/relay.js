// =============================================================================
// riders/relay.js - the server's side of the two on bikes (server/rooms.mjs loads it). Pure: no three.js, no DOM.
// Where they are follows from the clock alone. The only thing to tell is that somebody holds one up, and how late that made them.
//   up and down   bike { i, l, h }     i: which rider (0, 1); l: seconds late, 0 to LATE; h: 1 while somebody holds them up
// A rider who is late makes it up again: CATCH seconds in every second. Everybody counts that down alike.
// =============================================================================
export const RIDERS = ['ash', 'cindy'], LATE = 900, CATCH = 0.15, HOLD_MS = 8000;
const PER_SEC = 2, BURST = 8, r1 = (v) => Math.round(v * 10) / 10;

/** How late now, from what was told `ms` ago. */
export const lateNow = (l, h, ms) => { const held = h ? Math.min(ms, HOLD_MS) : 0; return Math.min(LATE, Math.max(0, l + held / 1000 - (ms - held) / 1000 * CATCH)); };

export function addBikes(SAY) {
  SAY.bike = (link, p, room, m, now) => {
    if (!Number.isInteger(m.i) || m.i < 0 || m.i >= RIDERS.length || !Number.isFinite(m.l) || m.l < 0 || m.l > LATE || (m.h !== 0 && m.h !== 1)) return link.trouble(5, 'bike');
    const b = p.bikeB || (p.bikeB = { n: BURST, at: now }); b.n = Math.min(BURST, b.n + Math.max(0, now - b.at) / 1000 * PER_SEC); b.at = now; if (b.n < 1) return link.trouble(1, 'bike rate'); b.n--;
    const L = room.bikes || (room.bikes = []), was = L[m.i], know = was ? lateNow(was.l, was.h, now - was.at) : 0;
    // nobody can make a rider later than the time that has really passed since the last word
    const l = r1(Math.min(m.l, know + (was ? Math.min(12, (now - was.at) / 1000 + 1.5) : 12)));
    L[m.i] = { l, h: m.h, at: now }; return room.cast({ t: 'bike', i: m.i, l, h: m.h }, p);
  };
}
/** For somebody who has just come in. */
export function bikesWelcome(room, p, now) { (room.bikes || []).forEach((b, i) => { if (!b) return; const l = r1(lateNow(b.l, b.h, now - b.at)); if (l > 0.3) p.link.send({ t: 'bike', i, l, h: b.h && now - b.at < HOLD_MS ? 1 : 0 }); }); }
