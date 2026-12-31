import { validPlayerName, validPlayerTag } from '../src/net/playerHandle.js';
// World server — auth.mjs
// The game's own side of signing in. The Aglit login service proves who somebody is; this file only ever holds a one-time
// code, an opaque player id and, for checked sessions, the check that lets the server ask again whether the account is still good.
//
// Two kinds, chosen by the reviewed settings and never by a request:
//   World Dev uses checked sessions. Legacy tailnet previews use five-minute sessions.
//   Production (`login` given): version 2 of the exchange, sessions of at most 12 hours that are confirmed every five minutes.
// Checked sessions survive a restart. The save database then holds the hash of its cookie, the player id, the fixed end and the
// login service's check, encrypted with a key that only the player's own cookie gives: a copy of the database opens nothing. After a
// restart nobody counts as signed in until the login service has confirmed them again. Whoever controls the running server can still
// read live sessions, because their checks are in its memory. Nothing secret goes to the log. Unfinished sign-ins are in memory only.
import { createCipheriv, createDecipheriv, createHash, hkdfSync, randomBytes, randomUUID } from 'node:crypto';
import { addrKey } from './addr.mjs';

export const DEV_LOGIN = 'https://dev.aglit.ai';
const MINUTE = 60000, HOUR = 60 * MINUTE;
const LIMITS = { body: 512, reply: 8192, wait: 8000, signInMs: 10 * MINUTE, perVisitor: 5, signIns: 4096, perAccount: 10, visitors: 20000, asks: 2048, barred: 20000, logs: 60, wakers: 4, wakeGap: 50, patience: 2500 };
const token = () => randomBytes(32).toString('base64url');
const hash = value => createHash('sha256').update(value).digest('hex');
// Only a sealed game grant may be accepted or persisted, including on
// restart. Console sessions and provider JWTs have a different wire format.
const CHECK = /^[A-Za-z0-9_-]{60,1400}$/;

// ---- a check at rest: AES-256-GCM, a fresh nonce for every write, bound to its session, player, end and server ------------------
// The key comes from the cookie's 32 random bytes with its own label. The database knows only the SHA-256 of the cookie's text, which leads to neither.
const sealKey = raw => {
  const secret = Buffer.from(raw, 'base64url');
  if (secret.length !== 32) throw Error('Not a session cookie');
  return Buffer.from(hkdfSync('sha256', secret, Buffer.alloc(0), 'aglitica session check at rest v1', 32));
};
const bound = (place, key, player, until) => Buffer.from(JSON.stringify(['aglitica session v1', place, key, player, until]));
function seal(raw, check, ...about) {
  const nonce = randomBytes(12), c = createCipheriv('aes-256-gcm', sealKey(raw), nonce, { authTagLength: 16 });
  c.setAAD(bound(...about));
  const text = Buffer.concat([c.update(check, 'utf8'), c.final()]);
  return Buffer.concat([nonce, c.getAuthTag(), text]);
}
/** The check, or an error when the row, its place or the cookie is not the one it was sealed for. */
function unseal(raw, sealed, ...about) {
  const b = Buffer.from(sealed), d = createDecipheriv('aes-256-gcm', sealKey(raw), b.subarray(0, 12), { authTagLength: 16 });
  d.setAAD(bound(...about)); d.setAuthTag(b.subarray(12, 28));
  const check = Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8');
  if (!CHECK.test(check)) throw Error('Not a check');
  return check;
}

/** Makes room in a Map by letting the oldest entries go: a flood may push out other strangers, it can never shut the door. */
const trim = (map, max) => { for (const k of map.keys()) { if (map.size < max) return; map.delete(k); } };

/** A small request body as text, or null when it is too large. Nothing beyond the limit is kept. */
function small(req) {
  if (Number(req.headers['content-length']) > LIMITS.body) return Promise.resolve(null);
  return new Promise((ok, no) => {
    const parts = []; let n = 0;
    req.on('data', c => {
      n += c.length;
      if (n > LIMITS.body) { req.pause(); ok(null); } else parts.push(c);
    });
    req.on('end', () => ok(Buffer.concat(parts).toString('utf8')));
    req.on('error', no); req.on('close', () => no(Error('gone')));
  });
}
/** Keep the accepted keys specific to the route. */
function payload(req, text, path) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return null;
  try {
    const obj = JSON.parse(text);
    if (!obj || Object.getPrototypeOf(obj) !== Object.prototype) return null;
    const keys = Object.keys(obj);
    if (path === '/auth/profile') return keys.length === 2 && keys.includes('main') && keys.includes('tag') ? obj : null;
    if (path === '/auth/register' && keys.length === 3 && keys.every(k => ['eligible','main','tag'].includes(k))) return obj;
    if (path === '/auth/delete-account') return keys.length === 2 && keys.includes('confirm') && keys.includes('name') ? obj : null;
    if (path === '/auth/friends') return keys.every(k => k === 'action' || k === 'name') ? obj : null;
    return keys.length === 1 ? obj : null;
  } catch { return null; }
}
/** The login service's answer as an object, read only up to a limit. */
async function reply(response) {
  const parts = []; let n = 0;
  for await (const c of response.body) { n += c.length; if (n > LIMITS.reply) throw Error('Too large'); parts.push(c); }
  const v = JSON.parse(Buffer.concat(parts).toString('utf8'));
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw Error('Not an object');
  return v;
}

/**
 * opts: origin (this game's exact https origin) · store · ipOf(req) · guestOf(req)
 *  · login = the login service's exact https origin (Production); left out only by Dev
 *  · onDeleted = discard active World seats and cached channel permissions after commit
 *  · environment = the name of this server's environment: a stored session opens only where it was made
 *  · open = true lets requests from the public entrance in · every, life: times in ms, shortened only by server/authcheck.mjs.
 * Returns accountOf(req) -> player id or null.
 */
export function attachAuth(server, { origin, store, ipOf, guestOf, login, localIdentity, onDeleted, environment = '', open = false, every = 5 * MINUTE, life = 12 * HOUR }) {
  for (const o of login === undefined ? [origin] : [origin, login])
    if (typeof o !== 'string' || !o.startsWith('https://') || new URL(o).origin !== o) throw Error('Expected an exact HTTPS origin');
  const dev = login === undefined, base = dev ? DEV_LOGIN : login, host = new URL(origin).host;
  if (dev) open = false;
  const target = dev && origin === 'https://world.dev.aglit.ai' ? 'world-dev' : 'world';
  const persistent = target === 'world-dev';
  const checked = !dev || persistent;
  // Mirror Aglit's until-sign-out session convention. The issuer checks the
  // actual parent expiry and revocation. Browsers limit cookie storage time.
  const persistentUntil = Date.parse('9999-12-31T23:59:59.999Z');
  const browserLifetime = 365 * 24 * HOUR;
  if (!checked) life = 5 * MINUTE;
  const cookie = dev ? '__Host-aglitica-dev-login' : '__Host-aglitica-login';
  const goodCode = dev ? /^[\w-]{43}$/ : CHECK;
  // signIns: unfinished ones, by the hash of their state. sessions: signed in, by the hash of their cookie. Separate, so that
  // no number of unfinished sign-ins can push out somebody who is playing.
  const registrations = new Map();
  // A provider callback already in flight cannot sign in to a replacement
  // profile. Discard the temporary cutoff once all older attempts expire.
  const callbacksBlockedUntil = new Map();
  const sessions = new Map(), signIns = new Map(), limits = new Map(), asks = new Map();
  // browsers whose account was closed while they were signed in, by the hash of their cookie, until that session would have ended
  const barred = new Map();
  // stored sessions nobody has come back to since the start: key -> { player, until, sealed }
  const asleep = new Map(), place = environment + ' ' + origin, kept = checked ? store.signIns : null;
  if (kept) {
    const { rows, bars } = kept.all();
    for (const r of rows) asleep.set(r.hash, r);
    for (const r of bars) barred.set(r.hash, r.until);
  }
  /** One write to the stored sessions. A disk that refuses must not stop play: the session then lives in memory only. */
  const keep = (what, ...args) => { if (kept) try { kept[what](...args); } catch { note('store_' + what); } };

  const rawCookie = req => {
    const found = String(req.headers.cookie || '').split(';').map(s => s.trim()).filter(s => s.startsWith(cookie + '='));
    return found.length === 1 ? found[0].slice(cookie.length + 1) : '';
  };
  const keyOf = req => { const raw = rawCookie(req); return raw ? hash(raw) : ''; };
  const setCookie = (res, id, ms) => res.setHeader('Set-Cookie',
    cookie + '=' + id + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + Math.floor(ms / 1000));

  // ---- sessions ----------------------------------------------------------------------------------------------------------
  /** A session ends here at the latest: its full length, or one more interval after the last check that should have been good. */
  const endOf = s => !checked || s.waiting ? s.until : Math.min(s.until, s.good + 2 * every);
  const verifiedSession = req => {
    const s = req.headers.host === host ? sessions.get(keyOf(req)) : null;
    return s && !s.waiting && endOf(s) > Date.now() ? s : null;
  };
  // A verified identity can finish choosing a handle, but cannot use a
  // player's saves or chat until the profile exists.
  const current = req => {
    const s = verifiedSession(req);
    return s?.registration ? null : s;
  };
  const accountOf = req => current(req)?.playerId || null;
  // Keep only the session digest on a long-lived socket. Recheck expiry and
  // revocation on delivery as well as send, even when logout happens elsewhere.
  accountOf.chatCheck = req => {
    const key = keyOf(req), owner = accountOf(req);
    return () => {
      const session = sessions.get(key);
      return !!owner && !!session && !session.waiting && session.playerId === owner && endOf(session) > Date.now();
    };
  };
  const barredFor = req => Math.max(0, (barred.get(keyOf(req)) || 0) - Date.now());
  /** This request's session, also one that still waits for its first check after a restart. */
  function known(req) {
    if (req.headers.host !== host) return null;
    const key = keyOf(req), row = asleep.get(key);
    if (row) {
      asleep.delete(key);
      try {
        if (row.until <= Date.now() || row.until > (persistent ? persistentUntil : Date.now() + life)) throw Error('Over');
        const s = { key, playerId: row.player, check: unseal(rawCookie(req), row.sealed, place, key, row.player, row.until), until: row.until,
          registration: target === 'world-dev' && !store.hasProfile(row.player) ? randomUUID() : null,
          good: 0, next: 0, waiting: true, sockets: new Set(), timer: null };
        s.heard = new Promise(ok => { s.told = ok; });
        sessions.set(key, s); line(s);
      } catch { note('stored_session'); keep('drop', key); trim(asks, LIMITS.asks); asks.set(key, Date.now() + HOUR); }
    }
    return sessions.get(key) || null;
  }
  // After a restart everybody comes back at once: their first checks go out a few at a time, never as a flood.
  const queue = []; let busy = 0, last = 0, pause = null;
  function line(s) { if (!queue.includes(s)) queue.push(s); pump(); }
  function pump() {
    while (busy < LIMITS.wakers && queue.length) {
      const gap = last + LIMITS.wakeGap - Date.now();
      if (gap > 0) { pause ||= setTimeout(() => { pause = null; pump(); }, gap).unref(); return; }
      const s = queue.shift(); if (sessions.get(s.key) !== s) continue;
      last = Date.now(); busy++;
      recheck(s).finally(() => { busy--; pump(); });
    }
  }
  function end(s, again) {
    if (sessions.get(s.key) !== s) return;
    sessions.delete(s.key); clearTimeout(s.timer); s.check = ''; s.told?.();
    keep('drop', s.key);
    if (again) { trim(asks, LIMITS.asks); asks.set(s.key, Date.now() + HOUR); }
    for (const socket of s.sockets) socket.destroy();
    s.sockets.clear();
  }
  function plan(s) {
    if (sessions.get(s.key) !== s) return;
    clearTimeout(s.timer);
    const now = Date.now(), next = !checked ? s.until : Math.min(s.next, endOf(s));
    s.timer = setTimeout(() => {
      if (persistent && Date.now() >= endOf(s) && Date.now() < s.until) {
        // Sleep or an issuer outage pauses access until a fresh check succeeds.
        s.waiting = true;
        s.heard = new Promise(ok => { s.told = ok; });
        for (const socket of s.sockets) socket.destroy();
        line(s);
      } else if (Date.now() >= endOf(s)) end(s, true);
      else if (!checked) plan(s);
      else if (s.waiting) line(s);
      else recheck(s);
    }, Math.max(1, next - now)).unref();
  }
  async function recheck(s) {
    const asked = Date.now(); let code = 0;
    try {
      const r = await ask('/auth/game/check', { target, check: s.check }, Math.min(LIMITS.wait, endOf(s) - asked));
      code = r.status; await r.body?.cancel();
    } catch { /* no answer counts as 503 */ }
    if (sessions.get(s.key) !== s) return;
    s.told?.();
    if (code === 204) { s.waiting = false; s.good = asked; s.next = asked + every; }
    else if (code === 403) { note('revoked'); trim(barred, LIMITS.barred); barred.set(s.key, s.until); keep('bar', s.key, s.until); return end(s, false); }
    else if (code === 400) { note('check_refused'); return end(s, true); }
    else { note('check_' + code); s.next = Date.now() + every / 10; }
    plan(s);
    return code === 204;
  }
  // The sandboxed host can reach its authenticated local service only. Never send
  // its bearer header to the login service, even when the local service is down.
  const ask = async (path, body, wait = LIMITS.wait) => {
    const headers = { 'Content-Type': 'application/json' };
    if (localIdentity) headers.Authorization = 'Bearer ' + localIdentity.token;
    try {
      return await fetch((localIdentity?.origin || base) + path, {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(Math.max(1, Math.ceil(wait))),
        headers, body: JSON.stringify(body),
      });
    } catch (err) {
      note(err?.name === 'TimeoutError' ? 'identity_timeout' : 'identity_unreachable');
      throw err;
    }
  };
  // a socket belongs to the session it was opened with and goes when that session goes
  server.prependListener('upgrade', (req, socket) => {
    const s = known(req); if (!s) return;
    s.sockets.add(socket); socket.once('close', () => s.sockets.delete(socket));
  });

  // ---- the log: reasons only, and never more lines than a person could read ------------------------------------------------
  let lines = { at: 0, n: 0 };
  function note(reason, id) {
    const now = Date.now(); if (now - lines.at > MINUTE) lines = { at: now, n: 0 };
    if (++lines.n <= LIMITS.logs) console.warn(JSON.stringify({ id, reason, target: 'world' }));
  }
  const sweep = setInterval(() => {
    const now = Date.now();
    for (const map of [signIns, registrations, limits]) for (const [k, v] of map) if (v.until <= now) map.delete(k);
    for (const [k, r] of asleep) if (r.until <= now) { asleep.delete(k); keep('drop', k); }
    for (const map of [asks, barred, callbacksBlockedUntil]) for (const [k, until] of map) if (until <= now) map.delete(k);
  }, 30000).unref();
  server.once('close', () => { 
    // stopping ends nobody's session: the stored ones wait for the next start
    clearInterval(sweep); clearTimeout(pause); queue.length = 0;
    for (const s of sessions.values()) { clearTimeout(s.timer); s.check = ''; for (const socket of s.sockets) socket.destroy(); }
    sessions.clear(); signIns.clear(); registrations.clear(); asleep.clear(); callbacksBlockedUntil.clear();
  });

  const status = (req, playerId) => {
    const setup = verifiedSession(req)?.registration;
    if (setup) return { available: true, signedIn: false, registration: setup };
    const pending = registrations.get(keyOf(req));
    if (!playerId) return { available: true, signedIn: false, ...(pending?.until > Date.now() ? { registration: pending.id } : {}), ...(sessions.get(keyOf(req))?.waiting ? { waiting: true } : {}), ...(barredFor(req) ? { closed: true } : {}), ...(asks.get(keyOf(req)) > Date.now() ? { again: true } : {}) };
    const { main, tag, journey, nextChange } = store.profile(playerId);
    // who: the same for this account whatever it is called, so a browser can tell whose journey it holds; it opens nothing
    return { available: true, signedIn: true, main, tag, nextChange, newProfile: current(req)?.newProfile === true, name: main + '#' + tag, who: store.journeyOwner(playerId),
      journey, canLink: !journey && !!guestOf(req) };
  };

  async function handle(req, res) {
    const id = randomUUID();
    let callback = false;
    const send = (code, body) => {
      // somebody coming back from the login page sees words and a way on, not data
      const page = callback && code >= 400 && /\btext\/html\b/.test(req.headers.accept || '');
      res.writeHead(code, { 'Content-Type': (page ? 'text/html' : 'application/json') + '; charset=utf-8' });
      res.end(page ? '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>World</title><h1>You are not signed in</h1><p>' +
        (code === 503 ? 'Signing in is not working right now. Try again in a moment.' : code === 429 ? 'Too many tries. Wait a minute, then try again.' : 'This sign-in ran out, was already used or is not allowed. Please start again.') +
        '</p><p><a href="/">Back to the game</a></p></html>' : JSON.stringify(body));
    };
    const deny = (code, error) => { note(error, id); send(code, { error, id }); };
    const redirect = location => res.writeHead(303, { Location: location }).end();
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    // a body nobody reads must not keep the connection busy
    if (req.headers['transfer-encoding'] !== undefined || Number(req.headers['content-length']) > LIMITS.body) res.setHeader('Connection', 'close');
    try {
      const visitor = addrKey(ipOf(req));
      if (!visitor || req.headers.host !== host) return deny(403, 'host');
      const url = new URL(req.url, origin);
      const path = url.pathname, q = url.searchParams;
      if (url.origin !== origin || path !== req.url.split('?')[0]) return deny(400, 'path');
      callback = req.method === 'GET' && path === '/auth/callback';
      const read = req.method === 'GET' && path === '/auth/status';
      if (!read && !callback && (req.method !== 'POST' || req.headers.origin !== origin)) return deny(403, 'origin');
      if (!callback && req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin') return deny(403, 'site');
      // the way back is a page the browser goes to, never a picture, frame or script inside another site
      if (callback && req.headers['sec-fetch-dest'] && req.headers['sec-fetch-dest'] !== 'document') return deny(403, 'site');
      const key = hash(visitor + (read ? ':status' : ':change'));
      let bucket = limits.get(key);
      if (!bucket || bucket.until <= Date.now()) {
        limits.delete(key); trim(limits, LIMITS.visitors);
        limits.set(key, bucket = { until: Date.now() + MINUTE, count: 0 });
      }
      if (++bucket.count > (read ? 120 : 24)) return deny(429, 'rate_limit');
      const back = known(req);
      // after a restart the first answer is usually there at once; otherwise the page hears that its account is still being checked
      if (read && back?.waiting) await Promise.race([back.heard, new Promise(ok => setTimeout(ok, LIMITS.patience).unref())]);
      if (read && !url.search) {
        if (persistent && verifiedSession(req)) setCookie(res, rawCookie(req), browserLifetime);
        return send(200, status(req, accountOf(req)));
      }
      if (callback) return await finish(req, res, q, { deny, redirect, id });
      if (req.method !== 'POST') return deny(405, 'method');
      const text = await small(req);
      if (text === null) { res.setHeader('Connection', 'close'); return deny(413, 'too_large'); }
      // Deletion rechecks the session again after its live identity request.
      const session = current(req), playerId = session?.playerId;
      if (path === '/auth/login') {
        const provider = q.get('provider');
        if ((!['google', 'apple'].includes(provider) && !(target === 'world-dev' && provider === 'resume')) || [...q].length !== 1) return deny(400, 'method_choice');
        const go = begin(req, res, visitor, provider);
        // the game's page asks for the address: its content policy lets no form lead to another site
        return req.headers.accept === 'application/json' ? send(200, { go }) : redirect(go);
      }
      if (url.search) return deny(400, 'query');
      const owner = req.headers['x-journey-owner'];
      if (owner !== undefined && owner !== (playerId ? store.journeyOwner(playerId) : 'guest')) return deny(409, 'account_changed');
      if (path === '/auth/register') {
        const key = keyOf(req), setup = verifiedSession(req);
        const pending = setup?.registration
          ? { id: setup.registration, until: endOf(setup), data: { playerId: setup.playerId } }
          : registrations.get(key);
        if (!pending || pending.until <= Date.now() || playerId) return deny(409, 'registration_expired');
        const profile = payload(req, text, path);
        if (profile?.eligible !== pending.id) return deny(400, 'confirmation_required');
        // A second tab may have finished the same player's first sign-in.
        if (store.hasProfile(pending.data.playerId)) return deny(409, 'registration_expired');
        if ((setup?.registration || 'main' in profile) && (!validPlayerName(profile.main) || !validPlayerTag(profile.tag)))
          return deny(400, 'invalid_handle');
        const saved = store.profile(pending.data.playerId, profile.main, profile.tag);
        if (!saved) return deny(409, 'handle_taken');
        if (setup?.registration) {
          setup.registration = null;
          setup.newProfile = true;
          return redirect('/');
        }
        registrations.delete(key);
        return complete(res, redirect, pending.data, pending.asked, key, saved);
      }
      if (path === '/auth/logout') {
        registrations.delete(keyOf(req));
        if (sessions.has(keyOf(req))) end(sessions.get(keyOf(req)), false);
        asks.delete(keyOf(req)); if (!barredFor(req)) setCookie(res, '', 0);        // signing out does not open the door again
        return send(200, status(req, null));
      }
      if (!playerId) return deny(401, 'signed_out');
      const body = payload(req, text, path);
      if (path === '/auth/profile') {
        if (owner === undefined || !store.hasProfile(playerId)) return deny(409, 'account_changed');
        if (!validPlayerName(body?.main) || !validPlayerTag(body?.tag)) return deny(400, 'invalid_handle');
        const saved = store.profile(playerId, body.main, body.tag);
        if (!saved) return deny(409, 'handle_taken');
        if (saved.error === 'rename_cooldown') return send(409, saved);
        return send(200, status(req, playerId));
      }
      if (path === '/auth/delete-account') {
        if (owner === undefined) return deny(409, 'account_changed');
        if (body?.confirm !== 'DELETE' || typeof body.name !== 'string' || !body.name) return deny(400, 'confirmation_required');
        const profile = store.readProfile(playerId);
        if (!profile || profile.main + '#' + profile.tag !== body.name) return deny(409, 'account_changed');
        // Require a positive answer for this operation, never a cached or
        // grace-period answer. Legacy preview grants expire in five minutes.
        const deadline = endOf(session);
        const verified = !checked || await recheck(session);
        if (current(req) !== session || Date.now() >= deadline) return deny(401, 'signed_out');
        if (!verified) return deny(503, 'verification_unavailable');

        // No awaits between checking the session, committing the scoped
        // deletion and revoking every cookie. An unrelated guest save stays.
        const clearGuest = !guestOf(req);
        if (!store.deleteAccount(playerId, owner, body.name)) return deny(409, 'account_changed');
        callbacksBlockedUntil.set(hash(playerId), Date.now() + LIMITS.signInMs);
        for (const [key, pending] of registrations) if (pending.data.playerId === playerId) registrations.delete(key);
        for (const [key, row] of asleep) if (row.player === playerId) asleep.delete(key);
        for (const s of sessions.values()) if (s.playerId === playerId) end(s, false);
        try { onDeleted?.(playerId, body.name); } catch { note('room_cleanup'); }
        setCookie(res, '', 0);
        if (clearGuest) res.appendHeader('Set-Cookie', '__Host-aglitica=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
        return send(200, { deleted: true });
      }
      if (path === '/auth/friends') {
        if (!body || !['list', 'find', 'add', 'accept', 'remove'].includes(body.action) ||
            (body.name !== undefined && (typeof body.name !== 'string' || body.name.length > 64)) ||
            (body.action !== 'list' && !body.name?.trim())) return deny(400, 'invalid_friend_request');
        return send(200, store.friends(playerId, body));
      }
      if (path === '/auth/journey') {
        if (body?.fresh !== true) return deny(400, 'choice_required');
        if (!store.startAccount(playerId)) return deny(409, 'journey_unavailable');
      } else if (path === '/auth/link') {
        if (body?.confirm !== true) return deny(400, 'consent_required');
        const guest = guestOf(req);
        if (!guest || !store.attachAccount(guest, playerId)) return deny(409, 'already_linked_or_missing');
      } else return deny(404, 'unknown_path');
      return send(200, status(req, playerId));
    } catch {
      if (res.headersSent) return res.destroy();
      return deny(503, 'temporarily_unavailable');
    }
  }

  /** Starts a sign-in for this browser and returns where to go. Two tabs may both start one; the first to finish wins. */
  function begin(req, res, visitor, provider) {
    registrations.delete(keyOf(req));
    const old = sessions.get(keyOf(req)); if (old) end(old, false);
    asks.delete(keyOf(req));
    const now = Date.now(), mine = [], had = keyOf(req);
    let browser = null;
    for (const [k, v] of signIns) {
      if (v.until <= now) { signIns.delete(k); continue; }
      if (v.visitor === visitor) mine.push(k);
      if (had && v.browser.key === had && !v.browser.done) browser = v.browser;
    }
    while (mine.length >= LIMITS.perVisitor) signIns.delete(mine.shift());        // their own oldest one
    trim(signIns, LIMITS.signIns);
    const bar = barredFor(req), id = browser || bar ? rawCookie(req) : token(), state = token(), verifier = token();
    browser ||= { key: hash(id), done: false };
    signIns.set(hash(state), { browser, visitor, verifier, until: now + LIMITS.signInMs });
    setCookie(res, id, Math.max(bar, LIMITS.signInMs));
    const query = new URLSearchParams({ target, state, challenge: hash(verifier), ...(dev ? {} : { v: '2' }) });
    // The same-origin resume route exchanges the selected provider's Console
    // session for a one-time World grant. Keep the login choice explicit even
    // when the browser already has a Console session for another account.
    const resume = new URL('/auth/game/resume?' + query, base);
    // A returning player may explicitly reuse the current Aglit browser
    // session. The same issuer, state, verifier and callback checks apply.
    if (provider === 'resume') return resume.href;
    const dest = new URL('/', base);
    dest.search = new URLSearchParams({ login: '1', provider, reauth: '1', redirectTo: resume.href });
    return dest.href;
  }

  /** The way back from the login page: one state, one browser, one code, each good once. */
  async function finish(req, res, q, { deny, redirect, id }) {
    const states = q.getAll('state'), key = states.length === 1 ? hash(states[0]) : '', going = signIns.get(key), had = keyOf(req);
    if (!going || going.until <= Date.now() || !had || going.browser.key !== had || going.browser.done) return deny(400, 'state');
    signIns.delete(key);
    const others = () => [...signIns.values()].some(v => v.browser === going.browser);
    if (!others() && !barredFor(req)) setCookie(res, '', 0);
    if ([...q].length !== 2) return deny(400, 'callback');
    if (q.get('error') === 'access_denied') { note('cancelled', id); return redirect('/'); }
    const code = q.get('code');
    if (!code || !goodCode.test(code)) return deny(400, 'code');
    const asked = Date.now();
    const response = await ask('/auth/game/exchange', { target, code, verifier: going.verifier, ...(checked ? { check: true } : {}) });
    if (!response.ok) { await response.body?.cancel(); return deny([400, 403, 429].includes(response.status) ? response.status : 503, 'exchange_' + response.status); }
    const data = await reply(response);
    if (Object.keys(data).length !== (checked ? 3 : 2) || typeof data.playerId !== 'string' ||
        !/^p_[a-f0-9]{64}$/.test(data.playerId) || typeof data.displayName !== 'string' ||
        !/^Player [A-F0-9]{6}$/.test(data.displayName) || (checked && (typeof data.check !== 'string' || !CHECK.test(data.check)))) return deny(503, 'identity');
    if (going.until <= Date.now() || going.until <= (callbacksBlockedUntil.get(hash(data.playerId)) || 0))
      return deny(400, 'state');
    if (going.browser.done) return deny(400, 'state');                              // the other tab was faster
    going.browser.done = true;
    for (const [k, v] of signIns) if (v.browser === going.browser) signIns.delete(k);
    if (!store.hasProfile(data.playerId)) {
      // Preserve the checked sign-in while the player chooses a name, even
      // across a Dev restart. Other deployments keep their original flow.
      if (target === 'world-dev' && !barredFor(req)) return complete(res, redirect, data, asked, had, null);
      const raw = barredFor(req) ? rawCookie(req) : token();
      const ttl = Math.min(LIMITS.signInMs, life, every);
      trim(registrations, LIMITS.signIns);
      registrations.set(hash(raw), { id: randomUUID(), data, asked, until: asked + ttl });
      setCookie(res, raw, Math.max(1000, barredFor(req), ttl));
      return redirect('/');
    }
    return complete(res, redirect, data, asked, had);
  }

  function complete(res, redirect, data, asked, had, profile = store.profile(data.playerId)) {
    const newProfile = profile?.created === true;
    if (barred.delete(had)) keep('unbar', had);
    // one account cannot fill the memory either: its own oldest session makes room
    const same = [...sessions.values(), ...[...asleep.values()].filter(r => r.player === data.playerId)].filter(s => (s.playerId || s.player) === data.playerId).sort((x, y) => x.until - y.until);
    while (same.length >= LIMITS.perAccount) { const s = same.shift(); if (s.key) end(s, true); else { asleep.delete(s.hash); keep('drop', s.hash); } }
    const raw = token(), s = { key: hash(raw), playerId: data.playerId, newProfile, registration: profile ? null : randomUUID(), check: checked ? data.check : '', until: persistent ? persistentUntil : asked + life, good: asked, next: asked + every, sockets: new Set(), timer: null };
    sessions.set(s.key, s); plan(s);
    if (kept) try { kept.put(s.key, s.playerId, s.until, seal(raw, s.check, place, s.key, s.playerId, s.until)); } catch { note('store_put'); }
    setCookie(res, raw, persistent ? browserLifetime : life);
    return redirect('/');
  }

  // A closed account does not simply come back as a guest from the same browser: until its session would have ended, that browser gets no
  // shared world and no new saves here. Its page keeps working, so playing alone does too. Nobody else at that address is affected.
  const emit = server.emit;
  server.emit = function (ev, req, out, ...rest) {
    if (ev === 'upgrade' && barredFor(req)) { out.on('error', () => {}); out.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); return true; }
    return emit.call(this, ev, req, out, ...rest);
  };
  const before = server.listeners('request');
  server.removeAllListeners('request');
  server.on('request', (req, res) => {
    if (req.url.startsWith('/auth/') && (open || req.headers['tailscale-funnel-request'] === undefined)) return void handle(req, res);
    // an account that is still being checked has no saves here yet, and its journey must not land in a guest's
    if (/^\/save(?:[/?]|$)/.test(req.url)) {
      const shut = barredFor(req), waiting = !shut && known(req)?.waiting;
      if (shut || waiting) {
        res.writeHead(shut ? 403 : 503, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Connection: 'close' });
        return void res.end(JSON.stringify({ error: shut ? 'This account is closed.' : 'Your account is being checked. Your journey is safe in this browser.' }));
      }
    }
    for (const listener of before) listener.call(server, req, res);
  });
  return accountOf;
}
