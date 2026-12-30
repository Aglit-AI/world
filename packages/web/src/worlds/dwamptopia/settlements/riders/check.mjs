// Checks the riders' rounds without a browser:  node src/riders/check.mjs
import * as core from '../../../../core.js';
import { planRide, rideAt } from './loop.js';
import { WAYS } from './ways.js';
import { blocked, route } from '../folk/paths.js';
import { seconds } from '../folk/hours.js';
import { RIDER_FOLK } from '../folk/riders.js';
import { RIDERS, addBikes, bikesWelcome, lateNow } from './relay.js';
core.buildTerrain(); const bad = [];
for (const { id, home } of RIDER_FOLK) {
  const W = WAYS[id], p = planRide(W, home, route), say = (t) => bad.push(id + ': ' + t); let sharp = 0, steep = 0, slow = 9;
  for (let i = 0; i < p.m; i++) {
    const j = (i + 1) % p.m; if (p.H[i] < 0.25) say('in the water at ' + p.X[i].toFixed(1) + ',' + p.Z[i].toFixed(1));
    const b = blocked(p.X[i], p.Z[i], p.X[j], p.Z[j], 0.5); if (b) say('through ' + b + ' at ' + p.X[i].toFixed(1) + ',' + p.Z[i].toFixed(1));
    sharp = Math.max(sharp, Math.abs(p.K[i])); steep = Math.max(steep, Math.abs(p.H[j] - p.H[i]) / p.ds); if (!p.stops.some((s) => Math.abs(s.i - i) < 12)) slow = Math.min(slow, p.V[i]);
  }
  if (sharp > 1 / 1.1) say('a bend of only ' + (1 / sharp).toFixed(2) + ' m'); if (steep > 0.45) say('a slope of ' + steep.toFixed(2));
  if (p.stops.length !== W.way.filter((w) => w[2]).length) say('a stop was lost'); for (let i = 1; i < p.stops.length; i++) if (p.stops[i].i <= p.stops[i - 1].i) say('stops out of order');
  if (p.job) for (const h of [13.5, 16.9]) { const w = rideAt(p, h); if (w.phase !== 'job') say('not at work at ' + h + ' but ' + w.phase); }
  for (const q of p.turns) for (const f of [q.out, q.home]) for (let i = 0; i + 3 < f.p.length; i += 2) { const b = blocked(f.p[i], f.p[i + 1], f.p[i + 2], f.p[i + 3], 0.05); if (b && !(b === 'sebs_cafe' && p.job)) say('walks through ' + b); }
  let last = null, dh = 0.002; for (let h = p.from; h < p.to + 0.3; h += dh) { const w = rideAt(p, h), q = [w.x, w.z, w.phase]; if (last && last[2] === w.phase && Math.hypot(q[0] - last[0], q[1] - last[1]) > 6 * seconds(h - dh, h) + 0.2) say('jumps at ' + h.toFixed(2)); last = q; }
  console.log(id, 'round', p.len.toFixed(0) + ' m', p.round.toFixed(0) + ' s', p.rounds + ' a day', 'tightest', (1 / sharp).toFixed(1) + ' m', 'steepest', steep.toFixed(2), 'slowest', slow.toFixed(2), 'stops', p.stops.map((s) => p.X[s.i].toFixed(0) + ',' + p.Z[s.i].toFixed(0)).join(' '));
}
// --- the message between players
const SAY = {}, cast = [], sent = [], refused = [], room = { cast: (m) => cast.push(m) }, me = {}, link = { trouble: (n, why) => refused.push(why) }, ok = (t, yes) => { if (!yes) bad.push('message: ' + t); };
addBikes(SAY); const say = (m, now) => SAY.bike(link, me, room, m, now);
ok('not one place for each rider', RIDERS.length === RIDER_FOLK.length && RIDER_FOLK.every((r, i) => RIDERS[i] === r.id));
say({ i: 0, l: 2, h: 1 }, 1000); ok('a true one is not passed on', cast.length === 1 && cast[0].l === 2 && cast[0].h === 1);
say({ i: 0, l: 800, h: 1 }, 4000); ok('somebody can make a rider far too late', cast[1].l < 10);
for (const m of [{ i: 2, l: 0, h: 0 }, { i: 0.5, l: 0, h: 0 }, { i: 0, l: -1, h: 0 }, { i: 0, l: 1e9, h: 0 }, { i: 0, l: 'x', h: 0 }, { i: 0, l: 1, h: 2 }, {}]) say(m, 4000); ok('a bad one is passed on', cast.length === 2 && refused.length === 7);
for (let k = 0; k < 40; k++) say({ i: 1, l: 0, h: k % 2 }, 4100); ok('no limit', cast.length < 12);
bikesWelcome(room, { link: { send: (m) => sent.push(m) } }, 5000); ok('a newcomer is not told', sent.some((m) => m.i === 0 && m.h === 1)); ok('late for ever', lateNow(5, 1, 8000 + 13 / 0.15 * 1000) < 0.01);
console.log(bad.length ? [...new Set(bad)].slice(0, 30).join('\n') + '\n' + bad.length + ' problem(s)' : 'riders: all fine'); process.exit(bad.length ? 1 : 0);
