// World server: kevins.mjs. The slime factory in a shared world: what comes out, who holds, feeds and keeps which Kevin, and how often
// one player may pull the lever. The rules and the words are in src/worlds/dwamptopia/settlements/kevins/rules.js; this gives them the room. Loaded by rooms.mjs.
import { randomInt } from 'node:crypto';
import { HERO_IDS } from '../src/worlds/dwamptopia/content/data.js';
import { ELEMENTS_NET, HIT_KINDS } from '../src/net/protocol.js';
import { SLIME, STATS } from '../src/worlds/dwamptopia/settlements/kevins/fight.js';
import { Kevins } from '../src/worlds/dwamptopia/settlements/kevins/rules.js';
import { HIT_RATE, hitCap, isInt } from './rules.mjs';

const LAG_MS = 2000, EFFECT = 30, DRIFT = 3;               // DRIFT: metres for a late message

const chance = () => randomInt(2 ** 32) / 2 ** 32;
export const kevinsOf = (room) => room.kevins || (room.kevins = new Kevins({ cast: (m, except) => room.cast(m, except), tell: (p, m) => room.tell(p, m), players: () => room.present() }, chance, true));

/** A blow at a slime, looked at like one at a wild animal (server/wilds.mjs): announced, near enough, not too often, not stronger than it can be. */
function blow(link, p, room, m, now) {
  if (!isInt(m.i, 0, 2 ** 31) || !isInt(m.k, 0, HIT_KINDS.length - 1) || !isInt(m.h, 0, HERO_IDS.length - 1) || !isInt(m.el, 0, ELEMENTS_NET.length - 1) || !isInt(m.n, 1, 2 ** 31) || (m.f !== 0 && m.f !== 1)) return link.trouble(10, 'slime hit');
  const K = kevinsOf(room), at = room.time(now), k = HIT_KINDS[m.k], sheet = p.prof.heroes[m.h], arms = sheet && ((p.armed && p.armed[m.h + k]) || sheet.kit), kit = arms && arms[k], s = K.loose(m.i, at);
  if (!s || !p.here || p.dead || p.away) return undefined;      // it was beaten or lifted a moment ago
  if (!sheet) return link.trouble(1, 'slime hit hero');
  if (kit) { const used = p.used[m.h][k]; if (used === undefined || now - used > kit.life * 1000 + LAG_MS) return link.trouble(0.5, 'slime hit unannounced'); }
  else if (now - p.lastAct > 30000) return link.trouble(0.5, 'slime hit unannounced');
  if (K.away(p, m.i, at) > (kit && Number.isFinite(kit.reach) ? kit.reach + DRIFT : EFFECT)) return link.trouble(0.5, 'slime hit far');
  if (!K.pays(p, 'hit' + k + (m.i % 64), HIT_RATE[k][0], HIT_RATE[k][1], now)) return link.trouble(0.5, 'slime hit rate');
  const kind = s.r[1], cap = hitCap(sheet, m.k, m.el, m.f === 1, { def: SLIME[kind], defense: STATS[kind].def }, arms);
  if (m.n > cap * 3) return link.trouble(10, 'slime hit forged');
  K.hurt(m.i, p, Math.min(m.n, cap), at); return undefined;
}
export function addKevins(SAY) { SAY.kv = (link, p, room, m, now) => { if (m.a === 'hit') return blow(link, p, room, m, now); const bad = kevinsOf(room).hear(p, m, room.time(now)); return bad ? link.trouble(bad, 'kevin') : undefined; }; }
export const kevinWelcome = (room, p, now) => kevinsOf(room).welcome(p, room.time(now));
export function kevinUnseat(room, p) { if (room.kevins) room.kevins.leave(p, room.time(room.now)); }
export const kevinTick = (room, now) => kevinsOf(room).tick(room.time(now));
