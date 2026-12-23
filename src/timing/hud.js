// Timed defence: the row of keys beside the skills. Attack, Parry, Dodge and Jump with the key of the device in use, always there.
// The key that answers the next blow lights up in that blow's colour, and a ring on it closes in step with the sign on the enemy.
// On a touch screen the thumb buttons (src/touch.js) light up instead.
import { G } from '../core.js';
import { TUNE } from './rules.js';

const KEYS = {
  kbm: { attack: 'Click', parry: 'R', dodge: 'Shift', jump: 'Space' },
  gamepad: { attack: 'X', parry: 'LT', dodge: 'B', jump: 'A' },
};
const NAME = { attack: 'Attack', parry: 'Parry', dodge: 'Dodge', jump: 'Jump' };
const THUMB = { attack: 'attack', parry: 'parry', dodge: 'dash', jump: 'jump' };
const VIRTUAL = { attack: 'attack', dodge: 'sprint', jump: 'jump' };
const G2 = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const GLYPH = {
  attack: '<path d="M5 19 17 7"/><path d="M14 5h5v5"/><path d="M7 14l3 3"/>',
  parry: '<path d="M6 4v16M18 4v16"/><path d="M12 7.5l1.3 3.2 3.2 1.3-3.2 1.3L12 16.500l-1.300-3.200L7.500 12l3.200-1.300Z"/>',
  dodge: '<path d="M4 8h9M3 12h12M4 16h9"/><path d="M15 6l5 6-5 6"/>',
  jump: '<path d="M12 19V6"/><path d="M6.500 11.500 12 6l5.500 5.500"/><path d="M7 20h10"/>',
};
const CSS = `
.tm-keys{display:flex;gap:.5em;align-items:flex-end;margin-right:.35em;pointer-events:auto}
.touch-on .tm-keys,html.tc-on .tm-keys{display:none!important}
.tm-key{position:relative;width:3.1em;height:3.1em;padding:0!important;display:grid;place-items:center;color:#fff6df!important;background:rgba(18,14,30,.62)!important;border:1px solid rgba(255,238,205,.32)!important;border-radius:0!important;box-shadow:none!important;font-size:1em;cursor:pointer}
.tm-key svg{width:1.6em;height:1.6em}
.tm-key b{color:#fff6df;position:absolute;left:50%;bottom:calc(100% + .3em);transform:translateX(-50%);font:600 .8em/1 var(--f-body,sans-serif);white-space:nowrap;text-shadow:0 1px 3px #000,0 0 6px rgba(0,0,0,.7)}
.tm-key kbd{position:absolute;left:50%;bottom:-.75em;transform:translateX(-50%);white-space:nowrap}
.tm-key u,.tc-b .tm-u{position:absolute;inset:0;border:2px solid var(--tc,#ffd98a);transform:scale(var(--s,2));opacity:0;pointer-events:none;text-decoration:none}
.tm-parry[hidden],.tc-pad .tc-parry[hidden]{display:none!important}
.tm-parry{width:3.7em;height:3.7em;border-color:rgba(255,217,138,.7)!important}
.tm-hot{--tc:#ffd98a;border-color:var(--tc)!important;color:var(--tc)!important}
.tm-hot u,.tm-hot .tm-u{opacity:1!important}
.tm-hot.tm-dodge,.tm-hot.tc-dash{--tc:#ff7fb0}.tm-hot.tm-jump,.tm-hot.tc-jump{--tc:#5fd6e0}
.tm-now{background:var(--tc)!important;color:#1a1326!important}
.tm-open{--tc:#fff1c4;border-color:#fff1c4!important;background:rgba(255,200,90,.85)!important;color:#1a1326!important}
.tm-row{position:absolute;right:0;bottom:calc(100% + 1.7em);display:flex;gap:4px;align-items:center;opacity:0;transition:opacity .3s;font:600 .85em/1 var(--f-body,sans-serif);color:#ffe2a0;text-shadow:0 1px 3px #000;white-space:nowrap}
.tm-row.on{opacity:1}
.tm-row i{width:15px;height:5px;background:rgba(18,14,30,.6);box-shadow:0 0 0 1px rgba(255,226,160,.4)}
.tm-row i.lit{background:#ffc83a}.tm-row.full i.lit{background:#fff}
.touch-on .tm-row,html.tc-on .tm-row{position:fixed;right:auto;left:50%;bottom:auto;top:35%;transform:translateX(-50%)}
.tm-row b{margin-left:.4em}
`;
let box = null, row = null, btn = {}, dev = '', device = '', lit = null, rowSig = '', sayT = 0, sayText = '';

function build() {
  const br = document.querySelector('#ui-root .hud-br');
  if (!br) return false;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  box = document.createElement('div'); box.className = 'tm-keys';
  box.innerHTML = Object.keys(NAME).map((k) => '<button type="button" tabindex="-1" class="tm-key tm-' + k + '" data-k="' + k + '" aria-label="' + NAME[k] + '"><u></u>' + G2 + GLYPH[k] + '</svg><b>' + NAME[k] + '</b><kbd></kbd></button>').join('');
  row = document.createElement('div'); row.className = 'tm-row'; row.innerHTML = '<i></i>'.repeat(TUNE.finisherAt) + '<b></b>';
  br.prepend(box); br.append(row);
  for (const n of box.children) {
    btn[n.dataset.k] = n;
    n.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      e.preventDefault(); e.stopPropagation();
      const k = n.dataset.k, inp = G.sys.input;
      if (k === 'parry') { G.sys.timing.press(); return; }
      if (!inp || !inp.setVirtualButton) return;
      inp.setVirtualButton(VIRTUAL[k], true); setTimeout(() => inp.setVirtualButton(VIRTUAL[k], false), 70);
    });
  }
  return true;
}
/** The button of an answer on the device in use. */
function node(k) {
  if (device !== 'touch') return btn[k];
  const n = document.querySelector('.tc-pad .tc-' + THUMB[k]);
  if (n && !n.querySelector('.tm-u')) { const u = document.createElement('span'); u.className = 'tm-u'; n.append(u); }
  return n;
}
/** What to press, in words, for hints and the lesson. */
export function keyName(k) {
  if (device === 'touch') return k === 'parry' ? 'the Parry button' : k === 'dodge' ? 'Dodge' : k === 'jump' ? 'Jump' : 'the sword';
  if (device === 'gamepad') return KEYS.gamepad[k];
  return k === 'parry' ? 'R or the right mouse button' : k === 'attack' ? 'the left mouse button' : KEYS.kbm[k];
}
function clear() { if (lit) { lit.classList.remove('tm-hot', 'tm-now'); lit = null; } }
export function pressed() { const n = node('parry'); if (n && n.animate) n.animate([{ transform: 'scale(.88)' }, { transform: 'none' }], 160); }
export function parried(perfect, inRow) { if (inRow > 1) note(inRow + ' in a row'); }
export function dodged() {}
export function wrong() {}
export function countered(name) { note(name); }
function note(t) { sayText = t; sayT = 2.2; rowSig = ''; }

export function update(dt, list, st) {
  if (!box && !build()) return;
  const d = document.documentElement.classList.contains('tc-on') ? 'touch' : G.intent && G.intent.device === 'gamepad' ? 'gamepad' : 'kbm';
  if (d !== device) {
    clear(); device = d;
    if (KEYS[d]) for (const k in btn) btn[k].querySelector('kbd').textContent = KEYS[d][k];
  }
  const parry = node('parry');
  if (parry && parry.hidden === st.canParry) parry.hidden = !st.canParry;
  // the key that answers the next blow
  const th = list[0], n = th ? node(th.answer) : null;
  if (n !== lit) { clear(); lit = n; if (n) n.classList.add('tm-hot'); }
  if (n) {
    n.style.setProperty('--s', (1 + 1.1 * Math.min(1, th.inSec / TUNE.glintLead)).toFixed(3));
    n.classList.toggle('tm-now', th.inSec <= (th.answer === 'parry' ? st.parry : 0.2));
  }
  const at = node('attack');
  if (at) at.classList.toggle('tm-open', st.open || st.again);
  if (dev !== device) { dev = device; for (const k in btn) btn[k].classList.remove('tm-open'); }
  // marks towards the finisher, and how many in a row
  if (sayT > 0) sayT -= dt;
  const full = st.chain >= st.finisherAt, text = st.again || st.open ? (st.again ? 'Again: ' : full ? 'Finisher: ' : 'Counter: ') + (device === 'touch' ? 'Attack' : KEYS[device].attack) : sayT > 0 ? sayText : '';
  const sig = st.chain + text;
  if (sig !== rowSig) {
    rowSig = sig;
    for (let i = 0; i < st.finisherAt; i++) row.children[i].classList.toggle('lit', i < st.chain);
    row.lastChild.textContent = text;
    row.classList.toggle('on', st.chain > 0 || !!text); row.classList.toggle('full', full);
  }
}
