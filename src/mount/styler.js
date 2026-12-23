// =============================================================================
// Aglitica: mount/styler.js — "Your Cat Horse", the one easy page where a player makes their Cat Horse theirs.
// The real Cat Horse stands in the world with a panel beside it, like "Your slime" (pet/styler.js, whose page styles it
// shares through mount.css). Every change shows at once and is free; closing keeps it, "Undo" goes back.
// Mouse and touch: drag to turn, tap to pet it (it purrs). Keys: Q and E turn, Tab moves, Esc closes. Pad: B closes.
// =============================================================================
import * as THREE from 'three';
import { G, on, emit, setMode, heightAt } from '../core.js';
import { CHOICES, PRESETS, SIZE, NAME_MAX, COATS, EYE_COLORS, TACK_COLORS, cleanLook, cleanName, sameLook, randomLook } from './look.js';
import * as sfx from './sound.js';

const PAGES = [['coat', 'Coat'], ['face', 'Face'], ['mane', 'Mane & tail'], ['tack', 'Tack']];
let S = null, root = null, ui = {}, cur = null, before = null, page = 'coat', prevMode = 'play', onDone = null, relock = false;
let turn = 0, turnV = 0, idle = 0, since = 0, camYaw = 0, at = { x: 0, y: 0, z: 0 }, drag = null, heroModel = null, heroShown = true;
export let ready = false;
export const isOpen = () => !!S;

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const button = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', () => { idle = 0; fn(b); }); return b; };
const click = () => { const a = G.sys.audio; if (a && a.play) a.play('ui:click'); };

export function init() {
  if (root) return; ready = true;
  for (const f of ['../pet/pet.css', './mount.css']) { const css = el('link'); css.rel = 'stylesheet'; css.href = new URL(f, import.meta.url).href; document.head.append(css); }
  root = el('div'); root.id = 'cathorse'; root.hidden = true; const stage = el('div', 'pet-stage'), panel = el('section', 'pet-panel');
  const head = el('header'), name = el('input'); name.type = 'text'; name.maxLength = NAME_MAX; name.spellcheck = false; name.autocomplete = 'off'; name.setAttribute('aria-label', 'Name of your Cat Horse');
  name.addEventListener('input', () => { const n = cleanName(name.value, ''); if (n) change({ name: n }); }); name.addEventListener('blur', () => { name.value = cur ? cur.name : ''; });
  name.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.code === 'Enter' || e.code === 'Escape') { e.preventDefault(); name.blur(); } });
  head.append(name, button('pet-x', '×', () => close())); head.lastChild.setAttribute('aria-label', 'Close');
  const tabs = el('nav'); ui.tabs = PAGES.map(([id, text]) => { const b = button('', text, () => { click(); show(id); }); b.dataset.page = id; tabs.append(b); return b; });
  const body = el('div', 'pet-body'), foot = el('footer'), free = el('p', 'ch-free', 'Changing it is always free.');
  ui.undo = button('', 'Undo', () => { click(); change(before); show(page); });
  foot.append(button('', 'Surprise me', () => { click(); change(randomLook(cur)); show(page); }), ui.undo, button('main', 'Done', () => close()));
  panel.append(head, tabs, body, foot, free); root.append(stage, panel); document.body.append(root); Object.assign(ui, { stage, panel, body, name });
  stage.addEventListener('pointerdown', (e) => { drag = { id: e.pointerId, x: e.clientX, far: 0 }; try { stage.setPointerCapture(e.pointerId); } catch (err) { /* turning still works inside the picture */ } if (document.activeElement) document.activeElement.blur(); });
  stage.addEventListener('pointermove', (e) => { if (!drag || drag.id !== e.pointerId) return; const d = e.clientX - drag.x; drag.x = e.clientX; drag.far += Math.abs(d); turn += d * 0.011; turnV = d * 0.3; idle = 0; });
  const up = (e) => { if (!drag || drag.id !== e.pointerId) return; const tap = drag.far < 6 && e.type === 'pointerup'; drag = null; if (tap && S) sfx.purr(at.x, at.z, { secs: 1.6, vol: 0.9 }); };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); root.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', key, true); window.addEventListener('resize', () => { if (S) aim(); });
  on('mode:changed', ({ mode }) => { if (S && mode !== 'menu') shut(); }); on('hit', (p) => { if (S && p && p.target === 'hero') close(); });
}
function section(title, ...kids) { const s = el('div', 'pet-sec'); if (title) s.append(el('h3', '', title)); s.append(...kids); ui.body.append(s); return s; }
function words(field) { const g = el('div', 'pet-words'); for (const c of CHOICES[field]) { const b = button('', c.name, () => { click(); change({ [field]: c.id }); }); b.dataset.f = field; b.dataset.v = c.id; g.append(b); } return g; }
/** Colour swatches: the palette is fixed (look.js), so a look only ever names one of these. */
function swatches(field, pal) {
  const g = el('div', 'pet-swatches'); for (const c of CHOICES[field]) { const b = button('', '', () => { click(); change({ [field]: c.id }); }); b.style.background = c.id === 'odd' ? 'linear-gradient(90deg,' + EYE_COLORS.blue + ' 50%,' + EYE_COLORS.gold + ' 50%)' : pal[c.id]; b.title = c.name; b.setAttribute('aria-label', c.name); b.dataset.f = field; b.dataset.v = c.id; g.append(b); } return g;
}
function show(id) {
  page = id; const top = ui.body.dataset.page === id ? ui.body.scrollTop : 0; ui.body.dataset.page = id; ui.body.textContent = '';
  if (id === 'coat') {
    const pre = el('div', 'pet-words'); for (const p of PRESETS) pre.append(button('', p.name, () => { click(); change({ ...p, name: cur.name }); }));
    section('Ready-made', pre); section('Pattern', words('pattern')); section('Main colour', swatches('coat', COATS));
    if (cur.pattern !== 'solid') section(cur.pattern === 'points' ? 'Points colour' : cur.pattern === 'tuxedo' ? 'Bib and socks' : cur.pattern === 'calico' ? 'Patches' : 'Stripes', swatches('second', COATS));
    const l = el('label', 'pet-slide'), r = el('input'); r.type = 'range'; r.min = SIZE.min; r.max = SIZE.max; r.step = SIZE.step; r.value = cur.size; r.addEventListener('input', () => change({ size: +r.value })); l.append(el('span', '', 'Size'), r); section('', l);
  } else if (id === 'face') { section('Eyes', words('eyes')); section('Eye colour', swatches('eyeColor', EYE_COLORS)); section('Ears', words('ears')); }
  else if (id === 'mane') { section('Mane', words('mane')); section('Mane colour', swatches('maneColor', COATS)); section('Tail', words('tail')); }
  else { section('Tack', words('tack')); if (cur.tack !== 'bare') section('Tack colour', swatches('tackColor', TACK_COLORS)); }
  ui.body.scrollTop = top; mark();
}
function mark() {
  for (const b of root.querySelectorAll('[data-f]')) { const v = b.dataset.v === cur[b.dataset.f]; b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); }
  for (const b of ui.tabs) b.classList.toggle('on', b.dataset.page === page);
  if (document.activeElement !== ui.name) ui.name.value = cur.name; ui.undo.disabled = sameLook(cur, before);
}
function change(part) {
  idle = 0; const was = cur; cur = S.setLook(cleanLook(part, cur), { save: false });
  if (was && (was.pattern !== cur.pattern || was.tack !== cur.tack) && (page === 'coat' || page === 'tack')) show(page); else mark();
}

// ---------- opening and closing ----------
/** api: { model(), getLook, setLook, spot() } from index.js. */
export function open(api, { onDone: done = null, page: first = 'coat' } = {}) {
  if (S || !root || (G.mode !== 'play' && G.mode !== 'dialogue')) return false;
  prevMode = G.mode; onDone = done; relock = G.mode === 'play' && !!(G.sys.input && G.sys.input.wasCaptured && G.sys.input.wasCaptured());
  S = api; cur = before = api.getLook(); turn = 0.5; turnV = 0; idle = 0; since = 0;
  setMode('menu'); if (G.sys.input) G.sys.input.exitPointerLock(); settle(); root.hidden = false; document.body.classList.add('cathorse-open'); show(first); aim();
  emit('ui:open', { menu: 'cathorse' }); return true;
}
function shut() {
  const done = onDone, s = S, look = cur; S = null; onDone = null; drag = null; root.hidden = true; document.body.classList.remove('cathorse-open');
  if (document.activeElement && root.contains(document.activeElement)) document.activeElement.blur();
  G.three.camera.clearViewOffset(); if (heroModel) heroModel.visible = heroShown; heroModel = null;
  const sp = s.spot(); sp.x = at.x; sp.y = at.y; sp.z = at.z; sp.yaw = camYaw + turn; sp.vx = sp.vz = 0;   // it stays where it posed
  s.setLook(look); emit('ui:close', { menu: 'cathorse' }); if (done) done(look);
}
export function close() { if (!S) return; const mode = prevMode, lock = relock; shut(); if (G.mode === 'menu') { setMode(mode); if (lock && mode === 'play') G.sys.input.requestPointerLock(); } }

// ---------- the picture ----------
const DIST = 7.2, _q = { x: 0, z: 0, hit: false };
/** Stand it on open ground near the hero, with the camera where it has a clear, sunlit view. */
function settle() {
  const p = G.player.pos, w = G.sys.world, sun = Math.atan2(G.env.sunX || 0.5, G.env.sunZ || 0.5); let best = 1e9;
  const hit = (x, z, r) => !!(w && w.resolveCircle && w.resolveCircle(x, z, r, _q).hit);
  for (let j = 0; j < 9; j++) {
    const r = j ? 2.5 + (j % 2) * 1.5 : 1.5, b = G.player.yaw + j / 8 * Math.PI * 2, x = p.x + Math.sin(b) * r, z = p.z + Math.cos(b) * r, y = heightAt(x, z);
    if (y < -0.3 || Math.abs(y - p.y) > 2 || hit(x, z, 1.1)) continue;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2; let cost = Math.abs(Math.atan2(Math.sin(a - sun - 0.5), Math.cos(a - sun - 0.5))) * 1.2 + r * 0.2;
      for (let d = 1.5; d <= DIST + 0.6; d += 0.8) { const cx = x + Math.sin(a) * d, cz = z + Math.cos(a) * d; if (hit(cx, cz, 0.45)) cost += 3; cost += Math.max(0, heightAt(cx, cz) - y - 0.6) * 3; }
      if (cost < best) { best = cost; camYaw = a; at = { x, y: Math.max(y, 0), z }; }
    }
  }
  if (best === 1e9) { at = { x: p.x, y: p.y, z: p.z }; camYaw = G.player.yaw + Math.PI; }
  const m = S.model(); if (m) m.root.visible = true; S.spot().shown = true;
  heroModel = G.player.model; if (heroModel) { heroShown = heroModel.visible; heroModel.visible = false; }   // the hero steps out of the picture
}
function aim() {
  const c = G.three.camera, w = window.innerWidth, h = window.innerHeight, r = ui.panel, low = r.offsetWidth > w * 0.7;
  c.setViewOffset(w, h, low ? 0 : r.offsetWidth / 2, low ? r.offsetHeight / 2 : 0, w, h);
}
const _v = new THREE.Vector3();
export function update(dt) {
  if (!S) return; since += dt; idle += dt; const it = G.intent, m = S.model(); if (!m) return;
  if (!drag) { turn += turnV * dt; turnV *= Math.exp(-4 * dt); } if (it && it.cancel && since > 0.2) { close(); return; }
  m.setDetail(0); m.root.position.set(at.x, at.y, at.z); m.root.rotation.y = camYaw + turn + (idle > 2.5 ? Math.sin((idle - 2.5) * 0.5) * 0.6 : 0); m.root.visible = true;
  if (heroModel) heroModel.visible = false;
  const c = G.three.camera, tall = ui.panel.offsetWidth > window.innerWidth * 0.7, d = (tall ? DIST * 1.45 : DIST) * cur.size, hy = m.headY * 0.62;
  const cx = at.x + Math.sin(camYaw) * d, cz = at.z + Math.cos(camYaw) * d;
  c.position.set(cx, Math.max(at.y + hy + 0.5, heightAt(cx, cz) + 0.6), cz); c.lookAt(_v.set(at.x, at.y + hy, at.z)); if (c.fov !== 30) { c.fov = 30; c.updateProjectionMatrix(); }
}
function key(e) {
  if (!S || e.ctrlKey || e.metaKey || e.altKey || document.activeElement === ui.name) return;
  if (e.code === 'KeyQ' || e.code === 'KeyE') { idle = 0; turnV = e.code === 'KeyQ' ? -3.4 : 3.4; }
  else if (e.code === 'Escape' && !e.repeat) { e.preventDefault(); e.stopPropagation(); close(); }
}
