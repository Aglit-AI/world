// Aglit World server - hunts.mjs
// Big-beast hunts with friends (HUNT.md). The player who took the writ runs the beast's moves on their own page; this server keeps
// what must be fair: the beast's health, who it goes after, who is in the party (four at most) and who helped when it falls.
// Every helper is paid on their own (room.pay), with no level or XP in the message. A writ nobody else joins never touches this file.
//
// Client says:  hopen {b, hp, x, z}   I took a writ for beast b with this much health, here.
//               hjoin {o}              let me into player o's hunt.         hleave {}   I am out.
//               (hopen may carry hard: 1 for a hard writ; its health may then be higher)
//               hpos {x, z}            (the taker only) where the beast is now.
//               hhit {o, d}            I hurt player o's beast by d.
// Server says:  hunt {o, b, x, z, hp, max, n}   a hunt others nearby may join.   hparty {o, l:[slots]}   who is in it.
//               hhp {o, hp, max, by}            its health after a blow.         hpos {o, x, z}          where it is.
//               htg {o, p}                      whom it goes after.              hend {o, why}           it is over.
//               hreward {b, tier, hard, r}      (paid to each helper alone, kept until their game confirms it)
import { BEASTS, HUNT_TUNE } from '../src/huntdata.js';
import { isInt, isNum } from './rules.mjs';

export const HUNT = {
  PARTY: 4,            // players in one hunt, the taker included
  PER_ROOM: 4,         // hunts going on at once in one room
  JOIN_R: 40,          // how close to the beast a friend must stand to join
  HIT_R: 45,           // how close to the beast a blow may come from (arrows reach far)
  SEE_R: 140,          // players this close hear that a hunt began
  TARGET_R: 50,        // the beast only goes after party members this close
  HARD: HUNT_TUNE.hard ? HUNT_TUNE.hard.hp : 1.45,
  MOST: 1.35,          // the biggest modifier (The Big One)
  LEAST: 0.5,
  BLOW: 0.05,          // one blow takes at most this share of the beast
  RATE: 0.012,         // one player wears it down by at most this share a second...
  STORE: 0.1,          // ...with this much saved up for a burst
  HELP_MS: 30000,      // a party member who did something this recently shares the reward
  IDLE_MS: 5 * 60000,  // a hunt nobody touches ends
  STEP: 30,            // the beast moves at most this far between two position reports
};
const flat = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const ok = (v, lo, hi) => isNum(v, lo, hi);
const LIM = 4096;      // the world's edge, generously
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

class Allow {          // a token bucket in beast health
  constructor(rate, burst, now) { this.rate = rate / 1000; this.burst = burst; this.v = burst; this.t = now; }
  take(n, now) { this.v = Math.min(this.burst, this.v + (now - this.t) * this.rate); this.t = now; const got = Math.min(n, Math.max(0, this.v)); this.v -= got; return got; }
}

function hunts(room) { return room.hunts || (room.hunts = new Map()); }
function members(h) { return [...h.party].filter((p) => !p.gone); }
function tellParty(room, h, msg) { const s = JSON.stringify(msg); for (const p of members(h)) if (p.link) p.link.raw(s); }
function partyMsg(h) { return { t: 'hparty', o: h.owner.slot, l: members(h).map((p) => p.slot) }; }

function end(room, h, why) {
  if (h.over) return;
  h.over = true;
  tellParty(room, h, { t: 'hend', o: h.owner.slot, why });
  for (const p of h.party) if (p.hunt === h) p.hunt = null;
  hunts(room).delete(h.owner.slot);
}
function quell(room, h, now) {
  const helpers = members(h).filter((p) => (h.dmg.get(p) || 0) > 0 || (now - (h.act.get(p) || 0) < HUNT.HELP_MS && flat(p.x, p.z, h.x, h.z) <= HUNT.TARGET_R + 20));
  for (const p of helpers) room.pay(p, { t: 'hreward', b: h.b, tier: h.tier, hard: h.hard ? 1 : 0 });
  end(room, h, 'quelled');
}
function leave(room, p, why) {
  const h = p.hunt;
  if (!h) return;
  if (h.owner === p) { end(room, h, why); return; }
  h.party.delete(p); h.dmg.delete(p); h.act.delete(p); h.allow.delete(p); p.hunt = null;
  if (room.players[p.slot] === p && p.link) p.link.send({ t: 'hend', o: h.owner.slot, why: 'out' });
  if (h.target === p) h.target = null;
  tellParty(room, h, partyMsg(h));
}

/** The beast goes after whoever has hurt it most lately, keeps a target for a while, and never one who is down, away or far off. */
function aim(room, h, now) {
  let best = null, bestV = -1;
  for (const p of members(h)) {
    if (p.dead || p.away || !p.here || flat(p.x, p.z, h.x, h.z) > HUNT.TARGET_R) continue;
    let v = h.recent.get(p) || 0;
    if (p === h.target) v = v * 1.5 + h.max * 0.01;
    if (p === h.owner) v += 1;                     // on a tie, the one who took the writ
    if (v > bestV) { bestV = v; best = p; }
  }
  for (const [p, v] of h.recent) h.recent.set(p, v * 0.8);   // lately fades, about a fifth a second
  if (best !== h.target) { h.target = best; tellParty(room, h, { t: 'htg', o: h.owner.slot, p: best ? best.slot : -1 }); }
}

/** Once a tick from Room.tick: aim once a second, end hunts nobody touches or whose taker is gone. */
export function huntTick(room, now) {
  if (!room.hunts || !room.hunts.size || room.ticks % 20 !== 0) return;
  for (const h of [...room.hunts.values()]) {
    if (h.owner.gone) end(room, h, 'left');
    else if (now - h.touched > HUNT.IDLE_MS) end(room, h, 'idle');
    else aim(room, h, now);
  }
}
/** From Room.unseat: a player who left the room leaves their hunt; a taker who left ends it. */
export function huntUnseat(room, p) { if (p.hunt) leave(room, p, 'left'); }

/** Add the hunt messages to the server's table of what a client may say. */
export function addHunts(SAY) {
  SAY.hopen = (link, p, room, m, now) => {
    const def = typeof m.b === 'string' && own(BEASTS, m.b) ? BEASTS[m.b] : null;
    if (!def || !isInt(m.hp, 1, 1e7) || !ok(m.x, -LIM, LIM) || !ok(m.z, -LIM, LIM)) return link.trouble(10, 'hunt open');
    const hard = m.hard === 1 || m.hard === true;
    if (m.hp > def.hp * HUNT.MOST * (hard ? HUNT.HARD : 1) || m.hp < def.hp * HUNT.LEAST) return link.trouble(10, 'hunt health');
    if (!p.helpB.take(1, now)) return undefined;
    if (p.dead || flat(p.x, p.z, m.x, m.z) > 120) return link.send({ t: 'no', code: 'hunt', m: 'The beast is too far away.' });
    if (p.hunt) leave(room, p, 'left');
    const all = hunts(room);
    if (all.size >= HUNT.PER_ROOM) return link.send({ t: 'no', code: 'hunt', m: 'Too many hunts here already. Yours goes on alone.' });
    const h = { owner: p, b: def.id, tier: def.tier, hard, max: m.hp, hp: m.hp, x: m.x, z: m.z, party: new Set([p]), dmg: new Map(), act: new Map([[p, now]]),
      recent: new Map(), allow: new Map(), target: p, touched: now, posAt: now, over: false };
    all.set(p.slot, h); p.hunt = h;
    const msg = { t: 'hunt', o: p.slot, b: h.b, x: Math.round(h.x), z: Math.round(h.z), hp: h.hp, max: h.max, n: 1 };
    for (const q of room.present()) if (flat(q.x, q.z, h.x, h.z) <= HUNT.SEE_R) room.tell(q, msg);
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
    link.send({ t: 'hhp', o: h.owner.slot, hp: h.hp, max: h.max, by: -1 });
    tellParty(room, h, partyMsg(h));
    if (h.target) link.send({ t: 'htg', o: h.owner.slot, p: h.target.slot });
    return undefined;
  };
  SAY.hleave = (link, p, room, m, now) => { if (p.helpB.take(0.5, now)) leave(room, p, 'left'); return undefined; };
  SAY.hpos = (link, p, room, m, now) => {
    const h = p.hunt;
    if (!h || h.owner !== p) return link.trouble(2, 'hunt pos');
    if (!ok(m.x, -LIM, LIM) || !ok(m.z, -LIM, LIM)) return link.trouble(10, 'hunt pos');
    if (now - h.posAt < 150) return undefined;                 // a few a second is plenty
    if (flat(m.x, m.z, h.x, h.z) > HUNT.STEP + (now - h.posAt) * 0.02) { link.trouble(1, 'hunt jump'); return undefined; }
    h.x = m.x; h.z = m.z; h.posAt = now; h.touched = now;
    const s = JSON.stringify({ t: 'hpos', o: p.slot, x: Math.round(h.x * 10) / 10, z: Math.round(h.z * 10) / 10 });
    for (const q of members(h)) if (q !== p && q.link) q.link.raw(s);
    return undefined;
  };
  SAY.hhit = (link, p, room, m, now) => {
    if (!isInt(m.o, 0, 63) || !isInt(m.d, 1, 1e7)) return link.trouble(10, 'hunt hit');
    const h = hunts(room).get(m.o);
    if (!h || h.over || p.hunt !== h) return link.trouble(1, 'hunt hit');
    if (p.dead || flat(p.x, p.z, h.x, h.z) > HUNT.HIT_R) return link.trouble(1, 'hunt reach');
    if (!p.acts.take(0.5, now)) return link.trouble(0.5, 'hunt rate');
    let al = h.allow.get(p);
    if (!al) h.allow.set(p, al = new Allow(h.max * HUNT.RATE, h.max * HUNT.STORE, now));
    const want = Math.min(m.d, Math.ceil(h.max * HUNT.BLOW));
    if (m.d > h.max * HUNT.BLOW * 2) link.trouble(2, 'hunt blow');
    const d = Math.min(Math.floor(al.take(want, now)), h.hp);
    h.act.set(p, now); h.touched = now;
    if (d <= 0) { link.send({ t: 'hhp', o: h.owner.slot, hp: h.hp, max: h.max, by: p.slot }); return undefined; }   // set its health bar straight
    h.hp -= d; h.dmg.set(p, (h.dmg.get(p) || 0) + d); h.recent.set(p, (h.recent.get(p) || 0) + d);
    tellParty(room, h, { t: 'hhp', o: h.owner.slot, hp: h.hp, max: h.max, by: p.slot });
    if (h.hp <= 0) quell(room, h, now);
    return undefined;
  };
}
