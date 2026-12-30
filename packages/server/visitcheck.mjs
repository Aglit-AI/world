// World server — visitcheck.mjs:  node server/visitcheck.mjs [port]
// Guests at home (visits.mjs): eight scripted players in one world, invitations nearby, by name and by code, seven guests in one house,
// bad records and strangers' tricks. Measures what a full house costs. Prints one line per check and exits 1 if anything failed.
import http from 'node:http';
import { attach } from './index.mjs';
import { HEROES } from '#game/worlds/dwamptopia/content/data.js';
import { PROTOCOL, NET, PF, encodeState, decodeSnapshot } from '#game/net/protocol.js';
import { HOME_LOT } from '#game/core.js';

const PORT = Number(process.argv[2] || 8784), ORIGIN = 'http://127.0.0.1:' + PORT; let failed = 0, passed = 0;
const check = (name, ok, more = '') => { ok ? passed++ : failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); };
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 3000) { const end = performance.now() + ms; for (;;) { const v = fn(); if (v) return v; if (performance.now() > end) return null; await wait(15); } }
const server = http.createServer((_q, res) => { res.writeHead(404); res.end(); }); await new Promise((ok) => server.listen(PORT, '127.0.0.1', ok));
const coop = attach(server, { origin: ORIGIN, maxLinks: 32, maxPerIp: 16, ipOf: (q) => String(q.headers['x-forwarded-for'] || '').split(',').pop().trim() }), hub = coop.hub;
class Bot {
  constructor(name, i) { Object.assign(this, { name, ip: '203.0.113.' + i, log: [], rows: [], snaps: 0, seq: 0, home: false }); }
  async enter(msg = { t: 'any' }) {
    this.ws = new WebSocket('ws://127.0.0.1:' + PORT + NET.PATH, { headers: { Origin: ORIGIN, 'X-Forwarded-For': this.ip } }); this.ws.binaryType = 'arraybuffer';
    this.ws.onmessage = (e) => { if (typeof e.data === 'string') { const m = JSON.parse(e.data); this.log.push(m); if (m.t === 'welcome') Object.assign(this, { me: m.you, room: m.room }); } else { const s = decodeSnapshot(e.data); if (s) { this.rows = s.players; this.snaps++; } } };
    await new Promise((ok) => { this.ws.onopen = ok; this.ws.onerror = ok; });
    this.send({ v: PROTOCOL, name: this.name, prof: [{ id: 'sorrel', lv: 1, w: [HEROES.sorrel.startWeapon, 1], c: null, s: null, sk: 1, ul: 1 }], open: [], hero: 'sorrel', x: -18, z: 312, ...msg }); await until(() => this.has('welcome') || this.has('no'));
    this.timer = setInterval(() => { if (this.ws.readyState !== 1) return; this.ws.send(encodeState({ seq: ++this.seq, x: -18, y: this.y ?? 6, z: 312, yaw: 0, speed: 0, state: 0, hero: 0, flags: this.home ? PF.HOME | PF.AWAY | PF.GROUNDED : PF.GROUNDED, hp: 1, enemies: [] })); if (this.home) this.visit({ a: 'at', x: -6 + this.me * 0.5, y: 12, z: 386 + this.me, w: 0.5, v: 2, s: 0, f: 2 }); }, 66);
  }
  send(m) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); } visit(o) { this.send({ t: 'visit', ...o }); }
  has(t, f = () => true) { return this.log.find((m) => m.t === t && f(m)); } v(a, f = () => true) { return this.has('visit', (m) => m.a === a && f(m)); }
  house(o) { const s = JSON.stringify(o), n = Math.ceil(s.length / 7000); for (let i = 0; i < n; i++) this.visit({ a: 'home', i, n, d: s.slice(i * 7000, (i + 1) * 7000) }); }
  bye() { clearInterval(this.timer); this.send({ t: 'leave' }); try { this.ws.close(); } catch { /* closed */ } }
}
const HOUSE = { v: 1, rev: 3, h: '', c: '', wild: '', houses: [], items: Array.from({ length: 200 }, (_, i) => [20, 40 + (i % 20) * 8, 60 + Math.floor(i / 20) * 12, 0, 0, 0]), known: {}, free: 1, met: 1 };
const bots = [];
try {
  for (let i = 0; i < 8; i++) { const b = new Bot('Guest ' + 'ABCDEFGH'[i], i + 1); bots.push(b); await b.enter(); } const [A, B, C, D, ...rest] = bots;
  check('eight players in one world', bots.every((b) => b.room === A.room));
  B.visit({ a: 'yes', p: A.me }); check('nobody comes in uninvited', await until(() => B.v('no')) && !B.v('home'));
  A.house({ ...HOUSE, evil: '<script>', items: [...HOUSE.items, ['x', 1, 1, 1, 1, 1], [20, 1e9, 1, 0, 0, 0]] }); const open = await until(() => A.v('open')); check('the owner gets a short code', open && open.c.length === NET.CODE_LEN);
  A.visit({ a: 'ask', p: B.me }); check('an invitation arrives', await until(() => B.v('ask', (m) => m.p === A.me && m.n === A.name))); A.home = B.home = true; B.visit({ a: 'yes', p: A.me });
  const got = await until(() => B.v('home')); check('the guest gets the house, checked', got && got.s.items.length === 200 && !('evil' in got.s) && !JSON.stringify(got).includes('script'), got && got.s.items.length + ' things'); check('the owner hears who came', await until(() => A.v('yes', (m) => m.p === B.me)));
  const inLot = (r) => r && r.z > HOME_LOT.z0 - 1 && !(r.flags & PF.HOME) && !(r.flags & PF.AWAY); check('both see each other in the house', await until(() => inLot(B.rows.find((r) => r.slot === A.me)) && inLot(A.rows.find((r) => r.slot === B.me))));
  check('outside they still count as at home', await until(() => (C.rows.find((r) => r.slot === A.me) || {}).flags & PF.HOME));
  A.visit({ a: 'ask', name: 'guest c' }); check('by name', await until(() => C.v('ask'))); C.visit({ a: 'nope', p: A.me }); check('the owner hears a no', await until(() => A.v('nope', (m) => m.p === C.me)));
  C.home = true; C.visit({ a: 'code', c: open.c }); check('by code, without asking', await until(() => C.v('home'))); D.visit({ a: 'code', c: 'BBBBBBBB' }); check('a wrong code opens nothing', await until(() => D.v('no')) && !D.v('home'));
  A.visit({ a: 'ask', near: 1 }); check('everybody nearby', await until(() => [D, ...rest].every((b) => b.v('ask')))); for (const b of [D, ...rest]) { b.home = true; b.visit({ a: 'yes', p: A.me }); }
  check('seven guests at once', await until(() => A.v('who', (m) => m.l.length === 7)) && await until(() => bots.every((b) => b.rows.length === 7)), bots.map((b) => b.rows.length).join(','));
  hub.slowest = 0; const cpu = process.cpuUsage(), n0 = bots.map((b) => b.snaps); await wait(5000); const used = process.cpuUsage(cpu), rate = Math.min(...bots.map((b, i) => (b.snaps - n0[i]) / 5)); check('a full house runs smoothly', rate > 8, rate.toFixed(1) + ' pictures a second, slowest tick ' + hub.slowest.toFixed(1) + ' ms, ' + ((used.user + used.system) / 50000).toFixed(1) + ' % of one core with the eight players');
  A.house({ ...HOUSE, items: HOUSE.items.slice(0, 5) }); check('changes of the owner reach the guests', await until(() => B.v('home', (m) => m.s.items.length === 5)));
  C.visit({ a: 'out' }); C.home = false; check('a guest may leave', await until(() => A.v('who', (m) => m.l.length === 6))); A.visit({ a: 'bye', p: D.me }); check('the owner may say goodbye', await until(() => D.v('end')));
  D.send({ t: 'hush', p: A.me, on: 1 }); await wait(100); const asks = D.log.filter((m) => m.a === 'ask').length; await wait(1200); A.visit({ a: 'ask', p: D.me }); await wait(400); check('muted players cannot invite', D.log.filter((m) => m.a === 'ask').length === asks);
  const E = new Bot('Outside', 40); await E.enter(); check('a ninth player lands in another world', E.room !== A.room); E.visit({ a: 'code', c: open.c }); check('a full world says so', await until(() => E.v('no', (m) => /full/.test(m.m)))); rest[3].bye(); await until(() => A.has('out'));
  E.visit({ a: 'code', c: open.c }); const go = await until(() => E.v('go')); check('a code from another world shows the way', go && go.room === A.room); E.bye();
  const home = [...hub.rooms.get(A.room).homes.values()][0]; await wait(1200); A.visit({ a: 'ask', p: C.me }); await until(() => [...home.asked.keys()].some((q) => q.slot === C.me)); const asked = home.asked.size; C.bye(); await until(() => A.has('out', (m) => m.p === C.me));
  check('an invitation is not kept for somebody who left', asked > 0 && ![...home.asked.keys()].some((q) => q.gone), home.asked.size + ' kept');
  A.bye(); check('when the owner leaves, everybody goes home', await until(() => B.v('end') && rest[0].v('end'))); check('no faults', hub.faults === 0, hub.faults);
} catch (err) { failed++; console.error(err); }
for (const b of bots) b.bye(); console.log('\n' + passed + ' passed, ' + failed + ' failed'); server.close(); (coop.close ? coop : hub).close(); setTimeout(() => process.exit(failed ? 1 : 0), 200);
