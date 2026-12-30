import { navigate } from '../../../../mechanics/controls/menu-keys.js';
// invent/panel.js — the workshop page (key 8, or the workbench): parts to take in hand, inventions to build again, and the lines and the oil
// bar shown while building and driving. It only shows what api (invent/index.js) tells it and calls back; it changes nothing itself.
import { G } from '../../../../core.js';
import { ITEMS } from '../../content/data.js';
import { PARTS } from './parts.js';
import { picture } from './look.js';

let api = null, root = null, say = null, oil = null, tools = null, tab = 'parts', sel = 0, sayKey = '', oilKey = '', toolKey = '';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (text, fn, on = true, cls = '') => { const b = el('button', cls, text); b.type = 'button'; b.disabled = !on; b.addEventListener('click', () => { fn(); draw(); }); return b; };
export const isOpen = () => !!root && !root.hidden;
export const priceOf = (list) => list.map(([id, n]) => n + ' ' + (ITEMS[id] ? ITEMS[id].name : id)).join(', ');

export function init(a) {
  api = a; const css = el('link'); css.rel = 'stylesheet'; css.href = new URL('./invent.css', import.meta.url).href; document.head.append(css);
  root = el('section'); root.id = 'invent'; root.hidden = true; root.setAttribute('aria-label', 'Workshop');
  for (const n of ['keydown', 'keyup', 'pointerdown', 'mousedown', 'wheel', 'touchstart']) root.addEventListener(n, (e) => { if (!n.startsWith('key')) e.stopPropagation(); }, { passive: true });
  say = el('div', 'iv-say'); say.hidden = true; oil = el('div', 'iv-oil'); oil.hidden = true; oil.append(el('i')); tools = el('div', 'iv-tools'); document.body.append(root, say, oil, tools);
  for (const event of ['pointerdown', 'mousedown', 'touchstart']) {
    say.addEventListener(event, (e) => e.stopPropagation(), { passive: true });
  }
  window.addEventListener('keydown', (e) => { if (!isOpen()) return; navigate(root,e); if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);
}
export function open(page) { if (!root) return; if (page==='own'||page==='parts') tab=page; root.hidden = false; document.body.classList.add('inventing'); G.uiHold = true; if (G.sys.input) G.sys.input.exitPointerLock(); draw(); }
export function close() { if (!isOpen()) return; root.hidden = true; document.body.classList.remove('inventing'); G.uiHold = false; }

function draw() {
  if (!isOpen()) return;
  const body = root.querySelector('.iv-body'), top = body ? body.scrollTop : 0, head = el('header'), main = el('div', 'iv-body'), foot = el('footer');
  head.append(el('h2', '', 'Workshop')); for (const [id, name] of [['parts', 'Parts'], ['own', 'Vehicles']]) { const b = button(name, () => { tab = id; }, true, tab === id ? 'on' : ''); head.append(b); }
  root.replaceChildren(head, main);
  if (tab === 'parts') { drawParts(main); root.append(about()); } else drawOwn(main);
  foot.append(button('Undo', () => api.undo(), api.canUndo()), button('Finish', () => { api.finish(); close(); }), button('Close', close)); root.append(foot); main.scrollTop = top;
}
function drawParts(main) {
  const grid = el('div', 'iv-parts');
  PARTS.forEach((p, k) => {
    const n = api.free(k), b = el('button', 'iv-part' + (k === sel ? ' on' : '') + (n ? '' : ' none')); b.type = 'button'; b.title = p.note; const c = el('canvas'), src = picture(api.renderer(), k); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0);
    b.append(c, el('b', '', '×'+n), el('span', '', p.name)); b.addEventListener('mouseenter', () => { if (sel !== k) { sel = k; pick(grid, k); } });
    b.addEventListener('click', () => { const again = sel === k && !matchMedia('(hover: none)').matches; sel = k; if (again && api.free(k)) take(k); else { pick(grid, k); } }); grid.append(b);
  });
  main.append(el('p','iv-how','Grab a part and set it down. Bring another close until the join lights up. E rotates, Q changes sides, F joins and X releases the stand.'),grid);
}
function pick(grid, k) { [...grid.children].forEach((b, i) => b.classList.toggle('on', i === k)); const a = root.querySelector('.iv-about'); if (a) a.replaceWith(about()); }
function take(k) { if (api.take(k)) close(); }
function about() {
  const p = PARTS[sel], d = el('div', 'iv-about'), r = el('div', 'iv-row'), n = api.free(sel);
  d.append(el('h3', '', p.name), el('p', '', p.note + (p.use ? ' Burns dwamp oil.' : ''))); r.append(button('Take in hand', () => take(sel), n > 0, 'main'), button('Make one: ' + priceOf(p.cost), () => api.make(sel), api.canMake(sel))); d.append(r); return d;
}
function drawOwn(main) {
  const list = el('div', 'iv-list'), line = (name, note, ...b) => { const l = el('div', 'iv-line'), s = el('span', '', name); if (note) s.append(el('small', '', note)); l.append(s, ...b); list.append(l); };
  const here = api.mine(), group = (t) => list.append(el('h3', '', t));
  list.append(el('p','iv-how','Build in a clear spot, then use the helm. Steer with WASD. Backspace rewinds your nearest invention up to four seconds.'));
  group('Exploration vehicles');
  for (const s of api.plans()) line(s.name, [s.use,s.short].filter(Boolean).join(' '), button(s.short ? 'Make parts and build' : 'Build', () => { if (api.build(s)) close(); }, s.can));
  if (here.length) line('Rewind motion','Within 30 m, without passengers or tow lines.', button('Rewind',()=>{ if(api.rewind()) close(); }));
  if (here.length) { group('In the world'); for (const m of here) line(m.name, m.note, button('Bring here', () => { api.bring(m.i); close(); }), button(m.on ? 'Only me' : 'Friends too', () => api.share(m.i, !m.on)), button('Save', () => api.save(m.i), m.canSave), button('Put away', () => api.home(m.i))); }
  const kept = api.saved(); if (kept.length) { group('Yours'); for (const s of kept) line(s.name, s.short || (s.away ? 'Put away' : 'Saved'), button(s.short ? 'Make parts and build' : 'Build', () => { if (api.build(s)) close(); }, s.can), button('Forget', () => api.forget(s))); }
  main.append(list);
}
/** The line at the bottom: a title and [[key, what it does, optional action]]. */
export function hint(title, keys) {
  const k = title === null ? '' : title + '|' + keys.map(([key, what, action]) => key + what + !!action).join('|'); if (k === sayKey) return; sayKey = k; say.hidden = !k; if (!k) return;
  say.replaceChildren(el('b', '', title));
  for (const [key, what, action] of keys) {
    const item = el(action ? 'button' : 'i');
    item.append(el('kbd', '', key), what);
    if (action) {
      item.type = 'button';
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        item.blur();
        if (!say.hidden && G.mode === 'play' && !G.uiHold && !isOpen()) action();
      });
    }
    say.append(item);
  }
  if (keys.some(row => row[2])) say.append(el('small', '', 'Esc / Left Alt · Free cursor'));
}
export function fuel(v, dry) { const k = v < 0 ? '' : Math.round(v * 100) + (dry ? 'd' : ''); if (k === oilKey) return; oilKey = k; oil.hidden = !k; if (k) { oil.firstChild.style.transform = 'scaleX(' + Math.round(v * 100) / 100 + ')'; oil.classList.toggle('low', dry || v < 0.2); } }
/** Thumb buttons on a touch screen: [[text, on(down)]]. A button that is held calls on(true), then on(false). */
export function thumbs(key, list) {
  if (key === toolKey) return; toolKey = key; tools.replaceChildren(); tools.classList.toggle('on', list.length > 0);
  for (const [text, on] of list) { const b = el('button', '', text); b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch { /* no capture */ } on(true); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, (e) => { e.stopPropagation(); on(false); }); tools.append(b); }
}
export const refresh = draw;
