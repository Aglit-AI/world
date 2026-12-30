// =============================================================================
// shapes/picker.js — the page on which a player chooses what they are. The creature itself stands in the world, where the hero
// stood, with a list beside it. It opens from the title's hero choice and from the Heroes menu. "Done" keeps the choice, "Undo"
// goes back to the one the page was opened with. Drag to turn it; arrows or W and S go through the list, Q and E turn, Enter or
// Esc closes. Pad: cross or stick, A or B closes, X tries a blow.
// =============================================================================
import * as THREE from 'three';
import { G, on, emit, setMode, heightAt } from '../../../../core.js';
import { PRESETS, cleanLook } from '../../../../pets/look.js';
import { cleanShape, sameShape } from './ids.js';
import { KINDS, KIND } from './kinds.js';

let api = null, root = null, ui = {}, open_ = false, cur = null, before = null, prev = 'play', relock = false, since = 0;
let aimed = '', turn = 0, turnV = 0, idle = 0, drag = null, camYaw = 0, dist = 5, look = 1, walk = 0, hop = 0, hopV = 0, blow = 0, pads = {}, title = false; const at = { x: 0, y: 0, z: 0 }, V = new THREE.Vector3();
export const isOpen = () => open_;
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const button = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', () => { idle = 0; const a = G.sys.audio; if (a && a.play) a.play('ui:click'); fn(); }); return b; };
const petLook = () => { const l = cleanLook(G.world && G.world.pet); delete l.name; delete l.stay; return l; };

function build() {
  if (root) return; const css = el('link'); css.rel = 'stylesheet'; css.href = new URL('./shapes.css', import.meta.url).href; document.head.append(css);
  root = el('div'); root.id = 'shapes'; root.hidden = true; const stage = el('div', 'sh-stage'), panel = el('section', 'sh-panel'), list = el('div', 'sh-list'), more = el('div', 'sh-more'), foot = el('footer');
  list.setAttribute('role', 'radiogroup'); list.setAttribute('aria-label', 'What you are');
  ui.rows = [null, ...KINDS].map((k) => { const b = button('sh-row', k ? k.name : 'Your hero', () => pick(k ? k.id : null)); b.setAttribute('role', 'radio'); b.dataset.id = k ? k.id : ''; list.append(b); return b; });
  ui.line = el('p'); ui.colours = el('div', 'sh-colours');
  PRESETS.forEach((p) => { const b = button('', '', () => change({ s: 'slime', k: { ...cur.k, body: p[0], mark: p[1] } })); b.style.background = 'linear-gradient(135deg, ' + p[0] + ' 62%, ' + p[1] + ' 62%)'; b.title = p[2]; b.setAttribute('aria-label', p[2]); b.dataset.c = p[0]; ui.colours.append(b); });
  ui.tries = el('div', 'sh-tries'); ui.tries.append(button('', 'Run', () => { walk = walk ? 0 : 1; mark(); }), button('', 'Jump', () => { if (hop <= 0) hopV = 7.5; }), button('', 'Attack', () => strike(false)), button('', 'Ultimate', () => strike(true)));
  more.append(ui.line, ui.colours, ui.tries); ui.undo = button('', 'Undo', () => { change(before); });
  foot.append(ui.undo, button('main', 'Done', () => close())); panel.append(el('h2', '', 'Be a creature'), list, more, foot); root.append(stage, panel); document.body.append(root); Object.assign(ui, { stage, panel, list });
  stage.addEventListener('pointerdown', (e) => { drag = { id: e.pointerId, x: e.clientX }; try { stage.setPointerCapture(e.pointerId); } catch (err) { /* turning still works inside the picture */ } });
  stage.addEventListener('pointermove', (e) => { if (!drag || drag.id !== e.pointerId) return; const d = e.clientX - drag.x; drag.x = e.clientX; turn += d * 0.011; turnV = d * 0.3; idle = 0; });
  for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, () => { drag = null; });
  window.addEventListener('keydown', key, true); window.addEventListener('resize', () => { if (open_) aim(); });
  on('mode:changed', ({ mode }) => { if (open_ && mode !== 'menu') shut(); }); on('hit', (p) => { if (open_ && p && p.target === 'hero') close(); });       // in a shared world the others play on
}
function mark() {
  for (const b of ui.rows) { const v = b.dataset.id === (cur ? cur.s : ''); b.classList.toggle('on', v); b.setAttribute('aria-checked', v); }
  ui.line.textContent = cur ? KIND[cur.s].line + ' You move and fight exactly as your hero does.' : 'The hero you are playing, as they are.'; ui.colours.hidden = !cur || cur.s !== 'slime'; ui.tries.hidden = !cur;
  for (const b of ui.colours.children) b.classList.toggle('on', !!cur && !!cur.k && cur.k.body === b.dataset.c); ui.tries.firstChild.classList.toggle('on', !!walk); ui.undo.disabled = sameShape(cur, before);
}
function pick(id) { change(id ? { s: id, k: id === 'slime' ? (before && before.k) || petLook() : undefined } : null); const b = ui.rows.find((r) => r.classList.contains('on')); if (b) b.scrollIntoView({ block: 'nearest' }); }
function change(c) { cur = cleanShape(c); api.wear(cur); settle(); mark(); }
function step(d) { const i = ui.rows.findIndex((b) => b.classList.contains('on')), n = ui.rows[(i + d + ui.rows.length) % ui.rows.length]; idle = 0; n.focus({ preventScroll: true }); pick(n.dataset.id || null); }
function strike(ult) { const a = api.avatar(); if (!a || !a.ready) return; const m = a.kind.moves; if (ult) a.attack(m.ult, 1.7, 0.6); else { const all = [...new Set([...m.normal, m.charged, m.skill])]; a.attack(all[blow++ % all.length], 0.75, 0.26); } }

// ---------- opening and closing ----------
const cast = () => { const t = G.sys.titlepick, P = G.sys.player; if (!title || !t || !P || !P.loadHero) return null; const h = P.loadHero(t.chosen().id); return h && h.root; };
export function open(a) {
  api = a; if (open_ || (G.mode !== 'play' && G.mode !== 'title')) return false; const P = G.player; title = G.mode === 'title';
  if (!title && P.state !== 'ground') { emit('toast', { text: 'Stand on firm ground first.', kind: 'info' }); return false; }
  if (!title && P.ride) { emit('toast', { text: 'Get off your Cat Horse first.', kind: 'info' }); return false; }
  build(); open_ = true; since = 0; prev = G.mode; relock = !title && !!(G.sys.input && G.sys.input.wasCaptured && G.sys.input.wasCaptured()); cur = before = title ? a.chosenNext() : a.get(); turn = 0.55; turnV = 0; idle = 0; walk = 0; hop = hopV = 0;
  if (!title) { setMode('menu'); if (G.sys.input) G.sys.input.exitPointerLock(); emit('ui:open', { menu: 'shapes' }); }
  root.hidden = false; document.body.classList.add('shapes-open'); a.wear(cur); place(); settle(); dist = far(); mark(); aim(); const b = ui.rows.find((r) => r.classList.contains('on')); if (b) b.focus({ preventScroll: true }); return true;
}
function shut() { if (!open_) return; open_ = false; drag = null; root.hidden = true; document.body.classList.remove('shapes-open'); if (document.activeElement && root.contains(document.activeElement)) document.activeElement.blur(); G.three.camera.clearViewOffset(); api.set(cur); if (title) api.wear(null); emit('ui:close', { menu: 'shapes' }); }
export function close() { if (!open_) return; const m = prev, lock = relock; shut(); if (!title && G.mode === 'menu') { setMode(m); if (lock) G.sys.input.requestPointerLock(); } }

// ---------- the picture ----------
/** Where it stands, and from which side there is a clear view of it with the sun on its face. */
function place() {
  const c = cast(), p = c ? c.position : G.player.pos; at.x = p.x; at.y = p.y; at.z = p.z; if (title) { camYaw = 0; return; }
  const w = G.sys.world, sun = Math.atan2(G.env.sunX || 0, G.env.sunZ || 1), hit = { x: 0, z: 0, hit: false }; let best = 1e9;
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; let cost = Math.abs(Math.atan2(Math.sin(a - sun - 0.5), Math.cos(a - sun - 0.5))) * 1.2;
    for (let d = 1; d < 9; d += 0.8) { const x = at.x + Math.sin(a) * d, z = at.z + Math.cos(a) * d; if (w && w.resolveCircle) { w.resolveCircle(x, z, 0.4, hit); if (hit.hit) cost += 3; } cost += Math.max(0, heightAt(x, z) - at.y - 0.4) * 3; } if (cost < best) { best = cost; camYaw = a; } }
}
const far = () => { const t = cur ? KIND[cur.s].tall : 1.7; return Math.max(6.2, t * 4.4) * (ui.panel.offsetWidth > window.innerWidth * 0.7 ? 1.5 : 1); };
function settle() { hop = hopV = 0; }
/** The figures of the title that would stand in the same place. */
export function aside() { const P = G.sys.player; if (!title || !P || !P.loadHero || !cur) return []; return ['sorrel', 'maren', 'niv', 'tock'].map((id) => P.loadHero(id)).filter((h) => h && h.root).map((h) => h.root); }
export function stand(a, dt) {
  const st = a.st; hopV -= 20 * dt; hop += hopV * dt; if (hop <= 0) { hop = 0; hopV = 0; }
  st.x = at.x; st.z = at.z; st.y = at.y + hop; st.floor = at.y; st.yaw = camYaw + turn; st.vy = hopV; st.state = hop > 0 ? 'air' : 'ground'; st.speed = walk ? 6.6 : 0; st.climb = 0; st.fight = false;
}
function aim() { const c = G.three.camera, w = window.innerWidth, h = window.innerHeight, r = ui.panel, low = r.offsetWidth > w * 0.7; c.setViewOffset(w, h, low ? 0 : r.offsetWidth / 2, low ? r.offsetHeight / 2 : 0, w, h); }
export function frame(dt) {
  if (!open_) return; since += dt; idle += dt; pad(); if (!open_) return; if (!drag) { turn += turnV * dt; turnV *= Math.exp(-4 * dt); }
  if (idle > 3) turn += Math.sin((idle - 3) * 0.5) * 0.12 * dt;
  const t = cur ? KIND[cur.s].tall : 1.7, k = 1 - Math.exp(-6 * dt), c = G.three.camera; dist += (far() - dist) * k; look += (t * 0.5 - look) * k;
  const x = at.x + Math.sin(camYaw) * dist, z = at.z + Math.cos(camYaw) * dist; c.position.set(x, Math.max(at.y + look + dist * 0.16, heightAt(x, z) + 0.5), z); c.lookAt(V.set(at.x, at.y + look, at.z)); if (c.fov !== 28) { c.fov = 28; c.updateProjectionMatrix(); }
  const r = ui.panel, sz = r.offsetWidth + 'x' + r.offsetHeight; if (sz !== aimed || !c.view || !c.view.enabled) { aimed = sz; aim(); }      // the style sheet arrives after the page opens, and the text below the list changes its height
}

// ---------- keys and pad ----------
function key(e) {
  if (!open_ || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.code, inList = document.activeElement && document.activeElement.classList.contains('sh-row');
  if (k === 'ArrowDown' || k === 'KeyS') step(1); else if (k === 'ArrowUp' || k === 'KeyW') step(-1); else if (k === 'KeyQ' || k === 'KeyE') { idle = 0; turnV = k === 'KeyQ' ? -3.4 : 3.4; }
  else if (k === 'Escape' || ((k === 'Enter' || k === 'NumpadEnter') && (inList || document.activeElement === document.body))) { if (!e.repeat) close(); } else if (k === 'Tab' || k === 'Enter' || k === 'Space') return; else { e.stopPropagation(); return; }
  e.preventDefault(); e.stopPropagation();
}
function pad() {
  const p = navigator.getGamepads ? Array.from(navigator.getGamepads()).find((x) => x && x.connected) : null; if (!p) { pads = {}; return; } const b = (i) => !!(p.buttons[i] && p.buttons[i].pressed), y = p.axes[1] || 0, rx = p.axes[2] || 0;
  const now = { up: b(12) || y < -0.6, dn: b(13) || y > 0.6, a: b(0) || b(1), x: b(2), any: true }, was = pads; pads = now; if (Math.abs(rx) > 0.2) { turn += rx * 0.05; idle = 0; } if (!was.any) return;
  if (now.up && !was.up) step(-1); if (now.dn && !was.dn) step(1); if (now.x && !was.x) strike(false); if (now.a && !was.a && since > 0.3) close();
}
export function init(a) { api = a; }
