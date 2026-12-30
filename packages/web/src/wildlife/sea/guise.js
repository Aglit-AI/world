// What a Fisheph pretends to be, and when. Everybody has to see the same bad imitation, so nothing here is left to chance:
//   somebody comes near   copy() decides, on the server in a shared world and in this window when alone (bond.js), and says so
//   nobody is near        shown() works it out from the animal's seed and the shared clock, from the neighbours it remembers
//   as a pet              shown() again, from its owner's hero (a.host, pets.js) and the clock
// Pure. The disguises themselves are modelled in fisheph.js, in the order of GUISES; the heroes come first, in the order of HERO_IDS.
// It imports nothing: ../herds.js reads the kinds, so a kind must not read ../herds.js.
const hi = (seed, i) => { let h = (seed ^ Math.imul(i | 0, 0x9e3779b1)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0; return (h ^ (h >>> 16)) >>> 0; };

export const GUISES = ['sorrel', 'niv', 'tock', 'maren', 'ears', 'twigs', 'shell', 'jelly', 'beak', 'drip'];
export const HOLD = 6, WAIT = 4, NEAR = 7;                    // seconds it lasts, seconds of rest after it fell apart, metres
const HEROES = 4, G = (name) => GUISES.indexOf(name), DRIP = G('drip');
const SHELLS = ['domewaddle', 'lanternwhelk', 'skitterbun', 'puddlepuff', 'kilnscale'], TWIGS = ['plumebuck', 'cluckhorn', 'brookloop'];
/** The one thing about an animal that a Fisheph notices. */
const noticed = (k) => G(SHELLS.includes(k.id) ? 'shell' : TWIGS.includes(k.id) ? 'twigs' : k.wingsAt && (k.legsAt || []).length < 3 ? 'beak' : (k.legsAt || []).length ? 'ears' : 'jelly');

const minds = new WeakMap(), O = { x: 0, z: 0 };
/** Once a second. w: the Wilds of rules.js; people: [{ x, z, hero }], monsters: [{ x, z }], placeAt from herds.js.
 *  Returns [[animal, disguise]] that start now. */
export function copy(w, people, monsters, now, placeAt) {
  let m = minds.get(w); if (!m) { m = { l: [...w.byId.values()].filter((a) => a.k.mimic), next: new Map() }; minds.set(w, m); }
  const out = [];
  for (const a of m.l) {
    if (now < (m.next.get(a.i) || 0) || w.gone(a.i)) continue;
    placeAt(a, now / 1000, false, O);
    let d = NEAR, g = -1; const see = (o, as) => { const l = Math.hypot(o.x - O.x, o.z - O.z); if (l < d) { d = l; g = as; } };
    for (const o of people) if (o.hero >= 0 && o.hero < HEROES) see(o, o.hero);
    for (const o of monsters) see(o, DRIP);
    if (g >= 0) { out.push([a.i, g]); m.next.set(a.i, now + (HOLD + WAIT) * 1000); }
  }
  return out;
}

/** Before anybody comes: which animals live near each herd of them. */
export function neighbours(herds) {
  for (const h of herds) if (h.k.mimic) {
    h.knows = [...new Set(herds.filter((o) => !o.k.mimic && Math.hypot(o.cx - h.cx, o.cz - h.cz) < 90).map((o) => noticed(o.k)))].sort();
    if (!h.knows.length) h.knows = [DRIP];
  }
}

const R = { g: -1, age: 0 };
const set = (g, age) => { R.g = age >= 0 && age < HOLD && Object.hasOwn(GUISES, g) ? g : -1; R.age = age; return R; };
/** What animal `a` pretends to be at clock second t: { g: -1 for nothing, age: seconds since it began }. */
export function shown(a, t) {
  if (a.host >= 0) { const u = t + a.host * 2; return set(a.host, u % (HOLD + 3)); }
  if (a.as && t - a.as.from < HOLD + 1) return set(a.as.g, Math.max(0, t - a.as.from));
  const l = a.herd && a.herd.knows; if (!l || a.i < 0) return set(-1, 0);
  const T = 17, u = t / T + a.ph, i = Math.floor(u);
  return hi(a.seed, i) % 3 ? set(l[hi(a.seed ^ 77, i) % l.length], (u - i) * T) : set(-1, 0);
}
