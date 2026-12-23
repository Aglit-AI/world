// Sign in with the Aglit account (Google, Apple or email). The game server owns the whole flow: it answers GET /auth/status, sends
// the browser to Aglit's own login from /auth/login, and keeps the session in an http-only cookie. No token ever reaches
// this page. "Continue local" needs none of this: it opens the journey kept in this browser.
const PROVIDERS = {
  email: '<span aria-hidden="true">✉</span>',
  google: '<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36Z"/><path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.07v2.59A10 10 0 0 0 12 22Z"/><path fill="#EA4335" d="M12 5.96c1.47 0 2.79.5 3.82 1.49l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.93 5.49l3.34 2.59C7.2 7.72 9.4 5.96 12 5.96Z"/><path fill="#FBBC05" d="M6.41 13.92a6 6 0 0 1 0-3.84V7.49H3.07a10 10 0 0 0 0 9.02l3.34-2.59Z"/></svg>',
  apple: '<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" aria-hidden="true"><path fill="#fff" d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>',
};
/** 'checking' until the server answers; then 'ready' (sign-in works), 'in' (signed in), or 'off' (no sign-in here). */
export const account = { state: 'checking', name: '', preview: false };   // preview: a test server without sign-in; progress stays in this browser
export const isLocal = () => account.preview || /^(localhost|127\.0\.0\.1|\[::1\]|.+\.localhost)$/.test(location.hostname);

function applyStatus(s) {
  account.main = s?.signedIn ? s.main : '';
  account.tag = s?.signedIn ? s.tag : '';
  account.journey = !!s?.signedIn && s.journey === true;
  account.canLink = !!s?.signedIn && s.canLink === true;
  account.preview = !!s && !s.available && s.preview === true;
  account.state = !s || !s.available ? 'off' : s.signedIn ? 'in' : 'ready';
  account.name = s && s.signedIn && typeof s.name === 'string' ? s.name.slice(0, 40) : '';
}

// The title owns the choice. No mutation runs as part of a status check.
async function change(path, body) {
  try {
    const r = await fetch(path, { method: 'POST', credentials: 'same-origin', redirect: 'error',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000) });
    if (!r.ok) {
      if (r.status === 401) applyStatus(null);
      return false;
    }
    applyStatus(await r.json());
    return path === '/auth/logout' ? account.state === 'ready' : account.state === 'in';
  } catch { return false; }
}
export const setName = main => change('/auth/name', { main });
export const linkJourney = async confirmed => confirmed === true && account.canLink === true &&
  change('/auth/link', { confirm: true });
export const startSeparateJourney = async confirmed => confirmed === true && account.state === 'in' &&
  !account.journey && change('/auth/journey', { fresh: true });
export const signOut = () => change('/auth/logout', {});

export async function check(tries = 3) {
  try {
    const r = await fetch('/auth/status', { credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(6000) });
    const s = r.ok && /json/.test(r.headers.get('content-type') || '') ? await r.json() : null;
    applyStatus(s);
  } catch (err) {
    // while the game is still starting, a busy page can miss the time limit although the answer came: ask again
    if (tries > 1) { await new Promise((done) => setTimeout(done, 400)); return check(tries - 1); }
    applyStatus(null);
  }
  return account.state;
}
export function buttons(esc) {
  if (account.state === 'in') return '<button class="btn big gold" data-act="enter">' + (account.name ? 'Play as ' + esc(account.name) : 'Play') + '</button>';
  const one = (id, name) => '<button class="btn big sso ' + id + '" data-act="signin" data-provider="' + id + '">' + PROVIDERS[id] + 'Continue with ' + name + '</button>';
  return one('google', 'Google') + one('apple', 'Apple') + one('email', 'email') +
    '<button class="btn big local" data-act="local">Continue local</button><small class="title-local">' +
    (account.state === 'off' ? 'Signing in is not connected here yet. ' : '') + 'Local play keeps your journey in this browser, without an account.</small>';
}
/** Press on a provider button. Returns 'leaving' (off to the login page), 'in' (already signed in) or 'unavailable'. */
export async function signIn(provider) {
  if (!['google', 'apple', 'email'].includes(provider)) return 'unavailable';
  if (window.self !== window.top) {
    window.open('/', '_blank', 'noopener,noreferrer');
    return 'leaving';
  }
  if (account.state !== 'ready' && account.state !== 'in') await check();
  if (account.state === 'in') return 'in';
  if (account.state === 'ready') {
    try {
      const r = await fetch('/auth/login?provider=' + provider, { method: 'POST',
        headers: { Accept: 'application/json' }, redirect: 'error', signal: AbortSignal.timeout(8000) });
      if (!r.ok) return 'unavailable';
      const dest = new URL((await r.json()).location);
      if (dest.origin !== 'https://dev.aglit.ai' || dest.pathname !== '/' || dest.username || dest.password ||
          dest.searchParams.get('login') !== '1') return 'unavailable';
      const resume = new URL(dest.searchParams.get('redirectTo'));
      if (resume.origin !== dest.origin || resume.pathname !== '/auth/game/resume') return 'unavailable';
      location.assign(dest.href);
      return 'leaving';
    } catch { return 'unavailable'; }
  }
  return 'unavailable';
}
