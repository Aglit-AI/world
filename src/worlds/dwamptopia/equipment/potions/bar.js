// Healing in progress is shown as the pale part of the health bar.
import { G, activeHeroId, heroStats, clamp01 } from '../../../../core.js';

const CSS = `
.vital-mend{position:absolute;inset:0;background:#8cf0a0;transform-origin:left center;transition:transform .14s ease-out}
.net-tag i{position:relative}.net-tag i s{position:absolute;inset:0;background:#d8ffd0;transform-origin:left center;transform:scaleX(0)}.net-tag i u{position:relative}
.flt.heal{font-size:1.45em;text-shadow:0 0 3px #0c3a1c,0 2px 0 #0c3a1c,0 0 9px rgba(20,60,30,.8)}`;
let api = null, mend = null;
export function init(a) { api = a; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); }
export function shake() { G.sys.ui?.itemDenied(); }
export function update() {
  if (!mend?.isConnected) {
    const bar = document.querySelector('.L-hud .vital-bar');
    if (!bar) return;
    mend = document.createElement('i'); mend.className = 'vital-mend'; bar.prepend(mend);
  }
  const h = G.party.heroes[activeHeroId()], more = h && h.hp > 0 ? api.incoming('me') : 0;
  const to = more > 0 ? 'scaleX(' + Math.round(clamp01(h.hp / Math.max(1, heroStats(activeHeroId()).maxHp) + more) * 200) / 200 + ')' : 'scaleX(0)';
  if (mend._to !== to) { mend._to = to; mend.style.transform = to; }
}
