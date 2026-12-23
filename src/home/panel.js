// =============================================================================
// Aglit World — home/panel.js
// The list beside the tending view: a dark sheet at the right on wide screens, a strip above the tools on narrow ones.
// Small helpers for its rows and buttons, and moving through it with a gamepad.
// =============================================================================
let sheet = null, last = null;
const CSS = `
#lea-sheet{top:66px;right:10px;bottom:150px;width:min(326px,34vw);height:max-content;max-height:calc(100vh - 226px);overflow:auto;overscroll-behavior:contain;padding:12px;background:rgba(28,22,48,.93);box-shadow:0 0 0 1px rgba(255,226,160,.22);border-radius:3px;scrollbar-width:thin;scrollbar-color:#6d5d96 transparent}
.lea-side h3{font:700 19px/1.1 var(--f-display,serif);margin:0 0 9px;color:#ffe9ae}.lea-side .dim{font-weight:500;color:#c9bfe0;margin:8px 0 2px;font-size:14px}
.lea-side .prow{margin:0 0 10px}.lea-side .prow>b{display:block;font-weight:700;font-size:13px;color:#c9bfe0;margin:0 0 5px}.lea-side .prow>div,.lea-side .tabs{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.lea-side .tabs{margin:0 0 12px;padding:0 0 8px;border-bottom:1px solid rgba(255,226,160,.18)}.lea-side .tabs button{background:none;box-shadow:none;padding:6px 7px;min-width:0;color:#c9bfe0}.lea-side .tabs button[aria-pressed=true]{color:#ffe9ae;background:none;box-shadow:inset 0 -2px 0 var(--gold,#ffc83a)}
.lea-side .num{min-width:3.4em;text-align:center;font-size:16px}.lea-side .sw{display:inline-block;width:17px;height:17px;border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.5);vertical-align:-3px;margin-right:7px}
.lea-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:6px}.lea-cards button{display:grid;justify-items:center;align-content:start;gap:2px;padding:4px 3px 6px;font-size:12.500px;line-height:1.12;min-height:104px;position:relative}.lea-cards img,.lea-cards .ph{width:72px;height:72px;display:block}.lea-cards .ph{display:grid;place-items:center;opacity:.4}
.lea-cards button.locked img{filter:brightness(.42) saturate(.5)}.lea-cards button.locked{color:#b9adcf}.lea-cards .lk{position:absolute;right:5px;top:4px;width:18px!important;height:18px!important;stroke:#ffd98a!important}
.lea-learn{margin:0 0 10px;padding:9px 11px;background:rgba(87,69,124,.42);box-shadow:inset 2px 0 0 var(--gold,#ffc83a)}.lea-learn b{display:block;font:700 16px/1.2 var(--f-display,serif);color:#ffe9ae}.lea-learn p{margin:4px 0 8px;font-weight:500}.lea-learn .short{color:#ffb08a}
@media (max-width:759px){#lea-bar #lea-panel .lea-side h3{display:none}#lea-panel .lea-side .tabs{flex-wrap:nowrap;overflow-x:auto;margin-bottom:6px;padding-bottom:4px}#lea-panel .lea-side .tabs button{white-space:nowrap}#lea-bar .lea-cards{display:flex;overflow-x:auto;padding-bottom:4px}#lea-bar .lea-cards button{flex:0 0 88px;min-height:92px}#lea-panel .lea-cards img,#lea-panel .lea-cards .ph{width:58px;height:58px}#lea-bar .lea-side{width:calc(100vw - 30px)}}
`;
/** h('div', 'class', child or text, …) */
export function h(tag, cls, ...kids) { const e = document.createElement(tag); if (cls) e.className = cls; for (const k of kids.flat()) if (k !== null && k !== undefined) e.append(k); return e; }
/** A button. o: { on: pressed, sw: swatch colour, off: disabled, title, cls } */
export function btn(label, fn, o = {}) { const b = h('button', o.cls || ''); b.type = 'button'; if (o.sw) { const s = h('span', 'sw'); s.style.background = o.sw; b.append(s); } if (typeof label === 'string') b.append(label); else b.append(...[].concat(label)); if (o.title) { b.title = o.title; b.setAttribute('aria-label', o.title); } if (o.on !== undefined) b.setAttribute('aria-pressed', String(!!o.on)); b.disabled = !!o.off; b.addEventListener('click', () => { const pad = padOn; b.blur(); fn(); if (pad) later(); }); return b; }
export const row = (title, kids) => h('div', 'prow', title ? h('b', '', title) : null, h('div', '', kids));
/** A phone held upright or sideways: few buttons by the thumb, the rest in a drawer (tend.js). The same two conditions as src/touch.css. */
const small = window.matchMedia('(orientation: portrait) and (max-width: 760px), (orientation: landscape) and (max-height: 480px)');
export const phone = () => small.matches;
export const onPhone = (fn) => small.addEventListener('change', fn);
export const wide = () => window.innerWidth >= 760 && !phone();
/** Where a tool writes its list: call from its panel(host). Keeps the scroll position while the same list is redrawn. */
export function side(host, title) {
  if (!sheet) { const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); sheet = h('div', 'lea lea-side'); sheet.id = 'lea-sheet'; sheet.hidden = true; document.body.append(sheet); for (const n of ['pointerdown', 'mousedown', 'wheel', 'contextmenu', 'touchstart', 'click']) sheet.addEventListener(n, (e) => e.stopPropagation(), { passive: true }); }
  const y = last === title ? sheet.scrollTop : 0; last = title; let box; if (wide()) { sheet.textContent = ''; sheet.hidden = false; box = sheet; requestAnimationFrame(() => { sheet.scrollTop = y; }); } else { sheet.hidden = true; box = h('div', 'lea-side'); host.append(box); }
  box.append(h('h3', '', title)); return box;
}
export function dropSide() { if (sheet) { sheet.hidden = true; sheet.textContent = ''; } padOn = false; }

// ---------- gamepad: X steps into the list, the D-pad moves, A chooses, B or X steps out ----------
let padOn = false, spot = 0;
const all = () => { const box = wide() ? sheet : document.getElementById('lea-panel'); return box ? [...box.querySelectorAll('button:not(:disabled)')] : []; }, later = () => { const l = all(); if (l.length) { spot = Math.min(spot, l.length - 1); l[spot].focus(); } };
export function padPanel(gp, edge) {
  if (edge(2)) { padOn = !padOn; if (padOn) { spot = 0; later(); } else if (document.activeElement) document.activeElement.blur(); return true; } if (!padOn) return false;
  if (edge(1)) { padOn = false; if (document.activeElement) document.activeElement.blur(); return true; } const l = all(), at = l[spot]; if (!at) { padOn = false; return false; } if (document.activeElement !== at) at.focus(); if (edge(0)) { at.click(); return true; }
  const dir = edge(12) ? [0, -1] : edge(13) ? [0, 1] : edge(14) ? [-1, 0] : edge(15) ? [1, 0] : null; if (dir) { const a = at.getBoundingClientRect(), cx = a.x + a.width / 2, cy = a.y + a.height / 2; let best = -1, bd = 1e9; l.forEach((b, i) => { if (i === spot) return; const r = b.getBoundingClientRect(), dx = r.x + r.width / 2 - cx, dy = r.y + r.height / 2 - cy, on = dx * dir[0] + dy * dir[1], off = Math.abs(dx * dir[1]) + Math.abs(dy * dir[0]); if (on < 6) return; const d = on + off * 2.2; if (d < bd) { bd = d; best = i; } }); if (best >= 0) { spot = best; l[best].focus(); l[best].scrollIntoView({ block: 'nearest', inline: 'nearest' }); } }
  return true;
}
