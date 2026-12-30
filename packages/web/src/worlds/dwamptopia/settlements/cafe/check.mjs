// Checks Seb's Cafe without a browser:  node src/cafe/check.mjs
// One can walk in to the counter and whoever works there can walk behind it; walls hold, on the server too; lanes, doors, people and the rounds
// of the riders and of Carshiv stay clear; what it sells is food the server knows.
import * as core from '../../../../core.js';
import { VILLAGE, NPCS, ITEMS } from '../../content/data.js';
import { WALLS, HEDGES, TREES, THINGS } from '../../geography/lanternrest.js';
import { createStore, createSolids, through } from '../../../../mechanics/climb/solids.js';
import { readRow, wallStep } from '../../../../mechanics/climb/referee.js';
import { ROWS as ISLAND } from '../../../../mechanics/climb/static.js';
import { CAFE, HOUSE, COUNTER, TABLES, CHAIRS, ROWS, WAY_IN, COUNTER_SPOT, BIKE_SPOT, at, local } from './plan.js';
import { CAFE_ITEMS, CAFE_SHOP } from './menu.js';

// people on the move, as far as they are in this copy of the game
const maybe = (path) => import(new URL(path, import.meta.url).href).catch(() => ({})), { WAYS = {} } = await maybe('../riders/ways.js'), { planRide } = await maybe('../riders/loop.js'), { runAt = null } = await maybe('../carshiv/run.js');

const bad = [], ok = (t, v) => { if (!v) bad.push(t); };
core.buildTerrain(); const store = createStore(); for (const r of [...ISLAND, ...ROWS]) store.add(readRow(r)); const S = createSolids([store]), out = { x: 0, z: 0, hit: false }, y0 = CAFE.y + 0.05;
const clear = (x, z, r = 0.35) => { S.resolve(x, z, r, y0, out); return !out.hit; }, free = (a, b, r) => clear(...at(a, b), r);
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const spread = (line, f, step = 0.2) => { for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step) || 1; for (let k = 0; k <= n; k++) f(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n); } };
/** Metres from the ground the cafe uses: the house and the terrace with everything on it. */
const rect = (a, b, x0, x1, z0, z1) => Math.hypot(Math.max(0, x0 - a, a - x1), Math.max(0, z0 - b, b - z1)), off = (x, z) => { const [a, b] = local(x, z); return Math.min(rect(a, b, -3.7, 3.7, -2.5, 4.1), rect(a, b, -2.0, 3.7, -2.5, 5.85)); };

for (let a = -4; a <= 4; a += 1) for (let b = -3; b <= 6; b += 1) ok('uneven ground at ' + [a, b], Math.abs(core.heightAt(...at(a, b)) - CAFE.y) < 0.06);
spread(WAY_IN, (x, z) => ok('the way behind the counter is blocked at ' + local(x, z).map((v) => v.toFixed(1)), clear(x, z, 0.3)));
for (let b = 6.4; b > COUNTER.z + 0.8; b -= 0.2) ok('no way to the counter at ' + b.toFixed(1), free(-0.95, b)); for (let a = -2.4; a <= 2.5; a += 0.2) ok('no room along the counter at ' + a.toFixed(1), free(a, 1.3));
ok('the bicycle has no room', clear(BIKE_SPOT.x, BIKE_SPOT.z, 0.25)); ok('COUNTER_SPOT', Math.hypot(COUNTER_SPOT.x - WAY_IN.at(-1)[0], COUNTER_SPOT.z - WAY_IN.at(-1)[1]) < 0.01);
{ const [a, b] = local(...at(1.7, -0.6)); ok('local() is not the way back of at()', Math.abs(a - 1.7) < 0.01 && Math.abs(b + 0.6) < 0.01); }
for (const [x, z] of CHAIRS) ok('a chair cannot be reached', [[0, 0.62], [0, -0.62]].some(([a, b]) => free(x + a, z + b, 0.3)));
const W = HOUSE.W / 2, D = HOUSE.D / 2, step = (a, b) => { const [x, z] = at(...a), [X, Z] = at(...b); return [{ x, y: y0, z }, { x: X, y: y0, z: Z }]; };
for (const w of [[[-W - 0.8, 0], [-W + 0.8, 0]], [[W + 0.8, 1], [W - 0.8, 1]], [[-1, -D - 0.8], [-1, -D + 0.6]]]) { const [p, s] = step(...w); ok('one gets through the wall at ' + JSON.stringify(w), through(S, p, s)); ok('the server lets one through at ' + JSON.stringify(w), !wallStep({}, p, s)); }
{ const [p, s] = step([-0.95, D + 0.8], [-0.95, D - 0.8]); ok('the front is shut', !through(S, p, s) && wallStep({}, p, s)); }

for (const l of VILLAGE.lanes) spread(l.pts, (x, z) => ok('on the lane ' + l.id + ' at ' + [x.toFixed(1), z.toFixed(1)], off(x, z) > l.w - 0.75));
// a rider may come to the bicycle stand, but through nothing solid and not over the terrace
for (const [k, r] of Object.entries(WAYS)) { const p = planRide(r); for (let i = 0; i < p.m; i++) { const [x, z] = [p.X[i], p.Z[i]]; ok(k + ' rides through it at ' + local(x, z).map((v) => v.toFixed(1)), clear(x, z, 0.25) && off(x, z) > (r.job ? 0 : 0.55)); } }
if (runAt) for (let day = 1; day < 4; day++) for (let h = 0; h < 24; h += 0.02) { const w = runAt(day, h, 0); if (w.on) ok('Carshiv runs through it', off(w.x, w.z) > 0.6); }
for (const b of VILLAGE.buildings) if (b.id !== CAFE.id) { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) { const x = b.x + u * b.w / 2 * c + v * b.d / 2 * s, z = b.z - u * b.w / 2 * s + v * b.d / 2 * c; ok(b.id + ' is too close', off(x, z) > 1.2); } }
for (const id in NPCS) ok(id + ' stands in it', off(NPCS[id].x, NPCS[id].z) > 1); for (const [k, p] of Object.entries(VILLAGE.props)) ok(k + ' is too close', off(p.x, p.z) > 1.2);
for (const run of [...WALLS, ...HEDGES]) spread(run, (x, z) => ok('a wall or hedge crosses it at ' + [x.toFixed(1), z.toFixed(1)], off(x, z) > 0.2)); for (const t of TREES) ok('a tree stands in it', off(t[1], t[2]) > 1); for (const t of THINGS) if (typeof t[1][0] === 'number') ok(t[0] + ' stands in it', off(...t[1]) > 1);
for (const s of CAFE_SHOP.stock) ok(s.item + ' is no item', ITEMS[s.item] === CAFE_ITEMS[s.item] && ITEMS[s.item].type === 'food' && s.price === ITEMS[s.item].price && s.price <= 40);
for (const d of Object.values(CAFE_ITEMS)) { const u = d.use, big = Object.values(ITEMS).filter((i) => i.type === 'food' && !CAFE_ITEMS[i.id] && i.use); if (u.heal) ok(d.id + ' heals more than the smallest dish', big.filter((i) => i.use.heal).every((i) => i.use.heal.frac >= u.heal.frac)); if (u.buff) for (const [k, v] of Object.entries(u.buff.stats)) ok(d.id + ' is stronger than the dish it follows', big.some((i) => i.use.buff && i.use.buff.id === u.buff.id && i.use.buff.stats[k] > v && i.use.buff.dur > u.buff.dur)); }
console.log(bad.length ? [...new Set(bad)].slice(0, 30).join('\n') + '\n' + bad.length + ' problem(s)' : "Seb's Cafe: " + ROWS.length + ' walls and things, ' + TABLES.length + ' tables, all fine'); process.exit(bad.length ? 1 : 0);
