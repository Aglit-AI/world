// =============================================================================
// sea/ice.js — the Glasstide: a wave held still. A pale slab with ring marks where the sea stopped, and small lilac crystals along
// its rim. It runs out from the hero's feet, shows dark cracks before it goes, then tips into the water.
// makeIce({ i, x, z, w, n }) -> { root, tick(dt), crack(), melt(), done, dispose() }
// =============================================================================
import * as THREE from 'three';
import { toonMat, addOutline, part, mergeGeometries } from '../../../../rendering/toon.js';
import { ICE } from './rules.js';

const rnd = (seed) => { let a = seed * 2654435761 >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const cone = new THREE.ConeGeometry(1, 1, 5), clamp = (v) => Math.min(1, Math.max(0, v)), back = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
let paint = null;
function edge(len, r) {
  const out = [], n = 11, m = Math.max(2, Math.round(len / 1.1)), R = ICE.r, push = (x, z) => { const k = 0.93 + r() * 0.13; out.push([x * k, z + (r() - 0.5) * 0.16]); };
  for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; push(Math.cos(a) * R, len + Math.sin(a) * R); }
  for (let i = 1; i < m; i++) push(-R, len * (1 - i / m));
  for (let i = 0; i <= n; i++) { const a = Math.PI + Math.PI * i / n; push(Math.cos(a) * R, Math.sin(a) * R); }
  for (let i = 1; i < m; i++) push(R, len * i / m);
  return out;
}
/** A flat strip along points, lying at height y. */
function ribbon(pts, w, y, color) {
  const P = [], I = [], nor = [];
  pts.forEach(([x, z], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, k = w * (i === 0 || i === pts.length - 1 ? 0.25 : 1); P.push(x - dz / l * k, y, z + dx / l * k, x + dz / l * k, y, z - dx / l * k); nor.push(0, 1, 0, 0, 1, 0); if (i) { const q = i * 2; I.push(q - 2, q - 1, q, q - 1, q + 1, q); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(I); return part(g, color);
}
export function makeIce(row) {
  const r = rnd(row.i + 11), len = row.n, root = new THREE.Group(), body = new THREE.Group(), rim = edge(len, r); root.name = 'Glasstide'; root.add(body);
  paint = paint || { slab: toonMat('#ffffff', { vertexColors: true, emissive: '#4fa9b8', emissiveIntensity: 0.06 }), marks: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide }), gem: toonMat('#ffffff', { vertexColors: true, emissive: '#7a63d8', emissiveIntensity: 0.28 }), crack: new THREE.MeshBasicMaterial({ color: '#2b5f8f', side: THREE.DoubleSide }) };
  // the slab: a top fan and a skirt down into the water
  const P = [], K = [], col = (h) => new THREE.Color(h), top = col('#a5e3ee'), mid = col('#6fc6e2'), low = col('#3f9fc4'), v = (x, y, z, c) => { P.push(x, y, z); K.push(c.r, c.g, c.b); }, rows = Math.max(1, Math.round(len / 1.6)), y = ICE.top;
  const spine = (z) => Math.min(len, Math.max(0, z)); void rows;
  rim.forEach((a, i) => { const b = rim[(i + 1) % rim.length], za = spine(a[1]), zb = spine(b[1]), in_ = (q, z) => [q[0] * 0.62, z + (q[1] - z) * 0.62], ia = in_(a, za), ib = in_(b, zb);
    v(0, y, za, top); v(ib[0], y, ib[1], top); v(ia[0], y, ia[1], top); if (Math.abs(za - zb) > 1e-3) { v(0, y, za, top); v(0, y, zb, top); v(ib[0], y, ib[1], top); }
    v(ia[0], y, ia[1], top); v(ib[0], y, ib[1], top); v(a[0], y - 0.03, a[1], mid); v(ib[0], y, ib[1], top); v(b[0], y - 0.03, b[1], mid); v(a[0], y - 0.03, a[1], mid);
    const o = 0.93; v(a[0], y - 0.03, a[1], mid); v(b[0], y - 0.03, b[1], mid); v(a[0] * o, -0.3, a[1], low); v(b[0], y - 0.03, b[1], mid); v(b[0] * o, -0.3, b[1], low); v(a[0] * o, -0.3, a[1], low); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.computeVertexNormals();
  const slab = new THREE.Mesh(g, paint.slab); slab.material.side = THREE.DoubleSide; slab.receiveShadow = true; body.add(slab); addOutline(slab, 0.022, '#3b7fa6');
  // ring marks: scallops, as if wave after wave had stopped
  const marks = []; for (let z = 0.3, n = 0; z < len + 0.9; z += 1.15 + r() * 0.35, n++) { const w = 1.25 + r() * 0.3, bend = 0.55, pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; pts.push([u * w, z + (1 - u * u) * bend + Math.sin(u * 7 + n) * 0.05]); } marks.push(ribbon(pts, 0.03 + r() * 0.05, y + 0.012, n % 3 === 2 ? '#a99cf0' : '#f4ffff')); }
  body.add(new THREE.Mesh(mergeGeometries(marks), paint.marks));
  // crystals on the rim, in a few groups that pop up one after the other
  const groups = []; for (let k = 0; k < 4; k++) { const L = []; rim.forEach((q, i) => { if (Math.min(3, Math.floor(clamp(q[1] / len) * 4)) !== k || r() < 0.4) return; const n = r() < 0.4 ? 2 : 1; for (let j = 0; j < n; j++) { const s = (0.07 + r() * 0.08) * (j ? 0.7 : 1), t = (0.24 + r() * 0.42) * (j ? 0.55 : 1); L.push(part(cone, ['#c9bcff', '#9fe9ee', '#f2eeff'][(i + j) % 3], { x: q[0] * 0.96 + j * 0.12, y: y + t * 0.36, z: q[1] + j * 0.08, sx: s, sy: t, sz: s, rz: -Math.sign(q[0]) * (0.25 + r() * 0.3), rx: r() * 0.4 - 0.2, ry: r() * 3 })); } }); if (!L.length) continue; const o = new THREE.Mesh(mergeGeometries(L), paint.gem); o.scale.y = 0.001; body.add(o); addOutline(o, 0.012, '#5a4aa0'); groups.push([o, k]); }
  // cracks, hidden until it warns
  const lines = []; for (let k = 0; k < 3 + len / 2.4; k++) { let x = (r() - 0.5) * 1.6, z = r() * len, a = r() * 6.3; const pts = [[x, z]]; for (let i = 0; i < 6; i++) { a += (r() - 0.5) * 1.5; x += Math.sin(a) * 0.36; z += Math.cos(a) * 0.36; if (Math.abs(x) > 1.6 || z < -1.2 || z > len + 1.2) break; pts.push([x, z]); } if (pts.length > 2) lines.push(ribbon(pts, 0.03, y + 0.02, '#2b5f8f')); }
  const cracks = lines.length ? new THREE.Mesh(mergeGeometries(lines), paint.crack) : new THREE.Group(); cracks.visible = false; body.add(cracks);
  root.position.set(row.x, 0, row.z); root.rotation.y = row.w;
  let age = 0, warn = -1, end = -1;
  const api = {
    root, done: false,
    crack() { if (warn < 0) { warn = 0; cracks.visible = true; } }, melt() { if (end < 0) end = 0; },
    tick(dt) {
      age += dt; const k = clamp(age / 0.55), e = 1 - Math.pow(1 - k, 3); body.scale.set(0.4 + 0.6 * e, 1, Math.max(0.02, e)); for (const [o, n] of groups) o.scale.y = Math.max(0.001, back(clamp((age - 0.18 - n * 0.1) / 0.3)));
      if (warn >= 0) { warn += dt; const s = Math.min(1, warn / 2.5); if (cracks.isMesh) cracks.geometry.setDrawRange(0, Math.ceil(cracks.geometry.attributes.position.count / 3 * clamp(0.25 + warn / 1.6)) * 3); body.position.x = Math.sin(warn * 47) * 0.012 * (1 + s); body.rotation.z = Math.sin(warn * 9) * 0.008 * (1 + s * 2); }
      if (end >= 0) { end += dt; body.position.y = -end * end * 1.1; body.rotation.x = end * 0.1; body.rotation.z = end * 0.16; if (end > 0.9) api.done = true; }
    },
    dispose() { if (root.parent) root.parent.remove(root); body.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); },
  };
  return api;
}
