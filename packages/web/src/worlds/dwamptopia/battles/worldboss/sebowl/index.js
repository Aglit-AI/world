// Sebowl, the Rolling Ramen: a ramen bowl who believes that every line should be straight and every line should be his.
// He marks his lane, spins up and comes. Straight lanes - lanes that bounce off the kerb, and curves - three bounces and no rest.
// A parry in time sends him back the way he came. Stand before a stone post and he runs into it: both leave him dizzy and open.
import { spawn } from '../../../../../rendering/fx.js';
import * as epic from '../../epic/index.js';
import { toonMat, instancedOutline, mergeGeometries } from '../../../../../rendering/toon.js';
import { sap, along as mark, inTheWay } from '../grown.js';
import { G, heightAt } from '../../../../../core.js';
import { resolveCircle, addObstacle } from '../../../geography/world.js';
import { arenaBoss, ground, ease } from '../arena.js';
import { THREE, part, oval, paint, solid, turned, grade } from '../clay.js';
import { build, pose, R0, HEAT } from './body.js';

const { sin, cos, min, max, hypot, atan2, PI } = Math;
export const MATS = [
  { id: 'sebowl_gloss', name: 'Gloss Shard', rarity: 4, icon: 'shell', desc: 'A flake of Sebowl\'s glaze. Nothing sticks to it, not even a reproachful look. It suits any weapon.' },
  { id: 'sebowl_core', name: 'Rolling Core', rarity: 5, icon: 'core', desc: 'The weight in the middle of Sebowl. Put it down anywhere and it finds the longest way across the room.' },
];
const SPEED = [0, 20, 24, 28], WIND = 1.25, WIDE = R0 * 2 + 0.4, POSTS = 6, POST_R = 0.95, out = { x: 0, z: 0, hit: false };
const DUST = '#e9d3c0', STONE = '#a58a7a', slam = (B, power, r) => epic.impact(B.x, B.z, { power, r, color: HEAT[B.stage][0], stone: STONE, dusty: DUST }), near = (B, r) => hypot(G.player.pos.x - B.x, G.player.pos.z - B.z) < r;
/** Sky and light, by stage: a violet evening, a magenta night, midnight lit by his fire. */
const SKY = [null, { sun: '#ffe0f0', shade: '#6a6ab0', haze: '#d9b8e6', low: '#ffc9dc', high: '#6a78c8', rim: '#ffb8e0', dark: 0.12, thick: 1.15, k: 0.7 }, { sun: '#f0b0ff', shade: '#4a3f92', haze: '#a86ac8', low: '#e67ac8', high: '#3a2a80', rim: '#e08aff', dark: 0.3, thick: 1.4, k: 0.9 }, { sun: '#ffc07a', shade: '#3a2c72', haze: '#7a4a86', low: '#ff8a5a', high: '#1e1648', rim: '#ffb04a', dark: 0.42, thick: 1.6, k: 1 }];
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
      if (Math.abs(sin((at.yaw - B.yaw) / 2)) > 0.25) { a.say('kerb'); epic.kick(near(B, 25) ? 0.35 : 0.1); epic.ring(B.x, B.z, { r: 6, dur: 0.45, color: HEAT[B.stage][0] }); epic.sparks(B.x, ground(B.x, B.z) + 1.4, B.z, { n: 22, power: 1.2, color: HEAT[B.stage][0] }); epic.dust(B.x, B.z, { r: 1.5, power: 0.7, n: 8, color: DUST }); }
      B.x = at.x; B.z = at.z; B.yaw = at.yaw; if (B.t > B.turn) { B.turn = B.t + 0.16; a.say('rumble'); }
      if (!B.done && hypot(B.x - a.own().x, B.z - a.own().z) < R0 + 0.6) { B.done = true; a.blow([{ type: 'circle', x: B.x, z: B.z, radius: R0 + 0.4 }]); }
    },
    strike(B, i, a) { a.say('go'); const w = B.move.final ? 1.2 : 0.5; slam(B, w, B.move.final ? 16 : 7); if (B.move.final) epic.flash('#ffd9a0', 0.7); },
    /** Turned in time he goes back the way he came, and on until something stops him. */
    parried(B, perfect, a) {
      if (B.t < this.hits[0]) return false;
      const yaw = atan2(B.path[0] - B.x, B.path[1] - B.z), p = trace(B, hypot(B.path[0] - B.x, B.path[1] - B.z) < 1 ? B.yaw + PI : yaw, 0, 0, 44); if (perfect) p[p.length - 1] = 1;
      a.unsettle(perfect ? 0.25 : 0.12); if (B.phase === 'move') a.start('back', p); return true;
    },
    done(B, a) { if (!B.p[B.path.length]) return false; crash(B, a); if (a.lead) { B.seq++; a.open(a.spec.openFor); } return true; }, ...over };
}
function crash(B, a) {
  if (B.crashed === B.seq) return; B.crashed = B.seq; a.say('crash'); slam(B, 1, 12); epic.sparks(B.x, ground(B.x, B.z) + 2, B.z, { n: 36, power: 1.5, color: HEAT[B.stage][0] }); if (near(B, 30)) epic.hold(0.7);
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
    strike(B, i, a) { a.say('land'); slam(B, 0.9, 10); if (near(B, 16)) epic.hold(0.4); } },
  twirl: { kind: 'spin', hits: [0.95], end: 1.45, recover: 0.7, dmg: 0.85, knock: 11, shape: (B) => ({ type: 'circle', x: B.x, z: B.z, radius: 6.2 }),
    warn(B) { spawn('telegraph', { x: B.x, z: B.z, shape: 'circle', radius: 6.2, dur: 0.95 }); }, strike(B, i, a) { a.say('twirl'); epic.ring(B.x, B.z, { r: 7, dur: 0.4, color: HEAT[B.stage][0] }); epic.dust(B.x, B.z, { r: 5, power: 0.9, n: 18, color: DUST }); epic.kick(near(B, 20) ? 0.35 : 0.1); } },
  marbles: { kind: 'lob', hits: [1.1], end: 2.0, recover: 0.6, dmg: 0.75, shape: () => [],
    lands(B, q) { if (B.done) return -1; const s = hypot(q.x - B.x, q.z - B.z), a = atan2(q.x - B.x, q.z - B.z); return s < 27 && B.p.some((y) => Math.abs(sin(a - y)) * s < 1.5 && cos(a - y) > 0) ? 1.1 + max(0, s - R0) / 26 : -1; },
    warn(B) { B.done = false; B.yaw = B.p[0]; for (const yaw of B.p) spawn('telegraph', { x: B.x, z: B.z, shape: 'line', yaw, length: 27, width: 1.9, dur: 1.2 }); },
    at(B, dt, a) { const s = (B.t - 1.1) * 26 + R0; if (B.done || s < R0) return; for (const y of B.p) { const x = B.x + sin(y) * s, z = B.z + cos(y) * s; if (hypot(x - a.own().x, z - a.own().z) < 1.25) { B.done = true; a.blow([{ type: 'circle', x, z, radius: 1.1 }]); return; } } },
    strike(B, i, a) { a.say('marbles'); epic.kick(near(B, 25) ? 0.25 : 0); epic.sparks(B.x + sin(B.yaw) * R0, ground(B.x, B.z) + 1.5, B.z + cos(B.yaw) * R0, { n: 18, power: 1, color: HEAT[B.stage][0], dx: sin(B.yaw), dz: cos(B.yaw) }); } },
};

const clack = (n, a, at0, v, f = 1) => { n('triangle', [1250 * f, 700 * f], at0, 0.06, v, { rise: 0.002 }); n('sine', [310 * f, 150 * f], at0, 0.14, v, { rise: 0.002 }); a(3000, 1200, at0, 0.05, v * 0.6); };
const sounds = {
  wake: (n, a) => {                                     // up, a long way down, and then the whistle of the rings climbs until it stops dead
    a(300, 1800, 0.5, 0.6, 0.35); n('sine', [300, 760, 240], 0.5, 1.0, 0.2, { wob: 0.02 }); n('sine', [110, 26], 1.5, 1.0, 1, { rise: 0.004 }); a(1300, 90, 1.5, 0.9, 0.8, { type: 'lowpass' }); for (let i = 0; i < 10; i++) { n('sine', [120 + i * 7, 46], 1.6 + i * 0.12, 0.26, 0.4, { rise: 0.004 }); }
    [1, 1.25, 1.5, 2].forEach((k) => n('sine', [220 * k, 980 * k], 1.9, 1.6, 0.13, { wob: 0.012, rate: 13 })); a(150, 1600, 1.9, 1.6, 0.35, { rise: 1.4, q: 2 }); clack(n, a, 3.5, 0.9, 0.6); [131, 196, 262, 330].forEach((f) => n('sawtooth', [f, f, f * 1.5], 3.52, 1.0, 0.18, { cut: 1300, wob: 0.012 })); [0, 4, 7].forEach((s, i) => n('sine', [784 * 2 ** (s / 12), 800 * 2 ** (s / 12)], 0.1 + i * 0.12, 0.18, 0.22)); clack(n, a, 0.45, 0.4); },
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
  fall: (n, a) => { n('sawtooth', [220, 165, 82], 0, 1.4, 0.3, { cut: 700, wob: 0.04 }); [1, 1.25, 1.5].forEach((k) => n('sine', [300 * k, 1700 * k], 0.6, 2.4, 0.13, { wob: 0.02, rate: 14 })); n('sine', [130, 24], 3, 1.4, 1, { rise: 0.003 }); a(2600, 80, 3, 1.5, 0.9, { type: 'lowpass' }); for (let i = 0; i < 16; i++) clack(n, a, 3.05 + i * 0.07, 0.4 - i * 0.015, 0.7 + (i % 5) * 0.2); for (let i = 0; i < 10; i++) { n('sine', [150 - i * 5, 48], 3.9 + i * 0.09, 0.3, 0.5, { rise: 0.003 }); clack(n, a, 3.9 + i * 0.09, 0.4, 0.5); } [523, 659, 784, 1047, 1319].forEach((f, i) => n('sine', [f, f * 1.01], 5.4 + i * 0.14, 0.3, 0.24)); },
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
  g.name = 'Sebowl court'; scene.add(g);
  const ball = new THREE.SphereGeometry(0.85, 20, 14), run = ['#e04f86', '#46b9c9', '#f5b93d', '#e04f86'].map((c) => { const q = new THREE.Group(); solid(q, paint(), [part(ball, c), oval('#ffe9c4', 0, 0.5, 0.56, 0.28, 0.2, 0.14, { rx: -0.7 }), oval('#33206e', 0, -0.55, 0.48, 0.4, 0.28, 0.28)], 0.05); q.visible = false; scene.add(q); return q; });
  // ten great pins, his public: they rise round the court when he wakes, shiver when he passes, and when he bursts they all go down
  const N = 10, eye = (s) => [oval('#241838', s * 0.62, 7.75, 1.12, 0.2, 0.34, 0.12), oval('#ffffff', s * 0.62 - 0.07, 7.9, 1.23, 0.07, 0.09, 0.04), oval('#ff9aa8', s * 0.95, 7.2, 1.0, 0.2, 0.11, 0.08, { ry: s * 0.6 })];
  const pin = mergeGeometries([turned([[1.15, 0], [1.4, 0.4], [2.05, 2.4], [2.0, 3.6], [1.3, 5.3], [0.92, 6.2], [1.0, 6.9], [1.34, 7.8], [1.2, 8.7], [0.7, 9.25], [0, 9.4]], 22), part(new THREE.TorusGeometry(1.0, 0.16, 6, 22), '#e04f86', { y: 6.35, rx: PI / 2 }), part(new THREE.TorusGeometry(1.2, 0.13, 6, 22), '#f5b93d', { y: 5.65, rx: PI / 2 }), part(new THREE.TorusGeometry(2.08, 0.1, 6, 26), '#46b9c9', { y: 2.9, rx: PI / 2 }), ...eye(1), ...eye(-1), oval('#7a2f4a', 0, 7.2, 1.2, 0.14, 0.09, 0.06)].map((q, i) => { if (!i) { const c = new THREE.Color('#fff3dc'), n = q.attributes.position.count, l = new Float32Array(n * 3); for (let k = 0; k < n; k++) c.toArray(l, k * 3); q.setAttribute('color', new THREE.BufferAttribute(l, 3)); } return q; }));
  const pins = new THREE.InstancedMesh(pin, toonMat('#ffffff', { vertexColors: true }), N), pinInk = instancedOutline(pins, 0.08, '#3b3158'), o = new THREE.Object3D(), crowd = Array.from({ length: N }, (_, i) => { const a = (i + 0.5) / N * PI * 2 + 0.1; return { a, x: H.x + sin(a) * 33, z: H.z + cos(a) * 33, up: 0, v: 0, fall: 0, fv: 0, hit: false, down: 0 }; });
  pins.castShadow = true; pins.frustumCulled = false; scene.add(pins, pinInk); pins.visible = pinInk.visible = false;
  // the kerb: a line of light, and from the second stage a wall of it, off which he plays
  const line = sap({ dim: '#8a5a3a', waves: 6 }), kerb = new THREE.Mesh(mark(new THREE.TorusGeometry(H.r + 0.5, 0.17, 5, 120), (x, y) => atan2(y, x) / PI / 2 + 0.5), line); kerb.rotation.x = PI / 2;
  { const p = kerb.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - (ground(H.x + p.getX(i), H.z + p.getY(i)) - y0 + 0.55)); } kerb.frustumCulled = false; g.add(kerb);
  const veil = sap({ through: true, waves: 1 }), wall = new THREE.Mesh(mark(new THREE.CylinderGeometry(H.r + 0.5, H.r + 0.5, 1, 90, 6, true), (x, y) => y + 0.5), veil); { const p = wall.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, ground(H.x + p.getX(i), H.z + p.getZ(i)) - y0 + 0.4 + (p.getY(i) + 0.5) * 3.2); } wall.frustumCulled = false; wall.visible = false; g.add(wall);
  let ph = '', was = 0, flash = 0, wallK = 0, still = false, trailT = 0;
  const spotOf = (B) => { const y = ground(B.x, B.z), s = sin(B.yaw), c = cos(B.yaw); return (side, up, fwd) => ({ x: B.x + s * fwd + c * side, y: y + up, z: B.z + c * fwd - s * side }); };
  function show(B, dt, d) {
    const near = d < 230, t = B.t, fight = !['rest', 'home', 'dead'].includes(B.phase); if (ph !== B.phase) { ph = B.phase; was = 0; still = false; if (ph === 'wake') for (const q of crowd) q.fall = q.fv = 0; }
    const at = (s) => was < s && t >= s, L = HEAT[B.stage], s = spotOf(B), see = d < 60;
    if (fight && d < 75) epic.mood(SKY[ph === 'grow' && t < 0.8 ? max(1, B.stage - 1) : B.stage]);
    if (ph === 'wake') {
      if (was === 0 && see) epic.shot({ from: s(-7, 1.3, 10), to: s(-11, 2.4, 17), look: s(0, 4, 0), lookTo: s(0, 4.6, -4), dur: 4.3 });
      if (at(1.5)) { slam(B, 1.3, 20); epic.flash('#ffd6ec', 0.5); if (see) epic.hold(0.5); } if (at(2.3) && see) epic.card('Sebowl', 'the Rolling Ramen', { color: '#ffd0e6', dur: 3 }); if (at(3.5)) { slam(B, 0.8, 24); epic.flash(L[0], 0.4); }
    } else if (ph === 'grow') { if (was === 0 && see) epic.phaseShot({ from: s(8, 1.4, 9), to: s(11, 2.2, 14), look: s(0, 2.6, 0), lookTo: s(0, 5, 0), dur: 2.6 }); if (at(0.8)) { epic.surge(B.x, ground(B.x, B.z) + 3.6, B.z, L[0]); slam(B, 1.2, 24); epic.flash(L[0], 0.7); epic.embers(B.x, B.z, { r: 8, n: 36, color: L[0], h: 3 }); } }
    else if (ph === 'dead' && was === 0 && see) epic.shot({ from: s(9, 2.2, 13), to: s(16, 5, 21), look: s(0, 2.5, 0), lookTo: s(-2, 4, -8), dur: 5.2 });
    // the public
    let moving = false; const h = min(dt, 0.04), kick = B.name === 'final' && t < 4.8 ? t / 4.8 : 0;
    crowd.forEach((q, i) => {
      const n = (i * 3) % N, dist = hypot(q.x - B.x, q.z - B.z), go = ph === 'wake' ? (t > 1.6 + n * 0.12 ? 1 : 0) : fight ? (inTheWay(q.x, q.z, 3.4, B) ? 0.12 : 1) : ph === 'dead' ? (t > 7.6 + n * 0.1 ? 0 : inTheWay(q.x, q.z, 3.4, B) ? 0.12 : q.up) : 0;
      if (q.up < 0.03 && go > 0.05 && near) { epic.dust(q.x, q.z, { r: 2, power: 1.1, n: 12, color: DUST }); epic.debris(q.x, q.z, { r: 1.5, n: 4, power: 1, color: STONE }); }
      q.v += ((go - q.up) * 60 - q.v * 9) * h; q.up = max(0, q.up + q.v * h); if (Math.abs(go - q.up) > 0.002 || Math.abs(q.v) > 0.01) moving = true;
      if (ph === 'dead' && t > 3.12 + hypot(q.x - B.x, q.z - B.z) * 0.012 + n * 0.05 && q.fall < 1.5) { q.fv += (2.2 + 5 * sin(q.fall)) * h; q.fall += (q.fv + 0.5) * h; moving = true; if (q.fall >= 1.5) { q.fall = 1.5; const x = q.x + sin(q.a) * 6, z = q.z + cos(q.a) * 6; epic.dust(x, z, { r: 2, power: 1.2, n: 12, color: DUST }); epic.kick(near ? 0.35 : 0); } }
      q.shy = max(0, 1 - dist / 14) * (fight && B.speed + (B.fast || 0) > 6 && ph === 'move' ? 1 : 0) + kick * 0.5; if (q.shy > 0.01) moving = true; else if (q.shyWas) moving = true; q.shyWas = q.shy > 0.01;
    });
    pins.visible = near && crowd.some((q) => q.up > 0.02); pinInk.visible = pins.visible && d < 110;
    if (pins.visible && (moving || !still)) { crowd.forEach((q, i) => { const y = ground(q.x, q.z), sway = q.shy ? sin(B.clock * 23 + i) * 0.05 * q.shy : 0; o.position.set(q.x, y - (1 - min(1, q.up)) * 9.8, q.z); o.rotation.set(-q.fall - 0.16 * (q.shy || 0) * (1 - kick), q.a + PI, sway, 'YXZ'); o.scale.set(1, max(0.01, 0.4 + 0.6 * q.up), 1); o.updateMatrix(); pins.setMatrixAt(i, o.matrix); }); pins.instanceMatrix.needsUpdate = true; still = !moving; }
    // the light of the court
    flash = max(0, flash - dt * 1.6); if (B.bounced !== B.yaw && B.move && (B.name === 'roll' || B.name === 'final' || B.name === 'rush')) { if (Math.abs(sin((B.bounced - B.yaw) / 2)) > 0.25) flash = 1; B.bounced = B.yaw; }
    const beat = dt * (0.12 + 0.12 * B.stage + 0.5 * kick); for (const m of [line, veil]) { const u = m.userData.u; u.t.value += beat; u.warm.value.set(L[0]); u.hot.value.set(L[1]); }
    line.userData.u.power.value += ((fight ? 0.55 + 0.15 * B.stage : 0.08) - line.userData.u.power.value) * min(1, dt * 3); line.userData.u.charge.value = max(flash * 0.6, kick * 0.7);
    wallK += ((fight && B.stage > 1 && !(ph === 'grow' && t < 0.8) ? 0.3 + 0.12 * (B.stage - 2) : 0) - wallK) * min(1, dt * 2.5); veil.userData.u.power.value = wallK + kick * 0.2; veil.userData.u.charge.value = flash * 0.25; wall.visible = wallK > 0.02;
    if (B.stage === 3 && fight && see) { if ((trailT += dt) > 0) for (let i = 0; i < 4; i++) { const q = loose(H, i, soon), y = ground(q.x, q.z) + 0.2, c = cos(q.yaw) * 0.6, z = sin(q.yaw) * 0.6; epic.trail('sebowlloose' + i, q.x + c, y, q.z - z, q.x - c, y, q.z + z, { color: ['#ff6fa8', '#6fe0f0', '#ffd257', '#ff6fa8'][i], life: 0.45 }); } if (Math.random() < dt * 5) epic.embers(H.x, H.z, { r: 22, n: 2, color: L[0], h: 1 }); }
    was = t;
  }
  let out3 = 0;
  return { update(B, dt, d) { g.visible = d < 230; show(B, dt, d);
    out3 = max(0, min(1, out3 + (B.stage === 3 && !['rest', 'home', 'dead'].includes(B.phase) && !(B.phase === 'grow' && B.t < 1) ? dt * 1.6 : -dt * 1.6)));
    run.forEach((q, i) => { q.visible = out3 > 0.01 && d < 230; if (!q.visible) return; loose(H, i, at); q.position.set(at.x, ground(at.x, at.z) + 0.85 * out3, at.z); q.scale.setScalar(out3); q.rotation.set(Date.now() / 1000 % 1000 * 8, at.yaw, 0, 'YXZ'); });
    posts.forEach((q, i) => { q.hurt = max(0, q.hurt - dt * 0.9); tops[i].rotation.z = sin(q.hurt * 24) * q.hurt * 0.14; tops[i].rotation.x = cos(q.hurt * 21) * q.hurt * 0.1;
      // one between the camera and the fight sinks: to a stump while it still stops a roll, away while the camera shows him alone
      const low = d < 60 && inTheWay(q.x, q.z, 2, B) ? (epic.showing() || B.phase === 'dead' ? 0.05 : 0.42) : 1; q.k = (q.k ?? 1) + max(-dt * 5, min(dt * 2.5, low - (q.k ?? 1))); tops[i].scale.y = q.k; }); } };
}
void oval;

export const sebowl = arenaBoss({
  id: 'sebowl', r: 27, wakeNear: 11, view: [7, 1.8], wakeFor: 4.6, growFor: 2.9, deadFor: 10.4, yaw: 0, keep: 7, walk: [0, 3.4, 4.2, 5], pause: [0, 1.05, 0.75, 0.45], string: [0, 1, 2, 4], tired: [0, 0.3, 0.9, 1.4], stance: [1, 0.22, 0.2, 0.18], openFor: 5.2, heard: 100, beacon: '#e58ad0', mats: MATS,
  def: { name: 'Sebowl', title: 'the Rolling Ramen', atk: 350, def: 80, radius: R0, height: 4.8 },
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
  card: ['the Rolling Ramen. A ramen monster with a soft-boiled egg and a hard head. He counts every line he rolls, and he has never once asked who was standing on it.',
    'He marks his lane before he rolls. Turn him in time to send him back, or stand before a stone post and step aside: anything solid leaves him wedged and dizzy. Below a third his marbles are loose, and he hardly stops between rolls. Nearly beaten, he spins up for the roll of his life: strike hard to break his focus, turn him, or keep off every line.'],
  lines: { wake: 'Sebowl spins up until his noodles whistle. "Mind the line. It is mine."', open: 'Sebowl is dizzy! Now, while he sees stars.',
    stage: [0, 0, 'Sebowl glows with temper. "Then we play off the kerb!"', '"I have lost my marbles, and now you may have them!" Sebowl will not stop rolling.'],
    fall: 'Sebowl admits that it was a good game, bows without spilling a drop, and pops. He will be back in a few minutes.' },
});
