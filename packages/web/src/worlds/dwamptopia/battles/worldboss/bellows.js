// worldboss/bellows.js: how Wyndlass moves. index.js decides what it does; this file only poses the body (figures.js) for it.
// Its feet stay where they were put, for walking and for turning (motion.js), and its legs reach from the hips to those feet.
import { heightAt } from '../../../../core.js';
import { spawn } from '../../../../rendering/fx.js';
import { mover, walker, spring, wrap, clamp01, smooth } from './motion.js';

const { min, max, sin, cos, abs, hypot, asin, atan2, PI } = Math, HIP = 2.4;
const FEET = [{ x: -1.75, z: 1.7 }, { x: 1.75, z: 1.7 }, { x: -1.85, z: -1.8 }, { x: 1.85, z: -1.8 }];
// fwd, up, pitch (+ nose down), roll, twist: the trunk. hp, hy, hz: the head's nod, turn and reach. horn: the trumpet flares. lung: full or empty.
// paw, pawX, pawUp: the striking front foot (forward, inward, up). rear, rearZ: both front feet. hind: the back feet. leap: all of it off the ground.
const CH = ['fwd', 'up', 'pitch', 'roll', 'twist', 'hp', 'hy', 'hz', 'horn', 'lung', 'paw', 'pawX', 'pawUp', 'rear', 'rearZ', 'hind', 'leap', 'tail'];
const BLOWS = {
  claw: { snap: 0.12, hold: 0.12, set: 0.7, quiver: { pawUp: 0.05 },
    ready: { fwd: -0.5, up: 0.1, pitch: -0.16, roll: 0.2, twist: 0.34, hy: -0.3, hp: 0.12, pawUp: 2.3, paw: 0.5, pawX: -0.9, lung: 0.25 },
    blow: { fwd: 1.0, up: -0.35, pitch: 0.14, roll: -0.16, twist: -0.42, hy: 0.25, hp: 0.1, pawUp: 0.25, paw: 2.5, pawX: 2.4, tail: 0.6, lung: -0.1 },
    after: { fwd: 0.6, up: -0.3, pitch: 0.1, roll: -0.1, twist: -0.25, paw: 1.7, pawX: 1.5 } },
  charge: { snap: 0.1, hold: 'act', set: 0.75, quiver: { fwd: 0.05, roll: 0.02 },
    dip: { fwd: -0.5, pitch: -0.1, pawUp: 0.7, paw: 0.8, hp: -0.1 }, ready: { fwd: -1.5, up: -0.65, pitch: 0.17, hp: 0.45, hz: -0.3, paw: -0.5, lung: 0.35, hind: 0.35, tail: 0.5 },
    blow: { fwd: 0.6, up: 0.15, pitch: 0.06, hp: 0.3, hz: 0.35, rear: 0.75, rearZ: 1.7, hind: -1.4, leap: 0.3, tail: -0.3, lung: -0.15 },
    after: { fwd: -0.7, up: -0.45, pitch: -0.14, rearZ: 0.9, hp: -0.15, hind: 0.7, tail: 0.3 } },
  gust: { snap: 0.1, hold: 0.5, set: 0.85, quiver: { lung: 0.04, hp: 0.015 },
    ready: { fwd: -0.9, up: 0.1, pitch: -0.2, hp: -0.42, hz: -0.35, horn: -0.3, lung: 0.75, hind: 0.2, tail: 0.6 },
    blow: { fwd: 0.35, up: -0.35, pitch: 0.12, hp: 0.12, hz: 0.6, horn: 1, lung: -0.45, tail: -0.4 }, after: { fwd: -0.5, up: -0.25, pitch: 0.06, hp: 0.3, lung: -0.25, horn: 0.1 } },
  stomp: { snap: 0.13, hold: 0.24, set: 0.66, quiver: { pitch: 0.012 },
    dip: { up: -0.6, pitch: 0.14, hp: 0.2 }, ready: { fwd: -1.0, up: 0.85, pitch: -0.62, hp: 0.35, rear: 2.6, rearZ: 0.5, hind: 0.25, lung: 0.45, tail: -0.5 },
    blow: { fwd: 0.35, up: -0.75, pitch: 0.2, hp: 0.25, hz: 0.1, rearZ: 0.45, lung: -0.25, tail: 0.9 }, after: { fwd: 0.1, up: -0.55, pitch: 0.12, hp: 0.3, rearZ: 0.3 } },
  rocks: { snap: 0.16, hold: 0.3, set: 0.5, quiver: { hy: 0.16, twist: 0.05, hz: 0.12 },
    ready: { fwd: -0.1, up: -0.85, pitch: 0.36, hp: 0.62, hz: 0.25, horn: 0.3, lung: 0.35, rearZ: 0.5, hind: -0.2, tail: 0.9 },
    blow: { fwd: -0.4, up: 0.25, pitch: -0.3, hp: -0.75, hz: 0.4, horn: 0.9, rear: 0.5, lung: -0.3, tail: -0.5 }, after: { fwd: -0.3, up: -0.15, pitch: -0.05, hp: -0.15, lung: -0.15 } },
  gale: { snap: 0.12, hold: 'act', set: 0.7, quiver: { twist: 0.02 },
    ready: { up: -0.8, twist: -0.75, hy: -0.4, roll: 0.08, lung: 0.4, tail: 0.6 }, blow: { up: 0.5, leap: 0.9, roll: -0.12, hp: 0.15, twist: 0.2, lung: -0.2, tail: -0.4 }, after: { up: -0.55, twist: 0.2, pitch: 0.06 } },
  // the last resort: it drinks the whole wind, and gives it back at once
  storm: { snap: 0.14, hold: 0.7, set: 0.9, quiver: { lung: 0.09, roll: 0.03, hp: 0.03 },
    dip: { up: -0.75, pitch: 0.2, hp: 0.5, lung: -0.4 }, ready: { fwd: -1.1, up: 0.35, pitch: -0.34, hp: -0.6, hz: -0.2, horn: 0.7, lung: 1.25, rear: 0.5, rearZ: -0.2, tail: 1 },
    blow: { fwd: 0.7, up: -0.7, pitch: 0.2, hp: 0.05, hz: 0.8, horn: 1.5, lung: -0.6, tail: -0.6 }, after: { fwd: 0.2, up: -1.0, pitch: 0.2, hp: 0.5, lung: -0.45, roll: 0.05 } },
};
const SLEEP = { up: -1.35, hp: 0.32, hz: -0.1, rearZ: 0.7, hind: 0.6, pitch: 0.03, lung: -0.1 };
const HOWL = { fwd: -0.5, up: 0.15, pitch: -0.24, hp: -0.55, hz: 0.3, horn: 0.9, lung: 0.4, tail: 0.6 };
const REEL = { fwd: -1.0, up: 0.1, pitch: -0.32, roll: 0.14, hy: 0.4, hp: -0.3, rear: 0.9, lung: -0.1, tail: -0.6 };
const KNEEL = { fwd: 0.1, up: -1.1, pitch: 0.2, roll: 0.13, hp: 0.02, hz: -0.25, hy: -0.2, rearZ: -0.6, lung: -0.35, tail: -0.7 };
const TIRED = { up: -0.24, hp: 0.16, roll: 0.03 };
const LIE = { up: -1.55, pitch: 0.06, roll: 0.62, hp: 0.35, hy: 0.25, rearZ: 0.9, hind: -0.5, lung: -0.6, tail: -0.9 };

const mix = (a, b, k) => { const o = {}; for (const c of CH) o[c] = (a[c] || 0) + ((b[c] || 0) - (a[c] || 0)) * k; return o; };

/** Called once: the parts above the legs hang on one trunk from here on. */
function dress(rig) {
  const G = rig.body.constructor, trunk = new G(); trunk.position.y = HIP; trunk.rotation.order = 'YXZ'; rig.root.add(trunk);
  rig.at = {};
  for (const k of ['body', 'lungs', 'head', 'tail']) { const o = rig[k]; trunk.add(o); o.position.y -= HIP; rig.at[k] = o.position.clone(); }
  rig.trunk = trunk; rig.v = trunk.position.clone();
  return { M: mover(CH), W: walker(FEET, { swing: 0.22, reach: 1.15, lift: 0.7 }), hit: spring(70, 9), lean: spring(40, 9), sway: spring(26, 5), lung: spring(120, 8), yaw: null, x: 0, z: 0, vx: 0, vz: 0, spin: 0, spun: -1, flash: 0, tired: 0, breath: 0, slope: 0, tilt: 0 };
}
export const forget = (rig) => { if (rig && rig.life) rig.life.yaw = null; };

/** B: the fight as index.js keeps it. m: the blow now, with windup, active, recover in seconds as they really run. */
export function pose(rig, e, B, m, dt, near) {
  const L = rig.life || (rig.life = dress(rig)), M = L.M, ph = B.phase, dead = ph === 'dead', R = rig.root, T = rig.trunk;
  dt = min(dt, 0.05); if (!(dt > 0)) return;
  if (L.yaw === null || hypot(e.x - L.x, e.z - L.z) > 12) { L.yaw = e.yaw; L.x = e.x; L.z = e.z; L.vx = L.vz = 0; }
  const k8 = 1 - Math.exp(-9 * dt); L.vx += ((e.x - L.x) / dt - L.vx) * k8; L.vz += ((e.z - L.z) / dt - L.vz) * k8; L.x = e.x; L.z = e.z;
  const twist = wrap(e.yaw - L.yaw), turn = max(-1, min(1, twist * 7)) * min(5.5, 1.2 + abs(twist) * 7); L.yaw = wrap(L.yaw + (abs(turn * dt) > abs(twist) ? twist : turn * dt));

  // what it is doing
  const swinging = (ph === 'windup' || ph === 'active' || ph === 'recover') && m && !B.turned;
  if (dead) {
    const t = B.deadT; M.hold(t < 0.75 ? 'reel' : t < 1.9 ? 'kneel' : 'lie', t < 0.75 ? mix(REEL, HOWL, 0.4) : t < 1.9 ? KNEEL : LIE, t < 0.75 ? 0.28 : t < 1.9 ? 0.3 : 0.95);
  } else if (swinging) {
    const c = BLOWS[B.move], t = ph === 'windup' ? min(B.t, m.windup - 0.001) : ph === 'active' ? m.windup + B.t : m.windup + m.active + B.t;
    M.play(B.move + B.seq + '.' + B.galeLeft, c.hold === 'act' ? { ...c, hold: m.active } : c, t, m.windup, m.windup + m.active + m.recover);
  } else if (B.turned) M.hold('turned', REEL, 0.1);
  else if (ph === 'stagger') M.hold(B.t < 0.35 && B.reel ? 'reel' : 'kneel', B.t < 0.35 && B.reel ? REEL : KNEEL, 0.22);
  else if (ph === 'rest') M.hold('sleep', SLEEP, 0.9);
  else if (ph === 'roar') { const till = B.fresh ? 1.45 : 0.45, end = B.fresh ? 3.7 : 2.1; M.hold(B.t < till ? 'draw' : B.t < end ? 'howl' : 'glare', B.t < till ? { up: -0.7, pitch: 0.16, hp: 0.45, lung: 0.4 + 0.6 * min(1, B.t / till), hind: 0.2, tail: 0.4 } : B.t < end ? { ...HOWL, up: 0.45, rear: 0.7, horn: 1.3 } : { up: -0.2, hp: 0.25, fwd: 0.4 }, B.t < till ? till * 0.8 : 0.22); }
  else M.rest(0.3);
  const q = M.step(dt), side = B.seq % 2 ? 1 : 0, s = B.move === 'claw' && swinging ? (side ? 1 : -1) : 1;

  // life: breath, tiredness, blows it takes, the lag of a heavy body
  L.tired += ((B.stage === 3 && !dead && ph !== 'rest' ? 1 : 0) - L.tired) * (1 - Math.exp(-1.5 * dt));
  L.breath += dt * (ph === 'rest' ? 1.1 : dead ? max(0, 1.5 - B.deadT * 0.4) : 2.3 + 2.2 * L.tired);
  const breath = sin(L.breath), flash = min(1, e.hitFlash || 0); if (flash > L.flash + 0.3) { L.hit.kick(-1.7); L.sway.kick(L.breath % 2 > 1 ? 0.8 : -0.8); } L.flash = flash;
  L.hit.to(0, dt); L.sway.to(0, dt);
  const f = L.vx * sin(L.yaw) + L.vz * cos(L.yaw), moving = ph === 'chase' || ph === 'home' || ph === 'rest' || ph === 'roar';
  L.lean.to(moving ? max(-0.12, min(0.12, f * 0.018)) : 0, dt);

  // the gale: one whole turn in the air for each blow
  if (B.move === 'gale' && ph === 'active' && L.spun !== B.seq * 10 + B.galeLeft) { L.spun = B.seq * 10 + B.galeLeft; L.spin = PI * 2; }
  if (L.spin > 0) L.spin = max(0, L.spin - dt * (2.5 + L.spin * 3.2));
  const yaw = L.yaw - L.spin, y0 = e.y;
  R.rotation.set(0, yaw, 0); R.scale.set(1, 1, 1);

  // the ground under it: feet on the slope, the trunk with it
  const sY = sin(yaw), cY = cos(yaw), at = (x, z) => max(heightAt(e.x + x * cY + z * sY, e.z - x * sY + z * cY), 0) - y0;
  if (near) { const kS = 1 - Math.exp(-7 * dt), h = FEET.map((p) => at(p.x, p.z)); L.slope += (atan2((h[2] + h[3] - h[0] - h[1]) / 2, 3.5) - L.slope) * kS; L.tilt += (atan2((h[1] + h[3] - h[0] - h[2]) / 2, 3.6) - L.tilt) * kS; }
  const planted = !moving, w = L.W.step(e.x, e.z, yaw, moving ? L.vx : 0, moving ? L.vz : 0, dt, planted);
  if (w.down >= 0 && near && moving && ph !== 'rest') { const p = FEET[w.down]; spawn('dust', { x: e.x + p.x * cY + p.z * sY, z: e.z - p.x * sY + p.z * cY, radius: 0.9 }); }

  const tired = L.tired, low = tired * TIRED.up - 0.09 * w.weight;
  T.position.set(-0.16 * w.sway, HIP + q.up + low + q.leap + 0.06 * breath * (1 + tired) - 0.25 * abs(L.hit.v) * 0.3, q.fwd + 0.9 * L.hit.v * 0.25);
  T.rotation.set(q.pitch + L.lean.v + L.slope + 0.5 * L.hit.v * 0.3, q.twist * s, q.roll * s + L.tilt + 0.035 * w.sway + 0.12 * L.sway.v + tired * TIRED.roll * breath + (ph === 'stagger' ? 0.035 * sin(B.t * 5) : 0));

  // legs: from the hip to where the foot stands
  const v = rig.v, paw = side ? 1 : 0;
  for (let i = 0; i < 4; i++) {
    const p = FEET[i], g = rig.legs[i], o = w.feet[i], front = i < 2, hit = front && i === paw && (B.move === 'claw' || B.move === 'charge') && swinging;
    const fx = p.x + o.x * (L.spin > 0 ? 0 : 1) - (hit ? Math.sign(p.x) * q.pawX : 0), fz = p.z + (L.spin > 0 ? 0 : o.z) + (front ? q.rearZ : q.hind) + (hit ? q.paw : 0);
    const fy = o.up + (front ? max(0, q.rear) : 0) + (hit ? max(0, q.pawUp) : 0) + max(0, q.leap) + (near ? max(-0.9, min(0.9, at(fx, fz))) : 0);
    v.set(p.x, 0, p.z).applyEuler(T.rotation).add(T.position); g.position.copy(v);
    const dx = fx - v.x, dy = min(-0.4, fy - v.y), dz = fz - v.z, len = hypot(dx, dy, dz);
    g.rotation.set(atan2(-dz, -dy), 0, asin(max(-0.95, min(0.95, dx / len)))); g.scale.set(1, max(0.42, min(1.45, len / HIP)), 1);
  }

  // head, lungs, tail: each a little later than the trunk
  const A = rig.at, shut = ph === 'rest' || dead, broke = B.broke;
  rig.head.position.set(A.head.x, A.head.y + 0.05 * breath, A.head.z + q.hz);
  rig.head.rotation.set(q.hp + tired * TIRED.hp - 0.05 * breath - 0.7 * L.hit.v * 0.4, q.hy * s + (moving && !shut ? 0.35 * max(-1, min(1, twist)) : 0), -0.1 * L.sway.v);
  rig.head.scale.set(1 + 0.05 * q.horn, 1 + 0.05 * q.horn, 1 + 0.13 * q.horn);
  L.lung.to(q.lung, dt); const full = max(0.42, 1 + L.lung.v * (broke ? 0.35 : 0.6) + (0.05 + 0.05 * tired) * breath);
  rig.lungs.scale.set(full * (broke ? 0.62 : 1), full * (broke ? 0.45 : 1), (0.7 + 0.3 * full) * (broke ? 0.85 : 1));
  rig.lungMat.emissiveIntensity = max(0, dead ? 0.35 - B.deadT * 0.15 : 0.25 + max(0, L.lung.v) * 1.1 + (B.stage - 1) * 0.2 + tired * 0.25 * sin(L.breath * 2));
  rig.tail.rotation.set(-0.35 * q.tail + 0.05 * breath, sin(L.breath * 0.75) * 0.3 - 0.5 * q.twist * s + 0.3 * L.sway.v, 0);
  const beat = L.breath % 9; rig.eye.scale.y = shut && !(dead && B.deadT < 1.4) ? 0.12 : ph === 'stagger' ? 0.4 : beat < 0.3 ? 0.12 : 1 - 0.3 * clamp01(q.lung);
  rig.brow.position.y = 1.0 - 0.18 * clamp01(q.lung + 0.5 * tired) - (ph === 'rest' ? 0.12 : 0);

  if (dead) {                                                      // a last reel, the knees, its side; then the wind takes it home
    const t = B.deadT, b = B.fallen || (B.fallen = {});
    const once = (k, at0, f2) => { if (t >= at0 && !b[k]) { b[k] = 1; if (near) f2(); } };
    once('knee', 0.98, () => { spawn('dust', { x: e.x + sY * 2, z: e.z + cY * 2, radius: 3 }); });
    once('side', 2.7, () => { spawn('dust', { x: e.x, z: e.z, radius: 5 }); });
    once('wind', 4.4, () => spawn('ring', { x: e.x, z: e.z, radius: 7, speed: 6, dur: 1.1, width: 0.9 }));
    const g = smooth((t - 4.4) / 1.7);
    if (g > 0) { R.position.y = e.y + 4.5 * g * g; R.scale.set(max(0.001, 1 - g), max(0.001, 1 - 0.7 * g) * (g > 0.98 ? 0.001 : 1), max(0.001, 1 - g)); R.visible = g < 0.985; }
  }
}
