// =============================================================================
// World — creator/draw.js
// Draws the player's own designs: one instanced set per design (all copies in one draw), listed behaviours, small pictures and ghosts.
// Joins the homestead as a module (home.attach): rebuild, update, colliders. Reads objects.js data only; no text from a design reaches the page here.
// =============================================================================
import * as THREE from 'three';
import { toonMat, outlineMat, outlineGeometry, mergeGeometries, bakeColor, softDotTexture } from '../../rendering/toon.js';
import { G, heightAt, emit } from '../../core.js';
import { OWN } from '../../worlds/dwamptopia/housing/home/plot.js';
import { PALETTE, expand, facts } from './objects.js';

const PI = Math.PI, LOT = new THREE.Sphere(new THREE.Vector3(-18, 14, 417), 62), INK = 0.02;
let scene = null, home = null, designOf = () => null, group = null, night = 0, clock = 0;

// ---------- shapes, one metre in each direction ----------
const base = {}, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
function chamfer(w, h, d) {                                    // a box with cut edges: 44 triangles, flat faces that catch the light
  const b = Math.min(w, h, d) * 0.2, X = w / 2, Y = h / 2, Z = d / 2, P = []; const tri = (a, c, e) => P.push(...a, ...c, ...e), face = (q) => { tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); };
  const v = (sx, sy, sz, k) => [sx * (k === 0 ? X : X - b), sy * (k === 1 ? Y : Y - b), sz * (k === 2 ? Z : Z - b)];       // the corner's point on the face along axis k
  const out = (q) => { const ax = q[1][0] - q[0][0], ay = q[1][1] - q[0][1], az = q[1][2] - q[0][2], bx = q[2][0] - q[0][0], by = q[2][1] - q[0][1], bz = q[2][2] - q[0][2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; let cx = 0, cy = 0, cz = 0; for (const c of q) { cx += c[0]; cy += c[1]; cz += c[2]; } return nx * cx + ny * cy + nz * cz < 0 ? q.slice().reverse() : q; };
  for (const s of [-1, 1]) { face(out([v(s, -1, -1, 0), v(s, 1, -1, 0), v(s, 1, 1, 0), v(s, -1, 1, 0)])); face(out([v(-1, s, -1, 1), v(1, s, -1, 1), v(1, s, 1, 1), v(-1, s, 1, 1)])); face(out([v(-1, -1, s, 2), v(1, -1, s, 2), v(1, 1, s, 2), v(-1, 1, s, 2)])); }
  for (const a of [-1, 1]) for (const c of [-1, 1]) { face(out([v(a, c, -1, 0), v(a, c, 1, 0), v(a, c, 1, 1), v(a, c, -1, 1)])); face(out([v(a, -1, c, 0), v(a, 1, c, 0), v(a, 1, c, 2), v(a, -1, c, 2)])); face(out([v(-1, a, c, 1), v(1, a, c, 1), v(1, a, c, 2), v(-1, a, c, 2)])); }
  for (const a of [-1, 1]) for (const c of [-1, 1]) for (const e of [-1, 1]) tri(...out([v(a, c, e, 0), v(a, c, e, 1), v(a, c, e, 2)]));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
function wedge() { const P = [], A = [-0.5, -0.5], B = [0.5, -0.5], C = [0.5, 0.5], q = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d), at = (k, z) => [k[0], k[1], z]; P.push(...at(A, 0.5), ...at(B, 0.5), ...at(C, 0.5), ...at(A, -0.5), ...at(C, -0.5), ...at(B, -0.5)); q(at(A, 0.5), at(A, -0.5), at(B, -0.5), at(B, 0.5)); q(at(B, 0.5), at(B, -0.5), at(C, -0.5), at(C, 0.5)); q(at(C, 0.5), at(C, -0.5), at(A, -0.5), at(A, 0.5)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; }
const flat = (g) => { const n = g.toNonIndexed(); n.deleteAttribute('uv'); n.computeVertexNormals(); return n; };
const MAKE = {
  box: () => new THREE.BoxGeometry(1, 1, 1), cylinder: () => new THREE.CylinderGeometry(0.5, 0.5, 1, 14), cone: () => new THREE.ConeGeometry(0.5, 1, 14), sphere: () => new THREE.SphereGeometry(0.5, 14, 10), wedge, prism: () => flat(new THREE.CylinderGeometry(0.5, 0.5, 1, 6)),
  dome: () => { const a = new THREE.SphereGeometry(0.5, 14, 6, 0, PI * 2, 0, PI / 2), c = new THREE.CircleGeometry(0.5, 14); a.scale(1, 2, 1); a.translate(0, -0.5, 0); c.rotateX(PI / 2); c.translate(0, -0.5, 0); return mergeGeometries([a, c]); },
};
function shape(p) {
  if (p.shape === 'rounded_box') return chamfer(p.w, p.h, p.d); if (p.shape === 'ring') { const R0 = p.w / 2, t = Math.min(p.d, p.w, p.h) / 2 * 0.98, g = new THREE.TorusGeometry(Math.max(0.01, R0 - t), t, 8, 20); g.scale(1, p.h / p.w, p.d / (t * 2)); return g; }
  const g = (base[p.shape] ||= MAKE[p.shape]()).clone(); g.scale(p.w, p.h, p.d); return g;
}
function geometryOf(list) {
  const l = list.map((p) => { const g = shape(p); if (g.attributes.uv) g.deleteAttribute('uv'); _q.setFromEuler(_e.set(p.rx, p.ry, p.rz)); if (p.spin) _q.premultiply(new THREE.Quaternion().setFromAxisAngle(UP, p.spin)); g.applyMatrix4(_m.compose(_p.set(p.x, p.y, p.z), _q, _s.set(1, 1, 1))); bakeColor(g, PALETTE[p.color]); return g; });
  const g = mergeGeometries(l); for (const q of l) q.dispose(); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}

// ---------- a design taken apart by how its pieces move and shine ----------
const MATTE = { ramp: 'soft3', rim: 0.35 }, mats = { matte: () => toonMat('#ffffff', { vertexColors: true, ...MATTE }), gloss: () => toonMat('#ffffff', { vertexColors: true, rim: 0.95, emissive: '#fff6e8', emissiveIntensity: 0.05 }), clear: () => toonMat('#ffffff', { vertexColors: true, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }) };
function glowMaterial() { return new THREE.MeshBasicMaterial({ vertexColors: true, color: '#ffffff' }); }
/** [{ geo, finish, move: { type, speed, amount, axis, c } | null }] */
function pieces(o) {
  const list = expand(o), moves = (o.does || []).filter((d) => d.type === 'spin' || d.type === 'bob' || d.type === 'sway'), of = (p) => moves.findIndex((d) => !d.part || d.part.includes(p.src)), sets = new Map();
  for (const p of list) { const m = of(p), k = m + p.finish; if (!sets.has(k)) sets.set(k, { m, finish: p.finish, list: [] }); sets.get(k).list.push(p); }
  const pivots = moves.map((d, m) => {                          // the middle of everything that moves together; blades turn round their thin side, whole things round the upright
    const box = new THREE.Box3(); for (const p of list) if (of(p) === m) box.expandByPoint(_p.set(p.x - p.w / 2, p.y - p.h / 2, p.z - p.d / 2)).expandByPoint(_p.set(p.x + p.w / 2, p.y + p.h / 2, p.z + p.d / 2)); const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3()), axis = new THREE.Vector3(0, 1, 0); if (d.type === 'spin' && d.part) { if (s.z <= s.x && s.z <= s.y) axis.set(0, 0, 1); else if (s.x < s.y && s.x < s.z) axis.set(1, 0, 0); } if (d.type === 'sway') { axis.set(0, 0, 1); c.y = box.min.y; } return { type: d.type, speed: d.speed || 0.5, amount: d.amount || (d.type === 'bob' ? 0.12 : 0.1), axis, c };
  });
  return [...sets.values()].map((s) => ({ geo: geometryOf(s.list), finish: s.finish, move: s.m < 0 ? null : pivots[s.m] }));
}
const cache = new Map();                                       // object -> pieces; kept while the design exists
const piecesOf = (o) => { let p = cache.get(o); if (!p) { p = pieces(o); cache.set(o, p); } return p; };

// ---------- sets of copies ----------
class Copies {
  constructor(o) {
    this.o = o; this.cap = 0; this.n = 0; this.meshes = []; this.shine = (o.does || []).filter((d) => d.type === 'glow_at_night' || d.type === 'flicker' || d.type === 'pulse'); this.chime = (o.does || []).find((d) => d.type === 'chime') || null; this.f = facts(o); this.glow = null; this.group = new THREE.Group(); group.add(this.group);
  }
  grow(n) {
    if (n <= this.cap) return; this.cap = Math.max(4, Math.ceil(n * 1.5)); for (const m of this.meshes) { m.inst.removeFromParent(); m.inst.dispose(); if (m.ink) { m.ink.removeFromParent(); m.ink.dispose(); } } this.meshes.length = 0;
    for (const p of piecesOf(this.o)) {
      const mat = p.finish === 'glow' ? (this.glow ||= glowMaterial()) : mats[p.finish](), inst = new THREE.InstancedMesh(p.geo, mat, this.cap); inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage); inst.boundingSphere = LOT; inst.castShadow = p.finish !== 'clear' && p.finish !== 'glow'; inst.receiveShadow = p.finish !== 'glow'; inst.raycast = () => {}; inst.userData.noOutline = true; inst.count = 0; this.group.add(inst); let ink = null;
      if (p.finish !== 'clear') { ink = new THREE.InstancedMesh(outlineGeometry(p.geo), outlineMat(INK), 0); ink.instanceMatrix = inst.instanceMatrix; ink.boundingSphere = LOT; ink.userData.isOutline = true; ink.raycast = () => {}; this.group.add(ink); } this.meshes.push({ inst, ink, move: p.move });
    }
  }
  /** list: [{ x, y, z, rot, s, key }] */
  set(list) { this.n = list.length; this.at = list; this.grow(this.n); this.group.visible = this.n > 0; for (const m of this.meshes) { m.inst.count = this.n; if (m.ink) m.ink.count = this.n; } this.place(true); }
  place(all) {
    for (const m of this.meshes) { if (!all && !m.move) continue; const v = m.move; for (let i = 0; i < this.n; i++) { const q = this.at[i]; still(q); if (v) { moved(v, i); _m.multiply(_w); } m.inst.setMatrixAt(i, _m); } m.inst.instanceMatrix.needsUpdate = true; }
  }
  update() {
    if (this.meshes.some((m) => m.move)) this.place(false); if (this.glow) { let k = 0.86; for (const d of this.shine) { const s = d.strength ?? 0.6; if (d.type === 'glow_at_night') k = 0.72 + (0.28 + 0.5 * s) * night; else if (d.type === 'flicker') k *= 1 - s * 0.22 * (0.5 + 0.5 * Math.sin(clock * 5.1) * Math.sin(clock * 7.3 + 1)); else k *= 1 - s * 0.3 * (0.5 + 0.5 * Math.sin(clock * 1.6)); } this.glow.color.setScalar(k); }
  }
  free() { for (const m of this.meshes) { m.inst.dispose(); if (m.ink) m.ink.dispose(); } this.group.removeFromParent(); if (this.glow) this.glow.dispose(); }
}
const _w = new THREE.Matrix4(), _r = new THREE.Matrix4(), _t = new THREE.Matrix4();
function still(q) { _m.compose(_p.set(q.x, q.y, q.z), _q.setFromAxisAngle(UP, q.rot), _s.setScalar(q.s)); }
function moved(v, i) { if (v.type === 'bob') { _w.makeTranslation(0, Math.sin(clock * v.speed * 4 + i * 1.7) * v.amount, 0); return; } const a = v.type === 'spin' ? clock * v.speed * PI * 2 + i : Math.sin(clock * v.speed * 4 + i * 1.3) * v.amount; _w.makeTranslation(v.c.x, v.c.y, v.c.z).multiply(_r.makeRotationAxis(v.axis, a)).multiply(_t.makeTranslation(-v.c.x, -v.c.y, -v.c.z)); }

const sets = new Map(); let halo = null, dirty = false;
const LAMPS = 24;
function makeHalo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LAMPS * 3), 3)); g.boundingSphere = LOT; halo = new THREE.Points(g, new THREE.PointsMaterial({ map: softDotTexture(), size: 3.4, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffc46a', opacity: 0, fog: false })); halo.raycast = () => {}; halo.visible = false; halo.userData.noOutline = true; group.add(halo); }

// ---------- the module the homestead drives ----------
export function init({ ctx, home: h, own }) { scene = ctx.scene; home = h; designOf = own.drawnOf; group = new THREE.Group(); group.name = 'own designs'; scene.add(group); makeHalo(); }
export function rebuild(change) { if (!change || change.items || change.land || change.all || change.houses?.length) dirty = true; }
/** Bring the drawn copies in line with the record. */
export function refresh() {
  dirty = false; const by = new Map(); let lamps = 0; const P = halo.geometry.attributes.position;
  home.plot.items.forEach((q, i) => { if (q[0] < OWN) return; const o = designOf(q[0]); if (!o) return; const x = home.X0 + q[1] / 4, z = home.Z0 + q[2] / 4, s = (q[6] || 4) / 4, y = heightAt(x, z), f = facts(o); if (!by.has(o)) by.set(o, []); by.get(o).push({ x, y, z, rot: q[3] * PI / 8, s, key: i }); if (f.light && lamps < LAMPS) P.setXYZ(lamps++, x, y + f.top * s * 0.82, z); });
  for (const [o, s] of sets) if (!by.has(o)) { s.free(); sets.delete(o); } for (const [o, list] of by) { let s = sets.get(o); if (!s) { s = new Copies(o); sets.set(o, s); } s.set(list); }
  halo.geometry.setDrawRange(0, lamps); halo.userData.n = lamps; P.needsUpdate = true;
}
export function update(dt) {
  if (dirty) refresh(); if (!sets.size) return; clock += dt; const c = G.cam, dx = c.x - LOT.center.x, dz = c.z - LOT.center.z, near = dx * dx + dz * dz < 150 * 150; group.visible = near && home.shown; if (!group.visible) return; night += ((G.env.night || 0) - night) * Math.min(1, dt * 2);
  for (const s of sets.values()) s.update(); halo.material.opacity = 0.34 * night; halo.visible = night > 0.02 && halo.userData.n > 0; touch();
}
export function setLive(v) { if (group) group.visible = v; }
let rung = 0;
function touch() { if (clock < rung || home.tending) return; const p = G.player.pos; for (const s of sets.values()) if (s.chime) for (const q of s.at) if (Math.abs(q.x - p.x) < 2 && Math.hypot(q.x - p.x, q.z - p.z) < s.f.r * q.s + 0.75 && Math.abs(q.y - p.y) < 1.5) { if (s.last === q.key) return; s.last = q.key; rung = clock + 1; const n = pitch(s.chime.note); G.sys.audio?.play?.('chime', { x: q.x, z: q.z, pitch: n }); return; } else if (s.last === q.key) s.last = -1; }
const pitch = (note) => { const m = /^([A-G])(#|b)?(\d)$/.exec(note || ''); if (!m) return 1; return Math.pow(2, ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] ? -1 : 0) + (Number(m[3]) - 6) * 12) / 12); };
export function colliders(add) { for (const q of home.plot.items) { if (q[0] < OWN) continue; const o = designOf(q[0]); if (!o) continue; const f = facts(o), s = (q[6] || 4) / 4, x = home.X0 + q[1] / 4, z = home.Z0 + q[2] / 4; if (f.box) add.box(x, z, f.box[0] * s, f.box[1] * s, q[3] * PI / 8, 'own'); else if (f.r) add.circle(x, z, f.r * s, 'own'); } }
/** A single figure of a design: for ghosts, pictures and, if they want it, other modules. */
export function build(o) { const g = new THREE.Group(); for (const p of piecesOf(o)) { const m = new THREE.Mesh(p.geo, p.finish === 'glow' ? new THREE.MeshBasicMaterial({ vertexColors: true }) : mats[p.finish]()); m.userData.sharedGeometry = true; m.raycast = () => {}; g.add(m); if (p.finish !== 'clear') { const k = new THREE.Mesh(outlineGeometry(p.geo), outlineMat(INK)); k.userData.isOutline = true; g.add(k); } } return g; }
/** Geometry of designs that are gone. */
export function forget(alive) { for (const [o, l] of cache) if (!alive.has(o) && !sets.has(o)) { for (const p of l) p.geo.dispose(); cache.delete(o); } }
export const stats = () => ({ sets: sets.size, copies: [...sets.values()].reduce((s, q) => s + q.n, 0), draws: [...sets.values()].reduce((s, q) => s + q.meshes.reduce((n, m) => n + (m.ink ? 2 : 1), 0), 0), night });
