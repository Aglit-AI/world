// Timed defence: the numbers. Which blows can be parried, how wide the windows are, and the simple per-weapon
// traits team Gear may set. Pure data, no game state.

/** What answers each kind of enemy blow. parry: the parry button stops it. dodge: only a dash gets clear.
 *  jump: a ground wave, jump it. none: not a blow at all. Every parryable blow can also be dodged. */
export const ANSWER = {
  melee: 'parry', lunge: 'parry', shoot: 'parry', slam: 'parry', spin: 'parry', beam: 'parry',
  swoop: 'parry', burrow: 'parry', volley: 'parry',
  lob: 'dodge', explode: 'dodge', rain: 'dodge', pull: 'dodge',
  nova: 'jump', ring: 'jump',
  summon: 'none', shieldUp: 'none',
};

/** The big beast's moves (src/worlds/dwamptopia/creatures/veyrhowl.js) as blow kinds, and how long each wind-up takes before it lands. */
export const BEAST_MOVES = {
  bite: { kind: 'lunge', lead: 0.98 },
  rake: { kind: 'melee', lead: 0.84 },
  whip: { kind: 'spin', lead: 1.05 },
  weave: { kind: 'lunge', lead: 1.30 },
  pounce: { kind: 'slam', answer: 'dodge', lead: 1.58 },   // it comes down from above: no blade turns that
  howl: { kind: 'rain', lead: 0 },
};

/** Window presets in seconds. parry: how long a press stays ready. perfect: the part of it right before the
 *  blow that counts as perfect. late: a press this soon after the blow still turns it (as a good parry).
 *  dodge: a dash started this close before the blow is a perfect dodge. miss: the rest after a press that met nothing.
 *  far: added to parry and late when another player's game moves the monster, because its place arrives in steps. */
export const WINDOWS = {
  strict: { parry: 0.11, perfect: 0.04, late: 0, dodge: 0.15, miss: 0.30, far: 0.03 },
  steady: { parry: 0.17, perfect: 0.07, late: 0.04, dodge: 0.22, miss: 0.22, far: 0.05 },
  gentle: { parry: 0.27, perfect: 0.11, late: 0.08, dodge: 0.32, miss: 0.12, far: 0.05 },
};

/** The count before a blow, in seconds: one knock at each, and the blow itself is the next beat. Evenly spaced on purpose. */
export const BEATS = [0.6, 0.3];

export const TUNE = {
  missStamina: 22,       // combat misses leave enough room for a retreat
  leap: 0.62,            // seconds after a take-off in which a wave along the ground passes below the hero
  opening: 2.0,          // seconds the counter stays open after a parry or a perfect dodge
  chainFade: 9,          // seconds without a parry or perfect dodge before the run of them is forgotten
  finisherAt: 4,         // marks before the counter becomes a finisher: a good parry fills one, a perfect one two
  counterMult: 2.4,      // counter strength in hero attack
  perfectMult: 1.4,      // and this much more when a perfect parry opened it
  finisherMult: 6.2,
  counterPoise: 40, finisherPoise: 120,
  splash: 0.4,           // share of a counter that reaches other foes close by
  reach: 9,              // the counter closes this gap at most
  slowScale: 0.3, slowHold: 0.2, slowEase: 0.4,                        // a perfect dodge
  parrySlow: { good: [0.45, 0.07, 0.16], perfect: [0.22, 0.17, 0.28] },   // [speed, held, eased back] after a parry
  energyGood: 3, energyPerfect: 8, staminaPerfect: 18,
  guardsBoss: 4, guardsBig: 3, guardsFade: 8,   // parries a big one takes before it staggers (a perfect one counts twice)
  stagger: 1.0, staggerPerfect: 1.7, staggerBig: 1.9, push: 5,
  glintLead: 0.9,        // the sign shows at most this long before the blow and closes on it
  glintRange: 26,
};
/** Marks a parry or a perfect dodge adds. The server counts the same way (server/parry.mjs). */
export const marksFor = (perfect) => (perfect ? 2 : 1);

/** The answer combo (combo.js). more: hits the player may add by pressing Attack again. The shares are parts of the counter's strength above:
 *  one press alone gives share + end = 1, so nobody loses anything by not pressing on. beat: more in the last blow for each press right as a hit lands. */
export const COMBO = {
  small: { more: 2, zoom: 0.7 }, big: { more: 4, zoom: 1 },
  share: 0.15, end: 0.85, beat: 0.1,
  onBeat: 0.14,          // seconds before or after a hit lands in which a press is on the beat
  wait: 0.14,            // seconds the hero waits for the next press before the last blow
  pace: 0.88,            // the hero's own swings, a little quicker
  lasts: 4,              // seconds the longest one can take: the server keeps its room for the last blow open that long
  slow: { good: [0.4, 0.16, 0.2], perfect: [0.18, 0.3, 0.32] },   // after a parry of a big one: [speed, held, eased back]
  owed: 1.0,             // a run of blows (_atk.more) that breaks off: the opening comes this much later all the same
};
/** The strongest last blow, in counter strengths. */
export const comboEnd = (beats) => COMBO.end + COMBO.beat * Math.max(0, Math.min(COMBO.big.more, beats | 0));
/** A blow late in a boss's fight may leave less time (_atk.tight 0..1): never below three quarters, never on a touch screen or the gentle setting. */
export const narrow = (tight, preset, touch) => (touch || preset === 'gentle' ? 1 : 1 - 0.25 * Math.max(0, Math.min(1, +tight || 0)));

/** Each hero answers in their own way. keep: stays where they are instead of closing the gap. hit: seconds until it lands.
 *  extra: what the counter leaves on the foe ([status, seconds, power]); around: metres the splash reaches. */
export const COUNTERS = {
  sorrel: { name: 'Answering Flame', big: 'First Light', anim: 'n4', bigAnim: 'charged', dur: 0.5, hit: 0.16, around: 2.6, extra: ['burn', 3, 0], motion: 'slash' },
  niv: { name: 'Cold Reply', big: 'Whole Winter', anim: 'n3', bigAnim: 'charged', dur: 0.5, hit: 0.16, around: 2.2, keep: true, extra: ['slow', 2.5, 0.35], motion: 'shot' },
  tock: { name: 'Short Circuit', big: 'Every Jar at Once', anim: 'n3', bigAnim: 'charged', dur: 0.55, hit: 0.18, around: 6, keep: true, extra: null, motion: 'arc' },
  maren: { name: 'Thorn Turn', big: 'Overgrowth', anim: 'n4', bigAnim: 'charged', dur: 0.55, hit: 0.2, around: 3.9, extra: ['rooted', 1.4, 0], motion: 'wheel' },
};

/** Per-weapon traits. window widens or narrows the parry window, counter scales the counter, stagger scales the
 *  stagger. Team Gear sets them with G.sys.defence.setTrait(type, { window, counter, stagger }). */
export const TRAITS = {
  sword: { window: 1.0, counter: 1.0, stagger: 1.0 },
  glaive: { window: 0.9, counter: 1.15, stagger: 1.2 },
  bow: { window: 1.1, counter: 0.85, stagger: 0.8 },
  focus: { window: 1.15, counter: 0.9, stagger: 0.9 },
  hammer: { window: 0.95, counter: 1, stagger: 1.3 },
};
export const TRAIT_RANGE = { window: [0.6, 1.5], counter: [0.5, 2], stagger: [0.5, 2] };

/** Element colours for the burst and the afterimage. */
export const TINT = { ember: '#ff7a3a', rime: '#8fdcff', volt: '#c79bff', bloom: '#8fe07a', lumen: '#ffe9a8', none: '#e8ecf4' };

/** In a shared world a counter is announced as a swing: the server refuses a hit nobody swung for, and friends see it. h: place in HERO_IDS. */
export const counterSwing = (h, yaw, k = 'normal', i = 0) => ({ t: 'act', k, i, h, y: Math.atan2(Math.sin(yaw), Math.cos(yaw)) });
