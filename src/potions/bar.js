// Shared quick items and the segment of the health bar showing healing on its way.
import { G, activeHeroId, heroStats, clamp01 } from '../core.js';

const CSS = `
.pot .liq{fill:var(--pc)}
.pot-cd{position:absolute;inset:0;border-radius:inherit;background:rgba(10,8,22,.74);transform-origin:top;transform:scaleY(0)}
.pot-t{position:absolute;inset:0;display:grid;place-items:center;font:700 18px var(--f-display);text-shadow:0 1px 3px #000}
.pot.no{animation:lr-shake .3s ease}
.vital-mend{position:absolute;inset:0;background:#8cf0a0;transform-origin:left center;transition:transform .14s ease-out}
.net-tag i{position:relative}.net-tag i s{position:absolute;inset:0;background:#d8ffd0;transform-origin:left center;transform:scaleX(0)}.net-tag i u{position:relative}
.flt.heal{font-size:1.45em;text-shadow:0 0 3px #0c3a1c,0 2px 0 #0c3a1c,0 0 9px rgba(20,60,30,.8)}`;
// A single draught and a throwing flask have different silhouettes even without colour.
const flask = team => '<svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="#fff5de" stroke-width="1.7" stroke-linejoin="round">' +
  '<path fill="#d79655" d="M14 3h8v5h-8z"/><path fill="#e8fbff30" d="' +
  (team ? 'M14 8v5L6 26q-2 5 4 5h16q6 0 4-5l-8-13V8Z' : 'M14 8v5a10 10 0 1 0 8 0V8Z') +
  '"/><path class="liq" stroke="none" d="' +
  (team ? 'M13 19q5-2 10 0l5 8q1 2-2 2H10q-3 0-2-2Z' : 'M10 20q4-2 8 0t8 0a8.25 8.25 0 1 1-16 0Z') +
  '"/><path stroke-linecap="round" d="M12 8h12M12 11h11"/>' +
  (team ? '<path fill="#fff" stroke="none" d="M27 5l1.5 4.5L33 11l-4.5 1.5L27 17l-1.5-4.5L21 11l4.5-1.5Z"/><path d="M12 24l3-5" stroke-linecap="round"/>' :
    '<path d="M18 19v8m-4-4h8" stroke-width="2.7"/><path d="M11 19q1-2 3-3" stroke-linecap="round"/>') + '</svg>';
let api = null, slow = 0, mend = null;
const btns = [];

function make(team) {
  const b = document.createElement('button'), key = team ? '3' : '2';
  b.type = 'button'; b.className = team ? 'pot pot-team' : 'pot';
  b.setAttribute('aria-keyshortcuts', key);
  b.innerHTML = flask(team) + '<span class="pot-cd"></span><span class="pot-t"></span>' +
    '<span class="pot-n"></span><kbd>' + key + '</kbd><span class="item-tip"></span>';
  b.addEventListener('pointerdown', e => e.stopPropagation());
  b.addEventListener('click', e => { e.stopPropagation(); api.remedy(team); b.blur(); });
  const q = (s) => b.querySelector(s), r = { b, team, cd: q('.pot-cd'), t: q('.pot-t'), n: q('.pot-n'), nm: q('.item-tip'), sig: '' };
  btns.push(r); return b;
}
export function init(a) { api = a; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); }
/** The HUD is mounted later and can be rebuilt when switching worlds. */
function place() {
  for (let i = btns.length - 1; i >= 0; i--) if (!btns[i].b.isConnected) btns.splice(i, 1);
  const items = document.querySelector('.L-hud .hud-items'), bar = document.querySelector('.L-hud .vital-bar');
  if (items && !items.querySelector('.pot')) items.prepend(make(false), make(true));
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
