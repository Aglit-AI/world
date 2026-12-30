// =============================================================================
// World  creator/ask.js
// The Creator's panel, opened by asking Lucas or by the "The Creator" button on the
// own-world bar. Three pages: Now (the plain state of the assistant link), Changes
// (what an assistant changed since the game started, with Undo), Wardrobe.
// Every sentence here is true for the state it is shown in; nothing pretends to be
// an assistant's reply (CONTRACT.md).
// =============================================================================
import { t } from '../../i18n.js';
import { G, on } from '../../core.js';
import { dress, el, button, shield } from './look.js';
import { linkState, madeChanges, talker } from './lucas.js';

const CSS = `
#own-ask{right:0;top:0;bottom:0;width:min(380px,100vw);display:flex;flex-direction:column;padding:max(8px,env(safe-area-inset-top)) 0 0;z-index:44}
#own-ask .head{display:flex;align-items:center;gap:8px;padding:0 8px 2px 18px}#own-ask h2{font:700 24px/1.2 var(--f-display,Philosopher),serif;margin:0;flex:1;color:#fff8ea}
#own-ask .tabs{display:flex;padding:0 8px;border-bottom:1px solid rgba(255,226,160,.22)}#own-ask .tabs button{flex:1;padding:0 4px;text-align:center;font-weight:700;opacity:.7;border-bottom:2px solid transparent}#own-ask .tabs button.on{opacity:1;border-bottom-color:#ffc83a}
#own-ask .body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:14px 18px 18px;touch-action:pan-y}
#own-ask h3{font:700 19px/1.25 var(--f-display,Philosopher),serif;color:#ffe2a0;margin:4px 0 10px}#own-ask p{margin:0 0 12px;line-height:1.42;opacity:.92}
#own-ask .state{display:flex;align-items:center;gap:10px;margin:0 0 14px;font-weight:700;font-size:14px;letter-spacing:.04em;text-transform:uppercase;opacity:.85}#own-ask .state i{width:10px;height:10px;background:#3a3554;box-shadow:none}#own-ask .state.on i{background:#86c9ff;box-shadow:0 0 8px #86c9ff}#own-ask .state.busy i{background:#eef8ff;box-shadow:0 0 12px #bfe4ff}
#own-ask ol{list-style:none;margin:0;padding:0}#own-ask li{display:flex;align-items:center;gap:8px;min-height:40px;border-bottom:1px solid rgba(255,226,160,.14)}#own-ask li span{flex:1}#own-ask li.gone span{text-decoration:line-through;opacity:.55}
#own-ask .act{border-top:1px solid rgba(255,226,160,.22);display:flex;padding:0 8px max(4px,env(safe-area-inset-bottom))}
@media (max-width:760px){#own-ask{top:auto;left:0;width:100%;height:min(60vh,520px);border-left:0;border-top:1px solid rgba(255,226,160,.35)}}`;

let own = null, box = null, body = null, tabs = {}, page = 'now', styled = false;

export function init(api) {
  own = api.own;
  on('talk:availability', () => {
    if (box && !box.hidden && page === 'now') show('now');
  });
  own.provide('panel', (tab) => { open(tab); return true; });
  window.addEventListener('keydown', (e) => { if (box && !box.hidden && e.key === 'Escape') { e.stopPropagation(); close(); } }, true);
}

function make() {
  dress(); if (!styled) { styled = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
  box = el('div', 'ow ow-panel'); box.id = 'own-ask'; box.hidden = true; shield(box);
  const head = el('div', 'head'); head.append(el('h2', '', 'Lucas'), button('Close', close, { ic: 'back', title: 'Close (Esc)' }));
  const row = el('div', 'tabs'); for (const [k, label] of [['now', 'Now'], ['changes', 'Changes'], ['wardrobe', 'Wardrobe']]) { tabs[k] = button(label, () => show(k)); row.append(tabs[k]); }
  body = el('div', 'body'); box.append(head, row, body); document.body.appendChild(box);
}

function open(tab) {
  if (G.mode !== 'play') return false; if (!box) make();
  box.hidden = false; G.uiHold = true; document.body.classList.add('bringing'); show(tab || page); return true;
}
function close() { if (!box || box.hidden) return; box.hidden = true; G.uiHold = false; document.body.classList.remove('bringing'); }

function show(k) {
  page = tabs[k] ? k : 'now'; for (const n in tabs) tabs[n].classList.toggle('on', n === page);
  body.textContent = ''; const old = box.querySelector('.act'); if (old) old.remove(); const s = linkState();
  if (page === 'now') now(s); else if (page === 'changes') list(s); else wardrobe(s);
}

function state(s) {
  const d = el('div', 'state' + (s.busy ? ' busy' : s.connected ? ' on' : ''));
  d.append(el('i'), el('span', '', s.busy ? 'Working' : s.connected ? 'Connected' : 'Not connected')); return d;
}

function now(s) {
  body.append(state(s));
  if (G.sys.talk?.available?.() && talker()) body.append(button(t('talk.to', 'Talk to {name}', { name: 'Lucas' }), () => { close(); G.sys.talk.meet(talker()); }, { cls: 'say' }));
  if (s.busy) {
    body.append(el('h3', '', 'His hands are busy.'), el('p', '', (s.name || 'Your assistant') + ' is making a change in your world right now. When it is done it will be listed under Changes, and you can undo it there.'));
  } else if (s.connected) {
    body.append(el('h3', '', 'Lucas is listening.'), el('p', '', (s.name || 'An assistant') + ' is connected. Ask it for something in its own app, and the work appears here. Lucas does not answer for it in this window.'), el('p', '', 'Everything it changes can be undone from Changes.'));
  } else {
    body.append(el('h3', '', 'The clay is resting.'),
      el('p', '', 'Lucas is how an AI assistant can work in your world. You ask your assistant, in its own app, and the work appears here.'),
      el('p', '', s.open ? 'A connection is open, but no assistant has joined it yet, so nobody is guiding these hands.' : 'Nothing is connected now, so nobody is guiding these hands. He waits, and the light beside him stays dark.'));
    if (s.connect) { const act = el('div', 'act'); act.append(button('Connect an assistant', () => { close(); s.connect(); }, { ic: 'creator' })); body.after(act); }
    else if (!s.ready) body.append(el('p', '', 'Connecting an assistant is not part of this version yet.'));
  }
}

function list(s) {
  const done = madeChanges();
  if (!done.length) { body.append(el('h3', '', 'Nothing changed yet.'), el('p', '', s.connected ? 'Your assistant has not changed anything this session.' : 'No assistant has changed anything this session.')); return; }
  body.append(el('h3', '', done.length === 1 ? 'One change' : done.length + ' changes'));
  const ol = el('ol'); for (const c of done) { const li = el('li', c.undone ? 'gone' : ''); li.append(el('span', '', c.label)); ol.append(li); } body.append(ol);
  if (own.canUndo && own.canUndo()) { const act = el('div', 'act'); act.append(button('Undo the last change', () => { own.undo(); show('changes'); }, { ic: 'back' })); body.after(act); }
}

function wardrobe(s) {
  body.append(el('h3', '', 'No outfits yet.'), el('p', '', 'Outfits an assistant makes for your heroes will be kept here, to wear or put away.'), el('p', '', s.connected ? 'Ask your assistant for one in its own app.' : 'None can be made until an assistant is connected.'));
}
