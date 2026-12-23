// =============================================================================
// gestures/relay.js - the server's side of everyday movements in a shared world (server/rooms.mjs loads it). Pure: no three.js, no DOM.
//   up    gest { a: 'do', id }        id: a movement of moves.js that one person can do, or 0 when it is over
//         gest { a: 'ask', to, id }   a gesture for two, offered to the player in seat `to`
//         gest { a: 'yes' | 'no', to }   the answer to the one who asked
//   down  gest { p, id }              to everybody else; a newcomer finds the same in the player's card as gs
//         gest { p, id, q, m: [x, z, yaw] }   both agreed: where they meet, and the way from p to q. To everybody, both of them too
//         gestask { p, id }           somebody offers;  gestno { p }   they would rather not
//   up    emo { n }                   one of the drawn faces of faces.js, by its place in the list;  down  emo { p, n }  to everybody near
// Nothing here moves anybody, touches a fight or passes on a word: ids are looked up in our own list.
// =============================================================================
import { MOVES } from './moves.js';
import { FACE_COUNT, PER_SEC as FACES_SEC, BURST as FACES_BURST, FAR } from './faces.js';

const PER_SEC = 2, BURST = 6, NEAR = 3.6, WAIT = 12000;
const own = (id) => typeof id === 'string' && Object.prototype.hasOwnProperty.call(MOVES, id);
const free = (p) => p && p.here && !p.away && !p.dead;
const close = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) < NEAR && Math.abs(a.y - b.y) < 1.2;
const r2 = (v) => Math.round(v * 100) / 100;

export function addGest(SAY) {
  addFaces(SAY);
  SAY.gest = (link, p, room, m, now) => {
    const b = p.gestB || (p.gestB = { n: BURST, at: now });
    b.n = Math.min(BURST, b.n + Math.max(0, now - b.at) / 1000 * PER_SEC); b.at = now;
    if (b.n < 1) return link.trouble(1, 'gest rate');
    b.n--;
    if (m.a === 'do') {
      if (m.id !== 0 && (!own(m.id) || MOVES[m.id].two)) return link.trouble(5, 'gest');
      p.gest = m.id && !MOVES[m.id].dur ? m.id : 0;                        // only what lasts is told to newcomers
      return room.cast({ t: 'gest', p: p.slot, id: m.id }, p);
    }
    const q = Number.isInteger(m.to) && m.to >= 0 && m.to < room.players.length ? room.players[m.to] : null;
    if (!q || q === p) return link.trouble(2, 'gest who');
    if (m.a === 'ask') {
      if (!own(m.id) || !MOVES[m.id].two) return link.trouble(5, 'gest');
      if (!free(p) || !free(q) || !close(p, q)) return p.link && p.link.send({ t: 'gestno', p: q.slot });
      p.gestAsk = { to: q, id: m.id, at: now };
      return q.link.send({ t: 'gestask', p: p.slot, id: m.id });
    }
    if (m.a !== 'yes' && m.a !== 'no') return link.trouble(5, 'gest');
    const ask = q.gestAsk; if (!ask || ask.to !== p || now - ask.at > WAIT) return undefined;
    q.gestAsk = null;
    if (m.a === 'no' || !free(p) || !free(q) || !close(p, q)) return q.link && q.link.send({ t: 'gestno', p: p.slot });
    p.gest = q.gest = 0;
    return room.cast({ t: 'gest', p: q.slot, id: ask.id, q: p.slot, m: [r2((p.x + q.x) / 2), r2((p.z + q.z) / 2), r2(Math.atan2(p.x - q.x, p.z - q.z))] });
  };
}
/** A face over the head: a number and nothing else, at any time, also in a fight. */
function addFaces(SAY) {
  SAY.emo = (link, p, room, m, now) => {
    if (!Number.isInteger(m.n) || m.n < 0 || m.n >= FACE_COUNT) return link.trouble(5, 'emo');
    const b = p.emoB || (p.emoB = { n: FACES_BURST, at: now });
    b.n = Math.min(FACES_BURST, b.n + Math.max(0, now - b.at) / 1000 * FACES_SEC); b.at = now; if (b.n < 1) return link.trouble(1, 'emo rate'); b.n--;
    for (const q of room.players) if (q && q !== p && q.here && q.link && Math.hypot(p.x - q.x, p.z - q.z) <= FAR) q.link.send({ t: 'emo', p: p.slot, n: m.n });
    return undefined;
  };
}
/** What a player's card carries, or nothing while they do nothing that lasts. */
export const gestCard = (p) => (p.gest ? { gs: p.gest } : {});
