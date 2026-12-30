// World server — hours.mjs
// The time powers in a shared world: opens one referee for each room (src/worlds/dwamptopia/adventure/hours/referee.js) and slows the room's monsters for it.
// Monsters are slowed only through the ordinary 'slow' status, for a moment, and then shrug off every note for a while.
import { heightAt } from '#game/core.js';
import { STATUSES_NET } from '#game/net/protocol.js';
import { NOTE } from '#game/worlds/dwamptopia/adventure/hours/rules.js';
import { openHours } from '#game/worlds/dwamptopia/adventure/hours/referee.js';

const SLOW = STATUSES_NET.indexOf('slow');
export function slowFoes(room, x, z, r) {
  const now = room.now;
  for (const g of room.groups.values()) {
    if (Math.hypot(g.x - x, g.z - z) > (g.reach || 0) + 80) continue;
    for (const e of g.members) {
      if (!e.alive || now < (e.shrug || 0) || Math.hypot(e.x - x, e.z - z) > r + (e.def.radius || 0)) continue;
      const k = e.def.boss || e.def.external ? NOTE.boss : e.def.elite || (e.def.radius || 0) >= 1.6 ? NOTE.big : NOTE.foe, was = e.statuses.get(SLOW);
      e.shrug = now + NOTE.shrug;
      if (was && was.until > now + k.dur * 1000 && was.power >= k.power) continue;
      e.statuses.set(SLOW, { until: now + k.dur * 1000, power: k.power, by: -1 }); g.sts.push([e.id, SLOW, k.dur, k.power, -1]);
    }
  }
}
export function addHours(SAY, inside) {
  const refFor = (room) => room.hoursRef || openHours(room, {
    ground: heightAt, inside, foes: (x, z, r) => slowFoes(room, x, z, r), machines: () => (room.invent ? room.invent.list.values() : []),
    out: { tell: (p, m) => room.tell(p, m), cast: (m) => room.cast(m), pay: (p, m) => room.pay(p, m), near: (m, x, z, r) => { const s = JSON.stringify(m); for (const q of room.present()) if (Math.hypot(q.x - x, q.z - z) < r) q.link.raw(s); } },
  });
  SAY.hr = (link, p, room, m, now) => { const bad = refFor(room).hear(p, m, room.time(now)); if (bad) link.trouble(bad, 'time power'); };
  addHours.refFor = refFor;
}
export const hoursWelcome = (room, p) => addHours.refFor(room).welcome(p, room.time(room.now));
export const hoursTick = (room, now) => addHours.refFor(room).tick(room.time(now));
export const hoursUnseat = (room, p) => { if (room.hoursRef) room.hoursRef.leave(p.slot); };
