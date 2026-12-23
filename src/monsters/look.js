// =============================================================================
// monsters/look.js - how each monster is built: plain toon shapes with ink outlines, no textures (Monsters team).
// build(kindId) returns a rig: { root, body, head, legs[], tail, weak, tell, tellMat, ears? }
//   weak  - the group holding its weak point (shrinks when broken)
//   tell  - the part that swells during a windup; tellMat glows with it
// nest(kindId) returns a small nest group for its home.
// Low segment counts on purpose: these are seen often and from afar.
// =============================================================================
import * as THREE from 'three';
import { toonMat, glowMat, addOutline } from '../toon.js';

const S = (r) => new THREE.SphereGeometry(r, 12, 9);
const C = (rt, rb, h, n = 8) => new THREE.CylinderGeometry(rt, rb, h, n);
const K = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n);

function kit(root, ink = 0.04) {
  return (geo, mat, x, y, z, p) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); addOutline(m, ink); (p || root).add(m); return m; };
}
const group = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const glow = (c, e, k = 0.3) => toonMat(c, { unique: true, emissive: e, emissiveIntensity: k });

function eyes(add, p, x, y, z, r = 0.09, white = true) {
  for (const s of [-1, 1]) {
    if (white) add(S(r * 1.5), toonMat('#ffffff'), s * x, y, z, p);
    add(S(r), toonMat('#241f3d'), s * x, y, z + r * 0.9, p);
  }
}
function fourLegs(add, root, mat, foot, pts, len, rad) {
  const legs = [];
  for (const [x, z] of pts) {
    const g = group(root, x, len, z);
    add(C(rad * 0.8, rad, len, 7), mat, 0, -len / 2, 0, g);
    if (foot) add(C(rad * 1.15, rad * 1.2, len * 0.14, 7), foot, 0, -len * 0.95, 0.03, g);
    legs.push(g);
  }
  return legs;
}

// ---------------------------------------------------------------- builders ----------------------------------------------
const BUILD = {
  thistlehop(root) {
    const add = kit(root, 0.03);
    const fur = toonMat('#f3e8d2'), pink = toonMat('#f4b3c2'), dark = toonMat('#8d6f5a');
    const tellMat = glow('#b78be0', '#c58cff', 0.2);
    const body = add(S(0.45), fur, 0, 0.5, 0); body.scale.set(1, 0.95, 1.2);
    const head = group(root, 0, 0.85, 0.38);
    add(S(0.33), fur, 0, 0, 0, head);
    eyes(add, head, 0.15, 0.06, 0.26, 0.06);
    add(S(0.05), pink, 0, -0.05, 0.32, head);
    const ears = [];
    for (const s of [-1, 1]) { const g = group(head, s * 0.12, 0.2, -0.05); const m = add(S(0.12), fur, 0, 0.42, 0, g); m.scale.set(0.6, 3.2, 0.4); add(S(0.08), pink, 0, 0.42, 0.04, g).scale.set(0.5, 2.6, 0.2); ears.push(g); }
    // the crown: a tuft of purple thistle heads it is very proud of
    const tell = group(head, 0, 0.3, 0.05);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; add(S(0.08), tellMat, Math.cos(a) * 0.11, 0.05, Math.sin(a) * 0.11, tell); }
    add(S(0.1), tellMat, 0, 0.12, 0, tell);
    const legs = fourLegs(add, root, fur, dark, [[-0.2, 0.25], [0.2, 0.25], [-0.25, -0.25], [0.25, -0.25]], 0.25, 0.09);
    const weak = group(root, 0, 0.55, -0.55);
    add(S(0.24), toonMat('#ffffff'), 0, 0, 0, weak);
    return { body, head, legs, tail: weak, weak, tell, tellMat, ears };
  },

  haybellow(root) {
    const add = kit(root, 0.05);
    const hay = toonMat('#d8b45a'), moss = toonMat('#7fa35a'), horn = toonMat('#efe2c2'), hoof = toonMat('#5b4636'), nose = toonMat('#c99b84');
    const tellMat = glow('#8fb8ff', '#7fb0ff', 0.25);
    const body = add(S(1.7), hay, 0, 2.2, 0); body.scale.set(1.05, 0.9, 1.35);
    add(S(1.5), moss, 0, 2.9, -0.3).scale.set(0.95, 0.5, 1.2);
    const head = group(root, 0, 2.0, 2.0);
    add(S(0.85), hay, 0, 0, 0.2, head).scale.set(1, 0.9, 1.1);
    add(S(0.5), nose, 0, -0.25, 0.95, head).scale.set(1.1, 0.8, 0.7);
    // a fringe of hay over its eyes, a little parted so it can see
    for (let i = -2; i <= 2; i++) add(K(0.18, 0.8, 5), hay, i * 0.22, 0.2, 0.85, head).rotation.x = Math.PI + 0.3;
    eyes(add, head, 0.32, 0.1, 0.8, 0.08);
    for (const s of [-1, 1]) { const h = add(new THREE.TorusGeometry(0.28, 0.1, 6, 10, Math.PI * 1.4), horn, s * 0.65, 0.55, 0.1, head); h.rotation.set(0, s * 1.2, 0); }
    const legs = fourLegs(add, root, hay, hoof, [[-0.95, 1.1], [0.95, 1.1], [-1.0, -1.1], [1.0, -1.1]], 1.2, 0.36);
    // the bellflower on its back: its tell and its weak point both
    const weak = group(root, 0, 3.5, -0.5);
    add(C(0.08, 0.1, 0.8, 5), moss, 0, 0.3, 0, weak);
    const bell = add(K(0.55, 0.9, 10), tellMat, 0, 0.85, 0, weak); bell.rotation.x = Math.PI;
    add(S(0.12), toonMat('#fff4c9'), 0, 0.4, 0, weak);
    const tail = group(root, 0, 2.4, -2.2);
    add(C(0.06, 0.08, 1.0, 5), hay, 0, -0.4, 0, tail).rotation.x = 0.3;
    add(S(0.22), moss, 0, -0.9, -0.15, tail);
    return { body, head, legs, tail, weak, tell: weak, tellMat };
  },

  conebrisk(root) {
    const add = kit(root, 0.03);
    const scale = toonMat('#8a5a36'), scaleHi = toonMat('#b07a48'), leg = toonMat('#c9a27a'), belly = toonMat('#f1dcc0'), tailc = toonMat('#c8662f');
    const tellMat = glow('#e09b5a', '#ff9a4a', 0.1);
    const body = group(root, 0, 0.95, 0);
    const core = add(S(0.42), scale, 0, 0, 0, body); core.scale.set(0.9, 1.1, 1);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + r * 0.5, y = -0.25 + r * 0.25;
      const m = add(K(0.13, 0.24, 4), r === 1 ? scaleHi : scale, Math.cos(a) * 0.36, y, Math.sin(a) * 0.36, body);
      m.rotation.set(Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9);
    }
    const weak = group(body, 0, -0.3, 0.1);
    add(S(0.25), belly, 0, 0, 0, weak).scale.set(1, 0.6, 1.1);
    const head = group(root, 0, 1.35, 0.35);
    add(S(0.22), scaleHi, 0, 0, 0, head);
    add(K(0.12, 0.3, 6), leg, 0, -0.04, 0.24, head).rotation.x = Math.PI / 2;
    eyes(add, head, 0.11, 0.06, 0.16, 0.06);
    for (const s of [-1, 1]) add(K(0.07, 0.22, 4), scale, s * 0.12, 0.22, -0.02, head);
    const legs = fourLegs(add, root, leg, toonMat('#3c2a1e'), [[-0.18, 0.2], [0.18, 0.2], [-0.18, -0.2], [0.18, -0.2]], 0.62, 0.045);
    const tell = group(root, 0, 1.1, -0.42);
    const t1 = add(S(0.3), tellMat, 0, 0.2, -0.12, tell); t1.scale.set(0.8, 1.4, 0.8);
    add(S(0.16), tailc, 0, 0.55, -0.1, tell);
    return { body, head, legs, tail: tell, weak, tell, tellMat };
  },

  cragwhistle(root) {
    const add = kit(root, 0.045);
    const slate = toonMat('#7d8794'), pale = toonMat('#d6dbe2'), moss = toonMat('#6f8f56'), leg = toonMat('#c9a35a'), beak = toonMat('#3f4652');
    const tellMat = glow('#bfeaff', '#9fe3ff', 0.15);
    const body = add(S(1.1), slate, 0, 3.4, 0); body.scale.set(0.9, 0.85, 1.4);
    add(S(1.05), pale, 0, 3.15, 0.35).scale.set(0.8, 0.7, 1.1);
    // the moss cape over its wings
    const cape = add(S(1.15), moss, 0, 3.65, -0.25); cape.scale.set(1.05, 0.55, 1.3);
    const neck = group(root, 0, 3.9, 0.9);
    const n1 = add(C(0.16, 0.22, 1.5, 7), pale, 0, 0.7, 0.1, neck); n1.rotation.x = 0.25;
    const head = group(neck, 0, 1.45, 0.3);
    add(S(0.32), slate, 0, 0, 0, head);
    eyes(add, head, 0.18, 0.06, 0.15, 0.06);
    // the flute beak: a long beak with holes that light up before it whistles
    const tell = group(head, 0, -0.04, 0.3);
    add(C(0.05, 0.14, 1.6, 7), beak, 0, 0, 0.8, tell).rotation.x = Math.PI / 2;
    for (let i = 0; i < 4; i++) add(S(0.045), tellMat, 0, 0.09, 0.35 + i * 0.3, tell);
    const weak = group(head, 0, 0.3, -0.15);
    for (let i = 0; i < 3; i++) add(K(0.07, 0.55, 5), moss, 0, 0.15, -i * 0.13, weak).rotation.x = -0.7 - i * 0.2;
    const legs = [];
    for (const s of [-1, 1]) {
      const g = group(root, s * 0.4, 2.7, 0); add(C(0.06, 0.08, 2.7, 6), leg, 0, -1.35, 0, g);
      for (const a of [-0.5, 0, 0.5]) add(C(0.03, 0.04, 0.5, 5), leg, Math.sin(a) * 0.2, -2.68, Math.cos(a) * 0.2, g).rotation.x = Math.PI / 2;
      legs.push(g);
    }
    const tail = group(root, 0, 3.5, -1.5);
    for (const s of [-1, 0, 1]) add(K(0.18, 0.9, 5), slate, s * 0.18, 0, -0.3, tail).rotation.x = -Math.PI / 2 - 0.2;
    return { body, head, neck, legs, tail, weak, tell, tellMat };
  },

  wickfrog(root) {
    const add = kit(root, 0.035);
    const skin = toonMat('#3fae9b'), belly = toonMat('#d8f0c8'), spot = toonMat('#2d7f74'), stalk = toonMat('#f4ecd8');
    const tellMat = glow('#ffd27a', '#ffcf5e', 0.6);
    const body = add(S(0.5), skin, 0, 0.45, 0); body.scale.set(1.15, 0.75, 1.1);
    add(S(0.42), belly, 0, 0.36, 0.14).scale.set(1, 0.6, 1);
    for (const [x, z] of [[-0.3, -0.2], [0.25, -0.3], [0.05, 0.1]]) add(S(0.08), spot, x, 0.78, z);
    const head = group(root, 0, 0.62, 0.32);
    const cheeks = [];
    for (const s of [-1, 1]) { add(S(0.16), skin, s * 0.22, 0.12, 0, head); add(S(0.07), toonMat('#ffffff'), s * 0.22, 0.17, 0.1, head); add(S(0.045), toonMat('#241f3d'), s * 0.22, 0.17, 0.15, head); cheeks.push(add(S(0.12), toonMat('#f59bb0'), s * 0.32, -0.05, 0.12, head)); }
    const legs = [];
    for (const [x, z, big] of [[-0.42, -0.15, 1], [0.42, -0.15, 1], [-0.28, 0.32, 0], [0.28, 0.32, 0]]) {
      const g = group(root, x, 0.2, z); const m = add(S(big ? 0.2 : 0.12), skin, 0, 0, 0, g); m.scale.set(1, 0.6, big ? 1.5 : 1); legs.push(g);
    }
    // the lantern toadstool it carries on its head: warning sign and weak point
    const weak = group(root, 0, 0.82, -0.05);
    add(C(0.06, 0.08, 0.4, 6), stalk, 0, 0.18, 0, weak);
    const cap = add(S(0.26), tellMat, 0, 0.42, 0, weak); cap.scale.set(1, 0.55, 1);
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; add(S(0.04), toonMat('#fff9e0'), Math.cos(a) * 0.15, 0.53, Math.sin(a) * 0.15, weak); }
    return { body, head, legs, tail: null, weak, tell: weak, tellMat, cheeks };
  },

  mossmantle(root) {
    const add = kit(root, 0.05);
    const moss = toonMat('#4f7a45'), mossHi = toonMat('#7aa45c'), face = toonMat('#3a4a3a'), reed = toonMat('#a8b06a'), drip = toonMat('#8fc7c2');
    const tellMat = glow('#f4f0ff', '#e6dcff', 0.35);
    const body = add(S(1.8), moss, 0, 1.9, 0); body.scale.set(1.1, 1.0, 1.0);
    add(S(1.3), mossHi, 0.2, 3.0, -0.2).scale.set(1.1, 0.6, 1);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; add(S(0.18), drip, Math.cos(a) * 1.6, 1.1, Math.sin(a) * 1.5).scale.set(0.6, 1.6, 0.6); }
    for (let i = 0; i < 5; i++) add(C(0.03, 0.04, 1.4, 4), reed, -0.8 + i * 0.35, 3.4, -0.6 - (i % 2) * 0.3).rotation.z = (i - 2) * 0.15;
    const head = group(root, 0, 2.2, 1.55);
    add(S(0.6), face, 0, 0, 0, head).scale.set(1.2, 0.8, 0.5);
    for (const s of [-1, 1]) { add(S(0.13), toonMat('#fff8d8', { emissive: '#ffef9e', emissiveIntensity: 0.6 }), s * 0.25, 0.08, 0.25, head).scale.set(1, 0.6, 0.5); }
    // two long dangling arms of root and moss
    const legs = [];
    for (const s of [-1, 1]) {
      const g = group(root, s * 1.75, 2.6, 0.4);
      add(C(0.18, 0.26, 2.2, 7), moss, 0, -1.1, 0, g);
      add(S(0.36), mossHi, 0, -2.25, 0.1, g);
      legs.push(g);
    }
    // the moonlily on its back: it swells before its spores, and it is soft
    const weak = group(root, 0, 3.55, -0.5);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const p = add(S(0.32), tellMat, Math.cos(a) * 0.3, 0.1, Math.sin(a) * 0.3, weak); p.scale.set(0.5, 0.25, 1); p.rotation.y = -a; }
    add(S(0.16), toonMat('#ffe59a'), 0, 0.2, 0, weak);
    return { body, head, legs, tail: null, weak, tell: weak, tellMat };
  },

  cinderpip(root) {
    const add = kit(root, 0.03);
    const skin = toonMat('#d4553a'), belly = toonMat('#f2b36a'), brass = toonMat('#c79a4a'), dark = toonMat('#4a2e2a');
    const tellMat = glow('#ffb35a', '#ff8a2a', 0.3);
    const body = add(S(0.45), skin, 0, 0.42, 0); body.scale.set(1, 0.85, 1.25);
    add(S(0.4), belly, 0, 0.34, 0.1).scale.set(0.95, 0.75, 1.1);
    const head = group(root, 0, 0.52, 0.55);
    add(S(0.25), skin, 0, 0, 0, head).scale.set(1, 0.8, 1.2);
    eyes(add, head, 0.12, 0.1, 0.17, 0.055);
    // the spout glows before it spits an ember
    const tell = group(root, 0.0, 0.7, 0.2);
    const sp = add(C(0.05, 0.09, 0.38, 6), brass, 0, 0.12, 0.08, tell); sp.rotation.x = 0.7;
    add(S(0.06), tellMat, 0, 0.26, 0.24, tell);
    const legs = fourLegs(add, root, skin, null, [[-0.32, 0.25], [0.32, 0.25], [-0.32, -0.25], [0.32, -0.25]], 0.18, 0.08);
    for (const g of legs) g.rotation.z = g.position.x > 0 ? -0.5 : 0.5;
    const tail = group(root, 0, 0.42, -0.5);
    add(K(0.14, 0.8, 6), skin, 0, 0, -0.35, tail).rotation.x = -Math.PI / 2;
    add(S(0.11), glowMat('#ffcf6b', { opacity: 0.9, unique: true }), 0, 0.05, -0.78, tail);
    // the kettle lid on its back: weak point
    const weak = group(root, 0, 0.8, -0.1);
    add(C(0.2, 0.24, 0.07, 10), brass, 0, 0, 0, weak);
    add(S(0.07), dark, 0, 0.07, 0, weak);
    return { body, head, legs, tail, weak, tell, tellMat };
  },

  kilnhorn(root) {
    const add = kit(root, 0.05);
    const clay = toonMat('#b6553a'), wool = toonMat('#6d6670'), woolHi = toonMat('#8c8590'), hoof = toonMat('#2f2629'), pipe = toonMat('#8a3b2a');
    const tellMat = glow('#ffd08a', '#ff9e3a', 0.4);
    const body = group(root, 0, 2.3, 0);
    add(S(1.45), wool, 0, 0, 0, body).scale.set(1.0, 0.9, 1.35);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; add(S(0.55), i % 2 ? wool : woolHi, Math.cos(a) * 1.1, 0.5 + (i % 3) * 0.15, Math.sin(a) * 1.4, body); }
    const head = group(root, 0, 2.6, 1.9);
    add(S(0.6), clay, 0, 0, 0.1, head).scale.set(0.85, 0.95, 1.25);
    add(S(0.35), clay, 0, -0.25, 0.7, head);
    eyes(add, head, 0.3, 0.12, 0.5, 0.07);
    // hollow horns like kiln pipes, curling back; the tips glow white before a charge
    const weak = group(head, 0, 0.3, -0.1);
    const tips = [];
    for (const s of [-1, 1]) {
      const h = add(new THREE.TorusGeometry(0.45, 0.17, 7, 12, Math.PI * 1.5), pipe, s * 0.55, 0.1, -0.1, weak);
      h.rotation.set(0, s * Math.PI / 2, s > 0 ? 0 : Math.PI);
      tips.push(add(C(0.17, 0.2, 0.12, 8), tellMat, s * 0.62, -0.38, 0.32, weak));
    }
    const legs = fourLegs(add, root, clay, hoof, [[-0.8, 1.0], [0.8, 1.0], [-0.85, -1.0], [0.85, -1.0]], 1.35, 0.26);
    const tail = group(root, 0, 2.6, -1.9);
    add(S(0.4), woolHi, 0, 0, 0, tail);
    return { body, head, legs, tail, weak, tell: weak, tellMat, tips };
  },
};

/** A fresh rig for one monster (each has its own glowing material so each can warn on its own). */
export function build(kindId) {
  const root = new THREE.Group();
  const rig = BUILD[kindId](root);
  rig.root = root;
  root.visible = false;
  return rig;
}

// ---------------------------------------------------------------- nests --------------------------------------------------
const NEST = {
  thistlehop: { ring: '#e8e0c8', egg: '#ffffff', glow: false, r: 1.2 },     // dandelion fluff around a burrow
  haybellow: { ring: '#d8b45a', egg: '#8fb8ff', glow: false, r: 3.0 },      // a ring of hay with fallen seed-bells
  conebrisk: { ring: '#7a5636', egg: '#b07a48', glow: false, r: 1.3 },      // a seed cache under twigs
  cragwhistle: { ring: '#8a8f96', egg: '#e9efe0', glow: false, r: 2.4, stones: true },  // a cairn with speckled eggs
  wickfrog: { ring: '#3d6e5a', egg: '#ffe9a8', glow: true, r: 1.2 },        // glowing frogspawn
  mossmantle: { ring: '#5f8a4a', egg: '#e6dcff', glow: true, r: 3.0 },      // a bed of lily pads
  cinderpip: { ring: '#4a3a36', egg: '#ff9e5a', glow: true, r: 1.2 },       // coal eggs in warm ash
  kilnhorn: { ring: '#6d4a3a', egg: '#c46a3a', glow: false, r: 2.8, stones: true },   // a warm flat rock
};
export function nest(kindId) {
  const n = NEST[kindId], g = new THREE.Group(), add = kit(g, 0.03);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(n.r, n.r * 0.22, 5, 14), toonMat(n.ring));
  ring.rotation.x = Math.PI / 2; ring.position.y = n.r * 0.12; addOutline(ring, 0.03); g.add(ring);
  if (n.stones) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(new THREE.DodecahedronGeometry(n.r * 0.22, 0), toonMat(n.ring), Math.cos(a) * n.r, n.r * 0.15, Math.sin(a) * n.r); }
  const eggMat = n.glow ? toonMat(n.egg, { emissive: n.egg, emissiveIntensity: 0.5 }) : toonMat(n.egg);
  for (let i = 0; i < 3; i++) { const a = i * 2.1; const m = add(S(n.r * 0.18), eggMat, Math.cos(a) * n.r * 0.35, n.r * 0.16, Math.sin(a) * n.r * 0.35); m.scale.y = 1.25; }
  return g;
}
