// Aglit World server: village.mjs
// Villages that players found and build together on unclaimed land (rules: src/village/rules.js, kept by: village-store.mjs). Each channel has its
// own villages. Private rooms have none. Loaded by rooms.mjs.
//
// Client says:  vil {a, ...}
//   found {x, z, n}         plant a banner here and name the village n        name {i, n}    rename (founder)
//   site {i, k, x, z, w}    start project k at x, z looking along w           rule {i, v}    who may place: all, chosen, me (founder)
//   drop {i, n}             take project n away                               trust {i, p}   choose player p; {i, j} no longer choose number j (founder)
//   give {i, n, m, q}       q of material m for project n                     leave {i}      step down as founder
//   mend {i, n}             mend what a raid hurt                             take {i, n}    today's gift from building n
// Server says:  vil {a, ...}
//   all {l}  one {v}  gone {i}      villages as this player sees them (view below)
//   new {i}  gave {i, n, m, q}  gift {i, n, l}      numbered like every reward (room.pay): only now does the game take or add the materials
//   built {i, n, p}  mended {i, n, p}  raid {i, on, x, z, s} | {i, on: 0, won, n}      no {why}
// The materials themselves are in each player's own save, as everywhere in the game, so the server cannot count them. It limits how much
// one player can give in an hour, and nothing a village hands out is worth more than what an hour of gathering brings.
import { cleanText } from '../src/net/protocol.js';
import { CAMPS } from '../src/data.js';
import { heightAt } from '../src/core.js';
import { FOUND, MAY, PROJECTS, VIL, done, mendCost, missing, onDeck, placeProblem, siteProblem } from '../src/village/rules.js';
import { piecesNear } from '../src/raise/rules.js';
import { enemyDef, isInt, isNum } from './rules.mjs';
import { safeName, addressKey } from './worlds.mjs';
import { netKey } from './addr.mjs';
import { screen } from './talk.mjs';
import { villages } from './village-store.mjs';

const DAY = 86400000, HOUR = 3600000, today = () => Math.floor(Date.now() / DAY);
const flat = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz), round = (v) => Math.round(v * 100) / 100;
const fit = (p) => p.here && !p.dead && !p.away;
const fold = (n) => n.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** A village name as it may be shown to everybody, or '' when it may not. */
export function villageName(raw) {
  const n = cleanText(raw, 60), len = Array.from(n).length;
  if (len < VIL.NAME[0] || len > VIL.NAME[1] || safeName(n) !== n || (n.match(/\p{L}/gu) || []).length < 3) return '';
  const s = screen(n);
  return s.text === n ? n : '';
}

// ---- the villages of one server --------------------------------------------------------------------------------------------------------
const realms = new WeakMap(), limits = new WeakMap();
// Only live rooms retain a realm. Founding and donation limits span channels and reconnects.
function realm(hub, room = hub.channels?.get(1)) {
  if (!room?.world) return null;
  const db = hub.opts.channelStore || villages(); if (!db) return null;
  let r = realms.get(room);
  if (r && r.db === db) return r;
  if (!limits.has(hub)) limits.set(hub, { gives: new Map(), founds: new Map() });
  r = { room, db, list: new Map(), ...limits.get(hub), raids: new Map(), at: 0, names: null, namesAt: 0 };
  realms.set(room, r);
  for (const row of db.all(room.scope)) {
    try {
      const v = JSON.parse(row.body); v.id = row.id; v.seen = row.seen; r.list.set(v.id, v);
    } catch { /* a row nobody can read is left alone */ }
  }
  tidy(r);
  return r;
}
const keep = (r, v) => { const { id, seen, ...body } = v; r.db.put(id, seen, JSON.stringify(body)); };
const names = (r) => { const now = Date.now(); if (!r.names || now - r.namesAt > 5000) { r.names = r.db.names(); r.namesAt = now; } return r.names; };
/** Land nobody came to for a long time is free again; a founder who is gone is followed by somebody they chose, else the village is everybody's. */
function tidy(r) {
  r.names = null; const known = names(r), out = [];
  for (const v of r.list.values()) {
    if (today() - v.seen > VIL.EMPTY_DAYS) { r.db.drop(v.id); r.list.delete(v.id); out.push(v.id); continue; }
    if (v.owner && !known.has(v.owner)) { heir(r, v); keep(r, v); }
  }
  for (const [tag, g] of r.gives) if (g.until < Date.now()) r.gives.delete(tag);
  return out;
}
function heir(r, v) { const known = names(r); v.trust = v.trust.filter((t) => t !== v.owner && known.has(t)); v.owner = v.trust.shift() || ''; if (!v.owner) v.may = 'all'; }

/** One address founds one village a day, its wider network (addr.mjs netKey) three: the world has room for few, and a new guest is
 *  quickly made. Held in memory only. This computer itself is everybody behind a local proxy, and is not counted. */
const FOUND_MS = DAY, FOUND_NET = 3;
function founded(r, ip, count) {
  const now = Date.now(), a = !ip || ip === '?' || ip === '127.0.0.1' || ip === '::1' || ip.startsWith('::ffff:127.') ? '' : addressKey(ip), net = netKey(a);
  for (const [k, l] of r.founds) { const live = l.filter((t) => t > now); if (live.length) r.founds.set(k, live); else r.founds.delete(k); }
  if (!a) return false;
  if (count) { for (const k of [a, net]) if (k) r.founds.set(k, [...(r.founds.get(k) || []), now + FOUND_MS]); return true; }
  return (r.founds.get(a) || []).length >= 1 || (!!net && (r.founds.get(net) || []).length >= FOUND_NET);
}
const tagOf = (r, p) => { const id = p.link && p.link.who ? p.link.who() : null; return id === null ? null : r.db.tag(id); };
const joinAs = (r, p) => { const id = p.link && p.link.who ? p.link.who() : null; if (id === null) return null; const t = r.db.join(id, p.name); r.names = null; return t; };
const mayPlace = (v, tag) => v.may === 'all' || (!!tag && (v.owner === tag || (v.may === 'chosen' && v.trust.includes(tag))));

/** One village as one player sees it. People are names here, never tags. */
function view(r, v, tag) {
  const known = names(r), mine = !!tag && v.owner === tag, day = today();
  const o = { i: v.id, n: v.name, x: v.x, z: v.z, at: v.at, by: known.get(v.owner) || '', may: v.may, me: mine ? 1 : 0, ok: mayPlace(v, tag) ? 1 : 0, b: v.b.map((b) => {
    const e = { n: b.n, k: b.k, x: b.x, z: b.z, w: b.w, got: b.got, by: Object.entries(b.by).map(([t, n]) => [known.get(t) || '', n]).sort((a, c) => c[1] - a[1]).slice(0, 6) };
    if (b.done) e.done = 1; if (b.hurt) e.hurt = 1; if (tag && b.took && b.took[tag] === day) e.took = 1;
    return e;
  }) };
  if (mine) o.trust = v.trust.map((t) => known.get(t) || '');
  return o;
}
function share(hub, r, v) {
  keep(r, v);
  for (const p of r.room.present()) r.room.tell(p, { t: 'vil', a: 'one', v: view(r, v, tagOf(r, p)) });
}
function castAll(r, m) { r.room.cast({ t: 'vil', ...m }); }
function drop(hub, r, v) { r.db.drop(v.id); r.list.delete(v.id); r.raids.delete(v.id); castAll(r, { a: 'gone', i: v.id }); }

// ---- what players ask for ----------------------------------------------------------------------------------------------------------------
const WHY = {
  slow: 'Slow down a little.', world: 'Villages stand in the shared world.', store: 'This server cannot keep villages.', who: 'Your journey is not on the server yet. Try again in a moment.',
  far: 'Come closer first.', name: 'Pick another name: 3 to 24 letters, nothing rude and no addresses.', taken: 'Another village has this name.', one: 'You already have a village.', soon: 'A village was founded from this place today. Found yours tomorrow.', full: 'The world has no room for more villages.',
  founder: 'Only the founder can do that.', may: 'The founder decides who builds here.', busy: 'Finish a project first: four wait for materials.', enough: 'You gave a lot. Come back in an hour.', took: 'You had today\'s gift. Come back tomorrow.',
  pieces: 'Walls or floors stand there already.', gone: 'That is not there any more.', given: 'Others already gave for this. Only the founder can take it away.', chosen: 'You cannot choose more people.', nobody: 'They cannot be chosen yet.',
};
class Refused extends Error {}
const no = (why) => { throw new Refused(WHY[why] || why); };

function bucket(p, now) { const b = p.vilB || (p.vilB = { n: 10, at: now }); b.n = Math.min(10, b.n + (now - b.at) / 1000 * 2); b.at = now; if (b.n < 1) return false; b.n--; return true; }
/** The village and building a message is about, with the player close enough to work there. */
function at(r, p, m, { building = true, near = VIL.HELP } = {}) {
  const v = r.list.get(m.i); if (!v) no('gone');
  const b = building ? v.b.find((q) => q.n === m.n) : null; if (building && !b) no('gone');
  const d = Math.min(flat(p.x, p.z, v.x, v.z), b && !PROJECTS[b.k].auto ? flat(p.x, p.z, b.x, b.z) : 1e9);
  if (near && (!fit(p) || d > near)) no('far');
  return { v, b };
}
const own = (r, p, m) => { const { v } = at(r, p, m, { building: false, near: 0 }), tag = tagOf(r, p); if (!tag || v.owner !== tag) no('founder'); return { v, tag }; };
/** How much of n this player may still give in this hour; counts it. */
function allow(r, tag, n) {
  const now = Date.now(); let g = r.gives.get(tag);
  if (!g || g.until < now) r.gives.set(tag, g = { n: 0, until: now + HOUR });
  const k = Math.min(n, VIL.GIVES_HOUR - g.n); if (k <= 0) no('enough');
  g.n += k; return k;
}
function thank(b, tag, n) {
  b.by[tag] = (b.by[tag] || 0) + n;
  const l = Object.entries(b.by); if (l.length > 60) { l.sort((a, c) => c[1] - a[1]); b.by = Object.fromEntries(l.slice(0, 60)); }
}

const shape = {                                              // what a message must look like; anything else is no honest client
  found: (m) => isNum(m.x, -4096, 4096) && isNum(m.z, -4096, 4096) && typeof m.n === 'string' && m.n.length <= 200,
  site: (m) => typeof m.k === 'string' && Object.hasOwn(PROJECTS, m.k) && isNum(m.x, -4096, 4096) && isNum(m.z, -4096, 4096) && isNum(m.w, -7, 7),
  drop: (m) => isInt(m.n, 1, 1e6), mend: (m) => isInt(m.n, 1, 1e6), take: (m) => isInt(m.n, 1, 1e6),
  give: (m) => isInt(m.n, 1, 1e6) && typeof m.m === 'string' && m.m.length <= 40 && isInt(m.q, 1, 999),
  name: (m) => typeof m.n === 'string' && m.n.length <= 200, rule: (m) => typeof m.v === 'string' && Object.hasOwn(MAY, m.v),
  trust: (m) => (m.p === undefined ? isInt(m.j, 0, 99) : isInt(m.p, 0, 63)), leave: () => true,
};
const DO = {
  found({ r, p, m, hub, room }) {
    if (!fit(p) || flat(p.x, p.z, m.x, m.z) > 14) no('far');
    const x = round(m.x), z = round(m.z), name = villageName(m.n); if (!name) no('name');
    if (r.list.size >= VIL.PER_WORLD || r.db.full()) no('full');
    if ([...r.list.values()].some((v) => fold(v.name) === fold(name))) no('taken');
    const why = placeProblem(x, z, [...r.list.values()]); if (why) no(why);
    const mineNow = tagOf(r, p); if (mineNow && [...r.list.values()].filter((v) => v.owner === mineNow).length >= VIL.PER_PLAYER) no('one');
    if (founded(r, p.ip)) no('soon');
    const tag = joinAs(r, p); if (!tag) no('who');
    founded(r, p.ip, true);
    const v = { name, x, z, at: Date.now(), owner: tag, may: 'all', trust: [], next: 1, raid: 0, b: [] };
    v.id = r.db.add(today(), JSON.stringify(v), room.scope); v.seen = today(); r.list.set(v.id, v);
    share(hub, r, v); room.pay(p, { t: 'vil', a: 'new', i: v.id, l: FOUND });
  },
  site({ r, p, m, hub }) {
    const { v } = at(r, p, m, { building: false, near: PROJECTS[m.k].shore ? VIL.SHORE + 10 : VIL.HELP }); if (!mayPlace(v, tagOf(r, p))) no('may');
    if (v.b.filter((b) => !b.done).length >= VIL.OPEN) no('busy');
    const q = PROJECTS[m.k], x = q.auto ? v.x : round(m.x), z = q.auto ? v.z : round(m.z), w = q.auto ? 0 : round(m.w);
    const why = siteProblem(v, m.k, x, z, w); if (why) no(why);
    if (!q.auto && piecesNear(v.rs || [], x, z, q.r)) no('pieces');
    v.b.push({ n: v.next++, k: m.k, x, z, w, got: {}, by: {}, done: 0, hurt: 0 }); share(hub, r, v);
  },
  drop({ r, p, m, hub }) {
    const { v, b } = at(r, p, m), tag = tagOf(r, p), mine = !!tag && v.owner === tag;
    if (!mine && (b.done || !mayPlace(v, tag))) no(b.done ? 'founder' : 'may');
    if (!mine && Object.keys(b.by).some((t) => t !== tag)) no('given');
    v.b.splice(v.b.indexOf(b), 1); share(hub, r, v);
  },
  give({ r, p, m, hub, room }) {
    const { v, b } = at(r, p, m), left = b.done ? null : missing(b).find(([id]) => id === m.m); if (!left) no('gone');
    const tag = joinAs(r, p); if (!tag) no('who');
    const q = allow(r, tag, Math.min(m.q, left[1])); b.got[m.m] = (b.got[m.m] || 0) + q; thank(b, tag, q);
    const whole = !missing(b).length; if (whole) { b.done = Date.now(); if (done(v).length === VIL.RAID_AFTER) v.raid = Date.now(); }
    v.seen = today(); share(hub, r, v);
    room.pay(p, { t: 'vil', a: 'gave', i: v.id, n: b.n, m: m.m, q });
    if (whole) castAll(r, { a: 'built', i: v.id, n: b.n, p: p.slot, s: room.code });
  },
  mend({ r, p, m, hub, room }) {
    const { v, b } = at(r, p, m); if (!b.hurt) no('gone');
    const tag = joinAs(r, p); if (!tag) no('who');
    const [id, q] = mendCost(b.k); b.hurt = 0; thank(b, tag, q); share(hub, r, v);
    room.pay(p, { t: 'vil', a: 'gave', i: v.id, n: b.n, m: id, q, mend: 1 });
  },
  take({ r, p, m, hub, room }) {
    const { v, b } = at(r, p, m, { near: 0 }), gift = PROJECTS[b.k].gift; if (!gift || !b.done || b.hurt) no('gone');
    if (!fit(p) || flat(p.x, p.z, b.x, b.z) > VIL.REACH + 3) no('far');
    const tag = joinAs(r, p); if (!tag) no('who');
    const day = today(); if (b.took && b.took[tag] === day) no('took');
    b.took = Object.fromEntries(Object.entries(b.took || {}).filter(([, d]) => d === day).slice(-400)); b.took[tag] = day;
    keep(r, v); room.tell(p, { t: 'vil', a: 'one', v: view(r, v, tag) }); room.pay(p, { t: 'vil', a: 'gift', i: v.id, n: b.n, l: gift });
  },
  name({ r, p, m, hub }) {
    const { v } = own(r, p, m), name = villageName(m.n); if (!name) no('name');
    if ([...r.list.values()].some((q) => q !== v && fold(q.name) === fold(name))) no('taken');
    v.name = name; share(hub, r, v);
  },
  rule({ r, p, m, hub }) { const { v } = own(r, p, m); v.may = m.v; share(hub, r, v); },
  trust({ r, p, m, hub, room }) {
    const { v, tag } = own(r, p, m);
    if (m.p === undefined) { if (m.j >= v.trust.length) no('gone'); v.trust.splice(m.j, 1); return share(hub, r, v); }
    if (v.trust.length >= VIL.CHOSEN) no('chosen');
    const q = room.players[m.p], t = q && q.here ? joinAs(r, q) : null; if (!t) no('nobody');
    if (t !== tag && !v.trust.includes(t)) v.trust.push(t);
    return share(hub, r, v);
  },
  /** What others helped to build stays: somebody chosen follows, else it is everybody's. A bare banner goes. */
  leave({ r, p, m, hub }) { const { v } = own(r, p, m); if (!v.b.some((b) => Object.keys(b.by).length)) return drop(hub, r, v); heir(r, v); return share(hub, r, v); },
};

export function addVillages(SAY) {
  SAY.vil = (link, p, room, m, now) => {
    if (typeof m.a !== 'string' || !Object.hasOwn(DO, m.a) || (m.a !== 'found' && !isInt(m.i, 1, 2 ** 40)) || !shape[m.a](m)) return link.trouble(10, 'village');
    const say = (text) => link.send({ t: 'vil', a: 'no', of: m.a, m: text, ...(text === WHY.who ? { who: 1 } : {}) });
    if (!bucket(p, now)) { link.trouble(1, 'village rate'); return say(WHY.slow); }
    if (!room.world) return say(WHY.world);
    const r = realm(link.hub, room); if (!r) return say(WHY.store);
    try { DO[m.a]({ r, p, m, room, hub: link.hub }); } catch (err) { if (!(err instanceof Refused)) throw err; say(err.message); }
    return undefined;
  };
}
/** Right after 'welcome': every village, and the raid that is going on. */
export function villageWelcome(room, p) {
  if (!room.world || !p.link) return;
  const r = realm(p.link.hub, room); if (!r) return;
  if (!room.vilDeck) { room.vilDeck = true; (room.decks ||= []).push((x, z) => { for (const v of r.list.values()) for (const b of v.b) if (b.k === 'landing' && b.done && onDeck(b, x, z, 0.6)) return true; return false; }); }   // planks carry (src/sea/referee.js)
  const tag = tagOf(r, p);
  room.tell(p, { t: 'vil', a: 'all', l: [...r.list.values()].map((v) => view(r, v, tag)) });
  for (const [i, q] of r.raids) if (q.room === room) room.tell(p, { t: 'vil', a: 'raid', i, on: 1, x: q.x, z: q.z, s: Math.max(1, Math.round((q.until - Date.now()) / 1000)) });
}

// ---- monsters test the walls -------------------------------------------------------------------------------------------------------------
const near = (room, v, d) => [...room.present()].filter((p) => fit(p) && flat(p.x, p.z, v.x, v.z) <= d);
/** Monsters of the closest camp come to one of the gates. */
export function startRaid(hub, r, room, v) {
  const camp = CAMPS.reduce((a, c) => (flat(c.x, c.z, v.x, v.z) < flat(a.x, a.z, v.x, v.z) ? c : a)), all = camp.spawns.map((s) => enemyDef(s.def)).filter((d) => d && d.ai !== 'lurker');
  const people = near(room, v, VIL.HELP).length, plain = all.filter((d) => d.ai !== 'elite'), defs = plain.length ? plain : all, chief = people > 1 && all.find((d) => d.ai === 'elite');   // one strong foe, and only against friends
  const gates = [0, 1, 2, 3].map((k) => [v.x + Math.sin(k * Math.PI / 2) * (VIL.R + 5), v.z + Math.cos(k * Math.PI / 2) * (VIL.R + 5)]).filter(([x, z]) => heightAt(x, z) > 0.6);
  v.raid = Date.now(); keep(r, v);
  if (!defs.length || !gates.length) return null;
  const [x, z] = gates[Math.floor(Math.random() * gates.length)], walled = v.b.some((b) => b.k === 'wall' && b.done && !b.hurt), n = plain.length ? Math.max(2, Math.min(6, 2 + people) - (walled ? 1 : 0)) : 1;
  const g = room.addGroup('vil:' + v.id, 'vil', x, z, { reach: 12 }), foes = [];
  for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, e = room.spawn(g, (k === 0 && chief) || defs[k % defs.length], camp.level, x + Math.sin(a) * 2.4, z + Math.cos(a) * 2.4, { placed: true, n: k }); if (e) foes.push(e); }
  const q = { room, g, foes, x: round(x), z: round(z), until: Date.now() + VIL.RAID_MS, walled };
  r.raids.set(v.id, q); room.cast({ t: 'vil', a: 'raid', i: v.id, on: 1, x: q.x, z: q.z, s: Math.round(VIL.RAID_MS / 1000) });
  return q;
}
function endRaid(hub, r, v, q) {
  const { room, g } = q, won = q.foes.every((e) => e.hp <= 0), open = hub.rooms.get(room.code) === room; r.raids.delete(v.id);
  if (room.groups.get(g.id) === g) room.dropGroup(g);
  if (!open) return;
  if (won) { room.cast({ t: 'vil', a: 'raid', i: v.id, on: 0, won: 1 }); for (const p of g.credit) if (!p.gone) room.pay(p, { t: 'vil', a: 'gift', i: v.id, l: [['gleam_dust', 1]], raid: 1 }); return; }
  // nobody was there to fight, or the wall held: no harm
  const stand = near(room, v, 150).length > 0 && !(q.walled && Math.random() < 0.6), l = stand ? v.b.filter((b) => b.done && !b.hurt && !PROJECTS[b.k].auto) : [], b = l[Math.floor(Math.random() * l.length)];
  if (b) { b.hurt = 1; share(hub, r, v); }
  room.cast({ t: 'vil', a: 'raid', i: v.id, on: 0, won: 0, ...(b ? { n: b.n } : {}) });
}
export function villageTick(room, now) {
  if (now - (room.vilAt || 0) < 1500) return;
  room.vilAt = now;
  const [first] = room.present(), hub = first && first.link.hub; if (!hub) return;      // nobody is here: nothing happens
  const r = realm(hub, room); if (!r) return;
  const wall = Date.now();
  if (wall - r.at > HOUR) { r.at = wall; for (const i of tidy(r)) castAll(r, { a: 'gone', i }); }
  for (const v of r.list.values()) {
    const q = r.raids.get(v.id);
    if (q) { if (q.room === room && (room.groups.get(q.g.id) !== q.g || wall > q.until)) endRaid(hub, r, v, q); else if (hub.rooms.get(q.room.code) !== q.room) r.raids.delete(v.id); continue; }
    if (!near(room, v, VIL.HELP).length) continue;
    if (v.seen !== today()) { v.seen = today(); keep(r, v); }
    if (done(v).length < VIL.RAID_AFTER) continue;
    if (!v.raid) { v.raid = wall; keep(r, v); }                    // time to settle in before the first one
    const gap = VIL.RAID_GAP_MS * (v.b.some((b) => b.k === 'wall' && b.done && !b.hurt) ? 2.5 : 1);
    if (wall - v.raid > gap && Math.random() < 0.02) startRaid(hub, r, room, v);
  }
}
// ---- for building with pieces inside a village (server/raise.mjs) ------------------------------------------------------------------------
/** The village whose land (x, z) is on, or null. */
export function villageAt(hub, x, z, room) { const r = realm(hub, room); if (r) for (const v of r.list.values()) if (flat(x, z, v.x, v.z) <= VIL.R) return v; return null; }
/** May player p change things in village v? */
export function mayBuildIn(hub, v, p, room) { const r = realm(hub, room); return !!r && r.list.get(v.id) === v && mayPlace(v, tagOf(r, p)); }
export const RAISED = 400;
/** The pieces kept with village v, as short rows of plain numbers. With rows: keeps those instead and answers whether they were taken. */
export function villageRaised(hub, v, rows, room) {
  if (rows === undefined) return v.rs || [];
  const r = realm(hub, room); if (!r || r.list.get(v.id) !== v || r.db.full()) return false;
  if (!Array.isArray(rows) || rows.length > RAISED || !rows.every((q) => Array.isArray(q) && q.length <= 12 && q.every((n) => Number.isFinite(n)))) return false;
  if (rows.length) v.rs = rows; else delete v.rs;
  keep(r, v); return true;
}
/** For server/villagecheck.mjs. */
export const villageTest = { realm, startRaid, view };
