// =============================================================================
// townlife/referee.js - villagers' health in a shared world, decided by the server. Loaded by server/rooms.mjs. Pure: no three.js, no DOM.
//
// Client says:  vh {i, k, h, el, n, f, y}   my hero h hit villager i with action kind k: n damage, f 1 when critical, y where the blow pushes
// Server says:  vh {a: 'all', l}            to a newcomer: [[villager, health, ms until they are back or 0]], only those who are not well
//               vh {a: 'hit', i, hp, d, p, f}   p took d, hp is left      vh {a: 'down', i, p, d, ms}   they fell, back in ms
//               vh {a: 'run', i, y, p}      a child was hit: unharmed, runs off that way
//               vh {a: 'mend', l}           [[villager, health]]          vh {a: 'back', l}   [villager]: here again, well
//               vh {a: 'saw', i, p, l, s, c, ms}   p killed i: l come after p, s only shout, c are children and run; over in ms at the latest
//               vh {a: 'calm', p, w, l, s}  it is over (w: time, away, beaten, fell, gone)
// Client says:  vh {b: 1}                   I have taken a fair beating: enough
// The limits are those for monsters (server/rules.mjs): the move was announced, reaches that far, and is not stronger than the gear allows.
// Children cannot be hurt, whatever a page says. Nothing is paid for a villager.
// =============================================================================
import { PLACE as LANDMARKS } from '../../geography/lands/lands.js';
import { FOUNDERS, MARKETS, residents } from '../../geography/lands/residents.js';
import { HERO_IDS, NPCS } from '../../content/data.js';
import { ELEMENTS_NET, HIT_KINDS } from '../../../../net/protocol.js';
import { Town, isYoung } from './rules.js';
import { Justice, isBrave } from './witness.js';
import { RIDERS, lateNow } from '../riders/relay.js';
import { rideAt } from '../riders/loop.js';

let FOLK = [], day = null;                            // the newer townsfolk (src/folk/), when this copy of the game has them
const folk = (file) => import(new URL('../folk/' + file, import.meta.url).href);
try { FOLK = (await folk('cast.js')).PEOPLE; day = await folk('day.js'); } catch (e) { FOLK = []; if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; }

const LAG_MS = 2000, STRAY = 12, EFFECT = 30, ROAM = 45;   // STRAY: metres somebody may stand from their post; ROAM: somebody who walks about
const whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const LUCAS = { id: 'lucas_npc', x: -17.2, z: 316.4 };      // put into the village by wardrobe/meet.js
/** id -> { child, x, z } or, for somebody who walks about, { child, plan }. */
const PLACE = new Map();
for (const d of [...Object.values(NPCS), LUCAS]) if (!PLACE.has(d.id)) PLACE.set(d.id, { id: d.id, child: isYoung(d), brave: isBrave(d), x: d.x, z: d.z, yaw: d.yaw || 0 });
// Earth registers these after terrain creation in the browser. Keep the room
// authoritative for their positions and age without loading any renderer.
const shores = [...Object.entries(FOUNDERS).map(([id,p]) => ({ id,...p })),
  ...Object.keys(MARKETS).flatMap(land => residents(land,LANDMARKS))];
for (const p of shores) PLACE.set(p.id, { ...p, child:isYoung(p), brave:false });
for (const p of FOLK) if (!PLACE.has(p.id)) PLACE.set(p.id, { id: p.id, child: isYoung(p), brave: isBrave(p), plan: day.planOf(p) });
// People with a folder of their own, when this copy of the game has them. They stay within STRAY of their place.
for (const [file, name] of [['mikelex', 'MIKELEX'], ['healer', 'JICHEN']]) {
  try { const m = (await import(new URL('../' + file + '/who.js', import.meta.url).href))[name]; PLACE.set(m.id, { id: m.id, child: isYoung(m), brave: isBrave(m), x: m.x, z: m.z, yaw: m.yaw || 0 }); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; }
}
// Carshiv runs all day: where they are follows from the clock and from how late they are (src/carshiv/).
try {
  const { CARSHIV: k } = await import('../carshiv/who.js'), { runAt } = await import('../carshiv/run.js'), { lateNow } = await import('../carshiv/relay.js');
  const run = (room, now) => { const t = room.carshiv, w = runAt(room.day || 1, room.hours, t ? lateNow(t.l, t.h, now - t.at) : 0); return w.on ? { id: k.id, child: false, brave: false, x: w.x, z: w.z, yaw: w.yaw } : null; };
  PLACE.set(k.id, { id: k.id, child: isYoung(k), brave: false, x: k.home.x, z: k.home.z, yaw: k.home.yaw, run });
} catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; }

/** Where the plan puts somebody now. A rider who was held up is behind the clock, by as much as riders/relay.js knows. */
function spot(room, v, wet, now) {
  if (!v.plan.ride) return day.whereAt(v.plan, room.hours, wet);
  const b = room.bikes && room.bikes[RIDERS.indexOf(v.id)], w = rideAt(v.plan.ride, room.hours, b ? lateNow(b.l, b.h, now - b.at) : 0);
  return { x: w.x, z: w.z, yaw: w.yaw, inside: w.phase === 'in' };
}
/** Metres from the player to where this villager can be. */
function away(room, p, v, now) {
  if (v.run) { const w = v.run(room, now); return w ? Math.max(0, Math.hypot(p.x - w.x, p.z - w.z) - STRAY) : Infinity; }
  if (!v.plan) return Math.max(0, Math.hypot(p.x - v.x, p.z - v.z) - STRAY);
  let d = Infinity;
  for (const wet of [0, 1, 2]) { const w = spot(room, v, wet, now); d = Math.min(d, Math.hypot(p.x - w.x, p.z - w.z)); }
  return Math.max(0, d - ROAM);
}
const townOf = (room) => room.town || (room.town = { t: new Town([...PLACE.values()]), j: new Justice(), at: 0 });
/** Where somebody is now, as well as the server knows, or null when they are indoors. */
function stands(room, v, now) {
  if (v.run) return v.run(room, now);
  if (!v.plan) return v;
  const w = spot(room, v, 0, now); return w.inside ? null : { id: v.id, child: v.child, brave: v.brave, x: w.x, z: w.z, yaw: w.yaw };
}
function* upAndAbout(room, now) { for (const v of PLACE.values()) if (!room.town.t.down(v.id, now)) { const w = stands(room, v, now); if (w) yield w; } }

/** rules: { hitCap, HIT_RATE } of server/rules.mjs */
export function addTown(SAY, { hitCap, HIT_RATE }) {
  const pays = (p, name, per, most, now) => {
    const all = p.townB || (p.townB = Object.create(null)), b = all[name] || (all[name] = { n: most, at: now });
    b.n = Math.min(most, b.n + Math.max(0, now - b.at) / 1000 * per); b.at = now;
    if (b.n < 1) return false;
    b.n--; return true;
  };
  SAY.vh = (link, p, room, m, now) => {
    if (m.b === 1) {
      if (!pays(p, 'enough', 0.5, 2, now)) return link.trouble(0.5, 'villager rate');
      const over = room.town && room.town.j.end(p.slot, 'beaten'); if (over) room.cast({ t: 'vh', a: 'calm', ...over });
      return undefined;
    }
    if (typeof m.i !== 'string' || m.i.length > 40 || !whole(m.k, 0, HIT_KINDS.length - 1) || !whole(m.h, 0, HERO_IDS.length - 1) || !whole(m.el, 0, ELEMENTS_NET.length - 1) ||
      !whole(m.n, 1, 2 ** 31) || (m.f !== 0 && m.f !== 1) || !(typeof m.y === 'number' && m.y >= -10 && m.y <= 10)) return link.trouble(10, 'villager hit');
    const v = PLACE.get(m.i), k = HIT_KINDS[m.k], sheet = p.prof.heroes[m.h], arms = sheet && ((p.armed && p.armed[m.h + k]) || sheet.kit), kit = arms && arms[k];
    if (!v) return link.trouble(0.1, 'villager unknown');                 // a page newer than this server
    if (!p.here || p.dead || p.away) return undefined;
    if (!sheet) return link.trouble(1, 'villager hit hero');
    if (kit) { const at = p.used[m.h][k]; if (at === undefined || now - at > kit.life * 1000 + LAG_MS) return link.trouble(0.5, 'villager hit unannounced'); }
    else if (now - p.lastAct > 30000) return link.trouble(0.5, 'villager hit unannounced');
    if (away(room, p, v, now) > (kit && Number.isFinite(kit.reach) ? kit.reach + 2 : EFFECT)) return link.trouble(0.5, 'villager hit far');
    if (!pays(p, k + m.i, HIT_RATE[k][0], HIT_RATE[k][1], now)) return link.trouble(0.5, 'villager hit rate');
    if (v.child) { if (pays(p, 'run', 0.5, 2, now)) room.cast({ t: 'vh', a: 'run', i: m.i, y: Math.round(m.y * 100) / 100, p: p.slot }); return undefined; }
    const cap = hitCap(sheet, m.k, m.el, m.f === 1, { def: {}, defense: 0 }, arms);
    if (m.n > cap * 3) return link.trouble(10, 'villager hit forged');
    const r = townOf(room).t.hit(m.i, p.slot, Math.min(m.n, cap), sheet.level, k, now);
    if (!r) return undefined;
    if (!r.fell) return room.cast({ t: 'vh', a: 'hit', i: m.i, hp: r.hp, d: r.d, p: p.slot, f: m.f });
    room.cast({ t: 'vh', a: 'down', i: m.i, p: p.slot, d: r.d, ms: 0 });
    const at = v.plan || v.run ? { id: v.id, x: p.x, z: p.z } : v, saw = room.town.j.fell(at, p.slot, upAndAbout(room, now), now);      // somebody who walks about fell where the culprit stands
    return saw ? room.cast({ t: 'vh', a: 'saw', ...saw }) : undefined;
  };
}
export function townWelcome(room, p, now) {
  const { t, j } = townOf(room); room.tell(p, { t: 'vh', a: 'all', l: t.rows(now) });
  for (const saw of j.rows(now)) room.tell(p, { t: 'vh', a: 'saw', ...saw });
}
export function townUnseat(room, p) {
  if (!room.town) return;
  room.town.t.leave(p.slot);
  const over = room.town.j.end(p.slot, 'gone'); if (over) room.cast({ t: 'vh', a: 'calm', ...over });
}
export function townTick(room, now) {
  const r = room.town; if (!r || now - r.at < 1000) return;
  r.at = now;
  const { mend, back } = r.t.tick(now);
  if (mend.length) room.cast({ t: 'vh', a: 'mend', l: mend });
  if (back.length) room.cast({ t: 'vh', a: 'back', l: back });
  if (!r.j.after.size) return;
  const who = new Map(); for (const p of room.present()) who.set(p.slot, p);
  for (const over of r.j.tick(now, (slot) => who.get(slot) || null)) room.cast({ t: 'vh', a: 'calm', ...over });
}
