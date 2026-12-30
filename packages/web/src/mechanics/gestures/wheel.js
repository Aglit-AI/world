// =============================================================================
// gestures/wheel.js - one wheel for every gesture and for the things a player may take out. It is the second page of V (quick.js).
//   mouse: point and click · keys: 1 to 9 and 0 choose, Q and E turn the page, Esc closes · touch: tap
// It writes straight on the picture. It also shows the small question when another player offers a gesture for two.
// =============================================================================
import { G } from '../../core.js';
import { MOVES } from './moves.js';
import { first } from './first.js';

export const PAGES = [
  ['Gestures', ['wave', 'bow', 'laugh', 'cheer', 'point', 'clap', 'think', 'shiver']],
  ['Rest and dance', ['sit', 'knees', 'kneel', 'sleep', 'lampdance', 'kettlehop']],
  ['Together', ['highfive', 'hug', 'toast']],
  ['Take out', ['lantern', 'umbrella', 'cloak', 'map', 'letter', 'write', 'eat', 'bowl', 'sip', 'bell']],
  ['Play and work', ['loopharp', 'breezebox', 'water', 'sweep', 'stir', 'saw', 'hammer', 'dig']],
];
const CSS = `
#gwheel{position:fixed;inset:0;z-index:58;display:none;font-family:var(--f-body);color:#f4ecd8;touch-action:none;background:radial-gradient(circle at 50% 50%,rgba(14,11,26,.74) 0,rgba(14,11,26,.5) min(34vmin,250px),rgba(14,11,26,0) min(62vmin,460px))}
#gwheel.on{display:block}
#gwheel .r{position:absolute;left:50%;top:50%;width:0;height:0}
#gwheel button{font:600 clamp(15px,2.3vmin,20px)/1.15 var(--f-body);color:inherit;background:none;border:0;cursor:pointer;text-shadow:0 1px 3px #0e0b1a,0 0 9px #0e0b1a}
#gwheel .i{position:absolute;width:132px;min-height:48px;margin:-24px 0 0 -66px;padding:4px 6px}
#gwheel .i b{display:block;font:700 .72em/1 var(--f-display);color:#ffc83a;opacity:.85;margin-bottom:3px}
#gwheel .i.at,#gwheel .i:focus-visible{color:#ffd96a;outline:0}#gwheel .i.at::after{content:'';position:absolute;left:28px;right:28px;bottom:2px;height:2px;background:#ffc83a}
#gwheel .c{position:absolute;width:190px;left:-95px;top:-38px;text-align:center}
#gwheel .c strong{display:block;font:700 clamp(19px,3vmin,27px)/1.1 var(--f-display)}
#gwheel .c button{min-width:52px;min-height:44px;font-size:22px;color:#ffc83a}
#gwheel .c small{display:block;font-size:14px;opacity:.8;min-height:18px}
#gask{position:fixed;left:50%;bottom:23%;transform:translateX(-50%);z-index:57;display:none;background:rgba(14,11,26,.93);color:#f4ecd8;padding:12px 16px;font:500 18px/1.3 var(--f-body);max-width:min(92vw,430px)}
#gask.on{display:flex;gap:14px;align-items:center}
#gask button{min-height:44px;padding:0 12px;font:600 17px var(--f-body);background:none;border:0;border-bottom:2px solid #ffc83a;color:#ffd96a;cursor:pointer}#gask button+button{border-color:rgba(244,236,216,.4);color:inherit}
@media (max-width:560px){#gwheel .i{width:100px;margin-left:-50px}}`;
let root = null, ring = null, title = null, hint = null, ask = null, askText = null, page = 0, at = -1, choose = null, answer = null, askT = 0, held = false;
const open = () => !!root && root.classList.contains('on');
export const isOpen = open;
const typing = () => { const a = document.activeElement; return a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable); };
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; if (tag === 'button') n.type = 'button'; return n; };

export function init(onChoose, onAnswer) {
  choose = onChoose; answer = onAnswer; const s = el('style'); s.textContent = CSS; document.head.append(s);
  root = el('div'); root.id = 'gwheel'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Gestures'); ring = el('div', 'r'); root.append(ring); document.body.append(root);
  ask = el('div'); ask.id = 'gask'; ask.setAttribute('role', 'alert'); askText = el('span'); const y = el('button', '', 'Yes (Y)'), n = el('button', '', 'No (N)'); y.addEventListener('click', () => reply(true)); n.addEventListener('click', () => reply(false)); ask.append(askText, y, n); document.body.append(ask);
  root.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (e.target === root) close(); });
  root.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') mark(nearest(e.clientX, e.clientY)); });
  root.addEventListener('click', (e) => { e.stopPropagation(); });
  root.addEventListener('wheel', (e) => { e.preventDefault(); turn(e.deltaY > 0 ? 1 : -1); }, { passive: false });
  first.wheel = key;
  document.addEventListener('pointerlockchange', () => { if (open() && document.pointerLockElement) document.exitPointerLock(); });
}
function key(e) {
  if (e.metaKey || e.ctrlKey || e.altKey || typing()) return;
  const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (ask.classList.contains('on') && (e.code === 'KeyY' || e.code === 'KeyN')) { eat(); reply(e.code === 'KeyY'); return; }
  if (!open()) return;
  if (e.code === 'KeyV') { eat(); if (!e.repeat) close(); return; }
  const n = /^(?:Digit|Numpad)([0-9])$/.exec(e.code), ids = PAGES[page][1];
  if (n) { eat(); const id = ids[(Number(n[1]) + 9) % 10]; if (id) pick(id); }
  else if (e.code === 'Escape') { eat(); close(); }
  else if (e.code === 'KeyE' || e.code === 'ArrowRight' || e.code === 'KeyQ' || e.code === 'ArrowLeft') { eat(); turn(e.code === 'KeyE' || e.code === 'ArrowRight' ? 1 : -1); }
  else if ((e.code === 'Enter' || e.code === 'Space') && at >= 0) { eat(); pick(ids[at]); }
  else if (/^(Key[WASD]|Arrow(Up|Down)|Space)$/.test(e.code)) close();                         // walking off closes it
}
const may = () => G.mode === 'play' && !G.uiHold;
export function toggle() { if (open()) close(); else if (may()) show(page); }
function show(p) { page = (p + PAGES.length) % PAGES.length; at = -1; draw(); root.classList.add('on'); G.uiHold = held = true; if (G.sys.input && G.sys.input.exitPointerLock) G.sys.input.exitPointerLock(); }
export function close() { if (!open()) return; root.classList.remove('on'); if (held) { G.uiHold = false; held = false; } }
const turn = (d) => show(page + d);
function pick(id) { close(); choose(id); }
function place(i, n) { const a = -Math.PI / 2 + i / n * Math.PI * 2, w = Math.min(innerWidth * 0.36, innerHeight * 0.44, 250), hh = Math.min(innerHeight * 0.35, 230); return [Math.cos(a) * w, Math.sin(a) * hh]; }
function draw() {
  ring.replaceChildren(); const [name, ids] = PAGES[page];
  const c = el('div', 'c'); title = el('strong', '', name); hint = el('small'); const a = el('button', '', '‹'), b = el('button', '', '›'); a.setAttribute('aria-label', 'Page before'); b.setAttribute('aria-label', 'Next page'); a.addEventListener('click', () => turn(-1)); b.addEventListener('click', () => turn(1)); c.append(title, hint, a, b); ring.append(c);
  ids.forEach((id, i) => { const k = el('button', 'i'), [x, y] = place(i, ids.length); k.append(el('b', '', String((i + 1) % 10)), MOVES[id].name); k.style.left = x + 'px'; k.style.top = y + 'px'; k.addEventListener('click', () => pick(id)); ring.append(k); });
}
function nearest(x, y) { const ids = PAGES[page][1]; let b = -1, bd = 1e9; const dx = x - innerWidth / 2, dy = y - innerHeight / 2; if (Math.hypot(dx, dy) < 62) return -1; ids.forEach((_, i) => { const [px, py] = place(i, ids.length), d = Math.hypot(px - dx, py - dy); if (d < bd) { bd = d; b = i; } }); return bd < 110 ? b : -1; }
function mark(i) { if (i === at) return; at = i; ring.querySelectorAll('.i').forEach((k, n) => k.classList.toggle('at', n === i)); }

/** Another player offers a gesture for two. Shown for ten seconds; no answer is a no. */
export function offer(text) { askText.textContent = text; ask.classList.add('on'); askT = 10; }
export function forget() { ask.classList.remove('on'); askT = 0; }
function reply(yes) { if (!ask.classList.contains('on')) return; forget(); answer(yes); }
export function update(dt) { if (askT > 0 && (askT -= dt) <= 0) reply(false); if (open() && G.mode !== 'play') close(); }
