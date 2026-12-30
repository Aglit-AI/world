import { direction } from '../../../../mechanics/controls/menu-keys.js';
// =============================================================================
// craft/panel.js - quick crafting and repair in one screen. Opens from the satchel, the forge, a cookpot or a camp, with ; or by touch.
// What can be made now stands first; everything else says what is missing and who drops it. "Yours" shows how worn each thing is.
// The list is craft/make.js, the rules craft/wear.js; this file only draws them and passes on what was pressed.
//   open({ tab?, key?, onClose? })   close()   isOpen()   wearBar(wear) -> html
// =============================================================================
import { G, emit, itemCount } from '../../../../core.js';
import { ITEMS, RARITY, WEAPONS } from '../../content/data.js';
import { ARMOR_PIECES } from '../../creatures/huntdata.js';
import { matName } from '../gearparts.js';
import { sourceOf } from '../gearsource.js';
import { rows, doMake, putOn } from './make.js';
import * as wear from './wear.js';

const TABS = [['all', 'Ready'], ['weapons', 'Weapons'], ['armour', 'Armour'], ['tools', 'Tools'], ['food', 'Food'], ['yours', 'Yours']];
const CSS = `
#craftui{position:fixed;inset:0;z-index:61;box-sizing:border-box;padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));background:rgba(6,5,12,.82);display:flex;align-items:center;justify-content:center;font:15px/1.45 var(--f-body);color:#f1e9d8}
#craftui *{box-sizing:border-box}
#craftui .cf{width:min(980px,100%);height:min(660px,100%);display:grid;grid-template:auto auto minmax(0,1fr)/minmax(0,1.05fr) minmax(0,1fr);background:rgba(14,11,26,.97);border-top:2px solid #ffc83a;box-shadow:0 18px 60px rgba(0,0,0,.6)}
#craftui .cf-top{grid-column:1/-1;display:flex;align-items:center;gap:12px;padding:6px 8px 6px 16px}
#craftui h2{margin:0;flex:1;font:600 19px var(--f-display);color:#ffe2a0}
#craftui button{font:15px var(--f-body);color:#f1e9d8;background:none;border:0;border-radius:0;cursor:pointer;min-height:44px}
#craftui button:focus-visible{outline:2px solid #ffc83a;outline-offset:-2px}
#craftui .cf-x{padding:0 14px;border:1px solid rgba(255,226,160,.3);color:#ffe2a0}
#craftui .cf-tabs{grid-column:1/-1;display:flex;overflow-x:auto;border-bottom:1px solid rgba(255,226,160,.16)}
#craftui .cf-tabs button{flex:1 0 auto;padding:0 12px;border-bottom:2px solid transparent;color:rgba(241,233,216,.72)}
#craftui .cf-tabs .on{color:#ffe2a0;border-bottom-color:#ffc83a}
#craftui .cf-list{overflow:auto;overscroll-behavior:contain;border-right:1px solid rgba(255,226,160,.12)}
#craftui .cf-row{display:grid;grid-template-columns:30px 1fr auto;align-items:center;gap:10px;width:100%;min-height:52px;padding:6px 14px 6px 12px;text-align:left;border-bottom:1px solid rgba(255,226,160,.07);border-left:3px solid transparent}
#craftui .cf-row.on{border-left-color:#ffc83a;background:rgba(255,200,58,.09)}
#craftui .cf-row b{display:block;font-weight:600}#craftui .cf-row small{display:block;font-size:13px;color:rgba(241,233,216,.7)}
#craftui .cf-row.no>svg,#craftui .cf-row.no b{opacity:.66}#craftui .cf-row em{font-style:normal;font-size:13px;color:#9bdc95}
#craftui .ic{width:28px;height:28px}
#craftui .cf-det{display:flex;flex-direction:column;min-height:0}
#craftui .cf-say{flex:1;overflow:auto;overscroll-behavior:contain;padding:14px 18px}
#craftui .cf-nm{font:600 20px var(--f-display);color:var(--rc,#ffe2a0)}
#craftui .cf-dim{color:rgba(241,233,216,.72);font-size:14px}
#craftui .cf-need{margin:14px 0 0;padding:0;list-style:none}
#craftui .cf-need li{display:grid;grid-template-columns:24px 1fr auto;gap:2px 9px;align-items:center;padding:6px 0;border-top:1px solid rgba(255,226,160,.09)}
#craftui .cf-need .ic{width:24px;height:24px}#craftui .cf-need span{font-variant-numeric:tabular-nums}
#craftui .cf-need .short span{color:#ff9d85}#craftui .cf-need small{grid-column:2/-1;font-size:13px;color:rgba(241,233,216,.76)}
#craftui .cf-foot{padding:10px 18px 14px;border-top:1px solid rgba(255,226,160,.12)}
#craftui .cf-go{width:100%;min-height:46px;background:#ffc83a;color:#1a1326;font:600 16px var(--f-display)}
#craftui .cf-go:disabled{background:rgba(255,200,58,.2);color:rgba(241,233,216,.62);cursor:default}
#craftui .cf-go.two{margin-top:8px;background:none;border:1px solid #ffc83a;color:#ffe2a0}
#craftui .cf-note{min-height:20px;margin-bottom:6px;font-size:14px;color:rgba(241,233,216,.8)}#craftui .cf-note.ok{color:#9bdc95}#craftui .cf-note.bad{color:#ff9d85}
#craftui .cf-empty{padding:22px 18px;color:rgba(241,233,216,.76)}
.cw-bar{display:inline-block;width:88px;height:6px;margin-right:8px;background:rgba(255,226,160,.22);vertical-align:1px}.cw-bar s{display:block!important;height:100%;background:#8fd48a}.cw-bar.w1 s{background:#ffc83a}.cw-bar.w2 s{background:#ff7a5c}
.tile{position:relative}.tile>.cw-bar{position:absolute;left:12%;bottom:5px;width:76%;height:5px;margin:0;background:rgba(20,14,36,.55)}
@media (max-width:700px) and (orientation:portrait){#craftui .cf{grid-template:auto auto minmax(0,1fr) minmax(0,1fr)/minmax(0,1fr)}#craftui .cf-list{border-right:0;border-bottom:1px solid rgba(255,226,160,.2)}#craftui .cf-say{padding:10px 14px}#craftui .cf-foot{padding:8px 14px 10px}#craftui .cf-tabs button{padding:0 9px;font-size:14px}}
@media (max-height:480px){#craftui .cf-top{padding:2px 4px 2px 14px}#craftui h2{font-size:17px}#craftui .cf-say{padding:8px 14px}#craftui .cf-foot{padding:6px 14px 8px}#craftui .cf-need{margin-top:6px}#craftui .cf-row{min-height:46px}}
`;
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pic = (key, rarity, name) => (G.sys.ui && G.sys.ui.icon ? G.sys.ui.icon(key, (RARITY[rarity] || RARITY[1]).color, name) : '<i></i>');
/** Hood, coat and boots: the shared icon set has none, so they are drawn here with its classes. */
const PIECE = {
  crest: '<path class="a" d="M5 20v-7a7 7 0 0 1 14 0v7h-4.5v-5h-5v5z"/><path class="l" d="M12 6V2.5"/>',
  mantle: '<path class="a" d="M8 3.5h8l5 5-3 3.5-1-1V21H7V11l-1 1-3-3.5z"/><path class="l" d="M12 5v16"/>',
  treads: '<path class="a" d="M8 3h6v10c3 .5 6 2 6.5 6H8z"/><path class="l" d="M8 19v2h12.5v-2M8 8h6"/>',
};
const armourPic = (r) => { const p = ARMOR_PIECES[r.ref ? r.ref.id : r.key.slice(7)]; return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="--ic:' + (RARITY[r.rarity] || RARITY[1]).color + '">' + (PIECE[p && p.slot] || PIECE.crest) + '</svg>'; };
const rowPic = (r) => ((r.ref ? r.ref.kind === 'armour' : r.key.startsWith('armour:')) ? armourPic(r) : pic(iconOf(r), r.rarity, r.name));
const level = (w) => (w >= 0.9 ? 2 : w >= 0.75 ? 1 : 0);
export const wearBar = (w) => { const left = Math.round((1 - Math.min(1, Math.max(0, w || 0))) * 100); return '<i class="cw-bar w' + level(w) + '" title="' + left + '% left" role="img" aria-label="' + left + '% left"><s style="width:' + left + '%"></s></i>'; };
const wordOf = (w) => wear.wearWord(w) || (w > 0.01 ? 'In good shape.' : 'As new.');

let root = null, closedAt = -1e9, onClose = null, tab = 'all', pick = '', note = null, made = null, styled = false, back = null;
export const isOpen = () => !!root || performance.now() - closedAt < 250;
function style() { if (styled) return; styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
export { style };

const lacks = (r) => r.locked || 'Missing ' + r.missing.map(([id, n]) => n + ' ' + matName(id)).join(', ') + (r.glint > (G.inv.glint || 0) ? (r.missing.length ? ', ' : '') + (r.glint - (G.inv.glint || 0)) + ' glint' : '') + '.';
function listOf() {
  if (tab === 'yours') return wear.all().map((t) => ({ ...t, key: t.kind + ':' + t.key, ref: t }));
  const all = rows();
  return tab === 'all' ? all.filter((r) => r.can || r.again) : all.filter((r) => r.tab === tab);
}
const ICON = { rod: 'float', pick: 'anvil' };
const iconOf = (r) => (r.ref ? ICON[r.ref.key] || (r.ref.kind === 'armour' ? 'crest' : WEAPONS[r.ref.id].type) : r.icon);
function rowHtml(r) {
  const sub = r.ref ? wearBar(r.wear) + esc(wordOf(r.wear)) : r.again && !r.can ? 'Broken. ' + esc(lacks(r)) : r.can ? esc(r.note) : esc(lacks(r));
  return '<button class="cf-row' + (r.key === pick ? ' on' : '') + (r.ref || r.can ? '' : ' no') + '" data-c="pick" data-a="' + esc(r.key) + '" aria-current="' + (r.key === pick) + '">' + rowPic(r) + '<span><b>' + esc(r.name) + '</b><small>' + sub + '</small></span><em>' + (r.ref ? '' : r.again && r.can ? 'Make again' : r.can ? 'Ready' : '') + '</em></button>';
}
function needHtml(cost) {
  return '<ul class="cf-need">' + cost.map(([id, n]) => {
    const have = itemCount(id), it = ITEMS[id] || {}, short = have < n;
    return '<li class="' + (short ? 'short' : '') + '">' + pic(it.icon, it.rarity, it.name) + '<div>' + esc(matName(id)) + '</div><span>' + have + ' / ' + n + '</span>' + (short ? '<small>' + esc(sourceOf(id) || 'Found in the world.') + '</small>' : '') + '</li>';
  }).join('') + '</ul>';
}
const foot = (button) => '<div class="cf-foot"><div class="cf-note ' + (note ? (note.ok ? 'ok' : 'bad') : '') + '" role="status">' + esc(note ? note.text : '') + '</div>' + button + '</div>';
function detail(r) {
  if (!r) return '<div class="cf-empty">' + (tab === 'yours' ? 'Nothing here wears out yet. A starting weapon never breaks.' : tab === 'all' ? 'Nothing can be made yet. Pick up ore and clear a Gloomkin camp, then look again. The other pages show what everything takes.' : 'Nothing to make here yet.') + '</div>' + foot('');
  const rc = (RARITY[r.rarity] || RARITY[1]).color, head = '<div class="cf-nm" style="--rc:' + rc + '">' + esc(r.name) + '</div>';
  if (r.ref) {
    const cost = wear.repairCost(r.ref), can = cost.every(([id, n]) => itemCount(id) >= n), fire = wear.atFire();
    const why = !(r.wear > 0) ? 'It needs nothing now.' : !cost.length ? 'This cannot be repaired.' : !can ? 'Some materials are missing.' : !fire ? 'Repairs need a forge, a cookpot or a camp fire.' : '';
    return '<div class="cf-say">' + head + '<div class="cf-dim">' + wearBar(r.wear) + esc(wordOf(r.wear)) + '</div>' + (r.wear > 0 && cost.length ? '<div class="cf-dim" style="margin-top:12px">A repair takes</div>' + needHtml(cost) : '') +
      (r.wear > 0 && why ? '<p class="cf-dim">' + esc(why) + '</p>' : '') + '</div>' + foot('<button class="cf-go" data-c="mend"' + (r.wear > 0 && !why ? '' : ' disabled') + '>Repair</button>');
  }
  const give = made && made.key === r.key && (made.uid || made.piece) ? '<button class="cf-go two" data-c="give">Put it on</button>' : '';
  return '<div class="cf-say">' + head + '<div class="cf-dim">' + esc(r.note) + (r.gives > 1 ? ' Makes ' + r.gives + '.' : '') + (r.have ? ' You have ' + r.have + '.' : '') + '</div>' + (r.locked ? '<p>' + esc(r.locked) + '</p>' : '') + needHtml(r.cost) +
    (r.glint ? '<p class="cf-dim">Also ' + r.glint + ' glint. You have ' + (G.inv.glint || 0) + '.</p>' : '') + '</div>' + foot('<button class="cf-go" data-c="make"' + (r.can ? '' : ' disabled') + '>' + (r.again ? 'Make it again' : 'Make') + '</button>' + give);
}
function render(keep = true) {
  if (!root) return;
  const list = listOf(); let sel = list.find((r) => r.key === pick);
  if (!sel && made && made.key === pick) sel = rows().find((r) => r.key === pick);
  if (!sel) { sel = list[0]; pick = sel ? sel.key : ''; }
  const box = root.querySelector('.cf-list'), top = keep ? box.scrollTop : 0, say = root.querySelector('.cf-say'), st = keep && say ? say.scrollTop : 0;
  const act = root.contains(document.activeElement) ? document.activeElement : null, was = act && act.dataset.c ? [act.dataset.c, act.dataset.a] : null;
  root.querySelector('.cf-tabs').innerHTML = TABS.map(([id, n]) => '<button role="tab" aria-selected="' + (id === tab) + '" class="' + (id === tab ? 'on' : '') + '" data-c="tab" data-a="' + id + '">' + n + '</button>').join('');
  box.innerHTML = list.length ? list.map(rowHtml).join('') : '<div class="cf-empty">Nothing here.</div>'; box.scrollTop = top;
  root.querySelector('.cf-det').innerHTML = detail(sel);
  const s2 = root.querySelector('.cf-say'); if (s2) s2.scrollTop = st;
  if (was) { const b = [...root.querySelectorAll('[data-c="' + was[0] + '"]')].find((x) => (x.dataset.a || undefined) === was[1]); if (b && !b.disabled) b.focus({ preventScroll: true }); else root.focus({ preventScroll: true }); }
}
function settle(r) {
  if (!r) return;
  if (r.wait) note = { ok: true, text: 'Asking the world…' };
  else { note = { ok: r.ok, text: r.ok ? r.text || 'Done.' : r.why }; made = r.ok && (r.uid || r.piece) ? { ...r, key: pick } : made; }
  render();
}
/** Do the main thing of the chosen row. */
function go() {
  const b = root && root.querySelector('.cf-go'); if (!b || b.disabled) return;
  if (tab === 'yours') { const i = pick.indexOf(':'); settle(wear.repair(pick.slice(0, i), pick.slice(i + 1))); } else { made = null; settle(doMake(pick)); }
}
function onClick(e) {
  if (e.target === root) return close();
  const b = e.target.closest('[data-c]'); if (!b) return undefined;
  const c = b.dataset.c, a = b.dataset.a;
  if (c === 'close') return close();
  if (c === 'make' || c === 'mend') return go();
  if (c === 'give') { const r = putOn(made); note = r && r.ok === false ? { ok: false, text: r.reason || 'That did not work.' } : { ok: true, text: 'On it goes.' }; made = null; emit('save:request', {}); return render(); }
  note = made = null;
  if (c === 'tab') { tab = a; pick = ''; return render(false); }
  if (c === 'pick') { pick = a; render(); const s = root.querySelector('.cf-say'); if (s) s.scrollTop = 0; }
  return undefined;
}
function onKey(e) {
  if (!root || e.metaKey || e.ctrlKey || e.altKey) return;
  const d = direction(e);
  const k = !d ? e.key : d[0] ? (d[0]>0 ? 'ArrowRight':'ArrowLeft') : (d[1]>0 ? 'ArrowDown':'ArrowUp');
  let used = true;
  if (k === 'Escape' || e.code === 'Semicolon') close();
  else if (k === 'ArrowDown' || k === 'ArrowUp') { const l = listOf(), i = l.findIndex((r) => r.key === pick), n = l[Math.max(0, Math.min(l.length - 1, i + (k === 'ArrowDown' ? 1 : -1)))]; if (n) { pick = n.key; note = made = null; render(); const el = root.querySelector('.cf-row.on'); if (el) el.scrollIntoView({ block: 'nearest' }); } }
  else if (k === 'ArrowLeft' || k === 'ArrowRight') { const i = TABS.findIndex((t) => t[0] === tab); tab = TABS[(i + (k === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length][0]; pick = ''; note = made = null; render(false); }
  else if (k === 'Enter' && !(document.activeElement && root.contains(document.activeElement) && document.activeElement.dataset.c && document.activeElement.dataset.c !== 'pick')) go();
  else used = k !== 'Tab' && k !== 'Enter' && k !== ' ';              // the game hears nothing while this is open
  if (used) { e.preventDefault(); } e.stopPropagation();
}
export function open(o = {}) {
  if (root) return;
  style(); onClose = o.onClose || null; tab = o.tab || 'all'; pick = o.key || ''; note = made = null; back = document.activeElement;
  if (!o.tab && !rows().some((r) => r.can || r.again)) tab = 'weapons';
  root = document.createElement('div'); root.id = 'craftui'; root.tabIndex = -1; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Make and repair');
  root.innerHTML = '<div class="cf"><div class="cf-top"><h2>Make and repair</h2><button class="cf-x" data-c="close">Close</button></div><div class="cf-tabs" role="tablist"></div><div class="cf-list"></div><div class="cf-det"></div></div>';
  root.addEventListener('click', onClick);
  for (const ev of ['pointerdown', 'wheel', 'touchstart']) root.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  document.body.append(root); window.addEventListener('keydown', onKey, true);
  render(false); root.focus({ preventScroll: true });
}
export function close() {
  if (!root) return;
  window.removeEventListener('keydown', onKey, true); root.remove(); root = null; closedAt = performance.now();
  if (back && back.isConnected && back.focus) back.focus({ preventScroll: true });
  const f = onClose; onClose = null; if (f) f();
}
/** The server's answer to a question asked here (craft:done), or something changed underneath. */
export function heard(r) { if (root) { if (r) settle(r); else render(); } }
