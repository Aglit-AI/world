// =============================================================================
// gestures/moves.js - every everyday use and gesture, as plain code over a small set of helpers (engine.js makes the `c` they get).
// A movement:
//   in, out   seconds to begin and to end; between them it lasts until it is stopped, or `dur` seconds in all
//   props     what appears in the hands ([] = nothing). The first one leads: the hand that carries it goes first, the other follows it
//   walk      true when the legs may go on walking under it (a lantern, an umbrella)
//   body(c)   bends the body: before the hands are placed
//   hands(c)  puts things and hands where they belong
// Helpers: c.t seconds, c.w 0..1 how much of the movement shows, c.F the face, c.child somebody small, c.mate the other one of two
//   c.bend(bone, x, y, z)     turn a bone a little more: x forward, y to its left, z leaning to its right
//   c.low(h)                  hips at h (1 = standing), feet where c.foot puts them
//   c.foot(side, x, y, z, knee, toe)   an ankle on the ground plan; knee = the way it points, toe = turned out by so much
//   c.at(anchor, x, y, z)     a point: 'mouth' 'eyes' 'crown' 'chest' (between the shoulders) 'belly' 'hips' 'ground'
//   c.put(i, { point, at, y, z })   thing i: its own `point` at a place, its y and z axes along directions
//   c.grip(side, i, w)        that hand on the thing's grip;  c.hand(side, place, fingers, palm, curl, w)  a free hand
//   c.hit(name, every, at)    true once in each round, and makes its sound
// Everything is metres for a figure 1.6 m tall. +z is where the figure looks, +x its left, +y up. All movements are our own.
// =============================================================================
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;
const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), mix = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Up between a and b, down between d and e. */
const hump = (x, a, b, d, e) => sm(a, b, x) * (1 - sm(d, e, x));
const mod = (x, n) => ((x % n) + n) % n;
const FWD = [0, 0, 1], UP = [0, 1, 0], DOWN = [0, -1, 0], BACK = [0, 0, -1];
/** The body breathes and shifts its weight, so nobody is ever a statue. */
const breathe = (c, k = 1) => { const b = sin(c.t * 1.9); c.bend('chest', b * 0.018 * k, 0, 0); c.bend('head', -b * 0.01 * k, 0, sin(c.t * 0.7) * 0.02 * k); };

const USES = {
  // ---- eating and drinking
  drink: { name: 'Drink', props: ['flask'], in: 0.32, out: 0.34, dur: 2.5, walk: true,
    body(c) { const k = hump(c.t, 0.35, 0.75, 1.75, 2.1); c.bend('neck', -0.1 * k, 0, 0); c.bend('head', -0.2 * k, 0, 0); c.F.blink = 0.9 * k; c.F.happy = sm(2, 2.2, c.t) * 0.7; },
    hands(c) { const k = hump(c.t, 0.28, 0.72, 1.75, 2.1), g = 0.06 * sin(c.t * 9) * k, a = -1.75 * k - g;
      c.put(0, { point: 'rim', at: c.mix(c.at('chest', -0.08, -0.06, 0.25), c.at('mouth', 0, 0, 0.008), k), y: [0, cos(a), sin(a)], z: [0, -sin(a), cos(a)] }); c.grip('R', 0); if (k > 0.8) c.hit('gulp', 0.34, 0.1); } },
  sip: { name: 'Hot drink', props: ['cup'], in: 0.35, out: 0.35, walk: true,
    body(c) { breathe(c); const u = mod(c.t, 4.2), k = hump(u, 1.1, 1.7, 2.6, 3.1); c.bend('head', -0.07 * k + 0.06 * (1 - k), 0, 0); c.F.blink = 0.85 * k; c.F.relaxed = 0.6; },
    hands(c) { const u = mod(c.t, 4.2), k = hump(u, 1.1, 1.7, 2.6, 3.1), a = -0.75 * hump(u, 1.45, 1.9, 2.4, 2.75);
      c.put(0, { point: 'rim', at: c.mix(c.at('chest', -0.03, -0.12, 0.24), c.at('mouth', 0, -0.004, 0.006), k), y: [0, cos(a), sin(a)], z: [0.25, -sin(a), cos(a)] }); c.grip('R', 0);
      // the other hand warms itself on the cup, and waits below while it is at the mouth: that arm would have to fold too tightly
      c.hand('L', c.mix(c.of(0, null, 0.043, 0.035, 0), c.at('chest', 0.07, -0.1, 0.22), k), [-0.45, 0.75, 0.4], [-0.9, -0.2, -0.3], 0.45); } },
  eat: { name: 'Eat a bun', props: ['bun'], in: 0.32, out: 0.34, dur: 6.4, walk: true,
    body(c) { const u = mod(c.t, 1.9), k = hump(u, 0.25, 0.55, 0.75, 1.05), chew = c.t > 0.7 ? sin(c.t * 15) * (1 - k) : 0; c.bend('head', 0.09 * k, 0, 0); c.F.aa = k * 0.55 + max(0, chew) * 0.18; c.F.happy = 0.45 * (1 - k); },
    hands(c) { const u = mod(c.t, 1.9), k = hump(u, 0.22, 0.52, 0.78, 1.1); c.put(0, { point: 'bite', at: c.mix(c.at('chest', -0.05, -0.05, 0.23), c.at('mouth', 0, 0, 0.012), k), y: UP, z: FWD, s: 1 - 0.1 * min(3, Math.floor((c.t + 1.1) / 1.9)) }); c.grip('R', 0); c.hit('bite', 1.9, 0.6); } },
  bowl: { name: 'Eat from a bowl', props: ['bowl', 'spoon'], in: 0.4, out: 0.4,
    body(c) { breathe(c); const k = hump(mod(c.t, 2.3), 0.85, 1.3, 1.5, 1.95); c.bend('neck', 0.1, 0, 0); c.bend('head', 0.14 - 0.12 * k, 0, 0); c.F.aa = 0.5 * k; c.F.happy = 0.4 * (1 - k); },
    hands(c) { const u = mod(c.t, 2.3), k = hump(u, 0.75, 1.3, 1.5, 2.0), dip = hump(u, 0, 0.15, 0.4, 0.7), a = u * 5;
      c.put(0, { point: 'food', at: c.at('chest', 0.05, -0.1, 0.24), y: UP, z: FWD }); c.grip('L', 0);
      const food = c.of(0, 'food', 0.02 * cos(a) * dip, 0.012, 0.02 * sin(a) * dip), y = c.lerp([0.85, -0.45, -0.3], [0.72, 0.12, -0.62], k);
      c.put(1, { point: 'tip', at: c.arc(food, c.at('mouth', 0, -0.004, 0.006), k, 0, 0, 0.05), y, z: [0.3, 0.7, 0.5] }); c.grip('R', 1); } },
  // ---- weather and light
  lantern: { name: 'Hold up a lantern', props: ['lantern'], in: 0.4, out: 0.4, walk: true,
    body(c) { breathe(c); c.bend('head', -0.04, -0.12 + sin(c.t * 0.6) * 0.22, 0); },
    hands(c) { const s = sin(c.t * 1.7) * 0.012; c.put(0, { at: c.at('chest', -0.24 + s, 0.17, 0.29), y: UP, z: FWD, swing: [sin(c.t * 2.3) * 0.06, 0, cos(c.t * 1.9) * 0.07] }); c.fist('R', 0, [-0.12, 0.62, 0.72], 0.95); c.glow(0, 2.6 + sin(c.t * 11) * 0.12); } },
  umbrella: { name: 'Umbrella', props: ['umbrella'], in: 0.4, out: 0.35, walk: true,
    body(c) { breathe(c); c.bend('head', -0.05 + sin(c.t * 0.5) * 0.04, sin(c.t * 0.43) * 0.15, 0); },
    hands(c) { c.put(0, { at: c.at('chest', -0.12, -0.12, 0.22), y: [0.06, 1, -0.02 + sin(c.t * 1.3) * 0.012], z: [0.3, 0, 1], open: sm(0.1, 0.6, c.t) }); c.grip('R', 0); } },
  cloak: { name: 'Pull the cloak close', props: [], in: 0.4, out: 0.35, walk: true,
    body(c) { breathe(c); c.bend('spine', 0.1, 0, 0); c.bend('neck', 0.12, 0, 0); c.bend('head', 0.1, 0, 0.03); c.bend('shoulders', 0.12); c.F.sad = 0.2; c.F.blink = 0.25; },
    hands(c) { const s = sin(c.t * 2.2) * 0.006; c.hand('R', c.at('chest', 0.035, -0.03 + s, 0.155), [0.75, 0.6, -0.1], [0.05, 0, -1], 0.85); c.hand('L', c.at('chest', -0.02, -0.13 + s, 0.165), [-0.9, 0.35, -0.05], [0, 0, -1], 0.85); } },
  // ---- reading and writing
  map: { name: 'Read a map', props: ['map'], in: 0.4, out: 0.35, walk: true,
    body(c) { breathe(c); const l = sin(c.t * 0.55) > 0.75 ? 1 : 0; c.st.up = c.st.up === undefined ? 0 : c.st.up + (l - c.st.up) * min(1, c.dt * 5); c.bend('head', 0.26 - 0.34 * c.st.up, sin(c.t * 0.9) * 0.1 + c.st.up * 0.3, 0.03); },
    hands(c) { const s = sin(c.t * 0.8) * 0.008; c.put(0, { at: c.at('chest', 0, -0.1 + s, 0.29), y: [0, 0.86, 0.5], z: [0, 0.5, -0.86] }); c.grip('R', 0); c.grip('L', 0); } },
  letter: { name: 'Read a letter', props: ['letter'], in: 0.4, out: 0.35,
    body(c) { breathe(c); const line = mod(c.t, 1.6) / 1.6; c.bend('head', 0.24, (0.5 - line) * 0.1, 0); c.F.happy = sm(3, 4, mod(c.t, 9)) * 0.6; },
    hands(c) { c.put(0, { at: c.at('chest', 0, -0.05, 0.27), y: [0, 0.88, 0.47], z: [0, 0.47, -0.88] }); c.grip('R', 0); c.grip('L', 0); } },
  write: { name: 'Write', props: ['notebook', 'quill'], in: 0.42, out: 0.35,
    body(c) { breathe(c); const th = hump(mod(c.t, 7), 5.2, 5.6, 6.5, 6.9); c.bend('neck', 0.1, 0, 0); c.bend('head', 0.24 - 0.34 * th, 0.05 + 0.2 * th, 0.05); c.F.relaxed = 0.3; },
    hands(c) { const u = mod(c.t, 7), th = hump(u, 5.2, 5.6, 6.5, 6.9), l = mod(u, 1.3) / 1.3, row = Math.floor(u / 1.3), home = sm(5.2, 5.6, u), x = mix(-0.055 + 0.11 * sm(0, 0.86, l) - 0.11 * sm(0.88, 1, l), -0.055, home), down = mix(row - 1 + sm(0, 0.12, l) + (row ? 0 : 1 - sm(0, 0.12, l)), 0, home);       // back to the top while thinking
      c.put(0, { at: c.at('chest', 0.04, -0.14, 0.25), y: [0, 0.6, 0.8], z: [0, 0.8, -0.6] }); c.grip('L', 0);
      c.put(1, { point: 'nib', at: c.of(0, null, x, 0.06 - down * 0.022 + sin(c.t * 24) * 0.004, 0.003 + 0.07 * th), y: [-0.38, 0.75, -0.42], z: [0.62, -0.1, 0.78] }); c.grip('R', 1); if (th < 0.1) c.hit('scratch', 0.42, 0.1); } },
  // ---- work
  hammer: { name: 'Hammer', props: ['hammer'], in: 0.36, out: 0.32,
    body(c) { const u = mod(c.t, 0.95), k = hump(u, 0, 0.42, 0.5, 0.62); c.bend('spine', 0.16 - 0.07 * k, 0, 0); c.bend('chest', 0.03, 0.14 - 0.2 * k, 0); c.bend('head', 0.17, 0, 0); c.F.angry = 0.12; },
    hands(c) { const u = mod(c.t, 0.95), k = sm(0, 0.42, u) * (1 - sm(0.5, 0.61, u)), a = 1.28 - 1.5 * k;
      c.put(0, { at: c.mix(c.at('chest', -0.12, -0.25, 0.27), c.at('chest', -0.2, 0.06, 0.18), k), y: [0.1, cos(a), sin(a)], z: [0, -sin(a), cos(a)] }); c.grip('R', 0);
      c.hand('L', c.at('chest', 0.14, -0.27, 0.28), [-0.5, -0.25, 0.85], DOWN, 0.55); c.hit('clang', 0.95, 0.61); } },
  saw: { name: 'Saw', props: ['saw', 'plank'], in: 0.42, out: 0.35,
    body(c) { const s = sin(c.t * 5.2); c.bend('spine', 0.42, 0, 0); c.bend('chest', 0.05, 0.12 * s, 0); c.bend('head', 0.0, 0, 0.08); c.low(0.93); c.foot('L', 0.13, 0, 0.14, FWD, 0.1); c.foot('R', -0.13, 0, -0.16, FWD, 0.35); },
    hands(c) { const s = sin(c.t * 5.2); c.floor(1, { point: 'top', at: c.at('ground', 0.03, 0.78, 0.42), y: UP, z: FWD });
      c.put(0, { point: 'edge', at: c.at('ground', -0.13, 0.792, 0.34 + 0.085 * s), y: [0, 0.94, 0.34], z: [0, -0.34, 0.94] }); c.grip('R', 0);
      c.hand('L', c.at('ground', 0.12, 0.792, 0.4), [-0.25, -0.2, 0.95], DOWN, 0.1); c.hit('saw', TAU / 5.2 / 2, 0.1); } },
  dig: { name: 'Dig', props: ['spade'], in: 0.42, out: 0.38,
    body(c) { const u = mod(c.t, 2.4), push = hump(u, 0.1, 0.5, 0.9, 1.3), lift = hump(u, 1.1, 1.5, 1.8, 2.3); c.bend('spine', 0.36 + 0.12 * push - 0.06 * lift, 0, 0); c.bend('chest', 0.06, 0.38 * lift, 0); c.bend('head', -0.02, 0, 0); c.low(0.95 - 0.05 * push);
      c.foot('L', 0.14, 0, 0.12, FWD, 0.15); c.foot('R', -0.12, 0, -0.12, FWD, 0.3); },
    hands(c) { const u = mod(c.t, 2.4), push = hump(u, 0.1, 0.5, 0.9, 1.35), lift = hump(u, 1.05, 1.5, 1.8, 2.3), tip = hump(u, 1.55, 1.75, 1.85, 2.2);
      c.put(0, { point: 'edge', at: c.at('ground', mix(-0.02, 0.46, lift), mix(0.02 - 0.12 * push, 0.38, lift), mix(0.64, 0.74, lift)), y: c.lerp([-0.22, 0.93, -0.3 - 0.1 * push], [-0.62, 0.6, -0.5], lift), z: c.lerp([0, 0.45, 0.88], [tip * 0.9, 0.8, 0.5], lift) });
      c.grip('R', 0); c.grip('L', 0); c.hit('dig', 2.4, 0.45); c.hit('toss', 2.4, 1.72); } },
  sweep: { name: 'Sweep', props: ['broom'], in: 0.4, out: 0.35, walk: true,
    body(c) { const s = sin(c.t * 3); c.bend('spine', 0.14, 0, 0); c.bend('chest', 0, 0.2 * s, 0); c.bend('head', 0.16, -0.1 * s, 0); },
    hands(c) { const s = sin(c.t * 3), x = 0.05 + 0.24 * s; c.put(0, { point: 'edge', at: c.at('ground', x, 0.015 + 0.05 * max(0, -cos(c.t * 3)), 0.62), y: [-0.12 - x * 0.75, 0.94, -0.28], z: [0, 0.28, 0.94] }); c.grip('R', 0); c.grip('L', 0); c.hit('sweep', TAU / 3, 0.2); } },
  water: { name: 'Water plants', props: ['can'], in: 0.38, out: 0.35, walk: true,
    body(c) { breathe(c); c.bend('spine', 0.12, 0, 0); c.bend('chest', 0, sin(c.t * 0.9) * 0.16, 0); c.bend('head', 0.18, 0, -0.04); c.F.happy = 0.4; },
    hands(c) { const s = sin(c.t * 0.9), p = 0.52 * sm(0.4, 0.9, c.t); c.put(0, { at: c.at('chest', -0.12 + 0.05 * s, -0.22, 0.27), y: [0, cos(p), sin(p)], z: [0, -sin(p), cos(p)] }); c.fist('R', 0, [0.05, -0.25, 0.95], 0.95);
      c.hand('L', c.at('hips', 0.17, 0.05, 0.02), [-0.5, -0.45, 0.7], [-0.9, 0, -0.45], 0.35); if (p > 0.45) { c.drops(0, 'rose'); c.hit('pour', 0.5, 0); } } },
  stir: { name: 'Stir a pot', props: ['ladle', 'pot'], in: 0.4, out: 0.35,
    body(c) { breathe(c); c.bend('spine', 0.18, 0, 0); c.bend('chest', 0, -0.06 + sin(c.t * 2.6) * 0.05, 0); c.bend('head', 0.2, 0, 0.04); c.F.happy = 0.5; },
    hands(c) { const a = c.t * 2.6, r = 0.065; c.floor(1, { point: 'soup', at: c.at('ground', -0.04, 0.62, 0.46), y: UP, z: FWD });
      c.put(0, { point: 'cup', at: c.at('ground', -0.04 + cos(a) * r, 0.59, 0.45 + sin(a) * r), y: [-0.22 - cos(a) * 0.1, 0.95, -0.1 - sin(a) * 0.1], z: [0.4, 0.2, 0.9] }); c.grip('R', 0);
      c.hand('L', c.at('hips', 0.17, 0.05, 0.02), [-0.5, -0.45, 0.7], [-0.9, 0, -0.45], 0.35); c.hit('stir', TAU / 2.6, 0); } },
  // ---- sound
  bell: { name: 'Ring a bell', props: ['bell'], in: 0.32, out: 0.32, walk: true,
    body(c) { breathe(c); c.bend('head', -0.05, 0.08, sin(c.t * 9) * 0.02); c.F.aa = 0.45 * hump(mod(c.t, 3.4), 0.2, 0.4, 1.5, 1.8); c.F.happy = 0.5; },
    hands(c) { const s = sin(c.t * 9) * hump(mod(c.t, 3.4), 0, 0.2, 1.9, 2.3), z = 0.55 * s; c.put(0, { at: c.at('chest', -0.24 + 0.03 * s, 0.1, 0.24), y: [-sin(z), cos(z), 0.12], z: [0, -0.1, 1] }); c.grip('R', 0); c.part(0, 'clap', 0, 0, -0.7 * sin(c.t * 9 - 0.9) * abs(s)); if (abs(s) > 0.6) c.hit('bell', TAU / 9, 0.17); } },
  loopharp: { name: 'Play the loopharp', props: ['loopharp'], in: 0.42, out: 0.36, walk: true,
    body(c) { const s = sin(c.t * 2.1); c.bend('spine', 0.02, 0, 0.04 * s); c.bend('head', 0.1, 0.16, 0.08 + 0.05 * s); c.F.relaxed = 0.7; c.F.blink = 0.55; },
    hands(c) { const TUNE = [0, 2, 4, 3, 5, 4, 2, 1], every = 0.34, n = Math.floor(c.t / every), f = mod(c.t, every) / every, a = TUNE[n % 8], b = TUNE[(n + 1) % 8], x = mix(-0.085 + a * 0.034, -0.085 + b * 0.034, sm(0.35, 1, f)), out = 0.018 * hump(f, 0, 0.25, 0.6, 1);
      c.put(0, { at: c.at('chest', 0.03, -0.14, 0.2), y: [0.12, 0.97, -0.05], z: [-0.18, 0.1, 0.97] }); c.grip('L', 0);
      c.hand('R', c.of(0, null, x - 0.05, -0.012, 0.05 + out), [0.86, 0.3, -0.12], [0.1, 0, -1], 0.42); if (c.hit('', every, 0.02)) c.note('harp', a); } },
  breezebox: { name: 'Play the breezebox', props: ['breezebox'], in: 0.42, out: 0.36, walk: true,
    body(c) { const s = sin(c.t * 2.4); c.bend('spine', 0, 0, 0.05 * s); c.bend('chest', -0.03, 0.05 * s, 0); c.bend('head', -0.03, 0, 0.1 * s); c.F.happy = 0.6; c.tap('R', 2.4 / PI); },
    hands(c) { const s = sin(c.t * 2.4), w = 0.155 + 0.085 * s; c.squeeze(0, w); c.put(0, { at: c.at('chest', 0, -0.17, 0.27), y: UP, z: FWD, tilt: s * 0.14 }); c.grip('R', 0, [-(w / 2 + 0.034), 0, 0]); c.grip('L', 0, [w / 2 + 0.034, 0, 0]); if (c.hit('', TAU / 2.4 / 4, 0)) c.note('box', [0, 4, 2, 5, 1, 4, 3, 2][Math.floor(c.t * 2.4 / TAU * 4) % 8]); } },
  // ---- riding and fishing
  reins: { name: 'Hold the reins', props: ['reins'], in: 0.25, out: 0.25, ride: true,
    body(c) { c.bend('head', -0.02, 0, 0); },
    hands(c) { const b = sin(c.t * 9) * 0.012 * c.go; c.put(0, { at: c.at('chest', 0, -0.25 + b, 0.27 + b), y: UP, z: FWD }); c.grip('R', 0); c.grip('L', 0); } },
  cast: { name: 'Cast a line', props: ['rod'], in: 0.25, out: 0.2, dur: 1.25,
    body(c) { const back = hump(c.t, 0.05, 0.42, 0.48, 0.64); c.bend('spine', -0.1 * back + 0.12 * sm(0.5, 0.7, c.t), 0, 0); c.bend('chest', 0, -0.25 * back + 0.12 * sm(0.5, 0.7, c.t), 0); },
    hands(c) { const a = mix(mix(0.75, -0.55, sm(0.05, 0.42, c.t)), 1.0, sm(0.48, 0.66, c.t)), k = hump(c.t, 0.05, 0.42, 0.48, 0.64); c.put(0, { at: c.mix(c.at('chest', 0.05, -0.17, 0.27), c.at('chest', 0.08, 0.03, 0.2), k), y: [0, cos(a), sin(a)], z: [0, -sin(a), cos(a)] }); c.grip('L', 0); c.grip('R', 0); c.hit('whip', 9, 0.52); } },
  fish: { name: 'Fish', props: ['rod'], in: 0.3, out: 0.3,
    body(c) { breathe(c); c.bend('head', 0.05, sin(c.t * 0.5) * 0.12, 0); },
    hands(c) { const a = 0.95 + sin(c.t * 1.1) * 0.03; c.put(0, { at: c.at('chest', 0.05, -0.2, 0.26), y: [0, cos(a), sin(a)], z: [0, -sin(a), cos(a)] }); c.grip('L', 0); c.grip('R', 0); } },
  reel: { name: 'Land a fish', props: ['rod'], in: 0.2, out: 0.25,
    body(c) { const p = sin(c.t * 3.1); c.bend('spine', -0.13 + 0.06 * p, 0, 0); c.bend('head', 0.12, 0, 0); c.F.angry = 0.25; c.low(0.95); c.foot('L', 0.15, 0, 0.16, FWD, 0.1); c.foot('R', -0.13, 0, -0.14, FWD, 0.3); },
    hands(c) { const p = sin(c.t * 3.1), a = 0.55 + 0.16 * p, r = c.t * 11, o = [-0.055, 0.2 + 0.026 * sin(r), 0.026 * cos(r)]; c.put(0, { at: c.at('chest', 0.05, -0.17 - 0.02 * p, 0.25), y: [0, cos(a), sin(a)], z: [0, -sin(a), cos(a)], bend: 0.3 + 0.12 * p }); c.part(0, 'crank', -r, 0, 0); c.grip('L', 0); c.grip('R', 0, [o[0] - 0.03, o[1], o[2]]); c.hit('reel', 0.29, 0); } },
  catch: { name: 'Show off a catch', props: ['fish'], in: 0.3, out: 0.35,
    body(c) { breathe(c); c.bend('spine', -0.06, 0, 0); c.bend('head', -0.05, 0, 0.06); c.F.happy = 0.95; },
    hands(c) { const f = max(0, 1.6 - c.t) / 1.6; c.put(0, { at: c.at('chest', 0, 0.0 + sin(c.t * 2) * 0.008, 0.3), y: [sin(c.t * 17) * 0.12 * f, 1, 0], z: [sin(c.t * 13) * 0.1 * f, 0, 1] }); c.grip('R', 0); c.grip('L', 0); } },
  feed: { name: 'Offer food', props: ['bun'], in: 0.35, out: 0.35,
    body(c) { breathe(c); c.bend('spine', 0.34, 0, 0); c.bend('head', -0.05, 0, 0.05); c.low(0.86); c.foot('L', 0.12, 0, 0.12, FWD, 0.1); c.foot('R', -0.12, 0, -0.14, FWD, 0.25); c.F.happy = 0.8; },
    hands(c) { c.hand('R', c.at('chest', -0.05, -0.2, 0.36), [0.15, -0.12, 0.98], UP, 0.25); c.on('R', 0, 0.034); c.hand('L', c.at('chest', 0.12, -0.38, 0.2), [-0.4, -0.7, 0.5], [-0.3, -0.6, -0.7], 0.2); } },
};

/** Two feet flat, a little apart: the ground of most gestures. */
const sitLow = 0.155;
const GESTURES = {
  wave: { name: 'Wave', in: 0.42, out: 0.46, dur: 2.5, walk: true,
    body(c) {
      const greet = hump(c.t, 0.06, 0.5, 1.78, 2.35);
      const nod = hump(c.t, 0.22, 0.48, 0.52, 0.86);
      c.bend('chest', 0.035 * greet, 0.09 * greet, -0.055 * greet);
      c.bend('head', 0.105 * nod - 0.045 * greet, -0.08 * greet, 0.14 * greet);
      c.F.happy = 0.82 * greet;
      c.F.aa = 0.18 * nod;
    },
    hands(c) {
      // Lead with the elbow, then let the fingers trail two diminishing arcs.
      const t = c.t, lift = hump(t, 0.08, 0.47, 1.94, 2.43);
      const beat = (s) => hump(s, 0.31, 0.58, 1.64, 2.03)
        * (1 - 0.36 * sm(0.85, 1.92, s)) * sin((s - 0.4) * TAU * 1.32);
      const swing = 0.21 * beat(t), wrist = 0.36 * beat(t - 0.075) - 0.12;
      c.hand('R', c.at('chest', -0.28 + 0.18 * sin(swing), -0.29 + 0.47 * lift - 0.18 * (1 - cos(swing)), 0.13 + 0.13 * sin(lift * 2.1)),
        [sin(wrist), cos(wrist)*lift, 1-lift], [0.12 + 0.18 * swing, 0, 1], 0.05, 1, 'open');
    } },
  bow: { name: 'Bow', in: 0.3, out: 0.3, dur: 2.3,
    body(c) { const k = hump(c.t, 0.2, 0.75, 1.45, 2.1); c.bend('hips', 0.3 * k, 0, 0); c.bend('spine', 0.3 * k, 0, 0); c.bend('neck', 0.12 * k, 0, 0); c.bend('head', 0.12 * k, 0, 0); c.bendLegs(-0.3 * k); c.F.blink = 0.9 * k; c.F.relaxed = 0.5; },
    hands(c) { c.hand('R', c.at('chest', 0.025, -0.1, 0.145), [0.88, 0.45, -0.05], [0, 0, -1], 0.12); c.hand('L', c.at('chest', 0.21, -0.36, -0.03), [-0.05, -1, -0.1], [-1, 0, 0], 0.2); } },
  laugh: { name: 'Laugh', in: 0.25, out: 0.35, dur: 3.2,
    body(c) { const s = sin(c.t * 23) * 0.03, r = 0.5 + 0.5 * sin(c.t * 2.2); c.bend('spine', 0.12 - 0.2 * r, 0, 0); c.bend('chest', s, 0, 0); c.bend('head', -0.18 * r + s, 0, 0.05); c.bend('shoulders', 0.06 + s); c.F.happy = 1; c.F.aa = 0.5 + s * 8; },
    hands(c) { const s = sin(c.t * 23) * 0.004; c.hand('L', c.at('belly', 0.035, s, 0.125), [-0.95, 0.1, 0.12], [0, 0, -1], 0.2); c.hand('R', c.at('belly', -0.035, 0.075 + s, 0.135), [0.95, 0.12, 0.1], [0, 0, -1], 0.2); if (c.hit('', 0.27, 0.1)) c.note('laugh', 0); } },
  cheer: { name: 'Cheer', in: 0.2, out: 0.3, dur: 2.4,
    body(c) { const u = mod(c.t, 0.8), j = max(0, sin(u / 0.8 * PI * 1.5 - 0.7)); c.jump(0.17 * j); c.bend('spine', -0.08, 0, 0); c.bend('head', -0.14, 0, 0); if (j < 0.02) c.low(0.93); c.F.happy = 1; c.F.aa = 0.5; },
    hands(c) { const s = sin(c.t * 7.8) * 0.03; for (const [n, x] of [['R', -1], ['L', 1]]) c.hand(n, c.at('chest', x * 0.2, 0.37 + s, 0.06), [x * 0.18, 1, 0], [-x * 0.8, 0, 0.6], 0.95); } },
  point: { name: 'Point', in: 0.25, out: 0.32, dur: 2.8, walk: true,
    body(c) { c.bend('chest', 0, 0.14, 0); c.bend('head', 0, -0.06, 0); c.F.aa = 0.3 * hump(c.t, 0.4, 0.5, 0.9, 1.1); },
    hands(c) { const k = sm(0.2, 0.45, c.t) - 0.12 * hump(c.t, 0.5, 0.65, 0.7, 0.85); c.hand('R', c.at('chest', -0.13, 0.0, 0.3 + 0.14 * k), [0.02, 0.05, 1], [0.6, -0.8, 0], 1, 1, 'point'); } },
  clap: { name: 'Clap', in: 0.26, out: 0.32, dur: 3.2, walk: true,
    body(c) { breathe(c); c.bend('head', -0.02, 0, 0.05 * sin(c.t * 3)); c.F.happy = 0.8; },
    hands(c) { const u = mod(c.t, 0.4) / 0.4, g = 0.013 + 0.075 * sin(u * PI); c.hand('R', c.at('chest', -g, -0.04, 0.27), [0.12, 0.72, 0.68], [1, 0, 0], 0.08); c.hand('L', c.at('chest', g, -0.05, 0.27), [-0.12, 0.62, 0.78], [-1, 0, 0], 0.08); c.hit('clap', 0.4, 0); } },
  think: { name: 'Think', in: 0.38, out: 0.34,
    body(c) { breathe(c); c.bend('head', 0.05, 0.12 + 0.1 * sin(c.t * 0.6), -0.08); c.bend('hips', 0, 0, 0.015); },
    hands(c) { const tap = 0.008 * max(0, sin(c.t * 5)); c.hand('L', c.at('chest', -0.05, -0.21, 0.185), [-0.96, 0, 0.1], [0, 0.35, -0.9], 0.4); c.hand('R', c.at('mouth', -0.03, -0.058 - tap, 0.062), [0.35, 0.8, -0.3], [0.3, 0.1, -0.95], 1, 1, 'fist'); } },
  shiver: { name: 'Shiver', in: 0.3, out: 0.35,
    body(c) { const s = sin(c.t * 37) * 0.012; c.bend('spine', 0.13, s, 0); c.bend('chest', 0.06, -s, s); c.bend('head', 0.12, s * 1.6, 0); c.bend('shoulders', 0.2 + s); c.low(0.965); c.F.sad = 0.55; c.F.aa = 0.15 + s * 6; },
    hands(c) { const r = sin(c.t * 5.5) * 0.02; c.hand('R', c.at('upperL', 0.045, -0.005 + r, 0.045), [0.72, 0.3, -0.6], [-0.55, 0, -0.8], 0.35); c.hand('L', c.at('upperR', -0.045, -0.03 - r, 0.06), [-0.72, 0.3, -0.6], [0.55, 0, -0.8], 0.35); } },
  // ---- resting. Somebody small, or anybody in a robe, keeps the knees together: kneeling, or sitting to one side.
  sit: { name: 'Sit', in: 0.7, out: 0.55, still: true,
    body(c) { breathe(c, 1.4); if (c.child) return kneel(c); c.low(sitLow); c.foot('L', -0.1, 0.01, 0.24, [1, 0.3, 0.25], 1.1, 1.1); c.foot('R', 0.09, 0.01, 0.33, [-1, 0.3, 0.25], -1.1, 1.1); c.bend('spine', 0.08, 0, 0); c.F.relaxed = 0.5; },
    hands(c) { if (c.child) return lap(c); c.hand('L', c.at('kneeL', -0.02, 0.055, 0.0), [0.3, -0.3, 0.9], [0, -1, -0.1], 0.3); c.hand('R', c.at('kneeR', 0.02, 0.055, 0.0), [-0.3, -0.3, 0.9], [0, -1, -0.1], 0.3); } },
  knees: { name: 'Hug your knees', in: 0.7, out: 0.55, still: true,
    body(c) { breathe(c, 1.4); if (c.child) return aside(c); c.low(sitLow); for (const [n, s] of [['L', 1], ['R', -1]]) c.foot(n, s * 0.055, 0, 0.34, [0, 1, 0.3], 0.04); c.bend('spine', 0.2, 0, 0); c.bend('chest', 0.1, 0, 0); c.bend('head', -0.08, 0, 0.08); c.F.relaxed = 0.4; },
    hands(c) { if (c.child) return lap(c); c.hand('R', c.at('shins', 0.005, 0, 0.05), [0.95, -0.15, 0.1], [0, 0, -1], 0.45); c.hand('L', c.at('shins', 0.01, 0.045, 0.06), [-0.95, -0.15, 0.1], [0, 0, -1], 0.45); } },
  kneel: { name: 'Sit on your heels', in: 0.65, out: 0.55, still: true, body(c) { breathe(c, 1.4); kneel(c); }, hands: lap },
  sleep: { name: 'Sleep', in: 1.1, out: 0.8, still: true, afresh: true,
    // on the right side, knees drawn up together, one hand under the cheek
    body(c) { const k = sm(0.35, 1, c.w), b = sin(c.t * 1.25) * 0.02; c.low(mix(0.3, 0.135, k)); c.lie(k); c.fold('L', 1.0, 1.35); c.fold('R', 0.85, 1.15); c.bend('spine', 0.16 + b, 0, 0); c.bend('chest', 0.05, 0, 0); c.bend('neck', 0.08, 0, 0.12); c.bend('head', 0.1, 0, 0.12); c.F.blink = 1; c.F.relaxed = 0.5; },
    hands(c) { c.hand('R', c.at('mouth', -0.085, 0.01, -0.02), [0.05, 0.95, -0.25], [1, 0, 0], 0.1); c.hand('L', c.at('chest', 0.0, -0.1, 0.24), [-0.6, 0.1, 0.75], [-0.5, 0, -0.85], 0.4); } },
  // ---- two dances of our own
  // Lamplighter's Round: slow steps from side to side while both hands lift an unseen lamp from hip to sky and pass it across
  lampdance: { name: "Lamplighter's Round", in: 0.4, out: 0.4,
    body(c) { const b = c.t * TAU / 2.4, s = sin(b), l = max(0, cos(b)), r = max(0, -cos(b)); c.shift(0.085 * s, 0); c.low(0.965 - 0.03 * abs(sin(b * 2))); c.foot('L', 0.14 + 0.05 * s, 0.05 * l, 0.03 * cos(b), FWD, 0.2); c.foot('R', -0.14 + 0.05 * s, 0.05 * r, -0.03 * cos(b), FWD, 0.2);
      c.bend('hips', 0, 0.16 * s, 0); c.bend('spine', 0, 0.08 * s, c.child ? 0 : -0.07 * s); c.bend('chest', -0.03, 0.12 * s, -0.05 * s); c.bend('head', -0.06, 0.16 * s, 0.1 * s); c.F.happy = 0.6; c.F.relaxed = 0.4; },
    hands(c) { const b = c.t * TAU / 2.4, s = sin(b), up = 0.5 + 0.5 * sin(b / 2), y = mix(-0.24, 0.33, up), x = 0.11 * s, a = b * 2; c.hand('L', c.at('chest', x + 0.095, y, 0.23), [-0.3, 0.8 * up + 0.1, 0.6], [-0.8, 0.45, 0], 0.18 + 0.05 * sin(a)); c.hand('R', c.at('chest', x - 0.095, y, 0.23), [0.3, 0.8 * up + 0.1, 0.6], [0.8, 0.45, 0], 0.18 - 0.05 * sin(a)); } },
  // The Kettle Hop: knees up in turn, elbows pumping like a lid on the boil, a clap on every fourth beat and a quarter turn after it
  kettlehop: { name: 'The Kettle Hop', in: 0.3, out: 0.35,
    body(c) { const B = 0.42, n = Math.floor(c.t / B), f = mod(c.t, B) / B, up = sin(f * PI), side = n % 2 ? 'L' : 'R', other = n % 2 ? 'R' : 'L', q = Math.floor(n / 4), sp = (n % 4 === 3 ? sm(0.1, 1, f) : 0) + q; c.spin(sp * PI / 2); c.jump(0.035 * up);
      const s = side === 'L' ? 1 : -1; c.foot(side, s * 0.1, 0.23 * up, 0.1 + 0.08 * up, FWD, 0.08); c.foot(other, -s * 0.1, 0, 0, FWD, 0.12); c.low(0.95); c.bend('spine', 0.05, 0, -s * 0.06 * up); c.bend('chest', 0, s * 0.16 * up, 0); c.bend('head', -0.05, 0, s * 0.1 * up); c.F.happy = 0.95; },
    hands(c) { const B = 0.42, n = Math.floor(c.t / B), f = mod(c.t, B) / B, p = sin(f * PI), k = n % 4 === 3 ? hump(f, 0.0, 0.3, 0.55, 1) : 0; for (const [side, x] of [['L', 1], ['R', -1]]) { const mine = (n % 2 ? -1 : 1) * x * p; c.hand(side, c.mix(c.at('chest', x * 0.19, -0.13 + 0.09 * mine, 0.23), c.at('chest', x * 0.014, 0.09, 0.26), k), c.lerp([-x * 0.2, 0.55, 0.8], [-x * 0.1, 0.8, 0.55], k), [-x, 0, 0], mix(0.95, 0.08, k)); } if (n % 4 === 3) c.hit('clap', B, B * 0.4); } },
  // ---- two people. c.mate: d = how far away the other stands, k = their size against ours, lead = who asked
  highfive: { name: 'High five', two: 0.8, in: 0.3, out: 0.32, dur: 1.7,
    body(c) { const k = hump(c.t, 0.45, 0.62, 0.72, 0.95); c.bend('spine', -0.05 + 0.12 * k, 0, 0); c.bend('chest', 0, 0.22 * k - 0.1, 0); c.F.happy = 1; },
    hands(c) { const m = c.mate, k = sm(0.42, 0.62, c.t) * (1 - sm(0.72, 1.0, c.t)); c.hand('R', c.mix(c.at('chest', -0.2, 0.2, 0.08), c.between(0, c.meet(0.17), 0.012), k), [0, 1, 0.08], FWD, 0.04); c.hit('slap', 9, 0.62); } },
  hug: { name: 'Hug', two: 0.34, in: 0.42, out: 0.45, dur: 3.2,
    body(c) { const m = c.mate, small = cl((m.k - 1) * 2.2), tall = cl((1 / m.k - 1) * 2.2); c.bend('spine', 0.07 + 0.22 * tall, 0, 0.05); c.bend('chest', 0.03, 0, 0.04); c.bend('neck', 0.04 - 0.1 * small, 0, 0.1); c.bend('head', 0.02 - 0.1 * small, 0.12, 0.16); c.F.happy = 0.75; c.F.blink = 0.95; },
    hands(c) { const p = sin(c.t * 4) > 0.4 && c.t > 1 && c.t < 2.4 ? 0.012 : 0; c.hand('L', c.back(-0.03, 0.02, p), [-0.75, -0.1, 0.1], BACK, 0.12); c.hand('R', c.back(0.05, -0.15, 0), [0.8, 0.15, 0.1], BACK, 0.12); } },
  toast: { name: 'Toast', two: 0.95, props: ['cup'], in: 0.35, out: 0.35, dur: 4.2,
    body(c) { const k = hump(c.t, 1.6, 2.1, 2.9, 3.3); c.bend('head', -0.16 * k, 0, 0); c.F.blink = 0.85 * k; c.F.happy = 0.9 * (1 - k); },
    hands(c) { const k = hump(c.t, 0.5, 0.82, 0.95, 1.3), d = hump(c.t, 1.55, 2.05, 2.9, 3.35), a = -0.95 * d; let at = c.mix(c.at('chest', -0.06, -0.08, 0.25), c.between(-0.0, c.meet(-0.0), 0.043), k); at = c.mix(at, c.at('mouth', 0, 0, 0.006), d);
      c.put(0, { point: d > 0.02 ? 'rim' : null, pointW: d, at, y: [0, cos(a), sin(a)], z: [0.12, -sin(a), cos(a)] }); c.grip('R', 0); c.hit('clink', 9, 0.86); } },
};
function kneel(c) { c.low(0.3); c.kneel(0.055); c.bend('spine', 0.03, 0, 0); c.F.relaxed = 0.5; }
function aside(c) { c.low(0.17); c.fold('L', 1.45, 1.95, 0.5); c.fold('R', 1.5, 2.0, 0.5); c.bend('spine', 0.05, 0, -0.05); c.F.relaxed = 0.4; }
function lap(c) { c.hand('R', c.at('thighR', 0.012, 0.075, 0.02), [0.4, -0.12, 0.9], DOWN, 0.18); c.hand('L', c.at('thighL', -0.012, 0.075, 0.02), [-0.4, -0.12, 0.9], DOWN, 0.18); }

for (const k in GESTURES) { GESTURES[k].props = GESTURES[k].props || []; GESTURES[k].gesture = true; }
export const MOVES = { ...USES, ...GESTURES };
for (const k in MOVES) MOVES[k].id = k;
export const USE_IDS = Object.keys(USES), GESTURE_IDS = Object.keys(GESTURES);
