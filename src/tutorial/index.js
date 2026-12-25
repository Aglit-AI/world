// =============================================================================
// Aglit World  tutorial/index.js
// First Light, the short playable tutorial (CREATOR.md 6). Loaded by the Own
// world hub (creator/index.js MORE) with { ctx, home, own, G }. Starts by itself
// only for a new game, 1.5 s after play begins; old saves never start it. It can
// be skipped step by step, ended at any time and played again from Settings.
// State: G.world.tutorial = { v:1, state:'on'|'ended'|'done', at, done:{}, later:{} }.
// Public: G.sys.tutorial = { start({fresh}), end(), skipStep(), resume(), wait(bool), status() }.
// Budget: one small test per frame, no allocation per frame, DOM only on change.
// =============================================================================
import { on, emit } from '../core.js';
import { STEPS, LABELS, fill } from './steps.js';
import { mount, paint, place } from './card.js';

const SORRY = 'We will leave that for another day.';
const ENDED = 'All right. You can play it again from Settings.';
const EVENTS = ['player:jump', 'player:dash', 'player:teleport', 'hit', 'reaction', 'party:switch', 'creator:changed', 'home:changed', 'pet:stroked'];

let G = null, own = null, home = null, env = null;
let list = [], cur = -1, step = null, s = {}, t = 0, phase = -1;
let running = false, okT = 0, okLine = '', msgT = 0, msgLine = '', back = false;
let armed = '', armT = 0, held = false, fresh = false, dirty = false, placeT = 0, folded = '', device = '';

const blank = () => ({ v: 1, state: 'on', at: '', done: {}, later: {} });
/** The saved record, repaired. Unknown or damaged means ended. */
function rec() {
  const w = G.world; if (!w) return null; const r = w.tutorial;
  if (r === undefined) return null;
  if (!r || typeof r !== 'object' || r.v !== 1 || !['on', 'ended', 'done'].includes(r.state)) { w.tutorial = { v: 1, state: 'ended', at: '', done: {}, later: {} }; return w.tutorial; }
  if (!r.done || typeof r.done !== 'object') r.done = {}; if (!r.later || typeof r.later !== 'object') r.later = {}; if (typeof r.at !== 'string') r.at = '';
  return r;
}
const save = () => emit('save:request', {});

function linked() {
  const L = G.sys && G.sys.link; if (!L) return null;
  let v = null; try { v = typeof L.state === 'function' ? L.state() : L; } catch (err) { v = null; }
  return v && v.connected ? (typeof v.name === 'string' && v.name.trim() ? v.name.trim().slice(0, 40) : 'Test driver') : null;
}
function labels() {
  device = (G.intent && G.intent.device) || 'kbm';
  const d = env.d, L = LABELS[device] || LABELS.kbm; for (const k in L) d[k] = L[k];
  const n = linked(); d.linked = !!n; d.name = n || '';
}
const onLot = () => { const p = G.player.pos; return !!home && (home.owns(p.x, p.z) || !!home.tending); };
const kbm = () => device === 'kbm' && !(G.ui && G.ui.touchSeen);
function unlock() { if (document.pointerLockElement && G.sys.input && G.sys.input.exitPointerLock) G.sys.input.exitPointerLock(); }
function relock() { if (kbm() && G.mode === 'play' && !G.uiHold && G.sys.input && G.sys.input.requestPointerLock) G.sys.input.requestPointerLock(); }

function safe(fn, ...a) { if (!fn) return undefined; try { return fn(...a); } catch (err) { console.error('[tutorial] ' + (step ? step.id : '') + ' failed:', err); return 'sorry'; } }

// ---------- steps ----------
function build() {
  const r = rec(); list = [];
  for (const st of STEPS) { let ok = true; if (st.when) { try { ok = !!st.when(env); } catch (err) { ok = false; } } if (ok) list.push(st); else if (st.later && r) r.later[st.id] = 1; }
}
function enter(i) {
  leaveStep();
  cur = i; step = list[i] || null; t = 0; phase = -1; okT = 0; s = {}; env.d.reaction = '';
  const r = rec(); if (!step) { finish('done'); return; }
  if (r) { r.at = step.id; save(); }
  if (step.enter && safe(step.enter, s, env) === 'sorry') { pass(SORRY); return; }
  if (step.buttons) unlock();
  dirty = true;
}
function leaveStep() { if (step && step.leave) safe(step.leave, s, env); step = null; }
/** The step is over: a tick and its good line for 1.6 s, then the next one. */
function pass(line, skipped) {
  if (!step || okT > 0) return; const r = rec();
  if (r) { if (skipped) r.later[step.id] = 1; else r.done[step.id] = 1; save(); }
  leaveStep(); okLine = line || ''; okT = line ? 1.6 : 0.01; dirty = true;
}
function next() { enter(cur + 1); }

function start(opts = {}) {
  if (!G.world) return false;
  const r0 = rec(); if (opts.fresh || !r0) G.world.tutorial = blank();
  const r = rec(); r.state = 'on'; labels(); build(); if (!list.length) return false;
  let i = 0; if (!opts.fresh && r.at) { const k = list.findIndex((x) => x.id === r.at); if (k >= 0) i = k; }
  running = true; back = false; armed = ''; msgT = 0; mount(act); enter(i); return true;
}
function finish(state, line) {
  leaveStep(); const r = rec(); if (r) { r.state = state; save(); }
  running = false; cur = -1; okT = 0; back = false;
  if (line) { msgLine = line; msgT = 3.5; dirty = true; } else paint(null);
}
const end = () => { if (running || back) finish('ended', ENDED); };
const skipStep = () => { if (running && step) { pass('', true); return true; } return false; };
function resume() { if (!running) return false; if (folded === 'away' && own && typeof own.enter === 'function') own.enter(); return true; }

function act(a) {
  let lock = true;
  if (a === 'next') { if (step) pass(''); }
  else if (a === 'end' || a === 'quit') { end(); lock = false; }
  else if (a === 'skip') skipStep();
  else if (a === 'later' || a === 'pass') { if (step) pass(step.good ? fill(step.good(env.d), env.d) : ''); }
  else if (a === 'enter') { if (own && own.enter) own.enter(); }
  else if (a === 'resume') resume();
  else if (a === 'creator') { if (own && own.openCreator && !own.openCreator()) pass(SORRY); lock = false; }
  else if (a === 'village') { const w = G.world.ownWorld; if (w) w.back = null; if (onLot() && own.leave) own.leave(); finish('done'); }
  else if (a === 'finish') finish('done');
  else if (a === 'goon') start({});
  else if (a === 'stopback') { back = false; finish('ended', ENDED); lock = false; }
  dirty = true; if (lock && !step?.buttons) relock();
}

// ---------- the card ----------
function model() {
  if (msgT > 0) return { title: msgLine, buttons: [] };
  if (back) { const r = rec(), st = STEPS.find((x) => x.id === (r && r.at)); return { title: 'Welcome back.', text: 'We were at: ' + (st ? st.title.replace(/\.$/, '') : 'First Light') + '.', buttons: [['Go on', 'goon', true], ['End', 'stopback']] }; }
  if (folded) return { fold: true, buttons: [['Tutorial · Resume', 'resume']] };
  const bars = list.map((x, i) => (i < cur ? 2 : i === cur ? (okT > 0 ? 2 : 1) : 0));
  if (okT > 0) { const done = list[cur]; return { bars, ok: true, title: okLine || (done ? done.title : ''), buttons: [] }; }
  if (!step) return null;
  const d = env.d, m = { bars, title: fill(step.title, d), text: fill(step.text(d), d), hint: '', buttons: step.buttons ? step.buttons(d) : [], foot: [] };
  if (step.id === 'hello' || step.id === 'end') { m.bars = []; return m; }
  if (phase >= 1 && step.hint) m.hint = fill(step.hint(d), d);
  if (!step.free) m.foot.push(['Skip this step', 'skip']);
  m.foot.push(['End tutorial', 'quit']);
  if (phase >= 2 && !step.buttons) m.buttons = [['Next', 'later']];
  return m;
}

function events() {
  for (const n of EVENTS) on(n, (e) => { if (!running || !step || okT > 0 || folded || !step.on) return; safe(step.on, n, e, s, env); });
  on('game:start', (e) => {
    if (G.sys.real) { armed = ''; paint(null); return; }
    if (running) finish(rec() && rec().state === 'on' ? 'on' : 'ended'); paint(null); back = false; msgT = 0;
    const r = rec();
    if ((e && e.isNew) || fresh) { fresh = false; G.world.tutorial = blank(); armed = 'new'; armT = 1.5; }
    else if (r && r.state === 'on') { armed = 'back'; armT = 1.5; }
    else armed = '';
  });
  on('mode:changed', () => { if (G.mode === 'title' || G.mode === 'boot') { if (running) { leaveStep(); running = false; } back = false; msgT = 0; armed = ''; paint(null); } });
}

/** A Settings row: Tutorial [Play from the start]. Added beside the game's own rows while Settings is open. */
function settingsRow() {
  const box = document.querySelector('.settings'); if (!box || box.offsetParent === null || box.querySelector('.set-row.tut')) return;
  const row = document.createElement('div'); row.className = 'set-row tut';
  const lab = document.createElement('label'); lab.textContent = 'Tutorial';
  const ctl = document.createElement('div'); ctl.className = 'set-ctl';
  const b = document.createElement('button'); b.type = 'button'; b.className = 'seg'; b.textContent = 'Play from the start';
  b.addEventListener('click', () => {
    if (G.world && G.mode !== 'title' && G.mode !== 'boot') { G.world.tutorial = blank(); save(); armed = 'new'; armT = 0.6; if (running) { leaveStep(); running = false; paint(null); } b.textContent = 'Starts when you return to play'; }
    else { fresh = true; b.textContent = 'Starts with your next game'; }
  });
  ctl.append(b); row.append(lab, ctl); box.append(row);
}

// ---------- hub interface ----------
export function init(api) {
  G = api.G; own = api.own; home = api.home; env = { G, own, home, d: {} };
  events(); mount(act);
  // Enter stays available for chat. F2 chooses only a visible primary lesson action.
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'F2' || e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.metaKey ||
        G.mode !== 'play' || G.uiHold || e.target?.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName)) return;
    const primary = document.querySelector('#lesson:not([hidden]) .ls-b button.p');
    if (!primary?.getClientRects().length) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    primary.click();
  }, true);
  setInterval(() => { if (G && (G.mode === 'menu' || G.mode === 'title')) settingsRow(); }, 500);
  G.sys.tutorial = { start, end, skipStep, resume, wait: (v) => { held = !!v; }, status };
  return true;
}

export function update(dt) {
  if (G?.sys.real) return;
  if (!G || G.mode === 'title' || G.mode === 'boot') return;
  if (armed && !held && G.mode === 'play') { armT -= dt; if (armT <= 0) { const a = armed; armed = ''; if (a === 'new') start({ fresh: true }); else { back = true; unlock(); dirty = true; } } }
  if ((placeT -= dt) <= 0) { placeT = 0.5; place(!!(home && home.tending)); if (running && ((G.intent && G.intent.device) || 'kbm') !== device) { labels(); dirty = true; } }
  if (G.mode === 'menu') { paint(null); dirty = true; return; }                 // the card waits behind any window (hints.js)
  if (msgT > 0) { msgT -= dt; if (msgT <= 0) { paint(null); return; } if (dirty) { dirty = false; paint(model()); } return; }
  if (!running && !back) return;
  if (G.mode !== 'play' && G.mode !== 'dialogue') { paint(null); dirty = true; return; }
  if (running) {
    const f = G.mode === 'dialogue' ? 'talk' : step && G.combat && G.combat.inCombat && !step.guest ? 'fight' : step && step.place === 'lot' && !onLot() ? 'away' : '';
    if (f !== folded) { folded = f; dirty = true; }
    if (!folded) {
      if (okT > 0) { okT -= dt; if (okT <= 0) next(); }
      else if (step) {
        t += dt; const ph = t >= 45 ? 2 : t >= 20 ? 1 : 0; if (ph !== phase) { phase = ph; dirty = true; }
        if (step.test) { const r = safe(step.test, s, dt, env); if (r === 'sorry') pass(SORRY); else if (r) pass(step.good ? fill(step.good(env.d), env.d) : ''); }
      }
    }
  }
  if (dirty) { dirty = false; paint(model()); }
}

export function status() { const r = rec(); return { state: r ? r.state : 'none', at: r ? r.at : '', steps: list.map((x) => x.id), waited: Math.round(t), running, folded, back, armed }; }
