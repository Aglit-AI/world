// World server: raise.mjs
// Walls, floors, ramps and roofs in a room (src/worlds/dwamptopia/housing/raise/RAISE.md): one referee for each room decides everything. In a player village only
// who may build there may change them, and there they are kept with the village (village.mjs) and are the same in every shared world.
import { canBuild, canDestroy } from './edits.mjs';
import { heightAt } from '#game/core.js';
import { isRanged } from '#game/worlds/dwamptopia/equipment/arms.js';
import { atLot, centre, rowOf, safeRow } from '#game/worlds/dwamptopia/housing/raise/rules.js';
import { Referee } from '#game/worlds/dwamptopia/housing/raise/referee.js';
import { PROJECTS, VIL } from '#game/worlds/dwamptopia/settlements/village/rules.js';
import { RAISED, mayBuildIn, villageAt, villageRaised } from './village.mjs';

const WRITE = 4000;
/** The village a piece stands in, or null. Only shared worlds have villages. */
const villageOf = (room, hub, q) => { if (!room.world) return null; const [x, , z] = centre(q); return villageAt(hub, x, z, room); };
const inVillage = (room, hub, v) => [...room.raise.grid.all.values()].filter((q) => villageOf(room, hub, q) === v);

function refOf(room, hub) {
  if (room.raise) return room.raise;
  const r = new Referee({ tell: (p, m) => room.tell(p, m), cast: (m, but) => room.cast(m, but), pay: (p, m) => room.pay(p, m) }, {
    ground: heightAt,
    land(p, q) {
      const [x, , z] = centre(q); if (atLot(x, z, 3)) return 'home'; const v = villageOf(room, hub, q); if (!v) return '';
      if (!mayBuildIn(hub, v, p, room)) return 'village'; const d = Math.hypot(x - v.x, z - v.z);
      if (d < 5 || Math.abs(d - VIL.WALL) < 3 || v.b.some((b) => Math.hypot(b.x - x, b.z - z) < PROJECTS[b.k].r + 2)) return 'kept'; return '';
    },
    keeps: (q) => villageOf(room, hub, q) !== null,
    changed(q) { const v = villageOf(room, hub, q); if (v) (r.dirty ||= new Map()).set(v.id, v); },
  });
  // Shared placement and removal still pass the ordinary distance, material
  // and collision checks. A refund always goes only to the original builder.
  if (room.world) r.owns = p => canBuild(room,p);
  r.players = () => room.present(); r.hub = hub; r.loaded = new Set(); return (room.raise = r);
}
/** The pieces of a village come into this world when somebody is there. */
function load(room, r, now) {
  if (!room.world) return;
  for (const p of room.present()) {
    const v = villageAt(r.hub, p.x, p.z, room); if (!v || r.loaded.has(v.id)) continue; r.loaded.add(v.id);
    const l = r.restore(villageRaised(r.hub, v).map((q) => safeRow(q, now)).filter(Boolean)); if (l.length) room.cast({ t: 'rs', a: 'is', l: l.map((q) => rowOf(q, now)) });
  }
}
/** Save construction in this channel only. */
function keep(room, r, now, all) {
  if (!r.dirty || !r.dirty.size || (!all && now - (r.keptAt || 0) < WRITE)) return; r.keptAt = now;
  for (const [id, v] of r.dirty) {
    const rows = inVillage(room, r.hub, v).slice(0, RAISED).map((q) => { const o = rowOf(q, now); o[7] = -1; return o; });
    if (!villageRaised(r.hub, v, rows, room)) continue;
  }
  r.dirty.clear();
}
export function addRaise(SAY) { SAY.rs = (link, p, room, m, now) => { const bad = refOf(room, link.hub).hear(p, m, now); if (bad) link.trouble(bad, 'raise'); }; }
export const raiseWelcome = (room, p, now) => { if (p.link) refOf(room, p.link.hub).welcome(p, now); };
export function raiseUnseat(room, p, now) { const r = room.raise; if (!r) return; r.leave(p.slot); if (!room.players.some(Boolean)) keep(room, r, now, true); }
export function raiseTick(room, now) { const r = room.raise; if (!r) return; if (now - (r.lookAt || 0) > 1000) { r.lookAt = now; load(room, r, now); } r.tick(now); keep(room, r, now, false); }
/** A move the fight has accepted (rooms.mjs SAY.act) may meet a piece. */
export function raiseAct(room, p, k, h, m, now) { const r = room.raise; if (r && r.size && canDestroy(room,p)) r.strike(p, k, m.y, isRanged(p.prof.heroes[h] && p.prof.heroes[h].type), now); }
/** A monster begins an attack that the room has accepted (rooms.mjs relayFoe): pieces in its way take it. */
export function raiseFoe(room, e, a, m, now) { const r = room.raise; if (r && r.size && a) r.foe(e.x, e.z, m.y, Math.hypot(m.x - e.x, m.z - e.z), a, e.def.boss ? 4 : e.def.elite ? 2 : 1, now); }
