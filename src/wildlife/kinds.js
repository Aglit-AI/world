// Aglitica's native hybrids: every kind is our own design (shape, colours, habits, name). No borrowed creatures.
// Feet at y = 0, facing +Z. Pivots: headAt / legsAt (hips) / tailAt / wingsAt, in metres. build.* draw on a sketch pad (body.js).
//
// Fields: id, name, biome, small (can be carried), size (whole-animal scale), herd [min,max] adults, herds (groups per region),
// babies (per group), gait (plod | strut | glide | flit | trot | hop | wade), speed m/s, seg (seconds per wander step),
// temper (calm | shy | curious), swims, night (awake at night), habits (idle animations), voice, food (item ids it likes),
// drop { id, name, icon, desc } (shed now and then, never by hurting it), line (the journal's note).
const PI = Math.PI;

export const KINDS = [
  // ---------------------------------------------------------------- marsh: a duck under a turtle shell, but its own thing:
  // tall-necked and lilac, a terracotta dome ringed in mustard, a teal scoop of a beak, plodding turtle legs and a crest.
  {
    id: 'domewaddle', name: 'Domewaddle', biome: 'marsh', small: false, size: 1.1, herd: [2, 4], herds: 3, babies: 2,
    gait: 'plod', speed: 0.7, seg: 11, temper: 'shy', swims: true, habits: ['look', 'peck', 'tuck', 'preen'],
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
    gait: 'strut', speed: 1.1, seg: 9, temper: 'calm', habits: ['peck', 'scratch', 'look', 'fluff'],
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
    gait: 'glide', speed: 0.35, seg: 14, temper: 'calm', habits: ['graze', 'stalks', 'hide'],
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
    gait: 'flit', speed: 1.6, seg: 8, temper: 'curious', night: true, habits: ['look', 'flap', 'groom', 'pounce'],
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
];

export const KIND = {};
for (const k of KINDS) KIND[k.id] = k;
