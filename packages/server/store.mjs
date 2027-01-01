import { validPlayerName, validPlayerTag, upperTag } from '#game/net/playerHandle.js';
// World server — store.mjs
// Keeps each player's journey on this server as well as in their browser, with or without an account. The only file here that writes.
//   open(dir, opts) -> store       one data folder, given at start; nothing else on this machine is written, nothing is started, nothing is called
//   attach(server, { store, origin | hosts, ipOf, needAddr, log })   adds these to a node:http server:
//   GET  /save/status            -> { on, guest, rev, at, versions: [{ rev, at, bytes }], recovery, full, keepDays }
//   POST /save/start   {}        -> the same; on a first visit makes the guest key and sets it as a cookie
//   GET  /save[?rev=N]           -> { rev, at, body }       the newest kept version, or one of the last few
//   PUT  /save         { base, body } -> { rev, at } | 409 { conflict, rev, at }   base = the revision this browser last had (0: none)
//   POST /save/recovery {}       -> { code }                a new recovery code, shown once; the old one stops working
//   POST /save/recover { code }  -> { rev, ... }            this browser continues the journey the code belongs to
//   POST /save/forget  {}        -> { ok }                  everything stored for this guest is deleted at once
// The guest key is 256 random bits, given to the browser only as an HttpOnly cookie; the server keeps its SHA-256 and never the key.
// Only the chosen public name and tag are kept, never the login address or device details. Network addresses are counted in memory for limits and never written.
// A journey is only ever data: parsed as JSON within size, depth and type limits, checked with the game's own validators, stored as text,
// read back as text. It is never evaluated or used as a file name, path, command, template or import. Every query is a prepared statement.
import http from 'node:http';
import {petPurchases} from './pet-shop.mjs';
import { DatabaseSync } from 'node:sqlite';
import { foldName, freeBase } from './worlds.mjs';
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { realpathSync, statSync, statfsSync } from 'node:fs';
import path from 'node:path';
import { addrKey, netKey } from './addr.mjs';
import { isUsableSave } from '#game/core.js';
import { validate as checkWorld, BYTES as WORLD_BYTES } from '#game/buildings/creator/doc.js';
import { wingPlans } from '#game/worlds/earth/districts/wingPlans.js';
import { plans as davisPlans } from '#game/worlds/earth/districts/reviewed/davisPlans.js';
import { beckmanPlans } from '#game/worlds/earth/districts/beckmanPlan.js';
import { plans as wellesleyPlans, davisPlans as wellesleyMuseumPlans } from '#game/worlds/earth/districts/wellesleyPlans.js';
import { plans as libraryPlans } from '#game/worlds/earth/districts/libraryPlans.js';
import {galleryPlans} from '#game/worlds/earth/districts/galleryPlans.js';
import {fortPlans} from '#game/worlds/earth/districts/fortPlan.js';
import {unionPlans} from '#game/worlds/earth/districts/mlkPlan.js';
import {washingtonPlans} from '#game/worlds/earth/districts/washingtonPlan.js';
import {khufuPlans} from '#game/worlds/earth/districts/khufuPlan.js';
import { villageTables, useVillages } from './village-store.mjs';

const KB = 1024, MB = 1024 * KB, DAY = 86400000;
export const LIMITS = {
  body: 768 * KB,                    // one upload, whole
  save: 480 * KB, settings: 16 * KB, world: WORLD_BYTES + 8 * KB,     // its three parts
  depth: 40, nodes: 100000, text: 60000, key: 120,                     // shape of the JSON: nesting, values, longest string, longest name
  versions: 5,                       // kept per guest: the newest and the four before it
  keys: 8,                           // browsers that hold the same journey (after a recovery code)
  writeGapMs: 4000, writesPerHour: 120,                                // per guest
  perAddress: { requestsPerMinute: 120, guestsPerHour: 6, guestsPerDay: 20, recoverPerHour: 8, writeBytesPerHour: 64 * MB,
    growPerDay: 24 * MB,              // how much more may be kept because of one address: three players with five full versions each need 11 MB
    growShare: 1 / 64 },              // and never more than this part of the whole store: on a small store one address stays small against it
  perNetwork: 3,                     // a wider network (an IPv6 /48, addr.mjs netKey) may make and keep this many times what one address may
  // everybody together in one day, so that many addresses at once cannot fill the store in an hour and leave it full for months:
  // growShare of the whole store, half of it only for journeys older than settledDays; and new guests no faster than the unused ones are swept
  perDay: { growShare: 1 / 8, settledDays: 7 },
  guests: 200000, bytes: 4096 * MB, freeBytes: 512 * MB,              // the whole store: past these it is full, never broken
  reserve: 0.1,                      // of `bytes`, kept for journeys that exist already: a new one is refused before an old one is
  keepDays: 180, emptyDays: 7,       // unused journeys go after this long; guests that never saved anything sooner
};
const COOKIE = '__Host-aglitica', FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);
const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const today = () => Math.floor(Date.now() / DAY);
const sha = (s) => createHash('sha256').update(s).digest();
const plain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;

// ---- the data itself ------------------------------------------------------------------------------------------------------------

/** '' when the parsed value is plain JSON data within the limits, else why not. Walks without recursion, so no input can exhaust the stack. */
export function shapeProblem(root, L = LIMITS) {
  let nodes = 0; const stack = [[root, 1]];
  while (stack.length) {
    const [v, d] = stack.pop();
    if (++nodes > L.nodes) return 'too many parts';
    if (d > L.depth) return 'nested too deeply';
    if (v === null || typeof v === 'boolean') continue;
    if (typeof v === 'number') { if (!Number.isFinite(v)) return 'not a number'; continue; }
    if (typeof v === 'string') { if (v.length > L.text) return 'text too long'; continue; }
    if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) stack.push([v[i], d + 1]); continue; }
    if (plain(v)) { for (const k of Object.keys(v)) { if (FORBIDDEN.has(k) || k.length > L.key) return 'a forbidden name'; stack.push([v[k], d + 1]); } continue; }
    return 'not data';
  }
  return '';
}

/** { journey, text } ready to store, or { why }. A journey is { v: 1, save, settings, world }: the game's three local records. */
export function checkJourney(b) {
  if (!plain(b) || b.v !== 1) return { why: 'not a journey' };
  for (const k of Object.keys(b)) if (!['v', 'save', 'settings', 'world'].includes(k)) return { why: 'unknown part' };
  if (!plain(b.save) || !isUsableSave(b.save)) return { why: 'not a journey this game can open' };
  if (b.settings !== undefined && b.settings !== null && !plain(b.settings)) return { why: 'settings are not a record' };
  let world = null;
  if (b.world !== undefined && b.world !== null) {
    if (!plain(b.world)) return { why: 'not a world' };
    const r = checkWorld(b.world);
    if (r.newer) return { why: 'a world from a newer game' };
    world = r.doc;
  }
  const journey = { v: 1, save: b.save, settings: b.settings || {}, world };
  const sizes = { save: JSON.stringify(journey.save).length, settings: JSON.stringify(journey.settings).length, world: world ? JSON.stringify(world).length : 0 };
  for (const k of Object.keys(sizes)) if (sizes[k] > LIMITS[k]) return { why: k + ' too large' };
  const text = JSON.stringify(journey);
  if (shapeProblem(JSON.parse(text))) return { why: 'not data' };                    // what the validators returned is checked again
  return { journey, text };
}

// ---- the store ------------------------------------------------------------------------------------------------------------------

/** dir: an existing folder, the only place this writes. opts: maxBytes, maxGuests, freeBytes, log(line). */
export function open(dir, opts = {}) {
  if (typeof dir !== 'string' || !path.isAbsolute(dir)) throw new Error('The data folder must be an absolute path.');
  let root;
  try { root = realpathSync(dir); } catch { throw new Error('The data folder does not exist; make it first, nothing else is created.'); }
  if (!statSync(root).isDirectory()) throw new Error('The data folder is not a folder.');
  const log = opts.log || (() => {}), maxBytes = opts.maxBytes || LIMITS.bytes, maxGuests = opts.maxGuests || LIMITS.guests, freeBytes = opts.freeBytes ?? LIMITS.freeBytes;
  const db = new DatabaseSync(path.join(root, 'journeys.sqlite'));
  db.exec('PRAGMA auto_vacuum = INCREMENTAL; PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA foreign_keys = ON; PRAGMA secure_delete = ON; PRAGMA trusted_schema = OFF; PRAGMA journal_size_limit = 16777216;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS guest_names (device TEXT PRIMARY KEY, main TEXT NOT NULL,
      folded TEXT NOT NULL UNIQUE, requested TEXT NOT NULL, expires INTEGER NOT NULL) STRICT;
    CREATE INDEX IF NOT EXISTS guest_expiry ON guest_names(expires);
    CREATE TABLE IF NOT EXISTS player_names (player TEXT PRIMARY KEY, main TEXT NOT NULL,
      folded TEXT NOT NULL, tag TEXT NOT NULL, UNIQUE(folded,tag)) STRICT;
    CREATE TABLE IF NOT EXISTS player_renames (
      player TEXT PRIMARY KEY REFERENCES player_names(player) ON DELETE CASCADE,
      next_change INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS journey_owners (
      player TEXT PRIMARY KEY REFERENCES player_names(player) ON DELETE CASCADE, owner TEXT NOT NULL UNIQUE
    ) STRICT;
    CREATE TABLE IF NOT EXISTS friendships (
      sender TEXT NOT NULL REFERENCES player_names(player) ON DELETE CASCADE,
      recipient TEXT NOT NULL REFERENCES player_names(player) ON DELETE CASCADE,
      accepted INTEGER NOT NULL DEFAULT 0, CHECK(sender <> recipient), PRIMARY KEY(sender,recipient)
    ) STRICT;
    CREATE INDEX IF NOT EXISTS friend_inbox ON friendships(recipient);
    CREATE TABLE IF NOT EXISTS guests (id INTEGER PRIMARY KEY, made INTEGER NOT NULL, seen INTEGER NOT NULL, rev INTEGER NOT NULL DEFAULT 0,
      bytes INTEGER NOT NULL DEFAULT 0, recovery BLOB UNIQUE, account TEXT UNIQUE) STRICT;
    CREATE TABLE IF NOT EXISTS keys (hash BLOB PRIMARY KEY, guest INTEGER NOT NULL REFERENCES guests(id) ON DELETE CASCADE, made INTEGER NOT NULL) STRICT;
    CREATE INDEX IF NOT EXISTS keys_guest ON keys(guest);
    CREATE TABLE IF NOT EXISTS versions (guest INTEGER NOT NULL REFERENCES guests(id) ON DELETE CASCADE, rev INTEGER NOT NULL, at INTEGER NOT NULL,
      bytes INTEGER NOT NULL, body TEXT NOT NULL, PRIMARY KEY (guest, rev)) STRICT;
    CREATE INDEX IF NOT EXISTS guests_seen ON guests(seen);
    CREATE TABLE IF NOT EXISTS signins (hash TEXT PRIMARY KEY, player TEXT NOT NULL, until INTEGER NOT NULL, sealed BLOB NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS barred (hash TEXT PRIMARY KEY, until INTEGER NOT NULL) STRICT;`);
  const q = Object.fromEntries(Object.entries({
    findPlayer: `SELECT player,main,tag FROM player_names WHERE folded=? AND tag<>'TRAV' COLLATE NOCASE
      AND (? IS NULL OR tag=? COLLATE NOCASE) LIMIT 2`,
    connections: `SELECT n.main,n.tag,f.accepted,f.sender FROM friendships f
      JOIN player_names n ON n.player=CASE WHEN f.sender=? THEN f.recipient ELSE f.sender END
      WHERE (f.sender=? OR f.recipient=?) AND n.tag<>'TRAV' COLLATE NOCASE ORDER BY n.folded, n.tag`,
    linked: 'SELECT sender,accepted FROM friendships WHERE (sender=? AND recipient=?) OR (sender=? AND recipient=?)',
    requestFriend: 'INSERT INTO friendships(sender,recipient) VALUES (?,?)',
    acceptFriend: 'UPDATE friendships SET accepted=1 WHERE recipient=? AND sender=?',
    removeFriend: 'DELETE FROM friendships WHERE (sender=? AND recipient=?) OR (sender=? AND recipient=?)',
    friendCount: 'SELECT count(*) AS n FROM friendships WHERE sender=? OR recipient=?',
    profile: 'SELECT main,tag FROM player_names WHERE player = ?',
    cooldown: 'SELECT next_change FROM player_renames WHERE player=?',
    renamed: 'INSERT INTO player_renames VALUES (?,?) ON CONFLICT(player) DO UPDATE SET next_change=excluded.next_change',
    owner: 'SELECT owner FROM journey_owners WHERE player=?',
    newOwner: 'INSERT INTO journey_owners(player,owner) VALUES (?,?)',
    dropProfile: 'DELETE FROM player_names WHERE player=?',
    dropJourney: 'DELETE FROM guests WHERE account=?',
    dropSessions: 'DELETE FROM signins WHERE player=?',
    name: 'INSERT INTO player_names VALUES (?,?,?,?) ON CONFLICT(player) DO UPDATE SET main=excluded.main, folded=excluded.folded, tag=excluded.tag',
    taken: 'SELECT 1 FROM player_names WHERE folded=? LIMIT 1',
    other: 'SELECT 1 FROM player_names WHERE folded=? AND player<>? LIMIT 1',
    expired: 'DELETE FROM guest_names WHERE expires<=?',
    guest: 'SELECT main, requested FROM guest_names WHERE device=?',
    busy: 'SELECT 1 FROM guest_names WHERE folded=? AND device<>?',
    keep: 'INSERT INTO guest_names VALUES (?,?,?,?,?) ON CONFLICT(device) DO UPDATE SET main=excluded.main,folded=excluded.folded,requested=excluded.requested,expires=excluded.expires',
    countGuests: 'SELECT COUNT(*) AS n FROM guest_names',
    byAccount: 'SELECT id,rev FROM guests WHERE account=?',
    clearGuest: 'DELETE FROM keys WHERE guest=?',
    byKey: 'SELECT g.id AS id, g.rev AS rev, g.seen AS seen, g.made AS made, g.recovery IS NOT NULL AS rec FROM keys k JOIN guests g ON g.id = k.guest WHERE g.account IS NULL AND k.hash = ?',
    newGuest: 'INSERT INTO guests (made, seen) VALUES (?, ?)',
    addKey: 'INSERT INTO keys (hash, guest, made) VALUES (?, ?, ?)',
    trimKeys: 'DELETE FROM keys WHERE guest = ? AND hash NOT IN (SELECT hash FROM keys WHERE guest = ? ORDER BY made DESC, rowid DESC LIMIT ?)',
    touch: 'UPDATE guests SET seen = ? WHERE id = ? AND seen < ?',
    latest: 'SELECT rev, at, body FROM versions WHERE guest = ? ORDER BY rev DESC LIMIT 1',
    atRev: 'SELECT rev, at, body FROM versions WHERE guest = ? AND rev = ?',
    list: 'SELECT rev, at, bytes FROM versions WHERE guest = ? ORDER BY rev DESC',
    put: 'INSERT INTO versions (guest, rev, at, bytes, body) VALUES (?, ?, ?, ?, ?)',
    advance: 'UPDATE guests SET rev = ?, bytes = ?, seen = ? WHERE id = ? AND rev = ?',
    trim: 'DELETE FROM versions WHERE guest = ? AND rev <= ?',
    setRecovery: 'UPDATE guests SET recovery = ? WHERE id = ?',
    byRecovery: 'SELECT id, rev FROM guests WHERE account IS NULL AND recovery = ?',
    forget: 'DELETE FROM guests WHERE id = ?',
    guests: 'SELECT count(*) AS n FROM guests',
    pages: 'SELECT (p.page_count - f.freelist_count) * s.page_size AS n FROM pragma_page_count p, pragma_freelist_count f, pragma_page_size s',
    dropped: 'SELECT total(bytes) AS n FROM versions WHERE guest = ? AND rev <= ?',
    sweepOld: 'DELETE FROM guests WHERE seen < ? AND account IS NULL',
    sweepEmpty: 'DELETE FROM guests WHERE rev = 0 AND seen < ? AND account IS NULL',
    signIns: 'SELECT hash, player, until, sealed FROM signins ORDER BY until',
    putSignIn: 'INSERT INTO signins VALUES (?, ?, ?, ?)',
    dropSignIn: 'DELETE FROM signins WHERE hash = ?',
    oldSignIns: 'DELETE FROM signins WHERE until <= ?',
    bars: 'SELECT hash, until FROM barred ORDER BY until',
    putBar: 'INSERT INTO barred VALUES (?, ?) ON CONFLICT(hash) DO UPDATE SET until = excluded.until',
    dropBar: 'DELETE FROM barred WHERE hash = ?',
    oldBars: 'DELETE FROM barred WHERE until <= ?',
    account: 'UPDATE guests SET account = ?, recovery = NULL WHERE id = ? AND account IS NULL',
  }).map(([k, sql]) => [k, db.prepare(sql)]));
  const tx = (fn) => { db.exec('BEGIN IMMEDIATE'); try { const r = fn(); db.exec('COMMIT'); return r; } catch (err) { try { db.exec('ROLLBACK'); } catch { /* already rolled back */ } throw err; } };

  // Keep the old owner on existing profiles. A newly registered World
  // profile must never accept another lifetime's saves from an older tab.
  const journeyOwner = player => q.owner.get(player)?.owner ?? sha('journey:' + player).toString('hex').slice(0, 24);

  // full: past the size of the whole database, villages and all, or the free disk. Then journeys stay in their browsers and nothing breaks.
  // For a new journey it is full a little sooner (fresh), and past the guest count too, so those that exist can go on being saved.
  let fullUntil = 0, measured = { at: 0, free: 0, guests: 0 }, told = false;
  const fullNow = (fresh = false) => {
    if (Date.now() < fullUntil) return true;
    if (Date.now() - measured.at >= 20000) {
      let free = 0; try { const s = statfsSync(root); free = Number(s.bavail) * Number(s.bsize); } catch { /* counts as none */ }
      measured = { at: Date.now(), free, guests: q.guests.get().n };
    }
    const spare = maxBytes * LIMITS.reserve, used = q.pages.get().n;      // read from the file's head each time, so a burst cannot slip past
    const old = used >= maxBytes || measured.free < freeBytes, full = old || used >= maxBytes - spare || measured.free < freeBytes + spare || measured.guests >= maxGuests;
    if (full !== told) { told = full; log('store: ' + (full ? 'full, new journeys are kept only in their browsers' : 'has room again')); }
    return fresh ? full : old;
  };
  const failed = (err) => { if (/full|disk|I\/O|readonly/i.test(String(err && err.message))) { fullUntil = Date.now() + 60000; measured.at = 0; log('store: the disk refused a write'); return 'full'; } throw err; };

  function sweep() {
    const a = q.sweepOld.run(today() - LIMITS.keepDays).changes, b = q.sweepEmpty.run(today() - LIMITS.emptyDays).changes;
    if (a + b) { db.exec('PRAGMA incremental_vacuum'); log('store: ' + (a + b) + ' unused journeys removed'); }
  }
  sweep();
  const sweeper = setInterval(() => { try { sweep(); } catch { /* next time */ } }, 6 * 3600000); sweeper.unref();
  const villages = villageTables(db, tx, fullNow);
  // Public authored maps are shared by all players, independent of saves.
  // Older pinned clients can still ask for the matching building revision.
  db.exec(`CREATE TABLE IF NOT EXISTS building_floor_plans(
    building TEXT NOT NULL, floor_id TEXT NOT NULL, revision INTEGER NOT NULL,
    layout TEXT NOT NULL, PRIMARY KEY(building,revision,floor_id)
  ) WITHOUT ROWID`);
  const seedFloor=db.prepare('INSERT OR IGNORE INTO building_floor_plans(building,floor_id,revision,layout) VALUES(?,?,?,?)');
  tx(()=>{for(const plan of [...galleryPlans,...fortPlans,...washingtonPlans,...unionPlans,...khufuPlans,...libraryPlans,...wellesleyPlans,...wellesleyMuseumPlans,...beckmanPlans,...davisPlans,...Object.values(wingPlans).flat()])seedFloor.run(plan.building,plan.id,plan.revision,JSON.stringify(plan))});
  const readFloors=db.prepare('SELECT layout FROM building_floor_plans WHERE building=? AND revision=? ORDER BY floor_id');
  const floorPlans=(id,rev)=>readFloors.all(id,rev).map(row=>JSON.parse(row.layout));
  log('store: open');

  return {
    full: fullNow,
    petPurchases:petPurchases(db,tx),
    limits: { bytes: maxBytes, guests: maxGuests },
    villages, floorPlans,
    /** The guest a raw cookie key belongs to, or null. Touches it once a day; refresh = time to send the cookie again. */
    guest(key) {
      if (!key) return null;
      const g = q.byKey.get(sha(key)); if (!g) return null;
      const refresh = q.touch.run(today(), g.id, today()).changes > 0;
      return { id: g.id, rev: g.rev, recovery: !!g.rec, refresh, days: today() - g.made };
    },
    /** A new guest and its key (returned once, to become the cookie), or 'full'. */
    create() {
      if (fullNow(true)) return 'full';
      const key = randomBytes(32).toString('base64url');
      // the guest count is checked inside the write itself, so a burst of new guests cannot pass the limit while the cached measure is old
      try {
        const made = tx(() => {
          if (q.guests.get().n >= maxGuests) return 'full';
          const id = Number(q.newGuest.run(today(), today()).lastInsertRowid); q.addKey.run(sha(key), id, Date.now()); return { id, key };
        });
        if (made === 'full') measured.at = 0;
        return made;
      } catch (err) { return failed(err); }
    },
    status(id) { return q.list.all(id).map((v) => ({ rev: v.rev, at: v.at, bytes: v.bytes })); },
    read(id, rev) { const v = rev ? q.atRev.get(id, rev) : q.latest.get(id); return v ? { rev: v.rev, at: v.at, body: v.body } : null; },
    /** How much more is kept once this many bytes are the next version, the oldest one having gone. */
    grows(id, bytes) { const cur = q.latest.get(id); return bytes - (cur ? q.dropped.get(id, cur.rev + 1 - LIMITS.versions).n : 0); },
    /** Stores text as the next version when base is the current revision. -> { rev, at } | { conflict, rev, at } | 'full' */
    write(id, base, text) {
      const cur = q.latest.get(id), rev = cur ? cur.rev : 0;
      if (base !== rev) return { conflict: true, rev, at: cur ? cur.at : 0 };
      if (cur && cur.body === text) return { rev, at: cur.at, same: true };
      if (fullNow()) return 'full';
      const at = Date.now(), bytes = Buffer.byteLength(text);
      try {
        return tx(() => {
          if (q.advance.run(rev + 1, bytes, today(), id, rev).changes !== 1) return { conflict: true, rev, at: cur ? cur.at : 0 };
          q.put.run(id, rev + 1, at, bytes, text); q.trim.run(id, rev + 1 - LIMITS.versions);
          return { rev: rev + 1, at };
        });
      } catch (err) { return failed(err); }
    },
    /** A new recovery code for this guest; the old one no longer works. Only its hash is kept. 120 random bits as 24 letters and digits. */
    newRecovery(id) {
      const raw = randomBytes(15); let code = '';
      for (let i = 0, acc = 0, bits = 0; i < raw.length; i++) { acc = (acc << 8) | raw[i]; bits += 8; while (bits >= 5) { bits -= 5; code += CROCKFORD[(acc >> bits) & 31]; } acc &= (1 << bits) - 1; }
      q.setRecovery.run(sha('recovery:' + code), id);
      return code.match(/.{4}/g).join('-');
    },
    /** A new key for the guest a recovery code belongs to, null, or 'full'. */
    recover(code) {
      const clean = String(code).toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
      if (!/^[0-9A-HJKMNP-TV-Z]{24}$/.test(clean)) return null;
      const g = q.byRecovery.get(sha('recovery:' + clean)); if (!g) return null;
      const key = randomBytes(32).toString('base64url');
      try { tx(() => { q.addKey.run(sha(key), g.id, Date.now()); q.trimKeys.run(g.id, g.id, LIMITS.keys); q.touch.run(today(), g.id, today()); }); } catch (err) { return failed(err); }
      return { id: g.id, key };
    },
    forget(id) { q.forget.run(id); try { db.exec('PRAGMA incremental_vacuum'); } catch { /* space comes back later */ } },
    account(player) { return q.byAccount.get(player); },
    reserved(folded) { return !!q.taken.get(folded); },
    guestName(device, main, active) {
      return tx(() => {
        const now = Date.now(), requested = foldName(main);
        q.expired.run(now);
        const prev = device && q.guest.get(device);
        const wanted = prev && prev.requested === requested ? prev.main : main;
        const name = freeBase(wanted, key => active.has(key) || !!q.taken.get(key) || !!q.busy.get(key,device || ''));
        if (device && (!prev || !active.has(foldName(prev.main))) && (prev || q.countGuests.get().n < 20000))
          q.keep.run(device,name,foldName(name),requested,now+DAY);
        return name;
      });
    },
    hasProfile(player) { return !!q.profile.get(player); },
    readProfile: player => q.profile.get(player),
    journeyOwner,
    // Only the authenticated server can supply the player ID. Re-read the
    // exact handle and journey owner inside the same write transaction.
    deleteAccount(player, owner, name) {
      return tx(() => {
        const profile = q.profile.get(player);
        if (!profile || owner !== journeyOwner(player) || name !== profile.main + '#' + profile.tag) return false;
        // Foreign keys remove all save versions, recovery access, village
        // attribution, friendships (including requests) and the journey owner.
        villages.retireOwner(player);
        q.dropSessions.run(player);
        q.dropJourney.run(player);
        if (q.dropProfile.run(player).changes !== 1) throw Error('World profile changed');
        return true;
      });
    },
    profile(player, requested, customTag) {
      const editing = requested !== undefined || customTag !== undefined;
      if (editing && (!validPlayerName(requested) || !validPlayerTag(customTag))) return null;
      if (editing) customTag = upperTag(customTag);
      return tx(() => {
        const old = q.profile.get(player);
        let main = requested || old?.main || 'Player';
        const now = Date.now();
        let nextChange = q.cooldown.get(player)?.next_change || 0;
        if (nextChange <= now) nextChange = 0;
        // Repair legacy guest tags when the account next opens. Keep its ID and friendships.
        let tag = customTag || (/^trav$/i.test(old?.tag) ? undefined : old?.tag);
        if (!old || old.main !== main || old.tag !== tag) {
          if (old && editing && nextChange) return { error: 'rename_cooldown', nextChange };
          if (!tag) do { tag = String(randomInt(1000, 10000)); } while (!validPlayerTag(tag));
          // BEGIN IMMEDIATE serializes claims across all rooms and tags.
          const taken = folded => !!q.other.get(folded, player);
          if (customTag && taken(foldName(main))) return null;
          main = freeBase(main, taken);
          const folded = foldName(main);
          q.name.run(player, main, folded, tag);
          if (!old) q.newOwner.run(player, randomBytes(12).toString('hex'));
          else if (editing) {
            nextChange = now + 30 * DAY;
            q.renamed.run(player, nextChange);
          }
        }
        return { main, tag, nextChange, journey: !!q.byAccount.get(player), created: !old };
      });
    },
    // Account keys stay on the server. Names may change without breaking a relationship.
    friends(player, { action, name }) {
      return tx(() => {
        if (!q.profile.get(player)) return { error: 'Choose a player name first.' };
        const state = edge => edge.accepted ? 'friends' : edge.sender === player ? 'sent' : 'received';
        const handle = row => row.main + '#' + row.tag;
        if (action !== 'list') {
          const [base, tag = null, extra] = name.normalize('NFKC').trim().split('#');
          if (/^trav$/i.test(tag)) return { error: 'Guests can’t receive friend requests.' };
          if (action !== 'find' && !tag) return { error: 'Enter their full name including the tag.' };
          const found = q.findPlayer.all(foldName(base), tag, tag);
          if (extra !== undefined || !found.length) return { error: 'No saved player found. Check their name and tag.' };
          if (found.length > 1) return { error: 'Enter their full name including the tag.' };
          const other = found[0].player;
          if (other === player) return { error: 'That is your own name.' };
          const edge = q.linked.get(player, other, other, player);
          if (action === 'find') return { match: { name: handle(found[0]), state: edge ? state(edge) : 'new' } };
          if (action === 'add' && edge) return { error: 'You’re already connected or have a pending request. Refresh your list.' };
          if (action === 'add') {
            if ([player, other].some(id => q.friendCount.get(id,id).n >= 150)) return { error: 'Friend list full.' };
            q.requestFriend.run(player, other);
          }
          if (action === 'accept') {
            if (!edge || edge.accepted || edge.sender !== other) return { error: 'No pending invitation. Refresh your list.' };
            q.acceptFriend.run(player, other);
          }
          if (action === 'remove') q.removeFriend.run(player, other, other, player);
        }
        return { people: q.connections.all(player, player, player).map(row => ({ name: handle(row), state: state(row) })) };
      });
    },
    startAccount(player) {
      if (fullNow(true)) return false;
      return tx(() => {
        if (!q.profile.get(player) || q.byAccount.get(player) || q.guests.get().n >= maxGuests) return false;
        const id = q.newGuest.run(today(), today()).lastInsertRowid;
        return q.account.run(player, id).changes === 1;
      });
    },
    /** For a later sign-in, after the player agreed: this guest's journey now belongs to that account. accountId is opaque text from the sign-in. */
    attachAccount(id, accountId) {
      if (typeof accountId !== 'string' || !accountId || accountId.length > 200) return false;
      try {
        return tx(() => {
          if (!q.profile.get(accountId) || q.account.run(accountId, id).changes !== 1) return false;
          q.clearGuest.run(id);
          return true;
        });
      } catch { return false; }
    },
    /** Sessions for server/auth.mjs, so that a restart does not end them: the cookie's hash, never the cookie, and what auth.mjs sealed. */
    signIns: {
      all() { const now = Date.now(); q.oldSignIns.run(now); q.oldBars.run(now); return { rows: q.signIns.all(), bars: q.bars.all() }; },
      put: (hash, player, until, sealed) => { q.putSignIn.run(hash, player, until, sealed); },
      drop: (hash) => { q.dropSignIn.run(hash); },
      bar: (hash, until) => { q.putBar.run(hash, until); },
      unbar: (hash) => { q.dropBar.run(hash); },
    },
    sweep,
    close() { clearInterval(sweeper); try { db.close(); } catch { /* closed */ } },
  };
}

// ---- over HTTP ------------------------------------------------------------------------------------------------------------------

/** Counters per name over a fixed window, held in memory only. add(name, n) -> true when past max. Bounded: past cap names, the
 *  names it does not know yet share one counter with one allowance, so they are neither refused outright nor counted without end,
 *  and the old names are looked through at most every ten seconds, not on every request. */
export function meter(windowMs, max, cap = 100000) {
  const m = new Map(), REST = Symbol('rest'); let swept = 0;
  return (k, n = 1) => {
    const now = Date.now(); let e = m.get(k);
    if (!e || e.until <= now) {
      if (!e && m.size >= cap) {
        if (now - swept >= 10000) { swept = now; for (const [name, v] of m) if (v.until <= now) m.delete(name); }
        if (m.size >= cap) { k = REST; e = m.get(k); }
      }
      if (!e || e.until <= now) { e = { n: 0, until: now + windowMs }; m.set(k, e); }
    }
    e.n += n;
    return e.n > max;
  };
}
const LOOPBACK = ['127.0.0.1', 'localhost', '[::1]'];

/** opts: store (from open) · origin (public: exactly this page origin) or hosts (further names a local server is reached by, or a function)
 *  · ipOf(req) (public: the player's address as the hosting gateway gave it) · needAddr (public: refuse when there is none) · log(line).
 *  Allowances are per visitor address, per wider network and per guest. Two are shared by all visitors, and are set far above what a
 *  day of players needs: how much the whole store may grow in a day, and how many new guests a day may bring (LIMITS.perDay).
 *  Returns { handle, guestOf(req), attachAccount }. */
export function attach(target, opts) {
  const { store, origin = null, hosts = [], ipOf = (req) => req.socket.remoteAddress, needAddr = false, log = () => {} } = opts;
  const P = LIMITS.perAddress;
  const addrReq = meter(60000, P.requestsPerMinute), addrNew = meter(3600000, P.guestsPerHour), addrNewDay = meter(DAY, P.guestsPerDay);
  const size = store.limits || { bytes: LIMITS.bytes, guests: LIMITS.guests }, N = LIMITS.perNetwork, D = LIMITS.perDay;
  const growEach = Math.min(P.growPerDay, Math.floor(size.bytes * P.growShare));
  const addrRec = meter(3600000, P.recoverPerHour), addrBytes = meter(3600000, P.writeBytesPerHour), addrGrow = meter(DAY, growEach);
  const netNew = meter(3600000, P.guestsPerHour * N), netNewDay = meter(DAY, P.guestsPerDay * N), netGrow = meter(DAY, growEach * N);
  const allNew = meter(DAY, Math.floor(size.guests / (2 * LIMITS.emptyDays))), allGrow = meter(DAY, Math.floor(size.bytes * D.growShare)), freshGrow = meter(DAY, Math.floor(size.bytes * D.growShare / 2));
  let toldDay = 0; const used = (what) => { if (toldDay !== today()) { toldDay = today(); log('store: ' + what + ' for today is used up, the rest stays in the browsers until tomorrow'); } return true; };
  const writes = meter(3600000, LIMITS.writesPerHour), lastWrite = new Map();
  const head = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  const send = (res, code, body, cookie) => {
    const h = { ...head }; if (cookie !== undefined) h['Set-Cookie'] = cookie;
    res.writeHead(code, h); res.end(JSON.stringify(body));
  };
  const cookieOf = (key, maxAge = LIMITS.keepDays * 86400) => COOKIE + '=' + key + '; Path=/; Max-Age=' + maxAge + '; HttpOnly; Secure; SameSite=Lax';
  const keyOf = (req) => { const m = /(?:^|;\s*)__Host-aglitica=([A-Za-z0-9_-]{43})(?:;|$)/.exec(String(req.headers.cookie || '')); return m ? m[1] : null; };
  /** Only the game's own page: an exact Origin on every changing request, and never another site. */
  function ours(req, changing) {
    const from = req.headers.origin, site = req.headers['sec-fetch-site'];
    if (site && site !== 'same-origin') return false;
    if (!from) return !changing;
    if (origin) return from === origin;
    try { const u = new URL(from); return u.origin === from && u.host === String(req.headers.host).toLowerCase() && (LOOPBACK.includes(u.hostname) || (typeof hosts === 'function' ? hosts() : hosts).includes(u.hostname)); } catch { return false; }
  }
  async function body(req) {
    if (!/^application\/json(;|$)/.test(String(req.headers['content-type'] || '').toLowerCase())) return { code: 415 };
    if (Number(req.headers['content-length']) > LIMITS.body) return { code: 413 };
    const parts = []; let n = 0;
    for await (const c of req) { n += c.length; if (n > LIMITS.body) return { code: 413 }; parts.push(c); }
    let v; try { v = JSON.parse(Buffer.concat(parts, n).toString('utf8')); } catch { return { code: 400 }; }
    const why = shapeProblem(v); if (why) return { code: 422, why };
    return plain(v) ? { v, n } : { code: 400 };
  }
  const statusOf = (g) => {
    const versions = store.status(g.id);
    return { on: true, guest: true, rev: versions.length ? versions[0].rev : 0, at: versions.length ? versions[0].at : 0, versions, recovery: g.recovery, full: store.full(), keepDays: LIMITS.keepDays };
  };
  const SLOW = { error: 'Too many requests. Your journey is safe in this browser.' };

  async function route(req, res, at) {
    const get = req.method === 'GET', changing = !get;
    if (!ours(req, changing)) { req.resume(); return send(res, 403, { error: 'Open the game from this server.' }); }
    const addr = addrKey(ipOf(req));
    if (!addr && needAddr) { req.resume(); return send(res, 400, { error: 'No visitor address.' }); }
    const who = addr || 'local', net = netKey(addr);
    if (addrReq(who)) { req.resume(); return send(res, 429, SLOW); }
    const player = opts.accountOf?.(req);
    // A tab may still be saving while another tab switches accounts.
    const owner = req.headers['x-journey-owner'];
    // A signed-in save must identify its owner even when an older tab omits the header.
    if ((owner !== undefined || (player && req.method === 'PUT' && at === '/save')) && owner !== (player ? store.journeyOwner(player) : 'guest')) {
      req.resume(); return send(res, 409, { error: 'Journey changed. Open it again.' });
    }
    const key = keyOf(req), g = player ? store.account(player) : store.guest(key), refresh = g && g.refresh ? cookieOf(key) : undefined;

    if (get && at === '/save/status') return send(res, 200, g ? statusOf(g) : { on: true, guest: false, full: store.full(true), keepDays: LIMITS.keepDays }, refresh);
    if (get && at === '/save') {
      if (!g) return send(res, 404, { none: true });
      const raw = new URL(req.url, 'http://x').searchParams.get('rev'), rev = raw === null ? 0 : /^[1-9][0-9]{0,8}$/.test(raw) ? Number(raw) : -1;
      if (rev < 0) return send(res, 400, { error: 'Not a revision.' });
      const v = store.read(g.id, rev);
      if (!v) return send(res, 404, { none: true });
      res.writeHead(200, head);
      return res.end('{"rev":' + v.rev + ',"at":' + v.at + ',"body":' + v.body + '}');      // body was checked and written by JSON.stringify before it was stored
    }
    const known = { POST: ['/save/start', '/save/recovery', '/save/recover', '/save/forget'], PUT: ['/save'] };
    if (!(known[req.method] || []).includes(at)) { req.resume(); return send(res, 404, { error: 'Not found.' }); }
    if (player && (!g || !['/save', '/save/start'].includes(at))) {
      req.resume(); return send(res, 409, { error: 'Choose the account journey first.' });
    }
    const b = await body(req);
    if (player !== opts.accountOf?.(req) || (player && (store.account(player)?.id !== g.id ||
        (owner !== undefined && store.journeyOwner(player) !== owner))) || (!player && g && store.guest(key)?.id !== g.id))
      return send(res, 409, { error: 'Journey changed. Open it again.' });
    if (b.code) { res.setHeader('Connection', 'close'); return send(res, b.code, { error: b.code === 413 ? 'Too large.' : b.code === 415 ? 'Send JSON.' : 'Not a message.' + (b.why ? ' (' + b.why + ')' : '') }); }

    if (at === '/save/start') {
      if (g) return send(res, 200, statusOf(g), refresh);
      if (addrNew(who) || addrNewDay(who) || (net && (netNew(net) || netNewDay(net)))) return send(res, 429, { error: 'Too many new journeys from here. This one is kept in this browser.' });
      if (allNew('all') && used('the room for new journeys')) return send(res, 429, { error: 'Too many new journeys today. This one is kept in this browser.' });
      const made = store.create();
      if (made === 'full') return send(res, 507, { full: true });
      return send(res, 200, { on: true, guest: true, rev: 0, at: 0, versions: [], recovery: false, full: false, keepDays: LIMITS.keepDays }, cookieOf(made.key));
    }
    if (at === '/save/recover') {
      if (addrRec(who)) return send(res, 429, { error: 'Too many tries. Wait an hour and try again.' });
      if (typeof b.v.code !== 'string' || b.v.code.length > 64) return send(res, 400, { error: 'Not a code.' });
      const r = store.recover(b.v.code);
      if (r === 'full') return send(res, 507, { full: true });
      if (!r) return send(res, 404, { error: 'That code does not open a journey.' });
      log('store: a journey continued on another browser');
      return send(res, 200, statusOf({ id: r.id, recovery: true }), cookieOf(r.key));
    }
    if (!g) return send(res, 404, { none: true });
    if (at === '/save/recovery') return send(res, 200, { code: store.newRecovery(g.id) }, refresh);
    if (at === '/save/forget') { store.forget(g.id); lastWrite.delete(g.id); return send(res, 200, { ok: true }, cookieOf('', 0)); }
    // PUT /save
    const base = b.v.base;
    if (!Number.isInteger(base) || base < 0 || base > 1e9) return send(res, 400, { error: 'Not a revision.' });
    if (Date.now() - (lastWrite.get(g.id) || 0) < LIMITS.writeGapMs || writes(g.id) || addrBytes(who, b.n)) return send(res, 429, { error: 'Saving too often.', retry: true });
    const c = checkJourney(b.v.body);
    if (c.why) return send(res, 422, { error: 'Not a journey this game can keep (' + c.why + ').' });
    const grow = store.grows(g.id, Buffer.byteLength(c.text));
    if (grow > 0 && (addrGrow(who, grow) || (net && netGrow(net, grow)))) return send(res, 429, { error: 'Too much was kept from here today. Your journey is safe in this browser.', retry: true });
    // a journey that has been here for days is never held back by a rush of new ones: those have only half of the day between them
    if (grow > 0 && ((g.days < D.settledDays && freshGrow('all', grow)) || allGrow('all', grow)) && used('the room to grow')) return send(res, 429, { error: 'Too much was kept on the server today. Your journey is safe in this browser.', retry: true });
    const w = store.write(g.id, base, c.text);
    if (w === 'full') return send(res, 507, { full: true });
    if (w.conflict) return send(res, 409, { conflict: true, rev: w.rev, at: w.at });
    lastWrite.set(g.id, Date.now()); if (lastWrite.size > 100000) lastWrite.clear();
    return send(res, 200, { rev: w.rev, at: w.at }, refresh);
  }

  /** Answers /save requests and returns true; anything else is left alone. */
  function handle(req, res) {
    const at = String(req.url).split('?', 1)[0];
    if (req.method==='GET' && at.startsWith('/floor-plans/')){
      const match=/^\/floor-plans\/([a-z0-9-]{1,80})\/([0-9]{1,9})$/.exec(at);
      const maps=match?store.floorPlans(match[1],Number(match[2])):[];
      res.writeHead(maps.length?200:404,{'Content-Type':'application/json','Cache-Control':'no-store'});
      res.end(JSON.stringify(maps));
      return true;
    }
    if (at !== '/save' && !at.startsWith('/save/')) return false;
    route(req, res, at).catch(() => { if (!res.headersSent) send(res, 500, { error: 'Not saved on the server. Your journey is safe in this browser.' }); else res.destroy(); });
    return true;
  }
  if (target instanceof http.Server) {
    const before = target.listeners('request'); target.removeAllListeners('request');
    target.on('request', (req, res) => { if (!handle(req, res)) for (const f of before) f.call(target, req, res); });
    target.on('close', () => store.close());
  }
  /** For a later sign-in: the guest this request's cookie belongs to, or null. */
  const guestOf = (req) => { const g = store.guest(keyOf(req)); return g ? g.id : null; };
  useVillages(store.villages, (req) => { const player = opts.accountOf?.(req); return player ? store.account(player)?.id ?? null : guestOf(req); });
  return { handle, guestOf, attachAccount: (id, accountId) => store.attachAccount(id, accountId) };
}
