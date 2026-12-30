// World server — seacheck.mjs: skiffs and frozen water (src/worlds/dwamptopia/geography/sailing/referee.js). First the rules with a made-up clock, then a real
// server and real connections: who may stand on water, how fast a skiff may go, what a cheat gets.   node server/seacheck.mjs [port]
import http from 'node:http';
import { heightAt } from '#game/core.js';
import { HEROES, VILLAGE, BOSSES } from '#game/worlds/dwamptopia/content/data.js';
import { PROTOCOL, NET, PF, PLAYER_STATES, encodeState, decodeSnapshot } from '#game/net/protocol.js';
import { BOAT, ICE, SEATS, spot, onIce, quiet, plan, mooring, landing, floats, glide } from '#game/worlds/dwamptopia/geography/sailing/rules.js';
import { addSea, seaStep, seaTick, seaUnseat, seaWelcome, boatOf } from '#game/worlds/dwamptopia/geography/sailing/referee.js';
import { attach } from './index.mjs';

let failed = 0, passed = 0;
const ok = (name, c, more = '') => { c ? passed++ : failed++; console.log((c ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); };
const part = (t) => console.log('\n' + t);
const GROUND = PLAYER_STATES.indexOf('ground'), SWIM = PLAYER_STATES.indexOf('swim');
const SHORE = { x: 0, z: 467 }, AT_SEA = { x: 0, z: 520 };

// ---- the rules, with a clock of our own ------------------------------------------------------------------------------------
let now = 1e6;
const SAY = {}; addSea(SAY);
function world() {
  const players = [], room = { players, present: () => players.filter((p) => p.here), cast(m) { for (const p of players) p.log.push(m); }, tell(p, m) { p.log.push(m); }, get now() { return now; } };
  const join = (x = SHORE.x, z = SHORE.z) => { const p = { slot: players.length, x, y: 0, z, yaw: 0, state: GROUND, flags: PF.GROUNDED, here: true, dead: false, log: [], bad: 0 }; p.link = { trouble: (n) => { p.bad += n; }, send: (m) => p.log.push(m) }; players.push(p); return p; };
  const say = (p, a, more = {}) => { p.log.length = 0; SAY.sea(p.link, p, room, { t: 'sea', a, ...more }, now); return p.log.findLast((m) => m.t === 'sea'); };
  const tick = (ms) => { for (const end = now + ms; now < end;) { now = Math.min(end, now + 66); seaTick(room, now); } };
  /** One position: taken like the server does. Returns whether it was accepted. */
  const move = (p, x, z, o = {}) => { now += 66; const s = { x, y: 0.12, z, yaw: p.yaw, state: GROUND, flags: PF.GROUNDED, ...o }; p.yaw = s.yaw; const y = seaStep(room, p, s, now); if (y) Object.assign(p, { x: s.x, y: s.y, z: s.z }); seaTick(room, now); return y; };
  return { room, players, join, say, tick, move };
}
const boats = (W) => [...(W.room.sea ? W.room.sea.boats.values() : [])], ices = (W) => [...(W.room.sea ? W.room.sea.ice.values() : [])];

part('Calling a skiff and sharing it');
{
  const W = world(), a = W.join(), b = W.join(2), c = W.join(1), d = W.join(3), e = W.join(-1), inland = W.join(-20, 400);
  ok('a player at the shore gets one, afloat and close by', W.say(a, 'call', { yaw: 0 }).a === 'boat' && floats(boats(W)[0].x, boats(W)[0].z, boats(W)[0].yaw) && Math.hypot(boats(W)[0].x - a.x, boats(W)[0].z - a.z) < BOAT.call);
  ok('inland there is no water for one', W.say(inland, 'call', { yaw: 0 }).why === 'water');
  const id = boats(W)[0].i; W.say(a, 'on', { i: id });
  ok('the first aboard has the helm', boats(W)[0].seats[0] === a);
  for (const q of [b, c, d]) W.say(q, 'on', { i: id });
  ok('three more ride along', boats(W)[0].seats.filter(Boolean).length === SEATS.length);
  ok('a fifth is told it is full', W.say(e, 'on', { i: id }).why === 'full');
  ok('a full one cannot be called away by its owner', (now += 9000, W.say(a, 'call', { yaw: 0 }).why === 'here'));
  W.say(a, 'off'); now += 9000; ok('nor while friends are still aboard', W.say(a, 'call', { yaw: 0 }).why === 'busy');
  ok('when the helm steps off, the next one takes it', boats(W)[0].seats[0] === b && boats(W)[0].seats.filter(Boolean).length === 3);
  { let deep = 0, n = 0; for (let x = -200; x <= 200; x += 5) for (let z = 470; z > 440; z -= 1) if (heightAt(x, z) > 0.1) { const at = mooring(x, z, 0), d = at ? Math.hypot(at.x - x, at.z - z) : 0; if (at) { n++; for (let k = 0; k < d - BOAT.board; k += 0.25) deep = Math.max(deep, -heightAt(x + (at.x - x) * k / d, z + (at.z - z) * k / d)); } break; }
    ok('all along the south shore one can wade, never swim, to where a called skiff is boarded', n > 20 && deep < 0.7, n + ' places, deepest ' + deep.toFixed(2) + ' m'); }
  { // every shore of the world, every 40 m: call a skiff, steer straight for open water, and be well away in 15 seconds
    const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)); let n = 0, away = 0; const stuck = [];
    const sail = (px, pz) => { const at = mooring(px, pz, 0); if (!at) return null; let best = null; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; let wet = 0; for (let d = 2; d <= 40; d += 2) { if (!floats(at.x + Math.sin(a) * d, at.z + Math.cos(a) * d, a)) break; wet = d; } if (!best || wet > best.wet) best = { a, wet }; } if (best.wet < 40) return null;
      const b = { ...at, v: 0, turn: 0 }, wx = Math.sin(best.a), wz = Math.cos(best.a), dt = 1 / 30; for (let t = 0; t < 15; t += dt) { const d = wrap(best.a - b.yaw); b.turn += (Math.max(-BOAT.turn, Math.min(BOAT.turn, d * 2.6)) * 0.55 - b.turn) * 0.15; b.v += (BOAT.speed * (0.2 + 0.8 * Math.max(0, Math.cos(d))) - b.v) * 0.03; glide(b, wrap(b.yaw + b.turn * dt), wx, wz, 1, dt); if (Math.hypot(b.x - at.x, b.z - at.z) > 20) return true; } return false; };
    const one = sail(-553, -76); ok('a skiff gets away from the steep west beach', one === true, String(one));
    for (let z = -1000; z < 900; z += 40) for (let x = -2320, was = null; x < 2150; x += 4) { const dry = heightAt(x, z) > 0.1; if (was !== null && dry !== was) { const r = sail(dry ? x : x - 4, z); if (r !== null) { n++; if (r) away++; else stuck.push([x, z]); } } was = dry; }
    ok('and from every other shore with open water, near and far', n > 60 && away === n, away + ' of ' + n + (stuck.length ? ', stuck at ' + JSON.stringify(stuck.slice(0, 6)) : '')); }
  const far = W.join(200, 440); ok('nobody boards from far away', W.say(far, 'on', { i: id }).why === 'far');
  seaUnseat(W.room, a); ok('its owner leaves: those aboard keep sailing', boats(W).length === 1 && boats(W)[0].o === -1);
  for (const q of [b, c, d]) W.say(q, 'off'); W.tick(BOAT.idle * 1000 + 500); ok('an empty one goes away by itself', boats(W).length === 0);
  now += 9000; W.say(e, 'call', { yaw: 0 }); const first = boats(W)[0].i; now += 9000; W.say(e, 'call', { yaw: 0 }); ok('calling again brings the same player one skiff, not two', boats(W).length === 1 && boats(W)[0].i !== first);
  W.say(e, 'call', { yaw: 0 }); ok('and not all the time', W.say(e, 'call', { yaw: 0 }).why === 'soon');
  const N = W.join(); seaWelcome(W.room, N); ok('a newcomer hears of every skiff', N.log.at(-1).a === 'all' && N.log.at(-1).b.length === 1);
}

part('Sailing: speed, land and passengers');
{
  const W = world(), a = W.join(), b = W.join(2); W.say(a, 'call', { yaw: 0 }); const B = boats(W)[0]; W.say(a, 'on', { i: B.i }); W.say(b, 'on', { i: B.i }); now += 1000;
  let good = 0, n = 0; const step = BOAT.full * 0.066; W.move(a, a.x, a.z, { yaw: 0 });
  for (; n < 90; n++) if (W.move(a, a.x, a.z + step, { yaw: 0 })) good++;
  ok('a skiff at full sail is never held back', good === n, good + ' of ' + n);
  const s = spot(B.x, B.z, B.yaw, SEATS[1]); ok('the passenger comes along on their seat', Math.hypot(b.x - s.x, b.z - s.z) < 0.01 && b.z > 500, b.z.toFixed(1));
  W.move(b, 0, 300); ok('whatever place a passenger claims', b.z > 500);
  let z = a.z; for (let i = 0; i < 90; i++) W.move(a, a.x, a.z - 3, { yaw: 0 }); const went = z - a.z;
  ok('a skiff at 45 m/s is held to its own pace', went / (90 * 0.066) < BOAT.full * 1.15 + 6 && went < 110, (went / 5.94).toFixed(1) + ' m/s');
  const A = world(), h = A.join(); A.say(h, 'call', { yaw: 0 }); A.say(h, 'on', { i: boats(A)[0].i }); now += 1000;
  let ashore = false; for (let i = 0; i < 60; i++) { A.move(h, h.x, h.z - 0.6, { yaw: Math.PI }); if (heightAt(boats(A)[0].x, boats(A)[0].z) > 0) ashore = true; }
  ok('it cannot be sailed onto the land', !ashore, 'stopped over ' + (-heightAt(boats(A)[0].x, boats(A)[0].z)).toFixed(1) + ' m of water');
  h.x = -18; h.z = 312; A.tick(70); ok('a jump to a Waylamp leaves it behind', !boatOf(A.room, h) && h.z === 312);
  const C = world(), l = C.join(), m = C.join(2); C.say(l, 'call', { yaw: 0 }); C.say(l, 'on', { i: 1 }); C.say(m, 'on', { i: 1 }); l.here = false; l.lostAt = now; C.tick(3000);
  ok('a short break keeps the seat', boats(C)[0].seats[0] === l); C.tick(3000); ok('a longer one gives the helm to the next', boats(C)[0].seats[0] === m);
}

part('Freezing the sea');
{
  const W = world(), a = W.join(); const r = W.say(a, 'ice', { yaw: 0 }), i = ices(W)[0];
  ok('ice forms before the hero, over water only', r.a === 'ice' && i.len <= ICE.len && heightAt(i.x, i.z) < 0, i.len + ' m');
  ok('nobody makes it bigger, longer or elsewhere', (now += 9000, W.say(a, 'ice', { yaw: 0, len: 500, n: 500, x: 300, z: 550, life: 1e9 }), ices(W).every((q) => q.len <= ICE.len && q.endAt - now <= ICE.life * 1000 && Math.hypot(q.x - a.x, q.z - a.z) < ICE.start + 1)));
  W.say(a, 'ice', { yaw: 0.6 }); ok('nor as often as they like', W.say(a, 'ice', { yaw: -0.6 }).why === 'soon');
  const L = world(), q = L.join(); let made = 0, most = 0, whole = 0; for (let k = 0; k < 40; k++) { if (L.say(q, 'ice', { yaw: (k % 5) * 0.4 - 0.8 }).a !== 'no') made++; L.tick(600); most = Math.max(most, ices(L).length); whole = Math.max(whole, ices(L).filter((x) => !x.cracked).length); }
  ok('one player keeps ' + ICE.own + ' whole and never more than ' + ICE.most, most <= ICE.most && whole <= ICE.own, made + ' made in 24 s, ' + whole + ' whole, ' + most + ' in all');
  const F = world(); let all = 0; for (let k = 0; k < 8; k++) { const p = F.join(-60 + k * 14, 482); let z = 440; while (heightAt(p.x, z) > 0) z++; p.z = z - 1; } for (let k = 0; k < 24; k++) { for (const p of F.players) F.say(p, 'ice', { yaw: 0 }); F.tick(1100); all = Math.max(all, ices(F).length); }
  ok('a whole world holds at most ' + ICE.room, all <= ICE.room && all > 12, all + ' at once');
  const M = world(), p = M.join(); M.say(p, 'ice', { yaw: 0 }); M.tick(ICE.crack * 1000 - 200); ok('it is whole at first', !ices(M)[0].cracked); p.log.length = 0; M.tick(400);
  ok('it cracks as a warning', p.log.some((m) => m.a === 'crack' && m.e > 2000)); M.tick(ICE.warn * 1000 + 1200); ok('then melts', !ices(M).length && p.log.some((m) => m.a === 'melt'));
  const H = world(), hs = [0, 1, 2, 3].map(() => H.join()); H.say(hs[0], 'ice', { yaw: 0 }); const I = ices(H)[0];
  for (const x of hs.slice(0, 3)) Object.assign(x, { x: I.x, z: I.z + 4, y: ICE.top }); H.tick(500); ok('it carries ' + ICE.hold, !I.cracked);
  Object.assign(hs[3], { x: I.x, z: I.z + 5, y: ICE.top }); H.tick(100); ok('one more and it gives way early', I.cracked && I.endAt - now <= ICE.warn * 1000);
  const X = world(), s = X.join(), t = X.join(1), gap = (i, b) => Math.hypot(b.x - i.x - Math.sin(i.yaw) * Math.min(i.len, Math.max(0, (b.x - i.x) * Math.sin(i.yaw) + (b.z - i.z) * Math.cos(i.yaw))), b.z - i.z - Math.cos(i.yaw) * Math.min(i.len, Math.max(0, (b.x - i.x) * Math.sin(i.yaw) + (b.z - i.z) * Math.cos(i.yaw))));
  X.say(s, 'call', { yaw: 0 }); const lie = boats(X)[0], was = { x: lie.x, z: lie.z }, at = Math.atan2(lie.x - t.x, lie.z - t.z); t.log.length = 0; X.say(t, 'ice', { yaw: at });
  ok('an empty skiff in the way drifts aside', ices(X).length === 1 && Math.hypot(lie.x - was.x, lie.z - was.z) < 9 && floats(lie.x, lie.z, lie.yaw) && gap(ices(X)[0], lie) > 4 && t.log.some((m) => m.a === 'boat' && Math.abs(m.b.x - lie.x) < 0.01), Math.hypot(lie.x - was.x, lie.z - was.z).toFixed(1) + ' m');
  { const Y = world(), h = Y.join(), w = Y.join(1); Y.say(h, 'call', { yaw: 0 }); const b = boats(Y)[0]; Y.say(h, 'on', { i: b.i }); const go = (d) => { b.x = 0; b.z = w.z + d; Y.room.sea.ice.clear(); now += 9000; return Y.say(w, 'ice', { yaw: 0 }); };
    w.x = 0; const x0 = 0, far = go(12), I = ices(Y)[0]; ok('short of one with somebody aboard the ice ends, and the skiff stays', far.a === 'ice' && I.len < ICE.len && gap(I, b) > 4 && b.x === x0, I.len + ' m long'); ok('and right beside it there is none', go(5).why === 'boat'); }
}
part('Where the water stays water');
{
  const W = world();
  for (const [name, x, z, why] of [['the village', VILLAGE.x, VILLAGE.z, 'village'], ['the homestead', -18, 420, 'house'], ...Object.values(BOSSES).map((b) => ['the arena of ' + b.name, b.arena.x, b.arena.z, 'arena']), ['the edge of the map', 0, 900, 'edge']]) ok('no ice at ' + name, quiet(x, z) === why, quiet(x, z));
  let bad = 0, n = 0; for (let x = -590; x < 590; x += 21) for (let z = -590; z < 590; z += 21) for (const yaw of [0, 1.7, 3.6]) { const q = plan(x, z, yaw); if (q.why) continue; n++; for (let d = 0; d <= q.len; d += 0.5) if (quiet(q.x + Math.sin(yaw) * d, q.z + Math.cos(yaw) * d) || heightAt(q.x + Math.sin(yaw) * d, q.z + Math.cos(yaw) * d) > 0) bad++; }
  ok('no strip anywhere on the map reaches into them or onto land', bad === 0 && n > 500, n + ' strips');
  const p = W.join(); p.flags |= PF.HOME; ok('nobody freezes the sea from inside their house', W.say(p, 'ice', { yaw: 0 }).why === 'here');
  p.flags = PF.GROUNDED; p.y = 30; ok('nor from high up', W.say(p, 'ice', { yaw: 0 }).why === 'here');
  let lost = 0, tried = 0; for (let x = -590; x < 590; x += 13) for (let z = -590; z < 590; z += 13) { if (heightAt(x, z) < 0 || heightAt(x, z) > 3) continue; const m = mooring(x, z, 0); if (!m) continue; tried++; const l = landing(m.x, m.z); if (l && heightAt(l.x, l.z) < -0.8) lost++; if (!l) lost++; }
  ok('from every skiff called at a shore one can step back onto ground', lost === 0, tried + ' shores');
}
part('Walking on water');
{
  const W = world(), a = W.join(AT_SEA.x, AT_SEA.z); a.y = -0.95; let far = 0;
  for (let i = 0; i < 60; i++) if (W.move(a, a.x, a.z + 0.35)) far += 0.35;
  ok('a hero who claims to stand on the open sea stops after a moment', far < 5, far.toFixed(1) + ' m');
  ok('swimming there is fine', W.move(a, a.x, a.z + 0.3, { y: -0.95, state: SWIM, flags: 0 }));
  const b = W.join(); W.say(b, 'ice', { yaw: 0 }); const i = ices(W)[0]; let good = 0; b.z = i.z; for (let k = 0; k < 24; k++) if (W.move(b, i.x, i.z + k * 0.4)) good++;
  ok('on ice it is allowed', good === 24 && onIce(i, b.x, b.z)); const c = W.join(1); good = 0; for (let k = 0; k < 24; k++) if (W.move(c, i.x, i.z + k * 0.4)) good++; ok('for others too', good === 24);
  W.tick(ICE.life * 1000 + 1500); const from = b.z; for (let k = 0; k < 60; k++) W.move(b, b.x, b.z + 0.35); ok('and not once it has melted', b.z - from < 5, (b.z - from).toFixed(1) + ' m of 21');
  const r = W.join(AT_SEA.x, AT_SEA.z); r.y = 0; const z0 = r.z; for (let k = 0; k < 120; k++) W.move(r, r.x, r.z + (k % 6 ? 0.35 : 0), { y: 0 }); ok('stopping for a moment wins no more steps', r.z - z0 < 5, (r.z - z0).toFixed(1) + ' m');
}
part('Made-up messages');
{
  const W = world(), p = W.join(); W.say(p, 'call', { yaw: 0 }); const row = JSON.stringify(boats(W));
  for (const m of [{ a: '__proto__' }, { a: 'constructor' }, { a: 5 }, { a: 'call' }, { a: 'call', yaw: 1e9 }, { a: 'ice', yaw: 'x' }, { a: 'ice', yaw: null }, { a: 'on', i: '1' }, { a: 'on', i: { x: 1 } }]) { now += 9000; W.say(p, m.a, m); }
  ok('do nothing and are counted', JSON.stringify(boats(W)) === row && !ices(W).length && p.bad >= 30, p.bad + ' points');
}

// ---- a real server --------------------------------------------------------------------------------------------------------
part('Through real connections');
const PORT = Number(process.argv[2] || 8791), ORIGIN = 'http://127.0.0.1:' + PORT, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 3000) => { for (const end = performance.now() + ms; performance.now() < end; await wait(15)) { const v = fn(); if (v) return v; } return null; };
const server = http.createServer((_q, res) => { res.writeHead(404); res.end(); }); await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
const coop = attach(server, { origin: ORIGIN }), hub = coop.hub, hero = { id: 'sorrel', lv: 1, w: [HEROES.sorrel.startWeapon, 1], c: null, s: null, sk: 1, ul: 1 };
class Bot {
  constructor(name) { Object.assign(this, { name, log: [], snap: null, seq: 0, fixes: 0, at: { x: SHORE.x, y: 0, z: SHORE.z, yaw: 0, state: GROUND, flags: PF.GROUNDED } }); }
  async enter(m) {
    this.ws = new WebSocket('ws://127.0.0.1:' + PORT + NET.PATH, { headers: { Origin: ORIGIN } }); this.ws.binaryType = 'arraybuffer';
    this.ws.onmessage = (e) => { if (typeof e.data !== 'string') { this.snap = decodeSnapshot(e.data); return; } const q = JSON.parse(e.data); if (q.t === 'fix') this.fixes++; this.log.push(q); };
    await new Promise((r) => { this.ws.onopen = r; }); this.send({ v: PROTOCOL, name: this.name, prof: [hero], open: [], hero: 'sorrel', x: SHORE.x, z: SHORE.z, ...m });
    const w = await until(() => this.log.find((q) => q.t === 'welcome')); this.me = w.you; this.room = w.room; this.timer = setInterval(() => this.tell(), 66); return w;
  }
  send(m) { this.ws.send(JSON.stringify(m)); }
  tell() { if (this.step) this.step(this.at); if (this.ws.readyState === 1) this.ws.send(encodeState({ seq: ++this.seq, speed: 5, hero: 0, hp: 1, enemies: [], ...this.at })); }
  sea(f) { return this.log.findLast((m) => m.t === 'sea' && f(m)); }
  bye() { clearInterval(this.timer); this.ws.close(); }
}
try {
  const a = new Bot('Ada'), b = new Bot('Bo'), w = await a.enter({ t: 'make' }); await b.enter({ t: 'join', room: w.room }); const P = (q) => hub.rooms.get(w.room).players[q.me];
  a.send({ t: 'sea', a: 'call', yaw: 0 }); const c = await until(() => b.sea((m) => m.a === 'boat')); ok('others see the skiff come', !!c);
  a.send({ t: 'sea', a: 'on', i: c.b.i }); await until(() => b.sea((m) => m.a === 'boat' && m.b.s[0] === a.me)); b.send({ t: 'sea', a: 'on', i: c.b.i }); await until(() => a.sea((m) => m.a === 'boat' && m.b.s[1] === b.me));
  const h = spot(c.b.x, c.b.z, 0, SEATS[0]); Object.assign(a.at, { x: h.x, y: BOAT.deck, z: h.z, yaw: 0 }); await wait(1100); a.fixes = 0; a.step = (s) => { s.z += BOAT.speed * 0.066; };
  await wait(2500); a.step = null; await wait(200);
  ok('one sails and the other comes along', P(b).z > SHORE.z + 18 && Math.hypot(P(a).x - P(b).x, P(a).z - P(b).z) < 2.5 && a.fixes === 0, 'both at z ' + P(b).z.toFixed(0) + ', ' + a.fixes + ' corrections');
  const seen = a.snap && a.snap.players.find((q) => q.slot === b.me); ok('and is seen aboard', seen && Math.hypot(seen.x - P(a).x, seen.z - P(a).z) < 3);
  a.send({ t: 'sea', a: 'off' }); b.send({ t: 'sea', a: 'off' }); await wait(100); const z0 = P(a).z; a.step = (s) => { s.y = 0.1; s.z += 0.35; }; await wait(2500); a.step = null;
  ok('stepping off at sea is no way to walk on', P(a).z - z0 < 6 && a.fixes > 0, (P(a).z - z0).toFixed(1) + ' m, sent back ' + a.fixes + ' times');
  const late = new Bot('Cy'), lw = await late.enter({ t: 'join', room: w.room }); ok('a newcomer is told what is on the water', !!(await until(() => late.sea((m) => m.a === 'all' && m.b.length === 1))) && lw.t === 'welcome');
  late.send({ t: 'sea', a: 'ice', yaw: Math.PI / 2 }); late.send({ t: 'sea', a: 'ice', yaw: 0 }); const ice = await until(() => b.sea((m) => m.a === 'ice')); ok('ice one player makes is there for the others', !!ice);
  if (ice) { const i = ice.l[0]; const f = late.fixes; Object.assign(late.at, { x: i.x, y: ICE.top, z: i.z }); let d = 0; late.step = (s) => { d = Math.min(i.n, d + 0.35); s.x = i.x + Math.sin(i.w) * d; s.z = i.z + Math.cos(i.w) * d; }; await until(() => d === i.n, 5000); await wait(250); ok('it carries a walker from end to end', late.fixes === f && d === i.n && Math.abs(P(late).z - late.at.z) < 0.5, d + ' m'); }
  ok('no fault in the server', hub.faults === 0); for (const q of [a, b, late]) q.bye();
} catch (err) { ok('ran to the end', false, err.stack); }
coop.close(); server.closeAllConnections(); server.close();
console.log('\n' + passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
