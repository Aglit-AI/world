// potions/bar.js — the potion button (beside the skills, and among the thumb buttons on a phone) and the pale part of the health bars
// that shows healing on its way. Its own elements, put into the HUD that ui.js and touch.js build.
import { G, activeHeroId, heroStats, clamp01 } from '../core.js';

const CSS = `
.pot{position:relative;width:3.7em;height:3.7em;flex:none;padding:0;border:0;border-radius:.3em .9em .3em .9em;background:rgba(30,24,52,.72);box-shadow:0 0 0 1.5px rgba(255,248,234,.34);color:#fff8ea;cursor:pointer;pointer-events:auto;overflow:visible}
.pot svg{position:absolute;top:5%;left:22%;width:56%;height:56%}
.pot-label,.trp-label{position:absolute;bottom:12%;left:0;right:0;text-align:center;color:#fff9eb;font:700 11px/1 var(--f-body);text-shadow:0 1px 3px #140e24;pointer-events:none}
.pot:not(.none){border:1px solid var(--pc)}
.pot .pot-t{bottom:25%}
.pot .pot-nm{padding:6px 8px;background:#221b38ed;border-radius:8px}
@media(hover:hover){.pot:hover .pot-nm{opacity:1}}
.pot .liq{fill:var(--pc)}
.pot-cd{position:absolute;inset:0;border-radius:inherit;background:rgba(10,8,22,.74);transform-origin:top;transform:scaleY(0)}
.pot-t{position:absolute;inset:0;display:grid;place-items:center;font:700 1.15em var(--f-display);text-shadow:0 1px 3px #000}
.pot-n{position:absolute;right:-.3em;bottom:-.35em;min-width:1.35em;padding:.05em .25em;border-radius:3px;background:#1e1834;box-shadow:0 0 0 1px rgba(255,248,234,.4);font:700 .86em/1.25 var(--f-body);text-align:center}
.pot kbd{position:absolute;left:50%;top:-.75em;transform:translateX(-50%)}
.pot.none{opacity:.5}.pot.no{animation:lr-shake .3s ease}
.pot-nm{position:absolute;right:0;bottom:calc(100% + 1.2em);white-space:nowrap;text-align:right;font:700 .95em/1.2 var(--f-display);color:#fff8ea;text-shadow:0 1px 3px #000,0 0 6px rgba(20,16,40,.8);opacity:0;transition:opacity .2s;pointer-events:none}
.pot-nm small{display:block;font:500 .84em var(--f-body)}
.touch-on .hud-br>.pot,html.tc-on .hud-br>.pot{display:none}
.pot.tc-b{position:absolute;width:var(--w);height:var(--w);font-size:14px;overflow:visible}.pot.tc-b kbd{display:none}
@media (orientation:portrait){.pot.tc-b{--cx:var(--px);--cy:var(--py)}}
.vital-mend{position:absolute;inset:0;background:#8cf0a0;transform-origin:left center;transition:transform .14s ease-out}
.net-tag i{position:relative}.net-tag i s{position:absolute;inset:0;background:#d8ffd0;transform-origin:left center;transform:scaleX(0)}.net-tag i u{position:relative}
.flt.heal{font-size:1.45em;text-shadow:0 0 3px #0c3a1c,0 2px 0 #0c3a1c,0 0 9px rgba(20,60,30,.8)}`;
const PIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="liq" d="M7 14.5h10a5.2 5.2 0 1 1-10 0Z"/><path d="M10 3.2h4M10.6 3.2v5.2a6 6 0 1 0 2.8 0V3.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let api = null, slow = 0, mend = null;
const btns = [];

function make(cls, vars, team = false) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'pot ' + cls; b.style.cssText = vars || '';
  b.innerHTML = PIC + '<span class="pot-cd"></span><span class="pot-t"></span><span class="pot-label">' +
    (team ? 'Team' : 'Heal') + '</span><span class="pot-n"></span><kbd>' + (team ? ']' : '[') + '</kbd><span class="pot-nm"></span>';
  b.addEventListener('pointerdown', e => e.stopPropagation());
  b.addEventListener('click', e => { e.stopPropagation(); api.remedy(team); b.blur(); });
  const q = (s) => b.querySelector(s), r = { b, team, cd: q('.pot-cd'), t: q('.pot-t'), n: q('.pot-n'), nm: q('.pot-nm'), sig: '' };
  btns.push(r); return b;
}
export function init(a) { api = a; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); }
/** The HUD and the thumb buttons are built by others, later than this file. */
function place() {
  for (let i = btns.length - 1; i >= 0; i--) if (!btns[i].b.isConnected) btns.splice(i, 1);
  const br = document.querySelector('.L-hud .hud-br'), pad = document.querySelector('.L-hud .tc-pad'), bar = document.querySelector('.L-hud .vital-bar');
  if (br && !br.querySelector('.pot')) br.prepend(make(''), make('pot-team', '', true));
  if (pad && !pad.querySelector('.pot')) pad.append(
    make('tc-b tc-potion', '--lx:284px;--ly:38px;--px:44px;--py:240px;--d:48px'),
    make('tc-b tc-flask', '--lx:338px;--ly:94px;--px:44px;--py:296px;--d:48px', true));
  if (bar && !bar.querySelector('.vital-mend')) { mend = document.createElement('i'); mend.className = 'vital-mend'; bar.prepend(mend); }
}
export function shake() { for (const r of btns) { r.b.classList.remove('no'); void r.b.offsetWidth; r.b.classList.add('no'); } }
export function update(dt) {
  if ((slow -= dt) <= 0) { slow = 1; place(); }

  const self = api.view(api.healing()), team = api.view('petalflask');
  for (const r of btns) {
    const v = r.team ? team : self, left = Math.ceil(v.left), k = Math.round(clamp01(v.left / v.cd) * 24) / 24;
    const sig = [v.id, v.n, left, k].join();
    if (r.sig === sig) continue;
    r.b.style.setProperty('--pc', v.color);
    r.b.classList.toggle('none', !v.n);
    r.cd.style.transform = 'scaleY(' + k + ')'; r.t.textContent = left || '';
    if (r.name !== v.id || r.n.textContent !== String(v.n)) {
      r.name = v.id; r.n.textContent = v.n;
      const text = r.team ? 'Throw toward hurt allies · +28% HP within 5 m' : v.note;
      r.b.title = v.name + ' · ' + text;
      r.b.setAttribute('aria-label', (r.team ? 'Team heal' : 'Heal') + ', ' + text + ', ' + v.n + ' left');
      r.nm.textContent = v.name;
      const note = document.createElement('small'); note.textContent = text; r.nm.append(note);
    }
    r.sig = sig;
  }
  if (mend) {
    const h = G.party.heroes[activeHeroId()], more = h && h.hp > 0 ? api.incoming('me') : 0;
    const to = more > 0 ? 'scaleX(' + Math.round(clamp01(h.hp / Math.max(1, heroStats(activeHeroId()).maxHp) + more) * 200) / 200 + ')' : 'scaleX(0)';
    if (mend._to !== to) { mend._to = to; mend.style.transform = to; }
  }
}
