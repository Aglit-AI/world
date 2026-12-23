// =============================================================================
// anime/look/turnsteps.js - somebody who turns on the spot lifts their feet instead of sliding round on them.
//   turnSteps(sk, dt)   vrmhero.js updateSkin, once a frame before the feet are planted. Works for bodies with h.turnSteps = true.
//                       Fills sk.steps = [left, right], each { lag, up }: how far that foot is still turned back (radians), how high it is (metres).
//   swing(v, a)         turns a place round the body's upright axis
// A foot stays where it stands on the ground while the body turns over it. When it is left too far behind it steps, one foot at a time,
// and lands a little ahead, so the next step has room. When the turn is over the feet come together again.
// =============================================================================
const FAR = 0.2, NEAR = 0.07, TIME = 0.17, LIFT = 0.045, STANDS = { idle: 1, talk: 1 };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), foot = () => ({ lag: 0, up: 0, t: -1, from: 0, to: 0 });

export function turnSteps(sk, dt) {
  const h = sk.h; if (!h.turnSteps) return null;
  const S = sk.turnS || (sk.turnS = { yaw: h.root.rotation.y, speed: 0, still: 0, feet: [foot(), foot()] }), F = S.feet, y = h.root.rotation.y;
  let d = wrap(y - S.yaw); S.yaw = y; if (!(dt > 0)) return F;
  if (Math.abs(d) > 0.6) { for (const f of F) { f.lag = f.up = 0; f.t = -1; } d = 0; }                    // put somewhere else, not turned
  S.speed += (d / dt - S.speed) * (1 - Math.exp(-14 * dt)); S.still = Math.abs(S.speed) < 0.15 ? S.still + dt : 0;
  if (!STANDS[h.anim]) { const k = Math.exp(-14 * dt); for (const f of F) { f.lag *= k; f.up *= k; f.t = -1; } return F; }     // walking: the walk has its own steps
  for (const f of F) {
    if (f.t < 0) { f.lag = wrap(f.lag - d); continue; }
    f.t += dt; const u = Math.min(1, f.t / TIME); f.lag = f.from + (f.to - f.from) * u * u * (3 - 2 * u); f.up = LIFT * Math.sin(Math.PI * u);
    if (u >= 1) { f.t = -1; f.up = 0; }
  }
  if (F[0].t >= 0 || F[1].t >= 0) return F;
  const way = Math.abs(S.speed) > 0.3 ? Math.sign(S.speed) : 0, back = (f) => (way ? -way * f.lag : Math.abs(f.lag));          // a foot that landed ahead has time
  const a = back(F[0]), b = back(F[1]), first = Math.abs(a - b) < 0.02 ? (S.speed > 0 ? 0 : 1) : a > b ? 0 : 1, f = F[first], most = Math.max(a, b);     // the foot on the side it turns to goes first
  if (most > FAR || (S.still > 0.12 && most > NEAR)) { f.t = 0; f.from = f.lag; f.to = Math.max(-0.45, Math.min(0.45, S.speed * TIME * 1.2)); }
  return F;
}
export function swing(v, a) { const s = Math.sin(a), c = Math.cos(a), x = v.x; v.x = x * c + v.z * s; v.z = v.z * c - x * s; return v; }
