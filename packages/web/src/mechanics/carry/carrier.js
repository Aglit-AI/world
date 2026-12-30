// =============================================================================
// carry/carrier.js — one hero carrying one thing: my own (index.js) or a friend's (share.js) go through the same code, so everybody sees
// the same thing in the same place.
//   const c = new Carrier(thing, way, side); c.follow(h)   h: the Humanoid that carries (player.js, net/figure.js)
//   c.update(dt, st)    after the hero was posed this frame. st: { speed, turn, air, rain, idle, aim, mate: {x,y,z}|null }
//   c.setWay(way, side) c.mid(out)  c.end()
// thing: { obj, box, shape, live, base, tick(dt, mood), kind }   box, shape: grip.js measure() and ways.js shapeOf()
// The hands are not solved here: hands.js passes the points and turns worked out below to the shared holds (src/characters/hold/).
// =============================================================================
import * as THREE from 'three';
import { place, bodyOf, loadOf, WAYS } from './ways.js';
import { grips } from './grip.js';
import * as hands from './hands.js';
import { rest as furl } from '../../pets/soar.js';
import { toonMat } from '../../rendering/toon.js';

const V = () => new THREE.Vector3(), Q4 = () => new THREE.Quaternion();
const _a = V(), _b = V(), _c = V(), _s = V(), _p = V(), _qa = Q4(), _qb = Q4(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), ONE = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const FINGERS = { handle: 'hook', drag: 'grip', palm: 'tray', head: 'open' };                            // anything else: 'hug'
const UNDER = new Set(['low', 'back', 'drape', 'cradle', 'overhead', 'pair']);      // fingers point inwards, palms up

let _rg = null, _rm = null;
function rope() { if (!_rg) { _rg = new THREE.CylinderGeometry(0.013, 0.013, 1, 7).translate(0, 0.5, 0); _rm = toonMat('#c79a5c'); } const m = new THREE.Mesh(_rg, _rm); m.castShadow = true; m.userData.noGrip = true; m.visible = false; return m; }
/** Rest place of a bone in the T-pose, metres above the soles (hero space). */
function restOf(sk, name) {
  const chain = name === 'head' ? 6 : 4; let x = 0, y = 0, z = 0; for (let i = 0; i < chain; i++) { x += sk.rest[i].x; y += sk.rest[i].y; z += sk.rest[i].z; }
  return new THREE.Vector3(x * sk.scale, y * sk.scale + (sk.footLift || 0), z * sk.scale);
}

export class Carrier {
  constructor(thing, way, side = -1) {
    this.thing = thing; this.h = null; this.body = null; this.t = 0; this.from = null; this.lift = 1; this.spot = {}; this.old = null; this.mix = 1; this.g = { L: null, R: null };
    this.load = 0; this.sway = V(); this.swayV = V(); this.yaw0 = null; this.pat = 0; this.lookT = 0; this.look = [0, 0]; this.looking = [0, 0]; this.ph = Math.random() * 6; this.wind = 0; this.pose = { lean: 0, drop: 0, twist: 0, headX: 0, headY: 0, L: null, R: null };
    this.pose.L = { on: 0, p: V(), n: V(), f: V(), e: V() }; this.pose.R = { on: 0, p: V(), n: V(), f: V(), e: V() };
    this.at = V(); this.q = Q4(); this.way = way; this.side = side;
  }
  /** Take hold with this body; also after the hero on the field was changed. */
  follow(h) {
    if (this.h === h) return; if (this.h) hands.drop(this.h);
    this.h = h; this.body = bodyOf(h.height || (h.def && h.def.height) || 1.6); this.load = loadOf(this.thing.shape, this.body); this.sk = null; this.setWay(this.way, this.side, true);
    hands.take(h, this.pose);
  }
  setWay(way, side = this.side, quick = false) {
    if (!quick) { this.old = { at: this.at.clone(), q: this.q.clone() }; this.mix = 0; }
    this.way = WAYS[way] ? way : 'front'; this.side = side; this.pose.fingers = FINGERS[this.way] || 'hug'; if (this.way !== 'drag') this.unrope(); place(this.way, this.thing.shape, this.body, this.spot, side); const T = this.thing; if (T.calm) T.calm(true); if (T.size) T.size(T.gather);      // soft ones: on the body as it is in the arms
    grips(T.obj, T.box, this.spot, this.g, T.parts); if (T.size) T.size(T.gather * (T.scaleNow || 1)); if (T.calm) T.calm(false);
  }
  /** Start by lifting it from where it stands (world place and turn). */
  liftFrom(obj, quick) { this.from = { at: this.thing.box.mid.clone().applyQuaternion(obj.quaternion).add(obj.position), q: obj.quaternion.clone() }; this.lift = 0; this.liftT = quick ? 0.22 : 0.42 + 0.5 * this.load; }
  /** Set it down there: the same way back. True from done() when it stands. */
  lowerTo(at, q) { this.from = { at: at.clone(), q: q.clone() }; this.lift = 1; this.down = true; this.liftT = 0.34 + 0.4 * this.load; }
  get done() { return !!this.down && this.lift <= 0.02; }
  /** Where its middle is, world space. */
  mid(out) { out.x = this.at.x; out.y = this.at.y; out.z = this.at.z; return out; }

  /** The frame the thing moves with: hero space -> world. */
  frame(anchor, outP, outQ) {
    const h = this.h, sk = h.skin; h.root.updateWorldMatrix(true, false); h.root.matrixWorld.decompose(_p, _qa, _s); outP.copy(_p); outQ.copy(_qa);
    if (!sk || !sk.attach || anchor === 'ground') return;
    if (this.sk !== sk) { this.sk = sk; this.chest0 = restOf(sk, 'chest'); this.head0 = restOf(sk, 'head'); }
    const g = anchor === 'head' ? sk.attach.head : sk.attach.chest, r0 = anchor === 'head' ? this.head0 : this.chest0; g.updateWorldMatrix(true, false); g.matrixWorld.decompose(_a, _qb, _s);
    // on the body it turns fully with it; in front of it, it keeps level and only goes along
    if (anchor === 'chest') outQ.copy(_qa).slerp(_qb, this.way === 'perch' || this.way === 'hood' ? 0.9 : this.spot.over ? 0.8 : 0.35); else if (anchor === 'head') outQ.copy(_qa).slerp(_qb, 0.25); else outQ.copy(_qa).slerp(_qb, 0.18);
    outP.copy(_a).sub(_c.copy(r0).applyQuaternion(outQ));
    if (anchor === 'root') outP.lerp(_p, 0.25);
  }
  update(dt, st) {
    const h = this.h, T = this.thing, S = this.spot, W = WAYS[this.way], P = this.pose; if (!h || !h.root) return;
    this.t += dt; const load = this.load / (st.mate ? 2 : 1), speed = st.speed || 0, go = clamp(speed / 3, 0, 1);
    this.frame(W.anchor, _a, _qa); const fp = this._fp || (this._fp = V()), fq = this._fq || (this._fq = Q4()); fp.copy(_a); fq.copy(_qa);
    // --- weight: lags behind turns, stops and starts, and rocks with the steps
    const loose = W.anchor === 'chest' ? 0.35 : W.anchor === 'ground' ? 0.2 : this.way === 'head' ? 1.5 : 1, k = 70 - 38 * load, c = 9 - 3 * load;
    _b.set(clamp(-(st.turn || 0) * 0.55, -2.4, 2.4), 0, clamp((this.v0 === undefined ? 0 : this.v0 - speed) / Math.max(dt, 0.008) * 0.12, -2.4, 2.4)).multiplyScalar(loose); this.v0 = speed;
    for (const a of ['x', 'z']) { this.swayV[a] += (_b[a] - this.sway[a] * k - this.swayV[a] * c) * Math.min(dt, 0.034); this.sway[a] = clamp(this.sway[a] + this.swayV[a] * Math.min(dt, 0.034), -0.22, 0.22); }
    const step = Math.sin((h.phase || 0) * 2) * go, bob = step * (0.008 + 0.016 * load) * (W.anchor === 'root' ? 1 : W.anchor === 'head' ? 0.4 : 0), breath = Math.sin(this.t * 1.7) * 0.004;
    // --- the throw: wind-up while aiming
    this.wind = damp(this.wind, +st.aim || 0, st.aim ? 7 : 12, dt); const wu = this.wind * (W.anchor === 'root' && W.hands ? 1 : 0), over = this.way === 'overhead', slim = clamp(1.05 - S.half.z * 1.6 - S.half.y * 0.8, 0, 1);      // a big thing stays low while aiming, clear of the face
    // --- hero space
    const x = S.x + this.sway.x * 0.25 + (over ? 0 : wu * this.side * 0.1), y = S.y + bob + breath + (P.up || 0) * 0.03 * this.body.H + (over ? 0.04 * wu : wu * (W.hands === 1 ? 0.24 : 0.01 + 0.15 * slim)), z = S.z + (P.up || 0) * 0.03 * this.body.H - (over ? 0.14 * wu : Math.max(0, wu * 0.12 * slim - 0.04));
    _e.set(S.rx + this.sway.z * 0.8 - wu * 0.25 * slim, S.ry, S.rz, 'YXZ'); this.q.setFromEuler(_e); _e.set(0, 0, this.sway.x * 0.9 + step * 0.02 * loose, 'YXZ'); this.q.premultiply(_qb.setFromEuler(_e)).premultiply(fq);
    this.at.set(x, y, z).applyQuaternion(fq).add(fp);
    if (W.anchor === 'ground' && st.ground) { const g = st.ground(this.at.x, this.at.z), low = _b.set(0, 0, S.half.z).applyQuaternion(fq); const g1 = st.ground(this.at.x - low.x, this.at.z - low.z); this.at.y += Math.max(g, g1) - fp.y; }
    if (st.mate && this.way === 'pair') this.between(st.mate, fp);
    if (this.mix < 1) { this.mix = Math.min(1, this.mix + dt / 0.35); const m = ease(this.mix); this.at.lerpVectors(this.old.at, _b.copy(this.at), m); _qb.copy(this.q); this.q.copy(this.old.q).slerp(_qb, m); }
    // --- up from the ground: hands on it first, then the legs lift, close along the body
    let bend = 0, on = 1;
    if (this.lift < 1 || this.down) {
      this.lift = clamp(this.lift + (this.down ? -dt : dt) / this.liftT, 0, 1); const u = this.lift, m = ease((u - 0.3) / 0.7); bend = ease(u / 0.3) * (1 - m); on = this.down ? 1 : ease(u / 0.28);
      _b.copy(this.at); this.at.lerpVectors(this.from.at, _b, m); this.at.y += Math.sin(m * Math.PI) * 0.05; _qb.copy(this.q); this.q.copy(this.from.q).slerp(_qb, ease(m * 1.2));
    }
    // --- a living one breathes, looks about and settles
    if (T.live) this.life(dt, st, speed);
    if (T.pre) T.pre(dt, this, st);
    if (T.size) { const k = T.gather + (1 - T.gather) * (1 - ease(this.lift * 1.4)); T.scaleNow = k / T.gather; T.size(k); }
    T.obj.quaternion.copy(this.q); T.obj.position.copy(this.at).sub(_b.copy(T.box.mid).multiplyScalar(T.scaleNow || 1).applyQuaternion(this.q)); T.obj.updateMatrixWorld(true);
    // --- the hero: down to the thing, back against its weight, eyes on it
    const front = this.way === 'back' || this.way === 'drape' || this.way === 'drag' ? 1 : -1, low = clamp((this.body.bellyY - (this.from ? this.from.at.y - fp.y : 0.9)) / this.body.bellyY, 0, 1);
    P.lean = damp(P.lean, bend * 0.85 * low + (1 - bend) * (front * (0.05 + 0.2 * load) * (W.hands === 0 ? 0.1 : this.way === 'head' ? 0 : 1)) - wu * (0.16 + 0.1 * load), 14, dt);
    P.drop = damp(P.drop, bend * 0.3 * low * this.body.H + (1 - bend) * (0.035 * load + 0.03 * wu) * this.body.H, 14, dt);
    const low1 = W.anchor === 'root' && W.hands === 2 && this.way !== 'overhead'; P.short = damp(P.short || 0, go * clamp((low1 ? 0.42 : W.anchor === 'ground' ? 0.3 : 0.12) + 0.4 * load, 0, 0.75), 8, dt); P.up = low1 ? go : 0;
    P.twist = damp(P.twist, (W.hands === 1 ? this.side * 0.08 : 0) + (over ? 0 : wu * this.side * 0.42), 10, dt);
    const see = T.live && (st.idle || 0) > 1.5 ? 1 : 0, dirX = W.anchor === 'chest' ? (this.way === 'perch' ? this.side * 0.75 : this.side * 0.5) : 0; P.headY = damp(P.headY, see * dirX, 4, dt); P.headX = damp(P.headX, bend * 0.2 + see * (W.anchor === 'root' ? 0.35 : 0.05), 4, dt);
    this.palms(fp, on, st, dt); hands.show(h, P);
  }
  /** Palm points and turns in hero space. */
  palms(fp, on, st, dt) {
    const h = this.h, T = this.thing, B = this.body, inv = this._inv || (this._inv = new THREE.Matrix4()); inv.copy(h.root.matrixWorld).invert();
    const strokes = T.live && (st.idle || 0) > 2.5 && (st.speed || 0) < 0.2; this.pat = damp(this.pat, strokes ? 1 : 0, 3, dt);
    const spare = this.way === 'cradle' || this.way === 'squash' || this.way === 'embrace' ? (this.side > 0 ? 'L' : 'R') : this.way === 'perch' || this.way === 'hood' ? (this.side > 0 ? 'R' : 'L') : null;
    for (const s of ['L', 'R']) {
      const o = this.pose[s], g = this.g[s], m = s === 'L' ? 1 : -1; let w = g ? on : 0;
      if (g) { o.p.copy(g.p).sub(T.box.mid).multiplyScalar(T.scaleNow || 1).multiply(T.squash || ONE).applyQuaternion(this.q).add(this.at); o.n.copy(g.n).applyQuaternion(this.q); }
      if (g && this.way === 'drag') this.ropes(s, m, o, on);
      if (s === spare && this.pat > 0.01) {                                  // the free hand strokes along its back
        const u = Math.sin(this.t * 1.9), back = _b.set(0, T.box.h * 0.42, -T.box.d * (0.12 + 0.16 * u)).applyQuaternion(this.q).add(this.at);
        if (g) { o.p.lerp(back, this.pat); o.n.lerp(Y, this.pat).normalize(); } else { o.p.copy(back); o.n.copy(Y); w = this.pat; }
      }
      o.on = w; if (w <= 0.001) continue;
      o.p.applyMatrix4(inv); o.n.transformDirection(inv);
      // the hand never reaches further than the arm does: it slides along the thing towards the shoulder
      _c.set(m * B.shoulderX, B.shoulderY - this.pose.drop, 0.02 + Math.sin(this.pose.lean) * 0.3 * B.H); const d = _b.subVectors(o.p, _c).length(), most = B.arm * 1.04; o.far = Math.max(0, d - most);
      if (this.spot.over) o.f.set(-m * 0.1, 0, -1); else if (UNDER.has(this.way)) o.f.set(-m * 0.9, 0, 0.45); else if (this.way === 'hug' || this.way === 'embrace' || this.way === 'squash') o.f.set(-m, 0.05, 0.25); else if (this.way === 'handle' || this.way === 'drag') o.f.set(0, -1, 0.1); else o.f.copy(_b).normalize().add(_s.set(0, 0.1, 0.35));
      o.f.addScaledVector(o.n, -o.f.dot(o.n)); if (o.f.lengthSq() < 1e-4) o.f.set(0, 0, 1).addScaledVector(o.n, -o.n.z); o.f.normalize();
      if (this.spot.over) o.e.set(m * 0.45, -0.7, 0.8); else o.e.set(m * (this.way === 'overhead' || this.way === 'head' ? 1 : 0.6), -1, this.way === 'back' || this.way === 'drag' ? -0.9 : -0.35);
    }
  }
  /** Two people: it hangs between them, in the line from one to the other. */
  between(mate, fp) {
    const dx = mate.x - fp.x, dz = mate.z - fp.z, yaw = Math.atan2(dx, dz); this.at.set((fp.x + mate.x) / 2, (fp.y + mate.y) / 2 + this.spot.y, (fp.z + mate.z) / 2);
    const long = Math.atan2(mate.y - fp.y, Math.hypot(dx, dz) || 1); _e.set(-long, yaw + this.spot.ry, 0, 'YXZ'); this.q.setFromEuler(_e);
  }
  /** What a living one does in the arms: T.act(mood) is told { look: [yaw, pitch], tuck, shiver, dangle, sleepy }. */
  life(dt, st, speed) {
    const T = this.thing, run = clamp((speed - 2.6) / 2.5, 0, 1), rain = st.rain ? 1 : 0; this.lookT -= dt;
    if (this.lookT <= 0) { this.lookT = 0.9 + Math.random() * 3; const at = Math.random() < 0.4; this.looking = at ? [T.toHero ? T.toHero(this) : 0, -0.25] : [(Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 0.5]; }
    if (this.pat > 0.5) this.looking = [T.toHero ? T.toHero(this) : 0, -0.2];
    this.look[0] = damp(this.look[0], this.looking[0] * (1 - run), 5, dt); this.look[1] = damp(this.look[1], this.looking[1] * (1 - run), 5, dt);
    if (T.act) T.act(dt, { look: this.look, tuck: Math.max(run, rain * 0.8), shiver: rain * (1 - run), dangle: Math.sin((this.h.phase || 0) * 2) * clamp(speed / 3, 0, 1) + this.sway.x * 3, sleepy: this.t > 9 && speed < 0.3 && !rain, glad: this.pat, run }, this);
  }
  /** Dragging: a fist at each hip, a rope from each to the front of the thing. World points. */
  ropes(s, m, o, on) {
    const B = this.body, S = this.spot, R = this.rope || (this.rope = { L: rope(), R: rope() }), r = R[s], g = this.g[s];
    o.p.set(m * 0.165 * B.H, 0.5 * B.H, -0.05 * B.H).applyMatrix4(this.h.root.matrixWorld); o.n.set(m, 0, 0).transformDirection(this.h.root.matrixWorld);
    _a.copy(g.p).sub(this.thing.box.mid).applyQuaternion(this.q).add(this.at); const par = this.thing.obj.parent; if (par && r.parent !== par) par.add(r);
    _s.copy(o.p); _s.addScaledVector(o.n, -0.02); _c.subVectors(_a, _s); const l = _c.length(); r.visible = on > 0.3 && this.thing.obj.visible; r.position.copy(_s); r.scale.set(1, l, 1); r.quaternion.setFromUnitVectors(Y, _c.divideScalar(l || 1)); void S;
  }
  unrope() { if (this.rope) { this.rope.L.removeFromParent(); this.rope.R.removeFromParent(); this.rope = null; } }
  end() { if (this.sky) { furl(this.sky); this.sky = null; } if (this.h) hands.drop(this.h); this.h = null; this.unrope(); }
}
