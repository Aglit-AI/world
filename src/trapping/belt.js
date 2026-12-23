// trapping/belt.js - the trap button beside the potion and weapon buttons (among the thumb buttons on a phone), and the little row that opens
// while Tab or the button is held: traps, and the potions in the satchel. Its own elements, put into the HUD that ui.js and touch.js build. index.js decides what happens.
import { G } from '../core.js';
import { ITEMS } from '../data.js';
import { POTIONS } from '../potions/list.js';
import { TRAPS, TRAP_ITEMS } from './rules.js';

const CSS = `
.trp{position:relative;width:3.7em;height:3.7em;flex:none;padding:0;border:0;border-radius:.9em .3em .9em .3em;background:rgba(30,24,52,.72);box-shadow:0 0 0 1.5px rgba(255,248,234,.34);color:#fff8ea;cursor:pointer;touch-action:none}
.trp svg{position:absolute;inset:11%;width:78%;height:78%}.trp .a{fill:var(--tc)}
.trp-n{position:absolute;right:-.3em;bottom:-.35em;min-width:1.35em;padding:.05em .25em;border-radius:3px;background:#1e1834;box-shadow:0 0 0 1px rgba(255,248,234,.4);font:700 .86em/1.25 var(--f-body);text-align:center}
.trp>kbd{position:absolute;left:50%;top:-.75em;transform:translateX(-50%)}
.trp.none{opacity:.5}.trp.no{animation:lr-shake .3s ease}.trp.now{box-shadow:0 0 0 2.5px var(--tc),0 0 18px var(--tc);animation:trp-now 1s ease-in-out infinite}
@keyframes trp-now{50%{box-shadow:0 0 0 2.5px var(--tc),0 0 4px var(--tc)}}
.touch-on .hud-br>.trp,html.tc-on .hud-br>.trp{display:none}
.trp.tc-b{position:absolute;width:var(--w);height:var(--w);font-size:14px;overflow:visible}.trp.tc-b>kbd{display:none}
@media (orientation:portrait){.trp.tc-b{--cx:var(--px);--cy:var(--py)}}
.trp{pointer-events:auto}
.trp:not(.spr) .p svg,.trp-in .p svg{inset:3% 22% auto;width:56%;height:56%}
.trp-row{max-height:58vh;overflow-y:auto;overscroll-behavior:contain;padding:5px}
.trp-help{flex-basis:100%;padding:6px 10px;border-radius:10px;background:#201b35ef;font:600 14px/1.3 var(--f-body);color:#fff6df;text-align:center}
.trp-catch{position:absolute;left:50%;bottom:30%;transform:translateX(-50%);z-index:25;pointer-events:auto;background:#281e35ed;border:2px solid #ffd680;border-radius:25px;padding:11px 18px;color:#fff6d0;font:700 16px/1.25 var(--f-body);touch-action:manipulation}
.trp-catch[hidden]{display:none}
@media(orientation:portrait){.trp-catch{bottom:auto;top:34%}}
.trp-in .p svg{position:absolute}.trp-in .a{fill:var(--tc)}.trp-in.now{box-shadow:0 0 0 3px var(--tc),0 0 16px var(--tc)}.trp-in.none{opacity:.55}
.trp-row{position:absolute;left:50%;bottom:27%;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;width:max-content;max-width:min(94vw,760px);gap:9px;z-index:30;pointer-events:none;opacity:0;transition:opacity .12s}.trp-row.on{opacity:1;pointer-events:auto}
.trp-o{position:relative;width:min(142px,30vw);padding:12px 8px 11px;border:0;border-radius:14px 5px 14px 5px;background:rgba(24,18,44,.86);color:#fff8ea;text-align:center;font:600 16px/1.2 var(--f-body);cursor:pointer;touch-action:manipulation}
.trp-o svg{width:54px;height:54px;display:block;margin:0 auto 5px}.trp-o .a{fill:var(--tc)}.trp-o b{display:block;font:700 17px/1.15 var(--f-display)}.trp-o small{display:block;margin-top:3px;font:500 14px/1.25 var(--f-body);opacity:.86}
.trp-o i{position:absolute;right:9px;top:7px;font:700 17px var(--f-display)}.trp-o kbd{position:absolute;left:8px;top:8px}.trp-o.at{box-shadow:0 0 0 3px var(--tc)}.trp-o.none{opacity:.5}
html.tc-on .trp-o kbd{display:none}@media (max-width:560px){.trp-row{bottom:44%;gap:6px;max-height:50vh}.trp-o{padding:10px 4px;font-size:14px}.trp-o b{font-size:15px}.trp-o small{font-size:13px}}
@media (max-height:480px){.trp-row{bottom:auto;top:17%}}@media (prefers-reduced-motion:reduce){.trp.now{animation:none}}`;
const L = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
const PIC = {
  snare: '<path class="a" d="M17.6 6.2c1.7-2.4 3.6-2.6 4.4-2.4 0 2-1 3.8-3.3 4.1z"/><g ' + L + '><ellipse cx="11" cy="14" rx="8" ry="4.8"/><path d="M4.8 11.2c2 1.8 3.6 6.5 6.2 7.6M9 9.4c2 1.6 5 6 7.2 8M17.2 10.8c.7-1.6 1-3 .8-4.6"/></g>',
  pit: '<ellipse class="a" cx="12" cy="13" rx="9.2" ry="4.6"/><ellipse cx="12" cy="14" rx="6.4" ry="2.9" fill="#1c1420"/><g ' + L + '><path d="M5 13.4 15 9.6M8.6 16.8l10.6-3.2M9 4.2l3 3 3-3M12 2v5"/></g>',
  bun: '<path class="a" d="M3.500 14c0-4.600 3.700-7.500 8.500-7.500s8.500 2.900 8.500 7.500c0 2.800-3.500 4.500-8.500 4.500S3.500 16.800 3.500 14z"/><g ' + L + '><path d="M3.500 14c0-4.600 3.700-7.500 8.500-7.500s8.500 2.900 8.500 7.500c0 2.800-3.500 4.500-8.500 4.500S3.500 16.800 3.500 14zM12 6.500c0-1.800 1-3 2.600-3.300"/></g><circle cx="9" cy="10.500" r="1.200" fill="#e0526e"/><circle cx="13" cy="9.600" r="1.200" fill="#e0526e"/><circle cx="15.800" cy="12" r="1.200" fill="#e0526e"/>',
  net: '<path class="a" d="M4 18C4 9.5 7.6 5 12 5s8 4.5 8 13z" opacity=".55"/><g ' + L + '><path d="M4 18C4 9.5 7.6 5 12 5s8 4.5 8 13zM9 5.8C7.6 9 7.6 14 8.6 18M15 5.8c1.4 3.2 1.4 8.2.4 12.2M5.4 10.6h13.2M4.2 14.6h15.6"/></g>',
};
PIC.potion = '<path class="a" d="M7 14.500h10a5.200 5.200 0 1 1-10 0Z"/><g ' + L + '><path d="M10 3.200h4M10.600 3.200v5.200a6 6 0 1 0 2.800 0V3.200"/></g>';
const pic = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + PIC[k] + '</svg>';
let capture = null, api = null, openedAt = 0, slow = 0, row = null, open = false;
const btns = [];

function make(cls, vars) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'trp ' + cls; b.style.cssText = vars || ''; b.innerHTML = '<span class="p"></span><span class="trp-n"></span><kbd>Tab</kbd>';
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (e.button) return; try { b.setPointerCapture(e.pointerId); } catch { /* old browser */ } api.press(true); });
  b.addEventListener('pointerup', (e) => { e.preventDefault(); if (!e.button) api.release(true); b.blur(); });
  b.addEventListener('pointercancel', () => api.release(true, true)); b.addEventListener('contextmenu', (e) => e.preventDefault());
  b.addEventListener('click', e => { if (e.detail === 0) api.use(true); });
  btns.push({ b, p: b.querySelector('.p'), n: b.querySelector('.trp-n'), sig: '' }); return b;
}
export function init(a) { api = a; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); }
function place() {
  for (let i = btns.length - 1; i >= 0; i--) if (!btns[i].b.isConnected) btns.splice(i, 1);
  const hud = document.querySelector('.L-hud'), br = hud && hud.querySelector('.hud-br'), pad = hud && hud.querySelector('.tc-pad'); if (!hud) return;
  if (br && !br.querySelector('.trp:not(.spr)')) br.prepend(make(''));
  const theirs = pad && pad.querySelector('.tc-trap:not(.trp)');             // touch.js brings its own and calls press() and release(): it only gets the picture and the number
  if (theirs && !theirs.querySelector('.trp-n')) { const s = document.createElement('span'), n = document.createElement('span'), g = theirs.querySelector('.tc-g'); s.className = 'p'; n.className = 'trp-n'; if (g) g.remove(); theirs.classList.add('trp-in'); theirs.append(s, n); btns.push({ b: theirs, p: s, n, sig: '' }); }
  if (pad && !theirs && !pad.querySelector('.trp:not(.spr)')) pad.append(make('tc-b tc-trap', '--lx:284px;--ly:94px;--px:156px;--py:262px;--d:46px'));
  if (!row || !row.isConnected) {
    row = document.createElement('div'); row.className = 'trp-row'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Traps and potions');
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
export function show(on) { flashT = 0; if (on && row) fill(); if (on && !open) openedAt = performance.now(); open = !!on; if (row) row.classList.toggle('on', open); }
export function shake() { for (const r of btns) { r.b.classList.remove('no'); void r.b.offsetWidth; r.b.classList.add('no'); } }
export function update(dt) {
  if ((slow -= dt) <= 0) { slow = 1; place(); }
  if (open && G.mode !== 'play') show(false);
  const v = api.view(), k = v.bun ? 'bun' : v.k, n = v.bun ? v.buns : v.n, tint = v.bun ? '#ffc66e' : TRAPS[v.k].color, sig = [k, n, v.now, v.hide, v.laying, v.hunting].join();
  if (capture) {
    const hide = !v.bun || v.hide || open || G.uiHold;
    if (capture.hidden !== !!hide) capture.hidden = !!hide;
    const text = v.buns ? 'Give bun · ' + v.left + 's' : 'No buns · craft more';
    if (!hide && capture.textContent !== text) capture.textContent = text;
  }
  for (const r of btns) {
    if (r.sig === sig) continue; r.sig = sig;
    r.b.style.display = v.hide ? 'none' : ''; r.b.style.setProperty('--tc', tint); r.b.classList.toggle('none', !n); r.b.classList.toggle('bun', !!v.bun); r.b.classList.toggle('now', !!(v.now || v.bun));
    r.p.innerHTML = pic(k); r.n.textContent = n; const name = v.bun ? 'Hush Bun' : TRAP_ITEMS[TRAPS[v.k].item].name;
    if (!r.label) { r.label = document.createElement('span'); r.label.className = 'trp-label'; r.b.append(r.label); }
    r.label.textContent = v.bun ? 'Bun' : v.laying ? 'Setting' : 'Trap';
    const key = r.b.querySelector('kbd'); if (key) key.textContent = '\\';
    r.b.title = name + (v.bun ? ' · Feed the trapped creature' : ' · Tap to set, hold to choose');
    r.b.setAttribute('aria-label', r.b.title + ', ' + n + ' left');
  }
  if (open && row) fill();
  if (flashT > 0 && (flashT -= dt) <= 0) show(false);
  const root = document.documentElement.classList; root.toggle('belt-potion', v.half === 'potion'); root.toggle('belt-trap', v.half === 'trap');
}
