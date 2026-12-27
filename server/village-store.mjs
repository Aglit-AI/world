// World server: village-store.mjs
// Where villages and channel land are kept: tables in the store's own database (server/store.mjs opens it and stays the only file that opens files).
//   villages        one row per village: its record as JSON text, written and read only by server/village.mjs
//   village_people  who founded, chose, gave or was given something: a random tag and the name they played under
// A village names people only by tag. The tag belongs to the guest, so when a journey is forgotten its tag and name go with it, and what
// is left in the village points to nobody. Tags and guest numbers are never sent to a browser. Every query is a prepared statement.
import { createHash, randomBytes } from 'node:crypto';

// Private-channel permissions have a scoped identity. Retire that identity
// without removing shared builds or giving ownership to the next visitor.
export const channelIdentity = (scope, key) => createHash('sha256').update(scope + ':' + key).digest('hex');
export function retireEditor(scope, rules, player) {
  if (rules?.owner !== channelIdentity(scope, 'account:' + player)) return false;
  rules.owner = 'retired';
  return true;
}

export function villageTables(db, tx, full) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS villages (id INTEGER PRIMARY KEY AUTOINCREMENT, seen INTEGER NOT NULL, body TEXT NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS village_people (guest INTEGER PRIMARY KEY REFERENCES guests(id) ON DELETE CASCADE, tag TEXT NOT NULL UNIQUE, name TEXT NOT NULL) STRICT;`);
  // Existing villages belong to channel 1. Channel invitation text never goes into the store.
  if (!db.prepare('PRAGMA table_info(villages)').all().some(c => c.name === 'scope')) {
    db.exec("ALTER TABLE villages ADD COLUMN scope TEXT NOT NULL DEFAULT 'public:1'");
  }
  db.exec(`CREATE INDEX IF NOT EXISTS village_scope ON villages(scope);
    CREATE TABLE IF NOT EXISTS channel_land (scope TEXT PRIMARY KEY, body TEXT NOT NULL) STRICT;`);
  const q = Object.fromEntries(Object.entries({
    all: 'SELECT id, seen, body FROM villages ORDER BY id',
    scoped: 'SELECT id, seen, body FROM villages WHERE scope = ? ORDER BY id',
    add: 'INSERT INTO villages (seen, body, scope) VALUES (?, ?, ?)',
    land: 'SELECT body FROM channel_land WHERE scope = ?',
    permissionRows: "SELECT scope, body FROM channel_land WHERE scope GLOB 'edits:*'",
    retire: 'UPDATE channel_land SET body=? WHERE scope=?',
    saveLand: 'INSERT INTO channel_land (scope, body) VALUES (?, ?) ON CONFLICT(scope) DO UPDATE SET body=excluded.body',
    put: 'UPDATE villages SET seen = ?, body = ? WHERE id = ?',
    drop: 'DELETE FROM villages WHERE id = ?',
    tag: 'SELECT tag, name FROM village_people WHERE guest = ?',
    join: 'INSERT INTO village_people (guest, tag, name) VALUES (?, ?, ?)',
    call: 'UPDATE village_people SET name = ? WHERE guest = ?',
    names: 'SELECT tag, name FROM village_people',
  }).map(([k, sql]) => [k, db.prepare(sql)]));
  return {
    full,
    all: scope => scope === undefined ? q.all.all() : q.scoped.all(scope),
    land: scope => q.land.get(scope)?.body,
    // Called in the account deletion transaction. Only the small permission
    // records carry the account reference, never the shared land itself.
    retireOwner(player) {
      for (const row of q.permissionRows.all()) {
        const rules = JSON.parse(row.body);
        if (retireEditor(row.scope.slice('edits:'.length), rules, player))
          q.retire.run(JSON.stringify(rules), row.scope);
      }
    },
    saveLand(scope, body) {
      if (full(true)) return false;
      q.saveLand.run(scope, body);
      return true;
    },
    add: (seen, body, scope = 'public:1') => Number(q.add.run(seen, body, scope).lastInsertRowid),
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
