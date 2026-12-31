// World server — authcheck.mjs:  node server/authcheck.mjs [port]
// Checks the game's side of signing in against a pretend login service on this computer, including the ways somebody would attack it.
// Nothing here is a real account, address or secret: every value is made for this run. Prints one line per check, exits 1 if one failed.
// It uses [port] and the few after it for whole hosted servers (default 8841). Takes under a minute.
import http from 'node:http';
import { createDecipheriv, createHash, hkdfSync, randomBytes } from 'node:crypto';
import { cpSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { attach } from './index.mjs';
import { open as openStore, attach as attachStore } from './store.mjs';
import { attachAuth, DEV_LOGIN } from './auth.mjs';
import { start, loginOf } from './hosted.mjs';

const LOGIN = 'https://login.example', ORIGIN = 'https://game.example', FIRST = Number(process.argv[2] || 8841);
let failed = 0, passed = 0;
const check = (name, ok, more = '') => { ok ? passed++ : failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (ok || more === '' ? '' : '  [' + (typeof more === 'string' ? more : JSON.stringify(more)) + ']')); };
const part = (name) => console.log('\n' + name);
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 4000) { const end = Date.now() + ms; for (;;) { const v = await fn(); if (v) return v; if (Date.now() > end) return null; await wait(10); } }
const sha = (v) => createHash('sha256').update(v).digest('hex');
const person = (c) => 'p_' + c.repeat(64);
const tmp = mkdtempSync(path.join(tmpdir(), 'signin-')), logs = [];
console.warn = (line) => logs.push(String(line));

// ---- the pretend login service: strict about what the game may send -----------------------------------------------------------
const svc = { codes: new Map(), checks: new Map(), answer: 204, hold: 0, reply: null, exchange: 200, now: 0, most: 0, exchanges: [], rechecks: [], wrong: [], addresses: new Set() };
const service = http.createServer(async (req, res) => {
  let raw = ''; for await (const c of req) raw += c;
  let b = {}; try { b = JSON.parse(raw); } catch { svc.wrong.push('not JSON'); }
  if (svc.hold && req.url !== '/auth/game/exchange' || svc.hold && svc.hold < 1000) await wait(svc.hold);
  const end = (code, v) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(v === undefined ? undefined : typeof v === 'string' ? v : JSON.stringify(v)); };
  if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') { svc.wrong.push(req.method + ' ' + req.url); return end(405); }
  if (req.url === '/auth/game/exchange') {
    svc.exchanges.push(b);
    if (svc.exchange !== 200) return end(svc.exchange, {});
    const known = svc.codes.get(b.code); svc.codes.delete(b.code);              // good once
    if (!known || known.challenge !== sha(String(b.verifier)) || b.target !== 'world') return end(400, {});
    if (svc.reply) return end(200, svc.reply);
    const c = randomBytes(64).toString('base64url'); svc.checks.set(c, known.player);
    return end(200, { playerId: known.player, displayName: 'Player ' + sha(known.player).slice(0, 6).toUpperCase(), ...(b.check === true ? { check: c } : {}) });
  }
  if (req.url === '/auth/game/check') {
    svc.rechecks.push({ at: Date.now(), ...b }); svc.most = Math.max(svc.most, ++svc.now); await wait(5); svc.now--;
    if (Object.keys(b).join() !== 'target,check' || b.target !== 'world' || !svc.checks.has(b.check)) svc.wrong.push('check body');
    return end(svc.answer);
  }
  svc.wrong.push(req.url); end(404);
});
await new Promise((ok) => service.listen(0, '127.0.0.1', ok));
const realFetch = globalThis.fetch;
globalThis.fetch = (url, o) => {                      // the two pretend addresses lead here, nothing may leave this computer
  const u = new URL(url); svc.addresses.add(u.origin);
  if (u.origin !== LOGIN && u.origin !== DEV_LOGIN) throw Error('A request to another address: ' + u.origin);
  return realFetch('http://127.0.0.1:' + service.address().port + u.pathname + u.search, o);
};
/** What the login page does once somebody has signed in there: a one-time code tied to the challenge. */
function approve(challenge, player, size = 200) { const code = randomBytes(size).toString('base64url').slice(0, size); svc.codes.set(code, { challenge, player }); return code; }

// ---- a game server and browsers ----------------------------------------------------------------------------------------------
let made = 0;
async function game({ dir, ...opts } = {}) {
  if (!dir) { dir = path.join(tmp, 'g' + ++made); mkdirSync(dir); }
  const server = http.createServer((_q, r) => { r.writeHead(404); r.end(); }), store = openStore(dir);
  const ipOf = (req) => String(req.headers['x-forwarded-for'] || '').split(',').pop().trim();
  let accountOf;
  const coop = attach(server, { origin: ORIGIN, ipOf, maxPerIp: 50, maxLinks: 50 });
  const { guestOf } = attachStore(server, { store, origin: ORIGIN, ipOf, needAddr: true, accountOf: (r) => accountOf?.(r) });
  accountOf = attachAuth(server, { store, origin: ORIGIN, ipOf, guestOf, login: LOGIN, open: true, ...opts });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  return { port: server.address().port, store, dir, close: () => { coop.close(); server.closeAllConnections(); return new Promise((ok) => server.close(ok)); } };
}
const agent = new http.Agent({ keepAlive: true, maxSockets: 24 });
class Browser {
  constructor(port, ip) { this.port = port; this.ip = ip; this.jar = new Map(); }
  get cookie() { return [...this.jar].map(([k, v]) => k + '=' + v).join('; '); }
  headers(over) {
    const h = { Host: 'game.example', Origin: ORIGIN, 'X-Forwarded-For': '6.6.6.6, ' + this.ip, Cookie: this.cookie, ...over };
    for (const k of Object.keys(h)) if (h[k] === undefined || h[k] === '') delete h[k];
    return h;
  }
  ask(method, at, body, over = {}) {
    const data = body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body);
    return new Promise((ok, no) => {
      const q = http.request({ host: '127.0.0.1', port: this.port, method, path: at, agent, headers: this.headers({ ...(data !== undefined ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {}), ...over }) }, (r) => {
        let raw = ''; r.on('data', (c) => { raw += c; }); r.on('error', no);
        r.on('end', () => {
          const set = r.headers['set-cookie'] || [];
          for (const c of set) { const [, k, v, rest] = /^([^=]+)=([^;]*)(.*)$/.exec(c); if (/Max-Age=0(;|$)/.test(rest)) this.jar.delete(k); else this.jar.set(k, v); }
          let json = null; try { json = JSON.parse(raw); } catch { /* text */ }
          ok({ code: r.statusCode, set, raw, json, to: r.headers.location, h: r.headers });
        });
      });
      q.on('error', no); q.end(data);
    });
  }
  post(at, body = {}, over) { return this.ask('POST', at, body, over); }
  get(at, over) { return this.ask('GET', at, undefined, { Origin: undefined, ...over }); }
  async begin(provider = 'google') {
    const r = await this.post('/auth/login?provider=' + provider, undefined), u = r.to && new URL(r.to);
    const resume = u && new URL(u.searchParams.get('redirectTo')), q = resume && resume.searchParams;
    return { r, u, resume, q, state: q && q.get('state'), challenge: q && q.get('challenge') };
  }
  async back(state, code) {
    const r = await this.get('/auth/callback?state=' + state + '&code=' + code);
    const registration = r.code === 303 && (await this.status()).registration;
    if (registration) return this.post('/auth/register', { eligible: registration });
    return r;
  }
  async signIn(player) { const b = await this.begin(); return this.back(b.state, approve(b.challenge, player)); }
  async status() { return (await this.get('/auth/status')).json; }
  /** An open game socket: { status } and, once it is gone, closed = true. */
  socket() {
    return new Promise((ok) => {
      const q = http.request({ host: '127.0.0.1', port: this.port, path: '/ws', headers: this.headers({ Connection: 'Upgrade', Upgrade: 'websocket', 'Sec-WebSocket-Version': '13', 'Sec-WebSocket-Key': randomBytes(16).toString('base64') }) });
      q.on('upgrade', (_r, s) => { const o = { status: 101, closed: false, end: () => s.destroy() }; s.resume(); s.on('error', () => {}); s.on('close', () => { o.closed = true; }); ok(o); });
      q.on('response', (r) => { r.resume(); ok({ status: r.statusCode }); }); q.on('error', () => ok({ status: 0 })); q.end();
    });
  }
}
const sessionCookie = '__Host-aglitica-login';

async function contract() {
  part('Signing in as agreed');
  const g = await game(), a = new Browser(g.port, '203.0.113.1');
  const one = await a.begin('google');
  const ways = []; for (const w of ['google', 'apple', 'email', 'other']) { const x = await new Browser(g.port, '203.0.113.3').begin(w); ways.push(x.u ? x.u.searchParams.get('provider') : x.r.code); }
  check('Only Google and Apple lead to the requested provider', ways.join() === 'google,apple,400,400', ways);
  check('goes to the login service from the settings with target, state, challenge and v=2, nothing else', one.r.code === 303 && one.u.origin === LOGIN && one.u.pathname === '/' && one.u.searchParams.get('login') === '1' && one.u.searchParams.get('reauth') === '1' && one.resume.origin === LOGIN && one.resume.pathname === '/auth/game/resume' && [...one.q.keys()].sort().join() === 'challenge,state,target,v' && one.q.get('target') === 'world' && one.q.get('v') === '2', one.r.to);
  const viaPage = await a.post('/auth/login?provider=apple', undefined, { Accept: 'application/json' });
  check('tells the game\'s own page the address instead of redirecting it', viaPage.code === 200 && viaPage.json.go.startsWith(LOGIN + '/?login=1&provider=apple&'));
  const forged = await new Browser(g.port, '203.0.113.2').ask('POST', '/auth/login?provider=google', undefined, { 'X-Forwarded-Host': 'evil.example', 'X-Forwarded-Proto': 'http', Forwarded: 'host=evil.example' });
  check('no header changes the address', forged.to.startsWith(LOGIN + '/') && !forged.to.includes('evil'));
  const before = a.jar.get(sessionCookie), done = await a.back(one.state, approve(one.challenge, person('a')));
  check('comes back to the game signed in', done.code === 303 && done.to === '/' && (await a.status()).signedIn);
  const cookie = done.set.at(-1) || '';
  check('the cookie is new, private to this address and lasts 12 hours', done.set.length === 1 && a.jar.get(sessionCookie) !== before && /^__Host-aglitica-login=[\w-]{43}; Path=\/; HttpOnly; Secure; SameSite=Lax; Max-Age=43200$/.test(cookie), cookie);
  const sent = svc.exchanges.at(-1), secret = [...svc.checks.keys()].at(-1);
  check('the exchange carries target, code, verifier and check: true', Object.keys(sent).sort().join() === 'check,code,target,verifier' && sent.check === true);
  check('the check never leaves the server', !JSON.stringify([await a.status(), done.h, logs]).includes(secret));
  for (const [size, good] of [[59, false], [60, true], [1400, true], [1401, false]]) {
    const b = new Browser(g.port, '203.0.113.' + (10 + size % 7)), s = await b.begin(), r = await b.back(s.state, approve(s.challenge, person('b'), size));
    check('a code of ' + size + ' characters is ' + (good ? 'taken' : 'refused'), good ? r.code === 303 : r.code === 400, r.code);
  }
  const odd = new Browser(g.port, '203.0.113.30'), so = await odd.begin();
  check('a code with other characters is refused', (await odd.back(so.state, 'x'.repeat(70) + '%2e')).code === 400);
  const good = { playerId: person('c'), displayName: 'Player ABCDEF', check: 'y'.repeat(86) }, bad = [{ ...good, check: 's1.' + 'a'.repeat(72) + '.signature' }, { ...good, more: 1 }, { playerId: good.playerId, displayName: good.displayName }, { ...good, check: 5 }, { ...good, check: 'a\nb'.repeat(10) }, { ...good, playerId: 'p_1' }, { ...good, displayName: '<b>' }, [good], 'x'.repeat(100), JSON.stringify({ ...good, displayName: 'P'.repeat(20000) })];
  let let_in = 0;
  for (const [i, v] of bad.entries()) { const b = new Browser(g.port, '203.0.114.' + (i + 1)), s = await b.begin(); svc.reply = v; const r = await b.back(s.state, approve(s.challenge, person('c'))); if (r.code !== 503 || (await b.status()).signedIn) let_in++; }
  svc.reply = null; check('any other reply than exactly playerId, displayName and check signs nobody in', !let_in, let_in);

  part('Names, and the journey of this browser');
  const p = new Browser(g.port, '203.0.113.40'), start = await p.post('/save/start');
  check('without an account the game keeps working', start.code === 200 && (await p.socket()).status === 101);
  const out = await p.status(); check('and shows no name with a hashtag', out.available && !out.signedIn && !('email' in out) && !('name' in out) && !('tag' in out));
  const guestKey = p.jar.get('__Host-aglitica');
  await p.signIn(person('d')); const st = await p.status();
  check('signed in, the unique name has a four-digit tag', /^Player(?:[2-9]|[1-9]\d+)?#\d{4}$/.test(st.name) && st.name === st.main + '#' + st.tag, st.name); check('the journey of this browser is offered, not taken', st.canLink && !st.journey);
  check('no consent, no move', (await p.post('/auth/link', { confirm: false })).code === 400 && (await p.post('/auth/link', {})).code === 400 && !(await p.status()).journey);
  check('nothing uploads itself before that', (await p.post('/save/start')).code === 409);
  check('with consent it moves', (await p.post('/auth/link', { confirm: true })).json.journey === true);
  p.jar.set('__Host-aglitica', guestKey); check('once only', (await p.post('/auth/link', { confirm: true })).code === 409);
  const thief = new Browser(g.port, '203.0.113.41'); thief.jar.set('__Host-aglitica', guestKey); await thief.signIn(person('e'));
  check('and nobody else can move it again', !(await thief.status()).canLink && (await thief.post('/auth/link', { confirm: true })).code === 409);

  part('Signing out');
  const s1 = await p.socket();
  const tries = [await p.get('/auth/logout'), await p.post('/auth/logout', {}, { Origin: 'https://evil.example' }), await p.post('/auth/logout', {}, { Origin: undefined }), await p.post('/auth/logout', {}, { Origin: 'null' }), await p.post('/auth/logout', {}, { 'Sec-Fetch-Site': 'cross-site' }), await p.post('/auth/logout', {}, { 'Sec-Fetch-Site': 'same-site' })];
  check('only by a POST from the game itself', tries.every((r) => r.code === 403) && (await p.status()).signedIn, tries.map((r) => r.code));
  const kept = p.jar.get(sessionCookie); await p.post('/auth/logout'); p.jar.set(sessionCookie, kept);
  check('then the old cookie opens nothing and the socket is closed', !(await p.status()).signedIn && !!(await until(() => s1.closed)));
  g.close();
}

async function attacks() {
  part('Attacks');
  const g = await game(), v = new Browser(g.port, '198.51.100.1');
  const hosts = []; for (const h of ['evil.example', 'game.example:443', 'game.example.evil.example', 'GAME.example.']) hosts.push((await v.get('/auth/status', { Host: h })).code, (await v.post('/auth/login?provider=google', undefined, { Host: h })).code);
  check('another host name is refused', hosts.every((c) => c === 403), hosts);
  const origins = []; for (const o of ['https://evil.example', 'http://game.example', 'https://game.example:444', 'https://game.example.evil.example', 'null', undefined]) origins.push((await v.post('/auth/login?provider=google', undefined, { Origin: o })).code);
  check('another origin is refused', origins.every((c) => c === 403), origins);
  check('a visitor without an address is refused', (await v.get('/auth/status', { 'X-Forwarded-For': 'nonsense' })).code === 403);

  const s = await v.begin(), code = approve(s.challenge, person('1'));
  const thief = new Browser(g.port, '198.51.100.2');
  check('a stolen state is useless in another browser', (await thief.back(s.state, code)).code === 400);
  await thief.begin(); check('also when that browser has a sign-in of its own', (await thief.back(s.state, code)).code === 400);
  check('and trying does not spoil it for its owner', (await v.back(s.state, code)).code === 303);
  const n = svc.exchanges.length;
  check('the same way back works once', (await v.back(s.state, code)).code === 400 && svc.exchanges.length === n && (await v.status()).signedIn);
  const w = new Browser(g.port, '198.51.100.3'), sw = await w.begin();
  check('a used code is refused', (await w.back(sw.state, code)).code === 400 && !(await w.status()).signedIn);
  const m = new Browser(g.port, '198.51.100.4'), sm = await m.begin(), other = await thief.begin();
  check('a code made for somebody else\'s sign-in is refused', (await m.back(sm.state, approve(other.challenge, person('2')))).code === 400 && !(await m.status()).signedIn);
  const dup = new Browser(g.port, '198.51.100.5'), sd = await dup.begin();
  check('a doubled state is refused', (await dup.get('/auth/callback?state=' + sd.state + '&state=x&code=' + 'x'.repeat(80))).code === 400);
  check('further parameters are refused', (await dup.get('/auth/callback?state=' + sd.state + '&next=//evil.example&code=' + 'x'.repeat(80))).code === 400);
  const inside = new Browser(g.port, '198.51.100.6'), si = await inside.begin();
  check('the way back cannot run as a frame or picture', (await inside.get('/auth/callback?state=' + si.state + '&code=' + approve(si.challenge, person('3')), { 'Sec-Fetch-Dest': 'iframe' })).code === 403);
  const human = await inside.get('/auth/callback?state=nothing&code=' + 'x'.repeat(80), { Accept: 'text/html,*/*' });
  check('a person who comes back too late reads words, with a way back', human.code === 400 && /href="\/"/.test(human.raw) && !human.raw.includes('xxx'));
  const no = await inside.get('/auth/callback?state=' + (await inside.begin()).state + '&error=access_denied');
  check('cancelling leads back to the game, signed out', no.code === 303 && no.to === '/' && !(await inside.status()).signedIn);

  const f = new Browser(g.port, '198.51.100.7'); f.jar.set(sessionCookie, 'A'.repeat(43)); const sf = await f.begin();
  check('a cookie planted before is replaced at the start', f.jar.get(sessionCookie) !== 'A'.repeat(43)); const mid = f.jar.get(sessionCookie);
  await f.back(sf.state, approve(sf.challenge, person('4'))); const spy = new Browser(g.port, '198.51.100.8');
  spy.jar.set(sessionCookie, mid); check('and again at the end: the cookie from before signing in opens nothing', !(await spy.status()).signedIn && (await f.status()).signedIn);
  const twice = await f.get('/auth/status', { Cookie: f.cookie + '; ' + sessionCookie + '=' + 'B'.repeat(43) }); check('two session cookies at once count as none', !twice.json.signedIn);

  const t = new Browser(g.port, '198.51.100.9'), t1 = await t.begin(), t2 = await t.begin('apple'), jar = t.cookie;
  svc.hold = 60; const both = await Promise.all([[t1, '5'], [t2, '6']].map(([x, c]) => t.get('/auth/callback?state=' + x.state + '&code=' + approve(x.challenge, person(c)), { Cookie: jar }))); svc.hold = 0;
  check('two sign-ins at once in one browser: exactly one wins', both.map((r) => r.code).sort().join() === '303,400', both.map((r) => r.code));
  const z = new Browser(g.port, '198.51.100.10'), z1 = await z.begin(); await z.begin();
  check('two tabs: the first one started still works', (await z.back(z1.state, approve(z1.challenge, person('7')))).code === 303);

  const sizes = []; for (const at of ['/auth/name', '/auth/journey', '/auth/logout', '/auth/login?provider=google']) sizes.push((await z.post(at, 'x'.repeat(200000)).catch(() => ({ code: 413 }))).code);
  check('a body that is too large is refused and changes nothing', sizes.every((c) => c === 413) && (await z.status()).signedIn, sizes);
  const prior = (await z.status()).name;
  check('the retired profile endpoint cannot change a name', (await z.post('/auth/name', { main: 'Sorrel' })).code === 404 && (await z.status()).name === prior);
  const wrong = []; for (const b of ['', '[]', 'null', '{"main":1}', '{"main":"A","x":1}', '{"__proto__":{"main":"Abc"}}', '{"main":"<b>x</b>"}']) wrong.push((await z.post('/auth/journey', b)).code);
  check('a malformed request cannot start a new journey', wrong.every((c) => c === 400), wrong);
  svc.exchange = 500; const down = new Browser(g.port, '198.51.100.11'); check('when the login service fails nobody is signed in', (await down.signIn(person('8'))).code === 503 && !(await down.status()).signedIn); svc.exchange = 200;
  g.close();
}

async function flood() {
  part('A flood');
  const g = await game(), player = new Browser(g.port, '192.0.2.1'); await player.signIn(person('a')); const sock = await player.socket();
  const v = new Browser(g.port, '192.0.2.2'), own = []; for (let i = 0; i < 6; i++) own.push(await v.begin());
  check('five unfinished sign-ins per visitor: the sixth takes the place of the first', (await v.back(own[0].state, approve(own[0].challenge, person('b')))).code === 400 && (await v.back(own[1].state, approve(own[1].challenge, person('b')))).code === 303);
  const six = []; for (let i = 0; i < 40; i++) six.push((await new Browser(g.port, '2001:db8:1:2::' + (i + 1).toString(16)).begin()).r.code);
  check('one home with many IPv6 addresses is one visitor', six.filter((c) => c === 303).length === 24 && six.at(-1) === 429, six.filter((c) => c === 303).length);
  const early = new Browser(g.port, '192.0.2.3'), first = await early.begin();
  let i = 0, refused = 0; const crowd = async () => { while (i < 4200) { const k = i++; const r = await new Browser(g.port, '10.' + (k >> 16) + '.' + ((k >> 8) & 255) + '.' + (k & 255)).begin(); if (r.r.code !== 303) refused++; } };
  await Promise.all(Array.from({ length: 16 }, crowd));
  check('4200 strangers: nobody is refused', refused === 0, refused);
  check('the oldest unfinished sign-in made room', (await early.back(first.state, approve(first.challenge, person('c')))).code === 400);
  const late = new Browser(g.port, '192.0.2.4'); check('a new player can still sign in', (await late.signIn(person('d'))).code === 303);
  check('and who was signed in still is, socket included', (await player.status()).signedIn && !sock.closed);
  const many = []; for (let k = 0; k < 11; k++) { const b = new Browser(g.port, '192.0.2.' + (50 + k)); await b.signIn(person('e')); many.push(b); }
  check('one account holds at most ten sessions; its own oldest ends', !(await many[0].status()).signedIn && (await many[1].status()).signedIn && (await many[10].status()).signedIn);
  const n = logs.length; for (let k = 0; k < 300; k++) await v.post('/auth/logout', {}, { Origin: 'https://evil.example' });
  check('the log stays short', logs.length - n <= 60, logs.length - n); g.close();
}

async function rechecks() {
  part('Asking again whether the account is still good');
  const waits = [], real = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...r) => { waits.push(ms); return real(f, ms, ...r); };
  const n = await game(); await new Browser(n.port, '192.0.2.70').signIn(person('a')); globalThis.setTimeout = real; n.close();
  check('every five minutes', waits.some((ms) => ms > 299000 && ms <= 300000));

  const every = 500, g = await game({ every }), a = new Browser(g.port, '192.0.2.71'); await a.signIn(person('b')); const mine = [...svc.checks.keys()].at(-1), sock = await a.socket();
  const asked = () => svc.rechecks.filter((r) => r.check === mine);
  await until(() => asked().length >= 3); check('204 keeps the session and its socket', asked().length >= 3 && (await a.status()).signedIn && !sock.closed);
  const other = new Browser(g.port, '192.0.2.72'); const guest = await other.socket();
  svc.answer = 403; check('403 closes the socket of a revoked account', !!(await until(() => sock.closed)));
  const gone = await a.status(); check('and ends the session', !gone.signedIn && !gone.again); check('its saves are closed too', (await a.get('/save')).code === 403);
  const back = async () => [(await a.socket()).status, (await a.post('/save/start')).code].join();
  check('that browser does not come back as a guest', gone.closed === true && await back() === '403,403');
  await a.post('/auth/logout'); check('not by signing out', await back() === '403,403');
  const half = await a.begin(); check('not by starting to sign in', await back() === '403,403');
  await a.get('/auth/callback?state=' + half.state + '&error=access_denied'); check('not by cancelling that', await back() === '403,403' && (await a.status()).closed === true);
  const same = new Browser(g.port, '192.0.2.71'), sameSock = await same.socket(); check('another browser at the same address is not affected', sameSock.status === 101); sameSock.end();
  svc.answer = 204; await a.signIn(person('9')); const good = await a.socket(); check('an account in good order opens the door again', (await a.status()).signedIn && good.status === 101); good.end(); await a.post('/auth/logout'); svc.answer = 403;
  check('other players keep their sockets', !guest.closed); guest.end();
  const count = asked().length; await wait(every * 1.5); check('and it is not asked about again', asked().length === count);

  svc.answer = 204; const b = new Browser(g.port, '192.0.2.73'); await b.signIn(person('c')); const sb = await b.socket();
  svc.answer = 400; await until(() => sb.closed); const again = await b.status(); check('400 ends it and asks for a fresh sign-in', sb.closed && !again.signedIn && again.again === true, again);
  svc.answer = 204; await b.signIn(person('c')); check('which then works', (await b.status()).signedIn && !(await b.status()).again); await b.post('/auth/logout');

  for (const [what, set] of [['503', () => { svc.answer = 503; }], ['no answer at all', () => { svc.hold = 5000; }], ['an unexpected 200', () => { svc.answer = 200; }]]) {
    const c = new Browser(g.port, '192.0.2.' + (74 + what.length)); const t0 = Date.now(); await c.signIn(person('d')); const t1 = Date.now(), sc = await c.socket(); set();
    await wait(Math.max(0, t0 + every * 1.4 - Date.now())); const during = !sc.closed && (await c.status()).signedIn;
    await until(() => sc.closed, 3000); const took = Date.now(); svc.answer = 204; svc.hold = 0;
    check(what + ' keeps the session for one more interval, then it ends', during && sc.closed && took - t0 >= every * 2 - 30 && took - t1 < every * 2 + 400 && !(await c.status()).signedIn, { during, ms: took - t1 });
  }
  const r = new Browser(g.port, '192.0.2.99'); await r.signIn(person('e')); svc.answer = 503; await wait(every * 1.3); svc.answer = 204; await wait(every * 1.7);
  check('a short outage signs nobody out', (await r.status()).signedIn); g.close();

  const h = await game({ every: 300, life: 1000 }), l = new Browser(h.port, '192.0.2.98'); await l.signIn(person('f')); const sl = await l.socket(), t = Date.now(); await until(() => sl.closed, 3000);
  check('a session ends at its full length although every check was good', sl.closed && Date.now() - t < 1500 && !(await l.status()).signedIn);
  svc.answer = 403; const m = new Browser(h.port, '192.0.2.97'), t2 = Date.now(); await m.signIn(person('f')); await until(async () => (await m.status()).closed); const shut = (await m.socket()).status; await wait(Math.max(0, t2 + 1300 - Date.now()));
  const later = await m.socket(); check('the block ends when that session would have ended', shut === 403 && later.status === 101); later.end?.(); svc.answer = 204; h.close();
}

async function restarts() {
  part('A restart');
  const every = 600, file = (dir) => path.join(dir, 'journeys.sqlite');
  const db = (dir, fn) => { const d = new DatabaseSync(file(dir)); try { return fn(d); } finally { d.close(); } };
  const rows = (dir) => db(dir, (d) => d.prepare('SELECT * FROM signins ORDER BY player').all());
  const again = async (g, over = {}, change) => { await g.close(); if (change) db(g.dir, change); return game({ every, environment: 'production', dir: g.dir, ...over }); };
  const fresh = (over) => game({ every, environment: 'production', ...over });

  let g = await fresh(); const a = new Browser(g.port, '192.0.2.10'); await a.signIn(person('a')); const name = (await a.status()).name, raw = a.jar.get(sessionCookie), secret = [...svc.checks.keys()].at(-1), row = rows(g.dir)[0];
  g = await again(g); a.port = g.port; const n0 = svc.rechecks.length, st = await a.status();
  check('the same cookie wakes the session, after one good check', st.signedIn && st.name === name && svc.rechecks.length === n0 + 1);
  check('its end stays where it was', rows(g.dir).length === 1 && rows(g.dir)[0].until === row.until && row.until - Date.now() < 12 * 3600000);
  await a.post('/auth/logout'); check('signing out deletes the row', rows(g.dir).length === 0);
  g = await again(g); a.port = g.port; a.jar.set(sessionCookie, raw); check('and the old cookie stays useless after a restart', !(await a.status()).signedIn);

  await a.signIn(person('a')); const kept = a.jar.get(sessionCookie), check1 = [...svc.checks.keys()].at(-1); await g.close();
  const copy = path.join(tmp, 'copy'); cpSync(g.dir, copy, { recursive: true });
  const bytes = Buffer.concat(readdirSync(copy).map((f) => readFileSync(path.join(copy, f)))), one = rows(copy)[0], sealed = Buffer.from(one.sealed);
  check('a copied database holds neither cookie nor check', [kept, Buffer.from(kept, 'base64url'), secret, check1].every((x) => !bytes.includes(x)) && one.hash === sha(kept));
  const opens = (ikm, label) => { try { const d = createDecipheriv('aes-256-gcm', Buffer.from(hkdfSync('sha256', ikm, Buffer.alloc(0), label, 32)), sealed.subarray(0, 12)); d.setAAD(Buffer.from(JSON.stringify(['aglitica session v1', 'production ' + ORIGIN, one.hash, one.player, one.until]))); d.setAuthTag(sealed.subarray(12, 28)); return Buffer.concat([d.update(sealed.subarray(28)), d.final()]).toString() === check1; } catch { return false; } };
  const label = 'aglitica session check at rest v1';
  check('the cookie opens the row, nothing in the database does', opens(Buffer.from(kept, 'base64url'), label) && ![Buffer.from(one.hash, 'hex'), one.hash, one.player, kept, Buffer.alloc(32)].some((k) => opens(k, label)) && !opens(Buffer.from(kept, 'base64url'), 'other'));
  let c = await game({ every, environment: 'production', dir: copy }); const spy = new Browser(c.port, '192.0.2.11'), n1 = svc.rechecks.length; spy.jar.set(sessionCookie, one.hash); const s1 = (await spy.status()).signedIn; spy.jar.set(sessionCookie, Buffer.from(one.hash, 'hex').toString('base64url'));
  check('and the stored hash is no cookie', !s1 && !(await spy.status()).signedIn && svc.rechecks.length === n1); await c.close();
  c = await game({ every, environment: 'dev', dir: copy }); const moved = new Browser(c.port, '192.0.2.11'); moved.jar.set(sessionCookie, kept); check('a row opens only in the environment it was made in', !(await moved.status()).signedIn && rows(copy).length === 0 && svc.rechecks.length === n1); await c.close();

  const later = 'UPDATE signins SET until = until + ', bad = [
    ['a later end', (d) => d.exec(later + '1000')], ['another account', (d) => d.prepare('UPDATE signins SET player = ?').run(person('f'))],
    ['changed bytes', (d) => { const r = d.prepare('SELECT sealed FROM signins').get(), b = Buffer.from(r.sealed); b[b.length - 1] ^= 1; d.prepare('UPDATE signins SET sealed = ?').run(b); }],
    ['no bytes', (d) => d.prepare('UPDATE signins SET sealed = ?').run(Buffer.alloc(3))]];
  for (const [what, change] of bad) {
    let h = await fresh(); const b = new Browser(h.port, '192.0.2.12'); await b.signIn(person('b')); h = await again(h, {}, change); b.port = h.port; const n = svc.rechecks.length, s = await b.status();
    check('a changed row (' + what + ') is deleted and signs nobody in', !s.signedIn && s.again === true && rows(h.dir).length === 0 && svc.rechecks.length === n); await h.close();
  }
  let h = await fresh(); const x = new Browser(h.port, '192.0.2.13'), y = new Browser(h.port, '192.0.2.14'); await x.signIn(person('1')); await y.signIn(person('2'));
  h = await again(h, {}, (d) => { const [p, q] = d.prepare('SELECT * FROM signins ORDER BY player').all(), put = d.prepare('UPDATE signins SET player = ?, until = ?, sealed = ? WHERE hash = ?'); put.run(q.player, q.until, q.sealed, p.hash); put.run(p.player, p.until, p.sealed, q.hash); });
  x.port = y.port = h.port; check('two swapped rows sign neither in', !(await x.status()).signedIn && !(await y.status()).signedIn && rows(h.dir).length === 0); await h.close();

  h = await fresh({ life: 700 }); const o = new Browser(h.port, '192.0.2.15'); await o.signIn(person('3')); await h.close(); await wait(750); h = await game({ every, environment: 'production', dir: h.dir, life: 700 }); o.port = h.port; const n2 = svc.rechecks.length;
  check('an expired row is gone and never asked about', rows(h.dir).length === 0 && !(await o.status()).signedIn && svc.rechecks.length === n2); await h.close();
  h = await fresh({ life: 1500 }); const e = new Browser(h.port, '192.0.2.16'), t0 = Date.now(); await e.signIn(person('3')); h = await again(h, { life: 1500 }); e.port = h.port; const early = (await e.status()).signedIn, es = await e.socket(); await until(() => es.closed, 3000);
  check('a restart does not make a session longer', early && es.closed && Date.now() - t0 < 1900 && !(await e.status()).signedIn && rows(h.dir).length === 0); await h.close();

  h = await fresh(); const r = new Browser(h.port, '192.0.2.17'); await r.signIn(person('4')); svc.answer = 403; h = await again(h); r.port = h.port;
  check('an account closed during the restart stays out', (await r.status()).closed === true && rows(h.dir).length === 0 && (await r.socket()).status === 403);
  svc.answer = 204; h = await again(h); r.port = h.port; check('also after another restart', (await r.socket()).status === 403 && (await r.status()).closed === true); await h.close();
  h = await fresh(); const f = new Browser(h.port, '192.0.2.18'); await f.signIn(person('5')); svc.answer = 400; h = await again(h); f.port = h.port; const fs = await f.status(); svc.answer = 204;
  check('a refused check deletes the row and asks for a fresh sign-in', !fs.signedIn && fs.again === true && rows(h.dir).length === 0); await h.close();

  h = await fresh(); const w = new Browser(h.port, '192.0.2.19'); await w.post('/save/start'); await w.signIn(person('6')); svc.answer = 503; h = await again(h); w.port = h.port;
  const ws = await w.status(); check('login service down: waiting, not signed in, no name', ws.waiting === true && !ws.signedIn && !('name' in ws) && !('who' in ws) && rows(h.dir).length === 1, ws);
  const sock = await w.socket(); check('the player goes on as a guest', sock.status === 101);
  check('with no saves that could mix, and nothing done as the account', (await w.get('/save')).code === 503 && (await w.ask('PUT', '/save', { base: 0, body: {} })).code === 503 && (await w.post('/auth/name', { main: 'Sorrel' })).code === 401 && (await w.post('/auth/link', { confirm: true })).code === 401);
  await wait(every * 2.2); check('it keeps waiting while the outage lasts', (await w.status()).waiting === true && !sock.closed); svc.answer = 204; const woke = await until(async () => (await w.status()).signedIn, 1500);
  check('and wakes soon after it is over', !!woke); svc.answer = 403; check('the socket from the wait belongs to the session: closed with it', !!(await until(() => sock.closed, 2500))); svc.answer = 204; await h.close();

  h = await fresh({ every: 60000 }); const many = []; for (let i = 0; i < 10; i++) { const b = new Browser(h.port, '192.0.3.' + (i + 1)); await b.signIn(person('7')); many.push(b); }
  h = await again(h, { every: 60000 }); for (const b of many) b.port = h.port; const last = new Browser(h.port, '192.0.3.11'); await last.signIn(person('7'));
  check('stored sessions count towards ten per account', rows(h.dir).length === 10 && !(await many[0].status()).signedIn && (await many[1].status()).signedIn && (await last.status()).signedIn); await h.close();

  h = await fresh({ every: 60000 }); const crowd = Array.from({ length: 40 }, (_v, i) => new Browser(h.port, '192.0.4.' + (i + 1))); await Promise.all(crowd.map((b, i) => b.signIn('p_' + sha('crowd' + i))));
  h = await again(h, { every: 60000 }); for (const b of crowd) b.port = h.port; const n3 = svc.rechecks.length; svc.most = 0; svc.hold = 20; const came = Date.now(); const first = await Promise.all(crowd.map((b) => b.status())); svc.hold = 0; const sent = svc.rechecks.slice(n3);
  check('everybody back at once: every session wakes, a few checks at a time', first.every((s) => s.signedIn) && sent.length === 40 && svc.most <= 4 && sent.at(-1).at - came >= 1500, { woke: first.filter((s) => s.signedIn).length, sent: sent.length, most: svc.most, ms: sent.at(-1).at - came }); await h.close();
  const text = logs.join('\n'); check('the log holds no stored bytes', !text.includes(sealed.toString('hex')) && !text.includes(sealed.toString('base64')) && !text.includes(kept) && !text.includes(one.hash));
}

async function hosted() {
  part('Whole hosted servers');
  const base = { origin: ORIGIN, frame: [], forwarded: true, version: 'test', environment: 'production', public: true };
  const data = () => { const d = path.join(tmp, 'd' + ++made); mkdirSync(d); return d; };
  let port = FIRST;
  async function run(cfg, dir = data()) {
    const root = path.join(tmp, 'r' + ++made); mkdirSync(path.join(root, 'server'), { recursive: true });
    writeFileSync(path.join(root, 'index.html'), '<!doctype html><title>x</title>'); writeFileSync(path.join(root, 'server', 'hosted.json'), JSON.stringify(cfg));
    process.env.PORT = String(port); if (dir) process.env.AGLIT_DATA_DIR = dir; else delete process.env.AGLIT_DATA_DIR;
    await start(root, attach); return new Browser(port++, '192.0.2.150');
  }
  const no = (cfg, dir = '/x') => { try { loginOf({ ...base, ...cfg }, dir); return false; } catch { return true; } };
  check('settings that do not fit stop the start', [{ login: 'http://login.example' }, { login: LOGIN + '/' }, { login: LOGIN + '/path' }, { login: 'https://LOGIN.example' }, { login: 'https://a@login.example' }, { login: '' }, { login: null }, { login: true }, { login: DEV_LOGIN }, { login: ORIGIN }, { login: LOGIN, devLogin: true }, { login: LOGIN, preview: true }, { login: LOGIN, forwarded: false }, { login: LOGIN, environment: 'staging' }, { login: LOGIN, environment: undefined }].every((c) => no(c)) && no({ login: LOGIN }, null) && !no({ login: LOGIN }));
  let stopped = false; try { await run({ ...base, login: 'https://login.example/' }); } catch { stopped = true; } check('really: that server does not start', stopped);
  const from = { 'Tailscale-Funnel-Request': '?1' };

  const p = await run({ ...base, login: LOGIN }), pub = (m, at, o) => p.ask(m, at, undefined, { ...from, ...o });
  const st = await pub('GET', '/auth/status'); check('public with Production sign-in: open from the internet', st.code === 200 && st.json.available === true && !st.json.signedIn);
  const go = await pub('POST', '/auth/login?provider=google'), q = new URL(new URL(go.to).searchParams.get('redirectTo')).searchParams; const inn = await pub('GET', '/auth/callback?state=' + q.get('state') + '&code=' + approve(q.get('challenge'), person('a')), { Origin: undefined });
  const first = await pub('GET', '/auth/status');
  check('a new profile waits for account creation without chat access', !!first.json.registration && !first.json.signedIn);
  check('an unchecked registration cannot start a session', (await p.post('/auth/register', {}, from)).code === 400 && !(await pub('GET', '/auth/status')).json.signedIn);
  await p.post('/auth/register', { eligible: first.json.registration }, from);
  check('and the whole sign-in works there', go.code === 303 && inn.code === 303 && (await pub('GET', '/auth/status')).json.signedIn);
  const below = []; for (const at of ['/health/', '/health/ready', '/health/x?y=1']) below.push((await pub('GET', at)).code, (await p.get(at)).code);
  check('/health answers, nothing below it does', (await pub('GET', '/health')).json.ok === true && below.every((c) => c === 404), below);
  check('the settings file is not served', (await pub('GET', '/server/hosted.json')).code === 404);

  const paths = [['GET', '/auth/status'], ['POST', '/auth/login?provider=google'], ['GET', '/auth/callback?state=a&code=b'], ['POST', '/auth/logout'], ['POST', '/auth/link']];
  const shut = async (b) => { const c = []; for (const [m, at] of paths) c.push((await b.ask(m, at, undefined, from)).code); return c.every((x) => x === 403); };
  const plain = await run(base); check('public without it: every sign-in path is refused, the game is not', await shut(plain) && (await plain.ask('GET', '/', undefined, from)).code === 200);
  const pubDev = await run({ ...base, devLogin: true }); check('the Dev sign-in never opens on a public server', await shut(pubDev) && (await pubDev.post('/auth/login?provider=google', undefined)).code !== 303);
  const dev = await run({ ...base, public: false, environment: 'dev', devLogin: true }); check('Dev refuses the public entrance', await shut(dev) && (await dev.ask('GET', '/', undefined, from)).code === 403);
  const d = await dev.post('/auth/login?provider=google', undefined), du = new URL(d.to), dq = new URL(du.searchParams.get('redirectTo')).searchParams;
  check('Dev opens browser sign-in with the selected provider and no v=2', du.origin === DEV_LOGIN && du.pathname === '/' && du.searchParams.get('provider') === 'google' && dq.get('target') === 'world' && !dq.has('v'));
  const din = await dev.back(dq.get('state'), approve(dq.get('challenge'), person('b'), 43)); check('with a 43-character code, no check, and five minutes', din.code === 303 && /^__Host-aglitica-dev-login=.*Max-Age=300$/.test(din.set.at(-1)) && !('check' in svc.exchanges.at(-1)) && (await dev.status()).signedIn);
  const stage = await run({ ...base, public: false, environment: 'staging', login: LOGIN }); check('a private server with Production sign-in stays private', await shut(stage) && (await stage.get('/auth/status')).code === 200);
}

try {
  await contract(); await attacks(); await flood(); await rechecks(); await restarts(); await hosted();
  part('Afterwards');
  check('the login service got only requests of the agreed form, at its own address', !svc.wrong.length && [...svc.addresses].every((o) => o === LOGIN || o === DEV_LOGIN), svc.wrong);
  const text = logs.join('\n'), told = [...svc.checks.keys(), ...svc.exchanges.flatMap((e) => [e.code, e.verifier])].filter((x) => x && text.includes(x));
  check('the log holds no code, verifier, check or player', !told.length && !/p_[a-f0-9]{64}/.test(text));
} catch (err) { check('the check ran to its end', false, String(err && err.stack || err)); }
rmSync(tmp, { recursive: true, force: true });
console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
