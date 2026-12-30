// World server: raisecheck.mjs. Pretend players build, break and fall; no socket and no browser.
// Run: node server/raisecheck.mjs
import { buildTerrain, heightAt } from '#game/core.js';
import { Referee, BLOW } from '#game/worlds/dwamptopia/housing/raise/referee.js';
import { DIR, FLOOR, H, LIMIT, RAMP, ROOF, S, UP, WALL, atLot, keptAt, keptFor, safeRow, rowOf, standing, strength } from '#game/worlds/dwamptopia/housing/raise/rules.js';
import { through } from '#game/mechanics/climb/solids.js';

buildTerrain(); let fails = 0, count = 0;
const ok = (c, what, more = '') => { count++; if (!c) fails++; console.log(c ? 'ok  ' : 'FAIL', what, more); };
let now = 1e6;
/** A wide, open, fairly flat place. */
function field() {
  for (let i = -100; i < 100; i++) for (let j = -100; j < 100; j++) {
    let good = true; const h = heightAt(i * S, j * S); if (h < 3) continue;
    for (let a = -2; a <= 8 && good; a++) for (let b = -2; b <= 4 && good; b++) { const x = (i + a) * S, z = (j + b) * S; if (Math.abs(heightAt(x, z) - h) > 0.6 || keptAt(x, z) || keptAt(x + 2, z + 2) || atLot(x, z, 6)) good = false; }
    if (good) return [i, j, Math.round(h * 4)];
  }
  throw new Error('no field');
}
const [I, J, Y] = field(), ground = () => Y / 4;
function world(opts = {}) {
  const players = [], heard = new Map(), R = new Referee({ tell: (p, m) => heard.get(p.slot).push(m), cast: (m, but) => { for (const p of players) if (p !== but) heard.get(p.slot).push(m); } }, { ground, ...opts });
  R.players = () => players; let n = 0;
  const W = { R, players, join(slot, i = I, j = J) { const p = { slot, x: (i + 0.5) * S, z: (j + 0.5) * S, y: Y / 4, here: true, dead: false }; players.push(p); heard.set(slot, []); return p; },
    say(p, m) { now += 200; const k = heard.get(p.slot).length; W.bad = R.hear(p, m, now); return heard.get(p.slot).slice(k); },
    put: (p, k, i, j, y = Y, r = 0) => W.say(p, { a: 'put', k, i, j, y, r, m: 0, n: ++n }), all: (p, a) => heard.get(p.slot).filter((m) => m.a === a), run(sec) { for (let t = 0; t < sec; t += 0.25) { now += 250; R.tick(now); } } };
  return W;
}
const why = (l) => (l.find((m) => m.a === 'no') || {}).why, id = (l) => { const m = l.find((q) => q.a === 'is'); return m ? m.l[0][0] : 0; };

// ---- standing and holding ----
{ const W = world(), A = W.join(0), B = W.join(1, I + 1, J + 2);
  const a = id(W.put(A, WALL, I, J + 1)); ok(a > 0 && W.all(B, 'is').length === 1, 'a wall goes up and the other player sees it');
  ok(why(W.put(B, WALL, I, J + 1)) === 'taken', 'one place, one wall'); ok(why(W.put(B, WALL, I, J + 1, Y + 4)) === 'taken', 'nor half a storey into it');
  ok(why(W.put(A, FLOOR, I, J, Y + 3 * UP)) === 'air', 'nothing hangs in the air'); const f = id(W.put(A, FLOOR, I, J, Y + UP)); ok(f > 0, 'a floor holds on to the top of the wall');
  const f2 = id(W.put(B, FLOOR, I + 1, J, Y + UP)), r = id(W.put(B, ROOF, I + 1, J, Y + UP)); ok(f2 > 0 && r > 0, 'somebody else goes on building from there');
  ok(why(W.say(B, { a: 'off', i: a })) === 'yours', 'nobody takes another player\'s piece down'); A.dead = true; ok(why(W.put(A, WALL, I, J)) === 'now', 'not while fallen'); A.dead = false;
  W.say(A, { a: 'off', i: a }); const g = W.all(B, 'gone')[0]; ok(g && g.l.length === 4 && W.R.size === 0, 'the support goes and everything on it falls', JSON.stringify(g && g.l)); ok(g.l[0][0] === a && g.l.every((q, n) => !n || q[1] >= g.l[n - 1][1]), 'one after the other'); }
{ const W = world(), A = W.join(0); const a = id(W.put(A, WALL, I, J + 1)), b = id(W.put(A, WALL, I + 1, J + 1)); W.put(A, FLOOR, I, J, Y + UP); W.put(A, FLOOR, I + 1, J, Y + UP); W.say(A, { a: 'off', i: a }); ok(W.R.size === 3, 'with a second support it stays up'); W.say(A, { a: 'off', i: b }); ok(W.R.size === 0, 'and falls with the last one'); }
// ---- ramps ----
{ const W = world(), A = W.join(0); let good = 0; for (let n = 0; n < 3; n++) { if (id(W.put(A, RAMP, I + 1 + n, J, Y + n * UP, 1))) good++; A.x = (I + 1.9 + n) * S; A.y = Y / 4 + H * (n + 0.9); }
  ok(good === 3, 'three ramps, each from the top of the last'); const s = W.R.solids, z = (J + 0.5) * S;
  let last = 0, smooth = true; for (let x = (I + 1) * S + 0.05; x < (I + 4) * S; x += 0.2) { const h = s.floor(x, z, last + Y / 4 + 0.45, 0.01) - Y / 4; if (h - last > 0.3 || h < last - 0.01) smooth = false; last = h; } ok(smooth && last > 3 * H - 0.3, 'feet run up them without a step', last.toFixed(2));
  ok(s.floor((I + 1.8) * S, z, Y / 4 + 0.45, 0.01) < 0 && s.ceiling((I + 1.8) * S, z, Y / 4) > Y / 4 + 1.8, 'one walks under the high end'); const o = s.resolve((I + 1.6) * S, z, 0.35, Y / 4 + 0.45, { x: 0, z: 0, hit: false }); ok(o.x < (I + 2.6) * S && Math.abs(o.z - z) < 0.01, 'and is pushed back gently where it is low');
  ok(!through(s, { x: (I + 1.1) * S, y: Y / 4 + 0.3, z }, { x: (I + 1.2) * S, y: Y / 4 + 0.6, z }), 'the server lets who runs up pass'); }
// ---- people, limits, words ----
{ const W = world(), A = W.join(0), B = W.join(1, I + 1, J); ok(why(W.put(A, RAMP, I + 1, J, Y, 1)) === 'body' && why(W.put(A, ROOF, I + 1, J)) === 'body', 'not on top of other people'); B.x += 40; B.here = true; ok(id(W.put(A, RAMP, I + 1, J, Y, 1)) > 0, 'once they are gone it goes up');
  ok(why(W.put(B, WALL, I, J)) === 'far', 'not from far away'); const before = W.bad; for (const m of [{ a: 'constructor' }, { a: 'put', k: 9, i: 0, j: 0, y: 0, r: 0, m: 0, n: 1 }, { a: 'put', k: 0, i: 0.5, j: 0, y: 0, r: 0, m: 0, n: 1 }, { a: 'off', i: '1' }]) { W.say(A, m); if (!(W.bad >= 10)) ok(false, 'nonsense counts', JSON.stringify(m)); } ok(before === 0, 'honest words cost nothing'); }
{ const W = world({ limit: { ...LIMIT, stock: 6, back: 0 } }), A = W.join(0); for (let n = 0; n < 3; n++) W.put(A, WALL, I + n, J); ok(why(W.put(A, WALL, I, J + 1)) === 'stock' && W.R.size === 3, 'wood runs out'); const q = [...W.R.grid.all.keys()]; W.say(A, { a: 'off', i: q[0] }); ok(id(W.put(A, WALL, I, J + 1)) > 0, 'a piece taken down gives its wood back'); }
{ const W = world({ limit: { ...LIMIT, mine: 2 } }), A = W.join(0); W.put(A, WALL, I, J); W.put(A, WALL, I + 1, J); ok(why(W.put(A, WALL, I, J + 1)) === 'mine', 'so many pieces for one player'); W.R.leave(0); ok([...W.R.grid.all.values()].every((q) => q.o === -1), 'what is left behind belongs to nobody'); }
{ const W = world(), A = W.join(0); let slow = 0; for (let n = 0; n < 60; n++) { now -= 195; if (why(W.put(A, WALL, I, J)) === 'fast') slow++; } ok(slow > 20, 'nobody sends hundreds a second', slow); }
// ---- blows ----
{ const W = world(), A = W.join(0), B = W.join(1, I, J); const a = id(W.put(A, WALL, I, J + 1)); W.put(A, FLOOR, I, J, Y + UP); now += 5000; const q = W.R.grid.all.get(a);
  W.R.strike(A, 'normal', 0, false, now); W.run(0.5); ok(q.hurt === 0, 'one\'s own blows leave the wall alone'); let n = 0; while (W.R.grid.all.has(a) && n < 20) { W.R.strike(B, 'normal', 0, false, now); W.run(0.5); n++; } ok(n === Math.ceil(120 / BLOW.normal), 'another player breaks through', n + ' blows'); ok(W.R.size === 0 && W.all(A, 'gone').some((m) => m.why === 'broke' && m.l.length === 2), 'and the floor above comes down'); }
{ const W = world({ land: (p) => (p.slot === 1 ? 'village' : '') }), A = W.join(0), B = W.join(1); W.put(A, WALL, I, J + 1); ok(why(W.put(B, WALL, I, J)) === 'village', 'a guest builds nothing in a village'); now += 5000; W.R.strike(B, 'ult', 0, false, now); W.run(0.5); ok(W.R.size === 1, 'and breaks nothing there');
  A.x += 4 * S; for (const [i, j, r] of [[I, J, 0], [I, J, 1], [I + 1, J, 1]]) { A.x = (I + 2) * S; W.put(A, WALL, i, j, Y, r); } ok(W.R.size === 4 && W.R.shutIn(B) && !W.R.shutIn(A), 'walls all round: shut in'); now += 5000; let n = 0; while (W.R.size === 4 && n < 9) { W.R.strike(B, 'normal', 0, false, now); W.run(0.5); n++; } ok(W.R.size === 3 && !W.R.shutIn(B), 'who is shut in always gets out', n + ' blows'); }
// ---- strength, fading, keeping ----
{ const W = world(), A = W.join(0); const q = W.R.grid.all.get(id(W.put(A, WALL, I, J))); ok(strength(q, now) < 60 && strength(q, now + 4000) === 120, 'a new piece grows to full strength'); W.run(20 * 60); ok(W.R.size === 1, 'it stays while somebody is near'); A.x += 300; W.run(9 * 60); ok(W.R.size === 1, 'and for a while after'); W.run(2 * 60); ok(W.R.size === 0 && W.all(A, 'gone').at(-1).why === 'fade', 'then it fades'); }
{ const W = world({ keeps: () => true }), A = W.join(0); W.put(A, WALL, I, J); A.x += 300; W.run(30 * 60); ok(W.R.size === 1, 'in a village it stays for good'); const row = JSON.parse(JSON.stringify(rowOf([...W.R.grid.all.values()][0], now))), V = world(); V.R.restore([safeRow(row, now)]); ok(V.R.size === 1 && safeRow([1, 2], now) === null && safeRow([1, 7, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], now) === null, 'and comes back from its row, a broken row does not'); const B = V.join(3); V.R.welcome(B, now); ok(V.all(B, 'all')[0].l.length === 1, 'who comes later sees it too'); }
// ---- openings ----
{ const W = world(), A = W.join(0), B = W.join(1); const a = id(W.put(A, WALL, I, J + 1)), q = W.R.grid.all.get(a), z = (J + 1) * S, S_ = W.R.solids, y = Y / 4, mid = (I + 0.5) * S;
  ok(why(W.say(B, { a: 'cut', i: a, c: 1 })) === 'yours', 'nobody cuts holes in another player\'s wall'); W.say(A, { a: 'cut', i: a, c: 1 }); W.say(A, { a: 'cut', i: a, c: 4 }); ok(q.cut === 18 && W.all(B, 'is').length === 3 && W.all(B, 'is')[2].l[0][8] === 18, 'two cells open: a doorway, seen by all');
  ok(!S_.at(mid, z, y + 1) && !!S_.at(mid, z, y + 2.5) && !!S_.at(mid - 1.5, z, y + 1), 'one walks through it, not beside or above it'); let shut = 0; W.R.grid.near(mid, z, 0.3, (s) => { if (s.piece.leaves.includes(s)) shut++; }, true); ok(shut > 0, 'its door is shut for monsters');
  ok(!through(S_, { x: mid, y, z: z - 0.5 }, { x: mid, y, z: z + 0.5 }) && !!through(S_, { x: mid - 1.4, y, z: z - 0.5 }, { x: mid - 1.4, y, z: z + 0.5 }), 'the server lets people through the doorway only');
  A.z = z; A.x = mid; ok(why(W.say(A, { a: 'cut', i: a, c: 1 })) === 'body', 'nobody is walled into it'); A.z = z - 2; W.say(A, { a: 'cut', i: a, c: 1 }); ok(q.cut === 16 && !!S_.at(mid, z, y + 0.5) && !S_.at(mid, z, y + 1.5), 'closed again below: a window'); for (const c of [0, 1, 2, 3, 5, 6]) W.say(A, { a: 'cut', i: a, c }); ok([...q.cut.toString(2)].filter((b) => b === '1').length === 6, 'something is always left');
  ok(W.say(A, { a: 'cut', i: a, c: 9 }) && W.bad > 0 && W.say(A, { a: 'cut', i: a, c: '1' }) && W.bad > 0, 'nonsense cells are refused'); }
{ const W = world(), A = W.join(0); W.put(A, WALL, I, J + 1); const f = id(W.put(A, FLOOR, I, J, Y + UP)); W.say(A, { a: 'cut', i: f, c: 4 }); const s = W.R.solids, x = (I + 0.5) * S, z = (J + 0.5) * S; ok(s.floor(x, z, Y / 4 + 4, 0.05) < 0 && s.floor(x - 1.5, z, Y / 4 + 4, 0.05) === Y / 4 + H, 'a hole in a floor'); const r = id(W.put(A, RAMP, I + 1, J, Y, 1)); ok(why(W.say(A, { a: 'cut', i: r, c: 0 })) === 'cut', 'ramps have no openings'); }
// ---- stone, iron, mending, monsters ----
{ const W = world({ limit: { ...LIMIT, back: 0 } }), A = W.join(0); const l = W.say(A, { a: 'put', k: WALL, i: I, j: J + 1, y: Y, r: 0, m: 2, n: 900 }), a = id(l), q = W.R.grid.all.get(a), w = l.find((m) => m.a === 'is').w; ok(q.m === 2 && w[0] === LIMIT.stock && w[2] === LIMIT.stock * 0.3 - 2, 'an iron wall costs iron', JSON.stringify(w)); ok(strength(q, now + 5000) < 270 && strength(q, now + 20000) === 400, 'iron takes longer to its full strength');
  now += 30000; ok(why(W.say(A, { a: 'mend', i: a })) === 'whole', 'nothing to mend'); W.R.hurt(q, 300, -1, now); W.say(A, { a: 'mend', i: a }); ok(q.hurt === 100 && W.R.have(A, now)[2] === LIMIT.stock * 0.3 - 3, 'mending costs one and helps a lot');
  const x = (I + 0.5) * S, z = (J + 1) * S; W.R.foe(x, z + 1.5, Math.PI, 3, { kind: 'melee', reach: 2, windup: 0.6 }, 1, now); W.run(0.25); ok(q.hurt === 100, 'a monster takes aim'); W.run(1); ok(q.hurt === 120, 'and hits the wall in its way'); W.R.foe(x, z + 1.5, 0, 3, { kind: 'melee', reach: 2, windup: 0.6 }, 1, now); W.run(1); ok(q.hurt === 120, 'not one behind it');
  W.R.foe(x, z + 9, Math.PI, 14, { kind: 'shoot', windup: 0.5, speed: 17, radius: 0.35 }, 4, now); W.run(2); ok(q.hurt === 200, 'a shot meets it from afar'); W.say(A, { a: 'cut', i: a, c: 1 }); W.say(A, { a: 'cut', i: a, c: 4 }); W.R.foe(x, z + 1.5, Math.PI, 3, { kind: 'melee', reach: 2, windup: 0.2 }, 1, now); W.run(1); ok(q.hurt === 220, 'at the door it knocks too'); }
{ const W = world({ keeps: () => true }), A = W.join(0), q = W.R.grid.all.get(id(W.put(A, WALL, I, J + 1))); W.R.foe((I + 0.5) * S, (J + 1) * S + 1.5, Math.PI, 3, { reach: 2, windup: 0.2 }, 4, now); W.run(1); ok(q.hurt === 0, 'monsters leave villages and homes alone'); }
// ---- places ----
const sq = { id: 0, k: FLOOR, i: Math.floor(-20 / S), j: Math.floor(300 / S), y: Math.round(heightAt(-20, 300) * 4), r: 0, m: 0 }; ok(keptFor(sq), 'the village square stays free'); ok(!keptFor({ ...sq, i: I, j: J }), 'open land does not'); ok(standing({ ...sq, i: I, j: J, y: Y - 8 }, ground) < 0, 'nothing under the ground'); void DIR;
// ---- the bag pays when the stock is empty ----
{ const W = world({ limit: { ...LIMIT, stock: 4, back: 0 } }), A = W.join(0), put = (i, m, b) => W.say(A, { a: 'put', k: WALL, i: I + i % 3, j: J + Math.floor(i / 3), y: Y, r: 0, m, n: 500 + i, ...(b === undefined ? {} : { b }) });
  let l = put(0, 0, 1); ok(id(l) && !l[0].b && W.R.have(A, now)[0] === 2, 'the stock pays first'); put(1, 0, 1); l = put(2, 0, 1); ok(id(l) && l.find((m) => m.a === 'is').b === 2, 'then the bag'); put(3, 0, 1);
  ok(why(put(4, 0)) === 'stock' && why(put(4, 0, 'yes')) === 'stock' && why(put(4, 0, 9)) === 'stock', 'only when the game says so'); put(4, 2, 1); ok(why(put(5, 2, 1)) === 'stock', 'iron does not come from the bag');
  W.run(3); const paid = W.all(A, 'paid'); ok(paid.length === 1 && JSON.stringify(paid[0].l) === '[["wood",4]]', 'collected once, added up');
  const a = id(put(6, 0, 1)); W.R.hurt(W.R.grid.all.get(a), 30, -1, now); W.say(A, { a: 'mend', i: a, b: 1 }); W.run(3); ok(JSON.stringify(W.all(A, 'paid')[1].l) === '[["wood",3]]', 'mending too'); }
{ const W = world({ limit: { ...LIMIT, stock: 3, back: 0 } }), A = W.join(0); W.put(A, WALL, I, J); const l = W.say(A, { a: 'put', k: WALL, i: I + 1, j: J, y: Y, r: 0, m: 0, n: 700, b: 1 }); W.run(3); ok(l.find((m) => m.a === 'is').b === 1 && W.R.have(A, now)[0] === 0 && W.all(A, 'paid')[0].l[0][1] === 1, 'one from the stock and one from the bag'); }
// ---- cost of a big one ----
{ const W = world({ limit: { ...LIMIT, reach: 1e3, high: 1e3, mine: 1e5, area: 1e5, rate: 1e5, burst: 1e5, stock: 1e6, top: 1e3 }, ground }), A = W.join(0); const t = performance.now(); let n = 0; for (let y = 0; y < 30; y++) for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { for (const r of [0, 1]) if (id(W.put(A, WALL, I + i, J + j, Y + y * UP, r))) n++; } const t1 = performance.now(); const base = [...W.R.grid.all.values()].filter((q) => q.y === Y); W.R.drop(base, 'broke', 0, now); const t2 = performance.now(); ok(n > 900 && W.R.size === 0, 'a tower of ' + n + ' falls at once', ((t1 - t) / n).toFixed(3) + ' ms a piece, ' + (t2 - t1).toFixed(0) + ' ms for the fall'); ok(t2 - t1 < 150, 'quickly'); }
console.log(fails ? fails + ' of ' + count + ' FAILED' : count + ' checks good'); process.exit(fails ? 1 : 0);
