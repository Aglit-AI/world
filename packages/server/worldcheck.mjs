// World server — worldcheck.mjs:  node server/worldcheck.mjs [port]
// Shared worlds by default: plays the matching against a real server with the hosted limits (16 players, 8 per world,
// 4 connections per address, 3 worlds opened per address). Each scripted player comes from its own made-up address
// through X-Forwarded-For, the way the hosting gateway reports it. Prints one line per check and exits 1 if anything failed.
import http from 'node:http';
import { attach } from './index.mjs';
import { HEROES } from '#game/worlds/dwamptopia/content/data.js';
import { PROTOCOL, NET, PHRASES, encodeState } from '#game/net/protocol.js';
import { addrKey, netKey } from './addr.mjs';

const PORT = Number(process.argv[2] || 8783), ORIGIN = 'http://127.0.0.1:' + PORT, T0 = performance.now();
let failed = 0, passed = 0;
const check = (name, ok, more = '') => { ok ? passed++ : failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); return !!ok; };
const part = (name) => console.log('\n' + name + '  (' + ((performance.now() - T0) / 1000).toFixed(1) + ' s)');
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 3000) { const end = performance.now() + ms; for (;;) { const v = fn(); if (v) return v; if (performance.now() > end) return null; await wait(15); } }

const LIMITS = { accountOf: req => req.socket.remotePort, chatCheck: () => () => true, maxLinks: 16, maxPerIp: 4, roomsPerIp: 3, maxRooms: 8 };
const server = http.createServer((_q, res) => { res.writeHead(404); res.end(); });
await new Promise((ok) => server.listen(PORT, '127.0.0.1', ok));
const last = (q) => String(q.headers['x-forwarded-for'] || '').split(',').pop().trim();
let coop = attach(server, { origin: ORIGIN, ...LIMITS, ipOf: last }), hub = coop.hub;

const hero = (id) => ({ id, lv: 1, w: [HEROES[id].startWeapon, 1], c: null, s: null, sk: 1, ul: 1 });
const all = new Set();
class Bot {
  constructor(name, ip, port = PORT) { Object.assign(this, { name, ip, port, log: [], code: null, open: false }); all.add(this); }
  dial() {
    this.ws = new WebSocket('ws://127.0.0.1:' + this.port + NET.PATH, { headers: { Origin: 'http://127.0.0.1:' + this.port, 'X-Forwarded-For': this.ip } });
    this.ws.onmessage = (e) => { if (typeof e.data === 'string') { const m = JSON.parse(e.data); this.log.push(m); if (m.t === 'welcome') Object.assign(this, { room: m.room, me: m.you, ticket: m.ticket, world: m.world, seat: m.seat }); } };
    this.ws.onclose = (e) => { this.code = e.code; this.open = false; };
    return new Promise((ok) => { this.ws.onopen = () => { this.open = true; ok(true); }; this.ws.onerror = () => ok(false); });
  }
  send(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  got(t, f = () => true) { return this.log.find((m) => m.t === t && f(m)); }
  async enter(msg = { t: 'any' }) {
    if (!(await this.dial())) return { t: 'refused' };
    this.log = [];
    this.send({ v: PROTOCOL, chatOn: true, name: this.name, prof: [hero('sorrel')], open: [], hero: 'sorrel', x: -18, z: 312, ...msg });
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
  // D rejoined during the chat checks. The remaining vote wait can take
  // the original seats past the 60s inactivity limit. Chat alone does not
  // refresh a seat, so send an ordinary game state before waiting.
  const voters = [friendOf, B[1], B[2], F];
  const voterSeat = b => hub.rooms.get(b.room)?.players[b.me];
  for (const b of voters) {
    const p = voterSeat(b);
    if (!p) throw new Error('Missing voter before report wait: ' + b.name);
    b.ws.send(encodeState({ seq: 1, x: p.x, y: p.y, z: p.z, yaw: 0, speed: 0, state: 0, hero: p.hero, hp: p.hp, flags: p.flags }));
  }
  const eligible = await until(() => voters.every(b => voterSeat(b) && hub.now() - voterSeat(b).sat >= hub.opts.voteAfterMs), 40000);
  if (!eligible) throw new Error('Report voters did not remain connected through the eligibility period');
  for (const b of voters) b.send({ t: 'report', p: T.me });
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
  check('the wider network of an address: a /48 for IPv6, none for IPv4 or inside a Tailscale network', netKey(addrKey('2001:db8:aa:bb:1::9')) === '2001:db8:aa::/48' && netKey(addrKey('2001:db8:aa:cc::1')) === netKey(addrKey('2001:DB8:AA:1::')) && netKey(addrKey('2001:db8:ab:cc::1')) !== netKey(addrKey('2001:db8:aa:cc::1')) && netKey(addrKey('203.0.113.7')) === '' && netKey(addrKey('fd7a:115c:a1e0::1234:5678')) === '' && netKey('') === '' && netKey(undefined) === '');
  const wide = [];
  for (let i = 0; i < 8; i++) { const b = new Bot('W' + i, '2001:db8:aa:' + (i + 1) + '::9'); wide.push(b); await b.enter(); }
  check('one visitor with many /64s: eight connections from one /48, the rest refused', wide.filter((b) => b.room).length === 4 && hub.links.size === 12, wide.map((b) => b.room ? 'in' : 'no').join(','));
  const far = new Bot('Far', '2001:db8:ab:1::9'), fr = await far.enter(); check('another network still comes in', fr.t === 'welcome', fr.t);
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
  many[15].bye(); await until(() => hub.links.size === 15);
  const squat = new Bot('Squat', addr(201)); await squat.dial(); await wait(2300);
  const real = new Bot('Real', addr(202)), rr = await real.enter();
  check('a connection that sits in no room makes way for a player when the server is full', rr.t === 'welcome' && squat.code === 4000 && hub.links.size === 16, rr.t + ' ' + squat.code);
  await leaveAll();

  part('Private rooms leave space for shared worlds');
  const priv = [];
  for (let i = 0; i < 7; i++) { const b = new Bot('Q' + i, addr(210 + Math.floor(i / 3))); priv.push(await b.enter({ t: 'make', pass: '' })); }
  check('six private rooms open, the seventh is refused', priv.slice(0, 6).every((r) => r.t === 'welcome') && priv[6].t === 'no' && priv[6].code === 'busy' && hub.rooms.size === 6, priv.map((r) => r.t).join(','));
  const walk = new Bot('Walker', addr(220)), wr = await walk.enter();
  check('and somebody without a code still gets a shared world', wr.t === 'welcome' && walk.world === 1 && hub.rooms.size === 7, wr.t);
  await leaveAll();

  part('Coming back to a seat, over and over');
  const keeper = new Bot('Keeper', addr(70)); await keeper.enter(); const key = keeper.seat, kr = keeper.room, backs = [];
  for (let i = 0; i < 14; i++) { const b = new Bot('Keeper', addr(70)); await b.dial(); b.send({ t: 'back', v: PROTOCOL, room: kr, seat: key }); const r = await until(() => b.got('welcome') || b.got('no')); backs.push(r ? r.t + (r.code ? ':' + r.code : '') : 'silent'); if (!r || r.t === 'no') b.ws.close(); await wait(30); }
  const slowed = backs.findIndex((r) => r !== 'welcome');
  check('the first few come straight back, then the address is slowed down', slowed >= 6 && slowed <= 10 && backs[slowed] === 'no:rate', backs.join(' '));
  const calm2 = new Bot('Other', addr(71)), or2 = await calm2.enter(); const ok2 = new Bot('Other', addr(71)); await ok2.dial(); ok2.send({ t: 'back', v: PROTOCOL, room: calm2.room, seat: calm2.seat });
  check('somebody else comes back as always', or2.t === 'welcome' && !!(await until(() => ok2.got('welcome'))));
  await leaveAll();

  part('The clock, jumps and votes among strangers');
  const V = new Bot('Victim', addr(80)), H = new Bot('Honest', addr(81)); await V.enter(); await H.enter();
  const world = hub.rooms.get(V.room), pv = world.players[V.me], h0 = world.hours, d0 = world.day;
  V.send({ t: 'time', h: (h0 + 12) % 24 }); V.send({ t: 'tp', why: 'free', x: -10, z: 318 }); await until(() => Math.abs(pv.x + 10) < 0.01);
  check('a stranger cannot set the hour for everybody', Math.abs(world.hours - h0) < 0.5 && world.day === d0, world.hours.toFixed(2) + ' was ' + h0.toFixed(2));
  check('a free jump still moves the one who jumps', Math.abs(pv.x + 10) < 0.01 && Math.abs(pv.z - 318) < 0.01 && V.code === null, pv.x + ',' + pv.z);
  const fresh = [new Bot('X1', addr(82)), new Bot('X2', addr(83))]; for (const b of fresh) { await b.enter(); b.send({ t: 'report', p: V.me }); }
  await wait(400); check('votes from connections that only just arrived remove nobody', V.code === null && world.players[V.me] === pv);
  const Y = []; for (let i = 0; i < 3; i++) { const b = new Bot('Y' + i, '2001:db8:dd:' + (i + 1) + '::9'); Y.push(b); await b.enter(); world.players[b.me].sat -= 600000; }
  for (const b of fresh) b.bye(); await until(() => [...world.present()].length === 5);
  for (const b of Y) b.send({ t: 'report', p: V.me });
  await wait(400); check('three /64s of one network are one voter, however long they sat', V.code === null && world.players[V.me] === pv);
  world.players[H.me].sat -= 600000; H.send({ t: 'report', p: V.me }); await until(() => V.code !== null);
  check('two different people who have been here a while still can', V.code === 4002, String(V.code));
  hub.mutes.set('203.0.113.250', '203.0.113.251', true, hub.now() - 7 * 3600 * 1000); hub.mutes.set('203.0.113.252', '203.0.113.253', true, hub.now());
  await wait(2800); check('mutes that ran out are swept away, the others stay', hub.mutes.by.size === 1 && hub.mutes.has('203.0.113.252', '203.0.113.253', hub.now()), hub.mutes.by.size + ' kept');
  hub.mutes.set('203.0.113.252', '203.0.113.253', false, hub.now());
  await leaveAll();

  part('New connections from one address, and a server for trying things out');
  const s2 = http.createServer((_q, res) => { res.writeHead(404); res.end(); }); await new Promise((ok) => s2.listen(0, '127.0.0.1', ok));
  const P2 = s2.address().port, coop2 = attach(s2, { origin: 'http://127.0.0.1:' + P2, ...LIMITS, joinRate: [0.5, 3], sandbox: true, ipOf: last });
  const quick = []; for (let i = 0; i < 6; i++) { const b = new Bot('J' + i, addr(90), P2); quick.push(await b.dial()); b.ws.close(); await wait(20); }
  check('one address opens a few connections at once, then one every two seconds', quick.slice(0, 3).every(Boolean) && quick.slice(3).every((v) => !v), quick.map((v) => (v ? 'in' : 'no')).join(','));
  const sb = new Bot('Sand', addr(91), P2), sr = await sb.enter(), sand = coop2.hub.rooms.get(sb.room), hs = sand && sand.hours;
  sb.send({ t: 'time', h: (hs + 12) % 24 }); await until(() => Math.abs(sand.hours - hs) > 6);
  check('another address comes in, and there the hour can be set', sr.t === 'welcome' && Math.abs(sand.hours - hs) > 6);
  sb.bye(); coop2.close(); s2.closeAllConnections(); s2.close();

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
