import {artDisplayName} from './locality.js';
import {timeSetting,dateBadge} from './timeSetting.js';
import { chooseStyle } from './worldStyle.js';
import {entryMark} from './submaps/entryMark.js';
import {worldLabel,indoorTitle,visitLabel} from './submaps/circulation.js';
import {indoorMap} from './indoorMap.js';
import {indoorMini,miniDestination} from './submaps/mini.js';
import {distanceKm,shortDistance} from './distance.js';
import {landReadings,showLocality,formatTemperature} from './weather/landReadings.js';
import {inWater,flightElevation} from './pet/travel.js';
import { businessChat, businessPage, closeBusinessView } from './business.js';
import { dialogueChoice, hudActions, menuFrame, styleButton, stylePicker, menuIcon, mainMenu, menuShortcut, controlsGuide, installMenuStyle } from './worldMenu.js';
import {questComplete} from './questAlerts.js';
import {once as accountReward} from './pet/agles.js';
import { portrait as fieldPortrait } from './fieldPortrait.js';
import { recentTeleports } from './teleportHistory.js';
import { t, htmlText as msg, number, locale } from './i18n.js';
import { promptLabel, plantLabel, animalLabel } from './fieldLabels.js';
import { sampleCatalog } from './materials.js';
import { fieldEntries } from './fieldJournal.js';
import { journalCredits } from './dataCredits.js';
import { artworks } from './berkeley/publicArt.js';
import { artCollection, artMapButton } from './artCollection.js';
import { passport } from './passport.js';
import { autoFpsTarget, compactGraphics, redraw } from './quality/index.js';
import { survey } from './survey.js';
import { loadoutLock } from './loadout.js';
import { openFittingRoom } from './wardrobe/fittingRoom.js';
import { navigate } from './menu-keys.js';
// =============================================================================
// Lumenreach — ui.js
// Every pixel of interface: boot/title, HUD, world-space labels, dialogue,
// menus, death screen, touch controls, toasts.
// DOM only, inside #ui-root. Reads G / core / data, acts only through
// G.sys.* functions and bus events. See CONTRACT.md §10.10.
//
// Layout of this file:
//   1  helpers (DOM, formatting)          6  HUD: world-space pools (bars, numbers, tags)
//   2  icon + portrait glyphs             7  dialogue, title, death, modal
//   3  toasts, feed, banners              8  menus (frame + every screen)
//   4  HUD build                          9  (retired: there is no wishing)
//   5  HUD per-frame update     10  touch controls, events, init/update
// =============================================================================
import * as core from './core.js';
import { goHome, atHome, whyNot } from './home/travel.js';
import { dangerWord, dangerFor } from './gear.js';
import { G, C, on, emit, setMode, clamp, clamp01, fmtInt } from './core.js';
import {
  GAME, ELEMENTS, PHYSICAL, STATUSES, BIOMES, WEATHER, VILLAGE, LEVELS, LOOM, RARITY, CURRENCIES,
  HERO_IDS, HEROES, WEAPONS, RELICS, ITEMS, RECIPES, SHOPS, BOSSES, NPCS, QUESTS, COMMISSIONS,
  TIPS, WAYPOINTS, SHRINES, CAMPS, CHESTS, SHARDS, AREAS, WAYPOINT_MAP, CAMP_MAP, SHRINE_MAP,
  QUEST_OBJECT_MAP,
} from './data.js';
import { trapIcon } from './trapping/icons.js';
import { TRAPS, HUSH } from './trapping/rules.js';
import { faceOf, onFace } from './anime/portraits.js';
import * as login from './account.js';
import {garage,equippedCar} from './berkeley/garage.js';
import { buildQuestList } from './trybox.js';
import { titles as earnedLabels } from './title-data.js';
import {cellBlock} from './berkeley/jailMap.js';
import { titleOptions, equipTitle, unlockTitle } from './titles.js';

const HAS_DOM = typeof document !== 'undefined';

// -----------------------------------------------------------------------------
// 1. HELPERS
// -----------------------------------------------------------------------------
/** Create an element. cls = class string, html = innerHTML (trusted, built from game data). */
function el(tag, cls, html) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html !== undefined && html !== null) n.innerHTML = html;
  return n;
}
/** Escape text that comes from data strings before it goes into innerHTML. */
function esc(s) {
  return String(s === undefined || s === null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
// Cached style writers: the HUD calls these every frame, the DOM is only touched when the value changed.
function setTx(n, s) { if (n._tx !== s) { n._tx = s; n.style.transform = s; } }
function setOp(n, v) { if (n._op !== v) { n._op = v; n.style.opacity = v; } }
function setTxt(n, s) { if (n._s !== s) { n._s = s; n.textContent = s; } }
function setCls(n, c, flag) { const k = '_c_' + c; flag = !!flag; if (n[k] !== flag) { n[k] = flag; n.classList.toggle(c, flag); } }
function setShow(n, flag) { flag = !!flag; if (n._sh !== flag) { n._sh = flag; n.style.display = flag ? '' : 'none'; } }
function setBg(n, c) { if (n._bg !== c) { n._bg = c; n.style.background = c; } }
function setDash(n, v) { if (n._d !== v) { n._d = v; n.style.strokeDashoffset = v; } }
/** Restart a CSS animation class on an element. */
function retrigger(n, cls) { n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); }

const sys = (name) => G.sys[name] || null;
/** Call G.sys.<mod>.<fn>(...args) if it exists; swallow errors from half-booted modules. */
function call(mod, fn, a, b, c) {
  const m = G.sys[mod];
  if (!m || typeof m[fn] !== 'function') return undefined;
  try { return m[fn](a, b, c); } catch (err) { console.warn('[ui] ' + mod + '.' + fn + ' failed', err); return undefined; }
}
const click = () => emit('ui:click', {});
const errSound = () => emit('ui:error', {});

const pct = (v, d = 0) => (v * 100).toFixed(d).replace(/\.0+$/, '') + '%';
const STAT_LABEL = {
  hp: 'HP', atk: 'ATK', def: 'DEF', hpPct: 'HP', atkPct: 'ATK', defPct: 'DEF', crit: 'Crit Rate', critDmg: 'Crit Damage',
  elemAll: 'Elemental Damage', physBonus: 'Physical Damage', energyRate: 'Energy Gain', healBonus: 'Healing',
  staminaSave: 'Stamina Thrift', skillCdr: 'Cooldown Cut', moveSpd: 'Move Speed',
};
const FLAT_STAT = { hp: 1, atk: 1, def: 1 };
function statLabel(k) {
  if (STAT_LABEL[k]) return STAT_LABEL[k];
  if (k.indexOf('elem_') === 0 && ELEMENTS[k.slice(5)]) return ELEMENTS[k.slice(5)].name + ' Damage';
  return k;
}
/** "ATK +6% · Crit Rate +4%" for a stats object scaled by mul. */
function statLine(stats, mul = 1) {
  if (!stats) return '';
  const out = [];
  for (const k in stats) {
    const v = stats[k] * mul;
    out.push(statLabel(k) + ' ' + (v >= 0 ? '+' : '') + (FLAT_STAT[k] ? Math.round(v) : pct(v, 1)));
  }
  return out.join(' · ');
}
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return sec >= 60 ? Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') : sec + 's';
}
const elemColor = (id) => (ELEMENTS[id] ? ELEMENTS[id].color : PHYSICAL.color);
const rarityColor = (r) => (RARITY[r] || RARITY[1]).color;

// -----------------------------------------------------------------------------
// 2. ICONS + PORTRAITS (original glyphs, inline SVG on a 24 x 24 grid)
// -----------------------------------------------------------------------------
// Each glyph is a list of parts "cls:pathdata" or "cls@cx,cy,r" joined by "|".
// cls: a = main colour fill + ink line, b = paper fill + ink line, k = ink fill, l = ink line,
//      o = thick ink line (outline for s), s = coloured line, w = white highlight line.
const BOWL = 'a:M3.5 11.5h17c0 5-3.6 8.5-8.5 8.5s-8.5-3.5-8.5-8.5z';
const CLOUD = 'b:M7 15a4 4 0 0 1 .6-8 5 5 0 0 1 9.6 1.2A3.4 3.4 0 0 1 17 15z';
const GLYPHS = {
  // elements
  ember: 'a:M12 2.5c.6 3.6 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.6 1.6-3.8 2.1-6 1.5.9 2.6 2 2.4 3.6 1-1.6 1.4-5 1-8.6z|b:M12 13.5c1.6 1.4 2.4 2.6 2.4 4a2.4 2.4 0 0 1-4.8 0c0-1.4.9-2.5 2.4-4z',
  rime: 'o:M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9|s:M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9|b@12,12,2.4',
  volt: 'a:M13.5 2 5 13.2h5.2L8.6 22 19 9.8h-5.6z',
  bloom: 'a@12,6.8,3.6|a@17.2,12,3.6|a@12,17.2,3.6|a@6.8,12,3.6|b@12,12,2.6',
  tide: 'a:M12 2.5c3 4.2 6.5 7.6 6.5 11.6a6.5 6.5 0 0 1-13 0c0-4 3.5-7.4 6.5-11.6z|w:M8.6 14.6c.4 2 1.6 3.2 3.4 3.4',
  lumen: 'a:M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z|b@12,12,2',
  none: 'a@12,12,7.5|b@12,12,3.2',
  // gear
  broom: 'a:M20 3L10 13|a:M7 12l5 5-5 5-5-5z',
  hammer: 'a:M4 7l5-5 12 12-5 5z|a:M2 19l9-9 3 3-9 9z',
  sword: 'a:M19.5 2.5l2 2L10 16l-2.5.5.5-2.5z|a:M5.2 14.2l4.6 4.6-1.8 1.8-1.6-1.6-2.6 2.6-1.4-1.4 2.6-2.6-1.6-1.6z',
  bow: 'o:M7.5 2.5c9 3.5 9 15.5 0 19|s:M7.5 2.5c9 3.5 9 15.5 0 19|l:M7.5 2.5v19M2.5 12h18.5M21 12l-3.2-2.5M21 12l-3.2 2.5',
  focus: 'l:M3.5 15.5c3-6 11-10 17-7|a@12,12,5.2|b@19.5,7.5,1.8|w:M9.6 10.6c.6-1 1.6-1.6 2.8-1.6',
  glaive: 'l:M4 20 15 9|a:M14 3.5c4 .2 6.5 2.8 6.5 6.6-2.6-1.8-5-1.6-7 .4l-2.6-2.6c1.4-1.2 2.6-2.6 3.1-4.4z',
  spear: 'l:M3.500 20.500 14.500 9.500|a:M21.500 2.500l-2.600 7-4.600.200.200-4.600z|l:M11.500 9.500l3 3',
  charm: 'l:M7 3.5c1.5 3.5 3 5.5 5 6.5 2-1 3.5-3 5-6.5|a:M12 9.5c2.6 2.8 4.5 4.8 4.5 7.2a4.5 4.5 0 0 1-9 0c0-2.4 1.9-4.4 4.5-7.2z',
  sigil: 'a@12,12,8.5|l:M12 6.5v11M7.2 9.2l9.6 5.6M16.8 9.2l-9.6 5.6',
  // currencies
  glint: 'a:M12 2.8l7.6 4.4v9.6L12 21.2l-7.6-4.4V7.2z|w:M8 9.4l4-2.3 4 2.3',
  starseed: 'a:M12 21c-4.6-2.4-6.8-6-6.8-9.6C5.2 7 8.4 4.4 12 3c3.6 1.4 6.8 4 6.8 8.4 0 3.6-2.2 7.2-6.8 9.6z|b:M12 7.6l1.2 3.2 3.2 1.2-3.2 1.2-1.2 3.2-1.2-3.2-3.2-1.2 3.2-1.2z',
  shard: 'a:M13.5 2 19 10.5 14.5 22 6 15.5 8 6.5z|l:M8 6.5l6.5 15.5M19 10.5 6 15.5|w:M10 9l3-3.5',
  gem: 'a:M7 4h10l4 5.5L12 21 3 9.5z|l:M3 9.5h18M9.2 9.5 12 21M14.8 9.5 12 21',
  buff: 'a:M12 3l7 8h-4v9H9v-9H5z',
  recipe: 'b:M6 3h9l4 4v14H6z|l:M9.2 11h6.6M9.2 14.5h6.6M9.2 18h4|a:M15 3v4h4z',
  // materials
  ore: 'a:M4 16l3.5-8L13 5l6 4.5L21 17l-6 3.5H7.5z|l:M7.5 8l4 5 7.5-3.5M11.5 13 7.5 20.5M11.5 13 21 17',
  log: 'a:M4.5 10.5 15 5.5l4.5 6.5L9 17.5z|b@6.8,14,3.6|l:M6.8 12.2a1.8 1.8 0 1 1-.1 0M12 8.6l4.6-2.2M12.6 13.6l4.4-2.2',
  stick: 'o:M5 19 17 5M9 18 20 11M11 12 9 7|s:M5 19 17 5M9 18 20 11M11 12 9 7',
  seed: 'a:M12 21c-4-1.8-6-4.6-6-8 0-2.6 2.6-4.4 6-4.4s6 1.8 6 4.4c0 3.4-2 6.2-6 8z|b:M12 8.6c0-3 1.6-5 5-5.6 0 3.4-1.8 5.4-5 5.6z|w:M9 12.5c.2 1.8.8 3 1.8 4.2',
  axe: 'o:M6 20.5 15.5 6|s:M6 20.5 15.5 6|b:M12.4 3.6c3.6-1 6.8.6 8.4 4.4-2 .4-3.2 1.4-4 3.2l-5-3.4z',
  ingot: 'a:M6.5 8.5h11L21 17H3z|b:M6.5 8.5h11l-1.6-3H8.1z',
  core: 'a@12,12,8|b@12,12,3.6|l:M12 4v3.5M12 16.5V20M4 12h3.5M16.5 12H20',
  crown: 'a:M3.5 18l-1-10 5.5 4.5L12 5l4 7.5L21.5 8l-1 10z|l:M3.5 18h17',
  dust: 'a@8,15,3.2|a@15.5,16.5,2.4|a@12.5,9,2.8|a@18,9.5,1.4|a@6.5,7.5,1.4',
  scroll: 'b:M6 5.5h11a2 2 0 0 1 2 2v9.5H8a2 2 0 0 1-2-2z|a:M6 5.5a2 2 0 0 0-2 2V9h2zM19 17v1.5a2 2 0 0 1-2 2H8a2 2 0 0 0 2-2V17z|l:M9.5 9.5h6M9.5 13h6',
  mask: 'b:M5 4.5h14v8c0 4.5-3 7.5-7 8.5-4-1-7-4-7-8.5z|k:M8.5 10h7v1.8h-7z|l:M12 4.5v3.5M9.8 16h4.4',
  oil: 'a:M8 9.5h8l1.5 3V20a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-7.5z|b:M9.5 5h5v4.5h-5z|l:M9.5 3.5h5',
  filament: 'o:M5 19c2-7 6-2 8-8s4-4 6-7|s:M5 19c2-7 6-2 8-8s4-4 6-7|b@5,19,1.6|b@19,4,1.6',
  plate: 'a:M12 3l8 4.5v6.5c0 3.5-3.5 6-8 7.5-4.5-1.5-8-4-8-7.5V7.5z|l:M12 3v18.5M4.6 11h14.8',
  spore: 'l:M12 6.5V3M7 8 5 6M17 8l2-2|a@12,13,6.5|b@9.8,11,1.5|b@14.4,13.4,1.2|b@11.4,16,1',
  fang: 'a:M7 4c4-1.5 7-1.5 10 0-.5 7-2.5 12.5-5 16.5C9.5 16.5 7.5 11 7 4z|w:M10 7.5c.3 3 1 5.4 2 7.4',
  scale: 'a:M12 3c5 3.2 7.5 6.8 7.5 10.4A7.5 7.5 0 0 1 12 21a7.5 7.5 0 0 1-7.5-7.6C4.5 9.8 7 6.2 12 3z|l:M7 13c1.6 1.8 3.2 2.6 5 2.6s3.4-.8 5-2.6M9.2 9.6c.9.9 1.8 1.3 2.8 1.3s1.9-.4 2.8-1.3',
  heart: 'a:M12 20.5C6 16.5 3.2 13 3.2 9.4A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 8.8 1.8c0 3.6-2.8 7.1-8.8 11.1z|l:M12 7.6c-1 2-1 4 0 6',
  // ingredients
  berry: 'a@8.5,15,4.2|a@15.5,15,4.2|a@12,10,4.2|l:M12 5.8c0-1.6.8-2.6 2.4-3.2',
  wheat: 'l:M12 21V8|a:M12 3c1.6 1.4 1.6 3.4 0 5-1.6-1.6-1.6-3.6 0-5zM7.6 6.6c2 .2 3.4 1.6 3.6 3.8-2-.2-3.4-1.6-3.6-3.8zM16.4 6.6c-2 .2-3.4 1.6-3.6 3.8 2-.2 3.4-1.6 3.6-3.8zM7.6 11.6c2 .2 3.4 1.6 3.6 3.8-2-.2-3.4-1.6-3.6-3.8zM16.4 11.6c-2 .2-3.4 1.6-3.6 3.8 2-.2 3.4-1.6 3.6-3.8z',
  egg: 'a:M12 3c3.6 0 6.5 5.6 6.5 10.2a6.5 6.5 0 0 1-13 0C5.5 8.6 8.4 3 12 3z|k@10,10,.9|k@14,12.5,.9|k@10.5,15.5,.9',
  nut: 'a:M5.5 10.5c0 6 3 9.5 6.5 10.5 3.5-1 6.5-4.5 6.5-10.5z|b:M4.5 10.5C4.5 6.6 7.8 4.6 12 4.6s7.5 2 7.5 5.9z|l:M12 4.6V2.8',
  honey: 'a:M8 4.5l3.6 2v4.2L8 12.8 4.4 10.7V6.5zM16 4.5l3.6 2v4.2L16 12.8l-3.6-2.1V6.5zM12 11.8l3.6 2v4.2L12 20l-3.6-2v-4.2z',
  mushroom: 'b:M9.5 12.5h5l.8 7.5a1 1 0 0 1-1 1h-4.6a1 1 0 0 1-1-1z|a:M3.5 12.5C3.5 7.5 7.3 4 12 4s8.5 3.5 8.5 8.5z|b@9,8.6,1.3|b@14.6,9.4,1',
  lotus: 'a:M4 9c4 .5 6.6 3.4 8 8-4.4-.6-7.2-3.4-8-8zM20 9c-4 .5-6.6 3.4-8 8 4.4-.6 7.2-3.4 8-8z|a:M12 4c2.4 3 2.4 9 0 13-2.4-4-2.4-10 0-13z|l:M4.5 19.5c5 1.6 10 1.6 15 0',
  fish: 'a:M3 12c3-4.5 7-6 11-4.5 1.6.6 3 1.8 4 3.2L21.5 8v8L18 13.3c-1 1.4-2.4 2.6-4 3.2-4 1.5-8 0-11-4.5z|k@8,11,1',
  root: 'l:M12 6V3M12 6 9 3.5M12 6l3-2.5|a:M9 6.5c5-1.5 8.5 1 8.5 5 0 5-4 7.5-5.5 10-1.5-2.5-6.5-5-6.5-10 0-2.4 1.2-4.2 3.5-5z',
  pepper: 'a:M9 7.5c6-1 9.5 2.5 8.5 7-.8 3.6-4 6-8.5 6.5 2-2.5 2.5-4.5 1.5-6.5-1-2-2.2-4-1.5-7z|l:M10 7.5C9.6 5.5 8.4 4.2 6.5 3.6',
  mint: 'a:M12 21c-5-2-7.5-5.6-7.5-9.4 0-3 1.6-5.6 4.5-7.6 1.2 2.2 2.2 3.4 3 3.8.8-.4 1.8-1.6 3-3.8 2.9 2 4.5 4.6 4.5 7.6 0 3.8-2.5 7.4-7.5 9.4z|l:M12 8v12.5M12 13l-3.5-2.5M12 16l3.5-2.5',
  pear: 'a:M12 5.5c2.2 0 3 1.8 3.2 3.6.3 2.6 3.3 4 3.3 7.4a6.5 6.5 0 0 1-13 0c0-3.4 3-4.8 3.3-7.4C9 7.3 9.8 5.5 12 5.5z|l:M12 5.5c0-1.4.6-2.4 1.8-3',
  // food
  bread: 'a:M3.5 12.5C3.5 8.9 7.3 6 12 6s8.5 2.9 8.5 6.5c0 1.2-.6 2-1.5 2.4V18a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-3.1c-.9-.4-1.5-1.2-1.5-2.4z|l:M9 9.5l-1 2.5M12.5 9l-1 2.5M16 9.5l-1 2.5',
  stew: BOWL + '|l:M8.5 8.5c-.8-1.2.8-2-.1-3.4M12.5 8.5c-.8-1.2.8-2-.1-3.4M16.5 8.5c-.8-1.2.8-2-.1-3.4',
  broth: BOWL + '|b:M5.5 11.5h13c-.4 1.6-3 2.6-6.5 2.6s-6.1-1-6.5-2.6z|l:M12.5 8c-.8-1.2.8-2-.1-3.4',
  curry: 'b@9,10,2.6|b@14.5,9.6,2.2|' + BOWL,
  feast: 'a@8,8.5,2.2|b@12.5,7.5,2.6|a@16.5,8.8,2|' + BOWL,
  brittle: 'a:M4 9l9-4.5L20 9l-2.5 9.5L7 20z|l:M8.5 10.5l3 3M14.5 9.5l-1.5 6M9 16.5l6.5-1.5',
  skewer: 'l:M3.5 20.5l17-17|a@8.5,15.5,2.8|a@12.5,11.5,2.8|a@16.5,7.5,2.8',
  tea: 'a:M4.5 9h11v6.5a4.5 4.5 0 0 1-4.5 4.5H9a4.5 4.5 0 0 1-4.5-4.5z|l:M15.5 11h1.8a2.4 2.4 0 0 1 0 4.8h-1.8M8 6.5c-.7-1 .7-1.8 0-3M12 6.5c-.7-1 .7-1.8 0-3',
  sorbet: 'b:M7.5 12.5h9L12 21.5z|a@12,8.5,5',
  cake: 'a:M4.5 12.5h15V19a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1z|b:M4.5 12.5c0-2 1.4-3 3-3h9c1.6 0 3 1 3 3-1.2 1.4-2.6 1.4-3.8 0-1.2 1.4-2.6 1.4-3.7 0-1.2 1.4-2.6 1.4-3.8 0-1.1 1.4-2.5 1.4-3.7 0z|l:M12 9.5V6.5|a:M12 2.5c1 1.2 1.4 2 1.4 2.8a1.4 1.4 0 0 1-2.8 0c0-.8.4-1.6 1.4-2.8z',
  phial: 'b:M10 3h4v5l3.5 7.5a3.6 3.6 0 0 1-3.3 5.5H9.8a3.6 3.6 0 0 1-3.3-5.5L10 8z|a:M8.2 13.5h7.6l1.7 3.5a2.6 2.6 0 0 1-2.4 3.5H8.9a2.6 2.6 0 0 1-2.4-3.5z|l:M9 3h6',
  // books
  leaf: 'a:M5 19C4 11 8 5 19.5 4.5 19 16 13 20 5 19z|l:M5 19C8.5 14 12 10.5 16 8',
  folio: 'a:M5 4.5h12a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2z|b:M7 16h12v4H7a2 2 0 0 1 0-4z|l:M9 8h6M9 11.5h4',
  tome: 'a:M4.5 4h13a2 2 0 0 1 2 2v15h-13a2 2 0 0 1-2-2z|b:M12 7.5l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z|l:M4.5 17.5a2 2 0 0 1 2-1.5h13',
  // key items
  kite: 'a:M12 2.5 20 10l-8 8-8-8z|l:M12 2.5V18M4 10h16M12 18c-.5 1.6.8 2.4 0 4',
  brolly: 'a:M3 12a9 9 0 0 1 18 0c-1.5-1.2-3-1.2-4.5 0-1.5-1.2-3-1.2-4.5 0-1.5-1.2-3-1.2-4.5 0-1.5-1.2-3-1.2-4.5 0z|l:M12 3V1.8M12 12v6.5a2 2 0 0 1-4 0',
  posy: 'l:M8 10l3 6M15.5 9.5l-3 6.5M12 13.5V16|a@8,7.5,2.8|a@15.5,6.5,2.8|a@12,10.5,2.8|b:M9.5 16h5l-1 5.5h-3z',
  float: 'l:M12 4.5V2M12 17.5V22|a:M12 4.5a5 5 0 0 1 5 5c0 3-2.5 5.5-5 8-2.5-2.5-5-5-5-8a5 5 0 0 1 5-5z|b:M7.2 8.2h9.6a5 5 0 0 0-9.6 0z',
  // interface
  map: 'b:M3.5 6l5.5-2 6 2 5.5-2v14l-5.5 2-6-2-5.5 2z|l:M9 4v14M15 6v14',
  menu: 'l:M4 6h16M4 12h16M4 18h16',
  bag: 'a:M5 9.5h14l1 9.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z|l:M8.5 9.5V7a3.5 3.5 0 0 1 7 0v2.5',
  saw: 'l:M12 3.5v11M12 19.3v.4',
  quest: 'b:M6 3.5h12v17l-6-3.5-6 3.5z|l:M9.5 8h5M9.5 11.5h5',
  hero: 'a@12,8,4|a:M4.5 20.5c.6-4.4 3.6-7 7.5-7s6.9 2.6 7.5 7z',
  star: 'a:M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z',
  lamp: 'l:M12 2.5v3M9.5 21.5h5|a:M8 5.5h8l1.5 8.5-2 5.5h-7l-2-5.5z|b:M12 9c1.3 1.5 2 2.6 2 3.6a2 2 0 0 1-4 0c0-1 .7-2.1 2-3.6z',
  chest: 'a:M3.5 11h17v8a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z|a:M3.5 11c0-3.6 2.4-6 5.5-6h6c3.1 0 5.5 2.4 5.5 6z|b:M10.5 9.5h3v4h-3z',
  camp: 'l:M12 4V2|a:M12 4 21 19.5H3z|b:M12 11l3.5 8.5h-7z',
  shrine: 'l:M12 5V2.8|a:M6 17c0-2 1-3 1-7a5 5 0 0 1 10 0c0 4 1 5 1 7z|l:M4.5 17h15|b@12,19.6,1.6',
  boss: 'a:M4 8l4 3 4-6 4 6 4-3-1.5 10h-13z|k@9.5,14,1.1|k@14.5,14,1.1',
  lock: 'l:M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5|a:M5.5 10.5h13V20h-13z',
  check: 'o:M5 12.5l4.5 4.5L19 7.5|s:M5 12.5l4.5 4.5L19 7.5',
  close: 'l:M6 6l12 12M18 6 6 18',
  gear: 'o:M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1|a@12,12,6|b@12,12,2.4',
  pot: 'a:M4.5 10h15v5.5A5.5 5.5 0 0 1 14 21h-4a5.5 5.5 0 0 1-5.5-5.5z|l:M3 10h18M9 6.5c-.7-1 .7-1.8 0-3M14 6.5c-.7-1 .7-1.8 0-3',
  anvil: 'a:M3 7h14c2.5 0 4 1 4.5 2.5-2 .5-4 1.5-5 3.5v2h2v4h-12v-4h2v-2C8 11 5.5 9.5 3 9z',
  loom: 's:M8.5 5.5v13M12 5.5v13M15.5 5.5v13|l:M5 3v18M19 3v18M5 5.5h14M5 18.5h14',
  board: 'l:M7 16.5V21M17 16.5V21|a:M4 4.5h16v12H4z|b:M6.5 7h5v4h-5z|b:M13.5 8.5h4v5h-4z',
  hand: 'a:M8 11V5.5a1.6 1.6 0 0 1 3.2 0V10h.6V4.2a1.6 1.6 0 0 1 3.2 0V10h.6V6a1.5 1.5 0 0 1 3 0v8.5c0 4-2.6 6.5-6.3 6.5-3 0-4.6-1.4-6.3-4.4L3.6 12.8c-.6-1.2.9-2.4 2-1.4z',
  jump: 'a:M12 3.5l7.5 8h-4.2V14H8.7v-2.5H4.5zM8.7 16h6.6v2H8.7zM8.7 19.8h6.6v1.4H8.7z',
  dash: 'a:M3 5l8 7-8 7zM12 5l8 7-8 7z',
  drop: 'a:M12 21l-8-9h5V3h6v9h5z',
  target: 'l@12,12,6.5|l:M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4|a@12,12,2',
  save: 'a:M5 4h11l3 3v13H5z|b:M8 4h7v5H8z|b:M8 14h8v6H8z',
  arrow: 'l:M9 5l7 7-7 7',
  back: 'l:M15 5l-7 7 7 7',
  // sky
  clear: 'l:M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7|a@12,12,5',
  moon: 'a:M19 14.5A8 8 0 0 1 9.5 5a8 8 0 1 0 9.5 9.5z',
  partly: 'l:M16 1v1.4M21 3l-1 1M22.5 8H21M11 3l1 1|a@16,8,3.8|b:M6 19a3.7 3.7 0 0 1 0-7.4 5 5 0 0 1 9.6 1.1A3.2 3.2 0 0 1 16 19z',
  partlyMoon: 'a:M21.5 9A5.2 5.2 0 0 1 15 2.5a5.8 5.8 0 1 0 6.5 6.5z|b:M6 19a3.7 3.7 0 0 1 0-7.4 5 5 0 0 1 9.6 1.1A3.2 3.2 0 0 1 16 19z',
  cloudy: CLOUD,
  showers: CLOUD + '|s:M10 17.5l-1 3M16 17.5l-1 3',
  rain: CLOUD + '|o:M9 17.5l-1 3M13 17.5l-1 3M17 17.5l-1 3|s:M9 17.5l-1 3M13 17.5l-1 3M17 17.5l-1 3',
  storm: CLOUD + '|a:M12.5 13.5l-3 4.5h2.6l-1 3.5 4-5h-2.6l1-3z',
  mist: 'l:M4 8h13M7 12h13M4 16h11M9 20h9',
  ashfall: CLOUD + '|k@9,18.5,1|k@13,20,1|k@16.5,18,1',
  snow: CLOUD + '|b@9,18.5,1.3|b@13,20.2,1.3|b@16.5,18,1.3',
};
const _glyphCache = {};
function glyphMarkup(key) {
  let m = _glyphCache[key];
  if (m !== undefined) return m;
  const src = GLYPHS[key];
  if (!src) { _glyphCache[key] = null; return null; }
  m = '';
  const parts = src.split('|');
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i], colon = p.indexOf(':'), at = p.indexOf('@');
    if (at > 0 && (colon < 0 || at < colon)) {
      const v = p.slice(at + 1).split(',');
      m += '<circle class="' + p.slice(0, at) + '" cx="' + v[0] + '" cy="' + v[1] + '" r="' + v[2] + '"/>';
    } else m += '<path class="' + p.slice(0, colon) + '" d="' + p.slice(colon + 1) + '"/>';
  }
  _glyphCache[key] = m;
  return m;
}
/**
 * Inline SVG for an icon key. Unknown keys fall back to a gem in `color` carrying the first letter of `name`.
 * color sets the main fill (CSS --ic). cls adds classes to the <svg>.
 */
function icon(key, color, name, cls) {
  let m = glyphMarkup(key);
  if (!m) {
    const letter = esc(String(name || key || '?').trim().charAt(0).toUpperCase() || '?');
    m = glyphMarkup('gem').replace(/<path class="l"[^>]*>/, '') +
      '<text x="12" y="14.6" text-anchor="middle" class="t">' + letter + '</text>';
  }
  return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true"' +
    (color ? ' style="--ic:' + color + '"' : '') + '>' + m + '</svg>';
}
export { icon };
export const refreshMenu = () => { if (menu.id) renderMenuBody(false); };
/** Icon for any inventory ref, coloured by rarity (elements keep their own colour). */
function refIcon(ref, info) {
  info = info || core.refInfo(ref);
  const col = ELEMENTS[info.icon] ? ELEMENTS[info.icon].color : info.color;
  return trapIcon(ref) || icon(info.icon, col, info.name);
}

const _portraitCache = {};
/** A small original chibi head built from a MODEL SPEC (skin, hair, eyes) on a disc of the hero colour. */
function portrait(model, bg, key) {
  if (key && _portraitCache[key]) return _portraitCache[key];
  const hair = (model && model.hair) || { color: '#6b4a3a', style: 'short' };
  const skin = (model && model.skin) || '#ffe0c4';
  const eye = (model && model.eyes && model.eyes.color) || '#2a2440';
  const st = hair.style;
  let back = '', front = '';
  const hc = hair.color, ink = 'stroke="#2a2440" stroke-width="1.6" stroke-linejoin="round"';
  if (st === 'spiky') {
    back = '<path d="M8 28 5 17l6 2-2-10 8 5 2-10 6 8 6-7 1 10 8-3-4 9 6 1-5 8z" fill="' + hc + '" ' + ink + '/>';
    front = '<path d="M12.5 25c1-8 5-12 11.5-12s10.5 4 11.5 12l-4.5-4-2.5 4-3.5-5-3 5-3.5-4.5z" fill="' + hc + '" ' + ink + '/>';
  } else if (st === 'twintails') {
    back = '<ellipse cx="7.5" cy="29" rx="5" ry="10" fill="' + hc + '" ' + ink + '/><ellipse cx="40.5" cy="29" rx="5" ry="10" fill="' + hc + '" ' + ink + '/>' +
      '<circle cx="24" cy="22" r="14" fill="' + hc + '" ' + ink + '/>';
    front = '<path d="M11.5 26c0-9 5-13.5 12.5-13.5S36.5 17 36.5 26c-3-1-5.5-3-7-6-2.5 3.5-9 6-18 6z" fill="' + hc + '" ' + ink + '/>';
  } else if (st === 'messy' || st === 'curly') {
    back = '<path d="M7 27c-3-6 0-11 3-12-1-5 5-9 9-6 3-4 10-3 11 1 5-1 9 4 7 9 3 3 2 8-1 10z" fill="' + hc + '" ' + ink + '/>';
    front = '<path d="M12 26c0-8 4.5-12.5 12-12.5S36 18 36 26c-2.5 0-4-1.5-5-4-1 2.5-3 3.5-5 2-1.5 2.5-4.5 2.5-6 0-2 2-5 2.5-8 2z" fill="' + hc + '" ' + ink + '/>';
  } else if (st === 'braid' || st === 'long' || st === 'ponytail') {
    back = '<path d="M9.5 24c0-10 6-15 14.5-15s14.5 5 14.5 15v13h-6V26h-17v11h-6z" fill="' + hc + '" ' + ink + '/>' +
      '<circle cx="38" cy="33" r="3.6" fill="' + hc + '" ' + ink + '/><circle cx="39" cy="39" r="3" fill="' + hc + '" ' + ink + '/>';
    front = '<path d="M12 26c0-8 4.5-12.5 12-12.5S36 18 36 26c-6-1-10-4-12-8-1.5 4-5.5 7-12 8z" fill="' + hc + '" ' + ink + '/>';
  } else if (st === 'bald') {
    back = ''; front = '';
  } else { // bob, bun, short and anything else
    back = '<circle cx="24" cy="23" r="15" fill="' + hc + '" ' + ink + '/>' +
      (st === 'bun' ? '<circle cx="24" cy="7.5" r="5" fill="' + hc + '" ' + ink + '/>' : '');
    front = '<path d="M12 26c0-8 4.5-12.5 12-12.5S36 18 36 26c-4-1-7-3-9-6-3 3.5-8 5.5-15 6z" fill="' + hc + '" ' + ink + '/>';
  }
  const ahoge = hair.ahoge ? '<path d="M24 12c-1-5 2-8 6-8-2 2-2.5 4-2 7z" fill="' + hc + '" ' + ink + '/>' : '';
  const svg = ('<svg class="portrait" viewBox="0 0 48 48" aria-hidden="true">' +
    '<circle cx="24" cy="24" r="23" fill="' + (bg || '#ffc83a') + '"/>' +
    '<circle cx="24" cy="24" r="23" fill="url(#lr-pg)"/>' + back +
    '<ellipse cx="24" cy="28" rx="11.5" ry="11" fill="' + skin + '" ' + ink + '/>' + front + ahoge +
    '<ellipse cx="19.3" cy="29.5" rx="2.2" ry="2.9" fill="' + eye + '" stroke="#2a2440" stroke-width="1.2"/>' +
    '<ellipse cx="28.7" cy="29.5" rx="2.2" ry="2.9" fill="' + eye + '" stroke="#2a2440" stroke-width="1.2"/>' +
    '<circle cx="20" cy="28.6" r=".8" fill="#fff"/><circle cx="29.4" cy="28.6" r=".8" fill="#fff"/>' +
    '<path d="M21.8 34.6c1.4 1.2 3 1.2 4.4 0" fill="none" stroke="#2a2440" stroke-width="1.3" stroke-linecap="round"/>' +
    '<ellipse cx="16.5" cy="33" rx="2" ry="1.1" fill="#ff8fb0" opacity=".55"/><ellipse cx="31.5" cy="33" rx="2" ry="1.1" fill="#ff8fb0" opacity=".55"/>' +
    '</svg>');
  if (key) _portraitCache[key] = svg;
  return svg;
}
/** The hero's picture taken from its real model; the drawn head stands in until there is one. */
let customPortrait;
export const heroPortrait = (id) => { const f = (G.mode !== 'title' && !G.sys.real && id === G.player.heroId && customPortrait?.(G.world.shape?.s)) || faceOf(id); return f ? '<img class="portrait" src="' + f + '" alt="" draggable="false">' : portrait(HEROES[id].model, HEROES[id].colors.primary, 'h_' + id).replace('<svg ', '<svg data-face="' + id + '" '); };
onFace((id) => { for (const n of document.querySelectorAll('svg[data-face="' + id + '"]')) n.outerHTML = heroPortrait(id); });

// -----------------------------------------------------------------------------
// 3. SHARED UI STATE, TOASTS, ITEM FEED, BANNERS
// -----------------------------------------------------------------------------
const ui = {
  root: null, built: false,
  clock: 0,                // seconds of UI time (keeps running in menus, unlike G.time.now)
  frame: 0,
  hasSave: false,
  touchSeen: false, touchOn: false, device: 'kbm',
  vw: 1280, vh: 720,
  L: {},                   // layers: fx, hud, world, dialogue, menu, title, death, modal
  lastCancelAt: -1,
};

// ---- toasts (queue, at most 4 on screen) ----
const TOAST_LIFE = { info: 3.2, reward: 3.6, warn: 2.8, quest: 4.2 };
const TOAST_ICON = { info: 'lamp', reward: 'starseed', quest: 'quest' };
const toastQueue = [];
const toastLive = [];
let toastBox = null, narrBox = null, narrT = 0;

/** Show a short message. kind: 'info' | 'reward' | 'warn' | 'quest' | 'area' (area = narration ribbon). */
export function toast(text, kind = 'info', iconKey, record) {
  if (!text || !HAS_DOM) return;
  text = String(text);
  if (kind === 'area') { showNarration(text); return; }
  if (!TOAST_LIFE[kind]) kind = 'info';
  for (let i = 0; i < toastLive.length; i++) {
    if (toastLive[i].text === text) { toastLive[i].t = TOAST_LIFE[kind]; retrigger(toastLive[i].el, 'bump'); return; }
  }
  for (let i = 0; i < toastQueue.length; i++) if (toastQueue[i].text === text) return;
  if (toastQueue.length >= 8) toastQueue.shift();
  toastQueue.push({ text, kind, icon: iconKey || null, record });
}
function updateToasts(dt) {
  if (!toastBox) return;
  for (let i = toastLive.length - 1; i >= 0; i--) {
    const t = toastLive[i];
    t.t -= dt;
    if (t.t <= 0 && !t.out) { t.out = true; t.el.classList.add('out'); }
    if (t.t <= -0.24) { t.el.remove(); toastLive.splice(i, 1); }
  }
  const room = areaT > 0 || fanT > 0 ? 1 : 4;   // leave the middle to an area banner or a fanfare
  while (toastLive.length < room && toastQueue.length) {
    const q = toastQueue.shift();
    const ic = q.record ? '' : q.kind === 'warn' ? '<span class="toast-bang">!</span>' : icon(q.icon || TOAST_ICON[q.kind] || 'lamp', null, q.icon);
    const n = el('div', 'toast k-' + q.kind, ic + '<span>' + esc(q.text) + '</span>');
    if (q.record) {
      n.classList.add('activity-toast');
      n.innerHTML=menuIcon('Journal');
      n.append(el('span','activity-copy','<strong>'+esc(q.text)+'</strong>'));
    } else if(q.kind==='quest') n.innerHTML=menuIcon('Quests')+'<span>'+esc(q.text)+'</span>';
    if (q.record) {
      n.classList.add('record-toast');
      n.prepend(fieldPortrait(q.record));
    }
    toastBox.appendChild(n);
    toastLive.push({ el: n, t: TOAST_LIFE[q.kind], text: q.text, out: false });
  }
  if (narrT > 0) { narrT -= dt; if (narrT <= 0) narrBox.classList.remove('on'); }
}
/** Story ribbon near the bottom (boss lines and other 'area' toasts). */
function showNarration(text) {
  if (!narrBox) return;
  let who = '', body = text;
  const m = /^([A-Z][A-Z' ]{2,24}):\s*(.+)$/.exec(text);   // "NOCTYRA: ..." style lines get a name plate
  if (m) { who = m[1].charAt(0) + m[1].slice(1).toLowerCase(); body = m[2]; }
  narrBox.innerHTML = (who ? '<b>' + esc(who) + '</b>' : '') + '<span>' + esc(body) + '</span>';
  retrigger(narrBox, 'on');
  narrT = clamp(2.6 + body.length * 0.045, 3.5, 8);
}

// ---- item-gained feed ----
const FEED_MAX = 5, FEED_LIFE = 3.6;
const feed = [];                 // { ref, count, t, el, countEl }
let feedBox = null;
function pushFeed(ref, count, name, rarity) {
  if (!feedBox) return;
  for (let i = 0; i < feed.length; i++) {
    if (feed[i].ref === ref && feed[i].t > 0.3) {
      feed[i].count += count; feed[i].t = FEED_LIFE;
      setTxt(feed[i].countEl, '×' + fmtInt(feed[i].count));
      retrigger(feed[i].el, 'bump');
      return;
    }
  }
  if (feed.length >= FEED_MAX) { const old = feed.shift(); old.el.remove(); }
  const info = core.refInfo(ref);
  const n = el('div', 'feed-row', '<span class="feed-ic" style="--rc:' + rarityColor(rarity || info.rarity) + '">' + refIcon(ref, info) +
    '</span><span class="feed-nm">' + esc(name || info.name) + '</span><span class="feed-ct">×' + fmtInt(count) + '</span>');
  feedBox.appendChild(n);
  feed.push({ ref, count, t: FEED_LIFE, el: n, countEl: n.lastChild, out: false });
}
function updateFeed(dt) {
  for (let i = feed.length - 1; i >= 0; i--) {
    const f = feed[i];
    f.t -= dt;
    if (f.t <= 0.25 && !f.out) { f.out = true; f.el.classList.add('out'); }
    if (f.t <= 0) { f.el.remove(); feed.splice(i, 1); }
  }
}

// ---- area banner + fanfares (one at a time, queued) ----
let areaBox = null, areaT = 0;
let areaNext = null;               // banner waiting for a fanfare to leave the same spot on screen
let areaCue = null;
function clearAreaBanner() {
  areaT = 0;
  areaNext?.cue?.cancel();
  areaCue?.cancel();
  areaNext = areaCue = null;
  areaBox?.classList.remove('on');
  areaBox?.replaceChildren();
}
function showArea(name, subtitle, cue) {
  if (!areaBox || (cue && !cue.valid())) return;
  // Keep a pending major arrival ahead of incidental street and shop labels.
  if (!cue && (areaNext?.cue?.valid() || areaCue?.valid())) return;
  if (arrival || fanT > 0 || toastLive.length > 1 || (cue && fanfareQueue.length)) {
    areaNext = { name, subtitle, cue };
    return;
  }
  if(G.sys.real&&!G.sys.space){
    name=visitLabel(cue?.indoorTitle||name);
    subtitle=visitLabel(subtitle,true);
    if(!name)return;
  }
  areaCue = cue;
  areaNext = null;
  areaBox.innerHTML = '<svg class="area-line" viewBox="0 0 240 14" aria-hidden="true"><path d="M2 7h78l8-5 8 10 8-10 8 10 8-5h118"/><circle cx="2" cy="7" r="2"/><circle cx="120" cy="7" r="3"/><circle cx="238" cy="7" r="2"/></svg>' +
    '<div class="area-name">' + esc(name) + '</div>' + (subtitle ? '<div class="area-sub">' + esc(subtitle) + '</div>' : '');
  if(cue?.displayPlace){
    // A late language record may only repaint its own nodes. Never
    // replay a discovery cue, an animation or a music transition.
    const heading=areaBox.querySelector('.area-name'),city=areaBox.querySelector('.area-sub');
    if(city)city.dataset.siteCity='';
    const paint=row=>{
      if(!heading?.isConnected||!city?.isConnected)return;
      heading.textContent=row.building;
      city.textContent=row.city;
    };
    const row=cue.displayPlace(paint);
    if(row)paint(row);
  }
  retrigger(areaBox, 'on');
  areaT = 4.2;
}
const fanfareQueue = [];
let fanBox = null, fanT = 0;
/** Big centre-top announcement. kind: 'level' | 'quest' | 'hero' | 'boss' | 'shrine'. rewards = html string (optional). */
function fanfare(kind, title, sub, iconKey, color, rewards) {
  if (kind === 'level') {                                // merge party level-ups: one card, each hero's latest level
    const who = sub.slice(0, sub.indexOf(' Lv '));
    const open = fanfareQueue.find((f) => f.kind === 'level');
    if (open) { open.levels[who] = sub; open.sub = Object.values(open.levels).join(' · '); return; }
    fanfareQueue.push({ kind, title, sub, icon: iconKey, color, rewards: '', levels: { [who]: sub } });
    return;
  }
  if (fanfareQueue.length > 5) fanfareQueue.shift();
  fanfareQueue.push({ kind, title, sub, icon: iconKey, color, rewards: rewards || '' });
}
function updateBanners(dt) {
  if (areaT > 0) { areaT -= dt; if (areaT <= 0) areaBox.classList.remove('on'); }
  if (fanT > 0) { fanT -= dt; if (fanT <= 0) fanBox.classList.remove('on'); }
  if (areaCue && (!areaCue.valid() || areaT <= 0 || G.sys.space)) {
    areaCue.cancel();
    areaCue = null;
    areaBox.classList.remove('on');
    areaT = 0;
  }
  // The animation starts transparent. A queued or hidden title is not an arrival.
  if (areaCue && !document.hidden && areaBox.getClientRects().length &&
      areaBox.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false &&
      Number(getComputedStyle(areaBox).opacity) > 0.1) {
    areaCue.shown();
    areaCue = null;
  }
  if (!arrival && areaNext && fanT <= 0 && !fanfareQueue.length && toastLive.length < 2) {
    const { name, subtitle, cue } = areaNext;
    areaNext = null;
    showArea(name, subtitle, cue);
  }
  if (fanT <= -0.3 && areaT <= 0 && fanfareQueue.length && fanBox) {
    const f = fanfareQueue.shift();
    fanBox.className = 'hud-fanfare k-' + f.kind;
    fanBox.innerHTML = '<div class="fan-ic">' + (f.kind==='quest'?menuIcon('Quests'):icon(f.icon || 'star', f.color || null)) + '</div><div class="fan-txt"><div class="fan-title">' + esc(f.title) +
      '</div><div class="fan-sub">' + esc(f.sub || '') + '</div>' + (f.rewards ? '<div class="fan-rw">' + f.rewards + '</div>' : '') + '</div>';
    retrigger(fanBox, 'on');
    fanT = f.kind === 'quest' ? 5 : 3.4;
  } else if (fanT <= 0 && fanT > -1) fanT -= dt;
}
/** Compact reward chips: [[ref, n], ...] plus xp / glint / starseeds from a quest reward object. */
function rewardChips(rw) {
  if (!rw) return '';
  let h = '';
  if (rw.glint) h += '<span class="chip">' + icon('glint', 'var(--gold)') + fmtInt(rw.glint) + '</span>';
  if (rw.starseeds) h += '<span class="chip">' + icon('starseed', '#c9b8ff') + fmtInt(rw.starseeds) + '</span>';
  const items = rw.items || [];
  for (let i = 0; i < items.length; i++) {
    const info = core.refInfo(items[i][0]);
    h += '<span class="chip" title="' + esc(info.name) + '" style="--rc:' + info.color + '">' + refIcon(items[i][0], info) + esc(info.name) + (items[i][1] > 1 ? ' ×' + items[i][1] : '') + '</span>';
  }
  return h;
}

// -----------------------------------------------------------------------------
// 4. HUD: BUILD
// -----------------------------------------------------------------------------
const hud = {
  maxHp: 1, dirty: true,
  slowT: 0, trackSig: '', buffSig: '', hintSig: '', purseSig: '', skySig: '',
  flash: { t: 0, dur: 0, alpha: 0 }, comboShown: 0, focusRef: null, focusSig: '',
  bossPhases: 0, fpsT: 0, fpsN: 0, lowHp: 0, denyT: 0, shrineT: 0, saveT: 0,
  beacon: { has: false, onMap: false, x: 0, y: 0, z: 0, label: '' },
};
const RING_SK = 2 * Math.PI * 17, RING_ST = 2 * Math.PI * 15;
export function itemDenied() {
  ui.L.hud?.querySelector('[data-menu="pause"]')?.animate?.(
    [{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'none'}], {duration:120, iterations:2});
}

function buildHud() {
  const L = ui.L.hud;
  L.innerHTML =
    '<div class="hud-tl">' +
      '<button type="button" class="mini" aria-label="' + msg('menu.map','Map') + '" aria-keyshortcuts="M">' +
        '<span class="mini-clip"><span class="mini-map"></span><canvas class="mini-fx"></canvas></span>' +
        '<span class="mini-n" aria-hidden="true"><b>N</b></span></button>' +
      '<div class="sky-chip"><span class="sky-ic" role="img"></span><time class="sky-time"></time><span class="sky-wx"></span></div>' +
      '<div class="buffs"></div><div class="tracker"></div>' +
    '</div>' +
    '<div class="hud-tr"><nav aria-label="' + msg('hud.actions','World actions') + '" class="hud-btns">' + hudActions() + '</nav></div>' +
    '<div class="hud-tc">' +
      '<div class="boss"><div class="boss-head"><span class="boss-name"></span><span class="boss-title"></span></div>' +
        '<div class="boss-bar"><i class="boss-hp"></i><i class="boss-sh"></i></div><div class="boss-pips"></div><div class="boss-hint" role="status"></div></div>' +
      '<div class="shrine-chip"></div>' +
    '</div>' +
    '<div class="hud-area"></div><div class="hud-fanfare"></div><div class="hud-feed"></div>' +
    '<div class="hud-combo"><b>0</b><span>hits</span></div>' +
    '<div class="hud-narr"></div>' +
    '<button class="hud-prompt"><kbd>F</kbd><span class="pr-verb"></span><span class="pr-label"></span></button>' +
    '<div class="hud-hints"></div>' +
    '<div class="hud-br">' +
      '<div class="sk-deny"></div>' +
      skillButton('skill', 'E') + skillButton('ult', 'Q') +
      '<button class="tb tb-attack" data-vb="attack">' + icon('sword', '#fff8ea') + '</button>' +
      '<button class="tb tb-jump" data-vb="jump">' + icon('jump', '#fff8ea') + '</button>' +
      '<button class="tb tb-dash" data-vb="sprint">' + icon('dash', '#fff8ea') + '</button>' +
      '<button class="tb tb-lock" data-vb="lockOn">' + icon('target', '#fff8ea') + '</button>' +
      '<button class="tb tb-drop" data-vb="drop">' + icon('drop', '#fff8ea') + '</button>' +
    '</div>' +
    '<div class="stick-zone"><div class="stick"><i class="stick-knob"></i></div></div>' +
    '<div class="hud-fps"></div><div class="hud-save">' + icon('save', 'var(--gold)') + '<span>' + msg('hud.saved','Saved') + '</span></div>';

  const q = (s) => L.querySelector(s);
  hud.mini = q('.mini'); hud.miniMap = q('.mini-map'); hud.miniFx = q('.mini-fx'); hud.miniN = q('.mini-n');
  hud.skyIc = q('.sky-ic'); hud.skyTime = q('.sky-time'); hud.skyWx = q('.sky-wx');
  hud.mini.onclick = event => {
    if (G.mode !== 'play' || G.uiHold || justArrived()) return;
    hud.indoorPick=miniDestination(event,G.sys.real?.indoorMap);
    click(); ACT.launch('map');
    hud.indoorPick=null;
  };
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => { hud.miniS = 0; }).observe(hud.mini);
  }
  hud.buffs = q('.buffs'); hud.tracker = q('.tracker');
  hud.boss = q('.boss'); hud.bossHint = q('.boss-hint'); hud.bossName = q('.boss-name'); hud.bossTitle = q('.boss-title');
  hud.bossHp = q('.boss-hp'); hud.bossSh = q('.boss-sh'); hud.bossPips = q('.boss-pips');
  hud.shrine = q('.shrine-chip');
  areaBox = q('.hud-area'); fanBox = q('.hud-fanfare'); feedBox = q('.hud-feed'); narrBox = q('.hud-narr');
  hud.combo = q('.hud-combo'); hud.comboN = q('.hud-combo b');
  hud.prompt = q('.hud-prompt'); hud.prKey = q('.hud-prompt kbd'); hud.prVerb = q('.pr-verb'); hud.prLabel = q('.pr-label');
  hud.hints = q('.hud-hints'); hud.br = q('.hud-br'); hud.deny = q('.sk-deny');
  hud.skill = skillRefs(q('.sk-skill')); hud.ult = skillRefs(q('.sk-ult'));
  hud.tbDrop = q('.tb-drop');
  hud.stickZone = q('.stick-zone'); hud.stick = q('.stick'); hud.knob = q('.stick-knob');
  hud.fps = q('.hud-fps'); hud.save = q('.hud-save');
  setShow(hud.boss, false);

  q('.hud-btns').addEventListener('click', e => {
    const button = e.target.closest('[data-menu]');
    if (!button || G.mode !== 'play' || G.uiHold || justArrived()) return;
    click();
    ACT.launch(button.dataset.menu);
  });
  // interaction prompt doubles as a button (mouse without pointer lock, touch)
  hud.choices = document.createElement('div');
  hud.choices.className = 'hud-choices scroll';
  hud.prompt.after(hud.choices);
  bindVirtual(hud.prompt, 'interact');
  hud.br.querySelectorAll('[data-vb]').forEach((b) => bindVirtual(b, b.dataset.vb));
  buildWorldLayer();
  bindStick();
}
function skillButton(which, key) {
  return '<button class="sk sk-' + which + '" data-vb="' + which + '"><span class="sk-fill"><i></i></span><span class="sk-ic"></span>' +
    '<svg class="sk-ring" viewBox="0 0 40 40" aria-hidden="true"><circle class="bg" cx="20" cy="20" r="17"/><circle class="cd" cx="20" cy="20" r="17" stroke-dasharray="' +
    RING_SK.toFixed(2) + '" stroke-dashoffset="' + RING_SK.toFixed(2) + '"/></svg><span class="sk-cd"></span><kbd>' + key + '</kbd></button>';
}
function skillRefs(n) {
  return { el: n, fill: n.querySelector('.sk-fill i'), ic: n.querySelector('.sk-ic'), cd: n.querySelector('.cd'), txt: n.querySelector('.sk-cd'), key: n.querySelector('kbd'), hero: null };
}
/** Wire an element to a virtual input button: down while pressed (mouse, pen or finger). */
function bindVirtual(node, name) {
  const up = (e) => {
    if (node._vbDown) { node._vbDown = false; node.classList.remove('down'); call('input', 'setVirtualButton', name, false); }
    if (e && e.pointerId !== undefined) { try { node.releasePointerCapture(e.pointerId); } catch (err) { /* not captured */ } }
  };
  node.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (G.mode !== 'play' && G.mode !== 'dialogue') return;
    node._vbDown = true; node.classList.add('down');
    try { node.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
    call('input', 'setVirtualButton', name, true);
  });
  node.addEventListener('pointerup', up);
  node.addEventListener('pointercancel', up);
  node.addEventListener('lostpointercapture', up);
  node.addEventListener('contextmenu', (e) => e.preventDefault());
}

// -----------------------------------------------------------------------------
// 5. HUD: PER-FRAME UPDATE
// -----------------------------------------------------------------------------
const _cd = { skill: 0, skillMax: 1, ult: 0, ultMax: 1, energy: 0, energyMax: 1 };
const q200 = (v) => Math.round(clamp01(v) * 200) / 200;
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');

/** Human label for a quest / commission objective. */
function objLabel(o) {
  switch (o.type) {
    case 'talk': return 'Speak with ' + (NPCS[o.npc] ? NPCS[o.npc].name : 'someone');
    case 'reach': return 'Reach ' + (o.label || 'the marked place');
    case 'clearCamp': return 'Clear ' + (CAMP_MAP[o.camp] ? CAMP_MAP[o.camp].name : 'the camp');
    case 'clearCamps': return t('story.camps','Clear enemy camps');
    case 'kill': {
      const d = o.def ? core.enemyDef(o.def) : null;
      return 'Defeat ' + (d ? d.name : o.tag ? cap(o.tag) + ' foes' : o.elite ? 'elite foes' : 'foes');
    }
    case 'boss': return 'Defeat ' + (BOSSES[o.boss] ? BOSSES[o.boss].name : 'the boss');
    case 'collect': return t('story.gather','Gather {item}',{item:plantLabel(ITEMS[o.item]?.name || o.item)});
    case 'activate': return 'Light the ' + (WAYPOINT_MAP[o.waypoint] ? WAYPOINT_MAP[o.waypoint].name : 'Waydwamp');
    case 'shrine': return 'Solve the ' + (SHRINE_MAP[o.shrine] ? SHRINE_MAP[o.shrine].name : 'shrine');
    case 'interact': return QUEST_OBJECT_MAP[o.target] ? QUEST_OBJECT_MAP[o.target].prompt + ': ' + QUEST_OBJECT_MAP[o.target].name : 'Investigate';
    case 'cook': return 'Cook ' + (o.recipe && RECIPES[o.recipe] ? ITEMS[RECIPES[o.recipe].result[0]].name : 'dishes');
    case 'upgradeWeapon': return 'Forge a weapon at the anvil';
    case 'shards': return t('story.shards','Collect Hollow Shards');
    case 'loom': return 'Raise the Skyloom to level ' + o.level;
    case 'chests': return t('story.chests','Open chests');
    case 'flag': return o.label;
    default: return 'Objective';
  }
}
/** Current count of objective i (quest progress record `a` may be missing for commissions: pass prog directly). */
function objProgress(prog, o) {
  const max = core.objectiveTarget(o);
  let cur = +prog || 0;
  const w = G.world;
  switch (o.type) {
    case 'collect': cur = Math.max(cur, core.itemCount(o.item)); break;
    case 'activate': if (w.waypoints[o.waypoint]) cur = max; break;
    case 'shrine': if (w.shrines[o.shrine]) cur = max; break;
    case 'shards': cur = Math.max(cur, w.shardsTotal); break;
    case 'loom': cur = Math.max(cur, w.loomLevel); break;
    case 'interact': if (w.questObjects[o.target]) cur = max; break;
    default: break;
  }
  return Math.min(cur, max);
}

function updSkill(ref, cd, max, usable) {
  const frac = cd > 0 && max > 0 ? clamp01(cd / max) : 0;
  setDash(ref.cd, (RING_SK * (1 - frac)).toFixed(1));
  setTxt(ref.txt, cd > 0 ? (cd >= 9.95 ? String(Math.ceil(cd)) : cd.toFixed(1)) : '');
  setCls(ref.el, 'cooling', cd > 0);
  setCls(ref.el, 'ready', cd <= 0 && usable);
}

// Show the complete player handle above the rider.
function playerHandle() {
  const net=G.sys.net;
  const name=(net?.live && net.name) || login.account.name || G.sys.names?.playerName() || HEROES[G.player.heroId]?.name || 'Traveler';
  return name.includes('#') ? name : name+'#TRAV';
}

function actionLabel(f) {
  return f.kind === 'artwork' ? artDisplayName(f.ref, f.label) :
    f.prompt === 'Pick' || f.prompt === 'Record' || f.prompt === 'Examine' ? plantLabel(f.label) : f.label;
}

function updateChoices(items) {
  const list = hud.choices;
  while (list.childElementCount > items.length) list.lastElementChild.remove();
  const keyboard = (G.intent.device || 'kbm') === 'kbm';
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    let row = list.children[i];
    if (!row) {
      row = hud.prompt.cloneNode(true);
      row.className = 'hud-prompt on';
      row.addEventListener('pointerdown', () => { row.pressed = row.choice; });
      row.addEventListener('click', e => {
        if (G.mode !== 'play' || G.uiHold || (e.detail && row.pressed !== row.choice)) return;
        G.pendingChoice = row.choice;
      });
      list.append(row);
    }
    const { prompt, label } = item;
    const slot = keyboard ? G.numberedChoices.indexOf(item) : -1;
    const key = slot >= 0 ? String(slot + 1) : '';
    const alias = i === 0 ? (G.intent.device === 'gamepad' ? 'LB' : keyboard ? 'F' : '') :
      keyboard && item.kind === 'mount' ? 'R' : '';
    const hint = [key, alias].filter(Boolean).join(' / ');
    const prev = row.choice;
    if (prev?.item === item && prev.prompt === prompt && prev.label === label && row.hint === hint) continue;
    row.choice = { item, prompt, label };
    row.hint = hint;
    setTxt(row.querySelector('kbd'), hint);
    setTxt(row.querySelector('.pr-verb'), promptLabel(prompt || 'Use'));
    setTxt(row.querySelector('.pr-label'), actionLabel(item) || '');
  }
}

function updateHud(dt) {
  const p = G.player;
  const heroId = core.activeHeroId(), hero = G.party.heroes[heroId], def = HEROES[heroId];
  if (!hero || !def) return;

  if (hud.vHero !== heroId) {
    hud.vHero = heroId;
    const ec = elemColor(def.element);
    hud.skill.ic.innerHTML = icon(def.weaponType, ec);
    hud.ult.ic.innerHTML = icon(def.element, ec);
    hud.br.style.setProperty('--ec', ec);
    hud.skill.el.title = def.skill.name; hud.ult.el.title = def.ult.name;
    hud.dirty = true;
  }
  hud.slowT -= dt;
  if (hud.slowT <= 0 || hud.dirty) { hud.slowT = 0.2; hud.dirty = false; refreshSlow(heroId); }

  // --- skill / ultimate buttons
  let ci = call('combat', 'cooldownInfo', heroId, _cd);
  if (!ci) { ci = _cd; ci.skill = hero.skillCd; ci.skillMax = def.skill.cd; ci.ult = hero.ultCd; ci.ultMax = def.ult.cd; ci.energy = hero.energy; ci.energyMax = def.ult.cost; }
  updSkill(hud.skill, ci.skill, ci.skillMax, true);
  updSkill(hud.ult, ci.ult, ci.ultMax, ci.energy >= ci.energyMax);
  setTx(hud.ult.fill, 'scaleY(' + q200(ci.energy / (ci.energyMax || 1)) + ')');
  if (hud.denyT > 0) { hud.denyT -= dt; if (hud.denyT <= 0) hud.deny.classList.remove('on'); }

  // --- combo counter
  const hits = G.combat.hits | 0;
  if (hits >= 2) {
    if (hits !== hud.comboShown) { hud.comboShown = hits; setTxt(hud.comboN, String(hits)); retrigger(hud.combo, 'pop'); }
    setCls(hud.combo, 'on', true);
  } else { hud.comboShown = 0; setCls(hud.combo, 'on', false); }

  // --- interaction prompt
  const upward=G.player.pos.y>lastFlightHeight;
  lastFlightHeight=G.player.pos.y;
  const highFlight=canSwitchToSpace();
  // Start the lazy import as a rocket climbs. Never touch space on startup,
  // on ordinary mounts or while walking in a high-altitude district.
  if(!flightWarm&&upward&&G.player.ride?.space&&canSwitchToSpace(false,8)){
    flightWarm=true;
    import('./space/index.js').catch(()=>{flightWarm=false;});
  }
  // Start one cancellable preparation for either space mount.
  // The actual switch still requires 120 m and a live climb.
  if(!launching&&!ascent&&upward&&G.player.ride?.space&&canSwitchToSpace(false,50)){
    const ride=G.player.ride;
    const pending=import('./space/index.js').then(flight=>flight.departureModel()).catch(()=>null);
    ascent={ride,pending};
  }
  if(ascent&&(G.player.ride!==ascent.ride||G.player.grounded||G.sys.space||G.player.state!=='glide'||!canSwitchToSpace(false,30))){
    ascent.pending.then(model=>model?.discard());ascent=null;
  }
  if (!G.sys.space && (G.player.grounded || (G.player.state==='glide' &&
      ((!G.intent.jumpHeld && !upward) || !highFlight)))) climbArmed=true;
  const burning=p.ride?.space&&(G.intent.boost||G.intent.moveZ>.05||p.ride.takingOff);
  if (climbArmed && !launching && highFlight && (upward || G.intent.jumpHeld || burning) &&
      performance.now()>=flightRetryAt) {
    climbArmed=false;
    launchRocket();
  }
  const f = G.mode === 'play' ? G.focus : null;
  const multiple = f && G.focusChoices.length > 1;
  if (multiple) updateChoices(G.focusChoices);
  else if (hud.choices.childElementCount) hud.choices.replaceChildren();
  if (f && !multiple) {
    if (hud.focusRef !== f || hud.focusSig !== f.prompt + f.label) {
      hud.focusRef = f; hud.focusSig = f.prompt + f.label;
      setTxt(hud.prVerb, promptLabel(f.prompt || 'Use'));
      setTxt(hud.prLabel, actionLabel(f) || '');
    }
    setCls(hud.prompt, 'on', true);
  } else setCls(hud.prompt, 'on', false);

  // --- boss bar
  const b = G.boss;
  if (b.active && b.enemy) {
    if (!hud.bossOn || hud.bossId !== b.id) setupBossBar();
    const e = b.enemy;
    setTx(hud.bossHp, 'scaleX(' + q200(e.hp / (e.maxHp || 1)) + ')');
    if (e.shield && e.shield.hp > 0) { setOp(hud.bossSh, 1); setTx(hud.bossSh, 'scaleX(' + q200(e.shield.hp / (e.shield.maxHp || 1)) + ')'); setBg(hud.bossSh, elemColor(e.shield.element)); }
    else setOp(hud.bossSh, 0);
    setTxt(hud.bossHint, e.ringHint || '');
    if (hud.bossPhase !== b.phase) setBossPhase(b.phase);
  } else if (hud.bossOn) { hud.bossOn = false; setShow(hud.boss, false); }

  updateMinimap();
  if (hud.shrineT > 0) { hud.shrineT -= dt; if (hud.shrineT <= 0) hud.shrine.classList.remove('on'); }
}

function setupBossBar() {
  const b = G.boss, def = BOSSES[b.id];
  hud.bossOn = true; hud.bossId = b.id; hud.bossPhase = -1;
  setTxt(hud.bossName, b.name || (def ? def.name : 'Boss'));
  const n = def && def.phases ? def.phases.length : 1;
  let h = '';
  for (let i = 0; i < n; i++) h += '<i></i>';
  hud.bossPips.innerHTML = h;
  setShow(hud.boss, true);
  retrigger(hud.boss, 'in');
  setBossPhase(b.phase);
}
function setBossPhase(phase) {
  const b = G.boss, def = BOSSES[b.id];
  hud.bossPhase = phase;
  const idx = clamp(phase | 0, 0, 9), ph = def && def.phases ? def.phases[idx] : null;
  setTxt(hud.bossTitle, (b.title || (def ? def.title : '')) + (ph && ph.name ? ' · ' + ph.name : ''));
  const pips = hud.bossPips.children;
  for (let i = 0; i < pips.length; i++) pips[i].className = i < idx ? 'past' : i === idx ? 'now' : '';
}

/** 5 Hz refresh of everything that changes slowly or is costly to compute. */
function refreshSlow(heroId) {
  setCls(hud.tbDrop, 'show', G.sys.space ? G.sys.space.canDescend : (!!G.sys.real?.underwater || G.player.state === 'climb' || G.player.state === 'glide'));
  const wet=G.sys.real&&(G.player.state==='swim'||G.sys.real.underwater);
  const land=(!G.sys.space||G.sys.space.earthMap)&&!wet&&G.sys.real;
  const elevation=G.sys.space?.elevation??(land ? (G.player.ride?.space ? flightElevation(G) : land.playerElevation()) : undefined);
  landReadings(hud,land,elevation);
  setCls(hud.skyTime.parentElement,'sky-water',wet&&!G.sys.space);
  if (G.sys.space && !G.sys.space.earthMap) {
    const {place,detail,bearing,region,temp,source}=G.sys.space.readout();
    if(!hud.bearing){
      hud.bearing=document.createElement('span');
      hud.bearing.className='sky-bearing';
      hud.skyWx.after(hud.bearing);
    }
    setTxt(hud.bearing,[region,bearing].filter(Boolean).join(' · '));
    if (hud.skySig !== 'space') {
      hud.skySig='space';
      hud.skyIc.innerHTML=icon('starseed','#ffe2a4');
    }
    hud.skyIc.setAttribute('aria-label',t('space.map','Star map'));
    const reading=Number.isFinite(temp)?' · ≈'+formatTemperature(temp):'';
    setTxt(hud.skyTime,place+reading);
    hud.skyTime.title=reading?source:'';
    setTxt(hud.skyWx,detail);
    hud.skyWx.title=detail;
    refreshBuffs(heroId);
    refreshHints();
    return;
  }
  if(hud.bearing){hud.bearing.remove();hud.bearing=null;hud.skyTime.title=''}
  if(wet){
    const depth=Math.round((G.sys.real.underwater?.depth||0)*10)/10;
    // The dive simulation measures down from the local waterline.
    const level=G.sys.real.waterColumn()?.surface??0;
    const metres=Math.round((level-depth)*10)/10;
    const elevation=(metres<0?'−':'')+shortDistance(Math.abs(metres),1);
    const name=G.sys.real.waterLabel();
    if(hud.skySig!=='sea'){
      hud.skySig='sea';
      hud.skyIc.innerHTML='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 5q2-3 5 0t5 0 5 0 5 0M12 9v12m-5-5 5 5 5-5"/></svg>';
    }
    hud.skyIc.setAttribute('aria-label',t('dive.elevation','Elevation'));
    const c=G.sys.real.waterTemperature?.(depth);
    setTxt(hud.skyTime,elevation+(Number.isFinite(c)?' · ≈'+formatTemperature(c):''));
    hud.skyTime.title=Number.isFinite(c)?'NOAA WOA23 · 1991–2020 annual average · 1° grid · '+elevation:'';
    setTxt(hud.skyWx,name);
    hud.skyWx.title=[name,elevation].filter(Boolean).join(' · ');
  }else{
    hud.skyTime.title='';
    // Same journey clock and forecast as the scene. No second weather request.
    const climate = G.sys.real?.climate;
    const weather = WEATHER[climate?.weather || G.env.weather] || WEATHER.clear;
    const night = G.time.phase === 'night';
    const sky = climate?.indicator || weather.id;
    const key = !night ? sky : sky === 'clear' ? 'moon' : sky === 'partly' ? 'partlyMoon' : sky;
    const raw = climate?.label || '';
    const unavailable = climate && !climate.indicator;
    const glyph = unavailable ? 'cloud' : key;
    if (hud.skySig !== glyph) {
      hud.skySig = glyph;
      hud.skyIc.innerHTML = unavailable ? '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 19a5 5 0 0 1-1-10 7 7 0 0 1 14-1 5.5 5.5 0 0 1-1 11z"/></svg>' :
        icon(key, key === 'moon' ? '#eeeaff' : key === 'clear' || key === 'partly' ? '#ffdc69' : '#8ce1ff',
          undefined, key === 'clear' || key === 'partly' ? 'sky-sun' : '');
    }
    setTxt(hud.skyTime, climate?.clockText ? dateBadge()+climate.clockText : core.fmtClock(G.time.hours));
    const condition = unavailable ? (raw.startsWith('Checking') ? t('weather.loading','Checking…') : t('weather.offline','Unavailable')) :
      key === 'showers' ? t('weather.showers','Possible showers') :
      sky === 'partly' ? t('weather.partly','Partly cloudy') :
      key === 'cloudy' ? t('weather.cloudy','Cloudy') :
      key === 'mist' && climate ? t('weather.fog','Fog') :
      t('weather.' + key, key === 'moon' ? 'Starlit' : weather.name);
    if (hud.skyIc.getAttribute('aria-label') !== condition) hud.skyIc.setAttribute('aria-label',condition);
    const label = G.sys.real ? worldLabel(G.sys.real.mapCity) :
      t('weather.day','Day {day} · {weather}',{day:G.time.day,weather:condition});
    const country = G.sys.real?.arrivalCountry;
    showLocality(hud.skyWx, label && /^[A-Z]{2}$/.test(country) ? label + ', ' + country : label);
  }
  if (!G.sys.real && !hud.mapReady) ensureMiniMap();
  refreshBuffs(heroId);
  refreshTracker();
  refreshHints();
}

function refreshBuffs(heroId) {
  const fx = G.partyFx;
  let sig = '';
  const inf = fx.infuse && fx.infuse[heroId];
  if (inf && inf.t > 0) sig += 'i' + inf.element + ',';
  for (let i = 0; i < fx.buffs.length; i++) if (!fx.buffs[i].heroId || fx.buffs[i].heroId === heroId) sig += 'b' + fx.buffs[i].id + ',';
  for (const id in fx.statuses) if (fx.statuses[id] && fx.statuses[id].t > 0) sig += 's' + id + ',';
  if (sig !== hud.buffSig) {
    hud.buffSig = sig;
    let h = '';
    if (inf && inf.t > 0) h += '<span class="buff" title="Blade infused with ' + esc(ELEMENTS[inf.element] ? ELEMENTS[inf.element].name : '') + '">' + icon(inf.element, elemColor(inf.element)) + '<b data-k="i"></b></span>';
    for (let i = 0; i < fx.buffs.length; i++) {
      const bf = fx.buffs[i];
      if (bf.heroId && bf.heroId !== heroId) continue;
      h += '<span class="buff" title="' + esc(bf.name + ': ' + statLine(bf.stats)) + '">' + icon(bf.icon || 'buff', 'var(--ok)', bf.name) + '<b data-k="b' + i + '"></b></span>';
    }
    for (const id in fx.statuses) {
      if (!fx.statuses[id] || fx.statuses[id].t <= 0) continue;
      const st = STATUSES[id] || { name: id, icon: 'none', color: '#fff' };
      h += '<span class="buff bad" title="' + esc(st.name) + '">' + icon(st.icon, st.color, st.name) + '<b data-k="s' + id + '"></b></span>';
    }
    hud.buffs.innerHTML = h;
    hud.buffTimers = hud.buffs.querySelectorAll('b');
  }
  const tm = hud.buffTimers;
  if (!tm) return;
  for (let i = 0; i < tm.length; i++) {
    const k = tm[i].dataset.k, c0 = k.charAt(0);
    let t = 0;
    if (c0 === 'i') t = inf ? inf.t : 0;
    else if (c0 === 'b') { const bf = fx.buffs[+k.slice(1)]; t = bf ? bf.t : 0; }
    else { const s = fx.statuses[k.slice(1)]; t = s ? s.t : 0; }
    setTxt(tm[i], t > 1e6 ? '' : fmtTime(t));
  }
}

function questType(q) {
  if (q.type !== 'main') return msg('story.side','Side Quest');
  return q.chapter ? msg('story.chapter','Main Quest · Chapter {chapter}',{chapter:q.chapter}) : msg('story.main','Main Quest');
}

function refreshTracker() {
  const qs = G.quests, id = qs.tracked, a = id ? qs.active[id] : null, q = id ? QUESTS[id] : null;
  const bc = hud.beacon;
  bc.has = false;
  if (!a || !q) { if (hud.trackSig !== '') { hud.trackSig = ''; hud.tracker.innerHTML = ''; hud.trackDist = null; } return; }
  const step = q.steps[a.step];
  if (!step) return;
  let sig = id + ':' + a.step, rows = '';
  for (let i = 0; i < step.objectives.length; i++) {
    const o = step.objectives[i], max = core.objectiveTarget(o), cur = objProgress(a.prog ? a.prog[i] : 0, o);
    const done = cur >= max;
    sig += ',' + cur;
    if (step.objectives.length > 1 || max > 1) rows += '<div class="tr-obj' + (done ? ' done' : '') + '"><i></i><span>' + msg('quest.' + id + '.step.' + a.step + '.objective.' + i, objLabel(o)) + '</span>' + (max > 1 ? '<b>' + cur + '/' + max + '</b>' : '') + '</div>';
    if (!done && !bc.has) {
      const m = core.objectiveMarker(o);
      if (m) {
        bc.has = true;
        bc.onMap = o.type !== 'talk' || o.npc === MAP_NPC_ID;
        bc.x = m.x; bc.z = m.z; bc.y = Math.max(core.heightAt(m.x, m.z), 0) + 2.4;
      }
    }
  }
  if (sig !== hud.trackSig) {
    hud.trackSig = sig;
    hud.tracker.innerHTML = '<div class="tr-type">' + icon('quest', q.type === 'main' ? 'var(--gold)' : 'var(--teal)') +
      questType(q) + '<span class="tr-dist"></span></div>' +
      '<div class="tr-name">' + msg('quest.' + id + '.name', q.name) + '</div><div class="tr-step">' + rich(t('quest.' + id + '.step.' + a.step, step.text)) + '</div>' + rows;
    hud.trackDist = hud.tracker.querySelector('.tr-dist');
    retrigger(hud.tracker, 'flash');
  }
  if (hud.trackDist) {
    const d = bc.has ? core.dist2(G.player.pos.x, G.player.pos.z, bc.x, bc.z) : -1;
    bc.dist = d;
    setTxt(hud.trackDist, d >= 0 ? distanceKm(d/1000) : '');
  }
}

const HINTS = {
  kbm: {
    ground: [],   // attack, parry, dodge, jump and the skills show their keys on their own buttons
    climb: [['WASD', 'Climb'], ['Space', 'Leap'], ['X', 'Let go']],
    flight: [['W / ↑', 'Follow view'], ['Hold Space', 'Rise'], ['Tap Space', 'Land']],
    glide: [['WASD', 'Steer'], ['Space', 'Fold the Windkite']],
    swim: [['WASD', 'Swim'], ['Shift', 'Swim fast']],
    air: [['Space', 'Windkite'], ['K / click', 'Plunge']],
  },
  gamepad: {
    ground: [['L', 'Move']],
    climb: [['L', 'Climb'], ['A', 'Leap'], ['L3', 'Let go']],
    flight: [['L', 'Steer'], ['R stick', 'Aim flight'], ['Hold A', 'Rise'], ['Tap A', 'Land']],
    glide: [['L', 'Steer'], ['L3', 'Fold the Windkite']],
    swim: [['L', 'Swim'], ['B', 'Swim fast']],
    air: [['A', 'Windkite'], ['X', 'Plunge']],
  },
};
function refreshHints() {
  const dev = G.intent.device || 'kbm';
  ui.device = dev;
  let st = G.player.state;
  if (st !== 'climb' && st !== 'glide' && st !== 'swim' && st !== 'air') st = 'ground';
  if (st === 'glide' && (G.player.ride?.flight || G.quests?.flags?.flight)) st = 'flight';
  const free = dev === 'kbm' && !G.intent.pointerLocked;
  const inFlight=G.sys.space?.airborne;
  const rocket=inFlight||G.player.ride?.space;
  const interactKey = G.focus?.kind === 'mount' ? 'R' : 'F';
  const sig = dev + st + interactKey + (inFlight?'boost':rocket?'r':'') + (free ? 'f' : '');
  if (sig === hud.hintSig) return;
  hud.hintSig = sig;
  setCls(hud.hints, 'flight-keys', dev === 'kbm' && !!rocket);
  const pad = dev === 'gamepad';           // key caps on the buttons follow the device in use
  setTxt(hud.prKey, pad ? 'LB' : interactKey); setTxt(hud.skill.key, pad ? 'Y' : 'E'); setTxt(hud.ult.key, pad ? 'RB' : 'Q');
  const set = HINTS[dev];
  let h = '';
  if (set) {
    if (free && st !== 'ground') h += '<span><kbd>Click</kbd>Look around</span>';
    const list = rocket ? [...set.flight.slice(0,-2),...(pad?[['A',t('touch.rise','Rise')]]:[]),
      [pad?'L3':'X',t('touch.fall','Fall')]] : set[st];
    if(rocket)list.push([pad?'B':'Space',t('space.boost','Boost')]);
    for (let i = 0; i < list.length; i++) if (!(free && list[i][0] === 'Click')) h += '<span><kbd>' + list[i][0] + '</kbd>' + list[i][1] + '</span>';
  }
  hud.hints.innerHTML = h;
}

// ---- minimap: the island image is a CSS-transformed layer (rotate + translate only), markers go on a small canvas ----
const MINI_RANGE = 85;           // metres from the hero to the rim
let miniDpr = 1;
function ensureMiniMap() {
  const src = call('world', 'getMapCanvas');
  if (!src || !src.width || !src.getContext) return false;
  let c = hud.miniMap.firstChild;
  if (!c) { c = document.createElement('canvas'); hud.miniMap.appendChild(c); }
  c.width = src.width; c.height = src.height;
  try { c.getContext('2d').drawImage(src, 0, 0); } catch (err) { return false; }
  hud.mapPx = src.width;
  hud.miniMap.style.width = hud.miniMap.style.height = src.width + 'px';
  hud.mapReady = true;
  return true;
}
function measureMini() {
  const S = hud.mini ? hud.mini.clientWidth : 0;
  if (!S) return;
  hud.miniS = S;
  miniDpr = Math.min(window.devicePixelRatio || 1, 2);
  hud.miniFx.width = hud.miniFx.height = Math.round(S * miniDpr);
  hud.miniCtx = hud.miniFx.getContext('2d');
}
const INK = '#243851';
function mDot(ctx, x, y, r, fill, stroke) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.lineWidth = 1.4; ctx.strokeStyle = stroke; ctx.stroke(); }
}
function mStar(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.3, y - r * 0.3); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.3, y + r * 0.3);
  ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.3, y + r * 0.3); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.3, y - r * 0.3);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = INK; ctx.stroke();
}
function mLamp(ctx, x, y, s, lit) {
  ctx.beginPath();
  ctx.moveTo(x - s * 0.6, y - s); ctx.lineTo(x + s * 0.6, y - s); ctx.lineTo(x + s * 0.85, y + s * 0.3); ctx.lineTo(x + s * 0.5, y + s);
  ctx.lineTo(x - s * 0.5, y + s); ctx.lineTo(x - s * 0.85, y + s * 0.3); ctx.closePath();
  ctx.fillStyle = lit ? '#ffc83a' : '#4edbd0'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = INK; ctx.stroke();
  if (lit) mDot(ctx, x, y, s * 0.3, '#fff8ea', null);
}
let _mx = 0, _my = 0, _min = false;
/** World offset from the hero -> minimap pixel (camera-up). Sets _mx,_my and _min (inside the rim). clampRim keeps it on the edge. */
function mPlace(dx, dz, cy, sy, ppm, half, clampRim) {
  let rx = (-dx * cy + dz * sy) * ppm, ry = (-dx * sy - dz * cy) * ppm;
  const d = Math.hypot(rx, ry), lim = half - 7;
  _min = d <= lim;
  if (!_min && clampRim) { rx *= lim / d; ry *= lim / d; }
  _mx = half + rx; _my = half + ry;
  return _min || clampRim;
}
const MAP_NPC_ID = 'lucas_npc';
function updateMinimap() {
  if (!hud.miniS) measureMini();
  const S = hud.miniS;
  if (!S) return;
  const p = G.player.pos, yaw = G.cam.yaw, half = S / 2, ppm = half / MINI_RANGE;
  // The geographic canvas owns its backdrop. Avoid painting or moving
  // the offscreen island, including when returning from Dream Land.
  setShow(hud.miniMap, !G.sys.real && !G.sys.space);
  if (G.sys.space && !G.sys.space.earthMap) {
    hud.miniCtx.setTransform(miniDpr,0,0,miniDpr,0,0);
    const heading = G.sys.space.mini(hud.miniCtx,S) || 0;
    setTx(hud.miniN, 'rotate(' + heading.toFixed(3) + 'rad)');
    setTx(hud.miniN.firstElementChild, 'rotate(' + (-heading).toFixed(3) + 'rad)');
    return;
  }
  if (!G.sys.real && hud.mapReady) {
    const k = (C.WORLD_SIZE * ppm) / hud.mapPx;
    const hx = ((p.x + C.WORLD_HALF) / C.WORLD_SIZE) * hud.mapPx, hy = ((p.z + C.WORLD_HALF) / C.WORLD_SIZE) * hud.mapPx;
    setTx(hud.miniMap, 'translate(' + half + 'px,' + half + 'px) rotate(' + (yaw + Math.PI).toFixed(3) + 'rad) scale(' + k.toFixed(4) + ') translate(' + (-hx).toFixed(1) + 'px,' + (-hy).toFixed(1) + 'px)');
  }
  const north = (yaw + Math.PI).toFixed(3);
  setTx(hud.miniN, 'rotate(' + north + 'rad)');
  setTx(hud.miniN.firstElementChild, 'rotate(' + (-north) + 'rad)');
  const ctx = hud.miniCtx;
  if (!ctx) return;
  ctx.setTransform(miniDpr, 0, 0, miniDpr, 0, 0);
  ctx.clearRect(0, 0, S, S);
  if(G.sys.real&&!G.sys.space&&!G.sys.real.underwater&&indoorMini(ctx,S,G.sys.real.indoorMap,yaw,(x,y,north)=>{
    setTx(hud.miniN,'rotate('+north+'rad)');
    setTx(hud.miniN.firstElementChild,'rotate('+(-north)+'rad)');
    // A tiny footpoint stays on the route. The open chevron shows
    // facing without painting over the wall the player needs to clear.
    ctx.save();ctx.translate(x,y);ctx.rotate(north-Math.PI-G.player.yaw);
    ctx.lineCap=ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(-3.65,-3.1);ctx.lineTo(0,-6.9);ctx.lineTo(3.65,-3.1);
    ctx.lineWidth=3.35;ctx.strokeStyle='#fff';ctx.stroke();
    ctx.lineWidth=1.75;ctx.strokeStyle='#145ccc';ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,1.48,0,Math.PI*2);
    ctx.lineWidth=1.5;ctx.strokeStyle='#fff';ctx.stroke();
    ctx.fillStyle='#145ccc';ctx.fill();
    ctx.restore();
  })){
    return;
  }
  if(G.sys.real) G.sys.real.mini(ctx,S,ppm,yaw);
  else if (G.sys.earth) G.sys.earth.mini(ctx, S, ppm, yaw);   // land and sea beyond the island
  const cy = Math.cos(yaw), sy = Math.sin(yaw), R2 = (MINI_RANGE + 12) * (MINI_RANGE + 12);
  if (!G.sys.real) drawIslandLocations(ctx, p, cy, sy, ppm, half, R2);

  const npcs = G.npcs;
  for (let i = 0; i < npcs.length; i++) {
    const n = npcs[i];
    if (n.id !== MAP_NPC_ID || n.visible === false) continue;
    const dx = n.x - p.x, dz = n.z - p.z;
    if (dx * dx + dz * dz > R2 || !mPlace(dx, dz, cy, sy, ppm, half, false)) continue;
    const color = '#4285ff';
    if (n.marker === 'quest' || n.marker === 'turnin') mStar(ctx, _mx, _my, 6, color);
    else mDot(ctx, _mx, _my, 3.2, color, INK);
  }
  const en = G.enemies;
  for (let i = 0; i < en.length; i++) {
    const e = en[i];
    if (!e.alive || e.hidden || e.unseen || !(e.aggro || e.boss)) continue;
    const dx = e.x - p.x, dz = e.z - p.z;
    if (dx * dx + dz * dz > R2 || !mPlace(dx, dz, cy, sy, ppm, half, e.boss)) continue;
    mDot(ctx, _mx, _my, e.boss ? 6 : e.elite ? 4.4 : 3.2, '#e8432e', INK);
    if (e.boss) mDot(ctx, _mx, _my, 2, '#fff8ea', null);
  }
  const bc = hud.beacon;
  if (bc.has && bc.onMap && mPlace(bc.x - p.x, bc.z - p.z, cy, sy, ppm, half, true)) {
    const pulse = 1 + 0.18 * Math.sin(ui.clock * 4);
    mStar(ctx, _mx, _my, (_min ? 7.5 : 5.5) * pulse, '#ffe95e');
  }
  if (G.sys.net?.live) G.sys.net.eachPin?.((x, z, color, star) => {
    if (!mPlace(x - p.x, z - p.z, cy, sy, ppm, half, true)) return;
    if (star) mStar(ctx, _mx, _my, 6.5, color); else mDot(ctx, _mx, _my, 4.6, color, INK);
  });
  miniPlayer(ctx,half,yaw);
}
function miniPlayer(ctx,half,yaw){
  // hero arrow in the centre, turned by the hero's facing relative to the camera
  ctx.save();
  ctx.translate(half, half); ctx.rotate(yaw - G.player.yaw);
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(6, 6.5); ctx.lineTo(0, 3); ctx.lineTo(-6, 6.5); ctx.closePath();
  ctx.fillStyle = '#fff8ea'; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}
// Same village thresholds as the civilian shelter routes.
const islandDoors=(VILLAGE.buildings||[]).filter(b=>['house','inn','hall','smithy'].includes(b.kind)).map(b=>{
  const yaw=b.yaw||0;
  return {x:b.x+Math.sin(yaw)*b.d/2,z:b.z+Math.cos(yaw)*b.d/2,yaw};
});
function drawIslandLocations(ctx, p, cy, sy, ppm, half, R2) {
  for(const d of islandDoors){
    if(mPlace(d.x-p.x,d.z-p.z,cy,sy,ppm,half,false))entryMark(ctx,_mx,_my,G.cam.yaw-d.yaw);
  }
  const w = G.world;
  for (let i = 0; i < SHRINES.length; i++) {
    const s = SHRINES[i], dx = s.x - p.x, dz = s.z - p.z;
    if (dx * dx + dz * dz > R2 || !mPlace(dx, dz, cy, sy, ppm, half, false)) continue;
    ctx.beginPath(); ctx.moveTo(_mx, _my - 5); ctx.lineTo(_mx + 4.5, _my + 3.5); ctx.lineTo(_mx - 4.5, _my + 3.5); ctx.closePath();
    ctx.fillStyle = w.shrines[s.id] ? '#b9b4c8' : '#c08cff'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = INK; ctx.stroke();
  }
  for (let i = 0; i < CHESTS.length; i++) {
    const c = CHESTS[i], dx = c.x - p.x, dz = c.z - p.z;
    if (dx * dx + dz * dz > 3600 || w.chests[c.id] || !chestVisible(c) || !mPlace(dx, dz, cy, sy, ppm, half, false)) continue;
    ctx.fillStyle = '#ffcf5a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.fillRect(_mx - 3.5, _my - 2.5, 7, 5.5); ctx.strokeRect(_mx - 3.5, _my - 2.5, 7, 5.5);
  }
  for (let i = 0; i < WAYPOINTS.length; i++) {
    const wp = WAYPOINTS[i], dx = wp.x - p.x, dz = wp.z - p.z;
    if (dx * dx + dz * dz > R2 || !mPlace(dx, dz, cy, sy, ppm, half, false)) continue;
    mLamp(ctx, _mx, _my, 5, !!w.waypoints[wp.id]);
  }
}
/** Is a chest's lock (camp / shrine / boss) already met, i.e. is the chest out in the open? */
function chestVisible(c) {
  const l = c.lock, w = G.world;
  if (!l) return true;
  if (l.camp) return !!(w.campsEver[l.camp] || w.camps[l.camp]);
  if (l.shrine) return !!w.shrines[l.shrine];
  if (l.boss) return !!(w.bosses[l.boss] && w.bosses[l.boss].kills > 0);
  return true;
}

// -----------------------------------------------------------------------------
// 6. HUD: WORLD-SPACE LAYER (pooled DOM: damage numbers, enemy bars, NPC tags, beacon, stamina ring)
// -----------------------------------------------------------------------------
// project(): world metres -> screen pixels using the real camera matrices. Results in _px/_py (pixels),
// _nx/_ny (NDC, mirrored when behind the camera) and the return value (true = in front of the camera).
let _mv = null, _pm = null, _px = 0, _py = 0, _nx = 0, _ny = 0;
function beginProjection() {
  const cam = G.three.camera;
  if (!cam || !cam.matrixWorldInverse || !cam.projectionMatrix) { _mv = null; return false; }
  try { if (cam.updateMatrixWorld) cam.updateMatrixWorld(); } catch (err) { /* keep last frame's matrices */ }
  _mv = cam.matrixWorldInverse.elements; _pm = cam.projectionMatrix.elements;
  return true;
}
function project(x, y, z) {
  const e = _mv, p = _pm;
  const vx = e[0] * x + e[4] * y + e[8] * z + e[12];
  const vy = e[1] * x + e[5] * y + e[9] * z + e[13];
  const vz = e[2] * x + e[6] * y + e[10] * z + e[14];
  const w = -vz, front = w > 0.05;
  const iw = 1 / (front ? w : Math.max(-w, 0.05));
  _nx = (p[0] * vx + p[8] * vz) * iw; _ny = (p[5] * vy + p[9] * vz) * iw;
  if (!front) { _nx = -_nx; _ny = -_ny; }
  _px = (_nx * 0.5 + 0.5) * ui.vw; _py = (0.5 - _ny * 0.5) * ui.vh;
  return front;
}
const r2 = (v) => Math.round(v * 2) / 2;

const FLOAT_MAX = 44, EBAR_MAX = 14, NTAG_MAX = 8;
const floats = [], ebars = [], ntags = [];
let floatNext = 0;
const wl = { stam: null, stamFg: null, stamOp: 0, beacon: null, bcArrow: null, bcDist: null, reticle: null };

function buildWorldLayer() {
  const L = ui.L.world;
  let h = '<div class="reticle"></div>';
  for (let i = 0; i < EBAR_MAX; i++) {
    h += '<div class="ebar"><div class="ebar-top"><i class="ebar-aura"></i><span class="ebar-nm"></span></div>' +
      '<div class="ebar-hp"><i></i></div><div class="ebar-sh"><i></i></div><div class="ebar-st"><i></i><i></i><i></i><i></i></div></div>';
  }
  for (let i = 0; i < NTAG_MAX; i++) h += '<div class="ntag"><div class="ntag-bark"></div><div class="ntag-mark"></div><div class="ntag-name"></div></div>';
  h += '<div class="beacon"><div class="beacon-arrow"></div><div class="beacon-ic">' + icon('lumen', '#ffe95e') + '</div><div class="beacon-dist"></div></div>';
  h += '<svg class="stam" viewBox="0 0 40 40" aria-hidden="true"><circle class="bg" cx="20" cy="20" r="15"/><circle class="fg" cx="20" cy="20" r="15" stroke-dasharray="' +
    RING_ST.toFixed(2) + '" stroke-dashoffset="0"/></svg>';
  for (let i = 0; i < FLOAT_MAX; i++) h += '<div class="flt"></div>';
  L.innerHTML = h;
  wl.playerTag = document.createElement('div');
  wl.playerTag.className = 'traveler-tag';
  L.append(wl.playerTag);
  for(const label of ['animal','tree','transit','flight']){
    const tag=wl[label]=document.createElement('span');
    tag.className='ntag ntag-name on';
    tag.style.pointerEvents='none';tag.style.opacity='0';
    L.append(tag);
  }
  const kids = L.children;
  let k = 0;
  wl.reticle = kids[k++];
  ebars.length = 0; ntags.length = 0; floats.length = 0;
  for (let i = 0; i < EBAR_MAX; i++) {
    const n = kids[k++];
    ebars.push({ el: n, id: 0, seen: -1, px: 0, py: 0, aura: n.querySelector('.ebar-aura'), nm: n.querySelector('.ebar-nm'), hp: n.querySelector('.ebar-hp i'),
      shBox: n.querySelector('.ebar-sh'), sh: n.querySelector('.ebar-sh i'), st: n.querySelectorAll('.ebar-st i') });
  }
  for (let i = 0; i < NTAG_MAX; i++) {
    const n = kids[k++];
    ntags.push({ el: n, npc: null, seen: -1, bark: n.children[0], mark: n.children[1], name: n.children[2], markKey: null, barkTxt: '' });
  }
  wl.beacon = kids[k++]; wl.bcArrow = wl.beacon.children[0]; wl.bcDist = wl.beacon.children[2];
  wl.stam = kids[k++]; wl.stamFg = wl.stam.querySelector('.fg');
  for (let i = 0; i < FLOAT_MAX; i++) floats.push({ el: kids[k++], on: false, x: 0, y: 0, z: 0, t: 0, dur: 1, jx: 0, rise: 40, scale: 1, pop: false });
}

/** Spawn a floating world label (damage number, reaction name, "Dodged", ...). */
function spawnFloat(text, x, y, z, cls, color, scale, dur) {
  if (!floats.length || G.mode === 'menu') return;
  const f = floats[floatNext];
  floatNext = (floatNext + 1) % FLOAT_MAX;
  f.on = true; f.x = x; f.y = y; f.z = z; f.t = 0; f.dur = dur || 0.9;
  f.jx = (Math.random() - 0.5) * 46; f.rise = 34 + Math.random() * 18; f.scale = scale || 1;
  f.selfHit=cls==='dmg hurt';
  f.el.className = 'flt ' + cls;
  f.el.textContent = text;
  f.el.style.color = color || '';
}
function updateFloats(dt) {
  for (let i = 0; i < FLOAT_MAX; i++) {
    const f = floats[i];
    if (!f.on) continue;
    f.t += dt;
    const u = f.t / f.dur;
    if (u >= 1 || !_mv) { f.on = false; setOp(f.el, 0); continue; }
    const projected=project(f.x,f.y,f.z);
    // The player's own hit can be behind the lens in first person.
    if(f.selfHit&&(!projected||Math.abs(_nx)>.78||Math.abs(_ny)>.72)){
      _px=ui.vw*.5;_py=ui.vh*.41;
    }else if(!projected){setOp(f.el,0);continue;}
    const pop = u < 0.14 ? 0.6 + (u / 0.14) * 0.6 : u < 0.26 ? 1.2 - ((u - 0.14) / 0.12) * 0.2 : 1;   // quick overshoot
    const e = 1 - (1 - u) * (1 - u);
    setTx(f.el, 'translate3d(' + r2(_px + f.jx * e) + 'px,' + r2(_py - f.rise * e) + 'px,0) translate(-50%,-50%) scale(' + (pop * f.scale).toFixed(2) + ')');
    setOp(f.el, u > 0.7 ? Math.round((1 - (u - 0.7) / 0.3) * 20) / 20 : 1);
  }
}

function barTop(e) {
  if (e.elite) _py = Math.max(_py, ui.vh * .064);
}
function updateEnemyBars() {
  const hurt_ = G.sys.townlife ? G.sys.townlife.bars : null, en = hurt_ && hurt_.length ? G.enemies.concat(hurt_) : G.enemies;      // villagers who are hurt (src/townlife)
  const p = G.player.pos, fr = ui.frame, R2 = C.BAR_RANGE * C.BAR_RANGE;
  const target = G.player.targetId, lock = G.player.lockOn;
  let reticleOn = false;
  for (let i = 0; i < en.length; i++) {
    const e = en[i];
    if (!e.alive || e.hidden || e.removed) continue;
    const dx = e.x - p.x, dz = e.z - p.z, d2 = dx * dx + dz * dz;
    if (d2 > R2) continue;
    const top = e.y + (e.height || 1.4);
    if (lock && e.id === target && project(e.x, e.y + (e.height || 1.4) * 0.55, e.z)) {
      reticleOn = true;
      setTx(wl.reticle, 'translate3d(' + r2(_px) + 'px,' + r2(_py) + 'px,0) translate(-50%,-50%)');
    }
    if (e.boss) continue;                                   // bosses use the big bar
    const hurt = e.hp < e.maxHp || (e.shield && e.shield.hp < e.shield.maxHp);
    if (!e.aggro && !hurt) continue;
    if (!project(e.x, top + 0.35, e.z)) continue;
    if (_px < -80 || _px > ui.vw + 80 || (_py < -40 && !e.elite) || _py > ui.vh + 40) continue;
    barTop(e);
    // find this enemy's slot, or take a free one
    let slot = null, free = null;
    for (let s = 0; s < EBAR_MAX; s++) {
      const b = ebars[s];
      if (b.id === e.id && b.seen >= fr - 1) { slot = b; break; }
      if (!free && b.seen < fr - 1) free = b;
    }
    if (!slot) {
      if (!free) continue;
      slot = free; slot.id = e.id;
      setTxt(slot.nm, e.name);
      setCls(slot.el, 'elite', !!e.elite);
    }
    slot.seen = fr;
    // bars of a tight pack stack upwards instead of covering each other
    const step = ui.vh * 0.026, reach = ui.vh * 0.13;
    for (let pass = 0; pass < 4; pass++) {
      let hitBar = false;
      for (let s = 0; s < EBAR_MAX; s++) {
        const b = ebars[s];
        if (b !== slot && b.seen === fr && Math.abs(b.px - _px) < reach && Math.abs(b.py - _py) < step - 0.5) { _py = b.py - step; hitBar = true; }
      }
      if (!hitBar) break;
    }
    slot.px = _px; slot.py = _py;
    setTx(slot.el, 'translate3d(' + r2(_px) + 'px,' + r2(_py) + 'px,0) translate(-50%,-100%)');
    setOp(slot.el, d2 > 900 ? 0.75 : 1);
    setTx(slot.hp, 'scaleX(' + q200(e.hp / (e.maxHp || 1)) + ')');
    const sh = e.shield;
    if (sh && sh.hp > 0) { setOp(slot.shBox, 1); setTx(slot.sh, 'scaleX(' + q200(sh.hp / (sh.maxHp || 1)) + ')'); setBg(slot.sh, elemColor(sh.element)); }
    else setOp(slot.shBox, 0);
    const au = e.aura && e.aura.element && e.aura.t > 0 ? e.aura.element : null;
    if (au) { setOp(slot.aura, 1); setBg(slot.aura, elemColor(au)); } else setOp(slot.aura, 0);
    let n = 0;
    const st = e.statuses;
    if (st) for (const id in st) { if (n < 4 && st[id] && st[id].t > 0) { setBg(slot.st[n], STATUSES[id] ? STATUSES[id].color : '#fff'); setOp(slot.st[n], 1); n++; } }
    for (; n < 4; n++) setOp(slot.st[n], 0);
    setCls(slot.el, 'target', e.id === target);
  }
  for (let s = 0; s < EBAR_MAX; s++) { const b = ebars[s]; if (b.seen !== fr) { setOp(b.el, 0); if (b.seen < fr - 1) b.id = 0; } }
  setOp(wl.reticle, reticleOn ? 1 : 0);
}

const MARK_ICON = { quest: ['quest', '#ffc83a'], turnin: ['check', '#3fd0c0'], shop: ['glint', '#ff8fb0'], saw: ['saw', '#ff5a4a'] };      // saw: they saw a killing (src/townlife)
function updateNpcTags() {
  const npcs = G.npcs, p = G.player.pos, fr = ui.frame;
  let used = 0;
  // A passing driver borrows one speech tag without joining the persistent
  // NPC list. Keep the line readable when the impact turns the camera away.
  const speaker = G.trafficSpeaker;
  for (let i = speaker ? -1 : 0; i < npcs.length && used < NTAG_MAX; i++) {
    const n = i < 0 ? speaker : npcs[i];
    if (n.visible === false || n.down) continue;
    const dx = n.x - p.x, dz = n.z - p.z, d2 = dx * dx + dz * dz;
    const bark = n.bark && n.bark.t > 0 && n.bark.text ? n.bark.text : '';
    if (i >= 0 && (d2 > 3600 || (d2 > 144 && !n.marker && !bark))) continue;
    const def = n.def || NPCS[n.id];
    const ht = (def && def.model && def.model.height) || (n.humanoid && n.humanoid.height) || (def && def.hero && HEROES[def.hero] ? HEROES[def.hero].model.height : 1.6);
    if (i < 0) {
      if (!project(n.x, n.y + ht + .3, n.z) || _px < 86 || _px > ui.vw - 86 || _py < 106 || _py > ui.vh - 44) {
        if(n.hello)continue;
        _px = ui.vw * .5; _py = Math.max(112, ui.vh * .29);
      }
    } else if (!project(n.x, n.y + ht + 0.3, n.z)) continue;
    if (_px < -60 || _px > ui.vw + 60 || _py < -30 || _py > ui.vh + 30) continue;
    const t = ntags[used++];
    t.seen = fr;
    if (t.npc !== n) { t.npc = n; setTxt(t.name, def ? def.name : ''); }
    const mk = n.saw ? 'saw' : n.marker || '';
    if (t.markKey !== mk) { t.markKey = mk; t.mark.innerHTML = MARK_ICON[mk] ? icon(MARK_ICON[mk][0], MARK_ICON[mk][1]) : ''; setShow(t.mark, !!MARK_ICON[mk]); }
    if (t.barkTxt !== bark) { t.barkTxt = bark; if (bark) setTxt(t.bark, bark); setCls(t.bark, 'on', !!bark); }
    setCls(t.name, 'on', i < 0 || d2 < 100);
    setTx(t.el, 'translate3d(' + r2(_px) + 'px,' + r2(_py) + 'px,0) translate(-50%,-100%)');
    setOp(t.el, 1);
  }
  for (let i = used; i < NTAG_MAX; i++) { const t = ntags[i]; if (t.seen !== fr) { setOp(t.el, 0); t.npc = null; } }
}

function updateBeacon() {
  const bc = hud.beacon;
  if (!bc.has || G.mode !== 'play') { setOp(wl.beacon, 0); return; }
  const p = G.player.pos, d = core.dist2(p.x, p.z, bc.x, bc.z);
  if (d < 7) { setOp(wl.beacon, 0); return; }
  const front = project(bc.x, bc.y, bc.z);
  const mx = 1 - 70 / ui.vw, my = 1 - 110 / ui.vh;          // keep clear of the screen edges
  let nx = _nx, ny = _ny, edge = !front;
  if (!front) { const s = 2 / Math.max(Math.abs(nx), Math.abs(ny), 0.001); nx *= s; ny *= s; }   // behind: push it out to the rim
  const m = Math.max(Math.abs(nx) / mx, Math.abs(ny) / my);
  if (m > 1) { nx /= m; ny /= m; edge = true; }
  const x = (nx * 0.5 + 0.5) * ui.vw, y = (0.5 - ny * 0.5) * ui.vh;
  setTx(wl.beacon, 'translate3d(' + r2(x) + 'px,' + r2(y) + 'px,0) translate(-50%,-50%)');
  setCls(wl.beacon, 'edge', edge);
  if (edge) setTx(wl.bcArrow, 'rotate(' + Math.atan2(nx, ny).toFixed(2) + 'rad)');
  setTxt(wl.bcDist, distanceKm(d/1000));
  setOp(wl.beacon, 1);
}

function updateStamina(dt) {
  const p = G.player, max = p.maxStamina || 1, frac = clamp01(p.stamina / max);
  const want = frac < 0.995 && G.mode === 'play' ? 1 : 0;
  wl.stamOp = clamp01(wl.stamOp + (want ? dt * 8 : -dt * 2.5));
  setOp(wl.stam, Math.round(wl.stamOp * 20) / 20);
  if (wl.stamOp <= 0) return;
  if (project(p.pos.x, p.pos.y + 1.15, p.pos.z)) {
    const off = Math.min(ui.vh, ui.vw) * 0.085 + 18;
    setTx(wl.stam, 'translate3d(' + r2(_px + off) + 'px,' + r2(_py) + 'px,0) translate(-50%,-50%)');
  }
  setDash(wl.stamFg, (RING_ST * (1 - frac)).toFixed(1));
  setCls(wl.stam, 'low', frac < 0.25);
}

function updateWorldLayer(dt) {
  if (!beginProjection()) return;
  updateFloats(dt);
  const p = G.player.pos, net = G.sys.net;
  const avatar = G.sys.shapes?.avatar();
  const height = avatar?.st.riderTop ?? avatar?.tall ?? ((HEROES[G.player.heroId]?.model.height || 1.7) * (G.player.ride ? 0.64 : 1) + (G.player.ride?.h || 0));
  const showName = G.mode === 'play' && project(p.x, p.y + height + 0.24, p.z);
  wl.playerTag.hidden = !showName;
  if (showName) {
    const name = playerHandle();
    const label = earnedLabels.get(G.world.title)?.name || '';
    if (wl.playerTag.dataset.rank !== label) wl.playerTag.dataset.rank = label;
    if (wl.playerTag.textContent !== name) wl.playerTag.textContent = name;
    setTx(wl.playerTag, 'translate3d(' + r2(_px) + 'px,' + r2(_py) + 'px,0) translate(-50%,-100%)');
  }
  if (G.mode === 'play') { updateEnemyBars(); updateNpcTags(); }
  for(const label of ['animal','tree','transit','flight']){
    const tag=wl[label];
    const marine=label==='animal'&&G.mode==='play'&&G.sys.real?.marineLabel?.();
    if(marine){
      setTxt(tag,marine.name);
      setTx(tag,'translate3d('+r2(marine.u*ui.vw)+'px,'+r2(marine.v*ui.vh-12)+'px,0) translate(-50%,-100%)');
      setOp(tag,Math.min(.86,(16-marine.distance)*.3));
      continue;
    }
    const ob=G.mode==='play'&&!G.sys.real?.underwater&&G.sys.real?.[label];
    if(!ob||!project(ob.x,ob.y,ob.z)||_px<0||_px>ui.vw||_py<0||_py>ui.vh){setOp(tag,0);continue}
    const d=Math.hypot(G.player.pos.x-ob.x,G.player.pos.z-ob.z);
    setTxt(tag,label==='tree'?plantLabel(ob.name):label==='animal'?animalLabel(ob.name):ob.name);
    setTx(tag,'translate3d('+r2(_px)+'px,'+r2(_py)+'px,0) translate(-50%,-100%)');
    setOp(tag,label==='flight'?.82:Math.max(0,Math.min(label==='tree'?.56:.79,((label==='tree'?6.5:12)-d)*.35)));
  }
  updateBeacon();
  updateStamina(dt);
}

// -----------------------------------------------------------------------------
// 7. DIALOGUE, TITLE, DEATH, MODAL
// -----------------------------------------------------------------------------
const dlg = { box: null, plate: null, text: null, next: null, choices: null, full: null, n: 0, typing: false, choiceRef: null, force: false, relock: false, parts: null, at: -1 };
let nameRe = null;
/** Escaped text in which people, places and things of this world stand out. Only names from the game's own data are marked. */
export function rich(text) {
  if (!nameRe) {
    const names = new Set();
    for (const set of [NPCS, HEROES, BOSSES, ITEMS, BIOMES]) for (const id in set) if (set[id].name) names.add(set[id].name);
    for (const w of WAYPOINTS) names.add(w.name);
    names.add('World').add('Mount Halcyon').add('Skyloom').add('Windkite').add('Warden Hall');
    const list = [...names].filter((n) => n.length > 3).sort((a, b) => b.length - a.length).map((n) => esc(n).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    nameRe = new RegExp('(?<![\\w&])(' + list.join('|') + ')(?!\\w)', 'g');
  }
  return esc(text || '').replace(nameRe, '<b class="nm">$1</b>');
}
/** Lay the whole line out at once, then uncover it letter by letter. */
function layLine() {
  dlg.text.innerHTML = rich(dlg.full); dlg.parts = []; dlg.at = -1;
  const walk = document.createTreeWalker(dlg.text, NodeFilter.SHOW_TEXT), nodes = [];
  while (walk.nextNode()) nodes.push(walk.currentNode);
  let from = 0;
  for (const n of nodes) {
    const rest = document.createElement('span'); rest.className = 'unsaid';
    n.parentNode.insertBefore(rest, n.nextSibling);
    dlg.parts.push({ said: n, rest, text: n.data, from }); from += n.data.length;
  }
  dlg.len = from;
}
function sayUpTo(k) {
  if (k === dlg.at) return;
  dlg.at = k;
  for (const p of dlg.parts) {
    const m = Math.max(0, Math.min(p.text.length, k - p.from));
    if (p.m === m) continue;
    p.m = m; p.said.data = p.text.slice(0, m); p.rest.textContent = p.text.slice(m);
  }
}
const TYPE_SPEED = 62;           // characters per second

function buildDialogue() {
  const L = ui.L.dialogue;
  L.innerHTML = '<div class="dlg-choices"></div><div class="dlg"><div class="dlg-plate"></div><div class="dlg-text"></div>' +
    '<div class="dlg-next">' + icon('drop', 'var(--gold)') + '</div></div>';
  dlg.choices = L.children[0]; dlg.box = L.children[1];
  dlg.plate = dlg.box.children[0]; dlg.text = dlg.box.children[1]; dlg.next = dlg.box.children[2];
  dlg.box.addEventListener('click', () => {
    if (G.mode !== 'dialogue') return;
    if (dlg.typing) { finishTyping(); return; }
    if (G.dialogue.choices && G.dialogue.choices.length) return;      // must pick
    call('quests', 'advance');
  });
  dlg.choices.addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (!b || G.mode !== 'dialogue') return;
    click();
    call('quests', 'choose', +b.dataset.i);
  });
}
function finishTyping() {
  dlg.typing = false;
  dlg.n = dlg.full ? dlg.full.length : 0;
  if (!dlg.parts) layLine();
  sayUpTo(Infinity);
  dlg.box.classList.remove('typing');
  dlg.choices.classList.add('on');
}
/** Show the rest of a line that is still being typed. Returns true if there was something to finish (quests.js asks before advancing). */
export function skipTyping() {
  if (!ui.built || !dlg.typing || dlg.force || dlg.full !== G.dialogue.text) return false;
  finishTyping();
  return true;
}
function updateDialogue(dt) {
  const d = G.dialogue;
  if (!d.active) return;
  if (dlg.force || d.text !== dlg.full || d.choices !== dlg.choiceRef) {
    const sameText = !dlg.force && d.text === dlg.full;
    dlg.force = false;
    dlg.full = d.text || ''; dlg.choiceRef = d.choices;
    const narrator = !d.name;
    dlg.box.classList.toggle('narr', narrator);
    dlg.plate.textContent = d.name || '';
    // Credit only the line that quotes a place. Keep the source out of
    // the dialogue text and clear it when the speaker moves on.
    dlg.box.querySelector('.dlg-source')?.remove();
    const source = d.index === 0 && (d.id === 'real_nearby' ? G.sys.real?.locals.source :
      d.id === 'world_species' && G.sys.space?.source);
    if (source && source.text === d.text) {
      const link = document.createElement('a');
      link.className = 'dlg-source';
      link.href = source.url;
      link.target = '_blank'; link.rel = 'noopener noreferrer';
      const credit = source.url.includes('wikipedia.org') ? 'Wikipedia · ' + source.title + ' · CC BY-SA 4.0' : source.title;
      link.title = t('dialogue.source','Source · {name}',{name:credit});
      link.setAttribute('aria-label',link.title);
      link.innerHTML = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.25"/></svg>';
      link.onclick = e => e.stopPropagation();
      dlg.box.append(link);
    }
    dlg.box.style.setProperty('--sc', d.color || '#ffc83a');
    const choices = d.choices || [];
    dlg.choices.replaceChildren(...choices.map((choice,i) => dialogueChoice(i,choice.text,choice.key)));
    if (choices.length) {
      if (call('input', 'wasCaptured')) dlg.relock = true;     // take it back once the talk is over
      call('input', 'exitPointerLock');           // the mouse is needed to pick
    }
    dlg.box.classList.toggle('has-choices', choices.length > 0);
    if (!sameText) { dlg.n = 0; dlg.typing = true; layLine(); sayUpTo(0); dlg.box.classList.add('typing'); dlg.choices.classList.remove('on'); retrigger(dlg.box, 'line'); }
    else if (!dlg.typing) dlg.choices.classList.add('on');
  }
  if (dlg.typing) {
    dlg.n += dt * TYPE_SPEED;
    if (dlg.n >= dlg.full.length) finishTyping();
    else sayUpTo(dlg.n | 0);
  }
}

import { confirmEntry, confirmed } from './entry.js';
import { channelSettings, partySettings, titleMode } from './net/channels.js';
import { sharedView, worldLink } from './worldLinks.js';
// ---- title ----
const title = { tip: null, tipT: 0, tipI: 0, btns: null };
function buildTitle() {
  const L = ui.L.title;
  L.innerHTML =
    '<div class="title-card">' +
      '<div class="title-logo"><img class="aglit-mark" src="assets/aglit-wordmark.svg" alt="Aglit"></div>' +
      '<div class="title-sub">' + msg('title.subtitle', GAME.subtitle) + '</div>' +
      '<div class="title-actions"><div class="title-btns"></div></div>' +
    '</div>' +
    '<div class="title-ver">v' + esc(GAME.version) + ' · ' + msg('title.devices','keyboard & mouse, gamepad or touch') + '</div>';
  title.btns = L.querySelector('.title-btns');
  title.tip = L.querySelector('.title-tip span');
  title.btns.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || G.mode !== 'title') return;
    click();
    const act = b.dataset.act;
    if (act === 'settings') { openMenu('settings'); return; }
    if (act === 'reload') { location.reload(); return; }
    if (act === 'enter' || act === 'local') { enterWorld(); return; }
    if (act === 'retryAccount') {
      b.disabled = true; b.textContent = 'Checking sign-in…';
      login.check().then(refreshTitle);
      return;
    }
    if (act !== 'signin' || title.signingIn || title.saving) return;
    title.signingIn = true;
    let result;
    try {
      if (!await confirmEntry({ review: true }) || G.mode !== 'title') return;
      if (login.account.state !== 'ready' || login.account.registration) { refreshTitle(); return; }
      const provider = await login.chooseProvider();
      if (!provider || G.mode !== 'title') return;
      result = await login.signIn(provider);
    } finally { title.signingIn = false; }
    if (G.mode !== 'title' || result === 'leaving') return;
    if (result === 'in') { enterWorld(); return; }
    login.check().then(refreshTitle);
    emit('toast', { text: t('title.off','Sign-in is currently unavailable.'), kind: 'warn' });
  });
}
/** Open this player's journey: the saved one if there is one, otherwise a fresh start. */
async function enterWorld() {
  if (title.signingIn || title.saving || !await confirmEntry() || G.mode !== 'title' || title.saving) return;
  if (login.account.registration) {
    const fields = G.sys.titlepick?.profileFields();
    if (!fields) return;
    title.saving = true;
    let error;
    try {
      error = await login.saveHandle(fields);
      if (!error && await login.check() !== 'in') error = t('title.again','Sign in again to use your account.');
    } finally { title.saving = false; }
    refreshTitle();
    if (error) { ui.L.title.querySelector('.tp-msg').textContent = error; return; }
    title.newAccount = login.account.who;
    if (G.mode !== 'title' || !login.account.journey) return;
  }
  const link = worldLink(location.href);
  const start = link?.loc ?? null;
  title.saving = true;
  call('audio', 'unlock');
  try {
    await fullWorld(title.btns.querySelector('[data-act="local"],[data-act="enter"]'),
      start, link?.kind === 'ocean' ? { loc:start, resume:true, depth:link.depth } :
        start ? undefined : { home:true }, false, link);
  } finally { title.saving = false; }
}
function refreshTitle() {
  if (!title.btns) return;
  try { ui.hasSave = ui.hasSave || !!core.getBootSave(); } catch (err) { /* storage unavailable */ }
  if (login.account.state === 'checking' && !title.asked) { title.asked = true; login.check().then(refreshTitle); }
  if (title.saving) return;
  title.btns.innerHTML = login.buttons(esc, ui.hasSave);
  ui.L.title.querySelector('.title-mode')?.remove();
  const identity = title.btns.querySelector('.title-welcome') || ui.L.title.querySelector('.tp-identity');
  if (identity) identity.append(titleMode());
  else title.btns.prepend(titleMode());
  title.tipI = Math.floor(Math.random() * TIPS.length);
  title.tipT = 0;
}
function updateTitle(dt) {
  title.tipT -= dt;
  if (title.tipT > 0 || !title.tip) return;
  title.tipT = 8;
  title.tipI = (title.tipI + 1) % TIPS.length;
  title.tip.textContent = TIPS[title.tipI];
  retrigger(title.tip, 'swap');
}

// ---- death ----
function buildDeath() {
  const L = ui.L.death;
  L.innerHTML = '<div class="death-card"><div class="death-lamp">' + icon('lamp', '#5a5280') + '</div>' +
    '<h2>The dwamps went dark…</h2><p class="death-sub"></p>' +
    '<button class="btn big gold" data-act="respawn">' + icon('ember', '#fff8ea') + 'Rekindle at the last Waydwamp</button></div>';
  L.querySelector('button').addEventListener('click', () => {
    if (G.mode !== 'dead') return;
    click();
    call('audio', 'unlock');
    if (!ui.touchSeen) call('input', 'requestPointerLock');
    emit('ui:respawn', {});
  });
}
function refreshDeath() {
  const wp = WAYPOINT_MAP[G.world.lastWaypoint];
  ui.L.death.querySelector('.death-sub').textContent = '…but ' + (wp ? 'the ' + wp.name : 'a Waydwamp') + ' still remembers your light.';
  call('input', 'exitPointerLock');
}

// ---- modal confirm (DOM dialog; never window.confirm) ----
const modal = { open: false, onYes: null };
function confirmBox(titleText, bodyText, yesLabel, onYes) {
  const L = ui.L.modal;
  L.innerHTML = '<div class="modal-card panel"><h3>' + esc(titleText) + '</h3><p>' + esc(bodyText) + '</p><div class="modal-btns">' +
    '<button class="btn" data-m="no">' + msg('hud.notNow','Not now') + '</button><button class="btn gold" data-m="yes">' + esc(yesLabel || 'Yes') + '</button></div></div>';
  modal.open = true; modal.onYes = onYes;
  L.classList.add('on');
}
function closeModal() {
  modal.open = false; modal.onYes = null;
  ui.L.modal.classList.remove('on');
  ui.L.modal.innerHTML = '';
}
function bindModal() {
  ui.L.modal.addEventListener('click', (e) => {
    const b = e.target.closest('[data-m]');
    if (!b) { if (e.target === ui.L.modal) closeModal(); return; }
    click();
    const fn = modal.onYes, yes = b.dataset.m === 'yes';
    closeModal();
    if (yes && fn) fn();
  });
}

// -----------------------------------------------------------------------------
// 8. MENUS
// -----------------------------------------------------------------------------
// One paper panel; each screen is a function returning HTML (re-rendered when the game state it shows
// changes) and a set of click actions dispatched through data-act / data-arg attributes.
const menu = {
  id: null, arg: null, hadLock: false, overlay: false, returnTo: null, dirty: false, pending: null, saveAsked: false,
  body: null, purse: null,
  tab: { shop: 'buy', forge: 'weapons', star: 'rates' },
  sel: { inv: null, shop: 0, recipe: null, forge: null, mark: null },
};
const MENU_META = {
  bag: [locale.startsWith('es')?'Mochila':'Bag','bag'],
  countyBooking: ['County jail','map'],
  caltrain: ['Caltrain', 'map'],
  privateParty: ['Private party','heart'],
  storefront: ['', 'board'], business: ['', 'board'],
  friends: ['Friends', 'heart'],
  art: ['Art', 'board'], passport: ['Passport', 'quest'], survey: ['Survey', 'board'], explore: ['Explore', 'map'], style: ['Style', 'gear'], time: ['Time', 'clock'], controls: ['Controls', 'menu'], npcs: ['My NPCs', 'hero'], pause: ['Menu', 'menu'], map: ['Map', 'map'], character: ['Character', 'hero'],
  quests: ['Journal', 'quest'], speciesMap: ['Locations', 'map'], journey: ['Account', 'save'], shop: ['Shop', 'glint'], cooking: ['Cookpot', 'pot'],
  forge: ['Forge', 'anvil'], loom: ['The Skyloom', 'loom'], commissions: ['Warden Board', 'board'], settings: ['Settings', 'gear'],
};
const QUICK_MENUS = ['character', 'quests', 'map','bag'];
const SCREENS = {};              // id -> { render() } or { custom:true, build(body), refresh() }
const ACT = {};                  // action name -> fn(arg, element)

/** Open a menu (ids as in G.menu). From play it pauses the world; from the title only 'settings' opens, as an overlay. */
export function openMenu(id, arg) {
  if (G.sys.mapTravelLocked && G.mode === 'play') return;
  if (id === 'npcs' && !G.sys.talk?.available()) return;
  if (!HAS_DOM || !ui.built || !MENU_META[id] || (extraPanels.has(id) && G.sys.real)) return;
  if (G.mode === 'title') {
    const child = id === 'style' || id === 'controls' || id === 'journey';
    if (id !== 'settings' && !(menu.overlay && child)) return;
    menu.overlay = true; menu.returnTo = child ? {id:'settings', parent:null} : null;
  } else if (G.mode === 'play') {
    menu.overlay = false; menu.returnTo = null;
    // Respect an explicit Esc release when opening and closing a HUD panel.
    menu.hadLock = !!document.pointerLockElement;
    G.menu = id;
    setMode('menu');
  } else if (G.mode === 'menu') {
    const child = menu.id === 'storefront' && id === 'business'
      || menu.id === 'pause' && id !== 'pause'
      || menu.id === 'quests' && id === 'speciesMap'
      || (menu.id === 'quests' || menu.id === 'art' || menu.id === 'speciesMap') && id === 'map' && arg?.fieldRegion
      || menu.id === 'settings' && (id === 'privateParty' || extraPanels.has(id) || ['style','controls','journey','art','passport','explore','survey'].includes(id));
    menu.returnTo = child ? { id: menu.id, parent: menu.returnTo } : null;
    G.menu = id;
  } else { menu.pending = { id, arg }; return; }       // dialogue is still closing: open on the next play frame
  if(id==='quests'&&arg?.animal){menu.tab.journal='animals';menu.sel.animals=arg.animal}
  if (id === 'quests' && arg === 'quests') menu.tab.journal = 'quests';
  menu.id = id;
  menu.arg = arg !== undefined ? arg : null;
  menu.pending = null;
  call('input', 'exitPointerLock');
  closeModal();
  ui.root.classList.add('menu-open');
  renderMenuFrame();
  emit('ui:open', { menu: id });
}

/** Close the open menu (or step back to the menu it was opened from). */
export function closeMenu() {
  if (!menu.id) return;
  const id = menu.id;
  if (menu.returnTo && (G.mode === 'menu' || menu.overlay)) {
    menu.id = menu.returnTo.id; menu.returnTo = menu.returnTo.parent; G.menu = menu.id;
    renderMenuFrame();
    if(id==='speciesMap')menu.body?.parentElement.querySelector('.journal-map-link')?.focus({preventScroll:true});
    emit('ui:close', { menu: id });
    return;
  }
  const overlay = menu.overlay;
  hideMenu();
  emit('ui:close', { menu: id });
  if (!overlay && G.mode === 'menu') {
    setMode('play');
    if (menu.hadLock) call('input', 'requestPointerLock');   // only where capture is known to work
  }
}
function hideMenu() {
  closeBusinessView();
  closeGuide();
  G.sys.fittingRoom?.leave(G.mode === 'menu');
  menu.id = null; menu.overlay = false; menu.returnTo = null; menu.body = null;
  clearMapView();
  ui.root.classList.remove('menu-open');
  ui.L.menu.innerHTML = '';
}

function purseHtml() {
  const inv = G.inv;
  return '<span class="chip" title="Glint">' + icon('glint', 'var(--gold)') + fmtInt(inv.glint) + '</span>' +
    '<span class="chip" title="Starseeds">' + icon('starseed', '#c9b8ff') + fmtInt(inv.starseeds) + '</span>';
}
function renderMenuFrame() {
  closeBusinessView();
  closeGuide();
  clearMapView();
  G.sys.fittingRoom?.leave(true);
  if (menu.id === 'character') {
    menu.body = menu.purse = null;
    openFittingRoom(ui.L.menu, closeMenu);
    return;
  }
  const id = menu.id, meta = MENU_META[id];
  if (id === 'storefront') {
    menu.body = menu.purse = null;
    businessChat(ui.L.menu, menu.arg);
    return;
  }
  let name = id === 'business' ? menu.arg.name : t('menu.' + id, meta[0]);
  if (id === 'caltrain' && menu.arg?.title) name = menu.arg.title;
  if (id === 'shop' && SHOPS[menu.arg]) name = SHOPS[menu.arg].name;
  if (id === 'map' && G.sys.space && !menu.arg?.fieldRegion) name = t('space.Earth','Earth');
  else if (id === 'map' && G.sys.real) name = (menu.arg?.fieldRegion?.taxon||menu.arg?.fieldRegion?.locationPreview) ?
    t('guide.real','Locations') : t('space.Earth','Earth');
  const purse = id === 'map' ?
    '<button type="button" class="journal-map-link" data-act="reportProblem">' + msg('map.reportIssue','Report problem') + '</button>' :
    id === 'quests' && G.sys.real?.map && globalThis.DecompressionStream ?
    '<button type="button" class="journal-map-link" data-act="speciesMap">' + menuIcon('Map') +
      msg('menu.speciesMap','Locations') + '</button>' : ['shop', 'forge', 'loom'].includes(id) ? '<div class="menu-purse"></div>' : '';
  ui.L.menu.innerHTML = menuFrame(id, '<span>' + esc(name) + '</span>', !!menu.returnTo, purse);
  menu.body = ui.L.menu.querySelector('.menu-body');
  menu.purse = ui.L.menu.querySelector('.menu-purse');
  renderMenuBody(true);
}
function renderMenuBody(fresh) {
  const scr = SCREENS[menu.id];
  menu.dirty = false;
  if (!scr || !menu.body) return;
  try {
    if (scr.custom) { if (fresh) scr.build(menu.body); else if (scr.refresh) scr.refresh(); }
    else {
      const keep = [];
      if (!fresh) menu.body.querySelectorAll('[data-scroll]').forEach((n) => keep.push([n.dataset.scroll, n.scrollTop]));
      menu.body.innerHTML = scr.render();
      for (let i = 0; i < keep.length; i++) {
        const n = menu.body.querySelector('[data-scroll="' + keep[i][0] + '"]');
        if (n) n.scrollTop = keep[i][1];
      }
    }
    if (fresh) { const cur = menu.body.querySelector('.row.on, .tile.on'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' }); }
  } catch (err) {
    console.error('[ui] menu "' + menu.id + '" failed to render', err);
    menu.body.innerHTML = '<div class="empty">' + msg('menu.failed','This page is still waking up. Close it and try again in a moment.') + '</div>';
  }
  if (menu.purse) menu.purse.innerHTML = menu.overlay ? '' : purseHtml();
}
function bindMenu() {
  const L = ui.L.menu;
  window.addEventListener('keydown', e => {
    if ((!modal.open && !menu.id) || document.querySelector('#craftui,#forgeui') || e.defaultPrevented) return;
    if (!modal.open && menu.id === 'pause') {
      const action = menuShortcut(e);
      if (action) {
        e.preventDefault(); e.stopImmediatePropagation();
        click(); ACT.launch(action); return;
      }
    }
    if (!modal.open && (menu.id === 'character'||menu.id==='riverStars'&&L.querySelector('.rs-art[data-flying]'))) return;
    const panel = modal.open ? ui.L.modal : L;
    if (!modal.open && menu.id === 'storefront' && /^[1-9]$/.test(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey) {
      const choice = panel.querySelector('.dlg-choice[data-i="' + (Number(e.key)-1) + '"]');
      if (choice) {
        e.preventDefault(); e.stopImmediatePropagation();
        if (!e.repeat) choice.click();
        return;
      }
    }
    if (e.key==='Enter' && !e.repeat && panel.contains(e.target) && e.target.matches('[data-act]:not(button):not(input)')) {
      e.preventDefault(); e.stopImmediatePropagation(); e.target.click(); return;
    }
    if (menu.id === 'business' && e.target?.matches?.('.dish-stage canvas') &&
        (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
    if(e.target?.matches?.('.journal-globe canvas'))return;
    navigate(panel,e);
  },true);
  L.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    const fn = ACT[b.dataset.act];
    if (!fn) return;
    click();
    fn(b.dataset.arg, b, e);
  });
  L.addEventListener('input', (e) => {
    const t = e.target;
    if (t && t.dataset && t.dataset.set) {
      const v = +t.value;
      setSetting(t.dataset.set, v);
      const lab = t.parentNode.querySelector('.set-val');
      if (lab) lab.textContent = number(v,{style:'percent'});
    }
  });
  L.addEventListener('pointerover', (e) => {
    const b = e.target.closest && e.target.closest('.btn,.tile,.row,.mtab');
    if (b && b !== menu._hover) { menu._hover = b; if (e.pointerType === 'mouse') emit('ui:hover', {}); }
  });
}
/** Standard handling of a { ok, reason } result from G.sys.quests. */
function result(res, okText) {
  menu.dirty = true;
  if (res && res.ok) { if (okText) toast(okText, 'reward'); return true; }
  errSound();
  toast(res && res.reason ? res.reason : 'That is not possible right now.', 'warn');
  return false;
}

// ---- shared pieces ----
const pips = (r) => '<span class="pips" style="--rc:' + rarityColor(r) + '">' + '<i></i>'.repeat(r) + '</span>';
const rarityTag = (r) => '<span class="rtag" style="--rc:' + rarityColor(r) + '">' + (RARITY[r] || RARITY[1]).name + '</span>';
function affordable(cost) {
  if (!cost || cost.maxed) return false;
  if ((G.inv.glint || 0) < (cost.glint || 0)) return false;
  return core.hasItems(cost.items || []);
}
function costHtml(cost) {
  if (!cost) return '';
  if (cost.maxed) return '<div class="cost"><span class="chip">Fully honed</span></div>';
  let h = '<div class="cost"><span class="chip' + (G.inv.glint >= cost.glint ? '' : ' short') + '">' + icon('glint', 'var(--gold)') + fmtInt(cost.glint) + '</span>';
  const items = cost.items || [];
  for (let i = 0; i < items.length; i++) {
    const info = core.refInfo(items[i][0]), have = core.itemCount(items[i][0]);
    h += '<span class="chip' + (have >= items[i][1] ? '' : ' short') + '" title="' + esc(info.name) + '">' + refIcon(items[i][0], info) + esc(info.name) + ' ' + have + '/' + items[i][1] + '</span>';
  }
  return h + '</div>';
}
function sellValue(kind, id) {
  if (kind === 'weapon') return WEAPONS[id] ? WEAPONS[id].rarity * WEAPONS[id].rarity * 60 : 0;
  if (kind === 'relic') return RELICS[id] ? RELICS[id].rarity * RELICS[id].rarity * 60 : 0;
  const it = ITEMS[id];
  if (!it || it.type === 'key') return 0;
  return it.sell !== undefined ? it.sell : Math.floor((it.price || 0) * 0.3);
}
function useText(use) {
  if (!use) return '';
  const who = use.target === 'party' ? 'the whole party' : 'one hero';
  const out = [];
  if (use.plant) out.push('Plants a tree in the ground in front of you.');
  if (use.heal) out.push('Restores ' + pct(use.heal.frac) + ' of max HP + ' + use.heal.flat + ' to ' + who + '.');
  if (use.revive) out.push('Revives a fallen hero with ' + pct(use.revive) + ' HP.');
  if (use.buff) out.push(use.buff.name + ': ' + statLine(use.buff.stats) + ' for ' + fmtTime(use.buff.dur) + '.');
  return out.join(' ');
}
function partyHeroes() { return G.party.members.slice(); }

// ---- pause ----
SCREENS.friends = { custom:true, build:login.showFriends };
SCREENS.business = { custom:true, build(host) { businessPage(host, menu.arg); } };
ACT.bizPage = index => {
  menu.arg.tab = Number(index);
  if (menu.id === 'business') renderMenuBody(true);
  else openMenu('business', menu.arg);
};
ACT.bizLink = key => {
  if (menu.id !== 'storefront' || key !== 'website') return;
  const url = menu.arg.links[key];
  if (url) window.open(url, '_blank', 'noopener,noreferrer');
};
ACT.bizEnter = () => {
  const enter = menu.arg.enter;
  resumeGame();
  enter?.();
};
SCREENS.art = { custom:true, build(host) { artCollection(host,artworks,G.sys.real?.map?(id,work)=>{
    if(G.sys.real?.map&&menu.id==='art')openMenu('map',{fieldRegion:{artPreview:{id,work}}});
  }:null); } };
SCREENS.passport = { custom:true, build:passport };
SCREENS.survey = { custom:true, build(host) { survey(host,G,menu.arg?.landmark); } };
const menuShowsNPCs = () => !!G.sys.talk?.available();
SCREENS.pause = { render: () => mainMenu(menuShowsNPCs(), !G.sys.space && G.sys.real?.activities ? MENU_META.bag[0] : null) };
SCREENS.bag = { custom:true, build(host){
  garage(host,equipmentButtons(),G.player.ride?.car?G.player.ride:null,
    G.sys.real?.map?(name,lat,lon)=>openMenu('map',{fieldRegion:{locationPreview:{loc:[lat,lon],name,point:true}}}):null);
  if(!G.sys.space)G.sys.real?.activities?.build(host, id=>{
    if(['pocketHoops','rainLantern','pocketMusic','pocketGarden','blockPlay','handcraft'].includes(id))menu.hadLock=false;
    resumeGame();
  });

  const flowers=core.BAG_FLOWERS.filter(id=>core.pickedCount(id)>0);
  if(flowers.length){
    const picks=document.createElement('p');
    picks.textContent=flowers.map(id=>plantLabel(ITEMS[id]?.name||id)+' × '+core.pickedCount(id)).join(' · ');
    host.append(picks);
  }
} };
SCREENS.npcs = { custom:true, build(host) {
  G.sys.talk?.roster(host, target => {
    menu.hadLock = false;
    resumeGame();
    G.sys.talk.meet(target);
  });
} };
SCREENS.controls = { render: controlsGuide };
ACT.launch = action => {
  if (action === 'pets') {
    if (G.sys.wildlife?.journal) {
      const back = G.mode === 'menu' && menu.id === 'pause' ? () => openMenu('pause') : null;
      menu.hadLock = false;
      resumeGame();
      G.sys.wildlife.journal.toggle(true, back);
    }
    else toast(t('menu.petsLoading','Pets are still loading.'), 'info');
  } else if (['chat','emoji','point'].includes(action)) {
    if (!G.sys.net) return toast(t('menu.chatLoading','Chat is still loading.'), 'info');
    // Keep the tap synchronous so the phone can focus the input.
    menu.hadLock = false;
    resumeGame();
    emit('net:action', action);
  } else openMenu(action);
};
ACT.close = () => closeMenu();
// An action that enters play should leave the entire panel stack.
function resumeGame() { menu.returnTo = null; closeMenu(); }
ACT.reportProblem = () => openMenu('survey');
ACT.dismiss = resumeGame;
ACT.together = () => { resumeGame(); emit('net:open', {}); };   // src/net/panel.js
ACT.myworld = () => { resumeGame(); if (G.sys.homemade?.inside) G.sys.homemade.leave(); };
// Optional destinations install their own panels after they load.
const extraPanels = new Map();
export function registerPanel(id, label, extension) {
  if (!extension.contextual) extraPanels.set(id, label);
  MENU_META[id] = [label, 'hero'];
  if (extension.portrait) customPortrait = extension.portrait;
  SCREENS[id] = { custom:true, build(host) {
    extension.build(host, () => { hud.dirty = true; resumeGame(); });
  } };
}
const fusions={ashpepper:'ember',frostmint:'rime',glowcap:'volt',purple_iris:'bloom',fen_lotus:'tide',skyiron_ore:'ward'};
SCREENS.countyBooking={custom:true,build(host){
  unlockTitle('pit_escape');
  cellBlock(host,menu.arg,()=>{
    resumeGame();
    toast(t('jail.escaped','You slipped through the escape hole.'),'info');
  },()=>openMenu('map'));
}};
SCREENS.caltrain={render:()=>menu.arg.render(esc)};
ACT.ctPick=key=>{
  if(menu.arg.pick(key))closeMenu();
  else renderMenuBody(false);
};
SCREENS.explore={ render() {
  const actions=[
    ['vehicle','Vehicle workshop','Grab, rotate and join parts. Choose a plan or build your own.'],
    ['reverse','Rewind motion','Reverse four seconds of movement on your own nearby machine or loose part.'],
    ['rise','Rise through a ceiling','Stand under a roof or raised floor within 14 metres. Land on the clear surface above.'],
    ['build','Build a platform','Place walls, ramps, floors and roofs. Climb a wall and jump in the air to glide.'],
    ...(G.sys.build ? [
      ['house','House','Return home or edit your house.'],
      ['land','Shape land','Edit the ground around you.'],
    ] : []),
    ['temple','Visit Dawnwell','Turn mirrors, push screens and split light through a crystal in four puzzle rooms.'],
    ['creator','A Challenge from the Creator','Travel to the galaxy gate. Bring a hammer and time your dodge or parry against Lucas.'],
  ];
  const row=(key,title,detail,off=false)=>'<button class="row" data-act="explore" data-arg="'+key+'" '+(off?'disabled':'')+'><span class="row-main"><b>'+esc(title)+'</b><small>'+esc(detail)+'</small></span></button>';
  let body=actions.map(a=>row(...a)).join('');
  const lock=loadoutLock();
  body+='<h4>Material fusion</h4><p>'+(lock?esc(lock)+' ':'')+'Spend one ingredient. Weapon coatings replace each other and last 60 seconds on the equipped weapon. A shield lasts 20 seconds or until it breaks.</p>';
  for (const [id,el] of Object.entries(fusions)) {
    const n=core.itemCount(id);
    body+=row(id,ITEMS[id].name+' ×'+n,el==='ward'?'Forge a one-hit ward':'Coat weapon with '+ELEMENTS[el].name,!n || (el!=='ward' && !!lock));
  }
  return '<div class="scroll explore-list">'+body+'</div>';
} };
ACT.explore=key=>{
  const el=fusions[key];
  if (el) {
    const lock=loadoutLock(); if (el!=='ward' && lock) return toast(lock,'warn');
    const id=G.player.heroId, weapon=G.party.heroes[id].weapon;
    if (!weapon && el!=='ward') { toast('Equip a weapon first.','warn'); return; }
    if (!core.removeItem(key)) return;
    if (el==='ward') {
      const ward=G.sys.combat.addShield({hp:1,element:'lumen',dur:20});
      if (ward) ward.oneHitUntil=G.time.now+20;
    } else G.partyFx.infuse[id]={element:el,t:60,weapon};
    emit('save:request',{}); renderMenuBody(false);
    toast(el==='ward'?'Ward ready · blocks one strike':ELEMENTS[el].name+' coating · 60 seconds','good'); return;
  }
  menu.returnTo=null; closeMenu();
  if (key==='vehicle') G.sys.invent?.openVehicles();
  if (key==='reverse') G.sys.invent?.rewind();
  if (key==='rise') G.sys.climb.rise();
  if (key==='build') G.sys.raise?.toggle(true);
  if (key==='house') G.sys.build?.openHouse();
  if (key==='land') G.sys.build?.openBuild();
  if (key==='temple') G.sys.travel?.pick('at:-240.5,130');
  if (key==='creator') G.sys.travel?.pick('at:-3400,1193');
};
ACT.goto = (arg) => openMenu(arg);
ACT.villages = () => { resumeGame(); setTimeout(() => G.sys.village && G.sys.village.open(), 60); };      // src/village/
ACT.save = () => {
  G.sys.real?.remember();
  menu.saveAsked = true; emit('save:request', {manual:true});
};
ACT.quit = () => confirmBox(t('settings.return','Return to the title?'), t('settings.saved','Your journey is saved before you leave.'), t('settings.quit','Quit to title'), () => emit('ui:quitToTitle', {}));
ACT.opening = () => { resumeGame(); call('opening', 'replay'); };   // your journey is saved and kept as it is

// ---- settings ----
import { cityStats } from './session.js';
const settingsRows = () => [
  ['master', 'Master volume', 'range', 0, 1], ['music', 'Music', 'range', 0, 1], ['sfx', 'Sound effects', 'range', 0, 1],
  ['voices', 'Character voices', 'bool'],
  ...(cityStats.available ? [
    ['shareVisits', 'Share visits to this site', 'bool'],
    ['shareCities', 'Share cities visited in game', 'bool'],
    ['shareErrors', 'Share crash and error reports', 'bool']
  ] : []),
  ['sens', 'Look sensitivity', 'range', 0.3, 2.5], ['invertY', 'Invert vertical look', 'bool'],
  ['distanceUnits', 'Distance', 'choice', ['auto', 'miles', 'kilometers']],
  ['quality', 'Graphics quality', 'choice', ['low', 'medium', 'high']],
  ['rainEffects', 'Rain effects', 'choice', ['auto', 'full', 'off']], ['fps', 'Frame rate limit', 'choice', ['auto', '30', '60', 'max']], ['shake', 'Camera shake', 'range', 0, 1.5],
  ['dmgNumbers', 'Damage numbers', 'bool'], ['touch', 'Touch controls', 'choice', ['auto', 'on', 'off']],
  ['touchSize', 'Touch button size', 'choice', ['small', 'medium', 'large']], ['touchSide', 'Action buttons on', 'choice', ['right', 'left']],
  ['autoTarget', 'Auto-target the nearest foe', 'bool'], ['showFps', 'Show FPS', 'bool'],
  ['parryWindow', 'Parry and dodge timing', 'choice', ['strict', 'steady', 'gentle']], ['flashes', 'Flashes', 'choice', ['full', 'reduced']],
  ['friendlyFire', 'Friendly fire', 'bool'],               // src/duel/: players who both have it on can hurt each other in a shared world
];
function setSetting(key, value) {
  if (key === 'shareVisits') return cityStats.visitConsent(value);
  if (key === 'shareCities') return cityStats.consent(value);
  if (key === 'shareErrors') return cityStats.errorConsent(value);
  G.settings[key] = value;
  emit('settings:changed', { key, value });
  core.saveSettings();
  if (key === 'touch') applyTouchMode();
  if (key === 'showFps') setShow(hud.fps, !!value);
}
import { localAvatar, chooseLocalAvatar } from './wardrobe/local.js';

function showLocalAvatar() {
  const form = menu.body?.querySelector('.set-avatar');
  if (!form) return;
  const { ready, busy, canReset, name, message, error } = localAvatar;
  form.setAttribute('aria-busy', String(busy));
  form.parentElement.querySelector('summary span').textContent = busy ? 'Loading avatar…' : error ? 'Check avatar' : name ? 'Custom avatar active' : 'Custom avatar';
  form.querySelector('.avatar-current').textContent = name || 'Original character';
  const status = form.querySelector('[role=status]');
  status.textContent = ready ? message : 'Waiting for your character…';
  status.classList.toggle('error', error);
  for (const field of form.elements) field.disabled = !ready || busy;
  form.querySelector('[data-avatar-reset]').disabled = !ready || busy || !canReset;
}
localAvatar.addEventListener('change', showLocalAvatar);

function avatarSettings(host) {
  const form = el('form', 'set-avatar',
    '<div class="avatar-heading"><strong>' + icon('hero') + ' ' + msg('settings.avatar','Custom avatar') + '</strong>' +
    '<span class="avatar-current" dir="auto"></span><button class="btn ghost" type="button" data-avatar-reset>' + msg('settings.reset','Reset') + '</button></div>' +
    '<p>' + msg('settings.avatarHint','Self-contained VRM 0.x or 1.0, up to 24 MB. Only you see it.') + '</p>' +
    '<div class="avatar-controls"><input type="file" accept=".vrm,model/gltf-binary,application/octet-stream" hidden>' +
    '<button type="button" class="btn gold" data-avatar-file>' + msg('settings.file','Choose file') + '</button>' +
    '<div class="avatar-link"><input type="url" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false" ' +
    'aria-label="' + msg('settings.avatarURL','VRM file URL') + '" placeholder="https://…/avatar.vrm" required><button class="btn" type="submit">' + msg('settings.url','Use URL') + '</button></div></div>' +
    '<p class="fine">' + msg('settings.links','Saved in this browser. Links must allow cross-origin access.') + '</p><p role="status" aria-live="polite"></p>');
  form.setAttribute('aria-label', t('settings.avatar','Custom avatar'));
  const file = form.querySelector('[type=file]'), url = form.querySelector('[type=url]');
  async function select(source) {
    if (form.isConnected && await chooseLocalAvatar(source)) url.value = '';
  }
  form.querySelector('[data-avatar-file]').onclick = () => file.click();
  form.querySelector('[data-avatar-reset]').onclick = () => select(null);
  file.onchange = () => {
    const source = file.files[0];
    file.value = '';
    if (source) select(source);
  };
  form.onsubmit = e => {
    e.preventDefault();
    select(url.value);
  };
  host.append(form);
  showLocalAvatar();
}

function settingRows() {
  const st = G.settings;
  let h = '';
  for (const s of settingsRows()) {
    if (G.sys.real && ['autoTarget', 'friendlyFire', 'parryWindow'].includes(s[0])) continue;
    const key = s[0], v = key === 'shareVisits' ? cityStats.sharingVisits() : key === 'shareCities' ? cityStats.sharing() : key === 'shareErrors' ? cityStats.sharingErrors() : key === 'distanceUnits' ? st[key] || 'auto' : st[key];
    if (key === 'shareVisits') h += '<p class="fine"><strong>' + msg('settings.analytics','Optional Google Analytics') + '</strong><br>' + msg('settings.privacy','Each option allows analytics session cookies. Visit sharing counts this page now and each time you open it. Google receives your IP address. Ads stay off. City reports include the city where you start or resume play and each city you enter, with no minimum stay. Each completed teleport starts a new visit.') + '</p>';
    h += '<div class="set-row"><label>' + msg('settings.' + key, s[1]) + '</label><div class="set-ctl">';
    if (s[2] === 'range') h += '<input type="range" data-set="' + key + '" min="' + s[3] + '" max="' + s[4] + '" step="0.05" value="' + v + '"><span class="set-val">' + number(v,{style:'percent'}) + '</span>';
    else if (s[2] === 'bool') h += '<button class="seg' + (v ? ' on' : '') + '" data-act="set" data-arg="' + key + '=1">' + msg('option.on','On') + '</button><button class="seg' + (v ? '' : ' on') + '" data-act="set" data-arg="' + key + '=0">' + msg('option.off','Off') + '</button>';
    else for (const o of s[3]) h += '<button class="seg' + (v === o ? ' on' : '') + '" data-act="set" data-arg="' + key + '=' + o + '">' + msg('option.' + key + '.' + o, t('option.' + o, cap(o))) +
      (key === 'fps' && o === 'auto' ? ' (' + number(autoFpsTarget()) + ')' : '') + '</button>';
    h += '</div></div>';
    if (key === 'shareErrors') h += '<div class="fine" role="status" id="reporting-status">' + cityStats.reportingStatus() + '</div>';
  }
  h += '<div class="set-row"><label>' + msg('settings.display','Display') + '</label><div class="set-ctl"><button class="seg" data-act="fullscreen">' + msg('settings.fullscreen','Toggle fullscreen') + '</button></div></div>';
  if (!G.sys.real && G.sys.opening) h += '<div class="set-row"><label>' + msg('settings.opening','Opening') + '</label><div class="set-ctl"><button class="seg" data-act="opening">' + msg('settings.replay','See the opening again') + '</button></div></div>';
  return h + '<p class="fine">' + msg('settings.local','Settings are kept on this device.') + '</p>';
}
// Preserve the file picker and any unfinished link while game events refresh
// the other settings. The title overlay has no live hero to dress.
function settingsLink(icon, label, screen) {
  const button = el('button', 'world-guide-link', menuIcon(icon) + label + menuIcon('Next'));
  button.dataset.act = 'goto';
  button.dataset.arg = screen;
  return button;
}
SCREENS.privateParty = {
  custom: true,
  build(host) {
    host.append(partySettings(G.sys.net, () => sharedView(G)));
  },
};
SCREENS.style = {
  custom: true,
  build(host) {
    host.innerHTML = stylePicker();
    host.querySelector('[aria-pressed="true"]')?.focus();
  },
};
ACT.chooseStyle = id => {
  chooseStyle(id);
  for (const item of menu.body.querySelectorAll('[data-act="chooseStyle"]')) {
    item.setAttribute('aria-pressed', String(item.dataset.arg === id));
  }
  redraw();
};
SCREENS.time = {
  custom: true,
  build(host) { host.append(timeSetting()); },
};
SCREENS.settings = {
  custom: true,
  build(host) {
    const list = el('div', 'settings scroll', '<div class="set-options">' + settingRows() + '</div>');
    host.append(list);
    if (!menu.overlay) {
      if (G.sys.net) {
        list.prepend(settingsLink('Friends', msg('menu.privateParty','Private party'), 'privateParty'),
          channelSettings(G.sys.net, !!G.sys.real));
      }
      const more = el('details', 'world-extra',
        '<summary>' + msg('settings.world','World') + '</summary><div class="pause-actions">' +
        (G.sys.real ? '' : '<button class="btn" data-act="goto" data-arg="explore">' + msg('settings.explore','Explore & build') + '</button>') +
        (G.sys.net ? '<button class="btn" data-act="together">' + msg('settings.group','Play together') + '</button>' : '') +
        (!G.sys.real && G.sys.village ? '<button class="btn" data-act="villages">' + msg('settings.villages','Villages') + '</button>' : '') +
        (G.sys.homemade?.inside ? '<button class="btn" data-act="myworld">' + msg('settings.island','Back to the island') + '</button>' : '') +
        '<button class="btn" data-act="goto" data-arg="passport">' + msg('menu.passport','Passport') + '</button>' +
        '<button class="btn" data-act="goto" data-arg="art">' + msg('menu.art','Art') + '</button>' +
        '<button class="btn" data-act="goto" data-arg="survey">' + msg('menu.survey','Survey') + '</button>' +
        '<button class="btn" data-act="quit">' + msg('settings.quit','Quit to title') + '</button></div>');
      if (!G.sys.real) {
        const panels = [...extraPanels].map(([id,label]) =>
          '<button class="btn" data-act="goto" data-arg="' + esc(id) + '">' + esc(label) + '</button>').join('');
        list.prepend(el('div', 'set-player pause-actions', panels + characterTitles()));
      }
      list.prepend(more);
    } else list.prepend(el('p', 'fine', msg('settings.character','Open Character to edit your appearance after you press Play.')));
    if (menu.overlay) list.prepend(settingsLink('Pad', msg('menu.controls','Controls'), 'controls'));
    const account = el('button', 'world-guide-link', menuIcon('Character') + msg('menu.journey','Account') + menuIcon('Next'));
    account.dataset.act = 'journey';
    const smart = el('div', '');
    smart.dataset.smartConvo = '';
    // My NPCs takes the Style tile on devices with local conversation support.
    if (menu.overlay || menuShowsNPCs()) list.insertAdjacentHTML('afterbegin', styleButton());
    list.prepend(smart, account);
    G.sys.talk?.settings();
    if (document.documentElement.dataset.offlineReady)
      list.append(el('p','fine',msg('settings.offline','Ready for offline play on this browser. New areas and multiplayer need a connection.')));
  },
  refresh() { menu.body.querySelector('.set-options').innerHTML = settingRows(); },
};
ACT.set = (arg) => {
  const i = arg.indexOf('='), key = arg.slice(0, i), raw = arg.slice(i + 1);
  const def = settingsRows().find((s) => s[0] === key);
  if (!def) return;
  setSetting(key, def[2] === 'bool' ? raw === '1' : raw);
  renderMenuBody(false);
};
ACT.fullscreen = () => {
  try {
    if (document.fullscreenElement) document.exitFullscreen();
    else { const p = document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => toast('Fullscreen is not available here.', 'warn')); }
  } catch (err) { toast('Fullscreen is not available here.', 'warn'); }
};

function characterTitles() {
  const options = titleOptions(), active = options.find(t => t.unlocked && t.id === G.world.title);
  const choices = [{ id: '', name: 'No title', description: 'Show your name alone.', unlocked: true }, ...options];
  const rows = choices.map(t => {
    const selected = t.id === (active?.id || '');
    return '<button type="button" data-act="wearTitle" data-arg="' + esc(t.id) + '" aria-pressed="' + selected + '"' + (t.unlocked ? '' : ' disabled') + '>' +
      '<b>' + esc(t.name) + '</b><span>' + (selected ? 'Equipped' : t.unlocked ? 'Equip' : 'Locked') + '</span><small>' + esc(t.description) + '</small></button>';
  }).join('');
  return '<details class="char-titles"><summary>Title · <strong>' + esc(active?.name || 'None') + '</strong></summary>' + rows + '</details>';
}
ACT.wearTitle = id => {
  if (!equipTitle(id)) return toast('This title is still locked.', 'warn');
  renderMenuBody(false);
  menu.body.querySelector('.char-titles summary')?.focus({ preventScroll: true });
};
ACT.journey = () => openMenu('journey');
SCREENS.journey = { render: () => '<div class="scroll">' + login.savePanel(esc, menu.overlay) + '</div>' };
ACT.deleteWorldAccount = (_, button) => {
  const { owner, player } = button.dataset;
  if (!owner || !player || login.account.state !== 'in' || owner !== login.account.who || player !== login.account.name) {
    renderMenuBody(false);
    return;
  }
  const consent = document.createElement('input');
  consent.type = 'checkbox';
  confirmBox(t('account.confirmName', 'Delete {name} from World?', { name: player }),
    t('account.loss', 'You will permanently lose your World profile, progress, inventory, pets, private creations and friends list. None of it can be restored.'),
    t('account.forever', 'Delete permanently'), async () => {
      if (!consent.checked || !button.isConnected || button.disabled) return;
      button.disabled = true;
      button.textContent = t('account.deleting', 'Deleting…');
      if (await login.deleteWorldAccount(owner, player)) return;
      button.disabled = false;
      button.textContent = t('account.delete', 'Delete World account');
      toast(t('account.unconfirmed', 'Deletion could not be confirmed. Check your connection and sign in again.'), 'warn');
    });
  const card = ui.L.modal.querySelector('.modal-card');
  card.classList.add('account-confirm');
  card.setAttribute('role', 'alertdialog');
  card.setAttribute('aria-modal', 'true');
  card.querySelector('h3').id = 'remove-title';
  card.querySelector('p').id = 'remove-loss';
  card.setAttribute('aria-labelledby', 'remove-title');
  card.setAttribute('aria-describedby', 'remove-loss remove-scope');
  const scope = el('p', 'fine', msg('account.scope', 'Your other Aglit services and Google or Apple login are unaffected. Shared builds, safety records and backups may remain.'));
  scope.id = 'remove-scope';
  const label = el('label', 'account-consent', msg('account.ack', 'I understand I cannot undo this.'));
  label.prepend(consent);
  card.querySelector('.modal-btns').before(scope, label);
  const remove = card.querySelector('[data-m=yes]');
  remove.disabled = true;
  consent.addEventListener('change', () => { remove.disabled = !consent.checked; });
  card.querySelector('[data-m=no]').focus({ preventScroll: true });
};
ACT.saveAccount = async (_, button) => {
  if (!await confirmEntry() || !button.isConnected) return;
  if (!menu.overlay) {
    G.sys.real?.remember();
    if (!core.saveToStorage()) { toast('Could not save in this browser. Free some space before signing in.', 'warn'); return; }
  }
  button.disabled = true;
  const result = await login.signIn(button.dataset.provider);
  button.disabled = false;
  if (result === 'in') { renderMenuBody(menu.id === 'friends'); return; }
  if (result !== 'leaving') toast('Sign-in unavailable. Your journey is saved in this browser.', 'warn');
};
// ---- inventory ----
const trapIds = new Set(Object.values(TRAPS).map(t => t.item));
// The separate shop and forge still read the underlying journey data.
function itemTab(it) { return it.type === 'key' ? 'key' : it.type === 'food' || it.type === 'xp' || it.use || trapIds.has(it.id) || it.id === HUSH.item ? 'food' : 'materials'; }
/** Entries of one satchel tab: { key, kind, id, inst, n, d (def), rarity }. */
function invEntries(tab) {
  const out = [];
  if (tab === 'weapons' || tab === 'relics') {
    const kind = tab === 'weapons' ? 'weapon' : 'relic', defs = kind === 'weapon' ? WEAPONS : RELICS, list = kind === 'weapon' ? G.inv.weapons : G.inv.relics;
    for (const inst of list) if (defs[inst.id]) out.push({ key: kind.charAt(0) + ':' + inst.uid, kind, id: inst.id, inst, n: 1, d: defs[inst.id], rarity: defs[inst.id].rarity });
    out.sort((a, b) => b.rarity - a.rarity || b.inst.level - a.inst.level || (a.d.name < b.d.name ? -1 : 1));
  } else {
    for (const id in G.inv.items) {
      const it = ITEMS[id];
      if (it && itemTab(it) === tab) out.push({ key: 'i:' + id, kind: 'item', id, inst: null, n: G.inv.items[id], d: it, rarity: it.rarity });
    }
    out.sort((a, b) => b.rarity - a.rarity || (a.d.name < b.d.name ? -1 : 1));
  }
  return out;
}
function equipmentButtons() {
  const bike = G.sys.mount?.stableInfo?.().find(item => item.id === 'bike');
  const wet=inWater(G);
  const ride = wet&&!bike?.riding?'':'<button class="bag-bike" data-act="bike">' + menuIcon('Bike') +
    msg('bag.bike','Bike') + '<span>' + (bike?.riding ? msg('bag.dismount','Dismount') : msg('bag.ride','Ride')) + '</span></button>';
  const car='<button class="bag-bike" data-act="car">'+menuIcon('Car')+
    msg('vehicle.car','Car')+'<span>'+(G.player.ride?.car?msg('bag.dismount','Dismount'):G.sys.mount?.carPending?.()?msg('drive.cancel','Cancel'):msg('drive.summon','Summon'))+'</span></button>';
  const sub = G.sys.real ? '<button class="bag-bike" data-act="submarine">' +
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#346e78" d="M2 20l10 5v5L2 36zM19 20V9h10v5h-5v6z"/><rect x="8" y="17" width="38" height="21" rx="11" fill="#f6bd48" stroke="#294855" stroke-width="2"/><circle cx="33" cy="27" r="7" fill="#31687c"/><circle cx="18" cy="27" r="3" fill="#31687c"/></svg>' +
    msg('dive.sub','Submarine') + '<span>' + (G.sys.real.underwater ? (G.sys.real.underwater.sub ? msg('dive.swim','Swim') : msg('dive.drive','Drive')) : msg('dive.sites','Dive sites')) + '</span></button>' : '';
  const flying=G.player.ride?.rocket;
  const spanish=locale.startsWith('es');
  const ship='<button type="button" class="bag-bike" data-act="rocket">'+
    '<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(38 24 24)" stroke="#253451" stroke-width="2" stroke-linejoin="round"><path fill="#ffae36" d="M19 35Q18 41 24 47Q30 41 29 35Z"/><path fill="#e65846" d="M17 21Q8 27 9 39L24 33L39 39Q40 27 31 21Z"/><path fill="#fffaf0" d="M24 2Q10 14 18 35H30Q38 14 24 2Z"/><path fill="#e65846" d="M17 13L24 2L31 13Z"/><circle cx="24" cy="22" r="5" fill="#6cd5ed"/></g></svg>'+
    (spanish?'Cohete':'Rocket ship')+'<span>'+(flying?(spanish?'En vuelo':'In flight'):(spanish?'Despegar':'Launch'))+'</span></button>';
  return ride+ship+sub+car;
}
export function petEquipment(close) {
  const bar=el('div','pet-equipment',equipmentButtons());
  bar.onclick=e=>{
    const b=e.target.closest('button[data-act]');
    if(!b||b.disabled)return;
    click();
    ACT[b.dataset.act](null,b,close);
  };
  return bar;
}


let ascent=null, launching = false, flightWarm=false, climbArmed = true, lastFlightHeight = Infinity;
let flightRetryAt=0,flightRetryDelay=0;
// Measured above local ground, so a mountaintop alone cannot trigger a switch.
function canSwitchToSpace(fromMap=false,threshold=120) {
  const p=G.player;
  if (G.sys.space || (!fromMap && (G.mode !== 'play' || G.uiHold)) || p.state !== 'glide' || p.grounded) return false;
  if(p.ride && !p.ride.space)return false;
  const {x,y,z}=p.pos;
  const floor=G.sys.real?.footHeight?.(x,z) ?? core.heightAt(x,z);
  return y-Math.max(0,floor)>=threshold && !inWater(G);
}
async function launchRocket(origin,destination) {
  if (launching || G.sys.space || inWater(G)) return;
  launching = true;
  if (origin) {
    origin.disabled = true;
    origin.setAttribute('aria-busy','true');
  }
  try {
    let timer,flight;
    try {
      flight=await Promise.race([
        import('./space/index.js'),
        new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Space module timed out')),15000);})
      ]);
    } finally { clearTimeout(timer); }
    if(typeof destination==='string')await flight.prepareDestination(destination);
    if (G.sys.space || inWater(G)) return;
    if (origin && (!origin.isConnected || menu.id !== 'map')) return;
    const direct=canSwitchToSpace(!!origin);
    if (!origin && !direct) return;
    let departure=null;
    if(!destination&&direct){
      const prepared=ascent?.ride===G.player.ride?ascent:null;
      if(prepared)ascent=null;
      departure=await prepared?.pending||await flight.departureModel();
    }
    if(departure&&!canSwitchToSpace()){departure.discard();climbArmed=true;return;}
    flight.launch(G,resumeGame,direct,destination,departure);
    flightRetryAt=flightRetryDelay=0;
    climbArmed=false;
    if (origin) resumeGame();
  } catch (error) {
    console.warn('[space]',error);
    if(origin||!flightRetryDelay)emit('world:loadError',t('space.failed','Download failed. Please try again.'));
    if(!origin){
      flightRetryDelay=Math.min(30000,flightRetryDelay*2||1500);
      flightRetryAt=performance.now()+flightRetryDelay;
    }
  } finally {
    // An interrupted load must not strand a held burn in local flight.
    if(!origin&&!G.sys.space)climbArmed=true;
    launching = false;
    if (origin) {
      origin.disabled = false;
      origin.removeAttribute('aria-busy');
    }
  }
}
function leaveEquipment(close){
  if(typeof close==='function')close();
  else resumeGame();
}
ACT.rocket=async (_,origin,close)=>{
  if(!origin?.isConnected||origin.disabled)return;
  const mount=G.sys.mount,world=G.sys.real,space=G.sys.space,player=G.player;
  const note=(en,es)=>toast(locale.startsWith('es')?es:en,'info');
  if(player.ride?.rocket){
    leaveEquipment(close);
    note('Steer to fly. Descend to land.','Dirige el vuelo. Desciende para aterrizar.');
    return;
  }
  if(!mount?.rideRocket)return note('Rocket loading. Try again shortly.','Cohete en carga. Vuelve a intentarlo.');
  const ready=()=>!inWater(G)&&!G.env.indoors&&!world?.arrivalPending&&
    (space?!space.airborne:player.grounded)&&!player.deck&&!player.seat&&!player.action&&!player.climb?.on;
  if(!ready())return note('Launch outside from dry ground.','Despega al aire libre desde tierra firme.');
  const prior=player.ride;
  origin.disabled=true;origin.setAttribute('aria-busy','true');
  let hull;
  try{
    const {readyRocket}=await import('./space/vehicle.js');
    if(!origin.isConnected)return;
    hull=await readyRocket(G.three);
    if(!origin.isConnected||G.sys.mount!==mount||G.sys.real!==world||G.sys.space!==space||
       G.player!==player||player.ride!==prior||!ready())return;
    leaveEquipment(close);
    mount.rideRocket(()=>{const built=hull;hull=null;return built});
    if(player.ride?.rocket)world?.activities?.clear();
  }catch(error){
    console.warn('[rocket]',error);
    if(origin.isConnected)toast(t('space.failed','Download failed. Please try again.'),'info');
  }finally{
    hull?.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of [].concat(o.material))m.dispose()}});
    origin.disabled=false;origin.removeAttribute('aria-busy');
  }
};
ACT.car=async (_,origin,close)=>{
  if(!origin||origin.disabled||!G.sys.mount)return;
  if(G.sys.mount.carPending?.()){G.sys.mount.cancelCar();leaveEquipment(close);return}
  if(G.player.ride?.car){leaveEquipment(close);G.sys.mount.dismount();return;}
  origin.disabled=true;
  try{
    const {playerCar}=await import('./berkeley/cars.js');
    if(!origin.isConnected)return;
    leaveEquipment(close);
    const choice=origin.dataset.model===undefined?equippedCar():[Number(origin.dataset.model),Number(origin.dataset.paint),Number(origin.dataset.view)];
    G.sys.mount.rideVehicle(()=>playerCar(...choice),'car');
    if(G.player.ride?.car)G.sys.real?.activities?.clear();
  }catch(error){
    console.warn('[vehicle]',error);
    toast(t('space.failed','Download failed. Please try again.'),'info');
  }finally{origin.disabled=false;}
};
ACT.submarine = (_,button,close) => {
  const sea=G.sys.real?.underwater;
  if(!sea){
    if(typeof close==='function')close();
    return openMenu('map',{underwater:true});
  }
  sea.sub=!sea.sub;
  if(sea.sub)sea.cat=false;
  leaveEquipment(close);
};
ACT.bike = (_,button,close) => {
  const mount = G.sys.mount;
  if (!mount) return toast(t('bag.loading','Bike is still loading.'), 'info');
  const bike = mount.stableInfo().find(item => item.id === 'bike');
  leaveEquipment(close);
  if (bike?.riding) mount.dismount();
  else if(mount.manage('bike', 'ride'))G.sys.real?.activities?.clear();
};
function doSell(e, all) {
  if (!e) return;
  const go = () => {
    const res = e.kind === 'item' ? call('quests', 'sell', e.id, all ? e.n : 1) : call('quests', 'sell', e.kind + ':' + e.id, 1, e.inst.uid);
    if (result(res) && res.glint) toast('Sold for ' + fmtInt(res.glint) + ' Glint.', 'reward', 'glint');
    if (menu.id) renderMenuBody(false);
  };
  if (e.kind !== 'item' && e.rarity >= 4) confirmBox('Sell ' + e.d.name + '?', 'A ' + RARITY[e.rarity].name + ' piece is hard to come by. This cannot be undone.', 'Sell it', go);
  else go();
}

// ---- quests ----
function questDetail(id) {
  const q = QUESTS[id];
  if (!q) return '<div class="empty">' + msg('story.none','No quest selected.') + '</div>';
  const st = core.questState(id), a = G.quests.active[id], giver = NPCS[q.giver];
  let h = '<div class="q-type">' + questType(q) + '</div><p class="flavour">' + msg('quest.' + id + '.desc', q.summary) + '</p>';
  if (st === 'available') h += '<div class="q-note">' + icon('lamp', 'var(--teal)') + msg('story.giver','Speak with {name} to begin.',{name:giver?.name || t('story.npc','the quest giver')}) + '</div>';
  else {
    h += '<div class="steps">';
    const cur = st === 'done' ? q.steps.length : a.step;
    for (let i = 0; i < q.steps.length && i <= cur; i++) {
      const s = q.steps[i], done = i < cur;
      h += '<div class="step' + (done ? ' done' : ' now') + '"><i></i><div><span>' + msg('quest.' + id + '.step.' + i, s.text) + '</span>';
      if (!done) for (let k = 0; k < s.objectives.length; k++) {
        const o = s.objectives[k], max = core.objectiveTarget(o), c = objProgress(a.prog ? a.prog[k] : 0, o);
        if (s.objectives.length > 1 || max > 1) h += '<small class="' + (c >= max ? 'ok' : '') + '">' + msg('quest.' + id + '.step.' + i + '.objective.' + k, objLabel(o)) + (max > 1 ? ' — ' + c + ' / ' + max : c >= max ? msg('story.check',' — done') : '') + '</small>';
      }
      h += '</div></div>';
    }
    if (cur < q.steps.length - 1) h += '<div class="step later"><i></i><div><span>' + msg('story.later','The road goes on…') + '</span></div></div>';
    h += '</div>';
  }
  const chips = rewardChips(q.rewards);
  if (chips) h += '<h4>' + msg('story.rewards','Rewards') + '</h4><div class="q-rw">' + chips + '</div>';
  if (st === 'done') h += '<div class="q-note">' + icon('check', 'var(--ok)') + msg('story.done','Completed.') + '</div>';
  return h;
}
let releaseGuide;
function closeGuide() {
  releaseGuide?.();
  releaseGuide = null;
}
const journalTabs = { quests: 'Quests', teleports: 'Teleports', animals: 'Animals', plants: 'Plants', foods: 'Foods', materials: 'Materials', art: 'Art', fossils: 'Fossils', nature: 'Nature', undiscovered: 'Undiscovered', credits: 'Credits & Licenses' };
ACT.browseSamples = () => {
  menu.sel.browseSamples = !menu.sel.browseSamples;
  renderMenuBody(true);
};
ACT.speciesMap = () => openMenu('speciesMap');
SCREENS.speciesMap = {custom:true, build(host) {
  closeGuide();
  host.textContent = t('nature.loading','Loading species…');
  import('./speciesMap.js').then(({speciesMap})=>{
    if(!host.isConnected || menu.id!=='speciesMap')return;
    releaseGuide=speciesMap(host,menu.sel.speciesMap??={},G.sys.real?.surveyPoint?.(),
      fieldRegion=>openMenu('map',{fieldRegion}));
  }).catch(()=>{
    if(host.isConnected)host.textContent=t('nature.error','Could not load species. Reopen the guide to retry.');
  });
}};
ACT.journalTab = tab => {
  if (!Object.hasOwn(journalTabs, tab)) return;
  menu.tab.journal = tab;
  renderMenuBody(true);
  menu.body.querySelector('[aria-pressed=true]')?.focus({ preventScroll:true });
};
function journalEntries(host,tab,entries,point) {
  if (entries.length) {
    const panel = host.querySelector('.journal-tabs');
    const visitArt = (destination,id,name) => {
      if (!G.sys.real?.map || menu.id !== 'quests' || !panel.isConnected) return;
      if (tab !== 'art' && tab !== 'fossils') return;
      const work = {...destination,name};
      openMenu('map',{fieldRegion:{artPreview:{id,work}}});
    };
    import('./animalJournal.js').then(({fieldGuide}) => {
      if (!panel.isConnected) return;
      releaseGuide = fieldGuide(host, tab, entries, menu.sel, fieldRegion => openMenu('map', {fieldRegion}), visitArt);
    }).catch(err => {
      if (!panel.isConnected) return;
      console.warn('Journal viewer unavailable',err);
      if (document.getElementById('dev-version')) window.dispatchEvent(new Event('world:missing-scenery'));
      const list = el('ul','field-list scroll');
      for (const entry of entries) {
        const row = el('li','',esc(entry.name));
        list.append(row);
        // A recorded exhibit carries its own story and safe arrival. Both remain
        // usable if the separate 3D viewer is temporarily unavailable.
        if (tab !== 'art' && tab !== 'fossils') continue;
        const detail = el('details');
        detail.append(el('summary','',esc(entry.name)));
        if (entry.note) detail.append(el('p','',esc(entry.note)));
        if (entry.destination && G.sys.real?.map) {
          const show = el('button','btn');
          artMapButton(show,entry.name,() => visitArt(entry.destination,entry.id,entry.name));
          detail.append(show);
        }
        row.replaceChildren(detail);
      }
      host.append(list);
    });
    return;
  }
  const list = el('ul','field-list scroll');
  const hint = tab === 'materials' ? msg('journal.noMaterials','Find a sample on open ground and choose Examine.') :
    tab === 'fossils' ? msg('journal.noFossils','Examine a fossil in Berkeley’s Wallace Atrium or the Smithsonian’s Deep Time hall.') :
    tab === 'foods' ? msg('journal.noFoods','Visit a restaurant, select a dish from Menu or Examples and choose Record.') :
    tab === 'plants' ? msg('journal.noPlants','Walk up to a plant and choose Examine.') :
    tab === 'art' ? msg('journal.noArt','Walk up to an artwork and choose Examine.') : msg('journal.noAnimals','Choose Examine near an animal, or catch a fish.');
  list.append(el('li','empty',hint));
  if(point){
    const browse=el('button','sighting-button',msg('sample.browse','Browse materials'));
    browse.dataset.act='browseSamples';
    list.append(browse);
  }
  host.append(list);
}
SCREENS.quests = { custom: true, build(host) {
  closeGuide();
  const tab = menu.tab.journal || 'quests';
  const scrollLeft = host.querySelector('.journal-tabs')?.scrollLeft ?? 0;
  host.innerHTML = '<nav class="journal-tabs" aria-label="' + msg('menu.quests','Journal') + '">' +
    Object.entries(journalTabs).map(([id, label]) =>
      '<button data-act="journalTab" data-arg="' + id + '" aria-pressed="' + (id === tab) + '">' +
      (id==='quests'?menuIcon('Quests'):'') + msg('journal.' + id, label) + '</button>').join('') + '</nav>';
  const tabs = host.querySelector('.journal-tabs');
  tabs.scrollLeft = scrollLeft;
  tabs.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  if (tab === 'credits') {
    host.append(journalCredits(artworks));
    return;
  }
  if (tab === 'teleports') {
    const rows = recentTeleports();
    if (!rows.length) {
      host.append(el('p','empty',msg('journal.noTeleports','Your last 100 destinations will appear here when you teleport.')));
      return;
    }
    const book = el('div','trip-book'), bar = el('div','trip-search');
    const search = el('input'), count = el('output'), list = el('div','trip-scroll');
    search.type = 'search';
    search.placeholder = t('journal.findTrip','Search places or coordinates');
    search.setAttribute('aria-label',search.placeholder);
    bar.append(search,count);
    book.append(bar,list);
    host.append(book);
    const day = new Intl.DateTimeFormat(locale,{dateStyle:'long'});
    const time = new Intl.DateTimeFormat(locale,{timeStyle:'short'});
    const today = day.format(Date.now());
    const fold = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase(locale);
    const cards = [], pins = [];
    for (const {name, at, a, b, island} of rows) {
      const label = name || (island ? t('journal.islandPin','Island pin') : t('journal.pin','Map pin'));
      const preview = !island && G.sys.real?.map;
      const row = el(preview ? 'button' : 'div','trip-stop');
      const main = el('span','trip-copy'), title = el('b'), stamp = el('time');
      const [place,...context] = label.split(' · ');
      title.textContent = place;
      main.append(title);
      if (context.length) {
        const area = el('small');
        area.textContent = context.join(' · ');
        main.append(area);
      }
      const coords = island ? 'X ' + Math.round(a) + ' · Z ' + Math.round(b) : a.toFixed(5) + ', ' + b.toFixed(5);
      stamp.dateTime = new Date(at).toISOString();
      stamp.textContent = time.format(at) + '  ·  ' + coords;
      main.append(stamp);
      if (!island) {
        const picture = el('canvas');
        picture.setAttribute('aria-hidden','true');
        picture.width = 216;
        picture.height = 120;
        const ctx = picture.getContext('2d');
        const shot = G.sys.real?.tripImage?.(a,b);
        if (ctx && shot) ctx.drawImage(shot,0,0);
        else if (ctx) pins.push({ctx,a,b});
        row.append(picture);
      }
      row.append(main);
      if (preview) {
        row.append(el('span','trip-arrow',icon('arrow')));
        row.onclick = () => openMenu('map',{fieldRegion:{locationPreview:{loc:[a,b],name:label,point:true}}});
      }
      cards.push({row,date:day.format(at),key:fold(label+' '+coords)});
    }
    function filterTrips() {
      const words = fold(search.value.trim()).split(/\s+/);
      const visible = cards.filter(card => words.every(word => card.key.includes(word)));
      count.textContent = number(visible.length) + ' / ' + number(rows.length);
      list.replaceChildren();
      let previous;
      for (const {row,date} of visible) {
        if (date !== previous) {
          const heading = el('h3');
          heading.textContent = date === today ? t('journal.tripToday','Today') : date;
          list.append(heading);
          previous = date;
        }
        list.append(row);
      }
      if (!visible.length) list.append(el('p','empty',msg('journal.noTripMatch','No matching destinations.')));
      list.scrollTop = 0;
    }
    search.oninput = filterTrips;
    filterTrips();
    if (pins.length) {
      // One shared Natural Earth thumbnail for older visits. No new scenery or map tile requests.
      const controller = new AbortController();
      releaseGuide = () => controller.abort();
      const base = el('canvas');
      base.width = 216;
      base.height = 120;
      const map = base.getContext('2d');
      if (!map) return;
      function paint(shape) {
        map.fillStyle = '#a8d1d9';
        map.fillRect(0,0,216,120);
        if (shape) {
          map.save();
          map.translate(108,60);
          map.scale(.55,.55);
          map.fillStyle = '#fff2cf';
          map.fill(shape,'evenodd');
          map.restore();
        }
        for (const {ctx,a,b} of pins) {
          ctx.drawImage(base,0,0);
          ctx.beginPath();
          ctx.arc(108+b*.55,60-a*.55,6,0,Math.PI*2);
          ctx.fillStyle = '#b73626';
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }
      paint();
      import('./journalGlobe.js').then(m => m.land(controller.signal)).then(shape => {
        if (book.isConnected) paint(shape);
      }).catch(() => {}); // Names and pins still work offline.
    }
    return;
  }
  if (tab === 'nature' || tab === 'undiscovered') {
    const panel=host.querySelector('.journal-tabs');
    const source=tab==='nature'?import('./nativeGuide.js'):import('./discoveryGuide.js');
    source.then(({nativeGuide,discoveryGuide})=>{
      if (!panel.isConnected) return;
      releaseGuide=(discoveryGuide||nativeGuide)(host,menu.sel[tab]??={},G.sys.real?.surveyPoint?.(),
        G.sys.real ? fieldRegion => openMenu('map',{fieldRegion}) : undefined);
    }).catch(err=>{
      if (!panel.isConnected) return;
      console.warn('Regional guide unavailable',err);
      host.append(el('p','',msg('nature.error','Could not load species. Reopen the guide to retry.')));
    });
    return;
  }
  if (tab === 'fossils') {
    const panel=host.querySelector('.journal-tabs');
    import('./berkeley/specimens.js').then(({recordedSpecimens}) => {
      if (panel.isConnected) journalEntries(host,tab,recordedSpecimens());
    }).catch(error => {
      if (!panel.isConnected) return;
      console.warn('Specimen records unavailable',error);
      host.append(el('p','',msg('guide.unavailable','Model unavailable')));
    });
    return;
  }
  if (tab !== 'quests') {
    const point = tab === 'materials' && G.sys.real?.surveyPoint?.();
    const entries = point && menu.sel.browseSamples ? sampleCatalog(point) : fieldEntries(tab);
    journalEntries(host,tab,entries,point);
    return;
  }
  let cm = '';
  const cl = G.commissions.list || [];
  for (const c of cl) {
    const def = COMMISSIONS.pool.find((p) => p.id === c.id);
    if (!def) continue;
    const max = core.objectiveTarget(def.objective), cur = c.done ? max : Math.min(c.prog | 0, max);
    cm += '<div class="row flat"><span class="row-ic">' + icon(c.claimed ? 'check' : 'board', c.claimed ? 'var(--ok)' : 'var(--gold)') + '</span><span class="row-main"><b>' + msg('commission.' + c.id + '.name',def.name) + '</b><small>' + msg('commission.' + c.id + '.text',def.text) + ' ' + number(cur) + ' / ' + number(max) + '</small></span></div>';
  }
  buildQuestList(host, resumeGame, questDetail, cm);
} };

// ---- map (custom screen: keeps pan / zoom between refreshes) ----
const mapView = { release:null, landings:new Map(), el:null, marks:null, side:null, chooseBoss:null };
function clearMapView() {
  mapView.release?.();
  mapView.release = mapView.el = mapView.marks = mapView.side = mapView.chooseBoss = null;
}
const mapPct = (v) => (((v + C.WORLD_HALF) / C.WORLD_SIZE) * 100).toFixed(2);
function mk(x, z, cls, inner, arg, titleText) {
  // Keep the information card, and offer a landing just outside the marker.
  if (/^(camp:|sh:|npc:|obj$)/.test(arg)) {
    mapView.landings.set(arg, 'at:' + x + ',' + (z + (arg.startsWith('camp:') ? 12 : 2)));
  }
  return '<button class="mk ' + cls + (menu.sel.mark === arg ? ' sel' : '') + '" style="left:' + mapPct(x) + '%;top:' + mapPct(z) + '%"' + (arg ? ' data-act="mark" data-arg="' + esc(arg) + '"' : ' tabindex="-1"') +
    ' title="' + esc(titleText || '') + '"><span>' + inner + '</span></button>';
}
function waypointMarkers() {
  return WAYPOINTS.map(wp => {
    const lit = G.world.waypoints[wp.id];
    return mk(wp.x, wp.z, 'mk-lamp go' + (lit ? ' lit' : ''), icon('lamp', lit ? '#ffc83a' : '#4edbd0'), 'wp:' + wp.id, wp.name);
  }).join('');
}
function mapMarkersHtml() {
  mapView.landings.clear();
  const w = G.world, p = G.player;
  let h = '';
  for (const a of AREAS) h += '<div class="mk-area" style="left:' + mapPct(a.x) + '%;top:' + mapPct(a.z) + '%"><span>' + esc(a.name) + '</span></div>';
  for (const c of CAMPS) {
    if (!w.campsEver[c.id] && core.dist2(p.pos.x, p.pos.z, c.x, c.z) > 160) continue;      // unknown until seen or cleared
    h += mk(c.x, c.z, 'mk-camp' + (w.camps[c.id] ? ' done' : ''), icon('camp', w.camps[c.id] ? '#b9b4c8' : '#e8432e'), 'camp:' + c.id, c.name);
  }
  for (const s of SHRINES) h += mk(s.x, s.z, 'mk-shrine' + (w.shrines[s.id] ? ' done' : ''), icon('shrine', w.shrines[s.id] ? '#b9b4c8' : '#c08cff'), 'sh:' + s.id, s.name);
  for (const id in BOSSES) {
    const b = BOSSES[id];
    if (!b.arena) continue;
    h += mk(b.arena.x, b.arena.z, 'mk-boss', icon('boss', '#e8432e'), 'boss:' + id, b.name);
  }
  h += waypointMarkers();
  for (const n of G.npcs) {
    if (n.id !== MAP_NPC_ID || n.visible === false) continue;
    const def = n.def || NPCS[n.id] || {};
    const m = MARK_ICON[n.marker];
    h += mk(n.x, n.z, 'mk-npc' + (m ? ' has' : ''), m ? icon(m[0], m[1]) : '<i></i>', 'npc:' + n.id, def.name || '');
  }
  const bc = hud.beacon;
  if (bc.has && bc.onMap) h += mk(bc.x, bc.z, 'mk-obj', icon('lumen', '#ffe95e'), 'obj', 'Tracked objective');
  if (G.sys.home && G.sys.home.mapMark) { const q = G.sys.home.mapMark(); if (q) h += mk(q.x, q.z, 'mk-home go', q.icon, 'home', q.name + ' · click to go there'); }
  if (G.sys.worldboss) h += G.sys.worldboss.mapHtml(mk, icon);   // world foes (src/worldboss)
  if (G.sys.village) h += G.sys.village.mapHtml(mk);              // player villages (src/village)
  if (G.sys.temples) h += G.sys.temples.mapHtml(mk, icon);       // temple doors (src/temples)
  if (G.sys.net) h += G.sys.net.mapHtml(mapPct);                 // friends and their pointers
  h += '<div class="mk-hero" style="left:' + mapPct(p.pos.x) + '%;top:' + mapPct(p.pos.z) + '%"><span style="transform:rotate(' + (Math.PI - p.yaw).toFixed(2) + 'rad)">' +
    '<svg viewBox="0 0 24 24"><path d="M12 2l7.5 19-7.5-5-7.5 5z" fill="#fff8ea" stroke="#2a2440" stroke-width="2" stroke-linejoin="round"/></svg></span></div>';
  return h;
}
function mapSideHtml() {
  const w = G.world, sel = menu.sel.mark || '';
  const count = (o) => { let n = 0; for (const k in o) n++; return n; };
  const i = sel.indexOf(':'), kind = i > 0 ? sel.slice(0, i) : sel, id = i > 0 ? sel.slice(i + 1) : '';
  let card = '<div class="empty">Select a map marker to travel. Drag to pan, scroll or pinch to zoom.</div>';
  if (kind === 'wp' && WAYPOINT_MAP[id]) {
    const wp = WAYPOINT_MAP[id], lit = !!w.waypoints[id];
    card = '<div class="q-type">Waydwamp · ' + esc(BIOMES[wp.biome] ? BIOMES[wp.biome].name : '') + '</div><div class="q-name">' + esc(wp.name) + '</div>' +
      (lit ? '<p>Lit. Rest here to restore your party.</p>' : '<p>Travel here and light the dwamp to earn Starseeds.</p>') +
      '<div class="det-btns"><button class="btn gold" data-act="travel" data-arg="' + esc(id) + '">' + icon('lamp', '#fff8ea') + 'Travel</button></div>';
  } else if (kind === 'sh' && SHRINE_MAP[id]) {
    const s = SHRINE_MAP[id];
    card = '<div class="q-type">Resonance Shrine</div><div class="q-name">' + esc(s.name) + '</div><p>' + (w.shrines[id] ? 'Solved. It hums contentedly.' : esc(s.hint)) + '</p>';
  } else if (kind === 'camp' && CAMP_MAP[id]) {
    const c = CAMP_MAP[id];
    card = '<div class="q-type">Enemy camp · ' + dangerWord(c.level) + '</div><div class="q-name">' + esc(c.name) + '</div><p>' + (w.camps[id] ? 'Cleared for now. They will be back.' : 'Occupied. ' + dangerFor(c.level).word + '.') + '</p>';
  } else if (kind === 'boss' && BOSSES[id]) {
    const b = BOSSES[id], rec = w.bosses[id];
    card = '<div class="q-type">Great foe · ' + dangerWord(b.level) + '</div><div class="q-name">' + esc(b.name) + '</div><p class="flavour">' + esc(b.title) + '. ' + esc(b.desc) + '</p><p>' + dangerFor(b.level).word + '.</p>' + (rec && rec.kills ? '<p>Defeated ' + rec.kills + (rec.kills === 1 ? ' time.' : ' times.') + '</p>' : '');
  } else if (kind === 'npc' && NPCS[id]) {
    card = '<div class="q-type">' + esc(NPCS[id].title || 'Islander') + '</div><div class="q-name">' + esc(NPCS[id].name) + '</div>';
  } else if (kind === 'home') {
    const no = whyNot(), here = atHome();
    card = '<div class="q-type">Your house</div><div class="q-name">Lamplea</div><p>' + (no ? esc(no) : here ? 'You are here. You can go back to where you came from.' : 'Yours to build on and come back to. You can return to this exact spot afterwards.') + '</p>' +
      '<div class="det-btns"><button class="btn gold" data-act="gohome"' + (no ? ' disabled' : '') + '>' + HOME_ICON + (here ? 'Go back' : 'Go home') + '</button></div>';
  } else if (kind === 'wb' && G.sys.worldboss) {
    card = G.sys.worldboss.mapCard(id) || card;
  } else if (kind === 'tp' && G.sys.temples) {
    card = G.sys.temples.mapCard(id) || card;
  } else if (kind === 'obj') {
    const q = QUESTS[G.quests.tracked], st = G.quests.tracked ? core.questStep(G.quests.tracked) : null;
    card = '<div class="q-type">Tracked objective</div><div class="q-name">' + esc(q ? q.name : '') + '</div><p>' + esc(st ? st.text : '') + '</p>';
  }
  const landing = mapView.landings.get(sel);
  if (landing) card += '<button class="btn gold" data-act="mark" data-arg="' + esc(landing) + '">Travel here</button>';
  const lg = (ic, col, label, n) => '<div>' + icon(ic, col) + '<span>' + label + '</span>' + (n !== undefined ? '<b>' + n + '</b>' : '') + '</div>';
  return '<div class="card map-card">' + card + '</div><h4>Legend</h4><div class="legend">' +
    lg('lamp', '#4edbd0', 'Available for travel') + lg('lamp', '#ffc83a', 'Waydwamps lit', count(w.waypoints) + ' / ' + WAYPOINTS.length) + lg('shrine', '#c08cff', 'Shrines solved', count(w.shrines) + ' / ' + SHRINES.length) +
    lg('camp', '#e8432e', 'Enemy camps cleared', count(w.campsEver) + ' / ' + CAMPS.length) + lg('chest', '#ffcf5a', 'Chests opened', count(w.chests) + ' / ' + CHESTS.length) +
    lg('shard', '#7f8fff', 'Hollow Shards found', (w.shardsTotal || 0) + ' / ' + SHARDS.length) + lg('boss', '#e8432e', 'Great foes') + lg('lumen', '#ffe95e', 'Tracked objective') + '</div>';
}
// The immutable loopback preview hands off one position to exactly one build.
// Consume first so an invalid record or an interrupted boot cannot replay later.
function takeWorldResume() {
  if (!['localhost','127.0.0.1','[::1]'].includes(location.hostname)) return null;
  try {
    const key = 'world-hot-resume-v1', raw = sessionStorage.getItem(key);
    if (!raw) return null;
    sessionStorage.removeItem(key);
    const id = new URL(import.meta.url).pathname.match(/^[/]v[/]([a-f0-9]{10})[/]/)?.[1];
    if (!id || !document.getElementById('dev-version') ||
        performance.getEntriesByType('navigation')[0]?.type !== 'reload') return null;
    const h = JSON.parse(raw), now = Date.now();
    if (h.id !== id || ![h.stamp,h.lat,h.lon,h.altitude,h.yaw,h.pitch,h.dist].every(Number.isFinite) ||
        h.stamp > now || now-h.stamp > 60000 || Math.abs(h.lat)>85 || Math.abs(h.lon)>180 ||
        Math.abs(h.yaw)>Math.PI*2 || h.pitch<C.CAM_PITCH_MIN || h.pitch>C.CAM_PITCH_MAX ||
        h.dist<C.CAM_DIST_MIN || h.dist>C.CAM_DIST_MAX || typeof h.fly !== 'boolean' ||
        h.altitude<0 || h.altitude>20000 || (!h.fly && h.altitude>0.6) ||
        (h.mounted !== undefined && typeof h.mounted !== 'boolean')) return null;
    return h;
  } catch { return null; }
}
let worldResume = login.dreamSelected || worldLink(location.href) ? null : takeWorldResume();
async function resumePreview() {
  if (!worldResume || !canRecover()) return;
  const hot = worldResume;
  worldResume = null;
  title.saving = true;
  try {
    if (login.account.state === 'checking') await login.check();
    if (login.account.registration || login.account.waiting || login.account.closed || G.mode !== 'title' || menu.overlay) return;
    const button = title.btns.querySelector('[data-act="local"],[data-act="enter"]');
    await fullWorld(button, [hot.lat,hot.lon], { hot }, () => !login.account.waiting);
  } finally {
    title.saving = false;
    if (G.mode === 'title') refreshTitle();
  }
}
function openingSpot() {
  return worldLink(location.href)?.loc ?? null;
}
async function prepareDistrict(start) {
  const [district] = await Promise.all([import('./berkeley/real.js'), G.sys.sceneryReady]);
  // Imports can overlap boot, but an early Play tap should not build two scenes at once.
  if (compactGraphics) await G.sys.playReady;
  return G.mode === 'title' ? district.prepareLogin(start) : district.prepare(start);
}
export function prepareOpeningWorld() {
  return prepareDistrict(worldResume ? [worldResume.lat,worldResume.lon] : openingSpot());
}
export function canRecover() {
  return confirmed() && !title.saving && !G.sys.enteringWorld && G.mode === 'title' && !menu.overlay;
}
export async function recoverWorld(commit) {
  if (!canRecover()) return;
  title.saving = true;
  try {
    await fullWorld(title.btns.querySelector('[data-act="local"],[data-act="enter"]'), null, { home: true }, commit);
  } finally { title.saving = false; }
}
async function fullWorld(button, start, destination, recover = false, link = null) {
  if (!button || button.disabled) return;
  const label = button.textContent, fromTitle = G.mode === 'title';
  let fade;
  button.disabled = true; button.textContent = 'Loading…';
  try {
    if (fromTitle && login.dreamSelected) {
      G.sys.enteringWorld = true;
      await G.sys.playReady;
      if (!await G.sys.prepareDream()) throw Error('Dwamptopia could not load');
      if (G.mode === 'title' && !menu.overlay) emit('ui:continue');
      return;
    }
    let real;
    if (fromTitle) {
      G.sys.enteringWorld = true;
      // Keep the live campus visible while Play finishes loading.
      let timeout;
      try {
        [real] = await Promise.race([
          Promise.all([prepareDistrict(start), G.sys.playReady]),
          new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('World entry timed out')),45000)})
        ]);
      } finally { clearTimeout(timeout); }
      // A hidden Solo guest has no animation clock to finish a title fade.
      const hiddenGuest = document.hidden && window.credentialless && globalThis.worldPreview?.guestQA;
      if (!hiddenGuest && G.sys.loginView === real.loginView && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const layer = ui.L.title;
        layer.inert = true;
        fade = layer.animate([{opacity:1},{opacity:0}], {duration:225,easing:'ease-out',fill:'forwards'});
        await fade.finished.catch(()=>{});
      }
    }
    if (!fromTitle) [real] = await Promise.all([prepareDistrict(start), G.sys.playReady]);
    // Closing this map (including opening another one) cancels the trip.
    if (fromTitle ? G.mode !== 'title' : !button.isConnected || G.mode !== 'menu' || menu.id !== 'map') return;
    if (!fromTitle) resumeGame();
    if (recover && (menu.overlay || !recover())) return;
    // Read before entering the district writes its Earth return point.
    // A deliberate URL or map visit always takes precedence over resuming.
    const fix=fromTitle&&!link&&destination?.home&&real.savedFlight?.();
    let space;
    if(link?.kind==='space')space=await import('./space/index.js');
    else if(fix?.version===1){
      try{
        const module=await import('./space/index.js');
        link=await module.resumeLink(fix);
        if(link)space=module;
      }catch(error){console.warn('[space] resume unavailable',error);}
    }
    if (space && G.mode !== 'title') return;
    emit('ui:fullWorld', { real, destination, recover:!!recover, link });
    if (space && G.sys.real === real && G.mode === 'play' && !G.sys.space)
      space.launch(G,resumeGame,true,link);
  } catch (err) {
    console.error('[Full World]', err);
    if (fromTitle) ui.L.title.querySelector('.tp-msg').textContent = 'The World could not load. Please try again.';
    else toast('Full World could not load. Please try again.', 'warn');
  } finally {
    if (fromTitle) { fade?.cancel(); ui.L.title.inert = false; G.sys.enteringWorld = false; }
    button.disabled = false; button.textContent = label;
    // Coordinate links have no area:departed event. Attach in the same turn
    // as successful Play, after the title transition and its guard are over.
    if (fromTitle && G.mode === 'play' && !G.sys.space && G.sys.real?.arrivalFromTitle) {
      try { beginPendingChart(G.sys.real); }
      catch (err) { endArrival(); console.warn('[arrival] Chart unavailable', err); }
    }
  }
}
SCREENS.map = {
  custom: true,
  build(body) {
    function earth(){
      loadSphere().then(module => module?.warmRelief('Earth'));
      mapView.release = G.sys.real.map(body, resumeGame, menu.arg?.fieldRegion, menu.arg?.underwater);
      return;
    }
    if((G.sys.real||G.sys.space)&&!menu.arg?.fieldRegion&&!menu.arg?.underwater&&!inWater(G)){
      const select=document.createElement('select');
      select.className='world-map-view';
      select.setAttribute('aria-label',t('space.layer','Map view'));
      const indoor=!G.sys.space&&G.sys.real?.indoorMap;
      if(indoor)select.add(new Option(indoorTitle(indoor),'indoor'));
      if(G.sys.real)select.add(new Option(t('space.Earth','Earth'),'earth'));
      for(const id of ['Moon','Sun','Mars','Mercury','Venus','Jupiter','Saturn','Uranus','Neptune'])
        select.add(new Option(t('space.'+id,id),id));
      select.add(new Option(t('space.solar','Solar System'),'0'));
      select.add(new Option(t('space.milky','Milky Way'),'1'));
      select.add(new Option(t('space.universe','Observable Universe'),'2'));
      if(G.sys.space)select.add(new Option(t('space.view','Sky in view'),'3'));
      const earthBack=document.createElement('button');
      earthBack.type='button';earthBack.className='menu-x plan-back';
      earthBack.title=t('plan.back','Back to world map');
      earthBack.setAttribute('aria-label',earthBack.title);
      earthBack.innerHTML=menuIcon('Back');
      earthBack.onclick=()=>{select.value='earth';show('earth');select.focus()};
      const heading=ui.L.menu.querySelector('.menu-title');
      const siteTitle=heading.querySelector('span');
      const menuBack=heading.parentElement.querySelector('.world-back');
      if(indoor)siteTitle.textContent=indoorTitle(indoor);
      let revision=0;
      function show(layer){
        const request=++revision;
        // A plan has a static title. Detach the picker entirely so neither
        // its arrow nor its keyboard shortcuts are available inside.
        if(layer==='indoor'){
          menuBack?.remove();
          heading.replaceChildren(earthBack,siteTitle);
        }else if(select.parentNode!==heading){
          if(menuBack)heading.before(menuBack);
          heading.replaceChildren(select);
        }
        clearMapView();body.replaceChildren();
        if(layer==='earth')return earth();
        if(layer==='indoor'){
          // Keep the plan renderer with the HUD even after a live version rolls off.
          mapView.release=indoorMap(body,indoor,G.cam.yaw,hud.indoorPick,resumeGame,title=>{if(request===revision)siteTitle.textContent=title});
          return;
        }
        if(G.sys.space){
          mapView.release=G.sys.space.map(body,select,layer);
          return;
        }
        body.textContent=t('space.waitSky','Waiting for the star catalog');
        import('./space/index.js').then(async ({previewChart,prepareDestination})=>{
          if(layer==='0')await prepareDestination();
          if(!select.isConnected||revision!==request)return;
          body.replaceChildren();mapView.release=previewChart(body,select,launchRocket);
        }).catch(error=>{
          if(select.isConnected&&revision===request)body.textContent=t('space.failed','Download failed. Please try again.');
          console.warn('[space] chart',error);
        });
      }
      select.onchange=()=>show(select.value);
      if(!indoor&&!G.sys.space)select.value='earth';
      show(indoor?'indoor':G.sys.space&&(!G.sys.space.earthMap||!G.sys.real)?undefined:'earth');
      return;
    }
    if(G.sys.real)return earth();
    body.innerHTML = '<div class="map"><div class="map-view"><div class="map-marks"></div></div><div class="map-side scroll" data-scroll="map"><div class="boss-travel">' +
      '<label for="boss-area">Boss travel</label><select id="boss-area"><option value="">Choose a boss area</option></select>' +
      '<button type="button" class="btn gold" disabled>Teleport to area</button></div><div class="map-info"></div></div></div>';
    const v = mapView;
    v.el = body.querySelector('.map-view'); v.marks = body.querySelector('.map-marks'); v.side = body.querySelector('.map-info');
    v.chooseBoss = G.sys.bossTravel?.(body.querySelector('.boss-travel'), resumeGame);
    v.chooseBoss?.(menu.sel.mark);
    this.refresh();
    mapView.release = G.sys.earth.mount(body, resumeGame);
  },
  refresh() {
    const v = mapView;
    if (!v.el) return;
    v.marks.innerHTML = mapMarkersHtml();
    v.side.innerHTML = mapSideHtml();
  },
};
ACT.mark = (arg) => { const go = G.sys.travel ? G.sys.travel.pick(arg) : null; if (go === 'go') { resumeGame(); return; } if (go === 'no') return; menu.sel.mark = arg; SCREENS.map.refresh(); mapView.chooseBoss?.(arg); };
ACT.gohome = () => { if (goHome()) resumeGame(); };
ACT.travel = (arg) => {
  const res = call('quests', 'teleport', arg);
  if (res && res.ok) { resumeGame(); toast('Stepped through to the ' + (WAYPOINT_MAP[arg] ? WAYPOINT_MAP[arg].name : 'Waydwamp') + '.', 'info'); }
  else result(res);
};

// ---- shop ----
function shopStockList(shopId) {
  const got = call('quests', 'shopStock', shopId);
  if (got && got.length !== undefined) return got;
  const shop = SHOPS[shopId], out = [];           // quests.js not ready: show the shelf from data
  if (!shop) return out;
  const rec = (G.world.shop && G.world.shop[shopId]) || {};
  for (let i = 0; i < shop.stock.length; i++) out.push({ index: i, item: shop.stock[i].item, price: shop.stock[i].price, left: rec[i] !== undefined ? rec[i] : shop.stock[i].stock, info: core.refInfo(shop.stock[i].item) });
  return out;
}
/** Everything that may be sold: [{ key, kind, id, inst, n, d, rarity, val }]. */
function sellables() {
  const out = [];
  for (const tab of ['materials', 'food', 'weapons', 'relics']) {
    for (const e of invEntries(tab)) {
      if (e.inst && core.equippedBy(e.inst.uid)) continue;
      e.val = sellValue(e.kind, e.id);
      if (e.val > 0) out.push(e);
    }
  }
  return out;
}
function refDetail(ref, info) {
  info = info || core.refInfo(ref);
  let extra = '';
  if (info.kind === 'weapon') { const d = WEAPONS[info.id]; extra = '<div class="det-st">' + cap(d.type) + ' · ATK ' + d.atk + (d.sub ? ' · ' + statLine(d.sub) : '') + '</div>' + (d.passive ? '<p><b>' + esc(d.passive.name) + '.</b> ' + esc(d.passive.text) + '</p>' : ''); }
  else if (info.kind === 'relic') { const d = RELICS[info.id]; extra = '<div class="det-st">' + cap(d.slot) + ' · ' + statLine(d.stats) + '</div>'; }
  else if (info.kind === 'item' && ITEMS[info.id]) { const d = ITEMS[info.id]; extra = (d.use ? '<p>' + esc(useText(d.use)) + '</p>' : '') + '<div class="det-st">In inventory · ' + core.itemCount(info.id) + '</div>'; }
  else if (info.kind === 'recipe') extra = '<div class="det-st">' + (core.recipeKnown(info.id) ? 'Already learned.' : 'Not yet learned.') + '</div>';
  return '<div class="det-head" style="--rc:' + info.color + '"><div class="det-ic">' + refIcon(ref, info) + '</div><div><div class="det-nm">' + esc(info.name) + '</div>' + rarityTag(info.rarity) + pips(info.rarity) + '</div></div>' +
    extra + '<p class="flavour">' + esc(info.desc) + '</p>';
}
SCREENS.shop = { render() {
  const shopId = menu.arg, shop = SHOPS[shopId];
  if (!shop) return '<div class="empty">The stall is shuttered.</div>';
  const tab = menu.tab.shop, keeper = NPCS[shop.keeper];
  const segs = '<div class="segs"><button class="seg' + (tab === 'buy' ? ' on' : '') + '" data-act="stab" data-arg="buy">Buy</button><button class="seg' + (tab === 'sell' ? ' on' : '') + '" data-act="stab" data-arg="sell">Sell</button>' +
    '<span class="fine">' + (keeper ? esc(keeper.name) + ' · ' : '') + 'restocks every morning</span></div>';
  let rows = '', det = '';
  if (tab === 'buy') {
    const stock = shopStockList(shopId);
    if (menu.sel.shop >= stock.length) menu.sel.shop = 0;
    for (const s of stock) {
      const info = s.info || core.refInfo(s.item), out = s.left <= 0, poor = G.inv.glint < s.price;
      const known = info.kind === 'recipe' && core.recipeKnown(info.id);
      rows += '<div class="row' + (s.index === menu.sel.shop ? ' on' : '') + (out ? ' out' : '') + '" data-act="ssel" data-arg="' + s.index + '" style="--rc:' + info.color + '"><span class="row-ic">' + refIcon(s.item, info) + '</span>' +
        '<span class="row-main"><b>' + esc(info.name) + '</b><small>' + (known ? 'Already learned' : out ? 'Sold out today' : s.left + ' left today') + '</small></span>' +
        '<span class="chip' + (poor ? ' short' : '') + '">' + icon('glint', 'var(--gold)') + fmtInt(s.price) + '</span>' +
        '<button class="btn sm gold' + (out || poor || known ? ' dim' : '') + '" data-act="buy" data-arg="' + s.index + ':1">Buy</button>' +
        (s.left >= 5 && info.kind === 'item' ? '<button class="btn sm' + (G.inv.glint < s.price * 5 ? ' dim' : '') + '" data-act="buy" data-arg="' + s.index + ':5">×5</button>' : '') + '</div>';
    }
    const cur = stock[menu.sel.shop];
    det = cur ? refDetail(cur.item, cur.info) : '<div class="empty">Nothing on the shelf.</div>';
  } else {
    const list = sellables();
    let sel = list.find((e) => e.key === menu.sel.inv) || list[0] || null;
    for (const e of list) {
      const ref = e.kind === 'item' ? e.id : e.kind + ':' + e.id;
      rows += '<div class="row' + (sel && e.key === sel.key ? ' on' : '') + '" data-act="isel" data-arg="' + esc(e.key) + '" style="--rc:' + rarityColor(e.rarity) + '"><span class="row-ic">' + refIcon(ref) + '</span>' +
        '<span class="row-main"><b>' + esc(e.d.name) + '</b><small>' + (e.inst ? (e.kind === 'weapon' ? 'ATK ' + core.weaponAtk(e.inst) : cap(e.d.slot)) : 'You have ' + fmtInt(e.n)) + '</small></span>' +
        '<span class="chip">' + icon('glint', 'var(--gold)') + fmtInt(e.val) + '</span><button class="btn sm" data-act="sellrow" data-arg="' + esc(e.key) + '|1">Sell</button>' +
        (!e.inst && e.n > 1 ? '<button class="btn sm" data-act="sellrow" data-arg="' + esc(e.key) + '|all">All</button>' : '') + '</div>';
    }
    if (!list.length) rows = '<div class="empty">Nothing in the satchel that a shop would take.</div>';
    det = sel ? refDetail(sel.kind === 'item' ? sel.id : sel.kind + ':' + sel.id) : '';
  }
  return '<div class="split"><div class="list">' + segs + '<div class="rows scroll" data-scroll="shop">' + rows + '</div></div><div class="detail scroll" data-scroll="shopd">' + det + '</div></div>';
} };
ACT.stab = (arg) => { menu.tab.shop = arg; renderMenuBody(false); };
ACT.ssel = (arg) => { menu.sel.shop = +arg; renderMenuBody(false); };
ACT.buy = (arg, b, e) => {
  if (e) e.stopPropagation();
  const p = arg.split(':');
  menu.sel.shop = +p[0];
  if (result(call('quests', 'buy', menu.arg, +p[0], +p[1]))) emit('ui:click', {});
  renderMenuBody(false);
};
ACT.sellrow = (arg) => {
  const p = arg.split('|'), e = sellables().find((x) => x.key === p[0]);
  menu.sel.inv = p[0];
  doSell(e, p[1] === 'all');
};

// ---- cooking ----
SCREENS.cooking = { render() {
  let rows = '', unknown = 0, sel = menu.sel.recipe;
  const ids = Object.keys(RECIPES);
  if (!sel || !core.recipeKnown(sel)) sel = menu.sel.recipe = ids.find((id) => core.recipeKnown(id)) || null;
  for (const id of ids) {
    const r = RECIPES[id];
    if (!core.recipeKnown(id)) { unknown++; continue; }
    const it = ITEMS[r.result[0]];
    let can = 99;
    for (const ing of r.ingredients) can = Math.min(can, Math.floor(core.itemCount(ing[0]) / ing[1]));
    rows += '<button class="row' + (id === sel ? ' on' : '') + '" data-act="rsel" data-arg="' + esc(id) + '" style="--rc:' + rarityColor(it.rarity) + '"><span class="row-ic">' + icon(it.icon, rarityColor(it.rarity), it.name) + '</span>' +
      '<span class="row-main"><b>' + esc(it.name) + (r.result[1] > 1 ? ' ×' + r.result[1] : '') + '</b><small>' + (can > 0 ? 'Enough for ' + can : 'Missing ingredients') + '</small></span></button>';
  }
  if (unknown) rows += '<div class="row flat out"><span class="row-ic">' + icon('lock', '#d8cfb8') + '</span><span class="row-main"><b>' + unknown + ' unknown ' + (unknown === 1 ? 'recipe' : 'recipes') + '</b><small>Sold by cooks and pedlars, or taught by friends</small></span></div>';
  let det = '<div class="empty">No recipes yet.</div>';
  if (sel) {
    const r = RECIPES[sel], it = ITEMS[r.result[0]];
    let ings = '', can = 99;
    for (const ing of r.ingredients) {
      const have = core.itemCount(ing[0]), info = core.refInfo(ing[0]);
      can = Math.min(can, Math.floor(have / ing[1]));
      ings += '<span class="chip' + (have >= ing[1] ? '' : ' short') + '">' + refIcon(ing[0], info) + esc(info.name) + ' ' + have + '/' + ing[1] + '</span>';
    }
    det = '<div class="det-head" style="--rc:' + rarityColor(it.rarity) + '"><div class="det-ic">' + icon(it.icon, rarityColor(it.rarity), it.name) + '</div><div><div class="det-nm">' + esc(it.name) + '</div>' + rarityTag(it.rarity) + pips(it.rarity) + '</div></div>' +
      '<p>' + esc(useText(it.use)) + '</p><p class="flavour">' + esc(it.desc) + '</p><h4>Ingredients</h4><div class="cost">' + ings + '</div><div class="det-st">In inventory · ' + core.itemCount(it.id) + '</div>' +
      '<div class="det-btns"><button class="btn gold' + (can >= 1 ? '' : ' dim') + '" data-act="cook" data-arg="1">' + icon('pot', '#fff8ea') + (it.type === 'potion' ? 'Brew' : 'Cook') + '</button>' +
      (can >= 2 ? '<button class="btn" data-act="cook" data-arg="' + Math.min(can, 5) + '">' + (it.type === 'potion' ? 'Brew' : 'Cook') + ' ×' + Math.min(can, 5) + '</button>' : '') + '</div>';
  }
  return '<div class="split"><div class="list scroll" data-scroll="ck">' + (G.sys.craft ? G.sys.craft.button('yours') : '') + '<div class="rows">' + rows + '</div></div><div class="detail scroll" data-scroll="ckd">' + det + '</div></div>';
} };
ACT.rsel = (arg) => { menu.sel.recipe = arg; renderMenuBody(false); };
ACT.cook = (arg) => { result(call('quests', 'cook', menu.sel.recipe, +arg || 1)); renderMenuBody(false); };

// ---- forge ----
SCREENS.forge = { render() {
  const tab = menu.tab.forge, list = invEntries(tab);
  let sel = list.find((e) => e.key === menu.sel.forge);
  if (!sel) {
    const mine = core.activeHero();
    sel = list.find((e) => e.inst.uid === mine.weapon || e.inst.uid === mine.relics.charm || e.inst.uid === mine.relics.sigil) || list[0] || null;
    menu.sel.forge = sel ? sel.key : null;
  }
  let rows = '';
  for (const e of list) {
    const owner = core.equippedBy(e.inst.uid);
    rows += '<button class="row' + (sel && e.key === sel.key ? ' on' : '') + '" data-act="fsel" data-arg="' + esc(e.key) + '" style="--rc:' + rarityColor(e.rarity) + '"><span class="row-ic">' + icon(e.kind === 'weapon' ? e.d.type : e.d.slot, rarityColor(e.rarity)) + '</span>' +
      '<span class="row-main"><b>' + esc(e.d.name) + '</b><small>' + (e.kind === 'weapon' ? 'ATK ' + core.weaponAtk(e.inst) : cap(e.d.slot)) + '</small></span>' + (owner ? '<span class="row-own">' + heroPortrait(owner) + '</span>' : '') + '</button>';
  }
  let det = '<div class="empty">Nothing to work on.</div>';
  if (sel) {
    const weapon = sel.kind === 'weapon', inst = sel.inst, d = sel.d;
    let cmp = '';
    if (weapon) {
      cmp = '<div><span>ATK</span><b>' + core.weaponAtk(inst) + '</b></div>';
      if (d.sub) cmp += '<div><span>Bonus</span><b>' + statLine(d.sub, core.weaponSubMul(inst)) + '</b></div>';
    } else cmp = '<div><span>Bonus</span><b>' + statLine(d.stats, core.relicMul(inst)) + '</b></div>';
    det = '<div class="det-head" style="--rc:' + rarityColor(sel.rarity) + '"><div class="det-ic">' + icon(weapon ? d.type : d.slot, rarityColor(sel.rarity)) + '</div><div><div class="det-nm">' + esc(d.name) + '</div>' + rarityTag(sel.rarity) + pips(sel.rarity) + '</div></div>' +
      '<div class="stats two">' + cmp + '</div>' +
      (weapon && d.passive ? '<p><b>' + esc(d.passive.name) + '.</b> ' + esc(d.passive.text) + '</p>' : '') +
      '<p class="fine">A blade is as strong as it was made. Stronger ones are forged new from materials.</p>' +
      (G.sys.forgeUi ? G.sys.forgeUi.menuBits(sel) : '');
  }
  return '<div class="split"><div class="list"><div class="segs"><button class="seg' + (tab === 'weapons' ? ' on' : '') + '" data-act="ftab" data-arg="weapons">Weapons</button><button class="seg' + (tab === 'relics' ? ' on' : '') +
    '" data-act="ftab" data-arg="relics">Relics</button></div><div class="rows scroll" data-scroll="fg">' + (rows || '<div class="empty">No relics yet.</div>') + '</div></div><div class="detail scroll" data-scroll="fgd">' + det + '</div></div>';
} };
ACT.ftab = (arg) => { menu.tab.forge = arg; menu.sel.forge = null; renderMenuBody(false); };
ACT.fsel = (arg) => { menu.sel.forge = arg; renderMenuBody(false); };
ACT.fdesign = () => { if (G.sys.forgeUi) G.sys.forgeUi.open({ onClose: () => renderMenuBody(false) }); };
ACT.fup = () => {
  const e = invEntries(menu.tab.forge).find((x) => x.key === menu.sel.forge);
  if (!e) return;
  result(call('quests', e.kind === 'weapon' ? 'upgradeWeapon' : 'upgradeRelic', e.inst.uid));
  renderMenuBody(false);
};

// ---- the Skyloom ----
SCREENS.loom = { render() {
  const w = G.world, lv = w.loomLevel || 0, shards = G.inv.shards || 0, maxed = lv >= LOOM.maxLevel;
  const canLv = maxed ? 0 : Math.min(LOOM.maxLevel - lv, Math.floor(shards / LOOM.perLevel));
  let threads = '';
  for (let i = 0; i < LOOM.maxLevel; i++) {
    const x = 26 + i * (188 / (LOOM.maxLevel - 1));
    threads += '<line class="' + (i < lv ? 'lit' : i < lv + canLv ? 'next' : '') + '" x1="' + x.toFixed(1) + '" y1="22" x2="' + x.toFixed(1) + '" y2="118"/>' + (LOOM.milestones[i + 1] ? '<circle class="' + (i < lv ? 'lit' : '') + '" cx="' + x.toFixed(1) + '" cy="126" r="3.5"/>' : '');
  }
  let miles = '';
  for (const k in LOOM.milestones) miles += '<div class="' + (lv >= +k ? 'ok' : '') + '"><b>Thread ' + k + '</b><span>' + rewardChips({ items: LOOM.milestones[k] }) + '</span></div>';
  return '<div class="loom"><div class="loom-art"><svg viewBox="0 0 240 140" aria-hidden="true"><path class="frame" d="M14 12h212M14 128h212M18 6v130M222 6v130"/>' + threads + '</svg>' +
    '<div class="loom-lv">Thread ' + lv + ' <small>of ' + LOOM.maxLevel + '</small></div></div>' +
    '<div class="loom-side scroll" data-scroll="loom"><p class="flavour">Every Hollow Shard is a splinter of the missing sky. The Skyloom weaves them back into something a Warden can lean on.</p>' +
    '<div class="stats two"><div><span>Stamina</span><b>' + core.maxStamina() + (maxed ? '' : ' → ' + (core.maxStamina() + LOOM.staminaPerLevel * Math.max(1, canLv))) + '</b></div>' +
    '<div><span>Hollow Shards held</span><b>' + shards + (maxed ? '' : ' / ' + LOOM.perLevel + ' per thread') + '</b></div></div>' +
    '<h4>Each new thread</h4><div class="q-rw">' + rewardChips({ glint: LOOM.rewards.glint, starseeds: LOOM.rewards.starseeds }) + '<span class="chip">' + icon('buff', 'var(--stamina)') + '+' + LOOM.staminaPerLevel + ' stamina</span></div>' +
    '<h4>Milestones</h4><div class="miles">' + miles + '</div>' +
    '<div class="det-btns">' + (maxed ? '<span class="chip">' + icon('check', 'var(--ok)') + 'The weave is whole.</span>' : '<button class="btn gold' + (canLv > 0 ? '' : ' dim') + '" data-act="offer">' + icon('shard', '#c9b8ff') + 'Offer shards' + (canLv > 1 ? ' (' + canLv + ' threads)' : '') + '</button>') + '</div></div></div>';
} };
ACT.offer = () => {
  const res = call('quests', 'offerShards');
  result(res, res && res.ok ? 'The Skyloom takes the shards. Stamina rises.' : null);
  renderMenuBody(false);
};

// ---- commissions ----
SCREENS.commissions = { render() {
  const cm = G.commissions, list = cm.list || [];
  let rows = '', all = list.length > 0;
  for (const c of list) {
    const def = COMMISSIONS.pool.find((p) => p.id === c.id);
    if (!def) continue;
    const max = core.objectiveTarget(def.objective), cur = c.done ? max : Math.min(c.prog | 0, max);
    if (!c.claimed) all = false;
    rows += '<div class="card cm' + (c.claimed ? ' claimed' : c.done ? ' ready' : '') + '"><div class="cm-pin"></div><div class="cm-nm">' + esc(def.name) + '</div><p>' + esc(def.text) + '</p>' +
      '<div class="bar"><i style="transform:scaleX(' + clamp01(cur / max) + ')"></i></div><div class="cm-pg">' + cur + ' / ' + max + '</div>' +
      (c.claimed ? '<span class="chip">' + icon('check', 'var(--ok)') + 'Paid</span>' : c.done ? '<button class="btn sm gold" data-act="claim" data-arg="' + esc(c.id) + '">Collect pay</button>' : '<span class="chip">In progress</span>') + '</div>';
  }
  return '<div class="cms scroll" data-scroll="cms"><p class="flavour">Captain Verrow pins three fresh rounds to the board every morning. Day ' + G.time.day + '.</p><div class="cm-grid">' +
    (rows || '<div class="empty">No postings yet today. Check back after dawn.</div>') + '</div>' +
    '<h4>Pay per round</h4><div class="q-rw">' + rewardChips(COMMISSIONS.reward) + '</div>' +
    '<h4>All three done</h4><div class="q-rw">' + rewardChips(COMMISSIONS.bonus) + (cm.bonusClaimed ? '<span class="chip">' + icon('check', 'var(--ok)') + 'Collected</span>'
      : '<button class="btn sm gold' + (all ? '' : ' dim') + '" data-act="claimbonus">Collect the bonus</button>') + '</div></div>';
} };
ACT.claim = (arg) => { result(call('quests', 'claimCommission', arg)); renderMenuBody(false); };
ACT.claimbonus = () => { result(call('quests', 'claimCommissionBonus')); renderMenuBody(false); };

// -----------------------------------------------------------------------------
// 10. TOUCH CONTROLS, EVENTS, INIT / UPDATE
// -----------------------------------------------------------------------------
const MODES = ['boot', 'title', 'play', 'dialogue', 'menu', 'dead'];
const stick = { id: -1, ox: 0, oy: 0, r: 56 };
const look = { id: -1, x: 0, y: 0 };
const LOOK_RAD_PER_PX = 0.0052;

function stickReset() {
  if (!hud.stick) return;
  stick.id = -1;
  call('input', 'setVirtualStick', 0, 0);
  setTx(hud.knob, 'translate(-50%,-50%)');
  hud.stick.classList.remove('on');
  hud.stick.style.left = ''; hud.stick.style.top = '';
}
/** Floating left stick: it appears where the thumb lands and reports -1..1 (x right, y forward). */
function bindStick() {
  const z = hud.stickZone;
  const move = (e) => {
    if (e.pointerId !== stick.id) return;
    let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy;
    const d = Math.hypot(dx, dy), R = stick.r;
    if (d > R) { dx *= R / d; dy *= R / d; }
    setTx(hud.knob, 'translate(-50%,-50%) translate(' + dx.toFixed(0) + 'px,' + dy.toFixed(0) + 'px)');
    let nx = dx / R, ny = dy / R;
    if (Math.hypot(nx, ny) < 0.14) { nx = 0; ny = 0; }
    call('input', 'setVirtualStick', nx, -ny);
  };
  const up = (e) => { if (e.pointerId === stick.id) stickReset(); };
  z.addEventListener('pointerdown', (e) => {
    if (stick.id !== -1 || G.mode !== 'play') return;
    e.preventDefault();
    const r = z.getBoundingClientRect();
    stick.id = e.pointerId;
    stick.r = clamp(Math.min(ui.vw, ui.vh) * 0.11, 36, 68);
    stick.ox = clamp(e.clientX, r.left + stick.r * 0.8, r.right - stick.r * 0.8);
    stick.oy = clamp(e.clientY, r.top + stick.r * 0.8, r.bottom - stick.r * 0.8);
    hud.stick.style.left = (stick.ox - r.left).toFixed(0) + 'px';
    hud.stick.style.top = (stick.oy - r.top).toFixed(0) + 'px';
    hud.stick.classList.add('on');
    try { z.setPointerCapture(e.pointerId); } catch (err) { /* fine without capture */ }
    move(e);
  });
  z.addEventListener('pointermove', move);
  z.addEventListener('pointerup', up);
  z.addEventListener('pointercancel', up);
  z.addEventListener('lostpointercapture', up);
  z.addEventListener('contextmenu', (e) => e.preventDefault());
}
/** Look drag: any finger that lands on the bare canvas (everything not covered by a control) turns the camera. */
function bindLook(canvas) {
  if (!canvas || !canvas.addEventListener) return;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    markTouch();
    if (look.id !== -1 || G.mode !== 'play') return;
    look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY;
  });
  window.addEventListener('pointermove', (e) => {
    if (e.pointerId !== look.id) return;
    call('input', 'addVirtualLook', (e.clientX - look.x) * LOOK_RAD_PER_PX, (e.clientY - look.y) * LOOK_RAD_PER_PX);
    look.x = e.clientX; look.y = e.clientY;
  });
  const end = (e) => { if (e.pointerId === look.id) look.id = -1; };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
}
function markTouch() {
  if (ui.touchSeen) return;
  ui.touchSeen = true;
  applyTouchMode();
}
function applyTouchMode() {
  if (!ui.root) return;
  const s = G.settings.touch;
  const want = s === 'on' || (s !== 'off' && ui.touchSeen);
  if (want === ui.touchOn) return;
  ui.touchOn = want;
  ui.root.classList.toggle('touch-on', want);
  if (!want) stickReset();
  hud.hintSig = '';
}

// ---- boot screen ----
const boot = { el: null, fill: null, label: null, gone: false };
function bootRefs() {
  if (!HAS_DOM || boot.el || boot.gone) return;
  boot.el = document.getElementById('boot-screen');
  boot.fill = document.getElementById('boot-bar-fill');
  boot.label = document.getElementById('boot-label');
  const subtitle = boot.el?.querySelector('.boot-sub');
  if (subtitle) subtitle.textContent = t('title.subtitle', GAME.subtitle);
}
export function hideBoot() {
  if (document.body.classList.contains('preparing-world')) return;
  bootRefs();
  if (boot.gone || !boot.el) { boot.gone = true; return; }
  boot.gone = true;
  const n = boot.el;
  boot.el = null;
  n.classList.add('gone');
  setTimeout(() => { if (n.parentNode) n.parentNode.removeChild(n); }, 650);
}
// main.js reports progress before ui.init() runs (ui is the last module to init), so listen from module load.
on('boot:progress', (e) => {
  bootRefs();
  if (!boot.el || !e) return;
  if (boot.fill) { boot.fill.classList.add('live'); boot.fill.style.transform = 'scaleX(' + clamp01(+e.frac || 0).toFixed(3) + ')'; }
  if (boot.label) boot.label.textContent = number(clamp01(+e.frac || 0),{style:'percent'});
});

// ---- small helpers for the event handlers ----
function clearTransient() {
  toastQueue.length = 0;
  for (let i = 0; i < toastLive.length; i++) toastLive[i].el.remove();
  toastLive.length = 0;
  for (let i = 0; i < feed.length; i++) feed[i].el.remove();
  feed.length = 0;
  fanfareQueue.length = 0;
  fanT = 0; narrT = 0;
  clearAreaBanner();
  if (fanBox) fanBox.classList.remove('on');
  if (narrBox) narrBox.classList.remove('on');
  for (let i = 0; i < floats.length; i++) { floats[i].on = false; setOp(floats[i].el, 0); }
  for (let i = 0; i < ebars.length; i++) { ebars[i].id = 0; ebars[i].seen = -9; setOp(ebars[i].el, 0); }
  for (let i = 0; i < ntags.length; i++) { ntags[i].npc = null; ntags[i].seen = -9; setOp(ntags[i].el, 0); }
  if (hud.boss) { hud.bossOn = false; setShow(hud.boss, false); }
  if (hud.shrine) hud.shrine.classList.remove('on');
  hud.shrineT = 0; hud.flash.t = 0;
  if (ui.L.flash) setOp(ui.L.flash, 0);
}
function releaseVirtuals() {
  stickReset();
  look.id = -1;
  if (!hud.br) return;
  const held = ui.L.hud.querySelectorAll('.down');
  for (let i = 0; i < held.length; i++) {
    const n = held[i];
    n.classList.remove('down');
    if (n._vbDown) { n._vbDown = false; call('input', 'setVirtualButton', n.dataset.vb || 'interact', false); }
  }
}
function setModeClass(mode) {
  const r = ui.root;
  for (let i = 0; i < MODES.length; i++) r.classList.toggle('m-' + MODES[i], MODES[i] === mode);
}
/** True for a moment after the world opens: extra clicks on the opening's Skip (top right) must not open the map below it. */
function justArrived() { return ui.clock - (ui.playAt == null ? -9 : ui.playAt) < 1.2; }
function applyMode(mode) {
  if (!ui.built) return;
  if (mode === 'play' && ui.lastMode !== 'menu' && ui.lastMode !== 'dialogue') ui.playAt = ui.clock;   // see justArrived()
  ui.lastMode = mode;
  setModeClass(mode);
  if (mode !== 'menu' && menu.id) hideMenu();
  if (mode !== 'play') { releaseVirtuals(); }
  if (mode !== 'boot') hideBoot();
  if (modal.open && mode !== 'menu') closeModal();
  if (mode === 'title') { menu.pending = null; clearTransient(); refreshTitle(); ui.root.classList.remove('in-combat'); call('input', 'exitPointerLock'); }
  else if (mode === 'dead') { menu.pending = null; refreshDeath(); }
  else if (mode === 'dialogue') dlg.force = true;
  else if (mode === 'play') { hud.dirty = true; hud.hintSig = ''; }
}
function heroPos() { return G.player.pos; }
function enemyTop(e) { return (e.y || 0) + (e.height || 1.4); }
function floatAtHero(text, cls, color, scale, dur) {
  const p = heroPos();
  spawnFloat(text, p.x, p.y + 1.9, p.z, cls, color, scale, dur);
}
const DENY_TEXT = { cooldown: 'Not ready yet', energy: 'Not enough energy', stamina: 'Out of stamina' };
function showDeny(kind, reason) {
  if (!hud.deny) return;
  setTxt(hud.deny, DENY_TEXT[reason] || 'Not now');
  retrigger(hud.deny, 'on');
  hud.denyT = 1.1;
  const b = kind === 'ult' ? hud.ult : kind === 'skill' ? hud.skill : null;
  if (b) retrigger(b.el, 'shake');
}
function showShrine(e) {
  if (!hud.shrine || !e) return;
  const def = SHRINE_MAP[e.id];
  const max = Math.max(1, e.max | 0), cur = clamp(e.cur | 0, 0, max);
  let dots = '';
  if (e.fresh) dots = 'stirring';
  else if (max <= 12) for (let i = 0; i < max; i++) dots += '<i class="' + (i < cur ? 'on' : '') + '"></i>';
  const sig = e.id + ':' + cur + ':' + max + (e.fresh ? 'f' : '');
  if (hud.shrineSig !== sig) {
    hud.shrineSig = sig;
    hud.shrine.innerHTML = icon('shrine', '#c08cff') + '<span>' + esc(def ? def.name : 'Shrine') + '</span><em>' + (dots || cur + ' / ' + max) + '</em><b></b>';
    hud.shrineTime = hud.shrine.lastChild;
  }
  if (hud.shrineTime) setTxt(hud.shrineTime, e.timeLeft > 0 ? Math.ceil(e.timeLeft) + ' s' : '');
  hud.shrine.classList.add('on');
  hud.shrine.classList.toggle('bad', e.ok === false);
  hud.shrineT = e.timeLeft > 0 ? Math.max(2, e.timeLeft + 1) : 6;
}

let floatBudget = 0;             // damage numbers allowed this frame (dense area hits stay readable)
function onHit(e) {
  if (!e || G.mode !== 'play') return;
  if (e.target === 'hero') {
    if (e.heroId && e.heroId !== core.activeHeroId()) return;
    if (e.blocked) { floatAtHero('Dodged', 'lbl', '#fff8ea', 1, 0.8); return; }
    if (!(e.amount > 0)) return;
    if (e.shield) { if (G.settings.dmgNumbers) spawnFloat(fmtInt(Math.round(e.amount)), e.x, e.y + 0.4, e.z, 'dmg ward', '#bfefff', 0.9, 0.7); return; }
    if (G.settings.dmgNumbers) {
      const es=locale.startsWith('es');
      const source=e.element==='ember' ? (es?'Fuego':'Fire') :
        e.kind==='fall' ? (es?'Caída':'Fall') : '';
      const loss='-'+fmtInt(Math.round(e.amount));
      spawnFloat(source ? source+' '+loss : loss, e.x, e.y + .4, e.z, 'dmg hurt', e.element==='ember'?'#ff9352':'#ff6b6b', e.heavy?1.25:1, .9);
    }
    return;
  }
  if (e.blocked) { if (floatBudget-- > 0) spawnFloat('Immune', e.x, e.y, e.z, 'lbl', '#d8cfb8', 0.9, 0.7); return; }
  if (!G.settings.dmgNumbers || !(e.amount >= 0.5) || floatBudget-- <= 0) return;
  if (G.sys.timing && G.sys.timing.numbers(e)) return;       // the answer combo counts its own (src/timing/tally.js)
  const big = e.crit ? 1.4 : e.kind === 'reaction' ? 1.15 : e.kind === 'dot' ? 0.8 : 1;
  spawnFloat(fmtInt(Math.round(e.amount)), e.x, e.y, e.z, 'dmg' + (e.crit ? ' crit' : '') + (e.shield ? ' ward' : ''), elemColor(e.element), big, e.crit ? 1.05 : 0.85);
}

function bindEvents() {
  on('account:ready', refreshTitle);
  on('boot:ready', (e) => { ui.hasSave = !!(e && e.hasSave); refreshTitle(); hideBoot();
    // Let boot start its shared district warmup with the same coordinates first.
    if (worldResume) queueMicrotask(resumePreview);
  });
  on('talk:availability', ready => {
    if (!ready && menu.id === 'npcs') closeMenu();
    if (menu.id === 'pause') menu.dirty = true;
  });
  on('mode:changed', (e) => applyMode(e && e.mode ? e.mode : G.mode));
  on('game:start', () => {
    if (title.newAccount && title.newAccount === login.account.who) {
      questComplete(t('questList.account','Make an account'), '+'+accountReward+' Agles');
    }
    title.newAccount = null;
    ui.hasSave = true;
    hideBoot();        // applyMode('title') has cleared old messages; toasts queued by this very start must survive
    ui.root.classList.remove('in-combat');
    hud.vHero = null;
    hud.trackSig = ''; hud.tracker.innerHTML = ''; hud.trackDist = null;
    hud.buffSig = '\u0000'; hud.hintSig = ''; hud.focusRef = null; hud.shrineSig = '';
    hud.mapReady = false; hud.miniS = 0; hud.dirty = true;
    hud.beacon.has = false;
    menu.sel.browseSamples = false;
    menu.sel.undiscovered = menu.sel.nature = menu.sel.animals = menu.sel.foods = menu.sel.materials = menu.sel.art = menu.sel.fossils = menu.sel.plants = null; menu.sel.inv = null; menu.sel.mark = null; menu.sel.forge = null; menu.sel.recipe = null;
    menu.pending = null; menu.tab.journal = 'quests';
    dlg.full = null; dlg.force = true;
  });
  on('toast', (e) => { if (e) toast(e.text, e.kind, e.icon, e.record); });
  on('screen:flash', (e) => {
    if (!e || !ui.L.flash) return;
    const f = hud.flash;
    f.dur = Math.max(0.05, +e.dur || 0.25); f.t = f.dur; f.alpha = clamp01(e.alpha === undefined ? 0.5 : +e.alpha);
    setBg(ui.L.flash, e.color || '#ffffff');
  });
  on('save:done', (e) => {
    const ok = !e || e.ok !== false;
    if (ok && hud.save) { hud.save.classList.add('on'); hud.saveT = 1.8; }
    if (menu.saveAsked) { menu.saveAsked = false; toast(ok ? 'Journey saved.' : 'Could not save: storage is not available here.', ok ? 'info' : 'warn', ok ? 'save' : null); }
    if (ok) ui.hasSave = true;
  });
  on('settings:changed', (e) => { if (e && e.key === 'touch') applyTouchMode(); if (e && e.key === 'showFps' && hud.fps) setShow(hud.fps, !!e.value); });
  on('quest:travel', () => {
    if (modal.open || G.uiHold) return;
    if (G.mode === 'menu' && menu.id === 'quests') {
      if (menu.tab.journal === 'quests') closeMenu();
      else ACT.journalTab('quests');
    } else if (G.mode === 'play' || (G.mode === 'menu' && menu.id === 'pause')) openMenu('quests', 'quests');
  });
  on('menu:open', (e) => { if (e && e.menu) openMenu(e.menu, e.arg); });

  // --- player / party
  on('player:state', () => { hud.hintSig = ''; hud.dirty = true; });
  on('party:switch', () => { hud.dirty = true; });
  on('stamina:empty', () => { if (wl.stam) retrigger(wl.stam, 'empty'); if (G.mode === 'play') floatAtHero('Out of breath', 'lbl', '#ffd84a', 1, 1); });
  on('action:denied', (e) => { if (e) showDeny(e.kind, e.reason); });

  // --- combat
  on('hit', onHit);
  on('reaction', (e) => { if (e && G.mode === 'play') spawnFloat(e.name || '', e.x, e.y + 0.55, e.z, 'react', e.color || '#fff8ea', 1.15, 1.25); });
  on('status:applied', (e) => {
    if (!e) return;
    const st = STATUSES[e.id];
    if (e.target === 'hero') { hud.buffSig = '\u0000'; hud.dirty = true; if (st && G.mode === 'play') floatAtHero(st.name, 'lbl', st.color, 1, 1); }
    else if (e.enemy && st && G.mode === 'play') spawnFloat(st.name, e.enemy.x, enemyTop(e.enemy) + 0.2, e.enemy.z, 'lbl', st.color, 0.9, 0.9);
  });
  on('shield:break', (e) => { if (e && G.mode === 'play') spawnFloat('Shield broken!', e.x, e.y + 0.4, e.z, 'react', elemColor(e.element), 1.1, 1.2); });
  on('shield:lost', (e) => { if (e && e.broken && G.mode === 'play') floatAtHero('Ward broken', 'lbl', '#bfefff', 1, 1); });
  on('townlife:hurt', (e) => { if (G.mode === 'play') spawnFloat(fmtInt(e.d), e.x, e.y, e.z, 'dmg' + (e.crit ? ' crit' : ''), elemColor('none'), e.crit ? 1.4 : 1, 0.85); });      // my blow at a villager (src/townlife)
  on('duel:seen', (e) => { if (G.mode === 'play') spawnFloat(e.text, e.x, e.y, e.z, 'lbl', e.color, 1, 1); });      // how my blow on another player ended
  on('settings:changed', (e) => { if (e && e.key === 'friendlyFireShown') { core.saveSettings(); if (G.menu === 'settings') renderMenuBody(false); } });      // friendly fire: the server kept it on
  on('heal:seen', (e) => { if (G.mode === 'play') spawnFloat(e.text, e.x, e.y, e.z, 'dmg heal', '#8dffa0', 1, 1.2); });      // a friend was healed (src/potions/look.js)
  on('hero:healed', (e) => { if (e && e.amount >= 1 && G.mode === 'play' && e.heroId === core.activeHeroId()) spawnFloat('+' + fmtInt(Math.round(e.amount)), e.x, e.y + 0.3, e.z, 'dmg heal', '#8dffa0', 1, 1.2); });
  on('hero:down', (e) => { hud.dirty = true; if (e && HEROES[e.heroId]) toast(HEROES[e.heroId].name + ' has fallen.', 'warn'); });
  on('hero:revived', (e) => { hud.dirty = true; if (e && HEROES[e.heroId] && G.mode !== 'dead' && G.mode !== 'title') toast(HEROES[e.heroId].name + ' is back on their feet.', 'info', 'heart'); });
  on('party:wiped', () => { if (ui.built) refreshDeath(); });
  on('energy:full', (e) => {
    if (!e) return;
    if (e.heroId === core.activeHeroId() && hud.ult) retrigger(hud.ult.el, 'burst');
  });
  on('skill:ready', (e) => { if (e && e.heroId === core.activeHeroId() && hud.skill) retrigger((e.which === 'ult' ? hud.ult : hud.skill).el, 'burst'); });
  on('combat:enter', () => ui.root.classList.add('in-combat'));
  on('combat:exit', () => ui.root.classList.remove('in-combat'));
  on('buff:added', () => { hud.buffSig = '\u0000'; hud.dirty = true; });

  // --- enemies
  on('enemy:aggro', (e) => { if (e && e.enemy && !e.enemy.boss && G.mode === 'play') spawnFloat('!', e.enemy.x, enemyTop(e.enemy) + 0.7, e.enemy.z, 'alert', '#e8432e', 1.3, 0.75); });
  on('camp:cleared', (e) => { if (e && CAMP_MAP[e.campId]) toast((e.first ? 'Camp cleared: ' : 'Cleared again: ') + CAMP_MAP[e.campId].name, 'info', 'camp'); menu.dirty = true; });
  on('boss:start', () => { hud.bossOn = false; });
  on('boss:phase', (e) => { if (e && e.line && e.phase > 0) showNarration(e.line); });
  on('boss:defeated', (e) => {
    const def = e ? BOSSES[e.id] : null;
    fanfare('boss', def ? def.name + ' is defeated' : 'A great foe is defeated', def ? def.title : '', 'boss', '#e8432e');
  });
  on('boss:reset', () => { hud.bossOn = false; if (hud.boss) setShow(hud.boss, false); });

  // --- quests, items, world
  on('quest:started', () => { hud.dirty = menu.dirty = true; });
  on('quest:step', () => { hud.dirty = menu.dirty = true; });
  on('quest:progress', () => { hud.dirty = true; });
  on('quest:tracked', () => { hud.dirty = true; menu.dirty = true; });
  on('quest:completed', (e) => {
    hud.dirty = true; menu.dirty = true;
    const q = e ? QUESTS[e.id] : null;
    if (q && login.dreamSelected && !G.sys.real && e.id!=='sq_tiputini') questComplete(t('quest.' + e.id + '.name', q.name));
  });
  on('dialogue:open', () => { dlg.full = null; dlg.force = true; });
  on('dialogue:line', () => { dlg.force = true; });
  on('item:gained', (e) => {
    if (!e) return;
    hud.dirty = true; menu.dirty = true;
    if (e.kind === 'glint' && e.count < 5) return;
    const inMenu = G.mode === 'menu';
    if (inMenu) { if (e.source !== 'starcall' && e.source !== 'shop' && e.source !== 'cook' && e.source !== 'sell') toast('Received ' + (e.name || 'an item') + (e.count > 1 ? ' ×' + fmtInt(e.count) : ''), 'reward', core.refInfo(e.ref).icon); return; }
    if (G.mode === 'title' || G.mode === 'boot') return;
    if (e.source === 'drop') return;                       // quests.js says all the pieces of a fall in one line
    pushFeed(e.ref, e.count || 1, e.name, e.rarity);
  });
  on('inv:changed', () => { hud.dirty = true; menu.dirty = true; });
  on('gear:changed', () => { hud.dirty = true; menu.dirty = true; });
  on('hero:unlocked', (e) => {
    hud.dirty = true; menu.dirty = true;
    const d = e ? HEROES[e.heroId] : null;
    if (d && e.index > 0) fanfare('hero', d.name + ' joins the party', d.title + ' · press ' + (e.index + 1) + ' to switch', d.element, elemColor(d.element));
  });
  on('equip:changed', () => { hud.dirty = true; menu.dirty = true; });
  on('upgrade:done', (e) => {
    hud.dirty = true; menu.dirty = true;
    if (!e) return;
    let name = '';
    if (e.kind === 'weapon') { const w = core.weaponByUid(e.id); name = w && WEAPONS[w.id] ? WEAPONS[w.id].name : WEAPONS[e.id] ? WEAPONS[e.id].name : 'Weapon'; }
    else if (e.kind === 'relic') { const r = core.relicByUid(e.id); name = r && RELICS[r.id] ? RELICS[r.id].name : RELICS[e.id] ? RELICS[e.id].name : 'Relic'; }
    else { const d = HEROES[e.id] || HEROES[core.activeHeroId()]; name = d && d[e.kind] ? d[e.kind].name : 'Technique'; }
    toast(name + ' is stronger now.', 'reward', 'anvil');
  });
  on('chest:opened', () => { menu.dirty = true; });
  on('shard:collected', (e) => { hud.dirty = true; toast('Hollow Shard found · ' + ((e && e.total) || G.world.shardsTotal || 0) + ' / ' + SHARDS.length, 'reward', 'shard'); });
  on('waypoint:activated', (e) => { const w = e ? WAYPOINT_MAP[e.id] : null; toast('Waydwamp lit' + (w ? ': ' + w.name : ''), 'quest', 'lamp'); menu.dirty = true; });
  on('teleport', () => { hud.dirty = true; });
  on('shrine:started', (e) => { if (e) showShrine({ id: e.id, cur: 0, max: 1, ok: true, timeLeft: 0, fresh: true }); });
  on('shrine:progress', showShrine);
  on('shrine:failed', () => { if (hud.shrine) { hud.shrine.classList.add('bad'); hud.shrineT = 1.4; } });
  on('shrine:solved', () => { if (hud.shrine) { hud.shrine.classList.remove('bad'); hud.shrineT = 1.2; } menu.dirty = true; });
  on('loom:upgraded', (e) => { hud.dirty = true; menu.dirty = true; if (e) fanfare('shrine', 'The Skyloom gains a thread', 'Thread ' + e.level + ' · stamina ' + e.stamina, 'loom', '#c9b8ff'); });
  on('cook:done', (e) => {
    menu.dirty = true;
    const r = e ? RECIPES[e.recipe] : null, it = r ? ITEMS[r.result[0]] : null;
    if (it) toast('Cooked ' + it.name + ' ×' + (r.result[1] || 1) * (e.count || 1), 'reward', it.icon);
  });
  on('shop:bought', (e) => { menu.dirty = true; if (e) { const info = core.refInfo(e.ref); toast('Bought ' + info.name + (e.count > 1 ? ' ×' + e.count : ''), 'reward', info.icon); } });
  on('item:used', () => { hud.dirty = true; menu.dirty = true; hud.buffSig = '\u0000'; });
  on('commission:done', ({id}) => {
    menu.dirty = true;
    const def = COMMISSIONS.pool.find(p => p.id === id);
    if (def) questComplete(t('commission.' + id + '.name', def.name));
  });
  on('commission:claimed', () => { menu.dirty = true; toast('Rounds pay collected.', 'reward', 'board'); });
  on('map:preparing', prepareMapTravel);
  on('area:departed', beginArrival);
  on('travel:arrived', () => {
    if (!G.sys.real && !G.sys.space && G.sys.earth) beginArrival({dream:true});
  });
  on('area:subtitle', ({ name, subtitle }) => {
    if (!G.sys.real || !areaBox || !subtitle) return;
    if (areaNext?.name === name && !areaNext.cue?.displayPlace) areaNext.subtitle = subtitle;
    if(!G.sys.space){
      name=visitLabel((areaCue?.sourceName===name&&areaCue?.valid()&&areaCue.indoorTitle)||name);
      subtitle=visitLabel(subtitle,true);
    }
    if (areaT <= 0 || areaBox.querySelector('.area-sub[data-site-city]') || areaBox.querySelector('.area-name')?.textContent !== name) return;
    if (!subtitle) { areaBox.querySelector('.area-sub')?.remove(); return; }
    const line = areaBox.querySelector('.area-sub') || document.createElement('div');
    line.className = 'area-sub'; line.textContent = subtitle;
    if (!line.parentNode) areaBox.append(line);
  });
  on('area:entered', (e) => { if (e && e.name && (G.mode === 'play' || G.mode === 'dialogue')) showArea(e.name, e.subtitle, e.cue); });
}

function onCancel() {
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (now - ui.lastCancelAt < 160) return;
  ui.lastCancelAt = now;
  if (modal.open) { closeModal(); return; }
  if (!menu.id) return;
  // Only the explicit back arrow changes layers. Escape leaves the map.
  if(menu.id==='map')return resumeGame();
  closeMenu();
}

/** Build every layer inside #ui-root and subscribe to the bus. Calls no other module (see CONTRACT §8). */
export function init(ctx) {
  if (!HAS_DOM || ui.built) return;
  const root = (ctx && ctx.uiRoot) || document.getElementById('ui-root');
  if (!root) return;
  ui.root = root;
  ui.vw = window.innerWidth || 1280; ui.vh = window.innerHeight || 720;
  root.innerHTML =
    '<svg class="lr-defs" width="0" height="0" aria-hidden="true"><defs>' +
      '<radialGradient id="lr-pg" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a2440" stop-opacity=".28"/></radialGradient>' +
      '<linearGradient id="lr-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1a3a"/><stop offset=".62" stop-color="#3a3468"/><stop offset="1" stop-color="#7a5a8c"/></linearGradient>' +
    '</defs></svg>' +
    '<div class="L L-fx"><div class="fx-vig"></div><div class="fx-flash"></div></div>' +
    '<div class="L L-world"></div><div class="L L-hud"></div><div class="L L-dialogue"></div>' +
    '<div class="L L-title"></div><div class="L L-death"></div><div class="L L-menu"></div><div class="L L-modal"></div>' +
    '<div class="L L-top"><div class="toasts" role="status" aria-live="polite" aria-relevant="additions"></div></div>';
  const q = (s) => root.querySelector(s);
  const L = ui.L;
  L.fx = q('.L-fx'); L.flash = q('.fx-flash');
  L.world = q('.L-world'); L.hud = q('.L-hud'); L.dialogue = q('.L-dialogue');
  L.title = q('.L-title'); L.death = q('.L-death'); L.menu = q('.L-menu'); L.modal = q('.L-modal'); L.top = q('.L-top');
  toastBox = q('.toasts');
  setOp(L.flash, 0);

  installMenuStyle();
  buildHud();
  buildDialogue();
  buildTitle();
  buildDeath();
  bindModal();
  bindMenu();
  setShow(hud.fps, !!G.settings.showFps);
  ui.built = true;

  window.addEventListener('resize', () => {
    hud.miniS = 0;
    ui.vw = window.innerWidth || ui.vw; ui.vh = window.innerHeight || ui.vh;
  });
  window.addEventListener('touchstart', markTouch, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape' || G.mode === 'menu') return;     // in menu mode input.js reports Esc as intent.cancel
    if (modal.open || menu.id) { e.preventDefault(); onCancel(); }
  });
  // keep the page from scrolling or selecting while playing; scrollers inside menus opt back in through CSS
  root.addEventListener('contextmenu', (e) => { if (!e.target.closest('input,textarea')) e.preventDefault(); });
  bindLook((ctx && ctx.canvas) || document.getElementById('game-canvas'));
  bindEvents();

  try { ui.hasSave = !!core.getBootSave(); } catch (err) { ui.hasSave = false; }
  ui.touchOn = false;
  if (G.settings.touch === 'on') { ui.touchOn = true; root.classList.add('touch-on'); }
  setModeClass(G.mode);
  refreshTitle();
}

let lastErrAt = -10;
/** Frame step 10: runs in every mode and never throws. */
export function update(dt) {
  if (!ui.built) return;
  dt = dt > 0 ? Math.min(dt, 0.1) : 0;
  try { frame(dt); } catch (err) {
    if (ui.clock - lastErrAt > 2) { lastErrAt = ui.clock; console.error('[ui] update failed', err); }
  }
}
// Match preparing-world without re-entering title mode. Above projected
// labels, below the existing area banner, HUD and menus. Physics owns readiness.
let arrival = null;
// A dismissed chart never reclaims the screen, including on a look-only
// gesture which leaves stationary landing correction active.
const usedCharts = new WeakSet();
export let releaseArrivalChart = null;
function beginPendingChart(real) {
  const chart = real.arrivalChart;
  if (chart && real.arrivalPending && !usedCharts.has(chart))
    beginArrival({id:'Earth', name:real.arrivalName, coldChart:real.arrivalFromTitle});
}
let sphereModule;
function loadSphere() {
  return sphereModule ??= import('./space/planetMap.js').catch(() => { sphereModule = null; });
}
// Paint two soft banks once per arrival. Only their transforms move.
function arrivalCloud(side) {
  const cloud = document.createElement('canvas');
  cloud.className = 'arrival-cloud ' + side;
  cloud.width = 384;
  cloud.height = 640;
  cloud.setAttribute('aria-hidden','true');
  const ctx = cloud.getContext('2d');
  if (!ctx) return cloud;
  // Overlapping, sunlit shelves. Leave the inner edge transparent so two
  // independently moving banks can cross without a rectangular seam.
  for (let row=0;row<3;row++) {
    for (let y=-40;y<720;y+=48) {
      const r=55+Math.random()*44;
      const x=152-row*68+Math.abs(y-320)*.23+Math.random()*46;
      const puff=ctx.createRadialGradient(x-10,y-r*.38,0,x,y,r);
      puff.addColorStop(0,'#fff9e9');
      puff.addColorStop(.48,'#f1f7ff');
      puff.addColorStop(.72,'#cbdff3ee');
      puff.addColorStop(.88,'#98b5d08c');
      puff.addColorStop(1,'#89a6ca00');
      ctx.fillStyle=puff;
      ctx.fillRect(x-r,y-r,2*r,2*r);
    }
  }
  return cloud;
}
// Suppress gameplay only. The simulation, tile queue and render loop must
// keep advancing throughout the cover and the camera descent.
function lockMapTravel(state) {
  G.sys.mapTravelLocked = true;
  releaseVirtuals();
  const hud = ui.L.hud, wasInert = hud.inert;
  hud.inert = true;
  state.cover.style.pointerEvents = 'auto';
  state.abort.signal.addEventListener('abort', () => {
    hud.inert = wasInert;
    delete G.sys.mapTravelLocked;
  }, {once:true});
}
function endArrival() {
  if (!arrival) return;
  if (arrival.flight && G.sys.travelCamera === arrival.flight) delete G.sys.travelCamera;
  releaseArrivalChart = null;
  if (arrival.chart) clearTimeout(arrival.watchdog);
  arrival.abort.abort();
  arrival.cover.remove();
  arrival = null;
}
// Show the lightweight chart before local scenery setup or server admission.
// The ordinary departure event replaces it with the destination's own chart.
function prepareMapTravel(request) {
  if (!ui.L.world || G.mode !== 'play' || G.sys.enteringWorld) return;
  endArrival();
  const cover = document.createElement('div');
  cover.className = 'arrival-chart arrival-earth arrival-surface';
  cover.setAttribute('role', 'status');
  const label = document.createElement('strong');
  label.textContent = arrivalDestination(request);
  cover.append(document.createElement('b'), label);
  ui.L.world.after(cover);
  const state = arrival = {cover, preparing:true, real:G.sys.real, abort:new AbortController()};
  lockMapTravel(state);
  request.finish = () => { if (arrival === state) endArrival(); };
}
function travelStatus(value,flag = '') {
  const place = typeof value === 'string' ? worldLabel(value.trim()) : '';
  if (!place || place === 'Dropped pin' || place === t('map.pin','Dropped pin')) {
    return t('map.traveling','Traveling…');
  }
  return flag + t('map.travelingTo','Traveling to {place}…',{place});
}
function arrivalDestination(trip,real) {
  // During admission the player is still at the origin. Only use the
  // destination's own search result until the world has actually moved.
  const code = trip.region?.countryCode || real?.arrivalCountry;
  const flag = /^[A-Z]{2}$/.test(code) ?
    String.fromCodePoint(...Array.from(code,c => c.charCodeAt(0) + 127397)) + ' ' : '';
  const place = trip.name || real?.mapCity || trip.region?.display?.[0] || trip.region?.[0] || real?.fieldPlace;
  return travelStatus(place,flag);
}
function beginArrival(trip) {
  endArrival();
  if (!trip?.coldChart) clearAreaBanner();
  if (!trip || !ui.L.world || G.mode === 'title' || G.sys.enteringWorld) return;
  const {space,dream,id,lat=0,lon=0} = trip;
  const real = !space && !dream ? G.sys.real : null;
  if (!space && !dream && !real) return;
  const chart = id === 'Earth' && real?.arrivalChart;
  if (chart && (usedCharts.has(chart) || performance.now() >= chart.deadline)) return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const cover = document.createElement('div');
  cover.className = 'arrival-chart';
  cover.setAttribute('role','status');
  cover.setAttribute('aria-label',t('world.loadingScenery', 'Loading scenery…'));
  // Only real departures carry coordinates. Title, restore and reduced
  // motion retain the passive chart. Both paths share the landing deadline.
  function watchLanding(state) {
    if (trip.fromMap) lockMapTravel(state);
    usedCharts.add(chart);
    state.chart = chart;
    state.watchdog = setTimeout(() => {
      if (arrival === state) endArrival();
    }, Math.max(0,chart.deadline-performance.now()));
  }
  if (chart && (reduced || trip.coldChart || real.arrivalFromTitle ||
      !Number.isFinite(trip.lat) || !Number.isFinite(trip.lon))) {
    const label = document.createElement('strong');
    label.textContent = trip.fromMap ? arrivalDestination(trip,real) : cover.getAttribute('aria-label');
    cover.setAttribute('aria-label',label.textContent);
    cover.append(document.createElement('b'),label);
    watchLanding(arrival = {cover,real,trip,label,abort:new AbortController()});
    ui.L.world.after(cover);
    return;
  }
  const map = document.createElement('canvas');
  if (!real) map.width = map.height = 640;
  map.setAttribute('aria-hidden','true');
  const local = document.createElement('div');
  local.className = 'arrival-globe';
  local.append(map);
  if (!real) cover.append(local);
  const label = document.createElement('strong');
  if (real) {
    cover.classList.add('arrival-earth');
    // The chart can hold the UI update loop while scenery streams.
    // Give the beacon its destination before the first globe frame.
    label.textContent = arrivalDestination(trip,real);
    if (label.textContent) cover.setAttribute('aria-label',label.textContent);
    cover.append(arrivalCloud('west'),arrivalCloud('east'));
  }
  if (real || space && id) cover.classList.add('arrival-surface');
  cover.append(document.createElement('b'),label);
  const abort = new AbortController();
  const state = arrival = {cover,abort,trip,real,map,label,reduced,next:0,start:performance.now()};
  if (chart) {
    watchLanding(state);
    // main.js calls this only after a normal scene draw. Retire the gate,
    // keeping the same globe and clouds for the existing flight below.
    state.afterDraw = () => {
      if (arrival !== state) return;
      releaseArrivalChart = null;
      clearTimeout(state.watchdog);
      state.chart = null;
    };
  }
  if (!chart && trip.fromMap) lockMapTravel(state);
  ui.L.world.after(cover);
  if (!id || reduced) return;
  cover.classList.add('await-orbit');
  loadSphere().then(async module => {
    if (!module || state !== arrival) return;
    const orb = document.createElement('canvas');
    orb.width = orb.height = 448;
    orb.className = 'arrival-orb';
    orb.setAttribute('aria-hidden','true');
    if (!await module.arrivalSphere(orb,id,lat,lon,abort.signal)) return;
    if (state !== arrival || !cover.classList.contains('await-orbit') || state.fading) return;
    state.start = performance.now();
    cover.prepend(orb);
    cover.classList.add('from-orbit');
  }).catch(() => {}).finally(() => cover.classList.remove('await-orbit'));
}
function showArrivalScenery() {
  const real = !G.sys.space && G.sys.real;
  if (!arrival && real && G.mode === 'play') beginPendingChart(real);
  const a = arrival;
  if (!a || a.fading) return;
  if (a.preparing) {
    if (real !== a.real || G.mode !== 'play') endArrival();
    return;
  }
  // Locality can arrive while the chart is holding for scenery. Update
  // the visible and accessible destination before the chart's early return.
  if (a.real && a.real === real && !a.flight && (!a.chart || a.trip.fromMap)) {
    const title = arrivalDestination(a.trip,real);
    if (a.label.textContent !== title) a.label.textContent = title;
    if (a.cover.getAttribute('aria-label') !== title) a.cover.setAttribute('aria-label',title);
  }
  // A map pinch or drag can leave a final delta on the departure frame.
  // Discard only that camera sample. Movement and new gestures still skip.
  const cameraInput = a.sawFrame && (G.intent.lookX || G.intent.lookY || G.intent.zoom);
  a.sawFrame = true;
  if (a.chart) {
    if (a.trip.fromMap) {
      // The map journey owns its cover independently of the transient
      // foot correction. Never release on look, movement or menu input.
      if (G.mode !== 'play' || real !== a.real || real.underwater ||
          performance.now() >= a.chart.deadline) return endArrival();
      releaseArrivalChart = real.arrivalPending ? null : (a.afterDraw || endArrival);
      return;
    }
    const it = G.intent, p = G.player;
    if (G.mode !== 'play' || real !== a.real ||
        performance.now() >= a.chart.deadline || real.underwater || G.sys.world?.indoorCamera ||
        p.moving || p.ride || p.deck || p.seat || p.climb?.on || !p.grounded ||
        it.moveX || it.moveZ || it.jump || it.attack || it.dash || cameraInput || it.interact)
      return endArrival();
    // A stationary map trip can lose its physics wait on a tiny correction.
    // Only retain the existing cover while that local grid is unpublished.
    if (!real.arrivalPending && a.chart.mapGradePending) {
      if (!a.gradeUntil) {
        const now = performance.now();
        a.gradeUntil = Math.min(a.chart.deadline,now+1200);
        clearTimeout(a.watchdog);
        a.watchdog = setTimeout(() => {
          if (arrival === a) endArrival();
        },a.gradeUntil-now);
      }
      if (performance.now() >= a.gradeUntil) return endArrival();
      releaseArrivalChart = null;
      return;
    }
    if (real.arrivalChart !== a.chart &&
        (real.arrivalChart || (!a.gradeUntil && !(a.afterDraw && a.chart.mapSettledHere)))) return endArrival();
    releaseArrivalChart = real.arrivalPending ? null : (a.afterDraw || endArrival);
    return;
  }
  const {trip,cover,map,label,reduced} = a;
  const {space,dream,name} = trip;
  if ((space && space !== G.sys.space) || (a.real && real !== a.real) || G.mode === 'title') return endArrival();
  const now = performance.now();
  const pending = a.real ? real.arrivalPending : trip.pending?.();
  // Keep accepting a late globe while the terrain is still loading.
  // Once the destination is ready, never wait on the globe alone past 1.2s.
  if ((!a.real || !pending) && now-a.start > 1200) cover.classList.remove('await-orbit');
  if (!a.real) {
    const title = travelStatus(name);
    if (cover.getAttribute('aria-label') !== title) cover.setAttribute('aria-label',title);
    if (label.textContent !== title) label.textContent = title;
  }
  if (a.real) {
    if (G.mode !== 'play' || G.sys.space) return endArrival();
    if (a.flight) {
      if (a.flight.done || now-a.flight.start > 8000 || reduced) endArrival();
      return;
    }
    if (pending) return;
    if (reduced || (!trip.fromMap && (G.player.moving || cameraInput)) ||
        real.underwater || G.sys.world?.indoorCamera || G.player.ride || G.player.deck) return endArrival();
    // Even a cached destination needs a painted loading cue. The first
    // update can occur in the same long task as the destination change.
    a.firstFrame ??= now;
    if (trip.fromMap) {
      // Paint the cover once without waiting for optional globe art.
      if (now === a.firstFrame) return;
      cover.classList.remove('await-orbit');
    } else if (now-a.firstFrame < 450 || cover.classList.contains('await-orbit') ||
        (cover.classList.contains('from-orbit') && now-a.start < 450)) return;
    // The next normal camera update frames the actual streamed buildings.
    // Clouds screen the change of lens, then reveal the live render.
    a.flight = G.sys.travelCamera = {world:real,start:now,elapsed:0,mapTrip:!!trip.fromMap};
    cover.classList.add('arrival-ready');
    return;
  }
  if (now >= a.next || a.pending !== pending) {
    a.pending = pending;
    a.next = now + (space ? 250 : 750);
    const ctx = map.getContext('2d'), S = map.width;
    if (ctx && space) space.mini(ctx,S);
    else if (ctx && dream) {
      const {x,z} = G.player.pos;
      const src = call('world','getMapCanvas');
      const ppm = S / 600;
      if (src) ctx.drawImage(src,S/2-(x+C.WORLD_HALF)*ppm,S/2-(z+C.WORLD_HALF)*ppm,C.WORLD_SIZE*ppm,C.WORLD_SIZE*ppm);
      G.sys.earth.mini(ctx,S,ppm,-Math.PI);
    }
  }
  if (pending) return;
  if (!a.drawn) { a.drawn = true; return; }
  if (reduced || !cover.animate || G.player.moving || G.mode !== 'play') return endArrival();
  if (now-a.start < (dream ? 1250 : 2800)) return;
  a.fading = true;
  cover.animate([{opacity:1},{opacity:0}],{duration:400,easing:'ease-in-out',fill:'forwards'}).onfinish = () => {
    if (arrival === a) endArrival();
  };
}

function frame(dt) {
  ui.clock += dt; ui.frame++;
  const it = G.intent, mode = G.mode;
  floatBudget = 10;

  // --- menu keys (M, C, B, J, I / Start) and cancel
  const forging = !!(G.sys.forgeUi && G.sys.forgeUi.isOpen()) || !!(G.sys.craft && G.sys.craft.isOpen()), want = forging ? null : it.menu;
  if (want && MENU_META[want] && !modal.open) {
    if (mode === 'play') openMenu(want);
    else if (mode === 'menu' && menu.id) {
      if (want === menu.id || want === 'pause') closeMenu();
      else if (QUICK_MENUS.includes(menu.id) || menu.id === 'pause') { click(); openMenu(want); }
    }
  }
  if (!forging && it.cancel && (mode === 'menu' || modal.open || (menu.id && !want))) onCancel();
  if (menu.pending && G.mode === 'play') { const p = menu.pending; menu.pending = null; openMenu(p.id, p.arg); }
  if (menu.pending && (G.mode === 'title' || G.mode === 'dead')) menu.pending = null;

  // --- Enter or gamepad A on the title and after a defeat (input.js leaves Enter to a focused button)
  ui.deadT = mode === 'dead' ? (ui.deadT || 0) + dt : 0;
  if (it.confirm && !it.interact && !modal.open && !menu.id) {
    if (mode === 'dead' && ui.deadT > 0.6) ui.L.death.querySelector('button').click();
    else if (mode === 'title') { const b = title.btns && title.btns.querySelector('button[data-act]'); if (b) b.click(); }
  }

  showArrivalScenery();
  const now = G.mode;
  if (dlg.relock && now !== 'dialogue') {
    dlg.relock = false;
    if (now === 'play') call('input', 'requestPointerLock');
  }
  if (now === 'play') {
    updateHud(dt);
    if (!G.sys.space) updateWorldLayer(dt);
    updateFeed(dt);
    updateBanners(dt);
  } else if (now === 'dialogue') {
    updateDialogue(dt);
    if (!G.sys.space) updateWorldLayer(dt);
  } else if (now === 'title') updateTitle(dt);
  if (menu.id && menu.dirty) renderMenuBody(false);
  updateToasts(dt);

  // --- screen flash (opacity only)
  const f = hud.flash;
  if (f.t > 0) { f.t -= dt; setOp(ui.L.flash, f.t > 0 ? Math.round(f.alpha * (f.t / f.dur) * 50) / 50 : 0); }
  // --- save mark
  if (hud.saveT > 0) { hud.saveT -= dt; if (hud.saveT <= 0) hud.save.classList.remove('on'); }
  // --- FPS (twice a second)
  if (G.settings.showFps) {
    // Simulation time is capped during stalls. Measure elapsed wall time here.
    const now = performance.now();
    if (!hud.fpsT) hud.fpsT = now;
    else hud.fpsN++;
    const elapsed = now - hud.fpsT;
    if (elapsed >= 1000) {
      setTxt(hud.fps, Math.round(1000 * hud.fpsN / elapsed) + ' fps');
      hud.fpsN = 0; hud.fpsT = now;
    }
  } else {
    hud.fpsN = hud.fpsT = 0;
  }
}

