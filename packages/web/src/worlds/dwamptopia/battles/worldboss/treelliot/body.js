// Treelliot's body: a spire of dark twisted wood on two stilts, taller than any tree, with a long pale face on top. Light climbs through
// the grooves of every limb, faster the angrier he is, and gathers in the arm that is about to strike. His crown shows how far he has
// overgrown: green, then in blossom, then burning autumn. Limbs are drawn between two points, so he can step, reach and grow.
import { G } from '../../../../../core.js';
import { spawn } from '../../../../../rendering/fx.js';
import { toonMat } from '../../../../../rendering/toon.js';
import * as epic from '../../epic/index.js';
import { THREE, part, oval, turned, grade, paint, group, solid, eyes, mouth, shade } from '../clay.js';
import { horn, sap, vein, veins, along, leafShape, plenty, calm } from '../grown.js';
import { ease, clamp01, ground, turnTo } from '../arena.js';

const PALE = '#ffe9bf', BARK = '#8d5b46', DARK = '#452c3a', WOOD = '#b98358', DEEP = '#6e4540', CORAL = '#ff5f4a', TEAL = '#2fb3a4', LEAF = '#8fd14c', LEAF2 = '#58a83c';
export const TALL = [0, 18, 21.5, 25];                 // metres, by stage: he grows a mark taller each time
/** What the crown and the light look like in each stage. */
const CROWN = [null, ['#ffffff', '#a6e04e', '#4f9e45', '#7cc84a'], ['#ffffff', '#ff9ec4', '#ffd3e2', '#f26f9f'], ['#ffffff', '#ff8a2e', '#ffd23f', '#e8402f']];
export const LIGHT = [null, ['#c8f05a', '#fbffd8'], ['#ff9ccb', '#fff4fa'], ['#ff7a24', '#fff3b8']];
const { sin, cos, min, max, abs, PI, hypot, atan2 } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const rod = new THREE.CylinderGeometry(1, 1, 1, 10, 1); rod.translate(0, 0.5, 0);

/** A limb of length 1: twisted wood with two bands of paint, and in its grooves the light. */
function limb(parent, mat, light, r0, r1, marks) {
  const g = horn([[0, 0, 0], [r0 * 0.25, 0.33, 0], [-r1 * 0.25, 0.66, 0.02], [0, 1, 0]], r0, r1, { seg: 9, sides: 9, low: DARK, high: BARK, knots: 0.1 }), list = [g];
  for (const [y, c] of marks) { const r = (r0 + (r1 - r0) * y) * 1.2; list.push(part(rod, c, { y: y - 0.02, sx: r, sy: 0.04, sz: r })); }
  const m = solid(parent, mat, list, 0.07), l = new THREE.Mesh(veins(vein(r0 * 1.02, r1 * 1.02, 1.1, 0, r0 * 0.17), vein(r0 * 1.02, r1 * 1.02, 1.1, PI * 0.9, r0 * 0.13)), light); m.add(l); return m;
}
const leaf = (c, x, y, z, len, rz, rx = 0) => { const g = new THREE.SphereGeometry(1, 10, 8); g.translate(0, 1, 0); return part(g, c, { x, y, z, rz, rx, sx: len * 0.2, sy: len * 0.5, sz: len * 0.07 }); };
/** Leaves let the light through: they never go quite dark. */
const LEAFY = toonMat('#ffffff', { side: THREE.DoubleSide, unique: true }), inner = LEAFY.onBeforeCompile;
LEAFY.onBeforeCompile = function (s, r) { if (inner) inner.call(this, s, r); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.38;'); };
{ const key = LEAFY.customProgramCacheKey ? LEAFY.customProgramCacheKey() : ''; LEAFY.customProgramCacheKey = () => key + 'leafy'; }
/** Many leaves in one mesh, sitting where `at(i)` says: [x, y, z, size]. Their colours change with the stage. */
function leaves(parent, many, at, size = 1) {
  const m = new THREE.InstancedMesh(leafShape(0.34), LEAFY, many), o = new THREE.Object3D(); o.rotation.order = 'YXZ'; let x = 11; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < many; i++) { const [a, b, c, s = 1] = at(i, rnd); o.position.set(a, b, c); o.rotation.set(0.5 + rnd() * 1.9, rnd() * PI * 2, rnd() - 0.5); o.scale.setScalar(size * s * (0.75 + rnd() * 0.6)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
  m.castShadow = true; m.frustumCulled = false; parent.add(m); const c = new THREE.Color(); let was = 0;
  return { m, paint(stage) { m.count = Math.round(many * max(0.45, plenty())); if (stage === was) return; was = stage; for (let i = 0; i < many; i++) m.setColorAt(i, c.set(CROWN[stage][1 + i % 3])); m.instanceColor.needsUpdate = true; } };
}

export function build(scene) {
  const root = new THREE.Group(), tip = group(root), mat = paint('#ffd9a0'), face = paint(); root.name = 'Treelliot';
  const light = { body: sap(), arms: [sap(), sap()], face: sap({ dim: '#d8b487' }) }, marks = [[0.3, CORAL], [0.62, TEAL]], legs = [], arms = [];
  const toe = (a, len, r) => { const g = horn([[0, 0.55, 0], [0, 0.6, len * 0.35], [0, 0.18, len * 0.75], [0, -0.22, len]], r, 0.04, { seg: 7, sides: 7, low: BARK, high: DARK }); g.rotateY(a); return g; };
  const finger = (a, len, i) => { const g = horn([[0, 0.05, 0], [0, -len * 0.4, 0.22], [0, -len * 0.75, 0.05], [0, -len, -0.38]], 0.17, 0.03, { seg: 7, sides: 7, low: i % 2 ? WOOD : BARK, high: DARK }); g.rotateZ(a); g.translate(sin(a) * 0.3, -0.1, 0); return g; };
  for (const s of [-1, 1]) {
    const foot = group(tip), knee = group(tip), hand = group(tip), elbow = group(tip);
    solid(foot, mat, [oval(BARK, 0, 0.5, 0, 0.55, 0.5, 0.55), toe(0, 2.1, 0.36), toe(0.95, 1.7, 0.3), toe(-0.95, 1.7, 0.3), toe(2.2, 1.3, 0.28), toe(-2.2, 1.3, 0.28)], 0.07);
    solid(knee, mat, [oval(BARK, 0, 0, 0, 0.46, 0.5, 0.46), horn([[0, 0, 0.2], [0, 0.35, 0.7], [0, 0.95, 0.85]], 0.2, 0.03, { seg: 5, sides: 6, low: BARK, high: DARK })], 0.06);
    solid(elbow, mat, [oval(BARK, 0, 0, 0, 0.34), horn([[0, 0, -0.1], [0, 0.4, -0.5], [0, 1.0, -0.55]], 0.16, 0.03, { seg: 5, sides: 6, low: BARK, high: DARK })], 0.06);
    solid(hand, mat, [oval(BARK, 0, 0, 0, 0.52, 0.56, 0.4), ...[-0.62, -0.2, 0.22, 0.64].map((a, i) => finger(a, 2.25 - abs(i - 1.5) * 0.3, i)), finger(s * 1.35, 1.25, 1)], 0.06);
    const tuft = leaves(elbow, 16, (i, q) => [(q() - 0.5) * 0.7, 0.1 + q() * 0.3, (q() - 0.5) * 0.7], 0.85);
    legs.push({ s, foot, knee, shin: limb(tip, mat, light.body, 0.36, 0.24, marks), thigh: limb(tip, mat, light.body, 0.25, 0.33, [[0.5, TEAL]]), at: V(s * 1.6, 0, 0), w: V(), from: V(), to: V(), u: 1, lift: 0, peek: 0, s0: [0, 0] });
    arms.push({ s, v: V(), off: V(), blow: false, hand, elbow, tuft, light: light.arms[s < 0 ? 0 : 1], fore: limb(tip, mat, light.arms[s < 0 ? 0 : 1], 0.26, 0.2, marks), upper: limb(tip, mat, light.arms[s < 0 ? 0 : 1], 0.2, 0.27, [[0.5, CORAL]]), at: V(s * 2.6, 6, 1) });
  }
  const trunk = limb(tip, mat, light.body, 0.36, 0.46, [[0.2, TEAL], [0.45, CORAL], [0.7, TEAL]]), neck = limb(tip, mat, light.body, 0.3, 0.26, []);
  const hips = group(tip), chest = group(tip), head = group(tip), hat = group(head);
  solid(hips, mat, [oval(BARK, 0, 0, 0, 0.8, 0.5, 0.55), horn([[0, 0, 0], [0.5, -0.5, 0.3], [0.55, -1.4, 0.35]], 0.2, 0.03, { seg: 5, sides: 6, low: BARK, high: DARK }), horn([[0, 0, 0], [-0.4, -0.5, -0.3], [-0.6, -1.7, -0.3]], 0.2, 0.03, { seg: 5, sides: 6, low: BARK, high: DARK })], 0.06);
  // shoulders: a yoke of old boughs that reach up past his neck
  const bough = (pts, r) => horn(pts, r, 0.04, { seg: 9, sides: 7, low: BARK, high: DARK });
  solid(chest, mat, [oval(BARK, 0, 0, 0, 1.25, 0.42, 0.5), ...[-1, 1].flatMap((s) => [bough([[s * 0.5, 0.1, -0.1], [s * 1.5, 0.5, -0.4], [s * 2.0, 1.4, -0.6], [s * 1.8, 2.5, -0.5]], 0.27), bough([[s * 1.3, 0.35, -0.3], [s * 2.2, 0.6, -0.5], [s * 2.9, 1.3, -0.6]], 0.16)])], 0.06);
  const mantle = leaves(chest, 90, (i, q) => { const s = i % 2 ? 1 : -1, k = q(); return [s * (0.5 + k * 1.9), 0.25 + sin(k * PI) * 0.35 + q() * 0.35, -0.35 + (q() - 0.5) * 0.9]; }, 1.15);
  // a cloak of hanging roots and leaves, in three pieces that swing one after the other
  const cloak = []; for (let i = 0; i < 3; i++) { const g = group(chest, (i - 1) * 0.85, -0.05, -0.45); solid(g, mat, [0, 1, 2].map((k) => horn([[(k - 1) * 0.3, 0, 0], [(k - 1) * 0.42, -1.2, -0.25], [(k - 1) * 0.3, -2.7 - (k % 2) * 0.9, -0.1]], 0.1, 0.02, { seg: 6, sides: 5, low: DEEP, high: DARK })), 0); g.userData.leaves = (leaves(g, 26, (q, z) => { const k = z(); return [(z() - 0.5) * 0.9, -k * 3, -0.2 * sin(k * PI)]; }, 0.7)); cloak.push(g); }

  // the head: the end of the stick itself, a tall post with a pale carved face, cut off at a slant so that his rings show
  const post = turned([[0, -0.42], [0.5, -0.36], [0.74, 0], [0.8, 0.9], [0.76, 2.1], [0.8, 2.86], [0.72, 2.98], [0, 3]], 30), pp = post.attributes.position, pc = new Float32Array(pp.count * 3), c0 = new THREE.Color(BARK), c1 = new THREE.Color(PALE), cq = new THREE.Color();
  const slant = (x, y) => y + (y > 1.9 ? (y - 1.9) * x * 0.62 : 0);
  for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), k = y > 2.97 ? 1 : clamp01((pp.getZ(i) - 0.18) * 4) * clamp01((2.62 - y) * 5) * clamp01((y + 0.2) * 5); cq.copy(c0).lerp(c1, k).toArray(pc, i * 3); pp.setY(i, slant(x, y)); }
  post.setAttribute('color', new THREE.BufferAttribute(pc, 3)); post.computeVertexNormals();
  solid(head, mat, [post, ...[-1, 1].map((s) => horn([[s * 0.6, 0.1, -0.2], [s * 0.95, 0.9, -0.1], [s * 0.86, 2.2, 0]], 0.16, 0.05, { seg: 6, sides: 6, low: DARK, high: BARK }))], 0.05);
  const cut = group(head, 0, 3.0, 0); cut.rotation.z = Math.atan(0.68); solid(cut, face, [0.62, 0.42, 0.2].map((q) => part(new THREE.TorusGeometry(q, 0.035, 5, 26), DEEP, { rx: PI / 2, y: 0.03, sx: 1.18 })), 0);
  const look = eyes(head, face, { x: 0.36, y: 1.42, z: 0.68, r: 0.27, tall: 1.5, turn: 0.42, brow: DARK, heavy: 0.34 }), say = mouth(head, face, 0.5, 0.78, 0.22);
  // cracks in the mask, that shine when he can no longer hold it in
  const crack = (pts, r) => along(horn(pts, r, 0.012, { seg: 8, sides: 4, knots: 0.3 }), (x, y) => clamp01(y / 2.6)), cracks = new THREE.Mesh(veins(crack([[0.62, 0.05, 0.48], [0.5, 0.45, 0.62], [0.63, 0.75, 0.5], [0.55, 1.05, 0.58]], 0.035), crack([[-0.66, 2.5, 0.42], [-0.45, 2.1, 0.62], [-0.55, 1.95, 0.54]], 0.035), crack([[0.12, 2.6, 0.74], [0.02, 2.25, 0.77], [0.14, 2.0, 0.76], [0.06, 1.75, 0.77]], 0.035), crack([[-0.7, 0.2, 0.36], [-0.6, 0.6, 0.52], [-0.7, 0.85, 0.42]], 0.03)), light.face); cracks.visible = false; head.add(cracks);
  solid(head, face, [oval('#f2a08c', -0.55, 0.86, 0.56, 0.15, 0.09, 0.06, { ry: -0.75 }), oval('#f2a08c', 0.55, 0.86, 0.56, 0.15, 0.09, 0.06, { ry: 0.75 })], 0);
  // the crown: boughs that have forgotten to stop, and all their leaves
  const tips = [[-2.6, 2.9, -0.2], [-1.3, 4.1, 0.3], [0.3, 4.7, -0.3], [1.7, 4.0, 0.2], [2.9, 2.7, -0.2], [0.2, 3.1, -1.8]], twigs = tips.map(([x, y, z]) => bough([[x * 0.12, 0, z * 0.1], [x * 0.3, y * 0.42, z * 0.4], [x * 0.85, y * 0.68, z * 0.7], [x, y, z]], 0.19));
  hat.position.set(0, 2.75, -0.1); solid(hat, mat, twigs, 0.05);
  const crown = leaves(hat, 260, (i, q) => { const t = tips[i % 6], k = 0.5 + q() * 0.55, r = 0.95 * Math.sqrt(q()), a = q() * PI * 2, h = (q() - 0.4) * 1.2; return [t[0] * k + cos(a) * r, t[1] * (0.45 + 0.55 * k) + h, t[2] * k + sin(a) * r]; }, 1.05);
  // a scarf, because it is windy up there
  const scarf = group(tip), tail = []; solid(scarf, mat, [part(new THREE.TorusGeometry(0.56, 0.32, 8, 18), CORAL, { rx: PI / 2 })], 0.05);
  let at = group(scarf, 0.4, -0.05, -0.6);
  for (let i = 0; i < 9; i++) { solid(at, mat, [part(new THREE.SphereGeometry(1, 10, 8), i % 2 ? '#ffdf9a' : CORAL, { z: -0.62, sx: 0.46 + i * 0.05, sy: 0.1, sz: 0.8 })], i > 6 ? 0.04 : 0); tail.push(at); at = group(at, 0, 0, -1.2); }
  // what is left when he folds up: a peg of himself, no taller than your knee, with his own face and his sprig
  const sprig = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -0.1, 0], [-0.1, 0.9, 0], [-0.7, 1.7, 0.1], [-1.5, 1.8, 0.2]].map((q) => V(...q))), 14, 0.07, 7);
  const sprout = group(root), bud = group(sprout), sm = paint();
  solid(bud, sm, [part(post, null, { s: 0.36, y: 0.14 })], 0.022); solid(bud, sm, [part(sprig, LEAF2, { s: 0.42, x: -0.1, y: 1.12 }), leaf(LEAF, -0.7, 1.86, 0.08, 0.75, 1.9), leaf(LEAF, -0.4, 1.83, 0.04, 0.6, 0.1), part(new THREE.TorusGeometry(0.27, 0.06, 6, 18), CORAL, { rx: PI / 2, y: 0.12 })], 0.018);
  const budLook = eyes(bud, sm, { x: 0.13, y: 0.66, z: 0.25, r: 0.095, tall: 1.5, turn: 0.42, brow: DEEP }); mouth(bud, sm, 0.34, 0.285, 0.08)(0); sprout.visible = false;
  // shoots that burst from the ground where he plants his hands
  const shoots = []; for (let i = 0; i < 10; i++) { const g = new THREE.Group(); solid(g, mat, [0, 1, 2, 3].map((k) => { const a = k * 1.7, w = min(1, k); return horn([[cos(a) * 0.3 * w, -0.6, sin(a) * 0.3 * w], [cos(a) * 0.9 * w, 1.2, sin(a) * 0.9 * w], [cos(a) * 0.5 * w, 3.7 - k * 0.55, sin(a) * 0.5 * w]], 0.3, 0.03, { seg: 6, sides: 6, low: DARK, high: k % 2 ? WOOD : CORAL }); }), 0.05); g.visible = false; scene.add(g); shoots.push(g); }
  const shadows = [shade(root, 1.6), shade(root, 1.6)];
  // small parts throw no shadow of their own: nobody sees it, and each would be drawn once more
  for (const g of [...tail, ...cloak, hips, scarf, ...legs.map((q) => q.knee), ...arms.map((q) => q.elbow)]) g.traverse((o) => { o.castShadow = false; }); mantle.m.castShadow = false;
  scene.add(root);
  return { root, tip, mat, face, light, cracks, crown, mantle, cloak, legs, arms, trunk, neck, hips, chest, head, hat, look, say, scarf, tail, sprout, bud, budLook, shoots, shadows, tall: TALL[1], vel: 0, down: 0, gait: 0, lean: 0, side: 0, crouch: 0, hf: 0, headX: 0.3, headY: 0, open: 1, cross: 0, yaw: null, seq: -1, hit: 0, jolt: 0, kick: 0, dv: 0, lv: 0, lay: false, glow: 0, beat: 0, full: 1, look1: new THREE.Color(), hot1: new THREE.Color() };
}

const _d = V(), _k = V(), _q = new THREE.Quaternion(), _hip = V(), _chest = V(), _neck = V(), _a = V(), _t = V();
function stretch(m, a, b) { _d.subVectors(b, a); const l = _d.length() || 0.001; m.position.copy(a); m.quaternion.setFromUnitVectors(UP, _d.multiplyScalar(1 / l)); m.scale.y = l; }
/** Two sticks from a to b with a joint that bends towards (bx, by, bz). */
function bend(a, b, len, bx, by, bz, lower, upper, joint) {
  const d = a.distanceTo(b), out = Math.sqrt(max(0, len * len - d * d / 4)); _k.addVectors(a, b).multiplyScalar(0.5);
  _k.x += bx * out; _k.y += by * out; _k.z += bz * out; joint.position.copy(_k); stretch(upper, _k, a); stretch(lower, b, _k);
}
/** A spring without overshoot: it keeps its speed when the goal changes, so no limb ever jumps. o[k] the place, o[v] the speed. */
function spring(o, k, v, goal, w, dt) { const n = Math.ceil(dt * w / 0.3) || 1, h = dt / n; for (let i = 0; i < n; i++) { o[v] += ((goal - o[k]) * w * w - 2 * w * o[v]) * h; o[k] += o[v] * h; } }
const whip = (k) => Math.pow(k, 2.3);                    // a blow starts slowly and is fastest where it lands
const _s = { p: 0, v: 0 }, _g = V(), HIT = 0.32;                             // seconds from the top of a blow to its contact
const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));

export function pose(R, B, e, dt) {
  const t = B.t, ph = B.phase, mv = B.name, c = B.clock, T0 = TALL[B.stage];
  // he turns on his feet; lying down he cannot turn at all
  if (R.yaw === null || ph === 'rest') R.yaw = B.yaw; else if (R.down < 0.15) R.yaw = turnTo(R.yaw, B.yaw, dt * (ph === 'move' ? 6 : 3.5));
  const yaw = R.yaw, sy = sin(yaw), cy = cos(yaw);
  // growing springs past the mark and settles
  R.vel += ((ph === 'grow' && t < 0.8 ? T0 - 6 : ph === 'wake' && t > 0.55 && t < 1.75 ? T0 - 3 : T0) - R.tall) * 60 * dt; R.vel *= Math.exp(-7 * dt); R.tall += R.vel * dt; const T = R.tall;
  const toLocal = (x, y, z, out) => { const dx = x - B.x, dz = z - B.z; return out.set(dx * cy - dz * sy, y, dx * sy + dz * cy); };
  R.root.position.set(B.x, e.y, B.z); R.root.rotation.y = yaw;
  R.hf = max(e.hitFlash || 0, R.hf - dt * 6); e.hitFlash = max(0, (e.hitFlash || 0) - dt * 6); R.mat.emissiveIntensity = R.hf * 0.35 + B.flash * 0.3;

  if (R.seq !== B.seq) { R.seq = B.seq; R.hit = 0; for (const g of R.legs) { g.s0[0] = g.w.x; g.s0[1] = g.w.z; } }
  if (ph === 'move' && B.hit > R.hit) { R.hit = B.hit; R.jolt = 1; } R.jolt *= Math.exp(-8 * dt); R.kick *= Math.exp(-4.5 * dt);           // the blow goes through all of him

  // ---- what he is doing: lean, crouch, where hands and head go
  const loose = 1 - B.stance, idle = ph === 'rest' || ph === 'home', cycle = c % 18, near = B.look && idle && hypot(B.look.x - B.x, B.look.z - B.z) < 42;
  let lean = 0.05, side = sin(c * 1.3) * (0.025 + 0.02 * B.stage) + sin(c * 2.7) * 0.13 * loose, crouch = 0.03 + 0.02 * sin(c * 1.6), down = 0, open = 1, cross = 0, worry = 0, talk = 0, smile = 1, rate = 7, hx = 0.35, hy = 0;
  // in a fight he bends down over you: his face has to be where you can see it
  const stoop = ph === 'chase' || ph === 'recover' || (ph === 'move' && mv !== 'timber' && mv !== 'final') ? 1 : 0; if (stoop) { lean = 0.42 + 0.1 * B.stage; crouch = 0.1 + 0.05 * B.stage + 0.02 * sin(c * 1.6); }
  const L = R.arms[0], Q = R.arms[1], home = [V(-2.7 + side * 3, T * 0.24 + sin(c * 1.6) * 0.2, 0.9 + sin(c * 1.1) * 0.5), V(2.7 + side * 3, T * 0.24 + sin(c * 1.6 + 1) * 0.2, 0.9 + sin(c * 1.1 + 2) * 0.5)];
  const headY = T * 0.97, hands = home; let swing = -1, both = false;      // swing 0..1: the hand is on the path of a blow
  if (idle) {
    if (near) { const w = c % 7; if (w < 3) hands[0].set(-3.2 + sin(c * 5) * 0.8, headY + 0.4, 1.4); smile = 1.2; }
    else if (cycle > 6 && cycle < 10.5) { hands[1].set(0.4, headY + 1.6 + abs(sin(c * 2)) * 0.7, 0.4); hx = -0.25; }           // how tall is he now?
    else if (cycle > 12 && cycle < 15) { hx = 0.95; lean = 0.16; worry = 0.8; }                                             // has he trodden on anything?
    else if (cycle >= 15) { hands[0].set(-0.9, headY - 0.4, 1.7); hx = 0.05; hy = sin(c * 0.9) * 0.9; }                      // what a view
  } else if (ph === 'wake') {
    // he sees you; he drives his hands into the ground and drinks; he shoots up and throws his arms at the sky; then he bends down to you
    cross = t > 0.5 ? 0.8 : 0; smile = 0.4;
    if (t < 0.55) { hx = 0.95; open = 1.3; lean = 0.2; rate = 9; } else if (t < 1.75) { const k = whip(clamp01((t - 0.55) / 0.4)); crouch = 0.4 * k + 0.012 * sin(c * 40); lean = 0.75 * k; hx = 0.5; rate = 12; for (const i of [0, 1]) hands[i].set(i ? 3 : -3, T * 0.9 * (1 - k) + 0.5, 1.2 + 2.6 * k); }
    else if (t < 3.1) { const k = clamp01((t - 1.75) / 0.5); crouch = -0.05 * k; lean = -0.22 * k; hx = -0.35; talk = 1; open = 1.25; rate = 9; for (const i of [0, 1]) hands[i].set((i ? 1 : -1) * (T * 0.42), T * (0.9 + 0.32 * k) + sin(c * 3 + i) * 0.4, -0.4); }
    else { lean = 0.72; crouch = 0.16; hx = 0.9; talk = t < 4 ? 0.7 + 0.3 * sin(c * 11) : 0; rate = 6; for (const i of [0, 1]) hands[i].set((i ? 1 : -1) * 4.4, T * 0.34, 1.6); }
  } else if (ph === 'grow') {
    crouch = t < 0.8 ? 0.42 : -0.04; lean = t < 0.8 ? 0.6 : -0.2; talk = t > 0.7 ? 1 : 0; worry = B.stage === 3 ? 0.3 : 1; cross = B.stage === 3 ? 1 : 0; rate = 11; hx = t < 0.8 ? 0.8 : -0.4; for (const i of [0, 1]) if (t > 0.8) hands[i].set((i ? 1 : -1) * T * 0.4, T * 1.12, 0); else hands[i].set(i ? 1.4 : -1.4, T * 0.5, 1.4);
  } else if (ph === 'open') {
    down = t < B.openFor - 0.8 ? 1 : 0; open = 0.15; talk = 0.6 + 0.3 * sin(c * 9); worry = 1; hands[0].set(-3.4, T * 0.86 + sin(c * 9) * 0.7, -0.4); hands[1].set(3.4, T * 0.92 + cos(c * 8) * 0.7, -0.4);
  } else if (ph === 'dead') {
    worry = 1; talk = t < 3 ? 0.8 : 0; open = t > 4 ? 0.1 : 1.2; if (t < 0.1) R.lay = R.down > 0.4; down = 0; side += sin(t * 7) * 0.1 * min(1, t) * (t < 2 ? 1 : 0); lean = t < 1.6 ? -0.16 * ease(t / 1.2) : 0.1; hands[0].set(-4, T * 0.9 + sin(t * 14), 0); hands[1].set(4, T * 0.9 + cos(t * 14), 0);
  } else if (ph === 'recover') {                                        // the arm comes home; after a string he hangs over his knees and pants
    worry = 0.4; rate = 4.5;
    if (B.string <= 0 && B.stage > 1) { const k = ease((t - 0.2) / 0.5), puff = sin(c * 6.5); lean += 0.25 * k; crouch += (0.1 + puff * 0.025) * k; hx = 0.35 + 0.3 * k; talk = k * (0.45 + 0.3 * puff); open = 1 - 0.5 * k; worry = 1; for (const i of [0, 1]) hands[i].set(i ? 1.5 : -1.5, T * 0.27, 1.5); }
  }

  const m = ph === 'move' ? mv : null, when = m && B.move.hits[min(B.hit, B.move.hits.length - 1)], P = B.p;
  if (m) { cross = 0.9; smile = 0.3; }
  if (m === 'peck') {
    const k = clamp01((t - B.move.hits[0] + HIT) / HIT), w = whip(k), fall = k > 0; toLocal(P[0], 0.9, P[1], _g); hands[1].set(_g.x * (0.35 + 0.65 * w), T * 1.04 * (1 - w) + 0.9 * w, _g.z * (0.1 + 0.9 * w) - 1.5 * (1 - w)); if (fall) swing = k; rate = 9; lean = fall ? 0.85 : 0.15; hx = 0.5; talk = fall ? 0.8 : 0; if (fall) rate = 13;
  } else if (m === 'sweep' || m === 'sweep2') {
    // back past the shoulder, through at the moment of contact, and on to the other side; sweep2 comes back the same way
    const h0 = B.move.hits[0], k0 = clamp01((t - h0 + 0.26) / 0.5), k1 = m === 'sweep2' ? clamp01((t - B.move.hits[1] + 0.26) / 0.5) : 0, k = k1 > 0 ? k1 : k0, a = k1 > 0 ? -1.45 + 2.95 * ease(k1) : 1.5 - 2.95 * ease(k0), h = 1.2 + 2.4 * (k1 > 0 ? 0 : 1 - ease(k0 * 3)), arm = 10.5;
    hands[1].set(sin(a) * arm, h, cos(a) * arm); if (k > 0) swing = k; rate = 8; lean = 0.6 + 0.05 * B.stage; crouch = 0.26; side = -a * 0.13; hy = a * 0.3;
  } else if (m === 'plant') {
    const k = clamp01((t - B.move.hits[0] + HIT) / HIT), w = whip(k), fall = k > 0; rate = fall ? 13 : 7; both = true; if (fall) swing = k; for (const i of [0, 1]) hands[i].set(i ? 2.2 : -2.2, T * 1.05 * (1 - w) + 0.6 * w, 1.5 + 3.1 * w); lean = fall ? 0.85 : 0.05; crouch = fall ? 0.3 : 0.05; talk = fall ? 1 : 0; hx = fall ? 0.7 : -0.2;
  } else if (m === 'final') {                                          // higher and higher, shaking all over, and then all of it at once
    const H0 = B.move.hits[0], k = clamp01((t - H0 + HIT) / HIT), w = whip(k), up = ease(t / (H0 - 0.5)), shiver = sin(c * 31) * 0.35 * up * (1 - w); both = true; if (k > 0) swing = k; rate = k > 0 ? 13 : 5;
    for (const i of [0, 1]) hands[i].set((i ? 1 : -1) * (3.8 - 2.4 * up + 1.8 * w) + shiver, T * (0.62 + 0.66 * up) * (1 - w) + 0.6 * w, 0.6 + 4.6 * w); lean = k > 0 ? 0.9 : 0.12 - 0.26 * up; crouch = k > 0 ? 0.32 : 0.16 * (1 - up); side += shiver * 0.08; talk = 0.5 + 0.5 * up; worry = 1; open = 1.2; hx = k > 0 ? 0.7 : 0.55 - 0.3 * up;
  } else if (m === 'stride') { lean = 0.4; crouch = 0.1; hands[0].set(-5, T * 0.62, sin(t * 5) * 2.4); hands[1].set(5, T * 0.62, -sin(t * 5) * 2.4); worry = 0.7; cross = 0; hx = 0.75; talk = 0.4; }
  else if (m === 'timber') {
    const go = clamp01((t - (when - 0.5)) / 0.5); down = 0; if (go <= 0 && !B.hit) { spring(R, 'down', 'dv', 0, 6.5, dt); R.down = max(0, R.down); } else R.down = max(R.down, go * go); lean = -0.18 * ease(t / 0.8) * (1 - go); side = sin(t * 11) * 0.05 * (1 - go); hands[0].set(-0.7, T * 1.28, 0.2); hands[1].set(0.7, T * 1.28, 0.2); rate = 10; talk = 1; open = 1.2;
    if (B.hit > 0) { if (!R.fallen) { R.fallen = true; R.kick = 1; thud(B, T); } down = 1; R.down = 1; open = 0.15; } else R.fallen = false;
  }
  // beaten, he stands a moment longer; then he goes over like a felled tower, slowly at first
  if (ph === 'dead' && !R.lay) { if (t < 1.7) { spring(R, 'down', 'dv', 0, 5, dt); R.down = max(0, R.down); } else { const was = R.down; R.down = min(1, max(R.down, 0.012) + dt * (0.1 + 1.9 * R.down)); if (was < 1 && R.down >= 1) { R.kick = 1.3; R.crash = t; thud(B, T); } } }
  else if (m !== 'timber' || B.hit > 0) { const was = R.down; if (down) { R.dv = 0; R.down = min(1, R.down + dt * (0.6 + R.down * 5)); } else { spring(R, 'down', 'dv', 0, 5, dt); R.down = max(0, R.down); } if (was < 1 && R.down >= 1) { R.kick = 1; thud(B, T); } }
  spring(R, 'lean', 'lv', lean, min(rate, 14), dt); R.side = damp(R.side, side, 6, dt); R.crouch = damp(R.crouch, crouch, 9, dt) + 0; const press = R.crouch + R.jolt * 0.05;
  // lying, he follows the slope of the ground in front of him
  if (R.down < 0.05) R.slope = atan2(ground(B.x + sy * T * 0.8, B.z + cy * T * 0.8) - e.y, T * 0.8);
  R.tip.rotation.x = R.down * (1.5 - (R.slope || 0)) - abs(sin(R.kick * 6)) * R.kick * 0.09; R.tip.position.y = R.down * 0.85;

  // ---- feet: they stand in the world and stay there until the body has moved on; then one steps, never both
  const walking = (ph === 'chase' || ph === 'home') && B.speed > 0.4, pace = walking ? max(0.24, 0.4 - B.speed * 0.02) : 0.3;
  for (const g of R.legs) {
    const i = g.s < 0 ? 0 : 1, other = R.legs[1 - i], hxl = g.s * (1.5 + 0.15 * B.stage), hzl = g.s * 0.5 + (walking ? B.speed * 0.3 : 0), tx = B.x + hxl * cy + hzl * sy, tz = B.z - hxl * sy + hzl * cy;
    let high = 0;
    if (!R.placed || hypot(g.w.x - tx, g.w.z - tz) > 16) { g.w.set(tx, 0, tz); g.u = 1; if (i) R.placed = true; }
    if (m === 'stride') { strideFoot(B, i, T, _a, g.s0); g.w.set(_a.x, 0, _a.z); high = _a.y; g.u = 1; }
    else if (g.u < 1) { if (g.u < 0.65) g.to.set(tx, 0, tz); g.u = min(1, g.u + dt / pace); g.w.lerpVectors(g.from, g.to, ease(g.u)); high = sin(g.u * PI) * T * 0.075; if (g.u >= 1) { epic.dust(g.w.x, g.w.z, { r: 1, power: 0.35, n: 5, color: '#d9c7a0' }); if (!idle) epic.kick(0.12 * max(0, 1 - hypot(G.player.pos.x - g.w.x, G.player.pos.z - g.w.z) / 30)); R.jolt = max(R.jolt, 0.25); } }
    else if (R.down < 0.05 && other.u >= 1 && hypot(g.w.x - tx, g.w.z - tz) > (walking ? 2 : 1.1) && hypot(g.w.x - tx, g.w.z - tz) >= hypot(other.w.x - B.x, other.w.z - B.z) * 0.2) { g.u = 0; g.from.copy(g.w); }
    g.peek = damp(g.peek, idle && cycle > 12 && cycle < 14.5 && !near && i ? T * 0.12 : 0, 5, dt);                            // a careful look under one foot
    toLocal(g.w.x, high + g.peek + (R.down < 0.05 ? ground(g.w.x, g.w.z) - e.y : 0), g.w.z, g.at); g.foot.position.copy(g.at); g.foot.rotation.x = damp(g.foot.rotation.x, high > 0.3 ? 0.45 : 0, 12, dt);
  }
  // ---- trunk, neck, head
  const legLen = T * 0.283; _hip.set((R.legs[0].at.x + R.legs[1].at.x) / 2 * 0.8 + sin(R.side) * 1.5, T * 0.54 * (1 - press) + max(0, min(R.legs[0].at.y, R.legs[1].at.y)), (R.legs[0].at.z + R.legs[1].at.z) / 2 * (1 - R.down) - sin(R.lean) * T * 0.1);
  _chest.set(_hip.x + sin(R.side * 1.6) * T * 0.22, _hip.y + cos(R.lean) * T * 0.22, _hip.z + sin(R.lean) * T * 0.22);
  _neck.set(_chest.x + sin(R.side * 2) * T * 0.06, _chest.y + cos(R.lean * 1.2) * T * 0.06, _chest.z + sin(R.lean * 1.2) * T * 0.06);
  R.hips.position.copy(_hip); R.chest.position.copy(_chest); R.chest.rotation.set(R.lean, 0, -R.side); stretch(R.trunk, _hip, _chest); stretch(R.neck, _chest, _neck); R.scarf.position.copy(_neck); R.scarf.position.y -= 0.3;
  for (const g of R.legs) { _a.set(_hip.x + g.s * 0.5, _hip.y - 0.15, _hip.z); _t.copy(g.at); _t.y += 0.6; bend(_a, _t, legLen, g.s * (0.35 + 0.6 * R.down), 0.1, 0.93 * (1 - 1.15 * R.down), g.shin, g.thigh, g.knee); }
  if (B.look && !(idle && !near) && R.down < 0.2 && m !== 'timber') { toLocal(B.look.x, B.look.y - e.y + 1, B.look.z, _t); hy = max(-1.2, min(1.2, atan2(_t.x - _neck.x, max(0.5, _t.z - _neck.z)))); if (!m || m === 'stride') hx = max(-0.2, min(0.95, atan2(_neck.y - _t.y, hypot(_t.x - _neck.x, _t.z - _neck.z)))); }
  if (R.down > 0.2) { hx = -1.15; hy = sin(c * 5) * 0.2 * (ph === 'open' ? 1 : 0); }                                             // he lands on his chin
  R.headX = damp(R.headX, hx, 6, dt); R.headY = damp(R.headY, hy, 6, dt); R.head.position.copy(_neck); R.head.position.y += 0.4; R.head.rotation.set(R.headX, R.headY, -R.side * 2 + sin(c * 0.7) * 0.05); R.head.scale.setScalar(1.5 + (T - 18) * 0.045);
  // ---- alive: he breathes, his crown rustles, and the light beats through him; a blow draws it all into the arm that strikes
  const rage = B.stage - 1, beat = (R.beat += dt * (0.35 + 0.28 * rage + (m === 'final' ? 1.6 * clamp01(t / 5) : 0) + (ph === 'open' ? 0.3 : 0))), breath = sin(c * (1.1 + 0.5 * rage)), final = m === 'final' && !B.hit ? clamp01(t / B.move.hits[0]) : 0;
  R.chest.scale.set(1 + 0.05 * breath, 1 + 0.04 * breath, 1 + 0.09 * breath);
  R.hat.rotation.z = sin(c * 1.3) * 0.06 + sin(c * 3.1) * 0.02 - R.vel * 0.015 - R.side * 1.2; R.hat.rotation.x = -R.lv * 0.12 + sin(c * 1.1) * 0.04 + sin(c * (17 + 6 * rage)) * 0.012 * (rage + 2 * final);
  const fullness = ph === 'rest' || ph === 'home' ? 0.8 : ph === 'wake' ? (t < 1.75 ? 0.8 - 0.35 * clamp01(t / 1.7) : 1.1) : ph === 'grow' ? (t < 0.8 ? 0.55 : 1.15) : ph === 'dead' ? max(0.001, 1 - ease((t - 0.4) / 2.6)) : 1 + 0.05 * breath; R.full = damp(R.full, fullness, 7, dt); const grown = R.full * (0.86 + 0.14 * B.stage);
  R.crown.m.scale.setScalar(ph === 'dead' ? max(0.001, R.full) : 0.55 + 0.45 * grown); R.crown.m.visible = R.full > 0.03; R.hat.scale.setScalar(0.75 + 0.25 * grown); R.mantle.m.scale.setScalar(ph === 'dead' ? max(0.001, R.full) : 0.6 + 0.4 * grown);
  const dress = ph === 'grow' && t < 0.8 ? max(1, B.stage - 1) : B.stage; R.crown.paint(dress); R.mantle.paint(dress); for (const g of R.arms) { g.tuft.paint(dress); g.tuft.m.scale.setScalar(max(0.01, R.full)); }
  for (let i = 0; i < 3; i++) { const l = R.cloak[i].userData.leaves; l.paint(dress); l.m.visible = R.full > 0.2; R.cloak[i].rotation.x = 0.1 + R.lean * 0.75 + sin(c * 1.5 - i * 0.7) * 0.07 - R.lv * 0.1; R.cloak[i].rotation.z = sin(c * 1.1 - i * 0.9) * 0.06; }
  const strikes = m && !B.hit && when ? ease((t - when + 1.0) / 0.85) : 0, soft = calm() ? 0.55 : 1, fades = ph === 'dead' ? 1 - ease(t / 2.2) : ph === 'open' ? 0.35 : idle ? 0.45 : ph === 'wake' ? 0.35 + 0.65 * ease((t - 0.8) / 0.8) : 0.72 + 0.14 * rage;
  R.glow = damp(R.glow, fades, 6, dt); const [warm, hot] = LIGHT[dress]; R.look1.set(warm); R.hot1.set(hot);
  for (const [i, l] of [R.light.body, R.light.arms[0], R.light.arms[1], R.light.face].entries()) { const u = l.userData.u, mine = i === 0 ? 0.35 : i === 3 ? 0.6 : (m === 'peck' || m === 'sweep' || m === 'sweep2') && i === 1 ? 0.1 : 1; u.t.value = beat; u.power.value = R.glow; u.charge.value = soft * max(strikes * mine * (m === 'stride' ? (i ? 0.2 : 2.2) : 1), final, R.hf * 0.5, B.flash * 0.6, ph === 'wake' ? ease((t - 1.0) / 0.7) * (1 - ease((t - 2.6) / 0.8)) : 0, ph === 'grow' ? 1 - ease((t - 1.2) / 1) : 0); u.warm.value.lerp(R.look1, 1 - Math.exp(-4 * dt)); u.hot.value.lerp(R.hot1, 1 - Math.exp(-4 * dt)); }
  R.cracks.visible = B.stage > 1 && ph !== 'dead'; R.final = final;
  for (let i = 0; i < R.tail.length; i++) { R.tail[i].rotation.x = (i ? 0.03 : -0.75) + sin(c * 2.6 - i * 0.8) * 0.2; R.tail[i].rotation.y = 0.12 + sin(c * 1.7 - i * 0.6) * 0.2; }
  // ---- arms
  for (const g of R.arms) {
    const h = hands[g === L ? 0 : 1], onPath = swing >= 0 && (both || g !== L);
    if (onPath) { if (!g.blow) { g.off.subVectors(g.at, h); } g.at.copy(h).addScaledVector(g.off, 1 - ease(swing * 1.4)); g.v.set(0, 0, 0); }
    else { const w = min(rate, 14); for (const q of ['x', 'y', 'z']) { _s.p = g.at[q]; _s.v = g.v[q]; spring(_s, 'p', 'v', h[q], w, dt); g.at[q] = _s.p; g.v[q] = _s.v; } }
    g.blow = onPath; _a.set(_chest.x + g.s * 1.15, _chest.y, _chest.z);
    const reach = _a.distanceTo(g.at), seg = max(T * 0.235, reach / 2 + 0.02); bend(_a, g.at, seg, g.s * 0.75, 0.25, -0.6, g.fore, g.upper, g.elbow);
    g.hand.position.copy(g.at); _d.subVectors(g.elbow.position, g.at).normalize(); g.hand.quaternion.copy(_q.setFromUnitVectors(UP, _d));
  }
  // the arm that strikes glows while it is drawn back and leaves a trail while it comes down
  if (m && m !== 'stride' && m !== 'timber') for (const g of R.arms) {
    if (!both && g === L) continue; const w = wpos(R, g.at, _a), k = strikes * (m === 'final' ? 1 : 0.8), col = LIGHT[B.stage][0], id = 'treelliot' + g.s;
    if (k > 0.02 && swing < 0.4) epic.glow(id, w.x, w.y, w.z, k, { color: col, r: m === 'final' ? 4.5 : 2.6 });
    if (g.blow && swing < 1) { const q = wpos(R, g.elbow.position, _d); epic.trail(id, q.x, q.y, q.z, w.x, w.y, w.z, { color: col, life: 0.3 }); }
  }
  // ---- face
  const blink = c % 4.3 < 0.13 ? 0.1 : 1; R.open = damp(R.open, open, 14, dt); R.cross = damp(R.cross, cross, 10, dt); R.look(R.open * blink, R.cross, worry); R.say(talk, smile);
  // ---- shoots, shadows, the end
  for (let i = 0; i < R.shoots.length; i++) { const s = R.shoots[i], on = m === 'plant' && B.hit > 0 && i * 2 + 1 < P.length, k = on ? t - when : 9; s.visible = k < 1; if (s.visible) { s.position.set(P[i * 2], ground(P[i * 2], P[i * 2 + 1]) - 3.4 + 3.4 * ease(k / 0.09) - 3.4 * ease((k - 0.6) / 0.4), P[i * 2 + 1]); s.rotation.y = i * 2.1; } }
  for (const i of [0, 1]) { const f = R.legs[i].at; R.shadows[i].position.set(f.x, 0.05 + max(0, f.y * 0), f.z); R.shadows[i].visible = R.down < 0.3 && ph !== 'dead'; }
  const fold = ph === 'dead' ? 1 - ease((t - 6) / 1.1) : 1; R.tip.scale.setScalar(max(0.001, fold)); R.tip.visible = fold > 0.01; R.sprout.visible = ph === 'dead' && t > 6.6 && t < 12.3;
  if (R.sprout.visible) { const k = ease((t - 6.6) / 0.6), hop = abs(sin(max(0, t - 7.6) * 4.2)) * (t < 11.2 ? 1 : 0); R.sprout.scale.setScalar(1.7 * k * (1 - ease((t - 11.9) / 0.4))); R.bud.position.y = hop * 0.5; R.bud.scale.set(1.08 - hop * 0.12, 0.9 + hop * 0.18, 1.08 - hop * 0.12); R.bud.rotation.z = sin(t * 6) * 0.14; R.budLook(t % 1.9 < 0.12 ? 0.1 : 1); }
  if (ph === 'dead' && t > 11.9 && !R.gone) { R.gone = true; spawn('elemBurst', { x: B.x, y: e.y + 0.7, z: B.z, element: 'bloom', radius: 2 }); }
  if (ph !== 'dead') R.gone = false;
}
/** Where a foot is during a stride, in the world: it leaves its old place, passes high overhead and comes down on its mark. */
export function strideFoot(B, i, T, out, first) {
  const P = B.p, H = B.move.hits;
  const marks = i ? [first, [P[0], P[1]], [P[4], P[5]]] : [first, [P[2], P[3]]], times = i ? [H[0], H[2]] : [H[1]];
  let k = 0; while (k < times.length && B.t > times[k]) k++;
  if (k >= times.length) { const q = marks[marks.length - 1]; return out.set(q[0], ground(q[0], q[1]) - ground(B.x, B.z), q[1]); }
  const u = ease((B.t - (times[k] - 0.62)) / 0.6), a = marks[k], b = marks[k + 1], x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u;
  return out.set(x, ground(x, z) - ground(B.x, B.z) + sin(u * PI) * T * 0.2, z);
}
const wpos = (R, v, out) => out.copy(v).applyEuler(R.tip.rotation).add(R.tip.position).applyAxisAngle(UP, R.root.rotation.y).add(R.root.position);
/** All of his length meets the ground: the head hits hardest. */
function thud(B, T) {
  const at = (k) => [B.x + sin(B.yaw) * T * k, B.z + cos(B.yaw) * T * k], end = B.phase === 'dead', color = LIGHT[B.stage][0];
  epic.impact(...at(0.8), { power: end ? 1.4 : 0.9, r: end ? 20 : 11, color, stone: '#6b4a3c', dusty: '#d9c7a0' }); for (const k of [0.2, 0.4, 0.6]) epic.dust(...at(k), { r: 1.5, power: 0.9, n: 10, color: '#d9c7a0' });
  if (hypot(G.player.pos.x - B.x, G.player.pos.z - B.z) < 45) { epic.hold(end ? 1 : 0.5); if (end) epic.flash('#fff0c0', 0.5); }
}
void clamp01; void turnTo;
