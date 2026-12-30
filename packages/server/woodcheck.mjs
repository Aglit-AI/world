// World server - woodcheck.mjs. Pretend players fell the island's real trees; no socket and no browser. The bare rules: node src/worlds/dwamptopia/settlements/wood/check.mjs
// Run: node server/woodcheck.mjs
import { buildTerrain, heightAt } from '#game/core.js';
import { TREES as TOWN } from '#game/worlds/dwamptopia/geography/lanternrest.js';
import { VILLAGE } from '#game/worlds/dwamptopia/content/data.js';
import { ENEMY_STATES } from '#game/net/protocol.js';
import { WOOD, KINDS, lengthOf, hpOf } from '#game/worlds/dwamptopia/settlements/wood/rules.js';
import { TREES } from '#game/worlds/dwamptopia/settlements/wood/trees.js';
import { PROJECTS, FOUND } from '#game/worlds/dwamptopia/settlements/village/rules.js';
import { addWood, woodOf, woodTick, woodWelcome } from './wood.mjs';

buildTerrain(); let fails = 0; const ok = (c, what, more = '') => { if (!c) fails++; console.log(c ? 'ok  ' : 'FAIL', what, more); };
const SAY = {}; addWood(SAY); const walk = ENEMY_STATES.findIndex((s) => !['dormant', 'intro', 'dead', 'hidden'].includes(s));
function world(foes = []) {
  const heard = new Map(), players = [], g = { hits: [], members: foes }, room = { now: 1e6, ticks: 0, groups: new Map([['g', g]]), time: (n) => n - 5e5, present: () => players, cast(m) { for (const l of heard.values()) l.push(m); }, tell(p, m) { heard.get(p.slot).push(m); }, pay(p, m) { heard.get(p.slot).push(m); } };
  return { room, g, heard, join(slot, x, z) { const p = { slot, seat: slot, x, z, here: true, dead: false, away: false, bad: 0, lastAct: 0 }; p.link = { who: () => 'n' + slot, trouble: (n) => { p.bad += n; } }; heard.set(slot, []); players.push(p); woodWelcome(room, p); return p; },
    say(p, m, act = true) { if (act) p.lastAct = room.now; SAY.wd(p.link, p, room, m, room.now); }, run(s) { for (let i = 0; i < s * 20; i++) { room.now += 50; room.ticks++; woodTick(room, room.now); } }, last: (p, a) => heard.get(p.slot).filter((m) => m.a === a).pop() };
}
// ---- the list ----
ok(TREES.length > 300, 'the island has trees', TREES.length); ok(TREES.every((t) => t.length >= 4 && KINDS[t[2]] && t[3] > 0.3 && t[3] < 4 && Number.isFinite(heightAt(t[0], t[1]))), 'every row can be read');
const at = (x, z) => TREES.findIndex((t) => Math.hypot(t[0] - x, t[1] - z) < 0.5); ok(TOWN.every((t) => at(t[1], t[2]) >= 0 && TREES[at(t[1], t[2])][4]), 'the trees of the start village stay (moved a tree? node tools/trees.mjs --write)', TOWN.length);
// ---- one tree, two players, one monster under it ----
const i = TREES.findIndex((t) => !t[4] && t[2] === 0 && Math.hypot(t[0] - VILLAGE.x, t[1] - VILLAGE.z) > 80), [x, z, k, s] = TREES[i];
const foe = { id: 7, x, z: z - 3, alive: true, hp: 100, maxHp: 100, shield: 0, state: walk, invulnT: 0, statuses: new Map(), def: { radius: 0.5 } }, weak = { ...foe, id: 8, hp: 3, z: z - 4 }, boss = { ...foe, id: 9, def: { radius: 1, boss: true } };
const W = world([foe, weak, boss]), A = W.join(0, x, z + 1.5), B = W.join(1, x + 20, z + 20);
W.say(A, { a: 'hit', i, k: 1 }, false); ok(!W.last(A, 'chip'), 'no swing, no chip');
let n = 0; while (!W.last(B, 'fall') && n < 40) { W.say(A, { a: 'hit', i, k: 1 }); W.run(0.4); n++; } ok(n === Math.ceil(hpOf(s) / WOOD.BLOW[1]), 'a plain axe takes ' + n + ' blows');
ok(JSON.stringify(W.last(A, 'fall')) === JSON.stringify(W.last(B, 'fall')), 'both see the same fall'); W.run(4);
ok(foe.hp < 100 && weak.hp >= 1 && boss.hp === 100, 'the trunk hurts what is under it a little', foe.hp + ' ' + weak.hp + ' ' + boss.hp); ok(W.g.hits.length >= 1 && W.g.hits.every((h) => h.every((v) => Number.isFinite(v))), 'and the blow can be sent');
const logs = W.last(B, 'logs').l; ok(logs.length > 1 && logs.every((l) => Math.hypot(l[1] - x, l[2] - z) < lengthOf(k, s)), 'the logs lie along the trunk');
W.run(WOOD.LOG_MINE / 1000 + 1); B.x = logs[1][1]; B.z = logs[1][2]; W.say(B, { a: 'take', n: logs[1][0] }); ok(W.last(B, 'got') && W.last(B, 'got').l[0][0] === 'wood' && W.last(A, 'gone').n === logs[1][0], 'the second player may have a log');
const C = W.join(2, x + 5, z); ok(W.last(C, 'all').cut[0][0] === i && W.last(C, 'all').logs.length === logs.length - 1, 'somebody who comes later sees the stump'); A.x = B.x = C.x = x + 30; W.run(WOOD.BACK[1] / 1000 + 2); ok(W.last(C, 'back') && W.last(C, 'back').i === i, 'and the tree again');
// ---- the first house within ten minutes: walking and chopping included ----
{ const need = {}; for (const [id, q] of [...FOUND, ...PROJECTS.house.need]) need[id] = (need[id] || 0) + q; const trees = Math.ceil((need.wood || 0) / (WOOD.LOG * 2)); ok(trees <= 8, 'banner and first house take few trees', trees + ' small ones'); }
// ---- nonsense ----
for (const m of [{ a: 'hit', i: -1, k: 0 }, { a: 'hit', i, k: 7 }, { a: 'take', n: 'x' }, { a: 'plant', x: 1e9, z: 0 }, { a: '__proto__' }, {}]) { const b = C.bad; W.run(1); W.say(C, m); ok(C.bad > b, 'refused: ' + JSON.stringify(m)); }
ok(woodOf(W.room).logs.size >= 0, 'still standing'); console.log(fails ? fails + ' FAILED' : 'all good'); process.exit(fails ? 1 : 0);
