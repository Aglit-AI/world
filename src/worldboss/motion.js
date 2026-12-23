// worldboss/motion.js: how a great foe carries its weight. Used by bodies.js; any foe with its own animator may use it.
//   const M = mover(['fwd', 'up', 'pitch', ...]);          the channels a body understands, all 0 at rest
//   M.play(key, clip, t, W, len)                           a blow: gather, a fast blow that is there when it lands, a held contact, recovery
//   M.hold(key, pose)                                      a lasting pose (stagger, last stand); M.rest() goes back to standing
//   M.step(dt) -> M.p                                      the channels now. Every change of clip is crossfaded, so nothing pops
//   hopper(o).step(...)  walker(feet, o).step(...)         feet that stay where they were put, for moving and for turning
//   spring(k, c)                                           a soft follower for heads, hits and tails
// Pure numbers: no three.js, no game state.
const { min, max, sin, cos, hypot, PI } = Math;
export const clamp01 = (v) => min(1, max(0, v));
export const smooth = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
export const wrap = (a) => { while (a > PI) a -= PI * 2; while (a < -PI) a += PI * 2; return a; };
const EMPTY = Object.freeze({});

/** The pose of a blow at t seconds from its start. W: when it lands. len: when it is over.
 *  clip: { ready, blow, after, snap: seconds the blow itself takes, hold: seconds the contact stands still, set: share of the
 *  wind-up spent gathering (the rest is a tense wait), quiver, dip: a pose on the way to ready (the crouch before a leap) } */
export function sampleBlow(clip, t, W, len, ch, out) {
  const snap = min(clip.snap || 0.12, W * 0.4), hold = clip.hold === undefined ? 0.1 : clip.hold, ready = clip.ready || EMPTY, blow = clip.blow || EMPTY, after = clip.after || EMPTY;
  const gather = (W - snap) * (clip.set || 0.7), end = W + hold, settle = min(0.28, max(0.05, (len - end) * 0.35));
  for (let i = 0; i < ch.length; i++) {
    const c = ch[i], r = ready[c] || 0, b = blow[c] || 0, a = after[c] || 0;
    let v;
    const dip = clip.dip ? clip.dip[c] || 0 : 0, half = gather * 0.45;
    if (clip.dip && t < half) v = dip * smooth(t / half);
    else if (t < gather) v = clip.dip ? dip + (r - dip) * smooth((t - half) / (gather - half)) : r * smooth(t / gather);
    else if (t < W - snap) v = r * (1 + 0.07 * (t - gather) / max(0.01, W - snap - gather)) + (clip.quiver && clip.quiver[c] ? clip.quiver[c] * sin(t * 47) * (t - gather) / max(0.01, W - snap - gather) : 0);
    else if (t < W) { const k = (t - (W - snap)) / snap; v = r * 1.07 + (b - r * 1.07) * k * k; }
    else if (t < end) v = b;
    else if (t < end + settle) v = b + (a - b) * smooth((t - end) / settle);
    else v = a * (1 - smooth((t - end - settle) / max(0.05, len - end - settle)));
    out[c] = v;
  }
  return out;
}

export function mover(ch) {
  const p = {}, from = {}, goal = {};
  for (const c of ch) p[c] = from[c] = goal[c] = 0;
  let key = 'rest', fade = 1, dur = 0.2;
  const change = (k, secs) => { if (k === key) return; key = k; for (const c of ch) from[c] = p[c]; fade = 0; dur = secs; };
  return {
    p, get key() { return key; },
    play(k, clip, t, W, len) { change(k, min(0.16, W * 0.3)); sampleBlow(clip, t, W, len, ch, goal); },
    hold(k, pose, secs = 0.16) { change(k, secs); for (const c of ch) goal[c] = pose[c] || 0; },
    rest(secs = 0.25) { change('rest', secs); for (const c of ch) goal[c] = 0; },
    step(dt) { fade = min(1, fade + dt / dur); const k = smooth(fade); for (const c of ch) p[c] = from[c] + (goal[c] - from[c]) * k; return p; },
  };
}

/** A soft follower: s.to(goal, dt) moves s.v towards goal; s.kick(v) pushes it. */
export function spring(k = 90, c = 13) {
  const s = { v: 0, d: 0, kick(q) { s.d += q; }, to(goal, dt) { for (let left = min(dt, 0.1); left > 0; left -= 1 / 120) { const h = min(left, 1 / 120); s.d += (k * (goal - s.v) - c * s.d) * h; s.v += s.d * h; } return s.v; } };
  return s;
}

/** A body that hops: it stands still on the ground and travels, and turns, only in the air. x, z, yaw are where the game has it;
 *  the answer h.x, h.z, h.yaw is where the feet are. planted: a blow is being struck, so it must stand exactly on its place. */
export function hopper({ air = 0.34, rest = 0.12, gap = 0.5, turn = 0.35, high = 0.55 } = {}) {
  const h = { x: 0, z: 0, yaw: 0, up: 0, squash: 0, pitch: 0, landed: false, ready: false };
  let fx = 0, fz = 0, fy = 0, t = -1, wait = 0, tall = 0, soft = 0;
  h.set = (x, z, yaw) => { h.x = x; h.z = z; h.yaw = yaw; t = -1; h.ready = true; };
  h.step = (x, z, yaw, vx, vz, dt, planted) => {
    if (!h.ready || hypot(x - h.x, z - h.z) > 9) h.set(x, z, yaw);
    h.landed = false;
    const off = hypot(x - h.x, z - h.z), twist = Math.abs(wrap(yaw - h.yaw));
    if (t < 0) {
      wait -= dt;
      if (wait <= 0 && (off > (planted ? 0.12 : gap) || twist > (planted ? 0.12 : turn))) { t = 0; fx = h.x; fz = h.z; fy = h.yaw; tall = high * min(1, 0.35 + off * 0.45); }
    }
    if (t >= 0) {
      t += dt; const k = clamp01(t / air), m = smooth(k);
      const lead = planted ? 0 : air * (1 - k) + rest * 0.5;                            // it aims at where it will be when it comes down
      const gx = x + vx * lead, gz = z + vz * lead;
      h.x = fx + (gx - fx) * m; h.z = fz + (gz - fz) * m; h.yaw = fy + wrap(yaw - fy) * m;
      h.up = tall * 4 * k * (1 - k); h.pitch = -0.16 * cos(k * PI) * min(1, tall / high);
      if (k >= 1) { t = -1; wait = planted ? 0.02 : rest; h.up = 0; h.landed = true; soft = min(1, tall / high); }
    } else h.pitch *= Math.exp(-14 * dt);
    soft *= Math.exp(-9 * dt);
    h.squash = t >= 0 ? -0.09 * sin(clamp01(t / air) * PI) : 0.16 * soft;               // long in the air, flat on landing
    return h;
  };
  return h;
}

/** Feet that are lifted, carried and put down. feet: [{ x, z }] at rest, in the body's own directions (x right, z forward).
 *  w.feet[i] = { x, z, up }: where each foot is now, measured from its place at rest, in the body's directions. */
export function walker(feet, { swing = 0.26, reach = 0.55, lift = 0.4 } = {}) {
  const w = { feet: feet.map(() => ({ x: 0, z: 0, up: 0 })), weight: 0, sway: 0, down: -1, ready: false };
  const S = feet.map(() => ({ x: 0, z: 0, fx: 0, fz: 0, t: -1 }));
  const place = (f, x, z, yaw) => [x + f.x * cos(yaw) + f.z * sin(yaw), z - f.x * sin(yaw) + f.z * cos(yaw)];
  let last = -1, dip = 0;
  w.step = (x, z, yaw, vx, vz, dt, planted) => {
    w.down = -1;
    let flying = 0, worst = -1, far = planted ? 0.1 : reach * 0.5;
    const jump = w.ready && hypot(S[0].x - place(feet[0], x, z, yaw)[0], S[0].z - place(feet[0], x, z, yaw)[1]) > reach * 9;
    if (!w.ready || jump) { feet.forEach((f, i) => { [S[i].x, S[i].z] = place(f, x, z, yaw); S[i].t = -1; }); w.ready = true; }
    const sp = hypot(vx, vz), time = swing / max(1, min(1.8, sp / 4));
    for (let i = 0; i < S.length; i++) {
      const s = S[i], [hx, hz] = place(feet[i], x, z, yaw);
      if (s.t >= 0) {
        s.t += dt; flying++; const k = clamp01(s.t / time), m = smooth(k), ahead = planted ? 0 : time * (1 - k) + time * 0.55;
        s.x = s.fx + (hx + vx * ahead - s.fx) * m; s.z = s.fz + (hz + vz * ahead - s.fz) * m;
        if (k >= 1) { s.t = -1; w.down = i; last = i; dip = 1; }
      } else { const d = hypot(hx - s.x, hz - s.z) * (i === last ? 0.6 : 1); if (d > far) { far = d; worst = i; } }
    }
    if (worst >= 0 && flying < max(1, S.length >> 1)) { const s = S[worst]; s.t = 0; s.fx = s.x; s.fz = s.z; }
    let side = 0; dip *= Math.exp(-11 * dt);
    for (let i = 0; i < S.length; i++) {
      const s = S[i], [hx, hz] = place(feet[i], x, z, yaw), dx = s.x - hx, dz = s.z - hz, o = w.feet[i], k = s.t >= 0 ? clamp01(s.t / time) : 0;
      o.x = dx * cos(yaw) - dz * sin(yaw); o.z = dx * sin(yaw) + dz * cos(yaw); o.up = s.t >= 0 ? lift * sin(k * PI) : 0;
      if (s.t < 0) side += Math.sign(feet[i].x);
    }
    w.sway += (clamp01(Math.abs(side)) * Math.sign(side) - w.sway) * (1 - Math.exp(-9 * dt)); w.weight = dip;
    return w;
  };
  return w;
}
