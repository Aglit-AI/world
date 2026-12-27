import { direction } from './menu-keys.js';
// =============================================================================
// Lumenreach: Shards of the Hollow Sky - huntui.js
// Everything the hunt layer ("Writs") shows on paper and slate: the in-hunt HUD, damage numbers, the
// Slate / Kettle / Belt / Gallwork / Harness / Field Book panel and the end-of-writ page.
// DOM only: no three.js, no rules. Rules are asked of G.sys.hunt (hunt.js) and G.sys.huntgear (huntgear.js),
// always null-checked; words and numbers come from huntdata.js. Specified in HUNT.md section 8.
// The module lives in its own layer (.L-hunt) and never writes into nodes that ui.js owns.
// =============================================================================
import {
  G, on, emit, setMode, clamp, clamp01, fmtInt, itemCount, refInfo, activeHeroId, weaponByUid, equippedBy, hashStr,
} from './core.js';
import { distanceKm } from './distance.js';
import { ELEMENTS, ELEMENT_IDS, HEROES, HERO_IDS, WEAPONS, ITEMS, RARITY, BIOMES } from './data.js';
import { dangerFor } from './gear.js';
import {
  HUNT_TUNE, HUNT_TEXT, HUNT_AREAS, HUNT_CAMPS, BEASTS, BEAST_IDS, TIER_NAMES, TIER_SHORT, MATS, GALL_TRADE, TOLLS, BLOWS, BLOW_NAMES, BLOW_TEXT,
  HUNT_WEAPONS, FORGE_TREE, LINE_NAMES, ARMOR_SLOTS, ARMOR_SLOT_NAMES, ARMOR_SETS, ARMOR_PIECES, ARMOR_UPGRADE, HUNT_TOOLS, BELT_ORDER, SUPPERS,
  HUNTS, HUNT_IDS, MARKS, MODIFIERS, LORE, HUNT_KEYS, HUNT_KEY_LABELS, PERKS, CONDITION, statText, perkText, partOf, qualityIndex, sourcesOf, dropTable, matOf, placeOf,
} from './huntdata.js';

const HAS_DOM = typeof document !== 'undefined' && typeof window !== 'undefined';
const TX = HUNT_TEXT, TUNE = HUNT_TUNE;

// -----------------------------------------------------------------------------
// 1. HELPERS
// -----------------------------------------------------------------------------
/** Escape any text before it goes into innerHTML. */
function esc(s) {
  return String(s === undefined || s === null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
// Cached writers: the HUD calls these every frame, the DOM is touched only when a value really changed.
function setTxt(n, s) { if (n._s !== s) { n._s = s; n.textContent = s; } }
function setTx(n, s) { if (n._tx !== s) { n._tx = s; n.style.transform = s; } }
function setOp(n, v) { if (n._op !== v) { n._op = v; n.style.opacity = v; } }
function setCls(n, c, f) { const k = '_c_' + c; f = !!f; if (n[k] !== f) { n[k] = f; n.classList.toggle(c, f); } }
function setShow(n, f) { f = !!f; if (n._sh !== f) { n._sh = f; n.style.display = f ? '' : 'none'; } }
function setVar(n, k, v) { const c = '_v' + k; if (n[c] !== v) { n[c] = v; n.style.setProperty(k, v); } }
function setHtml(n, h) { if (n._h !== h) { n._h = h; n.innerHTML = h; } }
function retrigger(n, cls) { n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); }

const hunt = () => G.sys.hunt || null;
const gear = () => G.sys.huntgear || null;
let _callErr = Object.create(null);
/** Call mod.fn(...) if it is there. A throwing sibling is logged once and never reaches the frame loop. */
function ask(mod, fn, a, b, c) {
  if (!mod || typeof mod[fn] !== 'function') return undefined;
  try { return mod[fn](a, b, c); } catch (err) {
    if (!_callErr[fn]) { _callErr[fn] = true; console.warn('[huntui] ' + fn + ' failed', err); }
    return undefined;
  }
}
const H = (fn, a, b, c) => ask(hunt(), fn, a, b, c);
const W = (fn, a, b, c) => ask(gear(), fn, a, b, c);
/** The save slice: from hunt.js when it runs, else straight from the save (never cached). */
const EMPTY = Object.freeze({});
function slice() { return H('slice') || (G.world && G.world.hunt) || EMPTY; }
function sub(k) { const s = slice()[k]; return s && typeof s === 'object' ? s : EMPTY; }
/** The running writ, or null. */
function runOf() {
  const h = hunt();
  let r = null;
  try { r = h ? h.run : null; } catch (err) { r = null; }
  if (!r) r = slice().run;
  return r && r.writId && r.phase !== 'done' && r.phase !== 'failed' ? r : null;
}
function beastOf() { const h = hunt(); try { return (h && h.beast) || null; } catch (err) { return null; } }
/** Accept every shape an action may answer with: undefined / true / { ok } are fine, false and { ok:false } are not. */
function good(r) { return r === undefined || r === null || (typeof r === 'object' ? r.ok !== false : r !== false); }
const why = (r) => (r && typeof r === 'object' && r.reason) || TX.cannot.mode;

const pc = (v) => Math.round(v * 100) + '%';
const signed = (v) => (v > 0 ? '+' : '') + Math.round(v * 100) + '%';
function mmss(sec) {
  sec = Math.max(0, Math.ceil(sec));
  const m = Math.floor(sec / 60), s = sec % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
}
const rar = (r) => (RARITY[r] || RARITY[1]).color;
const elName = (e) => (ELEMENTS[e] ? ELEMENTS[e].name : 'Physical');
const elColor = (e) => (ELEMENTS[e] ? ELEMENTS[e].color : '#d8cfb8');
const biomeName = (b) => (BIOMES[b] ? BIOMES[b].name : '');
const click = () => emit('ui:click', {});
const errSound = () => emit('ui:error', {});
const toast = (text, kind) => emit('toast', { text, kind: kind || 'info', icon: undefined });
function chime(name, vol) { const a = G.sys.audio; if (a && typeof a.play === 'function') { try { a.play(name, { vol: vol || 1 }); } catch (err) { /* silent */ } } }

// Labels the data file has no string for (plain words only; everything with a voice is in HUNT_TEXT / the data).
const LB = {
  today: 'Chalked up today', rewards: 'Pay', firstPay: 'First time only', where: 'Ground', camp: 'Wayfire', level: 'Level', poster: 'Asked by',
  need: 'Needs', source: 'Where from', noSource: 'The Field Book does not say yet', wornBy: 'Carried by', equip: 'Carry it', wear: 'Put on', takeOff: 'Take off',
  forge: 'Forge', reforge: 'Reforge', outright: 'Forge from new', temperUp: 'Temper', trade: 'Gall trade', weapons: 'Weapons', make: 'Make', ready: 'Put on the belt', eat: 'Eat', eaten: 'Eaten', kettle: "Today's kettle, on the house",
  noWrit: 'Take a writ first', oneWrit: 'You already carry a writ', unknown: 'Not known yet', done: 'Fulfilled', keep: 'What you gathered is yours', never: 'Never quelled', bare: 'Nothing yet',
};

// -----------------------------------------------------------------------------
// 2. ICONS (own small glyphs on a 24 x 24 grid; classes a b k l w are coloured by ui.css)
// -----------------------------------------------------------------------------
// "cls:path" or "cls@cx,cy,r", joined by "|". a = colour + ink line, b = paper + ink line, k = ink, l = ink line, w = white line.
const DISH = 'a:M3 12h18c-.4 5-3.6 8-9 8s-8.6-3-9-8z';
const GL = {
  ember: 'a:M12 2c1 4 6 6 6 11.5a6 6 0 0 1-12 0C6 10 8 9 8.5 6 10 7 11 8 11 9.5 12 7.5 12.5 5 12 2z|b:M12 14c1.5 1.2 2.2 2.2 2.2 3.4a2.2 2.2 0 0 1-4.4 0c0-1.2.7-2.2 2.2-3.4z',
  rime: 'l:M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8|a:M12 7l4.3 2.5v5L12 17l-4.3-2.5v-5z',
  volt: 'a:M14 2 4.5 13.5H11L9 22 19.5 10H13z',
  bloom: 'a@12,7,3.7|a@16.8,10.5,3.7|a@15,16.2,3.7|a@9,16.2,3.7|a@7.2,10.5,3.7|b@12,12,2.8',
  tide: 'a:M12 2.5c3.5 4.5 6.5 7.8 6.5 12a6.5 6.5 0 0 1-13 0c0-4.2 3-7.5 6.5-12z|w:M8.7 14.5c.2 2 1.3 3.1 3 3.5',
  lumen: 'a:M12 1.8 14.6 9.4 22.2 12l-7.6 2.6L12 22.2l-2.6-7.6L1.8 12l7.6-2.6z',
  daze: 'l:M12 12a2 2 0 1 1 2 2.2c-3 .3-5.5-1.6-5.5-4.4C8.5 6.8 11 5 14 5c4 0 6.5 3 6.5 6.8C20.5 16.5 17 20 12 20c-4.5 0-8-2.8-8.5-7|b@5,6,1.6',
  none: 'a@12,12,7|b@12,12,3',
  sword: 'a:M20.5 3.5 19.5 8 10.5 17 7 13.5 16 4.5z|l:M5.5 12.5 11.5 18.5M8 16l-4 4',
  bow: 'l:M7 3v18M3 12h17M20 12l-3-2.3M20 12l-3 2.3|a:M7 3c10 1.5 12.5 7 12.5 9S17 19.5 7 21c6.5-3.2 8.5-6 8.5-9S13.5 6.2 7 3z',
  focus: 'a@12,12,5.5|l:M2.5 14.5C7 6 17 3.5 21.5 9.5|b@20,8.3,1.7|w:M9 11c.5-1.3 1.5-2 3-2.1',
  glaive: 'l:M3.5 20.5 14 10|a:M12 4.5C17 2.5 21 5 21 10.5c-2.5-1.5-4.7-1-6.8 1.2L11 8.5c1.2-1.2 1.5-2.5 1-4z',
  glint: 'a:M12 2.5 20 7v10l-8 4.5L4 17V7z|w:M8 9.5 12 7l4 2.5',
  starseed: 'a:M12 2.5c4.5 1.7 7.5 5 7.5 9.3 0 4-2.6 7.3-7.5 9.7-4.9-2.4-7.5-5.7-7.5-9.7 0-4.3 3-7.6 7.5-9.3z|b:M12 8l1.3 2.9 3.1.9-3.1 1.1L12 16l-1.3-3.1-3.1-1.1 3.1-.9z',
  xp: 'a:M12 3l8 9h-4.5v8h-7v-8H4z',
  clock: 'b@12,12,8.5|l:M12 7v5.3l3.5 2.2',
  fang: 'a:M6.5 3.5h11c0 7-2.5 13-5.5 17-3-4-5.5-10-5.5-17z|w:M10 7c.2 3 .8 5.5 1.8 7.5',
  plate: 'a:M4 6l8-3 8 3v7c0 4-3.5 6.5-8 8-4.5-1.5-8-4-8-8z|l:M4 11h16M12 3v18',
  heart: 'a:M12 20.5C5.5 16 3 12.5 3 9a4.5 4.5 0 0 1 9-1.2A4.5 4.5 0 0 1 21 9c0 3.5-2.5 7-9 11.5z',
  gem: 'a:M7.5 3.5h9L21 9.5 12 21 3 9.5z|l:M3 9.5h18M9 9.5l3 11.5 3-11.5',
  spore: 'a@12,13.5,6.5|b@9.5,12,1.5|b@14.3,14.5,1.3|l:M12 7V3.5M7.5 8.5 5.5 6M16.5 8.5l2-2.5',
  ore: 'a:M3.5 17 7 8l6-3.5 6.5 5L20.5 17 14 20.5 7 20z|l:M7 8l5 5 7.5-3.5M12 13l2 7.5',
  filament: 'l:M4 20C8 20 5 12 10 12s2-8 10-8|b@4.5,19.5,1.8|a@19.5,4.5,2.2',
  ingot: 'a:M6 9h12l3.5 8.5h-19z|b:M6 9h12l-2-3.5H8z',
  scale: 'a:M12 2.5c5 3.5 8 7 8 11a8 8 0 0 1-16 0c0-4 3-7.5 8-11z|l:M7 12.5c3 2.5 7 2.5 10 0M8.5 16.5c2.2 1.6 4.8 1.6 7 0',
  oil: 'a:M7.5 9.5h9L18.5 13v7.5h-13V13z|b:M9.5 4h5v5.5h-5z',
  shard: 'a:M14 2l5.5 8.5L14 22 5.5 15 8 6z|l:M8 6l6 16M19.5 10.5 5.5 15',
  fish: 'a:M2.5 12C6 7 12 6 16.5 10.5L21.5 7v10l-5-3.5C12 18 6 17 2.5 12z|k@7.5,11,1.1',
  core: 'a@12,12,8|b@12,12,3.5|l:M12 4v4.5M12 15.5V20M4 12h4.5M15.5 12H20',
  leaf: 'a:M4.5 19.5C3 10 9 4 20 4c0 11-6 17-15.5 15.5z|l:M4.5 19.5 14.5 9.5',
  dust: 'a@8,15.5,3.6|a@16,16,2.6|a@13,8.5,3|b@19,8,1.5|b@6,7.5,1.6',
  star: 'a:M12 2.5l2.8 6.2 6.7.7-5 4.5 1.4 6.6L12 17.1l-5.9 3.4 1.4-6.6-5-4.5 6.7-.7z',
  drop: 'a:M12 3l5 9.5a5.7 5.7 0 1 1-10 0z|l:M12 3V1.5',
  crown: 'a:M4 19 2.5 8 8 12l4-7.5L16 12l5.5-4L20 19z',
  moon: 'a:M19.5 14.5A8.3 8.3 0 0 1 9.5 4.5a8.3 8.3 0 1 0 10 10z',
  storm: 'b:M7 14a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.2A3.5 3.5 0 0 1 17 14z|a:M13 11.5 9 17.5h2.8L10.5 22l5-6.5h-2.8l1.5-4z',
  phial: 'b:M9.5 3h5v5.5L18.5 16a3.5 3.5 0 0 1-3 5h-7a3.5 3.5 0 0 1-3-5l4-7.5z|a:M7.5 14h9l1.5 3a2.5 2.5 0 0 1-2.5 3.5h-7A2.5 2.5 0 0 1 6 17z',
  root: 'a:M9 7c5.5-2 9 .8 9 5 0 3.5-3.8 6-6 9.5C10 18 6 15.5 6 11.5 6 9.3 7.2 7.6 9 7z|l:M12 6.5V3M12 6 8.5 3.5M12 6l3.5-2.5',
  posy: 'l:M8.5 11 12 17M15.5 11 12 17|a@8,8,3.2|a@16,8,3.2|b@12,6,2.6|a:M9 16h6l-1 5.5h-4z',
  pot: 'a:M4.5 10h15v5a6 6 0 0 1-6 6h-3a6 6 0 0 1-6-6z|l:M2.5 10h19M9 7c-1-1.2 1-2 0-3.5M14.5 7c-1-1.2 1-2 0-3.5',
  mist: 'l:M4 7.5h12M7 12h13M3.5 16.5h13M9 21h9',
  mushroom: 'b:M9.5 12h5l1 9h-7z|a:M3 12.5C3 7 7 3.5 12 3.5s9 3.5 9 9z|b@8.5,8.7,1.5|b@14.8,8.5,1.2',
  float: 'a@12,12,6.5|b:M5.6 11h12.8a6.5 6.5 0 0 0-12.8 0z|l:M12 5.5V2.5M12 18.5v3',
  lamp: 'l:M12 2v3M8.5 21.5h7|a:M8 5h8l2 9-2.5 5.5h-7L6 14z|b:M12 9c1.5 1.6 2.2 2.7 2.2 3.8a2.2 2.2 0 0 1-4.4 0c0-1.1.7-2.2 2.2-3.8z',
  wheat: 'l:M12 21.5V9|a:M12 2.5c2 2 2 4.3 0 6.3-2-2-2-4.3 0-6.3zM6.5 7c2.8.2 4.5 1.8 4.8 4.7C8.5 11.5 6.8 9.9 6.5 7zM17.5 7c-2.8.2-4.5 1.8-4.8 4.7 2.8-.2 4.5-1.8 4.8-4.7zM6.5 13c2.8.2 4.5 1.8 4.8 4.7-2.8-.2-4.5-1.8-4.8-4.7zM17.5 13c-2.8.2-4.5 1.8-4.8 4.7 2.8-.2 4.5-1.8 4.8-4.7z',
  egg: 'a:M12 3c4 0 7 5.7 7 10.5a7 7 0 0 1-14 0C5 8.7 8 3 12 3z|w:M8.5 11c.4-1.9 1.2-3.3 2.3-4.2',
  honey: 'a:M12 3l5 3v5.5l-5 3-5-3V6zM7 11.5l5 3V20l-5 2-4-2.5V14zM17 11.5l4 2.5v5.5L17 22l-5-2v-5.5z',
  stew: DISH + '|l:M8.5 8.5c-1-1.3 1-2.2 0-3.7M12.5 8.5c-1-1.3 1-2.2 0-3.7M16.5 8.5c-1-1.3 1-2.2 0-3.7',
  bread: 'a:M3 12c0-3.8 4-6.5 9-6.5s9 2.7 9 6.5c0 1.3-.7 2.2-1.7 2.7V19H4.7v-4.3C3.7 14.2 3 13.3 3 12z|l:M8.5 9l-1 3M12.5 8.5l-1 3M16.5 9l-1 3',
  curry: 'a@8.5,9.5,2.8|b@14.5,9,2.6|' + DISH,
  pear: 'a:M12 5.5c2.3 0 3.2 1.8 3.4 3.8.3 2.5 3.1 3.9 3.1 7.2a6.5 6.5 0 0 1-13 0c0-3.3 2.8-4.7 3.1-7.2.2-2 1.1-3.8 3.4-3.8z|l:M12 5.5c0-1.5.8-2.6 2-3',
  feast: 'b@7.5,9,2.5|a@12.2,7,2.9|b@16.8,9,2.4|' + DISH,
  berry: 'a@8.5,15,4.3|a@15.5,15,4.3|a@12,9.5,4.3|l:M12 5.3c0-1.5.8-2.4 2.2-3',
  nut: 'a:M5 11c0 5.5 3 9.5 7 10.5 4-1 7-5 7-10.5z|b:M4 11c0-4 3.5-6.5 8-6.5s8 2.5 8 6.5z',
  lotus: 'a:M3.5 10c4 .5 7 3.5 8.5 8.5-4.8-.5-7.8-3.5-8.5-8.5zM20.5 10c-4 .5-7 3.5-8.5 8.5 4.8-.5 7.8-3.5 8.5-8.5z|b:M12 4c3 3.5 3 10 0 14.5C9 14 9 7.5 12 4z',
  pepper: 'a:M8.5 7.5C15 6 19 10 17.5 15c-1 3.5-4.5 5.5-9 6 2-2.5 2.5-4.5 1.3-7-1-2-2-4-1.3-6.5z|l:M10 7.3C9.5 5 8.3 3.8 6.5 3.5',
  mint: 'a:M12 21.5c-5.5-2.5-8-6-8-10C4 8 6 5 9 3c1 2.3 2 3.5 3 4 1-.5 2-1.7 3-4 3 2 5 5 5 8.5 0 4-2.5 7.5-8 10z|l:M12 8.5v12',
  scroll: 'b:M5 4.5h12.5V17H20v2.5H8A3 3 0 0 1 5 17z|l:M8 8.5h6.5M8 12h6.5',
  chime: 'a:M5 9h14l-2 9H7z|l:M8 9a4 4 0 0 1 8 0M12 18v3.5',
  check: 'l:M4.5 12.5 10 18 19.5 6.5',
  close: 'l:M6 6l12 12M18 6 6 18',
  lock: 'l:M8 11V8a4 4 0 0 1 8 0v3|a:M5 11h14v9.5H5z',
  next: 'l:M9 5l7 7-7 7',
  hone: 'a:M3 16.5 16 9l5 3-13 8z|l:M4 9.5 13.5 4M7 11l6-3.5',
  print: 'k:M8 13.5c2.2-2 5.8-2 8 0 2 2 1.2 5.5-1.3 5.5-1.2 0-1.7-.6-2.7-.6s-1.5.6-2.7.6C6.8 19 6 15.5 8 13.5z|k@6.3,10.5,1.7|k@10,7.5,1.9|k@14,7.5,1.9|k@17.7,10.5,1.7',
  flame: 'a:M12 2c.7 4 5.5 6.5 5.5 12a5.5 5.5 0 0 1-11 0C6.5 10 10.5 7.5 12 2z|b:M12 12.5c1.4 1.4 2 2.3 2 3.5a2 2 0 0 1-4 0c0-1.2.6-2.1 2-3.5z',
  slate: 'a:M3.5 4h17v13h-17z|b:M6 6.5h5v4H6z|b:M13 8h5v5h-5z|l:M7 17v4M17 17v4',
  book: 'a:M4 4.5h7a2 2 0 0 1 1 .5 2 2 0 0 1 1-.5h7V19h-7l-1 1.5L11 19H4z|l:M12 5v15M6.5 8.5h3M6.5 12h3M14.5 8.5h3M14.5 12h3',
  bench: 'a:M3 7h13c3 0 5 1 5.5 3-2.5.5-4 1.5-5 3.5V16H19v4H6v-4h2.5v-2.5C8 11 5.5 9.5 3 9z',
  coat: 'a:M8 3.5h8l5 4-2.5 4L17 10.5V21H7V10.5L5.5 11.5 3 7.5z|l:M12 7v14M8 3.5c1 2.3 7 2.3 8 0',
  crest: 'a:M5 20v-7a7 7 0 0 1 14 0v7h-4.5v-5h-5v5z|l:M12 6V2.5',
  mantle: 'a:M8 3.5h8l5 5-3 3.5-1-1V21H7V11l-1 1-3-3.5z|l:M12 5v16',
  treads: 'a:M8 3h6v10c3 .5 6 2 6.5 6H8z|l:M8 19v2h12.5v-2M8 8h6',
  belt: 'a:M2.5 9h19v6h-19z|b:M9 7.5h6v9H9z|l:M12 10v4',
  hand: 'a:M7 20c-3-3-4-6-4-7.5 1.5-1 3 0 4 1.5V5.5a1.5 1.5 0 0 1 3 0V11 4a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4.5a1.5 1.5 0 0 1 3 0V15c0 3-1.5 5-3 6z',
};
const _glyph = Object.create(null);
function glyph(key) {
  if (_glyph[key] !== undefined) return _glyph[key];
  const src = GL[key];
  if (!src) return (_glyph[key] = null);
  let m = '';
  for (const p of src.split('|')) {
    const at = p.indexOf('@');
    if (at === 1) { const v = p.slice(2).split(','); m += '<circle class="' + p[0] + '" cx="' + v[0] + '" cy="' + v[1] + '" r="' + v[2] + '"/>'; }
    else m += '<path class="' + p[0] + '" d="' + p.slice(2) + '"/>';
  }
  return (_glyph[key] = m);
}
/** Inline SVG. Unknown keys become a disc with the first letter of `name`. */
function icon(key, color, name) {
  const m = glyph(key) || '<circle class="a" cx="12" cy="12" r="9"/><text class="t" x="12" y="15.3" text-anchor="middle">' +
    esc(String(name || key || '?').trim().charAt(0).toUpperCase() || '?') + '</text>';
  return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"' + (color ? ' style="--ic:' + esc(color) + '"' : '') + '>' + m + '</svg>';
}
function itemIcon(id) {
  const it = ITEMS[id];
  return it ? icon(it.icon, ELEMENTS[it.icon] ? ELEMENTS[it.icon].color : rar(it.rarity), it.name) : icon('gem', '#b9b4ac', id);
}
const itemName = (id) => (ITEMS[id] ? ITEMS[id].name : refInfo(id).name);
const elIcon = (e) => icon(TOLLS[e] || ELEMENTS[e] ? e : 'none', e === 'daze' ? TOLLS.daze.color : elColor(e));

// -----------------------------------------------------------------------------
// 3. THE BEAST ON PAPER: side views drawn on canvas from BEASTS[id].rig / parts / palette
// -----------------------------------------------------------------------------
// A drawing is a list of layers; a layer is a list of simple shapes in metres (x = forward, y = up, feet at 0):
//   c: chain of discs [x, y, r] joined into a limb   p: closed polygon   l: open line of width w     n: no ink edge (detail)
const LAYERS = ['wing', 'far', 'tail', 'body', 'shell', 'neck', 'leg', 'front'];
const POSE = {            // lift of the spine above the hip, angle of neck / head / tail (rad, up positive), arch of the back
  thatchback: { up: 0.30, neck: -0.20, head: -0.32, tail: 0.10, arch: 0.18 },
  cairnram:   { up: 0.22, neck: 0.85, head: -0.42, tail: 0.55, arch: 0.05 },
  skulk:      { up: 0.12, neck: 0.06, head: -0.02, tail: 0.03, arch: 0.05 },
  kilnback:   { up: 0.35, neck: 0.28, head: -0.12, tail: -0.22, arch: 0.05 },
  hushwing:   { up: 0.35, neck: 0.30, head: -0.12, tail: -0.10, arch: 0.10 },
  stilter:    { up: 0.40, neck: 0, head: 0, tail: 0, arch: 0.12 },
  hollowhart: { up: 0.20, neck: 1.02, head: -0.38, tail: 0.42, arch: 0.02 },
};
const INKC = '#2a2440';
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), f = (v) => clamp(Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1)), 0, 255);
  return '#' + ((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1);
}
const _anat = Object.create(null);
/** Build (once) the drawing and the 2D part capsules of a beast. */
function anatomy(id) {
  if (_anat[id]) return _anat[id];
  const d = BEASTS[id], R = d.rig, P = d.palette, q = POSE[id] || POSE.cairnram;
  const lay = {}; for (const k of LAYERS) lay[k] = [];
  const chain = (L, pts, f, n) => { lay[L].push({ c: pts, f, n: !!n }); };
  const poly = (L, pts, f, s, n) => { lay[L].push({ p: pts, f, s: !!s, n: !!n }); };
  const line = (L, pts, w, f, s, n) => { lay[L].push({ l: pts, w, f, s: !!s, n: !!n }); };
  const dot = (L, x, y, r, f, n) => { lay[L].push({ c: [[x, y, r]], f, n: !!n }); };

  // --- spine
  let len = 0, top = 0;
  for (const s of R.spine) { len += s[0]; top = Math.max(top, s[2]); }
  const cy = R.hip + q.up, sp = [];
  let acc = 0;
  for (const s of R.spine) { const t = (acc + s[0] / 2) / len; sp.push([len / 2 - acc - s[0] / 2, cy + q.arch * Math.sin(Math.PI * t), s[2]]); acc += s[0]; }
  const s0 = sp[0], sN = sp[sp.length - 1];
  const bodyC = P.shell ? P.hide : P.hide;
  chain('body', sp, bodyC);
  chain('body', sp.map((p) => [p[0], p[1] - p[2] * 0.42, p[2] * 0.52]), P.belly, true);

  // --- neck and head
  const nk = [[s0[0] + s0[2] * 0.25, s0[1] + s0[2] * 0.28 * Math.sin(q.neck + 0.4), Math.min(s0[2] * 0.8, R.neck[0] ? R.neck[0][1] * 1.1 : 0.4)]];
  let nx = nk[0][0], ny = nk[0][1];
  for (const n of R.neck) { nx += Math.cos(q.neck) * n[0]; ny += Math.sin(q.neck) * n[0]; nk.push([nx, ny, n[1]]); }
  const hd = R.head, ha = q.head;
  if (hd.under) { nx = len * 0.12; ny = cy - top - hd.r * 0.15; }
  const hp = (u, v) => [nx + Math.cos(ha) * u - Math.sin(ha) * v, ny + Math.sin(ha) * u + Math.cos(ha) * v];   // head space: u ahead, v up
  if (!hd.under) {
    chain('neck', nk, P.hide);
    const a = hp(hd.r * 0.35, 0), b = hp(hd.len, -hd.r * 0.18);
    chain('neck', [[a[0], a[1], hd.r], [b[0], b[1], hd.r * (hd.jaw ? 0.58 : 0.8)]], P.hide);
    if (hd.jaw) line('neck', [hp(hd.len * 1.25, -hd.r * 0.4), hp(hd.len * 0.55, -hd.r * 0.45)], 0.05, INKC, false, true);
    const e = hp(hd.len * 0.42, hd.r * 0.42);
    dot('neck', e[0], e[1], Math.max(0.09, hd.r * 0.16), INKC, true); dot('neck', e[0], e[1], Math.max(0.06, hd.r * 0.11), P.eye, true);
  }

  // --- legs: near side is side +1
  const legs = {};
  for (const L of R.legs) {
    const near = L.side > 0, fore = L.at < 0.5, x = len / 2 - L.at * len, y = Math.min(R.hip, cy);
    let fx = x + (near ? 0.16 : -0.22) * R.stride * (fore ? 1 : -0.6);
    if (L.splay) fx = x + (fore ? 1 : -1) * (near ? 2.5 : 1.2);
    if (R.plan === 'moth') fx = x + (L.at < 0.2 ? 0.7 : L.at < 0.4 ? 0.05 : -0.8) + (near ? 0.12 : -0.12);
    if (R.gait === 'sprawl') fx = x + (near ? 0.35 : -0.3);
    const dx = fx - x, dy = -y + L.foot * 0.5, D = Math.min(Math.hypot(dx, dy), (L.upper + L.lower) * 0.995);
    const cosA = clamp((L.upper * L.upper + D * D - L.lower * L.lower) / (2 * L.upper * D), -1, 1);
    const bend = L.splay ? (fore ? 1 : -1) : R.plan === 'moth' ? (L.at < 0.4 ? 1 : -1) : L.bend;
    const a = Math.atan2(dy, dx) + Math.acos(cosA) * bend, kx = x + Math.cos(a) * L.upper, ky = y + Math.sin(a) * L.upper;
    const w = R.plan === 'stilter' ? 0.2 : R.plan === 'moth' ? 0.13 : L.foot * 0.62, c = P.leg || P.hide, col = near ? c : shade(c, 0.72), layer = near ? 'leg' : 'far';
    const ty = L.foot * 0.45, hipW = R.plan === 'stilter' || R.plan === 'moth' ? w * 1.3 : w * 1.7;
    chain(layer, [[x, y, hipW], [kx, ky, w * 1.12], [fx, ty + w * 0.3, w * 0.8]], col);
    if (R.plan === 'quadruped' || R.plan === 'shell') chain(layer, [[fx - L.foot * 0.25, ty, L.foot * 0.42], [fx + L.foot * 0.55, ty * 0.9, L.foot * 0.38]], P.hoof ? (near ? P.hoof : shade(P.hoof, 0.72)) : col);
    if (P.joint) { dot(layer, kx, ky, 0.32, P.joint); const u = clamp01((ky - 1.4) / Math.max(0.1, ky - ty)); dot(layer, kx + (fx - kx) * u, ky + (ty - ky) * u, 0.24, P.joint); }
    legs[L.id] = { x, y, kx, ky, fx };
  }

  // --- tail
  const T = R.tail, tl = [];
  let tx = sN[0] - sN[2] * 0.55, ty = sN[1] + sN[2] * 0.15, ta = Math.PI - q.tail;
  if (T.hang) { tx = -len * 0.16; ty = cy - top * 0.7; ta = -Math.PI / 2; }
  const tk = T.hang ? 0.78 : 1;
  tl.push([tx, ty, T.r0]);
  for (let i = 1; i <= T.n; i++) {
    if (!T.hang) ta += (id === 'hollowhart' ? 0.10 : id === 'hushwing' ? 0.05 : 0.03) * (i > T.n / 2 ? -1 : 1);
    tx += Math.cos(ta) * T.len * tk; ty = Math.max(T.r1 + 0.08, ty + Math.sin(ta) * T.len * tk);
    tl.push([tx, ty, T.r0 + (T.r1 - T.r0) * (i / T.n)]);
  }
  const tEnd = tl[tl.length - 1];

  // --- what makes each of them itself
  const F = {};                                  // 2D capsules of 'feature:<name>' bones
  const crest = (t, k) => { const i = clamp(t, 0, 1) * (sp.length - 1), a = Math.floor(i), b = Math.min(a + 1, sp.length - 1), f = i - a; return [sp[a][0] + (sp[b][0] - sp[a][0]) * f, sp[a][1] + (sp[b][1] - sp[a][1]) * f + (sp[a][2] + (sp[b][2] - sp[a][2]) * f) * k]; };
  if (id === 'thatchback') {
    chain('tail', tl, P.hide);
    const pts = [];
    for (let i = 0; i <= 18; i++) { const t = i / 18, c = crest(t * 1.12 - 0.06, 1); pts.push([c[0] + (0.5 - t) * 0.9, c[1] + (i % 2 ? 0.02 : 0.24) - Math.abs(t - 0.5) * 0.35]); }
    for (let i = 14; i >= 0; i--) { const t = i / 14, c = crest(t, 0.05); pts.push([c[0] + (0.5 - t) * 1.1, c[1] + (i % 2 ? -0.14 : 0.10)]); }
    poly('shell', pts, P.thatch);
    for (const t of [0.12, 0.42, 0.75]) { const c = crest(t, 0.72); dot('shell', c[0], c[1], 0.30, P.moss, true); dot('shell', c[0] - 0.32, c[1] - 0.05, 0.2, P.moss, true); }
    for (const t of [0.25, 0.58, 0.88]) { const c = crest(t, 0.95); dot('shell', c[0], c[1] + 0.05, 0.12, P.flower); }
    const s = crest(0.5, 1); line('shell', [[s[0], s[1]], [s[0] - 0.06, s[1] + 0.55], [s[0] + 0.05, s[1] + 0.95]], 0.08, '#6a4a34', true); dot('shell', s[0] + 0.05, s[1] + 1.1, 0.34, P.moss); dot('shell', s[0] + 0.32, s[1] + 0.92, 0.22, P.moss);
    for (const t of [0.2, 0.3]) { const c = crest(t, 0.95); poly('shell', [[c[0] - 0.1, c[1]], [c[0] + 0.05, c[1] + 0.6], [c[0] + 0.14, c[1]]], P.gall); }
    poly('front', [hp(hd.len * 0.35, hd.r * 1.05), hp(hd.len * 1.05, hd.r * 0.75), hp(hd.len * 1.62, -hd.r * 0.7), hp(hd.len * 1.35, -hd.r * 0.62), hp(hd.len * 0.7, hd.r * 0.05)], P.plate, false);
    const n = hp(hd.len * 1.32, -hd.r * 0.72); dot('neck', n[0], n[1], 0.14, P.nose);
    for (const k of ['foreL', 'foreR']) for (let i = 0; i < 3; i++) { const L = legs[k]; poly(k === 'foreL' ? 'leg' : 'far', [[L.fx + 0.05 + i * 0.16, 0.36], [L.fx + 0.62 + i * 0.17, 0.02], [L.fx + 0.2 + i * 0.17, 0.12]], P.claw); }
    const a = hp(hd.len * 0.6, hd.r * 0.6), b = hp(hd.len * 1.35, -hd.r * 0.1); F.plate = [a[0], a[1], b[0], b[1]];
  } else if (id === 'cairnram') {
    chain('tail', tl, P.fleece);
    const fl = [[0.62, 0.25, 0.62], [0.05, 0.42, 0.72], [-0.65, 0.15, 0.62], [0.95, -0.35, 0.55], [0.2, -0.45, 0.62], [-0.5, -0.45, 0.5]];
    for (const f of fl) dot('shell', s0[0] + f[0] * 0.95, s0[1] + f[1] * 0.95, f[2], P.fleece);
    chain('shell', fl.map((f) => [s0[0] + f[0] * 0.9, s0[1] + f[1] * 0.9, f[2] * 0.86]), P.fleece, true);
    for (let i = 0; i < 7; i++) { const c = crest(i / 6, 0.72), w = 0.42; poly('front', [[c[0] - w, c[1] - 0.12], [c[0] - w * 0.5, c[1] + 0.52], [c[0] + w * 0.75, c[1] + 0.42], [c[0] + w, c[1] - 0.12]], i % 2 ? P.plate : shade(P.plate, 1.18)); }
    const hx = hp(hd.len * 0.12, hd.r * 0.75), spi = [];
    for (let i = 0; i <= 26; i++) { const t = i / 26, a = 1.9 + t * 5.6, r = 0.92 - t * 0.5; spi.push([hx[0] - 0.35 + Math.cos(a) * r, hx[1] - 0.05 + Math.sin(a) * r, 0.23 - t * 0.14]); }
    chain('front', spi, P.horn);
    for (let i = 3; i < 24; i += 4) dot('front', spi[i][0], spi[i][1], spi[i][2] * 0.62, P.band, true);
    const b = hp(hd.len * 0.75, -hd.r * 0.7); poly('neck', [[b[0] - 0.2, b[1] + 0.1], [b[0] - 0.05, b[1] - 0.45], [b[0] + 0.18, b[1] + 0.1]], P.fleece);
    F.horns = [hx[0] - 0.95, hx[1] + 0.35, hx[0] + 0.25, hx[1] + 0.25];
  } else if (id === 'skulk') {
    const up = [], dn = [];
    for (let i = 1; i < tl.length; i++) { const k = Math.sin((i / (tl.length - 0.4)) * Math.PI) * T.paddle; up.push([tl[i][0], tl[i][1] + tl[i][2] + k * 0.75]); dn.unshift([tl[i][0], Math.max(0.05, tl[i][1] - tl[i][2] - k * 0.35)]); }
    poly('tail', [[tl[0][0], tl[0][1] + 0.4]].concat(up, [[tEnd[0] - 0.5, tEnd[1] + 0.15]], dn), shade(P.spot, 0.72), true);
    chain('tail', tl, P.hide);
    for (let i = 0; i < 9; i++) { const c = crest(i / 8, 0.45 - (i % 3) * 0.16); dot('body', c[0], c[1], 0.11 + (i % 2) * 0.05, P.spot, true); }
    for (let i = 0; i < 5; i++) { const c = crest(0.1 + i * 0.2, 0.92); poly('body', [[c[0] - 0.12, c[1]], [c[0], c[1] + 0.34], [c[0] + 0.13, c[1]]], P.gall); }
    for (let i = 0; i < 3; i++) { const x = nk[0][0] + 0.1 - i * 0.1, y = ny + 0.35; line('front', [[x, y], [x - 0.35 - i * 0.12, y + 0.75 - i * 0.32], [x - 0.85 - i * 0.1, y + 0.95 - i * 0.55]], 0.13, P.frill, true); }
    for (let i = 0; i < 3; i++) { const e = hp(hd.len * (0.35 + i * 0.17), hd.r * 0.55); dot('neck', e[0], e[1], 0.09, P.eye); }
    line('neck', [hp(hd.len * 1.32, -hd.r * 0.12), hp(hd.len * 0.7, -hd.r * 0.36), hp(-0.1, -hd.r * 0.18)], 0.07, P.mouth, true, true);
    const b = hp(hd.len * 0.4, hd.r * 0.85), t = [b[0] + 1.75, b[1] + 1.05];
    line('front', [b, [b[0] + 0.25, b[1] + 1.35], [b[0] + 1.25, b[1] + 1.75], t], 0.1, P.hide, true);
    dot('front', t[0], t[1] - 0.18, 0.34, P.lure); dot('front', t[0], t[1] - 0.18, 0.16, '#ffffff', true);
    F.lure = [t[0], t[1] - 0.18, t[0], t[1] - 0.18];
  } else if (id === 'kilnback') {
    const cx = 0, w = len * 0.5 + 0.55, by = cy - 0.55, h = 2.35, arc = [];
    for (let i = 0; i <= 20; i++) { const a = Math.PI * (i / 20); arc.push([cx + Math.cos(a) * w, by + Math.sin(a) * h]); }
    poly('shell', [[cx + w + 0.18, by - 0.28]].concat(arc, [[cx - w - 0.18, by - 0.28]]), P.shell);
    for (let r = 1; r < 4; r++) { const y = by + (h * r) / 4.2, hw = w * Math.sqrt(Math.max(0, 1 - Math.pow((y - by) / h, 2))); line('shell', [[cx - hw + 0.08, y], [cx + hw - 0.08, y]], 0.05, shade(P.shell, 0.6), false, true);
      for (let i = -3; i <= 3; i++) { const x = cx + i * 0.8 + (r % 2 ? 0.4 : 0); if (Math.abs(x) < hw - 0.25) line('shell', [[x, y], [x, y - h / 4.2]], 0.05, shade(P.shell, 0.6), false, true); } }
    line('shell', [[cx + 0.9, by + 0.2], [cx + 0.55, by + 0.8], [cx + 0.8, by + 1.2], [cx + 0.35, by + 1.75]], 0.09, P.crack, false, true);
    line('shell', [[cx - 1.1, by + 0.1], [cx - 0.8, by + 0.7], [cx - 1.15, by + 1.1]], 0.09, P.crack, false, true);
    for (const x of [-0.75, 0.55]) { const y = by + h * 0.93; poly('shell', [[cx + x - 0.33, y - 0.2], [cx + x - 0.26, y + 0.85], [cx + x + 0.26, y + 0.85], [cx + x + 0.33, y - 0.2]], P.glaze); line('shell', [[cx + x - 0.34, y + 0.85], [cx + x + 0.34, y + 0.85]], 0.16, P.vent); }
    poly('shell', [[cx - 0.2, by + h - 0.05], [cx - 0.08, by + h + 0.5], [cx + 0.12, by + h - 0.05]], P.gall);
    poly('front', [hp(hd.len * 0.95, hd.r * 0.45), hp(hd.len * 1.55, -hd.r * 0.25), hp(hd.len * 1.38, -hd.r * 0.72), hp(hd.len * 0.92, -hd.r * 0.55)], P.beak);
    for (let i = 0; i < 3; i++) line('front', [hp(hd.len * (0.7 + i * 0.12), -hd.r * 0.7), hp(hd.len * (0.6 + i * 0.12), -hd.r * 1.5)], 0.06, '#e6e0d6', false);
    chain('tail', tl, P.hide);
    dot('tail', tEnd[0] - 0.35, tEnd[1] + 0.1, T.club * 0.75, P.slag); dot('tail', tEnd[0] - 0.8, tEnd[1] + 0.45, 0.32, P.slag); dot('tail', tEnd[0] + 0.05, tEnd[1] + 0.62, 0.28, P.slag);
    line('tail', [[tEnd[0] - 0.7, tEnd[1] + 0.8], [tEnd[0] - 0.95, tEnd[1] + 1.12], [tEnd[0] - 1.2, tEnd[1] + 0.75]], 0.09, '#f4efe6', true);
    F.vents = [cx - 0.75, by + h + 0.4, cx + 0.55, by + h + 0.4];
  } else if (id === 'hushwing') {
    const rx = s0[0] - 0.35, ry = s0[1] + 0.7;
    const front = [[rx, ry], [rx + 1.1, ry + 2.6], [rx + 2.0, ry + 5.0], [rx + 1.2, ry + 5.9], [rx - 0.6, ry + 5.2], [rx - 1.9, ry + 3.6], [rx - 1.7, ry + 1.4]];
    const hind = [[rx - 0.6, ry - 0.1], [rx - 1.4, ry + 2.2], [rx - 3.2, ry + 3.9], [rx - 4.5, ry + 3.5], [rx - 4.7, ry + 1.9], [rx - 3.4, ry + 0.3]];
    const off = (a, x, y) => a.map((p) => [p[0] + x, p[1] + y]);
    poly('wing', off(hind, -0.45, 0.35), shade(P.wing2, 0.75), true); poly('wing', off(front, 0.75, 0.25), shade(P.wing, 0.78), true);
    poly('wing', hind, P.wing2, true); poly('wing', front, P.wing, true);
    for (const p of [[front[2], front[4]], [front[1], front[5]], [front[0], front[3]]]) line('wing', [p[0], p[1]], 0.07, P.ruff, false, true);
    dot('wing', rx - 3.1, ry + 2.3, 0.72, P.eyespot); dot('wing', rx - 3.1, ry + 2.3, 0.36, P.eye, true); dot('wing', rx - 2.95, ry + 2.5, 0.12, '#ffffff', true);
    for (let i = 1; i < 4; i++) { const c = crest(0.3 + i * 0.22, 0); line('body', [[c[0], c[1] + 0.7], [c[0] - 0.08, c[1] - 0.7]], 0.2, P.belly, false, true); }
    for (let i = 0; i < 6; i++) { const a = -1.7 + i * 0.68; dot('neck', nk[0][0] + 0.15 + Math.cos(a) * 0.42, nk[0][1] + 0.05 + Math.sin(a) * 0.72, 0.4, P.ruff); }
    chain('neck', [[nk[0][0] + 0.1, nk[0][1] - 0.5, 0.42], [nk[0][0] + 0.15, nk[0][1] + 0.6, 0.42]], P.ruff, true);
    dot('front', nx + 0.35, ny + 0.02, hd.r * 0.92, P.hide); const e = hp(hd.len * 0.62, hd.r * 0.12); dot('front', e[0], e[1], 0.27, P.eye, true); dot('front', e[0] + 0.08, e[1] + 0.1, 0.07, '#ffffff', true);
    for (const o of [0, -0.28]) { const a = hp(0.15 + o, hd.r * 0.8), m = [a[0] + 0.55, a[1] + 1.0], t = [a[0] + 1.45, a[1] + 1.5]; line('front', [a, m, t], 0.1, P.antenna, true); for (let i = 1; i < 6; i++) { const k = i / 6, x = a[0] + 1.4 * k * k + 0.2 * k, y = a[1] + 1.62 * k - 0.1 * k * k; line('front', [[x, y], [x - 0.22, y + 0.3]], 0.05, P.antenna, false); } }
    line('tail', tl.map((p) => [p[0], p[1]]), 0.12, P.streamer, true); line('tail', tl.map((p, i) => [p[0] + 0.1, p[1] - i * 0.11]), 0.12, shade(P.streamer, 0.85), true);
    const a = hp(0.2, hd.r * 0.8); F.antennae = [a[0] + 0.1, a[1] + 0.3, a[0] + 1.2, a[1] + 1.35];
  } else if (id === 'stilter') {
    poly('shell', [[0.7, cy + top * 0.8], [0.35, cy + top + 1.5], [-0.5, cy + top + 2.1], [-1.5, cy + top + 1.4], [-1.25, cy + top * 0.8]], P.sail, true);
    for (const x of [0.25, -0.35, -0.9]) line('shell', [[x, cy + top * 0.9], [x - 0.25, cy + top + 1.4]], 0.05, shade(P.sail, 0.7), false, true);
    dot('shell', -0.2, cy + top * 0.98, 0.24, P.gall);
    chain('far', [[nx, ny, hd.r * 1.12]], P.joint); chain('front', [[nx, ny, hd.r * 1.12]], P.joint); dot('front', nx, ny, hd.r * 0.88, P.eye, true); dot('front', nx + 0.14, ny - 0.12, hd.r * 0.42, P.iris, true); dot('front', nx + 0.25, ny + 0.05, 0.13, '#ffffff', true);
    chain('tail', tl, P.tail); dot('tail', tEnd[0], tEnd[1] - 0.1, T.weight * 0.85, P.weight); poly('tail', [[tEnd[0] - 0.35, tEnd[1] + 0.2], [tEnd[0], tEnd[1] + 1.05], [tEnd[0] + 0.35, tEnd[1] + 0.2]], P.weight);
  } else if (id === 'hollowhart') {
    const plume = tl.map((p, i) => [p[0], p[1], 0.3 + Math.sin((i / (tl.length - 1)) * Math.PI) * T.plume * 0.62]);
    chain('tail', plume, P.tail); chain('tail', plume.map((p) => [p[0], p[1], p[2] * 0.5]), '#ffffff', true);
    for (let i = 0; i < 9; i++) { const t = i / 8, b = nk[0], x = b[0] + (nx - b[0]) * t - 0.15, y = b[1] + (ny - b[1]) * t; poly('neck', [[x + 0.3, y + 0.35], [x - 0.95 - (1 - t) * 0.35, y + 0.5 + t * 0.35], [x - 0.1, y - 0.45]], i % 2 ? P.mane : shade(P.mane, 0.8)); }
    chain('neck', nk.map((p) => [p[0] + 0.1, p[1], p[2] * 0.72]), P.hide);
    let last = null;
    [[0.05, 0.4], [0.22, -0.1], [0.38, 0.5], [0.55, 0.1], [0.72, 0.55], [0.92, 0.05]].forEach((s, i) => { const c = crest(s[0], s[1]); if (last) line('body', [last, c], 0.03, P.star, false, true); dot('body', c[0], c[1], 0.07 + (i % 2) * 0.04, P.star, true); last = c; });
    const c = hp(-0.15, hd.r + 1.32), r = 1.22, ring = [];
    lay.wing.push({ c: [[c[0], c[1], r]], f: P.window, n: false });
    for (const s of [[-0.4, 0.4], [0.35, 0.6], [0.1, -0.3], [0.62, -0.1], [-0.65, -0.2], [-0.1, 0.8]]) dot('wing', c[0] + s[0], c[1] + s[1], 0.05, P.star, true);
    for (let i = 0; i <= 30; i++) { const a = -Math.PI / 2 + 0.22 + ((Math.PI * 2 - 0.44) * i) / 30, g = Math.abs(i - 15) < 1 ? 0 : 1; ring.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, 0.17 - Math.abs(15 - Math.abs(i - 15)) * 0.005 * g]); }
    chain('front', ring.slice(0, 14), P.antler); chain('front', ring.slice(17), P.antler);
    for (const a of [0.1, 0.75, 2.4, 3.05]) line('front', [[c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r], [c[0] + Math.cos(a) * (r + 0.55), c[1] + Math.sin(a) * (r + 0.55) + 0.18]], 0.17, P.antler, false);
    const ear = hp(0, hd.r * 0.6); poly('front', [[ear[0] - 0.1, ear[1]], [ear[0] - 0.62, ear[1] + 0.28], [ear[0] - 0.12, ear[1] + 0.3]], P.hide);
    F.antlers = [c[0] - 0.75, c[1], c[0] + 0.75, c[1]];
  }

  // --- 2D capsules of the hit parts
  const caps = {};
  for (const p of d.parts) {
    let a = null, r = p.r * 0.9;
    const b = p.bone;
    if (b.indexOf('feature:') === 0) a = F[b.slice(8)] || [0, cy, 0, cy];
    else if (b === 'head') { if (hd.under) a = [nx, ny, nx, ny]; else { const u = hp(0.1, 0), v = hp(hd.len * 0.95, -hd.r * 0.15); a = [u[0], u[1], v[0], v[1]]; } }
    else if (b === 'neck') a = [nk[0][0], nk[0][1], (nk[0][0] + nx) / 2, (nk[0][1] + ny) / 2];
    else if (b === 'chest') a = [s0[0] + 0.2, s0[1] - 0.1, s0[0] - 0.35, s0[1] - 0.1];
    else if (b === 'back') { const k = p.len * 0.42, m = sp[Math.floor(sp.length / 2)], y = P.shell ? m[1] + 0.55 : P.sail ? cy + top + 1.15 : m[1] + m[2] * 0.6; a = P.sail ? [0, y - 0.35, -0.7, y + 0.35] : [k, y, -k, y]; r *= P.shell ? 0.62 : 0.62; }
    else if (b === 'belly') { const k = p.len * 0.38, m = sp[Math.floor(sp.length / 2)], y = P.sail ? m[1] : m[1] - m[2] * 0.42; a = [k, y, -k, y]; r *= P.sail ? 0.72 : 0.55; }
    else if (b === 'rump') a = [sN[0] + (id === 'hushwing' ? 1.1 : 0.15), sN[1], sN[0] - 0.25, sN[1]];
    else if (b === 'tail') { const i = Math.max(1, Math.round((tl.length - 1) * (T.weight ? 0.62 : 0.35))); a = [tl[i][0], tl[i][1], tEnd[0], tEnd[1]]; r = Math.max(0.3, r * 0.75); }
    else if (b === 'wingL') a = [s0[0] + 0.1, s0[1] + 2.4, s0[0] + 0.55, s0[1] + 5.2];
    else if (b === 'wingR') a = [s0[0] - 2.4, s0[1] + 2.0, s0[0] - 3.9, s0[1] + 3.6];
    else { const L = legs[b] || legs.legL1 || legs.foreL; if (id === 'hushwing') a = [legs.legL1.fx, 0.55, legs.legL3.fx, 0.55]; else if (L) a = P.joint ? [L.kx + (L.fx - L.kx) * 0.45, L.ky * 0.55, L.fx, 0.5] : [L.kx, L.ky, L.fx, p.r]; }
    caps[p.id] = [a[0], a[1], a[2], a[3], Math.max(0.2, r)];
  }

  // --- bounds
  let x0 = 1e9, x1 = -1e9, y0 = 0, y1 = -1e9;
  const grow = (x, y, r) => { if (x - r < x0) x0 = x - r; if (x + r > x1) x1 = x + r; if (y + r > y1) y1 = y + r; };
  for (const k of LAYERS) for (const s of lay[k]) { if (s.c) for (const p of s.c) grow(p[0], p[1], p[2]); else for (const p of s.p || s.l) grow(p[0], p[1], s.w || 0); }
  return (_anat[id] = { lay, caps, x0: x0 - 0.15, x1: x1 + 0.15, y0: y0 - 0.12, y1: y1 + 0.15 });
}

function pathOf(ctx, pts, smooth, closed) {
  ctx.beginPath();
  if (!smooth || pts.length < 3) { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); if (closed) ctx.closePath(); return; }
  const n = pts.length;
  if (closed) {
    ctx.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
    ctx.closePath();
  } else {
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) { const a = pts[i], b = pts[i + 1], e = i === n - 2; ctx.quadraticCurveTo(a[0], a[1], e ? b[0] : (a[0] + b[0]) / 2, e ? b[1] : (a[1] + b[1]) / 2); }
  }
}
/** Fill a chain of discs; every piece is filled on its own so overlaps never cancel out. */
function fillChain(ctx, pts, o) {
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], ra = a[2] + o;
    ctx.beginPath(); ctx.arc(a[0], a[1], ra, 0, 6.2832); ctx.fill();
    if (i + 1 < pts.length) {
      const b = pts[i + 1], rb = b[2] + o, dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy) || 1, px = -dy / D, py = dx / D;
      ctx.beginPath(); ctx.moveTo(a[0] + px * ra, a[1] + py * ra); ctx.lineTo(b[0] + px * rb, b[1] + py * rb);
      ctx.lineTo(b[0] - px * rb, b[1] - py * rb); ctx.lineTo(a[0] - px * ra, a[1] - py * ra); ctx.closePath(); ctx.fill();
    }
  }
}
function drawShape(ctx, s, color, o) {
  if (s.c) { ctx.fillStyle = color; fillChain(ctx, s.c, o); return; }
  if (s.p) { pathOf(ctx, s.p, s.s, true); ctx.fillStyle = color; ctx.fill(); if (o > 0) { ctx.lineWidth = o * 2; ctx.strokeStyle = color; ctx.stroke(); } return; }
  pathOf(ctx, s.l, s.s, false); ctx.lineWidth = s.w + o * 2; ctx.strokeStyle = color; ctx.stroke();
}
/** Draw all layers. flat = one colour (silhouette) or null (palette + ink edges of `ink` metres). */
function drawBeast(ctx, A, flat, ink) {
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const k of LAYERS) {
    const L = A.lay[k];
    if (flat) { for (const s of L) if (!s.n) drawShape(ctx, s, flat, ink); continue; }
    // shapes of a layer are inked one after the other, so inner edges stay visible
    for (const s of L) { if (!s.n) drawShape(ctx, s, INKC, ink); drawShape(ctx, s, s.f, 0); }
  }
}
/**
 * Paint a beast on a canvas element, fitted to its CSS size.
 * o.mode: 'colour' | 'ink' | 'blot' | 'plan'    o.paint(part) -> { fill, label, alpha } | null colours the part capsules
 * o.hi: part id to ring    o.pad: css pixels
 */
function paintBeast(cv, id, o) {
  if (!cv || !BEASTS[id] || !cv.getContext) return false;
  const w = cv.clientWidth || +cv.dataset.w || 0, h = cv.clientHeight || +cv.dataset.h || 0;
  if (!w || !h) return false;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5), pw = Math.round(w * dpr), ph = Math.round(h * dpr);
  if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  const ctx = cv.getContext('2d');
  if (!ctx) return false;
  const A = anatomy(id), pad = o.pad === undefined ? 4 : o.pad;
  const k = Math.min((w - pad * 2) / (A.x1 - A.x0), (h - pad * 2) / (A.y1 - A.y0));
  const ox = (w - (A.x1 - A.x0) * k) / 2 - A.x0 * k, oy = h - (h - (A.y1 - A.y0) * k) / 2 + A.y0 * k;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, pw, ph);
  if (o.mode === 'blot') {
    // drawn very small, then blown up: a soft ink blot in every browser (no ctx.filter needed)
    const q = 0.13, sm = document.createElement('canvas');
    sm.width = Math.max(8, Math.round(w * q)); sm.height = Math.max(8, Math.round(h * q));
    const c2 = sm.getContext('2d');
    if (!c2) return false;
    c2.setTransform(k * q, 0, 0, -k * q, ox * q, oy * q);
    drawBeast(c2, A, o.color || '#3a3468', 0.12);
    const mid = document.createElement('canvas'), c3 = mid.getContext('2d'), e = Math.max(1, w * 0.012);
    mid.width = Math.max(8, Math.round(w * 0.4)); mid.height = Math.max(8, Math.round(h * 0.4));
    c3.imageSmoothingEnabled = ctx.imageSmoothingEnabled = true; c3.imageSmoothingQuality = ctx.imageSmoothingQuality = 'high';
    for (let i = 0; i < 6; i++) { const a = i * 1.0472; c3.globalAlpha = 0.34; c3.drawImage(sm, Math.cos(a) * e * 0.4, Math.sin(a) * e * 0.4, mid.width, mid.height); }
    for (let i = 0; i < 6; i++) { const a = i * 1.0472 + 0.5; ctx.globalAlpha = 0.3; ctx.drawImage(mid, Math.cos(a) * e * dpr * 0.6, Math.sin(a) * e * dpr * 0.6, pw, ph); }
    ctx.globalAlpha = 1;
    return true;
  }
  ctx.setTransform(k * dpr, 0, 0, -k * dpr, ox * dpr, oy * dpr);
  drawBeast(ctx, A, o.mode === 'ink' || o.mode === 'plan' ? o.color || INKC : null, o.mode === 'plan' ? 0 : 1.7 / k);
  if (o.paint) {
    if (o.mode === 'colour') { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(255,248,234,.42)'; ctx.fillRect(0, 0, pw, ph); ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(k * dpr, 0, 0, -k * dpr, ox * dpr, oy * dpr); }
    const labels = [];
    for (const p of BEASTS[id].parts) {
      const m = o.paint(p), c = A.caps[p.id];
      if (!m) continue;
      const cap = (f, o2) => { ctx.strokeStyle = f; ctx.lineWidth = (c[4] + o2) * 2; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[2] + 0.001, c[3]); ctx.stroke(); };
      if (o.mode !== 'plan') { ctx.globalAlpha = o.hi === p.id ? 1 : 0.72; cap(INKC, (o.hi === p.id ? 4.4 : 1.6) / k); if (o.hi === p.id) cap('#3fd0c0', 3 / k); }
      ctx.globalAlpha = m.alpha || (o.mode === 'plan' ? 1 : 0.86); cap(m.fill, o.mode === 'plan' ? 0.05 : 0); ctx.globalAlpha = 1;
      if (m.label) labels.push([(c[0] + c[2]) / 2 * k + ox, oy - (c[1] + c[3]) / 2 * k, m.label, o.hi === p.id]);
    }
    if (labels.length) {
      // number discs, pushed apart so that left and right limbs stay readable
      const r = clamp(h * 0.042, 8, 13);
      for (let n = 0; n < 8; n++) for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) { const a = labels[i], b = labels[j]; let dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy); if (D < 0.01) { dx = 1; D = 1; } if (D < r * 2.15) { const m = (r * 2.15 - D) / 2 / D; a[0] -= dx * m; a[1] -= dy * m; b[0] += dx * m; b[1] += dy * m; } }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 ' + (r * 1.15).toFixed(1) + "px Fredoka, 'Trebuchet MS', sans-serif";
      for (const l of labels) { const x = clamp(l[0], r + 1, w - r - 1), y = clamp(l[1], r + 1, h - r - 1); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fillStyle = l[3] ? '#3fd0c0' : '#fff8ea'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = INKC; ctx.stroke(); ctx.fillStyle = INKC; ctx.fillText(l[2], x, y + 0.5); }
    }
  }
  return true;
}

// -----------------------------------------------------------------------------
// 4. HUD: BUILD
// -----------------------------------------------------------------------------
const st = {
  built: false, root: null, layer: null, camera: null, clock: 0, vw: 1280, vh: 720,
  slowT: 0, miniT: 0, rectT: 0, rects: null,          // throttles (real seconds) and measured anchors
  toolT: 0, toolDur: 0, pendResult: null, pendT: 0, lastKey: '', lastAt: -99,
  touchHone: 0,
};
const hud = {};
const N_PRINTS = 12;
const TOLL_IDS = Object.keys(TOLLS);

function buildLayer() {
  const wicks = '<i>' + icon('flame', '#ffc83a') + '</i>';
  let prints = '', tolls = '', feed = '', floats = '';
  for (let i = 0; i < N_PRINTS; i++) prints += '<i>' + icon('print') + '</i>';
  for (const t of TOLL_IDS) tolls += '<span class="hh-toll" style="--tc:' + TOLLS[t].color + '" title="' + esc(TOLLS[t].name) + '">' + elIcon(t) + '</span>';
  for (let i = 0; i < TUNE.hud.feedMax; i++) feed += '<div class="hh-say"><span class="hh-say-ic"></span><span class="hh-say-tx"><b></b><small></small></span></div>';
  for (let i = 0; i < TUNE.hud.floatMax; i++) floats += '<span class="hf"></span>';
  const n = document.createElement('div');
  n.className = 'L-hunt';
  n.innerHTML =
    '<div class="hh-world" aria-hidden="true"><div class="hw-aim"><i></i><b></b></div>' + floats + '</div>' +
    '<div class="hh" aria-hidden="true">' +
      '<div class="hh-mini"><canvas></canvas><div class="hh-ring"><i>' + icon('flame', '#6ff2e0') + '</i></div></div>' +
      '<div class="hh-side">' +
        '<div class="hh-card"><div class="hh-top"><canvas class="hh-plan"></canvas><div class="hh-tt"><b class="hh-name"></b><span class="hh-beast"></span></div>' +
            '<div class="hh-clock">' + icon('clock', '#fff8ea') + '<b></b></div></div>' +
          '<div class="hh-row"><span class="hh-wicks">' + wicks.repeat(6) + '</span><span class="hh-cond"></span><span class="hh-wear">' + '<i></i>'.repeat(CONDITION.length) + '</span></div>' +
          '<div class="hh-trail"><div class="hh-prints">' + prints + '</div><span class="hh-lead"></span></div>' +
          '<div class="hh-gauge"><b></b><span class="hh-gbar"><i></i></span><small></small></div>' +
          '<div class="hh-tolls">' + tolls + '</div></div>' +
        '<div class="hh-feed">' + feed + '</div>' +
      '</div>' +
      '<div class="hh-kit">' +
        '<div class="hk-temper"><span class="hk-tn"></span><span class="hk-blade"><i class="hk-fill"></i><i class="hk-hone"></i>' + TUNE.temper.tiers.filter((t) => t.min > 0).map((t) => '<u style="left:' + t.min + '%"></u>').join('') + '</span><kbd>' + esc(HUNT_KEY_LABELS.hone) + '</kbd></div>' +
        '<div class="hk-belt"><span class="hk-side hk-prev"></span><span class="hk-cur"><svg class="hk-cast" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/></svg><span class="hk-ic"></span><b></b><kbd>' + esc(HUNT_KEY_LABELS.use) + '</kbd></span>' +
          '<span class="hk-side hk-next"></span><span class="hk-nm"></span><kbd class="hk-ck">' + esc(HUNT_KEY_LABELS.cycle) + '</kbd></div>' +
      '</div>' +
      '<div class="hh-touch"><button data-ht="use" aria-label="' + esc(TX.hud.use) + '"></button><button data-ht="next" aria-label="' + esc(TX.hud.cycle) + '">' + icon('next', '#fff8ea') + '</button>' +
        '<button data-ht="hone" aria-label="' + esc(TX.hud.hone) + '">' + icon('hone', '#fff8ea') + '</button></div>' +
    '</div>' +
    '<div class="hh-cur" role="status"><svg viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true"><path d="M4 7C60 2 90 10 150 5S250 9 296 4"/></svg><b></b><span></span></div>' +
    '<div class="hp" role="dialog" aria-modal="true"></div>';
  st.root.appendChild(n);
  st.layer = n;
  const q = (s) => n.querySelector(s), qa = (s) => Array.from(n.querySelectorAll(s));
  Object.assign(hud, {
    hh: q('.hh'), mini: q('.hh-mini'), miniCv: q('.hh-mini canvas'), ring: q('.hh-ring'), side: q('.hh-side'), card: q('.hh-card'),
    plan: q('.hh-plan'), name: q('.hh-name'), beast: q('.hh-beast'), clockBox: q('.hh-clock'), clock: q('.hh-clock b'), wicks: qa('.hh-wicks i'), cond: q('.hh-cond'), wear: q('.hh-wear'), wearPips: qa('.hh-wear i'),
    trail: q('.hh-trail'), prints: qa('.hh-prints i'), lead: q('.hh-lead'), gauge: q('.hh-gauge'), gName: q('.hh-gauge b'), gFill: q('.hh-gbar i'), gText: q('.hh-gauge small'), tollBox: q('.hh-tolls'), tolls: qa('.hh-toll'),
    kit: q('.hh-kit'), tName: q('.hk-tn'), tFill: q('.hk-fill'), tHone: q('.hk-hone'), temper: q('.hk-temper'), cur: q('.hk-cur'), curIc: q('.hk-ic'), curN: q('.hk-cur b'), cast: q('.hk-cast circle'), prev: q('.hk-prev'), next: q('.hk-next'), toolName: q('.hk-nm'),
    touchUse: q('[data-ht="use"]'), curtain: q('.hh-cur'), curB: q('.hh-cur b'), curS: q('.hh-cur span'), aim: q('.hw-aim'), aimB: q('.hw-aim b'), panel: q('.hp'),
  });
  feedRows.length = 0;
  for (const r of qa('.hh-say')) { feedRows.push({ el: r, ic: r.querySelector('.hh-say-ic'), b: r.querySelector('b'), s: r.querySelector('small'), t: 0, key: '' }); setShow(r, false); }
  floatPool.length = 0;
  for (const f of qa('.hf')) { floatPool.push({ el: f, on: false, x: 0, y: 0, z: 0, t: 0, dur: 1, jx: 0, rise: 40, scale: 1 }); setOp(f, 0); }
  setOp(hud.aim, 0);
  setShow(hud.hh, false);
  bindTouch(q('.hh-touch'));
}

/** Tool, next and hone as round buttons on touch screens (hunt.js owns the keyboard). */
function bindTouch(box) {
  box.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-ht]');
    if (!b || G.mode !== 'play') return;
    e.preventDefault();
    b.classList.add('down');
    const what = b.dataset.ht;
    if (what === 'use') H('useSelected');
    else if (what === 'next') { W('beltCycle', 1); st.slowT = 0; }
    else hone();
  });
  const up = (e) => { const b = e.target.closest && e.target.closest('[data-ht]'); if (b) b.classList.remove('down'); };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); box.addEventListener('pointerout', up);
  box.addEventListener('contextmenu', (e) => e.preventDefault());
}
/** hunt.js offers no hone() in its table: use one if it is there, else press its own key for it. */
function hone() {
  const h = hunt();
  if (h && typeof h.hone === 'function') { H('hone'); return; }
  try {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: HUNT_KEYS.hone, key: HUNT_KEY_LABELS.hone, bubbles: true }));
    window.dispatchEvent(new KeyboardEvent('keyup', { code: HUNT_KEYS.hone, key: HUNT_KEY_LABELS.hone, bubbles: true }));
  } catch (err) { /* very old browser: the Temperstone on the belt still works */ }
}

// ---- hunt feed (what just happened, at most feedMax lines) ---------------------
const feedRows = [];
function say(key, title, small, ic, color, dur) {
  if (!st.built || !title) return;
  let row = null;
  for (const r of feedRows) if (r.t > 0 && r.key === key) { row = r; break; }
  if (!row) { row = feedRows[0]; for (const r of feedRows) if (r.t < row.t) row = r; }
  row.key = key; row.t = dur || 3.6;
  row.ic.innerHTML = icon(ic || 'flame', color || '#ffc83a');
  setTxt(row.b, title); setTxt(row.s, small || ''); setShow(row.s, !!small);
  setCls(row.el, 'out', false); setShow(row.el, true);
  row.el.parentNode.appendChild(row.el);            // newest at the bottom
  retrigger(row.el, 'in');
}
function updateFeed(dt) {
  for (const r of feedRows) {
    if (r.t <= 0) continue;
    r.t -= dt;
    if (r.t <= 0) setShow(r.el, false); else if (r.t < 0.3) setCls(r.el, 'out', true);
  }
}
function clearFeed() { for (const r of feedRows) { r.t = 0; setShow(r.el, false); } }

// ---- curtain (large line in the upper third) ------------------------------------
const curQ = [];
let curT = 0;
function curtain(title, small, kind, dur) { if (curQ.length < 4) curQ.push([title, small || '', kind || '', dur || 3]); }
function updateCurtain(dt) {
  if (curT > 0) { curT -= dt; if (curT <= 0) hud.curtain.classList.remove('on'); return; }
  if (!curQ.length || G.mode !== 'play') return;
  const c = curQ.shift();
  setTxt(hud.curB, c[0]); setTxt(hud.curS, c[1]);
  hud.curtain.className = 'hh-cur ' + c[2];
  hud.curtain.style.setProperty('--cd', c[3] + 's');
  retrigger(hud.curtain, 'on');
  curT = c[3];
}

// -----------------------------------------------------------------------------
// 5. HUD: PER FRAME
// -----------------------------------------------------------------------------
const _lamp = { x: 0, z: 0, known: false };
function measure() {
  // anchors live in ui.js's layer: they are only read, never written
  const r = st.rects || (st.rects = { mini: null, tr: null });
  if (!r.mini || !r.mini.isConnected) { r.mini = st.root.querySelector('.L-hud .mini'); r.tr = st.root.querySelector('.L-hud .hud-tr'); }
  if (r.tr) { const b = r.tr.getBoundingClientRect(); if (b.height > 0) setVar(st.layer, '--hh-top', Math.round(b.bottom + 6) + 'px'); }
  if (r.mini) {
    const b = r.mini.getBoundingClientRect();
    setShow(hud.mini, b.width > 0);
    if (b.width > 0) { setVar(hud.mini, '--mx', b.left.toFixed(1) + 'px'); setVar(hud.mini, '--my', b.top.toFixed(1) + 'px'); setVar(hud.mini, '--ms', b.width.toFixed(1) + 'px'); st.miniS = b.width; }
  } else setShow(hud.mini, false);
}

/** Card title, beast name and everything else that changes a few times a hunt; called four times a second. */
function slowHud(run) {
  const b = beastOf(), writ = writOf(run.writId), known = loreRank(run.beastId) >= 1 || (sub('tally')[run.beastId] || EMPTY).quelled > 0 || (b && b.aware) || H('revealed') === true;
  setTxt(hud.name, writ ? writ.name : run.writId);
  setTxt(hud.beast, known ? BEASTS[run.beastId].short : '?');
  // wicks
  const left = numOr(H('wicksLeft'), (run.wicks || TUNE.wicks) - (run.downs || 0)), total = Math.max(left, (run.wicks || TUNE.wicks), left + (run.downs || 0));
  for (let i = 0; i < hud.wicks.length; i++) { setShow(hud.wicks[i], i < total); setCls(hud.wicks[i], 'gone', i >= left); }
  setCls(hud.card, 'last', left <= 1);
  // body plan: which parts are broken, severed, aimed at (redrawn only when that changes)
  const aim = numOr(H('aim'), -1), parts = b && b.parts;
  let sig = run.beastId + (known ? 'k' : 'u') + ':' + aim;
  if (parts) for (let i = 0; i < parts.length; i++) sig += parts[i].severed ? 's' : parts[i].broken ? 'b' : parts[i].stage > 0 ? 'c' : '.';
  else if (run.beast && run.beast.stages) for (const k in run.beast.stages) sig += k + run.beast.stages[k];
  if (hud.planSig !== sig && hud.plan.clientWidth) {
    hud.planSig = sig;
    const D = BEASTS[run.beastId];
    paintBeast(hud.plan, run.beastId, known ? { mode: 'plan', color: '#c9c2dc', pad: 2, paint: (p) => {
      const i = D.parts.indexOf(p), s = parts && parts[i];
      if (s && s.severed) return { fill: '#5a2a3a' };
      if (s && (s.broken || s.stage > 0)) return { fill: '#ff8a5a' };
      return i === aim ? { fill: '#ffc83a' } : null;
    } } : { mode: 'blot', pad: 2, color: '#c9c2dc' });
  }
  // belt
  const s = slice(), sel = s.beltSel, order = BELT_ORDER;
  const list = W('beltList') || null, count = (id) => { if (list) for (const t of list) if (t && t.id === id) return t.count; return (s.belt && s.belt[id]) | 0; };
  const only = (MODIFIERS[run.mod] || EMPTY).set && MODIFIERS[run.mod].set.tools;
  const usable = order.filter((id) => (!only || only.indexOf(id) >= 0) && (HUNT_TOOLS[id].carry < 0 || count(id) > 0 || id === sel));
  const at = Math.max(0, usable.indexOf(sel)), cur = HUNT_TOOLS[sel] || HUNT_TOOLS[usable[at]] || HUNT_TOOLS.suntonic, c = count(cur.id), endless = cur.carry < 0;
  setHtml(hud.curIc, icon(cur.icon, toolColor(cur), cur.name)); setTxt(hud.curN, endless ? '' : String(c)); setTxt(hud.toolName, cur.name); setCls(hud.cur, 'none', !endless && c <= 0);
  setHtml(hud.touchUse, icon(cur.icon, toolColor(cur), cur.name) + (endless ? '' : '<b>' + c + '</b>'));
  const P = usable[(at + usable.length - 1) % usable.length], X = usable[(at + 1) % usable.length];
  setHtml(hud.prev, usable.length > 2 ? icon(HUNT_TOOLS[P].icon, toolColor(HUNT_TOOLS[P])) : ''); setHtml(hud.next, usable.length > 1 ? icon(HUNT_TOOLS[X].icon, toolColor(HUNT_TOOLS[X])) : '');
  // temper of the hero on the field
  const id = activeHeroId(), v = numOr(W('temperOf', id), numOr((s.temper || EMPTY)[id], TUNE.temper.start)), tier = W('temperTier', id) || TUNE.temper.tiers.find((t) => v >= t.min) || TUNE.temper.tiers[0];
  setTxt(hud.tName, tier.name || ''); setTx(hud.tFill, 'scaleX(' + (Math.round(v) / 100).toFixed(2) + ')'); setVar(hud.temper, '--tc', tier.color || '#f4efe6'); setCls(hud.temper, 'bad', !!tier.recoil);
  // trail
  const tr = clamp(numOr(H('trail'), 0) || 0, 0, 1), pct = Math.max(tr, clamp01((run.trail || 0) / TUNE.trail.need)), on = Math.round(pct * N_PRINTS);
  for (let i = 0; i < N_PRINTS; i++) setCls(hud.prints[i], 'on', i < on);
}
const numOr = (v, d) => (typeof v === 'number' && v === v ? v : d);
const toolColor = (t) => { const k = t.use.kind; return k === 'heal' ? '#ff8f6b' : k === 'stamina' ? '#ffd84a' : k === 'trap' ? '#7be06a' : k === 'flash' ? '#ffe9a8' : k === 'bomb' ? '#ff6a3d' : k === 'mark' ? '#3fd0c0' : k === 'hone' ? '#b9c0d8' : k === 'smoke' ? '#c9c2dc' : '#ffc83a'; };

/** One word for what the beast is doing right now ('' = nothing worth saying). */
function stateLine(b) {
  const n = b.data ? b.data.short : '';
  switch (b.state) {
    case 'trip': case 'topple': return b.flags && b.flags.flipped ? TX.flipped : TX.topple;
    case 'bound': case 'held': return TX.bound;
    case 'sleep': return TX.sleeping(n);
    case 'limp': return TX.limping(n);
    default: return b.flags && b.flags.flipped ? TX.flipped : b.rage ? TX.enraged(n) : b.winded ? TX.winded(n) : b.aware ? '' : TX.unaware;
  }
}

function updateHud(dt, run) {
  const b = beastOf();
  // --- clock: the writ, or the minute left for gleaning
  const quelled = run.phase === 'quelled';
  const t = quelled ? Math.max(0, numOr(run.quellT, 0)) : numOr(H('timeLeft'), (run.limit || 0) - (run.t || 0)), sec = Math.max(0, Math.ceil(t));
  if (hud.sec !== sec) { hud.sec = sec; setTxt(hud.clock, mmss(sec)); setCls(hud.clockBox, 'late', !quelled && sec < 120); setCls(hud.clockBox, 'glean', quelled); }

  st.slowT -= dt;
  if (st.slowT <= 0) { st.slowT = 0.25; slowHud(run); }

  // --- fight block: condition word, state, gauge, tolls
  const fight = !!b && (b.aware || run.phase === 'fight') && !quelled, seen = !!b && (fight || H('revealed') === true) && !quelled;
  setCls(hud.card, 'fight', fight); setCls(hud.card, 'rage', fight && !!b.rage); setCls(hud.card, 'quelled', quelled);
  setShow(hud.trail, !fight && !quelled);
  if (quelled) { setTxt(hud.cond, TX.glean); setShow(hud.wear, false); }
  else if (seen) {
    const c = H('condition') || null, line = fight ? stateLine(b) : TX.unaware;
    setTxt(hud.cond, line || (c ? c.text : ''));
    const full = loreRank(run.beastId) >= 4;
    setShow(hud.wear, full && !!c);
    if (full && c) { const i = CONDITION.findIndex((x) => x.id === c.id); if (hud.wearI !== i) { hud.wearI = i; for (let k = 0; k < hud.wearPips.length; k++) setCls(hud.wearPips[k], 'off', k < i); } }
  } else { setTxt(hud.cond, ''); setShow(hud.wear, false); }
  const gd = fight && b.data ? b.data.gauge : null, wx = fight && b.weather;
  setShow(hud.gauge, !!(gd || wx));
  if (gd) {
    const f = clamp01((b.gauge || 0) / (gd.max || 100)), gs = b.gaugeState;
    setTxt(hud.gName, gd.name); setTx(hud.gFill, 'scaleX(' + (Math.round(f * 50) / 50) + ')'); setTxt(hud.gText, gs && gs.text ? gs.text : ''); setShow(hud.gFill.parentNode, true);
    setVar(hud.gauge, '--gc', gs && gs.element ? elColor(gs.element) : elColor(b.data.element)); setCls(hud.gauge, 'hot', !!(gs && gs.at));
  } else if (wx) { setTxt(hud.gName, wx.name || ''); setTxt(hud.gText, wx.element ? elName(wx.element) : ''); setShow(hud.gFill.parentNode, false); setVar(hud.gauge, '--gc', elColor(wx.element)); setCls(hud.gauge, 'hot', true); }
  let any = false;
  const tl = run.beast && run.beast.tolls, ct = (run.beast && run.beast.counts) || EMPTY;
  for (let i = 0; i < TOLL_IDS.length; i++) {
    const id = TOLL_IDS[i], v = fight && tl ? numOr(tl[id], 0) : 0, need = (id === 'daze' ? TUNE.toll.headDaze.need : TUNE.toll.need) * Math.pow(TUNE.toll.growth, numOr(ct['toll:' + id], 0)), f = Math.round(clamp01(v / need) * 25) / 25;
    setShow(hud.tolls[i], f > 0);
    if (f > 0) { any = true; if (hud.tolls[i]._f !== f) { hud.tolls[i]._f = f; hud.tolls[i].style.setProperty('--p', (f * 100).toFixed(0) + '%'); setCls(hud.tolls[i], 'near', f >= 0.8); } }
  }
  setShow(hud.tollBox, any);

  // --- honing and tool casts
  const hv = clamp01(numOr(H('honing'), 0));
  setTx(hud.tHone, 'scaleX(' + (Math.round(hv * 40) / 40) + ')'); setCls(hud.temper, 'honing', hv > 0);
  if (st.toolT > 0) { st.toolT -= dt; const f = clamp01(st.toolT / (st.toolDur || 1)); const d = (113.1 * f).toFixed(0); if (hud.castD !== d) { hud.castD = d; hud.cast.style.strokeDashoffset = d; } if (st.toolT <= 0) setCls(hud.cur, 'casting', false); }

  // --- Lampward: a flame on the rim of the minimap
  const L = quelled ? null : H('lampward', _lamp) || null, p = G.player.pos;
  setShow(hud.ring, !!L && run.phase !== 'taken');
  if (L) {
    const dx = L.x - p.x, dz = L.z - p.z, cy = Math.cos(G.cam.yaw), sy = Math.sin(G.cam.yaw), rx = -dx * cy + dz * sy, ry = -dx * sy - dz * cy;
    const a = Math.round(Math.atan2(rx, -ry) * 57.296);
    setTx(hud.ring, 'rotate(' + a + 'deg)'); setCls(hud.ring, 'known', !!L.known);
  }
  const m = L ? Math.round(Math.hypot(L.x - p.x, L.z - p.z) / 5) * 5 : -1, camp = (run.phase === 'taken' && HUNT_CAMPS[run.campId]) || null;
  if (hud.leadM !== m || hud.leadC !== camp || hud.units !== G.settings.distanceUnits) { hud.units = G.settings.distanceUnits; hud.leadM = m; hud.leadC = camp; setTxt(hud.lead, (m >= 0 ? distanceKm(m/1000) : '') + (camp ? (m >= 0 ? ' · ' : '') + camp.name : '')); }

  // --- hunt marks on the minimap, eight times a second
  st.miniT -= dt;
  if (st.miniT <= 0) { st.miniT = 0.12; drawMini(run); }
}

const MINI_RANGE = 85;          // metres from the centre to the rim, as in ui.js
function each(list, fn) { if (!list) return; if (Array.isArray(list)) for (let i = 0; i < list.length; i++) fn(list[i]); else if (typeof list === 'object') for (const k in list) fn(list[k]); }
function drawMini(run) {
  const S = st.miniS, cv = hud.miniCv;
  if (!S || !cv.getContext) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2), px = Math.round(S * dpr);
  if (cv.width !== px) { cv.width = px; cv.height = px; }
  const c = cv.getContext('2d');
  if (!c) return;
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, S, S);
  const p = G.player.pos, cy = Math.cos(G.cam.yaw), sy = Math.sin(G.cam.yaw), half = S / 2, k = half / MINI_RANGE, lim = half - 7;
  c.lineWidth = 1.4; c.strokeStyle = INKC; c.lineJoin = 'round';
  let mx = 0, my = 0;
  const place = (o, rim) => {
    if (!o || typeof o.x !== 'number') return false;
    const dx = o.x - p.x, dz = o.z - p.z;
    let rx = (-dx * cy + dz * sy) * k, ry = (-dx * sy - dz * cy) * k;
    const d = Math.hypot(rx, ry);
    if (d > lim) { if (!rim) return false; rx *= lim / d; ry *= lim / d; }
    mx = half + rx; my = half + ry; return true;
  };
  const tri = (r, f) => { c.beginPath(); c.moveTo(mx, my - r); c.lineTo(mx + r, my + r * 0.8); c.lineTo(mx - r, my + r * 0.8); c.closePath(); c.fillStyle = f; c.fill(); c.stroke(); };
  const disc = (r, f) => { c.beginPath(); c.arc(mx, my, r, 0, 6.2832); c.fillStyle = f; c.fill(); c.stroke(); };
  each(H('hazards'), (h) => { if (h.state === 'spent') return; if (place(h, false)) tri(3.4, '#ff9d5a'); });
  each(H('signs'), (s) => {
    const done = s.read === true || s.done === true, d = Math.hypot((s.x || 0) - p.x, (s.z || 0) - p.z);
    if (!done && d > 14 && !(s.glow > 0)) return;            // unread signs show only once they glow
    if (place(s, false)) disc(done ? 1.8 : 3.6, done ? '#8d87a3' : '#6ff2e0');
  });
  each(H('gleans'), (g) => { if (g.taken || g.done || g.left === 0) return; if (place(g, true)) { c.save(); c.translate(mx, my); c.rotate(0.785); c.fillStyle = '#ffc83a'; c.fillRect(-3.6, -3.6, 7.2, 7.2); c.strokeRect(-3.6, -3.6, 7.2, 7.2); c.restore(); } });
  each(H('camps'), (w) => {
    if (!place(w, w.id === run.campId && run.phase !== 'fight')) return;
    c.beginPath(); c.moveTo(mx, my - 6); c.quadraticCurveTo(mx + 6, my, mx, my + 5); c.quadraticCurveTo(mx - 6, my, mx, my - 6); c.closePath();
    c.fillStyle = w.lit || sub('camps')[w.id] ? '#ff8a3a' : '#b9b4c8'; c.fill(); c.stroke();
  });
}

// ---- world space: damage numbers and the aim mark ---------------------------------
const floatPool = [];
let floatNext = 0, floatBudget = 0, floatsLive = 0, _mv = null, _pm = null, _px = 0, _py = 0;
function beginProjection() {
  const cam = st.camera || G.three.camera;
  if (!cam || !cam.matrixWorldInverse || !cam.projectionMatrix) { _mv = null; return false; }
  if (cam.updateMatrixWorld) cam.updateMatrixWorld();
  _mv = cam.matrixWorldInverse.elements; _pm = cam.projectionMatrix.elements;
  return true;
}
function project(x, y, z) {
  const e = _mv, p = _pm, vx = e[0] * x + e[4] * y + e[8] * z + e[12], vy = e[1] * x + e[5] * y + e[9] * z + e[13], w = -(e[2] * x + e[6] * y + e[10] * z + e[14]);
  if (w < 0.05) return false;
  _px = ((p[0] * vx - p[8] * w) / w * 0.5 + 0.5) * st.vw; _py = (0.5 - (p[5] * vy - p[9] * w) / w * 0.5) * st.vh;
  return true;
}
function float(text, x, y, z, color, scale, cls, dur) {
  if (!floatPool.length) return;
  const f = floatPool[floatNext];
  floatNext = (floatNext + 1) % floatPool.length;
  if (!f.on) floatsLive++;
  f.on = true; f.x = x; f.y = y; f.z = z; f.t = 0; f.dur = dur; f.scale = scale; f.jx = (Math.random() - 0.5) * 60; f.rise = 40 + Math.random() * 22;
  f.el.className = 'hf ' + cls; f.el.textContent = text; f.el.style.color = color;
}
function onHit(e) {
  if (!st.built || !e || G.mode !== 'play' || !G.settings.dmgNumbers || !(e.amount >= 0.5) || floatBudget <= 0) return;
  floatBudget--;
  const dot = e.kind === 'dot', q = TUNE.quality[dot || typeof e.q !== 'number' ? 1 : qualityIndex(e.q)];
  float(fmtInt(e.amount), e.x, e.y, e.z, dot ? elColor(e.element) : q.color, q.scale * (e.crit ? 1.22 : 1) * (dot ? 0.75 : 1), (dot ? 'dot' : 'q-' + q.id) + (e.crit ? ' crit' : ''), e.crit ? 1.05 : 0.85);
}
function updateWorld(dt, run) {
  const b = run ? beastOf() : null, aim = b && b.caps && run.phase !== 'quelled' ? numOr(H('aim'), -1) : -1, part = aim >= 0 && b.parts ? b.parts[aim] : null;
  if ((!floatsLive && !part) || !beginProjection()) { setOp(hud.aim, 0); return; }
  if (floatsLive) for (const f of floatPool) {
    if (!f.on) continue;
    f.t += dt;
    const u = f.t / f.dur;
    if (u >= 1) { f.on = false; floatsLive--; setOp(f.el, 0); continue; }
    if (!project(f.x, f.y, f.z)) { setOp(f.el, 0); continue; }
    const pop = u < 0.12 ? 0.5 + (u / 0.12) * 0.75 : u < 0.26 ? 1.25 - ((u - 0.12) / 0.14) * 0.25 : 1, e = 1 - (1 - u) * (1 - u);
    setTx(f.el, 'translate3d(' + Math.round(_px + f.jx * e) + 'px,' + Math.round(_py - f.rise * e) + 'px,0) translate(-50%,-50%) scale(' + (pop * f.scale).toFixed(2) + ')');
    setOp(f.el, u > 0.7 ? Math.round((1 - (u - 0.7) / 0.3) * 20) / 20 : 1);
  }
  if (part && part.active !== false && !part.severed) {
    const c = b.caps, i = aim * 7;
    if (project((c[i] + c[i + 3]) / 2, (c[i + 1] + c[i + 4]) / 2, (c[i + 2] + c[i + 5]) / 2)) {
      setTx(hud.aim, 'translate3d(' + Math.round(_px) + 'px,' + Math.round(_py) + 'px,0) translate(-50%,-50%)'); setTxt(hud.aimB, part.data ? part.data.name : part.id); setCls(hud.aim, 'broken', !!part.broken); setOp(hud.aim, 1);
      return;
    }
  }
  setOp(hud.aim, 0);
}

// -----------------------------------------------------------------------------
// 6. EVENTS
// -----------------------------------------------------------------------------
function bindEvents() {
  const short = (e) => { const r = runOf(), id = (e && e.beastId) || (r && r.beastId); return BEASTS[id] ? BEASTS[id].short : ''; };
  on('hunt:hit', onHit);
  on('hunt:accepted', (e) => { st.slowT = 0; hud.planSig = ''; const w = e && writOf(e.writId); if (w) say('writ', TX.accepted(w.name), HUNT_CAMPS[w.camp] ? HUNT_CAMPS[w.camp].name : '', 'slate', '#8d87a3', 5); dirty(); });
  on('hunt:setout', () => { st.slowT = 0; dirty(); });
  on('hunt:sign', (e) => {
    if (!e) return;
    const g = Math.round(e.gain || 0);
    say('sign', (TX.signRead[e.kind] || TX.hud.trail) + (g > 0 ? '  +' + g : ''), e.text, 'print', INKC, 5.5);
    st.slowT = 0; retrigger(hud.trail, 'ink');
  });
  on('hunt:revealed', (e) => { say('reveal', TX.revealed(short(e)), '', 'flame', '#6ff2e0', 4.5); st.slowT = 0; });
  on('hunt:engage', (e) => { const d = e && BEASTS[e.beastId]; if (d) curtain(d.name, d.epithet, 'k-beast', 3.4); st.slowT = 0; hud.planSig = ''; });
  on('hunt:enrage', (e) => { if (e && e.on !== false) say('mood', TX.enraged(short(e)), '', 'ember', '#ff6a3d'); });
  on('hunt:winded', (e) => say('mood', TX.winded(short(e)), '', 'mist', '#b9c0d8'));
  on('hunt:stand', (e) => say('mood', TX.standing(short(e)), '', 'print', INKC, 4.5));
  on('hunt:limp', (e) => say('mood', TX.limping(short(e)), '', 'print', INKC, 4.5));
  on('hunt:move', (e) => { const a = e && HUNT_AREAS[e.area]; say('move', TX.moving(short(e)), a ? a.name : '', 'print', INKC, 4.5); });
  on('hunt:weather', (e) => { if (e) curtain(e.name || elName(e.element), e.line, 'k-weather', 3.8); });
  on('hunt:state', (e) => { if (e && e.state === 'sleep') say('mood', TX.sleeping(short()), '', 'moon', '#c9b8ff', 4.5); });
  on('hunt:break', (e) => { if (!e) return; const p = nameOfPart(e); say('part-' + (e.partId || p), TX.broke(p), e.say, 'plate', '#ff8a5a', 6); st.slowT = 0; });
  on('hunt:sever', (e) => { if (!e) return; const p = nameOfPart(e); say('part-' + (e.partId || p), TX.severed(p), e.say, 'glaive', '#ff8a5a', 6); st.slowT = 0; });
  on('hunt:topple', () => say('down', TX.topple, '', 'daze', '#fff27a', 2.6));
  on('hunt:trip', () => say('down', TX.topple, '', 'daze', '#fff27a', 2.2));
  on('hunt:toll', (e) => { const t = e && TOLLS[e.id]; if (!t) return; say('toll', t.name, '', t.id, t.color, 3.4); const n = hud.tolls[TOLL_IDS.indexOf(e.id)]; if (n) retrigger(n, 'burst'); });
  on('hunt:guard', (e) => { if (!e || !hud.card) return; const h = TUNE.guard[e.heroId]; if (h && h.name && (e.result === 'brace' || e.result === 'perfect')) say('guard', h.name, '', 'plate', '#c9b8ff', 1.4); });
  on('hunt:perfect', () => retrigger(hud.kit, 'spark'));
  on('hunt:temper', (e) => {
    st.slowT = 0;
    const id = e && (e.tier && e.tier.id ? e.tier.id : e.tier);
    if (TX.temper[id]) { say('temper', TX.temper[id], '', 'hone', id === 'bright' ? '#ffe27a' : '#c98a5a', 2.6); retrigger(hud.temper, 'jolt'); }
  });
  on('hunt:tool', (e) => {
    st.slowT = 0;
    if (!e) return;
    if (e.phase === 'start') { const t = HUNT_TOOLS[e.id]; st.toolDur = st.toolT = (t && t.cast) || 0.6; setCls(hud.cur, 'casting', true); }
    else { if (e.phase === 'cancel') st.toolT = 0; if (st.toolT <= 0) setCls(hud.cur, 'casting', false); retrigger(hud.cur, e.phase === 'use' ? 'used' : 'jolt'); }
    dirty();
  });
  on('hunt:wick', (e) => { st.slowT = 0; const left = e ? numOr(e.left, 0) : 0; say('wick', left < 1 ? TX.failWicks : TX.wick(left), '', 'flame', '#ff6b6b', 5); retrigger(hud.card, 'jolt'); });
  on('hunt:quelled', (e) => { hud.sec = -1; clearFeed(); curtain(TX.quelled(short(e)), TX.quelledSub, 'k-quelled', 4.6); });
  on('hunt:glean', (e) => { if (e && ITEMS[e.itemId]) { const b = runOf(); if (b && MATS[b.beastId] && MATS[b.beastId].g === e.itemId) { say('gall', TX.gall, itemName(e.itemId), 'gem', rar(ITEMS[e.itemId].rarity), 5); chime('chime', 1); } } });
  on('hunt:lore', (e) => { if (e && e.rankUp && BEASTS[e.beastId]) { const r = LORE.ranks[e.rank]; say('lore', TX.tabs.book + ': ' + (r ? r.name : ''), BEASTS[e.beastId].short, 'book', '#c9b8ff', 5); } hud.planSig = ''; dirty(); });
  on('hunt:gear', () => { st.slowT = 0; dirty(); });
  on('inv:changed', dirty);
  on('equip:changed', () => { st.slowT = 0; dirty(); });
  on('party:switch', () => { st.slowT = 0; });
  on('hunt:complete', (e) => result(e));
  on('hunt:failed', (e) => { if (e && e.out !== false) result(e); });      // a writ handed back before setting out needs no page
  on('mode:changed', (e) => { if (P.open && e && e.mode !== 'menu') hidePanel(); });
  on('game:start', () => {
    hidePanel(); clearFeed(); curQ.length = 0; curT = 0; hud.curtain.classList.remove('on'); st.pendResult = null; st.lastKey = ''; st.toolT = 0;
    st.slowT = 0; st.rectT = 0; hud.planSig = ''; hud.sec = -1; hud.leadM = -3; P.sel = freshSel(); P.tab = 'writs';
    for (const f of floatPool) { f.on = false; setOp(f.el, 0); } floatsLive = 0;
  });
}
function nameOfPart(e) { if (e.name) return e.name; const r = runOf(), p = r && partOf(r.beastId, e.partId); return p ? p.name : String(e.partId || ''); }

// -----------------------------------------------------------------------------
// 7. WHAT THE PANEL KNOWS (rules answers with fallbacks, so a page never stays empty)
// -----------------------------------------------------------------------------
function writOf(id) { return W('writOf', id) || HUNTS[id] || null; }
function loreOf(id) {
  const l = W('lore', id), pts = l ? numOr(l.pts, 0) : numOr((sub('lore')[id] || EMPTY).pts, 0);
  let rank = 0;
  for (const r of LORE.ranks) if (pts >= r.at) rank = r.rank;
  if (l && typeof l.rank === 'number') rank = l.rank;
  return { pts, rank, next: LORE.ranks[rank + 1] || null };
}
const loreRank = (id) => loreOf(id).rank;
/** Has the Field Book reached the rank that shows `key`? */
function shows(id, key) { const r = loreRank(id); for (const k of LORE.ranks) if (k.shows.indexOf(key) >= 0) return r >= k.rank; return false; }
const quelledOf = (id) => numOr((sub('tally')[id] || EMPTY).quelled, 0);
const nameKnown = (id) => shows(id, 'name') || quelledOf(id) > 0;
const markOf = () => numOr(slice().mark, 1);
function doneOf(id) { return sub('done')[id] || ((sub('posted').done || EMPTY)[id] ? { n: 1 } : null); }
// Heroes have no levels: how hard a writ is depends on the weapon the active hero holds (dangerFor in gear.js).
const DANGER_SHORT = { easy: 'Easy', fair: 'Fair', hard: 'Hard going', grim: 'Very dangerous' };
function dangerOf(w) { return dangerFor(numOr(w && w.level, 1)); }
function stateOf(id) {
  const s = rawState(id), w = writOf(id);
  return w ? Object.assign({}, s, { hardGoing: dangerOf(w).gap > 2 }) : s;
}
function rawState(id) {
  const s = W('writState', id);
  if (s && s.state) return s;
  const w = HUNTS[id];
  if (!w) return { state: 'open', reason: '', hardGoing: false };
  if (w.needs.mark > markOf()) return { state: 'locked', reason: TX.lockedMark(w.needs.mark), hardGoing: false };
  for (const d of w.needs.done || []) if (!doneOf(d)) return { state: 'locked', reason: TX.lockedDone(HUNTS[d].name), hardGoing: false };
  return { state: doneOf(id) ? 'done' : 'open', reason: '', hardGoing: false };
}
function posted() { const l = W('postedWrits', G.time.day); return Array.isArray(l) ? l.filter((w) => w && BEASTS[w.beast]) : []; }
function payOf(w, first) {
  const r = W('rewardsOf', w, first);
  if (r) return r;
  const a = w.rewards || EMPTY, f = (first && w.first) || EMPTY;
  return { glint: a.glint || 0, starseeds: (a.starseeds || 0) + (f.starseeds || 0), xp: 0, items: (a.items || []).concat(f.items || []) };
}

// -----------------------------------------------------------------------------
// 8. PANEL: FRAME, NAVIGATION, ACTIONS
// -----------------------------------------------------------------------------
const TABS = ['writs', 'kettle', 'belt', 'gallwork', 'harness', 'book'];
const TAB_ICON = { writs: 'slate', kettle: 'pot', belt: 'belt', gallwork: 'bench', harness: 'coat', book: 'book' };
const freshSel = () => ({ writ: null, supper: null, tool: null, hero: null, weapon: null, piece: null, beast: null, side: 'weapons', blow: 'edge', el: 'none', cond: 'whole', part: null });
const P = { open: false, tab: 'writs', sel: freshSel(), body: null, dirty: false, hadLock: false, frame: -1, wantClose: false, ask: null, result: null, padT: 0, padDir: 0, fresh: false, el: null };

function dirty() { if (P.open) P.dirty = true; }

/** Open the panel on a tab ('writs' | 'kettle' | 'belt' | 'gallwork' | 'harness' | 'book'). arg preselects an entry. Only from play. */
export function open(tab, arg) {
  if (!st.built) return false;
  if (P.open) { if (TABS.indexOf(tab) >= 0) goTab(tab, arg); return true; }
  if (G.mode !== 'play') return false;
  P.result = null;
  showPanel();
  goTab(TABS.indexOf(tab) >= 0 ? tab : 'writs', arg);
  return true;
}
function showPanel() {
  const inp = G.sys.input;
  P.hadLock = !!G.intent.pointerLocked || !!ask(inp, 'wasCaptured');
  P.open = true; P.frame = G.time.frame; P.wantClose = false; P.ask = null; P.padT = 0.3;
  G.menu = 'hunt';
  setMode('menu');
  ask(inp, 'exitPointerLock');
  st.root.classList.add('hunt-open');
  emit('ui:open', { menu: 'hunt' });
}
function hidePanel() {
  if (!P.open) return;
  P.open = false; P.result = null; P.ask = null; P.body = null; P.dirty = false;
  st.root.classList.remove('hunt-open');
  hud.panel.innerHTML = ''; hud.panel.className = 'hp';
}
/** Close the panel and give the game (and the mouse) back. */
export function close() {
  if (!P.open) return;
  const lock = P.hadLock;
  hidePanel();
  emit('ui:close', { menu: 'hunt' });
  if (G.mode === 'menu') { setMode('play'); if (lock) ask(G.sys.input, 'requestPointerLock'); }
}
export function isOpen() { return P.open; }

/** Run something that insists on mode 'play' (setting out, travelling) with the panel shut; reopen it if it is refused. */
function fromPlay(fn, tab, arg) {
  close();
  let r;
  try { r = fn(); } catch (err) { console.warn('[huntui] action failed', err); r = { ok: false, reason: TX.cannot.mode }; }
  if (good(r)) return true;
  open(tab, arg);
  refuse(r);
  return false;
}
function refuse(r) { errSound(); toast(typeof r === 'string' ? r : why(r), 'warn'); }
function settle(r, okText) {
  P.dirty = true;
  if (r === undefined) { refuse(TX.cannot.mode); return false; }      // the sibling module is missing or threw
  if (!good(r)) { refuse(r); return false; }
  if (okText) toast(okText, 'reward');
  return true;
}

function goTab(tab, arg) {
  const S = P.sel;
  P.tab = tab; P.result = null; P.ask = null;
  if (arg !== undefined && arg !== null) {
    if (tab === 'writs') S.writ = arg; else if (tab === 'book' && BEASTS[arg]) S.beast = arg; else if (tab === 'gallwork') { if (HEROES[arg]) S.hero = arg; else if (HUNT_WEAPONS[arg]) { S.weapon = arg; S.hero = HUNT_WEAPONS[arg].hunt.hero; S.side = 'weapons'; } }
    else if (tab === 'harness') { if (HEROES[arg]) S.hero = arg; else if (ARMOR_PIECES[arg]) S.piece = arg; } else if (tab === 'belt' && HUNT_TOOLS[arg]) S.tool = arg; else if (tab === 'kettle' && SUPPERS[arg]) S.supper = arg;
  }
  if (tab === 'book' && !S.beast) { const r = runOf(); S.beast = r ? r.beastId : BEAST_IDS[0]; }
  if (!S.hero || !G.party.heroes[S.hero] || !G.party.heroes[S.hero].unlocked) S.hero = activeHeroId();
  if (tab === 'gallwork' && S.weapon && HUNT_WEAPONS[S.weapon].hunt.hero !== S.hero) S.weapon = null;
  frame();
}
function purse() {
  return '<span class="chip">' + icon('glint', '#ffc83a') + '<b>' + fmtInt(G.inv.glint) + '</b></span>' + (markOf() ? '<span class="chip hp-mark">' + icon('flame', '#6ff2e0') + esc(TIER_NAMES[markOf()] || '') + '</span>' : '');
}
function frame() {
  let tabs = '';
  for (const t of TABS) tabs += '<button class="mtab' + (t === P.tab ? ' on' : '') + '" role="tab" aria-selected="' + (t === P.tab) + '" data-act="tab" data-arg="' + t + '">' + icon(TAB_ICON[t], '#ffc83a') + '<span>' + esc(TX.tabs[t]) + '</span></button>';
  const title = P.tab === 'gallwork' || P.tab === 'harness' ? TX.benchTitle : P.tab === 'book' ? TX.bookTitle : TX.slateTitle;
  hud.panel.className = 'hp on t-' + P.tab;
  hud.panel.setAttribute('aria-label', title);
  hud.panel.innerHTML = '<div class="hp-shade" data-act="close"></div><div class="hp-box' + (P.tab === 'writs' ? ' slate' : '') + '"><header class="hp-head"><div class="hp-title">' + esc(title) + '</div><nav class="hp-tabs" role="tablist">' + tabs + '</nav>' +
    '<div class="hp-purse"></div><button class="menu-x" data-act="close" aria-label="Close">' + icon('close') + '</button></header><div class="hp-body"></div><div class="hp-foot"></div></div><div class="hp-ask"></div>';
  P.body = hud.panel.querySelector('.hp-body');
  render(true);
}
const PAGES = {};
const PAINT = {};                 // tab -> fn(body): canvases can only be painted once they are laid out
function render(fresh) {
  P.dirty = false;
  if (!P.body) return;
  const keep = [], act = document.activeElement, key = !fresh && act && hud.panel.contains(act) && act.dataset && act.dataset.act ? act.dataset.act + '|' + (act.dataset.arg || '') : null;
  if (!fresh) for (const n of P.body.querySelectorAll('[data-scroll]')) keep.push([n.dataset.scroll, n.scrollTop]);
  try {
    P.body.innerHTML = PAGES[P.tab]();
    hud.panel.querySelector('.hp-foot').innerHTML = P.tab === 'writs' || P.tab === 'kettle' || P.tab === 'belt' ? footHtml() : '';
    hud.panel.querySelector('.hp-purse').innerHTML = purse();
  } catch (err) {
    console.error('[huntui] page "' + P.tab + '" failed to render', err);
    P.body.innerHTML = '<div class="empty">' + esc(TX.cannot.mode) + '</div>';
    return;
  }
  for (const k of keep) { const n = P.body.querySelector('[data-scroll="' + k[0] + '"]'); if (n) n.scrollTop = k[1]; }
  paintAll();
  if (key) { for (const n of hud.panel.querySelectorAll('[data-act]')) if (n.dataset.act + '|' + (n.dataset.arg || '') === key) { n.focus({ preventScroll: true }); break; } }
  if (fresh) {
    const cur = P.body.querySelector('.on[data-act]') || P.body.querySelector('[data-act]') || hud.panel.querySelector('.mtab.on');
    if (cur) { cur.focus({ preventScroll: true }); if (cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  }
}
function paintAll() {
  for (const cv of hud.panel.querySelectorAll('canvas[data-beast]')) {
    const id = cv.dataset.beast, m = cv.dataset.mode;
    if (m === 'zones') paintBeast(cv, id, { mode: 'colour', pad: 12, hi: P.sel.part, paint: zonePaint(id) });
    else paintBeast(cv, id, { mode: m || 'colour', pad: +cv.dataset.pad || 5, color: cv.dataset.color || undefined });
  }
}

/** Preparation strip under Writs, Kettle and Belt while a writ is being carried. */
function footHtml() {
  const r = runOf();
  if (!r) return '';
  const w = writOf(r.writId), sup = SUPPERS[slice().supper], can = canGo(), camp = HUNT_CAMPS[r.campId] || HUNT_CAMPS[w ? w.camp : ''];
  const step = (tab, done, a, b) => '<button class="hp-step' + (done ? ' done' : '') + '" data-act="tab" data-arg="' + tab + '"><i>' + icon(done ? 'check' : TAB_ICON[tab], '#ffc83a') + '</i><span><b>' + esc(a) + '</b><small>' + esc(b) + '</small></span></button>';
  let n = 0; const s = slice(); for (const id in s.belt || EMPTY) n += numOr(s.belt[id], 0);
  return '<div class="hp-steps">' + step('writs', true, w ? w.name : r.writId, BEASTS[r.beastId] && nameKnown(r.beastId) ? BEASTS[r.beastId].short : '?') + step('kettle', !!(r.supperEaten || sup), TX.tabs.kettle, sup ? sup.name : LB.bare) + step('belt', n > 0, TX.tabs.belt, String(n)) +
    '</div>' + (r.phase === 'taken' || r.phase === 'track' ? '<button class="btn gold hp-go' + (can.ok ? '' : ' dim') + '" data-act="setout">' + icon('flame', '#ff8a3a') + esc(TX.setOut) + (camp ? '<small>' + esc(camp.name) + '</small>' : '') + '</button>' : '');
}
/** hunt.js may refuse only because this panel is open: that reason does not count. */
function canGo() { const r = H('canSetOut'); return good(r) || why(r) === TX.cannot.mode ? { ok: true } : { ok: false, reason: why(r) }; }
function canTake(id) { const r = H('canAccept', id); return good(r) || why(r) === TX.cannot.mode ? { ok: !!hunt(), reason: TX.cannot.mode } : { ok: false, reason: why(r) }; }

const ACT = {
  close: () => { if (P.ask) { closeAsk(); return; } close(); },
  tab: (a) => goTab(a),
  sel: (a) => { const i = a.indexOf(':'); P.sel[a.slice(0, i)] = a.slice(i + 1); if (a.slice(0, i) === 'hero') { P.sel.weapon = null; } render(false); showDetail(); },
  part: (a) => { P.sel.part = P.sel.part === a ? null : a; render(false); },
  page: (a) => { P.sel.beast = a; P.sel.part = null; P.sel.cond = 'whole'; render(false); showDetail(); const n = P.body.querySelector('[data-scroll="page"]'); if (n) n.scrollTop = 0; },
  // writs
  take: (id) => {
    const c = canTake(id);
    if (!c.ok) { refuse(c); return; }
    let r = H('accept', id);
    if (!good(r) && why(r) === TX.cannot.mode) { if (!fromPlay(() => hunt().accept(id), 'writs', id)) return; open('kettle'); chime('quest:step', 1); return; }
    if (r === undefined && !runOf()) { refuse(TX.cannot.mode); return; }
    if (!good(r)) { refuse(r); P.dirty = true; return; }
    chime('quest:step', 1);
    goTab((MODIFIERS[(writOf(id) || EMPTY).mod] || EMPTY).id === 'no_supper' ? 'belt' : 'kettle');
  },
  setout: () => { const c = canGo(); if (!c.ok) { refuse(c); return; } fromPlay(() => (hunt() ? hunt().setOut() : { ok: false, reason: TX.cannot.mode }), P.tab); },
  abandon: () => askBox(TX.abandon, TX.abandonAsk, TX.abandon, () => { const r = H('abandon'); if (!good(r)) refuse(r); if (!P.result) P.dirty = true; }),
  // kettle and belt
  eat: (id) => { if (settle(W('eatSupper', id))) { chime('upgrade', 0.8); toast(SUPPERS[id].name, 'reward'); } },
  make: (id) => { if (settle(W('craftTool', id))) chime('ward:gain', 0.7); },
  belt: (id) => {
    for (let i = 0; i < BELT_ORDER.length + 1 && slice().beltSel !== id; i++) if (W('beltCycle', 1) === undefined) break;
    if (slice().beltSel !== id) refuse(TX.cannot.none);
    st.slowT = 0; P.dirty = true;
  },
  // gallwork
  forge: (a) => {
    const [id, from] = a.split(':'), old = from ? weaponByUid(+from) : null, was = old && WEAPONS[old.id] ? WEAPONS[old.id].name : '';
    if (settle(W('forge', id, from ? +from : null), from ? TX.reforged(was, WEAPONS[id].name) : TX.forged(WEAPONS[id].name))) chime('upgrade', 1);
  },
  equip: (a) => { const [h, uid] = a.split(':'); settle(ask(G.sys.quests, 'equipWeapon', h, +uid), ''); },
  trade: (id) => { if (settle(W('trade', id), itemName(MATS[id].g))) chime('sparkle', 1); },
  // harness
  craft: (id) => { if (settle(W('craftPiece', id), TX.forged(ARMOR_PIECES[id].name))) chime('upgrade', 1); },
  temper: (id) => { if (settle(W('temperPiece', id))) { chime('upgrade', 1); } },
  wear: (id) => { const p = ARMOR_PIECES[id]; settle(W('wear', P.sel.hero, p.slot, id), TX.worn(p.name)); },
  strip: (slot) => { settle(W('wear', P.sel.hero, slot, null)); },
  // end of a writ
  home: () => { fromPlay(() => ask(G.sys.quests, 'teleport', 'wl_village') || { ok: false, reason: TX.cannot.mode }, 'writs'); },
  again: (id) => { P.result = null; goTab('writs', id); },
  yes: () => { const f = P.ask; closeAsk(); if (f) f(); },
  no: () => closeAsk(),
};
/** On narrow screens list and detail are stacked: bring the detail into view after a choice. */
function showDetail() { if (st.vw > 760 || !P.body) return; const n = P.body.querySelector('.hd'); if (n && n.scrollIntoView) n.scrollIntoView({ block: 'start' }); }

function askBox(title, text, yes, fn) {
  P.ask = fn;
  const n = hud.panel.querySelector('.hp-ask');
  n.innerHTML = '<div class="hp-askcard" role="alertdialog"><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p><div class="hp-btns"><button class="btn ghost" data-act="no">' + esc(TX.stay) + '</button><button class="btn gold" data-act="yes">' + esc(yes) + '</button></div></div>';
  n.classList.add('on');
  n.querySelector('button').focus();
}
function closeAsk() { P.ask = null; const n = hud.panel.querySelector('.hp-ask'); if (n) { n.classList.remove('on'); n.innerHTML = ''; } const c = P.body && P.body.querySelector('[data-act]'); if (c) c.focus({ preventScroll: true }); }

/** Move the focus to the nearest control in a direction (arrow keys, d-pad, left stick). */
function moveFocus(dx, dy) {
  const box = P.ask ? hud.panel.querySelector('.hp-ask') : hud.panel, all = [];
  for (const n of box.querySelectorAll('button[data-act]')) if (!n.disabled && n.offsetParent !== null) all.push(n);
  if (!all.length) return false;
  const cur = document.activeElement;
  if (all.indexOf(cur) < 0) { all[0].focus(); return true; }
  const a = cur.getBoundingClientRect(), ax = (a.left + a.right) / 2, ay = (a.top + a.bottom) / 2;
  let best = null, bs = 1e9;
  for (const n of all) {
    if (n === cur) continue;
    const b = n.getBoundingClientRect(), x = (b.left + b.right) / 2 - ax, y = (b.top + b.bottom) / 2 - ay, along = x * dx + y * dy;
    if (along < 4) continue;
    // distance across is measured between edges, so wide rows below a small button still count as straight below
    const across = dx ? Math.max(0, b.top - a.bottom, a.top - b.bottom) + Math.abs(y) * 0.25 : Math.max(0, b.left - a.right, a.left - b.right) + Math.abs(x) * 0.25;
    const s = along + across * 2.6;
    if (s < bs) { bs = s; best = n; }
  }
  if (!best) return false;
  best.focus({ preventScroll: true });
  if (best.scrollIntoView) best.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  return true;
}
function stepTab(d) { if (P.result || P.ask) return; click(); goTab(TABS[(TABS.indexOf(P.tab) + d + TABS.length) % TABS.length]); }

function bindPanel() {
  const n = hud.panel;
  n.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled || !ACT[b.dataset.act]) return;
    click();
    try { ACT[b.dataset.act](b.dataset.arg, b); } catch (err) { console.error('[huntui] ' + b.dataset.act + ' failed', err); refuse(TX.cannot.mode); }
  });
  let over = null;
  n.addEventListener('pointerover', (e) => { const b = e.target.closest && e.target.closest('button'); if (b !== over) { over = b; if (b && e.pointerType === 'mouse') emit('ui:hover', {}); } });
  window.addEventListener('keydown', (e) => {
    if (!P.open || G.mode !== 'menu' || e.ctrlKey || e.metaKey || e.altKey) return;
    const d = direction(e);
    if (d) { if (moveFocus(d[0], d[1])) e.preventDefault(); return; }
    // the Field Book key shuts what it opened; done on the next frame, so that hunt.js does not see 'play' in the same event
    if (e.code === HUNT_KEYS.book && !e.repeat && G.time.frame > P.frame + 1) P.wantClose = true;
    if (e.code === 'Tab') {                         // keep the focus inside the dialog
      const box = P.ask ? n.querySelector('.hp-ask') : n, all = Array.from(box.querySelectorAll('button[data-act]')).filter((b) => b.offsetParent !== null);
      if (!all.length) return;
      const i = all.indexOf(document.activeElement);
      if (i < 0 || (e.shiftKey && i === 0) || (!e.shiftKey && i === all.length - 1)) { e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0].focus(); }
    }
  });
}
/** Gamepad and Esc arrive through G.intent; the frame that opened the panel is skipped (its F or A is still "pressed"). */
function panelInput(dt) {
  const it = G.intent;
  if (P.wantClose) { P.wantClose = false; close(); return; }
  if (G.time.frame <= P.frame) return;
  if (it.cancel) { click(); if (P.ask) closeAsk(); else close(); return; }
  const pad = it.device === 'gamepad';
  if (it.confirm && !(pad && it.interact)) { const a = document.activeElement; if (a && hud.panel.contains(a) && a.dataset && a.dataset.act) { a.click(); return; } }
  if (pad ? it.interact : it.ult) { stepTab(-1); return; }     // pad: LB / RB, keys: Q / E
  if (pad ? it.ult : it.skill) { stepTab(1); return; }
  if (!pad) return;
  let x = it.switchTo === 2 ? 1 : it.switchTo === 4 ? -1 : 0, y = it.switchTo === 1 ? -1 : it.switchTo === 3 ? 1 : 0;
  if (!x && !y) {
    const sx = Math.abs(it.moveX) > 0.55 && Math.abs(it.moveX) > Math.abs(it.moveZ) ? Math.sign(it.moveX) : 0, sy = !sx && Math.abs(it.moveZ) > 0.55 ? -Math.sign(it.moveZ) : 0, dir = sx ? sx : sy * 2;
    P.padT -= dt;
    if (!dir) { P.padDir = 0; } else if (dir !== P.padDir || P.padT <= 0) { P.padT = dir !== P.padDir ? 0.38 : 0.13; P.padDir = dir; x = sx; y = sy; }
  }
  if (x || y) moveFocus(x, y);
  if (Math.abs(it.lookY) > 0.004) { const s = P.body && (P.body.querySelector('.hd.scroll') || P.body.querySelector('.scroll')); if (s) s.scrollTop += it.lookY * 420; }
}

// ---- shared pieces ---------------------------------------------------------------
const btn = (act, arg, text, cls, off, ic) => '<button class="btn ' + (cls || '') + (off ? ' dim' : '') + '" data-act="' + act + '" data-arg="' + esc(arg) + '"' + (off && off !== true ? ' title="' + esc(off) + '"' : '') + '>' + (ic || '') + esc(text) + '</button>';
const chip = (ic, text, cls, title) => '<span class="chip ' + (cls || '') + '"' + (title ? ' title="' + esc(title) + '"' : '') + '>' + ic + '<span>' + esc(text) + '</span></span>';
const h4 = (t) => '<h4><span>' + esc(t) + '</span></h4>';
const seg = (act, arg, text, on, ic) => '<button class="seg' + (on ? ' on' : '') + '" data-act="' + act + '" data-arg="' + esc(arg) + '" aria-pressed="' + !!on + '">' + (ic || '') + '<span>' + esc(text) + '</span></button>';
const elChip = (e, t) => chip(elIcon(e), t || elName(e), 'el');
/** Something the Field Book has not learnt yet: inked over, not absent. */
function inked(n) { let h = '<span class="inked" aria-label="' + LB.unknown + '">'; for (let i = 0; i < n; i++) h += '<i style="width:' + (2.2 + ((i * 37) % 23) / 6).toFixed(1) + 'em"></i>'; return h + '</span>'; }
const beastCv = (id, mode, cls, extra) => '<canvas class="' + (cls || '') + '" data-beast="' + id + '" data-mode="' + mode + '" ' + (extra || '') + ' role="img" aria-label="' + esc(nameKnown(id) ? BEASTS[id].name : LB.unknown) + '"></canvas>';
function heroSegs(act) { let h = '<div class="hs-heroes">'; for (const id of HERO_IDS) if (G.party.heroes[id] && G.party.heroes[id].unlocked) h += '<button class="hhero' + (id === P.sel.hero ? ' on' : '') + '" data-act="' + act + '" data-arg="hero:' + id + '" style="--hc:' + HEROES[id].colors.primary + '" aria-pressed="' + (id === P.sel.hero) + '"><i>' + icon(HEROES[id].weaponType, HEROES[id].colors.primary) + '</i><b>' + esc(HEROES[id].name) + '</b></button>'; return h + '</div>'; }

const SRC = { body: 'the body', shed: 'what it sheds on the trail', reward: 'the pay for its writ', tail: 'the severed tail' };
/** Where an item comes from, told only as far as the Field Book knows. */
function sourceText(id) {
  if (!ITEMS[id] || !ITEMS[id].hunt) return '';
  const out = [], seen = {};
  for (const s of sourcesOf(id)) {
    if (!shows(s.beast, 'materials')) continue;
    const B = BEASTS[s.beast], p = SRC[s.source] ? null : B.parts.filter((x) => x.drop === s.source), t = B.short + ': ' + (SRC[s.source] || (p.length ? p[0].name.replace(/^(Left|Right) /, '') + ', broken' : s.source)) + (shows(s.beast, 'odds') ? ' ' + pc(s.chance) : '');
    if (!seen[t]) { seen[t] = 1; out.push(t); }
  }
  if (out.length) return out.slice(0, 4).join(' · ');
  for (const w of HUNT_IDS) if (doneOf(w) && HUNTS[w].rewards.items.some((i) => i[0] === id)) return HUNTS[w].name;
  return LB.noSource;
}
function costRows(cost) {
  if (!cost) return '';
  let h = '<div class="hc-rows"><div class="hc-row' + (G.inv.glint >= (cost.glint || 0) ? '' : ' short') + '">' + icon('glint', '#ffc83a') + '<span><b>Glint</b></span><em>' + fmtInt(G.inv.glint) + ' / ' + fmtInt(cost.glint || 0) + '</em></div>';
  for (const c of cost.items || []) {
    const have = itemCount(c[0]), src = have >= c[1] ? '' : sourceText(c[0]);
    h += '<div class="hc-row' + (have >= c[1] ? '' : ' short') + '">' + itemIcon(c[0]) + '<span><b>' + esc(itemName(c[0])) + '</b>' + (src ? '<small>' + esc(src) + '</small>' : '') + '</span><em>' + have + ' / ' + c[1] + '</em></div>';
  }
  return h + '</div>';
}
const affords = (c) => !!c && G.inv.glint >= (c.glint || 0) && (c.items || []).every((i) => itemCount(i[0]) >= i[1]);
/** Text for a refused purchase, so that a dimmed button can say why. */
const lacks = (c) => (!c ? TX.cannot.locked : G.inv.glint < (c.glint || 0) ? TX.cannot.glint : TX.cannot.items);
const paws = (n) => '<span class="hstars" aria-label="' + n + ' of 3">' + '<i class="on"></i>'.repeat(n) + '<i></i>'.repeat(3 - n) + '</span>';

// -----------------------------------------------------------------------------
// 9. PAGES
// -----------------------------------------------------------------------------
// ---- the slate ---------------------------------------------------------------------
const tilt = (id, max) => (((hashStr(id) >>> 3) % 100) / 100 * 2 - 1) * max;
const thumb = (c) => '<svg class="wax" viewBox="0 0 24 24" aria-hidden="true"><path fill="' + c + '" stroke="#2a2440" stroke-width="1.4" d="M12 1.8c3 .2 4.5 1.8 6.5 2.8s3.5 3.2 3.3 6-.3 5.5-2.3 7.6-4.7 3.9-7.7 3.9-6-1.2-7.8-3.6S1.8 13.7 2 10.8s1.6-5 3.9-6.6S9.5 1.7 12 1.8z"/><path fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.1" stroke-linecap="round" d="M8 16c-1-3-1-6.5 1-8.3s5-1.7 6.3.3.8 5.5-.3 8.5M10.3 16.7c-.8-2.5-.8-5.2.3-6.5s2.7-1 3.1.6-.1 4-1 6.3"/></svg>';
function noteHtml(w, extra) {
  const s = stateOf(w.id), r = runOf(), mine = r && r.writId === w.id, known = nameKnown(w.beast);
  return '<button class="note' + (P.sel.writ === w.id ? ' on' : '') + ' s-' + s.state + (mine ? ' mine' : '') + (w.hard ? ' hard' : '') + '" data-act="sel" data-arg="writ:' + esc(w.id) + '" style="--tilt:' + tilt(w.id, 1.5).toFixed(2) + 'deg">' +
    thumb(s.state === 'locked' ? '#8d87a3' : elColor(BEASTS[w.beast].element)) + '<b>' + esc(w.name) + '</b><small>' + esc(known ? BEASTS[w.beast].short : '?') + ' · <span class="dg-' + dangerOf(w).tone + '">' + DANGER_SHORT[dangerOf(w).tone] + '</span></small>' + (extra || '') +
    (s.state === 'done' ? '<i class="tick" title="' + LB.done + '">' + icon('check') + '</i>' : s.state === 'locked' ? '<i class="tick">' + icon('lock', '#b9b4c8') + '</i>' : w.hours ? '<i class="tick" title="' + esc(TX.nightOnly) + '">' + icon('moon', '#c9b8ff') + '</i>' : '') + '</button>';
}
PAGES.writs = () => {
  const r = runOf(), day = posted(), mark = markOf(), S = P.sel;
  if (!S.writ || !writOf(S.writ)) { S.writ = r ? r.writId : null; if (!S.writ) for (const id of HUNT_IDS) if (stateOf(id).state === 'open') { S.writ = id; break; } if (!S.writ) S.writ = HUNT_IDS[0]; }
  let left = '';
  if (!slice().seen && !Object.keys(sub('done')).length) left += '<p class="chalk intro">' + esc(TX.intro) + '</p>';
  if (day.length) { left += '<h4 class="chalk">' + esc(LB.today) + '</h4><div class="notes">'; for (const w of day) left += noteHtml(w, w.mod && MODIFIERS[w.mod] ? '<em>' + esc(MODIFIERS[w.mod].name) + '</em>' : ''); left += '</div>'; }
  for (let t = 1; t <= 4; t++) {
    const list = HUNT_IDS.filter((id) => HUNTS[id].needs.mark === t), m = MARKS[t - 1];
    left += '<h4 class="chalk' + (t > mark ? ' far' : '') + '">' + esc(TIER_NAMES[t]) + '</h4>' + (t > mark ? '<p class="chalk need">' + LB.need + ': ' + m.need.map((id) => '<span class="' + (doneOf(id) ? 'ok' : '') + '">' + esc(HUNTS[id].name) + '</span>').join(', ') + '</p>' : '') + '<div class="notes' + (t > mark ? ' far' : '') + '">';
    for (const id of list) left += noteHtml(HUNTS[id]);
    left += '</div>';
  }
  return '<div class="hs-split"><div class="hs-board scroll" data-scroll="board">' + left + '</div><div class="hd hs-paper scroll" data-scroll="writ">' + writDetail(writOf(S.writ)) + '</div></div>';
};
function writDetail(w) {
  if (!w) return '';
  const B = BEASTS[w.beast], s = stateOf(w.id), r = runOf(), mine = r && r.writId === w.id, known = nameKnown(w.beast), done = doneOf(w.id), first = !done && !w.posted;
  const mod = MODIFIERS[w.mod], camp = HUNT_CAMPS[w.camp || B.camp], ground = placeOf(w.start), lit = !!sub('camps')[camp ? camp.id : ''], once = payOf(w, true), usual = payOf(w, false);
  const limit = mod && mod.set.limit ? mod.set.limit : w.limit, wicks = mod && mod.set.wicks ? mod.set.wicks : w.wicks;
  let h = '<div class="wd-top">' + beastCv(w.beast, known ? 'colour' : 'blot', 'wd-cv') + '<div><h3>' + esc(w.name) + '</h3><small class="wd-by">' + esc(LB.poster) + ' ' + esc(w.poster || TX.slateTitle) + '</small><div class="wd-beast">' + (known ? esc(B.name) : inked(3)) + '</div>' +
    '<div class="chips">' + chip(icon('flame', '#6ff2e0'), TIER_NAMES[w.tier] || '') + chip('', dangerOf(w).word, 'dg-' + dangerOf(w).tone) + (w.hard ? chip(icon('storm', '#c18bff'), 'Hard-weather') : '') + '</div></div></div>';
  if (w.brief) h += '<blockquote class="hand">' + esc(w.brief) + '</blockquote>';
  if (mod) h += '<div class="wd-mod">' + icon('storm', '#c18bff') + '<span><b>' + esc(mod.name) + '</b> ' + esc(mod.text) + '</span></div>';
  h += '<div class="wd-facts"><div><span>' + LB.where + '</span><b>' + esc(ground ? ground.name : '') + '</b><small>' + esc(biomeName(B.biome)) + '</small></div><div><span>' + LB.camp + '</span><b>' + esc(camp ? camp.name : '') + '</b>' + (camp && !lit ? '<small>' + esc(TX.firstFire(camp.name)) + '</small>' : '') + '</div>' +
    '<div><span>' + esc(TX.hud.time) + '</span><b>' + mmss(limit) + '</b>' + (w.hours ? '<small>' + esc(TX.nightOnly) + '</small>' : '') + '</div><div><span>' + esc(TX.hud.wicks) + '</span><b class="wd-wicks">' + icon('flame', '#ffc83a').repeat(clamp(wicks | 0, 1, 6)) + '</b></div></div>';
  if (w.note) h += '<p class="wd-note">' + icon('book', '#c9b8ff') + '<span>' + esc(w.note) + '</span></p>';
  h += h4(LB.rewards) + '<div class="chips">' + payChips(usual) + '</div>';
  if (first) {
    const extra = { starseeds: (once.starseeds || 0) - (usual.starseeds || 0), items: diffItems(once.items, usual.items) };
    if (extra.starseeds > 0 || extra.items.length) h += '<div class="chips first"><small>' + LB.firstPay + '</small>' + payChips(extra) + '</div>';
  }
  if (done && done.best) h += '<p class="fine">' + esc(TX.best) + ' ' + mmss(done.best) + '</p>';
  // what can be done with it
  h += '<div class="hp-btns hpin">';
  if (mine) { const c = canGo(); h += (r.phase === 'taken' || r.phase === 'track' ? btn('setout', '', TX.setOut, 'gold', c.ok ? false : c.reason, icon('flame', '#ff8a3a')) : '') + btn('abandon', '', TX.abandon, 'ghost'); }
  else if (s.state === 'locked') h += '<span class="wd-why">' + icon('lock', '#b9b4ac') + esc(s.reason || TX.cannot.locked) + '</span>';
  else if (r) h += '<span class="wd-why">' + icon('lock', '#b9b4ac') + LB.oneWrit + '</span>';
  else { const c = canTake(w.id); h += btn('take', w.id, s.state === 'done' ? TX.repeat : TX.accept, 'gold', c.ok ? false : c.reason) + (c.ok ? '' : '<span class="wd-why">' + esc(c.reason) + '</span>'); }
  if (s.hardGoing && s.state !== 'locked') h += '<span class="wd-why warn">' + esc(dangerOf(w).word) + '</span>';
  return h + '</div>';
}
function diffItems(a, b) { const out = []; for (const i of a || []) { let n = i[1]; for (const j of b || []) if (j[0] === i[0]) n -= j[1]; if (n > 0) out.push([i[0], n]); } return out; }
function payChips(p) {
  let h = p.glint ? chip(icon('glint', '#ffc83a'), fmtInt(p.glint)) : '';
  if (p.starseeds > 0) h += chip(icon('starseed', '#c9b8ff'), String(p.starseeds));
  for (const i of p.items || []) h += chip(itemIcon(i[0]), itemName(i[0]) + (i[1] > 1 ? ' ×' + i[1] : ''));
  return h;
}

// ---- kettle ------------------------------------------------------------------------
PAGES.kettle = () => {
  const S = P.sel, today = W('supperToday'), mark = markOf(), s = slice(), r = runOf(), w = r && writOf(r.writId), mod = r && (MODIFIERS[r.mod] || MODIFIERS[w && w.mod]), off = mod && mod.set.supper === false;
  if (!S.supper) S.supper = s.supper || (SUPPERS[today] ? today : 'wheat_egg_hash');
  let rows = '';
  for (const id in SUPPERS) {
    const m = SUPPERS[id], lock = m.mark > mark;
    rows += '<button class="row' + (S.supper === id ? ' on' : '') + (lock ? ' out' : '') + '" data-act="sel" data-arg="supper:' + id + '"><span class="row-ic">' + icon(m.icon, '#ffb35a', m.name) + '</span><span class="row-main"><b>' + esc(m.name) + '</b><small>' + esc(lock ? TX.lockedMark(m.mark) : statText(m.stats)) + '</small></span>' +
      (id === today ? '<span class="tagl">' + esc(TX.tabs.kettle) + '</span>' : '') + (s.supper === id ? '<span class="tagl ok">' + LB.eaten + '</span>' : '') + '</button>';
  }
  const m = SUPPERS[S.supper], free = S.supper === today, cost = free ? null : m.cost, lock = m.mark > mark, ate = r && (r.supperEaten || s.supper);
  const block = off ? mod.text : !r ? LB.noWrit : ate ? TX.cannot.supper : lock ? TX.lockedMark(m.mark) : cost && !affords(cost) ? lacks(cost) : '';
  return '<div class="split"><div class="rows scroll" data-scroll="list">' + rows + '</div><div class="hd detail scroll" data-scroll="det"><div class="det-head"><div class="det-ic big">' + icon(m.icon, '#ffb35a', m.name) + '</div><div><div class="det-nm">' + esc(m.name) + '</div>' + (free ? '<small class="free">' + esc(LB.kettle) + '</small>' : '') + '</div></div>' +
    '<p class="flavour">' + esc(m.desc) + '</p><ul class="fx"><li>' + esc(statText(m.stats)) + '</li>' + perkList(m.perks) + '</ul>' + (cost ? h4(LB.need) + costRows(cost) : '') +
    '<div class="hp-btns hpin">' + btn('eat', S.supper, LB.eat, 'gold', block) + (block ? '<span class="wd-why">' + esc(block) + '</span>' : '') + '</div></div></div>';
};
function perkList(perks) { let h = ''; for (const k in perks || {}) if (PERKS[k]) h += '<li><b>' + esc(PERKS[k].name) + '</b> ' + esc(PERKS[k].text(perks[k])) + '</li>'; return h; }

// ---- belt --------------------------------------------------------------------------
PAGES.belt = () => {
  const S = P.sel, s = slice(), list = W('beltList') || [], mark = markOf(), r = runOf(), only = r && MODIFIERS[r.mod] && MODIFIERS[r.mod].set.tools;
  const of = (id) => list.find((t) => t && t.id === id) || { id, count: (s.belt && s.belt[id]) | 0, max: HUNT_TOOLS[id].max };
  if (!S.tool) S.tool = HUNT_TOOLS[s.beltSel] ? s.beltSel : 'suntonic';
  let tiles = '';
  for (const id of BELT_ORDER) {
    const t = HUNT_TOOLS[id], b = of(id), lock = t.mark > mark, bar = only && only.indexOf(id) < 0;
    tiles += '<button class="btile' + (S.tool === id ? ' on' : '') + (lock || bar ? ' out' : '') + (s.beltSel === id ? ' held' : '') + '" data-act="sel" data-arg="tool:' + id + '"><i>' + icon(t.icon, toolColor(t), t.name) + '</i><b>' + esc(t.name) + '</b><small>' + (lock ? esc(TIER_NAMES[t.mark]) : t.carry < 0 ? '∞' : b.count + ' / ' + b.max) + '</small></button>';
  }
  const t = HUNT_TOOLS[S.tool], b = of(S.tool), lock = t.mark > mark, cost = t.craft ? { glint: 0, items: t.craft.items } : null;
  const block = !cost ? '' : lock ? TX.lockedMark(t.mark) : b.count >= b.max ? TX.cannot.max : !affords(cost) ? TX.cannot.items : '';
  let h = '<div class="det-head"><div class="det-ic big">' + icon(t.icon, toolColor(t), t.name) + '</div><div><div class="det-nm">' + esc(t.name) + '</div><small>' + (t.carry < 0 ? '∞' : b.count + ' / ' + b.max) + '</small></div></div><p>' + esc(t.desc) + '</p>';
  h += '<p class="fine keysline"><kbd>' + esc(t.use.kind === 'hone' ? HUNT_KEY_LABELS.hone : HUNT_KEY_LABELS.use) + '</kbd> ' + esc(t.use.kind === 'hone' ? TX.hud.hone : TX.hud.use) + ' <kbd>' + esc(HUNT_KEY_LABELS.cycle) + '</kbd> ' + esc(TX.hud.cycle) + (t.carry > 0 ? ' · ' + esc(LB.camp) + ': ' + t.carry : '') + '</p>';
  if (cost) { let rows = ''; for (const c of cost.items) { const have = itemCount(c[0]); rows += '<div class="hc-row' + (have >= c[1] ? '' : ' short') + '">' + itemIcon(c[0]) + '<span><b>' + esc(itemName(c[0])) + '</b></span><em>' + have + ' / ' + c[1] + '</em></div>'; } h += h4(LB.need) + '<div class="hc-rows">' + rows + '</div>'; }
  h += '<div class="hp-btns hpin">' + (cost ? btn('make', S.tool, LB.make + (t.craft.yields > 1 ? ' ×' + t.craft.yields : ''), 'gold', block) : '') + (s.beltSel === S.tool ? '' : btn('belt', S.tool, LB.ready, '', only && only.indexOf(S.tool) < 0 ? TX.cannot.trait : false)) + (block ? '<span class="wd-why">' + esc(block) + '</span>' : '') + '</div>';
  return '<div class="split"><div class="btiles scroll" data-scroll="list">' + tiles + '</div><div class="hd detail scroll" data-scroll="det">' + h + '</div></div>';
};

// ---- gallwork: two rivers that meet at the Hart ---------------------------------------
const NODE_AT = { thatchback: [11, 26], kilnback: [37, 20], stilter: [63, 27], cairnram: [11, 74], skulk: [37, 80], hushwing: [63, 73], hollowhart: [88, 50] };
const RIVER = {
  earth: 'M-2 30C6 24 8 26 11 26S28 18 37 20 54 29 63 27 80 34 88 50', sky: 'M-2 70C6 76 8 74 11 74S28 82 37 80 54 71 63 73 80 66 88 50',
};
function nodesOf(heroId) {
  const l = W('forgeNodes', heroId), out = [];
  for (const id in FORGE_TREE) {
    const n = FORGE_TREE[id];
    if (n.hero !== heroId) continue;
    const g = Array.isArray(l) ? l.find((x) => x && x.node && (x.node === id || x.node.id === id || x.node.weapon === id)) : null;
    out.push(g ? { node: n, state: g.state, from: g.from === undefined ? null : g.from, cost: g.cost || n.cost, missing: g.missing || [] } : { node: n, state: G.inv.weapons.some((w) => w.id === id) ? 'owned' : quelledOf(n.beast) ? (affords(n.cost) ? 'ready' : 'short') : 'locked', from: null, cost: n.cost, missing: [] });
  }
  return out;
}
const outrightCost = (n) => ({ glint: Math.ceil((n.cost.glint || 0) * n.outright), items: n.cost.items.map((i) => [i[0], Math.ceil(i[1] * n.outright)]) });
PAGES.gallwork = () => {
  const S = P.sel, nodes = nodesOf(S.hero);
  if (!S.weapon) { const n = nodes.find((x) => x.state === 'ready') || nodes.find((x) => x.state === 'short') || nodes[0]; S.weapon = n ? n.node.weapon : null; }
  const head = '<div class="hs-top">' + heroSegs('sel') + '<div class="segs">' + seg('sel', 'side:weapons', LB.weapons, S.side === 'weapons') + seg('sel', 'side:trade', LB.trade, S.side === 'trade', icon('gem', '#7be06a')) + '</div></div>';
  if (S.side === 'trade') return head + tradePage();
  let map = '<svg class="rivers" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="bed" d="' + RIVER.earth + '"/><path class="bed" d="' + RIVER.sky + '"/><path class="earth" d="' + RIVER.earth + '"/><path class="sky" d="' + RIVER.sky + '"/><path class="dash" d="' + RIVER.earth + '"/><path class="dash" d="' + RIVER.sky + '"/></svg>' +
    '<span class="rv-name earth">' + esc(LINE_NAMES.earth) + '</span><span class="rv-name sky">' + esc(LINE_NAMES.sky) + '</span><span class="rv-name crown">' + esc(LINE_NAMES.crown) + '</span>';
  for (const n of nodes) {
    const w = WEAPONS[n.node.weapon], at = NODE_AT[n.node.beast];
    map += '<button class="fnode s-' + n.state + (S.weapon === w.id ? ' on' : '') + '" style="left:' + at[0] + '%;top:' + at[1] + '%;--rc:' + rar(w.rarity) + '" data-act="sel" data-arg="weapon:' + w.id + '"><i>' + icon(w.type, n.state === 'locked' ? '#b9b4c8' : rar(w.rarity)) + (n.state === 'owned' ? '<u>' + icon('check') + '</u>' : n.state === 'locked' ? '<u>' + icon('lock', '#b9b4c8') + '</u>' : n.state === 'ready' ? '<u class="go"></u>' : '') + '</i><b>' + esc(w.name) + '</b><small>' + esc(TIER_SHORT[n.node.tier]) + '</small></button>';
  }
  const cur = nodes.find((n) => n.node.weapon === S.weapon);
  return head + '<div class="split forge"><div class="river scroll" data-scroll="list"><div class="river-in">' + map + '</div></div><div class="hd detail scroll" data-scroll="det">' + (cur ? weaponDetail(cur) : '') + '</div></div>';
};
function weaponDetail(n) {
  const w = WEAPONS[n.node.weapon], x = HUNT_WEAPONS[w.id].hunt, B = BEASTS[x.beast], locked = n.state === 'locked', own = G.inv.weapons.filter((i) => i.id === w.id);
  let h = '<div class="det-head"><div class="det-ic" style="--rc:' + rar(w.rarity) + '">' + icon(w.type, rar(w.rarity)) + '</div><div><div class="det-nm">' + esc(w.name) + '</div><small>' + esc(LINE_NAMES[x.line]) + ' · ' + esc(nameKnown(x.beast) ? B.short : '?') + '</small></div></div>' +
    '<div class="stats"><div><span>ATK</span><b>' + w.atk + '</b></div><div><span>' + esc(statText(w.sub).replace(/ [^ ]*$/, '')) + '</span><b>' + esc(statText(w.sub).split(' ').pop()) + '</b></div><div><span>' + esc(TX.hud.temper) + '</span><b>' + (x.wear === 1 ? '±0%' : signed(x.wear - 1)) + '</b></div><div><span>' + esc(TOLLS[x.toll.element].name) + '</span><b class="el-b">' + elIcon(x.toll.element) + '+' + x.toll.add + '</b></div></div>';
  if (w.passive) h += '<p><b>' + esc(w.passive.name) + '.</b> ' + esc(w.passive.text) + '</p>';
  if (x.perks) h += '<ul class="fx">' + perkList(x.perks) + '</ul>';
  h += '<p class="flavour">' + esc(w.desc) + '</p>';
  for (const i of own) {
    const by = equippedBy(i.uid);
    h += '<div class="own">' + icon(w.type, rar(w.rarity)) + '<span>' + (by ? LB.wornBy + ' ' + esc(HEROES[by].name) : esc(w.name)) + '</span>' + HERO_IDS.filter((id) => id !== by && G.party.heroes[id] && G.party.heroes[id].unlocked).map((id) => btn('equip', id + ':' + i.uid, HEROES[id].name, 'sm')).join('') + '</div>';
  }
  if (locked) return h + '<div class="hp-btns hpin"><span class="wd-why">' + icon('lock', '#b9b4ac') + esc(nameKnown(x.beast) ? TX.quelled(B.short) + ': ' + TX.cannot.locked.toLowerCase() : TX.cannot.locked) + '</span></div>';
  const from = n.from ? weaponByUid(n.from) : null, parents = n.node.parents.map((id) => WEAPONS[id].name);
  if (n.state !== 'owned') {
    const ok = affords(n.cost), label = from ? LB.reforge : parents.length ? LB.outright : LB.forge;
    h += h4(from ? LB.reforge + ': ' + WEAPONS[from.id].name : label) + costRows(n.cost);
    h += '<div class="hp-btns hpin">' + btn('forge', w.id + ':' + (from ? n.from : ''), label, 'gold', ok ? false : lacks(n.cost), icon('bench', '#fff8ea'));
    if (from) { const c = outrightCost(n.node); h += btn('forge', w.id + ':', LB.outright, 'ghost', affords(c) ? false : lacks(c)); h += '<small class="fine">' + LB.outright + ': ' + fmtInt(c.glint) + ' Glint, ' + c.items.map((i) => itemName(i[0]) + ' ×' + i[1]).map(esc).join(', ') + '</small>'; }
    else if (parents.length) h += '<small class="fine">' + LB.reforge + ': ' + parents.map(esc).join(' / ') + '</small>';
    h += '</div>';
  }
  return h;
}
function tradePage() {
  let h = '<div class="trade scroll" data-scroll="list">';
  for (const id of BEAST_IDS) {
    const B = BEASTS[id], ok = quelledOf(id) > 0, c = { glint: GALL_TRADE.glint[B.tier], items: [[MATS[id].chip, GALL_TRADE.chips]].concat(GALL_TRADE.extra[B.tier] || []) }, g = MATS[id].g;
    h += '<div class="card tr-card' + (ok ? '' : ' out') + '"><div class="det-head"><div class="det-ic" style="--rc:' + rar(ITEMS[g].rarity) + '">' + itemIcon(g) + '</div><div><div class="det-nm">' + (ok ? esc(itemName(g)) : inked(2)) + '</div><small>' + esc(ok ? B.short + ' · ' + itemCount(g) : TX.cannot.locked) + '</small></div></div>' + (ok ? costRows(c) + '<div class="hp-btns">' + btn('trade', id, LB.trade, 'gold sm', affords(c) ? false : lacks(c)) + '</div>' : '') + '</div>';
  }
  return h + '</div>';
}

// ---- harness -------------------------------------------------------------------------
const _gear = {};
function harnessOf() {
  const l = W('harnessNodes'), owned = sub('armor').owned || EMPTY, out = {};
  for (const id in ARMOR_PIECES) {
    const p = ARMOR_PIECES[id], g = Array.isArray(l) ? l.find((x) => x && x.piece && (x.piece === id || x.piece.id === id)) : null, lv = numOr(owned[id], 0);
    out[id] = g ? { state: g.state, level: numOr(g.level, lv), cost: g.cost === undefined ? null : g.cost } : { state: lv ? 'owned' : !ARMOR_SETS[p.set].beast || quelledOf(ARMOR_SETS[p.set].beast) ? (affords(p.cost) ? 'ready' : 'short') : 'locked', level: lv, cost: lv ? null : p.cost };
  }
  return out;
}
PAGES.harness = () => {
  const S = P.sel, nodes = harnessOf(), worn = (sub('armor').worn || EMPTY)[S.hero] || EMPTY, gw = W('gearOf', S.hero, _gear) || EMPTY;
  if (!S.piece) S.piece = worn.mantle || Object.keys(ARMOR_PIECES)[0];
  let sets = '';
  for (const sid in ARMOR_SETS) {
    const s = ARMOR_SETS[sid]; let n = 0, cells = '';
    ARMOR_SLOTS.forEach((slot) => {
      const id = 'ha_' + sid + '_' + slot, x = nodes[id], on = worn[slot] === id;
      if (on) n++;
      cells += '<button class="piece s-' + x.state + (S.piece === id ? ' on' : '') + (on ? ' worn' : '') + '" data-act="sel" data-arg="piece:' + id + '" aria-label="' + esc(ARMOR_PIECES[id].name) + '" title="' + esc(ARMOR_PIECES[id].name) + '"><i>' + icon(slot, x.state === 'locked' ? '#c9c2dc' : s.colors.b) + '</i>' + (x.level > 0 ? '' : x.state === 'locked' ? '<b class="lk">' + icon('lock', '#b9b4c8') + '</b>' : x.state === 'ready' ? '<b class="go"></b>' : '') + '</button>';
    });
    sets += '<div class="aset" style="--a:' + s.colors.a + ';--b:' + s.colors.b + ';--c:' + s.colors.c + '"><div class="aset-t"><b>' + esc(s.name) + '</b><small>' + (s.beast ? esc(TIER_SHORT[s.tier]) + ' · ' + esc(nameKnown(s.beast) ? BEASTS[s.beast].short : '?') : 'First set') + '</small><span class="aset-n">' + '<i class="on"></i>'.repeat(n) + '<i></i>'.repeat(3 - n) + '</span></div><div class="aset-c">' + cells + '</div></div>';
  }
  // what this hero wears now
  let slots = '';
  for (const slot of ARMOR_SLOTS) { const p = ARMOR_PIECES[worn[slot]]; slots += '<div class="wslot">' + icon(slot, p ? ARMOR_SETS[p.set].colors.b : '#d8d0c0') + '<span><small>' + esc(ARMOR_SLOT_NAMES[slot]) + '</small><b>' + esc(p ? p.name : LB.bare) + '</b></span>' + (p ? '<button class="mini-x" data-act="strip" data-arg="' + slot + '" aria-label="' + esc(LB.takeOff + ' ' + p.name) + '">' + icon('close') + '</button>' : '') + '</div>'; }
  let res = ''; const R = gw.res || EMPTY;
  for (const e of ELEMENT_IDS) if (ELEMENTS[e]) { const v = numOr(W('resistOf', S.hero, e), numOr(R[e], 0)); if (e !== 'none') res += '<span class="res' + (v < 0 ? ' neg' : v > 0 ? ' pos' : '') + '" title="' + esc(elName(e)) + '">' + elIcon(e) + signed(v) + '</span>'; }
  const sum = '<div class="wearing"><div class="wslots">' + slots + '</div><div class="wsum"><b>DEF +' + Math.round(numOr(gw.def, 0)) + '</b>' + res + '</div></div>';
  return '<div class="hs-top">' + heroSegs('sel') + '</div><div class="split harness"><div class="scroll hl" data-scroll="list">' + sum + sets + '</div><div class="hd detail scroll" data-scroll="det">' + pieceDetail(S.piece, nodes[S.piece], worn) + '</div></div>';
};
function pieceDetail(id, n, worn) {
  const p = ARMOR_PIECES[id], s = ARMOR_SETS[p.set], lv = Math.max(1, n.level), def = (l) => Math.round(p.def * (1 + ARMOR_UPGRADE.defPer * (l - 1))), on = worn[p.slot] === id, max = n.level >= ARMOR_UPGRADE.max;
  let cnt = 0; for (const k of ARMOR_SLOTS) if (ARMOR_PIECES[worn[k]] && ARMOR_PIECES[worn[k]].set === p.set) cnt++;
  let res = ''; for (const e in s.res) res += '<span class="res ' + (s.res[e] < 0 ? 'neg' : 'pos') + '">' + elIcon(e) + esc(elName(e)) + ' ' + signed(s.res[e]) + '</span>';
  const bonus = (need, b) => '<li class="' + (cnt >= need ? 'lit' : '') + '"><b>' + need + ' · ' + esc(b.name) + '</b> ' + esc(statText(b.stats)) + (Object.keys(b.stats || EMPTY).length ? '. ' : '') + esc(perkText(b.perks)) + '</li>';
  let h = '<div class="det-head"><div class="det-ic" style="--rc:' + s.colors.b + '">' + icon(p.slot, s.colors.b) + '</div><div><div class="det-nm">' + esc(p.name) + '</div><small>' + esc(ARMOR_SLOT_NAMES[p.slot]) + ' · ' + esc(s.name) + (n.level ? ' · ' + (max ? 'Fully tempered' : n.level > 1 ? 'Tempered' : 'Forged') : '') + '</small></div></div>' +
    '<div class="det-st">DEF ' + def(lv) + (n.level && !max ? ' <span class="up">→ ' + def(lv + 1) + '</span>' : '') + '</div><div class="ress">' + res + '</div><ul class="fx sets">' + bonus(2, s.two) + bonus(3, s.three) + '</ul><p class="flavour">' + esc(s.desc) + '</p>';
  if (n.state === 'locked') return h + '<div class="hp-btns hpin"><span class="wd-why">' + icon('lock', '#b9b4ac') + esc(TX.cannot.locked) + '</span></div>';
  const cost = n.level ? (max ? null : n.cost || upCost(p, n.level)) : n.cost || p.cost, ok = affords(cost);
  if (cost) h += h4(n.level ? LB.temperUp + ' ' + (n.level + 1) + ' / ' + ARMOR_UPGRADE.max : LB.forge) + costRows(cost);
  h += '<div class="hp-btns hpin">' + (n.level ? (on ? btn('strip', p.slot, LB.takeOff, 'ghost') : btn('wear', id, LB.wear, 'gold')) + (cost ? btn('temper', id, LB.temperUp, on ? 'gold' : '', ok ? false : lacks(cost)) : '<span class="wd-why">' + esc(TX.cannot.max) + '</span>') : btn('craft', id, LB.forge, 'gold', ok ? false : lacks(cost), icon('bench', '#fff8ea')));
  return h + '</div>';
}
/** The next tempering step of an owned piece, in case huntgear does not send it. */
function upCost(p, level) {
  const u = ARMOR_UPGRADE.steps[level - 1], m = MATS[ARMOR_SETS[p.set].beast] || ARMOR_SETS[p.set].temper;
  if (!u) return null;
  const items = [[m.chip, u.chips]]; if (u.gall) items.push([m.g, u.gall]); for (const i of u.items || []) items.push(i);
  return { glint: Math.round(u.glint * ARMOR_UPGRADE.tierMul[p.tier]), items };
}

// ---- field book ------------------------------------------------------------------------
/** What the chosen blow and element meet on a part. */
function zoneOf(id, p) {
  const S = P.sel, i = Math.max(0, BLOWS.indexOf(S.blow)), B = BEASTS[id], gs = B.gauge && B.gauge.states ? B.gauge.states.find((x) => x.zone && x.zone[p.id]) : null;
  const z = S.cond === 'broken' && p.after ? p.after : S.cond === 'open' && p.open ? p.open : S.cond === 'gauge' && gs ? gs.zone[p.id] : p.zone;
  return z[i] * (S.el === 'none' ? 1 : (B.elem[S.el] || 1) * ((p.el && p.el[S.el]) || 1));
}
function zonePaint(id) { const B = BEASTS[id]; return (p) => { const q = TUNE.quality[qualityIndex(zoneOf(id, p))]; return { fill: q.color, label: String(B.parts.indexOf(p) + 1) }; }; }
PAGES.book = () => {
  const S = P.sel, id = S.beast, B = BEASTS[id], L = loreOf(id), R = LORE.ranks, sh = (k) => shows(id, k), known = nameKnown(id), ty = sub('tally')[id] || EMPTY;
  let list = '';
  for (const b of BEAST_IDS) { const k = nameKnown(b), l = loreOf(b); list += '<button class="bk' + (b === id ? ' on' : '') + '" data-act="page" data-arg="' + b + '">' + beastCv(b, k ? 'colour' : 'blot', 'bk-cv', 'data-pad="3"') + '<span><b>' + (k ? esc(BEASTS[b].short) : '?') + '</b><small>' + esc(R[l.rank].name) + ' · ' + esc(TIER_SHORT[BEASTS[b].tier]) + '</small></span></button>'; }
  const from = R[L.rank].at, to = L.next ? L.next.at : from, f = L.next ? clamp01((L.pts - from) / (to - from)) : 1;
  let h = '<div class="bp-head"><div><h3>' + (known ? esc(B.name) : inked(3)) + '</h3><i>' + (known ? esc(B.epithet) : esc(B.book.silhouette)) + '</i></div><div class="bp-rank"><b>' + esc(R[L.rank].name) + '</b><span class="bar"><i style="transform:scaleX(' + f.toFixed(3) + ')"></i></span><small>' + (L.next ? L.pts + ' / ' + to + ' · ' + esc(L.next.name) : String(L.pts)) + '</small></div></div>';
  // figure: the painted beast, and from "Known" on its hit zones
  const zones = sh('zones');
  h += '<div class="bp-fig">' + beastCv(id, zones ? 'zones' : known ? 'colour' : 'blot', 'bp-cv') + '</div>';
  if (zones) {
    const anyOpen = B.parts.some((p) => p.open), gs = B.gauge && B.gauge.states ? B.gauge.states.find((x) => x.zone) : null;
    h += '<div class="zctl"><div class="segs">' + BLOWS.map((b) => seg('sel', 'blow:' + b, BLOW_NAMES[b], S.blow === b)).join('') + '</div><div class="segs els">' + seg('sel', 'el:none', 'Physical', S.el === 'none') + ELEMENT_IDS.filter((e) => e !== 'none' && ELEMENTS[e]).map((e) => '<button class="seg elb' + (S.el === e ? ' on' : '') + '" data-act="sel" data-arg="el:' + e + '" aria-pressed="' + (S.el === e) + '" aria-label="' + esc(elName(e)) + '" title="' + esc(elName(e)) + '">' + elIcon(e) + '</button>').join('') + '</div>' +
      '<div class="segs">' + seg('sel', 'cond:whole', 'Whole', S.cond === 'whole') + seg('sel', 'cond:broken', 'Broken', S.cond === 'broken') + (anyOpen ? seg('sel', 'cond:open', 'Down', S.cond === 'open') : '') + (gs ? seg('sel', 'cond:gauge', gs.id.charAt(0).toUpperCase() + gs.id.slice(1), S.cond === 'gauge') : '') + '</div></div><p class="fine">' + esc(BLOW_NAMES[S.blow]) + ': ' + esc(BLOW_TEXT[S.blow]) + '.</p>';
    h += '<div class="zones">';
    B.parts.forEach((p, i) => {
      const z = zoneOf(id, p), q = TUNE.quality[qualityIndex(z)];
      const tag = (p.brk ? (p.brk.length > 1 ? 'breaks twice' : 'breaks') : '') + (p.sever ? 'can be severed' : '') + (p.back ? (p.brk || p.sever ? ', ' : '') + 'climbable' : '') + (p.when ? (p.brk || p.sever || p.back ? ', ' : '') + (p.when === 'flipped' ? 'when it is on its back' : 'when it is out') : '');
      h += '<button class="zrow' + (S.part === p.id ? ' on' : '') + '" data-act="part" data-arg="' + p.id + '" aria-pressed="' + (S.part === p.id) + '"><u>' + (i + 1) + '</u><b>' + esc(p.name) + '</b><small>' + esc(tag) + '</small><em style="--q:' + q.color + '">' + z.toFixed(2) + ' <span>' + esc(q.label) + '</span></em></button>';
    });
    h += '</div>';
  } else h += '<div class="zlock">' + icon('lock', '#b9b4ac') + '<span>' + esc(R[3].name) + ': ' + R[3].at + '</span>' + inked(5) + '</div>';
  // prose
  h += '<div class="bp-cols"><div>';
  h += h4(LB.where) + '<p>' + (sh('habitat') ? esc(B.book.habitat) : inked(5)) + '</p>';
  if (sh('look')) h += '<p>' + esc(B.look) + '</p>'; else h += '<p>' + inked(9) + '</p>';
  h += h4('Manner') + '<p>' + (sh('manner') ? esc(B.book.manner) + ' ' + esc(B.book.tip) : inked(7)) + '</p>';
  h += h4('Signs'); if (sh('signs')) { h += '<ul class="fx">'; for (const k of ['print', 'mark', 'shed', 'feed']) h += '<li>' + esc(B.signs[k]) + '</li>'; h += '</ul>'; } else h += '<p>' + inked(6) + '</p>';
  h += '</div><div>';
  h += h4('What undoes it');
  if (!sh('best')) h += '<p>' + inked(2) + '</p>';
  else if (B.weather) { h += '<div class="coats">'; for (const a in B.weather) { const c = B.weather[a]; if (c && c.element) h += '<div>' + elIcon(c.element) + '<span><b>' + esc(c.name) + '</b><small>' + esc((HUNT_AREAS[a] || EMPTY).name) + '</small></span>' + c.best.map((e) => elIcon(e)).join('') + '</div>'; } h += '</div>'; }
  else h += '<div class="chips">' + B.best.map((e) => elChip(e)).join('') + '</div>';
  h += h4('Tolls');
  if (sh('tolls')) { h += '<div class="tolls">'; for (const t of TOLL_IDS) h += '<div title="' + esc(TOLLS[t].text) + '">' + elIcon(t) + '<span>' + esc(TOLLS[t].name) + '</span>' + paws(B.toll[t] || 0) + '</div>'; h += '</div>'; } else h += '<p>' + inked(6) + '</p>';
  h += h4('Breaks');
  if (sh('breakables')) { h += '<ul class="fx">'; const seen = {}; for (const p of B.parts) if (p.brk || p.sever) { const n = p.name.replace(/^(Left|Right) /, ''); if (seen[n]) continue; seen[n] = 1; h += '<li><b>' + esc(n) + '</b> ' + (p.sever ? 'can be severed (Edge or Point)' : p.brk.length > 1 ? 'breaks twice' : 'breaks') + '</li>'; } h += '</ul>'; } else h += '<p>' + inked(4) + '</p>';
  h += '<div class="bp-tally">' + (ty.quelled ? '<span><b>' + ty.quelled + '</b> ' + esc(TX.quelled('').trim().replace(/^is /, '')) + '</span>' + (ty.best ? '<span><b>' + mmss(ty.best) + '</b> ' + esc(TX.best) + '</span>' : '') + (ty.max >= TUNE.size.giant ? '<span class="stamp">' + esc(TX.size.bigStamp) + '</span>' : '') + (ty.min && ty.min <= TUNE.size.runt ? '<span class="stamp">' + esc(TX.size.smallStamp) + '</span>' : '') : '<span>' + LB.never + '</span>') + '</div>';
  h += '</div></div>';
  // attacks
  h += h4('Habits worth knowing');
  if (sh('attacks')) { h += '<div class="atks">'; for (const a of B.attacks) h += '<div><b>' + (a.element !== 'none' ? elIcon(a.element) : '') + esc(a.name) + '</b><span>' + esc(a.tell) + '</span><i>' + esc(a.answer) + '</i></div>'; h += '</div>'; } else h += '<p>' + inked(12) + '</p>';
  // materials
  h += h4('What it leaves behind');
  if (sh('materials')) {
    h += '<div class="mats">'; const odds = sh('odds'), seen = {};
    for (const k of ['c1', 'c2', 'u', 'm', 'p', 't', 'g', 'chip']) {
      const it = matOf(id, k); if (!it || seen[it]) continue; seen[it] = 1;
      const src = []; for (const s in B.drops) { let sum = 0, w = 0; for (const r of dropTable(id, s)) { sum += r[1]; if (matOf(id, r[0]) === it) w += r[1]; } if (w) { const p = SRC[s] ? null : B.parts.find((x) => x.drop === s); src.push((SRC[s] || (p ? p.name.replace(/^(Left|Right) /, '') + ', broken' : s)) + (odds ? ' ' + pc(w / sum) : '')); } }
      h += '<div>' + itemIcon(it) + '<span><b>' + esc(itemName(it)) + '</b><small>' + esc(src.join(' · ')) + '</small></span><em>' + itemCount(it) + '</em></div>';
    }
    h += '</div>';
  } else h += '<p>' + inked(10) + '</p>';
  h += h4('Told by the fire') + (sh('story') ? '<p class="hand">' + esc(B.book.story) + '</p>' : '<p>' + inked(16) + '</p>');
  return '<div class="book"><div class="bk-list scroll" data-scroll="list">' + list + '</div><div class="hd bk-page scroll" data-scroll="page">' + h + '</div></div>';
};

// -----------------------------------------------------------------------------
// 10. THE END OF A WRIT
// -----------------------------------------------------------------------------
/** End-of-writ page, from the 'hunt:complete' / 'hunt:failed' payload. Safe to call directly and from the event at once. */
export function result(payload) {
  if (!st.built || !payload) return;
  const failed = !!payload.reason, key = (failed ? 'f:' : 'c:') + payload.writId;
  if (st.lastKey === key && st.clock - st.lastAt < 4) return;          // hunt.js may both emit the event and call us
  st.lastKey = key; st.lastAt = st.clock;
  const w = writOf(payload.writId), items = [];
  if (!failed) for (const i of payload.items || []) items.push([i[0], i[1]]);          // what the writ paid
  const gl = ((failed ? payload.items : payload.gleaned) || []).map((i) => [i[0], i[1]]);   // what was picked up on the way
  st.pendResult = { failed, reason: payload.reason || '', writ: w, writId: payload.writId, beastId: payload.beastId || (w && w.beast), time: numOr(payload.time, 0), best: payload.best, items, gleaned: gl,
    glint: numOr(payload.glint, 0), xp: numOr(payload.xp, 0), starseeds: numOr(payload.starseeds, 0), mark: payload.mark || 0, size: payload.size, breaks: payload.breaks, tip: TX.tips[Math.floor(Math.random() * TX.tips.length)] };
  if (P.open) { const r = st.pendResult; st.pendResult = null; showResult(r); return; }     // given up from the slate itself
  st.pendT = failed ? 2.6 : 0.5;
  if (failed) curtain(TX.result.fail, payload.reason === 'time' ? TX.failTime : payload.reason === 'gone' ? TX.failGone : TX.failWicks, 'k-fail', 2.6);
}
function showResult(r) {
  if (!P.open) showPanel();
  P.result = r; P.ask = null; P.dirty = false;
  const B = BEASTS[r.beastId], name = r.writ ? r.writ.name : r.writId;
  let d = 0; const late = () => ' style="--d:' + (0.35 + (d++) * 0.09).toFixed(2) + 's"';
  const tiles = (l) => l.map((i) => '<div class="rt" ' + late() + '><i style="--rc:' + rar(ITEMS[i[0]] ? ITEMS[i[0]].rarity : 1) + '">' + itemIcon(i[0]) + '<b>×' + i[1] + '</b></i><span>' + esc(itemName(i[0])) + '</span></div>').join('');
  let h = '<div class="hp-shade"></div><div class="rs ' + (r.failed ? 'fail' : 'ok') + '"><div class="rs-in scroll"><div class="rs-stamp">' + esc(r.failed ? TX.result.fail : TX.result.ok) + '</div><h2>' + esc(name) + '</h2>';
  if (B) h += beastCv(r.beastId, r.failed && !nameKnown(r.beastId) ? 'blot' : 'colour', 'rs-cv') + '<p class="rs-sub">' + esc(r.failed ? (r.reason === 'time' ? TX.failTime : r.reason === 'gone' ? TX.failGone : TX.failWicks) : B.tier === 4 ? TX.wakesApex : TX.wakes) + '</p>';
  if (!r.failed) {
    const fresh = r.best === true || (typeof r.best === 'number' && r.time > 0 && r.time <= r.best + 0.01), best = typeof r.best === 'number' ? r.best : 0;
    h += '<div class="rs-facts"><span>' + icon('clock', '#fff8ea') + '<b>' + mmss(r.time) + '</b><small>' + esc(fresh ? TX.newBest : best ? TX.best + ' ' + mmss(best) : TX.hud.time) + '</small></span>';
    const br = Array.isArray(r.breaks) ? r.breaks.length : typeof r.breaks === 'number' ? r.breaks : 0;
    if (br) h += '<span>' + icon('plate', '#ff8a5a') + '<b>' + br + '</b><small>' + esc(TX.broke('').trim()) + '</small></span>';
    const z = sizeText(r.size); if (z) h += '<span class="stamp">' + esc(z) + '</span>';
    h += '</div><div class="chips mid">' + payChips({ glint: r.glint, xp: r.xp, starseeds: r.starseeds, items: [] }) + '</div>';
    if (r.items.length) h += h4(LB.rewards) + '<div class="rts">' + tiles(r.items) + '</div>';
  }
  if (r.gleaned.length) h += h4(r.failed ? LB.keep : TX.glean) + '<div class="rts">' + tiles(r.gleaned) + '</div>';
  const m = markText(r.mark); if (m) h += '<div class="rs-mark">' + icon('flame', '#6ff2e0') + '<div><b>' + esc(TX.mark(m.name)) + '</b><small>' + esc(m.text) + '</small></div></div>';
  if (r.failed) h += '<p class="rs-tip">' + icon('book', '#c9b8ff') + '<span>' + esc(r.tip) + '</span></p>';
  h += '</div><div class="hp-btns">' + (r.failed && r.writ ? btn('again', r.writId, TX.repeat, 'gold') : btn('home', '', TX.goHome, 'gold', false, icon('lamp', '#ff8a3a'))) + btn('close', '', TX.stay, '') + '</div></div>';
  hud.panel.className = 'hp on t-result'; hud.panel.setAttribute('aria-label', r.failed ? TX.result.fail : TX.result.ok);
  hud.panel.innerHTML = h + '<div class="hp-ask"></div>';
  P.body = null;
  paintAll();
  const b = hud.panel.querySelector('.btn'); if (b) b.focus({ preventScroll: true });
  chime(r.failed ? 'ui:error' : 'camp:cleared', 0.8);
}
function sizeText(s) {
  if (s === undefined || s === null || s === false) return '';
  if (typeof s === 'number') return s >= TUNE.size.giant ? TX.size.bigStamp : s <= TUNE.size.runt ? TX.size.smallStamp : '';
  if (typeof s === 'object') return sizeText(s.id !== undefined ? s.id : s.scale);
  return TX.size[s] || '';
}
/** `mark` = the Trail Mark just earned: a number, or a MARKS entry. 0 / null / false = none. */
function markText(m) { if (!m) return null; if (typeof m === 'object') return m.name ? m : null; const e = MARKS[m - 1]; return typeof m === 'number' && m > 1 && e ? e : null; }

// -----------------------------------------------------------------------------
// 11. INIT / UPDATE
// -----------------------------------------------------------------------------
/** Link the style sheet if index.html does not, build the layer, subscribe. Needs ui.init to have run (it rewrites #ui-root). */
export function init(ctx) {
  if (!HAS_DOM || st.built) return;
  const root = (ctx && ctx.uiRoot) || document.getElementById('ui-root');
  if (!root) return;
  if (!document.querySelector('link[href*="huntui.css"]')) {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    try { l.href = new URL('./huntui.css', import.meta.url).href; } catch (err) { l.href = 'src/huntui.css'; }
    document.head.appendChild(l);
  }
  st.root = root; st.camera = (ctx && ctx.camera) || G.three.camera;
  st.vw = window.innerWidth || 1280; st.vh = window.innerHeight || 720;
  P.el = root;
  buildLayer();
  bindPanel();
  bindEvents();
  st.built = true;
  window.addEventListener('resize', () => {
    st.vw = window.innerWidth || st.vw; st.vh = window.innerHeight || st.vh; st.rectT = 0; hud.planSig = '';
    if (P.open) paintAll();
  });
}

let lastErr = -10;
/** Called by hunt.js once per frame in every mode, real seconds. Never throws. */
export function update(dt) {
  if (!st.built) return;
  dt = dt > 0 ? Math.min(dt, 0.1) : 0;
  st.clock += dt;
  try { step(dt); } catch (err) { if (st.clock - lastErr > 2) { lastErr = st.clock; console.error('[huntui] update failed', err); } }
}
function hideWorld() {
  if (floatsLive) { for (const f of floatPool) { f.on = false; setOp(f.el, 0); } floatsLive = 0; }
  setOp(hud.aim, 0);
}
function step(dt) {
  floatBudget = 10;
  if (!st.layer.isConnected && st.root) st.root.appendChild(st.layer);       // ui.js rebuilt its root after us
  if (P.open) {
    if (G.mode !== 'menu') hidePanel();
    else { panelInput(dt); if (P.open && P.dirty && !P.result) render(false); }
    if (P.open) { hud.off = true; setShow(hud.hh, false); setCls(st.root, 'hunt-on', false); setShow(hud.curtain, false); hideWorld(); return; }
  }
  const play = G.mode === 'play', run = play ? runOf() : null;
  hud.off = !run;
  setShow(hud.hh, !!run); setCls(st.root, 'hunt-on', !!run);
  setShow(hud.curtain, play);
  if (!play) { hideWorld(); return; }
  if (run) {
    st.rectT -= dt;
    if (st.rectT <= 0) { st.rectT = 1; measure(); }
    updateHud(dt, run);
  }
  updateWorld(dt, run);
  updateFeed(dt);
  updateCurtain(dt);
  if (st.pendResult) { st.pendT -= dt; if (st.pendT <= 0 && !G.dialogue.active) { const r = st.pendResult; st.pendResult = null; showResult(r); } }
}
