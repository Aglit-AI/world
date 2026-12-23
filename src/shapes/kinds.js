// =============================================================================
// shapes/kinds.js — every creature a player can be. One entry:
//   id, name, line        as in ids.js, and what the picker says
//   load()                the module that builds it: make(kind, choice, scene) -> { root, update(dt, st), dispose(), setLook? }
//   tall, r               height in metres (camera, name tag) and how wide it is against walls (the hero's is 0.4)
//   cam                   metres the camera stands further back
//   feel { turn, hop }    turning speed against the hero's; hop: the beat of its steps is a jump
//   moves                 which motion each of the hero's attacks becomes: normal (a list, in turn), charged, skill, ult, plunge
//   voice                 the sound of each motion, of its steps and of its jump (sound.js), pitch
// Speed, stamina, reach and damage are never in here: they stay the active hero's, so no creature is stronger than another.
// =============================================================================
export const KINDS = [
  {
    id: 'veyrhowl', name: 'Veyrhowl', line: 'The dawn-maned wolf, at a size that fits through a gate.', load: () => import('./wolf.js'),
    scale: 0.5, tall: 2.45, r: 0.7, cam: 2.6, feel: { turn: 0.62 },
    moves: { normal: ['bite', 'rake', 'bite', 'rakeR'], charged: 'whip', skill: 'pounce', ult: 'howl', plunge: 'slam' },
    voice: { bite: 'snap', rake: 'claw', rakeR: 'claw', whip: 'whoosh', pounce: 'growl', howl: 'howl', slam: 'stomp', step: 'pad', jump: 'whoosh', pitch: 0.85 },
  },
  {
    id: 'slime', name: 'Slime', line: 'It looks like the slime that follows you. Change its colours on its own page.', load: () => import('./slime.js'),
    scale: 1.35, tall: 1.25, r: 0.5, cam: 0, feel: { turn: 1, hop: true },
    moves: { normal: ['bump', 'spin', 'bump', 'flop'], charged: 'flop', skill: 'dart', ult: 'swell', plunge: 'flop' },
    voice: { bump: 'squelch', spin: 'whoosh', flop: 'stomp', dart: 'boing', swell: 'gulp', step: 'squelch', jump: 'boing', pitch: 1 },
  },
];
export const KIND = Object.fromEntries(KINDS.map((k) => [k.id, k]));
