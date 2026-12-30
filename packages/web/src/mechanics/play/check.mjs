// World — play/check.mjs. Walks pretend friends through every Merry Mead game against the referee, with no server.
// Run: node src/mechanics/play/check.mjs
import { heightAt } from '../../core.js';
import { GAMES, barFrame, stoneAt } from './games.js';
import { playTick, playSay, playUnseat, playWelcome } from './referee.js';

let fails = 0;
const ok = (c, what) => { if (!c) { fails++; console.log('FAIL', what); } else console.log('ok  ', what); };

function makeRoom() {
  const players = [], heard = new Map();
  const room = {
    present: function* () { yield* players; },
    tell(p, m) { if (!heard.has(p.slot)) heard.set(p.slot, []); heard.get(p.slot).push(m); },
  };
  const add = (slot, x, z) => { const p = { slot, x, z, y: heightAt(x, z), here: true }; players.push(p); return p; };
  const link = (p) => ({ trouble: (n, why) => { (link.bad ||= []).push(why); } });
  return { room, players, heard, add, link };
}
const put = (p, x, z, lift = 0) => { p.x = x; p.z = z; p.y = heightAt(x, z) + lift; };
let now = 1000;
const run = (R, ms, each) => { for (let t = 0; t < ms; t += 50) { now += 50; each && each(); playTick(R.room, now); } };
const ends = (R, slot, g) => (R.heard.get(slot) || []).filter((m) => m.g === g && m.s === 'end');

// ---- race: two runners, one late, one sets a time ----
{
  const R = makeRoom(), d = GAMES.race;
  const a = R.add(1, d.spot.x, d.spot.z), b = R.add(2, d.spot.x + 1, d.spot.z);
  run(R, d.wait * 1000 + 200);
  ok(R.room.play.g.race.ph === 'on', 'race starts with two in the ring');
  const c = R.add(3, d.spot.x, d.spot.z); run(R, 200);
  ok(R.room.play.g.race.who.has(3), 'a late friend joins the race');
  for (const [x, z] of d.path) { put(a, x, z); run(R, 400); }
  ok(R.room.play.g.race.who.get(1).ms > 0, 'runner a finishes with a time');
  put(b, 0, 0); put(c, 0, 0); run(R, 200);               // b and c wander far away and leave
  ok(ends(R, 1, 'race').length === 1 && ends(R, 1, 'race')[0].keep === d.keep, 'race ends with a keepsake for a');
}

// ---- hop bars: a hopper who clears every bar, one who walks into one ----
{
  const R = makeRoom(), d = GAMES.jump;
  const a = R.add(1, d.spot.x, d.spot.z); run(R, d.wait * 1000 + 200);
  ok(R.room.play.g.jump.ph === 'on', 'hop bars start for one player after the wait');
  for (let i = 0; i < d.path.length; i++) {
    const f = barFrame(i);
    put(a, f.x - f.ux * 1.2, f.z - f.uz * 1.2); run(R, 100);
    put(a, f.x + f.ux * 0.3, f.z + f.uz * 0.3, i === 2 && !a.missed ? 0 : 1.2);
    run(R, 100);
    if (i === 2 && !a.missed) { a.missed = true; ok(R.room.play.g.jump.who.get(1).bar === 0, 'walking into a bar sends you back to the flag'); i = -1; }
  }
  ok(ends(R, 1, 'jump').length === 1 && ends(R, 1, 'jump')[0].me.miss === 1, 'hop bars end with one miss counted');
}

// ---- slime ball: push the ball into the east goal three times ----
{
  const R = makeRoom(), d = GAMES.ball, f = d.field;
  const a = R.add(1, d.spot.x, d.spot.z), b = R.add(2, d.spot.x, d.spot.z + 1);
  run(R, d.wait * 1000 + 200);
  const G = R.room.play.g.ball;
  ok(G.ph === 'on', 'slime ball starts with two');
  put(b, f.x, f.z + 9);
  for (let goal = 0; goal < 3; goal++) {
    for (let k = 0; k < 80 && G.ph === 'on' && G.sc[0] === goal; k++) { put(a, G.ball.x - 1.5, G.ball.z); run(R, 100); }
  }
  const e = ends(R, 1, 'ball')[0];
  ok(e && e.sc[0] === 3 && e.win === 0, 'three goals in the east win it for team 0');
  ok((R.heard.get(2) || []).some((m) => m.s === 'ball'), 'the ball is cast to the other player');
}

// ---- hide as things: one hider tagged, rubbish rejected ----
{
  const R = makeRoom(), d = GAMES.hide;
  const a = R.add(1, d.spot.x, d.spot.z), b = R.add(2, d.spot.x + 1, d.spot.z), c = R.add(3, d.spot.x, d.spot.z + 1);
  run(R, d.wait * 1000 + 200);
  const G = R.room.play.g.hide, sk = R.players.find((p) => p.slot === G.sk), hiders = R.players.filter((p) => p !== sk);
  ok(G.ph === 'on' && sk, 'hide starts and someone seeks');
  const L = R.link(hiders[0]);
  playSay(L, hiders[0], R.room, { t: 'play', k: 'prop', i: 4 }, now);
  ok(G.who.get(hiders[0].slot).prop === 4, 'a hider turns into a haystack');
  playSay(L, hiders[0], R.room, { t: 'play', k: 'prop', i: 'x; alert(1)' }, now);
  playSay(L, hiders[0], R.room, { t: 'play', k: 'boom' }, now);
  ok(R.link.bad && R.link.bad.length === 2 && G.who.get(hiders[0].slot).prop === 4, 'bad messages are refused and change nothing');
  put(hiders[0], d.area.x + 5, d.area.z); put(hiders[1], d.area.x - 10, d.area.z + 8);
  const SL = R.link(sk);
  playSay(SL, sk, R.room, { t: 'play', k: 'tag', p: hiders[0].slot }, now + 10);
  ok(!G.who.get(hiders[0].slot).found, 'no tagging while the seeker counts');
  run(R, d.count * 1000);
  put(sk, hiders[0].x + 1, hiders[0].z); run(R, 100);
  playSay(SL, sk, R.room, { t: 'play', k: 'tag', p: hiders[0].slot }, now);
  ok(G.who.get(hiders[0].slot).found, 'the seeker tags a nearby hider');
  const late = R.add(4, 0, 0); playWelcome(R.room, late);
  ok((R.heard.get(4) || []).some((m) => m.g === 'hide'), 'an arriving friend sees the hide game going');
  run(R, d.seek * 1000);
  const e = ends(R, hiders[1].slot, 'hide')[0];
  ok(e && e.win === 'hiders' && e.hid === 1, 'a hider still hidden at the end wins for the hiders');
  playUnseat(R.room, late);
}

// ---- tap circle: taps on the beat count, off-beat and too many are dropped ----
{
  const R = makeRoom(), d = GAMES.music;
  const s0 = stoneAt(0), s2 = stoneAt(2);
  const a = R.add(1, d.spot.x, d.spot.z), b = R.add(2, d.spot.x, d.spot.z);
  put(a, s0.x, s0.z); put(b, s2.x, s2.z);
  run(R, d.wait * 1000 + 100);
  const G = R.room.play.g.music, step = 60000 / d.bpm / 4;
  ok(G.ph === 'on' && G.who.get(1).part === 0 && G.who.get(2).part === 2, 'each friend gets the part of the stone they stand on');
  const L = R.link(a);
  while (now < G.end - 500) {
    const beat = Math.round((now - G.t0) / step);
    if (beat >= 0 && d.parts[0].notes[beat % 16] === '1' && Math.abs(now - (G.t0 + beat * step)) < 60) playSay(L, a, R.room, { t: 'play', k: 'tap', b: beat }, now);
    run(R, 25);
  }
  const hits = G.who.get(1).hits;
  ok(hits === d.bars * 4, `every thump on the beat counts (${hits})`);
  playSay(L, a, R.room, { t: 'play', k: 'tap', b: 1 }, now);
  ok(G.who.get(1).hits === hits, 'a tap off the beat does not count');
  ok((R.heard.get(2) || []).some((m) => m.s === 'tap' && m.p === 1), 'the other friend hears each tap');
  run(R, 1500);
  const e = ends(R, 1, 'music')[0];
  ok(e && e.me.hits === hits && e.keep === d.keep, 'the circle ends with a tiny drum');
}

// ---- rate limit ----
{
  const R = makeRoom(), a = R.add(1, 0, 0), L = R.link(a);
  for (let i = 0; i < 40; i++) playSay(L, a, R.room, { t: 'play', k: 'out' }, now);
  ok(R.link.bad && R.link.bad.filter((w) => w === 'play rate').length >= 25, 'a flood of messages is cut off');
}

console.log(fails ? `${fails} failed` : 'all good');
process.exit(fails ? 1 : 0);
