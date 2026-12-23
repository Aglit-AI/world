// =============================================================================
// Aglit World — home/rules.js
// Geometry and rules shared by the plot, the furnishing tools and the drawing: where the walls and doors of a house are,
// what may stand where, and what a small thing stands on. Pure: no three.js, no DOM, no G. Lot metres throughout.
// =============================================================================
import { HOUSE, LIMITS } from './catalog.js';

export const WALL_IN = 0.34, WALL_OUT = 0.10;      // a wall reaches this far to the inside and outside of the footprint line
const SIN = [0, 1, 0, -1], COS = [1, 0, -1, 0];
/** House space (x right, z front, unturned) to lot space and back. */
export const houseOut = (h, x, z) => [h.x + x * COS[h.q] + z * SIN[h.q], h.z - x * SIN[h.q] + z * COS[h.q]];
export const houseIn = (h, x, z) => { const a = x - h.x, b = z - h.z; return [a * COS[h.q] - b * SIN[h.q], a * SIN[h.q] + b * COS[h.q]]; };
/** Number of bays before side 0 front, 1 right, 2 back, 3 left; and how many each has. */
export const sideLen = (h, s) => (s % 2 ? h.d : h.w), sideStart = (h, s) => [0, h.w, h.w + h.d, 2 * h.w + h.d][s];
/** Middle of a bay in house space with its outward normal: { x, z, nx, nz, s, u, k }. */
export function bayAt(h, s, u) {
  const n = sideLen(h, s), c = (u - (n - 1) / 2) * 2, nx = [0, 1, 0, -1][s], nz = [1, 0, -1, 0][s];
  return { x: s === 0 ? c : s === 2 ? -c : nx * h.w, z: s === 1 ? -c : s === 3 ? c : nz * h.d, nx, nz, s, u, k: sideStart(h, s) + u };
}
export function eachBay(h, fn) { for (let s = 0; s < 4; s++) for (let u = 0, n = sideLen(h, s); u < n; u++) { const b = bayAt(h, s, u); fn(b, h.bays[b.k]); } }
export const isDoor = (c) => HOUSE.doors.includes(c);
/** The door a visitor would use: the first door at the front, else the first anywhere. */
export function mainDoor(h) { let best = null; eachBay(h, (b, c) => { if (isDoor(c) && !best) best = b; }); return best; }
/** Change the size of a house and keep its windows and doors where they were, counted from the middle of each side. */
export function resizeBays(h, w, d) {
  let out = ''; for (let s = 0; s < 4; s++) { const was = h.bays.slice(sideStart(h, s), sideStart(h, s) + sideLen(h, s)), n = s % 2 ? d : w, off = Math.floor((n - was.length) / 2); for (let u = 0; u < n; u++) out += was[u - off] || 'w'; }
  if (![...out].some(isDoor)) { const k = (w - 1) >> 1; out = out.slice(0, k) + 'D' + out.slice(k + 1); } return out;
}

// ---------- shapes on the ground ----------
export const scaleOf = (q) => (q[6] || 4) / 4;
const TURN = Math.PI / 8;
/** Solid parts of a placed thing in lot metres: [{ x, z, r }] or [{ x, z, hx, hz, a }]. */
export function solidsOf(e, q) {
  const x = q[1] / 4, z = q[2] / 4, k = scaleOf(q), a = q[3] * TURN, s = Math.sin(a), c = Math.cos(a);
  if (e.solids) return e.solids.map(([lx, lz, r]) => ({ x: x + (lx * c + lz * s) * k, z: z + (-lx * s + lz * c) * k, r: r * k }));
  if (e.box) return [{ x, z, hx: e.box[0] * k, hz: e.box[1] * k, a }]; return e.r > 0 ? [{ x, z, r: e.r * k }] : [];
}
/** How high a placed thing is for feet and hands (climb/solids.js), standing at height y. Trees and thin lamps carry nobody. */
export function topOf(e, q, y) {
  const seat = (e.seat && e.seat.h) || (e.bed && e.bed.h), h = seat || e.top || e.h, tree = e.group === 'garden' && e.h > 2 && !e.solids;
  return { top: tree ? Infinity : y + h * scaleOf(q), kind: tree ? 'plant' : e.run && e.box ? 'wall' : e.id === 'garden_stones' ? 'rock' : e.h > 2 ? 'smooth' : 'thing' };
}
const inBox = (b, x, z) => { const s = Math.sin(b.a), c = Math.cos(b.a), dx = x - b.x, dz = z - b.z; return [dx * c - dz * s, dx * s + dz * c]; };
/** Do two solid parts run into each other by more than `slack` metres? */
export function clash(A, B, slack = 0.08) {
  if (A.r !== undefined && B.r !== undefined) return Math.hypot(A.x - B.x, A.z - B.z) < A.r + B.r - slack;
  if (A.r !== undefined || B.r !== undefined) { const b = A.r === undefined ? A : B, c = A.r === undefined ? B : A, [lx, lz] = inBox(b, c.x, c.z); return Math.hypot(Math.max(0, Math.abs(lx) - b.hx), Math.max(0, Math.abs(lz) - b.hz)) < c.r - slack; }
  const axes = [[Math.cos(A.a), -Math.sin(A.a)], [Math.sin(A.a), Math.cos(A.a)], [Math.cos(B.a), -Math.sin(B.a)], [Math.sin(B.a), Math.cos(B.a)]], reach = (b, n) => b.hx * Math.abs(Math.cos(b.a) * n[0] - Math.sin(b.a) * n[1]) + b.hz * Math.abs(Math.sin(b.a) * n[0] + Math.cos(b.a) * n[1]);
  return axes.every((n) => Math.abs((A.x - B.x) * n[0] + (A.z - B.z) * n[1]) < reach(A, n) + reach(B, n) - slack);
}
/** Is a point over the top of a thing (a table, a crate)? */
export function over(e, q, x, z) { const k = scaleOf(q), [lx, lz] = inBox({ x: q[1] / 4, z: q[2] / 4, a: q[3] * TURN }, x, z); return Math.abs(lx) <= (e.box ? e.box[0] : e.size[0]) * k && Math.abs(lz) <= (e.box ? e.box[1] : e.size[1]) * k; }
/** Number of the thing a small thing at x, z stands on, or -1. */
export function under(items, entryOf, x, z, skip = -1) { for (let n = items.length - 1; n >= 0; n--) { if (n === skip) continue; const e = entryOf(items[n][0]); if (e && e.top && over(e, items[n], x, z)) return n; } return -1; }

// ---------- what a house allows ----------
const near = (b, x, z, half, thick) => Math.hypot(Math.max(0, Math.abs(x - b.x) - half), Math.max(0, Math.abs(z - b.z) - thick));
/** Why this thing cannot stand where it is because of a house: 'door', 'inWall', 'needWall' or null. */
export function houseRule(houses, e, q) {
  const x = q[1] / 4, z = q[2] / 4, k = scaleOf(q); let hung = false;
  for (const h of houses) {
    const [lx, lz] = houseIn(h, x, z), reach = Math.max(e.r || 0, 0.1) * k + 1.6; if (Math.abs(lx) > h.w + reach || Math.abs(lz) > h.d + reach) continue;
    if (e.wall) { eachBay(h, (b, c) => { const along = Math.abs((lx - b.x) * b.nz - (lz - b.z) * b.nx), out = (lx - b.x) * b.nx + (lz - b.z) * b.nz; if (along <= 1.01 && Math.abs(out) < 0.6 && !isDoor(c) && c !== 'a' && (c === 'w' || along > (c === 'W' ? 0.72 : 0.5))) hung = true; }); continue; }
    const parts = solidsOf(e, q); let bad = null;
    if (!parts.length) { if (!e.flat && Math.max(Math.abs(lx) - h.w, Math.abs(lz) - h.d) < WALL_OUT && Math.max(Math.abs(lx) - h.w, Math.abs(lz) - h.d) > -WALL_IN) return 'inWall'; continue; }
    eachBay(h, (b, c) => {
      if (bad === 'door') return; const [wx, wz] = houseOut(h, b.x, b.z), a = h.q * Math.PI / 2 + (b.s % 2 ? Math.PI / 2 : 0), mid = (WALL_IN - WALL_OUT) / 2, [mx, mz] = houseOut(h, b.x - b.nx * mid, b.z - b.nz * mid);
      if (isDoor(c)) { const clear = { x: wx, z: wz, hx: 0.55, hz: 1.25, a }; if (parts.some((p) => clash(p, clear, 0.02))) bad = 'door'; }
      else if (parts.some((p) => clash(p, { x: mx, z: mz, hx: 1.0, hz: (WALL_IN + WALL_OUT) / 2, a }, 0.12))) bad ||= 'inWall';
    });
    if (bad) return bad;
  }
  return e.wall && !hung ? 'needWall' : null;
}
/** Why a thing may not be put here, or null. ctx = { houses, items, entryOf, wetAt(x, z), W, D, gate }; skip = its own number when it is only moved. */
export function itemRule(ctx, q, skip = -1) {
  const e = ctx.entryOf(q[0]); if (!e) return 'unknown'; const x = q[1] / 4, z = q[2] / 4, k = scaleOf(q), R = (e.r || 0) * k;
  if (x < 0.5 || z < 0.5 || x > ctx.W - 0.5 || z > ctx.D - 0.5) return 'edge'; if (ctx.wetAt(x, z) && !e.wet) return 'wetItem'; if (e.solid !== false && (R || e.solids) && Math.hypot(x - ctx.gate.x, z - ctx.gate.z) < ctx.gate.r + Math.min(R, 1.2)) return 'gate';
  const bad = houseRule(ctx.houses, e, q); if (bad) return bad;
  let large = 0, lights = 0; const mine = e.onTop || e.wall ? [] : solidsOf(e, q);
  for (let n = 0; n < ctx.items.length; n++) {
    if (n === skip) continue; const o = ctx.items[n], f = ctx.entryOf(o[0]); if (!f) continue; if ((f.r || 0) * scaleOf(o) > 0.3) large++; if (f.light) lights++;
    if (!mine.length || f.onTop || f.wall || (e.run && f.run) || e.bridge || f.bridge) continue; const d = Math.abs(o[1] - q[1]) + Math.abs(o[2] - q[2]); if (d > 32) continue; for (const a of solidsOf(f, o)) for (const b of mine) if (clash(a, b, 0.12)) return 'solid';
  }
  if (R > 0.3 && large >= LIMITS.large) return 'large'; if (e.light && lights >= LIMITS.lights) return 'lights'; return null;
}
