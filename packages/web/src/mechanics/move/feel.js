// Movement feel (Movement team, src/mechanics/move/MOVE.md). Pure functions and numbers only: no three.js, no DOM, no state.
// player.js asks these how fast to speed up, slow down and turn, whether a landing becomes a roll, whether a low
// ledge can be vaulted and how the wind carries the kite. Keys, gamepad and touch all arrive as the same intent,
// so everything here works the same for each.

export const FEEL = {
  accelStart: 58,      // m/s² from a standstill: the first step is quick
  accelTop: 30,        // m/s² near top speed: the last bit of speed builds gently
  decel: 46,           // m/s² letting go of the stick
  pivotDecel: 70,      // m/s² when the stick points back against the run (a skid, then the turn)
  turnWalk: 16,        // facing follows the stick this fast while walking...
  turnSprint: 8.5,     // ...and more heavily at a sprint
  leanRun: 0.07,       // forward lean at full sprint (radians)
  leanAccel: 0.012,    // extra lean per m/s² of speeding up, less when braking
  leanMax: 0.16,
  rollMin: 11,         // landing faster than this (m/s down) while moving becomes a roll
  rollTime: 0.42,
  rollKeep: 0.85,      // share of the run speed kept through a roll
  rollHurt: 0.35,      // share of fall damage still taken after a roll
  vaultMin: 0.35,      // a ledge must rise at least this much...
  vaultMax: 1.45,      // ...and at most this much to be vaulted
  vaultTime: 0.36,
  windLift: 0.55,      // sink taken away when the kite faces into a full wind
  windDrift: 1.6,      // m/s of sideways carry at full wind
};

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/**
 * How many m/s the horizontal speed may change this second on the ground.
 * cur: current speed, top: the speed wanted, dot: cosine between the current motion and the stick (1 when straight on).
 */
export function groundAccel(cur, top, dot, wishing) {
  if (!wishing) return FEEL.decel;
  if (cur > 2.5 && dot < -0.2) return FEEL.pivotDecel;                 // reversing: skid hard instead of drifting round
  const k = top > 0.1 ? clamp(cur / top, 0, 1) : 1;
  return FEEL.accelStart + (FEEL.accelTop - FEEL.accelStart) * k;
}

/** How quickly the hero turns to face the stick, heavier at speed so a sprint carves instead of snapping. */
export function turnRate(speed, sprintSpeed, walkSpeed) {
  if (!(sprintSpeed > walkSpeed)) return FEEL.turnWalk;
  const k = clamp((speed - walkSpeed) / (sprintSpeed - walkSpeed), 0, 1);
  return FEEL.turnWalk + (FEEL.turnSprint - FEEL.turnWalk) * k;
}

/** Forward body lean (radians) from how fast the hero runs (0..1 of a sprint) and how hard it speeds up (m/s²). */
export function runLean(run01, accel) {
  return clamp(FEEL.leanRun * run01 + FEEL.leanAccel * accel, -FEEL.leanMax * 0.5, FEEL.leanMax);
}

/** A landing at `down` m/s becomes a roll when the hero is moving and asks to keep moving. */
export function rollLanding(down, wishMag, speedH) {
  return down > FEEL.rollMin && wishMag > 0.35 && speedH > 2.5;
}

/**
 * Can the hero vault the step from height g0 to g1 found `d` metres ahead? Only a short rise that is level on top
 * (gTop measured a little further on, within 0.4 m of g1) counts, so slopes are still climbed and walls still block.
 */
export function canVault(g0, g1, gTop) {
  const rise = g1 - g0;
  return rise >= FEEL.vaultMin && rise <= FEEL.vaultMax && Math.abs(gTop - g1) < 0.4;
}

/** Height of a vault arc at 0..1 through it, over a rise of `rise` metres. */
export function vaultArc(t, rise) {
  const u = clamp(t, 0, 1);
  return rise * Math.min(1, u * 1.8) + 0.35 * Math.sin(Math.PI * u);
}

/**
 * Wind on the kite. Fills out {vx, vz, lift}: a sideways carry in m/s and a share (0..windLift) of the sink taken away
 * when flying into the wind. windX/windZ come from G.env (about -1..1).
 */
export function windOnKite(yaw, windX, windZ, out) {
  const wx = Number.isFinite(windX) ? windX : 0, wz = Number.isFinite(windZ) ? windZ : 0;
  const w = Math.min(1, Math.hypot(wx, wz));
  out.vx = wx * FEEL.windDrift; out.vz = wz * FEEL.windDrift; out.lift = 0;
  if (w < 0.01) return out;
  const into = -(Math.sin(yaw) * wx + Math.cos(yaw) * wz) / Math.max(w, 1e-6);   // 1 facing straight into the wind
  out.lift = FEEL.windLift * w * clamp(into, 0, 1);
  return out;
}
