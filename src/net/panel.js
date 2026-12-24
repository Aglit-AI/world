import { controls as channelControls } from './editors.js';
import { channelPicker, channel, channelHash, label as channelLabel } from './choice.js';
// =============================================================================
// Aglit World — net/panel.js
// Everything on screen for playing together: the room card, name tags, chat, gestures, pointers. Names and chat come from other people:
// they are only ever written with textContent.
// =============================================================================
import { titles as earnedLabels } from '../title-data.js';
import { G, on, emit, heightAt } from '../core.js';
import { HEROES, HERO_IDS, WAYPOINTS } from '../data.js';
import { account } from '../account.js';
import { NET, EMOTES, PHRASES, cleanCode } from './protocol.js';
import { words } from './phrases.js';
import * as heroes from './heroes.js';

const KEYS = { mood: 'KeyV', point: 'KeyH' };
// our own pictures: one line drawing each
const svg = (d, fill = '#ffc83a') => '<svg viewBox="0 0 32 32" fill="' + fill + '" stroke="#2a2440" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const PIC = {
  wave: ['Hello', svg('<path d="M11 27c-4-3-5-7-6-11l3-1 3 5V8l3-1 1 8 1-9 3 1v9l3-7 2 1-1 9c0 5-3 9-6 9z"/><path fill="none" d="M26 5c2 1 3 3 3 5M23 3"/>')],
  lantern: ['Light here', svg('<path d="M10 12h12l2 12H8z"/><path fill="none" d="M12 12c0-6 8-6 8 0M16 27v2"/><path fill="#fff8ea" d="M16 15c3 3 2 6 0 6s-3-3 0-6z"/>')],
  cheer: ['Hooray', svg('<path d="M5 27l6-14 8 8z"/><path fill="none" d="M15 11c0-4 3-4 3-8M20 14c3-3 5 0 8-3M21 20h6M24 6h.1M29 16h.1"/>')],
  bow: ['Thank you', svg('<path d="M16 27C6 20 4 15 6 11c2-4 8-4 10 1 2-5 8-5 10-1 2 4 0 9-10 16z"/>', '#ff8fb0')],
  rest: ['Take a break', svg('<path d="M6 13h16v6c0 5-3 8-8 8s-8-3-8-8z"/><path fill="none" d="M22 15c6-1 6 7 0 7M10 9c-1-2 1-3 0-5M16 9c-1-2 1-3 0-5"/>', '#ffe9b8')],
  point: ['Over there', svg('<path d="M4 13h15V7l9 9-9 9v-6H4z"/>', '#3fd0c0')],
  puzzled: ['Not sure', svg('<path fill="none" stroke-width="4" d="M10 11c0-8 13-7 12 1-1 5-6 4-6 9"/><circle cx="16" cy="27" r="1.6"/>')],
  spark: ['Ready', svg('<path d="M16 3l3 9 10 4-10 4-3 9-3-9-10-4 10-4z"/>')],
};
let net = null, root = null, card = null, tags = null, log = null, hud = null, talk = null, moods = null, phr = null, help = null, note = null, pill = null;
let placeT = 0, shown = false, asked = '', said = '', saidOk = false, marksT = 0, copied = 0, listT = 0, sure = -1, sureT = 0, wasTalk = false;
const tagOf = new Map(), pinEls = new Map(), lines = [];

/** el('div', 'class', 'text', [children], { props }) */
function el(tag, cls, text, kids, props) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  if (kids) n.append(...kids.filter(Boolean));
  if (props) Object.assign(n, props);
  return n;
}
const button = (text, cls, fn, title) => { const b = el('button', cls, text, null, { type: 'button', title: title || '' }); b.addEventListener('click', (e) => { b.blur(); fn(e); }); return b; };
const pic = (id) => { const d = el('div', 'net-pic'); d.innerHTML = PIC[id][1]; return d; };           // our own drawings only
const heroName = (i) => { const h = HEROES[HERO_IDS[i]]; return h ? h.name : ''; };
const remembered = () => { try { return localStorage.getItem('aglit-world.name') || ''; } catch { return ''; } };
const remember = (n) => { try { localStorage.setItem('aglit-world.name', n); } catch { /* private window */ } };
/** strangers never see an account name: only a name the player typed, or Warden */
export const nameToUse = () => G.sys.names?.playerName() || remembered() || 'Warden';
export const keepName = (n) => remember(String(n || '').split('#')[0].trim().slice(0, NET.NAME_MAX));

export function init(n) {
  net = n;
  on('travel:arrived', () => {
    if (leader() && members.length > 1 && !net.inHouse()) net.party('rally');
  });
  document.head.append(el('link', '', null, null, { rel: 'stylesheet', href: new URL('./net.css', import.meta.url).href }));
  root = el('div'); root.id = 'net';
  tags = el('div'); log = el('div', 'net-log'); log.setAttribute('aria-live', 'polite');
  pill = button('', 'net-pill', () => open(), 'Playing together');
  hud = el('div', 'net-hud', null, [pill, el('div', 'net-keys', null, [button('Chat (Enter)', '', openTalk, 'Text chat · Enter'), button('Emoji (V)', '', () => toggleMoods()), button('Point (H)', '', () => net.point())])]);
  const input = el('input', '', null, null, { type: 'text', maxLength: NET.CHAT_MAX, placeholder: 'Say something, Enter to send', autocomplete: 'off' }); input.setAttribute('aria-label', 'Message to the room');
  // beside the words: who hears them (a tap changes it) and the ready phrases. A press must not take the focus, or the box would close.
  const keep = (b) => { b.addEventListener('pointerdown', (e) => e.preventDefault()); return b; };
  toB = keep(button('', 'net-to', () => { to = to === 'friends' ? 'near' : 'friends'; aim(); }));
  input.enterKeyHint = 'send';
  const send = keep(button('Send', 'gold net-send', sendText));
  const phrases = keep(button('Phrases', 'net-to', () => { closeTalk(); toggleWords(true); }, 'Ready-made phrases'));
  talk = el('div', 'net-talk', null, [input, send, toB, phrases, keep(button('✕', 'net-close', closeTalk, 'Close chat'))], { hidden: true });
  talk.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter' && e.target === input) { e.preventDefault(); if (!e.repeat) sendText(); }
    else if (e.key === 'Escape') { e.preventDefault(); closeTalk(); }
  });
  talk.addEventListener('focusout', (e) => {
    if (!talk.contains(e.relatedTarget)) queueMicrotask(() => { if (!talk.contains(document.activeElement)) closeTalk(); });
  });
  // Scrolling the backlog should not kick the player out of chat.
  log.addEventListener('mousedown', e => e.preventDefault());
  moods = el('div', 'net-moods', null, EMOTES.map((id, i) => { const b = button('', '', () => { toggleMoods(false); net.emote(id); }); const s = el('span'); s.innerHTML = PIC[id][1]; b.append(s, el('span', '', (i + 1) + ' ' + PIC[id][0])); return b; }), { hidden: true });
  // ready phrases: quick words everybody in the world may read
  phr = el('div', 'net-moods net-words', null, PHRASES.map((id, i) => button(((i + 1) % 10) + ' ' + words(id), '', () => { toggleWords(false); net.say(id); })), { hidden: true });
  help = el('div', 'net-help', null, [el('span'), el('i', '', null, [el('u')])], { hidden: true });
  help.addEventListener('pointerdown', () => net.holdLift(true)); for (const t of ['pointerup', 'pointerleave', 'pointercancel']) help.addEventListener(t, () => net.holdLift(false));
  note = el('div', 'net-note', '', null, { hidden: true });
  card = el('section', 'net-card', null, null, { hidden: true }); card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Play together');
  card.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') close(); });
  root.append(tags, hud, log, talk, moods, phr, help, note, card);
  document.body.append(root);
  on('net:open', () => open());
  on('mode:changed', () => { if (G.mode !== 'play') { close(); closeTalk(); toggleMoods(false); toggleWords(false); } net.holdLift(false); invite(); });
  window.addEventListener('keydown', keyDown, true);
  document.addEventListener('keyup', (e) => { if (e.code === KEYS.point) net.holdLift(false); }, true);
  window.addEventListener('blur', () => net.holdLift(false));
  document.addEventListener('dblclick', mapPoint);
  invite(); refresh();
}
const typing = () => { const a = document.activeElement; return !!a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable); };
function keyDown(e) {
  if (e.key === 'Escape' && !e.isComposing && (!talk.hidden || !phr.hidden || !moods.hidden || shown)) {
    e.preventDefault(); e.stopImmediatePropagation();
    if (!talk.hidden) closeTalk();
    else if (!phr.hidden) toggleWords(false);
    else if (!moods.hidden) toggleMoods(false);
    else close();
    return;
  }
  if (!talk.hidden || typing() || e.isComposing || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || G.mode !== 'play') return;
  const chatKey = e.key === 'Enter' || e.code === 'Enter' || e.code === 'NumpadEnter';
  if (!net.live) {
    if (chatKey && !e.repeat && !G.uiHold && !e.target?.closest?.('button,a,[role=button]')) {
      e.preventDefault(); e.stopImmediatePropagation();
      openTalk();
    }
    return;
  }
  if (!phr.hidden && /^Digit[0-9]$/.test(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); toggleWords(false); net.say(PHRASES[(Number(e.code[5]) + 9) % 10]); return; }
  if (!moods.hidden && /^Digit[1-8]$/.test(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); toggleMoods(false); net.emote(EMOTES[Number(e.code[5]) - 1]); return; }
  if (e.repeat) return;
  if (chatKey) {
    if (G.uiHold || shown || e.target?.closest?.('button, a, [role=button]')) return;
    e.preventDefault(); e.stopImmediatePropagation(); openTalk();
  }
  else if (e.code === KEYS.mood) toggleMoods();
  else if (e.code === KEYS.point) { if (net.lift) net.holdLift(true); else net.point(); }
}
const free = () => { if (G.sys.input) G.sys.input.exitPointerLock(); };
const hold = () => { G.uiHold = shown || !talk.hidden || !moods.hidden || !phr.hidden; };
function chatLocked() {
  emit('toast',{text:'Chat requires an Aglit account. Sign in under Your character.',kind:'info'});
}
function openTalk() {
  if (G.mode !== 'play') return;
  if (!net.live && net.choice !== 'world') {
    emit('toast',{text:'Chat is off while playing alone.',kind:'info'}); return;
  }
  if (!net.live) net.reconnect();
  if (net.live ? !net.canTalk : account.state !== 'in') return chatLocked();
  if (!net.ears) {
    if (!window.confirm('Turn on player chat for this session? Other players may be strangers. Never share contact details or your location. You can mute or report players in the multiplayer menu.')) return;
    net.setEars(true);
  }
  toggleMoods(false); toggleWords(false); aim(); talk.hidden = false; root.classList.add('chatting'); log.scrollTop = log.scrollHeight; free(); hold(); talk.firstChild.focus(); }
function toggleWords(v) { const want = typeof v === 'boolean' ? v : phr.hidden; if (want === !phr.hidden) return; phr.hidden = !want || !net.canTalk || !net.ears; if (!phr.hidden) { toggleMoods(false); free(); } hold(); }
/** Say who will hear: people nearby, or friends anywhere. A private room has no choice to make. */
function aim() {
  // Do not quietly redirect a private draft to nearby strangers when a friend leaves.
  if (net.live && (!net.world || (!net.hasMates && !talk.firstChild.value))) to = 'near';
  const secret = net.world && typeof channel() === 'string';
  toB.hidden = !net.world || secret; toB.disabled = !net.hasMates && to !== 'friends'; toB.textContent = to === 'friends' ? 'Invite group' : 'Nearby';
  toB.title = to === 'friends' ? 'Only friends who came by your invite hear this, anywhere' : 'Players within 40 m with nearby chat enabled can hear this';
  talk.firstChild.placeholder = !net.live || net.status !== 'on' ? 'Reconnecting… keep typing' : secret ? 'Message the private channel' : !net.world ? 'Message the room' : to === 'friends' ? 'Message your invite group' : 'Message nearby players';
  talk.firstChild.setAttribute('aria-label', talk.firstChild.placeholder);
}
let to = 'near', toB = null, pending = null;
function sendText() {
  const input = talk.firstChild;
  if (!input.value.trim()) { input.focus(); return; }
  if (!net.live || net.status !== 'on') {
    net.reconnect(); line('Reconnecting… press Enter again when connected.'); return;
  }
  if (pending) { line('Waiting for your last message to be confirmed.'); return; }
  if (net.world && to === 'friends' && !net.hasMates) {
    line('Not sent. Nobody from your invite group is here.'); return;
  }
  if (!net.chat(input.value, to)) {
    line(net.status === 'on' ? 'Not sent. Enter a message with visible text.' : 'Not sent. Wait for the connection to return.');
    return;
  }
  // Keep a single draft in memory until the server echoes it or returns a refusal.
  pending = { text: input.value, to, timer: setTimeout(() => chatFailed('Delivery could not be confirmed.'), 8000) };
  input.value = ''; closeTalk();
}
function clearPending() {
  if (pending) clearTimeout(pending.timer);
  pending = null;
}
export function chatFailed(reason) {
  const input = talk.firstChild;
  if (pending && !input.value) {
    input.value = pending.text; to = pending.to;
    if (!talk.hidden) aim();
    reason += ' Your draft is in chat.';
  }
  clearPending();
  line(reason);
}
function closeTalk() { if (talk.hidden) return; talk.hidden = true; root.classList.remove('chatting'); talk.firstChild.blur(); hold(); }
function toggleMoods(v) { if (v === undefined && G.sys.gestures) { G.sys.gestures.toggle(); return; } const want = typeof v === 'boolean' ? v : moods.hidden; if (want === !moods.hidden) return; moods.hidden = !want || !net.live; if (!moods.hidden) free(); hold(); }

// ---- the room card -----------------------------------------------------------------------------------------------------------------
export function open(code) {
  if (typeof code === 'string' && code) asked = code;
  if (G.mode === 'menu' || G.mode === 'title' || G.mode === 'boot') return;
  shown = true; card.hidden = false; free(); hold(); refresh();
}
function close() { if (!shown) return; shown = false; card.hidden = true; said = ''; hold(); }
function said_(text, ok) { said = text || ''; saidOk = !!ok; refresh(); }
export { say as said };
function say(text, code) { said = text || ''; saidOk = false; if (code === 'pass') asked = asked || ''; if (!shown && text && !net.live) emit('toast', { text, kind: 'warn' }); refresh(); }
/** `?room=CODE`: say so on the title; the card opens by itself once the journey is open. */
function invite() {
  const code = cleanCode(new URLSearchParams(location.search).get('room') || '');
  note.hidden = !(code && G.mode === 'title');
  const mate = new URLSearchParams(location.search).get('with');
  if (code) note.textContent = mate ? 'A friend invited you. Open your journey to play with them.' : 'You are invited to room ' + code + '. Open your journey to join.';
}
const link = () => net.world && typeof channel() === 'string' ? location.origin + location.pathname + channelHash() : location.origin + location.pathname + '?room=' + net.room + (net.world && net.ticket ? '&with=' + net.ticket : '') + (net.world ? channelHash() : '');
async function copy() {
  let ok = false;
  try { await navigator.clipboard.writeText(link()); ok = true; } catch { const t = el('input', '', null, null, { value: link() }); card.append(t); t.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } t.remove(); }
  copied = ok ? 3 : 0; said_(ok ? 'Link copied. Send it to a friend.' : link(), ok);
}
let conversation = '';
export function refresh() {
  if (!root) return;
  hud.hidden = !net.live;
  const scope = net.choice === 'world' ? channelHash() : net.live ? net.room : net.choice;
  if (scope !== conversation) {
    conversation = scope;
    clearPending(); talk.firstChild.value = ''; to = 'near'; closeTalk();
    for (const entry of lines.splice(0)) entry.node.remove();
  }
  if (!net.live) {
    resetParty();
    if (pending) chatFailed('Disconnected before delivery was confirmed.');
  }
  if (net.live && !net.canTalk) {
    if (!talk.hidden) closeTalk();
    clearPending(); talk.firstChild.value = ''; toggleWords(false);
  } else if (!talk.hidden) aim();
  const st = net.status, n = net.live ? [...heroes.all()].length + 1 : 0;
  pill.replaceChildren(el('span', 'net-dot', null, null, { style: 'background:' + (st === 'on' ? '#4fbf6b' : '#e8432e') }), el('span', '', st === 'on' ? n + (n === 1 ? ' player' : ' players') : 'Reconnecting…'));
  if (!net.live) { if (G.mode !== 'title') note.hidden = true; for (const t of tagOf.values()) t.el.remove(); tagOf.clear(); for (const p of pinEls.values()) p.remove(); pinEls.clear(); if (net.choice !== 'world') closeTalk(); toggleMoods(false); toggleWords(false); help.hidden = true; }
  if (!shown) return;
  const keep = {}; for (const i of card.querySelectorAll('input')) keep[i.name] = [i.value, i === document.activeElement];
  const x = button('✕', 'net-x quiet', close, 'Close'), msg = el('p', 'net-said' + (saidOk ? ' ok' : ''), said); msg.setAttribute('role', 'status');
  if (net.live) card.replaceChildren(x, ...roomCard(st), msg); else card.replaceChildren(x, ...doorCard(st), msg);
  for (const i of card.querySelectorAll('input')) if (keep[i.name]) { i.value = keep[i.name][0]; if (keep[i.name][1]) i.focus(); }
}
const field = (name, label, props) => { const i = el('input', props.className || '', null, null, { name, type: 'text', autocomplete: 'off', spellcheck: false, ...props }), l = el('label', '', label); l.append(i); i.style.marginTop = '.25em'; return [l, i]; };
function channels() {
  return channelPicker((mode, to) => { said = ''; net.choose(mode,to); refresh(); });
}
function doorCard(st) {
  const kids = [el('h2','','Play mode'), channels()];
  if (net.choice === 'alone') return kids;
  kids.push(el('p','',st === 'connecting' || net.seeking ? 'Connecting to ' + channelLabel() + '…' : 'Join a numbered channel or share a secret code with friends.'));
  if (asked) {
    const [pl, pass] = field('pass', 'Room password, if needed', { type:'password', autocomplete:'new-password', maxLength:NET.PASS_MAX });
    kids.push(pl,button('Join invited room','gold',()=> net.join(asked,nameToUse(),pass.value)));
  }
  return kids;
}
// These are other players in this room, independent of the local hero roster.
let members = [], offer = null, expiry, approved = null;
const leader = () => members[0] === net.you;
function dismissOffer() {
  clearTimeout(expiry);
  offer?.remove();
  offer = null;
}
export function resetParty() {
  members = [];
  approved = null;
  dismissOffer();
}
export function partyMessage(m) {
  if (m.members) {
    members = m.members;
    if (!members.length) resetParty();
    refresh();
    return;
  }
  if (m.cancel) return dismissOffer();
  if (m.note) { line(m.note); if (shown) said_(m.note, true); return; }
  if (m.go) {
    if (approved !== m.id || !members.length) return;
    approved = null;
    if (G.mode !== 'play' || !G.sys.travel || net.inHouse()) return line('Cannot travel right now.');
    close();
    G.sys.travel.pick('at:' + m.go.x + ',' + m.go.z);
    return;
  }
  const f = heroes.get(m.from);
  if (!f || net.muted(m.from) || net.hidden(m.from)) return;
  dismissOffer();
  let question = 'Join ' + f.name + '’s party?';
  if (m.trip) {
    const { x, z } = m.trip;
    const wp = WAYPOINTS.find(w => Math.hypot(w.x - x, w.z - z) < 10);
    const where = wp?.name || ('map point (' + Math.round(x) + ', ' + Math.round(z) + ')');
    question = 'Teleport to ' + where + ' with ' + f.name + '?';
  }
  function answer(yes) {
    if (yes && m.trip) {
      const reason = G.sys.travel?.whyNot();
      if (reason || G.mode !== 'play' || !G.sys.travel || net.inHouse()) {
        emit('toast', { text: reason || 'Return to the island first.', kind: 'warn' });
        return;
      }
      approved = m.id;
    }
    net.party('answer', { id: m.id, yes });
    dismissOffer();
  }
  offer = el('section', 'net-card net-party', null, [
    el('strong', '', question), el('div', 'net-row', null, [
      button('Yes', 'gold', () => answer(true)), button('No', 'quiet', () => answer(false))
    ])
  ]);
  offer.setAttribute('role', 'alert');
  root.append(offer);
  free();
  expiry = setTimeout(dismissOffer, m.ttl);
}
function partyControls() {
  if (!members.length) return el('p', '', 'Invite a player to start a travel party.');
  const actions = [button('Leave party', 'quiet', () => net.party('leave'))];
  if (leader() && members.length > 1) actions.unshift(button('Rally here', 'gold', () => {
    if (net.inHouse() || G.mode !== 'play' || G.sys.travel?.whyNot()) return said_('Return to the island first.');
    net.party('rally');
  }));
  return el('div', '', null, [
    el('b', '', 'Party · ' + members.length + '/6'),
    el('p', '', leader() ? 'When you travel on the map, each member can choose to follow.' : 'Party leader · ' + (heroes.get(members[0])?.name || 'Traveler')),
    el('div', 'net-row', null, actions)
  ]);
}

function roomCard(st) {
  const list = el('ul', 'net-list'), p = G.player.pos;
  const row = (color, name, sub, act) => el('li', '', null, [el('span', 'net-dot', null, null, { style: 'background:' + color }), el('div', '', null, [el('b', '', name), el('small', '', sub)]), act]);
  list.append(row(heroes.colorOf(net.you), net.name + ' (you)', heroName(HERO_IDS.indexOf(G.player.heroId))));
  for (const f of heroes.all()) {
    const d = f.seen || f.far ? Math.round(Math.hypot(f.pos.x - p.x, f.pos.z - p.z)) + ' m away' : '';
    const b = button('Go there', '', () => { if (net.goTo(f.slot)) close(); }); b.disabled = f.idle || !(f.seen || f.far) || G.mode === 'dead';
    const quiet = net.muted(f.slot), gone = net.hidden(f.slot), mate = net.isMate(f.slot);
    const acts = [b, button(quiet ? 'Unmute' : 'Mute', 'quiet', () => net.mute(f.slot), quiet ? 'Show their messages, gestures and pointers again' : 'Hide their messages, gestures and pointers, only for you'),
      button(gone ? 'Show' : 'Hide', 'quiet', () => { net.hide(f.slot); refresh(); }, gone ? 'See this player again' : 'Stop seeing this player, only for you')];
    if (!members.includes(f.slot) && (!members.length || leader()) && members.length < 6 && !quiet && !gone && !f.idle)
      acts.unshift(button('Invite to party', 'gold', () => net.party('invite', { p: f.slot })));
    if (net.live) acts.push(button(sure === f.slot ? 'Really?' : 'Report', 'quiet', () => { if (sure === f.slot) { sure = -1; net.report(f.slot); refresh(); } else { sure = f.slot; sureT = 4; refresh(); } }, 'Report this player. You will no longer see or hear them'));
    if (G.sys.visit) acts.splice(1, 0, button('Invite home', '', () => { G.sys.visit.ask({ p: f.slot }); }, 'Ask ' + f.name + ' to come to your house'));
    if (net.hosting) acts.push(button(sure === f.slot ? 'Really?' : 'Remove', 'quiet', () => { if (sure === f.slot) { sure = -1; net.remove(f.slot); } else { sure = f.slot; sureT = 4; refresh(); } }, 'Send this player out of the room for ten minutes'));
    list.append(row(f.color, f.name, f.idle ? 'Connection lost' : f.dead ? 'Fallen, needs a hand' : [heroName(f.hero), d, members.includes(f.slot) ? 'party' : '', mate && net.world ? 'friend' : '', quiet ? 'muted' : '', gone ? 'hidden' : ''].filter(Boolean).join(' · '), el('div', 'net-acts', null, acts)));
  }
  const local = /^(localhost|127\.|\[::1\])/.test(location.hostname);
  // the one who looks after the room can close its door, or give it a new code so a removed player cannot find it again
  const door = net.hosting ? el('div', 'net-row', null, [
    button(net.shut ? 'Let people in' : 'Let nobody in', 'quiet', () => net.door({ shut: !net.shut }), net.shut ? 'Anyone with the code may join again' : 'Players already here stay; nobody new can join'),
    button('New code', 'quiet', () => net.door({ fresh: 1 }), 'The old code stops working. Give the new one only to the people you want')]) : null;
  const count = [...heroes.all()].length + 1;
  return [el('h2', '', net.world ? channelLabel() : 'Your room'), channels(), el('div', 'net-code', null, [el('b', '', net.world ? count + ' of ' + NET.MAX_PLAYERS + ' here' : net.room), el('span', '', (net.world ? (net.ears ? 'People near you can hear you' : 'Nearby chat is off') : (net.lock ? 'Password set' : 'No password') + (net.shut ? ' · Closed to newcomers' : '')) + ' · ' + (st === 'on' ? Math.round(net.link.rtt) + ' ms' : 'Reconnecting…'))]),
    local ? el('p', '', 'This page runs only on this computer. For friends on your network, start the server with --lan.') : null,
    G.sys.visit ? el('div', 'net-row', null, [button('Invite guests to my home', 'gold', () => { close(); G.sys.visit.open(); }, 'Players near you, by name or with a code, and people of the town')]) : null,
    channelControls(net, heroes), partyControls(), list, net.canTalk ? el('div', 'net-row', null, [button(net.ears ? 'Turn all chat off' : 'Turn chat on', 'quiet', () => net.setEars(!net.ears), 'Player chat, including private channels and quick phrases')]) : door, el('div', 'net-row', null, [button(copied > 0 ? 'Copied' : 'Copy invite link', 'gold', copy)])].filter(Boolean);
}

// ---- talk, notes, gestures -------------------------------------------------------------------------------------------------------------
function push(node, duration = 16) { log.append(node); if (root.classList.contains('chatting')) log.scrollTop = log.scrollHeight; lines.push({ node, t: duration }); while (lines.length > 40) lines.shift().node.remove(); }
export function announceJoin(name) {
  const row = el('div', 'net-join');
  row.append(el('b', '', name), ' has joined the world.');
  push(row, 6);
}
export function line(text) { const l = lines[lines.length - 1]; if (l && l.node.textContent === text && l.t > 0) { l.t = 16; l.node.classList.remove('old'); return; } push(el('div', 'net-line', text)); }
export function chat(slot, text, where) {
  if (slot === net.you && where !== 'phrase') clearPending();
  const f = heroes.get(slot), who = slot === net.you ? net.name : f ? f.name : 'Somebody', b = el('b', '', who + ': ', null, { style: 'color:' + heroes.colorOf(slot) });
  push(el('div', '', null, [where === 'friends' ? el('i', 'net-where', 'Invite group ') : null, b, document.createTextNode(text)].filter(Boolean)));
  const bubbleTime = Math.min(9, 3 + text.length / 18);
  if (slot === net.you) { own.replaceChildren(el('div', 'net-say', text)); ownT = bubbleTime; }
  else if (f) bubble(slot, el('div', 'net-say', text), bubbleTime);
}
export function emoted(slot, id) { if (PIC[id]) { if (slot === net.you) { const d = pic(id); own.replaceChildren(d); ownT = 2.6; } else bubble(slot, pic(id), 2.6); } }
export function pinned(slot) { const f = heroes.get(slot); line((slot === net.you ? 'You point' : (f ? f.name : 'A friend') + ' points') + ' at a place.'); }
/** Take down what a muted player last said. */
export function hush(slot) { const t = tagOf.get(slot); if (t) { t.over.replaceChildren(); t.overT = 0; } }
let ownT = 0; const own = el('div');
function bubble(slot, node, t) { const f = heroes.get(slot); if (!f) return; const g = tagFor(f); g.over.replaceChildren(node); g.overT = t; }
function tagFor(f) {
  let t = tagOf.get(f.slot);
  const label = earnedLabels.get(f.rd?.k?.rank)?.name || '';
  if (t && t.f === f) { if (t.name.dataset.rank !== label) t.name.dataset.rank = label; if (t.name.textContent !== f.name) t.name.textContent = f.name; return t; }
  if (t) t.el.remove();
  const over = el('div'), name = el('span', '', f.name), bar = el('u'), soon = el('s'), hp = el('i', '', null, [soon, bar]), sub = el('em');
  t = { f, name, over, overT: 0, bar, soon, hp, sub, el: el('div', 'net-tag', null, [el('div', '', null, [over, name, hp, sub])]) };
  name.dataset.rank = label; name.style.color = f.color; tags.append(t.el); tagOf.set(f.slot, t);
  return t;
}

// ---- every frame -----------------------------------------------------------------------------------------------------------------------
const v = { x: 0, y: 0, z: 0 };
function project(o) {
  const c = G.three.camera, m = c.matrixWorldInverse.elements, e = c.projectionMatrix.elements;
  const x = m[0] * o.x + m[4] * o.y + m[8] * o.z + m[12], y = m[1] * o.x + m[5] * o.y + m[9] * o.z + m[13], z = m[2] * o.x + m[6] * o.y + m[10] * o.z + m[14];
  if (z > -0.3) return null;
  return [(e[0] * x / -z + 1) / 2 * innerWidth, (1 - e[5] * y / -z) / 2 * innerHeight];
}
function put(node, o, scale) {
  const q = project(o), on_ = !!q && q[0] > -80 && q[0] < innerWidth + 80 && q[1] > -40 && q[1] < innerHeight + 80;
  if (node._on !== on_) { node._on = on_; node.style.display = on_ ? '' : 'none'; }
  if (on_) node.style.transform = 'translate(' + q[0].toFixed(1) + 'px,' + q[1].toFixed(1) + 'px) scale(' + scale + ')';
}
export function update(dt) {
  for (let i = lines.length - 1; i >= 0; i--) { const l = lines[i]; l.t -= dt; l.node.classList.toggle('old', l.t < 0.7); }     // faded lines stay readable while the talk box is open
  if (!net.live) return;
  const busy = G.mode === 'menu';
  tags.style.display = busy ? 'none' : ''; hud.style.display = busy || G.mode === 'dialogue' ? 'none' : ''; log.style.display = busy ? 'none' : '';
  if (copied > 0 && (copied -= dt) <= 0) refresh();
  const talking = G.mode === 'dialogue';                                   // the log makes room for whoever is speaking
  if (talking !== wasTalk) { wasTalk = talking; root.classList.toggle('talking', talking); placeT = 0; }
  if (sureT > 0 && (sureT -= dt) <= 0) { sure = -1; refresh(); }
  if ((placeT -= dt) <= 0) { placeT = 1; const o = document.querySelector('.hud-tr'), r = o && o.getBoundingClientRect(); if (r && r.height > 0) hud.style.top = Math.round(r.bottom + 8) + 'px';   // below the small map and purse
    const d = talking && document.querySelector('.L-dialogue .dlg'), q = d && d.getBoundingClientRect(); log.style.bottom = q && q.height > 0 ? Math.round(innerHeight - q.top + 34) + 'px' : ''; if (talking) placeT = 0.2; }
  if (shown && (listT -= dt) <= 0) { listT = 1; if (!card.contains(document.activeElement)) refresh(); }
  for (const f of heroes.all()) {
    const t = tagFor(f), see = f.seen && f.dist < 120 && !f.hidden;
    if (t.overT > 0 && (t.overT -= dt) <= 0) t.over.replaceChildren();
    if (!see) { if (t.el._on !== false) { t.el._on = false; t.el.style.display = 'none'; } continue; }
    const hp = Math.round(f.hp * 50) / 50, sub = f.idle ? 'connection lost' : f.dead ? 'needs a hand' : f.flags & 32 ? 'at home' : f.flags & 24 ? 'busy' : '';
    if (t.hpv !== hp) { t.hpv = hp; t.bar.style.transform = 'scaleX(' + hp + ')'; }
    const more = G.sys.potions && !f.dead ? G.sys.potions.incoming(f.slot) : 0, to = more ? Math.min(1, hp + more).toFixed(2) : '0'; if (t.soonv !== to) { t.soonv = to; t.soon.style.transform = 'scaleX(' + to + ')'; }     // healing on its way (src/potions/)
    if (t.ffv !== f.ff) { t.ffv = f.ff; t.el.classList.toggle('ff', !!f.ff); }                       // the mark of friendly fire (src/duel)
    if (t.subv !== sub) { t.subv = sub; t.sub.textContent = sub; t.el.classList.toggle('down', f.dead); }
    put(t.el, heroes.headOf(f, v), f.dist < 14 ? 1 : f.dist < 50 ? 0.86 : 0.72);
  }
  for (const [slot, t] of tagOf) if (heroes.get(slot) !== t.f) { t.el.remove(); tagOf.delete(slot); }
  // my own gesture, over my own head
  if (ownT > 0) { if (!own.parentNode) { own.className = 'net-tag'; tags.append(own); } const p = G.player.pos; v.x = p.x; v.y = p.y + 2.1; v.z = p.z; put(own, v, 1); if (own.firstChild) own.firstChild.style.marginLeft = own.firstChild.classList.contains('net-say') ? '0' : '-1.4em'; if ((ownT -= dt) <= 0) own.replaceChildren(); }
  // pointers in the world
  for (const p of net.pins) {
    let e = pinEls.get(p.slot);
    if (!e) { e = el('div', 'net-tag', null, [el('div', '', null, [el('span'), el('span', 'net-dot')])]); tags.append(e); pinEls.set(p.slot, e); }
    e.firstChild.firstChild.textContent = Math.round(Math.hypot(p.x - G.player.pos.x, p.z - G.player.pos.z)) + ' m';
    e.firstChild.lastChild.style.background = heroes.colorOf(p.slot);
    v.x = p.x; v.y = Math.max(heightAt(p.x, p.z), 0) + 2.2; v.z = p.z; put(e, v, 1);
  }
  for (const [slot, e] of pinEls) if (!net.pins.some((p) => p.slot === slot)) { e.remove(); pinEls.delete(slot); }
  // a fallen friend within reach
  const l = net.lift;
  const down = G.mode === 'dead' && [...heroes.all()].some((f) => f.seen && !f.dead && !f.idle);
  if (note.hidden === down) { note.hidden = !down; }
  if (down) { const by = net.helper(), s = by ? by + ' is helping you up. Hold on!' : 'A friend close by can help you up.'; if (note.textContent !== s) note.textContent = s; }
  help.hidden = !l;
  if (l) { const s = 'Hold H to help ' + l.name + ' up'; if (help.firstChild.textContent !== s) help.firstChild.textContent = s; help.querySelector('u').style.transform = 'scaleX(' + Math.min(1, l.k) + ')'; }
  if (G.menu === 'map' && (marksT -= dt) <= 0) { marksT = 0.5; mapPins(); }
}

// ---- the big map ------------------------------------------------------------------------------------------------------------------------
const pct = (c) => ((c + 600) / 1200 * 100).toFixed(2) + '%';
function mapPins() {
  const m = document.querySelector('.map-marks .net-marks');
  if (!m) return;
  const one = (x, z, color, text, star) => { const d = el('div', 'net-mk' + (star ? ' star' : ''), null, [el('span', 'net-dot', null, null, { style: 'background:' + color }), text ? el('span', '', text) : null]); d.style.left = pct(x); d.style.top = pct(z); return d; };
  const kids = [];
  for (const f of heroes.all()) if ((f.seen || f.far) && !f.hidden) {
    const d = one(f.pos.x, f.pos.z, f.color, f.name, false);
    if (G.sys.travel) { d.className += ' go'; d.dataset.act = 'mark'; d.dataset.arg = 'friend:' + f.slot; d.title = f.name + ' · click to go to them'; d.style.pointerEvents = 'auto'; d.style.cursor = 'pointer'; }   // one-click travel (src/move/teleport.js)
    kids.push(d);
  }
  for (const p of net.pins) kids.push(one(p.x, p.z, heroes.colorOf(p.slot), '', true));
  m.replaceChildren(...kids);
}
/** Double-click on the map: point there. */
function mapPoint(e) {
  const l = net.live && G.menu === 'map' && e.target.closest && e.target.closest('.map-view') ? document.querySelector('.map-marks') : null;
  if (!l) return;
  const r = l.getBoundingClientRect();
  if (r.width > 0) { net.point((e.clientX - r.left) / r.width * 1200 - 600, (e.clientY - r.top) / r.height * 1200 - 600); marksT = 0.15; }
}
