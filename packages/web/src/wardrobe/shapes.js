// =============================================================================
// World — wardrobe/shapes.js
// New cuts for a look (SHAPES in look.js): hairstyles, coats, sleeves, skirts, trousers, boots, capes and collars, sewn in code for
// the body that wears them, with the same tools as the heroes' own costumes (anime/garments.js, anime/costumes.js). All our own designs.
//   A new piece goes OVER the outfit the hero comes with. The only things that make room are loose parts of the same kind (a skirt
//   under a longer closed skirt, a cape under a new cape, long hair under another hairstyle), so nobody is ever without clothes.
//   sew(skin, look, own) -> { dispose } | null.   own: this hero's own colours, for fields the look leaves alone.
// The tools need the body in its T-pose, so it stands in it for the moment of the work, inside one task: no frame shows it.
// =============================================================================
import * as THREE from 'three';
import { getSkin } from '../anime/vrmhero.js';
import { Tailor, V, TORSO, NECK, HEAD, ARM, LEG, FOOT, shade, light, lerp, clamp, smooth, tube } from '../anime/garments.js';
import { lock, colliders, hang, fur, furRegion, frame } from '../anime/costumes.js';
import { PALETTE } from '../creator/objects.js';
import { PARTS } from './look.js';
import { unpack } from './design.js';
import { cutDesign, roomForDesign } from './designcut.js';

const PI = Math.PI, TAU = PI * 2, NAME = 'wardrobe-extra', BODY = /Body|Tops|Bottoms|:fit/, GOLD = '#ffc83a';
const posOf = (o) => new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);

// ---- the T-pose, for a moment ---------------------------------------------------------------------------------------------
function inRest(sk, src, work) {
  const rest = src.vrm.humanoid.rawRestPose, kept = [], g = sk.group, par = g.parent, was = [g.position.clone(), g.quaternion.clone(), g.scale.clone()];
  const keep = (b) => kept.push([b, b.position.clone(), b.quaternion.clone()]);
  try {
    for (const n in rest) { const b = sk.bones[n]; if (!b) continue; keep(b); if (rest[n].rotation) b.quaternion.fromArray(rest[n].rotation); if (n === 'hips' && rest[n].position) b.position.fromArray(rest[n].position); }
    if (sk === src && src.vrm.springBoneManager) for (const j of src.vrm.springBoneManager.joints) if (j._initialLocalRotation) { keep(j.bone); j.bone.quaternion.copy(j._initialLocalRotation); }
    g.parent = null; g.position.set(0, 0, 0); g.quaternion.identity(); g.scale.set(1, 1, 1); g.updateMatrixWorld(true);
    return work();
  } finally {
    for (const [b, p, q] of kept) { b.position.copy(p); b.quaternion.copy(q); }
    g.parent = par; g.position.copy(was[0]); g.quaternion.copy(was[1]); g.scale.copy(was[2]); if (par) par.updateWorldMatrix(true, false); g.updateMatrixWorld(true);
  }
}

// ---- measuring a hero, once ------------------------------------------------------------------------------------------------
const measured = new Map();
/** Which piece of a mesh every vertex belongs to (pieces that share a place are one). */
function pieces(P, I) {
  const n = P.length / 3, up = new Int32Array(n), seen = new Map(), top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < n; i++) { up[i] = i; const k = Math.round(P[i * 3] * 5000) + '_' + Math.round(P[i * 3 + 1] * 5000) + '_' + Math.round(P[i * 3 + 2] * 5000), o = seen.get(k); if (o === undefined) seen.set(k, i); else up[i] = top(o); }
  for (let t = 0; t < I.length; t += 3) { const a = top(I[t]); up[top(I[t + 1])] = a; up[top(I[t + 2])] = a; }
  for (let i = 0; i < n; i++) up[i] = top(i); return up;
}
function measure(id) {
  if (measured.has(id)) return measured.get(id);
  const src = getSkin(id); if (!src || !src.materials.costume) return null;
  const m = inRest(src, src, () => {
    const tl = new Tailor(src, { size: 16 }), names = new Map(), loose = new Map(); for (const n in src.bones) names.set(src.bones[n], n);
    const at = {}; for (const n in src.bones) at[n] = posOf(src.bones[n]); const neck = at.neck.y;
    // the costume: what fits the body, what hangs from it, what grows from the head
    const mesh = src.materials.costume.mesh, g = mesh.geometry, n = g.attributes.position.count, P = new Float32Array(n * 3), v = V(0, 0, 0), I = g.index.array, W = new Array(n), C = new Uint8Array(n), D = new Int8Array(n), swing = new Uint8Array(n), real = new Array(n), on = new Int32Array(n).fill(-1);
    mesh.skeleton.update(); const si = g.attributes.skinIndex, sw = g.attributes.skinWeight, B = mesh.skeleton.bones, up = B.map((b) => { let o = b; while (o && !names.has(o)) o = o.parent; return o || src.bones.hips; });
    const chainOf = B.map((b) => { let o = b; while (o.parent && o.parent.name === 'costume') o = o.parent; return B.indexOf(o); });      // a strand and what is tied to it hang on one chain
    for (let i = 0; i < n; i++) {
      mesh.getVertexPosition(i, v); v.applyMatrix4(mesh.matrixWorld); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; const w = new Map(); let best = 0, s = 0, sb = 0;
      for (let k = 0; k < 4; k++) { const x = sw.getComponent(i, k); if (!(x > 0)) continue; const j = si.getComponent(i, k), b = up[j], t = (w.get(b) || 0) + x; if (B[j].name === 'costume') { s += x; if (x > sb) { sb = x; on[i] = chainOf[j]; } } w.set(b, t); if (t > best) { best = t; real[i] = names.get(b); } }
      W[i] = w; swing[i] = s > 0.5 ? 1 : 0; const q = real[i] || ''; D[i] = q.startsWith('left') ? 1 : q.startsWith('right') ? -1 : 0;
      C[i] = /^(hips|spine|chest|upperChest|leftShoulder|rightShoulder)$/.test(q) ? TORSO : q === 'neck' ? NECK : /^(head|jaw|leftEye|rightEye)$/.test(q) ? HEAD : /(Upper|Lower)Arm$/.test(q) ? ARM : /(Upper|Lower)Leg$/.test(q) ? LEG : /(Foot|Toes)$/.test(q) ? FOOT : 16;
    }
    const root = pieces(P, I), box = new Map();
    for (let i = 0; i < n; i++) { let b = box.get(root[i]); if (!b) box.set(root[i], (b = { y0: 9, y1: -9, x: 0, z: 0, n: 0, s: 0, head: 0, hips: 0, chest: 0, shin: 0, toes: 0, trunk: 0, on: new Map() })); b.y0 = Math.min(b.y0, P[i * 3 + 1]); b.y1 = Math.max(b.y1, P[i * 3 + 1]); b.x += P[i * 3]; b.z += P[i * 3 + 2]; b.n++; b.s += swing[i]; if (on[i] >= 0) b.on.set(on[i], (b.on.get(on[i]) || 0) + 1); if (/chest|spine/i.test(real[i] || '')) b.chest++; if (C[i] === HEAD) b.head++; if (C[i] === LEG && P[i * 3 + 1] < (at.leftLowerLeg.y + at.leftUpperLeg.y) / 2) b.shin++; if (C[i] === FOOT) b.toes++; if (C[i] === TORSO) b.trunk++; if (/^(hips|spine)$|Leg$/.test(real[i] || '')) b.hips++; }
    // tails: long hair; cape, capelet (to the hips at most), skirt: cloth that hangs; bag: worn at the hip; pack: carried on the back; cuff: rings, straps and toe caps on the boots; pin: buttons, ties and buckles; fit: the rest
    const owner = new Map(), big = [...box.values()].sort((a, b) => (b.y1 - b.y0) - (a.y1 - a.y0));
    for (const b of big) {
      const tall = b.y1 - b.y0, hangs = b.s > b.n * 0.3, x = b.x / b.n, z = b.z / b.n - at.hips.z; let joint = -1, most = 0; for (const [j, k] of b.on) if (k > most) { most = k; joint = j; }
      b.kind = b.head > b.n * 0.3 ? (b.y0 < neck - (hangs ? 0.02 : 0.1) ? 'tails' : owner.get(joint) === 'tails' ? 'tails' : 'head')
        : hangs && owner.has(joint) && (tall < 0.12 || owner.get(joint) === 'tails') ? owner.get(joint) : hangs && tall > 0.1 ? (b.y1 > neck + 0.07 ? 'tails' : b.hips > b.n * 0.5 ? (tall > 0.2 ? 'skirt' : 'bag') : b.y0 > at.hips.y - 0.02 ? 'capelet' : 'cape')
        : b.hips > b.n * 0.5 && Math.hypot(x, z) > 0.12 && tall < 0.3 ? 'bag' : b.chest > b.n * 0.5 && z < -0.12 ? 'pack' : (b.shin > b.n * 0.8 && tall < 0.14 && b.y0 > at.leftFoot.y + 0.1) || (b.toes > b.n * 0.8 && b.y1 < at.leftFoot.y + 0.05) ? 'cuff' : b.trunk > b.n * 0.8 && tall < 0.1 ? 'pin' : 'fit';
      if (hangs && tall > 0.1) for (const j of b.on.keys()) if (!owner.has(j)) owner.set(j, b.kind);
    }
    loose.set('costume', Array.from({ length: n }, (_, i) => box.get(root[i]).kind));
    const is = (i, kind) => { const k = box.get(root[i]).kind; return k === kind || (kind === 'fit' && (k === 'cuff' || k === 'pin')); }, only = (kind) => ({ name: 'costume:' + kind, mesh, P, W, D, uv: g.attributes.uv, C: C.map((c, i) => (is(i, kind) ? c : 0)), I: I.subarray(0, g.groups[0] ? g.groups[0].count : I.length).filter((_, t, a) => is(a[t - t % 3], kind)) });
    // the base's own long strands at the back
    for (const s of tl.src) { if (!/HAIR/.test(s.name) || /HairBack/.test(s.name)) continue; const r = pieces(s.P, s.I), bx = new Map(); for (let i = 0; i < s.C.length; i++) { const b = bx.get(r[i]) || bx.set(r[i], { y0: 9, z: 0, n: 0 }).get(r[i]); b.y0 = Math.min(b.y0, s.P[i * 3 + 1]); b.z += s.P[i * 3 + 2]; b.n++; } loose.set(s.name, Array.from({ length: s.C.length }, (_, i) => { const b = bx.get(r[i]); return b.y0 < neck - 0.01 && b.z / b.n < 0.02 ? 'tails' : 'head'; })); }
    let nape = 0; for (let i = 0; i < n; i++) { const y = P[i * 3 + 1]; if (Math.abs(P[i * 3]) < 0.09 && y < neck + 0.05 && y > neck - 0.14 && /fit|pin|cape/.test(box.get(root[i]).kind)) nape = Math.max(nape, -P[i * 3 + 2]); }
    let crown = 0; for (const s of tl.src) if (/HAIR|Face/.test(s.name)) for (let i = 1; i < s.P.length; i += 3) crown = Math.max(crown, s.P[i]);
    tl.src.push(only('fit'), only('skirt')); tl.cv.width = 1;
    return { src: tl.src, near: new Map(), names, at, crown, loose, nape: nape > 0.13 && nape < 0.24 ? nape + 0.022 : 0.15 };
  });
  measured.set(id, m); return m;
}

// ---- making room: the same mesh without some of its pieces ------------------------------------------------------------------
const cuts = new WeakMap();                                  // whole geometry -> Map(kinds -> geometry that shares its vertices)
const whole = (g) => g.userData.whole || g;
function without(g, kinds, kindOf) {
  let M = cuts.get(g); if (!M) cuts.set(g, (M = new Map())); const key = kinds.join(); let o = M.get(key); if (o) return o;
  const I = g.index.array, keep = [], sums = new Uint32Array(I.length / 3 + 1), gone = new Set(kinds);
  for (let t = 0; t < I.length; t += 3) { const k = !gone.has(kindOf[I[t]]); sums[t / 3 + 1] = sums[t / 3] + (k ? 1 : 0); if (k) keep.push(I[t], I[t + 1], I[t + 2]); }
  o = new THREE.BufferGeometry(); for (const n in g.attributes) o.setAttribute(n, g.attributes[n]); for (const n in g.morphAttributes) o.morphAttributes[n] = g.morphAttributes[n]; o.morphTargetsRelative = g.morphTargetsRelative; o.setIndex(keep);
  for (const q of g.groups) { const a = sums[Math.floor(q.start / 3)] * 3, b = sums[Math.min(sums.length - 1, Math.floor((q.start + q.count) / 3))] * 3; o.addGroup(a, b - a, q.materialIndex); }
  o.boundingBox = g.boundingBox; o.boundingSphere = g.boundingSphere; o.userData.whole = g; M.set(key, o); return o;            // kept for good: freeing it would free the vertices it shares
}
/** Hide the loose pieces of these kinds on this one body; [] brings everything back. */
export function makeRoom(sk, kinds) {
  const m = measured.get(sk.id), names = new Map(); for (const k in sk.materials) for (const q of sk.materials[k].mats) names.set(q, k);
  sk.group.traverse((o) => {
    if (!o.isSkinnedMesh || o.name === NAME) return; const full = whole(o.geometry); if (!kinds.length || !m) { if (o.geometry !== full) o.geometry = full; return; }
    const kindOf = m.loose.get(names.get([].concat(o.material)[0])); if (!kindOf || kindOf.length !== full.attributes.position.count) return;
    const need = kinds.filter((k) => kindOf.includes(k)); o.geometry = need.length ? without(full, need, kindOf) : full;
  });
}

// ---- a tailor for one body, on the measurements of its hero -------------------------------------------------------------------
class Sewing extends Tailor {
  constructor(sk, m, many) { super(sk, { size: many > 2 ? 2048 : 1024, tall: many > 4 ? 2048 : 1024 }); this.src = m.src; this.near = m.near; this.names = m.names; }
  _source() { /* measured already */ }
  bone(o) { const n = typeof o === 'object' && this.names && this.names.get(o); return super.bone(n ? this.sk.bones[n] : o); }
}

const cloth = (tl, c, trim, { w = 512, h = 300, folds = 9, seed = 4, hem = 0.05, line = 0, draw } = {}) => tl.region(w, h, (p) => {
  p.grad([[0, light(c, 0.12)], [0.45, c], [1, shade(c, 0.14)]]); if (folds) p.folds(folds, shade(c, 0.36), { seed, top: 0.12, len: 0.8, wid: 0.016, lip: light(c, 0.16) });
  if (hem) p.band(1 - hem, 1.1, trim, shade(trim, 0.5)); if (line) p.line([[-1, 1 - hem - line], [2, 1 - hem - line]], trim, 4, false); if (draw) draw(p);
});
const inside = (tl, c) => tl.region(96, 96, (p) => { p.grad([[0, shade(c, 0.45)], [1, shade(c, 0.2)]]); });
/** A closed band of cloth round the body between two heights, off by e(v, angle) metres. The seam is at the back, u = 0.5 is the front. */
const around = (f, y0, y1, e) => (u, v) => { const a = u * TAU + PI, y = lerp(y0, y1, v); return f.p(y, a, e(v, a), clamp(y, f.lo, f.hi)); };

function kitOf(sk, m, many) {
  const tl = new Sewing(sk, m, many), A = m.at, half = Math.abs(A.leftUpperArm.x), torso = tl.field(TORSO, { lo: A.hips.y - 0.05, hi: A.neck.y + 0.005, nt: 24, from: BODY });
  colliders(tl, sk);
  return { tl, A, half, torso, neck: A.neck.y, hips: A.hips.y, waist: lerp(A.hips.y, A.neck.y, 0.3), knee: A.leftLowerLeg.y, ankle: A.leftFoot.y, sh: Math.abs(A.leftUpperArm.x), el: Math.abs(A.leftLowerArm.x), wr: Math.abs(A.leftHand.x) };
}
/** A closed skirt that swings: from y0 at the waist to y1, wider by `flare`. wave(u, v): folds. */
function skirt(K, y0, y1, e, flare, region, lining, { wave = () => 0, nu = 60, across = 9, seg = 3, nv = 12 } = {}) {
  const P = (u, v) => { const a = u * TAU + PI, y = lerp(y0, y1, v), b = K.torso.p(clamp(y, K.hips - 0.02, K.torso.hi), a, e); b.y = y; const r = flare * v + wave(u, v); return b.add(V(Math.sin(a) * r, 0, Math.cos(a) * r)); };
  hang(K.tl, 'hips', P, { across, seg, closed: true, nu, nv, region, liningRegion: lining, lining: '#4a4468', stiff: 1.6, stiffEnd: 0.75, gravity: 0.28, drag: 0.45, hit: 0.03, blend: 0.12 });
}
/** One sleeve per arm: R(v, a) metres off the arm from x0 to x1. */
function sleeves(K, x0, x1, R, region, lining, nv = 14, R0 = null) {
  for (const s of [1, -1]) {
    const f = K.tl.field(ARM, { axis: 'x', lo: K.sh, hi: K.wr, nt: 16, side: s, from: BODY, blur: 3 }), lo = K.sh + 0.03;
    const P = (r) => (u, v) => { const x = lerp(x0, x1, v), a = u * TAU; return f.p(x, a, r(v, a), clamp(x, lo, K.wr - 0.01)); };
    K.tl.sheet({ P: P(R), ...(R0 ? { weights: flat(K, P(R0), ARM | TORSO, s) } : {}), nu: 22, nv, closed: true, region, parts: ARM | TORSO, from: BODY, half: s, lining, flip: s < 0 });
  }
}
const straightSleeve = (K, c, trim, e0 = 0.016, e1 = 0.022, bump = null) => sleeves(K, K.sh - 0.012, K.wr - 0.025, (v) => lerp(e0, e1, v) + (bump ? bump(v) : 0), cloth(K.tl, c, trim, { w: 220, h: 300, folds: 5, seed: 8, hem: 0.09 }), shade(c, 0.4), bump ? 36 : 14, bump && ((v) => lerp(e0, e1, v)));
/** Padded cloth moves like the flat cloth under it: neighbours on a roll never follow different bones. */
const flat = (K, P, parts, half = 0) => (p, u, v) => {
  const sum = new Map(); for (const [a, b] of [[0, 0], [0.03, 0], [-0.03, 0], [0, 0.07], [0, -0.07], [0, 0.14], [0, -0.14]]) for (const [bone, w] of K.tl._near(P((u + a + 1) % 1, clamp(v + b, 0, 1)), parts, BODY, half)) sum.set(bone, (sum.get(bone) || 0) + w);
  const best = [...sum].sort((x, y) => y[1] - x[1]).slice(0, 4), all = best.reduce((t, x) => t + x[1], 0); return best.map(([bone, w]) => [bone, w / all]);
};
const top = (K, e, y1, region, lining, bump = null, nv = 16) => { const P = (b) => around(K.torso, K.neck - 0.012, y1, (v) => e * smooth(-0.15, 0.25, v) + 0.004 + (b ? b(v) : 0)); K.tl.sheet({ P: P(bump), nu: 44, nv, closed: true, region, parts: TORSO, from: BODY, lining, ...(bump ? { weights: flat(K, P(null), TORSO) } : {}) }); };
const band = (K, y0, y1, e, c, metal) => { const r = K.tl.region(256, 40, (p) => { p.grad([[0, light(c, 0.2)], [0.4, c], [1, shade(c, 0.3)]]); p.line([[0, 0.14], [1, 0.14]], light(c, 0.35), 2, false, [8, 6]); p.line([[0, 0.86], [1, 0.86]], light(c, 0.35), 2, false, [8, 6]); });
  K.tl.sheet({ P: around(K.torso, y1, y0, () => e), nu: 40, nv: 2, closed: true, region: r, parts: TORSO, from: BODY, lining: shade(c, 0.4), thick: 0.01 });
  if (metal) { const p = K.torso.p((y0 + y1) / 2, 0, e + 0.004), h = y1 - y0; K.tl.solid(frame(h * 1.2, h * 1.1, h * 0.22, 0.012), 'spine', metal, { x: 0, y: p.y, z: p.z }); } };

// ---- the pieces --------------------------------------------------------------------------------------------------------------
const COAT = {
  guard(K,c,t) {
    const draw=p=>{
      p.line([[.5,0],[.5,1]],shade(c,.5),4,false);
      for(let i=0;i<7;i++)p.dot(.5,.12+i*.11,6,t,shade(t,.5));
      p.line([[0,.91],[1,.91]],'#fff7e1',20,false);
    };
    top(K,.02,K.waist-.02,cloth(K.tl,c,t,{w:560,h:220,hem:0,folds:4,draw}),shade(c,.4));
  },
  long(K, c, t) {
    const buttons = (p) => { p.line([[0.5, -0.1], [0.5, 1.1]], shade(c, 0.6), 4, false); p.line([[0.522, -0.1], [0.522, 1.1]], t, 5, false); for (let i = 0; i < 5; i++) for (const x of [0.465, 0.56]) p.dot(x, 0.2 + i * 0.17, 8, t, shade(t, 0.6)); };
    top(K, 0.02, K.waist - 0.02, cloth(K.tl, c, t, { w: 560, h: 220, hem: 0, folds: 6, draw: buttons }), shade(c, 0.4));
    skirt(K, K.waist + 0.012, lerp(K.knee, K.ankle, 0.28), 0.024, 0.115, cloth(K.tl, c, t, { w: 560, h: 340, hem: 0.045, line: 0.03, draw: (p) => { p.line([[0.5, -0.1], [0.5, 0.95]], shade(c, 0.6), 4, false); p.line([[0.522, -0.1], [0.522, 0.95]], t, 5, false); } }), inside(K.tl, t), { wave: (u, v) => 0.008 * Math.sin(u * TAU * 9) * v });
    band(K, K.waist - 0.02, K.waist + 0.022, 0.032, shade(c, 0.5), GOLD);
  },
  robe(K, c, t) {
    const fold = (p) => { p.poly([[0.5, 1.1], [0.36, -0.1], [0.42, -0.1], [0.56, 1.1]], t); p.poly([[0.5, 1.1], [0.64, -0.1], [0.58, -0.1], [0.44, 1.1]], light(t, 0.25)); p.line([[0.58, -0.1], [0.44, 1.1]], shade(t, 0.55), 3, false); };
    top(K, 0.02, K.waist - 0.02, cloth(K.tl, c, t, { w: 560, h: 220, hem: 0, folds: 6, draw: fold }), shade(c, 0.4));
    const petals = (p) => { for (let i = 0; i < 12; i++) { const x = (i + 0.5) / 12, y = 0.8 + 0.05 * ((i * 5) % 3); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; p.dot(x + Math.cos(a) * 0.013, y + Math.sin(a) * 0.024, 6, light(t, 0.3)); } p.dot(x, y, 4, GOLD); } p.line([[0.44, -0.1], [0.4, 0.95]], shade(c, 0.6), 4, false); };
    skirt(K, K.waist + 0.012, K.ankle + 0.07, 0.024, 0.085, cloth(K.tl, c, t, { w: 560, h: 360, hem: 0.05, draw: petals }), inside(K.tl, t), { wave: (u, v) => 0.006 * Math.sin(u * TAU * 7) * v, seg: 4 });
    band(K, K.waist - 0.035, K.waist + 0.045, 0.03, t, null); band(K, K.waist - 0.004, K.waist + 0.014, 0.037, shade(t, 0.5), null);
  },
  puffer(K, c, t) {
    const N = 5, puff = (v) => 0.02 * Math.pow(Math.abs(Math.sin(v * PI * N)), 0.7), seams = (p) => { for (let i = 1; i < N; i++) p.line([[-0.1, i / N], [1.1, i / N]], shade(c, 0.42), 5, false); p.line([[0.5, -0.1], [0.5, 1.1]], shade(c, 0.6), 9, false); p.line([[0.5, -0.1], [0.5, 1.1]], t, 4, false); };
    top(K, 0.036, K.hips + 0.005, cloth(K.tl, c, t, { w: 560, h: 340, hem: 0, folds: 0, draw: seams }), shade(c, 0.4), puff, 40);
    band(K, K.hips - 0.02, K.hips + 0.022, 0.04, t, null);
  },
};
const COATSLEEVE = {
  guard: (K,c,t) => straightSleeve(K,c,t),
  long: (K, c, t) => straightSleeve(K, c, t), robe: (K, c, t) => SLEEVE.bell(K, c, t),
  puffer: (K, c, t) => straightSleeve(K, c, t, 0.014, 0.014, (v) => 0.018 * Math.pow(Math.abs(Math.sin(v * PI * 6)), 0.7)),
};
const SLEEVE = {
  bell(K, c, t) { sleeves(K, K.sh - 0.012, K.wr + 0.012, (v, a) => 0.015 + smooth(0.35, 1, v) * (0.045 + 0.075 * Math.max(0, -Math.sin(a))), cloth(K.tl, c, t, { w: 260, h: 320, folds: 7, seed: 12, hem: 0.08, line: 0.04 }), t, 18); },
  puff(K, c, t) { sleeves(K, K.sh - 0.014, lerp(K.el, K.wr, 0.15), (v) => 0.013 + 0.052 * Math.pow(Math.sin(clamp(v * 1.02, 0, 1) * PI), 0.75), cloth(K.tl, c, t, { w: 260, h: 240, folds: 12, seed: 5, hem: 0.1 }), shade(c, 0.4), 20); },
  cuff(K, c, t) { sleeves(K, lerp(K.el, K.wr, 0.45), K.wr - 0.012, (v) => 0.02 + 0.022 * v, cloth(K.tl, t, c, { w: 200, h: 120, folds: 0, hem: 0.2, draw: (p) => { for (let i = 0; i < 10; i++) p.poly([[i / 10 + 0.05, 0.25], [i / 10 + 0.08, 0.45], [i / 10 + 0.05, 0.65], [i / 10 + 0.02, 0.45]], c); } }), shade(t, 0.4), 5); },
};
const LOWER = {
  pleats(K, c, t) { const saw = (u) => { const x = u * 22 % 1; return x < 0.75 ? x / 0.75 : (1 - x) / 0.25; }; skirt(K, K.waist - 0.01, lerp(K.knee, K.ankle, 0.35), 0.02, 0.13, cloth(K.tl, c, t, { w: 620, h: 300, folds: 0, hem: 0.06, line: 0.035, draw: (p) => { for (let i = 0; i < 22; i++) p.poly([[(i + 0.76) / 22, 0], [(i + 1) / 22, 0], [(i + 1) / 22, 0.94], [(i + 0.7) / 22, 0.94]], shade(c, 0.32)); } }), inside(K.tl, c), { nu: 88, wave: (u, v) => 0.02 * saw(u) * smooth(0, 0.4, v) }); band(K, K.waist - 0.03, K.waist + 0.012, 0.026, t, null); },
  tiers(K, c, t) { const N = 3; skirt(K, K.waist - 0.01, K.ankle + 0.1, 0.02, 0.12, cloth(K.tl, c, t, { w: 560, h: 420, folds: 0, hem: 0.03, draw: (p) => { for (let i = 0; i < N; i++) { const y = i / N; p.rect(0, y, 1, y + 0.05, shade(c, 0.4)); p.rect(0, y + 1 / N - 0.045, 1, y + 1 / N, i % 2 ? light(t, 0.25) : t); for (let k = 0; k < 26; k++) p.line([[(k + 0.5) / 26, y + 0.05], [(k + 0.6) / 26, y + 0.2]], shade(c, 0.35), 4); } } }), inside(K.tl, c), { nu: 72, nv: 27, wave: (u, v) => { const q = v * N % 1; return 0.028 * q + 0.012 * Math.sin(u * TAU * 16) * q; } }); band(K, K.waist - 0.03, K.waist + 0.012, 0.026, t, null); },
  wide(K, c, t) {
    const r = cloth(K.tl, c, t, { w: 300, h: 380, folds: 5, hem: 0.06, line: 0.03 }), y0 = K.hips - 0.03;
    K.tl.sheet({ P: around(K.torso, K.waist, K.hips - 0.07, (v) => 0.017 + 0.016 * v), nu: 40, nv: 6, closed: true, region: cloth(K.tl, c, t, { w: 300, h: 80, folds: 7, hem: 0 }), parts: TORSO | LEG, from: BODY, lining: shade(c, 0.4) });
    for (const s of [1, -1]) { const f = K.tl.field(LEG, { lo: K.ankle, hi: K.hips - 0.05, nt: 18, side: s, from: BODY }); K.tl.sheet({ P: (u, v) => { const y = lerp(y0, K.ankle + 0.025, v), p = f.p(y, u * TAU, 0.018 + 0.045 * smooth(0.1, 1, v), clamp(y, f.lo, f.hi)); if (p.x * s < 0.002) p.x = 0.002 * s; return p; }, nu: 26, nv: 16, closed: true, region: r, parts: LEG | TORSO, from: BODY, half: s, lining: shade(c, 0.4) }); }
    band(K, K.waist - 0.03, K.waist + 0.012, 0.026, t, null);
  },
};
function boots(K, c, t, y1, { e = 0.013, flare = 0.01, draw = null, furry = false, sole = null } = {}) {
  const r = cloth(K.tl, c, t, { w: 260, h: 280, folds: 4, hem: 0, draw }), y0 = K.ankle + 0.01, foot = K.tl.region(200, 90, (p) => { p.grad([[0, c], [0.72, c], [0.78, sole || shade(c, 0.6)], [1, shade(sole || c, sole ? 0.3 : 0.7)]]); });
  for (const s of [1, -1]) {
    K.tl.shell({ from: /Shoes/, parts: LEG | FOOT, relax: 3, thick: 0.004, lining: shade(c, 0.4), cut: [(p) => p.x * s, (p) => K.ankle + 0.05 - p.y], ease: 0.009, charts: [{ region: { ...foot, a0: -3.5, a1: 3.5, b0: K.ankle + 0.05, b1: 0 }, map: (p) => [Math.atan2(p.x - s * Math.abs(K.A.leftFoot.x), p.z - K.A.leftFoot.z), p.y], wrap: TAU }] });
    const f = K.tl.field(LEG | FOOT, { lo: y0, hi: K.knee + 0.05, nt: 14, side: s, from: /Body|Bottoms|Shoes|:fit/, center: (y) => { const q = clamp((y - K.ankle) / (K.knee - K.ankle), 0, 1); return [s * lerp(Math.abs(K.A.leftFoot.x), Math.abs(K.A.leftLowerLeg.x), q), lerp(K.A.leftFoot.z, K.A.leftLowerLeg.z, q)]; } });
    K.tl.sheet({ P: (u, v) => { const y = lerp(y1, y0 + 0.012, v), k = clamp(y, y0 + 0.05, f.hi); return f.p(y, u * TAU + PI, e + flare * (1 - v), k); }, nu: 24, nv: 12, closed: true, region: r, parts: LEG | FOOT, from: BODY, half: s, lining: shade(c, 0.4) });
    if (furry) { const ring = []; for (let i = 0; i < 12; i++) ring.push(f.p(y1, i / 12 * TAU, e + flare, clamp(y1, f.lo, f.hi))); fur(K.tl, furRegion(K.tl, light(t, 0.4), c), ring, 0.022, { closed: true, parts: LEG, from: BODY, half: s, nv: 26 }); }
    else K.tl.sheet({ P: (u, v) => f.p(y1 + 0.006 - 0.034 * v, u * TAU + PI, e + flare + 0.006 + 0.003 * v, clamp(y1, f.lo, f.hi)), nu: 24, nv: 2, closed: true, region: K.tl.swatch(t), parts: LEG, from: BODY, half: s, lining: shade(t, 0.4) });
  }
}
const BOOT = {
  tall: (K, c, t, under) => boots(K, c, t, under ? lerp(K.ankle, K.knee, 0.6) : K.knee - 0.005, { flare: under ? 0.004 : 0.01, draw: (p) => { for (const y of [0.45, 0.72]) { p.band(y - 0.03, y + 0.03, shade(c, 0.4)); p.dot(0.5, y, 9, t, shade(t, 0.6)); } } }),
  snow: (K, c, t) => boots(K, c, t, lerp(K.ankle, K.knee, 0.55), { e: 0.024, flare: 0.006, furry: true, draw: (p) => { for (const y of [0.35, 0.65]) p.line([[-0.1, y], [1.1, y]], shade(c, 0.4), 5, false); } }),
  laced: (K, c, t) => boots(K, c, t, lerp(K.ankle, K.knee, 0.5), { draw: (p) => { p.rect(0.42, 0, 0.58, 1, shade(c, 0.35)); for (let i = 0; i < 5; i++) { const y = 0.12 + i * 0.17; p.line([[0.42, y], [0.58, y + 0.13]], t, 6, false); p.line([[0.58, y], [0.42, y + 0.13]], t, 6, false); } } }),
};
/** A cape from the neck over the shoulders to `drop` metres below it, open at the front. */
function drape(K, c, t, drop, { gap = 0.45, gapEnd = gap, back = 0.1, seg = 3, across = 7, out = 0 } = {}) {
  const N = K.neck, H = K.half, P = (u, v) => { const ca = lerp(gap, gapEnd, smooth(0.05, 0.35, v)), a = lerp(ca, TAU - ca, u), s = Math.abs(Math.sin(a)), q = smooth(0, 0.16 / Math.max(0.24, drop) * 1.4, v), rx = lerp(0.066, H + 0.108 + out, q) + 0.045 * v, rz = lerp(0.064, 0.132 + out, q) + back * v, y = lerp(N + 0.012, N - 0.012 - 0.03 * s, q) - drop * Math.max(0, v - 0.1) / 0.9 * (1 - 0.06 * s), w = 1 + 0.045 * Math.sin(u * 36) * smooth(0.25, 0.8, v); return V(Math.sin(a) * rx * w, y, Math.cos(a) * rz * w - 0.014); };
  const r = cloth(K.tl, c, t, { w: 600, h: clamp(drop * 420, 160, 400), folds: 11, seed: 4, hem: Math.min(0.1, 0.03 / drop), line: Math.min(0.07, 0.022 / drop), draw: (p) => { p.rect(-0.1, -0.1, 0.02, 1.1, t); p.rect(0.98, -0.1, 1.1, 1.1, t); } });
  hang(K.tl, 'chest', P, { across, seg, nu: 40, nv: 8 + seg * 3, region: r, liningRegion: inside(K.tl, t), lining: shade(t, 0.3), v0: 0.16, stiff: 0.9, stiffEnd: 0.32, gravity: 0.38, drag: 0.44, hit: 0.025, calm: 0.75, cols: ['chest', 'hip', 'legL', 'legR', 'armL', 'armR'] });
  const q = P(0, 0.06); q.x = 0; q.z = K.torso.p(N - 0.02, 0, 0.03, K.torso.hi).z + 0.004; K.tl.solid(new THREE.SphereGeometry(0.017, 14, 10), 'chest', GOLD, { x: q.x, y: N - 0.012, z: q.z, sz: 0.6 });
}
const CAPE = {
  short: (K, c, t) => drape(K, c, t, 0.27, { back: 0.05 }),
  long: (K, c, t) => drape(K, c, t, K.neck - K.ankle - 0.12, { gap: 0.75, gapEnd: 1.9, back: 0.17, seg: 5, across: 6 }),
  hood(K, c, t) {
    drape(K, c, t, 0.42, { back: 0.08, seg: 4, gapEnd: 0.8 }); const N = K.neck, r = cloth(K.tl, c, t, { w: 200, h: 200, folds: 6, hem: 0 }), w = () => [['chest', 0.8], ['neck', 0.2]];
    K.tl.sheet({ P: (u, v) => { const a = lerp(0.62, TAU - 0.62, u), b = Math.max(0, -Math.cos(a)), t2 = v * PI, R = 0.074 + 0.03 * b + (0.02 + 0.055 * b) * Math.sin(t2), y = N + 0.028 + 0.024 * b - (0.03 + 0.12 * b) * v + 0.018 * Math.sin(t2); return V(Math.sin(a) * R * 1.12, y, Math.cos(a) * R - 0.014); }, nu: 28, nv: 10, region: r, weights: w, lining: t, thick: 0.01 });
  },
};
const ringOf = (K, y, e, n = 14) => { const out = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push(V(Math.sin(a) * (0.082 + e), y - 0.03 * (0.5 + 0.5 * Math.cos(a)), Math.cos(a) * (0.076 + e) - 0.008)); } return out; };
const neckW = () => [['chest', 0.8], ['neck', 0.2]];
const COLLAR = {
  fur(K, c) { fur(K.tl, furRegion(K.tl, light(c, 0.25), shade(c, 0.4)), ringOf(K, K.neck + 0.008, 0.014), 0.036, { closed: true, weights: neckW, nv: 40 }); },
  ruffle(K, c) { const r = cloth(K.tl, c, shade(c, 0.25), { w: 300, h: 80, folds: 0, hem: 0.16 }); for (const [y, w0, w1] of [[0.012, 0.0, 0.062], [0.026, -0.004, 0.044]]) K.tl.sheet({ P: (u, v) => { const a = u * TAU + PI, R = lerp(0.066 + w0, 0.078 + w1, v), f = Math.sin(u * TAU * 17) * v; return V(Math.sin(a) * R * 1.08, K.neck + y - 0.028 * (0.5 + 0.5 * Math.cos(a)) + 0.012 * f - 0.012 * v, Math.cos(a) * R - 0.01); }, nu: 102, nv: 4, closed: true, region: r, weights: neckW, lining: c, thick: 0.004 }); },
  high(K, c) { const r = cloth(K.tl, c, shade(c, 0.4), { w: 260, h: 90, folds: 0, hem: 0, draw: (p) => p.rect(-0.1, -0.1, 1.1, 0.14, light(c, 0.45)) }); K.tl.sheet({ P: (u, v) => { const a = lerp(0.42, TAU - 0.42, u), up = 1 - v, R = 0.074 + 0.024 * up; return V(Math.sin(a) * R * 1.06, K.neck - 0.022 + (0.062 + 0.03 * Math.max(0, -Math.cos(a))) * up, Math.cos(a) * R - 0.01); }, nu: 28, nv: 4, region: r, weights: neckW, lining: shade(c, 0.35), thick: 0.007 }); },
};

function hairKit(K, m, c, own, cape) {
  const tl = K.tl, ramp = c ? [shade(c, 0.42), c, light(c, 0.42)] : [own.shade, own.color, light(own.color, 0.42)], jaw = m.at.neck.y + 0.045, top_ = m.crown, H = top_ - jaw, hf = tl.field(HEAD, { lo: jaw - 0.02, hi: top_ - 0.01, nt: 24, from: /HAIR|Face/ }), Y = (k) => jaw + H * k;
  const strands = tl.region(200, 380, (p) => p.hair(ramp, { band: 0.3, seed: 7 })), plain = tl.region(160, 300, (p) => p.hair(ramp, { band: 2, seed: 11 }));
  // under every new hairstyle: a close cap at the back, so no gap can show where long strands were
  tl.sheet({ P: (u, v) => { const a = lerp(1.25, TAU - 1.25, u), y = lerp(Y(0.93), Y(0.16), v); return hf.p(y, a, -0.003); }, nu: 26, nv: 10, region: strands, weights: 'head', lining: ramp[0], thick: 0.004 });
  return { tl, K, m, hf, Y, H, nape: Math.max(m.nape, cape ? 0.205 : 0), ramp, strands, plain, tie: (p, r, col, turn) => tl.solid(new THREE.TorusGeometry(r, r * 0.42, 8, 18), 'head', col, { x: p.x, y: p.y, z: p.z, ...turn }) };
}
function lockOn(h, pts, w, o = {}) { lock(h.tl, o.region || h.strands, pts, w, { up: (v, q) => V(q.x, 0.05, q.z), nv: 12, root: 0.55, fat: 0.45, ...o }); }
/** A bundle of hair on spring bones, along `path`. */
function swing(h, path, w, tip = 0.6) {
  const n = path.length - 1, ch = h.tl.chain('head', path, { stiff: 1.0, stiffEnd: 0.4, gravity: 0.36, drag: 0.36, hit: 0.04, cols: ['chest', 'hip', 'armL', 'armR'] }), W = (p, u, v) => Tailor.along(ch, v * n);
  const side = path[1].clone().setY(0).normalize(); for (const [d, k, len] of [[0, 1, 1], [0.55, 0.72, 0.93], [-0.55, 0.72, 0.88]]) { const q = path.map((p, i) => p.clone().add(V(side.z * d * w * Math.min(1, i / 1.5), (1 - len) * (path[0].y - p.y), -side.x * d * w * Math.min(1, i / 1.5)))); lock(h.tl, h.plain, q, w * k, { up: () => side.lengthSq() ? side : V(0, 0, -1), nv: 26, nu: 10, flat: 0.72, root: tip, fat: 0.4, weights: W }); }
}
const CUT = {
  sweep(h) {
    CUT.bob(h);
    for (let i=0; i<8; i++) {
      const a=i*.075;
      lockOn(h,[h.hf.p(h.Y(.88),-.55+a,-.004),h.hf.p(h.Y(.82),.1+a,.023),
        h.hf.p(h.Y(.69),.7+a,.022),h.hf.p(h.Y(.49-i*.018),1.21+a,.009)],.022);
    }
  },
  lob(h) {
    for (let i=0; i<23; i++) {
      const a=lerp(1.22,TAU-1.22,i/22), side=a<PI?1:-1;
      const end=h.hf.p(h.Y(.12),a,.026);
      lockOn(h,[h.hf.p(h.Y(.88),a,-.01),h.hf.p(h.Y(.59),a,.016),
        h.hf.p(h.Y(.3),a+side*.13,.027),end,
        end.clone().add(V(side*.014,-.055-.013*Math.cos(i*2),.014))],.031);
    }
  },
  bob(h) { for (const [y0, y1, w, off, n] of [[0.86, 0.0, 0.034, 0.012, 15], [0.8, 0.09, 0.03, 0.02, 13]]) for (let i = 0; i < n; i++) { const a = lerp(1.12, TAU - 1.12, i / (n - 1)); lockOn(h, [h.hf.p(h.Y(y0), a, -0.008), h.hf.p(h.Y(0.55), a, off), h.hf.p(h.Y(0.24), a, off + 0.008), h.hf.p(h.Y(y1), a, off - 0.012, h.Y(0.12))], w); } },
  tail(h, t) { const p = h.hf.p(h.Y(0.72), PI, 0.012), y = p.y, z = p.z, d = h.K.neck; h.tie(p, 0.024, t, { rx: 0.5 }); swing(h, [p, V(0, y + 0.045, z - 0.055), V(0, y - 0.03, z - 0.12), V(0, lerp(y, d, 0.75), Math.min(z - 0.12, -h.nape - 0.03)), V(0, d - 0.12, Math.min(z - 0.11, -h.nape - 0.035)), V(0, d - 0.27, Math.min(z - 0.09, -h.nape - 0.04))], 0.05); },
  twins(h, t) { for (const s of [1, -1]) { const p = h.hf.p(h.Y(0.62), s * 2.05, 0.012), o = V(p.x, 0, p.z).normalize(), at = (r, y) => V(p.x + o.x * r, y, p.z + o.z * r), d = h.K.neck; h.tie(p, 0.021, t, { ry: Math.atan2(o.x, o.z) }); swing(h, [p, at(0.05, p.y + 0.03), at(0.09, p.y - 0.05), at(0.1, d - 0.02), at(0.105, d - 0.17), at(0.095, d - 0.34)], 0.046); } },
  buns(h, t) { for (const s of [1, -1]) { const p = h.hf.p(h.Y(0.84), s * 2.15, 0.02), o = p.clone().sub(V(0, h.Y(0.5), -0.01)).normalize(), q = p.clone().addScaledVector(o, 0.012); h.tl.solid(new THREE.SphereGeometry(0.043, 20, 14), 'head', h.plain, { x: q.x, y: q.y, z: q.z }); const up = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), o); for (const [r, k] of [[0.036, 0], [0.024, 0.026]]) { const M = new THREE.Matrix4().compose(q.clone().addScaledVector(o, k), up, V(1, 1, 1)); h.tl.solid(new THREE.TorusGeometry(r, 0.0125, 8, 24), 'head', h.plain, M); } h.tl.solid(new THREE.TorusGeometry(0.04, 0.006, 8, 24), 'head', t, new THREE.Matrix4().compose(q.clone().addScaledVector(o, -0.026), up, V(1, 1, 1))); lockOn(h, [p, p.clone().add(V(s * 0.03, -0.06, -0.012)), p.clone().add(V(s * 0.022, -0.13, -0.01))], 0.011, { region: h.plain }); } },
  long(h) {
    const d = h.K.neck, a0 = 1.42, base = h.Y(0.2), N = 11, P = (u, v) => { const a = lerp(a0, TAU - a0, u), jag = 0.05 * Math.abs(Math.sin(u * PI * N)), y = lerp(h.Y(0.95), d - 0.36 - jag, v), b = h.hf.p(y, a, lerp(-0.012, 0.014, smooth(0, 0.16, v)) + 0.012 * v, Math.max(y, base)), k = 1 - smooth(d + 0.01, base, y); b.x = lerp(b.x, Math.sin(a) * 0.118, k); b.z = lerp(b.z, Math.cos(a) * 0.09 + 0.09 - h.nape - 0.02 * v, k); const w = 0.007 * Math.sin(u * TAU * N); return b.add(V(Math.sin(a) * w, 0, Math.cos(a) * w)); };
    hang(h.tl, 'head', P, { across: 6, seg: 5, nu: 66, nv: 22, region: h.tl.region(520, 400, (p) => p.hair(h.ramp, { band: 0.16, seed: 9, n: 60 })), lining: h.ramp[0], v0: 0.4, stiff: 1.1, stiffEnd: 0.42, gravity: 0.35, drag: 0.4, hit: 0.03, calm: 0.75, cols: ['chest', 'hip', 'armL', 'armR'] });
  },
  braid(h, t) {
    const p = h.hf.p(h.Y(0.2), PI, 0.008), d = h.K.neck, N = h.nape + 0.022, path = [p, V(0, d + 0.01, -N), V(0, d - 0.13, -N - 0.012), V(0, d - 0.26, -N - 0.025), V(0, d - 0.38, -N - 0.035), V(0, d - 0.48, -N - 0.04)], n = path.length - 1, c = new THREE.CatmullRomCurve3(path, false, 'centripetal'), ch = h.tl.chain('head', path, { stiff: 0.9, stiffEnd: 0.35, gravity: 0.4, drag: 0.36, hit: 0.045, cols: ['chest', 'hip'] }), W = (v) => Tailor.along(ch, v * n);
    for (let i = 0; i < 3; i++) { const Q = []; for (let k = 0; k <= 40; k++) { const v = k / 40 * 0.93, a = (v * 4.6 + i / 3) * TAU, w = lerp(1, 0.6, smooth(0.5, 1, v)); Q.push(c.getPoint(v).add(V(Math.sin(a) * 0.026 * w, 0, Math.sin(a * 2) * 0.012 * w))); } h.tl.sheet({ P: tube(Q, (v) => { const w = lerp(1, 0.6, smooth(0.5, 1, v)); return [0.025 * w, 0.02 * w]; }, { up: V(0, 0, -1) }), nu: 8, nv: 46, closed: true, region: h.plain, weights: (q, u, v) => W(v * 0.93) }); }
    const e = c.getPoint(0.93); h.tl.solid(new THREE.CylinderGeometry(0.018, 0.02, 0.028, 14), () => W(0.93), t, { x: e.x, y: e.y, z: e.z }); lock(h.tl, h.plain, [e, e.clone().add(V(0.004, -0.06, -0.006)), e.clone().add(V(-0.004, -0.13, 0))], 0.028, { up: V(0, 0, 1), flat: 0.7, root: 0.5, fat: 0.3, weights: () => W(1) });
    for (let i = 0; i < 7; i++) { const a = lerp(1.45, TAU - 1.45, i / 6); lockOn(h, [h.hf.p(h.Y(0.8), a, -0.006), h.hf.p(h.Y(0.5), lerp(a, PI, 0.2), 0.008), h.hf.p(h.Y(0.28), lerp(a, PI, 0.7), 0.008), p], 0.03); }
  },
};

/** What has to make room for this look. */
export function roomFor(look, id) {
  if (look.design) return roomForDesign(unpack(look.design), measured.get(id)); const out = []; if (look.cut) out.push('tails'); if (look.cape) out.push('cape'); if (look.cape || look.coat) out.push('capelet'); if (look.lower || look.coat === 'long' || look.coat === 'robe') out.push('skirt'); return out;
}
export const shapeKey = (look) => (look && look.design ? look.design : '') + PARTS.map((p) => (look && look[p]) || '').join() + (PARTS.some((p) => look && look[p]) ? ['hair', 'main', 'trim', 'legs', 'shoes', 'scarf'].map((f) => look[f] || '').join() : '');

/** Sew the shapes of `look` for this body. Throws nothing: a piece that cannot be made is left out, and its room is not made. */
export function sew(sk, look, own) {
  const design = look.design ? unpack(look.design) : null;
  if (!design && !PARTS.some((p) => look[p])) { makeRoom(sk, []); return null; }
  const src = getSkin(sk.id), m = measure(sk.id); if (!m || !src) return null;
  const L = src.lib, springs = L.VRMSpringBoneManager ? new L.VRMSpringBoneManager() : null, col = (f) => (look[f] ? PALETTE[look[f]] : own[f] || own.main), before = new Set(), rims = sk.mtoon.length; let mesh = null; const failed = new Set();
  const stand = { ...sk, materials: { ...src.materials }, vrm: { springBoneManager: springs }, _still: null };
  sk.group.traverse((o) => before.add(o));
  inRest(sk, src, () => {
    const K = kitOf(stand, m, design ? 5 : PARTS.filter((p) => look[p]).length), piece = (part, f) => { try { f(); } catch (err) { failed.add(part); console.warn('[wardrobe] ' + part + ' could not be made for ' + sk.id + ':', err); } }, trim = col('trim');
    if (design) cutDesign(K, m, design, own, piece); else {
    if (look.cut) piece('cut', () => CUT[look.cut](hairKit(K, m, look.hair && PALETTE[look.hair], own.hair, look.cape), look.trim ? trim : own.main));
    if (look.lower && look.coat !== 'long' && look.coat !== 'robe') piece('lower', () => LOWER[look.lower](K, col('legs'), trim)); else if (look.lower === 'wide') piece('lower', () => LOWER.wide(K, col('legs'), trim));
    if (look.coat) piece('coat', () => COAT[look.coat](K, col('main'), trim));
    if (look.sleeve === 'cuff' && look.coat) piece('sleeve', () => COATSLEEVE[look.coat](K, col('main'), trim)); if (look.sleeve) piece('sleeve', () => SLEEVE[look.sleeve](K, col('main'), trim)); else if (look.coat) piece('coat', () => COATSLEEVE[look.coat](K, col('main'), trim));
    if (look.boot) piece('boot', () => BOOT[look.boot](K, col('shoes'), trim, roomFor(look).includes('skirt') && look.lower !== 'wide'));
    if (look.cape) piece('cape', () => CAPE[look.cape](K, col('scarf'), trim));
    if (look.collar) piece('collar', () => COLLAR[look.collar](K, trim));
    }
    if (K.tl.pos.length) mesh = K.tl.build({ name: NAME, line: 0.0015 });
  });
  const mine = []; sk.group.traverse((o) => { if (!before.has(o)) mine.push(o); }); for (const o of mine) o.name = NAME;
  const kept = {}; for (const p of PARTS) if (look[p] && !failed.has(p)) kept[p] = look[p]; makeRoom(sk, design ? roomFor(look, sk.id).filter((k) => !failed.has({ tails: 'hair', skirt: 'legs', cuff: 'boots', cape: 'cape', capelet: 'body', pin: 'body' }[k])) : roomFor(kept));
  if (springs) springs.reset();                              // sewn at the world's origin: start hanging from where the body really is
  const vrm = sk.vrm, was = vrm.update; let on = true; if (springs) vrm.update = function (dt) { const r = was.apply(this, arguments); if (on) { try { springs.update(dt); } catch (err) { on = false; console.warn('[wardrobe] new cloth stays still:', err); } } return r; }; const now = vrm.update, man = vrm.springBoneManager, reset = man && man.reset; if (man && springs) man.reset = function () { const r = reset.apply(this, arguments); if (on) springs.reset(); return r; };
  return { mesh, dispose() {
    on = false; if (springs) { if (vrm.update === now) vrm.update = was; if (man) man.reset = reset; }
    if (mesh) { const [a, b] = mesh.material; a.map.dispose(); a.dispose(); b.dispose(); mesh.geometry.dispose(); mesh.skeleton.dispose(); if (rims < sk.mtoon.length) { const i = sk.mtoon.findIndex((e) => e.mat === a); if (i >= 0) sk.mtoon.splice(i, 1); } }
    for (const o of mine) o.removeFromParent(); makeRoom(sk, []);
  } };
}
// for designcut.js, which cuts whole designs with the same tools
export { kitOf, skirt, sleeves, top, band, boots, inside, around, ringOf, neckW, lockOn, swing };
