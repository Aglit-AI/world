// =============================================================================
// wood/referee.js - which blow counts, when a tree falls and which way, who gets the wood, when it grows back (WOOD.md).
// Pure: no three.js, no DOM. The server keeps one for each world (server/wood.mjs); a game played alone keeps its own and
// talks to it in the same words.
//   up    wd { a:'hit', i, k }          I hit tree i with a weapon (k 0), a plain axe (1) or a good one (2)
//         wd { a:'take', n }            I pick up log n
//         wd { a:'plant', x, z }        I plant a seed here
//   down  wd { a:'all', cut:[[i, at, back, yaw]], hurt:[[i, left]], saps:[card], logs:[card] }     to a newcomer
//         wd { a:'chip', i, p, k, left }           left: 0..1 of its strength
//         wd { a:'fall', i, p, yaw, at, back }     at: when it starts to creak; back: when it stands again (0: a planted one, gone for good);
//                                                   at 0: something was built there, so neither tree nor stump is seen
//         wd { a:'logs', i, l:[[n, x, z, r]] }     wd { a:'gone', n, p }     wd { a:'back', i }
//         wd { a:'sap', s: [i, x, z, kind, scale, at, ready, p] }           wd { a:'dead', i }     a planted tree that grew too old
//         wd { a:'got', l:[[item, n]], n? }        paid to one player       wd { a:'no', why, left? }
// A player never names an amount, a direction or a reward.
// =============================================================================
import { WOOD, KINDS, hpOf, logsOf, sticksOf, lengthOf } from './rules.js';

const whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, num = (v) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 4096;
const cm = (v) => Math.round(v * 100) / 100, fit = (p) => p.here && !p.dead && !p.away, CELL = 40;
export const PLANTED = 100000;               // numbers from here on are planted trees

export class Trees {
  /** rows: [[x, z, kind, scale, kept?]] · out: { tell(p, m), cast(m), pay(p, m) } · world: { ground(x, z), kindAt(x, z), crush(p, x, z, yaw, len), who(p), chance(), swung?(p), built?(x, z), blocked?(x, z) } */
  constructor(rows, out, world) {
    this.rows = rows; this.out = out; this.world = world;
    this.cut = new Map(); this.hurt = new Map(); this.saps = new Map(); this.logs = new Map(); this.later = []; this.felled = new Map(); this.next = PLANTED; this.log = 1;
    this.grid = new Map(); rows.forEach((t, i) => { const k = this.key(t[0], t[1]); (this.grid.get(k) || this.grid.set(k, []).get(k)).push(i); });
  }
  key(x, z) { return Math.floor(x / CELL) + ',' + Math.floor(z / CELL); }
  near(x, z, r, fn) { for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (const n of this.grid.get(i + ',' + j) || []) if (Math.hypot(this.rows[n][0] - x, this.rows[n][1] - z) <= r) fn(n); }
  /** Tree i as [x, z, kind, scale, kept], or null when there is none. */
  tree(i) { if (i < PLANTED) return this.rows[i] || null; const s = this.saps.get(i); return s ? [s.x, s.z, s.k, s.s] : null; }
  card(i) { const s = this.saps.get(i); return [i, s.x, s.z, s.k, s.s, s.at, s.ready, s.p]; }
  welcome(p, ms) {
    const hurt = []; for (const [i, h] of this.hurt) if (ms - h.at < WOOD.HEAL) hurt.push([i, h.hp / h.max]);
    this.out.tell(p, { t: 'wd', a: 'all', cut: [...this.cut].map(([i, c]) => [i, c.at, c.back, c.yaw]), hurt, saps: [...this.saps.keys()].map((i) => this.card(i)), logs: [...this.logs].map(([n, l]) => [n, l.x, l.z, l.r]) });
  }
  no(p, why, left) { this.out.tell(p, { t: 'wd', a: 'no', why, ...(left ? { left: Math.ceil(left) } : {}) }); return 0; }

  /** A player's word. Returns how bad it was: 0 for an honest one. */
  hear(p, m, ms) {
    const b = p.woodB || (p.woodB = { n: 10, at: ms }); b.n = Math.min(10, b.n + Math.max(0, ms - b.at) / 1000 * 5); b.at = ms;
    if (m.a !== 'hit' && m.a !== 'take' && m.a !== 'plant') return 10;
    if (b.n < 1) return 0.5; b.n--;
    if (m.a === 'hit') return !whole(m.i, 0, 1e9) || !whole(m.k, 0, WOOD.BLOW.length - 1) ? 10 : fit(p) ? this.hit(p, m, ms) : 0;
    if (m.a === 'take') return !whole(m.n, 1, 1e9) ? 10 : fit(p) ? this.take(p, m.n, ms) : 0;
    return !num(m.x) || !num(m.z) ? 10 : fit(p) ? this.plant(p, cm(m.x), cm(m.z), ms) : 0;
  }
  hit(p, m, ms) {
    const t = this.tree(m.i); if (!t) return m.i < PLANTED ? 5 : 0;
    if (this.cut.has(m.i)) return 0;                                     // somebody else's blow was the last one
    if (Math.hypot(p.x - t[0], p.z - t[1]) > WOOD.REACH + 1) return 1;
    if (ms - (p.woodAt === undefined ? -1e9 : p.woodAt) < WOOD.GAP) return 0;
    if (this.world.swung && !this.world.swung(p)) return 0.5;            // no swing was seen
    if (t[4]) return this.no(p, 'kept');
    const s = this.saps.get(m.i); if (s && ms < s.ready) return this.no(p, 'young');
    let h = this.hurt.get(m.i);
    if (!h || ms - h.at > WOOD.HEAL) {
      const f = this.quota(p, ms); if (f.n >= WOOD.HOUR) return this.no(p, 'tired', (f.until - ms) / 60000);
      if (!s && this.thin(t)) return this.no(p, 'grove');
      const max = hpOf(t[3]); this.hurt.set(m.i, h = { hp: max, max, at: ms, by: new Map() });
    }
    p.woodAt = ms; h.at = ms; h.hp -= WOOD.BLOW[m.k]; h.by.set(p, (h.by.get(p) || 0) + 1);
    if (h.hp > 0) { this.out.cast({ t: 'wd', a: 'chip', i: m.i, p: p.slot, k: m.k, left: cm(h.hp / h.max) }); return 0; }
    this.fell(p, m.i, t, h, ms); return 0;
  }
  /** Trees this player felled in the running hour. It follows the person, not the seat. */
  quota(p, ms) { const k = this.world.who(p); let f = this.felled.get(k); if (!f || ms > f.until) this.felled.set(k, f = { n: 0, until: ms + 3600000 }); return f; }
  /** Would one more leave this grove too bare? */
  thin(t) { let all = 0, down = 0; this.near(t[0], t[1], WOOD.GROVE, (n) => { all++; if (this.cut.has(n)) down++; }); return down + 1 > Math.max(2, all * WOOD.GROVE_SHARE); }
  fell(p, i, t, h, ms) {
    this.hurt.delete(i); this.quota(p, ms).n++;
    // away from whoever struck last, a little to one side, as trees do
    const yaw = cm(Math.atan2(t[0] - p.x, t[1] - p.z) + (this.world.chance() - 0.5) * 0.35), at = Math.round(ms), wild = i < PLANTED;
    const back = wild ? Math.round(ms + WOOD.BACK[0] + this.world.chance() * (WOOD.BACK[1] - WOOD.BACK[0])) : 0;
    if (wild && this.cut.size >= WOOD.DOWN) this.stand([...this.cut].sort((a, b) => a[1].back - b[1].back)[0][0]);
    this.cut.set(i, { at, back, yaw }); this.out.cast({ t: 'wd', a: 'fall', i, p: p.slot, yaw, at, back });
    const len = lengthOf(t[2], t[3]), helpers = [...h.by.keys()];
    this.later.push({ ms: ms + WOOD.CREAK + WOOD.FALL, go: () => this.world.crush(p, t[0], t[1], yaw, len) });
    this.later.push({ ms: ms + WOOD.CREAK + WOOD.FALL + WOOD.LIE, go: (now) => this.split(i, t, yaw, len, helpers, now) });
  }
  /** The trunk becomes logs; everybody who helped gets sticks, and now and then a seed. */
  split(i, t, yaw, len, helpers, ms) {
    const n = logsOf(t[3]), l = [];
    for (let k = 0; k < n; k++) {
      const d = 1.1 + (len * 0.62 - 1.1) * (n > 1 ? k / (n - 1) : 0), side = (k % 2 ? 0.22 : -0.22), x = cm(t[0] + Math.sin(yaw) * d + Math.cos(yaw) * side), z = cm(t[1] + Math.cos(yaw) * d - Math.sin(yaw) * side), id = this.log++;
      while (this.logs.size >= WOOD.LOGS) this.lose(this.logs.keys().next().value, -1);
      const r = cm(yaw + (this.world.chance() - 0.5) * 0.5); this.logs.set(id, { x, z, r, at: ms, by: helpers }); l.push([id, x, z, r]);
    }
    this.out.cast({ t: 'wd', a: 'logs', i, l });
    for (const p of helpers) if (!p.gone) { const g = [['stick', sticksOf(t[3])]]; if (this.world.chance() < WOOD.SEED) g.push(['tree_seed', 1]); this.out.pay(p, { t: 'wd', a: 'got', l: g }); }
    if (i >= PLANTED) { this.saps.delete(i); this.cut.delete(i); }
  }
  lose(n, slot) { this.logs.delete(n); this.out.cast({ t: 'wd', a: 'gone', n, p: slot }); }
  take(p, n, ms) {
    const l = this.logs.get(n); if (!l) return 0;                        // somebody was quicker
    if (Math.hypot(p.x - l.x, p.z - l.z) > WOOD.TAKE + 1) return 0.5;
    if (ms - l.at < WOOD.LOG_MINE && !l.by.includes(p) && l.by.some((q) => !q.gone)) return this.no(p, 'theirs');
    this.lose(n, p.slot); this.out.pay(p, { t: 'wd', a: 'got', l: [['wood', WOOD.LOG]], n }); return 0;
  }
  plant(p, x, z, ms) {
    if (Math.hypot(p.x - x, p.z - z) > WOOD.REACH) return this.no(p, 'far');
    if (!this.world.ground(x, z)) return this.no(p, 'ground');
    let close = false; this.near(x, z, WOOD.APART, () => { close = true; });
    for (const s of this.saps.values()) if (Math.hypot(s.x - x, s.z - z) < WOOD.APART) close = true;
    if (close) return this.no(p, 'close');
    const who = this.world.who(p); let mine = 0; for (const s of this.saps.values()) if (s.who === who) mine++;
    if (mine >= WOOD.SAPS_EACH) return this.no(p, 'many');
    if (this.saps.size >= WOOD.SAPS) return this.no(p, 'full');
    const i = this.next++; this.saps.set(i, { x, z, k: this.world.kindAt(x, z), s: cm(0.85 + this.world.chance() * 0.35), at: Math.round(ms), ready: Math.round(ms + WOOD.GROW), p: p.slot, who });
    this.out.cast({ t: 'wd', a: 'sap', s: this.card(i) }); return 0;
  }
  stand(i) { this.cut.delete(i); this.out.cast({ t: 'wd', a: 'back', i }); }
  /** A few times a second. people: who is about, so that no tree grows up through somebody. */
  tick(ms, people = []) {
    for (let n = this.later.length - 1; n >= 0; n--) if (ms >= this.later[n].ms) this.later.splice(n, 1)[0].go(ms);
    if (ms - (this.slowAt || 0) < 1000) return; this.slowAt = ms;
    for (const [i, c] of this.cut) if (c.back && ms >= c.back) { const t = this.tree(i); if (people.some((p) => Math.hypot(p.x - t[0], p.z - t[1]) < 1.6) || (this.world.blocked && this.world.blocked(t[0], t[1]))) continue; this.stand(i); }
    if (this.world.built && ms - (this.builtAt || -1e9) >= 5000) {        // a building on the spot: no tree and no stump until it is gone
      this.builtAt = ms; for (let i = 0; i < this.rows.length; i++) { const t = this.rows[i]; if (!this.world.built(t[0], t[1])) continue; const c = this.cut.get(i); if (c && !c.at) { c.back = ms + 30000; continue; } this.hurt.delete(i); this.cut.set(i, { at: 0, back: Math.round(ms + 30000), yaw: 0 }); this.out.cast({ t: 'wd', a: 'fall', i, p: -1, yaw: 0, at: 0, back: Math.round(ms + 30000) }); }
    }
    for (const [i, h] of this.hurt) if (ms - h.at > WOOD.HEAL) this.hurt.delete(i);
    for (const [n, l] of this.logs) if (ms - l.at > WOOD.LOG_LIFE) this.lose(n, -1);
    for (const [i, s] of this.saps) if (ms > s.ready + WOOD.OLD && !this.cut.has(i)) { this.saps.delete(i); this.hurt.delete(i); this.out.cast({ t: 'wd', a: 'dead', i }); }
    for (const [k, f] of this.felled) if (ms > f.until) this.felled.delete(k);
  }
}
/** Which tree a seed becomes, by the land it is planted in. */
export const kindFor = (biome) => KINDS.indexOf({ meadow: 'roundTree', highlands: 'pine', marsh: 'willow', badlands: 'charTree', peak: 'snowPine', crown: 'blossomTree' }[biome] || 'roundTree');
