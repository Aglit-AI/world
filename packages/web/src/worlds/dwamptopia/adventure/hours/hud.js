// hours/hud.js — the candle, the name of the power in hand, the keys, the lesson, and the thumb buttons (HOURS.md).
import { G } from '../../../../core.js';
const CSS = `
.hr-box{position:absolute;right:1.4em;top:50%;display:none;text-align:right;color:#fff6df;font:500 .95em/1.35 var(--f-body,sans-serif);text-shadow:0 1px 3px rgba(12,8,24,.9),0 0 8px rgba(12,8,24,.5);pointer-events:none;z-index:6}
.hr-box.on{display:block}
.hr-box h4{margin:0;font:700 1.3em/1.1 var(--f-display,serif);color:#fff6df}
.hr-box p{margin:.1em 0 .45em;max-width:17em;margin-left:auto}
.hr-box span{display:block;margin:.18em 0}.hr-box kbd{margin-right:.4em}
.hr-wax{position:relative;height:9px;width:11.5em;margin:.4em 0 .6em auto;background:rgba(18,14,30,.6);box-shadow:0 0 0 1px rgba(255,226,160,.35)}
.hr-wax i{position:absolute;right:0;top:0;bottom:0;background:#f3e6c6}.hr-wax b{position:absolute;top:-7px;width:7px;height:10px;background:#ffb648;border-radius:50% 50% 45% 45%/70% 70% 30% 30%;transform:translateX(50%)}
.hr-wax u{position:absolute;top:0;bottom:0;width:2px;background:#c8402f}
.hr-wax.low i{background:#9d8f7c}.hr-wax.shake{animation:hr-sh .3s}@keyframes hr-sh{25%{transform:translateX(5px)}75%{transform:translateX(-5px)}}
.hr-card{position:absolute;left:50%;top:29%;transform:translateX(-50%);max-width:27em;padding:.7em 1.1em;background:rgba(18,14,30,.8);color:#fff6df;font:500 1.02em/1.4 var(--f-body,sans-serif);text-align:center;display:none;z-index:6;pointer-events:none}
.hr-card.on{display:block}.hr-card b{display:block;font:700 1.15em/1.2 var(--f-display,serif);color:#ffd98a}
.hr-thumbs{display:none}
html.tc-on .hr-thumbs{display:flex;position:absolute;right:calc(var(--tc-sr,0px) + 124px);top:calc(var(--tc-st,0px) + 60px);max-width:calc(100vw - 260px);flex-wrap:wrap;justify-content:flex-end;gap:6px;z-index:7}
.hr-thumbs button{min-width:62px;height:44px;padding:0 10px;color:#fff6df;background:rgba(18,14,30,.62);border:1px solid rgba(255,226,160,.45);font:600 14px/1 var(--f-body,sans-serif);touch-action:none}
html.tc-on .hr-box{right:calc(var(--tc-sr,0px) + 124px);top:calc(var(--tc-st,0px) + 112px)}html.tc-on .hr-box span,html.tc-on .hr-box p{display:none}html.tc-on .hr-card{top:calc(var(--tc-st,0px) + 160px)}
@media (max-width:600px){html.tc-on .hr-thumbs{right:auto;left:calc(var(--tc-sl,0px) + 12px);top:calc(var(--tc-st,0px) + 146px);max-width:250px;justify-content:flex-start}html.tc-on .hr-box{right:auto;left:calc(var(--tc-sl,0px) + 14px);top:calc(var(--tc-st,0px) + 250px);text-align:left}html.tc-on .hr-wax{margin-left:0}html.tc-on .hr-card{top:calc(var(--tc-st,0px) + 372px);width:80vw}}`;
let box = null, wax = null, card = null, thumbs = null, sig = '', tsig = '', cardT = 0;
const text = (tag, s) => { const n = document.createElement(tag); n.textContent = s; return n; };
export function init() {
  const root = document.querySelector('#ui-root .L-hud') || document.getElementById('ui-root'); if (!root) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  box = document.createElement('div'); box.className = 'hr-box'; wax = document.createElement('div'); wax.className = 'hr-wax'; wax.innerHTML = '<i></i><b></b><u></u>';
  card = document.createElement('div'); card.className = 'hr-card'; thumbs = document.createElement('div'); thumbs.className = 'hr-thumbs'; root.append(box, card, thumbs);
}
/** o: { name, does, keys: [[key, words]] } or null. w: wax 0..1, cost 0..1. */
export function show(o, w = 1, cost = 0) {
  if (!box) return; const s = o ? JSON.stringify(o) : '';
  if (s !== sig) { sig = s; box.classList.toggle('on', !!o); box.textContent = ''; if (o) { box.append(text('h4', o.name), wax, text('p', o.does)); for (const [k, t] of o.keys) { const n = document.createElement('span'); n.append(text('kbd', k), t); box.append(n); } } }
  if (o) { wax.children[0].style.width = wax.children[1].style.right = Math.round(w * 100) + '%'; wax.children[2].style.right = Math.round(cost * 100) + '%'; wax.classList.toggle('low', w < cost); }
}
export function shake() { if (!wax) return; wax.classList.remove('shake'); void wax.offsetWidth; wax.classList.add('shake'); }
export function say(title, words, secs = 6) { if (!card) return; card.textContent = ''; if (title) card.append(text('b', title)); card.append(words); card.classList.add('on'); cardT = secs; }
export function hush() { if (card) card.classList.remove('on'); cardT = 0; }
export function update(dt) { if (cardT > 0 && (cardT -= dt) <= 0) hush(); if (card) card.style.visibility = G.mode === 'play' ? '' : 'hidden'; }
/** list: [[words, fn]] */
export function touch(list) { if (!thumbs) return; const s = list.map((l) => l[0]).join('|'); if (s === tsig) return; tsig = s; thumbs.textContent = ''; for (const [w, fn] of list) { const b = text('button', w); b.type = 'button'; b.tabIndex = -1; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fn(); }); thumbs.append(b); } }
