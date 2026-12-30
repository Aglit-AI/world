// =============================================================================
// World: raise/referee.js
// Who may put up, open, mend and break which piece (RAISE.md). Pure: no three.js, no DOM. The server keeps one per room
// (server/raise.mjs); alone and at home the game keeps one of its own and talks to it in the same words.
//   up    rs { a:'put', k, i, j, y, r, m, n, b? }   put a piece up (rules.js); n: my own number for it, b 1: my bag may pay when my stock is empty
//         rs { a:'off', i }                     take my piece down
//         rs { a:'cut', i, c }                  open cell c (0..8) of a wall or floor, or close it again
//         rs { a:'mend', i, b? }                mend it a little
//   down  rs { a:'all', l:[row], more? }        everything that stands; more: this goes on from the message before
//         rs { a:'is', l:[row], n?, w? }        new or changed pieces; to who asked: n, w: what they have left, b: how many the bag pays
//         rs { a:'gone', l:[[id, steps]], why, p }   why: off, broke, fade. steps: how far from the first one that went, it falls that much later
//         rs { a:'hurt', i, h, p }              lost health now is h, by player p
//         rs { a:'left', p }                    this player's pieces belong to nobody now
//         rs { a:'wood', w:[wood, stone, iron] }   what I have to build with
//         rs { a:'paid', l:[[item, n]] }        this went out of my bag for pieces (added up, about once a second; the server sends it as a reward is sent, so it is not lost)
//         rs { a:'no', why, n?, i? }
// A player never says what a blow does: the server hears of the blow from the fight itself and finds the piece (blow below).
// =============================================================================
import { MATS, LIMIT, MEND, canCut, FLOOR, RAMP, ROOF, H, centre, cleanPiece, inside, keptFor, rowOf, standing, strength } from './rules.js';
import { Grid } from './grid.js';
import { createSolids } from '../../../../mechanics/climb/solids.js';

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
/** What one blow does to a piece. */
export const BLOW = Object.freeze({ normal: 24, charged: 50, skill: 60, ult: 120, plunge: 70 }), LAND = 220, HELPED = 3, FOE = 20;

export class Referee {
  /**
   * out: { tell(player, message), cast(message) } · ground(x, z)
   * land(p, piece): '' when player p may change things there, or why not; keeps(piece): it never fades there · changed(piece): something about it changed
   */
  constructor(out, { ground, land = () => '', keeps = () => false, changed = null, limit = LIMIT, free = false } = {}) {
    this.out = out; this.ground = ground; this.land = land; this.keeps = keeps; this.changed = changed; this.max = limit; this.free = free;
    this.grid = new Grid(); this.solids = createSolids([this.grid]); this.next = 1; this.stock = new Map(); this.blows = []; this.raids = []; this.bills = new Map(); this.billAt = 0; this.seen = new Map(); this.sweepAt = 0; this.players = () => []; this.count = new Map();
  }
  get size() { return this.grid.all.size; }
  welcome(p, now) {
    const l = [...this.grid.all.values()].map((q) => rowOf(q, now));
    for (let n = 0; n === 0 || n < l.length; n += 500) this.out.tell(p, { t: 'rs', a: 'all', l: l.slice(n, n + 500), ...(n ? { more: 1 } : {}) });
    this.out.tell(p, { t: 'rs', a: 'wood', w: this.have(p, now) });
  }
  /** What a player has to build with, for each material: it comes back slowly by itself. */
  wood(p, now) { let w = this.stock.get(p.slot); if (!w) this.stock.set(p.slot, (w = { n: MATS.map((t) => this.max.stock * t.share), t: now })); const s = Math.max(0, now - w.t) / 1000 * this.max.back; w.n = w.n.map((n, i) => Math.min(this.max.stock * MATS[i].share, n + s * MATS[i].share)); w.t = now; return w; }
  have(p, now) { return this.wood(p, now).n.map(Math.floor); }
  /** How many of n units of material m the bag has to pay, the stock first; -1: there is not enough. bag 1: p's game says that the bag has them, as with gifts to a village. */
  purse(p, m, n, bag, now) { const short = this.free ? 0 : Math.max(0, n - Math.floor(this.wood(p, now).n[m])); return !short || (bag === 1 && MATS[m].item) ? short : -1; }
  charge(p, m, n, short, now) { if (this.free) return; this.wood(p, now).n[m] -= n - short; if (!short) return; const b = this.bills.get(p) || {}, id = MATS[m].item; b[id] = (b[id] || 0) + short; this.bills.set(p, b); }
  /** What bags owe is added up, so that quick building does not fill the list of rewards that wait for an answer. */
  collect() { for (const [p, b] of this.bills) if (!p.gone) (this.out.pay || this.out.tell)(p, { t: 'rs', a: 'paid', l: Object.entries(b) }); this.bills.clear(); }
  /** Put back pieces that were kept somewhere: rows from safeRow(). They stood before, so nothing is asked again. */
  restore(list) { const out = []; for (const p of list) { if (this.grid.taken(p)) continue; p.id = this.next++; this.lay(p); this.mine(p.o, 1); out.push(p); } return out; }
  /** Into the grid, with the height of the land it was put on. */
  lay(q) { const [x, , z] = centre(q); q.g = this.ground(x, z); this.grid.add(q); }
  mine(o, n) { if (o >= 0) this.count.set(o, Math.max(0, (this.count.get(o) || 0) + n)); }

  /** Why this piece cannot stand there, or ''. p: who asks. */
  refuse(p, q, now, bag = 0) {
    const [x, y, z] = centre(q);
    if (Math.hypot(x - p.x, z - p.z) > this.max.reach || Math.abs(y - p.y) > this.max.high) return 'far';
    if (y > this.ground(x, z) + this.max.top) return 'high';
    const no = this.land(p, q); if (no) return no;
    if (keptFor(q)) return 'kept';
    if (this.grid.taken(q)) return 'taken';
    const s = standing(q, this.ground); if (s < 0) return 'deep'; q.fl = s; if (!s && !this.grid.holds(q)) return 'air';
    for (const o of this.players()) if (o.here && !o.dead && (o !== p || q.k === RAMP || q.k === ROOF) && inside(q, o.x, o.y, o.z)) return 'body';
    if (this.size >= this.max.world) return 'world';
    if (this.grid.inArea(q) >= this.max.area) return 'area';
    if ((this.count.get(p.slot) || 0) >= this.max.mine) return 'mine';
    if (this.purse(p, q.m, MATS[q.m].cost, bag, now) < 0) return 'stock';
    return '';
  }
  /** The piece a message means, within reach, or how bad the message was. */
  pick(p, m) {
    if (!whole(m.i, 1, 1e9)) return 10; const q = this.grid.all.get(m.i); if (!q) return this.no(p, 'gone', m);
    const [x, y, z] = centre(q); return Math.hypot(x - p.x, z - p.z) > this.max.reach || Math.abs(y - p.y) > this.max.high ? this.no(p, 'far', m) : q;
  }
  /** May p change it? Their own, anything at home, and in a village whoever may build there. */
  owns(p, q) { return q.o === p.slot || this.free || (this.keeps(q) && !this.land(p, q)); }
  no(p, why, m) { this.out.tell(p, { t: 'rs', a: 'no', why, ...(whole(m.n, 1, 1e9) ? { n: m.n } : {}), ...(whole(m.i, 1, 1e9) && m.a !== 'put' ? { i: m.i } : {}) }); return 0; }
  /** One message from player p. Returns 0, or how bad it was (for the server's trouble count). */
  hear(p, m, now) {
    if (typeof m.a !== 'string' || !own(SAY, m.a)) return 10;
    const b = p.rsB || (p.rsB = { n: this.max.burst, t: now }); b.n = Math.min(this.max.burst, b.n + Math.max(0, now - b.t) / 1000 * this.max.rate); b.t = now;
    if (b.n < 1) { this.no(p, 'fast', m); return 0.3; } b.n--;
    if (p.dead || !p.here) return this.no(p, 'now', m);
    return SAY[m.a].call(this, p, m, now) || 0;
  }
  /** Take pieces away; what hung on them falls after them. */
  drop(list, why, by, now) {
    const gone = []; for (const q of list) if (this.grid.remove(q.id)) { gone.push([q, 0]); this.mine(q.o, -1); if (this.changed) this.changed(q); } if (!gone.length) return;
    for (const [q, n] of this.grid.loose(gone.map((g) => g[0]))) { this.grid.remove(q.id); this.mine(q.o, -1); if (this.changed) this.changed(q); gone.push([q, n]); }
    this.out.cast({ t: 'rs', a: 'gone', l: gone.map(([q, n]) => [q.id, n]), why, p: by }); void now;
  }
  /** Is this player shut in? A flood over the ground round their feet that gets nowhere. */
  shutIn(p) {
    const T = 0.5, y = p.y + 0.9, seen = new Set(['0,0']), list = [[0, 0]];
    for (let n = 0; n < list.length; n++) {
      const [a, b] = list[n]; if (Math.hypot(a, b) * T > 9 || list.length > 900) return false;
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = (a + u) + ',' + (b + v); if (seen.has(k)) continue; const x = p.x + a * T, z = p.z + b * T;
        if (this.solids.at(x + u * T, z + v * T, y) || this.solids.at(x + u * T / 2, z + v * T / 2, y)) continue; seen.add(k); list.push([a + u, b + v]);
      }
    }
    return true;
  }
  /** Player p strikes (a move the fight has accepted), looking along yaw: it lands a moment later. */
  strike(p, kind, yaw, far, now) { if (own(BLOW, kind) && this.size && this.blows.length < 400) this.blows.push({ p, kind, yaw, far, at: now + (kind === 'plunge' ? 0 : LAND) }); }
  /** What such a blow meets first, or null. */
  aim(p, kind, yaw, far) {
    const hit = (x, y, z) => { const s = this.solids.at(x, z, y); return s ? s.piece : null; };
    if (kind === 'plunge') return hit(p.x, p.y - 0.12, p.z);
    for (let d = 0.2; d <= (far ? 16 : 3); d += 0.14) for (const h of [1, 1.7, 0.45]) for (const t of far ? [0] : [0, 0.35, -0.35]) { const q = hit(p.x + Math.sin(yaw + t) * d, p.y + h, p.z + Math.cos(yaw + t) * d); if (q && !(q.k === RAMP && d < 0.8)) return q; }
    return null;
  }
  land_(b, now) {
    const { p } = b; if (!p.here || p.dead) return; const q = this.aim(p, b.kind, b.yaw, b.far); if (!q) return;
    const shut = this.shutIn(p); if (!shut && (q.o === p.slot || this.land(p, q))) return;          // one's own work is taken down, not beaten; but nobody stays shut in
    this.hurt(q, BLOW[b.kind] * (shut ? HELPED : 1), p.slot, now);
  }
  /**
   * A monster at (x, z) begins attack a (data.js) towards yaw, at a target dist metres away: when the wind-up is over it meets the pieces in its way.
   * weight: 1, more for the strong ones. What is kept for good (homes, villages) is not touched.
   */
  foe(x, z, yaw, dist, a, weight, now) {
    if (!this.size || this.raids.length > 200) return; const num = (v) => (Number.isFinite(v) ? v : 0), shot = num(a.speed) > 0 && !a.reach, own_ = shot ? 0 : num(a.reach) + num(a.dist) || num(a.length), wide = shot ? 0 : num(a.radius);
    this.raids.push({ x, z, yaw, wide: own_ ? 0 : Math.min(wide, 8), far: shot || (!own_ && !wide) ? Math.min(dist, 24) : Math.min(own_ + 0.6, 12), n: FOE * weight, at: now + ((Number(a.windup) || 0.5) + (shot ? 0.3 : 0.08)) * 1000 });
  }
  raid(b, now) {
    const y = this.ground(b.x, b.z), hits = new Set(), look_ = (yaw, far) => { for (let d = 0.3; d <= far; d += 0.16) for (const h of [1, 0.4, 1.8]) { const s = this.solids.at(b.x + Math.sin(yaw) * d, b.z + Math.cos(yaw) * d, y + h); if (s) return hits.add(s.piece); } for (const q of this.doors(b.x, b.z, yaw, far)) return hits.add(q); return null; };
    if (b.wide) for (let k = 0; k < 8 && hits.size < 4; k++) look_(b.yaw + k * Math.PI / 4, b.wide); else look_(b.yaw, b.far);
    for (const q of hits) if (this.grid.all.has(q.id) && !this.keeps(q)) this.hurt(q, b.n, -1, now);
  }
  /** Walls whose closed door lies on a way: a monster knocks at it. */
  *doors(x, z, yaw, far) { for (let d = 0.3; d <= far; d += 0.3) { const px = x + Math.sin(yaw) * d, pz = z + Math.cos(yaw) * d; let f = null; this.grid.near(px, pz, 0.1, (s) => { if (!f && s.piece.leaves.includes(s) && Math.abs(px - s.x) <= s.hx + 0.1 && Math.abs(pz - s.z) <= s.hz + 0.1) f = s.piece; }, true); if (f) { yield f; return; } } }
  hurt(q, n, by, now) { q.hurt += n; if (this.changed) this.changed(q); if (strength(q, now) <= 0) this.drop([q], 'broke', by, now); else this.out.cast({ t: 'rs', a: 'hurt', i: q.id, h: Math.round(q.hurt), p: by }); }
  /** A player's seat was given up: what they built stays, and fades when nobody comes. */
  leave(slot) { let any = false; for (const q of this.grid.all.values()) if (q.o === slot) { q.o = -1; any = true; if (this.changed) this.changed(q, true); } this.count.delete(slot); this.stock.delete(slot); this.blows = this.blows.filter((b) => b.p.slot !== slot); if (any) this.out.cast({ t: 'rs', a: 'left', p: slot }); }
  tick(now) {
    if (this.bills.size && now - this.billAt >= 1000) { this.billAt = now; this.collect(); }
    if (this.blows.length) { const due = this.blows.filter((b) => b.at <= now); if (due.length) { this.blows = this.blows.filter((b) => b.at > now); for (const b of due) this.land_(b, now); } }
    if (this.raids.length) { const due = this.raids.filter((b) => b.at <= now); if (due.length) { this.raids = this.raids.filter((b) => b.at > now); for (const b of due) this.raid(b, now); } }
    if (now - this.sweepAt < 2000) return; this.sweepAt = now; if (!this.size) { this.seen.clear(); return; }
    const all = [...this.players()].filter((p) => p.here), old = [];
    for (const [key, l] of this.grid.areas) {
      const [a, b] = key.split(',').map(Number), w = this.max.span, x0 = a * w, z0 = b * w;
      const by = all.some((p) => Math.hypot(Math.max(x0 - p.x, 0, p.x - x0 - w), Math.max(z0 - p.z, 0, p.z - z0 - w)) < this.max.near);
      if (by || !this.seen.has(key)) this.seen.set(key, now); else if (now - this.seen.get(key) > this.max.idle * 1000) old.push(...l.filter((q) => !this.keeps(q)));
    }
    const moved = []; for (const q of this.grid.all.values()) { const [x, , z] = centre(q); if (Math.abs(this.ground(x, z) - q.g) < 0.5) continue; const s = standing(q, this.ground); if (s < 0 || (q.fl & 1 && !s)) moved.push(q); }
    if (moved.length) this.drop(moved, 'broke', -1, now);              // somebody dug the ground away, or heaped it over them
    if (old.length) this.drop(old, 'fade', -1, now); for (const key of this.seen.keys()) if (!this.grid.areas.has(key)) this.seen.delete(key);
  }
}
const SAY = {
  put(p, m, now) {
    const q = cleanPiece(m); if (!q || !whole(m.n, 1, 1e9)) return 10;
    const why = this.refuse(p, q, now, m.b); if (why) return this.no(p, why, m); const from = this.purse(p, q.m, MATS[q.m].cost, m.b, now);
    q.id = this.next++; q.o = p.slot; q.at = now; this.lay(q); this.mine(p.slot, 1); this.charge(p, q.m, MATS[q.m].cost, from, now); if (this.changed) this.changed(q);
    this.out.cast({ t: 'rs', a: 'is', l: [rowOf(q, now)] }, p); this.out.tell(p, { t: 'rs', a: 'is', l: [rowOf(q, now)], n: m.n, w: this.have(p, now), ...(from ? { b: from } : {}) }); return 0;
  },
  off(p, m, now) {
    const q = this.pick(p, m); if (typeof q === 'number') return q;
    if (!this.owns(p, q)) return this.no(p, 'yours', m);
    const w = this.wood(p, now); if (q.o === p.slot) w.n[q.m] = Math.min(this.max.stock * MATS[q.m].share, w.n[q.m] + MATS[q.m].cost * Math.max(0, Math.min(1, 1 - q.hurt / MATS[q.m].full)));
    this.drop([q], 'off', p.slot, now); this.out.tell(p, { t: 'rs', a: 'wood', w: this.have(p, now) }); return 0;
  },
  cut(p, m, now) {
    if (!whole(m.c, 0, 8)) return 10; const q = this.pick(p, m); if (typeof q === 'number') return q; if (!this.owns(p, q)) return this.no(p, 'yours', m);
    const cut = q.cut ^ (1 << m.c); if (!canCut(q, cut)) return this.no(p, 'cut', m);
    if (!(cut >> m.c & 1)) for (const o of this.players()) if (o.here && !o.dead && (inside(q, o.x, o.y, o.z, 0.3) || (q.k === FLOOR && Math.abs(o.x - centre(q)[0]) < 2.2 && Math.abs(o.z - centre(q)[2]) < 2.2 && o.y < q.y / 4 - 0.05 && o.y + 1.7 > q.y / 4 - 0.2))) return this.no(p, 'body', m);
    q.cut = cut; this.grid.reshape(q); if (this.changed) this.changed(q); this.out.cast({ t: 'rs', a: 'is', l: [rowOf(q, now)] }); return 0;
  },
  mend(p, m, now) {
    const q = this.pick(p, m); if (typeof q === 'number') return q; if (!this.owns(p, q) && this.land(p, q)) return this.no(p, 'yours', m); if (q.hurt <= 0) return this.no(p, 'whole', m);
    const from = this.purse(p, q.m, 1, m.b, now); if (from < 0) return this.no(p, 'stock', m); this.charge(p, q.m, 1, from, now);
    q.hurt = Math.max(0, q.hurt - MATS[q.m].full * MEND); if (this.changed) this.changed(q); this.out.cast({ t: 'rs', a: 'hurt', i: q.id, h: Math.round(q.hurt), p: p.slot }); this.out.tell(p, { t: 'rs', a: 'wood', w: this.have(p, now) }); return 0;
  },
};
