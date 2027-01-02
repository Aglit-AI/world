// =============================================================================
// Lumenreach — input.js
// Every input device (keyboard + mouse, gamepad, the touch controls ui.js draws)
// is folded into the one device-agnostic G.intent object each frame.
// Levels are read from the live device state; edges are queued by the event
// handlers and handed out for exactly one frame (update() fills them,
// endFrame() clears them). See CONTRACT.md §10.7.
// =============================================================================
import { G, C, on, clearIntentEdges, clamp } from '../../core.js';

// ---- tuning -----------------------------------------------------------------
const MOUSE_SENS = 0.0024;        // rad per pixel of mouse travel at sens 1
const PAD_LOOK_YAW = 3.1;         // rad/s at full right-stick deflection
const PAD_LOOK_PITCH = 2.0;
const PAD_DEADZONE = 0.18;
const WHEEL_STEP = 0.7;           // metres of camera distance per wheel notch
const TOUCH_MOUSE_GUARD = 700;    // ms: ignore the mouse events browsers synthesise after a touch

// ---- logical buttons ----------------------------------------------------------
// Each has a level per source (keyboard/mouse, virtual, gamepad) and a queued press.
const BUTTONS = ['gas','brake','attack', 'skill', 'ult', 'jump', 'sprint', 'interact', 'drop', 'lockOn', 'confirm', 'cancel'];
const kbm = {}, virt = {}, pad = {}, padPrev = {}, pressed = {};
for (const b of BUTTONS) { kbm[b] = false; virt[b] = false; pad[b] = false; padPrev[b] = false; pressed[b] = false; }

// Keyboard codes -> held logical button.
const KEY_BUTTON = {
  KeyK: 'attack', KeyE: 'skill', KeyQ: 'ult', Space: 'jump', ShiftLeft: 'sprint', ShiftRight: 'sprint',
  KeyF: 'interact', KeyX: 'drop', KeyT: 'lockOn', Enter: 'confirm', NumpadEnter: 'confirm',
};
// Keyboard codes -> menu id (edge only).
const KEY_MENU = { KeyB: 'bag', KeyM: 'map', KeyC: 'character', KeyJ: 'quests', KeyI: 'pause' };
const KEY_SWITCH = { Digit1: 1, Digit2: 2, Digit3: 3, Digit4: 4, Numpad1: 1, Numpad2: 2, Numpad3: 3, Numpad4: 4 };
// Keys whose browser default (scrolling, focus change, quick find) would fight the game.
const PREVENT = { Space: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, Tab: 1, Slash: 1, Quote: 1 };

const keys = Object.create(null);   // code -> true while held
let canvas = null;
let inited = false;

// pending one-frame values (filled by handlers, consumed by update)
let pendMenu = null, pendSwitch = 0, pendZoom = 0;
let mouseDX = 0, mouseDY = 0;       // pixels since the last update
let virtLookX = 0, virtLookY = 0;   // radians since the last update
let stickX = 0, stickY = 0;         // virtual stick

// mouse / pointer-lock state
let cursorX=0,cursorY=0;
let dragButtons = 0, dragX = 0, dragY = 0;
let locked = false;
let lockEverWorked = false, lockFails = 0, lockUnavailable = false;   // lockFails: refusals since the last success
let lockPending = false;            // a request is out; one refusal may arrive as an event AND a rejected promise
let lastTouchAt = -1e9;
// Free look: where the browser will not capture the mouse, the camera follows plain mouse movement, and keeps
// turning while the pointer rests near the left or right edge (it cannot travel any further there).
const EDGE_ZONE = 0.09, EDGE_LOOK = 2.6;   // share of the window width; rad/s at the very edge
let edgeLook = 0;                          // -1..1
let lastDevice = 'kbm';

const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

const NOT_TEXT = { range: 1, checkbox: 1, radio: 1, button: 1, submit: 1 };
function typingInField() {
  const el = typeof document !== 'undefined' ? document.activeElement : null;
  if (!el) return false;
  const tag = el.tagName;
  if (tag === 'INPUT') return !NOT_TEXT[el.type];      // a focused slider must not swallow Esc
  return tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable === true;
}
function press(name) { pressed[name] = true; }
// A tap still dodges immediately. A second press during that dodge
// commits to a sprint without needing to hold the button down.
let sprintLatched = false, lastSprintTap = -Infinity;
function resetSprint() {
  sprintLatched = false;
  lastSprintTap = -Infinity;
}
function releaseAll() {
  G.pendingChoice = null;
  resetSprint();
  for (const k in keys) delete keys[k];
  for (const b of BUTTONS) { kbm[b] = false; }
  dragButtons = 0; edgeLook = cursorX = cursorY = 0;
  mouseDX = 0; mouseDY = 0;
}
function onCanvas(e) {
  if (!canvas) return false;
  if (e.target === canvas || (locked && document.pointerLockElement === canvas)) return true;
  // The thumb zones cover the canvas but ignore mice. Route clicks, drags
  // and wheel zoom through those bare zones only, never through HUD buttons.
  return G.mode === 'play' && !G.uiHold && !!e.target?.matches?.('.tc-look, .tc-stickzone, .stick-zone');
}
function fromTouch() { return nowMs() - lastTouchAt < TOUCH_MOUSE_GUARD; }

// ---- keyboard -----------------------------------------------------------------
function onKeyDown(e) {
  const code = e.code;
  if (typingInField() && !(code === 'Escape' && G.mode === 'menu' && !e.isComposing && !e.defaultPrevented)) return;
  // Some browsers swallow Esc before dispatching the key. Both paths
  // release mouse look without changing the current screen.
  if ((code === 'AltLeft' || code === 'Escape') && locked && G.mode === 'play' && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    exitPointerLock();
    return;
  }
  // Only while the world has the keyboard: in menus / on the title Space, Tab and arrows keep their normal DOM meaning.
  const worldHasKeys = G.mode === 'play' || G.mode === 'dialogue' || G.mode === 'dead';
  if (worldHasKeys && PREVENT[code] && !e.ctrlKey && !e.metaKey) e.preventDefault();
  if (e.metaKey) { releaseAll(); return; }          // macOS sends no keyup for keys let go while Cmd is down
  if (e.ctrlKey || e.altKey) return;                // leave browser shortcuts alone
  lastDevice = 'kbm';
  if (e.repeat) return;
  if (code === 'KeyF' && G.focus?.kind === 'mount') return;
  const digit = /^(Digit|Numpad)[1-9]$/.test(code) ? Number(code.at(-1)) :
    (!code || code === 'Unidentified') && /^[1-9]$/.test(e.key) ? Number(e.key) : 0;
  // Dialogue consumes switchTo in both worlds, independently of the play quick bar.
  if (digit && G.mode === 'dialogue' && G.dialogue.active && G.dialogue.choices?.[digit - 1] &&
      !e.shiftKey && !e.defaultPrevented && !e.isComposing) {
    e.preventDefault();
    pendSwitch = digit;
    return;
  }
  if (digit && G.sys.real && G.mode === 'play' && G.focus && G.numberedChoices.length &&
      !G.uiHold && !e.shiftKey && !e.defaultPrevented && !e.isComposing &&
      !G.sys.home?.tending && !G.sys.build?.isOpen?.()) {
    const item = G.numberedChoices[digit - 1];
    if (item) {
      e.preventDefault();
      G.pendingChoice = { item, prompt: item.prompt, label: item.label };
      return;
    }
  }
  keys[code] = true;
  const b = KEY_BUTTON[code];
  if (b === 'confirm' && e.target && e.target.tagName === 'BUTTON') return;   // the browser clicks a focused button itself
  if (b) {
    kbm[b] = true; press(b);
    if (b === 'interact') press('confirm');                         // F both interacts and confirms
    if (b === 'jump' && G.mode === 'dialogue') press('confirm');    // Space advances dialogue lines
  }
  if (KEY_MENU[code] && !e.shiftKey && !e.defaultPrevented && !e.isComposing && !G.uiHold) pendMenu = KEY_MENU[code];
  const slot = G.sys.real ? 0 : KEY_SWITCH[code];
  if (slot && G.mode === 'play' && !G.uiHold && !G.sys.home?.tending && !G.sys.build?.isOpen?.() &&
      !e.defaultPrevented && !e.isComposing && !e.target?.closest?.('input,textarea,select,[contenteditable=true]')) {
    // Only live play owns the quick bar. Dialogue choices and editors keep their numbers.
    e.preventDefault();
    if (slot === 1) G.sys.weaponswap?.step(e.shiftKey ? -1 : 1);
    else if (slot === 4) G.sys.trapping?.quickTrap();
    else G.sys.potions?.remedy(slot === 3);
  } else if (slot) pendSwitch = slot;
  if (code === 'Escape') press('cancel');
}
function onKeyUp(e) {
  const code = e.code;
  if (code === 'MetaLeft' || code === 'MetaRight' || code === 'OSLeft' || code === 'OSRight') { releaseAll(); return; }
  delete keys[code];
  const b = KEY_BUTTON[code];
  if (!b) return;
  // two physical keys can share one button (both Shifts, both Enters): stay down while either is held
  let still = false;
  for (const k in KEY_BUTTON) if (KEY_BUTTON[k] === b && keys[k]) { still = true; break; }
  kbm[b] = still;
}

// ---- mouse --------------------------------------------------------------------
function onMouseDown(e) {
  if (fromTouch()) return;
  lastDevice = 'kbm';
  if (!onCanvas(e)) return;
  // Make drag work from the first click, even when the browser denies
  // capture (including immediately after Escape). Dream Land keeps left attack.
  if (!locked && G.mode === 'play' && !G.uiHold && (e.button === 2 || (e.button === 0 && G.sys.real))) {
    dragButtons |= e.button === 0 ? 1 : 2;
    dragX = e.clientX; dragY = e.clientY;
  }
  if (e.button === 0) {
    if (G.mode === 'play' && !locked && !lockUnavailable) {
      requestPointerLock();
      // Once we know capture works here, a click that only re-grabs the mouse must not also swing the weapon.
      // Until then, or while the browser is refusing (it does so for a moment after Esc), the click attacks.
      if (lockEverWorked && lockFails === 0) return;
    }
    kbm.attack = true; press('attack');
  } else if (e.button === 1) {
    e.preventDefault();               // no auto-scroll cursor
    press('lockOn');
  }
}
function onMouseUp(e) {
  if (e.button === 0) { kbm.attack = false; dragButtons &= ~1; }
  else if (e.button === 2) dragButtons &= ~2;
}
function onMouseMove(e) {
  if (fromTouch()) return;
  dragButtons &= e.buttons;
  const over = !locked && !dragButtons && G.mode === 'play' && !G.uiHold && onCanvas(e);
  // Captured mice and drags already steer the camera. In a free cursor
  // browser aim through the pixel under the pointer on the game canvas.
  cursorX=cursorY=0;
  const flight=over&&(G.player.ride?.space||G.sys.space?.airborne||G.sys.real?.underwater);
  if(flight){
    const box=canvas.getBoundingClientRect();
    if(box.width&&box.height){
      cursorX=2*(e.clientX-box.left)/box.width-1;
      cursorY=1-2*(e.clientY-box.top)/box.height;
      lastDevice='kbm';
    }
  }
  const free = over && lockUnavailable && !flight;
  edgeLook = 0;
  if (free) {
    const u = e.clientX / Math.max(1, window.innerWidth);
    if (u < EDGE_ZONE) edgeLook = -clamp((EDGE_ZONE - u) / EDGE_ZONE, 0, 1);
    else if (u > 1 - EDGE_ZONE) edgeLook = clamp((u - 1 + EDGE_ZONE) / EDGE_ZONE, 0, 1);
  }
  if (locked || dragButtons || free) {
    // Uncaptured drags have reliable CSS coordinates on both mouse and trackpad.
    const dx = dragButtons ? e.clientX - dragX : e.movementX || 0;
    const dy = dragButtons ? e.clientY - dragY : e.movementY || 0;
    dragX = e.clientX; dragY = e.clientY;
    // A few browsers report one huge delta right after the lock is taken.
    if (Math.abs(dx) < 400 && Math.abs(dy) < 400) { mouseDX += dx; mouseDY += dy; }
    lastDevice = 'kbm';
  }
}
function onWheel(e) {
  if (!onCanvas(e)) return;
  e.preventDefault();
  // Trackpads send many tiny pixel deltas for one scroll. Counting each
  // as a whole notch drove the camera from its starting distance to minimum
  // in five events. Mouse wheels can report lines or pages instead.
  const units = e.deltaMode === 1 ? 3 : e.deltaMode === 2 ? 1 : 100;
  pendZoom += clamp(e.deltaY / units, -1, 1) * WHEEL_STEP;
  lastDevice = 'kbm';
}
function onContextMenu(e) { if (onCanvas(e)) e.preventDefault(); }

// ---- pointer lock ---------------------------------------------------------------
function onLockChange() {
  const was = locked;
  lockPending = false;
  locked = !!canvas && document.pointerLockElement === canvas;
  document.documentElement.classList.toggle('game-captured', locked);
  if (locked) { lockEverWorked = true; lockFails = 0; lockUnavailable = false; dragButtons = 0; return; }
  if (was) kbm.attack = false;
}
function onLockError() {
  if (!lockPending) return;
  lockPending = false;
  lockFails++;
  // Sandboxed frames without pointer-lock permission fail every time: fall back to right-drag look for good.
  if (!lockEverWorked && lockFails >= 3) lockUnavailable = true;
}

/** Ask the browser to capture the mouse. Must run inside a user-gesture handler. Never throws. */
export function requestPointerLock() {
  if (!canvas || lockUnavailable) return;
  if (lastDevice === 'touch' || lastDevice === 'gamepad' || fromTouch()) return;
  try {
    if (document.pointerLockElement === canvas) return;
    if (typeof canvas.requestPointerLock !== 'function') { lockUnavailable = true; return; }
    lockPending = true;
    const r = canvas.requestPointerLock();
    if (r && typeof r.catch === 'function') r.catch(onLockError);
  } catch (err) { onLockError(); }
}
/** True when the player steers with the mouse and capture is known to work: menus and dialogues may take it back. */
export function wasCaptured() { return lockEverWorked && !lockUnavailable && lastDevice === 'kbm'; }
/** Give the mouse back (menus, dialogue choices). Never throws and never triggers the pause menu. */
export function exitPointerLock() {
  try {
    if (typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock();
    }
  } catch (err) { /* ignore */ }
}

// ---- virtual (touch) controls, driven by ui.js -----------------------------------
/** Touch stick, -1..1 (x right, y forward). */
export function setVirtualStick(x, y) {
  stickX = clamp(+x || 0, -1, 1); stickY = clamp(+y || 0, -1, 1);
  if (stickX !== 0 || stickY !== 0) lastDevice = 'touch';
}
/** Touch button: 'attack','skill','ult','jump','rise','sprint','interact','drop','lockOn','switch1'..'switch4','map','pause'. */
export function setVirtualButton(name, down) {
  down = !!down;
  if (down) lastDevice = 'touch';
  // Rise shares Jump's held state and release, but tapping it must never
  // queue the jump edge that folds the wings. Fall owns that action.
  if (name === 'rise') { virt.jump = down; return; }
  if (name === 'map' || name === 'pause') { if (down) pendMenu = name; return; }
  if (typeof name === 'string' && name.length === 7 && name.indexOf('switch') === 0) {
    const n = name.charCodeAt(6) - 48;
    if (down && n >= 1 && n <= 4) pendSwitch = n;
    return;
  }
  if (!(name in virt)) return;
  if (down && !virt[name]) {
    press(name);
    if (name === 'interact') press('confirm');
  }
  virt[name] = down;
}
/** Touch look drag, radians (x right, y down). Sensitivity and invert-Y from the settings are applied here. */
export function addVirtualLook(dx, dy) {
  virtLookX += +dx || 0; virtLookY += +dy || 0;
  lastDevice = 'touch';
}

// ---- gamepad (standard mapping) ---------------------------------------------------
const PAD_MAP = [
  [0, 'jump'], [1, 'sprint'], [2, 'attack'], [3, 'skill'], [5, 'ult'], [4, 'interact'], [11, 'lockOn'], [10, 'drop'],
];
const padState = { lx: 0, ly: 0, rx: 0, ry: 0, start: false, back: false, du: false, dr: false, dd: false, dl: false };
const padEdge = { start: false, back: false, du: false, dr: false, dd: false, dl: false };
const dz = (v) => (Math.abs(v) < PAD_DEADZONE ? 0 : (v - Math.sign(v) * PAD_DEADZONE) / (1 - PAD_DEADZONE));
const btn = (gp, i) => { const b = gp.buttons[i]; return !!b && (b.pressed || b.value > 0.5); };

/** Updates one edge-only pad button; returns 1 on the frame it goes down. */
function padEdgeOf(gp, key, i) {
  const d = btn(gp, i);
  padEdge[key] = d && !padState[key];
  padState[key] = d;
  return padEdge[key] ? 1 : 0;
}

function pollGamepad() {
  let gp = null;
  try {
    const list = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : null;
    if (list) for (let i = 0; i < list.length; i++) { const g = list[i]; if (g && g.connected && g.buttons && g.buttons.length >= 12) { gp = g; break; } }
  } catch (err) { gp = null; }
  if (!gp) {
    for (const b of BUTTONS) { pad[b] = false; padPrev[b] = false; }
    padState.lx = padState.ly = padState.rx = padState.ry = 0;
    return;
  }
  const ax = gp.axes || [];
  padState.lx = dz(ax[0] || 0); padState.ly = dz(ax[1] || 0);
  padState.rx = dz(ax[2] || 0); padState.ry = dz(ax[3] || 0);
  let active = padState.lx !== 0 || padState.ly !== 0 || padState.rx !== 0 || padState.ry !== 0;
  for (let i = 0; i < PAD_MAP.length; i++) {
    const name = PAD_MAP[i][1], down = btn(gp, PAD_MAP[i][0]);
    pad[name] = down;
    if (down && !padPrev[name]) {
      press(name); active = true;
      if (name === 'interact') press('confirm');
      // outside of play the face buttons drive menus and dialogue: A confirms, B backs out
      if (name === 'jump' && G.mode !== 'play') press('confirm');
      if (name === 'sprint' && G.mode !== 'play') press('cancel');
    }
    padPrev[name] = down;
  }
  if (padEdgeOf(gp, 'start', 9) | padEdgeOf(gp, 'back', 8) | padEdgeOf(gp, 'du', 12) | padEdgeOf(gp, 'dd', 13) |
      padEdgeOf(gp, 'dl', 14) | padEdgeOf(gp, 'dr', 15)) active = true;
  if (padEdge.start) { if (G.mode === 'menu') press('cancel'); else pendMenu = 'pause'; }
  if (padEdge.back) pendMenu = 'map';
  if (padEdge.du) pendSwitch = 1; else if (padEdge.dr) pendSwitch = 2; else if (padEdge.dd) pendSwitch = 3; else if (padEdge.dl) pendSwitch = 4;
  if (active) lastDevice = 'gamepad';
}

// ---- module API ---------------------------------------------------------------------
export function init(ctx) {
  canvas = (ctx && ctx.canvas) || (G.three && G.three.canvas) || null;
  if (inited || typeof window === 'undefined') return;   // listeners are added exactly once
  inited = true;
  const passive = { passive: true }, active = { passive: false };
  window.addEventListener('keydown', onKeyDown, active);
  window.addEventListener('keyup', onKeyUp, passive);
  window.addEventListener('mousedown', onMouseDown, active);
  window.addEventListener('mouseup', onMouseUp, passive);
  window.addEventListener('mousemove', onMouseMove, passive);
  window.addEventListener('wheel', onWheel, active);
  document.documentElement.addEventListener('mouseleave', () => { edgeLook = cursorX = cursorY = 0; }, passive);
  try {   // an embedded browser can forbid capture outright: do not make the player click three times to find out
    const fp = document.featurePolicy;
    if (fp && typeof fp.features === 'function' && fp.features().includes('pointer-lock') && !fp.allowsFeature('pointer-lock')) lockUnavailable = true;   // unknown features also answer 'not allowed'
  } catch (err) { /* capture is simply tried on the first click */ }
  window.addEventListener('contextmenu', onContextMenu, active);
  window.addEventListener('blur', releaseAll, passive);
  window.addEventListener('touchstart', () => { lastTouchAt = nowMs(); }, passive);
  window.addEventListener('touchend', () => { lastTouchAt = nowMs(); }, passive);
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); }, passive);
  document.addEventListener('pointerlockchange', onLockChange, passive);
  document.addEventListener('pointerlockerror', onLockError, passive);
  // Leaving play (menu, dialogue, death, title) must never leave a button stuck down.
  on('mode:changed', () => { resetSprint(); kbm.attack = false; G.intent.attackHeldT = 0; dragButtons = 0; edgeLook = cursorX = cursorY = 0; });
}

/** Fill G.intent from every device. Called first thing each frame in every mode. */
export function update(dt) {
  const it = G.intent;
  pollGamepad();

  // --- movement: keyboard + touch stick + left stick, clamped to the unit circle
  let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  let mz = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  const keyboardMove = mx !== 0 || mz !== 0;
  mx += stickX + padState.lx;
  mz += stickY - padState.ly;
  const len = Math.hypot(mx, mz);
  if (len > 1) { mx /= len; mz /= len; }
  it.moveX = mx; it.moveZ = mz;
  if(G.player.ride?.car){
    if(virt.brake||pressed.brake)it.moveZ=-1;
    else if(virt.gas||pressed.gas)it.moveZ=1;
  }

  // --- look: mouse + right stick + touch drag (all get sensitivity and invert-Y)
  const sens = G.settings.sens > 0 ? G.settings.sens : 1;
  let lx = mouseDX * MOUSE_SENS, ly = mouseDY * MOUSE_SENS;
  lx += padState.rx * Math.abs(padState.rx) * PAD_LOOK_YAW * dt;      // squared response: fine aim near the centre
  ly += padState.ry * Math.abs(padState.ry) * PAD_LOOK_PITCH * dt;
  if (lockUnavailable && G.mode === 'play' && !G.uiHold) lx += edgeLook * EDGE_LOOK * dt;
  lx += virtLookX; ly += virtLookY;
  it.lookX = lx * sens;
  it.lookY = ly * sens * (G.settings.invertY ? -1 : 1);
  mouseDX = 0; mouseDY = 0; virtLookX = 0; virtLookY = 0;

  it.zoom = pendZoom; pendZoom = 0;

  // --- levels
  const held = (b) => kbm[b] || virt[b] || pad[b];
  // Space is thrust from the pad through cruise. Touch Rise and gamepad
  // Jump stay independent, including when a thumb is on the stick.
  const ride=G.player.ride;
  const powered=G.mode==='play'&&(G.sys.space?.airborne||ride?.space);
  const aiming=powered||(G.mode==='play'&&G.sys.real?.underwater);
  if(!aiming||locked||dragButtons||G.uiHold||fromTouch()||lastDevice!=='kbm')cursorX=cursorY=0;
  it.aimX=cursorX;it.aimY=cursorY;
  const navigating=G.sys.space?.navigating;
  const keyBoost=powered&&kbm.jump;
  it.boost=!!(powered&&(keyBoost||virt.sprint||pad.sprint));
  if(it.boost&&ride?.space){
    if(G.sys.space?!G.sys.space.airborne:G.player.grounded)ride.takingOff=true;
  }
  if(it.boost&&!navigating&&len<=.05&&!virt.jump&&!pad.jump)it.moveZ=1;
  if(navigating&&keyBoost&&keys.KeyW&&!mx&&mz>0)it.moveZ=0;
  it.jumpHeld=!!(virt.jump||pad.jump||kbm.jump&&!powered);
  const onFoot = G.mode === 'play' && !G.uiHold && !ride && !powered &&
    !G.player.shape && G.player.grounded && !G.sys.real?.ski?.riding && !typingInField();
  let consumeDash = false;
  if (!onFoot || len <= 0.2 || G.player.stamina <= 0) {
    resetSprint();
  } else if (pressed.sprint) {
    const now = nowMs();
    if (sprintLatched || now - lastSprintTap <= 330) {
      sprintLatched = !sprintLatched;
      lastSprintTap = -Infinity;
      consumeDash = true;
    } else lastSprintTap = now;
  }
  it.sprint = it.boost || sprintLatched || (held('sprint') && !consumeDash);
  // WASD and arrows jog by default. Comma opts into the same slow
  // walk as a half-tilted stick without changing sprint or dash.
  const slowWalk = keyboardMove && keys.Comma;
  if (onFoot && !it.sprint && len > 0 && (!keyboardMove || slowWalk)) {
    const walk = 1.2 / C.WALK_SPEED;
    const amount = Math.min(1, len);
    // Preserve precision for small movements and reach a jog without
    // requiring the thumb to sit at the very edge of the touch pad.
    const touch=G.sys.real && !keyboardMove && (stickX!==0||stickY!==0);
    const pace = touch ? amount*(.48+.52*amount) : slowWalk ? walk * amount : amount <= 0.5
      ? 2 * amount * walk : walk + (2 * amount - 1) * (1 - walk);
    it.moveX *= pace / amount;
    it.moveZ *= pace / amount;
  }
  const atk = held('attack');
  it.attackReleased = it.attackHeld && !atk;
  it.attackHeld = atk;
  it.attackHeldT = atk ? it.attackHeldT + dt : 0;

  // --- edges (true for this one frame)
  it.jump = pressed.jump && !(powered && !virt.jump && !pad.jump);
  it.dash = pressed.sprint && !consumeDash;
  it.attack = pressed.attack;
  if (pressed.attack && !atk) it.attackReleased = true;   // tap shorter than a frame
  it.skill = pressed.skill;
  it.ult = pressed.ult;
  it.interact = pressed.interact;
  it.interactHeld = held('interact');
  it.lockOn = pressed.lockOn;
  it.drop = pressed.drop;
  it.dropHeld = held('drop');
  it.confirm = pressed.confirm;
  it.cancel = pressed.cancel;
  it.switchTo = pendSwitch; pendSwitch = 0;
  it.menu = pendMenu; pendMenu = null;
  for (const b of BUTTONS) pressed[b] = false;

  it.device = lastDevice;
  it.pointerLocked = locked;
  const match=G.sys.matchAction;
  if(match&&G.mode==='play'&&!G.sys.mapTravelLocked&&!G.uiHold){
    const strike=it.jump||it.interact||it.attack||it.confirm;
    const leave=it.cancel;
    const {lookX,lookY,zoom}=it;clearIntentEdges(it);it.lookX=lookX;it.lookY=lookY;it.zoom=zoom;
    it.jumpHeld=it.dropHeld=it.attackHeld=it.boost=false;
    it.attackHeldT=0;it.menu=null;it.switchTo=0;
    if(leave)match.leave();else if(strike)match.hit();
  }
  // Consume every device normally, then discard commands during map travel.
  // This drains taps and deltas without pausing the world streaming loop.
  if (G.sys.mapTravelLocked) {
    clearIntentEdges(it);
    it.moveX = it.moveZ = it.aimX = it.aimY = it.attackHeldT = 0;
    it.jumpHeld = it.attackHeld = it.dropHeld = it.sprint = it.boost = false;
    releaseAll();
  }
}

/** Clear the one-frame fields. Called last thing each frame. */
export function endFrame() { clearIntentEdges(G.intent); }
