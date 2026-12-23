// =============================================================================
// Aglit World — creator/look.js
// The dress of the own world's windows: dark, square panels, thin bars, few words (CONTRACT.md, interface look). Small helpers; all text goes in as text.
// =============================================================================
const CSS = `
.ow{position:fixed;z-index:42;box-sizing:border-box;color:#fff8ea;font:500 16px/1.3 var(--f-body,'Alegreya Sans'),sans-serif;user-select:none;-webkit-user-select:none}.ow *{box-sizing:border-box}.ow[hidden],.ow [hidden]{display:none!important}
.ow button{font:inherit;color:inherit;background:none;border:0;border-radius:0;margin:0;padding:0 12px;min-height:44px;cursor:pointer;text-align:left}.ow button:hover{background:rgba(255,226,160,.14)}.ow button:focus-visible,.ow input:focus-visible{outline:2px solid #ffe2a0;outline-offset:-2px}.ow button[aria-pressed=true]{color:#ffe2a0;box-shadow:inset 0 -2px 0 #ffc83a}.ow button:disabled{opacity:.45;cursor:default}
.ow svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round}
.ow-panel{background:rgba(24,19,44,.94);border-left:1px solid rgba(255,226,160,.35)}
#own-bar{right:16px;z-index:12;display:flex;flex-direction:column;align-items:flex-end;text-shadow:0 1px 2px rgba(20,16,40,.95),0 0 6px rgba(20,16,40,.7)}#own-bar button{display:flex;align-items:center;gap:9px;padding:0 10px 0 14px;border-right:2px solid rgba(255,226,160,.55);font-weight:700}#own-bar button:hover{border-right-color:#ffc83a;background:linear-gradient(90deg,transparent,rgba(30,24,52,.6))}#own-bar kbd{font:700 12px/1 var(--f-body);opacity:.7}#own-bar svg{filter:drop-shadow(0 1px 1px rgba(20,16,40,.9))}
body.tending #own-bar{display:none}@media (min-width:761px){body.bringing #lea-top{right:382px!important}body.bringing #lea-bar,body.bringing #lea-chip{left:calc((100vw - 372px)/2)!important}body.bringing #lea-bar{max-width:calc(100vw - 388px)!important}}
#own-bring{right:0;top:0;bottom:0;width:min(372px,100vw);display:flex;flex-direction:column;padding:max(8px,env(safe-area-inset-top)) 0 0;z-index:44}
#own-bring .head{display:flex;align-items:center;gap:8px;padding:0 8px 4px 16px}#own-bring h2{font:700 24px/1.2 var(--f-display,Philosopher),serif;margin:0;flex:1;color:#fff8ea}
#own-bring .find{margin:0 16px 6px;display:flex;align-items:center;gap:8px;border-bottom:1px solid rgba(255,226,160,.5)}#own-bring input[type=text]{flex:1;min-width:0;height:44px;background:none;border:0;outline:0;color:#fff8ea;font:500 17px var(--f-body)}#own-bring input::placeholder{color:rgba(255,248,234,.55)}
#own-bring .tabs{display:flex;padding:0 8px;border-bottom:1px solid rgba(255,226,160,.22)}#own-bring .tabs button{flex:1;padding:0 4px;text-align:center;font-weight:700}
#own-bring .body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:2px 12px 16px;scrollbar-width:thin;scrollbar-color:rgba(255,226,160,.4) transparent;touch-action:pan-y}#own-bring h3{font:700 15px/1.2 var(--f-display,Philosopher),serif;color:#ffe2a0;margin:14px 4px 6px}
#own-bring .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:2px}#own-bring .card{padding:4px 4px 8px;text-align:center;font-weight:600;font-size:14.500px;line-height:1.15;min-height:118px;display:flex;flex-direction:column;align-items:center;gap:2px}#own-bring .card i{display:grid;place-items:center;width:84px;height:84px;background:center/contain no-repeat;color:rgba(255,226,160,.5)}#own-bring .card i svg{width:30px;height:30px}#own-bring .card[aria-pressed=true]{background:rgba(255,200,58,.16);box-shadow:inset 0 0 0 1px #ffc83a}
#own-bring .note{margin:14px 4px;opacity:.85}#own-bring .meter{display:flex;gap:16px;justify-content:space-between;padding:8px 16px max(10px,env(safe-area-inset-bottom));border-top:1px solid rgba(255,226,160,.22);font-size:14px}#own-bring .meter span{flex:1}#own-bring .meter b{display:block;height:2px;background:rgba(255,226,160,.2);margin-top:4px}#own-bring .meter b i{display:block;height:100%;background:#ffc83a;transform-origin:left}
#own-bring .row{display:flex;flex-wrap:wrap;gap:0 4px}#own-bring .row button{border-bottom:1px solid rgba(255,226,160,.22)}#own-bring input[type=range]{width:100%;height:44px;margin:0;accent-color:#ffc83a;background:none}
.own-tools{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px}.own-tools .what{padding:0 8px;font-weight:700}
@media (max-width:760px){#own-bring{top:auto;left:0;width:100%;height:min(62vh,560px);border-left:0;border-top:1px solid rgba(255,226,160,.35)}#own-bring .card{min-height:104px}#own-bring .card i{width:70px;height:70px}}
@media (max-width:560px){#own-bar .rest{display:none}#own-bar.open .rest{display:flex}#own-bar .fold{display:flex!important}}
@media (max-width:760px){body.bringing #lea-bar,body.bringing #lea-chip{visibility:hidden}}
@media (max-height:480px){#own-bring{height:100%;top:0}#own-bar button{min-height:40px}}`;
let styled = false;
export function dress() { if (styled) return; styled = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
export function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
/** Drawn by us, never from a record. */
export function icon(name) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICONS[name] || ''; return s; }
export const ICONS = {
  tend: '<path d="M2 20c3-1 5-7 9-7s7 6 11 7M12 13V3M12 6c3-3 6-3 7-2-1 3-4 4-7 3M12 9C9 6 6 6 5 7c1 3 4 4 7 3"/>', bring: '<path d="M4 13v7h16v-7M4 13l3-4h10l3 4M12 2v9M8.500 7.500 12 11l3.500-3.500"/>', creator: '<path d="M12 3a6 6 0 0 0-3 11v3h6v-3a6 6 0 0 0-3-11zM10 21h4"/>', back: '<path d="M10 6 4 12l6 6M4 12h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>', find: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>', hand: '<path d="M8 21c-3-3-4-6-5-8 2-1 3 0 5 2V5c0-2 3-2 3 0v6V3c0-2 3-2 3 0v8V5c0-2 3-2 3 0v7c1-3 4-3 3 0-1 5-2 7-4 9z"/>',
  design: '<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>', creature: '<path d="M4 19c0-8 3-13 8-13s8 5 8 13zM9 13v1.500M15 13v1.500"/>', scene: '<path d="M3 20h18M6 20V9l4-4 4 4v11M17 20v-7M14.500 13a2.500 3 0 0 1 5 0 2.500 3 0 0 1-5 0"/>', world: '<circle cx="12" cy="12" r="8.500"/><path d="M4 14c4-3 5 2 9-1s4-4 7-3"/>',
};
/** A button that gives the focus back to the game after a press with the pointer. */
export function button(label, fn, { cls = '', ic = '', title = '', key = '' } = {}) { const b = el('button', cls); b.type = 'button'; if (ic) b.append(icon(ic)); b.append(el('span', '', label)); if (key) b.append(el('kbd', '', key)); b.title = title || label; b.addEventListener('click', (e) => { if (e.detail) b.blur(); fn(); }); return b; }
/** Presses inside our windows are ours alone: the game behind must not see them. */
export function shield(e) { for (const n of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'wheel', 'contextmenu', 'touchstart', 'touchend', 'touchmove', 'click', 'dblclick']) e.addEventListener(n, (ev) => { ev.stopPropagation(); if (n === 'contextmenu') ev.preventDefault(); }, { passive: n !== 'contextmenu' }); return e; }
