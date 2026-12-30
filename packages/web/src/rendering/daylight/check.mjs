// Checks the clock and the weather changes without a browser:  node src/rendering/daylight/check.mjs
import { C } from '../../core.js';
import { DAY_SECONDS, advance, secondsPerHour, gap } from './clock.js';
import { PURE, KEYS, TURN, stage, nameAt, blank } from './blend.js';
import { weatherAt } from '../weather/forecast.js';
let bad = 0; const ok = (yes, what) => { if (!yes) { bad++; console.error('NO  ' + what); } else console.log('ok  ' + what); };
ok(C.DAY_LENGTH === DAY_SECONDS, 'core.js and the clock agree on the length of a day');
{ let h = 0, days = 0; for (let i = 0; i < DAY_SECONDS * 10; i++) { const a = advance(h, 0.1); h = a.h; days += a.days; } ok(days === 1 ? h < 0.01 : h > 23.99, `small steps make one day (${days}, ${h.toFixed(4)})`); }
{ const a = advance(18, 5000), b = advance(advance(18, 2100).h, 2900); ok(Math.abs(gap(a.h, b.h)) < 1e-6, 'one long step equals two short ones'); }
const span = (a, b) => { let s = 0; for (let h = a; h < b; h += 0.01) s += secondsPerHour(h) * 0.01; return s; };
const night = span(0, 4.5) + span(20.5, 24), dusk = span(16.5, 20.5), dawn = span(4.5, 8); console.log(`    night ${(night / 60).toFixed(1)} min, dawn ${(dawn / 60).toFixed(1)}, day ${(span(8, 16.5) / 60).toFixed(1)}, evening ${(dusk / 60).toFixed(1)}`);
ok(night < 600 && dusk > 480 && dawn > 420, 'the night is short, dawn and evening are long');
let worst = 0; const o = blank(), p = blank();
for (const a in PURE) for (const b in PURE) { stage(PURE[a], PURE[b], 0, o); for (const n of KEYS) worst = Math.max(worst, Math.abs(o[n] - PURE[a][n])); for (let t = 0.1; t <= TURN; t += 0.1) { stage(PURE[a], PURE[b], t / TURN, p); for (const n of KEYS) worst = Math.max(worst, Math.abs(p[n] - o[n])); Object.assign(o, p); } for (const n of KEYS) worst = Math.max(worst, Math.abs(o[n] - PURE[b][n])); }
ok(worst < 0.005, `no amount moves more than 0.5% in a tenth of a second (${worst.toFixed(4)})`);
stage(PURE.clear, PURE.storm, 0.45, o); ok(o.cloud > 0.75 && o.rain === 0 && nameAt('clear', 'storm', 0.45) === 'clear', 'clouds stand before the first drop'); stage(PURE.storm, PURE.clear, 0.5, o); ok(o.rain === 0 && o.cloud > 0.8, 'the rain ends before the clouds part');
{ // alone: the forecast, second by second over ten days and all regions
  let most = 0, shortest = 1e9; for (const biome of ['meadow', 'marsh', 'badlands', 'peak']) { let h = 0, d = 1, was = null, turning = 0; for (let s = 0; s < DAY_SECONDS * 10; s++) { const f = weatherAt(biome, d, h); stage(PURE[f.id], PURE[f.next], f.k, o); if (was) for (const n of KEYS) most = Math.max(most, Math.abs(o[n] - was[n])); was = { ...o }; if (f.next !== f.id) { if (f.k > 0) turning++; } if (turning && (f.k === 0)) { shortest = Math.min(shortest, turning); turning = 0; } const a = advance(h, 1); h = a.h; d += a.days; } }
  ok(most < 0.06, `the forecast never jumps (largest change in a second ${most.toFixed(3)})`); ok(shortest >= 60, `each change takes a minute or more (shortest ${shortest} s)`); }
{ // running straight through the regions: no amount may jump, whatever the weather on the other side
  const { G } = await import('../../core.js'), D = await import('./index.js'); Object.assign(G, { mode: 'play' }); G.time.hours = 12; G.env.show = null; G.sys.weather = { now: () => ({ leading: true }) };
  const W = { meadow: 'clear', highlands: 'storm', marsh: 'mist', badlands: 'storm', peak: 'snow' }; D.room({ w: W, f: {} }, () => 0); D.snap(); D.update(0.05, -128, 222); let was = { ...D.mix }, most = 0, moved = 0; const first = { ...was };
  for (let s = 0; s < 60; s++) { for (let i = 0; i < 20; i++) { const k = Math.min(1, (s * 20 + i) / 600); D.update(0.05, -128 - 134 * k, 222 - 127 * k); } for (const n of KEYS) most = Math.max(most, Math.abs(D.mix[n] - was[n])); was = { ...D.mix }; }
  moved = was.rain - first.rain; ok(moved > 0.8 && most < 0.05, `walking into a storm next door takes its time (rain ${moved.toFixed(2)}, largest change in a second ${most.toFixed(3)})`);
}
process.exit(bad ? 1 : 0);
