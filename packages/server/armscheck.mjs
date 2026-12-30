// World server — armscheck.mjs:  node server/armscheck.mjs [port]
// Any hero with any weapon, against a real server: what the others are told, and that reach, combo length and damage follow the weapon
// in hand. Two scripted players and a practice foe. A few seconds.
import http from 'node:http';
import { attach } from './index.mjs';
import { HEROES, HERO_IDS, WEAPONS } from '#game/worlds/dwamptopia/content/data.js';
import { kitOf, weaponTypeOf, weaponTypes, knownType, isRanged } from '#game/worlds/dwamptopia/equipment/arms.js';
import { PROTOCOL, NET, HIT_KINDS } from '#game/net/protocol.js';
import { hitCap, readProfile, KIT } from './rules.mjs';

const PORT = Number(process.argv[2] || 8787), ORIGIN = 'http://127.0.0.1:' + PORT;
let failed = 0, passed = 0;
const check = (name, ok, more = '') => { ok ? passed++ : failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); return !!ok; };
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 3000) { const end = performance.now() + ms; for (;;) { const v = fn(); if (v) return v; if (performance.now() > end) return null; await wait(15); } }
const startOf = (type) => (type === 'spear' ? 'reedpoint' : HEROES[HERO_IDS.find((id) => HEROES[id].weaponType === type)].startWeapon);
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
  // ---- the tables, for every hero with every type
  const types = weaponTypes();
  check('five weapon types', types.length === 5, types.join());
  for (const id of HERO_IDS) for (const type of types) {
    const sheet = readProfile([entry(id, [startOf(type), 1])]).heroes[HERO_IDS.indexOf(id)], k = kitOf(id, type), els = new Set([...k.normal, k.charged].flatMap((a) => a.hits.map((h) => h.element)));
    els.delete('none');
    check(id + ' with a ' + type, sheet.type === type && sheet.kit.chain === k.normal.length && k.skill === HEROES[id].skill && k.ult === HEROES[id].ult && [...els].every((e) => e === HEROES[id].element) && sheet.atk > 0, [...els].join());
  }
  check('own weapons fight as they always did', HERO_IDS.every((id, i) => kitOf(id, HEROES[id].weaponType) === HEROES[id] && KIT[i].chain === HEROES[id].normal.length));
  check('strange types are nobody\'s', ['__proto__', 'constructor', 'toString', '', null, undefined, {}, ['sword'], 7].every((t) => !knownType(t) && !isRanged(t) && kitOf('sorrel', t === undefined ? 'x' : t) === HEROES.sorrel));
  for (const w of [['__proto__', 1], ['constructor', 1], ['no_such_weapon', 1], ['fw_x', 1, { type: '__proto__' }], ['fw_x', 1, { type: 'spoon', head: 'x' }], null]) {
    const p = readProfile([entry('sorrel', w)]); check('a made-up weapon gives the hero\'s own type: ' + JSON.stringify(w), p && p.heroes[0].type === 'sword' && p.heroes[0].kit.chain === 4);
  }
  WEAPONS.odd_test = { ...WEAPONS[startOf('sword')], id: 'odd_test', type: 'spoon' };
  check('a weapon of an unknown type counts as the own type', readProfile([entry('niv', ['odd_test', 1])]).heroes[1].type === 'bow'); delete WEAPONS.odd_test;
  check('the server\'s own heroes are untouched', weaponTypeOf('niv') === 'bow' || knownType(weaponTypeOf('niv')));

  // ---- two players
  const own = [entry('sorrel', [startOf('sword'), 1])], a = new Bot('Ana', '203.0.113.1'), b = new Bot('Ben', '203.0.113.2');
  await a.enter(own); await b.enter(own);
  const room = hub.rooms.get(a.room), pa = room.players[a.me];
  if (!check('both are in one world', a.room && a.room === b.room)) throw new Error('apart');
  const H = 0, N = HIT_KINDS.indexOf('normal');
  const told = () => { const m = b.got('prof', (q) => q.p === a.me), r = m && m.l.find((x) => x[0] === H); return r && r[3]; };
  const arm = async (type) => { a.send({ t: 'prof', prof: [entry('sorrel', [startOf(type), 1])] }); await until(() => told() === type, 1500); return told(); };
  check('the others hear of a bow', (await arm('bow')) === 'bow');
  a.send({ t: 'call', d: 'gloomkin_scrapper', x: pa.x + 14, z: pa.z });
  const e = await until(() => [...room.byId.values()].find((q) => q.group.owner === pa));
  if (!check('a practice foe stands 14 m away', e, e ? '' : JSON.stringify(a.got('no') || ''))) throw new Error('no foe');
  await until(() => pa.known.has(e.group.id)); e.hp = e.maxHp = 1e6; e.group.sim = null; const fx = pa.x + 14, fz = pa.z;
  const act = (i = 0, k = 'normal') => a.send({ t: 'act', k, i, h: H, y: 0 });
  const hit = async (n) => { const h0 = e.hp; e.x = fx; e.z = fz; e.group.reach = 0; a.send({ t: 'hit', l: [[e.id, N, H, 0, Math.round(n), 0, -1, 10, -1]] }); await wait(90); return h0 - e.hp; };
  const cap = () => hitCap(pa.prof.heroes[H], N, 0, false, e);
  act(); await wait(40); const far = await hit(cap() * 2.5);
  check('an arrow reaches it and stops at the ordinary limit', far > 0 && far <= Math.ceil(cap()), far + ' of ' + Math.round(cap() * 2.5));
  check('a sword follows', (await arm('sword')) === 'sword');
  check('the arrow already in the air still lands', (await hit(5)) > 0);
  act(); await wait(40);
  check('a sword does not reach 14 m', (await hit(5)) === 0);
  const heard = () => b.log.filter((m) => m.t === 'act' && m.p === a.me && m.i === 3).length;
  act(3); await wait(80); check('the fourth blow of a sword', heard() === 1);
  await arm('focus'); act(3); await wait(80); check('a focus has no fourth', heard() === 1 && !a.closed);
  check('nobody was sent away and nothing broke', !a.closed && !b.closed && hub.faults === 0);
  const c = new Bot('Cy', '203.0.113.3'); await c.enter(own);
  const card = c.got('welcome').l || c.got('welcome').players || []; const row = JSON.stringify(c.got('welcome'));
  check('a newcomer learns the type too', row.includes('"focus"'), Array.isArray(card) ? String(card.length) : '');
} catch (err) { failed++; console.log('  FAIL  ' + (err.stack || err)); }
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
