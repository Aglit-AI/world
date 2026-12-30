// Body kit for code-built creatures (Wildlife team; the Cat Horse team may share it: TEAMS.md).
// A creature is a few pivoting parts (body, head, legs, tail, wings), each ONE merged vertex-coloured mesh with an ink hull.
// A kind's parts are built once and shared by every animal of that kind, so an animal costs only its meshes.
import * as THREE from 'three';
import { toonMat, addOutline, part, mergeGeometries } from '../../../../rendering/toon.js';
import { build as folk } from './folk.js';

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
export function makeKit(spec, detailScale = 1) {
  const kit = {};
  const make = folk[spec.id] || spec.model;
  if (make) {                                // modelled with forms.js: a near and a far version of every part
    const near = make(detailScale), far = make(0.55);
    for (const k of Object.keys(near)) { kit[k] = solid(near[k]); if (k !== 'face' && k !== 'lids') kit[k].userData.far = solid(far[k]); }
    return kit;
  }
  return kit;
}

/** Triangles from forms.js -> one geometry with vertex colours. */
const _c = new THREE.Color(), shades = new Map();
export function solid(tris) {
  const n = tris.length * 3, P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n * 3); let i = 0;
  for (const [a, b, c, hex] of tris) {
    let k = shades.get(hex); if (!k) { _c.set(hex); shades.set(hex, k = [_c.r, _c.g, _c.b]); }
    for (const v of [a, b, c]) { P.set([v[0], v[1], v[2]], i); N.set([v[3], v[4], v[5]], i); K.set(k, i); i += 3; }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(K, 3));
  g.computeBoundingSphere(); return g;
}
/** Swap every part of a figure for its simple version (far) or back. The ink lines are hidden by the caller. */
export function detail(r, far) { for (const m of r.meshes) m.geometry = (far && m.userData.near.userData.far) || m.userData.near; if (r.face) r.face.visible = true; }

function piece(geo, parent, at, line, list) {
  const pivot = new THREE.Group();
  if (at) pivot.position.set(at[0], at[1], at[2]);
  const m = new THREE.Mesh(geo, paintMat()); m.userData.near = geo; if (list) list.push(m);
  m.castShadow = true;
  if (line > 0) addOutline(m, line);
  pivot.add(m); parent.add(pivot);
  return pivot;
}

const lampMat = new THREE.MeshBasicMaterial({ vertexColors: true });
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
  const r = { root, body, head: null, legs: [], tail: null, wings: [], shadow: null, face: null, lids: null, meshes: [] };
  if (kit.body) piece(kit.body, body, null, line, r.meshes);
  if (kit.pot) r.pot = piece(kit.pot, body, null, line, r.meshes);
  if (kit.head) r.head = piece(kit.head, body, spec.headAt, line, r.meshes);
  if (kit.face) { r.face = new THREE.Mesh(kit.face, paintMat()); r.head.add(r.face); r.lids = new THREE.Mesh(kit.lids, paintMat()); r.lids.visible = false; r.head.add(r.lids); }
  if (kit.leg) for (const at of spec.legsAt || []) { const l = piece(kit.hind && r.legs.length > 1 ? kit.hind : kit.leg, root, at, cheap ? 0 : line * 0.8, r.meshes); if (at[0] < 0 && (folk[spec.id] || spec.model)) l.children[0].scale.x = -1; r.legs.push(l); }
  if (kit.tail) r.tail = piece(kit.tail, body, spec.tailAt, line, r.meshes);
  if (kit.extra) { r.extra = piece(kit.extra, root, null, line, r.meshes); r.extra.visible = false; }      // shown by the kind's own move()
  if (spec.guises) r.guises = spec.guises.map((n) => { const p = piece(kit[n], r.head, spec.guiseAt, line, r.meshes); p.visible = false; return p; });      // sea/fisheph.js
  if (kit.glow) { const g = new THREE.Mesh(kit.glow, lampMat); (r.tail || body).add(g); r.glow = g; }      // a firefly's lamp: lit, never shaded
  if (kit.wing) for (const s of [1, -1]) {
    const w = piece(kit.wing, body, [s * spec.wingsAt[0], spec.wingsAt[1], spec.wingsAt[2]], cheap ? 0 : line * 0.8, r.meshes);
    if (s < 0) w.scale.x = -1;
    r.wings.push(w);
  }
  const sh = new THREE.Mesh(shadeGeo, shadeMat);
  sh.scale.setScalar(spec.shadow || 0.4); sh.position.y = 0.03; sh.renderOrder = 1;
  root.add(sh); r.shadow = sh;
  return r;
}
