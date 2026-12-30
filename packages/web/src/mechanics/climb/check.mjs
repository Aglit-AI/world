// Plays the climbing rules without a browser:  node src/mechanics/climb/check.mjs      exits 1 when something is wrong
import { createStore, createSolids, box, round, survey, through } from './solids.js';
import { createMover, CLIMB } from './moves.js';

let bad = 0, good = 0; const ok = (name, yes, more = '') => { yes ? good++ : bad++; console.log((yes ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); };
const DT = 1 / 60, G = 30, JUMP = 10.5;

/** A small copy of the hero's own steps: run, jump, fall, land. The moves are the real ones. */
function play(list, o) {
  const st = createStore(); for (const q of list) st.add(q); const S = createSolids([st]), ground = o.ground || (() => 0), said = [], M = createMover(S, ground, (t) => said.push(t));
  const b = { x: o.x ?? 0, y: ground(o.x ?? 0, o.z ?? -4), z: o.z ?? -4, yaw: 0 }, v = { x: 0, y: 0, z: 0 }, seen = new Set(), out = { x: 0, z: 0 }; let base = 'ground', t = 0, breath = o.breath ?? 100, maxY = b.y, inside = 0, jumped = false, jumpNo = 0, slow = 99;
  const jumps = o.jumps || [];
  for (let n = 0; n < (o.secs || 3) * 60; n++) {
    const T = n * DT, w = o.wish ? o.wish(T, b) : [0, 1], l = Math.hypot(w[0], w[1]), wx = l ? w[0] / l : 0, wz = l ? w[1] / l : 0, press = jumps[jumpNo] !== undefined && (typeof jumps[jumpNo] === 'function' ? jumps[jumpNo](b, T) : T >= jumps[jumpNo]); if (press) jumpNo++;
    const sp = o.speed || 5.4; t += DT; const i = { walkUp: o.walkUp, wx, wz, wm: l ? 1 : 0, mx: o.mx || 0, mz: o.mz !== undefined ? o.mz : l ? 1 : 0, base, vx: v.x, vz: v.z, vy: v.y, jump: press, drop: !!(o.drop && o.drop(T, M.now)), t, hands: o.hands !== false, breath };
    const r = M.step(DT, i, b);
    if (r) { breath -= r.cost || 0; if (!r.done) seen.add(r.anim); if (base !== r.base) { base = r.base; t = 0; } if (r.done) { v.x = r.vx; v.y = r.vy; v.z = r.vz; } }
    else {
      if (base === 'ground') { v.x = wx * sp * (l ? 1 : 0); v.z = wz * sp * (l ? 1 : 0); if (press) { v.y = JUMP; base = 'air'; t = 0; jumped = true; } }
      const step = base === 'ground' ? CLIMB.step : CLIMB.air; if (base === 'air') { v.y -= G * DT; if (v.y > 0 && S.ceiling(b.x, b.z, b.y) - 1.65 < b.y) v.y = 0; if (l) { v.x = wx * sp; v.z = wz * sp; } }
      S.resolve(b.x + v.x * DT, b.z + v.z * DT, 0.4, b.y + step, out); const h = Math.max(ground(out.x, out.z), S.floor(out.x, out.z, b.y + step)); b.x = out.x; b.z = out.z;
      if (base === 'ground') { if (b.y - h > 0.5) { base = 'air'; t = 0; v.y = 0; } else b.y = h; } else { b.y += v.y * DT; if (b.y <= h) { b.y = h; v.y = 0; base = 'ground'; t = 0; } }
    }
    const q = S.at(b.x, b.z, b.y + 0.25); if (q && !M.now) inside++; maxY = Math.max(maxY, b.y); if (o.until && o.until(b)) break;
  }
  return { b, base, seen: [...seen].join('+'), maxY, inside, said, breath, jumped };
}
const wall = (h, thick = 0.5, z = 0) => [box(0, z, 5, thick / 2, 0, -Infinity, h)];

console.log('\nWalk-up wall crossings');
for (const height of [1.6, 2.4, 5]) {
  for (const thickness of [.05, .08, .10, .12, .20, .50]) {
    const run = play(wall(height, thickness), { walkUp: .4, secs: 5 });
    ok(`cross ${height} m wall, ${thickness} m thick`,
      run.seen === 'climb+pull' && !run.said.length && !run.inside &&
      run.b.z > 1 && run.base === 'ground' && run.b.y === 0);
  }
}

console.log('\nLow things');
let r = play(wall(0.3), {}); ok('a stair height is walked over', r.b.z > 3 && r.seen === '' && !r.inside, r.b.z.toFixed(1));
r = play(wall(0.9), { speed: 8.8, secs: 1.5 }); ok('a run vaults a low stone wall', r.b.z > 4 && r.seen === 'vault' && !r.inside, 'z ' + r.b.z.toFixed(1)); const quick = r.b.z; r = play([], { speed: 8.8, secs: 1.5 }); ok('without losing much time', r.b.z - quick < 1.4, (r.b.z - quick).toFixed(2) + ' m behind');
r = play([box(0, 0, 5, 0.1, 0, -Infinity, 0.85)], { secs: 2 }); ok('and a thin fence', r.b.z > 3 && r.seen === 'vault');
r = play(wall(1.3, 6, 3), { secs: 1.6 }); ok('a thick block is stepped onto', Math.abs(r.b.y - 1.3) < 0.01 && r.seen === 'vault' && r.base === 'ground');
r = play([box(0, 0, 1, 0.3, 0, -Infinity, 0.5, 'thing')], { secs: 2 }); ok('a bench is not jumped by accident', r.b.z < 0 && r.seen === '');
r = play([box(0, 0, 1, 0.3, 0, -Infinity, 0.5, 'thing')], { jumps: [0.45], secs: 1.02 }); ok('a jump clears it or lands on it', r.b.z > 0 && !r.inside, 'z ' + r.b.z.toFixed(1));
r = play(wall(0.9), { wish: (t) => [1, 0.25], secs: 1.2 }); ok('running along a wall does not throw the hero over it', r.seen === '' && r.b.z < 0);

console.log('\nEdges and high walls');
r = play(wall(2.6, 3, 1.5), { secs: 1 }); ok('without a jump a high wall stops the hero', r.b.z < -0.3 && r.b.y === 0);
r = play(wall(2.6, 3, 1.5), { jumps: [0.6], secs: 2.4, until: (b) => b.y > 2.59 }); ok('a jump catches the edge and pulls up', Math.abs(r.b.y - 2.6) < 0.1 && /hang/.test(r.seen) && /pull/.test(r.seen), r.seen);
r = play(wall(2.6, 3, 1.5), { jumps: [0.6], secs: 2.4, drop: (t, k) => k === 'hang' }); ok('letting go drops back down', r.b.y === 0 && /hang/.test(r.seen) && !/pull/.test(r.seen) && r.b.z < 0);
r = play(wall(7, 3, 1.5), { jumps: [0.6], secs: 6, until: (b) => b.y > 6.99 }); ok('a high wall is climbed to the top', Math.abs(r.b.y - 7) < 0.1 && /climb/.test(r.seen), r.seen + ', stamina ' + r.breath.toFixed(0));
r = play(wall(30, 3, 1.5), { jumps: [0.6], secs: 20, breath: 40 }); ok('without stamina the hands let go', r.maxY > 8 && r.maxY < 20 && r.breath <= 0.5, r.maxY.toFixed(1) + ' m');
r = play([box(0, 1.5, 5, 1.5, 0, -Infinity, 8, 'smooth')], { jumps: [0.6], secs: 3 }); ok('a smooth wall refuses and says why', r.b.y < 2 && r.said.includes('Too smooth to climb.'));
r = play([box(0, 1.5, 5, 1.5, 0, -Infinity, 2.6, 'smooth')], { jumps: [0.6], secs: 2.4, until: (b) => b.y > 2.59 }); ok('its edge can still be caught when it is low', Math.abs(r.b.y - 2.6) < 0.1);
r = play([round(0, 1, 0.45, -Infinity, Infinity, 'plant')], { jumps: [0.6], secs: 2 }); ok('trees are not climbed', r.b.y === 0 && r.seen === '');
r = play(wall(2.6, 0.5), { jumps: [0.6], secs: 4 }); ok('up, over and down the other side of a wall', r.b.z > 2 && r.b.y === 0 && !r.inside);

console.log('\nRoofs');
const house = [box(0, 5, 4, 3, 0, -Infinity, 3.4), box(0, 5, 4.4, 3.4, 0, 3.1, 3.4, 'roof', { ridge: 'x', rise: 3.6 })];
r = play(house, { jumps: [(b) => b.z > 1.3], secs: 5, until: (b) => b.z > 4.9 }); ok('over the eaves and up to the ridge', r.b.y > 6.5 && !r.inside, r.b.y.toFixed(1) + ' m, ' + r.seen);
r = play(house, { jumps: [(b) => b.z > 1.3], secs: 9 }); ok('and down on the other side', r.b.z > 8.5 && r.b.y === 0 && !r.inside);
r = play([box(0, 5, 4.4, 3.4, 0, 3.1, 3.4, 'roof', { ridge: 'x', rise: 3.6 })], { z: 2, speed: 2, jumps: [0.8], secs: 1.6 }); ok('jumping under a roof hits the ceiling, not the outside', r.maxY < 1.6 && r.b.z > 3 && r.b.z < 6, r.maxY.toFixed(2));

const pile = [box(0, 0.47, 1.25, 0.475, 0, -Infinity, 1.0, 'thing'), box(0, 4.55, 3.05, 3.55, 0, -Infinity, 3.1), box(0, 4.55, 3.4, 3.56, 0, 2.8, 3.1, 'roof', { ridge: 'z', rise: 4.5 })];
for (const near of [0.6, 0.9, 1.2, 1.5]) { r = play(pile, { jumps: [(b) => b.z > -near], secs: 5, until: (b) => b.y > 4.5 }); ok('up the gable of a house from behind a wood pile, jumping ' + near + ' m before it', r.b.y > 4.5 && !r.inside, r.b.y.toFixed(1) + ' m, ' + r.seen); }
r = play([box(0, 3, 4, 2, 0, -Infinity, 6), box(0, 0, 4, 2.5, 0, 2.5, 2.9, 'roof')], { jumps: [0.6], secs: 5 }); ok('under a wide awning the hands let go and say why', r.b.y < 0.1 && r.said.includes('The roof is in the way.'), r.b.y.toFixed(1) + ' m');

console.log('\nNobody gets stuck or falls through');
let stuck = 0, fell = 0, N = 0; for (let k = 0; k < 400; k++) {
  const f = (n) => { const q = Math.sin(k * 12.9 + n * 78.2) * 43758.5; return q - Math.floor(q); }, L = []; for (let n = 0; n < 5; n++) { const h = 0.3 + f(n) * 5; L.push(f(n + 9) < 0.7 ? box(f(n + 20) * 8 - 4, f(n + 30) * 8, 0.2 + f(n + 40) * 2, 0.1 + f(n + 50) * 2, f(n + 60) * 3, -Infinity, h) : round(f(n + 20) * 8 - 4, f(n + 30) * 8, 0.3 + f(n + 40) * 1.5, -Infinity, h)); }
  const q = play(L, { wish: (t) => { const a = Math.floor(t * 1.3); return [f(a + 100) - 0.5, f(a + 200) - 0.2]; }, jumps: Array.from({ length: 30 }, (_, n) => 0.3 + n * 0.55), secs: 14 }); N++; if (q.inside > 12) stuck++; if (!(q.b.y >= -0.01) || !Number.isFinite(q.b.x)) fell++; }
ok('random walls, random keys', stuck === 0 && fell === 0, N + ' runs, ' + stuck + ' inside, ' + fell + ' fell');

console.log('\nThe server\'s question');
const st = createStore(); for (const q of [...wall(2.6), box(10, 0, 0.1, 5, 0, -Infinity, 0.85), ...house.map((q) => ({ ...q, x: 30 }))]) st.add(q); const S = createSolids([st]), at = (x, y, z) => ({ x, y, z });
ok('straight through a wall: refused', !!through(S, at(0, 0, -0.7), at(0, 0, 0.7)));
ok('over it: fine', !through(S, at(0, 2.6, -0.7), at(0, 2.6, 0.7)));
ok('beside it: fine', !through(S, at(0, 0, -0.65), at(3, 0, -0.65)) && !through(S, at(4.8, 0, -0.7), at(5.5, 0, 0.1)));
ok('through a fence on foot: refused', !!through(S, at(9.4, 0, 0), at(10.6, 0, 0))); ok('vaulting it: fine', !through(S, at(9.4, 0.5, 0), at(10.6, 0.9, 0)));
ok('into a house: refused', !!through(S, at(30, 0, 1.4), at(30, 0, 3))); ok('out of one: let go', !through(S, at(30, 0, 5), at(30, 0, 1)));

console.log('\nRamps');
const slope = () => [box(0, 2, 2, 2, 0, -0.02, 0, 'wall', { tilt: 3, thick: 0.3 }), box(0, 6, 2, 2, 0, 2.8, 3, 'wall')];
r = play(slope(), { z: -2, speed: 9, secs: 1.1, until: (b) => b.z > 6 }); ok('up at full speed onto the floor behind it, no vault', Math.abs(r.b.y - 3) < 0.05 && r.seen === '' && !r.inside, r.b.y.toFixed(2) + ' m, ' + r.seen);
r = play([box(0, 2, 2, 2, Math.PI, -0.02, 0, 'wall', { tilt: 3, thick: 0.3 })], { z: 3.8, wish: () => [0, -1], secs: 0.1 }); ok('under its high end there is room', !r.inside);
r = play([box(0, 2, 2, 2, Math.PI, -0.02, 0, 'wall', { tilt: 3, thick: 0.3 })], { z: -2, secs: 1.5 }); ok('from the high side one gets under it until the head meets it', r.b.y < 0.05 && r.b.z > 0.6 && r.b.z < 3, r.b.z.toFixed(2));
const rs = createStore(); rs.add(slope()[0]); const RS = createSolids([rs]);
ok('server: up, down and under a ramp: fine', !through(RS, at(0, 0, -0.3), at(0, 1.2, 1.6)) && !through(RS, at(0, 3, 4.1), at(0, 1.6, 2.1)) && !through(RS, at(-2.6, 0, 3.7), at(2.6, 0, 3.7)));
ok('server: through its low side: refused', !!through(RS, at(-2.4, 0, 1.4), at(2.4, 0, 1.4)));
console.log('\n' + good + ' ok, ' + bad + ' failed'); process.exit(bad ? 1 : 0);
