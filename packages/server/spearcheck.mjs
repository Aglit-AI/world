// World server — spearcheck.mjs:  node server/spearcheck.mjs [port]
// A spear against a real server (SPEARS.md): what the others are told of a throw and a call back, how far each reaches and how hard it
// may hit. Two scripted players and a practice foe. A few seconds.
import http from 'node:http';
import { attach } from './index.mjs';
import { HEROES, HERO_IDS, WEAPONS, ITEMS } from '#game/worlds/dwamptopia/content/data.js';
import { kitOf, isRanged } from '#game/worlds/dwamptopia/equipment/arms.js';
import { SPEAR, SPEARS, SPEAR_COST, ALT, FLIGHT, LOOKS } from '#game/worlds/dwamptopia/equipment/spears/rules.js';
import { PROTOCOL, NET, HIT_KINDS } from '#game/net/protocol.js';
import { hitCap, readProfile } from './rules.mjs';

const PORT = Number(process.argv[2] || 8787), ORIGIN = 'http://127.0.0.1:' + PORT;
let failed = 0, passed = 0;
const check = (name, ok, more = '') => { ok ? passed++ : failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); return !!ok; };
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 3000) { const end = performance.now() + ms; for (;;) { const v = fn(); if (v) return v; if (performance.now() > end) return null; await wait(15); } }
const entry = (id, weapon) => ({ id, lv: 1, w: weapon, c: null, s: null, sk: 1, ul: 1 });

const server = http.createServer((_q, res) => { res.writeHead(404); res.end(); });
await new Promise((ok) => server.listen(PORT, '127.0.0.1', ok));
const coop = attach(server, { origin: ORIGIN, maxLinks: 8, maxPerIp: 4, roomsPerIp: 3, maxRooms: 4, ipOf: (q) => String(q.headers['x-forwarded-for'] || '').split(',').pop().trim() }), hub = coop.hub;
class Bot {
  constructor(name, ip) { Object.assign(this, { name, ip, log: [], closed: false }); }
  async enter(prof) {
    this.ws = new WebSocket('ws://127.0.0.1:' + PORT + NET.PATH, { headers: { Origin: ORIGIN, 'X-Forwarded-For': this.ip } });
    this.ws.onmessage = (e) => { if (typeof e.data === 'string') { const m = JSON.parse(e.data); this.log.push(m); if (m.t === 'welcome') Object.assign(this, { room: m.room, me: m.you }); } };
    this.ws.onclose = () => { this.closed = true; };
    await new Promise((ok) => { this.ws.onopen = ok; this.ws.onerror = ok; });
    this.send({ v: PROTOCOL, t: 'any', name: this.name, prof, open: [], hero: 'sorrel', x: -18, z: 312 });
    return until(() => this.got('welcome'));
  }
  send(m) { this.ws.send(JSON.stringify(m)); }
  got(t, f = () => true) { return this.log.findLast((m) => m.t === t && f(m)); }
}
try {
  const ids = Object.keys(SPEARS);
  check('at least three spears, each with a look and a price of things that exist', ids.length >= 3 && ids.every((id) => WEAPONS[id] === SPEARS[id] && LOOKS[id] && SPEAR_COST[id].every(([i, n]) => ITEMS[i] && n > 0)), ids.join());
  for (const id of HERO_IDS) {
    const sheet = readProfile([entry(id, ['reedpoint', 1])]).heroes[HERO_IDS.indexOf(id)], k = kitOf(id, 'spear');
    check(id + ' fights with a spear and keeps their own skill', sheet.type === 'spear' && sheet.kit.chain === SPEAR.normal.length && k.skill === HEROES[id].skill && !isRanged('spear') && k.charged.alts[ALT.throw.i].anim === 'throw');
  }
  const own = [entry('sorrel', ['reedpoint', 1])], a = new Bot('Ana', '203.0.113.1'), b = new Bot('Ben', '203.0.113.2');
  await a.enter(own); await b.enter(own);
  const room = hub.rooms.get(a.room), pa = room.players[a.me];
  if (!check('both are in one world', a.room && a.room === b.room)) throw new Error('apart');
  const H = 0, N = HIT_KINDS.indexOf('normal'), C = HIT_KINDS.indexOf('charged');
  a.send({ t: 'call', d: 'gloomkin_scrapper', x: pa.x + 4, z: pa.z });
  const e = await until(() => [...room.byId.values()].find((q) => q.group.owner === pa));
  if (!check('a practice foe', e, e ? '' : JSON.stringify(a.got('no') || ''))) throw new Error('no foe');
  await until(() => pa.known.has(e.group.id)); e.hp = e.maxHp = 1e6; e.group.sim = null; let far = 4;
  const act = (k = 'normal', i = 0, at) => a.send({ t: 'act', k, i, h: H, y: 0, ...(at ? { a: at } : {}) });
  const hit = async (kind, n) => { const h0 = e.hp; e.x = pa.x + far; e.z = pa.z; e.group.reach = 0; a.send({ t: 'hit', l: [[e.id, kind, H, 0, Math.round(n), 0, -1, 10, -1]] }); await wait(90); return h0 - e.hp; };
  const cap = (kind) => hitCap(pa.prof.heroes[H], kind, 0, false, e);
  act(); await wait(40); check('a thrust lands at 4 m', (await hit(N, 5)) > 0);
  const n = await hit(N, cap(N) * 3); check('and no harder than a thrust can', n > 0 && n <= Math.ceil(cap(N)), n + ' of ' + Math.round(cap(N) * 3));
  far = 16; act(); await wait(40); check('a thrust does not land at 16 m', (await hit(N, 5)) === 0);
  await wait(900); act('charged', ALT.throw.i, [pa.x + far, 11, pa.z]); await wait(60);
  const t = await until(() => b.got('act', (m) => m.p === a.me && m.k === 'charged' && m.i === ALT.throw.i)); check('the other player is told of the throw and where to', t && Math.abs(t.a[0] - pa.x - far) < 0.1);
  const m = await hit(C, cap(C) * 3); check('a throw lands at 16 m, within its limit', m > 0 && m <= Math.ceil(cap(C)), m + '');
  await wait(900); act('charged', ALT.pull.i, [pa.x + far, 11, pa.z]); const u = await until(() => b.got('act', (q) => q.p === a.me && q.i === ALT.pull.i)); check('and of the call back, from where it stuck', u && Math.abs(u.a[0] - pa.x - far) < 0.1);
  check('on its way back it hits too', (await hit(C, cap(C) * FLIGHT.MULT * 0.5)) > 0);
  far = 60; await wait(900); act('charged', ALT.throw.i); await wait(40); check('nothing lands at 60 m', (await hit(C, 5)) === 0);
  check('nobody was sent away', !a.closed && !b.closed);
} catch (err) { failed++; console.log('  FAIL  ' + (err.stack || err)); }
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
