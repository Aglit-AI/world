// =============================================================================
// Aglit World server — talk.mjs
// Free words between people in a shared world: who is near enough to hear, what is hidden or refused, and how often one may speak.
// Nothing here keeps what was said. Text lives only for the moment it is checked and sent on; repeats are caught by a short
// fingerprint, never by the words. Nothing is written to a file, a log, a metric or a model.
// =============================================================================
import { cleanMessage } from '../src/cleanMessage.js';
import { createHash } from 'node:crypto';

export const HEAR_IN = 40;           // metres: someone this close to the speaker hears them
export const HEAR_OUT = 46;          // metres: someone who already heard keeps hearing until this far, so a step at the edge does not cut a talk in half
export const ROOM_TALK = [3, 15];    // free lines per second for a whole room, and how many at once
export const ADDR_TALK = [1, 8];     // free lines per second for one address, however many tabs or reconnections it makes
export const SAME_MS = 30000;        // the same line again within this long is not sent
export const MUTE_MS = 6 * 3600 * 1000;   // a mute holds this long on the server, through reconnections of either side
const MUTES_EACH = 64;               // most addresses one address can have muted at once
const MUTES_FROM = 20000;            // most addresses that have somebody muted at once; past it the oldest list goes

// ---- what is hidden ---------------------------------------------------------------------------------------------------------------
// Web addresses, emails and phone numbers are swapped for a plain note before anybody reads the line: no way to lead people elsewhere.
const EMAIL = /[\p{L}\p{N}._%+-]+\s*(?:@|\(at\)|\[at\])\s*[\p{L}\p{N}-]+(?:\s*(?:\.|\(dot\)|\[dot\])\s*[\p{L}\p{N}-]+)+/giu;
const URL = /\b(?:[a-z][a-z0-9+.-]*:\/\/|www\.)\S+/giu;
const TLDS = 'com|net|org|io|gg|co|me|tv|xyz|app|dev|ly|link|site|info|biz|ru|cn|uk|de|fr|jp|us|ca|au|tk|ml|ga|cf|gq|to|sh|cc|ws|fm|be|ai|chat|club|online|store|shop|live|fun|top|vip|win|bet|click|page|zip|mov';
const DOT = '(?:\\.|\\s*(?:\\(dot\\)|\\[dot\\])\\s*)';      // a plain dot only without spaces, so "Nice. Me too" stays as it is
const DOMAIN = new RegExp('\\b[\\p{L}\\p{N}-]{2,}(?:' + DOT + '[\\p{L}\\p{N}-]+)*' + DOT + '(?:' + TLDS + ')\\b(?:/\\S*)?', 'giu');
const HANDLE = /\b(?:discord|insta(?:gram)?|snap(?:chat)?|telegram|whatsapp|tiktok|kik|skype|wechat)\s*[:@#]\s*[\p{L}\p{N}._#-]{3,}/giu;
const PHONE = /(?:\+?\d[\s().\-\/]{0,3}){7,}/gu;

// ---- what is refused ---------------------------------------------------------------------------------------------------------------
// A small list: the most common slurs and plain threats, matched after folding look-alike letters, repeats and separators away.
// It cannot read meaning, other languages, new spellings or words spread over several lines; mute, hide and report remain the real defence.
const SLURS = ['nigger', 'nigga', 'niger', 'faggot', 'fagot', 'fag', 'retard', 'kike', 'chink', 'spic', 'wetback', 'tranny', 'dyke', 'gook', 'coon', 'paki', 'raghead', 'beaner'];
const THREATS = ['kill yourself', 'kys', 'hang yourself', 'i will kill you irl', 'i know where you live', 'i will find where you live', 'rape'];      // whole words only: people do talk about bombs and killing monsters here
const FINE = /^(niger|nigeria|nigeriens?|nigerians?)$/i;               // a country and its people
const FOLD = { '0': 'o', '1': 'i', '!': 'i', '|': 'i', '3': 'e', '4': 'a', '@': 'a', '5': 's', '$': 's', '7': 't', '+': 't', '8': 'b', '9': 'g', '6': 'g' };
/** Letters only, look-alikes folded, accents dropped, runs of one letter squeezed to one. */
const fold = (s) => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[0-9!|@$+]/g, (c) => FOLD[c] || c).replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1');
const SLUR_F = SLURS.map(fold), THREAT_F = THREATS.map((t) => ' ' + t.split(' ').map(fold).join(' ') + ' ');
/** Folded words. Letters typed one by one are put together, so "k y s" is one word; nothing else is joined, or "the sky's" would hide a threat. */
function wordsOf(s) {
  const out = []; let run = '';
  for (const w of s.replace(/['’]/gu, '').split(/[\s.,;:?"()\[\]{}<>/\\_*~-]+/u)) {
    if (!w || FINE.test(w)) continue;
    const f = fold(w); if (!f) continue;
    if (w.length === 1) { run += f; continue; }
    if (run) { out.push(fold(run)); run = ''; }
    out.push(f);
  }
  if (run) out.push(fold(run));
  return out;
}

/**
 * One line someone typed (already through cleanText) -> { text } to send, or { refused } with a reason for the speaker.
 * Hidden parts are replaced; a line with a slur or threat is not sent at all.
 */
export function screen(text) {
  const parts = wordsOf(text), line = ' ' + parts.join(' ') + ' ';
  if (THREAT_F.some((t) => line.includes(t))) return { refused: 'That was not sent: threats are not allowed here.' };
  if (parts.some((w) => SLUR_F.some((x) => w === x || w === x + 's' || (x.length >= 5 && w.startsWith(x))))) return { refused: 'That was not sent: it has words this world does not allow.' };
  let out = text.replace(EMAIL, '[email hidden]').replace(URL, '[link hidden]').replace(DOMAIN, '[link hidden]').replace(HANDLE, '[contact hidden]').replace(PHONE, (m) => ((m.match(/\d/g) || []).length >= 7 ? ' [number hidden] ' : m));
  out = out.replace(/\s+/gu, ' ').trim();
  if (!out) return { refused: 'That was not sent.' };
  return { text: cleanMessage(out) };
}

/** A short fingerprint of a line, so the same words twice can be noticed without keeping them. */
export const print = (text) => createHash('sha256').update(fold(text) || text).digest('base64url').slice(0, 12);

/** Who hears a speaker nearby: present players within reach, with a wider edge for those who heard last time. Updates both sides. */
export function nearby(room, p, flat) {
  const out = [];
  for (const q of room.present()) {
    if (q === p) continue;
    const d = flat(p.x, p.z, q.x, q.z), was = p.near.has(q.slot);
    const hears = d <= HEAR_IN || (was && d <= HEAR_OUT);
    if (hears) { p.near.add(q.slot); q.near.add(p.slot); out.push(q); } else if (was) { p.near.delete(q.slot); q.near.delete(p.slot); }
  }
  return out;
}

/** Mutes kept per address of the one who muted, against the address of the one muted: they outlast a reconnection on either side. */
export class Mutes {
  constructor() { this.by = new Map(); }
  set(from, ip, on, now) {
    if (!from || !ip) return;
    let m = this.by.get(from);
    if (on) { if (!m) { if (this.by.size >= MUTES_FROM) this.by.delete(this.by.keys().next().value); this.by.set(from, m = new Map()); } m.delete(ip); m.set(ip, now + MUTE_MS); while (m.size > MUTES_EACH) m.delete(m.keys().next().value); }
    else if (m) { m.delete(ip); if (!m.size) this.by.delete(from); }
  }
  has(from, ip, now) { const m = this.by.get(from), t = m && m.get(ip); return !!t && t > now; }
  /** Mutes that have run out go, and with them the lists that are empty: rooms.mjs calls this every few seconds. */
  sweep(now) { for (const [from, m] of this.by) { for (const [ip, t] of m) if (t <= now) m.delete(ip); if (!m.size) this.by.delete(from); } }
}
