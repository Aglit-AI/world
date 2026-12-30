// World server — push.mjs
// Knock-back in a shared world. Every accepted hit gets its push here, once, from src/worlds/dwamptopia/battles/push/rules.js; the `h` row carries it and only
// the player who moves that monster applies it. How much one monster or one hero can be pushed in a while is counted here,
// for all players together, so nobody can push without end.
import { STATUSES_NET } from '#game/net/protocol.js';
import { heroPush, monsterPush } from '#game/worlds/dwamptopia/battles/push/rules.js';

const HOLDS = ['frozen', 'rooted'].map((id) => STATUSES_NET.indexOf(id)).filter((i) => i >= 0);

/** [speed, lift] for a hit on a room's monster, or [0, 0]. */
export function pushFor(e, kind, heavy, poise, shielded, now) {
  if (shielded || e.hp <= 0) return [0, 0];
  for (const i of HOLDS) { const s = e.statuses.get(i); if (s && s.until > now) return [0, 0]; }
  const p = monsterPush(e.def, { kind, heavy, poise }, e.give || (e.give = {}), now / 1000);
  return [p.v, p.up];
}

/**
 * A push between players, for whoever decides blows between them. from, to: players of the room. hit: { knock, heavy, guard, dodged }
 * (knock 4 light, 7 to 12 heavy). Returns { x, z } in metres per second, already inside the limit and the arena. Call it once per
 * blow and send the result to `to`, whose game calls G.sys.push.takePush(x, z).
 */
export function pushPlayer(from, to, hit, now, arena = null) {
  const v = heroPush(from, to, hit, to.give || (to.give = {}), now / 1000, arena);
  return { x: Math.round(v.x * 100) / 100, z: Math.round(v.z * 100) / 100 };
}
