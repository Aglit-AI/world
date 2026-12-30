// worldboss/ridge.js: the spectacle of Wyndlass. index.js decides, bellows.js moves the body; this file adds what makes it great to look at:
// a crest of pipes on its back that fill with light as its lungs fill, and the ridge itself, which answers every breath.
// Stage 1: wind-carved stones rise round the ridge. Stage 2: boulders fly. Stage 3: a wall of wind closes the ring.
import { G, heightAt } from '../../../../core.js';
import * as epic from '../epic/index.js';
import { toonMat, addOutline, instancedOutline, mergeGeometries } from '../../../../rendering/toon.js';
import { THREE, part } from './clay.js';
import { horn, sap, along, veins, wind, plenty, calm, inTheWay } from './grown.js';

const { sin, cos, min, max, PI, hypot, abs } = Math, TAU = PI * 2;
const ease = (k) => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); }, ground = (x, z) => max(heightAt(x, z), 0);
/** The light in its pipes, by stage: sky, violet storm, lightning. */
const LIGHT = [null, ['#7fe0ff', '#f2fdff'], ['#a59bff', '#f6f0ff'], ['#ffe27a', '#fffdf0']];
const SKY = [null, { sun: '#e6f4ff', shade: '#6a86b8', haze: '#c4dcf0', low: '#d8ecf8', high: '#4f86c0', rim: '#c8f0ff', dark: 0.12, thick: 1.25, k: 0.7 }, { sun: '#d2d8ff', shade: '#4c5794', haze: '#96a2d0', low: '#aab4e6', high: '#38457e', rim: '#b8b4ff', dark: 0.3, thick: 1.6, k: 0.9 }, { sun: '#f0e2b0', shade: '#343c6e', haze: '#5f6c9c', low: '#8b93c0', high: '#1c2450', rim: '#ffe69a', dark: 0.44, thick: 1.9, k: 1 }];
const STONE = '#7c86a6', DUST = '#d6deee', COUNT = 11, FAR = 32.5, BOULDERS = 26;
// where the pipes stand on its back: sideways, back, length, lean outwards, thickness
const PIPES = [[0, 0.5, 4.6, 0, 0.36], [-0.95, 0.15, 4.0, -0.32, 0.32], [0.95, 0.15, 4.0, 0.32, 0.32], [-0.5, -1.2, 3.5, -0.18, 0.3], [0.5, -1.2, 3.5, 0.18, 0.3], [-1.75, -0.7, 2.9, -0.62, 0.27], [1.75, -0.7, 2.9, 0.62, 0.27]];
let W = null;

/** Once: the pipes on the body, and the ridge around it (asleep under the ground). */
export function build(scene, rig, H) {
  const crest = new THREE.Group(), wood = [], light = [], mouths = []; crest.position.set(0, 0.8, 0.1); rig.lungs.add(crest);
  for (const [x, z, l, lean, r] of PIPES) {
    const p = (k) => [x + lean * l * k * (0.6 + 0.4 * k), l * k, z - l * 0.34 * k * k]; wood.push(horn([p(0), p(0.35), p(0.7), p(1)], r * 0.62, r, { seg: 9, sides: 9, low: '#4d5f92', high: '#e6bd6e', knots: 0.05 }));
    const [mx, my, mz] = p(1); wood.push(part(new THREE.TorusGeometry(r * 1.12, r * 0.24, 6, 16), '#ffe9b4', { x: mx, y: my, z: mz, rx: PI / 2 - 0.5, ry: lean * 0.6 })); mouths.push(new THREE.Vector3(mx, my + 0.2, mz));
    light.push(along(horn([p(0.03), p(0.35), p(0.7), p(0.97)].map(([a, b, c]) => [a, b, c + r * 0.92]), r * 0.2, r * 0.3, { seg: 9, sides: 5, knots: 0 }), (a, b) => b / l));
  }
  const pipes = new THREE.Mesh(mergeGeometries(wood), rig.mat); pipes.castShadow = true; addOutline(pipes, 0.05); crest.add(pipes);
  const glow = sap({ dim: '#33406e', waves: 1 }), lit = new THREE.Mesh(veins(...light), glow); crest.add(lit);
  // crags along its sides, as if the ridge had grown over it in its sleep
  const crag = new THREE.DodecahedronGeometry(0.6, 0), rock = []; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) rock.push(part(crag, i % 2 ? '#8a93b0' : '#69739a', { x: s * (2.25 - abs(i - 2) * 0.14), y: 0.75 + (i % 2) * 0.45, z: 1.6 - i * 1.0, rx: i, ry: i * 2, rz: s * 0.6, sx: 0.8, sy: 1.5 - i * 0.12, sz: 0.9 }));
  const plates = new THREE.Mesh(mergeGeometries(rock), rig.mat); addOutline(plates, 0.05); rig.body.add(plates);

  const o = new THREE.Object3D(), copies = (g, m, n, shadow) => { const q = new THREE.InstancedMesh(g, m, n); q.frustumCulled = false; q.visible = false; q.castShadow = shadow; scene.add(q); return q; };
  // the stones: tall, bent by the wind, with a hole that sings
  const lean = [[0, -1.5, 0.3], [0, 3.6, 1.1], [0, 7.4, 0.5], [0, 10.4, -1.9], [0, 11.8, -5.4]], ring = part(new THREE.TorusGeometry(1.25, 0.5, 7, 16), '#a7b1cc', { y: 7.9, z: -0.1, rx: -0.25 });
  const stone = mergeGeometries([horn(lean, 1.7, 0.25, { seg: 11, sides: 7, low: '#5b6488', high: '#aab3cd', knots: 0.17 }), horn([[-0.6, 0, 0.6], [-1.7, 2, 0.8], [-1.8, 5, 0.1]], 0.9, 0.14, { seg: 6, sides: 6, low: '#5b6488', high: '#8d97b8', knots: 0.17 }), ring]);
  const stones = copies(stone, toonMat('#ffffff', { vertexColors: true }), COUNT, true), ink = instancedOutline(stones, 0.09, '#2c3154'); ink.visible = false; scene.add(ink);
  const boulders = copies(mergeGeometries([part(new THREE.DodecahedronGeometry(1, 0), '#7f89a8'), part(new THREE.DodecahedronGeometry(0.62, 0), '#9aa4c0', { x: 0.7, y: 0.45, z: 0.2 })]), toonMat('#ffffff', { vertexColors: true }), BOULDERS, true), bInk = instancedOutline(boulders, 0.06, '#2c3154'); bInk.visible = false; scene.add(bInk);
  // the wall of wind: bands that climb round the ring
  const band = []; for (let i = 0; i < 7; i++) { const g = new THREE.BufferGeometry(), pos = [], k = [], idx = [], n = 40, a0 = i / 7 * TAU, turn = 2.1 + 0.5 * (i % 3), y0 = 1 + (i * 3.7) % 9, w = 1.0 + (i % 3) * 0.7; for (let q = 0; q <= n; q++) { const t = q / n, a = a0 + t * turn, r = 27.5 + 2.5 * sin(i * 2 + t * 2), h = w * sin(t * PI) + 0.05, y = y0 + t * 9; pos.push(sin(a) * r, y - h, cos(a) * r, sin(a) * (r + 0.6), y + h, cos(a) * (r + 0.6)); k.push(t, t); if (q) idx.push(q * 2 - 2, q * 2 - 1, q * 2, q * 2 - 1, q * 2 + 1, q * 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(k, 1)); g.setIndex(idx); band.push(g); }
  const air = sap({ through: true, warm: '#cfe6ff', hot: '#ffffff', waves: 2 }), gale = new THREE.Mesh(veins(...band), air); gale.position.set(H.x, ground(H.x, H.z), H.z); gale.frustumCulled = false; gale.visible = false; scene.add(gale);
  const down = wind(scene, 150, [[], ['#ffffff', '#cfe6ff', '#a9e3ff'], ['#ffffff', '#c9c2ff', '#dfe7f7'], ['#fff3c0', '#c9daf2', '#ffffff']]);
  W = { H, rig, crest, pipes, plates, lit, glow, mouths, stones, ink, boulders, bInk, gale, air, down, o, up: new Float32Array(COUNT), v: new Float32Array(COUNT), still: false, lift: 0, storm: 0, gust: 0, spin: 0, ph: '', was: 0, puff: 0, light: 0.3, seq: -1, warm: new THREE.Color(), hot: new THREE.Color() };
}

const spot = (e) => { const y = ground(e.x, e.z), s = sin(e.yaw), c = cos(e.yaw); return (side, up, fwd) => ({ x: e.x + s * fwd + c * side, y: y + up, z: e.z + c * fwd - s * side }); };
const near = (e, r) => hypot(G.player.pos.x - e.x, G.player.pos.z - e.z) < r, colour = (B) => LIGHT[B.stage || 1][0], _p = new THREE.Vector3(), _q = new THREE.Vector3();
const land = (e, B, x, z, power, r) => epic.impact(x, z, { power, r, color: colour(B), stone: STONE, dusty: DUST });

/** A blow lands (index.js, strike). */
export function struck(e, B) {
  if (!W) return; const s = sin(e.yaw), c = cos(e.yaw), m = B.move;
  if (m === 'claw') { land(e, B, e.x + s * 4.6, e.z + c * 4.6, 0.6, 6); if (near(e, 14)) epic.hold(0.3); }
  else if (m === 'charge') { land(e, B, e.x + s * 3, e.z + c * 3, 0.7, 8); W.gust = 9; }
  else if (m === 'gust') { epic.kick(near(e, 30) ? 0.6 : 0.2); W.gust = 13; for (let i = 1; i < 7; i++) epic.dust(e.x + s * (4 + i * 3.4), e.z + c * (4 + i * 3.4), { r: 1.4, power: 0.7 + i * 0.05, n: 7, color: DUST }); epic.ring(e.x + s * 6, e.z + c * 6, { r: 6, dur: 0.4, color: colour(B) }); epic.cracks(e.x + s * 12, e.z + c * 12, { r: 4, dur: 4, color: colour(B) }); }
  else if (m === 'stomp') { land(e, B, e.x, e.z, 1, 12); if (near(e, 18)) epic.hold(0.5); }
  else if (m === 'rocks') B.rocks.forEach((q, i) => { if (!i) land(e, B, q.x, q.z, 0.75, 6); else { epic.ring(q.x, q.z, { r: 4, dur: 0.4, color: colour(B) }); epic.dust(q.x, q.z, { r: 1.4, power: 0.8, n: 9, color: DUST }); epic.debris(q.x, q.z, { r: 1, n: 5, power: 0.9, color: STONE }); } });
  else if (m === 'gale') { epic.ring(e.x, e.z, { r: 11, dur: 0.45, color: colour(B) }); epic.dust(e.x, e.z, { r: 6, power: 1, n: 16, color: DUST }); epic.kick(near(e, 20) ? 0.4 : 0.1); W.gust = 8; }
  else if (m === 'storm') { land(e, B, e.x, e.z, 1.5, 24); epic.flash('#fff6d0', 0.8); if (near(e, 45)) epic.hold(1.3); W.gust = 26; for (let i = 0; i < 5; i++) epic.cracks(e.x + sin(i * 1.26) * 10, e.z + cos(i * 1.26) * 10, { r: 5, dur: 8, color: colour(B), wait: 0.08 }); }
}
/** Its lung bursts, or its great breath goes the wrong way. */
export function burst(e, B) { if (!W) return; land(e, B, e.x, e.z, 1.1, 13); epic.sparks(e.x, e.y + 6, e.z, { n: 40, power: 1.6, color: '#ffb0d4' }); epic.flash('#ffd0e4', 0.45); W.gust = 14; if (near(e, 40)) epic.hold(0.8); }

/** Every frame, after bellows.js has posed the body. m: the blow as it really runs, or null. */
export function live(e, B, m, dt) {
  if (!W || !(dt > 0)) return;
  const { H, rig, o } = W, ph = B.phase, t = ph === 'dead' ? B.deadT : B.t, d = hypot(G.player.pos.x - e.x, G.player.pos.z - e.z), close = d < 230, see = d < 60, fight = ph !== 'rest' && ph !== 'home' && ph !== 'dead', st = B.stage || 1, L = LIGHT[st], S = spot(e);
  if (W.ph !== ph || W.of !== st) { if (W.ph !== ph) W.was = 0; W.ph = ph; W.of = st; W.still = false; }
  const at = (s) => W.was < s && t >= s, first = W.was === 0;
  if (fight && d < 75) epic.mood(SKY[st]);

  // ---- what it does when it wakes, when it grows angrier, and at the end
  if (ph === 'roar' && B.fresh) {
    if (first && see) { epic.shot({ from: S(-8, 1.5, 13), to: S(-12, 2.6, 21), look: S(0, 3, 0), lookTo: S(0, 7.2, 0), dur: 4 }); }
    if (at(0.35)) { land(e, B, e.x, e.z, 0.7, 9); W.gust = 6; } if (at(1.5)) { land(e, B, e.x, e.z, 1.3, 26); epic.flash('#dff4ff', 0.5); epic.embers(e.x, e.z, { r: 12, n: 34, color: L[0], h: 5 }); W.gust = 20; if (see) epic.card('Wyndlass', 'the Ridge Bellows', { color: '#dff4ff', dur: 3 }); }
  } else if (ph === 'roar') {
    if (first && see) epic.phaseShot({ from: S(9, 1.5, 12), to: S(13, 2.4, 17), look: S(0, 4, 0), lookTo: S(0, 7.5, 0), dur: 2.3 });
    if (at(0.45)) { epic.surge(e.x, e.y + 7, e.z, L[0]); land(e, B, e.x, e.z, 1.2, 26); epic.flash(L[0], 0.6); epic.embers(e.x, e.z, { r: 12, n: 34, color: L[0], h: 5 }); W.gust = 20; }
  } else if (ph === 'dead') {
    if (first && see) epic.shot({ from: S(15, 2, 11), to: S(19, 5, 15), look: S(0, 4, 0), lookTo: S(0, 6, 0), dur: 5.6 });
    if (at(0.98)) land(e, B, e.x + sin(e.yaw) * 2, e.z + cos(e.yaw) * 2, 0.8, 9); if (at(2.7)) { land(e, B, e.x, e.z, 1.4, 22); epic.flash('#eaf8ff', 0.6); if (see) epic.hold(0.9); W.gust = 12; }
    if (at(4.4)) { W.gust = 30; epic.ring(e.x, e.z, { r: 26, dur: 1.4, color: '#dff4ff' }); epic.embers(e.x, e.z, { r: 8, n: 40, color: '#dff4ff', h: 5, rise: 6 }); }
  }

  // ---- the pipes: they grow with every stage, fill before a blow and let go with it
  const wound = ph === 'windup' && m ? ease(t / m.windup) : 0, letGo = ph === 'active' ? 1 : 0, last = B.move === 'storm' && ph === 'windup' ? wound : 0, broke = B.broke, soft = calm() ? 0.55 : 1;
  const tall = ph === 'rest' ? 0.5 : ph === 'dead' ? 0.5 + 0.5 * (1 - ease((t - 1) / 2)) : ph === 'roar' && B.fresh && t < 1.4 ? 0.5 : 0.82 + 0.16 * st; W.tall = (W.tall || 0.5) + (tall - (W.tall || 0.5)) * min(1, dt * 7);
  W.crest.scale.set(0.9 + 0.1 * W.tall, W.tall * (1 + 0.1 * wound - 0.08 * letGo), 0.9 + 0.1 * W.tall); W.crest.rotation.x = -0.12 * wound + 0.16 * letGo + sin(B.breath + t * 1.1) * 0.015; if (broke) W.crest.rotation.z = 0.16; else W.crest.rotation.z = 0;
  const want = ph === 'rest' ? 0.18 : ph === 'dead' ? max(0, 1 - t / 3.4) : ph === 'stagger' ? 0.2 : ph === 'roar' ? 1 : 0.45 + 0.13 * st; W.light += (want - W.light) * min(1, dt * 5);
  { const u = W.glow.userData.u; u.t.value += dt * (0.35 + 0.25 * st + 1.6 * wound); u.power.value = W.light; u.charge.value = soft * max(wound * 0.85, last, letGo, ph === 'roar' ? 0.7 : 0); u.warm.value.lerp(W.warm.set(L[0]), min(1, dt * 4)); u.hot.value.lerp(W.hot.set(L[1]), min(1, dt * 4)); W.lit.visible = !(rig.mat.transparent && rig.mat.opacity < 0.9); }
  if (see) {
    // the air it draws in, and the steam it lets go
    rig.head.updateWorldMatrix(true, false); _p.set(0, -0.12, 3.6).applyMatrix4(rig.head.matrixWorld); const id = 'wyndlass';
    if (wound > 0.04) {
      if (B.move === 'claw' || B.move === 'charge') { const g = rig.legs[B.seq % 2]; g.updateWorldMatrix(true, false); _q.set(0, -2.1, 1).applyMatrix4(g.matrixWorld); epic.glow(id, _q.x, _q.y, _q.z, wound * 0.8, { color: L[0], r: 2.4 }); }
      else if (B.move === 'stomp' || B.move === 'gale') epic.glow(id, e.x, e.y + 5, e.z, wound * 0.6, { color: L[0], r: 4.5 }); else epic.glow(id, _p.x, _p.y, _p.z, wound, { color: L[0], r: last ? 6 : 3 });
    }
    if ((ph === 'active' || ph === 'recover' && t < 0.12) && (B.move === 'claw' || B.move === 'charge')) { const g = rig.legs[B.seq % 2]; g.updateWorldMatrix(true, false); _p.set(-1, -2.1, 1.2).applyMatrix4(g.matrixWorld); _q.set(1, -2.1, 1.2).applyMatrix4(g.matrixWorld); epic.trail(id, _p.x, _p.y, _p.z, _q.x, _q.y, _q.z, { color: L[0], life: 0.3 }); }
    if (B.move === 'gale' && ph === 'active') { rig.tail.updateWorldMatrix(true, false); _p.set(0, 0.2, -1).applyMatrix4(rig.tail.matrixWorld); _q.set(0, 0.6, -5).applyMatrix4(rig.tail.matrixWorld); epic.trail(id + 't', _p.x, _p.y, _p.z, _q.x, _q.y, _q.z, { color: L[1], life: 0.4 }); }
    W.puff -= dt; if (W.puff <= 0 && (letGo || ph === 'roar' && t > 0.4 && t < 2.6 || last > 0.3)) { W.puff = 0.09; const q = W.mouths[(Math.random() * W.mouths.length) | 0]; W.crest.updateWorldMatrix(true, false); _p.copy(q).applyMatrix4(W.crest.matrixWorld); epic.sparks(_p.x, _p.y, _p.z, { n: 5, power: 0.9, color: L[0], dy: 1 }); }
  }

  // ---- the ridge
  const goal = fight ? (ph === 'roar' && B.fresh && t < 1.5 ? 0 : 0.7 + 0.15 * st) : 0, h = min(dt, 0.04); let moving = false, any = false;
  for (let i = 0; i < COUNT; i++) {
    const a = i / COUNT * TAU + 0.2, x = H.x + sin(a) * FAR, z = H.z + cos(a) * FAR, n = (i * 4) % COUNT, on = ph === 'roar' && B.fresh ? (t > 1.5 + n * 0.1 ? goal : 0) : ph === 'dead' ? (t > 4.6 + n * 0.12 ? 0 : 0.9) : goal, go = on && inTheWay(x, z, 3.2, e) ? 0.1 : on;
    if (W.up[i] < 0.04 && go > 0.08 && close) { epic.dust(x, z, { r: 2.2, power: 1.1, n: 12, color: DUST }); epic.debris(x, z, { r: 1.6, n: 4, power: 1, color: STONE }); }
    W.v[i] += ((go - W.up[i]) * 65 - W.v[i] * (go ? 9 : 14)) * h; W.up[i] = max(0, W.up[i] + W.v[i] * h); if (abs(go - W.up[i]) > 0.002 || abs(W.v[i]) > 0.01) moving = true; if (W.up[i] > 0.01) any = true;
  }
  W.stones.visible = any && close; W.ink.visible = any && d < 110;
  if (W.stones.visible && (moving || !W.still)) {
    for (let i = 0; i < COUNT; i++) { const a = i / COUNT * TAU + 0.2, big = 0.8 + 0.32 * abs(sin(i * 2.7)), x = H.x + sin(a) * FAR, z = H.z + cos(a) * FAR, v = W.up[i]; o.position.set(x, ground(x, z) - (1 - min(1, v * 1.5)) * 12.5 * big, z); o.rotation.set(-0.1 * v, a + sin(i * 4.1) * 0.35, 0.08 * sin(i * 3.1), 'YXZ'); o.scale.set(big, big * (0.35 + 0.65 * v), big); o.updateMatrix(); W.stones.setMatrixAt(i, o.matrix); }
    W.stones.instanceMatrix.needsUpdate = true; W.still = !moving;
  }
  // boulders in the air: its breath draws them in, and its blow flings them out
  W.lift += ((fight && st > 1 && !(ph === 'roar' && t < 0.45) ? (st > 2 ? 1 : 0.7) : 0) - W.lift) * min(1, dt * 1.6); W.boulders.visible = W.lift > 0.02 && close; W.bInk.visible = W.boulders.visible && d < 95;
  if (W.boulders.visible) {
    const n = Math.round(BOULDERS * W.lift * max(0.45, plenty())); W.boulders.count = W.bInk.count = n; W.spin += dt * (0.16 + 0.1 * st + 0.5 * last + W.gust * 0.02); W.pull = (W.pull || 0) + ((last ? -9 * last : 0) + W.gust * 0.35 - (W.pull || 0)) * min(1, dt * 4);
    for (let i = 0; i < n; i++) { const s1 = abs(sin(i * 5.7)), s2 = abs(sin(i * 2.3 + 1)), a = i * 2.4 + W.spin * (0.7 + 0.6 * s1), r = 24 + 11 * s2 + W.pull, x = H.x + sin(a) * r, z = H.z + cos(a) * r; o.position.set(x, ground(x, z) + (4.5 + 11 * s1) * W.lift + sin(W.spin * 3 + i) * 0.6, z); o.rotation.set(W.spin * (1 + s1) + i, W.spin * 1.4, i, 'XYZ'); o.scale.setScalar((0.55 + 1.1 * s2 * s1 + 0.3) * min(1, W.lift * 1.6)); o.updateMatrix(); W.boulders.setMatrixAt(i, o.matrix); }
    W.boulders.instanceMatrix.needsUpdate = true;
  }
  // the wall of wind, and feathers and flakes on it
  W.storm += ((fight && st > 2 && !(ph === 'roar' && t < 0.45) ? 1 : 0) - W.storm) * min(1, dt * 1.3); const blowing = max(W.storm, last * 0.8, ph === 'dead' ? ease((t - 4.2) / 0.5) * (1 - ease((t - 5.8) / 1.4)) : 0);
  W.gale.visible = blowing > 0.03 && close; W.gale.rotation.y -= dt * (0.7 + 1.5 * last); W.gale.scale.set(1 - 0.25 * last, 1, 1 - 0.25 * last); { const u = W.air.userData.u; u.t.value += dt * 0.7; u.power.value = blowing * 0.62; u.charge.value = 0; u.warm.value.set(st > 2 ? '#cbd3f4' : '#cfe6ff'); }
  W.gust *= Math.exp(-1.2 * dt); const w = W.down.u; w.at.value.set(e.x + (H.x - e.x) * W.storm, ground(e.x, e.z), e.z + (H.z - e.z) * W.storm); w.high.value = 12; w.wide.value = 7; w.storm.value = W.storm; w.burst.value += (W.gust - w.burst.value) * min(1, dt * 9); w.much.value += ((!close ? 0 : fight ? 0.3 + 0.23 * st : ph === 'dead' ? 1 - ease((t - 6) / 1.6) : 0) - w.much.value) * min(1, dt * 2.5); W.down.update(dt, st);
  W.was = t > 0 ? t : 1e-4;
}
/** It is gone, or far away: nothing of it stays. */
export function hide() { if (!W) return; for (const m of [W.stones, W.ink, W.boulders, W.bInk, W.gale]) m.visible = false; W.up.fill(0); W.v.fill(0); W.lift = W.storm = 0; W.down.u.much.value = 0; W.down.update(0.01, 1); W.ph = ''; }
