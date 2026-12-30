// node src/mechanics/gestures/check.mjs - the server's side of gestures, without a server: who hears what, and what is refused.
import assert from 'node:assert/strict';
import { addGest, gestCard } from './relay.js';
import { MOVES, USE_IDS, GESTURE_IDS } from './moves.js';
import { FACES, FACE_COUNT, FAR, ROW, faceOf } from './faces.js';
import { HOLDS } from '../../characters/hold/holds.js';
import { readFileSync } from 'node:fs';

const SAY = {}; addGest(SAY);
let heard = [], trouble = 0, now = 1000;
const player = (slot, x) => ({ slot, x, y: 0, z: 0, here: true, dead: false, link: { send: (m) => { heard.push([slot, m]); return true; }, trouble: () => { trouble++; } } });
const a = player(0, 0), b = player(1, 1.5), far = player(2, 40), room = { players: [a, b, far], cast(m, but) { for (const p of this.players) if (p !== but) heard.push([p.slot, m]); } };
const say = (p, m) => { heard = []; trouble = 0; now += 1000; SAY.gest(p.link, p, room, m, now); return heard; };

assert.deepEqual(say(a, { a: 'do', id: 'lantern' }).map((x) => x[0]), [1, 2]); assert.deepEqual(gestCard(a), { gs: 'lantern' });
say(a, { a: 'do', id: 0 }); assert.deepEqual(gestCard(a), {});
say(a, { a: 'do', id: 'wave' }); assert.deepEqual(gestCard(a), {}, 'a short one is not told to newcomers');
for (const id of ['constructor', '__proto__', 'nothing', '<b>', 7, null, undefined, {}, 'hug']) { assert.equal(say(a, { a: 'do', id }).length, 0); assert.equal(trouble, 1, String(id)); }
assert.deepEqual(say(b, { a: 'yes', to: 0 }), [], 'nobody asked');
assert.deepEqual(say(a, { a: 'ask', to: 1, id: 'hug' }), [[1, { t: 'gestask', p: 0, id: 'hug' }]]);
assert.deepEqual(say(far, { a: 'yes', to: 0 }), [], 'only the one asked may answer');
const both = say(b, { a: 'yes', to: 0 }); assert.equal(both.length, 3); assert.deepEqual(both[0][1], { t: 'gest', p: 0, id: 'hug', q: 1, m: [0.75, 0, 1.57] });
assert.deepEqual(say(b, { a: 'yes', to: 0 }), [], 'one yes, once');
say(a, { a: 'ask', to: 1, id: 'toast' }); assert.equal(say(b, { a: 'no', to: 0 })[0][1].t, 'gestno');
assert.equal(say(a, { a: 'ask', to: 2, id: 'toast' })[0][1].t, 'gestno', 'too far away');
say(a, { a: 'ask', to: 1, id: 'hug' }); now += 13000; assert.deepEqual(say(b, { a: 'yes', to: 0 }), [], 'too late');
say(a, { a: 'ask', to: 1, id: 'hug' }); b.dead = true; assert.equal(say(b, { a: 'yes', to: 0 })[0][1].t, 'gestno'); b.dead = false;
for (const to of [-1, 0, 9, 1.5, '1', null]) { say(a, { a: 'ask', to, id: 'hug' }); assert.equal(trouble, 1); }
for (const x of ['sing', undefined, {}]) { say(a, { a: x, to: 1 }); assert.equal(trouble, 1); }
now += 9000; trouble = 0; for (let i = 0; i < 20; i++) SAY.gest(a.link, a, room, { a: 'do', id: 'wave' }, now); assert.equal(trouble, 14, 'too fast');

// a face: a number, to everybody near, not too often, and never anything else
const emo = (p, m, wait = 9000) => { heard = []; trouble = 0; now += wait; SAY.emo(p.link, p, room, m, now); return heard; };
assert.equal(ROW, 8); for (const id of [...USE_IDS, ...GESTURE_IDS]) assert.ok(FACES[faceOf(id)], id + ' has no picture'); assert.ok(FACES.every(([n, s]) => n && s.startsWith('<svg') && !/script|href|on[a-z]+=/.test(s)));
assert.deepEqual(emo(a, { n: 7, id: 'x', html: '<b>' }), [[1, { t: 'emo', p: 0, n: 7 }], [2, { t: 'emo', p: 0, n: 7 }]]);
for (const n of [-1, FACE_COUNT, 1.5, '1', null, undefined, NaN, {}, [1]]) { assert.equal(emo(a, { n }).length, 0); assert.equal(trouble, 1, String(n)); }
far.x = FAR + 5; assert.deepEqual(emo(a, { n: 0 }).map((x) => x[0]), [1], 'not told far away'); far.x = 40;
now += 9000; trouble = 0; heard = []; for (let i = 0; i < 20; i++) SAY.emo(a.link, a, room, { n: 1 }, now); assert.equal(heard.length, 8, 'four at once, no more'); assert.equal(trouble, 16);

// every movement is on the wheel or has another use, and every thing it needs exists
const wheel = readFileSync(new URL('./wheel.js', import.meta.url), 'utf8'), props = readFileSync(new URL('./props.js', import.meta.url), 'utf8');
for (const id of GESTURE_IDS) assert.ok(wheel.includes(`'${id}'`), id + ' is not on the wheel');
for (const id of Object.keys(MOVES)) for (const p of MOVES[id].props) assert.ok(new RegExp('\\n  ' + p + '\\(\\)').test(props), p + ' is not made');
// every hand on every thing has a shared hold that exists, or its fingers would stay open
const table = new Function('return ' + /export const HOLD = (\{[\s\S]*?\n\});/.exec(props)[1])(), makers = [...props.matchAll(/\n  ([a-z]+)\(\) \{([\s\S]*?)\n  \},/g)];
assert.ok(makers.length >= 20 && /= HOLD\[name\]\[n\]/.test(props));
for (const [, name, body] of makers) {
  const end = body.slice(body.lastIndexOf('return { o')), used = ['R', 'L'].filter((n) => new RegExp('[ ,]' + n + ': (\\{|shaft)').test(end));
  assert.deepEqual(Object.keys(table[name] || {}).sort(), used.sort(), name + ' has other hands than its holds');
  for (const n of used) assert.ok(HOLDS[table[name][n][0]] && table[name][n][1] >= 0, name + ' ' + n);
}
assert.ok(makers.some(([, n, b]) => n === 'rod' && /at: \{[^}]*tip:/.test(b)) && ['cast', 'fish', 'reel'].every((id) => MOVES[id].props[0] === 'rod'), 'the fishing line starts at the rod\'s tip');
assert.ok(USE_IDS.length >= 20 && GESTURE_IDS.length >= 12);
console.log(`gestures: ${USE_IDS.length} uses, ${GESTURE_IDS.length} gestures, relay holds`);
