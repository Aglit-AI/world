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
  const call = (path, body, from = origin, method, owner) => new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: server.address().port, path,
      method: method || (body ? 'POST' : 'GET'), headers: { ...(owner ? { 'X-Journey-Owner': owner } : {}), host: new URL(origin).host, cookie, origin: from,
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
    const q = new URL(url.searchParams.get('return_to'), url).searchParams;
    challenge = q.get('challenge');
    const callback = '/auth/callback?state=' + q.get('state') + (cancel ? '&error=access_denied' : '&code=' + 'x'.repeat(43));
    const result = await call(callback);
    assert.equal(result.code, player ? 303 : 503);
    assert.equal((await call(callback)).code, 400);
    cookie = result.set.split(';')[0];
    const { registration } = (await call('/auth/status')).data;
    if (registration) {
      const created = await call('/auth/register', { eligible: registration });
      assert.equal(created.code, 303);
      cookie = created.set.split(';')[0];
    }
  }
  assert.equal((await call('/auth/login?provider=apple', {}, 'https://other.example')).code, 403);
  assert.equal((await call('/auth/login?provider=email', {})).code, 400);
  await login('apple', true);
  assert.equal((await call('/auth/status')).data.signedIn, false);
  const guest = store.create();
  store.write(guest.id, 0, '{"marker":42}');
  await login('google');
  cookie += '; __Host-aglitica=' + guest.key;
  assert.equal((await call('/auth/status')).data.canLink, true);
  assert.equal((await call('/save')).code, 404);
  assert.equal((await call('/auth/link', {confirm:false})).code, 400);
  const named = (await call('/auth/status')).data;
  assert.match(named.name, /^Player(?:[2-9]|[1-9]\d+)?#\d{6}$/);
  assert.equal((await call('/auth/name', {main:'Sorrel'})).code, 404);
  assert.equal((await call('/auth/status')).data.name, named.name);
  assert.equal((await call('/auth/link', {confirm:true})).data.journey, true);
  assert.equal(store.guest(guest.key), null);
  const owner = (await call('/auth/status')).data.who;
  assert.ok(owner && owner !== player);
  assert.equal((await call('/save', {}, origin, 'PUT')).code, 409);
  const old = cookie;
  await call('/auth/logout', {});
  assert.equal((await call('/save')).code, 404);
  assert.equal((await call('/save', {}, origin, 'PUT', owner)).code, 409);
  cookie = '';
  await login('google');
  assert.equal((await call('/auth/status')).data.name, named.name);
  assert.equal((await call('/save')).data.body.marker, 42);
  assert.equal((await call('/auth/journey', {fresh:true})).code, 409);
  cookie = old;
  assert.equal((await call('/auth/status')).data.signedIn, false);
  player = 'p_' + 'b'.repeat(64);
  await login('apple');
  assert.equal((await call('/save', {}, origin, 'PUT', owner)).code, 409);
  assert.notEqual((await call('/auth/status')).data.name, named.name);
  assert.equal((await call('/auth/journey', {fresh:true})).data.journey, true);
  assert.equal((await call('/save')).code, 404);
  player = null;
  await login('google');
  assert.equal((await call('/auth/status')).data.signedIn, false);
  for (let i = 0; i < 6; i++) await call('/auth/logout', {});
  assert.equal((await call('/auth/logout', {})).code, 429);
});
