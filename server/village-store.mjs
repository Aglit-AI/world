// Aglit World server: village-store.mjs
// Where villages are kept: two small tables in the store's own database (server/store.mjs opens it and stays the only file that opens files).
//   villages        one row per village: its record as JSON text, written and read only by server/village.mjs
//   village_people  who founded, chose, gave or was given something: a random tag and the name they played under
// A village names people only by tag. The tag belongs to the guest, so when a journey is forgotten its tag and name go with it, and what
// is left in the village points to nobody. Tags and guest numbers are never sent to a browser. Every query is a prepared statement.
import { randomBytes } from 'node:crypto';

export function villageTables(db, tx, full) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS villages (id INTEGER PRIMARY KEY AUTOINCREMENT, seen INTEGER NOT NULL, body TEXT NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS village_people (guest INTEGER PRIMARY KEY REFERENCES guests(id) ON DELETE CASCADE, tag TEXT NOT NULL UNIQUE, name TEXT NOT NULL) STRICT;`);
  const q = Object.fromEntries(Object.entries({
    all: 'SELECT id, seen, body FROM villages ORDER BY id',
    add: 'INSERT INTO villages (seen, body) VALUES (?, ?)',
    put: 'UPDATE villages SET seen = ?, body = ? WHERE id = ?',
    drop: 'DELETE FROM villages WHERE id = ?',
    tag: 'SELECT tag, name FROM village_people WHERE guest = ?',
    join: 'INSERT INTO village_people (guest, tag, name) VALUES (?, ?, ?)',
    call: 'UPDATE village_people SET name = ? WHERE guest = ?',
    names: 'SELECT tag, name FROM village_people',
  }).map(([k, sql]) => [k, db.prepare(sql)]));
  return {
    full,
    all: () => q.all.all(),
    add: (seen, body) => Number(q.add.run(seen, body).lastInsertRowid),
    put: (id, seen, body) => { q.put.run(seen, body, id); },
    drop: (id) => { q.drop.run(id); },
    /** The tag of a guest, or null when they never took part. */
    tag: (guest) => { const r = q.tag.get(guest); return r ? r.tag : null; },
    /** The tag of a guest who takes part now, under the name they play with. */
    join: (guest, name) => tx(() => {
      const r = q.tag.get(guest);
      if (r) { if (r.name !== name) q.call.run(name, guest); return r.tag; }
      const tag = randomBytes(9).toString('base64url'); q.join.run(guest, tag, name); return tag;
    }),
    names: () => new Map(q.names.all().map((r) => [r.tag, r.name])),
  };
}

let kept = null, guestFor = null;
/** The store says where villages are kept and whose request this is (a guest number, or null). */
export function useVillages(tables, who) { kept = tables; guestFor = who; }
export const villages = () => kept;
/** Who is behind a connection: asked again each time, so signing out or forgetting a journey counts at once. */
export const whoOf = (req) => () => { try { return guestFor ? guestFor(req) : null; } catch { return null; } };
