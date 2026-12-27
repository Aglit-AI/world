// =============================================================================
// World — anime/hold/index.js
// Hands that hold things, for every hero and every other player. HOLD.md says how to use it.
//
//   hold(hero, side, name, object?, opts?)   'left' | 'right'; hero = a Humanoid (P.hum, a friend's f.shown) or its skin
//   release(hero, side?)                     let go; the arm goes back to what it was doing
//   define(name, data)                       a new kind of hold (holds.js)
//   guard(hero, seconds)                     weapon up in front, for a parry
//   code(hero) / show(hero, code)            two small numbers that say what the hands hold, for other players
//   arms(sk, pose, dt) and hands(sk, dt)     called by vrmhero.js every frame, before and after it writes the skeleton
//
// The body comes from the clips. This file only moves arms, hands and fingers over it, and only while no attack is running: during an
// attack the arm stays with the attack, so timing and reach are the same as ever; the hand still closes properly and the second hand helps.
// =============================================================================
import * as THREE from 'three';
import { G, on } from '../../core.js';
import { HOLDS, HOLD_IDS, define } from './holds.js';
import { measure, seat, shape } from './fit.js';
import { reach, aim, fkArm, got, LSH, LUA, LHA, RSH, RUA, RLA, RHA, UCHEST } from './arm.js';
import { stance, kind, MOVES, WEIGHT, HEROES } from './stances.js';

export { define, HOLDS };
const PI = Math.PI, clamp = (x, a, b) => (x < a ? a : x > b ? b : x), clamp01 = (x) => clamp(x, 0, 1), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const _frame = Q(), _v = V(), _w = V(), _p = V(), _pole = V(), _dir = V(), _grip = V(), _pole2 = V(), _t = V(), _yaw = Q(), _q = Q(), _q2 = Q(), _q3 = Q(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _box = new THREE.Box3(), _b = new THREE.Box3();
const STANCE_OF = { idle: 'alert', talk: 'relax', land: 'relax', walk: 'walk', run: 'run', sprint: 'sprint', jump: 'jump', fall: 'fall', dash: 'dash', roll: 'dash', hit: 'hit' };
const HOLD_OF = { sword: 'grip', glaive: 'shaft', bow: 'bow', focus: 'orb' };
// A new weapon without a stance already uses the sword pose. Keep its arm,
// fingers and idle movements on that same safe default for every rig.
const weaponHold = (type) => HOLD_OF[kind(type)] || 'grip';

// ---- what a feature asks for: kept with the hero, whichever body it wears ---------------------------------------------------
const asked = new WeakMap();                                  // humanoid -> { left, right }: { name, obj, o, hid }
const human = (hero) => (hero && hero.nodes ? hero.h : hero);
/**
 * opts: r (radius of the thing where it is held, metres on a 1.6 m hero), arm ({ h, d, e, roll, flex } as in stances.js: where the arm goes),
 * reach (an Object3D: the hand goes to it; axis: true = and grips along its +Y), pos / turn (Vector3 / Quaternion of the object in the hand).
 */
export function hold(hero, side, name, object = null, opts = {}) {
  const h = human(hero); if (!h || !Object.hasOwn(HOLDS, name)) return false; const left = side === 'left', key = left ? 'left' : 'right';
  let a = asked.get(h); if (!a) asked.set(h, (a = { left: null, right: null }));
  const was = a[key]; if (was && was.obj && was.obj !== object) was.obj.removeFromParent();
  const hid = (was && was.hid) || !!(h.weapon && h.weapon.type !== 'focus' && left === (h.wtype === 'bow') && h.weaponShown && !h.stowed);
  if (hid && h.setWeaponVisible) h.setWeaponVisible(false);
  a[key] = { name, obj: object, o: opts, arm: opts.arm || HOLDS[name].arm || null, hid, on: null }; return true;
}
export function release(hero, side) {
  const h = human(hero), a = h && asked.get(h); if (!a) return;
  for (const key of side ? [side === 'left' ? 'left' : 'right'] : ['left', 'right']) { const s = a[key]; if (!s) continue; if (s.obj) s.obj.removeFromParent(); if (s.hid && h.setWeaponVisible) h.setWeaponVisible(true); a[key] = null; }
}
export function holding(hero, side) { const a = asked.get(human(hero)), s = a && a[side === 'left' ? 'left' : 'right']; return s ? s.name : null; }
/** [right, left]: 0 = nothing asked for, else 1 + the place in HOLD_IDS. */
export function code(hero) { const a = asked.get(human(hero)), n = (s) => (s ? HOLD_IDS.indexOf(s.name) + 1 : 0); return a ? [n(a.right), n(a.left)] : [0, 0]; }
export function show(hero, c) {
  const h = human(hero); if (!h || !Array.isArray(c)) return;
  ['right', 'left'].forEach((side, i) => { const n = c[i] | 0, name = n > 0 && n <= HOLD_IDS.length ? HOLD_IDS[n - 1] : null; if (name === holding(h, side)) return; if (name) hold(h, side, name); else release(h, side); });
}
export function guard(hero, seconds = 0.45) { const h = human(hero); if (h) h.guardT = Math.max(h.guardT || 0, seconds); }
on('defence:parry', () => guard(G.player.hum, 0.5));

// ---- state of one body ------------------------------------------------------------------------------------------------------
function state(sk) {
  let d = sk.hands; if (d && d.sk === sk) return d;           // copies of a body bring the original's along: they need their own
  const H = HEROES[sk.id] || HEROES.maren, src = d && d.M;
  d = sk.hands = { sk, H, M: src || [measure(sk, true), measure(sk, false)], joints: [[], []], cur: [[], []], name: ['rest', 'rest'], r: [0, 0], lean: [0.22, 0.22], hand: [V(), V()], thing: [null, null],
    t: Math.random() * 50, w: 0, off: 0, p: V(), vp: V(), d: V().set(0, -1, 0), vd: V(), e: V().set(0, -1, 0), offP: V(), offE: V().set(0, -1, 0), roll: 0, slide: 0, stance: '', alert: false, move: null, moveT: 0, next: H.busy, tap: 0, tapF: 1, tapN: 3, shift: 0, shiftN: 5,
    stowed: null, swap: null, size: null, sizeOf: null, lean3: [0, 0, 0], asked: [0, 0], ap: [V(), V()], ad: [V(), V()], draw: 0, fresh: true };
  for (let s = 0; s < 2; s++) for (let f = 0; f < 5; f++) for (let j = 0; j < 3; j++) { const q = sk.fingers.find((o) => o.right === !!s && o.f === f && o.j === j); d.joints[s].push(q ? q.node : null); d.cur[s].push(Q()); }
  sk.palmL = sk.palmL.clone(); sk.palmR = sk.palmR.clone(); d.hand[0].copy(sk.palmL); d.hand[1].copy(sk.palmR);
  return d;
}
/** Length above and below the hand, thickness of the handle and whether it is a heavy one, all from the weapon that is really shown (built in or forged). */
function sizeOf(h) {
  const w = h.weapon, k = h.k, at = [-0.035 * k, 0, 0.035 * k], out = [0, 0, 0], s = { hi: 0.5 * k, lo: 0.1 * k, r: 0, heavy: false }; let wide = 0;
  _box.makeEmpty();
  w.obj.traverse((o) => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || o.userData.isOutline || o.material.transparent) return; for (let q = o; q && q !== w.obj; q = q.parent) if (!q.visible) return;
    _m.identity(); for (let q = o; q && q !== w.obj; q = q.parent) { q.updateMatrix(); _m.premultiply(q.matrix); }
    const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count, c = [V(), V(), V()]; _b.makeEmpty();
    for (let i = 0; i + 2 < n; i += 3) {
      for (let a = 0; a < 3; a++) _b.expandByPoint(c[a].fromBufferAttribute(P, I ? I.getX(i + a) : i + a).applyMatrix4(_m));
      for (let a = 0; a < 3; a++) { const A = c[a], B = c[(a + 1) % 3]; for (let y = 0; y < 3; y++) if ((A.y - at[y]) * (B.y - at[y]) <= 0) { _v.lerpVectors(A, B, A.y === B.y ? 0 : (at[y] - A.y) / (B.y - A.y)); out[y] = Math.max(out[y], Math.hypot(_v.x, _v.z)); } }
    }
    if (_b.isEmpty()) return; _box.union(_b); const x = _b.max.x - _b.min.x; if (_b.max.y - _b.min.y > 0.4 * k && Math.abs(_b.max.x + _b.min.x) < 0.2 * x) wide = Math.max(wide, x);   // a curved blade is not a wide one
  });
  if (!_box.isEmpty()) { s.hi = _box.max.y; s.lo = -_box.min.y; }
  out.sort((a, b) => a - b); s.r = clamp(out[1] || (w.type === 'bow' ? 0.036 : 0.02) * k, 0.012 * k, (w.type === 'bow' ? 0.042 : 0.045) * k); s.heavy = kind(w.type) === 'sword' && wide > 0.17 * k;   // the middle of three cuts through the handle
  return s;
}
/** How the weapon hangs on the back (player.js setStowed), the sword with its handle over the shoulder of the hand that draws it. */
function onBack(h, o) {
  const k = h.k; o.rotation.set(0, 0, 0, 'XYZ'); o.scale.setScalar(1);
  if (kind(h.wtype) === 'sword') { o.rotation.z = -2.55; o.position.set(-0.27 * k, 0.23 * k, 0); } else if (kind(h.wtype) === 'glaive') { o.rotation.z = 0.32; o.position.set(-0.06 * k, -0.3 * k, 0); } else { o.rotation.set(0, PI / 2, 0.6, 'ZYX'); o.position.set(0.12 * k, -0.04 * k, -0.02 * k); }   // flat across the back, past the head
}
/** Another weapon in the same hands: measured afresh, and nothing left over from the one before. */
function rearmed(sk, d, w) {
  d.obj = w && w.obj; d.size = null; d.sizeOf = null; d.stowed = null; d.swap = null; d.move = null; d.fresh = true; d.w = 0; d.slide = d.planted = d.onString = d.roll = 0; d.lastAt = undefined;
  sk.mounts.handL.position.set(0, 0, 0); sk.mounts.handR.position.set(0, 0, 0);
}
const toHand = (sk, o, left) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0, 'XYZ'); o.scale.setScalar(1); (left ? sk.mounts.handL : sk.mounts.handR).add(o); };

// ---- every frame: arms ------------------------------------------------------------------------------------------------------
/** The hand's held point and what is in it, in body space: _grip, and _q = the weapon's turn. */
function gripAt(sk, p, left) { const hi = left ? LHA : RHA; _grip.copy(left ? sk.palmL : sk.palmR).applyQuaternion(sk.wq[hi]).add(sk.wp[hi]); _q.copy(sk.wq[hi]).multiply(sk.gripQ).multiply(p.wr); }
/** Writes how the weapon sits in the hand after the hand was aimed: only askew in the palm and turned about its own length, so never through it. */
function seatWeapon(sk, p, left, roll, full, w) {
  _q2.copy(sk.wq[left ? LHA : RHA]).multiply(sk.gripQ);
  if (full) { _v.copy(Y).applyQuaternion(full); _q3.setFromUnitVectors(_v, got.axis).multiply(full).multiply(_q.setFromAxisAngle(Y, roll)); }
  else { _v.copy(Y).applyQuaternion(_q2); _q3.setFromUnitVectors(_v, got.axis).multiply(_q2).multiply(_q.setFromAxisAngle(Y, roll)); }
  _q3.premultiply(_q2.invert()); if (w >= 0.998) p.wr.copy(_q3); else p.wr.slerp(_q3, w);
}
/** For a keyed attack: turn the hand so that the weapon points where the pose wants it. Elbow, wrist and timing stay. */
export function aimWeapon(sk, p, left, dirQ) {
  const d = state(sk), dt = d.dt || 0.016; _dir.copy(Y).applyQuaternion(dirQ); aim(sk, p, left, _dir, left ? HOLDS.bow.tilt : 0.22);
  d.skew = damp(d.skew || 0, left && !(sk.drawW > 0.03) ? BOW_SKEW : 0, 16, dt); seatWeapon(sk, p, left, d.skew, left ? dirQ : null, 1);
}
/** During an attack: the weapon as the attack holds it, only moved off the body where it would cut through. */
function keepOff(sk, p, d, left, dt) {
  gripAt(sk, p, left); _q4.copy(_q); _dir.copy(Y).applyQuaternion(_q); if (!clearBody(sk, p, d, left, dt)) return;
  const hi = left ? LHA : RHA; _pole2.copy(sk.wp[hi - 1]).sub(_v.addVectors(sk.wp[hi], sk.wp[hi - 2]).multiplyScalar(0.5)); if (_pole2.lengthSq() < 1e-5) _pole2.set(0, -1, -0.3);
  O1.pole = _pole2.normalize(); O1.palm = left ? sk.palmL : sk.palmR; O1.w = 1; O1.drop = 0; O1.turn = null; O1.axis = _dir; O1.tilt = left ? HOLDS.bow.tilt : 0.22; reach(sk, p, left, _p, O1); seatWeapon(sk, p, left, 0, _q4, 1);
}
const BOW_SKEW = -0.36;                                       // a bow is held a little askew while the string is at rest, so it passes beside the arm
/**
 * A pole that would go through the chest, the belly or a thigh is held a little further out: _p = the grip in body space, moved. The sweep, its
 * direction and its timing stay as they are. The push is eased, so a swing that comes past from the other side does not jump.
 */
const BODY = [[0, 3, 0.115, 0.125], [3, 5, 0.12, 0.05], [14, 15, 0.1, 0.07], [18, 19, 0.1, 0.07]];   // bone, bone, thickness at each (metres on a 1.6 m hero)
function clearBody(sk, p, d, left, dt) {
  const h = sk.h, k = h.k / sk.scale, L = d.size, push = d.push || (d.push = V()); gripAt(sk, p, left); _p.copy(_grip); _n2.set(0, 0, 0); if (!L) return false; if (left) _grip.addScaledVector(_v.copy(Z).applyQuaternion(_q), -0.27 * k);   // the string of a bow is what comes nearest
  const hi = Math.min(L.hi, 1.7 * h.k) / sk.scale, lo = L.lo / sk.scale, r = 0.022 * k; _fwd.set(left ? 0.9 : -0.9, 0.5, 0.7).applyQuaternion(sk.wq[UCHEST]);   // off to the hand's own side, up and forward
  for (let n = 0; n < BODY.length * 2; n++) {
    const i = n % BODY.length, c = BODY[i], A = sk.wp[c[0]]; _ab.subVectors(sk.wp[c[1]], A); const len = _ab.length(); _ab.multiplyScalar(1 / len); _t.subVectors(_grip, A).add(_n2);
    const b = _dir.dot(_ab), D = 1 - b * b; if (D < 0.02) continue; const e = _dir.dot(_t), f = _ab.dot(_t), y = (b * f - e) / D, x = clamp(f + b * clamp(y, -lo, hi), 0, len);   // y along the weapon, x along the bone
    if (y < -lo - 0.04 * k || y > hi + 0.04 * k || f + b * y < -0.02 * k || f + b * y > len + 0.02 * k) continue;
    _w.crossVectors(_dir, _ab).normalize(); if (_w.dot(_fwd) < 0) _w.negate(); let s = _t.dot(_w); const R = lerp(c[2], c[3], x / len) * k + r;
    if (s < -R * 0.55) { _w.negate(); s = -s; } if (s < R) _n2.addScaledVector(_w, R - s);
  }
  if (_n2.length() > 0.22 * k) _n2.setLength(0.22 * k);
  push.lerp(_n2, 1 - Math.exp(-40 * dt)); _p.add(push);
  // the butt end past the own upper arm and thigh: here the pole turns a little about the grip instead
  const turn = d.turnBy || (d.turnBy = V()); _n2.set(0, 0, 0); _q5.copy(_dir);
  if (!left) for (let n = 0; n < 4; n++) {
    const leg = n % 2, A = sk.wp[leg ? 18 : RUA]; _ab.subVectors(sk.wp[leg ? 19 : RLA], A); const len = _ab.length(); _ab.multiplyScalar(1 / len); _t.subVectors(_grip, A).add(push); const b = _q5.dot(_ab), D = 1 - b * b; if (D < 0.02) continue;
    const e = _q5.dot(_t), f = _ab.dot(_t), y = clamp((b * f - e) / D, -lo, hi), x = clamp(f + b * y, 0, len); _w.copy(_t).addScaledVector(_q5, y).addScaledVector(_ab, -x);   // from the limb to the pole
    const s = _w.length(), R = (leg ? lerp(0.115, 0.08, x / len) : 0.085) * k + r; if (y > -0.05 * k || s >= R) continue;
    _w.addScaledVector(_q5, -_w.dot(_q5)); let side = s; if (_w.dot(_fwd) < 0) { _w.multiplyScalar(-1); side = -s; } if (_w.lengthSq() < 1e-8) _w.copy(_fwd); _w.normalize().multiplyScalar((R - side) / Math.min(y, -0.15 * k)); _n2.add(_w); _q5.add(_w).normalize();
  }
  turn.lerp(_n2, 1 - Math.exp(-40 * dt)); if (turn.lengthSq() > 1e-6) _dir.add(turn).normalize(); return push.lengthSq() + turn.lengthSq() > 1e-6;
}
const _ab = V(), _n2 = V(), _fwd = V(), _q5 = V(), _q4 = Q();

const arr = (out, a, m) => out.set(a[0] * m, a[1], a[2]);
const T = { h: V(), d: V(), e: V(), oh: V(), oe: V(), roll: 0, slide: 0, plant: 0, on: 0, onAt: 0, string: 0, free: 0, oroll: 0, oflex: 0, ohold: '', orb: V() };
/** The stance as numbers, with a little move played over it. */
function read(d, s, m) {
  arr(T.h, s.h || [0, 0, 0], m); arr(T.d, s.d || [0, 1, 0], m); arr(T.e, s.e, m); if (s.orb) arr(T.orb, s.orb, m); T.roll = s.roll; T.slide = s.slide; T.plant = s.plant ? 1 : 0;
  const o = s.off; T.on = o && o.on ? 1 : 0; T.onAt = T.on ? o.on : 0; T.string = o && o.string ? 1 : 0; T.free = o && o.h ? 1 : 0; if (T.free) { arr(T.oh, o.h, -m); arr(T.oe, o.e, -m); T.oroll = o.roll || 0; T.oflex = o.flex || 0; } T.ohold = (o && o.hold) || '';
  if (!d.move) return;
  const M = d.move, u = d.moveT / M.dur, K = M.keys; let i = 0; while (i < K.length && u >= K[i][0]) i++;
  const a = i ? K[i - 1] : null, b = i < K.length ? K[i] : null, t0 = a ? a[0] : 0, t1 = b ? b[0] : 1, f = smooth(0, 1, (u - t0) / Math.max(1e-3, t1 - t0)), A = a ? a[1] : null, B = b ? b[1] : null;
  const vec = (out, k) => { const x = A && A[k], y = B && B[k]; if (!x && !y) return; _v.copy(out); if (x) arr(_v, x, m); _w.copy(out); if (y) arr(_w, y, m); out.lerpVectors(_v, _w, f); };
  const num = (k) => { const x = A && A[k] !== undefined ? +A[k] : T[k], y = B && B[k] !== undefined ? +B[k] : T[k]; T[k] = lerp(x, y, f); };
  vec(T.h, 'h'); vec(T.d, 'd'); vec(T.e, 'e'); vec(T.orb, 'orb'); num('roll'); num('slide'); num('plant');
  const sa = A && A.off ? A.off.string || 0 : T.string, sb = B && B.off ? B.off.string || 0 : T.string; T.string = lerp(sa, sb, f);
}
/** Spring: comes along at its own pace and swings a little past. */
function spring(x, vel, to, k, dt) { const n = dt > 0.02 ? 2 : 1, h = Math.min(dt, 0.05) / n; for (let i = 0; i < n; i++) { vel.addScaledVector(_t.subVectors(to, x), k * k * h).multiplyScalar(Math.max(0, 1 - 1.55 * k * h)); x.addScaledVector(vel, h); } }

const O1 = { axis: null, pole: null, palm: null, tilt: 0, w: 1, drop: 0 }, O2 = { axis: null, pole: null, palm: null, tilt: 0, w: 1, roll: 0, flex: 0, turn: null };
const isLocal = (sk) => !sk.copy && G.player && G.player.hum === sk.h;

/** act: the attack that is running (its hits tell when an arrow leaves), or false when nothing is drawn. */
export function arms(sk, p, dt, act = false) {
  const d = state(sk), h = sk.h, a = h.anim, type = h.wtype, w = h.weapon, left = type === 'bow', cheap = sk.copy && !sk.vrm.near, m = left ? 1 : -1, u = 1 / sk.scale, k = h.k * u, arm = sk.armLen;
  d.t += dt; d.dt = dt; d.act = act; if (d.obj !== (w && w.obj)) rearmed(sk, d, w); d.asking = asked.get(h) || null; if (h.guardT > 0) h.guardT -= dt;
  const want = isLocal(sk) ? !!(G.combat && G.combat.inCombat) : !!h.alert; if (d.alert && !want) d.calm = true; d.alert = want;
  if (w && w.type !== 'focus') stow(sk, d, h, w, left, cheap);
  const inHand = !!w && h.weaponShown && !h.heldArms && (w.type === 'focus' ? !h.stowed : !h.stowed || !!d.swap), pp = sk.pp, waves = pp && left && (pp.greet >= 0 || pp.lastEmo === 'wave'),
    busy = pp ? Math.max(waves ? 0 : pp.ew || 0, pp.vw || 0, pp.greet >= 0 && !left ? 1 : 0) : 0;   // look/personality.js moves the arms; it waves with the right one, which leaves a bow alone
  const mine = d.asking && (left ? d.asking.left : d.asking.right), name0 = h.guardT > 0 ? 'guard' : STANCE_OF[a], ready = inHand && !h.atk && !!name0 && !mine && busy < 0.5;
  // an attack takes the arm at once (vrmhero.js blends from what was on screen); afterwards it comes back gently
  if (h.atk) d.w = 0; else d.w = ready ? Math.min(1, d.w + dt * (d.swap ? 6 : 4.5)) : Math.max(0, d.w - dt * 5);
  let string = 0, shaft = 0;
  if (d.w > 0.001 || ready) {
    let name = name0 || d.stance || 'relax';
    if (name === 'alert' || (name === 'walk' && d.alert) || (a === 'land' && d.alert)) name = d.alert ? 'alert' : d.H.still;
    if (type === 'focus' && name === 'rest') name = 'relax';
    const s = stance(sk.id, type, name), W8 = WEIGHT[w && d.size && d.size.heavy ? 'heavy' : type] || WEIGHT[kind(type)] || WEIGHT.sword;
    littleMoves(d, type, name, dt, cheap); d.stance = name; read(d, s, m);
    // breathing and steps
    const br = Math.sin(d.t * 1.7), gait = a === 'walk' || a === 'run' || a === 'sprint'; T.h.y += br * 0.008; T.h.z += br * 0.004;
    if (gait) { const st = Math.sin(h.phase) * m * -1; T.h.z += st * s.sw; T.h.y += Math.abs(st) * s.sw * 0.25; T.d.y += Math.cos(h.phase * 2) * 0.035; }
    T.d.normalize(); if (!cheap) { const lag = clamp(-(h.motion.turn || 0) * W8.drag, -0.55, 0.55); if (lag) T.d.applyAxisAngle(Y, lag); }
    lean(sk, p, d, s.lean, d.w, m, dt);
    // from the shoulder into body space; the way it points follows only some of the chest's turn and lean: forward stays forward
    const si = left ? LSH : RSH, ui = si + 1, WC = sk.wq[UCHEST]; _v.copy(Z).applyQuaternion(WC); frame(sk, _frame); _yaw.setFromAxisAngle(Y, Math.atan2(_v.x, _v.z) * 0.4); _yaw.slerp(WC, 0.2);
    if (d.w < 0.02 || d.fresh) from(sk, p, d, left, si, ui);
    const quick = W8.follow * d.H.quick * (d.swap ? 1.5 : 1);
    if (type === 'focus') { _w.set(0.02, 0.17, 0.1).multiplyScalar(h.k * smooth(0, 1, d.w)); _w.x *= m; sk.mounts.focusMount.position.add(_w); orb(sk, h, u); _p.set(T.orb.x * k, T.orb.y * k, T.orb.z * k).applyQuaternion(_yaw).add(_dir); }
    else {
      if (d.swap && !d.swap.done) backGrip(sk, d, w, m, si, arm);
      spring(d.p, d.vp, T.h, quick, dt); _p.copy(d.p).multiplyScalar(arm).applyQuaternion(_frame).add(_v.copy(sk.rest[ui]).applyQuaternion(WC)).add(sk.wp[si]);
    }
    d.e.lerp(T.e, 1 - Math.exp(-10 * dt)); _pole.copy(d.e).applyQuaternion(_frame); d.roll = damp(d.roll, T.roll, 8, dt);
    O1.pole = _pole; O1.palm = left ? sk.palmL : sk.palmR; O1.w = smooth(0, 1, d.w); O1.drop = W8.drop - br * 0.012; O1.axis = null; O1.turn = null;
    if (type === 'focus') {                                                       // palm up under it, fingers a little raised
      _v.set(-m * 0.35, 0.18, 1).normalize(); _w.set(m * 0.12, -1, 0.1).addScaledVector(_v, -_v.dot(_w.set(m * 0.12, -1, 0.1))).normalize(); _v.applyQuaternion(_yaw); _w.applyQuaternion(_yaw);
      _v.multiplyScalar(m); _t.crossVectors(_v, _w); O1.turn = _q3.setFromRotationMatrix(_m.makeBasis(_v, _w, _t)); reach(sk, p, left, _p, O1);
    } else {
      spring(d.d, d.vd, T.d, quick, dt); _dir.copy(d.d).normalize().applyQuaternion(_yaw);
      const L = d.size, slide = (d.slide = damp(d.slide, T.slide * h.k, 7, dt)) * u, floor = -sk.footLift * u + 0.02 * u;   // neither point goes into the ground
      const tip = (L.hi * u + slide), butt = (L.lo * u - slide), y = _p.y - floor;
      if (T.plant < 0.5) { if (_dir.y * tip < -y) _dir.y = -y / tip; if (-_dir.y * butt < -y) _dir.y = y / butt; _dir.normalize(); }
      O1.axis = _dir; O1.tilt = HOLDS[weaponHold(type)].tilt; reach(sk, p, left, _p, O1); if (O1.w < 1) { _v.copy(got.axis); }
      seatWeapon(sk, p, left, left ? -d.roll : d.roll, null, O1.w);
      if (T.plant > 0.01) { gripAt(sk, p, left); d.planted = damp(d.planted || 0, clamp((L.lo * u - (_grip.y - floor)) * sk.scale, -0.34 * h.k, 0.34 * h.k), 14, dt); } else d.planted = damp(d.planted || 0, 0, 8, dt);
    }
    shaft = kind(type) === 'glaive' && !d.swap ? T.on : 0; string = left && !d.swap ? T.string : 0; d.onAt = T.onAt; d.free = !d.swap ? T.free : 0;
  } else { d.stance = ''; d.move = null; d.free = 0; d.slide = damp(d.slide, 0, 12, dt); d.planted = damp(d.planted || 0, 0, 12, dt); }
  d.fresh = false;
  if (inHand && w.type !== 'focus') { const mt = left ? sk.mounts.handL : sk.mounts.handR; mt.position.copy(_v.set(0, d.slide + (d.planted || 0), 0).applyQuaternion(p.wr)); }
  if ((h.atk || d.swap || busy > 0.5) && inHand && !cheap && w.type !== 'focus') { if (d.size) keepOff(sk, p, d, left, dt); } else if (d.push) { d.push.set(0, 0, 0); if (d.turnBy) d.turnBy.set(0, 0, 0); }
  offHand(sk, p, d, h, dt, inHand, shaft, string, cheap, m, u, k);
  if (d.asking) for (let s = 0; s < 2; s++) things(sk, p, d, s === 0, dt);
  else for (let s = 0; s < 2; s++) { d.asked[s] = 0; drop(d, s); }
}
/** Start the springs from where the arm is, so nothing jumps when the stance takes over. */
function frame(sk, out) { const WC = sk.wq[UCHEST]; _w.copy(Z).applyQuaternion(WC); return out.setFromAxisAngle(Y, Math.atan2(_w.x, _w.z) * 0.55).slerp(WC, 0.25); }   // places hang from the shoulder, more upright than a leaning chest
function from(sk, p, d, left, si, ui) {
  gripAt(sk, p, left); _q2.copy(_frame).invert(); d.p.copy(sk.rest[ui]).applyQuaternion(sk.wq[UCHEST]).add(sk.wp[si]); d.p.subVectors(_grip, d.p).applyQuaternion(_q2).multiplyScalar(1 / sk.armLen); d.vp.set(0, 0, 0);
  d.d.copy(Y).applyQuaternion(_q).applyQuaternion(_q2.copy(_yaw).invert()); d.vd.set(0, 0, 0); d.e.copy(T.e);
}
/** The chest turns and bends with the stance. */
function lean(sk, p, d, l, w, m, dt) {
  let any = 0; for (let i = 0; i < 3; i++) { d.lean3[i] = damp(d.lean3[i], l ? l[i] : 0, 7, dt); any += Math.abs(d.lean3[i]); }
  if (any < 0.004) return; const [x, y, hd] = d.lean3; p.q[2].multiply(_q.setFromEuler(_e.set(x * w, -y * m * w, 0, 'YXZ'))); p.q[5].multiply(_q.setFromEuler(_e.set(-x * 0.6 * w, hd * m * w, 0, 'YXZ')));
  const W = sk.wq, P = sk.wp; for (const i of [2, 3, 4, 5]) { W[i].copy(W[i - 1]).multiply(p.q[i]); P[i].copy(sk.rest[i]).applyQuaternion(W[i - 1]).add(P[i - 1]); } fkArm(sk, p, true); fkArm(sk, p, false);
}
/** _dir = the middle of the floating focus, body space. */
function orb(sk, h, u) { const b = sk.bodyMount, f = sk.mounts.focusMount; b.position.copy(h.body.position); b.quaternion.copy(h.body.quaternion); _dir.copy(f.position).applyQuaternion(b.quaternion).add(b.position); _dir.y -= sk.footLift; _dir.multiplyScalar(u); }

/** A flourish when a fight is over, now and then a small move while standing, fingers that drum and a grip that settles. */
function littleMoves(d, type, name, dt, cheap) {
  const M = MOVES[type] || MOVES[kind(type)] || MOVES.sword, quiet = name === 'relax' || name === 'rest';
  if (d.move) { d.moveT += dt; if (d.moveT >= d.move.dur || (!quiet && name !== 'walk')) d.move = null; }
  if (d.calm) { d.calm = false; if (quiet || name === 'walk') { d.move = M.after; d.moveT = 0; d.next = d.H.busy; } }
  if (cheap) return;
  if (quiet && !d.move && !d.swap && (d.next -= dt) < 0) { d.next = d.H.busy * (0.8 + Math.random() * 0.8); d.move = M.fidget; d.moveT = 0; }
}
function fingersLife(d, s, dt) {
  // one wave from the little finger to the index, two or three times; every few seconds the whole hand eases and closes again
  if ((d.tapN -= dt) < 0) { d.tapN = (5 + Math.random() * 7) / Math.max(0.1, d.H.tap); d.tap = 0.0001; d.tapF = 1 + ((Math.random() * 3) | 0); }
  if (d.tap > 0 && (d.tap += dt) > d.tapF * 0.42 + 0.3) d.tap = 0;
  if ((d.shiftN -= dt) < 0) { d.shiftN = (4 + Math.random() * 6) / Math.max(0.1, d.H.shift); d.shift = 0.0001; }
  if (d.shift > 0 && (d.shift += dt) > 0.7) d.shift = 0;
}

// ---- drawing it and putting it away -----------------------------------------------------------------------------------------
function stow(sk, d, h, w, left, cheap) {
  const o = w.obj, back = sk.mounts.backMount;
  const last = o.children.length ? o.children[o.children.length - 1].id : 0; if (!d.size || d.sizeOf !== last) { d.sizeOf = last; d.size = sizeOf(h); d.swap = null; if (h.stowed) onBack(h, o); }
  if (d.stowed !== h.stowed) {
    const first = d.stowed === null; d.stowed = h.stowed; if (h.stowed) onBack(h, o);
    const show = !first && !cheap && !h.atk && h.weaponShown && !h.heldArms && STANCE_OF[h.anim] && h.anim !== 'hit';
    d.swap = show ? { t: 0, dur: (d.size.heavy ? 0.85 : kind(w.type) === 'glaive' ? 0.72 : 0.56) / d.H.quick, out: !h.stowed, done: false } : null;
    if (show) { if (h.stowed) toHand(sk, o, left); else { back.add(o); onBack(h, o); } d.move = null; if (d.w < 0.02) d.fresh = true; }
  }
  const s = d.swap; if (!s) return; s.t += dt0(d);
  if (h.atk || !STANCE_OF[h.anim] || !h.weaponShown || h.heldArms) s.t = 9;
  if (!s.done && s.t >= s.dur * (s.out ? 0.42 : 0.6)) { s.done = true; if (s.out) toHand(sk, o, left); else { back.add(o); onBack(h, o); } }
  if (s.t >= s.dur || (!s.out && s.done)) d.swap = null;
}
const dt0 = (d) => d.dt;
/** The hand goes to the handle on the back. */
function backGrip(sk, d, w, m, si, arm) {
  const b = sk.mounts.backMount, k = sk.h.k; _box.makeEmpty();
  if (kind(w.type) === 'sword') T.h.set(-0.22 * k, 0.34 * k, 0); else if (kind(w.type) === 'glaive') T.h.set(-0.17 * k, 0.06 * k, 0); else T.h.set(0.14 * k, 0.02 * k, -0.02 * k);
  T.h.add(b.position).multiplyScalar(1 / sk.scale).sub(_v.copy(sk.rest[si + 1]).add(sk.rest[si])).multiplyScalar(1 / arm); T.h.z = Math.min(T.h.z, -0.12); T.h.x += m * 0.06; T.h.applyQuaternion(_q2.copy(_frame).invert().multiply(sk.wq[UCHEST]));
  if (kind(w.type) === 'sword') T.d.set(0.52, -0.8, -0.28); else if (kind(w.type) === 'glaive') T.d.set(-0.3, 0.92, -0.1); else T.d.set(0.4, 0.88, -0.1);
  T.e.set(m * 0.7, 1, 0.5);
}

// ---- the other hand ---------------------------------------------------------------------------------------------------------
function offHand(sk, p, d, h, dt, inHand, shaft, string, cheap, m, u, k) {
  const main = m > 0, other = !main, oi = other ? LUA : RUA, ohi = oi + 2, op = other ? sk.palmL : sk.palmR; let pull = 0; const used = d.asking && (other ? d.asking.left : d.asking.right);
  if (!inHand || used) { shaft = string = 0; d.free = 0; }
  // on the pole of a glaive: where the stance says, or in an attack where the hand already nearly is
  let at = d.onAt || 0;
  if (inHand && !used && kind(h.wtype) === 'glaive' && h.atk) {
    gripAt(sk, p, false); _dir.copy(Y).applyQuaternion(_q); _v.copy(op).applyQuaternion(sk.wq[ohi]).add(sk.wp[ohi]); let y = _w.subVectors(_v, _grip).dot(_dir); y = y >= -0.06 * k ? clamp(y, 0.24 * k, 0.75 * k) : clamp(y, -0.6 * k, -0.24 * k);
    _p.copy(_grip).addScaledVector(_dir, y); shaft = (1 - smooth(0.98, 1.14, _p.distanceTo(sk.wp[oi]) / sk.armLen)) * (1 - smooth(0.75, 1.25, _p.distanceTo(_v) / sk.armLen)) > 0.5 ? 1 : 0;   // on it or off it: a hand halfway would be in the pole at = y / k;
  }
  sk.leftOn = damp(sk.leftOn, shaft, h.atk ? 18 : 9, dt);
  if (sk.leftOn > 0.01 && inHand && !used && kind(h.wtype) === 'glaive') {
    if (shaft > 0.01) d.lastAt = d.lastAt === undefined || sk.leftOn < 0.05 ? at : damp(d.lastAt, at, 20, dt);
    gripAt(sk, p, false); _dir.copy(Y).applyQuaternion(_q); _p.copy(_grip).addScaledVector(_dir, (d.lastAt || at) * k);
    _pole2.set(0.7, -0.9, -0.1).applyQuaternion(sk.wq[UCHEST]); O2.pole = _pole2; O2.palm = op; O2.axis = _dir; O2.turn = null; O2.tilt = HOLDS.guide.tilt; O2.w = smooth(0, 1, sk.leftOn); const g = got.lean; reach(sk, p, other, _p, O2); d.lean[other ? 0 : 1] = HOLDS.guide.tilt + got.lean + got.short; got.lean = g;
  }
  // on the string of a bow: resting there, or drawing it in an attack
  if (inHand && !used && h.wtype === 'bow') {
    let on = string, z = 0.284;
    if (h.atk && d.act !== false) {
      const act = d.act, hit = act && act.hits && act.hits[0], dur = h.animLen / (h.animSpeed || 1), rel = hit ? hit.t * dur / act.dur : dur * 0.47, t = h.animT * dur;
      if (t < rel) { pull = smooth(rel * 0.25, rel * 0.85, t); on = smooth(0, rel * 0.45, t); z = 0.284 + 0.3 * pull; } else on = 0;
      d.onString = on;
    } else d.onString = damp(d.onString || 0, h.atk ? 0 : on, 8, dt);
    if (d.onString > 0.01) {
      gripAt(sk, p, true); _p.copy(_grip).addScaledVector(_v.copy(Z).applyQuaternion(_q), -z * k); _dir.copy(Y).applyQuaternion(_q);
      _pole2.set(-1, pull > 0.05 ? 0.25 : -0.7, -0.6).applyQuaternion(sk.wq[UCHEST]); O2.pole = _pole2; O2.palm = op; O2.axis = _dir; O2.turn = null; O2.tilt = 0; O2.w = smooth(0, 1, d.onString); reach(sk, p, other, _p, O2);
    }
  }
  sk.drawW = pull;
  // held out by itself
  d.off = damp(d.off, d.free && d.w > 0.3 ? 1 : 0, 7, dt);
  if (d.off > 0.01 && !h.heldArms) {
    const si = oi - 1, WC = sk.wq[UCHEST]; frame(sk, _frame); d.offP.lerp(T.oh, d.off < 0.05 ? 1 : 1 - Math.exp(-10 * dt)); d.offE.lerp(T.oe, d.off < 0.05 ? 1 : 1 - Math.exp(-10 * dt));
    _p.copy(d.offP); _p.y += Math.sin(d.t * 1.7 + 0.6) * 0.01; _p.multiplyScalar(sk.armLen).applyQuaternion(_frame).add(_v.copy(sk.rest[oi]).applyQuaternion(WC)).add(sk.wp[si]); _pole2.copy(d.offE).applyQuaternion(_frame);
    O2.pole = _pole2; O2.palm = op; O2.axis = null; O2.turn = null; O2.roll = T.oroll; O2.flex = T.oflex; O2.w = smooth(0, 1, d.off) * d.w; reach(sk, p, other, _p, O2);
  }
  // the drawn string and its arrow
  if (sk.string) { sk.string.visible = pull > 0.02; if (sk.string.visible) { const q = sk.string.geometry.attributes.position, z = -(0.284 + 0.3 * pull) * h.k; q.setZ(1, z); q.needsUpdate = true; sk.arrow.position.z = z + 0.4 * h.k; } }
}

// ---- things other features put into a hand ----------------------------------------------------------------------------------
function drop(d, s) { if (d.thing[s] && d.thing[s].children.length) d.thing[s].clear(); }
function things(sk, p, d, left, dt) {
  const s = left ? 0 : 1, a = left ? d.asking.left : d.asking.right, m = left ? 1 : -1, si = left ? LSH : RSH, ui = si + 1; d.asked[s] = a ? Math.min(1, d.asked[s] + dt * 5) : 0; if (!a) { drop(d, s); return; }
  if (a.obj) {
    let g = d.thing[s]; if (!g) { g = d.thing[s] = new THREE.Group(); g.name = 'held'; const t = 0.22, c = Math.cos(t), n = Math.sin(t); g.userData.base = Q().setFromRotationMatrix(_m.makeBasis(_v.set(m * c, 0, -n), _w.set(m * n, 0, c), _t.set(0, -m, 0))); (left ? sk.attach.handL : sk.attach.handR).add(g); }
    if (a.obj.parent !== g) { g.clear(); g.add(a.obj); if (a.o.pos) a.obj.position.copy(a.o.pos); if (a.o.turn) a.obj.quaternion.copy(a.o.turn); }
    g.position.copy(left ? sk.palmL : sk.palmR).multiplyScalar(sk.scale); if (!a.lean) a.lean = Q(); g.quaternion.copy(g.userData.base).multiply(a.lean);
  }
  const R = a.o.reach, A = a.arm; if (!R && !A) return; const WC = sk.wq[UCHEST]; O2.palm = left ? sk.palmL : sk.palmR; O2.axis = O2.turn = null; O2.roll = 0; O2.flex = 0; O2.tilt = HOLDS[a.name]?.tilt || 0; O2.w = smooth(0, 1, d.asked[s]) * (a.o.w === undefined ? 1 : a.o.w);
  frame(sk, _frame); arr(_pole2, (A && A.e) || [0.6, -1, -0.4], m).applyQuaternion(_frame);
  if (R) {                                                                                 // a point that lives somewhere else in the world
    R.updateWorldMatrix(true, false); sk.group.updateWorldMatrix(true, false); _m.copy(sk.group.matrixWorld).invert().multiply(R.matrixWorld); _p.setFromMatrixPosition(_m); _p.y -= sk.footLift; _p.multiplyScalar(1 / sk.scale);
    if (a.o.axis) O2.axis = _dir.setFromMatrixColumn(_m, 1).normalize();
  } else {
    _p.copy(arr(_v, A.h, m)); _p.y += Math.sin(d.t * 1.7 + s) * 0.008; _p.multiplyScalar(sk.armLen).applyQuaternion(_frame).add(_v.copy(sk.rest[ui]).applyQuaternion(WC)).add(sk.wp[si]);
    if (A.d) { _v.copy(Z).applyQuaternion(WC); _yaw.setFromAxisAngle(Y, Math.atan2(_v.x, _v.z)); O2.axis = arr(_dir, A.d, m).normalize().applyQuaternion(_yaw); } else { O2.roll = A.roll || 0; O2.flex = A.flex || 0; }
  }
  O2.pole = _pole2; reach(sk, p, left, _p, O2); d.lean[s] = O2.tilt + got.lean;
  if (O2.axis && a.lean) { const hi = left ? LHA : RHA; _q2.copy(sk.wq[hi]).multiply(d.thing[s].userData.base); _v.copy(Y).applyQuaternion(_q2); _q3.setFromUnitVectors(_v, got.axis).multiply(_q2); a.lean.copy(_q2.invert().multiply(_q3)); if (A && A.roll) a.lean.multiply(_q.setFromAxisAngle(Y, A.roll)); }
}

// ---- every frame: fingers ---------------------------------------------------------------------------------------------------
export function hands(sk, p, dt) {
  const d = state(sk), h = sk.h, w = h.weapon, cheap = sk.copy && !sk.vrm.near, bow = h.wtype === 'bow', sg = sk.v0 ? -1 : 1, u = 1 / sk.scale; if (!d.M[0] || !d.M[1]) return;
  if (!cheap) fingersLife(d, 0, dt);
  const armed = w && w.type !== 'focus' && h.weaponShown && (!h.stowed || !!d.swap), bar = h.anim === 'glide', rock = h.anim === 'climb';
  for (let s = 0; s < 2; s++) {
    const left = s === 0, M = d.M[s], a = d.asking && (left ? d.asking.left : d.asking.right), main = left === bow; let name = 'rest', r = 0, lean = 0.22;
    if (a) { name = a.name; r = (a.o.r || HOLDS[name]?.r0 || 0) * h.k; lean = d.lean[s]; }
    else if (h.activity?.reed) { name = 'shaft'; r = .026; lean = 0; }
    else if (bar) { name = 'shaft'; r = 0.018 * h.k; lean = 0; } else if (rock) name = 'ready';
    else if (armed && main) { name = weaponHold(w.type); r = d.size ? d.size.r : 0.02; _v.copy(Y).applyQuaternion(p.wr).applyQuaternion(sk.gripQ); lean = Math.atan2((left ? 1 : -1) * _v.x, _v.z); }
    else if (armed && kind(w.type) === 'glaive' && sk.leftOn > 0.4) { name = 'guide'; r = d.size ? d.size.r : 0.02; lean = d.lean[s]; }
    else if (armed && bow && (d.onString || 0) > 0.4) name = 'string';
    else if (w && w.type === 'focus' && !h.stowed && (h.atk ? true : d.w > 0.4 && !main ? d.off > 0.4 : d.w > 0.4)) name = h.atk ? 'open' : 'orb';
    else if (d.off > 0.4 && T.ohold && !main) name = T.ohold; else if (h.atk) name = 'ready';
    if (!Object.hasOwn(HOLDS, name)) name = 'rest';
    const H = HOLDS[name];
    if (H.wrap === 0) lean = 0; else lean = clamp(lean, -0.3, 1.05); r = clamp(r, 0, 0.09) * u;
    const S = shape(M, name, r, lean), C = d.cur[s], J = d.joints[s], g = cheap ? 1 : 1 - Math.exp(-(H.stiff || 12) * (h.atk ? 1.6 : 1) * dt);
    if (cheap && d.shown === undefined) d.shown = {}; if (cheap && d.shown[s] === S) continue; if (d.shown) d.shown[s] = cheap ? S : null;     // far away: only when something changed
    // where the thing lies in this hand
    const P = left ? sk.palmL : sk.palmR; if (H.wrap || name === 'string') { if (H.wrap) seat(M, r, _v); else _v.set(H.at[0] * M.size, -H.at[1] * M.size, H.at[2] * M.size); } else { const q = H.at || [0.06, 0.02, 0]; _v.set(q[0] * M.size, -q[1] * M.size * (name === 'orb' ? 0.2 : 1), q[2] * M.size); }
    _v.x *= left ? 1 : -1; P.lerp(_v, cheap ? 1 : 1 - Math.exp(-14 * dt)); const G0 = left ? sk.gripL : sk.gripR; G0.position.copy(P).multiplyScalar(sk.scale);
    const ease = !cheap && d.shift > 0 && armed && !h.atk && main ? Math.sin(d.shift / 0.7 * PI) * 0.16 : 0, wave = !cheap && d.tap > 0 && !h.atk && (main || !armed) ? d.tap : 0;
    for (let i = 0; i < 15; i++) {
      const n = J[i]; if (!n) continue; const c = C[i]; if (g >= 1) c.copy(S[i]); else c.slerp(S[i], g); _q.copy(c);
      const f = (i / 3) | 0; if (f < 4) { let open = i % 3 === 0 ? ease : ease * 0.5; if (wave && i % 3 === 0) { const x = (wave - (3 - f) * 0.07) % 0.42; if (x > 0 && x < 0.2 && wave > (3 - f) * 0.07) open += Math.sin(x / 0.2 * PI) * 0.3; } if (open) _q.multiply(_q2.setFromAxisAngle(Z, open)); }
      if (left) n.quaternion.set(_q.x * sg, _q.y, _q.z * sg, _q.w); else n.quaternion.set(_q.x * sg, -_q.y, -_q.z * sg, _q.w);
    }
  }
}
