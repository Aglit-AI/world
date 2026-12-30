// Treelliot, the Overgrown: a polite stick of a fellow who would not stop growing. Painted marks on his limbs show how tall he was,
// and each stage adds one more. The taller he gets the further he reaches, and the easier he loses his balance.
// Careful (peck, sweep, stride) - a mark taller (there and back, shoots from the ground) - far too tall (falls on you on purpose).
// His stance breaks from blows and parries: then he topples full length and his head is in reach.
import { spawn } from '../../../../../rendering/fx.js';
import { G } from '../../../../../core.js';
import * as epic from '../../epic/index.js';
import { addObstacle } from '../../../geography/world.js';
import { toonMat, instancedOutline, mergeGeometries } from '../../../../../rendering/toon.js';
import { arenaBoss, ground, ease } from '../arena.js';
import { THREE, part, oval, paint, solid } from '../clay.js';
import { horn, sap, along, veins, wind, meadow, calm, inTheWay } from '../grown.js';
import { build, pose, TALL, LIGHT } from './body.js';

const { sin, cos, min, max, abs, hypot, atan2, PI } = Math;
export const MATS = [
  { id: 'treelliot_longgrain', name: 'Longgrain Splint', rarity: 4, icon: 'filament', desc: 'A splint from Treelliot that is straight for as long as you care to look. It suits any weapon.' },
  { id: 'treelliot_heartknot', name: 'Heartknot', rarity: 5, icon: 'core', desc: 'The one knot in Treelliot, where all his growing starts. It is warm, and a little taller every morning.' },
];
const keepIn = (B, x, z, r) => { const dx = x - B.home.x, dz = z - B.home.z, d = hypot(dx, dz), m = B.home.r - r; return d > m ? [B.home.x + dx / d * m, B.home.z + dz / d * m] : [x, z]; };
const EARTH = '#6b4a3c', DUST = '#d9c7a0', glowOf = (B) => LIGHT[B.stage][0], near = (B, r) => hypot(G.player.pos.x - B.x, G.player.pos.z - B.z) < r;
const slam = (B, x, z, power, r) => epic.impact(x, z, { power, r, color: glowOf(B), stone: EARTH, dusty: DUST });
/** Sky and light, by stage: a green noon, a rose dusk, a burning autumn evening. */
const SKY = [null, { sun: '#f4ffc8', shade: '#5f8f86', haze: '#cfe6b4', low: '#e6f2b8', high: '#5aa0a8', rim: '#e8ff9a', dark: 0.06, thick: 1.1, k: 0.55 }, { sun: '#ffd9dc', shade: '#7d6aa8', haze: '#f0b9cc', low: '#ffc4cc', high: '#7a6cc0', rim: '#ffc2dc', dark: 0.16, thick: 1.3, k: 0.8 }, { sun: '#ffb56a', shade: '#6a4480', haze: '#e88a5c', low: '#ff9a4e', high: '#56306e', rim: '#ffc060', dark: 0.3, thick: 1.6, k: 1 }];
const arcOf = (B) => ({ type: 'arc', x: B.x, z: B.z, yaw: B.yaw, range: 12.5, arc: 2.7 });
const warnArc = (B, dur) => spawn('telegraph', { x: B.x, z: B.z, shape: 'cone', yaw: B.yaw, radius: 12.5, arc: 2.7, dur });

/** The wind of an arm as long as a mast: dust and sparks along the arc. */
const swept = (B, way) => { for (let k = 0; k < 6; k++) { const a = B.yaw + way * (1.2 - k * 0.48), x = B.x + sin(a) * 10, z = B.z + cos(a) * 10; epic.dust(x, z, { r: 1, power: 0.55, n: 5, color: DUST }); } epic.kick(0.3); };

const RING = 17.5;                                      // below a third he fences you in with himself: thorny shoots all round
const moves = {
  peck: { kind: 'slam', hits: [1.05], end: 1.4, recover: 0.8, dmg: 0.95, shape: (B) => ({ type: 'circle', x: B.p[0], z: B.p[1], radius: 3 }),
    warn(B) { B.yaw = atan2(B.p[0] - B.x, B.p[1] - B.z); spawn('telegraph', { x: B.p[0], z: B.p[1], shape: 'circle', radius: 3, dur: 1.05 }); },
    strike(B, i, a) { slam(B, B.p[0], B.p[1], 0.65, 6); if (near(B, 16)) epic.hold(0.3); a.say('hit'); } },
  sweep: { kind: 'melee', hits: [1.05], end: 1.4, recover: 0.8, dmg: 0.9, knock: 10, shape: arcOf, warn(B) { B.yaw = B.p[0]; warnArc(B, 1.05); }, strike(B, i, a) { swept(B, 1); a.say('swing'); } },
  sweep2: { kind: 'melee', hits: [1.0, 1.8], end: 2.15, recover: 0.9, dmg: 0.85, knock: 8, shape: arcOf, warn(B) { B.yaw = B.p[0]; warnArc(B, 1.0); }, strike(B, i, a) { swept(B, i ? -1 : 1); a.say('swing'); if (!i) warnArc(B, 0.8); } },
  // three long steps, the second on the place where you stood: he goes right over you
  stride: { kind: 'slam', hits: [1.0, 1.65, 2.3], end: 2.5, recover: 0.7, dmg: 0.9, shape: (B, i) => ({ type: 'circle', x: B.p[i * 2], z: B.p[i * 2 + 1], radius: 2.7 }),
    warn(B) { B.yaw = atan2(B.p[4] - B.x, B.p[5] - B.z); for (let i = 0; i < 3; i++) spawn('telegraph', { x: B.p[i * 2], z: B.p[i * 2 + 1], shape: 'circle', radius: 2.7, dur: this.hits[i] }); },
    at(B) { const k = min(1, max(0, (B.t - 0.45) / 1.85)), x = (B.p[2] + B.p[4]) / 2, z = (B.p[3] + B.p[5]) / 2; B.x = B.hx + (x - B.hx) * k; B.z = B.hz + (z - B.hz) * k; },
    strike(B, i, a) { slam(B, B.p[i * 2], B.p[i * 2 + 1], 0.55, 5); a.say('hit'); } },
  plant: { kind: 'rain', hits: [1.4], end: 2.2, recover: 0.9, dmg: 0.85, shape: (B) => { const l = []; for (let i = 0; i + 1 < B.p.length; i += 2) l.push({ type: 'circle', x: B.p[i], z: B.p[i + 1], radius: 2.5 }); return l; },
    warn(B) { for (const s of this.shape(B)) spawn('telegraph', { x: s.x, z: s.z, shape: 'circle', radius: 2.5, dur: 1.4 }); },
    strike(B, i, a) { this.shape(B).forEach((s, k) => { if (!k) slam(B, s.x, s.z, 0.6, 6); else { epic.dust(s.x, s.z, { r: 1.2, power: 0.6, n: 8, color: DUST }); epic.debris(s.x, s.z, { r: 0.8, n: 3, power: 0.7, color: EARTH }); } }); a.say('shoots'); } },
  // he lets himself fall. Out of the way he lies there; parried, it is over even sooner
  timber: { kind: 'beam', sure: true, hits: [1.75], end: 2.25, recover: 0.5, dmg: 1.45, knock: 12, shape: (B) => ({ type: 'line', x: B.x, z: B.z, yaw: B.yaw, length: TALL[B.stage] + 1.5, width: 4.6 }),
    warn(B) { B.yaw = B.p[0]; B.turned = false; B.falls = B.seq === B.fellAt + 1 ? B.falls + 1 : 1; B.fellAt = B.seq; spawn('telegraph', { x: B.x, z: B.z, shape: 'line', yaw: B.yaw, length: TALL[B.stage] + 1.5, width: 4.6, dur: 1.75 }); },
    strike(B, i, a) { const T = TALL[B.stage]; for (const k of [0.3, 0.55]) epic.cracks(B.x + sin(B.yaw) * T * k, B.z + cos(B.yaw) * T * k, { r: 3.6, dur: 6, color: glowOf(B) }); a.say('hit'); }, parried: (B) => { B.turned = true; return true; },
    // three falls one after the other, up again and at you; the third, or one turned aside, leaves his head stuck in the ground
    done(B, a) { if (!a.lead) return true; if (!B.turned && B.falls < 3 && a.again('timber')) return true; B.falls = 0; B.fellAt = -9; B.seq++; a.open(7); return true; } },
  // the last resort: he stretches as high as he can and brings everything down on the whole ring
  final: { kind: 'slam', sure: true, final: { focus: 0.04, by: 'Break his focus or turn the blow', open: 8 }, hits: [5.2], end: 5.9, recover: 0.8, dmg: 2.1, knock: 14, shape: (B) => ({ type: 'circle', x: B.x, z: B.z, radius: 19 }),
    warn(B) { spawn('telegraph', { x: B.x, z: B.z, shape: 'circle', radius: 19, dur: 5.2 }); }, parried: () => true,
    strike(B, i, a) { slam(B, B.x, B.z, 1.5, 19); epic.flash('#ffd9a0', 0.8); if (near(B, 45)) epic.hold(1.3); a.say('hit'); a.say('shoots'); for (let k = 0; k < 6; k++) { const x = B.x + sin(k * 1.05) * 11, z = B.z + cos(k * 1.05) * 11; epic.cracks(x, z, { r: 5, dur: 9, color: '#ff8a2e', wait: 0.1 }); epic.dust(x, z, { r: 3, power: 1.2, n: 10, color: DUST }); } } },
};

const sounds = {
  wake: (n, a) => {                                     // a creak, his hands go in, the ground drinks and groans, and then the whole of him goes up
    n('triangle', [330, 392], 0.05, 0.3, 0.24, { wob: 0.02 }); for (let i = 0; i < 6; i++) n('sawtooth', [90 + i * 9, 70], 0.4 + i * 0.08, 0.1, 0.2, { cut: 700 }); n('sine', [90, 32], 0.95, 0.7, 1, { rise: 0.004 }); a(700, 110, 0.95, 0.6, 0.6, { type: 'lowpass' });
    n('sawtooth', [38, 62], 1.0, 1.0, 0.5, { cut: 260, wob: 0.06, rate: 13 }); a(160, 420, 1.0, 2.2, 0.5, { q: 0.8 }); for (let i = 0; i < 11; i++) { n('sine', [110 + i * 6, 44], 1.1 + i * 0.11, 0.3, 0.45, { rise: 0.004 }); a(1400, 300, 1.1 + i * 0.11, 0.16, 0.26); }
    [98, 147, 196, 247, 294].forEach((f, i) => n('sawtooth', [f, f * 1.5, f * 1.5], 1.72 + i * 0.03, 1.5, 0.2, { cut: 1300, wob: 0.012 })); a(500, 5000, 1.75, 1.1, 0.4); n('triangle', [494, 440, 330], 3.3, 0.7, 0.34, { wob: 0.02, rate: 5 }); },
  warn: (n, a, name, d) => {
    if (name === 'timber') { n('triangle', [660, 520, 200], 0, d, 0.3, { wob: 0.05, rate: 8 }); for (let i = 0; i < 6; i++) n('sawtooth', [140 - i * 9, 90], i * d / 7, 0.13, 0.22, { cut: 800 }); return; }
    if (name === 'final') { [1, 1.26, 1.5].forEach((k) => n('triangle', [150 * k, 620 * k], 0, d, 0.2, { wob: 0.04, rate: 11, rise: d * 0.8 })); a(200, 3200, 0, d, 0.26, { rise: d * 0.9 }); for (let i = 0; i < 16; i++) n('sawtooth', [120 + i * 14, 160 + i * 18], i * d / 17, 0.09, 0.18, { cut: 1200 }); return; }
    if (name === 'plant') { n('sawtooth', [90, 190], 0, d, 0.2, { cut: 700, wob: 0.05, rate: 12 }); a(300, 1500, 0, d, 0.18, { rise: d * 0.8 }); return; }
    n('triangle', name === 'stride' ? [392, 523, 440] : [300, 470], 0, min(0.5, d), 0.26, { wob: 0.02 }); for (let i = 0; i < 5; i++) n('sawtooth', [120 + i * 22, 150 + i * 26], i * d / 6, 0.07, 0.16, { cut: 1100 });
  },
  hit: (n, a) => { n('sine', [120, 40], 0, 0.32, 0.8, { rise: 0.004 }); n('triangle', [420, 180], 0, 0.09, 0.4, { rise: 0.003 }); a(700, 160, 0, 0.25, 0.4, { type: 'lowpass' }); },
  swing: (n, a) => { a(420, 1900, 0, 0.16, 0.4); a(1900, 300, 0.15, 0.3, 0.4); },
  shoots: (n, a) => { for (let i = 0; i < 7; i++) { n('triangle', [190 + i * 45, 420 + i * 60], i * 0.03, 0.09, 0.26, { rise: 0.004 }); a(2400, 900, i * 0.03, 0.06, 0.2); } n('sine', [90, 45], 0, 0.3, 0.6, { rise: 0.004 }); },
  thorn: (n, a) => { n('triangle', [620, 240], 0, 0.1, 0.35, { rise: 0.003 }); a(2600, 900, 0, 0.09, 0.3); },
  parried: (n) => { n('triangle', [880, 620], 0, 0.2, 0.3, { rise: 0.003 }); n('triangle', [330, 200], 0.02, 0.16, 0.35, { rise: 0.003 }); },
  grow: (n, a, s) => { for (let i = 0; i < 12; i++) n('triangle', [170 + i * 40, 230 + i * 52], 0.5 + i * 0.05, 0.07, 0.3, { cut: 2000 }); n('triangle', [392, 587 + s * 60, 523 + s * 60], 1.1, 0.7, 0.34, { wob: 0.03 }); a(500, 3000, 0.4, 0.8, 0.18); },
  open: (n, a) => { n('triangle', [784, 660, 220], 0, 0.85, 0.36, { wob: 0.06, rate: 9 }); n('sine', [110, 36], 0.8, 0.45, 0.9, { rise: 0.004 }); a(900, 140, 0.8, 0.5, 0.5, { type: 'lowpass' }); for (let i = 0; i < 4; i++) n('triangle', [360 - i * 50, 170], 0.85 + i * 0.09, 0.07, 0.3); },
  up: (n) => { for (let i = 0; i < 5; i++) n('triangle', [180 + i * 50, 240 + i * 60], i * 0.08, 0.08, 0.24, { cut: 1500 }); },
  fall: (n, a) => { n('triangle', [660, 700, 523, 262], 0, 1.7, 0.34, { wob: 0.05, rate: 7 }); for (let i = 0; i < 9; i++) n('sawtooth', [150 - i * 8, 70], 1.5 + i * 0.16, 0.16, 0.18 + i * 0.03, { cut: 900 }); a(200, 900, 1.9, 1.3, 0.4); n('sine', [110, 26], 3.17, 1.3, 1, { rise: 0.004 }); a(1100, 80, 3.17, 1.4, 0.8, { type: 'lowpass' }); for (let i = 0; i < 7; i++) a(1800, 500, 3.3 + i * 0.13, 0.14, 0.22); [392, 494, 587, 784, 988, 1175].forEach((f, i) => { n('triangle', [f, f * 1.01], 4.0 + i * 0.24, 0.9, 0.2); n('sine', [f * 2, f * 2.01], 4.1 + i * 0.24, 0.6, 0.1); }); },
};

/** The ring where he measures himself: painted poles, each one mark taller than the last. Awake, he raises his roots all round it. */
function arena(scene, H) {
  const list = [], rod = new THREE.CylinderGeometry(0.22, 0.22, 1, 9), LONG = 9; rod.translate(0, 0.5, 0);
  // one long pole for all nine: each stands as deep in the ground as it is short
  list.push(part(rod, '#e2bf84', { sy: LONG }), oval('#f7e8c4', 0, LONG, 0, 0.36, 0.3, 0.36)); for (let k = 1; k < LONG; k++) list.push(part(rod, k % 2 ? '#ee6550' : '#2fa79a', { y: LONG - k - 0.08, sx: 1.16, sy: 0.16, sz: 1.16 }));
  const poles = []; for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + 0.3, x = H.x + sin(a) * (H.r - 1), z = H.z + cos(a) * (H.r - 1), h = 2 + i * 0.7; poles.push({ x, z, h, k: 1, y: ground(x, z) }); addObstacle({ x, z, r: 0.35, h }); }
  const o = new THREE.Object3D(), copies = (geo, mat, n, cast) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.visible = false; m.castShadow = cast; scene.add(m); return m; };
  const g = copies(mergeGeometries(list), toonMat('#ffffff', { vertexColors: true }), 9, true), poleInk = instancedOutline(g, 0.04, '#3b3158'); g.name = 'Treelliot ring'; scene.add(poleInk);
  const stand = () => { poles.forEach((p, i) => { o.position.set(p.x, p.y - LONG + max(1.1, p.h * p.k), p.z); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); g.setMatrixAt(i, o.matrix); }); g.instanceMatrix.needsUpdate = true; }; stand();
  // the thorn ring, asleep under the ground until his last stage
  const many = 66, ring = copies(horn([[0, -0.3, 0], [0.1, 0.35, 0.05], [0, 0.75, -0.1], [-0.05, 1.05, -0.32]], 0.36, 0.02, { seg: 5, sides: 6, low: '#4a2436', high: '#ff6a3c' }), toonMat('#ffffff', { vertexColors: true }), many, true);
  // his great roots, a cathedral round the ring; light runs in the groove on their inner side
  const way = [[0, -1, 0.6], [0, 4.5, 1.6], [0, 9.5, 0.4], [0, 13, -3.4], [0, 14.4, -7.6]], count = 11, wood = horn(way, 1.25, 0.08, { seg: 16, sides: 9, low: '#3b2533', high: '#8d5b46', knots: 0.13 });
  const spurs = [[3.2, 1.9, 1], [6.6, 1.7, -1], [9.8, 1.2, 1]].map(([y, z, s]) => horn([[0, y, z * 0.7], [s * 1.4, y + 0.7, z * 0.7], [s * 2.1, y + 2.2, z * 0.4]], 0.34, 0.03, { seg: 6, sides: 6, low: '#4a2f3b', high: '#8d5b46' }));
  const roots = copies(mergeGeometries([wood, ...spurs]), toonMat('#ffffff', { vertexColors: true }), count, true), ink = instancedOutline(roots, 0.09, '#2a1d33'); ink.visible = false; scene.add(ink);
  const light = sap({ dim: '#2e1c28', warm: '#ffc24a', waves: 2 }), groove = copies(along(horn(way.map(([x, y, z], i) => [x, y - (i > 2 ? 0.55 - i * 0.05 : 0), z - [1.12, 0.98, 0.72, 0.3, 0.05][i]]), 0.2, 0.05, { seg: 18, sides: 5, knots: 0.3 }), (x, y) => min(1, max(0, y / 14.4))), light, count, false); groove.instanceMatrix = roots.instanceMatrix;
  const up = new Float32Array(count), speed = new Float32Array(count); let still = false;
  // veins in the ground, through which he drinks
  const strip = []; for (let i = 0; i < 15; i++) { const a0 = i / 15 * PI * 2, pos = [], k = [], idx = []; let side = 0; for (let q = 0; q <= 20; q++) { const r = 1.5 + q * 1.3, w = (0.5 - q * 0.017) * (0.75 + 0.35 * sin(q * 2.1 + i)); side += sin(q * 1.3 + i * 2.7) * 0.055; const a = a0 + side; for (const s of [-1, 1]) { const x = sin(a) * r + cos(a) * w * s, z = cos(a) * r - sin(a) * w * s; pos.push(x, ground(H.x + x, H.z + z) + 0.14, z); k.push(q / 20); } if (q) idx.push(q * 2 - 2, q * 2 - 1, q * 2, q * 2 - 1, q * 2 + 1, q * 2); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((v, n) => (n % 3 === 1 ? 1 : 0)), 3)); b.setAttribute('k', new THREE.Float32BufferAttribute(k, 1)); b.setIndex(idx); strip.push(b); }
  const flow = sap({ warm: '#ffc24a', through: true, waves: 2.5 }), web = new THREE.Mesh(veins(...strip), flow); web.position.set(H.x, 0, H.z); web.visible = false; web.renderOrder = 2; scene.add(web);
  const leavesOf = wind(scene, 170, [[], ['#a6e04e', '#4f9e45', '#d6ee7a'], ['#ff9ec4', '#ffe1ec', '#f26f9f'], ['#ff8a2e', '#ffd23f', '#e8402f']]), field = meadow(scene, H, 25, 420, ground, ['#ffd1e3', '#fff2b8', '#cfe6ff', '#ffb59e', '#e3d0ff']);
  const spotOf = (B) => { const y = ground(B.x, B.z), s = sin(B.yaw), c = cos(B.yaw); return (side, up_, fwd) => ({ x: B.x + s * fwd + c * side, y: y + up_, z: B.z + c * fwd - s * side }); };
  let thorns = 0, was = 0, ph = '', gust = 0, bloom = -1, drink = 0, glow = 0, storm = 0;
  return { update(B, dt, d) {
    const near = d < 230, t = B.t, fight = !['rest', 'home', 'dead'].includes(B.phase), T = TALL[B.stage]; g.visible = near; poleInk.visible = d < 95; let sunk = false; for (const p of poles) { const k = near && ph !== 'rest' && inTheWay(p.x, p.z, 1.3, B) ? 0 : 1; if (p.k !== k) { p.k += max(-dt * 4, min(dt * 2, k - p.k)); sunk = true; } } if (sunk) stand(); if (ph !== B.phase) { ph = B.phase; was = 0; still = false; if (ph === 'wake') bloom = -1; }
    const at = (s) => was < s && t >= s, L = LIGHT[B.stage], final = B.name === 'final', H0 = final ? B.move.hits[0] : 1;
    if (fight && d < 70) epic.mood(SKY[ph === 'grow' && t < 0.8 ? max(1, B.stage - 1) : B.stage]);
    if (fight && near && B.stage === 3 && Math.random() < dt * 5) epic.embers(H.x, H.z, { r: 20, n: 2, color: '#ffb04a', h: 2 });
    // what the ground does with him
    if (ph === 'wake') { if (was === 0 && d < 60) { const s = spotOf(B); epic.shot({ from: s(-9, 1.4, 12), to: s(-13, 2, 18), look: s(0, 8, 0), lookTo: s(0, 16.5, 0), dur: 4.3 }); }
      if (at(0.95)) { slam(B, B.x, B.z, 0.8, 9); gust = 5; } if (at(1.75)) { slam(B, B.x, B.z, 1.3, 24); epic.flash('#eaffb0', 0.5); epic.embers(B.x, B.z, { r: 14, n: 40, color: '#e2ff8a', h: 6 }); gust = 17; if (d < 60) epic.card('Treelliot', 'the Overgrown', { color: '#eaffb0', dur: 3.4 }); } }
    else if (ph === 'grow') { if (was === 0 && d < 60) { const s = spotOf(B); epic.phaseShot({ from: s(11, 1.4, 14), to: s(16, 2.2, 20), look: s(0, 9, 0), lookTo: s(0, T * 0.88, 0), dur: 2.6 }); } if (at(0.8)) { epic.surge(B.x, ground(B.x, B.z) + T * 0.68, B.z, L[0]); slam(B, B.x, B.z, 1.2, 24); epic.flash(L[0], 0.6); epic.embers(B.x, B.z, { r: 14, n: 40, color: L[0], h: 8 }); gust = 17; } } else if (final && at(H0)) gust = 24;
    else if (ph === 'dead') { if (was === 0 && d < 60) { const s = spotOf(B); epic.shot({ from: s(25, 3, 4), to: s(21, 4.5, 17), look: s(0, T * 0.55, 1), lookTo: s(0, 1.5, T * 0.55), dur: 5.6 }); } if (at(0.3)) gust = 6; if (at(3.17)) { gust = 26; bloom = 0; field.u.fade.value = 0; field.u.at.value.set(B.x + sin(B.yaw) * T * 0.75, 0, B.z + cos(B.yaw) * T * 0.75); } }
    // roots: they come up one after the other, higher with every stage, and lean in over the ring at the last
    const goal = fight ? [0, 0.66, 0.86, 1.06][ph === 'grow' && t < 0.8 ? max(1, B.stage - 1) : B.stage] : 0; let moving = false;
    for (let i = 0; i < count; i++) {
      const n = (i * 5) % count, ra = i / count * PI * 2 + 0.12, rx = H.x + sin(ra) * 29.5, rz = H.z + cos(ra) * 29.5, go = ph === 'wake' ? (t > 1.05 + n * 0.11 ? goal : 0) : ph === 'dead' ? (t > 3.4 + n * 0.14 ? 0 : inTheWay(rx, rz, 3, B) ? 0.1 : [0, 0.66, 0.86, 1.06][B.stage]) : goal && inTheWay(rx, rz, 3, B) ? 0.1 : goal, low = up[i] < 0.05;
      if (low && go > 0.1 && near) { epic.dust(rx, rz, { r: 2, power: 1.1, n: 12, color: DUST }); epic.debris(rx, rz, { r: 1.5, n: 4, power: 1, color: EARTH }); }
      const h = min(dt, 0.04); speed[i] += ((go - up[i]) * 70 - speed[i] * (go ? 9 : 14)) * h; up[i] = max(0, up[i] + speed[i] * h); if (Math.abs(go - up[i]) > 0.002 || Math.abs(speed[i]) > 0.01) moving = true;
    }
    const any = up.some((v) => v > 0.01); for (const m of [roots, groove]) m.visible = any && near; ink.visible = any && d < 110;
    if (roots.visible && (moving || !still)) {
      for (let i = 0; i < count; i++) { const a = i / count * PI * 2 + 0.12, big = 0.82 + 0.3 * abs(sin(i * 2.3)), r = 29.5, x = H.x + sin(a) * r, z = H.z + cos(a) * r, v = up[i]; o.position.set(x, ground(x, z) - (1 - min(1, v * 1.5)) * 15 * big, z); o.rotation.set(-0.2 * v * v, a, 0.12 * sin(i * 3.7), 'YXZ'); o.scale.set(big, big * (0.35 + 0.72 * v), big); o.updateMatrix(); roots.setMatrixAt(i, o.matrix); }
      roots.instanceMatrix.needsUpdate = true; still = !moving;
    }
    // light: from the ground into him while he gathers, and out again when he lets go
    const gather = ph === 'wake' ? ease((t - 0.6) / 0.6) * (1 - ease((t - 2.2) / 1)) : final && t < H0 ? ease(t / 1.6) : 0, out = final && t >= H0 ? 1 - ease((t - H0) / 0.7) : ph === 'dead' ? (1 - ease((t - 0.5) / 2)) * 0.5 : 0;
    drink += (max(gather, out, [0, 0, 0.16, 0.34][B.stage] * (fight ? 1 : 0)) - drink) * min(1, dt * 6); glow += ((fight ? 0.5 + 0.14 * B.stage : 0.1) - glow) * min(1, dt * 3);
    for (const m of [flow, light]) { const u = m.userData.u; u.t.value += dt * (gather || out ? 1.9 : 0.35 + 0.15 * B.stage); u.way.value = gather ? -1 : 1; u.warm.value.set(L[0]); u.hot.value.set(L[1]); }
    flow.userData.u.power.value = drink; flow.userData.u.charge.value = calm() ? 0 : gather * 0.25 + out * 0.4; light.userData.u.power.value = glow; light.userData.u.charge.value = calm() ? 0 : gather * 0.6; web.visible = near && drink > 0.02;
    // leaves and flowers
    const W = leavesOf.u; gust *= Math.exp(-1.15 * dt); storm += ((fight && B.stage === 3 ? 1 : 0) - storm) * min(1, dt * 1.2); W.at.value.set(B.x + (H.x - B.x) * storm, ground(B.x, B.z), B.z + (H.z - B.z) * storm); W.high.value = T * 0.95; W.wide.value = 5; W.storm.value = storm; W.burst.value += (gust - W.burst.value) * min(1, dt * 9);
    const much = !near ? 0 : ph === 'dead' ? 1 - ease((t - 6) / 4) : fight ? [0, 0.4, 0.62, 1][B.stage] : d < 90 ? 0.16 : 0; W.much.value += (much - W.much.value) * min(1, dt * 2.5); leavesOf.update(dt, B.stage);
    if (bloom >= 0) { bloom += dt; field.u.front.value = near ? bloom * 8 : 0; field.u.fade.value = ease((bloom - 40) / 4); if (bloom > 45) bloom = -1; } field.update(dt);
    // thorns
    const want = B.stage === 3 && fight && !(ph === 'grow' && t < 1.1) ? 1 : 0, before = thorns; thorns += max(-dt * 0.9, min(dt * 2.2, want - thorns)); ring.visible = thorns > 0.01 && near;
    if (ring.visible && !(thorns === before && thorns === 1 && ring.userData.set)) { ring.userData.set = thorns === 1;
      for (let i = 0; i < many; i++) { const a = i / many * PI * 2, r = RING + (i % 2 ? 0.45 : -0.45), x = H.x + sin(a) * r, z = H.z + cos(a) * r, h = (2.7 + sin(i * 5.3) * 0.9) * min(1, max(0, thorns * 1.6 - (i % 5) * 0.12)); o.position.set(x, ground(x, z) - 0.15, z); o.rotation.set(sin(i * 3.1) * 0.22, a, cos(i * 2.3) * 0.22, 'YXZ'); o.scale.set(1.25, max(0.001, h), 1.25); o.updateMatrix(); ring.setMatrixAt(i, o.matrix); } ring.instanceMatrix.needsUpdate = true; }
    was = t;
  } };
}

export const treelliot = arenaBoss({
  id: 'treelliot', r: 27, wakeNear: 11, view: [14, 5.4], wakeFor: 4.6, growFor: 2.9, deadFor: 12.6, yaw: 1.6, keep: 6, walk: [0, 3.6, 4.4, 5.2], pause: [0, 1.1, 0.8, 0.5], string: [0, 1, 2, 3], tired: [0, 0.3, 0.9, 1.3], stance: [1, 0.2, 0.18, 0.16], openFor: 6, heard: 95, beacon: '#a8d86a', mats: MATS,
  def: { name: 'Treelliot', title: 'the Overgrown', atk: 330, def: 55, radius: 1.7, height: 5, openRadius: 3, openHeight: 2.4 },
  build, pose, arena, moves, sounds,
  /** The thorns: whoever backs into them is thrown inwards. */
  always(B, dt, a) {
    B.thorn = max(0, (B.thorn || 0) - dt); const p = a.own(), dx = p.x - B.home.x, dz = p.z - B.home.z, d = hypot(dx, dz); if (B.thorn > 0 || Math.abs(d - RING) > 0.9) return;
    if (a.hurt({ type: 'circle', x: B.home.x + dx / d * (RING + 1.2), z: B.home.z + dz / d * (RING + 1.2), radius: 2.2 }, 0.45, 9)) { a.say('thorn'); B.thorn = 1.2; }
  },
  /** Upright his shins are in reach; toppled it is his head and shoulders. */
  body(B) { const d = B.phase === 'open' ? TALL[B.stage] * 0.72 : 0; return { x: B.x + sin(B.yaw) * d, z: B.z + cos(B.yaw) * d }; },
  choose(B, d) {
    const l = d > 13 ? ['stride', 'stride', B.stage > 1 ? 'plant' : 'stride'] : B.stage === 1 ? ['peck', 'sweep', 'stride'] : B.stage === 2 ? ['peck', 'sweep2', 'stride', 'plant'] : B.string > 0 ? ['peck', 'sweep2', 'stride', 'plant'] : ['peck', 'sweep2', 'stride', 'timber', 'timber', 'timber'];
    const fresh = l.filter((n) => n !== B.last); return (fresh.length ? fresh : l)[(Math.random() * (fresh.length || l.length)) | 0];
  },
  aim(B, name, q) {
    const yaw = atan2(q.x - B.x, q.z - B.z), d = hypot(q.x - B.x, q.z - B.z);
    if (name === 'peck') return [q.x, q.z];
    if (name === 'stride') { const u = sin(yaw), v = cos(yaw), at = (s, side) => keepIn(B, B.x + u * s + v * side, B.z + v * s - u * side, 2); return [...at(max(3, d * 0.5), 0.9), ...at(max(5, d), 0), ...at(max(5, d) + 6, 0.9)]; }
    if (name === 'plant') { const l = [q.x, q.z]; for (let i = 0; i < 5 + B.stage; i++) { const a = i * 2.4 + Math.random(), r = 3.5 + Math.random() * 8; l.push(...keepIn(B, q.x + sin(a) * r, q.z + cos(a) * r, 1)); } return l; }
    return [yaw];
  },
  words: { rest: 'admiring the view' },
  card: ['the Overgrown. A shy, well-mannered stick who has been growing since breakfast and cannot find the way to stop. He measures himself against painted poles and hopes that nobody notices.',
    'Hit his shins and turn his blows until he loses his balance: toppled, his head is in reach. Every third of his health he grows a mark taller, reaches further and strikes more often in a row. Below a third he fences you in with thorns and throws his whole length at you, three times over: turn it, or outlast it, and his head is stuck. Nearly beaten, he reaches for the sky: strike hard to break his focus, or parry the blow.'],
  lines: { wake: 'Treelliot unfolds, and goes on unfolding. "Oh! Do mind your head."', open: 'He topples! His head is in reach.',
    stage: [0, 0, 'Treelliot shoots up a whole mark. "Goodness. It is breezy here."', 'Far too tall now, Treelliot fences himself in. "No further. Please. I cannot hold it any longer!"'],
    fall: 'Treelliot folds up into a sprout, very relieved to be small. He will grow back in a few minutes.' },
});
