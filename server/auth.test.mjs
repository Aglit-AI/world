import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { open, attach } from './store.mjs';
import { attachAuth } from './auth.mjs';

test('Dev login, consent, save recovery and sign-out', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'login-'));
  const server = http.createServer();
  const store = open(dir);
  const origin = 'https://game.example:8448', ipOf = () => '127.0.0.1';
  const { guestOf } = attach(server, { store, origin, ipOf, accountOf: req => accountOf(req) });
  const accountOf = attachAuth(server, { store, origin, ipOf, guestOf });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    rmSync(dir, { recursive: true });
  });
  let cookie = '', challenge, player = 'p_' + 'a'.repeat(64);
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://dev.aglit.ai/auth/game/exchange');
    const { verifier } = JSON.parse(options.body);
    assert.equal(createHash('sha256').update(verifier).digest('hex'), challenge);
    if (!player) throw Error('offline');
    return Response.json({ playerId: player, displayName: 'Player AAAAAA' });
  });
  const call = (path, body, from = origin, method, scope) => new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: server.address().port, path,
      method: method || (body ? 'POST' : 'GET'), headers: { ...(scope ? { 'X-Journey-Scope': scope } : {}), host: new URL(origin).host, cookie, origin: from,
        'content-type': 'application/json' } }, res => {
      let raw = '';
      res.on('data', x => raw += x);
      res.on('end', () => resolve({ code: res.statusCode, location: res.headers.location,
        set: res.headers['set-cookie']?.[0], data: raw && JSON.parse(raw) }));
    });
    req.on('error', reject);
    req.end(body && JSON.stringify(body));
  });
  async function login(provider, cancel = false) {
    const r = await call('/auth/login?provider=' + provider, {});
    assert.equal(r.code, 303);
    assert.match(r.set, /^__Host-aglitica-dev-login=.+; Path=\/; HttpOnly; Secure; SameSite=Lax;/);
    cookie = r.set.split(';')[0];
    const url = new URL(r.location);
    assert.equal(url.origin, 'https://dev.aglit.ai');
    assert.equal(url.pathname, '/');
    assert.equal(url.searchParams.get('login'), '1');
    if (provider === 'email') assert.equal(url.searchParams.get('gameEmail'), '1');
    else assert.equal(url.searchParams.get('provider'), provider);
    const resume = new URL(url.searchParams.get('redirectTo'));
    assert.equal(resume.origin, url.origin);
    assert.equal(resume.pathname, '/auth/game/resume');
    const q = resume.searchParams;
    challenge = q.get('challenge');
    const callback = '/auth/callback?state=' + q.get('state') + (cancel ? '&error=access_denied' : '&code=' + 'x'.repeat(43));
    const result = await call(callback);
    assert.equal(result.code, player ? 303 : 503);
    assert.equal((await call(callback)).code, 400);
    cookie = result.set.split(';')[0];
  }
  assert.equal((await call('/auth/login?provider=apple', {}, 'https://other.example')).code, 403);
  await login('apple', true);
  assert.equal((await call('/auth/status')).data.signedIn, false);
  const guest = store.create();
  store.write(guest.id, 0, '{"marker":42}');
  await login('google');
  cookie += '; __Host-aglitica=' + guest.key;
  assert.equal((await call('/auth/status')).data.canLink, true);
  assert.equal((await call('/save')).code, 404);
  assert.equal((await call('/auth/link', {confirm:false})).code, 400);
  const named = (await call('/auth/name', {main:'Sorrel'})).data;
  assert.match(named.name, /^Sorrel#\d{6}$/);
  assert.equal((await call('/auth/link', {confirm:true})).data.journey, true);
  assert.equal(store.guest(guest.key), null);
  const scope = (await call('/save/status')).data.scope;
  assert.ok(scope && scope !== player);
  assert.equal((await call('/save', {}, origin, 'PUT')).code, 412);
  const old = cookie;
  await call('/auth/logout', {});
  assert.equal((await call('/save')).code, 404);
  assert.equal((await call('/save', {}, origin, 'PUT', scope)).code, 412);
  cookie = '';
  await login('email');
  assert.equal((await call('/auth/status')).data.name, named.name);
  assert.equal((await call('/save')).data.body.marker, 42);
  assert.equal((await call('/auth/journey', {fresh:true})).code, 409);
  cookie = old;
  assert.equal((await call('/auth/status')).data.signedIn, false);
  player = 'p_' + 'b'.repeat(64);
  await login('apple');
  assert.equal((await call('/save', {}, origin, 'PUT', scope)).code, 412);
  assert.notEqual((await call('/auth/name', {main:'Sorrel'})).data.name, named.name);
  assert.equal((await call('/auth/journey', {fresh:true})).data.journey, true);
  assert.equal((await call('/save')).code, 404);
  player = null;
  await login('email');
  assert.equal((await call('/auth/status')).data.signedIn, false);
  for (let i = 0; i < 6; i++) await call('/auth/logout', {});
  assert.equal((await call('/auth/logout', {})).code, 429);
});
