import { test } from 'node:test';
import assert from 'node:assert/strict';
import { account, check, signIn, setName, linkJourney, startSeparateJourney, signOut } from '../src/account.js';

test('frame handoff, explicit journey choice and account UI updates', async t => {
  let opened;
  globalThis.window = { self: {}, top: {}, open: (...args) => { opened = args; } };
  t.after(() => { delete globalThis.window; });
  const calls = [];
  const user = { available: true, signedIn: true, main: 'Sorrel', tag: '000042',
    name: 'Sorrel#000042', canLink: true, journey: false };
  t.mock.method(globalThis, 'fetch', async (path, opts) => {
    if (opts.method === 'POST') calls.push([path, JSON.parse(opts.body)]);
    if (path === '/auth/logout') return Response.json({ available: true, signedIn: false });
    if (path === '/auth/link' || path === '/auth/journey') return Response.json({ ...user, canLink: false, journey: true });
    return Response.json(user);
  });
  for (const provider of ['google', 'apple', 'email']) {
    opened = null;
    assert.equal(await signIn(provider), 'leaving');
    assert.deepEqual(opened, ['/', '_blank', 'noopener,noreferrer']);
  }
  assert.equal(await signIn('https://example.org'), 'unavailable');
  assert.equal(await check(), 'in');
  assert.equal(await linkJourney(false), false);
  assert.equal(await startSeparateJourney(), false);
  assert.deepEqual(calls, []);
  assert.ok(await setName('Sorrel'));
  assert.equal(account.name, 'Sorrel#000042');
  assert.ok(await linkJourney(true));
  assert.equal(await startSeparateJourney(true), false);
  await check();
  assert.ok(await startSeparateJourney(true));
  assert.ok(await signOut());
  assert.equal(account.name, '');
  assert.equal(account.canLink, false);
  assert.deepEqual(calls, [['/auth/name', {main:'Sorrel'}], ['/auth/link', {confirm:true}],
    ['/auth/journey', {fresh:true}], ['/auth/logout', {}]]);
});
