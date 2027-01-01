import { validPlayerName } from '#game/net/playerHandle.js';
import { atWaypoint } from '#game/worlds/dwamptopia/equipment/loadout.js';
import { installEdits, editsWelcome } from './edits.mjs';
// World server — rooms.mjs
// Rooms, seats, monsters and every rule about who may say what. Transport-free: it talks to Peer objects (ws.mjs) and
// is driven by one timer. PROTOCOL.md describes the messages; rules.mjs holds the limits, taken from the game's data.
import { createHash, randomBytes, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { WOLF_COURT } from '#game/worlds/dwamptopia/geography/lands/lands.js';
import { heightAt, makeRng } from '#game/core.js';
import { PROTOCOL, NET, CODE_ALPHABET, HEROES_NET, ELEMENTS_NET, HIT_KINDS, REACTIONS_NET, ACTION_KINDS, ENEMY_STATES, PLAYER_STATES, EMOTES,
  HIT, PF, LIFT_TIME, EF, NO_TARGET, decodeState, encodeSnapshot, cleanText, cleanCode } from '#game/net/protocol.js';
import { C, data, enemyDef, enemyStats, CHAIN_MAX, MOVE, HIT_RATE, POISE_MAX, own, isInt, isNum, readProfile, hitCap, statusCap, enemySpeed, summonOf } from './rules.mjs';
import { PUBLIC_CHANNELS, readChannel, atWorldLimit, reportsEnough, foldName, freeBase } from './worlds.mjs';
import { netKey } from './addr.mjs';
import { PHRASES } from '#game/net/protocol.js';
import { mention } from '#game/net/mention.js';
import { advance } from '#game/rendering/daylight/clock.js';
import { STRETCH, TURN } from '#game/rendering/daylight/blend.js';
import { addHunts, huntTick, huntUnseat, huntWelcome } from './hunts.mjs';
import { addPlay, playTick, playUnseat, playWelcome } from '#game/mechanics/play/referee.js';
import { addCarshiv, carshivWelcome } from '#game/worlds/dwamptopia/settlements/carshiv/relay.js';
import { addRide, rideCard } from '#game/mechanics/mount/relay.js';
import { isOpen } from '#game/worlds/dwamptopia/geography/lands/shape.js';
import { addShape, shapeCard } from '#game/worlds/dwamptopia/creatures/shapes/relay.js';
import { addCarry, carryTick, carryWelcome } from '#game/mechanics/carry/relay.js';
import { addWilds, petCard, wildTick, wildUnseat, wildWelcome } from './wilds.mjs';
import { addFit, fitCard } from '#game/characters/wardrobe/relay.js';
import { addGest, gestCard } from '#game/mechanics/gestures/relay.js';
import { addBikes, bikesWelcome } from '#game/worlds/dwamptopia/settlements/riders/relay.js';
import { addFoes, crownTaken, foesTick, foesUnseat } from '#game/worlds/dwamptopia/battles/worldboss/referee.js';
import { addHeals, healAct, healTick } from './heals.mjs';
import { addHealer } from './healer.mjs';
import { addCraft, gearBlow } from '#game/worlds/dwamptopia/equipment/craft/referee.js';
import { addDuel, duelAct, duelCard, duelTick, endBout, settle } from './duel.mjs';
import { addParry, counterRoom } from './parry.mjs';
import { addInvent, inventTick, inventUnseat, inventWelcome } from '#game/worlds/dwamptopia/equipment/invent/referee.js';
import { addHours, hoursTick, hoursUnseat, hoursWelcome } from './hours.mjs';
import { addTraps, trapTick, trapUnseat, trapWelcome } from '#game/worlds/dwamptopia/creatures/trapping/referee.js';
import '#game/worlds/dwamptopia/creatures/trapping/animals.js';
import { addTown, townTick, townUnseat, townWelcome } from '#game/worlds/dwamptopia/settlements/townlife/referee.js';
import { addRaise, raiseAct, raiseFoe, raiseTick, raiseUnseat, raiseWelcome } from './raise.mjs';
import { addWood, woodTick, woodWelcome } from './wood.mjs';
import { addKevins, kevinTick, kevinUnseat, kevinWelcome } from './kevins.mjs';
import { addStrays, strayTick, strayUnseat, strayWelcome } from './strays.mjs';
import { addSea, seaStep, seaTick, seaUnseat, seaWelcome } from '#game/worlds/dwamptopia/geography/sailing/referee.js';
import { wallStep } from '#game/mechanics/climb/referee.js';                      // over walls, never through them
import { villageStep } from './walls.mjs';
import { pushFor } from './push.mjs';
import { addVillages, villageTick, villageWelcome } from './village.mjs';
import { addBuild, buildWelcome, buildUnseat, buildScope, buildKeep } from './build.mjs';
import { addVisits, visitSnap, visitUnseat, housemates } from './visits.mjs';
import { ROOM_TALK, ADDR_TALK, SAME_MS, screen, print, nearby, Mutes } from './talk.mjs';

const isLoopback = (ip) => ip === '::1' || ip.startsWith('127.') || ip.startsWith('::ffff:127.');
const { CAMPS, BOSSES, BIOMES, WEATHER, WORLD, WAYPOINTS, HERO_IDS } = data;
const CAMP_IDS = new Set(CAMPS.map((c) => c.id));
const ES = Object.fromEntries(ENEMY_STATES.map((s, i) => [s, i]));
const DEAD = PLAYER_STATES.indexOf('dead');
const TICK = 1000 / NET.TICK_HZ;
const COOP_HP = 0.5;               // each extra player near a monster when it appears adds this share of its HP
const ROOMLESS_MS = 2000;           // a connection this old that sits in no room makes way when the server is full
const SIM_SILENT = 1500;           // ms without a state message before someone else takes over its monsters
const CREDIT_MS = 90000;           // a blow counts as taking part this long
const EFFECT_REACH = 100;          // metres: fields, drones, reactions and burns outrun the hero who made them
const LAG_MS = 2000;               // how late a hit may arrive after the action that caused it
const HEAT_KICK = 60, HEAT_COOL = 0.5;   // trouble points: thrown out at, forgiven per second
const FLOOD = [60, 1500, 25];       // frames above the message rate: forgiven per second, how many at once, and what one that is not a position counts for
const STALL_MS = 1000, GRACE_MS = 2000;   // the server itself stood still this long: nobody is blamed for what arrives in one heap afterwards
const FIGHT_NEAR = 40, FIGHT_MS = 30000;  // who stands this close to a dying monster and is in the fight is rewarded without a hit of their own
const QUIET_MS = 25000;            // a camp somebody's story still needs comes back once nobody has been near it this long
const SILENT_MS = 60000, SILENT_AWAY_MS = 240000;   // no word about the hero: the seat is given up (browsers let a hidden tab speak once a minute at most)
const AWAY_MS = 900000;            // a hidden tab gives up its seat after this long, if somebody else wants it
const BAR_MS = 600000, SIM_BAN_MS = 60000, SAFE_REACH = 10;
const HOME_REGEN = 0.6;            // share of max HP per second while walking home (enemies.js goHome does the same)

import { deviceFor, temporaryNames } from './guest.mjs';
import { roleOf } from '#game/net/roles.js';
import { EarthGrid } from './earth-grid.mjs';
import { leaveParty, partyMessage } from './party.mjs';
class Bucket {
  constructor(rate, burst, now) { this.rate = rate / 1000; this.burst = burst; this.v = burst; this.t = now; }
  fill(now) { if (now > this.t) { if (this.v < this.burst) this.v = Math.min(this.burst, this.v + (now - this.t) * this.rate); this.t = now; } }
  /** Time that was lost to a dead line or a stalled server counts too, once, on top of the burst. */
  credit(ms) { if (ms > 0) this.v += Math.min(ms, NET.SEAT_HOLD_MS) * this.rate; }
  take(n, now) { this.fill(now); if (this.v < n) return false; this.v -= n; return true; }
}
const flat = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const round = (v) => Math.round(v * 100) / 100;
const HALF = WORLD.half - 2;
const inside = (x, z) => isNum(x, -1e5, 1e5) && isNum(z, -1e5, 1e5) && ((Math.abs(x) <= HALF && Math.abs(z) <= HALF) || isOpen(x, z, 2));   // the first island, or the open part of the wide world (src/earth)

// =============================================================================
// Players
// =============================================================================
class Player {
  constructor(slot, name, now) {
    this.chatId = randomBytes(12).toString('base64url');
    this.slot = slot; this.name = name; this.seat = randomBytes(16).toString('base64url');
    this.ticket = randomBytes(12).toString('base64url'); this.band = this.ticket;   // an invite carries the ticket; whoever comes with it shares the band
    this.reports = new Set();                              // seats of the people in a shared world who asked for this player to go
    this.link = null; this.lostAt = 0; this.gone = false;
    this.prof = null; this.open = new Set();
    this.x = WORLD.spawn.x; this.y = 0; this.z = WORLD.spawn.z; this.yaw = 0; this.speed = 0; this.state = 0; this.hero = 0; this.hp = 1; this.flags = 0;
    this.seq = 0; this.stateAt = -1e9; this.fixAt = -1e9; this.sat = this.satNow = this.movedAt = now; this.awayAt = 0; this.ip = '';
    this.safes = [];                                       // the last dry places it stood on, newest first
    this.paid = 0;                                         // number of its last reward; the ones it has not confirmed wait in owed
    this.need = new Set(); this.helped = new Set();        // camps its story still asks for; camps it was credited with here
    this.fouls = 0; this.foulT = now; this.simBan = 0;
    this.run = new Bucket(MOVE.run, MOVE.run * MOVE.hold + MOVE.burst, now);
    this.up = new Bucket(MOVE.up, MOVE.up * MOVE.hold + MOVE.upBurst, now);
    this.down = new Bucket(MOVE.down, MOVE.down * MOVE.hold + MOVE.downBurst, now);
    this.used = HERO_IDS.map(() => Object.create(null)); this.lastAct = -1e9; this.acts = new Bucket(5, 10, now);
    this.known = new Set(); this.sent = new Map(); this.fix = new Set(); this.owed = [];
    this.statusB = new Bucket(20, 48, now); this.partyB = new Bucket(0.4, 5, now); this.chatB = new Bucket(0.5, 5, now); this.near = new Set(); this.shush = new Set(); this.ears = false; this.emoteB = new Bucket(0.7, 3, now);
    this.tpB = new Bucket(1000 / NET.TELEPORT_MS, 1, now); this.callB = new Bucket(0.5, 3, now); this.profB = new Bucket(2, 8, now); this.pingB = new Bucket(2, 5, now); this.helpB = new Bucket(1, 4, now);
  }
  get here() { return this.link !== null; }
  get away() { return (this.flags & PF.AWAY) !== 0; }
  get dead() { return this.state === DEAD; }
  look() { return this.prof.heroes.map((h, i) => (h ? [i, h.level, h.weapon, h.type] : null)).filter(Boolean); }
  card() { return { p: this.slot, n: this.name, l: this.look(), h: this.hero, x: round(this.x), y: round(this.y), z: round(this.z), ...rideCard(this), ...shapeCard(this), ...petCard(this), ...fitCard(this), ...gestCard(this), ...(this.here ? {} : { idle: 1 }) }; }
}

// =============================================================================
// Rooms
// =============================================================================
class Room {
  constructor(code, pass, now, clock, sandbox, seats) {
    this.code = code; this.t0 = now; this.sandbox = sandbox;
    this.salt = randomBytes(16); this.pass = pass ? this.hash(pass) : null;
    this.players = new Array(seats).fill(null);
    this.groups = new Map(); this.byId = new Map(); this.nextId = 1; this.nextCall = 1;
    this.camps = new Map();            // camp id -> { clearedAt, dead: [slot index], lastKill }
    this.bossDay = new Map();          // boss id -> room day of its last defeat
    this.hours = clock.h; this.day = clock.d;
    this.rng = makeRng(randomInt(1, 2 ** 31)); this.weather = {};
    this.now = now; for (const b in BIOMES) { this.weather[b] = { id: 'clear', t: 0 }; this.turnWeather(b, this.rng()); this.weather[b].was = null; }
    this.ticks = 0; this.now = now;
    this.host = null;                  // who may send others away: the opener, then whoever sits here longest
    this.barred = new Map();           // address -> until when it is not let in again
    this.opener = '';                  // the address that opened it: counts against that address's rooms
    this.shut = false;                 // the one who looks after it lets nobody new in
    this.busyAt = now;                 // somebody last moved, spoke or fought here
    this.world = false;                // a shared world the server filled: strangers meet, nobody looks after it, words only between friends
  }
  hash(pass) { return createHash('sha256').update(this.salt).update(pass).digest(); }
  passOk(pass) { return !this.pass || timingSafeEqual(this.pass, this.hash(pass)); }
  time(now) { return Math.max(0, Math.round(now - this.t0)); }
  *seated() { for (const p of this.players) if (p) yield p; }
  *present() { for (const p of this.players) if (p && p.here) yield p; }

  // ---- sending -------------------------------------------------------------------------------------------------------
  tell(p, msg) { if (p.link) p.link.send(msg); }
  cast(msg, except = null) {
    const s=JSON.stringify(msg);
    if (this.grid) {
      // Presence and departures come only from the per-viewer roster.
      if (!except || msg.t==='idle') return;
      for (const p of except.visible.values()) if (this.grid.mutual(p,except)) p.link.raw(s);
      return;
    }
    for (const p of this.present()) if (p!==except) p.link.raw(s);
  }
  castGroup(g, msg, except = null) { const s = JSON.stringify(msg); for (const p of this.present()) if (p !== except && p.known.has(g.id)) p.link.raw(s); }

  env(now) {
    const w = {}, f = {}, at = this.time(now);                       // f: what it is changing from, and since when
    for (const b in this.weather) { const q = this.weather[b]; w[b] = q.id; if (q.was && at - q.since < TURN * 1000) f[b] = [q.was, q.since]; }
    return { t: 'env', h: Math.round(this.hours * 1e4) / 1e4, d: this.day, w, f, at };
  }
  turnWeather(b, part = 1) {
    const odds = BIOMES[b].weather;
    let r = this.rng() * Object.values(odds).reduce((a, v) => a + v, 0), id = 'clear';
    for (const k in odds) { r -= odds[k]; if (r <= 0) { id = Object.hasOwn(WEATHER, k) ? k : 'clear'; break; } }
    const was = this.weather[b].id;
    this.weather[b] = { id, t: Math.max(TURN + 20, this.rng.range(WEATHER[id].minDur, WEATHER[id].maxDur) * STRETCH * part), was: was === id ? null : was, since: this.time(this.now) };
    return was !== id;
  }

  // ---- seats ----------------------------------------------------------------------------------------------------------
  /** A free seat, or -1. A tab that has been hidden for a long time makes room for somebody who is here. */
  freeSlot(now) {
    const slot = this.players.indexOf(null);
    if (slot >= 0) return slot;
    const p = [...this.present()].filter((q) => q.away && q.awayAt && now - q.awayAt > AWAY_MS).sort((a, b) => a.awayAt - b.awayAt)[0];
    if (!p) return -1;
    this.expel(p, 4000, 'Away too long', 'lost', now);
    return p.slot;
  }
  bar(ip, now) { if (ip && !isLoopback(ip)) this.barred.set(ip, now + BAR_MS); }     // everybody behind a local proxy without 'forwarded' shares 127.0.0.1
  barredNow(ip, now) { const t = this.barred.get(ip); if (t !== undefined && now >= t) this.barred.delete(ip); return this.barred.has(ip); }
  /** End a player's connection and free the seat. */
  expel(p, code, text, why, now) {
    const l = p.link;
    if (l) { l.player = null; l.room = null; }
    this.unseat(p, why, now);
    if (l) l.peer.close(code, text);
  }
  seatFor(name, now) {
    const slot = this.freeSlot(now);
    if (slot < 0) return null;
    return (this.players[slot] = new Player(slot, name, now));
  }
  welcome(p, now) {
    p.known.clear(); p.sent.clear(); p.fix.clear();
    this.tell(p, { t: 'welcome', capacity:this.players.length, version: p.link.hub.opts.version, globalChat: false, canTalk: canChat(p.link), directChat: true, canBroadcast: canChat(p.link), v: PROTOCOL, room: this.code, lock: this.pass ? 1 : 0, shut: this.shut ? 1 : 0, you: p.slot, seat: p.seat, hold: NET.SEAT_HOLD_MS, now: this.time(now), sandbox: this.sandbox ? 1 : 0,
      at: [round(p.x), round(p.y), round(p.z)], players: (this.grid?[p]:[...this.seated()]).map((q) => this.cardFor(q, p)), env: this.env(now), owed: p.owed, host: this.world ? -1 : this.host ? this.host.slot : -1,
      glade:!!this.globe, globe: !!this.globe, world: this.world ? 1 : 0, channel: this.channel, ticket: p.ticket });
    if (this.globe) return;
    if (p.link) buildWelcome(this, p, p.link.hub);                  // the shared start-area map, once: server/build.mjs
    playWelcome(this, p);
    wildWelcome(this, p);
    carryWelcome(this, p);
    editsWelcome(this,p);
    villageWelcome(this, p);
    inventWelcome(this, p);
    hoursWelcome(this, p);
    woodWelcome(this, p);
    carshivWelcome(this, p, now);
    bikesWelcome(this, p, now);
    seaWelcome(this, p, now);
    kevinWelcome(this, p, now);
    strayWelcome(this, p, now);
    raiseWelcome(this, p, now);
    townWelcome(this, p, now);
    trapWelcome(this, p);
    huntWelcome(this, p);
    this.scan(now);
  }
  /** A player as another one sees it: f marks a friend, somebody who came by the same invite. */
  cardFor(q, to) {
    const c = q.card();
    // Earth visitors get a position only through the rounded snapshot.
    if (this.grid && q !== to) c.x = c.y = c.z = 0;
    if (q !== to && q.band === to.band) c.f = 1;
    return Object.assign(c, duelCard(q));
  }
  /** Free a seat for good. */
  unseat(p, why, now) {
    if (p.gone) return;
    p.hub?.releaseName(p);
    this.grid?.remove(p);
    p.visible?.clear();
    if (this.grid) p.geo=null;
    leaveParty(this, p);
    p.gone = true; p.link = null; this.players[p.slot] = null;
    for (const q of this.seated()) q.reports.delete(p.slot);
    for (const g of this.groups.values()) { if (g.sim === p) g.sim = null; g.credit.delete(p); for (const e of g.members) e.by.delete(p); }
    huntUnseat(this, p); foesUnseat(this, p);
    playUnseat(this, p);
    wildUnseat(this, p);
    inventUnseat(this, p);
    hoursUnseat(this, p);
    seaUnseat(this, p);
    kevinUnseat(this, p);
    strayUnseat(this, p);
    raiseUnseat(this, p, now);
    townUnseat(this, p);
    trapUnseat(this, p);
    endBout(this, p);                                      // duel.mjs: a bout ends when somebody leaves
    buildUnseat(this, p);
    visitUnseat(this, p);
    this.cast({ t: 'out', p: p.slot, why });
    if (this.host === p) { this.host = [...this.seated()].sort((a, b) => a.sat - b.sat)[0] || null; if (this.host) this.cast({ t: 'host', p: this.host.slot }); }
    if (!this.globe && this.players.some(Boolean)) this.scan(now);
  }
  /** A reward: numbered, and kept until this player's game says it has it (ping.r, back.r). */
  pay(p, msg) {
    const m = { ...msg, r: ++p.paid, pay: 1 };                // pay: r is a reward's number here, not a message's own r
    p.owed.push(m); if (p.owed.length > 50) p.owed.shift();
    this.tell(p, m);
  }
  lost(p, now) {
    p.hub?.releaseName(p);
    this.grid?.remove(p);
    p.visible?.clear();
    if (this.grid) p.geo=null;
    endBout(this, p);                                      // duel.mjs: or loses the line
    leaveParty(this, p);
    p.link = null; p.lostAt = now; p.speed = 0; p.known.clear(); p.sent.clear();
    this.cast({ t: 'idle', p: p.slot, on: 1 });
    if (!this.globe) this.assign(now);
  }

  // ---- monsters --------------------------------------------------------------------------------------------------------
  near(x, z, r) { let n = 0; for (const p of this.present()) if (flat(p.x, p.z, x, z) <= r) n++; return n; }
  spawn(g, def, level, x, z, opts = {}) {
    let id = this.nextId, tries = 0;
    while (this.byId.has(id) || id === 0) { id = (id + 1) & 65535; if (++tries > 65535) return null; }
    this.nextId = (id + 1) & 65535;
    const st = enemyStats(def, level, {}), base = opts.hp || st.maxHp;
    const e = { id, def, group: g, level, n: opts.n === undefined ? -1 : opts.n, owner: opts.owner || null, base, defense: st.def, maxHp: 0, hp: 0, shield: 0, shieldMax: 0, shieldEl: null,
      x, y: Math.max(heightAt(x, z), 0) + (def.hover || 0), z, hx: x, hz: z, yaw: 0, state: 0, flags: 0, target: NO_TARGET, placed: opts.placed === true, ver: 1, alive: true,
      aura: 0, auraT: 0, statuses: new Map(), by: new Map(), hurtAt: -1e9, regenAt: 0, invulnT: 0, hiddenT: 0, sinkT: 0, diveT: -1e12, burrowT: 0, mends: false, act: -1, actT: -1e9, cds: new Map(),
      move: new Bucket(enemySpeed(def), enemySpeed(def) * 2 + 6, this.now), acts: new Bucket(2.5, 4, this.now) };
    this.restore(e);
    g.members.push(e); this.byId.set(id, e);
    return e;
  }
  /** Back to full health, sized for the players who are around now; whatever was done to it is forgotten. */
  restore(e) {
    const g = e.group;
    e.heads = Math.max(1, this.near(g.x, g.z, NET.SEE_GROUP));
    e.maxHp = Math.round(e.base * (1 + COOP_HP * (e.heads - 1))); e.hp = e.maxHp;
    const s = e.def.shield && !e.def.boss ? e.def.shield : null;
    this.shieldUp(e, s && s.element, s ? s.hpFrac : 0);
    e.by.clear(); e.statuses.clear(); e.aura = 0;
  }
  /** More players have come: monsters grow with them and keep the share of health they have left. They never shrink in a fight. */
  grow(g) {
    const n = this.near(g.x, g.z, NET.SEE_GROUP), l = [];
    for (const e of g.members) {
      if (n <= e.heads) continue;
      const m = Math.round(e.base * (1 + COOP_HP * (n - 1))), k = m / e.maxHp;
      e.heads = n; e.maxHp = m; e.hp = Math.max(1, Math.round(e.hp * k)); e.shield = Math.round(e.shield * k); e.shieldMax = Math.round(e.shieldMax * k);
      l.push(this.hpRow(e));
    }
    if (l.length) this.castGroup(g, { t: 'hp', l });
  }
  shieldUp(e, element, frac) { e.shieldEl = frac > 0 ? element : null; e.shieldMax = e.shield = Math.round(e.maxHp * frac); }
  row(e, now) {
    const r = { i: e.id, d: e.def.id, n: e.n, lv: e.level, w: round(e.yaw), s: e.state, f: e.flags, hp: e.hp, mh: e.maxHp, sh: e.shield, sm: e.shieldMax, se: e.shieldEl };
    if (e.placed) { r.x = round(e.x); r.y = round(e.y); r.z = round(e.z); }
    if (e.owner) r.o = e.owner.id;
    if (e.aura && e.auraT > now) r.au = [e.aura, Math.round(e.auraT - now)];
    const st = [...e.statuses].filter(([, s]) => s.until > now).map(([i, s]) => [i, Math.round(s.until - now) / 1000, round(s.power), s.by]);
    if (st.length) r.st = st;
    if (e.def.boss) { r.ph = e.group.phase; r.on = e.group.fighting ? 1 : 0; r.iv = Math.max(0, Math.round(e.invulnT - now)); }
    return r;
  }
  addGroup(id, kind, x, z, more) {
    const g = { id, kind, x, z, members: [], sim: null, credit: new Set(), hits: [], sts: [], reach: 0, ...more };
    this.groups.set(id, g);
    return g;
  }
  dropGroup(g) {
    this.castGroup(g, { t: 'gone', g: g.id });
    for (const e of g.members) this.forget(e);
    g.members.length = 0; this.groups.delete(g.id);
    for (const p of this.seated()) p.known.delete(g.id);
  }
  forget(e) { this.byId.delete(e.id); e.alive = false; for (const p of this.seated()) { p.sent.delete(e.id); p.fix.delete(e); } }

  /** Twice a second: which monsters exist, who can see them, who moves them. */
  scan(now) {
    this.now = now;
    const day = this.day;
    // The same external beast rig also serves practice calls. Never run
    // two on one client, and do not consume the visitor's practice allowance.
    const den = WOLF_COURT, wolf = this.groups.get('wild:veyrhowl');
    if (wolf && !this.near(den.x, den.z, den.leave)) this.dropGroup(wolf);
    if (!wolf && this.bossDay.get('veyrhowl') !== day && this.near(den.x, den.z, den.wake)) {
      for (const p of this.present()) {
        if (p.dead || p.away || flat(p.x,p.z,den.x,den.z) > den.wake) continue;
        const def = p.link.hub.beasts.veyrhowl;
        if (!def || [...this.groups.values()].some(g => g.def === def)) break;
        const sheet = p.prof.heroes[p.hero] || p.prof.heroes.find(Boolean);
        const g = this.addGroup('wild:veyrhowl','wolf',den.x,den.z,{ def, reach:den.leave });
        this.spawn(g,def,sheet.level,den.x,den.z,{placed:true, hp:Math.max(def.hp,Math.round(sheet.atk*def.hpPerAtk))});
        break;
      }
    }
    for (const camp of CAMPS) {
      if (this.groups.has(camp.id) || !this.near(camp.x, camp.z, C.ENEMY_ACTIVE_RANGE)) continue;
      let c = this.camps.get(camp.id);
      if (!c) this.camps.set(camp.id, c = { clearedAt: null, dead: new Set(), lastKill: -1e12 });
      if (c.clearedAt !== null) {
        if (this.near(camp.x, camp.z, FIGHT_NEAR)) c.quietAt = now;
        if (now - c.clearedAt < camp.respawn * 1000 && !this.wanted(camp, c, now)) continue;
        c.clearedAt = null; c.dead.clear();
      }
      if (now - c.lastKill > camp.respawn * 1000) c.dead.clear();
      const g = this.addGroup(camp.id, 'camp', camp.x, camp.z, { camp, reach: camp.r });
      let n = 0;
      for (const s of camp.spawns) { const def = enemyDef(s.def); for (let k = 0; def && k < s.count; k++, n++) if (!c.dead.has(n)) this.spawn(g, def, camp.level, camp.x, camp.z, { n }); }
      g.slots = n;
    }
    for (const id in BOSSES) {
      const def = BOSSES[id], key = 'boss:' + id, ar = def.arena;
      if (this.groups.has(key)) continue;
      if (id === 'noctyra' && crownTaken(this, now)) continue;          // the Bell Mother has the Crown
      const last = this.bossDay.get(id);
      if (last !== undefined && day - last < (def.respawnDays || 1)) continue;
      if (![...this.present()].some((p) => p.open.has(id) && flat(p.x, p.z, ar.x, ar.z) < C.ENEMY_ACTIVE_RANGE)) continue;
      const home = id === 'noctyra' && data.TEMPLE.bossSpawn ? data.TEMPLE.bossSpawn : ar;       // as enemies.js bossHome
      const g = this.addGroup(key, 'boss', ar.x, ar.z, { def, phase: 0, fighting: false, coolT: 0, reach: ar.r });
      const e = this.spawn(g, def, def.level, home.x, home.z, { placed: true });
      if (e) this.sleep(g, e);
    }
    for (const g of [...this.groups.values()]) if (!this.near(g.x, g.z, NET.FORGET_GROUP)) this.dropGroup(g);
    for (const p of this.present()) {
      for (const g of this.groups.values()) {
        const d = flat(p.x, p.z, g.x, g.z), has = p.known.has(g.id);
        if (!has && d <= NET.SEE_GROUP) {
          p.known.add(g.id);
          for (const e of g.members) p.sent.set(e.id, e.ver);
          this.tell(p, { t: 'mob', g: g.id, sim: g.sim ? g.sim.slot : -1, l: g.members.map((e) => this.row(e, now)) });
        } else if (has && d > NET.FORGET_GROUP) {
          p.known.delete(g.id);
          for (const e of g.members) p.sent.delete(e.id);
          this.tell(p, { t: 'gone', g: g.id });
          if (g.sim === p) g.sim = null;
        }
      }
    }
    for (const g of this.groups.values()) this.grow(g);
    this.assign(now);
  }

  /** Does the story of somebody close by still need this cleared camp? At once for who came later, after a quiet moment for who stood there idly. */
  wanted(camp, c, now) {
    for (const p of this.present()) if (!p.away && p.need.has(camp.id) && flat(p.x, p.z, camp.x, camp.z) <= C.ENEMY_ACTIVE_RANGE && now - c.clearedAt > 3000 && (!c.seen.has(p) || now - c.quietAt > QUIET_MS)) return true;
    return false;
  }

  /** Every group is moved by the nearest player who is really there. */
  assign(now) {
    const fresh = (p) => p && p.here && !p.away && now - p.stateAt < SIM_SILENT;
    for (const g of this.groups.values()) {
      const cost = (p) => flat(p.x, p.z, g.x, g.z) + (p.flags & PF.BUSY ? 40 : 0) + (p.dead ? 40 : 0) + (now < p.simBan ? 1e6 : 0);
      let best = null;
      for (const p of this.present()) if (p.known.has(g.id) && fresh(p) && (!best || cost(p) < cost(best))) best = p;
      const cur = g.sim && g.sim.here && g.sim.known.has(g.id) ? g.sim : null;
      let next = cur;
      if (!cur || !fresh(cur)) next = best || cur;                                          // left, silent or hidden
      else if (best && best !== cur && cost(cur) > 60 && cost(cur) > cost(best) + 25) next = best;   // clearly closer: the margin stops it flipping back and forth
      if (next === g.sim) continue;
      g.sim = next;
      const slot = next ? next.slot : -1;
      this.castGroup(g, { t: 'sim', g: g.id, p: slot }, next);
      if (next) this.tell(next, { t: 'sim', g: g.id, p: slot, l: g.members.map((e) => this.row(e, now)) });
    }
  }

  /** Players who took part in bringing e down. */
  who(e, now) {
    const out = [];
    for (const [p, h] of e.by) if (!p.gone && h.dmg > 0 && now - h.at < CREDIT_MS && (!p.here || flat(p.x, p.z, e.x, e.z) < NET.FORGET_GROUP)) out.push(p);
    for (const p of this.present()) if (!p.dead && !p.away && !out.includes(p) && flat(p.x, p.z, e.x, e.z) <= FIGHT_NEAR && (e.target === p.slot || now - p.lastAct < FIGHT_MS)) out.push(p);
    return out;
  }
  die(e, killer, now, fuse) {
    const g = e.group, who = fuse ? [] : this.who(e, now);
    this.flush(g);
    e.hp = 0; e.alive = false;
    g.members.splice(g.members.indexOf(e), 1);
    const msg = { t: 'kill', e: e.id, g: g.id, d: e.def.id, lv: e.level, x: round(e.x), y: round(e.y), z: round(e.z), by: killer ? killer.slot : -1, who: who.map((p) => p.slot), sd: randomInt(1, 2 ** 32) };       // sd: what each helper gets is drawn from this (loot/table.js)
    if (e.owner) msg.add = 1;
    if (fuse) msg.fuse = 1;
    const s = JSON.stringify(msg);
    for (const p of this.present()) if (p.known.has(g.id) && !who.includes(p)) p.link.raw(s);
    for (const p of who) { g.credit.add(p); this.pay(p, msg); }
    this.forget(e);
    if (g.kind === 'camp') {
      const c = this.camps.get(g.id);
      if (e.n >= 0) c.dead.add(e.n);
      c.lastKill = now;
      if (!g.members.length && c.dead.size >= g.slots) {
        c.clearedAt = c.quietAt = now; c.dead.clear();
        c.seen = new Set([...this.present()].filter((p) => flat(p.x, p.z, g.x, g.z) <= C.ENEMY_ACTIVE_RANGE));
        const m = { t: 'camp', id: g.id, who: [...g.credit].filter((p) => !p.gone).map((p) => p.slot) };
        const s = JSON.stringify(m);
        for (const p of this.present()) if (!g.credit.has(p)) p.link.raw(s);
        for (const p of g.credit) if (!p.gone) { p.need.delete(g.id); p.helped.add(g.id); this.pay(p, m); }
      }
    } else if (g.kind === 'boss' && e.def.boss) this.bossDay.set(e.def.id, this.day);
    if (g.kind === 'wolf') this.bossDay.set(e.def.id, this.day);
    if (!g.members.length || (g.kind === 'boss' && e.def.boss)) this.dropGroup(g);
  }

  // ---- bosses: asleep until someone living steps into the arena, phases follow HP, back to sleep when nobody is left ------
  sleep(g, e) {
    g.phase = 0; g.fighting = false; g.credit.clear();
    this.restore(e);
    const home = e.def.id === 'noctyra' && data.TEMPLE.bossSpawn ? data.TEMPLE.bossSpawn : g;
    e.x = home.x; e.z = home.z; e.y = Math.max(heightAt(e.x, e.z), 0) + (e.def.hover || 0); e.state = ES.dormant; e.flags = EF.HIDDEN; e.target = NO_TARGET; e.ver++;
  }
  phase(g, e, i, now) {
    const ph = e.def.phases[i];
    g.phase = i; e.invulnT = now + (ph.intro || 1.5) * 1000; e.state = ES.intro; e.flags = EF.AGGRO; e.ver++;
    if (ph.shield) this.shieldUp(e, ph.shield.element, ph.shield.hpFrac);
    this.flush(g);
    this.castGroup(g, { t: 'boss', g: g.id, on: 1, r: this.row(e, now) });
  }
  bosses(now) {
    for (const g of this.groups.values()) {
      if (g.kind !== 'boss') continue;
      const e = g.members.find((m) => m.def.boss), ar = g.def.arena;
      if (!e) continue;
      let inArena = false, inLeash = false;
      for (const p of this.present()) if (!p.dead && !p.away) { const d = flat(p.x, p.z, ar.x, ar.z); if (d < ar.r) inArena = true; if (d <= ar.leash) inLeash = true; }
      if (!g.fighting) {
        if (inArena && now >= g.coolT && !(e.def.id === 'noctyra' && crownTaken(this, now))) { this.restore(e); g.fighting = true; this.phase(g, e, 0, now); }
      } else if (!inLeash) {
        for (const m of g.members.slice()) if (m !== e) this.vanish(m);
        g.coolT = now + 1500; this.sleep(g, e); this.flush(g);
        this.castGroup(g, { t: 'boss', g: g.id, on: 0, r: this.row(e, now) });
      } else if (now >= e.invulnT) {
        const next = e.def.phases[g.phase + 1];
        if (next && e.hp / e.maxHp <= next.at) this.phase(g, e, g.phase + 1, now);
      }
    }
  }
  vanish(e) {
    const g = e.group;
    g.members.splice(g.members.indexOf(e), 1);
    this.castGroup(g, { t: 'gone', g: g.id, e: e.id });
    this.forget(e);
  }

  // ---- the tick --------------------------------------------------------------------------------------------------------
  flush(g) {
    if (g.hits.length) { this.castGroup(g, { t: 'h', l: g.hits }); g.hits = []; }
    if (g.sts.length) { this.castGroup(g, { t: 'sts', l: g.sts }); g.sts = []; }
  }
  // Every numbered Earth channel owns a grid. Private worlds retain their
  // complete invitation roster, but only receive movement within sight.
  earthTick(now) {
    const grid = this.grid;
    if (grid) for (const p of this.present()) {
      if (!p.geo || p.away || p.cell!==undefined || now<p.revealAt) continue;
      const rec=p.link.hub.ip(p.ip,now);
      rec.discover ||= new Bucket(1/10,6,now);
      if (!rec.discover.take(1,now)) { p.revealAt=now+1000; continue; }
      grid.insert(p);
    }
    grid?.flush();
    for (const p of this.present()) {
      const link=p.link;
      if (link.slow()) continue;
      const full = !link.lastNearby || now>=link.nextFull;
      if (grid && !full) {
        if (!grid.dirty.has(p) && !(link.settleNearby && now>=link.settleNearby)) continue;
        if (now<link.nextMotion && !p.away && p.cell!==undefined && !(p.flags&PF.COMBAT)) continue;
      }
      let rows;
      if (grid) {
        grid.dirty.delete(p);
        const next=new Map(grid.nearby(p).map(q=>[q.slot,q]));
        for (const [slot,q] of p.visible) if (next.get(slot)!==q) {
          link.lastNearby=null;
          this.tell(p,{t:'out', p:slot, why:'range'});
        }
        for (const [slot,q] of next) if (p.visible.get(slot)!==q) {
          this.tell(p,{t:'in', ...this.cardFor(q,p), nearby:true});
        }
        p.visible=next;
        rows=Array.from(next.values(),q=>q.publicRow);
      } else {
        rows=[];
        for (const q of this.present()) if (p!==q && inSight(p.geo,q.geo)) rows.push(q.geo);
      }
      const before=link.lastNearby;
      const same=before && before.size===rows.length && rows.every(r=>before.has(r.slot));
      const changed=same?rows.filter(r=>before.get(r.slot)!==r):rows;
      if (!full && same && !changed.length && !link.settleNearby) continue;
      const delta=link.deltas && !full && same && changed.length>0 && changed.length<rows.length;
      link.raw(encodeSnapshot(this.time(now),p.seq,delta?changed:rows,[],true,delta));
      // One stationary sample ends client extrapolation. Keyframes also
      // reset the baseline after any departure (including the last one).
      link.settleNearby=changed.length ? now+260 : 0;
      link.nextMotion=now+150;
      if (full || !delta) link.nextFull=now+5000+(p.slot%20)*50;
      link.lastNearby=new Map(rows.map(r=>[r.slot,r]));
    }
  }
  tick(now, dt) {
    this.now = now; this.ticks++;
    for (const p of this.seated()) if (!p.here && now - p.lostAt > NET.SEAT_HOLD_MS) this.unseat(p, 'lost', now);
    for (const p of [...this.present()]) if (now - Math.max(p.stateAt, p.satNow) > (p.away ? SILENT_AWAY_MS : SILENT_MS)) this.expel(p, 4000, 'Nobody is playing here', 'lost', now);
    // Earth clients own their local sky, terrain and wildlife. Don't run Dream Land here.
    if (this.globe) return this.earthTick(now);
    // clock and weather
    const later = advance(this.hours, dt / 1000); this.hours = later.h;
    let news = this.ticks % (NET.TICK_HZ * 10) === 0;
    if (later.days > 0) { this.day += later.days; news = true; }
    for (const b in this.weather) if ((this.weather[b].t -= dt / 1000) <= 0 && this.turnWeather(b)) news = true;
    if (news) this.cast(this.env(now));

    if (this.ticks % 8 === 0) this.scan(now);
    this.bosses(now);
    huntTick(this, now); foesTick(this, now);
    playTick(this, now);
    wildTick(this, now);
    carryTick(this, now);
    if (this.world) villageTick(this, now);                         // server/village.mjs
    healTick(this, now);
    duelTick(this, now);                                   // friendly fire: server/duel.mjs
    inventTick(this, now);
    hoursTick(this, now);                                  // time powers: server/hours.mjs
    woodTick(this, now);                                   // felled trees: server/wood.mjs
    seaTick(this, now);
    townTick(this, now);                                   // villagers' health: src/townlife/referee.js
    kevinTick(this, now);                                  // the slime factory: server/kevins.mjs
    strayTick(this, now);                                  // Kaya and Toro: server/strays.mjs
    raiseTick(this, now);                                  // walls and ramps that snap: server/raise.mjs
    trapTick(this, now);                                   // traps: src/trapping/referee.js
    // monsters walking home mend; the rows go out a few times a second
    const heal = this.ticks % 5 === 0;
    for (const g of this.groups.values()) {
      if (heal) {
        const l = [];
        for (const e of g.members) if (e.state === ES.return && !e.mends && !(e.mends = mayMend(e, now))) l.push(this.hpRow(e));     // its mover mends it: say how it really is
          else if (e.state === ES.return && e.hp < e.maxHp && now - e.hurtAt > 1500) { e.hp = Math.min(e.maxHp, e.hp + Math.ceil(e.maxHp * HOME_REGEN * TICK * 5 / 1000)); l.push(this.hpRow(e)); }
        if (l.length) this.castGroup(g, { t: 'hp', l });
      }
      this.flush(g);
    }
    const second = this.ticks % NET.TICK_HZ === 0;
    for (const p of this.present()) this.snapshot(p, now, second);
  }
  hpRow(e) { return [e.id, e.hp, e.shield, e.maxHp, e.shieldMax]; }
  snapshot(p, now, second) {
    const link = p.link;
    if (p.fix.size) { link.send({ t: 'hp', l: [...p.fix].map((e) => this.hpRow(e)) }); p.fix.clear(); }
    if (visitSnap(this, p, now, second)) return;         // in a house with company: server/visits.mjs
    if (p.away && !second) return;                       // a hidden tab needs no more than a heartbeat
    if (link.slow()) return;
    const players = [], far = [];
    for (const q of this.present()) {
      if (q === p) continue;
      if (flat(p.x, p.z, q.x, q.z) <= NET.SEE_PLAYER) players.push(q); else if (second) far.push([q.slot, Math.round(q.x), Math.round(q.z), q.hero, Math.round(q.hp * 100)]);
    }
    const mobs = [];
    for (const id of p.known) {
      const g = this.groups.get(id);
      if (!g || g.sim === p) continue;
      for (const e of g.members) if (e.placed && p.sent.get(e.id) !== e.ver && mobs.length < 255) { p.sent.set(e.id, e.ver); mobs.push(e); }
    }
    if (players.length || mobs.length || second) link.raw(encodeSnapshot(this.time(now), p.seq, players, mobs));
    if (far.length) link.send({ t: 'map', l: far });
  }
}

// =============================================================================
// What a client may say. Each handler gets (link, player, room, message, now); player and room are set for all but the first three.
// =============================================================================
const bad = (link, why) => link.trouble(10, why);
const SAY = Object.create(null);
// Only nearby avatars receive in-game positions. Wrap at the date line.
function inSight(a, b, radius = NET.SEE_PLAYER) {
  if (!a || !b) return false;
  const north = (a.lat - b.lat) * 111320;
  if (Math.abs(north) > radius) return false;
  const dl = Math.abs(a.lon - b.lon);
  const east = Math.min(dl, 360 - dl) * 111320 * Math.cos((a.lat + b.lat) * Math.PI / 360);
  return north * north + east * east <= radius * radius;
}
import {gladeRelay} from '#game/worlds/earth/districts/gladeRelay.js';
SAY.glade=gladeRelay(Bucket,inSight);
const globeMessages = new Set(['glade','leave','ping','prof','chat','ears','hush','globalMute','emote','report','ride','wpet','shape','mark','party','travel','fit']);
const channelKey = (channel, globe) => globe ? 'earth:' + channel : channel;
SAY.party = partyMessage;

const readPlace = (m) => (inside(m.x, m.z) ? { x: m.x, z: m.z, y: Math.max(heightAt(m.x, m.z), -1) } : { x: WORLD.spawn.x, z: WORLD.spawn.z, y: heightAt(WORLD.spawn.x, WORLD.spawn.z) });
const readNeed = (v, p) => new Set(Array.isArray(v) ? v.slice(0, 16).filter((id) => typeof id === 'string' && CAMP_IDS.has(id) && !p.helped.has(id)) : []);
const readOpen = (v) => new Set(Array.isArray(v) ? v.slice(0, 8).filter((id) => own(BOSSES, id)) : []);

function sitDown(link, room, m, now, mate = null) {
  const prof = readProfile(m.prof);                        // the dearest check comes last
  if (!prof) { link.hub.tidy(room); return bad(link, 'profile'); }
  const handle = link.hub.publicName(link, m.name);
  if (!handle) { link.hub.tidy(room); return link.no('taken', 'Your account name is in use. Close your other World tab and reconnect.'); }
  const p = room.seatFor(handle, now);
  if (!p) return link.no('full', 'That room already has ' + room.players.length + ' players.');
  p.ears = m.chatOn === true && canChat(link);
  if (mate && !mate.gone) p.band = mate.band;
  p.prof = prof; p.open = readOpen(m.open); p.need = readNeed(m.need, p);
  Object.assign(p, readPlace(m)); keepSafe(p, true);
  if (!room.host && !room.world) room.host = p;
  p.hero = Math.max(0, HEROES_NET.indexOf(m.hero)); if (!prof.heroes[p.hero]) p.hero = prof.heroes.findIndex(Boolean);
  link.deltas = m.earthDelta === 1;
  link.sit(p, room);
  if (!room.grid) for (const q of room.present()) if (q !== p) room.tell(q, { t: 'in', ...room.cardFor(p, q) });
  room.welcome(p, now);
  return undefined;
}
/** A single live room per channel. Do not split a full channel into two copies of the same land. */
SAY.any = (link, _p, _r, m, now) => {
  const hub = link.hub;
  if (!hub.tries(link.ip, now)) return slowDown(link, 'Too many tries. Wait a moment.');
  const globe = m.globe === true;
  const creating=m.createParty===true;
  let channel = creating ? 'Party'+randomUUID().replaceAll('-', '') : readChannel(m.channel);
  // Automatic arrival prefers the first available public channel. Fixed
  // invitations and explicit channel choices must never silently move.
  if (!creating && m.channel === undefined) {
    for (; channel <= PUBLIC_CHANNELS; channel++) {
      const current = hub.channels.get(channelKey(channel, globe));
      if ((!current && hub.rooms.size < hub.opts.maxRooms && !hub.roomsFull(link.ip)) ||
          (current && !current.shut && current.players.includes(null) &&
          !current.barredNow(link.ip,now) && !atWorldLimit(current,link.ip))) break;
    }
    if (channel > PUBLIC_CHANNELS) return link.no('busy','All public channels are full.');
  }
  if (channel === null) return link.no('channel', 'Choose a channel from 1 to 50 or enter a valid invitation code.');
  let room = hub.channels.get(channelKey(channel, globe));
  const party=typeof channel==='string' && /^Party[a-f0-9]{32}$/.test(channel);
  if (creating && hub.privateRooms()>=hub.opts.privateRooms) return link.no('busy','No private rooms available.');
  if (party && !creating && !room) return link.no('expiredParty','This private party is no longer available.');
  if (room) {
    if (room.barredNow(link.ip, now)) return link.no('barred', 'You cannot enter this channel right now.');
    if (room.shut || atWorldLimit(room, link.ip) || !room.players.includes(null)) return link.no('full', 'This channel is full. Choose another channel.');
  }
  if (!room) {
    if (hub.rooms.size >= hub.opts.maxRooms || hub.roomsFull(link.ip)) return link.no('busy', 'Every shared world is full.');
    if (!hub.makes(link.ip, now)) return slowDown(link, 'Too many new worlds from here. Wait a minute.');
    const c = m.clock && typeof m.clock === 'object' ? m.clock : {};
    // Private groups share the host's connection budget. Slot 255 is reserved.
    const seats = party ? Math.min(hub.opts.maxLinks, 255) : !globe ? NET.ROOM_SEATS :
      typeof channel==='number' ? hub.earthSeats : NET.MAX_PLAYERS;
    room = new Room(hub.freeCode(), '', now, { h: isNum(c.h, 0, 23.9999) ? c.h : 8, d: isInt(c.d, 1, 99999) ? c.d : 1 }, hub.opts.sandbox, seats);
    room.world = true; room.globe = globe; room.privateParty=party;
    if (globe && Number.isInteger(channel)) room.grid=new EarthGrid(NET.SEE_PLAYER);
    room.opener = link.ip;
    room.channel = channel;
    room.scope = typeof channel === 'number' ? 'public:' + channel : 'invite:' + createHash('sha256').update(channel).digest('hex');
    hub.channels.set(channelKey(channel, globe), room);
    hub.rooms.set(room.code, room);
    hub.note('world opened');
  }
  return sitDown(link, room, m, now);
};
SAY.make = (link, _p, _r, m, now) => {
  const hub = link.hub, pass = cleanText(m.pass, NET.PASS_MAX);
  if (!hub.makes(link.ip, now)) return slowDown(link, 'Too many new rooms from here. Wait a minute.');
  if (typeof m.pass === 'string' && m.pass && !pass) return link.no('pass', 'Please choose a password with visible characters.');
  // private rooms never take the last places: those stay free for shared worlds, where everybody without a code is seated
  if (hub.rooms.size >= hub.opts.maxRooms || hub.privateRooms() >= hub.opts.privateRooms) return link.no('busy', 'This server has no space for another room.');
  if (hub.roomsFull(link.ip)) return link.no('busy', 'Rooms opened from here are already open. Join one of them, or wait until one closes.');
  const c = m.clock && typeof m.clock === 'object' ? m.clock : {};
  const clock = { h: isNum(c.h, 0, 23.9999) ? c.h : 8, d: isInt(c.d, 1, 99999) ? c.d : 1 };
  const room = new Room(hub.freeCode(), pass, now, clock, hub.opts.sandbox, NET.ROOM_SEATS);
  room.opener = link.ip; room.globe = m.globe === true;
  hub.rooms.set(room.code, room);
  hub.note('room opened');
  return sitDown(link, room, m, now);
};
SAY.join = (link, _p, _r, m, now) => {
  const hub = link.hub;
  if (!hub.tries(link.ip, now)) return slowDown(link, 'Too many tries. Wait a moment.');
  const room = hub.rooms.get(cleanCode(m.room));
  if (!room || !!room.globe !== (m.globe === true) || (typeof room.channel === 'string' && room.channel !== m.channel)) return link.no('room', 'No room has that code.');
  if (room.world && atWorldLimit(room, link.ip)) return link.no('full', 'This channel is full.');
  if (!room.passOk(cleanText(m.pass, NET.PASS_MAX))) return link.no('pass', m.pass ? 'That password is not right.' : 'This room needs a password.');
  hub.tryOk(link.ip);
  if (room.barredNow(link.ip, now)) return link.no('barred', 'You cannot come into this room right now.');
  if (room.shut) return link.no('shut', 'This room is not letting anybody new in right now.');
  if (room.freeSlot(now) < 0) return link.no('full', 'That room already has ' + room.players.length + ' players.');
  const ticket = typeof m.with === 'string' ? Buffer.from(m.with.slice(0, 32)) : null;
  let mate = null;
  if (ticket) for (const q of room.seated()) { const t = Buffer.from(q.ticket); if (t.length === ticket.length && timingSafeEqual(t, ticket)) mate = q; }
  return sitDown(link, room, m, now, mate);
};
SAY.back = (link, _p, _r, m, now) => {
  // a seat key is 128 random bits: nobody guesses one, so coming back never waits for the allowance of wrong codes
  if (++link.backs > 5 || !link.hub.backs(link.ip, now)) return slowDown(link, 'Too many tries. Wait a moment.');
  const room = link.hub.rooms.get(cleanCode(m.room)), seat = Buffer.from(typeof m.seat === 'string' ? m.seat.slice(0, 64) : '');
  let p = null;
  if (!room || !!room.globe !== (m.globe === true)) return link.no('room', 'The room has closed.');
  for (const q of room.seated()) { const s = Buffer.from(q.seat); if (s.length === seat.length && timingSafeEqual(s, seat)) p = q; }
  if (!p && typeof room.channel === 'string') return link.no('room', 'The room has closed.');
  if (!p) return link.no('seat', 'That seat is no longer kept.');
  if (m.hold && p.link) return link.no('taken', 'That seat is in use.');      // a page that is still loading never pushes out one that plays
  const handle = link.hub.publicName(link, m.name || p.name.split('#')[0], p);
  if (!handle) return link.no('taken', 'Your account name is in use. Close your other World tab and reconnect.');
  confirm(p, m.r);
  const old = p.link;
  if (old) { old.player = null; old.room = null; old.peer.close(4001, 'Opened somewhere else'); }
  const prof = m.prof === undefined ? null : readProfile(m.prof);
  if (prof) {
    p.prof = prof;
    if (!prof.heroes[p.hero]) p.hero = prof.heroes.findIndex(Boolean);
  }
  // A resumed seat is not proof of chat consent. The client opts back in
  // after receiving its welcome and the current account permissions.
  p.ears = false; p.globalChat = false; p.directChat = false; p.heard?.clear();
  // Never trust a held seat to establish ownership of an account name.
  link.hub.releaseName(p);
  p.name = handle;
  if (m.open !== undefined) p.open = readOpen(m.open);
  if (m.need !== undefined) p.need = readNeed(m.need, p);
  p.awaitingLoadout = false; p.brokenWeapon = null;
  p.stateAt = -1e9;
  for (const b of [p.run, p.up, p.down]) b.credit(now - p.movedAt - MOVE.hold * 1000);     // the hero went on walking while the line was down
  p.movedAt = now;
  link.deltas = m.earthDelta === 1;
  link.sit(p, room);
  room.cast({ t: 'idle', p: p.slot, on: 0, n: p.name }, p);
  room.welcome(p, now);
  return undefined;
};
/** This player's game has every reward up to number r. */
function confirm(p, r) { if (p.owed.length && isInt(r, 1, 2 ** 31)) p.owed = p.owed.filter((m) => m.r > r); }
function slowDown(link, text) { link.trouble(5, 'rate'); if (link.peer.open) link.no('rate', text); }
SAY.leave = (link) => link.peer.close(1000, 'Goodbye');

// A profile also carries normal progression and quest state. Only a new hero
// or weapon needs a waypoint. A worn weapon can fall back to the starter.
function requiresWaypoint(p, prof, now) {
  return prof.heroes.some((next, i) => {
    const old = p.prof.heroes[i];
    if (!old || !next) return old !== next;
    if (old.made?.[0] === next.made?.[0] && old.equippedType === next.equippedType) return false;
    const broke = p.brokenWeapon;
    return !(broke && now <= broke.until && old.made?.[0] === broke.id && next.weapon === data.HEROES[HEROES_NET[i]].startWeapon);
  });
}
SAY.prof = (link, p, room, m, now) => {
  if (!p.profB.take(1, now)) return link.trouble(1, 'prof rate');
  const prof = readProfile(m.prof);
  if (!prof) return bad(link, 'profile');
  // Small allowance for the wire's position quantization. The client sends its
  // current position immediately before changing, on this same ordered socket.
  if (!room.globe && requiresWaypoint(p, prof, now) && (p.dead || (p.flags & PF.COMBAT) || !atWaypoint(p, 5.1))) {
    p.awaitingLoadout = true;
    return link.no('loadout', 'Visit a waypoint out of combat to sync your weapon and character.');
  }
  p.awaitingLoadout = false; p.brokenWeapon = null;
  p.prof = prof;
  if (!prof.heroes[p.hero]) p.hero = prof.heroes.findIndex(Boolean);
  if (m.open !== undefined) p.open = readOpen(m.open);
  if (m.need !== undefined) p.need = readNeed(m.need, p);
  return room.cast({ t: 'prof', p: p.slot, l: p.look() }, p);
};
/** The player who opened the room sends somebody away. */
SAY.remove = (link, p, room, m, now) => {
  const q = isInt(m.p, 0, room.players.length - 1) ? room.players[m.p] : null;
  if (m.p === p.slot) return bad(link, 'remove');
  if (!q || room.world || room.host !== p || !p.helpB.take(1, now)) return undefined;
  room.bar(q.ip, now);
  room.expel(q, 4002, 'Removed from the room', 'removed', now);
  return undefined;
};
/** The one who looks after the room lets nobody new in, or lets them in again. Who is seated, and their seat keys, stay. */
SAY.door = (link, p, room, m, now) => {
  if (room.world || room.host !== p || !p.helpB.take(1, now)) return undefined;
  if (m.shut !== undefined) room.shut = !!m.shut;
  if (m.fresh) {                                           // a new code: whoever still knows the old one cannot come in with it
    link.hub.rooms.delete(room.code);
    room.code = link.hub.freeCode();
    link.hub.rooms.set(room.code, room);
  }
  room.cast({ t: 'door', room: room.code, shut: room.shut ? 1 : 0 });
  return undefined;
};
SAY.ping = (link, p, room, m, now) => { confirm(p, m.r); if (p.pingB.take(1, now)) link.send({ t: 'pong', c: isNum(m.c, -1e15, 1e15) ? m.c : 0, now: room.time(now) }); };
// A revoked account must reconnect as a guest before talking again.
const canChat = link => !!link && (!link.account || link.chatCheck?.() === true);
const chatKey = link => link.account ? 'account:' + link.account : link.device ? 'device:' + link.device : 'seat:' + link.player.chatId;
const denyChat = link => link.send({t:'no',code:'chat',m:'Chat session expired. Reconnect to chat.'});
// Global is opt-in, and only numeric public worlds participate. Never expose
// room slots, invitation tickets, or account IDs outside their own room.
const publicWorld = room => !!room?.world && Number.isInteger(room.channel);
function hearsSender(p, q, sameRoom, now) {
  const hub = p.link.hub;
  return q !== p && q.ears && canChat(q.link) && !(sameRoom && q.shush.has(p.slot)) &&
    !hub.mutes.has(chatKey(q.link), chatKey(p.link), now) &&
    (q.ip === p.ip || !hub.mutes.has(q.ip, p.ip, now));
}
function rememberRemote(p, q) {
  q.heard ||= new Map();
  q.heard.delete(p.chatId);
  q.heard.set(p.chatId, chatKey(p.link));
  if (q.heard.size > 128) q.heard.delete(q.heard.keys().next().value);
}
function whisper(link, p, room, name, text, now) {
  const no = m => link.send({ t: 'no', code: 'chat', m });
  const target = foldName(name);
  // Do not disclose a public player's channel through direct messages.
  const q=link.hub.handles.get(target);
  const same=q?.link?.room===room;
  const remote=publicWorld(room) && publicWorld(q?.link?.room);
  if (!q?.directChat || (!same && !remote) || !hearsSender(p,q,same,now))
    return no('Private message not sent. Check their name and that chat is on.');
  const local=same && (!room.grid || room.grid.mutual(p,q));
  const direct = { t: 'chat', w: 'direct', m: text };
  if (!local) rememberRemote(p, q);
  q.link.send({ ...direct, n: p.name, ...(local ? { p: p.slot } : { author: p.chatId }) });
  link.send({ ...direct, p: p.slot, n: q.name });
}
SAY.globalMute = (link, p, room, m, now) => {
  if (!publicWorld(room) || !canChat(link) || !p.helpB.take(1, now)) return;
  const sender = p.heard?.get(m.author);
  if (!sender || sender === chatKey(link)) return;
  link.hub.mutes.set(chatKey(link), sender, true, now);
  p.heard.delete(m.author);
  if (m.report === true) link.hub.count('global chat report');
  link.send({ t: 'no', code: 'call', m: m.report === true ? 'Report counted and player muted.' : 'Player muted.' });
};
SAY.chat = (link, p, room, m, now) => {
  if (!canChat(link)) return denyChat(link);
  if (!p.ears) return link.send({t:'no',code:'chat',m:'Turn on chat before sending.'});
  const text = cleanText(m.m, NET.CHAT_MAX);
  if (typeof m.m !== 'string') return bad(link, 'chat');
  if (!p.chatB.take(1, now)) { link.trouble(1, 'chat rate'); return link.send({ t: 'no', code: 'chat', m: 'You are sending messages too fast.' }); }
  if (!text) return undefined;

  const no = (t) => link.send({ t: 'no', code: 'chat', m: t }), rec = link.hub.ip(link.ip, now), friends = m.to === 'friends';
  rec.talk ||= { b: new Bucket(...ADDR_TALK, now), print: '', at: -1e9 }; room.talkB ||= new Bucket(...ROOM_TALK, now);
  if (!rec.talk.b.take(1, now) || !room.talkB.take(1, now)) return no('Too many messages at once. Wait a moment.');
  const direct = mention(text);
  if (direct?.error) return no(direct.error);
  if (m.photo !== undefined) return no('Chat is text only.');
  if (direct?.guide) return no('Refresh to ask Lucas privately.');
  if (direct ? !p.directChat || !direct.body || !direct.name.includes('#') : m.to === 'direct') return no('Use @Name#TAG and a message.');
  const seen = screen(direct ? direct.body : text), mark = print(text);
  if (seen.refused) { link.hub.count('chat refused'); return no(seen.refused); }
  if (rec.talk.print === mark && now - rec.talk.at < SAME_MS) return no('You just said that.');
  if (direct) {
    rec.talk.print = mark; rec.talk.at = now;
    return whisper(link, p, room, direct.name, seen.text, now);
  }
  // Older clients requesting global delivery fail closed.
  if (m.to === 'global') return no('Use nearby chat instead.');
  const secret = !room.world || typeof room.channel === 'string';
  let audience;
  if (room.grid) {
    audience=[...p.visible.values()].filter(q=>room.grid.mutual(p,q) && (!friends||p.band===q.band));
  } else if (friends) {
    audience=[...room.present()].filter(q=>q.band===p.band);
  } else if (secret) {
    audience=[...room.present()];
  } else {
    audience=housemates(room,p) || nearby(room,p,flat);
  }
  const to=audience.filter(q=>hearsSender(p,q,true,now));
  if (!to.length && (!secret || friends)) return no(friends ? 'None of your friends are here. Send them the invite link.' : 'Nobody is near enough to hear you.');
  rec.talk.print = mark; rec.talk.at = now;
  const s = JSON.stringify({ t: 'chat', p: p.slot, m: seen.text, w: friends ? 'friends' : secret ? 'channel' : 'near' });
  for (const q of to) q.link.raw(s);
  return link.raw(s);
};
/** Mute or unmute somebody on the server too, so their words are not even sent. Kept by address, it outlasts a reconnection. */
SAY.hush = (link, p, room, m, now) => {
  const q = isInt(m.p, 0, room.players.length - 1) ? room.players[m.p] : null;
  if (!q || q === p) return undefined;
  if (room.grid && !room.grid.mutual(p,q)) return;
  if (!p.helpB.take(0.25, now)) return undefined;
  if (m.on) p.shush.add(q.slot); else p.shush.delete(q.slot);
  if (q.ip !== p.ip) link.hub.mutes.set(p.ip, q.ip, !!m.on, now);
  return undefined;
};
/** Nearby chat on or off for this player: when off, strangers' words are not sent here at all. */
SAY.ears = (link, p, room, m, now) => { if (!m.on) p.ears = false;
  else if (canChat(link) && p.helpB.take(0.25, now)) {
    p.ears = true;
    p.globalChat = false;
    p.directChat = m.direct === true;
  } };
/** A ready-made phrase: everybody in the room may read these, the client puts the words to the id. */
SAY.say = (link, p, room, m, now) => {
  if (!canChat(link)) return denyChat(link);
  if (!p.ears) return link.send({t:'no',code:'chat',m:'Turn on chat before sending.'});
  if (!PHRASES.includes(m.id)) return bad(link, 'phrase');
  if (!p.emoteB.take(1, now)) return;
  const audience=room.grid ? [p,...p.visible.values()].filter(q=>q===p||room.grid.mutual(p,q)) : publicWorld(room) ? [p,...nearby(room,p,flat)] : room.present();
  for (const q of audience) {
    if (q.ears && canChat(q.link) && !q.shush.has(p.slot) && (q.ip === p.ip || !link.hub.mutes.has(q.ip,p.ip,now)))
      room.tell(q,{t:'say',p:p.slot,id:m.id});
  }
  return undefined;
};
/** Somebody in a shared world asks for a player to go. Enough different people asking bars that address from the world for a while. */
SAY.report = (link, p, room, m, now) => {
  const q = isInt(m.p, 0, room.players.length - 1) ? room.players[m.p] : null;
  if (room.grid && !room.grid.mutual(p,q)) return;
  if (!q || q === p) return bad(link, 'report');
  if (!p.helpB.take(1, now)) return undefined;
  q.reports.add(p.slot); link.hub.count('report');
  if (room.world && reportsEnough(room, q, now, link.hub.opts.voteAfterMs)) { room.bar(q.ip, now); room.expel(q, 4002, 'Removed from the world', 'removed', now); link.hub.tidy(room); }
  return undefined;
};
SAY.emote = (link, p, room, m, now) => {
  if (!EMOTES.includes(m.id)) return bad(link, 'emote');
  if (p.emoteB.take(1, now)) room.cast({ t: 'emote', p: p.slot, id: m.id }, p);
  return undefined;
};
// ---- helping hands: lift a fallen friend, point at a place, call monsters to a decoy ------------------------------------------
addFoes(SAY);                                       // great foes together: src/worlds/dwamptopia/battles/worldboss/referee.js
addHunts(SAY);                                      // big-beast hunts with friends: server/hunts.mjs
addPlay(SAY);                                       // silly games at the Merry Mead: src/mechanics/play/referee.js
addVillages(SAY);                                   // villages on unclaimed land: server/village.mjs
addWilds(SAY);                                      // fighting, feeding and pets: server/wilds.mjs
addCarry(SAY);                                      // who carries what: src/mechanics/carry/relay.js
addShape(SAY);                                      // being a creature: src/shapes/relay.js
addRide(SAY);                                       // everybody's own Cat Horse: src/mechanics/mount/relay.js
addGest(SAY);                                       // gestures, alone and for two: src/mechanics/gestures/relay.js
addCarshiv(SAY);                                    // who holds up Carshiv on the run: src/carshiv/relay.js
addBikes(SAY);                                      // who holds up Ash or Cindy on their bikes: src/riders/relay.js
addFit(SAY);                                        // looks, forged weapons and fishing, as others see them: src/characters/wardrobe/relay.js
addParry(SAY);                                      // parries and the counter they open: server/parry.mjs
addCraft(SAY);                                      // making, mending and breaking: src/worlds/dwamptopia/equipment/craft/referee.js
addHealer(SAY, (x, z) => heightAt(x, z));             // Jichen heals a whole party: server/healer.mjs
addHeals(SAY);                                      // potions and healing skills: server/heals.mjs
addDuel(SAY);                                       // friendly fire between players: server/duel.mjs
addTown(SAY, { hitCap, HIT_RATE });                 // villagers' health: src/townlife/referee.js
addRaise(SAY);                                      // walls, floors, ramps and roofs that snap: server/raise.mjs
addKevins(SAY);                                     // the slime factory and its Kevins: server/kevins.mjs
addStrays(SAY);                                     // Kaya and Toro: server/strays.mjs
addTraps(SAY);                                      // snares, pits and nets: src/trapping/referee.js
addSea(SAY);                                        // skiffs and frozen water: src/worlds/dwamptopia/geography/sailing/referee.js
addInvent(SAY, { ground: heightAt, half: HALF, see: NET.SEE_PLAYER, yard: true });   // inventions that move: src/worlds/dwamptopia/equipment/invent/referee.js
addHours(SAY, inside);                              // time powers and bell yards: server/hours.mjs
addWood(SAY);                                       // felling trees for wood: server/wood.mjs
addVisits(SAY);                                     // guests at home: server/visits.mjs
addBuild(SAY);                                      // shared building in the start area: server/build.mjs
SAY.revive = (link, p, room, m, now) => {
  const q = isInt(m.p, 0, room.players.length - 1) ? room.players[m.p] : null;
  if (!q || q === p) return bad(link, 'revive');
  if (p.dead || !q.here || !q.dead || flat(p.x, p.z, q.x, q.z) > 6 || Math.abs(p.y - q.y) > 6 || !p.liftAt || now - p.liftAt < LIFT_TIME * 750 || !p.helpB.take(1, now)) return undefined;      // on their knees long enough, less what the line loses
  p.liftAt = now; room.cast({ t: 'revive', p: q.slot, by: p.slot });
  return undefined;
};
SAY.mark = (link, p, room, m, now) => {
  if (room.globe) {
    if (!isNum(m.lat,-85,85) || !isNum(m.lon,-180,180) || !inSight(p.geo,m,310) || !p.helpB.take(1,now)) return;
    const mark = { t:'mark', p:p.slot, lat:m.lat, lon:m.lon, y:isNum(m.y,0,500)?m.y:0 };
    for (const q of room.present()) if ((!room.grid || room.grid.mutual(p,q)) && inSight(q.geo,m,480) && !q.shush.has(p.slot) &&
        (p.ip===q.ip || !link.hub.mutes.has(q.ip,p.ip,now))) room.tell(q,mark);
    return;
  }
  if (!inside(m.x, m.z)) return bad(link, 'mark');
  if (p.helpB.take(1, now)) room.cast({ t: 'mark', p: p.slot, x: round(m.x), z: round(m.z) });
  return undefined;
};
SAY.lure = (link, p, room, m, now) => {
  if (!Array.isArray(m.l) || m.l.length > NET.MAX_STATUS || !inside(m.x, m.z)) return bad(link, 'lure');
  if (p.dead || !p.helpB.take(0.5, now) || flat(p.x, p.z, m.x, m.z) > 60) return undefined;
  const by = new Map();
  for (const id of m.l) { const e = reachable(p, room, id), s = e && e.group.sim; if (s && s !== p && s.here && flat(e.x, e.z, m.x, m.z) < 20) by.set(s, [...(by.get(s) || []), e.id]); }
  for (const [s, l] of by) room.tell(s, { t: 'lure', l, x: round(m.x), z: round(m.z) });
  return undefined;
};

// ---- a hero does something: others see it, and hits of that kind are accepted for as long as it can still land them ----------
SAY.act = (link, p, room, m, now) => {
  const k = ACTION_KINDS.includes(m.k) ? m.k : null, h = m.h;
  if (!k || !isInt(h, 0, HERO_IDS.length - 1) || !isNum(m.y, -10, 10) || !isInt(m.i, 0, 7) || (k === 'normal' && m.i >= CHAIN_MAX)) return bad(link, 'act');
  if (m.a !== undefined && !(Array.isArray(m.a) && m.a.length === 3 && inside(m.a[0], m.a[2]) && isNum(m.a[1], -100, 600))) return bad(link, 'act aim');
  const kit = p.prof.heroes[h] && p.prof.heroes[h].kit;      // of the weapon in this hero's hands
  if (!kit) return link.trouble(2, 'act hero');
  if (k === 'normal' && m.i >= kit.chain) return link.trouble(0.5, 'act chain');
  if (p.dead || !p.acts.take(1, now)) return link.trouble(0.5, 'act rate');
  const last = p.used[h][k];
  // cooldowns are counted here too, with a little slack for connections that bunch messages up
  if ((k === 'skill' || k === 'ult') && last !== undefined && now - last < kit[k].gap * 1000 - 400) return link.trouble(1, 'act cooldown');
  p.used[h][k] = now; p.lastAct = now; (p.armed || (p.armed = Object.create(null)))[h + k] = kit;      // an arrow in the air stays an arrow after a change of weapon
  healAct(room, p, k, h, now);
  if (k === 'skill' || k === 'ult') {
    const big = k === 'ult', role = roleOf(p.shape?.s || HERO_IDS[h]);
    const msg = { t: 'power', role, big, p: p.slot, x: p.x, z: p.z };
    for (const q of room.present()) {
      const dist = flat(p.x, p.z, q.x, q.z);
      if (dist > 40 || q.dead) continue;
      const ally = p === q || (dist <= (big ? 24 : 14) && !!p.travelGroup?.has(q));
      room.tell(q, { ...msg, ally });
    }
  }
  raiseAct(room, p, k, h, m, now);
  duelAct(p, k, h, m.i, now);
  const msg = { t: 'act', p: p.slot, k, i: m.i, h, y: round(m.y) };
  if (m.a) msg.a = m.a.map(round);
  const s = JSON.stringify(msg);
  for (const q of room.present()) if (q !== p && flat(p.x, p.z, q.x, q.z) <= NET.SEE_PLAYER) q.link.raw(s);
  return undefined;
};

/** A monster this player may touch right now, or null. */
function reachable(p, room, id) {
  const e = isInt(id, 1, 65535) ? room.byId.get(id) : null;
  return e && e.alive && p.known.has(e.group.id) ? e : null;
}
SAY.hit = (link, p, room, m, now) => {
  if (!Array.isArray(m.l) || m.l.length < 1 || m.l.length > NET.MAX_HITS) return bad(link, 'hit list');
  for (const r of m.l) {
    if (!Array.isArray(r) || r.length !== 9) return bad(link, 'hit row');
    const [id, kind, hero, el, amount, flags, aura, poise, rx] = r;
    if (!isInt(id, 0, 65535) || !isInt(kind, 0, HIT_KINDS.length - 1) || !isInt(hero, 0, HERO_IDS.length - 1) || !isInt(el, 0, ELEMENTS_NET.length - 1) || !isInt(amount, 0, 2 ** 31) ||
      !isInt(flags, 0, 7) || !isInt(aura, -1, ELEMENTS_NET.length - 1) || !isInt(poise, 0, 1000) || !isInt(rx, -1, REACTIONS_NET.length - 1)) return bad(link, 'hit row');
    const e = reachable(p, room, id);
    if (!e) continue;                                    // it died or left a moment ago
    const why = strike(p, room, e, kind, hero, el, amount, flags, aura, poise, rx, now);
    if (why) { p.fix.add(e); if (why !== 'late') link.trouble(why === 'forged' ? 10 : 0.5, 'hit ' + why); }
  }
  return undefined;
};
function strike(p, room, e, kind, hero, el, amount, flags, aura, poise, rx, now) {
  const k = HIT_KINDS[kind], sheet = p.prof.heroes[hero], arms = sheet && ((p.armed && p.armed[hero + k]) || sheet.kit), kit = arms && arms[k];
  if (!sheet) return 'hero';
  if (now < e.invulnT || e.state === ES.dormant || (e.flags & EF.HIDDEN && now - e.hiddenT > 500 && !surfaces(p, room, e, now))) return 'late';
  if (kit) { const at = p.used[hero][k]; if (at === undefined || now - at > kit.life * 1000 + LAG_MS) return 'unannounced'; }
  else if (now - p.lastAct > 30000) return 'unannounced';
  const reach = kit && Number.isFinite(kit.reach) ? kit.reach + e.def.radius + 6 : EFFECT_REACH;
  if (flat(p.x, p.z, e.x, e.z) > reach + (e.placed ? 0 : e.group.reach)) return 'far';
  let h = e.by.get(p);
  if (!h) e.by.set(p, h = { dmg: 0, at: now, b: Object.create(null) });
  const b = h.b[k] || (h.b[k] = new Bucket(HIT_RATE[k][0], HIT_RATE[k][1], now));
  if (!b.take(1, now)) return 'rate';
  const crit = (flags & HIT.CRIT) !== 0 && k !== 'dot' && k !== 'reaction', plain = hitCap(sheet, kind, el, crit, e, arms), cap = plain * counterRoom(p, hero, k, amount, plain, now);
  if (amount > cap * 3) return 'forged';
  let n = Math.round(Math.min(amount, cap));
  if (n < 1) return 'late';
  h.at = now; e.hurtAt = now;
  n = gearBlow(p, hero, n, now, readProfile);             // weapons wear with the blows that count: src/worlds/dwamptopia/equipment/craft/referee.js
  const shielded = e.shield > 0;
  if (shielded) { n = Math.min(n, e.shield); e.shield -= n; } else { n = Math.min(n, e.hp); e.hp -= n; }
  h.dmg += n;
  if (e.shield <= 0 && shielded) { e.aura = 0; aura = 0; }
  else if (shielded) aura = -1;                          // nothing sticks to a shield
  if (aura >= 0) { e.aura = aura; e.auraT = now + C.AURA_DUR * 1000; }
  const f = (crit ? HIT.CRIT : 0) | (flags & HIT.HEAVY) | (shielded ? HIT.SHIELD : 0);
  e.group.hits.push([e.id, p.slot, kind, el, n, f, aura, Math.min(poise, POISE_MAX), rx, e.hp, e.shield, ...pushFor(e, k, !!(f & HIT.HEAVY), poise, shielded, now)]);
  if (e.hp <= 0) room.die(e, p, now, false);
  return null;
}
SAY.sts = (link, p, room, m, now) => {
  if (!Array.isArray(m.l) || m.l.length < 1 || m.l.length > NET.MAX_STATUS) return bad(link, 'status list');
  for (const r of m.l) {
    if (!Array.isArray(r) || r.length !== 4 || !isInt(r[0], 0, 65535) || !isInt(r[1], 0, 63) || !isNum(r[2], 0, 600) || !isNum(r[3], 0, 1e6)) return bad(link, 'status row');
    const e = reachable(p, room, r[0]), cap = statusCap(r[1], p.prof.level);
    if (!e || !cap) continue;
    if (!p.statusB.take(1, now)) { link.trouble(0.5, 'status rate'); break; }
    if (now - p.lastAct > 30000 || flat(p.x, p.z, e.x, e.z) > EFFECT_REACH) continue;
    const dur = Math.min(r[2], cap.dur), power = Math.min(r[3], cap.power);
    e.statuses.set(r[1], { until: now + dur * 1000, power, by: p.slot });
    e.group.sts.push([e.id, r[1], round(dur), round(power), p.slot]);
  }
  return undefined;
};

// ---- only the player who moves a group may say these --------------------------------------------------------------------------
function mine(p, room, id) { const e = reachable(p, room, id); return e && e.group.sim === p ? e : null; }
SAY.foe = (link, p, room, m, now) => {
  const e = mine(p, room, m.e);
  if (!isInt(m.e, 0, 65535) || !isInt(m.i, 0, 31) || !isNum(m.y, -10, 10) || !inside(m.x, m.z) || !isInt(m.s, 0, 2 ** 32 - 1)) return bad(link, 'foe');
  if (!e) return undefined;                              // handed over a moment ago
  if (!e.def.attacks || m.i >= e.def.attacks.length) return e.def.external && m.i < 32 ? relayFoe(room, p, e, m, now) : bad(link, 'foe attack');
  return relayFoe(room, p, e, m, now);
};
/** Something no honest game does to its monsters. Whoever keeps at it moves none for a minute, if anybody else is there to do it. */
function foul(p, room, now, why) {
  p.link.hub.count('monster ' + why);
  p.fouls = Math.max(0, p.fouls - (now - p.foulT) / 2000) + 1; p.foulT = now;
  if (p.fouls >= 8) { p.fouls = 0; p.simBan = now + SIM_BAN_MS; room.assign(now); }
}
const dives = (def) => (def.attacks || []).some((a) => a.kind === 'burrow');
/** May it be out of reach under the ground? While it tunnels, or lying in wait at its own spot. */
const maySink = (e, state, x, z, now) => now < e.burrowT || (e.def.ai === 'lurker' && state === ES.hidden && flat(x, z, e.hx, e.hz) < 8);
/** A blow at a hidden monster. One lying in wait comes up when a hero is this near: if it stays down all the same, it counts as up. */
function surfaces(p, room, e, now) {
  if (now < e.burrowT || flat(p.x, p.z, e.x, e.z) > e.def.aggro) return false;
  if (!e.sinkT) e.sinkT = now;
  if (now - e.sinkT < 1500) return false;
  e.flags &= ~EF.HIDDEN; e.ver++;
  if (e.group.sim && e.group.sim.here) foul(e.group.sim, room, now, 'stays hidden');
  return true;
}
/** Walking home heals only when the fight is really over: it went too far, or nobody who fought it is left within its leash. */
function mayMend(e, now) {
  const leash = e.def.leash || 60;
  if (flat(e.x, e.z, e.hx, e.hz) > leash - 2) return true;
  for (const [p, h] of e.by) if (p.here && !p.dead && !p.away && !(p.flags & PF.BUSY) && now - h.at < 6000 && flat(p.x, p.z, e.hx, e.hz) < leash) return false;
  return true;
}
function relayFoe(room, p, e, m, now) {
  if (!e.acts.take(1, now)) return p.link.trouble(0.5, 'foe rate');
  e.act = m.i; e.actT = now;
  const a = e.def.attacks && e.def.attacks[m.i];
  if (a && a.kind === 'burrow' && now - e.diveT > a.cd * 500) { e.diveT = now; e.burrowT = now + (a.windup + a.active) * 1000 + 1000; }
  raiseFoe(room, e, a, m, now);
  room.castGroup(e.group, { t: 'foe', e: e.id, i: m.i, y: round(m.y), x: round(m.x), z: round(m.z), s: m.s }, p);
  return undefined;
}
/** Has this monster really begun attack i, of this kind, in the last few seconds, and is its cooldown over? */
function readied(e, i, kind, now) {
  const a = isInt(i, 0, 31) && e.def.attacks[i];
  if (!a || a.kind !== kind || e.act !== i || now - e.actT > 8000 || now - (e.cds.get(i) || -1e12) < a.cd * 500) return null;
  e.cds.set(i, now);
  return a;
}
SAY.fuse = (link, p, room, m, now) => {
  const e = mine(p, room, m.e);
  if (e && readied(e, m.i, 'explode', now)) room.die(e, null, now, true);
};
SAY.ward = (link, p, room, m, now) => {
  const e = mine(p, room, m.e);
  if (!e || e.shield > 0 || !e.def.shield) return;
  const a = readied(e, m.i, 'shieldUp', now);
  if (!a) return;
  room.shieldUp(e, a.element && a.element !== 'none' ? a.element : e.def.shield.element, a.hpFrac || 0.5);     // as enemies.js strike()
  room.castGroup(e.group, { t: 'hp', l: [room.hpRow(e)], se: e.shieldEl });
};
SAY.adds = (link, p, room, m, now) => {
  if (!Array.isArray(m.l) || m.l.length > 8) return bad(link, 'adds');
  const e = mine(p, room, m.e), sum = e && isInt(m.i, 0, 31) ? summonOf(e.def, m.i) : null;
  if (!sum || !readied(e, m.i, 'summon', now)) return undefined;
  const g = e.group, left = sum.adds.map((a) => a.count);
  let live = g.members.filter((x) => x.owner === e).length;
  const rows = [];
  for (const r of m.l) {
    if (!Array.isArray(r) || !isInt(r[0], 0, sum.adds.length - 1) || !inside(r[1], r[2])) return bad(link, 'adds row');
    if (live >= sum.max || left[r[0]]-- <= 0 || flat(r[1], r[2], e.x, e.z) > e.def.radius + 12) continue;
    const x = room.spawn(g, enemyDef(sum.adds[r[0]].def), Math.max(1, e.level - 2), r[1], r[2], { owner: e, placed: true });   // two levels below, as enemies.js doSummon
    if (x) { x.state = ES.combat; x.flags = EF.AGGRO; live++; rows.push(room.row(x, now)); }
  }
  if (rows.length) room.castGroup(g, { t: 'mob', g: g.id, sim: p.slot, l: rows, more: 1 });
  return undefined;
};

// ---- calling a monster to practise on (the L key and the try box) -----------------------------------------------------------------
SAY.call = (link, p, room, m, now) => {
  const beast = link.hub.beasts, def = typeof m.d === 'string' ? (Object.hasOwn(beast, m.d) ? beast[m.d] : own(data.ENEMIES, m.d)) : null;
  if (!def || !inside(m.x, m.z)) return bad(link, 'call');
  const refuse = (t) => link.send({ t: 'no', code: 'call', m: t });
  if (!p.callB.take(1, now) || p.dead) return refuse('Not right now.');
  if (flat(m.x, m.z, p.x, p.z) > 45 || heightAt(m.x, m.z) < -1) return refuse('Not there.');
  const mine_ = [...room.groups.values()].filter((g) => g.kind === 'call');
  if (mine_.filter((g) => g.owner === p).length >= 3 || (def.external && [...room.groups.values()].some((g) => g.def === def)) || mine_.length >= 12) return refuse('Enough of those are here already.');
  const sheet = p.prof.heroes[p.hero] || p.prof.heroes.find(Boolean);
  const g = room.addGroup('call:' + room.nextCall++, 'call', m.x, m.z, { owner: p, def, reach: 60 });
  room.spawn(g, def, sheet.level, m.x, m.z, { placed: true, hp: def.hpPerAtk ? Math.max(def.hp, Math.round(sheet.atk * def.hpPerAtk)) : 0 });
  return room.scan(now);
};

// ---- jumps: anywhere on the island ('free'), to a Waylamp, the village, a friend, or a few steps back to safe ground ------------------------------------
// Earth sends geographic positions, not Dream Land's local coordinates.
// Authorize one landing, allowing for the map's safe entrance adjustment.
SAY.travel = (link, p, room, m, now) => {
  if (!room.globe || !isInt(m.id, 1, Number.MAX_SAFE_INTEGER) ||
      !isNum(m.lat, -85.052, 85.052) || !isNum(m.lon, -180, 180)) return bad(link, 'travel');
  const ok = !link.hub.opts.enforceTeleportCooldown || p.tpB.take(1, now);
  if (ok) p.landing = { lat: m.lat, lon: m.lon, until: now + NET.TELEPORT_MS };
  link.send({ t: 'travel', id: m.id, wait: ok ? 0 : Math.max(1, Math.ceil((1 - p.tpB.v) * NET.TELEPORT_MS)) });
};
SAY.tp = (link, p, room, m, now) => {
  if (!inside(m.x, m.z)) return bad(link, 'tp');
  let ok = false;
  if (m.why === 'lamp') ok = WAYPOINTS.some((w) => flat(w.x, w.z, m.x, m.z) < 9);
  else if (m.why === 'home') ok = flat(WORLD.spawn.x, WORLD.spawn.z, m.x, m.z) < 9;
  else if (m.why === 'safe') { const d = Math.min(...p.safes.map((s) => flat(s.x, s.z, m.x, m.z))); ok = d < SAFE_REACH; if (ok) { p.run.fill(now); p.run.v = Math.max(0, p.run.v - d); } }   // back to where it stood, from any distance
  else if (m.why === 'friend') { const q = isInt(m.p, 0, room.players.length - 1) ? room.players[m.p] : null; ok = !!q && q !== p && q.here && flat(q.x, q.z, m.x, m.z) < 9; }
  else if (m.why === 'free') ok = true;
  else return bad(link, 'tp why');
  if (ok && m.why !== 'safe' && link.hub.opts.enforceTeleportCooldown && !p.tpB.take(1, now)) return sendBack(link, p, room, now, true, 1);
  if (!ok) {
    link.trouble(1, 'tp');
    const s = m.why === 'safe' && p.safes[0];              // never back into the deep water it is trying to leave
    if (s) place(p, s.x, Math.max(heightAt(s.x, s.z), -1), s.z);
    return sendBack(link, p, room, now, true, 1);
  }
  place(p, m.x, Math.max(heightAt(m.x, m.z), -1), m.z); p.movedAt = now;
  settle(p, now);                                          // duel.mjs: no blows between players just after a journey
  if (m.why !== 'safe') keepSafe(p, true);
  room.cast({ t: 'tp', p: p.slot, x: round(p.x), y: round(p.y), z: round(p.z) }, p);
  return room.scan(now);
};
function place(p, x, y, z) { p.x = x; p.y = y; p.z = z; }
/** Remember dry ground the hero stands on (player.js keeps its own, a moment behind). */
function keepSafe(p, fresh) {
  if (heightAt(p.x, p.z) < 0.1) return;
  if (fresh) p.safes.length = 0;
  const a = p.safes[1], q = { x: p.x, z: p.z };
  if (p.safes.length > 1 && flat(a.x, a.z, q.x, q.z) < 5) { p.safes[0] = q; return; }     // three places, five metres and more apart
  p.safes.unshift(q); if (p.safes.length > 3) p.safes.pop();
}
function sendBack(link, p, room, now, force, tp) {
  if (!force && now - p.fixAt < 400) return;
  p.fixAt = now;
  link.send({ t: 'fix', x: round(p.x), y: round(p.y), z: round(p.z), ...(tp ? { tp } : {}) });
}
/** The hour of the day, for everybody in the room: only where the server was started for trying things out, never among strangers. */
SAY.time = (link, p, room, m, now) => { if (room.sandbox && isNum(m.h, 0, 23.9999) && p.helpB.take(1, now)) { if (m.h < room.hours) room.day++; room.hours = m.h; room.cast(room.env(now)); } };

// ---- the 15-a-second binary state -----------------------------------------------------------------------------------------------------
function onState(link, p, room, u8, now) {
  const s = decodeState(u8);
  if (!s || !!room.globe !== (s.lat !== undefined)) return bad(link, 'state');
  const silent = now - p.stateAt > SIM_SILENT;
  p.stateAt = now; p.seq = s.seq;
  // A rejected profile must not freeze movement. Keep the last approved hero
  // until the player has walked back to a waypoint and the profile syncs.
  if (!p.prof.heroes[s.hero] && p.awaitingLoadout) s.hero = p.hero;
  if (!p.prof.heroes[s.hero]) return link.trouble(1, 'state hero');
  p.yaw = s.yaw; p.speed = s.speed; p.state = s.state; p.hero = s.hero; p.hp = s.hp; p.flags = s.flags & 127;
  if (p.dead || !(p.flags & PF.LIFT)) p.liftAt = 0; else if (!p.liftAt) p.liftAt = now;
  if (p.dead) settle(p, now);                              // duel.mjs: nor just after getting up
  if (!p.away) p.awayAt = 0; else if (!p.awayAt) p.awayAt = now;
  if (room.globe) {
    s.slot = p.slot; s.flags = p.flags;
    // Preserve row identity across idle refreshes. The sequence number and
    // last contact above still advance. Compare every field sent to peers.
    const prev = p.geo;
    // Don't let raw position packets bypass the trip limit. Ordinary motion
    // and flight can continue between landings, including on a slow link.
    const elapsed = Math.max(0, now - (p.geoAt ?? now));
    if (p.landing && now < p.landing.until && inSight(p.landing, s, 100)) p.landing = null;
    else if (prev && link.hub.opts.enforceTeleportCooldown && !inSight(prev, s, 100 + Math.min(elapsed, 2000) * .35) && !p.tpB.take(1, now)) return;
    p.geoAt = now;
    if (prev && prev.lat === s.lat && prev.lon === s.lon && prev.y === s.y &&
        prev.yaw === s.yaw && prev.speed === s.speed && prev.state === s.state &&
        prev.hero === s.hero && prev.hp === s.hp && prev.flags === s.flags) return;
    if (!inSight(prev, s, .1)) room.busyAt = now;
    if (room.grid) room.grid.move(p,s,now);
    else p.geo = s;
    return;
  }
  const afloat = seaStep(room, p, s, now);                 // skiffs, ice, and nobody walks on water: src/worlds/dwamptopia/geography/sailing/referee.js
  const d = flat(p.x, p.z, s.x, s.z), dy = s.y - p.y, v = dy > 0 ? p.up : p.down;
  p.run.fill(now); v.fill(now);
  const legal = afloat && wallStep(room, p, s) && villageStep(link.hub, p, s, room) && inside(s.x, s.z) && s.y <= MOVE.roof && s.y >= Math.min(heightAt(s.x, s.z), 0) - 2.5 && s.y >= heightAt(s.x, s.z) - 4;
  if (!legal || p.run.v < d || v.v < Math.abs(dy)) { link.trouble(0.5, 'moved too far'); sendBack(link, p, room, now, false); }
  else { p.run.v -= d; v.v -= Math.abs(dy); place(p, s.x, s.y, s.z); p.movedAt = now; if (d > 0.1) room.busyAt = now; if (p.flags & PF.GROUNDED && !(p.flags & PF.COMBAT) && s.y < heightAt(s.x, s.z) + 1.5) keepSafe(p); }
  if (silent) room.scan(now);                              // first words after joining or a pause: may take monsters at once

  for (const r of s.enemies) {
    const e = mine(p, room, r.id);
    if (!e || r.state === ES.dead) continue;
    if (e.def.boss && (!e.group.fighting || r.state === ES.dormant)) continue;            // the server wakes bosses and puts them to sleep
    const g = e.group, leash = (e.def.leash || 60) + g.reach + 20;
    const step = flat(e.x, e.z, r.x, r.z), home = e.placed && flat(r.x, r.z, e.hx, e.hz) < 3;   // slipping home unseen is allowed
    const ground = heightAt(r.x, r.z);
    if (!inside(r.x, r.z) || flat(g.x, g.z, r.x, r.z) > leash || r.y < Math.min(ground, 0) - 3 || r.y > Math.max(ground, 0) + 30) { link.trouble(0.2, 'monster out of bounds'); continue; }
    if (!e.placed) {                                       // first report: the client knows the camp's own spots
      if (step > g.reach + 6) { link.trouble(0.2, 'monster out of camp'); continue; }
      e.placed = true; e.hx = r.x; e.hz = r.z;
    } else if (!home && !e.move.take(step, now)) { link.trouble(0.2, 'monster too fast'); continue; }
    const was = e.state, lurks = e.def.ai === 'lurker';
    let flags = r.flags & 7;
    if ((!lurks && (r.state === ES.hidden || r.state === ES.emerge)) || (e.def.boss && r.state === ES.return)) { foul(p, room, now, 'state'); r.state = ES.combat; }
    if (flags & EF.HIDDEN && !maySink(e, r.state, r.x, r.z, now)) { flags &= ~EF.HIDDEN; if (!lurks && !dives(e.def)) foul(p, room, now, 'hidden'); }
    if (!(flags & EF.HIDDEN)) e.sinkT = 0;
    const target = r.target < room.players.length && room.players[r.target] ? r.target : NO_TARGET;
    if (e.x !== r.x || e.y !== r.y || e.z !== r.z || e.yaw !== r.yaw || was !== r.state || e.flags !== flags || e.target !== target) e.ver++;
    if (flags & EF.HIDDEN && !(e.flags & EF.HIDDEN)) e.hiddenT = now;
    if (r.state === ES.return && was !== ES.return) e.mends = false;       // decided in tick()
    e.x = r.x; e.y = r.y; e.z = r.z; e.yaw = r.yaw; e.state = r.state; e.flags = flags; e.target = target;
    // home again and nobody has touched it on the way: whole again
    if (was === ES.return && (r.state === ES.idle || r.state === ES.hidden) && !e.def.boss) {
      if (now - e.hurtAt > 1500 && (e.mends || mayMend(e, now))) room.restore(e);
      room.castGroup(g, { t: 'hp', l: [room.hpRow(e)], se: e.shieldEl });
    }
  }
  return undefined;
}

// =============================================================================
// Connections and the hub that owns them
// =============================================================================
installEdits(SAY);

class Link {
  constructor(hub, peer, ip, now) {
    this.hub = hub; this.peer = peer; this.ip = ip; this.player = null; this.room = null; this.born = now;
    this.heat = 0; this.heatT = now;
    this.msgs = new Bucket(60, 120, now); this.bytes = new Bucket(40000, 80000, now);
    this.over = false;                                     // this frame is above the message rate: it is read and thrown away
    this.flood = new Bucket(FLOOD[0], FLOOD[1], now); this.late = null; this.backs = 0; this.refused = 0;
    peer.onFrame = (op) => { this.over = !this.msgs.take(1, hub.now()); if (this.over) this.excess(op === 2 ? 1 : FLOOD[2]); return peer.open; };
    peer.onMessage = (d) => this.hear(d);
    peer.onClose = (code) => this.closed(code);
    peer.onError = (err) => hub.fault(err);
  }
  challenge() {
    this.nonce = this.account ? null : randomBytes(24).toString('base64url');
    this.send({ t:'challenge', nonce:this.nonce });
  }
  send(msg) { this.peer.send(JSON.stringify(msg)); }
  raw(data) { this.peer.send(data); }
  no(code, m) { this.send({ t: 'no', code, m }); if (!this.player && ++this.refused >= 10) this.peer.close(4000, 'Too many tries'); }
  slow() { const n = this.peer.backlog; if (n > 1 << 20) this.peer.terminate(); return n > 65536; }
  sit(p, room) {
    if (room.grid) {
      room.grid.remove(p);
      p.visible=new Map();
      p.geo=null;
    }
    p.hub=this.hub;
    this.hub.handles.set(foldName(p.name),p);
    this.player = p; this.room = room; p.link = this; p.ip = this.ip; p.satNow = this.hub.now(); }
  /** More than the rate allows. Positions that piled up behind a bad line are no offence; a flood that goes on ends the connection, not the seat. */
  excess(n) { this.hub.count('flood'); if (this.hub.now() > this.hub.graceT && !this.flood.take(n, this.hub.now())) this.peer.close(1008, 'Too many messages'); }
  /** Count something no honest client does. Enough of it in a short time ends the connection and the seat. */
  trouble(n, why) {
    const now = this.hub.now();
    if (n < 10 && now < this.hub.graceT) return;
    this.heat = Math.max(0, this.heat - ((now - this.heatT) / 1000) * HEAT_COOL) + n; this.heatT = now;
    this.hub.count(why);
    if (this.heat < HEAT_KICK) return;
    const p = this.player, room = this.room;
    if (!p) { this.peer.close(4003, 'Too many bad messages'); return; }
    room.bar(this.ip, now);
    room.expel(p, 4003, 'Too many bad messages', 'removed', now); this.hub.tidy(room);
  }
  hear(d) {
    const now = this.hub.now();
    buildScope(this.room);                                 // ground checks read this room's own land (server/build.mjs)
    const bin = typeof d !== 'string';
    if (!this.over && !this.bytes.take(d.length, now)) { this.over = true; this.excess(bin ? 1 : FLOOD[2]); }
    if (this.over) { if (bin) this.late = d; return; }     // of too many positions only the newest matters: the next tick reads it
    if (bin) { this.late = null; if (this.player) onState(this, this.player, this.room, d, now); else bad(this, 'state before joining'); return; }
    let m;
    try { m = JSON.parse(d); } catch { bad(this, 'not JSON'); return; }
    if (!m || typeof m !== 'object' || Array.isArray(m) || typeof m.t !== 'string') { bad(this, 'not a message'); return; }
    const fn = SAY[m.t], door = m.t === 'make' || m.t === 'join' || m.t === 'back' || m.t === 'any';
    if (!fn) { bad(this, 'unknown message'); return; }
    if (door) {
      if (this.player) { this.no('seated', 'Already in a room.'); return; }
      if (this.nonce) {
        const nonce = this.nonce; this.nonce = null;
        if (now - this.born < 9000) this.device = deviceFor(m.proof, nonce);
      }
      if (m.v !== PROTOCOL) { this.no('version', 'This page is from another version of the game. Reload it.'); return; }
    } else if (!this.player) { if (m.t === 'leave') this.peer.close(1000); else bad(this, 'not in a room'); return; }
    if (this.room?.globe && !globeMessages.has(m.t)) return;
    // Earth shares wardrobe looks only. Keep the normal fit validation and rate limit.
    if (this.room?.globe && m.t === 'fit') {
      if (m.l === undefined) return;
      m = { t: 'fit', l: m.l };
    }
    this.room && (this.room.now = now);
    if (this.room && m.t !== 'ping' && m.t !== 'prof') this.room.busyAt = now;     // a page that only stays open does nothing
    fn(this, this.player, this.room, m, now);
  }
  /** Once a tick: the newest of the positions that came too fast. */
  catchUp(now) { const d = this.late; this.late = null; if (d && this.player && this.peer.open) onState(this, this.player, this.room, d, now); }
  closed(code) {
    this.hub.links.delete(this);
    const p = this.player, room = this.room;
    this.player = null; this.room = null;
    if (!p) return;
    if (code === 1000) room.unseat(p, 'left', this.hub.now()); else room.lost(p, this.hub.now());
    this.hub.tidy(room);
  }
}

export class Hub {
  constructor(opts) {
    this.opts = { maxRooms: 64, maxLinks: 96, maxPerIp: 16, roomsPerIp: 3, idleMs: 1800000, sandbox: false, log: null, beasts: {}, joinRate: null, voteAfterMs: 30000, ...opts };
    // maxPerNet: connections from one wider network (an IPv6 /48) · privateRooms: rooms with a code at once, so that the rest stay for shared worlds
    this.opts.maxPerNet ??= this.opts.maxPerIp * 2; this.opts.privateRooms ??= Math.max(1, this.opts.maxRooms - Math.ceil(this.opts.maxRooms / 4));
    this.earthSeats = this.opts.earthSeats ?? NET.MAX_PLAYERS;
    if (!isInt(this.earthSeats,1,240)) throw new RangeError('Earth seats must fit the wire slot');
    this.beasts = this.opts.beasts;
    this.handles = new Map();
    this.tempNames = temporaryNames();
    this.rooms = new Map(); this.channels = new Map(); this.links = new Set(); this.ips = new Map(); this.mutes = new Mutes(); this.troubles = new Map(); this.faults = 0; this.graceT = 0;
    this.last = this.now(); this.slowest = 0; this.sweepT = 0;
    this.timer = setInterval(() => this.tick(), TICK);
    this.timer.unref();
  }
  // Snapshot only numbered public seats, including reconnect reservations.
  // Cache briefly across viewers. The join handler still authorizes every seat.
  channelCounts(res,globe){
    const now=Date.now(),key=globe?'earthCounts':'dreamCounts';
    if(!this[key]||this[key].until<=now){
      const capacity=globe?this.earthSeats:NET.ROOM_SEATS;
      const seats=Array.from({length:PUBLIC_CHANNELS},(_,i)=>{
        const room=this.channels.get(channelKey(i+1,globe));
        if(!room)return this.rooms.size>=this.opts.maxRooms?-1:0;
        return room.shut?-1:room.players.filter(Boolean).length;
      });
      this[key]={until:now+1000,body:JSON.stringify({capacity,seats,full:this.links.size>=this.opts.maxLinks})};
    }
    res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store','Cross-Origin-Resource-Policy':'same-origin'});
    res.end(this[key].body);
  }
  now() { return performance.now(); }
  releaseName(p) {
    const key=foldName(p.name);
    if (this.handles.get(key)===p) this.handles.delete(key);
  }
  publicName(link, raw, except) {
    const profile = link.account && this.opts.profileOf?.(link.account);
    const main = profile?.main || (validPlayerName(raw) ? raw : 'Warden');
    const taken = key => this.handles.has(key) && this.handles.get(key)!==except;
    // Standalone rooms may have a transport identity for chat without
    // a saved World profile. Only a profile provider can issue reserved
    // handles. Hosted rooms always supply one and fail closed on bad data.
    if (link.account && this.opts.profileOf) {
      if (!profile?.tag || /^trav$/i.test(profile.tag)) return null;
      const name = main + '#' + profile.tag;
      return taken(foldName(name)) ? null : name;
    }
    const active = {has:key=>taken(key+'#trav')};
    const device = profile ? null : link.device;
    const guest = this.opts.guestName?.(device,main,active) ?? this.tempNames(device,main,active);
    return guest + '#TRAV';
  }
  note(text) { if (this.opts.log) this.opts.log(text + ' (rooms ' + this.rooms.size + ', connections ' + this.links.size + ')'); }
  count(why) { this.troubles.set(why, (this.troubles.get(why) || 0) + 1); }
  fault(err) { this.faults++; if (this.faults <= 20) console.error('[server]', err); }
  // ---- per address: how often rooms may be opened and codes tried
  ip(ip, now) { let r = this.ips.get(ip); if (!r) this.ips.set(ip, r = { links: 0, make: new Bucket(0.2, 12, now), tries: new Bucket(0.4, 24, now), back: new Bucket(0.5, 8, now), join: this.opts.joinRate ? new Bucket(...this.opts.joinRate, now) : null, at: now }); r.at = now; return r; }
  /** Coming back to a kept seat: counted per address, because every new connection starts with fresh allowances of its own. */
  backs(ip, now) { return this.ip(ip, now).back.take(1, now); }
  makes(ip, now) { return this.ip(ip, now).make.take(1, now); }
  tries(ip, now) { return this.ip(ip, now).tries.take(1, now); }
  tryOk(ip) { const b = this.ip(ip, this.now()).tries; b.v = Math.min(b.burst, b.v + 1); }     // a right answer costs nothing
  freeCode() {
    for (;;) { let c = ''; for (let i = 0; i < NET.CODE_LEN; i++) c += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]; if (!this.rooms.has(c)) return c; }
  }
  /** Rooms still open that this address opened. */
  roomsOf(ip) { let n = 0; for (const r of this.rooms.values()) if (r.opener === ip) n++; return n; }
  /** This address has opened all the rooms it may, or its wider network (addr.mjs netKey) twice as many. */
  roomsFull(ip) {
    const net = netKey(ip); let near = 0;
    if (net) for (const r of this.rooms.values()) if (netKey(r.opener) === net) near++;
    return this.roomsOf(ip) >= this.opts.roomsPerIp || near >= this.opts.roomsPerIp * 2;
  }
  privateRooms() { let n = 0; for (const r of this.rooms.values()) if (!r.world || r.privateParty) n++; return n; }
  /** Room for one more connection from this address? Counted per address, per wider network, and with joinRate per second as well.
   *  When every place is taken, a connection that has sat in no room for a moment makes way: it holds a place and plays nowhere. */
  admits(ip) {
    const o = this.opts, now = this.now(), r = this.ips.get(ip), net = netKey(ip);
    if (r && r.links >= o.maxPerIp) return false;
    if (net) { let n = 0; for (const l of this.links) if (l.net === net) n++; if (n >= o.maxPerNet) return false; }
    if (o.joinRate && !this.ip(ip, now).join.take(1, now)) { this.count('connections too fast'); return false; }
    if (this.links.size >= o.maxLinks) {
      let idle = null; for (const l of this.links) if (!l.player && now - l.born > ROOMLESS_MS && (!idle || l.born < idle.born)) idle = l;
      if (idle) { this.count('made way'); idle.peer.close(4000, 'No room chosen'); }
    }
    return this.links.size < o.maxLinks;
  }
  add(peer, ip) {
    const now = this.now(), rec = this.ip(ip, now), link = new Link(this, peer, ip, now);
    link.net = netKey(ip);
    rec.links++; peer.socket.once('close', () => { rec.links--; });
    this.links.add(link);
    return link;
  }
  tidy(room) {
    if (!room.players.some(Boolean) && this.rooms.delete(room.code)) {
      if (room.world) this.channels.delete(channelKey(room.channel, room.globe));
      buildKeep(room, this, true); this.note('room closed');
    }
  }
  tick() {
    const now = this.now(), gap = now - this.last, dt = Math.min(1000, gap);
    this.last = now;
    if (gap > STALL_MS) {                                  // the whole server stood still: everybody gets that time back
      this.graceT = now + GRACE_MS; this.sweepT = 0;
      for (const l of this.links) { l.msgs.credit(gap); l.bytes.credit(gap); }
      for (const room of this.rooms.values()) room.busyAt += gap;
      for (const room of this.rooms.values()) for (const p of room.seated()) { for (const b of [p.run, p.up, p.down]) b.credit(gap); p.stateAt += gap; p.satNow += gap; if (!p.here) p.lostAt += gap; }
    }
    for (const l of [...this.links]) if (l.late) { try { buildScope(l.room); l.catchUp(now); } catch (err) { this.fault(err); } }
    for (const room of [...this.rooms.values()]) {
      buildScope(room);
      try { room.tick(now, dt); } catch (err) { this.fault(err); }
      this.tidy(room);
    }
    buildScope(null);
    this.sweepT += dt;
    if (this.sweepT > 2500) {
      this.sweepT = 0;
      for (const room of this.rooms.values()) buildKeep(room, this);
      const wall = Date.now();
      for (const l of [...this.links]) {
        if (wall - l.peer.lastSeen > 15000) l.peer.terminate();             // the line is dead: its seat is kept
        else if (!l.player && now - l.born > 15000) l.peer.close(4000, 'No room chosen');
        else if (wall - l.peer.lastSeen > 2000 || !l.peer.rtt) l.peer.ping();
      }
      for (const [ip, r] of this.ips) if (!r.links && now - r.at > 120000) this.ips.delete(ip);
      this.mutes.sweep(now);
      for (const room of [...this.rooms.values()]) {       // nobody has moved, spoken or fought here for a long time: the room closes
        if (now - room.busyAt < this.opts.idleMs) continue;
        for (const p of [...room.seated()]) room.expel(p, 4004, 'Nobody played here for a long time', 'left', now);
        this.tidy(room);
      }
    }
    this.slowest = Math.max(this.slowest, this.now() - now);
  }
  stats() {
    return { rooms: this.rooms.size, players: [...this.rooms.values()].reduce((n, r) => n + r.players.filter(Boolean).length, 0), connections: this.links.size,
      monsters: [...this.rooms.values()].reduce((n, r) => n + r.byId.size, 0), faults: this.faults, slowestTickMs: Math.round(this.slowest * 100) / 100, troubles: Object.fromEntries(this.troubles) };
  }
  close() {
    clearInterval(this.timer);
    for (const room of this.rooms.values()) buildKeep(room, this, true);
    for (const l of [...this.links]) l.peer.close(1001, 'Server is closing');
    this.rooms.clear(); this.channels.clear(); this.handles.clear();
  }
}
