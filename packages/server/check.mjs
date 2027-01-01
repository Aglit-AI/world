// World server — check.mjs:  node server/check.mjs [port]
// Starts the real server and plays against it with scripted clients (Node's own WebSocket, an independent implementation) and with hand-made
// bad bytes. Prints one line per check, bandwidth, and exits 1 if anything failed. Takes well under a minute.
import net from 'node:net';
import http from 'node:http';
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { serve, attach } from './index.mjs';
import { staticHandler } from './static.mjs';
import { heightAt, hashStr } from '#game/core.js';
import { CAMP_MAP, WAYPOINT_MAP, HERO_IDS, WEAPONS, HEROES, BOSSES, ENEMIES } from '#game/worlds/dwamptopia/content/data.js';
import { PROTOCOL, NET, HIT_KINDS, ENEMY_STATES, EF, PF, PLAYER_STATES, LIFT_TIME, NO_TARGET, encodeState, decodeSnapshot } from '#game/net/protocol.js';
import { MOVE } from './rules.mjs';
import { healing } from './healchecks.mjs';
import { healerChecks } from './healerchecks.mjs';
import { duelling } from './duelchecks.mjs';

const PORT = Number(process.argv[2] || 8781), HOST = '127.0.0.1:' + PORT, T0 = performance.now();
let failed = 0, passed = 0;
const check = (name, ok, more = '') => { ok ? passed++ : failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); return !!ok; };
const part = (name) => console.log('\n' + name + '  (' + ((performance.now() - T0) / 1000).toFixed(1) + ' s)');
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 3000) { const end = performance.now() + ms; for (;;) { const v = fn(); if (v) return v; if (performance.now() > end) return null; await wait(15); } }

const s = await serve({ accountOf: req => req.socket.remotePort, chatCheck: () => () => true, port: PORT }), hub = s.coop.hub;
console.log('server on ' + s.urls[0] + ' pid ' + process.pid);

// ---- a scripted player ----------------------------------------------------------------------------------------------------
const hero = (id, lv = 1, w = HEROES[id].startWeapon, wl = 1) => ({ id, lv, w: [w, wl], c: null, s: null, sk: 1, ul: 1 });
class Bot {
  constructor(name, over = {}) {
    Object.assign(this, { name, log: [], x: 0, y: 0, z: 0, yaw: 0, speed: 0, flags: PF.GROUNDED, state: 0, hero: 0, hp: 1, seq: 0, mobs: new Map(), sims: new Map(), others: new Map(), snaps: 0, inB: 0, outB: 0, code: null, silent: false, r: 0, slow: false,
      prof: [hero('sorrel'), hero('niv')], open: [], ...over });
  }
  dial() {
    this.ws = new WebSocket('ws://' + HOST + '/ws', { headers: { Origin: 'http://' + HOST } });
    this.ws.binaryType = 'arraybuffer'; this.code = null;
    this.ws.onmessage = (e) => this.hear(e.data);
    this.ws.onclose = (e) => { this.code = e.code; clearInterval(this.beat); };
    return new Promise((ok, no) => { this.ws.onopen = ok; this.ws.onerror = () => no(new Error('refused')); });
  }
  send(m) { if (this.ws.readyState !== 1) return; const d = m instanceof ArrayBuffer ? m : JSON.stringify(m); this.outB += (typeof d === 'string' ? d.length : d.byteLength) + 6; this.ws.send(d); }
  hear(d) {
    this.inB += (typeof d === 'string' ? Buffer.byteLength(d) : d.byteLength) + ((typeof d === 'string' ? d.length : d.byteLength) > 125 ? 4 : 2);
    if (typeof d !== 'string') {
      const snap = decodeSnapshot(d); this.snaps++; this.others = new Map(snap.players.map((p) => [p.slot, p])); this.ack = snap.ack;
      for (const e of snap.enemies) { const m = this.mobs.get(e.id); if (m) Object.assign(m, { x: e.x, y: e.y, z: e.z, s: e.state, f: e.flags }); }
      return;
    }
    const m = JSON.parse(d); this.log.push(m);
    for (const q of [m, ...(m.owed || [])]) if (q.r > this.r) this.r = q.r;
    if (m.t === 'welcome') { this.me = m.you; this.seat = m.seat; this.room = m.room; [this.x, this.y, this.z] = m.at; this.mobs.clear(); this.sims.clear(); }
    if (m.t === 'mob') { this.sims.set(m.g, m.sim); for (const r of m.l) this.mobs.set(r.i, { ...r, g: m.g }); }
    if (m.t === 'sim') { this.sims.set(m.g, m.p); if (m.l) for (const r of m.l) this.mobs.set(r.i, { ...r, g: m.g }); }
    if (m.t === 'gone') { if (m.e) this.mobs.delete(m.e); else { this.sims.delete(m.g); for (const [i, e] of this.mobs) if (e.g === m.g) this.mobs.delete(i); } }
    if (m.t === 'h') for (const r of m.l) { const e = this.mobs.get(r[0]); if (e) { e.hp = r[9]; e.sh = r[10]; } }
    if (m.t === 'hp') for (const r of m.l) { const e = this.mobs.get(r[0]); if (e) { e.hp = r[1]; e.sh = r[2]; e.mh = r[3]; } }
    if (m.t === 'kill') this.mobs.delete(m.e);
    if (m.t === 'fix') { this.x = m.x; this.y = m.y; this.z = m.z; }
  }
  got(t, f = () => true) { return this.log.find((m) => m.t === t && f(m)); }
  async enter(msg) {
    await this.dial();
    this.send({ v: PROTOCOL, chatOn: true, name: this.name, prof: this.prof, open: this.open, hero: 'sorrel', x: -18, z: 312, ...msg });
    const r = await until(() => this.got('welcome') || this.got('no'));
    if (r && r.t === 'welcome') this.live();
    return r;
  }
  live() { clearInterval(this.beat); this.beat = setInterval(() => this.step(), 1000 / NET.TICK_HZ); this.step(); }
  step() {
    if (this.silent) return;
    if (this.path) this.path(this);
    const enemies = [];
    for (const [id, e] of this.mobs) {
      if (this.sims.get(e.g) !== this.me) continue;
      if (e.x === undefined) { const c = CAMP_MAP[e.g], a = (hashStr(e.g) % 6) + e.n * 1.7; e.x = c.x + Math.sin(a) * 6; e.z = c.z + Math.cos(a) * 6; e.y = heightAt(e.x, e.z); }
      if (this.roam) { const t = performance.now() / 900 + id; e.x += Math.sin(t) * 0.2; e.z += Math.cos(t) * 0.2; e.y = heightAt(e.x, e.z); e.w = t % 3; }
      if (e.s === ENEMY_STATES.indexOf('dormant') || e.s === ENEMY_STATES.indexOf('intro')) continue;
      enemies.push({ id, x: e.x, y: e.y, z: e.z, yaw: e.w || 0, state: e.want || 1, flags: EF.AGGRO, target: this.me });
    }
    this.send(encodeState({ seq: ++this.seq, x: this.x, y: this.y, z: this.z, yaw: this.yaw, speed: this.speed, state: this.state, hero: this.hero, flags: this.flags, hp: this.hp, enemies }));
  }
  tp(x, z, why = 'lamp', more) { this.x = x; this.z = z; this.y = Math.max(heightAt(x, z), -1); this.send({ t: 'tp', why, x, z, ...more }); }
  /** Stand somewhere at once, without a jump: the walk there is not what is being checked. */
  put(x, z) { const p = hub.rooms.get(this.room).players[this.me]; this.x = p.x = x; this.z = p.z = z; this.y = p.y = Math.max(heightAt(x, z), -1); p.safes = [{ x, z }]; }
  lamp(id) { const w = WAYPOINT_MAP[id]; this.tp(w.x + 2, w.z + 1); }
  act(k, h = 0, i = 0) { this.send({ t: 'act', k, i, h, y: 0 }); }
  hit(e, amount, kind = 'skill', o = {}) { this.send({ t: 'hit', l: [[e, HIT_KINDS.indexOf(kind), o.h || 0, o.el === undefined ? 1 : o.el, amount, o.f || 0, o.aura === undefined ? 1 : o.aura, 10, -1]] }); }
  bye() { this.send({ t: 'leave' }); }
  drop() { clearInterval(this.beat); this.ws.close(3000); }
}
const circle = (cx, cz, r, ph) => (b) => { const t = performance.now() / 1000 * (7 / r) + ph; b.x = cx + Math.sin(t) * r; b.z = cz + Math.cos(t) * r; b.y = heightAt(b.x, b.z); b.yaw = t % 3; b.speed = 7; };

// ---- raw bytes -------------------------------------------------------------------------------------------------------------
const rawHead = (h = {}) => { const all = { Host: HOST, Upgrade: 'websocket', Connection: 'Upgrade', 'Sec-WebSocket-Version': '13', 'Sec-WebSocket-Key': 'dGhlIHNhbXBsZSBub25jZQ==', Origin: 'http://' + HOST, ...h };
  return 'GET ' + (h.path || '/ws') + ' HTTP/1.1\r\n' + Object.entries(all).filter(([k, v]) => k !== 'path' && v !== null).map(([k, v]) => k + ': ' + v).join('\r\n') + '\r\n\r\n'; };
/** One HTTP exchange or one socket, everything it answered. Resolves when the server hangs up or after ms. */
function raw(bytes, ms = 400, keep = false, port = PORT) {
  return new Promise((ok) => {
    const c = net.connect(port, '127.0.0.1'), got = [];
    const end = () => { const b = Buffer.concat(got), at = b.indexOf('\r\n\r\n'); if (!keep) c.destroy(); ok({ head: b.toString('latin1', 0, at < 0 ? b.length : at), body: at < 0 ? Buffer.alloc(0) : b.subarray(at + 4), shut, c }); };
    let shut = false;
    c.on('data', (d) => got.push(d)); c.on('error', () => {}); c.on('close', () => { shut = true; end(); });
    c.on('connect', () => { for (const b of [].concat(bytes)) c.write(b); });
    setTimeout(end, ms);
  });
}
/** A client frame. o: fin, rsv, mask (false = none), len (lie about the length: [byte, ...extended]) */
function frame(op, body = '', o = {}) {
  body = Buffer.from(body); const n = body.length, m = Buffer.from([1, 2, 3, 4]), masked = o.mask !== false;
  const len = o.len || (n < 126 ? [n] : n < 65536 ? [126, n >> 8, n & 255] : [127, 0, 0, 0, 0, (n >>> 24) & 255, (n >> 16) & 255, (n >> 8) & 255, n & 255]);
  const head = Buffer.from([(o.fin === false ? 0 : 128) | (o.rsv || 0) | op, len[0] | (masked ? 128 : 0), ...len.slice(1)]);
  return Buffer.concat([head, masked ? m : Buffer.alloc(0), masked ? Buffer.from(body.map((v, i) => v ^ m[i & 3])) : body]);
}
/** Close code in what a raw connection received (0 = none). */
function closeCode(body) {
  for (let i = 0; i + 1 < body.length;) { const op = body[i] & 15; let n = body[i + 1], o = i + 2; if (n === 126) { n = body.readUInt16BE(o); o += 2; } if (op === 8) return n >= 2 ? body.readUInt16BE(o) : 1005; i = o + n; }
  return 0;
}
const get = (p, method = 'GET') => raw(method + ' ' + p + ' HTTP/1.1\r\nHost: ' + HOST + '\r\nConnection: close\r\n\r\n', 3000);

try {
  // =============================================================================================================================
  part('Files');
  for (const [p, type] of [['/', 'text/html'], ['/index.html?x=1', 'text/html'], ['/src/main.js', 'text/javascript'], ['/src/net/protocol.js', 'text/javascript'], ['/src/ui.css', 'text/css'], ['/assets/anime/world/world.json', 'application/json']]) {
    const r = await get(p); check('serves ' + p, r.head.startsWith('HTTP/1.1 200') && r.head.includes(type) && r.body.length > 100, r.body.length + ' bytes');
  }
  const secret = ['/server/index.mjs', '/tools/serve.py', '/package.json', '/CONTRACT.md', '/.git/config', '/src/.hidden.js', '/src/../package.json', '/src/%2e%2e/package.json', '/src/..%2f..%2fdumpdata.mjs', '/../../../../etc/passwd', '/src/%2e%2e%2f%2e%2e%2f%2e%2e%2fetc%2fpasswd',
    '/src/..\\..\\package.json', '//etc/passwd', '/src/main.js%00.png', '/src/%ZZ.js', '/src', '/src/', '/assets/../server/rooms.mjs', '/SERVER/index.mjs', '/src/characters/tools/drive.js', '/src/characters/tools/glb.mjs', '/%73erver/index.mjs', 'http://evil/src/../package.json', '/src/main.js/../../package.json'];
  const leaks = []; for (const p of secret) { const r = await get(p); if (!/^HTTP\/1\.1 40[04]/.test(r.head)) leaks.push(p + ' ' + r.head.split('\r\n')[0]); }
  check('refuses ' + secret.length + ' paths outside the game or inside its private folders', !leaks.length, leaks.join(' | '));
  check('refuses writing', (await get('/index.html', 'POST')).head.startsWith('HTTP/1.1 405'));
  {
    const dir = mkdtempSync(path.join(tmpdir(), 'aw-')); mkdirSync(path.join(dir, 'g/src'), { recursive: true });
    writeFileSync(path.join(dir, 'secret.js'), 'x'); writeFileSync(path.join(dir, 'g/src/ok.js'), 'x'); symlinkSync(path.join(dir, 'secret.js'), path.join(dir, 'g/src/link.js'));
    const h = http.createServer(staticHandler(path.join(dir, 'g'))); await new Promise((ok) => h.listen(0, '127.0.0.1', ok));
    const st = async (p) => { const r = await fetch('http://127.0.0.1:' + h.address().port + p); await r.arrayBuffer(); return r.status; };
    check('does not follow a link out of the game folder', (await st('/src/ok.js')) === 200 && (await st('/src/link.js')) === 404);
    h.closeAllConnections(); h.close(); rmSync(dir, { recursive: true });
  }

  {
    const r = await fetch('http://' + HOST + '/auth/status?x=1'), j = await r.json();
    check('says that there is no sign-in here, so a friend on another device gets past the title', r.status === 200 && r.headers.get('content-type') === 'application/json' && j.preview === true && j.available === false);
  }

  part('Who may connect');
  {
    const h = http.createServer(), told = [], c = attach(h, { hosts: ['Game.example'], maxPerIp: 1, notice: (t) => told.push(t), ipOf: (q) => String(q.headers['x-forwarded-for'] || '').split(',').pop().trim() });
    await new Promise((ok) => h.listen(0, '127.0.0.1', ok)); const port = h.address().port;
    const as = async (name, from) => (await raw(rawHead({ Host: name, Origin: 'https://' + name, 'X-Forwarded-For': from }), 250, true, port)).head;
    const a = await as('game.example', '9.9.9.9, 10.0.0.5'), b = await as('game.example', '9.9.9.8, 10.0.0.5'), d = await as('game.example', '10.0.0.6'), e = await as('other.example', '10.0.0.7'); await as('other.example', '10.0.0.7');
    check('a further host name can be allowed; an unknown one is refused with one hint in the log', a.includes('101') && e.includes('403') && told.length === 1 && told[0].includes('--host') && !told[0].includes('other'));
    check('behind a trusted proxy limits count per player', b.includes('503') && d.includes('101')); c.close(); h.closeAllConnections(); h.close();
  }
  const up = async (h) => (await raw(rawHead(h), 250)).head.split('\r\n')[0];
  check('the page itself', (await up({})).includes('101'));
  check('accept key is the RFC example', (await raw(rawHead(), 200)).head.includes('s3pPLMBiTxaQ9kYGzzhZRbK+xOo='));
  const wrong = [{ Origin: 'http://evil.example' }, { Origin: null }, { Origin: 'null' }, { Origin: 'http://127.0.0.1:9999' }, { Origin: 'http://127.0.0.1.evil.example:' + PORT }, { Origin: 'http://' + HOST + '@evil.example' }, { Origin: 'http://' + HOST + '/x' },
    { Origin: 'http://evil.example:' + PORT, Host: 'evil.example:' + PORT }, { Origin: 'file://' }];
  const bad403 = []; for (const h of wrong) { const r = await up(h); if (!r.includes('403')) bad403.push(JSON.stringify(h) + r); }
  check(wrong.length + ' wrong origins or host names are refused', !bad403.length, bad403.join(' | '));
  { const p = await up({ path: '/other' }), v = await up({ 'Sec-WebSocket-Version': '8' }), k = await up({ 'Sec-WebSocket-Key': 'short' });
    check('other sockets paths, versions and keys are refused', p.includes('404') && v.includes('426') && k.includes('400'), [p, v, k].join(' | ')); }

  part('Broken frames');
  const ws = async (...f) => { const r = await raw([rawHead(), ...f], 250); return closeCode(r.body); };
  const cases = [['unmasked frame', 1002, frame(1, '{}', { mask: false })], ['reserved bit', 1002, frame(1, '{}', { rsv: 64 })], ['unknown opcode', 1002, frame(3, 'x')], ['long ping', 1002, frame(9, 'x'.repeat(126))], ['split ping', 1002, frame(9, 'x', { fin: false })],
    ['continuation of nothing', 1002, frame(0, 'x')], ['new message inside another', 1002, frame(1, 'a', { fin: false }), frame(1, 'b')], ['length not minimal', 1002, frame(1, 'ab', { len: [126, 0, 2] })], ['oversized message', 1009, frame(1, 'x'.repeat(NET.MAX_MESSAGE + 1))],
    ['8 EiB announced', 1009, frame(1, '', { len: [127, 0x7f, 255, 255, 255, 255, 255, 255, 255] })], ['oversized in pieces', 1009, frame(1, 'x'.repeat(6000), { fin: false }), frame(0, 'x'.repeat(6000))], ['bad UTF-8', 1007, frame(1, Buffer.from([0xc3, 0x28]))],
    ['one-byte close', 1002, frame(8, 'x')], ['illegal close code', 1002, frame(8, Buffer.from([3, 237]))], ['endless empty fragments', 1008, frame(1, '', { fin: false }), ...Array.from({ length: 70 }, () => frame(0, '', { fin: false }))], ['polite close', 1000, frame(8, Buffer.from([3, 232]))]];
  for (const [name, code, ...f] of cases) { const c = await ws(...f); check(name + ' -> ' + code, c === code, c === code ? '' : 'got ' + c); }
  {
    const msg = Buffer.from(JSON.stringify({ t: 'join', v: PROTOCOL, room: 'BCDFGH', name: 'é', prof: [hero('sorrel')] })), i = msg.indexOf(0xc3) + 1;     // cut in the middle of a character, a ping between, byte by byte
    const all = Buffer.concat([rawHead(), frame(1, msg.subarray(0, i), { fin: false }), frame(9, 'hi'), frame(0, msg.subarray(i))].map((x) => Buffer.from(x)));
    const r = await raw([...all].map((v) => Buffer.from([v])), 500);
    check('fragments, a ping between them and single-byte arrival work', r.body.includes('No room has that code') && r.body.includes(Buffer.from([0x8a, 2, 0x68, 0x69])));
  }

  // =============================================================================================================================
  part('Two players');
  const A = new Bot('  Ada\u202e\u0000<b>  '), B = new Bot('Ada <b>');
  // Do not queue spawn coordinates while the two starting positions are being arranged.
  A.silent = B.silent = true;
  const wa = await A.enter({ t: 'make', pass: 'lamp oil', clock: { h: 23, d: 4 } });
  check('opens a room', wa && /^[A-Z]{8}$/.test(wa.room) && wa.you === 0 && wa.lock === 1, wa && wa.room);
  const X = new Bot('X'); const no1 = await X.enter({ t: 'join', room: wa.room }); X.ws.close();
  const Y = new Bot('Y'); const no2 = await Y.enter({ t: 'join', room: 'ZZZZZZ' }); Y.ws.close();
  const S0 = new Bot('S'); const no0 = await S0.enter({ t: 'make', pass: '   ' }); S0.ws.close();
  check('a password of blanks is not taken for one', no0.t === 'no' && no0.code === 'pass' && hub.rooms.size === 1);
  check('needs the password and a real code', no1.code === 'pass' && no2.code === 'room');
  const V = new Bot('V'); const no3 = await V.enter({ t: 'join', room: wa.room, v: 99 }); V.ws.close();
  check('another version is told to reload', no3.code === 'version');
  const wb = await B.enter({ t: 'join', room: wa.room.slice(0, 3).toLowerCase() + ' ' + wa.room.slice(3), pass: 'lamp oil' });
  check('second player joins with a hand-typed code', wb && wb.t === 'welcome' && wb.you === 1 && wb.players.length === 2);
  check('invalid names receive unique guest handles', wa.players[0].n === 'Warden#TRAV' && wb.players[1].n === 'Warden2#TRAV', wb.players.map((p) => p.n).join(' / '));
  // Exercise the rollover after both have joined, even on a slow host.
  check('room starts on day four', wa.env.d === 4 && wb.env.d === 4);
  hub.rooms.get(A.room).hours = 23.999;
  // Keep the entire loop clear of the village walls, regardless of starting angle.
  A.path = circle(-20, 316, 5, 0); B.path = circle(-20, 316, 5, 2);
  // Start on the circle instead of teleporting from spawn on the first movement packet.
  for (const b of [A, B]) { b.path(b); b.put(b.x, b.z); b.silent = false; b.step(); }
  await wait(900);
  const seen = B.others.get(0);
  check('they see each other move', seen && A.others.get(1) && Math.hypot(seen.x - A.x, seen.z - A.z) < 3 && !A.got('fix') && !B.got('fix'), (seen ? 'position ' + Math.hypot(seen.x - A.x, seen.z - A.z).toFixed(2) + ' m behind' : 'B does not see A') + (A.others.get(1) ? '' : ', A does not see B') + [A, B].map((b, i) => { const f = b.got('fix'); return f ? ', ' + 'AB'[i] + ' was put back: ' + JSON.stringify(f) : ''; }).join(''));
  A.send({ t: 'chat', m: ' <img src=x onerror=alert(1)>\n\u0007hi ' }); B.send({ t: 'emote', id: 'lantern' }); A.send({ t: 'ping', c: 5 }); A.act('normal');
  await until(() => B.got('chat') && A.got('emote') && A.got('pong') && B.got('act'));
  check('chat, gestures, actions and clock pass through', B.got('chat').m === '<img src=x onerror=alert(1)> hi' && A.got('emote').id === 'lantern' && A.got('pong').c === 5 && B.got('act').k === 'normal');
  check('the clock rolls over to a new day for both', !!(await until(() => A.got('env', (m) => m.d === 5) && B.got('env', (m) => m.d === 5), 4000)) && Object.keys(wa.env.w).length === 6);

  part('One monster, two heroes');
  const camp = CAMP_MAP.c_meadow_1;
  A.path = B.path = null; for (const b of [A, B]) { b.lamp('wl_meadow'); await wait(60); b.put(camp.x - 1, camp.z + 1); }
  await until(() => A.sims.has(camp.id) && B.sims.has(camp.id) && [...A.mobs.values()].every((e) => e.x !== undefined));
  const camped = (b) => [...b.mobs.values()].filter((e) => e.g === camp.id).length;
  check('the camp appears for both, one of them moves it', camped(A) === 3 && camped(B) === 3 && A.sims.get(camp.id) === B.sims.get(camp.id) && A.sims.get(camp.id) >= 0, 'moved by player ' + A.sims.get(camp.id));
  await until(() => [...B.mobs.values()].every((e) => e.x !== undefined));
  const same = () => [...A.mobs].every(([i, e]) => { const o = B.mobs.get(i); return o && Math.hypot(o.x - e.x, o.z - e.z) < 0.1 && o.hp === e.hp; });
  check('both know the same monsters at the same places', await until(same));
  const id = [...A.mobs.values()].find((e) => e.g === camp.id).i, hp0 = A.mobs.get(id).hp;
  A.hit(id, 40); await until(() => hub.troubles.get('hit unannounced'));
  check('a hit without the action that causes it is refused', A.mobs.get(id).hp === hp0 && hub.troubles.get('hit unannounced') === 1);
  const full1 = A.mobs.get(id).hp; A.act('skill'); B.act('skill'); await wait(60); A.hit(id, 60, 'skill', { f: 2 }); await until(() => B.got('h') && A.got('h'));
  check('damage reaches both', A.mobs.get(id).hp === full1 - 60 && B.mobs.get(id).hp === full1 - 60, full1 + ' -> ' + B.mobs.get(id).hp + ' ' + JSON.stringify([...hub.troubles]));
  const row = B.got('h').l[0]; check('others learn who, what and the aura left behind', row[1] === 0 && row[2] === 3 && row[4] === 60 && row[6] === 1);
  const told = A.got('h').l[0]; check('everybody is told the same push for a heavy blow, once', row[11] > 2 && row[12] > 0 && told[11] === row[11] && told[12] === row[12], row[11] + ' m/s, up ' + row[12]);
  for (let i = 0; i < 12 && B.mobs.has(id); i++) { B.hit(id, 60); await wait(120); }
  const kill = await until(() => A.got('kill') && B.got('kill'));
  check('it dies once and both are credited', kill && kill.who.sort().join() === '0,1' && kill.by === 1 && A.log.filter((m) => m.t === 'kill').length === 1);

  part('Taking over');
  const simmer = A.sims.get(camp.id) === A.me ? A : B, other = simmer === A ? B : A;
  const id2 = [...other.mobs.values()].find((e) => e.g === camp.id).i, at = { ...simmer.mobs.get(id2) };
  simmer.silent = true;
  const took = await until(() => other.sims.get(camp.id) === other.me, 4000);
  const handed = other.log.filter((m) => m.t === 'sim' && m.g === camp.id && m.p === other.me && m.l).pop();
  check('a silent client loses its monsters to the other', took && handed.l.some((r) => r.i === id2 && Math.hypot(r.x - at.x, r.z - at.z) < 0.1 && r.hp === at.hp), handed && handed.l.length + ' monsters with position and HP');
  simmer.silent = false; await wait(200);
  other.flags |= PF.AWAY; check('so does a hidden tab', await until(() => simmer.sims.get(camp.id) === simmer.me)); other.flags &= ~PF.AWAY;
  // the one who moves them hits one, then the line drops; the other finishes it: the reward waits
  simmer.put(at.x - 1, at.z); // Start within melee range after the simulation changes hands.
  simmer.act('charged'); await wait(50); simmer.hit(id2, 30, 'charged', { el: 0 });
  check('a charged blow at arm\'s length lands', await until(() => other.mobs.get(id2).hp < at.hp));
  const seat = simmer.seat, slot = simmer.me; simmer.drop();
  check('leaving hands them over', await until(() => other.sims.get(camp.id) === other.me && other.got('idle', (m) => m.p === slot && m.on === 1)));
  other.act('ult'); await wait(50);
  for (let i = 0; i < 14 && other.mobs.has(id2); i++) { other.hit(id2, 60, 'ult'); await wait(100); }
  check('the fight goes on without the other player', !other.mobs.has(id2));

  part('Coming back');
  simmer.log = [];
  await simmer.dial(); simmer.send({ t: 'back', v: PROTOCOL, room: simmer.room, seat });
  const again = await until(() => simmer.got('welcome')); simmer.live();
  check('same seat, same place', again && again.you === slot && again.players.length === 2 && Math.hypot(again.at[0] - simmer.x, again.at[2] - simmer.z) < 1);
  const kills = again ? again.owed.filter((m) => m.t === 'kill') : [];
  check('rewards nobody confirmed are sent again, the one earned while away too', kills.length === 2 && kills[1].e === id2 && kills[1].who.includes(slot) && kills[0].r < kills[1].r);
  simmer.send({ t: 'ping', c: 1, r: simmer.r }); await until(() => simmer.got('pong')); check('and are forgotten once confirmed', hub.rooms.get(simmer.room).players[slot].owed.length === 0);
  check('the others are told', await until(() => other.got('idle', (m) => m.p === slot && m.on === 0)));
  const thief = new Bot('T'); await thief.dial(); thief.send({ t: 'back', v: PROTOCOL, room: simmer.room, seat: 'x'.repeat(22) });
  check('a wrong seat key is refused', (await until(() => thief.got('no'))).code === 'seat'); thief.ws.close();
  simmer.drop(); await until(() => other.log.filter((m) => m.t === 'idle' && m.on === 1).length === 2);
  hub.rooms.get(simmer.room).players[slot].lostAt -= NET.SEAT_HOLD_MS;          // a minute passes
  check('after 60 s the seat is free', await until(() => other.got('out', (m) => m.p === slot && m.why === 'lost')) && hub.rooms.get(simmer.room).players[slot] === null);

  part('Bad lines');
  const C = other, room = hub.rooms.get(C.room), P = room.players[C.me];
  {
    const link = P.link, heat = link.heat; C.silent = true; await wait(80); C.flags = PF.GROUNDED;
    for (let i = 0; i < 400; i++) { C.x += 0.05; C.silent = false; C.step(); C.silent = true; }     // half a minute of positions in one heap
    await wait(400); check('positions that piled up behind a stall are no offence, the newest one counts', C.code === null && link.heat <= heat + 0.5 && Math.abs(P.x - C.x) < 0.1, 'off by ' + Math.abs(P.x - C.x).toFixed(2) + ' m'); C.silent = false;
    P.run.v = 0; const runs = P.run.v; hub.last -= 12000; await until(() => hub.graceT > hub.now()); check('a server that stood still gives everybody that time back', P.run.v > runs + 100 && P.link.msgs.v > 500 && C.code === null); P.run.v = P.run.burst;
    for (let i = 0; i < 40; i++) hub.tries('127.0.0.1', hub.now());
    const N = new Bot('N'); const wrongs = (await N.enter({ t: 'join', room: 'ZZZZZZ' })).code; N.ws.close();
    const seat0 = C.seat; C.drop(); await until(() => !P.here); await C.dial(); C.log = []; C.send({ t: 'back', v: PROTOCOL, room: C.room, seat: seat0, r: C.r, hold: 1 });
    const w = await until(() => C.got('welcome') || C.got('no')); check('coming back does not wait for the allowance of wrong codes', wrongs === 'rate' && w.t === 'welcome' && w.owed.length === 0); C.live(); hub.ips.clear();
    const H = new Bot('H'); await H.dial(); H.send({ t: 'back', v: PROTOCOL, room: C.room, seat: seat0, hold: 1 }); check('a page that is still loading cannot push out one that plays', (await until(() => H.got('no'))).code === 'taken' && P.here);
    H.log = []; H.send({ t: 'back', v: PROTOCOL, room: 'ZZZZZZ', seat: seat0 }); check('a closed room and a lost seat are told apart', (await until(() => H.got('no'))).code === 'room'); H.ws.close();
  }

  part('Drowning and jumps');
  {
    C.put(-18, 312); await wait(200); C.silent = true; await wait(80); C.log = []; P.x = -18; P.z = 312 + 170; P.tpB.v = 2;       // 170 m out, no matter how
    C.tp(-18, 314, 'safe'); await wait(150); check('back to dry ground from any distance', !C.got('fix') && Math.abs(P.z - 314) < 0.1);
    P.tpB.v = 2; C.tp(-18, 314 - 78, 'safe'); await until(() => C.got('fix')); check('but only to where the hero has stood', Math.abs(P.z - 312) < 0.1 && C.got('fix').tp === 1); C.silent = false; await wait(100);
  }

  part('Cheating and nonsense');
  await wait(300); const trueX = P.x; C.log = [];
  C.x += 120; C.step(); await until(() => C.got('fix'));
  check('a 120 m jump is undone', Math.abs(P.x - trueX) < 0.1 && Math.abs(C.got('fix').x - trueX) < 0.1);
  let far = 0; const x0 = P.x, t0 = performance.now(); C.log = []; C.path = (b) => { b.x -= 8; far += 8; b.y = heightAt(b.x, b.z); }; await until(() => far >= 440, 9000); C.path = null;
  const most = MOVE.burst + MOVE.run * (MOVE.hold + (performance.now() - t0) / 1000); await wait(100);
  check('running at 120 m/s does not get there', Math.abs(P.x - x0) < most && Math.abs(P.x - x0) < far - 15 && C.got('fix'), Math.abs(P.x - x0).toFixed(0) + ' m allowed, ' + far + ' m claimed');
  await wait(400); P.tpB.v = 2; C.lamp('wl_meadow'); await wait(400); C.log = [];
  C.tp(300, -300); check('a teleport to nowhere special is undone', await until(() => C.got('fix')) && P.x > 80 && P.x < 100);
  await wait(200); const id3 = [...C.mobs.keys()][0], e3 = room.byId.get(id3), hpB = e3.hp, heatWas = C.ws.readyState;
  C.act('skill'); await wait(50); C.hit(id3, 9999999); await wait(150);
  check('forged damage is refused and corrected', e3.hp === hpB && hub.troubles.get('hit forged') === 1 && C.got('hp') && heatWas === 1);
  const t2 = performance.now(); for (let i = 0; i < 40; i++) C.hit(id3, 1); await wait(200);
  check('attack rate is limited', hpB - e3.hp <= 9 + 3.5 * (performance.now() - t2) / 1000 && hpB - e3.hp > 5, hpB - e3.hp + ' of 40 landed');
  check('the server is still fine and the client was thrown out or tamed', hub.faults === 0);
  C.bye(); await until(() => hub.rooms.size === 0);
  check('an empty room is gone', hub.rooms.size === 0);

  part('Looking after a room');
  {
    const M = new Bot('M'), N = new Bot('N'), O = new Bot('O'); const m0 = await M.enter({ t: 'make' }), n0 = await N.enter({ t: 'join', room: m0.room }), R = hub.rooms.get(m0.room); await O.enter({ t: 'join', room: m0.room });
    check('the opener looks after the room', m0.host === 0 && n0.host === 0);
    N.send({ t: 'remove', p: O.me }); await wait(100); const still = R.players[O.me] !== null;
    M.send({ t: 'remove', p: O.me }); check('only they can send somebody away', still && await until(() => O.code === 4002) && await until(() => N.got('out', (m) => m.p === O.me && m.why === 'removed')) && R.players[O.me] === null);
    R.bar('10.0.0.9', hub.now()); check('whose address stays out for ten minutes', R.barredNow('10.0.0.9', hub.now()) && !R.barredNow('10.0.0.8', hub.now()) && !R.barredNow('10.0.0.9', hub.now() + 600001));
    M.bye(); check('then it is whoever has been there longest', (await until(() => N.got('host'))).p === N.me && R.host === R.players[N.me]);
    const Q = new Bot('Q'); await Q.enter({ t: 'join', room: m0.room }); clearInterval(Q.beat); await wait(100); const q = R.players[Q.me]; q.stateAt = q.satNow = hub.now() - 61000;
    check('a seat nobody plays on is given up', await until(() => R.players[Q.me] === null) && await until(() => Q.code === 4000));
    // a camp the story needs
    const cid = 'c_ridge_1', cp = CAMP_MAP[cid], c = { clearedAt: hub.now() - 5000, quietAt: hub.now() - 5000, dead: new Set(), lastKill: hub.now(), seen: new Set() }; R.camps.set(cid, c); N.put(cp.x, cp.z); await wait(700);
    const none = !N.sims.has(cid); N.send({ t: 'prof', prof: N.prof, need: [cid, '__proto__', 7] });
    check('a camp somebody\'s story still needs comes back for them', none && await until(() => N.sims.has(cid)) && R.players[N.me].need.size === 1);
    // monsters that will not be hurt
    await until(() => [...N.mobs.values()].some((e) => e.x !== undefined && e.g === cid) && N.sims.get(cid) === N.me);
    const K = new Bot('K'); await K.enter({ t: 'join', room: m0.room }); K.put(cp.x + 1, cp.z); await until(() => K.sims.has(cid)); N.silent = true;
    const foe = [...N.mobs.values()].find((e) => e.g === cid && e.d === 'gloomkin_scrapper'), E = R.byId.get(foe.i), say = (state, flags) => N.send(encodeState({ seq: ++N.seq, x: N.x, y: N.y, z: N.z, yaw: 0, speed: 0, state: 0, hero: 0, flags: PF.GROUNDED, hp: 1, enemies: [{ id: foe.i, x: E.x, y: E.y, z: E.z, yaw: Math.random(), state, flags, target: N.me }] }));
    say(1, EF.AGGRO | EF.HIDDEN); await wait(700); say(1, EF.AGGRO | EF.HIDDEN); K.act('skill'); await wait(50); const h0 = E.hp; K.hit(foe.i, 9); await wait(120);
    check('a monster that cannot hide cannot be made unhittable', E.hp === h0 - 9 && !(E.flags & EF.HIDDEN));
    for (let i = 0; i < 8; i++) { say(ENEMY_STATES.indexOf('return'), 0); await wait(100); } check('nor mended while the one who hurt it is there', E.hp === h0 - 9 && E.state === ENEMY_STATES.indexOf('return'));
    for (let i = 0; i < 10; i++) { say(1, EF.AGGRO | EF.HIDDEN); await wait(20); }
    check('who keeps trying loses its monsters to the other', await until(() => K.sims.get(cid) === K.me) && R.players[N.me].simBan > hub.now());
    // taking part without a blow of one's own
    N.log = []; N.silent = false; await wait(200); K.hit(foe.i, 5); await until(() => E.by.size > 0); await wait(60); E.target = NO_TARGET; const by = [...E.by.keys()].length; E.hp = 1; K.act('charged'); N.act('normal'); await wait(60); K.hit(foe.i, 20, 'charged', { el: 0 });
    const kd = await until(() => N.got('kill')); check('who is in the fight is rewarded without a hit of their own', by === 1 && kd && kd.who.includes(N.me) && kd.who.includes(K.me) && kd.r > 0, 'hurt by ' + by + ', ' + (kd ? 'kill for ' + kd.who.join('+') + ' r ' + kd.r : 'no kill') + ', N ' + N.me + ' K ' + K.me + ' ' + JSON.stringify((({ dead, away, here, x, z, lastAct }) => ({ dead, away, here, d: Math.round(Math.hypot(x - E.x, z - E.z)), act: Math.round(hub.now() - lastAct) }))(R.players[N.me])));
    N.bye(); K.bye(); await until(() => hub.rooms.size === 0);
  }

  part('Helping a friend up');
  {
    const M = new Bot('M'), N = new Bot('N'), m0 = await M.enter({ t: 'make' }); await N.enter({ t: 'join', room: m0.room }); const R = hub.rooms.get(m0.room); N.put(M.x + 1.5, M.z);
    N.state = PLAYER_STATES.indexOf('dead'); N.hp = 0; await until(() => R.players[N.me].dead);
    const ask = async () => { M.log = []; M.send({ t: 'revive', p: N.me }); await wait(250); return !!M.got('revive'); };
    check('nobody is helped up from standing', !(await ask()));
    M.flags = PF.GROUNDED | PF.LIFT; await until(() => R.players[M.me].liftAt > 0); check('nor at once after kneeling', !(await ask()));
    M.flags = PF.GROUNDED; await until(() => !R.players[M.me].liftAt); M.flags = PF.GROUNDED | PF.LIFT; await until(() => R.players[M.me].liftAt > 0); await wait(900); check('getting up and kneeling again starts over', !(await ask()));
    await wait(LIFT_TIME * 1000 - 1100); check('staying on the knees brings them back', await ask());
    M.bye(); N.bye(); await until(() => hub.rooms.size === 0);
  }

  part('What monsters do');
  {
    const M = new Bot('M'); await M.enter({ t: 'make' }); await wait(100);
    const call = async (d) => { const had = new Set(M.mobs.keys()); M.send({ t: 'call', d, x: M.x + 6, z: M.z }); const e = await until(() => [...M.mobs.values()].find((m) => !had.has(m.i) && M.sims.get(m.g) === M.me)); await wait(2100); return e; };
    const atk = (d, kind) => ENEMIES[d].attacks.findIndex((a) => a.kind === kind), foe = (e, i) => M.send({ t: 'foe', e, i, y: 0, x: M.x, z: M.z, s: 4294967295 });
    const puff = await call('puffcap_popper'), fi = atk('puffcap_popper', 'explode');
    M.send({ t: 'fuse', e: puff.i, i: fi }); await wait(100); const early = !M.got('kill');
    foe(puff.i, fi); M.send({ t: 'fuse', e: puff.i, i: fi });
    check('an exploder goes off only after it was lit, and rewards nobody', early && (await until(() => M.got('kill'))) && M.got('kill').fuse === 1 && M.got('kill').who.length === 0);
    const boss = await call('gloomkin_lampbreaker'), si = atk('gloomkin_lampbreaker', 'summon');
    foe(boss.i, si); M.send({ t: 'adds', e: boss.i, i: si, l: [1, 2, 3, 4, 5].map((k) => [0, boss.x + k, boss.z]) });
    const more = await until(() => M.got('mob', (m) => m.more)); await wait(100);
    check('it summons as many as data.js allows, once', more && more.l.length === ENEMIES.gloomkin_lampbreaker.attacks[si].adds[0].count && more.l.every((x) => x.o === boss.i));
    foe(boss.i, si); M.send({ t: 'adds', e: boss.i, i: si, l: [[0, boss.x, boss.z]] }); await wait(150); check('and not again before its cooldown', M.log.filter((m) => m.t === 'mob' && m.more).length === 1);
    const sh = await call('shellback_ember'), wi = atk('shellback_ember', 'shieldUp'), E = [...hub.rooms.values()][0].byId.get(sh.i), full = E.shield;
    M.act('skill'); await wait(50); E.shield = 2; M.hit(sh.i, 30); await until(() => M.mobs.get(sh.i).sh === 0); const hpS = E.hp;
    check('a shield takes the blow that breaks it', E.shield === 0 && E.hp === E.maxHp && full > 0);
    foe(sh.i, wi); M.send({ t: 'ward', e: sh.i, i: wi }); check('and can grow back', (await until(() => E.shield > 0)) && E.hp === hpS, E.shield + ' of ' + full);
    const beast = await call('veyrhowl'); check('the beast can be called with the numbers the game uses', beast && beast.hp === Math.max(8200, 42 * 290), beast && beast.hp + ' HP');
    M.bye(); await until(() => hub.rooms.size === 0);
  }

  part('Nonsense');
  // every kind of nonsense, each on its own connection until it is thrown out
  const junk = ['{', '[]', 'null', '1', '""', '{"t":1}', '{"t":"__proto__"}', '{"t":"constructor"}', '{"t":"hit"}', '{"t":"hit","l":[[NaN]]}', '{"t":"hit","l":[[1,0,0,0,1e999,0,0,0,-1]]}', '{"t":"hit","l":[["1",0,0,0,5,0,0,0,-1]]}', '{"t":"hit","l":[[1.5,0,0,0,5,0,0,0,-1]]}', '{"t":"hit","l":[[1,0,0,0,-5,0,0,0,-1]]}',
    '{"t":"sts","l":[[1,0,-1,1]]}', '{"t":"sts","l":[[1,0,1e999,1]]}', '{"t":"act","k":"normal","i":99,"h":0,"y":0}', '{"t":"act","k":"normal","i":0,"h":9,"y":0}', '{"t":"act","k":"__proto__","i":0,"h":0,"y":0}', '{"t":"act","k":"ult","i":0,"h":0,"y":null}', '{"t":"tp","why":"lamp","x":null,"z":0}', '{"t":"tp","why":"constructor","x":1,"z":0}',
    '{"t":"call","d":"__proto__","x":0,"z":0}', '{"t":"call","d":{"a":1},"x":0,"z":0}', '{"t":"foe","e":1}', '{"t":"foe","e":[],"i":{},"y":0,"x":0,"z":0,"s":0}', '{"t":"adds","e":1,"i":0,"l":7}', '{"t":"chat","m":{"toString":1}}', '{"t":"emote","id":"__proto__"}', '{"t":"prof","prof":[{"id":"sorrel","lv":999}]}', '{"t":"prof","prof":{"length":1}}',
    '{"t":"back","v":1}', '{"t":"make","v":1,"prof":[]}', '[' .repeat(4000), new Uint8Array([1]).buffer, new Uint8Array([2, 0, 0]).buffer, new ArrayBuffer(0), new Uint8Array(300).fill(255).buffer, new Uint8Array(14).fill(255).buffer];
  let kicked = 0, cur = null, n = 0;
  for (const j of junk) { if (!cur || cur.code !== null) { if (cur) kicked++; cur = new Bot('J'); await cur.enter({ t: 'make' }); clearInterval(cur.beat); } cur.ws.send(j); n++; await wait(12); }
  check(n + ' malformed messages: no fault, repeat offenders thrown out', hub.faults === 0 && kicked >= 3, kicked + ' connections closed'); cur.bye();
  {   // random bytes and random fields, straight at the message handlers
    const F = new Bot('Finch'); await F.enter({ t: 'make' }); clearInterval(F.beat);
    const link = [...hub.links].find((l) => l.player && l.player.seat === F.seat), names = ['hit', 'sts', 'act', 'foe', 'fuse', 'ward', 'adds', 'call', 'tp', 'chat', 'emote', 'prof', 'ping', 'time', 'make', 'join', 'back', 'remove'];
    let r = 7; const rnd = (k) => (r = (r * 1103515245 + 12345) % 2147483648) % k;
    const any = (d = 0) => [0, 1, -1, 2.5, 1e308, null, true, '', 'sorrel', 'lamp', 'ult', 'x'.repeat(40), {}, [], [1, 2, 3], d < 3 ? [any(d + 1), any(d + 1)] : 0, d < 3 ? { id: any(d + 1), lv: any(d + 1) } : 0, 65535, 4294967296, '\ud800'][rnd(20)];
    check('a valid guest handle survives admission', link?.player.name === 'Finch#TRAV', link?.player.name);
    link.trouble = () => {}; link.msgs.take = link.bytes.take = () => true;       // no throwing out: every message must be survived
    for (let i = 0; i < 8000; i++) {
      if (i % 4) { const m = { t: names[rnd(names.length)] }; for (const k of ['l', 'e', 'i', 'x', 'y', 'z', 's', 'k', 'h', 'a', 'm', 'id', 'd', 'why', 'p', 'prof', 'open', 'c', 'v', 'room', 'seat', 'clock']) if (rnd(2)) m[k] = any(); link.over = false; link.hear(JSON.stringify(m)); }
      else { const b = Buffer.alloc(14 + 11 * rnd(4)).map(() => rnd(256)); b[0] = 1; link.over = false; link.hear(b); }
      if (i % 400 === 0) { hub.tick(); await wait(0); }
    }
    const finite = [F, ...[]].every(() => [...hub.rooms.values()].every((q) => [...q.seated()].every((p) => Number.isFinite(p.x + p.y + p.z + p.hp)) && [...q.byId.values()].every((e) => Number.isFinite(e.x + e.y + e.z + e.hp + e.shield))));
    check('8000 random messages: no fault, every number still finite', hub.faults === 0 && finite); F.bye();
  }
  await until(() => hub.rooms.size === 0); const fl = new Bot('Flood'); await fl.enter({ t: 'make' }); for (let i = 0; i < 3000 && fl.ws.readyState === 1; i++) { fl.ws.send('{"t":"ping","c":1}'); if (i % 100 === 0) await wait(1); }
  check('a flood ends the connection', await until(() => fl.code !== null) && fl.code === 1008 && hub.faults === 0, 'code ' + fl.code);
  { const q = [...hub.rooms.values()][0], p = q && q.players[0]; check('but not the seat', p && !p.here); if (p) p.lostAt -= NET.SEAT_HOLD_MS; }
  await until(() => hub.rooms.size === 0); check('no rooms left behind', hub.rooms.size === 0, 'connections ' + hub.links.size);

  // =============================================================================================================================
  part('Eight players');
  const W = Object.values(WEAPONS).filter((w) => w.type === 'sword').sort((a, b) => b.atk - a.atk)[0];
  hub.ips.clear();
  const all = HERO_IDS.concat(HERO_IDS).map((h, i) => new Bot('P' + i, { prof: [hero('sorrel', 40, W.id, 20), hero('niv', 40, HEROES.niv.startWeapon, 20)], open: Object.keys(BOSSES) }));
  const first = await all[0].enter({ t: 'make' });
  await Promise.all(all.slice(1).map((b) => b.enter({ t: 'join', room: first.room })));
  const nine = new Bot('P9'); const full = await nine.enter({ t: 'join', room: first.room }); nine.ws.close();
  check('eight sit down, the ninth is told it is full', new Set(all.map((b) => b.me)).size === 8 && full.code === 'full');
  all.forEach((b) => b.lamp('wl_meadow')); await wait(150);
  all.forEach((b, i) => { b.put(camp.x - 2, camp.z); b.roam = true; b.path = circle(camp.x, camp.z, 2.5, i * 0.8); });
  await until(() => all.every((b) => b.mobs.size >= 3 && b.others.size === 7), 4000);
  for (const b of all) { b.inB = b.outB = b.snaps = 0; } const t1 = performance.now(), c1 = process.cpuUsage(); hub.slowest = 0;
  const target = [...all[0].mobs.values()].find((e) => e.g === camp.id).i, maxHp = all[0].mobs.get(target).mh;
  for (let k = 0; k < 6; k++) { for (const b of all) { b.act('normal', 0, k % 4); b.hit(target, 8, 'normal', { el: 0 }); } await wait(1000); }
  const sec = (performance.now() - t1) / 1000, cpu = process.cpuUsage(c1), mean = (k) => all.reduce((a, b) => a + b[k], 0) / 8 / sec / 1024;
  check('all eight see all others and the monsters', all.every((b) => b.others.size === 7 && !b.got('fix')), all[0].mobs.size + ' monsters, ' + (all.reduce((a, b) => a + b.snaps, 0) / 8 / sec).toFixed(1) + ' snapshots/s');
  check('monster HP grew with the group', maxHp > 150, maxHp + ' HP instead of 150');
  const downK = mean('inB'), upK = mean('outB'), mostUp = Math.max(...all.map((b) => b.outB)) / sec / 1024;
  check('bandwidth per player stays small', downK < 12 && upK < 5, 'down ' + downK.toFixed(2) + ' KB/s, up ' + upK.toFixed(2) + ' KB/s, the one moving the monsters up ' + mostUp.toFixed(2) + ' KB/s; slowest tick ' + hub.slowest.toFixed(1) + ' ms; server and 8 clients together ' + ((cpu.user + cpu.system) / 1e4 / sec).toFixed(0) + '% of one core');
  all.forEach((b) => b.act('ult')); await wait(80);
  for (let i = 0; i < 8 && all[0].mobs.has(target); i++) { all.forEach((b) => b.hit(target, 200, 'ult')); await wait(120); }
  const k8 = await until(() => all[7].got('kill', (m) => m.e === target)); check('one kill, eight credited', k8 && k8.who.length === 8);
  const holder = all.find((b) => b.sims.get(camp.id) === b.me); holder.bye();
  const rest = all.filter((b) => b !== holder);
  check('the one moving the camp leaves: exactly one other takes it', await until(() => rest.filter((b) => b.sims.get(camp.id) === b.me).length === 1 && new Set(rest.map((b) => b.sims.get(camp.id))).size === 1));

  part('Healing');
  await healing({ Bot, hero, hub, check, wait, until });

  part('Heal us');
  await healerChecks({ Bot, hero, hub, check, wait, until });

  part('Friendly fire');
  await duelling({ Bot, hero, hub, check, wait, until });

  part('A boss');
  const [q, r2] = rest, ar = BOSSES.bramblemaw.arena; await wait(1500); for (const b of [q, r2]) { b.path = null; b.roam = false; b.lamp('wl_fen_deep'); }
  await wait(300); for (const b of [q, r2]) b.put(ar.x + 12, ar.z - 24); const bossId = await until(() => q.sims.has('boss:bramblemaw') && [...q.mobs.values()].find((e) => e.g === 'boss:bramblemaw'), 12000);      // itself, not only its arena: on a busy computer they come apart
  check('it sleeps in its arena', bossId && bossId.on === 0);
  q.flags |= PF.AWAY; await wait(200); q.put(ar.x + 5, ar.z - 10); await wait(400); check('a hidden tab does not wake it', !r2.got('boss')); q.flags &= ~PF.AWAY;
  const start = await until(() => r2.got('boss', (m) => m.on === 1 && m.r.ph === 0)); check('it wakes when someone steps in', start && start.r.iv > 1000 && start.r.hp === start.r.mh, start && start.r.hp + ' HP');
  const E = hub.rooms.get(first.room).byId.get(bossId.i);
  // The opening roar protects Bramblemaw for 4.2 seconds. Wait for the server's actual deadline.
  check('the opening roar ends before damage', await until(() => hub.now() >= E.invulnT, start.r.iv + 2000));
  q.act('ult'); await wait(60); E.hp = Math.round(E.maxHp * 0.52); q.hit(E.id, 5000, 'ult'); await wait(100); q.hit(E.id, 2000, 'ult'); await wait(100); q.hit(E.id, 2000, 'ult');
  const ph = await until(() => r2.got('boss', (m) => m.r.ph === 1)); check('its second phase follows its HP', ph && ph.r.iv > 0);
  const roar = E.hp; q.hit(E.id, 2000, 'ult'); await wait(120); check('and it cannot be hurt while it roars', E.hp === roar);
  // A second lamp trip can still be on cooldown. Move both actors beyond
  // the leash but within sight so they receive the reset broadcast.
  for (const b of [q, r2]) b.put(ar.x, ar.z - ar.leash - 5);
  check('it goes back to sleep when everyone has gone', await until(() => r2.got('boss', (m) => m.on === 0 && m.r.hp === m.r.mh) && E.hp === E.maxHp && !E.group.fighting));

  part('A room nobody plays in');
  const idleMs = hub.opts.idleMs; hub.opts.idleMs = 1;         // any quiet moment now counts as a long one
  check('it closes and everybody in it hears why', await until(() => !hub.rooms.has(first.room) && rest.every((b) => b.code === 4004), 15000));
  hub.opts.idleMs = idleMs;

  part('Cleaning up');
  rest.forEach((b) => b.bye()); await until(() => hub.rooms.size === 0 && hub.links.size === 0);
  const st = s.coop.stats();
  check('no rooms, players, monsters or connections left, no fault', st.rooms + st.players + st.monsters + st.connections + st.faults === 0, JSON.stringify(st));
} catch (err) { failed++; console.error(err); }

await s.close();
console.log('\n' + passed + ' passed, ' + failed + ' failed, ' + ((performance.now() - T0) / 1000).toFixed(1) + ' s');
process.exit(failed ? 1 : 0);
