// =============================================================================
// World: riders/bike.js
// The bikes of the island: one bent ash beam from the back wheel over to the front, wooden rims on brass spokes, a belt instead of a
// chain, a lantern on a swan neck, a willow basket and a bell. Our own design. Only the body: who rides it, and where, is elsewhere.
//
//   makeBike({ beam, paint, seat, build }) -> bike       build: 'post' (big basket in front, bags behind) or 'shop' (crate behind, tools)
//   bike.root       facing +z, wheels on y 0, at the middle between the wheels
//   bike.at         { seat, gripL, gripR, in: the way the handles point to the middle } in root's own metres; grips follow the steering
//   bike.pedal(s, out)       the middle of the left (1) or right (-1) pedal
//   bike.tick(dt, { go, steer, lamp, stand, ring })      go: metres rolled since the last call; steer: turn of the front wheel, radians
//   bike.dispose()
// =============================================================================
import * as THREE from 'three';
import { toonMat, glowMat, addOutline, part, mergeGeometries } from '../../../../rendering/toon.js';

export const WHEEL = 0.345, BASE = 1.14, CRANK = 0.145, HUB = 0.335, TURN = 3.3;          // metres; TURN: how far one round of the pedals goes
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2, BRASS = '#d9a441', DARK = '#4a3a44', BACK = -BASE / 2, FRONT = BASE / 2, RAKE = 0.32, HEAD = V(0, 0.86, FRONT - 0.2);
const rod = (a, b, r, col, r2 = r, n = 8) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r2, r, d.length(), n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); return part(g, col, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 }); };
const curve = (pts, r, col, n = 28, k = 8) => part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, k, false), col);
const box = (w, h, d, col, t) => part(new THREE.BoxGeometry(w, h, d), col, t);

function solid(list, ink = 0.01) { const m = new THREE.Mesh(mergeGeometries(list), toonMat('#ffffff', { vertexColors: true })); m.castShadow = true; if (ink) addOutline(m, ink); return m; }
function wheel(paint) {
  const L = [part(new THREE.TorusGeometry(WHEEL - 0.02, 0.02, 8, 30), DARK, { ry: PI / 2 }), part(new THREE.TorusGeometry(WHEEL - 0.05, 0.017, 6, 30), '#c58f55', { ry: PI / 2 }), part(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 10), BRASS, { rz: PI / 2 })];
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; L.push(rod(V(i % 2 ? 0.022 : -0.022, Math.cos(a) * 0.028, Math.sin(a) * 0.028), V(0, Math.cos(a + 0.16) * (WHEEL - 0.05), Math.sin(a + 0.16) * (WHEEL - 0.05)), 0.0045, BRASS, 0.0045, 5)); }
  L.push(part(new THREE.SphereGeometry(0.02, 8, 6), paint, { y: 0.2226, z: 0.035, sx: 0.9 }));      // a painted bead on a spoke: you see that it turns
  return solid(L, 0.008);
}
function basket(w, h, d, x, y, z) {
  const L = [], a = '#d8a868', b = '#b9854a';
  for (let i = 0; i < 5; i++) { const k = 0.84 + 0.16 * i / 4, yy = y + (i + 0.5) * h / 5; L.push(box(w * k, h / 5 * 0.94, 0.02, i % 2 ? a : b, { x, y: yy, z: z + d * k / 2 }), box(w * k, h / 5 * 0.94, 0.02, i % 2 ? a : b, { x, y: yy, z: z - d * k / 2 }), box(0.02, h / 5 * 0.94, d * k, i % 2 ? b : a, { x: x + w * k / 2, y: yy, z }), box(0.02, h / 5 * 0.94, d * k, i % 2 ? b : a, { x: x - w * k / 2, y: yy, z })); }
  L.push(box(w * 0.84, 0.015, d * 0.84, b, { x, y: y + 0.01, z })); for (const s of [1, -1]) L.push(rod(V(x - w / 2, y + h, z + s * d / 2), V(x + w / 2, y + h, z + s * d / 2), 0.014, '#8a5a34'), rod(V(x + s * w / 2, y + h, z - d / 2), V(x + s * w / 2, y + h, z + d / 2), 0.014, '#8a5a34')); return L;
}

export function makeBike({ beam = '#b77b46', paint = '#3f7f8c', seat = 0.86, build = 'post' } = {}) {
  const root = new THREE.Group(); root.name = 'bike'; const own = [], add = (m, to, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); to.add(m); own.push(m); return m; };
  // --- the frame: the long beam, a brass stay under it, the seat post and the belt
  const C = V(0, HUB, -0.03), S = V(0, seat - 0.05, -0.23), L = [
    curve([V(0, WHEEL, BACK), V(0, 0.6, BACK + 0.16), V(0, 0.62, -0.08), V(0, 0.64, 0.14), V(0, HEAD.y - 0.055, HEAD.z + 0.018)], 0.03, beam, 34, 10), curve([V(0, 0.62, -0.13), C.clone(), V(0, 0.36, 0.16), V(0, 0.745, HEAD.z + 0.036)], 0.018, paint, 26), rod(V(0, 0.58, -0.17), S, 0.016, BRASS),
    rod(HEAD.clone().add(V(0, -0.13, 0.045)), HEAD.clone().add(V(0, 0.03, -0.01)), 0.032, BRASS), part(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 14), BRASS, { x: 0, y: C.y, z: C.z, rz: PI / 2 })];
  for (const s of [1, -1]) L.push(rod(V(s * 0.055, WHEEL, BACK), V(s * 0.03, 0.6, -0.15), 0.011, paint), rod(V(s * 0.055, WHEEL, BACK), V(s * 0.04, HUB, C.z), 0.011, paint));
  for (const y of [1, -1]) L.push(rod(V(-0.066, C.y + y * 0.075, C.z), V(-0.066, WHEEL + y * 0.042, BACK), 0.006, DARK, 0.006, 5));
  L.push(part(new THREE.CylinderGeometry(0.046, 0.046, 0.018, 14), BRASS, { x: -0.066, y: WHEEL, z: BACK, rz: PI / 2 }));
  // seat: leather on two brass springs
  L.push(part(new THREE.SphereGeometry(0.1, 14, 10), '#7a4a34', { y: seat - 0.012, z: -0.265, sx: 1.12, sy: 0.36, sz: 0.95 }), part(new THREE.SphereGeometry(0.06, 12, 8), '#7a4a34', { y: seat - 0.008, z: -0.15, sx: 0.72, sy: 0.5, sz: 1.5 })); for (const s of [1, -1]) L.push(part(new THREE.TorusGeometry(0.026, 0.008, 6, 12), BRASS, { x: s * 0.06, y: seat - 0.055, z: -0.3, ry: PI / 2 }));
  // guards over the wheels
  const arc = (z, a0, a1) => { const pts = []; for (let i = 0; i <= 12; i++) { const a = a0 + (a1 - a0) * i / 12; pts.push([a, z]); } const G = []; for (let i = 0; i < 12; i++) { const a = (pts[i][0] + pts[i + 1][0]) / 2, r = WHEEL + 0.035; G.push(box(0.085, 0.012, r * (a1 - a0) / 12 * 1.12, i % 6 === 5 ? '#f3e6c8' : paint, { y: Math.cos(a) * r, z: z + Math.sin(a) * r, rx: a })); } return G; };
  for (const g of arc(0, -1.95, 0.55)) { g.translate(0, WHEEL, BACK); L.push(g); }
  // behind the seat
  const R = WHEEL + 0.085, z0 = BACK - 0.04; L.push(box(0.2, 0.018, 0.36, beam, { y: WHEEL + R - 0.02, z: z0 })); for (const s of [1, -1]) L.push(rod(V(s * 0.06, WHEEL, BACK), V(s * 0.09, WHEEL + R - 0.02, z0 - 0.1), 0.008, BRASS));
  if (build === 'post') for (const s of [1, -1]) L.push(box(0.1, 0.24, 0.29, '#a8623c', { x: s * 0.15, y: WHEEL + R - 0.15, z: z0 }), box(0.11, 0.1, 0.3, '#8c4c2e', { x: s * 0.152, y: WHEEL + R - 0.075, z: z0 }), box(0.012, 0.04, 0.05, BRASS, { x: s * 0.21, y: WHEEL + R - 0.12, z: z0 }));
  else { const y = WHEEL + R; L.push(box(0.34, 0.16, 0.012, '#9a6a3e', { y: y + 0.07, z: z0 + 0.17 }), box(0.34, 0.16, 0.012, '#9a6a3e', { y: y + 0.07, z: z0 - 0.17 }), box(0.34, 0.012, 0.34, '#7d532f', { y: y + 0.0, z: z0 })); for (const s of [1, -1]) L.push(box(0.012, 0.16, 0.34, '#b07c4a', { x: s * 0.17, y: y + 0.07, z: z0 }));
    L.push(part(new THREE.TorusGeometry(0.13, 0.018, 8, 20), DARK, { x: 0.03, y: y + 0.17, z: z0 + 0.03, rx: 0.5, ry: 0.3 }), rod(V(-0.1, y + 0.03, z0 - 0.1), V(-0.13, y + 0.32, z0 - 0.06), 0.012, BRASS), box(0.05, 0.05, 0.018, BRASS, { x: -0.132, y: y + 0.335, z: z0 - 0.06 }), part(new THREE.CylinderGeometry(0.03, 0.036, 0.1, 10), '#7f9a4a', { x: 0.11, y: y + 0.11, z: z0 - 0.11 }), part(new THREE.ConeGeometry(0.02, 0.09, 8), BRASS, { x: 0.11, y: y + 0.2, z: z0 - 0.11 })); }
  add(solid(L), root);
  const back = add(wheel(paint), root, 0, WHEEL, BACK);
  // --- the pedals
  const crank = new THREE.Group(); crank.position.copy(C); root.add(crank);
  add(solid([part(new THREE.TorusGeometry(0.075, 0.009, 6, 20), BRASS, { x: -0.066, ry: PI / 2 }), ...[0, 1, 2].map((i) => rod(V(-0.066, 0, 0), V(-0.066, Math.cos(i * TAU / 3) * 0.075, Math.sin(i * TAU / 3) * 0.075), 0.007, BRASS, 0.007, 5)), rod(V(0.085, 0, 0), V(0.095, -CRANK, 0), 0.011, BRASS), rod(V(-0.085, 0, 0), V(-0.095, CRANK, 0), 0.011, BRASS), rod(V(-0.1, 0, 0), V(0.1, 0, 0), 0.012, DARK)], 0.007), crank);
  const pads = [1, -1].map((s) => add(solid([box(0.095, 0.022, 0.085, '#8a5a34'), box(0.099, 0.012, 0.02, BRASS, { z: 0.034 })], 0.006), root));
  // --- what turns with the hands
  const fork = new THREE.Group(), tilt = new THREE.Group(); tilt.position.copy(HEAD); tilt.rotation.x = -RAKE; tilt.add(fork); root.add(tilt);
  const inv = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), RAKE), F = (x, y, z) => V(x, y - HEAD.y, z - HEAD.z).applyQuaternion(inv), top = seat + 0.2, K = [];

  for (const s of [1, -1]) { K.push(curve([F(s * 0.045, WHEEL, FRONT), F(s * 0.05, WHEEL + 0.2, FRONT - 0.03), F(s * 0.045, 0.75, FRONT - 0.17), F(s * 0.01, 0.8, FRONT - 0.18)], 0.013, paint, 16), curve([F(0, HEAD.y - 0.01, HEAD.z + 0.004), F(0, HEAD.y + 0.06, HEAD.z - 0.02), F(s * 0.05, top - 0.02, HEAD.z - 0.02), F(s * 0.15, top + 0.03, HEAD.z - 0.02), F(s * 0.24, top + 0.016, HEAD.z - 0.075), F(s * 0.33, top - 0.004, HEAD.z - 0.16)], 0.012, BRASS, 26));
    K.push(rod(F(s * 0.243, top + 0.015, HEAD.z - 0.078), F(s * 0.335, top - 0.005, HEAD.z - 0.165), 0.018, '#7a4a34')); }
  for (const g of arc(0, -1.0, 1.1)) { g.translate(0, WHEEL - HEAD.y, FRONT - HEAD.z); g.applyQuaternion(inv); K.push(g); }
  // the bell by the right thumb; the lantern hangs from a swan neck
  const bl = F(-0.16, top + 0.055, HEAD.z - 0.005); K.push(part(new THREE.SphereGeometry(0.032, 12, 8, 0, TAU, 0, PI / 2), BRASS, { x: bl.x, y: bl.y, z: bl.z }), part(new THREE.SphereGeometry(0.008, 6, 5), DARK, { x: bl.x, y: bl.y + 0.034, z: bl.z }));
  const zl = build === 'post' ? FRONT + 0.36 : FRONT + 0.16, yl = build === 'post' ? 0.72 : 0.86; if (build === 'post') { const q = basket(0.36, 0.2, 0.26, 0, 0.82, FRONT + 0.1); q.push(box(0.22, 0.02, 0.15, '#fff6df', { x: -0.03, y: 1.005, z: FRONT + 0.12, ry: 0.3, rx: 0.12 }), box(0.17, 0.11, 0.13, '#c98a52', { x: 0.07, y: 0.95, z: FRONT + 0.05, ry: -0.2 }), rod(V(0, 0.72, FRONT - 0.13), V(0, 0.83, FRONT + 0.14), 0.01, BRASS)); for (const g of q) { g.translate(0, -HEAD.y, -HEAD.z); g.applyQuaternion(inv); K.push(g); } }
  K.push(curve([F(0, 0.8, FRONT - 0.17), F(0, build === 'post' ? 0.79 : 0.98, FRONT - 0.04), F(0, yl + 0.16, zl - 0.03), F(0, yl + 0.1, zl)], 0.008, BRASS, 18)); const lt = F(0, yl, zl);
  K.push(part(new THREE.ConeGeometry(0.052, 0.045, 8), paint, { x: lt.x, y: lt.y + 0.075, z: lt.z }), part(new THREE.CylinderGeometry(0.046, 0.046, 0.015, 8), BRASS, { x: lt.x, y: lt.y - 0.055, z: lt.z })); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; K.push(rod(V(lt.x + Math.cos(a) * 0.038, lt.y - 0.05, lt.z + Math.sin(a) * 0.038), V(lt.x + Math.cos(a) * 0.038, lt.y + 0.055, lt.z + Math.sin(a) * 0.038), 0.004, BRASS, 0.004, 4)); }
  add(solid(K, 0.008), fork); const fw = F(0, WHEEL, FRONT), front = add(wheel(paint), fork, fw.x, fw.y, fw.z);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.095, 8), toonMat('#ffe7a6', { emissive: '#ffb84a', emissiveIntensity: 0.35, unique: true })); glass.position.copy(lt); fork.add(glass);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), glowMat('#ffb84a', { opacity: 0.16, unique: true })); halo.position.copy(lt); halo.visible = false; fork.add(halo);
  // the stand folds up under way
  const leg = add(solid([rod(V(0, 0, 0), V(0.17, -0.31, 0.02), 0.01, BRASS), box(0.05, 0.014, 0.05, BRASS, { x: 0.175, y: -0.315, z: 0.02 })], 0.006), root, 0.03, 0.325, -0.16);
  const at = { seat: V(0, seat, -0.23), gripL: V(), gripR: V(), inL: V(), inR: V() }; let rolled = 0, turn = 0, st = 0;
  const bike = {
    root, at, get phase() { return turn; },
    pedal(s, out) { const a = turn + (s > 0 ? 0 : PI); return out.set(s * 0.145, C.y - Math.cos(a) * CRANK, C.z - Math.sin(a) * CRANK); },
    tick(dt, { go = 0, steer = 0, lamp = 0, stand = 0, back: still = false } = {}) {
      rolled = (rolled + go) % (TAU * WHEEL * 1000); back.rotation.x = front.rotation.x = rolled / WHEEL; if (!still) turn = (turn + go / TURN * TAU) % TAU; crank.rotation.x = turn;
      for (const [i, s] of [[0, 1], [1, -1]]) { bike.pedal(s, pads[i].position); pads[i].rotation.x = 0.12 * Math.sin(turn + (s > 0 ? 0 : PI)); }
      fork.rotation.y = steer; st += (stand - st) * Math.min(1, dt * 7); leg.rotation.x = (1 - st) * -1.35; leg.rotation.z = (1 - st) * -0.35;
      glass.material.emissiveIntensity = 0.3 + lamp * 1.1; halo.visible = lamp > 0.02; halo.material.opacity = 0.18 * lamp;
      tilt.updateMatrix(); fork.updateMatrix(); for (const s of [1, -1]) { const g = s > 0 ? at.gripL : at.gripR, d = s > 0 ? at.inL : at.inR; g.copy(F(s * 0.29, top + 0.005, HEAD.z - 0.122)).applyMatrix4(fork.matrix).applyMatrix4(tilt.matrix); d.copy(F(s * 0.243, top + 0.015, HEAD.z - 0.078)).applyMatrix4(fork.matrix).applyMatrix4(tilt.matrix).sub(g).normalize(); }
    },
    dispose() { root.removeFromParent(); root.traverse((o) => { if (o.isMesh && !o.userData.isOutline) o.geometry.dispose(); }); glass.material.dispose(); halo.material.dispose(); },
  };
  bike.tick(0); return bike;
}
