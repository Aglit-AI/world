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

/** The big beast's moves (src/anime/veyrhowl.js) as blow kinds, and how long each wind-up takes before it lands. */
export const BEAST_MOVES = {
  bite: { kind: 'lunge', lead: 0.98 },
  rake: { kind: 'melee', lead: 0.84 },
  whip: { kind: 'spin', lead: 1.05 },
  weave: { kind: 'lunge', lead: 1.30 },
  pounce: { kind: 'slam', answer: 'dodge', lead: 1.58 },   // it comes down from above: no blade turns that
  howl: { kind: 'rain', lead: 0 },
};

/** Window presets in seconds. parry: how long a press stays ready. perfect: the part of it right before the
 *  blow that counts as perfect. dodge: a dash started this close before the blow is a perfect dodge.
 *  miss: how long the parry rests after a press that met nothing. */
export const WINDOWS = {
  strict: { parry: 0.11, perfect: 0.045, dodge: 0.13, miss: 0.30 },
  steady: { parry: 0.16, perfect: 0.065, dodge: 0.19, miss: 0.30 },
  gentle: { parry: 0.24, perfect: 0.10, dodge: 0.27, miss: 0.22 },
};

export const TUNE = {
  buffer: 0.12,          // a press this early still counts when the blow is a moment away (the window covers it)
  missStamina: 6,        // a press that met nothing costs a sip of stamina
  opening: 1.6,          // seconds the counter stays open after a parry or a perfect dodge
  chainFade: 7,          // seconds without a parry or perfect dodge before the run of them is forgotten
  finisherAt: 3,         // parries and perfect dodges in a row before the counter becomes a finisher
  counterMult: 2.6,      // counter strength in hero attack
  finisherMult: 6.2,
  counterPoise: 40, finisherPoise: 120,
  reach: 9,              // the counter closes this gap at most
  slowScale: 0.3, slowHold: 0.2, slowEase: 0.4,
  guardsBoss: 4, guardsBig: 3, guardsFade: 6,   // parries a big one takes before it staggers
  stagger: 0.9, staggerPerfect: 1.25, staggerBig: 1.6,
  glintLead: 0.42,       // the glint shows this long before the blow and closes on it
  glintRange: 24,
};

/** Per-weapon traits. window widens or narrows the parry window, counter scales the counter, stagger scales the
 *  stagger. Team Gear sets them with G.sys.defence.setTrait(type, { window, counter, stagger }). */
export const TRAITS = {
  sword: { window: 1.0, counter: 1.0, stagger: 1.0 },
  glaive: { window: 0.9, counter: 1.15, stagger: 1.2 },
  bow: { window: 1.1, counter: 0.85, stagger: 0.8 },
  focus: { window: 1.15, counter: 0.9, stagger: 0.9 },
};
export const TRAIT_RANGE = { window: [0.6, 1.5], counter: [0.5, 2], stagger: [0.5, 2] };

/** Element colours for the burst and the afterimage. */
export const TINT = { ember: '#ff7a3a', rime: '#8fdcff', volt: '#c79bff', bloom: '#8fe07a', lumen: '#ffe9a8', none: '#e8ecf4' };
