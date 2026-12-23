// =============================================================================
// Aglit World — creator/bar.js
// The small column at the right, under the purse, while the hero stands in the own world: Tend, Bring, The Creator, Back to the island.
// =============================================================================
import { G, on } from '../core.js';
import { dress, el, button, shield } from './look.js';
let own = null, home = null, bar = null, on_ = false, t = 0;
export function init(api) {
  own = api.own; home = api.home; dress(); bar = shield(el('div', 'ow')); bar.id = 'own-bar'; bar.hidden = true; document.body.append(bar); paint(); on('mode:changed', () => { if (G.mode !== 'play') bar.hidden = true; });
  window.addEventListener('keydown', (e) => { if ((e.code !== 'Slash' && e.key !== '/') || e.repeat || e.metaKey || e.ctrlKey || e.altKey || !on_ || home.tending || G.mode !== 'play' || G.uiHold || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target && e.target.tagName)) return; e.preventDefault(); own.openBring(); });
}
export function paint() {
  if (!bar) return; bar.textContent = ''; const f = button('My world', () => { bar.classList.toggle('open'); }, { ic: 'world', cls: 'fold' }); f.style.display = 'none'; bar.append(f);
  bar.append(button('Bring', () => own.openBring(), { ic: 'bring', key: '/', cls: 'rest', title: 'Bring things and creatures (/)' }), button('Tend', () => home.openTending(), { ic: 'tend', key: 'I', cls: 'rest', title: 'Shape the land (I)' })); if (own.has('panel')) bar.append(button('The Creator', () => own.openCreator(), { ic: 'creator', cls: 'rest' })); bar.append(button('Back to the island', () => own.leave(), { ic: 'back', cls: 'rest' }));
}
export function show(v) { on_ = v; t = 0; if (!v) bar.hidden = true; }
/** Kept under whatever the top right corner shows at the moment. */
export function update(dt) { if (!bar) return; const want = on_ && G.mode === 'play' && !home.tending; if (bar.hidden === want) { bar.hidden = !want; t = 0; if (!want) bar.classList.remove('open'); } if (!want || (t -= dt) > 0) return; t = 0.5; const q = document.querySelector('#ui-root .hud-tr'), r = q && q.getBoundingClientRect(); bar.style.top = Math.round(r && r.height ? r.bottom + 10 : 180) + 'px'; }
