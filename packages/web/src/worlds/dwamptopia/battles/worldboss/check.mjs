// node src/worlds/dwamptopia/battles/worldboss/check.mjs [port] - great foes together (worldboss/referee.js) against a real server with scripted players.
// Prints one line per check and exits 1 if anything failed.
import http from 'node:http';
import { attach } from '../../../../../../server/index.mjs';
import { HEROES } from '../../content/data.js';
import { PROTOCOL, NET, PF, PLAYER_STATES, encodeState } from '../../../../net/protocol.js';
import { RULE, foeHp } from './referee.js';
import { FOES } from './foes.js';

const PORT = Number(process.argv[2] || 8786), ORIGIN = 'http://127.0.0.1:' + PORT, T0 = performance.now();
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
const foe = () => room().foes && room().foes.get('wyndlass');
const say = (b, k, o = {}) => b.send({ t: 'wb', k, f: 'wyndlass', ...o });
const got = (b, k, f = () => true) => b.lastOf('wb', (m) => m.k === k && f(m));
const A = new Bot('Ana', '203.0.113.1'), B = new Bot('Bo', '203.0.113.2'), D = new Bot('Di', '203.0.113.4');
const H = FOES.wyndlass.home, all3 = [A, B, D];
try {
  for (const b of all3) await b.enter();
  A.put(H.x + 6, H.z); B.put(H.x - 6, H.z); D.put(-18, 312);
  part('Who is there');
  for (const b of all3) say(b, 'see');
  await until(() => got(A, 'on') && got(B, 'on'));
  check('the first one there leads, for everybody', got(A, 'on').p === A.me && got(B, 'on').p === A.me);
  check('somebody far away hears nothing', !got(D, 'on'));
  check('it starts whole', got(A, 'on').hp === foeHp('wyndlass'), got(A, 'on').hp);
  part('Its moves');
  say(A, 'act', { a: [H.x, H.z, 0, 2, 1, 1] });
  await until(() => got(B, 'act'));
  check('the lead\'s moves reach the other', !!got(B, 'act') && !got(A, 'act'));
  say(B, 'act', { a: [H.x, H.z, 9, 9, 9, 9] }); await wait(200);
  check('nobody else can move it', foe().act[2] === 0 && !got(A, 'act'));
  say(B, 'poke', { c: 1, v: 1 }); await until(() => got(A, 'poke'));
  check('a parry reaches the lead', got(A, 'poke') && got(A, 'poke').by === B.me);
  part('Its health');
  say(A, 'hit', { d: 200 }); await until(() => got(B, 'hp'));
  check('a blow is seen by both', got(B, 'hp').d === 200 && got(B, 'hp').by === A.me);
  say(B, 'hit', { d: 9999999 }); await until(() => got(A, 'hp', (m) => m.by === B.me));
  check('a made-up blow is cut down', got(A, 'hp', (m) => m.by === B.me).d <= Math.ceil(foeHp('wyndlass') * RULE.BLOW), got(A, 'hp').d);
  check('two helpers make it tougher', got(A, 'hp').max === foeHp('wyndlass', 2), got(A, 'hp').max);
  const before = foe().hp; for (let i = 0; i < 20; i++) say(B, 'hit', { d: 9999999 });
  await wait(300);
  check('a storm of blows takes no more than a burst', before - foe().hp <= foeHp('wyndlass') * (RULE.STORE + RULE.RATE), before - foe().hp);
  part('The lead leaves');
  A.put(-18, 312); A.bye();
  await until(() => got(B, 'on', (m) => m.p === B.me), 4000);
  check('the other one leads on, from the same health', got(B, 'on').p === B.me && got(B, 'on').hp < got(B, 'on').max);
  check('and knows where it stood', Array.isArray(got(B, 'on').a));
  part('Its fall');
  D.put(H.x + 3, H.z + 3); say(D, 'see'); await until(() => got(D, 'on'));
  foe().hp = 50; await wait(1500); say(B, 'hit', { d: 400 });
  await until(() => got(B, 'fall') && got(D, 'fell'));
  check('who helped is paid, who only watched is told', !!got(B, 'fall') && got(B, 'fall').r > 0 && !!got(D, 'fell') && !got(D, 'fall'));
  B.log = []; say(B, 'see'); await until(() => got(B, 'on'));
  check('it is gone for a while', got(B, 'on').gone === 1);
  const hp = foe().hp; say(B, 'hit', { d: 100 }); await wait(200);
  check('and cannot be hurt meanwhile', foe().hp === hp);
  part('The temple over the sea');
  const T = FOES.umbral_warden.home, q = D.p, was = hub.troubles.get('moved too far') || 0; Object.assign(q, { x: T.x, y: 20, z: T.z - 7 }); let far = 0;
  for (let i = 1; i <= 40; i++) { D.ws.send(encodeState({ seq: i, x: T.x + (i % 20) * 0.25, y: 20, z: T.z - 7, yaw: 0, speed: 5, state: PLAYER_STATES.indexOf('ground'), hero: 0, hp: 1, flags: PF.GROUNDED, enemies: [] })); await wait(66); far = Math.max(far, q.x - T.x); }
  check('its floor carries whoever walks there', far > 4 && (hub.troubles.get('moved too far') || 0) === was, far.toFixed(1) + ' m, ' + ((hub.troubles.get('moved too far') || 0) - was) + ' refused');
  check('nobody honest was sent away', [B, D].every((b) => b.ws.readyState === 1));
} catch (err) { check('no crash', false, err && err.stack); }
for (const b of [...all]) b.bye();
await wait(200);
console.log('\n' + passed + ' passed, ' + failed + ' failed, ' + ((performance.now() - T0) / 1000).toFixed(1) + ' s');
process.exit(failed ? 1 : 0);
