// World's native hybrids: every kind is our own design (shape, colours, habits, name). No borrowed creatures.
// Feet at y = 0, facing +Z. Pivots: headAt / legsAt (hips) / tailAt / wingsAt, in metres. The figures are in folk.js and flock.js.
//
// Fields: id, name, biome, small (can be carried), size (whole-animal scale), herd [min,max] adults, herds (groups per region),
// babies (per group), gait (plod | strut | glide | flit | trot | hop | wade), speed m/s, seg (seconds per wander step),
// temper (calm | shy | curious), swims, night (awake at night), habits (idle animations), voice, food (item ids it likes),
// flee { style (tuck | roll | zigzag | slide | bound | stampede | fly | dive), at: metres it lets somebody walk up to it (0: does not
//   mind), loud: metres for somebody running, riding or fighting, speed m/s, secs, herd: the whole group goes },
// line (the journal's note). drop and rare { id, name, icon, desc, tint, trim, chance }: what it sheds or leaves behind when beaten
// (these kinds: materials.js; the ones in wild/ and sea/ bring their own).
import { WILD } from './wild/index.js';
import { SEA } from '../../../../wildlife/sea/index.js';
import { YARD } from './yard.js';
import { ORCHARD } from './orchard.js';
import { LEAVES } from '../../../../wildlife/materials.js';

export const KINDS = [
  // ---------------------------------------------------------------- marsh: a living teapot. A plump lilac grazer with a turned-up
  // snout for a spout, a looped tail for a handle, and on its back a clay lid with a knob and cream glaze running down it.
  {
    id: 'domewaddle', name: 'Domewaddle', biome: 'marsh', small: false, size: 1.1, herd: [2, 4], herds: 3, babies: 2,
    gait: 'plod', speed: 0.7, seg: 11, temper: 'shy', swims: true, habits: ['look', 'graze', 'tuck', 'steam'], flee: { style: 'tuck', at: 3, loud: 8, speed: 0.4, secs: 3.5 },
    voice: { kind: 'whistle', f: 430, len: 0.6, vol: 0.4 }, food: ['glowcap', 'fen_lotus', 'antler_leaf'],
    line: 'Pulls its head in when embarrassed, which is often. Lets off a little steam once it feels safe again.',
    headAt: [0, 0.36, 0.33], legsAt: [[0.17, 0.2, 0.19], [-0.17, 0.2, 0.19], [0.17, 0.2, -0.19], [-0.17, 0.2, -0.19]], tailAt: [0, 0.34, -0.38],
    shadow: 0.45, ink: 0.008,
    move(a, f, dt, speed, t) {
      if (!f.pot) return;
      // The ceramic rim trails the roll of the belly. Keep the pivot at the
      // lip, so the bottom stays seated even when the knob rattles.
      const step = a.swim ? 0 : a.mv * (1 - a.sl);
      const nervous = Math.min(1, a.fl || 0);
      const roll = -0.045 * Math.sin(a.stride + 0.7) * step
        + 0.024 * Math.sin(t * 34) * nervous;
      f.pot.rotation.z = roll;
      f.pot.position.x = 0.38 * Math.sin(roll);
      f.pot.position.y = 0.012 * step * Math.sin(a.stride - 0.4) ** 2
        + 0.018 * nervous * Math.abs(Math.sin(t * 17)) + 0.22 * Math.max(0, a.sq || 0);
      if (f.head) f.head.rotation.z -= 0.06 * Math.sin(a.stride - 0.35) * step;
    },
  },
  // ---------------------------------------------------------------- meadow: buffalo front, hen back. Struts and head-bobs, bellows then clucks.
  {
    id: 'cluckhorn', name: 'Cluckhorn', biome: 'meadow', small: false, size: 1, herd: [3, 5], herds: 3, babies: 3,
    gait: 'strut', speed: 1.1, seg: 9, temper: 'calm', habits: ['peck', 'scratch', 'look', 'fluff'], flee: { style: 'stampede', at: 0, loud: 7, speed: 7, secs: 3, herd: true },
    voice: { kind: 'bellowcluck', f: 95, len: 0.55, vol: 0.6 }, food: ['meadow_wheat', 'sunberry'],
    line: 'Bellows like a mountain, then clucks like it meant to. Will defend a single seed to the death.',
    headAt: [0, 1.2, 0.52], legsAt: [[0.17, 0.62, 0.02], [-0.17, 0.62, 0.02]], tailAt: [0, 1.05, -0.55],
    shadow: 0.7, ink: 0.035,
  },
  // ---------------------------------------------------------------- meadow: a sheep's face on a snail's foot, its fleece grown in a coil.
  {
    id: 'fleecoil', name: 'Fleecoil', biome: 'meadow', small: true, size: 1.2, herd: [3, 5], herds: 3, babies: 1,
    gait: 'glide', speed: 0.35, seg: 14, temper: 'calm', habits: ['graze', 'stalks', 'hide'], flee: { style: 'tuck', at: 0, loud: 7, speed: 0, secs: 4 },
    voice: { kind: 'bleat', f: 520, len: 0.4, vol: 0.4 }, food: ['meadow_wheat', 'sunberry', 'antler_leaf'],
    line: 'Grows its wool in a perfect spiral and then has to carry it everywhere. Very proud. Very slow.',
    headAt: [0, 0.24, 0.27], shadow: 0.3,
  },
  // ---------------------------------------------------------------- highlands: a dusk-violet fox kit with soft moth wings and feathery antennae.
  {
    id: 'mothkit', name: 'Mothkit', biome: 'highlands', small: true, size: 1.3, herd: [2, 4], herds: 3, babies: 1,
    gait: 'flit', speed: 1.6, seg: 8, temper: 'curious', night: true, habits: ['look', 'flap', 'groom', 'pounce'], flee: { style: 'fly', at: 0, loud: 7, speed: 5, secs: 3 },
    voice: { kind: 'trill', f: 1500, len: 0.3, vol: 0.35 }, food: ['honeycomb', 'pine_nut', 'glow_drop'],
    line: 'Comes out at dusk to follow lanterns, then you. Sneezes if you blow on its wings.',
    headAt: [0, 0.3, 0.2], legsAt: [[0.06, 0.16, 0.1], [-0.06, 0.16, 0.1], [0.06, 0.16, -0.1], [-0.06, 0.16, -0.1]],
    tailAt: [0, 0.24, -0.18], wingsAt: [0.06, 0.32, 0], shadow: 0.22, ink: 0.025,
  },
  // ---------------------------------------------------------------- badlands: a pangolin's roof of kiln-red scales behind a great painted fruit-bird beak.
  {
    id: 'kilnscale', name: 'Kilnscale', biome: 'badlands', small: false, size: 1.25, herd: [2, 3], herds: 3, babies: 1,
    gait: 'trot', speed: 0.9, seg: 10, temper: 'shy', habits: ['peck', 'look', 'scratch', 'wiggle'], flee: { style: 'roll', at: 4, loud: 10, speed: 6, secs: 3 },
    voice: { kind: 'rattle', f: 210, len: 0.5, vol: 0.45 }, food: ['ashpepper', 'emberroot', 'dew_pearl'],
    line: 'Cracks lava nuts with that beak. When startled it becomes a wheel and lets the hill decide.',
    headAt: [0, 0.34, 0.36], legsAt: [[0.15, 0.2, 0.2], [-0.15, 0.2, 0.2], [0.15, 0.2, -0.2], [-0.15, 0.2, -0.2]], tailAt: [0, 0.32, -0.38], shadow: 0.45,
  },
  // ---------------------------------------------------------------- badlands: a desert hare with a gecko's banded, fat tail, spots and round toe pads.
  {
    id: 'jackadune', name: 'Jackadune', biome: 'badlands', small: true, size: 1.45, herd: [3, 5], herds: 3, babies: 2,
    gait: 'hop', speed: 1.5, seg: 7, temper: 'shy', habits: ['look', 'groom', 'wiggle', 'scratch'], flee: { style: 'zigzag', at: 6, loud: 13, speed: 8, secs: 2.4 },
    voice: { kind: 'chitter', f: 900, len: 0.35, vol: 0.35 }, food: ['ashpepper', 'sunberry'],
    line: 'Can sit on a wall. Can also sit on the other side of the wall before you finish this sentence.',
    headAt: [0, 0.29, 0.13], legsAt: [[0.055, 0.1, 0.13], [-0.055, 0.1, 0.13], [0.1, 0.13, -0.08], [-0.1, 0.13, -0.08]], tailAt: [0, 0.13, -0.18], shadow: 0.24, ink: 0.025,
  },
  // ---------------------------------------------------------------- peak: a round snow seal with an owl's heart-shaped face and feathered flippers.
  {
    id: 'hushfin', name: 'Hushfin', biome: 'peak', small: false, size: 1.35, herd: [3, 5], herds: 3, babies: 2,
    gait: 'glide', speed: 0.6, seg: 12, temper: 'curious', swims: true, habits: ['look', 'tilt', 'flap', 'puff'], flee: { style: 'slide', at: 0, loud: 7, speed: 7, secs: 2.6 },
    voice: { kind: 'hoot', f: 330, len: 0.7, vol: 0.45 }, food: ['silverfin', 'frostmint'],
    line: 'Turns its head all the way round to see who is there, then slides downhill to think about it.',
    headAt: [0, 0.36, 0.3], tailAt: [0, 0.13, -0.42], wingsAt: [0.2, 0.2, 0.12], shadow: 0.45,
  },
  // ---------------------------------------------------------------- peak: a penguin's walk, a mountain ram's curled horns and woolly collar. Marches in lines.
  {
    id: 'curlbeak', name: 'Curlbeak', biome: 'peak', small: false, size: 1.2, herd: [5, 7], herds: 3, babies: 2,
    gait: 'strut', speed: 0.8, seg: 11, temper: 'calm', swims: true, habits: ['look', 'preen', 'fluff', 'bow'], flee: { style: 'slide', at: 0, loud: 5, speed: 6.5, secs: 2.8, herd: true },
    voice: { kind: 'bleat', f: 300, len: 0.5, vol: 0.45 }, food: ['silverfin', 'frostmint'],
    line: 'Bows before it butts heads. Loses anyway, falls over, and slides home on its belly.',
    headAt: [0, 0.76, 0.03], legsAt: [[0.1, 0.1, 0.03], [-0.1, 0.1, 0.03]], tailAt: [0, 0.2, -0.2], wingsAt: [0.22, 0.58, 0.01], shadow: 0.36,
  },
  // ---------------------------------------------------------------- highlands: a slim deer under a squirrel's huge plume, with twigs in leaf for antlers.
  {
    id: 'plumebuck', name: 'Plumebuck', biome: 'highlands', small: false, size: 1.35, herd: [3, 5], herds: 3, babies: 1,
    gait: 'trot', speed: 1.3, seg: 10, temper: 'shy', habits: ['graze', 'look', 'groom', 'graze'], flee: { style: 'bound', at: 8, loud: 16, speed: 9, secs: 2.6, herd: true },
    voice: { kind: 'whistle', f: 620, len: 0.45, vol: 0.4 }, food: ['pine_nut', 'honeycomb', 'dew_pearl'],
    line: 'Buries nuts, forgets them, and so plants the forest. The leaves on its antlers turn in autumn.',
    headAt: [0, 0.72, 0.27], legsAt: [[0.085, 0.5, 0.2], [-0.085, 0.5, 0.2], [0.085, 0.5, -0.2], [-0.085, 0.5, -0.2]], tailAt: [0, 0.62, -0.28], shadow: 0.42, ink: 0.026,
  },
  // ---------------------------------------------------------------- crown: a stilt-legged crane with a lemur's masked face and tall ringed tail.
  {
    id: 'ringstilt', name: 'Ringstilt', biome: 'crown', small: false, size: 1.1, herd: [2, 4], herds: 3, babies: 1,
    gait: 'wade', speed: 0.9, seg: 12, temper: 'curious', habits: ['look', 'preen', 'bow', 'flap'], flee: { style: 'fly', at: 0, loud: 9, speed: 7, secs: 3.4 },
    voice: { kind: 'hum', f: 420, len: 0.8, vol: 0.4 }, food: ['sunberry', 'honeycomb'],
    line: 'Lives among the fallen pillars and copies them: very tall, very still, slightly crooked.',
    headAt: [0, 0.98, 0.2], legsAt: [[0.075, 0.76, 0], [-0.075, 0.76, 0]], tailAt: [0, 0.92, -0.26], wingsAt: [0.13, 0.95, 0.03], shadow: 0.34, ink: 0.026,
  },
  // ---------------------------------------------------------------- marsh: a frilled water-salamander with a beetle's amber wing cases and a firefly's lamp.
  {
    id: 'glimmerfrill', name: 'Glimmerfrill', biome: 'marsh', small: true, size: 1.6, herd: [3, 6], herds: 4, babies: 2,
    gait: 'plod', speed: 0.5, seg: 9, temper: 'curious', swims: true, habits: ['tilt', 'flap', 'wiggle', 'look'], flee: { style: 'dive', at: 0, loud: 7, speed: 2, secs: 4 },
    voice: { kind: 'bloop', f: 480, len: 0.3, vol: 0.35 }, food: ['glowcap', 'fen_lotus'],
    line: 'Smiles at everyone. When worried it sinks into the mud and leaves only its dwamp on, which fools nobody.',
    headAt: [0, 0.13, 0.17], legsAt: [[0.085, 0.07, 0.1], [-0.085, 0.07, 0.1], [0.08, 0.07, -0.1], [-0.08, 0.07, -0.1]], tailAt: [0, 0.12, -0.17], wingsAt: [0.025, 0.19, 0.06], shadow: 0.22, ink: 0.022,
  },
];

KINDS.push(...WILD, ...SEA, ...ORCHARD, ...YARD);       // always last: an animal's number follows from its place in this list
export const KIND = {};
for (const k of KINDS) { KIND[k.id] = k; Object.assign(k, LEAVES[k.id]); }
