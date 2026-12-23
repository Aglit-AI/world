// Sebowl's body: one heavy ball of polished glaze, with a band of pale agate all the way round, half-shut eyes set in the band, a
// mouth as straight as his lanes, three whistling holes in his crown and a gold cap at each end of his axle. Pattern and face turn
// with the ball; the caps point along his axle, and the shine stays where the light is, as on real glaze.
// Under the glaze he is molten. Every stage breaks more of the shell, and another gold ring comes loose and flies round him.
import { spawn } from '../../fx.js';
import * as epic from '../../epic/index.js';
import { shell, sap, along, plenty, calm } from '../grown.js';
import { THREE, part, oval, turned, paint, group, solid, eyes, mouth, shade } from '../clay.js';
import { ease, clamp01, ground, turnTo } from '../arena.js';

export const R0 = 2.5;                                  // metres from his middle to his skin
const { sin, cos, min, max, abs, PI, hypot, atan2 } = Math;
const NIGHT = '#33206e', PLUM = '#7a2f9a', ROSE = '#e04f86', CREAM = '#ffe9c4', GOLD = '#f5b93d', TEAL = '#46b9c9';
/** The light inside him, by stage: rose, violet fire, white gold. */
export const HEAT = [null, ['#ff6fa8', '#ffe6f2'], ['#d25cff', '#ffe9ff'], ['#ffa02e', '#fffbe0']];
const RINGS = [3.5, 4.35, 5.3], BANG = 3;

/** The glaze: slow swirls of plum and rose in midnight blue, with a gold seam. */
function glaze() {
  const g = new THREE.SphereGeometry(R0, 72, 48), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color(NIGHT), b = new THREE.Color(PLUM), d = new THREE.Color(ROSE), q = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / R0, y = p.getY(i) / R0, z = p.getZ(i) / R0, w = sin(x * 3.1 + sin(y * 4.2 + z * 2.3) * 1.5 + z * 1.7), v = sin(y * 5 + sin(x * 3.7 - z * 2.9) * 1.4);
    q.copy(a).lerp(b, clamp01(0.5 + w * 0.7)).lerp(d, clamp01((v * w - 0.35) * 1.9)).toArray(c, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
export function build(scene) {
  const root = new THREE.Group(), body = group(root), spin = group(body), skin = paint('#ff9ad0'), face = paint(); root.name = 'Sebowl';
  solid(spin, skin, [glaze()], 0); solid(spin, skin, [part(new THREE.SphereGeometry(R0 * 0.985, 32, 20), NIGHT)], 0.1);      // the ink line needs fewer corners than the pattern
  const molten = shell(54, (x, y, z) => z > 0.35 && y < 0.65 && y > -0.75, {}), core = new THREE.Mesh(new THREE.SphereGeometry(R0 + 0.035, 48, 32), molten); core.renderOrder = 1; spin.add(core);
  // his rings: gold, with a groove of light and eight studs, so that one sees them turn
  const hoop = group(root), rings = RINGS.map((r, i) => {
    const g = group(hoop), stud = turned([[0.2, 0], [0.24, 0.12], [0.1, 0.34], [0, 0.62]], 8), n = 6 + i * 2, l = [part(new THREE.TorusGeometry(r, 0.15, 6, 72), GOLD)], light = sap({ dim: '#7a3b2a', waves: 3 });
    for (let k = 0; k < n; k++) { const a = k / n * PI * 2; l.push(part(stud, k % 2 ? TEAL : ROSE, { x: cos(a) * (r + 0.08), y: sin(a) * (r + 0.08), rz: a - PI / 2 })); }
    solid(g, paint(), l, 0.05).castShadow = false; g.add(new THREE.Mesh(along(new THREE.TorusGeometry(r - 0.13, 0.075, 4, 72), (x, y) => atan2(y, x) / PI / 2 + 0.5), light)); g.visible = false; return { g, r, light, k: 0, q: new THREE.Quaternion() };
  });
  // pieces of his shell: they float round him at the last, and fly when he bursts
  const flake = part(new THREE.IcosahedronGeometry(0.42, 0), '#ffffff', { sx: 1.1, sy: 0.32, sz: 0.8 }), bits = new THREE.InstancedMesh(flake, paint(), 40), tone = new THREE.Color(); for (let i = 0; i < 40; i++) bits.setColorAt(i, tone.set([NIGHT, PLUM, ROSE, CREAM][i % 4])); bits.frustumCulled = false; bits.visible = false; scene.add(bits);
  const holes = []; for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + PI, t = 0.3, x = sin(a) * sin(t), z = cos(a) * sin(t), y = cos(t), turn = { rx: t * cos(a), rz: -t * sin(a) }; holes.push(oval(GOLD, x * R0 * 0.985, y * R0 * 0.985, z * R0 * 0.985, 0.42, 0.1, 0.42, turn), oval('#160d33', x * R0, y * R0, z * R0, 0.31, 0.1, 0.31, turn)); }
  solid(spin, face, holes, 0);
  const belt = (t0, t1, c, out) => part(new THREE.SphereGeometry(R0 + out, 64, 6, 0, PI * 2, t0, t1 - t0), c), line = (t, c, w) => part(new THREE.TorusGeometry(sin(t) * R0, w, 6, 64), c, { rx: PI / 2, y: cos(t) * R0 });
  solid(spin, face, [belt(1.02, 1.74, CREAM, 0.02), belt(1.86, 1.95, TEAL, 0.015), belt(0.82, 0.9, TEAL, 0.015), line(1.02, GOLD, 0.06), line(1.74, GOLD, 0.06)], 0);
  const front = group(spin), on = (x, y) => Math.sqrt(R0 * R0 - x * x - y * y) - 0.02;
  const look = eyes(front, face, { x: 0.72, y: 0.36, z: on(0.72, 0.36), r: 0.4, tall: 1.25, turn: 0.3, brow: PLUM, deep: 0.4, heavy: 0.55 });
  const lips = group(front, 0, -1.12, on(0, 1.12)), shut = group(lips), wide = group(lips); lips.rotation.x = 0.46;
  solid(shut, face, [oval(CREAM, 0, 0, -0.06, 0.95, 0.07, 0.12), oval(CREAM, -0.93, 0.0, -0.17, 0.09, 0.17, 0.1), oval(CREAM, 0.93, 0.0, -0.17, 0.09, 0.17, 0.1)], 0);
  solid(wide, face, [oval(CREAM, 0, 0, -0.08, 0.66, 0.4, 0.12), oval('#1a1038', 0, 0, 0, 0.56, 0.31, 0.12)], 0);
  const say = (open, up) => { wide.visible = open > 0.08; shut.visible = !wide.visible; wide.scale.setScalar(max(0.2, open)); shut.rotation.z = up < 0.6 ? 0.06 : 0; };
  const caps = group(body); for (const s of [-1, 1]) { const g = group(caps, s * (R0 - 0.16), 0, 0); g.rotation.z = -s * PI / 2; solid(g, skin, [part(turned([[0.92, 0], [0.9, 0.16], [0.6, 0.3], [0.5, 0.46], [0.36, 0.72], [0, 0.8]], 26), GOLD), part(new THREE.TorusGeometry(0.62, 0.07, 6, 28), NIGHT, { rx: PI / 2, y: 0.3 })], 0.05); }
  // the shine does not turn with him
  const shineMat = new THREE.MeshBasicMaterial({ color: '#fff6ff', transparent: true, opacity: 0.8, depthWrite: false }), shine = group(body);
  solid(shine, shineMat, [oval('#ffffff', -1.0, 1.72, 1.45, 0.56, 0.3, 0.1, { rx: -0.8, ry: -0.5, rz: 0.4 }), oval('#ffffff', -1.68, 1.12, 1.4, 0.17, 0.2, 0.07, { rx: -0.45, ry: -0.8 })], 0);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R0 * 0.86, 0.07, 6, 30, PI * 0.62), new THREE.MeshBasicMaterial({ color: '#ffb8e4', transparent: true, opacity: 0.45, depthWrite: false })); rim.position.set(0.15, -0.25, 1.02); rim.rotation.z = -PI * 0.72; shine.add(rim);
  // three stars that go round when he is dizzy
  const stars = group(root), sm = new THREE.MeshBasicMaterial({ color: '#ffe26a' }); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), sm); m.position.set(cos(i * PI / 2) * 1.9, 0, sin(i * PI / 2) * 1.9); stars.add(m); }
  // the small balls he sends out
  const small = new THREE.SphereGeometry(0.62, 18, 12), marbles = [ROSE, GOLD, '#46b9c9'].map((c) => { const g = new THREE.Group(); solid(g, skin, [part(small, c), oval(CREAM, 0, 0.36, 0.42, 0.2, 0.14, 0.1, { rx: -0.7 }), oval(NIGHT, 0, -0.4, 0.35, 0.3, 0.2, 0.2)], 0.04); g.visible = false; scene.add(g); return g; });
  scene.add(root);
  return { molten, rings, hoop, bits, core, ringT: 0, fast: 0, heat: 0.3, wide: 0, gone: 0, root, body, spin, skin, look, say, shine, caps, stars, marbles, shadow: shade(root, R0 * 0.86), hop: 0, sq: 1, sv: 0, capYaw: 0, hf: 0, open: 1, cross: 0, px: 0, pz: 0, has: false, up: 1, puffT: 0, crack: 0 };
}

const _c = new THREE.Color(), _z = new THREE.Vector3(0, 0, 1), _o = new THREE.Object3D(), _ax = new THREE.Vector3(), _q = new THREE.Quaternion(), _level = new THREE.Quaternion(), _e = new THREE.Euler();
const damp = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
export function pose(R, B, e, dt) {
  const t = B.t, ph = B.phase, m = ph === 'move' ? B.name : null, c = B.clock, H = m ? B.move.hits[0] : 0, idle = ph === 'rest', roll = (m === 'roll' || m === 'curve' || m === 'rush' || m === 'final' || m === 'back') && t >= H;
  R.hf = max(e.hitFlash || 0, R.hf - dt * 6); e.hitFlash = max(0, (e.hitFlash || 0) - dt * 6); R.skin.emissiveIntensity = R.hf * 0.4 + B.flash * 0.4 + (B.stage - 1) * 0.04;
  if (!R.has || hypot(B.x - R.px, B.z - R.pz) > 12) { R.px = B.x; R.pz = B.z; R.has = true; }
  const dx = B.x - R.px, dz = B.z - R.pz, d = hypot(dx, dz); R.px = B.x; R.pz = B.z;

  // he rolls by exactly the ground he covers; standing still he turns his face back up
  let hop = 0, want = 1, open = 1, cross = 0.25, talk = 0, up = 1, worry = 0, dizzy = 0, tilt = 0, nod = 0;
  R.spin.getWorldQuaternion(_q);
  if (d > 1e-4 && (roll || ph === 'chase' || ph === 'home')) { _ax.set(dz / d, 0, -dx / d); R.spin.quaternion.premultiply(_q.setFromAxisAngle(_ax, d / R0)); }
  if (m === 'roll' || m === 'curve' || m === 'rush' || m === 'final') {
    cross = 1; up = 0.4;
    if (t < H) { const k = t / H; tilt = -0.35 * ease(k * 1.6); want = 1 - 0.1 * ease(k); _ax.set(cos(B.yaw), 0, -sin(B.yaw)); R.spin.quaternion.premultiply(_q.setFromAxisAngle(_ax, dt * 16 * k * k)); }       // he spins on the spot first
    else want = 1.03;
  } else if (m === 'back') { open = 1.35; talk = 1; worry = 1; }
  else if (m === 'pounce') {
    const top = H - 0.42, k = clamp01((t - 0.55) / (H - 0.55)); hop = t < 0.55 ? 0 : t < H ? 7.5 * 4 * k * (1 - k) * (k < 0.5 ? 1 : 1) : 0; want = t < 0.55 ? 1 - 0.28 * ease(t / 0.45) : t < H ? 1.14 : 1 - 0.32 * max(0, 1 - (t - H) * 3.2); cross = 1; talk = t > 0.55 && t < top ? 0.8 : 0;
  } else if (m === 'twirl') { cross = 1; talk = 0.7; want = t < H ? 1 - 0.12 * ease(t / H) : 1.08; }
  else if (m === 'marbles') { cross = 0.7; talk = t > H - 0.35 ? 1 : 0; want = t < H - 0.2 ? 1 + 0.12 * ease(t / H) : 0.86; nod = t > H - 0.2 && t < H + 0.4 ? 0.4 : -0.25; }
  else if (ph === 'open') {                                         // the knock throws him back a little; then he rocks, wedged, and cannot get loose
    hop = t < 0.9 ? abs(sin(t / 0.45 * PI)) * 1.1 * Math.exp(-t * 3) : 0; dizzy = 1; open = 0.75 + 0.45 * sin(c * 7); talk = 0.5; worry = 1; cross = 0; tilt = 0.42 * ease(t / 0.4) * (1 - ease((t - B.openFor + 0.6) / 0.5)) + sin(c * 9) * 0.1 * (t % 1.6 < 0.7 ? 1 : 0.2); want = t < 0.12 ? 0.74 : 1 + 0.05 * sin(c * 9); }
  else if (ph === 'wake') {
    // one look at you, a leap as high as a house, down like a bell; then he spins on the spot until his rings fly
    cross = t > 0.4 ? 1 : 0; const k = clamp01((t - 0.5) / 1.0); hop = 11 * 4 * k * (1 - k); want = t < 0.5 ? 1 - 0.3 * ease(t / 0.4) : t < 1.5 ? 1.16 : 1 - 0.36 * max(0, 1 - (t - 1.5) * 3.4); talk = t > 0.5 && t < 1.5 || t > 3.7 ? 1 : 0;
    if (t > 1.9 && t < 3.5) { _ax.set(cos(B.yaw), 0, -sin(B.yaw)); const s = (t - 1.9) / 1.6; R.spin.quaternion.premultiply(_q.setFromAxisAngle(_ax, dt * 34 * s)); want = 1.02 + 0.03 * sin(t * 40); }
    if (t > 3.5) { nod = -0.12; want = 1 - 0.16 * max(0, 1 - (t - 3.5) * 4); }
  } else if (ph === 'grow') { cross = 1; talk = t > 0.8 ? 1 : 0; want = t < 0.8 ? 1 - 0.2 * ease(t / 0.7) + 0.03 * sin(t * 60) : 1.06 + 0.05 * sin(t * 26); nod = t < 0.8 ? 0.25 : -0.35; hop = t > 0.8 ? 2.2 * sin(clamp01((t - 0.8) / 1.7) * PI) : 0; }
  else if (ph === 'dead') {
    // he rocks, he shakes, the light comes through everywhere; and then he bursts, and a small and very clean ball is left
    const small = t > BANG; cross = 0; worry = small ? 0 : 1; dizzy = !small ? 1 : 0; open = small ? 1.15 : 1.2; talk = small ? (t < 4.6 ? 0.6 : 0) : 0.7; up = small ? 1.4 : 0.4; want = small ? 1 + 0.12 * sin(t * 9) : 1 + 0.02 * t * sin(t * 47); if (small) hop = abs(sin((t - BANG) * 3.4)) * 1.3 * max(0.25, 1 - (t - BANG) * 0.16);
  }
  else if (idle) {
    const k = c % 15; cross = 0;
    if (k > 5 && k < 7.6) { tilt = sin(c * 7) * 0.2; open = 0.12; up = 1.4; }                               // giving himself a shine
    else if (k > 10 && k < 11.2) { const j = (k - 10) / 1.2; hop = 0.7 * 4 * j * (1 - j); up = 1.3; }        // a small, satisfied hop
    else tilt = sin(c * 0.9) * 0.08;
    want = 1 + 0.02 * sin(c * 2.2);
  } else if (ph === 'recover') {                                     // he settles; after a string he pants
    worry = 0.3; cross = 0.3; if (B.string <= 0 && B.stage > 1) { const k = ease((t - 0.2) / 0.4); talk = k * (0.5 + 0.3 * sin(c * 7)); open = 1 - 0.45 * k; worry = 1; want = 1 - k * (0.07 + 0.05 * sin(c * 7)); nod = 0.12 * k; }
  }

  const hold = !(ph === 'wake' && t > 1.9 && t < 3.5) && !(roll || (m === 'roll' || m === 'curve' || m === 'rush' || m === 'final') || ((ph === 'chase' || ph === 'home') && d > 1e-4));
  if (hold) {
    let yaw = B.yaw; if (idle && B.look && hypot(B.look.x - B.x, B.look.z - B.z) < 36) yaw = atan2(B.look.x - B.x, B.look.z - B.z);
    if (m === 'twirl') yaw += t < H ? -1.2 * ease(t / H) : (t - H) * 24;
    if (dizzy && ph !== 'dead' || ph === 'dead' && t < 1.6) yaw += sin(c * 3) * 0.5;
    _level.setFromEuler(_e.set(-0.16 + nod + (dizzy ? sin(c * 4) * 0.16 : 0), yaw, tilt, 'YXZ')); R.spin.quaternion.slerp(_level, 1 - Math.exp(-(m === 'twirl' ? 40 : 7) * dt));
  }
  // squash and stretch, like a spring, always keeping his volume
  R.sv += (want - R.sq) * 420 * dt; R.sv *= Math.exp(-15 * dt); R.sq = min(1.3, max(0.62, R.sq + R.sv * dt)); const w = 1 / Math.sqrt(R.sq);
  // before he goes he draws back, like an arm before a throw
  const back = m && t < H + 0.12 && (m === 'roll' || m === 'curve' || m === 'rush' || m === 'final') ? 1.1 * ease(t / (H * 0.7)) * (1 - ease((t - H + 0.06) / 0.18)) : 0; R.draw = damp(R.draw || 0, back, 30, dt);
  R.root.position.set(B.x - sin(B.yaw) * R.draw, e.y, B.z - cos(B.yaw) * R.draw); R.body.position.y = R0 * R.sq + hop; R.body.scale.set(w, R.sq, w); R.hop = hop;
  R.capYaw = turnTo(R.capYaw, idle && B.look && hypot(B.look.x - B.x, B.look.z - B.z) < 36 ? atan2(B.look.x - B.x, B.look.z - B.z) : m === 'twirl' && t > H ? B.yaw + (t - H) * 24 : B.yaw, m === 'twirl' ? 9 : 9 * dt); R.caps.rotation.set(0, R.capYaw, tilt, 'YXZ');
  R.shadow.position.y = 0.05; R.shadow.scale.setScalar(R0 * 0.86 * (1 - min(0.5, hop * 0.07)));
  R.stars.visible = dizzy > 0; R.stars.position.y = R0 * 2 + 0.9; R.stars.rotation.y = c * 3.4;
  R.open = damp(R.open, open, 14, dt); R.cross = damp(R.cross, cross, 10, dt); R.look(R.open * (c % 3.7 < 0.12 ? 0.1 : 1), R.cross, worry); R.say(talk, up);
  // ---- the fire inside: brighter before a blow, white before the last one
  const [warm, hot] = HEAT[ph === 'grow' && t < 0.8 ? max(1, B.stage - 1) : B.stage], wind = m && m !== 'back' && t < H ? ease(t / H) : 0, last = m === 'final' && t < H ? clamp01(t / H) : 0, burst = ph === 'dead' ? clamp01(t / BANG) : 0, small = ph === 'dead' && t > BANG, fight = !idle && ph !== 'home' && ph !== 'dead', soft = calm() ? 0.6 : 1;
  const crackTo = small ? 0 : burst ? 0.6 + burst : ph === 'wake' ? (t > 1.5 ? 0.45 : 0) : fight ? [0, 0.42, 0.8, 1][ph === 'grow' && t < 0.8 ? max(1, B.stage - 1) : B.stage] + 0.25 * wind : 0.12, goneTo = small ? 0 : burst ? 0.42 + burst * 0.5 : B.stage === 3 && !(ph === 'grow' && t < 0.8) ? 0.42 : B.stage === 2 && !(ph === 'grow' && t < 0.8) ? 0.15 : 0;
  R.wide = damp(R.wide, crackTo, small ? 60 : 8, dt); R.gone_ = damp(R.gone_ || 0, goneTo, small ? 60 : 9, dt); R.heat = damp(R.heat, ph === 'open' ? 0.3 : max(0.42 + 0.1 * B.stage, wind * 0.95, last, burst, roll ? 0.85 : 0, R.hf * 0.8), 9, dt);
  { const u = R.molten.userData.u; u.crack.value = R.wide; u.gone.value = R.gone_; u.heat.value = R.heat * soft; u.t.value += dt * (0.4 + 0.25 * B.stage + 1.2 * max(last, burst)); u.warm.value.lerp(_c.set(warm), 1 - Math.exp(-5 * dt)); u.hot.value.set(hot); R.core.visible = R.wide > 0.01; }
  // ---- the rings: a belt while he rests, a gyroscope in a fight; upright along his lane when he rolls, flat when he twirls
  const flat = m === 'twirl', upright = m === 'roll' || m === 'curve' || m === 'rush' || m === 'final' || m === 'back' || ph === 'wake' && t > 1.9 && t < 3.5, spinTo = ph === 'open' ? 0.5 : upright ? (t < H ? 3 + 13 * t / H : 13) : flat ? 12 : idle ? 0.25 : 1.1 + 0.5 * B.stage + 9 * burst;
  R.fast = damp(R.fast, spinTo, 5, dt); R.ringT = (R.ringT + dt * R.fast) % (PI * 200); R.hoop.position.y = R.body.position.y - (ph === 'open' ? 0.9 : 0);
  for (const [i, g] of R.rings.entries()) {
    const has = ph === 'dead' ? !small && i < B.stage : ph === 'wake' ? i === 0 && t > 1.6 : ph === 'grow' ? i < (t < 0.85 ? B.stage - 1 : B.stage) : fight && i < B.stage; g.k = damp(g.k, has ? 1 : 0, has ? 5 : 9, dt); g.g.visible = g.k > 0.03; if (!g.g.visible) continue;
    const way = i % 2 ? -1 : 1; if (upright) _e.set(i * 0.1 * sin(c * 2 + i), B.yaw + PI / 2 + (i - (B.stage - 1) / 2) * 0.1, 0, 'YXZ'); else if (flat) _e.set(PI / 2 + 0.05 * sin(c * 5 + i), 0, 0, 'YXZ'); else if (ph === 'open') _e.set(1.25 + 0.12 * sin(c * 4 + i), i * 2, 0, 'YXZ'); else _e.set(1.0 + i * 0.32 + 0.25 * sin(c * 0.9 + i * 2), c * (0.5 + 0.25 * i) * way + i * 1.7, 0, 'YXZ');
    g.q.slerp(_level.setFromEuler(_e), 1 - Math.exp(-(upright || flat ? 11 : 5) * dt)); g.g.quaternion.copy(g.q).multiply(_q.setFromAxisAngle(_z, R.ringT * way * (1 - i * 0.18)));
    g.g.scale.setScalar(max(0.01, g.k * (1 + 0.5 * burst * burst) * (flat && t >= H ? 1 + 0.12 * (2 - i) : 1) * (0.72 + 0.28 * g.k))); const u = g.light.userData.u; u.t.value += dt * 0.8; u.power.value = R.heat; u.charge.value = soft * max(wind * 0.8, last, burst); u.warm.value.set(warm); u.hot.value.set(hot);
  }
  // ---- sparks where he touches the ground, a ribbon of light on his lane, and the glow before he goes
  const cy = e.y + R.body.position.y, vx = sin(B.yaw), vz = cos(B.yaw);
  if (wind > 0.05 && !small) epic.glow('sebowl', B.x, cy, B.z, wind * (m === 'final' ? 1 : 0.7), { color: warm, r: m === 'final' ? 7 : 4.6 });
  if (roll && d > 0.02) { epic.trail('sebowl', B.x + vz * 1.5, ground(B.x, B.z) + 0.2, B.z - vx * 1.5, B.x - vz * 1.5, ground(B.x, B.z) + 0.2, B.z + vx * 1.5, { color: warm, life: m === 'final' ? 1.3 : 0.75 }); R.ran = (R.ran || 0) + d; if (R.ran > 7) { R.ran = 0; epic.cracks(B.x, B.z, { r: 2.6, dur: 3.5, color: warm }); } }
  R.puffT -= dt; if (R.puffT <= 0 && (wind > 0.1 || ph === 'wake' && t > 1.9 && t < 3.5)) { R.puffT = 0.1; epic.sparks(B.x - vx * 1.2, e.y + 0.2, B.z - vz * 1.2, { n: 4, power: 0.5 + wind * 0.5, color: warm, dx: -vx, dz: -vz, dy: 0.5 }); epic.dust(B.x - vx * 1.5, B.z - vz * 1.5, { r: 1, power: 0.35, n: 3, color: '#e9d3c0' }); }
  if (R.puffT <= 0 && roll && d > 0.05) { R.puffT = 0.06; epic.sparks(B.x - vx * 1.6, e.y + 0.2, B.z - vz * 1.6, { n: 5, power: 0.9, color: warm, dx: -vx * 0.8, dz: -vz * 0.8, dy: 0.55 }); epic.dust(B.x - vx * 2, B.z - vz * 2, { r: 1.1, power: 0.5, n: 4, color: '#e9d3c0' }); }
  // ---- the pieces of his shell
  const fly = small ? t - BANG : -1, orbit = B.stage === 3 && fight && !(ph === 'grow' && t < 0.9); R.bitK = damp(R.bitK || 0, orbit || burst > 0 && !small ? 1 : 0, 4, dt); R.bits.visible = R.bitK > 0.03 || fly >= 0 && fly < 4.5;
  if (R.bits.visible) {
    const n = Math.round((fly >= 0 ? 40 : 18) * max(0.4, plenty())); R.bits.count = n;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, s1 = abs(sin(i * 7.3)), s2 = abs(sin(i * 3.1 + 1));
      if (fly >= 0) { const v = 7 + 12 * s1, up1 = 9 + 11 * s2, T1 = up1 / 11, y = max(0.15, 2.5 + up1 * fly - 11 * fly * fly), k = min(fly, T1 + 0.25); _o.position.set(B.x + sin(a) * v * k, 0, B.z + cos(a) * v * k); _o.position.y = ground(_o.position.x, _o.position.z) + y; _o.rotation.set(k * 9 + i, k * 7, i); _o.scale.setScalar((0.9 + s1) * (1 - ease((fly - 3.4) / 1))); }
      else { const w = c * (0.9 + 0.5 * s1) + a, r = (3.1 + 1.6 * s2) * (1.2 - 0.2 * R.bitK), h = (s1 - 0.5) * 4.4 + sin(c * 1.4 + i) * 0.3; _o.position.set(B.x + sin(w) * r, max(e.y + 0.3, cy + h), B.z + cos(w) * r); _o.rotation.set(c + i, w, c * 0.7 + i); _o.scale.setScalar(max(0.001, R.bitK * (0.7 + 0.6 * s2))); }
      _o.updateMatrix(); R.bits.setMatrixAt(i, _o.matrix);
    }
    R.bits.instanceMatrix.needsUpdate = true;
  }
  // the three marbles run along their lanes
  for (const [i, g] of R.marbles.entries()) { const on = m === 'marbles' && t > H && t < H + 1, k = (t - H) * 26; g.visible = on; if (on) { const a = B.p[i], x = B.x + sin(a) * (R0 + k), z = B.z + cos(a) * (R0 + k); g.position.set(x, ground(x, z) + 0.62, z); g.rotation.set(k * 1.5, a, 0, 'YXZ'); } }
  if (ph === 'dead') {
    const k = t - BANG; if (k > 0 && !R.bang) { R.bang = true; const col = HEAT[3]; epic.impact(B.x, B.z, { power: 1.5, r: 24, color: col[0], stone: PLUM, dusty: '#e9d3c0' }); epic.flash(col[1], 0.9); epic.sparks(B.x, cy, B.z, { n: 60, power: 2, color: col[0] }); epic.embers(B.x, B.z, { r: 9, n: 40, color: col[0], h: 4 }); }
    R.root.scale.setScalar(k > 0 ? max(0.001, 0.36 * (1 - ease((t - 9.2) / 0.5))) : 1); if (t > 9.6 && !R.gone) { R.gone = true; spawn('elemBurst', { x: B.x, y: e.y + 0.8, z: B.z, element: 'lumen', radius: 2 }); }
  } else { R.gone = R.bang = false; R.root.scale.setScalar(1); }
  void abs;
}
