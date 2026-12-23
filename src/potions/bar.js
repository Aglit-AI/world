// potions/bar.js — the potion button (beside the skills, and among the thumb buttons on a phone) and the pale part of the health bars
// that shows healing on its way. Its own elements, put into the HUD that ui.js and touch.js build.
import { G, activeHeroId, heroStats, clamp01 } from '../core.js';

const CSS = `
.pot{position:relative;width:3.7em;height:3.7em;flex:none;padding:0;border:0;border-radius:.3em .9em .3em .9em;background:rgba(30,24,52,.72);box-shadow:0 0 0 1.5px rgba(255,248,234,.34);color:#fff8ea;cursor:pointer;pointer-events:auto;overflow:visible}
.pot svg{position:absolute;inset:14% 14% 16% 14%;width:72%;height:70%}.pot .liq{fill:var(--pc)}
.pot-cd{position:absolute;inset:0;border-radius:inherit;background:rgba(10,8,22,.74);transform-origin:top;transform:scaleY(0)}
.pot-t{position:absolute;inset:0;display:grid;place-items:center;font:700 1.15em var(--f-display);text-shadow:0 1px 3px #000}
.pot-n{position:absolute;right:-.3em;bottom:-.35em;min-width:1.35em;padding:.05em .25em;border-radius:3px;background:#1e1834;box-shadow:0 0 0 1px rgba(255,248,234,.4);font:700 .86em/1.25 var(--f-body);text-align:center}
.pot kbd{position:absolute;left:50%;top:-.75em;transform:translateX(-50%)}
.pot.none{opacity:.5}.pot.no{animation:lr-shake .3s ease}
.pot-nm{position:absolute;right:0;bottom:calc(100% + 1.2em);white-space:nowrap;text-align:right;font:700 .95em/1.2 var(--f-display);color:#fff8ea;text-shadow:0 1px 3px #000,0 0 6px rgba(20,16,40,.8);opacity:0;transition:opacity .2s;pointer-events:none}
.pot-nm small{display:block;font:500 .84em var(--f-body)}.pot.named .pot-nm{opacity:1}
.touch-on .hud-br>.pot,html.tc-on .hud-br>.pot{display:none}
.pot.tc-b{position:absolute;width:var(--w);height:var(--w);font-size:14px;overflow:visible}.pot.tc-b kbd{display:none}
@media (orientation:portrait){.pot.tc-b{--cx:var(--px);--cy:var(--py)}}
.vital-mend{position:absolute;inset:0;background:#8cf0a0;transform-origin:left center;transition:transform .14s ease-out}
.net-tag i{position:relative}.net-tag i s{position:absolute;inset:0;background:#d8ffd0;transform-origin:left center;transform:scaleX(0)}.net-tag i u{position:relative}
.flt.heal{font-size:1.45em;text-shadow:0 0 3px #0c3a1c,0 2px 0 #0c3a1c,0 0 9px rgba(20,60,30,.8)}`;
const PIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="liq" d="M7 14.5h10a5.2 5.2 0 1 1-10 0Z"/><path d="M10 3.2h4M10.6 3.2v5.2a6 6 0 1 0 2.8 0V3.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let api = null, slow = 0, named = 0, mend = null;
const btns = [];

function make(cls, vars) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'pot ' + cls; b.style.cssText = vars || '';
  b.innerHTML = PIC + '<span class="pot-cd"></span><span class="pot-t"></span><span class="pot-n"></span><kbd>Tab</kbd><span class="pot-nm"></span>';
  let hold = 0, turned = false;
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (e.button === 2) { api.next(1); return; } if (e.button) return; turned = false; try { b.setPointerCapture(e.pointerId); } catch { /* old browser */ }
    clearTimeout(hold); hold = setTimeout(() => { turned = true; api.next(1); }, 420); });
  b.addEventListener('pointerup', (e) => { e.preventDefault(); if (e.button) return; clearTimeout(hold); if (!turned) api.quick(); b.blur(); });
  b.addEventListener('pointercancel', () => clearTimeout(hold));
  b.addEventListener('contextmenu', (e) => e.preventDefault());
  const q = (s) => b.querySelector(s), r = { b, cd: q('.pot-cd'), t: q('.pot-t'), n: q('.pot-n'), nm: q('.pot-nm'), sig: '' };
  btns.push(r); return b;
}
export function init(a) { api = a; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); }
/** The HUD and the thumb buttons are built by others, later than this file. */
function place() {
  const br = document.querySelector('.L-hud .hud-br'), pad = document.querySelector('.L-hud .tc-pad'), bar = document.querySelector('.L-hud .vital-bar');
  if (br && !br.querySelector('.pot')) br.prepend(make(''));
  if (pad && !pad.querySelector('.pot')) pad.append(make('tc-b tc-potion', '--lx:284px;--ly:38px;--px:44px;--py:240px;--d:48px'));
  if (bar && !bar.querySelector('.vital-mend')) { mend = document.createElement('i'); mend.className = 'vital-mend'; bar.prepend(mend); }
}
export function flash() { named = 1.8; }
export function shake() { for (const r of btns) { r.b.classList.remove('no'); void r.b.offsetWidth; r.b.classList.add('no'); } }
export function update(dt) {
  if ((slow -= dt) <= 0) { slow = 1; place(); }
  if (named > 0) named -= dt;
  const v = api.view(), left = v.left > 0 ? Math.ceil(v.left) : 0, k = v.left > 0 ? Math.round(clamp01(v.left / v.cd) * 60) / 60 : 0;
  const hide = !v.any || v.hunting, sig = [v.id, v.n, left, k, hide, named > 0].join();
  for (const r of btns) {
    if (r.sig === sig) continue; r.sig = sig;
    r.b.style.display = hide ? 'none' : ''; r.b.style.setProperty('--pc', v.color); r.b.classList.toggle('none', !v.n); r.b.classList.toggle('named', named > 0);
    r.b.title = v.name + ': ' + v.note + ' (Tab; 5 or hold for the next)'; r.b.setAttribute('aria-label', v.name + ', ' + v.n + ' left');
    r.cd.style.transform = 'scaleY(' + k + ')'; r.t.textContent = left || ''; r.n.textContent = v.n;
    r.nm.textContent = v.name; const s = document.createElement('small'); s.textContent = v.note; r.nm.append(s);
  }
  if (mend) {
    const h = G.party.heroes[activeHeroId()], more = h && h.hp > 0 ? api.incoming('me') : 0;
    const to = more > 0 ? 'scaleX(' + Math.round(clamp01(h.hp / Math.max(1, heroStats(activeHeroId()).maxHp) + more) * 200) / 200 + ')' : 'scaleX(0)';
    if (mend._to !== to) { mend._to = to; mend.style.transform = to; }
  }
}
