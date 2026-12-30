// node server/lowlandcheck.mjs [port] - the marsh and badlands monsters against a real server with scripted players:
// every blow is passed on, only what a monster really does counts, weak-spot damage fits the limit, and helpers share the reward.
// Prints one line per check and exits 1 if anything failed. About ten seconds.
import http from 'node:http';
import { attach } from './index.mjs';
import { hitCap, enemySpeed, summonOf } from './rules.mjs';
import { ENEMIES, ITEMS, HEROES, HERO_IDS } from '#game/worlds/dwamptopia/content/data.js';
import { PROTOCOL, NET, HIT_KINDS } from '#game/net/protocol.js';
import { ANSWER } from '#game/worlds/dwamptopia/battles/timing/rules.js';
import { LOWLAND_FOES, LOWLAND_CAMPS } from '#game/worlds/dwamptopia/creatures/monsters/lowlands/data.js';

const PORT = Number(process.argv[2] || 8788), ORIGIN = 'http://127.0.0.1:' + PORT, T0 = performance.now();
let failed = 0, passed = 0;
const check = (name, ok, more = '') => { ok ? passed++ : failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); return !!ok; };
const part = (name) => console.log('\n' + name + '  (' + ((performance.now() - T0) / 1000).toFixed(1) + ' s)');
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 3000) { const end = performance.now() + ms; for (;;) { const v = fn(); if (v) return v; if (performance.now() > end) return null; await wait(15); } }

part('The numbers');
const foes = Object.values(LOWLAND_FOES);
check(foes.length + ' monsters, all in the game\'s own table', foes.every((d) => ENEMIES[d.id] === d));
check('each has two attacks or more', foes.every((d) => d.attacks.filter((a) => a.dmg > 0).length >= 2));
check('every blow has an answer: parry, dodge or jump', foes.every((d) => d.attacks.every((a) => !(a.dmg > 0) || ANSWER[a.kind])), [...new Set(foes.flatMap((d) => d.attacks.map((a) => a.kind)))].join(' '));
const quick = foes.flatMap((d) => d.attacks.filter((a) => a.dmg > 0 && a.windup < 0.6).map((a) => d.id + '.' + a.id));
check('every blow warns for at least 0.6 s', !quick.length, quick.join(' '));
const fast = foes.flatMap((d) => d.attacks.filter((a) => a.kind === 'lunge' && a.dist / a.active > enemySpeed(d)).map((a) => d.id + '.' + a.id));
check('no rush is faster than the server allows', !fast.length, fast.join(' '));
check('each has a weight, a weakness and drops that exist', foes.every((d) => d.weight > 0 && d.weak && d.weakMul === d.weak.mul && d.drops.every((x) => ITEMS[x.id])));
const sure = (d) => d.drops.filter((x) => x.chance === 1 && ITEMS[x.id].rarity < 4), least = (d) => sure(d).reduce((n, x) => n + x.min, 0);
check('every kill leaves two kinds or more, 3 pieces at least, 6 from a strong one', foes.every((d) => new Set(sure(d).map((x) => x.id)).size >= 2 && least(d) >= (d.elite ? 6 : 3)));
check('what they summon exists', foes.every((d) => d.attacks.every((a, i) => a.kind !== 'summon' || summonOf(d, i).adds.every((x) => ENEMIES[x.def]))));

const server = http.createServer((_q, res) => { res.writeHead(404); res.end(); });
await new Promise((ok) => server.listen(PORT, '127.0.0.1', ok));
const hub = attach(server, { origin: ORIGIN, maxLinks: 16, maxPerIp: 4, roomsPerIp: 3, maxRooms: 8, ipOf: (q) => String(q.headers['x-forwarded-for'] || '').split(',').pop().trim() }).hub;
const hero = (id) => ({ id, lv: 20, w: [HEROES[id].startWeapon, 1], c: null, s: null, sk: 1, ul: 1 });
const all = new Set();
class Bot {
  constructor(name, ip) { Object.assign(this, { name, ip, log: [], met: new Set() }); all.add(this); }
  dial() {
    this.ws = new WebSocket('ws://127.0.0.1:' + PORT + NET.PATH, { headers: { Origin: ORIGIN, 'X-Forwarded-For': this.ip } });
    this.ws.onmessage = (e) => { if (typeof e.data === 'string') { const m = JSON.parse(e.data); this.log.push(m); if (m.t === 'mob') this.met.add(m.g); if (m.t === 'gone') this.met.delete(m.g); if (m.t === 'welcome') Object.assign(this, { room: m.room, me: m.you }); if (m.r) this.send({ t: 'ping', r: m.r }); } };
    return new Promise((ok) => { this.ws.onopen = () => ok(true); this.ws.onerror = () => ok(false); });
  }
  send(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  got(t, f = () => true) { return this.log.find((m) => m.t === t && f(m)); }
  async enter() { await this.dial(); this.send({ v: PROTOCOL, t: 'any', name: this.name, prof: [hero('sorrel')], open: [], hero: 'sorrel', x: -18, z: 312 }); return until(() => this.got('welcome')); }
  get p() { return hub.rooms.get(this.room).players[this.me]; }
  put(x, z) { const p = this.p; p.x = x; p.z = z; p.stateAt = hub.now(); }
  bye() { this.send({ t: 'leave' }); try { this.ws.close(); } catch {} all.delete(this); }
}
const A = new Bot('Ana', '203.0.113.1'), B = new Bot('Bo', '203.0.113.2'), D = new Bot('Di', '203.0.113.4'), H = HERO_IDS.indexOf('sorrel');
const room = () => hub.rooms.get(A.room);
try {
  for (const b of [A, B, D]) await b.enter();
  for (const camp of LOWLAND_CAMPS) {
    part(camp.id);
    for (const b of [A, B, D]) b.log = [];
    A.put(camp.x + 2, camp.z); B.put(camp.x - 3, camp.z); D.put(-18, 312);
    room().scan(hub.now());
    const g = room().groups.get(camp.id), count = camp.spawns.reduce((n, s) => n + s.count, 0);
    if (!check('the whole camp stands there', g && g.members.length === count, g && g.members.length)) continue;
    const knows = (b) => b.p.known.has(camp.id) && b.met.has(camp.id);                  // a neighbouring camp may have been shown already
    await until(() => knows(A) && knows(B));
    check('both see it, the one far off does not', knows(A) && knows(B) && !D.p.known.has(camp.id));
    const lead = g.sim === A.p ? A : B, mate = lead === A ? B : A;
    for (const id of new Set(camp.spawns.map((s) => s.def))) {
      const e = g.members.find((x) => x.def.id === id), def = e.def, lost = [];
      for (let i = 0; i < def.attacks.length; i++) {
        lead.send({ t: 'foe', e: e.id, i, y: 0, x: camp.x, z: camp.z, s: i });
        if (!await until(() => mate.got('foe', (m) => m.e === e.id && m.i === i), 1500)) lost.push(def.attacks[i].id);
        await wait(420);
        const a = def.attacks[i];
        if (a.kind === 'summon') {
          const n = g.members.length, sum = summonOf(def, i);
          lead.send({ t: 'adds', e: e.id, i, l: Array.from({ length: 8 }, () => [0, e.x + 2, e.z]) }); await wait(200);
          const came = g.members.length - n;
          check(id + ' calls helpers, never more than its number', came > 0 && came <= Math.min(sum.max, sum.count), came + ' of 8 asked');
          lead.send({ t: 'adds', e: e.id, i, l: [[0, e.x + 2, e.z]] }); await wait(120);
          check('and not twice for one call', g.members.length === n + came);
        }
        if (a.kind === 'shieldUp') {
          e.shield = 0; lead.send({ t: 'ward', e: e.id, i }); await until(() => e.shield > 0, 1000);
          check(id + ' puts its shield up again, by its own share', e.shield === Math.round(e.maxHp * a.hpFrac), e.shield);
          e.shield = 0;
        }
      }
      check('every attack of ' + id + ' reaches the other player', !lost.length, lost.join(' ') || def.attacks.length + ' attacks');
      mate.send({ t: 'foe', e: e.id, i: 0, y: 0, x: camp.x, z: camp.z, s: 99 }); await wait(120);
      check('nobody but the lead can make it strike', !lead.got('foe', (m) => m.s === 99));
      // a weak-spot blow of full strength counts whole, a made-up one is cut to it
      const kind = HIT_KINDS.indexOf('normal'), cap = hitCap(A.p.prof.heroes[H], kind, 0, false, e), plain = hitCap(A.p.prof.heroes[H], kind, 0, false, { ...e, def: { ...def, weakMul: 1 } });
      check('the limit has room for its weak spot', cap >= Math.floor(plain * def.weakMul * 0.99) - 2, plain + ' to ' + cap);
      const hp = e.hp;
      A.send({ t: 'act', k: 'normal', i: 0, h: H, y: 0 }); A.send({ t: 'hit', l: [[e.id, kind, H, 0, Math.floor(cap * 2.5), 0, -1, 0, -1]] });
      await until(() => e.hp < hp, 1500);
      check('a made-up blow is cut to the limit', hp - e.hp > 0 && hp - e.hp <= Math.max(cap * 2, 1), hp - e.hp);
      B.send({ t: 'act', k: 'normal', i: 0, h: H, y: 0 }); B.send({ t: 'hit', l: [[e.id, kind, H, 0, 5, 0, -1, 0, -1]] }); await wait(150);
      e.hp = 1; A.send({ t: 'hit', l: [[e.id, kind, H, 0, 5, 0, -1, 0, -1]] });
      const k = await until(() => A.got('kill', (m) => m.e === e.id) && B.got('kill', (m) => m.e === e.id), 1500);
      check(id + ' falls, and both who fought it are paid', !!k && k.r > 0 && k.who.length === 2 && !D.got('kill', (m) => m.e === e.id));
    }
    for (const b of [A, B, D]) b.p.stateAt = hub.now();
  }
  check('nobody honest was sent away', [A, B, D].every((b) => b.ws.readyState === 1));
} catch (err) { check('no crash', false, err && err.stack); }
for (const b of [...all]) b.bye();
await wait(200);
console.log('\n' + passed + ' passed, ' + failed + ' failed, ' + ((performance.now() - T0) / 1000).toFixed(1) + ' s');
process.exit(failed ? 1 : 0);
