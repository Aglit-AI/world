// Checks Carshiv's ways without a browser:  node src/carshiv/check.mjs
// Free of houses, walls, trees and things on every way; no jumps on any day; over the low wall only in the air; home at night.
import * as core from '../../../../core.js';
import { WALLS, FENCES, TREES, HEDGES, POSTS, THINGS } from '../../geography/lanternrest.js';
import { blocked } from '../folk/paths.js';
import { seconds } from '../folk/day.js';
import { every, dayOf, runAt, FROM, TO, HOP } from './run.js';
import { addCarshiv, lateNow } from './relay.js';
core.buildTerrain(); const bad = new Set(), say = (t) => bad.add(t);
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); };
const lines = [['wall', WALLS, 0.6], ['fence', FENCES, 0.45], ['hedge', HEDGES, 0.9]].flatMap(([n, L, r]) => L.flatMap((run) => run.slice(1).map((b, i) => [n, run[i], b, r])));
const dots = [...TREES.map(([k, x, z, s]) => [k, x, z, 0.75 * s]), ...POSTS.map(([x, z]) => ['post', x, z, 0.5]), ...THINGS.filter((t) => typeof t[1][0] === 'number').map(([k, [x, z]]) => [k, x, z, 1.3])];
for (const [name, p] of every()) {
  for (let i = 0; i < p.m; i++) {
    const x = p.X[i], z = p.Z[i], at = ' on ' + name + ' at ' + x.toFixed(1) + ',' + z.toFixed(1), air = p.hops.some((h) => Math.abs(i * p.ds - h) < HOP * 0.33), ends = i * p.ds < 1.5 || (p.m - i) * p.ds < 1.5;
    if (core.heightAt(x, z) < 0.3) say('water' + at); if (core.slopeAt(x, z) > 0.5) say('steep' + at); if (Math.abs(p.K[i]) > 1.2) say('a bend of ' + (1 / Math.abs(p.K[i])).toFixed(2) + ' m' + at);
    const b = !((name === 'out' || name === 'home') && ends) && blocked(x, z, p.X[i + 1], p.Z[i + 1], 0.45); if (b) say('through ' + b + at);
    for (const [n, a, c, r] of lines) if (!air && seg(x, z, a, c) < r) say('into a ' + n + at); for (const [k, X, Z, r] of dots) if (Math.hypot(X - x, Z - z) < r) say('into ' + k + at);
  }
  console.log(name.padEnd(8), p.len.toFixed(0) + ' m', p.time.toFixed(0) + ' s', 'stops', p.stops.length, 'hops', p.hops.length);
}
const orders = new Set(); for (let day = 1; day <= 12; day++) {
  const d = dayOf(day); orders.add(d.map((e) => e.p.name).join()); if (d.end > seconds(FROM, TO)) say('day ' + day + ' is too long'); let last = null; const dh = 0.004;
  for (let h = 5.5; h < 21.2; h += dh) { const w = runAt(day, h); if (last && Math.hypot(w.x - last.x, w.z - last.z) > 5.4 * seconds(h - dh, h) + 0.05) say('jumps on day ' + day + ' at ' + h.toFixed(2)); last = { ...w }; }
}
if (orders.size < 12) say('two days are alike'); if (runAt(1, 2).on || runAt(1, 23).on || !runAt(1, 12).on) say('sleeps at the wrong time');
{ const SAY = {}; addCarshiv(SAY); let sent = null, pain = 0; const room = { cast: (m) => { sent = m; } }, link = { trouble: (n) => { pain += n; } }, p = { link };
  SAY.carshiv(link, p, room, { l: 500, h: 1 }, 1000); if (sent.l !== 12) say('the server believes too much'); SAY.carshiv(link, p, room, { l: 14, h: 0 }, 4000); if (sent.l !== 14) say('the server forgets'); if (Math.abs(lateNow(14, 0, 10000) - 12) > 0.01) say('catching up');
  SAY.carshiv(link, p, room, { l: 'x', h: 0 }, 4100); SAY.carshiv(link, p, room, { l: 1, h: 3 }, 4100); if (pain !== 10) say('nonsense passes'); }
{ // a hit counts beside them on the run, and not from the other end of the village (src/townlife/referee.js)
  const { HERO_IDS, HEROES } = await import('../../content/data.js'), { HIT_KINDS } = await import('../../../../net/protocol.js'), { addTown } = await import('../townlife/referee.js'), { HIT_RATE, hitCap, prepare, readProfile } = await import('../../../../../../server/rules.mjs'); prepare();
  const SAY = {}; addTown(SAY, { hitCap, HIT_RATE }); const k = HIT_KINDS.indexOf('normal'), h = HERO_IDS.indexOf('sorrel'), log = []; let pain = 0;
  const p = { slot: 0, here: true, prof: readProfile([{ id: 'sorrel', lv: 1, w: [HEROES.sorrel.startWeapon, 1], c: null, s: null, sk: 1, ul: 1 }]), used: HERO_IDS.map(() => ({ normal: 1e6 })), lastAct: 1e6 }, room = { day: 1, hours: 12, present: () => [p], cast: (m) => log.push(m), tell() {} }, link = { trouble: (n) => { pain += n; } };
  const hit = () => SAY.vh(link, p, room, { i: 'carshiv', k, h, el: 0, n: 40, f: 0, y: 0 }, 1e6), w = runAt(1, 12); p.x = w.x + 1; p.z = w.z; hit(); if (!log.length || log[0].a !== 'hit') say('a hit does not count'); p.x = w.x + 60; hit(); if (log.length !== 1 || !pain) say('a hit from far away counts');
}
console.log('day 1:', dayOf(1).map((e) => e.p.name).join(' ')); console.log(bad.size ? [...bad].slice(0, 40).join('\n') + '\n' + bad.size + ' problem(s)' : 'carshiv: all fine'); process.exit(bad.size ? 1 : 0);
