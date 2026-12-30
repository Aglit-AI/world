// =============================================================================
// World — build/ui.js
// The labelled buttons beside the map and the hints that are shown once: shared by shaping the land (build/) and inviting guests
// (visit/). Buttons sit in the top row of the normal screen, so they work with mouse, keyboard and touch and hide with it.
// =============================================================================
import { hintsWait } from '../../ui/hints.js';

const KEY = 'aglitica.hints', CSS = `
.hbtn.word-btn{width:auto!important;min-width:2.1em;padding:0 .6em!important;display:flex!important;align-items:center;gap:.4em;color:#fff8ea;font:600 .84em/1 var(--f-body,'Alegreya Sans'),system-ui,sans-serif;white-space:nowrap}
.hbtn.word-btn svg{width:1.5em;height:1.5em;flex:none}.hbtn.word-btn[hidden],.hbtn-home.by-house{display:none!important}#ui-root .hbtn.word-btn kbd{display:block;position:static;font:700 .86em/1 var(--f-body),system-ui,sans-serif;opacity:.75}
.touch-on .hbtn.word-btn,html.tc-on .hbtn.word-btn{width:auto!important}
#once-hint{position:fixed;z-index:38;max-width:min(300px,calc(100vw - 24px));padding:12px 14px;border-radius:4px;background:rgba(24,19,44,.95);border-top:2px solid #ffc83a;color:#fff8ea;font:500 15px/1.35 var(--f-body,'Alegreya Sans'),system-ui,sans-serif;box-shadow:0 6px 24px rgba(10,6,24,.4)}
#once-hint b{display:block;font-weight:700;font-size:17px;margin:0 0 4px;color:#ffe9ae}#once-hint p{margin:0 0 10px}#once-hint div{display:flex;gap:8px}
#once-hint button{font:inherit;font-weight:700;min-height:44px;padding:6px 14px;border:0;border-radius:3px;background:rgba(255,226,160,.14);color:inherit;cursor:pointer}#once-hint button.main{background:#ffc83a;color:#241f3d}`;
let styled = false;
const style = () => { if (styled) return; styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); };

/** A button with words in the top row. o: { id, label, title, icon (svg inner), click, key: the key shown on it } */
export function topButton(o) {
  style(); const b = document.createElement('button'); b.type = 'button'; b.id = o.id; b.className = 'hbtn word-btn'; b.title = o.title; b.setAttribute('aria-label', o.title); b.hidden = true;
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + o.icon + '</svg><span></span>'; const words = b.lastChild; words.textContent = o.label; if (o.key) { const k = document.createElement('kbd'); k.textContent = o.key; b.append(k); }
  b.addEventListener('click', (e) => { e.stopPropagation(); b.blur(); o.click(); });
  const place = () => { if (b.isConnected) return true; const row = document.querySelector('.hud-btns'); if (!row) return false; row.prepend(b); return true; };
  return { el: b, show(on) { if (on && !place()) return; if (b.hidden === on) b.hidden = !on; }, label(t) { if (words.textContent !== t) words.textContent = t; }, title(t) { if (b.title !== t) { b.title = t; b.setAttribute('aria-label', t); } } };
}

const seen = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
export const wasShown = (id) => !!seen()[id];
export function markShown(id) { try { localStorage.setItem(KEY, JSON.stringify({ ...seen(), [id]: 1 })); } catch { /* private mode: shown again next time */ } }
let open = null, later = null;
/** A small card beside a button, once ever; it waits while a window is open (hints.js). o: { id, title, text, yes: [label, fn], at: the button }. true when it was shown. */
export function hintOnce(o) {
  if (open || wasShown(o.id) || !o.at || !o.at.getClientRects().length) return false; if (hintsWait()) { later = later || o; return true; } style(); markShown(o.id);
  const c = document.createElement('div'); c.id = 'once-hint'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', o.title); const t = document.createElement('b'), p = document.createElement('p'), row = document.createElement('div'); t.textContent = o.title; p.textContent = o.text;
  const btn = (label, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label; b.addEventListener('click', () => { closeHint(); if (fn) fn(); }); return b; };
  row.append(btn(o.yes[0], 'main', o.yes[1]), btn('Later', '', null)); c.append(t, p, row); for (const n of ['pointerdown', 'mousedown', 'touchstart', 'click']) c.addEventListener(n, (e) => e.stopPropagation());
  document.body.append(c); const r = o.at.getBoundingClientRect(); c.style.top = Math.round(r.bottom + 10) + 'px'; c.style.right = Math.max(12, Math.round(innerWidth - r.right)) + 'px'; open = { c, t: 25, look: 0, under: false }; return true;
}
export function closeHint() { if (open) { open.c.remove(); open = null; } }
export const hintOpen = () => !!(open || later);
function covers(a, b) {
  if (!b || !b.getClientRects().length) return false;
  const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); return p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom;
}
/** Counts down only while the hint can be seen; away when the normal screen is not there. */
export function tickHint(dt, visible) {
  if (!open) { if (later && !hintsWait()) { const o = later; later = null; hintOnce(o); } return; }
  if ((open.look -= dt) <= 0) { open.look = 0.3; open.under = covers(open.c, document.getElementById('lesson')); }      // one hint at a time: First Light goes first
  const seen = visible && !open.under; open.c.style.visibility = seen ? '' : 'hidden'; if (!seen || hintsWait()) return;
  open.t -= dt; if (open.t <= 0) closeHint();
}
