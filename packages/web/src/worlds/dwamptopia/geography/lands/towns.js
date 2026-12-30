// =============================================================================
// World: earth/towns.js — the settlements and landmarks of the wide lands, all our own and all built in code.
//   Waxwick         houses of honey stone, six sides each, under roofs of poured wax with a wick on top; a candle as tall as a tower
//   Humming Comb    a crescent of giant six-sided pipes that the wind plays
//   Drumleaf        round drum houses, each under one enormous leaf that the rain plays
//   Rain Bowl       a tree whose crown grew into a bowl; it is always a little too full
// A place is built when the player comes near and given back when far (one merged mesh per material). Colliders stand only while it does.
// =============================================================================
import * as THREE from 'three';
import { pairMat, mergeStatic } from '../../../../characters/look/cohesion.js';
import { lin } from '../../../../characters/look/palette.js';
import { G, heightAt, hash2 } from '../../../../core.js';
import { PLACE, PORTS, SHORES, TRAILS } from './lands.js';
import { PLOTS } from './plots.js';
import { limb } from './plants.js';

const TAU = Math.PI * 2, NEAR = 620, FAR = 780;
const COL = {
  wax: ['#fff0cf', '#cda596'], waxDeep: ['#ffdf9f', '#c48a68'], honey: ['#eab566', '#94604e'], comb: ['#d98f45', '#84493f'], timber: ['#9a6a4e', '#5a3e50'], teal: ['#4fa9a6', '#2b6075'], stone: ['#d9c1a0', '#8f7480'], rope: ['#d8b98a', '#8a6660'],
  bark: ['#8a6c68', '#483b54'], drum: ['#c98a5e', '#754a56'], band: ['#f2d9a8', '#a98074'], paint: ['#d8587a', '#7f3562'], paint2: ['#3f9fae', '#23577a'], leafA: ['#3fae84', '#1a5f66'], leafB: ['#6cc98a', '#2c7a72'], leafC: ['#2b8f86', '#154f62'], rib: ['#a9e69e', '#4c9a7e'], moss: ['#4fae7c', '#215f66'], water: ['#9fe0ea', '#5a9ac4'],
};
// lights: a pair, the light's colour, and how much of it stays on by day
const LAMP = { flame: [['#ffd071', '#ec8a4c'], '#ffa03c', 0.35], amber: [['#ffc566', '#c4784a'], '#ff9f45', 0.10], seed: [['#ff9cc4', '#b45a90'], '#ff6fae', 0.12], drip: [['#c8f4ff', '#7ab8d8'], '#6fd0ff', 0.05] };
const mats = new Map(), lamps = []; let nLamp = 0;
function mat(name) {
  let m = mats.get(name); if (m) return m;
  if (LAMP[name]) { const [pair, c, day] = LAMP[name], e = 0.0003 * ++nLamp; m = pairMat('prop', pair, { emissive: [e, e, e] }); lamps.push([m.userData.look.u.uEmis.value, lin(c), day]); }
  else m = pairMat(/leaf|moss|rib/.test(name) ? 'foliage' : /stone|honey|comb/.test(name) ? 'building' : name === 'bark' ? 'bark' : 'prop', COL[name], /leaf|rib/.test(name) ? { side: THREE.DoubleSide } : {});
  mats.set(name, m); return m;
}
// ---- builders ------------------------------------------------------------------------------------------------------------------
const bare = (g) => { g.deleteAttribute('uv'); return g; }, geos = new Map(), cached = (k, f) => { let g = geos.get(k); if (!g) geos.set(k, g = f()); return g; };
function put(g, name, geo, x = 0, y = 0, z = 0, ry = 0, s = 1) { const m = new THREE.Mesh(geo, mat(name)); m.position.set(x, y, z); m.rotation.y = ry; if (typeof s === 'number') m.scale.setScalar(s); else m.scale.set(...s); m.castShadow = m.receiveShadow = true; if (/leaf|rib|moss/.test(name) || LAMP[name]) m.userData.lkNoInk = true; g.add(m); return m; }
const cyl = (a, b, h, n, flat) => cached(['c', a, b, h, n, flat].join(), () => { let g = bare(new THREE.CylinderGeometry(a, b, h, n)); if (flat) { g = g.toNonIndexed(); g.computeVertexNormals(); } g.translate(0, h / 2, 0); return g; });
const ball = (n = 10) => cached('b' + n, () => bare(new THREE.SphereGeometry(1, n, Math.max(5, n * 0.7 | 0)))), boxG = cached('box', () => bare(new THREE.BoxGeometry(1, 1, 1)));
const box = (g, name, w, h, d, x, y, z, ry = 0) => put(g, name, boxG, x, y, z, ry, [w, h, d]);
const turn = (key, pts, n) => cached('t' + key, () => bare(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), n)));
const child = (g, x, y, z, ry = 0) => { const c = new THREE.Group(); c.position.set(x, y, z); c.rotation.y = ry; g.add(c); return c; };
function flame(g, x, y, z, s) { put(g, 'flame', cached('flame', () => bare(new THREE.LatheGeometry([[0.001, -0.5], [0.24, -0.42], [0.36, -0.12], [0.30, 0.2], [0.14, 0.62], [0.02, 1.05]].map((p) => new THREE.Vector2(...p)), 9))), x, y + 0.5 * s, z, 0, s); }
/** Poured wax on a six-sided wall: a dome with a rolled lip and runs that stopped half way down. */
function waxRoof(g, r, y, seed, tall = 1) {
  put(g, 'wax', turn('wax' + tall, [[1.13, -0.20], [1.22, -0.10], [1.20, 0.04], [1.02, 0.20], [0.74, 0.44 * tall], [0.42, 0.70 * tall], [0.20, 0.86 * tall], [0.10, 0.93 * tall], [0.001, 0.95 * tall]], 20), 0, y, 0, 0, [r, r, r]);
  for (let i = 0; i < 13; i++) { const a = (i + hash2(seed, i, 71) * 0.7) / 13 * TAU, l = 0.35 + 1.25 * hash2(seed, i, 72) ** 1.5, w = 0.13 + 0.09 * hash2(seed, i, 73), q = r * 1.13; put(g, 'wax', ball(8), Math.sin(a) * q, y - 0.15 * r - l * 0.42, Math.cos(a) * q, 0, [w, l * 0.62, w]); put(g, 'wax', ball(8), Math.sin(a) * q, y - 0.15 * r - l * 0.92, Math.cos(a) * q, 0, [w * 1.25, w * 1.5, w * 1.25]); }
  const top = y + 0.93 * tall * r; put(g, 'timber', cached('wick', () => limb([[0, -0.2, 0, 0.09], [0.02, 0.35, 0, 0.075], [0.16, 0.7, 0, 0.06]], 6)), 0, top, 0, seed, 1); flame(g, Math.cos(seed) * 0.17, top + 0.72, -Math.sin(seed) * 0.17, 0.42);
}
function hexWindow(g, x, y, z, ry, s) { const c = child(g, x, y, z, ry), ring = cached('ring6', () => { const q = bare(new THREE.TorusGeometry(1, 0.17, 6, 6)); q.rotateZ(Math.PI / 6); return q; }), pane = cached('pane6', () => { const q = bare(new THREE.CircleGeometry(0.98, 6)); q.rotateZ(Math.PI / 6); return q; }); put(c, 'teal', ring, 0, 0, 0.05, 0, s); put(c, 'amber', pane, 0, 0, 0.04, 0, s); box(c, 'timber', s * 1.7, 0.06, 0.05, 0, 0, 0.07); }
function door(g, x, y, z, ry, name, frame) { const c = child(g, x, y, z, ry); put(c, frame, cached('arch', () => { const q = bare(new THREE.TorusGeometry(0.72, 0.12, 6, 14, Math.PI)); return q; }), 0, 1.55, 0.04); for (const s of [-1, 1]) box(c, frame, 0.24, 1.6, 0.26, s * 0.72, 0.8, 0.04); box(c, name, 1.24, 1.6, 0.08, 0, 0.8, 0.02); put(c, name, cached('half', () => { const q = bare(new THREE.CylinderGeometry(0.64, 0.64, 0.08, 14, 1, false, 0, Math.PI)); q.rotateX(Math.PI / 2); q.rotateZ(Math.PI / 2); return q; }), 0, 1.58, 0.02); put(c, 'waxDeep', ball(8), 0.42, 0.95, 0.1, 0, 0.07); box(c, 'stone', 1.7, 0.18, 0.7, 0, 0.02, 0.4); }

// ---- Waxwick -------------------------------------------------------------------------------------------------------------------
function hexCell(g, x, z, r, h, seed, o = {}) {
  const c = child(g, x, 0, z, o.ry || 0), ap = r * 0.866; put(c, 'honey', cyl(r, r * 1.03, h, 6, true)); put(c, 'stone', cyl(r * 1.10, r * 1.16, 0.75, 6, true), 0, -0.35, 0); put(c, 'timber', cyl(r * 1.05, r * 1.05, 0.18, 6, true), 0, h - 0.55, 0);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, sx = Math.sin(a), cx = Math.cos(a); put(c, 'comb', cyl(0.15, 0.18, h, 6, true), sx * r * 1.0, 0, cx * r * 1.0); const b = a + TAU / 12; if (o.door === i) door(c, Math.sin(b) * ap, 0.1, Math.cos(b) * ap, b, 'teal', 'wax'); else if (o.win === undefined || o.win.includes(i)) hexWindow(c, Math.sin(b) * (ap + 0.02), h * 0.52, Math.cos(b) * (ap + 0.02), b, r > 2.6 ? 0.56 : 0.42); }
  waxRoof(c, r, h, seed, o.tall || 1); return c;
}
const falls = [];                    // where water lands, for sounds and mist
const HOUSES = [[-21, -13, 0.9, 3], [-24, 7, 1.6, 2], [-9, -23, 0.35, 1], [13, -21, -0.4, 3], [23, -5, -1.35, 2], [21, 13, -1.95, 1]];
function waxwick(P, S) {
  const g = new THREE.Group();
  HOUSES.forEach(([x, z, ry, n], k) => { const c = child(g, x, heightAt(P.x + x, P.z + z) - P.y, z, ry - TAU / 12); hexCell(c, 0, 0, 3.3, 3.5, k * 3 + 1, { door: 0, win: [1, 5, 3] }); S.solid(P.x + x, P.z + z, 3.5);
    if (n > 1) { hexCell(c, 4.75, -2.7, 2.35, 2.5, k * 3 + 2, { win: [0, 1, 2], tall: 0.8 }); const p = new THREE.Vector3(4.75, 0, -2.7).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry - TAU / 12); S.solid(P.x + x + p.x, P.z + z + p.z, 2.5); }
    if (n > 2) { const q = hexCell(c, -0.4, -4.6, 2.5, 5.4, k * 3 + 3, { win: [2, 3, 4], tall: 1.25 }); q.userData.up = 1; const p = new THREE.Vector3(-0.4, 0, -4.6).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry - TAU / 12); S.solid(P.x + x + p.x, P.z + z + p.z, 2.7); } });
  // the Long Candle: lighthouse, clock and oldest neighbour
  const t = child(g, 0, 0, -2); put(t, 'stone', cyl(3.3, 3.7, 0.8, 12, true), 0, -0.2, 0); put(t, 'stone', cyl(2.7, 2.9, 0.5, 12, true), 0, 0.6, 0);
  put(t, 'wax', cached('longcandle', () => bare(new THREE.LatheGeometry([[2.15, 0], [2.0, 0.5], [1.75, 2], [1.68, 5], [1.62, 9], [1.60, 12.2], [1.78, 12.7], [1.72, 13.05], [1.35, 13.0], [1.0, 12.6], [0.001, 12.5]].map((p) => new THREE.Vector2(...p)), 22))), 0, 1, 0);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + hash2(i, 1, 74), l = 1.2 + 5.5 * hash2(i, 2, 74), w = 0.20 + 0.16 * hash2(i, 3, 74); put(t, i % 5 ? 'wax' : 'waxDeep', ball(8), Math.sin(a) * 1.72, 13.6 - l * 0.5, Math.cos(a) * 1.72, 0, [w, l * 0.55, w]); put(t, i % 5 ? 'wax' : 'waxDeep', ball(8), Math.sin(a) * 1.74, 13.6 - l, Math.cos(a) * 1.74, 0, [w * 1.3, w * 1.9, w * 1.3]); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 2.3 + 0.5 * hash2(i, 5, 74); put(t, 'wax', ball(9), Math.sin(a) * r, 1.05, Math.cos(a) * r, 0, [0.6, 0.3 + 0.35 * hash2(i, 6, 74), 0.6]); }
  put(t, 'timber', cached('bigwick', () => limb([[0, 0, 0, 0.22], [0.05, 0.9, 0, 0.18], [0.3, 1.7, 0, 0.14]], 7)), 0, 13.4, 0); flame(t, 0.32, 15.1, 0, 1.7); for (let i = 0; i < 12; i++) box(t, 'teal', 0.62, 0.14, 0.05, 0, 3 + i * 0.75, 1.76 - i * 0.012); S.solid(P.x, P.z - 2, 3.5);
  // candle posts along the ways, honey jars, market boards, the mole
  for (const [x, z] of [[-5, 8], [6, 9], [-13, -6], [12, -8], [-6, 22], [4, 30], [-14, 16], [13, 22]]) { const c = child(g, x, heightAt(P.x + x, P.z + z) - P.y, z, x); put(c, 'stone', cyl(0.30, 0.38, 0.5, 6, true), 0, -0.1, 0); put(c, 'timber', cyl(0.08, 0.10, 2.0, 7), 0, 0.3, 0); put(c, 'comb', cyl(0.40, 0.24, 0.22, 6, true), 0, 2.2, 0); put(c, 'wax', cyl(0.20, 0.24, 0.55, 9), 0, 2.4, 0); for (let i = 0; i < 4; i++) put(c, 'wax', ball(6), Math.sin(i * 1.7) * 0.22, 2.55 + 0.1 * (i % 2), Math.cos(i * 1.7) * 0.22, 0, [0.06, 0.18, 0.06]); flame(c, 0, 2.95, 0, 0.32); S.solid(P.x + x, P.z + z, 0.4); }
  for (const [x, z, ry] of [[-8, 13, 0.5], [9, 15, -0.5]]) { const c = child(g, x, heightAt(P.x + x, P.z + z) - P.y, z, ry); box(c, 'timber', 3.0, 0.12, 1.1, 0, 0.92, 0); for (const s of [-1, 1]) { box(c, 'timber', 0.12, 0.95, 0.9, s * 1.3, 0.45, 0); put(c, 'timber', cyl(0.06, 0.07, 2.7, 6), s * 1.45, 0, -0.5); put(c, 'timber', cyl(0.06, 0.07, 2.3, 6), s * 1.45, 0, 0.6); } for (let i = 0; i < 6; i++) { const m = box(c, i % 2 ? 'teal' : 'wax', 0.54, 0.06, 1.6, -1.37 + i * 0.548, 2.55, 0.05); m.rotation.x = 0.33; }
    for (let i = 0; i < 6; i++) { const jx = -1.2 + i * 0.48; put(c, 'amber', cyl(0.13, 0.15, 0.30, 6, true), jx, 0.98, (i % 2) * 0.3 - 0.12); put(c, 'wax', cyl(0.10, 0.16, 0.08, 6, true), jx, 1.28, (i % 2) * 0.3 - 0.12); } S.solid(P.x + x, P.z + z, 1.4); }
  for (let i = 0; i < 9; i++) { const z = 40 + i * 2.55, b = child(g, -5 + (i % 2) * 0.05, heightAt(P.x - 5, P.z + z) - P.y, z); box(b, 'timber', 4.4, 0.14, 2.4, 0, 0.06, 0); if (i % 3 === 0) for (const s of [-1, 1]) { put(b, 'timber', cyl(0.14, 0.17, 2.6, 7), s * 2.2, -1.4, 0); put(b, 'wax', ball(8), s * 2.2, 1.22, 0, 0, [0.2, 0.14, 0.2]); if (i === 6) flame(b, s * 2.2, 1.3, 0, 0.3); } }
  return g;
}
// ---- the Humming Comb ----------------------------------------------------------------------------------------------------------
function comb(P, S) {
  const g = new THREE.Group(), tube = (r, h) => cached(['pipe', r.toFixed(2), h.toFixed(1)].join(), () => { let q = bare(new THREE.LatheGeometry([[r * 0.8, h * 0.45], [r * 0.80, h], [r * 0.86, h + 0.12], [r, h], [r * 1.04, h * 0.5], [r * 1.12, 0]].map((p) => new THREE.Vector2(...p)), 6)); q = q.toNonIndexed(); q.computeVertexNormals(); return q; });
  const w = 2.62; for (let row = 0; row < 3; row++) for (let i = -9 + row; i <= 9 - row; i++) { const a = (i + (row % 2) * 0.5) * w / 15, rr = 15 + row * w * 0.87, n = hash2(i, row, 75), x = Math.sin(a) * rr, z = -Math.cos(a) * rr + 6, edge = Math.abs(i) / 10, h = (9 + row * 4.5 + 8 * n) * (1 - edge * edge * 0.75) + 1.5, y = heightAt(P.x + x, P.z + z) - P.y - 1.6, c = child(g, x, y, z, -a);
    put(c, n > 0.62 ? 'comb' : 'honey', tube(w * 0.55, h + 1.6)); if (n > 0.35) for (let k = 0; k < 2; k++) { const m = put(c, 'timber', cached('mouth', () => { const q = bare(new THREE.SphereGeometry(1, 10, 8)); return q; }), 0, h * (0.35 + 0.3 * k), w * 0.47, 0, [0.42, 0.62, 0.12]); m.userData.lkNoInk = true; put(c, 'wax', cached('lip', () => bare(new THREE.TorusGeometry(1, 0.13, 6, 14))), 0, h * (0.35 + 0.3 * k), w * 0.49, 0, [0.46, 0.66, 0.6]); }
    if (n > 0.55) for (let k = 0; k < 3; k++) put(c, 'amber', ball(8), (k - 1) * 0.5, h + 1.2 - k * 0.8, w * 0.5, 0, [0.16, 0.55 + 0.3 * k, 0.12]); S.solid(P.x + x, P.z + z, w * 0.6); }
  // the listening stone in the middle, worn by everybody who ever sat there
  put(g, 'stone', cyl(2.6, 2.9, 0.5, 6, true), 0, -0.15, 2); put(g, 'honey', cyl(1.7, 1.9, 0.35, 6, true), 0, 0.35, 2); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5; put(g, 'comb', cyl(0.45, 0.5, 0.5, 6, true), Math.sin(a) * 5.4, -0.05, 2 + Math.cos(a) * 5.4); }
  return g;
}
// ---- Drumleaf ------------------------------------------------------------------------------------------------------------------
/** One enormous leaf, 1 long from stalk to tip, lying along +z, with a keel and rolled edges. */
const leafGeo = () => cached('roofleaf', () => { const p = [], id = [], A = 14, B = 9; for (let i = 0; i <= A; i++) { const t = i / A, w = 0.62 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.07)), 0.72) * (1 - 0.25 * t); for (let j = 0; j <= B; j++) { const s = j / B * 2 - 1, wave = 0.018 * Math.sin(t * 26) * Math.abs(s); p.push(s * w, 0.20 * Math.sin(Math.PI * t * 0.9) - 0.26 * s * s * w * 1.6 - 0.22 * t * t + wave, t - 0.5); } } for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const q = i * (B + 1) + j; id.push(q, q + B + 1, q + 1, q + 1, q + B + 1, q + B + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g; });
const keelGeo = () => cached('keel', () => { const q = []; for (let i = 0; i <= 8; i++) { const t = i / 8; q.push([0, 0.20 * Math.sin(Math.PI * t * 0.9) - 0.22 * t * t + 0.004, t - 0.5, 0.022 * (1.15 - t)]); } return limb(q, 5); });
function leafRoof(g, y, r, seed) { [[0, 'leafA', 1.05, 0], [2.2, 'leafB', 0.98, 0.16], [4.25, 'leafC', 1.0, 0.30]].forEach(([a, n, s, up]) => { const c = child(g, 0, y + up, 0, a + seed), L = r * 2.9 * s; put(c, n, leafGeo(), 0, 0, r * 0.55, 0, [L, L * 0.95, L]); put(c, 'rib', keelGeo(), 0, 0.02, r * 0.55, 0, [L, L * 0.95, L]); }); }
function drumHouse(g, x, y, z, ry, r, h, seed, o = {}) {
  const c = child(g, x, y, z, ry), lift = o.lift ?? 0.9; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; put(c, 'bark', cyl(0.17, 0.24, lift + 1.4, 7), Math.sin(a) * r * 0.82, -1.3, Math.cos(a) * r * 0.82); }
  put(c, 'timber', cyl(r * 1.32, r * 1.32, 0.16, 18), 0, lift - 0.1, 0); put(c, 'drum', turn('drum' + r, [[r * 0.98, 0], [r * 1.05, h * 0.3], [r * 1.06, h * 0.6], [r, h]], 20), 0, lift, 0);
  for (const [t, n] of [[0.03, 'band'], [0.90, 'band'], [0.52, seed % 2 ? 'paint' : 'paint2']]) put(c, n, cyl(r * 1.075, r * 1.075, h * 0.085, 20), 0, lift + h * t, 0);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, b = (i + 0.5) / 14 * TAU, m = put(c, 'rope', cyl(0.028, 0.028, 1, 5), (Math.sin(a) + Math.sin(b)) / 2 * r * 1.075, lift + h * 0.14, (Math.cos(a) + Math.cos(b)) / 2 * r * 1.075, (a + b) / 2); m.scale.y = h * 0.8; m.rotation.z = i % 2 ? 0.22 : -0.22; m.userData.lkNoInk = true; }
  door(c, 0, lift, r * 1.03, 0, seed % 2 ? 'paint2' : 'paint', 'band'); for (const s of [-1, 1]) { const a = s * 1.25; put(c, 'band', cached('ring', () => bare(new THREE.TorusGeometry(1, 0.16, 6, 14))), Math.sin(a) * r * 1.06, lift + h * 0.62, Math.cos(a) * r * 1.06, a, 0.42); put(c, 'seed', cached('disc', () => bare(new THREE.CircleGeometry(1, 14))), Math.sin(a) * r * 1.07, lift + h * 0.62, Math.cos(a) * r * 1.07, a, 0.40); }
  for (let i = 0; i < 3; i++) box(c, 'timber', 1.7, 0.12, 0.42, 0, lift - 0.28 - i * 0.27, r * 1.32 + 0.2 + i * 0.4); leafRoof(c, lift + h + 0.25, r, seed); for (const s of [-1, 1]) seedLamp(c, s * r * 0.62, lift + h * 0.78, r * 1.35, 0.8); return c;
}
function seedLamp(g, x, y, z, s) { put(g, 'rope', cyl(0.014, 0.014, 0.7, 4), x, y + 0.2 * s, z); put(g, 'seed', ball(9), x, y, z, 0, [0.17 * s, 0.24 * s, 0.17 * s]); put(g, 'moss', cyl(0.03, 0.14, 0.12, 7), x, y + 0.16 * s, z); }
const DRUMS = [[-20, -11, 0.95, 3.0, 2.7], [-22, 9, 1.75, 2.5, 2.4], [-6, -22, 0.2, 3.2, 3.0], [14, -19, -0.55, 2.6, 2.5], [22, -3, -1.45, 2.9, 2.7], [14, 17, -2.4, 2.4, 2.3]];
function drumleaf(P, S) {
  const g = new THREE.Group(); DRUMS.forEach(([x, z, ry, r, h], k) => { drumHouse(g, x, heightAt(P.x + x, P.z + z) - P.y, z, ry, r, h, k); S.solid(P.x + x, P.z + z, r * 1.3); });
  // the First Drum: nobody beats it but the rain
  const c = child(g, 0, 0, -1); put(c, 'stone', cyl(3.4, 3.8, 0.5, 14, true), 0, -0.15, 0); put(c, 'drum', turn('first', [[1.9, 0], [2.35, 0.7], [2.4, 1.2], [2.15, 1.9]], 22), 0, 0.35, 0); put(c, 'band', cyl(2.22, 2.22, 0.14, 22), 0, 2.2, 0); for (const [y, n] of [[0.4, 'band'], [1.25, 'paint']]) put(c, n, cyl(2.44, 2.44, 0.18, 22), 0, y, 0);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; put(c, 'rope', cyl(0.035, 0.035, 1.7, 5), Math.sin(a) * 2.42, 0.5, Math.cos(a) * 2.42).userData.lkNoInk = true; }
  put(c, 'bark', cached('stalk', () => limb([[2.9, -0.4, -2.4, 0.42], [3.3, 2.5, -2.6, 0.30], [2.7, 5.2, -1.9, 0.24], [1.0, 6.6, -0.7, 0.18], [0, 6.7, 0, 0.10]], 9))); const L = child(c, -0.4, 6.7, 0.3, -2.3); put(L, 'leafB', leafGeo(), 0, 0, 0, 0, [9, 7, 9]); put(L, 'rib', keelGeo(), 0, 0.02, 0, 0, [9, 7, 9]); for (let i = 0; i < 5; i++) put(c, 'drip', ball(7), Math.sin(i * 2.1) * 0.9, 2.6 + i * 0.72, Math.cos(i * 2.1) * 0.9, 0, [0.06, 0.13, 0.06]); S.solid(P.x, P.z - 1, 3.0);
  for (const [x, z, h] of [[-9, 8, 4.6], [9, 7, 5.2], [-11, -9, 5.0], [8, -9, 4.4], [27, 14, 4.6], [-8, -34, 4.8]]) { const y = heightAt(P.x + x, P.z + z) - P.y, q = child(g, x, y, z, x * 2.1); put(q, 'bark', cached('post' + h, () => limb([[0, -0.4, 0, 0.20], [0.12, h * 0.4, 0, 0.13], [0.1, h * 0.8, 0.05, 0.10], [0.75, h, 0.1, 0.06], [1.25, h - 0.25, 0.1, 0.03]], 7))); for (let i = 0; i < 3; i++) seedLamp(q, 0.5 + i * 0.36, h - 0.62 - (i % 2) * 0.25, 0.1, 1.15); put(q, 'leafA', leafGeo(), 0.5, h + 0.12, 0.1, 1.4, 1.7); S.solid(P.x + x, P.z + z, 0.3); }
  for (const [x, z, ry] of [[-6, 14, 0.4], [6, 13, -0.3]]) { const q = child(g, x, heightAt(P.x + x, P.z + z) - P.y, z, ry); put(q, 'bark', cached('log', () => { const m = limb([[-1.5, 0, 0, 0.34], [0, 0.03, 0.04, 0.36], [1.5, 0, 0, 0.32]], 9); return m; }), 0, 0.28, 0); put(q, 'moss', ball(8), -0.6, 0.55, 0.02, 0, [0.6, 0.14, 0.32]); S.solid(P.x + x, P.z + z, 0.7); }
  for (let i = 0; i < 8; i++) { const t = i / 7, x = 30 + t * 10, z = 40 + t * 15, b = child(g, x, heightAt(P.x + x, P.z + z) - P.y, z, 0.588); box(b, 'timber', 4.2, 0.14, 2.6, 0, 0.06, 0); if (i % 3 === 0) for (const s of [-1, 1]) { put(b, 'bark', cyl(0.13, 0.17, 2.5, 7), s * 2.1, -1.3, 0); seedLamp(b, s * 2.1, 1.35, 0, 0.9); } }
  return g;
}
// ---- the Rain Bowl -------------------------------------------------------------------------------------------------------------
function rainbowl(P, S) {
  const g = new THREE.Group(), T = 31; put(g, 'bark', cached('bigtrunk', () => limb([[0, -2, 0, 5.6], [0.2, 1.5, 0, 4.0], [0.6, 6, 0.3, 3.0], [0.2, 13, 0.5, 2.5], [-0.3, 20, 0.2, 2.7], [0, 26, 0, 3.9]], 14)));
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + hash2(i, 1, 76) * 0.4, r = 9 + 5 * hash2(i, 2, 76), s = Math.sin(a), c = Math.cos(a), y = heightAt(P.x + s * r, P.z + c * r) - P.y; put(g, 'bark', limb([[s * 2.2, 3.4, c * 2.2, 1.3], [s * 4.6, 1.5, c * 4.6, 0.95], [s * r * 0.75, Math.max(0.35, y * 0.7 + 0.4), c * r * 0.75, 0.6], [s * r, y - 0.6, c * r, 0.3]], 8)); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, s = Math.sin(a), c = Math.cos(a), k = 1 + 0.1 * hash2(i, 3, 76); put(g, 'bark', limb([[s * 1.8, 23.5, c * 1.8, 1.0], [s * 6, 27, c * 6, 0.75], [s * 11 * k, 30.5, c * 11 * k, 0.45], [s * 13.6 * k, 35, c * 13.6 * k, 0.16]], 7)); }
  // the bowl: rings of great leaves, each ring overlapping the one under it
  for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 9 + ring * 2; i++) { const n = 9 + ring * 2, a = (i + ring * 0.5) / n * TAU, c = child(g, 0, T - 5.5 + ring * 2.6, 0, a), q = child(c, 0, 0, 5.2 + ring * 3.0); q.rotation.x = -0.42 - ring * 0.16; const L = 10 + ring * 1.4; put(q, ['leafC', 'leafA', 'leafB'][ring], leafGeo(), 0, 0, 0, 0, [L * 0.92, L * 0.8, L]); put(q, 'rib', keelGeo(), 0, 0.03, 0, 0, [L, L * 0.8, L]); }
  put(g, 'water', cached('pond', () => { const m = bare(new THREE.CircleGeometry(10.4, 28)); m.rotateX(-Math.PI / 2); return m; }), 0, T - 0.9, 0);
  for (let i = 0; i < 5; i++) { const a = [0.35, 1.5, 2.7, 4.1, 5.3][i], r = 13.4, x = Math.sin(a) * r, z = Math.cos(a) * r, y = heightAt(P.x + x, P.z + z) - P.y, h = T + 1.6 - y; put(g, 'drip', cached('fall', () => bare(new THREE.CylinderGeometry(0.10, 0.34, 1, 7, 6))), x, y + h / 2, z, 0, [1 + (i % 2), h, 1 + (i % 2)]); put(g, 'water', cached('puddle', () => { const m = bare(new THREE.CircleGeometry(1, 16)); m.rotateX(-Math.PI / 2); return m; }), x, y + 0.07, z, 0, 2.1); falls.push([P.x + x, P.y + y, P.z + z]); }
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 3.2 + (i % 4) * 0.6; put(g, 'moss', ball(8), Math.sin(a) * r, 0.5 + (i % 5) * 1.1 - r * 0.1, Math.cos(a) * r, 0, [0.9, 0.35, 0.9]); } S.solid(P.x, P.z, 4.6); return g;
}

// ---- keeping them --------------------------------------------------------------------------------------------------------------
// Gate at the crossing. Keep both lanes open for riders and the two polar boss routes.
const cottages = [[-15,-9],[14,-10],[-16,8],[16,8],[-7,16],[7,16]];
function port(P, S, land, market) {
  const g = new THREE.Group(), roof = market?.roof || PORTS[land][1], landmark = market?.landmark || PORTS[land][2];
  const polar = land.endsWith('hem'), wall = polar ? 'stone' : 'wax';
  const solid = (x,z,r) => S.solid(P.x+x,P.z+z,r);
  cottages.forEach(([x,z],i) => {
    const c = child(g,x,0,z,Math.atan2(-x,-z)), h = i%3===0 ? 4.9 : 3.3;
    if (land === 'farsteps') drumHouse(c,0,0,0,0,2.5,2.6,i,{lift:0.35});
    else {
      put(c,wall,cyl(2.8,2.95,h,8,true));
      put(c,'timber',cyl(3,3,0.4,8,true));
      door(c,0,0,2.8,0,roof,'bark');
      for (const a of [-1,1]) hexWindow(c,a*2,1.8,2,a*Math.PI/4,0.65);
      put(c,roof,cyl(0.2,3.6,polar ? 4 : 2.2,8,true),0,h,0);
      put(c,'band',cyl(3.55,3.6,0.22,8,true),0,h-0.2,0);
      if (h>4) hexWindow(c,0,3.55,2.83,0,0.72);
    }
    solid(x,z,3.1);
  });
  // Realm courts are north of the gate. Put the tower behind the arrival point.
  const towerZ = market ? 16 : -16;
  const tower = child(g,0,0,towerZ,market ? Math.PI : 0);
  const high = landmark === 'forge' || landmark === 'brazier' ? 3 : 9;
  put(tower,wall,cyl(1.65,2.6,high,10,true));
  put(tower,roof,cyl(2.35,1.8,0.65,10,true),0,high,0);
  solid(0,towerZ,2.6);
  if (landmark === 'mill') {
    for (let j=0;j<4;j++) {
      const arm = child(tower,0,7,2.65); arm.rotation.z = (j+0.25)*TAU/4;
      box(arm,'timber',0.2,5,0.2,0,2.5,0);
      box(arm,'band',1.1,3.7,0.1,0.56,3.1,0);
    }
  } else if (landmark === 'pearl') {
    put(tower,'drip',ball(12),0,high+2.4,0,0,2);
    for (let i=0;i<8;i++) {
      const a=TAU*i/8;
      const bud=child(tower,Math.sin(a)*1.55,high+.5,Math.cos(a)*1.55,a);
      put(bud,'paint',ball(7),0,1,0,0,[.8,1.7,.37]).rotation.x=.58;
    }
  } else if (landmark === 'orrery') {
    const hoop=cached('orbit',()=>bare(new THREE.TorusGeometry(3,.095,5,24)));
    put(tower,'amber',ball(10),0,high+3,0,0,1.25);
    for (const side of [-1,1]) {
      const orbit=child(tower,0,high+3,0,side*.55);
      orbit.rotation.x=side*.72;
      put(orbit,'band',hoop);
      put(orbit,'drip',ball(7),side*3,0,0,0,.48);
    }
  } else if (landmark === 'relay') {
    for (let i=-2;i<=2;i++) {
      const h=6-Math.abs(i)*1.6;
      box(tower,'stone',.62,h,.62,i*.87,high+h/2,0);
      box(tower,'drip',.72,.8,.72,i*.87,high+h,0);
    }
  } else if (landmark === 'clock') {
    const face = child(tower,0,6,2.1);
    put(face,'amber',cyl(1.6,1.6,0.15,16)).rotation.x = Math.PI/2;
    box(face,'bark',0.15,1.3,0.15,0,0.65,0.2);
    box(face,'bark',1,0.15,0.15,0.5,0,0.2);
  } else if (landmark === 'spire') {
    put(tower,'seed',cyl(0.04,1.85,7,6,true),0,high+0.65,0);
  } else flame(tower,0,high+2,0,3);
  for (const side of [-1,1]) {
    const stall = child(g,side*7,0,-6,-side*0.55);
    for (const x of [-1.8,1.8]) box(stall,'timber',0.16,2.8,0.16,x,1.4,0);
    for (let i=-2;i<=2;i++) box(stall,i%2 ? 'wax' : roof,0.86,0.18,2.6,i*0.86,2.8,0).rotation.x=0.18;
    box(stall,'timber',4,0.94,1.4,0,0.47,0);
    for(let i=-4;i<=4;i++) put(stall,i%2?'honey':'paint',ball(6),i*0.4,1.1,0,0,0.2);
    solid(side*7,-6,2);
    for (const z of [4,12]) {
      put(g,'bark',cyl(0.09,0.16,2.6,6),side*3,0,z);
      put(g,'amber',ball(8),side*3,2.7,z,0,0.38);
    }
  }
  return g;
}
const ports = [...SHORES,...PLOTS.filter(p=>p.market).map(p=>({land:p.id,market:p.market}))]
  .map(({land,market}) => ['port_'+land,(P,S)=>port(P,S,land,market),cottages.map(([x,z])=>[x,z,4])]);
// Static, merged scenery. The same distance limits, obstacle handles and
// material cache apply to both the villages and the ends of their trails.
function trailEnd(P, S, land) {
  const g = new THREE.Group();
  const solid = (x,z,r) => S.solid(P.x+x, P.z+z, r);
  const hoop = cached('orbit', () => bare(new THREE.TorusGeometry(1,0.035,5,32)));
  if (land === 'windlea') {
    const sail = cached('kite', () => bare(new THREE.OctahedronGeometry(1)));
    for (const [i,x] of [-9,0,9].entries()) {
      const mast = child(g,x,0,-5,0.17*(1-i)), h = i === 1 ? 24 : 16;
      put(mast,'timber',cyl(0.09,0.32,h,6),0,-0.2);
      put(mast,['paint','teal','honey'][i],sail,0,h,0,0,[4,6,0.6]);
      box(mast,'band',7.9,0.24,0.24,0,h,0.55);
      for (let j=0;j<5;j++) {
        const tail = put(mast,j%2?'amber':'paint',sail,Math.sin(j*1.4)*0.6,h-6-j*1.45,0.4,0,[0.42,1,0.23]);
        tail.rotation.z = 0.45*Math.cos(j*1.4);
      }
      solid(x,-5,0.4);
    }
  } else if (land === 'cloverholm') {
    const sky = child(g,0,11,-4);
    put(g,'stone',cyl(1.1,3,11,8,true),0,-0.2,-4);
    put(sky,'amber',ball(14),0,0,0,0,2.5);
    solid(0,-4,3);
    for (let i=0;i<3;i++) {
      const orbit = child(sky,0,0,0,i*1.05), r = 5+i*2;
      orbit.rotation.x = 0.9+i*0.36;
      put(orbit,'honey',hoop,0,0,0,0,r);
      put(orbit,['teal','seed','drip'][i],ball(),i===1?-r:r,0,0,0,0.9+i*0.35);
    }
  } else if (land === 'farsteps') {
    const fan = child(g,0,1,-6);
    for (let j=-5;j<=5;j++) {
      const rib = child(fan,0,0,0);
      rib.rotation.z = j*0.245;
      put(rib,j%2?'paint':'wax',ball(),0,6,-Math.abs(j)*0.48,0,[1.8,7.6,1.35]);
      put(rib,'seed',ball(7),0,13.3,-Math.abs(j)*0.48,0,0.55);
    }
    put(g,'waxDeep',ball(),0,0.2,-3,0,[5,1,5]);
    put(g,'drip',ball(18),0,4.7,-3,0,3.65);
    solid(0,-3,4.2);
    for (const side of [-1,1]) solid(side*7,-8,3.6);
  } else if (land === 'rustwater') {
    for (let j=-4;j<=4;j++) {
      const x = j*2.85, z = -8+Math.abs(j)*1.5, h = 8+(4-Math.abs(j))*3.5;
      put(g,'comb',cyl(1.1,1.4,h,9,true),x,-0.25,z);
      for (const y of [1,h-1.5]) put(g,'band',cyl(1.34,1.34,0.65,9,true),x,y,z);
      put(g,'bark',cyl(0.87,0.87,0.18,9),x,h-0.26,z);
      box(g,'amber',0.7,2,0.24,x,h-3, z+1.06);
      solid(x,z,1.42);
    }
  } else if (land === 'northhem') {
    for (const side of [-1,1]) {
      put(g,'stone',cyl(1,2.5,10,6,true),side*8,-0.2,-4);
      put(g,'drip',cyl(0,1.6,9,6,true),side*8,9,-4);
      solid(side*8,-4,2.5);
    }
    const arch = cached('frostArch',()=>bare(new THREE.TorusGeometry(8,0.55,6,24,Math.PI)));
    put(g,'drip',arch,0,9,-4);
    for (let j=-6;j<=6;j++) {
      const y = 9+Math.sqrt(64-j*j), h = 2+1.5*Math.cos(j*1.8);
      put(g,j%2?'seed':'drip',cyl(0.45,0,h,5,true),j,y-h,-4);
    }
  } else {
    for (let j=-3;j<=3;j++) {
      const a = j*0.7, x = Math.sin(a)*10, z = -Math.cos(a)*10;
      const h = j%2 ? 8 : 14;
      put(g,'bark',cyl(0.95,2,h,6,true),x,-0.3,z,a);
      put(g,'comb',cyl(1.7,1.15,1,6,true),x,h-1,z,a);
      flame(g,x,h,z,2.7);
      solid(x,z,2);
    }
    for (let i=0;i<14;i++) put(g,'flame',ball(6),Math.sin(i*2)*3,4+i*0.85,-3+Math.cos(i*2)*3,0,[0.15,0.46,0.15]);
  }
  return g;
}
const landmarks = TRAILS.map(({end}) => [end.id,(P,S)=>trailEnd(P,S,end.land),[[0,-4,11]]]);
const SITES = [...ports,...landmarks,['e_waxwick', waxwick, HOUSES.map(([x, z]) => [x, z, 6])], ['e_comb', comb, []], ['e_drumleaf', drumleaf, DRUMS.map(([x, z]) => [x, z, 5.2])], ['e_rainbowl', rainbowl, [[0, 0, 13]]]].map(([id, make, shade]) => ({ id, make, shade, at: PLACE[id], group: null, solids: [], handles: [] }));
let ctx = null, tick = 0;
export function init(c) { ctx = c; }
/** Contact shade and places without lawn, for the ground window. */
export function spots() { const o = { shade: [], clear: [] }; for (const s of SITES) for (const [x, z, r] of s.shade) { o.shade.push([s.at.x + x, s.at.z + z, r * 1.25, 0.55]); o.clear.push([s.at.x + x, s.at.z + z, r * 0.9, 1]); } return o; }
function build(s) {
  const t0 = performance.now(), P = { x: s.at.x, y: heightAt(s.at.x, s.at.z), z: s.at.z }; s.solids = []; const g = s.make(P, { solid: (x, z, r) => s.solids.push({ x, z, r }) });
  g.position.set(P.x, P.y, P.z); mergeStatic(g, { ink: true }); g.traverse((m) => { m.matrixAutoUpdate = false; if (m.isMesh) m.userData.noOutline = true; }); g.updateMatrix(); g.updateMatrixWorld(true); ctx.scene.add(g); s.group = g; s.handles = s.solids.map((o) => G.sys.world.addObstacle(o)); s.ms = Math.round(performance.now() - t0);
}
function drop(s) { for (const h of s.handles) G.sys.world.removeObstacle(h); s.handles = []; s.group.traverse((m) => { if (m.isMesh) m.geometry.dispose(); }); s.group.removeFromParent(); s.group = null; }
export function update(dt, p, ground, night) {
  for (const [v, c, day] of lamps) { const f = day + 1.5 * night, w = 0.94 + 0.06 * Math.sin(G.time.now * 7 + day * 40); v.set(c[0] * f * w, c[1] * f * w, c[2] * f * w); }
  tick -= dt; if (tick > 0) return; tick = 0.5; for (const s of SITES) { const d = Math.hypot(p.x - s.at.x, p.z - s.at.z); if (!s.group && ground && d < NEAR) { build(s); break; } else if (s.group && d > FAR) drop(s); }
}
export function giveBack() { for (const s of SITES) if (s.group) drop(s); }
export const stats = () => SITES.map((s) => [s.id, !!s.group, s.ms]);
