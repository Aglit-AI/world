// World server — craftcheck.mjs:  node server/craftcheck.mjs [port]
// Making, mending and breaking in a shared world (src/worlds/dwamptopia/equipment/craft/referee.js), against a real server. A few seconds.
import http from 'node:http';
import { attach } from './index.mjs';
import { HEROES, HERO_IDS } from '#game/worlds/dwamptopia/content/data.js';
import { HUNT_CAMPS } from '#game/worlds/dwamptopia/creatures/huntdata.js';
import { designWeapon, designCost } from '#game/worlds/dwamptopia/equipment/gearparts.js';
import { FOUND, FIRST } from '#game/worlds/dwamptopia/equipment/craft/recipes.js';
import { repairOf, refundOf } from '#game/worlds/dwamptopia/equipment/craft/table.js';
import { OVER } from '#game/worlds/dwamptopia/equipment/craft/referee.js';
import { PROTOCOL, NET, HIT_KINDS, PF, encodeState } from '#game/net/protocol.js';

const PORT = Number(process.argv[2] || 8788), ORIGIN = 'http://127.0.0.1:' + PORT, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let failed = 0, passed = 0;
const check = (name, ok, more = '') => { ok ? passed++ : failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); return !!ok; };
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 3000) { const end = performance.now() + ms; for (;;) { const v = fn(); if (v) return v; if (performance.now() > end) return null; await wait(15); } }
const server = http.createServer((_q, res) => { res.writeHead(404); res.end(); });
await new Promise((ok) => server.listen(PORT, '127.0.0.1', ok));
const hub = attach(server, { origin: ORIGIN, maxLinks: 8, maxPerIp: 4, roomsPerIp: 3, maxRooms: 4, ipOf: () => '203.0.113.1' }).hub;
try {
  const log = [], ws = new WebSocket('ws://127.0.0.1:' + PORT + NET.PATH, { headers: { Origin: ORIGIN } }), send = (m) => ws.send(JSON.stringify(m));
  ws.onmessage = (e) => { if (typeof e.data === 'string') log.push(JSON.parse(e.data)); };
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  const design = { ...FIRST[0] }, forged = designWeapon(design);
  const prof = (w) => [{ id: 'sorrel', lv: 1, w, c: null, s: null, sk: 1, ul: 1 }];
  send({ v: PROTOCOL, t: 'any', name: 'Ana', prof: prof(['coalbiter', 1]), open: [], hero: 'sorrel', x: -18, z: 312 });
  const hi = await until(() => log.find((m) => m.t === 'welcome')); if (!check('a player is in', hi)) throw new Error('nobody came in');
  const room = hub.rooms.get(hi.room), p = room.players[hi.you], H = HERO_IDS.indexOf('sorrel'), N = HIT_KINDS.indexOf('normal');
  let seq = 0; setInterval(() => ws.send(encodeState({ seq: ++seq, x: p.x, y: p.y, z: p.z, yaw: 0, speed: 0, state: 0, hero: 0, flags: PF.GROUNDED, hp: 1, enemies: [] })), 100);
  let i = 0; const ask = async (m) => { p.gearBook && (p.gearBook.n = 6); const n = ++i; send({ t: 'gear', i: n, ...m }); return (await until(() => log.find((r) => r.t === 'gear' && r.i === n), 800)) || {}; };

  send({ t: 'call', d: 'gloomkin_scrapper', x: p.x + 3, z: p.z });
  const e = await until(() => [...room.byId.values()].find((q) => q.group.owner === p)); if (!check('a practice foe stands there', e)) throw new Error('no foe');
  await until(() => p.known.has(e.group.id)); e.hp = e.maxHp = 1e7;
  const strike = async () => { const h = e.hp; send({ t: 'act', k: 'normal', i: 0, h: H, y: 0 }); await wait(50); send({ t: 'hit', l: [[e.id, N, H, 0, 60, 0, -1, 10, -1]] }); await wait(90); return h - e.hp; };
  const full = await strike(), worn = () => (p.gearBook ? p.gearBook.wear.get('coalbiter') || 0 : 0);
  check('a blow that counts wears the weapon', full > 0 && worn() > 0 && worn() < 0.01, full + ', ' + worn());
  check('no repair in a fight', (await ask({ k: 'mend', w: 'weapon', id: 'coalbiter' })).no === 'fight');
  p.gearBook.wear.set('coalbiter', OVER + 0.1); const weak = await strike();
  check('a weapon that should have broken long ago strikes like a starting weapon', weak > 0 && weak < full, weak + ' of ' + full);
  p.gearBook.hitAt = -1e9;
  const camp = Object.values(HUNT_CAMPS)[0], x0 = p.x, z0 = p.z;
  check('no repair away from a camp', (await ask({ k: 'mend', w: 'weapon', id: 'coalbiter' })).no === 'far' || Math.hypot(camp.x - x0, camp.z - z0) < 9);
  p.x = camp.x; p.z = camp.z; const m = await ask({ k: 'mend', w: 'weapon', id: 'coalbiter', v: 0 });
  check('at a camp it costs what the server counted, not what the message says', same(m.l, repairOf(FOUND.coalbiter, OVER)) && !p.gearBook.wear.has('coalbiter'), JSON.stringify(m));
  p.x = x0; p.z = z0; check('and it is strong again', (await strike()) === full);
  check('a break gives half back, whatever the message asks for', same((await ask({ k: 'broke', w: 'weapon', id: 'coalbiter', l: [['crown_fragment', 99]] })).l, refundOf(FOUND.coalbiter)));
  check('a design costs what its parts cost', same((await ask({ k: 'made', w: 'weapon', id: forged.id, d: design })).l, designCost(design)));
  check('a made-up part is no design', (await ask({ k: 'made', w: 'weapon', id: forged.id, d: { ...design, head: '__proto__' } })).no === 'none');
  check('a starting weapon is not made', (await ask({ k: 'made', w: 'weapon', id: HEROES.sorrel.startWeapon })).no === 'none');
  const t0 = hub.troubles.get('gear') || 0; for (const bad of [{ k: 'eval' }, { w: 'glint' }, { id: { a: 1 } }, { v: 1e9 }]) send({ t: 'gear', k: 'made', w: 'weapon', id: 'coalbiter', ...bad }); await wait(150);
  check('nonsense is counted against the sender and does no harm', (hub.troubles.get('gear') || 0) === t0 + 4 && hub.faults === 0);
  p.gearBook.n = 6; const from = log.length; for (let k = 1; k <= 30; k++) send({ t: 'gear', k: 'made', w: 'tool', id: 'rod_reed', i: 1000 + k }); await wait(250);
  check('thirty at once are not all answered yes', log.slice(from).filter((r) => r.t === 'gear' && r.l).length <= 8);
} catch (err) { failed++; console.log('  FAIL  ' + (err.stack || err)); }
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
