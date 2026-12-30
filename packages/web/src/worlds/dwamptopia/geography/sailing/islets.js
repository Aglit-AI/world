// =============================================================================
// sea/islets.js — the two islets off the south coast, Tuffet Rock and Kettle Islet: a driftwood bench with a view, a curled lantern
// post to steer by, and a Tidecup each. The ground, the names on the map and the chests are in data.js.
// A Tidecup is a round shore creature that carries its own small tide pool on its back. It is only company: it can be petted, gives
// nothing and cannot be hurt. What it does follows the clock, so everybody sees the same.
// =============================================================================
import * as THREE from 'three';
import { G, heightAt } from '../../../../core.js';
import { toonMat, addOutline, part, mergeGeometries } from '../../../../rendering/toon.js';
import { say as sound } from './sound.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), damp = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
const SPOTS = [
  { id: 'tuffet', x: -152, z: 546, bench: [-150.6, 543.6, Math.PI * 0.93], post: [-148.6, 547.4], home: [-153.4, 544.4], tint: ['#ff9f8f', '#fff0dc', '#7fe3dc', '#c98bff'], seed: 3 },
  { id: 'kettle', x: 66, z: 547, bench: [64.4, 544.2, Math.PI * 1.04], post: [62.2, 548], home: [68, 544.8], tint: ['#7fb4ff', '#f3f2ff', '#8ff0cf', '#ff9ac2'], seed: 8 },
];
let scene = null, playing = false, seat = null, pet = null; const made = [];
const ball = new THREE.SphereGeometry(1, 28, 20), bead = new THREE.SphereGeometry(1, 12, 9), cyl = new THREE.CylinderGeometry(1, 1, 1, 10);

/** A ball with colours that run from its belly to its back. */
function skin(top, belly, o) { const g = part(ball, '#ffffff', o), p = g.attributes.position, c = g.attributes.color, a = new THREE.Color(top), b = new THREE.Color(belly), q = new THREE.Color(); g.computeBoundingBox(); const y0 = g.boundingBox.min.y, h = g.boundingBox.max.y - y0; for (let i = 0; i < p.count; i++) { const k = clamp(((p.getY(i) - y0) / h - 0.2 - Math.max(0, p.getZ(i)) * 0.35) / 0.35); q.copy(b).lerp(a, k * k * (3 - 2 * k)); c.setXYZ(i, q.r, q.g, q.b); } return g; }

function tidecup(d) {
  const [coat, belly, pool, frill] = d.tint, root = new THREE.Group(), body = new THREE.Group(), paint = toonMat('#ffffff', { vertexColors: true, emissive: belly, emissiveIntensity: 0.13 }), dark = new THREE.MeshBasicMaterial({ color: '#2a2146' }), shine = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const add = (g, m, to, line) => { const o = new THREE.Mesh(g, m); o.castShadow = true; to.add(o); if (line) addOutline(o, line); return o; };
  root.name = 'Tidecup'; root.add(body);
  add(skin(coat, belly, { y: 0.4, sx: 0.5, sy: 0.4, sz: 0.56 }), paint, body, 0.02);
  // the pool: a soft rim, still water a little lower, and a frilled anemone in it
  const rim = new THREE.TorusGeometry(0.285, 0.05, 12, 34); add(part(rim, '#' + new THREE.Color(coat).lerp(new THREE.Color(belly), 0.45).getHexString(), { y: 0.755, z: -0.08, rx: Math.PI / 2, sz: 1.25 }), paint, body, 0.012);
  add(mergeGeometries([part(bead, '#ffffff', { x: -0.27, y: 0.645, z: 0.3, sx: 0.055, sy: 0.034, sz: 0.02, rz: 0.55, ry: -0.6, rx: -0.6 }), part(bead, '#ffffff', { x: -0.345, y: 0.56, z: 0.3, sx: 0.022, sy: 0.018, sz: 0.012, ry: -0.7, rx: -0.4 })]), shine, body).castShadow = false;
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.28, 28), new THREE.MeshBasicMaterial({ color: pool, transparent: true, opacity: 0.92 })); water.rotation.x = -Math.PI / 2; water.position.set(0, 0.775, -0.08); body.add(water); water.userData.noOutline = true;
  const gleam = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.175, 20, 1, 0.4, 1.7), shine); gleam.rotation.x = -Math.PI / 2; gleam.position.set(0, 0.782, -0.08); body.add(gleam);
  const arms = []; for (let i = 0; i < 7; i++) { const a = new THREE.Group(), an = i / 7 * Math.PI * 2, tall = i ? 0.17 : 0.24; a.position.set(i ? Math.sin(an) * 0.07 : 0, 0.78, -0.1 + (i ? Math.cos(an) * 0.07 : 0)); add(mergeGeometries([part(cyl, frill, { y: tall / 2, sx: 0.022, sy: tall, sz: 0.022 }), part(bead, '#fff3c4', { y: tall, s: 0.038 })]), paint, a, 0.008); a.userData = { x: Math.cos(an) * 0.3, z: -Math.sin(an) * 0.3, n: i }; body.add(a); arms.push(a); }
  // the face
  const eyes = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.19, 0.46, 0.475); e.rotation.y = s * 0.36; add(part(ball, null, { sx: 0.074, sy: 0.1, sz: 0.035 }), dark, e); const hi = add(mergeGeometries([part(bead, null, { x: 0.022, y: 0.04, z: 0.03, s: 0.026 }), part(bead, null, { x: -0.024, y: -0.036, z: 0.03, s: 0.013 })]), shine, e); hi.castShadow = false; const shut = add(part(new THREE.TorusGeometry(0.066, 0.013, 6, 16, Math.PI), null, { rz: Math.PI, y: 0.02, z: 0.012 }), dark, body); shut.position.copy(e.position).multiplyScalar(1.045); shut.position.y = e.position.y; shut.rotation.copy(e.rotation); shut.visible = false; e.userData.shut = shut; body.add(e); eyes.push(e); }
  add(mergeGeometries([-1, 1].map((s) => part(ball, '#ff8fa6', { x: s * 0.315, y: 0.345, z: 0.41, sx: 0.06, sy: 0.034, sz: 0.02, ry: s * 0.65 }))), paint, body);
  const smile = new THREE.TorusGeometry(0.042, 0.011, 6, 14, Math.PI); add(part(smile, null, { y: 0.37, z: 0.545, rz: Math.PI, rx: -0.1 }), dark, body);
  const fins = [-1, 1].map((s) => { const f = new THREE.Group(); f.position.set(s * 0.43, 0.26, 0.12); add(part(ball, coat, { x: s * 0.12, y: -0.05, sx: 0.17, sy: 0.05, sz: 0.1, rz: -s * 0.5 }), paint, f, 0.013); body.add(f); return f; });
  const tail = new THREE.Group(); tail.position.set(0, 0.24, -0.5); add(mergeGeometries([-1, 0, 1].map((s) => part(ball, s ? coat : frill, { x: s * 0.1, y: 0.03, z: -0.13, sx: 0.065, sy: 0.035, sz: 0.16, ry: s * -0.55 }))), paint, tail, 0.012); body.add(tail);
  const drops = Array.from({ length: 9 }, () => { const o = new THREE.Mesh(bead, new THREE.MeshBasicMaterial({ color: pool })); o.visible = false; o.userData.noOutline = true; body.add(o); return o; });
  root.scale.setScalar(1.15); return { root, body, water, arms, eyes, fins, tail, drops };
}

/** Its round: 40 seconds on the common clock. Returns where it is and what it is at. */
function round(d, t) {
  const L = 40, T = (t + d.seed * 5) % L, n = Math.floor((t + d.seed * 5) / L), at = (i) => { const a = i * 2.4 + d.seed; return [d.home[0] + Math.sin(a) * 1.15, d.home[1] + Math.cos(a) * 1.15]; }, a = at(n), b = at(n + 1);
  if (T < 26) return { x: a[0], z: a[1], k: T < 9 ? 'look' : T < 13 ? 'spout' : T < 24 ? 'doze' : 'look', q: T < 9 ? T / 9 : T < 13 ? (T - 9) / 4 : (T - 13) / 11, yaw: Math.sin(n * 7.3) * 0.7 + Math.PI };
  const k = clamp((T - 26) / 5); return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, k: k < 1 ? 'hop' : 'look', q: k, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) };
}
function live(c, dt, t) {
  const d = c.d, m = c.m, r = round(d, Date.now() / 1000), p = G.player.pos, near = Math.hypot(p.x - r.x, p.z - r.z), happy = c.joy > 0; if (happy) c.joy -= dt;
  let yaw = r.yaw, up = 0, sq = 1 + Math.sin(t * 2.1 + d.seed) * 0.018, lid = 1, look = 0, spout = 0, flap = Math.sin(t * 1.6) * 0.08;
  const awake = r.k !== 'doze' || near < 3.2;
  if ((near < 5 && awake && r.k !== 'hop') || happy) yaw = Math.atan2(p.x - r.x, p.z - r.z);
  if (r.k === 'hop') { const h = (r.q * 5) % 1, s = Math.sin(h * Math.PI); up = s * 0.26; sq = h < 0.14 || h > 0.86 ? 0.82 : 1 + s * 0.13; flap = s * 0.7; }
  else if (r.k === 'spout' && !happy) { spout = r.q; sq = r.q < 0.18 ? 1 - r.q * 1.1 : 1 + Math.sin(r.q * 34) * 0.03; look = -0.12; }
  else if (!awake) { lid = 0.1; sq = 0.93 + Math.sin(t * 1.2) * 0.035; }
  if (happy) { const h = ((1.8 - c.joy) * 2.2) % 1, s = Math.sin(h * Math.PI); up = s * 0.34; sq = h < 0.16 || h > 0.84 ? 0.78 : 1 + s * 0.16; flap = s * 1; lid = 0.16; spout = clamp(1 - c.joy / 1.8, 0.01, 1); }
  const blink = (t * 0.31 + d.seed) % 1; if (blink > 0.965) lid = Math.min(lid, 0.08);
  c.yaw += wrap(yaw - c.yaw) * (1 - Math.exp(-dt * 5)); c.sq = damp(c.sq, sq, 18, dt); c.lid = damp(c.lid, lid, 24, dt);
  c.x = r.x; c.z = r.z; m.root.position.set(r.x, heightAt(r.x, r.z) + up, r.z); m.root.rotation.y = c.yaw;
  m.body.scale.set(1 / Math.sqrt(c.sq), c.sq, 1 / Math.sqrt(c.sq)); m.body.rotation.x = look; m.body.rotation.z = Math.sin(t * 1.3 + d.seed) * 0.025;
  for (const e of m.eyes) { e.scale.y = Math.max(0.08, c.lid); e.visible = c.lid > 0.28; e.userData.shut.visible = !e.visible; }
  m.fins[0].rotation.z = -flap; m.fins[1].rotation.z = flap; m.tail.rotation.y = Math.sin(t * (happy ? 14 : 2.4)) * (happy ? 0.6 : 0.22);
  for (const a of m.arms) a.rotation.set(-a.userData.z * 1.1 + Math.sin(t * 1.9 + a.userData.n) * 0.16, 0, -a.userData.x * 1.1 + Math.cos(t * 1.6 + a.userData.n * 1.7) * 0.16);
  m.water.position.y = 0.775 + Math.sin(t * 2.6) * 0.006;
  m.drops.forEach((o, i) => { const k = spout > 0.16 ? ((spout - 0.16) * 6 + i / 9) % 1 : -1; o.visible = k >= 0 && spout < 0.97; if (o.visible) { const a = i * 2.4; o.position.set(Math.sin(a) * k * 0.4, 0.85 + 2.5 * k * (1 - k) * 0.85, -0.1 + Math.cos(a) * k * 0.4); o.scale.setScalar(0.036 * (1 - k * 0.5)); } });
  if (spout > 0.16 && !c.spat && near < 14) { c.spat = true; sound('cup', r.x, r.z, happy ? 0.6 : 0.3); } if (spout === 0) c.spat = false;
}
function furniture(d) {
  const g = new THREE.Group(), WOOD = '#b98a63', paint = toonMat('#ffffff', { vertexColors: true }), [x, z, yaw] = d.bench, y = heightAt(x, z);
  const bench = new THREE.Mesh(mergeGeometries([part(cyl, WOOD, { y: 0.36, rz: Math.PI / 2, sx: 0.17, sy: 1.75, sz: 0.24 }), part(cyl, '#ecd0a2', { x: 0.88, y: 0.36, rz: Math.PI / 2, sx: 0.135, sy: 0.02, sz: 0.2 }), part(cyl, '#ecd0a2', { x: -0.88, y: 0.36, rz: Math.PI / 2, sx: 0.135, sy: 0.02, sz: 0.2 }), part(bead, '#8f8aa8', { x: -0.55, y: 0.08, sx: 0.24, sy: 0.2, sz: 0.26 }), part(bead, '#a29dba', { x: 0.56, y: 0.07, sx: 0.26, sy: 0.2, sz: 0.24 })]), paint);
  bench.position.set(x, y, z); bench.rotation.y = yaw; bench.castShadow = bench.receiveShadow = true; addOutline(bench, 0.018); g.add(bench);
  const [px, pz] = d.post, curve = new THREE.CatmullRomCurve3([[0, -0.3, 0], [0.05, 1.4, 0], [-0.05, 2.8, 0], [0.12, 3.7, 0], [0.62, 3.95, 0], [0.85, 3.6, 0], [0.62, 3.36, 0]].map((v) => new THREE.Vector3(...v)));
  const post = new THREE.Mesh(mergeGeometries([part(new THREE.TubeGeometry(curve, 34, 0.075, 8), '#5f9c6d'), part(bead, '#7cc489', { x: 0.2, y: 2.35, sx: 0.26, sy: 0.04, sz: 0.13, rz: 0.5 }), part(bead, '#7cc489', { x: -0.22, y: 1.6, sx: 0.24, sy: 0.04, sz: 0.12, rz: -0.5 }), part(cyl, '#f2c14e', { x: 0.62, y: 3.2, sx: 0.13, sy: 0.05, sz: 0.13 }), part(cyl, '#f2c14e', { x: 0.62, y: 2.78, sx: 0.11, sy: 0.05, sz: 0.11 })]), paint);
  const lamp = new THREE.Mesh(bead, new THREE.MeshBasicMaterial({ color: '#ffe08a' })); lamp.scale.set(0.16, 0.2, 0.16); lamp.position.set(0.62, 2.99, 0); post.add(lamp); post.position.set(px, heightAt(px, pz), pz); post.castShadow = true; addOutline(post, 0.018); g.add(post);
  return g;
}
export function init(ctx) {
  scene = ctx.scene; const it = (id, prompt, label, use) => ({ id, kind: 'sea', x: 0, y: 0, z: 0, radius: 1.7, prompt, label, enabled: false, auto: false, obj: null, ref: null, _m: null, use });
  seat = it('sea-bench', 'Sit and look at the sea', '', () => { const b = seat.ref2; if (!b || G.player.seat) return; const [x, z, yaw] = b.bench; G.player.seat = { x, y: heightAt(x, z), z, h: 0.5, yaw, bed: false, t: 0, back: { x, z } }; });
  pet = it('sea-cup', 'Pet', 'Tidecup', () => { if (pet.ref2 && pet.ref2.joy <= 0) { pet.ref2.joy = 1.8; pet.ref2.spat = false; } });
}
export function start() { playing = true; }
export function update(dt, t) {
  if (!playing) return; const p = G.player.pos; let b = null, c = null;
  if (!made.length && (G.sys.real || p.z < 380)) return;                                                    // built when somebody first comes south
  if (!made.length) for (const d of SPOTS) { const m = tidecup(d), g = furniture(d); scene.add(m.root, g); made.push({ d, m, g, yaw: 0, sq: 1, lid: 1, joy: 0, x: d.home[0], z: d.home[1], spat: false }); }
  for (const q of made) {
    const cam = Math.hypot(G.cam.x - q.d.x, G.cam.z - q.d.z); q.g.visible = cam < 260; q.m.root.visible = cam < 90; if (!q.m.root.visible) continue;
    live(q, dt, t); if (Math.hypot(p.x - q.x, p.z - q.z) < 1.7) c = q; if (Math.hypot(p.x - q.d.bench[0], p.z - q.d.bench[1]) < 1.7) b = q.d;
  }
  for (const i of [seat, pet]) if (!G.interactables.includes(i)) G.interactables.push(i);
  seat.enabled = !!b && !G.player.seat && !G.player.deck && G.mode === 'play'; if (b) { seat.ref2 = b; seat.x = b.bench[0]; seat.z = b.bench[1]; seat.y = heightAt(seat.x, seat.z); }
  pet.enabled = !!c && c.joy <= 0 && !G.player.seat && !G.player.deck && G.mode === 'play'; if (c) { pet.ref2 = c; pet.x = c.x; pet.z = c.z; pet.y = heightAt(c.x, c.z); }
}
export const all = () => made;
