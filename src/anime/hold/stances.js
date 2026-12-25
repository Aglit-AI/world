// =============================================================================
// Aglitica — anime/hold/stances.js
// How each kind of weapon is carried, as plain data. Our own poses; no clip is involved.
//
// Every place is seen from the shoulder of the hand that carries the weapon: [away from the body, up, forward] in arm lengths.
// Every direction is [away from the body, up, forward]. (A bow is carried in the left hand, everything else in the right.)
//   h     where the hand is                    d     where the weapon points (tip of a blade, upper limb of a bow)
//   e     where the elbow points               roll  the weapon turned about its own length
//   off   the other hand: { on: metres up the weapon from the first hand } or { h, e, roll, flex, hold } or null (the walk moves it)
//   sw    how much the hand swings with the steps          slide  weapon pushed up through the hand, metres
//   plant the butt stands on the ground                    lean   [chest forward, chest turn, head turn back] radians
//   hold / offHold   another hold than the weapon's own
// =============================================================================

const S = {
  sword: {
    relax:  { h: [0.2, -0.84, 0.2], d: [0.3, -0.42, 0.86], e: [0.35, -0.2, -1], off: null },
    rest:   { h: [0.14, -0.22, 0.3], d: [0.04, 0.6, -0.8], e: [0.35, -1, -0.1], off: null },                   // over the shoulder
    alert:  { h: [0.02, -0.5, 0.56], d: [-0.34, 0.6, 0.76], e: [0.6, -1, -0.35], off: { h: [0.3, -0.6, 0.4], e: [0.7, -0.6, -0.6], roll: 0.35, flex: 0.15, hold: 'ready' }, lean: [0.04, 0.12, 0.1] },
    walk:   { h: [0.24, -0.86, 0.1], d: [0.3, -0.38, 0.88], e: [0.4, 0, -1], off: null, sw: 0.1 },
    run:    { h: [0.56, -0.68, -0.24], d: [0.5, -0.36, -0.79], e: [1, 0.35, -0.1], off: null, sw: 0.08 },      // low and out to the side, trailing
    sprint: { h: [0.58, -0.56, -0.4], d: [0.46, -0.18, -0.87], e: [1, 0.6, 0], off: null, sw: 0.05 },
    jump:   { h: [0.55, -0.42, 0.16], d: [0.62, 0.55, 0.45], e: [0.5, -0.8, -0.8], off: null },
    fall:   { h: [0.66, -0.14, 0.12], d: [0.66, 0.72, 0.1], e: [0.3, -0.8, -0.8], off: null },
    dash:   { h: [0.54, -0.54, -0.44], d: [0.42, -0.15, -0.9], e: [1, 0.6, 0], off: null },
    hit:    { h: [0.36, -0.56, 0.26], d: [0.5, 0.3, 0.8], e: [0.6, -0.8, -0.6], off: null },
    guard:  { h: [0.12, -0.12, 0.62], d: [-0.86, 0.4, 0.3], e: [0.8, -1, 0], off: { h: [0.1, -0.2, 0.62], e: [0.8, -1, 0], roll: 0.9, flex: -0.7, hold: 'flat' }, lean: [-0.06, 0, 0] },
  },
  glaive: {
    relax:  { h: [0.34, -0.44, 0.44], d: [0.05, 1, 0.02], e: [0.7, -1, -0.3], off: null, plant: true },
    rest:   { h: [0.12, -0.42, 0.42], d: [0.12, 0.62, -0.78], e: [0.5, -1, 0], off: null, slide: 0.12 },
    alert:  { h: [0.26, -0.72, 0.08], d: [-0.34, 0.3, 0.89], e: [0.8, -0.1, -1], off: { on: 0.46 }, lean: [0.05, -0.2, 0.2], slide: 0.05 },
    walk:   { h: [0.26, -0.56, 0.36], d: [0.1, 0.94, 0.3], e: [0.6, -1, -0.4], off: null, sw: 0.06, slide: 0.16 },
    run:    { h: [0.34, -0.76, 0.04], d: [-0.2, 0.16, 0.97], e: [0.8, 0.1, -1], off: null, sw: 0.08 },
    sprint: { h: [0.38, -0.72, -0.06], d: [-0.18, 0.06, 0.98], e: [0.9, 0.2, -1], off: null, sw: 0.05, slide: -0.1 },
    jump:   { h: [0.4, -0.44, 0.3], d: [0.24, 0.66, 0.7], e: [0.8, -0.8, -0.6], off: null },
    fall:   { h: [0.6, -0.2, 0.18], d: [0.34, 0.86, 0.36], e: [0.5, -1, -0.5], off: null },
    dash:   { h: [0.36, -0.74, -0.14], d: [-0.16, 0.1, 0.97], e: [0.9, 0.2, -1], off: null, slide: -0.1 },
    hit:    { h: [0.32, -0.5, 0.36], d: [0.2, 0.78, 0.58], e: [0.7, -1, -0.4], off: null },
    guard:  { h: [0.12, -0.34, 0.62], d: [-0.94, 0.28, 0.14], e: [0.9, -0.9, 0], off: { on: 0.56 }, lean: [-0.05, 0, 0], slide: -0.1 },
  },
  bow: {
    relax:  { h: [0.36, -0.8, 0.16], d: [0.24, -0.14, 0.96], e: [0.6, 0, -1], roll: 0.8, off: null },
    rest:   { h: [0.22, -0.56, 0.46], d: [0.2, 0.86, 0.42], e: [0.7, -1, -0.2], roll: 0.5, off: null },
    alert:  { h: [0.12, -0.24, 0.9], d: [0.56, 0.72, -0.42], e: [0.8, -0.8, -0.3], roll: 0.36, off: { string: 1 }, lean: [0.03, -0.18, 0.18] },
    walk:   { h: [0.36, -0.8, 0.12], d: [0.24, 0, 0.97], e: [0.6, 0, -1], roll: 0.8, off: null, sw: 0.1 },
    run:    { h: [0.42, -0.66, 0.16], d: [0.34, 0.26, 0.9], e: [0.8, 0, -1], roll: 0.6, off: null, sw: 0.1 },
    sprint: { h: [0.46, -0.64, 0.02], d: [0.36, 0.12, 0.93], e: [0.9, 0.1, -1], roll: 0.6, off: null, sw: 0.08 },
    jump:   { h: [0.55, -0.44, 0.26], d: [0.36, 0.7, 0.62], e: [0.6, -0.7, -0.7], roll: 0.5, off: null },
    fall:   { h: [0.7, -0.16, 0.2], d: [0.3, 0.92, 0.24], e: [0.4, -1, -0.5], roll: 0.5, off: null },
    dash:   { h: [0.46, -0.66, -0.1], d: [0.4, 0.1, 0.92], e: [0.9, 0.1, -1], roll: 0.6, off: null },
    hit:    { h: [0.42, -0.56, 0.32], d: [0.34, 0.6, 0.72], e: [0.7, -0.7, -0.6], roll: 0.5, off: null },
    guard:  { h: [0.0, -0.14, 0.86], d: [-0.4, 0.9, 0.1], e: [0.9, -0.8, 0], roll: 0.2, off: null, lean: [-0.06, 0, 0] },
  },
  // a focus floats: the hands shape the air round it. orb = where the hand stands to the focus, in metres
  focus: {
    relax:  { orb: [0.02, -0.32, -0.03], e: [0.6, -1, -0.4], off: null },
    rest:   { orb: [0.02, -0.32, -0.03], e: [0.6, -1, -0.4], off: null },
    alert:  { orb: [0.03, -0.32, -0.05], e: [0.8, -0.9, -0.3], off: { h: [0.14, -0.5, 0.52], e: [0.8, -0.8, -0.3], roll: -0.9, flex: -0.45, hold: 'orb' }, lean: [0.05, 0, 0] },
    walk:   { orb: [0.03, -0.33, -0.05], e: [0.6, -1, -0.5], off: null, sw: 0.03 },
    run:    { orb: [0.03, -0.34, -0.1], e: [0.7, -0.9, -0.6], off: null, sw: 0.04 },
    sprint: { orb: [0.03, -0.34, -0.14], e: [0.8, -0.7, -0.8], off: null, sw: 0.04 },
    jump:   { orb: [0.05, -0.32, -0.05], e: [0.9, -0.6, -0.4], off: null },
    fall:   { orb: [0.05, -0.32, -0.05], e: [0.9, -0.5, -0.4], off: null },
    dash:   { orb: [0.04, -0.33, -0.14], e: [0.8, -0.6, -0.8], off: null },
    hit:    { orb: [0.05, -0.32, -0.1], e: [0.8, -0.8, -0.5], off: null },
    guard:  { orb: [0.02, -0.24, -0.16], e: [0.9, -0.7, 0], off: { h: [0.0, -0.2, 0.66], e: [0.9, -0.7, 0], roll: 0.4, flex: -1, hold: 'open' }, lean: [-0.06, 0, 0] },
  },
};

// Short moves of the hands: [time 0..1, changes to the stance they start from]. The last one leads back into the stance.
export const MOVES = {
  sword: {
    after: { dur: 0.95, keys: [[0.24, { h: [-0.1, -0.24, 0.56], d: [-0.6, 0.66, 0.46], e: [0.8, -0.6, 0] }], [0.46, { h: [0.6, -0.5, 0.36], d: [0.8, -0.36, 0.48], e: [0.4, 0, -1] }], [0.66, { h: [0.52, -0.62, 0.3], d: [0.72, -0.44, 0.54], e: [0.4, 0, -1] }]] },   // one sweep to shake the blade clean
    fidget: { dur: 1.7, keys: [[0.3, { h: [0.24, -0.5, 0.5], d: [0.2, 0.5, 0.84], e: [0.6, -1, -0.4] }], [0.55, { h: [0.22, -0.48, 0.5], d: [0.05, 0.6, 0.8], e: [0.6, -1, -0.4], roll: 1.1 }]] },   // looks along the edge
  },
  glaive: {
    after: { dur: 1.15, keys: [[0.3, { h: [0.3, -0.12, 0.52], d: [-0.1, 0.96, 0.24], e: [0.8, -0.8, 0], plant: false, slide: 0.05 }], [0.5, { h: [0.36, -0.46, 0.44], d: [0.05, 1, 0.02], e: [0.7, -1, -0.3], plant: true }], [0.62, { h: [0.36, -0.5, 0.44], d: [0.05, 1, 0.02], e: [0.7, -1, -0.3], plant: true }]] },   // lifts it and sets the butt down
    fidget: { dur: 1.8, keys: [[0.35, { roll: 1.4 }], [0.7, { roll: -0.5 }]] },
  },
  bow: {
    after: { dur: 1.1, keys: [[0.3, { h: [0.2, -0.36, 0.6], d: [0.05, 0.96, 0.26], e: [0.8, -0.8, -0.2], roll: 0.5, off: { string: 0.6 } }], [0.6, { h: [0.24, -0.4, 0.56], d: [0.1, 0.94, 0.32], e: [0.8, -0.8, -0.2], roll: 0.6, off: { string: 0 } }]] },   // plucks the string
    fidget: { dur: 1.6, keys: [[0.4, { h: [0.24, -0.6, 0.46], d: [0.1, 0.7, 0.7], e: [0.7, -1, -0.3], roll: 0.8 }]] },
  },
  focus: {
    after: { dur: 1.2, keys: [[0.3, { orb: [0.3, -0.06, -0.02] }], [0.55, { orb: [0.1, 0.05, -0.29] }], [0.75, { orb: [-0.02, -0.27, -0.16] }]] },   // the hand once round it
    fidget: { dur: 1.5, keys: [[0.4, { orb: [0.02, -0.28, -0.02] }]] },
  },
};

// How much a weapon pulls. follow: how quickly it comes along (per second); drop: shoulder pulled down; drag: how far it stays behind in a turn.
export const WEIGHT = {
  sword:  { follow: 15, drop: 0.03, drag: 0.05 },
  heavy:  { follow: 8.5, drop: 0.1, drag: 0.13 },
  glaive: { follow: 11, drop: 0.06, drag: 0.08 },
  bow:    { follow: 17, drop: 0.015, drag: 0.03 },
  focus:  { follow: 13, drop: 0, drag: 0.02 },
};

// What makes each hero's way their own. add: added to every stance's h / d / e; swing, quick: factors; still: what they stand in once a fight is over;
// tap: how often fingers drum; shift: how often the grip is settled; busy: seconds between little moves; stances: changes to single ones.
export const HEROES = {
  sorrel: { h: [0.02, 0.01, 0.02], d: [0.05, 0.03, 0], swing: 1.35, quick: 1.15, still: 'rest', tap: 1, shift: 0.7, busy: 5, stances: {
    alert: { sword: { h: [0.08, -0.52, 0.52], d: [-0.3, 0.62, 0.74] } }, fall: { sword: { h: [0.7, 0, 0.12] } } } },
  niv: { h: [-0.03, 0.02, 0], d: [-0.04, 0.05, 0], swing: 0.7, quick: 1, still: 'relax', tap: 0.25, shift: 0.35, busy: 8, stances: {
    alert: { bow: { h: [0.08, -0.2, 0.9] }, sword: { h: [0.0, -0.46, 0.54], d: [-0.12, 0.9, 0.5] } } } },
  tock: { h: [0.05, -0.02, 0.04], d: [0.08, -0.04, 0], swing: 1.2, quick: 0.8, still: 'relax', tap: 0.9, shift: 1, busy: 4, stances: {
    relax: { sword: { h: [0.24, -0.86, 0.14], d: [0.36, -0.46, 0.8] } }, alert: { sword: { h: [0.02, -0.46, 0.56], d: [-0.1, 0.78, 0.62] } } } },
  maren: { h: [0, 0, 0], d: [0, 0, 0], swing: 0.85, quick: 0.85, still: 'relax', tap: 0.15, shift: 0.45, busy: 9, stances: {
    walk: { glaive: { h: [0.3, -0.5, 0.42], d: [0.06, 0.97, 0.2] } } } },
};

// A weapon type that is held like another one. It may still have its own entry in S, MOVES, WEIGHT or HEROES, which then goes first.
// Match the combat styles in arms.js and the two back mounts in player.js.
export const LIKE = { spear: 'glaive', broom: 'glaive', hammer: 'sword' };
export const kind = (type) => LIKE[type] || type;

/** The stance of a hero with a weapon, all fields filled in. Made once and kept. */
const made = new Map();
export function stance(hero, type, name) {
  const key = hero + type + name; let s = made.get(key); if (s) return s;
  const like = kind(type), set = S[type] || S[like] || S.sword, base = set[name] || (S[like] || S.sword)[name] || set.relax, H = HEROES[hero] || HEROES.maren, own = H.stances[name] && (H.stances[name][type] || H.stances[name][like]);
  s = { sw: 0, roll: 0, slide: 0, plant: false, lean: null, off: null, hold: '', name, ...base, ...own };
  for (const k of ['h', 'd']) if (s[k] && !(own && own[k])) s[k] = s[k].map((v, i) => v + H[k][i]);
  s.sw *= H.swing; made.set(key, s); return s;
}
export const NAMES = Object.keys(S.sword);
