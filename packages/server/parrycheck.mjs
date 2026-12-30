// World server — parrycheck.mjs:  node server/parrycheck.mjs [port]
// Parries in a shared world, against a real server: two scripted players and a monster one of them moves. A few seconds.
import http from 'node:http';
import { attach } from './index.mjs';
import { HEROES, HERO_IDS } from '#game/worlds/dwamptopia/content/data.js';
import { PROTOCOL, NET, HIT_KINDS, PF, encodeState } from '#game/net/protocol.js';
import { hitCap } from './rules.mjs';
import { counterSwing } from '#game/worlds/dwamptopia/battles/timing/rules.js';

const PORT = Number(process.argv[2] || 8786), ORIGIN = 'http://127.0.0.1:' + PORT;
let failed = 0, passed = 0;
const check = (name, ok, more = '') => { ok ? passed++ : failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); return !!ok; };
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 3000) { const end = performance.now() + ms; for (;;) { const v = fn(); if (v) return v; if (performance.now() > end) return null; await wait(15); } }
const server = http.createServer((_q, res) => { res.writeHead(404); res.end(); });
await new Promise((ok) => server.listen(PORT, '127.0.0.1', ok));
const coop = attach(server, { origin: ORIGIN, maxLinks: 8, maxPerIp: 4, roomsPerIp: 3, maxRooms: 4, ipOf: (q) => String(q.headers['x-forwarded-for'] || '').split(',').pop().trim() }), hub = coop.hub;
class Bot {
  constructor(name, ip) { Object.assign(this, { name, ip, log: [] }); }
  async enter() {
    this.ws = new WebSocket('ws://127.0.0.1:' + PORT + NET.PATH, { headers: { Origin: ORIGIN, 'X-Forwarded-For': this.ip } });
    this.ws.onmessage = (e) => { if (typeof e.data === 'string') { const m = JSON.parse(e.data); this.log.push(m); if (m.t === 'welcome') Object.assign(this, { room: m.room, me: m.you }); } };
    await new Promise((ok) => { this.ws.onopen = ok; this.ws.onerror = ok; });
    this.send({ v: PROTOCOL, t: 'any', name: this.name, prof: [{ id: 'sorrel', lv: 1, w: [HEROES.sorrel.startWeapon, 1], c: null, s: null, sk: 1, ul: 1 }], open: [], hero: 'sorrel', x: -18, z: 312 });
    return until(() => this.got('welcome'));
  }
  send(m) { this.ws.send(JSON.stringify(m)); }
  got(t, f = () => true) { return this.log.find((m) => m.t === t && f(m)); }
}
try {
  const a = new Bot('Ana', '203.0.113.1'), b = new Bot('Ben', '203.0.113.2');
  await a.enter(); await b.enter();
  check('both are in one world', a.room && a.room === b.room);
  const room = hub.rooms.get(a.room), pa = room.players[a.me], pb = room.players[b.me];
  // where they stand, several times a second, as a real game says it: only then does the server let one of them move the foe
  let seq = 0; const at = { x: pa.x, y: pa.y, z: pa.z };
  setInterval(() => { seq++; for (const w of [a, b]) w.ws.send(encodeState({ seq, ...at, yaw: 0, speed: 0, state: 0, hero: 0, flags: PF.GROUNDED, hp: 1, enemies: [] })); }, 100);
  a.send({ t: 'call', d: 'gloomkin_scrapper', x: pa.x + 3, z: pa.z });
  const e = await until(() => [...room.byId.values()].find((q) => q.group.owner === pa));
  if (!check('a practice foe stands there', e, e ? '' : JSON.stringify(a.got('no') || ''))) throw new Error('no foe');
  await until(() => pa.known.has(e.group.id) && pb.known.has(e.group.id) && e.group.sim);
  e.hp = e.maxHp = 1e6;
  const mover = e.group.sim === pa ? a : b, other = mover === a ? b : a, hit = e.def.attacks.findIndex((q) => ['melee', 'lunge', 'slam', 'shoot'].includes(q.kind));
  const attack = async () => { mover.send({ t: 'foe', e: e.id, i: hit, y: 0, x: e.x, z: e.z, s: 1 }); await wait(80); };
  const parry = async (who, q = 1, more = {}) => { a.log = a.log.filter((m) => m.t !== 'parry'); who.send({ t: 'parry', e: e.id, c: 0, q, w: 0, ...more }); await wait(80); return a.got('parry'); };
  const H = HERO_IDS.indexOf('sorrel'), N = HIT_KINDS.indexOf('normal'), P = (w) => room.players[w.me], EL = 0;
  const strike = async (who, n) => { const h0 = e.hp; who.send({ t: 'act', k: 'normal', i: 0, h: H, y: 0 }); await wait(60); who.send({ t: 'hit', l: [[e.id, N, H, EL, Math.round(n), 0, -1, 10, -1]] }); await wait(90); return h0 - e.hp; };
  const cap = hitCap(P(other).prof.heroes[H], N, EL, false, e);

  check('a parry of a monster that did not attack counts for nothing', !(await parry(other)));
  const flat = await strike(other, cap * 2.5);
  check('without a parry a hit stops at the ordinary limit', flat > 0 && flat <= Math.ceil(cap), flat + ' of ' + Math.round(cap * 2.5));
  await attack();
  const heard = await parry(other);
  check('somebody else moves the monster, the parry still counts and everybody hears of it', heard && heard.p === other.me && heard.s > 0, heard ? JSON.stringify(heard) : JSON.stringify({ sinceBlow: Math.round(performance.now() - e.actT), act: e.act, mover: mover.me, moving: e.group.sim && e.group.sim.slot, alive: e.alive, away: Math.round(Math.hypot(P(other).x - e.x, P(other).z - e.z)), faults: hub.faults }));
  const first = await strike(other, cap * 2.5), second = await strike(other, cap * 2.5);
  check('the counter hits harder', first > cap * 1.5, first + ' over ' + Math.round(cap));
  check('once', second <= Math.ceil(cap), String(second));
  await attack(); await parry(other);
  const small = []; for (let i = 0; i < 3; i++) small.push(await strike(other, cap * 0.8));
  await wait(1500);
  const end = await strike(other, cap * 2.5), more = await strike(other, cap * 2.5);
  check('the hits of the answer before its last blow use nothing up', small.every((v) => v > 0 && v <= cap) && end > cap * 1.5, small.join(' ') + ', then ' + end);
  check('after the last blow the ordinary limit holds again', more <= Math.ceil(cap), String(more));
  await attack(); await parry(other); const t0 = P(other).link.score;
  check('a made-up huge counter is refused', (await strike(other, cap * 400)) === 0, String(t0 ?? ''));
  // a player who only parries and never swung: the counter still counts, because the game announces it as a swing
  const still = () => { P(other).used[H] = Object.create(null); }, blow = async (n) => { const h0 = e.hp; other.send({ t: 'hit', l: [[e.id, N, H, EL, Math.round(n), 0, -1, 10, -1]] }); await wait(90); return h0 - e.hp; };
  still(); await attack(); await parry(other);
  check('a hit nobody swung for is refused, parry or not', (await blow(cap * 1.5)) === 0);
  still(); await attack(); await parry(other); other.send(counterSwing(H, 0)); await wait(60);
  const fresh = await blow(cap * 1.5);
  check('a counter after nothing but parries counts', fresh > cap, fresh + ' over ' + Math.round(cap));
  await wait(1700); let n = 0;
  await attack(); for (let i = 0; i < 30; i++) other.send({ t: 'parry', e: e.id, c: 0, q: 1, w: 0 });
  a.log = a.log.filter((m) => m.t !== 'parry'); await wait(250); n = a.log.filter((m) => m.t === 'parry').length;
  check('one attack cannot be parried thirty times', n <= 8, n + ' of 30');
  for (const bad of [{ e: 'x' }, { e: 1e9 }, { w: -1 }, { w: '__proto__' }, { q: 7 }, { c: {} }]) other.send({ t: 'parry', e: e.id, c: 0, q: 1, w: 0, ...bad });
  await wait(150); check('made-up messages do no harm', hub.faults === 0);
} catch (err) { failed++; console.log('  FAIL  ' + (err.stack || err)); }
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
