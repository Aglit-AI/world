// =============================================================================
// World — build/things.js
// Plants and things on shared land (BUILD.md): draws what the map's tiles hold with the home catalogue's own models, and blocks what is
// solid. Everything of one kind shares a few meshes, so a planted wood costs little.
// =============================================================================
import * as THREE from 'three';
import { heightAt, patchAt } from '../../core.js';
import { itemByType } from '../../worlds/dwamptopia/housing/home/catalog.js';
import { solidsOf, scaleOf, topOf } from '../../worlds/dwamptopia/housing/home/rules.js';
import { addSource } from '../../mechanics/climb/index.js';
import { KitSet, kitHas } from '../../worlds/dwamptopia/housing/home/kitset.js';
import { build, join, tintOf, GROWS } from '../../worlds/dwamptopia/housing/home/pieces.js';

const TURN = Math.PI / 8, UP = new THREE.Vector3(0, 1, 0), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
/** World height of the foot of a record on tile t. */
export function footOf(t, q) {
  const e = itemByType(q[0]), x = t.x0 + q[1] / 4, z = t.z0 + q[2] / 4, g = heightAt(x, z);
  if (e.floats) { const p = patchAt(x, z); return g + (p ? p.waterAt(x, z) : 0); }
  if (e.bridge) { const a = q[3] * TURN, s = Math.sin(a) * 1.8, c = Math.cos(a) * 1.8; return Math.max(heightAt(x + s, z + c), heightAt(x - s, z - c), g) - 0.02; }
  return e.flat ? g : g - (e.group === 'garden' ? 0.06 : 0.02);
}
export function createThings(scene, map, stage) {
  const root = new THREE.Group(); root.name = 'build-things'; scene.add(root);
  const tiles = new Map(), grown = new Map(), solids = new Map(); let sortT = 0, dirty = new Set(map.tiles.map((t) => t.n)), live = 0;
  const wipe = (d) => { for (const m of d.meshes) { root.remove(m); m.geometry.dispose(); } d.meshes = []; };
  function draw(n) {
    const t = map.at(n); let d = tiles.get(n); if (d) wipe(d); else tiles.set(n, (d = { meshes: [], grow: [] })); d.grow = []; const list = [], S = [];
    for (const q of t ? t.plot.items : []) {
      const e = itemByType(q[0]); if (!e) continue; const x = t.x0 + q[1] / 4, z = t.z0 + q[2] / 4, y = footOf(t, q), k = scaleOf(q), a = q[3] * TURN, w = GROWS[e.id];
      if (w && kitHas(w[0])) { const acc = e.tints ? tintOf(e, q[4]) : 0; for (const [dx, dz, s] of w[2].at || [[0, 0, 1]]) d.grow.push([e.id + acc, w, acc, { x: x + (dx * Math.cos(a) + dz * Math.sin(a)) * k, y, z: z + (dz * Math.cos(a) - dx * Math.sin(a)) * k, s: w[1] * s * k, rot: a }]); }
      else list.push({ group: build(e, q[4]), m: new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromAxisAngle(UP, a), _s.setScalar(k)) });
      if (!e.flat && !e.floats) for (const o of solidsOf(e, q)) S.push({ ...o, c: Math.cos(o.a || 0), s: Math.sin(o.a || 0), lo: -Infinity, ...topOf(e, q, y), x: o.x + t.x0, z: o.z + t.z0 });
    }
    if (list.length) for (const m of join(list)) { root.add(m); d.meshes.push(m); } if (S.length) solids.set(n, { t, S }); else solids.delete(n); live = solids.size;
    if (!t) tiles.delete(n);
  }
  function sets() {
    const by = new Map(); for (const d of tiles.values()) for (const [key, w, acc, o] of d.grow) { let g = by.get(key); if (!g) by.set(key, (g = { w, acc, l: [] })); g.l.push(o); }
    for (const [key, g] of by) {
      let s = grown.get(key); if (s && s.cap < g.l.length) { s.set.group.removeFromParent(); grown.delete(key); s = null; }
      if (!s) { const cap = Math.max(24, g.l.length * 2); s = { cap, set: new KitSet(root, g.w[0], { ...g.w[2], cap, accent: g.acc, ground: stage.ground, ink: false }) }; s.set.group.traverse((m) => { m.frustumCulled = false; }); grown.set(key, s); }
      s.set.set(g.l);
    }
    for (const [key, s] of grown) if (!by.has(key)) { s.set.group.removeFromParent(); grown.delete(key); } sortT = 0;
  }
  addSource({ near(x, z, r, visit) { for (const { t, S } of solids.values()) if (x > t.x0 - 3 && x < t.x1 + 3 && z > t.z0 - 3 && z < t.z1 + 3) for (const o of S) visit(o); } });   // with their heights (climb/)
  return {
    root, mark(n) { dirty.add(n); }, markAll() { for (const t of map.every()) dirty.add(t.n); for (const n of tiles.keys()) dirty.add(n); },
    /** After the ground was redrawn, and every frame. */
    update(dt, cam) { if (dirty.size) { for (const n of dirty) draw(n); dirty.clear(); sets(); } sortT -= dt; if (sortT <= 0 && grown.size) { sortT = 0.3; for (const s of grown.values()) s.set.sort(cam.x, cam.y, cam.z); } },
    /** Push a circle out of solid things: for world.js, through the home's collider hook. */
    collide(x, z, r, out) {
      if (!live) return false; let hit = false;
      for (const { t, S } of solids.values()) { if (x < t.x0 - 3 || x > t.x1 + 3 || z < t.z0 - 3 || z > t.z1 + 3) continue;
        for (const o of S) {
          const dx = x - o.x, dz = z - o.z; if (o.r !== undefined) { const d = Math.hypot(dx, dz), R = r + o.r; if (d < R) { const f = d > 1e-4 ? R / d : 0; x = f ? o.x + dx * f : o.x + R; z = f ? o.z + dz * f : o.z; hit = true; } continue; }
          const s = Math.sin(o.a), c = Math.cos(o.a); let u = dx * c - dz * s, v = dx * s + dz * c; const qx = Math.max(-o.hx, Math.min(o.hx, u)), qz = Math.max(-o.hz, Math.min(o.hz, v)), ex = u - qx, ez = v - qz, d = Math.hypot(ex, ez); if (d >= r) continue;
          if (d > 1e-4) { u = qx + ex * r / d; v = qz + ez * r / d; } else if (o.hx - Math.abs(u) < o.hz - Math.abs(v)) u = (u < 0 ? -1 : 1) * (o.hx + r); else v = (v < 0 ? -1 : 1) * (o.hz + r); x = o.x + u * c + v * s; z = o.z - u * s + v * c; hit = true;
        } }
      if (hit) { out.x = x; out.z = z; } return hit;
    },
  };
}
