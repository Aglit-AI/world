// =============================================================================
// Aglit World - anime/line/line.js
// The line in which bodies are made. Two at a time while the title is up, then one (two made the picture stutter and gained little); whoever matters most goes next, asked again each time a place is free. A job only gets
// a place once its files are here, so a slow download holds up nobody. One that hangs gives its place away and is tried again.
//   ask({ key, files, order(), work(late), done(), failed(err) })     order() -> number, small first; null = nobody needs it now
// =============================================================================
import { G } from '../../core.js';
import { compactGraphics } from '../../quality/index.js';
import { file } from './files.js';

const MOST = 4, places = () => !compactGraphics && (G.mode === 'boot' || G.mode === 'title') ? 2 : 1, SLOW = 7, HANGS = 45;            // seconds a page is looked at: then the place is free for others / then the try is given up
const jobs = new Map(); let running = 0, holding = 0, lost = false, soon = 0;
export const line = { done: 0, failed: 0, paused: false, log: [] };        // for the self-check and for tests
const now = () => performance.now();

export function ask(job) {
  if (jobs.has(job.key)) return jobs.get(job.key); const j = { tries: 0, from: now(), at: 0, state: 'files', ...job }; jobs.set(j.key, j);
  if (compactGraphics) { j.state = 'pending'; pump(); } else fetchFor(j);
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
    soon = 0; if (lost || line.paused || document.hidden) return; const t = now();
    for (const j of jobs.values()) if (j.state === 'rest' && t >= j.at) {
      if (compactGraphics) j.state = 'pending'; else fetchFor(j);
    }
    if (compactGraphics) {
      // Avoid downloading the entire cast when only one portrait is selected.
      // Do not fetch the whole queue during a single expensive model decode.
      let slots = 1;
      let ready = 0;
      const pending = [];
      for (const j of jobs.values()) {
        if (j.state === 'files') slots--;
        if (j.state === 'ready' && (!j.order || j.order() !== null)) ready++;
        if (j.state !== 'pending') continue;
        const rank = j.order ? j.order() : 0;
        if (rank !== null) pending.push({ j, rank });
      }
      if (ready >= 2) slots = 0;
      pending.sort((a, b) => a.rank - b.rank);
      for (let i = 0; i < slots && i < pending.length; i++) fetchFor(pending[i].j);
    }
    while (holding < places() && running < (compactGraphics ? 1 : MOST)) {
      let best = null, b = Infinity; for (const j of jobs.values()) if (j.state === 'ready') { const o = j.order ? j.order() : 0; if (o !== null && o < b) { b = o; best = j; } }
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
