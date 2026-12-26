// =============================================================================
// Aglit World — talk/index.js
// Open conversations: every talk with somebody has a "Say something" button (mouse, E, the pad's top button, touch). It opens a text field, and
// the answer comes from the game server (server/voice/), where the character's story lives. quests.js waits while active(); written dialogue
// is untouched. Without live replies the player can still type. Matching questions have written replies (written.js).
// The page sends only the player's words and ids. Whoever writes that they want to die or hurt themselves gets help instead (care.js), and nothing is sent.
// =============================================================================
import { cleanMessage } from '../cleanMessage.js';
import { G, emit, speakerInfo, phaseForHour, activeHeroId, biomeAt } from '../core.js';
import { NPCS, DIALOGUES } from '../data.js';
import { linesOf, answerTo } from './written.js';
import * as deeds from './deeds.js';
import * as wish from './wish.js';
import { needsCare } from './care.js';
import * as careview from './careview.js';

const TYPE = 46;                 // characters per second, as fast as the words arrive at most
const REPLY_LIMIT = 150000;       // 60s in line + 80s to answer, with room for delivery (server/voice/HOSTING.md)
const LEFT_FROM = 40;            // the counter appears when this few characters are left
const live = { ok: false, who: [], max: 200, at: -1e9, asking: null, none: false, starting: false, failed: false };
let el = null, npc = null, who = '', talk = '', turnNo = 0, stop = null;
let btn = null, guest = null, relock = false;   // the button · somebody who is not in G.npcs (meet) · the mouse goes back to the camera afterwards
let full = '', n = 0, more = false, saying = false, wasAt = 0, askedAt = 0;

const h = (tag, cls, text, attrs) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
const heroOf = (id) => (NPCS[id] && NPCS[id].hero) || id;
const post = (path, body, opts) => fetch('/voice/' + path, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), ...opts });
const defOf = (id) => (npc && npc.id === id && npc.def) || NPCS[id] || NPCS[id + '_npc'] || null;
const lines = () => linesOf(heroOf(who), defOf(who));

/** Asks the game server whether live replies exist here. A server without them answers 404: then every answer is a written line. */
function check(near, sending = false) {
  if (live.asking) return live.asking;
  const ttl = live.none ? 60000 : live.ok ? 30000 : sending ? 1000 : 8000;
  if (performance.now() - live.at < ttl) return;
  return live.asking = readStatus(near).finally(() => { live.at = performance.now(); live.asking = null; });
}
async function readStatus(near) {
  try {
    const r = await fetch('/voice/status' + (near ? '?near' : ''), { credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(8000) });
    live.none = r.status === 404;                 // this server has no characters to ask: check again after a minute
    const s = r.ok && /json/.test(r.headers.get('content-type') || '') ? await r.json() : null;
    live.failed = !s && !live.none && r.status !== 403;
    live.ok = !!s && s.live === true; live.who = s && Array.isArray(s.who) ? s.who : []; live.starting = !!s && s.why === 'starting'; if (s && s.max > 0) live.max = s.max;
    if (live.starting) setTimeout(() => { live.at = -1e9; check(); }, 6000);
  } catch { live.failed = true; live.ok = live.starting = false; }
}
/** Is a live answer from them worth asking for? */
const answers = (id) => (live.ok || live.starting) && live.who.includes(heroOf(id));
/** Who the running dialogue is with: somebody of G.npcs, or a guest. Nobody for a voice from nowhere. */
function person() {
  const d = G.dialogue; if (!d.active) return null;
  if (guest) return guest;
  return d.npcId ? G.npcs.find((x) => x.id === d.npcId) || null : null;
}
/** True while the open conversation has the player's attention: quests.js leaves the keys alone. */
export const active = () => npc !== null || careview.isOpen();

/** Fixed labels the server knows: the step of the main story, the time of day, and who is speaking. */
function now() {
  const q = G.quests; let quest = 'mq1', step = 0;
  if (q.done.mq6) quest = 'after';
  else for (let i = 1; i <= 6; i++) { const a = q.active['mq' + i]; if (a) { quest = 'mq' + i; step = a.step | 0; break; } if (q.done['mq' + i] && i < 6) quest = 'mq' + (i + 1); }
  return { quest, step, phase: phaseForHour(G.time.hours), hour: Math.floor(G.time.hours) % 24, weather: (G.env.show && G.env.show.weather) || G.env.weather, place: biomeAt(G.player.pos.x, G.player.pos.z), deeds: deeds.deeds(), as: activeHeroId() };
}

// ---- the button ----
function button() {
  const box = document.querySelector('#ui-root .L-dialogue > .dlg'); if (!box) return;
  btn = h('button', 'talk-open', '', { type: 'button' }); btn.append(h('kbd', '', 'E'), h('span', '', 'Say something')); btn.hidden = true;
  for (const n of ['pointerdown', 'mousedown', 'touchstart']) btn.addEventListener(n, (e) => e.stopPropagation(), { passive: true });      // the press is not "next line"
  btn.addEventListener('click', (e) => { e.stopPropagation(); open(person()); });
  box.append(btn);
}
function offer() {
  if (!btn) button(); if (!btn) return;
  const p = npc ? null : person(), want = !!p && G.mode === 'dialogue';
  if (btn.hidden === want) {
    btn.hidden = !want;
    if (want) { btn.setAttribute('aria-label', 'Say something to ' + speakerInfo(p.id).name); check(true); const i = G.sys.input; if (i && i.wasCaptured && i.wasCaptured()) relock = true; if (i) i.exitPointerLock(); }      // the mouse can reach the button
  }
  if (want) { const pad = G.intent.device === 'gamepad', k = btn.firstChild; k.textContent = pad ? '▲' : 'E'; k.hidden = G.intent.device === 'touch'; }
}

// Beside the "Talk" prompt of whoever stands near: Enter or a tap goes straight to the field. The talk they had to offer is opened behind it,
// so "Back" leads to its first line and nothing of a quest is passed over.
let near = null, playAt = 0, wasMode = '';
function nearby() {
  if (G.mode !== wasMode) { wasMode = G.mode; playAt = G.time.now; }
  if (!near) {
    const p = document.querySelector('#ui-root .hud-prompt'); if (!p) return;
    near = h('button', 'talk-near', '', { type: 'button' }); near.append(h('kbd', '', 'Enter'), h('span', '', 'Say something'));
    for (const n of ['pointerdown', 'mousedown', 'touchstart']) near.addEventListener(n, (e) => e.stopPropagation(), { passive: true });
    near.addEventListener('click', (e) => { e.stopPropagation(); near.blur(); approach(); }); p.after(near);
  }
  const f = G.mode === 'play' && !G.uiHold && !G.combat.inCombat && G.intent.device !== 'gamepad' ? G.focus : null, on_ = !!f && f.enabled && !(f.ref && f.ref.down) && (f.kind === 'npc' || typeof f.talk === 'function');
  if (near.classList.contains('on') !== on_) near.classList.toggle('on', on_);
  if (!on_) return;
  near.firstChild.hidden = G.intent.device === 'touch';
  if (G.intent.confirm && !G.intent.interact && G.time.now - playAt > 0.6) approach();      // not the Enter that has just ended a talk
}
// The multiplayer listener runs in capture phase, before the game reads
// confirm. Give the visible NPC prompt priority over broadcasting a message.
export function openNearby() {
  const f=G.focus;
  if (G.mode !== 'play' || G.combat.inCombat || !f?.enabled || f.ref?.down ||
      (f.kind!=='npc' && typeof f.talk!=='function')) return false;
  // This is a fresh keydown. The frame-based repeat guard belongs only to nearby().
  approach();
  return true;
}
function approach() {
  const f = G.mode === 'play' ? G.focus : null; if (!f) return false;
  if (typeof f.talk === 'function') return meet(f.talk());
  return f.kind === 'npc' && G.sys.quests.interact() && open(person());
}

// ---- the box ----------------------------------------------------------------------------------------------------------------
function build() {
  const layer = document.querySelector('#ui-root .L-dialogue');
  if (!layer) return false;
  el = { layer, root: h('div', 'talk'), box: h('div', 'dlg'), plate: h('div', 'dlg-plate'), you: h('div', 'talk-you'), text: h('div', 'dlg-text', '', { 'aria-live': 'polite' }), mark: h('div', 'talk-mark'),
    row: h('form', 'talk-row'), input: h('input', '', '', { type: 'text', autocomplete: 'off', autocapitalize: 'sentences', enterkeyhint: 'send', 'aria-label': 'What do you want to say?' }), left: h('span', 'talk-left'),
    send: h('button', '', 'Say it', { type: 'submit' }), back: h('button', '', 'Back', { type: 'button' }) };
  el.box.append(el.plate, el.you, el.text, el.mark);
  el.row.append(el.input, el.left, el.send, el.back);
  el.root.append(el.box, el.row);
  layer.append(el.root);
  el.row.addEventListener('submit', (e) => { e.preventDefault(); say(el.input.value); });
  el.back.addEventListener('click', close);
  // while the field has the keyboard, nothing else in the game hears it (key releases still pass, so no key stays stuck)
  el.root.addEventListener('keydown', (e) => { e.stopPropagation(); });
  el.input.addEventListener('input', count);
  if (window.visualViewport) {                      // a phone's on-screen keyboard must not cover the field
    const lift = () => { const v = window.visualViewport; el.root.style.marginBottom = npc ? Math.max(0, window.innerHeight - v.height - v.offsetTop) + 'px' : ''; };
    window.visualViewport.addEventListener('resize', lift); window.visualViewport.addEventListener('scroll', lift);
  }
  return true;
}
function count() { const left = live.max - el.input.value.length; el.left.textContent = left <= LEFT_FROM ? left : ''; el.left.classList.toggle('low', left <= 0); }
/** Names of this world stand out, as in written dialogue; everything is escaped by the same function (ui.js). */
function show(text) { const ui = G.sys.ui; if (ui && ui.rich) el.text.innerHTML = ui.rich(text); else el.text.textContent = text; }
function mark(text, isLive) { el.mark.textContent = text; el.mark.classList.toggle('live', !!isLive); }

/** The character's body while they speak. npc._anim is the cache quests.js keeps for the same figure. */
function pose(name) {
  const f = npc && npc.humanoid; if (!f) return;
  const own = heroOf(npc.id) === heroOf(who), anim = own && name === 'talk' ? 'talk' : 'idle';     // a companion answers from beside you
  if (npc._anim !== anim) { npc._anim = anim; f.setAnim(anim); }
  f.setFace(anim === 'talk' ? 'talk' : 'neutral');
}

/** Turn to somebody: the character in front, or a companion who travels with the player. */
function address(id) {
  hush();
  who = id;
  const s = speakerInfo(id);
  el.plate.textContent = s.name; el.box.style.setProperty('--sc', s.color);
  el.input.maxLength = live.max; el.input.placeholder = 'Say something to ' + s.name + '…';
  el.you.textContent = ''; full = ''; n = 0; mark(''); el.text.textContent = '';
  pose('idle'); count();
}
/** End the running reply and the server's memory of the conversation. */
function hush() {
  turnNo++; saying = more = false;
  if (stop) { stop.abort(); stop = null; }
  retire();
  if (el) busy(false);
}
function retire() {
  const id = talk; talk = ''; opening = null;
  if (id) post('end', { talk: id }, { keepalive: true }).catch(() => {});
}
function busy(v) { el.send.disabled = v; }

/** Open the field with this NPC (an entry of G.npcs). Called by quests.js from the player's own press. */
export function open(target) {
  if (npc || !target || !G.dialogue.active || (!el && !build())) return false;
  if (G.sys.input) G.sys.input.exitPointerLock();
  npc = target;
  el.layer.classList.add('talking'); el.input.value = '';
  address(npc.id);
  if (answers(who)) begin();
  else Promise.resolve(check(true)).then(() => { if (npc === target) begin(); });
  show(G.dialogue.speaker === npc.id || G.dialogue.speaker === npc.hero || G.dialogue.speaker === heroOf(npc.id) ? G.dialogue.text : '');     // the line they have just said stays until the first answer
  try { el.input.focus({ preventScroll: true }); } catch { /* the player taps the field */ }
  return true;
}
/** Back to the written choices. */
export function close() {
  if (!npc) return;
  hush(); who = npc.id; pose(G.dialogue.active ? 'talk' : 'idle');
  npc = null;
  if (el.root.contains(document.activeElement)) document.activeElement.blur();      // a button that keeps the focus would swallow the next Enter
  el.root.style.marginBottom = ''; el.layer.classList.remove('talking');
}

/** Match the player's own words to a written answer if live replies are unavailable. */
function written(kind, question) {
  const l = lines(), a = kind === 'lost' || kind === 'scripted' ? answerTo(question, heroOf(who), defOf(who)) : '';
  full = a || l[kind]; n = 0; more = false;
  mark(kind === 'busy' ? 'written line · many are asking just now' : kind === 'off' || kind === 'scripted' ? 'written line' : a ? 'written line · live replies are resting' : 'live replies are resting'); start();
}
/** Help from real people instead of an answer. Afterwards the talk is over, and begins at the same line the next time: no joke waits behind the page. */
function care() {
  hush(); el.input.value = ''; el.you.textContent = ''; if (el.root.contains(document.activeElement)) document.activeElement.blur();
  careview.show(() => { const id = npc && !guest ? npc.id : '', met = !!guest; close(); if (id) G.sys.quests.pauseTalk(id); else if (met) G.sys.quests.advance(); });
}
/** Talk with somebody who stands outside the village's list, such as Lucas at the player's home. who_: { id, humanoid, x, y, z, hello } */
export function meet(who_) {
  if (npc || !who_ || G.mode !== 'play' || !G.sys.quests) return false;
  DIALOGUES.talk_meet = { lines: [[who_.id, who_.hello || 'Hi!']] };
  if (!G.sys.quests.startDialogue('talk_meet', null)) return false;
  guest = who_; G.cam.focus = { x: who_.x, y: who_.y + 1.1, z: who_.z };
  return open(guest);
}
function start() { if (saying) return; saying = true; pose('talk'); const s = speakerInfo(who); emit('dialogue:line', { speaker: heroOf(who), name: s.name, color: s.color, text: full, choices: null, cps: TYPE }); }

/** The conversation on the server starts with the field, not with the first question: one wait less before the first words. */
let opening = null;
function begin() {
  if (talk || !answers(who)) return Promise.resolve();
  if (opening && opening.who === who) return opening.done;
  const me = opening = { who, done: null }, here = () => npc && who === me.who && opening === me;
  me.done = post('open', { who: heroOf(who) }, { signal: AbortSignal.timeout(10000) }).then(o => o.ok ? o.json() : { status: o.status }).catch(() => ({ status: 0 })).then((o) => {
    if (o.talk) { if (here()) talk = o.talk; else post('end', { talk: o.talk }).catch(() => {}); }
    if (opening === me) opening = null;
    return o.status;
  });
  return me.done;
}

async function say(raw) {
  const text = String(raw || '').replace(/\s+/g, ' ').trim().slice(0, live.max);
  if (!text || !npc || stop || person() !== npc) return;
  if (needsCare(text)) return care();
  const mine = ++turnNo, target = npc, speaker = who, ctl = stop = new AbortController();
  const here = () => mine === turnNo && npc === target && who === speaker;
  el.input.value = ''; count(); busy(true);
  el.you.textContent = 'You: ' + cleanMessage(text); mark('');
  full = ''; n = 0; saying = false; more = true; askedAt = G.time.now; pose('idle');
  el.text.replaceChildren((() => { const d = h('span', 'talk-dots', '', { role: 'img', 'aria-label': 'Thinking' }); d.append(h('i'), h('i'), h('i')); return d; })());
  let end = 'none';
  // A quick first question can arrive before the initial status request. Recheck a sleeping
  // service on subsequent submissions even when the player never left the conversation.
  const scripted = heroOf(who) === 'rachel' && lines().ask.includes(text);
  if (!scripted && !answers(who)) await check(true, true);
  if (!here()) return;
  if (scripted || !answers(who)) {
    if (!scripted && live.failed) end = 'error';
    await new Promise((ok) => setTimeout(ok, 300));
  }
  else try {
    end = 'error';
    let retriedOpen = false, reopened = false;
    for (;;) {
      const status = !talk && await begin();
      if (!here()) return;
      if (status === 403) { end = 'denied'; break; }
      if (status === 429 || status === 503) { end = 'busy'; break; }
      if (!talk) {
        if (retriedOpen) break;
        retriedOpen = true;
        await new Promise((ok) => setTimeout(ok, 400));
        if (!here()) return;
        continue;
      }
      // Only a 404 confirms that the server never accepted the question.
      // A broken connection may have lost just the answer. Let the player retry.
      const timer = setTimeout(() => ctl.abort(), REPLY_LIMIT);
      try {
        const r = await post('say', { talk, text, now: now() }, { signal: ctl.signal });
        if (!here()) return;
        if (!r.ok) r.body?.cancel().catch(() => {});
        if (r.status === 404) {
          talk = '';
          if (reopened) break;
          reopened = true;
          continue;
        }
        if (r.status === 409 || r.status === 429 || r.status === 503) end = 'busy';
        if (r.status === 403) end = 'denied';
        if (r.ok && r.body) end = await receive(r.body, here);
        break;
      } finally { clearTimeout(timer); }
    }
  } catch { end = 'error'; }
  if (!here()) return;
  if (ctl.signal.aborted) end = 'timeout';
  stop = null; busy(false); more = false;
  const retry = end === 'error' || end === 'timeout' || end === 'busy';
  const interrupted = !!full;
  if (retry || end === 'denied') retire();
  if (retry && !el.input.value && person() === target) {
    el.input.value = raw;
    count();
  }
  if (end !== 'ok') {
    if (end === 'error' || end === 'timeout') { live.at = -1e9; live.ok = live.starting = false; }
    saying = false;
    written(scripted ? 'scripted' : end === 'refused' ? 'off' : end === 'busy' ? 'busy' : 'lost', cleanMessage(text));
  }
  else mark('live reply', true);
  if (end === 'refused') mark('Try a different question about the game.');
  else if (end === 'denied') mark('This server blocked live replies. Try opening the game directly.');
  else if (!scripted && end === 'none') {
    if (live.starting) mark('The local model is starting. Try again shortly.');
    else if (live.none) mark('This server has no live reply service.');
    else if (live.ok && !answers(who)) mark('This character has written replies only.');
    else mark('Live replies are unavailable. Try again shortly.');
  } else if (end === 'busy') mark('Busy right now. Try again shortly.');
  else if (end === 'timeout') mark('The reply timed out. Try again.');
  else if (end === 'error') mark(interrupted ? 'The reply was interrupted. Try again.' : 'No reply arrived. Try again.');
  if (G.intent.device === 'kbm') el.input.focus({ preventScroll: true });
}
async function receive(body, here) {
  const read = body.pipeThrough(new TextDecoderStream()).getReader(); let buf = '';
  try {
    for (;;) {
      const { value, done } = await read.read();
      if (done || !here()) return 'error'; // EOF without an explicit final line
      buf += value;
      for (let i; (i = buf.indexOf('\n')) >= 0;) {
        const l = buf.slice(0, i); buf = buf.slice(i + 1); if (!l) continue;
        const m = JSON.parse(l);
        if (m.care) { care(); return 'care'; }
        if (Number.isInteger(m.wait) && here()) mark(m.wait > 0 ? 'thinking… ' + m.wait + (m.wait === 1 ? ' question' : ' questions') + ' before yours' : 'thinking…');
        if (typeof m.text === 'string') { full = m.text.slice(0, 600); n = Math.min(n, full.length); if (full) { if (saying) emit('dialogue:more', { speaker: heroOf(who), text: full }); else mark(''); start(); } }
        if (m.end) {
          if (m.end === 'refused' || m.end === 'busy') return m.end;
          return m.end === 'ok' && full ? 'ok' : 'error';
        }
      }
    }
  } finally {
    read.cancel().catch(() => {});
    read.releaseLock();
  }
}

/** Every frame, before quests.update. */
export function update(dt) {
  if (careview.update()) return;
  if (guest && !G.dialogue.active) guest = null;
  if (relock && G.mode !== 'dialogue') { relock = false; if (G.mode === 'play' && !G.uiHold && G.sys.input) G.sys.input.requestPointerLock(); }
  offer(); nearby(); wish.offer(() => live.ok);
  // Android Back and gamepad cancel also work before the free-text field is opened.
  if (G.mode === 'dialogue' && G.intent.cancel && person()) { leaveConversation(); return; }
  if (!npc && btn && !btn.hidden && G.intent.skill) { open(person()); return; }
  if (!npc) { if (G.mode === 'play' && G.focus && (G.focus.kind === 'npc' || G.focus.talk)) check(true); return; }      // walking up to somebody: ask before the talk opens
  if (!G.dialogue.active || (G.mode !== 'dialogue' && G.mode !== 'menu')) { close(); return; }
  if (G.mode !== 'dialogue') return;
  if (saying) {
    const at = n | 0; n = Math.min(full.length, n + dt * TYPE);
    if ((n | 0) !== at || wasAt !== full.length) { wasAt = full.length; show(full.slice(0, n | 0)); }
    if (n >= full.length && !more) { saying = false; pose('idle'); }
  }
  else if (stop && askedAt && G.time.now - askedAt > 8) { askedAt = 0; mark('still thinking…'); }
}

// Back returns to the written choices. Escape leaves the conversation without completing a quest.
function leaveConversation() {
  const p = person();
  if (!p) return;
  if (guest) { close(); G.sys.quests.advance(); }
  else G.sys.quests.pauseTalk(p.id);
}

export function init() {
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.isComposing || e.defaultPrevented || G.mode !== 'dialogue' || careview.isOpen() || !person()) return;
    e.preventDefault(); e.stopPropagation();
    leaveConversation();
  }, true);
  deeds.init(); wish.init(() => live.ok, check);
  document.head.append(h('link', '', '', { rel: 'stylesheet', href: new URL('./talk.css', import.meta.url).href }));
  window.addEventListener('pagehide', () => { if (npc) hush(); });
  // Check voice availability on interaction, never on boot.
}
