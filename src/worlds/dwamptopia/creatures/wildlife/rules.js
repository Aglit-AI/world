// World: wildlife/rules.js
// Fighting and taming wild animals: health, feeding, who wins one, when it comes back. The same rules run on the server in a shared
// world (server/wilds.mjs) and in this window when playing alone (bond.js). Pure: numbers only, no three.js, no DOM.
//
// Babies are never hurt. An animal can be won once: beaten, and everybody who took part gets materials of their own, or tamed by
// the first to feed it often enough.
import { enemyStats } from '../../../../core.js';
import { KINDS } from './kinds.js';

// Only governs acquiring a new companion. Saved pets remain usable.
export const RECRUITMENT_ENABLED = false;
export const MAX_FOLLOWERS = 1;

// level, health, armour; feeds: meals until it is yours; butt: it turns on whoever hurts it with this strength (others run or hide)
const T = {
  domewaddle: { level: 2, hp: 190, def: 40, feeds: 2 },
  cluckhorn: { level: 1, hp: 170, def: 12, feeds: 2, butt: 34 },
  fleecoil: { level: 1, hp: 110, def: 14, feeds: 1 },
  mothkit: { level: 2, hp: 90, def: 6, feeds: 2 },
  kilnscale: { level: 3, hp: 220, def: 46, feeds: 3, butt: 42 },
  jackadune: { level: 3, hp: 90, def: 8, feeds: 2 },
  hushfin: { level: 4, hp: 130, def: 12, feeds: 2 },
  curlbeak: { level: 4, hp: 140, def: 16, feeds: 1 },
  plumebuck: { level: 2, hp: 180, def: 14, feeds: 3, butt: 40 },
  ringstilt: { level: 4, hp: 120, def: 8, feeds: 3 },
  glimmerfrill: { level: 2, hp: 80, def: 6, feeds: 1 },
};
export const BACK_BEATEN = 300000, BACK_TAMED = 900000;      // ms until the herd is complete again
export const HUNGRY_AGAIN = 6000, WARY = 20000, MEND = 20000; // between meals; no food from anyone after a hit; unhurt this long: well again
export const FEED_REACH = 5;
export const RARE = 0.2;                 // the chance of a rarer material for each of those who beat it
/** How many common materials each of them gets: more from a tougher animal. */
export const leftBy = (k) => { const hp = DEFS[k.id].hp; return hp >= 350 ? 5 : hp >= 150 ? 4 : 3; };

/** The enemy-shaped record combat works with. */
export const DEFS = {};
for (const k of KINDS) {
  const t = k.fight || T[k.id], big = k.size * 0.5;
  DEFS[k.id] = { id: 'wild_' + k.id, name: k.name, tag: 'animal', ai: 'external', external: true, element: 'none', level: t.level, hp: t.hp, atk: t.butt || 0, def: t.def,
    poise: 30, radius: Math.max(0.35, big * 0.7), height: Math.max(0.7, k.size * 0.9), xp: 0, glint: [0, 0], resist: {}, shield: null, attacks: [], drops: [], feeds: t.feeds, butt: t.butt || 0 };
}
export const statsOf = (k) => enemyStats(DEFS[k.id], DEFS[k.id].level);

export class Wilds {
  /** herds: layout() from herds.js. rnd: for the rarer materials */
  constructor(herds, rnd = Math.random) { this.rnd = rnd; this.byId = new Map(); this.st = new Map(); for (const h of herds) for (const a of h.members) this.byId.set(a.i, a); }
  animal(i) { return this.byId.get(i) || null; }
  state(i) {
    let s = this.st.get(i);
    if (!s) { const max = statsOf(this.byId.get(i).k).maxHp; this.st.set(i, s = { hp: max, max, dmg: new Map(), fed: new Map(), hurtAt: -1e12, back: 0 }); }
    return s;
  }
  /** Beaten or tamed, and not back yet. */
  gone(i) { const s = this.st.get(i); return !!(s && s.back); }
  /** who did `amount` damage. null: nothing happened. Otherwise { hp, max } and, when that beat it, won: who did most, and
   *  left: [[player, common, rare 0 or 1]] for everybody who took part. */
  hit(i, who, amount, now) {
    const a = this.byId.get(i);
    if (!a || a.baby || this.gone(i) || !(amount >= 1)) return null;
    const s = this.state(i), n = Math.min(s.hp, Math.round(amount));
    s.hp -= n; s.hurtAt = now; s.fed.clear(); s.dmg.set(who, (s.dmg.get(who) || 0) + n);
    if (s.hp > 0) return { hp: s.hp, max: s.max };
    let won = who; for (const [p, d] of s.dmg) if (d > (s.dmg.get(won) || 0)) won = p;
    const c = a.k.rare ? (a.k.rare.chance === undefined ? RARE : a.k.rare.chance) : 0, left = [...s.dmg.keys()].map((p) => [p, leftBy(a.k), this.rnd() < c ? 1 : 0]);
    this.leaves(s, now + (a.k.back || BACK_BEATEN));
    return { hp: 0, max: s.max, won, left };
  }
  /** who offers `food`. { why } when it will not eat (the food is kept), else { n, of, mine } where mine means tamed. */
  feed(i, who, food, now) {
    if (!RECRUITMENT_ENABLED) return { why: 'gone' };
    const a = this.byId.get(i);
    if (!a || this.gone(i)) return { why: 'gone' };
    if (!a.k.food.includes(food)) return { why: 'food' };
    const s = this.state(i), of = DEFS[a.k.id].feeds, f = s.fed.get(who) || { n: 0, at: -1e12 };
    if (now - s.hurtAt < WARY) return { why: 'wary' };
    if (now - f.at < HUNGRY_AGAIN) return { why: 'full' };
    f.n++; f.at = now; s.fed.set(who, f);
    if (f.n >= of) this.leaves(s, now + (a.k.back || BACK_TAMED));
    return { n: f.n, of, mine: f.n >= of };
  }
  /** Caught in a trap and taken home (src/trapping/): true when it was still here to be taken. */
  tame(i, now) { if (!RECRUITMENT_ENABLED) return false; const a = this.byId.get(i); if (!a || a.baby || this.gone(i)) return false; this.leaves(this.state(i), now + (a.k.back || BACK_TAMED)); return true; }
  leaves(s, back) { s.back = back; s.hp = 0; s.dmg.clear(); s.fed.clear(); }
  /** Ids that came back or got well since the last call. */
  tick(now) {
    const l = [];
    for (const [i, s] of this.st) {
      if (s.back ? now >= s.back : s.hp < s.max && now - s.hurtAt > MEND) { this.st.delete(i); l.push(i); }
    }
    return l;
  }
  /** A player left: a later one with the same number starts from nothing. */
  leave(who) { for (const s of this.st.values()) { s.dmg.delete(who); s.fed.delete(who); } }
  /** For a newcomer: [[id, health]] of everything that is not simply well. 0: not here now. */
  rows() { const l = []; for (const [i, s] of this.st) if (s.back || s.hp < s.max) l.push([i, s.hp]); return l; }
}
