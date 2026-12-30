// World server — visits.mjs
// Visits at home (HOME.md, PROTOCOL.md "Visits"). A player invites others of the same world, or hands out a short code; who accepts
// stands in the inviter's house and sees everybody who is there. A house is sent as the plain record the save keeps and is checked
// here by the same rules as in the game (home/plot.js validate): numbers and catalogue entries only, never code, addresses or files.
// Nothing of it is kept: it is forgotten when its owner leaves the room.
import { randomInt } from 'node:crypto';
import { HOME_LOT, heightAt } from '../src/core.js';
import { createPlot } from '../src/worlds/dwamptopia/housing/home/plot.js';
import { NET, PF, CODE_ALPHABET, encodeSnapshot, cleanCode, cleanText } from '../src/net/protocol.js';

/** guests: at once in one house (everybody else a world holds) · bytes/part: the largest house record and one piece of it
 *  open: ms an invitation can be answered · again: ms before the same player may be asked again · near: metres that count as nearby · pad: metres round the lot. */
export const VISIT = Object.freeze({ guests: NET.MAX_PLAYERS - 1, bytes: 120000, part: 7000, open: 60000, again: 15000, near: 60, pad: 14 });
const num = (v, a, b) => typeof v === 'number' && v >= a && v <= b;
class Tokens {
  constructor(rate, burst, now) { this.rate = rate / 1000; this.burst = burst; this.v = burst; this.t = now; }
  take(n, now) { this.v = Math.min(this.burst, this.v + Math.max(0, now - this.t) * this.rate); this.t = now; if (this.v < n) return false; this.v -= n; return true; }
}
let judge = null;
/** The record as the game itself would keep it, or null. */
function cleanHome(text) {
  let raw; try { raw = JSON.parse(text); } catch { return null; }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  judge ||= createPlot((x, z) => heightAt(HOME_LOT.x0 + x, HOME_LOT.z0 + z));
  const v = judge.validate(raw); return v.newer ? null : { ...v.data, known: {}, met: 0 };
}
const homes = (room) => (room.homes ||= new Map());                       // owner -> { p, code, slice, guests: Set, asked: Map(player -> until) }
const homeOf = (room, p) => (room.homes && room.homes.get(p)) || null;
const say = (p, o) => { if (p.link) p.link.send({ t: 'visit', ...o }); };
const no = (p, m) => say(p, { a: 'no', m });
const list = (h) => [...h.guests].map((q) => q.slot);
const tell = (h) => { for (const q of [h.p, ...h.guests]) say(q, { a: 'who', p: h.p.slot, l: list(h) }); };
function newCode(hub) { for (;;) { let c = ''; for (let i = 0; i < NET.CODE_LEN; i++) c += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]; if (!hub.rooms.has(c) && !findCode(hub, c)) return c; } }
function findCode(hub, code) { for (const room of hub.rooms.values()) if (room.homes) for (const h of room.homes.values()) if (h.code === code) return { room, h }; return null; }

/** Out of the house one is visiting. */
function goOut(room, p, why = '') {
  const h = p.visits; p.visits = null; p.house = null; if (!h) return;
  h.guests.delete(p); if (why) say(p, { a: 'end', m: why }); tell(h);
}
function comeIn(room, p, h) {
  if (p === h.p) return no(p, 'This is your own house.');
  if (!h.slice) return no(p, 'That house is not ready yet. Try again in a moment.');
  if (p.visits === h) return undefined; if (h.guests.size >= VISIT.guests) return no(p, 'That house is full.');
  goOut(room, p); h.asked.delete(p); h.guests.add(p); p.visits = h; p.house = null;
  say(p, { a: 'home', p: h.p.slot, n: h.p.name, s: h.slice }); say(h.p, { a: 'yes', p: p.slot }); return tell(h);
}
/** From unseat: whoever leaves the world closes their house, and leaves the one they visit. */
export function visitUnseat(room, p) {
  goOut(room, p); if (room.homes) for (const o of room.homes.values()) o.asked.delete(p);      // nobody keeps an invitation for somebody who left
  const h = homeOf(room, p); if (!h) return; room.homes.delete(p);
  for (const q of [...h.guests]) { q.visits = null; q.house = null; say(q, { a: 'end', m: p.name + ' has left, so the visit is over.' }); }
}
/** Which house a player stands in: the owner's own, or the one they visit. Null when they are out. */
const inside = (room, p) => (p.house && p.flags & PF.HOME ? p.visits || homeOf(room, p) : null);
/** Who hears nearby words in a house: the others in it. Null when this player is not in one with company. */
export function housemates(room, p) { const h = inside(room, p); if (!h) return null; const l = [h.p, ...h.guests].filter((q) => q !== p && q.here && inside(room, q) === h); return l.length ? l : null; }
/** From snapshot: a player in a house with company gets the company at full rate instead of the island. True when that was sent. */
export function visitSnap(room, p, now, second) {
  const h = inside(room, p); if (!h) return false; const rows = [];
  for (const q of [h.p, ...h.guests]) if (q !== p && q.here && inside(room, q) === h) rows.push({ slot: q.slot, ...q.house, hero: q.hero, hp: q.hp, flags: (q.flags & ~(PF.HOME | PF.AWAY)) | q.house.flags });
  if (!rows.length) return false; if (p.link.slow()) return true;
  p.link.raw(encodeSnapshot(room.time(now), p.seq, rows, [])); return true;
}

const DO = {
  /** { i, n, d }: piece i of n of the own house, when it opens and after changes. */
  home(link, p, room, m, now) {
    if (!Number.isInteger(m.i) || !Number.isInteger(m.n) || m.n < 1 || m.n > Math.ceil(VISIT.bytes / VISIT.part) || m.i < 0 || m.i >= m.n || typeof m.d !== 'string' || m.d.length > VISIT.part) return link.trouble(5, 'visit home');
    if (m.i === 0) { p.homeB ||= new Tokens(0.7, 4, now); p.homeIn = p.homeB.take(1, now) ? [] : null; }
    if (!p.homeIn || p.homeIn.length !== m.i) { p.homeIn = null; return undefined; }
    p.homeIn.push(m.d); if (m.i < m.n - 1) return undefined;
    const text = p.homeIn.join(''); p.homeIn = null; const slice = cleanHome(text); if (!slice) return link.trouble(5, 'visit home');
    let h = homeOf(room, p); if (!h) homes(room).set(p, (h = { p, code: newCode(link.hub), slice: null, guests: new Set(), asked: new Map() }));
    h.slice = slice; say(p, { a: 'open', c: h.code, max: VISIT.guests }); for (const q of h.guests) say(q, { a: 'home', p: p.slot, n: p.name, s: slice }); return undefined;
  },
  /** { p: seat }, { name } or { near: 1 }: ask players of this world to come. */
  ask(link, p, room, m, now) {
    const h = homeOf(room, p); if (!h || !h.slice) return no(p, 'Your house is not open yet. Try again in a moment.');
    let l = [...room.present()].filter((q) => q !== p);
    if (m.near === 1) l = l.filter((q) => Math.hypot(q.x - p.x, q.z - p.z) <= VISIT.near);
    else if (typeof m.name === 'string') { const n = cleanText(m.name, NET.NAME_MAX + 13).toLowerCase(); l = n ? l.filter((q) => q.name.toLowerCase() === n) : []; }
    else l = l.filter((q) => q.slot === m.p);
    l = l.filter((q) => q.visits !== h); if (!l.length) return no(p, m.near === 1 ? 'Nobody else is near you right now.' : 'Nobody here has that name. Give them your code instead.');
    if (h.guests.size >= VISIT.guests) return no(p, 'Your house is full.');
    p.askB ||= new Tokens(0.25, 8, now); const sent = [];
    for (const [q, till] of h.asked) if (now > till || q.gone) h.asked.delete(q);      // invitations that ran out are forgotten
    for (const q of l) {
      if (q.shush.has(p.slot) || (q.ip !== p.ip && link.hub.mutes.has(q.ip, p.ip, now))) { sent.push(q.slot); continue; }     // who muted them hears nothing, and they are not told
      const till = h.asked.get(q); if (till && now < till - VISIT.open + VISIT.again) { sent.push(q.slot); continue; } if (!p.askB.take(1, now)) break;
      h.asked.set(q, now + VISIT.open); say(q, { a: 'ask', p: p.slot, n: p.name, ms: VISIT.open }); sent.push(q.slot);
    }
    return sent.length ? say(p, { a: 'sent', l: sent }) : no(p, 'Too many invitations at once. Wait a moment.');
  },
  yes(link, p, room, m, now) { const q = room.players[m.p], h = q && homeOf(room, q), till = h && h.asked.get(p); if (!till || now > till) return no(p, 'That invitation is no longer open.'); return comeIn(room, p, h); },
  nope(link, p, room, m) { const q = room.players[m.p], h = q && homeOf(room, q); if (h && h.asked.delete(p)) say(q, { a: 'nope', p: p.slot }); },
  /** { c: code }: with a code nobody has to be asked. A house in another open world answers with the way there. */
  code(link, p, room, m, now) {
    if (!link.hub.tries(link.ip, now)) return no(p, 'Too many tries. Wait a moment.');
    const f = findCode(link.hub, cleanCode(m.c)); if (!f || (f.room !== room && typeof f.room.channel === 'string')) return no(p, 'No house has that code right now.'); link.hub.tryOk(link.ip);
    if (f.room === room) return comeIn(room, p, f.h);
    if (f.room.pass || f.room.shut) return no(p, 'That house is in a private room. Join the room first.');
    if (!f.room.players.includes(null)) return no(p, 'The world that house is in is full right now.');
    return say(p, { a: 'go', room: f.room.code, with: f.h.p.ticket, c: f.h.code });
  },
  out(link, p, room) { goOut(room, p); },
  /** { p }: the owner sends a guest home. */
  bye(link, p, room, m) { const h = homeOf(room, p), q = room.players[m.p]; if (h && q && h.guests.has(q)) goOut(room, q, 'The visit is over.'); },
  /** Where one stands in the house, about 15 times a second while there is company. */
  at(link, p, room, m) {
    const L = HOME_LOT, k = VISIT.pad;
    if (!num(m.x, L.x0 - k, L.x1 + k) || !num(m.z, L.z0 - k, L.z1 + k) || !num(m.y, -60, 200) || !num(m.w, -7, 7) || !num(m.v, 0, 25) || !Number.isInteger(m.s) || !num(m.s, 0, 15)) return link.trouble(0.5, 'visit place');
    if (!p.visits && !homeOf(room, p)) return undefined;
    p.house = { x: m.x, y: m.y, z: m.z, yaw: m.w, speed: m.v, state: m.s, flags: m.f === 1 ? PF.GROUNDED | PF.SPRINT : m.f === 0 ? 0 : PF.GROUNDED }; return undefined;
  },
};
export function addVisits(SAY) {
  SAY.visit = (link, p, room, m, now) => {
    if (typeof m.a !== 'string' || !Object.hasOwn(DO, m.a)) return link.trouble(5, 'visit');
    if (m.a !== 'at' && m.a !== 'home') { p.visitB ||= new Tokens(1, 8, now); if (!p.visitB.take(1, now)) return no(p, 'One moment, then try again.'); }
    return DO[m.a](link, p, room, m, now);
  };
}
