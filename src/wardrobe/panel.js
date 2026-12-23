// =============================================================================
// Aglitica — wardrobe/panel.js
// The wardrobe: pick a hero, tap a ready-made look or single colours and small things, see it at once, then Keep.
// Opens with 7, from the pause menu, or by talking to Lucas. Trying is free; a new look costs LOOK_PRICE Starseeds on
// Keep; looks that are owned and the hero's own colours are free to wear again. A line of words works too (words.js).
// G.sys.wardrobe = { open, close, lookOf, setReader, isOpen }.
// =============================================================================
import { G, on, emit, spend, activeHeroId } from '../core.js';
import { HEROES, HERO_IDS } from '../data.js';
import { PALETTE } from '../creator/objects.js';
import { dress, el, button, shield } from '../creator/look.js';
import { LOOK_PRICE } from './meet.js';
import { FIELDS, EXTRAS, PLACES, SETS, cleanLook, lookKey } from './look.js';
import { lookOf, looksOf, owns, keepLook, tryOn } from './state.js';
import { nameOf } from './name.js';
import { readWish } from './words.js';

const PLACE = { hat: 'Hat', face: 'Face', back: 'Back', hip: 'Belt' };
const CSS = `
#wardrobe{right:0;top:0;bottom:0;width:min(392px,100vw);display:flex;flex-direction:column;padding:max(8px,env(safe-area-inset-top)) 0 0;z-index:44}
#wardrobe .head{display:flex;align-items:center;gap:8px;padding:0 4px 2px 16px}#wardrobe h2{font:700 22px/1.2 var(--f-display),serif;margin:0;flex:1}
#wardrobe .who{display:flex;padding:0 12px;border-bottom:1px solid rgba(255,226,160,.22)}#wardrobe .who button{flex:1;padding:0 2px;text-align:center;font-weight:700;opacity:.7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#wardrobe .who button[aria-pressed=true]{opacity:1;box-shadow:inset 0 -3px #ffc83a}
#wardrobe .wish{margin:0 16px;display:flex;border-bottom:1px solid rgba(255,226,160,.5)}#wardrobe input{flex:1;min-width:0;height:44px;background:none;border:0;outline:0;color:#fff8ea;font:500 17px var(--f-body)}#wardrobe input::placeholder{color:rgba(255,248,234,.62)}
#wardrobe .say{margin:6px 16px 0;font-size:15px;color:#ffe2a0}#wardrobe .say:empty{display:none}#wardrobe .ask{margin:4px 12px 0;display:flex;flex-wrap:wrap;align-items:center;gap:2px}#wardrobe .ask span{width:100%;padding:0 4px;color:#ffe2a0}#wardrobe .ask button span{width:auto;color:inherit}
#wardrobe .body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:2px 12px 10px;scrollbar-width:thin;scrollbar-color:rgba(255,226,160,.4) transparent;touch-action:pan-y}
#wardrobe h3{font:700 15px/1.2 var(--f-display),serif;color:#ffe2a0;margin:14px 4px 5px}
#wardrobe .sets{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:0 4px}#wardrobe .sets button{display:flex;flex-direction:column;justify-content:flex-end;padding:0;min-height:58px;border:1px solid rgba(255,248,234,.22);font-size:15px}
#wardrobe .sets i{display:flex;height:22px;width:100%}#wardrobe .sets i b{flex:1}#wardrobe .sets span{padding:6px 8px;line-height:1.1}
#wardrobe .sw{display:grid;grid-template-columns:repeat(11,1fr);gap:4px;padding:2px 4px}#wardrobe .sw button{min-height:0;height:auto;aspect-ratio:1;padding:0;border:1px solid rgba(255,248,234,.25)}
#wardrobe button[aria-pressed=true]{outline:2px solid #ffe2a0;outline-offset:1px}#wardrobe .who button[aria-pressed=true]{outline:0}
#wardrobe .sw .own{background:none;position:relative}#wardrobe .sw .own::after{content:'';position:absolute;inset:46% 8%;background:#fff8ea;transform:rotate(-45deg)}
#wardrobe .bits{display:flex;flex-wrap:wrap;gap:4px 6px;padding:2px 4px}#wardrobe .bits button{padding:0 10px;min-height:40px;border:1px solid rgba(255,226,160,.22);font-size:15px}
#wardrobe .foot{border-top:1px solid rgba(255,226,160,.22);padding:8px 12px max(10px,env(safe-area-inset-bottom))}#wardrobe .price{padding:0 4px 6px;font-size:15px}
#wardrobe .acts{display:flex;gap:6px}#wardrobe .acts button{flex:1;text-align:center;font-weight:700;border:1px solid rgba(255,226,160,.3)}#wardrobe .acts .keep{flex:1.5;background:#ffc83a;color:#241f3d;border-color:#ffc83a}#wardrobe button:disabled{opacity:.45;cursor:default}
#wardrobe-view{position:fixed;inset:0;z-index:43;cursor:grab;touch-action:none}#wardrobe-view:active{cursor:grabbing}#wardrobe-view[hidden]{display:none}
@media (min-width:761px){body.dressing .L-hud,body.dressing #lesson,body.dressing #trybox-b{visibility:hidden}}
@media (max-width:760px){#wardrobe{top:auto;left:0;width:100%;height:min(56vh,520px);border-left:0;border-top:1px solid rgba(255,226,160,.35)}#wardrobe .sw button{min-height:28px}}
@media (max-height:480px){#wardrobe{height:100%;top:0;left:auto;width:min(392px,60vw)}}`;

let root = null, view = null, hero = null, draft = {}, reader = null, parts = {}, cam = null;
const stars = () => (G.inv && G.inv.starseeds) || 0, name = (h) => nameOf(h) || HEROES[h].name;
const mine = () => HERO_IDS.filter((h) => G.party.heroes[h] && G.party.heroes[h].unlocked);

function build() {
  dress(); const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  view = el('div'); view.id = 'wardrobe-view'; view.hidden = true; let at = null;
  view.addEventListener('pointerdown', (e) => { at = [e.clientX, e.clientY]; view.setPointerCapture(e.pointerId); e.preventDefault(); });
  view.addEventListener('pointermove', (e) => { if (!at) return; G.cam.yaw -= (e.clientX - at[0]) * 0.009; G.cam.pitch = Math.max(-0.1, Math.min(0.7, G.cam.pitch + (e.clientY - at[1]) * 0.004)); at = [e.clientX, e.clientY]; });
  for (const n of ['pointerup', 'pointercancel']) view.addEventListener(n, () => { at = null; });
  view.addEventListener('wheel', (e) => { G.cam.dist = Math.max(2.1, Math.min(5, G.cam.dist + Math.sign(e.deltaY) * 0.25)); }, { passive: true }); shield(view);
  root = shield(el('div', 'ow ow-panel')); root.id = 'wardrobe'; root.hidden = true; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Wardrobe');
  for (const n of ['keydown', 'keyup', 'keypress']) root.addEventListener(n, (e) => { e.stopPropagation(); if (n === 'keydown' && (e.key === 'Escape' || (e.code === 'Digit7' && e.target.tagName !== 'INPUT'))) { e.preventDefault(); close(); } });
  const head = el('div', 'head'); head.append(el('h2', '', 'Wardrobe'), button('Close', close)); parts.who = el('div', 'who');
  const wish = el('div', 'wish'); parts.input = el('input'); parts.input.type = 'text'; parts.input.maxLength = 140; parts.input.placeholder = 'Red coat, silver hair, glasses…'; parts.input.setAttribute('aria-label', 'Describe a look');
  parts.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') ask(parts.input.value); }); wish.append(parts.input, button('Show', () => ask(parts.input.value)));
  parts.say = el('div', 'say'); parts.say.setAttribute('role', 'status'); parts.ask = el('div', 'ask'); parts.ask.hidden = true; parts.body = el('div', 'body');
  const foot = el('div', 'foot'); parts.price = el('div', 'price'); const acts = el('div', 'acts'); parts.undo = button('Undo', undo); parts.keep = button('Keep', keep, { cls: 'keep' }); acts.append(parts.undo, parts.keep); foot.append(parts.price, acts);
  root.append(head, parts.who, wish, parts.say, parts.ask, parts.body, foot); document.body.append(view, root);
}
/** The rows for this hero. */
function fill() {
  parts.who.replaceChildren(...mine().map((h) => { const b = button(name(h), () => pick(h)); b.dataset.h = h; return b; }));
  const out = [], press = []; parts.press = press; parts.fresh = [];
  const card = (label, look, own) => { const b = el('button'); b.type = 'button'; const i = el('i'); for (const f of ['hair', 'main', 'trim', 'scarf', 'legs', 'accent']) if (look[f]) { const s = el('b'); s.style.background = PALETTE[look[f]]; i.append(s); } b.append(i, el('span', '', label)); b.addEventListener('click', () => { draft = { ...look }; say(''); update(); }); press.push([b, () => lookKey(draft) === lookKey(look)]); return b; };
  const own = looksOf(hero), sets = el('div', 'sets');
  if (own.length) { const y = el('div', 'sets'); own.forEach((l, i) => { const s = SETS.find(([, q]) => lookKey(cleanLook(hero, q)) === lookKey(l)); y.append(card(s ? s[0] : 'Look ' + (own.length - i), l)); }); out.push(el('h3', '', 'Yours'), y); }
  for (const [label, look] of SETS) { const l = cleanLook(hero, look); if (!own.some((o) => lookKey(o) === lookKey(l))) sets.append(card(label, l)); } if (sets.children.length) out.push(el('h3', '', 'Ready-made'), sets);
  const swatches = (f, label) => {
    const row = el('div', 'sw'), none = el('button', 'own'); none.type = 'button'; none.title = 'Own colour'; none.setAttribute('aria-label', label + ', own colour'); none.addEventListener('click', () => set({ [f]: null })); press.push([none, () => !draft[f]]); row.append(none);
    for (const c of Object.keys(PALETTE)) { const b = el('button'); b.type = 'button'; b.title = c; b.setAttribute('aria-label', label + ' ' + c); b.style.background = PALETTE[c]; b.addEventListener('click', () => set({ [f]: c })); press.push([b, () => draft[f] === c]); row.append(b); } return row;
  };
  for (const [f, label] of FIELDS[hero]) out.push(el('h3', '', label), swatches(f, label));
  for (const p of PLACES) { const row = el('div', 'bits'); for (const [id, label] of [[null, 'None'], ...Object.entries(EXTRAS[p])]) { const b = button(label, () => set({ [p]: id })); press.push([b, () => (draft[p] || null) === id]); row.append(b); } out.push(el('h3', '', PLACE[p]), row); }
  parts.bits = el('div'); parts.bits.append(el('h3', '', 'Colour of these'), swatches('bits', 'Small things')); out.push(parts.bits); parts.body.replaceChildren(...out);
}
function show() {
  for (const b of parts.who.children) b.setAttribute('aria-pressed', String(b.dataset.h === hero));
  for (const [b, is] of parts.press) b.setAttribute('aria-pressed', String(is())); parts.bits.hidden = !PLACES.some((p) => draft[p]);
  const changed = lookKey(draft) !== lookKey(lookOf(hero)), free = owns(hero, draft), short = !free && stars() < LOOK_PRICE;
  parts.price.textContent = !changed ? 'You have ' + stars() + ' Starseeds.' : free ? (lookKey(draft) ? 'You own this look.' : 'Own colours are always free.') : 'Costs ' + LOOK_PRICE + ' Starseeds. You have ' + stars() + (short ? ', so ' + (LOOK_PRICE - stars()) + ' more are needed. Quests, waylamps and chests give them.' : '.');
  parts.keep.firstChild.textContent = !changed ? 'Wearing it' : free ? 'Wear' : 'Keep for ' + LOOK_PRICE; parts.keep.disabled = !changed || short; parts.undo.disabled = !changed;
}
const update = () => { draft = cleanLook(hero, draft); tryOn(hero, draft); show(); };
function set(change) { for (const k of Object.keys(change)) { if (change[k] === null) delete draft[k]; else draft[k] = change[k]; } say(''); update(); }
const say = (text) => { parts.say.textContent = text; };

async function ask(text) {
  text = String(text || '').trim().slice(0, 140); if (!text) return; const h = hero; let r = null;
  if (reader) { say('Lucas is thinking…'); try { r = await reader(text, { hero, look: { ...draft } }); } catch (err) { r = null; } if (root.hidden || hero !== h) return; }
  if (!r) r = readWish(text);
  const next = cleanLook(hero, { ...draft, ...((r && r.look) || {}) }), heard = lookKey(next) !== lookKey(draft); draft = next; update();
  say(heard ? '' : r && r.ask ? '' : 'Try a colour and a piece, like "green coat", or tap below.'); question(r && r.ask);
}
function question(q) {
  parts.ask.replaceChildren(); parts.ask.hidden = !q || !Array.isArray(q.options) || !FIELDS[hero].some(([f]) => f === q.field); if (parts.ask.hidden) return;
  parts.ask.append(el('span', '', String(q.q || '').slice(0, 80))); for (const c of q.options.slice(0, 6)) if (PALETTE[c]) { const b = button(c, () => { question(null); set({ [q.field]: c }); }); b.style.borderBottom = '3px solid ' + PALETTE[c]; parts.ask.append(b); }
}
function keep() {
  const look = cleanLook(hero, draft); if (lookKey(look) === lookKey(lookOf(hero))) return; const bought = !owns(hero, look);
  if (bought && !spend('starseeds', LOOK_PRICE)) { show(); return; }
  keepLook(hero, look); question(null); fill(); show(); say(bought ? 'Kept. This look is yours now.' : 'Done.');
}
function undo() { draft = lookOf(hero); question(null); parts.input.value = ''; say(''); update(); }
/** Bring this hero forward, with the camera on their face. */
function pick(h) {
  if (hero && hero !== h) tryOn(hero, null); hero = h; draft = lookOf(h);
  if (G.player.heroId !== h && G.sys.player) { const i = G.party.members.indexOf(h); if (i < 0 || !G.sys.player.switchTo(i, true)) say(name(h) + ' is resting. The look shows when they are back.'); else say(''); } else say('');
  question(null); fill(); parts.body.scrollTop = 0; update();
}
function lens(on_) {
  const c = G.three.camera; if (!c) return; const W = innerWidth, H = innerHeight, r = root.getBoundingClientRect();
  if (!on_) c.clearViewOffset(); else if (r.width < W * 0.9) c.setViewOffset(W, H, r.width / 2, 0, W, H); else c.setViewOffset(W, H, 0, r.height / 2, W, H);
}
export function open(heroId) {
  const h = HERO_IDS.includes(heroId) ? heroId : activeHeroId(); if (!G.party || !G.party.heroes[h]) return false;
  if (!root) build(); if (!root.hidden) { pick(h); return true; }
  root.hidden = view.hidden = false; document.body.classList.add('dressing'); if (G.sys.input) G.sys.input.exitPointerLock(); G.uiHold = true;
  cam = { yaw: G.cam.yaw, pitch: G.cam.pitch, dist: G.cam.dist }; G.cam.yaw = G.player.yaw + Math.PI - 0.35; G.cam.pitch = 0.08; G.cam.dist = 2.9; lens(true);
  parts.input.value = ''; pick(h); root.tabIndex = -1; root.focus({ preventScroll: true }); emit('wardrobe:opened', { hero: h }); return true;
}
export function close() {
  if (!root || root.hidden) return; root.hidden = view.hidden = true; document.body.classList.remove('dressing'); G.uiHold = false; lens(false); if (cam) Object.assign(G.cam, cam); cam = null;
  tryOn(hero, null); question(null); if (root.contains(document.activeElement)) document.activeElement.blur(); emit('wardrobe:closed', { hero });
}
/** Set a stronger reader: async (text, { hero, look }) => { look, ask } or null. Its look is checked like any other. null turns it off. */
export function setReader(fn) { reader = typeof fn === 'function' ? fn : null; }

const isOpen = () => !!root && !root.hidden;
G.sys.wardrobe = { open, close, lookOf, setReader, get isOpen() { return isOpen(); } };
on('wardrobe:open', (e) => open(e && (e.heroId || e.hero)));
on('inv:changed', () => { if (isOpen()) show(); });
on('mode:changed', () => { if (G.mode !== 'play') close(); });
on('hit', (ev) => { if (isOpen() && ev && ev.target === 'hero' && ev.amount > 0) close(); });
window.addEventListener('resize', () => { if (isOpen()) lens(true); });
window.addEventListener('keydown', (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return; const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
  if (isOpen() && (e.code === 'Escape' || e.code === 'Digit7')) { e.preventDefault(); e.stopImmediatePropagation(); close(); }
  else if (e.code === 'Digit7' && G.mode === 'play' && !G.uiHold && !(G.combat && G.combat.inCombat)) open();
}, true);
try { if (G.sys.homemade && G.sys.homemade.provide) G.sys.homemade.provide('wardrobe', open); } catch (err) { /* the Creator's button stays hidden */ }
