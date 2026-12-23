// =============================================================================
// Aglitica: earth/map.js — the map of the whole world, laid over the island map in the map screen, and the small map outside the island.
// Drawn as a piece of sewn cloth: lands you have set foot on are filled in, open lands you have only heard of are pale, and the lands
// behind the Hem Fog are chalk lines, not sewn yet. The Mend is a row of stitches. Everything is painted here from earth/shape.js.
//   mount(body, close)  from ui.js when the map screen is built       mini(ctx, S, ppm, yaw)  from updateMinimap
// =============================================================================
import { G, emit, heightAt } from '../core.js';
import { LANDS, PLACES, WORLD_BOX as W, OPEN, MEND } from './lands.js';
import { landAt, stitch, isOpen, landId } from './shape.js';
import { lookOf } from './looks.js';
import { PLOTS, boxesOf } from './plots.js';
import { GATES, travel, gateAt } from './gates.js';

const INK = '#2a2440', SEA = [126, 200, 214], DEEP = [120, 194, 211], LINEN = [226, 216, 226], CHALK = [250, 246, 250];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const known = (id) => !!G.world.areas['land_' + id], found = (p) => !!G.world.areas[p.id];
const O = OPEN.reduce((o, b) => ({ x0: Math.min(o.x0, b.x0), z0: Math.min(o.z0, b.z0), x1: Math.max(o.x1, b.x1), z1: Math.max(o.z1, b.z1) }));

// ---- the cloth: two pictures painted a little each frame ------------------------------------------------------------------------------
function sheet(box, m) {
  const c = document.createElement('canvas'); c.width = Math.ceil((box.x1 - box.x0) / m); c.height = Math.ceil((box.z1 - box.z0) / m);
  const g = c.getContext('2d'); return { box, m, c, g, img: g.createImageData(c.width, 1), row: 0, sig: '' };
}
let wide = null, near = null, isle = null;
function islePixels() {
  const src = G.sys.world && G.sys.world.getMapCanvas ? G.sys.world.getMapCanvas() : null; if (!src || !src.width) return null;
  const c = document.createElement('canvas'); c.width = c.height = 300; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, 300, 300); return g.getImageData(0, 0, 300, 300).data;
}
function pixel(x, z, m, out) {
  const open = isOpen(x, z); let c = open ? ((Math.floor(x / 90) + Math.floor(z / 90)) & 1 ? SEA : DEEP) : LINEN, k = 1;
  if (Math.abs(x) < 598 && Math.abs(z) < 598) {
    const h = heightAt(x, z); if (h > 0 && isle) { const i = (Math.min(299, (z + 600) / 4 | 0) * 300 + Math.min(299, (x + 600) / 4 | 0)) * 4; c = [isle[i], isle[i + 1], isle[i + 2]]; } else if (h > -1.2) k = 1.1;
  } else {
    const L = landAt(x, z), land = LANDS[L.id];
    if (land && L.d > 0) {
      if (!land.open || !open) c = L.d < m * 1.1 && ((x + z) / 70 & 1) ? CHALK : [236, 228, 236];
      else { const q = lookOf(L.id), on = known(L.id), a = rgb(q.ground[0]), b = rgb(q.leaf[0]), t = L.d > 46 ? 0.45 : 0; c = a.map((v, i) => v + (b[i] - v) * t); if (!on) c = c.map((v, i) => v * 0.4 + LINEN[i] * 0.6); if (L.d < m) c = rgb(INK).map((v, i) => (v + c[i]) / 2); }
    } else if (land && open && L.d > -26) k = 1.1;
  }
  k *= ((x / m | 0) + (z / m | 0)) & 1 ? 1 : 0.985;                              // the weave
  out[0] = c[0] * k; out[1] = c[1] * k; out[2] = c[2] * k;
}
const _p = [0, 0, 0];
/** Paint for at most ms. True when something changed. */
function paint(s, ms) {
  const t = performance.now(), sig = Object.keys(LANDS).filter(known).join(); if (sig !== s.sig) { s.sig = sig; s.row = 0; }
  if (s.row >= s.c.height) return false; isle ||= islePixels();
  while (s.row < s.c.height && performance.now() - t < ms) {
    const d = s.img.data, z = s.box.z0 + (s.row + 0.5) * s.m;
    for (let i = 0; i < s.c.width; i++) { pixel(s.box.x0 + (i + 0.5) * s.m, z, s.m, _p); d[i * 4] = _p[0]; d[i * 4 + 1] = _p[1]; d[i * 4 + 2] = _p[2]; d[i * 4 + 3] = 255; }
    s.g.putImageData(s.img, 0, s.row++);
  }
  return true;
}

// ---- the view -------------------------------------------------------------------------------------------------------------------------
const CSS = `.earth-map{position:absolute;inset:0;z-index:6;border-radius:inherit;overflow:hidden;background:#e2d8e2;touch-action:none;cursor:grab}.earth-map[hidden]{display:none}.earth-map canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.earth-tabs{position:absolute;left:50%;top:.7em;transform:translateX(-50%);z-index:7;display:flex;gap:.4em}.earth-map~.earth-tabs .btn.on{background:var(--gold);box-shadow:0 0 0 2px var(--ink)}
.earth-go{position:absolute;left:50%;top:3.5em;transform:translateX(-50%);z-index:7;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:.4em;width:max-content;max-width:calc(100% - 1.5em);padding:.4em .6em;border-radius:1.4em;background:var(--paper);box-shadow:0 0 0 2px var(--ink);color:var(--ink);font-weight:600}
.earth-card{position:absolute;left:.8em;bottom:.8em;z-index:6;max-width:min(20em,calc(100% - 5em));padding:.7em .9em;border-radius:.9em;background:var(--paper);box-shadow:0 0 0 2px var(--ink);color:var(--ink)}.earth-card[hidden]{display:none}.earth-card b{display:block;font:600 1.1em var(--f-display)}.earth-card p{margin:.3em 0 .5em}
.earth-zoom{position:absolute;right:.7em;bottom:.7em;z-index:6;display:flex;flex-direction:column;gap:.45em}.earth-zoom .btn{width:2.3em;height:2.3em;padding:0!important}`;
const V = { x: 0, z: 0, s: 0.1, sel: null };
const mark = (g, x, y, kind, on) => {
  g.lineWidth = 2; g.strokeStyle = INK; g.fillStyle = on ? (kind === 'town' ? '#ffc83a' : kind === 'wild' ? '#ff8a6b' : '#b9a6ff') : '#d9d2e2'; g.beginPath();
  if (kind === 'town') { g.moveTo(x - 7, y + 6); g.lineTo(x - 7, y - 1); g.lineTo(x, y - 8); g.lineTo(x + 7, y - 1); g.lineTo(x + 7, y + 6); g.closePath(); } else if (kind === 'wild') g.arc(x, y, 6, 0, 7); else { g.moveTo(x, y - 8); g.lineTo(x + 7, y); g.lineTo(x, y + 8); g.lineTo(x - 7, y); g.closePath(); }
  g.fill(); g.stroke();
};
function label(g, text, x, y, size, col = INK) { g.font = '600 ' + size + 'px ' + (getComputedStyle(document.documentElement).getPropertyValue('--f-display') || 'sans-serif'); g.textAlign = 'center'; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,250,240,.92)'; g.strokeText(text, x, y); g.fillStyle = col; g.fillText(text, x, y); }
const CENTRE = { honeystone: [1720, -420], rainmantle: [-1790, 120] };
for (const p of PLOTS) CENTRE[p.id] = [p.x + (p.u0 + p.u1) / 2, p.z + p.v1 + 40];

let wanted = false;
/** The map screen, straight on the whole world: what a Threadgate opens. */
export function openWorld() { wanted = true; emit('menu:open', { menu: 'map' }); }
export function mount(body, close) {
  const host = body.querySelector('.map-view'); if (!host) return;
  if (!document.getElementById('earth-map-css')) { const st = document.createElement('style'); st.id = 'earth-map-css'; st.textContent = CSS; document.head.append(st); }
  wide ||= sheet(W, 18); near ||= sheet(O, 7);
  const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; };
  const view = el('div', 'earth-map'), cv = document.createElement('canvas'), tabs = el('div', 'earth-tabs'), zoom = el('div', 'earth-zoom'), card = el('div', 'earth-card'); card.hidden = true;
  const bIsle = el('button', 'btn sm', 'Lumenreach'), bWorld = el('button', 'btn sm', 'Whole world'), bIn = el('button', 'btn sm', '+'), bOut = el('button', 'btn sm', '−'); bIn.title = 'Zoom in'; bOut.title = 'Zoom out';
  tabs.append(bIsle, bWorld); zoom.append(bIn, bOut); view.append(cv, zoom, card); host.append(view, tabs);
  const strip = el('div', 'earth-go'), at = gateAt(G.player.pos), leave = (q) => { if (travel(q) === 'go') close(); }, goBtn = (q, text) => { const b = el('button', 'btn sm gold', text); b.onclick = () => leave(q); return b; };
  strip.append(el('span', '', 'Travel to')); for (const q of GATES) if (q !== at) { const b = goBtn(q, q.name); b.title = q.land === 'lumenreach' ? 'Lumenreach' : LANDS[q.land].name; strip.append(b); } host.append(strip); strip.addEventListener('pointerdown', (e) => e.stopPropagation());
  const p = G.player.pos, out = Math.max(Math.abs(p.x), Math.abs(p.z)) > 600, g = cv.getContext('2d'), ptrs = new Map(); let w = 1, h = 1, moved = 0, pinch = 0, last = 0;
  const show = (on) => { view.hidden = !on; bIsle.classList.toggle('on', !on); bWorld.classList.toggle('on', on); if (on) { size(); requestAnimationFrame(frame); } };
  const fit = () => Math.min(w / (W.x1 - W.x0), h / (W.z1 - W.z0));
  const hold = () => { V.s = Math.min(0.6, Math.max(fit(), V.s)); V.x = Math.min(W.x1, Math.max(W.x0, V.x)); V.z = Math.min(W.z1, Math.max(W.z0, V.z)); };
  function size() { const r = view.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); w = r.width || 1; h = r.height || 1; if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); } g.setTransform(k, 0, 0, k, 0, 0); hold(); }
  const sx = (x) => w / 2 + (x - V.x) * V.s, sz = (z) => h / 2 + (z - V.z) * V.s;
  const zoomAt = (px, py, k) => { const x = V.x + (px - w / 2) / V.s, z = V.z + (py - h / 2) / V.s; V.s *= k; hold(); V.x = x - (px - w / 2) / V.s; V.z = z - (py - h / 2) / V.s; hold(); };
  function draw() {
    size(); g.fillStyle = '#e2d8e2'; g.fillRect(0, 0, w, h); g.imageSmoothingEnabled = true;
    for (const s of [wide, near]) if (s.row) g.drawImage(s.c, 0, 0, s.c.width, s.row, sx(s.box.x0), sz(s.box.z0), s.c.width * s.m * V.s, s.row * s.m * V.s);
    // the hem: running stitches round the sea that is open
    g.setLineDash([9, 7]); g.lineWidth = 2.5; g.strokeStyle = '#8f7fb8'; g.beginPath(); const [a, b] = OPEN, pts = [[a.x0, a.z0], [a.x1, a.z0], [a.x1, b.z0], [b.x1, b.z0], [b.x1, b.z1], [a.x0, a.z1]]; pts.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](sx(x), sz(z))); g.closePath(); g.stroke(); g.setLineDash([]);
    for (const b of PLOTS.flatMap(boxesOf)) { g.setLineDash([9, 7]); g.lineWidth = 2.5; g.strokeStyle = '#8f7fb8'; g.strokeRect(sx(b.x0), sz(b.z0), (b.x1 - b.x0) * V.s, (b.z1 - b.z0) * V.s); g.setLineDash([]); }
    // the Mend, from ice to ice
    g.lineCap = 'round'; const skip = Math.max(1, Math.round(9 / (MEND.step * V.s)));
    for (let i = Math.ceil(W.z0 / MEND.step / skip) * skip; i * MEND.step < W.z1; i += skip) { const s = stitch(i), k = Math.max(1, 5 / (MEND.half * V.s)), X = sx(s.x), Z = sz(s.z), dx = (s.bx - s.ax) / 2 * V.s * k, dz = (s.bz - s.az) / 2 * V.s * k; for (const [lw, col] of [[5, INK], [2.6, '#f3f1ff']]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); g.moveTo(X - dx, Z - dz); g.lineTo(X + dx, Z + dz); g.stroke(); } }
    const big = V.s > 0.11; label(g, 'Lumenreach', sx(0), sz(big ? 560 : 0) + (big ? 0 : 22), 14);
    for (const id in CENTRE) label(g, known(id) ? LANDS[id].name : 'A far shore', sx(CENTRE[id][0]), sz(CENTRE[id][1]), 15, known(id) ? INK : '#7a7090');
    for (const q of PLACES) if (found(q)) { mark(g, sx(q.x), sz(q.z), q.kind, true); if (big) label(g, q.name, sx(q.x), sz(q.z) + (q.kind === 'mark' ? -13 : 22), 12); }
    for (const q of GATES) if (q !== GATES[0] && !PLACES.some((v) => found(v) && Math.hypot(v.x - q.x, v.z - q.z) < 90)) { mark(g, sx(q.x), sz(q.z), 'mark', true); label(g, 'Threadgate', sx(q.x), sz(q.z) + 22, 12); }
    label(g, 'The Hem Fog', sx(3900), sz(-1300), 13, '#8f7fb8');
    const net = G.sys.net; if (net && net.live && net.heroes && net.heroes.all) for (const f of net.heroes.all()) if ((f.seen || f.far) && !f.hidden && f.pos) { g.beginPath(); g.arc(sx(f.pos.x), sz(f.pos.z), 5, 0, 7); g.fillStyle = f.color || '#3fd0c0'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); if (big) label(g, f.name || '', sx(f.pos.x), sz(f.pos.z) - 10, 11); }
    g.save(); g.translate(sx(p.x), sz(p.z)); g.rotate(Math.PI - G.player.yaw); g.beginPath(); g.moveTo(0, -10); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath(); g.fillStyle = '#fff8ea'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.restore();
  }
  function frame(t) { if (!view.isConnected || view.hidden) return; const busy = paint(near, 7) || paint(wide, 7); if (busy || t - last > 60) { last = t; draw(); } requestAnimationFrame(frame); }
  function pick(px, py) {
    let best = null, bd = 24; for (const q of PLACES) if (found(q)) { const d = Math.hypot(sx(q.x) - px, sz(q.z) - py); if (d < bd) { bd = d; best = q; } }
    card.replaceChildren(); card.hidden = false; const say = (name, text) => { const b = document.createElement('b'), t = document.createElement('p'); b.textContent = name; t.textContent = text; card.append(b, t); };
    if (best) { say(best.name, best.subtitle); const go = el('button', 'btn sm gold', 'Go there'); go.onclick = () => { if (G.sys.travel && G.sys.travel.pick('at:' + best.x + ',' + (best.id === 'e_mend' ? best.z : best.z + 6)) === 'go') close(); }; if (best.id !== 'e_mend') card.append(go); return; }
    const x = V.x + (px - w / 2) / V.s, z = V.z + (py - h / 2) / V.s;
    if (Math.abs(x) < 600 && Math.abs(z) < 600) { say('Lumenreach', 'The small green island in the middle of the sea.'); const go = el('button', 'btn sm', 'Open the island map'); go.onclick = () => show(false); card.append(go); return; }
    const L = landAt(x, z), land = L.d > 0 ? LANDS[L.id] : null;
    if (!isOpen(x, z)) say('The Hem Fog', land ? 'Chalk lines on bare cloth. That land is not sewn on yet.' : 'White from the water to the sky. Every bow comes back out the way it went in.');
    else if (land) { const q = GATES.find((v) => v.land === L.id); say(known(L.id) ? land.name : 'A far shore', known(L.id) ? land.line : 'You have not set foot there yet. A Threadgate stands on it.'); if (q) card.append(goBtn(q, 'Travel')); } else card.hidden = true;
  }
  view.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (e.target !== cv) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]); try { view.setPointerCapture(e.pointerId); } catch { /* already up */ } if (ptrs.size === 1) moved = 0; pinch = 0; });
  view.addEventListener('pointermove', (e) => {
    const q = ptrs.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; q[0] = e.clientX; q[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (ptrs.size === 1) { if (moved > 8) { V.x -= dx / V.s; V.z -= dy / V.s; hold(); } } else { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = view.getBoundingClientRect(); if (pinch) zoomAt((a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top, d / pinch); pinch = d; moved = 99; }
  });
  const up = (e) => { if (!ptrs.delete(e.pointerId)) return; pinch = 0; if (e.type === 'pointerup' && moved <= 8 && !ptrs.size) { const r = view.getBoundingClientRect(); pick(e.clientX - r.left, e.clientY - r.top); } };
  view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  for (const n of ['click', 'dblclick']) view.addEventListener(n, (e) => e.stopPropagation());
  view.addEventListener('wheel', (e) => { e.preventDefault(); e.stopPropagation(); const r = view.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, e.deltaY < 0 ? 1.18 : 1 / 1.18); }, { passive: false });
  bIn.onclick = () => zoomAt(w / 2, h / 2, 1.4); bOut.onclick = () => zoomAt(w / 2, h / 2, 1 / 1.4); bIsle.onclick = () => show(false); bWorld.onclick = () => show(true);
  size(); V.x = p.x; V.z = p.z; V.s = out ? 0.2 : Math.max(fit(), w / 4700); if (!out) V.x = -80; show(out || wanted); wanted = false;
}

// ---- the small map ---------------------------------------------------------------------------------------------------------------------
const M = { c: null, g: null, img: null, x: 1e9, z: 0, n: 96, m: 3 };
export function mini(ctx, S, ppm, yaw) {
  const p = G.player.pos; if (Math.max(Math.abs(p.x), Math.abs(p.z)) < 520) return;
  if (!M.c) { M.c = document.createElement('canvas'); M.c.width = M.c.height = M.n; M.g = M.c.getContext('2d'); M.img = M.g.createImageData(M.n, M.n); }
  const half = M.n * M.m / 2;
  if (Math.hypot(p.x - M.x, p.z - M.z) > 34) {
    M.x = Math.round(p.x / 6) * 6; M.z = Math.round(p.z / 6) * 6; const d = M.img.data;
    for (let j = 0, k = 0; j < M.n; j++) for (let i = 0; i < M.n; i++, k += 4) {
      const x = M.x - half + (i + 0.5) * M.m, z = M.z - half + (j + 0.5) * M.m, home = Math.abs(x) < 600 && Math.abs(z) < 600; if (home) { d[k + 3] = 0; continue; }     // the island's own picture shows through
      const h = heightAt(x, z); let c = isOpen(x, z) ? (h > -1.2 ? [150, 214, 222] : SEA) : LINEN;
      if (h > 0) { const id = landId(x, z), q = lookOf(id); if (!cols[id]) cols[id] = [rgb(q.sand[0]), rgb(q.ground[0]), rgb(q.cliff[0])]; c = cols[id][h < 1.6 ? 0 : heightAt(x + 3, z) - h > 3 || h - heightAt(x + 3, z) > 3 ? 2 : 1]; const s = 1 + Math.max(-0.14, Math.min(0.14, (h - heightAt(x + 3, z + 3)) * 0.05)); c = [c[0] * s, c[1] * s, c[2] * s]; }
      d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
    }
    M.g.putImageData(M.img, 0, 0);
  }
  ctx.save(); ctx.translate(S / 2, S / 2); ctx.rotate(yaw + Math.PI); ctx.scale(ppm, ppm); ctx.drawImage(M.c, M.x - half - p.x, M.z - half - p.z, half * 2, half * 2); ctx.restore();
}
const cols = {};
