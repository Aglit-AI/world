// World server — trapcheck.mjs:  node server/trapcheck.mjs [port]
// Snares, pits and nets in a shared world (src/worlds/dwamptopia/creatures/trapping/referee.js), against a real server with two players. A few seconds.
import http from 'node:http';
import { attach } from './index.mjs';
import { TRAPS, LIMIT, holdTime } from '#game/worlds/dwamptopia/creatures/trapping/rules.js';
import { LOOT } from '#game/worlds/dwamptopia/equipment/loot/table.js';
import { gift } from '#game/worlds/dwamptopia/creatures/trapping/referee.js';
import { PROTOCOL, NET, PF, STATUSES_NET, encodeState } from '#game/net/protocol.js';

const PORT = Number(process.argv[2] || 8788), ORIGIN = 'http://127.0.0.1:' + PORT, STAGGER = STATUSES_NET.indexOf('stagger');
let failed = 0, passed = 0;
const check = (name, ok, more = '') => { ok ? passed++ : failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); return !!ok; };
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 3000) { const end = performance.now() + ms; for (;;) { const v = fn(); if (v) return v; if (performance.now() > end) return null; await wait(15); } }
const server = http.createServer((_q, res) => { res.writeHead(404); res.end(); });
await new Promise((ok) => server.listen(PORT, '127.0.0.1', ok));
const hub = attach(server, { origin: ORIGIN, maxLinks: 8, maxPerIp: 4, roomsPerIp: 3, maxRooms: 4, ipOf: () => '203.0.113.1' }).hub;
async function join(name, x, z) {
  const log = [], ws = new WebSocket('ws://127.0.0.1:' + PORT + NET.PATH, { headers: { Origin: ORIGIN } });
  ws.onmessage = (e) => { if (typeof e.data === 'string') log.push(JSON.parse(e.data)); };
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  const c = { log, send: (m) => ws.send(JSON.stringify(m)), traps: (a) => log.filter((m) => m.t === 'tr' && m.a === a) };
  c.send({ v: PROTOCOL, t: 'any', name, prof: [{ id: 'sorrel', lv: 1, w: ['coalbiter', 1], c: null, s: null, sk: 1, ul: 1 }], open: [], hero: 'sorrel', x, z });
  const hi = await until(() => log.find((m) => m.t === 'welcome')); if (!hi) throw new Error(name + ' did not come in');
  c.room = hub.rooms.get(hi.room); c.p = c.room.players[hi.you]; let seq = 0;
  c.beat = setInterval(() => ws.send(encodeState({ seq: ++seq, x: c.p.x, y: c.p.y, z: c.p.z, yaw: 0, speed: 0, state: 0, hero: 0, flags: PF.GROUNDED, hp: 1, enemies: [] })), 100);
  c.ws = ws; return c;
}
try {
  const a = await join('Ana', -18, 312), b = await join('Ben', -16, 312), room = a.room, P = a.p;
  check('both are in one world and are told of its traps', a.room === b.room && a.traps('all').length === 1 && b.traps('all').length === 1);
  const last = (c, k) => c.traps(k).at(-1), lay = async (k, x, z, c = a) => { const n = c.traps('set').length, m = c.traps('no').length; c.p.trapAt = undefined; c.p.trapB && (c.p.trapB.n = 8); c.send({ t: 'tr', a: 'set', k, x, z }); await until(() => c.traps('set').length > n || c.traps('no').length > m, 900); return c.traps('set').length > n ? last(c, 'set') : last(c, 'no'); };

  const one = await lay('snare', P.x + 2, P.z);
  check('a snare is laid and both see it', one.i && await until(() => b.traps('set').some((m) => m.i === one.i && m.p === P.slot)));
  check('too far away is refused', (await lay('snare', P.x + 20, P.z)).why === 'far');
  check('on top of another is refused', (await lay('net', P.x + 2.5, P.z)).why === 'close');
  a.p.trapB.n = 8; a.send({ t: 'tr', a: 'set', k: 'snare', x: P.x, z: P.z + 3 }); a.send({ t: 'tr', a: 'set', k: 'snare', x: P.x, z: P.z - 3 });
  check('two at once: one is refused', await until(() => last(a, 'no').why === 'rate'));

  a.send({ t: 'call', d: 'gloomkin_scrapper', x: P.x + 3, z: P.z });
  const e = await until(() => [...room.byId.values()].find((q) => q.group.owner === P)); if (!check('a practice foe stands there', e)) throw new Error('no foe');
  const T = room.traps.list.get(one.i); await wait(TRAPS.snare.arm);
  const put = (t) => { e.x = t.x; e.z = t.z; e.placed = true; };
  put(T); const snap = await until(() => b.traps('snap').find((m) => m.i === one.i), 2500);
  check('it closes, and the other player is told how long', snap && snap.l[0][0] === 'm' && snap.l[0][1] === e.id && snap.l[0][2] === holdTime('snare', 'small', 0), snap && JSON.stringify(snap.l));
  check('the foe stands still by the server\'s word', e.statuses.has(STAGGER) && e.statuses.get(STAGGER).until - room.now > 5000);
  check('whatever builds on traps can ask', room.traps.holding('m', e.id, room.time(performance.now())) !== null);

  // hushing it: only when it is tired, near and held, and the server names what it gives
  const bait = async (k, i, c = a) => { const n = c.log.length; c.p.trapB && (c.p.trapB.n = 8); c.send({ t: 'tr', a: 'bait', k, i }); return (await until(() => c.log.slice(n).find((m) => m.t === 'tr' && (m.a === 'no' || m.a === 'calm')), 900)) || {}; };
  check('a fresh foe does not want a bun', (await bait('m', e.id)).why === 'strong');
  e.hp = Math.floor(e.maxHp * 0.3); P.x += 30; check('nor from far away', (await bait('m', e.id)).why === 'far'); P.x -= 30;
  check('a creature that is free does not', (await bait('m', 999999)).why === 'loose');
  check('a tired one in a trap takes it', (await bait('m', e.id)).a === 'calm');
  check('one bun is enough', (await bait('m', e.id, b)).why === 'loose');
  const gone = await until(() => b.traps('hush').at(-1), 3500), fall = await until(() => a.log.find((m) => m.t === 'kill' && m.e === e.id));
  const mine = gone && gone.l.find((q) => q[0] === P.slot), row = LOOT.gloomkin_scrapper;
  check('it is hushed and gone for everybody', gone && gone.i === e.id && gone.p === P.slot && fall && !e.alive);
  let always = true; for (let s = 1; s < 400; s++) if (!gift('gloomkin_scrapper', s * 7919).some(([id]) => id === row.rare)) always = false; check('the rare piece is in it every time', always);
  check('it leaves a second round with the rare piece in it', mine && mine[1].some(([id]) => id === row.rare) && mine[1].some(([id]) => id === row.common), mine && JSON.stringify(mine[1]));

  // a wild animal: the player says it stands there, the server knows whether it can
  const { layout, placeAt } = await import('#game/worlds/dwamptopia/creatures/wildlife/herds.js'), O = { x: 0, z: 0 }, dry = await import('#game/worlds/dwamptopia/creatures/trapping/referee.js');
  const pet = layout().flatMap((h) => h.members).find((q) => !q.baby && (placeAt(q, Date.now() / 1000, false, O), dry.openGround(O.x, O.z))); placeAt(pet, Date.now() / 1000, false, O);
  P.x = O.x; P.z = O.z; const two = await lay('snare', O.x, O.z); await wait(TRAPS.snare.arm + 100); a.send({ t: 'tr', a: 'step', i: two.i, w: pet.i });
  check('an animal is caught where it can be', await until(() => b.traps('snap').some((m) => m.i === two.i && m.l[0][0] === 'w' && m.l[0][1] === pet.i)));
  const pets = await bait('w', pet.i); await until(() => b.traps('hush').some((m) => m.k === 'w'), 3000);
  check('a bun is all it wants, and it goes home with who gave it', pets.a === 'calm' && b.log.some((m) => m.t === 'wild' && m.a === 'mine' && m.i === pet.i && m.p === P.slot) && room.wild.w.gone(pet.i));
  // one with its own time to come back (Angus) is not gone for longer because of a trap, and nobody can take the same animal twice
  const own = layout().flatMap((h) => h.members).find((q) => q.k.back && !q.baby), { parts } = await import('#game/worlds/dwamptopia/creatures/trapping/referee.js'), left = parts.take(room, own.i, P), again = parts.take(room, own.i, P), n = () => b.log.filter((m) => m.t === 'wild' && m.a === 'mine' && m.i === own.i).length;
  left.after(); again.after(); await until(() => n(), 2000); await wait(150);
  check('it comes back when its kind says', Math.abs(room.wild.w.state(own.i).back - room.now - own.k.back) < 2000, own.k.id); check('and goes home with one player only', n() === 1);
  P.x = -18; P.z = 312; const three = await lay('snare', -18, 316); await wait(TRAPS.snare.arm + 100); const far = layout().flatMap((h) => h.members).find((q) => !q.baby && (placeAt(q, Date.now() / 1000, false, O), Math.hypot(O.x + 18, O.z - 316) > 150)); a.send({ t: 'tr', a: 'step', i: three.i, w: far.i }); await wait(200);
  check('and not where it cannot', !b.traps('snap').some((m) => m.i === three.i));

  // the rest of the rules on a clock of our own
  const { Traps } = await import('#game/worlds/dwamptopia/creatures/trapping/referee.js'), said = [], me = { slot: 0, x: 0, z: 0, here: true }, you = { slot: 1, x: 0, z: 0, here: true };
  let prey = []; const J = new Traps({ tell: (_p, m) => said.push(m), cast: (m) => said.push(m) }, { ground: (x) => x < 50, prey: () => prey, animal: () => null, hold() {} });
  let now = 1e6; const set = (p, k, x, z) => { now += 2000; p.x = x; p.z = z; J.hear(p, { t: 'tr', a: 'set', k, x, z }, now); return said.at(-1); };
  check('water and slopes are refused', set(me, 'pit', 60, 0).why === 'ground');
  for (let i = 0; i < 4; i++) set(me, 'snare', i * 5, 0);
  check('a fourth folds up the first', J.list.size === LIMIT.EACH && said.some((m) => m.a === 'end' && m.why === 'more'));
  for (let i = 0; i < 30; i++) set({ slot: 9 + i, here: true }, 'net', -i * 5, 20), set({ slot: 50 + i, here: true }, 'net', -i * 5, 40);
  check('a world has room for only so many', J.list.size === LIMIT.ROOM && said.at(-1).why === 'full', J.list.size);
  J.list.clear(); const great = [];
  for (let i = 0; i < 5; i++) { prey = []; set(me, 'pit', 0, 0); now += 1300; prey = [{ k: 'f', i: 'wyndlass', x: 0, z: 0, size: 'great', lead: 0 }]; J.tick(now); great.push(said.at(-1).l[0][2]); now += 10000; prey = []; J.tick(now); }
  check('a great foe is held shorter each time, then not at all', great[0] === LIMIT.GREAT && great.every((v, i) => !i || v < great[i - 1] || !v) && great.at(-1) === 0, great.join(' '));
  J.known.clear(); set(me, 'snare', 0, 0); now += 1300; prey = [{ k: 'm', i: 1, x: 0, z: 0, size: 'small', fly: true }]; J.tick(now);
  check('a snare lets flyers pass', said.at(-1).a === 'set');
  J.list.clear(); set(me, 'net', 0, 0); now += 1300; prey = [1, 2, 3, 4].map((i) => ({ k: 'm', i, x: 0, z: 0, size: 'small', fly: true })); J.tick(now);
  check('a net takes three at once', said.at(-1).a === 'snap' && said.at(-1).l.length === 3);
  const wild = [{ a: 'set', k: '__proto__', x: 0, z: 0 }, { a: 'set', k: 'snare', x: '0', z: 0 }, { a: 'set', k: 'snare', x: 1e99, z: 0 }, { a: 'step', i: -1 }, { a: 'step', i: 1, w: 'x' }, { a: 'bait', k: 'gold', i: 1 }, { a: 'bait', k: 'm', i: 'x' }, { a: 'win', gold: 1e9 }];
  check('nonsense counts as trouble and lays nothing', wild.every((m) => { now += 5000; return J.hear(you, m, now) >= 10; }));
  prey = []; J.list.clear(); set(me, 'snare', 0, 0); now += 1500; J.hear(you, { a: 'step', i: J.next - 1 }, now); check('nobody else can spring my trap by saying so', !said.some((m) => m.a === 'snap' && m.i === J.next - 1));
  set(me, 'snare', 0, 0); J.leave(me); check('who leaves takes the traps along', J.list.size === 0);
  clearInterval(a.beat); a.ws.close(1000); await until(() => !P.here); P.lostAt -= NET.SEAT_HOLD_MS;
  check('also in the shared world', await until(() => ![...room.traps.list.values()].some((t) => t.p === P && !t.sprung), 2000));
} catch (err) { failed++; console.log('  FAIL  ' + err.stack); }
console.log(failed ? failed + ' FAILED, ' + passed + ' passed' : 'all ' + passed + ' passed'); process.exit(failed ? 1 : 0);
