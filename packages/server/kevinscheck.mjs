// World server: kevinscheck.mjs. The rules of the slime factory with a made-up clock. Real connections: kevinsnet.mjs.
//   node server/kevinscheck.mjs
import { Kevins, placeAt, open, spot, LEVER, HOPPER, MAKE, ARC, AUTO, YARD_MOST, MOST, FEEDS, CHEW, FOODS, ROAM, FOLLOW, HELD, STACK, LEAVE } from '#game/worlds/dwamptopia/settlements/kevins/rules.js';
import { NPCS, VILLAGE } from '#game/worlds/dwamptopia/content/data.js';
import { PATCHES, AGAIN, YARD_START } from '#game/worlds/dwamptopia/settlements/kevins/town.js';
import { STATS, HOPS, MEND, MEADOW_BACK } from '#game/worlds/dwamptopia/settlements/kevins/fight.js';

let failed = 0, passed = 0;
const ok = (name, c, more = '') => { c ? passed++ : failed++; console.log((c ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); };
const FOOD = [...FOODS][0];
function rng(seed) { let s = seed; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function world(seed = 5) {
  const W = { now: 1000, players: [], log: [] }, K = W.K = new Kevins({ cast(m, not) { W.log.push(m); for (const p of W.players) if (p !== not) p.log.push(m); }, tell(p, m) { p.log.push(m); }, players: () => W.players.filter((p) => p.here) }, rng(seed));
  W.join = (x = LEVER.x, z = LEVER.z) => { const p = { slot: W.players.length, x, z, here: true, dead: false, away: false, log: [] }; W.players.push(p); return p; };
  W.run = (ms) => { for (const end = W.now + ms; W.now < end;) { W.now += 250; K.tick(W.now); } };
  W.say = (p, a, more = {}) => { p.log.length = 0; W.bad = K.hear(p, { a, ...more }, W.now); return p.log.at(-1); };
  W.free = () => [...K.list.values()].filter((k) => k.r[2] === ROAM && k.born + ARC < W.now);
  W.beside = (p, k) => { const q = K.at(k, W.now); p.x = q.x; p.z = q.z; }; return W;
}

console.log('The machine');
{
  const W = world(), a = W.join(), b = W.join();
  ok('the machine, its lever and its yard stand on open ground', open(LEVER.x - 3, LEVER.z) && open(spot(0, 8.6).x, spot(0, 8.6).z));
  W.run(AUTO * 3); ok('it runs by itself while somebody is near', W.K.list.size >= 2, W.K.list.size + ' in ' + AUTO * 3 / 1000 + ' s');
  const E = world(); E.join(-400, -300); E.run(AUTO * 4); ok('and rests when nobody is', E.K.list.size === 0);
  W.run(20000); const m = W.say(a, 'lever'); ok('the lever makes one, and everybody hears of it', m.a === 'new' && m.p === a.slot && b.log.at(-1) === m);
  let made = 1; for (let i = 0; i < 60; i++) { W.now += 500; if (W.say(a, 'lever').a === 'new') made++; } ok('one player cannot pull it all the time', made <= 7, made + ' in 30 s of hammering');
  const c = W.join(100, 300); ok('nor from far away', W.say(c, 'lever').why === 'far');
  W.run(60000); a.x = HOPPER.x; a.z = HOPPER.z; const f = W.say(a, 'put', { f: FOOD }); W.run(MAKE * 4 + 5000); const k = W.K.list.get(f.r[0]); ok('one made from food follows who fed the machine', k && k.r[2] === FOLLOW && k.p === a);
  W.say(a, 'put', { f: 'constructor' }); ok('it does not eat words', W.bad > 0);
}
{ let tongs = 0; const n = 20000, W = world(77), p = W.join(); for (let i = 0; i < n; i++) { W.now += 20000; W.K.jobs = []; W.K.make(p, 'self', W.now); for (const k of W.K.list.values()) tongs += k.r[1]; W.K.list.clear(); } ok('about one in twenty is a Tong', tongs / n > 0.044 && tongs / n < 0.056, (tongs / n * 100).toFixed(2) + ' %'); }

console.log('Where they are');
{
  const W = world(), a = W.join(); a.x = spot(0, 8).x; a.z = spot(0, 8).z; for (let i = 0; i < 8; i++) { W.say(a, 'lever'); W.run(9000); } let jump = 0, shut = 0, n = 0, acts = new Set();
  const P = {}, Q = {}; for (const r of W.K.rows()) if (r[2] === ROAM) for (let t = r[5]; t < r[5] + 200000; t += 50) { placeAt(r, t, P); placeAt(r, t + 50, Q); jump = Math.max(jump, Math.hypot(P.x - Q.x, P.z - Q.z)); acts.add(P.act); n++; if (P.act === 'rest' && !open(P.x, P.z)) shut++; }
  ok('they never jump from place to place', n > 0 && jump < 0.7, jump.toFixed(2) + ' m in 50 ms'); ok('never rest inside something', shut === 0); ok('they hop, rest and nap', ['hop', 'rest', 'nap', 'fly'].every((q) => acts.has(q)), [...acts].join(' '));
}
console.log('Many of them');
{
  const W = world(9), ps = Array.from({ length: 8 }, () => W.join()); let most = 0, piles = 0, ponds = 0, led = 0; for (let i = 0; i < 1800; i++) { for (const p of ps) W.say(p, 'lever'); W.run(1000); most = Math.max(most, W.K.list.size); }
  for (const p of ps) p.log.length = 0; for (const m of W.log) if (m.a === 'is') for (const r of m.l) { if (r[2] === STACK) piles++; if (r[2] === LEAVE && r[8] === 1) ponds++; if (r[2] === FOLLOW) led++; }
  ok('eight players at the lever for half an hour do not fill the world', most <= MOST + 6, 'at most ' + most); ok('the old ones hop into the pond', ponds > 20, ponds); ok('they pile up now and then', piles > 4, piles); ok('and run after somebody', led > 2, led);
  const y = W.free().length; W.run(90000); ok('the yard thins out again', W.free().length <= YARD_MOST + 4, y + ' then ' + W.free().length);
}
console.log('Holding, feeding, keeping');
{
  const W = world(3), a = W.join(), b = W.join(); W.say(a, 'lever'); W.run(MAKE + 3000); const k = W.free()[0], i = k.r[0]; W.beside(a, k); b.x = a.x; b.z = a.z;
  W.say(a, 'take', { i }); ok('one player lifts it', k.r[2] === HELD && k.p === a); ok('another cannot take it from their arms', W.say(b, 'take', { i }).why === 'held');
  W.say(a, 'down', { x: a.x + 1, z: a.z }); ok('set down, it follows for a while', k.r[2] === FOLLOW); W.run(70000); ok('and then goes its own way', k.r[2] !== FOLLOW || k.p === b || k.until > W.now);
  if (k.r[2] !== ROAM) { W.K.roam(k, W.now); } W.beside(a, k); W.say(a, 'take', { i }); W.say(a, 'toss', { x: a.x, z: a.z, h: 1, tx: a.x - 5, tz: a.z }); ok('it can be thrown a little way', k.r[2] === ROAM && k.r[8] > 0); W.beside(a, k);
  W.run(1500); W.beside(a, k); W.say(a, 'take', { i }); W.say(a, 'toss', { x: a.x, z: a.z, h: 1, tx: a.x + 300, tz: a.z }); ok('but not across the island', W.bad > 0 && Math.hypot(k.r[3] - a.x, k.r[4] - a.z) < 3);
  W.run(1000); W.beside(a, k); let m = W.say(a, 'feed', { i, f: FOOD }); ok('a first meal is counted', a.log.some((q) => q.a === 'fed' && q.n === 1)); ok('it chews before the next', W.say(a, 'feed', { i, f: FOOD }).why === 'full');
  W.now += CHEW + 100; for (let n = 1; n < FEEDS; n++) { m = W.say(a, 'feed', { i, f: FOOD }); W.now += CHEW + 100; } ok('then it is theirs, once', m.a === 'mine' && m.p === a.slot && !W.K.list.has(i) && W.say(b, 'feed', { i, f: FOOD }).why === 'gone');
  a.x = LEVER.x; a.z = LEVER.z; W.run(30000); W.say(a, 'lever'); W.run(MAKE + 3000); const q = W.free().at(-1); W.beside(a, q); W.say(a, 'take', { i: q.r[0] }); ok('carried home, it stays there', W.say(a, 'home').a === 'mine' && !W.K.list.has(q.r[0]));
  W.say(b, 'pal', { k: 1 }); const c = W.join(); W.K.welcome(c, W.now); ok('a newcomer hears who walks with whom', c.log.at(-1).a === 'all' && c.log.at(-1).w[0][1] === 1);
  a.x = LEVER.x; a.z = LEVER.z; W.run(20000); W.say(a, 'lever'); W.run(MAKE + 3000); const z = W.free().at(-1); W.beside(a, z); W.say(a, 'take', { i: z.r[0] }); a.here = false; W.K.leave(a, W.now); ok('whoever leaves lets go', z.r[2] === ROAM && !z.p);
  for (const o of [{ a: '__proto__' }, { a: 'constructor' }, { a: 5 }, { a: 'take', i: '1' }, { a: 'feed', i: 1, f: {} }, { a: 'pal', k: 7 }]) { W.now += 2000; ok('made-up words are counted: ' + JSON.stringify(o), W.K.hear(b, o, W.now) > 0); }
}

console.log('A fight');
{
  const W = world(9), K = W.K, a = W.join(), b = W.join(); W.run(AUTO * 2); const hp = (k) => k.hp, one = () => W.free()[0], hit = (p, k, n) => { W.beside(p, k); p.x += 1.2; p.log.length = 0; b.log.length = 0; return K.hurt(k.r[0], p, n, W.now); };
  const k = one(), i = k.r[0], before = { ...K.at(k, W.now) }; hit(a, k, 30); const m = b.log.find((q) => q.a === 'hit'); ok('a blow takes health, the same for everybody', m && m.hp === STATS[k.r[1]].maxHp - 30 && a.log.some((q) => q === m));
  W.now += 400; const after = K.at(k, W.now); ok('and pushes it away from who struck', Math.hypot(after.x - a.x, after.z - a.z) > Math.hypot(before.x - a.x, before.z - a.z) + 0.4);
  W.say(a, 'feed', { i, f: FOOD }); W.beside(a, k); ok('it will not eat from anybody right after', W.say(a, 'feed', { i, f: FOOD }).why === 'wary');
  a.log.length = 0; W.run(16000); const mad = a.log.filter((q) => q.a === 'mad'); ok('it hops back, a few times and no more', mad.length >= 1 && mad.length <= HOPS && mad.every((q) => q.p === a.slot), mad.length);
  W.run(MEND + 2000); ok('left alone it is well again', hp(k) === STATS[k.r[1]].maxHp && a.log.some((q) => q.a === 'well' && q.l.includes(i)));
  hit(b, k, 40); hit(a, k, 60); const c = W.join(); K.welcome(c, W.now); ok('a newcomer hears of the wound', c.log.at(-1).h.some(([j, h]) => j === i && h === hp(k)));
  hit(a, k, 9999); const won = b.log.find((q) => q.a === 'won'); ok('the last blow sends it home, and both who fought get something', won && won.i === i && !K.list.has(i) && won.l.length === 2 && won.l.every((q) => q[1] >= 1), JSON.stringify(won && won.l));
  ok('it cannot be beaten twice', !K.hurt(i, a, 10, W.now)); const was = K.list.size; W.run(26000); ok('the machine makes another one', K.list.size > was);
}
{
  const W = world(3), K = W.K, a = W.join(); let paid = 0, beaten = 0; for (let n = 0; n < 400; n++) { W.now += 1500; K.jobs = []; K.endAt = 0; K.make(a, 'self', W.now - 20000); const k = [...K.list.values()].at(-1); a.log.length = 0; if (K.hurt(k.r[0], a, 9999, W.now)) { beaten++; paid += a.log.find((q) => q.a === 'won').l[0][1] > 0 ? 1 : 0; } }
  ok('beating them all day does not pay all day', beaten > 300 && paid <= 26, paid + ' paid of ' + beaten + ' in ten minutes');
}
{
  const W = world(21), K = W.K, a = W.join(), b = W.join(); W.run(AUTO * 2); const k = W.free()[0], i = k.r[0]; W.beside(a, k); W.say(a, 'take', { i }); ok('nobody can hurt one that is held', k.r[2] === HELD && !K.hurt(i, b, 50, W.now));
  const toss = (d) => { const x = a.x, z = a.z; for (let q = 0; q < 40; q++) { const g = q * 0.6, tx = x + Math.sin(g) * d, tz = z + Math.cos(g) * d; if (open(tx, tz)) { W.say(a, 'toss', { x, z, h: 1, tx, tz }); return; } } };
  toss(2); W.run(3000); ok('a gentle throw does not hurt', k.hp === undefined || k.hp === STATS[k.r[1]].maxHp); let n = 0; for (; n < 12 && K.list.has(i); n++) { W.run(200); W.beside(a, k); W.say(a, 'take', { i }); if (k.r[2] !== HELD) continue; toss(8); W.run(2500); }
  ok('hard throws do, until it goes home', !K.list.has(i), n + ' throws'); ok('and nobody is left holding it', !K.heldBy(a));
  a.x = -28; a.z = 400; ok('the slimes of the meadow can be fought too', K.hurt(-1, a, 9999, W.now) && !K.hurt(-1, a, 5, W.now)); W.run(MEADOW_BACK + 2000); ok('and come back later', !!K.loose(-1, W.now)); ok('there are only so many', !K.hurt(-6, a, 5, W.now) && !K.hurt(-99, a, 5, W.now));
}
console.log('In the village');
{
  const now = 5e6, log = [], a = { slot: 0, x: -18.6, z: 323, here: true, dead: false, away: false }, K = new Kevins({ cast: (m) => log.push(m), tell: (_p, m) => log.push(m), players: () => [a] }, rng(4), true); K.welcome(a, now); let t = now;
  const run = (ms) => { for (const e = t + ms; t < e;) { t += 250; K.tick(t); } }, town = () => PATCHES.map(([x, z, , kind]) => [...K.list.values()].filter((k) => k.r[1] === kind && Math.hypot(K.at(k, t).x - x, K.at(k, t).z - z) < 3).length);
  ok('all are there with the very first message', log[0].a === 'all' && log[0].l.length === PATCHES.length + YARD_START && town().every((n) => n === 1), log[0].l.length); ok('Tong is near the start', Math.hypot(PATCHES[0][0] - a.x, PATCHES[0][1] - a.z) < 12 && PATCHES[0][3] === 1);
  const doors = VILLAGE.buildings.map((b) => ({ x: b.x + Math.sin(b.yaw) * (b.d / 2 + 0.8), z: b.z + Math.cos(b.yaw) * (b.d / 2 + 0.8), id: b.id })); let shut = [], far = 0, bad = 0;
  for (const [x, z, r] of PATCHES) { for (let q = 0; q < 24; q++) if (!open(x + Math.sin(q) * r, z + Math.cos(q) * r)) bad++; for (const d of doors) if (Math.hypot(d.x - x, d.z - z) < r + 1.2) shut.push(d.id); for (const n of Object.values(NPCS)) if (Math.hypot(n.x - x, n.z - z) < r + 2.2) shut.push(n.id); for (const n of Object.values(VILLAGE.props)) if (Math.hypot(n.x - x, n.z - z) < r + 1.5) shut.push('prop'); }
  ok('on open ground, not at a door, a counter or somebody to talk to', bad === 0 && !shut.length, bad + ' ' + shut); for (let n = 0; n < 1200; n++) { run(500); if (n === 0) far = 0; if (town().some((c) => c < 1)) far++; } ok('ten minutes later they still are', far === 0, far); ok('and the yard is not too full', K.list.size <= PATCHES.length + YARD_MOST + 3, K.list.size);
  const tong = [...K.list.values()].find((k) => k.r[1] === 1 && k.tie); K.hurt(tong.r[0], a, 9999, t); run(1000); ok('a beaten Tong is gone', town()[0] === 0); run(AGAIN[1] + 4000); ok('and another one is back within minutes', town()[0] === 1);
  const k = [...K.list.values()].find((q) => q.tie && !q.r[1]), n = town().reduce((x, y) => x + y); const q = K.at(k, t); a.x = q.x; a.z = q.z; K.hear(a, { a: 'take', i: k.r[0] }, t); a.x = 20; a.z = 340; run(2000); ok('one that is carried off leaves its patch', town().reduce((x, y) => x + y) === n - 1 && K.heldBy(a) === k); K.hear(a, { a: 'down', x: a.x, z: a.z }, t); run(AGAIN[0] + 4000); ok('which is filled again', town().every((c) => c === 1) && K.list.has(k.r[0]));
}
console.log('\n' + passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
