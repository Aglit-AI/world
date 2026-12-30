// node src/wood/check.mjs - the rules of felling, without a browser or a server (WOOD.md)
import { Trees, PLANTED } from './referee.js';
import { WOOD, hpOf, logsOf } from './rules.js';
let bad = 0; const ok = (v, what) => { if (!v) { bad++; console.log('FAIL ' + what); } else console.log('ok   ' + what); };
const rows = []; for (let k = 0; k < 10; k++) rows.push([k * 8, 0, 0, 1]); rows.push([200, 0, 0, 1, 1]); for (let k = 0; k < 300; k++) rows.push([k % 20 * 45, 400 + Math.floor(k / 20) * 45, 0, 1]);
const setup = () => { const said = [], crushed = []; const J = new Trees(rows, { tell: (p, m) => said.push([p.slot, m]), cast: (m) => said.push(['all', m]), pay: (p, m) => said.push([p.slot, m]) }, { ground: (x) => x < 900, kindAt: () => 0, crush: (...a) => crushed.push(a), who: (p) => p.name, chance: () => 0.1 }); return { J, said, crushed, last: (a) => said.map((s) => s[1]).filter((m) => m.a === a).pop() }; };
const person = (slot, x, z = 2) => ({ slot, name: 'n' + slot, x, z, here: true, dead: false, away: false });
/** Hit tree i until it falls. Returns [time, blows]. */
function chop(J, p, i, ms, k = 1) { let n = 0; while (!J.cut.has(i) && n < 60) { J.hear(p, { a: 'hit', i, k }, ms); ms += 300; n++; } return [ms, n]; }
{
  const { J, said, crushed, last } = setup(), a = person(1, 0), b = person(2, 0), blows = [0, 1, 2].map((k) => { const s = setup(); return chop(s.J, person(1, 0), 0, 1000, k)[1]; });
  ok(blows[0] === hpOf(1) && blows[1] === Math.ceil(hpOf(1) / 3) && blows[2] === Math.ceil(hpOf(1) / 5), 'an axe is much faster: ' + blows.join(', ') + ' blows');
  J.hear(b, { a: 'hit', i: 0, k: 0 }, 1000); let [t] = chop(J, a, 0, 1400); const f = last('fall');
  ok(f && Math.abs(Math.cos(f.yaw) + 1) < 0.1, 'it falls away from whoever struck last'); ok(f.back - f.at >= WOOD.BACK[0], 'and is told when it comes back');
  J.tick(t + 1000); J.tick(t + 2500); ok(crushed.length === 1, 'the trunk hits what is under it once'); J.tick(t + 4000);
  const l = last('logs').l; ok(l.length === logsOf(1), l.length + ' logs'); ok(said.filter((s) => s[1].a === 'got').map((s) => s[0]).sort().join() === '1,2', 'both helpers get sticks');
  const c = person(3, l[0][1], l[0][2]); J.hear(c, { a: 'take', n: l[0][0] }, t + 4500); ok(last('no').why === 'theirs', 'a stranger waits a moment for the logs');
  a.x = l[0][1]; a.z = l[0][2]; J.hear(a, { a: 'take', n: l[0][0] }, t + 4600); J.hear(a, { a: 'take', n: l[0][0] }, t + 4700); const wood = said.filter((s) => s[1].a === 'got' && s[1].l[0][0] === 'wood'); ok(wood.length === 1 && wood[0][1].l[0][1] === WOOD.LOG, 'one log pays once');
  J.hear(c, { a: 'take', n: l[1][0] }, t + 4000 + WOOD.LOG_MINE + 5000); ok(J.logs.size === l.length - 2 || Math.hypot(c.x - l[1][1], c.z - l[1][2]) > WOOD.TAKE + 1, 'later anybody may take them');
  J.welcome(person(4, 0), t + 9000); const all = last('all'); ok(all.cut.length === 1 && all.logs.length === J.logs.size, 'a newcomer hears of the stump and the logs');
  J.tick(f.back + 1, [person(5, 0, 0.5)]); ok(J.cut.has(0), 'nothing grows up through somebody'); J.tick(f.back + 1200, []); ok(!J.cut.has(0) && last('back').i === 0, 'then it stands again');
}
{
  const { J, last } = setup(), a = person(1, 200); J.hear(a, { a: 'hit', i: 10, k: 1 }, 1000); ok(last('no').why === 'kept', 'a tree of the village square stays');
  const p = person(1, 0); let ms = 5000, n = 0; for (let i = 0; i < 10; i++) { p.x = i * 8; ms = chop(J, p, i, ms)[0]; if (J.cut.has(i)) n++; } ok(n >= 5 && n <= 8 && last('no').why === 'grove', 'a grove keeps some of its trees: ' + n + ' of 10 fell');
  ok(J.hear(p, { a: 'hit', i: 0, k: 9 }, ms) >= 10 && J.hear(p, { a: 'hit', i: 'x', k: 1 }, ms + 900) >= 10 && J.hear(p, { a: 'gold' }, ms + 1800) >= 10, 'nonsense is trouble');
  p.x = 500; ok(J.hear(p, { a: 'hit', i: 12, k: 1 }, ms + 4000) > 0, 'too far away');
}
{
  const { J, last } = setup(), p = person(1, 0); let ms = 1000, n = 0; for (let i = 11; i < 11 + 60; i++) { p.x = rows[i][0]; p.z = rows[i][1] + 2; const r = chop(J, p, i, ms); ms = r[0]; if (J.cut.has(i)) n++; if (last('no')) break; }
  ok(n === WOOD.HOUR && last('no').why === 'tired', n + ' trees an hour, then a rest'); const q = person(2, p.x); q.name = p.name; q.z = p.z; J.hear(q, { a: 'hit', i: 11 + n, k: 1 }, ms + 5000); ok(!J.hurt.has(11 + n), 'coming back on another seat does not help');
}
{
  const { J, last } = setup(), p = person(1, 100, 50); J.hear(p, { a: 'plant', x: 101, z: 50 }, 1000); const s = last('sap').s; ok(s[0] === PLANTED && s[6] - s[5] === WOOD.GROW, 'a seed takes root');
  J.hear(p, { a: 'plant', x: 102, z: 50 }, 2000); ok(last('no').why === 'close', 'not beside another'); J.hear(p, { a: 'plant', x: 120, z: 50 }, 3000); ok(last('no').why === 'far', 'not from afar');
  J.hear(p, { a: 'hit', i: s[0], k: 1 }, 5000); ok(last('no').why === 'young', 'a young one is left alone'); const [t] = chop(J, p, s[0], 1000 + WOOD.GROW + 10); ok(last('fall').back === 0, 'a grown one can be felled'); J.tick(t + 5000); ok(!J.saps.size && !J.cut.size, 'and is gone for good');
  let ms = t + 10000; for (let k = 0; k < 7; k++) { p.x = 100 + k * 5; J.hear(p, { a: 'plant', x: p.x, z: 50 }, ms); ms += 1000; } ok(J.saps.size === WOOD.SAPS_EACH && last('no').why === 'many', 'five seeds each');
}
{
  const { J, last } = setup(), p = person(1, 0); let on = true; J.world.built = (x) => on && x < 10; const [t] = chop(J, p, 1, 1000); J.tick(t); ok(J.cut.get(0).at === 0 && J.cut.get(1).at === 0 && last('fall').at === 0, 'a building clears tree and stump');
  for (let k = 0; k < 200; k++) J.tick(t + k * 6000); ok(J.cut.has(0) && !J.cut.has(2), 'nothing grows through a house'); on = false; J.tick(t + 200 * 6000 + 40000); ok(!J.cut.has(0), 'when the house is gone, the tree returns');
  let wall = true; J.world.blocked = () => wall; const [u] = chop(J, person(1, 16), 2, t + 2e6); J.tick(u + WOOD.BACK[1] + 2000); ok(J.cut.has(2), 'nor through a raised wall'); wall = false; J.tick(u + WOOD.BACK[1] + 4000); ok(!J.cut.has(2), 'until that is gone');
}
console.log(bad ? bad + ' FAILED' : 'all good'); process.exit(bad ? 1 : 0);
