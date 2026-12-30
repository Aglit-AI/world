// World — carry/check.mjs. Pretend players lift, throw, catch, hand over and share; no socket and no browser. Also the choice of ways.
// Run: node src/mechanics/carry/check.mjs
import { addCarry, carryTick, carryWelcome } from './relay.js';
import { heightAt } from '../../core.js';
import { KINDS, SPOTS } from './kinds.js';
import { WAYS, WAY_IDS, bodyOf, paceOf, place, shapeOf, waysFor } from './ways.js';

let fails = 0, now = 1e6;
const ok = (c, what) => { if (!c) fails++; console.log(c ? 'ok  ' : 'FAIL', what); };
const SAY = {}; addCarry(SAY);
function world() {
  const players = [], heard = new Map();
  const room = { players, now, present: () => players, cast(m, not) { for (const p of players) if (p && p !== not && !p.gone) heard.get(p).push(m); }, tell(p, m) { heard.get(p).push(m); } };
  const join = (x = SPOTS[0][1], z = SPOTS[0][2]) => { const p = { slot: players.length, x, y: heightAt(x, z), z, here: true, dead: false, away: false, gone: false, bad: 0 }; p.link = { trouble: (n) => { p.bad += n; }, send: (m) => heard.get(p).push(m) }; players.push(p); heard.set(p, []); carryWelcome(room, p); return p; };
  return { room, join, last: (p) => heard.get(p).at(-1), say(p, a, m = {}) { now += 300; room.now = now; SAY.cy(p.link, p, room, { t: 'cy', a, ...m }, now); }, tick(ms) { now += ms; room.now = now; carryTick(room, now); }, held: (p) => room.carry.held.get(p) };
}
const POT = { k: 'prop', i: 0, w: 'front', s: -1 }, here = (p, more) => ({ x: p.x, y: 9, z: p.z, r: 1, ...more });

{ const W = world(), A = W.join(), B = W.join();
  ok(W.last(A).a === 'all' && !W.last(A).h.length, 'a newcomer hears what everybody holds');
  W.say(A, 'take', POT); ok(W.last(B).a === 'take' && W.last(B).p === 0 && W.last(B).w === 'front', 'the others see the lift');
  W.say(B, 'take', POT); ok(W.last(B).a === 'no' && !W.held(B), 'two cannot hold one thing');
  const C = W.join(); ok(W.last(C).h.length === 1 && W.last(C).h[0][2] === 0, 'somebody who comes later sees it held');
  W.say(A, 'way', { w: 'head', s: 1 }); ok(W.last(B).a === 'way' && W.last(B).w === 'head', 'held another way');
  W.say(A, 'way', { w: 'constructor' }); ok(W.held(A).w === 'head', 'an unknown way is left out');
  W.say(A, 'put', here(A, { x: A.x + 1 })); ok(W.last(B).a === 'put' && !W.held(A), 'set down');
  W.tick(1000); ok(W.last(B).a === 'put', 'and it stays there'); W.tick(241000); ok(W.last(B).a === 'back', 'until it goes home after a while');
  W.say(A, 'take', POT); W.say(A, 'put', here(A, { x: A.x + 90 })); ok(Math.abs(W.last(B).x - A.x) < 0.02, 'never set down far away'); }
{ const W = world(), A = W.join(), B = W.join(SPOTS[0][1] + 4, SPOTS[0][2]), fly = here(A, { y: A.y + 1, vx: 7, vy: 4, vz: 0 });
  W.say(A, 'take', POT); W.say(A, 'toss', { ...fly, vx: 900 }); ok(W.held(A) && A.bad > 0, 'an impossible throw is refused');
  W.say(A, 'toss', fly); ok(W.last(B).a === 'toss' && !W.held(A), 'a throw');
  W.say(B, 'catch', { p: 0, w: 'front', s: 1 }); ok(W.last(A).a === 'take' && W.last(A).p === 1 && W.last(A).f === 0 && W.last(A).c === 1, 'caught');
  W.say(A, 'land', here(A)); ok(!!W.held(B), 'a late landing does not take it out of their hands');
  B.x += 60; W.say(B, 'toss', { ...fly, x: B.x }); W.say(A, 'catch', { p: 1, w: 'front', s: 1 }); ok(!W.held(A), 'nobody catches from far away');
  W.tick(6500); ok(W.last(A).a === 'land' && !W.room.carry.air.size, 'a throw nobody ends lands by itself'); }
{ // the slime that follows me: only its look travels, cleaned, not too often
  const W = world(), A = W.join(), B = W.join(); now += 5000; W.say(A, 'pal', { l: { body: '#6fd35c', name: 'secret', hat: '../../x', big: 'x'.repeat(5000) } }); const m = W.last(B);
  ok(m.a === 'pal' && m.p === 0 && m.l.body === '#6fd35c' && !('name' in m.l) && m.l.hat === 'none' && JSON.stringify(m.l).length < 400, 'the others learn how my slime looks'); W.say(A, 'pal', { l: { body: '#ffffff' } }); ok(W.last(B) === m, 'not many times a second');
  const C = W.join(); ok(W.last(C).a === 'all' && W.last(C).s.length === 1 && W.last(C).s[0][0] === 0, 'a newcomer too'); now += 5000; W.say(A, 'pal', { l: 0 }); ok(W.last(B).l === 0 && !A.pal, 'and when it stays at home'); }
{ // the catcher's word comes just behind the thrower's own landing
  const W = world(), A = W.join(0, 0), B = W.join(0, 3); const i = SPOTS.findIndex((q) => q[0] === 'stone'); A.x = SPOTS[i][1]; A.z = SPOTS[i][2]; B.x = A.x; B.z = A.z + 3.5; const y = A.y = B.y = heightAt(A.x, A.z);
  W.say(A, 'take', { k: 'prop', i, w: 'low', s: 1 }); const go = () => { W.say(A, 'toss', { x: A.x, y: y + 1, z: A.z, vx: 0, vy: 4, vz: 7 }); W.say(A, 'land', { x: A.x, y, z: A.z + 4, r: 0 }); };
  go(); W.say(B, 'catch', { p: 0, w: 'low', s: 1 }); ok(W.held(B) && !W.held(A) && !W.room.carry.out.has(i), 'caught although the landing was told first');
  W.say(B, 'put', { x: B.x, y, z: B.z, r: 0 }); A.z = B.z; W.say(A, 'take', { k: 'prop', i, w: 'low', s: 1 }); go(); W.tick(600); W.say(B, 'catch', { p: 0, w: 'low', s: 1 }); ok(!W.held(B), 'but not a second later'); }
{ const W = world(), A = W.join(), B = W.join(), C = W.join();
  W.say(A, 'take', POT); W.say(B, 'accept', { p: 0, w: 'front' }); ok(!W.held(B), 'nothing is taken that was not offered');
  W.say(A, 'offer', { p: 1 }); ok(W.last(B).a === 'offer' && W.last(C).a !== 'offer', 'held out to one'); W.say(C, 'accept', { p: 0, w: 'front' }); ok(!W.held(C), 'not to another');
  W.say(B, 'accept', { p: 0, w: 'hug' }); ok(W.held(B) && !W.held(A) && W.last(C).f === 0 && W.last(C).p === 1, 'handed over');
  B.gone = true; W.tick(300); ok(W.last(A).a === 'put' && !W.held(B), 'who loses the connection sets it down there'); }
{ const W = world(), i = SPOTS.findIndex((s) => KINDS[s[0]].kg >= 14), at = SPOTS[i], A = W.join(at[1], at[2]), B = W.join(at[1], at[2]), heavy = { k: 'prop', i, w: 'low', s: 1 };
  W.say(A, 'take', heavy); W.say(B, 'help', { p: 0 }); ok(W.last(A).a === 'help' && W.last(A).q === 0, 'a second one takes the other end');
  W.say(B, 'take', POT); ok(!!W.held(A) && !W.held(B), 'hands at the other end are not free');
  B.x += 20; W.tick(300); ok(W.last(A).a === 'part', 'too far apart: one of them lets go'); }
{ const W = world(), A = W.join(), B = W.join(); W.say(A, 'take', { k: 'own', i: 0, w: 'squash', s: 1, l: { color: 'x'.repeat(9000), name: 'secret' } }); const l = W.last(B).l;
  ok(l && JSON.stringify(l).length < 400 && !('name' in l), 'the look of a slime is cleaned'); W.say(A, 'take', { k: '__proto__', i: 0, w: 'low' }); W.say(A, 'take', { k: 'pet', i: '../../x', w: 'low' }); ok(A.bad >= 10, 'odd things are refused');
  for (let n = 0; n < 60; n++) SAY.cy(A.link, A, W.room, { a: 'way', w: 'low' }, now); ok(A.bad >= 40, 'and too many words'); }
{ const T = [['plum', { w: 0.3, h: 0.3, d: 0.3, kg: 0.5 }, 'palm'], ['log', { w: 1.9, h: 0.3, d: 0.3, kg: 14 }, 'shoulder'], ['crate', { w: 0.8, h: 0.62, d: 0.8, kg: 14 }, 'low'], ['block', { w: 1.1, h: 0.6, d: 0.6, kg: 70 }, 'drag'], ['slime', { w: 0.6, h: 0.5, d: 0.6, kg: 4, live: 1, soft: 1 }, 'squash'], ['eel', { w: 0.2, h: 0.2, d: 1.3, kg: 8, live: 1 }, 'drape']];
  for (const [n, s, w] of T) ok(waysFor(shapeOf(s), bodyOf(1.6))[0] === w, n + ': ' + waysFor(shapeOf(s), bodyOf(1.6)));
  let bad = 0; for (const [, s] of T) for (const H of [1.5, 1.6, 1.74]) for (const id of WAY_IDS) { const b = bodyOf(H), q = shapeOf(s), o = place(id, q, b, {}, 1), p = paceOf(id, q, b); if (![o.x, o.y, o.z, p].every(Number.isFinite) || p <= 0 || p > 1 || !WAYS[id]) bad++; } ok(!bad, 'every way gives a real place for every shape'); }
{ const i = SPOTS.findIndex((s) => s[0] === 'block'), W = world(), A = W.join(SPOTS[i][1], SPOTS[i][2]), B = W.join(SPOTS[i][1] + 2, SPOTS[i][2]), blows = []; SAY.blow = (l, p, r, m) => blows.push([p.slot, m.p, p.did[m.h + m.k + m.i].mv.hits[0].f]); A.hero = B.hero = 0; const go = (v) => here(A, { y: A.y + 1, vx: v, vy: 2, vz: 0 });
  W.say(A, 'take', { k: 'prop', i, w: 'low', s: 1 }); W.say(A, 'aim', { n: 1 }); ok(W.last(B).a === 'aim', 'the others see the wind-up'); W.say(A, 'toss', go(11)); ok(!!W.held(A), 'nobody throws a quarry block far'); W.say(A, 'toss', go(3)); ok(!W.held(A), 'but a little way');
  W.say(A, 'hit', { q: 1 }); ok(!blows.length, 'nobody is hurt who did not allow it'); A.ffAt = B.ffAt = 1; now -= 300; W.say(A, 'hit', { q: 1 }); W.say(A, 'hit', { q: 1 }); ok(blows.length === 1 && blows[0][2] <= 0.1 && !Object.keys(A.did).length, 'with both willing one throw is one blow'); delete SAY.blow; }
console.log(fails ? fails + ' FAILED' : 'all good'); process.exit(fails ? 1 : 0);
