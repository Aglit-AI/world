import { loadoutLock } from './loadout.js';
import { direction } from './menu-keys.js';
// =============================================================================
// Aglitica - weaponswap.js
// Changing the weapon while playing: X for the next one (with Shift the one before; X lets go while climbing, gliding or flying), Shift + wheel, or the weapon button (press: the next one, hold: choose).
// Offered are the weapon in hand and, of every type, the spare one this hero carried last, else the strongest spare. In a single-character journey the other heroes can lend their gear. Changes require a waypoint and a break from combat.
// quests.js equipWeapon does the change, arms.js and player.js the rest.
// =============================================================================
import { G, on, activeHeroId, weaponByUid, weaponAtk, equippedBy, emit } from './core.js';
import { WEAPONS, RARITY } from './data.js';
import { weaponTypes, knownType } from './arms.js';

const GAP = 450, WAIT = 900, SHOW = 1900;                  // ms: between two changes, rapid presses are buffered, the names stay up
const PIC = {
  broom: '<path d="M20 3L10 13M7 12l5 5-5 5-5-5z"/>',
  hammer: '<path d="M4 7l5-5 12 12-5 5zM2 19l9-9 3 3-9 9z"/>',
  sword: '<path d="M20 4l-1 4.5-8.500 8.500-3-3L16 5.500zM5.500 12.500l6 6M8.500 15.500 4 20"/>',
  bow: '<path d="M7 3c10 1.500 12 7 12 9s-2 7.500-12 9M7 3v18M3 12h16M16.500 9.500 19 12l-2.500 2.500"/>',
  focus: '<circle cx="12" cy="12" r="4.200"/><path d="M3 15C6 7 17 4 21 9M21 9c1.500 4-8 10-14 9.500"/>',
  spear: '<path d="M3.500 20.500 15 9M21.500 2.500l-2.600 7-4.600.200.200-4.600z"/>',
  glaive: '<path d="M4 20 14 10M12 5c4-2.500 8-.5 8.500 5-3-1.200-5-.5-6.500 1.500L10.500 8c1.500-1 1.800-2 1.500-3z"/>',
};
const pic = (type) => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (PIC[type] || PIC.sword) + '</svg>';
const CSS = `
.arm-b{position:relative;width:3.7em;height:3.7em;flex:none;padding:0;border:0;border-radius:.9em .3em .9em .3em;background:rgba(30,24,52,.72);box-shadow:0 0 0 1.5px rgba(255,248,234,.34);color:#fff8ea;cursor:pointer;pointer-events:auto;touch-action:none}
.arm-b>svg{position:absolute;inset:18%;width:64%;height:64%}
.arm-b.lone{opacity:.5}.arm-b.no{animation:lr-shake .3s ease}
.touch-on .hud-br>.arm-b,html.tc-on .hud-br>.arm-b{display:none}
.arm-b.tc-b{position:absolute;width:var(--w);height:var(--w);font-size:14px;overflow:visible}.arm-b.tc-b kbd{display:none}
.arm-s{position:absolute;right:1.300em;bottom:8.400em;display:none;flex-direction:column;align-items:stretch;gap:3px;pointer-events:auto;z-index:6}
.arm-s.on{display:flex}html.tc-on .arm-s{right:calc(var(--tc-sr,0px) + 12px);bottom:auto;top:26%}html.tc-on.tc-left .arm-s{right:auto;left:12px}
.arm-s button{display:flex;align-items:center;gap:.55em;min-height:2.500em;max-width:17em;padding:.2em .8em .2em .5em;border:0;border-left:3px solid var(--rc);background:rgba(24,19,42,.8);color:#fff8ea;font:600 .95em var(--f-body);text-align:left;cursor:pointer}
html.tc-on .arm-s button{min-height:44px}.arm-s svg{width:1.500em;height:1.500em;flex:none}.arm-s span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.arm-s small{margin-left:auto;padding-left:.8em;opacity:.8}
.arm-s button[aria-current=true]{background:#fff8ea;color:#1e1834}`;

const last = {};                                           // hero -> { type: uid } carried in this session
const btns = []; let selecting = false, strip = null, wish = null, nextT = 0, hideT = 0, sig = '', stripSig = '';
const now = () => performance.now();
const mayUse = () => G.mode === 'play' && !G.uiHold && !(G.sys.home && G.sys.home.tending) && !(G.sys.carry && G.sys.carry.state && G.sys.carry.state());
const holdsOn = () => { const p = G.player; return p.state === 'climb' || p.state === 'glide' || !!(p.climb && p.climb.on); };      // there X lets go (player.js)
const typeOf = (w) => WEAPONS[w.id] && WEAPONS[w.id].type;

/** What this hero can change to, one weapon a type, the one in hand among them. */
export function choices(id = activeHeroId()) {
  const h = G.party.heroes[id]; if (!h) return [];
  const mine = weaponByUid(h.weapon), out = [];
  for (const type of weaponTypes()) {
    if (mine && typeOf(mine) === type) { out.push(mine); continue; }
    const pool = G.inv.weapons.filter(w => typeOf(w) === type);
    const free = pool.filter(w => !equippedBy(w.uid));
    if (!free.length && G.party.members.length === 1) free.push(...pool);
    if (!free.length) continue;
    out.push(free.find((w) => last[id] && last[id][type] === w.uid) || free.reduce((a, b) => (weaponAtk(b) > weaponAtk(a) ? b : a)));
  }
  return out;
}
function change(uid) {
  const id = activeHeroId(), h = G.party.heroes[id]; if (!h || h.weapon === uid) return true;
  const lock = loadoutLock();
  if (lock) { wish = null; refuse(lock); return false; }
  if (now() < nextT) { wish = { uid, id, until: now() + WAIT }; return true; }
  wish = null; nextT = now() + GAP;
  const r = G.sys.quests.equipWeapon(id, uid);
  if (r && r.ok) { hideT = now() + SHOW; draw(); return true; }
  refuse(r && r.reason); return false;
}
function refuse(text) { for (const b of btns) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } if (text) emit('toast', { text, kind: 'warn' }); }
/** The next (1) or the one before (-1). Rapid presses count on from the weapon already asked for. */
export function step(by = 1) {
  if (!mayUse()) return;
  const lock = loadoutLock(); if (lock) return refuse(lock);
  const list = choices(); if (list.length < 2) return refuse('No spare weapon in the satchel. Heroes can trade theirs in the hero screen.');
  const at = list.findIndex((w) => w.uid === (wish && wish.id === activeHeroId() ? wish.uid : G.party.heroes[activeHeroId()].weapon));
  change(list[(at + by + list.length) % list.length].uid);
}
function button(cls, vars) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'arm-b ' + cls; b.style.cssText = vars || '';
  let t = 0, held = false;
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (e.button) return; held = false; clearTimeout(t); t = setTimeout(() => { if (mayUse() && !loadoutLock()) { held = true; selecting = true; hideT = now() + 5000; draw(); } }, 380); });
  b.addEventListener('pointerup', (e) => { e.preventDefault(); if (e.button) return; clearTimeout(t); if (!held) step(1); b.blur(); });
  b.addEventListener('pointercancel', () => clearTimeout(t)); b.addEventListener('contextmenu', (e) => e.preventDefault());
  btns.push(b); sig = ''; return b;
}
/** The HUD and the thumb buttons are built by others, later than this file. */
function place() {
  const hud = document.querySelector('.L-hud'), br = hud && hud.querySelector('.hud-br'), pad = hud && hud.querySelector('.tc-pad');
  if (br && !br.querySelector('.arm-b')) br.prepend(button(''));
  if (pad && !pad.querySelector('.arm-b')) pad.append(button('tc-b tc-arm', '--lx:284px;--ly:94px;--px:98px;--py:278px;--d:44px'));
  if (hud && !strip) { strip = document.createElement('div'); strip.className = 'arm-s'; strip.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); const b = e.target.closest('button'); if (b && mayUse()) change(+b.dataset.uid); }); hud.append(strip); }
}
function draw() {
  const id = activeHeroId(), h = G.party.heroes[id], w = h && weaponByUid(h.weapon); if (!w || !WEAPONS[w.id]) return;
  const lock = loadoutLock(), list = lock ? [] : choices(id), show = !lock && mayUse() && now() < hideT, type = typeOf(w), s = [id, w.uid, list.length, lock].join();
  if (s !== sig) {
    sig = s;
    for (const b of btns) { b.innerHTML = pic(type) + '<kbd>1</kbd>'; b.classList.toggle('lone', list.length < 2); b.title = lock || WEAPONS[w.id].name + ' (1 to cycle, hold to choose)'; b.setAttribute('aria-label', WEAPONS[w.id].name + '. ' + (lock || 'Change weapon')); }
  }
  if (!strip) return;
  strip.classList.toggle('on', show); if (!show) { selecting = false; return; }
  const t = list.map((x) => x.uid).join() + ':' + w.uid; if (t === stripSig) return; stripSig = t;
  strip.replaceChildren(...list.map((x) => {
    const d = WEAPONS[x.id], b = document.createElement('button'), n = document.createElement('span'), a = document.createElement('small');
    b.type = 'button'; b.dataset.uid = x.uid; b.style.setProperty('--rc', (RARITY[d.rarity] || RARITY[1]).color); b.setAttribute('aria-current', x === w);
    b.innerHTML = pic(d.type); n.textContent = d.name; a.textContent = weaponAtk(x); b.append(n, a); return b;                      // a forged weapon's name is the player's own text
  }));
}
function remember() { for (const id in G.party.heroes) { const w = weaponByUid(G.party.heroes[id].weapon), t = w && typeOf(w); if (knownType(t)) (last[id] || (last[id] = {}))[t] = w.uid; } }
function tick() {
  if (!G.party || !G.party.heroes) return;
  if (wish) { if (wish.id !== activeHeroId() || now() > wish.until || !mayUse() || loadoutLock()) wish = null; else if (now() >= nextT) change(wish.uid); }
  if (G.mode === 'play') { place(); draw(); }
}
export function init() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  on('equip:changed', remember); on('game:start', () => { for (const k in last) delete last[k]; wish = null; remember(); });
  // A tap cycles as before. Hold X for directional picking. The brief
  // after-swap preview must never steal movement keys from the player.
  let timer;
  const finish = () => { clearTimeout(timer); if (selecting) { selecting=false; hideT=0; } };
  window.addEventListener('keyup',e=>{ if (e.code==='KeyX') finish(); });
  window.addEventListener('blur',finish);
  window.addEventListener('keydown',e=>{
    if (!selecting || !mayUse() || now()>=hideT || document.querySelector('.trp-row.on')) return;
    const d=direction(e);
    if (!d && e.key!=='Escape') return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!d) { finish(); return; }
    step(d[0]+d[1]); hideT=now()+5000;
  },true);
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'KeyX' || e.repeat || e.defaultPrevented || holdsOn() || e.metaKey || e.ctrlKey || e.altKey || !mayUse()) return;
    const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    e.preventDefault(); step(e.shiftKey ? -1 : 1);
    clearTimeout(timer);
    timer=setTimeout(()=>{ if (mayUse() && !loadoutLock() && choices().length>1) { selecting=true; hideT=now()+5000; draw(); } },380);
  });
  // Shift + wheel; plain wheel stays the camera's (input.js). Some systems turn it sideways while Shift is down.
  let turnT = 0;
  window.addEventListener('wheel', (e) => {
    if (!e.shiftKey || !mayUse() || !(e.target === G.three.canvas || document.pointerLockElement)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const d = e.deltaY || e.deltaX; if (!d || now() < turnT) return; turnT = now() + 220; step(d > 0 ? 1 : -1);
  }, { capture: true, passive: false });
  setInterval(tick, 80);
}
