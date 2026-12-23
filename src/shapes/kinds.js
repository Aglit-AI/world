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
const BLOWS = { chomp: 'snap', peck: 'snap', butt: 'squelch', kick: 'claw', spin: 'whoosh', tail: 'whoosh', flap: 'whoosh', stamp: 'stomp', charge: 'whoosh' };
/** A creature moved by limbs.js; what is not said is the middling answer. */
const limbed = (load) => (id, name, line, o, normal, charged, skill, call, pitch) => ({
  id, name, line, load, cam: 0, feel: { turn: 1 }, ...o, moves: { normal, charged, skill, ult: 'call', plunge: 'stamp' }, voice: { ...BLOWS, call, step: 'pad', jump: call === 'bellow' ? 'grunt' : call, pitch },
});
const monster = limbed(() => import('./monster.js')), wild = limbed(() => import('./wild.js'));
const animal = (id, name, line, scale, tall, o, ...rest) => wild(id, name, line, { scale, tall, ...o }, ...rest);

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
  // ---- broad wallowing beasts of our own, made for this (wallow.js)
  {
    id: 'mudgulp', name: 'Mudgulp', line: 'A broad fen wallower with a lily pad on its back and a mouth like a barn door.', load: () => import('./wallow.js'),
    scale: 1.35, tall: 2, r: 0.62, cam: 1.3, float: 0.62, feel: { turn: 0.7 },
    moves: { normal: ['chomp', 'butt', 'chomp', 'stamp'], charged: 'stamp', skill: 'charge', ult: 'call', plunge: 'stamp' },
    voice: { chomp: 'snap', butt: 'grunt', stamp: 'stomp', charge: 'grunt', call: 'bellow', step: 'pad', jump: 'grunt', pitch: 0.7 },
  },
  {
    id: 'kilnwallow', name: 'Kilnwallow', line: 'Its cousin from the red hills: a back of fired clay, and embers in the cracks.', load: () => import('./wallow.js'),
    scale: 1.5, tall: 2, r: 0.64, cam: 1.4, float: 0.62, feel: { turn: 0.66 },
    moves: { normal: ['butt', 'chomp', 'butt', 'stamp'], charged: 'stamp', skill: 'charge', ult: 'call', plunge: 'stamp' },
    voice: { chomp: 'snap', butt: 'grunt', stamp: 'stomp', charge: 'grunt', call: 'bellow', step: 'pad', jump: 'grunt', pitch: 0.58 },
  },
  // ---- wild monsters (monsters/), the big ones at the size of a horse
  monster('haybellow', 'Haybellow', 'A hill of mossy gold hair, with a bellflower that rings.', { scale: 0.5, tall: 2.4, r: 0.7, cam: 1.8, gait: 'heavy', feel: { turn: 0.66 } }, ['butt', 'chomp', 'butt', 'stamp'], 'stamp', 'charge', 'bellow', 0.6),
  monster('kilnhorn', 'Kilnhorn', 'The clay-red ram whose horns glow like kiln pipes.', { scale: 0.62, tall: 2.25, r: 0.7, cam: 1.8, gait: 'heavy', feel: { turn: 0.7 } }, ['butt', 'stamp', 'butt', 'kick'], 'stamp', 'charge', 'bellow', 0.75),
  monster('cragwhistle', 'Cragwhistle', 'A mossy wading bird with a flute for a beak.', { scale: 0.46, tall: 2.8, r: 0.6, cam: 2, gait: 'strut', feel: { turn: 0.8 } }, ['peck', 'peck', 'spin', 'flap'], 'spin', 'flap', 'whistle', 0.8),
  monster('mossmantle', 'Mossmantle', 'A slow mound of moss with a moonlily on its back.', { scale: 0.54, tall: 2.2, r: 0.7, cam: 1.8, gait: 'heavy', feel: { turn: 0.62 } }, ['butt', 'spin', 'stamp'], 'stamp', 'charge', 'bellow', 0.5),
  monster('thistlehop', 'Thistlehop', 'All ears, with a thistle crown.', { scale: 0.9, tall: 1.7, r: 0.45, gait: 'hop' }, ['kick', 'butt', 'spin'], 'spin', 'charge', 'chirp', 1.3),
  monster('conebrisk', 'Conebrisk', 'A pinecone on long deer legs.', { scale: 1, tall: 1.8, r: 0.45, gait: 'trot' }, ['butt', 'kick', 'tail'], 'spin', 'charge', 'chirp', 1.1),
  monster('wickfrog', 'Wickfrog', 'A teal frog carrying its own lantern.', { scale: 1.05, tall: 1.45, r: 0.5, gait: 'hop' }, ['chomp', 'butt', 'stamp'], 'stamp', 'charge', 'croak', 1),
  monster('cinderpip', 'Cinderpip', 'A small red lizard with a kettle for a belly.', { scale: 1.2, tall: 1.2, r: 0.5, gait: 'trot' }, ['chomp', 'tail', 'butt'], 'tail', 'charge', 'whistle', 1.4),
  // ---- wild animals (wildlife/)
  animal('cluckhorn', 'Cluckhorn', 'Buffalo in front, hen behind.', 1.1, 1.85, { r: 0.55, cam: 0.6 }, ['peck', 'butt', 'kick'], 'stamp', 'charge', 'bellow', 0.95),
  animal('plumebuck', 'Plumebuck', 'Long-legged, russet, and vain about its tail.', 1.35, 1.9, { r: 0.5, cam: 0.6 }, ['butt', 'kick', 'butt'], 'spin', 'charge', 'whistle', 0.9),
  animal('kilnscale', 'Kilnscale', 'A roof of fired clay on four feet.', 1.9, 1.15, { r: 0.55 }, ['butt', 'tail', 'stamp'], 'tail', 'charge', 'grunt', 1),
  animal('domewaddle', 'Domewaddle', 'A spout, a handle, and a lid to hide under.', 1.6, 1.4, { r: 0.55 }, ['butt', 'stamp', 'spin'], 'spin', 'charge', 'whistle', 1),
  animal('curlbeak', 'Curlbeak', 'Snow bird in a wool ruff.', 1.5, 1.5, { r: 0.45 }, ['peck', 'spin', 'flap'], 'spin', 'flap', 'honk', 1.2),
  animal('ringstilt', 'Ringstilt', 'Stands high and turns its head all the way.', 1.2, 1.9, { r: 0.45, cam: 0.4 }, ['peck', 'kick', 'flap'], 'spin', 'flap', 'whistle', 1.2),
  animal('hushfin', 'Hushfin', 'Slides on its belly and says very little.', 1.7, 1.2, { r: 0.5 }, ['flap', 'butt', 'spin'], 'spin', 'charge', 'croak', 0.9),
  animal('fleecoil', 'Fleecoil', 'Wool that comes already wound.', 1.9, 1.05, { r: 0.45 }, ['butt', 'kick', 'spin'], 'spin', 'charge', 'honk', 1.5),
  animal('jackadune', 'Jackadune', 'Ears for the desert, tail for the argument.', 2, 1.3, { r: 0.42 }, ['kick', 'tail', 'butt'], 'tail', 'charge', 'chirp', 1.4),
  animal('mothkit', 'Mothkit', 'Fox cub, moth wings.', 1.5, 1.3, { r: 0.42 }, ['flap', 'chomp', 'spin'], 'spin', 'flap', 'chirp', 1.7),
  animal('glimmerfrill', 'Glimmerfrill', 'It carries a small lamp behind it.', 2.5, 0.95, { r: 0.42 }, ['tail', 'butt', 'flap'], 'tail', 'charge', 'croak', 1.6),
  animal('quillbrock', 'Quillbrock', 'A badger under a coat of quills.', 1.7, 1.2, { r: 0.5 }, ['chomp', 'butt', 'spin'], 'spin', 'charge', 'grunt', 1.1),
  animal('kitemarten', 'Kitemarten', 'A marten with a sail to leap on.', 1.9, 1.2, { r: 0.42 }, ['chomp', 'kick', 'spin'], 'spin', 'flap', 'chirp', 1.4),
  animal('quaglet', 'Quaglet', 'Small, round, and never alone for long.', 1.8, 1.1, { r: 0.42 }, ['peck', 'butt', 'flap'], 'spin', 'charge', 'honk', 1.6),
  animal('shagtusk', 'Shagtusk', 'A wall of wool with tusks at the front.', 1.15, 1.9, { r: 0.6, cam: 0.8, feel: { turn: 0.75 } }, ['butt', 'stamp', 'butt', 'kick'], 'stamp', 'charge', 'bellow', 0.7),
  animal('meermole', 'Meermole', 'Always on watch, on two feet.', 2, 1.2, { r: 0.4 }, ['kick', 'butt', 'spin'], 'spin', 'charge', 'chirp', 1.5),
  animal('flaptoad', 'Flaptoad', 'Sure that the next hop will be flying.', 1.9, 1.1, { r: 0.45 }, ['chomp', 'flap', 'stamp'], 'stamp', 'flap', 'croak', 1.3),
  animal('camadillo', 'Camadillo', 'Its own roof and its own water.', 1.1, 1.9, { r: 0.55, cam: 0.6 }, ['butt', 'stamp', 'kick'], 'stamp', 'charge', 'grunt', 0.8),
  animal('marmopard', 'Marmopard', 'A snow cat with a tail for a scarf.', 1.8, 1.2, { r: 0.45 }, ['chomp', 'tail', 'kick'], 'tail', 'charge', 'chirp', 1.1),
  animal('tapanda', 'Tapanda', 'It knocks on everything.', 1.8, 1.2, { r: 0.48 }, ['peck', 'butt', 'stamp'], 'spin', 'charge', 'grunt', 1.3),
  animal('ibeleon', 'Ibeleon', 'A rock with horns, if you ask it.', 1.35, 1.7, { r: 0.5, cam: 0.4 }, ['butt', 'kick', 'tail'], 'spin', 'charge', 'croak', 1.1),
  animal('huskibou', 'Huskibou', 'Born ready to pull a sled.', 1.2, 1.85, { r: 0.5, cam: 0.6 }, ['butt', 'chomp', 'kick'], 'spin', 'charge', 'honk', 0.8),
  animal('puffermine', 'Puffermine', 'Eleven fish, one beak.', 1.9, 1.2, { r: 0.45 }, ['peck', 'butt', 'flap'], 'spin', 'charge', 'honk', 1.3),
];
export const KIND = Object.fromEntries(KINDS.map((k) => [k.id, k]));
