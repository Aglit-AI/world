// monsters/heights/shape.js — the shared clay: smooth painted shapes merged into a few meshes, the way the slime is made.
import * as THREE from 'three';
import { toonMat, addOutline, part, mergeGeometries } from '../../../../../rendering/toon.js';

export const ball = new THREE.SphereGeometry(1, 24, 16), small = new THREE.SphereGeometry(1, 12, 8);
export const INK = '#2a1d33', GLEAM = '#fff9f2';
const ca = new THREE.Color(), cb = new THREE.Color();
/** Colour by height: `low` at the bottom of the shape, `high` at its top; the change happens between a and b (0..1). */
export function grade(geo, low, high, a = 0, b = 1) {
  geo.computeBoundingBox(); const p = geo.attributes.position, y0 = geo.boundingBox.min.y, h = geo.boundingBox.max.y - y0 || 1, c = new Float32Array(p.count * 3); ca.set(low); cb.set(high);
  for (let i = 0; i < p.count; i++) { let k = Math.min(1, Math.max(0, ((p.getY(i) - y0) / h - a) / (b - a))); k = k * k * (3 - 2 * k); c[i * 3] = ca.r + (cb.r - ca.r) * k; c[i * 3 + 1] = ca.g + (cb.g - ca.g) * k; c[i * 3 + 2] = ca.b + (cb.b - ca.b) * k; }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo;
}
export const oval = (c, x, y, z, sx, sy = sx, sz = sx, r = {}) => part(sx < 0.12 ? small : ball, c, { x, y, z, sx, sy, sz, ...r });
/** A turned shape from [radius, height] pairs, smoothed. */
export function turned(pts, around = 36, up = 4) {
  const c = new THREE.CatmullRomCurve3(pts.map(([r, y]) => new THREE.Vector3(r, y, 0))), g = new THREE.LatheGeometry(c.getPoints(Math.round(pts.length * up)).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)), around);
  return g;
}
/** A soft tube along [x, y, z, radius] points, closed and rounded at both ends. flat squeezes it sideways or in height. */
export function limb(pts, color, { sides = 16, steps = 6, wide = 1, high = 1 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]))), n = pts.length * steps, g = new THREE.TubeGeometry(c, n, 1, sides, false), p = g.attributes.position, mid = c.getSpacedPoints(n), t = new THREE.Vector3();
  const rad = (u) => { const f = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i, s = k * k * (3 - 2 * k); return pts[i][3] + (pts[i + 1][3] - pts[i][3]) * s; };
  for (let j = 0; j <= n; j++) {
    const u = j / n, end = Math.min(1, Math.min(u, 1 - u) * n / 3), r = rad(u) * Math.sqrt(1 - (1 - end) * (1 - end)) + 0.0005;
    for (let i = 0; i <= sides; i++) { const q = j * (sides + 1) + i; t.fromBufferAttribute(p, q).sub(mid[j]); p.setXYZ(q, mid[j].x + t.x * r * wide, mid[j].y + t.y * r * high, mid[j].z + t.z * r * wide); }
  }
  g.computeVertexNormals(); const nn = g.attributes.normal;
  for (let j = 0; j <= n; j++) { const a = j * (sides + 1), b = a + sides, x = nn.getX(a) + nn.getX(b), y = nn.getY(a) + nn.getY(b), z = nn.getZ(a) + nn.getZ(b), l = Math.hypot(x, y, z) || 1; nn.setXYZ(a, x / l, y / l, z / l); nn.setXYZ(b, x / l, y / l, z / l); }
  return color ? part(g, color) : g;
}
/** A flat, curved sheet with a rounded edge: pts is its outline [x, y], bulge pushes the middle forward. */
export function sheet(pts, thick, bulge, low, high) {
  const s = new THREE.Shape(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true).getPoints(pts.length * 8).map((v) => new THREE.Vector2(v.x, v.y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelSize: thick, bevelThickness: thick * 0.8, bevelSegments: 3, curveSegments: 4, steps: 1 }); g.deleteAttribute('uv');
  g.computeBoundingBox(); const b = g.boundingBox, p = g.attributes.position, cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2, w = (b.max.x - b.min.x) / 2, h = (b.max.y - b.min.y) / 2;
  if (bulge) for (let i = 0; i < p.count; i++) { const u = (p.getX(i) - cx) / w, v = (p.getY(i) - cy) / h; p.setZ(i, p.getZ(i) - bulge * (u * u * 0.5 + v * v * 0.7)); }
  g.computeVertexNormals(); return grade(g, low, high);
}
export const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

/** What one monster is painted with: its own copies, so that it can flash and glow alone. */
export function paints(glow = '#ffffff') {
  const skin = toonMat('#ffffff', { vertexColors: true, unique: true, emissive: '#ffffff', emissiveIntensity: 0 });
  const lit = toonMat('#ffffff', { vertexColors: true, unique: true, emissive: glow, emissiveIntensity: 0.15 });
  return { skin, lit };
}
/** Merge painted shapes into one mesh with one ink line. */
export function solid(parent, mat, list, ink = 0.018, color = '#3b2a4d', cast = ink > 0) {
  const m = new THREE.Mesh(list.length > 1 ? mergeGeometries(list) : list[0], mat); if (ink) addOutline(m, ink, color); parent.add(m); m.castShadow = cast; return m;   // eyes, freckles and stitches throw no shadow of their own
}
/** The slime's eyes: dark ovals with a gleam, in a group that blinks, squints and widens. */
export function eyes(parent, mat, x, y, z, r, { tall = 1.2, turn = 0.25, deep = 0.55, brow = null } = {}) {
  const both = [];
  for (const s of [-1, 1]) {
    const g = group(parent, s * x, y, z); g.rotation.y = s * turn;
    solid(g, mat, [oval(INK, 0, 0, 0, r, r * tall, r * deep), oval(GLEAM, -r * 0.3, r * tall * 0.38, r * deep * 0.86, r * 0.34, r * 0.36, r * 0.2), oval(GLEAM, r * 0.3, -r * tall * 0.35, r * deep * 0.86, r * 0.16, r * 0.16, r * 0.12)], 0);
    if (brow) { g.brow = group(g, 0, r * tall * 1.25, r * 0.2); solid(g.brow, mat, [part(small, brow, { sx: r * 1.15, sy: r * 0.24, sz: r * 0.35 })], 0); }
    both.push(g);
  }
  /** open 0..1.3; cross 0..1 tilts them inwards. */
  return (open, cross = 0) => { both.forEach((g, i) => { g.scale.y = Math.max(0.09, open); const s = i ? 1 : -1; g.rotation.z = -s * cross * 0.35; if (g.brow) g.brow.rotation.z = s * cross * 0.5; }); };
}
export function smile(parent, mat, y, z, w, up = 1, thick = 0.014) {
  const c = new THREE.CatmullRomCurve3([[-w, up * w * 0.3, -w * 0.12], [-w * 0.5, 0, 0], [0, up * w * 0.18, 0.004], [w * 0.5, 0, 0], [w, up * w * 0.3, -w * 0.12]].map((q) => new THREE.Vector3(...q))), g = group(parent, 0, y, z);
  solid(g, mat, [part(new THREE.TubeGeometry(c, 18, thick, 6), INK)], 0); return g;
}
const shade = new THREE.MeshBasicMaterial({ color: 0x2b2242, transparent: true, opacity: 0.24, depthWrite: false });
const disc = new THREE.CircleGeometry(1, 24); disc.rotateX(-Math.PI / 2);
export function shadow(root, r) { const m = new THREE.Mesh(disc, shade); m.scale.set(r, 1, r); m.position.y = 0.03; m.userData.r = r; root.add(m); return m; }
export { THREE, part, toonMat };
