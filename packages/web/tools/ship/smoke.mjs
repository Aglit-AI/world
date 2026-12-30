// Plays a packed release the way players reach it, before it may become a candidate:
//   node tools/ship/smoke.mjs OUT [port]
// Starts OUT/server/index.mjs on 127.0.0.1 with a throwaway save folder, then checks that it is healthy and reports its
// version, that two players from different addresses land in the same world, and that a saved journey comes back after a
// restart. Every request carries the release's own host and origin and a made-up visitor address, like the hosting
// gateway sends (fetch and the built-in WebSocket always send the real host, so this talks plain HTTP itself).
// Prints one line per check and exits 1 if anything failed. Needs nothing but node.
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { access, mkdtemp, readFile, rm } from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [outArg, portArg] = process.argv.slice(2);
if (!outArg) { console.error('Say which packed release to play.'); process.exit(1); }
const out = path.resolve(outArg), PORT = Number(portArg || 8797);
const cfg = JSON.parse(await readFile(path.join(out, 'server', 'hosted.json'), 'utf8')), ORIGIN = cfg.origin, HOST = new URL(ORIGIN).host;
const { HEROES, GAME } = await import(pathToFileURL(path.join(out, 'src', 'worlds/dwamptopia/content/data.js')).href);
const { PROTOCOL, NET } = await import(pathToFileURL(path.join(out, 'src', 'net', 'protocol.js')).href);
let failed = 0;
const check = (name, ok, more = '') => { if (!ok) failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); return !!ok; };
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 5000) { const end = Date.now() + ms; for (;;) { const v = await fn(); if (v) return v; if (Date.now() > end) return null; await wait(50); } }

/** One HTTP request to the server as the gateway would forward it. Resolves { status, ok, headers, text, json() }. */
function ask(method, at, ip, { cookie, body, origin = ORIGIN } = {}) {
  const data = body !== undefined ? JSON.stringify(body) : null;
  const headers = { Host: HOST, 'X-Forwarded-For': ip, ...(origin ? { Origin: origin, 'Sec-Fetch-Site': origin === ORIGIN ? 'same-origin' : 'cross-site' } : {}),
    ...(cookie ? { Cookie: cookie } : {}), ...(data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {}) };
  return new Promise((ok, no) => {
    const q = http.request({ host: '127.0.0.1', port: PORT, method, path: at, headers, timeout: 8000 }, (r) => {
      const parts = []; r.on('data', (c) => parts.push(c));
      r.on('end', () => { const text = Buffer.concat(parts).toString('utf8'); ok({ status: r.statusCode, ok: r.statusCode < 300, headers: r.headers, text, json: () => JSON.parse(text) }); });
    });
    q.on('timeout', () => q.destroy(new Error('no answer')));
    q.on('error', no);
    q.end(data || undefined);
  });
}

/** A minimal WebSocket client (text frames only), enough to play the join handshake. */
function connect(ip, onText) {
  return new Promise((ok) => {
    const q = http.request({ host: '127.0.0.1', port: PORT, path: NET.PATH, timeout: 6000, headers: {
      Host: HOST, Origin: ORIGIN, 'X-Forwarded-For': ip, Connection: 'Upgrade', Upgrade: 'websocket',
      'Sec-WebSocket-Version': '13', 'Sec-WebSocket-Key': randomBytes(16).toString('base64') } });
    q.on('response', (r) => { r.resume(); ok({ refused: r.statusCode }); });
    q.on('timeout', () => { q.destroy(); ok({ refused: 'timeout' }); });
    q.on('error', (e) => ok({ refused: e.code || 'error' }));
    q.on('upgrade', (_r, sock, head) => {
      q.setTimeout(0); sock.setTimeout(0);
      let buf = head || Buffer.alloc(0);
      const frame = (op, payload) => {
        const n = payload.length, mask = randomBytes(4);
        const top = n < 126 ? Buffer.from([0x80 | op, 0x80 | n]) : n < 65536 ? Buffer.from([0x80 | op, 0xfe, n >> 8, n & 255])
          : Buffer.concat([Buffer.from([0x80 | op, 0xff]), (() => { const b = Buffer.alloc(8); b.writeBigUInt64BE(BigInt(n)); return b; })()]);
        const body = Buffer.from(payload); for (let i = 0; i < n; i++) body[i] ^= mask[i & 3];
        if (!sock.destroyed) sock.write(Buffer.concat([top, mask, body]));
      };
      sock.on('data', (c) => {
        buf = Buffer.concat([buf, c]);
        for (;;) {
          if (buf.length < 2) return;
          const op = buf[0] & 15; let n = buf[1] & 127, at = 2;
          if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); at = 4; }
          else if (n === 127) { if (buf.length < 10) return; n = Number(buf.readBigUInt64BE(2)); at = 10; }
          if (buf.length < at + n) return;
          const payload = buf.subarray(at, at + n); buf = buf.subarray(at + n);
          if (op === 1) onText(payload.toString('utf8'));
          else if (op === 9) frame(10, payload);
          else if (op === 8) { sock.end(); return; }
        }
      });
      sock.on('error', () => {});
      ok({ send: (obj) => frame(1, Buffer.from(JSON.stringify(obj))), close: () => { frame(8, Buffer.alloc(0)); sock.end(); } });
    });
    q.end();
  });
}

const data = await mkdtemp(path.join(os.tmpdir(), 'aglitica-smoke-'));
let child = null;
function start() {
  // only the variables the server needs: no voice link, no keys from the caller's environment
  child = spawn(process.execPath, [path.join(out, 'server', 'index.mjs')], {
    cwd: out, stdio: ['ignore', 'ignore', 'inherit'],
    env: { PATH: process.env.PATH || '/usr/bin:/bin', HOME: data, PORT: String(PORT), AGLIT_DATA_DIR: data },
  });
  return until(async () => { try { const r = await ask('GET', '/health', '203.0.113.9', { origin: null }); return r.ok ? r.json() : null; } catch { return null; } }, 15000);
}
async function stop() {
  if (!child || child.exitCode !== null) return;
  const done = new Promise((ok) => child.once('exit', ok)); child.kill('SIGTERM');
  await Promise.race([done, wait(5000)]); if (child.exitCode === null) child.kill('SIGKILL');
}

try {
  console.log('\nThe server');
  const h = await start();
  check('answers /health', h && h.ok === true, JSON.stringify(h));
  check('reports the packed version', h && cfg.version && h.version === cfg.version, h && h.version);
  const page = await ask('GET', '/', '203.0.113.9', { origin: null });
  check('serves the game page', page.ok && /<html/i.test(page.text), page.status);

  console.log('\nPlaying together');
  const hero = (id) => ({ id, lv: 1, w: [HEROES[id].startWeapon, 1], c: null, s: null, sk: 1, ul: 1 });
  const player = async (name, ip, extra = {}) => {
    const log = [];
    let settle;
    const answered = new Promise((ok) => { settle = ok; });
    const link = await connect(ip, (text) => { let m; try { m = JSON.parse(text); } catch { return; } log.push(m); if (m.t === 'welcome' || m.t === 'no') settle(m); });
    if (link.refused) return { log, t: 'refused ' + link.refused };
    link.send({ v: PROTOCOL, name, prof: [hero('sorrel')], open: [], hero: 'sorrel', x: -18, z: 312, ...extra });
    const m = await Promise.race([answered, wait(6000).then(() => ({ t: 'silent' }))]);
    return { link, log, ...m };
  };
  // making a room and joining it by its code are the two doors every protocol version has kept
  const a = await player('Smoke One', '203.0.113.1', { t: 'make' });
  check('a first player enters a world', a.t === 'welcome' && a.room, a.t);
  const b = await player('Smoke Two', '203.0.113.2', { t: 'join', room: a.room });
  check('a second player from another address joins the same world', b.t === 'welcome' && b.room === a.room, b.t + ' ' + (b.room === a.room));
  const sawB = await until(() => a.log.find((m) => m.t === 'in' && m.p === b.you), 4000);
  check('the first player sees the second arrive', !!sawB);
  for (const p of [a, b]) try { p.link.send({ t: 'leave' }); p.link.close(); } catch {}

  console.log('\nSaved journeys');
  // a version from before saved journeys reached main has none to break; once the store is packed, every check counts
  if (!(await access(path.join(out, 'server', 'store.mjs')).then(() => true, () => false))) {
    console.log('  --    this version keeps no journeys on the server');
  } else {
    const ip = '203.0.113.3', started = await ask('POST', '/save/start', ip, { body: {} });
    const set = [].concat(started.headers['set-cookie'] || []).join('; '), key = /__Host-aglitica=([A-Za-z0-9_-]{43})/.exec(set);
    check('a new journey gets its private key', started.ok && key, started.status);
    const cookie = key ? '__Host-aglitica=' + key[1] : '';
    // a brand-new game made by the packed game code itself, so the journey is one this version really writes
    const core = await import(pathToFileURL(path.join(out, 'src', 'core.js')).href);
    core.newGame();
    const save = core.serialize();
    const put = await ask('PUT', '/save', ip, { cookie, body: { base: 0, body: { v: 1, save } } });
    const wrote = put.ok ? put.json() : {};
    check('the journey is kept', put.ok && wrote.rev === 1, put.status);
    const again = (await ask('PUT', '/save', ip, { cookie, body: { base: 1, body: { v: 1, save } } })).status;
    check('saving again at once is slowed down', again === 429, again);
    const foreign = (await ask('GET', '/save', ip, { cookie, origin: 'https://elsewhere.example' })).status;
    check('a page from another origin cannot read it', foreign === 403, foreign);
    await stop();
    const h2 = await start();
    check('the server comes back after a restart', h2 && h2.ok === true);
    const got = await ask('GET', '/save', ip, { cookie });
    const back = got.ok ? got.json() : {};
    check('the journey comes back the same', got.ok && back.rev === 1 && back.body && JSON.stringify(back.body.save) === JSON.stringify(save), got.status);
    const none = (await ask('GET', '/save', ip)).status;
    check('without the key there is nothing to read', none === 404, none);
  }
} catch (e) {
  check('the smoke run finished', false, String(e && e.message || e));
} finally {
  await stop();
  await rm(data, { recursive: true, force: true });
}
console.log(failed ? '\n' + failed + ' failed' : '\nall ok');
process.exit(failed ? 1 : 0);
