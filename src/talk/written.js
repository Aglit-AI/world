// Written lines for a talk without a live reply (talk/index.js). Pure: no DOM, no G. What comes from here is always marked as written.
import { LINES } from './lines.js';

const ANY = { ask: ['How is your day going?', 'What do you do here?', 'What do you like about this place?'],
  off: 'Let us talk about something else.', busy: 'One moment. Somebody else was first.', lost: 'Sorry, my thoughts wandered off. What were you saying?' };
const SKIP = new Set('the and you your are for with that this what who how why when where does did was were have has not but from they them his her she him its can could would will about there here some any all just like very much tell say'.split(' '));
const stems = (t) => new Set(String(t).toLowerCase().normalize('NFKD').replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !SKIP.has(w)).map((w) => w.slice(0, 5)));
const HELLO = /^\s*(hi|hello|hey|good (morning|day|evening|afternoon))\b/i;

/** ask, off, busy and lost for somebody: their own from lines.js, else what their file brings, else plain ones. */
export function linesOf(id, def) {
  const l = LINES[id] || {}, d = def || {}, str = (k) => l[k] || (typeof d[k] === 'string' && d[k]) || ANY[k];
  return { ask: l.ask || (Array.isArray(d.ask) && d.ask.length ? d.ask.slice(0, 3).map(String) : ANY.ask), off: str('off'), busy: str('busy'), lost: str('lost') };
}
/** The line of theirs that fits the question best: shared words first, a greeting for a greeting, else another one than last time. */
export function fitting(question, own, lost, last) {
  const pool = [...new Set(own)].filter((l) => typeof l === 'string' && l && l.length <= 260), others = pool.filter((l) => l !== last);
  if (!pool.length) return lost;
  const q = stems(question); let best = null, most = 0;
  for (const l of others) { let n = 0; for (const s of stems(l)) if (q.has(s)) n++; if (n > most) { most = n; best = l; } }
  if (best) return best;
  if (HELLO.test(question) && others.length) return others[0];
  const rest = [lost, ...others].filter((l) => l !== last), at = [...String(question)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return rest.length ? rest[at % rest.length] : lost;
}
