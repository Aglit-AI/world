// worldboss/figures.js - the bodies of Wyndlass and the Umbral Warden: merged, coloured shapes in the camp foes' manner (monsters/camps.js).
// The fights move them: src/worlds/dwamptopia/battles/worldboss/index.js and src/temples/index.js.
import * as THREE from 'three';
import { toonMat, addOutline, part, mergeGeometries } from '../../../../rendering/toon.js';
import { shapes } from '../../creatures/monsters/camps.js';

const { ball, bead, hoop, pill, lock, turned, tube, eyePair, INK, ROSE } = shapes, TAU = Math.PI * 2, HALF = Math.PI / 2;
const PAINT = toonMat('#ffffff', { vertexColors: true });
const group = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
function mesh(p, parts, ink = 0.05, mat = PAINT, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(mergeGeometries(parts), mat); m.position.set(x, y, z); if (ink) addOutline(m, ink); p.add(m); return m; }

/** Wyndlass, the Ridge Bellows: a great storm-blue burrower with a trumpet for a snout, a ruff of cloud and two lungs on its back. */
export function wyndlass() {
  const root = new THREE.Group(), hide = '#6f86ba', deep = '#4d5f92', pale = '#dfe7f7', cloud = '#f6faff', shade = '#c9daf2', brass = '#e6bd6e', horn = '#fff0cf';
  const lungMat = toonMat('#f7aecd', { unique: true, emissive: '#ff7fb6', emissiveIntensity: 0.25 });
  const body = group(root, 0, 3.4, 0), L = [part(ball, hide, { sx: 2.75, sy: 2.3, sz: 3.45 }), part(ball, pale, { y: -0.55, z: 0.75, sx: 2.3, sy: 1.75, sz: 2.85 }), part(ball, deep, { y: 1.0, z: -0.9, sx: 2.15, sy: 1.5, sz: 2.5 })];
  for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; L.push(part(ball, i % 2 ? cloud : shade, { x: Math.sin(a) * 1.95, y: 0.35 + Math.cos(a) * 1.75, z: 2.0 - Math.cos(a) * 0.35, s: 0.78 + (i % 3) * 0.09 })); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) L.push(part(lock, i % 2 ? pale : deep, { x: s * 2.62, y: 0.5 - i * 0.55, z: -0.4 - i * 0.75, sx: 0.5, sy: 1.7, sz: 1.1, rx: 1.05, rz: s * 0.2 }));     // wind-combed fur along its sides
  mesh(body, L, 0.06);
  // the bellows: two great lungs that swell before every blow
  const lungs = group(root, 0, 5.25, -0.9), ribs = [];
  mesh(lungs, [-1, 1].map((s) => part(turned([[0, -1.7], [0.7, -1.5], [1.3, -0.7], [1.42, 0.2], [1.1, 1.05], [0.5, 1.5], [0, 1.6]], 26), null, { x: s * 1.12, y: 0.25, rx: 1.25, rz: -s * 0.12 })), 0.06, lungMat);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) ribs.push(part(hoop, brass, { x: s * 1.12, y: 0.62 - i * 0.24, z: 0.9 - i * 0.72, rx: -0.32, sx: [1.0, 1.36, 1.4, 1.02][i], sy: [1.0, 1.36, 1.4, 1.02][i], sz: 0.5 }));
  ribs.push(part(tube([[-0.95, 0.55, 1.5], [-0.4, 0.75, 2.0], [0, 0.6, 2.3], [0.4, 0.75, 2.0], [0.95, 0.55, 1.5]], 0.2, 18), brass));
  mesh(lungs, ribs, 0.04);
  // the head: round cheeks, big eyes, a trumpet of a snout
  const head = group(root, 0, 3.95, 3.0), H = [part(ball, hide, { z: 0.35, sx: 1.62, sy: 1.42, sz: 1.5 }), part(ball, pale, { y: -0.42, z: 0.75, sx: 1.25, sy: 0.88, sz: 1.2 }),
    part(turned([[0.0, -0.2], [0.66, -0.15], [0.56, 0.45], [0.52, 1.0], [0.62, 1.55], [0.92, 1.95], [0.98, 2.05], [0.8, 2.08], [0.55, 1.8], [0, 1.7]], 26), hide, { y: -0.12, z: 1.0, rx: HALF }), part(hoop, brass, { y: -0.12, z: 3.02, sx: 0.88, sy: 0.88, sz: 0.55 }),
    part(hoop, deep, { y: -0.12, z: 1.65, sx: 0.55, sy: 0.55, sz: 0.4 }), part(hoop, deep, { y: -0.12, z: 2.1, sx: 0.52, sy: 0.52, sz: 0.4 }), part(ball, INK, { y: -0.12, z: 2.72, sx: 0.6, sy: 0.6, sz: 0.08 })];
  for (const s of [-1, 1]) {
    H.push(part(tube([[s * 0.75, 1.1, 0.1], [s * 1.1, 1.75, -0.05], [s * 1.7, 2.0, -0.3], [s * 2.1, 1.75, -0.55]], 0.24, 16), horn), part(ball, horn, { x: s * 2.12, y: 1.72, z: -0.57, s: 0.25 }));
    H.push(part(lock, deep, { x: s * 1.6, y: 0.55, z: -0.25, sx: 0.95, sy: 1.7, sz: 0.4, rz: s * 1.9 }), part(ball, ROSE, { x: s * 1.28, y: -0.3, z: 1.2, sx: 0.3, sy: 0.18, sz: 0.14, ry: s * 0.75 }));
  }
  for (let i = -1; i <= 1; i++) H.push(part(lock, cloud, { x: i * 0.42, y: 1.42, z: 0.55, sx: 0.6, sy: 1.1, sz: 0.5, rx: -1.0, rz: i * 0.35 }));
  mesh(head, H, 0.05);
  const eye = mesh(head, eyePair({ x: 0.86, r: 0.36, iris: '#ffd86b', turn: 0.5 }), 0, PAINT, 0, 0.42, 1.42);
  const brow = mesh(head, [-1, 1].map((s) => part(ball, deep, { x: s * 0.88, sx: 0.42, sy: 0.12, sz: 0.2, ry: s * 0.5, rz: s * 0.2 })), 0, PAINT, 0, 1.0, 1.4);
  const legs = [];
  for (const [x, z] of [[-1.75, 1.7], [1.75, 1.7], [-1.85, -1.8], [1.85, -1.8]]) {
    const g = group(root, x, 2.4, z); legs.push(g);
    mesh(g, [part(pill, hide, { y: -1.05, sx: 0.78, sy: 0.72, sz: 0.82 }), part(ball, deep, { y: -2.05, z: 0.22, sx: 0.98, sy: 0.42, sz: 1.15 }), ...[-1, 0, 1].map((i) => part(ball, horn, { x: i * 0.46, y: -2.1, z: 1.2 - Math.abs(i) * 0.14, sx: 0.2, sy: 0.2, sz: 0.3 }))]);
  }
  // a tail of ribbons that streams in its own wind
  const tail = group(root, 0, 3.6, -3.1), T = [part(ball, hide, { s: 0.7 })];
  for (let i = -1; i <= 1; i++) T.push(part(tube([[0, 0, 0], [i * 0.5, 0.45, -1.0], [i * 1.0, 0.1, -2.1], [i * 1.3, 0.55, -3.1]], 0.24, 18), i ? shade : '#a9e3ff', { sy: 1 }), part(lock, i ? cloud : '#a9e3ff', { x: i * 1.36, y: 0.62, z: -3.5, sx: 0.75, sy: 1.5, sz: 0.4, rx: HALF, rz: -i * 0.2 }));
  mesh(tail, T, 0.05);
  // its own paint, so that it alone can be seen through when it stands before the camera (bodies.js)
  const mat = toonMat('#ffffff', { vertexColors: true, unique: true }); root.traverse((o) => { if (o.material === PAINT) o.material = mat; });
  root.visible = false;
  return { root, mat, veil: [lungMat], long: { z: 4.8, r: 2.2 }, body, lungs, lungMat, head, legs, tail, eye, brow };
}

/** The Umbral Warden: a keeper made of dusk, with a hood, two moonlit eyes and a sundial for a crown. */
export function warden() {
  const g = new THREE.Group(), dusk = '#4a3d72', deep = '#33295a', trim = '#8f7bd6', gold = '#f2cf86', moon = '#e6dcff';
  const robe = toonMat('#ffffff', { unique: true, vertexColors: true, emissive: '#ffcf6b', emissiveIntensity: 0 });
  const R = [part(turned([[0, 0.12], [1.05, 0.14], [1.42, 0.3], [1.3, 0.75], [0.98, 1.5], [0.86, 2.15], [0.98, 2.6], [0.6, 2.95], [0, 3.0]], 30), dusk), part(hoop, gold, { y: 0.56, rx: HALF, sx: 1.33, sy: 1.33, sz: 0.36 }), part(hoop, gold, { y: 2.2, rx: HALF, sx: 0.85, sy: 0.85, sz: 0.35 })];
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; R.push(part(lock, i % 2 ? deep : trim, { x: Math.sin(a) * 1.28, y: 0.2, z: Math.cos(a) * 1.28, sx: 0.62, sy: 0.95, sz: 0.42, ry: a })); if (i % 2) R.push(part(ball, moon, { x: Math.sin(a) * 1.14, y: 1.08, z: Math.cos(a) * 1.14, sx: 0.07, sy: 0.11, sz: 0.07 })); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; R.push(part(lock, trim, { x: Math.sin(a) * 0.82, y: 2.42, z: Math.cos(a) * 0.82, sx: 0.6, sy: 0.75, sz: 0.24, rx: -Math.cos(a) * 0.6, rz: Math.sin(a) * 0.6 })); }
  // the hood, and the soft dark face inside it
  R.push(part(ball, dusk, { y: 3.32, z: -0.08, sx: 0.98, sy: 0.92, sz: 0.88 }), part(lock, dusk, { y: 3.95, z: -0.62, sx: 0.95, sy: 1.5, sz: 0.95, rx: 2.3 }), part(hoop, gold, { y: 3.26, z: 0.5, sx: 0.74, sy: 0.68, sz: 0.5 }), part(ball, '#1f1838', { y: 3.26, z: 0.32, sx: 0.72, sy: 0.66, sz: 0.44 }));
  mesh(g, R, 0.045, robe);
  const eye = mesh(g, [-1, 1].flatMap((s) => [part(ball, '#c7b6ff', { x: s * 0.27, sx: 0.155, sy: 0.215, sz: 0.09, ry: s * 0.35 }), part(bead, '#ffffff', { x: s * 0.27 - 0.045, y: 0.08, z: 0.075, s: 0.05 })]), 0, toonMat('#ffffff', { vertexColors: true, emissive: '#c7b6ff', emissiveIntensity: 0.55, rim: 0 }), 0, 3.3, 0.72);
  mesh(g, [-1, 1].map((s) => part(ball, '#8a6fc0', { x: s * 0.44, y: 3.05, z: 0.68, sx: 0.12, sy: 0.06, sz: 0.05, ry: s * 0.5 })), 0);
  // a sundial for a crown
  const halo = group(g, 0, 4.35, -0.1), D = [part(hoop, gold, { sx: 0.95, sy: 0.95, sz: 0.45 })];
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; D.push(part(lock, i % 2 ? trim : gold, { x: Math.sin(a) * 1.22, y: Math.cos(a) * 1.22, sx: 0.24, sy: i % 2 ? 0.34 : 0.55, sz: 0.14, rz: -a + Math.PI })); }
  mesh(halo, D, 0.03); halo.rotation.x = HALF;
  const hands = [], sleeves = toonMat('#ffffff', { unique: true, vertexColors: true });
  for (const s of [-1, 1]) {
    const h = group(g, s * 1.55, 2.1, 0.45); hands.push(h);
    mesh(h, [part(ball, trim, { sx: 0.4, sy: 0.36, sz: 0.4 }), part(ball, trim, { x: -s * 0.3, y: 0.12, z: 0.12, sx: 0.15, sy: 0.2, sz: 0.15 }), part(hoop, gold, { y: 0.26, rx: HALF, sx: 0.32, sy: 0.32, sz: 0.4 }), part(lock, dusk, { y: 0.72, sx: 0.72, sy: 0.95, sz: 0.72, rx: Math.PI, rz: -s * 0.12 })], 0.035, sleeves);
  }
  g.visible = false;
  return { g, robe, halo, hands, eye, root: g, mat: robe, veil: [sleeves], wide: 0.9 };
}
