// =============================================================================
// Aglit World — server/worlds.mjs
// Shared worlds: where a player who asks for no room in particular is seated, and the rules that keep strangers kind
// to each other. Standard library only, no state of its own: rooms.mjs owns the rooms and calls in here.
// =============================================================================
import { isIP } from 'node:net';
import { addrKey, netKey } from './addr.mjs';

/** Seats one address may hold in one shared world. Loopback is everybody behind a local proxy, so it is never counted. */
export const PER_WORLD = 4;

const loop = (ip) => !ip || ip === '127.0.0.1' || ip === '::1' || ip.startsWith('::ffff:127.');
/** The address as it counts: IPv6 by its /64, so one home network is one address; inside a Tailscale network each device alone (addr.mjs). */
export function addressKey(ip) {
  if (isIP(ip) !== 6 || ip.startsWith('::ffff:')) return ip;
  return addrKey(ip) || ip;
}
const seatsFrom = (room, key) => { let n = 0; for (const p of room.seated()) if (addressKey(p.ip) === key) n++; return n; };

/**
 * The shared world this address should come into: the fullest one that still has a seat, so people meet,
 * never one that has turned it away or already holds PER_WORLD of its seats. null when every world is full for it.
 */
export function pickWorld(rooms, ip, now) {
  const key = addressKey(ip), local = loop(ip);
  let best = null, bestN = -1;
  for (const room of rooms.values()) {
    if (!room.world || room.shut || room.barredNow(ip, now)) continue;
    const n = room.players.filter(Boolean).length;
    if (n >= room.players.length) continue;                // freeSlot would push out a long-hidden tab: only a join by code does that
    if (!local && seatsFrom(room, key) >= PER_WORLD) continue;
    if (n > bestN || (n === bestN && room.t0 < best.t0)) { best = room; bestN = n; }
  }
  return best;
}

/** Names are shown to strangers: letters, digits, spaces and a few marks, nothing that reads as a way to reach somebody. */
// Keep #TRAV fixed. Leave space for the counter even for a full-length guest name.
export function freeBase(main, taken) {
  let name = main;
  for (let i = 2; taken(foldName(name)); i++) {
    const suffix = String(i);
    name = Array.from(main).slice(0, 16 - suffix.length).join('').trimEnd() + suffix;
  }
  return name;
}
export const foldName = s => s.normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ');
const CONTACT = /@|https?:|www\.|\.(com|net|org|io|gg|me|co|de|uk|ru)\b|\d{5,}|discord|insta|snap|tiktok|telegram|whatsapp/i;
export function safeName(name) {
  const n = String(name || '').normalize('NFKC').replace(/[^\p{L}\p{M}\p{N} '._-]/gu, '').replace(/\s+/g, ' ').trim();
  return n && !CONTACT.test(n.replace(/[\s._-]/g, '')) && !CONTACT.test(n) ? n : '';
}

/**
 * Enough distinct people in the world asked for this player to go: half of the others who are here, and never fewer than two.
 * People are counted by address, not by seat: one address may hold PER_WORLD seats, and four tabs are still one voter.
 * Seats on the player's own address never count. Loopback seats each count alone, as in pickWorld (a local proxy hides who is behind it).
 * IPv6 voters count by their wider network (addr.mjs netKey), since one visitor can hold many /64s, and a vote counts only from
 * somebody who has been seated for seatedMs: a row of connections opened to vote somebody out is not a row of people.
 */
const voter = (p) => (loop(p.ip) ? 'seat:' + p.slot : netKey(addressKey(p.ip)) || addressKey(p.ip));
export function reportsEnough(room, q, now = 0, seatedMs = 0) {
  const own = loop(q.ip) ? null : voter(q), others = new Set(), votes = new Set();
  for (const p of room.present()) if (p !== q && voter(p) !== own) others.add(voter(p));
  for (const slot of q.reports) { const p = room.players[slot]; if (p && p !== q && voter(p) !== own && now - p.sat >= seatedMs) votes.add(voter(p)); }
  return votes.size >= Math.max(2, Math.ceil(others.size / 2));
}
