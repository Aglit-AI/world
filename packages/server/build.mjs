// Shared building on the server (BUILD.md): the start area and the open land. Each room has its own land: it starts from the
// default map, every change is checked here and sent to the players in that room only, and no room can change another room or the
// default. Only the owner's own export becomes the default (tools/map-default.mjs). A shared world's land is kept when its last
// player leaves and comes back with the next one (server/landbook.mjs); a private room's land goes with the room.
// A change is only data from a fixed list (cleanOp in src/buildings/construction/map.js): no code, addresses or files from players.
import { createMap, BUILD_LIMIT, reasonOf } from '#game/buildings/construction/map.js';
import { tileNo, numUnder } from '#game/buildings/construction/area.js';
import { TERRAIN } from '#game/core.js';
import { animal, herd, nearFarm } from '#game/worlds/dwamptopia/creatures/wildlife/pasture.js';
import { defaultMap } from './landdefault.mjs';
import { takeLand, putLand, flushLand } from './landbook.mjs';

/** reach: metres from a change its builder may stand · versions/versionMs: earlier states each room keeps, at most one per quiet spell
 *  farMs: a player who tries to build too far away is sent the true land at most this often
 *  roomRate/roomBurst: changes a second for one room · workMs/workBurst: milliseconds of processor time for building, a second, for the whole server. */
export const BUILD = Object.freeze({ reach: 60, versions: 10, versionMs: 30000, farMs: 500, roomRate: 60, roomBurst: 120, workMs: 250, workBurst: 1000 });

class Tokens {
  constructor(rate, burst, now) { this.rate = rate / 1000; this.burst = burst; this.v = burst; this.t = now; }
  fill(now) { if (now > this.t) { this.v = Math.min(this.burst, this.v + (now - this.t) * this.rate); this.t = now; } }
  take(n, now) { this.fill(now); if (this.v < n) return false; this.v -= n; return true; }
  has(now) { this.fill(now); return this.v > 0; }
}

// ---- the default map and each room's own land -----------------------------------------------------------------------------
let base = null, here = null, seq = 0;
const work = new WeakMap();             // hub -> Tokens: building work for the whole server
/** What building cost this server so far: changes run, milliseconds spent, the slowest one, and refusals for load. */
export const buildStats = { n: 0, ms: 0, max: 0, slow: 0, busy: 0 };
/** The default map every room starts from. It never changes while the server runs. */
export function buildBase() {
  if (base) return base;
  base = createMap();
  const own = defaultMap(); if (own) base.load(own);
  // The server's ground checks (movement, falls) read the land of the room being handled (buildScope), else the default.
  for (const t of base.tiles) { const n = t.n, tile = () => (here && here.bld ? here.bld.map : base).tiles[n]; TERRAIN.patches.push({ x0: t.x0, z0: t.z0, x1: t.x1, z1: t.z1, bld: true, at: (x, z) => tile().plot.heightAt(x - t.x0, z - t.z0), waterAt: (x, z) => tile().plot.waterAt(x - t.x0, z - t.z0) }); }
  const spot = (t) => (t.gate ||= { x0: t.x0, z0: t.z0, x1: t.x1, z1: t.z1, at: (x, z) => t.plot.heightAt(x - t.x0, z - t.z0), waterAt: (x, z) => t.plot.waterAt(x - t.x0, z - t.z0) });
  TERRAIN.open = (x, z) => { const t = (here && here.bld ? here.bld.map : base).at(numUnder(x, z)); return t ? spot(t) : null; };
  return base;
}
/** Which room the server is handling now, so ground checks use that room's land. rooms.mjs calls it before a room's messages and tick. */
export function buildScope(room) { here = room || null; }
/** This room's land, made on its first change; until then the default. */
const landOf = (room) => (room.bld ? room.bld.map : buildBase());
function own(room) {
  if (!room.bld) { const map = createMap(); map.load(buildBase().save()); room.bld = { map, farm: herd(), farmDirty: false, versions: [], verAt: -1e15, rate: null, kept: map.rev }; }
  return room.bld;
}
/** Before a change after a quiet spell: keep how the land looked, to go back to. */
function keep(b, now) {
  if (now - b.verAt < BUILD.versionMs) { b.verAt = now; return; }
  b.verAt = now; b.versions.push({ rev: b.map.rev, at: Date.now(), data: b.map.save() });
  if (b.versions.length > BUILD.versions) b.versions.shift();
}
/** Earlier states of this room's land, newest first: [{ rev, at }]. */
export const versions = (room) => (room.bld ? room.bld.versions.map((v) => ({ rev: v.rev, at: v.at })).reverse() : []);
/** Forget everything (tests). */
export function buildReset() { TERRAIN.patches = TERRAIN.patches.filter((p) => !p.bld); TERRAIN.open = null; base = null; here = null; }

// ---- who may build where ----------------------------------------------------------------------------------------------------
/** Shaping the land is open to everybody, in shared worlds too, unless a server is started with buildWorlds: false. */
export const buildOpen = (room, hub) => !room.world || !!hub.opts.sandbox || hub.opts.buildWorlds !== false;
/** Where an op happens, in world metres, or null. */
function spot(t, op) {
  const q = op.x !== undefined ? [op.x, op.z] : Array.isArray(op.a) ? op.a : Array.isArray(op.pts) ? op.pts[0] : null;
  return Array.isArray(q) && Number.isFinite(+q[0]) && Number.isFinite(+q[1]) ? [t.x0 + +q[0], t.z0 + +q[1]] : null;
}
/** Undo history belongs to one player in one room: a key no other seat, room or later player ever gets. */
const keyOf = (p) => (p.bldKey ||= 'p' + ++seq);

// ---- what is sent ---------------------------------------------------------------------------------------------------------------
const who = (room) => [...room.present()].filter((q) => q.bldOn).map((q) => q.slot);
/** The packed land of a map, made again only after it changed: asking twice costs nothing. */
const packed = new WeakMap();
const setsOf = (m) => { let c = packed.get(m); if (!c || c.rev !== m.rev) packed.set(m, (c = { rev: m.rev, sets: m.all() })); return c.sets; };
/** This room's whole land, whether building is open here, and who is building. */
const whole = (room, hub) => { const m = landOf(room); return { t: 'bldmap', farm: room.bld?.farm || herd(), rev: m.rev, on: buildOpen(room, hub) ? 1 : 0, who: who(room), sets: setsOf(m) }; };
/** Right after 'welcome': the room's land once. */
export function buildWelcome(room, p, hub) {
  if (room.bld && p.bldKey) room.bld.map.forget(p.bldKey);
  p.bldKey = null; p.bldOn = false;
  if (room.world && !room.bld && !room.landAsked) { room.landAsked = true; const was = takeLand(hub, room); if (was) { const b = own(room); b.map.load(was); b.farm = herd(was.farm); b.kept = b.map.rev; } }
  room.tell(p, whole(room, hub));
}
export function buildUnseat(room, p) {
  if (room.bld && p.bldKey) room.bld.map.forget(p.bldKey);
  p.bldKey = null;
  if (p.bldOn) { p.bldOn = false; room.cast({ t: 'bldwho', p: p.slot, on: 0 }); }
}
/** From the hub: a shared world's land is written down now and then and when the world closes. Private rooms never are. */
export function buildKeep(room, hub, closing = false) {
  if (!room.world) return;
  const b = room.bld;
  if (!b || (b.map.rev === b.kept && !b.farmDirty)) {
    if (closing) flushLand(hub);
    return;
  }
  if (putLand(hub, room, { ...b.map.save(), farm: b.farm }, closing)) {
    b.kept = b.map.rev; b.farmDirty = false;
  }
}
const no = (link, code) => link.send({ t: 'bldno', code, m: reasonOf(code) || (code === 'off' ? 'Building is off in this world.' : code === 'far' ? 'Come closer to build there.' : code === 'slow' ? 'Slow down a little.' : code === 'busy' ? 'Many people are building right now. Try again in a moment.' : 'Not possible.') });
/** Ground that changed, to everyone in this room (the builder too: the server's word is final). */
const share = (room, p, m, sets) => { if (sets.length) room.cast({ t: 'bldset', by: p.slot, rev: m.rev, sets }); };
/** Refused for load (too fast, server busy): say so once, and send the sender what really is there, also after the last refused change. */
function hold(link, p, room, hub, code) { buildStats[code]++; if (!p.bldHeld) { p.bldHeld = true; no(link, code); } correct(link, p, room, hub, hub.now()); }
/** Too far away or refused for load: the builder's own game has to go back to the true land. It is sent at once, then at most every BUILD.farMs, the last time after the last try. */
function correct(link, p, room, hub, now) {
  if (p.bldFarT) return;
  const go = () => { p.bldFarT = null; if (link.peer.open && room.players[p.slot] === p) { p.bldFarAt = hub.now(); link.send(whole(room, hub)); } };
  const ms = (p.bldFarAt ?? -1e15) + BUILD.farMs - now;
  if (ms <= 0) go(); else { p.bldFarT = setTimeout(go, ms); p.bldFarT.unref?.(); }
}
/** Processor time used so far, in ms. Not the clock: on a busy computer one builder's waiting would count as work and shut everybody out. */
const cpu = () => { const c = process.threadCpuUsage ? process.threadCpuUsage() : process.cpuUsage(); return (c.user + c.system) / 1000; };
/** Building work for the whole server, in milliseconds of processor time. A test server may set opts.buildWork = [ms a second, burst]. */
const workOf = (hub, now) => {
  let w = work.get(hub);
  if (!w) { const o = Array.isArray(hub.opts.buildWork) ? hub.opts.buildWork : [BUILD.workMs, BUILD.workBurst]; work.set(hub, (w = new Tokens(o[0], o[1], now))); }
  return w;
};
/** Run one change under the limits: per player, per room and for the whole server. */
function limited(link, p, room, now, cost, fn) {
  const hub = link.hub, b = own(room), w = workOf(hub, now);
  p.bldB ||= new Tokens(BUILD_LIMIT.rate, BUILD_LIMIT.burst, now);
  b.rate ||= new Tokens(BUILD.roomRate, BUILD.roomBurst, now);
  if (!p.bldB.take(cost, now) || !b.rate.take(cost, now)) return hold(link, p, room, hub, 'slow');
  if (!w.has(now)) return hold(link, p, room, hub, 'busy');
  p.bldHeld = false;
  const a = cpu(), r = fn(b), ms = cpu() - a;
  w.v -= ms;                                                     // what it really cost; it may go below zero, then everybody waits
  buildStats.n++; buildStats.ms += ms; buildStats.max = Math.max(buildStats.max, ms);
  return r;
}

export function addBuild(SAY) {
  buildBase();
  /** { n, op } one land op in tile n · { s: 1 | 0 } a stroke starts or ends · { open: 1 | 0 } the build view opened or closed · { want: 1 } send the whole land again. */
  SAY.bld = (link, p, room, m, now) => {
    const hub = link.hub;
    if (m.want === 1) {
      p.bldB ||= new Tokens(BUILD_LIMIT.rate, BUILD_LIMIT.burst, now);
      if (p.bldB.take(10, now)) link.send(whole(room, hub));
      return undefined;
    }
    if (m.open === 0 || m.open === 1) {
      const on = m.open === 1 && buildOpen(room, hub);
      if (on !== !!p.bldOn) { p.bldOn = on; room.cast({ t: 'bldwho', p: p.slot, on: on ? 1 : 0 }); }
      if (!on && room.bld && p.bldKey) room.bld.map.end(p.bldKey);
      return undefined;
    }
    if (!buildOpen(room, hub)) return no(link, 'off');
    if (m.pen !== undefined) {
      const q = animal(m.animal);
      if (!q || !Number.isInteger(m.pen) || m.pen < 0 || m.pen >= 4) return link.trouble(2, 'pasture');
      if (p.dead || !nearFarm(p)) return no(link, 'far');
      return limited(link, p, room, now, 8, (b) => {
        const prev = b.farm[m.pen];
        if (prev.k === q.k && prev.b === q.b) return;
        b.farm = b.farm.slice(); b.farm[m.pen] = q; b.farmDirty = true;
        room.cast({ t: 'bldset', by: p.slot, farm: b.farm });
      });
    }
    if (m.s === 1) { own(room).map.begin(keyOf(p)); return undefined; }
    if (m.s === 0) { if (room.bld) room.bld.map.end(keyOf(p)); return undefined; }
    const t = tileNo(m.n);
    if (!t || !m.op || typeof m.op !== 'object') return link.trouble(2, 'build');
    const at = spot(t, m.op);
    if (!at) return link.trouble(2, 'build');                    // a change that is nowhere: no game of ours sends that
    if (p.dead || Math.hypot(at[0] - p.x, at[1] - p.z) > BUILD.reach) {
      p.bldB ||= new Tokens(BUILD_LIMIT.rate, BUILD_LIMIT.burst, now);
      if (!p.bldB.take(1, now)) return hold(link, p, room, hub, 'slow');
      no(link, 'far'); return correct(link, p, room, hub, now);
    }
    return limited(link, p, room, now, 1, (b) => {
      keep(b, now);
      const r = b.map.apply(keyOf(p), m.n, m.op);
      if (r.sets.length) share(room, p, b.map, r.sets);
      else if (r.code) no(link, r.code);                        // the same check runs in the game first, so its view did not change either
    });
  };
  /** { redo: 0 | 1 } undo or redo one of this player's own steps in this room. */
  SAY.bldundo = (link, p, room, m, now) => {
    if (!buildOpen(room, link.hub)) return no(link, 'off');
    return limited(link, p, room, now, 2, (b) => {
      const k = keyOf(p), r = m.redo === 1 ? b.map.redo(k) : b.map.undo(k);
      if (r.sets.length) share(room, p, b.map, r.sets);
      link.send({ t: 'bldsteps', undo: b.map.canUndo(k) ? 1 : 0, redo: b.map.canRedo(k) ? 1 : 0 });
    });
  };
}
