// =============================================================================
// townlife/rules.js - how much villagers can take. Pure: no three.js, no DOM. The server runs it for a shared world
// (townlife/referee.js), the game runs the same thing alone (townlife/index.js).
//
// Everybody has the same health, whoever hits them. A blow counts by how strong it is for a hero of that make, so a fight takes about as
// long with a first sword as with the best one. Children have no health here: nothing can hurt them. Nothing is ever paid for a villager.
// =============================================================================
export const LIFE = {
  MAX: 720,              // a shorter bout, with time to see the warning and response
  BASIC: 35,             // what an ordinary blow (one times the attack of a hero of that make) takes
  MOST: { normal: 55, charged: 70, plunge: 70, skill: 80, ult: 80, reaction: 40, dot: 12, proc: 25 },   // at most, for one blow of a kind
  STORE: 220, FLOW: 55,  // one player can take this much in a burst, and this much a second after it ...
  THIN: 0.25,            // ... beyond that a blow takes only this part
  QUIET: 10000,          // ms without a blow before health comes back
  MEND: 5,              // health a second then
  DOWN: 0,               // return immediately, including in a shared world
  CHILD_AGE: 14,
};
/** The attack of a hero of this make with ordinary gear: what `BASIC` is measured against. */
export const usual = (level) => 42 + 3.7 * (Math.max(1, level) - 1);
export const isYoung = (d) => !!d && (d.id === 'juno' || d.id === 'lucas_npc' || !!d.child || d.age < LIFE.CHILD_AGE);
/** What a blow of n (the hero's normal damage) takes from a villager before the limits of a burst. */
export function takes(n, level, kind) {
  const most = Object.hasOwn(LIFE.MOST, kind) ? LIFE.MOST[kind] : LIFE.MOST.dot;
  return n > 0 ? Math.max(1, Math.min(most, Math.round(n / usual(level) * LIFE.BASIC))) : 0;
}

export class Town {
  /** list: [{ id, child }] */
  constructor(list) { this.who = new Map(list.map((p) => [p.id, { child: !!p.child }])); this.hurt = new Map(); this.at = 0; }
  has(id) { return this.who.has(id); }
  child(id) { const w = this.who.get(id); return !!w && w.child; }
  down(id, now) { const s = this.hurt.get(id); return !!s && s.back > now; }
  hp(id) { const s = this.hurt.get(id); return s ? s.hp : LIFE.MAX; }
  /** Player `by` hits id. Returns null when nothing happens (nobody, a child, already down), else { hp, d } and `fell` on an immediate respawn. */
  hit(id, by, n, level, kind, now) {
    if (!this.has(id) || this.child(id)) return null;
    let s = this.hurt.get(id);
    if (s && s.back) return null;
    const want = takes(n, level, kind); if (!want) return null;
    if (!s) this.hurt.set(id, s = { hp: LIFE.MAX, last: now, back: 0, from: new Map() });
    const f = s.from.get(by) || { v: LIFE.STORE, at: now };
    f.v = Math.min(LIFE.STORE, f.v + Math.max(0, now - f.at) / 1000 * LIFE.FLOW); f.at = now; s.from.set(by, f);
    const full = Math.min(want, f.v), d = Math.min(s.hp, Math.max(1, Math.round(full + (want - full) * LIFE.THIN)));
    f.v -= full; s.last = now; s.hp -= d;
    if (s.hp > 0) return { hp: s.hp, d };
    this.hurt.delete(id);
    return { hp: 0, d, fell: true };
  }
  /** About once a second. Returns { mend: [[id, hp]], back: [id] }: who got better, who is here again. */
  tick(now) {
    const sec = Math.min(5, Math.max(0, now - (this.at || now)) / 1000), mend = [], back = []; this.at = now;
    for (const [id, s] of this.hurt) {
      if (s.back) { if (now >= s.back) { this.hurt.delete(id); back.push(id); } continue; }
      if (now - s.last < LIFE.QUIET) continue;
      s.hp = Math.min(LIFE.MAX, s.hp + LIFE.MEND * sec);
      if (s.hp >= LIFE.MAX) this.hurt.delete(id);
      mend.push([id, Math.round(s.hp)]);
    }
    return { mend, back };
  }
  /** Everybody who is not well: [[id, hp, ms until they are back or 0]]. */
  rows(now) { return [...this.hurt].map(([id, s]) => [id, Math.round(s.hp), s.back ? Math.max(1, Math.round(s.back - now)) : 0]); }
  leave(by) { for (const s of this.hurt.values()) s.from.delete(by); }
}
