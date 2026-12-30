// temples/shade.js: how the Umbral Warden moves. index.js decides what it does; this file only poses the body (worldboss/figures.js).
// It has no feet: it hangs over the floor, leans into its way and swings after it. Its two loose hands do the striking.
import * as THREE from 'three';
import { spawn, shake } from '../../../../rendering/fx.js';
import { toonMat, glowMat } from '../../../../rendering/toon.js';
import { mover, spring, wrap, clamp01, smooth } from '../../battles/worldboss/motion.js';

const { min, max, sin, cos, abs, hypot, PI } = Math;
// fwd, up, pitch (+ forward), roll, twist: the robe. sq: taller or flatter. halo, haloUp: the sundial grows and rises. moon: the dark disc before it.
// a, r, h: a hand's place round the body: how far round to its own side, how far out, how high (all as changes from rest). S: the striking hand,
// O: the other one. big: the striking hand grows into the blow.
const CH = ['fwd', 'up', 'pitch', 'roll', 'twist', 'sq', 'halo', 'haloUp', 'spin', 'moon', 'aS', 'rS', 'hS', 'aO', 'rO', 'hO', 'big'];
const REST = { a: 1.29, r: 1.62, h: 2.1 };
const both = (a, r, h) => ({ aS: a, rS: r, hS: h, aO: a, rO: r, hO: h });
const BLOWS = {
  // a wide stroke with one hand, from behind its shoulder right across
  sweep: { snap: 0.13, hold: 0.14, set: 0.7, quiver: { aS: 0.03 },
    ready: { fwd: -0.35, up: 0.1, pitch: -0.1, roll: -0.14, twist: 0.7, aS: 1.05, rS: 1.3, hS: 0.9, aO: -0.5, rO: 0.1, hO: -0.2, big: 0.5, spin: 2 },
    blow: { fwd: 0.6, up: -0.1, pitch: 0.2, roll: 0.16, twist: -0.75, aS: -2.35, rS: 2.7, hS: -0.95, aO: 0.7, rO: 0.5, hO: 0.3, big: 0.9 },
    after: { fwd: 0.35, pitch: 0.12, twist: -0.45, aS: -2.5, rS: 1.3, hS: -0.9, aO: 0.4, rO: 0.2, big: 0.3 } },
  // it draws itself together, low, and flies forward behind both hands
  dash: { snap: 0.1, hold: 'act', set: 0.72, quiver: { fwd: 0.04, roll: 0.02 },
    dip: { up: 0.35, pitch: -0.14 }, ready: { fwd: -1.0, up: -0.15, pitch: 0.24, sq: -0.17, ...both(0.95, 0.5, -0.6), halo: 0.1, spin: 6 },
    blow: { fwd: 0.5, up: 0.15, pitch: 0.62, sq: 0.1, ...both(-1.0, 1.5, -0.45), big: 0.5 }, after: { fwd: -0.4, pitch: -0.2, ...both(0.3, 0.5, 0.4) } },
  // both hands over its head, then flat on the floor
  nova: { snap: 0.14, hold: 0.26, set: 0.68, quiver: { hS: 0.05, hO: 0.05 },
    dip: { up: -0.2, sq: -0.1, ...both(0.1, 0.2, -0.7) }, ready: { fwd: -0.25, up: 0.75, pitch: -0.2, sq: 0.07, ...both(-0.85, -0.45, 2.75), big: 0.6, haloUp: 0.35, spin: 3 },
    blow: { fwd: 0.2, up: -0.28, pitch: 0.32, sq: -0.17, ...both(-0.35, 0.9, -1.75), big: 1.0 }, after: { up: -0.2, pitch: 0.24, sq: -0.08, ...both(-0.3, 0.6, -1.6), big: 0.5 } },
  // hands wide, then together as if over a candle: the light in the hall jumps to another way
  snuff: { snap: 0.12, hold: 0.3, set: 0.7, quiver: { hS: 0.04, hO: 0.04, roll: 0.015 },
    ready: { fwd: -0.3, up: 0.4, pitch: -0.24, ...both(0.35, 1.7, 1.3), big: 0.5, halo: 0.25, moon: 0.45, spin: 5 },
    blow: { fwd: 0.25, up: -0.05, pitch: 0.18, ...both(-1.14, 0.35, 0.1), big: 0.8, moon: 0.7 }, after: { pitch: 0.1, ...both(-0.8, 0.1, -0.1), moon: 0.2 } },
  // the last resort: a dark disc slides over its sundial, and all it has kept from the light goes out at once
  eclipse: { snap: 0.16, hold: 0.6, set: 0.92, quiver: { hS: 0.06, hO: 0.06, roll: 0.025, moon: 0.03 },
    dip: { up: -0.15, pitch: 0.34, sq: -0.14, ...both(-0.8, -0.3, -0.5), moon: 0.15 },
    ready: { up: 1.25, pitch: -0.22, sq: 0.06, ...both(0.1, 1.1, 2.3), big: 0.8, halo: 0.85, haloUp: 0.7, moon: 1, spin: 9 },
    blow: { up: -0.15, pitch: 0.36, sq: -0.14, ...both(0.2, 2.5, -1.2), big: 1.1, halo: 1.5, haloUp: 0.1, moon: 0 }, after: { up: -0.25, pitch: 0.42, sq: -0.13, ...both(-0.2, 0.3, -1.4), haloUp: -0.2 } },
};
const SLEEP = { up: -0.12, pitch: 0.3, sq: -0.13, ...both(-0.9, -0.55, -0.5), haloUp: -0.12 };
const WAKE = { up: 0.5, pitch: -0.24, sq: 0.06, ...both(0.2, 1.0, 1.0), halo: 0.3, spin: 7 };
const REEL = { fwd: -0.8, up: 0.2, pitch: -0.42, roll: 0.16, twist: 0.3, ...both(0.5, 1.2, 0.8), haloUp: 0.3 };
const BOWED = { fwd: 0.1, up: -0.28, pitch: 0.42, roll: 0.06, sq: -0.16, ...both(-0.45, 0.35, -1.72), haloUp: -0.3 };
const ARMS = { up: 0.3, pitch: -0.3, sq: 0.05, ...both(0.1, 0.9, 1.2), haloUp: 0.5 };

function dress(rig) {
  const trunk = new THREE.Group(), g = rig.g; trunk.rotation.order = 'YXZ';
  for (const o of [...g.children]) if (!rig.hands.includes(o)) trunk.add(o);
  rig.robe.emissive.set('#a98cff');                                          // light turns its violet bright: a golden glow made mud of it
  g.add(trunk); rig.trunk = trunk; rig.haloAt = rig.halo.position.clone();
  g.attach(rig.halo);                                                        // the sundial floats by itself: it comes after, and falls alone
  const moon = new THREE.Group(), disc = new THREE.Mesh(new THREE.CylinderGeometry(0.93, 0.93, 0.12, 30), toonMat('#1b1433')), rim = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.05, 8, 36), glowMat('#ffdf9a', { opacity: 0.95, unique: true }));
  disc.rotation.x = PI / 2; moon.add(disc, rim); moon.visible = false; rig.halo.add(moon); rig.moon = moon;
  return { M: mover(CH), yaw: null, x: 0, z: 0, vx: 0, vz: 0, breath: 0, flash: 0, tired: 0, up: 0, lit: 0, face: 0, lean: spring(34, 7), side: spring(34, 7), hit: spring(70, 9), hx: spring(60, 9), hz: spring(60, 9), hy: spring(80, 11) };
}
const UP = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3(), aim = new THREE.Quaternion();
export const forget = (rig) => { if (rig && rig.life) rig.life.yaw = null; };

/** B: the fight as index.js keeps it. m: the blow now, with windup, active, recover in seconds as they really run. floor: its height. */
export function pose(rig, e, B, m, dt, floor) {
  const L = rig.life || (rig.life = dress(rig)), M = L.M, ph = B.phase, dead = ph === 'dead', g = rig.g, T = rig.trunk;
  dt = min(dt, 0.05); if (!(dt > 0)) return;
  if (L.yaw === null || hypot(e.x - L.x, e.z - L.z) > 6) { L.yaw = e.yaw; L.x = e.x; L.z = e.z; L.vx = L.vz = 0; rig.halo.visible = true; }
  const k9 = 1 - Math.exp(-9 * dt); L.vx += ((e.x - L.x) / dt - L.vx) * k9; L.vz += ((e.z - L.z) / dt - L.vz) * k9; L.x = e.x; L.z = e.z;
  const off = wrap(e.yaw - L.yaw), turn = off * (1 - Math.exp(-11 * dt)); L.yaw = wrap(L.yaw + turn);

  const swinging = (ph === 'windup' || ph === 'active' || ph === 'recover') && m && !B.turned;
  if (dead) { const t = B.deadT; M.hold(t < 0.7 ? 'reel' : t < 1.7 ? 'bowed' : 'arms', t < 0.7 ? REEL : t < 1.7 ? BOWED : ARMS, t < 0.7 ? 0.22 : t < 1.7 ? 0.32 : 0.8); }
  else if (swinging) {
    const c = BLOWS[B.move], t = ph === 'windup' ? min(B.t, m.windup - 0.001) : ph === 'active' ? m.windup + B.t : m.windup + m.active + B.t;
    M.play(B.move + B.seq, c.hold === 'act' ? { ...c, hold: m.active } : c, t, m.windup, m.windup + m.active + m.recover);
  } else if (B.turned) M.hold('turned', REEL, 0.1);
  else if (ph === 'stagger') M.hold(B.t < 0.32 ? 'reel' : 'bowed', B.t < 0.32 ? REEL : BOWED, 0.2);
  else if (ph === 'rest') M.hold('sleep', SLEEP, 0.9);
  else if (ph === 'roar') M.hold(B.t < 0.35 ? 'draw' : 'wake', B.t < 0.35 ? { up: -0.2, pitch: 0.4, sq: -0.18, ...both(-0.9, -0.5, -0.8) } : WAKE, 0.32);
  else M.rest(0.3);
  const q = M.step(dt), s = B.seq % 2 ? 1 : -1;

  // life: it breathes, tires, is pushed by blows, and glows where the light is on it
  L.tired += ((B.stage === 3 && !dead && ph !== 'rest' ? 1 : 0) - L.tired) * (1 - Math.exp(-1.5 * dt));
  L.breath += dt * (ph === 'rest' ? 1.1 : 2 + 1.8 * L.tired);
  const b = sin(L.breath), flash = min(1, e.hitFlash || 0); if (flash > L.flash + 0.3) L.hit.kick(-2.2); L.flash = flash; L.hit.to(0, dt);
  const fwd = L.vx * sin(L.yaw) + L.vz * cos(L.yaw), across = L.vx * cos(L.yaw) - L.vz * sin(L.yaw), gone = dead ? smooth((B.deadT - 2.0) / 1.0) : 0;
  L.lean.to(swinging ? 0 : max(-0.3, min(0.3, fwd * 0.06)), dt); L.side.to(swinging ? 0 : max(-0.25, min(0.25, across * 0.06 + off * 0.35)), dt);
  L.lit += ((B.lit || dead ? 1 : 0) - L.lit) * (1 - Math.exp(-8 * dt));
  rig.robe.emissiveIntensity = 0.42 * L.lit + (dead ? 0.15 * smooth(B.deadT / 2) : 0) + (B.lit && ph === 'stagger' ? 0.25 * abs(sin(B.t * 9)) : 0);

  g.visible = true; g.position.set(e.x, floor, e.z); g.rotation.set(0, L.yaw, 0); g.scale.set(1, 1, 1);
  const low = ph === 'rest' || dead || ph === 'stagger' ? 0.05 : 0.2 - 0.08 * L.tired, up = max(-0.02, low + q.up + 0.09 * b);
  const sq = q.sq + 0.018 * b - 0.09 * abs(L.hit.v) - 0.86 * gone, wide = 1 - sq * 0.45 + 0.1 * gone;
  T.position.set(0, max(0, up - 0.3 * gone), q.fwd * (1 - gone) + 0.35 * L.hit.v);
  T.rotation.set(q.pitch * (1 - gone) + L.lean.v + 0.35 * L.hit.v + 0.07 * L.tired, q.twist * s, q.roll * s - L.side.v + 0.03 * L.tired * sin(L.breath * 0.7));
  T.scale.set(wide, max(0.06, 1 + sq), wide); T.visible = !(dead && B.deadT > 5.2);
  const fade = dead ? 1 - smooth((B.deadT - 4.3) / 0.9) : 1; if (fade < 1) T.scale.multiplyScalar(max(0.001, fade));

  // the hands: round the body, a little late behind its way
  const lx = L.hx.to(max(-0.6, min(0.6, -across * 0.09)), dt), lz = L.hz.to(max(-0.6, min(0.6, -fwd * 0.09)), dt);
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1, S = side === s, a = side * (REST.a + (S ? q.aS : q.aO)) + 0.3 * q.twist * s, r = max(0.35, REST.r + (S ? q.rS : q.rO)), h = REST.h + (S ? q.hS : q.hO), o = rig.hands[i];
    const drop = dead ? smooth((B.deadT - 2.1 - 0.15 * i) / 0.55) : 0, y = max(0.32, h + up * 0.6 + 0.08 * sin(L.breath * 1.3 + i * 1.7));
    o.position.set(sin(a) * r + (swinging ? 0 : lx), y + (0.3 - y) * drop, cos(a) * r + 0.6 * q.fwd + (swinging ? 0 : lz));
    // the sleeve trails back to its shoulder, the more the further the hand is out; on the floor at the end it lies down
    o.rotation.set(1.35 * drop, a - side * REST.a, side * 0.12 * b);
    if (!dead) { way.set(-o.position.x * 0.9, 2.75 + up + q.sq - o.position.y, 0.75 * q.fwd - o.position.z); const far = clamp01((hypot(way.x, way.z) - 1.3) / 1.4 + abs(S ? q.hS : q.hO) * 0.25 * (swinging ? 1 : 0.3)); aim.setFromUnitVectors(UP, way.normalize()); o.quaternion.slerp(aim, 0.85 * far); }
    const z = (1 + (S ? q.big : q.big * 0.45)) * max(0.001, fade); o.scale.set(z, z, z);
  }

  // the sundial: it follows the head, turns with what it is about to do, and is the last thing to fall
  const H = rig.halo, A = rig.haloAt, topple = dead ? clamp01((B.deadT - 2.15) / 0.75) : 0, lift = L.hy.to(q.up + 3.6 * sq + q.haloUp, dt), stand = clamp01(q.moon * 1.4);
  const y0 = A.y + low + lift, drop = topple * topple, bounce = dead && topple >= 1 ? 0.35 * abs(sin((B.deadT - 2.9) * 7)) * Math.exp(-(B.deadT - 2.9) * 4) : 0;
  H.position.set(-0.6 * L.side.v, (dead ? A.y + low + q.up + q.haloUp : y0) * (1 - drop) + 0.14 * drop + bounce, A.z + q.fwd * 0.8 - 0.8 * stand + 4 * T.rotation.x * (1 - stand) * 0.7 * (1 - drop) + 0.9 * drop);
  L.face += dt * (ph === 'rest' ? 0.3 : 1.2 + q.spin); H.rotation.set((PI / 2) * (1 - stand) + (dead ? 0.7 * sin(topple * PI) + bounce * 0.4 : 0.5 * T.rotation.x), 0, L.face * (1 - topple * 0.9));
  const hs = (1 + q.halo + 0.02 * b) * max(0.001, fade); H.scale.set(hs, hs, hs);
  rig.moon.visible = q.moon > 0.02; if (rig.moon.visible) { const c = min(1, q.moon); rig.moon.position.set(-1.0 * (1 - c), 0, 0.12); rig.moon.scale.setScalar(max(0.01, c)); }

  const shut = ph === 'rest' || (dead && B.deadT > 0.9);
  rig.eye.scale.y = shut ? 0.12 : ph === 'stagger' ? 0.4 : (L.breath % 8) < 0.28 ? 0.12 : ph === 'windup' ? 1 - 0.35 * clamp01(B.t * 2) : 1;

  if (dead) {
    const f = B.fallen || (B.fallen = {}), once = (k, at, f2) => { if (B.deadT >= at && !f[k]) { f[k] = 1; f2(); } };
    once('bow', 0.95, () => { shake(0.25, 0.3); spawn('dust', { x: e.x, z: e.z, radius: 2 }); });
    once('light', 1.75, () => { spawn('pillar', { x: e.x, y: floor, z: e.z, radius: 1.5, height: 9, dur: 1.3 }); });
    once('ring', 2.9, () => { shake(0.35, 0.35); spawn('ring', { x: e.x, z: e.z, radius: 7, speed: 9, dur: 0.8, width: 0.9 }); spawn('dust', { x: e.x, z: e.z, radius: 2.4 }); });
    if (B.deadT > 5.25) H.visible = false;
  }
}
