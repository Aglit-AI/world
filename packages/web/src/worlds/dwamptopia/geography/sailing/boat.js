// =============================================================================
// sea/boat.js — the Petalskiff: a hull folded like a petal, a leaf for a sail and a lantern on its curled bow. Built in code.
// buildSkiff() -> { root, tick(dt, s), dispose() }. The origin is the middle of the hull at the waterline, the bow points to +Z.
// s = { v: m/s, turn: rad/s, sail: 0 furled .. 1 full, windYaw: where the wind blows, relative to the hull, t: seconds, up: 0..1 while it unfolds }
// =============================================================================
import * as THREE from 'three';
import { toonMat, addOutline, part, mergeGeometries } from '../../../../rendering/toon.js';

const LEN = 2.35, RINGS = 26, AROUND = 14;
const mix = (a, b, k) => a + (b - a) * k, damp = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
const beam = (t) => 0.98 * Math.pow(Math.sin(Math.PI * (0.13 + 0.87 * t)), 0.72) + 0.02;             // t 0 stern .. 1 bow
const rail = (t) => 0.44 + 0.14 * Math.pow(1 - t, 3) + 0.62 * Math.pow(t, 4.5), keel = (t) => -0.36 + 0.5 * Math.pow(t, 5) + 0.1 * Math.pow(1 - t, 4);
const alongZ = (t) => mix(-LEN + 0.35, LEN, t);

/** One skin of the hull: inset 0 outside, > 0 inside. */
function skin(inset, colorOf, flip) {
  const P = [], K = [], I = [], c = new THREE.Color();
  for (let j = 0; j <= RINGS; j++) for (let i = 0; i <= AROUND; i++) {
    const t = j / RINGS, u = (i / AROUND * 2 - 1) * Math.PI / 2, w = Math.max(0.01, beam(t) - inset), y0 = keel(t) + inset, y1 = rail(t);
    P.push(Math.sin(u) * w, y0 + (y1 - y0) * Math.pow(1 - Math.cos(u), 1.25), alongZ(t) - inset * (t > 0.5 ? 1 : -1) * 0.6);
    c.set(colorOf(t, Math.abs(i / AROUND * 2 - 1))); K.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < RINGS; j++) for (let i = 0; i < AROUND; i++) { const a = j * (AROUND + 1) + i, b = a + AROUND + 1; if (!flip) I.push(a, b, a + 1, a + 1, b, b + 1); else I.push(a, a + 1, b, a + 1, b + 1, b); }
  // the stern board closes the first ring; its own corners keep the edge crisp
  const n = P.length / 3, z0 = alongZ(0) + inset * 0.6; for (let i = 0; i <= AROUND; i++) { P.push(P[i * 3], P[i * 3 + 1], z0); c.set(colorOf(0.04, 0.5)); K.push(c.r, c.g, c.b); }
  P.push(0, rail(0), z0); c.set(colorOf(0.04, 0)); K.push(c.r, c.g, c.b);
  for (let i = 0; i < AROUND; i++) if (flip) I.push(n + i, n + AROUND + 1, n + i + 1); else I.push(n + i, n + i + 1, n + AROUND + 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const tube = (pts, r, color, seg = 24) => part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 7), color);
const lerpHex = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();

/** Floor boards from side to side a little above the waterline, so no sea shows inside the hull. */
function floor(y) {
  const P = [], K = [], I = [], c = new THREE.Color(), half = (t) => { const k = Math.min(1, Math.max(0, (y - keel(t)) / (rail(t) - keel(t)))), cu = 1 - Math.pow(k, 0.8); return Math.sqrt(Math.max(0, 1 - cu * cu)) * beam(t) - 0.015; };
  const n = 40; for (let j = 0; j < n; j++) { const t0 = j / n, t1 = (j + 1) / n; if (keel(t1) > y) break; for (const s of [-1, 0, 1]) { const at = P.length / 3; for (const t of [t0, t1]) for (const e of [s - 0.5, s + 0.5]) { P.push(Math.max(-1, Math.min(1, e / 1.5)) * half(t), y, alongZ(t)); c.set(s ? (s > 0 ? '#c98f5e' : '#d8a470') : '#e0b07c'); K.push(c.r, c.g, c.b); } I.push(at, at + 2, at + 1, at + 1, at + 2, at + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

let kit = null;
function makeKit() {
  const petal = (t, e) => (Math.abs(Math.sin(e * 9.5)) < 0.16 && t < 0.93 ? lerpHex('#c94f78', '#f0a58e', t) : lerpHex(lerpHex('#e2648a', '#ffb79a', Math.pow(t, 1.4)), '#fff0d2', Math.pow(e, 6) * 0.5));
  const outer = skin(0, petal, true), inner = skin(0.07, () => '#ffe9cc', false);
  const WOOD = '#a86f4a', PALE = '#d39b68', GOLD = '#f2c14e', box = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.SphereGeometry(1, 14, 10), cyl = new THREE.CylinderGeometry(1, 1, 1, 10);
  const rim = []; for (const s of [-1, 1]) rim.push(tube(Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [s * beam(t), rail(t) + 0.015, alongZ(t)]; }), 0.042, GOLD, 40));
  const fit = [...rim];
  for (const [z, w] of [[-1.3, 1.15], [0.05, 1.75], [1.05, 1.5]]) { fit.push(part(box, WOOD, { y: 0.55, z, sx: w, sy: 0.07, sz: 0.36 })); fit.push(part(box, PALE, { y: 0.59, z, sx: w * 0.94, sy: 0.02, sz: 0.27 })); }
  fit.push(floor(0.15));
  fit.push(tube([[0, 0.95, LEN - 0.06], [0, 1.42, LEN + 0.2], [0, 1.82, LEN + 0.1], [0, 1.9, LEN - 0.22], [0, 1.68, LEN - 0.36], [0, 1.54, LEN - 0.2]], 0.052, '#5f9c6d', 30));   // the curled stem
  fit.push(part(ball, '#7cc489', { y: 1.3, z: LEN + 0.2, x: 0.16, sx: 0.17, sy: 0.03, sz: 0.09, rz: 0.5, ry: 0.4 }));
  fit.push(part(cyl, WOOD, { y: 0.92, z: -1.82, sx: 0.035, sy: 0.62, sz: 0.035, rx: -0.2 }), part(box, '#e2648a', { y: 0.0, z: -2.1, sx: 0.06, sy: 0.85, sz: 0.4 }));   // rudder
  fit.push(tube([[0, 1.18, -1.88], [0.06, 1.13, -1.62], [0.14, 1.06, -1.42]], 0.03, WOOD, 8));                         // tiller
  const mast = mergeGeometries([tube([[0, 0.1, 0.52], [0, 1.5, 0.55], [0, 3.0, 0.48], [0, 3.95, 0.28]], 0.055, WOOD, 20), part(ball, GOLD, { y: 3.98, z: 0.26, s: 0.085 })]);
  // the sail: half a leaf, wider low down, with a pale midrib; bent by the wind in tick()
  const U = 12, V = 36, P = [], K = [], I = [], c = new THREE.Color();
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) {
    const v = j / V, u = i / U, w = 1.95 * Math.pow(Math.sin(Math.PI * Math.pow(0.04 + 0.95 * v, 0.72)), 0.85), vein = Math.max(0, 1 - Math.abs(Math.sin((v * 5 - u * 1.1) * Math.PI)) / 0.42);
    P.push(0, 1.02 + v * 2.82 - u * w * 0.12, -u * w); c.set(u < 0.07 ? '#fff3c9' : lerpHex(lerpHex('#58b79c', '#cfeec0', Math.pow(u, 1.5) * 0.75 + v * 0.2), '#e4f7cf', vein * 0.6 * (1 - u * 0.6))); K.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + U + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const sail = { P, K, I, U, V };
  const lamp = mergeGeometries([part(cyl, GOLD, { y: 0.17, sx: 0.09, sy: 0.03, sz: 0.09 }), part(cyl, GOLD, { y: -0.13, sx: 0.075, sy: 0.03, sz: 0.075 }), part(cyl, '#6b4a5e', { y: 0.24, sx: 0.012, sy: 0.12, sz: 0.012 })]), glow = part(ball, null, { sx: 0.105, sy: 0.14, sz: 0.105 });
  return { outer, inner, fit: mergeGeometries(fit), mast, sail, lamp, glow, paint: toonMat('#ffffff', { vertexColors: true }), cloth: toonMat('#ffffff', { vertexColors: true, side: THREE.DoubleSide, emissive: '#2f6b58', emissiveIntensity: 0.18 }), light: new THREE.MeshBasicMaterial({ color: '#ffe08a' }) };
}

export function buildSkiff() {
  const k = kit || (kit = makeKit()), root = new THREE.Group(), hull = new THREE.Group(), rig = new THREE.Group(), lantern = new THREE.Group();
  const add = (g, m, to, line) => { const o = new THREE.Mesh(g, m); o.castShadow = true; to.add(o); if (line) addOutline(o, line); return o; };
  root.name = 'Petalskiff'; root.add(hull);
  const wood = add(k.outer, k.paint, hull, 0.026); add(k.inner, k.paint, hull); add(k.fit, k.paint, hull, 0.014); add(k.mast, k.paint, hull, 0.016); wood.receiveShadow = true;
  const g = new THREE.BufferGeometry(), s = k.sail; g.setAttribute('position', new THREE.Float32BufferAttribute(s.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(s.K, 3)); g.setIndex(s.I); g.computeVertexNormals();
  const cloth = new THREE.Mesh(g, k.cloth); cloth.castShadow = true; cloth.position.z = 0.5; cloth.frustumCulled = false; rig.add(cloth); hull.add(rig); cloth.userData.noOutline = true;
  lantern.position.set(0, 1.5, LEN - 0.2); add(k.lamp, k.paint, lantern, 0.01).position.y = -0.24; const lit = new THREE.Mesh(k.glow, k.light); lit.position.y = -0.22; lantern.add(lit); hull.add(lantern);
  let side = 0.4, open = 0, roll = 0, sway = 0;
  function tick(dt, st) {
    open = damp(open, st.sail, 2.2, dt);
    // the sail swings to the lee side and bellies out with the wind
    const lee = Math.sin(st.windYaw), want = (lee >= 0 ? 1 : -1) * (0.35 + 0.6 * Math.max(0, Math.cos(st.windYaw))); side = damp(side, want, 1.6, dt); cloth.rotation.y = -side * open;
    const p = g.attributes.position, belly = (0.12 + 0.34 * open) * (side >= 0 ? 1 : -1), { U, V } = s;
    for (let j = 0, n = 0; j <= V; j++) for (let i = 0; i <= U; i++, n++) {
      const u = i / U, v = j / V, fold = 0.16 + 0.84 * open, flap = Math.sin(st.t * 5.2 + u * 4 + v * 3) * 0.045 * u * (1.3 - open * 0.7);
      p.setXYZ(n, (Math.sin(u * Math.PI * 0.82) * Math.sin(v * Math.PI * 0.95 + 0.1) * belly + flap) * fold, s.P[n * 3 + 1], s.P[n * 3 + 2] * fold);
    }
    p.needsUpdate = true; g.computeVertexNormals();
    roll = damp(roll, -st.turn * 0.13 * Math.min(1, st.v / 6) + side * open * 0.05, 3, dt);
    const up = st.up === undefined ? 1 : st.up, q = Math.max(0, st.v);
    hull.rotation.set(Math.sin(st.t * 1.15 + st.seed) * 0.026 - Math.min(0.06, q * 0.006), 0, roll + Math.sin(st.t * 0.9 + st.seed * 2) * 0.035);
    const e = 1 - Math.pow(1 - up, 3), pop = e + Math.sin(up * Math.PI) * 0.12; hull.scale.set(0.25 + 0.75 * pop, pop, 0.55 + 0.45 * pop); hull.position.y = (1 - e) * -0.9;
    sway = damp(sway, st.turn * 0.4 + Math.sin(st.t * 1.7) * 0.1, 4, dt); lantern.rotation.set(Math.sin(st.t * 1.3) * 0.1 - q * 0.015, 0, sway);
  }
  return { root, tick, dispose() { if (root.parent) root.parent.remove(root); g.dispose(); } };
}
/** How the swell lifts something at (x, z): the same sum of slow waves for everything afloat. */
export const swell = (x, z, t) => Math.sin(t * 1.25 + x * 0.11 + z * 0.07) * 0.055 + Math.sin(t * 0.8 - x * 0.05 + z * 0.13) * 0.045;
