// =============================================================================
// craft/index.js - quick crafting, wear and breaking, put into the game: the key, the condition bar on the weapon button, the pieces
// that fly when something breaks, and the line that says what came back. main.js loads it on its own, as G.sys.craft.
//   openPanel({ tab, key })   isOpen()   tileBar(entry), detailHtml(entry), button()  for ui.js   canFish()  for fishing/index.js
// Rules: wear.js · numbers: table.js · recipes: recipes.js · the list: make.js · the screen: panel.js · the server: referee.js
// =============================================================================
import * as THREE from 'three';
import { G, on, emit, activeHeroId, weaponByUid } from '../../../../core.js';
import { forgeMaterials, matName, designId } from '../gearparts.js';
import { WEAPONS } from '../../content/data.js';
import * as wear from './wear.js';
import * as panel from './panel.js';
import { rows, doMake, putOn } from './make.js';

export { all, repair, thing, toolOf, slice, checkBreaks } from './wear.js';
export { rows, doMake } from './make.js';
export const isOpen = panel.isOpen;
let scene = null, slip = null, slipT = 0;
const ui = () => G.sys.ui;

/** Open the screen from play or from any open menu; from play the pause menu waits beneath it, so the hero stands still. */
export function openPanel(o = {}) {
  if (G.sys.real || panel.isOpen() || !ui()) return;
  if (G.mode === 'play') { ui().openMenu('pause'); if (G.mode !== 'menu') return; panel.open({ ...o, onClose: () => ui().closeMenu() }); }
  else if (G.mode === 'menu') panel.open({ ...o, onClose: () => { if (G.menu && ui().refreshMenu) ui().refreshMenu(); } });
}

// ---------------------------------------------------------------- bits of the menus (ui.js)
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
export const button = (tab = '') => '<button class="btn sm cw-open" data-craft="' + esc(tab) + '">Make and repair <kbd>;</kbd></button>';
export const tileBar = (e) => (e && e.kind === 'weapon' && wear.wears(e.inst) ? panel.wearBar(e.inst.wear) : '');
/** Condition and a way to the repair, for the bag and the forge. */
export function detailHtml(e) {
  if (!e || e.kind !== 'weapon') return '';
  if (!wear.wears(e.inst)) return '<p class="fine">A starting weapon. It never breaks.</p>';
  const w = e.inst.wear || 0;
  return '<p class="fine">' + panel.wearBar(w) + esc(wear.wearWord(w) || (w > 0.01 ? 'In good shape.' : 'As new.')) + '</p>' + (w > 0 ? '<button class="btn sm" data-craft="yours" data-key="weapon:' + e.inst.uid + '">Repair</button> ' : '');
}

// ---------------------------------------------------------------- the condition of the weapon in hand
/** The bar sits on the attack button (mouse and touch) and on the weapon button. Those are drawn again now and then, so it is put back when it is gone. */
function handBar() {
  if (G.mode !== 'play') return;
  const h = G.party.heroes[activeHeroId()], w = h && weaponByUid(h.weapon), worn = wear.wears(w), v = worn ? w.wear || 0 : 0;
  const spots = document.querySelectorAll('.L-hud .arm-b,.L-hud .tm-attack,.L-hud .tc-attack'), list = spots.length ? spots : document.querySelectorAll('.L-hud .hud-br');
  for (const b of list) {
    let c = b.querySelector(':scope>.cw-hand');
    if (!worn) { if (c) c.remove(); continue; }
    if (!c) { c = document.createElement('i'); c.className = 'cw-hand' + (spots.length ? '' : ' alone'); c.append(document.createElement('s')); b.append(c); }
    const left = Math.round((1 - v) * 100); if (c.dataset.v === String(left)) continue;
    c.dataset.v = left; c.title = WEAPONS[w.id].name + ': ' + left + '% left'; c.firstChild.style.width = left + '%';
    c.classList.toggle('w1', left <= 25 && left > 10); c.classList.toggle('w2', left <= 10);
  }
}
const CSS = `
[data-craft] kbd{margin-left:.4em}.cw-open{margin:.5em 0 .6em}html.tc-on [data-craft] kbd{display:none}
.cw-hand{position:absolute;left:10%;right:10%;bottom:-9px;height:5px;background:rgba(20,14,36,.75);box-shadow:0 0 0 1px rgba(255,248,234,.35);pointer-events:none}.cw-hand s{display:block;height:100%;background:#8fd48a;transition:width .3s}
.tm-attack>.cw-hand{left:3px;right:3px;top:3px;bottom:auto}.tc-attack>.cw-hand{left:24%;right:24%;bottom:13px}
.cw-hand.w1 s{background:#ffc83a}.cw-hand.w2 s{background:#ff7a5c}.cw-hand.w2{animation:cw-warn 1.1s ease-in-out infinite}.cw-hand.alone{left:auto;right:0;width:4em;bottom:-12px}
@keyframes cw-warn{50%{box-shadow:0 0 0 3px rgba(255,122,92,.75)}}@media (prefers-reduced-motion:reduce){.cw-hand.w2{animation:none;box-shadow:0 0 0 2px #ff7a5c}}
.cw-slip{position:fixed;z-index:40;left:50%;top:max(17%,calc(env(safe-area-inset-top) + 70px));transform:translateX(-50%);width:max-content;max-width:min(430px,calc(100vw - 24px));padding:12px 14px 12px 16px;display:flex;align-items:center;gap:14px;background:rgba(14,11,26,.94);border-left:3px solid #ff7a5c;color:#f1e9d8;font:15px/1.4 var(--f-body);animation:cw-in .22s ease-out}
.cw-slip b{display:block;font:600 17px var(--f-display);color:#ffe2a0}.cw-slip kbd{margin-left:.5em}html.tc-on .cw-slip kbd{display:none}.cw-slip button{flex:none;min-height:44px;padding:0 14px;border:0;border-radius:0;background:#ffc83a;color:#1a1326;font:600 15px var(--f-display);cursor:pointer}
@keyframes cw-in{from{opacity:0;margin-top:-10px}}
@media (max-height:480px){.cw-slip{top:58px}}`;

// ---------------------------------------------------------------- the break itself
const bits = [];
/** The thing goes to pieces in the hero's hand: a few shards in the colours of what it was made of. */
function shatter(e) {
  if (!scene || !G.player) return;
  const P = G.player.pos, mats = forgeMaterials(), cost = e.refund.length ? e.refund : [['skyiron_ore', 1]];
  const geo = new THREE.TetrahedronGeometry(0.1), n = 14, skins = cost.map(([id]) => new THREE.MeshBasicMaterial({ color: (mats[id] && mats[id].tint) || '#c9ccd6' }));
  const box = new THREE.Group(); box.position.set(P.x + Math.sin(G.player.yaw) * 0.45, P.y + 1.15, P.z + Math.cos(G.player.yaw) * 0.45);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, skins[i % skins.length]), a = i / n * Math.PI * 2; m.scale.set(0.5 + (i % 3) * 0.35, 0.4, 1 + (i % 4) * 0.5);
    m.userData.v = [Math.cos(a) * (1 + (i % 3) * 0.6), 2.4 + (i % 5) * 0.45, Math.sin(a) * (1 + (i % 3) * 0.6)]; m.userData.r = 5 + i % 6; box.add(m);
  }
  scene.add(box); bits.push({ box, geo, skins, t: 0, floor: P.y - box.position.y + 0.05 });
  if (G.sys.fx) G.sys.fx.spawn('hitSpark', { x: box.position.x, y: box.position.y, z: box.position.z, heavy: true, crit: false, color: '#ffe2a0' });
}
export function update(dt) {
  for (let i = bits.length - 1; i >= 0; i--) {
    const b = bits[i]; b.t += dt;
    for (const m of b.box.children) { const v = m.userData.v; v[1] -= 9.8 * dt; m.position.x += v[0] * dt; m.position.z += v[2] * dt; m.position.y += v[1] * dt; if (m.position.y < b.floor) { m.position.y = b.floor; v[1] *= -0.35; v[0] *= 0.6; v[2] *= 0.6; m.userData.r *= 0.5; } m.rotation.x += m.userData.r * dt; m.rotation.z += m.userData.r * dt * 0.7; if (b.t > 1.3) m.scale.multiplyScalar(Math.max(0, 1 - dt * 6)); }
    if (b.t > 1.9) { scene.remove(b.box); b.geo.dispose(); for (const s of b.skins) s.dispose(); bits.splice(i, 1); }
  }
}
function hideSlip() { clearTimeout(slipT); if (slip) slip.remove(); slip = press = null; }
function broke(e) {
  if (e.held || e.kind !== 'weapon') shatter(e);
  wear.sound('break'); hideSlip();
  const p = e.pattern, key = p.kind === 'weapon' ? (p.design ? 'design:' + designId(p.design) : (rows().find((r) => r.key === 'beast:' + p.id) || { key: 'weapon:' + p.id }).key) : p.kind + ':' + p.id;
  const row = rows().find((r) => r.key === key), t = document.createElement('div'), h = document.createElement('b'), b = document.createElement('button');
  slip = document.createElement('div'); slip.className = 'cw-slip'; slip.setAttribute('role', 'status');
  h.textContent = 'Your ' + e.name + ' broke.'; t.append(h, 'Back in your bag: ' + (e.refund.map(([id, n]) => n + ' ' + matName(id)).join(', ') || 'nothing') + '.'); slip.append(t);
  if (row) {
    b.type = 'button'; b.textContent = row.can ? 'Make it again' : 'What it takes'; const k = document.createElement('kbd'); k.textContent = ';'; b.append(k); slip.append(b);
    b.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    press = () => {
      hideSlip(); if (!row.can) return openPanel({ tab: row.tab, key });
      again = true; const r = doMake(key); if (!r.wait) remade(r); return undefined;
    };
    b.addEventListener('click', press);
  }
  document.body.append(slip); slipT = setTimeout(hideSlip, 12000);
}
let again = false, press = null;      // press: what the button on the slip does, also on ; because the mouse is held by the camera in play
/** One press after a break: made, and back in the same hands. */
function remade(r) { if (!again) return; again = false; if (r.ok) putOn(r); emit('toast', { text: r.ok ? r.text : r.why, kind: r.ok ? 'info' : 'warn' }); }

/** Fishing needs a rod. Every journey starts with one; when it breaks the next is a few masks and straws away. */
export function canFish() {
  if (wear.toolOf('rod')) return true;
  emit('toast', { text: 'You need a fishing rod. Make one from cracked masks and wheat with ;.', kind: 'warn' });
  return false;
}

export function init(ctx = {}) {
  scene = ctx.scene || null;
  wear.init(); panel.style();
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  on('gear:broke', (e) => { broke(e); panel.heard(); });
  on('craft:done', (r) => { remade(r); panel.heard(r); });
  on('mode:changed', () => { if (G.mode === 'title') hideSlip(); });
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-craft]'); if (b) { e.preventDefault(); openPanel({ tab: b.dataset.craft || undefined, key: b.dataset.key }); } });
  window.addEventListener('keydown', (e) => {
    if (G.sys.real || e.code !== 'Semicolon' || e.repeat || e.metaKey || e.ctrlKey || e.altKey || G.uiHold || (G.mode !== 'play' && G.mode !== 'menu')) return;
    const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    if (G.sys.forgeUi && G.sys.forgeUi.isOpen()) return;
    e.preventDefault(); if (press && G.mode === 'play') press(); else openPanel();
  });
  setInterval(() => { if (G.party && G.party.heroes) handBar(); }, 200);
}
