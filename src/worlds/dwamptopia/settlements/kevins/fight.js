// =============================================================================
// kevins/fight.js: how slimes take a blow. Part of the rules (rules.js), so the server decides it in a shared world and the game itself alone.
// Pure: numbers only. A slime never starts a fight. Hurt, it hops back at whoever did it, three times at most, and then it is over it.
// At the end it goes pfft like a balloon and flies home to the machine, which makes another one: nobody is really gone.
//   up    kv { a:'hit', i, k, h, el, n, f }  my hero h hit slime i with action kind k: n damage, f 1 when critical (server/kevins.mjs looks at it first)
//   down  kv { a:'hit', i, hp, p }           kv { a:'won', i, p, k, x, z, l:[[slot, common, rare]] }       kv { a:'well', l:[i] }
//         kv { a:'mad', i, p, x, z, at }     it will jump at player p, at that place and time
//   i     0 and more: a Kevin. -1, -2, ...: the slimes of the lamp meadow (anime/slimes.js, in their order), which are each player's own (at home nobody else is there), so the game decides them itself, never the server
// =============================================================================
import { enemyStats } from '../../../../core.js';

/** The record combat works with: 0 a Kevin, 1 a Tong. */
export const SLIME = [['Kevin', 130, 0.42, 20], ['Tong', 280, 0.4, 26]].map(([name, hp, radius, atk]) => ({ id: 'loose_' + name.toLowerCase(), name, tag: 'slime', ai: 'external', external: true, element: 'none', level: 1, hp, atk, def: 6,
  poise: 20, radius, height: 0.85, xp: 0, glint: [0, 0], resist: {}, shield: null, attacks: [], drops: [] }));
export const STATS = SLIME.map((d) => enemyStats(d, 1));
export const MEADOW = 5, MEADOW_BACK = 240000;             // the slimes of the meadow, and how long one of them is away
export const MEND = 20000, WARY = 20000, HOPS = 3, WIND = 550, LEAP = 450, BITE = 0.95;
const KNOCK = 600, CALM = 1500, FAR = 11;
/** What one leaves: [common, chance of the rare one]. */
const LEFT = [[1, 0.05], [3, 1]];
/** How much a throw hurts, as a share of full health. A gentle one does not. d: metres it flew. */
export const thrown = (d) => (d < 3 ? 0 : Math.min(0.5, 0.22 + (d - 3) * 0.06));

const r2 = (v) => Math.round(v * 100) / 100;

/** Adds fighting to the class Kevins. t: the pieces of rules.js it needs. */
export function addFight(Kevins, { ROAM, FOLLOW, HELD, STACK, LEAVE, ARC, open, pays, fit }) {
  const P = Kevins.prototype; P.pays = (p, name, per, most, now) => pays(p, name, per, most, now);
  const book = (K) => K.meadow || (K.meadow = Array.from({ length: MEADOW }, () => ({ hp: STATS[0].maxHp, dmg: new Map(), hurtAt: -1e12, back: 0, mad: null })));
  /** One that can be hurt right now, or null. */
  P.loose = function loose(i, now) {
    if (i < 0) { const s = book(this)[-i - 1]; return s && !s.back ? s : null; }
    const k = this.list.get(i); if (!k || k.r[2] === LEAVE || k.r[2] === HELD || k.born + ARC > now) return null;
    if (k.hp === undefined) { k.hp = STATS[k.r[1]].maxHp; k.dmg = new Map(); k.hurtAt = -1e12; } return k;
  };
  P.away = function away(p, i, now) { const s = this.loose(i, now); if (!s) return Infinity; const q = this.at(s, now); return Math.hypot(q.x - p.x, q.z - p.z); };
  /** n damage by p. from: where the blow came from. blow false: only a hard landing, which nobody is cross about. False: nothing happened. */
  P.hurt = function hurt(i, p, n, now, from = p, blow = true) {
    const s = this.loose(i, now); if (!s || !(n >= 1)) return false; n = Math.min(s.hp, Math.round(n)); s.hp -= n; s.hurtAt = now; s.dmg.set(p, (s.dmg.get(p) || 0) + n); if (blow) s.crossAt = now; if (blow && s.fed) s.fed.clear();
    if (s.hp <= 0) { this.beat(i, s, p, now); return true; }
    this.out.cast({ t: 'kv', a: 'hit', i, hp: s.hp, p: p.slot });
    if (!blow) return true; if (i >= 0) { if (s.r[2] === STACK) this.topple(s, now); if (now - (s.knockAt || -1e9) > KNOCK || s.r[2] === FOLLOW) this.knock(s, from, now); }
    if (!s.mad || s.mad.p !== p) s.mad = { p, n: 0, at: now + CALM * 0.7, jump: 0 }; return true;
  };
  P.leap = function leap(k, q, x, z, ms, now) { const r = this.set(k, now, ROAM, x, z, 0, { x, z }, false); r[8] = ms; r[9] = r2(q.x); r[10] = r2(q.z); r[11] = 0; this.out.cast({ t: 'kv', a: 'is', l: [r] }); };
  P.knock = function knock(k, from, now) {
    const q = { ...this.at(k, now) }, d = Math.hypot(q.x - from.x, q.z - from.z), a = d > 0.05 ? Math.atan2(q.x - from.x, q.z - from.z) : now; k.knockAt = now;
    for (const len of [1.5, 0.8, 0]) { const x = r2(q.x + Math.sin(a) * len), z = r2(q.z + Math.cos(a) * len); if (len && !open(x, z)) continue; this.leap(k, q, x, z, 380, now); return; }
  };
  P.beat = function beat(i, s, p, now) {
    const kind = i < 0 ? 0 : s.r[1], q = i < 0 ? p : { ...this.at(s, now) }; let won = p; for (const [o, d] of s.dmg) if (d > (s.dmg.get(won) || 0)) won = o;
    if (i >= 0 && s.r[2] === STACK) this.topple(s, now);
    // enough for whoever plays, never a well without a bottom: a limit for each player and one for the whole place
    const area = i < 0 ? 'meadow' : 'yard', l = []; for (const o of s.dmg.keys()) { if (!fit(o)) continue; const paid = pays(o, 'spoils', 1 / 45, 10, now) && pays(this, area, 1 / 25, 24, now), [n, c] = LEFT[kind]; l.push([o.slot, paid ? n : 0, paid && this.rnd() < c ? 1 : 0]); }
    if (i < 0) Object.assign(s, { hp: 0, back: now + MEADOW_BACK, mad: null, dmg: new Map() });
    else { this.list.delete(i); if (this.autoAt && pays(this, 'again', 1 / 60, 6, now)) this.autoAt = Math.min(this.autoAt, now + 9000); }      // the machine makes another one soon
    this.out.cast({ t: 'kv', a: 'won', i, p: won.slot, k: kind, x: r2(q.x), z: r2(q.z), l });
  };
  /** Thrown by p over d metres: it hurts when it comes down, ms from now. */
  P.fling = function fling(i, p, d, ms, now) { const n = thrown(d); if (n) (this.falls || (this.falls = [])).push({ i, p, n, at: now + ms }); };
  P.fightTick = function fightTick(now) {
    if (this.falls && this.falls.length) { const l = this.falls.filter((f) => f.at <= now); if (l.length) { this.falls = this.falls.filter((f) => f.at > now); for (const f of l) if (fit(f.p)) this.hurt(f.i, f.p, STATS[f.i < 0 ? 0 : (this.list.get(f.i) || { r: [0, 0] }).r[1]].maxHp * f.n, now, f.p, false); } }
    const well = [], one = (i, s) => {
      if (s.hp === undefined) return; const max = STATS[i < 0 ? 0 : s.r[1]].maxHp;
      if (s.back ? now >= s.back : s.hp < max && now - s.hurtAt > MEND) { Object.assign(s, { hp: max, back: 0, mad: null }); s.dmg.clear(); well.push(i); return; }
      const m = s.mad; if (!m || now < m.at) return; const p = m.p, here = i < 0 ? p : this.at(s, now), d = Math.hypot(p.x - here.x, p.z - here.z);
      if (m.n >= HOPS || !fit(p) || p.away || (i >= 0 && s.r[2] !== ROAM) || d > FAR) { s.mad = null; return; }
      if (!m.jump) { m.jump = now + WIND; m.at = m.jump; m.x = r2(p.x); m.z = r2(p.z); this.out.cast({ t: 'kv', a: 'mad', i, p: p.slot, x: m.x, z: m.z, at: m.jump }); return; }
      m.n++; m.jump = 0; m.at = now + LEAP + CALM; if (i >= 0 && open(m.x, m.z)) { const a = Math.atan2(m.x - here.x, m.z - here.z), len = Math.min(6, Math.max(0.3, d - 0.55)); const x = r2(here.x + Math.sin(a) * len), z = r2(here.z + Math.cos(a) * len); if (open(x, z)) this.leap(s, { ...here }, x, z, LEAP, now); }
    };
    for (const [i, k] of [...this.list]) one(i, k); if (this.meadow) this.meadow.forEach((s, n) => one(-n - 1, s)); if (well.length) this.out.cast({ t: 'kv', a: 'well', l: well });
  };
  /** For a newcomer: [[i, health]] of all that are hurt or away. */
  P.wounds = function wounds() { const l = []; for (const [i, k] of this.list) if (k.hp !== undefined && k.hp < STATS[k.r[1]].maxHp) l.push([i, k.hp]); if (this.meadow) this.meadow.forEach((s, n) => { if (s.hp < STATS[0].maxHp) l.push([-n - 1, s.hp]); }); return l; };
  P.forget = function forget(p) { const one = (s) => { if (s.dmg) s.dmg.delete(p); if (s.mad && s.mad.p === p) s.mad = null; }; for (const k of this.list.values()) one(k); if (this.meadow) this.meadow.forEach(one); if (this.falls) this.falls = this.falls.filter((f) => f.p !== p); };
  /** A meadow slime was lifted: it is not cross any more. */
  P.lifted = function lifted(i) { const s = book(this)[-i - 1]; if (s) s.mad = null; };
}
