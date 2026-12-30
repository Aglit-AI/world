// node server/heightscheck.mjs [port] — the heights' monsters in a shared world: a real server and scripted players. About 25 s.
import http from 'node:http';
import { attach } from './index.mjs';
import { HEROES } from '#game/worlds/dwamptopia/content/data.js';
import { PROTOCOL, NET } from '#game/net/protocol.js';
import { foeHp, limitsOf, RULE } from '#game/worlds/dwamptopia/battles/worldboss/referee.js';
import { FOES } from '#game/worlds/dwamptopia/battles/worldboss/foes.js';
import { HEIGHTS_FOES, KINDS, KIND_IDS, homeOf } from '#game/worlds/dwamptopia/creatures/monsters/heights/kinds.js';

const PORT = Number(process.argv[2] || 8787), ORIGIN = 'http://127.0.0.1:' + PORT; let bad = 0;
const check = (name, ok, more = '') => { if (!ok) bad++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more === '' ? '' : '  [' + more + ']')); }, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const until = async (fn, ms = 3000) => { const end = performance.now() + ms; for (;;) { const v = fn(); if (v) return v; if (performance.now() > end) return null; await wait(15); } };
const server = http.createServer((_q, res) => { res.writeHead(404); res.end(); }); await new Promise((ok) => server.listen(PORT, '127.0.0.1', ok));
const hub = attach(server, { origin: ORIGIN, maxLinks: 16, maxPerIp: 4, roomsPerIp: 3, maxRooms: 8, ipOf: (q) => String(q.headers['x-forwarded-for'] || '').split(',').pop().trim() }).hub;
class Bot {
  constructor(name, ip) { Object.assign(this, { name, ip, log: [] }); }
  async enter() {
    this.ws = new WebSocket('ws://127.0.0.1:' + PORT + NET.PATH, { headers: { Origin: ORIGIN, 'X-Forwarded-For': this.ip } });
    this.ws.onmessage = (e) => { if (typeof e.data !== 'string') return; const m = JSON.parse(e.data); this.log.push(m); if (m.t === 'welcome') Object.assign(this, { room: m.room, me: m.you }); if (m.r) this.send({ t: 'ping', r: m.r }); };
    await new Promise((ok) => { this.ws.onopen = ok; this.ws.onerror = ok; });
    this.send({ v: PROTOCOL, t: 'any', name: this.name, prof: [{ id: 'sorrel', lv: 1, w: [HEROES.sorrel.startWeapon, 1], c: null, s: null, sk: 1, ul: 1 }], open: [], hero: 'sorrel', x: -18, z: 312 }); return until(() => this.room);
  }
  send(m) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  say(f, k, o = {}) { this.send({ t: 'wb', k, f, ...o }); }
  got(f, k, w = () => true) { return this.log.filter((m) => m.t === 'wb' && m.f === f && m.k === k && w(m)).pop(); }
  put(x, z) { const p = hub.rooms.get(this.room).players[this.me]; p.x = x; p.z = z; }
}
const same = (l) => l.BLOW === RULE.BLOW && l.RATE === RULE.RATE && l.STORE === RULE.STORE;
const theirs = Object.keys(FOES).filter((id) => !Object.hasOwn(HEIGHTS_FOES, id));
check('the great foes keep the limits they had', theirs.length > 2 && theirs.every((id) => same(limitsOf(FOES[id]))) && RULE.BLOW === 0.06 && RULE.RATE === 0.02 && RULE.STORE === 0.14, theirs.length + ' foes');
check('limits that are missing, negative or absurd fall back to those', [undefined, null, 7, {}, { BLOW: -1, RATE: 0, STORE: NaN }, { BLOW: 9, RATE: Infinity, STORE: 1e9 }, { BLOW: '0.3', RATE: [0.1], STORE: true }, Object.create({ BLOW: 0.3 })].every((rule) => same(limitsOf({ rule }))) && same(limitsOf(Object.create({ rule: { BLOW: 0.3 } }))));
check('good limits are used as they are', KIND_IDS.every((id) => { const l = limitsOf(FOES['hi_' + id + '_0']), r = KINDS[id].rule; return l.BLOW === r.BLOW && l.RATE === r.RATE && l.STORE === r.STORE; }));
const A = new Bot('Ana', '203.0.113.1'), B = new Bot('Bo', '203.0.113.2');
try {
  await A.enter(); await B.enter();
  for (const id of KIND_IDS) {
    const k = KINDS[id], f = 'hi_' + id + '_0', h = homeOf(k, 0); A.log = []; B.log = []; A.put(h.x + 3, h.z); B.put(h.x - 3, h.z);
    A.say(f, 'see'); await until(() => A.got(f, 'on')); B.say(f, 'see'); await until(() => B.got(f, 'on'));
    check(id + ': whole, and one player leads for both', A.got(f, 'on') && B.got(f, 'on') && A.got(f, 'on').hp === foeHp(f) && B.got(f, 'on').p === A.me, foeHp(f));
    const marks = []; for (let i = 0; i < Math.max(0, ...Object.values(k.moves).map((m) => m.n || 0)); i++) marks.push(h.x + i, h.z + i);
    A.say(f, 'act', { a: [h.x, h.z, 0, 2, 1, 0, 0, 0, h.x, h.z, 0, ...marks] }); check(id + ': its blow reaches the other', !!await until(() => B.got(f, 'act')));
    B.say(f, 'hit', { d: 9999999, w: 1 }); await until(() => A.got(f, 'hp')); const one = A.got(f, 'hp'); check(id + ': a made-up blow is cut down', one && one.d <= Math.ceil(foeHp(f) * k.rule.BLOW), one && one.d + ' of ' + one.max);
    // two honest heroes, one good blow every 0.35 s each: small ones must not take for ever
    const t = performance.now(), d = Math.round(foeHp(f) * 0.09); let n = 0; if (!k.big) { while (!A.got(f, 'fall') && performance.now() - t < 20000) { (n++ % 2 ? A : B).say(f, 'hit', { d, w: 0 }); await wait(175); } }
    else { const F = hub.rooms.get(A.room).foes.get(f); A.say(f, 'hit', { d: 50 }); await until(() => A.got(f, 'hp', (m) => m.by === A.me)); F.hp = 5; B.say(f, 'hit', { d: 50 }); }
    check(id + ': falls once, and both are paid', !!await until(() => A.got(f, 'fall') && B.got(f, 'fall')) && A.got(f, 'fall').n === 2, k.big ? 'great' : ((performance.now() - t) / 1000).toFixed(1) + ' s');
  }
  // a great foe over the wire: one made-up blow still takes 6 % and no more. A limit sent along changes nothing
  { const f = 'wyndlass', h = FOES[f].home; A.log = []; A.put(h.x + 3, h.z); A.say(f, 'see'); await until(() => A.got(f, 'on')); A.say(f, 'hit', { d: 9999999, w: 1, rule: { BLOW: 0.5, RATE: 0.25, STORE: 1 } }); const one = await until(() => A.got(f, 'hp')); check('a great foe still loses 6 % to one blow at most, whatever is sent', one && one.d === Math.ceil(foeHp(f) * 0.06), one && one.d + ' of ' + one.max); }
  { const C = new Bot('Cy', '203.0.113.3'); await C.enter(); for (const f of ['__proto__', 'constructor', 'toString']) C.say(f, 'see'); await wait(400); check('names every object has are no foes', !C.log.some((m) => m.t === 'wb') && hub.rooms.get(A.room)); }
  check('nobody honest was sent away', A.ws.readyState === 1 && B.ws.readyState === 1);
} catch (err) { check('no crash', false, err && err.stack); }
console.log(bad ? bad + ' failed' : 'all well'); process.exit(bad ? 1 : 0);
