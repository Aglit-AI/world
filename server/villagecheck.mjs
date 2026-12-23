// Aglit World server - villagecheck.mjs:  node server/villagecheck.mjs [port]
// Player villages (server/village.mjs) against a real server with a real store in a temporary folder: founding with a checked name on
// free land only, everyone may give and names show who helped, projects finish together, the founder decides who places and changes,
// limits per player, per hour and per world, gifts once a day, raids that hurt but never destroy, everything still there after the
// server starts again, and a forgotten journey takes its name with it.
// Prints one line per check and exits 1 if anything failed.
import http from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { attach } from './index.mjs';
import { attach as attachStore, open } from './store.mjs';
import { villageName, villageTest } from './village.mjs';
import { HEROES } from '../src/data.js';
import { PROTOCOL, NET } from '../src/net/protocol.js';
import { FOUND, KINDS, PROJECTS, VIL, mendCost, merchantHere, missing, placeProblem, siteProblem } from '../src/village/rules.js';

const PORT = Number(process.argv[2] || 8788), ORIGIN = 'http://127.0.0.1:' + PORT, T0 = performance.now();
const DATA = mkdtempSync(path.join(tmpdir(), 'aglit-village-'));
let failed = 0, passed = 0;
const check = (name, ok, more = '') => { ok ? passed++ : failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); return !!ok; };
const part = (name) => console.log('\n' + name + '  (' + ((performance.now() - T0) / 1000).toFixed(1) + ' s)');
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 3000) { const end = performance.now() + ms; for (;;) { const v = fn(); if (v) return v; if (performance.now() > end) return null; await wait(10); } }
const last = (q) => String(q.headers['x-forwarded-for'] || '').split(',').pop().trim();
const hero = (id) => ({ id, lv: 1, w: [HEROES[id].startWeapon, 1], c: null, s: null, sk: 1, ul: 1 });

let server = null, hub = null, coop = null, store = null, ipN = 20;
async function start() {
  server = http.createServer((_q, res) => { res.writeHead(404); res.end(); });
  await new Promise((ok) => server.listen(PORT, '127.0.0.1', ok));
  coop = attach(server, { origin: ORIGIN, maxLinks: 40, maxPerIp: 8, roomsPerIp: 3, maxRooms: 12, ipOf: last }); hub = coop.hub;
  store = open(DATA, { freeBytes: 0 }); attachStore(server, { store, origin: ORIGIN, ipOf: last });
}
async function stop() { for (const b of [...bots]) b.bye(); await wait(80); coop.close(); server.closeAllConnections(); await new Promise((ok) => server.close(ok)); }
const bots = new Set();
class Bot {
  constructor(name, key) { Object.assign(this, { name, key, ip: '203.0.113.' + ipN++, log: [] }); }
  async enter(x = -18, z = 312, how = 'any') {
    bots.add(this); this.log = [];
    this.ws = new WebSocket('ws://127.0.0.1:' + PORT + NET.PATH, { headers: { Origin: ORIGIN, 'X-Forwarded-For': this.ip, ...(this.key ? { Cookie: '__Host-aglitica=' + this.key } : {}) } });
    this.ws.onmessage = (e) => { if (typeof e.data !== 'string') return; const m = JSON.parse(e.data); this.log.push(m); if (m.t === 'welcome') Object.assign(this, { room: m.room, me: m.you }); if (m.r) this.send({ t: 'ping', r: m.r }); };
    await new Promise((ok) => { this.ws.onopen = ok; this.ws.onerror = ok; });
    this.send({ v: PROTOCOL, name: this.name, prof: [hero('sorrel')], open: [], hero: 'sorrel', x, z, t: how, ...(how === 'make' ? { pass: '' } : {}) });
    return until(() => this.log.find((m) => m.t === 'welcome'));
  }
  send(m) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  get p() { return hub.rooms.get(this.room).players[this.me]; }
  put(x, z) { const p = this.p; p.x = x; p.z = z; p.stateAt = performance.now(); }
  /** Say something about villages and hear what comes back: the refusal, or the first answer of kind `a`. */
  async ask(m, a = 'one') {
    this.p.vilB = null; const n = this.log.length; this.send({ t: 'vil', ...m });
    const got = await until(() => this.log.slice(n).find((q) => q.t === 'vil' && (q.a === 'no' || q.a === a)));
    return got || { a: 'silent' };
  }
  sees(i) { const l = this.log.filter((m) => m.t === 'vil' && ((m.a === 'one' && m.v.i === i) || m.a === 'all')); const m = l.pop(); return m ? (m.a === 'one' ? m.v : m.l.find((v) => v.i === i)) : null; }
  has(a, f = () => true) { return this.log.find((m) => m.t === 'vil' && m.a === a && f(m)); }
  bye() { this.send({ t: 'leave' }); try { this.ws.close(); } catch { /* closed */ } bots.delete(this); }
}
const guest = () => store.create().key;
const spots = [];
/** Free places far enough from each other. */
function findSpots(n) { for (let x = -500; x <= 500 && spots.length < n; x += 20) for (let z = -500; z <= 500 && spots.length < n; z += 20) if (!placeProblem(x, z, spots)) spots.push({ x, z }); }
function siteFor(v, k) { for (let r = 6; r < 25; r += 2) for (let a = 0; a < 6.28; a += 0.3) { const x = v.x + Math.sin(a) * r, z = v.z + Math.cos(a) * r; if (!siteProblem(v, k, x, z, 0)) return { x, z, w: 0 }; } return null; }
const finish = async (b, i, n) => { const s = b.sees(i).b.find((q) => q.n === n); for (const [m, q] of missing(s)) await b.ask({ a: 'give', i, n, m, q }, 'gave'); };

try {
  await start(); findSpots(VIL.PER_WORLD + 1);
  const [A, B] = spots;
  part('names');
  check('plain names are kept as they are', ['Amberfold', 'Nine Lamps', "Miller's Rest", 'Übersee'].every((n) => villageName(n) === n));
  const badNames = ['ab', 'x'.repeat(25), '<b>Home</b>', 'www.home.com', 'me@home.net', '12345', 'kill yourself', 'Home; DROP', '../../etc', 'join discord now', 'a\u202Eb c d'];
  check('markup, addresses, threats, wrong lengths and odd characters are refused', !villageName('') && badNames.every((n) => villageName(n) !== n), badNames.filter((n) => n && villageName(n) === n).join('|'));

  part('founding');
  const a = new Bot('Ada', guest()), b = new Bot('Bert', guest()), c = new Bot('Cleo', guest()), d = new Bot('Dora', null);
  await Promise.all([a, b, c, d].map((q) => q.enter()));
  check('all four are in one shared world', new Set([a, b, c, d].map((q) => q.room)).size === 1 && hub.rooms.get(a.room).world);
  check('a newcomer hears of every village', a.has('all').l.length === 0);
  a.put(A.x, A.z);
  check('a bad name founds nothing', (await a.ask({ a: 'found', ...A, n: 'www.home.com' })).a === 'no');
  check('nobody founds from far away', (await b.ask({ a: 'found', ...A, n: 'Farfield' })).a === 'no');
  a.put(-20, 300); check('not in the start village', /Lanternrest/.test((await a.ask({ a: 'found', x: -20, z: 300, n: 'Amberfold' })).m)); a.put(A.x, A.z);
  d.put(A.x, A.z); check('without a journey on the server: a reason, and the game may try again', (await d.ask({ a: 'found', ...A, n: 'Amberfold' })).who === 1);
  const made = await a.ask({ a: 'found', ...A, n: 'Amberfold' }), i = made.v && made.v.i;
  check('a banner stands', made.a === 'one' && made.v.n === 'Amberfold' && made.v.me === 1);
  check('the price is named only now', JSON.stringify((await until(() => a.has('new'))).l) === JSON.stringify(FOUND) && a.has('new').r > 0);
  check('everybody hears of it, and only the founder is the founder', !!(await until(() => b.sees(i))) && b.sees(i).me === 0 && b.sees(i).by === 'Ada' && !('trust' in b.sees(i)));
  a.put(B.x, B.z); check('one village per player', /already have/.test((await a.ask({ a: 'found', ...B, n: 'Second' })).m)); a.put(A.x, A.z);
  b.put(A.x + 60, A.z); check('not next to another village', (await b.ask({ a: 'found', x: A.x + 60, z: A.z, n: 'Nextdoor' })).a === 'no');
  b.put(B.x, B.z); check('not under the same name', /this name/.test((await b.ask({ a: 'found', ...B, n: 'AMBER fold' })).m));

  part('building together');
  b.put(A.x + 3, A.z); c.put(A.x - 3, A.z);
  const V = () => a.sees(i), w = siteFor(V(), 'well');
  await b.ask({ a: 'site', i, k: 'well', ...w }); const well = V().b[0];
  check('anyone may place at first', well && well.k === 'well' && !well.done);
  check('a second well is refused', (await a.ask({ a: 'site', i, k: 'well', ...siteFor({ ...V(), b: [] }, 'well') })).a === 'no');
  check('nothing stands on the banner or outside', (await a.ask({ a: 'site', i, k: 'house', x: A.x, z: A.z, w: 0 })).a === 'no' && (await a.ask({ a: 'site', i, k: 'house', x: A.x + 40, z: A.z, w: 0 })).a === 'no');
  check('a landing needs water', (await a.ask({ a: 'site', i, k: 'landing', x: A.x + 10, z: A.z, w: 0 })).a === 'no');
  const [[m0, n0], [m1, n1]] = PROJECTS.well.need;
  const g0 = await b.ask({ a: 'give', i, n: well.n, m: m0, q: 999 }, 'gave');
  check('only what is missing is taken', g0.a === 'gave' && g0.q === n0 && g0.r > 0, g0.q + ' of 999');
  check('materials it does not need are refused', (await b.ask({ a: 'give', i, n: well.n, m: 'silverfin', q: 1 }, 'gave')).a === 'no');
  b.put(A.x + 100, A.z); check('nobody gives from far away', (await b.ask({ a: 'give', i, n: well.n, m: m1, q: 1 }, 'gave')).a === 'no'); b.put(A.x + 3, A.z);
  await c.ask({ a: 'give', i, n: well.n, m: m1, q: n1 }, 'gave');
  check('two players finished it', !!(await until(() => V().b[0].done)) && !!(await until(() => a.has('built', (m) => m.n === well.n))));
  check('and both are named', V().b[0].by.map((q) => q[0]).sort().join() === 'Bert,Cleo', JSON.stringify(V().b[0].by));
  check('no tags or guest numbers are sent', !JSON.stringify(a.log.filter((m) => m.t === 'vil')).includes(villageTest.realm(hub).list.get(i).owner));

  part('who may change things');
  check('only the founder sets the rule', (await b.ask({ a: 'rule', i, v: 'all' })).a === 'no' && (await a.ask({ a: 'rule', i, v: 'me' })).v.may === 'me');
  check('now others cannot place', (await b.ask({ a: 'site', i, k: 'paths', x: A.x, z: A.z, w: 0 })).a === 'no');
  check('nor rename, take down, choose or step down', (await Promise.all([{ a: 'name', i, n: 'Bertville' }, { a: 'trust', i, p: b.me }, { a: 'leave', i }].map((m, k) => [b, c, d][k].ask(m)))).every((q) => q.a === 'no') && (await b.ask({ a: 'drop', i, n: well.n })).a === 'no');
  await a.ask({ a: 'rule', i, v: 'chosen' }); await a.ask({ a: 'trust', i, p: b.me });
  check('a chosen player can place, another cannot', (await b.ask({ a: 'site', i, k: 'paths', x: 0, z: 0, w: 0 })).a === 'one' && (await c.ask({ a: 'site', i, k: 'lanterns', x: 0, z: 0, w: 0 })).a === 'no');
  check('everybody may still give', (await c.ask({ a: 'give', i, n: V().b[1].n, m: PROJECTS.paths.need[0][0], q: 1 }, 'gave')).a === 'gave');
  check('what others gave for, only the founder takes away', (await b.ask({ a: 'drop', i, n: V().b[1].n })).a === 'no');
  check('the founder renames, with the same rules', (await a.ask({ a: 'name', i, n: 'http://x.io' })).a === 'no' && (await a.ask({ a: 'name', i, n: 'Lampfold' })).v.n === 'Lampfold');
  await a.ask({ a: 'trust', i, j: 0 }); check('no longer chosen, no longer placing', (await b.ask({ a: 'site', i, k: 'lanterns', x: 0, z: 0, w: 0 })).a === 'no');
  await a.ask({ a: 'rule', i, v: 'all' });

  part('limits');
  const r = villageTest.realm(hub);
  for (const k of ['lanterns', 'wall']) await a.ask({ a: 'site', i, k, x: 0, z: 0, w: 0 });
  await a.ask({ a: 'site', i, k: 'house', ...siteFor(V(), 'house') });
  check('four projects at a time', /four wait/.test((await a.ask({ a: 'site', i, k: 'workshop', ...siteFor(V(), 'workshop') })).m));
  for (const g of r.gives.values()) g.n = VIL.GIVES_HOUR - 1;
  const cut = await b.ask({ a: 'give', i, n: V().b[1].n, m: PROJECTS.paths.need[1][0], q: 5 }, 'gave');
  check('an hour has a limit', cut.q === 1 && /hour/.test((await b.ask({ a: 'give', i, n: V().b[1].n, m: PROJECTS.paths.need[1][0], q: 1 }, 'gave')).m)); r.gives.clear();
  d.p.vilB = null; for (let k = 0; k < 14; k++) d.send({ t: 'vil', a: 'drop', i, n: 1 });
  check('too many messages are slowed', !!(await until(() => d.has('no', (m) => /Slow/.test(m.m)))));
  const priv = new Bot('Priva', guest()); await priv.enter(-18, 312, 'make'); check('private rooms have no villages', !priv.has('all') && (await priv.ask({ a: 'found', ...B, n: 'Hidden' })).a === 'no'); priv.bye();
  for (let k = r.list.size; k < VIL.PER_WORLD; k++) r.list.set(9000 + k, { id: 9000 + k, name: 'Filler ' + String.fromCharCode(65 + k), ...spots[k], owner: '', may: 'all', trust: [], next: 1, raid: 0, b: [], seen: 1e6, at: 0 });
  const S = spots[VIL.PER_WORLD]; c.put(S.x, S.z); check('the world has room for ' + VIL.PER_WORLD, /no room/.test((await c.ask({ a: 'found', ...S, n: 'Toomuch' })).m)); c.put(A.x - 3, A.z);
  for (const k of [...r.list.keys()]) if (k >= 9000) r.list.delete(k);
  const liar = new Bot('Liar', null); await liar.enter();
  for (const m of [{ a: '__proto__' }, { a: 'site', i, k: 'constructor', x: 0, z: 0, w: 0 }, { a: 'found', x: 'a', z: 1, n: 'x' }, { a: 'give', i, n: 1, m: 'x', q: -5 }, { a: 'found', x: 1, z: 1, n: {} }, { a: 'rule', i, v: 'toString' }, { a: 'give', i: 1.5, n: 1 }]) liar.send({ t: 'vil', ...m });
  check('made-up messages end the connection', !!(await until(() => liar.ws.readyState > 1)));

  part('gifts, merchant and raids');
  const house = V().b.find((q) => q.k === 'house'); await finish(b, i, house.n); a.put(house.x, house.z);
  check('a finished house has a gift', (await a.ask({ a: 'take', i, n: house.n }, 'gift')).a === 'gift' && V().b.find((q) => q.n === house.n).took === 1);
  check('once a day for each', (await a.ask({ a: 'take', i, n: house.n }, 'gift')).a === 'no');
  c.put(house.x, house.z); check('another visitor has their own', (await c.ask({ a: 'take', i, n: house.n }, 'gift')).a === 'gift');
  check('a merchant comes on every other day, by daylight', [0, 1, 2, 3].filter((k) => merchantHere(V(), k, 12)).length === 2 && ![0, 1].some((k) => merchantHere(V(), k, 23)));
  await finish(c, i, V().b.find((q) => q.k === 'lanterns').n);
  const room = hub.rooms.get(a.room), v = r.list.get(i), before = v.b.length; let q = villageTest.startRaid(hub, r, room, v);
  check('monsters come to a gate', q && q.foes.length >= 2 && !!(await until(() => a.has('raid', (m) => m.on === 1))) && Math.hypot(q.x - A.x, q.z - A.z) > VIL.WALL, q && q.foes.map((e) => e.def.id).join());
  q.until = 0; await until(() => a.has('raid', (m) => m.on === 0), 5000);
  const hurt = V().b.filter((s) => s.hurt);
  check('left alone they hurt one building and destroy none', hurt.length === 1 && V().b.length === before && hurt[0].done === 1, hurt.map((s) => s.k).join());
  const [mm, mq] = mendCost(hurt[0].k), fix = await b.ask({ a: 'mend', i, n: hurt[0].n }, 'gave');
  check('anybody mends it for a little', fix.m === mm && fix.q === mq && !V().b.some((s) => s.hurt));
  a.log = a.log.filter((m) => m.a !== 'raid'); q = villageTest.startRaid(hub, r, room, v); q.g.credit.add(a.p); for (const e of [...q.foes]) room.die(e, a.p, performance.now());
  check('beaten in time: a thank-you and no harm', !!(await until(() => a.has('raid', (m) => m.on === 0 && m.won === 1), 5000)) && !!(await until(() => a.has('gift', (m) => m.raid))) && !V().b.some((s) => s.hurt));

  part('kept');
  const was = JSON.stringify(V()); await stop(); await start();
  await Promise.all([a, b].map((z) => z.enter()));
  const now = a.sees(i), old = JSON.parse(was);
  check('after the server starts again everything is there', now && now.n === 'Lampfold' && JSON.stringify(now.b) === JSON.stringify(old.b) && now.me === 1);
  check('and seen by the other player', b.sees(i).b.filter((s) => s.done).length === old.b.filter((s) => s.done).length && b.sees(i).me === 0);
  const r2 = villageTest.realm(hub);
  store.forget(store.guest(b.key).id); await wait(20); r2.names = null;
  check('a forgotten journey takes its name along', !JSON.stringify(villageTest.view(r2, r2.list.get(i), null)).includes('Bert'));
  a.put(A.x, A.z); await a.ask({ a: 'leave', i });
  check('when the founder steps down, what others built stays for everybody', a.sees(i).me === 0 && a.sees(i).may === 'all' && a.sees(i).b.length === old.b.length);
  r2.list.get(i).seen -= VIL.EMPTY_DAYS + 2; store.villages.put(i, r2.list.get(i).seen, store.villages.all()[0].body); await stop(); await start();
  await a.enter(); check('land nobody visits falls free', a.has('all').l.length === 0 && store.villages.all().length === 0);
  check('the server had no faults', hub.faults === 0);
  check('every project can be paid for', KINDS.every((k) => PROJECTS[k].need.every(([, n]) => n > 0 && n < VIL.GIVES_HOUR)));
} catch (err) { failed++; console.error(err); }
await stop().catch(() => {});
rmSync(DATA, { recursive: true, force: true });
console.log('\n' + passed + ' passed, ' + failed + ' failed  (' + ((performance.now() - T0) / 1000).toFixed(1) + ' s)');
process.exit(failed ? 1 : 0);
