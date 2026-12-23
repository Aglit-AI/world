// The village window: what is being built and what it still needs, what stands and who helped, what could come next, and for the founder who may
// change things. Without a village it lists all of them and founds a new one. All names go in as text, never as markup.
import { G, itemCount, on } from '../core.js';
import { ITEMS } from '../data.js';
import { sourceOf } from '../gearsource.js';
import { dress, el, button, shield } from '../creator/look.js';
import { FOUND, KINDS, MAY, PROJECTS, TOTAL, VIL, done, mendCost, missing, share } from './rules.js';
import * as place from './place.js';

const CSS = `
#vil-panel{right:0;top:0;bottom:0;width:min(392px,100vw);z-index:44;display:flex;flex-direction:column;padding-top:max(8px,env(safe-area-inset-top))}
#vil-panel header{display:flex;align-items:center;gap:8px;padding:0 8px 0 16px}#vil-panel h2{font:700 25px/1.15 var(--f-display,Philosopher),serif;margin:0;flex:1;min-width:0;overflow-wrap:anywhere}
#vil-panel .sub{padding:0 16px 10px;opacity:.85;border-bottom:1px solid rgba(255,226,160,.22)}
#vil-panel .body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:0 16px max(20px,env(safe-area-inset-bottom));scrollbar-width:thin;scrollbar-color:rgba(255,226,160,.4) transparent}
#vil-panel h3{font:700 16px/1.2 var(--f-display,Philosopher),serif;color:#ffe2a0;margin:18px 0 2px}
#vil-panel section{padding:10px 0;border-bottom:1px solid rgba(255,226,160,.16)}#vil-panel section.on{border-left:3px solid #ffc83a;margin-left:-16px;padding-left:13px}
#vil-panel b{font-weight:700;font-size:18px}#vil-panel p{margin:2px 0;font-size:15px;opacity:.86}
#vil-panel .top{display:flex;align-items:center;gap:8px}#vil-panel .top>span{flex:1;min-width:0}
#vil-panel .bar{height:4px;background:rgba(255,226,160,.18);margin:8px 0}#vil-panel .bar i{display:block;height:100%;background:#ffc83a}
#vil-panel .need{display:grid;grid-template-columns:1fr auto auto;gap:0 10px;align-items:center;min-height:44px}#vil-panel .need small{display:block;font-size:13px;opacity:.72}#vil-panel .need em{font-style:normal;font-variant-numeric:tabular-nums}
#vil-panel button{border:1px solid rgba(255,226,160,.4);text-align:center;min-width:68px}#vil-panel button.plain{border:0;min-width:44px}#vil-panel button[disabled]{opacity:.4;cursor:default}#vil-panel button.gold{background:#ffc83a;color:#241f3d;font-weight:700;border-color:#ffc83a}#vil-panel button[aria-pressed=true]{background:rgba(255,200,58,.25);border-color:#ffc83a}
#vil-panel .row{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}#vil-panel input{flex:1;min-width:0;height:44px;background:rgba(255,248,234,.08);border:0;border-bottom:1px solid rgba(255,226,160,.6);color:#fff8ea;font:600 18px var(--f-body);padding:0 10px}
#vil-panel .hurt{color:#ffb3a6}
#vil-place button{border:1px solid rgba(255,226,160,.4)}#vil-place kbd{margin-left:9px;padding:1px 6px;border:1px solid rgba(255,226,160,.5);font:700 13px/1.3 var(--f-body)}
@media (max-width:760px){#vil-panel{top:auto;left:0;width:100%;height:min(66vh,600px);border-left:0;border-top:1px solid rgba(255,226,160,.35)}}`;
let root = null, head = null, sub = null, body = null, api = null, at = null, focus = 0, page = 'all', spot = null, sure = false, due = false;

export function init(c, a) {
  api = a; dress(); const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  root = el('div', 'ow ow-panel'); root.id = 'vil-panel'; root.hidden = true; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Village');
  const top = el('header'); head = el('h2'); const x = button('', close, { cls: 'plain', ic: 'close', title: 'Close' }); top.append(head, x); sub = el('div', 'sub'); body = el('div', 'body'); root.append(top, sub, body); shield(root); root.addEventListener('keydown', (e) => { if (e.key !== 'Escape') e.stopPropagation(); }); document.body.append(root);
  window.addEventListener('keydown', (e) => { if (isOpen() && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);
  on('mode:changed', () => { if (G.mode !== 'play') close(); }); on('hit', (ev) => { if (isOpen() && ev && ev.target === 'hero' && ev.amount > 0) close(); });
}
export const isOpen = () => !!root && !root.hidden;
export function close() { if (!isOpen()) return; if (root.contains(document.activeElement)) document.activeElement.blur(); root.hidden = true; G.uiHold = false; }
function show() { place.stop(); if (G.mode !== 'play') return false; root.hidden = false; G.uiHold = true; if (G.sys.input) G.sys.input.exitPointerLock(); sure = false; body.scrollTop = 0; draw(); return true; }
/** A village, with project n on top, or the list of all when id is missing. */
export function open(id, n = 0) { page = id && api.get(id) ? 'one' : 'all'; at = page === 'one' ? id : null; focus = n; return show(); }
/** The land is chosen: now its name. */
export function nameNew(x, z) { page = 'name'; spot = { x, z }; show(); const i = body.querySelector('input'); if (i) i.focus(); }
/** Something changed. Typing is never interrupted. */
export function refresh() { if (isOpen()) due = true; }
export function update() { if (!due || !isOpen()) return; const a = document.activeElement; if (a && a.tagName === 'INPUT' && body.contains(a) && a.value !== a.defaultValue) return; due = false; const y = body.scrollTop; draw(); body.scrollTop = y; }

const helpers = (b) => { const l = b.by.map(([n]) => n).filter(Boolean), more = b.by.length - l.length; return l.length ? 'Helped: ' + l.join(', ') + (more ? ' and others' : '') : ''; };
const words = (need) => need.map(([id, n]) => n + ' ' + ITEMS[id].name).join(', ');
const off = (b, v) => { b.disabled = v; return b; };
function field(value, label, press) { const f = el('div', 'row'), i = el('input'); i.type = 'text'; i.maxLength = VIL.NAME[1]; i.value = i.defaultValue = value; i.setAttribute('aria-label', 'Village name'); i.placeholder = 'Village name'; i.autocomplete = 'off'; const go = () => { const t = i.value.trim(); if (t) press(t); }; i.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); }); f.append(i, button(label, go, { cls: 'gold' })); return f; }

function draw() {
  body.replaceChildren(); const v = at ? api.get(at) : null; if (page === 'one' && !v) page = 'all';
  if (page === 'name') { head.textContent = 'Name your village'; sub.textContent = 'Everybody will see it.'; body.append(field('', 'Plant the banner', (n) => { close(); api.ask({ a: 'found', ...spot, n }); }), el('p', '', 'Takes ' + words(FOUND) + '.')); return; }
  if (page === 'all') drawAll(); else drawOne(v);
}
function drawAll() {
  const l = api.all(), why = api.closed(), own = l.find((v) => v.me); head.textContent = 'Villages'; sub.textContent = why || (l.length ? l.length + (l.length > 1 ? ' villages' : ' village') + ' in this world' : 'Nobody has founded one yet.'); if (why) return;
  if (!own) { const s = el('section'), t = el('div', 'top'), a = el('span'); a.append(el('b', '', 'Found a village')); a.append(el('p', '', 'A banner takes ' + words(FOUND) + '.')); t.append(a, off(button('Choose a place', () => api.found(), { cls: 'gold' }), !api.canFound())); s.append(t, el('p', '', 'Any free land, away from Dwampville, monster camps and other villages.')); body.append(s); }
  const p = G.player.pos; for (const v of l.map((q) => [Math.hypot(q.x - p.x, q.z - p.z), q]).sort((a, b) => (b[1].me - a[1].me) || a[0] - b[0]).map((q) => q[1])) { const s = el('section'), t = el('div', 'top'), a = el('span'); a.append(el('b', '', v.n), el('p', '', (v.me ? 'Yours' : v.by ? 'Founded by ' + v.by : 'Open to everyone') + ' · ' + done(v).length + ' of ' + TOTAL + ' finished')); t.append(a, button('Look', () => open(v.i)), button('Go', () => api.visit(v))); s.append(t); body.append(s); }
}
function drawOne(v) {
  head.textContent = v.n; sub.textContent = (v.me ? 'You founded this village' : v.by ? 'Founded by ' + v.by : 'Open to everyone') + ' · ' + done(v).length + ' of ' + TOTAL + ' finished';
  const near = Math.hypot(G.player.pos.x - v.x, G.player.pos.z - v.z) <= VIL.HELP, by = (b) => !PROJECTS[b.k].auto && Math.hypot(G.player.pos.x - b.x, G.player.pos.z - b.z) <= VIL.HELP, todo = v.b.filter((b) => !b.done).sort((a, b) => (b.n === focus) - (a.n === focus)), stand = done(v);
  if (!near && !todo.some(by)) body.append(el('p', '', 'Come to the village to help.'), button('Go there', () => api.visit(v)));
  if (todo.length) body.append(el('h3', '', 'Being built'));
  for (const b of todo) {
    const p = PROJECTS[b.k], s = el('section', b.n === focus ? 'on' : ''), t = el('div', 'top'), a = el('span'); a.append(el('b', '', p.name), el('p', '', p.use)); t.append(a);
    if (v.me || (v.ok && !b.by.length)) t.append(button('Remove', () => api.ask({ a: 'drop', i: v.i, n: b.n }), { cls: 'plain', title: 'Remove this project' })); s.append(t);
    const bar = el('div', 'bar'), fill = el('i'); fill.style.width = Math.round(share(b) * 100) + '%'; bar.append(fill); s.append(bar);
    for (const [id, left] of missing(b)) { const have = itemCount(id), n = p.need.find((q) => q[0] === id)[1], r = el('div', 'need'), w = el('span', '', ITEMS[id].name); w.append(el('small', '', have ? 'You have ' + have : sourceOf(id) || 'You have none')); r.append(w, el('em', '', n - left + ' / ' + n), off(button('Give', () => api.give(v, b, id, left)), !have || !(near || by(b)))); s.append(r); }
    const h = helpers(b); if (h) s.append(el('p', '', h)); body.append(s);
  }
  const next = KINDS.filter((k) => v.b.filter((b) => b.k === k).length < PROJECTS[k].max);
  if (v.ok && next.length) {
    body.append(el('h3', '', 'Build next')); const full = todo.length >= VIL.OPEN; if (full) body.append(el('p', '', 'Finish a project first: ' + VIL.OPEN + ' wait for materials.'));
    for (const k of next) { const p = PROJECTS[k], s = el('section'), t = el('div', 'top'), a = el('span'); a.append(el('b', '', p.name), el('p', '', p.use), el('p', '', words(p.need))); t.append(a, off(button(p.auto ? 'Start' : 'Place', () => api.build(v, k)), full || !(near || (p.shore && Math.hypot(G.player.pos.x - v.x, G.player.pos.z - v.z) <= VIL.SHORE + 10)))); s.append(t); body.append(s); }
  } else if (next.length) body.append(el('p', '', 'The founder decides what is built next. Everyone may give materials.'));
  if (stand.length) body.append(el('h3', '', 'Finished'));
  for (const b of stand) { const p = PROJECTS[b.k], s = el('section'), t = el('div', 'top'), a = el('span'); a.append(el('b', '', p.name), el('p', b.hurt ? 'hurt' : '', b.hurt ? 'Damaged. Mending takes ' + words([mendCost(b.k)]) + '.' : p.use)); const h = helpers(b); if (h) a.append(el('p', '', h)); t.append(a); if (b.hurt) t.append(off(button('Mend', () => api.mend(v, b)), !(near || by(b)))); if (v.me) t.append(button(sure === b.n ? 'Really?' : 'Remove', () => { if (sure !== b.n) { sure = b.n; due = true; return; } sure = false; api.ask({ a: 'drop', i: v.i, n: b.n }); }, { cls: 'plain' })); s.append(t); body.append(s); }
  if (v.me) drawFounder(v);
}
function drawFounder(v) {
  body.append(el('h3', '', 'Who may build here')); const r = el('div', 'row'); for (const k in MAY) { const b = button(MAY[k], () => api.ask({ a: 'rule', i: v.i, v: k })); b.setAttribute('aria-pressed', String(v.may === k)); r.append(b); } body.append(r);
  if (v.may === 'chosen') {
    const l = v.trust || []; l.forEach((n, j) => { const s = el('div', 'top'); s.append(el('span', '', n), button('Remove', () => api.ask({ a: 'trust', i: v.i, j }), { cls: 'plain' })); body.append(s); });
    const n = G.sys.net, others = n && n.live ? [...n.heroes.all()].filter((f) => !f.idle && !l.includes(f.name)) : []; if (l.length < VIL.CHOSEN && others.length) { const q = el('div', 'row'); for (const f of others.slice(0, 12)) q.append(button('Add ' + f.name, () => api.ask({ a: 'trust', i: v.i, p: f.slot }))); body.append(q); } else if (!l.length) body.append(el('p', '', 'People who play here now appear here, to be chosen.'));
  }
  body.append(el('h3', '', 'Name'), field(v.n, 'Rename', (t) => { if (t !== v.n) api.ask({ a: 'name', i: v.i, n: t }); }));
  body.append(el('h3', '', 'Step down'), el('p', '', 'What others helped to build stays and passes to somebody you chose, or to everyone.'), button(sure === 'leave' ? 'Yes, step down' : 'Step down', () => { if (sure !== 'leave') { sure = 'leave'; due = true; return; } sure = false; api.ask({ a: 'leave', i: v.i }); }));
}
