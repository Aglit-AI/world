// World server — inventcheck.mjs. Pretend players build, drive and quarrel over inventions; no socket and no browser.
// Run: node server/inventcheck.mjs
import { heightAt } from '#game/core.js';
import { addInvent, inventTick, inventUnseat, inventWelcome } from '#game/worlds/dwamptopia/equipment/invent/referee.js';
import { PLANS } from '#game/worlds/dwamptopia/equipment/invent/plans.js';
import { PART, LIMIT } from '#game/worlds/dwamptopia/equipment/invent/parts.js';
import { cleanDesign, countOf, pegRow, posesOf, single } from '#game/worlds/dwamptopia/equipment/invent/design.js';

let fails = 0;
const ok = (c, what, more = '') => { if (!c) fails++; console.log(c ? 'ok  ' : 'FAIL', what, more); };
const SAY = {}; addInvent(SAY, { ground: heightAt, half: 598, see: 180 });
let now = 1e6;
const X = -18, Z = 323, Y = heightAt(X, Z);
function world() {
  const players = [], heard = new Map();
  const room = { present: () => players.filter((p) => p.here), cast(m, not) { const s = JSON.stringify(m); for (const p of players) if (p !== not) p.link.raw(s); }, tell(p, m) { heard.get(p.slot).push(m); } };
  const join = (slot, x = X, z = Z) => { const p = { slot, x, z, y: heightAt(x, z), here: true, dead: false, away: false, bad: 0, why: [] }; p.link = { trouble: (n, w) => { p.bad += n; p.why.push(w); }, raw: (s) => heard.get(slot).push(JSON.parse(s)) }; players.push(p); heard.set(slot, []); inventWelcome(room, p); return p; };
  const say = (p, m) => { now += 300; SAY.inv(p.link, p, room, m, now); return last(p); };
  const last = (p) => heard.get(p.slot).at(-1);
  const all = (p, a) => heard.get(p.slot).filter((m) => m.a === a);
  return { room, players, heard, join, say, last, all, leave(p) { players.splice(players.indexOf(p), 1); inventUnseat(room, p); }, tick() { now += 1100; inventTick(room, now); } };
}
const pose = (x = X, y = Y + 1, z = Z) => [Math.round(x * 100), Math.round(y * 100), Math.round(z * 100), 0, 0, 0, 1000];
const plan = Object.fromEntries(PLANS.map((p) => [p.id, p.d()])), cart = plan.cart, helm = cart.findIndex((r) => r[0] === PART.helm.n), bench = cart.findIndex((r) => r[0] === PART.bench.n);
const at = (M, b, more = {}) => ({ a: 'at', i: M.i, v: M.v, b: Array.from({ length: posesOf(M.d) }, () => b), o: 90, c: [1, 0, 0, 0], ...more });

// ---- building together ----
const W = world(), A = W.join(0), B = W.join(1), C = W.join(2);
ok(W.last(A).a === 'all' && W.last(A).l.length === 0, 'a newcomer hears what stands here');
W.say(A, { a: 'new', d: cart, at: pose() }); const M = W.last(B);
ok(M.a === 'is' && M.o === 0 && M.m === 0 && M.d.length === cart.length && M.b.length === posesOf(cart), 'a cart appears for everybody');
{ const r = pegRow(M.d, PART.glowjar.n, 0, 0, 0, 0), before = W.room.invent.list.get(M.i).d.length; W.say(B, { a: 'add', i: M.i, r: [...r.slice(0, 1), 0, ...r.slice(2)] }); ok(W.last(A).a === 'add' ? W.room.invent.list.get(M.i).d.length === before + 1 && W.last(A).p === 1 : W.last(B).why === 'fit', 'a friend pegs on a glow jar, or hears that it does not fit there'); }
const live = () => W.room.invent.list.get(M.i);
{ const n = live().d.length - 1, was = live().d.length; if (live().by[n] === 1) { W.say(B, { a: 'cut', i: M.i, n: 1, k: live().d[1][0] }); ok(W.last(B).why === 'closed' && live().d.length === was, 'a friend may not take off what somebody else put on'); W.say(A, { a: 'open', i: M.i, on: 0 }); W.say(B, { a: 'add', i: M.i, r: live().d[n].slice() }); ok(W.last(B).why === 'closed', 'closed: nobody else builds on it'); W.say(B, { a: 'sit', i: M.i, n: helm }); ok(W.last(B).why === 'closed', 'or drives it'); W.say(A, { a: 'open', i: M.i, on: 1 }); } else ok(false, 'the jar should have fitted'); }

// ---- riding ----
W.say(B, { a: 'sit', i: M.i, n: bench }); ok(W.last(A).a === 'sit' && W.last(A).p === 1 && live().m === 0, 'a friend sits on the bench; the owner still moves it');
W.say(C, { a: 'sit', i: M.i, n: bench }); ok(W.last(C).why === 'taken', 'the bench is taken');
W.say(C, { a: 'sit', i: M.i, n: helm }); ok(live().m === 2 && W.all(A, 'mover').length === 1, 'who sits at the bell-pull moves it');
W.say(A, at(live(), pose())); ok(live().b[0][0] === pose()[0] && A.bad === 0, 'a late word from the old mover is dropped without blame');
{ let x = X; for (let i = 0; i < 10; i++) { x += 3; C.x = x; W.say(C, at(live(), pose(x, heightAt(x, Z) + 1))); } ok(Math.abs(live().b[0][0] / 100 - x) < 0.1 && W.last(A).a === 'at' && C.bad === 0, 'ten metres a second is fine, and others see it'); }
{ const x = live().b[0][0] / 100; W.say(C, at(live(), pose(x + 80, heightAt(x + 80, Z) + 1))); ok(live().b[0][0] / 100 === x && W.last(C).a === 'back' && C.bad > 0, 'a jump of eighty metres is not'); const y = heightAt(x, Z); W.say(C, at(live(), pose(x, y + 90))); ok(live().b[0][1] / 100 < y + 5, 'nor the sky'); const b = at(live(), pose(x, y + 1)); b.b[1] = pose(x + 40, y + 1); W.say(C, b); ok(live().b[1][0] / 100 < x + 5, 'nor a wheel forty metres away'); }
{ const was = C.bad, n = live().v; W.say(C, at(live(), pose(), { c: ['x', 0, 0, 0] })); W.say(C, at(live(), pose(), { b: [[1e99, 0, 0, 0, 0, 0, 1000]] })); W.say(C, { a: 'at', i: M.i, v: n, b: 'rm -rf', o: 1, c: [0, 0, 0, 0] }); ok(C.bad >= was + 15, 'nonsense poses are counted against the sender'); }
C.here = false; W.tick(); ok(live().m !== 2 && !live().seats.has(helm), 'the driver lost the line: somebody near takes over'); C.here = true;
B.dead = true; W.tick(); ok(!live().seats.has(bench), 'a fallen rider is off the bench'); B.dead = false;

// ---- taking apart ----
{ for (const p of [A, B, C]) { p.x = live().b[0][0] / 100; p.y = live().b[0][1] / 100; } const n = live().d.length; W.say(A, { a: 'cut', i: M.i, n: 0, k: live().d[0][0] }); const L = [...W.room.invent.list.values()]; ok(!L.some((m) => m.i === M.i) && L.length === n - 1 && L.every((m) => cleanDesign(m.d)), 'the deck taken out: the rest lies about in pieces', L.length); W.say(B, { a: 'cut', i: L[0].i, n: 0, k: L[0].d[0][0] }); ok(W.last(A).a === 'cut' && W.last(A).p === 1, 'anybody may pick up a loose piece'); W.say(B, { a: 'cut', i: L[1].i, n: 0, k: (L[1].d[0][0] + 1) % 5 }); ok(W.last(B).why === 'fit', 'but not one that is something else by now'); }

// ---- limits ----
{ const V = world(), P = V.join(0), Q = V.join(1); for (let i = 0; i < 5; i++) V.say(P, { a: 'new', d: plan.raft, at: pose() }); ok(V.room.invent.partsOf(0).big === LIMIT.mine && V.last(P).why === 'mine', 'three inventions each'); for (let i = 0; i < 9; i++) V.say(P, { a: 'new', d: single(0), at: pose() }); ok(V.room.invent.partsOf(0).small === LIMIT.minePieces, 'and six loose parts');
  V.say(P, { a: 'new', d: single(0), at: pose(X + 60) }); V.say(Q, { a: 'new', d: single(0), at: pose(X + 60) }); ok(V.last(Q).why === 'far', 'not far away'); const bad = Q.bad; V.say(Q, { a: 'new', d: [[0, -1, 0, 0, 0, 0, 0, 0, 1000, '<img>']], at: pose() }); V.say(Q, { a: 'new', d: { length: 1 }, at: pose() }); V.say(Q, { a: 'constructor', i: 1 }); V.say(Q, { a: '__proto__' }); ok(Q.bad - bad === 40, 'made-up designs and words are refused');
  const one = [...V.room.invent.list.values()][0]; V.say(Q, { a: 'home', i: one.i }); ok(V.last(Q).why === 'closed' && V.room.invent.list.has(one.i), 'nobody puts away what is not theirs'); V.say(P, { a: 'home', i: one.i }); ok(V.last(Q).a === 'gone', 'the owner does');
  const two = [...V.room.invent.list.values()][0]; V.say(P, { a: 'call', i: two.i, at: pose(X + 5) }); ok(two.b[0][0] === pose(X + 5)[0], 'and calls one over');
  for (let i = 0; i < 60; i++) SAY.inv(Q.link, Q, V.room, { a: 'take', i: two.i }, now); ok(V.last(Q).why === 'fast', 'too many words at once are refused');
  P.x += 300; Q.x += 300; const t0 = now; while (now - t0 < LIMIT.idle * 1000 + 5000) V.tick(); ok(V.room.invent.list.size === 0 && V.last(P).why === 'idle', 'after ten quiet minutes they are put away'); }
{ const V = world(); const ps = Array.from({ length: 8 }, (_, i) => V.join(i)); for (let k = 0; k < 4; k++) for (const p of ps) V.say(p, { a: 'new', d: plan.cart, at: pose() }); ok(V.room.invent.parts <= LIMIT.worldParts && V.room.invent.list.size <= LIMIT.world && ps.some((p) => V.all(p, 'no').some((m) => m.why === 'world')), 'the world has room for so many', V.room.invent.list.size + ' inventions, ' + V.room.invent.parts + ' parts'); const p = ps[0]; V.leave(p); ok([...V.room.invent.list.values()].every((m) => m.o !== 0 && m.m !== 0), 'who leaves takes their own along'); }
ok(Object.values(countOf(cart)).reduce((a, b) => a + b, 0) === cart.length, 'parts are counted right');
// ---- loose parts beside the workbench ----
{ const { YARD, YARD_WAIT, NOBODY } = await import('#game/worlds/dwamptopia/equipment/invent/yard.js'); addInvent(SAY, { ground: heightAt, half: 598, see: 180, yard: true });
  const V = world(), D = V.join(0, 300, 0), list = () => [...V.room.invent.list.values()], lying = () => list().filter((m) => m.o === NOBODY); V.tick(); ok(!lying().length, 'nobody near: no loose parts');
  const go = (p, m) => { p.x = m.b[0][0] / 100; p.z = m.b[0][2] / 100; p.y = heightAt(p.x, p.z); };
  D.x = -45; D.z = 329; D.y = heightAt(-45, 329); V.tick(); V.tick(); ok(lying().length === YARD.length && lying().every((m) => m.m === 0), 'somebody comes: ' + YARD.length + ' parts lie there, moved by who is near');
  const E = V.join(1), deck = lying().find((m) => m.d[0][0] === PART.deck.n && m.d.length === 1), wheel = lying().find((m) => m.d[0][0] === PART.wheel.n); ok(V.all(E, 'all')[0].l.length === YARD.length, 'a second player sees the same parts');
  go(E, wheel); V.say(E, { a: 'cut', i: wheel.i, n: 0, k: PART.wheel.n }); ok(V.last(D).a === 'cut' && V.last(D).p === 1 && lying().length === YARD.length - 1, 'anybody picks one up');
  V.say(D, { a: 'cut', i: wheel.i, n: 0, k: PART.wheel.n }); ok(V.last(D).why === 'gone', 'but only one of them gets it');
  go(E, deck); let r = null; for (let i = 0; i < 40 && !r; i++) { const q = pegRow(deck.d, PART.wheel.n, 0, i, 0, 0); if (q && cleanDesign([...deck.d, q])) r = q; } V.say(E, { a: 'add', i: deck.i, r }); ok(V.last(D).a === 'add' && V.last(D).o === 1 && deck.o === 1 && deck.by.every((q) => q === 1), 'who pegs on a part has found the deck');
  ok(deck.h === 1 && V.last(D).h === 1, 'what is being built stands on the stand'); V.say(E, { a: 'hold', i: deck.i, on: 0 }); ok(deck.h === 0 && V.last(D).a === 'hold' && V.last(D).on === 0, 'until somebody lets it go');
  V.say(E, { a: 'hold', i: deck.i, on: 1 }); ok(deck.h === 1, 'and back on it'); V.say(E, { a: 'hold', i: deck.i, on: 'x' }); ok(deck.h === 1 && E.bad >= 5, 'nonsense is not');
  { const show = lying().find((m) => m.d.length > 1), n = show.d.length; go(E, show); V.say(E, { a: 'cut', i: show.i, n: 1, k: show.d[1][0] }); V.say(E, { a: 'hold', i: show.i, on: 1 }); V.say(E, { a: 'add', i: show.i, r }); ok(V.last(E).why === 'show' && show.o === NOBODY && show.d.length === n && !show.h, 'the ready-made cart cannot be taken apart');
    V.say(E, { a: 'sit', i: show.i, n: helm }); ok(show.m === 1, 'but anybody may drive it'); show.b.forEach((b) => { b[0] += 3000; }); E.x += 30; V.say(E, { a: 'up' }); V.tick(); now += YARD_WAIT + 100; V.tick(); for (let i = 0; i < 4; i++) { now += YARD_WAIT; V.tick(); } ok(lying().filter((m) => m.d.length > 1).length === 1 && !V.room.invent.list.has(show.i), 'left far away, it is put back in its place'); go(E, deck); }
  now += YARD_WAIT; V.tick(); V.tick(); ok(lying().length === YARD.length, 'taken parts are replaced some time later');
  V.say(D, { a: 'home', i: lying()[0].i }); ok(V.last(D).why === 'closed', 'nobody can put the yard away'); for (let i = 0; i < 5; i++) V.tick(); ok(lying().length === YARD.length, 'and they do not pile up'); }

console.log(fails ? fails + ' failed' : 'all good'); process.exit(fails ? 1 : 0);
