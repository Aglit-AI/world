// Sebowl's body: one heavy ball of polished glaze, with a band of pale agate all the way round, half-shut eyes set in the band, a
// mouth as straight as his lanes, three whistling holes in his crown and a gold cap at each end of his axle. Pattern and face turn
// with the ball; the caps point along his axle, and the shine stays where the light is, as on real glaze.
import { spawn } from '../../fx.js';
import { THREE, part, oval, turned, paint, group, solid, eyes, mouth, shade } from '../clay.js';
import { ease, clamp01, ground, turnTo } from '../arena.js';

export const R0 = 2.5;                                  // metres from his middle to his skin
const { sin, cos, min, max, abs, PI, hypot, atan2 } = Math;
const NIGHT = '#33206e', PLUM = '#7a2f9a', ROSE = '#e04f86', CREAM = '#ffe9c4', GOLD = '#f5b93d', TEAL = '#46b9c9';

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
  return { root, body, spin, skin, look, say, shine, caps, stars, marbles, shadow: shade(root, R0 * 0.86), hop: 0, sq: 1, sv: 0, capYaw: 0, hf: 0, open: 1, cross: 0, px: 0, pz: 0, has: false, up: 1, puffT: 0, crack: 0 };
}

const _ax = new THREE.Vector3(), _q = new THREE.Quaternion(), _level = new THREE.Quaternion(), _e = new THREE.Euler();
const damp = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
export function pose(R, B, e, dt) {
  const t = B.t, ph = B.phase, m = ph === 'move' ? B.name : null, c = B.clock, H = m ? B.move.hits[0] : 0, idle = ph === 'rest', roll = (m === 'roll' || m === 'curve' || m === 'rush' || m === 'final' || m === 'back') && t >= H;
  R.hf = max(e.hitFlash || 0, R.hf - dt * 6); e.hitFlash = max(0, (e.hitFlash || 0) - dt * 6); R.skin.emissiveIntensity = R.hf * 0.4 + B.flash * 0.4 + (B.stage - 1) * 0.05;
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
  else if (ph === 'wake') { cross = t > 1.2 ? 1 : 0; talk = t > 1.2 && t < 2.1 ? 1 : 0; const k = clamp01((t - 0.5) / 0.7); hop = 2.6 * 4 * k * (1 - k); want = t < 0.5 ? 1 - 0.2 * ease(t / 0.4) : t < 1.2 ? 1.08 : 1 - 0.2 * max(0, 1 - (t - 1.2) * 4); }
  else if (ph === 'grow') { cross = 1; talk = 1; want = 1 + 0.09 * sin(t * 26); nod = -0.3; }
  else if (ph === 'dead') { cross = 0; worry = 1; dizzy = t < 4 ? 1 : 0; open = t > 4.6 ? 0.1 : 1; talk = t < 3.6 ? 0.5 : 0; up = t > 4 ? 1.4 : 0.4; }
  else if (idle) {
    const k = c % 15; cross = 0;
    if (k > 5 && k < 7.6) { tilt = sin(c * 7) * 0.2; open = 0.12; up = 1.4; }                               // giving himself a shine
    else if (k > 10 && k < 11.2) { const j = (k - 10) / 1.2; hop = 0.7 * 4 * j * (1 - j); up = 1.3; }        // a small, satisfied hop
    else tilt = sin(c * 0.9) * 0.08;
    want = 1 + 0.02 * sin(c * 2.2);
  } else if (ph === 'recover') {                                     // he settles; after a string he pants
    worry = 0.3; cross = 0.3; if (B.string <= 0 && B.stage > 1) { const k = ease((t - 0.2) / 0.4); talk = k * (0.5 + 0.3 * sin(c * 7)); open = 1 - 0.45 * k; worry = 1; want = 1 - k * (0.07 + 0.05 * sin(c * 7)); nod = 0.12 * k; }
  }

  const hold = !(roll || (m === 'roll' || m === 'curve' || m === 'rush' || m === 'final') || ((ph === 'chase' || ph === 'home') && d > 1e-4));
  if (hold) {
    let yaw = B.yaw; if (idle && B.look && hypot(B.look.x - B.x, B.look.z - B.z) < 36) yaw = atan2(B.look.x - B.x, B.look.z - B.z);
    if (m === 'twirl') yaw += t < H ? -1.2 * ease(t / H) : (t - H) * 24;
    if (dizzy) yaw += sin(c * 3) * 0.5;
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
  // steam from the three holes when he means it, dust behind him when he rolls
  R.puffT -= dt; if (R.puffT <= 0 && ((m && m !== 'back' && t < H) || ph === 'grow')) { R.puffT = 0.16; spawn('dust', { x: B.x, y: e.y + R0 * 2 + hop, z: B.z, scale: 0.8, count: 2 }); }
  if (R.puffT <= 0 && roll && d > 0.05) { R.puffT = 0.07; spawn('dust', { x: B.x, y: e.y, z: B.z, scale: 1.2, count: 3 }); }
  // the three marbles run along their lanes
  for (const [i, g] of R.marbles.entries()) { const on = m === 'marbles' && t > H && t < H + 1, k = (t - H) * 26; g.visible = on; if (on) { const a = B.p[i], x = B.x + sin(a) * (R0 + k), z = B.z + cos(a) * (R0 + k); g.position.set(x, ground(x, z) + 0.62, z); g.rotation.set(k * 1.5, a, 0, 'YXZ'); } }
  if (ph === 'dead') { const k = t - 4.6; R.root.scale.setScalar(k > 0 ? max(0.001, 1 - ease(k / 1.6)) : 1); if (k > 0) { R.body.position.y += sin(min(1, k / 1.6) * PI) * 2; R.spin.rotateY(dt * 14); } if (k > 1.5 && !R.gone) { R.gone = true; spawn('elemBurst', { x: B.x, y: e.y + 1.4, z: B.z, element: 'lumen', radius: 3 }); } }
  else { R.gone = false; R.root.scale.setScalar(1); }
  void abs;
}
