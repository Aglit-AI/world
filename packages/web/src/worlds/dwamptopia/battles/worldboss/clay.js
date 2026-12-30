// The shapes Treelliot and Sebowl are made of: smooth painted forms, merged into few meshes, with one ink line each.
import * as THREE from 'three';
import { toonMat, addOutline, part, mergeGeometries } from '../../../../rendering/toon.js';

const ball = new THREE.SphereGeometry(1, 20, 14), bead = new THREE.SphereGeometry(1, 10, 8);
export const INK = '#2a1d33', GLEAM = '#fff9f2', LINE = '#3b2a4d';
export { THREE, part };
/** A painted egg. r: rotations { rx, ry, rz }. */
export const oval = (c, x, y, z, sx, sy = sx, sz = sx, r) => part(sx < 0.3 ? bead : ball, c, { x, y, z, sx, sy, sz, ...r });
/** A smooth turned shape through [radius, height] pairs. */
export function turned(pts, around = 24) {
  const c = new THREE.CatmullRomCurve3(pts.map(([r, y]) => new THREE.Vector3(r, y, 0)));
  return new THREE.LatheGeometry(c.getPoints(pts.length * 4).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)), around);
}
/** Paint a shape by height, from `low` to `high`. */
export function grade(geo, low, high) {
  geo.computeBoundingBox(); const p = geo.attributes.position, y0 = geo.boundingBox.min.y, h = geo.boundingBox.max.y - y0 || 1, a = new THREE.Color(low), b = new THREE.Color(high), c = new Float32Array(p.count * 3), q = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const k = (p.getY(i) - y0) / h; q.copy(a).lerp(b, k * k * (3 - 2 * k)).toArray(c, i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo;
}
export const paint = (glow = '#ffffff') => toonMat('#ffffff', { vertexColors: true, unique: true, emissive: glow, emissiveIntensity: 0 });
export const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
/** Painted parts as one mesh. ink: width of its line, 0 for faces and marks. */
export function solid(parent, mat, list, ink = 0.04) {
  const m = new THREE.Mesh(mergeGeometries(list), mat); m.castShadow = ink > 0; if (ink) addOutline(m, ink, LINE); parent.add(m); return m;
}
/** Two dark shining eyes with brows. The returned function sets them: open 0..1.3, cross 0..1 (brows down), away 0..1 (worried). */
export function eyes(parent, mat, { x, y, z, r, tall = 1.25, turn = 0.25, brow, deep = 0.5, heavy = 0.26 }) {
  const both = [-1, 1].map((s) => {
    const g = group(parent, s * x, y, z), lid = group(parent, s * x, y + r * tall * 1.3, z + r * 0.15); g.rotation.y = lid.rotation.y = s * turn;
    solid(g, mat, [oval(INK, 0, 0, 0, r, r * tall, r * deep), oval(GLEAM, -r * 0.28, r * tall * 0.4, r * deep * 0.85, r * 0.33, r * 0.36, r * 0.2), oval(GLEAM, r * 0.3, -r * tall * 0.36, r * deep * 0.85, r * 0.16, r * 0.17, r * 0.12)], 0);
    solid(lid, mat, [part(ball, brow, { sx: r * 1.25, sy: r * heavy, sz: r * (0.3 + heavy * 0.25) })], 0);
    return { g, lid, s, y: lid.position.y };
  });
  return (open, cross = 0, away = 0) => { for (const q of both) { q.g.scale.y = Math.max(0.1, open); q.lid.rotation.z = q.s * (cross * 0.55 - away * 0.4); q.lid.position.y = q.y - r * (cross * 0.75 - away * 0.25); } };
}
/** A mouth that is a line when shut and round when open: returns set(open 0..1, up -1..1). */
export function mouth(parent, mat, y, z, w) {
  const g = group(parent, 0, y, z), line = group(g), hole = group(g);
  const c = new THREE.CatmullRomCurve3([[-w, w * 0.35, -w * 0.12], [-w * 0.5, 0.02 * w, 0], [0, -w * 0.08, 0.01], [w * 0.5, 0.02 * w, 0], [w, w * 0.35, -w * 0.12]].map((q) => new THREE.Vector3(...q)));
  solid(line, mat, [part(new THREE.TubeGeometry(c, 14, w * 0.11, 6), INK)], 0);
  solid(hole, mat, [oval(INK, 0, 0, 0, w * 0.62, w * 0.62, w * 0.2), oval('#e8707c', 0, -w * 0.26, w * 0.1, w * 0.36, w * 0.24, w * 0.14)], 0);
  return (open, up = 1) => { hole.visible = open > 0.08; line.visible = !hole.visible; hole.scale.setScalar(Math.max(0.1, open)); line.scale.y = up; };
}
const shadeMat = new THREE.MeshBasicMaterial({ color: 0x2b2242, transparent: true, opacity: 0.24, depthWrite: false }), disc = new THREE.CircleGeometry(1, 24); disc.rotateX(-Math.PI / 2);
export function shade(parent, r) { const m = new THREE.Mesh(disc, shadeMat); m.scale.set(r, 1, r); parent.add(m); return m; }
