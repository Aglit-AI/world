// Hold Tab to choose traps and potions. Feeding remains a contextual action.
import { G } from '../../../../core.js';
import { ITEMS } from '../../content/data.js';
import { POTIONS } from '../../equipment/potions/list.js';
import { pic } from './icons.js';
import { TRAPS, TRAP_ITEMS } from './rules.js';

const CSS = `
.trp{position:relative;width:3.7em;height:3.7em;flex:none;padding:0;border:0;border-radius:.9em .3em .9em .3em;background:rgba(30,24,52,.72);box-shadow:0 0 0 1.5px rgba(255,248,234,.34);color:#fff8ea;cursor:pointer;touch-action:none}
.trp svg{position:absolute;inset:11%;width:78%;height:78%}.trp .a{fill:var(--tc)}
.trp-n{position:absolute;left:-.3em;top:-.35em;min-width:1.35em;padding:.05em .25em;border-radius:3px;background:#1e1834;box-shadow:0 0 0 1px rgba(255,248,234,.4);font:700 .86em/1.25 var(--f-body);text-align:center}

.trp.none{opacity:.5}.trp.no{animation:lr-shake .3s ease}.trp.now{box-shadow:0 0 0 2.5px var(--tc),0 0 18px var(--tc);animation:trp-now 1s ease-in-out infinite}
@keyframes trp-now{50%{box-shadow:0 0 0 2.5px var(--tc),0 0 4px var(--tc)}}
.touch-on .hud-br>.trp,html.tc-on .hud-br>.trp{display:none}
.trp.tc-b{position:absolute;width:var(--w);height:var(--w);font-size:14px;overflow:visible}.trp.tc-b>kbd{display:none}
@media (orientation:portrait){.trp.tc-b{--cx:var(--px);--cy:var(--py)}}
.trp{pointer-events:auto}
.trp-row[hidden]{display:none}
.trp-row{max-height:58vh;overflow-y:auto;overscroll-behavior:contain;padding:5px}
.trp-help{flex-basis:100%;padding:6px 10px;border-radius:10px;background:#201b35ef;font:600 14px/1.3 var(--f-body);color:#fff6df;text-align:center}
.trp-catch{position:absolute;left:50%;bottom:30%;transform:translateX(-50%);z-index:25;pointer-events:auto;background:#281e35ed;border:2px solid #ffd680;border-radius:25px;padding:11px 18px;color:#fff6d0;font:700 16px/1.25 var(--f-body);touch-action:manipulation}
.trp-catch[hidden]{display:none}
@media(orientation:portrait){.trp-catch{bottom:auto;top:34%}}
.trp-row{position:absolute;left:50%;bottom:27%;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;width:max-content;max-width:min(94vw,760px);gap:9px;z-index:30;pointer-events:none;opacity:0;transition:opacity .12s}.trp-row.on{opacity:1;pointer-events:auto}
.trp-o{position:relative;width:min(142px,30vw);padding:12px 8px 11px;border:0;border-radius:14px 5px 14px 5px;background:rgba(24,18,44,.86);color:#fff8ea;text-align:center;font:600 16px/1.2 var(--f-body);cursor:pointer;touch-action:manipulation}
.trp-o svg{width:54px;height:54px;display:block;margin:0 auto 5px}.trp-o .a{fill:var(--tc)}.trp-o b{display:block;font:700 17px/1.15 var(--f-display)}.trp-o small{display:block;margin-top:3px;font:500 14px/1.25 var(--f-body);opacity:.86}
.trp-o i{position:absolute;left:9px;top:7px;font:700 17px var(--f-display)}.trp-o kbd{position:absolute;right:5px;bottom:5px}html:not(.tc-on) .trp-o{padding-bottom:29px}.trp-o.at{box-shadow:0 0 0 3px var(--tc)}.trp-o.none{opacity:.5}
html.tc-on .trp-o kbd{display:none}@media (max-width:560px){.trp-row{bottom:44%;gap:6px;max-height:50vh}.trp-o{padding:10px 4px;font-size:14px}.trp-o b{font-size:15px}.trp-o small{font-size:13px}}
@media (max-height:480px){.trp-row{bottom:auto;top:17%}}@media (prefers-reduced-motion:reduce){.trp.now{animation:none}}`;
let capture = null, api = null, openedAt = 0, slow = 0, row = null, open = false;
export function init(a) { api = a; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); }
function place() {
  const hud = document.querySelector('.L-hud'); if (!hud) return;
  if (!row || !row.isConnected) {
    row = document.createElement('div'); row.className = 'trp-row'; row.hidden = true; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Traps and potions');
    capture = document.createElement('button'); capture.type = 'button'; capture.className = 'trp-catch'; capture.hidden = true;
    capture.addEventListener('pointerdown', e => e.stopPropagation());
    capture.addEventListener('click', e => { e.stopPropagation(); api.feed(); capture.blur(); });
    hud.append(row, capture);
  }
}
/** The row is filled each time what is in it changes. */
let rowSig = '';
function fill() {
  const l = api.things(), sig = l.map((o) => o.k + o.n + o.at).join(); if (sig === rowSig && row.childElementCount) return; rowSig = sig; row.textContent = '';
  const help = document.createElement('div'); help.className = 'trp-help';
  help.textContent = 'Choose a trap or tap a potion to use it. Lure wildlife into a trap, then feed it a Hush Bun.';
  row.append(help);
  l.forEach((v, i) => {
    const o = document.createElement('button'), T = v.kind === 'trap' ? TRAPS[v.k] : POTIONS[v.k]; o.type = 'button'; o.className = 'trp-o' + (v.n ? '' : ' none') + (v.at ? ' at' : ''); o.style.setProperty('--tc', T.color);
    o.innerHTML = pic(v.kind === 'trap' ? v.k : 'potion') + '<kbd>' + (i + 1) + '</kbd><i></i><b></b><small></small>';
    o.querySelector('i').textContent = '×' + v.n; o.querySelector('b').textContent = ITEMS[T.item].name; o.querySelector('small').textContent = T.key;
    o.addEventListener('pointerdown', (e) => e.stopPropagation());
    o.addEventListener('click', (e) => { e.stopPropagation(); if (performance.now() - openedAt > 350) api.pick(v, true); });       // not by the finger that opened it
    row.append(o);
  });
}
let flashT = 0;
/** 5 was pressed: the row shows for a moment, so one sees what was taken. */
export function flash() { show(true); flashT = 1.1; }
export const isOpen = () => open && flashT <= 0;
export function show(on) { flashT = 0; if (on && row) fill(); if (on && !open) openedAt = performance.now(); open = !!on; if (row) { row.hidden = !open; row.classList.toggle('on', open); } }
export function shake() { G.sys.ui?.itemDenied(); }
export function update(dt) {
  if ((slow -= dt) <= 0) { slow = 1; place(); }
  if (open && G.mode !== 'play') show(false);
  const v = api.view();
  if (capture) {
    const hide = !v.bun || v.hide || open || G.uiHold;
    if (capture.hidden !== !!hide) capture.hidden = !!hide;
    const text = v.buns ? 'Give bun · ' + v.left + 's' : 'No buns · craft more';
    if (!hide && capture.textContent !== text) capture.textContent = text;
  }
  if (open && row) fill();
  if (flashT > 0 && (flashT -= dt) <= 0) show(false);
  const root = document.documentElement.classList; root.toggle('belt-potion', v.half === 'potion'); root.toggle('belt-trap', v.half === 'trap');
}
