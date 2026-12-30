// Campus details share the surrounding masonry and get merged with their own
// landmark. No extra textures, update loop or separate draw calls for dials.
import * as THREE from 'three';
import { kit, TAU } from './parts.js';

export function campanile(g, halfWidth, deck) {
  const { box, rod } = kit(g);
  for (let i = 0; i < 4; i++) {
    const face = new THREE.Group();
    face.rotation.y = i * TAU / 4;
    g.add(face);
    const k = kit(face), z = halfWidth + .55, y = 37.6;
    k.rod('dark', 2.95, 2.95, .22, 0, y, z, 32, Math.PI / 2);
    k.rod('trim', 2.66, 2.66, .1, 0, y, z + .14, 32, Math.PI / 2);
    k.ring('brass', 2.78, .11, 0, y, z + .17);
    for (let j = 0; j < 12; j++) {
      const a = j * TAU / 12;
      k.box('dark', .14, j % 3 ? .38 : .64, .08, Math.sin(a) * 2.24, y + Math.cos(a) * 2.24, z + .23, 0, 0, -a);
    }
    for (const [a, length] of [[-1, 1.34], [1.04, 1.95]]) {
      k.box('dark', .19, length, .09, Math.sin(a) * length / 2, y + Math.cos(a) * length / 2, z + .3, 0, 0, -a);
    }
    k.rod('brass', .23, .23, .16, 0, y, z + .37, 10, Math.PI / 2);
    // The upper portion of each opening stays clear of the walkable bell deck.
    k.box('stone', .64, 5, .7, 0, deck + 3.6, halfWidth);
    for (const side of [-1, 1]) {
      k.ring('trim', 2.2, .26, side * 2.5, deck + 3.86, halfWidth, 0, 0, Math.PI);
    }
  }
  box('stone', 11.6, .9, 11.6, 0, deck + 7, 0);
  rod('copper', .12, 8.2, 12.9, 0, deck + 13.86, 0, 4).rotation.y = TAU / 8;
}

// Keep the piers and overhead span aligned with the original collision boxes.
export function satherGate(g) {
  const { box, ring, rod, lamp, leaves } = kit(g), z = -33;
  for (const side of [-1, 1]) {
    const x = side * 4.2;
    box('stone', 1.8, 7.2, 1.8, x, 2.95, z);
    for (const y of [.48, 5.67, 6.46]) box('trim', 2.1, .34, 2.1, x, y, z);
    box('copper', 1.25, 4.2, 1.88, x, 3.1, z);
    for (const dx of [-.42, 0, .42]) box('brass', .09, 3.7, 1.92, x + dx, 3.1, z);
    lamp(x, 7.42, z, 1.6);
    box('old', 7.4, 3.4, .9, side * 9, .5, z);
    box('trim', 7.7, .24, 1.2, side * 9, 2.28, z);
    for (let i = 0; i < 5; i++) leaves(side * (6 + i * 1.6), 2.4, z, .75, .5, i % 2 ? 'leaf' : 'bloom');
  }
  for (const y of [5.75, 6.46]) ring('copper', 4.2, .21, 0, y, z, 0, 0, Math.PI).scale.y = .25;
  for (let i = -7; i <= 7; i++) {
    const x = i * .46, y = 6.1 + 1.05 * Math.sqrt(1 - (x / 4.2) ** 2);
    box('copper', .09, .74, .14, x, y, z);
  }
  rod('brass', .58, .58, .32, 0, 7.14, z, 14, Math.PI / 2);
  lamp(0, 6.2, z, .72);
}

// The library faces the glade across its north lawn. Matching warm glass on
// the far side gives the glade entrance a visible destination after sundown.
export function doeWindows(g) {
  const { box, ring } = kit(g);
  for (let i = -4; i <= 4; i++) {
    const x = 4.8 * i;
    box('dark', 3, 6.5, .22, x, 5.24, -28.54);
    for (const dx of [-.67, .67]) box('lamp', 1.08, 5.76, .14, x + dx, 5.24, -28.65, 0, 0, 0, false);
    ring('trim', 1.56, .22, x, 8.46, -28.68, 0, 0, Math.PI);
    box('trim', 3.6, .35, .64, x, 1.9, -28.68);
  }
  for (let i = -4.5; i <= 4.5; i++) {
    const x = 4.8 * i;
    box('stone', .84, 10.8, .72, x, 5.35, -28.72);
    box('trim', 1.18, .6, .86, x, 10.68, -28.72);
  }
  box('trim', 46, .68, .96, 0, 11.26, -28.72);
}
