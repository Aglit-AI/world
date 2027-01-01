import {critters,plush} from './critters.js';
// =============================================================================
// World — wardrobe/extras.js
// The small things a look can add: hats, glasses, something for the back or the hip (names in look.js). All our own shapes,
// built from simple toon-shaded parts and hung on the body's attach points in metres (+Z front, +Y up, +X its left).
// Where they sit is measured on the body itself, hair and outfit included, so nothing sinks in on any hero.
// =============================================================================
import { fittedHats, headwear } from './headwear.js';
import { equipment } from './expedition.js';
import * as THREE from 'three';
import { toonMat, glowMat, addOutline } from '../../rendering/toon.js';
import { PALETTE } from '../../buildings/creator/objects.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, GOLD = '#ffc83a', DARK = '#3a3158', CREAM = '#fff1d6';
const shade = (c, t) => '#' + new THREE.Color(c).lerp(new THREE.Color('#241f3d'), t).getHexString();
const light = (c, t) => '#' + new THREE.Color(c).lerp(new THREE.Color('#ffffff'), t).getHexString();

// ---- measuring --------------------------------------------------------------------------------------------------------
const clouds = new Map();
/** Every point of the resting body as seen from an attach point; kept per hero. `only`: a RegExp on material names. */
function cloud(sk, at, only = null) {
  const id = sk.id + at + (only || ''); let c = clouds.get(id); if (c) return c;
  const out = [], g = sk.attach[at], bone = g.parent, M = new THREE.Matrix4(), v = V(0, 0, 0), seen = new Set(); g.updateMatrix();
  const names = new Map(); for (const k in sk.materials) for (const q of sk.materials[k].mats) names.set(q, k);
  sk.group.traverse((o) => {
    if (!o.isSkinnedMesh || seen.has(o)) return; seen.add(o); const q = [].concat(o.material)[0], n = names.get(q);
    if (n === undefined || q.visible === false || (only && !only.test(n))) return;
    const i = o.skeleton.bones.indexOf(bone); if (i < 0) return;
    M.copy(g.matrix).invert().multiply(o.skeleton.boneInverses[i]).multiply(o.bindMatrix); const P = o.geometry.attributes.position, step = P.count > 9000 ? 2 : 1;
    for (let j = 0; j < P.count; j += step) { v.fromBufferAttribute(P, j).applyMatrix4(M); out.push(v.x, v.y, v.z); }
  });
  c = new Float32Array(out); clouds.set(id, c); return c;
}
/** How far the body reaches from `o` along `d` (within r metres of that line), or `other` where there is nothing. */
function reach(pts, o, d, r = 0.018, other = 0.1, most = 0.32) {
  let best = -1; const r2 = r * r;
  for (let i = 0; i < pts.length; i += 3) { const x = pts[i] - o.x, y = pts[i + 1] - o.y, z = pts[i + 2] - o.z, t = x * d.x + y * d.y + z * d.z; if (t <= best || t > most) continue; if (x * x + y * y + z * z - t * t < r2) best = t; }
  return best > 0 ? best : other;
}
const heads = new Map();
function headOf(sk) {
  let h = heads.get(sk.id); if (h) return h;
  const iris = cloud(sk, 'head', /EyeIris/), e = V(0, 0, 0); let n = 0; for (let i = 0; i < iris.length; i += 3) if (iris[i] > 0) { e.x += iris[i]; e.y += iris[i + 1]; e.z = Math.max(e.z, iris[i + 2]); n++; }
  if (n) { e.x /= n; e.y /= n; } else e.set(0.035, 0.06, 0.08);
  const all = cloud(sk, 'head'), face = cloud(sk, 'head', /Face|EyeIris/), mid = V(0, e.y + 0.035, e.z - 0.085);
  /** A point on the head: az 0 = front, + = its left; el 0 = eye height, PI/2 = crown. */
  const on = (az, el, off = 0, from = all, r) => { const d = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); return d.clone().multiplyScalar(reach(from, mid, d, r, 0.12, 0.2) + off).add(mid); };
  heads.set(sk.id, h = { eye: e, mid, on, face, k: e.x / 0.034 }); return h;
}

// ---- small shapes -------------------------------------------------------------------------------------------------------
function shape(pts) { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length === 2 ? s.lineTo(...p) : p.length === 4 ? s.quadraticCurveTo(...p) : s.bezierCurveTo(...p); return s; }
const slab = (s, d, bevel = 0.0012) => { const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -d / 2); return g; };
function star(r, k = 0.5) { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI + PI / 2, q = i % 2 ? r * k : r; p.push([Math.cos(a) * q, Math.sin(a) * q]); } return shape(p); }
const leaf = (l, w) => shape([[0, 0], [w, l * 0.35, 0, l], [-w, l * 0.35, 0, 0]]);

/** Builder for one place: add(geometry, colour, where, turn, size) puts an outlined toon part on it. */
function maker(parent, line = 0.0016) {
  const root = new THREE.Group(), geos = []; root.name = 'wardrobe-extra'; parent.add(root);
  const add = (g, col, p = null, turn = null, size = null, { ink = true, glow = false, on = root } = {}) => {
    const mat = glow ? glowMat(col, { additive: false }) : toonMat(col, { side: g.userData.thin ? THREE.DoubleSide : THREE.FrontSide }), o = new THREE.Mesh(g, mat); if (!geos.includes(g)) geos.push(g);
    if (p) o.position.copy(p); if (turn) turn.isQuaternion ? o.quaternion.copy(turn) : o.rotation.set(...turn); if (size) o.scale.set(...[].concat(size, size, size).slice(0, 3));
    o.castShadow = !glow; o.frustumCulled = false; if (ink && !glow) addOutline(o, line / (size ? Math.max(...[].concat(size)) : 1)); on.add(o); return o;
  };
  const group = (p, turn, on = root) => { const g = new THREE.Group(); if (p) g.position.copy(p); if (turn) turn.isQuaternion ? g.quaternion.copy(turn) : g.rotation.set(...turn); on.add(g); return g; };
  return { root, add, group, geos };
}
/** Turn that brings +Z to look along `d`, with +Y kept up. */
const facing = (d, up = V(0, 1, 0)) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(d.clone().normalize(), V(0, 0, 0), up));
const tubeOf = (pts, r, n = 16) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, 8);
/** A tied ribbon, facing +Z, about 2 wide. */
function bow(m, on, c, s) {
  const loop = shape([[0, 0], [0.25, 0.75, 0.95, 0.62], [1.12, 0.1, 0.92, -0.42], [0.35, -0.35, 0, 0]]), g = slab(loop, 0.16, 0.05), tail = slab(shape([[0, 0], [0.5, -1.25], [0.28, -1.12], [0.12, -1.32], [-0.08, 0]]), 0.08, 0.03);
  for (const x of [1, -1]) { m.add(g, c, V(0, 0, 0), [0, x < 0 ? PI + 0.25 : -0.25, 0], s, { on }); m.add(tail, shade(c, 0.14), V(x * 0.05 * s, 0, -0.06 * s), [0, x < 0 ? PI : 0, 0.05], s, { on }); }
  m.add(new THREE.SphereGeometry(0.2, 12, 9), light(c, 0.2), V(0, 0, 0.05 * s), null, [s, s * 1.15, s], { on });
}

// ---- the things -----------------------------------------------------------------------------------------------------------
const HAT = {
  beret(m, h, c) {
    const p = h.on(0.55, 1.12, -0.012), g = m.group(p, facing(V(0.33, 0.1, 1), V(0.36, 1, 0.08))), k = h.k; m.add(new THREE.SphereGeometry(0.1, 24, 14), c, V(0, 0.016 * k, 0), null, [k, 0.42 * k, k], { on: g });
    m.add(new THREE.TorusGeometry(0.078, 0.009, 8, 28), shade(c, 0.3), V(0, -0.008 * k, 0), [PI / 2, 0, 0], k, { on: g }); m.add(new THREE.CapsuleGeometry(0.005, 0.014, 4, 8), shade(c, 0.2), V(0, 0.064 * k, 0), [0, 0, 0.3], k, { on: g });
  },
  ribbon(m, h, c) { const az = 2.3, p = h.on(az, 0.75, 0.004); const g = m.group(p, facing(V(Math.sin(az) * 0.8, 0.35, Math.cos(az)))); bow(m, g, c, 0.068 * h.k); },
  leaves(m, h, c) {
    const N = 15, L = slab(leaf(0.044, 0.017), 0.002, 0.001), pts = []; for (let i = 0; i <= 28; i++) { const a = -2.5 + 5 * i / 28; pts.push(h.on(a, 0.62 + 0.1 * Math.cos(a), 0.003)); } m.add(tubeOf(pts, 0.0032 * h.k, 60), PALETTE.oak);
    for (let i = 0; i < N; i++) { const a = -2.35 + 4.7 * i / (N - 1), p = h.on(a, 0.62 + 0.1 * Math.cos(a), 0.004), side = i % 2 ? 1 : -1; const q = facing(V(Math.sin(a), 0.3, Math.cos(a))).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), side * 0.55 - Math.sign(a) * 0.7)).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), 0.35)); m.add(L, i % 3 ? c : light(c, 0.3), p, q, h.k); }
    for (const a of [-0.9, 0.95, 1.12]) m.add(new THREE.SphereGeometry(0.0075, 10, 8), '#e8432e', h.on(a, 0.66, 0.009), null, h.k);
  },
  stars(m, h, c) { const big = slab(star(0.021), 0.005, 0.0016), sm = slab(star(0.013), 0.004, 0.0012); for (const [g, a, e, col, t] of [[big, 0.72, 0.52, c, 0.2], [sm, 0.98, 0.24, light(c, 0.35), -0.2], [sm, 0.5, 0.78, light(c, 0.35), 0.5]]) { const p = h.on(a, e, 0.005); m.add(g, col, p, facing(p.clone().sub(h.mid)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), t)), h.k); } },
  feelers(m, h, c) {
    for (const s of [1, -1]) { const p = h.on(0.55 * s, 1.0, -0.006), k = h.k, pts = [p, p.clone().add(V(0.018 * s, 0.05, 0.012).multiplyScalar(k)), p.clone().add(V(0.05 * s, 0.095, 0.03).multiplyScalar(k)), p.clone().add(V(0.085 * s, 0.098, 0.05).multiplyScalar(k))]; m.add(tubeOf(pts, 0.0035 * k), DARK); const cv = new THREE.CatmullRomCurve3(pts), L = slab(leaf(0.026, 0.008), 0.0015, 0.0008);
      for (let i = 0; i < 6; i++) for (const q of [1, -1]) { const t = 0.42 + i * 0.1, a = cv.getPoint(t), d = cv.getTangent(t); m.add(L, i % 2 ? c : light(c, 0.3), a, facing(V(0, 0.2, 1)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.atan2(d.y, d.x) - PI / 2 + q * 1.05)), k * (1.15 - i * 0.09), { ink: i % 2 === 0 }); }
      m.add(new THREE.SphereGeometry(0.008, 10, 8), c, pts[3], null, k); }
  },
  lampcap(m, h, c) {
    const k = h.k, p = h.on(0.4, 1.25, -0.006), g = m.group(p, facing(V(0.1, 0.12, 1), V(0.2, 1, -0.05))); const prof = [[0, 0.085], [0.04, 0.083], [0.058, 0.07], [0.066, 0.012], [0.07, 0.004], [0.112, -0.012], [0.114, -0.018], [0.066, -0.006], [0, -0.004]].map(([x, y]) => new THREE.Vector2(x, y));
    m.add(new THREE.LatheGeometry(prof.reverse(), 28), c, null, null, k, { on: g }); m.add(new THREE.CylinderGeometry(0.0685, 0.0695, 0.018, 28, 1, true), shade(c, 0.45), V(0, 0.014 * k, 0), null, k, { on: g });
    const l = V(0.03 * k, 0.022 * k, 0.067 * k); m.add(new THREE.BoxGeometry(0.018, 0.024, 0.014), GOLD, l, [0, 0.4, 0], k, { on: g }); m.add(new THREE.SphereGeometry(0.0078, 10, 8), '#fff3b8', l.clone().add(V(0.003 * k, 0, 0.006 * k)), null, k, { on: g, glow: true });
  },
};
const glass = (m, h, c, arc, r, y) => {
  const z = h.eye.z + 0.012 * h.k, x = h.eye.x, ring = new THREE.TorusGeometry(r, 0.0021, 8, 30, arc);
  for (const s of [1, -1]) { m.add(ring, c, V(x * s, h.eye.y + y, z), [0, s * 0.16, arc < 6 ? PI : 0], h.k, { ink: false }); const a = V(s * (x + r * 0.98 * h.k), h.eye.y + y + (arc < 6 ? 0 : 0.006 * h.k), z - 0.003), ear = V(s * 0.078 * h.k, h.eye.y + 0.004, h.mid.z); m.add(tubeOf([a, a.clone().lerp(ear, 0.5).add(V(s * 0.006, 0, 0)), ear], 0.0017 * h.k, 10), c, null, null, null, { ink: false }); }
  m.add(tubeOf([V(-(x - r * h.k), h.eye.y + y + 0.002, z), V(0, h.eye.y + y + 0.007 * h.k, z + 0.004), V(x - r * h.k, h.eye.y + y + 0.002, z)], 0.0018 * h.k, 8), c, null, null, null, { ink: false });
};
const FACE = {
  rounds(m, h, c) { glass(m, h, c, 2 * PI, 0.0265, -0.002); },
  halfmoon(m, h, c) { glass(m, h, c, PI, 0.024, -0.008); },
  petal(m, h, c) { const x = h.eye.x * 1.32, y = h.eye.y - 0.03 * h.k, z = h.mid.z + reach(h.face, V(x, y, h.mid.z), V(0, 0, 1), 0.008, 0.07) + 0.0012, g = m.group(V(x, y, z), [0.05, 0.5, 0.2]), P = slab(leaf(0.0085, 0.0058), 0.0006, 0.0003); for (let i = 0; i < 5; i++) m.add(P, c, null, [0, 0, i / 5 * 2 * PI], h.k, { on: g, ink: false }); m.add(new THREE.SphereGeometry(0.0018, 8, 6), GOLD, V(0, 0, 0.001), null, h.k, { on: g, ink: false }); },
};
const BACK = {
  wings(m, b, c) {
    const up = slab(shape([[0, 0], [0.05, 0.2, 0.24, 0.25], [0.31, 0.24, 0.29, 0.13], [0.25, 0.02, 0.02, -0.02]]), 0.004), low = slab(shape([[0, 0], [0.17, 0.0, 0.21, -0.09], [0.22, -0.19, 0.13, -0.21], [0.05, -0.17, 0, 0]]), 0.004), eye = new THREE.CircleGeometry(0.026, 20);
    for (const s of [1, -1]) { const g = m.group(V(s * 0.015, 0.02, b.z - 0.012), [0, s > 0 ? 0.42 : PI - 0.42, 0]); m.add(up, c, null, null, 1, { on: g }); m.add(low, light(c, 0.35), V(0, 0, 0.004), null, 1, { on: g }); for (const z of [0.0045, -0.0045]) { const t = [0, z < 0 ? PI : 0, 0]; m.add(eye, DARK, V(0.215, 0.165, z), t, 1, { on: g, ink: false }); m.add(eye, CREAM, V(0.215, 0.165, z * 1.15), t, 0.55, { on: g, ink: false }); m.add(eye, shade(c, 0.35), V(0.135, -0.13, z * 2), t, 0.7, { on: g, ink: false }); } }
  },
  sash(m, b, c) { bow(m, m.group(V(0, -0.14, b.low - 0.012), [0, PI, 0]), c, 0.15); },
  scrolls(m, b, c) { const g = m.group(V(0, 0, b.z - 0.045), [0, 0, 0.75]); m.add(new THREE.CylinderGeometry(0.034, 0.034, 0.36, 18), c, null, null, 1, { on: g }); for (const y of [0.18, -0.18]) m.add(new THREE.CylinderGeometry(0.038, 0.038, 0.028, 18), GOLD, V(0, y, 0), null, 1, { on: g }); m.add(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 14), CREAM, V(0, 0.22, 0), null, 1, { on: g }); for (const y of [0.07, -0.07]) m.add(new THREE.CylinderGeometry(0.036, 0.036, 0.014, 18), shade(c, 0.45), V(0, y, 0), null, 1, { on: g }); },
};
const HIP = {
  pouch(m, p, c) { const g = m.group(p, [0, 0.9, 0]); m.add(new THREE.SphereGeometry(0.042, 18, 14), c, V(0, -0.02, 0), null, [1, 1.1, 0.72], { on: g }); m.add(new THREE.SphereGeometry(0.043, 18, 10, 0, 2 * PI, 0, PI * 0.45), shade(c, 0.28), V(0, -0.014, 0.002), null, [1.02, 1.05, 0.78], { on: g }); m.add(new THREE.SphereGeometry(0.007, 10, 8), GOLD, V(0, -0.006, 0.034), null, 1, { on: g }); m.add(slab(leaf(0.028, 0.012), 0.002, 0.001), PALETTE.leaf, V(0.008, 0.022, 0.016), [0, 0, -0.5], 1, { on: g }); },
  bell(m, p, c) { const g = m.group(p); m.add(new THREE.LatheGeometry([[0, 0], [0.012, -0.001], [0.021, -0.011], [0.024, -0.03], [0.034, -0.044], [0, -0.044]].reverse().map(([x, y]) => new THREE.Vector2(x, y)), 22), c, V(0, -0.02, 0), null, 1, { on: g }); m.add(new THREE.SphereGeometry(0.008, 10, 8), shade(c, 0.4), V(0, -0.067, 0), null, 1, { on: g }); m.add(new THREE.TorusGeometry(0.009, 0.0025, 8, 16), GOLD, V(0, -0.012, 0), null, 1, { on: g }); m.add(tubeOf([V(0, 0.02, -0.006), V(0, -0.004, 0)], 0.0025, 6), DARK, null, null, null, { on: g }); },
  book(m, p, c) { const g = m.group(p, [0, 1.15, 0.08]); m.add(new THREE.BoxGeometry(0.062, 0.084, 0.024), c, V(0, -0.03, 0), null, 1, { on: g }); m.add(new THREE.BoxGeometry(0.058, 0.076, 0.018), CREAM, V(0.004, -0.03, 0), null, 1, { on: g, ink: false }); m.add(slab(star(0.012), 0.002, 0.0008), GOLD, V(0, -0.026, 0.0135), null, 1, { on: g, ink: false }); m.add(new THREE.BoxGeometry(0.01, 0.088, 0.028), shade(c, 0.45), V(-0.02, -0.03, 0), null, 1, { on: g }); },
};
for (const id of fittedHats) HAT[id]=(m,h,c)=>{
  const seat=h.mid.clone();
  seat.y+=.029*h.k;
  headwear(id,false,(geometry,band)=>m.add(geometry,band?GOLD:c,seat,null,h.k));
};
for (const [id,slot] of [['orbitHelmet',HAT],['diveMask',FACE]]) {
  slot[id]=(m,h)=>equipment(id,(g,c,x,y,z)=>m.add(g,c,V(x,h.eye.y+y,h.eye.z-.081+z)));
}
for (const id of ['airTank','lifeSupport']) {
  BACK[id]=(m,b)=>equipment(id,(g,c,x,y,z)=>m.add(g,c,V(x,y-.024,b.z-.068+z)));
}
for(const row of critters){
  HAT[row[1]]=(m,h,c)=>{
    const center=h.mid.clone();
    center.y+=.059*h.k;
    const root=m.group(center),scale=h.k*.001;
    plush(row,(color,x,y,z,a,b,d,turn=0)=>{
      m.add(new THREE.SphereGeometry(.001,a>90?24:12,a>90?14:8),color,
        V(x*scale,y*scale,z*scale),[0,0,turn],[a*h.k,b*h.k,d*h.k],{on:root,ink:a>15});
    },c);
  };
}
const DEFAULT = { bearskin:'#141427', beret: '#d9603f', ribbon: '#e8432e', leaves: '#5fc86a', stars: '#ffc83a', feelers: '#ffe9a8', lampcap: '#2a3f7a', rounds: '#6a3030', halfmoon: '#ffc83a', petal: '#ff8fb0', wings: '#ffe9a8', sash: '#e8432e', scrolls: '#8a5a3c', pouch: '#8a5a3c', bell: '#ffc83a', book: '#2f6f9a' };

/** Hang the look's extras on this body. Returns { dispose }. A part that cannot be built is left out, the rest stays. */
export function buildExtras(sk, look) {
  const made = [], tint = (id) => (look.bits ? PALETTE[look.bits] : DEFAULT[id]), put = (at, line, fn) => { if (!sk.attach[at]) return; const m = maker(sk.attach[at], line); made.push(m); try { fn(m); } catch (err) { console.warn('[wardrobe] a small thing is missing:', err); } };
  if (look.hat) put('head', 0.0016, (m) => HAT[look.hat](m, headOf(sk), tint(look.hat)));
  if (look.face) put('head', 0.0008, (m) => FACE[look.face](m, headOf(sk), tint(look.face)));
  if (look.back) put('chest', 0.0022, (m) => { const c = cloud(sk, 'chest', /costume|Tops|Body/), z = (y) => -reach(c, V(0, y, 0), V(0, 0, -1), 0.05, 0.11, 0.24); BACK[look.back](m, { z: z(0), low: z(-0.14) }, tint(look.back)); });
  if (look.hip) put('hips', 0.0016, (m) => { const a = 1.0, d = V(Math.sin(a), 0, Math.cos(a)), o = V(0, -0.01, 0); HIP[look.hip](m, d.clone().multiplyScalar(reach(cloud(sk, 'hips', /costume|Tops|Bottoms|Body/), o, d, 0.04, 0.14, 0.3) + 0.012).add(o), tint(look.hip)); });
  return { dispose() { for (const m of made) { m.root.removeFromParent(); for (const g of m.geos) g.dispose(); } } };
}
