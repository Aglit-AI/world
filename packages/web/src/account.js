// Sign in with the Aglit account (Google or Apple). The game server owns the whole flow: it answers GET /auth/status, sends
// the browser to Aglit's own login from /auth/login, and keeps the session in an http-only cookie. No token ever reaches
// this page. Guest play needs none of this: it opens the journey kept in this browser.
import { upperTag } from './net/playerHandle.js';
import { GAME } from './worlds/dwamptopia/content/data.js';
import { brandHeader, menuIcon } from './ui/worldMenu.js';
import { KEY as WORLD, BACKUP as WORLD_BAK } from './buildings/creator/doc.js';
import { G, emit, isUsableSave } from './core.js';

// The link can select a known world, never a script or an arbitrary path.
const worldIds = globalThis.location?.search ? new URLSearchParams(location.search).getAll('world') : [];
export const dreamSelected = worldIds.length === 1 && worldIds[0] === 'dwamptopia';

const PROVIDERS = {
  google: '<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36Z"/><path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.07v2.59A10 10 0 0 0 12 22Z"/><path fill="#EA4335" d="M12 5.96c1.47 0 2.79.5 3.82 1.49l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.93 5.49l3.34 2.59C7.2 7.72 9.4 5.96 12 5.96Z"/><path fill="#FBBC05" d="M6.41 13.92a6 6 0 0 1 0-3.84V7.49H3.07a10 10 0 0 0 0 9.02l3.34-2.59Z"/></svg>',
  apple: '<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" aria-hidden="true"><path fill="#fff" d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>',
};
/** 'checking' until the server answers; then 'ready' (sign-in works), 'in' (signed in), or 'off' (no sign-in here). */
export const account = { state: 'checking', nextChange: 0, registration: '', name: '', preview: false, who: '', journey: false, canLink: false, again: false, none: false, closed: false, waiting: false };   // none: this server has no sign-in at all   // preview: a test server without sign-in; progress stays in this browser
export const isLocal = () => account.preview || /^(localhost|127\.0\.0\.1|\[::1\]|.+\.localhost)$/.test(location.hostname);

// A fresh public client can show the provider buttons without contacting
// the account service. Always recheck before starting an actual sign-in.
// Restore existing cloud journeys and login callbacks through the usual flow.
export let localGuest = false;
try {
  localGuest = /^https?:/.test(import.meta.url) && new URL(import.meta.url).pathname.startsWith('/r/') &&
    !localStorage.getItem('lumenreach.keep.v1') && !localStorage.getItem('lumenreach.account.v1') &&
    !localStorage.getItem('world.online') && !sessionStorage.getItem('world.pendingName');
} catch { /* When storage is restricted, ask the server as before. */ }
if (localGuest) account.state = 'ready';

let poll = 0, checking;
export function check(tries = 1) {
  localGuest = false;
  // The title and journey sync can start together. Share their status request.
  return checking ??= readStatus(tries).finally(() => { checking = null; });
}
async function readStatus(tries) {
  try {
    const r = await fetch('/auth/status', { credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(6000) });
    if (r.status === 429 || r.status >= 500) throw Error('Account service busy');
    account.none = r.status === 403;
    const s = r.ok && /json/.test(r.headers.get('content-type') || '') ? await r.json() : null;
    account.nextChange = s?.nextChange || 0;
    account.registration = s?.registration || '';
    account.preview = !!s && !s.available && s.preview === true;
    account.state = !s || !s.available ? 'off' : s.signedIn ? 'in' : 'ready';
    const inside = account.state === 'in';
    account.name = inside && typeof s.name === 'string' ? s.name.slice(0, 45) : '';
    account.who = inside && typeof s.who === 'string' ? s.who : '';
    account.journey = inside && s.journey === true; account.canLink = inside && s.canLink === true;
    account.again = !!s && s.again === true; account.closed = !!s && s.closed === true;
    // after a restart of the server: it asks the login service first, and the title follows as soon as the answer is there
    const waited = account.waiting; account.waiting = !!s && s.waiting === true;
    if (account.waiting) { clearTimeout(poll); poll = setTimeout(() => check(1), 5000); }
    else if (waited && G.mode === 'title') emit('account:ready', {});
    // nothing in this browser to ask about: the account simply gets its own empty journey
    if (inside && !account.journey && !account.canLink && !hasLocal() && await post('/auth/journey', { fresh: true })) { account.journey = true; agree(); }
  } catch (err) {
    // while the game is still starting, a busy page can miss the time limit although the answer came: ask again
    if (tries > 1) { await new Promise((done) => setTimeout(done, 400)); return readStatus(tries - 1); }
    clearTimeout(poll);
    account.waiting = false;
    account.state = 'off'; account.name = ''; account.who = ''; account.journey = account.canLink = false;
  }
  return account.state;
}
// ---- the journey of an account ------------------------------------------------------------------------------------------------
// The journey played in this browser goes into an account only after the player says so here, and the server allows it once.
const AGREED = 'lumenreach.account.v1', KEEP = 'lumenreach.keep.v1';
const read = (k) => { try { return window.localStorage.getItem(k); } catch { return null; } };
const parsed = (k) => { try { return JSON.parse(read(k) || 'null'); } catch { return null; } };
const hasLocal = () => { const s = parsed(GAME.saveKey); return !!s && isUsableSave(s); };
/** The account this browser's journey came from, '' when it was played without one. */
const localOwner = () => { const m = parsed(KEEP); return m && typeof m.who === 'string' ? m.who : ''; };
const agree = () => { try { window.localStorage.setItem(AGREED, account.who); } catch { /* asked again next time */ } };
/** True when the player agreed that this browser's journey belongs to the account that is signed in. */
export const agreed = () => !!account.who && read(AGREED) === account.who;
async function post(at, body) {
  try {
    const r = await fetch(at, { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json', 'X-Journey-Owner': account.who || 'guest' }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
    return r.ok;
  } catch { return false; }
}
import { t, htmlText as msg } from './i18n.js';

function offer() {
  const mine = !account.journey && !localOwner() && (hasLocal() || account.canLink);
  const prompt = mine ? msg('title.link','Keep your guest journey with this account?') + '<br>' +
    '<button class="btn" data-account="move">' + msg('title.move','Link my journey') + '</button> '
    : !account.journey ? (hasLocal() ? msg('title.other','This journey belongs to another account.') + '<br>' : '') +
      '<button class="btn" data-account="own">' + msg('title.own','Start my own journey') + '</button> ' : '';
  return '<small class="title-local">' + prompt + '<button class="btn" data-account="out">' + msg('title.out','Sign out') + '</button></small>';
}
/** Puts another account's journey aside, whole, so this account starts with its own. That account also has it on the server. */
function setAside() {
  const ls = window.localStorage, S = GAME.saveKey;
  ls.setItem(S + '.other', JSON.stringify({ v: 1, save: parsed(S), settings: parsed(S + '.settings') || {}, world: parsed(WORLD) }));
  for (const k of [S, S + '.bak', WORLD, WORLD_BAK, KEEP]) ls.removeItem(k);
}
export function renameNotice() {
  if (account.nextChange > Date.now()) {
    const date = new Intl.DateTimeFormat(undefined, {dateStyle:'medium', timeStyle:'short'}).format(account.nextChange);
    return t('profile.nextChange','You can change your name or tag again on {date}.', {date});
  }
  return t('profile.unique','Names are unique across World. Renaming releases your old name. Changing either field starts a 30-day wait for both.');
}
export async function updateHandle(main, tag, owner) {
  tag = upperTag(tag);
  if (owner && account.state === 'in' && account.who === owner) {
    try {
      const response = await fetch('/auth/profile', { method:'POST', credentials:'same-origin',
        headers:{'Content-Type':'application/json','X-Journey-Owner':owner},
        body:JSON.stringify({main,tag}), signal:AbortSignal.timeout(8000) });
      const result = await response.json();
      if (response.ok && result.who === owner && account.who === owner && result.name === main + '#' + tag) {
        account.nextChange = result.nextChange || 0;
        account.name = result.name;
        G.sys.names?.shareName();
        return '';
      }
      if (result.error === 'rename_cooldown' && account.who === owner) {
        account.nextChange = result.nextChange;
        return renameNotice();
      }
      if (result.error === 'handle_taken') return t('title.handleTaken','That name is taken. Choose another.');
      if (response.status !== 401 && result.error !== 'account_changed')
        return t('title.handleRetry','Could not save your name. Try again.');
    } catch { return t('title.handleRetry','Could not save your name. Try again.'); }
  }
  return t('profile.expired','Sign in again to edit your profile.');
}

// The first Play saves the public handle under the verified provider identity.
export async function saveHandle(fields) {
  try {
    const response = await fetch('/auth/register', { method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eligible: account.registration, ...fields }),
      redirect: 'manual', signal: AbortSignal.timeout(8000) });
    if (response.type === 'opaqueredirect') return '';
    const { error } = await response.json();
    if (error === 'handle_taken') return t('title.handleTaken','That name is taken. Choose another.');
    if (error === 'confirmation_required' || error === 'registration_expired') {
      // A server restart can replace the one-time setup confirmation.
      if (await check() === 'in') return '';
      if (account.registration) return t('profile.retry','Session restored. Press Play again to confirm your name.');
      return t('title.again','Sign in again to use your account.');
    }
  } catch { /* Keep the fields editable for a retry. */ }
  return t('title.handleRetry','Could not save your name. Try again.');
}

async function press(b) {
  b.disabled = true;
  const own = b.dataset.account === 'own', move = own || b.dataset.account === 'move';
  const link = !own && account.canLink;
  const ok = move ? await post(link ? '/auth/link' : '/auth/journey', link ? { confirm: true } : { fresh: true }) : await post('/auth/logout', {});
  if (move && ok) {
    try {
      if (own && hasLocal()) setAside();
      else if (parsed(KEEP)?.off) window.localStorage.removeItem(KEEP);
      agree();
    } catch {
      b.textContent = t('title.full','Free some space before opening this journey');
      return;
    }
  }
  if (ok) location.reload(); else { b.disabled = false; b.textContent = t('title.tryAgain','That did not work. Try again'); }
}
if (typeof document !== 'undefined') document.addEventListener('click', (e) => {
  const b = e.target && e.target.closest && e.target.closest('[data-account]'); if (!b) return;
  e.preventDefault(); e.stopPropagation(); press(b);
}, true);

function providers(action) {
  if (account.state !== 'ready') return '';
  if (account.registration) return '<span>' + msg('title.chooseHandle','Signed in. Choose your public name and tag, then press Play to save them.') +
    '</span> <button type="button" data-account="out">' + msg('common.cancel','Cancel') + '</button>';
  const one = (id, name) => '<button class="btn sso ' + id + '" data-act="' + action + '" data-provider="' + id + '">' + PROVIDERS[id] + msg('title.provider','Sign in with {provider}',{provider:name}) + '</button>';
  return one('google', 'Google') + one('apple', 'Apple');
}

export function chooseProvider() {
  const dialog = document.createElement('dialog');
  dialog.className = 'play-confirm';
  dialog.setAttribute('aria-labelledby', 'login-heading');
  dialog.innerHTML = '<header><h2 id="login-heading">' + msg('title.signIn','Sign in') +
    '</h2><button type="button">' + msg('entry.back','Go back') + '</button></header>' +
    '<div class="login-providers">' + providers('signin') + '</div>';
  if (location.origin === 'https://world.dev.aglit.ai' && read('world.online')) {
    const resume = document.createElement('button');
    resume.type = 'button';
    resume.className = 'btn';
    resume.textContent = t('profile.resume','Continue with current Aglit session');
    resume.dataset.provider = 'resume';
    dialog.querySelector('.login-providers').prepend(resume);
  }
  brandHeader(dialog.querySelector('header'));
  dialog.onkeydown = e => e.stopPropagation();
  dialog.onclick = e => {
    const button = e.target.closest('button');
    if (button) dialog.close(button.dataset.provider || '');
  };
  return new Promise(resolve => {
    dialog.onclose = () => { dialog.remove(); resolve(dialog.returnValue); };
    document.body.append(dialog);
    dialog.showModal();
  });
}

const policies = '<small class="world-notices"><a href="/src/legal/terms.html" target="_blank" rel="noopener">' + msg('title.terms','Terms') + '</a> · <a href="/src/legal/privacy.html" target="_blank" rel="noopener">' + msg('title.privacy','Privacy') + '</a> · <a href="https://github.com/Aglit-AI/world" target="_blank" rel="noopener noreferrer">' + msg('title.source','Source code') + '</a> · <a href="mailto:legal@aglit.ai">' + msg('title.report','Report a concern') + '</a></small>';
export function buttons(esc, saved) { return playButtons(esc,saved) + policies; }
function playButtons(esc, saved) {
  const settingsButton = '<button class="btn" type="button" data-act="settings" aria-label="' + msg('menu.settings','Settings') + '">' +
      menuIcon('Settings', 'ic') + '</button>';
  if (account.state === 'in') {
    const name = account.name;
    return '<div class="title-welcome" role="status">' + (name ? msg('title.welcome','Welcome, {name}',{name}) : msg('title.back','Welcome back')) +
      '</div><button class="btn big gold" data-act="enter">' + msg('title.play','Play') + '</button>' +
      settingsButton + offer();
  }
  const note = account.waiting ? t('title.checking','Checking your account…') : account.closed ? t('title.closed','Account unavailable.') :
    account.again ? t('title.again','Sign in again to use your account.') : '';
  return '<button class="btn big gold" data-act="local">' + msg('title.play','Play') + '</button>' + settingsButton +
    (note ? '<small class="title-local">' + esc(note) + '</small>' : '') +
    '<div class="login-options">' + loginOptions() + '</div>';
}
function loginOptions() {
  if (account.state === 'checking') return '<small>' + msg('title.checking','Checking your account…') + '</small>';
  if (account.state === 'off') {
    if (account.preview) return '<small>' + msg('title.preview','Login is disabled in this preview.') + '</small>';
    return '<small>' + msg('title.off','Sign-in is currently unavailable.') + '</small>' +
      (account.none ? '' : '<button class="btn title-retry" data-act="retryAccount">' + msg('title.retry','Retry sign-in') + '</button>');
  }
  if (account.registration) return providers('signin');
  return msg('title.login','Have an account?') + ' <button type="button" data-act="signin" aria-haspopup="dialog">' +
    msg('title.signIn','Sign in') + '</button>';
}

// Keep the search and scroll position stable across routine game menu refreshes.
export function showFriends(body) {
  const host = document.createElement('section');
  host.className = 'journey scroll';
  body.replaceChildren(host);
  if (account.state !== 'in' || !account.who) {
    host.innerHTML = '<p>' + msg('friends.instructions','Sign in to find friends, send requests and accept invitations. Guests use #TRAV and can’t add friends.') + '</p>' +
      (providers('saveAccount') || '<p>' + msg('friends.signin','Sign-in is unavailable right now.') + '</p>') + policies;
    return;
  }
  host.textContent = t('friends.loading','Loading friends…');
  import('./friends.js').then(({ friendsPanel }) => {
    if (host.isConnected) friendsPanel(host);
  }).catch(() => {
    if (host.isConnected) host.textContent = t('friends.off','Friends are unavailable right now.');
  });
}
export function savePanel(esc, atTitle = false) {
  const signed = account.state === 'in';
  const detail = signed ? (account.name ? msg('account.name','Signed in as {name}',{name:account.name}) : msg('account.signed','Signed in')) +
      '. ' + (account.journey ? msg('account.sync','Check Settings for sync status.') : msg('account.link','Return to the title to link your journey.'))
    : account.state === 'ready' ? msg('account.signin','Sign in to keep this journey across devices.') : account.state === 'checking' ? msg('account.checking','Checking account options…') : msg('account.off','Account sign-in is unavailable here.');
  return '<section class="journey"><h4>' + msg('account.journey','My journey') + '</h4><p>' + detail + '</p>' +
    (atTitle ? '' : '<button class="btn" data-act="save">' + msg('account.save','Save now') + '</button>') +
    providers('saveAccount') + policies +
    (atTitle ? '' : '<button class="btn" data-act="goto" data-arg="friends">' + msg('menu.friends','Friends') + '</button>' +
      '<button class="btn" data-act="goto" data-arg="settings">' + msg('account.storage','Storage settings') + '</button>') +
    (signed && account.who && account.name ? '<div class="journey-removal">' +
      '<button class="btn" data-act="deleteWorldAccount" data-owner="' + esc(account.who) + '" data-player="' + esc(account.name) + '">' +
      msg('account.delete', 'Delete World account') + '</button></div>' : '') + '</section>';
}
// A shared browser can hold a guest or another player's independent save.
// Remove only a journey attributed to the confirmed account.
function finishDeletion(owner) {
  if (G.accountDeleted) return;
  G.accountDeleted = true;
  clearTimeout(poll);
  try {
    const own = localOwner();
    const linked = read(AGREED) === owner;
    if (own === owner || (!own && linked)) {
      for (const key of [GAME.saveKey, GAME.saveKey + '.bak', WORLD, WORLD_BAK, KEEP]) localStorage.removeItem(key);
    }
    // Earth data is per account even when the adventure save belongs to a guest.
    const scope = 'world.location.v1.account.' + owner;
    for (let i = localStorage.length - 1; i >= 0; --i) {
      const k = localStorage.key(i);
      if (k === scope || k?.startsWith(scope + '.') || k === 'world.favorites.v1.' + scope) localStorage.removeItem(k);
    }
    if (linked) localStorage.removeItem(AGREED);
    localStorage.removeItem('world.online');
    sessionStorage.removeItem('world.pendingName');
  } catch { /* Storage may already be inaccessible. Still leave the deleted session. */ }
  // Never replay an invitation or a callback on the signed-out title screen.
  location.replace(location.origin + '/');
}

const removedKey = 'world.accountRemoved';
if (typeof window !== 'undefined') window.addEventListener('storage', e => {
  if (e.key === removedKey && e.newValue && account.who === e.newValue) finishDeletion(e.newValue);
});

let deleting = false;
export async function deleteWorldAccount(owner, name) {
  if (deleting || !owner || !name || account.state !== 'in' || account.who !== owner || account.name !== name) return false;
  deleting = true;
  try {
    const res = await fetch('/auth/delete-account', {
      method: 'POST', credentials: 'same-origin', cache: 'no-store', redirect: 'error',
      headers: { 'Content-Type': 'application/json', 'X-Journey-Owner': owner },
      body: JSON.stringify({ confirm: 'DELETE', name }), signal: AbortSignal.timeout(30000),
    });
    if (res.status !== 200 || (await res.json()).deleted !== true) return false;
    try {
      localStorage.setItem(removedKey, owner);
      localStorage.removeItem(removedKey);
    } catch { /* This tab still finishes the deletion. */ }
    finishDeletion(owner);
    return true;
  } catch { return false; }
  finally { deleting = false; }
}

/** Press on a provider button. Returns 'leaving' (off to the login page), 'in' (already signed in) or 'unavailable'. */
export async function signIn(provider) {
  if (provider !== 'google' && provider !== 'apple' && provider !== 'resume') return 'unavailable';
  if (localGuest || (account.state !== 'ready' && account.state !== 'in')) await check();
  if (account.state === 'in') return 'in';
  if (account.state !== 'ready') return 'unavailable';
  // login pages do not open inside another page, and cookies may not work there: the game opens in a tab of its own
  if (window.top !== window) { window.open(location.origin + (dreamSelected ? '/?world=dwamptopia' : '/'), '_blank', 'noopener'); return 'leaving'; }
  try {
    const r = await fetch('/auth/login?provider=' + provider, { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
    const go = r.ok ? (await r.json()).go : '';
    if (typeof go !== 'string' || !go.startsWith('https://')) return 'unavailable';
    try { localStorage.setItem('world.online', '1'); } catch { /* session marker remains */ }
    try {
      const main = document.getElementById('tp-in')?.value;
      if (G.mode === 'title' && main) sessionStorage.setItem('world.pendingName', main);
    } catch { /* Storage is optional. */ }
    location.assign(go); return 'leaving';
  } catch { return 'unavailable'; }
}
