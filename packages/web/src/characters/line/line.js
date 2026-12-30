// =============================================================================
// World - anime/line/line.js
// The line in which bodies are made. Two at a time while the title is up, then one (two made the picture stutter and gained little); whoever matters most goes next, asked again each time a place is free. A job only gets
// a place once its files are here, so a slow download holds up nobody. One that hangs gives its place away and is tried again.
//   ask({ key, files, order(), work(late), done(), failed(err) })     order() -> number, small first; null = nobody needs it now
// =============================================================================
import { G } from '../../core.js';
import { compactGraphics } from '../../rendering/quality/index.js';
import { file } from './files.js';

const MOST = 4, places = () => !compactGraphics && (G.mode === 'boot' || G.mode === 'title') ? 2 : 1, SLOW = 7, HANGS = 45;            // seconds a page is looked at: then the place is free for others / then the try is given up
const jobs = new Map(); let running = 0, holding = 0, lost = false, soon = 0;
export const line = { done: 0, failed: 0, paused: false, log: [] };        // for the self-check and for tests
const now = () => performance.now();

export function ask(job) {
  if (jobs.has(job.key)) return jobs.get(job.key); const j = { tries: 0, from: now(), at: 0, state: 'pending', ...job }; jobs.set(j.key, j);
  pump();
  return j;
}
export const asked = (key) => jobs.get(key) || null;
export function drop(key) { const j = jobs.get(key); if (j) { j.cancelled = true; jobs.delete(key); } }
/** Skip the wait after a failure (the self-check, a player who talks to somebody). */
export function hurry(key) { const j = jobs.get(key); if (j && j.state === 'rest') { j.at = 0; pump(); } }

function fetchFor(j) { j.state = 'files'; Promise.all((j.files || []).map(file)).then(() => { j.state = 'ready'; pump(); }, (err) => put(j, err)); }
function put(j, err) {                                       // aside, and again soon
  if (jobs.get(j.key) !== j) return; line.failed++; j.tries++; j.err = String(err && err.message || err); j.state = 'rest'; j.at = now() + Math.min(20000, 1500 * j.tries);
  try { if (j.failed) j.failed(err, j.tries); } catch (e) { console.error('[line] ' + j.key, e); }
}
function pump() {
  if (soon) return; soon = setTimeout(() => {
    soon = 0; if (lost || line.paused || document.hidden || (G.mode === 'boot' && G.sys.player)) return; const t = now();
    // A title can create all four heroes before the first visible selection.
    // Rank jobs before fetching. A previous selection still downloading must
    // not hold the only slot when the player picks somebody else.
    const picking = G.mode === 'title' && !document.body.classList.contains('op-on');
    const rank = j => {
      if (picking && !j.key?.playable && !j.key?.peerRequested && !j.key?.titleSelected) return null;
      return j.order ? j.order() : 0;
    };
    let slots = 1, ready = 0, next = null, bestRank = Infinity;
    for (const j of jobs.values()) {
      if (j.state === 'rest' && t >= j.at) j.state = 'pending';
      if (j.state === 'work' || j.state === 'rest') continue;
      const value = rank(j);
      if (value === null) continue;
      if (j.state === 'files') slots--;
      else if (j.state === 'ready') ready++;
      else if (j.state === 'pending' && value < bestRank) { next = j; bestRank = value; }
    }
    if (slots > 0 && ready < 2 && next) fetchFor(next);
    while (holding < places() && running < (compactGraphics ? 1 : MOST)) {
      let best = null, b = Infinity; for (const j of jobs.values()) if (j.state === 'ready') { const o = rank(j); if (o !== null && o < b) { b = o; best = j; } }
      if (!best) return; run(best);
    }
  }, 0);
}
function run(j) {
  j.state = 'work'; j.start = now(); running++; holding++; let over = false, holds = true, s = 0;
  const free = () => { if (holds) { holds = false; holding--; pump(); } };
  const end = (err) => {
    if (over) return;
    over = true; clearInterval(t); running--; free(); pump();
    if (j.cancelled) return;
    if (err) return put(j, err);
    jobs.delete(j.key); line.done++;
    // Job keys can be whole humanoids. Never retain those in diagnostics.
    if (line.log.length >= 128) line.log.shift();
    line.log.push([String(j.name || (typeof j.key === 'string' ? j.key : 'figure')), Math.round(j.from), Math.round(j.start), Math.round(now())]);
    if (j.done) j.done();
  };
  const t = setInterval(() => { if (document.hidden || lost) return; if (++s === SLOW) free(); if (s >= HANGS) end(new Error('took longer than ' + HANGS + ' s')); }, 1000);
  Promise.resolve().then(() => j.work(() => over || j.cancelled)).then(() => end(null), (e) => end(e || new Error('failed')));
}
if (typeof document !== 'undefined') {
  setInterval(pump, 300); document.addEventListener('visibilitychange', pump);
  const c = document.getElementById('game-canvas'); if (c) { c.addEventListener('webglcontextlost', () => { lost = true; }); c.addEventListener('webglcontextrestored', () => { lost = false; pump(); }); }
}
