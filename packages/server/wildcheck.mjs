// World server — wildcheck.mjs. Pretend players fight, feed and tame wild animals; no socket and no browser.
// Run: node server/wildcheck.mjs
import { HIT_KINDS } from '#game/net/protocol.js';
import { HERO_IDS, ITEMS } from '#game/worlds/dwamptopia/content/data.js';
import { FORGE_SLOTS } from '#game/worlds/dwamptopia/equipment/gearparts.js';
import { WILD_PARTS } from '#game/wildlife/materials.js';
import { placeAt } from '#game/worlds/dwamptopia/creatures/wildlife/herds.js';
import { BACK_BEATEN, BACK_TAMED, DEFS, HUNGRY_AGAIN, MEND, WARY, Wilds, leftBy, statsOf } from '#game/worlds/dwamptopia/creatures/wildlife/rules.js';
import { KINDS } from '#game/worlds/dwamptopia/creatures/wildlife/kinds.js';
import { KIT, prepare } from './rules.mjs';
import { addWilds, petCard, wildTick, wildUnseat, wildWelcome } from './wilds.mjs';
import { G } from '#game/core.js';

let fails = 0;
const ok = (c, what) => { if (!c) fails++; console.log(c ? 'ok  ' : 'FAIL', what); };
prepare();
const SAY = {}; addWilds(SAY);
const NORMAL = HIT_KINDS.indexOf('normal'), hero = HERO_IDS.findIndex((id) => G.party.heroes[id] && G.party.heroes[id].unlocked);
const prof = { heroes: HERO_IDS.map((id, i) => (i === hero ? { hero: i, level: 1, sk: 1, ul: 1, atk: 200, top: { atk: 200, critDmg: 0.5, bonus: new Array(16).fill(0) }, kit: KIT[i] } : null)) };
let now = 1e6;
function world() {
  const players = [], heard = new Map();
  const room = {
    present: () => players,
    cast(m, not) { for (const p of players) if (p !== not) heard.get(p.slot).push(m); },
    tell(p, m) { heard.get(p.slot).push(m); },
  };
  const join = (slot) => {
    const p = { slot, x: 0, z: 0, here: true, dead: false, away: false, prof, used: HERO_IDS.map(() => ({})), lastAct: now, bad: 0 };
    p.link = { trouble: (n) => { p.bad += n; }, send: (m) => heard.get(slot).push(m) };
    players.push(p); heard.set(slot, []); wildWelcome(room, p); return p;
  };
  const say = (p, t, m) => SAY[t](p.link, p, room, m, now);
  const last = (p) => heard.get(p.slot).at(-1);
  return { room, players, heard, join, say, last };
}
const O = {};
const go = (p, a) => { placeAt(a, Date.now() / 1000, false, O); p.x = O.x + 1; p.z = O.z; };
const swing = (W, p, i, n, more = {}) => { now += 400; p.used[hero].normal = now; p.lastAct = now; W.say(p, 'whit', { i, k: NORMAL, h: hero, el: 0, n, f: 0, ...more }); };

const W = world(), A = W.join(0), B = W.join(1);
const w = W.room.wild.w, list = [...w.byId.values()];
const of = (id, baby = false) => list.find((a) => a.k.id === id && a.baby === baby);
ok(new Set(list.map((a) => a.k.id)).size === KINDS.length, 'every kind lives on the island (' + list.length + ' animals)');
ok(KINDS.every((k) => DEFS[k.id].feeds >= 1 && DEFS[k.id].feeds <= 3), 'every kind takes one to three meals');
{ const no = KINDS.filter((k) => ![k.drop, k.rare].every((D) => D && /^[a-z_]{3,40}$/.test(D.id) && D.name && D.icon && D.desc)).map((k) => k.id), ids = KINDS.flatMap((k) => [k.drop, k.rare]).filter(Boolean).map((D) => D.id);
  ok(!no.length, 'every kind has a common and a rarer material ' + no); ok(new Set(ids).size === ids.length, 'and none is shared'); }
ok(Object.keys(WILD_PARTS).every((id) => ITEMS[id] && WILD_PARTS[id].slots.every((q) => FORGE_SLOTS.includes(q))), 'the materials are in the item list, and fit the forge');
{ const w2 = new Wilds([{ members: [{ i: 7, k: KINDS[0], baby: false }] }], () => 0.1), a = w2.hit(7, 1, 5, 1), z = w2.hit(7, 2, 1e6, 2); ok(a.left === undefined && z.won === 2 && JSON.stringify(z.left) === JSON.stringify([[1, leftBy(KINDS[0]), 1], [2, leftBy(KINDS[0]), 1]]), 'each who took part gets a share');
  const w3 = new Wilds([{ members: [{ i: 7, k: KINDS[0], baby: false }] }], () => 0.9); ok(w3.hit(7, 1, 1e6, 1).left[0][2] === 0, 'the rarer one only now and then'); }
ok(W.last(A).a === 'all' && W.last(A).l.length === 0, 'a newcomer hears that all is well');

// ---- a fight between two for one animal ----
const c = of('cluckhorn'); go(A, c); go(B, c);
swing(W, A, c.i, 30);
ok(W.last(B).a === 'hit' && W.last(B).hp < statsOf(c.k).maxHp && W.last(B).p === 0, 'both hear the hit and the health left');
{ const hp = W.last(B).hp; A.used[hero] = {}; W.say(A, 'whit', { i: c.i, k: NORMAL, h: hero, el: 0, n: 30, f: 0 }); ok(w.state(c.i).hp === hp && A.bad > 0, 'a hit without a swing does nothing'); }
{ const hp = w.state(c.i).hp, x = B.x; B.x += 200; swing(W, B, c.i, 30); ok(w.state(c.i).hp === hp && B.bad > 0, 'a hit from far away does nothing'); B.x = x; }
{ const hp = w.state(c.i).hp, b = A.bad; swing(W, A, c.i, 1e8); ok(w.state(c.i).hp === hp && A.bad - b >= 10, 'an impossible blow is refused'); }
W.say(A, 'wfeed', { i: c.i, f: c.k.food[0] });
ok(W.last(A).why === 'wary', 'an animal just hurt will not eat');
swing(W, B, c.i, 5);
for (let n = 0; n < 60 && !w.gone(c.i); n++) swing(W, A, c.i, 40);
ok(W.last(A).a === 'won' && W.last(A).p === 0 && W.last(B).p === 0, 'it is won once, by the one who did most');
ok(W.last(A).l.length === 2 && W.last(A).l.every((q) => q[1] === leftBy(c.k)), 'and the server gave both their materials');
const count = W.heard.get(1).length; swing(W, B, c.i, 40);
ok(W.heard.get(1).length === count, 'nobody can hit it after that');
{ const N = W.join(2); ok(W.last(N).l.some(([i, hp]) => i === c.i && hp === 0), 'a newcomer hears it is gone'); }
now += BACK_BEATEN + 2000; wildTick(W.room, now);
ok(W.last(A).a === 'back' && W.last(A).l.includes(c.i) && !w.gone(c.i), 'it comes back later');

// ---- it gets well again ----
swing(W, A, c.i, 10); now += MEND + 2000; wildTick(W.room, now);
ok(w.state(c.i).hp === statsOf(c.k).maxHp, 'left alone it gets well');

// ---- feeding ----
const d = of('domewaddle'); go(A, d); go(B, d); now += 60000;
W.say(A, 'wfeed', { i: d.i, f: 'ashpepper' }); ok(W.last(A).why === 'food', 'it refuses food it does not like');
W.say(A, 'wfeed', { i: d.i, f: d.k.food[0] }); ok(W.last(B).a === 'fed' && W.last(B).n === 1 && W.last(B).of === 2, 'the first meal shows as one of two');
now += 2000; W.say(A, 'wfeed', { i: d.i, f: d.k.food[0] }); ok(W.last(A).why === 'full', 'no second meal at once');
now += HUNGRY_AGAIN; W.say(B, 'wfeed', { i: d.i, f: d.k.food[0] }); ok(W.last(A).a === 'fed' && W.last(A).p === 1, 'a second player may try too');
W.say(A, 'wfeed', { i: d.i, f: d.k.food[1] }); ok(W.last(B).a === 'mine' && W.last(B).p === 0, 'the first to finish tames it');
now += HUNGRY_AGAIN + 1; W.say(B, 'wfeed', { i: d.i, f: d.k.food[0] }); ok(W.last(B).why === 'gone', 'the other one comes too late');
now += BACK_TAMED + 2000; wildTick(W.room, now); ok(!w.gone(d.i), 'the herd is complete again later');
{ const x = A.x; A.x += 90; now += 9000; W.say(A, 'wfeed', { i: d.i, f: d.k.food[0] }); ok(W.last(A).why === 'far', 'feeding from far away is refused'); A.x = x; }

// ---- babies, bad words, pets ----
const y = of('fleecoil', true); go(A, y); swing(W, A, y.i, 30); ok(!w.st.has(y.i), 'babies cannot be hurt');
{ const V = world(), P = V.join(1), Q = V.join(2), L = V.join(3), h = [...V.room.wild.w.byId.values()].find((q) => q.k.id === 'cluckhorn' && !q.baby), n = (p) => V.heard.get(p.slot).length; go(P, h); go(Q, h); L.x = P.x + 500; L.z = P.z;
  let b = n(L); V.say(P, 'wmove', { l: [[h.i, 30, -40]] }); ok(V.last(Q).a === 'at' && V.last(Q).l[0].join() === [h.i, 30, -40].join() && n(L) === b, 'players near hear where a frightened animal is, others do not');
  b = n(P); now += 300; V.say(Q, 'wmove', { l: [[h.i, 0, 90]] }); ok(n(P) === b && !Q.bad, 'one game at a time decides, and asking is no offence'); now += 1000; V.say(Q, 'wmove', { l: [[h.i, 0, 90]] }); ok(n(P) === b + 1, 'another one may when it falls silent');
  b = n(Q); now += 2000; P.x += 300; V.say(P, 'wmove', { l: [[h.i, 1, 1]] }); ok(n(Q) === b, 'nobody moves an animal far away');
  for (const l of [undefined, [], 'x', [[h.i, 1]], [[h.i, 1.5, 0]], [[h.i, 140, 140]], [['1', 0, 0]], Array(13).fill([h.i, 0, 0])]) { const t = P.bad; V.say(P, 'wmove', { l }); if (P.bad - t < 10) ok(false, 'nonsense moves are trouble ' + JSON.stringify(l)); } }
for (const [t, m] of [['whit', { i: 'x' }], ['whit', { i: c.i, k: 99, h: 0, el: 0, n: 1, f: 0 }], ['wfeed', { i: 65000, f: 'sunberry' }], ['wfeed', { i: c.i }], ['wpet', { k: '__proto__' }], ['wpet', { k: 7 }]]) { const b = A.bad, n = W.heard.get(1).length; W.say(A, t, m); ok(A.bad > b && W.heard.get(1).length === n, 'refused: ' + t + ' ' + JSON.stringify(m)); }
W.say(A, 'wpet', { k: 'mothkit', b: 1, n: 'rude words' });
ok(W.last(B).t === 'wpet' && W.last(B).k === 'mothkit' && !('n' in W.last(B)) && petCard(A).pt.b === 1, 'others see the pet, never its name');
W.say(A, 'wpet', {}); ok(W.last(B).k === undefined && !petCard(A).pt, 'and that it went home');
now += 60000; go(A, c); swing(W, A, c.i, 10); wildUnseat(W.room, A); ok(!w.state(c.i).dmg.has(0), 'who leaves is forgotten');
console.log(fails ? fails + ' failed' : 'all good'); process.exit(fails ? 1 : 0);
