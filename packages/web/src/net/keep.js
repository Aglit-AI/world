// =============================================================================
// World: net/keep.js
// Keeps a copy of the journey on the game's server as well as in this browser, without an account (server/store.mjs).
// The browser stays the place the game plays from: a server that is slow, full or missing never holds up play and never changes the
// journey in the middle of a save. When the server and this browser hold different journeys, the one saved last is used, without asking.
// The Settings screen gets a short note on what is stored, a recovery code and "Delete my stored data".
// =============================================================================
import { G, on, isUsableSave } from '../core.js';
import { GAME } from '../worlds/dwamptopia/content/data.js';
import { account, agreed, check, localGuest } from '../account.js';
import { KEY as WORLD, BACKUP as WORLD_BAK } from '../buildings/creator/doc.js';

const META = 'lumenreach.keep.v1', SAVE = GAME.saveKey, SETTINGS = GAME.saveKey + '.settings';
const WAIT = 8000, AFTER = 60000, AGAIN = [30000, 120000, 600000];
let meta = readMeta(), server = null, busy = false, timer = 0, misses = 0, note = '', shown = null;

const ls = {
  get: (k) => { try { return window.localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { if (G.accountDeleted) return false; try { window.localStorage.setItem(k, v); return true; } catch { return false; } },
  del: (k) => { try { window.localStorage.removeItem(k); } catch { /* blocked */ } },
};
function readMeta() {
  try { const m = JSON.parse(window.localStorage.getItem(META) || 'null'); if (m && typeof m === 'object') return { rev: Number.isInteger(m.rev) ? m.rev : 0, sum: String(m.sum || ''), off: m.off === true, at: Number(m.at) || 0, who: typeof m.who === 'string' ? m.who : '' }; } catch { /* fresh */ }
  return { rev: 0, sum: '', off: false, at: 0, who: '' };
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
  if (G.accountDeleted) return { status: 0 };
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), WAIT);
  try {
    const headers = { 'X-Journey-Owner': account.state === 'in' ? account.who : 'guest' };
    if (data !== undefined) headers['Content-Type'] = 'application/json';
    const r = await fetch(at, { method, signal: ctl.signal, credentials: 'same-origin', cache: 'no-store', headers, body: data === undefined ? undefined : JSON.stringify(data) });
    const j = /json/.test(r.headers.get('content-type') || '') ? await r.json().catch(() => ({})) : {};
    if (G.accountDeleted) return { status: 0 };
    return { ...(j && typeof j === 'object' ? j : {}), status: r.status };
  } catch { return { status: 0 }; } finally { clearTimeout(t); }
}

function later(ms) { clearTimeout(timer); timer = setTimeout(() => { timer = 0; sync(); }, ms); }
function missed() { later(AGAIN[Math.min(misses++, AGAIN.length - 1)] * (0.8 + Math.random() * 0.4)); }

/** One round: learn what the server has, then send this browser's journey when it changed. Never throws. */
async function sync() {
  if (meta.off || localGuest) return;
  if (busy) { later(1000); return; }
  busy = true;
  try {
    // whose journey this browser holds must match who is signed in: an account's journey never becomes a guest's or another account's
    if (!server || meta.who || account.state === 'checking') await check(1);
    if (account.waiting || (account.state === 'off' && !account.preview && !account.none)) { server = null; note = 'away'; return missed(); }
    const who = account.state === 'in' ? account.who : '';
    if (meta.who && !who) { server = null; note = account.waiting ? 'away' : 'out'; return missed(); }
    if (who && !account.journey) { server = null; note = 'ask'; return missed(); }
    if (meta.who !== who) server = null;
    if (!server || !server.guest) {
      const s = await call('GET', '/save/status');
      if (s.status === 404 || s.status === 405 || (s.status === 200 && !s.on)) { server = null; note = 'none'; return; }   // this server keeps no journeys
      if (s.status !== 200) { note = 'away'; return missed(); }
      server = s;
      if (meta.who !== who) {
        // first time with this account here: its own journey opens, unless the player just moved this browser's one into it
        const linked = !meta.who && agreed();
        if (!linked && s.rev > 0) return await settle(true);
        if (!linked && local()) { server = null; note = 'ask'; return missed(); }
        meta.who = who; if (!s.rev) { meta.rev = 0; meta.sum = ''; } keepMeta();
      }
      if (!s.guest) {
        if (!local()) { note = 'later'; return; }          // nothing to keep yet: no guest is made for a visitor who never played
        const m = await call('POST', '/save/start', {});
        if (m.status === 507 || m.full) { note = 'full'; return missed(); }
        if (m.status !== 200) { note = m.status === 429 ? 'slow' : 'away'; return missed(); }
        server = m; meta.rev = 0; meta.sum = ''; keepMeta();
      }
      if (server.rev > 0 && server.rev !== meta.rev) return await settle();
    }
    const mine = local(); if (!mine) return;
    const sum = sumOf(mine.text);
    if (sum === meta.sum && meta.rev === server.rev) { note = 'kept'; misses = 0; return; }
    const r = await call('PUT', '/save', { base: meta.rev, body: mine.body });
    if (r.status === 200) { meta.rev = r.rev; meta.sum = sum; meta.at = r.at; keepMeta(); server.rev = r.rev; server.at = r.at; note = 'kept'; misses = 0; return; }
    if (r.status === 409 && !r.conflict) { server = null; return missed(); }      // signed in or out in the meantime
    if (r.status === 409) { server.rev = r.rev; server.at = r.at; return await settle(); }
    if (r.status === 404) { server = null; return missed(); }       // the stored journey is gone (deleted on another device, or removed after a long pause)
    note = r.status === 507 || r.full ? 'full' : r.status === 422 ? 'refused' : r.status === 429 ? 'slow' : 'away';
    if (note === 'refused') { meta.sum = sum; keepMeta(); return; }  // not tried again until the journey changes
    missed();
  } finally { busy = false; paint(); }
}

// ---- the server holds a different journey: the one saved last is played --------------------------------------------------------
const OTHER = SAVE + '.other';                                            // the journey that was not used, whole, in case it is ever wanted
const savedAt = (body, at) => Number(body && body.save && body.save.savedAt) || at || 0;
/** asked: the player typed a recovery code, so the server's journey is the one they want, whatever the times say. */
async function settle(asked = false, manualRecovery = false) {
  const got = await call('GET', '/save');
  if (got.status !== 200 || !got.body) { note = 'away'; return missed(); }
  const mine = local();
  // A late server response after local Play must never reload a running
  // game. Leave the remote revision untouched until the next title or sync.
  const opening = G.sys.enteringWorld || (G.mode !== 'boot' && G.mode !== 'title');
  if (!manualRecovery && opening && (!mine || asked || savedAt(got.body, got.at) > savedAt(mine.body))) {
    server = null; note = 'deferred'; return;
  }
  if (!mine) return take(got);                                          // this browser has nothing that could be lost
  if (JSON.stringify(got.body) === mine.text) { meta.rev = got.rev; meta.sum = sumOf(mine.text); meta.at = got.at; if (account.state === 'in') meta.who = account.who; keepMeta(); server.rev = got.rev; note = 'kept'; return; }
  if (asked || savedAt(got.body, got.at) > savedAt(mine.body)) return take(got, mine);
  ls.set(OTHER, JSON.stringify(got.body));
  meta.rev = got.rev; meta.sum = ''; keepMeta(); server.rev = got.rev; later(200);     // the next upload names the server's revision, so it replaces it knowingly
}

/** Opens the server's journey here. What this browser had is kept as its backup first. */
function take(got, mine) {
  if (mine) { ls.set(OTHER, mine.text); ls.set(SAVE + '.bak', JSON.stringify(mine.body.save)); const w = ls.get(WORLD); if (w) ls.set(WORLD_BAK, w); }
  const b = got.body;
  if (!ls.set(SAVE, JSON.stringify(b.save))) { note = 'local-full'; return paint(); }
  if (b.settings && typeof b.settings === 'object') ls.set(SETTINGS, JSON.stringify(b.settings));
  if (b.world) ls.set(WORLD, JSON.stringify(b.world)); else ls.del(WORLD);
  meta = { rev: got.rev, sum: '', off: false, at: got.at, who: account.state === 'in' ? account.who : '' }; keepMeta();
  location.reload();
}

// ---- Settings ---------------------------------------------------------------------------------------------------------------
const STATE = {
  kept: () => (meta.who ? 'Account synced ' : 'Journey synced ') + when(meta.at || (server && server.at)) + '.',
  full: () => 'Cloud storage is full. Sync will retry later.',
  away: () => 'Sync paused. Reconnecting…',
  slow: () => 'Waiting for the next sync window.',
  refused: () => 'The server could not accept this journey.',
  none: () => 'Cloud storage is unavailable here.',
  later: () => 'Sync starts after your first save.',
  off: () => 'Cloud storage is turned off.',
  out: () => 'Sign in again to sync this journey.',
  ask: () => 'Return to the title to choose your account journey.',
  deferred: () => 'Another save is available. Return to the title to sync.',
  'local-full': () => 'Free some space to open your stored journey.',
  '': () => 'Asking the server…',
};

function section() {
  const s = meta.off || localGuest ? 'off' : note, can = !meta.off && server && server.guest && account.state !== 'in';      // a recovery code is for playing without an account
  let h = '<section class="keep-set"><h4>Stored journey</h4><p class="keep-state">' + esc((STATE[s] || STATE[''])()) + '</p>';
  if (server?.on) h += '<p class="fine">The server keeps up to five versions of your progress, homes, world, slime and settings. Journeys expire after ' + esc(server.keepDays || 180) + ' days of inactivity.</p>';
  if (shown && shown.code) h += '<div class="keep-code"><code>' + esc(shown.code) + '</code><span>Write it down: it is shown only now. Enter it on another device to continue this journey there. Making a new code stops this one.</span></div>';
  if (shown && shown.ask) h += '<div class="keep-row"><input class="keep-in" maxlength="40" autocomplete="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX" aria-label="Recovery code"><button class="seg" data-k="recover">Continue</button></div>' + (shown.why ? '<p class="keep-state">' + esc(shown.why) + '</p>' : '');
  h += '<div class="keep-row">';
  if (can) h += '<button class="seg" data-k="code">' + (server.recovery ? 'New recovery code' : 'Make a recovery code') + '</button>';
  if (!meta.off && note !== 'none' && account.state !== 'in' && !(shown && shown.ask)) h += '<button class="seg" data-k="enter">Enter a recovery code</button>';
  if (can) h += '<button class="seg keep-danger" data-k="forget">' + (shown && shown.sure ? 'Yes, delete it from the server' : 'Delete my stored data') + '</button>';
  if (localGuest) h += '<button class="seg" data-k="on">Enable cloud saves</button>';
  else if (meta.off) h += '<button class="seg" data-k="on">Store it again</button>';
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
    await settle(true, true); return paint();
  }
  if (k === 'forget') {
    if (!(shown && shown.sure)) { shown = { sure: true }; return paint(); }
    const r = await call('POST', '/save/forget', {});
    shown = null;
    if (r.status === 200) { server = null; meta = { rev: 0, sum: '', off: true, at: 0, who: '' }; keepMeta(); note = 'off'; } else note = 'away';
    return paint();
  }
  if (k === 'on') { if (localGuest) await check(1); meta.off = false; keepMeta(); note = ''; paint(); return sync(); }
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
.keep-set .keep-danger{border-color:rgba(255,120,110,.55)}`;

let started = false;
/** Called once at boot. Quietly does nothing more on a server that keeps no journeys. */
export function start() {
  if (started || typeof window === 'undefined' || !window.fetch) return; started = true;
  const st = document.createElement('style'); st.textContent = STYLE; document.head.appendChild(st);
  let manual = false;
  on('save:request', e => { if (e?.manual) manual = true; });
  // Main can finish a save inside the request event before our request listener runs.
  on('save:done', (e) => queueMicrotask(() => {
    // Start one deadline on the first dirty save. Continual movement never
    // pushes it back. Read only the newest browser snapshot when it fires.
    if (e?.ok && !meta.off && note !== 'none') {
      if (manual || document.hidden) later(0);
      else if (!timer) later(AFTER + Math.random()*12000);
    }
    manual = false;
  }));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && timer) { clearTimeout(timer); timer = 0; sync(); } });
  new MutationObserver(() => { if (document.querySelector('.settings') && !document.querySelector('.keep-set')) paint(); }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('click', (e) => {
    const b = e.target && e.target.closest && e.target.closest('.keep-set [data-k]'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); act(b.getAttribute('data-k'), b.closest('.keep-set'));
  }, true);
  on('mode:changed', ({mode}) => { if (mode === 'title' && note === 'deferred') later(0); });
  const go = () => setTimeout(sync, 1500);
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
}
