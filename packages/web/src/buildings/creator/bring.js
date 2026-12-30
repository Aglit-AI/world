// =============================================================================
// World — creator/bring.js
// Bring: one searchable list of everything that can stand in the own world, and the tool that puts the chosen one down. Every press is one bundle for
// own.run and one undo step. Mouse, keys, pad and touch; joins the tending bar as a tool of the group 'things'.
// =============================================================================
import * as THREE from 'three';
import { G, heightAt, on } from '../../core.js';
import { WEATHER } from '../../worlds/dwamptopia/content/data.js';
import { WHY as LAND } from '../../worlds/dwamptopia/housing/home/plot.js';
import * as tend from '../../worlds/dwamptopia/housing/home/tend.js';
import { WHY, THEMES } from './doc.js';
import { kindOf } from './kinds.js';
import { dress, el, button, icon, shield } from './look.js';
import * as photo from './photo.js';

const TABS = [['things', 'Things'], ['homes', 'Homes'], ['company', 'Company'], ['mine', 'Mine'], ['scenes', 'Scenes'], ['sky', 'Sky']], SIZES = [0.5, 0.75, 1, 1.25, 1.5, 2], THEME = { village: 'Village', meadow: 'Meadow', highlands: 'Highlands', marsh: 'Marsh', badlands: 'Badlands', peak: 'Peak', crown: 'Crown' };
let own = null, home = null, sheet = null, body = null, find = null, tabs = null, meter = null, tab = 'things', text = '', held = null, ghost = null, scene = null, isOpen = false, turn = 0, again = null;

// ---------- the sheet ----------
export function init(api) {
  own = api.own; home = api.home; scene = api.ctx.scene; dress(); photo.init(api); sheet = shield(el('div', 'ow ow-panel')); sheet.id = 'own-bring'; sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Bring');
  const head = el('div', 'head'), x = button('', close, { ic: 'close', title: 'Close (Esc)' }); x.setAttribute('aria-label', 'Close'); head.append(el('h2', '', 'Bring'), x); const f = el('label', 'find'); find = el('input'); find.type = 'text'; find.maxLength = 60; find.placeholder = 'Search everything'; find.autocomplete = 'off'; find.spellcheck = false; find.setAttribute('aria-label', 'Search everything'); f.append(icon('find'), find); find.addEventListener('input', () => { text = find.value; paint(); });
  tabs = el('div', 'tabs'); body = el('div', 'body'); meter = el('div', 'meter'); sheet.append(head, f, tabs, body, meter); document.body.append(sheet); tend.registerTool(tool); on('creator:changed', () => { if (isOpen) { if (tab === 'mine' && !text) paint(); else if (tab === 'sky' && !text) paint(); count(); } }); on('mode:changed', () => { if (G.mode !== 'play') close(); });
}
export function open(t, q) { tend.use('bring'); if (t && TABS.some((p) => p[0] === t)) tab = t; if (q !== undefined || !isOpen) { text = String(q || '').slice(0, 60); find.value = text; } isOpen = true; sheet.hidden = false; document.body.classList.add('bringing'); tend.hush(); paint(); count(); if (G.intent.device !== 'touch' && !matchMedia('(pointer:coarse)').matches) (G.intent.device === 'gamepad' ? body.querySelector('button') || find : find).focus({ preventScroll: true }); }
export function close() { if (!isOpen) return; isOpen = false; sheet.hidden = true; document.body.classList.remove('bringing'); photo.drop(); if (sheet.contains(document.activeElement)) document.activeElement.blur(); }
const wide = () => innerWidth >= 900;
function paint() {
  photo.drop(); tabs.textContent = ''; const any = !!text.trim(); for (const [id, name] of TABS) { if (id === 'homes' && !home.part('house')) continue; const b = button(name, () => { tab = id; text = find.value = ''; paint(); }); b.setAttribute('aria-pressed', String(!any && id === tab)); tabs.append(b); }
  body.textContent = ''; body.scrollTop = 0; if (!any && tab === 'sky') { sky(); return; } const l = any ? own.search(text) : own.entries().filter((e) => e.tab === tab); if (!l.length) { body.append(el('p', 'note', any ? 'Nothing here is called that.' + (own.has('panel') ? ' The Creator can shape new things when an assistant is connected.' : '') : 'Shapes you have brought or were given are kept here.')); return; }
  const by = new Map(); for (const e of l) { let g = by.get(e.group); if (!g) { body.append(el('h3', '', e.group)); g = el('div', 'grid'); body.append(g); by.set(e.group, g); } g.append(card(e)); }
}
function card(e) {
  const b = el('button', 'card'), i = el('i'); b.type = 'button'; b.dataset.entry = e.id; b.setAttribute('aria-pressed', String(!!held && held.id === e.id)); const put = (u) => { i.style.backgroundImage = 'url(' + u + ')'; i.textContent = ''; }, u = e.kind === 'scene' || e.kind === 'home' ? null : photo.face(e, put); if (u) put(u); else i.append(icon(e.kind === 'creature' ? 'creature' : e.kind === 'scene' || e.kind === 'home' ? 'scene' : 'design')); b.append(i, el('span', '', e.name)); b.title = e.name;
  b.addEventListener('click', () => { hold(e); }); return b;
}
function count() { const b = own.budget(); meter.textContent = ''; for (const [k, n] of [['things', 'Things'], ['creatures', 'Company'], ['lights', 'Lights']]) { const s = el('span', '', n + ' ' + b[k][0] + ' / ' + b[k][1]), l = el('b'), i = el('i'); let part = b[k][0] / b[k][1]; if (k === 'creatures') part = Math.max(part, b.draws[0] / b.draws[1]); i.style.transform = 'scaleX(' + Math.min(1, part) + ')'; l.append(i); s.append(l); meter.append(s); } }
const change = (label, op) => { const r = own.run({ label, by: 'hand', ops: [op] }); if (!r.ok && r.reason) tend.say(r.reason, true); return r; };
const clock = (h) => String(Math.floor(h)).padStart(2, '0') + ':' + (h % 1 ? '30' : '00');
function sky() {
  const m = own.doc.mood, s = own.doc.music, row = (title, l, now, pick) => { body.append(el('h3', '', title)); const r = el('div', 'row'); for (const [v, name] of l) { const b = button(name, () => pick(v)); b.setAttribute('aria-pressed', String(now === v)); r.append(b); } body.append(r); };
  const h = el('h3', '', 'Hour: ' + (m.hour === null ? 'as on the island' : clock(m.hour))), i = el('input'); i.type = 'range'; i.min = 0; i.max = 23.5; i.step = 0.5; i.value = m.hour === null ? Math.round(G.time.hours * 2) / 2 % 24 : m.hour; i.setAttribute('aria-label', 'Hour'); i.addEventListener('input', () => { h.textContent = 'Hour: ' + clock(Number(i.value)); }); i.addEventListener('change', () => change('the hour', { t: 'mood', v: { hour: Number(i.value) } })); body.append(h, i); if (m.hour !== null) body.append(button('As on the island', () => change('the hour', { t: 'mood', v: { hour: null } })));
  row('Weather', [[null, 'As on the island'], ...Object.values(WEATHER).map((w) => [w.id, w.name])], m.weather, (v) => change('the weather', { t: 'mood', v: { weather: v } })); row('Music', [[null, 'As on the island'], ...THEMES.map((t) => ['game:' + t, THEME[t] || t]), ['silence', 'Silence']], s.always, (v) => change('the music', { t: 'music', v: { always: v } }));
  body.append(el('p', 'note', 'Only your world shows this. The island keeps its own day and weather.'));
}

// ---------- the thing in the hand ----------
export function hold(e, opts = {}) {
  if (e.kind === 'item') { const d = home.part('decor'); if (d && d.choose) { letGo(); close(); d.choose(e.type, opts); tend.hush(); return; } }      // colours, walls and tables: the Furnish tool knows them
  letGo(); held = e; tend.use('bring'); tend.hush(); again = opts.done || null; turn = opts.rot ?? 0; spun = opts.rot !== undefined; ghost = photo.figure(e); if (ghost) { ghost.obj.visible = false; scene.add(ghost.obj); } const k = e.kind === 'creature' ? kindOf(e.ref) : null; tool.options = k && k.spar ? [{ label: 'Calm', swatch: '#8fd08a' }, { label: 'Spar', swatch: '#e8432e' }] : null; tool.sizes = e.kind === 'scene' || e.kind === 'home' ? null : k ? (k.solo ? null : SIZES.slice(1, 5)) : fixed(e) ? null : SIZES;
  if (tool.sizes) tend.setSize(tool.sizes.includes(opts.size) ? opts.size : 1); tool.hint = G.intent.device === 'touch' ? 'Tap where it should stand.' : G.intent.device === 'gamepad' ? 'A puts it down, Y turns it, B puts it away.' : 'Click to put it down. R turns it, J and K resize it, Esc puts it away.'; for (const c of sheet.querySelectorAll('.card')) c.setAttribute('aria-pressed', String(c.dataset.entry === e.id)); if (!wide()) close(); else if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); tend.refresh(); tend.say(tool.hint, false);
}
const fixed = (e) => { const q = e.type === undefined ? null : own.itemOf(e.type); return !!(q && q.fixed); };
export function letGo() { if (ghost) { ghost.obj.removeFromParent(); ghost.free(); ghost = null; } held = null; again = null; tool.options = null; tool.sizes = null; if (sheet) for (const c of sheet.querySelectorAll('.card[aria-pressed=true]')) c.setAttribute('aria-pressed', 'false'); }
const x4 = (e) => Math.round(e.x * 4), z4 = (e) => Math.round(e.z * 4), size = (e) => (held.kind === 'creature' && e.opt === 1 && tool.options ? 1 : tool.sizes ? e.size || 1 : 1);
const reach = (e) => { const s = size(e); if (held.kind === 'scene') return 6; if (held.kind === 'home') return 0.6; if (held.kind === 'creature') return Math.max(0.5, kindOf(held.ref).r * s); const o = own.shapeOf(held); return o ? Math.max(0.45, (own.facts(o).reach || 0.5) * s) : 0.8; };
function why(e) {
  if (!held) return null; if (e.x < 0.5 || e.z < 0.5 || e.x > 59.5 || e.z > 71.5) return WHY.place; const b = own.budget(), c = held.kind === 'creature'; if (held.kind === 'home') return null; if (c && held.ref === 'veyrhowl' && own.doc.creatures.some((r) => r[1] === 'veyrhowl')) return WHY.giant; if (c && (b.creatures[0] >= b.creatures[1] || b.draws[0] + kindOf(held.ref).draws > b.draws[1])) return WHY.company; if (!c && b.things[0] >= b.things[1]) return WHY.things; if (c && home.waterAt(e.wx, e.wz) > 0.35) return LAND.water; return null;
}
const tool = {
  id: 'bring', group: 'things', key: 'Slash', label: 'Bring', icon: '<path d="M4 13v7h16v-7" fill="#ffc83a"/><path d="M4 13l3-4h10l3 4M12 2v9M8.5 7.5 12 11l3.500-3.500"/>', hint: 'Choose something from the list.', own: true, sizes: null, size: 1, options: null, ring: true,
  sizeLabel: (s) => (s === 1 ? 'Normal size' : Math.round(s * 100) + ' %'), radius: (e) => (held ? reach(e) : 0.4), bad: (e) => why(e), enter() { if (!held && !isOpen) open(); }, leave() { letGo(); close(); }, turn(d) { spun = true; turn = (turn + d * (held && held.kind === 'home' ? 4 : 1) + 16) % 16; },
  preview: (e) => (held && held.kind === 'home' ? own.opsFor(held, x4(e), z4(e), { rot: face(e) })[0] : null),
  down() {}, cancel() {}, up(e) {
    if (!held) { if (!isOpen) open(); return; } if (!e.hit) return; const w = why(e); if (w) { tend.say(w, true); return; } const h = held, s = Math.round(size(e) * 4), r = own.run({ label: h.name, by: 'hand', ops: own.opsFor(h, x4(e), z4(e), { rot: face(e), size4: s, manner: tool.options && e.opt === 1 ? 1 : 0 }) }); if (!r.ok) { tend.say(r.reason || WHY.unknown, true); return; } pop = 0.18; count(); if (again) { const f = again; letGo(); f(); } else if (h.kind === 'home' || h.ref === 'veyrhowl') { letGo(); tend.refresh(); tend.say(h.name + ' is here. Z takes it back.', false); }
  },
  back() { if (held) { const f = again; letGo(); if (f) f(); else if (!isOpen && !wide()) open(); tend.refresh(); return true; } if (isOpen) { close(); return true; } return false; },
  take(ev) { if ((ev.code === 'Slash' || ev.key === '/') && ev.target !== find) { ev.preventDefault(); if (isOpen) find.focus(); else open(); return true; } if (!sheet.contains(ev.target)) return false; if (/^Arrow/.test(ev.code) && ev.target.type !== 'range') { if (ev.target === find && ev.code !== 'ArrowDown') return true; ev.preventDefault(); go(ev.code.slice(5).toLowerCase()); return true; } if (ev.code === 'Enter' && ev.target === find) { ev.preventDefault(); const b = body.querySelector('.card'); if (b) b.click(); return true; } return ev.target.tagName === 'INPUT'; },
  pad(gp, edge) { if (!isOpen) { if (edge(2)) { open(); return true; } return false; } if (held) return false; if (edge(12)) go('up'); if (edge(13)) go('down'); if (edge(14)) go('left'); if (edge(15)) go('right'); if (edge(4)) stepTab(-1); if (edge(5)) stepTab(1); if (edge(0)) { const b = document.activeElement; if (sheet.contains(b) && b.click) b.click(); } if (edge(1)) close(); return true; },
  panel(p) { const r = el('div', 'own-tools'); r.append(el('span', 'what', held ? 'In hand: ' + held.name : 'Nothing in hand')); const a = el('button', '', isOpen ? 'Close the list' : 'Open the list'); a.type = 'button'; a.addEventListener('click', () => { a.blur(); if (isOpen) close(); else open(); tend.refresh(); }); r.append(a); if (held) { const t = el('button', '', 'Turn'), q = el('button', '', 'Put away'); t.type = q.type = 'button'; t.addEventListener('click', () => { t.blur(); tool.turn(1); }); q.addEventListener('click', () => { q.blur(); tool.back(); tend.refresh(); }); r.append(t, q); } p.append(r); },
  update(e, dt) {
    photo.work(); if (!ghost) return; const o = ghost.obj; o.visible = e.hit; if (!e.hit) return; pop = Math.max(0, pop - dt); bobT += dt; const s = size(e) * (1 - pop * 1.2); o.position.set(x4(e) / 4 + home.X0, heightAt(x4(e) / 4 + home.X0, z4(e) / 4 + home.Z0) + 0.12 + Math.sin(bobT * 4) * 0.04 + (held.kind === 'creature' ? kindOf(held.ref).hover : 0), z4(e) / 4 + home.Z0); o.rotation.y = turn * Math.PI / 8; o.scale.setScalar(s * (held.ref === 'slime' ? 1.25 : 1));
  },
};
let pop = 0, bobT = 0, spun = false;                                          // spun: the player turned what is in hand
/** A house in hand turns its front door to the camera until the player turns it; everything else keeps its turn. */
function face(e) { if (!held || held.kind !== 'home' || spun) return turn; const c = G.three.camera.position; return (turn = ((Math.round(Math.atan2(c.x - home.X0 - x4(e) / 4, c.z - home.Z0 - z4(e) / 4) / (Math.PI / 2)) % 4 + 4) % 4) * 4); }
function stepTab(d) { const l = TABS.filter((t) => t[0] !== 'homes' || home.part('house')), i = l.findIndex((t) => t[0] === tab); tab = l[(i + d + l.length) % l.length][0]; text = find.value = ''; paint(); const b = body.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
/** Move the focus to the nearest button in a direction. */
function go(dir) {
  const l = [...sheet.querySelectorAll('button,input')].filter((b) => b.offsetParent !== null), a = document.activeElement; if (!l.includes(a)) { (body.querySelector('button') || l[0]).focus(); return; } const r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let best = null, bd = 1e9;
  for (const b of l) { if (b === a) continue; const q = b.getBoundingClientRect(), dx = q.left + q.width / 2 - cx, dy = q.top + q.height / 2 - cy, along = dir === 'left' ? -dx : dir === 'right' ? dx : dir === 'up' ? -dy : dy, side = dir === 'left' || dir === 'right' ? Math.abs(dy) : Math.abs(dx); if (along < 6) continue; const d = along + side * 2.2; if (d < bd) { bd = d; best = b; } } if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest' }); }
}
export function update() { if (isOpen && !home.tending) close(); }
export const status = () => ({ open: isOpen, tab, text, held: held && held.id, turn, photos: photo.status() });
