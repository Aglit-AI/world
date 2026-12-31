import { validPlayerName, validPlayerTag } from '../src/net/playerHandle.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { open, attach } from './store.mjs';
import { attachAuth } from './auth.mjs';

test('World name and tag policy', () => {
  for (const name of ['A12','Player123abc4567']) assert.ok(validPlayerName(name), name);
  for (const name of ['Ab','Player123abc45678','A_B','Staff1','OfficialMod','sh1t','AglitDev'])
    assert.equal(validPlayerName(name), false, name);
  for (const tag of ['ceo','1234','WORLD','12345']) assert.ok(validPlayerTag(tag), tag);
  for (const tag of ['AB','123456','ab-','TrAv','admin','MoD','Staff','aglit','DeV','bot','Npc','sh1t','m0d'])
    assert.equal(validPlayerTag(tag), false, tag);
});

test('Dev login, consent, save recovery and sign-out', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'login-'));
  let server;
  let store;
  let visitor = '127.0.0.1';
  const origin = 'https://world.dev.aglit.ai', ipOf = () => visitor;
  async function start() {
    if (server) await new Promise(resolve => server.close(resolve));
    store = open(dir);
    server = http.createServer();
    const { guestOf } = attach(server, { store, origin, ipOf, accountOf: req => accountOf(req) });
    const accountOf = attachAuth(server, { store, origin, ipOf, guestOf });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  }
  await start();
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    rmSync(dir, { recursive: true });
  });
  let cookie = '', challenge, player = 'p_' + 'a'.repeat(64);
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url === 'https://dev.aglit.ai/auth/game/check') {
      assert.deepEqual(JSON.parse(options.body), {target:'world-dev', check:'X'.repeat(80)});
      return new Response(null,{status:204});
    }
    assert.equal(url, 'https://dev.aglit.ai/auth/game/exchange');
    assert.equal(JSON.parse(options.body).check, true);
    const { verifier, target } = JSON.parse(options.body);
    assert.equal(target, 'world-dev');
    assert.equal(createHash('sha256').update(verifier).digest('hex'), challenge);
    if (!player) throw Error('offline');
    return Response.json({ playerId: player, displayName: 'Player AAAAAA', check: 'X'.repeat(80) });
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
    assert.equal(url.pathname, '/');
    assert.equal(url.searchParams.get('login'), '1');
    assert.equal(url.searchParams.get('provider'), provider);
    assert.equal(url.searchParams.get('reauth'), '1');
    const resume = new URL(url.searchParams.get('redirectTo'));
    assert.equal(resume.origin, url.origin);
    assert.equal(resume.pathname, '/auth/game/resume');
    const q = resume.searchParams;
    assert.equal(q.get('target'), 'world-dev');
    assert.equal(q.has('v'), false);
    challenge = q.get('challenge');
    const callback = '/auth/callback?state=' + q.get('state') + (cancel ? '&error=access_denied' : '&code=' + 'x'.repeat(43));
    const result = await call(callback);
    assert.equal(result.code, player ? 303 : 503);
    assert.equal((await call(callback)).code, 400);
    cookie = result.set.split(';')[0];
    if (player && !cancel && provider === 'google') {
      assert.match(result.set, /Max-Age=31536000/);
      await start();
    }
    const { registration } = (await call('/auth/status')).data;
    if (registration) {
      const profile = {eligible: registration, main: 'Night7', tag: 'Bee42'};
      if (provider === 'google') {
        assert.equal(validPlayerName('Night Bee'), false);
        assert.equal(validPlayerTag('trav'), false);
        assert.equal(validPlayerTag('A-1'), false);
        assert.equal((await call('/auth/register', {...profile, main:'A_B'})).code, 400);
      } else {
        assert.equal((await call('/auth/register', {...profile, main:'night7', tag:'bee42'})).code, 409);
        profile.tag = 'Bee43';
        assert.equal((await call('/auth/register', profile)).code, 409);
        profile.main = 'NewPlayer';
      }
      const created = await call('/auth/register', profile);
      assert.equal(created.code, 303);
      if (created.set) cookie = created.set.split(';')[0];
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
  await start();
  const later = Date.now() + 2 * 86400000;
  const clock = t.mock.method(Date, 'now', () => later);
  assert.equal((await call('/auth/status')).data.name, 'Night7#BEE42');
  clock.mock.restore();
  const named = (await call('/auth/status')).data;
  assert.equal(named.name, 'Night7#BEE42');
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
  visitor = '192.0.2.5';
  player = 'p_' + 'b'.repeat(64);
  await login('apple');
  assert.equal((await call('/save', {}, origin, 'PUT', owner)).code, 409);
  assert.notEqual((await call('/auth/status')).data.name, named.name);
  assert.equal((await call('/auth/journey', {fresh:true})).data.journey, true);
  assert.equal((await call('/save')).code, 404);
  const second = (await call('/auth/status')).data;
  const rename = (main, tag, who = second.who) => call('/auth/profile', {main,tag}, origin, 'POST', who);
  assert.equal((await rename('Night7','Other')).code, 409);
  assert.equal((await rename('Changed','TRAV')).code, 400);
  assert.equal((await rename('Changed','ABC',owner)).code, 409);
  assert.equal((await call('/auth/status')).data.name, second.name);
  assert.equal(second.nextChange, 0);
  assert.equal((await rename('NewPlayer','bee43')).data.nextChange, 0);
  const now = Date.now(), deadline = now + 30 * 86400000;
  let time = now;
  const timer = t.mock.method(Date, 'now', () => time);
  const first = (await rename('Changed','ab1')).data;
  assert.equal(first.name, 'Changed#AB1');
  assert.equal(first.nextChange, deadline);
  await start();
  assert.equal((await call('/auth/status')).data.nextChange, deadline);
  assert.equal((await rename('Changed','ab1')).data.nextChange, deadline);
  time = deadline - 1;
  await start();
  assert.equal((await call('/auth/status')).data.who, second.who);
  for (const [name, tag] of [['changed','AB1'],['Changed','ZZ9']]) {
    const blocked = await rename(name,tag);
    assert.equal(blocked.code, 409);
    assert.deepEqual(blocked.data, {error:'rename_cooldown',nextChange:deadline});
  }
  time = deadline;
  const next = (await rename('Changed','zz9')).data;
  assert.equal(next.name, 'Changed#ZZ9');
  assert.equal(next.nextChange, deadline + 30 * 86400000);
  timer.mock.restore();
  assert.equal((await call('/auth/status')).data.who, second.who);
  assert.notEqual(store.guestName(null,'Changed',new Set()),'Changed');
  player = null;
  await login('google');
  assert.equal((await call('/auth/status')).data.signedIn, false);
  for (let i = 0; i < 24; i++) await call('/auth/logout', {});
  assert.equal((await call('/auth/logout', {})).code, 429);
});
