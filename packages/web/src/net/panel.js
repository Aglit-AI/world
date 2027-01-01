import {activities} from './spaceGames.js';
import { locationForFeedback } from '../survey.js';
import { flushQuestChat } from '../questAlerts.js';
import { arrivalChat } from './arrivalChat.js';
import { distanceKm } from '../distance.js';
import { t as chatText } from '../i18n.js';
import { alertControl, clearAlert, incomingInvite, resetAlerts } from './inviteAlerts.js';
import { account } from '../account.js';
import { cleanMessage } from '../cleanMessage.js';
import { mention } from './mention.js';
import { controls as channelControls } from './editors.js';
import { channelPicker, channel, channelHash, label as channelLabel } from './choice.js';
import { isPartyCode, partyLink, sharedView } from '../ui/worldLinks.js';
// =============================================================================
// World — net/panel.js
// Everything on screen for playing together: the room card, name tags, chat, gestures, pointers. Names and chat come from other people:
// they are only ever written with textContent.
// =============================================================================
import { titles as earnedLabels } from '../ui/title-data.js';
import { G, on, emit, heightAt } from '../core.js';
import { HEROES, HERO_IDS, WAYPOINTS } from '../worlds/dwamptopia/content/data.js';
import { NET, EMOTES, cleanCode } from './protocol.js';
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
let net = null, root = null, card = null, tags = null, log = null, hud = null, talk = null, moods = null, help = null, note = null, pill = null;
let placeT = 0, shown = false, asked = '', said = '', saidOk = false, marksT = 0, copied = 0, listT = 0, sure = -1, sureT = 0, wasTalk = false;
const tagOf = new Map(), pinEls = new Map();
let followChat = true, fadeTimer;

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
  on('lucas:ask', payload => openTalk(true, payload?.report === true, payload?.property, payload?.anchor));
  on('travel:arrived', () => {
    if (leader() && members.length > 1 && !net.inHouse()) net.party('rally');
  });
  document.head.append(el('link', '', null, null, { rel: 'stylesheet', href: new URL('./net.css', import.meta.url).href }));
  root = el('div'); root.id = 'net';
  tags = el('div'); log = el('div', 'net-log'); log.setAttribute('aria-live', 'polite');
  pill = button('', 'net-pill', () => net.retrying ? net.reconnect() : open(), 'Playing together');
  hud = el('div', 'net-hud', null, [pill]);
  on('net:action', action => {
    if (G.mode !== 'play') return;
    if (action === 'chat') openTalk();
    if (action === 'emoji') toggleMoods();
    if (action === 'point') pointHere();
  });
  const input = el('input', '', null, null, { type: 'text', maxLength: NET.CHAT_MAX, placeholder: chatText('chat.message','Message'), autocomplete: 'off' }); input.setAttribute('aria-label', 'Message to the room');
  // Preserve input focus while using the chat buttons.
  const keep = (b) => { b.addEventListener('pointerdown', (e) => e.preventDefault()); return b; };
  input.enterKeyHint = 'send';
  input.addEventListener('input', aim);
  input.addEventListener('focus', () => {
    if (!composing) openTalk();
    if (!composing) input.blur();
  });
  const send = keep(button(chatText('chat.send', 'Send'), 'gold net-send', () => {
    if (!composing) openTalk();
    if (composing) sendText();
  }));
  talk = el('div', 'net-talk', null, [input, send, keep(button('✕', 'net-close', closeTalk, 'Return to game'))], { hidden: true });
  const hint = el('small', 'net-chat-hint', '', null, { id: 'chat-hint' });
  input.setAttribute('aria-describedby', hint.id);
  const mirror = el('span', 'net-draft');
  mirror.setAttribute('aria-hidden', 'true');
  talk.append(mirror, el('div', 'net-nearby'), hint);
  input.addEventListener('scroll', () => { mirror.scrollLeft = input.scrollLeft; });
  for (const type of ['dragover','drop']) talk.addEventListener(type,e=>{
    if(e.dataTransfer?.types.includes('Files'))e.preventDefault();
  });
  talk.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.isComposing || e.keyCode === 229) return;
    if ((e.key === 'Enter' || e.code === 'NumpadEnter') && e.target === input) {
      e.preventDefault();
      if (!e.repeat && input.value.trim()) sendText();
    }
    else if (e.key === 'Escape') { e.preventDefault(); closeTalk(); }
  });
  talk.addEventListener('focusout', (e) => {
    if (!talk.contains(e.relatedTarget)) queueMicrotask(() => { if (!talk.contains(document.activeElement)) closeTalk(); });
  });
  // Scrolling long messages should not kick the player out of chat.
  log.addEventListener('mousedown', e => e.preventDefault());
  moods = el('div', 'net-moods', null, EMOTES.map((id, i) => { const b = button('', '', () => { toggleMoods(false); net.emote(id); }); const s = el('span'); s.innerHTML = PIC[id][1]; b.append(s, el('span', '', (i + 1) + ' ' + PIC[id][0])); return b; }), { hidden: true });
  help = el('div', 'net-help', null, [el('span'), el('i', '', null, [el('u')])], { hidden: true });
  help.addEventListener('pointerdown', () => net.holdLift(true)); for (const t of ['pointerup', 'pointerleave', 'pointercancel']) help.addEventListener(t, () => net.holdLift(false));
  note = el('div', 'net-note', '', null, { hidden: true });
  card = el('section', 'net-card', null, null, { hidden: true }); card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Play together');
  card.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') close(); });
  // Keep screen-reader and visual order identical on every device.
  const stack = el('div', 'net-stack', null, [log, talk]);
  root.append(tags, hud, stack, moods, help, note, card);
  const viewport = window.visualViewport;
  function sizeChat() {
    const height = viewport ? viewport.height : innerHeight;
    stack.style.setProperty('--visible-chat-height', height + 'px');
    stack.style.setProperty('--visible-chat-offset', (viewport?.offsetTop || 0) + 'px');
  }
  // Follow new messages only while the player is reading at the bottom.
  log.addEventListener('scroll', () => {
    if (!log.clientHeight || log.classList.contains('faded')) return;
    followChat = log.scrollHeight - log.clientHeight - log.scrollTop <= 2;
    if (!composing) scheduleFade();
  });
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(scrollToLatest).observe(log);
  }
  viewport?.addEventListener('resize', sizeChat);
  viewport?.addEventListener('scroll', sizeChat);
  sizeChat();
  document.body.append(root);
  on('net:open', () => open());
  crew=activities(net,()=>members,i=>i===net.you?net.name:heroes.get(i)?.name||'#'+i);
  net.spaceActions=crew.actions;
  on('wildlife:journal', ({open}) => { root.classList.toggle('pets-open', open); });
  on('mode:changed', () => { if (G.mode !== 'play') { close(); closeTalk(); toggleMoods(false); } syncComposer(); net.holdLift(false); invite(); });
  window.addEventListener('keydown', keyDown, true);
  document.addEventListener('keyup', (e) => { if (e.code === KEYS.point) net.holdLift(false); }, true);
  window.addEventListener('blur', () => net.holdLift(false));
  document.addEventListener('dblclick', mapPoint);
  invite(); refresh(); syncComposer();
}
const typing = () => { const a = document.activeElement; return !!a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable); };
// The docked web composer is visible during play without claiming gameplay input.
let composing = false;
function syncComposer() {
  const native = window.webkit?.messageHandlers?.aglitica || window.AgliticaAndroid;
  talk.hidden = !composing && (G.mode !== 'play' || shown);
  // Android Back still uses .chatting to close the keyboard.
  root.classList.toggle('chatting', !!native && composing);
  root.classList.toggle('docked', !talk.hidden);
  root.classList.toggle('writing', composing);
  syncSendButton();
  if (!composing) {
    const input = talk.firstChild;
    input.placeholder = chatText('chat.message','Message');
    input.setAttribute('aria-label', input.placeholder);
  }
}
function pointHere() {
  if (net.live) net.point();
  else emit('toast', {text:'Join a room to point for other players.', kind:'info'});
}
function keyDown(e) {
  if (e.key === 'Escape' && !e.isComposing && (composing || !moods.hidden || shown)) {
    e.preventDefault(); e.stopImmediatePropagation();
    if (composing) closeTalk();
    else if (!moods.hidden) toggleMoods(false);
    else close();
    return;
  }
  if (composing || typing() || e.isComposing || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || G.mode !== 'play') return;
  const chatKey = e.key === 'Enter' || e.code === 'Enter' || e.code === 'NumpadEnter';
  if (!net.live) {
    if (e.code === KEYS.point && !e.repeat && !G.uiHold) pointHere();
    if (e.code === KEYS.mood && !e.repeat && !G.uiHold) toggleMoods();
    if (chatKey && !e.repeat && !G.uiHold && !e.target?.closest?.('button,a,[role=button]')) {
      e.preventDefault(); e.stopImmediatePropagation();
      openTalk();
    }
    return;
  }
  if (!moods.hidden && /^Digit[1-8]$/.test(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); toggleMoods(false); net.emote(EMOTES[Number(e.code[5]) - 1]); return; }
  if (e.repeat) return;
  if (chatKey) {
    if (G.uiHold || shown || e.target?.closest?.('button, a, [role=button]')) return;
    e.preventDefault(); e.stopImmediatePropagation(); openTalk();
  }
  else if (e.code === KEYS.mood) toggleMoods();
  else if (!G.uiHold && e.code === KEYS.point) { if (net.lift) net.holdLift(true); else pointHere(); }
}
const free = () => { if (G.sys.input) G.sys.input.exitPointerLock(); };
const hold = () => { G.uiHold = shown || composing || !moods.hidden; };
function chatLocked() {
  emit('toast',{text:'Chat is unavailable on this connection. Reconnect to try again.',kind:'info'});
}
// A separate audience for the entire session, even if the player deletes
// the mention. A non-null draft (including '') means Lucas is the only target.
let reportTemplate = "", heldDraft = null, lucasDraft = '', reportKey = null, reportPlace = null;
// Drafts stay private to this conversation. Retain failed sends separately
// when the player has already started another draft.
const reportDrafts=new Map();
function storeReport(key,draft){
  const drafts=reportDrafts.get(key)||[];
  drafts.push(draft);
  reportDrafts.set(key,drafts);
}
function openTalk(guide, report = false, property, anchor) {
  if (G.mode !== 'play') return;
  if (guide === true) {
    if (heldDraft === null) {
      heldDraft = talk.firstChild.value;
      talk.firstChild.maxLength = 512;
      const here=report?locationForFeedback(G):null;
      // Use the fixed geographic entrance, never a local frame or a display
      // name alone. Free-form reports have no entrance, so use the exact fix.
      reportKey=report?JSON.stringify([here.world,property,anchor??[here.lat??here.x,here.lon??here.z,here.site,here.floor,here.body]]):null;
      const drafts=reportDrafts.get(reportKey);
      const reportDraft=drafts?.pop();
      if(drafts&&!drafts.length)reportDrafts.delete(reportKey);
      reportPlace=reportDraft?.place??here;
      // One plain-text label. Never reinterpret markup, links or mentions.
      const label=report&&typeof property==='string'&&property!=='Interior'
        ? property.replace(/[^\p{L}\p{M}\p{N} &’'()-]/gu,' ').replace(/ +/g,' ').slice(0,80).trim() : '';
      const template=property?'@Lucas There is a problem with '+(label||'this building')+'. The issue is: ':'@Lucas ';
      reportTemplate=report&&property&&!reportDraft?template.trim():'';
      talk.firstChild.value = report ? reportDraft?.text ?? template : lucasDraft;
      if (!report) lucasDraft = '';
    }
  } else if (net.choice !== 'alone') {
    if (!net.live) net.reconnect();
    if (net.live && !net.canTalk) return chatLocked();
  }
  toggleMoods(false);
  composing = true;
  aim(); syncComposer();
  showHistory();
  free(); hold();
  const input = talk.firstChild;
  input.focus({preventScroll:true});
  if (guide) input.setSelectionRange(input.value.length, input.value.length);
}
function chatScope() {
  if (net.globalChat) return 'Global';
  return !net.world || typeof channel() === 'string' ? 'Private room' : 'Nearby';
}
let askingLucas = false;
const failedMentions = new Map();
// Preserve the boundary after @. Only the server knows every valid
// player tag, including recipients beyond the local visibility radius.
function nearbyPeople() {
  if (!G.sys.talk?.available() || !G.player?.pos) return [];
  const p = G.player.pos, people = [];
  for (const npc of G.npcs || []) {
    if (!npc.visible || npc.down || !npc.humanoid?.root?.visible) continue;
    const distance = Math.hypot(npc.x - p.x, npc.y - p.y, npc.z - p.z);
    if (!(distance <= 12)) continue;
    const name = npc.def?.name?.trim().replace(/\s+/g, ' ');
    if (!name || /[#@＠]/.test(name) || /^lucas(?:\s|$)/i.test(name)) continue;
    people.push({ npc, name, distance });
  }
  return people.sort((a, b) => a.distance - b.distance);
}

function nearbyRecipient(text) {
  const match = /(?:^|\s)[@＠]([^@＠]*)$/.exec(text);
  if (!match || /[@＠]/.test(text.slice(0, match.index))) return null;
  const tail = match[1], lower = tail.toLowerCase();
  let best;
  for (const person of nearbyPeople()) {
    const name = person.name;
    if (!lower.startsWith(name.toLowerCase()) || !/^($|[\s,:!?])/.test(tail.slice(name.length))) continue;
    if (!best || name.length > best.name.length) best = person;
  }
  if (!best) return null;
  const body = (text.slice(0, match.index) + ' ' + tail.slice(best.name.length).replace(/^[,:]\s*/, '')).trim();
  return { ...best, body };
}

function suggestNearby(input) {
  const list = talk.querySelector('.net-nearby');
  list.replaceChildren();
  if (!composing || heldDraft !== null) return;
  const match = /^([^@＠]*?)(^|\s)[@＠]([^@＠#]*)$/.exec(input.value);
  if (!match) return;
  const prefix = match[3].toLowerCase();
  const seen = new Set();
  const people = nearbyPeople();
  if (!match[1].trim() && localAgentEnabled()) people.unshift({ name: 'Aglit' });
  for (const { name } of people) {
    if (!name.toLowerCase().startsWith(prefix) || seen.has(name)) continue;
    seen.add(name);
    const pick = button('@' + name, 'quiet', () => {
      input.value = match[1] + match[2] + '@' + name + ' ';
      input.focus({ preventScroll: true });
      aim();
    });
    pick.addEventListener('pointerdown', e => e.preventDefault());
    list.append(pick);
    if (seen.size === 4) break;
  }
}

let nearbyRequest;
async function askNeighbor(input, direct) {
  if (!direct.body) return;
  if (nearbyRequest) return line(chatText('chat.npcWait', 'Wait for the character to reply.'));
  const request = nearbyRequest = new AbortController();
  const draft = input.value;
  input.value = '';
  aim();
  input.focus({ preventScroll: true });
  const waiting = el('div', 'net-private', direct.name + ' …');
  try {
    const answer = await G.sys.talk.askNearby(direct.npc, direct.name, direct.body, request.signal, () => {
      push(el('div', 'net-private', null, [speaker(myHandle()), markedText(cleanMessage(draft))]));
      showSpeech(net.you, cleanMessage(direct.body));
      push(waiting);
    });
    if (request.signal.aborted || !answer) return;
    push(el('div', 'net-private', null, [el('b', 'net-mention', direct.name + ': '), document.createTextNode(answer)]));
  } catch {
    if (request.signal.aborted) return;
    line(chatText('talk.failed', 'No reply. Try again.'));
    if (heldDraft === null && !input.value) { input.value = draft; aim(); }
  } finally {
    waiting.remove();
    if (nearbyRequest === request) nearbyRequest = null;
  }
}

import { previewCard, previewRequest, requestSnapshot } from './agentPreview.js';
const agentRequests = new Set();
let agentThread;
const sharedAgent = location.origin === 'https://world.dev.aglit.ai' &&
  !!document.getElementById('dev-version');
function localAgentEnabled() {
  if (sharedAgent) return true;
  return window === window.top && location.hostname === 'localhost' && location.protocol === 'http:' &&
    !!document.querySelector('#dev-version[data-local-agent]');
}

async function askAgent(input, message) {
  if (!message) return;
  const request = new AbortController();
  agentRequests.add(request);
  const threadKey = agentThread ??= crypto.randomUUID();
  const report = line;
  let label, revision;
  try {
    const preview = previewRequest(message, globalThis.worldPreview);
    const camera = G.sys.space?.camera ?? G.three.camera;
    const place = locationForFeedback(G);
    if (place.world === 'World') {
      const real = G.sys.real, district = real?.musicDistrict?.();
      place.city = district?.city || real?.city || real?.mapCity || undefined;
      place.district = district?.name;
    }
    const view = {
      place, map: sharedView(G),
      // Space renders relative to the observer. Supply its simulation coordinates in km.
      position: G.sys.space ? [place.x, place.y, place.z] :
        camera.getWorldPosition(camera.position.clone()).toArray(),
      direction: camera.getWorldDirection(camera.position.clone()).toArray(),
      fov: camera.fov, aspect: camera.aspect,
      version: document.getElementById('dev-version').dataset.revision || import.meta.url.split('/v/')[1]?.split('/')[0]
    };
    const draft = input.value;
    input.value = '';
    closeTalk();
    push(el('div', 'net-private', null, [speaker(myHandle()), markedText(cleanMessage(draft))]));
    const screenshot = await requestSnapshot(globalThis.worldPreview, request.signal).catch(() => undefined);
    const response = await fetch('/dev/aglit', {
      credentials: 'same-origin', referrerPolicy: 'no-referrer',
      method: 'POST', signal: request.signal, redirect: 'error',
      headers: { 'Content-Type': 'application/json', 'X-World-Agent': '1' },
      body: JSON.stringify({ message: preview.message, view, screenshot, threadKey })
    });
    if (request.signal.aborted) return;
    if ([401,403,409,502].includes(response.status)) {
      if (!input.value && heldDraft === null && !composing) input.value = draft;
      if (response.status === 401) return report('Sign in to World Dev to message Aglit.');
      if (response.status === 403) return report('The World Dev host has disabled Aglit chat.');
      if (response.status === 502) return report('The Staging connection failed. Check Aglit before retrying.');
      return report('The World request queue is full. Try again shortly.');
    }
    if (request.signal.aborted) return;
    if (!response.ok || !response.body) throw Error();
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done || request.signal.aborted) throw Error();
      buffer += value;
      const rows = buffer.split('\n');
      buffer = rows.pop();
      for (const row of rows) {
        const event = JSON.parse(row);
        if (event.continued) return;
        if (event.final && label) {
          label.textContent = chatText('chat.agentFinal', 'Aglit · Final reply') + ': ';
          showHistory();
          const current = () => label.isConnected && localAgentEnabled() &&
            !G.sys.space && G.three.camera === camera &&
            camera.getWorldPosition(camera.position.clone()).distanceTo(camera.position.clone().fromArray(view.position)) < 12 &&
            camera.getWorldDirection(camera.position.clone()).dot(camera.position.clone().fromArray(view.direction)) > .85;
          preview.capture(revision, current, image => {
            const card = previewCard(image, () => {
              if (!localAgentEnabled() || heldDraft !== null) return;
              if (input.value && !draftRecipient(input.value)?.agent) {
                line(chatText('chat.previewDraft','Finish your current message before replying to @aglit.'));
                return;
              }
              openTalk();
              if (composing && !input.value) { input.value = '@aglit '; aim(); }
            });
            label.parentNode.append(card);
            for (const old of [...log.querySelectorAll('.net-preview')].slice(0,-3)) old.remove();
            showHistory();
          });
          return;
        }
        if (typeof event.text !== 'string') throw Error();
        label = el('b', 'net-mention', 'Aglit: ');
        const parsed = preview.parse(event.text);
        revision = parsed.revision;
        push(el('div', 'net-private', null, [label, document.createTextNode(parsed.text)]));
      }
    }
  } catch {
    if (sharedAgent && !request.signal.aborted && !label) {
      report('Couldn’t confirm delivery. Check your Staging chat before retrying.');
    } else if (!request.signal.aborted) report(chatText('chat.agentError', 'Couldn’t confirm the reply. Check Aglit before resending.'));
  } finally {
    request.abort();
    agentRequests.delete(request);
    syncSendButton();
  }
}

function draftRecipient(text) {
  if (heldDraft === null && /^@aglit(?=$|[\s,:])/i.test(text.trim()) && localAgentEnabled()) {
    return { agent: true, name: 'Aglit', body: text.trim().slice(6).replace(/^[,:]?\s*/, '') };
  }
  const normalized = text.trim().replace(/\s+/g, ' ');
  const recipient = mention(normalized);
  // Tagged players and Lucas always keep their existing routes.
  if (recipient?.error && heldDraft === null) {
    const nearby = nearbyRecipient(normalized);
    if (nearby) return nearby;
  }
  if ((/^[@＠]/.test(normalized) && (!recipient || recipient.error)) ||
      (recipient?.guide && !/@lucas(?=$|\s|[,:!?])/i.test(normalized)))
    return {error:'Player not found'};
  return recipient;
}
// Match the same single recipient as sendText, preserving the draft's spacing and case.
function markedText(text) {
  const direct = draftRecipient(text);
  if (!direct || direct.error) return document.createTextNode(text);
  const start = text.search(/[@＠]/);
  let end = start + 1;
  for (const word of (direct.name || 'Lucas').split(' ')) {
    end += text.slice(end).search(/\S/) + word.length;
  }
  const fragment = document.createDocumentFragment();
  fragment.append(text.slice(0, start), el('span', 'net-mention', text.slice(start, end)), text.slice(end));
  return fragment;
}
function syncSendButton() {
  const input = talk.firstChild, mirror = talk.querySelector('.net-draft');
  if (mirror.textContent !== input.value) {
    mirror.replaceChildren(markedText(input.value));
    mirror.scrollLeft = input.scrollLeft;
  }
  const send = talk.querySelector('.net-send');
  const text = talk.firstChild.value.trim();
  const to = draftRecipient(text);
  send.disabled = !text || (to?.agent && !to.body) || ((to?.guide || to?.npc) && !to.body);
  return send;
}
let agentHintSend = null, bearingDirection;
function updateAgentHint(send) {
  let hint = chatText('chat.agentHint', 'Private to Aglit · Sends game screenshot, location and camera direction');
  const camera = G.three?.camera;
  if (!G.sys.space && camera) {
    const { x, z } = camera.getWorldDirection(bearingDirection ??= camera.position.clone());
    if (Math.hypot(x, z) > 1e-6) {
      const degrees = Math.round(Math.atan2(x, -z) * 180 / Math.PI);
      hint += ' · ' + String((degrees + 360) % 360).padStart(3, '0') + '°';
    }
  }
  if (send.title !== hint) send.title = hint;
  if (talk.lastChild.textContent !== hint) talk.lastChild.textContent = hint;
}
function aim() {
  agentHintSend = null;
  const input = talk.firstChild, direct = draftRecipient(input.value);
  const live = net.live && net.status === 'on', guest = live && !net.canBroadcast;
  suggestNearby(input);
  input.placeholder = chatText('chat.message','Message');
  // Only show extra guidance for an explicit recipient or a separate guide session.
  talk.classList.toggle('addressed', !!direct || heldDraft !== null);
  input.setAttribute('aria-label', input.placeholder);
  const send = syncSendButton();
  send.title = heldDraft !== null || direct?.guide ? 'Ask Lucas' : direct ? 'Private message' :
    guest ? 'Sign in to post' : 'Send to ' + chatScope();
  if (heldDraft !== null || direct?.guide) {
    if (heldDraft !== null) input.placeholder = chatText('chat.ask','Ask Lucas');
    input.setAttribute('aria-label', input.placeholder);
    talk.lastChild.textContent = direct?.error || (direct && !direct.guide
      ? 'Close Ask Lucas to message a player.'
      : direct?.guide && heldDraft === null && failedMentions.has(input.value)
        ? 'Private feedback to the World team · Includes the original game location'
      : reportPlace || direct?.guide && heldDraft === null
        ? 'Private feedback to the World team · Includes your game location'
        : 'Private to Lucas');
    return;
  }
  if (direct?.agent) {
    agentHintSend = send;
    updateAgentHint(send);
    return;
  }
  if (direct?.npc) {
    send.title = talk.lastChild.textContent = chatText('chat.npcPrivate', 'Only on this device · {name}', { name: direct.name });
    return;
  }
  if (talk.querySelector('.net-nearby').childElementCount) {
    talk.lastChild.textContent = '';
    return;
  }
  talk.lastChild.textContent = direct ? direct.error || 'Private to ' + direct.name
    : net.choice === 'alone' ? ''
    : !live ? chatText('chat.lucasReconnect','Reconnecting…')
    : (guest ? 'Sign in to post' : chatScope()) + ' · ' + chatText('chat.recipients','@Name#TAG privately');
}
async function guideQuestion(input, text, explicitFeedback = false) {
  if (!text || /The issue is:\s*$/i.test(text)) return line(chatText('chat.lucasPrompt','Tell @Lucas what you’d like fixed or changed in the game.'));
  if (askingLucas) return line('Lucas is still answering your last message.');
  const report = reportPlace, draftKey = reportKey;
  // An exact retry keeps its original location even after walking away.
  const retry = explicitFeedback && !report ? failedMentions.get(input.value) : null;
  const place = report ?? retry ?? locationForFeedback(G);
  reportPlace = null;
  const scope = conversation, draft = input.value, guideOnly = heldDraft !== null;
  askingLucas = true;
  input.value = ''; aim();
  const tell = message => { if (scope === conversation) line(message); };
  push(el('div', 'net-private', null, [speaker(myHandle()), markedText(cleanMessage(draft)), el('i', 'net-where', ' → Lucas')]));
  try {
    const { askLucas } = await import('./lucas.js');
    await askLucas(G, text, WAYPOINTS, tell, place, !!report, explicitFeedback);
    if (scope === conversation && retry) failedMentions.delete(draft);
  } catch {
    if (scope === conversation) {
      if (report) {
        if (heldDraft !== null && reportKey===draftKey && !reportPlace && !input.value) {
          reportPlace = place;
          input.value = draft;
        } else storeReport(draftKey,{text:draft,place});
      } else if (explicitFeedback) {
        failedMentions.set(draft, place);
        if (heldDraft === null && !input.value) input.value = draft;
        else if (heldDraft === '') heldDraft = draft;
        else {
          // Never replace newer work. This control only restores a draft.
          const restore = button('Restore Lucas draft', 'quiet', () => {
            if (scope !== conversation || G.mode !== 'play') return;
            if (heldDraft !== null) return line('Close Ask Lucas before restoring the draft.');
            if (input.value) return line('Finish your current draft before restoring this one.');
            if (!composing) openTalk();
            if (!composing) return;
            input.value = draft;
            aim();
            restore.remove();
          });
          restore.addEventListener('pointerdown', e => e.preventDefault());
          push(el('div','net-private',null,[restore]));
        }
      } else if (guideOnly && heldDraft === null) lucasDraft ||= draft;
      else if (!guideOnly && heldDraft !== null) heldDraft ||= draft;
      else if (!input.value) input.value = draft;
    }
    tell(chatText('chat.lucasFailed','Couldn’t confirm that your message to Lucas was saved. Please try again.'));
  } finally { askingLucas = false; if (composing) aim(); else syncSendButton(); }
}
let pending = null;
function sendText() {
  const input = talk.firstChild;
  const direct = draftRecipient(input.value);
  if (direct?.error) return line(direct.error);
  if (direct?.guide) return guideQuestion(input, direct.body, heldDraft === null);
  if (heldDraft !== null) {
    if (direct) return line('Only Lucas can reply here. Close this box to message a player.');
    return guideQuestion(input, input.value.trim());
  }
  if (direct?.agent) return askAgent(input, direct.body);
  if (direct?.npc) return askNeighbor(input, direct);
  if (net.choice === 'alone') return line(chatText('chat.solo','Join multiplayer to chat.'));
  if (!direct && net.live && !net.canBroadcast) {
    closeTalk(); emit('menu:open', { menu: 'journey' });
    return;
  }
  if (!input.value.trim()) { input.focus(); return; }
  if (direct && !direct.body) return line('Add a message after their name.');
  if (!net.live || net.status !== 'on') {
    net.reconnect(); line('Reconnecting… press Enter again when connected.'); return;
  }
  if (pending) { line('Waiting for your last message to be confirmed.'); return; }
  if (!net.ears) return line(chatText('chat.disabled','Chat is off. Turn it on in the multiplayer menu to send messages.'));
  if (!net.chat(input.value)) {
    line(direct ? 'Private chat is unavailable. Message not sent.' : 'Not sent. Check your connection and message.');
    return;
  }
  // Keep a single draft in memory until the server echoes it or returns a refusal.
  pending = { addressed: !!direct, text: direct ? input.value : cleanMessage(input.value), timer: setTimeout(() => chatFailed('Delivery could not be confirmed.'), 8000) };
  input.value = ''; aim(); input.focus({ preventScroll: true });
}
function clearPending() {
  if (pending) clearTimeout(pending.timer);
  pending = null;
}
export function chatFailed(reason) {
  // Normalize only an explicit name miss for an outstanding private send.
  // Preserve chat permissions, moderation, transport and timeout messages.
  if (pending?.addressed && /\b(?:(?:player|recipient|traveler|handle|user) (?:was |is )?not found|no (?:such|matching) (?:player|recipient|traveler|user)|(?:couldn['’]t|cannot|can['’]t|could not) find (?:that |the |a )?(?:player|recipient|traveler|user)|unknown (?:player|recipient|handle|user))\b/i.test(reason))
    reason = 'Player not found';
  const input = talk.firstChild;
  if (pending && !(heldDraft ?? input.value)) {
    if (heldDraft !== null) heldDraft = pending.text;
    else input.value = pending.text;
    if (composing) aim(); else syncSendButton();
    if (reason !== 'Player not found') reason += ' Your draft is in chat.';
  }
  clearPending();
  line(reason);
}
function closeTalk() {
  if (!composing) return;
  if (heldDraft !== null) {
    if (reportPlace) {
      const text = talk.firstChild.value;
      if (text.trim() && !/^@lucas$/i.test(text.trim()) && text.trim()!==reportTemplate) storeReport(reportKey,{text,place:reportPlace});
      reportPlace = null;
    } else if (talk.firstChild.value) lucasDraft = talk.firstChild.value;
    talk.firstChild.maxLength = NET.CHAT_MAX;
    talk.firstChild.value = heldDraft;
    heldDraft = null;
  }
  composing = false; syncComposer(); talk.firstChild.blur(); hold();
  scheduleFade();
}
function toggleMoods(v) { if (v === undefined && G.sys.gestures) { G.sys.gestures.toggle(); return; } const want = typeof v === 'boolean' ? v : moods.hidden; if (want === !moods.hidden) return; moods.hidden = !want || !net.live; if (!moods.hidden) free(); hold(); }

// ---- the room card -----------------------------------------------------------------------------------------------------------------
export function open(code) {
  if (typeof code === 'string' && code) asked = code;
  if (G.mode === 'menu' || G.mode === 'title' || G.mode === 'boot') return;
  if (net.live && !members.length) net.party('browse');
  shown = true; card.hidden = false; syncComposer(); free(); hold(); refresh();
}
function close() { if (!shown) return; shown = false; card.hidden = true; said = ''; syncComposer(); hold(); }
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
function link() {
  if (net.world && isPartyCode(channel())) return partyLink(channel(),sharedView(G)) || partyLink(channel());
  if (net.world && typeof channel() === 'string') return location.origin + '/' + channelHash();
  return location.origin + '/?room=' + net.room + (net.world && net.ticket ? '&with=' + net.ticket : '') + (net.world ? channelHash() : '');
}
async function copy() {
  let ok = false;
  try { await navigator.clipboard.writeText(link()); ok = true; } catch { const t = el('input', '', null, null, { value: link() }); card.append(t); t.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } t.remove(); }
  copied = ok ? 3 : 0; said_(ok ? 'Link copied. Send it to a friend.' : link(), ok);
}
let crew;
let conversation = '';
export function refresh() {
  if (!root) return;

  hud.hidden = !net.retrying;
  const scope = net.choice === 'world' ? channelHash() : net.live ? net.room : net.choice;
  if (scope !== conversation) {
    conversation = scope;
    ownT = 0;
    own.remove();
    for (const request of agentRequests) request.abort();
    agentRequests.clear();
    agentThread = undefined;
    nearbyRequest?.abort();
    nearbyRequest = null;
    G.sys.talk?.resetNearby();
    clearPending(); closeTalk(); talk.firstChild.value = lucasDraft = ''; reportDrafts.clear(); failedMentions.clear(); reportKey=null;
    log.replaceChildren();
    followChat = true;
  }
  if (!net.live) {
    resetParty();
    if (pending) chatFailed('Disconnected before delivery was confirmed.');
  }
  if (net.live && !net.canTalk && heldDraft === null) {
    if (composing) closeTalk();
    clearPending(); talk.firstChild.value = '';
  } else if (composing) aim();
  const st = net.status, n = net.live ? [...heroes.all()].length + 1 : 0;
  const label = net.retrying ? 'Local play · Retry' : net.recovering ? 'Local play' : st === 'connecting' ? 'Connecting…' :
    st === 'on' ? n + (n === 1 ? ' player' : ' players') : 'Reconnecting…';
  pill.title = net.retrying ? 'Retry multiplayer connection' : net.recovering ? 'Playing locally while multiplayer reconnects' : 'Playing together';
  pill.replaceChildren(el('span', 'net-dot', null, null, { style: 'background:' + (st === 'on' ? '#4fbf6b' : net.retrying ? '#e8432e' : '#ffc83a') }), el('span', '', label));
  if (!net.live) { if (G.mode !== 'title') note.hidden = true; for (const t of tagOf.values()) t.el.remove(); tagOf.clear(); for (const p of pinEls.values()) p.remove(); pinEls.clear(); if (net.choice !== 'world' && heldDraft === null) closeTalk(); toggleMoods(false); help.hidden = true; }
  syncComposer();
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
  kids.push(el('p','',net.recovering ? 'Playing locally. We’ll reconnect in the background.' :
    st === 'connecting' || net.seeking ? 'Connecting to ' + channelLabel() + '…' : 'Join a numbered channel or share a secret code with friends.'));
  if (asked) {
    const [pl, pass] = field('pass', 'Room password, if needed', { type:'password', autocomplete:'new-password', maxLength:NET.PASS_MAX });
    kids.push(pl,button('Join invited room','gold',()=> net.join(asked,nameToUse(),pass.value)));
  }
  return kids;
}
// These are other players in this room, independent of the local hero roster.
let hosts=[];
let members = [], offer = null, expiry, approved = null;
const leader = () => members[0] === net.you;
function dismissOffer() {
  clearAlert();
  clearTimeout(expiry);
  offer?.remove();
  offer = null;
}
export function resetParty() {
  resetAlerts();
  emit('world:party',{size:0});
  crew?.reset(); hosts=[];
  members = [];
  approved = null;
  dismissOffer();
}
export function partyMessage(m) {
  if (m.shortCrew) {
    const text=chatText('crew.short','Not enough players ready. Try again.');
    if (shown) said_(text,false); else emit('toast',{text});
    return;
  }
  if (m.hosts) { hosts=m.hosts; refresh(); return; }
  if (m.requested) { const msg=chatText('crew.sent','Join request sent.'); line(msg); if (shown) said_(msg,true); return; }
  if ('game' in m) return crew.receive(m.game);
  if (m.members) {
    members = m.members;
    emit('world:party',{size:members.length});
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
    if (G.sys.real && Number.isFinite(m.go.lat+m.go.lon)) G.sys.real.partyTrip(m.go.lat,m.go.lon);
    else if (!G.sys.real) G.sys.travel.pick('at:' + m.go.x + ',' + m.go.z);
    return;
  }
  const f = heroes.get(m.from);
  if (!f || net.muted(m.from) || net.hidden(m.from)) return;
  dismissOffer();
  let question = 'Join ' + f.name + '’s party?';
  if (m.request) question=chatText('crew.ask','Let {name} join your party?',{name:f.name});
  if (m.trip) {
    const { x, z } = m.trip;
    const wp = WAYPOINTS.find(w => Math.hypot(w.x - x, w.z - z) < 10);
    const where = G.sys.real ? 'the party leader’s location' : wp?.name || 'the marked spot';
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
  if (m.trip === null && m.from !== net.you) incomingInvite(m.id);
}
function partyControls() {
  if (!members.length) return el('div','net-row',null,[
    button(chatText('crew.start','Start party'),'gold',()=>net.party('start')),
    button(chatText('crew.search','Find parties'),'quiet',()=>net.party('browse'))
  ]);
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
    const d = f.seen || f.far ? distanceKm(Math.hypot(f.pos.x - p.x, f.pos.z - p.z)/1000) + ' away' : '';
    const b = button('Go there', '', () => { if (net.goTo(f.slot)) close(); }); b.disabled = f.idle || !(f.seen || f.far) || G.mode === 'dead';
    const quiet = net.muted(f.slot), gone = net.hidden(f.slot), mate = net.isMate(f.slot);
    const acts = [b, button(quiet ? 'Unmute' : 'Mute', 'quiet', () => net.mute(f.slot), quiet ? 'Show their messages, gestures and pointers again' : 'Hide their messages, gestures and pointers, only for you'),
      button(gone ? 'Show' : 'Hide', 'quiet', () => { net.hide(f.slot); refresh(); }, gone ? 'See this player again' : 'Stop seeing this player, only for you')];
    if (!members.length && hosts.includes(f.slot) && !quiet && !gone && !f.idle)
      acts.unshift(button(chatText('crew.request','Request to join'),'gold',()=>net.party('request',{p:f.slot})));
    else if (!crew.active && !members.includes(f.slot) && (!members.length || leader()) && members.length < 6 && !quiet && !gone && !f.idle)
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
  return [el('h2', '', net.world ? channelLabel() : 'Your room'), channels(), el('div', 'net-code', null, [el('b', '', net.world ? count + ' of ' + net.capacity + ' here' : net.room), el('span', '', (net.world ? (net.ears ? chatScope() + ' chat is on' : 'Chat is off') : (net.lock ? 'Password set' : 'No password') + (net.shut ? ' · Closed to newcomers' : '')) + ' · ' + (st === 'on' ? Math.round(net.link.rtt) + ' ms' : 'Reconnecting…'))]),
    local ? el('p', '', 'This page runs only on this computer. For friends on your network, start the server with --lan.') : null,
    G.sys.visit ? el('div', 'net-row', null, [button('Invite guests to my home', 'gold', () => { close(); G.sys.visit.open(); }, 'Players near you, by name or with a code, and people of the town')]) : null,
    partyControls(), channelControls(net, heroes), alertControl(button), list, net.canTalk ? el('div', 'net-row', null, [button(net.ears ? 'Turn chat off' : 'Turn on ' + chatScope() + ' chat', 'quiet', () => net.setEars(!net.ears), 'Player chat, including private channels')]) : door, el('div', 'net-row', null, [button(copied > 0 ? 'Copied' : 'Copy invite link', 'gold', copy)])].filter(Boolean);
}

// ---- talk, notes, gestures -------------------------------------------------------------------------------------------------------------
// The HUD has one three-message window for every sender, even while typing.
// Fade the viewport without removing rows or changing the dock geometry.
function scheduleFade() {
  clearTimeout(fadeTimer);
  if (!composing) fadeTimer = setTimeout(() => log.classList.add('faded'), 12000);
}
function showHistory() {
  // Reopen at the newest messages, but leave an active reader in place.
  if (log.classList.contains('faded')) {
    log.classList.remove('faded');
    followChat = true;
  }
  scrollToLatest();
  scheduleFade();
}
function scrollToLatest() {
  if (followChat) log.scrollTop = log.scrollHeight;
}
function push(node) {
  log.append(node);
  showHistory();
}
export function announceJoin(name) {
  const row = el('div', 'net-join');
  row.append(el('b', '', name), ' has joined the world.');
  push(row);
}
// Server names already carry the account tag or guest suffix. Keep them intact
// so names in chat match the handles used by private replies.
const speakerColors = ['#8aeaff', '#ffb4db', '#aff7bb', '#d2bdff', '#76f4db', '#abcaff', '#ffb6ad'];
function myHandle() {
  return (net.live && net.name) || account.name || nameToUse();
}
function speaker(handle) {
  const raw = String(handle || 'Traveler');
  const name = raw.includes('#') ? raw : raw + '#TRAV';
  let hue = 0;
  for (const c of name) hue = (hue * 31 + c.codePointAt(0)) >>> 0;
  const label = el('b', 'net-speaker', name + ': ');
  label.style.color = speakerColors[hue % speakerColors.length];
  return label;
}
// Replace stale visibility notices in the existing accessible chat log.
// These rows are local, including when player chat is disabled.
export function connectionNotice(kind) {
  // Assignment can change the conversation (e.g. overflow to channel 2).
  // Clear the previous channel before adding its replacement notice.
  if (kind) refresh();
  const previous = log.querySelector('[data-connection]');
  if (previous && previous.dataset.connection === kind) return;
  previous?.remove();
  if (!kind) return;
  const text = {
    public: () => chatText('chat.publicWorld','You’re in a public room. Other players can see you and read public chat. Never share passwords, contact details, or your real location.'),
    offline: () => chatText('chat.offline','Can’t reach the multiplayer server. You’re playing alone.'),
    retrying: () => chatText('chat.retrying','Can’t reach the multiplayer server. You’re playing alone while we reconnect.'),
    solo: () => chatText('chat.playingAlone','You’re playing alone.'),
    private: () => chatText('chat.privateWorld','You’re in a private world.'),
    invite: () => chatText('chat.privateSolo','You’re playing alone. Create or join a private party in Settings.')
  };
  systemLine(text[kind](), kind);
}
function systemLine(text, connection) {
  const row = el('div', 'net-line');
  if (connection) row.dataset.connection = connection;
  row.append(el('b', 'net-guide', chatText('chat.system','System') + ': '), text);
  push(row);
}
export function line(text) {
  // Only guide notifications use this path. Player chat never gets guide styling.
  const guide = text.startsWith('Lucas · ');
  if (log.lastElementChild?.dataset.notice === text) return showHistory();
  const row = el('div', 'net-line');
  row.dataset.notice = text;
  if (guide) row.append(el('b', 'net-guide', 'Lucas: '), markedText(text.slice('Lucas · '.length)));
  else row.append(markedText(text));
  push(row);
}
function moderation(author) {
  const actions = el('span', 'net-moderate');
  const handle = report => {
    if (!net.link.send({ t: 'globalMute', author, report })) return;
    actions.replaceChildren();
  };
  for (const report of [false, true]) {
    const b = button(report ? 'Report' : 'Mute', '', () => handle(report));
    b.addEventListener('pointerdown', e => e.preventDefault());
    actions.append(b);
  }
  return actions;
}
export function remoteChat(author, name, text) {
  push(el('div', '', null, [speaker(name), document.createTextNode(text), moderation(author)]));
}
export function direct(m, text) {
  const sent = m.p === net.you, input = talk.firstChild;
  // Restore the addressed draft only when its body matches the moderated echo.
  const draft = sent && pending?.addressed ? pending.text.trim() : '';
  const recipient = draft && mention(draft.replace(/\s+/g, ' '));
  const original = recipient?.name?.toLowerCase() === m.n?.toLowerCase() &&
    recipient?.body === text ? draft : '';
  if (sent) clearPending();
  const row = el('div', 'net-private', null, [
    speaker(sent ? myHandle() : m.n), original ? markedText(original) : document.createTextNode(text),
    sent && !original ? el('i', 'net-where', ' · Private to ', [el('span', 'net-mention', '@' + m.n)]) : el('i', 'net-where', ' · Private'),
  ]);
  const acts = m.author ? moderation(m.author) : el('span', 'net-moderate');
  const add = (label, fn) => {
    const b = button(label, '', () => { fn(b); input.focus({ preventScroll: true }); });
    b.addEventListener('pointerdown', e => e.preventDefault()); acts.prepend(b);
  };
  add('Reply', () => {
    if (heldDraft !== null) return line('Close Ask Lucas to reply to a player.');
    if (input.value.trim()) return line('Finish your current draft first.');
    input.value = '@' + m.n + ' '; aim();
  });
  // Only the two participants receive this echo. Cross-room senders have no local avatar.
  if (!m.author) showSpeech(m.p, text);
  row.append(acts);
  push(row);
}
export function chat(slot, text, where) {
  if (slot === net.you && where !== 'phrase') clearPending();
  const f = heroes.get(slot), who = slot === net.you ? myHandle() : f ? f.name : 'Somebody', b = speaker(who);
  push(el('div', '', null, [b, document.createTextNode(text), where === 'friends' ? el('i', 'net-where', ' · Invite group') : null].filter(Boolean)));
  showSpeech(slot, text);
}
function showSpeech(slot, text) {
  bubble(slot, el('div', 'ntag-bark on', text), Math.min(9, 3 + text.length / 18));
}
export function emoted(slot, id) { if (PIC[id]) bubble(slot, pic(id), 2.6); }
export function pinned(slot) { const f = heroes.get(slot); line((slot === net.you ? 'You point' : (f ? f.name : 'A friend') + ' points') + ' at a place.'); }
/** Take down what a muted player last said. */
export function hush(slot) { const t = tagOf.get(slot); if (t) { t.over.replaceChildren(); t.overT = 0; } }
let ownT = 0;
const own = el('div', 'net-tag');
function bubble(slot, node, time) {
  if (slot === net.you) {
    // Keep centering on a wrapper so the speech animation can transform its child.
    own.replaceChildren(el('div', '', null, [node]));
    ownT = time;
    return;
  }
  const f = heroes.get(slot);
  if (!f) return;
  const tag = tagFor(f);
  tag.over.replaceChildren(node);
  tag.overT = time;
}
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
const updateArrival = arrivalChat(G, text => {
  const row=el('div','net-line');
  row.append(el('b','net-guide','Lucas: '),text);
  push(row);
});
let welcomed = false;
export function update(dt) {
  crew?.update();
  if (composing && agentHintSend) updateAgentHint(agentHintSend);
  if (G.mode === 'title') welcomed = false;
  if (!welcomed && G.mode === 'play' && !G.sys.enteringWorld && !G.uiHold &&
      !talk.hidden && !document.hidden && !G.sys.real?.capturePreview) {
    welcomed = true;
    line('Lucas · ' + chatText('chat.worldWelcome', 'Welcome to the world! If you find any inaccuracies, @lucas <with the issue>.'));
  }
  updateArrival();
  if (G.mode === 'play' && !talk.hidden && !G.sys.enteringWorld && !G.uiHold &&
      !document.hidden && !G.sys.real?.capturePreview) flushQuestChat(systemLine);
  const busy = G.mode === 'menu';
  log.style.display = busy ? 'none' : '';
  hud.style.display = busy || G.mode === 'dialogue' ? 'none' : '';
  tags.style.display = busy ? 'none' : '';
  // Nearby NPC conversations also work in solo play.
  if (ownT > 0) {
    if (!own.parentNode) tags.append(own);
    const p = G.player.pos;
    v.x = p.x; v.y = p.y + (G.player.ride?.h || 0) + Math.max(2.25, G.player.shape?.h || 0); v.z = p.z;
    put(own, v, 1);
    if ((ownT -= dt) <= 0) own.remove();
  }
  if (!net.live) return;
  if (copied > 0 && (copied -= dt) <= 0) refresh();
  const talking = G.mode === 'dialogue';                                   // the log makes room for whoever is speaking
  if (talking !== wasTalk) { wasTalk = talking; root.classList.toggle('talking', talking); placeT = 0; }
  if (sureT > 0 && (sureT -= dt) <= 0) { sure = -1; refresh(); }
  if ((placeT -= dt) <= 0) {
    placeT = 1;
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
  // pointers in the world
  for (const p of net.pins) {
    let e = pinEls.get(p.slot);
    if (!e) { e = el('div', 'net-tag', null, [el('div', '', null, [el('span'), el('span', 'net-dot')])]); tags.append(e); pinEls.set(p.slot, e); }
    e.firstChild.firstChild.textContent = distanceKm(Math.hypot(p.x - G.player.pos.x, p.z - G.player.pos.z)/1000);
    e.firstChild.lastChild.style.background = heroes.colorOf(p.slot);
    v.x = p.x; v.y = (p.y ?? Math.max(heightAt(p.x, p.z), 0)) + 2.2; v.z = p.z; put(e, v, 1);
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
    const d = one(f.pos.x, f.pos.z, heroes.playerMapColor, f.name, false);
    if (G.sys.travel) { d.className += ' go'; d.dataset.act = 'mark'; d.dataset.arg = 'friend:' + f.slot; d.title = f.name + ' · click to go to them'; d.style.pointerEvents = 'auto'; d.style.cursor = 'pointer'; }   // one-click travel (src/mechanics/move/teleport.js)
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
