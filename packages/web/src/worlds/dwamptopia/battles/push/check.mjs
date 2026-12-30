// node src/worlds/dwamptopia/battles/push/check.mjs    Checks the limits of knock-back against made-up fights. No browser, no server, under a second.
import { ENEMIES, BOSSES } from '../../content/data.js';
import { LIMIT, TOP_SPEED, TOP_LIFT, HERO_DRAG, GROUND_DRAG, AIR_DRAG, GRAVITY, reachOf, weightOf, monsterPush, heroPush } from './rules.js';
import { pushFor, pushPlayer } from '../../../../../../server/push.mjs';
import { HIT_KINDS, STATUSES_NET } from '../../../../net/protocol.js';
import { enemySpeed } from '../../../../../../server/rules.mjs';

let bad = 0; const want = (what, ok, got) => { if (!ok) bad++; console.log((ok ? 'ok    ' : 'WRONG ') + what + '  ' + JSON.stringify(got)); };
const r2 = (v) => Math.round(v * 100) / 100, far = (p) => reachOf(p.v, p.up), hit = (kind, heavy = false, poise = 30) => ({ kind, heavy, poise });
const all = [...Object.values(ENEMIES), ...[0.5, 1, 2, 3, 5, 8].map((weight) => ({ ...ENEMIES.gloomkin_scrapper, weight }))], small = ENEMIES.gloomkin_scrapper, sturdy = ENEMIES.shellback_bulwark, big = ENEMIES.gloomkin_lampbreaker, boss = Object.values(BOSSES)[0];
const once = (d, h) => monsterPush(d, h, {}, 0);

want('weights', weightOf(small) === 'small' && weightOf(sturdy) === 'sturdy' && weightOf(big) === 'big' && weightOf(boss) === 'fixed', [small, sturdy, big, boss].map(weightOf));
const nudge = once(small, hit('normal')), charged = once(small, hit('charged', true)), burst = once(small, hit('ult', true));
want('a light hit nudges a small monster', far(nudge) > 0.15 && far(nudge) < 0.6 && !nudge.up, r2(far(nudge)));
want('a charged hit throws it, a burst further', charged.up > 0 && far(charged) > 1.5 && far(burst) > far(charged) && far(burst) < 4.5, [r2(far(charged)), r2(far(burst))]);
want('a sturdy one slides, never flies', far(once(sturdy, hit('ult', true))) < 1 && !once(sturdy, hit('ult', true)).up, r2(far(once(sturdy, hit('ult', true)))));
want('a big one only flinches from light hits and slides a little from heavy ones', !once(big, hit('normal')).v && far(once(big, hit('charged', true))) < 0.5 && far(once(big, hit('charged', true))) > 0.1, r2(far(once(big, hit('charged', true)))));
const byWeight = [0.5, 1, 2, 3, 5, 8, 12].map((weight) => far(once({ radius: 2, weight }, hit('ult', true))));
want('a weight in the data decides: 1 like a Scrapper, heavier always less, 8 hardly moves', Math.abs(byWeight[1] - far(burst)) < 0.1 && byWeight.every((v, i) => !i || v <= byWeight[i - 1]) && byWeight[5] < 0.3 && !once({ boss: true, weight: 1 }, hit('ult', true)).v, byWeight.map(r2));
want('no boss is ever pushed', Object.values(BOSSES).every((b) => HIT_KINDS.every((k) => !once(b, hit(k, true, 200)).v)), 0);
want('burns and faint touches push nothing', !once(small, hit('dot')).v && !once(small, hit('normal', false, 4)).v && !once(small, hit('nonsense', true)).v, 0);

let worst = 0, fastest = 0, highest = 0;
for (const d of all) for (const k of HIT_KINDS) {
  const s = {}; let sum = 0; const sec = 30;
  for (let t = 0; t < sec; t += 0.05) { const p = monsterPush(d, hit(k, true, 120), s, t); sum += far(p); fastest = Math.max(fastest, p.v); highest = Math.max(highest, p.up); }
  worst = Math.max(worst, sum / (LIMIT.monster.m + sec * LIMIT.monster.back));
}
want('30 s of twenty heavy blows a second stay inside the limit, for every monster', worst <= 1.02 && fastest <= TOP_SPEED && highest <= TOP_LIFT, [r2(worst), fastest, highest]);
{ // the same store for everybody who hits it, as the server keeps it
  const e = { def: small, hp: 100, statuses: new Map() }; let sum = 0;
  for (let i = 0; i < 40; i++) { const [v, up] = pushFor(e, 'ult', true, 120, false, 1000 + i); sum += reachOf(v, up); }
  want('forty players striking at once push no further than one could', sum <= LIMIT.monster.m * 1.02, r2(sum));
  const held = { def: small, hp: 100, statuses: new Map([[STATUSES_NET.indexOf('frozen'), { until: 5000 }]]) };
  want('frozen, shielded or fallen: no push', !pushFor(held, 'ult', true, 120, false, 1000)[0] && !pushFor({ ...held, statuses: new Map() }, 'ult', true, 120, true, 1000)[0] && !pushFor({ ...held, hp: 0, statuses: new Map() }, 'ult', true, 120, false, 1000)[0], 0);
  want('and it moves again once thawed', pushFor(held, 'ult', true, 120, false, 6000)[0] > 0, 0);
}
want('no push is faster than the server lets that monster move', all.every((d) => once(d, hit('ult', true)).v <= enemySpeed(d)), Math.min(...all.map((d) => r2(enemySpeed(d)))));
{ // the numbers above against the motion itself, frame by frame
  let x = 0, y = 0, v = burst.v, vy = burst.up; for (let i = 0; i < 300; i++) { const dt = 1 / 60; x += v * dt; v *= Math.exp(-(vy || y > 0 ? AIR_DRAG : GROUND_DRAG) * dt); if (vy || y > 0) { y += vy * dt - GRAVITY * dt * dt / 2; vy -= GRAVITY * dt; if (y <= 0) y = vy = 0; } }
  want('a throw really goes as far as it is counted', Math.abs(x - far(burst)) < 0.25, [r2(x), r2(far(burst))]);
}
const a = { x: 0, z: 0 }, b = { x: 2, z: 0 }, len = (p) => Math.hypot(p.x, p.z), light = heroPush(a, b, { knock: 4 }, {}, 0), heavy = heroPush(a, b, { knock: 8, heavy: true }, {}, 0), guard = heroPush(a, b, { knock: 8, heavy: true, guard: true }, {}, 0);
want('a heavy blow pushes a hero more than a light one, less when braced', len(heavy) > 2 * len(light) && len(guard) < 0.4 * len(heavy) && heavy.x > 0, [light.x, heavy.x, guard.x].map(r2));
want('not at all on a dodge', !len(heroPush(a, b, { knock: 8, heavy: true, dodged: true }, {}, 0)), 0);
const edge = heroPush(a, { x: 9.5, z: 0 }, { knock: 12, heavy: true }, {}, 0, { x: 0, z: 0, r: 10 });
want('nobody lands outside the arena', 9.5 + len(edge) / HERO_DRAG <= 10, r2(9.5 + len(edge) / HERO_DRAG));
{ const from = { x: 0, z: 0 }, to = { x: 1, z: 1 }; let sum = 0; for (let i = 0; i < 600; i++) sum += len(pushPlayer(from, to, { knock: 12, heavy: true }, i * 50)) / HERO_DRAG;
  want('a player cannot be pushed about without end by other players', sum <= (LIMIT.hero.m + 30 * LIMIT.hero.back) * 1.02, r2(sum)); }
want('strange input gives no push', !len(heroPush(a, a, { knock: 9 }, {}, 0)) && !len(heroPush(a, { x: NaN, z: 0 }, { knock: 9 }, {}, 0)) && !len(heroPush(a, b, { knock: NaN }, {}, 0)), 0);
console.log(bad ? bad + ' WRONG' : 'all fine'); process.exit(bad ? 1 : 0);
