// Body kit for code-built creatures (Wildlife team; the Cat Horse team may share it: TEAMS.md).
// A creature is a few pivoting parts (body, head, legs, tail, wings), each ONE merged vertex-coloured mesh with an ink hull.
// A kind's parts are built once and shared by every animal of that kind, so an animal costs only its meshes.
import * as THREE from 'three';
import { toonMat, addOutline, part, mergeGeometries } from '../toon.js';

const SH = {
  ball: new THREE.SphereGeometry(1, 12, 9),
  hi: new THREE.SphereGeometry(1, 16, 12),
  cone: new THREE.ConeGeometry(1, 1, 9),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 9),
  taper: new THREE.CylinderGeometry(0.6, 1, 1, 9),
  box: new THREE.BoxGeometry(1, 1, 1),
  ring: new THREE.TorusGeometry(1, 0.32, 7, 16),
  dome: new THREE.SphereGeometry(1, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2),
};
export const INK_LINE = 0.03;

/**
 * Sketch pad: add shapes, then done() merges them into one geometry (or null when empty).
 * Every shape takes (colour, t) with t = { x,y,z, rx,ry,rz, sx,sy,sz, s } as for toon.js part().
 */
export function sketch() {
  const L = [];
  const api = {};
  for (const k of Object.keys(SH)) api[k] = (c, t) => { L.push(part(SH[k], c, t)); return api; };
  /** A pair of shapes mirrored across x = 0 (t.x is the right-hand one). */
  api.pair = (shape, c, t) => { api[shape](c, t); api[shape](c, Object.assign({}, t, { x: -(t.x || 0), ry: -(t.ry || 0), rz: -(t.rz || 0) })); return api; };
  /** Anime eyes: dark oval, a big and a small gleam. r = eye radius, gap = half distance between, at height y, front z. */
  api.eyes = (y, z, gap, r, color = '#2a1e3a', o = {}) => {
    const tilt = o.tilt || 0;
    for (const s of [-1, 1]) {
      const x = s * gap;
      L.push(part(SH.ball, color, { x, y, z, sx: r * 0.85, sy: r * (o.tall || 1.15), sz: r * 0.55, rz: -s * tilt }));
      L.push(part(SH.ball, '#fffaf2', { x: x - r * 0.28, y: y + r * 0.35, z: z + r * 0.42, s: r * 0.3 }));
      L.push(part(SH.ball, '#fffaf2', { x: x + r * 0.25, y: y - r * 0.38, z: z + r * 0.45, s: r * 0.14 }));
      if (o.blush) L.push(part(SH.ball, o.blush, { x: s * (gap + r * 0.9), y: y - r * 1.25, z: z - r * 0.2, sx: r * 0.7, sy: r * 0.35, sz: r * 0.2 }));
    }
    return api;
  };
  api.done = () => (L.length ? mergeGeometries(L) : null);
  return api;
}

let paint = null;
export function paintMat() { return paint || (paint = toonMat('#ffffff', { vertexColors: true })); }

/**
 * Build a kind's shared kit once: { body, head, leg, tail, wing } geometries from its build functions.
 * Each build function gets a fresh sketch pad. Pivots stay in the kind's spec (headAt, legsAt, tailAt, wingsAt).
 */
export function makeKit(spec) {
  const kit = {};
  for (const k of ['body', 'head', 'leg', 'tail', 'wing', 'baby']) {
    const f = spec.build[k];
    if (!f) continue;
    const s = sketch(); f(s); kit[k] = s.done();
    if (kit[k]) kit[k].computeBoundingSphere();
  }
  return kit;
}

function piece(geo, parent, at, line) {
  const pivot = new THREE.Group();
  if (at) pivot.position.set(at[0], at[1], at[2]);
  const m = new THREE.Mesh(geo, paintMat());
  m.castShadow = true;
  if (line > 0) addOutline(m, line);
  pivot.add(m); parent.add(pivot);
  return pivot;
}

const shadeMat = new THREE.MeshBasicMaterial({ color: 0x2a2440, transparent: true, opacity: 0.2, depthWrite: false });
const shadeGeo = new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2);

/**
 * One creature: root (world position, yaw) > body (bob, roll) > head, legs[], tail, wings[].
 * `cheap` leaves the ink hull off the small parts (legs, wings) for the low quality setting.
 */
export function assemble(spec, kit, cheap) {
  const line = spec.ink || INK_LINE;
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const r = { root, body, head: null, legs: [], tail: null, wings: [], shadow: null };
  if (kit.body) piece(kit.body, body, null, line);
  if (kit.head) r.head = piece(kit.head, body, spec.headAt, line);
  if (kit.leg) for (const at of spec.legsAt || []) r.legs.push(piece(kit.leg, root, at, cheap ? 0 : line * 0.8));
  if (kit.tail) r.tail = piece(kit.tail, body, spec.tailAt, line);
  if (kit.wing) for (const s of [1, -1]) {
    const w = piece(kit.wing, body, [s * spec.wingsAt[0], spec.wingsAt[1], spec.wingsAt[2]], cheap ? 0 : line * 0.8);
    if (s < 0) w.scale.x = -1;
    r.wings.push(w);
  }
  const sh = new THREE.Mesh(shadeGeo, shadeMat);
  sh.scale.setScalar(spec.shadow || 0.4); sh.position.y = 0.03; sh.renderOrder = 1;
  root.add(sh); r.shadow = sh;
  return r;
}
