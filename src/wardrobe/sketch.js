// =============================================================================
// Aglitica — wardrobe/sketch.js
// Lucas draws something new: asks the server's designer (server/design/door.mjs), waits for it wherever the player goes, and paints the page of
// his sketchbook meanwhile. What comes back is one packed design; it is checked again here (design.js) and is only ever numbers for our tailor.
//   live()                       is there a designer (asked at the start and when the wardrobe opens: refresh())
//   ask(hero, wish, now)         -> '' or why not, as a sentence · stop()
//   job                          { hero, wish, state, place, since } while one is being drawn, else null
//   page(canvas)                 paints the page, a little further each time
// emits 'wardrobe:drawn' { hero, wish, design } or { hero, wish, why } (a sentence)
// =============================================================================
import { emit } from '../core.js';
import { unpack } from './design.js';

let there = false, timer = 0, misses = 0;
export let job = null;
export const live = () => there;
export async function refresh() { try { const r = await fetch('/design/status', { cache: 'no-store', signal: AbortSignal.timeout(5000) }), s = r.ok ? await r.json() : null; there = !!s && s.live === true; } catch (err) { there = false; } return there; }
const WHY = {
  known: 'That belongs to somebody else\'s story, so I will not copy it. Tell me what you like about it, a colour or a shape, and I make our own.', person: 'I do not dress anybody up as a real person. Describe the clothes instead?', unsuitable: 'I do not draw that. Try another wish.',
  unclear: 'I could not find an outfit in that. Try a job, a place or a weather, like "a gardener in the rain".', busy: 'Too many wishes at once. Ask me again in a few minutes.', failed: 'I tried twice and it did not turn out. Nothing was spent.', stopped: '', gone: 'The page got lost. Nothing was spent; ask me again.',
};
export async function ask(hero, wish, now) {
  if (job) return 'I am still drawing the last one.'; const mine = job = { hero, wish, state: 'waiting', place: 0, since: performance.now(), id: '' };
  try {
    const r = await fetch('/design/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hero, wish, now: now || null }), signal: AbortSignal.timeout(10000) }), b = await r.json().catch(() => ({}));
    if (r.ok && typeof b.job === 'string') { mine.id = b.job; misses = 0; if (job === mine) timer = setTimeout(poll, 1500); return ''; }
    job = null; if (r.status === 503 && b.why === 'off') there = false; return b.why === 'day' ? 'That was enough drawing for one day. Come back tomorrow.' : b.why === 'one' ? 'I am still drawing your last wish.' : b.why === 'busy' ? WHY.busy : 'I cannot draw right now.';
  } catch (err) { if (job === mine) job = null; return 'I cannot draw right now.'; }
}
function end(more) { const { hero, wish } = job; job = null; clearTimeout(timer); emit('wardrobe:drawn', { hero, wish, ...more }); }
async function poll() {
  const mine = job; if (!mine) return; let b = null, lost = false;
  try { const r = await fetch('/design/job?id=' + encodeURIComponent(mine.id), { cache: 'no-store', signal: AbortSignal.timeout(8000) }); lost = r.status === 404; b = r.ok ? await r.json() : null; } catch (err) { b = null; }
  if (job !== mine) return; if (lost || (!b && ++misses > 20)) return end({ why: WHY.gone }); if (b) misses = 0;
  if (b && b.state === 'done') return end(unpack(b.design) ? { design: b.design } : { why: WHY.failed }); if (b && b.state === 'no') return end({ why: Object.hasOwn(WHY, b.why) ? WHY[b.why] : WHY.failed });
  if (b) { mine.state = b.state === 'waiting' ? 'waiting' : 'drawing'; mine.place = Number.isInteger(b.place) ? b.place : 0; } timer = setTimeout(poll, 2500);
}
export function stop() { if (!job) return; const id = job.id; job = null; clearTimeout(timer); if (id) fetch('/design/stop', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ job: id }) }).catch(() => {}); }

// ---- the page of the sketchbook: a figure that gets its lines one after the other, then its shading ------------------------------------------
// x from -1 to 1, y from 0 (top) to 1. Every line is given once and drawn mirrored where `m` is set.
const LINES = [
  { p: [[0, 0.07], [0.11, 0.085], [0.125, 0.15], [0.07, 0.205], [0, 0.22]], m: 1 }, { p: [[0.045, 0.215], [0.05, 0.25], [0.15, 0.27]], m: 1 }, { p: [[-0.13, 0.13], [-0.15, 0.05], [0, 0.02], [0.15, 0.05], [0.13, 0.13]] }, { p: [[-0.12, 0.12], [-0.03, 0.09], [0.05, 0.12], [0.12, 0.11]] },
  { p: [[0.15, 0.27], [0.13, 0.37], [0.115, 0.44]], m: 1 }, { p: [[0.115, 0.44], [0.19, 0.6], [0.27, 0.77]], m: 1 }, { p: [[-0.27, 0.77], [-0.12, 0.8], [0, 0.785], [0.13, 0.8], [0.27, 0.77]] }, { p: [[-0.12, 0.44], [0, 0.455], [0.12, 0.44]] }, { p: [[-0.118, 0.465], [0, 0.48], [0.118, 0.465]] },
  { p: [[0.15, 0.27], [0.24, 0.38], [0.3, 0.52]], m: 1 }, { p: [[0.135, 0.33], [0.19, 0.42], [0.225, 0.54]], m: 1 }, { p: [[0.3, 0.52], [0.265, 0.55], [0.225, 0.54]], m: 1 }, { p: [[0.05, 0.26], [0, 0.33], [-0.05, 0.26]] }, { p: [[0, 0.33], [0.01, 0.44]] }, { p: [[0.09, 0.79], [0.085, 0.94], [0.15, 0.965]], m: 1 }, { p: [[0.03, 0.79], [0.035, 0.94]], m: 1 },
  { p: [[0.035, 0.16], [0.06, 0.153], [0.08, 0.162]], m: 1 }, { p: [[-0.02, 0.193], [0, 0.198], [0.02, 0.193]] }, { p: [[0.06, 0.5], [0.09, 0.64], [0.12, 0.77]], m: 1 }, { p: [[0.015, 0.5], [0.02, 0.77]], m: 1 },
];
export function page(cv) {
  if (!job) return; const r = cv.getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1), W = Math.round(r.width * k), H = Math.round(r.height * k); if (!W || !H) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const c = cv.getContext('2d'), sec = (performance.now() - job.since) / 1000, S = H * 0.92, x0 = W / 2, y0 = H * 0.04; c.fillStyle = '#fbf3e0'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(90,110,150,.16)'; c.lineWidth = k; for (let y = H * 0.09; y < H; y += H / 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  const n = (1 - Math.exp(-sec / 22)) * (LINES.length + 0.8), X = (x) => x0 + x * S * 0.72, Y = (y) => y0 + y * S; c.lineCap = c.lineJoin = 'round'; let tip = null;
  // shading: slow hatching over the clothes, so the page keeps growing for as long as it takes
  const h = Math.max(0, sec - 9); c.save(); c.beginPath(); [[0.05, 0.26], [0.15, 0.27], [0.115, 0.44], [0.27, 0.77], [-0.27, 0.77], [-0.115, 0.44], [-0.15, 0.27], [-0.05, 0.26]].forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)))); c.clip(); c.strokeStyle = 'rgba(106,75,160,.28)'; c.lineWidth = 1.6 * k; const rows = 46, on = rows * (1 - Math.exp(-h / 45));
  for (let i = 0; i < on; i++) { const q = Math.min(1, on - i), y = Y(0.25 + i / rows * 0.58), a = X(-0.3), b = X(0.3); c.beginPath(); c.moveTo(a, y); c.lineTo(a + (b - a) * q, y - S * 0.05 * q); c.stroke(); if (q < 1) tip = [Math.max(X(-0.2), a + (b - a) * q), y - S * 0.05 * q]; } c.restore();
  LINES.forEach((l, i) => { const q = Math.max(0, Math.min(1, n - i)); if (!q) return; for (const s of l.m ? [1, -1] : [1]) for (const pass of [0, 1]) {
    c.strokeStyle = pass ? 'rgba(42,33,66,.85)' : 'rgba(42,33,66,.25)'; c.lineWidth = (pass ? 2 : 3.4) * k; c.beginPath(); const N = 22, m = l.p.length - 1; for (let j = 0; j <= N * q; j++) { const t = j / N * m, a = Math.min(m - 1, Math.floor(t)), f = t - a, e = f * f * (3 - 2 * f) * 0.35 + f * 0.65, w = Math.sin(j * 1.7 + i * 5) * 0.0022 * (pass ? 1 : -2), x = X((l.p[a][0] + (l.p[a + 1][0] - l.p[a][0]) * e + w) * s), y = Y(l.p[a][1] + (l.p[a + 1][1] - l.p[a][1]) * f + w); if (j) c.lineTo(x, y); else c.moveTo(x, y); if (q < 1 && s > 0) tip = [x, y]; } c.stroke(); } });
  if (tip) { const [x, y] = tip, L = S * 0.13; c.save(); c.translate(x, y); c.rotate(-0.7 + Math.sin(sec * 9) * 0.05); c.fillStyle = '#ffc83a'; c.fillRect(L * 0.16, -L * 0.055, L, L * 0.11); c.fillStyle = '#e8432e'; c.fillRect(L * 1.1, -L * 0.055, L * 0.12, L * 0.11); c.fillStyle = '#e6b07a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(L * 0.18, -L * 0.055); c.lineTo(L * 0.18, L * 0.055); c.fill(); c.restore(); }
}
