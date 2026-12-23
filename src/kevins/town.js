// kevins/town.js: the Kevins one meets in Dwampville from the first second on, and the Tong who is always there. Part of the rules (rules.js): pure.
// Each has a small patch of open ground beside a lane, away from doors, counters and people to talk to. A patch whose slime was beaten,
// carried off or taken home is filled again after a while: the machine throws a new one over the roofs.
// Row: [x, z, how far it hops about, kind]. The first is next to the place where a new hero starts.
export const PATCHES = [
  [-20.9, 318.9, 0.8, 1],                                                                         // Tong, in full view of a new hero
  [-20.3, 327.4, 0.8, 0], [-16.3, 327.4, 0.8, 0], [-16.4, 296.4, 1.0, 0], [-15.4, 292.2, 1.0, 0], [-14.3, 334.3, 0.8, 0], [18.4, 305, 2.0, 0],
];
export const AGAIN = [90000, 120000], YARD_START = 7;        // ms until a patch is filled again: a Kevin, a Tong; and how many wait in the yard of a new world
const LOST = 12, FLIGHT = 1500, r2 = (v) => Math.round(v * 100) / 100;

/** Adds the town to the class Kevins. t: the pieces of rules.js it needs. */
export function addTown(Kevins, { ROAM, LEAVE, OLD, TONG, YARD, open }) {
  const P = Kevins.prototype;
  const born = (K, kind, x, z, now, age, tie = 0, arc = 0) => {
    const i = K.next++, r = [i, kind, ROAM, r2(x), r2(z), Math.round(now - age), r2(x), r2(z), arc, arc ? r2(x - 5) : 0, arc ? r2(z + 7) : 0, arc ? 7 : 0]; if (tie) r.push(tie);
    const k = { r, p: null, born: Math.round(now - age), fed: new Map(), until: 0, then: null, tie }; K.list.set(i, k); return k;
  };
  /** Once, before anybody sees this world. */
  P.settle = function settle(now) {
    if (!this.town || this.patches) return; this.patches = PATCHES.map(([x, z, tie, kind], n) => ({ k: born(this, kind, x, z, now, 20000 + n * 3100, tie), at: 0 }));
    for (let n = 0; n < YARD_START; n++) this.yardOne(now, 25000 + n * 90000);
  };
  P.yardOne = function yardOne(now, age) { for (let t = 0; t < 9; t++) { const a = this.rnd() * 6.283, d = Math.sqrt(this.rnd()) * 6, x = YARD.x + Math.sin(a) * d, z = YARD.z + Math.cos(a) * d; if (open(x, z)) return born(this, this.rnd() < TONG ? 1 : 0, x, z, now, Math.min(age, OLD * 0.8)); } return null; };
  /** A few times a second. yard: how many are there; watched: somebody is near it. */
  P.townTick = function townTick(now, yard, watched) {
    if (!this.patches) return; const l = [];
    this.patches.forEach((h, n) => {
      const [x, z, tie, kind] = PATCHES[n], k = h.k;
      if (k) { const q = this.list.get(k.r[0]) === k && k.r[2] !== LEAVE ? this.at(k, now) : null; if (q && Math.hypot(q.x - x, q.z - z) < LOST) return; k.tie = 0; k.born = Math.round(now - 21000); h.k = null; h.at = now + AGAIN[kind]; return; }      // it is one of the wandering ones from now on
      if (now >= h.at) { h.k = born(this, kind, x, z, now, 0, tie, FLIGHT); l.push(h.k.r); }
    });
    if (!watched && yard < YARD_START && now > (this.fillAt || 0)) { this.fillAt = now + 20000; const k = this.yardOne(now, 21000); if (k) l.push(k.r); }
    if (l.length) this.out.cast({ t: 'kv', a: 'is', l });
  };
}
