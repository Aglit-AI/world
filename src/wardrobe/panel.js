// =============================================================================
// Aglitica — wardrobe/panel.js
// Lucas's wardrobe: one line to describe a look, at most one question answered by a tap, swatches for hair, clothes and
// cut, the change shown on the hero at once, and Keep or Try again. A look costs LOOK_PRICE Starseeds, charged only on
// Keep; going back to the look before is free, once. G.sys.wardrobe = { open, close, lookOf, setReader }.
// Looks are checked by the same rules as the Creator's set_look (creator/doc.js) before they are kept.
// =============================================================================
import { G, on, emit, spend, activeHeroId } from '../core.js';
import { HEROES, HERO_IDS } from '../data.js';
import { PALETTE } from '../creator/objects.js';
import { applyOp, emptyDoc, CUTS } from '../creator/doc.js';
import { dress, el, button, shield } from '../creator/look.js';
import { LOOK_PRICE } from './meet.js';
import { paint } from './paint.js';
import { readWish } from './words.js';

const KEY = 'lumenreach.wardrobe.v1';           // { looks: { hero: look }, before: { hero: look } }
const CUT_NAME = { wayfarer: 'Wayfarer', lamplighter: 'Lamplighter', orchard: 'Orchard', frostwalk: 'Frostwalk', signal_officer: 'Signal', festival: 'Festival' };
const ROWS = [['hair', 'Hair'], ['main', 'Coat'], ['legs', 'Trousers'], ['shoes', 'Shoes'], ['scarf', 'Scarf'], ['eyes', 'Eyes']];
const CSS = `
#wardrobe{right:0;top:0;bottom:0;width:min(372px,100vw);display:flex;flex-direction:column;padding:max(8px,env(safe-area-inset-top)) 0 0;z-index:44}
#wardrobe .head{display:flex;align-items:center;gap:8px;padding:0 4px 2px 16px}#wardrobe h2{font:700 22px/1.2 var(--f-display),serif;margin:0;flex:1}
#wardrobe .wish{margin:0 16px;display:flex;border-bottom:1px solid rgba(255,226,160,.5)}#wardrobe input{flex:1;min-width:0;height:44px;background:none;border:0;outline:0;color:#fff8ea;font:500 17px var(--f-body)}#wardrobe input::placeholder{color:rgba(255,248,234,.5)}
#wardrobe .say{margin:8px 16px 0;min-height:21px;font-size:15px;opacity:.85}#wardrobe .ask{margin:4px 12px 0;display:flex;flex-wrap:wrap;align-items:center;gap:2px}#wardrobe .ask span{width:100%;padding:0 4px;color:#ffe2a0}
#wardrobe .body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:2px 12px 10px;scrollbar-width:thin;touch-action:pan-y}
#wardrobe h3{font:700 14px/1.2 var(--f-display),serif;color:#ffe2a0;margin:12px 4px 4px}#wardrobe .sw{display:flex;gap:4px;overflow-x:auto;padding:2px 4px 6px;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,#000 86%,transparent);mask-image:linear-gradient(90deg,#000 86%,transparent)}#wardrobe .sw.cut{flex-wrap:wrap;-webkit-mask-image:none;mask-image:none}
#wardrobe .sw button{flex:none;width:34px;min-height:34px;height:34px;padding:0;border:1px solid rgba(255,248,234,.25)}#wardrobe .sw button[aria-pressed=true]{outline:2px solid #ffe2a0;outline-offset:1px;box-shadow:none}
#wardrobe .sw.cut button,#wardrobe .ask button{width:auto;padding:0 10px;border:0;border-bottom:1px solid rgba(255,226,160,.22);font-size:15px}
#wardrobe .foot{border-top:1px solid rgba(255,226,160,.22);padding:6px 12px max(10px,env(safe-area-inset-bottom))}#wardrobe .price{padding:2px 4px 4px;font-size:15px}#wardrobe .price b{color:#ffe2a0}
#wardrobe .acts{display:flex;gap:4px}#wardrobe .acts button{flex:1;text-align:center;font-weight:700;border-bottom:1px solid rgba(255,226,160,.3)}#wardrobe .acts .keep{background:rgba(255,200,58,.16);border-bottom:2px solid #ffc83a}
@media (max-width:760px){#wardrobe{top:auto;left:0;width:100%;height:min(58vh,520px);border-left:0;border-top:1px solid rgba(255,226,160,.35)}}
@media (max-height:480px){#wardrobe{height:100%;top:0}}`;

let saved = load(), root = null, hero = null, draft = {}, reader = null, parts = {};
function load() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') return { looks: clean(s.looks), before: clean(s.before) }; } catch (err) { /* unreadable: start empty */ } return { looks: {}, before: {} }; }
function clean(m) { const out = {}; if (m && typeof m === 'object') for (const h of HERO_IDS) { const l = check(h, m[h]); if (l) out[h] = l; } return out; }
function store() { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) { /* no room: the look stays for this visit */ } }
/** The look in the same form and by the same rules as the Creator's set_look; null when anything in it is not allowed. */
function check(h, look) { if (!look || typeof look !== 'object') return null; const d = emptyDoc(); const r = applyOp(d, { t: 'look', hero: h, v: look }); return r.ok ? (d.look[h] || {}) : null; }
const same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
const sorted = (o) => Object.keys(o || {}).sort().reduce((m, k) => ((m[k] = o[k]), m), {});

export const lookOf = (h) => saved.looks[h] || null;
const stars = () => G.inv && G.inv.starseeds || 0;

function build() {
  dress(); const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  root = shield(el('div', 'ow ow-panel')); root.id = 'wardrobe'; root.hidden = true; root.setAttribute('role', 'dialog');
  for (const n of ['keydown', 'keyup', 'keypress']) root.addEventListener(n, (e) => { e.stopPropagation(); if (n === 'keydown' && e.key === 'Escape') close(); });
  const head = el('div', 'head'); parts.title = el('h2'); head.append(parts.title, button('Close', close));
  const wish = el('div', 'wish'); parts.input = el('input'); parts.input.type = 'text'; parts.input.maxLength = 140; parts.input.placeholder = 'A red coat and silver hair…'; parts.input.setAttribute('aria-label', 'Describe a look');
  parts.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') ask(parts.input.value); });
  wish.append(parts.input, button('Show', () => ask(parts.input.value)));
  parts.say = el('div', 'say'); parts.ask = el('div', 'ask'); parts.ask.hidden = true;
  const body = el('div', 'body'); parts.rows = {};
  for (const [f, label] of ROWS) { body.append(el('h3', '', label)); const row = el('div', 'sw'); parts.rows[f] = row; for (const name of Object.keys(PALETTE)) { const b = el('button'); b.type = 'button'; b.title = name; b.setAttribute('aria-label', label + ' ' + name); b.style.background = PALETTE[name]; b.addEventListener('click', () => set({ [f]: draft[f] === name ? null : name })); b.dataset.v = name; row.append(b); } body.append(row); }
  body.append(el('h3', '', 'Cut')); const cuts = el('div', 'sw cut'); parts.rows.cut = cuts; for (const c of CUTS) { const b = button(CUT_NAME[c] || c, () => set({ cut: draft.cut === c ? null : c })); b.dataset.v = c; cuts.append(b); } body.append(cuts);
  const foot = el('div', 'foot'); parts.price = el('div', 'price'); const acts = el('div', 'acts');
  parts.back = button('Change back', changeBack); parts.again = button('Try again', tryAgain); parts.keep = button('Keep', keep, { cls: 'keep' });
  acts.append(parts.back, parts.again, parts.keep); foot.append(parts.price, acts);
  root.append(head, wish, parts.say, parts.ask, body, foot); document.body.appendChild(root);
}

function show() {
  if (!root) return;
  parts.title.textContent = 'Wardrobe · ' + ((HEROES[hero] && HEROES[hero].name) || hero);
  for (const f of Object.keys(parts.rows)) for (const b of parts.rows[f].children) { const on = draft[f] === b.dataset.v; b.setAttribute('aria-pressed', String(on)); if (on && f !== 'cut') { const row = parts.rows[f]; row.scrollLeft = Math.max(0, b.offsetLeft - row.offsetLeft - row.clientWidth / 2 + b.offsetWidth / 2); } }
  const changed = !same(draft, saved.looks[hero] || {});
  parts.price.innerHTML = ''; parts.price.append(changed ? 'Keeping this look costs ' : 'A new look costs ', el('b', '', LOOK_PRICE + ' Starseeds'), '. You have ' + stars() + '.');
  parts.keep.disabled = !changed; parts.again.disabled = !changed; parts.back.hidden = !saved.before[hero] || changed;
}
function preview() { if (!paint(hero, draft)) say('Your hero is not shown yet, so the change will show when they are.'); }
function set(change) { for (const k of Object.keys(change)) { if (change[k] === null) delete draft[k]; else draft[k] = change[k]; } preview(); show(); }
function say(text) { parts.say.textContent = text; }

async function ask(text) {
  text = String(text || '').trim().slice(0, 140); if (!text) return;
  let r = null;
  if (reader) { say('Lucas is thinking…'); try { r = await reader(text, { hero, look: { ...draft } }); } catch (err) { r = null; } if (!root || root.hidden) return; }
  if (!r) r = readWish(text);
  const look = check(hero, { ...draft, ...(r && r.look || {}) });
  if (!look) { say('Lucas could not make that look. Pick from the colours below.'); return; }
  const before = { ...draft }; draft = look; preview();
  const heard = !same(before, draft), known = r && r.look && Object.keys(r.look).length > 0;
  say(heard ? 'Here it is. Keep it, or try again.' : known ? 'That is the look shown now. Keep it, or change something.' : r && r.ask ? '' : 'Lucas only knows colours and clothes. Try "green coat" or pick below.');
  question(r && r.ask);
  show();
}
function question(q) {
  parts.ask.innerHTML = ''; parts.ask.hidden = !q; if (!q || !q.field || !Array.isArray(q.options)) return;
  parts.ask.append(el('span', '', String(q.q || '').slice(0, 80)));
  for (const name of q.options.slice(0, 6)) if (PALETTE[name]) { const b = button(name, () => { parts.ask.hidden = true; set({ [q.field]: name }); say('Here it is. Keep it, or try again.'); }); b.style.borderBottomColor = PALETTE[name]; parts.ask.append(b); }
}

function keep() {
  const look = check(hero, draft); if (!look || same(look, saved.looks[hero] || {})) return;
  if (!spend('starseeds', LOOK_PRICE)) { say('You need ' + LOOK_PRICE + ' Starseeds for this look. You have ' + stars() + '.'); return; }
  saved.before[hero] = saved.looks[hero] || {}; if (Object.keys(look).length) saved.looks[hero] = look; else delete saved.looks[hero]; store();
  draft = { ...look }; say('Kept. You can change back once for free.'); question(null);
  emit('wardrobe:kept', { hero, look: { ...look }, price: LOOK_PRICE }); show();
}
function tryAgain() { draft = { ...(saved.looks[hero] || {}) }; preview(); question(null); parts.input.value = ''; say(''); show(); }
function changeBack() {
  const prev = saved.before[hero]; if (!prev) return;
  delete saved.before[hero]; if (Object.keys(prev).length) saved.looks[hero] = prev; else delete saved.looks[hero]; store();
  draft = { ...prev }; preview(); say('Back to the look before.'); emit('wardrobe:kept', { hero, look: { ...prev }, price: 0 }); show();
}

export function open(heroId) {
  const h = HERO_IDS.includes(heroId) ? heroId : activeHeroId();
  if (!root) build(); if (hero && hero !== h) paint(hero, saved.looks[hero] || {});
  hero = h; draft = { ...(saved.looks[h] || {}) }; parts.input.value = ''; question(null);
  say(reader ? 'Describe a look, or pick colours below.' : 'Write colours and clothes, like "green coat, silver hair", or pick below.');
  root.hidden = false; document.body.classList.add('dressing'); show(); emit('wardrobe:opened', { hero: h }); return true;
}
export function close() {
  if (!root || root.hidden) return; root.hidden = true; document.body.classList.remove('dressing');
  paint(hero, saved.looks[hero] || {}); question(null); emit('wardrobe:closed', { hero });
}
/** Set a stronger reader: async (text, { hero, look }) => { look, ask } or null. Its look is checked like any other. null turns it off. */
export function setReader(fn) { reader = typeof fn === 'function' ? fn : null; }

G.sys.wardrobe = { open, close, lookOf, setReader, get isOpen() { return !!root && !root.hidden; } };
on('wardrobe:open', (e) => open(e && (e.heroId || e.hero)));
on('inv:changed', () => { if (root && !root.hidden) show(); });
try { if (G.sys.homemade && G.sys.homemade.provide) G.sys.homemade.provide('wardrobe', open); } catch (err) { /* the Creator's button stays hidden */ }
