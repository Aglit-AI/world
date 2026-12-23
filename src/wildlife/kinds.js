// Aglitica's native hybrids: every kind is our own design (shape, colours, habits, name). No borrowed creatures.
// Feet at y = 0, facing +Z. Pivots: headAt / legsAt (hips) / tailAt / wingsAt, in metres. build.* draw on a sketch pad (body.js).
//
// Fields: id, name, biome, small (can be carried), size (whole-animal scale), herd [min,max] adults, herds (groups per region),
// babies (per group), gait (plod | strut | glide | flit | trot | hop | wade), speed m/s, seg (seconds per wander step),
// temper (calm | shy | curious), swims, night (awake at night), habits (idle animations), voice, food (item ids it likes),
// flee { style (tuck | roll | zigzag | slide | bound | stampede | fly | dive), at: metres it lets somebody walk up to it (0: does not
//   mind), loud: metres for somebody running, riding or fighting, speed m/s, secs, herd: the whole group goes },
// drop { id, name, icon, desc } (shed now and then, never by hurting it), line (the journal's note).
const PI = Math.PI;

export const KINDS = [
  // ---------------------------------------------------------------- marsh: a duck under a turtle shell, but its own thing:
  // tall-necked and lilac, a terracotta dome ringed in mustard, a teal scoop of a beak, plodding turtle legs and a crest.
  {
    id: 'domewaddle', name: 'Domewaddle', biome: 'marsh', small: false, size: 1.1, herd: [2, 4], herds: 3, babies: 2,
    gait: 'plod', speed: 0.7, seg: 11, temper: 'shy', swims: true, habits: ['look', 'peck', 'tuck', 'preen'], flee: { style: 'tuck', at: 3, loud: 8, speed: 0.4, secs: 3.5 },
    voice: { kind: 'honk', f: 260, len: 0.32, vol: 0.5 }, food: ['glowcap', 'fen_lotus', 'silverfin'],
    drop: { id: 'dome_chip', name: 'Dome Chip', icon: 'shell', desc: 'A flake of terracotta shell. Domewaddles shed one every spring and pretend they did not.' },
    line: 'Pulls its head in when embarrassed, which is often. Floats like a teapot.',
    headAt: [0, 0.42, 0.3], legsAt: [[0.19, 0.2, 0.18], [-0.19, 0.2, 0.18], [0.19, 0.2, -0.18], [-0.19, 0.2, -0.18]], tailAt: [0, 0.3, -0.38],
    shadow: 0.45,
    build: {
      body(s) {
        s.ball('#b8acd6', { y: 0.36, sx: 0.3, sy: 0.24, sz: 0.38 })
          .ball('#efe4cf', { y: 0.29, z: 0.1, sx: 0.25, sy: 0.17, sz: 0.3 })
          .dome('#d96f4a', { y: 0.39, sx: 0.37, sy: 0.32, sz: 0.45 })
          .ring('#f0c24a', { y: 0.4, rx: PI / 2, sx: 0.37, sy: 0.45, sz: 0.22 });
        for (const [x, y, z] of [[0, 0.7, 0], [0.19, 0.6, 0.14], [-0.19, 0.6, 0.14], [0.19, 0.6, -0.17], [-0.19, 0.6, -0.17], [0, 0.6, -0.3], [0, 0.61, 0.28]])
          s.ball('#f0c24a', { x, y, z, sx: 0.07, sy: 0.035, sz: 0.07 });
      },
      head(s) {
        s.cyl('#b8acd6', { y: 0.17, z: 0.03, sx: 0.065, sy: 0.36, sz: 0.065, rx: 0.22 })
          .ball('#b8acd6', { y: 0.38, z: 0.1, sx: 0.12, sy: 0.11, sz: 0.13 })
          .ball('#4fb8b0', { y: 0.345, z: 0.25, sx: 0.1, sy: 0.034, sz: 0.11 })
          .cone('#f0c24a', { y: 0.52, z: 0.06, sx: 0.025, sy: 0.12, sz: 0.025, rx: -0.45 })
          .cone('#f0c24a', { x: 0.03, y: 0.5, z: 0.03, sx: 0.02, sy: 0.09, sz: 0.02, rx: -0.6, rz: -0.3 })
          .cone('#f0c24a', { x: -0.03, y: 0.5, z: 0.03, sx: 0.02, sy: 0.09, sz: 0.02, rx: -0.6, rz: 0.3 })
          .eyes(0.405, 0.2, 0.062, 0.03, '#2a1e3a', { blush: '#f6a0b8' });
      },
      leg(s) { s.cyl('#8fa07a', { y: -0.1, sx: 0.06, sy: 0.2, sz: 0.06 }).ball('#7d8e68', { y: -0.19, z: 0.03, sx: 0.08, sy: 0.03, sz: 0.09 }); },
      tail(s) { s.cone('#8fa07a', { z: -0.06, rx: -PI / 2, sx: 0.045, sy: 0.14, sz: 0.045 }); },
    },
  },
  // ---------------------------------------------------------------- meadow: buffalo front, hen back. Struts and head-bobs, bellows then clucks.
  {
    id: 'cluckhorn', name: 'Cluckhorn', biome: 'meadow', small: false, size: 1, herd: [3, 5], herds: 3, babies: 3,
    gait: 'strut', speed: 1.1, seg: 9, temper: 'calm', habits: ['peck', 'scratch', 'look', 'fluff'], flee: { style: 'stampede', at: 0, loud: 7, speed: 7, secs: 3, herd: true },
    voice: { kind: 'bellowcluck', f: 95, len: 0.55, vol: 0.6 }, food: ['meadow_wheat', 'sunberry'],
    drop: { id: 'cluckhorn_tuft', name: 'Cluckhorn Tuft', icon: 'wool', desc: 'Shaggy mane wool with a feather stuck in it. Warm, springy, faintly smells of hay.' },
    line: 'Bellows like a mountain, then clucks like it meant to. Will defend a single seed to the death.',
    headAt: [0, 1.2, 0.52], legsAt: [[0.17, 0.62, 0.02], [-0.17, 0.62, 0.02]], tailAt: [0, 1.05, -0.55],
    shadow: 0.7, ink: 0.035,
    build: {
      body(s) {
        s.ball('#b5643a', { y: 0.95, z: -0.14, sx: 0.42, sy: 0.4, sz: 0.5 })
          .ball('#f2dcb8', { y: 0.82, z: 0.05, sx: 0.34, sy: 0.3, sz: 0.4 })
          .hi('#5a3a2a', { y: 1.06, z: 0.22, sx: 0.5, sy: 0.48, sz: 0.42 })
          .ball('#4a2e22', { x: 0.25, y: 1.3, z: 0.25, s: 0.2 }).ball('#4a2e22', { x: -0.25, y: 1.3, z: 0.25, s: 0.2 })
          .ball('#4a2e22', { y: 1.42, z: 0.12, s: 0.22 }).ball('#4a2e22', { y: 0.8, z: 0.42, sx: 0.3, sy: 0.22, sz: 0.18 })
          .pair('ball', '#9a4e2c', { x: 0.38, y: 0.93, z: -0.18, sx: 0.1, sy: 0.24, sz: 0.36, rx: 0.2 });
      },
      head(s) {
        s.ball('#5a3a2a', { y: 0.05, z: 0.08, sx: 0.2, sy: 0.19, sz: 0.2 })
          .ball('#7a5240', { y: -0.04, z: 0.22, sx: 0.14, sy: 0.1, sz: 0.1 })
          .cone('#f2b33d', { y: -0.02, z: 0.34, rx: PI / 2, sx: 0.05, sy: 0.1, sz: 0.035 })
          .pair('cone', '#f3e6c4', { x: 0.22, y: 0.13, z: 0.05, rz: -1.15, sx: 0.05, sy: 0.24, sz: 0.05 })
          .pair('cone', '#f3e6c4', { x: 0.34, y: 0.25, z: 0.05, rz: -0.15, sx: 0.035, sy: 0.14, sz: 0.035 })
          .ball('#e0473f', { y: 0.24, z: 0.12, s: 0.05 }).ball('#e0473f', { y: 0.26, z: 0.05, s: 0.055 }).ball('#e0473f', { y: 0.24, z: -0.02, s: 0.045 })
          .ball('#e0473f', { y: -0.15, z: 0.23, sx: 0.04, sy: 0.07, sz: 0.03 })
          .ball('#4a2e22', { y: 0.2, z: 0.15, sx: 0.12, sy: 0.07, sz: 0.08 })
          .eyes(0.08, 0.25, 0.1, 0.035);
      },
      leg(s) {
        s.ball('#b5643a', { y: -0.05, sx: 0.12, sy: 0.15, sz: 0.12 })
          .cyl('#f2b33d', { y: -0.33, sx: 0.045, sy: 0.5, sz: 0.045 })
          .box('#f2b33d', { y: -0.6, z: 0.08, sx: 0.035, sy: 0.025, sz: 0.17 })
          .box('#f2b33d', { x: 0.05, y: -0.6, z: 0.06, sx: 0.03, sy: 0.025, sz: 0.14, ry: 0.5 })
          .box('#f2b33d', { x: -0.05, y: -0.6, z: 0.06, sx: 0.03, sy: 0.025, sz: 0.14, ry: -0.5 })
          .box('#f2b33d', { y: -0.6, z: -0.05, sx: 0.03, sy: 0.025, sz: 0.08 });
      },
      tail(s) {
        const C = ['#f5ead2', '#c9662f', '#e0a640', '#c9662f', '#f5ead2'];
        for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.32; s.cone(C[i], { x: Math.sin(a) * 0.12, y: 0.24, z: -0.08, rx: -0.55, rz: -a, sx: 0.08, sy: 0.55, sz: 0.03 }); }
      },
    },
  },
  // ---------------------------------------------------------------- meadow: a sheep's face on a snail's foot, its fleece grown in a coil.
  {
    id: 'fleecoil', name: 'Fleecoil', biome: 'meadow', small: true, size: 1.2, herd: [3, 5], herds: 3, babies: 1,
    gait: 'glide', speed: 0.35, seg: 14, temper: 'calm', habits: ['graze', 'stalks', 'hide'], flee: { style: 'tuck', at: 0, loud: 7, speed: 0, secs: 4 },
    voice: { kind: 'bleat', f: 520, len: 0.4, vol: 0.4 }, food: ['meadow_wheat', 'sunberry'],
    drop: { id: 'coil_wool', name: 'Coil Wool', icon: 'wool', desc: 'Pre-spiralled wool. Knitters argue whether this is cheating.' },
    line: 'Grows its wool in a perfect spiral and then has to carry it everywhere. Very proud. Very slow.',
    headAt: [0, 0.24, 0.27], shadow: 0.3,
    build: {
      body(s) {
        s.ball('#f1c7b0', { y: 0.06, z: -0.02, sx: 0.13, sy: 0.07, sz: 0.34 })
          .ball('#f1c7b0', { y: 0.15, z: 0.21, sx: 0.09, sy: 0.13, sz: 0.09 })
          .ring('#fbf7ef', { y: 0.3, z: -0.07, ry: PI / 2, sx: 0.16, sy: 0.16, sz: 0.25 })
          .ball('#efe6d6', { y: 0.3, z: -0.07, sx: 0.09, sy: 0.08, sz: 0.08 });
        for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; s.ball(i % 2 ? '#fbf7ef' : '#f4eee2', { y: 0.3 + Math.sin(a) * 0.17, z: -0.07 + Math.cos(a) * 0.17, sx: 0.1, sy: 0.075, sz: 0.075 }); }
        s.ball('#fbf7ef', { y: 0.33, z: -0.02, sx: 0.06, sy: 0.05, sz: 0.05 });
      },
      head(s) {
        s.ball('#4a3a3a', { y: 0.03, z: 0.04, sx: 0.075, sy: 0.07, sz: 0.08 })
          .ball('#6a5555', { y: 0.0, z: 0.1, sx: 0.05, sy: 0.04, sz: 0.04 })
          .ball('#fbf7ef', { y: 0.085, z: 0.02, sx: 0.07, sy: 0.045, sz: 0.06 })
          .pair('ball', '#4a3a3a', { x: 0.08, y: 0.03, z: 0.0, sx: 0.045, sy: 0.015, sz: 0.025, rz: 0.4 })
          .pair('cyl', '#f1c7b0', { x: 0.035, y: 0.15, z: 0.03, rz: -0.25, sx: 0.012, sy: 0.12, sz: 0.012 })
          .pair('ball', '#f1c7b0', { x: 0.052, y: 0.21, z: 0.035, s: 0.025 })
          .pair('ball', '#2a1e3a', { x: 0.054, y: 0.212, z: 0.052, sx: 0.015, sy: 0.018, sz: 0.012 })
          .pair('ball', '#fffaf2', { x: 0.05, y: 0.218, z: 0.06, s: 0.006 })
          .pair('ball', '#f2a6b8', { x: 0.05, y: 0.0, z: 0.09, sx: 0.016, sy: 0.009, sz: 0.008 });
      },
    },
  },
  // ---------------------------------------------------------------- highlands: a dusk-violet fox kit with soft moth wings and feathery antennae.
  {
    id: 'mothkit', name: 'Mothkit', biome: 'highlands', small: true, size: 1.3, herd: [2, 4], herds: 3, babies: 1,
    gait: 'flit', speed: 1.6, seg: 8, temper: 'curious', night: true, habits: ['look', 'flap', 'groom', 'pounce'], flee: { style: 'fly', at: 0, loud: 7, speed: 5, secs: 3 },
    voice: { kind: 'trill', f: 1500, len: 0.3, vol: 0.35 }, food: ['honeycomb', 'pine_nut'],
    drop: { id: 'dusk_scale', name: 'Dusk Scale', icon: 'feather', desc: 'Wing dust from a Mothkit. Shimmers violet, sticks to everything, especially noses.' },
    line: 'Comes out at dusk to follow lanterns, then you. Sneezes if you blow on its wings.',
    headAt: [0, 0.3, 0.2], legsAt: [[0.06, 0.16, 0.1], [-0.06, 0.16, 0.1], [0.06, 0.16, -0.1], [-0.06, 0.16, -0.1]],
    tailAt: [0, 0.24, -0.18], wingsAt: [0.06, 0.32, 0], shadow: 0.22, ink: 0.025,
    build: {
      body(s) {
        s.ball('#7f6bb8', { y: 0.22, sx: 0.12, sy: 0.11, sz: 0.2 })
          .ball('#f4e7d8', { y: 0.18, z: 0.05, sx: 0.1, sy: 0.08, sz: 0.15 })
          .ball('#fbf6ff', { y: 0.28, z: 0.13, sx: 0.14, sy: 0.1, sz: 0.08 })
          .pair('ball', '#fbf6ff', { x: 0.08, y: 0.25, z: 0.12, s: 0.06 });
      },
      head(s) {
        s.ball('#7f6bb8', { y: 0.04, z: 0.03, sx: 0.1, sy: 0.09, sz: 0.09 })
          .cone('#f4e7d8', { y: 0.01, z: 0.12, rx: PI / 2, sx: 0.04, sy: 0.08, sz: 0.035 })
          .ball('#3a2a4a', { y: 0.015, z: 0.16, s: 0.014 })
          .pair('cone', '#7f6bb8', { x: 0.06, y: 0.12, z: 0, rz: -0.3, sx: 0.035, sy: 0.08, sz: 0.02 })
          .pair('cone', '#f4c6e0', { x: 0.06, y: 0.115, z: 0.008, rz: -0.3, sx: 0.02, sy: 0.05, sz: 0.01 })
          .pair('cyl', '#e8c86a', { x: 0.03, y: 0.16, z: 0.05, rz: -0.35, rx: 0.35, sx: 0.006, sy: 0.14, sz: 0.006 })
          .pair('cone', '#e8c86a', { x: 0.058, y: 0.23, z: 0.085, rz: -0.35, rx: 0.35, sx: 0.028, sy: 0.08, sz: 0.007 })
          .eyes(0.06, 0.1, 0.045, 0.026, '#2a1e3a', { tall: 1.3, blush: '#ff9fc0' });
      },
      wing(s) {
        s.ball('#7fc4c0', { x: 0.2, y: 0.03, z: -0.02, sx: 0.2, sy: 0.014, sz: 0.15, rz: 0.15 })
          .ball('#5ea9b0', { x: 0.14, y: 0, z: -0.15, sx: 0.13, sy: 0.012, sz: 0.1, rz: 0.1 })
          .ball('#f59ab8', { x: 0.24, y: 0.05, z: -0.02, sx: 0.05, sy: 0.016, sz: 0.05 })
          .ball('#3a2a4a', { x: 0.24, y: 0.055, z: -0.02, sx: 0.022, sy: 0.016, sz: 0.022 });
      },
      tail(s) { s.ball('#7f6bb8', { y: 0.06, z: -0.12, sx: 0.07, sy: 0.07, sz: 0.15, rx: 0.5 }).ball('#f4e7d8', { y: 0.13, z: -0.24, s: 0.05 }); },
      leg(s) { s.cyl('#6a58a0', { y: -0.08, sx: 0.022, sy: 0.16, sz: 0.022 }).ball('#4e4080', { y: -0.155, z: 0.012, sx: 0.03, sy: 0.018, sz: 0.035 }); },
    },
  },
  // ---------------------------------------------------------------- badlands: a pangolin's roof of kiln-red scales behind a great painted fruit-bird beak.
  {
    id: 'kilnscale', name: 'Kilnscale', biome: 'badlands', small: false, size: 1.25, herd: [2, 3], herds: 3, babies: 1,
    gait: 'trot', speed: 0.9, seg: 10, temper: 'shy', habits: ['peck', 'look', 'scratch', 'wiggle'], flee: { style: 'roll', at: 4, loud: 10, speed: 6, secs: 3 },
    voice: { kind: 'rattle', f: 210, len: 0.5, vol: 0.45 }, food: ['ashpepper', 'emberroot'],
    drop: { id: 'kiln_scale', name: 'Kiln Scale', icon: 'scale', desc: 'A fired-clay scale, still warm. Kilnscales grow a new row every summer and leave the old one by the path.' },
    line: 'Cracks lava nuts with that beak. When startled it becomes a wheel and lets the hill decide.',
    headAt: [0, 0.34, 0.36], legsAt: [[0.15, 0.2, 0.2], [-0.15, 0.2, 0.2], [0.15, 0.2, -0.2], [-0.15, 0.2, -0.2]], tailAt: [0, 0.32, -0.38], shadow: 0.45,
    build: {
      body(s) {
        s.ball('#6b3f38', { y: 0.34, sx: 0.22, sy: 0.21, sz: 0.42 }).ball('#f3d7ad', { y: 0.25, z: 0.03, sx: 0.18, sy: 0.14, sz: 0.37 });
        const C = ['#c25a3a', '#e0914c', '#a5472f'];
        for (let r = 0; r < 6; r++) for (let i = -2; i <= 2; i++) {
          const z = 0.32 - r * 0.13, a = (i + (r % 2 ? 0.5 : 0)) * 0.55, w = Math.sqrt(Math.max(0.12, 1 - (z / 0.46) ** 2)); if (Math.abs(a) > 1.3) continue;
          s.ball(C[(r + i + 6) % 3], { x: Math.sin(a) * 0.235 * w, y: 0.34 + Math.cos(a) * 0.225 * w, z: z - 0.03, rx: 0.32, rz: -a, sx: 0.085, sy: 0.026, sz: 0.115 });
        }
      },
      head(s) {
        s.ball('#6b3f38', { y: 0.04, z: 0.05, sx: 0.13, sy: 0.125, sz: 0.14 }).ball('#c25a3a', { y: 0.13, z: 0.0, sx: 0.1, sy: 0.035, sz: 0.12, rx: 0.2 })
          .pair('ball', '#fbead0', { x: 0.075, y: 0.05, z: 0.1, sx: 0.06, sy: 0.075, sz: 0.06 })
          .cone('#ffb23a', { y: 0.02, z: 0.3, rx: PI / 2 + 0.12, sx: 0.075, sy: 0.34, sz: 0.1 }).ball('#ffb23a', { y: 0.03, z: 0.17, sx: 0.076, sy: 0.1, sz: 0.07 })
          .ball('#e8503a', { y: 0.032, z: 0.235, sx: 0.068, sy: 0.088, sz: 0.028 }).ball('#2e2228', { y: 0.0, z: 0.445, sx: 0.028, sy: 0.034, sz: 0.045 })
          .eyes(0.07, 0.145, 0.095, 0.032);
      },
      leg(s) { s.cyl('#6b3f38', { y: -0.1, sx: 0.052, sy: 0.2, sz: 0.052 }).ball('#6b3f38', { y: -0.17, z: 0.02, sx: 0.07, sy: 0.035, sz: 0.08 }); for (const x of [-0.035, 0, 0.035]) s.cone('#f3d7ad', { x, y: -0.18, z: 0.1, rx: PI / 2, sx: 0.014, sy: 0.05, sz: 0.014 }); },
      tail(s) { for (let i = 0; i < 5; i++) s.ball(['#c25a3a', '#e0914c', '#a5472f'][i % 3], { y: -0.02 - i * 0.035 + i * i * 0.008, z: -i * 0.1, sx: 0.15 - i * 0.024, sy: 0.075 - i * 0.01, sz: 0.1 }); },
    },
  },
  // ---------------------------------------------------------------- badlands: a desert hare with a gecko's banded, fat tail, spots and round toe pads.
  {
    id: 'jackadune', name: 'Jackadune', biome: 'badlands', small: true, size: 1.45, herd: [3, 5], herds: 3, babies: 2,
    gait: 'hop', speed: 1.5, seg: 7, temper: 'shy', habits: ['look', 'groom', 'wiggle', 'scratch'], flee: { style: 'zigzag', at: 6, loud: 13, speed: 8, secs: 2.4 },
    voice: { kind: 'chitter', f: 900, len: 0.35, vol: 0.35 }, food: ['ashpepper', 'sunberry'],
    drop: { id: 'dune_band', name: 'Dune Band', icon: 'scale', desc: 'A shed ring of striped tail skin. It still wriggles a little if you tell it a secret.' },
    line: 'Can sit on a wall. Can also sit on the other side of the wall before you finish this sentence.',
    headAt: [0, 0.29, 0.13], legsAt: [[0.055, 0.1, 0.13], [-0.055, 0.1, 0.13], [0.1, 0.13, -0.08], [-0.1, 0.13, -0.08]], tailAt: [0, 0.13, -0.18], shadow: 0.24, ink: 0.025,
    build: {
      body(s) {
        s.ball('#ecb86c', { y: 0.18, z: -0.04, sx: 0.125, sy: 0.125, sz: 0.18, rx: -0.3 }).ball('#fdebcb', { y: 0.16, z: 0.03, sx: 0.095, sy: 0.1, sz: 0.14, rx: -0.4 })
          .pair('ball', '#ecb86c', { x: 0.09, y: 0.14, z: -0.09, sx: 0.06, sy: 0.09, sz: 0.1 });
        for (const [x, y, z, r] of [[0.05, 0.3, -0.05, 0.026], [-0.06, 0.28, -0.1, 0.022], [0, 0.29, -0.14, 0.026], [0.085, 0.235, -0.15, 0.02], [-0.03, 0.31, 0, 0.018]]) s.ball('#3f9a92', { x, y, z, s: r });
      },
      head(s) {
        s.ball('#ecb86c', { y: 0.05, z: 0.04, sx: 0.1, sy: 0.088, sz: 0.105 }).ball('#fdebcb', { y: 0.02, z: 0.1, sx: 0.065, sy: 0.045, sz: 0.055 }).ball('#c2577a', { y: 0.045, z: 0.153, sx: 0.016, sy: 0.011, sz: 0.01 })
          .pair('ball', '#ecb86c', { x: 0.062, y: 0.235, z: -0.03, rz: -0.24, rx: -0.2, sx: 0.036, sy: 0.15, sz: 0.018 }).pair('ball', '#f3a39a', { x: 0.061, y: 0.235, z: -0.017, rz: -0.24, rx: -0.2, sx: 0.022, sy: 0.115, sz: 0.012 })
          .pair('ball', '#7a4a5a', { x: 0.095, y: 0.355, z: -0.056, rz: -0.24, rx: -0.2, sx: 0.022, sy: 0.034, sz: 0.018 })
          .pair('ball', '#ffcf4a', { x: 0.068, y: 0.075, z: 0.095, sx: 0.036, sy: 0.042, sz: 0.03 }).pair('ball', '#2a1e3a', { x: 0.078, y: 0.075, z: 0.12, sx: 0.011, sy: 0.034, sz: 0.012 }).pair('ball', '#fffaf2', { x: 0.074, y: 0.093, z: 0.125, s: 0.009 });
      },
      leg(s) { s.cyl('#ecb86c', { y: -0.05, sx: 0.024, sy: 0.1, sz: 0.024 }).ball('#fdebcb', { y: -0.095, z: 0.025, sx: 0.034, sy: 0.018, sz: 0.055 }); for (const x of [-0.026, 0, 0.026]) s.ball('#3f9a92', { x, y: -0.095, z: 0.075, s: 0.014 }); },
      tail(s) { for (let i = 0; i < 7; i++) s.ball(i % 2 ? '#7a4a5a' : '#ecb86c', { y: -0.05 + i * i * 0.007, z: -0.02 - i * 0.052, sx: 0.06 - Math.abs(i - 2) * 0.0085, sy: 0.055 - Math.abs(i - 2) * 0.008, sz: 0.036 }); },
    },
  },
  // ---------------------------------------------------------------- peak: a round snow seal with an owl's heart-shaped face and feathered flippers.
  {
    id: 'hushfin', name: 'Hushfin', biome: 'peak', small: false, size: 1.35, herd: [3, 5], herds: 3, babies: 2,
    gait: 'glide', speed: 0.6, seg: 12, temper: 'curious', swims: true, habits: ['look', 'tilt', 'flap', 'puff'], flee: { style: 'slide', at: 0, loud: 7, speed: 7, secs: 2.6 },
    voice: { kind: 'hoot', f: 330, len: 0.7, vol: 0.45 }, food: ['silverfin', 'frostmint'],
    drop: { id: 'hush_down', name: 'Hush Down', icon: 'feather', desc: 'A flipper feather so soft it makes no sound when dropped, including on a drum.' },
    line: 'Turns its head all the way round to see who is there, then slides downhill to think about it.',
    headAt: [0, 0.36, 0.3], tailAt: [0, 0.13, -0.42], wingsAt: [0.2, 0.2, 0.12], shadow: 0.45,
    build: {
      body(s) {
        s.ball('#eef3fb', { y: 0.22, sx: 0.26, sy: 0.22, sz: 0.46 }).ball('#c3d0e6', { y: 0.27, z: -0.05, sx: 0.235, sy: 0.19, sz: 0.4 }).ball('#ffffff', { y: 0.2, z: 0.18, sx: 0.23, sy: 0.19, sz: 0.27 });
        for (const [x, z] of [[0, 0.1], [0.09, 0.02], [-0.09, 0.02], [0, -0.08], [0.1, -0.16], [-0.1, -0.16], [0, -0.25]]) s.ball('#8396bd', { x, y: 0.455 - Math.abs(x) * 0.42 - Math.max(0, -z) * 0.24, z, sx: 0.038, sy: 0.014, sz: 0.026, rz: -x * 3 });
      },
      head(s) {
        s.ball('#dbe5f4', { y: 0.06, z: 0.02, sx: 0.2, sy: 0.185, sz: 0.18 }).pair('ball', '#8396bd', { x: 0.075, y: 0.075, z: 0.1, sx: 0.112, sy: 0.128, sz: 0.09, rz: -0.25 }).pair('ball', '#ffffff', { x: 0.072, y: 0.07, z: 0.125, sx: 0.097, sy: 0.113, sz: 0.085, rz: -0.25 })
          .cone('#f3b445', { y: 0.015, z: 0.225, rx: PI - 0.25, sx: 0.022, sy: 0.07, sz: 0.026 }).pair('cone', '#8396bd', { x: 0.13, y: 0.225, z: 0.02, rz: -0.5, sx: 0.04, sy: 0.13, sz: 0.03 })
          .eyes(0.075, 0.2, 0.078, 0.043, '#26365e', { blush: '#f7b3c6' });
      },
      wing(s) { s.ball('#c3d0e6', { x: 0.11, y: -0.07, z: -0.02, rz: -0.55, sx: 0.15, sy: 0.028, sz: 0.1 }); for (let i = 0; i < 4; i++) s.ball(i % 2 ? '#8396bd' : '#eef3fb', { x: 0.2 - i * 0.022, y: -0.13 + i * 0.012, z: 0.03 - i * 0.055, rz: -0.55, ry: 0.35, sx: 0.075, sy: 0.018, sz: 0.027 }); },
      tail(s) { s.pair('ball', '#c3d0e6', { x: 0.075, y: -0.03, z: -0.1, ry: -0.5, sx: 0.06, sy: 0.025, sz: 0.13 }).pair('ball', '#8396bd', { x: 0.115, y: -0.032, z: -0.18, ry: -0.5, sx: 0.036, sy: 0.02, sz: 0.06 }); },
    },
  },
  // ---------------------------------------------------------------- peak: a penguin's walk, a mountain ram's curled horns and woolly collar. Marches in lines.
  {
    id: 'curlbeak', name: 'Curlbeak', biome: 'peak', small: false, size: 1.2, herd: [5, 7], herds: 3, babies: 2,
    gait: 'strut', speed: 0.8, seg: 11, temper: 'calm', swims: true, habits: ['look', 'preen', 'fluff', 'bow'], flee: { style: 'slide', at: 0, loud: 5, speed: 6.5, secs: 2.8, herd: true },
    voice: { kind: 'bleat', f: 300, len: 0.5, vol: 0.45 }, food: ['silverfin', 'frostmint'],
    drop: { id: 'collar_wool', name: 'Collar Wool', icon: 'wool', desc: 'Snow-dry wool from a Curlbeak\'s ruff. Smells of fish and good manners.' },
    line: 'Bows before it butts heads. Loses anyway, falls over, and slides home on its belly.',
    headAt: [0, 0.76, 0.03], legsAt: [[0.1, 0.1, 0.03], [-0.1, 0.1, 0.03]], tailAt: [0, 0.2, -0.2], wingsAt: [0.22, 0.58, 0.01], shadow: 0.36,
    build: {
      body(s) {
        s.hi('#44588c', { y: 0.4, sx: 0.245, sy: 0.33, sz: 0.225 }).ball('#fff5e2', { y: 0.37, z: 0.065, sx: 0.205, sy: 0.285, sz: 0.19 });
        for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2; s.ball(i % 2 ? '#fbf7ef' : '#e9e1d3', { x: Math.sin(a) * 0.16, y: 0.655 + Math.cos(a) * -0.025, z: Math.cos(a) * 0.15 + 0.01, s: 0.075 }); }
      },
      head(s) {
        s.ball('#44588c', { y: 0.06, z: 0, sx: 0.155, sy: 0.15, sz: 0.15 }).pair('ball', '#fff5e2', { x: 0.06, y: 0.045, z: 0.07, sx: 0.08, sy: 0.09, sz: 0.085 }).ball('#fbf7ef', { y: 0.2, z: 0.0, sx: 0.08, sy: 0.05, sz: 0.08 })
          .cone('#ff9d3f', { y: 0.02, z: 0.2, rx: PI / 2 + 0.2, sx: 0.04, sy: 0.14, sz: 0.032 }).eyes(0.075, 0.137, 0.066, 0.028, '#2a1e3a', { blush: '#ffb0a0' });
        for (let i = 0; i < 9; i++) { const a = 1.9 + i * 0.56, r = 0.115 - i * 0.0065; s.pair('ball', i % 2 ? '#c99a62' : '#e6c084', { x: 0.15 + i * 0.009, y: 0.06 + Math.sin(a) * r, z: -0.03 + Math.cos(a) * r, s: 0.05 - i * 0.0035 }); }
      },
      wing(s) { s.ball('#44588c', { x: 0.035, y: -0.14, rz: 0.2, sx: 0.028, sy: 0.17, sz: 0.085 }).ball('#fff5e2', { x: 0.02, y: -0.15, rz: 0.2, sx: 0.022, sy: 0.14, sz: 0.066 }); },
      leg(s) { s.cyl('#ff9d3f', { y: -0.04, sx: 0.03, sy: 0.08, sz: 0.03 }).ball('#ff9d3f', { y: -0.085, z: 0.04, sx: 0.07, sy: 0.02, sz: 0.09 }); },
      tail(s) { s.ball('#fbf7ef', { z: -0.03, s: 0.075 }).ball('#e9e1d3', { y: 0.04, z: -0.05, s: 0.05 }); },
    },
  },
  // ---------------------------------------------------------------- highlands: a slim deer under a squirrel's huge plume, with twigs in leaf for antlers.
  {
    id: 'plumebuck', name: 'Plumebuck', biome: 'highlands', small: false, size: 1.35, herd: [3, 5], herds: 3, babies: 1,
    gait: 'trot', speed: 1.3, seg: 10, temper: 'shy', habits: ['graze', 'look', 'groom', 'graze'], flee: { style: 'bound', at: 8, loud: 16, speed: 9, secs: 2.6, herd: true },
    voice: { kind: 'whistle', f: 620, len: 0.45, vol: 0.4 }, food: ['pine_nut', 'honeycomb'],
    drop: { id: 'plume_hair', name: 'Plume Hair', icon: 'feather', desc: 'One long russet hair. Tie it to a kite and the kite behaves.' },
    line: 'Buries nuts, forgets them, and so plants the forest. The leaves on its antlers turn in autumn.',
    headAt: [0, 0.72, 0.27], legsAt: [[0.085, 0.5, 0.2], [-0.085, 0.5, 0.2], [0.085, 0.5, -0.2], [-0.085, 0.5, -0.2]], tailAt: [0, 0.62, -0.28], shadow: 0.42, ink: 0.026,
    build: {
      body(s) {
        s.ball('#c4703e', { y: 0.6, sx: 0.15, sy: 0.155, sz: 0.32 }).ball('#fbe9cf', { y: 0.545, z: 0.03, sx: 0.12, sy: 0.115, sz: 0.27 }).ball('#fbe9cf', { y: 0.65, z: 0.25, sx: 0.1, sy: 0.13, sz: 0.085 }).pair('ball', '#c4703e', { x: 0.075, y: 0.55, z: -0.19, sx: 0.075, sy: 0.12, sz: 0.11 });
        for (const [x, z] of [[0.06, 0.05], [-0.06, 0.0], [0.07, -0.1], [-0.07, -0.14], [0.01, -0.05]]) s.ball('#fbe9cf', { x, y: 0.745 - Math.abs(x) * 0.3, z, sx: 0.022, sy: 0.012, sz: 0.022 });
      },
      head(s) {
        s.cyl('#c4703e', { y: 0.09, z: 0.03, rx: 0.35, sx: 0.062, sy: 0.27, sz: 0.066 }).ball('#c4703e', { y: 0.25, z: 0.09, sx: 0.09, sy: 0.088, sz: 0.1 }).ball('#fbe9cf', { y: 0.222, z: 0.17, sx: 0.052, sy: 0.045, sz: 0.07 }).ball('#3a2430', { y: 0.24, z: 0.235, sx: 0.02, sy: 0.015, sz: 0.013 })
          .pair('ball', '#c4703e', { x: 0.115, y: 0.31, z: 0.045, rz: -1.0, sx: 0.034, sy: 0.075, sz: 0.018 }).pair('ball', '#f6b6a6', { x: 0.115, y: 0.308, z: 0.056, rz: -1.0, sx: 0.02, sy: 0.05, sz: 0.012 })
          .pair('cyl', '#7a5238', { x: 0.06, y: 0.41, z: 0.06, rz: -0.32, sx: 0.012, sy: 0.2, sz: 0.012 }).pair('cyl', '#7a5238', { x: 0.115, y: 0.44, z: 0.06, rz: -1.0, sx: 0.009, sy: 0.1, sz: 0.009 })
          .pair('ball', '#4fb08a', { x: 0.1, y: 0.525, z: 0.06, rz: -0.5, sx: 0.036, sy: 0.055, sz: 0.02 }).pair('ball', '#7fce8a', { x: 0.165, y: 0.475, z: 0.06, rz: -1.0, sx: 0.028, sy: 0.045, sz: 0.018 }).pair('ball', '#7fce8a', { x: 0.045, y: 0.46, z: 0.075, rz: 0.5, sx: 0.022, sy: 0.038, sz: 0.016 })
          .eyes(0.268, 0.155, 0.062, 0.027, '#2a1e3a', { tall: 1.3 });
      },
      leg(s) { s.cyl('#c4703e', { y: -0.14, sx: 0.032, sy: 0.26, sz: 0.035 }).cyl('#fbe9cf', { y: -0.35, sx: 0.024, sy: 0.2, sz: 0.024 }).ball('#4a3038', { y: -0.47, z: 0.01, sx: 0.034, sy: 0.032, sz: 0.042 }); },
      tail(s) { const P = [[0, 0, 0.055], [0.05, -0.09, 0.08], [0.15, -0.16, 0.11], [0.28, -0.18, 0.13], [0.41, -0.15, 0.13], [0.52, -0.2, 0.11], [0.56, -0.31, 0.08]]; P.forEach(([y, z, r], i) => { s.ball(i > 4 ? '#fbe9cf' : '#d9854c', { y, z, sx: r * 0.8, sy: r, sz: r }); if (i > 1 && i < 6) s.ball('#a5532e', { y, z: z - r * 0.42, sx: r * 0.4, sy: r * 0.95, sz: r * 0.7 }); }); },
    },
  },
  // ---------------------------------------------------------------- crown: a stilt-legged crane with a lemur's masked face and tall ringed tail.
  {
    id: 'ringstilt', name: 'Ringstilt', biome: 'crown', small: false, size: 1.1, herd: [2, 4], herds: 3, babies: 1,
    gait: 'wade', speed: 0.9, seg: 12, temper: 'curious', habits: ['look', 'preen', 'bow', 'flap'], flee: { style: 'fly', at: 0, loud: 9, speed: 7, secs: 3.4 },
    voice: { kind: 'hum', f: 420, len: 0.8, vol: 0.4 }, food: ['sunberry', 'honeycomb'],
    drop: { id: 'ring_feather', name: 'Ring Feather', icon: 'feather', desc: 'Black, white, black, white. Counting the bands is said to help with sleep.' },
    line: 'Lives among the fallen pillars and copies them: very tall, very still, slightly crooked.',
    headAt: [0, 0.98, 0.2], legsAt: [[0.075, 0.76, 0], [-0.075, 0.76, 0]], tailAt: [0, 0.92, -0.26], wingsAt: [0.13, 0.95, 0.03], shadow: 0.34, ink: 0.026,
    build: {
      body(s) { s.ball('#cfc6e8', { y: 0.88, sx: 0.155, sy: 0.155, sz: 0.27, rx: -0.15 }).ball('#fbf6ff', { y: 0.84, z: 0.07, sx: 0.125, sy: 0.12, sz: 0.2 }); for (let i = 0; i < 5; i++) s.ball('#fbf6ff', { x: (i - 2) * 0.045, y: 0.86 - Math.abs(i - 2) * -0.012, z: 0.22 - Math.abs(i - 2) * 0.02, sx: 0.035, sy: 0.07, sz: 0.03 }); },
      head(s) {
        s.cyl('#cfc6e8', { y: 0.1, z: 0.03, rx: 0.3, sx: 0.045, sy: 0.24, sz: 0.045 }).cyl('#cfc6e8', { y: 0.29, z: 0.045, rx: -0.12, sx: 0.04, sy: 0.2, sz: 0.04 })
          .ball('#fbf6ff', { y: 0.43, z: 0.06, sx: 0.115, sy: 0.105, sz: 0.105 }).ball('#8d83b0', { y: 0.49, z: 0.02, sx: 0.1, sy: 0.06, sz: 0.09 }).pair('ball', '#453c60', { x: 0.052, y: 0.445, z: 0.115, sx: 0.045, sy: 0.05, sz: 0.045 })
          .pair('ball', '#ff9f38', { x: 0.053, y: 0.447, z: 0.142, sx: 0.031, sy: 0.034, sz: 0.024 }).pair('ball', '#2a1e3a', { x: 0.053, y: 0.447, z: 0.16, sx: 0.013, sy: 0.018, sz: 0.01 }).pair('ball', '#fffaf2', { x: 0.047, y: 0.462, z: 0.167, s: 0.007 })
          .cone('#453c60', { y: 0.395, z: 0.21, rx: PI / 2 + 0.1, sx: 0.03, sy: 0.15, sz: 0.028 }).pair('ball', '#8d83b0', { x: 0.1, y: 0.53, z: 0.035, sx: 0.045, sy: 0.05, sz: 0.022 }).pair('ball', '#ffe2ee', { x: 0.1, y: 0.53, z: 0.05, sx: 0.027, sy: 0.032, sz: 0.015 });
      },
      wing(s) { s.ball('#8d83b0', { x: 0.03, y: -0.05, z: -0.06, rx: 0.15, sx: 0.035, sy: 0.12, sz: 0.2 }); for (let i = 0; i < 4; i++) s.ball(i % 2 ? '#fbf6ff' : '#453c60', { x: 0.035, y: -0.09 - i * 0.02, z: -0.16 - i * 0.035, rx: 0.35, sx: 0.018, sy: 0.035, sz: 0.11 }); },
      leg(s) { s.ball('#cfc6e8', { y: -0.03, sx: 0.05, sy: 0.08, sz: 0.055 }).cyl('#e79a5a', { y: -0.38, sx: 0.016, sy: 0.72, sz: 0.016 }).ball('#e79a5a', { y: -0.38, s: 0.027 }); for (const a of [-0.5, 0, 0.5]) s.cyl('#e79a5a', { x: Math.sin(a) * 0.06, y: -0.745, z: Math.cos(a) * 0.06, rx: PI / 2, rz: -a, sx: 0.011, sy: 0.12, sz: 0.011 }); },
      tail(s) { for (let i = 0; i < 11; i++) { const a = i / 10; s.ball(i % 2 ? '#fbf6ff' : '#453c60', { y: a * 0.62, z: -0.04 - Math.sin(a * 2.6) * 0.17 + a * a * 0.06, sx: 0.05, sy: 0.043, sz: 0.052 }); } },
    },
  },
  // ---------------------------------------------------------------- marsh: a frilled water-salamander with a beetle's amber wing cases and a firefly's lamp.
  {
    id: 'glimmerfrill', name: 'Glimmerfrill', biome: 'marsh', small: true, size: 1.6, herd: [3, 6], herds: 4, babies: 2,
    gait: 'plod', speed: 0.5, seg: 9, temper: 'curious', swims: true, habits: ['tilt', 'flap', 'wiggle', 'look'], flee: { style: 'dive', at: 0, loud: 7, speed: 2, secs: 4 },
    voice: { kind: 'bloop', f: 480, len: 0.3, vol: 0.35 }, food: ['glowcap', 'fen_lotus'],
    drop: { id: 'lamp_shell', name: 'Lamp Shell', icon: 'shell', desc: 'An amber wing case that holds a little light for about a week.' },
    line: 'Smiles at everyone. When worried it sinks into the mud and leaves only its lamp on, which fools nobody.',
    headAt: [0, 0.13, 0.17], legsAt: [[0.085, 0.07, 0.1], [-0.085, 0.07, 0.1], [0.08, 0.07, -0.1], [-0.08, 0.07, -0.1]], tailAt: [0, 0.12, -0.17], wingsAt: [0.025, 0.19, 0.06], shadow: 0.22, ink: 0.022,
    build: {
      body(s) { s.ball('#f7a8c4', { y: 0.12, sx: 0.095, sy: 0.08, sz: 0.2 }).ball('#ffe3ec', { y: 0.095, z: 0.02, sx: 0.08, sy: 0.06, sz: 0.17 }); },
      head(s) {
        s.ball('#f7a8c4', { y: 0.03, z: 0.05, sx: 0.125, sy: 0.085, sz: 0.1 }).ball('#ffe3ec', { y: 0.0, z: 0.07, sx: 0.105, sy: 0.05, sz: 0.085 });
        for (let i = 0; i < 3; i++) { const a = 0.35 + i * 0.6; s.pair('cone', '#37b8b0', { x: 0.12 + Math.cos(a - 0.3) * 0.055, y: 0.04 + Math.sin(a) * 0.075 - 0.02, z: 0.005 - i * 0.01, rz: a - PI / 2, sx: 0.022, sy: 0.13, sz: 0.012 }).pair('ball', '#8ff0da', { x: 0.125 + Math.cos(a - 0.1) * 0.105, y: 0.03 + Math.sin(a) * 0.125, z: 0.005 - i * 0.01, s: 0.019 }); }
        s.eyes(0.048, 0.128, 0.068, 0.021, '#2a1e3a', { blush: '#ff7fa8' }).ball('#b0527a', { y: 0.008, z: 0.15, sx: 0.03, sy: 0.006, sz: 0.006 });
      },
      wing(s) { s.ball('#f0a030', { x: 0.035, y: 0.005, z: -0.09, ry: -0.12, sx: 0.05, sy: 0.032, sz: 0.115 }).ball('#c4602a', { x: 0.045, y: 0.03, z: -0.06, sx: 0.014, sy: 0.01, sz: 0.018 }).ball('#c4602a', { x: 0.035, y: 0.028, z: -0.13, sx: 0.013, sy: 0.01, sz: 0.016 }); },
      leg(s) { s.cyl('#f7a8c4', { x: 0, y: -0.03, sx: 0.018, sy: 0.07, sz: 0.018 }).ball('#ffe3ec', { y: -0.06, z: 0.015, sx: 0.03, sy: 0.012, sz: 0.032 }); },
      tail(s) { s.ball('#f7a8c4', { z: -0.06, sx: 0.05, sy: 0.05, sz: 0.1 }).ball('#37b8b0', { y: 0.035, z: -0.09, sx: 0.01, sy: 0.05, sz: 0.1 }).ball('#f7a8c4', { y: 0.03, z: -0.16, sx: 0.028, sy: 0.028, sz: 0.06, rx: 0.5 }); },
      glow(s) { s.ball('#f4ff8a', { y: 0.085, z: -0.225, s: 0.058 }).ball('#ffffd8', { y: 0.095, z: -0.215, s: 0.036 }); },
    },
  },
];

export const KIND = {};
for (const k of KINDS) KIND[k.id] = k;
