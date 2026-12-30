// node src/worlds/dwamptopia/creatures/shapes/check.mjs [port] - being a creature (shapes/relay.js) against a real server with scripted players.
// Prints one line per check and exits 1 if anything failed.
import http from 'node:http';
import { attach } from '../../../../../../server/index.mjs';
import { PROTOCOL } from '../../../../net/protocol.js';
import { HEROES } from '../../content/data.js';
import { SHAPE_IDS } from './ids.js';

const PORT = Number(process.argv[2] || 8787), ORIGIN = 'http://127.0.0.1:' + PORT; let failed = 0;
const check = (name, ok, more = '') => { if (!ok) failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (ok || more === '' ? '' : '  [' + more + ']')); };
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 3000) { const end = performance.now() + ms; for (;;) { const v = fn(); if (v) return v; if (performance.now() > end) return null; await wait(15); } }

const server = http.createServer((_q, res) => { res.writeHead(404); res.end(); }); await new Promise((ok) => server.listen(PORT, '127.0.0.1', ok));
const hub = attach(server, { origin: ORIGIN, maxLinks: 16, maxPerIp: 8, roomsPerIp: 3, maxRooms: 8 }).hub;
async function join(name, msg) {
  const b = { log: [], ws: new WebSocket(ORIGIN.replace('http', 'ws') + '/ws', { headers: { Origin: ORIGIN } }) }; b.ws.binaryType = 'arraybuffer';
  b.ws.onmessage = (e) => { if (typeof e.data === 'string') b.log.push(JSON.parse(e.data)); }; b.send = (m) => b.ws.send(JSON.stringify(m)); b.got = (t, f = () => true) => b.log.find((m) => m.t === t && f(m));
  await new Promise((ok, no) => { b.ws.onopen = ok; b.ws.onerror = no; });
  b.send({ v: PROTOCOL, name, prof: [{ id: 'sorrel', lv: 1, w: [HEROES.sorrel.startWeapon, 1], c: null, s: null, sk: 1, ul: 1 }], open: [], hero: 'sorrel', x: -18, z: 312, ...msg }); b.hello = await until(() => b.got('welcome') || b.got('no')); return b;
}
const A = await join('Ash', { t: 'make' }), B = await join('Birch', { t: 'join', room: A.hello.room });
check('two players in one world', A.hello.t === 'welcome' && B.hello.t === 'welcome', JSON.stringify(B.hello).slice(0, 200));
A.send({ t: 'shape', s: 'veyrhowl' }); const w = await until(() => B.got('shape')); check('the other one hears who became a creature', w && w.p === A.hello.you && w.s === 'veyrhowl', JSON.stringify(w)); check('the sender does not', !A.got('shape'));
for (const m of [{ s: 'dragon' }, { s: '__proto__' }, { s: ['slime'] }, {}, { s: 1 }]) A.send({ t: 'shape', ...m }); await wait(300);
check('unknown creatures are dropped', B.log.filter((m) => m.t === 'shape').length === 1);
B.log = []; A.send({ t: 'shape', s: 'slime', k: { name: '<b>hi</b>', body: 'url(x)', size: 99, hat: 'crown', note: 'words' } }); const s = await until(() => B.got('shape'));
check('a slime look is cleaned and carries no words', s && s.k && s.k.name === undefined && s.k.note === undefined && s.k.size <= 1.35 && s.k.hat === 'none' && /^#[0-9a-f]{6}$/.test(s.k.body), JSON.stringify(s));
const C = await join('Cedar', { t: 'join', room: A.hello.room }), card = (C.hello.players || C.hello.l || []).find((p) => p.p === A.hello.you); check('a newcomer finds it on the card', card && card.sh && card.sh.s === 'slime', JSON.stringify(C.hello).slice(0, 300));
B.log = []; for (let i = 0; i < 30; i++) A.send({ t: 'shape', s: i % 2 ? 'slime' : 'veyrhowl' }); await wait(400); check('changing back and forth is held to a few', B.log.filter((m) => m.t === 'shape').length <= 5);
await wait(1200); B.log = []; A.send({ t: 'shape', s: 0 }); const z = await until(() => B.got('shape')); check('and back to the hero', z && z.s === 0);
await wait(2500); B.log = []; for (const id of SHAPE_IDS.slice(0, 3)) A.send({ t: 'shape', s: id }); await wait(300); check('every id is accepted', B.log.filter((m) => m.t === 'shape').length === Math.min(3, SHAPE_IDS.length));
check('nobody was thrown out', A.ws.readyState === 1 && B.ws.readyState === 1);
for (const b of [A, B, C]) b.ws.close(); await wait(100); server.close(); void hub; console.log(failed ? failed + ' failed' : 'all good'); process.exit(failed ? 1 : 0);
