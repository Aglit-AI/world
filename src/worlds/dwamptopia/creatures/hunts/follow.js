// hunts/follow.js: a beast that another hunter's page leads. picture(b) is what the leading page says about it (hunts/wire.js),
// follow(b, M) makes a beast here do the same: same place, same state, same attack begun a moment later, same aim. Each page still
// judges its own hero, so a dodge is always fair on the screen that made it. lead(b) gives the beast its own head back.
import { damp, dampAngle, angleDelta, emit } from '../../../../core.js';
import { HUNT_TUNE } from '../huntdata.js';
import { inner } from '../beasts.js';
import * as drama from '../../battles/worldboss/drama.js';
import { AREAS, BIT, GESTURES, STATES, WHYS } from './wire.js';

const OPEN = { trip: 1, topple: 1, bound: 1, held: 1 }, SNAP = 12;
const inRange = (v, lo, hi) => Math.min(hi, Math.max(lo, v || 0));

/** What the others have to know about the beast this page leads. left: seconds left of the hunt. */
export function picture(b, left, W) {
  const B = b._, g = b.data.gauge, f = b.flags, st = STATES.indexOf(b.state);
  if (st < 0) return null;
  if (B.gest && (W.gest !== B.gest || B.gT < W.gT)) W.gn = (W.gn + 1) & 65535;
  W.gest = B.gest; W.gT = B.gT;
  let bits = 0;
  if (b.aware) bits |= BIT.AWARE; if (b.rage) bits |= BIT.RAGE; if (b.winded) bits |= BIT.WINDED; if (b.aloft) bits |= BIT.ALOFT;
  if (B.stand) bits |= BIT.STAND; if (B.limping) bits |= BIT.LIMPING; if (b.holdOn) bits |= BIT.HOLD; if (B.rested) bits |= BIT.RESTED;
  if (f.flipped) bits |= BIT.FLIPPED; if (B.stuck) bits |= BIT.STUCK; if (f.headOut) bits |= BIT.HEAD_OUT;
  const m = { t: 'hpos', x: b.x, z: b.z, w: Math.atan2(Math.sin(b.yaw), Math.cos(b.yaw)), a: inRange(B.alt, 0, 60), s: st, u: inRange(b.stateT, 0, 1e5), d: inRange(b.stateDur, 0, 600), f: bits, q: [B.ax, B.ay, B.az],
    g: inRange(b.gauge, 0, 1000), gs: g && b.gaugeState ? g.states.indexOf(b.gaugeState) : -1, h: inRange(b.healRate, 0, 0.005), c: b.scale, l: inRange(left, 0, 1e5), r: Math.max(0, AREAS.indexOf(b.area)), mv: Math.min(9, B.moves),
    p: b.parts.map((p) => (p.severed ? 's' : p.data.brk ? Math.min(p.stage, p.data.brk.length) : 0)).join('') };
  if (b.atk) m.k = [B.atkI, b.atkSerial & 65535, inRange(B.at, 0, 60), B.final ? 1 : 0];
  if (B.gest) m.j = [Math.max(0, GESTURES.indexOf(B.gest)), W.gn, inRange(B.gT, 0, 60), Math.max(0, WHYS.indexOf(B.gWhy))];
  return m;
}

/** M: { s: the last picture, at: when it came (ms), vx, vz: how fast the beast went, fresh: not read yet, atk, gest: numbers of the last seen }. */
export function follow(M) {
  M.atk = -1; M.gest = -1;
  return (b, dt) => {
    const m = M.s, B = b._;
    if (!m || m.s === undefined) return;
    const age = Math.min(0.35, (performance.now() - M.at) / 1000);
    aimAt(b, m, dt);
    if (M.fresh) { M.fresh = false; take(b, m, M); }
    // the small clocks of the body; everything that decides stays with the leader
    if (b.steadyT > 0) b.steadyT -= dt; if (b.firmT > 0) b.firmT -= dt;
    B.hurtT += dt; if (B.recoil > 0) B.recoil -= dt; if (B.headT > 0) B.headT -= dt; if (B.ghostT > 0) B.ghostT -= dt;
    B.moving = false; B.munch = b.state === 'feed' ? Math.max(0, Math.sin(B.t * 6.5)) * 0.35 : 0; B.habit = '';
    const still = b.open || b.state === 'sleep' || b.state === 'flinch', fight = b.state === 'fight';
    B.look = !still && (b.atk ? b.phase === 'wind' && !B.locked && b.atk.face !== 'rear' && b.atk.clip !== 'spin' : fight || b.state === 'alert');
    B.lookFast = fight; B.eyeOn = fight && !(b.atk && b.phase === 'rec'); B.lx = B.ax; B.ly = B.ay + 1; B.lz = B.az;
    if (B.gest) inner.stepGesture(b, dt);
    place(b, m, M, age, dt);
  };
}
/** The leader's aim is everybody's aim: the warning on the ground lies in the same place on every screen. */
function aimAt(b, m, dt) {
  const B = b._, far = Math.hypot(m.q[0] - B.ax, m.q[2] - B.az) > 8;
  B.ax = far ? m.q[0] : damp(B.ax, m.q[0], 14, dt); B.az = far ? m.q[2] : damp(B.az, m.q[2], 14, dt); B.ay = m.q[1];
  B.tvx = B.tvz = 0; B.hid = false; b.targetKind = 'hero';
  B.d = Math.hypot(B.ax - b.x, B.az - b.z); B.dist = Math.max(0, B.d - b.data.radius * b.scale);
  if (B.d > 0.05) B.aYaw = Math.atan2(B.ax - b.x, B.az - b.z);
  B.aa = angleDelta(b.yaw, B.aYaw);
}
function place(b, m, M, age, dt) {
  const B = b._, own = !!B.motion;                                // a charge, a leap: it runs its own course and is only nudged
  if (B.motion === 'leap') return;
  const x = m.x + (own ? 0 : M.vx * age), z = m.z + (own ? 0 : M.vz * age), off = Math.hypot(x - b.x, z - b.z);
  if (off > SNAP && !own) { b.x = x; b.z = z; b.yaw = m.w; } else { const k = own ? 1.5 : 9; b.x = damp(b.x, x, k, dt); b.z = damp(b.z, z, k, dt); }
  const v = Math.hypot(M.vx, M.vz);
  if (!b.atk) { b.yaw = dampAngle(b.yaw, m.w, 9, dt); B.moving = v > 0.25; B.spd = damp(B.spd, v, 6, dt); } else if (!own && b.phase === 'rec') b.yaw = dampAngle(b.yaw, m.w, 6, dt);
  if (!own) B.altGoal = b.aloft ? Math.max(1.3, m.a) : 0;
}
/** A new picture: what is different from here becomes the same. */
function take(b, m, M) {
  const B = b._, bit = (k) => !!(m.f & k), st = STATES[m.s], D = b.data, g = D.gauge;
  if (AREAS[m.r] !== b.area && D.areas.concat(D.lair).includes(AREAS[m.r])) inner.enterArea(b, AREAS[m.r]);
  b.aware = bit(BIT.AWARE); b.winded = bit(BIT.WINDED); b.windedT = b.winded ? 1 : 0; b.aloft = bit(BIT.ALOFT);
  B.stand = bit(BIT.STAND); B.limping = bit(BIT.LIMPING); B.rested = bit(BIT.RESTED); B.moves = m.mv; b.flags.headOut = bit(BIT.HEAD_OUT);
  if (bit(BIT.RAGE) !== b.rage) { b.rage = !b.rage; if (b.rage) B.rageN++; b.rageT = b.rage ? HUNT_TUNE.anger.dur : 0; emit('hunt:enrage', { beastId: b.id, on: b.rage }); }
  b.gauge = m.g; b.gaugeState = g && m.gs >= 0 ? g.states[m.gs] : null;
  // state
  if (st !== b.state || (OPEN[st] && m.u < b.stateT - 0.6)) {
    if ((b.state === 'trip' || b.state === 'topple') && b.stateDur > 3) b.steadyT = HUNT_TUNE.steady; else if (b.state === 'flinch') b.firmT = HUNT_TUNE.firm;      // as recover() does, for when this page leads next
    if (OPEN[st]) inner.toState(b, st, m.d, bit(BIT.FLIPPED) ? 'flip' : '');
    else { if (b.atk && st !== 'fight') inner.endAttack(b, true); if (st !== 'fight') B.gest = ''; if (st === 'flinch') B.flinchSide ^= 1; inner.setState(b, st, m.d); }
    b.stateT = m.u;
  }
  if (b.flags.flipped !== bit(BIT.FLIPPED) || B.stuck !== bit(BIT.STUCK)) { b.flags.flipped = bit(BIT.FLIPPED); B.stuck = bit(BIT.STUCK); B.r.dirty = true; }
  b.stateDur = m.d; b.healRate = 0;                               // the server heals it
  // attack
  if (m.k && m.k[1] !== M.atk) {
    const first = M.atk === -1; M.atk = m.k[1];
    const a = D.attacks[m.k[0]];
    if (b.state === 'fight' && m.k[2] < a.wind * 0.5 + 0.1) {      // one that is nearly there already is not begun again
      if (b.atk) inner.endAttack(b, false);
      B.gest = ''; B.final = !!m.k[3]; B.turned = false; B.errA = 0;
      b.atkSerial = m.k[1] - 1;                                  // it lands where it lands over there
      inner.startAttack(b, m.k[0]); B.flipNext = 0;
      if (first || m.k[2] > 0.25) { b.phaseT = m.k[2]; B.at = m.k[2]; }
      const core = coreOf(); if (B.final && core) drama.last.begin(core, { focus: inner.LAST.focus, by: inner.LAST.by });
    }
  } else if (!m.k && b.atk && b.phase === 'wind' && b.phaseT > 0.3) inner.endAttack(b, true);      // it was stopped over there
  b.holdOn = bit(BIT.HOLD);
  // gesture
  if (m.j && m.j[1] !== M.gest) { M.gest = m.j[1]; if (!b.atk && m.j[2] < 0.8 && (GESTURES[m.j[0]] !== 'lift' || g)) inner.gesture(b, GESTURES[m.j[0]], WHYS[m.j[3]]); }
}
let coreOf = () => null;
export const setCore = (f) => { coreOf = f; };

/** From follower to leader: the beast here thinks for itself again, from where it stands. */
export function lead(b) {
  const B = b._, st = b.state;
  B.mirror = null; B.path = null; b.dest = null; B.resume = ''; B.why = ''; B.rearT = 0; B.queueN = 0; B.want = -1; B.idleT = 0; B.forgetT = 0; B.grudge = 0; B.heelT = 0; B.airT = 0; B.lureT = 0; B.hid = false; B.notice = b.aware ? 1 : 0;
  B.pause = Math.max(B.pause, 0.4); if (B.stand) B.finalT = 3;
  B.told = B.told || B.limping || B.stand;
  if (b.winded) b.windedT = HUNT_TUNE.vigor.windedDur * 0.5;
  b.atkSerial += 7;                                               // a number no hunter has seen yet, also when the last attack was not begun here
  if (st === 'limp') inner.startLimp(b);
  else if (st === 'travel') { if (b.aware) { const a = inner.nearestArea(b); if (a) inner.enterArea(b, a); inner.setState(b, 'fight'); } else inner.roam(b); }
}
/** From leader to follower: plans are dropped, the next picture says what it does. */
export function unlead(b, M) { const B = b._; B.path = null; b.dest = null; B.queueN = 0; B.resume = ''; B.rearT = 0; B.mirror = follow(M); }
