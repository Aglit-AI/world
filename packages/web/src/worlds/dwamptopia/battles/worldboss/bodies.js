// worldboss/bodies.js: how the older great foes move (Bramblemaw, Noctyra). Their shapes, blows and numbers stay in enemies.js and
// data.js; this file only poses them. The blow is drawn on the frame in which it lands, feet stay where they were put, and every
// change is a blend (motion.js).
import { mover, hopper, spring, smooth, clamp01, wrap } from './motion.js';
import { spawn, shake } from '../../../../rendering/fx.js';
import { sentinel } from './sentinel.js';
import * as bramble from './bramblebody.js';
import * as noct from './noctbody.js';
import { G } from '../../../../core.js';
const { sin, cos, min, max, abs, hypot, PI } = Math;

/** What every body keeps between frames. A rig is used again for the next foe, so this hangs on the foe itself. */
export function lifeOf(e, make) {
  if (e._body) return e._body;
  const L = make(); L.x = e.x; L.z = e.z; L.t = null; L.vx = L.vz = 0; L.hp = e.hp; L.hit = spring(120, 11); L.tip = spring(80, 10); L.lookX = 0; L.lookY = 0; L.tired = 0;
  return (e._body = L);
}
/** Time since the last frame, speed, the way it was struck, and where the hero is as seen from its head. */
export function common(e, a, L, eyeY) {
  const dt = L.t === null ? 0 : max(0, min(0.1, a.t - L.t)); L.t = a.t;
  if (dt > 0) { const k = 1 - Math.exp(-12 * dt); L.vx += ((e.x - L.x) / dt - L.vx) * k; L.vz += ((e.z - L.z) / dt - L.vz) * k; if (hypot(e.x - L.x, e.z - L.z) > 4) L.vx = L.vz = 0; }
  L.x = e.x; L.z = e.z;
  const p = G.player.pos, dx = p.x - e.x, dz = p.z - e.z, side = wrap(Math.atan2(dx, dz) - e.yaw);
  // a blow shows as strong as it was: a scratch makes it blink, a heavy one rocks it
  if (e.hp < L.hp) { const f = min(1, (L.hp - e.hp) / e.maxHp * 28); L.hit.kick(1.2 + 7 * f); L.tip.kick((0.6 + 5 * f) * -Math.sign(sin(side) || 1)); L.scare = max(L.scare || 0, 0.16); }
  L.hp = e.hp; L.hit.to(0, dt); L.tip.to(0, dt); L.scare = max(0, (L.scare || 0) - dt);
  const near = hypot(dx, dz), seen = e.aggro && near < 45 && abs(side) < 2.2 && !e._dying, ease = 1 - Math.exp(-6 * dt);
  L.lookY += ((seen ? max(-0.75, min(0.75, side)) : 0) - L.lookY) * ease;
  L.lookX += ((seen ? max(-0.5, min(0.6, Math.atan2(e.y + eyeY - p.y - 1.2, near))) : 0) - L.lookX) * ease;
  const last = (e.boss || e.def.worn) && e._phase >= 2 && e.state !== 'dormant';
  L.tired += ((last ? 1 : 0) - L.tired) * (1 - Math.exp(-1.8 * dt));
  return dt;
}
/** Which blow is being struck, how long it has been going, when it lands and when it is over. */
const _b = { a: null, t: 0, W: 0, len: 0, act: 0, on: false };
export function blowOf(e) {
  const a = e._atk; _b.a = a; _b.on = !!a; if (!a) return _b;
  _b.W = a.windup; _b.act = e.state === 'windup' ? max(a.active || 0.15, 0.05) : e._actDur;
  _b.len = _b.W + _b.act + a.recover / (e._speedMul || 1);
  _b.t = e.state === 'windup' ? min(e.stateT, _b.W) : e.state === 'active' ? _b.W + e.stateT : _b.W + _b.act + e.stateT;
  return _b;
}
/** Turn R about a point that must not move (the hind feet when it rears, the front ones when it bows). */
function tilt(R, pitch, roll, py, pz, px) {
  const c = cos(pitch), s = sin(pitch); R.rotation.x += pitch; R.position.y += py - (py * c - pz * s); R.position.z += pz - (py * s + pz * c);
  if (roll) { const cr = cos(roll), sr = sin(roll); R.rotation.z += roll; R.position.x += px - px * cr; R.position.y += -px * sr; }
}

// ---- Bramblemaw: a hopping, sitting weight ---------------------------------------------------------------------------------
// fwd, up: metres. pitch: + nose down. roll. wide: + flat and broad, - tall and thin. jaw, paws (front feet forward), lift (front feet
// off the ground), puff: throat. lid: 1 shut. petal: the flower quakes. tuck: feet drawn in.
const BRAM = ['fwd', 'up', 'pitch', 'roll', 'yaw', 'wide', 'jaw', 'paws', 'lift', 'puff', 'lid', 'petal', 'tuck'];
const BRAM_BLOWS = {
  chomp: { snap: 0.13, hold: 0.14, set: 0.6, quiver: { jaw: 0.03 },
    ready: { fwd: -0.95, pitch: -0.26, wide: 0.07, jaw: 1.05, lift: 0.35, paws: -0.2, puff: 0.3 }, blow: { fwd: 1.75, pitch: 0.17, wide: -0.03, jaw: 0, paws: 0.5, lid: 0.7 }, after: { fwd: 1.05, pitch: 0.1, wide: 0.08, jaw: 0.32, paws: 0.35 } },
  bellyflop: { snap: 0.2, hold: 0.16, set: 0.86,
    dip: { fwd: -0.35, wide: 0.24, pitch: 0.05, puff: 0.7, lid: 0.35 }, ready: { up: 3.5, pitch: -0.16, wide: -0.12, tuck: 1, jaw: 0.35, paws: -0.8, lift: 0.5 }, blow: { up: 0, pitch: 0.03, wide: 0.42, jaw: 0.6, tuck: 0.4, lid: 1, paws: 1.1 }, after: { wide: 0.2, jaw: 0.4, lid: 0.55, paws: 0.7, pitch: 0.05 } },
  sporeLob: { snap: 0.16, hold: 'act', set: 0.75,
    ready: { pitch: 0.2, wide: 0.16, puff: 1, petal: 0.4, lid: 0.3 }, blow: { pitch: -0.14, wide: -0.05, jaw: 0.4, petal: 1, puff: 0.3, lift: 0.1 }, after: { wide: 0.08, jaw: 0.2, petal: 0.15 } },
  tongue: { snap: 0.09, hold: 'act', set: 0.65,
    ready: { fwd: -0.7, pitch: -0.12, wide: 0.12, puff: 1, jaw: 0.25, lid: 0.45 }, blow: { fwd: 0.65, pitch: 0.06, jaw: 1.05, wide: -0.05, paws: 0.3 }, after: { fwd: 0.1, jaw: 0.35, puff: 0.35, pitch: -0.05 } },
  hatch: { snap: 0.16, hold: 0.2, set: 0.8,
    ready: { wide: 0.2, puff: 1, pitch: 0.12, petal: 0.6, lid: 0.6 }, blow: { wide: -0.12, up: 0.2, pitch: -0.2, jaw: 0.9, petal: 1 }, after: { wide: 0.1, jaw: 0.3 } },
  thrash: { snap: 0.18, hold: 'act', set: 0.75, quiver: { yaw: 0.03 },
    ready: { wide: 0.2, yaw: 0.55, roll: 0.08, jaw: 0.3, paws: -0.3 }, blow: { wide: 0.1, tuck: 0.9, jaw: 0.6, lift: 0.4 }, after: { wide: 0.2, roll: 0.14, lid: 0.6, jaw: 0.5 } },
  rootwall: { snap: 0.15, hold: 0.18, set: 0.7,
    ready: { pitch: -0.46, wide: -0.06, lift: 1, paws: 0.2, jaw: 0.3, puff: 0.6 }, blow: { pitch: 0.15, wide: 0.22, paws: 0.35, jaw: 0.7, lid: 0.8 }, after: { pitch: 0.07, wide: 0.1, jaw: 0.25 } },
  lastgulp: { snap: 0.15, hold: 'act', set: 0.86, quiver: { roll: 0.02, wide: 0.012 },
    dip: { fwd: -0.6, wide: 0.16, puff: 0.5 }, ready: { fwd: -1.0, pitch: -0.34, wide: 0.3, jaw: 1.25, puff: 1, petal: 1, lift: 0.5 }, blow: { fwd: 2.4, pitch: 0.2, jaw: 0, wide: -0.08, paws: 0.7, lid: 0.8 }, after: { fwd: 0.6, pitch: 0.2, wide: 0.26, jaw: 0.7, lid: 0.8 } },
};
const REEL = { pitch: -0.1, roll: 0.03, wide: 0.12, jaw: 0.75, lid: 0.55, fwd: -0.45, paws: 0.2 };
const TOPPLE = { roll: 1.3, up: 1.75, wide: 0.06, jaw: 0.75, lid: 0.45, paws: 0.3 };       // on its side, its trees along the ground
const TIRED = { pitch: 0.07, wide: 0.07, jaw: 0.24, roll: 0.035, puff: 0.35 };
const _held = {};
for (const id in BRAM_BLOWS) _held[id] = { ...BRAM_BLOWS[id] };

function bramblemaw(e, rig, a) {
  const L = lifeOf(e, () => ({ M: mover(BRAM), H: hopper({ air: 0.36, rest: 0.13, gap: 0.55, turn: 0.4, high: 0.62 }), foot: [0, 0] })), dt = common(e, a, L, 3.6), M = L.M, p = rig.p, R = rig.root, S = rig.baseScale || 1;
  const b = blowOf(e), id = b.on ? b.a.id : '', standing = b.on || e._stun || e._dying || e.state === 'intro' || e.state === 'dormant';
  // ---- which pose
  if (e._dying) {
    if (!L.dead) { L.dead = true; e._deathDur = 7.2; }
    const t = e._deathT;
    if (t < 0.9) M.hold('fall0', { pitch: -0.62, jaw: 1.2, lift: 1, wide: -0.1, fwd: -0.8, puff: 1, petal: 1 }, 0.5);        // the last blow drives it up onto its hind legs,
    else if (t < bramble.LAND - 0.24) M.hold('fall1', { pitch: -0.5, roll: 0.2, lift: 0.7, jaw: 0.6, lid: 0.4, fwd: -0.5 }, 0.45);        // it hangs there, swaying,
    else M.hold('fall2', { pitch: 0.12, wide: 0.24 + 0.1 * smooth((t - 2) / 1.6), jaw: 0.3, paws: 0.9, fwd: 1.4, lid: 1 }, 0.24);        // and comes down flat, whole length
  } else if (e._stun) {
    if (e.staggerT > 2.6) L.over = true;
    if (L.over && e.staggerT > 0.55) { M.hold('topple', TOPPLE, 0.42); } else if (L.over) M.hold('up', { wide: 0.16, jaw: 0.3, lid: 0.3 }, 0.5);
    else M.hold('reel', REEL, 0.13);
  } else {
    L.over = false;
    if (b.on && _held[id]) { const c = _held[id]; if (BRAM_BLOWS[id].hold === 'act') c.hold = b.act; M.play(id + (e._atkN || 0), c, b.t, b.W, b.len); }
    else if (e.state === 'intro') { const up = a.intro > (e._phase ? 0.36 : 0.52), end = a.intro > 0.93; M.hold(up ? 'roar' : 'crouch', up ? { pitch: end ? 0 : -0.3, jaw: end ? 0.2 : 1.15, wide: -0.06, puff: 1, lift: end ? 0 : 0.6, petal: 1 } : { pitch: 0.12, wide: 0.22, jaw: 0.08, puff: 0.5, lid: e._phase ? 0.8 : 0.3 }, up ? 0.26 : 0.4); }
    else if (e.state === 'dormant') M.hold('sleep', { lid: 1 }, 0.4);
    else if (L.tired > 0.05) M.hold('tired', TIRED, 0.3);
    else M.rest(0.26);
  }
  const q = M.step(dt), H = L.H;
  // the last breath comes in three heaves, each deeper than the one before, then it is still for a moment and bites
  let gulp = 0;
  if (id === 'lastgulp' && b.t < b.W) { const k = b.t / b.W, on = smooth(k / 0.12) * (1 - smooth((k - 0.84) / 0.06)); gulp = on * (0.4 + 0.6 * k) * sin(min(k, 0.86) / 0.86 * 6 * PI - PI / 2); }
  // struck senseless: it sways, and the sway dies away until it finds its feet
  if (e._stun && !e._dying) L.dizzy = (L.dizzy || 0) + dt; else L.dizzy = 0;
  const daze = L.dizzy ? smooth(L.dizzy / 0.2) * (L.over ? 0.45 : Math.exp(-0.9 * L.dizzy)) : 0, reel = daze * sin(L.dizzy * 7.5);
  // ---- where the feet are: it hops, and turns in the air
  if (e.state === 'dormant') H.set(e.x, e.z, e.yaw);
  H.step(e.x, e.z, e.yaw, standing ? 0 : L.vx, standing ? 0 : L.vz, dt, standing);
  if (H.landed && hypot(L.vx, L.vz) > 1) shake(0.07, 0.12);
  const ox = H.x - e.x, oz = H.z - e.z, cy = cos(e.yaw), sy = sin(e.yaw), breath = sin(a.t * (1.5 + 2.6 * L.tired)), lean = L.hit.v, w = q.wide + H.squash + 0.07 * gulp + 0.045 * daze * sin(L.dizzy * 5.2) + 0.012 * breath * (1 + L.tired * 1.6) + 0.05 * lean;
  let spin = 0;
  if (id === 'thrash' && b.t > b.W) spin = 6 * PI * smooth((b.t - b.W) / b.act);              // three whole turns: it ends where it began
  R.position.x += ox * cy - oz * sy; R.position.z += ox * sy + oz * cy + q.fwd * S; R.position.y += H.up + q.up * S;
  R.rotation.y += wrap(H.yaw - e.yaw) + q.yaw + spin;
  const pit = q.pitch + H.pitch - 0.1 * lean - 0.09 * gulp + 0.05 * daze * sin(L.dizzy * 3.7 + 1), rol = q.roll + 0.09 * L.tip.v + (L.over ? 0.2 : 0.08) * reel + (id === 'lastgulp' ? 0 : 0.012 * sin(a.t * 0.9));
  const flat = 1 - smooth((abs(rol) - 0.3) / 1.5);                                             // rocking: on the edge of its feet. Rolling right over: about its middle
  tilt(R, pit, rol, 0.2, pit < 0 ? -1.5 : 1.5, (rol > 0 ? -2.5 : 2.5) * flat);
  R.scale.y *= 1 - w; R.scale.x *= 1 + w * 0.6; R.scale.z *= 1 + w * 0.6;
  // ---- the parts
  const dorm = e.state === 'intro' && !e._phase ? 1 - smooth((a.intro - 0.22) / 0.34) : a.dorm;      // it takes its time to stand up out of the pond
  p.sink.position.y -= 3.7 * dorm;
  const legs = [p.legL, p.legR], air = H.up > 0.02 ? 1 : 0;
  L.foot[0] += ((air ? 0.75 : 0) - L.foot[0]) * (1 - Math.exp(-16 * dt)); L.foot[1] += (L.foot[0] - L.foot[1]) * (1 - Math.exp(-22 * dt));
  for (let i = 0; i < 2; i++) {
    const g = legs[i]; g.rotation.x += -q.paws * 0.7 - q.lift * 0.75 - L.foot[i] * 0.7 + q.tuck * 0.5; g.position.y += q.lift * 0.28 + q.tuck * 0.3; g.position.z += q.paws * 0.4; g.rotation.z += (i ? 1 : -1) * 0.3 * max(0, w);
  }
  if (id === 'lastgulp' && b.t < b.W) { const beat = sin(b.t * 9) > 0 ? 1 : 0; legs[beat].position.y += 0.22 * clamp01(b.t); }              // it stamps while it draws breath
  const down = clamp01((abs(rol) - 0.8) / 0.4);
  if (down > 0) {                                                                              // on its side it kicks
    const kick = down;
    for (let i = 0; i < 2; i++) legs[i].rotation.x += 0.55 * kick * sin(a.t * 11 + i * 2.6);
    p.jaw.rotation.x += 0.12 * kick * sin(a.t * 6.5); R.rotation.x += 0.05 * kick * sin(a.t * 4.6);
  }
  p.jaw.rotation.x += 0.05 + max(0, q.jaw + 0.26 * gulp + 0.16 * daze * sin(L.dizzy * 6.3)) + 0.05 * L.tired * (1 + breath) + 0.12 * abs(lean); p.jaw.scale.y *= 1 + 0.45 * q.puff + 0.22 * gulp + 0.05 * breath;
  const blinkT = (a.t + 1.3) % 4.7, lid = max(dorm, blinkT < 0.2 ? 0.9 * sin(blinkT / 0.2 * PI) : 0, clamp01(q.lid), 0.85 * smooth(L.scare / 0.1), 0.22 * L.tired);
  for (const eye of p.eyes) { eye.scale.y *= 1 - 0.92 * min(1, lid); eye.rotation.y += L.lookY * 0.85; eye.rotation.x += L.lookX; }
  // the flower and the thorns show how far the fight has gone
  const bl = a.bloom, open = 1 - 0.45 * L.tired;
  p.flower.scale.multiplyScalar(0.75 + 0.6 * bl); p.flower.rotation.x += 0.5 * L.tired - 0.2 * lean; p.flower.rotation.z += sin(a.t * 30) * 0.13 * q.petal + 0.1 * L.tip.v;
  for (let i = 0; i < 6; i++) { const f = p.petals[i]; f.rotation.x += -1.35 + 1.25 * bl * open + 0.5 * L.tired * (i % 2) + sin(a.t * 2 + i) * 0.04; if (i === 1 || i === 4) f.scale.multiplyScalar(max(0.001, 1 - smooth((L.tired - 0.25) / 0.6))); }
  p.thorns.visible = bl > 0.03; const back = 1 + 1.7 * (bl - 1) * (bl - 1) * (bl - 1) + 0.7 * (bl - 1) * (bl - 1);
  p.thorns.scale.multiplyScalar(0.62 + 0.38 * max(0, back) + 0.05 * q.puff);
  p.tongue.visible = false;
  if (id === 'tongue' && b.t > b.W - 0.09 && b.t < b.W + b.act + 0.25) {                        // it is out at its full length when it strikes, and is drawn in again
    const k = b.t < b.W ? (b.t - b.W + 0.09) / 0.09 : b.t < b.W + b.act ? 1 : 1 - smooth((b.t - b.W - b.act) / 0.25);
    p.tongue.visible = true; p.tongue.scale.z *= max(0.05, a.reach * k * k / S);
  }
  if (e._dying && e._deathT > 4.2) R.position.y -= 11 * S * smooth((e._deathT - 4.2) / 3.6) * 1.05;      // the marsh takes it back, whole, slowly
  bramble.live(e, rig, a, dt, b, q, L);
}

// ---- Noctyra: she hangs in the air, so her weight shows in the lean, the turn of the waist and the cloth that comes after ----------
// aL*/aR*: arms (x: forward is minus, z: out to the side, y: across). twist: waist. wing: shards spread. point: shards aim forward.
const NOCT = ['fwd', 'up', 'pitch', 'roll', 'twist', 'aLx', 'aLz', 'aRx', 'aRy', 'aRz', 'glaive', 'wing', 'point', 'halo', 'thin', 'star', 'curl'];
const NOCT_BLOWS = {
  glaive: { snap: 0.12, hold: 0.13, set: 0.62,
    ready: { fwd: -0.5, pitch: -0.12, twist: 0.95, aRz: 1.75, aRy: 0.75, aLx: -0.7, aLz: -0.3, up: 0.15 }, blow: { fwd: 0.95, pitch: 0.24, twist: -0.85, aRz: 1.4, aRy: -1.35, aLx: 0.6, aLz: -0.7, up: -0.25 }, after: { fwd: 0.45, pitch: 0.16, twist: -1.05, aRz: 0.75, aRy: -1.1, aLz: -0.4, up: -0.2 } },
  blink: { snap: 0.08, hold: 0.05, set: 0.75,
    ready: { fwd: -0.7, pitch: -0.2, curl: 0.7, thin: 0.55, aRx: 0.9, aLx: -0.5, up: 0.1 }, blow: { thin: 0.8, pitch: 0.6, aRx: -0.3, curl: 0.3 }, after: { fwd: 0.7, pitch: 0.3, aRx: -1.9, aRz: 0.5, aLx: 0.8, twist: -0.5 } },
  shards: { snap: 0.1, hold: 0.12, set: 0.65,
    ready: { fwd: -0.4, pitch: -0.14, aLx: -0.5, aLz: -1.5, wing: 0.5, point: 0.6 }, blow: { fwd: 0.45, pitch: 0.18, aLx: -1.65, aLz: -0.1, wing: -0.1, point: 1.6 }, after: { fwd: 0.2, aLx: -1.0, point: 0.7 } },
  thunderfall: { snap: 0.14, hold: 'act', set: 0.7,
    ready: { aLz: -2.75, pitch: -0.18, up: 0.4, halo: 0.35, star: 0.8 }, blow: { aLz: -2.0, aLx: -0.7, pitch: 0.12, up: 0.1, halo: 0.6, star: 1 }, after: { aLz: -0.7, pitch: 0.1, up: -0.1 } },
  sunwheel: { snap: 0.14, hold: 'act', set: 0.7,
    ready: { fwd: -0.6, pitch: -0.24, aLx: -0.8, aRx: -0.8, aLz: -0.8, aRz: 0.8, halo: 0.8, star: 1.4, wing: 0.5 }, blow: { fwd: 0.2, pitch: 0.18, aLx: -1.6, aRx: -1.6, halo: 1, star: 2, wing: 0.8 }, after: { pitch: 0.3, aLx: -0.4, aRx: -0.4, up: -0.35, wing: -0.3 } },
  cinderRings: { snap: 0.13, hold: 0.2, set: 0.72,
    ready: { up: 1.35, aRx: -2.75, aLx: -1.1, pitch: -0.16, curl: 0.35 }, blow: { up: -0.4, aRx: -0.55, aLx: 0.5, pitch: 0.34, glaive: -0.4 }, after: { up: -0.35, aRx: -0.5, pitch: 0.26 } },
  meteor: { snap: 0.14, hold: 0.15, set: 0.75,
    ready: { aLz: -2.8, aRz: 2.4, up: 0.6, pitch: -0.24, halo: 0.6, star: 1 }, blow: { aLz: -0.6, aLx: -1.4, aRz: 0.6, up: -0.1, pitch: 0.24 }, after: { aLz: -0.4, pitch: 0.14 } },
  attendants: { snap: 0.2, hold: 0.25, set: 0.7,
    ready: { aLz: -0.5, aRz: 0.5, curl: 0.5, pitch: 0.2, up: -0.2 }, blow: { aLz: -2.1, aRz: 2.1, up: 0.5, pitch: -0.16, wing: 0.6, halo: 0.5 }, after: { aLz: -0.8, aRz: 0.8, wing: 0.2 } },
  starfall: { snap: 0.16, hold: 'act', set: 0.72,
    ready: { curl: 0.9, aLx: -1.2, aRx: -1.2, up: 0.5, pitch: 0.22, wing: -0.4 }, blow: { aLz: -1.7, aRz: 1.7, up: 1.5, pitch: -0.14, wing: 0.9, halo: 0.5, star: 1.2 }, after: { up: -0.3, pitch: 0.3, aLz: -0.3, aRz: 0.3, wing: -0.3 } },
  hollowing: { snap: 0.18, hold: 'act', set: 0.7,
    ready: { aLz: -1.9, aRz: 1.9, up: 0.5, pitch: -0.2, wing: 0.7, star: 1 }, blow: { aLz: -1.0, aRz: 1.0, aLx: -1.0, aRx: -1.0, up: 0.7, pitch: 0.1, wing: -0.3, star: 2.6 }, after: { aLz: -0.2, aRz: 0.2, up: -0.4, pitch: 0.42, wing: -0.4 } },
  crownbeam: { snap: 0.1, hold: 'act', set: 0.68,
    ready: { fwd: -0.7, pitch: -0.2, aLx: -1.0, aRx: -1.0, aLz: -0.9, aRz: 0.9, halo: 1, star: 1.6 }, blow: { fwd: -0.2, pitch: 0.1, aLx: -1.6, aRx: -1.6, halo: 1.3, star: 2.4 }, after: { fwd: -0.5, pitch: 0.22, aLx: -0.4, aRx: -0.4 } },
};
// her last light: glaive and hand over her head, higher and higher, then all of it down at once
NOCT_BLOWS.lastlight = { snap: 0.14, hold: 0.34, set: 0.5, quiver: { aRx: 0.05, star: 0.35, roll: 0.02 },
  dip: { up: -0.95, pitch: 0.5, curl: 0.9, aLx: -0.5, aRx: -0.4, wing: -0.5, star: 0.4 }, ready: { up: 1.3, pitch: -0.26, aRx: -2.85, aLx: -2.5, aLz: -0.35, halo: 1.5, star: 4, wing: 1.1 },
  blow: { up: -0.75, fwd: 1.7, pitch: 0.55, aRx: -0.35, aLx: -0.3, glaive: -0.5, star: 0.4, wing: 0.3 }, after: { up: -0.8, fwd: 1.2, pitch: 0.5, aRx: -0.6, aLx: 0.2, wing: -0.6, star: -0.4 } };
const NOCT_REEL = { fwd: -0.8, pitch: -0.34, twist: 0.35, aLz: -0.9, aRz: 0.7, aRx: 0.4, up: -0.15, roll: 0.1 };
const NOCT_DOWN = { up: -1.25, pitch: 0.55, twist: 0.2, aLx: -0.7, aRx: -0.95, aLz: -0.15, wing: -0.7, star: 1.2 };       // on one knee, held up by the glaive
const NOCT_TIRED = { pitch: 0.17, roll: 0.05, up: -0.22, aLx: -0.25, aLz: 0.1, aRx: 0.18, wing: -0.25 };
const NHELD = {}; for (const id in NOCT_BLOWS) NHELD[id] = { ...NOCT_BLOWS[id] };

function noctyra(e, rig, a) {
  const L = lifeOf(e, () => ({ M: mover(NOCT), bank: spring(40, 9), tilt: spring(40, 9), drag: spring(30, 6), swirl: spring(26, 5), yaw: null, whirl: 0 })), dt = common(e, a, L, 3.4), M = L.M, p = rig.p, R = rig.root, S = rig.baseScale || 1, d = a.dorm;
  const b = blowOf(e), id = b.on ? b.a.id : '';
  if (e._dying) {
    if (!L.dead) { L.dead = true; e._deathDur = 7.4; }
    const t = e._deathT;
    if (t < 0.7) M.hold('fall0', { pitch: -0.55, fwd: -0.9, aLz: -1.6, aRz: 1.5, up: 0.3, wing: 0.9, star: 2.4 }, 0.4);
    else if (t < 2.5) M.hold('fall1', { ...NOCT_DOWN, star: 1.6 }, 0.6);
    else M.hold('fall2', { up: 0.9, pitch: -0.28, aLz: -1.1, aRz: 1.1, wing: 1.2, star: 3 }, 0.9);           // the light leaves her
    if (t > 0.95 && !L.thud) { L.thud = true; shake(0.3, 0.35); }
  } else if (e._stun) { if (e.staggerT > 2.6) L.over = true; if (L.over && e.staggerT > 0.5) M.hold('kneel', NOCT_DOWN, 0.36); else M.hold('reel', L.over ? NOCT_TIRED : NOCT_REEL, L.over ? 0.45 : 0.12); }
  else {
    L.over = false;
    if (b.on && NHELD[id]) { const c = NHELD[id]; if (NOCT_BLOWS[id].hold === 'act') c.hold = b.act; M.play(id + (e._atkN || 0), c, b.t, b.W, b.len); }
    else if (e.state === 'intro') M.hold('intro', a.intro < 0.4 ? { up: 0.1, curl: 0.5, pitch: 0.2 } : { up: 0.6, aLz: -1.7, aRz: 1.5, pitch: -0.16, wing: 0.7, star: 1.4 }, 0.6);
    else if (L.tired > 0.05) M.hold('tired', NOCT_TIRED, 0.35);
    else M.rest(0.3);
  }
  const q = M.step(dt), cy = cos(e.yaw), sy = sin(e.yaw), ahead = L.vx * sy + L.vz * cy, side = L.vx * cy - L.vz * sy, hit = L.hit.v;
  if (L.yaw === null) L.yaw = e.yaw; const turn = dt > 0 ? wrap(e.yaw - L.yaw) / dt : 0; L.yaw = e.yaw;
  L.bank.to(max(-0.3, min(0.3, -side * 0.045 - turn * 0.05)), dt); L.tilt.to(max(-0.25, min(0.34, ahead * 0.055)), dt); L.drag.to(ahead + q.fwd * 3, dt); L.swirl.to(turn * 0.12 + side * 0.06 + q.twist * 0.5, dt);
  const air = 1 - d, breath = sin(a.t * (1.6 + 2.2 * L.tired));
  R.position.y += (breath * (0.12 + 0.05 * L.tired) * air + q.up) * S; R.position.z += (q.fwd - 0.25 * hit) * S;
  R.scale.x *= 1 - 0.75 * clamp01(q.thin); R.scale.z *= 1 - 0.6 * clamp01(q.thin); R.scale.y *= 1 + 0.22 * clamp01(q.thin);
  p.sink.position.y -= 0.72 * d; p.sink.rotation.x += 0.32 * d + L.tilt.v + q.pitch - 0.16 * hit; p.sink.rotation.z += L.bank.v + q.roll + 0.1 * L.tip.v; p.sink.rotation.y += q.twist + (b.on ? 0 : L.lookY * 0.3);
  if (id === 'hollowing' && e.state === 'active') {                                             // she hauls at the air, hand over hand
    const w = e.stateT * 4.6, h = max(0, sin(w)), g = max(0, -sin(w)); p.armL.rotation.x += 0.95 * h - 0.55 * g; p.armR.rotation.x += 0.95 * g - 0.55 * h;
    p.sink.rotation.y += 0.32 * sin(w); p.sink.rotation.x -= 0.14 * (h + g); R.position.z -= 0.22 * (h + g) * S;
  }
  rig.low = 1.1 * min(0, q.up);
  // the last of her light: a star before her breast, torn from her, that grows until it comes down with the stroke
  if (id === 'lastlight' && !rig.light) {
    const M2 = p.star.constructor; rig.light = new M2(p.star.geometry, p.star.material); rig.light.add(new M2(p.star.geometry, p.star.material)); rig.light.children[0].rotation.z = PI / 4;
    rig.light.traverse((o) => { o.userData.noOutline = o.userData.noShadow = true; o.castShadow = false; }); R.add(rig.light);
  }
  if (rig.light) {
    const on = id === 'lastlight', w = on ? clamp01((b.t - 0.9) / (b.W - 1.1)) : 0, down = on ? clamp01((b.t - b.W + 0.14) / 0.14) : 0, beat = 1 + 0.12 * sin(a.t * (9 + 16 * w));
    const z = on ? (0.12 + 1.05 * smooth(w)) * beat * (e.state === 'recover' ? max(0, 1 - 2.8 * e.stateT) * (1 + 1.6 * min(1, 8 * e.stateT)) : 1) : 0; rig.light.visible = z > 0.02;
    rig.light.scale.set(z, z * 1.35, z * 0.6); rig.light.rotation.y = a.t * 2.4; rig.light.position.set(0, 3.3 + 0.3 * w - 0.5 * down, 1.15 + 3.2 * down);
  }
  // the arms arrive a little after the waist, the empty one balances the other
  p.armL.rotation.x += q.aLx + 0.04 * sin(a.t * 1.3) + 0.2 * L.tilt.v; p.armL.rotation.z += q.aLz - 0.12 * abs(hit);
  p.armR.rotation.x += q.aRx + 0.03 * sin(a.t * 1.3 + 1) + 0.15 * L.tilt.v; p.armR.rotation.y += q.aRy; p.armR.rotation.z += q.aRz;
  p.glaive.rotation.x += 0.1 + 0.5 * d + q.glaive;
  for (let i = 0; i < 5; i++) {                                                               // cloth: it trails the way she came from, the hem last
    const w = sin(a.t * 1.8 + i), lift = max(-0.25, min(1.1, L.drag.v * 0.13));
    p.cloak[i].rotation.x += -0.12 + (w * 0.07 - 0.22 * L.tired * 0.3) * air - lift + 0.25 * q.curl; p.cloak[i].rotation.y += L.swirl.v * 0.5;
    p.cloak2[i].rotation.x += sin(a.t * 1.8 + i - 0.9) * 0.12 * air - lift * 0.8 - 0.3 * max(0, -L.drag.d * 0.03); p.cloak2[i].rotation.z += L.swirl.v * 0.35;
  }
  const whirl = id === 'lastlight' && e.state === 'windup' ? 1 + 3 * b.t / b.W : id === 'starfall' ? 2.6 : id === 'hollowing' ? -1.9 : id === 'sunwheel' ? 2.2 : 0; L.whirl += (whirl - L.whirl) * (1 - Math.exp(-5 * dt)); L.angle = (L.angle || 0) + L.whirl * dt;
  if (!whirl) L.angle += wrap(-L.angle * 1) * (1 - Math.exp(-3 * dt));                          // the shards find their way back to their places
  p.wings.rotation.z += L.angle; p.wings.rotation.x += 0.35 * L.tilt.v; p.wings.scale.multiplyScalar(1 + 0.4 * q.wing);
  for (let i = 0; i < 6; i++) {
    const sh = p.shards[i], lost = i === 1 || i === 5 ? smooth((L.tired - 0.25) / 0.6) : 0;
    sh.position.y += sin(a.t * 2 + i * 1.1) * 0.06 * air - 1.0 * d; sh.rotation.z *= 1 - 0.85 * d; sh.position.x *= 1 - 0.45 * d; sh.position.x += 0.12 * L.swirl.v;
    sh.rotation.x += q.point; sh.position.z += 0.35 * max(0, q.point - 0.6) + 0.15 * hit; if (lost) { sh.scale.multiplyScalar(max(0.001, 1 - lost)); sh.position.y -= 1.2 * lost; }
  }
  p.halo.rotation.z += sin(a.t * 0.7) * 0.05 + 0.35 * L.tired; p.halo.position.y += sin(a.t * 1.6 + 1) * 0.03 - 0.1 * L.tired; p.halo.scale.multiplyScalar(1 + 0.8 * q.halo);
  p.star.scale.multiplyScalar(max(0.2, 1 + sin(a.t * (4 + 5 * L.tired)) * (0.12 + 0.3 * L.tired) + 0.6 * a.intro + q.star));
  if (e._dying && e._deathT > 3.2) { const t = e._deathT, k = 1 - smooth((t - 5) / 2.3); R.position.y += 9 * smooth((t - 3.2) / 4.2); R.scale.multiplyScalar(max(0.001, k)); }      // she goes up again, a little way
  noct.live(e, rig, a, dt, b, q, L);
}

/** A foe as big as a house can stand between the camera and the hero: then it is seen through, softly, and is solid again right after. */
export function seeThrough(e, rig, dt) {
  const c = G.cam, p = G.player.pos, m = rig.mat; if (!m || !(e.radius >= 1.4)) return;
  const dx = c.x - p.x, dz = c.z - p.z, l = dx * dx + dz * dz || 1;
  const behind = (x, z, r, cloth) => {                                                          // is the hero inside this circle, or the circle in the way?
    const k = clamp01(((x - p.x) * dx + (z - p.z) * dz) / l), y = p.y + 1.1 + (c.y - p.y - 1.1) * k;
    return (hypot(p.x - x, p.z - z) < r * 1.1 || k > 0.02 && hypot(p.x + dx * k - x, p.z + dz * k - z) < r * 1.05 + cloth) && y < e.y + e.height * 1.1;
  };
  const long = rig.long, hides = e.state !== 'dormant' && e.state !== 'intro' && (behind(e.x, e.z, e.radius, rig.wide || (rig.p && rig.p.cloak ? 0.8 : 0))
    || !!long && behind(e.x + sin(e.yaw) * long.z, e.z + cos(e.yaw) * long.z, long.r, 0));      // long: a head that reaches far past the body
  const was = rig.thin || 0; let v = was + ((hides ? 1 : 0) - was) * (1 - Math.exp(-(hides ? 10 : 6) * dt)); if (!hides && v < 0.02) v = 0;
  if (v === was) return;
  rig.thin = v; m.opacity = 1 - 0.68 * v;
  if ((v > 0) !== (was > 0)) {
    m.transparent = v > 0; m.needsUpdate = true;
    if (!rig.lines) { rig.lines = []; rig.root.traverse((o) => { if (o.userData.isOutline) rig.lines.push(o); }); }
    for (const o of rig.lines) o.visible = !(v > 0);                                            // its ink would be a black wall
    if (!rig.cloth) { rig.cloth = new Set(rig.veil || []); for (const q of rig.cloth) q.userData.cut = q.alphaTest; rig.root.traverse((o) => { const q = o.isMesh && !o.userData.isOutline && o.material; if (q && q !== m && q.map && !q.transparent) { q.userData.cut = q.alphaTest; rig.cloth.add(q); } }); }
    for (const q of rig.cloth) { q.transparent = v > 0; q.needsUpdate = true; }
    if (rig.p && rig.p.shards) for (const o of rig.p.shards) o.visible = !(v > 0);
  }
  for (const q of rig.cloth) { q.opacity = 1 - 0.8 * v; q.alphaTest = q.userData.cut * q.opacity; }      // a cloak hides as much as a body
}

/** soft: enemies.js leaves its fall to this file. ownPose: its stagger too. */
const own = (f) => (e, rig, a) => { rig.soft = rig.ownPose = true; f(e, rig, a); };
export function install({ ANIM, BUILD }) { BUILD.bramblemaw = bramble.build; BUILD.noctyra = noct.build; ANIM.bramblemaw = own(bramblemaw); ANIM.noctyra = own(noctyra); ANIM.sentinel = own(sentinel); }
