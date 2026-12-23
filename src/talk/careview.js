// =============================================================================
// Aglit World — talk/careview.js
// The window for care.js: a calm, plain page over everything, without a character, a quest, a joke or a sound. It stays until the player closes it.
// =============================================================================
import { G } from '../core.js';
import { CARE } from './care.js';

let box = null, after = null, openedAt = 0;
const h = (tag, cls, text, attrs) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
const quiet = (v) => { const a = G.sys.audio; if (a && a.quiet) a.quiet(v); };

function build() {
  box = h('dialog', 'care', '', { 'aria-labelledby': 'care-t', 'aria-describedby': 'care-b' });
  const page = h('div', 'care-page', '', { tabindex: '-1', autofocus: '' }), body = h('div', '', '', { id: 'care-b' }), row = h('div', 'care-row'), shut = h('button', '', CARE.close, { type: 'button' });
  for (const p of CARE.text) body.append(h('p', '', p));
  row.append(h('a', '', CARE.open, { href: CARE.site, target: '_blank', rel: 'noopener noreferrer' }), shut);
  page.append(h('h2', '', CARE.title, { id: 'care-t' }), body, row); box.append(page);
  shut.addEventListener('click', close);
  box.addEventListener('close', () => { quiet(false); const f = after; after = null; if (f) f(); });
  // the game hears nothing of what is pressed here; a key that is let go still passes, so none stays stuck
  for (const n of ['keydown', 'pointerdown', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchmove', 'touchend', 'wheel']) box.addEventListener(n, (e) => e.stopPropagation(), { passive: true });
  document.body.append(box);
}
export const isOpen = () => !!box && box.open;
/** done(): called once when the player has closed it. */
export function show(done) {
  if (isOpen()) return;
  if (!box) build();
  after = done || null; openedAt = performance.now();
  if (G.sys.input) G.sys.input.exitPointerLock();
  quiet(true); box.showModal(); box.scrollTop = 0;
}
export function close() { if (isOpen()) box.close(); }
/** Every frame: true while it is open. A gamepad closes it with a press that began after it opened. */
export function update() {
  if (!isOpen()) return false;
  if (G.intent.device === 'gamepad' && G.intent.cancel && performance.now() - openedAt > 1000) close();
  return true;
}
