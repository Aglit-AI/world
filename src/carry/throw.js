// =============================================================================
// carry/throw.js — how far a thing flies, how it bounces and how hard it lands. Pure numbers: the game and the server use the same.
// Every screen works the flight out from the same start, so everybody sees the same throw.
// =============================================================================
export const GRAV = 18, HOLD = 0.2, FULL = 1.0;       // seconds: shorter than HOLD is a tap (set down), FULL is the strongest throw
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** The fastest one hero throws this, m/s. Living ones only a little way; two people swing a heavy thing further. */
export const topSpeed = (kg, live, two) => (live ? 7 : 12.5 - 8.6 * Math.min(1, Math.sqrt(kg / 74))) * (two ? 1.25 : 1);
/** charge 0..1: how long it was drawn back. */
export const speedOf = (kg, live, charge, two) => topSpeed(kg, live, two) * (0.5 + 0.5 * clamp(charge, 0, 1));
/** What the server lets pass: the same, a running start and some rounding on top. */
export const mostSpeed = (kg, live) => topSpeed(kg, live, true) + 3.6;
/** The angle above the ground, from where the camera looks: look up to throw high, look down to throw flat. */
export const riseOf = (pitch) => clamp(0.68 - pitch * 0.75, 0.12, 1.15);

/** It touches the ground: changes the speeds of f and answers how hard it was, or 0 when it has come to rest. f: { vx, vy, vz, n } n: bounces so far. */
export function bounce(f, kg, live) {
  const hard = Math.max(0.01, -f.vy), most = live ? 2 : kg < 3 ? 3 : kg < 20 ? 2 : 1, up = hard * (live ? 0.42 : kg < 3 ? 0.45 : kg < 20 ? 0.32 : 0.16);
  f.n = (f.n || 0) + 1; if (f.n > most || up < 0.7) return 0;
  f.vy = up; f.vx *= live ? 0.45 : 0.55; f.vz *= live ? 0.45 : 0.55; return hard;
}
/** Off something that stands in the way. nx, nz: from it to the thing, length 1. */
export function rebound(f, nx, nz) {
  const into = f.vx * nx + f.vz * nz; if (into < 0) { f.vx -= 1.35 * into * nx; f.vz -= 1.35 * into * nz; } f.vx *= 0.4; f.vz *= 0.4; f.vy = Math.max(f.vy * 0.3, 1.6);
}
/** A blow as a share of the hero's attack: a little, by weight and speed. Living ones hurt nobody. */
export const blowOf = (kg, speed, live) => (live ? 0 : (0.12 + 0.022 * Math.min(kg, 40)) * clamp(speed / 7, 0.35, 1.25));
/** The same between two players who both allow it: a share of full health. */
export const shareOf = (kg, live) => (live ? 0 : Math.min(0.1, 0.012 + 0.0042 * Math.min(kg, 21)));
export const isHeavy = (kg) => kg >= 9;
