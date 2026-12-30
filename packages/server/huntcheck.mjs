// World server - huntcheck.mjs:  node server/huntcheck.mjs [port]
// Big-beast hunts with friends (server/hunts.mjs) against a real server: the server keeps the beast's health, four to a party,
// forged or too-fast blows do not land, the beast goes after whoever hurts it, everyone who helped is paid on their own.
// Scripted players come from made-up addresses through X-Forwarded-For. Prints one line per check and exits 1 if anything failed.
import http from 'node:http';
import { attach } from './index.mjs';
import { HEROES } from '#game/worlds/dwamptopia/content/data.js';
import { BEASTS } from '#game/worlds/dwamptopia/creatures/huntdata.js';
import { PROTOCOL, NET } from '#game/net/protocol.js';
import { HUNT, astray } from './hunts.mjs';
import { ASK_LIST, BIT, SHOWN, STATES, breaksOf } from '#game/worlds/dwamptopia/creatures/hunts/wire.js';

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
    this.ws.onmessage = (e) => { if (typeof e.data === 'string') { const m = JSON.parse(e.data); this.log.push(m); if (m.t === 'welcome') Object.assign(this, { room: m.room, me: m.you, seat: m.seat }); if (m.r) this.send({ t: 'ping', r: m.r }); } };
    return new Promise((ok) => { this.ws.onopen = () => ok(true); this.ws.onerror = () => ok(false); });
  }
  send(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  got(t, f = () => true) { return this.log.find((m) => m.t === t && f(m)); }
  lastOf(t, f = () => true) { for (let i = this.log.length - 1; i >= 0; i--) if (this.log[i].t === t && f(this.log[i])) return this.log[i]; return null; }
  async enter() { await this.dial(); this.send({ v: PROTOCOL, t: 'any', name: this.name, prof: [hero('sorrel')], open: [], hero: 'sorrel', x: -18, z: 312 }); return until(() => this.got('welcome')); }
  get p() { return hub.rooms.get(this.room).players[this.me]; }
  put(x, z) { const p = this.p; p.x = x; p.z = z; }
  async back() { const seat = this.seat; this.log = []; await this.dial(); this.send({ v: PROTOCOL, t: 'back', room: this.room, seat }); return until(() => this.got('welcome')); }
  bye() { this.send({ t: 'leave' }); try { this.ws.close(); } catch {} all.delete(this); }
}
const room = () => hub.rooms.get(A.room);
const hunt = (bot) => room().hunts && room().hunts.get(bot.me);

const A = new Bot('Ana', '203.0.113.1'), B = new Bot('Bo', '203.0.113.2'), Cb = new Bot('Cy', '203.0.113.3'), D = new Bot('Di', '203.0.113.4'), E = new Bot('Ed', '203.0.113.5');
try {
  for (const b of [A, B, Cb, D, E]) await b.enter();
  check('five players share one world', [B, Cb, D, E].every((b) => b.room === A.room));
  let max = BEASTS.thatchback.hp;
  const base = max, parts = BEASTS.thatchback.parts, whole = '0'.repeat(parts.length);
  /** What a leading page says: a whole picture of the beast. */
  const pic = (o = {}) => ({ t: 'hpos', x: -10, z: 312, w: 1, a: 0, s: STATES.indexOf('fight'), u: 1, d: 0, f: BIT.AWARE, q: [-18, 1, 312], g: 0, gs: -1, h: 0, c: 1, l: 900, r: 0, mv: 0, p: whole, ...o });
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
  await until(() => A.lastOf('hhp', (m) => m.max > base * 2));
  max = Math.round(base * (1 + HUNT.GROW * 3));
  check('every hunter who joins adds ' + HUNT.GROW * 100 + '% of its health', hunt(A).max === max && Math.round(hunt(A).hp) === max, base + ' to ' + hunt(A).max);
  check('a joiner learns the beast\'s health', [B, D].every((b) => (b.lastOf('hhp') || {}).max === max));
  check('everybody hears that the taker leads', [A, B, Cb, D].every((b) => (b.lastOf('hparty') || {}).d === A.me));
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


  part('One beast on every page');
  await wait(200); E.log = []; B.log = [];
  A.send(pic({ x: -6, z: 314, k: [0, 7, 0.1, 0] }));
  await until(() => B.lastOf('hpos', (m) => m.k) && E.lastOf('hpos', (m) => m.k));
  check('its state and its attack reach hunters and lookers-on', (B.lastOf('hpos') || {}).k?.[1] === 7 && (E.lastOf('hpos') || {}).s === STATES.indexOf('fight'));
  A.send(pic({ x: -6, z: 314, k: [0, 8, 0, 0] })); await until(() => B.lastOf('hpos', (m) => m.k && m.k[1] === 8));
  check('a new attack goes out at once, without the pause between two reports', !!B.lastOf('hpos', (m) => m.k && m.k[1] === 8));
  await wait(200); B.log = [];
  const i1 = parts.findIndex((p) => p.brk), broke = whole.split('').map((c, i) => (i === i1 ? '1' : c)).join('');
  A.send(pic({ x: -6, z: 314, p: broke })); await until(() => B.lastOf('hpos', (m) => m.p));
  check('a part nobody has struck hard enough is not broken', (B.lastOf('hpos', (m) => m.p) || {}).p === whole && hunt(A).breaks === 0);
  for (let i = 0; i < 9; i++) { await wait(1000); A.send(pic({ x: -6, z: 314 })); }
  hunt(A).hp = max; const w0 = hunt(A).worn; Cb.log = []; A.log = [];
  B.send({ t: 'hhit', o: A.me, d: Math.round(max * 0.04), i: i1, w: Math.round(max * 0.07), tl: [[0, 50]], e: 1 });
  await until(() => A.got('hh'));
  const hh = A.got('hh') || {};
  check('the leader\'s page hears of a friend\'s blow, its part and its tolls', hh.p === B.me && hh.i === i1 && hh.d === Math.round(max * 0.04) && hh.tl && hh.tl[0][1] === 50 && !Cb.got('hh'));
  check('wear is counted by the server', hunt(A).worn > w0);
  hunt(A).worn = max; await wait(200); A.send(pic({ x: -6, z: 314, p: broke })); await until(() => hunt(A).breaks === 1);
  check('a part that was struck hard enough breaks for all', hunt(A).breaks === 1 && (await until(() => B.lastOf('hpos', (m) => m.p === broke)), !!B.lastOf('hpos', (m) => m.p === broke)), breaksOf(broke, 'thatchback', 1).need);

  part('Tools of both');
  B.log = []; A.log = []; E.log = [];
  const trap = SHOWN.indexOf('snarevine');
  B.send({ t: 'hdo', o: A.me, k: 'use', i: trap, x: -18, z: 312, w: 0 }); B.send({ t: 'hdo', o: A.me, k: 'use', i: trap, x: 60, z: 312, w: 0 });
  B.send({ t: 'hdo', o: A.me, k: 'ask', c: ASK_LIST.indexOf('bound'), d: 500 });
  await until(() => A.got('hdo', (m) => m.k === 'ask'));
  check('a friend\'s trap is seen by all, one thrown from afar by nobody', A.log.filter((m) => m.t === 'hdo' && m.k === 'use').length === 1 && !!E.got('hdo'));
  check('how long it holds has a limit', (A.got('hdo', (m) => m.k === 'ask') || {}).d === 12);
  E.send({ t: 'hdo', o: A.me, k: 'ask', c: 0, d: 5 }); B.send({ t: 'hdo', o: A.me, k: 'sprung', x: -18, z: 312 }); await wait(200);
  check('a looker-on moves nothing, and only the leader springs a trap', !A.got('hdo', (m) => m.p === E.me) && !A.got('hdo', (m) => m.k === 'sprung'));

  part('The last stand');
  hunt(A).hp = Math.round(max * 0.06); await wait(200); A.send(pic({ x: -6, z: 314, f: BIT.AWARE | BIT.STAND | BIT.HOLD })); await wait(200);
  B.log = []; for (let i = 0; i < 3; i++) { Cb.send({ t: 'hhit', o: A.me, d: Math.round(max * 0.03) }); await wait(60); }
  await until(() => B.lastOf('hhp', (m) => m.w > 0));
  check('it does not fall before its last blow is over', Math.abs(hunt(A).hp - max * 0.05) < 1 && !A.got('hend'), Math.round(hunt(A).hp) + ' of ' + max);
  check('what it shrugs off still shakes that blow, on every page', !!B.lastOf('hhp', (m) => m.w > 0));
  A.log = []; Cb.send({ t: 'hdo', o: A.me, k: 'parry' }); await wait(300);
  check('a parry counts for nothing when it strikes no last blow', !A.got('hdo'));
  A.send(pic({ x: -6, z: 314, f: BIT.AWARE | BIT.STAND | BIT.HOLD, k: [0, 77, 3.5, 1] })); await wait(200); A.send(pic({ x: -6, z: 314, f: BIT.AWARE | BIT.STAND | BIT.HOLD })); await wait(200);
  Cb.send({ t: 'hdo', o: A.me, k: 'parry' }); await until(() => A.got('hdo'));
  check('a friend\'s parry of its last blow reaches the leader, a moment late as well', !!A.got('hdo', (m) => m.k === 'parry' && m.p === Cb.me));
  hunt(A).lowAt = -1e9; await wait(3000); Cb.send({ t: 'hhit', o: A.me, d: 100 }); await until(() => hunt(A).hp < max * 0.05 - 1);
  check('a leader cannot keep it standing for ever', hunt(A).hp < max * 0.05 - 1);

  part('Lines break');
  A.log = []; B.log = [];
  A.ws.close(); await until(() => (B.lastOf('hparty') || { d: A.me }).d !== A.me, 5000);
  check('the leader loses the line: another hunter leads, the hunt goes on', hunt(A) && hunt(A).lead !== A.p && hunt(A).party.size === 4);
  await A.back(); await until(() => A.got('hparty'));
  check('back again, the taker is still in the hunt and knows its health', (A.got('hin') || {}).o === A.me && (A.got('hparty') || { l: [] }).l.length === 4 && (A.lastOf('hhp') || {}).hp === Math.ceil(hunt(A).hp) && !!A.got('hunt'));
  const h0 = hunt(A); A.log = []; A.send({ t: 'hopen', b: 'thatchback', hp: base, x: -6, z: 314, f: 1 }); await until(() => A.got('hin'));
  check('asking for a hunt again gives the same one, with the health it has', hunt(A) === h0 && room().hunts.size === 1 && (A.lastOf('hhp') || {}).hp === Math.ceil(h0.hp));
  await wait(1500); const lead = [B, Cb, D].find((b) => b.p === hunt(A).lead); if (lead) lead.send(pic({ x: -8, z: 312 })); await until(() => A.lastOf('hpos', (m) => m.x === -8));
  check('and follows the one who leads now', !!lead && !!A.lastOf('hpos', (m) => m.x === -8));
  A.send({ t: 'hpos', x: -2, z: 312 }); await wait(200); check('the one who led before no longer moves it', hunt(A).x === -8);

  part('A leader who does not play fair');
  const L = () => [A, B, Cb, D].find((b) => b.p === hunt(A).lead), other = () => [A, B, Cb, D].find((b) => b.p !== hunt(A).lead), H0 = hunt(A), kept = H0.hp;
  const says = async (o) => { const from = L(), to = other(); to.log = []; await wait(200); from.send(pic({ x: H0.x, z: H0.z, ...o })); await until(() => to.got('hpos')); return to.lastOf('hpos') || {}; };
  check('it cannot end the time for the others', (await says({ l: 0 })).l > 700);
  H0.hp = max * 0.8; const m1 = await says({ h: 0.005, k: [0, 500, 0, 1] });
  check('it cannot mend the beast in a fight, nor give it a last blow in good health', m1.h === 0 && H0.hp <= max * 0.8 && m1.k && m1.k[3] === 0);
  { const from = L(), to = other(); for (let i = 0; i < 8; i++) { from.send(pic({ x: H0.x, z: H0.z })); await wait(450); } to.log = []; for (let i = 0; i < 12; i++) { from.send(pic({ x: H0.x, z: H0.z, k: [0, 600 + i, 0, 0] })); await wait(160); }
    await wait(200); const n = new Set(to.log.filter((m) => m.t === 'hpos' && m.k).map((m) => m.k[1])).size; check('it cannot strike without a pause', n >= 3 && n <= 7, n + ' of 12'); }
  await says({}); { const bad = L(), x = H0.x, z = H0.z; H0.roam = HUNT.ROAM; H0.x = 104; H0.z = 256; while (astray(H0.b, H0.x, H0.z) < HUNT.ROAM - 3) H0.x -= 2; H0.run = 40; await wait(200); bad.send(pic({ x: H0.x - 8, z: H0.z })); await until(() => H0.lead !== bad.p);
    check('it cannot lead the beast away from its grounds: another hunter takes over', H0.lead !== bad.p && H0.doubt.get(bad.p) === 1, [H0.lead === bad.p, H0.doubt.size, Math.round(astray(H0.b, H0.x, H0.z))].join(' ')); H0.x = x; H0.z = z; H0.roam = 1e9; }
  { const bad = L(); H0.calm = HUNT.CALM_S; await until(() => H0.lead !== bad.p, 2500);
    check('a beast that never strikes back gets another leader, one nobody doubts yet', H0.lead !== bad.p && H0.doubt.size === 2 && !H0.doubt.has(H0.lead)); }
  H0.hp = kept; H0.act.set(A.p, H0.posAt);

  part('Quelled: everyone who helped is paid');
  await wait(1100);
  Cb.send({ t: 'hhit', o: A.me, d: 300 });
  await until(() => A.lastOf('hhp', (m) => m.by === Cb.me));
  D.put(600, 312);                                 // walked off without a blow
  await wait(500); hunt(A).hp = 50; hunt(A).hold = false;
  Cb.send({ t: 'hhit', o: A.me, d: 300 });
  await until(() => A.got('hend'));
  const paid = (b) => b.got('hreward', (m) => m.b === 'thatchback' && m.tier === 1);
  check('the beast falls once, for the whole party', [A, B, Cb, D].every((b) => b.got('hend', (m) => m.why === 'quelled')) && !hunt(A));
  check('the taker and both who struck are paid, each on their own', paid(A) && paid(B) && paid(Cb), [A, B, Cb].map((b) => (paid(b) || {}).r).join(','));
  check('one who walked off without a blow is not paid', !paid(D));
  check('each hears how many parts came off', paid(A) && paid(A).n === 1);
  check('the reward carries no level or XP', !Object.keys(paid(A) || {}).some((k) => /xp|lv|level/i.test(k)));
  await wait(400);
  check('the reward stays owed until the game confirms it', A.p.owed.every((m) => m.t !== 'hreward'));

  part('Leaving');
  D.put(-18, 312);
  B.send({ t: 'hopen', b: 'cairnram', hp: BEASTS.cairnram.hp, x: -10, z: 312 });
  await until(() => hunt(B));
  Cb.send({ t: 'hjoin', o: B.me });
  await until(() => hunt(B) && hunt(B).party.size === 2);
  const o = B.me, h2 = hunt(B); B.bye();
  await until(() => h2.lead === Cb.p);
  check('when the taker leaves the world, the hunt goes on for the others', h2.lead === Cb.p && !h2.over && Cb.p.hunt === h2);
  Cb.send({ t: 'hleave' }); await until(() => h2.over);
  check('it ends with the last hunter', h2.over && !room().hunts.has(o) && Cb.p.hunt === null);

  part('Limits');
  const H = [A, Cb, D, E];
  for (const b of H) { b.log = []; b.send({ t: 'hopen', b: 'thatchback', hp: base, x: -10, z: 312 }); }
  await until(() => room().hunts.size === 4);
  const F = new Bot('Fy', '203.0.113.6'); await F.enter(); F.put(-18, 312);
  F.send({ t: 'hopen', b: 'thatchback', hp: base, x: -10, z: 312 });
  await until(() => F.got('no', (m) => m.code === 'hunt'));
  check('at most ' + HUNT.PER_ROOM + ' hunts in one world at once', room().hunts.size === 4 && !!F.got('no', (m) => m.code === 'hunt'));
  check('nobody was disconnected by honest hunting', [A, Cb, D, F].every((b) => b.ws.readyState === 1));
} catch (err) { check('no crash', false, err && err.stack); }
for (const b of [...all]) b.bye();
await wait(200);
console.log('\n' + passed + ' passed, ' + failed + ' failed, ' + ((performance.now() - T0) / 1000).toFixed(1) + ' s');
process.exit(failed ? 1 : 0);
