// =============================================================================
// kevins/rules.js: the slime factory and the Kevins it makes. Pure: numbers only, no three.js, no DOM.
// The server keeps one Kevins per room (server/kevins.mjs); alone, the game keeps one of its own and talks to it in the same words.
// Nobody sends where a wandering Kevin is: placeAt() works it out from its row and the clock, so every screen shows the same one.
//
//   up    kv { a:'lever' }                   I pull the lever            kv { a:'put', f }        I feed the machine food f
//         kv { a:'feed', i, f }              I offer Kevin i food f      kv { a:'take', i }       I pick Kevin i up
//         kv { a:'down', x, z }              I set mine down             kv { a:'toss', x, z, h, tx, tz }   thrown from x, z (h up) to tx, tz
//         kv { a:'home' }                    I went home: who I carry and who follows me come along and stay
//         kv { a:'pal', k? }                 the one that lives with me and is out with me: 0 a Kevin, 1 a Tong, none: nobody
//   down  kv { a:'all', now, l:[row], j:[job], w:[[slot, kind]] }        kv { a:'new', r:row, s, p, h }   made: s start, p who asked (-1 nobody), h how
//         kv { a:'is', l:[row] }             these do something else now kv { a:'fed', i, p, n, of }      kv { a:'mine', i, p, k }
//         kv { a:'pal', p, k? }              kv { a:'no', of, why, i? }
//   row   [i, kind, mode, x, z, t0, a, b, c, fx, fz, fy]    kind 0 Kevin, 1 Tong
//         ROAM   from t0 on: an arc of c ms from fx, fz (fy above the ground) to x, z, then it hops about around a, b
//                r[12], when there: how far it goes at most (the ones of town.js)
//         FOLLOW a: whom, b: until          HELD a: by whom
//         STACK  a: its place in the pile, b, c: where the pile is          LEAVE to a, b; c 1: into the pond, 0: out of sight
// =============================================================================
import { heightAt, slopeAt, inWorld } from '../../../../core.js';
import { VILLAGE, ITEMS } from '../../content/data.js';
import { addFight, WARY } from './fight.js';
import { addTown } from './town.js';

export const NAMES = ['Kevin', 'Tong'];
export const ROAM = 0, FOLLOW = 1, HELD = 2, STACK = 3, LEAVE = 4;
/** The machine stands east of the road out of Dwampville and looks at it. */
export const SITE = { x: 2, z: 359, yaw: -Math.PI / 2 };
const cos = Math.cos(SITE.yaw), sin = Math.sin(SITE.yaw);
/** A place given from the machine: right, forward. */
export const spot = (lx, lz) => ({ x: SITE.x + lx * cos + lz * sin, z: SITE.z - lx * sin + lz * cos });
export const CHUTE = { ...spot(0, 2.15), y: 0.95 }, LEVER = spot(2.55, 1.7), HOPPER = spot(-2.2, 1.5), POND = { ...spot(-4.6, 0.2), r: 1.75 };
const YARD = spot(0, 8.6);

export const MAKE = 6500;                 // ms from the start of the work to the pop
export const ARC = 850;                   // ms from the chute to the ground
const GAP = 700, WAITING = 4;
export const AUTO = 42000;                // by itself, while somebody is near
export const SEE = 75, YARD_MOST = 13, MOST = 34, OLD = 900000;
export const FEEDS = 2, CHEW = 6000, STAY = 50000, REACH = 5.5;
export const TONG = 0.05;
const SLOT = 13000, WALK = 1.7, WANDER = 5.2;

/** What a Kevin eats: anything one can gather or fish out for a meal. Never something rare. */
export const eats = (id) => typeof id === 'string' && Object.hasOwn(ITEMS, id) && FOODS.has(id);
export const FOODS = new Set(['sunberry', 'meadow_wheat', 'wild_egg', 'pine_nut', 'honeycomb', 'glowcap', 'fen_lotus', 'silverfin'].filter((id) => Object.hasOwn(ITEMS, id)));

const hash = (i, n, k) => { let h = Math.imul(i + 1, 374761393) ^ Math.imul(n + 7, 668265263) ^ Math.imul(k + 3, 2147483647 & 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Open ground? Only fixed things count, so server and screens agree. */
export function open(x, z) {
  if (!inWorld(x, z, 8) || heightAt(x, z) < 0.45 || slopeAt(x, z) > 0.7) return false;
  if (Math.hypot(x - SITE.x, z - SITE.z) < 3.6 || Math.hypot(x - POND.x, z - POND.z) < POND.r + 0.6) return false;
  for (const b of VILLAGE.buildings) if (Math.hypot(x - b.x, z - b.z) < Math.hypot(b.w, b.d) / 2 + 0.4) return false;
  return true;
}
function goal(r, n, out) {
  if (n < 0) { out.x = r[3]; out.z = r[4]; return out; }
  for (let k = 0; k < 4; k++) {
    const a = hash(r[0], n, k) * Math.PI * 2, d = r[12] ? r[12] * Math.sqrt(hash(r[0], n, k + 9)) : 0.8 + Math.sqrt(hash(r[0], n, k + 9)) * (WANDER - 0.8), x = r[6] + Math.sin(a) * d, z = r[7] + Math.cos(a) * d;
    if (open(x, z)) { out.x = x; out.z = z; return out; }
  }
  out.x = r[6]; out.z = r[7]; return out;
}
const A = { x: 0, z: 0 }, B = { x: 0, z: 0 };
/** Hopping from A to B: k 0..1 of the way. */
function hops(out, ax, az, bx, bz, k, len) {
  const n = Math.max(1, Math.round(len / 1.05)), s = Math.min(n - 1e-6, k * n), i = Math.floor(s), f = s - i, air = Math.max(0, (f - 0.18) / 0.82), at = (i + air) / n;
  out.x = ax + (bx - ax) * at; out.z = az + (bz - az) * at; out.y = 4 * air * (1 - air) * 0.42; out.hop = f; out.act = 'hop'; if (len > 0.05) out.yaw = Math.atan2(bx - ax, bz - az); return out;
}
/** Where the Kevin of this row is at time t (ms): out { x, z, y above the ground, yaw, act, hop }. False for one that somebody leads or holds. */
export function placeAt(r, t, out) {
  out.x = r[3]; out.z = r[4]; out.y = 0; out.hop = 0; out.act = 'rest'; let s = Math.max(0, t - r[5]); const m = r[2];
  if (m === FOLLOW || m === HELD) return false;
  if (m === LEAVE) {
    const d = Math.hypot(r[6] - r[3], r[7] - r[4]), k = s / (d / WALK * 1000 || 1);
    hops(out, r[3], r[4], r[6], r[7], Math.min(1, k), d); if (k >= 1) out.act = 'gone'; return true;
  }
  if (m === STACK) {
    const T = 1300 + r[6] * 550, d = Math.hypot(r[7] - r[3], r[8] - r[4]); if (s < T) return hops(out, r[3], r[4], r[7], r[8], s / T, d), (out.y += r[6] * 0.62 * Math.max(0, s / T * 2 - 1)), true;
    out.x = r[7]; out.z = r[8]; out.y = r[6] * 0.62; out.act = 'stack'; out.yaw = hash(r[0], 1, 1) * 0.9 + SITE.yaw; return true;
  }
  if (r[8] > 0) {                                            // through the air first
    if (s < r[8]) { const k = s / r[8]; out.x = r[9] + (r[3] - r[9]) * k; out.z = r[10] + (r[4] - r[10]) * k; out.y = r[11] * (1 - k) + 4 * k * (1 - k) * 1.35; out.act = 'fly'; out.yaw = Math.atan2(r[3] - r[9], r[4] - r[10]); return true; }
    s -= r[8];
  }
  const n = Math.floor(s / SLOT), u = s - n * SLOT, wait = n === 0 ? 1600 : hash(r[0], n, 21) * 3000;
  goal(r, n - 1, A); goal(r, n, B); const d = Math.hypot(B.x - A.x, B.z - A.z), T = d / WALK * 1000;
  if (u < wait) { out.x = A.x; out.z = A.z; out.yaw = n ? Math.atan2(A.x - r[6], A.z - r[7]) : SITE.yaw; out.act = n && hash(r[0], n - 1, 30) < 0.3 ? 'nap' : 'rest'; return true; }
  if (u < wait + T) return hops(out, A.x, A.z, B.x, B.z, (u - wait) / T, d), true;
  out.x = B.x; out.z = B.z; out.yaw = Math.atan2(B.x - A.x, B.z - A.z) + (hash(r[0], n, 31) - 0.5) * 3; out.act = hash(r[0], n, 30) < 0.3 ? 'nap' : 'rest'; return true;
}
const leaveMs = (r) => Math.hypot(r[6] - r[3], r[7] - r[4]) / WALK * 1000;

const r2 = (v) => Math.round(v * 100) / 100, num = Number.isFinite, O = { x: 0, z: 0, y: 0, yaw: 0, act: '', hop: 0 };
const fit = (p) => !!p && !p.gone && p.here && !p.dead;
/** A little bucket per player and name: per a second, most at once. */
function pays(p, name, per, most, now) {
  const all = p.kevB || (p.kevB = Object.create(null)), b = all[name] || (all[name] = { n: most, at: now });
  b.n = Math.min(most, b.n + Math.max(0, now - b.at) / 1000 * per); b.at = now; if (b.n < 1) return false; b.n--; return true;
}

export class Kevins {
  /** out: { cast(message, except), tell(player, message), players(): everybody here }. Players: { slot, x, z, here, dead, away }. rnd: 0..1. town: with the ones of town.js */
  constructor(out, rnd = Math.random, town = false) { this.town = town; this.out = out; this.rnd = rnd; this.list = new Map(); this.jobs = []; this.next = 1; this.endAt = 0; this.autoAt = 0; this.thinkAt = 0; this.leftAt = 0; this.stackAt = 0; }
  rows() { return [...this.list.values()].map((k) => k.r); }
  welcome(p, now) { this.settle(now); this.jobs = this.jobs.filter((j) => j.s + MAKE > now); this.out.tell(p, { t: 'kv', a: 'all', now, l: this.rows(), j: this.jobs.map((j) => [j.i, j.s, j.p, j.h]), h: this.wounds(), w: [...this.out.players()].filter((q) => q !== p && num(q.kevPal)).map((q) => [q.slot, q.kevPal]) }); }
  at(k, now, out = O) { if (!placeAt(k.r, now, out)) { const p = k.p; out.x = p ? p.x : k.r[3]; out.z = p ? p.z : k.r[4]; } return out; }
  /** Another mode, from where it is now. */
  set(k, now, mode, a = 0, b = 0, c = 0, from = null, send = true) {
    const q = from || this.at(k, now), r = k.r; if (mode !== FOLLOW && mode !== HELD) k.p = null;
    k.r = [r[0], r[1], mode, r2(q.x), r2(q.z), Math.round(now), typeof a === 'number' ? r2(a) : a, r2(b), Math.round(c * 100) / 100, 0, 0, 0]; if (k.tie && mode === ROAM) k.r.push(k.tie); if (send) this.out.cast({ t: 'kv', a: 'is', l: [k.r] }); return k.r;
  }
  roam(k, now, from = null, send = true) {
    const q = { ...(from || this.at(k, now)) }; if (!open(q.x, q.z)) for (let i = 1; i < 40; i++) { const a = i * 2.4, d = i * 0.35, x = q.x + Math.sin(a) * d, z = q.z + Math.cos(a) * d; if (open(x, z)) { q.x = x; q.z = z; break; } }
    return this.set(k, now, ROAM, q.x, q.z, 0, q, send);
  }
  follow(k, p, now, ms = STAY) { k.p = p; k.until = now + ms; this.set(k, now, FOLLOW, p.slot, k.until, 0, { x: p.x, z: p.z }); }

  /** The machine begins, or puts it in its little queue. Returns false when it has enough to do. */
  make(p, how, now, tong = false) {
    this.jobs = this.jobs.filter((j) => j.s + MAKE > now); if (this.jobs.length >= WAITING) return false;
    const s = Math.round(Math.max(now, this.endAt)), pop = s + MAKE; this.endAt = pop + GAP; this.autoAt = Math.max(this.autoAt, pop + AUTO);
    const i = this.next++, a = this.rnd() * 6.283, d = Math.sqrt(this.rnd()) * 2.6, x = r2(YARD.x + Math.sin(a) * d), z = r2(YARD.z + Math.cos(a) * d), kind = tong || this.rnd() < TONG ? 1 : 0;
    const k = { r: [i, kind, ROAM, x, z, pop, x, z, ARC, r2(CHUTE.x), r2(CHUTE.z), CHUTE.y], p: null, born: pop, fed: new Map(), until: 0, then: how === 'food' ? p : null };
    if (k.then) k.fed.set(p, { n: 1, at: pop }); this.list.set(i, k); this.jobs.push({ i, s, p: p ? p.slot : -1, h: how }); this.out.cast({ t: 'kv', a: 'new', r: k.r, s, p: p ? p.slot : -1, h: how }); return true;
  }
  /** One message. Returns 0, or how bad it was. */
  hear(p, m, now) {
    if (typeof m.a !== 'string' || !Object.hasOwn(SAY, m.a)) return 10;
    if (!pays(p, 'all', 6, 16, now)) return 1;
    return SAY[m.a].call(this, p, m, now) || 0;
  }
  no(p, m, why) { this.out.tell(p, { t: 'kv', a: 'no', of: m.a, why, ...(Number.isInteger(m.i) ? { i: m.i } : {}) }); return 0; }
  /** Free to be fed or lifted, and near enough. '' or the reason why not. */
  why(k, p, now) { if (!k || k.r[2] === LEAVE) return 'gone'; if (k.born + ARC > now) return 'soon'; if (!fit(p) || p.away) return 'far'; if (k.r[2] === HELD && k.p !== p) return 'held'; if (k.p === p) return ''; const q = this.at(k, now); return Math.hypot(q.x - p.x, q.z - p.z) > (k.p ? REACH + 3 : REACH) ? 'far' : ''; }
  heldBy(p) { for (const k of this.list.values()) if (k.r[2] === HELD && k.p === p) return k; return null; }
  leave(p, now) { p.kevPal = undefined; this.forget(p); for (const k of this.list.values()) { k.fed.delete(p); if (k.then === p) k.then = null; if (k.p === p) this.roam(k, now, { x: p.x, z: p.z }); } }
  topple(k, now) { const [, , , , , , , x, z] = k.r, l = []; for (const q of this.list.values()) if (q.r[2] === STACK && q.r[7] === x && q.r[8] === z) l.push(this.roam(q, now, { x: x + Math.sin(q.r[0]) * (0.3 + q.r[6] * 0.5), z: z + Math.cos(q.r[0]) * (0.3 + q.r[6] * 0.5) }, false)); if (l.length) this.out.cast({ t: 'kv', a: 'is', l }); }
  go(k, now) {                                              // its time here is over: the pond when that is near, else away over the grass
    const q = { ...this.at(k, now) }; if (Math.hypot(q.x - POND.x, q.z - POND.z) < 30) { this.set(k, now, LEAVE, POND.x, POND.z, 1, q); return; }
    const near = [...this.out.players()].sort((a, b) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z))[0], a0 = near ? Math.atan2(q.x - near.x, q.z - near.z) : 0;
    for (const t of [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1, 3]) for (const d of [16, 9, 4]) { const x = q.x + Math.sin(a0 + t) * d, z = q.z + Math.cos(a0 + t) * d; if (open(x, z)) { this.set(k, now, LEAVE, x, z, 0, q); return; } }
    this.set(k, now, LEAVE, q.x, q.z, 0, q);
  }
  /** A few times a second. */
  tick(now) {
    if (now < this.thinkAt) return; this.thinkAt = now + 250; this.fightTick(now); const here = [...this.out.players()].filter((p) => fit(p) && !p.away), near = here.filter((p) => Math.hypot(p.x - SITE.x, p.z - SITE.z) < SEE);
    if (near.length && now >= this.autoAt) { if (this.autoAt) this.make(null, 'self', now); else this.autoAt = now + 6000; }
    let yard = 0, all = 0; const free = [];
    for (const k of [...this.list.values()]) {
      const r = k.r;
      if (r[2] === LEAVE) { if (now > r[5] + leaveMs(r) + 1500) this.list.delete(r[0]); continue; }
      if (k.then && now > k.born + ARC) { const p = k.then; k.then = null; if (fit(p) && Math.hypot(p.x - SITE.x, p.z - SITE.z) < 25) { this.follow(k, p, now); continue; } }
      if (k.p && (!fit(k.p) || (k.p.away && r[2] === HELD) || (r[2] === FOLLOW && now > k.until))) { this.roam(k, now); continue; }
      if (r[2] === STACK && now > k.until) { this.topple(k, now); continue; }
      all++; if (r[2] === ROAM && !k.tie && now > k.born + 20000) { const q = this.at(k, now), at = { k, x: q.x, z: q.z, act: q.act }; free.push(at); if (Math.hypot(q.x - YARD.x, q.z - YARD.z) < 26) yard++; }
    }
    this.townTick(now, yard, near.length > 0);
    if (free.length && now - this.leftAt > 2500) {           // the oldest one goes first; whoever has been fed may stay longest
      const old = (l) => l.sort((a, b) => a.k.fed.size - b.k.fed.size || a.k.born - b.k.born)[0]; let o = null;
      if (yard > YARD_MOST) o = old(free.filter((f) => Math.hypot(f.x - YARD.x, f.z - YARD.z) < 26)); else if (all > MOST) o = old(free); else o = free.find((f) => now - f.k.born > OLD) || null;
      if (o) { this.leftAt = now; this.go(o.k, now); return; }
    }
    if (now < this.stackAt) return; this.stackAt = now + 9000 + this.rnd() * 9000; if (!here.length || !free.length) return;
    const f = free[Math.floor(this.rnd() * free.length)], p = here.find((q) => Math.hypot(q.x - f.x, q.z - f.z) < 9);
    if (p && this.rnd() < 0.4 && ![...this.list.values()].some((k) => k.r[2] === FOLLOW && k.p === p)) { this.follow(f.k, p, now, 28000); return; }      // it likes the look of somebody
    const pile = free.filter((q) => q.act !== 'fly' && Math.hypot(q.x - f.x, q.z - f.z) < 7).sort((a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z)).slice(0, 2 + Math.floor(this.rnd() * 3)); if (pile.length < 2) return;
    const l = pile.map((q, n) => { q.k.until = now + 16000; return this.set(q.k, now, STACK, n, r2(f.x), r2(f.z), q, false); }); this.out.cast({ t: 'kv', a: 'is', l });
  }
}
const SAY = {
  lever(p, m, now) { if (!fit(p) || Math.hypot(p.x - LEVER.x, p.z - LEVER.z) > REACH) return this.no(p, m, 'far'); if (!pays(p, 'lever', 1 / 8, 3, now)) return this.no(p, m, 'breath'); return this.make(p, 'lever', now) ? 0 : this.no(p, m, 'busy'); },
  put(p, m, now) { if (!eats(m.f)) return 5; if (!fit(p) || Math.hypot(p.x - HOPPER.x, p.z - HOPPER.z) > REACH) return this.no(p, m, 'far'); if (!pays(p, 'lever', 1 / 8, 3, now)) return this.no(p, m, 'breath'); return this.make(p, 'food', now) ? 0 : this.no(p, m, 'busy'); },
  feed(p, m, now) {
    if (!Number.isInteger(m.i) || !eats(m.f)) return 5; const k = this.list.get(m.i), why = this.why(k, p, now); if (why) return this.no(p, m, why); if (k.crossAt !== undefined && now - k.crossAt < WARY) return this.no(p, m, 'wary');
    const f = k.fed.get(p) || { n: 0, at: -1e12 }; if (now - f.at < CHEW) return this.no(p, m, 'full'); f.n++; f.at = now; k.fed.set(p, f);
    if (f.n >= FEEDS) { this.mine(k, p, now); return 0; }
    this.out.cast({ t: 'kv', a: 'fed', i: m.i, p: p.slot, n: f.n, of: FEEDS }); if (k.r[2] === STACK) this.topple(k, now); if (k.r[2] !== HELD) this.follow(k, p, now); return 0;
  },
  take(p, m, now) {
    if (!Number.isInteger(m.i)) return 5; const k = this.list.get(m.i), why = this.why(k, p, now) || (this.heldBy(p) ? 'held' : ''); if (why) return this.no(p, m, why);
    if (k.r[2] === STACK) this.topple(k, now); k.p = p; k.mad = null; this.set(k, now, HELD, p.slot, 0, 0, { x: p.x, z: p.z }); return 0;
  },
  down(p, m, now) { const k = this.heldBy(p); if (!k) return 0; const ok = num(m.x) && num(m.z) && Math.hypot(m.x - p.x, m.z - p.z) < 4; this.roam(k, now, { x: ok ? m.x : p.x, z: ok ? m.z : p.z }, false); this.follow(k, p, now); return 0; },
  toss(p, m, now) {
    const k = this.heldBy(p); if (!k) return 0; if (![m.x, m.z, m.h, m.tx, m.tz].every(num) || Math.hypot(m.x - p.x, m.z - p.z) > 4 || Math.hypot(m.tx - m.x, m.tz - m.z) > 13) { this.roam(k, now, { x: p.x, z: p.z }); return 3; }
    const d = Math.hypot(m.tx - m.x, m.tz - m.z), r = this.roam(k, now, { x: m.tx, z: m.tz }, false); r[8] = Math.round(420 + d * 75); r[9] = r2(m.x); r[10] = r2(m.z); r[11] = r2(Math.min(2.5, Math.max(0, m.h))); this.out.cast({ t: 'kv', a: 'is', l: [r] }); this.fling(k.r[0], p, d, r[8], now); return 0;
  },
  home(p, m, now) { let n = 0; for (const k of [...this.list.values()]) if (k.p === p && n < 3) { n++; this.mine(k, p, now); } return 0; },
  pal(p, m) { if (m.k !== undefined && m.k !== 0 && m.k !== 1) return 5; p.kevPal = m.k; this.out.cast({ t: 'kv', a: 'pal', p: p.slot, ...(m.k === undefined ? {} : { k: m.k }) }, p); return 0; },
};
/** It lives with this player from now on. */
Kevins.prototype.mine = function mine(k, p) { this.list.delete(k.r[0]); this.out.cast({ t: 'kv', a: 'mine', i: k.r[0], p: p.slot, k: k.r[1] }); };
addTown(Kevins, { ROAM, LEAVE, OLD, TONG, YARD, open });
addFight(Kevins, { ROAM, FOLLOW, HELD, STACK, LEAVE, ARC, open, pays, fit });
