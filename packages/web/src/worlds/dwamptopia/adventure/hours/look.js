// hours/look.js — how the time powers look (HOURS.md): a ring of sheet music on the ground, paper doubles with a candle inside, the row of
// small lanterns that shows a path, and the ringers' yards. Everything is modelled here.
import * as THREE from 'three';
import { G, heightAt } from '../../../../core.js';
import { toonMat, glowMat, part, mergeGeometries, addOutline, softDotTexture, canvasTexture } from '../../../../rendering/toon.js';
import { noteAt, NOTE } from './rules.js';
import { fromOutline } from './clock.js';
import { floorY, toWorld, inYard, HALF, YARDS } from './yards.js';

const TEAL = '#12747c', CREAM = '#fff6df', RED = '#c8402f', _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler();
let scene = null, vmat = null, geo = null;
export function init(s) {
  scene = s; vmat = toonMat('#ffffff', { vertexColors: true });
  geo = { box: new THREE.BoxGeometry(1, 1, 1), sph: new THREE.SphereGeometry(1, 18, 12), cyl: new THREE.CylinderGeometry(1, 1, 1, 24), low: new THREE.CylinderGeometry(1, 1, 1, 10), tor: new THREE.TorusGeometry(1, 0.08, 7, 30) };
}
/** The ground under feet, yard floors included. */
export function groundAt(x, z) { let h = Math.max(heightAt(x, z), 0); for (const Y of YARDS) if (Math.abs(x - Y.x) < 15 && Math.abs(z - Y.z) < 15 && inYard(Y, x, z)) h = Math.max(h, floorY(Y)); return h; }

// ---------------------------------------------------------------- the staff
const SEG = 84, LINES = 5;
function noteShape() {                                         // a quaver: an oval head, a stem and a flag
  const s = new THREE.Shape(); s.absellipse(0, 0, 0.15, 0.105, 0, 7, false, 0.35); const st = new THREE.Shape(); st.moveTo(0.11, 0.02); st.lineTo(0.145, 0.02); st.lineTo(0.145, 0.62); st.lineTo(0.11, 0.62);
  const f = new THREE.Shape(); f.moveTo(0.14, 0.62); f.quadraticCurveTo(0.2, 0.47, 0.34, 0.4); f.quadraticCurveTo(0.3, 0.3, 0.27, 0.24); f.quadraticCurveTo(0.28, 0.4, 0.14, 0.48);
  return new THREE.ShapeGeometry([s, st, f], 8);
}
export class Staff {
  /** ghost: a preview, thinner and paler. */
  constructor(ghost = false) {
    this.ghost = ghost; this.root = new THREE.Group(); const n = (SEG + 1) * 2 * LINES, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const ix = [];
    for (let l = 0; l < LINES; l++) for (let i = 0; i < SEG; i++) { const a = (l * (SEG + 1) + i) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix);
    this.mat = new THREE.MeshBasicMaterial({ color: TEAL, transparent: true, opacity: ghost ? 0.55 : 0.95, side: THREE.DoubleSide, depthWrite: false }); this.line = new THREE.Mesh(g, this.mat); this.line.frustumCulled = false; this.line.renderOrder = 4; this.root.add(this.line);
    this.n = ghost ? 0 : 14; if (this.n) { this.nm = new THREE.MeshBasicMaterial({ color: TEAL, transparent: true, side: THREE.DoubleSide }); this.notes = new THREE.InstancedMesh(noteShape(), this.nm, this.n); this.notes.frustumCulled = false; this.root.add(this.notes); const w = this.wash = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: '#bfeeea', transparent: true, opacity: 0.16, depthWrite: false })); w.rotation.x = -Math.PI / 2; w.renderOrder = 3; this.root.add(w); }
    this.t = 0; scene.add(this.root);
  }
  /** Lay it at (x, z); k: strength 0..1 (the lines close up and pale as the sound dies). */
  lay(x, z, k, dt = 0, bad = false) {
    this.t += dt; const p = this.line.geometry.attributes.position, a = p.array; let o = 0; const open = Math.min(1, this.ghost ? 1 : this.t * 2.6), wob = this.ghost ? 0 : 0.05 * k;
    for (let l = 0; l < LINES; l++) { const r0 = (NOTE.r - 0.95 + l * 0.235 * (0.35 + 0.65 * k)) * (1 - Math.pow(1 - open, 3)), w = (this.ghost ? 0.018 : 0.03);
      for (let i = 0; i <= SEG; i++) { const an = i / SEG * Math.PI * 2, r = r0 + Math.sin(an * 9 + this.t * (5 - l) + l) * wob, c = Math.cos(an), s = Math.sin(an), px = x + c * r, pz = z + s * r, y = groundAt(px, pz) + 0.09; a[o++] = px - c * w; a[o++] = y; a[o++] = pz - s * w; a[o++] = px + c * w; a[o++] = y; a[o++] = pz + s * w; } }
    p.needsUpdate = true; this.mat.color.set(bad ? '#8a5a55' : TEAL); this.mat.opacity = (this.ghost ? 0.6 : 0.95) * (0.25 + 0.75 * k);
    if (this.n) {
      for (let i = 0; i < this.n; i++) { const an = i / this.n * Math.PI * 2 + this.t * 0.16, u = (this.t * 0.22 + i * 0.618) % 1, r = NOTE.r - 0.9 + (i * 7 % 5) * 0.23, wx = G.env ? G.env.windX || 0 : 0, wz = G.env ? G.env.windZ || 0 : 0, px = x + Math.cos(an) * r + wx * u * 1.6, pz = z + Math.sin(an) * r + wz * u * 1.6;
        _v.set(px, groundAt(px, pz) + 0.25 + u * 1.5, pz); _e.set(0, G.cam.yaw, Math.sin(this.t * 2 + i) * 0.2); _q.setFromEuler(_e); const s = open * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (0.75 + (i % 3) * 0.2); _s.setScalar(Math.max(0.001, s)); this.notes.setMatrixAt(i, _m.compose(_v, _q, _s)); }
      this.notes.instanceMatrix.needsUpdate = true; this.nm.opacity = k; this.wash.position.set(x, groundAt(x, z) + 0.06, z); this.wash.scale.setScalar(NOTE.r * open); this.wash.material.opacity = 0.17 * k;
    }
  }
  show(v) { this.root.visible = v; }
  free() { this.root.removeFromParent(); this.line.geometry.dispose(); this.mat.dispose(); if (this.n) { this.notes.geometry.dispose(); this.notes.dispose(); this.nm.dispose(); this.wash.geometry.dispose(); this.wash.material.dispose(); } }
}

// ---------------------------------------------------------------- a path as a row of small lanterns
const MOST = 14;
export class Row {
  constructor() {
    const g = mergeGeometries([part(geo.sph, '#ffffff', { sx: 0.085, sy: 0.1, sz: 0.085 }), part(geo.low, '#3a2530', { y: 0.1, sx: 0.045, sy: 0.03, sz: 0.045 }), part(geo.low, '#3a2530', { y: -0.1, sx: 0.045, sy: 0.03, sz: 0.045 })]);
    this.mat = new THREE.MeshBasicMaterial({ vertexColors: true }); this.mesh = new THREE.InstancedMesh(g, this.mat, MOST); this.mesh.setColorAt(0, new THREE.Color(CREAM)); this.mesh.frustumCulled = false; this.mesh.visible = false; scene.add(this.mesh); this.c = new THREE.Color();
  }
  /** path rows; k: how far it has been walked (0..1), those behind are lit. bad: it cannot go there. */
  lay(path, k = 0, bad = false, t = 0) {
    if (!path || path.length < 2) { this.mesh.visible = false; return; }
    for (let i = 0; i < MOST; i++) { const u = i / (MOST - 1), r = path[Math.round(u * (path.length - 1))]; _v.set(r[0], r[1] + Math.sin(t * 2 + i) * 0.02, r[2]); _q.identity(); _s.setScalar(i === 0 ? 1.5 : 0.75 + 0.5 * u); this.mesh.setMatrixAt(i, _m.compose(_v, _q, _s)); this.mesh.setColorAt(i, this.c.set(bad ? '#7d6a6a' : u <= k ? '#ffd58a' : i === 0 ? '#fff6df' : '#b5604f')); }
    this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true; this.mesh.visible = true;
  }
  hide() { this.mesh.visible = false; }
  free() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.dispose(); this.mat.dispose(); }
}

// ---------------------------------------------------------------- paper
let paperTex = null, paperMat = null, ghostMat = null, inkMat = null, glow = null;
function papers() {
  if (paperMat) return;
  paperTex = canvasTexture(128, 128, (c) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 128, 128); c.strokeStyle = 'rgba(190,150,110,.28)'; c.lineWidth = 2; for (let y = 8; y < 128; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(128, y); c.stroke(); } c.strokeStyle = 'rgba(200,64,47,.85)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(64, 64, 26, 0.5, 5.9); c.stroke(); c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 48); c.moveTo(64, 64); c.lineTo(76, 70); c.stroke(); });
  paperMat = toonMat('#ffffff', { map: paperTex, emissive: '#ffb45e', emissiveIntensity: 0.28, transparent: true, opacity: 0.94, rim: 0.2 });
  ghostMat = new THREE.MeshBasicMaterial({ color: '#fff1d8', transparent: true, opacity: 0.32, depthWrite: false }); inkMat = new THREE.LineBasicMaterial({ color: RED });
  glow = new THREE.SpriteMaterial({ map: softDotTexture(), color: '#ffc070', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
}
function shapeGeo(s) { const g = s.box ? new THREE.BoxGeometry(s.box[0] * 2, s.box[1] * 2, s.box[2] * 2) : s.cyl ? new THREE.CylinderGeometry(s.cyl[0], s.cyl[0], s.cyl[1] * 2, 14) : new THREE.IcosahedronGeometry(s.ball, 1); return g; }
/** A thing folded from paper. outline: rows from clock.js. ghost: only a hint of it. */
export class Paper {
  constructor(outline, ghost = false) {
    papers(); this.root = new THREE.Group(); this.ghost = ghost; this.geos = [];
    for (const s of fromOutline(outline)) { const g = shapeGeo(s), m = new THREE.Mesh(g, ghost ? ghostMat : paperMat); m.position.set(...s.p); m.quaternion.set(...s.q); if (!ghost) m.castShadow = true; const eg = new THREE.EdgesGeometry(g, 24), l = new THREE.LineSegments(eg, inkMat); m.add(l); this.root.add(m); this.geos.push(g, eg); }
    if (!ghost) { const sp = new THREE.Sprite(glow); sp.scale.setScalar(2.6); this.root.add(sp); }
    scene.add(this.root);
  }
  /** r: a path row · k: how far unfolded, 0..1 · up: metres it has floated away */
  set(r, k = 1, up = 0) { this.root.position.set(r[0], r[1] + up, r[2]); this.root.quaternion.set(r[3], r[4], r[5], r[6]); const e = 1 - Math.pow(1 - k, 3); this.root.scale.set(0.25 + 0.75 * e, Math.max(0.03, e), 0.25 + 0.75 * e); }
  show(v) { this.root.visible = v; }
  free() { this.root.removeFromParent(); for (const g of this.geos) g.dispose(); }
}

// ---------------------------------------------------------------- the yards
const mesh = (list, line = 0.02) => { const m = new THREE.Mesh(mergeGeometries(list), vmat); m.castShadow = m.receiveShadow = true; addOutline(m, line); return m; };
const hash = (i) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
function floorOf(Y) {
  const l = [], STONE = ['#cbbfa6', '#c1b49b', '#d3c8b1', '#b9ad97']; let n = 0;
  l.push(part(geo.box, '#9c917f', { y: -1.03, sx: HALF[0] * 2, sy: 1.9, sz: HALF[1] * 2 }));
  for (let z = -HALF[1] + 1; z < HALF[1]; z += 2) { const off = (Math.round((z + HALF[1]) / 2) % 2) * 0.9; for (let x = -HALF[0] - off; x < HALF[0];) { const w = 1.7 + hash(++n) * 1.5, a = Math.max(x, -HALF[0]), b = Math.min(x + w, HALF[0]); if (b - a > 0.25) l.push(part(geo.box, STONE[n % 4], { x: (a + b) / 2, y: -0.045 + hash(n + 50) * 0.02, z, sx: b - a - 0.07, sy: 0.08, sz: 1.93 })); x += w; } }
  for (let i = 0; i < 3; i++) l.push(part(geo.tor, '#7fa09c', { y: -0.012, rx: Math.PI / 2, sx: 5.4 + i * 0.4, sy: 5.4 + i * 0.4, sz: 0.25 }));
  return mesh(l, 0.03);
}
function stoneOf(s) {
  const [x, y, z] = s.h, l = [part(geo.box, '#b7a88f', { sx: x * 2, sy: y * 2, sz: z * 2 })]; if (y > 0.3) l.push(part(geo.box, '#d8ccb4', { y: y - 0.04, sx: x * 2 + 0.1, sy: 0.14, sz: z * 2 + 0.1 })); else l.push(part(geo.box, '#8f6d4b', { y: -y, sx: x * 2 - 0.2, sy: 0.08, sz: z * 2 - 0.2 }));
  return mesh(l);
}
function thingOf(o) {
  if (o.look === 'slab') { const [r, h] = o.cyl; return mesh([part(geo.cyl, '#a99a86', { sx: r, sy: h * 2, sz: r }), part(geo.tor, '#7d7262', { y: h, rx: Math.PI / 2, sx: r * 0.8, sy: r * 0.8, sz: 0.4 }), part(geo.cyl, '#5f7f7c', { y: h, sx: 0.22, sy: 0.03, sz: 0.22 })]); }
  if (o.look === 'clapper') return mesh([part(geo.sph, '#59606f', { s: o.ball }), part(geo.tor, '#b98a3e', { rx: Math.PI / 2, sx: o.ball, sy: o.ball, sz: 0.9 }), part(geo.tor, '#8a93a6', { y: o.ball, s: 0.14 })]);
  if (o.look === 'stone') return mesh([part(geo.sph, '#b3a48c', { s: o.ball }), part(geo.tor, '#7fa09c', { sx: o.ball * 0.98, sy: o.ball * 0.98, sz: 0.5 }), part(geo.tor, '#7fa09c', { ry: Math.PI / 2, sx: o.ball * 0.98, sy: o.ball * 0.98, sz: 0.5 })]);
  if (o.kind === 'door') { const [x, y, z] = o.box, l = []; for (let i = 0; i < 6; i++) l.push(part(geo.box, i % 2 ? '#8b5f3c' : '#99693f', { x: -x + (i + 0.5) * x / 3, sx: x / 3 - 0.03, sy: y * 2, sz: z * 1.6 })); for (const s of [-0.6, 0.6]) l.push(part(geo.box, '#b98a3e', { y: s * y, sx: x * 2, sy: 0.14, sz: z * 2 })); l.push(part(geo.tor, '#7fa09c', { z: z, s: 0.32 })); return mesh(l); }
  if (o.kind === 'cart') { if (o.lead) { const l = []; for (let i = 0; i < 5; i++) l.push(part(geo.box, i % 2 ? '#a87848' : '#b98652', { x: -0.64 + i * 0.32, sx: 0.29, sy: 0.16, sz: 2.4 })); for (const s of [-1, 1]) l.push(part(geo.box, '#8b5f3c', { x: s * 0.78, y: 0.2, sx: 0.07, sy: 0.3, sz: 2.4 }), part(geo.box, '#8b5f3c', { z: s * 1.18, y: 0.2, sx: 1.6, sy: 0.3, sz: 0.07 })); l.push(part(geo.cyl, '#5f7f7c', { y: 0.36, z: 0.3, sx: 0.34, sy: 0.55, sz: 0.34 }), part(geo.cyl, '#a99a86', { y: 0.3, z: -0.5, sx: 0.42, sy: 0.4, sz: 0.42 })); const q = o.body.shapes[0], m = mesh(l); m.geometry.translate(...q.p); m.children[0].geometry.translate(...q.p); return m; }
    return mesh([part(geo.cyl, '#7a5233', { sx: 0.45, sy: 0.2, sz: 0.45 }), part(geo.tor, '#59606f', { rx: Math.PI / 2, sx: 0.43, sy: 0.43, sz: 2 }), part(geo.box, '#c79a5c', { y: 0.1, sx: 0.8, sy: 0.05, sz: 0.1 }), part(geo.box, '#c79a5c', { y: 0.1, sx: 0.1, sy: 0.05, sz: 0.8 })]); }
  const [x, y, z] = o.box, l = []; for (let i = 0; i < 5; i++) l.push(part(geo.box, i % 2 ? '#b98652' : '#c89560', { x: -x + (i + 0.5) * x * 0.4, sx: x * 0.4 - 0.025, sy: y * 2, sz: z * 2 })); for (const s of [-0.75, 0.75]) l.push(part(geo.box, '#b98a3e', { z: s * z, sx: x * 2 + 0.06, sy: y * 2 + 0.05, sz: 0.12 })); return mesh(l);
}
let bellGeo = null;
function bellOf() {
  if (!bellGeo) { const pts = [[0, 0.42], [0.1, 0.42], [0.2, 0.36], [0.25, 0.2], [0.28, 0], [0.34, -0.2], [0.45, -0.34], [0.47, -0.4], [0.42, -0.4], [0.36, -0.3]].map((p) => new THREE.Vector2(...p)); bellGeo = new THREE.LatheGeometry(pts, 26); }
  const g = new THREE.Group(), m = mesh([part(bellGeo, '#c9973f'), part(geo.tor, '#3f8f8b', { y: -0.24, rx: Math.PI / 2, sx: 0.355, sy: 0.355, sz: 0.35 }), part(geo.tor, '#8b6528', { y: 0.5, s: 0.1 }), part(geo.sph, '#59606f', { y: -0.38, s: 0.1 })]); g.add(m); return g;
}
/** Everything of one yard that can be seen. */
export class YardView {
  constructor(Y, yard) {
    this.Y = Y; this.root = new THREE.Group(); const y0 = floorY(Y); this.root.position.set(Y.x, y0, Y.z); this.root.rotation.y = Y.yaw; this.root.add(floorOf(Y));
    for (const s of Y.stone || []) { const m = stoneOf(s); m.position.set(...s.p); m.rotation.z = s.tilt || 0; this.root.add(m); }
    if (Y.plate) { this.plate = mesh([part(geo.box, '#3f8f8b', { y: 0.03, sx: Y.plate.hx * 2, sy: 0.1, sz: Y.plate.hz * 2 }), part(geo.tor, '#d9c48f', { y: 0.085, rx: Math.PI / 2, s: 0.55 })]); this.plate.position.set(Y.plate.x, 0, Y.plate.z); this.root.add(this.plate); }
    this.bells = Y.bells.map((b) => {
      const g = bellOf(), base = b.base || 0, h = b.p[1] - base + 0.62; g.position.set(b.p[0], b.p[1] + 0.5, b.p[2]); g.children[0].position.y = -0.5; this.root.add(g);
      const p = mesh([part(geo.low, '#7a5233', { y: h / 2, sx: 0.09, sy: h, sz: 0.09 }), part(geo.box, '#7a5233', { y: h, z: -0.36, sx: 0.12, sy: 0.12, sz: 0.95 }), part(geo.low, '#9c917f', { y: 0.08, sx: 0.2, sy: 0.16, sz: 0.2 })]); p.position.set(b.p[0], base, b.p[2] + 0.78); this.root.add(p); return { g, sw: 0, t: 0 };
    });
    // the notice at the edge, with the yard's bell painted on it
    const sign = mesh([part(geo.low, '#7a5233', { y: 0.6, sx: 0.06, sy: 1.2, sz: 0.06 }), part(geo.box, '#c89560', { y: 1.25, z: 0.05, sx: 0.95, sy: 0.6, sz: 0.07, rx: -0.15 }), part(geo.tor, '#12747c', { y: 1.26, z: 0.1, s: 0.17, rx: -0.15 }), part(geo.sph, '#c8402f', { y: 1.26, z: 0.1, s: 0.05 })]); sign.position.set(-HALF[0] + 1.2, 0, HALF[1] - 0.8); this.root.add(sign); this.sign = toWorld(Y, -HALF[0] + 1.2, HALF[1] - 0.8);
    this.things = yard.things.map((o) => {
      let m = thingOf(o); if (o.kind === 'cart' && !o.lead) { const g = new THREE.Group(); m.quaternion.set(...o.cart.rot[o.cart.bodies.indexOf(o.body)]); g.add(m); g.geometry = m.geometry; m = g; } scene.add(m); let rope = null; if (o.rope) { rope = new THREE.Mesh(geo.low, toonMat('#6b4a3a')); scene.add(rope); const [a, b] = toWorld(Y, o.rope[0], o.rope[2]); rope.userData.at = new THREE.Vector3(a, y0 + o.rope[1], b); } return { m, rope }; });
    if (Y.id === 'wheel') { this.hub = mesh([part(geo.cyl, '#5f7f7c', { rx: Math.PI / 2, sx: 0.5, sy: 2.1, sz: 0.5 }), ...[-1, 1].flatMap((s) => [part(geo.tor, '#7a5233', { z: s * 0.98, sx: 2.6, sy: 2.6, sz: 0.9 }), ...[0, 1, 2].map((i) => part(geo.box, '#8b5f3c', { z: s * 0.98, rz: i * Math.PI / 3, sx: 0.12, sy: 5.2, sz: 0.09 }))])]); this.hub.position.set(0, 3.4, 0); this.root.add(this.hub); for (const s of [-1, 1]) { const l = mesh([part(geo.box, '#7a5233', { x: -0.9, y: 1.7, rz: -0.48, sx: 0.18, sy: 3.8, sz: 0.16 }), part(geo.box, '#7a5233', { x: 0.9, y: 1.7, rz: 0.48, sx: 0.18, sy: 3.8, sz: 0.16 })]); l.position.z = s * 1.12; this.root.add(l); } }
    scene.add(this.root);
  }
  set(i, p, q) { const v = this.things[i]; v.m.position.set(...p); v.m.quaternion.set(...q); if (v.rope) { const a = v.rope.userData.at, d = _v.copy(v.m.position).sub(a), l = d.length(); v.rope.position.copy(a).addScaledVector(d, 0.5); v.rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); v.rope.scale.set(0.035, l, 0.035); } }
  ring(n) { const b = this.bells[n]; if (b) { b.sw = 0.55; b.t = 0; } }
  update(dt, press) { for (const b of this.bells) if (b.sw > 0.01) { b.t += dt; b.sw *= Math.exp(-dt * 0.8); b.g.rotation.x = Math.sin(b.t * 8) * b.sw; } if (this.plate) this.plate.position.y += ((press ? -0.05 : 0.01) - this.plate.position.y) * Math.min(1, dt * 12); if (this.hub && this.spin !== undefined) this.hub.rotation.z = this.spin; }
  free() { this.root.removeFromParent(); this.root.traverse((o) => { if (o.isMesh && o.geometry !== bellGeo) o.geometry.dispose(); }); for (const v of this.things) { v.m.removeFromParent(); v.m.geometry.dispose(); if (v.rope) v.rope.removeFromParent(); } }
}
/** A small pendulum over a thing in slow time: it swings as slowly as the thing's clock runs. */
export class Pendulum { constructor() { this.g = new THREE.Group(); const m = new THREE.Mesh(mergeGeometries([part(geo.low, '#12747c', { y: -0.17, sx: 0.012, sy: 0.34, sz: 0.012 }), part(geo.sph, '#12747c', { y: -0.36, s: 0.065 })]), new THREE.MeshBasicMaterial({ vertexColors: true })); this.g.add(m); this.t = 0; scene.add(this.g); } at(x, y, z, k, dt) { this.t += dt * k * 7; this.g.visible = true; this.g.position.set(x, y, z); this.g.rotation.set(0, G.cam.yaw, Math.sin(this.t) * 0.6); } hide() { this.g.visible = false; } }
export { noteAt, glowMat };
