// =============================================================================
// World: folk/paths.js
// Ways through the village for people on foot: straight across when nothing is in the way, else along the lanes (VILLAGE.lanes).
// route(ax, az, bx, bz) -> { p: [x, z, x, z …], len }. Pure numbers, so folk/check.mjs can use it without a browser.
// =============================================================================
import { VILLAGE } from '../../content/data.js';

const PAD = 0.75;                                   // a person's width and a little air, metres
const nodes = [], links = [];
let made = false;

/** Does the line from a to b cross a house (with `pad` metres round it)? */
export function blocked(ax, az, bx, bz, pad = PAD) {
  for (const b of VILLAGE.buildings) {
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw), w = b.w / 2 + pad, d = b.d / 2 + pad;
    const X = (x, z) => (x - b.x) * c - (z - b.z) * s, Z = (x, z) => (x - b.x) * s + (z - b.z) * c;
    let t0 = 0, t1 = 1, hit = true; const p = [X(ax, az), Z(ax, az)], q = [X(bx, bz), Z(bx, bz)], h = [w, d];
    for (let i = 0; i < 2 && hit; i++) {
      const v = q[i] - p[i]; if (Math.abs(v) < 1e-6) { if (Math.abs(p[i]) > h[i]) hit = false; continue; }
      let a = (-h[i] - p[i]) / v, e = (h[i] - p[i]) / v; if (a > e) [a, e] = [e, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, e); if (t0 > t1) hit = false;
    }
    if (hit) return b.id;
  }
  return null;
}
function make() {
  made = true;
  for (const l of VILLAGE.lanes) for (let i = 0; i < l.pts.length; i++) nodes.push(l.pts[i]);
  for (const g of VILLAGE.greens) nodes.push([g.x, g.z]);
  for (let i = 0; i < nodes.length; i++) { links.push([]); for (let j = 0; j < nodes.length; j++) { const d = Math.hypot(nodes[i][0] - nodes[j][0], nodes[i][1] - nodes[j][1]); if (i !== j && d < 15 && !blocked(...nodes[i], ...nodes[j])) links[i].push([j, d]); } }
}
export function route(ax, az, bx, bz) {
  const straight = Math.hypot(bx - ax, bz - az), one = () => ({ p: [ax, az, bx, bz], len: straight });
  const far = (x, z) => Math.hypot(x - VILLAGE.x, z - VILLAGE.z) > VILLAGE.radius + 12;
  if (straight < 0.5 || far(ax, az) || far(bx, bz) || !blocked(ax, az, bx, bz)) return one();
  if (!made) make();
  const n = nodes.length, D = new Array(n).fill(Infinity), from = new Array(n).fill(-1), done = new Array(n).fill(false);
  // a doorstep lies inside its own house's margin: the first and last few steps only have to stay out of the walls
  const see = (x, z, i) => !blocked(x, z, nodes[i][0], nodes[i][1], 0.05);
  const near = (x, z) => nodes.map((q, i) => [i, Math.hypot(q[0] - x, q[1] - z)]).filter(([i, d]) => d < 26 && see(x, z, i));
  for (const [i, d] of near(ax, az)) D[i] = d;
  const last = new Map(near(bx, bz));
  let end = -1, best = Infinity;
  for (;;) {
    let k = -1; for (let i = 0; i < n; i++) if (!done[i] && D[i] < Infinity && (k < 0 || D[i] < D[k])) k = i;
    if (k < 0 || D[k] >= best) break; done[k] = true;
    if (last.has(k) && D[k] + last.get(k) < best) { best = D[k] + last.get(k); end = k; }
    for (const [j, d] of links[k]) if (D[k] + d < D[j]) { D[j] = D[k] + d; from[j] = k; }
  }
  if (end < 0) return one();
  const P = []; for (let k = end; k >= 0; k = from[k]) P.unshift(nodes[k][0], nodes[k][1]);
  return { p: [ax, az, ...P, bx, bz], len: best };
}
/** The place `s` metres along a route -> o.x, o.z, o.yaw */
export function along(r, s, o) {
  const p = r.p; let i = 0;
  for (; i < p.length - 4; i += 2) { const l = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]); if (s <= l) break; s -= l; }
  const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l = Math.hypot(dx, dz) || 1, t = Math.min(1, Math.max(0, s / l));
  o.x = p[i] + dx * t; o.z = p[i + 1] + dz * t; o.yaw = Math.atan2(dx, dz); return o;
}
