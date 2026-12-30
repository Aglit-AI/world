// World server — earthcheck.mjs: the wide world (WORLD.md) as the server sees it. The island is where it was, the ground is the same
// however one arrives, the fog holds, and both ways across the sea work: a skiff to Waxwick, a walk on ice to Drumleaf.
//   node server/earthcheck.mjs          (no port, no connections, a clock of its own)
import * as core from '#game/core.js';
import { CAMPS, WAYPOINTS } from '#game/worlds/dwamptopia/content/data.js';
import { PF, PLAYER_STATES, encodeState, decodeState } from '#game/net/protocol.js';
import { BOAT, ICE, SEATS, spot, floats, landing, mooring } from '#game/worlds/dwamptopia/geography/sailing/rules.js';
import { addSea, seaStep, seaTick } from '#game/worlds/dwamptopia/geography/sailing/referee.js';
import { chunkAt, farHeight, isOpen, landId, far } from '#game/worlds/dwamptopia/geography/lands/shape.js';
import { PLACES, PADS, OPEN } from '#game/worlds/dwamptopia/geography/lands/lands.js';

let passed = 0, failed = 0; const { heightAt, inWorld, slopeAt } = core;
const ok = (name, c, more = '') => { c ? passed++ : failed++; console.log((c ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); };
const part = (t) => console.log('\n' + t), GROUND = PLAYER_STATES.indexOf('ground');

part('The first island');
{
  const T = core.TERRAIN, keep = T.far; core.buildTerrain(); const at = []; for (let x = -599; x < 600; x += 37) for (let z = -599; z < 600; z += 37) at.push([x, z]);
  const a = at.map(([x, z]) => heightAt(x, z)); T.far = null; const b = at.map(([x, z]) => heightAt(x, z)); T.far = keep;
  ok('every height inside its square is what it was without the wide world', a.every((v, i) => v === b[i]), at.length + ' spots');
  ok('its lamps stand on dry ground inside it', WAYPOINTS.every((w) => core.inSquare(w.x, w.z) && heightAt(w.x, w.z) > 0));
}
part('The ground beyond');
{
  const c = chunkAt(6, -1).h.slice(); for (let i = -9; i < 9; i++) for (let j = -4; j < 5; j++) chunkAt(i, j); const d = chunkAt(6, -1).h; ok('a square forgotten and made again is the same', c.every((v, i) => v === d[i]));
  let worst = 0; for (let k = -900; k < 900; k += 7) for (const x of [1440, 1680, -1440, -1680]) worst = Math.max(worst, Math.abs(farHeight(x - 0.001, k) - farHeight(x + 0.001, k))); ok('squares meet without a step', worst < 0.05, worst.toFixed(4) + ' m');
  ok('places stand on dry land', PLACES.filter((p) => p.kind === 'town').every((p) => heightAt(p.x, p.z) > 1 && slopeAt(p.x, p.z) < 0.4 && landId(p.x, p.z) === p.land), PADS.length + ' pads');
  const away = CAMPS.filter((q) => !core.inSquare(q.x, q.z)); ok('so do the lairs over there', away.every((q) => inWorld(q.x, q.z, 20) && heightAt(q.x, q.z) > 0.3), away.length + ' lairs');
  const s = decodeState(new Uint8Array(encodeState({ seq: 1, x: -1812.34, y: 22.1, z: -196.78, yaw: 1, speed: 5, state: GROUND, hero: 0, hp: 1, flags: 0, enemies: [] }))); ok('a far position survives the wire', Math.abs(s.x + 1812.34) < 0.011 && Math.abs(s.z + 196.78) < 0.011);
}
part('The Hem Fog');
{
  const o = {}; let bad = 0, n = 0; for (let x = -5000; x < 6000; x += 171) for (let z = -3000; z < 2200; z += 133) { n++; far.keep(x, z, o); if (!inWorld(o.x, o.z) || (isOpen(x, z, 4) && (o.x !== x || o.z !== z))) bad++; }
  ok('whoever is beyond it is put back at its edge, nobody else is moved', bad === 0, n + ' spots'); ok('no skiff floats into it', !floats(OPEN[0].x0 + 5, 600, 0) && !floats(OPEN[1].x1 - 5, 800, 0));
}

// ---- crossing, with the sea's own referee ------------------------------------------------------------------------------------
let now = 1e6; const SAY = {}; addSea(SAY);
const players = [], room = { players, present: () => players, cast() {}, tell() {}, get now() { return now; } };
const join = (x, z) => { const p = { slot: players.length, x, y: Math.max(0, heightAt(x, z)), z, yaw: 0, state: GROUND, flags: PF.GROUNDED, here: true, dead: false, bad: 0, why: '' }; p.link = { trouble: (n) => { p.bad += n; }, send: (m) => { if (m.why) p.why = m.why; } }; players.push(p); return p; };
const say = (p, a, more) => { p.why = ''; SAY.sea(p.link, p, room, { t: 'sea', a, ...more }, now); return !p.why; };
const step = (p, x, z, y, yaw = p.yaw) => { const s = { x, y, z, yaw, state: GROUND, flags: PF.GROUNDED }; p.yaw = yaw; const good = seaStep(room, p, s, now); if (good) Object.assign(p, { x: s.x, y: s.y, z: s.z }); return good; };
const beach = (x0, dx, z) => { for (let x = x0; Math.abs(x) < 640; x += dx) if (heightAt(x, z) < 0.3) return x - dx * 2; return x0; };
part('By skiff to Waxwick');
{
  const z0 = 60, p = join(beach(300, 1, z0), z0); say(p, 'call', { yaw: Math.PI / 2 }); const b = room.sea && [...room.sea.boats.values()][0]; ok('one comes to the east shore of the island', !!b, 'x ' + p.x);
  if (b) {
    say(p, 'on', { i: b.i }); now += 1200; const goal = [1534, -86]; let x = b.x, z = b.z, yaw = b.yaw, back = 0, t = 0; const dt = 0.066;
    for (; t < 400 && Math.hypot(goal[0] - x, goal[1] - z) > 5; t += dt) { now += 66; const want = Math.atan2(goal[0] - x, goal[1] - z), d = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)); let y1 = yaw + Math.max(-1.5 * dt, Math.min(1.5 * dt, d)), hit = true;
      for (const turn of [0, 0.4, -0.4, 0.9, -0.9, 1.4, -1.4]) { const x1 = x + Math.sin(y1 + turn) * BOAT.speed * dt, z1 = z + Math.cos(y1 + turn) * BOAT.speed * dt; if (floats(x1, z1, y1 + turn)) { x = x1; z = z1; yaw = y1 + turn; hit = false; break; } } if (hit) yaw = y1 + 0.1;
      const h = spot(x, z, yaw, SEATS[0]); if (!step(p, h.x, h.z, BOAT.deck, yaw)) back++; seaTick(room, now); }
    ok('it reaches the mole', Math.hypot(goal[0] - x, goal[1] - z) < 6, Math.round(t) + ' s at a calm sail'); ok('without being held back', back === 0, back + ' times'); const l = landing(x, z); ok('and one steps off onto Honeystone', !!l && landId(l.x, l.z) === 'honeystone' && l.y > 0);
  }
  ok('a skiff can be called home from there', !!mooring(1530, -90, 0)); ok('and from Drumleaf', !!mooring(-1487, -149, 1));
}
part('On foot over the ice to Drumleaf');
{
  const z0 = -140, p = join(beach(-300, -1, z0), z0), goal = [-1488, -150]; let t = 0, made = 0, back = 0, stuck = 0; const x0 = p.x; now += 9000;
  for (; t < 900 && Math.hypot(goal[0] - p.x, goal[1] - p.z) > 6 && stuck < 300; t += 0.066) {
    now += 66; const yaw = Math.atan2(goal[0] - p.x, goal[1] - p.z), x = p.x + Math.sin(yaw) * 0.35, z = p.z + Math.cos(yaw) * 0.35, h = heightAt(x, z), dry = h > -1.2, S = room.sea, on = [...S.ice.values()].some((i) => { const dx = x - i.x, dz = z - i.z, s = Math.sin(i.yaw), c = Math.cos(i.yaw), a = Math.min(i.len, Math.max(0, dx * s + dz * c)); return Math.hypot(dx - s * a, dz - c * a) < ICE.r; });
    if (dry || on) { if (step(p, x, z, dry ? h : ICE.top, yaw)) stuck = 0; else back++; } else { stuck++; p.yaw = yaw; if (stuck % 4 === 1 && say(p, 'ice', { yaw })) made++; }
    seaTick(room, now);
  }
  ok('one hero alone gets across', Math.hypot(goal[0] - p.x, goal[1] - p.z) < 7, Math.round(Math.hypot(p.x - x0, p.z - z0)) + ' m on ' + made + ' strips in ' + Math.round(t) + ' s' + (p.why ? ', last no: ' + p.why : ''));
  ok('never sent back, never suspected', back === 0 && p.bad === 0, back + ', ' + p.bad); ok('and stands on Rainmantle', landId(p.x, p.z) === 'rainmantle' || heightAt(p.x, p.z) > -1, landId(p.x, p.z) + ' ' + heightAt(p.x, p.z).toFixed(1));
}
console.log('\n' + passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
