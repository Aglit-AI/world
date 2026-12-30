// World server: kevinsnet.mjs. The slime factory through a real server and real connections. The rules alone: kevinscheck.mjs.
//   node server/kevinsnet.mjs [port]
import http from 'node:http';
import { HEROES } from '../src/worlds/dwamptopia/content/data.js';
import { PROTOCOL, NET, PF, PLAYER_STATES, encodeState } from '../src/net/protocol.js';
import { LEVER, MAKE, ARC, ROAM, HELD } from '../src/worlds/dwamptopia/settlements/kevins/rules.js';
import { attach } from './index.mjs';

let failed = 0, passed = 0;
const ok = (name, c, more = '') => { c ? passed++ : failed++; console.log((c ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); };
console.log('Through real connections');
const PORT = Number(process.argv[2] || 8797), ORIGIN = 'http://127.0.0.1:' + PORT, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 4000) => { for (const end = performance.now() + ms; performance.now() < end; await wait(20)) { const v = fn(); if (v) return v; } return null; };
const server = http.createServer((_q, res) => { res.writeHead(404); res.end(); }); await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
const coop = attach(server, { origin: ORIGIN }), hero = { id: 'sorrel', lv: 1, w: [HEROES.sorrel.startWeapon, 1], c: null, s: null, sk: 1, ul: 1 };
class Bot {
  constructor(name) { Object.assign(this, { name, log: [], seq: 0, at: { x: LEVER.x - 1, y: 10.1, z: LEVER.z, yaw: 0, state: PLAYER_STATES.indexOf('ground'), flags: PF.GROUNDED } }); }
  async enter(m) {
    this.ws = new WebSocket('ws://127.0.0.1:' + PORT + NET.PATH, { headers: { Origin: ORIGIN } }); this.ws.binaryType = 'arraybuffer'; this.ws.onmessage = (e) => { if (typeof e.data === 'string') this.log.push(JSON.parse(e.data)); }; await new Promise((r) => { this.ws.onopen = r; });
    this.send({ v: PROTOCOL, name: this.name, prof: [hero], open: [], hero: 'sorrel', x: this.at.x, z: this.at.z, ...m }); const w = await until(() => this.log.find((q) => q.t === 'welcome')); this.me = w.you;
    this.timer = setInterval(() => { if (this.ws.readyState === 1) this.ws.send(encodeState({ seq: ++this.seq, speed: 0, hero: 0, hp: 1, enemies: [], ...this.at })); }, 66); return w;
  }
  send(m) { this.ws.send(JSON.stringify(m)); }
  kv(f) { return this.log.findLast((m) => m.t === 'kv' && f(m)); }
  bye() { clearInterval(this.timer); this.ws.close(); }
}
try {
  const a = new Bot('Ada'), b = new Bot('Bo'), w = await a.enter({ t: 'make' }); await b.enter({ t: 'join', room: w.room }); await wait(300);
  a.send({ t: 'kv', a: 'lever' }); const m = await until(() => a.kv((q) => q.a === 'new' && q.p === a.me)), n = await until(() => b.kv((q) => q.a === 'new' && q.p === a.me)); ok('two players get the very same Kevin', m && n && JSON.stringify(m.r) === JSON.stringify(n.r));
  const c = new Bot('Cy'); await c.enter({ t: 'join', room: w.room }); const all = await until(() => c.kv((q) => q.a === 'all')); ok('a newcomer gets it too, with the work in progress', all && all.l.some((r) => r[0] === m.r[0]) && all.j.length >= 1);
  await wait(MAKE + ARC + 900); a.at.x = m.r[3]; a.at.z = m.r[4]; await wait(1200); a.send({ t: 'kv', a: 'take', i: m.r[0] }); const h = await until(() => b.kv((q) => q.a === 'is' && q.l[0][0] === m.r[0] && q.l[0][2] === HELD)); ok('friends see who holds it', h && h.l[0][6] === a.me);
  a.send({ t: 'kv', a: 'down', x: a.at.x, z: a.at.z }); await wait(300); const i = m.r[0], blow = (n, more = {}) => a.send({ t: 'kv', a: 'hit', i, k: 0, h: 0, el: 0, n, f: 0, ...more }), hurt = () => b.log.filter((q) => q.t === 'kv' && q.a === 'hit' && q.i === i);
  blow(20); await wait(300); ok('a blow without a swing does nothing', hurt().length === 0); a.send({ t: 'act', k: 'normal', i: 0, h: 0, y: 0 }); await wait(60); blow(20); ok('a swing hurts it, and the other player sees the same health', !!(await until(() => hurt().length === 1)), JSON.stringify(hurt()[0] || ''));
  blow(1e8); blow(20, { i: 'x' }); a.at.x += 14; await wait(1500); blow(20); await wait(300); ok('neither an impossible blow, nor nonsense, nor one from far away counts', hurt().length === 1, hurt().length); a.at.x -= 14; await wait(1500); a.send({ t: 'kv', a: 'take', i }); await wait(300); ok('nobody hurts one that is held', (blow(20), await wait(300), hurt().length === 1));
  a.bye(); ok('and that it is free when they go', !!(await until(() => b.kv((q) => q.a === 'is' && q.l[0][0] === m.r[0] && q.l[0][2] === ROAM), 6000))); ok('no fault in the server', coop.hub.faults === 0, coop.hub.faults); b.bye(); c.bye();
} catch (err) { ok('ran to the end', false, err.stack); }
coop.close(); server.closeAllConnections(); server.close();
console.log('\n' + passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
