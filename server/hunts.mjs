import { canParry } from '../src/worlds/dwamptopia/equipment/arms.js';
// World server - hunts.mjs
// Big-beast hunts with friends (HUNT.md). One hunter's page leads the beast: it decides its moves, and the others' pages follow it.
// The taker of the writ leads first; when that page goes quiet, another hunter's takes over. This server keeps what must be fair:
// the beast's health (it grows with every hunter who joins), its last stand, whom it goes after, who is in the party (four at most),
// how much each of them did, and who is paid when it falls (room.pay, no level or XP in the message).
//
// Client says:  hopen {b, hp, x, z}   I took a writ for beast b with this much health, here. hard: 1 for a hard writ (more health),
//                                     f: the share of its health it has left (at least HUNT.FRESH counts).
//               hjoin {o}             let me into hunt o.                    hleave {}   I am out.
//               hpos {x, z, ...}      (the leader only) where the beast is and what it does: src/worlds/dwamptopia/creatures/hunts/wire.js.
//               hhit {o, d, i, w, tl} I hurt the beast of hunt o by d, on part i, with this much wear and these tolls.
//               hdo {o, k, ...}       k 'use': a tool, seen by all; 'ask': my trap or rock caught it; 'parry': I turned its last blow;
//                                     'sprung': (the leader only) this trap is used up.
// Server says:  hunt {o, b, x, z, hp, max, n, h}   a hunt others nearby may join.   hparty {o, l:[slots], d}   who is in it, who leads.
//               hin {o}                         the hunt you are in (-1: none), after every welcome and once yours is open.
//               hhp {o, hp, max, by, w}         its health after a blow; w: what it shrugged off in its last stand.
//               hpos {o, x, z, ...}             where it is and what it does.    htg {o, p}   whom it goes after.
//               hh {o, p, i, d, w, tl, s, z, e} (to the leader) a blow of hunter p, as far as it was allowed.
//               hdo {o, p, k, ...}              as above.                        hend {o, why}   it is over.
//               hreward {b, tier, hard, n, r}   (paid to each helper alone, kept until their game confirms it) n: parts broken.
// o is the number of a hunt: the taker's slot when that is free.
import { BEASTS, HUNT_AREAS, HUNT_TUNE } from '../src/worlds/dwamptopia/creatures/huntdata.js';
import { ASKS, ASK_LIST, BIT, LOW, SHOWN, STATES, TOLL_LIST, breaksOf, cleanPicture } from '../src/worlds/dwamptopia/creatures/hunts/wire.js';
import { isInt, isNum } from './rules.mjs';

export const HUNT = {
  PARTY: 4,            // players in one hunt, the taker included
  PER_ROOM: 4,         // hunts going on at once in one room
  JOIN_R: 40,          // how close to the beast a friend must stand to join
  HIT_R: 45,           // how close to the beast a blow may come from (arrows reach far)
  SEE_R: 140,          // players this close hear of a hunt and see the beast
  TARGET_R: 50,        // the beast only goes after party members this close
  HARD: HUNT_TUNE.hard ? HUNT_TUNE.hard.hp : 1.45,
  MOST: 1.35,          // the biggest modifier (The Big One)
  LEAST: 0.5,
  FRESH: 0.3,          // a hunt that began alone comes in with at least this share of the beast's health
  GROW: 0.5,           // each further hunter adds this share of its health, as with other monsters
  BLOW: 0.05,          // one blow takes at most this share of the beast
  RATE: 0.012,         // one player wears it down by at most this share a second...
  STORE: 0.1,          // ...with this much saved up for a burst
  HELP_MS: 30000,      // a party member who did something this recently shares the reward
  IDLE_MS: 5 * 60000,  // a hunt nobody touches ends
  RUN: 22,             // metres a second the beast covers at most (its fastest charge)...
  SPRINT: 40,          // ...with this many saved up
  ROAM: 90,            // it stays this close to its own grounds and the ways between them
  CALM_S: 40,          // hurt, with hunters about, it strikes at least this often, or another page leads it
  STRIKES: 1.2,        // new attacks a second at most, four at once
  LEAD_MS: 2500,       // a leader quiet for this long hands over
  LATE_MS: 1200,       // a friend's parry of its last blow still counts this long after
  HOLD_MS: 45000,      // the longest its last stand keeps it from falling
};
const flat = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const ok = (v, lo, hi) => isNum(v, lo, hi);
const LIM = 4096;      // the world's edge, generously
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const HELD = STATES.indexOf('held'), RESTS = [STATES.indexOf('sleep'), STATES.indexOf('feed')];

class Allow {          // a token bucket
  constructor(rate, burst, now) { this.rate = rate / 1000; this.burst = burst; this.v = burst; this.t = now; }
  take(n, now) { this.v = Math.min(this.burst, this.v + (now - this.t) * this.rate); this.t = now; const got = Math.min(n, Math.max(0, this.v)); this.v -= got; return got; }
  one(now) { this.take(0, now); if (this.v < 1) return false; this.v--; return true; }
}

/** How far a place is from a beast's own grounds and the straight ways between them. */
export function astray(b, x, z) {
  const l = [...BEASTS[b].areas, BEASTS[b].lair].map((id) => HUNT_AREAS[id]); let best = Infinity;
  for (const a of l) for (const c of l) {
    const dx = c.x - a.x, dz = c.z - a.z, n = dx * dx + dz * dz, k = n ? Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / n)) : 0;
    best = Math.min(best, flat(x, z, a.x + dx * k, a.z + dz * k));
  }
  return best;
}
/** The leading page does not play fair, or cannot: another hunter's page takes over, and this one is asked last from now on. */
function doubt(h, now) { h.doubt.set(h.lead, (h.doubt.get(h.lead) || 0) + 1); h.calm = 0; if (handOver(h, now, false)) tellParty(h, partyMsg(h)); }

function hunts(room) { return room.hunts || (room.hunts = new Map()); }
function members(h) { return [...h.party].filter((p) => !p.gone); }
const up = (p) => p.here && !p.away;
function tell(list, msg) { const s = JSON.stringify(msg); for (const p of list) if (p.link) p.link.raw(s); }
function tellParty(h, msg) { tell(members(h), msg); }
/** Everybody who has the beast in sight, hunters and lookers-on. */
function watchers(h, but) { const l = new Set(members(h)); for (const p of h.seen) if (!p.gone) l.add(p); l.delete(but); return l; }
function partyMsg(h) { return { t: 'hparty', o: h.o, l: members(h).map((p) => p.slot), d: h.lead.slot }; }
function hpMsg(h, by, w) { const m = { t: 'hhp', o: h.o, hp: Math.ceil(h.hp), max: h.max, by }; if (w > 0) m.w = Math.round(w); return m; }
function huntMsg(h) { return { t: 'hunt', o: h.o, b: h.b, x: Math.round(h.x), z: Math.round(h.z), hp: Math.ceil(h.hp), max: h.max, n: members(h).length, h: h.hard ? 1 : 0 }; }
const tools = (h, p, now) => { let t = h.kit.get(p); if (!t) h.kit.set(p, t = { hits: new Allow(6, 14, now), does: new Allow(2, 8, now), asks: new Allow(0.25, 3, now), tolls: new Allow(20, 200, now), wear: new Allow(h.base * 0.006, h.base * 0.12, now) }); return t; };

function end(room, h, why) {
  if (h.over) return;
  h.over = true;
  tell(watchers(h), { t: 'hend', o: h.o, why });
  for (const p of h.party) if (p.hunt === h) p.hunt = null;
  hunts(room).delete(h.o);
}
function quell(room, h, now) {
  const helpers = members(h).filter((p) => (h.dmg.get(p) || 0) > 0 || (now - (h.act.get(p) || 0) < HUNT.HELP_MS && flat(p.x, p.z, h.x, h.z) <= HUNT.TARGET_R + 20));
  for (const p of helpers) room.pay(p, { t: 'hreward', b: h.b, tier: h.tier, hard: h.hard ? 1 : 0, n: h.breaks });
  end(room, h, 'quelled');
}
function leave(room, p, why) {
  const h = p.hunt;
  if (!h) return;
  h.party.delete(p); h.kit.delete(p); h.act.delete(p); h.allow.delete(p); h.recent.delete(p); p.hunt = null;
  if (room.players[p.slot] === p && p.link) p.link.send({ t: 'hend', o: h.o, why: 'out' });
  if (!members(h).length) { end(room, h, why); return; }
  if (h.target === p) h.target = null;
  if (h.lead === p) handOver(h, room.now || h.posAt, true);
  tellParty(h, partyMsg(h));
}
/** Another hunter's page takes the beast's moves over. Best is one that is playing right now; without one it stays where it is. */
function handOver(h, now, must) {
  const l = members(h).filter((p) => p !== h.lead), q = l.filter((p) => up(p) && !p.dead);
  const d = (p) => h.doubt.get(p) || 0, next = q.sort((a, b) => d(a) - d(b) || flat(a.x, a.z, h.x, h.z) - flat(b.x, b.z, h.x, h.z))[0] || (must ? l[0] : null);
  if (!next) return false;
  h.lead = next; h.leadAt = now; h.calm = 0;
  return true;
}
/** More hunters, more health: the share it has left stays the same. It never shrinks again. */
function grow(h) {
  const n = members(h).length;
  if (n <= h.heads) return;
  h.heads = n;
  const max = Math.round(h.base * (1 + HUNT.GROW * (n - 1))), k = max / h.max;
  h.max = max; h.hp = Math.min(max, h.hp * k);
  for (const a of h.allow.values()) { a.rate = max * HUNT.RATE / 1000; a.burst = max * HUNT.STORE; }
}

/** The beast goes after whoever has hurt it most lately, keeps a target for a while, and never one who is down, away or far off. */
function aim(h) {
  let best = null, bestV = -1;
  for (const p of members(h)) {
    if (p.dead || p.away || !p.here || flat(p.x, p.z, h.x, h.z) > HUNT.TARGET_R) continue;
    let v = h.recent.get(p) || 0;
    if (p === h.target) v = v * 1.5 + h.max * 0.01;
    if (p === h.owner) v += 1;                     // on a tie, the one who took the writ
    if (v > bestV) { bestV = v; best = p; }
  }
  for (const [p, v] of h.recent) h.recent.set(p, v * 0.8);   // lately fades, about a fifth a second
  if (best !== h.target) { h.target = best; tellParty(h, { t: 'htg', o: h.o, p: best ? best.slot : -1 }); }
}
/** Whoever comes near hears of the hunt and gets the beast's moves; whoever walks far off no longer does. */
function look(room, h) {
  for (const p of room.present()) {
    const d = flat(p.x, p.z, h.x, h.z);
    if (h.seen.has(p)) { if (d > HUNT.SEE_R + 40 && !h.party.has(p)) h.seen.delete(p); } else if (d <= HUNT.SEE_R) show(room, h, p);
  }
  for (const p of h.seen) if (p.gone || !p.here) h.seen.delete(p);
}
function show(room, h, p) {
  h.seen.add(p); room.tell(p, huntMsg(h));
  if (h.pic) room.tell(p, { ...h.pic, t: 'hpos', o: h.o });
}

/** Once a tick from Room.tick: once a second, aim, look round, hand over, and end hunts nobody touches. */
export function huntTick(room, now) {
  if (!room.hunts || !room.hunts.size || room.ticks % 20 !== 0) return;
  for (const h of [...room.hunts.values()]) {
    if (!members(h).length) end(room, h, 'left');
    else if (now - h.touched > HUNT.IDLE_MS) end(room, h, 'idle');
    else {
      if ((!up(h.lead) || now - Math.max(h.posAt, h.leadAt) > HUNT.LEAD_MS) && handOver(h, now, false)) tellParty(h, partyMsg(h));
      if (h.hp < h.max && members(h).some((p) => up(p) && !p.dead && flat(p.x, p.z, h.x, h.z) < HUNT.SEE_R) && ++h.calm > HUNT.CALM_S) doubt(h, now);
      aim(h); look(room, h);
    }
  }
}
/** From Room.unseat: a player who left the room leaves their hunt; the others go on. */
export function huntUnseat(room, p) { if (p.hunt) leave(room, p, 'left'); if (room.hunts) for (const h of room.hunts.values()) h.seen.delete(p); }
/** From Room.welcome: whoever comes back is still in their hunt and hears all of it again. */
export function huntWelcome(room, p) {
  const h = p.hunt;
  room.tell(p, { t: 'hin', o: h ? h.o : -1 });
  if (!room.hunts) return;
  for (const q of room.hunts.values()) q.seen.delete(p);
  if (!h) return;
  show(room, h, p);
  room.tell(p, partyMsg(h)); room.tell(p, hpMsg(h, -1)); room.tell(p, { t: 'htg', o: h.o, p: h.target ? h.target.slot : -1 });
}

/** The tolls of a blow: [[which, how much], ...], at most three, each no more than the strongest thing in the game gives. */
function readTolls(v) {
  if (v === undefined) return [];
  if (!Array.isArray(v) || v.length > 3) return null;
  for (const r of v) if (!Array.isArray(r) || r.length !== 2 || !isInt(r[0], 0, TOLL_LIST.length - 1) || !ok(r[1], 0, 1000)) return null;
  return v;
}

/** Add the hunt messages to the server's table of what a client may say. */
export function addHunts(SAY) {
  SAY.hopen = (link, p, room, m, now) => {
    const def = typeof m.b === 'string' && own(BEASTS, m.b) ? BEASTS[m.b] : null;
    if (!def || !isInt(m.hp, 1, 1e7) || !ok(m.x, -LIM, LIM) || !ok(m.z, -LIM, LIM) || (m.f !== undefined && !ok(m.f, 0, 1))) return link.trouble(10, 'hunt open');
    const hard = m.hard === 1 || m.hard === true;
    if (m.hp > def.hp * HUNT.MOST * (hard ? HUNT.HARD : 1) || m.hp < def.hp * HUNT.LEAST) return link.trouble(10, 'hunt health');
    if (!p.helpB.take(1, now)) return undefined;
    if (p.dead || flat(p.x, p.z, m.x, m.z) > 120) return link.send({ t: 'no', code: 'hunt', m: 'The beast is too far away.' });
    if (p.hunt && p.hunt.b === def.id) return huntWelcome(room, p);      // a page that was loaded again: the same hunt, as it stands
    if (p.hunt) leave(room, p, 'left');
    const all = hunts(room);
    if (all.size >= HUNT.PER_ROOM) return link.send({ t: 'no', code: 'hunt', m: 'Too many hunts here already. Yours goes on alone.' });
    let o = p.slot; while (all.has(o)) o = (o + 1) % 64;            // an earlier taker of this seat may have left a hunt that still goes on
    const f = m.f === undefined ? 1 : Math.max(HUNT.FRESH, m.f);
    const h = { o, owner: p, lead: p, leadAt: now, b: def.id, tier: def.tier, k: m.hp / def.hp, hard, base: m.hp, max: m.hp, hp: m.hp * f, heads: 1, x: m.x, z: m.z, party: new Set([p]), seen: new Set(), kit: new Map(), dmg: new Map(),
      act: new Map([[p, now]]), recent: new Map(), allow: new Map(), target: p, touched: now, posAt: now, extra: new Allow(5, 8, now), over: false, pic: null, hold: false, frozen: false, lowAt: 0, toldHp: m.hp,
      roam: Math.max(HUNT.ROAM, astray(def.id, m.x, m.z) + 10), doubt: new Map(), calm: 0, serial: -1, strikes: new Allow(HUNT.STRIKES, 4, now), run: HUNT.SPRINT, until: 0, worn: 0, breaks: 0, had: f < 1 ? -1 : 0, hadNeed: 0 };
    all.set(o, h); p.hunt = h;
    link.send({ t: 'hin', o });
    look(room, h);
    if (!h.seen.has(p)) show(room, h, p);
    link.send(partyMsg(h)); link.send(hpMsg(h, -1));
    return undefined;
  };
  SAY.hjoin = (link, p, room, m, now) => {
    const h = isInt(m.o, 0, 63) ? hunts(room).get(m.o) : null;
    if (!p.helpB.take(1, now)) return undefined;
    const no = (why) => link.send({ t: 'no', code: 'hunt', m: why });
    if (!h || h.over) return no('That hunt is over.');
    if (h.party.has(p)) return link.send(partyMsg(h));
    if (members(h).length >= HUNT.PARTY) return no('That hunt has four already.');
    if (p.dead || flat(p.x, p.z, h.x, h.z) > HUNT.JOIN_R) return no('Get closer to the beast first.');
    if (p.hunt) leave(room, p, 'left');
    h.party.add(p); p.hunt = h; h.act.set(p, now); h.touched = now;
    if (!h.seen.has(p)) show(room, h, p);
    if (members(h).length > h.heads) { grow(h); tellParty(h, hpMsg(h, -1)); } else link.send(hpMsg(h, -1));
    tellParty(h, partyMsg(h));
    if (h.target) link.send({ t: 'htg', o: h.o, p: h.target.slot });
    return undefined;
  };
  SAY.hleave = (link, p, room, m, now) => { if (p.helpB.take(0.5, now)) leave(room, p, 'left'); return undefined; };
  SAY.hpos = (link, p, room, m, now) => {
    const h = p.hunt;
    if (!h) return link.trouble(0.5, 'hunt pos');              // the last word of a hunt that is just over is no crime
    if (h.lead !== p) return undefined;                         // nor is one of a page that has not heard yet that another leads
    const c = cleanPicture(m, h.b);
    if (!c) return link.trouble(10, 'hunt pos');
    const news = h.pic && c.s !== undefined && (c.s !== h.pic.s || (c.k && (!h.pic.k || c.k[1] !== h.pic.k[1])) || (c.j && (!h.pic.j || c.j[1] !== h.pic.j[1])));
    if (now - h.posAt < 150 && !(news && h.extra.one(now))) return undefined;      // a few a second is plenty, but a new move goes out at once
    const gap = (now - h.posAt) / 1000, way = flat(c.x, c.z, h.x, h.z), dt = Math.min(1, gap);
    const run = Math.min(Math.max(HUNT.SPRINT, gap * HUNT.RUN), h.run + gap * HUNT.RUN);
    if (way > run) { link.trouble(1, 'hunt jump'); return undefined; }
    if (members(h).length > 1 && astray(h.b, c.x, c.z) > h.roam) { doubt(h, now); if (h.lead !== p) return undefined; }
    h.run = run - way;
    h.x = c.x; h.z = c.z; h.posAt = now; h.touched = now;
    if (c.s !== undefined) {
      h.hold = !!(c.f & BIT.HOLD); h.frozen = c.s === HELD;
      if (!RESTS.includes(c.s)) c.h = 0;                            // it mends only when it sleeps or eats
      if (!h.until) h.until = now + c.l * 1000; else c.l = Math.max(c.l, Math.round((h.until - now) / 1000) - 3);      // nobody shortens the hunt for the others
      if (c.k) {
        if (h.hp > h.max * 0.5) c.k[3] = 0;                         // no last blow from a beast in good health
        if (c.k[1] !== h.serial) { if (h.strikes.one(now)) { h.serial = c.k[1]; h.calm = 0; } else delete c.k; }
        if (c.k && c.k[3]) h.finalAt = now;
      }
      const b = breaksOf(c.p, h.b, h.k);
      if (h.had < 0) { h.had = b.n; h.hadNeed = b.need; }          // broken before this server had the hunt: never paid
      const fair = b.need - h.hadNeed <= h.worn * 1.5 + h.max * 0.02;
      if (fair) h.breaks = Math.max(h.breaks, b.n - h.had); else c.p = h.pic && h.pic.p ? h.pic.p : '0'.repeat(c.p.length);      // nobody has hit it that hard yet
      if (c.h > 0 && h.hp < h.max) { h.hp = Math.min(h.max, h.hp + c.h * h.max * dt); if (h.hp - h.toldHp > h.max * 0.004) { h.toldHp = h.hp; tellParty(h, hpMsg(h, -1)); } }
    }
    h.pic = c;
    tell(watchers(h, p), { ...c, t: 'hpos', o: h.o });
    return undefined;
  };
  SAY.hhit = (link, p, room, m, now) => {
    const tl = readTolls(m.tl);
    if (!isInt(m.o, 0, 63) || !isInt(m.d, 0, 1e7) || !tl || (m.i !== undefined && !isInt(m.i, 0, 63)) || (m.w !== undefined && !ok(m.w, 0, 1e7)) || (m.d === 0 && !tl.length && !(m.w > 0))) return link.trouble(10, 'hunt hit');
    const h = hunts(room).get(m.o);
    if (!h || h.over || p.hunt !== h) return link.trouble(0.5, 'hunt hit');
    if (p.dead || flat(p.x, p.z, h.x, h.z) > HUNT.HIT_R) return link.trouble(0.5, 'hunt reach');
    const kit = tools(h, p, now);
    if (!kit.hits.one(now)) return link.trouble(0.5, 'hunt rate');
    let al = h.allow.get(p);
    if (!al) h.allow.set(p, al = new Allow(h.max * HUNT.RATE, h.max * HUNT.STORE, now));
    const want = Math.min(m.d, Math.ceil(h.max * HUNT.BLOW));
    if (m.d > h.max * HUNT.BLOW * 2) link.trouble(2, 'hunt blow');
    const d = Math.min(Math.floor(al.take(want, now)), Math.ceil(h.hp));
    h.act.set(p, now); h.touched = now;
    // in its last stand it keeps a little health until that blow is over (the leader says when), but not for ever
    let low = h.hold && !h.frozen ? Math.min(h.hp, h.max * LOW) : 0;
    if (low && h.hp - d <= low) { if (!h.lowAt) h.lowAt = now; if (now - h.lowAt > HUNT.HOLD_MS) low = 0; }
    const was = h.hp; h.hp = Math.max(low, h.hp - d);
    const off = Math.max(0, d - (was - h.hp));
    if (d > 0) { h.dmg.set(p, (h.dmg.get(p) || 0) + d); h.recent.set(p, (h.recent.get(p) || 0) + d); }
    const w = (m.w || 0) <= d * 2 ? m.w || 0 : d * 2 + kit.wear.take(m.w - d * 2, now);
    h.worn += w;
    if (d <= 0) link.send(hpMsg(h, p.slot)); else { h.toldHp = h.hp; tellParty(h, hpMsg(h, p.slot, off)); }   // or set its health bar straight
    if (h.hp <= 0) { quell(room, h, now); return undefined; }
    if (h.lead !== p && h.lead.link) {                          // the leader's page works out how the beast takes it
      const t = tl.map((r) => [r[0], Math.round(kit.tolls.take(Math.min(r[1], 90), now) * 10) / 10]).filter((r) => r[1] > 0);
      if (d > 0 || w > 0 || t.length) h.lead.link.send({ t: 'hh', o: h.o, p: p.slot, i: Math.min(m.i || 0, BEASTS[h.b].parts.length - 1), d, w: Math.round(w), tl: t, s: m.s ? 1 : 0, z: m.z ? 1 : 0, e: isInt(m.e, 0, 15) ? m.e : 0 });
    }
    return undefined;
  };
  SAY.hdo = (link, p, room, m, now) => {
    const h = p.hunt;
    if (!isInt(m.o, 0, 63) || typeof m.k !== 'string') return link.trouble(10, 'hunt do');
    if (!h || h.o !== m.o || p.dead || flat(p.x, p.z, h.x, h.z) > HUNT.SEE_R) return link.trouble(0.5, 'hunt do');
    const kit = tools(h, p, now), to = { t: 'hdo', o: h.o, p: p.slot, k: m.k };
    if (!kit.does.one(now)) return link.trouble(0.5, 'hunt do rate');
    h.touched = now;
    if (m.k === 'use') {
      if (!isInt(m.i, 0, SHOWN.length - 1) || !ok(m.x, -LIM, LIM) || !ok(m.z, -LIM, LIM) || !ok(m.w, -7, 7)) return link.trouble(10, 'hunt use');
      if (flat(m.x, m.z, p.x, p.z) > 12) return undefined;
      h.act.set(p, now);
      tell(watchers(h, p), { ...to, i: m.i, x: m.x, z: m.z, w: m.w });
    } else if (m.k === 'ask') {
      if (!isInt(m.c, 0, ASK_LIST.length - 1) || !ok(m.d, 0, 600) || (m.x !== undefined && (!ok(m.x, -LIM, LIM) || !ok(m.z, -LIM, LIM)))) return link.trouble(10, 'hunt ask');
      if (h.lead === p || !h.lead.link || flat(p.x, p.z, h.x, h.z) > 80 || !kit.asks.one(now)) return undefined;
      const r = { ...to, c: m.c, d: Math.min(m.d, ASKS[ASK_LIST[m.c]]) };
      if (m.x !== undefined) { r.x = m.x; r.z = m.z; }
      h.act.set(p, now); h.lead.link.send(r);
    } else if (m.k === 'parry') {
      if (!canParry(p.prof.heroes[p.hero]?.equippedType)) return undefined;
      if (flat(p.x, p.z, h.x, h.z) <= HUNT.HIT_R && now - (h.finalAt || -1e9) < HUNT.LATE_MS) tell(watchers(h, p), to);
    } else if (m.k === 'sprung') {
      if (h.lead !== p || !ok(m.x, -LIM, LIM) || !ok(m.z, -LIM, LIM)) return undefined;
      tell(watchers(h, p), { ...to, x: m.x, z: m.z });
    } else return link.trouble(10, 'hunt do');
    return undefined;
  };
}
