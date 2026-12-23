// =============================================================================
// Aglit World — talk/index.js
// Open conversations: "Say something" in a character's everyday dialogue opens a text field, and the answer comes from the game server
// (server/voice/), where the character's story lives. quests.js offers the choice and waits while active(); written dialogue is untouched.
// The page sends only the player's words and ids. A written line that stands in for a missing reply is marked as such.
// =============================================================================
import { G, emit, speakerInfo, phaseForHour, activeHeroId } from '../core.js';
import { NPCS } from '../data.js';
import { LINES } from './lines.js';

const TYPE = 46;                 // characters per second, as fast as the words arrive at most
const LEFT_FROM = 40;            // the counter appears when this few characters are left
const live = { ok: false, who: [], max: 200, at: -1e9, asking: false, none: false };
let el = null, npc = null, who = '', talk = '', turnNo = 0, stop = null;
let full = '', n = 0, more = false, saying = false, openedAt = -1, wasAt = 0, askedAt = 0;

const h = (tag, cls, text, attrs) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
const heroOf = (id) => (NPCS[id] && NPCS[id].hero) || id;
const post = (path, body, opts) => fetch('/voice/' + path, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), ...opts });
const lines = () => LINES[heroOf(who)] || LINES.sorrel;

/** Asks the game server whether live replies exist here. A server without them answers 404, and the choice never appears. */
async function check(near) {
  if (live.none || live.asking || performance.now() - live.at < (live.ok ? 30000 : 8000)) return;
  live.asking = true;
  try {
    const r = await fetch('/voice/status' + (near ? '?near' : ''), { credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(8000) });
    live.none = r.status === 404;                 // this server has no characters to ask: do not ask it again
    const s = r.ok && /json/.test(r.headers.get('content-type') || '') ? await r.json() : null;
    live.ok = !!s && s.live === true; live.who = s && Array.isArray(s.who) ? s.who : []; if (s && s.max > 0) live.max = s.max;
    if (s && s.why === 'starting') setTimeout(() => { live.at = -1e9; check(); }, 6000);
  } catch { live.ok = false; }
  live.at = performance.now(); live.asking = false;
}
/** Can this NPC be talked to freely right now? (quests.js, before it offers the choice) */
export const ready = (npcId) => live.ok && live.who.includes(heroOf(npcId));
/** True while the open conversation has the player's attention: quests.js leaves the keys alone. */
export const active = () => npc !== null;

/** Fixed labels the server knows: the step of the main story, the time of day, and who is speaking. */
function now() {
  const q = G.quests; let quest = 'mq1', step = 0;
  if (q.done.mq6) quest = 'after';
  else for (let i = 1; i <= 6; i++) { const a = q.active['mq' + i]; if (a) { quest = 'mq' + i; step = a.step | 0; break; } if (q.done['mq' + i] && i < 6) quest = 'mq' + (i + 1); }
  return { quest, step, phase: phaseForHour(G.time.hours), as: activeHeroId() };
}

// ---- the box ----------------------------------------------------------------------------------------------------------------
function build() {
  const layer = document.querySelector('#ui-root .L-dialogue');
  if (!layer) return false;
  el = { layer, root: h('div', 'talk'), who: h('div', 'talk-with'), box: h('div', 'dlg'), plate: h('div', 'dlg-plate'), you: h('div', 'talk-you'), text: h('div', 'dlg-text', '', { 'aria-live': 'polite' }), mark: h('div', 'talk-mark'),
    row: h('form', 'talk-row'), input: h('input', '', '', { type: 'text', autocomplete: 'off', autocapitalize: 'sentences', enterkeyhint: 'send', 'aria-label': 'What do you want to say?' }), left: h('span', 'talk-left'),
    send: h('button', '', 'Say it', { type: 'submit' }), back: h('button', '', 'Back', { type: 'button' }), ask: h('div', 'talk-ask') };
  el.box.append(el.plate, el.you, el.text, el.mark);
  el.row.append(el.input, el.left, el.send, el.back);
  el.root.append(el.who, el.box, el.row, el.ask);
  layer.append(el.root);
  el.row.addEventListener('submit', (e) => { e.preventDefault(); say(el.input.value); });
  el.back.addEventListener('click', close);
  // while the field has the keyboard, nothing else in the game hears it (key releases still pass, so no key stays stuck)
  el.root.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); close(); } });
  el.input.addEventListener('input', () => { count(); el.root.classList.toggle('typed', !!el.input.value); });
  el.ask.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) say(b.dataset.say); });
  el.who.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.who !== who) address(b.dataset.who); });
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
  const with_ = [npc.id, ...G.party.members.filter((m) => m !== activeHeroId() && m !== heroOf(npc.id) && live.who.includes(m))];
  el.who.replaceChildren(...(with_.length > 1 ? with_.map((m) => { const b = h('button', m === id ? 'on' : '', speakerInfo(m).name, { type: 'button' }); b.dataset.who = m; return b; }) : []));
  el.ask.replaceChildren(...lines().ask.map((t, i) => { const b = h('button', '', '', { type: 'button' }); b.append(h('kbd', '', ['▲', '▶', '▼'][i]), t); b.dataset.say = t; return b; }));
  pose('idle'); count();
}
/** End the running reply and the server's memory of the conversation. */
function hush() {
  turnNo++; saying = more = false;
  if (stop) { stop.abort(); stop = null; }
  if (talk) { post('end', { talk }, { keepalive: true }).catch(() => {}); talk = ''; }
  if (el) busy(false);
}
function busy(v) { el.send.disabled = v; for (const b of el.ask.children) b.disabled = v; }

/** Open the field with this NPC (an entry of G.npcs). Called by quests.js from the player's own press. */
export function open(target) {
  if (npc || !target || !ready(target.id) || (!el && !build())) return false;
  npc = target; openedAt = G.time.frame;
  el.layer.classList.add('talking'); el.root.classList.remove('typed'); el.input.value = '';
  address(npc.id);
  show(G.dialogue.text);                                  // the line they have just said stays until the first answer
  if (G.intent.device !== 'gamepad') try { el.input.focus({ preventScroll: true }); } catch { /* the player taps the field */ }
  return true;
}
/** Back to the written choices. */
export function close() {
  if (!npc) return;
  hush(); who = npc.id; pose(G.dialogue.active ? 'talk' : 'idle');
  npc = null;
  el.input.blur(); el.root.style.marginBottom = ''; el.layer.classList.remove('talking');
}

function written(kind) { full = lines()[kind]; n = 0; more = false; mark('written line'); start(); }
function start() { if (saying) return; saying = true; pose('talk'); const s = speakerInfo(who); emit('dialogue:line', { speaker: heroOf(who), name: s.name, color: s.color, text: full, choices: null, cps: TYPE }); }

async function say(raw) {
  const text = String(raw || '').replace(/\s+/g, ' ').trim().slice(0, live.max);
  if (!text || !npc || stop) return;
  const mine = ++turnNo, ctl = stop = new AbortController(), here = () => mine === turnNo && npc;
  el.input.value = ''; count(); el.root.classList.remove('typed'); busy(true);
  el.you.textContent = 'You: ' + text; mark('');
  full = ''; n = 0; saying = false; more = true; askedAt = G.time.now; pose('idle');
  el.text.replaceChildren((() => { const d = h('span', 'talk-dots', '', { role: 'img', 'aria-label': 'Thinking' }); d.append(h('i'), h('i'), h('i')); return d; })());
  let end = 'error';
  try {
    for (let again = 0; again < 2; again++) {
      if (!talk) { const o = await post('open', { who }, { signal: ctl.signal }); if (o.ok) { const key = (await o.json()).talk; if (here()) talk = key; else { post('end', { talk: key }).catch(() => {}); return; } } }
      if (!talk) break;
      const r = await post('say', { talk, text, now: now() }, { signal: ctl.signal });
      if (r.status === 404 && !again) { talk = ''; continue; }              // the server forgot us (a restart, or a long silence): start over once
      if (r.status === 429) end = 'busy';
      if (r.ok && r.body) end = await receive(r.body, here);
      break;
    }
  } catch { end = 'error'; }
  if (!here()) return;
  stop = null; busy(false); more = false;
  if (end !== 'ok') { live.at = -1e9; saying = false; written(end === 'refused' ? 'off' : end === 'busy' ? 'busy' : 'lost'); }
  else mark('live reply', true);
  if (G.intent.device === 'kbm') el.input.focus({ preventScroll: true });
}
async function receive(body, here) {
  const read = body.pipeThrough(new TextDecoderStream()).getReader(); let buf = '', end = 'error';
  for (;;) {
    const { value, done } = await read.read(); if (done || !here()) break;
    buf += value;
    for (let i; (i = buf.indexOf('\n')) >= 0;) {
      const l = buf.slice(0, i); buf = buf.slice(i + 1); if (!l) continue;
      const m = JSON.parse(l);
      if (typeof m.text === 'string') { full = m.text.slice(0, 600); n = Math.min(n, full.length); if (full) { if (saying) emit('dialogue:more', { speaker: heroOf(who), text: full }); else mark(''); start(); } } else if (m.end) end = m.end;
    }
  }
  return end;
}

/** Every frame, before quests.update. */
export function update(dt) {
  if (!npc) { if (G.mode === 'play' && G.focus && G.focus.kind === 'npc') check(true); return; }      // walking up to somebody: ask before the talk opens
  if (!G.dialogue.active || (G.mode !== 'dialogue' && G.mode !== 'menu')) { close(); return; }
  if (G.mode !== 'dialogue') return;
  if (saying) {
    const at = n | 0; n = Math.min(full.length, n + dt * TYPE);
    if ((n | 0) !== at || wasAt !== full.length) { wasAt = full.length; show(full.slice(0, n | 0)); }
    if (n >= full.length && !more) { saying = false; pose('idle'); }
  }
  else if (stop && askedAt && G.time.now - askedAt > 8) { askedAt = 0; mark('still thinking…'); }
  const it = G.intent;
  el.root.classList.toggle('pad', it.device === 'gamepad');
  if (G.time.frame <= openedAt + 1) return;                // the press that opened the field
  if (it.cancel) { close(); return; }
  if (it.device === 'gamepad' && it.switchTo >= 1 && it.switchTo <= 3 && !stop) say(lines().ask[it.switchTo - 1]);
}

export function init() {
  document.head.append(h('link', '', '', { rel: 'stylesheet', href: new URL('./talk.css', import.meta.url).href }));
  window.addEventListener('pagehide', () => { if (npc) hush(); });
  return check();
}
