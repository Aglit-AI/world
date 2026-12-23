// =============================================================================
// Aglitica: anime/folk/apron.js
// An apron somebody wears only at work. It is sewn on like all other clothes, but painted on a patch of its own; the finished body then has
// two lists of triangles, with that patch and without it, and dress() chooses. No second body and no extra draw call.
// =============================================================================
import { lerp, shade, light, tube, V, PI } from './parts.js';
import { TORSO } from '../garments.js';

/** In a look's more(K): bib, skirt to the knee and two straps. */
export function apron(K, col, edge) {
  const { tl, L, fT, k } = K, out = 0.05, rows = 9;
  const r = tl.region(230, 330, (p) => { p.grad([[0, light(col, 0.12)], [1, col]]); p.folds(5, shade(col, 0.22), { seed: 6, top: 0.42, len: 0.55, wid: 0.05 }); for (const q of [[[0.03, 0.02], [0.03, 0.98], [0.97, 0.98], [0.97, 0.02], [0.03, 0.02]], [[0.03, 0.4], [0.97, 0.4]]]) p.line(q, edge, 9, false); p.line([[0.3, 0.56], [0.3, 0.74], [0.7, 0.74], [0.7, 0.56]], edge, 5, false); });
  const low = lerp(L.knee, L.waist, 0.12), P = (u, v) => { const b = v < 0.4, t = b ? v / 0.4 : (v - 0.4) / 0.6, y = b ? lerp(L.up + 0.01 * k, L.waist, t) : lerp(L.waist, low, t), a = lerp(-1, 1, u) * (b ? lerp(0.5, 0.8, t) : 0.86), q = fT.p(Math.max(y, L.waist - 0.03), a, (out + (b ? 0 : 0.006 * Math.sin(Math.min(1, t * 2) * PI / 2)) ) * k); q.y = y; return q; };
  tl.sheet({ P, nu: 12, nv: rows * 2, region: r, liningRegion: r, lining: shade(col, 0.2), weights: (q, u, v) => (v < 0.42 ? K.spine(q) : [['hips', 1]]) });
  for (const s of [-1, 1]) { const Q = []; for (let i = 0; i <= 5; i++) { const t = i / 5; Q.push(fT.p(lerp(L.up + 0.012 * k, L.top - 0.002, t), s * lerp(0.44, 1.05, t), lerp(out + 0.002, 0.02, t * t) * k)); } tl.sheet({ P: tube(Q, () => [0.011 * k, 0.004], { up: (v, q) => V(q.x, 0.02, q.z) }), nu: 6, nv: 12, closed: true, region: r, map: (u, v) => [0.5 + 0.02 * u, 0.1 + 0.02 * v], weights: K.spine }); }
  const hem = tl.swatch(shade(shade(col, 0.2), 0.12), 0.1, 0);                          // the colour sheet() gives its edges
  K.sk.apron = { patch: [r, hem], W: tl.cv.width, H: tl.cv.height, on: null, off: null };
}

/** Put it on or take it off. The body picks its triangles from sk.lods for every distance (villagers.js). */
export function dress(sk, on) {
  const A = sk.apron; if (!A || !sk.lods) return;
  if (!A.on) {
    // the costume patch is the top half of the finished atlas (CELL in villagers.js)
    const R = A.patch.map((q) => [(q.x - 1) / A.W, (q.x + q.w + 1) / A.W, (q.y - 1) / A.H / 2, (q.y + q.h + 1) / A.H / 2]); A.on = sk.lods;
    A.off = sk.lods.map((g) => {
      const uv = g.attributes.uv, I = g.index.array, mine = (i) => { const u = uv.getX(i), v = uv.getY(i); return R.some((q) => u > q[0] && u < q[1] && v > q[2] && v < q[3]); }, keep = [], h = g.clone(); let lined = 0; const n1 = g.groups[1] ? g.groups[1].count : 0;
      for (let i = 0; i < I.length; i += 3) { if (mine(I[i]) && mine(I[i + 1]) && mine(I[i + 2])) continue; keep.push(I[i], I[i + 1], I[i + 2]); if (i < n1) lined += 3; }
      for (const n in g.attributes) h.setAttribute(n, g.attributes[n]); h.setIndex(keep); h.clearGroups(); h.addGroup(0, keep.length, 0); if (n1) h.addGroup(0, lined, 1); return h;
    });
  }
  sk.lods = on ? A.on : A.off;
}
