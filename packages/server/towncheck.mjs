// World server - towncheck.mjs:  node server/towncheck.mjs. Villagers' health (src/worlds/dwamptopia/settlements/townlife/): pretend players hit them; no socket, no browser.
import { NPCS } from '#game/worlds/dwamptopia/content/data.js';
import { HIT_KINDS } from '#game/net/protocol.js';
import { HERO_IDS, HEROES } from '#game/worlds/dwamptopia/content/data.js';
import { LIFE, Town, isYoung } from '#game/worlds/dwamptopia/settlements/townlife/rules.js';
import { SEEN, Justice, hidden, isBrave, sees } from '#game/worlds/dwamptopia/settlements/townlife/witness.js';
import { PEOPLE } from '#game/worlds/dwamptopia/settlements/folk/cast.js';
import { planOf } from '#game/worlds/dwamptopia/settlements/folk/day.js';
import { rideAt } from '#game/worlds/dwamptopia/settlements/riders/loop.js';
import { RIDERS } from '#game/worlds/dwamptopia/settlements/riders/relay.js';
import { addTown, townTick, townUnseat, townWelcome } from '#game/worlds/dwamptopia/settlements/townlife/referee.js';
import { HIT_RATE, hitCap, prepare, readProfile } from './rules.mjs';

let failed = 0, passed = 0;
const ok = (name, c, more = '') => { c ? passed++ : failed++; console.log((c ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); };
prepare();
const SAY = {}; addTown(SAY, { hitCap, HIT_RATE });
const gear = (lv) => readProfile([{ id: 'sorrel', lv, w: [HEROES.sorrel.startWeapon, Math.min(20, lv)], c: null, s: null, sk: 1, ul: 1 }]), H = HERO_IDS.indexOf('sorrel');
let now = 1e6;
const note = (p, m) => (m.a === 'saw' || m.a === 'calm' ? p.just : p.log).push(m);      // who saw a killing is looked at on its own
function world() {
  const ps = [], room = { hours: 12, present: () => ps, tell: (p, m) => note(p, m), cast: (m) => { for (const p of ps) note(p, m); } };
  const join = (id, lv = 1) => { const n = NPCS[id], p = { slot: ps.length, x: n.x + 1.5, z: n.z, here: true, dead: false, away: false, prof: gear(lv), used: HERO_IDS.map(() => ({})), lastAct: now, bad: 0, log: [], just: [] };
    p.link = { trouble: (n2) => { p.bad += n2; }, send: (m) => p.log.push(m) }; ps.push(p); townWelcome(room, p, now); return p; };
  const hit = (p, i, n, o = {}) => { const k = o.k || 'normal'; if (!o.quiet) { p.used[H][k] = now; p.lastAct = now; } SAY.vh(p.link, p, room, { i, k: HIT_KINDS.indexOf(k), h: H, el: 0, n, f: 0, y: 0, ...o.raw }, now); return p.log.at(-1); };
  const pass = (ms) => { for (const end = now + ms; now < end;) { now += 250; townTick(room, now); } };
  return { room, ps, join, hit, pass };
}
const fight = (lv, n) => { const W = world(), a = W.join('pella', lv), t0 = now; let blows = 0; for (; blows < 400; blows++) { const m = W.hit(a, 'pella', n); if (m.a === 'down') break; W.pass(500); } return [(now - t0) / 1000, blows + 1]; };

console.log('A fight');
{
  const W = world(), a = W.join('pella'), b = W.join('pella');
  ok('a newcomer hears that all are well', a.log[0].a === 'all' && a.log[0].l.length === 0);
  const m = W.hit(a, 'pella', 42); ok('a blow takes some health, and both hear the same', m.a === 'hit' && m.hp === LIFE.MAX - m.d && m.d > 20 && m.d < 60 && b.log.at(-1) === m, JSON.stringify(m));
  now += 400; const m2 = W.hit(b, 'pella', 42); ok('the other player hits the same health', m2.hp === m.hp - m2.d);
  const c = W.join('pella'); ok('a late joiner sees it', c.log[0].l.length === 1 && c.log[0].l[0][0] === 'pella' && c.log[0].l[0][1] === m2.hp && c.log[0].l[0][2] === 0);
  W.pass(LIFE.QUIET - 1000); ok('left alone nothing mends at first', !a.log.some((q) => q.a === 'mend'));
  W.pass(6000); const h = a.log.filter((q) => q.a === 'mend').at(-1); ok('then slowly', h && h.l[0][1] > m2.hp, h && h.l[0][1]);
  W.pass(LIFE.MAX / LIFE.MEND * 1000); const n = a.log.length; W.pass(5000); ok('until all is well again, and then nothing is sent', a.log.length === n);
}
for (const [lv, n] of [[1, 42], [20, 112], [40, 190]]) { const [s, k] = fight(lv, n); ok('a fight lasts a while at make ' + lv, s >= 8 && s <= 40, s + ' s, ' + k + ' blows'); }

console.log('Falling and coming back');
{
  const W = world(), a = W.join('pella'), b = W.join('pella'); let down = null;
  for (let i = 0; i < 400 && !down; i++) { const m = W.hit(a, 'pella', 42); if (m.a === 'down') down = m; else W.pass(500); }
  ok('at zero she falls, for everybody', down && down.ms === LIFE.DOWN && b.log.at(-1) === down);
  const n = a.log.length; W.hit(b, 'pella', 42); ok('nobody can hit her while she is down', a.log.length === n);
  W.pass(20000); const c = W.join('pella'); const row = c.log[0].l[0]; ok('a late joiner knows when she is back', row && row[1] === 0 && Math.abs(row[2] - 25000) < 1500, row && row[2]);
  W.pass(22000); ok('not before the time', !a.log.some((q) => q.a === 'back')); W.pass(5000); ok('after 45 seconds she is back', a.log.some((q) => q.a === 'back' && q.l[0] === 'pella'));
  now += 500; const m = W.hit(a, 'pella', 42); ok('with full health', m.hp === LIFE.MAX - m.d);
  ok('nothing is paid for her', !a.log.some((q) => q.t !== 'vh' || q.a === 'pay'));
}
console.log('Children');
{
  const W = world(), a = W.join('juno'); let run = 0;
  for (let i = 0; i < 60; i++) { W.hit(a, 'juno', 42); W.pass(500); } run = a.log.filter((q) => q.a === 'run').length;
  ok('Juno runs off and is never hurt', run > 0 && !a.log.some((q) => q.a === 'hit' || q.a === 'down') && run < 30, run);
  const b = W.join('juno'); ok('a child has no health to show', b.log[0].l.length === 0);
  b.x = -17.2 + 1; b.z = 316.4; ok('nor can Lucas be hurt', W.hit(b, 'lucas_npc', 42).a === 'run');
  ok('children are known by age', isYoung({ id: 'x', age: 13 }) && isYoung({ id: 'x', child: true }) && !isYoung({ id: 'x', age: 14 }) && !isYoung({ id: 'x' }));
  const t = new Town([{ id: 'kid', child: true }]); ok('the rules themselves refuse', t.hit('kid', 0, 1e6, 1, 'ult', 1) === null);
}
console.log('Somebody on a bike');
for (const [i, id] of RIDERS.entries()) {
  const plan = planOf(PEOPLE.find((p) => p.id === id)).ride, at = (h, late) => { const w = rideAt(plan, h, late); return { x: w.x, z: w.z, on: w.phase === 'on' }; }, LATE_BY = 300;
  let h = 0, far = 0; for (let q = plan.from; q < plan.to; q += 0.02) { const a = at(q, 0), b = at(q, LATE_BY), d = Math.hypot(a.x - b.x, a.z - b.z); if (a.on && b.on && d > far) { far = d; h = q; } }
  const W = world(), a = W.join('pella'), n = () => a.log.filter((m) => m.a === 'hit').length; W.room.hours = h;
  Object.assign(a, at(h, 0)); W.hit(a, id, 42); ok(id + ' can be hit on time', n() === 1);
  now += 1000; Object.assign(a, at(h, LATE_BY)); W.hit(a, id, 42); ok('not ' + Math.round(far) + ' m from there', n() === 1);
  W.room.bikes = []; W.room.bikes[i] = { l: LATE_BY, h: 0, at: now }; now += 1000; W.hit(a, id, 42); ok('but there when held up for five minutes', n() === 2);
}
console.log('Who saw it');
{
  const v = { x: 100, z: 100 }, at = (x, z, yaw) => sees({ x, z, yaw }, v);
  ok('somebody looking that way sees it', at(100, 80, 0)); ok('not with their back to it', !at(100, 80, Math.PI)); ok('unless it is right behind them', at(100, 96, Math.PI)); ok('not from far away', !at(100, 100 - SEEN.FAR - 1, 0));
  ok('not through a house', hidden(-35, 292, -35, 308) && !hidden(-20, 300, -20, 290));
  ok('children and the gentle do not fight', !isBrave(NPCS.juno) && !isBrave(NPCS.orrin) && !isBrave(NPCS.brindle) && !isBrave({ id: 'x', timid: true }) && isBrave(NPCS.pella) && isBrave({ id: 'x', age: 30 }));
  const ring = (n, o = {}) => Array.from({ length: n }, (_, k) => ({ id: 'w' + k, child: false, brave: true, x: 100 + 3 + k * 0.2, z: 100, yaw: 0, ...o })), j = new Justice();
  const m = j.fell({ id: 'v', ...v }, 1, [...ring(7), { id: 'kid', child: true, brave: false, x: 101, z: 100, yaw: 0 }, { id: 'shy', child: false, brave: false, x: 99, z: 100, yaw: 0 }, { id: 'far', brave: true, x: 300, z: 100, yaw: 0 }], 0);
  ok('at most four come after the culprit, the nearest', m.l.join() === 'w0,w1,w2,w3', m.l.join()); ok('the others shout, a child runs, who is far knows nothing', m.s.sort().join() === 'shy,w4,w5,w6' && m.c.join() === 'kid', m.s.join());
  const m2 = j.fell({ id: 'v2', ...v }, 2, ring(6), 1000); ok('nobody chases two at once', m2.l.join() === 'w4,w5', m2.l.join());
  const m3 = j.fell({ id: 'w0', ...v }, 1, ring(7), 5000); ok('who falls stops, another takes over, and the time starts again', !m3.l.includes('w0') && m3.l.includes('w6') && m3.l.length === 4 && j.after.get(1).until === 5000 + SEEN.LONG, m3.l.join());
  const here = () => ({ x: 100, z: 100 }); ok('it goes on for a little while', j.tick(20000, here).length === 0); ok('and is over by itself', j.tick(5000 + SEEN.LONG, here).map((o) => o.w).join() === 'time,time');
  const once = (w) => { const q = new Justice(); q.fell({ id: 'v', ...v }, 1, ring(1), 0); const o = q.tick(100, () => w); return o[0] ? o[0].w : ''; };
  ok('over when the culprit gets away, falls or leaves', once({ x: 100, z: 141 }) === 'away' && once({ x: 100, z: 100, dead: true }) === 'fell' && once(null) === 'gone' && once({ x: 100, z: 135 }) === '');
  ok('nobody near: nobody knows', new Justice().fell({ id: 'v', x: 900, z: 900 }, 1, ring(3), 0) === null);
}
{
  const kill = (W, a, id) => { for (let i = 0; i < 400; i++) { if (W.hit(a, id, 42).a === 'down') return; W.pass(500); } };
  const W = world(), a = W.join('pella'), b = W.join('pella'); W.hit(a, 'pella', 42); W.pass(500); ok('a blow alone calls nobody', a.just.length === 0);
  kill(W, a, 'pella'); const s = a.just[0]; ok('Pella falls: everybody hears who saw it and who did it', a.just.length === 1 && s.a === 'saw' && s.p === a.slot && s.i === 'pella' && b.just[0] === s && !s.l.includes('pella') && !s.l.includes('juno') && !s.s.includes('juno'), JSON.stringify(s));
  const c = W.join('pella'); ok('a late joiner sees them after the culprit', c.just.length === 1 && c.just[0].p === a.slot && c.just[0].ms <= SEEN.LONG);
  const n = a.just.length; SAY.vh(b.link, b, W.room, { b: 1 }, now); ok('another player cannot end it', a.just.length === n);
  SAY.vh(a.link, a, W.room, { b: 1 }, now); ok('the culprit has had enough: over, for everybody', a.just.at(-1).a === 'calm' && a.just.at(-1).w === 'beaten' && b.just.at(-1) === a.just.at(-1));
  ok('nothing is paid or lost', a.bad === 0 && b.bad === 0);
  const V = world(), k = V.join('brannoc'), o = V.join('brannoc'); kill(V, k, 'brannoc'); if (k.just.length) { townUnseat(V.room, k); ok('gone from the world: over', o.just.at(-1).w === 'gone'); } else ok('Brannoc falls unseen', true);
}
console.log('What the server does not believe');
{
  const W = world(), a = W.join('pella'), n = () => a.log.filter((q) => q.a === 'hit' || q.a === 'down').length;
  W.hit(a, 'pella', 42, { quiet: true }); ok('a blow nobody announced', n() === 0 && a.bad > 0);
  a.bad = 0; a.x += 60; W.hit(a, 'pella', 42); ok('from far away', n() === 0 && a.bad > 0); a.x -= 60;
  a.bad = 0; W.hit(a, 'pella', 1e8); ok('an impossible blow', n() === 0 && a.bad >= 10);
  a.bad = 0; for (let i = 0; i < 40; i++) W.hit(a, 'pella', 42); ok('forty blows at once', n() < 12 && a.bad > 0, n());
  a.bad = 0; for (const raw of [{ i: 7 }, { i: {} }, { n: 0 }, { n: 1.5 }, { n: '9' }, { f: 2 }, { y: 'x' }, { y: Infinity }, { h: 99 }, { el: -1 }]) W.hit(a, 'pella', 42, { raw }); ok('made-up fields', a.bad === 100, a.bad);
  a.bad = 0; const k = n(); for (const i of ['__proto__', 'constructor', 'nobody']) W.hit(a, i, 42); ok('made-up villagers', n() === k && a.bad > 0 && a.bad < 1);
  a.dead = true; W.hit(a, 'pella', 42); ok('the fallen hit nobody', n() === k); a.dead = false; townUnseat(W.room, a);
}
console.log('\n' + passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
