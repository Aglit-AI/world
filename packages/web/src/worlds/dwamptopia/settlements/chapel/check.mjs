// Checks the church without a browser:  node src/chapel/check.mjs
// One can walk in, up the aisle and to the rope; nobody gets through a wall, a pane or the tower, not on the server either; the bell counts right.
import * as core from '../../../../core.js';
import { VILLAGE, NPCS } from '../../content/data.js';
import { createStore, createSolids, through } from '../../../../mechanics/climb/solids.js';
import { readRow, wallStep } from '../../../../mechanics/climb/referee.js';
import { CHAPEL, NAVE, TOWER, ROWS, RINGS, GLASS, DAIS, ROPE, at, local, inside, floorAt, doorWay, strokesBy, strokeAt } from './plan.js';
import { CHAPEL_FOLK } from './matt.js';
import { planOf, whereAt } from '../folk/day.js';

const bad = [], ok = (t, v) => { if (!v) bad.push(t); };
core.buildTerrain(); const store = createStore(); for (const r of ROWS) store.add(readRow(r)); const S = createSolids([store]), out = { x: 0, z: 0, hit: false };
const y0 = CHAPEL.y + NAVE.FLOOR + 0.05, free = (a, b, y = y0) => { const [x, z] = at(a, b); S.resolve(x, z, 0.35, y, out); return !out.hit; };
for (let a = -4.2; a <= 7.3; a += 1.15) for (let b = -6.6; b <= 12; b += 1.5) { const [x, z] = at(a, b), h = core.heightAt(x, z); ok('ground at ' + [a, b] + ' is ' + h.toFixed(2), Math.abs(h - CHAPEL.y) < 0.14); }
for (let b = 11; b > -3.4; b -= 0.25) ok('the aisle is blocked at ' + b, free(0, b));
ok('the rope is out of reach', free(ROPE.x - 0.2, ROPE.z - 0.35)); ok('the step cannot be climbed', S.floor(...at(1.5, DAIS.z1 - 0.5), y0 + 0.6) === CHAPEL.y + DAIS.h); ok('no floor', S.floor(...at(0, 0), y0 + 0.4) === CHAPEL.y + NAVE.FLOOR && floorAt(...at(0, 0)) === NAVE.FLOOR);
const step = (a, b, y = 0.25) => { const [x, z] = at(a[0], a[1]), [X, Z] = at(b[0], b[1]); return [{ x, y: CHAPEL.y + y, z }, { x: X, y: CHAPEL.y + y, z: Z }]; };
const W = NAVE.W / 2, D = NAVE.D / 2, WALLS = [[[-W - 1, 1], [-W + 1, 1]], [[W + 1, -1], [W - 1, -1]], [[W + 1, GLASS.z[1]], [W - 1, GLASS.z[1]], 2.4], [[0, -D - 1], [0, -D + 0.6]], [[-3, D + 1], [-3, D - 1]], [[TOWER.x, TOWER.z + 3], [TOWER.x, TOWER.z]]];
for (const w of WALLS) { const [p, s] = step(...w); ok('one gets through at ' + JSON.stringify(w), through(S, p, s)); ok('the server lets one through at ' + JSON.stringify(w), !wallStep({}, p, s)); }
{ const [p, s] = step([0, D + 1.2], [0, D - 1.2]); ok('the door is shut', !through(S, p, s) && wallStep({}, p, s)); }
{ const [a, b] = local(...at(1.25, -2.5)); ok('local() is not the way back of at()', Math.abs(a - 1.25) < 0.01 && Math.abs(b + 2.5) < 0.01); ok('inside()', inside(...at(0, 0)) && !inside(...at(0, 9))); }
// it stands clear of lanes, houses and people
for (const l of VILLAGE.lanes) for (let i = 0; i < l.pts.length - 1; i++) for (let t = 0; t <= 1; t += 0.05) { const x = l.pts[i][0] + (l.pts[i + 1][0] - l.pts[i][0]) * t, z = l.pts[i][1] + (l.pts[i + 1][1] - l.pts[i][1]) * t; ok('the lane ' + l.id + ' is too close', !inside(x, z, l.w + 1.5)); }
for (const b of VILLAGE.buildings) ok(b.id + ' is too close', Math.hypot(b.x - CHAPEL.x, b.z - CHAPEL.z) > 14); for (const id in NPCS) ok(id + ' stands in it', !inside(NPCS[id].x, NPCS[id].z, 2));
// his day: every step on free floor, at the rope when the bell rings, the same for everybody
const plan = planOf(CHAPEL_FOLK[0]); for (let h = 0; h < 24; h += 0.01) { const w = whereAt(plan, h, 0), [a, b] = local(w.x, w.z); if (!w.inside && !(w.walking && a > 1.5 && b > D)) ok('he walks into something at ' + h.toFixed(2) + ' ' + [a.toFixed(1), b.toFixed(1)], (S.resolve(w.x, w.z, 0.26, CHAPEL.y + floorAt(w.x, w.z) + 0.15, out), !out.hit)); }
for (const [h, n] of RINGS) { for (const q of [h - 0.03, h, h + 0.25]) { const w = whereAt(plan, q, 0), [a, b] = local(w.x, w.z); ok('he is not at the rope at ' + q, !w.walking && Math.hypot(a - ROPE.x, b - ROPE.z) < 0.5); } ok('strokes', strokesBy(-0.1, n) === 0 && strokesBy(0, n) === 1 && strokesBy(strokeAt(n - 1, n), n) === n && strokesBy(99, n) === n + 1); }
// somebody who stayed behind for a talk still finds the door, in and out, and never through a wall
const SPOTS = [[0.7, 7.5], [2.4, 7.1], [-2.8, 7.6], [-1.2, 7.5], [0, 10]], IN = [[2.9, 5.4], [0, 3.9], [0, -3.1]];
for (const o of SPOTS) for (const i of IN) for (const [a, b] of [[o, i], [i, o]]) { let [x, z] = at(...a), t = 0; const [tx, tz] = at(...b); for (; t < 400 && Math.hypot(tx - x, tz - z) > 0.3; t++) { const g = doorWay(x, z, tx, tz) || { x: tx, z: tz }, d = Math.hypot(g.x - x, g.z - z) || 1; x += (g.x - x) / d * Math.min(d, 0.1); z += (g.z - z) / d * Math.min(d, 0.1); S.resolve(x, z, 0.3, CHAPEL.y + floorAt(x, z) + 0.15, out); if (out.hit) { x = out.x; z = out.z; } } ok('nobody gets from ' + a + ' to ' + b, t < 400); }
console.log(bad.length ? [...new Set(bad)].slice(0, 30).join('\n') + '\n' + bad.length + ' problem(s)' : 'church: ' + ROWS.length + ' walls and things, all fine'); process.exit(bad.length ? 1 : 0);
