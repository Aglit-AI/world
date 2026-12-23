// Wildlife journal (Wildlife team): one card per native hybrid, filled in the first time you meet it.
// Saved as quest flags 'wildlife.seen.<id>' so it rides along with the normal save. Open with
// G.sys.wildlife.journal.toggle() (the ui owner may give it a button or menu tab; see TEAMS.md Requests).
import { G, emit } from '../core.js';
import { BIOMES } from '../data.js';
import { KINDS } from './kinds.js';

const WAY = { tuck: 'hides inside itself', roll: 'rolls away', zigzag: 'zigzags off', slide: 'slides away on its belly', bound: 'leaps away', stampede: 'the whole herd runs', fly: 'takes to the air', dive: 'sinks out of sight' };

const FLAG = 'wildlife.seen.';
let root = null, grid = null, head = null, open = false, uiRoot = null;

function flags() { const q = G.quests; if (!q) return null; return q.flags || (q.flags = {}); }
export function seen(id) { const f = flags(); return !!(f && f[FLAG + id]); }
export function count() { let n = 0; for (const k of KINDS) if (seen(k.id)) n++; return n; }

/** First meeting: remember it, say so. Returns true only the first time. */
export function meet(k) {
  const f = flags(); if (!f || f[FLAG + k.id]) return false;
  f[FLAG + k.id] = 1;
  emit('toast', { text: 'New animal: ' + k.name + '! (' + count() + '/' + KINDS.length + ' in your wildlife journal)', kind: 'info' });
  emit('wildlife:met', { id: k.id, count: count() });
  if (open) fill();
  return true;
}

export function init(ctx) { uiRoot = ctx.uiRoot || document.body; }

const CSS = `
.wl-journal{position:absolute;inset:6% 8%;z-index:60;background:#fbf3e1;border:3px solid #241f3d;border-radius:18px;
  box-shadow:0 8px 0 #241f3d33;display:flex;flex-direction:column;font-family:inherit;color:#241f3d;pointer-events:auto}
.wl-journal header{display:flex;align-items:center;gap:12px;padding:14px 20px;border-bottom:3px dashed #241f3d33}
.wl-journal h2{margin:0;font-size:24px;flex:1}
.wl-journal button{font:inherit;background:#ffd36b;border:3px solid #241f3d;border-radius:12px;padding:4px 14px;cursor:pointer}
.wl-grid{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;padding:16px 20px}
.wl-card{background:#fffaf0;border:3px solid #241f3d;border-radius:14px;padding:10px 12px;min-height:118px}
.wl-card b{font-size:17px;display:block}
.wl-card i{font-size:12px;opacity:.7;display:block;margin-bottom:4px}
.wl-card p{margin:4px 0;font-size:13px;line-height:1.35}
.wl-card small{font-size:12px;color:#7a5a2e}
.wl-card.unk{background:#eee4cf;opacity:.75}
.wl-card.unk b{letter-spacing:3px}
@media (max-width:600px){.wl-journal{inset:3%}.wl-grid{grid-template-columns:1fr 1fr;gap:8px;padding:10px}.wl-card{padding:8px}}
`;

function make() {
  if (root) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  root = document.createElement('div'); root.className = 'wl-journal'; root.style.display = 'none';
  root.innerHTML = '<header><h2>Wildlife Journal</h2><span class="wl-n"></span><button type="button">Close</button></header><div class="wl-grid"></div>';
  head = root.querySelector('.wl-n'); grid = root.querySelector('.wl-grid');
  root.querySelector('button').onclick = () => toggle(false);
  root.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  window.addEventListener('keydown', e => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); toggle(false); } }, true);
  uiRoot.appendChild(root);
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function fill() {
  head.textContent = count() + ' / ' + KINDS.length + ' met';
  grid.innerHTML = KINDS.map(k => {
    const where = (BIOMES[k.biome] && BIOMES[k.biome].name) || k.biome;
    if (!seen(k.id)) return `<div class="wl-card unk"><b>???</b><i>${esc(where)}</i><p>Not met yet. Something rustles in the ${esc(where)}.</p></div>`;
    const tags = [k.small ? 'small' : '', k.swims ? 'swims' : '', k.night ? 'awake at night' : '', k.temper].filter(Boolean).join(' · ');
    return `<div class="wl-card"><b>${esc(k.name)}</b><i>${esc(where)} · ${esc(tags)}</i><p>${esc(k.line)}</p><p>Startled: ${esc(WAY[(k.flee || {}).style] || 'runs')}.</p>` +
      `<small>Likes: ${esc((k.food || []).join(', ').replace(/_/g, ' '))}${k.drop ? ' · Sheds: ' + esc(k.drop.name) : ''}</small></div>`;
  }).join('');
}

/** Show or hide the journal page. */
export function toggle(want) {
  make();
  open = want == null ? !open : !!want;
  root.style.display = open ? 'flex' : 'none';
  if (open) fill();
  G.uiHold = open; if (open && G.sys.input) G.sys.input.exitPointerLock();
  emit('wildlife:journal', { open });
  return open;
}
export function isOpen() { return open; }
