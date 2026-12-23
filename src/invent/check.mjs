// invent/check.mjs — the solver, the parts and the rules, tried out in node. Run: node src/invent/check.mjs
import { World, Body, STEP } from './physics.js';
import { PARTS, PART, LIMIT, STARTER } from './parts.js';
import * as D from './design.js';
import { Machine } from './machine.js';
import { PLANS, build } from './plans.js';

let fails = 0;
const ok = (c, what, more = '') => { if (!c) fails++; console.log(c ? 'ok  ' : 'FAIL', what, more); };
const f1 = (v) => v.toFixed(2);
const flat = { ground: () => 0, normal: (x, z, o) => { o.x = 0; o.y = 1; o.z = 0; }, water: () => -Infinity };
const slope = (k) => ({ ground: (x, z) => z * k, normal: (x, z, o) => { const l = Math.hypot(1, k); o.x = 0; o.y = 1 / l; o.z = -k / l; }, water: () => -Infinity });
const sea = { ground: () => -6, normal: flat.normal, water: () => 0 };
const go = (w, ms, secs, each) => { for (let i = 0; i < secs * 60; i++) { if (each) each(i / 60); for (const m of ms) m.drive(STEP, w.env); w.step(); } };
const make = (env, d, y = 0, x = 0, z = 0) => { const w = env instanceof World ? env : new World(env); return [w, new Machine(w, d, { at: { p: [x, w.env.ground(x, z) + D.lowest(d) + y, z], q: [0, 0, 0, 1] } })]; };
const upright = (m) => 1 - 2 * (m.bodies[0].q[0] ** 2 + m.bodies[0].q[2] ** 2);

// ---- the solver ----
{ const [w, m] = make(flat, D.single(PART.deck.n), 2); go(w, [m], 4); ok(m.asleep && Math.abs(m.root.p[1] - 0.08) < 0.03, 'a dropped deck lands, lies flat and sleeps', f1(m.root.p[1])); }
{ const w = new World(flat), ms = []; for (let i = 0; i < 5; i++) ms.push(make(w, D.single(PART.deck.n), 0.02 + i * 0.18)[1]); go(w, ms, 6); ok(ms.every((m, i) => Math.abs(m.root.p[1] - (0.08 + i * 0.16)) < 0.08), 'five decks stay stacked', ms.map((m) => f1(m.root.p[1])).join(' ')); ok(ms.every((m) => m.asleep), 'and the stack falls asleep'); }
{ const [w, m] = make(slope(0.3), D.single(PART.stub.n), 0.1); go(w, [m], 4); ok(Math.hypot(m.root.p[0], m.root.p[2]) < 0.5, 'a beam rests on a slope', f1(m.root.p[2])); }
{ const [w, m] = make(flat, D.single(PART.lantern.n), 3); go(w, [m], 3); ok(m.root.p[1] > 0.4 && m.root.p[1] < 0.7, 'a round lantern lands on the ground', f1(m.root.p[1])); }

// ---- the three plans ----
const plan = Object.fromEntries(PLANS.map((p) => [p.id, p.d()]));
for (const p of PLANS) { const d = plan[p.id]; ok(d && JSON.stringify(D.cleanDesign(JSON.parse(JSON.stringify(d)))) === JSON.stringify(d), 'plan "' + p.name + '" is a valid design (' + (d && d.length) + ' parts)'); const n = D.countOf(d); ok(Object.keys(n).every((id) => n[id] <= (STARTER[id] || 0)), '  and the first parts are enough for it'); }
{ const [w, m] = make(flat, plan.cart, 0.05); go(w, [m], 2); ok(m.asleep, 'a parked cart comes to rest', f1(m.root.p[1]));
  m.ctl.on = true; m.riders.set(m.helm, 1); m.ctl.go = 1; go(w, [m], 5); const v = m.speed, z = m.root.p[2]; ok(v > 4 && v < 12 && z > 12 && Math.abs(m.root.p[0]) < 1, 'the cart drives ahead', f1(v) + ' m/s, ' + f1(z) + ' m');
  m.ctl.turn = 1; go(w, [m], 2); ok(m.yaw < -0.4 && upright(m) > 0.95, 'it steers right and stays upright', f1(m.yaw)); m.ctl.go = 0; m.ctl.turn = 0; m.ctl.on = false; m.riders.clear(); go(w, [m], 6); ok(m.speed < 0.1, 'and stops when left alone', f1(m.speed)); }
{ const [w, m] = make(slope(0.27), plan.cart, 0.05); go(w, [m], 3); const z0 = m.root.p[2]; ok(Math.abs(z0) < 0.8, 'the cart holds on a hill', f1(z0)); m.ctl.on = true; m.riders.set(m.helm, 1); m.ctl.go = 1; go(w, [m], 5); ok(m.root.p[2] > z0 + 4, 'and climbs it', f1(m.root.p[2])); }
{ const [w, m] = make(sea, plan.raft, 6.3); go(w, [m], 5); const y = m.root.p[1]; ok(y > 0 && y < 0.7 && upright(m) > 0.97, 'the raft floats with a dry deck', f1(y)); m.ctl.on = true; m.riders.set(m.helm, 1); m.ctl.go = 1; go(w, [m], 6); ok(m.speed > 2 && m.speed < 13 && m.root.p[1] > -0.05 && upright(m) > 0.9, 'and sails with a rider', f1(m.speed) + ' m/s, deck ' + f1(m.root.p[1])); m.ctl.turn = 1; const a = m.yaw; go(w, [m], 3); ok(m.yaw < a - 0.4, 'and turns', f1(m.yaw)); }
{ const [w, m] = make(flat, plan.flyer, 0.05); m.ctl.on = true; m.riders.set(m.helm, 1); m.ctl.up = 1; go(w, [m], 5); const y = m.root.p[1]; ok(y > 3, 'the flyer rises', f1(y) + ' m, oil ' + f1(m.oil)); m.ctl.go = 1; let top = 0; go(w, [m], 5, () => { top = Math.max(top, m.root.p[1]); }); ok(Math.hypot(m.root.p[0], m.root.p[2]) > 10 && upright(m) > 0.8, 'and flies ahead level', f1(Math.hypot(m.root.p[0], m.root.p[2])) + ' m, upright ' + f1(upright(m))); let t = 10; go(w, [m], 60, () => { if (!m.oil && t < 100) { t += 1000; m.ctl.up = m.ctl.go = 0; } else if (t < 100) t += 1 / 60; top = Math.max(top, m.root.p[1]); }); ok(t > 1000 && t < 1050 && m.root.p[1] < 2.5, 'until the oil runs out, then it comes down', f1(t % 1000) + ' s, highest ' + f1(top)); ok(top < LIMIT.high, 'never too high'); }

// ---- the other parts ----
{ const d = build('deck', [['pad', 0, [0.55, -0.3, 0.9], 1], ['pad', 0, [-0.55, -0.3, 0.9], 1], ['pad', 0, [0.55, -0.3, -0.9], 1], ['pad', 0, [-0.55, -0.3, -0.9], 1], ['helm', 0, [0, 0.3, 0]]]), [w, m] = make(flat, d, 0.05); go(w, [m], 3); const y = m.root.p[1]; let top = 0; m.ctl.on = true; m.ctl.hop = true; go(w, [m], 1.5, () => { top = Math.max(top, m.root.p[1]); }); ok(top > y + 0.35, 'four wobble pads hop', f1(top - y) + ' m'); }
{ const d = build('deck', [['turner', 0, [0, 0.3, 0]], ['beam', 1, [0, 0.3, 0]], ['winch', 2, [0, 0, 1.3], 4], ['helm', 0, [0, 0.3, -0.9]]]); ok(!!d, 'a crane can be built'); const w = new World(flat), [, m] = make(w, d, 0.05); m.stand({ p: [0, 2.5, 0], q: [0, 0, 0, 1] }); const base = new Body([{ box: [2, 1.2, 1.1], mass: 1, p: [0, 1.2, 0] }], { fixed: true }); base.place([0, 0, -0.4], [0, 0, 0, 1]); w.add(base);
  const [, load] = make(w, D.single(PART.cask.n), 0, 0, 1.45); go(w, [m, load], 2); m.ctl.on = true; m.ctl.up = -1; go(w, [m, load], 2.2); const b = m.ring(); ok(!!b, 'the bell takes hold of a cask below'); m.ctl.up = 1; const y0 = load.root.p[1]; go(w, [m, load], 1.2); ok(load.root.p[1] > y0 + 0.5, 'and the winch lifts it', f1(load.root.p[1] - y0)); m.ctl.up = 0; m.ctl.swing = 1; m.ctl.turn = 1; const x0 = load.root.p[0]; go(w, [m, load], 1.5); ok(Math.abs(load.root.p[0] - x0) > 0.8, 'and the tune table swings it round', f1(load.root.p[0] - x0)); m.ring(); m.ctl.on = false; go(w, [m, load], 3); ok(load.root.p[1] < 1 && !m.hooks[0].held, 'and it is let go'); }

// ---- designs as data ----
const bad = (d) => D.cleanDesign(d) === null;
ok(bad(null) && bad([]) && bad('x') && bad([[0]]) && bad([[99, -1, 0, 0, 0, 0, 0, 0, 1000]]) && bad([[0, -1, 5, 0, 0, 0, 0, 0, 1000]]), 'nonsense is no design');
{ const c = JSON.parse(JSON.stringify(plan.cart)); c[1][2] += 40; ok(bad(c), 'a part that touches nothing is refused'); const e = JSON.parse(JSON.stringify(plan.cart)); e[1][1] = 3; ok(bad(e), 'a parent must come first'); const g = JSON.parse(JSON.stringify(plan.cart)); g[1][5] = 'alert(1)'; ok(bad(g), 'only whole numbers'); const h = JSON.parse(JSON.stringify(plan.cart)); h.push(h[1].slice()); ok(bad(h), 'two parts in one place are refused'); h.pop(); h[1].push(1); ok(bad(h), 'nothing extra in a row'); }
{ let d = D.single(PART.beam.n); while (d.length < 40) { const last = d.length - 1; d.push(D.pegRow(d, PART.beam.n, last, 20, 21, 0)); } ok(bad(d) && bad(d.slice(0, 6)) && !bad(d.slice(0, 4)), 'too many parts or too long is refused'); }
{ const { rest } = D.takeOut(plan.cart, 0); ok(rest.length === 6 && rest.every((r) => D.cleanDesign(r.d)), 'without its deck a cart falls into six pieces'); const one = D.takeOut(plan.cart, 1).rest; ok(one.length === 1 && D.cleanDesign(one[0].d) && one[0].d.length === 6, 'without a wheel it stays one'); }
for (const p of PARTS) ok(p.holes.length > 0 && p.cost.length > 0 && p.holes.every((h) => Math.abs(Math.hypot(h[3], h[4], h[5]) - 1) < 1e-9), 'part ' + p.id + ' has holes and a price');

// ---- rough treatment ----
{ let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, w = new World({ ground: (x, z) => Math.sin(x * 0.2) * 2 + Math.cos(z * 0.17) * 2 - 0.5, normal: (x, z, o) => { const a = -Math.cos(x * 0.2) * 0.4, b = Math.sin(z * 0.17) * 0.34, l = Math.hypot(a, 1, b); o.x = a / l; o.y = 1 / l; o.z = b / l; }, water: () => 0 }), ms = [];
  for (let i = 0; i < 12; i++) ms.push(make(w, i % 4 === 3 ? D.single(Math.floor(rnd() * PARTS.length)) : [plan.cart, plan.raft, plan.flyer][i % 3], 1, rnd() * 20 - 10, rnd() * 20 - 10)[1]);
  let worst = 0, sane = true; const t0 = process.cpuUsage(); go(w, ms, 30, (t) => { if (Math.round(t * 60) % 20 === 0) for (const m of ms) { Object.assign(m.ctl, { on: rnd() < 0.7, go: rnd() * 2 - 1, turn: rnd() * 2 - 1, up: Math.round(rnd() * 2 - 1), hop: rnd() < 0.3 }); if (rnd() < 0.2) { m.wake(); m.bodies[0].v[1] += rnd() * 9; m.bodies[0].w[0] += rnd() * 9; } } for (const m of ms) for (const b of m.all) { if (!Number.isFinite(b.x[0] + b.x[1] + b.x[2] + b.q[3])) sane = false; } for (const m of ms) for (const { j } of m.joints) { const a = j.a.point(j.pa), b = j.b.point(j.pb); if (j.type === 'hinge') worst = Math.max(worst, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); } });
  const cpu = process.cpuUsage(t0), ms1 = (cpu.user + cpu.system) / 1000 / 1800; ok(sane, 'half a minute of rough treatment for twelve inventions: every number stays sane'); ok(worst < 0.3, 'no wheel comes off', f1(worst) + ' m at worst'); ok(ms1 < 6, 'and it is quick', ms1.toFixed(2) + ' ms a step for twelve'); }
console.log(fails ? fails + ' failed' : 'all good'); process.exit(fails ? 1 : 0);
