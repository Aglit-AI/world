// Aglitica Dev only. Only the fixed Aglit endpoint receives the one-time proof.
import { createHash, randomBytes, randomUUID } from 'node:crypto';
const login = 'https://dev.aglit.ai';
const cookie = '__Host-aglitica-dev-login';
const token = () => randomBytes(32).toString('base64url');
const hash = value => createHash('sha256').update(value).digest('hex');
const valid = value => typeof value === 'string' && /^[\w-]{43}$/.test(value);
function readCookie(req) {
  const entries = (req.headers.cookie || '').split(';').map(s => s.trim()).filter(s => s.startsWith(cookie + '='));
  return entries.length === 1 ? hash(entries[0].slice(cookie.length + 1)) : '';
}
function setCookie(res, id, age) {
  res.setHeader('Set-Cookie', cookie + '=' + id + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + age);
}
async function json(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return null;
  let body = '';
  for await (const chunk of req.setEncoding('utf8')) {
    body += chunk;
    if (body.length > 512) return null;
  }
  try {
    const obj = JSON.parse(body);
    return obj && Object.getPrototypeOf(obj) === Object.prototype && Object.keys(obj).length === 1 ? obj : null;
  } catch { return null; }
}

export function attachAuth(server, { origin, store, ipOf, guestOf }) {
  const host = new URL(origin).host;
  if (new URL(origin).origin !== origin || !origin.startsWith('https://')) throw Error('Expected an exact HTTPS origin');
  const sessions = new Map(), limits = new Map();
  const current = req => {
    const session = sessions.get(readCookie(req));
    return req.headers.host === host && session?.until > Date.now() ? session : null;
  };
  const accountOf = req => current(req)?.playerId || null;
  const sweep = setInterval(() => {
    for (const [key, v] of sessions) if (v.until <= Date.now()) sessions.delete(key);
    for (const [key, v] of limits) if (v.until <= Date.now()) limits.delete(key);
  }, 30000).unref();
  server.once('close', () => { clearInterval(sweep); sessions.clear(); });
  const save = (res, values, seconds) => {
    const id = token();
    sessions.set(hash(id), { ...values, until: Date.now() + seconds * 1000 });
    setCookie(res, id, seconds);
  };
  const status = (req, playerId) => {
    if (!playerId) return { available: true, signedIn: false };
    const { main, tag, journey } = store.profile(playerId);
    return { available: true, signedIn: true, main, tag, name: main + '#' + tag,
      journey, canLink: !journey && !!guestOf(req) };
  };
  async function handle(req, res) {
    const id = randomUUID();
    const send = (code, body) => {
      res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(body));
    };
    const log = reason => console.warn(JSON.stringify({ id, reason, target: 'world' }));
    const deny = (code, error) => { log(error); send(code, { error, id }); };
    const redirect = location => res.writeHead(303, { Location: location }).end();
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    try {
      const addr = ipOf(req);
      if (!addr || req.headers.host !== host) return deny(403, 'host');
      const url = new URL(req.url, origin);
      const path = url.pathname, q = url.searchParams;
      if (url.origin !== origin || path !== req.url.split('?')[0]) return deny(400, 'path');
      const callback = req.method === 'GET' && path === '/auth/callback';
      const read = req.method === 'GET' && path === '/auth/status';
      if (!read && !callback && (req.method !== 'POST' || req.headers.origin !== origin)) return deny(403, 'origin');
      if (!callback && req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin') return deny(403, 'site');
      const key = hash(addr + (read ? ':status' : ':change'));
      let bucket = limits.get(key);
      if (!bucket || bucket.until <= Date.now()) {
        if (limits.size >= 4096) return deny(429, 'rate_limit');
        limits.set(key, bucket = { until: Date.now() + 60000, count: 0 });
      }
      if (++bucket.count > (read ? 120 : 24)) return deny(429, 'rate_limit');
      const session = current(req), playerId = session?.playerId;
      if (read && !url.search) return send(200, status(req, playerId));
      if (callback) {
        if (!session?.state || q.get('state') !== session.state || q.getAll('state').length !== 1)
          return deny(400, 'state');
        sessions.delete(readCookie(req));
        setCookie(res, '', 0);
        if ([...q].length !== 2) return deny(400, 'callback');
        if (q.get('error') === 'access_denied') { log('cancelled'); return redirect('/'); }
        const code = q.get('code');
        if (!valid(code)) return deny(400, 'code');
        const response = await fetch(login + '/auth/game/exchange', {
          method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ target: 'world', code, verifier: session.verifier }),
        });
        if (!response.ok) return deny([400, 403, 429].includes(response.status) ? response.status : 503, 'exchange_' + response.status);
        const data = await response.json();
        if (Object.keys(data).length !== 2 || typeof data.playerId !== 'string' ||
            !/^p_[a-f0-9]{64}$/.test(data.playerId) || typeof data.displayName !== 'string' ||
            !/^Player [A-F0-9]{6}$/.test(data.displayName)) return deny(503, 'identity');
        store.profile(data.playerId);
        save(res, { playerId: data.playerId }, 300);
        return redirect('/');
      }
      if (req.method !== 'POST') return deny(405, 'method');
      if (path === '/auth/login') {
        const provider = q.get('provider');
        if (![ 'google', 'apple', 'email' ].includes(provider) || [...q].length !== 1) return deny(400, 'method_choice');
        if (sessions.size >= 2048) return deny(429, 'capacity');
        const state = token(), verifier = token();
        const query = new URLSearchParams({ target: 'world', state, challenge: hash(verifier) });
        sessions.delete(readCookie(req));
        save(res, { state, verifier }, 600);
        const resume = '/auth/game/resume?' + query;
        // Chrome applies form-action to redirects too. The title uses a same-origin
        // POST and then navigates to this fixed destination at top level.
        const leave = location => req.headers.accept === 'application/json'
          ? send(200, { location }) : redirect(location);
        const dest = new URL('/', login);
        dest.searchParams.set('login', '1');
        if (provider === 'email') dest.searchParams.set('gameEmail', '1');
        else dest.searchParams.set('provider', provider);
        dest.searchParams.set('redirectTo', login + resume);
        return leave(dest.href);
      }
      if (url.search) return deny(400, 'query');
      if (path === '/auth/logout') {
        sessions.delete(readCookie(req)); setCookie(res, '', 0);
        return send(200, status(req, null));
      }
      if (!playerId) return deny(401, 'signed_out');
      const body = await json(req);
      if (current(req) !== session) return deny(401, 'expired');
      if (path === '/auth/name') {
        const main = typeof body?.main === 'string' && body.main.normalize('NFC').trim();
        if (!main || !/^\p{L}[\p{L}\p{M}\p{N} _-]{1,19}$/u.test(main)) return deny(400, 'invalid_name');
        store.profile(playerId, main);
      } else if (path === '/auth/journey') {
        if (body?.fresh !== true) return deny(400, 'choice_required');
        if (!store.startAccount(playerId)) return deny(409, 'journey_unavailable');
      } else if (path === '/auth/link') {
        if (body?.confirm !== true) return deny(400, 'consent_required');
        const guest = guestOf(req);
        if (!guest || !store.attachAccount(guest, playerId)) return deny(409, 'already_linked_or_missing');
      } else return deny(404, 'unknown_path');
      return send(200, status(req, playerId));
    } catch { return deny(503, 'temporarily_unavailable'); }
  }
  const before = server.listeners('request');
  server.removeAllListeners('request');
  server.on('request', (req, res) => {
    if (req.url.startsWith('/auth/') && req.headers['tailscale-funnel-request'] === undefined) return void handle(req, res);
    for (const listener of before) listener.call(server, req, res);
  });
  return accountOf;
}
