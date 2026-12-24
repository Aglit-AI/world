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

// Numbers identify the public channels. A string, even "1", is an exact, case-sensitive invitation.
export const PUBLIC_CHANNELS = 50;
export function readChannel(value = 1) {
  if (Number.isInteger(value)) return value >= 1 && value <= PUBLIC_CHANNELS ? value : null;
  if (typeof value !== 'string' || value.length > 64) return null;
  return /^(?:[A-Za-z0-9]{1,64}|[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12})$/.test(value) ? value : null;
}
export const atWorldLimit = (room, ip) => !loop(ip) && seatsFrom(room, addressKey(ip)) >= PER_WORLD;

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
 * Seats on the player's own address never count. Loopback seats each count alone, as in atWorldLimit (a local proxy hides who is behind it).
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
