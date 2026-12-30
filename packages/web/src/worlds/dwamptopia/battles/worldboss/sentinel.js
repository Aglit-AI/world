// worldboss/sentinel.js: how the Glasswright Sentinels move. Shape and numbers stay in enemies.js and data.js; this file poses them,
// with the tools of motion.js. A tall frame of lead and glass: the blow starts in the hips, the blades arrive last, and it is heavy to stop.
// Below a third of its health its panes crack for good: splinters circle it, one arm drags, the light inside shows.
import { mover, spring, walker, smooth, clamp01 } from './motion.js';
import { lifeOf, common, blowOf } from './bodies.js';
import { spawn, shake } from '../../../../rendering/fx.js';
const { sin, cos, max, min, abs, asin, acos, atan2, PI } = Math;

// fwd, down (hips lower): metres. pitch, roll, twist: of the waist. arms x: forward is minus, z: out to the side is plus on either side,
// y: to the back is plus on either side. bend: the blades at the wrist, forward is minus. lens, core: how much bigger. split: feet apart.
const CH = ['fwd', 'down', 'pitch', 'roll', 'twist', 'aLx', 'aLy', 'aLz', 'aRx', 'aRy', 'aRz', 'bend', 'lens', 'core', 'split'];
const BLOWS = {
  cleave: { snap: 0.13, hold: 0.15, set: 0.62, quiver: { aRz: 0.02 },
    ready: { fwd: -0.35, down: 0.22, pitch: -0.14, roll: 0.1, twist: 0.85, aRz: 1.95, aRy: 0.75, aLx: -0.5, aLz: 0.35, bend: 0.35, split: 0.5 }, blow: { fwd: 0.85, down: 0.3, pitch: 0.36, roll: -0.12, twist: -0.8, aRz: 1.05, aRy: -1.15, aLx: 0.7, aLz: 0.5, split: 0.9 },
    after: { fwd: 0.7, down: 0.26, pitch: 0.28, twist: -1.0, aRz: 0.6, aRy: -1.1, aLx: 0.35, aLz: 0.25, split: 0.7 } },
  pound: { snap: 0.14, hold: 0.24, set: 0.66, quiver: { pitch: 0.015 },
    dip: { down: 0.3, pitch: 0.24, aLx: 0.3, aRx: 0.3, split: 0.3 }, ready: { fwd: -0.3, pitch: -0.34, aLx: -2.6, aRx: -2.6, aLz: 0.12, aRz: 0.12, bend: 0.55, lens: 0.3 }, blow: { fwd: 0.45, down: 0.42, pitch: 0.82, aLx: -0.72, aRx: -0.72, aLz: 0.16, aRz: 0.16, split: 0.8 },
    after: { fwd: 0.4, down: 0.36, pitch: 0.66, aLx: -0.6, aRx: -0.6, aLz: 0.2, aRz: 0.2, split: 0.7 } },
  lance: { snap: 0.1, hold: 'act', set: 0.7, quiver: { roll: 0.012, lens: 0.1 },
    ready: { fwd: 0.2, down: 0.2, pitch: 0.2, aLx: 0.6, aRx: 0.6, aLz: 0.9, aRz: 0.9, aLy: 0.5, aRy: 0.5, lens: 1.1, core: 1.6, split: 0.6 }, blow: { fwd: -0.45, down: 0.12, pitch: -0.24, aLx: -0.2, aRx: -0.2, aLz: 1.35, aRz: 1.35, aLy: 0.7, aRy: 0.7, lens: 1.5, core: 2.6, split: 0.9 },
    after: { fwd: -0.3, down: 0.24, pitch: 0.3, aLz: 0.2, aRz: 0.2, lens: -0.25, split: 0.5 } },
  whirl: { snap: 0.16, hold: 'act', set: 0.65,
    ready: { down: 0.34, pitch: 0.16, twist: -1.15, aLz: 0.9, aRz: 0.9, aLy: -0.7, aRy: 0.7, split: 0.5 }, blow: { down: 0.16, pitch: 0.1, aLz: 1.32, aRz: 1.32, lens: 0.5, split: 0.35 }, after: { down: 0.4, pitch: 0.42, roll: 0.16, aLx: -0.4, aRx: -0.25, aLz: 0.25, aRz: 0.3, split: 0.6 } },
  // the last resort: both blades in the ground, all its light drawn in, and then the panes burst outward
  shatter: { snap: 0.12, hold: 0.3, set: 0.34, quiver: { roll: 0.03, pitch: 0.02, lens: 0.15 },
    dip: { pitch: -0.3, aLx: -2.6, aRx: -2.6, lens: 0.4 }, ready: { down: 0.5, pitch: 0.74, aLx: -0.7, aRx: -0.7, aLz: 0.36, aRz: 0.36, lens: 1.5, core: 2.4, split: 0.7 }, blow: { down: 0, pitch: -0.42, aLx: 0.3, aRx: 0.3, aLz: 1.95, aRz: 1.95, lens: 2.2, core: 4.2 },
    after: { down: 0.55, pitch: 0.72, aLx: -0.62, aRx: -0.75, aLz: 0.2, aRz: 0.2, lens: -0.4, core: -0.4, split: 0.6 } },
};
const REEL = { fwd: -0.6, down: 0.12, pitch: -0.42, roll: 0.16, twist: 0.3, aLx: -0.7, aRx: -0.4, aLz: 1.0, aRz: 1.25, split: 0.6 };
const KNEEL = { down: 0.58, pitch: 0.6, aLx: -0.55, aRx: -0.62, aLz: 0.14, aRz: 0.2, lens: -0.3, split: 0.7 };              // held up by its own blades
const WORN = { down: 0.14, pitch: 0.2, roll: -0.09, aLx: 0.16, aRx: -0.25, aRz: 0.14, split: 0.25, core: 0.9 };
const HELD = {}; for (const id in BLOWS) HELD[id] = { ...BLOWS[id] };
const FEET = [{ x: -0.32, z: 0 }, { x: 0.32, z: 0 }], HIP = 1.5, THIGH = 0.72, SHIN = 0.78, N = 9;
const corner = (a, b, c) => acos(max(-1, min(1, (a * a + b * b - c * c) / (2 * a * b))));       // the angle between two sides of a triangle

/** The splinters and the cracks: made once for each figure, shown only when it is worn. */
function pieces(rig) {
  if (rig.bits) return rig.bits;
  const p = rig.p, Mesh = p.lens.constructor, bits = [], cracks = [];
  const plain = (m) => { m.userData.noOutline = m.userData.noShadow = true; m.castShadow = false; m.visible = false; return m; };
  for (let i = 0; i < N; i++) { const m = plain(new Mesh(p.lens.geometry, p.lens.material)); rig.root.add(m); bits.push(m); }
  for (const [x, y, r, l] of [[-0.42, 1.24, 0.6, 0.5], [-0.3, 0.52, -0.6, 0.55], [-0.12, 0.36, 0.7, 0.4], [0.4, 1.2, -0.7, 0.42], [0.34, 0.5, 0.45, 0.5], [0.05, 1.28, -0.4, 0.36], [0.5, 0.78, 0.9, 0.3]]) { const m = plain(new Mesh(p.lens.geometry, p.lens.material)); const w = y > 1 ? 0.77 - (y - 1) * 0.5 : 0.77 - (1 - y) * (1 - y) * 0.45; m.position.set(x, y, Math.sqrt(max(0, w * w - x * x)) + 0.012); m.rotation.set(y > 1 ? -0.4 : 0.25, asin(x / w), r); m.scale.set(0.12, l * 1.9, 0.12); p.upper.add(m); cracks.push(m); }
  return (rig.bits = { bits, cracks });
}

export function sentinel(e, rig, a) {
  const L = lifeOf(e, () => ({ M: mover(CH), W: walker(FEET, { swing: 0.3, reach: 0.72, lift: 0.3 }), lag: spring(70, 9), swing: spring(42, 6), wrist: [0, 1].map(() => ({ x: 0, z: 0, a: spring(130, 14), b: spring(130, 14) })), spin: 0 })), dt = common(e, a, L, 3.4), M = L.M, p = rig.p, R = rig.root, S = rig.baseScale || 1;
  const b = blowOf(e), id = b.on ? b.a.id : '', standing = b.on || e._stun || e._dying;
  if (e._dying) {
    if (!L.dead) { L.dead = true; if (e._deathDur > 0.3) e._deathDur = 3.3; }
    const t = e._deathT;
    if (t < 0.55) M.hold('fall0', { ...REEL, pitch: -0.6, core: 2.5, lens: 1 }, 0.2);           // thrown back,
    else M.hold('fall1', { ...KNEEL, core: 1 }, 0.42);                                          // caught on its blades once more, and then it tips
  } else if (e._stun) {
    if (e.staggerT > 1.7) L.over = true;
    if (L.over && e.staggerT > 0.5) M.hold('kneel', KNEEL, 0.34); else M.hold('reel', L.over ? WORN : REEL, L.over ? 0.45 : 0.12);
  } else {
    L.over = false;
    if (HELD[id]) { const c = HELD[id]; if (BLOWS[id].hold === 'act') c.hold = b.act; M.play(id + (e._atkN || 0), c, b.t, b.W, b.len); }
    else if (L.tired > 0.05) M.hold('worn', WORN, 0.35);
    else M.rest(0.32);
  }
  const q = M.step(dt), hit = L.hit.v, flip = id === 'cleave' && (e._atkN || 0) % 2 === 1 && L.tired < 0.5 ? -1 : 1, breath = sin(a.t * (1.4 + 2.4 * L.tired));
  if (flip < 0) { for (const c of ['x', 'y', 'z']) { const v = q['aL' + c]; L['f' + c] = v; } }
  const l = flip < 0 ? { x: q.aRx, y: q.aRy, z: q.aRz } : { x: q.aLx, y: q.aLy, z: q.aLz }, r = flip < 0 ? { x: L.fx, y: L.fy, z: L.fz } : { x: q.aRx, y: q.aRy, z: q.aRz };
  // ---- feet: put down one after the other, also when it only turns
  const W = L.W.step(e.x, e.z, e.yaw, standing ? 0 : L.vx, standing ? 0 : L.vz, dt, standing);
  if (W.down >= 0 && !e._dying && abs(L.vx) + abs(L.vz) > 1.2) shake(0.035, 0.08);
  const down = q.down + 0.07 * W.weight, turnK = id === 'whirl' && e.state === 'active' ? clamp01(e.stateT / b.act) : 0, spin = turnK * 10 * PI * (1.15 - 0.15 * turnK) * 1;
  R.position.z += (q.fwd - 0.16 * hit) * S;
  const legs = [p.legL, p.legR];
  for (let i = 0; i < 2; i++) {
    const f = W.feet[i], g = legs[i], s = i ? 1 : -1, z = f.z / S - q.fwd * 0.75 + q.split * 0.42 * s * (flip < 0 ? -1 : 1), x = f.x / S + q.split * 0.12 * s, h = HIP - down - f.up / S, d = min(THIGH + SHIN - 0.004, Math.hypot(x, z, h)), lean = -atan2(z, h), bent = PI - corner(THIGH, SHIN, d), up = corner(THIGH, d, SHIN);
    g.position.y -= down; g.rotation.x += lean - up; g.rotation.z += asin(max(-0.6, min(0.6, x / d))); p.shins[i].rotation.x += bent; p.feet[i].rotation.x -= lean - up + bent - 0.5 * f.up;      // the sole stays flat
  }
  if (spin) { p.legL.position.x = 0.32 * -cos(spin); p.legL.position.z = 0.32 * sin(spin); p.legR.position.x = 0.32 * cos(spin); p.legR.position.z = -0.32 * sin(spin); p.legL.rotation.y += spin; p.legR.rotation.y += spin; }
  // ---- waist, then arms: they follow a little late
  const ahead = L.vx * sin(e.yaw) + L.vz * cos(e.yaw), twist = q.twist * flip + spin;
  L.lag.to(ahead * 0.05 + 0.2 * hit, dt); L.swing.to(W.sway, dt);
  p.upper.position.y += -down + 0.02 * breath; p.upper.rotation.x += q.pitch + max(-0.12, min(0.16, ahead * 0.045)) - 0.2 * hit; p.upper.rotation.y += twist + 0.1 * L.swing.v * (standing ? 0 : 1) + (b.on ? 0 : L.lookY * 0.45);
  p.upper.rotation.z += q.roll * flip + 0.07 * L.swing.v + 0.12 * L.tip.v + 0.02 * L.tired * breath;
  p.armL.rotation.x += l.x + L.lag.v + (standing ? 0 : 0.3 * L.swing.v); p.armL.rotation.y -= l.y; p.armL.rotation.z -= l.z + 0.14 * abs(hit);
  p.armR.rotation.x += r.x + L.lag.v - (standing ? 0 : 0.3 * L.swing.v); p.armR.rotation.y += r.y; p.armR.rotation.z += r.z + 0.14 * abs(hit);
  const wrist = (i, g) => { const v = L.wrist[i]; if (dt > 0) { const wx = max(-14, min(14, (g.rotation.x - v.x) / dt)), wz = max(-14, min(14, (g.rotation.z - v.z) / dt)); v.a.to(-0.05 * wx, dt); v.b.to(-0.05 * wz, dt); } v.x = g.rotation.x; v.z = g.rotation.z; p.blades[i].rotation.x += q.bend - 0.1 - 0.05 * breath + v.a.v; p.blades[i].rotation.z += v.b.v; };
  wrist(0, p.armL); wrist(1, p.armR);                                                         // the blades come last, and swing on
  p.armL.position.y -= 0.13 * L.tired; p.armL.rotation.z += 0.1 * L.tired;
  // ---- the lens looks where the hero is; the light in the lantern
  L.spin += dt * (0.8 + 5 * L.tired + 9 * max(0, q.lens));
  p.lens.position.y += 0.05 * sin(a.t * 1.7) + 0.12 * max(0, q.lens) - 0.2 * hit; p.lens.position.x += 0.12 * L.lookY; p.lens.rotation.y += L.spin; p.lens.rotation.z += 0.2 * L.tip.v; p.lens.scale.multiplyScalar(max(0.4, 1 + 0.6 * q.lens));
  const beat = 1 + 0.18 * L.tired * sin(a.t * 9); const glow = max(0, q.core) * 0.3 * beat; p.core.visible = glow > 0.02; p.core.scale.multiplyScalar(max(0.01, 0.5 + 0.45 * glow)); p.core.material.opacity = min(0.85, glow);
  const shut = e._dying ? smooth((e._deathT - 1.9) / 0.2) : e._stun ? 0.55 : max(b.on && b.t < b.W ? 0.3 * smooth(b.t / b.W) : 0, 0.8 * smooth(L.scare / 0.1), 0.18 * L.tired), wink = (a.t + e.id * 0.7) % 3.9 < 0.13 ? 0.88 : 0;
  p.eye.scale.y *= 1 - 0.92 * max(shut, wink); p.brow.position.y -= p.browR * ((e.aggro ? 0.25 : 0) + (b.on ? 0.45 : 0) - 0.5 * (e._stun ? 1 : 0));
  // ---- cracked for good
  if (L.tired > 0.02 || rig.bits) {
    const { bits, cracks } = pieces(rig), k = smooth(L.tired * 1.3), gather = id === 'shatter' ? (b.t < b.W ? smooth(b.t / b.W) : 0) : 0, out = id === 'shatter' && b.t >= b.W ? smooth((b.t - b.W) / 0.22) * (1 - smooth((b.t - b.W - 0.5) / 1.2)) : 0, gone = e._dying ? 1 - smooth((e._deathT - 0.5) / 0.6) : 1;
    L.turn = (L.turn || 0) + dt * (0.9 + 7 * gather);
    for (let i = 0; i < N; i++) { const m = bits[i], w = L.turn * (i % 2 ? 1 : 0.8) + i * 2.4, d = (1.3 + (i % 3) * 0.22) * (1 - 0.45 * gather) + 7 * out; m.visible = k * gone > 0.03; m.position.set(sin(w) * d, 1.3 - down + (i % 5) * 0.4 + 0.08 * sin(a.t * 2 + i), cos(w) * d); m.rotation.set(0.5 * sin(w * 1.3), w, 0.6 * cos(w + i)); const z = max(0.001, k * gone * (1 + 0.5 * gather)); m.scale.set((0.35 + (i % 3) * 0.15) * z, (0.8 + (i % 4) * 0.22) * z, 0.25 * z); }
    for (const c of cracks) c.visible = k > 0.4;
  }
  if (e._dying && e._deathDur > 0.3) {                                                         // it goes over like a cut tree, breaks where it lies, and its light goes out
    const t = e._deathT, tip = clamp01((t - 1.15) / 0.75), g = 1.42 * tip * tip * tip; R.rotation.x += g; R.position.y += 0.6 * sin(g) * S;
    if (tip >= 1 && !L.thud) { L.thud = true; shake(0.35, 0.35); spawn('dust', { x: e.x + sin(e.yaw) * 2, z: e.z + cos(e.yaw) * 2, radius: 3.4 }); spawn('elemBurst', { x: e.x + sin(e.yaw) * 1.8, y: e.y + 0.5, z: e.z + cos(e.yaw) * 1.8, element: e.def.element || 'lumen', radius: 2 }); }
    const f = 1 - smooth((t - 2.6) / 0.65); R.scale.multiplyScalar(max(0.001, f));
  }
}
