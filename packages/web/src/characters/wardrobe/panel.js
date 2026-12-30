import { collectionPicker } from './collections.js';
import { features } from './look.js';
import { brandHeader, worldClose } from '../../ui/worldMenu.js';
// =============================================================================
// World — wardrobe/panel.js
// The wardrobe: pick a hero, write a wish or tap a look, a new cut, a colour or a small thing; it is on the hero at once.
// Opens with 7, from the pause menu, or by talking to Lucas. Trying is free. The first look kept for each hero is free, later
// ones cost LOOK_PRICE Starseeds; owned looks and own colours are free to wear again. Every wish ends in a change that is
// named, or in a question. A look that was not kept is asked about once on closing, and waits here if a fight closes the panel.
// G.sys.wardrobe = { open, close, lookOf, setReader, isOpen }.
// =============================================================================
import { G, on, emit, spend, activeHeroId } from '../../core.js';
import { HEROES, HERO_IDS } from '../../worlds/dwamptopia/content/data.js';
import { PALETTE } from '../../buildings/creator/objects.js';
import { dress, el, button, shield } from '../../buildings/creator/look.js';
import { LOOK_PRICE } from './meet.js';
import { EXTRAS, PLACES, SETS, SHAPES, PARTS, PART_NAME, TINT, fieldsOf, cleanLook, lookKey, coloursOf } from './look.js';
import { lookOf, looksOf, owns, keepLook, tryOn } from './state.js';
import { getSkin } from '../vrmhero.js';
import { nameOf } from './name.js';
import { readWish, SAY } from './words.js';
import * as sketch from './sketch.js';

const PLACE = { hat: 'Hat', face: 'Face', back: 'Back', hip: 'Belt' };
const CSS = `
#wardrobe{right:0;top:0;bottom:0;width:min(392px,100vw);display:flex;flex-direction:column;padding:max(8px,env(safe-area-inset-top)) 0 0;z-index:44}
#wardrobe .head{display:flex;align-items:center;gap:8px;padding:0 4px 2px 16px}#wardrobe h2{font:700 22px/1.2 var(--f-display),serif;margin:0;flex:1}
#wardrobe .who{display:flex;padding:0 12px;border-bottom:1px solid rgba(255,226,160,.22)}#wardrobe .who button{flex:1;padding:0 2px;text-align:center;font-weight:700;opacity:.7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#wardrobe .who button[aria-pressed=true]{opacity:1;box-shadow:inset 0 -3px #ffc83a}
#wardrobe .wish{margin:0 16px;display:flex;border-bottom:1px solid rgba(255,226,160,.5)}#wardrobe input{flex:1;min-width:0;height:44px;background:none;border:0;outline:0;color:#fff8ea;font:500 17px var(--f-body)}#wardrobe input::placeholder{color:rgba(255,248,234,.62)}
#wardrobe .say{margin:6px 16px 0;font-size:15px;color:#ffe2a0}#wardrobe .say:empty{display:none}#wardrobe .ask{margin:4px 12px 0;display:flex;flex-wrap:wrap;align-items:center;gap:2px}#wardrobe .ask span{width:100%;padding:0 4px;color:#ffe2a0}#wardrobe .ask button span{width:auto;color:inherit}
#wardrobe .body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:2px 12px 10px;scrollbar-width:thin;scrollbar-color:rgba(255,226,160,.4) transparent;touch-action:pan-y}
#wardrobe h3{font:700 15px/1.2 var(--f-display),serif;color:#ffe2a0;margin:14px 4px 5px}
#wardrobe .collection{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:6px 4px}#wardrobe .collection select{max-width:60%;min-height:36px;border-radius:8px}
#wardrobe .sets{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:0 4px}#wardrobe .sets button{display:flex;flex-direction:column;justify-content:flex-end;padding:0;min-height:58px;border:1px solid rgba(255,248,234,.22);font-size:15px}
#wardrobe .sets i{display:flex;height:22px;width:100%}#wardrobe .sets i b{flex:1}#wardrobe .sets span{padding:6px 8px;line-height:1.1}
#wardrobe .sw{display:grid;grid-template-columns:repeat(11,1fr);gap:4px;padding:2px 4px}#wardrobe .sw button{min-height:0;height:auto;aspect-ratio:1;padding:0;border:1px solid rgba(255,248,234,.25)}
#wardrobe button[aria-pressed=true]{outline:2px solid #ffe2a0;outline-offset:1px}#wardrobe .who button[aria-pressed=true]{outline:0}
#wardrobe .sw .own{background:none;position:relative}#wardrobe .sw .own::after{content:'';position:absolute;inset:46% 8%;background:#fff8ea;transform:rotate(-45deg)}
#wardrobe .bits{display:flex;flex-wrap:wrap;gap:4px 6px;padding:2px 4px}#wardrobe .bits button{padding:0 10px;min-height:40px;border:1px solid rgba(255,226,160,.22);font-size:15px}
#wardrobe .foot{border-top:1px solid rgba(255,226,160,.22);padding:8px 12px max(10px,env(safe-area-inset-bottom))}#wardrobe .price{padding:9px 16px 2px;font-size:15px}#wardrobe .say.busy::after{content:'';display:inline-block;width:10px;height:10px;margin-left:8px;border:2px solid #ffe2a0;border-right-color:transparent;border-radius:50%;animation:wardspin .8s linear infinite}@keyframes wardspin{to{transform:rotate(1turn)}}
#wardrobe .acts{display:flex;gap:6px}#wardrobe .acts button{flex:1;text-align:center;font-weight:700;border:1px solid rgba(255,226,160,.3)}#wardrobe .acts .keep{flex:1.5;background:#ffc83a;color:#241f3d;border-color:#ffc83a}#wardrobe button:disabled{opacity:.45;cursor:default}
#wardrobe .new{margin:8px 16px 0}#wardrobe .new[hidden]{display:none}#wardrobe .new>button{width:100%;text-align:center;font-weight:700;border:1px solid rgba(255,226,160,.45)}#wardrobe .page{display:flex;gap:12px;align-items:center}#wardrobe .page[hidden]{display:none}#wardrobe .page canvas{width:132px;height:176px;flex:none;transform:rotate(-1.5deg)}#wardrobe .page p{margin:0 0 6px;font-size:15px;line-height:1.35}
@media (max-height:480px),(max-width:760px){#wardrobe .page canvas{width:90px;height:120px}}
#wardrobe-view{position:fixed;inset:0;z-index:43;cursor:grab;touch-action:none}#wardrobe-view:active{cursor:grabbing}#wardrobe-view[hidden]{display:none}
body.dressing .L-hud,body.dressing #lesson{visibility:hidden}
@media (max-width:760px){#wardrobe{top:auto;left:0;width:100%;height:min(56vh,520px);border-left:0;border-top:1px solid rgba(255,226,160,.35)}#wardrobe .sw button{min-height:28px}}
@media (max-height:480px){#wardrobe{height:100%;top:0;left:auto;width:min(392px,60vw)}}`;

let root = null, view = null, hero = null, draft = {}, reader = null, parts = {}, cam = null, closing = false, wishNo = 0, near = null, frameId = 0;
const waiting = {}, THINK = 8000;                            // hero -> a look tried and not kept; how long a stronger reader may take
const stars = () => (G.inv && G.inv.starseeds) || 0, name = (h) => nameOf(h) || HEROES[h].name;
const mine = () => G.party.members.filter((h) => G.party.heroes[h] && G.party.heroes[h].unlocked);

function build() {
  dress(); const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  view = el('div'); view.id = 'wardrobe-view'; view.hidden = true; let at = null;
  view.addEventListener('pointerdown', (e) => { at = [e.clientX, e.clientY]; view.setPointerCapture(e.pointerId); e.preventDefault(); });
  view.addEventListener('pointermove', (e) => { if (!at) return; G.cam.yaw -= (e.clientX - at[0]) * 0.009; G.cam.pitch = Math.max(-0.1, Math.min(0.7, G.cam.pitch + (e.clientY - at[1]) * 0.004)); at = [e.clientX, e.clientY]; });
  for (const n of ['pointerup', 'pointercancel']) view.addEventListener(n, () => { at = null; });
  view.addEventListener('wheel', (e) => { near = e.deltaY < 0 ? 'head' : null; }, { passive: true }); shield(view);
  root = shield(el('div', 'ow ow-panel')); root.id = 'wardrobe'; root.hidden = true; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Wardrobe');
  for (const n of ['keydown', 'keyup', 'keypress']) root.addEventListener(n, (e) => { e.stopPropagation(); if (n === 'keydown' && (e.key === 'Escape' || (e.code === 'Digit7' && e.target.tagName !== 'INPUT'))) { e.preventDefault(); leave(); } });
  const head = el('div', 'head'), done = button('Close', () => leave());
  brandHeader(head);
  done.innerHTML = worldClose;
  done.setAttribute('aria-label', 'Close wardrobe');
  head.append(el('h2', '', 'Wardrobe'), done);
  parts.who = el('div', 'who');
  const wish = el('div', 'wish'); parts.input = el('input'); parts.input.type = 'text'; parts.input.maxLength = 140; parts.input.placeholder = 'Long red coat, twin tails, glasses…'; parts.input.setAttribute('aria-label', 'Describe a look');
  parts.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') ask(parts.input.value); }); wish.append(parts.input, button('Show', () => ask(parts.input.value)));
  parts.price = el('div', 'price'); parts.say = el('div', 'say'); parts.say.setAttribute('role', 'status'); parts.ask = el('div', 'ask'); parts.ask.hidden = true; parts.body = el('div', 'body');
  const foot = el('div', 'foot'), acts = el('div', 'acts'); parts.undo = button('Undo', undo); parts.keep = button('Keep', keep, { cls: 'keep' }); acts.append(parts.undo, parts.keep); foot.append(acts);
  parts.new_ = el('div', 'new'); parts.draw = button('Let Lucas draw something new', () => drawNew(parts.input.value)); parts.page = el('div', 'page'); parts.paper = el('canvas'); parts.paper.setAttribute('aria-hidden', 'true'); const told = el('div'); parts.told = el('p'); told.append(parts.told, button('Never mind', () => { sketch.stop(); pages(); say('All right, I put the pencil down.'); })); parts.page.append(parts.paper, told); parts.new_.append(parts.draw, parts.page);
  root.append(head, parts.who, parts.price, wish, parts.new_, parts.say, parts.ask, parts.body, foot); document.body.append(view, root);
}
/** The rows for this hero. */
function fill() {
  parts.who.replaceChildren(...mine().map((h) => { const b = button(name(h), () => pick(h)); b.dataset.h = h; return b; }));
  const out = [], press = []; parts.press = press; parts.fresh = [];
  const card = (label, look, own) => { const b = el('button'); b.type = 'button'; const i = el('i'); const hue = coloursOf(look); for (const f of ['hair', 'main', 'trim', 'scarf', 'legs', 'accent']) if (hue[f]) { const s = el('b'); s.style.background = hue[f]; i.append(s); } b.append(i, el('span', '', label)); b.addEventListener('click', () => { draft = { ...look }; near = null; question(null); say(label + ' is on.'); update(); }); press.push([b, () => lookKey(draft) === lookKey(look)]); return b; };
  const own = looksOf(hero), sets = el('div', 'sets');
  if (own.length) { const y = el('div', 'sets'); own.forEach((l, i) => { const s = SETS.find(([, q]) => lookKey(cleanLook(hero, q)) === lookKey(l)); y.append(card(s ? s[0] : (l.design ? 'By Lucas ' : 'Look ') + (own.length - i), l)); }); out.push(el('h3', '', 'Yours'), y); }
  for (const [label, look] of SETS) { const l = cleanLook(hero, look); if (!own.some((o) => lookKey(o) === lookKey(l))) sets.append(card(label, l)); } if (sets.children.length) out.push(el('h3', '', 'Ready-made'), sets);
  parts.syncCollection=collectionPicker(title=>{
    const row=el('label','collection',title);
    out.push(row);
    return row;
  },(set,label)=>{
    const {hair,cut,eyes,fringe}=draft;
    draft=cleanLook(hero,{...set,...features(draft),hair,cut,eyes,fringe});
    near=null; question(null); say(label); update();
  });
  const swatches = (f, label) => {
    const row = el('div', 'sw'), none = el('button', 'own'); none.type = 'button'; none.title = 'Own colour'; none.setAttribute('aria-label', label + ', own colour'); none.addEventListener('click', () => set({ [f]: null }, f)); press.push([none, () => !draft[f]]); row.append(none);
    for (const c of Object.keys(PALETTE)) { const b = el('button'); b.type = 'button'; b.title = c; b.setAttribute('aria-label', label + ' ' + c); b.style.background = PALETTE[c]; b.addEventListener('click', () => set({ [f]: c }, f)); press.push([b, () => draft[f] === c]); row.append(b); } return row;
  };
  const row = (label, p, list) => { const r = el('div', 'bits'); for (const [id, text] of [[null, PARTS.includes(p) ? 'Own' : 'None'], ...Object.entries(list)]) { const b = button(text, () => set({ [p]: id }, p)); press.push([b, () => (draft[p] || null) === id]); r.append(b); } out.push(el('h3', '', label), r); };
  for (const p of PARTS) row(PART_NAME[p], p, SHAPES[p]);
  parts.fields = fieldsOf(hero, draft).map(([f]) => f).join(); for (const [f, label] of fieldsOf(hero, draft)) out.push(el('h3', '', f === 'hair' ? 'Hair colour' : label + ' colour'), swatches(f, label));
  for (const p of PLACES) row(PLACE[p], p, EXTRAS[p]);
  parts.bits = el('div'); parts.bits.append(el('h3', '', 'Colour of these'), swatches('bits', 'Small things')); out.push(parts.bits); parts.body.replaceChildren(...out);
}
function show() {
  parts.syncCollection?.(draft);
  for (const b of parts.who.children) b.setAttribute('aria-pressed', String(b.dataset.h === hero));
  for (const [b, is] of parts.press) b.setAttribute('aria-pressed', String(is())); parts.bits.hidden = !PLACES.some((p) => draft[p]);
  const c = cost(), own = owns(hero, draft), n = stars(), first = !looksOf(hero).length;
  parts.price.textContent = first ? 'The first look you keep for ' + name(hero) + ' is free.' : changed() && own ? (lookKey(draft) ? 'You own this look: wearing it is free.' : 'Own clothes are always free.')
    : 'Trying is free. Keeping a new look costs ' + LOOK_PRICE + ' Starseeds; you have ' + n + (n < LOOK_PRICE ? ', so ' + (LOOK_PRICE - n) + ' are missing.' : '.');
  parts.keep.firstChild.textContent = !changed() ? 'Wearing it' : c ? 'Keep for ' + c : own ? 'Wear' : 'Keep, free'; parts.keep.disabled = !changed(); parts.undo.disabled = !changed();
}
const changed = () => !!hero && lookKey(draft) !== lookKey(lookOf(hero));
const cost = () => (owns(hero, draft) || !looksOf(hero).length ? 0 : LOOK_PRICE);
function update() {
  draft = cleanLook(hero, draft); if (changed()) waiting[hero] = draft; else delete waiting[hero]; const there = tryOn(hero, draft);
  if (fieldsOf(hero, draft).map(([f]) => f).join() !== parts.fields) { const y = parts.body.scrollTop; fill(); parts.body.scrollTop = y; } show();
  if (!there && changed()) say('The clothes of ' + name(hero) + ' are still loading. The look appears in a moment.');
}
function set(change, focus) { wishNo++; if (draft.design) draft = {}; for (const k of Object.keys(change)) { if (change[k] === null) delete draft[k]; else draft[k] = change[k]; } near = /^(hair|eyes|cut|hat|face)$/.test(focus) ? 'head' : null; question(null); say(''); update(); }
const say = (text, busy = false) => { parts.say.textContent = text; parts.say.classList.toggle('busy', busy); };

/** "hair rose, coat pine, Long cape": what is different between two looks. */
function changes(a, b) {
  const out = [], names = Object.fromEntries(fieldsOf(hero, b)); names.bits = 'small things';
  for (const p of PARTS) if (a[p] !== b[p]) out.push(b[p] ? SHAPES[p][b[p]].toLowerCase() : 'own ' + PART_NAME[p].toLowerCase());
  for (const p of PLACES) if (a[p] !== b[p]) out.push(b[p] ? EXTRAS[p][b[p]].toLowerCase() : 'no ' + EXTRAS[p][a[p]].toLowerCase());
  for (const f of ['hair', 'eyes', 'main', 'legs', 'shoes', 'scarf', 'trim', 'accent', 'bits']) if (a[f] !== b[f] && names[f]) out.push(names[f].toLowerCase() + (b[f] ? ' in ' + b[f] : ' in its own colour'));
  return out;
}
const HEADS = ['hair', 'eyes', 'cut', 'hat', 'face'];
/** Put what was read on the hero. Says what changed; a wish that changes nothing gets a question. */
function wear(from, r) {
  if (from.design) from = {}; const next = cleanLook(hero, { ...from, ...((r && r.look) || {}) }), off = (r && r.off) || [], fixed = off.filter((p) => !next[p]); for (const p of off) delete next[p];
  const list = changes(from, next), keys = Object.keys({ ...from, ...next }).filter((k) => from[k] !== next[k]); draft = next; near = keys.length && keys.every((k) => HEADS.includes(k)) ? 'head' : null; update();
  const lost = Object.keys((r && r.look) || {}).find((f) => TINT_PART[f] && !fieldsOf(hero, next).some(([q]) => q === f));     // a colour for something this hero does not wear
  if (list.length) say('Changed: ' + list.slice(0, 7).join(', ') + (list.length > 7 ? ' and more.' : '.'));
  if (lost) { const p = TINT_PART[lost]; choose(name(hero) + ' has nothing like that yet. Which one?', Object.entries(SHAPES[p]).map(([id, label]) => [label, () => set({ [p]: id, [lost]: r.look[lost] }, p)])); } else if (r && r.ask) question(r.ask);
  else if (!list.length && r && r.heard) { if (fixed.length) say((PART_NAME[fixed[0]] || PLACE[fixed[0]]) + ': nothing added there. What is left belongs to the outfit ' + name(hero) + ' always wears.'); else say(name(hero) + ' already looks like that.'); choose('Change something else?', ideas()); }
  else if (!list.length) { say(''); choose('I did not find a colour or a piece of clothing in that. Which of these comes close?', ideas()); } else question(null);
  return list.length > 0;
}
const TINT_PART = Object.fromEntries(Object.entries(TINT).filter(([p]) => p !== 'sleeve').map(([p, f]) => [f, p]));
/** Three ready-made looks and three pieces that this hero is not wearing. */
function ideas() {
  const sets = SETS.filter(([, l]) => lookKey(cleanLook(hero, l)) !== lookKey(draft)).slice(wishNo % 4, wishNo % 4 + 3).map(([label, l]) => [label, () => { draft = { ...l }; near = null; question(null); update(); say(label + ' is on.'); }]);
  return [...sets, ...[['cut', 'tail'], ['coat', 'long'], ['cape', 'hood']].filter(([p, id]) => draft[p] !== id).map(([p, id]) => [SHAPES[p][id], () => set({ [p]: id }, p)])];
}
// ---- something new, drawn by Lucas ----
const results = {};                                         // hero -> { wish, design } that came while the player was elsewhere
function pages() { const j = sketch.job; parts.new_.hidden = !sketch.live() && !j; parts.page.hidden = !j; parts.draw.hidden = !!j; if (j) parts.told.textContent = (j.state === 'waiting' && j.place > 1 ? 'Lucas has ' + (j.place - 1) + ' other page' + (j.place > 2 ? 's' : '') + ' to finish first.' : 'Lucas is drawing for ' + name(j.hero) + '. This can take a minute.') + ' Walk around if you like: he calls you.'; }
async function drawNew(text) {
  text = String(text || '').trim().slice(0, 140); if (!text) { say('Tell me what you picture first: a job, a place, a weather, a colour.'); parts.input.focus(); return; } closing = false; question(null);
  const no = sketch.ask(hero, text, draft.design || null); say(''); pages(); const why = await no; pages(); if (why) say(why);
}
/** The finished page: on the hero at once, and the player says what happens with it. */
function present(h) {
  const r = results[h]; if (!r) return; delete results[h]; draft = { design: r.design }; near = null; update(); parts.body.scrollTop = 0; const c = cost(), short = c > stars();
  say('This is what I saw. Turn around once!' + (short ? ' Keeping it costs ' + c + ' Starseeds and ' + (c - stars()) + ' are missing; it waits here for you.' : ''));
  choose('', []); choose('Your new look:', [...(short ? [] : [[c ? 'Wear it for ' + c : 'Wear it, free', () => { if (keep()) say(name(hero) + ' wears it now. Everybody can see it.'); }]]), ['Try again', () => { undo(); parts.input.value = r.wish; drawNew(r.wish); }], ['Keep the old one', () => undo()]]);
}
on('wardrobe:drawn', (r) => {
  if (!r.design) { if (isOpen()) { pages(); if (r.why) say(r.why); parts.input.value = parts.input.value || r.wish; } else if (r.why) emit('toast', { text: 'Lucas: ' + r.why, kind: 'info' }); return; }
  results[r.hero] = r; if (isOpen()) { pages(); if (hero === r.hero) present(r.hero); else choose('The page for ' + name(r.hero) + ' is finished.', [['Show it', () => pick(r.hero)]]); } else emit('toast', { text: 'Lucas has finished the look for ' + name(r.hero) + '. Press 7 to see it on.', kind: 'info' });
});

async function ask(text) {
  text = String(text || '').trim().slice(0, 140); if (!text) { say('Write a wish first, like "long green coat", or tap below.'); return; }
  closing = false; const h = hero, no = ++wishNo, from = { ...draft }, r = readWish(text), did = wear(from, r); if (r.whole || !reader) return;
  const before = lookKey(draft), told = parts.say.textContent; let more = null; say((did ? told + ' ' : '') + 'Lucas is reading the rest…', true);
  try { more = await Promise.race([reader(text, { hero: h, look: from }), new Promise((ok) => setTimeout(ok, THINK, null))]); } catch (err) { more = null; }
  if (root.hidden || hero !== h || no !== wishNo) return; say(told);
  if (more && more.look && lookKey(draft) === before && lookKey(cleanLook(h, { ...draft, ...more.look })) !== before) wear(from, { look: { ...r.look, ...more.look }, off: r.off, ask: more.ask, heard: true });
}
/** A question with up to six answers to tap: [[label, fn, colour]…]. */
function choose(text, list) {
  parts.ask.replaceChildren(); parts.ask.hidden = !list || !list.length; if (parts.ask.hidden) return;
  parts.ask.append(el('span', '', text)); for (const [label, fn, colour] of list.slice(0, 6)) { const b = button(label, fn); b.style.borderBottom = '3px solid ' + (colour || 'rgba(255,226,160,.45)'); parts.ask.append(b); }
}
function question(q) {
  if (!q || !Array.isArray(q.options) || !(SAY[q.field] || q.field === 'bits')) { choose('', null); return; } const f = q.field, p = TINT_PART[f], there = fieldsOf(hero, draft).some(([x]) => x === f);
  if (!there && p) { choose(name(hero) + ' has nothing like that yet. Which one?', Object.entries(SHAPES[p]).map(([id, label]) => [label, () => set({ [p]: id }, p)])); return; }
  choose(String(q.q || '').slice(0, 80), q.options.filter((c) => PALETTE[c]).map((c) => [c, () => set({ [f]: c }, f), PALETTE[c]]));
}
function keep() {
  const look = cleanLook(hero, draft); if (!changed()) return false; const c = cost(), bought = !owns(hero, look);
  if (c && (stars() < c || !spend('starseeds', c))) { say('This look costs ' + c + ' Starseeds and you have ' + stars() + ': ' + Math.max(1, c - stars()) + ' are missing. Quests, waydwamps and chests give them. The look waits here for you.'); show(); return false; }
  keepLook(hero, look); delete waiting[hero]; question(null); fill(); show(); say(bought ? 'Kept. ' + name(hero) + ' wears it now' + (c ? '.' : ', and it was free.') : 'Done. ' + name(hero) + ' wears it now.'); return true;
}
function undo() { wishNo++; draft = lookOf(hero); near = null; question(null); parts.input.value = ''; update(); say('Back to what ' + name(hero) + ' wore.'); }
/** Bring this hero forward. */
function pick(h) {
  wishNo++; closing = false; if (hero && hero !== h) tryOn(hero, null); hero = h; draft = cleanLook(h, waiting[h] || lookOf(h)); near = null; let text = waiting[h] ? 'The look you tried is still here. Keep it, or Undo.' : '';
  if (G.player.heroId !== h && G.sys.player) { const i = G.party.members.indexOf(h); if (i < 0 || !G.sys.player.switchTo(i, true)) text = name(h) + ' is resting. The look shows when they are back.'; }
  question(null); say(text); fill(); parts.body.scrollTop = 0; update(); pages(); if (results[h]) present(h);
}
// the hero fills the free part of the screen, wherever the camera had to go: the picture is moved and enlarged around them
const _p = { head: null, hips: null }, at = { x: 0, y: 0, z: 1, w: 0, h: 0, t: 0, set: false };
function point(c, v) { v.applyMatrix4(c.matrixWorldInverse); if (v.z > -0.2) return null; const t = Math.tan(c.fov * Math.PI / 360) / c.zoom; return [(v.x / (-v.z * t * c.aspect) * 0.5 + 0.5) * innerWidth, (0.5 - v.y / (-v.z * t) * 0.5) * innerHeight]; }
function lens() {
  frameId = 0; if (!isOpen()) return; frameId = requestAnimationFrame(lens); if (sketch.job) { sketch.page(parts.paper); if (parts.toldAt !== sketch.job.state + sketch.job.place) { parts.toldAt = sketch.job.state + sketch.job.place; pages(); } } const c = G.three.camera; if (!c) return;
  const W = innerWidth, H = innerHeight, r = root.getBoundingClientRect(), side = r.width < W * 0.9, fw = side ? W - r.width : W, fh = side ? H : H - r.height, sk = getSkin(hero), b = sk && sk.bones && sk.bones.head; let x = W / 2, y = H / 2, z = 1;
  if (b && G.player.heroId === hero) {
    const V3 = c.position.constructor; _p.head = (_p.head || new V3()).setFromMatrixPosition(b.matrixWorld); _p.hips = (_p.hips || new V3()).copy(_p.head); _p.hips.y -= near === 'head' ? 0.3 : 1.55; _p.head.y += 0.34; const t = point(c, _p.head), f = point(c, _p.hips);
    if (t && f) { x = (t[0] + f[0]) / 2; y = (t[1] + f[1]) / 2; z = Math.max(0.6, Math.min(5, Math.min(fh * 0.9, fw * 1.5) / Math.max(20, Math.abs(f[1] - t[1])))); }
  }
  const now = performance.now(), k = at.set && at.w === W && at.h === H ? 1 - Math.exp(-(now - at.t) / 110) : 1; at.set = true; at.t = now; at.w = W; at.h = H; at.x += (x - at.x) * k; at.y += (y - at.y) * k; at.z += (z - at.z) * k;
  c.setViewOffset(W, H, at.x - fw / 2 / at.z, at.y - fh / 2 / at.z, W / at.z, H / at.z);
}
export function open(heroId) {
  if (G.sys.real) return false;
  const h = HERO_IDS.includes(heroId) ? heroId : activeHeroId(); if (!G.party || !G.party.heroes[h]) return false;
  if (!root) build(); if (!root.hidden) { pick(h); return true; }
  root.hidden = view.hidden = false; document.body.classList.add('dressing'); if (G.sys.input) G.sys.input.exitPointerLock(); G.uiHold = true;
  cam = { yaw: G.cam.yaw, pitch: G.cam.pitch, dist: G.cam.dist }; G.cam.yaw = G.player.yaw + Math.PI - 0.35; G.cam.pitch = 0.08; G.cam.dist = 3; at.set = false; closing = false; if (!frameId) lens();
  parts.input.value = ''; sketch.refresh().then(() => { if (isOpen()) pages(); }); pick(h); root.tabIndex = -1; root.focus({ preventScroll: true }); emit('wardrobe:opened', { hero: h }); return true;
}
/** The player closes the wardrobe: a look that was not kept is asked about once. */
function leave() {
  if (closing || !changed()) { close(); return; } closing = true; const c = cost(), short = c > stars();
  say(short ? 'Keeping this look costs ' + c + ' Starseeds and ' + (c - stars()) + ' are missing.' : ''); parts.body.scrollTop = 0;
  choose('This look is not kept yet.', [...(short ? [] : [[c ? 'Keep for ' + c : 'Keep, free', () => { if (keep()) close(); }]]), ['Take it off', () => { undo(); close(); }], ['Go on trying', () => { closing = false; question(null); say(''); }]]);
}
export function close() {
  if (!root || root.hidden) return; root.hidden = view.hidden = true; document.body.classList.remove('dressing'); G.uiHold = false; if (frameId) cancelAnimationFrame(frameId); frameId = 0; if (G.three.camera) G.three.camera.clearViewOffset(); if (cam) Object.assign(G.cam, cam); cam = null;
  tryOn(hero, null); question(null); const left = Object.keys(waiting); if (left.length) emit('toast', { text: 'The look you tried for ' + left.map(name).join(' and ') + ' waits in the wardrobe.', kind: 'info' });
  if (root.contains(document.activeElement)) document.activeElement.blur(); emit('wardrobe:closed', { hero });
}
/** Set a stronger reader: async (text, { hero, look }) => { look, ask } or null. Its look is checked like any other. null turns it off. */
export function setReader(fn) { reader = typeof fn === 'function' ? fn : null; }

const isOpen = () => !!root && !root.hidden;
G.sys.wardrobe = { open, close, lookOf, setReader, get isOpen() { return isOpen(); } };
on('wardrobe:open', (e) => open(e && (e.heroId || e.hero)));
on('inv:changed', () => { if (isOpen()) show(); });
on('mode:changed', () => { if (G.mode !== 'play') close(); });
on('hit', (ev) => { if (isOpen() && ev && ev.target === 'hero' && ev.amount > 0) close(); });
on('game:start', () => { for (const h in waiting) delete waiting[h]; for (const h in results) delete results[h]; });
window.addEventListener('keydown', (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return; const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
  if (isOpen() && (e.code === 'Escape' || e.code === 'Digit7')) { e.preventDefault(); e.stopImmediatePropagation(); leave(); }
  else if (e.code === 'Digit7' && G.mode === 'play' && !G.uiHold && !(G.combat && G.combat.inCombat)) open();
}, true);
try { if (G.sys.homemade && G.sys.homemade.provide) G.sys.homemade.provide('wardrobe', open); } catch (err) { /* the Creator's button stays hidden */ }
