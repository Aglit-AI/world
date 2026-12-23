// =============================================================================
// Aglit World — anime/titlepick.js (team Start)
// Choosing the first hero right on the title screen. The four heroes already stand on the meadow (titlecast.js); here they
// become selectable by click or touch (on the figures or on the small row under them), arrow keys and gamepad. The chosen
// one steps forward and waves. Under the row, one name field with the hero's own name filled in, so Enter is enough; Enter
// presses the first way in (Continue local, or sign-in when that is all there is). The opening then uses this choice and
// never asks again. With a saved journey the same row shows, the hero last played already chosen; picking another one
// continues that same journey as them (opening.js), nothing in the save is reset. If a hero's figure cannot be shown,
// the row still works and its line says so.
// Names follow wardrobe/name.js (same limit and cleaning as playing together) and are shown as plain text only.
// =============================================================================
import { G, on, emit, getBootSave, heightAt } from '../core.js';
import { HEROES, WORLD } from '../data.js';
import { cleanName, nameProblem, NAME_MAX } from '../wardrobe/name.js';

// left to right as the camera sees the title line-up (titlecast.js)
export const ORDER = ['tock', 'sorrel', 'maren', 'niv'];
const LINE = { sorrel: 'Sword and fire, up close.', maren: 'Glaive and briars, steady.', niv: 'Bow and frost, from afar.', tock: 'Orbs and storms, clever.' };
const STEP = 0.5;                                    // metres the chosen hero comes forward

const S = { sel: 1, edited: false, fresh: true, last: null, names: {}, checked: false, shown: false, pad: {}, down: null, t: 0, cast: null, layT: 0, lineT: 0 };
let box = null, as = null, row = null, line = null, input = null, msg = null, tag = null;

const CSS = `
body.tp-on .title-tip{display:none}
.tp{position:fixed;z-index:30;display:none;flex-direction:column;align-items:center;gap:6px;transform:translateX(-50%);font-family:var(--f-body);color:#efe7d6;pointer-events:auto}
.tp-row{display:flex;gap:4px}
.tp-h{all:unset;box-sizing:border-box;cursor:pointer;min-width:clamp(64px,8.4vw,96px);padding:6px 10px 7px;background:rgba(8,7,14,.7);border-top:2px solid rgba(255,255,255,.14);
  font-family:var(--f-display);font-size:clamp(14px,1.45vw,17px);text-align:center;transition:background .2s,border-color .2s}
.tp-h:hover{background:rgba(14,12,22,.85)}
.tp-h.sel{background:rgba(18,15,28,.94);border-top-color:var(--hc)}
.tp-h:focus-visible{outline:1px solid var(--hc)}
.tp-line{font-size:13px;text-shadow:0 1px 4px #000;min-height:1.3em;padding:3px 10px;background:rgba(8,7,14,.62)}
.tp-line b{font-family:var(--f-display);font-weight:600;color:var(--hc,#d9b25a);margin-right:6px}
.tp-as{all:unset;cursor:pointer;padding:4px 12px 5px;font-size:13px;background:rgba(8,7,14,.7)}
.tp-as:hover{background:rgba(18,15,28,.94)}
.tp-as:focus-visible{outline:1px solid var(--hc)}
.tp-name{display:flex;align-items:stretch;background:rgba(8,7,14,.78);border:1px solid rgba(255,255,255,.16)}
.tp-name label{padding:6px 9px;font-size:12px;opacity:.6;align-self:center}
.tp-name input{all:unset;box-sizing:border-box;width:11.5em;padding:6px 10px 6px 0;font-family:var(--f-display);font-size:16px;color:#fff3dc}
.tp-name:focus-within{border-color:var(--hc,#d9b25a)}
.tp-msg{font-size:12px;color:#ffb08a;min-height:1.2em;text-shadow:0 1px 4px #000}
.tp.saved .tp-name{display:none}
.tp-line.miss span{color:#ffb08a}
.tp-tag{position:fixed;z-index:30;display:none;transform:translate(-50%,-100%);padding:3px 10px;background:rgba(8,7,14,.72);border-bottom:2px solid var(--hc,#d9b25a);
  font-family:var(--f-display);font-size:15px;color:#fff3dc;pointer-events:none;white-space:nowrap}
`;

function build() {
  if (box || typeof document === 'undefined') return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  box = document.createElement('div'); box.className = 'tp';
  box.innerHTML = '<div class="tp-row" role="radiogroup" aria-label="First hero"></div><div class="tp-line"></div><button class="tp-as" type="button"></button>' +
    '<div class="tp-name"><label for="tp-in">Name</label><input id="tp-in" maxlength="' + NAME_MAX + '" autocomplete="off" spellcheck="false" enterkeyhint="go"></div><div class="tp-msg"></div>';
  document.body.appendChild(box);
  row = box.querySelector('.tp-row'); line = box.querySelector('.tp-line'); input = box.querySelector('input'); msg = box.querySelector('.tp-msg');
  for (let i = 0; i < ORDER.length; i++) {
    const d = HEROES[ORDER[i]], b = document.createElement('button');
    b.className = 'tp-h'; b.dataset.i = i; b.setAttribute('role', 'radio'); b.style.setProperty('--hc', d.colors.ui);
    b.textContent = d.name; row.appendChild(b);
  }
  row.addEventListener('click', (e) => { const b = e.target.closest('.tp-h'); if (b) select(+b.dataset.i, true); });
  as = box.querySelector('.tp-as'); as.addEventListener('click', () => { if (G.sys.shapes) G.sys.shapes.openPicker(); });
  input.addEventListener('input', () => { S.edited = input.value !== HEROES[ORDER[S.sel]].name; msg.textContent = ''; });
  input.addEventListener('keydown', (e) => {
    if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); e.stopPropagation(); go(); }
    else if (e.code === 'Escape') { input.blur(); }
  });
  tag = document.createElement('div'); tag.className = 'tp-tag'; document.body.appendChild(tag);
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('pointerdown', (e) => { S.down = { x: e.clientX, y: e.clientY }; }, true);
  window.addEventListener('pointerup', onPointerUp, true);
  // A name that cannot be used stops every way in, with one line saying why (a sign-in click included).
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.title-btns [data-act]');
    if (!b || !visible() || !S.fresh || b.dataset.act === 'settings') return;
    const p = nameProblem(input.value);
    if (p) { e.preventDefault(); e.stopPropagation(); msg.textContent = p; input.focus({ preventScroll: true }); }
  }, true);
}

/** True while the chooser is the thing on screen. */
function visible() {
  if (G.mode !== 'title' || typeof document === 'undefined') return false;
  const b = document.body;
  if (b.classList.contains('op-on') || b.classList.contains('menu-open') || b.classList.contains('shapes-open')) return false;
  const modal = document.querySelector('.L-modal.on');
  return !modal && !!S.cast;
}

function select(i, byPointer) {
  S.sel = (i + ORDER.length) % ORDER.length;
  const id = ORDER[S.sel], d = HEROES[id];
  if (row) row.querySelectorAll('.tp-h').forEach((b, k) => { b.classList.toggle('sel', k === S.sel); b.setAttribute('aria-checked', k === S.sel ? 'true' : 'false'); });
  if (line) { line.style.setProperty('--hc', d.colors.ui); line.innerHTML = '<b></b><span></span>'; line.firstChild.textContent = d.title; line.lastChild.textContent = LINE[id]; S.miss = null; }
  checkFigure();
  if (box) box.style.setProperty('--hc', d.colors.ui);
  if (input && !S.edited) input.value = d.name;
  if (msg) msg.textContent = '';
  const m = castOf(id);
  for (const c of S.cast || []) if (c.h && !c.mine) c.h.setFace(c === m ? 'happy' : 'neutral');
  if (m && m.h && !m.mine) { m.h.setAnim('wave', { once: true, restart: true }); m.back = 1.9; }
  emit('ui:hover', {});
  if (byPointer && S.fresh && input && !matchMedia('(pointer: coarse)').matches) input.focus({ preventScroll: true });
}
const castOf = (id) => (S.cast || []).find((c) => c.id === id) || null;
// A figure that has not appeared after the cast's patience (titlecast.js waits 14 s) is treated as not loading.
const missing = (id) => { const m = castOf(id); return (S.t > 15 || !(S.cast || []).some((c) => c.h)) && (!m || !m.h || !m.h.skin); };
function checkFigure() {
  if (!line || !line.lastChild) return;
  const id = ORDER[S.sel], miss = missing(id);
  if (S.miss === miss) return;
  S.miss = miss; line.classList.toggle('miss', miss);
  line.lastChild.textContent = miss ? 'Their figure did not load here. You can still choose them.' : LINE[id];
}

/** Enter, A on a pad: take the first way in the title offers. */
function go() {
  const p = S.fresh ? nameProblem(input.value) : '';
  if (p) { msg.textContent = p; return; }
  const btns = document.querySelector('.title-btns');
  const b = btns && (S.fresh ? btns.querySelector('[data-act="local"]') || btns.querySelector('[data-act="enter"]') : btns.querySelector('[data-act="enter"]') || btns.querySelector('[data-act="local"]')) || btns && btns.querySelector('[data-act="signin"]');
  if (b) b.click();
}

function onKey(e) {
  if (!visible()) return;
  const k = e.code, inField = document.activeElement === input;
  if (inField && (S.edited || (k !== 'ArrowLeft' && k !== 'ArrowRight'))) return;          // typing a name: keys are letters
  if (k === 'ArrowLeft' || k === 'KeyA') select(S.sel - 1);
  else if (k === 'ArrowRight' || k === 'KeyD') select(S.sel + 1);
  else if ((k === 'Enter' || k === 'NumpadEnter') && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('button,a,input,select'))) go();
  else return;
  e.preventDefault(); e.stopPropagation();
}

// A tap or click on one of the figures chooses them (not a drag, not on a button or field).
function onPointerUp(e) {
  if (!visible() || !S.down) return;
  if (Math.hypot(e.clientX - S.down.x, e.clientY - S.down.y) > 12) return;
  if (e.target.closest && e.target.closest('button,a,input,select,textarea,.tp,.title-card,.toasts')) return;
  const cam = G.three && G.three.camera; if (!cam) return;
  let best = -1, bd = 1e9;
  for (let i = 0; i < ORDER.length; i++) {
    const m = castOf(ORDER[i]); if (!m || !m.h || !m.h.root.visible) continue;
    const foot = toScreen(m.h.root.position, 0, cam), head = toScreen(m.h.root.position, 1.7, cam);
    if (!foot || !head) continue;
    const half = Math.max(28, (foot.y - head.y) * 0.22);
    if (e.clientY < head.y - 16 || e.clientY > foot.y + 12) continue;
    const dx = Math.abs(e.clientX - (foot.x + head.x) / 2);
    if (dx < half && dx < bd) { bd = dx; best = i; }
  }
  if (best >= 0) select(best, true);
}
function toScreen(p, up, cam) {
  cam.updateMatrixWorld();                                                                       // the title camera moved this frame
  const v = p.clone(); v.y += up; v.project(cam);
  if (v.z > 1) return null;
  return { x: (v.x + 1) / 2 * window.innerWidth, y: (1 - v.y) / 2 * window.innerHeight };
}

function pollPad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const p = pads && Array.from(pads).find((x) => x && x.connected);
  if (!p) return;
  const b = (i) => !!(p.buttons[i] && p.buttons[i].pressed), ax = p.axes[0] || 0;
  const now = { a: b(0) || b(9), l: b(14) || b(4) || ax < -0.6, r: b(15) || b(5) || ax > 0.6 }, was = S.pad;
  S.pad = now;
  if (now.l && !was.l) select(S.sel - 1);
  if (now.r && !was.r) select(S.sel + 1);
  if (now.a && !was.a && was.a !== undefined) go();
}

/** What the saved journey says: the hero last played and their name, or null when there is none. */
function readSave() {
  S.checked = true; S.stale = false; S.shown = false; S.last = null; S.names = {};
  let d = null; try { d = getBootSave(); } catch (err) { d = null; }
  const p = d && d.party;
  if (!d) { S.fresh = true; return; }
  S.fresh = false;
  const id = p && Array.isArray(p.members) ? p.members[p.active | 0] || p.members[0] : null;
  for (const k of ORDER) { const h = p && p.heroes && p.heroes[k]; S.names[k] = (h && typeof h.name === 'string' && cleanName(h.name)) || HEROES[k].name; }
  if (id && HEROES[id]) S.last = { id, name: S.names[id] };
  const i = S.last ? ORDER.indexOf(S.last.id) : -1;
  if (i >= 0) S.sel = i;                                             // the hero last played is the one already chosen
}
on('mode:changed', (e) => { if (e && e.mode === 'title') S.checked = false; });
on('boot:ready', () => { S.checked = false; });
on('game:start', () => { S.stale = true; });                        // read again on the next title, not now: opening.js still asks chosen() on this start

/** Every title frame, from titlecast.update, while its line-up stands and the opening is not playing. */
export function update(dt, cast) {
  build(); if (!box) return;
  S.cast = cast; S.t += dt;
  if (!S.checked || S.stale) readSave();
  if (!S.shown) {                                                    // the save may have been read early by chosen(); the screen follows here
    S.shown = true; S.edited = false; box.classList.toggle('saved', !S.fresh);
    box.querySelector('.tp-row').setAttribute('aria-label', S.fresh ? 'First hero' : 'Continue as'); select(S.sel);
  }
  const show = visible(), fresh = S.fresh;
  box.style.display = show ? 'flex' : 'none';
  document.body.classList.toggle('tp-on', show);
  if (show) pollPad(); else S.pad = {};
  if (show && (S.lineT -= dt) <= 0) { S.lineT = 0.5; checkFigure(); const s = G.sys.shapes, c = s && s.chosenNext(); as.hidden = !s; as.style.display = s ? '' : 'none'; as.textContent = c ? 'Appears as ' + s.KIND[c.s].name : 'Be a creature instead'; }
  const forward = ORDER[S.sel];
  const c = WORLD.titleCam;
  for (const m of cast) {
    if (!m.h || m.mine) continue;
    const want = show && m.id === forward ? 1 : 0;
    m.fwd = (m.fwd || 0) + (want - (m.fwd || 0)) * Math.min(1, dt * 4);
    const x = c.x + m.x, z = c.z + m.z + (m.z < 0 ? STEP * 1.9 : STEP) * m.fwd, r = m.h.root;   // the back row comes up to the front
    r.position.set(x, heightAt(x, z), z);
    r.rotation.y = m.yaw * (1 - m.fwd);
  }
  // with a save: the saved name above the chosen hero
  const lm = !fresh && castOf(forward), nm = S.names[forward] || HEROES[forward].name;
  if (show && lm && lm.h && lm.h.root.visible && G.three && G.three.camera) {
    const s = toScreen(lm.h.root.position, 1.95, G.three.camera);
    if (s) { if (tag.textContent !== nm) tag.textContent = nm; tag.style.setProperty('--hc', HEROES[forward].colors.ui); tag.style.left = s.x + 'px'; tag.style.top = s.y + 'px'; tag.style.display = 'block'; }
  } else tag.style.display = 'none';
  if (show && (S.layT -= dt) <= 0) { S.layT = 0.3; layout(); }
}

// Under the line-up, and above the title buttons when they share the bottom of the screen (tall screens).
function layout() {
  const cam = G.three && G.three.camera; if (!cam) return;
  const c = WORLD.titleCam, m = castOf('sorrel');
  let s = null;                                                      // without the figures (none loaded) the row keeps to the right of the middle
  if (m && m.h) { const p = m.h.root.position.clone(); p.x = c.x + 0.44; s = toScreen(p, 0, cam); if (!s) return; }
  const W = window.innerWidth, H = window.innerHeight, bw = box.offsetWidth || 360;
  let x = Math.max(bw / 2 + 8, Math.min(W - bw / 2 - 8, s ? s.x : W * 0.6));
  let bottom = Math.max(H * 0.06, 16);
  const btns = document.querySelector('.title-btns'), r = btns && btns.getBoundingClientRect();
  if (r && r.width && W >= 720 && W > H) x = Math.min(W - bw / 2 - 8, Math.max(x, r.right + 24 + bw / 2));   // beside the title card
  else if (r && r.width && r.right > x - bw / 2 && r.left < x + bw / 2 && r.bottom > H * 0.5) bottom = H - r.top + 10;
  box.style.left = x + 'px'; box.style.bottom = bottom + 'px';
}

/** Off the title, or while the opening plays: nothing of the chooser on screen. */
export function hide() {
  if (!box || box.style.display === 'none' && tag.style.display === 'none') return;
  box.style.display = 'none'; tag.style.display = 'none'; document.body.classList.remove('tp-on'); S.pad = {};
}

/** The opening asks: who walks first and under what name. `fresh` is false on a title with a saved journey. */
export function chosen() {
  if (!S.checked) readSave();
  const id = ORDER[S.sel];
  if (!S.fresh) return { id, name: S.names[id] || HEROES[id].name, fresh: false, last: S.last ? S.last.id : null };
  const n = input ? cleanName(input.value) : '';
  return { id, name: n || HEROES[id].name, fresh: true };
}

G.sys.titlepick = { update, hide, chosen };
