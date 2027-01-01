/* =============================================================================
   World — touch.js  ·  thumb controls for phones and tablets (team Mobile)
   A movement stick under the left thumb, looking by dragging anywhere on the
   right, and a cluster of action buttons under the right thumb.
   Every control feeds the same virtual input as before (G.sys.input), so the
   game logic does not know about fingers. Several fingers work at once: each
   pointer is tracked by its own id.
   Shown when the last thing used was a touch screen (or Settings says On);
   hidden again as soon as a key or a gamepad button is used.
   Also answers the native app shell: back button, pause/resume, vibration.
   ============================================================================= */

import { htmlText as msg, t, locale } from '../../i18n.js';
import { G, on } from '../../core.js';

const LOOK_RAD_PER_PX = 0.0052;
const SIZES = { small: 0.86, medium: 1, large: 1.18 };
const DEFAULTS = { touchSize: 'medium', touchSide: 'right' };

/* Glyphs: simple strokes, drawn for this game. viewBox 0 0 24 24. */
const GLYPH = {
  attack: '<path d="M5 19 17 7"/><path d="M14 5h5v5"/><path d="M7 14l3 3"/>',
  skill: '<path d="M12 12a2.2 2.2 0 1 1 2.2 2.2A4.4 4.4 0 0 1 9.8 9.8a6.6 6.6 0 0 1 6.6-6.6"/><path d="M12 12a8 8 0 0 1-8 8"/>',
  ult: '<path d="M12 2.8 14.6 9.4 21.2 12 14.6 14.6 12 21.2 9.4 14.6 2.8 12 9.4 9.4Z"/>',
  jump: '<path d="M12 17V3m-6 6 6-6 6 6M5 19l-2 2m16-2 2 2M9 21h6"/>',
  dash: '<circle cx="16" cy="4" r="2.3" fill="currentColor" stroke="none"/><path d="m5 10 3-3h6l3 5h4m-7-5-4 7 5 2-1 5M10 14l-3 4H2" stroke-width="2.3"/>',
  lock: '<circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/>',
  drop: '<path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M6 20h12"/>',
  fly: '<path d="M12 20C12 10 17 9 22 5l-1 6-4 2h3l-2 3-6 4ZM12 20C12 10 7 9 2 5l1 6 4 2H4l2 3 6 4Z" fill="currentColor" stroke-width="1.1"/>',
  menu: '<path d="M5 7h14M5 12h14M5 17h14"/>',
  more: '<path d="m5 15 7-7 7 7"/>',
  parry: '<path d="M6 4v16M18 4v16"/><path d="M12 7.5l1.3 3.2 3.2 1.3-3.2 1.3L12 16.5l-1.3-3.2L7.5 12l3.2-1.3Z"/>',
};

/* Button layout, measured from the corner under the thumb, in CSS px at size medium.
   [id, virtual button, landscape x, y, portrait x, y, size, label]: x and y are the centre's distance from the right / bottom edge
   (mirrored when the pad is on the left). Landscape stays below the small map; portrait stays off the stick's half of the screen. */
const PAD = [
  ['attack', 'attack', 50, 50, 44, 50, 76, 'Attack'],
  ['skill', 'skill', 122, 38, 118, 40, 54, 'Skill'],
  ['ult', 'ult', 116, 102, 112, 104, 54, 'Burst'],
  ['jump', 'jump', 40, 124, 40, 124, 52, 'Jump'],
  ['dash', 'sprint', 176, 36, 172, 36, 46, 'Dodge'],
  ['fly', '_fly', 122, 164, 40, 184, 48, 'Fly'],
  ['parry', '_parry', 178, 152, 100, 166, 48, 'Parry'],
  ['lock', 'lockOn', 230, 38, 156, 154, 44, 'Lock on'],
  ['drop', 'drop', 232, 150, 156, 208, 44, 'Let go'],
];
const VB = {}; for (const b of PAD) VB[b[0]] = b[1];

const T = {
  root: null, hud: null, zones: null, pad: null, lookZone: null,
  stick: null, knob: null, btn: {}, visible: false, device: 'none',
  stickId: null, sx: 0, sy: 0, radius: 56, looks: new Map(), downs: new Map(),
  cdSig: '', raf: 0, built: false, busy: false,
};
const _cd = { skill: 0, skillMax: 0, ult: 0, ultMax: 0, energy: 0, energyMax: 0 };

const inp = (fn, ...a) => { const s = G.sys && G.sys.input; if (s && typeof s[fn] === 'function') s[fn](...a); };
const setting = (k) => (G.settings && G.settings[k] != null ? G.settings[k] : DEFAULTS[k]);
const scale = () => SIZES[setting('touchSize')] || 1;

// ---------------------------------------------------------------- build
function svg(g) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + g + '</svg>';
}

function build() {
  if (T.built) return true;
  T.root = document.getElementById('ui-root');
  T.hud = T.root && T.root.querySelector('.L-hud');
  if (!T.hud || !T.hud.firstChild) return false;
  T.built = true;
  document.documentElement.classList.add('tc-ready');

  T.zones = document.createElement('div');
  T.zones.className = 'tc-zones';
  T.zones.innerHTML = '<div class="tc-look"></div><div class="tc-stickzone"><div class="tc-stick"><i class="tc-knob"></i></div></div>';
  T.hud.insertBefore(T.zones, T.hud.firstChild);
  T.lookZone = T.zones.querySelector('.tc-look');
  T.stick = T.zones.querySelector('.tc-stick');
  T.knob = T.zones.querySelector('.tc-knob');

  T.pad = document.createElement('div');
  T.pad.className = 'tc-pad';
  let h = '';
  for (const b of PAD) {
    const timed = b[0] === 'skill' || b[0] === 'ult';
    h += '<button class="tc-b tc-' + b[0] + '" data-tc="' + b[0] + '" aria-label="' + msg('touch.' + b[0], b[7]) + '" style="--lx:' + b[2] + 'px;--ly:' + b[3] + 'px;--px:' + b[4] + 'px;--py:' + b[5] + 'px;--d:' + b[6] + 'px">' +
      '<span class="tc-g">' + svg(GLYPH[b[0]]) + '</span>' +
      (timed ? '<span class="tc-key">' + (b[0] === 'skill' ? 'E' : 'Q') + '</span><span class="tc-cd"></span><span class="tc-t"></span>' : '') +
      (b[0] === 'ult' ? '<span class="tc-en"><i></i></span>' : '') +
      '</button>';
  }
  T.pad.innerHTML = h;
  T.hud.appendChild(T.pad);
  for (const n of T.pad.querySelectorAll('.tc-b')) { T.btn[n.dataset.tc] = n; bindButton(n); }
  bindInteraction();

  addPadToggle();
  bindStick();
  bindLook(T.lookZone);
  guardPage();
  applySettings();
  return true;
}

// ---------------------------------------------------------------- buttons
function addPadToggle() {
  const more = document.createElement('button');
  more.type = 'button';
  more.className = 'tc-b tc-more';
  more.innerHTML = svg(GLYPH.more) + '<span></span>';
  const expand = visible => {
    T.pad.classList.toggle('tc-expanded', visible);
    more.setAttribute('aria-expanded', String(visible));
    more.setAttribute('aria-label', visible ? 'Hide extra controls' : 'Show extra controls');
    more.lastChild.textContent = visible ? t('touch.less','Less') : t('touch.more','More');
  };
  expand(false);
  more.addEventListener('pointerdown', e => e.stopPropagation());
  more.addEventListener('click', e => {
    e.stopPropagation();
    expand(!T.pad.classList.contains('tc-expanded'));
  });
  T.pad.append(more);
}

// The desktop prompt already handles pointerdown/up through bindVirtual.
// Use that same localized target on touch. A screen reader may send only click.
function bindInteraction() {
  const prompt = T.hud.querySelector('.hud-prompt');
  prompt.addEventListener('click', e => {
    if (!T.visible || e.detail || prompt.classList.contains('down') || G.mode !== 'play' || G.uiHold || !G.focus || G.focus.enabled === false) return;
    inp('setVirtualButton', 'interact', true);
    inp('setVirtualButton', 'interact', false);
  });
}

// Capture the action on press so dismounting cannot change its release.
function pedal(id){
  if(G.player.ride?.car)return {jump:'gas',drop:'brake',fly:'jump'}[id];
}
function bindButton(n) {
  const id = n.dataset.tc;
  const vb = VB[id];
  // VoiceOver and keyboard activation can produce a click without a pointer.
  // Pointer taps already queued the press, even if a frame took a long time.
  if(id==='fly')n.addEventListener('click',e=>{
    if(!e.detail&&pedal(id)&&!n.classList.contains('down'))pulse('jump');
  });
  if (id === 'drop') n.addEventListener('click', e => {
    if (!e.detail && !n.classList.contains('down')) pulse(pedal(id)||'drop');
  });
  if (id === 'jump') n.addEventListener('click', e => {
    if (e.detail !== 0 || n.classList.contains('down')) return;
    if(pedal(id)){pulse(pedal(id));return}
    if (wing.phase) flyStop();
    if (poweredFlight()) { pulse('rise'); return; }
    inp('setVirtualButton', 'jump', true);
    inp('setVirtualButton', 'jump', false);
  });
  n.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    try { n.setPointerCapture(e.pointerId); } catch (_) { /* old browsers */ }
    const held = n.classList.contains('down');
    T.downs.set(e.pointerId, n);
    if (held) return; // two fingers on one button share one press
    n.classList.add('down');
    if (e.pointerType !== 'mouse') markTouch();
    n.driveAction=pedal(id);
    if(n.driveAction){inp('setVirtualButton',n.driveAction,true);return}
    if (id === 'menu') { inp('setVirtualButton', 'pause', true); return; }
    if (id === 'fly') { fly(true); return; }
    // A tap during the wing sequence needs a fresh edge, even at low fps.
    if (id === 'jump' && wing.phase) flyStop();
    if (id === 'jump' && poweredFlight()) { inp('setVirtualButton', 'rise', true); return; }
    // Start the jump immediately. Release before takeoff for an ordinary hop.
    if (id === 'jump' && !G.sys.space && sharedJump() && G.player?.grounded) { fly(true, true); return; }
    if (id === 'parry') { const tm = G.sys && G.sys.timing; if (tm && tm.press) tm.press(); return; }
    inp('setVirtualButton', vb, true);
  });
}

// Capture on the window as well as requesting pointer capture on the target.
// WebViews can send up/cancel elsewhere after a drag, a rotation or a HUD change.
function finishPointer(e) {
  const id = e.pointerId;
  if (T.stickId === id) releaseStick();
  T.looks.delete(id);
  const n = T.downs.get(id);
  if (!n) return;
  T.downs.delete(id);
  for (const other of T.downs.values()) if (other === n) return;
  n.classList.remove('down');
  const vb = n.driveAction || VB[n.dataset.tc];
  if (vb === '_fly' || (vb === 'jump' && wing.holdToOpen)) {
    fly(false);
    if (e.type !== 'pointerup' || (wing.holdToOpen && wing.phase === 1)) flyStop();
  } else if (vb && vb[0] !== '_') inp('setVirtualButton', vb, false);
}

/** Earth's Jump opens wings on hold. Other modes retain the dedicated
    one-tap Fly button. Phases: 0 idle, 1 jumping, 2 between, 3 wings open. */
const wing = { phase: 0, n: 0, up: 0, at: -1, held: false, holdToOpen: false };
function fly(down, holdToOpen = false) {
  wing.held = down;
  if (!down) { if (wing.phase === 0) inp('setVirtualButton', 'jump', false); return; }
  wing.holdToOpen = holdToOpen;
  wing.n = wing.up = 0; wing.phase = G.player && G.player.grounded ? 1 : 3;
  inp('setVirtualButton', 'jump', true);
}
function flyFrame() {
  if (!wing.phase || G.time.frame === wing.at) return;                  // only frames the game has seen
  wing.at = G.time.frame; wing.n++;
  if (wing.phase === 1) {
    if (G.player.state === 'glide') { wing.phase = 3; wing.n = 0; return; }
    if (G.player.grounded) { if (wing.n > 40) flyStop(); return; }
    // Use the player's air time so takeoff clears the same height at any frame rate.
    if (wing.holdToOpen ? G.player.airTime < .18 : ++wing.up < 5) return;
    inp('setVirtualButton', 'jump', false); wing.phase = 2; wing.n = 0;
  } else if (wing.phase === 2) { if (G.player.state !== 'glide') inp('setVirtualButton', 'jump', true); wing.phase = 3; wing.n = 0; }
  else if (wing.n > 3 && !wing.held) flyStop();
}
function flyStop() {
  wing.phase = wing.up = 0; wing.held = wing.holdToOpen = false;
  inp('setVirtualButton', 'jump', false);
}
const canFly = () => !!G.quests?.flags;
const sharedJump = () => !G.player.ride?.car && G.sys.real && canFly() && !document.documentElement.classList.contains('rs-on');

const poweredFlight = () => G.sys.space?.airborne || !G.sys.space && sharedJump() && G.player.state === 'glide' && (G.player.ride?.flight || G.quests.flags.flight);

// The ring stays in its CSS position. Capture one thumb and clamp only
// the knob, even if the thumb slides well beyond the edge of the ring.
function bindStick() {
  const stick = T.stick;
  stick.addEventListener('pointerdown', e => {
    if (T.stickId !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    markTouch();
    const ring = stick.getBoundingClientRect();
    T.sx = ring.left + ring.width / 2;
    T.sy = ring.top + ring.height / 2;
    T.radius = Math.max(1, (ring.width - T.knob.getBoundingClientRect().width) / 2 - 2);
    T.stickId = e.pointerId;
    try { stick.setPointerCapture(e.pointerId); } catch (_) { /* older WebViews */ }
    stick.classList.add('on');
    moveStick(e);
  });
}

function moveStick(e) {
  const dx = e.clientX - T.sx, dy = e.clientY - T.sy;
  const distance = Math.hypot(dx, dy);
  const scale = distance < T.radius * .12 ? 0 : 1 / Math.max(T.radius, distance);
  const x = dx * scale, y = dy * scale;
  T.knob.style.transform = 'translate(' + (x * T.radius).toFixed(1) + 'px,' + (y * T.radius).toFixed(1) + 'px)';
  // Small thumb movements should make small steering corrections at speed.
  const steer=G.player.ride?.car?Math.sign(x)*Math.pow(Math.max(0,(Math.abs(x)-.06)/.94),1.35):x;
  inp('setVirtualStick', steer, -y);
}

function releaseStick() {
  T.stickId = null;
  T.knob.style.transform = '';
  T.stick.classList.remove('on');
  inp('setVirtualStick', 0, 0);
}

// ---------------------------------------------------------------- look (multi-finger)
function bindLook(el) {
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    e.preventDefault();
    try { el.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    markTouch();
    T.looks.set(e.pointerId, { x: e.clientX, y: e.clientY });
  });
}

function movePointer(e) {
  if (e.pointerId === T.stickId) return moveStick(e);
  const l = T.looks.get(e.pointerId);
  if (!l) return;
  inp('addVirtualLook', (e.clientX - l.x) * LOOK_RAD_PER_PX, (e.clientY - l.y) * LOOK_RAD_PER_PX);
  l.x = e.clientX; l.y = e.clientY;
}

function releaseAll() {
  if (T.stickId !== null) releaseStick();
  T.looks.clear();
  for (const [, n] of T.downs) {
    n.classList.remove('down');
    const vb = n.driveAction || VB[n.dataset.tc];
    if (vb && vb[0] !== '_') inp('setVirtualButton', vb, false);
  }
  T.downs.clear();
  wing.held = false; flyStop();
}

// ---------------------------------------------------------------- showing and hiding
function markTouch() { if (T.device !== 'touch') { T.device = 'touch'; refreshVisible(false); } }
function markOther(kind) { if (T.device !== kind) { T.device = kind; refreshVisible(false); } }

function refreshVisible(force) {
  if (!T.built) return;
  const mode = setting('touch') || 'auto';
  const show = mode === 'on' || (mode === 'auto' && T.device === 'touch');
  if (!force && show === T.visible) return;
  T.visible = show;
  document.documentElement.classList.toggle('tc-on', show);
  T.root.classList.toggle('touch-on', show);
  if (!show) releaseAll();
}

function applySettings() {
  if (T.built) releaseAll();
  document.documentElement.style.setProperty('--tc-s', String(scale()));
  document.documentElement.classList.toggle('tc-left', setting('touchSide') === 'left');
  refreshVisible(true);
}

function isTyping(t) {
  return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
}

/** A page that uses the whole screen for its own tools while the world goes on: land, house, inventing, looks, bringing things. */
const BUSY = ['tending', 'inventing', 'dressing', 'bringing'];
const toolOpen = () => BUSY.some((c) => document.body.classList.contains(c));

// ---------------------------------------------------------------- per frame
let lastDevice;
function frame() {
  T.raf = requestAnimationFrame(frame);
  if (!T.built && !build()) return;
  // The input module remembers the last pad indefinitely. A tap must still restore touch.
  const device = G.intent?.device;
  if (device === 'gamepad' && lastDevice !== device && T.stickId === null && !T.looks.size && !T.downs.size) markOther('gamepad');
  lastDevice = device;
  const busy = T.visible && G.mode === 'play' && toolOpen();
  if (busy !== T.busy) { T.busy = busy; document.documentElement.classList.toggle('tc-busy', busy); if (busy) releaseAll(); }
  if (busy || !T.visible || G.mode !== 'play' || document.hidden) return;
  flyFrame();
  if (!G.sys.real) updateCooldowns();
  const driving=!!G.player.ride?.car;
  if(T.pad.classList.contains('tc-driving')!==driving){
    releaseAll();
    T.pad.classList.toggle('tc-driving',driving);
    T.btn.fly.setAttribute('aria-label',driving?t('drive.drift','Drift'):t('touch.fly','Fly'));
    T.btn.fly.querySelector('.tc-g').innerHTML=svg(driving?'<path d="M4 18C18 14 2 10 15 5M10 20C24 16 8 12 21 7"/>':GLYPH.fly);
  }
  const combined = sharedJump();
  const swimming=!!G.sys.real && G.player.state==='swim';
  T.btn.fly.classList.toggle('off', !driving && (swimming || !canFly() || combined));
  const dashLabel = driving ? (G.player.ride.street||G.player.ride.lap?t('drive.end','End'):G.sys.real?t('drive.race','Race'):t('drive.time','Lap')) : G.sys.space?.airborne || G.player.ride?.space ? t('space.boost','Boost') :
    G.sys.real ? t('controls.sprint','Sprint') : t('touch.dash','Dodge');
  if (T.btn.dash.getAttribute('aria-label') !== dashLabel) T.btn.dash.setAttribute('aria-label', dashLabel);
  const gliding = !G.sys.space && G.player.state === 'glide', rising = poweredFlight();
  // Powered flight has two distinct actions, Rise and Fall. A regular
  // glide has only one, so give it the main button without duplicating it.
  const glideOnly = combined && gliding && !rising;
  T.btn.drop.classList.toggle('show', driving || !glideOnly && !!T.hud.querySelector('.tb-drop.show'));
  const dropLabel = driving ? (locale.startsWith('es')?'Freno':'Brake') : gliding || G.sys.space?.canDescend ? t('touch.fall', 'Fall') : t('touch.drop', 'Let go');
  if (T.btn.drop.getAttribute('aria-label') !== dropLabel) T.btn.drop.setAttribute('aria-label', dropLabel);
  const jumpLabel = driving ? 'Gas' : G.sys.space?.airborne ? t('touch.rise','Rise') : G.sys.space ? t('touch.jump','Jump') : swimming && !G.sys.real.underwater ? t('touch.jump','Jump') : swimming || rising ? t('touch.rise', 'Rise') : glideOnly ? dropLabel
    : gliding ? t('touch.land','Land') : G.player.grounded ? t('touch.jump','Jump')
    : combined ? t('touch.fly','Fly') : t('touch.glide','Glide');
  if (T.btn.jump.getAttribute('aria-label') !== jumpLabel) {
    T.btn.jump.setAttribute('aria-label', jumpLabel);
    T.btn.jump.querySelector('.tc-g').innerHTML = svg(driving || G.sys.space || swimming || rising || G.player.grounded ? GLYPH.jump : gliding ? GLYPH.drop : GLYPH.fly);
  }
  const lock = T.btn.lock, p = G.player;

  lock.classList.toggle('off', !!G.settings.autoTarget && !p.lockOn && !p.targetId && !G.combat.inCombat && !lock.classList.contains('down'));
}

function updateCooldowns() {
  const p = G.party;
  if (!p || !p.members || !p.members.length) return;
  const m = p.members[p.active || 0];
  const heroId = m && typeof m === 'object' ? m.id : m;
  const cb = G.sys && G.sys.combat;
  let ok = false;
  if (cb && typeof cb.cooldownInfo === 'function') {
    try { ok = cb.cooldownInfo(heroId, _cd) !== false; } catch (_) { ok = false; }
  }
  if (!ok) {
    const h = p.heroes && p.heroes[heroId];
    if (!h) return;
    _cd.skill = h.skillCd || 0; _cd.ult = h.ultCd || 0; _cd.energy = h.energy || 0;
    _cd.skillMax = _cd.skillMax || 1; _cd.ultMax = _cd.ultMax || 1; _cd.energyMax = _cd.energyMax || 1;
  }
  const fill = _cd.energyMax ? Math.min(1, _cd.energy / _cd.energyMax) : 1;
  const sig = Math.ceil(_cd.skill * 10) + '|' + Math.ceil(_cd.ult * 10) + '|' + Math.round(fill * 40);
  if (sig === T.cdSig) return;
  T.cdSig = sig;
  setCd(T.btn.skill, _cd.skill, _cd.skillMax);
  setCd(T.btn.ult, _cd.ult, _cd.ultMax);
  const en = T.btn.ult.querySelector('.tc-en i');
  if (en) en.style.transform = 'scaleX(' + fill.toFixed(3) + ')';
  T.btn.ult.classList.toggle('ready', fill >= 1 && _cd.ult <= 0.05);
}

function setCd(n, left, max) {
  const cool = left > 0.05;
  n.classList.toggle('cool', cool);
  n.style.setProperty('--cd', cool && max > 0 ? String(Math.min(1, left / max)) : '0');
  const t = n.querySelector('.tc-t');
  if (t) t.textContent = cool ? (left >= 10 ? String(Math.ceil(left)) : left.toFixed(1)) : '';
}

// ---------------------------------------------------------------- page protection
function guardPage() {
  // Keep native scrolling, map pinch and horizontal picker swipes outside the game controls.
  const guardGesture = e => { if (e.cancelable) e.preventDefault(); };
  for (const surface of [T.zones, T.pad, document.getElementById('game-canvas')]) {
    for (const ev of ['touchmove', 'gesturestart', 'gesturechange', 'dblclick']) {
      surface?.addEventListener(ev, guardGesture, { passive: false });
    }
  }
  document.addEventListener('selectstart', (e) => { if (!isTyping(e.target)) e.preventDefault(); });
  document.addEventListener('contextmenu', (e) => { if (T.device === 'touch') e.preventDefault(); });
}

// ---------------------------------------------------------------- native shell
function vibrate(ms) {
  try {
    const w = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.aglitica;
    if (w) { w.postMessage({ type: 'haptic', ms }); return; }
    if (window.AgliticaAndroid && typeof window.AgliticaAndroid.vibrate === 'function') { window.AgliticaAndroid.vibrate(ms); return; }
    if (navigator.vibrate && T.device === 'touch') navigator.vibrate(ms);
  } catch (_) { /* vibration is optional */ }
}

/** Tell the app shell whether a journey is open, so it keeps the screen on only then. */
function keepAwake() {
  const on = G.mode === 'play' || G.mode === 'menu' || G.mode === 'dialogue' || G.mode === 'dead';
  if (on === T.awake) return;
  T.awake = on;
  try {
    const w = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.aglitica;
    if (w) w.postMessage({ type: 'awake', on });
    else if (window.AgliticaAndroid && typeof window.AgliticaAndroid.awake === 'function') window.AgliticaAndroid.awake(on);
  } catch (_) { /* only the app shells listen */ }
}

function exposeShellHooks() {
  /** Android back button. Returns true when the game used it (closed something or paused).
      On the plain pause menu it returns false, so the app steps back to the phone with the world still paused. */
  window.__agliticaBack = () => {
    const modal = T.root && T.root.querySelector('.L-modal.on');
    if (!modal) {
      const closeChat = document.querySelector('#net.chatting .net-close');
      if (closeChat) { closeChat.click(); return true; }
      if (G.mode === 'menu' && G.menu === 'pause') return false;
    }
    const open = modal || (T.root && T.root.classList.contains('menu-open'));
    if (open || G.mode === 'menu' || G.mode === 'dialogue') {
      pulse('cancel');
      return true;
    }
    if (G.mode === 'play') { pulse('pause'); return true; }
    return false;
  };
  /** The app went to the background ('pause') or came back ('resume'). Saving on the
      way out is done by main.js on visibilitychange / pagehide, which web views fire too. */
  window.__agliticaLife = (state) => {
    if (state === 'pause') {
      releaseAll();
      if (G.mode === 'play') pulse('pause');
    }
  };
}

/** Press a virtual button for a few frames, then let go. */
function pulse(name) {
  inp('setVirtualButton', name, true);
  setTimeout(() => inp('setVirtualButton', name, false), 60);
}

// ---------------------------------------------------------------- init
export function init() {
  if (!document.querySelector('link[data-touch-css]')) {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = new URL('./touch.css', import.meta.url).href; l.dataset.touchCss = '1';
    document.head.appendChild(l);
  }
  if (G.settings) for (const k in DEFAULTS) if (G.settings[k] == null) G.settings[k] = DEFAULTS[k];
  // Phones can have a paired mouse or trackpad and still need a visible pad on first play.
  try { if (matchMedia('(pointer: coarse)').matches || document.getElementById('ui-root')?.classList.contains('touch-on')) T.device = 'touch'; } catch (_) { /* old browsers */ }

  window.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' || e.pointerType === 'pen') markTouch();
  }, true);
  window.addEventListener('pointermove', movePointer, { passive: true, capture: true });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) window.addEventListener(ev, finishPointer, true);
  window.addEventListener('pagehide', releaseAll);
  window.addEventListener('resize', () => { if (T.stickId !== null) releaseStick(); });
  if (window.screen?.orientation?.addEventListener) screen.orientation.addEventListener('change', releaseAll);
  else window.addEventListener('orientationchange', releaseAll);
  window.addEventListener('touchstart', markTouch, { passive: true, capture: true });
  window.addEventListener('keydown', (e) => { if (G.mode === 'play' && !isTyping(e.target) && !e.repeat && !e.isComposing && !T.looks.size && !T.downs.size && T.stickId === null) markOther('kbm'); }, true);
  window.addEventListener('blur', releaseAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });

  on('settings:changed', (p) => {
    if (!p || p.key === 'touch' || p.key === 'touchSize' || p.key === 'touchSide') applySettings();
  });
  on('mode:changed', (p) => { if (p && p.mode !== 'play') releaseAll(); keepAwake(); });
  on('hit', (p) => {
    if (!p || p.target !== 'hero' || p.blocked) return;
    vibrate(p.heavy || p.killed ? 45 : 18);
  });

  exposeShellHooks();
  build();
  if (!T.raf) T.raf = requestAnimationFrame(frame);
}

/** For tests and the app shell: are the thumb controls showing? */
export function isShown() { return T.visible; }
