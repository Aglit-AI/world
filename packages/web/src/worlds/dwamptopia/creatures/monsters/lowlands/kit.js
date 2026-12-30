// monsters/lowlands/kit.js — the few tools the bodies are made with: smooth turned shapes, faces, and small motions.
// A rig comes from src/worlds/dwamptopia/creatures/enemies.js: rig.root, rig.mat (vertex colours, flashes when hit), rig.p (named parts), rig.nodes (rest poses).
import * as THREE from 'three';
import { G } from '../../../../../core.js';
import { toonMat, glowMat, part, mergeGeometries } from '../../../../../rendering/toon.js';

export const { sin, cos, abs, min, max, PI } = Math, TAU = PI * 2;
export const clamp01 = (x) => min(1, max(0, x));
export const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const ball = new THREE.SphereGeometry(1, 16, 11), bead = new THREE.SphereGeometry(1, 8, 6), rod = new THREE.CylinderGeometry(1, 1, 1, 9), ring = new THREE.TorusGeometry(1, 0.2, 6, 18);
const FINE = 0.62;   // how round everything is: about the slime's 5000 triangles for a small one, less than twice that for a big one
/** A smooth turned shape through [radius, height] points, bottom to top. from/turn: leave a slice out (a notch). */
export function turned(pts, seg = 30, from = 0, turn = TAU, fine = 30) {
  seg = max(8, Math.round(seg * FINE)); fine = max(pts.length + 1, Math.round(fine * 0.42));
  const c = new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(fine); for (const q of c) q.x = max(0, q.x);
  const g = new THREE.LatheGeometry(c, seg, from, turn); g.computeVertexNormals();
  if (turn >= TAU - 1e-6) { const n = g.attributes.normal, m = c.length; for (let j = 0; j < m; j++) { const a = j, b = seg * m + j, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } }
  return g;
}
/** A round tube along points; w: its thickness, or a function of 0..1. */
export function tube(pts, w, seg = 20, around = 10) {
  seg = max(4, Math.round(seg * 0.55)); around = max(5, Math.round(around * FINE));
  const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), g = new THREE.TubeGeometry(curve, seg, 1, around), pos = g.attributes.position, c = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { curve.getPointAt(i / seg, c); const r = typeof w === 'function' ? w(i / seg) : w; for (let j = 0; j <= around; j++) { const k = i * (around + 1) + j; pos.setXYZ(k, c.x + (pos.getX(k) - c.x) * r, c.y + (pos.getY(k) - c.y) * r, c.z + (pos.getZ(k) - c.z) * r); } }
  return g;
}
export { part };
/** The same shape coloured from below to above, so that a round body looks round. */
export function fade(g, low, high, y0, y1) {
  const a = new THREE.Color(low), b = new THREE.Color(high), c = new THREE.Color(), q = g.attributes.position, out = new Float32Array(q.count * 3);
  for (let i = 0; i < q.count; i++) { c.copy(a).lerp(b, ease((q.getY(i) - y0) / (y1 - y0))); out[i * 3] = c.r; out[i * 3 + 1] = c.g; out[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(out, 3)); return g;
}

const made = new Map();
export function tools(rig, def) {
  const geo = (name, make) => { const k = def.model.kind + ':' + name; if (!made.has(k)) made.set(k, mergeGeometries(make())); return made.get(k); };
  const reg = (o) => { rig.nodes.push({ o, px: o.position.x, py: o.position.y, pz: o.position.z, rx: o.rotation.x, ry: o.rotation.y, rz: o.rotation.z, sx: o.scale.x, sy: o.scale.y, sz: o.scale.z }); return o; };
  const at = (o, parent, x, y, z) => { o.position.set(x, y, z); parent.add(o); return reg(o); };
  const k = {
    geo, reg,
    group: (parent, x = 0, y = 0, z = 0) => at(new THREE.Group(), parent, x, y, z),
    /** Merged, coloured parts as one mesh in the skin that flashes. */
    mesh: (parent, name, make, x = 0, y = 0, z = 0) => at(new THREE.Mesh(geo(name, make), rig.mat), parent, x, y, z),
    /** The same without an ink line or a shadow of its own (faces, marks, glowing parts). */
    plain: (parent, name, make, x = 0, y = 0, z = 0, mat = rig.mat) => { const m = at(new THREE.Mesh(geo(name, make), mat), parent, x, y, z); m.userData.noOutline = m.userData.noShadow = true; return m; },
    glow: (color, i = 0.5) => toonMat(color, { emissive: color, emissiveIntensity: i, unique: true }),
    /** A soft light that is hidden until it is needed (breath, a gleam). */
    light: (parent, name, make, color, x = 0, y = 0, z = 0) => { const m = k.plain(parent, name, make, x, y, z, glowMat(color, { unique: true, opacity: 0.8 })); m.visible = false; return m; },
    /** Two shining ink eyes with a brow over each. x: half the gap; iris: the light in the lower half. They squeeze shut when hurt and swim when it reels. */
    eyes(parent, { x, y, z, r, brow, turn = 0.3, ink = '#30182b', iris = '#8a5a86' }) {
      rig.p.eyes = [-1, 1].map((s) => {
        const g = k.group(parent, s * x, y, z); g.rotation.y = s * turn; rig.nodes[rig.nodes.length - 1].ry = s * turn;
        const eye = k.plain(g, 'eye', () => [part(ball, ink, { sx: r * 0.86, sy: r, sz: r * 0.5 }), part(ball, iris, { y: -r * 0.34, z: r * 0.12, sx: r * 0.62, sy: r * 0.52, sz: r * 0.385 }), part(bead, '#fff7f0', { x: -r * 0.24, y: r * 0.36, z: r * 0.42, s: r * 0.3 }), part(bead, '#fff7f0', { x: r * 0.28, y: -r * 0.34, z: r * 0.45, s: r * 0.14 })]);
        const lid = k.plain(g, 'brow', () => [part(ball, brow, { sx: r * 1.12, sy: r * 0.27, sz: r * 0.42 })], 0, r * 1.35, r * 0.12);
        const squint = k.plain(g, 'squint' + s, () => [part(tube([[s * r * 0.8, r * 0.62, r * 0.2], [-s * r * 0.7, 0, r * 0.5]], r * 0.17, 8, 8), ink), part(tube([[-s * r * 0.7, 0, r * 0.5], [s * r * 0.8, -r * 0.62, r * 0.2]], r * 0.17, 8, 8), ink)]);
        const swim = k.plain(g, 'swim', () => [part(tube(Array.from({ length: 15 }, (_, i) => { const t = i / 14 * TAU * 1.9, q = r * (0.12 + 0.8 * i / 14); return [cos(t) * q, sin(t) * q, r * 0.42]; }), r * 0.13, 44, 8), ink)]);
        squint.visible = swim.visible = false;
        return { g, eye, lid, squint, swim, s, r };
      });
    },
    /** A mouth with four faces: smile, set teeth, a shout, a small round 'oh'. look() picks one. */
    mouth(parent, { x = 0, y, z, w, ink = '#30182b' }) {
      const g = k.group(parent, x, y, z), line = (pts) => [part(tube(pts.map(([u, v]) => [u * w, v * w, -u * u * w * 0.3]), w * 0.15, 20, 8), ink)];
      rig.p.mouth = {
        smile: k.plain(g, 'smile', () => line([[-1, 0.3], [-0.5, -0.12], [0, 0.16], [0.5, -0.12], [1, 0.3]])),
        set: k.plain(g, 'set', () => line([[-1.1, -0.2], [-0.7, 0.16], [-0.35, -0.12], [0, 0.16], [0.35, -0.12], [0.7, 0.16], [1.1, -0.2]])),
        shout: k.plain(g, 'shout', () => [part(ball, ink, { sx: w * 1.15, sy: w * 1.0, sz: w * 0.3, y: -w * 0.2 }), part(ball, '#8e2c48', { sx: w * 0.94, sy: w * 0.8, sz: w * 0.3, y: -w * 0.2, z: w * 0.07 }), part(ball, '#ff8398', { sx: w * 0.62, sy: w * 0.36, sz: w * 0.28, y: -w * 0.58, z: w * 0.13 })]),
        oh: k.plain(g, 'oh', () => [part(ball, ink, { sx: w * 0.5, sy: w * 0.6, sz: w * 0.26 }), part(ball, '#8e2c48', { sx: w * 0.34, sy: w * 0.42, sz: w * 0.26, z: w * 0.05 })]),
      };
    },
  };
  return k;
}
/** Whoever shows dust and sparks listens here (impact.js): word is 'wind', 'hit', 'end', 'hurt', 'fall', or a body's own. */
export const heard = { cue: null, swing: null, gather: null };
const pa = new THREE.Vector3(), pb = new THREE.Vector3();
const cue = (e, word, id) => { if (heard.cue) heard.cue(e, word, id); };
/**
 * What a body remembers from one frame to the next, and what every body does alike: it flinches from a blow and swims when it reels.
 * hurt 1..0 since a blow; seen 0..1 since it noticed somebody; wob: how far the flesh still swings (add to squash). lag() swings after a value;
 * once(word) tells of a moment in the motion, one time in a blow or a fall. swing() leaves a trail behind a limb, gather() a glow that grows; both
 * take a part of the body and points on it, and are called every frame. A body is used again by the next monster, so it starts over with each.
 */
export function feel(rig, e, a) {
  let f = rig.feel;
  if (!f || f.id !== e.id) f = rig.feel = { id: e.id, t: a.t, dt: 0, hurt: 0, flash: 0, x: 0, z: -1, wob: 0, seen: 1, aware: e.aggro, was: '', at: null, said: new Set(), sp: {},
    lag(name, to, stiff = 110, slow = 9) { const s = f.sp[name] || (f.sp[name] = { x: to, v: 0 }); s.v += ((to - s.x) * stiff - s.v * slow) * f.dt; s.x += s.v * f.dt; return s.x; },
    once(word) { if (f.said.has(word)) return; f.said.add(word); cue(f.e, word, f.at ? f.at.id : ''); },
    swing(name, o, from, to, color) { if (!heard.swing) return; o.updateWorldMatrix(true, false); heard.swing(f.e, name, pa.set(...from).applyMatrix4(o.matrixWorld), pb.set(...to).applyMatrix4(o.matrixWorld), color); },
    gather(o, at, k, color, r) { if (!heard.gather) return; o.updateWorldMatrix(true, false); heard.gather(f.e, pa.set(...at).applyMatrix4(o.matrixWorld), k, color, r); } };
  f.e = e; f.dt = min(0.04, max(0, a.t - f.t)); f.t = a.t;
  if (rig.p.small) { const P = G.player.pos, far = Math.hypot(P.x - e.x, P.z - e.z) > (G.settings.quality === 'low' ? 14 : 30); for (const o of rig.p.small) o.visible = !far; }     // what nobody can see from there is not drawn
  const now = e._dying ? 'fall' : e._atk ? e.state : '', R = rig.root;
  if (now !== f.was || (e._atk && e._atk !== f.at)) { f.said.clear(); f.at = e._atk; f.was = now; const w = { windup: 'wind', active: 'hit', recover: 'end', fall: 'fall' }[now]; if (w) cue(e, w, f.at ? f.at.id : ''); }
  if (e.aggro && !f.aware) f.seen = 0; f.aware = e.aggro; f.seen = min(1, f.seen + f.dt * 1.9);
  if (e.hitFlash > f.flash + 0.05) {
    f.hurt = 1; const kx = e.knockX || 0, kz = e.knockZ || 0, l = Math.hypot(kx, kz), s = sin(e.yaw), c = cos(e.yaw);
    if (l > 0.05) { f.x = (kx * c - kz * s) / l; f.z = (kx * s + kz * c) / l; } else { f.x = 0; f.z = -1; }
    (f.sp.wob || (f.sp.wob = { x: 0, v: 0 })).v -= 3.4; cue(e, 'hurt', '');
  }
  f.flash = e.hitFlash; f.hurt = max(0, f.hurt - f.dt * 3.2); f.wob = max(-0.3, min(0.3, f.lag('wob', 0, 240, 8)));
  const h = ease(f.hurt) * (now === 'windup' || now === 'active' ? 0.35 : 1);                                   // a blow it has begun stays easy to read
  if (now !== 'fall') { R.position.x += f.x * 0.2 * h; R.position.z += f.z * 0.2 * h; R.rotation.x += f.z * 0.24 * h; R.rotation.z -= f.x * 0.24 * h; }
  rig.soft = rig.ownPose = true;                                                                              // its reeling and its fall are its own (enemies.js)
  if (a.sg > 0.01) { R.rotation.x += sin(a.t * 5.2) * 0.1 * a.sg; R.rotation.z += cos(a.t * 5.2) * 0.13 * a.sg; }
  // struck: a warm glint for a moment, and it keeps its colours, so that it can still be read under quick blows
  if (!e._frozen) { const g = (e._dying ? max(0, 1 - e._deathT * 5) : f.flash) * (G.settings && G.settings.flashes === 'reduced' ? 0.07 : 0.2); rig.mat.emissive.setRGB(g, g * 0.86, g * 0.72); }
  return f;
}
/** Gone at the end of a fall: it draws together in the last part of it. */
export function vanish(rig, f, dk, from = 0.84) { if (dk > from) { f.once('gone'); rig.root.scale.multiplyScalar(max(0.001, 1 - ease((dk - from) / (1 - from)))); } }
/** 0..1 through a small habit that comes round every so often while nobody is about, else 0. */
export function habit(e, a, every, long, shift = 0) { if (e.aggro || e._atk || e._dying || a.sg > 0.1 || a.mv > 0.25) return 0; const q = (a.t + e.id * 1.7 + shift) % every; return q < long ? q / long : 0; }
/** Up, hold, down: a habit's 0..1 as how much of it to show. */
export const swell = (q, edge = 0.25) => ease(q / edge) * ease((1 - q) / edge);

/** The face: eyes blink, narrow before a blow, squeeze shut when struck or beaten, and swim when it reels; the mouth goes with them. */
export function look(rig, e, a) {
  const f = rig.feel, p = rig.p, beat = (a.t + e.id * 0.7) % 3.9, sore = !!e._dying || (f && f.hurt > 0.35), dizzy = !sore && a.sg > 0.3;
  const blink = beat < 0.13 ? 0.12 : 1, wide = f && f.seen < 1 ? 1.22 : 1, cross = max(a.wu, a.act ? 0.8 : 0, e.aggro ? 0.3 : 0);
  for (const q of p.eyes) {
    q.eye.visible = !sore && !dizzy; q.squint.visible = sore; q.swim.visible = dizzy; if (dizzy) q.swim.rotation.z = a.t * 7;
    q.eye.scale.y *= max(0.14, blink * wide * (1 - 0.2 * cross)); q.eye.scale.x *= wide;
    q.lid.position.y -= q.r * (sore ? 0.3 : 0.62 * cross); q.lid.rotation.z += q.s * (sore || dizzy ? -0.35 : 0.42 * cross);
  }
  if (p.mouth) { const m = sore || a.act || (f && f.seen < 0.7) ? 'shout' : dizzy || e.state === 'recover' ? 'oh' : a.wu ? 'set' : 'smile'; for (const w in p.mouth) p.mouth[w].visible = w === m; }
}
/** Taller by k (or flatter, below 1), keeping its volume. */
export function squash(o, k) { const w = 1 / Math.sqrt(k); o.scale.x *= w; o.scale.y *= k; o.scale.z *= w; }
