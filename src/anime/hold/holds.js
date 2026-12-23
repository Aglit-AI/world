// =============================================================================
// Aglitica — anime/hold/holds.js
// Named holds as plain data: what each finger does, how the thing lies in the palm, how far the wrist may go. HOLD.md explains it.
// Everything is written for a hand seen from its own side, so one entry serves left and right.
//
//   i m r l   index, middle, ring, little: [knuckle, middle joint, last joint, spread]   radians; + closes, + spreads towards the thumb
//   t         thumb: [across the palm, away from the palm, roll, middle joint, last joint]
//   wrap      0..1 how much the fingers close until they touch the thing (thickness r) instead of using the numbers above
//   r0        usual thickness of the thing where it is held: its radius in metres on a 1.6 m hero (hold() can say another)
//   free      a finger that keeps its own numbers although the others close on the thing
//   tilt      how far its long axis leans from "straight across the palm" towards the fingertips
//   at        [towards the fingertips, out of the palm, towards the thumb] in metres: only for things that are not gripped (wrap 0)
//   stiff     how fast the hand takes this shape (per second)
// =============================================================================

/** One number for a whole finger: 0 straight, 1 a fist. */
const c = (k, spread = 0) => [1.35 * k, 1.65 * k, 1.05 * k, spread];

export const HOLDS = {
  // --- empty hands
  rest:   { i: c(0.14, 0.03), m: c(0.2), r: c(0.25, -0.02), l: c(0.3, -0.05), t: [0.25, 0.1, 0.2, 0.12, 0.15], wrap: 0, stiff: 9 },
  open:   { i: c(0.05, 0.14), m: c(0.04, 0.03), r: c(0.06, -0.07), l: c(0.09, -0.2), t: [-0.05, 0, 0, 0.02, 0.02], wrap: 0, stiff: 14 },
  flat:   { i: c(0.02), m: c(0.02), r: c(0.02), l: c(0.03), t: [0.35, 0, 0.1, 0.1, 0.05], wrap: 0, stiff: 14 },
  ready:  { i: c(0.2, 0.1), m: c(0.28, 0.02), r: c(0.36, -0.05), l: c(0.42, -0.14), t: [0.2, 0.18, 0.3, 0.2, 0.2], wrap: 0, stiff: 12 },
  fist:   { i: c(0.98), m: c(1), r: c(1), l: c(1), t: [0.75, 0.62, 0.75, 0.55, 0.6], wrap: 0, stiff: 16 },
  point:  { i: c(0.03, 0.04), m: c(0.85), r: c(0.95), l: c(0.95), t: [0.6, 0.5, 0.6, 0.5, 0.5], wrap: 0, stiff: 14 },
  // --- weapons
  grip:   { i: c(0.66, 0.05), m: c(0.72), r: c(0.76, -0.02), l: c(0.8, -0.05), wrap: 1, r0: 0.026, tilt: 0.22, stiff: 16 },          // a hilt
  shaft:  { i: c(0.62, 0.07), m: c(0.7, 0.01), r: c(0.74, -0.03), l: c(0.76, -0.07), wrap: 1, r0: 0.024, tilt: 0.22, stiff: 15 },   // a pole
  guide:  { i: c(0.5, 0.1), m: c(0.6, 0.02), r: c(0.62, -0.05), l: c(0.6, -0.1), wrap: 1, r0: 0.024, tilt: 0.3, stiff: 12 },     // the hand that steers a pole: lighter
  bow:    { i: c(0.4, 0.1), m: c(0.62), r: c(0.7, -0.02), l: c(0.74, -0.05), wrap: 0.96, r0: 0.036, tilt: 0.1, stiff: 13 },
  string: { i: [0.35, 1.2, 0.55, 0.05], m: [0.35, 1.25, 0.6, 0], r: [0.4, 1.25, 0.6, -0.03], l: c(0.62, -0.04), t: [0.5, 0.35, 0.4, 0.45, 0.4], wrap: 0, at: [0.092, 0.03, 0.004], stiff: 20 },
  orb:    { i: c(0.17, 0.2), m: c(0.12, 0.05), r: c(0.17, -0.1), l: c(0.26, -0.26), t: [0.05, 0.25, 0.3, 0.12, 0.1], wrap: 0, at: [0.06, 0.12, 0], stiff: 8 },
  // --- everyday things (carry and gestures build on these; add more with define())
  tool:   { i: c(0.6, 0.06), m: c(0.7), r: c(0.75, -0.02), l: c(0.78, -0.05), wrap: 1, r0: 0.017, tilt: 0.42, stiff: 14 },          // hammer, spade, brush
  rod:    { i: [0.25, 0.3, 0.2, 0.02], m: c(0.68), r: c(0.74, -0.02), l: c(0.78, -0.04), wrap: 0.92, r0: 0.016, tilt: 0.55, stiff: 12, free: 'i' },   // index finger along the top
  hook:   { i: c(0.72, 0.02), m: c(0.76), r: c(0.76), l: c(0.78, -0.02), wrap: 0.96, r0: 0.01, tilt: 0.02, stiff: 12 },              // a handle that hangs: lantern, bucket, bag
  mug:    { i: c(0.6, 0.04), m: c(0.66), r: c(0.7, -0.03), l: c(0.7, -0.06), wrap: 1, r0: 0.038, tilt: 0, stiff: 12 },
  round:  { i: c(0.4, 0.16), m: c(0.42, 0.04), r: c(0.45, -0.08), l: c(0.5, -0.2), wrap: 0.9, r0: 0.042, tilt: 0, stiff: 12 },       // fruit, a ball
  pinch:  { i: [0.75, 0.85, 0.3, 0.02], m: c(0.45), r: c(0.38, -0.03), l: c(0.32, -0.08), t: [0.72, 0.42, 0.55, 0.3, 0.3], wrap: 0, at: [0.075, 0.062, 0.03], stiff: 14 },
  cup:    { i: c(0.3, 0.05), m: c(0.32), r: c(0.34, -0.03), l: c(0.4, -0.06), t: [0.3, 0.2, 0.3, 0.2, 0.2], wrap: 0, at: [0.06, 0.05, 0], stiff: 10 },   // a palm full of something
  tray:   { i: c(0.08, 0.12), m: c(0.06, 0.03), r: c(0.09, -0.05), l: c(0.14, -0.16), t: [0, 0, 0.1, 0.05, 0.05], wrap: 0, at: [0.06, 0.022, 0], stiff: 10 },   // something flat on the hand
  hug:    { i: c(0.22, 0.1), m: c(0.22, 0.02), r: c(0.24, -0.05), l: c(0.28, -0.14), t: [0.05, 0.12, 0.2, 0.15, 0.1], wrap: 0, at: [0.05, 0.02, 0], stiff: 9 },   // a hand spread on a big thing
};

/** The order is the number that travels to other players: only ever add at the end. */
export const HOLD_IDS = Object.keys(HOLDS);

/** Add or replace a hold from another module. New names are added at the end of the list others are told by number. */
export function define(name, data) {
  if (!HOLDS[name]) HOLD_IDS.push(name);
  HOLDS[name] = { ...HOLDS.rest, ...data };
  return HOLDS[name];
}

// Natural limits, radians: [least, most].
export const LIMITS = {
  finger: [[-0.25, 1.6], [0, 1.9], [0, 1.25]],
  spread: 0.4,
  thumb: [[-0.35, 1.15], [-0.35, 1.05], [-0.5, 1.2], [-0.15, 0.95], [-0.15, 1.25]],
  bend: [-0.35, 0.6],         // wrist sideways: towards the thumb, towards the little finger
  lean: [-0.35, 0.6],        // how far a handle may lie askew in the palm, beyond the hold's own tilt
  flex: 1.05,                 // wrist up and down
  turn: [-1.5, 1.4],          // forearm: palm up, palm down (0 = thumb up)
};
