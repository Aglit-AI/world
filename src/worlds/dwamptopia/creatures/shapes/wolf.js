// =============================================================================
// shapes/wolf.js — being Veyrhowl. The figure is the great wolf's own (anime/beasts/wolf.js), unchanged; here its brain is
// left out and every pose is written from outside, each frame, so it goes exactly where the player goes.
//
// Three things make that work without touching the wolf's file:
//  * its state has a name its brain does not know, so the brain does nothing but ease the pose towards its resting values.
//    ease() sets each value so that after that easing it is exactly the one wanted here;
//  * the wolf lives in its own full-size space. `holder` shrinks that space only for drawing, so mane and tails (which are
//    simulated in world space) keep their lengths;
//  * a few of its shaders write world positions straight to the screen; in here they go through the holder's matrix too.
// =============================================================================
import * as THREE from 'three';
import { heightAt } from '../../../../core.js';
import { createBeast } from '../rigs/wolf.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, damp = (a, b, r, dt) => lerp(a, b, 1 - Math.exp(-r * dt));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const REST = { neck: 0.5, head: -0.3, squint: 0.32, aim: 1 };          // what the wolf's brain asks for when it has nothing to do
const NOTHING = { shake() {}, roar() {}, toast() {}, hitPlayer() {} };
const WATERLINE = 2.75, ONE = new THREE.Matrix4();

export function make(kind, choice, scene) {
  const s = kind.scale, holder = new THREE.Group(); holder.name = 'shape:veyrhowl'; holder.matrixAutoUpdate = false; scene.add(holder);
  // The holder rescales world coordinates. Give the wings a player-sized frame inside it.
  const playerSpace = new THREE.Group(), wingMount = new THREE.Group();
  playerSpace.scale.setScalar(1 / s);
  holder.add(playerSpace);
  playerSpace.add(wingMount);
  let flat = null, lift = 0;                                             // flat: one height for all four paws (water, a cliff, a deck)
  const land = (x, z) => (flat !== null ? flat : heightAt(x * s, z * s) / s + lift);
  const b = createBeast(holder, land, NOTHING); b.debugFreeze = true; b.s = { name: 'worn', t: 0 }; b.root.rotation.order = 'YXZ';
  let air = 0; Object.defineProperty(b, 'air', { get: () => air, set() {} });
  const mid = new THREE.Vector3();
  holder.traverse((o) => {
    const m = o.material; if (!m) return;
    if (m.isShaderMaterial && m.vertexShader.includes('viewMatrix*vec4(position,1.)') && !m.vertexShader.includes('modelViewMatrix')) m.vertexShader = m.vertexShader.split('viewMatrix*vec4(position,1.)').join('modelViewMatrix*vec4(position,1.)');
    if (m.userData.fit) o.onBeforeRender = m.userData.fit(mid);
  });
  const W = {}, KEYS = Object.keys(b.pose), ahead = { pos: { x: 0, y: 0, z: 0 } }; let still = 0, t = 0, roar = 0, cur = null, tilt = 0, first = true;
  for (const k of KEYS) W[k] = 0;
  /** After `v += (to - v) * k` inside the wolf, v is `want`. */
  const ease = (want, to, k) => (want - to * k) / (1 - k);

  return {
    root: holder, wingMount, tall: kind.tall,
    update(dt, st) {
      dt = Math.min(dt, 0.1); t += dt;
      const T = {}, a = st.act, v = st.speed / s; for (const k of KEYS) T[k] = 0;
      const ground = st.state === 'ground' || st.state === 'action', up = st.state === 'air' || st.state === 'plunge' || st.state === 'glide';
      let gait = ground ? smooth(0.3, 1.2, st.speed) : 0, run = ground ? smooth(4.2, 7.5, st.speed) : 0, pace = v, quick = 8, sig = 0, over = 0, spin = 0, wantTilt = 0;
      still = ground && !a && st.speed < 0.3 && !st.fight ? still + dt : 0;
      T.neck = lerp(0.02, 0.42, gait); T.head = lerp(0.02, -0.26, gait); T.squint = 0.2; T.tail = 0.05 + run * 0.12; T.look = clamp(st.turn * 0.3, -0.8, 0.8) * gait + Math.sin(t * 0.5) * 0.3 * (1 - gait); T.lean = clamp(-st.turn * 0.05, -0.14, 0.14) * (gait + run); T.jaw = run * 0.28; T.ear = run * 0.5;
      if (st.fight && !a) { T.neck += 0.35; T.head -= 0.15; T.y = -0.35; T.squint = 0.55; T.ear = 0.35; T.tail = -0.2; T.fan = 0.5; }
      if (still > 9) { T.sit = 1; T.neck = 0.3; T.head = -0.1; T.tail = -0.2; T.fan = 0.7; quick = 3; }                    // nobody needs anything: it sits down
      switch (st.state) {
        case 'air': T.pit = clamp(-st.vy * 0.045, -0.5, 0.45); T.str = st.vy > 2 ? 0.7 : 0.1; T.arch = Math.abs(st.vy) < 3 ? 0.35 : 0; T.neck = 0.4; T.head = -0.25; T.tail = clamp(-st.vy * 0.05, -0.4, 0.5); T.fan = 0.6; T.ear = 0.8; quick = 13; break;
        case 'plunge': T.pit = 0.75; T.str = 0.5; T.neck = 0.35; T.head = -0.3; T.jaw = 1.1; T.flare = 0.7; T.tail = 0.6; T.fan = 1; quick = 16; break;
        case 'glide': T.str = 0.85; T.pit = 0.06 + Math.sin(t * 1.6) * 0.04; T.neck = 0.35; T.head = -0.2; T.tail = 0.15; T.fan = 1.5; T.flare = 0.9; T.ear = 0.9; T.lean = clamp(-st.turn * 0.12, -0.3, 0.3); break;   // carried by mane and tails
        case 'climb': gait = Math.min(1, st.climb / 0.8); pace = Math.max(st.climb / s, 0.4); wantTilt = -1.12; T.neck = -0.2; T.head = 0.1; T.str = 0.2; T.tail = -0.3; break;
        case 'swim': gait = 1; pace = Math.max(1.6, v); T.neck = -0.28; T.head = 0.22; T.tail = 0.35; T.fan = 0.5; T.y = Math.sin(t * 2.1) * 0.06; break;
        case 'dash': gait = 1; run = 1; pace = Math.min(v, 34); T.y = -0.4; T.str = 0.5; T.neck = 0.55; T.head = -0.4; T.ear = 1; T.squint = 0.7; quick = 18; break;
        case 'hitstun': T.neck = 0.4 + Math.sin(t * 22) * 0.2; T.y = -0.5; T.pit = -0.2; T.tilt = Math.sin(t * 26) * 0.22; T.jaw = 0.8; T.squint = 1; T.ear = 1; T.spread = 0.6; quick = 14; break;
        case 'dead': T.y = -2.2; T.fold = 1; T.neck = 0.66; T.head = 0.12; T.squint = 1.9; T.tail = -0.35; T.fan = 0.3; T.tilt = 0.12; quick = 3; break;
        default:
      }
      if (a) {
        if (cur !== a) { cur = a; } const w = smooth(0, 1, a.u), hit = a.v > 0, v1 = a.v, k = hit ? Math.exp(-v1 * 3.2) : 0; quick = hit ? 26 : 17; T.look = 0; T.ear = 1; T.squint = 0.95;
        switch (a.name) {
          case 'bite': if (!hit) { T.y = -0.8 * w; T.pit = 0.26 * w; T.neck = 0.7; T.head = -0.5; T.jaw = 1.25 * w; T.str = -0.5 * w; T.tail = 0.5; } else { T.y = -0.4 * k; T.str = 0.85 * k; T.neck = lerp(0.4, 0.62, k); T.head = -0.35; T.jaw = v1 < 0.12 ? 1.2 : 0; T.pit = 0.08 * k; T.tail = 0.1; } break;
          case 'rake': case 'rakeR': { const L = a.name === 'rake', paw = L ? 'pawL' : 'pawR', side = L ? 1 : -1; if (!hit) { T[paw] = 1.15 * w; T.pawZ = -0.3; T.pit = -0.3 * w; T.neck = 0.7; T.lean = -side * 0.22 * w; T.jaw = 0.5 * w; T.str = -0.3 * w; T.tail = 0.4; } else { T[paw] = 0.75 * k; T.pawZ = 1.9; T.pit = 0.24 * k; T.y = -0.55 * k; T.neck = 0.6; T.lean = side * 0.24 * k; T.jaw = 0.9 * k; T.str = 0.4 * k; } break; }
          case 'whip': spin = smooth(0.12, 0.82, a.p) * Math.PI * 2; gait = 0.6 * (1 - v1); run = 0.4; pace = 9; T.y = -0.65; T.whip = hit ? 1 - v1 : w * 0.6; T.tail = -0.55; T.fan = 0.45; T.tailX = -0.4; T.lean = -0.22 * (1 - v1); T.jaw = 0.7; T.neck = 0.5; T.spread = 0.5; break;
          case 'pounce': if (!hit) { over = 2.1 * Math.sin(w * Math.PI * 0.55); T.pit = lerp(-0.5, 0.2, w); T.str = lerp(0.8, -0.2, w); T.neck = 0.4; T.jaw = w; T.flare = 0.5; T.tail = -0.2; T.fan = w; } else { over = 1.9 * Math.max(0, 1 - v1 * 4.5); T.y = -1.5 * k; T.pit = 0.18 * k; T.jaw = 0.9 * k; T.flare = 0.9 * k; T.spread = 1.1 * k; T.fan = 0.8; T.neck = 0.3; } break;
          case 'howl': sig = hit ? 1 - v1 : w; T.sit = hit ? 1 - smooth(0.7, 1, v1) : w; T.neck = lerp(0.6, -0.1, w); T.head = lerp(0.2, -0.75, w); T.jaw = 1.05 * w; T.flare = hit ? 1 - v1 * 0.6 : w * 0.4; T.fan = 1.2; T.tail = 0.25; T.squint = 1.2; quick = 10; break;
          default: T.y = -1.6 * k; T.pit = 0.2 * k; T.jaw = 0.9 * k; T.flare = 0.9 * k; T.spread = 1.2 * k;                 // slam: where a plunge lands
        }
      } else cur = null;
      const q = 1 - Math.exp(-quick * dt); for (const k of KEYS) W[k] = lerp(W[k], T[k], first ? 1 : q);
      roar = damp(roar, sig, 6, dt); tilt = damp(tilt, wantTilt, 7, dt);

      // where it stands
      const h0 = heightAt(st.x, st.z), deck = ground && Math.abs(st.y - h0) > 0.6; lift = 0; flat = null; air = damp(air, over, 24, dt);
      if (st.state === 'swim') flat = st.y / s + (1 / s) - WATERLINE;                                              // a hero's feet hang a metre under the water
      else if (st.state === 'climb') flat = (st.y + 0.9) / s;
      else if (deck) flat = st.y / s;
      else if (up) { air = Math.max(air, (st.y - st.ground) / s); lift = (st.ground - h0) / s; } else lift = (st.y - h0) / s;
      b.airT = up ? clamp(0.5 - st.vy * 0.035, 0.12, 0.9) : a && a.name === 'pounce' ? clamp(a.u * 0.5 + a.v * 2, 0.1, 0.9) : 0.5;
      b.x = st.x / s; b.z = st.z / s; b.yaw = st.yaw + spin; b.root.rotation.x = tilt;
      ahead.pos.x = b.x + Math.sin(b.yaw) * 60; ahead.pos.z = b.z + Math.cos(b.yaw) * 60; ahead.pos.y = st.y / s + 1.6;
      // write everything so that it arrives as wanted (see the top)
      const e = (r) => Math.min(0.92, dt * r), k7 = e(7);
      for (const k of KEYS) b.pose[k] = ease(W[k], REST[k] || 0, k7);
      b.gait = ease(damp(this.g || 0, gait, 9, dt), 0, e(8)); b.run = ease(damp(this.u || 0, run, 7, dt), 0, e(9)); b.speed = ease(pace, 0, e(14)); b.sigil = ease(roar, 0, e(6));
      this.g = damp(this.g || 0, gait, 9, dt); this.u = damp(this.u || 0, run, 7, dt);
      const p0 = b.phase; b.s.t = 0;
      holder.matrix.copy(ONE); holder.updateMatrixWorld(true);
      b.update(dt, ahead);
      wingMount.position.set(st.x, st.y, st.z);
      wingMount.rotation.set(tilt, b.yaw, 0, 'YXZ');
      holder.matrix.makeScale(s, s, s); holder.updateMatrixWorld(true);
      mid.set(st.x, st.y + kind.tall * 0.6, st.z); first = false;
      if (ground && gait > 0.3 && Math.floor(b.phase * 2) !== Math.floor(p0 * 2)) st.step();
    },
    dispose() { b.dispose(); holder.removeFromParent(); },
  };
}
