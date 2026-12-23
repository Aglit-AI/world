// =============================================================================
// Aglit World — visit/index.js
// Guests at home (HOME.md, Guests): the Invite button at your house and in the list of players, the window with nearby players,
// names, your code and the townsfolk, the invitation others accept, and standing together in one house. The server passes on who may
// come in and checks every house record (server/visits.mjs). An extra: if this file fails to load, home is as before.
// =============================================================================
import { G, HOME_LOT, on, emit } from '../core.js';
import { atHome, goHome, whyNot } from '../home/travel.js';
import { TOWNSFOLK, MOST, asked, ask as askFolk } from '../home/townsfolk.js';
import { PLAYER_STATES, NET } from '../net/protocol.js';
import * as heroes from '../net/heroes.js';
import { topButton, hintOnce, hintOpen } from '../build/ui.js';

const PART = 7000, ICON = '<path d="M3 11 11 4l8 7v9H3z"/><path d="M8 20v-5h5v5"/><path d="M20 3v6M17 6h6"/>';
const net = () => { const n = G.sys.net; return n && n.live ? n : null; }, toast = (text, kind = 'info') => emit('toast', { text, kind });
let button = null, sheet = null, seat = '', code = '', max = NET.MAX_PLAYERS - 1, at = null, here = [], dirty = 0, sendT = 0, asks = [], card = null, said = '', wait = null, hintT = 0, listT = 0, find = '';
// at: whose house we visit { p, n } or null · here: seats of the guests in the house we are in · asks: open invitations to us · wait: a code to use once the other world is joined

const el = (tag, cls, text, kids) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; if (kids) n.append(...kids.filter(Boolean)); return n; };
const btn = (text, fn, cls = '', title = '') => { const b = el('button', cls, text); b.type = 'button'; if (title) b.title = title; b.addEventListener('click', () => { b.blur(); fn(); }); return b; };
const CSS = `
#visit-sheet,#visit-ask{position:fixed;z-index:60;background:rgba(24,19,44,.97);color:#fff8ea;font:500 16px/1.35 var(--f-body,'Alegreya Sans'),system-ui,sans-serif;border-radius:4px;border-top:2px solid #ffc83a;box-shadow:0 8px 32px rgba(10,6,24,.5)}
#visit-sheet{left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,calc(100vw - 20px));max-height:calc(100vh - 40px);overflow:auto;overscroll-behavior:contain;padding:18px 20px;box-sizing:border-box}
#visit-sheet[hidden],#visit-ask[hidden]{display:none}#visit-sheet h2{font:700 24px/1.1 var(--f-display,serif);margin:0 40px 12px 0;color:#ffe9ae}#visit-sheet h3{font-weight:700;font-size:17px;margin:18px 0 6px;color:#ffe9ae}#visit-sheet p{margin:4px 0 8px;color:#d8cfee}
#visit-sheet button,#visit-ask button{font:inherit;font-weight:700;min-height:44px;padding:6px 14px;border:0;border-radius:3px;background:rgba(255,226,160,.14);color:#fff8ea;cursor:pointer}#visit-sheet button.main,#visit-ask button.main{background:#ffc83a;color:#241f3d}#visit-sheet button:disabled{opacity:.45;cursor:default}
#visit-sheet .x{position:absolute;right:12px;top:12px;min-width:44px}#visit-sheet .vst-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}#visit-sheet .vst-row>.vst-who{flex:1 1 170px;min-width:0}#visit-sheet .vst-who b{display:block}#visit-sheet .vst-who small{color:#c9bfe0;font-size:14px}
#visit-sheet input{font:inherit;min-height:44px;box-sizing:border-box;padding:6px 10px;border:0;border-radius:3px;background:rgba(255,255,255,.1);color:#fff8ea;flex:1 1 150px;min-width:0}#visit-sheet .vst-code{font:700 26px/1 ui-monospace,monospace;letter-spacing:.12em;color:#ffc83a;user-select:all}
#visit-sheet .vst-said{min-height:1.35em;color:#ffd98a;margin:10px 0 0}#visit-ask{right:16px;top:50%;transform:translateY(-50%);width:min(320px,calc(100vw - 32px));padding:14px 16px;box-sizing:border-box}#visit-ask b{display:block;font-size:18px;margin:0 0 4px;color:#ffe9ae}#visit-ask p{margin:0 0 12px}#visit-ask div{display:flex;gap:8px}#visit-ask .main{flex:1}`;

// ---------- my own house, open for guests ----------
/** Send the house as it is saved, in pieces. */
function upload() {
  const n = net(), raw = G.world.home; if (!n || !raw) return false; dirty = 0; const text = JSON.stringify(raw), parts = Math.max(1, Math.ceil(text.length / PART));
  for (let i = 0; i < parts; i++) n.visit({ a: 'home', i, n: parts, d: text.slice(i * PART, (i + 1) * PART) }); return true;
}
/** Invite: { p: seat }, { name } or { near: 1 }. */
export function ask(who) {
  const n = net(); if (!n) { toast('Join the shared world first. The button with the number of players opens it.', 'warn'); return false; }
  if (!code && !upload()) { toast('Your house could not be opened this time.', 'warn'); return false; } n.visit({ a: 'ask', ...who }); return true;
}
function useCode(text) {
  const c = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), n = net(); if (!n) return tell('Join the shared world first.'); if (c.length !== NET.CODE_LEN) return tell('A code has ' + NET.CODE_LEN + ' letters. Please check it.');
  const no = whyNot(); if (no) return tell(no); n.visit({ a: 'code', c }); return tell('Knocking…');
}

// ---------- in somebody's house ----------
function goIn(m) {
  const home = G.sys.home; if (at && at.p === m.p) { home.show(m.s, { readOnly: true, name: m.n }); return; }        // the owner changed something
  const no = whyNot(), own = G.sys.homemade; if (no || !own || !own.enter) { net().visit({ a: 'out' }); toast(no || 'Your way home is not open this time.', 'warn'); return; }
  close(); if (at) home.show(null); const r = own.enter(); if (!r || !r.ok) { net().visit({ a: 'out' }); return; }
  if (!home.show(m.s, { readOnly: true, name: m.n })) { net().visit({ a: 'out' }); own.leave(); toast('Their house comes from a newer version of the game.', 'warn'); return; }
  at = { p: m.p, n: m.n }; home.keepHeroFree(); toast('Welcome to the home of ' + m.n + '.', 'quest');
}
/** The visit is over: their house goes, the hero stands where they came from. */
function goOut(tellServer, text) {
  if (!at) return; at = null; here = []; const n = net(); if (tellServer && n) n.visit({ a: 'out' }); if (atHome()) goHome(); if (atHome() && G.sys.homemade) G.sys.homemade.leave(); G.sys.home.show(null); if (text) toast(text);
}

const nameOf = (p) => { const n = net(); return n ? n.nameOf(p) : 'A friend'; };
const HEAR = {
  open(m) { code = String(m.c || '').slice(0, 12); max = m.max | 0; paint(); },
  ask(m) { const f = heroes.get(m.p); if (!f || f.hidden || (net() && net().muted(m.p))) return; asks = asks.filter((q) => q.p !== m.p); asks.push({ p: m.p, n: String(m.n || 'A friend').slice(0, NET.NAME_MAX * 2 + 13), t: Math.min(60, (m.ms || 60000) / 1000) }); showAsk(); },
  sent(m) { const l = Array.isArray(m.l) ? m.l : []; tell('Invited ' + l.map(nameOf).join(', ') + '. They can accept for one minute.'); },
  yes(m) { toast(nameOf(m.p) + ' is at your house.', 'quest'); },
  nope(m) { toast(nameOf(m.p) + ' cannot come right now.'); },
  home: goIn, end(m) { goOut(false, String(m.m || 'The visit is over.').slice(0, 120)); },
  who(m) { if (at ? m.p === at.p : net() && m.p === net().you) here = Array.isArray(m.l) ? m.l : []; paint(); },
  no(m) { tell(String(m.m || '').slice(0, 140)); },
  go(m) { wait = { c: String(m.c), t: 20 }; const n = net(); if (!n) return; toast('Their house is in another world. Going there…'); const name = n.name; n.leave(); n.join(String(m.room), name, '', String(m.with)); },
};
/** An answer: in the window when it is open, otherwise as a short message. */
function tell(text) { if (sheet && !sheet.hidden) { said = text; paint(); } else if (text) toast(text); }

// ---------- the invitation ----------
function showAsk() {
  const q = asks[0]; if (!q) { if (card) card.hidden = true; return; } if (!card) { card = el('div'); card.id = 'visit-ask'; card.setAttribute('role', 'alertdialog'); card.setAttribute('aria-live', 'assertive'); document.body.append(card); for (const n of ['pointerdown', 'mousedown', 'touchstart', 'click']) card.addEventListener(n, (e) => e.stopPropagation()); }
  card.hidden = false; card.replaceChildren(el('b', '', q.n + ' invites you home'), el('p', '', 'You arrive at their house. The button at the top brings you back here.'), el('div', '', '', [btn('Accept (Enter)', accept, 'main'), btn('Not now', refuse)]));
}
function accept() { const q = asks.shift(), n = net(); showAsk(); if (!q || !n) return; const no = whyNot(); if (no) { toast(no, 'warn'); asks.unshift(q); showAsk(); return; } n.visit({ a: 'yes', p: q.p }); }
function refuse() { const q = asks.shift(), n = net(); showAsk(); if (q && n) n.visit({ a: 'nope', p: q.p }); }
function onKey(e) {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target && e.target.tagName)) return;
  if (sheet && !sheet.hidden && e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
  if (asks.length && G.mode === 'play' && !G.uiHold && !e.repeat && (e.code === 'Enter' || e.code === 'NumpadEnter')) { e.preventDefault(); e.stopImmediatePropagation(); accept(); }
}

// ---------- the window ----------
export function open() {
  if (G.mode !== 'play') return false; if (at) { toast('You are a guest here. Invite people from your own house.'); return false; }
  if (!sheet) { sheet = el('section'); sheet.id = 'visit-sheet'; sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Invite guests'); document.body.append(sheet); for (const n of ['pointerdown', 'mousedown', 'touchstart', 'click', 'wheel', 'keydown']) sheet.addEventListener(n, (e) => { if (n === 'keydown' && e.code === 'Escape') close(); e.stopPropagation(); }); }
  sheet.hidden = false; said = ''; G.uiHold = true; if (G.sys.input) G.sys.input.exitPointerLock(); if (net()) upload(); paint(); return true;
}
export function close() { if (!sheet || sheet.hidden) return; sheet.hidden = true; G.uiHold = false; }
function paint() {
  if (!sheet || sheet.hidden) return; const n = net(), typing = document.activeElement && sheet.contains(document.activeElement) && document.activeElement.tagName === 'INPUT' ? document.activeElement.name : '', keep = {}; for (const i of sheet.querySelectorAll('input')) keep[i.name] = i.value;
  const kids = [btn('✕', close, 'x', 'Close'), el('h2', '', 'Invite guests')], y = sheet.scrollTop, input = (name, label, enter) => { const i = el('input'); i.name = name; i.type = 'text'; i.autocomplete = 'off'; i.spellcheck = false; i.placeholder = label; i.setAttribute('aria-label', label); i.value = keep[name] || ''; i.addEventListener('keydown', (e) => { if (e.key === 'Enter') enter(i.value); }); return i; };
  const line = (name, sub, acts) => el('div', 'vst-row', '', [el('div', 'vst-who', '', [el('b', '', name), el('small', '', sub)]), ...acts]);
  if (n) {
    const all = [...heroes.all()].filter((f) => !f.hidden), inHouse = new Set(here), free = here.length < max; find = keep.name || '';
    kids.push(el('p', '', 'Up to ' + max + ' players at once can be in your house. Now: ' + here.length + '.'), el('h3', '', 'Players in this world'));
    if (!all.length) kids.push(el('p', '', 'Nobody else is here yet. Send a friend your code.'));
    for (const f of all) kids.push(line(f.name, inHouse.has(f.slot) ? 'at your house' : f.flags & 32 ? 'at home' : f.seen || f.far ? Math.round(Math.hypot(f.pos.x - G.player.pos.x, f.pos.z - G.player.pos.z)) + ' m away' : '', [inHouse.has(f.slot) ? btn('Say goodbye', () => n.visit({ a: 'bye', p: f.slot })) : Object.assign(btn('Invite', () => ask({ p: f.slot }), 'main'), { disabled: !free })]));
    if (all.length) kids.push(el('div', 'vst-row', '', [btn('Invite everybody nearby', () => ask({ near: 1 }))]));
    const nm = input('name', 'Invite by name', (v) => ask({ name: v })); kids.push(el('div', 'vst-row', '', [nm, btn('Invite', () => (nm.value.trim() ? ask({ name: nm.value }) : tell('Type the name first.')))]));
    kids.push(el('h3', '', 'Your code'), el('div', 'vst-row', '', [el('span', 'vst-code', code || '…'), btn('Copy', async () => { try { await navigator.clipboard.writeText(code); tell('Copied. Send it to a friend.'); } catch { tell('Your code is ' + code + '.'); } })]), el('p', '', 'Whoever types it under “Visit somebody” comes straight to your house. It works while you play.'));
    const cd = input('code', 'Their code', useCode); kids.push(el('h3', '', 'Visit somebody'), el('div', 'vst-row', '', [cd, btn('Go there', () => useCode(cd.value))]));
  } else kids.push(el('p', '', 'You are playing alone. In the shared world other players can visit you.'), el('div', 'vst-row', '', [btn('Play together', () => { close(); emit('net:open', {}); }, 'main')]));
  const now = asked(); kids.push(el('h3', '', 'People of the island'), el('p', '', 'Up to ' + MOST.visit + ' can visit by day and ' + MOST.live + ' can live here.'));
  const how = (id, w) => () => { const no = askFolk(id, w); said = no || (w === 'live' ? 'They are packing. They come through your gate in a moment.' : w ? 'They are on their way.' : 'They go home.'); paint(); };
  for (const p of TOWNSFOLK) kids.push(line(p.name, p.does + (now[p.id] === 'live' ? ' · lives here' : now[p.id] ? ' · visiting' : ''), now[p.id] ? [now[p.id] === 'visit' ? btn('Move in', how(p.id, 'live')) : null, btn('Say goodbye', how(p.id, null))].filter(Boolean) : [btn('Visit', how(p.id, 'visit')), btn('Move in', how(p.id, 'live'))]));
  const s = el('p', 'vst-said', said); s.setAttribute('role', 'status'); kids.splice(2, 0, s); sheet.replaceChildren(...kids); sheet.scrollTop = y; if (typing) { const i = sheet.querySelector('input[name=' + typing + ']'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
}

// ---------- life cycle ----------
export function init() {
  document.head.append(el('style', '', CSS)); button = topButton({ id: 'invite-home', label: 'Invite', title: 'Invite guests to your home', icon: ICON, click: () => (at ? goOut(true, 'You are back.') : open()) });
  on('net:visit', (m) => { if (typeof m.a === 'string' && Object.hasOwn(HEAR, m.a)) HEAR[m.a](m); }); on('home:changed', () => { if (code && !at) dirty = 1.5; });
  on('mode:changed', () => { if (G.mode !== 'play') close(); if (G.mode === 'title') { at = null; asks = []; showAsk(); } }); window.addEventListener('keydown', onKey, true);
}
export function update(dt) {
  const n = net(), key = n ? n.room + ':' + n.you + ':' + n.ticket : ''; if (key !== seat) { seat = key; code = ''; here = []; asks = []; showAsk(); if (at) goOut(false, 'The connection broke, so the visit is over.'); paint(); if (n && sheet && !sheet.hidden) upload(); }
  if (wait) { wait.t -= dt; if (n && n.status === 'on') { n.visit({ a: 'code', c: wait.c }); wait = null; } else if (wait.t <= 0) { wait = null; toast('Their world could not be reached.', 'warn'); } }
  const home = atHome(), play = G.mode === 'play' && !G.uiHold && !(G.sys.home && G.sys.home.tending); if (at && !home && G.mode !== 'dead') goOut(true, '');
  if (dirty > 0 && (dirty -= dt) <= 0) upload();
  if (asks.length) { for (const q of asks) q.t -= dt; const l = asks.length; asks = asks.filter((q) => q.t > 0); if (l !== asks.length) showAsk(); if (card) card.style.visibility = G.mode === 'play' ? '' : 'hidden'; }
  // where I stand, for the others in the house
  if (n && home && here.length && (sendT += dt) >= 1 / NET.TICK_HZ) { sendT = 0; const p = G.player, r = (v) => Math.round(v * 100) / 100; n.visit({ a: 'at', x: r(p.pos.x), y: r(p.pos.y), z: r(p.pos.z), w: r(Math.atan2(Math.sin(p.yaw), Math.cos(p.yaw))), v: Math.min(25, r(p.speed || 0)), s: Math.max(0, PLAYER_STATES.indexOf(p.state)), f: p.sprinting ? 1 : p.grounded ? 2 : 0 }); }
  button.label(at ? 'Leave' : 'Invite'); button.show(home && play); button.el.title = at ? 'Back to where you came from' : 'Invite guests to your home';
  if (sheet && !sheet.hidden && (listT -= dt) <= 0) { listT = 2; if (!(document.activeElement && sheet.contains(document.activeElement))) paint(); }
  if (home && play && !at && !hintOpen()) { hintT += dt; if (hintT > 6) { hintT = -30; hintOnce({ id: 'invite', title: 'Invite guests to your home', text: 'Ask players nearby, by name or with a code. People of the island can visit too, or move in.', yes: ['Invite', open], at: button.el }); } }
}
export const status = () => ({ code, at, here: here.slice(), asks: asks.length, lot: HOME_LOT.x0 });
