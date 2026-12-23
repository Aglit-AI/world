// =============================================================================
// Aglitica: raise/grid.js
// All pieces of one world: what sits where, what holds what, and what falls when a piece is gone. Pure, for the game and the server.
// =============================================================================
import { S, WALL, edgesOf, leavesOf, roomOf, slotOf, solidsOf, centre, LIMIT } from './rules.js';

const push = (m, k, v) => { const l = m.get(k); if (l) l.push(v); else m.set(k, [v]); };
const pull = (m, k, v) => { const l = m.get(k); if (!l) return; const n = l.indexOf(v); if (n >= 0) l.splice(n, 1); if (!l.length) m.delete(k); };
const cell = (i, j) => (i + 4096) * 8192 + (j + 4096), areaKey = (p) => { const [x, , z] = centre(p); return Math.floor(x / LIMIT.span) + ',' + Math.floor(z / LIMIT.span); };

export class Grid {
  constructor() { this.all = new Map(); this.slots = new Map(); this.edges = new Map(); this.cells = new Map(); this.areas = new Map(); this.rev = 0; }
  /** Cells whose space a piece touches: a wall belongs to both sides. */
  static cellsOf(p) { return p.k !== WALL ? [[p.i, p.j]] : p.r ? [[p.i, p.j], [p.i - 1, p.j]] : [[p.i, p.j], [p.i, p.j - 1]]; }
  add(p) {
    p.edges = edgesOf(p); p.solids = solidsOf(p); p.leaves = leavesOf(p); p.slot = slotOf(p); this.all.set(p.id, p); push(this.slots, p.slot, p); push(this.areas, areaKey(p), p);
    for (const e of p.edges) push(this.edges, e, p); for (const [i, j] of Grid.cellsOf(p)) push(this.cells, cell(i, j), p); this.rev++; return p;
  }
  remove(id) {
    const p = this.all.get(id); if (!p) return null; this.all.delete(id); pull(this.slots, p.slot, p); pull(this.areas, areaKey(p), p);
    for (const e of p.edges) pull(this.edges, e, p); for (const [i, j] of Grid.cellsOf(p)) pull(this.cells, cell(i, j), p); this.rev++; return p;
  }
  /** Openings changed: its solids again. */
  reshape(p) { p.solids = solidsOf(p); p.leaves = leavesOf(p); this.rev++; }
  clear() { for (const m of [this.all, this.slots, this.edges, this.cells, this.areas]) m.clear(); this.rev++; }
  /** The piece that already has this place, or null. */
  taken(p) { const l = this.slots.get(slotOf(p)); if (l) for (const q of l) if (Math.abs(q.y - p.y) < roomOf(p)) return q; return null; }
  /** Does it touch any piece? */
  holds(p) { return edgesOf(p).some((e) => this.edges.has(e)); }
  inArea(p) { const l = this.areas.get(areaKey(p)); return l ? l.length : 0; }
  *touching(p) { for (const e of p.edges) for (const q of this.edges.get(e) || []) if (q !== p) yield q; }
  /** After pieces were taken away: everything that no longer hangs together with the ground, nearest first: [[piece, steps]]. gone: the pieces that went. */
  loose(gone) {
    const known = new Map(), out = [];                                       // piece -> true: held
    for (const g of gone) for (const start of this.touching(g)) {
      if (known.has(start)) continue; const seen = new Set([start]), list = [start]; let held = false;
      for (let n = 0; n < list.length && !held; n++) { if (list[n].fl & 1) held = true; else for (const q of this.touching(list[n])) if (!seen.has(q)) { if (known.get(q)) { held = true; break; } seen.add(q); list.push(q); } }
      for (const q of list) known.set(q, held); if (held) continue;
      const step = new Map([[start, 1]]); for (const q of list) for (const r of this.touching(q)) if (!step.has(r) && seen.has(r)) step.set(r, step.get(q) + 1);
      for (const q of list) out.push([q, step.get(q)]);
    }
    return out.sort((a, b) => a[1] - b[1]);
  }
  /** For climb/solids.js: every solid that may touch the circle; some more than once. doors: closed doors too, for animals and monsters. */
  near(x, z, r, visit, doors = false) {
    for (let j = Math.floor((z - r - 0.15) / S); j <= Math.floor((z + r + 0.15) / S); j++) for (let i = Math.floor((x - r - 0.15) / S); i <= Math.floor((x + r + 0.15) / S); i++) {
      const l = this.cells.get(cell(i, j)); if (l) for (let n = 0; n < l.length; n++) { const s = l[n].solids; for (let k = 0; k < s.length; k++) visit(s[k]); if (doors) for (const q of l[n].leaves) visit(q); }
    }
  }
  /** Pieces in the cells round (i, j). */
  *round(i, j, n = 1) { for (let b = j - n; b <= j + n; b++) for (let a = i - n; a <= i + n; a++) yield* this.cells.get(cell(a, b)) || []; }
}
