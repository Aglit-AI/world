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
import { affinity } from './elements.js';
import { FOUNDERS, MARKET_NAMES } from '../../geography/lands/residents.js';
import { ENEMIES, NPCS } from '../../content/data.js';
import { KINDS as HEIGHTS, KIND_IDS } from '../monsters/heights/kinds.js';
import { VILLAGERS, HUNT_FORMS } from './ids.js';

const BLOWS = { chomp: 'snap', peck: 'snap', butt: 'squelch', kick: 'claw', spin: 'whoosh', tail: 'whoosh', flap: 'whoosh', stamp: 'stomp', charge: 'whoosh' };
/** A creature moved by limbs.js; what is not said is the middling answer. */
const limbed = (load) => (id, name, line, o, normal, charged, skill, call, pitch) => ({
  id, name, line, load, cam: 0, feel: { turn: 1 }, ...o, moves: { normal, charged, skill, ult: 'call', plunge: 'stamp' }, voice: { ...BLOWS, call, step: 'pad', jump: call === 'bellow' ? 'grunt' : call, pitch },
});
const monster = limbed(() => import('./monster.js')), wild = limbed(() => import('./wild.js'));
const animal = (id, name, line, scale, tall, o, ...rest) => wild(id, name, line, { scale, tall, ...o }, ...rest);

const mini = limbed(() => import('./mini.js'));
const boss = (id, name, scale, tall, gait = 'heavy') => ({
  ...mini(id, name, 'Pocket boss', { scale, tall, r: 0.53, cam: 0.6, gait },
    ['butt', 'spin', 'stamp', 'kick'], 'spin', 'charge', 'bellow', 1.15),
  boss: true,
});
// The portrait or a remote avatar can be requested before earth/index.js finishes loading.
async function villagerModule(id) {
  const key = id.slice(4);
  if (!NPCS[key]?.model && (Object.hasOwn(FOUNDERS,key) || Object.hasOwn(MARKET_NAMES,key))) {
    (await import('../../geography/lands/folk.js')).init();
  }
  return import('./villager.js');
}
const villager = (id, name, moves) => ({
  id, name, line: id === 'npc_mikelex' ? 'Q · Time stop for 2.5s' : name, npc: true, load: () => villagerModule(id),
  tall: 1.65, scale: 1, r: 0.4, cam: 0, feel: { turn: 1 },
  moves: moves || { normal: ['n1', 'n2', 'n3', 'n4'], charged: 'charged', skill: 'skill', ult: 'ult', plunge: 'land' },
  voice: { ...BLOWS, pitch: 1, step: 'pad', jump: 'whoosh' },
});
const foe = limbed(() => import('./enemy.js'));
function enemy(id, def) {
  const stats = def.stats || def;
  const scale = Math.min(1.2, 1.7 / stats.height, 0.86 / stats.radius);
  const hover = (Array.isArray(def.hover) ? def.hover[0] : def.hover) ? 0.52 : 0;
  const tall = stats.height * scale + hover;
  return foe('enemy_' + id, def.name, 'Enemy', { enemy: true, ref: id, scale, tall, hover, r: 0.5, cam: 0.45 },
    ['butt', 'spin', 'stamp', 'kick'], 'spin', 'charge', 'growl', 1.1);
}
const oddity = limbed(() => import('./oddities.js'));
export const KINDS = [
  { ...villager('rileyna', 'Rileyna'), line: 'Moonblade · Human hero', tall: 1.71,
    accent: '#ffdc81', load: () => import('./rileyna.js') },
  monster('sahur','Tung Tung Tung Sahur','Wooden night watch · South of World',
    { boss:true, meme:true, scale:0.3, tall:1.82, r:0.42, cam:0.65, gait:'strut', accent:'#ed9950' },
    ['butt','stamp','spin','kick'],'stamp','charge','honk',0.72),
  monster('christcrane','Christ Crane','Chess king · Northhem',
    { boss:true, scale:0.208, tall:1.93, r:0.52, cam:0.73, gait:'slide', accent:'#87f6ff' },
    ['butt','spin','charge','stamp'],'spin','charge','bellow',0.7),
  monster('creatorlucas','Lucas · Creator Mecha','A Challenge from the Creator · Galaxy Mecha World',
    { boss:true, scale:0.19, tall:1.92, r:0.48, cam:0.72, gait:'heavy', accent:'#5ccfff' },
    ['butt','stamp','spin','kick'],'stamp','charge','bellow',0.7),
  ...[
    ['alx','Alx','Shaggy snow yeti · Northwest of Nightwatch','#bbefff','heavy'],
    ['elon2x','El-On-2x','Giant robot · East of Shellbridge','#ffd37a','heavy'],
    ['basaltgolem','Basalt Golem','Molten stone','#ffad57','heavy'],
    ['pyredrake','Pyredrake','Fire dragon','#ff6941','trot'],
    ['rimewing','Rimewing','Ice dragon · Q stops time for 2.5s','#74eeff','trot'],
    ['stormcoil','Stormcoil','Lightning dragon','#ffe862','trot'],
    ['mammoth','Mammoth','Tusked colossus','#bf8d6e','heavy'],
    ['megalodon','Megalodon','Ancient shark','#86c3e1','slide'],
    ['ferryman','The Ferryman','Keeper of the Last Crossing · Hell World','#ffad46','slide'],
    ['reaper','Grim Reaper','Spectral harvester','#7dffc7','slide'],
    ['lich','Lich','Crowned sorcerer · Q stops time for 2.5s','#75e5ff','slide'],
  ].map(([id,name,line,accent,gait])=>monster(id,name,line,
    {boss:true,scale:id==='megalodon' ? .23 : .21,tall:id==='megalodon'?1.54:1.92,r:.62,cam:.81,gait,accent},
    gait==='trot'?['chomp','tail','flap','stamp']:['butt','spin','kick','stamp'],'spin','charge','bellow',.68)),
  ...[['nightflute','Nightfall Piper','cragwhistle',0.32],['ashhorn','Ashhorn','kilnhorn',0.44],['gloomlily','Gloomlily','mossmantle',0.44]]
    .map(([id,name,base,scale]) => monster(id,name,id==='nightflute'?'Giant of Northhem':'Giant of Southhem',
      {base,boss:true,scale,tall:1.96,r:0.77,cam:0.75,gait:'heavy'},['stamp','butt','spin','kick'],'charge','spin','bellow',0.7)),
  monster('dondolo', 'Don Din Dondolo', 'Clocktower drummer · West of World',
    { boss: true, meme: true, scale: 0.29, tall: 1.8, r: 0.54, cam: 0.65, gait: 'heavy', accent: '#ffb339' },
    ['butt', 'spin', 'kick', 'stamp'], 'spin', 'charge', 'honk', 0.7),
  ...[
    ['bongobun', 'Bongo Bun', 'A bread roll with a marching drum', '#ff9277'],
    ['teapotato', 'Teapotato', 'A teapot growing a potato', '#5ed9cc'],
    ['flapjacktopus', 'Flapjacktopus', 'An octopus wearing pancakes', '#ac90fc'],
  ].map(([id, name, line, accent]) => oddity(id, name, line, { meme:true, scale:1, tall:1.5, r:0.45, accent },
    ['butt', 'kick', 'spin', 'stamp'], 'spin', 'charge', 'honk', 1.35)),
  { ...villager('brianton', 'Mr. Brianton', { normal: ['butt', 'spin', 'butt', 'stamp'], charged: 'spin', skill: 'charge', ult: 'spin', plunge: 'stamp' }),
    tall: 1.75, scale: 0.5, r: 0.5, cam: 0.4 },
  boss('bramblemaw', 'Bramblemaw', 0.125, 1.5, 'hop'),
  boss('wyndlass', 'Wyndlass', 0.19, 1.6),
  boss('noctyra', 'Noctyra', 0.155, 1.85, 'flit'),
  boss('umbral_warden', 'Umbral Warden', 0.36, 1.65, 'flit'),
  boss('sebowl', 'Sebowl', 0.29, 1.45, 'hop'),
  boss('bellmother', 'Mother Hen', 0.09, 1.7, 'flit'),
  mini('choirhen', 'Choir Hen', 'Mother Hen’s little singer', { scale: 1.15, tall: 1.23, r: 0.42, gait: 'hop', feel: { turn: 1, hop: true } },
    ['peck', 'kick', 'flap', 'stamp'], 'spin', 'charge', 'chirp', 1.25),
  boss('treelliot', 'Treelliot', 0.085, 1.75),
  {
    id: 'veyrhowl', name: 'Veyrhowl', line: 'The dawn-maned wolf, at a size that fits through a gate.', load: () => import('./wolf.js'),
    scale: 0.5, tall: 2.45, r: 0.7, cam: 2.6, feel: { turn: 0.62 },
    moves: { normal: ['bite', 'rake', 'bite', 'rakeR'], charged: 'whip', skill: 'pounce', ult: 'howl', plunge: 'slam' },
    voice: { bite: 'snap', rake: 'claw', rakeR: 'claw', whip: 'whoosh', pounce: 'growl', howl: 'howl', slam: 'stomp', step: 'pad', jump: 'whoosh', pitch: 0.85 },
  },
  ...['Slime', 'Kevin', 'Tong'].map((name, i) => ({
    id: name.toLowerCase(), name, variant: i - 1, line: name, load: () => import('./slime.js'),
    scale: 1.35, tall: 1.25, r: 0.5, cam: 0, feel: { turn: 1, hop: true },
    moves: { normal: ['bump', 'spin', 'bump', 'flop'], charged: 'flop', skill: 'dart', ult: 'swell', plunge: 'flop' },
    voice: { bump: 'squelch', spin: 'whoosh', flop: 'stomp', dart: 'boing', swell: 'gulp', step: 'squelch', jump: 'boing', pitch: 1 },
  })),
  animal('shivmel', 'Shivmel', 'Winged desert camel', 1.05, 1.8, { species: 'camadillo', r: 0.55, cam: 0.6, accent: '#cea0ff' },
    ['butt', 'kick', 'stamp'], 'stamp', 'charge', 'grunt', 0.9),
  animal('kellers', 'Kellers', 'Peach cloud bunny', 2, 1.3, { species: 'jackadune', r: 0.42, accent: '#ffa6af' }, ['kick', 'tail', 'butt'], 'tail', 'charge', 'chirp', 1.5),
  limbed(() => import('./nutshrimp.js'))('alexjen', 'Alexjen', 'Nut Shrimp · Acorn cap and a snapping fan tail',
    { scale: 1, tall: 1.5, r: 0.45, cam: 0.32, accent: '#ff9079', feel: { turn: 1, hop: true } },
    ['butt', 'peck', 'tail', 'spin'], 'tail', 'charge', 'chirp', 1.22),
  animal('somfong', 'Somfong', 'Sunset owl seal', 1.7, 1.2, { species: 'hushfin', r: 0.5, accent: '#ffb075' }, ['flap', 'butt', 'spin'], 'spin', 'charge', 'croak', 1.1),
  animal('shijade', 'Shijade', 'Jade moth fox', 1.65, 1.3, { species: 'mothkit', r: 0.42, accent: '#70e5b4' }, ['flap', 'chomp', 'spin'], 'spin', 'flap', 'chirp', 1.7),
  animal('angus', 'Angus the Apple Cow', 'The apple cow of World.', 1.32, 1.62, { r: 0.54, cam: 0.35 },
    ['butt', 'kick', 'stamp', 'spin'], 'spin', 'charge', 'bellow', 0.9),
  ...['Graceful Kaya', 'Toro', 'Ellie', 'Momo'].map((name, i) => ({
    id: ['kaya', 'toro', 'ellie', 'momo'][i], name, line: name === 'Momo' ? 'Peach tabby cat' : name, stray: i, load: () => import('./stray.js'),
    scale: i ? 1.75 : 1.3, tall: i ? 1.04 : 1.24, r: 0.42, cam: 0, feel: { turn: 1 },
    moves: { normal: ['swipe', 'pounce', 'swipe', 'spin'], charged: 'spin', skill: 'pounce', ult: 'call', plunge: 'land' },
    voice: { swipe: 'claw', pounce: 'whoosh', spin: 'whoosh', call: 'growl', land: 'stomp', step: 'pad', jump: 'whoosh', pitch: i ? 1.5 : 1.2 },
  })),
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
  ...[
    ['chicken','Chicken','The egg layer of Lamp Lane.'],
    ['bunhen','Hopscotch Hen','Rabbit × chicken'],
    ['axolay','Axolay','Axolotl × chicken'],
    ['squirrelhen','Acorn Clucker','Squirrel × chicken'],
  ].map(([id,name,line]) => animal(id,name,line,1.45,id === 'bunhen' ? 1.78 : 1.4,{r:0.38},['peck','kick','spin'],'stamp','charge','chirp',1.4)),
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
  animal('glimmerfrill', 'Glimmerfrill', 'It carries a small dwamp behind it.', 2.5, 0.95, { r: 0.42 }, ['tail', 'butt', 'flap'], 'tail', 'charge', 'croak', 1.6),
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
  ...Object.entries(VILLAGERS).map(([id, name]) => villager('npc_' + id, name)),
  ...Object.entries(ENEMIES).map(([id, def]) => enemy(id, def)),
  ...KIND_IDS.map((id) => enemy(id, HEIGHTS[id])),
  ...Object.entries(HUNT_FORMS).map(([id, [name, scale, tall]]) => ({
    ...boss('enemy_' + id, name, scale, tall), enemy: true, ref: id, load: () => import('./hunt.js'),
    moves: { normal: ['snap', 'swipe', 'kick', 'slam'], charged: 'spin', skill: 'charge', ult: 'roar', plunge: 'stomp' },
  })),
].map(k => ({ ...k, line: affinity(k.id).name + ' · ' + k.line }));
export const KIND = Object.fromEntries(KINDS.map((k) => [k.id, k]));
