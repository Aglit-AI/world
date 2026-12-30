// invent/bag.js — what a player owns of the workshop and which inventions they keep (INVENT.md). Lives in G.world.invent, in the save:
//   { own: { part id: how many }, favs: [design], away: [design], here: [design] }     here: those standing in the world when it was saved
// A part in the world or in the hero's arms still counts as owned, so nothing can get lost: free = owned - in use.
import { G, hasItems, removeItem, emit } from '../../../../core.js';
import { PARTS, STARTER, LIMIT } from './parts.js';
import { cleanDesign, countOf } from './design.js';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const designs = (l, max) => (Array.isArray(l) ? l.map((d) => cleanDesign(d)).filter((d) => d && d.length > 1).slice(0, max) : []);
let from = null, bag = null;
export function get() {
  const w = G.world; if (bag && from === w && w.invent === bag) return bag;
  const o = w.invent && typeof w.invent === 'object' ? w.invent : {}, own = {};
  for (const p of PARTS) { const n = o.own && o.own[p.id]; own[p.id] = Number.isInteger(n) && n >= 0 ? Math.min(n, 999) : STARTER[p.id] || 0; }
  bag = { own, favs: designs(o.favs, LIMIT.saved), away: designs(o.away, 4), here: designs(o.here, LIMIT.mine) }; from = w; w.invent = bag; return bag;
}
/** A new session: what stood in the world last time can be called back. */
export function start() { bag = null; const b = get(); for (const d of b.here) stow(d); b.here = []; }
export function stow(d) { const b = get(); if (d.length < 2 || b.favs.some((f) => same(f, d))) return; b.away = [d.map((r) => r.slice()), ...b.away.filter((f) => !same(f, d))].slice(0, 4); }
export function unstow(d) { const b = get(); b.away = b.away.filter((f) => !same(f, d)); }
export function keep(d) { const b = get(); if (b.favs.some((f) => same(f, d))) return 'same'; if (b.favs.length >= LIMIT.saved) return 'full'; b.favs.push(d.map((r) => r.slice())); unstow(d); return ''; }
export const kept = (d) => get().favs.some((f) => same(f, d));
export function forget(d) { const b = get(); b.favs = b.favs.filter((f) => !same(f, d)); unstow(d); }
export function own(k, n) { const o = get().own, id = PARTS[k].id; o[id] = Math.max(0, o[id] + n); }
export const canMake = (k, n = 1) => hasItems(PARTS[k].cost, n);
export function make(k) { if (!canMake(k)) return false; for (const [id, n] of PARTS[k].cost) removeItem(id, n); own(k, 1); emit('save:request'); return true; }
/** What a design needs beyond `free(k)`: { list: [[kind, how many]], cost: [[item, n]], can } */
export function missing(d, free) {
  const list = [], cost = {}; for (const [id, n] of Object.entries(countOf(d))) { const p = PARTS.find((q) => q.id === id), m = n - free(p.n); if (m > 0) { list.push([p.n, m]); for (const [i, c] of p.cost) cost[i] = (cost[i] || 0) + c * m; } }
  const c = Object.entries(cost); return { list, cost: c, can: hasItems(c) };
}
/** A name that says what it is. */
export function nameOf(d) {
  const n = countOf(d), up = (n.lantern || 0) >= 2, w = (n.wheel || 0) + (n.slimewheel || 0);
  return (n.winch ? 'Crane ' : '') + (d.length === 1 ? PARTS[d[0][0]].name : up && n.cask ? 'Sky boat' : up ? 'Lantern flyer' : w >= 2 && n.wing ? 'Winged cart' : w >= 2 ? 'Cart' : n.cask ? 'Raft' : n.pad ? 'Hopper' : 'Contraption').replace(/^(.)(.*)$/, (s, a, b) => (n.winch ? a.toLowerCase() : a) + b);
}
