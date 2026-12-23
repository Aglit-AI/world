// =============================================================================
// Aglitica — wardrobe/designcut.js
// Sews a whole design (design.js: checked numbers and words, nothing else) for the body that wears it, with the tools of shapes.js:
// hair, coat, sleeves, skirt or trousers, panels, cape, collar, belt, boots, hat and small things. All forms are our own code; a design
// only sets their measures. Everything lies over the hero's complete outfit; a skirt always covers the knees.
//   cutDesign(kit, measures, design, own, piece)     piece(name, fn) runs one part and leaves it out if it fails
// =============================================================================
import * as THREE from 'three';
import { Tailor, V, TORSO, LEG, HEAD, shade, light, lerp, clamp, smooth, tube } from '../anime/garments.js';
import { lock, hang, fur, furRegion, frame } from '../anime/costumes.js';
import { sleeves, top, band, boots, inside, ringOf, neckW, lockOn, swing } from './shapes.js';

const PI = Math.PI, TAU = PI * 2, RAD = PI / 180, BODY = /Body|Tops|Bottoms|:fit/, PX = 560;
const wavy = (x) => Math.abs(((x % 1) + 1) % 1 * 2 - 1);                            // 1 at whole numbers, 0 between them

// ---- painting ------------------------------------------------------------------------------------------------------------------
/** A small sign of radius r at x, y in pixels. */
function glyph(c, kind, x, y, r, turn = 0) {
  c.save(); c.translate(x, y); c.rotate(turn); c.beginPath();
  if (kind === 'stars' || kind === 'sparks') { const n = kind === 'stars' ? 5 : 4, k = kind === 'stars' ? 0.46 : 0.26; for (let i = 0; i < n * 2; i++) { const a = i / n * PI - PI / 2, q = i % 2 ? r * k : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } }
  else if (kind === 'moons') { c.arc(0, 0, r, 0.6, TAU - 0.6); c.quadraticCurveTo(-r * 0.25, 0, Math.cos(0.6) * r, Math.sin(0.6) * r); }
  else if (kind === 'leaves') { c.moveTo(0, -r); c.quadraticCurveTo(r * 0.85, -r * 0.1, 0, r); c.quadraticCurveTo(-r * 0.85, -r * 0.1, 0, -r); }
  else if (kind === 'flowers') { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; c.moveTo(Math.cos(a) * r * 0.55 + r * 0.42, Math.sin(a) * r * 0.55); c.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.42, 0, TAU); } }
  else if (kind === 'diamonds') { c.moveTo(0, -r); c.lineTo(r * 0.62, 0); c.lineTo(0, r); c.lineTo(-r * 0.62, 0); }
  else if (kind === 'rain') { c.moveTo(0, -r); c.quadraticCurveTo(r * 0.75, r * 0.4, 0, r * 0.8); c.quadraticCurveTo(-r * 0.75, r * 0.4, 0, -r); }
  else c.arc(0, 0, r, 0, TAU);
  c.closePath(); c.fill(); c.restore();
}
function pattern(p, kind, col, size) {
  if (kind === 'plain') return; const c = p.c, W = p.w, H = p.h, n = Math.max(4, Math.round(W / lerp(20, 84, size)) & ~1), s = W / n, rows = Math.ceil(H / s) + 1; c.save(); c.fillStyle = c.strokeStyle = col; c.lineJoin = 'round';
  if (kind === 'stripes') for (let i = 0; i < n; i++) c.fillRect(i * s + s * 0.3, -8, s * 0.4, H + 16);
  else if (kind === 'bars') for (let j = 0; j < rows; j++) c.fillRect(-8, j * s + s * 0.3, W + 16, s * 0.36);
  else if (kind === 'checks') { c.globalAlpha = 0.5; for (let i = 0; i < n; i += 2) c.fillRect(i * s, -8, s, H + 16); for (let j = 0; j < rows; j += 2) c.fillRect(-8, j * s, W + 16, s); }
  else if (kind === 'waves' || kind === 'chevrons') { c.lineWidth = s * 0.2; for (let j = -1; j < rows; j++) { c.beginPath(); for (let i = 0; i <= n * 8; i++) { const q = i / 8, y = (j + 0.5 + (kind === 'waves' ? 0.22 * Math.sin(q * PI) : 0.5 * wavy(q / 2) - 0.25)) * s; c.lineTo(q * s, y); } c.stroke(); } }
  else if (kind === 'scales') { c.lineWidth = Math.max(2, s * 0.1); for (let j = 0; j < rows * 2; j++) for (let i = -1; i <= n; i++) { c.beginPath(); c.arc((i + (j % 2 ? 1 : 0.5)) * s, j * s * 0.5, s * 0.5, 0, PI); c.stroke(); } }
  else if (kind === 'quilt') { c.lineWidth = Math.max(2, s * 0.07); for (let i = -rows; i <= n + rows; i++) for (const k of [1, -1]) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s + k * H, H); c.stroke(); } }
  else for (let j = 0; j < rows; j++) for (let i = -1; i <= n; i++) glyph(c, kind, (i + (j % 2 ? 1 : 0.5)) * s, (j + 0.5) * s, s * (kind === 'dots' ? 0.2 : 0.32), kind === 'leaves' ? ((i + j) % 2 ? 0.6 : -0.6) : kind === 'moons' ? -0.5 : 0);
  c.restore();
}
function hemLine(p, kind, col, w, base) {
  if (kind === 'none') return 0; const c = p.c, W = p.w, H = p.h, h = Math.min(H * 0.3, lerp(8, 42, w)), dark = shade(col, 0.5), rule = (y, t, q) => { c.fillStyle = q; c.fillRect(-8, y, W + 16, t); }; c.save();
  const n = Math.max(6, Math.round(W / (h * 1.15 + 6))), s = W / n;
  if (kind === 'thread') { rule(H - h * 0.9, Math.max(2.5, h * 0.14), col); rule(H - h * 0.45, Math.max(2.5, h * 0.14), col); }
  else if (kind === 'beads') { rule(H - h * 0.28, h, col); c.fillStyle = col; for (let i = 0; i < n; i++) { c.beginPath(); c.arc((i + 0.5) * s, H - h * 0.72, h * 0.24, 0, TAU); c.fill(); } }
  else if (kind === 'teeth') { c.fillStyle = col; c.beginPath(); c.moveTo(-8, H + 8); for (let i = 0; i <= n; i++) { c.lineTo(i * s, H - h * 0.4); c.lineTo((i + 0.5) * s, H - h * 1.25); } c.lineTo(W + 8, H + 8); c.fill(); }
  else { rule(H - h, h + 8, col); rule(H - h - 1.5, 3, dark); if (kind === 'double') { rule(H - h * 1.75, h * 0.32, col); rule(H - h * 0.42, 3, light(col, 0.45)); } if (kind === 'vine') { c.strokeStyle = c.fillStyle = base; c.lineWidth = Math.max(2, h * 0.1); c.beginPath(); for (let i = 0; i <= n * 6; i++) c.lineTo(i / 6 * s, H - h * 0.5 + Math.sin(i / 6 * PI) * h * 0.16); c.stroke(); for (let i = 0; i < n; i++) glyph(c, 'leaves', (i + 0.5) * s, H - h * (i % 2 ? 0.7 : 0.3), h * 0.24, i % 2 ? 0.9 : 2.2); } }
  c.restore(); return h / H;
}
/** Painted cloth for a piece w by h metres. */
function weave(K, cl, w, h, draw) {
  const c = K.P[cl.c]; return K.tl.region(clamp(w * PX, 120, 620), clamp(h * PX, 60, 400), (p) => {
    p.grad([[0, light(c, 0.13)], [0.4, c], [1, shade(c, 0.13)]]); pattern(p, cl.pattern, K.P[cl.d], cl.size);
    if (cl.fold > 0.04) p.folds(Math.round(3 + w * 8), shade(c, 0.4), { seed: 4, top: 0.1, len: 0.8, wid: 0.01 + 0.012 / Math.max(0.3, w), alpha: 0.2 + 0.4 * cl.fold }); if (draw) draw(p, c); hemLine(p, cl.hem, K.P[cl.hemc], cl.hemw, c);
  });
}

// ---- hanging cloth ---------------------------------------------------------------------------------------------------------------
/** How much shorter the cloth is at u, 0 to 1. n: how often the form repeats (1 = a panel). */
const EDGE = {
  straight: () => 0, point: (u, n) => (n === 1 ? wavy(u) : wavy(u * n)), scallop: (u, n) => 1 - Math.sqrt(Math.abs(Math.sin(u * PI * (n === 1 ? 3 : n * 2)))), jagged: (u, n) => { const q = u * (n === 1 ? 4 : n * 2); return wavy(q) * (Math.floor(q) % 2 ? 0.55 : 1); },
  petals: (u, n) => { const q = u * (n === 1 ? 2 : n), k = Math.abs(((q % 1) + 1) % 1 * 2 - 1); return k * k; }, swallow: (u, n) => (n === 1 ? 1 - wavy(u) : 0.5 - 0.5 * Math.cos(u * TAU)), slant: (u, n) => (n === 1 ? u : 0.5 + 0.5 * Math.sin(u * TAU)), raised: (u, n) => (n === 1 ? Math.sin(u * PI) : smooth(0.24, 0.02, Math.abs(u - 0.5))),
};
/** Cloth from y0 to y1 round the body or over a part of it. Remembers how far it stands off, for what lies over it. */
function fall(K, o) {
  const { y0, y1, e, flare = 0, folds = 0, depth = 0, tiers = 1, edge = 'straight', cut = 0, low = 9, a0, a1, region, lining, over = true } = o, closed = a0 === undefined, L = y0 - y1, most = Math.min(cut * 0.42, low < 9 ? clamp(1 - (y0 - low) / L, 0, 0.42) : 0.42), n = closed ? 6 : 1, under = K.falls.slice();
  const beneath = (y) => { let r = 0; for (const f of under) r = Math.max(r, f(y)); return r; }, off = (v) => flare * Math.pow(v, 1.15), keep = over ? 0.011 : 0;
  const P = (u, v) => {
    const a = closed ? u * TAU + PI : lerp(a0, a1, u), y = y0 - L * v * (1 - most * EDGE[edge](u, n)), b = K.torso.p(clamp(y, K.hips - 0.02, K.torso.hi), a, 0), q = v * tiers % 1, t = tiers > 1 ? (v >= 1 ? 1 : q) : 0;
    let r = off(v) + (folds ? depth * 0.03 * (1 - wavy(u * folds)) * smooth(0, 0.35, v) : 0) + t * (0.018 + 0.006 * Math.sin(u * TAU * 14)); const under_ = beneath(y); r = Math.max(e + r, under_ ? under_ + keep + (folds ? depth * 0.02 * (1 - wavy(u * folds)) : 0) : 0);
    b.y = y; return b.add(V(Math.sin(a) * r, 0, Math.cos(a) * r));
  };
  const span = closed ? TAU : a1 - a0, seg = clamp(Math.round(L / 0.17), 2, 5), nu = clamp(Math.round(span * 9), 10, 60), fine = folds ? folds * (closed ? 4 : 3) : 0, wiggle = /scallop|jagged|petals|point/.test(edge) && cut > 0.05 ? (closed ? 84 : 28) : 0;
  hang(K.tl, 'hips', P, { across: closed ? 9 : clamp(Math.round(span * 1.6) + 1, 2, 9), seg, closed, nu: clamp(Math.max(nu, fine, wiggle), 10, 96), nv: tiers > 1 ? tiers * 7 : 10 + seg, region, liningRegion: lining, lining: '#4a4468', stiff: 1.6, stiffEnd: 0.75, gravity: 0.28, drag: 0.45, hit: 0.03, blend: closed ? 0.12 : 0.1 });
  if (o.hold !== false) K.falls.push((y) => (y > y0 || y < y1 - 0.03 ? 0 : e + off(clamp((y0 - y) / L, 0, 1)) + (folds ? depth * 0.03 : 0) + (tiers > 1 ? 0.024 : 0)));
}

// ---- the parts --------------------------------------------------------------------------------------------------------------------
const FRONT = {
  closed: () => {},
  buttons: (p, c, t) => { p.line([[0.5, -0.1], [0.5, 1.1]], shade(c, 0.6), 4, false); for (let i = 0; i < 4; i++) p.dot(0.515, 0.16 + i * 0.22, 9, t, shade(t, 0.6)); },
  double: (p, c, t) => { p.line([[0.5, -0.1], [0.5, 1.1]], shade(c, 0.6), 4, false); for (let i = 0; i < 4; i++) for (const x of [0.46, 0.54]) p.dot(x, 0.16 + i * 0.22, 8, t, shade(t, 0.6)); },
  wrap: (p, c, t) => { p.poly([[0.55, 1.1], [0.36, -0.1], [0.42, -0.1], [0.6, 1.1]], t); p.poly([[0.45, 1.1], [0.64, -0.1], [0.58, -0.1], [0.39, 1.1]], light(t, 0.2)); p.line([[0.58, -0.1], [0.39, 1.1]], shade(t, 0.55), 3, false); },
  laces: (p, c, t) => { p.rect(0.465, -0.1, 0.535, 1.1, shade(c, 0.4)); for (let i = 0; i < 5; i++) { const y = 0.1 + i * 0.18; p.line([[0.465, y], [0.535, y + 0.13]], t, 5, false); p.line([[0.535, y], [0.465, y + 0.13]], t, 5, false); } },
  panel: (p, c, t) => { p.poly([[0.42, -0.1], [0.58, -0.1], [0.55, 1.1], [0.45, 1.1]], t); for (const s of [-1, 1]) p.line([[0.5 + s * 0.08, -0.1], [0.5 + s * 0.05, 1.1]], shade(t, 0.5), 3, false); },
  ladder: (p, c, t) => { p.line([[0.5, -0.1], [0.5, 1.1]], shade(c, 0.6), 4, false); for (let i = 0; i < 5; i++) { const y = 0.12 + i * 0.18; p.line([[0.46, y], [0.54, y]], t, 7, false); p.dot(0.46, y, 6, t, shade(t, 0.5)); p.dot(0.54, y, 6, t, shade(t, 0.5)); } },
};
function bodyOf(K, d) {
  const b = d.body, t = K.P[b.cloth.hemc], N = b.rolls, e = lerp(0.016, 0.034, b.ease) + (N ? 0.009 : 0), c = K.P[b.cloth.c], puff = N ? (v) => 0.02 * Math.pow(Math.sin(v * PI * N), 2) * smooth(1, 0.8, v) : null, w = 0.95, y1 = lerp(K.hips - 0.05, K.ankle + 0.07, b.len), gap = b.open * 0.85;
  top(K, e, K.waist - 0.02, weave(K, { ...b.cloth, hem: 'none' }, w, K.neck - K.waist, (p, q) => { FRONT[b.front](p, q, t); for (let i = 1; i < N; i++) p.line([[-0.1, i / N], [1.1, i / N]], shade(q, 0.42), 4, false); }), shade(c, 0.4), puff, N ? 48 : 16);
  const line = (p, q) => { if (gap < 0.05 && /buttons|double|ladder/.test(b.front)) p.line([[0.5, -0.1], [0.5, 1.1]], shade(q, 0.6), 4, false); if (gap >= 0.05) { p.rect(-0.1, -0.1, 0.018, 1.1, t); p.rect(0.982, -0.1, 1.1, 1.1, t); } };
  fall(K, { y0: K.waist + 0.012, y1, e: e + 0.002, flare: b.flare * (0.05 + 0.2 * b.len), folds: b.folds, depth: b.depth, tiers: b.tiers, edge: b.edge, cut: b.cut, ...(gap >= 0.05 ? { a0: gap, a1: TAU - gap } : {}), region: weave(K, b.cloth, w * 1.15, K.waist - y1, line), lining: inside(K.tl, t) });
  K.e = e;
}
function sleevesOf(K, d) {
  const s = d.sleeves, x1 = lerp(K.sh + 0.05, K.wr + (s.drop > 0.1 ? 0.01 : -0.014), (s.len - 0.1) / 0.9), S = s.shape.map((x, i) => x * [0.028, 0.062, 0.062, 0.066, 0.07][i]), N = s.rolls;
  const W = (v) => { const q = clamp(v, 0, 1) * 4, i = Math.min(3, Math.floor(q)); return lerp(S[i], S[i + 1], smooth(0, 1, q - i)); };
  sleeves(K, K.sh - 0.013, x1, (v, a) => 0.014 + W(v) + (N ? 0.016 * Math.pow(Math.sin(v * PI * N), 2) : 0) + s.drop * 0.15 * smooth(0.4, 1, v) * Math.max(0, -Math.sin(a)), weave(K, s.cloth, 0.42, x1 - K.sh, (p, c) => { for (let i = 1; i < N; i++) p.line([[-0.1, i / N], [1.1, i / N]], shade(c, 0.42), 4, false); }), s.drop > 0.1 ? K.P[s.cloth.hemc] : shade(K.P[s.cloth.c], 0.4), N ? 34 : 20, N ? () => 0.014 : null);
}
function legsOf(K, d) {
  const l = d.legs, c = K.P[l.cloth.c];
  if (l.kind === 'skirt') { const y1 = lerp(K.knee - 0.05, K.ankle + 0.05, l.len); fall(K, { y0: K.waist - 0.01, y1, e: 0.015, flare: 0.05 + l.flare * 0.22, folds: l.folds, depth: l.depth, tiers: l.tiers, edge: l.edge, cut: l.cut, low: K.knee - 0.02, region: weave(K, l.cloth, 1.25, K.waist - y1, (p, q) => { for (let i = 1; i < l.tiers; i++) { p.rect(-0.1, i / l.tiers, 1.1, i / l.tiers + 0.035, shade(q, 0.42)); p.rect(-0.1, i / l.tiers - 0.035, 1.1, i / l.tiers, K.P[l.cloth.hemc]); } }), lining: inside(K.tl, c) }); return; }
  const y1 = lerp(K.knee - 0.1, K.ankle + 0.02, l.len), r = weave(K, l.cloth, 0.5, K.hips - y1), y0 = K.hips - 0.03, f0 = 0.012 + 0.012 * l.flare, boot = d.boots ? 0.018 + 0.013 * d.boots.wide + 0.014 * d.boots.cuff : 0.008;      // over the boots, never through them
  K.tl.sheet({ P: (u, v) => { const a = u * TAU + PI, y = lerp(K.waist, K.hips - 0.07, v); return K.torso.p(y, a, 0.013 + 0.012 * v, clamp(y, K.torso.lo, K.torso.hi)); }, nu: 40, nv: 6, closed: true, region: weave(K, { ...l.cloth, hem: 'none' }, 0.95, 0.14), parts: TORSO | LEG, from: BODY, lining: shade(c, 0.4) });
  for (const s of [1, -1]) { const f = K.tl.field(LEG, { lo: K.ankle, hi: K.hips - 0.05, nt: 18, side: s, from: BODY }); K.tl.sheet({ P: (u, v) => { const y = lerp(y0, y1, v), p = f.p(y, u * TAU, Math.max(f0 + 0.055 * l.flare * smooth(0.1, 1, v), f0 + boot * smooth(K.knee + 0.06, K.knee - 0.04, y)), clamp(y, f.lo, f.hi)); if (p.x * s < 0.002) p.x = 0.002 * s; return p; }, nu: 26, nv: 16, closed: true, region: r, parts: LEG | TORSO, from: BODY, half: s, lining: shade(c, 0.4) }); }
}
function panelsOf(K, d) {
  d.panels.forEach((q, i) => { for (const s of q.pair ? [1, -1] : [1]) {
    const w = clamp(q.wide, 10, 200) * RAD, m = q.angle * RAD * s, y0 = lerp(K.hips + 0.02, K.waist + 0.012, q.top), y1 = Math.max(K.ankle + 0.035, y0 - lerp(0.1, K.waist - K.ankle, q.len)), c = K.P[q.cloth.c], e = K.e + 0.012 + i * 0.006;
    const region = K.once('panel' + i, () => weave(K, q.cloth, Math.max(0.16, w * 0.17), y0 - y1, (p) => { const t = K.P[q.cloth.hemc]; if (q.cloth.hem !== 'none') { const k = 5 / p.w; p.rect(-0.1, -0.1, k, 1.1, t); p.rect(1 - k, -0.1, 1.1, 1.1, t); } }));
    fall(K, { y0, y1, e, flare: q.out * 0.16, edge: q.edge, cut: q.cut * 1.6, a0: m - w / 2, a1: m + w / 2, region, lining: K.once('lin' + q.cloth.c, () => inside(K.tl, c)), hold: false });
  } });
}
function capeOf(K, d) {
  const c = d.cape, one = c.side !== 'both', drop = lerp(0.2, K.neck - K.ankle - 0.1, (c.len - 0.15) / 0.85), N = K.neck, H = K.half, s0 = c.side === 'right' ? -1 : 1, seg = clamp(Math.round(drop / 0.2) + 1, 3, 5), out = 0.012 + (K.e || 0) * 0.5 + (d.sleeves.shape[0] + d.sleeves.shape[1]) * 0.012, back = 0.04 + 0.16 * c.out;
  const g0 = lerp(0.3, 0.8, c.open), g1 = lerp(0.4, 1.9, c.open), P = (u, v) => {
    const ca = lerp(g0, g1, smooth(0.05, 0.35, v)), A = one ? lerp(ca * 0.5, PI + 0.5, u) : lerp(ca, TAU - ca, u), a = s0 < 0 && one ? TAU - lerp(PI + 0.5, ca * 0.5, u) : A, s = Math.abs(Math.sin(a)), q = smooth(0, 0.16 / Math.max(0.24, drop) * 1.4, v), rx = lerp(0.066, H + 0.108 + out, q) + 0.05 * v * (0.4 + c.out), rz = lerp(0.064, 0.132 + out, q) + back * v, len = Math.max(0, v - 0.1) / 0.9 * (1 - 0.06 * s) * (1 - c.cut * 0.42 * EDGE[c.edge](u, /swallow|slant|raised/.test(c.edge) ? 1 : 3)), w = 1 + 0.045 * Math.sin(u * 36) * smooth(0.25, 0.8, v); return V(Math.sin(a) * rx * w, lerp(N + 0.012, N - 0.012 - 0.03 * s, q) - drop * len, Math.cos(a) * rz * w - 0.014); };
  const t = K.P[c.cloth.hemc], r = weave(K, c.cloth, 1.05, Math.max(0.3, drop * 0.8), (p) => { if (c.cloth.hem !== 'none') { p.rect(-0.1, -0.1, 0.016, 1.1, t); p.rect(0.984, -0.1, 1.1, 1.1, t); } });
  hang(K.tl, 'chest', P, { across: 7, seg, nu: /scallop|jagged|petals|point/.test(c.edge) ? 72 : 42, nv: 8 + seg * 3, region: r, liningRegion: inside(K.tl, K.P[c.lining]), lining: shade(K.P[c.lining], 0.3), v0: 0.16, stiff: 0.9, stiffEnd: 0.32, gravity: 0.38, drag: 0.44, hit: 0.025, calm: 0.75, cols: ['chest', 'hip', 'legL', 'legR', 'armL', 'armR'] });
  const q = P(one ? (s0 > 0 ? 0 : 1) : 0, 0.06), z = K.torso.p(N - 0.02, 0, 0.03, K.torso.hi).z + 0.004, metal = K.P[d.belt ? d.belt.metal : c.cloth.hemc]; K.tl.solid(new THREE.SphereGeometry(0.017, 14, 10), 'chest', metal, { x: one ? s0 * 0.03 : 0, y: Math.min(q.y, N - 0.012), z, sz: 0.6 });
  if (c.hood) K.tl.sheet({ P: (u, v) => { const a = lerp(0.62, TAU - 0.62, u), b = Math.max(0, -Math.cos(a)), t2 = v * PI, R = 0.074 + 0.03 * b + (0.02 + 0.055 * b) * Math.sin(t2), y = N + 0.028 + 0.024 * b - (0.03 + 0.12 * b) * v + 0.018 * Math.sin(t2); return V(Math.sin(a) * R * 1.12, y, Math.cos(a) * R - 0.014); }, nu: 28, nv: 10, region: weave(K, { ...c.cloth, hem: 'none' }, 0.4, 0.3), weights: neckW, lining: K.P[c.lining], thick: 0.01 });
}
const COLLAR = {
  fur: (K, q, c, t) => fur(K.tl, furRegion(K.tl, c, t), ringOf(K, K.neck + 0.008, 0.012 + 0.02 * q.width), lerp(0.024, 0.046, q.height), { closed: true, weights: neckW, nv: 40 }),
  ruffle(K, q, c, t) { const r = weaveFlat(K, c, t, 0.16), W = lerp(0.03, 0.085, q.width), n = 13 + Math.round(6 * q.height); for (const [y, k] of [[0.012, 1], [0.028, 0.68]]) K.tl.sheet({ P: (u, v) => { const a = u * TAU + PI, R = lerp(0.066, 0.078 + W * k, v), f = Math.sin(u * TAU * n) * v; return V(Math.sin(a) * R * 1.08, K.neck + y - 0.028 * (0.5 + 0.5 * Math.cos(a)) + 0.012 * f - 0.012 * v, Math.cos(a) * R - 0.01); }, nu: 100, nv: 4, closed: true, region: r, weights: neckW, lining: c, thick: 0.004 }); },
  stand(K, q, c, t) { const h = lerp(0.035, 0.1, q.height), o = lerp(0.008, 0.05, q.width); K.tl.sheet({ P: (u, v) => { const a = lerp(0.42, TAU - 0.42, u), up = 1 - v, R = 0.074 + o * up; return V(Math.sin(a) * R * 1.06, K.neck - 0.022 + (h + 0.03 * Math.max(0, -Math.cos(a))) * up, Math.cos(a) * R - 0.01); }, nu: 28, nv: 4, region: weaveFlat(K, c, t, 0, 0.16), weights: neckW, lining: t, thick: 0.007 }); },
  flat(K, q, c, t) { const drop = lerp(0.07, 0.17, q.height), out = lerp(0.0, 0.035, q.width); K.tl.sheet({ P: (u, v) => { const a = lerp(0.12, TAU - 0.12, u), s = Math.abs(Math.sin(a)), b = K.torso.p(K.neck - 0.03, a, K.e + 0.012), R0 = 0.07, k = smooth(0, 1, v), rx = lerp(R0, K.half * 0.86 + out, k), rz = lerp(R0, Math.hypot(b.x, b.z) * 0.72 + 0.045 + out, k); return V(Math.sin(a) * rx, K.neck + 0.014 - 0.012 * v - (0.018 + drop * 0.5) * v * v * (1 - 0.65 * s), Math.cos(a) * rz - 0.012); }, nu: 40, nv: 8, region: weaveFlat(K, c, t, 0.16), parts: TORSO, from: BODY, lining: shade(c, 0.35), thick: 0.006 }); },
  scarf(K, q, c, t) {
    const r = lerp(0.02, 0.036, q.height), reg = K.tl.region(300, 110, (p) => { p.grad([[0, light(c, 0.2)], [0.5, c], [1, shade(c, 0.3)]]); p.folds(12, shade(c, 0.4), { seed: 3, len: 1, wid: 0.02, slant: 0.4 }); }); for (const [y, e, k] of [[0.022, 0.014, 1], [-0.006, 0.026, 0.92]]) K.tl.sheet({ P: tube(ringOf(K, K.neck + y, e, 18), () => [r * k, r * k * 0.8], { closed: true, up: V(0, 1, 0) }), nu: 10, nv: 40, closed: true, region: reg, map: (u, v) => [v, u], weights: neckW });
    const L = lerp(0.16, 0.5, q.width), x = 0.055, z = K.torso.p(K.neck - 0.08, 0.4, K.e + 0.03).z, P = (u, v) => V(x + (u - 0.5) * lerp(0.045, 0.085, v), K.neck - 0.01 - L * v, Math.max(z, K.torso.p(clamp(K.neck - 0.01 - L * v, K.torso.lo, K.torso.hi), 0.35, K.e + 0.022).z) + 0.008 * Math.sin(v * 9)); hang(K.tl, 'chest', P, { across: 2, seg: 3, nu: 6, nv: 14, region: weaveFlat(K, c, t, 0.2), lining: shade(c, 0.35), v0: 0.1, stiff: 0.8, stiffEnd: 0.4, gravity: 0.35, drag: 0.42, hit: 0.03, cols: ['chest', 'hip'] });
  },
  cowl(K, q, c, t) { const h = lerp(0.03, 0.07, q.height), w = lerp(0.02, 0.06, q.width), reg = weaveFlat(K, c, t, 0, 0, 7); K.tl.sheet({ P: (u, v) => { const a = u * TAU + PI, f = 0.5 + 0.5 * Math.cos(a), R = 0.068 + w * Math.sin(v * PI * 0.62) + 0.006 * Math.sin(v * 16); return V(Math.sin(a) * R * 1.12, K.neck + h * 0.7 - (h + 0.05 * f + 0.02) * v, Math.cos(a) * R * (1 + 0.15 * f * v) - 0.008); }, nu: 40, nv: 14, closed: true, region: reg, weights: neckW, lining: shade(c, 0.35), thick: 0.008 }); },
};
const weaveFlat = (K, c, t, hem = 0, lead = 0, folds = 0) => K.tl.region(280, 96, (p) => { p.grad([[0, light(c, 0.15)], [0.5, c], [1, shade(c, 0.15)]]); if (folds) p.folds(folds, shade(c, 0.35), { seed: 6, len: 0.9, wid: 0.02 }); if (hem) p.band(1 - hem, 1.1, t, shade(t, 0.5)); if (lead) p.band(-0.1, lead, t, shade(t, 0.5)); });
function beltOf(K, d) {
  const b = d.belt, h = lerp(0.016, 0.034, b.width), c = K.P[b.c], metal = K.P[b.metal], e = (K.e || 0.02) + 0.011; for (let i = 0; i < b.rows; i++) { const y = K.waist + 0.006 - (i - (b.rows - 1) / 2) * h * 2.3; band(K, y - h, y + h, e + i * 0.002, i % 2 ? shade(c, 0.25) : c, null); }
  const p = K.torso.p(K.waist + 0.006, 0, e + 0.006), at = { x: 0, y: p.y, z: p.z }; if (b.buckle === 'square') K.tl.solid(frame(h * 2.5, h * 2.3, h * 0.45, 0.012), 'spine', metal, at); else if (b.buckle === 'round') { K.tl.solid(new THREE.TorusGeometry(h * 1.25, h * 0.32, 10, 26), 'spine', metal, at); K.tl.solid(new THREE.SphereGeometry(h * 0.6, 14, 10), 'spine', light(metal, 0.3), { ...at, sz: 0.5 }); }
  else if (b.buckle === 'knot') for (const [g, col, z] of outline('bow', h * 2.6, metal, c)) K.tl.solid(g, 'spine', col, { ...at, z: at.z + z });
}
function bootsOf(K, d) {
  const b = d.boots, t = K.P[b.cloth.hemc], skirted = d.legs.kind === 'skirt' || d.body.len > 0.6;
  const draw = (p) => { pattern(p, b.cloth.pattern, K.P[b.cloth.d], b.cloth.size); const c = K.P[b.cloth.c]; if (b.front === 'laces') { p.rect(0.42, 0, 0.58, 1, shade(c, 0.35)); for (let i = 0; i < 5; i++) { const y = 0.12 + i * 0.17; p.line([[0.42, y], [0.58, y + 0.13]], t, 6, false); p.line([[0.58, y], [0.42, y + 0.13]], t, 6, false); } } else if (b.front === 'straps') for (const y of [0.4, 0.7]) { p.band(y - 0.035, y + 0.035, shade(c, 0.45)); p.dot(0.5, y, 9, t, shade(t, 0.6)); } else if (b.front === 'buttons') for (let i = 0; i < 4; i++) p.dot(0.5, 0.2 + i * 0.2, 9, t, shade(t, 0.6)); };
  boots(K, K.P[b.cloth.c], t, lerp(lerp(K.ankle, K.knee, 0.22), skirted ? lerp(K.ankle, K.knee, 0.7) : K.knee - 0.005, b.height), { e: lerp(0.011, 0.024, b.wide), flare: (skirted ? 0.006 : 0.014) * b.cuff + 0.003, draw, sole: K.P[b.sole] });
}

// ---- hair --------------------------------------------------------------------------------------------------------------------------
function hairOf(K, m, d) {
  const q = d.hair, tl = K.tl, c = K.P[q.root], tip = K.P[q.tip], ramp = [shade(c, 0.42), c, light(c, 0.42)], jaw = m.at.neck.y + 0.045, H = m.crown - jaw, Y = (k) => jaw + H * k, hf = K.hf, metal = K.P[d.belt ? d.belt.metal : d.body.cloth.hemc];
  const paint = (w, h, o) => tl.region(w, h, (p) => { p.hair(ramp, o); if (q.tip !== q.root) p.fade(tip, 0.45, 0.95, 0.92); }), strands = paint(200, 380, { band: 0.3, seed: 7 }), plain = paint(160, 300, { band: 2, seed: 11 });
  const h = { tl, K, m, hf, Y, H, nape: Math.max(m.nape, d.cape && d.cape.side === 'both' ? 0.205 : 0), ramp, strands, plain };
  if (q.base !== 'own') tl.sheet({ P: (u, v) => { const a = lerp(1.25, TAU - 1.25, u), y = lerp(Y(0.93), Y(0.16), v); return hf.p(y, a, -0.003); }, nu: 26, nv: 10, region: strands, weights: 'head', lining: ramp[0], thick: 0.004 });
  if (q.base === 'short') { const end = lerp(0.34, -0.12, q.len), out = 0.008 + 0.02 * q.volume; for (const [y0, w, k, n] of [[0.86, 0.034, 0, 15], [0.8, 0.03, 0.08, 13]]) for (let i = 0; i < n; i++) { const a = lerp(1.12, TAU - 1.12, i / (n - 1)), z = (i % 2 ? 1 : -1) * 0.012 * q.wave; lockOn(h, [hf.p(Y(y0), a, -0.008), hf.p(Y(0.55), a, out), hf.p(Y(0.3), a + z * 4, out + 0.006 + Math.abs(z)), hf.p(Y(end + k), a, out - 0.012 + 0.03 * q.volume * q.wave, Y(0.12))], w * (1 + 0.15 * q.volume)); } }
  if (q.base === 'fall') {
    const D = K.neck, a0 = 1.42, low = Y(0.2), N = 9 + Math.round(4 * q.wave), L = lerp(0.1, 0.62, q.len), P = (u, v) => { const a = lerp(a0, TAU - a0, u), jag = 0.05 * Math.abs(Math.sin(u * PI * N)), y = lerp(Y(0.95), D - L - jag, v), b = hf.p(y, a, lerp(-0.012, 0.014 + 0.014 * q.volume, smooth(0, 0.16, v)) + 0.012 * v, Math.max(y, low)), k = 1 - smooth(D + 0.01, low, y); b.x = lerp(b.x, Math.sin(a) * (0.112 + 0.035 * q.volume), k); b.z = lerp(b.z, Math.cos(a) * 0.09 + 0.09 - h.nape - 0.02 * v, k); const w = 0.007 * Math.sin(u * TAU * N) + 0.014 * q.wave * Math.sin(v * 17) * smooth(0.2, 0.5, v); return b.add(V(Math.sin(a) * w, 0, Math.cos(a) * w)); };
    hang(tl, 'head', P, { across: 6, seg: 5, nu: 60, nv: 24, region: paint(460, 380, { band: 0.16, seed: 9, n: 56 }), lining: ramp[0], v0: 0.4, stiff: 1.1, stiffEnd: 0.42, gravity: 0.35, drag: 0.4, hit: 0.03, calm: 0.75, cols: ['chest', 'hip', 'armL', 'armR'] });
  }
  for (const f of q.tufts) {
    const a = f.angle * RAD, p = hf.p(Y(lerp(0.2, 0.92, f.up)), a, 0.01), o = V(p.x, 0, p.z); if (o.lengthSq() < 1e-5) o.set(0, 0, -1); o.normalize(); const back = Math.max(0, -Math.cos(a)), D = K.neck, L = lerp(0.12, 0.6, f.len), w = lerp(0.024, 0.054, f.width), at = (r, y) => { const far = Math.max(Math.hypot(p.x, p.z) + r, y < D + 0.03 ? lerp(0.19, h.nape + 0.035, back) : 0); return V(o.x * far, y, o.z * far); }, turn = { ry: Math.atan2(o.x, o.z) };
    if (f.kind === 'bun') { const R = lerp(0.028, 0.058, f.width), n = p.clone().sub(V(0, Y(0.5), -0.01)).normalize(), s = p.clone().addScaledVector(n, R * 0.35), up = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n); tl.solid(new THREE.SphereGeometry(R, 20, 14), 'head', plain, { x: s.x, y: s.y, z: s.z }); for (const [r, k, z, col] of [[0.84, 0, 0.29, plain], [0.56, 0.6, 0.29, plain], [0.93, -0.6, 0.14, metal]]) tl.solid(new THREE.TorusGeometry(R * r, R * z, 8, 24), 'head', col, new THREE.Matrix4().compose(s.clone().addScaledVector(n, R * k), up, V(1, 1, 1))); }
    else if (f.kind === 'spike') lock(tl, plain, [p.clone().addScaledVector(o, -0.02), p.clone().addScaledVector(o, 0.03).add(V(0, 0.02, 0)), p.clone().addScaledVector(o, 0.05 + L * 0.12).add(V(0, 0.05 + L * 0.2, 0))], w * 0.8, { up: () => V(o.x, 0.3, o.z), nv: 12, root: 0.8, fat: 0.25 });
    else {
      const e = p.y - (p.y - D) - L * 0.85, path = [p, at(0.045, p.y + 0.025), at(0.075, lerp(p.y, D, 0.45)), at(0.085, D - 0.02), at(0.09, lerp(D, e, 0.55)), at(0.08, e)]; tl.solid(new THREE.TorusGeometry(w * 0.48, w * 0.2, 8, 18), 'head', metal, { x: p.x, y: p.y, z: p.z, ...turn });
      if (f.kind === 'tail') swing(h, path, w); else {
        const n = path.length - 1, crv = new THREE.CatmullRomCurve3(path, false, 'centripetal'), ch = tl.chain('head', path, { stiff: 0.95, stiffEnd: 0.38, gravity: 0.38, drag: 0.36, hit: 0.045, cols: ['chest', 'hip', 'armL', 'armR'] }), sx = V(o.z, 0, -o.x), k = f.kind === 'braid' ? 3 : 2, rounds = (f.kind === 'braid' ? 9 : 5) * lerp(0.6, 1, f.len);
        for (let i = 0; i < k; i++) { const Q = []; for (let j = 0; j <= 40; j++) { const v = j / 40 * 0.95, t = (v * rounds * 0.5 + i / k) * TAU, z = lerp(1, 0.5, smooth(0.5, 1, v)) * smooth(-0.1, 0.12, v); const g = crv.getPoint(v); Q.push(f.kind === 'braid' ? g.addScaledVector(sx, Math.sin(t) * w * 0.55 * z).addScaledVector(o, Math.sin(t * 2) * w * 0.26 * z) : g.addScaledVector(sx, Math.sin(t) * w * 0.62 * z).addScaledVector(o, Math.cos(t) * w * 0.62 * z)); } tl.sheet({ P: tube(Q, (v) => { const z = lerp(1, 0.35, smooth(0.45, 1, v)); return [w * 0.54 * z, w * 0.42 * z]; }, { up: o.clone() }), nu: 8, nv: 46, closed: true, region: plain, weights: (g, u, v) => Tailor.along(ch, v * 0.95 * n), capTop: true, capEnd: true }); }
        if (f.kind === 'braid') { const g = crv.getPoint(0.94); tl.solid(new THREE.CylinderGeometry(w * 0.36, w * 0.4, 0.024, 14), () => Tailor.along(ch, 0.94 * n), metal, { x: g.x, y: g.y, z: g.z }); lock(tl, plain, [g, g.clone().add(V(0.004, -0.05, 0)), g.clone().add(V(-0.004, -0.11, 0))], w * 0.6, { up: () => o, flat: 0.7, root: 0.5, fat: 0.3, weights: () => Tailor.along(ch, n) }); }
      }
    }
  }
}

// ---- hat ----------------------------------------------------------------------------------------------------------------------------
function hatOf(K, m, d) {
  const q = d.hat, tl = K.tl, c = K.P[q.c], t = K.P[q.d], hf = K.hf, y0 = lerp(m.at.neck.y + 0.045, m.crown, q.kind === 'band' || q.kind === 'crown' ? 0.74 : 0.7), [cx, cz] = hf.c(y0), least = m.crown - y0 + 0.014, mid = V(cx, y0, cz), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.1, 0, -q.tilt * 0.3)), set = (p) => p.sub(mid).applyQuaternion(Q).add(mid);
  const rim = (a) => hf.r(y0, a) + 0.012, ring = (a, r, y, z = 0) => set(V(cx + Math.sin(a) * r, y0 + y, cz + Math.cos(a) * r + z)), felt = K.tl.region(300, 150, (p) => { p.grad([[0, light(c, 0.2)], [0.5, c], [1, shade(c, 0.2)]]); p.folds(7, shade(c, 0.36), { seed: 5, len: 0.6, wid: 0.02 }); if (q.kind !== 'beret') p.band(0.74, 0.92, t, shade(t, 0.5)); });
  /** A closed crown from [share of the rim's radius, height] pairs, top first. */
  const dome = (pts, bend = 0) => K.tl.sheet({ P: (u, v) => { const a = u * TAU + PI, s = v * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(s)), f = s - i, r = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f), w = 1 - v; return ring(a, rim(a) * r + 0.0005, y, -bend * w * w); }, nu: 34, nv: 18, closed: true, region: felt, weights: 'head', lining: shade(c, 0.45), thick: 0.006 });
  const flatBrim = (R) => K.tl.sheet({ P: (u, v) => { const a = u * TAU + PI, r = R(a); return ring(a, rim(a) + r * v, 0.004 - 0.05 * r * v + 0.012 * Math.sin(a * 2 + 1) * v * (r > 0.04 ? 1 : 0)); }, nu: 44, nv: 4, closed: true, region: tl.region(300, 60, (p) => { p.grad([[0, shade(c, 0.12)], [1, light(c, 0.12)]]); p.band(0.86, 1.1, t, shade(t, 0.5)); }), weights: 'head', lining: shade(c, 0.3), thick: 0.007 });
  const h = lerp(0.0, 0.16, q.height), B = lerp(0.025, 0.15, q.brim);
  if (q.kind === 'beret') { const k = 1.1 + 0.35 * q.brim, y = Math.max(least, 0.05 + h * 0.4); dome([[0, y + 0.006], [0.5, y], [k * 0.92, y * 0.8], [k, y * 0.46], [1.06, 0.012], [1, -0.008]], 0.02); tl.solid(new THREE.CapsuleGeometry(0.005, 0.012, 4, 8), 'head', t, (() => { const p = ring(0, 0, y + 0.014, -0.02); return { x: p.x, y: p.y, z: p.z }; })()); }
  else if (q.kind === 'brim') { const y = least + 0.01 + h; dome([[0, y - 0.012], [0.45, y], [0.8, y - 0.006], [0.95, y * 0.55], [1, 0]]); flatBrim(() => B); }
  else if (q.kind === 'cap') { const y = least + 0.004 + h * 0.4; dome([[0, y], [0.6, y * 0.95], [1.04, y * 0.55], [1.02, 0.01], [1, -0.006]]); flatBrim((a) => 0.004 + (0.03 + B * 0.5) * smooth(0.25, 0.95, Math.cos(a))); }
  else if (q.kind === 'cone') { const y = least + 0.12 + h * 1.4, pts = []; for (let i = 0; i <= 8; i++) { const s = i / 8; pts.push([Math.pow(s, 0.8), y * (1 - s) - 0.06 * q.bend * (1 - s) * (1 - s)]); } dome(pts, 0.17 * q.bend); if (q.brim > 0.1) flatBrim(() => B); }
  else { const hi = q.kind === 'band' ? 0.018 + 0.03 * q.height : 0.03 + 0.06 * q.height, n = 5 + Math.round(4 * q.brim), P = (u, v) => { const a = u * TAU + PI, tall = q.kind === 'band' ? hi : hi * (0.55 + 0.45 * wavy(u * n)); return ring(a, rim(a) + 0.004 + 0.012 * (1 - v), tall * (1 - v)); }; tl.sheet({ P, nu: q.kind === 'band' ? 40 : n * 8, nv: 3, closed: true, region: weaveFlat(K, c, t, q.kind === 'band' ? 0 : 0.34), weights: 'head', lining: shade(c, 0.3), thick: 0.006 }); if (q.kind === 'crown') for (let i = 0; i < n; i++) { const p = P(i / n, 0); tl.solid(new THREE.SphereGeometry(0.0075, 10, 8), 'head', t, { x: p.x, y: p.y + 0.004, z: p.z }); } }
}

// ---- small things ---------------------------------------------------------------------------------------------------------------------
function plate(pts, r, depth = 0.22, holes) { const s = new THREE.Shape(); pts.forEach((p, i) => (i ? (p.length === 2 ? s.lineTo(p[0] * r, p[1] * r) : s.quadraticCurveTo(p[0] * r, p[1] * r, p[2] * r, p[3] * r)) : s.moveTo(p[0] * r, p[1] * r))); if (holes) { const h = new THREE.Path(); h.absarc(0, 0, holes * r, 0, TAU, true); s.holes.push(h); } const z = depth * r, g = new THREE.ExtrudeGeometry(s, { depth: z, bevelEnabled: true, bevelSize: 0.06 * r, bevelThickness: 0.07 * r, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -z / 2); return g; }
const spokes = (n, k, off = PI / 2) => Array.from({ length: n * 2 }, (_, i) => { const a = i / n * PI + off, q = i % 2 ? k : 1; return [Math.cos(a) * q, Math.sin(a) * q]; });
const ball = (r, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, 16, 12); g.scale(sx, sy, sz); g.translate(x, y, z); return g; };
const pipe = (pts, r0, r1, n = 14) => { const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, n, 1, 8), P = g.attributes.position, q = V(0, 0, 0); for (let i = 0; i < P.count; i++) { const j = Math.floor(i / 9), o = c.getPointAt(j / n); q.fromBufferAttribute(P, i).sub(o).multiplyScalar(lerp(r0, r1, j / n)).add(o); P.setXYZ(i, q.x, q.y, q.z); } return g; };
/** A small thing of radius r facing +Z: [[geometry, colour, z]…]. */
function outline(kind, r, c, d) {
  const F = 0.16 * r, dot = (k = 0.26) => [ball(r * k, 0, 0, 0, 1, 1, 0.6), d, F];
  switch (kind) {
    case 'star': return [[plate(spokes(5, 0.48), r), c, 0], dot(0.2)]; case 'sun': return [[plate(spokes(10, 0.68), r), c, 0], dot(0.46)]; case 'snowflake': return [[plate(spokes(6, 0.24), r, 0.14), c, 0], [plate(spokes(6, 0.5, 0), r * 0.55, 0.3), d, 0]];
    case 'moon': return [[plate([[0.45, 0.89], [-1.15, 1.0, -1, 0], [-1.15, -1.0, 0.45, -0.89], [-0.55, 0, 0.45, 0.89]], r), c, 0], [ball(r * 0.17, r * 0.42, r * 0.1, 0), d, 0]];
    case 'flower': return [...Array.from({ length: 5 }, (_, i) => { const a = i / 5 * TAU + PI / 2; return [ball(r * 0.42, Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, 0, 1, 1, 0.45), c, 0]; }), [ball(r * 0.3, 0, 0, r * 0.12, 1, 1, 0.7), d, 0]];
    case 'leaf': return [[plate([[0, -1], [0.85, -0.1, 0, 1], [-0.85, -0.1, 0, -1]], r, 0.14), c, 0], [plate([[-0.045, -1.15], [0.045, -1.15], [0.02, 0.7], [-0.02, 0.7]], r, 0.24), d, 0]];
    case 'feather': return [[plate([[0, -1], [0.62, -0.5, 0.36, 0.45], [0.2, 0.9, 0, 1.15], [-0.36, 0.7, -0.34, 0.1], [-0.4, -0.5, 0, -1]], r, 0.1), c, 0], [plate([[-0.035, -1.35], [0.035, -1.35], [0.015, 0.8], [-0.015, 0.8]], r, 0.2), d, 0]];
    case 'bow': return [...[1, -1].flatMap((s) => { const g = plate([[0, -0.1], [0.4, -0.7, 0.95, -0.55], [1.12, 0, 0.95, 0.6], [0.4, 0.7, 0, 0.1]], r, 0.26), t = plate([[0, 0], [0.55, -1.15], [0.3, -1.08], [0.12, -1.25], [-0.08, 0]], r, 0.12); if (s < 0) { g.rotateY(PI); t.rotateY(PI); } return [[g, c, 0], [t, c, -F * 0.6]]; }), [ball(r * 0.24, 0, 0, 0, 1, 1.1, 0.9), d, F * 0.5]];
    case 'gear': return [[plate(Array.from({ length: 32 }, (_, i) => { const a = i / 32 * TAU, q = i % 4 < 2 ? 1 : 0.76; return [Math.cos(a) * q, Math.sin(a) * q]; }), r, 0.24, 0.34), c, 0], [new THREE.TorusGeometry(r * 0.36, r * 0.09, 8, 20), d, 0]];
    case 'bell': { const g = new THREE.LatheGeometry([[0, 0.8], [0.32, 0.72], [0.5, 0.3], [0.58, -0.3], [0.85, -0.6], [0.78, -0.66], [0, -0.6]].map(([x, y]) => new THREE.Vector2(x * r, y * r)), 20); return [[g, c, 0], [ball(r * 0.22, 0, -r * 0.72, 0), d, 0]]; }
    case 'shell': return [...Array.from({ length: 5 }, (_, i) => { const a = (i - 2) * 0.42, g = ball(r * 0.3, 0, 0, 0, 0.75, 1.9, 0.5); g.translate(0, r * 0.35, 0); g.rotateZ(-a); return [g, i % 2 ? d : c, 0]; }), [ball(r * 0.26, 0, -r * 0.3, 0, 1.5, 0.8, 0.7), c, 0]];
    case 'drop': return [[ball(r * 0.6, 0, -r * 0.25, 0, 1, 1, 0.6), c, 0], [plate([[-0.5, 0], [0, 0.5, 0, 1.1], [0, 0.5, 0.5, 0]], r, 0.3), c, 0], [ball(r * 0.16, -r * 0.2, -r * 0.1, r * 0.32), d, 0]];
    case 'crystal': { const g = new THREE.OctahedronGeometry(r * 0.62); g.scale(0.7, 1.55, 0.6); return [[g, c, 0], [new THREE.TorusGeometry(r * 0.42, r * 0.08, 8, 16).rotateX(PI / 2), d, 0]]; }
    case 'cloud': return [[-0.55, -0.1, 0.4], [0, 0.18, 0.54], [0.55, -0.05, 0.42], [0.1, -0.2, 0.42]].map(([x, y, q], i) => [ball(r * q, x * r, y * r, 0, 1, 1, 0.5), i === 3 ? d : c, 0]);
    case 'mushroom': { const g = new THREE.SphereGeometry(r * 0.75, 20, 10, 0, TAU, 0, PI / 2); g.scale(1, 0.85, 1); return [[g, c, 0], [new THREE.CylinderGeometry(r * 0.24, r * 0.32, r * 0.75, 12).translate(0, -r * 0.36, 0), d, 0], ...[[0, 0.42, 0.55], [0.42, 0.3, 0.42], [-0.42, 0.3, 0.42]].map(([x, y, z]) => [ball(r * 0.13, x * r, y * r, z * r), d, 0])]; }
    case 'key': return [[new THREE.TorusGeometry(r * 0.36, r * 0.12, 8, 20).translate(0, r * 0.6, 0), c, 0], [new THREE.CylinderGeometry(r * 0.1, r * 0.1, r * 1.3, 10).translate(0, -r * 0.4, 0), c, 0], [new THREE.BoxGeometry(r * 0.4, r * 0.16, r * 0.14).translate(r * 0.2, -r * 0.9, 0), d, 0], [new THREE.BoxGeometry(r * 0.3, r * 0.16, r * 0.14).translate(r * 0.15, -r * 0.6, 0), d, 0]];
    case 'ring': return [[new THREE.TorusGeometry(r * 0.75, r * 0.17, 10, 28), c, 0], [ball(r * 0.24, 0, r * 0.76, 0), d, F]]; case 'button': return [[new THREE.CylinderGeometry(r * 0.7, r * 0.7, r * 0.24, 22).rotateX(PI / 2), c, 0], [new THREE.TorusGeometry(r * 0.5, r * 0.09, 8, 22), d, F]];
    case 'wing': return [[plate([[0, -0.2], [0.5, -0.15, 0.75, -0.7], [1.05, -0.2, 1.3, -0.25], [1.4, 0.35, 1.75, 0.5], [1.55, 1.15, 1.6, 1.4], [0.6, 1.2, 0, 0.25]], r, 0.07), c, 0], [plate([[0.15, 0.05], [0.7, 0.75, 1.3, 1.05], [0.75, 0.4, 0.15, -0.05]], r, 0.16), d, 0]];
    case 'horn': return [[pipe([V(0, -0.2 * r, 0), V(0.1 * r, 0.6 * r, 0), V(0.5 * r, 1.2 * r, -0.1 * r), V(0.45 * r, 1.9 * r, 0)], r * 0.3, r * 0.04), c, 0], [new THREE.TorusGeometry(r * 0.27, r * 0.08, 8, 18).rotateX(PI / 2).translate(0.03 * r, 0.12 * r, 0), d, 0]];
    case 'antler': return [[pipe([V(0, -0.2 * r, 0), V(0.35 * r, 0.7 * r, 0), V(0.75 * r, 1.2 * r, 0), V(0.7 * r, 2.0 * r, 0)], r * 0.17, r * 0.05), c, 0], [pipe([V(0.3 * r, 0.6 * r, 0), V(0.1 * r, 1.0 * r, 0.1 * r), V(0.12 * r, 1.4 * r, 0.12 * r)], r * 0.12, r * 0.04, 8), c, 0], [pipe([V(0.7 * r, 1.15 * r, 0), V(1.1 * r, 1.35 * r, 0), V(1.25 * r, 1.7 * r, 0)], r * 0.12, r * 0.04, 8), c, 0], [ball(r * 0.2, 0, 0, 0), d, 0]];
    case 'ear': return [[plate([[-0.6, -0.3], [-0.65, 0.7, 0.1, 1.35], [0.75, 0.7, 0.6, -0.3]], r, 0.24), c, 0], [plate([[-0.32, -0.2], [-0.35, 0.5, 0.06, 0.95], [0.42, 0.5, 0.32, -0.2]], r, 0.2), d, F * 0.9]];
    case 'berry': return [[ball(r * 0.42, -r * 0.34, -r * 0.25, 0), c, 0], [ball(r * 0.42, r * 0.34, -r * 0.3, 0), c, 0], [ball(r * 0.36, 0, r * 0.15, r * 0.1), c, 0], [plate([[0, 0.3], [0.5, 0.5, 0.75, 1.0], [0.1, 1.0, 0, 0.3]], r, 0.1), d, 0], [plate([[0, 0.3], [-0.5, 0.45, -0.65, 0.85], [-0.1, 0.9, 0, 0.3]], r, 0.1), d, 0]];
    default: return [[new THREE.CylinderGeometry(r * 0.42, r * 0.5, r * 0.8, 8), d, 0], [new THREE.ConeGeometry(r * 0.6, r * 0.42, 8).translate(0, r * 0.6, 0), c, 0], [new THREE.CylinderGeometry(r * 0.56, r * 0.56, r * 0.14, 8).translate(0, -r * 0.45, 0), c, 0], [new THREE.TorusGeometry(r * 0.2, r * 0.06, 6, 14).translate(0, r * 0.95, 0), c, 0]];
  }
}
const HEADGEAR = /^(horn|antler|ear)$/;
function bitsOf(K, m, d) {
  const hf = K.hf, jaw = m.at.neck.y + 0.045, Y = (k) => lerp(jaw, m.crown, k), hat = d.hat && !/band|crown/.test(d.hat.kind) ? 0.03 : 0, turnTo = (n, tw, flip) => { const z = n.clone().normalize(), x = V(0, 1, 0).cross(z); if (x.lengthSq() < 1e-4) x.set(1, 0, 0); x.normalize(); const M = new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z), q = new THREE.Quaternion().setFromRotationMatrix(M).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), tw)); return flip ? q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), PI)) : q; };
  for (const b of d.bits) {
    const c = K.P[b.c], e = K.P[b.d], big = b.at === 'back' && b.shape === 'wing' ? 3.4 : /knees|throat|belt/.test(b.at) ? 0.72 : HEADGEAR.test(b.shape) ? 0.9 : 1, r = lerp(0.014, 0.05, b.size) * big, out = (p, n, bone, tw = b.turn * RAD, flip = false) => { const q = turnTo(n, tw, flip); for (const [g, col, z] of outline(b.shape, r, c, e)) K.tl.solid(g, bone, col, new THREE.Matrix4().compose(p.clone().addScaledVector(n, r * 0.12), q, V(1, 1, 1)).multiply(new THREE.Matrix4().makeTranslation(0, 0, flip ? -z : z))); };
    const row = (i) => (b.n === 1 ? 0 : i / (b.n - 1) * 2 - 1), E = (K.e || 0.02) + 0.008;
    for (let i = 0; i < b.n; i++) {
      const s = row(i), wide = lerp(0.25, 1, b.spread);
      if (b.at === 'crown') { const a = b.n === 1 ? 0 : s * lerp(0.4, 1.75, b.spread), up = HEADGEAR.test(b.shape) ? 0.93 : 0.86, p = hf.p(Y(up), a, 0.006 + hat), n = V(Math.sin(a), 0.35, Math.cos(a)); if (HEADGEAR.test(b.shape)) { const side = s || (b.n === 1 ? 0 : 1); p.set(Math.sign(side) * lerp(0.05, 0.085, b.spread), Y(0.95), -0.005); out(p, V(0, 0.05, 1), 'head', b.turn * RAD * Math.sign(side || 1), side < 0); } else out(p, n, 'head', b.turn * RAD - s * 0.25); }
      else if (/^hair_/.test(b.at)) { const w = b.at === 'hair_back' ? PI : b.at === 'hair_left' ? 1.25 : -1.25, a = w + (b.at === 'hair_back' ? s * wide * 0.8 : s * wide * 0.3), p = hf.p(Y(0.72 - (b.at === 'hair_back' ? 0.1 : Math.abs(s) * 0.12 * (s > 0 ? 1 : -1))), a, 0.014 + hat); out(p, V(Math.sin(a), 0.15, Math.cos(a)), 'head', b.turn * RAD + s * 0.3); }
      else if (b.at === 'throat' || b.at === 'chest' || b.at === 'back') { const w = b.at === 'back' ? PI : 0, y = b.at === 'throat' ? K.neck - 0.035 : lerp(K.waist, K.neck, 0.62) - (b.at === 'chest' ? 0 : -0.03), a = w + s * wide * 0.62; if (b.shape === 'wing' && b.at === 'back') { const g = i % 2 ? -1 : 1, p = K.torso.p(y, PI, E + (d.cape ? 0.05 : 0.01)); p.x += g * 0.02; p.y -= Math.floor(i / 2) * r * 0.55; out(p, V(0, 0, 1), 'chest', g * b.turn * RAD, g < 0); } else { const p = K.torso.p(y - Math.abs(s) * 0.012, a, E + (b.at === 'throat' ? 0.02 + (d.collar ? 0.02 : 0) : 0.004)); out(p, V(Math.sin(a), 0, Math.cos(a)), 'chest'); } }
      else if (/^belt/.test(b.at)) { const w = b.at === 'belt' ? 0 : b.at === 'belt_left' ? 1.2 : -1.2, a = w + s * wide * (b.at === 'belt' ? 1.1 : 0.3), p = K.torso.p(K.waist - 0.01 - (b.at === 'belt' ? 0 : r * 0.9), a, E + 0.022); out(p, V(Math.sin(a), 0, Math.cos(a)), 'hips'); }
      else for (const g of [1, -1]) { if (b.at === 'knees') { const k = K.A[g > 0 ? 'leftLowerLeg' : 'rightLowerLeg']; out(V(k.x, k.y + 0.02 - i * r * 1.6, k.z + 0.085), V(0, 0, 1), g > 0 ? 'leftLowerLeg' : 'rightLowerLeg', b.turn * RAD * g); } else { const k = K.A[g > 0 ? 'leftUpperArm' : 'rightUpperArm'], lift = 0.05 + d.sleeves.shape[1] * 0.04 + (d.cape ? 0.03 : 0); out(V(k.x + g * (0.012 + i * r * 1.1), k.y + lift, k.z + 0.012), V(g * 0.35, 0.65, 0.7), g > 0 ? 'leftUpperArm' : 'rightUpperArm', b.turn * RAD * g, false); } }
    }
  }
}

// ---- all of it ---------------------------------------------------------------------------------------------------------------------------
const hasSkirt = (m) => !!m && [...m.loose.values()].some((l) => l.includes('skirt'));
/** Under a longer coat a hero's own skirt would show through: they get a plain one in the design's colour instead. */
function settle(d, m) { return d.legs.kind === 'own' && hasSkirt(m) ? { ...d, legs: { ...d.legs, kind: 'skirt', tiers: 1 } } : d; }
export function roomForDesign(d0, m) {
  if (!d0) return []; const d = settle(d0, m), out = ['capelet', 'pin']; if (d.hair.base !== 'own') out.push('tails'); out.push('cape'); if (d.legs.kind !== 'own') out.push('skirt'); if (d.boots) out.push('cuff'); return out;
}
export function cutDesign(K, m, d0, own, piece) {
  const d = settle(d0, m), keep = new Map(); K.P = d.palette; K.falls = []; K.e = 0.02; K.once = (k, f) => { if (!keep.has(k)) keep.set(k, f()); return keep.get(k); };
  K.hf = K.tl.field(HEAD, { lo: m.at.neck.y + 0.025, hi: m.crown - 0.01, nt: 24, from: /HAIR|Face/ });
  if (d.legs.kind !== 'own') piece('legs', () => legsOf(K, d)); piece('body', () => bodyOf(K, d)); piece('sleeves', () => sleevesOf(K, d));
  if (d.boots) piece('boots', () => bootsOf(K, d)); piece('panels', () => panelsOf(K, d)); if (d.belt) piece('belt', () => beltOf(K, d)); else piece('belt', () => band(K, K.waist - 0.006, K.waist + 0.02, K.e + 0.008, shade(d.palette[d.body.cloth.c], 0.25), null));
  if (d.cape) piece('cape', () => capeOf(K, d)); if (d.collar) piece('collar', () => COLLAR[d.collar.kind](K, d.collar, d.palette[d.collar.c], d.palette[d.collar.d]));
  piece('hair', () => hairOf(K, m, d)); if (d.hat) piece('hat', () => hatOf(K, m, d)); piece('bits', () => bitsOf(K, m, d));
}
