// =============================================================================
// Aglit World — server/worlds.mjs
// Shared worlds: where a player who asks for no room in particular is seated, and the rules that keep strangers kind
// to each other. Standard library only, no state of its own: rooms.mjs owns the rooms and calls in here.
// =============================================================================
import { isIP } from 'node:net';

/** Seats one address may hold in one shared world. Loopback is everybody behind a local proxy, so it is never counted. */
export const PER_WORLD = 4;

const loop = (ip) => !ip || ip === '127.0.0.1' || ip === '::1' || ip.startsWith('::ffff:127.');
/** The address as it counts: IPv6 by its /64, so one home network is one address. */
export function addressKey(ip) {
  if (isIP(ip) !== 6 || ip.startsWith('::ffff:')) return ip;
  const head = ip.split('::'), left = head[0] ? head[0].split(':') : [], right = head[1] ? head[1].split(':') : [];
  const full = head.length > 1 ? [...left, ...new Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right] : left;
  return full.slice(0, 4).map((g) => (parseInt(g, 16) || 0).toString(16)).join(':') + '::/64';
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
const CONTACT = /@|https?:|www\.|\.(com|net|org|io|gg|me|co|de|uk|ru)\b|\d{5,}|discord|insta|snap|tiktok|telegram|whatsapp/i;
export function safeName(name) {
  const n = String(name || '').replace(/[^\p{L}\p{N} '._-]/gu, '').replace(/\s+/g, ' ').trim();
  return n && !CONTACT.test(n.replace(/[\s._-]/g, '')) && !CONTACT.test(n) ? n : '';
}

/**
 * Enough distinct people in the world asked for this player to go: half of the others who are here, and never fewer than two.
 * People are counted by address, not by seat: one address may hold PER_WORLD seats, and four tabs are still one voter.
 * Seats on the player's own address never count. Loopback seats each count alone, as in pickWorld (a local proxy hides who is behind it).
 */
const voter = (p) => (loop(p.ip) ? 'seat:' + p.slot : addressKey(p.ip));
export function reportsEnough(room, q) {
  const own = loop(q.ip) ? null : addressKey(q.ip), others = new Set(), votes = new Set();
  for (const p of room.present()) if (p !== q && voter(p) !== own) others.add(voter(p));
  for (const slot of q.reports) { const p = room.players[slot]; if (p && p !== q && voter(p) !== own) votes.add(voter(p)); }
  return votes.size >= Math.max(2, Math.ceil(others.size / 2));
}
