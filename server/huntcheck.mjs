// Aglit World server - huntcheck.mjs:  node server/huntcheck.mjs [port]
// Big-beast hunts with friends (server/hunts.mjs) against a real server: the server keeps the beast's health, four to a party,
// forged or too-fast blows do not land, the beast goes after whoever hurts it, everyone who helped is paid on their own.
// Scripted players come from made-up addresses through X-Forwarded-For. Prints one line per check and exits 1 if anything failed.
import http from 'node:http';
import { attach } from './index.mjs';
import { HEROES } from '../src/data.js';
import { BEASTS } from '../src/huntdata.js';
import { PROTOCOL, NET } from '../src/net/protocol.js';
import { HUNT } from './hunts.mjs';

const PORT = Number(process.argv[2] || 8784), ORIGIN = 'http://127.0.0.1:' + PORT, T0 = performance.now();
let failed = 0, passed = 0;
const check = (name, ok, more = '') => { ok ? passed++ : failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); return !!ok; };
const part = (name) => console.log('\n' + name + '  (' + ((performance.now() - T0) / 1000).toFixed(1) + ' s)');
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 3000) { const end = performance.now() + ms; for (;;) { const v = fn(); if (v) return v; if (performance.now() > end) return null; await wait(15); } }

const server = http.createServer((_q, res) => { res.writeHead(404); res.end(); });
await new Promise((ok) => server.listen(PORT, '127.0.0.1', ok));
const last = (q) => String(q.headers['x-forwarded-for'] || '').split(',').pop().trim();
const hub = attach(server, { origin: ORIGIN, maxLinks: 16, maxPerIp: 4, roomsPerIp: 3, maxRooms: 8, ipOf: last }).hub;

const hero = (id) => ({ id, lv: 1, w: [HEROES[id].startWeapon, 1], c: null, s: null, sk: 1, ul: 1 });
const all = new Set();
class Bot {
  constructor(name, ip) { Object.assign(this, { name, ip, log: [] }); all.add(this); }
  dial() {
    this.ws = new WebSocket('ws://127.0.0.1:' + PORT + NET.PATH, { headers: { Origin: ORIGIN, 'X-Forwarded-For': this.ip } });
    this.ws.onmessage = (e) => { if (typeof e.data === 'string') { const m = JSON.parse(e.data); this.log.push(m); if (m.t === 'welcome') Object.assign(this, { room: m.room, me: m.you }); if (m.r) this.send({ t: 'ping', r: m.r }); } };
    return new Promise((ok) => { this.ws.onopen = () => ok(true); this.ws.onerror = () => ok(false); });
  }
  send(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  got(t, f = () => true) { return this.log.find((m) => m.t === t && f(m)); }
  lastOf(t, f = () => true) { for (let i = this.log.length - 1; i >= 0; i--) if (this.log[i].t === t && f(this.log[i])) return this.log[i]; return null; }
  async enter() { await this.dial(); this.send({ v: PROTOCOL, t: 'any', name: this.name, prof: [hero('sorrel')], open: [], hero: 'sorrel', x: -18, z: 312 }); return until(() => this.got('welcome')); }
  get p() { return hub.rooms.get(this.room).players[this.me]; }
  put(x, z) { const p = this.p; p.x = x; p.z = z; }
  bye() { this.send({ t: 'leave' }); try { this.ws.close(); } catch {} all.delete(this); }
}
const room = () => hub.rooms.get(A.room);
const hunt = (bot) => room().hunts && room().hunts.get(bot.me);

const A = new Bot('Ana', '203.0.113.1'), B = new Bot('Bo', '203.0.113.2'), Cb = new Bot('Cy', '203.0.113.3'), D = new Bot('Di', '203.0.113.4'), E = new Bot('Ed', '203.0.113.5');
try {
  for (const b of [A, B, Cb, D, E]) await b.enter();
  check('five players share one world', [B, Cb, D, E].every((b) => b.room === A.room));
  const max = BEASTS.thatchback.hp;
  for (const b of [A, B, Cb, D, E]) b.put(-18, 312);

  part('Solo play is untouched');
  await wait(300);
  check('nobody hunting means no hunt on the server and nothing sent', !room().hunts && ![A, B, Cb, D, E].some((b) => b.got('hunt')));

  part('Opening a hunt');
  E.send({ t: 'hopen', b: 'thatchback', hp: max * 50, x: -10, z: 312 });
  E.send({ t: 'hopen', b: '__proto__', hp: 100, x: -10, z: 312 });
  E.send({ t: 'hopen', b: 'thatchback', hp: Math.round(max * 1.4), x: -10, z: 312 });            // too much for a writ that is not hard
  await wait(300);
  check('a made-up health, beast or hard writ opens nothing', !hunt(E), E.ws.readyState === 1 ? 'still connected' : 'disconnected');
  A.send({ t: 'hopen', b: 'thatchback', hp: max, x: -10, z: 312 });
  await until(() => B.got('hunt'));
  check('players nearby hear a hunt began', [B, Cb, D, E].every((b) => b.got('hunt', (m) => m.o === A.me && m.b === 'thatchback' && m.max === max)));
  check('the server keeps the beast at the writ\'s health', hunt(A) && hunt(A).hp === max);

  part('Four to a party');
  E.put(400, 312);
  E.send({ t: 'hjoin', o: A.me });
  await until(() => E.got('no', (m) => m.code === 'hunt'));
  check('a friend far from the beast cannot join', /closer/.test((E.got('no', (m) => m.code === 'hunt') || {}).m || ''));
  for (const b of [B, Cb, D]) b.send({ t: 'hjoin', o: A.me });
  await until(() => A.lastOf('hparty', (m) => m.l.length === 4));
  check('three friends join: four in the party', (A.lastOf('hparty') || { l: [] }).l.length === 4);
  check('a joiner learns the beast\'s health', B.got('hhp', (m) => m.hp === max && m.max === max));
  E.put(-18, 312); E.log = [];
  E.send({ t: 'hjoin', o: A.me });
  await until(() => E.got('no'));
  check('a fifth is turned away', /four/.test((E.got('no') || {}).m || '') && hunt(A).party.size === 4);

  part('Blows');
  E.send({ t: 'hhit', o: A.me, d: 500 });
  await wait(200);
  check('someone outside the party does not hurt it', hunt(A).hp === max);
  B.send({ t: 'hhit', o: A.me, d: 1000000 });
  await until(() => A.lastOf('hhp', (m) => m.by === B.me));
  const one = max - hunt(A).hp;
  check('a forged huge blow takes at most ' + HUNT.BLOW * 100 + '% of the beast', one > 0 && one <= Math.ceil(max * HUNT.BLOW), one + ' of ' + max);
  const t0 = performance.now();
  for (let i = 0; i < 40; i++) B.send({ t: 'hhit', o: A.me, d: Math.ceil(max * HUNT.BLOW) });
  await wait(600);
  const bo = hunt(A).dmg.get(B.p), allowed = max * HUNT.STORE + max * HUNT.RATE * (performance.now() - t0) / 1000 + 1;
  check('forty fast blows wear it down no faster than the limit', bo <= allowed, Math.round(bo) + ' dealt, limit ' + Math.round(allowed));
  check('everyone in the party sees the same health', [A, Cb, D].every((b) => (b.lastOf('hhp') || {}).hp === hunt(A).hp));
  B.put(-18, 312 + HUNT.HIT_R + 20); const before = hunt(A).hp;
  B.send({ t: 'hhit', o: A.me, d: 10 });
  await wait(200);
  check('a blow from out of reach does not land', hunt(A).hp === before);
  B.put(-18, 312);

  part('Whom the beast goes after');
  await until(() => A.lastOf('htg', (m) => m.p === B.me), 2500);
  check('the beast turns on whoever hurt it most', (A.lastOf('htg') || {}).p === B.me);
  Object.defineProperty(B.p, 'dead', { value: true, configurable: true });   // shadow the state getter for this one player
  await until(() => A.lastOf('htg', (m) => m.p !== B.me), 2500);
  check('it leaves a fallen player alone', (A.lastOf('htg') || {}).p !== B.me && (A.lastOf('htg') || {}).p >= 0);
  delete B.p.dead;
  A.send({ t: 'hpos', x: 500, z: 312 });
  await wait(250);
  check('the taker cannot teleport the beast', hunt(A).x === -10);
  A.send({ t: 'hpos', x: -6, z: 314 });
  await until(() => B.lastOf('hpos'));
  check('the taker\'s beast moves for the others', (B.lastOf('hpos') || {}).x === -6);
  B.send({ t: 'hpos', x: -6, z: 314 });
  await wait(200);
  check('only the taker moves the beast', hunt(A).posAt && hunt(A).owner === A.p);

  part('Quelled: everyone who helped is paid');
  await wait(1100);
  Cb.send({ t: 'hhit', o: A.me, d: 300 });
  await until(() => A.lastOf('hhp', (m) => m.by === Cb.me));
  D.put(600, 312);                                 // walked off without a blow
  hunt(A).hp = 50;
  Cb.send({ t: 'hhit', o: A.me, d: 300 });
  await until(() => A.got('hend'));
  const paid = (b) => b.got('hreward', (m) => m.b === 'thatchback' && m.tier === 1);
  check('the beast falls once, for the whole party', [A, B, Cb, D].every((b) => b.got('hend', (m) => m.why === 'quelled')) && !hunt(A));
  check('the taker and both who struck are paid, each on their own', paid(A) && paid(B) && paid(Cb), [A, B, Cb].map((b) => (paid(b) || {}).r).join(','));
  check('one who walked off without a blow is not paid', !paid(D));
  check('the reward carries no level or XP', !Object.keys(paid(A) || {}).some((k) => /xp|lv|level/i.test(k)));
  await wait(400);
  check('the reward stays owed until the game confirms it', A.p.owed.every((m) => m.t !== 'hreward'));

  part('Leaving');
  D.put(-18, 312);
  B.send({ t: 'hopen', b: 'cairnram', hp: BEASTS.cairnram.hp, x: -10, z: 312 });
  await until(() => hunt(B));
  Cb.send({ t: 'hjoin', o: B.me });
  await until(() => hunt(B) && hunt(B).party.size === 2);
  B.bye();
  await until(() => Cb.got('hend', (m) => m.why === 'left'));
  check('when the taker leaves the world, the hunt ends for the others', !!Cb.got('hend', (m) => m.why === 'left') && Cb.p.hunt === null);

  part('Limits');
  const H = [A, Cb, D, E];
  for (const b of H) { b.log = []; b.send({ t: 'hopen', b: 'thatchback', hp: max, x: -10, z: 312 }); }
  await until(() => room().hunts.size === 4);
  const F = new Bot('Fy', '203.0.113.6'); await F.enter(); F.put(-18, 312);
  F.send({ t: 'hopen', b: 'thatchback', hp: max, x: -10, z: 312 });
  await until(() => F.got('no', (m) => m.code === 'hunt'));
  check('at most ' + HUNT.PER_ROOM + ' hunts in one world at once', room().hunts.size === 4 && !!F.got('no', (m) => m.code === 'hunt'));
  check('nobody was disconnected by honest hunting', [A, Cb, D, F].every((b) => b.ws.readyState === 1));
} catch (err) { check('no crash', false, err && err.stack); }
for (const b of [...all]) b.bye();
await wait(200);
console.log('\n' + passed + ' passed, ' + failed + ' failed, ' + ((performance.now() - T0) / 1000).toFixed(1) + ' s');
process.exit(failed ? 1 : 0);
