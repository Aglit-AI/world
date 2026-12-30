// raise/ui.js: the four pieces with their keys, how much wood is left, why a spot will not do, and the thumb buttons (RAISE.md).
import { MATS, NAMES } from './rules.js';
const CSS = `
.rs-box{position:absolute;right:1.4em;bottom:8.6em;display:none;color:#fff6df;font:500 1em/1.2 var(--f-body,sans-serif);text-shadow:0 1px 3px rgba(12,8,24,.95),0 0 8px rgba(12,8,24,.7);pointer-events:none;z-index:6;text-align:right}
.rs-on .rs-box{display:block}.rs-list{display:grid;grid-template-columns:repeat(4,4.6em);justify-content:end}
.rs-row{display:flex;flex-direction:column;align-items:center;gap:.22em;opacity:.8;transition:opacity .12s,transform .12s}.rs-row.on{opacity:1;transform:translateY(-.35em)}
.rs-row svg{width:2.7em;height:2.7em;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round;filter:drop-shadow(0 1px 2px rgba(12,8,24,.9))}.rs-row.on svg,.rs-row.on b{color:#ffd98a}
.rs-row b{font:700 1.05em/1 var(--f-display,serif)}.rs-row kbd{margin:0!important}
.rs-wood{margin:0 .3em .9em 0;font-weight:600;font-size:1.05em;display:flex;justify-content:flex-end;gap:.9em}.rs-wood span{opacity:.75}.rs-wood .on{opacity:1;font-weight:800;color:#ffd98a}.rs-wood .low{color:#ff9d86}
.rs-keys{display:grid;grid-template-columns:repeat(3,auto);justify-content:end;gap:.55em 1.1em;text-align:left;margin:.8em .3em 0 0;font-size:.95em;white-space:nowrap}.rs-box kbd{margin-right:.35em}
.rs-why{position:absolute;left:50%;top:62%;transform:translateX(-50%);display:none;color:#ffcabd;font:600 1.02em/1.2 var(--f-body,sans-serif);text-shadow:0 1px 3px rgba(12,8,24,.95),0 0 9px rgba(12,8,24,.6);pointer-events:none;z-index:6;white-space:nowrap}
.rs-on .rs-why.on{display:block}.rs-why.worn{color:#ffe2a4}
.rs-b,.rs-have{display:none}html.tc-on.rs-on .rs-box{display:none}html.tc-on.rs-on .rs-b{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font:600 11px/1 var(--f-body,sans-serif);touch-action:none}
.rs-b svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round}.rs-b.on{background:#ffd98a!important;color:#2a2140!important}
html.tc-on.rs-on .rs-have{display:block;position:absolute;left:50%;top:46%;transform:translateX(-50%);white-space:nowrap;font:700 15px/1 var(--f-body,sans-serif);color:#fff6df;text-shadow:0 1px 3px #0c0818,0 0 8px #0c0818;z-index:6;pointer-events:none}
html.rs-on .tc-b:not(.tc-attack,.tc-jump,.tc-dash,.tc-fly,.tc-drop,.rs-b){display:none!important}`;
const ICON = ['<path d="M4 4h16v16H4zM4 8h16M9.300 8v12M14.700 8v12"/>', '<path d="M2 14 11 9l11 4-9 6zM2 14v2l11 5v-2M13 21l9-6v-2M7 11.300l10 4.500"/>', '<path d="M3 20h18V6zM8 20v-3M13 20v-7M3 20 21 6M17 20V9"/>', '<path d="M2 17 8 7h12l2 10zM8 7l3 10M20 7l-3 10M5 12h16"/>'];
let box = null, rows = [], wood = null, whyEl = null, act = null, tb = [], tw = null, mb = null, sig = '';
const svg = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + '</svg>', el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
/** act: { pick(k), turn(), off(), done() } · name: what is written on the key that opens this */
export function init(does, name) {
  act = does;
  const root = document.querySelector('#ui-root .L-hud') || document.getElementById('ui-root'); if (!root) return; const st = el('style'); st.textContent = CSS; document.head.append(st);
  box = el('div', 'rs-box'); wood = el('div', 'rs-wood'); const list = el('div', 'rs-list'); box.append(wood, list); NAMES.forEach((n, k) => { const r = el('div', 'rs-row'); r.append(el('b', '', n)); r.insertAdjacentHTML('beforeend', svg(k)); r.append(el('kbd', '', String(k + 1))); rows.push(r); list.append(r); });
  const keys = el('div', 'rs-keys'); for (const [k, t] of [['Click', 'Build'], ['R', 'Turn'], ['F', 'Open a gap'], ['E', 'Mend'], ['X', 'Take down'], [name, 'Done']]) { const s = el('span'); s.append(el('kbd', '', k), t); keys.append(s); } box.append(keys);
  whyEl = el('div', 'rs-why'); tw = el('div', 'rs-have'); root.append(box, whyEl, tw);
}
// Thumb buttons in the pad of src/mechanics/controls/touch.js, which is built when the game is first touched: centre from the right and bottom, lying (lx, ly) and upright (px, py), and size.
const SPOTS = [[230, 38, 156, 154, 44], [228, 94, 98, 222, 44], [178, 152, 100, 166, 48], [284, 38, 44, 240, 48], [122, 38, 118, 40, 54], [116, 102, 112, 104, 54], [284, 94, 156, 262, 46], [340, 94, 172, 104, 46], [284, 150, 98, 276, 46], [340, 38, 44, 296, 46]];
function buttons() {
  const pad = tb.length ? null : document.querySelector('.tc-pad'); if (!pad) return; const does = [...NAMES.map((n, k) => [n, svg(k), () => act.pick(k)]), ['Turn', '', act.turn], ['Remove', '', act.off], ['Done', '', act.done], ['Wood', '', () => act.material()], ['Open', '', act.cutStart, act.cutEnd], ['Mend', '', act.mend]];
  does.forEach(([label, icon, fn, up], n) => { const b = el('button', 'tc-b rs-b'), s = SPOTS[n]; b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-label', label); ['--lx', '--ly', '--px', '--py', '--d'].forEach((v, i) => b.style.setProperty(v, s[i] + 'px')); b.innerHTML = icon; b.append(label);
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fn(); }); for (const t of up ? ['pointerup', 'pointercancel'] : []) b.addEventListener(t, up); pad.append(b); if (n < 4) tb.push(b); if (label === 'Wood') mb = b; });
}
export function show(on) { if (on) { buttons(); sig = ''; } document.documentElement.classList.toggle('rs-on', on); if (!on) sig = ''; }
/** have: what is left of each material, null where building is free · worn: what is said of a damaged piece one looks at */
export function state(kind, mat, have, cost, worn, why) {
  if (!box) return; const s = [kind, mat, have, worn, why].join('|'); if (s === sig) return; sig = s; rows.forEach((r, k) => r.classList.toggle('on', k === kind)); tb.forEach((r, k) => r.classList.toggle('on', k === kind));
  wood.textContent = ''; MATS.forEach((t, i) => { const e = el('span', i === mat ? 'on' : '', t.name + (have ? ' ' + have[i] : '')); if (have && have[i] < cost) e.classList.add('low'); if (i === mat) e.prepend(el('kbd', '', 'T')); wood.append(e); });
  tw.textContent = have ? MATS[mat].name + ' ' + have[mat] : ''; if (mb) { mb.lastChild.textContent = MATS[mat].name; } whyEl.textContent = why || worn; whyEl.classList.toggle('on', !!(why || worn)); whyEl.classList.toggle('worn', !why);
}
