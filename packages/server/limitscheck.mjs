// World server - limitscheck.mjs:  node server/limitscheck.mjs [port]
// No single visitor can use up the server for the others: the Creator link's tab socket, the disk for journeys (one address, one network and many at once), building too far
// away, slow request bodies, the turns for large files, and addresses inside a Tailscale network. Short runs with the limits
// turned down, not a load test. It uses [port] (default 8871) and the port after it for two whole hosted servers (the second believes the
// visitor address of our own public proxy: hosted.mjs visitorOf); the others take any free port.
// Prints one line per check and exits 1 if anything failed. Takes a few seconds.
import http from 'node:http';
import net from 'node:net';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { attach } from './index.mjs';
import { attach as attachLink } from './link/index.mjs';
import { open as openStore, attach as attachStore, meter, LIMITS } from './store.mjs';
import { DatabaseSync } from 'node:sqlite';
import { GAME } from '#game/worlds/dwamptopia/content/data.js';
import { addBuild, buildReset, BUILD } from './build.mjs';
import { staticHandler } from './static.mjs';
import { start, ROOM, storeLimits, visitorOf } from './hosted.mjs';
import { createHash } from 'node:crypto';
import { addrKey } from './addr.mjs';
import { addressKey } from './worlds.mjs';

const PORT = Number(process.argv[2] || 8871), T0 = performance.now(), tmp = mkdtempSync(path.join(tmpdir(), 'aglit-limits-'));
let failed = 0, passed = 0;
const check = (name, ok, more = '') => { ok ? passed++ : failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); return !!ok; };
const part = (name) => console.log('\n' + name + '  (' + ((performance.now() - T0) / 1000).toFixed(1) + ' s)');
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 5000) { const end = performance.now() + ms; for (;;) { const v = fn(); if (v) return v; if (performance.now() > end) return null; await wait(15); } }
const listen = (server) => new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server.address().port)));
const shut = (server) => new Promise((ok) => { server.closeAllConnections(); server.close(ok); });
const folder = (name) => { const d = path.join(tmp, name); mkdirSync(d, { recursive: true }); return d; };
/** A connection that sends what it is given and never reads the answer unless told to. */
function raw(port, text, { read = true } = {}) {
  const s = net.connect(port, '127.0.0.1'), me = { s, text: '', closed: false };
  s.on('error', () => {}); s.on('close', () => { me.closed = true; });
  if (read) s.on('data', (b) => { me.text += b.toString('latin1'); }); else s.pause();
  s.write(text); return me;
}
const ask = (port, at, who, headers = {}) => new Promise((ok) => {
  const t = performance.now(), r = http.get({ port, host: '127.0.0.1', path: at, agent: false, headers: { 'X-Forwarded-For': who, ...headers } }, (res) => { let n = 0; res.on('data', (b) => { n += b.length; }); res.on('end', () => ok({ code: res.statusCode, n, ms: performance.now() - t })); res.on('error', () => ok({ code: 0, n })); });
  r.on('error', () => ok({ code: 0, n: 0 }));
});

async function link() {
  part('The Creator link: what one tab may send, and what may wait for it');
  const server = http.createServer(), L = attachLink(server, { limits: { frameBurst: 30, framesPerSecond: 5, newLinksPerMinute: 4, backlog: 64 * 1024 } }), port = await listen(server), origin = 'http://127.0.0.1:' + port;
  const tab = async () => { const w = new WebSocket('ws://127.0.0.1:' + port + '/link/tab', { headers: { Origin: origin } }), me = { w, log: [], code: 0 }; w.onmessage = (e) => me.log.push(JSON.parse(e.data)); w.onclose = (e) => { me.code = e.code; }; await new Promise((ok) => { w.onopen = ok; w.onerror = ok; }); return me; };
  const three = [await tab(), await tab(), await tab()]; for (const t of three) t.w.send('{"t":"open"}');
  await until(() => three.every((t) => t.log.length)); check('three players behind one address each get a link', three.every((t) => t.log[0]?.t === 'opened'));
  const [a, b, c] = three; a.w.send('{"t":"open"}'); b.w.send('{"t":"open"}'); await until(() => b.log.length > 1);
  check('one new link too many is refused, and the old link stays', b.log[1]?.t === 'refused' && L.stats().links === 3, b.log[1]?.why);
  for (let i = 0; i < 60; i++) c.w.send('{"t":"open"}'); await until(() => c.code);
  check('a tab that floods is cut off', c.code === 1008 && L.stats().opened === 4, 'code ' + c.code + ', ' + L.stats().opened + ' links made');
  a.w.close(); b.w.close(); await shut(server);

  // the backlog alone: frames without a limit, answers nobody reads
  const s2 = http.createServer(), L2 = attachLink(s2, { limits: { frameBurst: 1e9, backlog: 64 * 1024 } }), p2 = await listen(s2); let theirs = null; s2.on('connection', (x) => { theirs = x; });
  const deaf = raw(p2, 'GET /link/tab HTTP/1.1\r\nHost: 127.0.0.1:' + p2 + '\r\nOrigin: http://127.0.0.1:' + p2 + '\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n\r\n', { read: false });
  await until(() => L2.stats().tabs === 1);
  const ping = Buffer.concat(Array(200).fill(Buffer.concat([Buffer.from([0x89, 0x80 | 125, 0, 0, 0, 0]), Buffer.alloc(125)]))); let most = 0;
  for (let i = 0; i < 400 && !theirs.destroyed; i++) { deaf.s.write(ping); await new Promise(setImmediate); most = Math.max(most, theirs.writableLength); }
  await until(() => theirs.destroyed);
  check('a tab that never reads is cut off before much waits for it', theirs.destroyed && L2.stats().tabs === 0 && most < 256 * 1024, Math.round(most / 1024) + ' kB waited at most');
  deaf.s.destroy(); await shut(s2);
}

async function linkRoom() {
  part('The Creator link: a place for everybody');
  const open = async (port, who) => { const w = new WebSocket('ws://127.0.0.1:' + port + '/link/tab', { headers: { Origin: 'http://127.0.0.1:' + port, 'X-Forwarded-For': who } }), me = { w, log: [] }; w.onmessage = (e) => me.log.push(JSON.parse(e.data)); await new Promise((ok) => { w.onopen = ok; w.onerror = ok; }); w.send('{"t":"open"}'); await until(() => me.log.length); return me; };
  const ping = (port, at) => new Promise((ok) => { const text = '{"jsonrpc":"2.0","id":1,"method":"ping"}', r = http.request({ port, host: '127.0.0.1', path: at, method: 'POST', agent: false, headers: { 'Content-Type': 'application/json', 'Content-Length': text.length } }, (res) => { res.resume(); res.on('end', () => ok(res.statusCode)); }); r.on('error', () => ok(0)); r.end(text); });
  const closed = (t) => t.log.some((m) => m.t === 'closed'), ipOf = (q) => q.headers['x-forwarded-for'];
  const server = http.createServer(), L = attachLink(server, { ipOf, limits: { links: 3, linksPerNet: 2, spareMs: 300 } }), port = await listen(server);
  const a = await open(port, '192.0.2.1'), a2 = await open(port, '192.0.2.1'), b = await open(port, '192.0.2.2'), c = await open(port, '192.0.2.3');
  check('with every place taken and all of them just made, a newcomer is refused', [a, a2, b].every((t) => t.log[0].t === 'opened') && c.log[0].t === 'refused' && L.stats().links === 3, c.log[0].why);
  await wait(400); const used = await ping(port, b.log[0].path), d = await open(port, '192.0.2.4');
  check('later, a link nobody called makes way: the oldest of the address that holds the most', used === 200 && d.log[0].t === 'opened' && closed(a) && !closed(a2) && !closed(b) && L.stats().links === 3, [a, a2, b].map(closed).join());
  for (const t of [a2, d]) t.w.send('{"t":"close"}'); await until(() => L.stats().links === 1);
  const n = [await open(port, '2001:db8:9:1::5'), await open(port, '2001:db8:9:2::5'), await open(port, '2001:db8:9:3::5')];
  check('many /64s of one network hold two links, not three', n.map((t) => t.log[0].t).join() === 'opened,opened,refused' && L.stats().links === 3, n.map((t) => t.log[0].t).join());
  for (const t of [a, a2, b, c, d, ...n]) t.w.close(); await shut(server);
  const s2 = http.createServer(), L2 = attachLink(s2, { ipOf, limits: { idleMs: 300, idleTabMs: 400 } }), p2 = await listen(s2), idle = await open(p2, '192.0.2.5');
  check('a link nobody calls ends by itself, though its tab stays open', idle.log[0].t === 'opened' && !!(await until(() => closed(idle), 3000)) && L2.stats().links === 0);
  idle.w.close(); await shut(s2);
}

async function disk() {
  part('Journeys: the disk they may take');
  const MB = 1048576, dir = folder('store'), store = openStore(dir, { maxBytes: 4 * MB, freeBytes: 0 }), text = (n, c) => JSON.stringify({ n, x: String(c).repeat(200 * 1024) });
  const first = store.create(); store.write(first.id, 0, text(1, 'a')); let last = null, made = 0;
  for (; made < 60; made++) { const g = store.create(); if (g === 'full') { last = g; break; } store.write(g.id, 0, text(1, 'b')); }
  check('new journeys are refused before the limit is reached', last === 'full' && store.full(true) && !store.full(), made + ' made');
  check('one that exists can still be saved', store.write(first.id, 1, text(2, 'c')).rev === 2);
  let rev = 2, w; for (let i = 0; i < 10; i++) { w = store.write(first.id, rev, text(3 + i, 'd')); if (w === 'full') break; rev = w.rev; }
  const id2 = store.guest(first.key).id; let full = null; for (let g = 2; g < 60 && full !== 'full'; g++) for (let r = 1; r < 6; r++) { full = store.write(g, r, text(r, 'e')); if (full === 'full' || full.conflict) break; }
  check('at the limit nothing more is written', full === 'full' && store.full());
  check('and what was kept is unharmed', store.read(id2).rev === rev && JSON.parse(store.read(id2).body).x.length === 200 * 1024);
  store.close();
  const tight = openStore(folder('tight'), { freeBytes: Number.MAX_SAFE_INTEGER }); check('too little free space on the volume counts as full', tight.create() === 'full'); tight.close();
  const grown = openStore(folder('grown'), {}), g = grown.create(); for (let i = 0; i < LIMITS.versions; i++) grown.write(g.id, i, text(i, 'f'));
  check('what a save adds is counted without the version it pushes out', grown.grows(g.id, Buffer.byteLength(text(9, 'g'))) === 0 && grown.grows(grown.create().id, 1000) === 1000); grown.close();
  const bad = (v) => { try { storeLimits({ AGLIT_DATA_MB: v }); return false; } catch { return true; } }, set = storeLimits({ AGLIT_DATA_MB: '512', AGLIT_FREE_MB: '12288' }), none = storeLimits({});
  check('the limits come from the settings, and a wrong one stops the start', set.maxBytes === 512 * MB && set.freeBytes === 12288 * MB && none.maxBytes === undefined && none.freeBytes === undefined && ['x', '-1', '1.5', '3'].every(bad));
}

/** Many addresses at once: what a wider network and everybody together may add to the store in a day (store.mjs LIMITS.perNetwork, perDay). */
async function shared() {
  part('Journeys: many addresses at once');
  const KB = 1024, dir = folder('shared'), logs = [], store = openStore(dir, { maxBytes: 2048 * KB, freeBytes: 0 }), gap = LIMITS.writeGapMs; LIMITS.writeGapMs = 0;
  const server = http.createServer((_q, res) => { res.writeHead(404); res.end(); }), port = await listen(server), origin = 'http://127.0.0.1:' + port;
  attachStore(server, { store, origin, ipOf: (q) => q.headers['x-forwarded-for'], needAddr: true, log: (t) => logs.push(t) });
  const call = (method, at, who, body, key) => new Promise((ok) => {
    const text = body === undefined ? '' : JSON.stringify(body), r = http.request({ port, host: '127.0.0.1', path: at, method, agent: false, headers: { Origin: origin, 'X-Forwarded-For': who, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(text), ...(key ? { Cookie: '__Host-aglitica=' + key } : {}) } }, (res) => {
      let s = ''; res.on('data', (b) => { s += b; }); res.on('end', () => { let json = {}; try { json = JSON.parse(s); } catch { /* not JSON */ } ok({ code: res.statusCode, json, key: (/__Host-aglitica=([A-Za-z0-9_-]{43})/.exec(String(res.headers['set-cookie'] || '')) || [])[1] }); });
    }); r.on('error', () => ok({ code: 0, json: {} })); r.end(text);
  });
  const journey = (n) => ({ v: 1, save: { v: GAME.saveVersion, party: {}, inv: {} }, settings: { n, pad: 'x'.repeat(15 * KB) } });
  /** A new guest from this address that saves `times` versions of 15 kB: the answers' codes. */
  const saves = async (who, times, old = null) => { const g = old || await call('POST', '/save/start', who, {}), codes = []; for (let i = 0; i < times; i++) codes.push((await call('PUT', '/save', who, { base: i, body: journey(i) }, g.key)).code); return { key: g.key, codes }; };
  // 2 MB store: one address may add 32 kB a day, one network 96 kB, new journeys together 128 kB, everybody 256 kB
  const one = await saves('192.0.2.1', 3); check('one address adds a small part of a small store, then waits for tomorrow', one.codes.join() === '200,200,429', one.codes.join());
  const net = []; for (let i = 1; i <= 4; i++) net.push((await saves('2001:db8:5:' + i + '::7', 2)).codes.join(''));
  check('many /64s of one network share one allowance', net.join() === '200200,200200,200200,429429', net.join());
  const next = await saves('192.0.2.2', 1); check('a rush of new journeys ends for the day before it fills the store', next.codes[0] === 429 && logs.some((l) => /used up/.test(l)), next.codes.join() + ' ' + logs.filter((l) => /used/.test(l)).length);
  const db = new DatabaseSync(path.join(dir, 'journeys.sqlite')); db.exec('UPDATE guests SET made = made - 30'); db.close();
  const settled = await saves('192.0.2.2', 1, next); check('a journey that has been here for days is saved all the same', settled.codes[0] === 200, settled.codes.join());
  const starts = []; for (let i = 0; i < 20; i++) starts.push((await call('POST', '/save/start', '2001:db8:6:' + (1 + (i % 4)) + '::7', {})).code);
  check('new guests are counted per network too', starts.slice(0, 18).every((c) => c === 200) && starts.slice(18).every((c) => c === 429), starts.join(''));
  check('and another network still starts', (await call('POST', '/save/start', '2001:db8:7:1::7', {})).code === 200);
  const m = meter(60000, 2, 3); for (const k of ['a', 'b', 'c']) m(k);
  check('past the most names a counter keeps, the new names share one allowance instead of being refused', !m('d') && !m('e') && m('f') && !m('a') && m('a'));
  LIMITS.writeGapMs = gap; await shut(server);
}

async function far() {
  part('Building too far away');
  const SAY = {}; buildReset(); addBuild(SAY);
  let now = 1000; const sent = []; let trouble = 0; const hub = { opts: {}, now: () => now }, room = { world: false, bld: null, players: [], present: () => [], tell() {}, cast() {} };
  const p = { x: 5000, z: 5000, slot: 0 }; room.players[0] = p;
  const you = { hub, peer: { open: true }, send: (m) => sent.push(m), trouble: (n) => { trouble += n; } }, count = (t) => sent.filter((m) => m.t === t).length;
  SAY.bld(you, p, room, { n: 0, op: {} }, now); check('a change that is nowhere brings trouble and no answer', trouble > 0 && !sent.length);
  const op = { t: 'lift', x: 5, z: 5, r: 2, n: 1, s: 1 };
  SAY.bld(you, p, room, { n: 0, op }, now); check('a change too far away is refused with the true land at once', sent.some((m) => m.t === 'bldno' && m.code === 'far') && count('bldmap') === 1);
  for (let i = 0; i < 300; i++) SAY.bld(you, p, room, { n: 0, op }, now); check('three hundred more bring at most one more land', count('bldmap') <= 2 && count('bldno') <= 45, count('bldmap') + ' lands, ' + count('bldno') + ' refusals');
  now += BUILD.farMs; const had = count('bldmap'); await wait(BUILD.farMs + 100); check('and the true land comes once more after the last try', count('bldmap') === had + 1);
  const [x, y] = sent.filter((m) => m.t === 'bldmap'); check('land that did not change is packed once', x.sets === y.sets && x.sets.length > 0); buildReset();
}

async function hosted() {
  part('A whole hosted server: slow bodies and page loads');
  const root = folder('game'), origin = 'https://limits.example'; for (const d of ['server', 'src', 'assets']) folder('game/' + d);
  writeFileSync(path.join(root, 'index.html'), '<!doctype html><title>x</title>'); writeFileSync(path.join(root, 'server', 'hosted.json'), JSON.stringify({ origin, forwarded: true, version: 'limits' }));
  for (let i = 0; i < 420; i++) writeFileSync(path.join(root, 'src', 'm' + i + '.js'), 'export const n = ' + i + ';' + ' '.repeat(16000));
  Object.assign(process.env, { PORT: String(PORT), AGLIT_DATA_DIR: folder('journeys'), AGLIT_DATA_MB: '64', AGLIT_FREE_MB: '0' }); Object.assign(ROOM, { bodies: 5, asks: 300 });
  await start(root, attach);
  const slow = (who, method = 'POST', at = '/save/start') => raw(PORT, method + ' ' + at + ' HTTP/1.1\r\nHost: limits.example\r\nOrigin: ' + origin + '\r\nContent-Type: application/json\r\nX-Forwarded-For: ' + who + '\r\nContent-Length: 4000\r\n\r\n');
  const held = Array.from({ length: 5 }, () => slow('192.0.2.1')); await wait(200); const more = Array.from({ length: 5 }, () => slow('192.0.2.1')); await until(() => more.every((r) => r.closed));
  check('a sixth body that never comes is refused at once', held.every((r) => !r.closed) && more.every((r) => r.text.startsWith('HTTP/1.1 429')));
  const other = slow('192.0.2.2'); await wait(200); check('another visitor is not affected', !other.closed && (await ask(PORT, '/', '192.0.2.2')).code === 200); other.s.destroy();
  for (const r of held) r.s.destroy(); await wait(200); const again = slow('192.0.2.1'); await wait(200); check('hanging up gives the places back', !again.closed); again.s.destroy();
  const lazy = slow('192.0.2.3', 'GET', '/src/m1.js'); await until(() => lazy.closed); check('a file asked for with a body that never comes does not hold a connection', lazy.closed && lazy.text.startsWith('HTTP/1.1 200'));
  // 105 at the same moment: macOS itself turns away more than 128 connections that arrive at once, whatever the server does
  const t = performance.now(), three = (await Promise.all([0, 1, 2].map(async () => { const got = []; for (let i = 0; i < 420; i += 35) got.push(...await Promise.all(Array.from({ length: 35 }, (_, k) => ask(PORT, '/src/m' + (i + k) + '.js', '192.0.2.9')))); return got; }))).flat();
  check('three players behind one address load 420 files each', three.length === 1260 && three.every((r) => r.code === 200 && r.n > 16000), (performance.now() - t).toFixed(0) + ' ms');
  check('files from memory keep their tag and nothing else is served', (await ask(PORT, '/server/hosted.json', '192.0.2.9')).code === 404 && (await ask(PORT, '/src/', '192.0.2.9')).code === 404);

  part('The visitor address our own public proxy passes on');
  const KEY = 'k'.repeat(48), edgeKeyHash = createHash('sha256').update(KEY).digest('hex'), right = { 'X-Aglitica-Edge': KEY }, v = (i) => ({ 'X-Aglitica-Visitor': '203.0.113.' + i });
  /** POST /save/start: one address makes six guests an hour, the seventh is refused. */
  const begin = (port, xff, more) => new Promise((ok) => { const r = http.request({ port, host: '127.0.0.1', path: '/save/start', method: 'POST', agent: false, headers: { Origin: origin, 'Content-Type': 'application/json', 'Content-Length': 2, 'X-Forwarded-For': xff, ...more } }, (res) => { let s = ''; res.on('data', (b) => { s += b; }); res.on('end', () => ok(res.statusCode + (/203\.0\.113|kkkk/.test(s + JSON.stringify(res.headers)) ? ' echoed' : ''))); }); r.on('error', () => ok(0)); r.end('{}'); });
  const seven = async (port, f) => { const l = []; for (let i = 1; i <= 7; i++) l.push(await begin(port, ...f(i))); return l.join(); }, SIX = '200,200,200,200,200,200', ALL = SIX + ',200', STOP = SIX + ',429';
  /** An upgrade of the game's socket: one address holds four connections, the fifth is refused. */
  const dial = async (port, xff, more) => { const r = raw(port, 'GET /ws HTTP/1.1\r\nHost: limits.example\r\nOrigin: ' + origin + '\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nX-Forwarded-For: ' + xff + '\r\n' + Object.entries(more).map(([k, t]) => k + ': ' + t + '\r\n').join('') + '\r\n'); await until(() => r.text.includes('\r\n')); return { r, code: r.text.slice(9, 12) }; };
  const five = async (port, f) => { const l = []; for (let i = 1; i <= 5; i++) l.push(await dial(port, ...f(i))); const codes = l.map((d) => d.code).join(); for (const d of l) d.r.s.destroy(); await wait(150); return codes; };
  check('without the setting the two headers count for nothing', (await seven(PORT, (i) => ['198.51.100.1', { ...right, ...v(i) }])) === STOP && (await five(PORT, (i) => ['198.51.100.2', { ...right, ...v(i) }])) === '101,101,101,101,503');
  const root2 = folder('game2'); for (const d of ['server', 'src', 'assets']) folder('game2/' + d);
  writeFileSync(path.join(root2, 'index.html'), '<!doctype html><title>x</title>'); writeFileSync(path.join(root2, 'server', 'hosted.json'), JSON.stringify({ origin, forwarded: true, version: 'edge', edgeKeyHash }));
  const P2 = PORT + 1; Object.assign(process.env, { PORT: String(P2), AGLIT_DATA_DIR: folder('journeys2') }); await start(root2, attach);
  check('with the right key each visitor counts alone, whatever address the proxy in front reports', (await seven(P2, (i) => ['198.51.100.3', { ...right, ...v(i) }])) === ALL && (await five(P2, (i) => ['198.51.100.3', { ...right, ...v(10 + i) }])) === '101,101,101,101,101');
  check('and one visitor stays one, whichever proxy address comes with it', (await seven(P2, (i) => ['198.51.100.' + (10 + i), { ...right, ...v(30) }])) === STOP && (await five(P2, (i) => ['198.51.100.' + (20 + i), { ...right, ...v(31) }])) === '101,101,101,101,503');
  check('a wrong key is not believed: the address of the proxy in front counts', (await seven(P2, (i) => ['198.51.100.40', { 'X-Aglitica-Edge': KEY + 'x', ...v(40 + i) }])) === STOP && (await five(P2, (i) => ['198.51.100.41', { 'X-Aglitica-Edge': 'K'.repeat(48), ...v(50 + i) }])) === '101,101,101,101,503');
  check('nor is a missing key, an empty one or the hash itself', (await seven(P2, (i) => ['198.51.100.42', v(60 + i)])) === STOP && (await seven(P2, (i) => ['198.51.100.43', { 'X-Aglitica-Edge': '', ...v(70 + i) }])) === STOP && (await seven(P2, (i) => ['198.51.100.44', { 'X-Aglitica-Edge': edgeKeyHash, ...v(80 + i) }])) === STOP);
  const none = [await begin(P2, '198.51.100.50', right), await begin(P2, '198.51.100.50', { ...right, 'X-Aglitica-Visitor': 'not an address' }), await begin(P2, '198.51.100.50', { ...right, 'X-Aglitica-Visitor': '203.0.113.90, 203.0.113.91' }), (await dial(P2, '198.51.100.50', right)).code, (await dial(P2, '198.51.100.50', { ...right, 'X-Aglitica-Visitor': '' })).code];
  check('with the right key and no visitor address, nobody is let in under the proxy\'s name', none.join() === '400,400,400,400,400', none.join());
  check('an IPv6 visitor counts by its network, as everywhere', (await five(P2, (i) => ['198.51.100.51', { ...right, 'X-Aglitica-Visitor': '2001:db8:1:2::' + i }])) === '101,101,101,101,503');
  const bad = (cfg) => { try { visitorOf(cfg); return false; } catch { return true; } };
  check('a setting that is not a hash, or stands without the proxy\'s address, stops the start', [{ edgeKeyHash: KEY, forwarded: true }, { edgeKeyHash: edgeKeyHash.toUpperCase(), forwarded: true }, { edgeKeyHash: '', forwarded: true }, { edgeKeyHash: 5, forwarded: true }, { edgeKeyHash }].every(bad) && !bad({ edgeKeyHash, forwarded: true }) && !bad({}));
}

async function files() {
  part('Large files: turns');
  const root = folder('big'); folder('big/assets'); writeFileSync(path.join(root, 'assets', 'big.bin'), Buffer.alloc(24 * 1048576, 1));
  const who = (req) => addrKey(req.headers['x-forwarded-for']), server = http.createServer(staticHandler(root, { ipOf: who, maxSending: 4, perVisitor: 2, waitMs: 400, stallMs: 1500 })), port = await listen(server);
  const deaf = Array.from({ length: 6 }, () => raw(port, 'GET /assets/big.bin HTTP/1.1\r\nHost: x\r\nX-Forwarded-For: 192.0.2.1\r\n\r\n', { read: false })); await wait(100);
  const good = await ask(port, '/assets/big.bin', '192.0.2.2'); check('one visitor who does not read leaves room for the others', good.code === 200 && good.n === 24 * 1048576);
  const five = await Promise.all(Array.from({ length: 5 }, () => ask(port, '/assets/big.bin', '192.0.2.3'))); check('more files than places wait their turn instead of failing', five.filter((r) => r.code === 200).length >= 3 && five.every((r) => [200, 503].includes(r.code)), five.map((r) => r.code).join(' '));
  await wait(2200); const back = await ask(port, '/assets/big.bin', '192.0.2.1'); check('a transfer that stands still is ended and its place comes back', back.code === 200, back.code);
  for (const d of deaf) d.s.destroy(); await shut(server);
}

function addresses() {
  part('Addresses');
  const a = 'fd7a:115c:a1e0::1234:5678', b = 'fd7a:115c:a1e0::9999:1';
  for (const [name, f] of [['addrKey', addrKey], ['addressKey', addressKey]]) {
    check(name + ': devices of one Tailscale network count apart', f(a) !== f(b) && f(a) === f('FD7A:115C:A1E0:0:0:0:1234:5678'), f(a));
    check(name + ': a home network on the internet still counts as one', f('2001:db8:1:2:aa::1') === '2001:db8:1:2::/64' && f('2001:db8:1:2::9') === '2001:db8:1:2::/64' && f('fd7a:115c:a1e1::1') === f('fd7a:115c:a1e1::2'));
  }
}

try { addresses(); await far(); await disk(); await shared(); await files(); await link(); await linkRoom(); await hosted(); } catch (err) { check('ran to the end', false, err.stack); }
rmSync(tmp, { recursive: true, force: true });
console.log('\n' + passed + ' ok, ' + failed + ' failed, ' + ((performance.now() - T0) / 1000).toFixed(1) + ' s');
process.exit(failed ? 1 : 0);
