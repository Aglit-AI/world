// World server - buildcheck.mjs:  node server/buildcheck.mjs [port]
// Shared building in the start area (server/build.mjs) against a real server: each room has its own land and no room can
// change another room or the default map, three players shape the land at once and see each other's changes, undo belongs to
// one player in one room, made-up or far or too-fast changes are refused, building work has a limit for the whole server,
// nothing is written to the data folder, and public worlds keep building off unless the server allows it.
// Prints one line per check and exits 1 if anything failed.
import http from 'node:http';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { attach } from './index.mjs';
import { HEROES } from '#game/worlds/dwamptopia/content/data.js';
import { PROTOCOL, NET } from '#game/net/protocol.js';
import { createMap } from '#game/buildings/construction/map.js';
import { buildReset, buildBase, buildScope, buildStats } from './build.mjs';
import { heightAt } from '#game/core.js';

const PORT = Number(process.argv[2] || 8786), ORIGIN = 'http://127.0.0.1:' + PORT, T0 = performance.now();
const DATA = mkdtempSync(path.join(tmpdir(), 'aglit-build-'));
let failed = 0, passed = 0;
const check = (name, ok, more = '') => { ok ? passed++ : failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); return !!ok; };
const part = (name) => console.log('\n' + name + '  (' + ((performance.now() - T0) / 1000).toFixed(1) + ' s)');
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn, ms = 3000) { const end = performance.now() + ms; for (;;) { const v = fn(); if (v) return v; if (performance.now() > end) return null; await wait(15); } }
const last = (q) => String(q.headers['x-forwarded-for'] || '').split(',').pop().trim();
const hero = (id) => ({ id, lv: 1, w: [HEROES[id].startWeapon, 1], c: null, s: null, sk: 1, ul: 1 });
const near = (a, b) => Math.abs(a - b) < 1e-6;

let server = null, hub = null;
async function start(opts) {
  server = http.createServer((_q, res) => { res.writeHead(404); res.end(); });
  await new Promise((ok) => server.listen(PORT, '127.0.0.1', ok));
  hub = attach(server, { origin: ORIGIN, maxLinks: 24, maxPerIp: 4, roomsPerIp: 3, maxRooms: 12, ipOf: last, data: DATA, ...opts }).hub;
}
async function stop() { for (const b of [...bots]) b.bye(); buildReset(); server.closeAllConnections?.(); await new Promise((ok) => server.close(ok)); await wait(100); }
/** The server's own ground height at a spot, as the server sees it for one room (code) or for no room (the default). */
const hAt = (code, x, z) => { buildScope(code ? hub.rooms.get(code) : null); const h = heightAt(x, z); buildScope(null); return h; };

const bots = new Set();
let ipN = 20;
class Bot {
  constructor(name) { Object.assign(this, { name, ip: '203.0.113.' + ipN++, log: [] }); bots.add(this); }
  dial() {
    this.ws = new WebSocket('ws://127.0.0.1:' + PORT + NET.PATH, { headers: { Origin: ORIGIN, 'X-Forwarded-For': this.ip } });
    this.ws.onmessage = (e) => { if (typeof e.data === 'string') { const m = JSON.parse(e.data); this.log.push(m); if (m.t === 'welcome') Object.assign(this, { room: m.room, me: m.you }); if (m.r) this.send({ t: 'ping', r: m.r }); } };
    return new Promise((ok) => { this.ws.onopen = () => ok(true); this.ws.onerror = () => ok(false); });
  }
  send(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  got(t, f = () => true) { return this.log.find((m) => m.t === t && f(m)); }
  count(t, f = () => true) { return this.log.filter((m) => m.t === t && f(m)).length; }
  /** how: 'any' (a shared world), 'make' (a new private room) or a room code to join. */
  async enter(x, z, how = 'any') {
    bots.add(this); this.log = []; this.room = null; await this.dial();
    const m = { v: PROTOCOL, name: this.name, prof: [hero('sorrel')], open: [], hero: 'sorrel', x, z };
    this.send(how === 'any' ? { ...m, t: 'any' } : how === 'make' ? { ...m, t: 'make', pass: '' } : { ...m, t: 'join', room: how });
    return until(() => this.got('welcome'));
  }
  get p() { return hub.rooms.get(this.room).players[this.me]; }
  put(x, z) { const p = this.p; p.x = x; p.z = z; }
  bye() { this.send({ t: 'leave' }); try { this.ws.close(); } catch {} bots.delete(this); }
}

// spots in tile metres where lifting the land works (away from lanes, houses and quest places), found with the same code
const probe = createMap(), plain = createMap(), spots = [];
for (const t of probe.tiles) for (let z = 6; z < 60 && spots.filter((s) => s.n === t.n).length < 2; z += 7) for (let x = 6; x < 60; x += 7) {
  const r = probe.apply('probe', t.n, { t: 'lift', x, z, r: 2, n: 1, s: 1 }); if (r.ok && r.sets.length) { spots.push({ n: t.n, x, z, wx: t.x0 + x, wz: t.z0 + z }); break; }
}
const lift = (s, k = 1) => ({ t: 'bld', n: s.n, op: { t: 'lift', x: s.x, z: s.z, r: 2, n: k, s: 1 } });
const plainAt = (s) => plain.tiles[s.n].plot.heightAt(s.x, s.z);
/** The land a player was sent in its newest 'bldmap', as a map. */
const landOf = (b) => { const m = createMap(), got = b.log.filter((q) => q.t === 'bldmap').pop(); for (const s of got.sets) m.put(s); return m; };

try {
  check('the start area has spots to shape in three different stretches', new Set(spots.map((s) => s.n)).size >= 3, spots.length + ' spots');
  const [s0, s1, s2] = [...new Map(spots.map((s) => [s.n, s])).values()];

  part('A public world with building off');
  await start({ buildWorlds: false });
  const W = new Bot('Wil');
  await W.enter(s0.wx, s0.wz);
  check('the map arrives once after welcome, with building off in a public world', W.count('bldmap') === 1 && W.got('bldmap').on === 0 && W.got('bldmap').sets.length === 6);
  W.put(s0.wx, s0.wz); W.send({ t: 'bld', s: 1 }); W.send(lift(s0)); await wait(200);
  check('a change is refused with a reason when building is off', W.got('bldno', (m) => m.code === 'off' && m.m) && !W.got('bldset'));

  part('Finding 1: a private room changes only its own land');
  const P = new Bot('Pia'), Q = new Bot('Quin');
  await P.enter(s0.wx, s0.wz, 'make'); await Q.enter(s0.wx, s0.wz, 'make');
  check('two private rooms and one public world are open', P.room && Q.room && W.room && new Set([P.room, Q.room, W.room]).size === 3);
  check('building is on in a private room', P.got('bldmap').on === 1 && Q.got('bldmap').on === 1);
  P.put(s0.wx, s0.wz); P.send({ t: 'bld', s: 1 }); for (let k = 1; k <= 5; k++) P.send(lift(s0, k)); P.send({ t: 'bld', s: 0 });
  await until(() => P.count('bldset') >= 5); await wait(300);
  check("the change reaches the builder's own room", P.count('bldset') >= 5, P.count('bldset') + ' changes');
  check('no change reaches the other private room or the public world', Q.count('bldset') === 0 && W.count('bldset') === 0, 'Quin ' + Q.count('bldset') + ', Wil ' + W.count('bldset'));
  const hP = hAt(P.room, s0.wx, s0.wz), h0 = plainAt(s0);
  check("the server's ground rose in Pia's room", hP > h0 + 1, h0.toFixed(2) + ' -> ' + hP.toFixed(2));
  check("the server's ground stayed the same in the other room and in the public world", near(hAt(Q.room, s0.wx, s0.wz), h0) && near(hAt(W.room, s0.wx, s0.wz), h0));
  check('the default map did not change', near(buildBase().tiles[s0.n].plot.heightAt(s0.x, s0.z), h0) && near(hAt(null, s0.wx, s0.wz), h0) && buildBase().untouched());
  const N = new Bot('Nell'); await N.enter(s0.wx, s0.wz, 'make');
  check('a new room starts from the default map', near(landOf(N).tiles[s0.n].plot.heightAt(s0.x, s0.z), h0));
  check('nothing is written to the data folder', readdirSync(DATA).length === 0, readdirSync(DATA).join(',') || 'empty');
  const late = new Bot('Lu'); await late.enter(s0.wx, s0.wz, P.room);
  check("somebody joining Pia's room is sent Pia's land", near(landOf(late).tiles[s0.n].plot.heightAt(s0.x, s0.z), hP));

  part('Finding 2: undo belongs to one player in one room');
  check('Pia and Quin hold the same seat number in different rooms', P.me === Q.me, 'seat ' + P.me);
  Q.put(s1.wx, s1.wz); Q.send({ t: 'bld', s: 1 }); Q.send(lift(s1, 1)); Q.send({ t: 'bld', s: 0 });
  await until(() => Q.count('bldset') >= 1); await wait(100);
  const hQ = hAt(Q.room, s1.wx, s1.wz);
  Q.send({ t: 'bldundo' }); await until(() => Q.got('bldsteps'));
  check("Quin's undo took back Quin's change", near(hAt(Q.room, s1.wx, s1.wz), plainAt(s1)), hQ.toFixed(2) + ' -> ' + hAt(Q.room, s1.wx, s1.wz).toFixed(2));
  Q.send({ t: 'bldundo' }); Q.send({ t: 'bldundo' }); await wait(300);
  check("Quin's undos never touch Pia's room with the same seat number", near(hAt(P.room, s0.wx, s0.wz), hP) && Q.got('bldsteps', (m) => m.undo === 0));
  const lnUndo = late.count('bldset'); late.send({ t: 'bldundo' }); await until(() => late.got('bldsteps'));
  check("in Pia's room, Lu cannot undo Pia's work", late.got('bldsteps', (m) => m.undo === 0) && late.count('bldset') === lnUndo && near(hAt(P.room, s0.wx, s0.wz), hP));
  P.send({ t: 'bldundo' }); await until(() => P.got('bldsteps'));
  check('Pia can still undo her own step', hAt(P.room, s0.wx, s0.wz) < hP && P.got('bldsteps', (m) => m.redo === 1), hP.toFixed(2) + ' -> ' + hAt(P.room, s0.wx, s0.wz).toFixed(2));
  P.send({ t: 'bldundo', redo: 1 }); await until(() => P.got('bldsteps', (m) => m.redo === 0));
  check('redo brings it back', near(hAt(P.room, s0.wx, s0.wz), hP));
  const seat = late.me; late.bye(); await wait(300);
  const nu = new Bot('Nova'); await nu.enter(s0.wx, s0.wz, P.room);
  nu.send({ t: 'bldundo' }); await until(() => nu.got('bldsteps'));
  check("a newcomer on a freed seat gets no undo of anybody's earlier steps", nu.got('bldsteps', (m) => m.undo === 0) && near(hAt(P.room, s0.wx, s0.wz), hP), 'seat ' + seat + ' -> ' + nu.me);
  await stop();

  part('Three players building at once in one room');
  await start({});
  const A = new Bot('Ana'), B = new Bot('Bo'), Cy = new Bot('Cy');
  await A.enter(s0.wx, s0.wz, 'make'); await B.enter(s1.wx, s1.wz, A.room); await Cy.enter(s2.wx, s2.wz, A.room);
  check('three players share one room', A.room && B.room === A.room && Cy.room === A.room);
  for (const [b, s] of [[A, s0], [B, s1], [Cy, s2]]) b.put(s.wx, s.wz);
  A.send({ t: 'bld', open: 1 }); await until(() => B.got('bldwho', (m) => m.p === A.me && m.on === 1));
  check('everyone sees who is building', B.got('bldwho', (m) => m.p === A.me && m.on === 1) && Cy.got('bldwho', (m) => m.p === A.me && m.on === 1));
  const hb0 = hAt(A.room, s1.wx, s1.wz);
  for (const [b, s] of [[A, s0], [B, s1], [Cy, s2]]) { b.send({ t: 'bld', s: 1 }); b.send(lift(s, 1)); b.send(lift(s, 2)); b.send({ t: 'bld', s: 0 }); }
  await until(() => [A, B, Cy].every((b) => b.count('bldset') >= 6), 3000);
  check('every change reaches all three players', [A, B, Cy].every((b) => b.count('bldset') >= 6), [A, B, Cy].map((b) => b.count('bldset')).join('/'));
  check('the builder is named on each change', A.got('bldset', (m) => m.by === B.me) && B.got('bldset', (m) => m.by === Cy.me));
  check('the ground rose where Bo lifted it', hAt(A.room, s1.wx, s1.wz) > hb0);
  const before = A.count('bldset'), hB = hAt(A.room, s1.wx, s1.wz), hC = hAt(A.room, s2.wx, s2.wz);
  B.send({ t: 'bldundo' }); await until(() => B.got('bldsteps')); await until(() => A.count('bldset') > before);
  check("Bo's undo reaches the others, lowers Bo's ground and leaves Cy's alone", A.count('bldset') > before && hAt(A.room, s1.wx, s1.wz) < hB && near(hAt(A.room, s2.wx, s2.wz), hC));

  part('Refusals');
  const n0 = B.count('bldset');
  A.send({ t: 'bld', n: s2.n, op: { t: 'lift', x: s2.x, z: s2.z, r: 2, n: 9, s: 1 } });       // Cy's spot, 120 m from Ana (the reach is 60 m)
  await until(() => A.got('bldno', (m) => m.code === 'far'));
  check('a change far from the player is refused and the true map is sent back', A.got('bldno', (m) => m.code === 'far') && A.count('bldmap') >= 2);
  A.send({ t: 'bld', n: s0.n, op: { t: 'eval', code: 'alert(1)', x: s0.x, z: s0.z } });
  A.send({ t: 'bld', n: s0.n, op: { t: 'lift', x: s0.x, z: s0.z, src: 'https://example.invalid/x.js', n: 5, s: 1 } });
  await wait(300);
  check('an op outside the fixed list changes nothing', A.got('bldno', (m) => m.code === 'unknown') || B.count('bldset') === n0 + 1, 'sets ' + (B.count('bldset') - n0));
  const extra = B.log.filter((m) => m.t === 'bldset').slice(-1)[0];
  check('a stray field never travels on', !JSON.stringify(extra || {}).includes('example.invalid'));
  for (let i = 0; i < 80; i++) Cy.send(lift(s2, 100 + i));
  await until(() => Cy.got('bldno', (m) => m.code === 'slow'));
  check('too many changes too fast are slowed down', Cy.got('bldno', (m) => m.code === 'slow') && Cy.ws.readyState === 1);
  await stop();

  part('Finding 3: building work has a limit for the whole server');
  for (const k of Object.keys(buildStats)) buildStats[k] = 0;
  await start({});
  const crowd = [];
  for (let r = 0; r < 4; r++) { const host = new Bot('H' + r); await host.enter(s0.wx, s0.wz, 'make'); crowd.push(host); for (let j = 0; j < 2; j++) { const b = new Bot('G' + r + j); await b.enter(s0.wx, s0.wz, host.room); crowd.push(b); } }
  check('twelve builders in four rooms', crowd.every((b) => b.room) && new Set(crowd.map((b) => b.room)).size === 4);
  const t1 = performance.now(); let sent = 0;
  for (let round = 0; round < 4; round++) {                   // 30 changes a player every 300 ms: well above 20 a second
    for (const b of crowd) { if (!b.room) continue; b.put(s0.wx, s0.wz); for (let i = 0; i < 30; i++) { b.send(lift(s0, (round * 30 + i) % 40 + 1)); sent++; } }
    await wait(300);
  }
  await wait(400);
  const secs = (performance.now() - t1) / 1000, budget = 400 + 150 * secs;
  check('the server spent no more on building than its budget allows', buildStats.ms <= budget + buildStats.max, buildStats.ms.toFixed(0) + ' ms of ' + budget.toFixed(0) + ' ms allowed in ' + secs.toFixed(1) + ' s');
  console.log('        ' + sent + ' sent, ' + buildStats.n + ' run, ' + buildStats.slow + ' slowed, ' + buildStats.busy + ' busy; ' + (buildStats.ms / Math.max(1, buildStats.n)).toFixed(2) + ' ms a change on average, slowest ' + buildStats.max.toFixed(1) + ' ms');
  check('builders beyond the limits are refused for load and stay connected', buildStats.slow + buildStats.busy > 0 && crowd.every((b) => b.ws.readyState === 1));
  await stop();
  for (const k of Object.keys(buildStats)) buildStats[k] = 0;
  await start({ buildWork: [5, 10] });                         // a tiny budget: 5 ms a second for the whole server
  const few = []; for (let r = 0; r < 3; r++) { const b = new Bot('F' + r); await b.enter(s0.wx, s0.wz, 'make'); b.put(s0.wx, s0.wz); few.push(b); }
  for (let i = 0; i < 15; i++) for (const b of few) b.send(lift(s0, i + 1));
  await until(() => few.some((b) => b.got('bldno', (m) => m.code === 'busy')));
  const busy = few.find((b) => b.got('bldno', (m) => m.code === 'busy'));
  check('when the whole server is busy building, a change is refused with a reason and the true land', !!busy && busy.count('bldmap') >= 2 && /building/.test(busy.got('bldno', (m) => m.code === 'busy').m), buildStats.n + ' run, ' + buildStats.busy + ' busy');
  const tB = performance.now(), pings = await Promise.all(few.map((b) => { const k = b.log.length; b.send({ t: 'bld', want: 1 }); return until(() => b.log.slice(k).some((m) => m.t === 'bldmap'), 2000); }));
  check('the server still answers at once', pings.every(Boolean), (performance.now() - tB).toFixed(0) + ' ms');
  await stop();

  part('A restart and a reload');
  await start({});
  const R = new Bot('Rae'), S = new Bot('Sam');
  await R.enter(s0.wx, s0.wz, 'make'); R.put(s0.wx, s0.wz); R.send(lift(s0, 3)); await until(() => R.got('bldset'));
  await S.enter(s0.wx, s0.wz, R.room); const hR = hAt(R.room, s0.wx, s0.wz);
  R.bye(); await wait(300); await R.enter(s0.wx, s0.wz, S.room);
  check("a reload is the same as arriving: the room's land once", R.count('bldmap') === 1 && near(landOf(R).tiles[s0.n].plot.heightAt(s0.x, s0.z), hR));
  await stop();
  await start({});
  await R.enter(s0.wx, s0.wz, 'make');
  check('after a restart a new room starts from the default map', near(landOf(R).tiles[s0.n].plot.heightAt(s0.x, s0.z), plainAt(s0)) && near(hAt(R.room, s0.wx, s0.wz), plainAt(s0)));
  check('still nothing in the data folder', readdirSync(DATA).length === 0);
  await stop();
} catch (err) { check('no crash', false, err && err.stack); }
finally { try { rmSync(DATA, { recursive: true, force: true }); } catch {} }
console.log('\n' + passed + ' passed, ' + failed + ' failed  (' + ((performance.now() - T0) / 1000).toFixed(1) + ' s)');
process.exit(failed ? 1 : 0);
