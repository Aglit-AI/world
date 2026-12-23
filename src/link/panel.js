// =============================================================================
// Aglit World — link/panel.js
// What the player sees of The Creator link (LINK.md 4): a small tab in the own world, a plain yes before any link exists, the link
// shown once, then a strip that stays while connected with every change, Undo all and Disconnect. Everything is set as text.
// =============================================================================
import { G, on } from '../core.js';

let h = null, root = null, tab = null, box = null, strip = null, once = null, flashT = 0, open = false, note = '';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const btn = (text, fn, cls = '') => { const b = el('button', 'lk-btn ' + cls, text); b.type = 'button'; b.addEventListener('click', (e) => { e.stopPropagation(); fn(); }); return b; };
const state = () => h.status().state;

export function mount(hooks) {
  h = hooks; if (root) return;
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./link.css', import.meta.url).href; document.head.appendChild(css);
  root = el('div', 'lk'); root.setAttribute('aria-live', 'polite');
  for (const t of ['keydown', 'keyup', 'pointerdown', 'wheel']) root.addEventListener(t, (e) => e.stopPropagation());     // typing here never moves the hero
  tab = btn('The Creator', () => { open = !open; paint(); }, 'lk-tab');
  box = el('div', 'lk-box'); strip = el('div', 'lk-strip');
  root.append(strip, tab, box); document.body.appendChild(root);
  on('creator:inside', () => paint());
  paint();
}

/** Redraw from the link's state. note: one plain sentence to show once. */
export function paint(n) {
  if (!root) return; if (n) { note = n; open = true; }
  const s = state(), inside = !!(G.sys.homemade && G.sys.homemade.inside), live = s === 'on' || s === 'resuming';
  root.classList.toggle('lk-live', live);
  tab.hidden = !(inside || live) || !!once; tab.textContent = live ? 'The Creator is connected' : 'The Creator';
  drawStrip(s, live);
  if (once) return;
  box.hidden = !open || !(inside || live); box.replaceChildren(); if (box.hidden) return;
  if (live) drawLive(s); else if (s === 'opening') box.append(el('p', 'lk-p', 'Making a private link…')); else drawAsk();
  if (note) { box.append(el('p', 'lk-note', note)); note = ''; }
}
function drawAsk() {
  box.append(el('h3', 'lk-h', 'Let your own AI app work on this world'),
    el('p', 'lk-p', 'It will be able to shape land and water, place and move things, build houses, bring creatures, save designs, set the mood, and dress the hero and the slime.'),
    el('p', 'lk-p lk-dim', 'Nothing else: no other player, no saved files, nothing on this computer. You will see each change here and can undo them all at once.'));
  const row = el('div', 'lk-row'); row.append(btn('Make a private link', () => h.connect(), 'lk-go'), btn('Not now', () => { open = false; paint(); }));
  box.append(row);
  if (h.webmcp) box.append(el('p', 'lk-p lk-dim', 'This browser can also offer the tools to its own assistant while the link is on.'));
}
function drawLive(s) {
  const list = h.changes();
  box.append(el('h3', 'lk-h', s === 'on' ? 'Connected' : 'Reconnecting…'));
  if (!list.length) box.append(el('p', 'lk-p lk-dim', 'No changes yet.'));
  else { const ol = el('ol', 'lk-list'); for (const c of list.slice(-8)) { const li = el('li', c.undone ? 'lk-undone' : '', c.label); ol.append(li); } box.append(ol); if (list.length > 8) box.append(el('p', 'lk-p lk-dim', (list.length - 8) + ' earlier')); }
  const row = el('div', 'lk-row'), left = list.some((c) => !c.undone);
  const u = btn('Undo all', () => { const r = h.undoAll(); if (r.isError) paint(r.text); }); u.disabled = !left;
  row.append(u, btn('Disconnect', () => h.disconnect(), 'lk-stop')); box.append(row);
}
function drawStrip(s, live) {
  strip.hidden = !live; if (!live) return;
  const n = h.changes().filter((c) => !c.undone).length;
  if (!strip.querySelector('.lk-flash')) strip.replaceChildren(el('span', 'lk-dot'), el('span', 'lk-state', ''), el('span', 'lk-flash', ''));
  strip.querySelector('.lk-state').textContent = s === 'on' ? 'The Creator · ' + n + (n === 1 ? ' change' : ' changes') : 'The Creator · reconnecting';
}

/** The link, once. It leaves the page when the player closes this. */
export function showOnce(url) {
  if (!root) return; open = true; if (once) once.remove();
  const cmd = 'claude mcp add --transport http aglitica ' + url;
  once = el('div', 'lk-box lk-once');
  const field = (label, value) => { const w = el('div', 'lk-field'), i = el('input', 'lk-in'); i.readOnly = true; i.value = value; i.spellcheck = false; i.addEventListener('focus', () => i.select());
    const c = btn('Copy', () => copy(value, i, c)); w.append(el('label', 'lk-lab', label), i, c); return w; };
  once.append(el('h3', 'lk-h', 'Your private link'),
    el('p', 'lk-p', 'Add it to your AI app as an MCP server over HTTP. With Claude Code, run the command.'),
    field('Command', cmd), field('Link', url),
    el('p', 'lk-p lk-dim', 'It is shown only now. Whoever has it can change this world while this tab is open. Disconnect ends it.'));
  const row = el('div', 'lk-row'); row.append(btn('I have copied it', () => { once.remove(); once = null; paint(); }, 'lk-go')); once.append(row);
  box.hidden = true; root.append(once); paint();
}
function copy(text, input, b) {
  const ok = () => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1400); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, () => { input.focus(); input.select(); });
  else { input.focus(); input.select(); }
}
/** A short line on the strip each time The Creator changes something. */
export function flash(text) {
  if (!strip) return; paint(); const f = strip.querySelector('.lk-flash'); if (!f) return;
  f.textContent = text; strip.classList.add('lk-on'); clearTimeout(flashT); flashT = setTimeout(() => { strip.classList.remove('lk-on'); f.textContent = ''; }, 4000);
}
