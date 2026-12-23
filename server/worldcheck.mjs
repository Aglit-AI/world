// Aglit World server — worldcheck.mjs:  node server/worldcheck.mjs [port]
// Shared worlds by default: plays the matching against a real server with the hosted limits (16 players, 8 per world,
// 4 connections per address, 3 worlds opened per address). Each scripted player comes from its own made-up address
// through X-Forwarded-For, the way the hosting gateway reports it. Prints one line per check and exits 1 if anything failed.
import http from 'node:http';
import { attach } from './index.mjs';
import { HEROES } from '../src/data.js';
import { PROTOCOL, NET, PHRASES } from '../src/net/protocol.js';

const PORT = Number(process.argv[2] || 8783), ORIGIN = 'http://127.0.0.1:' + PORT, T0 = performance.now();
let failed = 0, passed = 0;
const check = (name, ok, more = '') => { ok ? passed++ : failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); return !!ok; };
const part = (name) => console.log('\n' + name + '  (' + ((performance.now() - T0) / 1000).toFixed(1) + ' s)');
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 3000) { const end = performance.now() + ms; for (;;) { const v = fn(); if (v) return v; if (performance.now() > end) return null; await wait(15); } }

const LIMITS = { maxLinks: 16, maxPerIp: 4, roomsPerIp: 3, maxRooms: 8 };
const server = http.createServer((_q, res) => { res.writeHead(404); res.end(); });
await new Promise((ok) => server.listen(PORT, '127.0.0.1', ok));
const last = (q) => String(q.headers['x-forwarded-for'] || '').split(',').pop().trim();
let coop = attach(server, { origin: ORIGIN, ...LIMITS, ipOf: last }), hub = coop.hub;

const hero = (id) => ({ id, lv: 1, w: [HEROES[id].startWeapon, 1], c: null, s: null, sk: 1, ul: 1 });
const all = new Set();
class Bot {
  constructor(name, ip) { Object.assign(this, { name, ip, log: [], code: null, open: false }); all.add(this); }
  dial() {
    this.ws = new WebSocket('ws://127.0.0.1:' + PORT + NET.PATH, { headers: { Origin: ORIGIN, 'X-Forwarded-For': this.ip } });
    this.ws.onmessage = (e) => { if (typeof e.data === 'string') { const m = JSON.parse(e.data); this.log.push(m); if (m.t === 'welcome') Object.assign(this, { room: m.room, me: m.you, ticket: m.ticket, world: m.world, seat: m.seat }); } };
    this.ws.onclose = (e) => { this.code = e.code; this.open = false; };
    return new Promise((ok) => { this.ws.onopen = () => { this.open = true; ok(true); }; this.ws.onerror = () => ok(false); });
  }
  send(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  got(t, f = () => true) { return this.log.find((m) => m.t === t && f(m)); }
  async enter(msg = { t: 'any' }) {
    if (!(await this.dial())) return { t: 'refused' };
    this.log = [];
    this.send({ v: PROTOCOL, name: this.name, prof: [hero('sorrel')], open: [], hero: 'sorrel', x: -18, z: 312, ...msg });
    return (await until(() => this.got('welcome') || this.got('no'))) || { t: 'silent' };
  }
  bye() { this.send({ t: 'leave' }); try { this.ws.close(); } catch {} all.delete(this); }
}
const worlds = () => [...hub.rooms.values()].filter((r) => r.world);
const sizes = () => worlds().map((r) => r.players.filter(Boolean).length).join('+');
const addr = (i) => '203.0.113.' + i;
const leaveAll = async () => { for (const b of [...all]) b.bye(); await until(() => hub.links.size === 0 && hub.rooms.size === 0, 4000); };

try {
  part('Placed in a shared world without a code');
  const A = [];
  for (let i = 1; i <= 8; i++) { const b = new Bot('P' + i, addr(i)); A.push(b); await b.enter(); }
  const w1 = A[0].room;
  check('eight players from eight addresses share one world', A.every((b) => b.room === w1 && b.world === 1) && worlds().length === 1, sizes());
  check('every player gets a private invite ticket', new Set(A.map((b) => b.ticket)).size === 8 && A.every((b) => typeof b.ticket === 'string' && b.ticket.length >= 16));
  const B = [];
  for (let i = 9; i <= 11; i++) { const b = new Bot('P' + i, addr(i)); B.push(b); await b.enter(); }
  check('a full world opens a second one for the next players', B.every((b) => b.room && b.room !== w1 && b.room === B[0].room) && worlds().length === 2, sizes());
  check('nobody is host in a shared world, so nobody can remove others', !hub.rooms.get(w1).host);

  part('Leaving and filling');
  A[7].bye(); await until(() => hub.rooms.get(w1).players.filter(Boolean).length === 7);
  const C = new Bot('P12', addr(12)); await C.enter();
  check('a seat freed in the fuller world is taken first', C.room === w1, sizes());

  part('Friends by invite');
  const F = new Bot('Friend', addr(13)), friendOf = B[0];
  const f = await F.enter({ t: 'join', room: friendOf.room, with: friendOf.ticket });
  check('an invite link leads into the same world as the friend', f.t === 'welcome' && F.room === friendOf.room);
  const card = F.got('welcome').players.find((p) => p && p.p === friendOf.me), other = F.got('welcome').players.find((p) => p && p.p === B[1].me);
  check('the friend is marked as invited company, a stranger is not', card && card.f === 1 && other && !other.f);
  // ---- free words: people nearby, or friends anywhere. Positions are set on the server, which is the only one that decides who hears.
  const put = (b, x, z) => Object.assign(hub.rooms.get(b.room).players[b.me], { x, z }), D = B[1], E = B[2], quiet = async () => { await wait(2100); for (const b of [F, friendOf, D, E]) b.log = []; };
  const heard = (b, m) => !!b.got('chat', (c) => c.m === m);
  put(D, 0, 0); put(E, 30, 0); put(friendOf, 300, 0); put(F, 500, 0);
  await quiet(); D.send({ t: 'chat', m: 'anybody here' }); await wait(200);
  check('someone 30 m away hears a stranger; people far away get nothing at all', heard(E, 'anybody here') && heard(D, 'anybody here') && !friendOf.got('chat') && !F.got('chat'));
  await quiet(); put(E, 44, 0); D.send({ t: 'chat', m: 'still there' }); await wait(200); check('who was listening keeps hearing a few steps past the edge', heard(E, 'still there'));
  await quiet(); put(E, 47, 0); D.send({ t: 'chat', m: 'too far now' }); await wait(200); check('then no longer, and the speaker is told that nobody hears', !E.got('chat') && !D.got('chat') && !!D.got('no', (m) => m.code === 'chat'));
  await quiet(); F.send({ t: 'chat', m: 'over here', to: 'friends' }); await wait(200);
  check('friends hear each other anywhere, strangers do not', heard(friendOf, 'over here') && !D.got('chat') && !E.got('chat'));
  put(E, 5, 0); await quiet(); D.send({ t: 'chat', m: 'see evil.com or 555 123 4567 <b>hi</b>' }); await wait(200);
  const line = E.got('chat'); check('links and phone numbers are hidden, markup travels as plain text', line && !/evil|4567/.test(line.m) && line.m.includes('<b>hi</b>') && line.w === 'near', line && line.m);
  await quiet(); D.send({ t: 'chat', m: 'k y s' }); await wait(200); check('a plain threat is not sent', !E.got('chat') && !!D.got('no'));
  await quiet(); D.send({ t: 'chat', m: 'again' }); await wait(100); D.send({ t: 'chat', m: 'again' }); await wait(200); check('the same line twice in a row goes out once', E.log.filter((m) => m.t === 'chat').length === 1);
  await quiet(); for (let k = 0; k < 20; k++) D.send({ t: 'chat', m: 'flood ' + 'abcdefghijklmnopqrst'[k] }); await wait(300); check('a flood is cut to a few lines', E.log.filter((m) => m.t === 'chat').length <= 5, E.log.filter((m) => m.t === 'chat').length + ' of 20');
  await wait(5000); await quiet(); E.send({ t: 'ears', on: 0 }); await wait(80); D.send({ t: 'chat', m: 'ears closed' }); await wait(200); check('with nearby chat off no words from strangers arrive', !E.got('chat')); E.send({ t: 'ears', on: 1 });
  await wait(1200); await quiet(); E.send({ t: 'hush', p: D.me, on: 1 }); await wait(80); D.send({ t: 'chat', m: 'muted words' }); await wait(200); check('a muted player is not heard', !E.got('chat'));
  D.bye(); await wait(150); await D.enter({ t: 'join', room: E.room }); all.add(D); put(D, 0, 0); await quiet(); D.send({ t: 'chat', m: 'back again' }); await wait(200); check('leaving and coming back does not undo a mute', D.room === E.room && !E.got('chat'));
  E.send({ t: 'hush', p: D.me, on: 0 }); await quiet(); D.send({ t: 'chat', m: 'forgiven' }); await wait(200); check('unmuting brings the words back', heard(E, 'forgiven'));
  for (const bad of [{ t: 'chat', m: 5 }, { t: 'chat', m: 'x', to: { a: 1 } }, { t: 'hush', p: '__proto__', on: 1 }, { t: 'hush', p: 99 }, { t: 'ears' }]) E.send(bad); await wait(200); check('made-up chat messages do no harm', hub.faults === 0 && E.ws.readyState === 1); E.send({ t: 'ears', on: 1 });
  B[2].log = []; B[1].send({ t: 'say', id: PHRASES[0] }); B[1].send({ t: 'say', id: 'constructor' }); await wait(250);
  check('a ready phrase reaches strangers; an unknown phrase does not', B[2].got('say', (m) => m.id === PHRASES[0]) && !B[2].got('say', (m) => m.id === 'constructor'));
  const X = new Bot('Forger', addr(14)); const xf = await X.enter({ t: 'join', room: friendOf.room, with: 'x'.repeat(16) });
  check('a made-up ticket enters as a stranger, not as a friend', xf.t === 'welcome' && !friendOf.got('in', (m) => m.p === X.me && m.f));
  X.bye();

  part('Names and reports');
  const N = new Bot('ana@mail.com', addr(15)), n = await N.enter();
  const named = n.t === 'welcome' && n.players.find((p) => p && p.p === N.me);
  check('a name that looks like contact details becomes a plain default', named && !/@|mail/.test(named.n), named && named.n);
  const T = new Bot('Troll', addr(16)); await T.enter({ t: 'join', room: friendOf.room });
  for (const b of [friendOf, B[1], B[2], F]) b.send({ t: 'report', p: T.me });
  await until(() => T.code !== null);
  check('reports by enough players remove a stranger from the world', T.code === 4002, String(T.code));
  const T2 = new Bot('Troll', addr(16)); const t2 = await T2.enter({ t: 'join', room: friendOf.room });
  check('and the same address cannot come straight back', t2.t === 'no' && t2.code === 'barred', JSON.stringify(t2));
  T2.bye(); N.bye(); await leaveAll();
  check('everybody gone: no world, no connection left', hub.rooms.size === 0 && hub.links.size === 0, hub.rooms.size + ' rooms ' + hub.links.size + ' links');

  part('One address tries to fill every world');
  const S = [];
  for (let i = 0; i < 4; i++) { const b = new Bot('S' + i, addr(50)); S.push(b); await b.enter(); }
  const fifth = new Bot('S4', addr(50)); const r5 = await fifth.enter();
  check('a fifth tab from one address is refused before it is a player', r5.t === 'refused' && hub.links.size === 4, r5.t);
  check('four tabs from one address sit together in one world, not spread over many', worlds().length === 1 && new Set(S.map((b) => b.room)).size === 1, sizes());
  const v6 = [];
  for (let i = 0; i < 5; i++) { const b = new Bot('V' + i, '2001:db8:aa:bb:' + (i + 1) + '::9'); v6.push(b); await b.enter(); }
  check('IPv6 addresses count per /64: the fifth from one /64 is refused', v6.filter((b) => b.room).length === 4, v6.map((b) => b.room ? 'in' : 'no').join(','));
  await leaveAll();

  part('A flood of joins');
  const flood = []; let refusedAt = -1;
  for (let i = 0; i < 40; i++) {
    const b = new Bot('F' + i, addr(60)); const r = await b.enter({ t: 'join', room: 'BCDFGHJK' });
    flood.push(r); b.bye(); await wait(5);
    if (refusedAt < 0 && r.t === 'no' && r.code !== 'room') refusedAt = i;
  }
  check('wrong codes from one address are slowed down', refusedAt > 0 && refusedAt <= 30, 'slowed after ' + refusedAt + ' tries');
  const calm = new Bot('Calm', addr(61)), oc = await calm.enter();
  check('another address still comes straight in', oc.t === 'welcome', oc.t);
  await leaveAll();

  part('The server is full');
  const many = [];
  for (let i = 0; i < 16; i++) { const b = new Bot('M' + i, addr(100 + i)); many.push(b); await b.enter(); }
  check('sixteen players fit, eight per world', many.every((b) => b.room) && sizes() === '8+8', sizes());
  const late = new Bot('Late', addr(200)), lr = await late.enter();
  check('the seventeenth is refused at once, nobody waits', lr.t === 'refused', lr.t);
  await leaveAll();

  part('Server restart');
  const R = [];
  for (let i = 0; i < 6; i++) { const b = new Bot('R' + i, addr(150 + i)); R.push(b); await b.enter(); }
  const seat = R[0].seat, oldRoom = R[0].room;
  coop.close(); await until(() => R.every((b) => !b.open), 3000);
  check('a restart ends every connection', R.every((b) => !b.open));
  for (const b of R) all.delete(b);
  coop = attach(server, { origin: ORIGIN, ...LIMITS, ipOf: last }); hub = coop.hub;
  const back = new Bot('R0', addr(150)); await back.dial(); back.send({ t: 'back', v: PROTOCOL, room: oldRoom, seat });
  const br = await until(() => back.got('no'));
  check('the old seat is told the world closed', br && br.code === 'room', JSON.stringify(br));
  back.bye();
  const again = [];
  for (let i = 0; i < 6; i++) { const b = new Bot('R' + i, addr(150 + i)); again.push(b); await b.enter(); }
  check('after a restart the same players are placed together again', again.every((b) => b.room && b.room === again[0].room), sizes());
  await leaveAll();
  check('no fault in the hub', !hub.stats().faults, JSON.stringify(hub.stats().troubles || {}));
} catch (err) {
  check('ran to the end', false, err.stack);
} finally {
  for (const b of all) try { b.ws.close(); } catch {}
  coop.close(); server.closeAllConnections(); server.close();
  console.log('\n' + passed + ' passed, ' + failed + ' failed, ' + ((performance.now() - T0) / 1000).toFixed(1) + ' s');
  process.exit(failed ? 1 : 0);
}
