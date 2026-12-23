// Title account step (Start). Shown under the title buttons only for a signed-in player.
//  - No name yet: choose a main name; the server adds the tag and checks it.
//  - Named, and this browser has a journey the account could take: ask, never assume.
//  - Named, no journey and nothing to bring: start one.
//  - Always: sign out.
// Joining or signing out reloads, so save sync starts clean. "Play as" waits until the
// name and journey are settled. The helpers and their rules live in src/account.js.
import { G } from '../core.js';
import { account, setName, linkJourney, startSeparateJourney, signOut } from '../account.js';

const CSS = `
.ta-box{width:min(340px,92vw);box-sizing:border-box;margin:10px auto 0;padding:12px 14px;background:rgba(12,10,24,.88);
  border:1px solid rgba(255,248,234,.16);border-radius:2px;color:#fff8ea;font:500 15px/1.35 var(--f-body);text-align:left}
.ta-box p{margin:0 0 8px}
.ta-who{font:700 20px/1.2 var(--f-body)}
.ta-who small{font-size:.66em;font-weight:500;opacity:.55;margin-left:1px}
.ta-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}
.ta-box input{flex:1;min-width:0;padding:7px 9px;background:rgba(0,0,0,.45);color:#fff8ea;border:1px solid rgba(255,248,234,.25);
  border-radius:2px;font:500 16px var(--f-body)}
.ta-box button{padding:7px 12px;background:rgba(255,248,234,.08);color:#fff8ea;border:1px solid rgba(255,248,234,.28);
  border-radius:2px;font:600 14px var(--f-body);cursor:pointer}
.ta-box button.ta-main{border-color:rgba(240,196,96,.7)}
.ta-box button:disabled{opacity:.5;cursor:default}
.ta-msg{min-height:1.2em;margin-top:6px;font-size:13px;color:#ffc9a8}
.ta-out{background:none!important;border:0!important;padding:4px 0!important;opacity:.6;text-decoration:underline}
`;

const S = { box: null, key: '', busy: false, msg: '' };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Which step the signed-in player is on; '' when nothing needs asking. */
export function step() {
  if (account.state !== 'in') return '';
  if (!account.main) return 'name';
  if (account.journey) return 'ready';
  return account.canLink ? 'link' : 'fresh';
}

function who() {
  return '<div class="ta-who">' + esc(account.main || '') + (account.tag ? '<small>#' + esc(account.tag) + '</small>' : '') + '</div>';
}

function render() {
  const s = step();
  const key = s + '|' + account.main + '|' + account.tag + '|' + S.busy + '|' + S.msg;
  if (key === S.key) return;
  S.key = key;
  const b = S.busy ? ' disabled' : '';
  let html = '';
  if (s === 'name') {
    html = '<p>Choose the name other players will see. You get a tag after it, so it can be shared.</p>' +
      '<div class="ta-row"><input class="ta-name" maxlength="16" placeholder="3 to 16 letters or digits" autocomplete="off" spellcheck="false"' + b + '>' +
      '<button class="ta-main" data-ta="name"' + b + '>Keep name</button></div>';
  } else if (s === 'link') {
    html = who() + '<p>This browser has a journey that is not on your account yet. Bring it along, or start a separate one? The other stays where it is.</p>' +
      '<div class="ta-row"><button class="ta-main" data-ta="link"' + b + '>Bring this journey</button>' +
      '<button data-ta="fresh"' + b + '>Start a separate journey</button></div>';
  } else if (s === 'fresh') {
    html = who() + '<p>Your account has no journey yet.</p>' +
      '<div class="ta-row"><button class="ta-main" data-ta="fresh"' + b + '>Start a journey</button></div>';
  } else {
    html = who();
  }
  html += '<div class="ta-msg" role="status">' + esc(S.msg) + '</div><button class="ta-out" data-ta="out"' + b + '>Sign out</button>';
  const typed = S.box.querySelector('.ta-name');
  const keep = typed ? typed.value : '';
  S.box.innerHTML = html;
  const input = S.box.querySelector('.ta-name');
  if (input && keep) input.value = keep;
}

async function act(what) {
  if (S.busy) return;
  let main = '';
  if (what === 'name') {
    const input = S.box.querySelector('.ta-name');
    main = (input ? input.value : '').trim();
    if (main.length < 3 || main.length > 16) { S.msg = 'A name needs 3 to 16 characters.'; render(); return; }
  }
  S.busy = true; S.msg = ''; render();
  let ok = false;
  try {
    if (what === 'name') ok = await setName(main);
    else if (what === 'link') ok = await linkJourney(true);   // the player pressed "Bring this journey"
    else if (what === 'fresh') ok = await startSeparateJourney(true);
    else if (what === 'out') ok = await signOut();
  } catch { ok = false; }
  S.busy = false;
  if (ok && what !== 'name') { location.reload(); return; }
  S.msg = ok ? '' : what === 'name'
    ? 'That name cannot be used. Try another one.'
    : 'That did not go through. Please try again in a moment.';
  render();
}

function attach() {
  if (typeof document === 'undefined') return;
  const card = document.querySelector('.title-card');
  const show = G.mode === 'title' && account.state === 'in' && !!card;
  if (!show) { if (S.box) S.box.style.display = 'none'; return; }
  if (!S.box || S.box.parentNode !== card) {
    if (!document.getElementById('ta-css')) {
      const st = document.createElement('style'); st.id = 'ta-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    S.box = S.box || document.createElement('div');
    S.box.className = 'ta-box'; S.key = '';
    card.appendChild(S.box);
    S.box.addEventListener('click', (e) => { const t = e.target.closest('[data-ta]'); if (t) act(t.dataset.ta); });
    S.box.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' && e.target.matches('.ta-name')) act('name'); });
  }
  S.box.style.display = '';
  const btns = card.querySelector('.title-btns');   // as wide as the buttons above it
  const w = btns ? btns.offsetWidth : 0;
  if (w >= 260) S.box.style.width = w + 'px';
  render();
}

if (typeof document !== 'undefined') {
  // "Play as" waits until the name and journey are settled.
  document.addEventListener('click', (e) => {
    if (G.mode !== 'title' || account.state !== 'in') return;
    const s = step();
    if (s === 'ready' || !e.target.closest('[data-act="enter"]')) return;
    e.preventDefault(); e.stopPropagation();
    S.msg = s === 'name' ? 'Choose your name first.' : 'Choose which journey to play first.';
    attach();
  }, true);
  setInterval(attach, 400);
}

G.sys.titleaccount = { step, attach };
