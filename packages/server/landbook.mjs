// Shared land belongs to its channel, independent of join order. In a hosted game
// the journey store owns the save. Older numbered land files are read as seeds.
import { readFileSync, statSync, writeFileSync, renameSync } from 'node:fs';
import { BUILD_LIMIT } from '#game/buildings/construction/map.js';
import { PUBLIC_CHANNELS } from './worlds.mjs';

export const BOOK = Object.freeze({ worlds: PUBLIC_CHANNELS, writeMs: 15000, temporary: 64 });
const books = new WeakMap();
function bookOf(hub) {
  let b = books.get(hub); if (b) return b;
  b = { lands: [], temporary: new Map(), timer: null };
  if (hub.opts.land) try {
    if (statSync(hub.opts.land).size <= BOOK.worlds * BUILD_LIMIT.bytes) {
      const raw = JSON.parse(readFileSync(hub.opts.land, 'utf8'));
      if (raw?.kind === 'aglit-shared-lands' && Array.isArray(raw.lands)) b.lands = raw.lands.slice(0, BOOK.worlds);
    }
  } catch { /* first start, or a damaged file: worlds begin from the default map */ }
  if (hub.opts.land && !hub.opts.channelStore) process.once('exit', () => flushLand(hub));
  books.set(hub, b);
  return b;
}
function write(hub, b) {
  clearTimeout(b.timer); b.timer = null; if (!hub.opts.land || hub.opts.channelStore) return;
  try {
    const tmp = hub.opts.land + '.tmp';
    writeFileSync(tmp, JSON.stringify({ kind: 'aglit-shared-lands', lands: b.lands }), { mode: 0o600 });
    renameSync(tmp, hub.opts.land);
  } catch (err) { hub.note('shared land could not be written: ' + (err && err.code)); }
}
export function takeLand(hub, room) {
  const b = bookOf(hub), scope = room.scope;
  if (b.temporary.has(scope)) return b.temporary.get(scope);
  const body = hub.opts.channelStore?.land(scope);
  if (body) return JSON.parse(body);
  return typeof room.channel === 'number' ? b.lands[room.channel - 1] || null : null;
}
// Without a journey store keep public land in numbered slots and a bounded
// cache of invitation worlds. Never use an invitation as a path or a filename.
export function putLand(hub, room, land, closing) {
  const b = bookOf(hub), db = hub.opts.channelStore, scope = room.scope;
  if (!land) return true;
  if (db) {
    try {
      if (db.saveLand(scope, JSON.stringify(land))) { b.temporary.delete(scope); return true; }
    } catch { /* keep the last version in memory and retry at the next save */ }
    if (!b.temporary.has(scope)) hub.note('Channel land could not be saved to disk. Retrying while active.');
  } else if (typeof room.channel === 'number') {
    b.lands[room.channel - 1] = land;
    if (hub.opts.land && closing) write(hub, b);
    else if (hub.opts.land && !b.timer) {
      b.timer = setTimeout(() => write(hub, b), BOOK.writeMs);
      b.timer.unref?.();
    }
    return true;
  }
  b.temporary.delete(scope); b.temporary.set(scope, land);
  if (b.temporary.size > BOOK.temporary) b.temporary.delete(b.temporary.keys().next().value);
  return !db;
}
export function flushLand(hub) { const b = books.get(hub); if (b?.timer) write(hub, b); }
