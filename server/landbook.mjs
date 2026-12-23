// The land of shared worlds between visits (BUILD.md). When the last player leaves a shared world its room closes; its land waits
// here and the next shared world that opens gets it back. With hub.opts.land (a file path the server was started with, never
// anything a player sent) it is also written to that file, so it survives a restart. Private rooms never come here.
import { readFileSync, statSync, writeFileSync, renameSync } from 'node:fs';
import { BUILD_LIMIT } from '../src/build/map.js';

export const BOOK = Object.freeze({ worlds: 8, writeMs: 15000 });
const books = new WeakMap();              // hub -> { lands: [save | null], open: Set of numbers in use, timer }

function bookOf(hub) {
  let b = books.get(hub); if (b) return b;
  b = { lands: [], open: new Set(), timer: null };
  if (hub.opts.land) try {
    if (statSync(hub.opts.land).size <= BOOK.worlds * BUILD_LIMIT.bytes) { const raw = JSON.parse(readFileSync(hub.opts.land, 'utf8')); if (raw && raw.kind === 'aglit-shared-lands' && Array.isArray(raw.lands)) b.lands = raw.lands.slice(0, BOOK.worlds); }
  } catch { /* first start, or a damaged file: worlds begin from the default map */ }
  if (hub.opts.land) process.once('exit', () => flushLand(hub));      // what is waiting is written before the server stops
  books.set(hub, b); return b;
}
function write(hub, b) {
  clearTimeout(b.timer); b.timer = null; if (!hub.opts.land) return;
  try { const tmp = hub.opts.land + '.tmp'; writeFileSync(tmp, JSON.stringify({ kind: 'aglit-shared-lands', lands: b.lands }), { mode: 0o600 }); renameSync(tmp, hub.opts.land); }
  catch (err) { hub.note('shared land could not be written: ' + (err && err.code)); }
}
/** A shared world opens: the lowest free number and the land that was left there, or null. */
export function takeLand(hub, room) {
  const b = bookOf(hub); let n = 0; while (b.open.has(n)) n++; b.open.add(n); room.landNo = n; return b.lands[n] || null;
}
/** Keep a shared world's land. closing: the world is gone, its number is free again. land null = it was never changed. */
export function putLand(hub, room, land, closing) {
  const b = bookOf(hub), n = room.landNo; if (n === undefined || n >= BOOK.worlds) { if (closing) b.open.delete(n); return; }
  if (land) { while (b.lands.length < n) b.lands.push(null); b.lands[n] = land; if (!b.timer) { b.timer = setTimeout(() => write(hub, b), closing ? 50 : BOOK.writeMs); b.timer.unref?.(); } }
  if (closing) { b.open.delete(n); if (b.timer) write(hub, b); }
}
/** Write what is waiting, e.g. before the server stops. */
export function flushLand(hub) { const b = books.get(hub); if (b && b.timer) write(hub, b); }
