// =============================================================================
// townlife/witness.js - who saw a villager being killed, and how long they are after the culprit. Pure: no three.js, no DOM.
// The server runs it for a shared world (referee.js), the game runs the same thing alone (index.js).
//
// Only those who saw it know. The brave come after the culprit, a few at a time; the others shout; children run to a grown-up.
// It is a lesson, not a hunt: it ends by itself, and a minute later all is as before.
// =============================================================================
import { VILLAGE } from '../../content/data.js';
import { isYoung } from './rules.js';

export const SEEN = {
  FAR: 25,               // metres somebody can see it from
  HALF: 1.25,            // radians to each side of where they look
  NEAR: 6,               // this close they notice whichever way they look, unless a wall is between
  MOST: 4,               // so many come after one culprit at a time
  LONG: 20000,           // ms until they have had enough
  AWAY: 40,              // metres from the place: the culprit got away
  COOL: 60000,           // ms they stay cool towards the culprit afterwards
};
/** Too old, too gentle or too busy with something else to raise a hand. */
const GENTLE = new Set(['elder_wick', 'fenwick', 'orrin', 'brindle']);
export const isBrave = (d) => !!d && !isYoung(d) && !d.timid && !GENTLE.has(d.id);

const WALLS = VILLAGE.buildings.filter((b) => b.kind !== 'well' && b.kind !== 'stall').map((b) => ({ x: b.x, z: b.z, s: Math.sin(b.yaw || 0), c: Math.cos(b.yaw || 0), w: b.w / 2 - 0.4, d: b.d / 2 - 0.4 }));
/** Is a house between (or around) two places? */
export function hidden(ax, az, bx, bz) {
  for (const b of WALLS) {
    const px = ax - b.x, pz = az - b.z, qx = bx - ax, qz = bz - az;
    let lo = 0, hi = 1;
    for (const [p, q, half] of [[px * b.c - pz * b.s, qx * b.c - qz * b.s, b.w], [px * b.s + pz * b.c, qx * b.s + qz * b.c, b.d]]) {
      if (Math.abs(q) < 1e-9) { if (Math.abs(p) > half) { lo = 2; break; } continue; }
      const t1 = (-half - p) / q, t2 = (half - p) / q; lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2));
    }
    if (lo < hi) return true;
  }
  return false;
}
/** w: { x, z, yaw } somebody; v: { x, z } where it happened. */
export function sees(w, v) {
  const dx = v.x - w.x, dz = v.z - w.z, d = Math.hypot(dx, dz);
  if (d > SEEN.FAR || hidden(w.x, w.z, v.x, v.z)) return false;
  if (d <= SEEN.NEAR) return true;
  const a = Math.atan2(dx, dz) - (w.yaw || 0);
  return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) <= SEEN.HALF;
}

export class Justice {
  constructor() { this.after = new Map(); }            // culprit -> { x, z, until, l: Set chasing, s: Set who only saw it }
  /** v { id, x, z } fell to culprit. people: iterable of { id, child, brave, x, z, yaw }, those who are up and about. Returns what to tell, or null when nobody saw it. */
  fell(v, culprit, people, now) {
    for (const h of this.after.values()) { h.l.delete(v.id); h.s.delete(v.id); }
    const seen = [];
    for (const w of people) if (w.id !== v.id && sees(w, v)) seen.push([Math.hypot(w.x - v.x, w.z - v.z), w]);
    if (!seen.length) return null;
    seen.sort((a, b) => a[0] - b[0]);
    let h = this.after.get(culprit); if (!h) this.after.set(culprit, h = { l: new Set(), s: new Set() });
    h.x = v.x; h.z = v.z; h.until = now + SEEN.LONG;
    const busy = new Set(); for (const [p, o] of this.after) if (p !== culprit) for (const id of o.l) busy.add(id);
    const m = { i: v.id, p: culprit, l: [], s: [], c: [], ms: SEEN.LONG };
    for (const [, w] of seen) {
      if (w.child) m.c.push(w.id);
      else if (h.l.has(w.id) || (w.brave && !busy.has(w.id) && h.l.size < SEEN.MOST)) { h.l.add(w.id); h.s.delete(w.id); m.l.push(w.id); }
      else { h.s.add(w.id); m.s.push(w.id); }
    }
    for (const id of h.l) if (!m.l.includes(id)) m.l.push(id);           // those already after them go on
    return m;
  }
  /** why: 'time' | 'away' | 'beaten' | 'fell' | 'gone' */
  end(culprit, why) {
    const h = this.after.get(culprit); if (!h) return null;
    this.after.delete(culprit); return { p: culprit, w: why, l: [...h.l], s: [...h.s] };
  }
  /** where(culprit) -> { x, z, dead } or null when they are gone. Returns the lessons that are over. */
  tick(now, where) {
    const over = [];
    for (const [p, h] of this.after) {
      const at = where(p), why = !at ? 'gone' : at.dead ? 'fell' : Math.hypot(at.x - h.x, at.z - h.z) > SEEN.AWAY ? 'away' : now >= h.until ? 'time' : '';
      if (why) over.push(this.end(p, why));
    }
    return over;
  }
  /** For somebody who arrives in the middle of it. */
  rows(now) { return [...this.after].map(([p, h]) => ({ i: '', p, l: [...h.l], s: [], c: [], ms: Math.max(1, h.until - now) })); }
}
