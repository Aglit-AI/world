import { RECRUITMENT_ENABLED } from '../wildlife/rules.js';
// =============================================================================
// trapping/referee.js - who may lay a trap, where and how many, what it catches and for how long (TRAPPING.md). Pure: no three.js, no DOM.
// The server keeps one per room (relay at the end); a game played alone keeps one of its own and talks to it in the same words.
//   up    tr { a:'set', k, x, z }       lay a trap of kind k there
//         tr { a:'step', i, w }         wild animal w stands on trap i (its steps are worked out in the games, so a game says it; the place is checked)
//         tr { a:'step', i }            a little creature only my game shows stands on my own trap i
//         tr { a:'bait', k, i }         a Hush Bun for held creature i of kind k ('m', 'w', or 'o' with the trap's number)
//   down  tr { a:'all', l:[card] }      to a newcomer             tr { a:'set', ...card }   card: { i, k, p, x, z, at, y: when it is ready }
//         tr { a:'snap', i, at, l:[[kind, id, ms, lead]] }        it caught these. kind 'm' monster, 'w' animal, 'f' great foe (lead: who moves it),
//                                                                 'o' the trap owner's own little creature; ms 0: too wary, it tore the trap
//         tr { a:'calm', k, i, p, ms }  it took p's bun and is hushed in ms     tr { a:'hush', k, i, p, d, x, z, l:[[player, [[item, n]]]] }   what each gets
//         tr { a:'end', i, why }        'old' | 'more' | 'left' | 'done'         tr { a:'no', why }   'far' | 'ground' | 'close' | 'full' | 'rate' | 'loose' | 'great' | 'strong'
// A player never says how long anything is held, and never names a reward.
// =============================================================================
import { heightAt, slopeAt } from '../../../../core.js';
import { STATUSES_NET, ENEMY_STATES, EF } from '../../../../net/protocol.js';
import { FOES } from '../../battles/worldboss/foes.js';
import { LOOT, burst, seedFor, anySeed } from '../../equipment/loot/table.js';
import { TRAPS, LIMIT, HUSH, holdTime, isWorn } from './rules.js';

const num = (v) => typeof v === 'number' && v >= -1e5 && v <= 1e5, whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const cm = (v) => Math.round(v * 100) / 100;

export class Traps {
  /** out: { tell(player, m), cast(m) } · world: { ground(x, z) -> may a trap lie there, prey(x, z, r) -> [{ k, i, x, z, r, size, fly, lead }],
   *  animal(w, x, z, r) -> prey or null, hold(prey, ms), about(k, i) -> { x, z, size, share } or null, calm(k, i, ms), take(k, i, p) -> { d, x, z, l } or null } */
  constructor(out, world) { this.out = out; this.world = world; this.list = new Map(); this.next = 1; this.known = new Map(); this.calms = new Map(); }
  card(t) { return { i: t.i, k: t.k, p: t.p.slot, x: t.x, z: t.z, at: t.at, y: t.ready }; }
  welcome(p) { this.out.tell(p, { t: 'tr', a: 'all', l: [...this.list.values()].filter((t) => !t.sprung).map((t) => this.card(t)) }); }
  end(t, why) { this.list.delete(t.i); this.out.cast({ t: 'tr', a: 'end', i: t.i, why }); }
  no(p, why) { this.out.tell(p, { t: 'tr', a: 'no', why }); return 0; }

  /** A player's word. Returns how bad it was: 0 for an honest one. */
  hear(p, m, ms) {
    const b = p.trapB || (p.trapB = { n: 8, at: ms });
    b.n = Math.min(8, b.n + Math.max(0, ms - b.at) / 1000 * 3); b.at = ms;
    if (m.a !== 'set' && m.a !== 'step' && m.a !== 'bait') return 10;
    if (b.n < 1) { if (m.a !== 'step') this.no(p, 'rate'); return 0.5; }
    b.n--;
    if (p.dead || p.away || !p.here) return 0;
    return m.a === 'set' ? this.set(p, m, ms) : m.a === 'bait' ? this.bait(p, m, ms) : this.step(p, m, ms);
  }
  /** The player only says whom the bun is for. Whether it is held, tired enough and near is looked up here. */
  bait(p, m, ms) {
    if (!RECRUITMENT_ENABLED && m.k === 'w') return this.no(p, 'loose');
    if (!['m', 'w', 'o', 'e', 'f'].includes(m.k) || !(whole(m.i, 0, 1e9) || (m.k === 'f' && typeof m.i === 'string' && m.i.length < 40))) return 10;
    if (m.k === 'f') return this.no(p, 'great');
    const key = m.k + ':' + m.i, o = m.k === 'o', t = o ? this.list.get(m.i) : null, s = o ? t && t.p === p && t.sprung && t.own && ms < t.over ? { t, until: t.over } : null : this.holding(m.k, m.i, ms);
    if (!s || this.calms.has(key)) return this.no(p, 'loose');
    const q = o ? { x: t.x, z: t.z, size: 'animal', share: 1 } : this.world.about(m.k, m.i);
    if (!q) return this.no(p, 'loose');
    if (q.x === undefined && s.t) { q.x = s.t.x; q.z = s.t.z; }
    if (Math.hypot(p.x - q.x, p.z - q.z) > HUSH.REACH) return this.no(p, 'far');
    if (q.size === 'great') return this.no(p, 'great');
    if (q.size !== 'animal' && !isWorn(q.size, q.share)) return this.no(p, 'strong');
    s.until = Math.max(s.until, ms + HUSH.MS + 400); if (s.t) s.t.over = Math.max(s.t.over, s.until);
    this.calms.set(key, { k: m.k, i: m.i, p, at: ms + HUSH.MS });
    if (!o) this.world.calm(m.k, m.i, HUSH.MS + 400);
    this.out.cast({ t: 'tr', a: 'calm', k: m.k, i: m.i, p: p.slot, ms: HUSH.MS });
    return 0;
  }
  hush(c) {
    const r = c.k === 'o' ? { d: '', x: 0, z: 0, l: [] } : this.world.take(c.k, c.i, c.p); if (!r) return;
    const { after, ...say } = r; this.out.cast({ t: 'tr', a: 'hush', k: c.k, i: c.i, p: c.p.slot, ...say }); if (after) after();
  }
  set(p, m, ms) {
    if (typeof m.k !== 'string' || !Object.hasOwn(TRAPS, m.k) || !num(m.x) || !num(m.z)) return 10;
    const T = TRAPS[m.k];
    if (ms - (p.trapAt === undefined ? -1e9 : p.trapAt) < T.lay) return this.no(p, 'rate');
    if (Math.hypot(m.x - p.x, m.z - p.z) > LIMIT.REACH) return this.no(p, 'far');
    if (!this.world.ground(m.x, m.z)) return this.no(p, 'ground');
    for (const t of this.list.values()) if (!t.sprung && Math.hypot(t.x - m.x, t.z - m.z) < LIMIT.APART) return this.no(p, 'close');
    const mine = [...this.list.values()].filter((t) => t.p === p && !t.sprung);
    if (mine.length < LIMIT.EACH && this.list.size >= LIMIT.ROOM) return this.no(p, 'full');
    if (mine.length >= LIMIT.EACH) this.end(mine[0], 'more');
    const t = { i: this.next++, k: m.k, p, x: cm(m.x), z: cm(m.z), at: Math.round(ms), ready: Math.round(ms + T.arm), sprung: 0 };
    this.list.set(t.i, t); p.trapAt = ms;
    this.out.cast({ t: 'tr', a: 'set', ...this.card(t) });
    return 0;
  }
  step(p, m, ms) {
    if (!whole(m.i, 1, 1e9) || (m.w !== undefined && !whole(m.w, 0, 65535))) return 10;
    const t = this.list.get(m.i);
    if (!t || t.sprung || ms < t.ready) return 0;                    // it closed a moment ago
    if (Math.hypot(p.x - t.x, p.z - t.z) > 60) return 1;
    if (m.w === undefined) { if (t.p !== p) return 1; this.snap(t, [{ k: 'o', i: 0, size: 'small' }], ms); return 0; }
    const q = this.world.animal(m.w, t.x, t.z, TRAPS[t.k].r);
    if (!q) return q === undefined ? 0 : 1;                          // undefined: nobody here knows the animals
    if (this.wary(q, ms)) return 0;
    this.snap(t, [q], ms);
    return 0;
  }
  key(q) { return q.k + ':' + q.i; }
  wary(q, ms) { const s = this.known.get(this.key(q)); return !!s && ms < s.until + LIMIT.REST; }
  /** Is this creature held right now? For whatever builds on traps. Returns { until, p, trap } or null. */
  holding(k, i, ms) { const s = this.known.get(k + ':' + i); return s && ms < s.until ? s : null; }
  snap(t, prey, ms) {
    const l = [];
    let longest = 0;
    for (const q of prey) {
      let s = this.known.get(this.key(q));
      if (q.k === 'o') s = { n: 0 };
      else if (!s || ms - s.at > LIMIT.FORGET) this.known.set(this.key(q), s = { n: 0, at: ms, until: 0 });
      const d = holdTime(t.k, q.size, s.n);
      s.n++; s.at = ms; s.until = ms + d; s.p = t.p; s.trap = t.k; s.t = t; if (q.k === 'o') t.own = true;
      longest = Math.max(longest, d);
      if (d) this.world.hold(q, d);
      l.push([q.k, q.i, d, q.lead === undefined ? -1 : q.lead]);
    }
    t.sprung = ms; t.over = ms + longest;
    this.out.cast({ t: 'tr', a: 'snap', i: t.i, at: Math.round(ms), l });
  }
  /** Several times a second. */
  tick(ms) {
    for (const [key, c] of this.calms) if (ms >= c.at) { this.calms.delete(key); this.hush(c); }
    for (const t of [...this.list.values()]) {
      if (t.sprung) { if (ms > t.over + 600) this.end(t, 'done'); continue; }
      const T = TRAPS[t.k];
      if (ms > t.at + T.life) { this.end(t, 'old'); continue; }
      if (ms < t.ready) continue;
      const near = this.world.prey(t.x, t.z, T.r).filter((q) => (T.flyers || !q.fly) && !this.wary(q, ms));
      if (!near.length) continue;
      const far = (q) => Math.hypot(q.x - t.x, q.z - t.z);
      this.snap(t, near.sort((a, b) => far(a) - far(b)).slice(0, T.most), ms);
    }
    if (this.known.size > 200) for (const [k, s] of this.known) if (ms - s.at > LIMIT.FORGET) this.known.delete(k);
  }
  leave(p) { for (const [key, c] of this.calms) if (c.p === p) this.calms.delete(key); for (const t of [...this.list.values()]) if (t.p === p && !t.sprung) this.end(t, 'left'); }
}

/** Dry, fairly level, not in the water. */
export const openGround = (x, z) => heightAt(x, z) > 0.3 && slopeAt(x, z) < 0.55;

// ---- one for each room of the server ------------------------------------------------------------------------------------------------
const STAGGER = STATUSES_NET.indexOf('stagger'), OUT = new Set(['hidden', 'dormant', 'intro', 'dead', 'return'].map((s) => ENEMY_STATES.indexOf(s)));
const sizeOf = (def) => (def.boss || def.external ? 'great' : def.elite || (def.radius || 0) >= 1.2 ? 'strong' : 'small');
/** What a hushed creature gives on top of its ordinary share: another round, always with the rarer piece. */
export function gift(d, seed) {                                // d: a foe's id, or a row like those of LOOT
  const r = typeof d === 'string' ? LOOT[d] : d; if (!r) return [];
  const l = burst(r, seed, true).map((q) => [q.ref, q.count]); if (!l.some((q) => q[0] === r.rare)) l.push([r.rare, 1]);       // that is what a bun is for
  return l;
}
const SLEEPERS = { wyndlass: 1, umbral_warden: 1, treelliot: 1 };      // great foes that lie still at home: their fourth number is 0 then
/** animals.js adds the wild animals here: animal(room, w, x, z, r) -> prey or null. */
export const parts = { animal: null, about: null, take: null };
function roomWorld(room) {
  return {
    ground: openGround,
    prey(x, z, r) {
      const l = [];
      for (const g of room.groups.values()) {
        if (Math.hypot(g.x - x, g.z - z) > (g.reach || 0) + 90) continue;
        for (const e of g.members) {
          if (!e.alive || !e.placed && Math.hypot(g.x - x, g.z - z) > (g.reach || 0) || OUT.has(e.state) || e.flags & EF.HIDDEN || room.now < e.invulnT) continue;
          if (Math.hypot(e.x - x, e.z - z) > r + (e.def.radius || 0.4) * 0.5) continue;
          l.push({ k: 'm', i: e.id, e, x: e.x, z: e.z, fly: (e.def.hover || 0) > 0.6, size: sizeOf(e.def) });
        }
      }
      if (room.foes) for (const F of room.foes.values()) {
        const a = F.act;
        if (!a || !F.lead || !F.seen.size || room.now < F.backAt || Math.hypot(a[0] - x, a[1] - z) > r + 1) continue;
        if ((F.id === 'bellmother' && (a[3] < 2 || a[3] > 4)) || (SLEEPERS[F.id] && a[3] === 0)) continue;
        const small = FOES[F.id].rule && FOES[F.id].rule.BLOW > 0.2;
        l.push({ k: 'f', i: F.id, x: a[0], z: a[1], fly: false, size: small ? 'small' : 'great', lead: F.lead.slot });
      }
      return l;
    },
    animal: (w, x, z, r) => (parts.animal ? parts.animal(room, w, x, z, r) : undefined),
    about(k, i) {
      if (k === 'w') return parts.about ? parts.about(room, i) : null;
      const e = k === 'm' ? room.byId.get(i) : null; return e && e.alive ? { x: e.x, z: e.z, size: sizeOf(e.def), share: e.hp / e.maxHp } : null;
    },
    calm(k, i, ms) { const e = k === 'm' && room.byId.get(i); if (e) { e.invulnT = Math.max(e.invulnT, room.now + ms - 300); this.hold({ e }, ms); } },
    take(k, i, p) {
      if (k === 'w') return parts.take ? parts.take(room, i, p) : null;
      const e = k === 'm' ? room.byId.get(i) : null; if (!e || !e.alive) return null;
      const seed = anySeed(), who = room.who(e, room.now); if (!who.includes(p)) who.push(p);
      return { d: e.def.id, x: cm(e.x), z: cm(e.z), l: who.map((q) => [q.slot, gift(e.def.id, seedFor(seed, q.slot))]), after: () => room.die(e, p, room.now) };
    },
    /** Monsters stand still through the ordinary stagger status, which every game already obeys. */
    hold(q, ms) {
      if (!q.e) return;
      q.e.statuses.set(STAGGER, { until: room.now + ms, power: 0, by: -1 });
      q.e.group.sts.push([q.e.id, STAGGER, ms / 1000, 0, -1]);
    },
  };
}
export const trapsOf = (room) => room.traps || (room.traps = new Traps({ tell: (p, m) => room.tell(p, m), cast: (m) => room.cast(m) }, roomWorld(room)));
export function addTraps(SAY) { SAY.tr = (link, p, room, m, now) => { const bad = trapsOf(room).hear(p, m, room.time(now)); return bad ? link.trouble(bad, 'trap') : undefined; }; }
export const trapWelcome = (room, p) => trapsOf(room).welcome(p);
export const trapUnseat = (room, p) => { if (room.traps) room.traps.leave(p); };
export const trapTick = (room, now) => { if (room.traps && room.traps.list.size && room.ticks % 2 === 0) room.traps.tick(room.time(now)); };
