// =============================================================================
// shapes/limbs.js — moves any creature made of pivoting parts: the wildlife, the wild monsters and our own (wallow.js).
//   limbed(kind, scene, rig) with rig { root, body, head, jaw, neck, legs[], tail, wings[], ears[], shadow, gait }, any part but
// root and body may be missing. Feet at y 0, facing +z. Every pivot's resting place is remembered; a pose is only ever added to it.
// Motions: chomp, butt, stamp, spin, charge, kick, peck, flap, tail, call. gait: heavy | trot | strut | hop | flit | slide.
// =============================================================================
import { pawContacts } from '../../../../mechanics/move/contacts.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, damp = (a, b, r, dt) => lerp(a, b, 1 - Math.exp(-r * dt));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const KEYS = ['y', 'fwd', 'pit', 'roll', 'sq', 'head', 'look', 'tilt', 'reach', 'jaw', 'front', 'back', 'paw', 'tail', 'wag', 'wing', 'ear', 'crouch', 'twist', 'plant'];

export function limbed(kind, scene, rig) {
  const { root, body } = rig, s = kind.scale, parts = [body, rig.head, rig.jaw, rig.neck, rig.tail, ...(rig.legs || []), ...(rig.wings || []), ...(rig.ears || [])].filter(Boolean);
  const rest = parts.map((o) => ({ o, p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone() })), legs = rig.legs || [], wings = rig.wings || [], two = legs.length === 2;
  const legH = rig.leg || 0.4, heavy = rig.gait === 'heavy';
  // Pivots attached to the root need hip motion explicitly. Nested legs inherit it.
  const shifts=new Float32Array(legs.length);
  const hips = legs.map(l => l.parent === root);
  root.rotation.order = 'YXZ'; scene.add(root); const shadow = rig.shadow, shadowR = shadow ? shadow.scale.x : 1;
  let lastAction = null, lastSpin = 0, unwind = 0;
  const P = {}, T = {}; for (const k of KEYS) P[k] = 0; let t = Math.random() * 9, stride = 0, cadence = 0, wag = t, g = 0, run = 0, idle = 0, lean = 0, land = 0, wasUp = false, bump = 0, flap = 0;
  return {
    root, tall: kind.tall, hasShadow: !!shadow || legs.length>0,
    update(dt, st) {
      dt = Math.min(dt, 0.1); t += dt; for (const k of KEYS) T[k] = 0;
      const a = st.act, ground = st.state === 'ground' || st.state === 'action', up = st.state === 'air' || st.state === 'plunge' || st.state === 'glide', gait = rig.gait || 'trot'; let q = 12, spin = 0, wantLean = 0, flit = 0, moving = ground ? smooth(0.2, 1, st.speed) : 0;
      idle = ground && !a && st.speed < 0.3 ? idle + dt : 0; flap = 0.12;
      if (st.state === 'swim' || st.state === 'climb') moving = Math.min(1, 0.35 + Math.max(st.speed, st.state === 'climb' ? st.climb : 0) * 0.3);
      g = damp(g, moving, 10, dt); run = damp(run, ground ? smooth(4, 8, st.speed) : 0, 7, dt);
      const leg = Math.max(0.16, (rig.leg || 0.4) * s), pace = st.state === 'climb' ? Math.max(st.climb, 1) : Math.max(st.speed, st.state === 'swim' ? 1.4 : 0), s0 = stride;
      // Integrate the phases so changing speed never jumps to a different pose.
      cadence = damp(cadence, Math.min(heavy ? 13 : 20, pace / (leg * lerp(0.78, 1.4, run))), 16, dt);
      stride += dt * cadence;
      wag += dt * (2.4 + run * 6);
      if (ground && g > 0.4 && Math.floor(stride / Math.PI) !== Math.floor(s0 / Math.PI)) st.step();
      T.look = clamp(st.turn * 0.12, -0.5, 0.5) + (idle > 2 ? Math.sin(t * 0.7) * 0.45 * smooth(2, 3, idle) : 0); T.head = Math.sin(t * 1.6) * 0.02; T.wag = Math.sin(wag) * 0.22; T.roll = clamp(-st.turn * 0.03, -0.12, 0.12) * g;
      const sniff = smooth(6, 6.6, idle) * smooth(0.35, 0.58, Math.sin(t * 0.35));
      T.head = lerp(T.head, 0.35 + Math.sin(t * 5) * 0.06, sniff); T.look *= 1 - sniff;                       // a sniff at the grass
      if (st.fight && !a) { T.head += 0.12; T.crouch = 0.5; T.ear = 0.4; }
      switch (st.state) {
        case 'air': T.pit = clamp(-st.vy * 0.035, -0.4, 0.4); T.front = st.vy > 0 ? -0.8 : 0.5; T.back = st.vy > 0 ? 0.9 : -0.3; T.tail = clamp(-st.vy * 0.04, -0.4, 0.5); T.sq = clamp(Math.abs(st.vy) * 0.012, 0, 0.14); flap = 1; break;
        case 'plunge': T.pit = 0.55; T.sq = 0.16; T.front = -1; T.back = 0.8; T.head = 0.4; T.jaw = 0.4; flap = 0.2; break;
        case 'glide': T.pit = 0.1; T.front = -1.25; T.back = 1.25; T.sq = -0.16; T.tail = 0.3; T.roll = Math.sin(t * 2.2) * 0.08; flap = 0.8; break;
        case 'climb': wantLean = -0.52; T.head = -0.15; T.front = -0.72; T.back = 0.44; break;
        case 'swim': T.head = -0.22; T.y = Math.sin(t * 2.1) * 0.04; T.pit = -0.06; break;
        case 'dash': T.pit = 0.14; T.front = -1; T.back = 1; T.head = 0.2; T.crouch = 1; T.ear = 1; q = 20; break;
        case 'hitstun': T.roll = Math.sin(t * 26) * 0.12; T.pit = -0.15; T.head = -0.3; T.jaw = 0.5; T.ear = 1; q = 18; break;
        case 'dead': T.crouch = 2; T.head = 0.6; T.roll = 0.22; T.front = -1.2; T.back = 1.2; T.sq = -0.12; T.wag = 0; q = 4; break;
        default:
      }
      if (a) {
        // The pose leads the hit slightly to offset interpolation. Ease out over
        // the recovery rather than switching the whole rig at contact.
        const hit = a.v > 0, drive = smooth(0.62, 1, a.u);
        const w = smooth(0, 0.65, a.u) * (1 - drive), k = drive * (1 - smooth(0, 0.72, a.v));
        q = drive > 0 ? 34 : 22; T.look = 0; T.ear = 0.8 * (w + k);
        T.plant = (w + k) * (a.name === 'charge' ? 0.35 : 0.8);
        T.twist = (a.name === 'stamp' || a.name === 'charge' || a.name === 'call') ? 0 : 0.17 * w - 0.14 * k;
        T.wag -= 1.5 * T.twist;
        switch (a.name) {
          case 'chomp': T.jaw = 1.15 * smooth(0, 0.6, a.u) * (1 - smooth(0, 0.15, a.v)); T.head = -0.55 * w + 0.35 * k; T.reach = -0.06 * w + 0.2 * k; T.fwd = -0.1 * w + 0.4 * k; T.pit = -0.12 * w + 0.12 * k; T.crouch = 0.5 * w; break;
          case 'butt': T.head = 0.6 * w + 0.35 * k; T.reach = -0.1 * w + 0.16 * k; T.fwd = -0.25 * w + 0.6 * k; T.pit = 0.12 * w - 0.08 * k; T.crouch = w; break;
          case 'peck': T.head = -0.7 * w + 0.95 * k; T.reach = -0.08 * w + 0.24 * k; T.fwd = -0.05 * w + 0.35 * k; T.pit = -0.1 * w + 0.28 * k; break;
          case 'stamp': T.pit = -0.62 * w + 0.12 * k; T.front = -0.9 * w + 0.1 * k; T.y = 0.12 * w; T.crouch = 0.65 * k; T.sq = 0.08 * w - 0.2 * k; T.head = -0.2 * w + 0.4 * k; T.jaw = 0.5 * w; break;
          case 'kick': T.pit = 0.42 * w + 0.3 * k; T.back = -0.4 * w + 1.5 * k; T.head = 0.3 * w; spin = Math.PI * smooth(0, 0.96, a.u) * (1 - smooth(0.15, 0.96, a.v)); T.crouch = 0.6 * w; break;
          case 'spin': case 'tail': spin = TAU * smooth(0, 1, 0.42 * a.u + 0.58 * Math.min(1, a.v / 0.8)); T.crouch = 0.8 * (w + k); T.tail = -0.3; T.wag = 0.9 * (1 - a.v); T.roll = -0.12 * (1 - a.v); flap = 1; break;
          case 'charge': T.head = 0.65 * w + 0.5 * k; T.pit = 0.1; T.fwd = -0.3 * w + 0.5 * k; T.crouch = w; T.front = -0.9 * k + 0.3 * Math.sin(t * 22) * w; T.back = 0.9 * k; T.jaw = 0.3; break;
          case 'flap': T.pit = -0.35 * w + 0.35 * k; T.y = 0.25 * w; T.fwd = 0.35 * k; T.head = -0.2; flap = 1.4; T.front = -0.5; break;
          default: T.head = hit ? -0.75 * (1 - smooth(0.7, 1, a.v)) : 0.4 * w; T.jaw = hit ? 1.1 * (1 - smooth(0.7, 1, a.v)) : 0; T.pit = hit ? -0.14 : 0.08; T.sq = hit ? 0.1 + Math.sin(t * 34) * 0.02 : -0.12 * w; T.tail = -0.4; flap = 1; q = 11;    // call: a deep breath, then all of it
        }
      }
      // Cancelling a kick or spin should carry its momentum into the next move.
      if (lastAction !== a) {
        unwind = Math.atan2(Math.sin(lastSpin), Math.cos(lastSpin));
        lastAction = a;
      }
      if (unwind) unwind = Math.abs(unwind) < 0.001 ? 0 : unwind * Math.exp(-18 * dt);
      spin += unwind; lastSpin = spin;
      if (wasUp && ground) land = 1;
      wasUp = up; land = Math.max(0, land - dt * (heavy ? 3.2 : 4.5));
      const impact = Math.sin(land * Math.PI);
      T.sq -= impact * 0.09; T.crouch += 0.55 * impact; T.head += 0.11 * impact;
      for (const k of KEYS) P[k] = damp(P[k], T[k], q, dt); lean = damp(lean, wantLean, 8, dt);
      for (const r of rest) { r.o.position.copy(r.p); r.o.rotation.copy(r.r); r.o.scale.copy(r.s); }

      // the walk: heavy ones roll, runners bound with both ends in turn, hoppers leave the ground
      const sn = Math.sin(stride), bound = smooth(0.2, 0.85, run), hop = gait === 'hop' ? 1 : gait === 'slide' ? bound : 0, amp = lerp(0.5, 0.85, run) * g * (1 - P.plant); let bob = sn * sn * 0.05 * g, pit = 0, roll = 0;
      if (gait === 'heavy') { roll = Math.sin(stride) * 0.06 * g * (1 - run * 0.5); bob = sn * sn * 0.05 * g; } if (run > 0.02 && !two) { pit = Math.sin(stride + 0.6) * 0.11 * run; bob += (0.5 + 0.5 * Math.sin(stride)) * 0.12 * run; }
      if (hop) {
        bob = lerp(bob, Math.sin(stride * 0.5) ** 2 * (0.16 + run * 0.28) * g, hop);
        pit = lerp(pit, Math.cos(stride) * -0.1 * g, hop);
      }
      // Camp and highland models already supply a stride, bob and hover.
      if (rig.nativeGait) { bob = 0; pit = 0; roll = 0; }
      else { bob *= 1 - P.plant; pit *= 1 - P.plant; roll *= 1 - P.plant; }
      if (gait === 'flit' && !rig.nativeGait) { flit = (st.state === 'dead' ? 0 : 1) * (0.26 + Math.sin(t * 2.4) * 0.06); flap = Math.max(flap, 0.85); }
      const drop = P.crouch * 0.22 * legH;
      for (let i = 0; i < legs.length; i++) {
        const l = legs[i], front = !two && i < 2, side = i % 2;
        const walk = side === (front ? 0 : 1) ? 0 : Math.PI;
        const ph = stride + (two ? side * Math.PI : lerp(walk, front ? 0.5 + side * 0.4 : Math.PI + side * 0.4, bound));
        // Fold the advancing foot under the body, then return it to full length
        // for the support half of the cycle. Keep the weight over the planted foot.
        const lift = Math.max(0, -Math.cos(ph)) * amp * (1 - hop);
        l.rotation.x += lerp(Math.sin(ph) * amp, -sn * 0.6 * g * (front ? 1 : -1), hop);
        l.rotation.x += two ? (P.back + P.front) * 0.5 + (P.back - P.front) * 0.25 * (side ? 1 : -1) : front ? P.front : P.back;
        l.scale.y *= clamp(1 - P.crouch * 0.22 - lift * 0.19, 0.3, 1.2);
        if (hips[i]) {
          l.position.y += P.y - drop - P.pit * 0.3 * l.position.z + bob * Math.max(hop, bound);
          l.position.z += P.fwd * 0.4 - P.twist * l.position.x;
        }
      }
      if (flit) for (const l of legs) { l.position.y += flit; l.rotation.x += 0.35; }      // one that flutters takes its legs along
      body.rotation.y += P.twist; body.position.y += bob + P.y + flit - drop; body.position.z += P.fwd * 0.4; body.rotation.x += P.pit + pit; body.rotation.z += P.roll + roll; const br = Math.sin(t * 2.1) * 0.012, sy = 1 + P.sq + br, sw = 1 / Math.sqrt(sy); body.scale.x *= sw; body.scale.y *= sy; body.scale.z *= sw;
      { const th = body.rotation.x, ro = body.rotation.z; body.position.y += legH * (1 - Math.cos(th) * Math.cos(ro)); body.position.z -= legH * Math.sin(th); body.position.x += legH * Math.sin(ro); }        // it tips about its hips, not its feet
      if (rig.head) { const h = rig.head; h.rotation.x += P.head - pit * 0.7 - lean * 0.35; h.rotation.y += P.look - P.twist * 0.55; h.rotation.z += P.tilt - roll * 0.6; h.position.z += P.reach + (gait === 'strut' ? Math.sin(stride * 2) * 0.06 * g : 0); }
      if (rig.neck) rig.neck.rotation.x += P.head * 0.6; if (rig.jaw) rig.jaw.rotation.x += Math.max(0, P.jaw) * 0.62 + (0.5 * smooth(9, 9.4, idle) * smooth(0.94, 1, Math.sin(t * 0.5)));
      if (rig.tail) { rig.tail.rotation.y += P.wag - P.look * 0.36; rig.tail.rotation.x -= P.tail + pit * 0.65; } for (const e of rig.ears || []) e.rotation.x -= P.ear * 0.6;
      for (const wing of wings) wing.visible = st.state === 'glide' && st.y > st.ground + 0.04;
      bump += dt * lerp(3, 24, clamp(flap, 0, 1)); for (let i = 0; i < wings.length; i++) wings[i].rotation.z += (i ? -1 : 1) * (Math.sin(bump) * 0.75 * clamp(flap, 0, 1.2) + (flap > 0.5 ? 0.25 : 0));

      const deep = st.state === 'swim' ? 0.95 - kind.tall * (kind.float || 0.5) : 0, high = up ? st.y - st.ground : 0;
      root.position.set(st.x, st.y + deep + (st.state === 'climb' ? kind.tall * 0.3 : 0), st.z); root.rotation.set(lean, st.yaw + spin, 0); root.scale.setScalar(s);
      if (st.footing && !flit && !a && legs.length) pawContacts(root,legs,legH,s,st.y,shifts,dt,shadow);
      else if (legs.length) shifts.fill(0);
      if (shadow) { shadow.visible = st.state !== 'swim' && st.state !== 'climb' && high < 8; shadow.position.y = 0.03 - high / s; shadow.scale.setScalar(shadowR * Math.max(0.4, 1 - high * 0.09)); }
    },
    dispose() { root.removeFromParent(); if (rig.free) rig.free(); },
  };
}
