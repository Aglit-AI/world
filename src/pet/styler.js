// =============================================================================
// World: pet/styler.js
// Where a player changes their slime: the real one, standing in the world, with a panel beside it. Every change shows at once; closing
// keeps it, "Undo" goes back to the look the page was opened with. Mouse and touch: drag to turn, tap to stroke. Keys: arrows or WASD
// move, Q and E turn, Esc closes. Pad: stick or cross moves, A picks, LB and RB change the page, right stick turns, B closes.
// =============================================================================
import * as THREE from 'three';
import { G, on, emit, setMode, heightAt } from '../core.js';
import { buildSlime } from './model.js';
import { t as label } from '../i18n.js';
import { CHOICES, PRESETS, SIZE, NAME_MAX, DEFAULT_LOOK, cleanLook, cleanName, sameLook, slimeName, randomLook, hexToHsl, hslToHex } from './look.js';

const PAGES = [['body', label('slime.tabBody', 'Body')], ['face', label('slime.face', 'Face')], ['wear', label('slime.wear', 'Wear')]];
let S = null, root = null, ui = {}, cur = null, before = null, page = 'body', target = 'body', prevMode = 'play', onDone = null, relock = false;
let turn = 0, turnV = 0, idle = 0, camYaw = 0, at = { x: 0, y: 0, z: 0 }, drag = null, navT = 0, heroModel = null, heroShown = true, hsl = [0, 1, 0.7], since = 0;
export const isOpen = () => !!S;

// ---------- building the page ----------
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const button = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', () => { idle = 0; fn(b); }); return b; };
const click = () => { const a = G.sys.audio; if (a && a.play) a.play('ui:click'); };

export function init() {
  if (root) return; const css = el('link'); css.rel = 'stylesheet'; css.href = new URL('./pet.css', import.meta.url).href; document.head.append(css);
  root = el('div'); root.id = 'pet'; root.hidden = true; const stage = el('div', 'pet-stage'), panel = el('section', 'pet-panel');
  const head = el('header'), name = el('input'); name.type = 'text'; name.maxLength = NAME_MAX; name.spellcheck = false; name.autocomplete = 'off'; name.setAttribute('aria-label', label('slime.aria', 'Name of your slime'));
  name.addEventListener('input', () => { const n = cleanName(name.value, ''); if (n) change({ name: n }, false); }); name.addEventListener('blur', () => { name.value = cur ? cur.name : ''; });
  name.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.code === 'Enter' || e.code === 'Escape') { e.preventDefault(); name.blur(); } });
  const roll=button('pet-x','⚄',()=>change({name:slimeName(cur.name)}));
  roll.title=label('pets.rollName','Random name');
  roll.setAttribute('aria-label',roll.title);
  head.append(name, roll, button('pet-x', '\u00d7', () => close())); head.lastChild.setAttribute('aria-label', label('common.close', 'Close'));
  const tabs = el('nav'); ui.tabs = PAGES.map(([id, text]) => { const b = button('', text, () => { click(); show(id); }); b.dataset.page = id; tabs.append(b); return b; });
  const body = el('div', 'pet-body'), foot = el('footer');
  ui.undo = button('', label('designer.label.Undo', 'Undo'), () => { click(); change(before); show(page); }); ui.keep = button('main', label('common.done', 'Done'), () => close());
  foot.append(button('', label('slime.surprise', 'Surprise me'), () => { click(); change(randomLook(cur)); S.pet.wobble(1.2); show(page); }), ui.undo, ui.keep); ui.stay = button('pet-stay', '', () => { click(); change({ stay: !cur.stay }); });
  panel.append(head, tabs, body, foot, ui.stay); root.append(stage, panel); document.body.append(root); Object.assign(ui, { stage, panel, body, name });
  stage.addEventListener('pointerdown', (e) => { drag = { id: e.pointerId, x: e.clientX, far: 0 }; try { stage.setPointerCapture(e.pointerId); } catch (err) { /* turning still works inside the picture */ } if (document.activeElement) document.activeElement.blur(); });
  stage.addEventListener('pointermove', (e) => { if (!drag || drag.id !== e.pointerId) return; const d = e.clientX - drag.x; drag.x = e.clientX; drag.far += Math.abs(d); turn += d * 0.011; turnV = d * 0.3; idle = 0; });
  const up = (e) => { if (!drag || drag.id !== e.pointerId) return; const tap = drag.far < 6 && e.type === 'pointerup'; drag = null; if (tap && S) { S.pet.mood('happy', 1.6); S.pet.jump(2.4); S.pet.wobble(0.8); S.pet.burst(5); const a = G.sys.audio; if (a && a.play) a.play('chime', { vol: 0.35 }); } };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); root.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', key, true); window.addEventListener('resize', () => { if (S) aim(); });
  on('mode:changed', ({ mode }) => { if (S && mode !== 'menu') shut(); }); on('hit', (p) => { if (S && p && p.target === 'hero') close(); });             // in a shared world the others play on
}
function section(title, ...kids) { const s = el('div', 'pet-sec'); if (title) s.append(el('h3', '', title)); s.append(...kids); ui.body.append(s); return s; }
/** A grid of choices with small pictures of the real thing. */
function pictures(field, cls = '') {
  const g = el('div', 'pet-grid ' + cls); for (const c of CHOICES[field]) { const b = button('pic', '', () => { click(); change({ [field]: c.id }); S.pet.wobble(0.6); }), i = el('i'); b.append(i, el('span', '', label('slime.' + field + '.' + c.id, c.name))); b.dataset.f = field; b.dataset.v = c.id; g.append(b); if (c.id !== 'none') picture(field, c.id, i); } return g;
}
function words(field) { const g = el('div', 'pet-words'); for (const c of CHOICES[field]) { const b = button('', label('slime.' + field + '.' + c.id, c.name), () => { click(); change({ [field]: c.id }); }); b.dataset.f = field; b.dataset.v = c.id; g.append(b); } return g; }
function slider(label, min, max, step, get, set) {
  const l = el('label', 'pet-slide'), r = el('input'); r.type = 'range'; r.min = min; r.max = max; r.step = step; r.value = get(); r.addEventListener('input', () => { idle = 0; set(+r.value); }); r._get = get; l.append(el('span', '', label), r); ui.sliders.push(r); return l;
}
function show(id) {
  page = id; ui.sliders = []; queue.length = 0; const top = ui.body.dataset.page === id ? ui.body.scrollTop : 0; ui.body.dataset.page = id; ui.body.textContent = '';
  if (id === 'body') {
    if (cur.pattern === 'plain' || cur.pattern === undefined) target = 'body';
    const which = el('div', 'pet-words'), sw = el('div', 'pet-swatches'); for (const [k, t] of [['body', label('slime.skin', 'Skin')], ['mark', label('slime.pattern', 'Pattern')]]) { const b = button('', t, () => { click(); target = k; hsl = hexToHsl(cur[k]); mark(); }); b.dataset.target = k; which.append(b); } ui.which = which;
    for (const p of PRESETS) { const b = button('', '', () => { click(); change(target === 'mark' ? { mark: p[0] } : { body: p[0], mark: p[1] }); hsl = hexToHsl(cur[target]); mark(); }); b.style.background = 'linear-gradient(135deg, ' + p[0] + ' 72%, ' + p[1] + ' 72%)'; b.title = label('slime.paint.' + p[0].slice(1), p[2]); b.setAttribute('aria-label', b.title); b.dataset.preset = p[0]; sw.append(b); }
    hsl = hexToHsl(cur[target]); const mix = (i) => (v) => { hsl[i] = v; change({ [target]: hslToHex(...hsl) }); };
    const hue = slider(label('slime.body', 'Colour'), 0, 359, 1, () => Math.round(hsl[0]), mix(0)); hue.lastChild.classList.add('hue');
    section(label('slime.body', 'Colour'), which, sw, hue, slider(label('slime.strength', 'Strength'), 0, 1, 0.01, () => hsl[1], mix(1)), slider(label('slime.light', 'Light'), 0.2, 0.95, 0.01, () => hsl[2], mix(2)));
    section(label('slime.pattern', 'Pattern'), pictures('pattern')); section(label('slime.jelly', 'Jelly'), words('finish')); section('', slider(label('slime.size', 'Size'), SIZE.min, SIZE.max, SIZE.step, () => cur.size, (v) => { change({ size: v }); S.pet.wobble(0.25); }));
  } else if (id === 'face') { section(label('slime.eyes', 'Eyes'), pictures('eyes', 'three')); section(label('slime.mouth', 'Mouth'), pictures('mouth', 'three')); section(label('slime.cheeks', 'Cheeks'), pictures('cheeks')); }
  else { section(label('slime.hat', 'Hat'), pictures('hat')); section(label('slime.neck', 'Around the neck'), pictures('neck')); section(label('slime.trail', 'Leaves behind it'), words('trail')); }
  ui.body.scrollTop = top; mark();
}
/** Show what is chosen now. */
function mark() {
  for (const b of root.querySelectorAll('[data-f]')) { const v = b.dataset.v === cur[b.dataset.f]; b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); } for (const b of ui.tabs) b.classList.toggle('on', b.dataset.page === page);
  if (page === 'body') { ui.which.hidden = cur.pattern === 'plain'; if (cur.pattern === 'plain' && target === 'mark') { target = 'body'; hsl = hexToHsl(cur.body); } for (const b of ui.which.children) b.classList.toggle('on', b.dataset.target === target); for (const b of root.querySelectorAll('[data-preset]')) b.classList.toggle('on', b.dataset.preset === cur[target]); for (const r of ui.sliders) if (r !== document.activeElement) r.value = r._get(); }
  if (document.activeElement !== ui.name) ui.name.value = cur.name; ui.undo.disabled = sameLook(cur, before); ui.stay.textContent = cur.stay ? label('slime.along', 'Take {name} along again', {name:cur.name}) : label('slime.leave', 'Leave {name} at home', {name:cur.name});
}
function change(part) { idle = 0; cur = S.setLook(cleanLook(part, cur), { save: false }); mark(); }

// ---------- opening and closing ----------
export function open(pet, { onDone: done = null, page: first = 'body' } = {}) {
  if (S || !root || (G.mode !== 'play' && G.mode !== 'dialogue')) return false;
  prevMode = G.mode; onDone = done; relock = G.mode === 'play' && !!(G.sys.input && G.sys.input.wasCaptured && G.sys.input.wasCaptured()); S = pet; cur = before = pet.getLook(); turn = 0.35; turnV = 0; idle = 0; since = 0; target = 'body';
  setMode('menu'); if (G.sys.input) G.sys.input.exitPointerLock(); settle(); root.hidden = false; document.body.classList.add('pet-open'); show(first); aim(); emit('ui:open', { menu: 'pet' }); return true;
}
function shut() {
  const done = onDone, s = S, look = cur; S = null; onDone = null; drag = null; queue.length = 0; root.hidden = true; document.body.classList.remove('pet-open'); if (document.activeElement && root.contains(document.activeElement)) document.activeElement.blur();
  G.three.camera.clearViewOffset(); if (heroModel) heroModel.visible = heroShown; heroModel = null; s.setLook(look); if (look.stay && !before.stay) emit('toast', { text: label('slime.stays','{name} stays at home. Bring your slime back from the pause menu.', {name:look.name}), kind: 'info' }); emit('ui:close', { menu: 'pet' }); if (done) done(look);
}
export function close() { if (!S) return; const mode = prevMode, lock = relock; shut(); if (G.mode === 'menu') { setMode(mode); if (lock && mode === 'play') G.sys.input.requestPointerLock(); } }

// ---------- the picture ----------
const DIST = 4.2, _q = { x: 0, z: 0, hit: false };
/** Stand the slime where the camera has a clear view of it, with the sun on its face. */
function settle() {
  const p = S.pet, h = S.hero(); p.show(true); if (!p.s.born || Math.hypot(p.s.x - h.x, p.s.z - h.z) > 6) p.join(true); p.s.pop = 1; p.s.mood = 'calm'; p.s.moodT = 0; p.s.jump = p.s.jumpV = 0;
  let best = 1e9; const w = G.sys.world, sun = Math.atan2(G.env.sunX, G.env.sunZ), floats = p.s.float > 0.5;
  for (let j = 0; j < 9; j++) {
    const r = j ? 1.8 + (j % 2) * 1.4 : 0, b = j / 8 * Math.PI * 2, x = p.s.x + Math.sin(b) * r, z = p.s.z + Math.cos(b) * r, y = floats ? p.s.y : heightAt(x, z); if (j && (floats || y < 0 || Math.abs(y - p.s.y) > 2)) continue; if (j && w.resolveCircle(x, z, 0.6, _q).hit) continue;
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2; let cost = Math.abs(Math.atan2(Math.sin(a - sun - 0.5), Math.cos(a - sun - 0.5))) * 1.2 + r * 0.25;
      for (let d = 1; d <= DIST + 0.6; d += 0.6) { const cx = x + Math.sin(a) * d, cz = z + Math.cos(a) * d; if (w.resolveCircle(cx, cz, 0.45, _q).hit) cost += 3; cost += Math.max(0, heightAt(cx, cz) - y - 0.25) * 3; } for (const n of G.npcs) if (Math.hypot(n.x - x - Math.sin(a) * 2.5, n.z - z - Math.cos(a) * 2.5) < 2.6) cost += 4;
      if (cost < best) { best = cost; camYaw = a; at = { x, y: floats ? p.s.y : Math.max(y, p.s.y - 2, 0), z }; }
    }
  }
  heroModel = G.player.model; if (heroModel) { heroShown = heroModel.visible; heroModel.visible = false; }          // the hero steps out of the picture
}
/** Keep the slime in the middle of what the panel leaves free. */
function aim() {
  const c = G.three.camera, w = window.innerWidth, h = window.innerHeight, r = ui.panel, low = r.offsetWidth > w * 0.7; c.setViewOffset(w, h, low ? 0 : r.offsetWidth / 2, low ? r.offsetHeight / 2 : 0, w, h);
}
const _v = new THREE.Vector3();
export function update(dt) {
  if (!S) return; const p = S.pet, it = G.intent; since += dt; idle += dt;
  if (it.device === 'gamepad') pad(it, dt); else navT = 0;
  if (!drag) { turn += turnV * dt; turnV *= Math.exp(-4 * dt); } if (it.cancel && since > 0.2) { close(); return; }
  p.place(at.x, at.y, at.z, camYaw + turn + (idle > 2.5 ? Math.sin((idle - 2.5) * 0.6) * 0.5 : 0)); p.update(dt, true); p.fig.body.visible = true; p.fig.glow(Math.min(1, (G.env.night || 0) * 2.2));
  if (heroModel) heroModel.visible = false; const c = G.three.camera, tall = ui.panel.offsetWidth > window.innerWidth * 0.7, d = tall ? DIST * 1.5 : DIST;
  c.position.set(at.x + Math.sin(camYaw) * d, Math.max(at.y + 1.3, heightAt(at.x + Math.sin(camYaw) * d, at.z + Math.cos(camYaw) * d) + 0.5), at.z + Math.cos(camYaw) * d); c.lookAt(_v.set(at.x, at.y + 0.5, at.z)); if (c.fov !== 28) { c.fov = 28; c.updateProjectionMatrix(); } work();
}

// ---------- keys and pad ----------
const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
function key(e) {
  if (!S || e.ctrlKey || e.metaKey || e.altKey || document.activeElement === ui.name) return; const d = DIRS[e.code];
  if (d) { e.preventDefault(); move(d[0], d[1]); } else if (e.code === 'KeyQ' || e.code === 'KeyE') { idle = 0; turnV = e.code === 'KeyQ' ? -3.4 : 3.4; } else if (e.code === 'Escape' && !e.repeat) { e.preventDefault(); e.stopPropagation(); close(); }
}
/** To the nearest control in that direction; a slider keeps left and right for itself. */
function move(dx, dy) {
  idle = 0; const now = root.contains(document.activeElement) ? document.activeElement : null, all = [...ui.panel.querySelectorAll('button:not(:disabled), input[type=range]')].filter((n) => n.offsetParent);
  if (now && now.type === 'range' && dx) { const n = +now.step * (now.classList.contains('hue') ? 6 : now.step < 0.02 ? 4 : 1); now.value = +now.value + dx * n; now.dispatchEvent(new Event('input', { bubbles: true })); return; }
  if (!now) { (ui.body.querySelector('.on') || all[0]).focus(); return; }
  const a = now.getBoundingClientRect(), ax = (a.left + a.right) / 2, ay = (a.top + a.bottom) / 2; let best = 1e9, to = null;
  for (const n of all) { if (n === now) continue; const b = n.getBoundingClientRect(), x = Math.max(b.left, Math.min(ax, b.right)) - ax, y = (b.top + b.bottom) / 2 - ay, bx = (b.left + b.right) / 2 - ax, along = dx ? bx * dx : y * dy, off = dx ? Math.abs(y) : Math.abs(x); if (along < 4 || (dx && off > a.height * 0.6)) continue; const s = along + off * 0.8; if (s < best) { best = s; to = n; } }
  if (to) { to.focus({ preventScroll: true }); if (ui.body.contains(to)) to.scrollIntoView({ block: 'nearest' }); }
}
const CROSS = { 1: [0, -1], 2: [1, 0], 3: [0, 1], 4: [-1, 0] };
function pad(it, dt) {
  if (it.lookX) { turn -= it.lookX * 1.4; idle = 0; } const i = PAGES.findIndex((q) => q[0] === page);
  if (it.interact || it.ult) { show(PAGES[(i + (it.ult ? 1 : PAGES.length - 1)) % PAGES.length][0]); return; }
  if (it.confirm && since > 0.2) { const n = document.activeElement; if (n && root.contains(n) && n.tagName === 'BUTTON') n.click(); else move(0, 1); return; }
  if (CROSS[it.switchTo]) { move(...CROSS[it.switchTo]); return; } const x = it.moveX, y = -it.moveZ, l = Math.max(Math.abs(x), Math.abs(y)); if (l < 0.5) { navT = 0; return; } navT -= dt; if (navT <= 0) { navT = navT < -0.5 ? 0.35 : 0.17; Math.abs(x) > Math.abs(y) ? move(Math.sign(x), 0) : move(0, Math.sign(y)); }
}

// ---------- small pictures, one per frame, kept ----------
const PX = 128, PY = 100, shots = new Map(), queue = []; let studio = null, model = null;
function picture(field, id, node) { const k = field + id, u = shots.get(k); if (u) node.style.backgroundImage = u; else queue.push({ k, field, id, node }); }
function work() { const q = queue.shift(); if (!q) return; let u = shots.get(q.k); if (!u) { try { u = 'url(' + shoot(q.field, q.id) + ')'; shots.set(q.k, u); } catch (err) { queue.length = 0; console.warn('[pet] no pictures', err); return; } } q.node.style.backgroundImage = u; }
function shoot(field, id) {
  if (!studio) { const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1.28, 0.1, 20), sun = new THREE.DirectionalLight('#fff3dc', 2.4); sun.position.set(-1, 1.8, 2.2); scene.add(sun, sun.target); studio = { scene, cam, rt: new THREE.WebGLRenderTarget(PX, PY, { type: THREE.HalfFloatType, samples: 4 }), buf: new Uint16Array(PX * PY * 4), cv: Object.assign(el('canvas'), { width: PX, height: PY }) }; model = buildSlime(DEFAULT_LOOK); model.shadow.visible = false; scene.add(model.root); }
  const { scene, cam, rt, buf, cv } = studio, r = G.three.renderer, f = field === 'eyes' || field === 'mouth' || field === 'cheeks', back = field === 'pattern';
  model.setLook({ ...DEFAULT_LOOK, body: field === 'hat' || field === 'neck' ? '#f3d3dc' : DEFAULT_LOOK.body, mark: back ? '#fff6f0' : DEFAULT_LOOK.mark, [field]: id }); model.root.scale.setScalar(1); model.root.rotation.y = back ? 0.75 : f ? 0 : field === 'hat' ? 0.3 : -0.2; model.root.updateMatrixWorld(true);
  const [y, d, cy] = f ? [0.345, 2.05, 0.37] : field === 'hat' ? [0.6, 3.35, 0.95] : field === 'neck' ? [0.24, 2.75, 0.45] : [0.36, 3.45, 0.75]; cam.position.set(0, cy, d); cam.lookAt(0, y, 0); cam.updateMatrixWorld();
  const old = r.getRenderTarget(), col = r.getClearColor(new THREE.Color()), alpha = r.getClearAlpha(), auto = r.autoClear, info = r.info.autoReset, sh = r.shadowMap.autoUpdate;
  try { r.shadowMap.autoUpdate = false; r.info.autoReset = false; r.autoClear = true; r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.render(scene, cam); r.readRenderTargetPixels(rt, 0, 0, PX, PY, buf); } finally { r.setRenderTarget(old); r.setClearColor(col, alpha); r.autoClear = auto; r.info.autoReset = info; r.shadowMap.autoUpdate = sh; }
  const c = cv.getContext('2d'), im = c.createImageData(PX, PY), F = THREE.DataUtils.fromHalfFloat, enc = (x) => 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(Math.min(1, x), 1 / 2.4) - 0.055);
  for (let y2 = 0; y2 < PY; y2++) for (let x = 0; x < PX; x++) { const a = ((PY - 1 - y2) * PX + x) * 4, b = (y2 * PX + x) * 4, al = Math.min(1, F(buf[a + 3])); if (al < 0.004) continue; for (let k = 0; k < 3; k++) im.data[b + k] = enc(Math.max(0, F(buf[a + k]) / al)); im.data[b + 3] = 255 * al; } c.putImageData(im, 0, 0); return cv.toDataURL('image/png');
}
