// =============================================================================
// sea/referee.js — who sails, who is aboard and where the sea is frozen (src/worlds/dwamptopia/geography/sailing/SEA.md). The server loads it for every world
// (server/rooms.mjs); a player on their own runs the very same code in the browser (index.js). Pure: no three.js, no DOM.
//   up    sea { a: 'call', yaw }       a skiff of my own near me        { a: 'on', i }    step aboard skiff i        { a: 'off' }   step off
//         sea { a: 'ice', yaw }        freeze the water before me       { a: 'want' }     tell me everything again
//   down  sea { a: 'all', b: [skiff], l: [ice] }     { a: 'boat', b: skiff }     { a: 'gone', i }     { a: 'ice', l: [ice] }
//         sea { a: 'crack', i, e }     { a: 'melt', i }                 { a: 'no', why }  only to who asked
//   skiff { i, o: owner, x, z, w: yaw, s: [slot or -1, helm first] }     ice { i, p, x, z, w, n: length, c, e: ms until it cracks, melts }
// A skiff is where its helm is: the 15-a-second positions already say so. Everybody else aboard is put on their seat here, whatever
// their own game says. seaStep() is asked about every position: a hero stands on deep water only aboard or on ice.
// =============================================================================
import { heightAt } from '../../../../core.js';
import { PF, PLAYER_STATES } from '../../../../net/protocol.js';
import { BOAT, SEATS, ICE, spot, floats, mooring, plan, offIce, onIce } from './rules.js';

const ON_FEET = new Set(['ground', 'action', 'dash'].map((s) => PLAYER_STATES.indexOf(s)));
const STEP_MS = 700;            // so long a hero may still stand where the ice has just gone, or is about to come
const PACE = BOAT.full * 1.15, PACE_BURST = PACE * 2.5 + 3;   // metres a second, and what a stalled line may catch up with
const SLIP = 7;                 // further than this from the seat: the hero was carried off (a jump to a Waylamp, waking up)
const DEEP = 1.7, SETTLE_MS = 900;
const round = (v) => Math.round(v * 100) / 100;
const isYaw = (v) => typeof v === 'number' && v >= -10 && v <= 10;
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export const seaOf = (room) => room.sea || (room.sea = { boats: new Map(), ice: new Map(), next: 1, was: [] });
function pays(p, name, per, most, now) {
  const all = p.seaB || (p.seaB = Object.create(null)), b = all[name] || (all[name] = { n: most, at: now });
  b.n = Math.min(most, b.n + Math.max(0, now - b.at) / 1000 * per); b.at = now;
  if (b.n < 1) return false;
  b.n--; return true;
}
const boatRow = (b) => ({ i: b.i, o: b.o, x: round(b.x), z: round(b.z), w: round(b.yaw), s: b.seats.map((q) => (q ? q.slot : -1)) });
const iceRow = (i, now) => ({ i: i.i, p: i.p, x: round(i.x), z: round(i.z), w: round(i.yaw), n: round(i.len), c: Math.max(0, Math.round(i.crackAt - now)), e: Math.max(0, Math.round(i.endAt - now)) });
export const boatOf = (room, p) => { if (room.sea) for (const b of room.sea.boats.values()) if (b.seats.includes(p)) return b; return null; };
const tellBoat = (room, b) => room.cast({ t: 'sea', a: 'boat', b: boatRow(b) });

/** Free a seat. The next one aboard takes the helm. */
export function leave(room, p, now) {
  const b = boatOf(room, p); if (!b) return false;
  b.seats[b.seats.indexOf(p)] = null; p.seaAt = null; b.idleAt = now;
  if (!b.seats[0]) { const k = b.seats.findIndex(Boolean); if (k > 0) { helm(b, b.seats[k], now); b.seats[k] = null; seat(b, now); } }
  tellBoat(room, b);
  return true;
}
/** p takes the helm: for a moment their own game is still catching up, so the seat decides (seaStep). */
function helm(b, p, now) { b.seats[0] = p; p.seaAt = null; p.seaPace = null; p.yaw = b.yaw; p.seaNew = now; }
/** Put everybody aboard on their seat, except the helm, whose place says where the skiff is. */
function seat(b, now) {
  b.seats.forEach((q, k) => {
    if (!q) return;
    const s = spot(b.x, b.z, b.yaw, SEATS[k]);
    if (k > 0 || !q.seaAt) { q.x = s.x; q.z = s.z; q.y = BOAT.deck; }
    q.seaAt = { x: q.x, z: q.z }; q.movedAt = now;
  });
}
/** The helm has moved: so has the skiff. */
function follow(b, now) {
  const h = b.seats[0]; if (!h) return;
  const c = spot(h.x, h.z, h.yaw, [-SEATS[0][0], -SEATS[0][1]]);
  b.x = c.x; b.z = c.z; b.yaw = h.yaw; seat(b, now);
}
const slipped = (p) => p.seaAt && flat(p, p.seaAt) > SLIP;

/**
 * Asked by the server about every position a player sends, before it is taken. s is the decoded state; a passenger's is put on the seat.
 * Returns false when this place cannot be: standing on water, a skiff on land or too fast.
 */
export function seaStep(room, p, s, now) {
  let b = boatOf(room, p);
  if (b && (slipped(p) || p.dead)) { leave(room, p, now); b = null; }
  if (b) {
    if (b.seats[0] !== p || now - p.seaNew < SETTLE_MS) { if (b.seats[0] === p) p.yaw = b.yaw; const q = spot(b.x, b.z, b.yaw, SEATS[b.seats.indexOf(p)]); s.x = q.x; s.z = q.z; s.y = BOAT.deck; return true; }
    const c = spot(s.x, s.z, s.yaw, [-SEATS[0][0], -SEATS[0][1]]), d = flat(s, p), B = p.seaPace || (p.seaPace = { v: PACE_BURST, at: now });
    B.v = Math.min(PACE_BURST, B.v + Math.max(0, now - B.at) / 1000 * PACE); B.at = now;
    if (B.v < d || s.y < -1 || s.y > 1.6 || !floats(c.x, c.z, s.yaw, BOAT.draft * 0.5)) { p.yaw = b.yaw; return false; }
    B.v -= d;
    return true;
  }
  const wet = heightAt(s.x, s.z) < -DEEP && s.y > -0.75;                     // a swimmer's feet are at -0.95
  if (!wet || !(ON_FEET.has(s.state) || s.flags & PF.GROUNDED) || held(room, s.x, s.z, now)) { p.seaWet = 0; return true; }
  if (flat(s, p) < 0.05) return true;                                        // standing still is let be, but wins no new time to walk
  if (!p.seaWet) p.seaWet = now;
  return now - p.seaWet < STEP_MS;
}
/** Is there something to stand on here? room.decks: other things that carry (home-made floats): functions (x, z) -> boolean. */
function held(room, x, z, now) {
  const S = room.sea;
  if (S) {
    for (const i of S.ice.values()) if (onIce(i, x, z, 0.9)) return true;
    for (const i of S.was) if (now - i.gone < STEP_MS && onIce(i, x, z, 0.9)) return true;
  }
  return !!room.decks && room.decks.some((f) => f(x, z));
}

function crack(room, i, now) { if (i.cracked) return; i.cracked = true; i.crackAt = now; i.endAt = Math.min(i.endAt, now + ICE.warn * 1000); room.cast({ t: 'sea', a: 'crack', i: i.i, e: Math.round(i.endAt - now) }); }
const GAP = ICE.r + ICE.clear * 0.6;      // from the middle of the ice to the middle of a skiff
/** Water beside a new strip of ice where an empty skiff can wait, the nearer side first. Or null. */
function aside(S, at, b) {
  const s = Math.sin(at.yaw), c = Math.cos(at.yaw), dx = b.x - at.x, dz = b.z - at.z, along = dx * s + dz * c, off = dx * c - dz * s;
  for (const side of off < 0 ? [-1, 1] : [1, -1]) { const q = side * (GAP + 0.3), x = at.x + s * along + c * q, z = at.z + c * along - s * q;
    if (floats(x, z, b.yaw) && [...S.ice.values()].every((i) => offIce(i, x, z) >= GAP) && [...S.boats.values()].every((o) => o === b || flat(o, { x, z }) >= 5)) return { x, z }; }
  return null;
}
const fit = (p) => p.here !== false && !p.dead && !(p.flags & (PF.AWAY | PF.HOME));

const DO = {
  want(link, p, room, m, now) { if (pays(p, 'want', 0.5, 3, now)) seaWelcome(room, p, now); },
  call(link, p, room, m, now, no) {
    if (!isYaw(m.yaw)) return link.trouble(10, 'sea call');
    if (!pays(p, 'call', 0.4, 2, now)) return no('soon');
    if (!fit(p) || boatOf(room, p) || Math.abs(p.y) > 6) return no('here');
    const S = seaOf(room), old = [...S.boats.values()].find((b) => b.o === p.slot);
    if (old && old.seats.some(Boolean)) return no('busy');
    const at = mooring(p.x, p.z, m.yaw); if (!at) return no('water');
    for (const b of S.boats.values()) if (b !== old && flat(b, at) < 5) return no('room');
    if (old) { S.boats.delete(old.i); room.cast({ t: 'sea', a: 'gone', i: old.i }); }
    const b = { i: S.next++, o: p.slot, x: at.x, z: at.z, yaw: at.yaw, seats: SEATS.map(() => null), idleAt: now };
    S.boats.set(b.i, b); return tellBoat(room, b);
  },
  on(link, p, room, m, now, no) {
    const b = Number.isInteger(m.i) && room.sea ? room.sea.boats.get(m.i) : null;
    if (!b) return no('gone');
    if (!pays(p, 'on', 1, 4, now)) return no('soon');
    if (!fit(p) || boatOf(room, p)) return no('here');
    if (flat(p, b) > BOAT.board + 1.5 || Math.abs(p.y) > 6) return no('far');
    const k = b.seats.indexOf(null); if (k < 0) return no('full');
    if (k === 0) helm(b, p, now); else { b.seats[k] = p; p.seaAt = null; } b.idleAt = now; seat(b, now);
    return tellBoat(room, b);
  },
  off(link, p, room, m, now) { leave(room, p, now); },
  ice(link, p, room, m, now, no) {
    if (!isYaw(m.yaw)) return link.trouble(10, 'sea ice');
    if (!fit(p) || boatOf(room, p) || Math.abs(p.y) > 2.5) return no('here');
    const S = seaOf(room), mine = [...S.ice.values()].filter((i) => i.p === p.slot);
    if (mine.length >= ICE.most || S.ice.size >= ICE.room) return no('many');
    const at = plan(p.x, p.z, m.yaw); if (at.why) return no(at.why);
    // an empty skiff in the way drifts aside; short of one with somebody aboard, or with no room to drift, the ice ends
    let drift = null;
    for (const b of S.boats.values()) if (offIce(at, b.x, b.z) < GAP) {
      const to = !drift && !b.seats.some(Boolean) && aside(S, at, b); if (to) { drift = { b, to }; continue; }
      while (at.len >= ICE.min && offIce(at, b.x, b.z) < GAP) at.len -= 0.5;
      if (at.len < ICE.min) return no('boat');
    }
    if (!pays(p, 'ice', 1 / ICE.every, ICE.burst, now)) return no('soon');
    if (drift) { drift.b.x = drift.to.x; drift.b.z = drift.to.z; tellBoat(room, drift.b); }
    const i = { i: S.next++, p: p.slot, ...at, crackAt: now + ICE.crack * 1000, endAt: now + ICE.life * 1000, cracked: false };
    S.ice.set(i.i, i); room.cast({ t: 'sea', a: 'ice', l: [iceRow(i, now)] });
    const whole = mine.filter((q) => !q.cracked); if (whole.length >= ICE.own) crack(room, whole[0], now);       // the oldest makes way
    return undefined;
  },
};
export function addSea(SAY) {
  SAY.sea = (link, p, room, m, now) => {
    const fn = typeof m.a === 'string' && Object.hasOwn(DO, m.a) ? DO[m.a] : null;
    if (!fn) return link.trouble(5, 'sea');
    if (!pays(p, 'any', 4, 12, now)) return link.trouble(1, 'sea rate');
    return fn(link, p, room, m, now, (why) => { link.send({ t: 'sea', a: 'no', why }); });
  };
}
export function seaWelcome(room, p, now = room.now) {
  const S = room.sea; room.tell(p, { t: 'sea', a: 'all', b: S ? [...S.boats.values()].map(boatRow) : [], l: S ? [...S.ice.values()].map((i) => iceRow(i, now)) : [] });
}
export function seaUnseat(room, p) {
  const S = room.sea; if (!S) return;
  leave(room, p, room.now);
  for (const b of S.boats.values()) if (b.o === p.slot) { if (b.seats.some(Boolean)) b.o = -1; else { S.boats.delete(b.i); room.cast({ t: 'sea', a: 'gone', i: b.i }); } }
}
/** Every tick: skiffs follow their helm, ice warns, breaks under too many and melts. */
export function seaTick(room, now) {
  const S = room.sea; if (!S) return;
  for (const b of [...S.boats.values()]) {
    for (const q of b.seats.slice()) if (q && (q.dead || slipped(q) || (q.here === false && now - (q.lostAt || 0) > BOAT.lost * 1000))) leave(room, q, now);
    if (b.seats.some(Boolean)) { b.idleAt = now; follow(b, now); }
    else if (now - b.idleAt > BOAT.idle * 1000) { S.boats.delete(b.i); room.cast({ t: 'sea', a: 'gone', i: b.i }); }
  }
  if (S.was.length) S.was = S.was.filter((i) => now - i.gone < STEP_MS);
  for (const i of [...S.ice.values()]) {
    if (now >= i.endAt) { S.ice.delete(i.i); i.gone = now; S.was.push(i); room.cast({ t: 'sea', a: 'melt', i: i.i }); continue; }
    if (i.cracked) continue;
    let n = 0; for (const p of room.present()) if (!p.dead && Math.abs(p.y - ICE.top) < 0.6 && onIce(i, p.x, p.z)) n++;
    if (n > ICE.hold || now >= i.crackAt) crack(room, i, now);
  }
}
