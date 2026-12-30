// =============================================================================
// gestures/quick.js - V: a row of eight faces and signs, at any time, also in the middle of a fight.
//   V, then 1 to 8 · hold V, move the mouse sideways, let go · V twice shows the last one again · Esc or three seconds close it
//   9 goes on to the full gestures (wheel.js); in a fight those show as their picture only
// It only ever draws: it never takes the mouse, sets G.uiHold, stops a step, a blow, a parry or the camera, or moves a body.
// =============================================================================
import { G } from '../../core.js';
import { FACES, ROW } from './faces.js';
import * as heads from './heads.js';
import { first } from './first.js';

const STAY = 3.2, HOLD = 230, STEP = 55;
const CSS = `
#gemo{position:fixed;left:50%;bottom:calc(6.6em + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:56;display:none;gap:2px;align-items:flex-end;pointer-events:none;font-family:var(--f-display)}
#gemo.on{display:flex}
#gemo button{position:relative;width:52px;height:62px;padding:0 3px 14px;margin:0;border:0;background:none;cursor:pointer;pointer-events:auto;touch-action:manipulation;color:#ffc83a;-webkit-tap-highlight-color:transparent}
#gemo svg{display:block;width:46px;height:46px;filter:drop-shadow(0 2px 3px #0e0b1a99);transition:transform .08s}
#gemo b{position:absolute;left:0;right:0;bottom:0;text-align:center;font:700 14px/14px var(--f-display);text-shadow:0 1px 2px #0e0b1a,0 0 6px #0e0b1a}
#gemo button.at svg{transform:translateY(-7px) scale(1.22)}#gemo button.at b{color:#fff4d2}
#gemo button.more{width:auto;min-width:52px;padding:0 8px;font:600 15px/1.1 var(--f-body);color:#f4ecd8;text-shadow:0 1px 3px #0e0b1a,0 0 8px #0e0b1a}
html.tc-on #gemo{bottom:auto;top:calc(var(--tc-st,0px) + 66px)}html.tc-on #gemo button{width:44px;height:48px;padding:2px 1px}html.tc-on #gemo svg{width:42px;height:42px}html.tc-on #gemo button b{display:none}
@media (orientation:portrait){html.tc-on #gemo{top:auto;bottom:calc(var(--tc-sb,0px) + 334px*var(--tc-s,1));gap:0;width:min(100vw,360px);flex-wrap:wrap;justify-content:center}}`;
const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; return n; };       // html: only the drawings of faces.js
let row = null, cells = [], at = -1, left = 0, down = 0, slid = 0, last = -1, more = null;
const typing = () => { const a = document.activeElement; return a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable); };
const may = () => G.mode === 'play' && !G.uiHold && !/\b(tc-busy|rs-on)\b/.test(document.documentElement.className);       // not over a tool that fills the screen
export const isOpen = () => !!row && row.classList.contains('on');

/** onMore() opens the full gestures. */
export function init(onMore) {
  more = onMore;
  const s = el('style'); s.textContent = CSS; document.head.append(s);
  row = el('div'); row.id = 'gemo'; row.setAttribute('role', 'toolbar'); row.setAttribute('aria-label', 'Emoji');
  const button = (cls, html, name, fn) => { const b = el('button', cls, html); b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-label', name); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); }); b.addEventListener('click', (e) => { e.stopPropagation(); fn(); }); row.append(b); return b; };
  cells = FACES.slice(0, ROW).map(([name, svg], i) => { const b = button('', svg + '<b>' + (i + 1) + '</b>', name, () => pick(i)); b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') mark(i); }); return b; });
  button('more', 'Gestures<b>9</b>', 'Gestures', () => { close(); more(); });
  document.body.append(row);
  first.row = key;
  window.addEventListener('keyup', (e) => { if (e.code === 'KeyV' && down) { const long = performance.now() - down > HOLD; down = 0; if (long && isOpen()) { if (at >= 0) pick(at); else close(); } } }, true);
  window.addEventListener('mousemove', (e) => { if (!down || !isOpen() || !document.pointerLockElement) return; slid += Math.max(-90, Math.min(90, e.movementX || 0)); if (Math.abs(slid) > 24) mark(Math.max(0, Math.min(7, Math.round(3.5 + slid / STEP)))); }, { passive: true });
  window.addEventListener('blur', () => { down = 0; close(); });
}
function key(e) {
  if (e.metaKey || e.ctrlKey || e.altKey || typing()) return;
  const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (e.code === 'KeyV') { if (isOpen() || may()) { eat(); if (e.repeat) return; if (isOpen()) { if (last >= 0) pick(last); else close(); } else { open(); down = performance.now(); } } return; }
  if (!isOpen()) return;
  const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
  if (n) { eat(); if (e.repeat) return; if (n[1] === '9') { close(); more(); } else pick(n[1] - 1); }
  else if (e.code === 'Escape') { eat(); close(); }
}
export function open() { if (isOpen() || !may()) return; left = STAY; slid = 0; mark(-1); row.classList.add('on'); }
export function close() { if (row) row.classList.remove('on'); down = 0; }
export const toggle = () => { if (isOpen()) close(); else open(); };
function mark(i) { if (i === at) return; if (cells[at]) cells[at].classList.remove('at'); at = i; if (cells[at]) cells[at].classList.add('at'); }
export function pick(i) {
  close(); if (!FACES[i] || !may()) return false; last = i; return heads.say(i);
}

export function update(dt) {
  if (!isOpen()) return; if (!may()) { close(); return; }
  if (!down && (left -= dt) <= 0) close();
}
