// Sebowl, the Perfect Roll: a heavy glazed ball who believes that every line should be straight and every line should be his.
// He marks his lane, spins up and comes. Straight lanes - lanes that bounce off the kerb, and curves - three bounces and no rest.
// A parry in time sends him back the way he came. Stand before a stone post and he runs into it: both leave him dizzy and open.
import { spawn, shake } from '../../fx.js';
import { heightAt } from '../../core.js';
import { resolveCircle, addObstacle } from '../../world.js';
import { arenaBoss, ground, ease } from '../arena.js';
import { THREE, part, oval, paint, solid, turned, grade } from '../clay.js';
import { build, pose, R0 } from './body.js';

const { sin, cos, min, max, hypot, atan2, PI } = Math;
export const MATS = [
  { id: 'sebowl_gloss', name: 'Gloss Shard', rarity: 4, icon: 'shell', desc: 'A flake of Sebowl\'s glaze. Nothing sticks to it, not even a reproachful look. It suits any weapon.' },
  { id: 'sebowl_core', name: 'Rolling Core', rarity: 5, icon: 'core', desc: 'The weight in the middle of Sebowl. Put it down anywhere and it finds the longest way across the room.' },
];
const SPEED = [0, 20, 24, 28], WIND = 1.25, WIDE = R0 * 2 + 0.4, POSTS = 6, POST_R = 0.95, out = { x: 0, z: 0, hit: false };
const posts = [];                                       // { x, z, hurt } around the ring
const lenOf = (p) => { let l = 0; for (let i = 2; i + 1 < p.length; i += 2) l += hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return l; };
/** The place `s` metres along a path of points [x0, z0, x1, z1, ...]. */
function along(p, s, o) {
  for (let i = 2; i + 1 < p.length; i += 2) { const l = hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (s <= l || i + 3 > p.length) { const k = l ? min(1, s / l) : 1; o.x = p[i - 2] + (p[i] - p[i - 2]) * k; o.z = p[i - 1] + (p[i + 1] - p[i - 1]) * k; o.yaw = atan2(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return o; } s -= l; }
  return o;
}
/** Where a roll leads: straight, or bent by `curl` radians a metre. The kerb turns him `turns` times, a post or a tree ends it.
 *  The lead works it out once; everybody gets the points. The last number says whether he meets something solid. */
function trace(B, yaw, curl, turns, reach) {
  const H = B.home, m = H.r - R0, p = [B.x, B.z], step = 0.4; let x = B.x, z = B.z, a = yaw, since = 0, crash = 0;
  for (let s = 0; s < reach && p.length < 26; s += step) {
    a += curl * step; const nx = x + sin(a) * step, nz = z + cos(a) * step, r = hypot(nx - H.x, nz - H.z);
    if (posts.some((q) => hypot(q.x - nx, q.z - nz) < R0 + POST_R - 0.15 && (q.x - x) * sin(a) + (q.z - z) * cos(a) > 0)) {      // one he leans on does not hold him when he rolls away from it
      crash = 1; break; }
    if (r > m && (nx - H.x) * sin(a) + (nz - H.z) * cos(a) > 0) {
      if (turns-- <= 0) break;
      const ux = (nx - H.x) / r, uz = (nz - H.z) / r, vx = sin(a), vz = cos(a), k = 2 * (vx * ux + vz * uz); a = atan2(vx - k * ux, vz - k * uz); p.push(x, z); since = 0; continue;
    }
    resolveCircle(nx, nz, R0 * 0.7, out); if (out.hit && hypot(nx - B.x, nz - B.z) > 3) { crash = 1; break; }
    if (heightAt(nx, nz) < 0.3) break;
    x = nx; z = nz; since += step; if (curl && since >= 3) { p.push(x, z); since = 0; }
  }
  p.push(x, z); p.push(crash); return p;
}
/** Where his loose marbles are now. By the clock on the wall, so that everybody sees them in about the same place. */
function loose(H, i, o) { const far = i > 1, r = far ? 19.5 : 9, w = (far ? -7.5 : 6) / r, a = (Date.now() / 1000 % 10000) * w + i * PI; o.x = H.x + sin(a) * r; o.z = H.z + cos(a) * r; o.yaw = a + (far ? -PI / 2 : PI / 2); return o; }
const pathOf = (B) => B.p.slice(0, B.p.length - (B.move && B.move.final ? 2 : 1));      // what follows: does he crash; and for his last resort his health
const lane = (p, dur) => { for (let i = 2; i + 1 < p.length; i += 2) { const l = hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (l > 0.3) spawn('telegraph', { x: p[i - 2], z: p[i - 1], shape: 'line', yaw: atan2(p[i] - p[i - 2], p[i + 1] - p[i - 1]), length: l, width: WIDE, dur }); } };
const at = { x: 0, z: 0, yaw: 0 }, soon = { x: 0, z: 0, yaw: 0 };

function rollMove(kind, over) {
  return { kind, hits: [WIND], end: 99, recover: 0.75, dmg: 1.15, knock: 13, shape: () => [],
    ends(B) { return this.hits[0] + lenOf(B.path) / B.fast + 0.05; },
    warn(B) { B.path = pathOf(B); B.fast = SPEED[B.stage]; B.done = false; B.turn = 0; along(B.path, 0.1, at); B.yaw = at.yaw; lane(B.path, this.hits[0] + 0.25); },
    /** When he will be upon this hero, if they stay where they are. */
    lands(B, q) { if (B.done) return -1; const w = this.hits[0], total = lenOf(B.path), from = max(0, B.t - w) * B.fast; for (let s = from; s <= total; s += 0.6) { along(B.path, s, soon); if (hypot(soon.x - q.x, soon.z - q.z) < R0 + 0.5) return w + s / B.fast; } return -1; },
    at(B, dt, a) {
      const s = (B.t - this.hits[0]) * B.fast; if (s < 0) return; along(B.path, s, at);
      if (Math.abs(sin((at.yaw - B.yaw) / 2)) > 0.25) { a.say('kerb'); shake(0.15, 0.15); spawn('dust', { x: B.x, y: ground(B.x, B.z), z: B.z, scale: 1.6, count: 6 }); }
      B.x = at.x; B.z = at.z; B.yaw = at.yaw; if (B.t > B.turn) { B.turn = B.t + 0.16; a.say('rumble'); }
      if (!B.done && hypot(B.x - a.own().x, B.z - a.own().z) < R0 + 0.6) { B.done = true; a.blow([{ type: 'circle', x: B.x, z: B.z, radius: R0 + 0.4 }]); }
    },
    strike(B, i, a) { a.say('go'); },
    /** Turned in time he goes back the way he came, and on until something stops him. */
    parried(B, perfect, a) {
      if (B.t < this.hits[0]) return false;
      const yaw = atan2(B.path[0] - B.x, B.path[1] - B.z), p = trace(B, hypot(B.path[0] - B.x, B.path[1] - B.z) < 1 ? B.yaw + PI : yaw, 0, 0, 44); if (perfect) p[p.length - 1] = 1;
      a.unsettle(perfect ? 0.25 : 0.12); if (B.phase === 'move') a.start('back', p); return true;
    },
    done(B, a) { if (!B.p[B.path.length]) return false; crash(B, a); if (a.lead) { B.seq++; a.open(a.spec.openFor); } return true; }, ...over };
}
function crash(B, a) {
  if (B.crashed === B.seq) return; B.crashed = B.seq; a.say('crash'); shake(0.6, 0.5); spawn('ring', { x: B.x, z: B.z, radius: 7, speed: 18, dur: 0.4, width: 1.4 }); spawn('dust', { x: B.x, y: ground(B.x, B.z), z: B.z, scale: 2.2, count: 12 });
  for (const q of posts) if (hypot(q.x - B.x, q.z - B.z) < R0 + POST_R + 1) q.hurt = 1;
}
const moves = {
  roll: rollMove('slam'), curve: rollMove('slam'), rush: rollMove('slam', { hits: [0.8] }),      // the next one of a string: hardly any run-up
  back: rollMove('summon', { sure: true, hits: [0.05], recover: 1.3, warn(B, a) { B.path = pathOf(B); B.fast = 27; B.done = true; B.turn = 0; along(B.path, 0.1, at); B.yaw = at.yaw; a.say('sent'); }, lands: () => -1, strike() {}, parried: () => true }),
  // the last resort: a long run-up on the spot, and then every line of the court is his
  final: rollMove('slam', { sure: true, final: { focus: 0.04, by: 'Stop him, or keep off the lines', open: 7 }, hits: [4.8], recover: 1, dmg: 2, knock: 16, parried: () => true }),
  pounce: { kind: 'nova', hits: [1.35], end: 1.75, recover: 0.8, dmg: 1.05, knock: 9, shape: (B) => ({ type: 'circle', x: B.p[0], z: B.p[1], radius: 8.5 }),
    warn(B) { B.yaw = atan2(B.p[0] - B.x, B.p[1] - B.z); spawn('telegraph', { x: B.p[0], z: B.p[1], shape: 'circle', radius: 8.5, dur: 1.35 }); },
    at(B) { const k = ease((B.t - 0.55) / 0.8); B.x = B.hx + (B.p[0] - B.hx) * k; B.z = B.hz + (B.p[1] - B.hz) * k; },
    strike(B, i, a) { a.say('land'); shake(0.45, 0.4); spawn('ring', { x: B.x, z: B.z, radius: 8.5, speed: 20, dur: 0.5, width: 1.6 }); spawn('dust', { x: B.x, y: ground(B.x, B.z), z: B.z, scale: 2.2, count: 10 }); } },
  twirl: { kind: 'spin', hits: [0.95], end: 1.45, recover: 0.7, dmg: 0.85, knock: 11, shape: (B) => ({ type: 'circle', x: B.x, z: B.z, radius: 6.2 }),
    warn(B) { spawn('telegraph', { x: B.x, z: B.z, shape: 'circle', radius: 6.2, dur: 0.95 }); }, strike(B, i, a) { a.say('twirl'); spawn('ring', { x: B.x, z: B.z, radius: 6.2, speed: 16, dur: 0.4, width: 1.8 }); } },
  marbles: { kind: 'lob', hits: [1.1], end: 2.0, recover: 0.6, dmg: 0.75, shape: () => [],
    lands(B, q) { if (B.done) return -1; const s = hypot(q.x - B.x, q.z - B.z), a = atan2(q.x - B.x, q.z - B.z); return s < 27 && B.p.some((y) => Math.abs(sin(a - y)) * s < 1.5 && cos(a - y) > 0) ? 1.1 + max(0, s - R0) / 26 : -1; },
    warn(B) { B.done = false; B.yaw = B.p[0]; for (const yaw of B.p) spawn('telegraph', { x: B.x, z: B.z, shape: 'line', yaw, length: 27, width: 1.9, dur: 1.2 }); },
    at(B, dt, a) { const s = (B.t - 1.1) * 26 + R0; if (B.done || s < R0) return; for (const y of B.p) { const x = B.x + sin(y) * s, z = B.z + cos(y) * s; if (hypot(x - a.own().x, z - a.own().z) < 1.25) { B.done = true; a.blow([{ type: 'circle', x, z, radius: 1.1 }]); return; } } },
    strike(B, i, a) { a.say('marbles'); } },
};

const clack = (n, a, at0, v, f = 1) => { n('triangle', [1250 * f, 700 * f], at0, 0.06, v, { rise: 0.002 }); n('sine', [310 * f, 150 * f], at0, 0.14, v, { rise: 0.002 }); a(3000, 1200, at0, 0.05, v * 0.6); };
const sounds = {
  wake: (n, a) => { n('sine', [120, 60], 1.18, 0.35, 0.9, { rise: 0.004 }); n('sawtooth', [131, 196, 165], 1.25, 0.75, 0.3, { cut: 700, wob: 0.02 }); [0, 4, 7].forEach((s, i) => n('sine', [784 * 2 ** (s / 12), 800 * 2 ** (s / 12)], 0.1 + i * 0.12, 0.18, 0.22)); clack(n, a, 0.45, 0.4); },
  warn: (n, a, name, d) => {
    if (name === 'back') return;
    clack(n, a, 0, 0.4); if (name === 'marbles') { [523, 659, 784].forEach((f, i) => n('sine', [f, f * 1.02], 0.15 + i * 0.22, 0.18, 0.28)); return; }
    [1, 1.25, 1.5].forEach((k) => n('sine', [420 * k, (name === 'pounce' ? 700 : 1250) * k], 0.08, d - 0.08, 0.13, { wob: 0.01, rate: 9 })); a(200, 1100, 0, d, 0.24, { rise: d * 0.85, q: 2 });       // the three holes whistle
  },
  go: (n, a) => { a(1500, 240, 0, 0.45, 0.5); n('sawtooth', [165, 247], 0, 0.3, 0.28, { cut: 900 }); }, rumble: (n, a) => { n('sine', [68, 60], 0, 0.22, 0.6, { rise: 0.03 }); a(260, 200, 0, 0.21, 0.4, { q: 2, rise: 0.04 }); },
  kerb: (n, a) => { clack(n, a, 0, 0.8, 0.8); n('sine', [150, 70], 0, 0.25, 0.7, { rise: 0.003 }); },
  crash: (n, a) => { clack(n, a, 0, 0.9, 0.7); clack(n, a, 0.03, 0.7, 1.1); n('sine', [130, 32], 0, 0.7, 1, { rise: 0.003 }); a(1800, 120, 0, 0.7, 0.7, { type: 'lowpass' }); for (let i = 0; i < 6; i++) clack(n, a, 0.18 + i * 0.09 + i * i * 0.008, 0.26 - i * 0.03, 1.2 + (i % 3) * 0.3); },
  sent: (n, a) => { clack(n, a, 0, 0.9, 1.2); n('sine', [500, 1400, 900], 0.03, 0.55, 0.26, { wob: 0.05, rate: 11 }); a(500, 2200, 0, 0.4, 0.34); }, parried: (n, a) => clack(n, a, 0, 0.7, 1.4),
  land: (n, a) => { n('sine', [105, 30], 0, 0.6, 1, { rise: 0.003 }); a(900, 110, 0, 0.5, 0.6, { type: 'lowpass' }); clack(n, a, 0, 0.4, 0.6); }, twirl: (n, a) => { a(500, 2400, 0, 0.25, 0.4); a(2400, 500, 0.24, 0.3, 0.36); n('sine', [300, 900, 350], 0, 0.5, 0.2); }, marbles: (n, a) => { for (let i = 0; i < 3; i++) clack(n, a, i * 0.05, 0.4, 1.3 + i * 0.25); a(700, 1500, 0.05, 0.7, 0.24, { q: 3 }); },
  grow: (n, a) => { n('sawtooth', [98, 147, 196], 0, 1.5, 0.34, { cut: 800, wob: 0.03, rate: 13 }); [1, 1.25, 1.5].forEach((k) => n('sine', [600 * k, 1500 * k], 0.2, 1.3, 0.13)); a(300, 2600, 0, 1.5, 0.3, { rise: 1.2 }); },
  open: (n) => { for (let i = 0; i < 6; i++) n('sine', [880 - i * 60, 1180 - i * 70, 820 - i * 60], 0.35 + i * 0.22, 0.2, 0.17, { wob: 0.03 }); }, up: (n, a) => { clack(n, a, 0, 0.4); n('sawtooth', [147, 196], 0.05, 0.3, 0.2, { cut: 700 }); },
  fall: (n, a) => { n('sawtooth', [220, 165, 82], 0, 1.4, 0.3, { cut: 700, wob: 0.04 }); for (let i = 0; i < 7; i++) clack(n, a, 1 + i * 0.16 + i * i * 0.03, 0.36 - i * 0.035, 0.9); [523, 659, 784, 1047, 1319].forEach((f, i) => n('sine', [f, f * 1.01], 4.6 + i * 0.14, 0.3, 0.24)); },
};

/** His court: a kerb all round, six stout posts within, and a painted line he is proud of. */
function arena(scene, H) {
  const y0 = ground(H.x, H.z), g = new THREE.Group(), stone = [], n = 40, box = new THREE.BoxGeometry(1, 1, 1); g.position.set(H.x, y0, H.z);
  for (let i = 0; i < n; i++) { const a = i / n * PI * 2, x = sin(a) * (H.r + 0.5), z = cos(a) * (H.r + 0.5), y = ground(H.x + x, H.z + z) - y0; stone.push(part(box, i % 5 ? '#d8b48c' : '#f5b93d', { x, y: y + 0.12, z, ry: a, sx: 2 * PI * (H.r + 0.5) / n * 0.95, sy: 0.75, sz: 0.85 })); }
  solid(g, paint(), stone, 0.04);
  const tops = []; posts.length = 0;
  for (let i = 0; i < POSTS; i++) {
    const a = i / POSTS * PI * 2 + 0.26, x = sin(a) * 14.5, z = cos(a) * 14.5, top = new THREE.Group(); top.position.set(x, ground(H.x + x, H.z + z) - y0 - 0.2, z);
    solid(top, paint(), [grade(turned([[1.05, 0], [0.98, 0.5], [0.78, 1.5], [0.8, 2.6], [0.95, 3.0], [0.7, 3.4], [0, 3.55]], 18), '#8d6a58', '#ecd3ae'), part(new THREE.TorusGeometry(0.84, 0.12, 8, 20), '#46b9c9', { y: 2.2, rx: PI / 2 })], 0.05);
    g.add(top); tops.push(top); posts.push({ x: H.x + x, z: H.z + z, hurt: 0 }); addObstacle({ x: H.x + x, z: H.z + z, r: POST_R, h: 3.4 });
  }
  scene.add(g);
  const ball = new THREE.SphereGeometry(0.85, 20, 14), run = ['#e04f86', '#46b9c9', '#f5b93d', '#e04f86'].map((c) => { const q = new THREE.Group(); solid(q, paint(), [part(ball, c), oval('#ffe9c4', 0, 0.5, 0.56, 0.28, 0.2, 0.14, { rx: -0.7 }), oval('#33206e', 0, -0.55, 0.48, 0.4, 0.28, 0.28)], 0.05); q.visible = false; scene.add(q); return q; });
  let out3 = 0;
  return { update(B, dt, d) { g.visible = d < 230;
    out3 = max(0, min(1, out3 + (B.stage === 3 && !['rest', 'home', 'dead'].includes(B.phase) && !(B.phase === 'grow' && B.t < 1) ? dt * 1.6 : -dt * 1.6)));
    run.forEach((q, i) => { q.visible = out3 > 0.01 && d < 230; if (!q.visible) return; loose(H, i, at); q.position.set(at.x, ground(at.x, at.z) + 0.85 * out3, at.z); q.scale.setScalar(out3); q.rotation.set(Date.now() / 1000 % 1000 * 8, at.yaw, 0, 'YXZ'); });
    posts.forEach((q, i) => { q.hurt = max(0, q.hurt - dt * 0.9); tops[i].rotation.z = sin(q.hurt * 24) * q.hurt * 0.14; tops[i].rotation.x = cos(q.hurt * 21) * q.hurt * 0.1; }); } };
}
void oval;

export const sebowl = arenaBoss({
  id: 'sebowl', r: 27, wakeNear: 11, view: [4, 0.8], yaw: 0, keep: 7, walk: [0, 3.4, 4.2, 5], pause: [0, 1.05, 0.75, 0.45], string: [0, 1, 2, 4], tired: [0, 0.3, 0.9, 1.4], stance: [1, 0.22, 0.2, 0.18], openFor: 5.2, heard: 100, beacon: '#e58ad0', mats: MATS,
  def: { name: 'Sebowl', title: 'the Perfect Roll', atk: 350, def: 80, radius: R0, height: 4.8 },
  build, pose, arena, moves, sounds,
  choose(B, d, q) {
    if (lenOf(trace(B, atan2(q.x - B.x, q.z - B.z), 0, 0, 12).slice(0, -1)) < min(5, d)) return d < 6 && B.last !== 'twirl' ? 'twirl' : 'pounce';      // something stands between you: no run-up, so over it
    if (B.string > 0 && B.last !== 'twirl' && Math.random() < 0.75) return 'rush';                       // in a string he only turns round and comes again
    if (d < 7 && Math.random() < 0.5) return B.last === 'twirl' ? 'pounce' : 'twirl';
    const l = B.stage === 1 ? ['roll', 'roll', 'pounce'] : B.stage === 2 ? ['roll', 'curve', 'curve', 'marbles', 'pounce'] : ['roll', 'roll', 'curve', 'marbles', 'pounce'];
    return l[(Math.random() * l.length) | 0];
  },
  aim(B, name, q) {
    const yaw = atan2(q.x - B.x, q.z - B.z), d = hypot(q.x - B.x, q.z - B.z);
    if (name === 'roll') return trace(B, yaw, 0, B.stage - 1, [0, 48, 62, 84][B.stage]);
    if (name === 'rush') return trace(B, yaw, 0, B.stage - 2, B.stage > 2 ? 60 : 46);
    if (name === 'final') { let best = null, far = -1; for (let i = -24; i <= 24; i++) { const p = trace(B, yaw + i * 0.13, 0, 6, 170), l = lenOf(p.slice(0, -1)) - Math.abs(i) * 1.5; if (l > far) { far = l; best = p; } } return best; }      // the longest way round, close to you
    if (name === 'curve') { const c = (Math.random() < 0.5 ? -1 : 1) * 0.045; return trace(B, yaw - Math.asin(max(-1, min(1, c * d / 2))), c, 0, 42); }      // a bend that still passes through you
    if (name === 'pounce') { const k = min(1, 15 / max(1, d)); return [B.x + (q.x - B.x) * k, B.z + (q.z - B.z) * k]; }
    if (name === 'marbles') return [yaw, yaw - 0.34, yaw + 0.34];
    return [];
  },
  /** Below a third his marbles are loose for good: two pairs go round and round, one inside, one outside. Jump them or time it. */
  always(B, dt, a) {
    B.bump = max(0, (B.bump || 0) - dt); if (B.bump > 0) return;
    for (let i = 0; i < 4; i++) { loose(B.home, i, soon); if (a.hurt({ type: 'circle', x: soon.x, z: soon.z, radius: 0.75 }, 0.5, 8, true)) { a.say('marbles'); B.bump = 1.1; return; } }
  },
  words: { rest: 'polishing himself' },
  card: ['the Perfect Roll. A heavy glazed ball, very pleased with his shine and his aim. He counts every line he rolls, and he has never once asked who was standing on it.',
    'He marks his lane before he rolls. Turn him in time to send him back, or stand before a stone post and step aside: anything solid leaves him wedged and dizzy. Below a third his marbles are loose, and he hardly stops between rolls. Nearly beaten, he spins up for the roll of his life: strike hard to break his focus, turn him, or keep off every line.'],
  lines: { wake: 'Sebowl spins up until his holes whistle. "Mind the line. It is mine."', open: 'Sebowl is dizzy! Now, while he sees stars.',
    stage: [0, 0, 'Sebowl glows with temper. "Then we play off the kerb!"', '"I have lost my marbles, and now you may have them!" Sebowl will not stop rolling.'],
    fall: 'Sebowl admits that it was a good game, bows as far as a ball can, and pops. He will be back in a few minutes.' },
});
