// =============================================================================
// shapes/slime.js — being a slime. The figure is the pet's own (pet/model.js) in any look; this file only moves it.
// It hops where a hero walks, stretches going up, spreads where it lands, and throws its whole body into every blow.
// =============================================================================
import { buildSlime, SCALE } from '../pet/model.js';
import { LOOKS } from '../kevins/look.js';
import { cleanLook } from '../pet/look.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), damp = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));

export function make(kind, choice, scene) {
  let look = cleanLook(LOOKS[kind.variant] || choice.k);
  const fig = buildSlime(look), S = { phase: 0, sq: 1, sw: 0, swV: 0, lift: 0, x: 0, spin: 0, blink: 2, was: '', air: false, act: null, t: 0 };
  scene.add(fig.root);
  fig.root.traverse((o) => { if (o.isMesh && !o.userData.isOutline && o !== fig.shadow) o.castShadow = true; });
  return {
    root: fig.root,
    get tall() { return kind.tall * look.size; },
    setLook(k) { look = cleanLook(LOOKS[kind.variant] || k); fig.setLook(look); S.swV = 3; },
    update(dt, st) {
      const size = SCALE * kind.scale * look.size, a = st.act, gait = st.state === 'ground' || st.state === 'action' ? Math.min(1, st.speed / 1.2) : 0;
      S.t += dt;
      let lift = 0, want = 1, fwd = 0, pitch = 0, roll = 0, spin = 0, big = 1, mood = 'calm';
      if (gait > 0.05 && !a) {
        const p0 = S.phase; S.phase = (S.phase + dt * (1.6 + st.speed * 0.15)) % 1; const k = S.phase, u = Math.min(1, k / 0.8);
        lift = 4 * u * (1 - u) * Math.min(0.62, 0.2 + st.speed * 0.05) * gait; want = 1 + gait * (k > 0.8 ? -0.28 * Math.sin((k - 0.8) / 0.2 * Math.PI) : 0.15 * Math.sin(u * Math.PI));
        if (S.phase < p0) st.step();
      } else S.phase = 0;
      switch (st.state) {
        case 'air': want = 1 + clamp(Math.abs(st.vy) * 0.03, 0, 0.3); pitch = clamp(-st.vy * 0.02, -0.25, 0.3); break;
        case 'plunge': want = 1.35; mood = 'worry'; break;
        case 'glide': want = 0.62 + Math.sin(S.t * 5) * 0.03; pitch = 0.12; roll = Math.sin(S.t * 2.2) * 0.1; mood = 'happy'; break;      // flat and wide, like a leaf
        case 'climb': pitch = -1.0; want = 0.9 + Math.sin(S.t * 9) * 0.12 * Math.min(1, st.climb / 1.5); fwd = 0.1; break;          // stuck to the face of the rock, inching up
        case 'swim': lift = 0.62 + Math.sin(S.t * 2.1) * 0.05; want = 0.92 + Math.sin(S.t * 4) * 0.03 * st.speed; roll = Math.sin(S.t * 1.7) * 0.06; break;
        case 'dash': want = 0.72; pitch = 0.25; fwd = 0.15; break;
        case 'hitstun': roll = Math.sin(S.t * 30) * 0.14; want = 0.8; mood = 'worry'; break;
        case 'dead': want = 0.45; mood = 'sleep'; break;
        default: want += Math.sin(S.t * 2.8) * 0.026 * (1 - gait);
      }
      if (a) {
        const u = a.u, v = a.v, back = Math.sin(Math.min(1, u) * Math.PI * 0.5) * (v > 0 ? 0 : 1), out = v > 0 ? Math.exp(-v * 4) * (1 - v) : 0;
        mood = a.name === 'swell' ? 'happy' : 'calm';
        if (a.name === 'bump') { want = 1 - 0.3 * back + 0.22 * out; fwd = -0.28 * back + 0.75 * out; pitch = -0.35 * back + 0.5 * out; }
        else if (a.name === 'dart') { want = 1 - 0.4 * back - 0.25 * out; fwd = -0.2 * back + 0.9 * out; pitch = -0.4 * back + 0.35 * out; lift = 0.25 * out; }
        else if (a.name === 'spin') { const k = clamp(a.p * 1.15, 0, 1); spin = k * k * (3 - 2 * k) * TAU; want = 1 - 0.3 * Math.sin(k * Math.PI); fwd = 0.35 * Math.sin(k * Math.PI); }
        else if (a.name === 'flop') { lift = v > 0 ? 0 : Math.sin(u * Math.PI * 0.82) * 1.0; want = v > 0 ? 1 - 0.5 * out : 0.78 + 0.5 * u; fwd = 0.3 * (1 - v); }
        else if (a.name === 'swell') { big = 1 + 0.5 * back + 0.75 * out; want = 1 + 0.25 * back - 0.2 * out; roll = Math.sin(S.t * 38) * 0.05 * back; }
      }
      if (st.parryPose) {
        const { weight: w, lift } = st.parryPose;
        want += w * (0.51 * lift - 0.29);
        pitch += w * (0.32 - 0.64 * lift);
        roll += 0.18 * w;
        fwd += 0.16 * w;
        if (st.parryPose.perfect) mood = 'happy';
      }
      // the jelly keeps shaking a little after landings, blows and stops
      const air = st.state === 'air' || st.state === 'plunge'; if (S.air && !air) S.swV -= 3.4; S.air = air; if (S.act !== a) { S.act = a; S.swV += 0.8; }
      S.swV += (-150 * S.sw - 9 * S.swV) * dt; S.sw = clamp(S.sw + S.swV * dt, -0.3, 0.3); S.sq = damp(S.sq, want, 22, dt); S.x = damp(S.x, fwd, 26, dt); S.lift = damp(S.lift, lift, 40, dt);
      fig.root.position.set(st.x, st.y + 0.015, st.z); fig.root.rotation.set(0, st.yaw + spin, 0); fig.root.scale.setScalar(size * big); fig.squash(clamp(S.sq + S.sw, 0.36, 1.6));
      const b = fig.body; b.position.set(0, S.lift / size, S.x / size); b.rotation.x = damp(b.rotation.x, pitch, 18, dt); b.rotation.z = damp(b.rotation.z, roll + st.turn * -0.04 * gait, 14, dt);
      const q = fig.dropAt; fig.drop.position.set(q[0], q[1] - S.sw * 0.25 + Math.sin(S.t * 2.2) * 0.018, q[2]);
      const high = st.y - st.ground; fig.shadow.visible = st.state !== 'swim' && st.state !== 'climb' && high < 9; fig.shadow.position.y = 0.02 - high / size; fig.shadow.scale.setScalar(Math.max(0.35, 1 - 0.4 * S.lift - high * 0.08));
      S.blink -= dt; if (S.blink < -0.13) S.blink = 1.8 + Math.random() * 4; fig.setMood(mood === 'calm' && S.blink < 0 ? 'blink' : mood); fig.glow(Math.min(1, st.night * 2.2));
    },
    dispose() { fig.dispose(); },
  };
}
