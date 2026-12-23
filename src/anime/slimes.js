// The pink slimes from the first Aglit World (Canal Orchard), brought along: same jelly body with a curled tip, floating
// droplet and small smile, same hop. They are neighbours, not enemies: one keeps the hero company, the rest graze south of
// the village. Shapes and materials are shared; each slime is a few small meshes and a shadow.
import * as THREE from 'three';
import { G, heightAt, slopeAt, inWorld } from '../core.js';
import { toonMat, addOutline, part, mergeGeometries } from '../toon.js';

const SIZE = 1.25;                       // the orchard's slime was made for a smaller traveler
const HERD = [[-34, 392], [-22, 404], [-46, 408], [-8, 396], [-30, 420]];
const FAR = 95;                          // hidden and at rest beyond this
const list = [];
let scene = null, kit = null;
const out = { x: 0, z: 0, hit: false };
const ease = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function jellyGeometry(around, up) {
  const p = [], idx = [];
  for (let j = 0; j <= up; j++) for (let i = 0; i <= around; i++) {
    const v = j / up, a = i / around * Math.PI * 2, r = 0.45 * Math.sin(Math.PI * v) * (1.12 - 0.28 * v), curl = Math.pow(v, 8);
    p.push(r * Math.sin(a) - 0.32 * curl, 0.32 * (1 - Math.cos(Math.PI * v)) + 0.09 * curl, r * Math.cos(a));
  }
  for (let j = 0; j < up; j++) for (let i = 0; i < around; i++) { const a = j * (around + 1) + i, b = a + around + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals();
  // close the seam: the first and last column share one normal
  const n = g.attributes.normal;
  for (let j = 0; j <= up; j++) { const a = j * (around + 1), b = a + around; const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
function makeKit() {
  const ball = new THREE.SphereGeometry(1, 14, 10), ink = '#30182b', gleam = '#fff7f0', face = [];
  const oval = (c, x, y, z, sx, sy, sz) => face.push(part(ball, c, { x, y, z, sx, sy, sz }));
  for (const s of [-1, 1]) { oval(ink, s * 0.192, 0.373, 0.373, 0.052, 0.061, 0.044); oval(gleam, s * 0.192 - 0.013, 0.392, 0.412, 0.016, 0.017, 0.01); }
  const smile = new THREE.CatmullRomCurve3([[-0.118, 0.295, 0.431], [-0.065, 0.259, 0.439], [0, 0.284, 0.448], [0.065, 0.259, 0.439], [0.118, 0.295, 0.431]].map((q) => new THREE.Vector3(...q)));
  face.push(part(new THREE.TubeGeometry(smile, 18, 0.01, 6), ink));
  oval(gleam, -0.193, 0.511, 0.279, 0.041, 0.032, 0.03); oval(gleam, -0.269, 0.456, 0.267, 0.019, 0.019, 0.021);
  const shadow = new THREE.CircleGeometry(0.4, 20); shadow.rotateX(-Math.PI / 2);
  return {
    skin: jellyGeometry(28, 26), face: mergeGeometries(face), shadow,
    drop: part(ball, null, { s: 0.079 }), gleam: part(ball, gleam, { x: -0.023, y: 0.029, z: 0.068, sx: 0.018, sy: 0.018, sz: 0.011 }),
    pink: toonMat('#ff8db8', { emissive: '#f0588f', emissiveIntensity: 0.34 }), paint: toonMat('#ffffff', { vertexColors: true }),
    shade: new THREE.MeshBasicMaterial({ color: 0x522442, transparent: true, opacity: 0.22, depthWrite: false }),
  };
}

const flat = (x, z) => inWorld(x, z, 8) && heightAt(x, z) > 0.35 && slopeAt(x, z) < 0.6 && !(G.sys.home && G.sys.home.waterAt(x, z) > 0.2);
function free(x, z) {
  if (!flat(x, z)) return false;
  const w = G.sys.world, r = w && w.resolveCircle ? w.resolveCircle(x, z, 0.5, out) || out : null;
  return !(r && r.hit);
}
function add(x, z, friend) {
  const root = new THREE.Group(), body = new THREE.Group(), skin = new THREE.Mesh(kit.skin, kit.pink), drop = new THREE.Mesh(kit.drop, kit.pink);
  const shadow = new THREE.Mesh(kit.shadow, kit.shade);
  root.name = 'Pink slime'; root.scale.setScalar(SIZE);
  addOutline(skin, 0.016, '#5a1f42');
  drop.add(new THREE.Mesh(kit.gleam, kit.paint));
  drop.position.set(-0.45, 0.76, 0); shadow.position.y = 0.02;
  body.add(skin, new THREE.Mesh(kit.face, kit.paint), drop); root.add(body, shadow); scene.add(root);
  const s = { root, body, drop, shadow, x, z, hx: x, hz: z, friend, sx: x, sz: z, ex: x, ez: z, t: 0, dur: 0, h: 0, yaw: Math.random() * 6, turn: 0, wind: 0, rest: Math.random() };
  root.position.set(x, heightAt(x, z), z);
  list.push(s);
  return s;
}

/** Choose the next hop: the friend keeps a loose ring round the hero, the others wander near home. */
function hop(s) {
  const p = G.player.pos, cx = s.friend ? p.x : s.hx, cz = s.friend ? p.z : s.hz, near = s.friend ? 4 : 0, far = s.friend ? 9 : 11;
  s.x = s.ex; s.z = s.ez; s.sx = s.x; s.sz = s.z;
  const d = Math.hypot(s.x - cx, s.z - cz), lost = d > far, close = d < near, mid = (near + far) / 2, home = Math.atan2(cx - s.x, cz - s.z);
  for (let i = 0; i < 14; i++) {
    const a = (lost || close) && i < 8 ? home + (close ? Math.PI : 0) + Math.random() - 0.5 : Math.random() * Math.PI * 2, step = lost ? 3.4 : 1 + Math.random() * 1.8;
    const x = s.x + Math.sin(a) * step, z = s.z + Math.cos(a) * step, n = Math.hypot(x - cx, z - cz);
    if ((n < near || n > far) && Math.abs(n - mid) >= Math.abs(d - mid)) continue;
    if (!free(x, z) || !flat((s.x + x) / 2, (s.z + z) / 2) || (s.made && !G.sys.home.owns(x, z))) continue;
    s.ex = x; s.ez = z; break;
  }
  const lea = G.sys.home;                                    // on the homestead a slime may have somewhere it would rather be
  if (!s.friend && lea && lea.slimeSpot && lea.slimeSpot(s, out) && free(out.x, out.z)) { const a = Math.atan2(out.x - s.x, out.z - s.z), n = Math.min(2.6, Math.hypot(out.x - s.x, out.z - s.z)), x = s.x + Math.sin(a) * n, z = s.z + Math.cos(a) * n; if (free(x, z)) { s.ex = x; s.ez = z; } }
  const moved = s.ex !== s.sx || s.ez !== s.sz;
  s.yaw = s.root.rotation.y; s.turn = moved ? wrap(Math.atan2(s.ex - s.sx, s.ez - s.sz) - s.yaw) : 0;
  s.wind = 0.04 + 0.12 * Math.abs(s.turn) / Math.PI; s.dur = lost ? 0.48 : 0.55 + Math.random() * 0.38; s.h = 0.42 + Math.random() * 0.55; s.t = 0;
  s.rest = lost ? 0 : Math.random() < 0.35 ? 0.4 + Math.random() * 1.6 : 0;
}
/** Put the companion on open ground a few metres from the hero. */
function join(s) {
  const p = G.player.pos;
  for (let i = 0; i < 24; i++) {
    const a = G.cam.yaw + (i ? Math.random() * 6.28 : 0.35), r = 6 + Math.random() * 3, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r;
    if (free(x, z) && Math.abs(heightAt(x, z) - p.y) < 4) { s.x = s.sx = s.ex = x; s.z = s.sz = s.ez = z; s.t = s.dur = 0; return true; }
  }
  return false;
}

export function init(ctx) {
  scene = ctx.scene; kit = makeKit();
  add(-18, 318, true);
  for (const [x, z] of HERD) if (flat(x, z)) add(x, z, false);
}
/** The own world (src/creator/creatures.js): one more slime at (x, z), and send it away again. */
export function bring(x, z, { size = 1 } = {}) { if (!kit) return null; const s = add(x, z, false); s.made = true; s.size = size; s.root.scale.setScalar(SIZE * size); return s; }
export function dismiss(s) { const i = list.indexOf(s); if (i < 0) return; list.splice(i, 1); s.root.removeFromParent(); }
/** Try things: call the companion to the hero's side. */
export function call() { return !!list[0] && join(list[0]); }
export const all = () => list;
/** Title screen: seat slimes at fixed spots, then only let them breathe. */
let seated = 0;
export function pose(spots) {
  seated = Math.min(spots.length, Math.max(0, list.length - 1));
  for (let i = 0; i < seated; i++) {                          // the herd sits in; the companion keeps its own place
    const s = list[i + 1], p = spots[i];
    s.x = s.sx = s.ex = p.x; s.z = s.sz = s.ez = p.z; s.t = s.dur = 0; s.rest = 1 + i; s.st = 1;
    s.yaw = p.yaw; s.turn = 0; s.root.rotation.y = p.yaw; s.root.position.set(p.x, heightAt(p.x, p.z) + 0.015, p.z); s.root.visible = true; s.body.position.y = 0; s.root.scale.setScalar(p.size || SIZE);
  }
}
export function breathe(dt) {
  for (let i = 0; i < seated; i++) {
    const s = list[i + 1]; s.rest -= dt; if (s.rest < -0.7) s.rest = 3 + Math.random() * 4;
    const k = s.rest < 0 ? -s.rest / 0.7 : 0, lift = 4 * k * (1 - k), y = 0.97 + Math.sin(G.time.now * 3 + i * 2) * 0.03 + lift * 0.1, w = 1 / Math.sqrt(y);
    s.body.position.y = lift * 0.3; s.body.scale.set(w, y, w); s.shadow.scale.setScalar(1 - 0.3 * lift);
  }
}

export function update(dt) {
  if (!kit || !(dt > 0)) return;
  const p = G.player.pos;
  if (seated) { for (const s of list) s.root.scale.setScalar(SIZE * (s.size || 1)); seated = 0; }      // back from the title screen
  for (const s of list) {
    let d = Math.hypot(s.x - p.x, s.z - p.z);
    if (s.friend && d > 30 && join(s)) d = 8;
    s.root.visible = d < FAR;
    if (!s.root.visible) continue;
    if (s.t >= s.dur) { if (s.rest > 0) s.rest -= dt; else hop(s); }
    s.t = Math.min(s.dur, s.t + dt);
    const resting = s.t >= s.dur, k = s.dur ? Math.max(0, s.t - s.wind) / (s.dur - s.wind) : 1, lift = 4 * k * (1 - k), wave = Math.sin(k * Math.PI * 2);
    s.root.rotation.y = s.yaw + s.turn * ease(s.t, 0, s.wind || 0.01);
    s.x = s.sx + (s.ex - s.sx) * k; s.z = s.sz + (s.ez - s.sz) * k;
    s.root.position.set(s.x, heightAt(s.x, s.z) + 0.015, s.z);
    s.body.position.y = s.h * lift;
    const want = resting ? 0.97 + Math.sin(G.time.now * 3 + s.hx) * 0.03 : 0.74 + 0.32 * lift + 0.17 * wave;
    s.st = s.st === undefined ? want : s.st + (want - s.st) * Math.min(1, dt * 26);
    const w = 1 / Math.sqrt(s.st); s.body.scale.set(w, s.st, w);
    s.drop.position.y = 0.76 - 0.09 * wave;
    s.shadow.scale.setScalar(1 - 0.34 * lift);
  }
}
