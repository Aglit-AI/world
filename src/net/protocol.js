// =============================================================================
// World — net/protocol.js
// The wire format, shared by the browser and by server/ (Node): constants, id
// tables and the two binary snapshot codecs. PURE JS: imports only data.js.
// Everything that is not a snapshot is a JSON text message; server/PROTOCOL.md
// lists every one of them. Changing anything here needs a new PROTOCOL number.
// =============================================================================
import { HERO_IDS, ELEMENT_IDS, REACTIONS, STATUSES } from '../worlds/dwamptopia/content/data.js';

export const PROTOCOL = 4;
export const NET = Object.freeze({
  PATH: '/ws',
  TELEPORT_MS: 10_000,
  TICK_HZ: 15,              // server snapshots, and the rate a client sends its own state
  INTERP_MS: 140,           // the delay playback starts with; play.js then follows the line (100 to 400 ms)
  MAX_PLAYERS: 32,         // public and code-protected World channels
  ROOM_SEATS: 8,           // Dream Land combat and standalone password rooms
  SEAT_HOLD_MS: 120000,      // a lost connection keeps its seat this long
  SEE_PLAYER: 180,          // metres: players nearer than this are in the snapshots
  SEE_GROUP: 125, FORGET_GROUP: 150,   // monster groups enter / leave a client at these distances
  NAME_MAX: 16, CHAT_MAX: 140, PASS_MAX: 32, CODE_LEN: 8,
  MAX_MESSAGE: 8192,        // bytes, either direction from a client's point of view as sender
  MAX_HITS: 32, MAX_STATUS: 32, MAX_SIM: 64,   // rows per message
});
/** Room codes: no vowels and no look-alikes, so a code never spells a word or gets misread. */
export const CODE_ALPHABET = 'BCDFGHJKLMNPQRSTVWXZ';

// ---- id tables: the index is what travels -------------------------------------
export const HEROES_NET = HERO_IDS;
export const ELEMENTS_NET = ['none', ...ELEMENT_IDS];
export const HIT_KINDS = ['normal', 'charged', 'plunge', 'skill', 'ult', 'reaction', 'dot', 'proc'];
export const REACTIONS_NET = Object.keys(REACTIONS);
export const STATUSES_NET = Object.keys(STATUSES).filter((id) => !STATUSES[id].hero);
export const PLAYER_STATES = ['ground', 'air', 'glide', 'climb', 'swim', 'dash', 'action', 'plunge', 'hitstun', 'dead'];
export const ENEMY_STATES = ['idle', 'combat', 'windup', 'active', 'recover', 'return', 'hidden', 'emerge', 'dormant', 'intro', 'dead'];
export const ACTION_KINDS = ['normal', 'charged', 'skill', 'ult', 'plunge'];
/** Gestures. The client decides how each one looks; the server only knows the ids. */
export const EMOTES = ['wave', 'lantern', 'cheer', 'bow', 'rest', 'point', 'puzzled', 'spark'];
/** Ready-made phrases, readable by everybody in a shared world. The client holds the wording. */
export const PHRASES = ['hello', 'thanks', 'follow', 'wait', 'help', 'ready', 'nice', 'careful', 'here', 'bye'];

export const HIT = Object.freeze({ CRIT: 1, HEAVY: 2, SHIELD: 4 });          // hit row flags
export const PF = Object.freeze({ GROUNDED: 1, SPRINT: 2, COMBAT: 4, BUSY: 8, AWAY: 16, HOME: 32, LIFT: 64 });   // player flags (BUSY: menu / dialogue, AWAY: tab hidden, HOME: at their own house, seat kept, LIFT: kneeling by a fallen friend)
export const LIFT_TIME = 2.2;                            // seconds on the knees until the friend stands: the server counts them too
export const EF = Object.freeze({ AGGRO: 1, HIDDEN: 2, STUN: 4 });           // enemy flags
export const NO_TARGET = 255;

// ---- quantisation ---------------------------------------------------------------
const POS = 50, TAU = Math.PI * 2;                       // 2 cm steps: heights to +-655 m in 16 bits, places to +-167 km in 24 (the wide world, WORLD.md)
const q16 = (v) => { v = Math.round(v * POS); return v > 32767 ? 32767 : v < -32768 ? -32768 : v || 0; };
const q24 = (v) => { v = Math.round(v * POS); return v > 8388607 ? 8388607 : v < -8388608 ? -8388608 : v || 0; };
const set24 = (d, o, v) => { v = q24(v); d.setUint16(o, v & 65535, true); d.setInt8(o + 2, v >> 16); };
const get24 = (d, o) => ((d.getInt8(o + 2) << 16) | d.getUint16(o, true)) / POS;
const qYaw = (v) => (Math.round((v / TAU) * 256) & 255);
const uYaw = (b) => { const a = (b / 256) * TAU; return a > Math.PI ? a - TAU : a; };
const q8 = (v) => { v = Math.round(v); return v > 255 ? 255 : v > 0 ? v : 0; };

// The World uses a pair of signed geographic integers (about 1 cm per unit)
// instead of tile-local metres. The final two bytes hold the height above terrain.
const UP = 1, DOWN = 2, GLOBE_UP = 3, GLOBE_DOWN = 4, GLOBE_DELTA = 5;
function putGlobe(d, o, s, height) {
  d.setInt32(o, Math.round(s.lat * 1e7), true);
  d.setInt32(o + 4, Math.round(s.lon * 1e7), true);
  d.setInt16(height, q16(s.y), true);
}
function getGlobe(d, o, height) {
  return { lat: d.getInt32(o, true) / 1e7, lon: d.getInt32(o + 4, true) / 1e7, y: d.getInt16(height, true) / POS };
}
const UP_HEAD = 16, DOWN_HEAD = 9, P_ROW = 14, E_ROW = 13;

function putEnemy(d, o, e) {
  d.setUint16(o, e.id, true);
  set24(d, o + 2, e.x); d.setInt16(o + 5, q16(e.y), true); set24(d, o + 7, e.z);
  d.setUint8(o + 10, qYaw(e.yaw));
  d.setUint8(o + 11, (e.state & 15) | ((e.flags & 15) << 4));
  d.setUint8(o + 12, e.target);
}
function getEnemy(d, o) {
  const s = d.getUint8(o + 11);
  return { id: d.getUint16(o, true), x: get24(d, o + 2), y: d.getInt16(o + 5, true) / POS, z: get24(d, o + 7),
    yaw: uYaw(d.getUint8(o + 10)), state: s & 15, flags: s >> 4, target: d.getUint8(o + 12) };
}

/**
 * Client -> server, TICK_HZ times a second. s = { seq, x, y, z, yaw, speed (m/s), state (PLAYER_STATES index), hero (HERO_IDS index),
 * flags (PF), hp (0..1 of the hero on the field), enemies: [{ id, x, y, z, yaw, state (ENEMY_STATES index), flags (EF), target (slot | NO_TARGET) }] }.
 * `enemies` holds only monsters this client simulates; leave out those that did not change.
 */
export function encodeState(s) {
  const globe = s.lat !== undefined, list = globe ? [] : s.enemies || [], n = Math.min(list.length, NET.MAX_SIM);
  const buf = new ArrayBuffer(UP_HEAD + (globe ? 2 : n * E_ROW)), d = new DataView(buf);
  d.setUint8(0, globe ? GLOBE_UP : UP); d.setUint16(1, s.seq & 65535, true);
  if (globe) putGlobe(d, 3, s, UP_HEAD);
  else { set24(d, 3, s.x); d.setInt16(6, q16(s.y), true); set24(d, 8, s.z); }
  d.setUint8(11, qYaw(s.yaw)); d.setUint8(12, q8(s.speed * 10));
  d.setUint8(13, (s.state & 15) | ((s.hero & 15) << 4));
  d.setUint8(14, q8(s.hp * 255) );
  d.setUint8(15, s.flags & 255);
  for (let i = 0; i < n; i++) putEnemy(d, UP_HEAD + i * E_ROW, list[i]);
  return buf;
}
/** Uint8Array -> the object encodeState took, or null when the bytes are not a valid state. */
export function decodeState(u8) {
  const globe = u8[0] === GLOBE_UP, len = u8.byteLength - (globe ? 2 : 0);
  if (globe ? len !== UP_HEAD : len < UP_HEAD || (len - UP_HEAD) % E_ROW !== 0 || u8[0] !== UP) return null;
  const n = (len - UP_HEAD) / E_ROW;
  if (n > NET.MAX_SIM) return null;
  const d = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), a = d.getUint8(13), enemies = [];
  const s = { seq: d.getUint16(1, true), x: get24(d, 3), y: d.getInt16(6, true) / POS, z: get24(d, 8),
    yaw: uYaw(d.getUint8(11)), speed: d.getUint8(12) / 10, state: a & 15, hero: a >> 4, hp: d.getUint8(14) / 255, flags: d.getUint8(15), enemies };
  if (globe) {
    Object.assign(s, getGlobe(d, 3, UP_HEAD));
    if (Math.abs(s.lat) > 85.052 || Math.abs(s.lon) > 180) return null;
  }
  if (s.state >= PLAYER_STATES.length || s.hero >= HERO_IDS.length) return null;
  for (let i = 0; i < n; i++) {
    const e = getEnemy(d, UP_HEAD + i * E_ROW);
    if (e.state >= ENEMY_STATES.length) return null;
    enemies.push(e);
  }
  return s;
}

/** Server -> client. players rows: { slot, x, y, z, yaw, speed, state, hero, hp, flags }, enemies rows as in encodeState. */
export function encodeSnapshot(time, ack, players, enemies, globe = false, delta = false) {
  const stride = globe ? P_ROW + 2 : P_ROW;
  const np = Math.min(players.length, 255), ne = Math.min(enemies.length, 255);
  const buf = new ArrayBuffer(DOWN_HEAD + np * stride + ne * E_ROW), d = new DataView(buf);
  d.setUint8(0, globe ? (delta ? GLOBE_DELTA : GLOBE_DOWN) : DOWN); d.setUint32(1, time >>> 0, true); d.setUint16(5, ack & 65535, true); d.setUint8(7, np); d.setUint8(8, ne);
  let o = DOWN_HEAD;
  for (let i = 0; i < np; i++, o += stride) {
    const p = players[i];
    d.setUint8(o, p.slot);
    if (globe) putGlobe(d, o + 1, p, o + P_ROW);
    else { set24(d, o + 1, p.x); d.setInt16(o + 4, q16(p.y), true); set24(d, o + 6, p.z); }
    d.setUint8(o + 9, qYaw(p.yaw)); d.setUint8(o + 10, q8(p.speed * 10));
    d.setUint8(o + 11, (p.state & 15) | ((p.hero & 15) << 4)); d.setUint8(o + 12, q8(p.hp * 255)); d.setUint8(o + 13, p.flags & 255);
  }
  for (let i = 0; i < ne; i++, o += E_ROW) putEnemy(d, o, enemies[i]);
  return buf;
}
/** ArrayBuffer | Uint8Array -> { time (ms, room clock), ack (last seq the server applied), players, enemies } or null. */
export function decodeSnapshot(data) {
  const u8 = data instanceof Uint8Array ? data : new Uint8Array(data);
  const delta = u8[0] === GLOBE_DELTA, globe = delta || u8[0] === GLOBE_DOWN, stride = globe ? P_ROW + 2 : P_ROW;
  if (u8.byteLength < DOWN_HEAD || (!globe && u8[0] !== DOWN)) return null;
  const np = u8[7], ne = u8[8];
  if (u8.byteLength !== DOWN_HEAD + np * stride + ne * E_ROW) return null;
  const d = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), players = [], enemies = [];
  let o = DOWN_HEAD;
  for (let i = 0; i < np; i++, o += stride) {
    const a = d.getUint8(o + 11);
    players.push({ slot: d.getUint8(o), x: get24(d, o + 1), y: d.getInt16(o + 4, true) / POS, z: get24(d, o + 6),
      yaw: uYaw(d.getUint8(o + 9)), speed: d.getUint8(o + 10) / 10, state: a & 15, hero: a >> 4, hp: d.getUint8(o + 12) / 255, flags: d.getUint8(o + 13) });
    if (globe) Object.assign(players[i], getGlobe(d, o + 1, o + P_ROW));
  }
  for (let i = 0; i < ne; i++, o += E_ROW) enemies.push(getEnemy(d, o));
  return { globe, delta, time: d.getUint32(1, true), ack: d.getUint16(5, true), players, enemies };
}

// ---- text ------------------------------------------------------------------------
// Control, bidirectional-override and invisible characters never belong in a name or a chat line.
const BAD_CHARS = /[\p{Cc}\p{Cf}\p{Co}\p{Cn}\p{Zl}\p{Zp}\u115f\u1160\u3164\uffa0]/gu;
/** Plain, single-line, length-limited text (counted in characters, at most two combining marks in a row). '' when nothing is left. */
export function cleanText(v, max) {
  if (typeof v !== 'string') return '';
  // The Unicode flag keeps valid pairs intact. Replace only lone surrogates
  // (including a clipped pair) even on WebViews without toWellFormed().
  const s = v.slice(0, max * 8).replace(/\p{Cs}/gu, '\uFFFD').normalize('NFC').replace(BAD_CHARS, ' ').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/\s+/gu, ' ').trim();
  return Array.from(s).slice(0, max).join('').trim();
}
/** What someone typed as a room code -> the canonical code, or ''. */
export function cleanCode(v) {
  if (typeof v !== 'string' || v.length > 32) return '';
  const s = v.toUpperCase().replace(/[\s-]/g, '');
  if (s.length !== NET.CODE_LEN) return '';
  for (const c of s) if (!CODE_ALPHABET.includes(c)) return '';
  return s;
}
