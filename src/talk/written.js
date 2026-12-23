// Written lines for a talk without a live reply (talk/index.js). Pure: no DOM, no G. What comes from here is always marked as written.
import { ANSWERS } from './answers.js';
import { LINES } from './lines.js';

const ANY = { ask: ['How is your day going?', 'What do you do here?', 'What do you like about this place?'],
  off: 'Let us talk about something else.', busy: 'One moment. Somebody else was first.', lost: 'Sorry, I did not catch that. What were you saying?' };
const SKIP = new Set('the and you your are for with that this what who how why when where does did was were have has not but from they them his her she him its can could would will about there here some any all just like very much tell say'.split(' '));
const stems = (t) => new Set(String(t).toLowerCase().normalize('NFKD').replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !SKIP.has(w)).map((w) => w.slice(0, 5)));
/** What somebody says who has no answer: that they did not catch it, or "say it again". */
const HONEST = /\b(?:did not (?:catch|hear) that|say (?:that|it) (?:again|once more))\b/i;
/** ask, off, busy and lost for somebody: their own from lines.js, else what their file brings, else plain ones. */
export function linesOf(id, def) {
  const l = LINES[id] || {}, d = def || {}, str = (k) => l[k] || (typeof d[k] === 'string' && d[k]) || ANY[k];
  return { ask: l.ask || (Array.isArray(d.ask) && d.ask.length ? d.ask.slice(0, 3).map(String) : ANY.ask), off: str('off'), busy: str('busy'), lost: HONEST.test(l.lost) ? l.lost : ANY.lost };     // a line that does not say so plainly is not used
}
/** The written answer to a prepared question, asked with its button or in much the same words; '' when there is none: nobody answers something else. */
export function answerTo(question, id, def) {
  const own = ANSWERS[id] || (LINES[id] || (def && Array.isArray(def.ask) && def.ask.length) ? [] : ANSWERS['']), ask = linesOf(id, def).ask, plain = (t) => String(t).toLowerCase().replace(/[^a-z ]/g, '').trim();
  const same = ask.findIndex((a) => plain(a) === plain(question)); if (same >= 0) return own[same] || '';
  const q = stems(question); let best = -1, most = 0;
  ask.forEach((a, i) => { const s = stems(a); let n = 0; for (const w of s) if (q.has(w)) n++; if (n > most && (n > 1 || n === s.size) && n * 2 >= q.size) { most = n; best = i; } });
  return best < 0 ? '' : own[best] || '';
}
