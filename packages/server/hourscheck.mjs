// World server — hourscheck.mjs. Pretend players ring, keep and hang; no socket and no browser.
// Run: node server/hourscheck.mjs            one part only, to run several at once: node server/hourscheck.mjs rules | yards
import { buildTerrain, heightAt } from '#game/core.js';
import { addHours, hoursTick, hoursUnseat, hoursWelcome } from './hours.mjs';
import { NOTE, KEEP, WAX, PLAY, rateAt } from '#game/worlds/dwamptopia/adventure/hours/rules.js';
import { YARDS, floorY, toWorld } from '#game/worlds/dwamptopia/adventure/hours/yards.js';
import { uncm } from '#game/worlds/dwamptopia/adventure/hours/referee.js';
import { PLANS } from '#game/worlds/dwamptopia/equipment/invent/plans.js';
import { posesOf } from '#game/worlds/dwamptopia/equipment/invent/design.js';

buildTerrain();
const part = process.argv[2] || 'all'; let fails = 0, count = 0;
const ok = (c, what, more = '') => { count++; if (!c) fails++; console.log(c ? 'ok  ' : 'FAIL', what, more); };
const SAY = {}; addHours(SAY, (x, z) => Math.abs(x) < 598 && Math.abs(z) < 598);
const e = (id, x, z, def = {}) => ({ id, x, z, alive: true, def: { radius: 0.5, ...def }, statuses: new Map() });

function world(foes = []) {
  const players = [], heard = new Map(), room = {
    now: 1e6, groups: new Map([['g', { x: foes[0] ? foes[0].x : 0, z: foes[0] ? foes[0].z : 0, reach: 20, members: foes, sts: [] }]]), invent: { list: new Map() },
    time: (n) => n - 5e5, present: () => players.filter((p) => p.here), cast(m) { const s = JSON.stringify(m); for (const p of players) p.link.raw(s); }, tell(p, m) { heard.get(p.slot).push(m); }, pay(p, m) { heard.get(p.slot).push(m); },
  };
  const W = {
    room, players, heard,
    join(slot, x, z) { const p = { slot, x, z, y: heightAt(x, z), here: true, dead: false, away: false, bad: 0 }; p.link = { trouble: (n) => { p.bad += n; }, raw: (s) => heard.get(slot).push(JSON.parse(s)) }; players.push(p); heard.set(slot, []); hoursWelcome(room, p); return p; },
    say(p, m) { const n = heard.get(p.slot).length; SAY.hr(p.link, p, room, m, room.now); return heard.get(p.slot).slice(n); },
    run(sec, each) { for (let i = 0; i < sec * 15; i++) { room.now += 1000 / 15; hoursTick(room, room.now); if (each && each(i / 15)) return true; } return false; },
    all: (p, a) => heard.get(p.slot).filter((m) => m.a === a), ref: () => room.hoursRef,
    /** Stand in a yard, in its own measure. */
    stand(p, Y, a, y, b) { [p.x, p.z] = toWorld(Y, a, b); p.y = floorY(Y) + y; },
  };
  return W;
}
const why = (l) => (l.find((m) => m.a === 'no') || {}).why;

if (part !== 'yards') {
  // ---- Long Note ----
  const X = YARDS[0].x, Z = YARDS[0].z + 40, foes = [e(1, X + 3, Z), e(2, X - 3, Z, { boss: true }), e(3, X, Z + 3, { elite: true }), e(4, X + 14, Z)], W = world(foes), A = W.join(0, X, Z), B = W.join(1, X + 2, Z);
  ok(why(W.say(A, { a: 'note', x: X + 40, z: Z })) === 'far', 'a note rings only within reach');
  W.say(A, { a: 'note', x: X, z: Z }); ok(W.all(B, 'note').length === 1, 'everybody hears a note');
  ok(why(W.say(A, { a: 'note', x: X, z: Z })) === 'one', 'one note at a time');
  const before = JSON.stringify([A.x, A.y, A.z, B.x, B.y, B.z]); W.run(1);
  ok(JSON.stringify([A.x, A.y, A.z, B.x, B.y, B.z]) === before && !W.all(B, 'fix').length, 'nobody is moved or held by it');
  const st = (f) => [...f.statuses.values()][0];
  ok(st(foes[0]).power === NOTE.foe.power && st(foes[2]).power === NOTE.big.power && st(foes[1]).power === NOTE.boss.power && !st(foes[3]), 'monsters slow down, big ones less, bosses hardly, far ones not');
  const until = st(foes[0]).until; W.run(4); ok(st(foes[0]).until === until && until - 1e6 < 3000, 'only for a moment, and once');
  W.run(3); ok(W.ref().notes.length === 0, 'the note ends');
  W.say(A, { a: 'note', x: X, z: Z }); W.run(1); ok(st(foes[0]).until === until, 'a second note is shrugged off');
  ok(rateAt([{ x: 0, z: 0, at: 0 }], 0.1, 0, 100) < NOTE.slow + 0.001 && rateAt([{ x: 0, z: 0, at: 0 }], 9, 0, 100) === 1, 'inside slow, outside not');
  // ---- wax and rest ----
  const V = world(), C = V.join(0, X, Z); let rang = 0; const t0 = V.room.now; for (let i = 0; i < 60 * 4; i++) { V.run(0.25); if (V.say(C, { a: 'note', x: X, z: Z }).some((m) => m.a === 'note')) rang++; }
  ok(rang >= 6 && rang * WAX.cost <= WAX.max + (V.room.now - t0) / 1000 * WAX.back, 'wax limits how often in a minute', rang + ' notes');
  // ---- nonsense ----
  const bad = C.bad; for (const m of [{ a: 'constructor' }, { a: 5 }, { a: 'note', x: 'x', z: 0 }, { a: 'keep', k: 'y', i: 1.5 }, { a: 'keep', k: '../', i: 1 }, { a: 'hang', x: 1e99, y: 0, z: 0, r: 0 }, { a: 'ring', y: -1, n: 0 }]) { V.run(0.4); V.say(C, m); }
  ok(C.bad - bad === 70, 'made-up words are counted against the sender');
  V.run(3); for (let i = 0; i < 40; i++) V.say(C, { a: 'drop' }); ok(C.bad > bad + 70, 'too many words too');
  V.run(3); C.dead = true; ok(why(V.say(C, { a: 'note', x: X, z: Z })) === 'now', 'not while fallen'); C.dead = false;
  // ---- other people's inventions ----
  { const U = world(), O = U.join(0, X, Z), P = U.join(1, X + 2, Z), Q = U.join(2, X, Z + 2), d = PLANS[0].d(), M = { i: 7, o: 0, d, v: 1, seats: new Map(), b: Array.from({ length: posesOf(d) }, () => [X * 100, Math.round(heightAt(X, Z) * 100) + 60, Z * 100, 0, 0, 0, 1000]) }; U.room.invent.list.set(7, M);
    U.run(5, () => { M.b[0] = M.b[0].slice(); M.b[0][0] += 20; });
    ok(why(U.say(P, { a: 'keep', k: 'm', i: 7 })) === 'ask', 'a stranger may not fold my cart');
    ok(!U.ref().slows({ p: 1 }, M) && U.ref().slows({ p: 0 }, M), 'nor slow it, but I may');
    U.say(O, { a: 'mine', on: 1 }); const k = U.say(P, { a: 'keep', k: 'm', i: 7 }).find((m) => m.a === 'kept'); ok(k && k.path.length > 30 && k.s.length > 5, 'once I say yes, they may', k && k.path.length + ' rows');
    ok(!U.all(Q, 'kept').length, 'the path goes only to the one who keeps it');
    M.seats.set(4, 2); ok(why(U.say(P, { a: 'keep', k: 'm', i: 7 })) === 'ask' && why(U.say(O, { a: 'keep', k: 'm', i: 7 })) === 'ask', 'not with somebody else in it, not even the owner'); M.seats.clear();
    U.say(O, { a: 'mine', on: 0 }); ok(!U.ref().slows({ p: 1 }, M), 'yes can be taken back');
    M.o = -1; ok(U.ref().slows({ p: 1 }, M), 'what belongs to nobody is open to all'); M.o = 0;
    ok(why(U.say(P, { a: 'hang', x: P.x * 100 + 3000, y: Math.round(P.y * 100), z: P.z * 100, r: 0 })) === 'far', 'a double is hung close by');
    U.say(P, { a: 'hang', x: P.x * 100, y: Math.round(P.y * 100), z: P.z * 100 + 300, r: 157 }); ok(U.all(Q, 'dbl').length === 1, 'and everybody sees it');
    const D = U.all(Q, 'dbl')[0], h = uncm(D.path), turned = h.at(-1); ok(Math.abs(turned[0] - h[0][0]) < 0.2 && Math.abs(turned[2] - h[0][2]) > 5, 'turned a quarter, it goes the other way');
    U.run(PLAY + 0.5); ok(U.all(Q, 'end').length === 1 && !U.ref().doubles.length, 'then it folds up');
    U.run(5); ok(why(U.say(O, { a: 'keep', k: 'm', i: 7 })) === 'still', 'what stood still has nothing to keep');
M.b[0][0] += 200; U.run(0.2); M.b[0][0] += 200; U.run(2); U.say(O, { a: 'keep', k: 'm', i: 7 }); ok(U.all(O, 'kept').length === 1, 'moved again, kept again');
    U.run(KEEP.hold / 1000 + 1); ok(why(U.say(O, { a: 'hang', x: P.x * 100, y: 0, z: P.z * 100, r: 0 })) === 'none', 'a kept moment does not last for ever');
    hoursUnseat(U.room, P); ok(!U.ref().doubles.some((x) => x.owner === 1 && !x.over), 'who leaves takes their double along'); }
}

// ---- every yard, more than one way ------------------------------------------------------------------------------------------
if (part !== 'rules') {
  const D = Object.fromEntries(YARDS.map((y, i) => [y.id, i]));
  /** Set up one player in a yard. */
  const go = (id, a, y, b) => { const W = world(), Y = YARDS[D[id]], p = W.join(0, Y.x, Y.z); W.stand(p, Y, a, y, b); W.run(0.2); return { W, Y, p, i: D[id], S: W.ref().yards.get(D[id]), won: () => W.all(p, 'pay').length > 0 }; };
  const keep = (g, thing) => g.W.say(g.p, { a: 'keep', k: 'y', i: g.i * 32 + thing }).find((m) => m.a === 'kept');
  /** Hang so that the path starts at (a, y, b) of the yard, turned by r. */
  const hang = (g, a, y, b, r = 0) => { const [x, z] = toWorld(g.Y, a, b); return why(g.W.say(g.p, { a: 'hang', x: Math.round(x * 100), y: Math.round((floorY(g.Y) + y) * 100), z: Math.round(z * 100), r: Math.round(r * 100) })); };
  for (const y of YARDS) { const g = go(y.id, 0, 0, 7); g.W.run(24); ok(!g.won(), y.name + ' does not solve itself'); }

  { const g = go('hoist', 0, 0.2, 0); g.W.run(5); g.W.stand(g.p, g.Y, 0, 3.26, 0); const k = keep(g, 0); g.W.run(0.1);
    const h = hang(g, 0, 3.14, 2.45); let top = 0; g.W.run(5.5, () => { const d = g.W.ref().doubles[0]; if (d) { top = d.body.x[1] - floorY(g.Y) + 0.12; g.W.stand(g.p, g.Y, 0, top, 2.45); } return top > 5.95; });
    g.W.stand(g.p, g.Y, 0, 5.9, 4); g.W.say(g.p, { a: 'ring', y: g.i, n: 0 }); ok(k && !h && top > 5.9 && g.won(), 'Halfway Hoist: ride up, hang the climb at your feet, ride again', top.toFixed(2)); }
  { const g = go('hoist', 0, 0, 2.4); g.W.run(5); g.W.stand(g.p, g.Y, 0, 3.26, 0.9); keep(g, 0); const h = hang(g, 0, 4.4, 5); g.W.run(7); ok(!h && g.won(), 'Halfway Hoist: or let the double knock the bell from below', h || ''); }
  { const g = go('hoist', 0, 0, 0); g.W.stand(g.p, g.Y, 0, 3.2, 4); g.W.say(g.p, { a: 'ring', y: g.i, n: 0 }); ok(!g.won(), 'Halfway Hoist: not from the first board alone'); }

  { const time = (note) => { const g = go('cart', 2, 0, 1.5); let open = 0; g.W.run(8.8, () => { const c = g.S.things.find((o) => o.lead), a = c.body.x; if (note && !g.rang) { const [x] = [(a[0] - g.Y.x) * Math.cos(g.Y.yaw) - (a[2] - g.Y.z) * Math.sin(g.Y.yaw)]; if (x > 0.2) { g.rang = true; const [nx, nz] = toWorld(g.Y, 2.2, -3.2); g.W.say(g.p, { a: 'note', x: nx, z: nz }); } } if (g.S.up > 1.7) open += 1 / 15; }); return open; };
    const plain = time(false), slow = time(true); ok(plain < 0.3 && slow > 1.2, 'Hasty Cart: a long note holds the door open', plain.toFixed(1) + ' s, then ' + slow.toFixed(1) + ' s'); }
  { const g = go('cart', -1, 0, 2.4); let n = 0; g.W.run(20, (t) => { const o = g.S.things[0].body, [ax, az] = toWorld(g.Y, 2, -2), dx = ax - o.x[0], dz = az - o.x[2], d = Math.hypot(dx, dz); g.p.x = o.x[0] - dx / d; g.p.z = o.x[2] - dz / d; if (d > 0.35 && ++n % 4 === 0 && Math.hypot(...o.v) < 1) g.W.say(g.p, { a: 'push', i: g.i * 32, r: Math.round(Math.atan2(dx, dz) * 100) }); void t; return g.S.up > 2; });
    ok(g.S.up > 2, 'Hasty Cart: or lean on the stone until it lies on the plate'); g.W.stand(g.p, g.Y, 2, 0, 5.5); g.W.say(g.p, { a: 'ring', y: g.i, n: 0 }); ok(g.won(), '   and ring the bell inside'); }
  { const g = go('cart', 2, 0, 8); g.W.say(g.p, { a: 'ring', y: g.i, n: 0 }); ok(!g.won(), 'Hasty Cart: not through the wall'); }

  { const g = go('stair', -5.6, 2.4, 0); let fell = 0, slow = 0; const cross = (note) => { let t0 = 0; g.W.run(10, () => { const y = g.S.things[1].body.x[1] - floorY(g.Y); if (note && !g.r && y < 7 && y > 4.5) { const [x, z] = toWorld(g.Y, -0.2, 0); g.r = g.W.say(g.p, { a: 'note', x, z }).length; } if (y < 4.2 && y > 1.4) t0 += 1 / 15; }); return t0; };
    fell = cross(false); slow = cross(true); ok(fell < 0.7 && slow > 1.2, 'Falling Stair: slow slabs stay in reach long enough to climb', fell.toFixed(1) + ' s, then ' + slow.toFixed(1) + ' s'); }
  { const g = go('stair', 4, 0, 3); g.W.run(8.4); const k = keep(g, 2), h = hang(g, 6.2, 5.45, 0); g.W.run(7); ok(k && !h && g.won(), 'Falling Stair: or drop a double on the bell', h || (k ? k.path.length + ' rows' : 'nothing kept')); }

  { const g = go('wheel', 0, 0, 3); g.W.run(1); const v = () => Math.hypot(...g.S.things[0].body.v), a = v(); const [x, z] = toWorld(g.Y, 0, 0); g.W.say(g.p, { a: 'note', x, z }); g.W.run(0.5); ok(a > 4 && v() < 1.1, 'Giddy Wheel: a long note makes it a gentle ride', a.toFixed(1) + ' m/s, then ' + v().toFixed(1)); g.W.stand(g.p, g.Y, 0, 6.2, 2.2); g.W.say(g.p, { a: 'ring', y: g.i, n: 0 }); ok(g.won(), '   and the bell hangs over the ledge'); }
  { const g = go('wheel', 0, 0, 5); g.W.run(7.2); const k = keep(g, 0), P = uncm(k.path), T = P.reduce((a, b) => (b[1] > a[1] ? b : a)), [bx, bz] = toWorld(g.Y, 0, 2.9), y = floorY(g.Y) + 7.3 - T[1] + P[0][1];
    const h = why(g.W.say(g.p, { a: 'hang', x: Math.round((bx - T[0] + P[0][0]) * 100), y: Math.round(y * 100), z: Math.round((bz - T[2] + P[0][2]) * 100), r: 0 })); g.W.run(7); ok(!h && g.won(), 'Giddy Wheel: or hang a board\u2019s round beside the bell', h || ''); }

  { const g = go('clapper', 0, 0, 1); g.W.run(5); const k = keep(g, 0), Y = g.Y, c = Math.cos(Y.yaw), s = Math.sin(Y.yaw), f = uncm(k.path)[0], a = c * (f[0] - Y.x) - s * (f[2] - Y.z), h = hang(g, a, f[1] - floorY(Y), 3); g.W.run(7); ok(!h && g.won(), 'Stray Clapper: the swing, hung six steps further, finds the bell', h || ''); }
  { const g = go('clapper', 1.9, 0, 3); g.W.run(5); g.W.say(g.p, { a: 'ring', y: g.i, n: 0 }); ok(!g.won(), 'Stray Clapper: too high for a hand'); g.W.stand(g.p, g.Y, 1.5, 2.6, 2); g.W.say(g.p, { a: 'ring', y: g.i, n: 0 }); ok(g.won(), '   but not for somebody who comes from above'); }

  { const run = (note) => { const g = go('twins', -7, 0, 0); if (note) { const [x, z] = toWorld(g.Y, -8, 0); g.W.say(g.p, { a: 'note', x, z }); } g.W.say(g.p, { a: 'ring', y: g.i, n: 0 }); g.W.run(1.6); g.W.stand(g.p, g.Y, 7, 0, 0); g.W.say(g.p, { a: 'ring', y: g.i, n: 1 }); return g.won(); };
    ok(!run(false) && run(true), 'Two Tongues: the first bell must sound longer for one runner'); }
  { const g = go('twins', -7, 0, 0), q = g.W.join(1, g.p.x, g.p.z); g.W.stand(q, g.Y, 7, 0, 0); g.W.say(g.p, { a: 'ring', y: g.i, n: 0 }); g.W.run(0.4); g.W.say(q, { a: 'ring', y: g.i, n: 1 }); ok(g.won() && g.W.all(q, 'pay').length === 1, 'Two Tongues: or two friends, and both are paid'); }
}
console.log(fails ? fails + ' of ' + count + ' failed' : 'all ' + count + ' good'); process.exit(fails ? 1 : 0);
