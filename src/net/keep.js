// =============================================================================
// Aglitica: net/keep.js
// Keeps a copy of the journey on the game's server as well as in this browser, without an account (server/store.mjs).
// The browser stays the place the game plays from: a server that is slow, full or missing never holds up play and never changes the
// journey on its own. When the server holds a different journey than this browser (another device, a recovery code) the player chooses.
// The Settings screen gets a short note on what is stored, a recovery code and "Delete my stored data".
// =============================================================================
import { on, isUsableSave } from '../core.js';
import { GAME } from '../data.js';
import { KEY as WORLD, BACKUP as WORLD_BAK } from '../creator/doc.js';

const META = 'lumenreach.keep.v1', SAVE = GAME.saveKey, SETTINGS = GAME.saveKey + '.settings';
const WAIT = 8000, AFTER = 9000, AGAIN = [30000, 120000, 600000];
let meta = readMeta(), server = null, busy = false, timer = 0, misses = 0, note = '', choosing = false, shown = null;

const ls = {
  get: (k) => { try { return window.localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { window.localStorage.setItem(k, v); return true; } catch { return false; } },
  del: (k) => { try { window.localStorage.removeItem(k); } catch { /* blocked */ } },
};
function readMeta() {
  try { const m = JSON.parse(window.localStorage.getItem(META) || 'null'); if (m && typeof m === 'object') return { rev: Number.isInteger(m.rev) ? m.rev : 0, sum: String(m.sum || ''), off: m.off === true, at: Number(m.at) || 0 }; } catch { /* fresh */ }
  return { rev: 0, sum: '', off: false, at: 0 };
}
const keepMeta = () => ls.set(META, JSON.stringify(meta));
const sumOf = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + ':' + t.length; };
const parse = (t) => { try { return t ? JSON.parse(t) : null; } catch { return null; } };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const when = (at) => {
  if (!at) return 'not yet';
  const d = new Date(at);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }) + ', ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
};

/** The journey as this browser has it, or null when there is none worth keeping. */
function local() {
  const save = parse(ls.get(SAVE)); if (!isUsableSave(save)) return null;
  const settings = parse(ls.get(SETTINGS)), world = parse(ls.get(WORLD));
  const body = { v: 1, save, settings: settings && typeof settings === 'object' && !Array.isArray(settings) ? settings : {}, world: world && typeof world === 'object' ? world : null };
  return { body, text: JSON.stringify(body) };
}

/** One request with a time limit. Answers { status, ...reply }; status 0 when the server did not answer. */
async function call(method, at, data) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), WAIT);
  try {
    const r = await fetch(at, { method, signal: ctl.signal, credentials: 'same-origin', cache: 'no-store', headers: data === undefined ? {} : { 'Content-Type': 'application/json', ...(method === 'PUT' && server?.scope ? { 'X-Journey-Scope': server.scope } : {}) }, body: data === undefined ? undefined : JSON.stringify(data) });
    const j = /json/.test(r.headers.get('content-type') || '') ? await r.json().catch(() => ({})) : {};
    return { ...(j && typeof j === 'object' ? j : {}), status: r.status };
  } catch { return { status: 0 }; } finally { clearTimeout(t); }
}

function later(ms) { clearTimeout(timer); timer = setTimeout(() => { timer = 0; sync(); }, ms); }
function missed() { later(AGAIN[Math.min(misses++, AGAIN.length - 1)]); }

/** One round: learn what the server has, then send this browser's journey when it changed. Never throws. */
async function sync() {
  if (busy || choosing || meta.off) return;
  busy = true;
  try {
    if (!server || !server.guest) {
      const s = await call('GET', '/save/status');
      if (s.status === 404 || s.status === 405 || (s.status === 200 && !s.on)) { server = null; note = 'none'; return; }   // this server keeps no journeys
      if (s.status !== 200) { note = 'away'; return missed(); }
      server = s;
      if (s.scope && !s.guest) { note = 'choose'; return; }
      if (!s.guest) {
        if (!local()) { note = 'later'; return; }          // nothing to keep yet: no guest is made for a visitor who never played
        const m = await call('POST', '/save/start', {});
        if (m.status === 507 || m.full) { note = 'full'; return missed(); }
        if (m.status !== 200) { note = m.status === 429 ? 'slow' : 'away'; return missed(); }
        server = m; meta.rev = 0; meta.sum = ''; keepMeta();
      }
      if (server.rev > 0 && (server.scope || server.rev !== meta.rev)) return await ask();
    }
    const mine = local(); if (!mine) return;
    if (server.scope && !server.rev && !server.confirmed) {
      if (!window.confirm('Save this browser’s journey to the signed-in account?')) {
        note = 'choose'; choosing = true; return;
      }
      server.confirmed = true;
      meta.rev = 0; meta.sum = '';
    }
    const sum = sumOf(mine.text);
    if (sum === meta.sum && meta.rev === server.rev) { note = 'kept'; misses = 0; return; }
    const r = await call('PUT', '/save', { base: meta.rev, body: mine.body });
    if (r.status === 200) { meta.rev = r.rev; meta.sum = sum; meta.at = r.at; keepMeta(); server.rev = r.rev; server.at = r.at; note = 'kept'; misses = 0; return; }
    if (r.status === 412) { note = 'choose'; choosing = true; return; }
    if (r.status === 409) { server.rev = r.rev; server.at = r.at; return await ask(); }
    if (r.status === 404) { server = null; return missed(); }       // the stored journey is gone (deleted on another device, or removed after a long pause)
    note = r.status === 507 || r.full ? 'full' : r.status === 422 ? 'refused' : r.status === 429 ? 'slow' : 'away';
    if (note === 'refused') { meta.sum = sum; keepMeta(); return; }  // not tried again until the journey changes
    missed();
  } finally { busy = false; paint(); }
}

// ---- the server holds a different journey: the player chooses --------------------------------------------------------------
async function ask() {
  const got = await call('GET', '/save');
  if (got.status !== 200 || !got.body) { note = 'away'; return missed(); }
  const mine = local();
  if (!mine) return take(got);                                          // this browser has nothing that could be lost
  if (JSON.stringify(got.body) === mine.text) { meta.rev = got.rev; meta.sum = sumOf(mine.text); meta.at = got.at; keepMeta(); server.rev = got.rev; note = 'kept'; return; }
  choosing = true;
  const box = document.createElement('div'); box.className = 'keep-ask';
  const line = (title, s, at) => '<div class="keep-pick"><b>' + title + '</b><span>Last saved ' + esc(when(at || (s && s.savedAt))) + '</span></div>';
  box.innerHTML = '<div class="keep-panel" role="dialog" aria-modal="true" aria-labelledby="keep-h"><h3 id="keep-h">Two different journeys</h3>' +
    '<p>This browser and the server each hold a journey, and they are not the same. Choose the one to play. The other stays in this browser as a backup.</p>' +
    line('In this browser', mine.body.save) + line('On the server', got.body.save, got.at) +
    '<div class="keep-row"><button class="seg" data-k="mine">Keep this browser\'s</button><button class="seg" data-k="theirs">Keep the server\'s</button></div></div>';
  document.body.appendChild(box);
  box.addEventListener('click', (e) => {
    const k = e.target && e.target.getAttribute && e.target.getAttribute('data-k'); if (!k) return;
    box.remove(); choosing = false;
    if (k === 'theirs') return take(got, mine);
    meta.rev = got.rev; meta.sum = ''; keepMeta(); server.rev = got.rev; sync();     // the next upload names the server's revision, so it replaces it knowingly
  });
}

/** Opens the server's journey here. What this browser had is kept as its backup first. */
function take(got, mine) {
  if (mine) { ls.set(SAVE + '.bak', JSON.stringify(mine.body.save)); const w = ls.get(WORLD); if (w) ls.set(WORLD_BAK, w); }
  const b = got.body;
  if (!ls.set(SAVE, JSON.stringify(b.save))) { note = 'local-full'; return paint(); }
  if (b.settings && typeof b.settings === 'object') ls.set(SETTINGS, JSON.stringify(b.settings));
  if (b.world) ls.set(WORLD, JSON.stringify(b.world)); else ls.del(WORLD);
  meta = { rev: got.rev, sum: '', off: false, at: got.at }; keepMeta();
  location.reload();
}

// ---- Settings ---------------------------------------------------------------------------------------------------------------
const STATE = {
  choose: () => 'Account saving paused. Reopen the game to choose a journey.',
  kept: () => 'Also stored on the server, last on ' + when(meta.at || (server && server.at)) + '.',
  full: () => 'Saved only in this browser: the server has no room right now.',
  away: () => 'Saved only in this browser: the server did not answer. It tries again later.',
  slow: () => 'Saved in this browser. The server takes the next copy a little later.',
  refused: () => 'Saved only in this browser: the server could not keep this journey.',
  none: () => 'This server does not store journeys. Yours is kept in this browser.',
  later: () => 'Nothing is stored yet. The server keeps a copy once you have played.',
  off: () => 'Nothing is stored on the server. Your journey is kept in this browser only.',
  'local-full': () => 'This browser has no room to open the server\'s journey.',
  '': () => 'Asking the server…',
};

function section() {
  const s = meta.off ? 'off' : note, can = !meta.off && server && server.guest;
  let h = '<section class="keep-set"><h4>Stored journey</h4><p class="keep-state">' + esc((STATE[s] || STATE[''])()) + '</p>';
  h += '<p class="fine">Besides this browser, the game\'s server keeps your progress, homes, own world, slime and settings, the last five versions of them, and a random key this browser holds as a cookie. No name, e-mail or device details. A stored journey nobody opens for ' + esc((server && server.keepDays) || 180) + ' days is deleted.</p>';
  if (shown && shown.code) h += '<div class="keep-code"><code>' + esc(shown.code) + '</code><span>Write it down: it is shown only now. Enter it on another device to continue this journey there. Making a new code stops this one.</span></div>';
  if (shown && shown.ask) h += '<div class="keep-row"><input class="keep-in" maxlength="40" autocomplete="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX" aria-label="Recovery code"><button class="seg" data-k="recover">Continue</button></div>' + (shown.why ? '<p class="keep-state">' + esc(shown.why) + '</p>' : '');
  h += '<div class="keep-row">';
  if (can) h += '<button class="seg" data-k="code">' + (server.recovery ? 'New recovery code' : 'Make a recovery code') + '</button>';
  if (!meta.off && note !== 'none' && !(shown && shown.ask)) h += '<button class="seg" data-k="enter">Enter a recovery code</button>';
  if (can) h += '<button class="seg keep-danger" data-k="forget">' + (shown && shown.sure ? 'Yes, delete it from the server' : 'Delete my stored data') + '</button>';
  if (meta.off) h += '<button class="seg" data-k="on">Store it again</button>';
  return h + '</div></section>';
}
function paint() {
  const host = document.querySelector('.settings'); if (!host) return;
  const el = host.querySelector('.keep-set'), html = section();
  if (el && el.outerHTML === html) return;
  if (el) el.outerHTML = html; else host.insertAdjacentHTML('beforeend', html);
}
async function act(k, root) {
  if (k === 'code') {
    const r = await call('POST', '/save/recovery', {});
    if (r.status === 200 && typeof r.code === 'string') { shown = { code: r.code }; server.recovery = true; } else note = 'away';
    return paint();
  }
  if (k === 'enter') { shown = { ask: true }; return paint(); }
  if (k === 'recover') {
    const input = root.querySelector('.keep-in'), v = input ? input.value : '';
    const r = await call('POST', '/save/recover', { code: v });
    if (r.status !== 200) { shown = { ask: true, why: r.status === 404 ? 'That code does not open a journey.' : r.status === 429 ? 'Too many tries. Wait an hour and try again.' : 'The server did not answer. Try again later.' }; return paint(); }
    shown = null; server = r; meta.rev = -1; meta.off = false; keepMeta();
    await ask(); return paint();
  }
  if (k === 'forget') {
    if (!(shown && shown.sure)) { shown = { sure: true }; return paint(); }
    const r = await call('POST', '/save/forget', {});
    shown = null;
    if (r.status === 200) { server = null; meta = { rev: 0, sum: '', off: true, at: 0 }; keepMeta(); note = 'off'; } else note = 'away';
    return paint();
  }
  if (k === 'on') { meta.off = false; keepMeta(); note = ''; paint(); return sync(); }
}

const STYLE = `
.keep-set{margin-top:18px;padding-top:12px;border-top:1px solid rgba(255,255,255,.12)}
.keep-set h4{margin:0 0 6px;font:600 12px/1.3 var(--f-ui);letter-spacing:.06em;text-transform:uppercase;opacity:.75}
.keep-state{margin:0 0 6px;font:14px/1.4 var(--f-ui)}
.keep-row{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.keep-code{display:flex;flex-direction:column;gap:4px;margin:8px 0;padding:10px 12px;background:rgba(0,0,0,.35);border-left:2px solid rgba(255,255,255,.5)}
.keep-code code{font:600 17px/1.2 var(--f-mono,monospace);letter-spacing:.08em;user-select:all}
.keep-code span{font:12px/1.4 var(--f-ui);opacity:.8}
.keep-in{flex:1;min-width:220px;padding:6px 8px;background:#0c0f14;color:inherit;border:1px solid rgba(255,255,255,.25);border-radius:0;font:15px var(--f-mono,monospace);letter-spacing:.06em}
.keep-set .keep-danger{border-color:rgba(255,120,110,.55)}
.keep-ask{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(3,5,8,.72)}
.keep-panel{width:min(440px,92vw);padding:18px 20px;background:#11151c;border:1px solid rgba(255,255,255,.18);border-radius:0;color:#e8e6e1;font:14px/1.45 var(--f-ui)}
.keep-panel h3{margin:0 0 8px;font:600 18px/1.2 var(--f-title,var(--f-ui))}
.keep-panel p{margin:0 0 12px;opacity:.85}
.keep-pick{display:flex;flex-direction:column;padding:8px 10px;margin:6px 0;border-left:2px solid rgba(255,255,255,.35);background:rgba(255,255,255,.04)}
.keep-pick span{font-size:12px;opacity:.75}`;

let started = false;
/** Called once at boot. Quietly does nothing more on a server that keeps no journeys. */
export function start() {
  if (started || typeof window === 'undefined' || !window.fetch) return; started = true;
  const st = document.createElement('style'); st.textContent = STYLE; document.head.appendChild(st);
  on('save:done', (e) => { if (e && e.ok && !meta.off && note !== 'none') later(AFTER); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && timer) { clearTimeout(timer); timer = 0; sync(); } });
  new MutationObserver(() => { if (document.querySelector('.settings') && !document.querySelector('.keep-set')) paint(); }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('click', (e) => {
    const b = e.target && e.target.closest && e.target.closest('.keep-set [data-k]'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); act(b.getAttribute('data-k'), b.closest('.keep-set'));
  }, true);
  const go = () => setTimeout(sync, 1500);
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
}
