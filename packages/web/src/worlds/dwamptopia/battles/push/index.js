// Knock-back in the game: how a pushed monster slides, flies, lands and stops at walls. The numbers are in rules.js.
// Alone, combat.js decides a push when the blow lands. In a shared world the server decides it and sends it with the hit;
// only the game that moves the monster applies it, and everybody else sees the monster go.
import { G, heightAt } from '../../../../core.js';
import { spawn } from '../../../../rendering/fx.js';
import { GROUND_DRAG, AIR_DRAG, GRAVITY, LIMIT, heroPush, monsterPush } from './rules.js';

const STEP = 0.25;                   // never further than this between two looks at the walls
const dust = (x, z, scale, count) => { try { spawn('dust', { x, y: heightAt(x, z), z, scale, count }); } catch (err) { /* only dust */ } };

/** Set a monster going, away from (x, z). */
export function shove(e, v, up, x, z) {
  if (!(v > 0) || !e.alive || e.hidden || e.boss) return;
  let dx = e.x - x, dz = e.z - z;
  const d = Math.hypot(dx, dz);
  if (d > 0.05) { dx /= d; dz /= d; } else { dx = Math.sin(G.player.yaw); dz = Math.cos(G.player.yaw); }
  e.knockX = dx * v; e.knockZ = dz * v;
  if (up > 0 && !e._airY) { e._airV = up; e.staggerT = Math.max(e.staggerT || 0, 2 * up / GRAVITY + 0.25); }
  if (v >= 5) dust(e.x, e.z, 1 + v * 0.05, 5);
}
const held = (e) => !!(e.statuses && (e.statuses.frozen || e.statuses.rooted));
/** A blow landed and nobody else decides about this monster. */
export function onBlow(e, kind, heavy, poise, x, z) {
  if (held(e)) return null;
  const p = monsterPush(e.def || e, { kind, heavy, poise }, e._give || (e._give = {}), G.time.now);
  shove(e, p.v, p.up, x, z);
  return p;
}
/** The room decided a push for a monster this game moves. */
export function onTold(e, v, up, x, z) { if (!held(e)) shove(e, v, up, x, z); }

/** One frame of being pushed. canStand(x, z) and resolve(x, z) -> {x, z} are the owner's own rules about where it may be. */
export function slide(e, dt, canStand, resolve) {
  if (!e.knockX && !e.knockZ) return;
  const v = Math.hypot(e.knockX, e.knockZ), n = Math.max(1, Math.ceil(v * dt / STEP)), h = dt / n;
  for (let i = 0; i < n; i++) {
    const nx = e.x + e.knockX * h, nz = e.z + e.knockZ * h, r = canStand(nx, nz) ? resolve(nx, nz) : null;
    if (!r || !canStand(r.x, r.z)) {                       // a wall, deep water, a cliff or the edge of an arena
      if (v > 4) dust(e.x, e.z, 1, 4);
      e.knockX = e.knockZ = 0; return;
    }
    e.x = r.x; e.z = r.z;
  }
  const k = Math.exp(-(e._airY > 0 || e._airV > 0 ? AIR_DRAG : GROUND_DRAG) * dt);
  e.knockX *= k; e.knockZ *= k;
  if (Math.abs(e.knockX) + Math.abs(e.knockZ) < 0.08) e.knockX = e.knockZ = 0;
}
/** Height above the ground of a thrown monster this frame; it lands with dust. */
export function fly(e, dt) {
  if (!(e._airY > 0) && !(e._airV > 0)) return 0;
  e._airY = (e._airY || 0) + e._airV * dt - GRAVITY * dt * dt / 2; e._airV -= GRAVITY * dt;
  if (e._airY > 0) return e._airY;
  e._airY = 0; e._airV = 0;
  try { spawn('landing', { x: e.x, y: heightAt(e.x, e.z), z: e.z, scale: 0.8 }); } catch (err) { /* only dust */ }
  return 0;
}

const _give = {};                    // how much this player's hero was pushed lately, whichever hero is out
/** A blow reached this player's hero. from: { x, z }; hit: see rules.js heroPush. Returns the speed it was pushed with. */
export function onHero(from, hit, arena) {
  const p = G.player.pos, v = heroPush(from, p, hit, _give, G.time.now, arena);
  return takePush(v.x, v.z);
}
/** Apply a push that was already decided (by the server, between players). */
export function takePush(x, z) {
  const v = Math.hypot(x, z), pl = G.sys.player;
  if (!(v > 0.3) || !pl || !pl.knockback) return 0;
  pl.knockback(x / v, z / v, Math.min(v, 14));
  if (v > 4) dust(G.player.pos.x, G.player.pos.z, 1, 4);
  return v;
}
export { LIMIT };
G.sys.push = { takePush, onHero, shove };
