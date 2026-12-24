// =============================================================================
// Aglit World  tutorial/card.js
// The lesson card (#lesson): a dark square panel under the top-left HUD. Step
// bars, title, text, a hint after a while, buttons and two quiet links. It is a
// status region that never takes focus. The DOM is touched only when the model
// changes (paint compares a key) and the position is set at most twice a second.
// =============================================================================

const CSS = `
#lesson{position:fixed;left:14px;top:120px;z-index:38;box-sizing:border-box;width:17.5em;max-width:calc(100vw - 28px);max-height:40vh;overflow:auto;
  padding:10px 13px 11px;background:rgba(14,11,26,.9);border-left:2px solid #ffc83a;color:#f1e9d8;font:500 14px/1.38 var(--f-body,system-ui,sans-serif);
  box-shadow:0 6px 22px rgba(0,0,0,.35);pointer-events:auto;user-select:none;-webkit-user-select:none}
#lesson[hidden]{display:none}
#lesson .ls-bars{display:flex;gap:3px;margin:0 0 9px}
#lesson .ls-bars i{flex:1;height:3px;background:rgba(255,255,255,.16)}
#lesson .ls-bars i.d{background:#ffc83a}
#lesson .ls-bars i.c{background:#fff8ea}
#lesson .ls-t{margin:0 0 4px;font:600 17px/1.2 var(--f-display,serif);color:#ffe2a0;letter-spacing:.01em}
#lesson.ok .ls-t::before{content:'\\2713';display:inline-block;margin-right:.45em;color:#ffc83a}
#lesson .ls-x{margin:0}
#lesson .ls-h{margin:7px 0 0;padding-top:6px;border-top:1px solid rgba(255,226,160,.14);color:rgba(241,233,216,.62);font-size:13px}
#lesson .ls-b{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
#lesson .ls-b button{border-radius:0;border:1px solid rgba(255,226,160,.4);background:transparent;color:#ffe2a0;font:600 13px/1 var(--f-body,system-ui,sans-serif);padding:9px 11px;min-height:34px;cursor:pointer}
#lesson .ls-b button.p{background:#ffc83a;border-color:#ffc83a;color:#1a1326}
#lesson button{touch-action:manipulation}
#lesson .ls-cursor{display:none}
html.game-captured #lesson .ls-cursor{display:block;color:#ffe2a0;margin-top:6px}
html:not(.tc-on) #lesson button.p::after{content:' · F2';opacity:.8}
#lesson .ls-b button:hover{border-color:#ffe2a0}
#lesson .ls-f{display:flex;gap:14px;margin-top:8px}
#lesson .ls-f button{background:none;border:0;border-radius:0;padding:3px 0;color:rgba(241,233,216,.5);font:500 12px/1 var(--f-body,system-ui,sans-serif);cursor:pointer}
#lesson .ls-f button:hover{color:#ffe2a0}
#lesson.fold{width:auto;padding:0;border-left-width:2px}
#lesson.fold .ls-b{margin:0}
#lesson.fold .ls-b button{border:0;background:transparent;padding:9px 13px;color:#ffe2a0}
@media (pointer:coarse){#lesson .ls-b button{min-height:44px}#lesson .ls-f button{min-height:32px;padding:0 2px}}
`;

let box = null, key = '', act = null;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function mount(onAction) {
  if (box) return box;
  act = onAction;
  const st = document.createElement('style'); st.id = 'lesson-css'; st.textContent = CSS; document.head.append(st);
  box = document.createElement('div'); box.id = 'lesson'; box.hidden = true;
  box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite');
  // Buttons never take focus, so keys keep going to the game.
  box.addEventListener('mousedown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
  box.addEventListener('click', (e) => { const b = e.target.closest('button[data-a]'); if (!b) return; e.stopPropagation(); if (act) act(b.dataset.a); });
  for (const t of ['pointerdown', 'touchstart', 'wheel']) box.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
  document.body.append(box);
  return box;
}

/** m: null (hide) or { bars:[0|1|2], title, text, hint, buttons:[[label, action, primary]], foot:[[label, action]], ok, fold } */
export function paint(m) {
  if (!box) return;
  if (!m) { if (!box.hidden) { box.hidden = true; key = ''; } return; }
  const k = JSON.stringify(m); if (k === key && !box.hidden) return; key = k;
  let h = '';
  if (!m.fold) {
    if (m.bars && m.bars.length) h += '<div class="ls-bars">' + m.bars.map((b) => '<i class="' + (b === 2 ? 'd' : b === 1 ? 'c' : '') + '"></i>').join('') + '</div>';
    h += '<p class="ls-t">' + esc(m.title || '') + '</p>';
    if (m.text) h += '<p class="ls-x">' + esc(m.text) + '</p>';
    if (m.hint) h += '<p class="ls-h">' + esc(m.hint) + '</p>';
  }
  const btns = m.buttons || [];
  if (btns.length) h += '<div class="ls-b">' + btns.map((b) => '<button type="button" tabindex="-1" data-a="' + esc(b[1]) + '"' + (b[2] ? ' class="p" aria-keyshortcuts="F2"' : '') + '>' + esc(b[0]) + '</button>').join('') + '</div>';
  const foot = m.foot || [];
  if (foot.length && !m.fold) h += '<div class="ls-f">' + foot.map((b) => '<button type="button" tabindex="-1" data-a="' + esc(b[1]) + '">' + esc(b[0]) + '</button>').join('') + '</div>';
  if (btns.length || foot.length) h += '<small class="ls-cursor">Esc / Left Alt · Free cursor</small>';
  box.innerHTML = h;
  box.classList.toggle('ok', !!m.ok); box.classList.toggle('fold', !!m.fold);
  box.hidden = false;
}

/** Under the top-left HUD, or under the tending bar while tending. */
export function place(tending) {
  if (!box || box.hidden) return;
  const ref = (tending && document.getElementById('lea-top')) || document.querySelector('.hud-tl');
  let top = 96, left = 14;
  if (ref && ref.offsetParent !== null) { const r = ref.getBoundingClientRect(); if (r.height > 0) { top = Math.round(r.bottom + 10); left = Math.max(10, Math.round(tending ? r.left : r.left)); } }
  const cap = Math.round(window.innerHeight * 0.55), r2 = ref && ref.offsetParent !== null && ref.getBoundingClientRect();   // too low? sit beside the quest text, never over it
  if (top > cap && r2 && r2.right + 12 + box.offsetWidth <= window.innerWidth - 10) { top = Math.round(r2.top); left = Math.round(r2.right + 12); } else top = Math.min(top, cap);
  const t = top + 'px', l = left + 'px';
  if (box.style.top !== t) box.style.top = t;
  if (box.style.left !== l) box.style.left = l;
}

export const unmount = () => { if (box) { box.remove(); box = null; } const st = document.getElementById('lesson-css'); if (st) st.remove(); key = ''; };
