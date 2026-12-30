// World server - wood.mjs
// Felling trees in a shared world: one referee (src/worlds/dwamptopia/settlements/wood/referee.js, where the messages are described) for each room. Loaded by rooms.mjs.
import { randomInt } from 'node:crypto';
import { biomeAt, heightAt, isReserved, slopeAt } from '../src/core.js';
import { ENEMY_STATES, HIT, HIT_KINDS } from '../src/net/protocol.js';
import { Trees, kindFor } from '../src/worlds/dwamptopia/settlements/wood/referee.js';
import { WOOD } from '../src/worlds/dwamptopia/settlements/wood/rules.js';
import { TREES } from '../src/worlds/dwamptopia/settlements/wood/trees.js';
import { PROJECTS } from '../src/worlds/dwamptopia/settlements/village/rules.js';
import { pushFor } from './push.mjs';
import { villageAt } from './village.mjs';

const OUT = new Set(['dormant', 'intro', 'dead', 'hidden'].map((s) => ENEMY_STATES.indexOf(s))), PROC = HIT_KINDS.indexOf('proc');
const chance = () => randomInt(0, 1e6) / 1e6;
export const plantable = (x, z) => heightAt(x, z) > 0.8 && slopeAt(x, z) < 0.5 && !isReserved(x, z, 2);

/** Does a village building stand here, or wait to be built? */
function built(room, x, z) { const v = room.woodHub && villageAt(room.woodHub, x, z, room); return !!v && v.b.some((b) => !PROJECTS[b.k].auto && Math.hypot(b.x - x, b.z - z) < PROJECTS[b.k].r); }
/** Do walls or floors that players raised stand here (server/raise.mjs)? A stump waits until they are gone. */
function raised(room, x, z) { let any = false; if (room.raise) room.raise.grid.near(x, z, 1, (q) => { if (Math.abs(x - q.x) <= q.hx + 1 && Math.abs(z - q.z) <= q.hz + 1) any = true; }); return any; }
/** A trunk comes down on monsters: a small knock, and never the last of their health. */
function crush(room, p, x, z, yaw, len) {
  const s = Math.sin(yaw), c = Math.cos(yaw), now = room.now;
  for (const g of room.groups.values()) for (const e of g.members) {
    if (!e.alive || e.def.boss || e.shield > 0 || OUT.has(e.state) || now < e.invulnT) continue;
    const dx = e.x - x, dz = e.z - z, along = dx * s + dz * c, side = Math.abs(dx * c - dz * s);
    if (along < 0.5 || along > len + 0.5 || side > WOOD.CRUSH_WIDE + (e.def.radius || 0.5)) continue;
    const n = Math.min(Math.round(e.maxHp * WOOD.CRUSH), Math.floor(e.hp) - 1); if (n < 1) continue;
    e.hp -= n; e.hurtAt = now;
    g.hits.push([e.id, p.slot, PROC, 0, n, HIT.HEAVY, -1, 30, -1, e.hp, e.shield, ...pushFor(e, 'proc', true, 30, false, now)]);
  }
}
export const woodOf = (room) => room.wood || (room.wood = new Trees(TREES, { tell: (p, m) => room.tell(p, m), cast: (m) => room.cast(m), pay: (p, m) => room.pay(p, m) }, {
  ground: plantable, kindAt: (x, z) => kindFor(biomeAt(x, z)), chance, crush: (p, x, z, yaw, len) => crush(room, p, x, z, yaw, len),
  who: (p) => { const id = p.link && p.link.who ? p.link.who() : null; return id === null ? 'seat ' + p.seat : 'who ' + id; }, built: (x, z) => built(room, x, z), blocked: (x, z) => raised(room, x, z), swung: (p) => room.now - p.lastAct < 4000,
}));
export function addWood(SAY) { SAY.wd = (link, p, room, m, now) => { const bad = woodOf(room).hear(p, m, room.time(now)); return bad ? link.trouble(bad, 'wood') : undefined; }; }
export const woodWelcome = (room, p) => { room.woodHub ||= p.link && p.link.hub; woodOf(room).welcome(p, room.time(room.now)); };
export const woodTick = (room, now) => { if (room.wood && room.ticks % 2 === 0) room.wood.tick(room.time(now), [...room.present()]); };
