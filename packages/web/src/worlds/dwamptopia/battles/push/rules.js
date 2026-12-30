// Knock-back: how far a blow pushes, and how often. Pure numbers, used by the game (push/index.js, combat.js) and by the
// server (server/rooms.mjs), so both always agree. Speeds in metres per second, distances in metres.

/** How a pushed monster slows down: on the ground, and while it is thrown through the air. */
export const GROUND_DRAG = 8, AIR_DRAG = 2.2, GRAVITY = 20;
/** How a pushed hero slows down (player.js). */
export const HERO_DRAG = 5.5;
export const TOP_SPEED = 10, TOP_LIFT = 5.5;

/** Everybody has only so much give: `m` metres at once, coming back at `back` metres a second. Whoever pushes, it is the same store. */
export const LIMIT = { monster: { m: 6, back: 1.1 }, hero: { m: 5, back: 1.0 } };
const LEAST = 0.12;                  // a shorter push than this is only a flinch
const MIN_POISE = 8;                 // lighter touches (field ticks, orbiting moons) never push

/** [speed, lift] of a blow before weight counts: light blows nudge, charged and burst ones throw. */
const BLOW = {
  normal: [2.4, 0], proc: [2.4, 0], reaction: [4, 0], skill: [3.2, 0],
  heavy: { normal: [6, 0], proc: [6, 0], plunge: [6.5, 3], skill: [7, 3], charged: [8, 4], ult: [10, 5.5] },
};
const NONE = Object.freeze({ v: 0, up: 0 });

/** A monster's own `weight` in the data decides (1 = a Gloomkin Scrapper, 2 to 3 heavy, 8 and more hardly moves); without one, its size does.
 *  small: thrown. sturdy: slides. big: slides a little from heavy blows, else flinches. fixed: bosses and giants, moved by nothing. */
export function weightOf(d) {
  if (d.boss) return 'fixed';
  if (d.weight > 0) return d.weight < 1.5 ? 'small' : d.weight < 4 ? 'sturdy' : 'big';
  if ((d.radius || 0) >= 1.6) return 'fixed';
  if (d.elite) return 'big';
  return (d.radius || 0.6) >= 0.8 ? 'sturdy' : 'small';
}

/** Metres a push of `v` with `up` carries over open ground. */
export function reachOf(v, up = 0) {
  if (!(up > 0)) return v / GROUND_DRAG;
  const k = Math.exp(-AIR_DRAG * 2 * up / GRAVITY);
  return v * (1 - k) / AIR_DRAG + v * k / GROUND_DRAG;
}

/** Take up to `metres` out of `who`'s store; returns the share (0..1) there was room for. `s` is any object kept with the target; `t` in seconds. */
export function spend(s, limit, metres, t) {
  if (s.left === undefined) { s.left = limit.m; s.t = t; }
  if (t > s.t) { s.left = Math.min(limit.m, s.left + (t - s.t) * limit.back); s.t = t; }
  if (!(metres > 0)) return 0;
  const f = Math.min(1, s.left / metres);
  if (f * metres < LEAST) return 0;
  s.left -= f * metres;
  return f;
}

/**
 * The push one blow gives a monster: { v, up }. d: its data (radius, elite, boss, hover). hit: { kind, heavy, poise }.
 * s: the object that remembers how much this monster was pushed lately; t: seconds on a clock that only moves forward.
 */
export function monsterPush(d, hit, s, t) {
  const w = weightOf(d), heavy = !!hit.heavy, b = (heavy ? BLOW.heavy : BLOW)[hit.kind];
  if (!b || !(hit.poise >= MIN_POISE) || w === 'fixed' || (w === 'big' && !heavy)) return NONE;
  const k = d.weight > 0 ? (w === 'big' ? 1.4 : w === 'sturdy' ? 1.2 : 1.1) / Math.max(d.weight, 0.8)
    : w === 'big' ? 0.35 : w === 'sturdy' ? 0.6 : Math.min(1.1, 0.6 / (d.radius || 0.6));
  let v = Math.min(TOP_SPEED, b[0] * k), up = w === 'small' && !(d.hover > 0) ? b[1] : 0;
  const m = reachOf(v, up), f = spend(s, LIMIT.monster, m, t);
  if (!f) return NONE;
  if (f < 1) { up = 0; v = Math.min(v, f * m * GROUND_DRAG); }     // nearly spent: it only slides the rest
  return { v: Math.round(v * 100) / 100, up: Math.round(up * 100) / 100 };
}

/**
 * The push a blow gives a hero: { x, z } in metres per second, ready for player.knockback or a message.
 * from, to: { x, z }. hit: { knock, heavy, guard, dodged }: knock is the attack's own strength (4 light, 7 to 12 heavy).
 * arena: { x, z, r } keeps the landing inside. s, t: as above. Also for a push between players: call it once, where the blow is decided.
 */
export function heroPush(from, to, hit, s, t, arena = null) {
  let dx = to.x - from.x, dz = to.z - from.z;
  const l = Math.hypot(dx, dz);
  if (hit.dodged || !(hit.knock > 0) || !(l > 1e-3) || !Number.isFinite(l)) return { x: 0, z: 0 };
  dx /= l; dz /= l;
  let v = Math.min(14, hit.knock * (hit.heavy ? 1.15 : 0.75)) * (hit.guard ? 0.35 : 1);
  if (arena) v = Math.min(v, roomIn(arena, to, dx, dz) * HERO_DRAG);
  v *= spend(s, LIMIT.hero, v / HERO_DRAG, t);
  return { x: dx * v, z: dz * v };
}
/** How far one can go from `p` along (dx, dz) before leaving the circle; no limit for somebody already outside it. */
export function roomIn(a, p, dx, dz) {
  const x = p.x - a.x, z = p.z - a.z, c = x * x + z * z - a.r * a.r;
  if (c > 0) return Infinity;
  const b = x * dx + z * dz;
  return Math.max(0, Math.sqrt(b * b - c) - b - 0.3);
}
