// timing/clear.js: keeps the bar of a foe's last resort (worldboss/drama.js) in sight. While it shows at the top, the lesson's card moves
// below it, and the short messages below both, wherever they would lie on top of it. Everything goes back to its own place afterwards.
// On a narrow phone the foe's health hangs lower than on a computer, under the buttons: the bar goes below it there.
const EVERY = 0.15, GAP = 12;
let bar = null, home = '', notes = null, wait = 0, on = false;
const find = (was, css) => (was && was.isConnected ? was : document.querySelector(css));
/** Moves el down to y (pixels on the screen) if its own place begins above that. Returns where the next one may begin. */
function below(el, y) {
  if (!el || el.hidden) return y;
  const own = el.style.top; el.style.top = el === bar ? home : ''; const at = el.getBoundingClientRect();
  if (at.top >= y) return at.top < y + 160 ? Math.max(y, at.bottom + GAP) : y;
  const box = el.offsetParent || document.body, b = box.getBoundingClientRect(), top = Math.round((y - b.top) / (b.height / box.offsetHeight || 1)) + 'px';
  el.style.top = top === own ? own : top; return el.getBoundingClientRect().bottom + GAP;
}
/** card: the lesson's card, or null. now: something new is on it. */
export function clear(dt, card, now) {
  if ((wait -= dt) > 0 && !now) return; wait = EVERY;
  const was = bar; bar = find(bar, '.drama-final'); if (bar && bar !== was) home = bar.style.top;
  if (!bar || bar.style.opacity !== '1') { if (on) { on = false; if (bar) bar.style.top = home; if (card) card.style.top = ''; if (notes) notes.style.top = ''; } return; }
  on = true; notes = find(notes, '#ui-root .toasts'); const life = document.querySelector('#ui-root .boss'), low = life ? life.getBoundingClientRect().bottom : 0;
  if (low > 120) below(bar, low + 6); below(notes, below(card, bar.getBoundingClientRect().bottom + GAP));
}
