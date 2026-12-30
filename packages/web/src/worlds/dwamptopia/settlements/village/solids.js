// World: village/solids.js
// The heights of what stands in a village, for climbing and standing on it (src/mechanics/climb/CLIMB.md). Pure data, so the server can ask the same.
import { heightAt } from '../../../../core.js';
import { PROJECTS, wallRuns } from './rules.js';

/** Every solid of village v, made with box and round from climb/solids.js. The sizes follow models.js. */
export function villageSolids(v, box, round) {
  const out = [];
  for (const b of v.b) {
    const auto = PROJECTS[b.k].auto; if (!b.done) { if (!auto) out.push(round(b.x, b.z, 0.9, -Infinity, heightAt(b.x, b.z) + 1.0, 'thing')); continue; }
    const s = Math.sin(b.w), c = Math.cos(b.w), g = heightAt(b.x, b.z) - (b.hurt ? 0.12 : 0), X = (r, f) => b.x + c * r + s * f, Z = (r, f) => b.z - s * r + c * f;
    const add = (r, f, hx, hz, lo, top, kind, more) => out.push(box(X(r, f), Z(r, f), hx, hz, b.w, lo === null ? -Infinity : g + lo, g + top, kind, more));
    if (b.k === 'house') { add(0, 0, 3.04, 2.64, null, 0.4, 'wall'); add(0, 0, 2.85, 2.45, null, 3.1, 'wall'); add(0, 0, 2.86, 3.1, 2.9, 3.0, 'roof', { ridge: 'x', rise: 3.9 }); }
    if (b.k === 'well') out.push(round(b.x, b.z, 1.22, -Infinity, g + 0.94, 'thing'));
    if (b.k === 'workshop') { add(0, 0, 3.0, 2.3, null, 0.07, 'wall'); add(-1.5, -0.9, 0.75, 0.6, null, 1.05, 'thing'); add(-1.5, -1.1, 0.5, 0.4, null, 3.3, 'wall'); add(0.55, 0.25, 0.48, 0.3, null, 1.03, 'thing'); for (const r of [-2.6, 2.6]) for (const f of [-1.9, 1.9]) add(r, f, 0.12, 0.12, null, 2.7, 'smooth'); }
    if (b.k === 'kitchen') { out.push(round(b.x, b.z, 0.84, -Infinity, g + 1.25, 'thing')); for (const r of [-1.8, 1.8]) for (const f of [-1.4, 1.4]) add(r, f, 0.12, 0.12, null, 2.4, 'smooth'); }
    if (b.k === 'wall') for (const [x0, y0, z0, x1, y1, z1] of wallRuns(v)) out.push(box((x0 + x1) / 2, (z0 + z1) / 2, 0.25, Math.hypot(x1 - x0, z1 - z0) / 2, Math.atan2(x1 - x0, z1 - z0), -Infinity, (y0 + y1) / 2 + 2.0, 'wall'));
  }
  return out;
}
