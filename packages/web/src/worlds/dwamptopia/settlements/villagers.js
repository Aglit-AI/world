// =============================================================================
// Lumenreach — anime/villagers.js
// FOLK and model data feed both the moving stand and the native wardrobe.
// Authored palette, proportions, hair and clothing travel together.
//
//   buildVillager(npcId, model) -> Humanoid (same object API as player.buildHumanoid), or null before the builder is ready
//
// A villager wears the plain figure until the dressed body is ready: an empty village on a slow computer is worse than a simple one.
// Everything is measured from the skeleton (marks), so a design fits any of the bases.
// =============================================================================
import * as THREE from 'three';
import { specialBody, roadFigure } from '../../../characters/roadfriends.js';
import { softBrows } from '../../../characters/look/faces.js';
import { G } from '../../../core.js';
import { compactGraphics, busyFrames } from '../../../rendering/quality/index.js';
import { createVrmHero, registerCostume, takeOff } from '../../../characters/vrmhero.js';
import { giveStand, releaseStand, useMaker, prepareStands } from '../../../characters/line/stand.js';
import { drop } from '../../../characters/line/line.js';
import { lookAround } from '../../../characters/line/check.js';
import { Tailor, V, INK, TORSO, NECK, HEAD, ARM, HAND, LEG, FOOT, mix, shade, light, lerp, clamp, smooth, tube, paintByPlace, cutHair } from '../../../characters/garments.js';
import { headSize, celLook, hairLine, drawEyes, lashes, face, blush, mood, lock, torsoMap, colliders, hang, belt, boots, block, normal, scarfTail, furRegion, fur, lampMark } from '../../../characters/costumes.js';

const PI = Math.PI, TAU = PI * 2, CREAM = '#fff3dc', GOLD = '#e0ad48', at = (b) => new THREE.Vector3().setFromMatrixPosition(b.matrixWorld);
// bases: F grown woman, M grown man, G slight figure (its own cloth is hidden, everything is cut from the body)
const BASE = { F: { file: 'maren.vrm', tall: 1.74 }, M: { file: 'tock.vrm', tall: 1.66 }, G: { file: 'niv.vrm', tall: 1.6 }, S: { file: 'sorrel.vrm', tall: 1.58 } };

// ---- wardrobe ----------------------------------------------------------------------------------------------------------
// top / sleeve / low: garment colours. lower: robe | skirt | coat | none (trousers show). len: hem height, 0 floor .. 1 waist.
const FOLK = {
  doctor: { base: 'F', head: 1.04, hair: 'bun', lower: 'coat', len: 0.32, sleeve: 'cuffed', front: 'buttons', glasses: '#364560', collar: 1 },
  elder_wick: { base: 'F', head: 1.2, hair: 'bun', lower: 'robe', len: 0.07, sleeve: 'wide', cape: 0.34, front: 'sash', motif: 'star', glasses: '#4a3a5a', old: 1, eye: 0.8, collar: 1 },
  pella: { base: 'F', head: 1.12, hair: 'lowbun', lower: 'skirt', len: 0.22, sleeve: 'rolled', apron: CREAM, kerchief: '#fff6e6', front: 'buttons', motif: 'berry', round: 0.014, cheeks: 0.8 },
  brannoc: { base: 'M', head: 1.03, hair: 'short', lower: 'none', sleeve: 'rolled', shirt: '#d8cdbb', apron: '#7a4e38', bigArms: 1.16, beard: 'full', front: 'open', brows: 1 },
  orrin: { base: 'M', head: 1.16, hair: 'long', lower: 'robe', len: 0.06, sleeve: 'wide', hat: 'wide', front: 'sash', motif: 'star', cape: 0.8, collar: 1 },
  juno: { base: 'F', head: 1.2, hair: 'pony', lower: 'skirt', len: 0.42, sleeve: 'puff', front: 'buttons', motif: 'moth', bow: 1, cheeks: 0.7, legs: '#fff6e6', eye: 1.06 },
  ilse: { base: 'F', head: 1.06, hair: 'highpony', lower: 'coat', len: 0.34, sleeve: 'cuffed', front: 'officer', motif: 'lamp', cape: 0.55, eyepatch: 1, collar: 1, pauldron: 1, legs: '#3a3a52' },
  fenwick: { base: 'M', head: 1.12, hair: 'short', lower: 'none', sleeve: 'rolled', shirt: '#efe2c4', front: 'open', hat: 'straw', beard: 'moustache', round: 0.02, old: 1, eye: 0.85 },
  brindle: { base: 'S', head: 1.18, hair: 'bob', lower: 'coat', len: 0.36, sleeve: 'cuffed', front: 'buttons', motif: 'coin', hat: 'trader', scarf: 1, pack: 1, legs: '#6b4a3a' },
  hesper: { base: 'M', head: 1.14, hair: 'short', lower: 'coat', len: 0.12, sleeve: 'wide', front: 'sash', motif: 'snow', hood: 1, beard: 'long', old: 1, eye: 0.85, furred: 1 },
};
/** More townsfolk from other files (folk/looks.js). Extra fields: hair 'own' (the base's hair goes, more() makes it), shape (reshape in vrmhero.js), more(kit): pieces of their own. */
export function registerFolk(id, entry) { FOLK[id] = entry; }
// Reuse a costume and face seed, never the actor or its interaction ID.
export function aliasFolk(id, source) {
  if (!FOLK[source]) return false;
  FOLK[id] = {...FOLK[source], appearanceKey: source};
  return true;
}
const idOf = (sk) => (sk.id.startsWith('npc:') ? sk.id.slice(4) : null);

// =============================================================================
// THE CUT
// =============================================================================
function motif(p, kind, x, y, r, c1, c2) {
  const c = p.c; c.save(); c.translate(p.X(x), p.Y(y)); c.fillStyle = c1; c.strokeStyle = c1; c.lineCap = 'round'; c.lineWidth = r * 0.16;
  const poly = (n, a, b) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const q = i % 2 ? b : a, t = i / n * PI; c.lineTo(Math.sin(t) * q, -Math.cos(t) * q); } c.closePath(); c.fill(); }, disc = (X, Y, q, f) => { c.fillStyle = f; c.beginPath(); c.arc(X, Y, q, 0, TAU); c.fill(); };
  if (typeof kind === 'function') kind(c, r, c1, c2);
  else if (kind === 'star') { poly(4, r, r * 0.3); disc(r * 0.75, -r * 0.7, r * 0.13, c2); disc(-r * 0.7, r * 0.72, r * 0.1, c2); }
  else if (kind === 'berry') { for (const [a, b] of [[-0.4, 0.2], [0.4, 0.2], [0, 0.6]]) disc(a * r, b * r, r * 0.36, c1); c.fillStyle = c2; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * 0.4, -r * 0.4, r * 0.42, r * 0.2, s * -0.6, 0, TAU); c.fill(); } }
  else if (kind === 'moth') { for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * 0.45, -r * 0.2, r * 0.5, r * 0.34, s * -0.5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(s * r * 0.34, r * 0.35, r * 0.32, r * 0.24, s * 0.5, 0, TAU); c.fill(); } disc(0, 0, r * 0.16, c2); }
  else if (kind === 'coin') { disc(0, 0, r * 0.8, c1); disc(0, 0, r * 0.52, c2); c.fillStyle = c1; c.fillRect(-r * 0.16, -r * 0.16, r * 0.32, r * 0.32); }
  else if (kind === 'snow') { for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); c.moveTo(-r * 0.25, -r * 0.8); c.lineTo(0, -r * 0.55); c.lineTo(r * 0.25, -r * 0.8); c.stroke(); c.restore(); } }
  c.restore(); if (kind === 'lamp') lampMark(p, x, y, r, c1, c2, INK);
}
/** Skeleton landmarks in metres (T-pose), after the head has its size. */
function marks(sk) {
  const b = sk.bones, y = (n) => at(b[n]).y, L = { hip: y('hips'), spine: y('spine'), chest: y('chest'), up: y('upperChest'), neck: y('neck'), head: y('head'), ax: at(b.leftUpperArm).x, ex: at(b.leftLowerArm).x, wx: at(b.leftHand).x, arm: y('leftLowerArm'), knee: y('leftLowerLeg'), ankle: y('leftFoot') };
  L.waist = lerp(L.spine, L.chest, 0.36); L.top = L.neck - 0.026; L.k = (L.neck - L.ankle) / 1.25; return L;
}
/** Surface of the face: front z at (x, y), chin, eyes, crown of the hair. */
function headMarks(sk, tl) {
  const f = tl.src.find((s) => /Face_00_SKIN/.test(s.name)), P = f.P, n = f.C.length, eye = at(sk.bones.leftEye || sk.bones.head); let top = 0; for (const s of tl.src) if (/HAIR|Face/.test(s.name)) for (let i = 1; i < s.P.length; i += 3) top = Math.max(top, s.P[i]);
  const z = (x, y) => { let best = 1e9, r = 0; for (let i = 0; i < n; i++) { const d = Math.hypot(P[i * 3] - x, P[i * 3 + 1] - y) - Math.max(0, P[i * 3 + 2]) * 0.05; if (d < best) { best = d; r = P[i * 3 + 2]; } } return r; };
  let chin = 9; for (let i = 0; i < n; i++) if (Math.abs(P[i * 3]) < 0.012 && P[i * 3 + 2] > eye.z - 0.03) chin = Math.min(chin, P[i * 3 + 1]);
  let jaw = 0; for (let i = 0; i < n; i++) if (Math.abs(P[i * 3 + 1] - lerp(chin, eye.y, 0.45)) < 0.01) jaw = Math.max(jaw, P[i * 3]);
  const ir = tl.src.find((s) => /EyeIris/.test(s.name)); if (ir) { let a = 9, b = 0; for (let i = 0; i < ir.P.length; i += 3) if (ir.P[i] > 0) { a = Math.min(a, ir.P[i]); b = Math.max(b, ir.P[i]); } if (b > a) eye.x = (a + b) / 2; }
  return { eye, top, chin, jaw, z, s: eye.y - chin, on: (x, y, e = 0) => V(x, y, z(x, y) + e) };
}
/** A beard, or only a moustache, drawn on the face: it follows the jaw and the lip exactly, so it never looks stuck on. */
function drawBeard(g, W, H, color, dark, lip) {
  const X = (u) => (0.5 + u) * W, Y = (v) => v * H, c = document.createElement('canvas'); c.width = W; c.height = H; const b = c.getContext('2d');
  b.beginPath(); if (lip) { b.moveTo(X(-0.2), Y(0.738)); b.quadraticCurveTo(X(-0.13), Y(0.75), X(-0.09), Y(0.716)); b.quadraticCurveTo(X(-0.04), Y(0.698), X(0), Y(0.716)); b.quadraticCurveTo(X(0.04), Y(0.698), X(0.09), Y(0.716)); b.quadraticCurveTo(X(0.13), Y(0.75), X(0.2), Y(0.738)); b.quadraticCurveTo(X(0.13), Y(0.79), X(0.07), Y(0.757)); b.quadraticCurveTo(X(0.03), Y(0.744), X(0), Y(0.746)); b.quadraticCurveTo(X(-0.03), Y(0.744), X(-0.07), Y(0.757)); b.quadraticCurveTo(X(-0.13), Y(0.79), X(-0.2), Y(0.738)); }
  else { b.moveTo(X(-0.5), Y(0.56)); b.lineTo(X(-0.395), Y(0.56)); b.quadraticCurveTo(X(-0.36), Y(0.71), X(-0.25), Y(0.775)); b.quadraticCurveTo(X(-0.17), Y(0.8), X(-0.135), Y(0.762)); b.quadraticCurveTo(X(-0.09), Y(0.715), X(0), Y(0.728)); b.quadraticCurveTo(X(0.09), Y(0.715), X(0.135), Y(0.762)); b.quadraticCurveTo(X(0.17), Y(0.8), X(0.25), Y(0.775)); b.quadraticCurveTo(X(0.36), Y(0.71), X(0.395), Y(0.56)); b.lineTo(X(0.5), Y(0.56)); b.lineTo(X(0.5), H); b.lineTo(X(-0.5), H); } b.closePath();
  const q = b.createLinearGradient(0, Y(0.56), 0, Y(0.95)); q.addColorStop(0, mix(color, dark, 0.2)); q.addColorStop(0.5, mix(color, dark, 0.45)); q.addColorStop(1, mix(color, dark, 0.9)); b.fillStyle = q; b.fill(); b.strokeStyle = mix(dark, INK, 0.25); b.lineWidth = W * (lip ? 0.005 : 0.003); b.globalAlpha = 0.6; b.stroke(); b.globalAlpha = 1;
  b.save(); b.clip(); b.lineCap = 'round'; for (let i = 0; i < 90; i++) { const u = (i / 89 - 0.5) * 0.9, v = 0.6 + ((i * 37) % 90) / 90 * 0.34; b.strokeStyle = i % 2 ? light(color, 0.22) : dark; b.globalAlpha = 0.4; b.lineWidth = W * 0.003; b.beginPath(); b.moveTo(X(u), Y(v)); b.quadraticCurveTo(X(u * 0.97), Y(v + 0.025), X(u * 0.9), Y(v + 0.05)); b.stroke(); } b.restore();
  if (!lip) { b.globalCompositeOperation = 'destination-out'; b.beginPath(); b.ellipse(X(0), Y(0.76), W * 0.098, H * 0.02, 0, 0, TAU); b.fill(); }      // the mouth stays free
  g.drawImage(c, 0, 0);
}
/** Multiply the pale base skin towards the villager's own colour (before anything is painted on it). */
async function skinTone(sk, col) {
  const want = new THREE.Color(col).convertLinearToSRGB(); let k = null;
  for (const n of ['Face_00_SKIN', 'Body']) {
    const c = sk.canvas(n), g = c.ctx; if (!k) { const d = g.getImageData(c.w * 0.45, c.h * 0.56, c.w * 0.1, c.h * 0.04).data, s = [0, 0, 0]; let q = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 180) { q++; for (let j = 0; j < 3; j++) s[j] += d[i + j]; } if (!q) return; k = [want.r, want.g, want.b].map((v, j) => Math.round(255 * clamp(v * 255 / (s[j] / q), 0.3, 1))); }
    for (const m in sk.materials) if (m.includes(n)) for (const q of sk.materials[m].mats) if (q.color) q.color.set('#ffffff');
    g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${k})`; g.fillRect(0, 0, c.w, c.h); g.restore(); c.commit();
  }
}
async function dressFolk(sk) {
  const id = idOf(sk), F = id && FOLK[id]; if (!F) return;
  const m = sk.h.model, o = m.outfit, H = m.hair, TOP = o.top, TRIM = o.trim, LOW = o.bottom, BOOT = o.boots, ACC = o.accent, SKIN = m.skin, SHIRT = F.shirt || TOP, bare = F.sleeve === 'rolled', cutG = F.base === 'G' || F.base === 'S';
  await skinTone(sk, SKIN);
  // hair first: everything that hangs is taken off, our own locks are added below
  const at0 = at(sk.bones.head).y, k0 = sk.h.height / 1.6;
  if (F.base === 'F') cutHair(sk, /HAIR_01/, (b) => (b.y0 < at0 - 0.13 && b.z1 < 0.062) || Math.max(-b.x0, b.x1) > 0.135);
  if (F.base === 'G') cutHair(sk, /HAIR_01/, (b) => (b.x0 > 0.035 && b.x1 > 0.115 && b.y1 > 1.512) || (b.z0 < -0.06 && b.y0 < 1.23));
  if (F.hood || F.hat === 'straw') cutHair(sk, /HAIR_0/, (b) => b.y1 > at0 + 0.2 * k0 && b.z1 > 0.02);
  if (F.hair === 'own') sk.hide(/_HAIR_0/);
  headSize(sk, F.head); if (F.bigArms) for (const n of ['leftUpperArm', 'rightUpperArm']) sk.bones[n].scale.setScalar(F.bigArms);
  sk.group.updateMatrixWorld(true); sk.hide(/AccessoryNeck|HAIR_03/); if (cutG) sk.hide(/Tops/); if (F.lower !== 'none' || F.base === 'F') sk.hide(/Bottoms/);
  const ramp = [mix(H.shade, INK, 0.15), H.color, light(H.color, 0.5)], ALL = cutG ? /Body/ : /Body|Tops/, SRC = cutG ? /Body/ : /Tops/, legCol = F.legs || (F.lower === 'robe' ? shade(LOW, 0.2) : LOW);
  sk.tint(/HAIR/, ramp, 1);
  const tl = new Tailor(sk, { size: 2048, tall: 1024 }), L = marks(sk), k = L.k; await tl.rest();
  if (!cutG) await paintByPlace(tl, /Tops/, () => SHIRT, 0.3);
  const glove = o.gloves !== SKIN && !bare, bt = F.base === 'G' ? L.knee - 0.17 * k : L.knee - 0.07 * k;
  await paintByPlace(tl, /Body/, (x, y, z, part) => { if (part & (HAND | ARM)) { const X = Math.abs(x); if (bare) return X < lerp(L.ex, L.wx, 0.12) ? SHIRT : null; return X > L.wx - 0.012 ? (glove ? o.gloves : null) : SHIRT; } if (part & HEAD || y > L.top) return null; return y > L.waist - 0.02 ? SHIRT : y < bt - 0.012 ? BOOT : legCol; });
  if (F.lower === 'none') sk.tint(/Bottoms/, [shade(LOW, 0.45), LOW, light(LOW, 0.2)], 1); await tl.rest();
  const fT = tl.field(TORSO, { lo: L.hip + 0.012, hi: L.top, from: ALL }); await tl.rest(); const hm = headMarks(sk, tl), hf = tl.field(HEAD, { lo: L.head - 0.03, hi: hm.top - 0.035, nt: 24, from: /HAIR|Face/ }); colliders(tl, sk); await tl.rest();
  const e0 = 0.011 + (F.round || 0), D = shade(TOP, 0.38), Lt = light(TOP, 0.2), dom = [-3.5, 3.5, L.top + 0.03, L.waist - 0.05], Yb = (t) => lerp(dom[2], dom[3], t);

  // ---- bodice
  const openW = F.front === 'open' ? (y) => 0.034 + 0.05 * smooth(L.chest, L.top, y) : null, vee = (x, y, z) => (z > 0 ? L.top - 0.008 - Math.max(0, 0.055 - Math.abs(x)) * (F.collar ? 0.4 : 1.1) - y : L.top + 0.002 - y);
  const rJ = tl.region(700, 330, (p) => {
    p.grad(F.fabric??[[0, light(TOP, 0.14)], [0.6, TOP], [1, shade(TOP, 0.12)]]); for (const s of [-1, 1]) { p.folds(4, D, { seed: 4 + s, from: s < 0 ? 0.08 : 0.62, to: s < 0 ? 0.38 : 0.92, top: 0.45, len: 0.5, wid: 0.018, slant: -s * 0.2, lip: Lt }); p.line([[s * 1.5, Yb(0.05)], [s * 1.55, Yb(1)]], shade(TOP, 0.5), 3); }
    if (F.front === 'sash') { p.poly([[-0.34, Yb(0)], [0.34, Yb(0)], [0.2, Yb(1)], [-0.2, Yb(1)]], TRIM); for (const s of [-1, 1]) p.line([[s * 0.34, Yb(0)], [s * 0.2, Yb(1)]], INK, 3, false); for (let i = 0; i < 3; i++) motif(p, F.motif, 0, Yb(0.3 + i * 0.24), 15, TOP, ACC); }
    if (F.front === 'buttons') { p.line([[0, Yb(0)], [0, Yb(1)]], shade(TOP, 0.5), 3, false); for (const s of [-1, 1]) p.line([[s * 0.24, Yb(0)], [s * 0.2, Yb(1)]], TRIM, 9, false); }
    if (F.front === 'officer') { p.poly([[-0.62, Yb(0)], [0.62, Yb(0)], [0.36, Yb(1)], [-0.36, Yb(1)]], ACC); for (const s of [-1, 1]) p.line([[s * 0.62, Yb(0)], [s * 0.36, Yb(1)]], INK, 13, false), p.line([[s * 0.62, Yb(0)], [s * 0.36, Yb(1)]], TRIM, 8, false); }
  }, dom);
  tl.shell({ from: SRC, parts: TORSO | ARM | NECK, relax: 12, thick: 0.007, lining: shade(TOP, 0.4), cut: [(p) => vee(p.x, p.y, p.z), (p) => p.y - (L.waist - 0.03 - (F.lower === 'none' ? 0.07 : 0)), (p) => L.ax + 0.02 - Math.abs(p.x), ...(openW ? [(p) => (p.z > 0 ? Math.abs(p.x) - openW(p.y) : 1)] : [])],
    ease: (p) => e0 + (F.round ? 0.022 * smooth(-0.02, 0.07, p.z) * smooth(L.up, L.waist, p.y) : 0), charts: [{ region: rJ, map: torsoMap(0.005), wrap: TAU, place: (x, y, z) => { const d = Math.min(vee(x, y, z), openW && z > 0 ? Math.abs(x) - openW(y) : 1); return d < 0.01 ? TRIM : d < 0.013 ? INK : null; } }] });
  await tl.rest();
  const spineW = (q) => normal(tl._near(q, TORSO));
  if (F.front === 'buttons' || F.front === 'officer') for (let i = 0; i < 4; i++) for (const s of F.front === 'officer' ? [-1, 1] : [0]) { const y = lerp(L.top - 0.055, L.waist + 0.04, i / 3), p = fT.p(y, s * 0.34, e0 + 0.004 + (F.round ? 0.02 * (i / 3) : 0)); tl.solid(new THREE.SphereGeometry(0.0085 * k, 8, 6), spineW, F.front === 'officer' ? GOLD : ACC, { x: p.x, y, z: p.z, sz: 0.6 }); }

  // ---- sleeves
  const sc = F.front === 'open' ? SHIRT : TOP, SD = shade(sc, 0.36);
  const rS = tl.region(340, 300, (p) => { p.grad(F.fabric??[[0, light(sc, 0.1)], [0.8, sc], [1, shade(sc, 0.1)]]); p.folds(6, SD, { seed: 9, top: 0.36, len: 0.22, wid: 0.07, slant: 0.9, lip: light(sc, 0.2) }); p.folds(5, SD, { seed: 21, top: 0.68, len: 0.22, wid: 0.07, slant: -0.8 }); if (F.sleeve !== 'rolled') { p.rect(0, 0.9, 1, 1.1, TRIM); p.line([[0, 0.895], [1, 0.895]], INK, 4, false); if (F.motif) for (let i = 0; i < 5; i++) motif(p, F.motif, (i + 0.5) / 5, 0.95, 9, TOP, ACC); } });
  const end = { wide: L.wx - 0.03 * k, cuffed: L.wx - 0.035 * k, puff: lerp(L.ax, L.ex, 0.62), rolled: L.ex + 0.03 * k }[F.sleeve];
  const slack = { wide: (v) => 0.012 + 0.046 * smooth(0.25, 1, v), cuffed: (v) => 0.012 + 0.01 * v, puff: (v) => 0.006 + 0.032 * Math.pow(Math.sin(clamp(v, 0, 1) * PI * 0.92 + 0.14), 0.8), rolled: (v) => 0.012 + 0.014 * smooth(0.3, 1, v) }[F.sleeve];
  for (const s of [1, -1]) {
    const fa = tl.field(ARM, { axis: 'x', lo: L.ax + 0.02, hi: L.wx, nt: 18, side: s, from: ALL, blur: 3 }), x0 = L.ax - 0.004;
    tl.sheet({ P: (u, v) => { const x = lerp(x0, end, v), q = fa.p(x, u * TAU, slack(v), Math.max(L.ax + 0.05, x)); if (F.sleeve === 'wide') q.y -= 0.03 * k * smooth(0.4, 1, v) * (0.5 - 0.5 * Math.sin(u * TAU)); return q; }, nu: 22, nv: 14, closed: true, region: rS, parts: ARM | TORSO, from: ALL, half: s, lining: shade(sc, 0.3), flip: s < 0 });
    if (F.sleeve === 'rolled') tl.sheet({ P: (u, v) => fa.p(lerp(end - 0.022 * k, end + 0.012 * k, v), u * TAU, slack(1) + 0.007), nu: 20, nv: 3, closed: true, region: tl.swatch(light(sc, 0.12)), parts: ARM, from: /Body/, half: s, lining: SD, flip: s < 0 });
    if (F.furred) { const pts = []; for (let i = 0; i < 9; i++) pts.push(fa.p(end, i / 9 * TAU, slack(1) + 0.004).add(V(0, -0.012, 0))); fur(tl, furRegion(tl, TRIM, TOP), pts, 0.015 * k, { closed: true, up: V(s, 0, 0), nv: 20, nu: 7, parts: ARM, from: /Body/, half: s }); }
  }
  await tl.rest();

  // ---- lower half
  const eW = e0 + (F.round ? 0.02 : 0.002);
  if (F.lower !== 'none') {
    const main = F.lower === 'skirt' && o.skirt && F.apron ? TOP : F.lower === 'robe' || F.lower === 'coat' ? TOP : LOW, SM = shade(main, 0.38), a0 = F.lower === 'coat' ? 0.3 : 0, closed = !a0, y1 = lerp(L.ankle * 0.4, L.waist, F.len), fl = { robe: 0.15, skirt: 0.17, coat: 0.11 }[F.lower] * k;
    const rK = tl.region(900, 300, (p) => { p.grad(F.fabric??[[0, main], [0.7, main], [1, shade(main, 0.12)]]); p.folds(18, SM, { seed: 31, top: 0, len: 0.8, wid: 0.012, lip: light(main, 0.2) }); p.band(0.9, 1.02, TRIM, INK, 4); p.line([[0, 0.865], [1, 0.865]], ACC, 4, false); if (F.motif) for (let i = 0; i < 14; i++) motif(p, F.motif, (i + 0.5) / 14, 0.77, i % 2 ? 13 : 19, i % 2 ? ACC : TRIM, main); if (a0) for (const x of [0.01, 0.99]) p.line([[x, 0], [x, 1]], TRIM, 20, false); if (F.front === 'sash' && !a0) for (const x of [0, 1]) p.rect(x - 0.05, 0, x + 0.05, 1, TRIM); });
    const n = closed ? 10 : 8;
    hang(tl, 'hips', (u, v) => { const a = lerp(a0, TAU - a0, u), y = lerp(L.waist - 0.006, y1, v), b = fT.p(Math.max(y, L.waist - 0.03), a, eW), w = 1 + 0.08 * Math.sin(u * TAU * 8) * smooth(0.25, 1, v); b.y = y; return b.add(V(Math.sin(a) * 0.85, 0, Math.cos(a)).multiplyScalar((0.04 * k * smooth(0, 0.22, v) + fl * v) * w)); }, { across: n, seg: 3, closed, nu: 48, nv: 11, region: rK, lining: shade(main, 0.35), stiff: 1.6, stiffEnd: 0.8, gravity: 0.28, drag: 0.5, hit: 0.03, blend: 0.12 }); await tl.rest();
  }
  if (F.apron) {
    const A = F.apron, dark = F.base === 'M', len = dark ? lerp(L.knee + 0.02, L.waist, F.apronUp || 0) : lerp(L.ankle, L.waist, 0.36), wd = dark ? 0.95 : 0.72;
    const rA = tl.region(260, 330, (p) => { p.grad([[0, A], [1, light(A, 0.1)]]); p.folds(5, shade(A, 0.3), { seed: 3, top: 0, len: 0.8, wid: 0.05 }); for (const q of [[[0.03, 0], [0.03, 0.97], [0.97, 0.97], [0.97, 0]]]) p.line(q, dark ? shade(A, 0.4) : TOP, 9, false); if (dark) { p.rect(0.3, 0.2, 0.7, 0.46, light(A, 0.12)); p.line([[0.3, 0.2], [0.3, 0.46], [0.7, 0.46], [0.7, 0.2]], shade(A, 0.5), 4, false, [8, 6]); if (F.apronUp) motif(p, F.motif, 0.5, 0.34, 26, ACC, ACC); } else for (let i = 0; i < 4; i++) motif(p, F.motif, 0.2 + i * 0.2, 0.86, 17, '#d8543e', '#5a9a4a'); });
    hang(tl, 'hips', (u, v) => { const a = lerp(-wd, wd, u), y = lerp(L.waist, len, v), b = fT.p(Math.max(y, L.waist - 0.03), a, eW + 0.007); b.y = y; const s = F.lower === 'none' ? 0.02 : 0.058, g = F.lower === 'none' ? 0.03 : 0.172; return b.add(V(Math.sin(a) * 0.6, 0, Math.cos(a)).multiplyScalar(k * (s * smooth(0, 0.22, v) + g * v))); }, { across: 4, seg: 3, nu: 10, nv: 10, region: rA, lining: shade(A, 0.3), stiff: 1.6, stiffEnd: 0.8, gravity: 0.3, drag: 0.5, hit: 0.03, blend: 0.1 });
    const rBib = tl.region(200, 170, (p) => { p.grad([[0, light(A, 0.1)], [1, A]]); p.line([[0.04, 1], [0.04, 0.06], [0.96, 0.06], [0.96, 1]], dark ? shade(A, 0.4) : TOP, 8, false); p.folds(3, shade(A, 0.26), { seed: 8, top: 0.4, len: 0.5, wid: 0.05 }); });
    tl.sheet({ P: (u, v) => { const y = lerp(L.up + 0.02 * k, L.waist - 0.004, v), a = lerp(-1, 1, u) * lerp(0.5, wd, v); return fT.p(y, a, eW + 0.007 + (F.round ? 0.008 : 0.004)); }, nu: 10, nv: 8, region: rBib, lining: shade(A, 0.3), parts: TORSO, from: ALL });
    for (const s of [-1, 1]) { const Q = []; for (let i = 0; i <= 6; i++) { const t = i / 6; Q.push(t < 0.5 ? fT.p(lerp(L.up + 0.012 * k, L.top - 0.004, t * 2), s * lerp(0.46, 1.1, t * 2), eW + 0.01) : fT.p(lerp(L.top - 0.004, L.waist, t * 2 - 1), s * lerp(2.2, 2.75, t * 2 - 1), eW + 0.008)); } tl.sheet({ P: tube(Q, () => [0.011 * k, 0.004], { up: (v, q) => V(q.x, 0.02, q.z) }), nu: 6, nv: 16, closed: true, region: tl.swatch(shade(A, 0.12)), weights: spineW }); }
    await tl.rest();
  }
  belt(tl, fT, L.waist - 0.02 * k, L.waist + 0.02 * k, eW + (F.apron ? 0.011 : 0.004), F.front === 'sash' ? ACC : F.apron ? shade(F.apron, 0.25) : shade(BOOT, 0.05), GOLD, { buckle: F.front === 'sash' || F.apron ? 0 : 1, holes: F.front !== 'sash' });
  if (F.apron) { const p = fT.p(L.waist, PI, eW + 0.02); for (const s of [-1, 1]) tl.sheet({ P: tube([p, p.clone().add(V(s * 0.04 * k, 0.018, -0.018)), p.clone().add(V(s * 0.075 * k, -0.006, -0.012))], (v) => { const w = Math.sin(clamp(0.12 + v * 0.75, 0, 1) * PI); return [0.02 * w * k, 0.007 * w]; }, { up: V(0, 0, -1) }), nu: 8, nv: 6, closed: true, region: tl.swatch(shade(F.apron, 0.12)), weights: 'hips', capTop: true, capEnd: true }); }

  // ---- boots
  const bb = F.base === 'M' ? 0.085 : cutG ? 0.115 : 0.095;
  boots(tl, sk, { top: bt, col: BOOT, bottom: bb, from: F.lower === 'none' ? /Body|Bottoms/ : /Body/, region: tl.region(200, 240, (p) => { p.grad([[0, light(BOOT, 0.2)], [0.5, BOOT], [1, shade(BOOT, 0.25)]]); p.folds(5, shade(BOOT, 0.5), { seed: 6, top: 0.6, len: 0.2, wid: 0.09, slant: 1.4, lip: light(BOOT, 0.28) }); p.band(bt - 0.035, bt, F.lower === 'none' ? shade(BOOT, 0.3) : TRIM); }, [-3.5, 3.5, bt + 0.005, bb - 0.015]) }); await tl.rest();

  // ---- shoulders
  if (F.cape) {
    const cc = o.cape ? o.cape.color : LOW, ci = o.cape ? o.cape.inner : TRIM, short = F.cape < 0.4, len = F.cape * 1.06 * k, ny = L.neck;
    const rC = tl.region(560, 300, (p) => { p.grad([[0, light(cc, 0.16)], [0.4, cc], [1, shade(cc, 0.16)]]); p.folds(11, shade(cc, 0.45), { seed: 4, top: 0.08, len: 0.95, wid: 0.018, lip: light(cc, 0.16) }); const Q = [[0.02, -0.1], [0.02, 0.965], [0.98, 0.965], [0.98, -0.1]]; p.line(Q, INK, 20, false); p.line(Q, TRIM, 14, false); if (F.motif) { if (short) for (let i = 0; i < 8; i++) motif(p, F.motif, (i + 0.5) / 8, 0.8, 13, ACC, TRIM); else motif(p, F.motif, 0.5, 0.52, 52, TRIM, ACC); } });
    hang(tl, 'chest', (u, v) => { const ca = short ? lerp(0.5, 0.42, v) : lerp(0.95, 2.0, smooth(0.04, 0.35, v)), a = lerp(ca, TAU - ca, u), q = smooth(0, short ? 0.45 : 0.16, v), s = Math.abs(Math.sin(a)), rx = (lerp(0.075, short ? 0.2 : 0.2, q) + 0.05 * v) * k, rz = (lerp(0.068, 0.135, q) + (short ? 0.03 : 0.15) * v) * k, y = ny + 0.002 - lerp(0, 0.022 + 0.026 * s, q) * k - len * Math.max(0, v - 0.08) / 0.92 * (1 - 0.1 * s); return V(Math.sin(a) * rx * (1 + 0.04 * Math.sin(u * 36) * smooth(0.12, 0.6, v)), y, Math.cos(a) * rz - 0.012 * k); }, { across: short ? 7 : 6, calm: 0.8, seg: short ? 2 : 4, nu: 36, nv: short ? 10 : 16, region: rC, lining: ci, v0: short ? 0.3 : 0.12, stiff: 0.9, stiffEnd: 0.35, gravity: 0.4, drag: 0.45, hit: 0.03, cols: ['chest', 'hip', 'legL', 'legR', 'armL', 'armR'] });
    const Q = []; for (let i = 0; i <= 12; i++) { const a = lerp(0.35, TAU - 0.35, i / 12); Q.push(V(Math.sin(a) * 0.084 * k, ny - 0.004 - 0.034 * k * (0.5 + 0.5 * Math.cos(a)), Math.cos(a) * 0.076 * k - 0.01)); } tl.sheet({ P: tube(Q, (v) => { const w = Math.min(1, Math.sin(v * PI) * 3); return [0.011 * k * w + 0.003, 0.022 * k * w + 0.003]; }, { up: V(0, 1, 0) }), nu: 9, nv: 26, closed: true, region: tl.swatch(TRIM), weights: () => [['chest', 0.85], ['neck', 0.15]], capTop: true, capEnd: true });
    const cp = fT.p(L.top - 0.03, 0, e0 + 0.03); tl.solid(new THREE.SphereGeometry(0.016 * k, 12, 8), 'chest', GOLD, { x: 0, y: cp.y, z: cp.z, sz: 0.55 }); await tl.rest();
  } else if (!F.scarf && !F.hood) { const Q = []; for (let i = 0; i <= 12; i++) { const a = lerp(0.3, TAU - 0.3, i / 12); Q.push(V(Math.sin(a) * 0.07 * k, L.neck - 0.012 * k - 0.03 * k * (0.5 + 0.5 * Math.cos(a)), Math.cos(a) * 0.066 * k - 0.008)); } tl.sheet({ P: tube(Q, (v) => { const w = Math.min(1, Math.sin(v * PI) * 3); return [0.007 * w + 0.002, 0.018 * w + 0.002]; }, { up: V(0, 1, 0) }), nu: 8, nv: 26, closed: true, region: tl.swatch(F.front === 'open' ? light(SHIRT, 0.2) : TRIM), weights: () => [['chest', 0.8], ['neck', 0.2]], capTop: true, capEnd: true }); }
  if (F.pauldron) for (const [x0, x1, r0, r1, b] of [[0.17, 0.25, 0.064, 0.082, 0.75], [0.085, 0.19, 0.03, 0.09, 0.5]]) tl.sheet({ P: (u, v) => { const a = lerp(-0.75, PI + 0.75, u), q = lerp(r0, r1, Math.sin(v * PI / 2)) * k; return V(lerp(x0, x1, v) * k, L.arm + 0.006 + Math.sin(a) * q * 1.06, -0.004 + Math.cos(a) * q); }, nu: 16, nv: 5, region: tl.regions.get('pl') || tl.regions.set('pl', tl.region(200, 100, (p) => { p.grad([[0, '#c8cede'], [1, '#7d86a6']]); p.rect(0, 0.82, 1, 1.1, GOLD); p.line([[0, 0.81], [1, 0.81]], INK, 4, false); })).get('pl'), lining: '#5a5f7a', thick: 0.008, weights: () => [['upperL', b], ['chest', 1 - b]] });
  if (F.scarf) {
    const sc2 = (o.scarf && o.scarf.color) || TRIM, rF = tl.region(160, 300, (p) => { p.grad([[0, sc2], [1, light(sc2, 0.15)]]); p.folds(5, shade(sc2, 0.35), { seed: 5, len: 0.8, wid: 0.06 }); for (const y of [0.74, 0.82]) p.rect(0, y, 1, y + 0.04, ACC); });
    for (const [y, r] of [[L.neck - 0.012 * k, 0.026], [L.neck + 0.018 * k, 0.022]]) { const Q = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; Q.push(V(Math.sin(a) * 0.074 * k, y - 0.018 * k * Math.cos(a), Math.cos(a) * 0.07 * k - 0.004)); } tl.sheet({ P: tube(Q, (v) => [r * k * (1 + 0.1 * Math.sin(v * 31)), r * k], { closed: true, up: V(0, 1, 0) }), nu: 10, nv: 36, closed: true, region: rF, map: (u, v) => [u, (v * 1.4) % 0.7], weights: () => [['neck', 0.5], ['chest', 0.5]] }); }
    const r0 = V(0.05 * k, L.neck - 0.03 * k, 0.075 * k); scarfTail(tl, rF, r0, [r0.clone().add(V(0.012, -0.1 * k, 0.02)), r0.clone().add(V(0.016, -0.2 * k, 0.022)), r0.clone().add(V(0.02, -0.3 * k, 0.02))], 0.026 * k, 0.036 * k, shade(sc2, 0.2)); await tl.rest();
  }
  if (F.pack) { const y = L.chest + 0.03, z = fT.p(y, PI, 0.06).z; tl.solid(block(0.2 * k, 0.24 * k, 0.11 * k, 0.4), 'chest', '#8a5f40', { y, z: z - 0.03 }); tl.solid(block(0.21 * k, 0.09 * k, 0.12 * k, 0.4), 'chest', '#a9774e', { y: y + 0.09 * k, z: z - 0.03 }); tl.solid(new THREE.CylinderGeometry(0.036 * k, 0.036 * k, 0.24 * k, 12), 'chest', TRIM, { y: y + 0.165 * k, z: z - 0.02, rz: PI / 2 }); for (const s of [-1, 1]) { tl.solid(block(0.02 * k, 0.1 * k, 0.012, 0.3), 'chest', '#5a3a2a', { x: s * 0.05 * k, y: y + 0.03 * k, z: z - 0.092 * k }); const Q = [fT.p(y - 0.05, s * 2.4, e0 + 0.02), fT.p(y, s * 1.5, e0 + 0.012), fT.p(L.up, s * 0.75, e0 + 0.012), fT.p(L.top - 0.004, s * 1.2, e0 + 0.014), fT.p(L.top - 0.02, s * 2.4, e0 + 0.03)]; tl.sheet({ P: tube(Q, () => [0.012 * k, 0.005], { up: (v, q) => V(q.x, 0.02, q.z) }), nu: 6, nv: 18, closed: true, region: tl.swatch('#5a3a2a'), weights: spineW }); } }
  await tl.rest();

  // ---- hair
  const rH = tl.region(170, 300, (p) => p.hair(ramp, { band: 0.25, seed: 7 })), hs = F.head * k, back = (ang, y, e = 0) => hf.p(y, ang, e), Y = (t) => lerp(L.head, hm.top, t);
  const under = F.kerchief ? 0.02 : 0;                              // below a scarf the combed hair lies closer to the head
  const sweep = (tx, ty, tz, w = 0.036) => { for (const s of [1, -1]) for (const a of [1.25, 1.7, 2.2, 2.75]) lock(tl, rH, [back(s * a, Y(0.8), -0.012 - under), back(s * lerp(a, PI, 0.12), Y(0.55), 0.007 - under), back(s * lerp(a, PI, 0.45), lerp(Y(0.4), ty, 0.5), 0.008), V(s * 0.012 + tx, ty, tz)], w * hs, { up: (v, q) => V(q.x, 0.05, q.z), flat: 0.42, nv: 11, root: 0.5, fat: 0.45 }); lock(tl, rH, [back(PI, Y(0.85), -0.012 - under), back(PI, Y(0.55), 0.008 - under), V(tx, ty, tz)], w * 1.15 * hs, { up: V(0, 0.05, -1), nv: 10, root: 0.5, fat: 0.45 }); };
  // hair combed straight up to a tail: flat locks from the hairline to the tie, so the back of the head stays smooth
  const combed = (ty, tz) => { for (const a of [1.45, 1.85, 2.25, 2.65, PI, -2.65, -2.25, -1.85, -1.45]) { const low = Y(lerp(0.4, 0.12, smooth(1.4, 2.6, Math.abs(a)))), q = (t) => back(lerp(a, Math.sign(a) * PI, t * t * 0.6), lerp(low, ty, t), 0.004); lock(tl, rH, [back(a, low, -0.006), q(0.33), q(0.66), V(Math.sin(a) * 0.012 * hs, ty, tz)], 0.034 * hs, { up: (v, p) => V(p.x, 0.02, p.z), flat: 0.22, nv: 12, root: 0.75, fat: 0.35 }); } };
  const knot = (y, z, r) => { tl.solid(new THREE.SphereGeometry(1, 16, 12), 'head', rH, { y, z, sx: r, sy: r * 0.86, sz: r * 0.9 }); for (let i = 0; i < 3; i++) { const Q = []; for (let j = 0; j < 10; j++) { const t = j / 10 * TAU; Q.push(V(Math.cos(t) * r * 0.96, y + Math.sin(t) * r * 0.3 * (i - 1) + (i - 1) * r * 0.4, z + Math.sin(t) * r * 0.9)); } tl.sheet({ P: tube(Q, () => [r * 0.24, r * 0.24], { closed: true, up: V(0, 1, 0) }), nu: 7, nv: 26, closed: true, region: rH, weights: 'head' }); } };
  const pony = (y, z, len, w, rise) => { const p0 = V(0, y, z), pts = [p0, p0.clone().add(V(0, rise, -0.05 * hs)), p0.clone().add(V(0.01, rise * 0.2 - len * 0.35, -0.09 * hs)), p0.clone().add(V(0.004, -len * 0.7, -0.085 * hs)), p0.clone().add(V(-0.01, -len, -0.07 * hs))], ch = tl.chain('head', pts, { stiff: 1.1, stiffEnd: 0.35, gravity: 0.35, drag: 0.4, hit: 0.02, cols: ['chest'] }); for (const [dx, q] of [[0, 1], [0.022, 0.72], [-0.022, 0.72]]) lock(tl, rH, pts.map((p, i) => p.clone().add(V(dx * hs * (i ? 1 : 0.3), -Math.abs(dx) * i * 0.4, 0))), w * q * hs, { up: V(0, 0, -1), flat: 0.6, nv: 16, fat: 0.35, root: 0.45, weights: (p, u, v) => Tailor.along(ch, v * 4) }); return p0; };
  if (F.hair === 'bun') { const y = Y(1.02), z = back(PI, Y(0.8)).z * 0.55; sweep(0, y - 0.01, z); knot(y + 0.022 * hs, z, 0.048 * hs); tl.solid(new THREE.CylinderGeometry(0.0035, 0.0035, 0.17 * hs, 6), 'head', GOLD, { y: y + 0.03 * hs, z, rz: 1.15 }); tl.solid(new THREE.SphereGeometry(0.013 * hs, 10, 8), 'head', ACC, { x: -0.078 * hs, y: y + 0.064 * hs, z }); }
  if (F.hair === 'lowbun') { const y = Y(0.22), z = back(PI, Y(0.3), 0.022 * hs).z; sweep(0, y + 0.01, z + 0.01); knot(y, z - 0.014 * hs, 0.05 * hs); for (const s of [1, -1]) for (let i = 0; i < 2; i++) lock(tl, rH, [back(s * (0.95 + i * 0.2), Y(0.62), -0.004), back(s * (1.05 + i * 0.2), Y(0.36), 0.012), V(s * (0.094 + i * 0.012) * hs, Y(0.1), 0.05 - i * 0.03), V(s * (0.074 + i * 0.03) * hs, Y(-0.06), 0.06 - i * 0.03)], 0.017 * hs, { up: V(s, 0, 1), flat: 0.6, nv: 12, fat: 0.4 }); }
  if (F.hair === 'highpony') { const y = Y(0.86), z = back(PI, Y(0.7), 0.012).z; combed(y, z); const p = pony(y, z - 0.006, 0.42 * hs, 0.044, 0.05 * hs); tl.solid(new THREE.TorusGeometry(0.022 * hs, 0.009 * hs, 8, 16), 'head', TOP, { x: p.x, y: p.y + 0.012, z: p.z - 0.018, rx: 0.9 }); }
  if (F.hair === 'pony') { for (const s of [1]) { const y = Y(0.84), z = back(PI, Y(0.7), 0.01).z; combed(y, z); pony(y, z - 0.006, 0.26 * hs, 0.042, 0.055 * hs); if (F.bow) for (const q of [1, -1]) { const p = V(0, y + 0.02, z - 0.01); tl.sheet({ P: tube([p, p.clone().add(V(q * 0.045 * hs, 0.034 * hs, 0)), p.clone().add(V(q * 0.095 * hs, 0.03 * hs, 0.004))], (v) => { const w = Math.sin(clamp(0.1 + v * 0.72, 0, 1) * PI); return [0.034 * w * hs, 0.011 * w * hs]; }, { up: V(0, 0, -1) }), nu: 8, nv: 8, closed: true, region: tl.swatch(TOP), weights: 'head', capTop: true, capEnd: true }); } if (F.bow) tl.solid(new THREE.SphereGeometry(0.017 * hs, 10, 8), 'head', shade(TOP, 0.15), { y: y + 0.022, z: z - 0.018 }); void s; } }
  if (F.hair === 'long') { const ch = []; for (let i = 0; i < 3; i++) { const a = PI + (i - 1) * 0.62, p0 = back(a, Y(0.42), -0.004), z = p0.z, pts = [p0, V(p0.x * 1.1, Y(-0.05), z - 0.016), V(p0.x * 1.15, Y(-0.05) - 0.16 * k, z - 0.03), V(p0.x * 1.0, Y(-0.05) - 0.34 * k, z - 0.034)]; ch.push([pts, tl.chain('head', pts, { stiff: 1.2, stiffEnd: 0.4, gravity: 0.35, drag: 0.45, hit: 0.03, cols: ['chest'] })]); } for (const [pts, c] of ch) for (const dx of [-0.02, 0.02]) lock(tl, rH, pts.map((p, i) => p.clone().add(V(dx * hs, -Math.abs(dx) * i * (dx > 0 ? 0.6 : 0), 0))), 0.034 * hs, { up: V(0, 0, -1), flat: 0.5, nv: 14, fat: 0.5, root: 0.8, weights: (p, u, v) => Tailor.along(c, v * 3) }); }
  await tl.rest();

  // ---- faces: glasses, patch, beards
  const f = hm, es = f.s / 0.075;
  if (F.glasses) for (const s of [1, -1]) { const x = f.eye.x * s * 1.02, p = f.on(x, f.eye.y - 0.004, 0.016); tl.solid(new THREE.TorusGeometry(Math.min(0.0255 * es, f.eye.x * 0.8), 0.0024 * es, 8, 26), 'head', F.glasses, { x, y: p.y, z: p.z, ry: s * 0.16 }, false); const Q = [V(x + s * 0.024 * es, p.y + 0.004, p.z - 0.004), V(s * f.jaw * 1.04, p.y + 0.006, p.z - 0.05 * es), V(s * f.jaw * 1.06, p.y, p.z - 0.09 * es)]; tl.sheet({ P: tube(Q, () => [0.0022, 0.0022]), nu: 5, nv: 8, closed: true, region: tl.swatch(F.glasses), weights: 'head', line: false }); if (s > 0) tl.sheet({ P: tube([V(-0.009 * es, p.y + 0.004, p.z), V(0, p.y + 0.009, p.z + 0.004), V(0.009 * es, p.y + 0.004, p.z)], () => [0.0022, 0.0022]), nu: 5, nv: 6, closed: true, region: tl.swatch(F.glasses), weights: 'head', line: false }); }
  if (F.eyepatch) { const x = -f.eye.x, w = 0.027 * es, rP = tl.region(80, 80, (p) => { p.fill('#3a3048'); p.line([[0.12, 0.12], [0.88, 0.12], [0.8, 0.86], [0.2, 0.86], [0.12, 0.12]], GOLD, 4, false); }); tl.sheet({ P: (u, v) => { const X = x + lerp(-1, 1, u) * w * (1 - 0.22 * v), yy = f.eye.y + lerp(0.024, -0.03, v) * es; return f.on(X, yy, 0.0075 + 0.006 * Math.sin(u * PI) * Math.sin(v * PI)); }, nu: 8, nv: 8, region: rP, lining: '#2a2440', thick: 0.004, weights: 'head' }); const Q = []; for (let i = 0; i <= 12; i++) { const a = -0.45 - i / 12 * (TAU - 0.95), t = i / 12; Q.push(hf.p(f.eye.y + lerp(0.018, 0.05, Math.sin(t * PI)) * es, a, 0.008)); } tl.sheet({ P: tube(Q, () => [0.0045, 0.0025], { up: (v, q) => V(q.x, 0, q.z) }), nu: 5, nv: 34, closed: true, region: tl.swatch('#3a3048'), weights: 'head' }); }
  if (F.beard === 'long') {                                        // the hanging part; what lies on the face is painted (drawBeard)
    const hx = H.color, br = [mix(H.shade, hx, 0.4), light(hx, 0.1), light(hx, 0.4)], rB = tl.region(140, 220, (p) => p.hair(br, { band: 2, seed: 12, n: 30 })), my = lerp(f.eye.y, f.chin, 0.66), mz = f.z(0, my);
    const Ln = 0.15 * k; for (const [x, w, n] of [[0.42, 0.024, 0.62], [-0.42, 0.024, 0.62], [0, 0.036, 1]]) { const p = f.on(x * f.jaw, f.chin + (0.012 + 0.014 * Math.abs(x)) * es, -0.004), z = p.z; lock(tl, rB, [p, V(p.x * 0.95, p.y - Ln * 0.25 * n, z + 0.014), V(p.x * 0.6, p.y - Ln * 0.65 * n, z + 0.02), V(p.x * 0.15, p.y - Ln * n, z + 0.014)], w * es, { up: V(x * 0.8, 0.1, 1), flat: 0.4, nv: 14, root: 0.95, fat: 0.3 }); }   // one broad tapering shape, not a row of tubes
  }

  // ---- hats
  const brow = f.eye.y + 0.05 * es;
  if (F.hat) {
    const straw = F.hat === 'straw', c1 = straw ? '#e8c77a' : F.hat === 'wide' ? LOW : shade(TOP, 0.25), y0 = brow + 0.012 * es; let R0 = 0; for (let i = 0; i < 16; i++) R0 = Math.max(R0, hf.r(y0 + 0.02, i / 16 * TAU)); const c = hf.c(y0), rc = R0 + 0.006, br = { straw: 0.115, wide: 0.13, trader: 0.075 }[F.hat] * hs, hh = Math.max(hm.top - y0 + 0.012, 0.09 * hs) + (F.hat === 'wide' ? 0.1 * hs : 0);
    const rHat = tl.region(400, 180, (p) => { p.grad([[0, light(c1, 0.2)], [0.55, c1], [1, shade(c1, 0.15)]]); if (straw) for (let i = 0; i < 26; i++) p.line([[0, i / 26], [1, i / 26 + 0.004]], i % 2 ? shade(c1, 0.22) : light(c1, 0.3), 2, false); else for (let i = 0; i < 9; i++) motif(p, F.motif || 'star', (i + 0.5) / 9, 0.3 + (i % 3) * 0.09, i % 2 ? 8 : 13, ACC, TRIM); p.rect(0, 0.5, 1, 0.6, straw ? '#c8543a' : TRIM); p.line([[0, 0.5], [1, 0.5]], INK, 3, false); p.line([[0, 0.6], [1, 0.6]], INK, 3, false); });
    // profile: crown tip -> band -> brim edge; the brim dips at the sides
    const prof = F.hat === 'wide' ? [[0.001, 1], [0.12, 0.98], [0.34, 0.72], [0.68, 0.38], [1, 0.0]] : [[0.001, 1], [0.55, 0.985], [0.82, 0.86], [0.95, 0.5], [1, 0.0]], cr = new THREE.CatmullRomCurve3(prof.map(([r, y]) => V(r, y, 0)));
    tl.sheet({ P: (u, v) => { const a = u * TAU; let r, y, lean = 0; if (v < 0.6) { const q = cr.getPoint(v / 0.6); r = q.x * rc; y = y0 + q.y * hh; if (F.hat === 'wide') lean = Math.pow(q.y, 2) * 0.06 * hs; } else { const t = (v - 0.6) / 0.4; r = rc + br * t; y = y0 - 0.012 * hs * t - (straw ? 0.018 : 0.03) * hs * t * t * Math.abs(Math.sin(a)) + (F.hat === 'trader' ? 0.05 * hs * t * t * Math.abs(Math.sin(a)) : 0); } return V(c[0] + Math.sin(a) * r, y, c[1] + Math.cos(a) * r * 1.02 - lean); }, nu: 40, nv: 20, closed: true, region: rHat, lining: shade(c1, 0.35), thick: 0.006, weights: 'head' });
    if (F.hat === 'wide') tl.solid(new THREE.OctahedronGeometry(0.024 * hs), 'head', ACC, { y: y0 + 0.06 * hs, z: c[1] + rc * 0.94 + 0.012, sz: 0.5 }); if (F.hat === 'trader') tl.sheet({ P: tube([V(rc * 0.8, y0 + 0.03 * hs, c[1] - 0.03), V(rc * 1.25, y0 + 0.13 * hs, c[1] - 0.08), V(rc * 1.2, y0 + 0.2 * hs, c[1] - 0.16)], (v) => { const w = Math.sin(clamp(0.08 + v * 0.9, 0, 1) * PI); return [0.022 * w * hs, 0.004]; }, { up: V(1, 0, 0.4) }), nu: 8, nv: 12, closed: true, region: tl.swatch(TRIM), weights: 'head' });
  }
  if (F.kerchief) { const K = F.kerchief, rear = (a) => 1 - smooth(-0.6, 0.6, Math.cos(a)), yb = (a) => lerp(Y(0.36), brow + 0.034 * es, smooth(-0.2, 0.9, Math.cos(a))), rK = tl.region(300, 130, (p) => { p.grad([[0, light(K, 0.2)], [1, shade(K, 0.06)]]); for (let i = 0; i < 40; i++) p.dot((i * 0.381) % 1, (i * 0.127) % 0.8 + 0.08, 5, TOP); p.rect(0, 0.88, 1, 1.1, TOP); p.line([[0, 0.875], [1, 0.875]], INK, 3, false); }); tl.sheet({ P: (u, v) => { const a = u * TAU, t = clamp(v, 0.0, 1) * PI / 2, y = yb(a) + (hm.top + 0.013 - yb(a)) * Math.cos(t), e = hf.p(yb(a) + (Math.min(y, hm.top - 0.03) - yb(a)), a, 0.013 + 0.026 * rear(a)), c = hf.c(yb(a)), q = Math.pow(Math.sin(t), lerp(0.6, 0.36, rear(a))); return V(lerp(c[0], e.x, q), y + 0.012 * rear(a) * Math.sin(2 * t), lerp(c[1], e.z, q)); }, nu: 36, nv: 14, closed: true, region: rK, lining: shade(K, 0.2), thick: 0.005, weights: 'head' }); }
  if (F.hood) {
    const cy = f.eye.y + 0.012, c = hf.c(cy), rx = hf.r(cy, PI / 2) + 0.02 * hs, ry = hm.top - cy + 0.024, zf = f.z(0, brow) + 0.004, zb = back(PI, Y(0.6), 0.03).z, rO = tl.region(360, 260, (p) => { p.grad([[0, light(TOP, 0.12)], [1, TOP]], true); p.folds(9, D, { seed: 13, len: 0.9, wid: 0.03 }); });
    const HP = (u, v) => { const T = lerp(2.25, PI, smooth(0.55, 0.9, v)), t = lerp(-T, T, u), kz = v < 0.5 ? 1 : Math.pow(Math.cos((v - 0.5) / 0.5 * PI / 2 * 0.99999), 0.55), low = smooth(1.5, 2.25, Math.abs(t)); return V(c[0] + Math.sin(t) * rx * lerp(1, 0.96, low) * kz, cy + Math.cos(t) * ry * kz * lerp(1, 1.12, low), lerp(zf, zb, Math.pow(v, 0.9)) - 0.03 * low * (1 - v)); };
    tl.sheet({ P: HP, nu: 28, nv: 14, region: rO, lining: shade(TOP, 0.45), thick: 0.008, weights: (q, u) => { const l = smooth(1.6, 2.25, Math.abs(lerp(-2.25, 2.25, u))); return [['head', 1 - 0.55 * l], ['neck', 0.55 * l + 1e-4]]; } });
    const Q = []; for (let i = 0; i <= 14; i++) Q.push(HP(i / 14, 0.0)); fur(tl, furRegion(tl, TRIM, TOP), Q, 0.018 * hs, { weights: (q, u, v) => { const l = smooth(1.6, 2.25, Math.abs(lerp(-2.25, 2.25, v))); return [['head', 1 - 0.55 * l], ['neck', 0.55 * l + 1e-4]]; }, up: V(0, 0, 1), nv: 36, nu: 8 });
    const R = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; R.push(V(Math.sin(a) * 0.105 * k, L.neck - 0.018 * k - 0.02 * k * Math.cos(a), Math.cos(a) * 0.09 * k - 0.012)); } fur(tl, furRegion(tl, TRIM, TOP), R, 0.034 * k, { closed: true, weights: () => [['chest', 0.8], ['neck', 0.2]], nv: 30 });
  }
  if (F.more) await F.more({ sk, tl, L, k, hm, hf, fT, hs, ramp, F, m });
  await tl.rest();
  tl.build();
  softBrows(sk, { level: F.old ? 0.3 : 0.7, thick: 1.1, raise: 0.0015 });
  drawEyes(sk, m.eyes.color, light(m.eyes.color, 0.6), { pupil: 0.29, grow: [1.18, 1.22 * (F.eye || 1)] }); await tl.rest(); lashes(sk, mix(H.shade, '#2a1a2a', 0.6), F.old ? H.color : mix(H.shade, '#2a1a2a', 0.35));
  face(sk, (g, W, Hh) => { blush(g, W, Hh, '#f0897a', 0.63, 0.185, 0.3 + 0.35 * (F.cheeks || 0)); if (F.beard) drawBeard(g, W, Hh, F.beard === 'full' ? H.color : light(H.color, 0.2), H.shade, F.beard === 'moustache'); if (F.old) { g.save(); g.strokeStyle = 'rgba(150,84,70,.42)'; g.lineWidth = W * 0.0034; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(W * (0.5 + s * 0.085), Hh * 0.645); g.quadraticCurveTo(W * (0.5 + s * 0.125), Hh * 0.675, W * (0.5 + s * 0.12), Hh * 0.71); g.stroke(); for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(W * (0.5 + s * 0.27), Hh * (0.545 + i * 0.018)); g.lineTo(W * (0.5 + s * 0.3), Hh * (0.538 + i * 0.026)); g.stroke(); } } g.restore(); } });
  sk.tint(/Shoes/, [shade(BOOT, 0.5), BOOT, light(BOOT, 0.3)], 1); mood(sk, 'relaxed', F.old ? 0.6 : 0.3); celLook(sk); hairLine(sk, mix(H.shade, INK, 0.5)); await tl.rest();
  try { await bake(sk); } catch (err) { console.warn('[anime] ' + sk.id + ' stays in separate parts:', err); }
}

// =============================================================================
// BAKE: every still part (body, cloth, hair, costume) becomes one mesh with one colour and one shade atlas; the moving face stays apart
// =============================================================================
const CELL = [[/costume/, 0, 0, 2048, 1024], [/Body/, 0, 1024, 1024, 1024], [/Tops|Bottoms/, 1024, 1024, 512, 512], [/HAIR_01/, 1536, 1024, 512, 512], [/HairBack/, 1024, 1536, 512, 512], [/Shoes/, 1536, 1536, 256, 256], [/HAIR_02/, 1792, 1536, 256, 256], [/HAIR|CLOTH/, 1536, 1792, 256, 256]];
// Yield to an actual paint opportunity. A hidden tab can suspend animation
// callbacks while a costume is holding the queue's only loading slot.
function nextBakeFrame() {
  return new Promise(resolve => {
    const frame = requestAnimationFrame(() => { clearTimeout(timer); resolve(); });
    const timer = setTimeout(() => { cancelAnimationFrame(frame); resolve(); }, 100);
  });
}

async function bake(sk, near = 0.021, cells = CELL) {
  // Everything built before the final swap belongs to this detached skin.
  // Leave room for drawing, including on the first pass through a crowd.
  const budget = 4;
  let deadline = performance.now() + budget;
  async function pause() {
    await nextBakeFrame();
    deadline = performance.now() + budget;
  }
  // The two campus costume sheets use 5 MiB per student. Keep the face,
  // playable outfits, UV layout and stand-in colour coordinates unchanged.
  const factor = compactGraphics || (sk.h.model?.campus && !sk.h.playable) ? 0.5 : 1;
  const A = 2048 * factor, cv = document.createElement('canvas'), sv = document.createElement('canvas'), tmp = document.createElement('canvas'); cv.width = cv.height = A; sv.width = sv.height = A / 2; const c = cv.getContext('2d'), s = sv.getContext('2d'), t = tmp.getContext('2d');
  c.fillStyle = s.fillStyle = '#8a7f98'; c.fillRect(0, 0, A, A); s.fillRect(0, 0, A, A); c.clearRect(0, A / 2, A, A / 2);
  const parts = [], used = new Set(); sk.group.updateMatrixWorld(true);
  for (const k in sk.materials) { const e = sk.materials[k]; if (!e.mats[0].visible || /Face|Eye/.test(k) || !e.mesh.isSkinnedMesh || (e.mesh.geometry.morphAttributes.position || []).length) continue; const cell = cells.find(([q], i) => !used.has(i) && q.test(k) && used.add(i)); if (!cell) throw new Error('no cell for ' + k); parts.push({ k, e, cell }); }
  const bones = [], inv = [], index = new Map(), PT = [], P = [], N = [], U = [], SI = [], SW = [], lined = [], plain = [], v = V(0, 0, 0), M = new THREE.Matrix4(), nm = new THREE.Matrix3();
  for (const { e, cell: original } of parts) {
    if (performance.now() >= deadline) await pause();
    const cell = factor < 1 ? original.map((v, i) => i ? v * factor : v) : original;
    const g = e.mesh.geometry, main = e.mats.find((q) => !q.isOutline), uv = g.attributes.uv, [, cx, cy, cw, ch] = cell, I = g.index.array, n0 = g.groups.length ? g.groups[0].count : I.length, n1 = g.groups.length > 1 ? g.groups[1].count : 0; let um = 1, vm = 1;
    for (let i = 0; i < n0; i++) { um = Math.max(um, uv.getX(I[i])); vm = Math.max(vm, uv.getY(I[i])); }
    const im = main.map.image, w = Math.max(1, Math.round(cw / um)), h = Math.max(1, Math.round(ch / vm)); tmp.width = cw; tmp.height = ch; for (let x = 0; x < cw; x += w) for (let y = 0; y < ch; y += h) t.drawImage(im, x, y, w, h);
    const tone = (ctx, col, f) => { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#' + col.getHexString(); ctx.fillRect(cx * f, cy * f, cw * f, ch * f); ctx.restore(); };
    const hair = /HAIR/.test(main.name); if (hair) { c.fillStyle = '#' + main.color.getHexString(); }
    c.save(); c.beginPath(); c.rect(cx, cy, cw, ch); c.clip(); c.drawImage(tmp, cx, cy); if (main.color.getHexString() !== 'ffffff') { t.globalCompositeOperation = 'source-in'; t.fillStyle = '#' + main.color.getHexString(); t.fillRect(0, 0, cw, ch); t.globalCompositeOperation = 'source-over'; c.globalCompositeOperation = 'multiply'; c.drawImage(tmp, cx, cy); } c.restore();
    s.drawImage(cv, cx, cy, cw, ch, cx / 2, cy / 2, cw / 2, ch / 2); tone(s, main.shadeColorFactor, 0.5);
    const S = e.mesh.skeleton, mapB = S.bones.map((b, i) => { const B = S.boneInverses[i], key = b.uuid + B.elements.map((x) => x.toFixed(4)).join(); let j = index.get(key); if (j === undefined) { j = bones.length; bones.push(b); inv.push(B.clone()); index.set(key, j); } return j; });
    M.copy(e.mesh.bindMatrix); nm.getNormalMatrix(M); const p = g.attributes.position, n = g.attributes.normal, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, re = new Uint32Array(p.count);
    const put = (i) => { if (re[i]) return re[i] - 1; const j = P.length / 3; re[i] = j + 1; PT.push(cx * 7 + cy); v.fromBufferAttribute(p, i).applyMatrix4(M); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); U.push((cx + clamp(uv.getX(i) / um, 0.002, 0.998) * cw) / A, (cy + clamp(uv.getY(i) / vm, 0.002, 0.998) * ch) / A); for (let q = 0; q < 4; q++) { SI.push(mapB[si.getComponent(i, q)] || 0); SW.push(sw.getComponent(i, q)); } return j; };
    for (let i = 0; i < n0; i++) {
      if ((i & 2047) === 0 && performance.now() >= deadline) await pause();
      (i < n1 ? lined : plain).push(put(I[i]));
    }
  }
  tmp.width = tmp.height = 0;
  if (performance.now() >= deadline) await pause();
  const g = new THREE.BufferGeometry(), idx = lined.concat(plain); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); g.setIndex(idx); g.addGroup(0, idx.length, 0); g.addGroup(0, lined.length, 1);
  // coarser versions for distance: the same vertices, joined where they share a cell of the grid and a patch of the atlas.
  // Never left with right: both boots use the same patch and nearly touch, and one joined point stretches a strip from foot to foot
  // Rest positions near x=0 can cross the midline, even on opposite
  // boots. Merging these would stretch a strip between a runner's feet.
  const lowerBone = new Uint16Array(PT.length);
  for (let i = 0; i < PT.length; i++) {
    if (P[i * 3 + 1] > .65) continue;
    let best = i * 4;
    for (let j = best + 1; j < i * 4 + 4; j++) if (SW[j] > SW[best]) best = j;
    lowerBone[i] = SI[best] + 1;
  }
  async function coarse(cell, ink) {
    const patches = new Map(), to = new Uint32Array(PT.length);
    for (let i = 0; i < PT.length; i++) {
      if ((i & 1023) === 0 && performance.now() >= deadline) await pause();
      // Avoid allocating two arrays and two strings per vertex. Keep each
      // atlas region and 16-bit lower-body joint in a separate grid.
      const patch = PT[i] * 65536 + lowerBone[i];
      let rep = patches.get(patch);
      if (!rep) patches.set(patch, rep = new Map());
      const x = Math.round(P[i * 3] / cell), y = Math.round(P[i * 3 + 1] / cell), z = Math.round(P[i * 3 + 2] / cell);
      const u = Math.floor(U[i * 2] * 10), v = Math.floor(U[i * 2 + 1] * 10);
      const side = (N[i * 3 + 2] > 0 ? 2 : 0) + (P[i * 3] > 0 ? 1 : 0);
      // 3 signed 12-bit coordinates, 2 atlas bins in [0,10] and 2 flags
      // fit exactly in 45 bits. Preserve unusual values without truncation.
      const q = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) < 2048 && u >= 0 && u <= 10 && v >= 0 && v <= 10
        ? ((x * 4096 + y) * 4096 + z) * 512 + (u * 11 + v) * 4 + side
        : [x, y, z, u, v, side].join();
      let r = rep.get(q);
      if (r === undefined) rep.set(q, r = i);
      to[i] = r;
    }
    const indices = [];
    async function cut(source) {
      for (let i = 0; i < source.length; i += 3) {
        if ((i & 4095) === 0 && performance.now() >= deadline) await pause();
        const a = to[source[i]], b = to[source[i + 1]], d = to[source[i + 2]];
        if (a !== b && b !== d && a !== d) indices.push(a, b, d);
      }
    }
    await cut(lined);
    const outlines = indices.length;
    await cut(plain);
    const h = new THREE.BufferGeometry();
    for (const n in g.attributes) h.setAttribute(n, g.attributes[n]);
    h.setIndex(indices);
    h.addGroup(0, indices.length, 0);
    if (ink) h.addGroup(0, outlines, 1);
    return h;
  }
  const medium = await coarse(near, true), distant = await coarse(0.04, false);
  if (performance.now() >= deadline) await pause();

  // No yielding below this point. Commit all levels and their shared
  // materials before releasing any source meshes.
  sk.cells = parts.map(({ k, cell }) => ({ k, cell }));
  sk.lods = [g, medium, distant];
  const tex = (q, n) => { const x = new THREE.CanvasTexture(q); x.flipY = false; x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; x.name = sk.id + n; return x; }, T0 = tex(cv, ' atlas'), T1 = tex(sv, ' shade'), old = sk.materials.costume, main = old.mats[0], out = old.mats[1];
  // Tailor owns a temporary full-resolution canvas. The shared stand-in
  // clones the source material instead, so never resize its map.
  const cloth = parts.some(p => p.k === 'costume') && main.map?.isCanvasTexture &&
    main.map.name === sk.id + ' costume' ? main.map : null;
  for (const q of [main, out]) { q.map = T0; q.shadeMultiplyTexture = T1; q.shadeColorFactor.set('#ffffff'); q.alphaTest = 0.4; q.needsUpdate = true; } out.shadeColorFactor.set('#6a5a86'); main.side = THREE.DoubleSide;      // look/cohesion.js makes the line colour from this: white gave pale grey lines
 
  const mesh = new THREE.SkinnedMesh(g, [main, out]); mesh.name = 'villager'; mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = false; sk.group.add(mesh); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones, inv), new THREE.Matrix4());
  // The atlas and LOD buffers belong to this baked body. The source VRM
  // textures and stand-in copies have separate owners.
  sk.releaseBaked = () => {
    for (const geometry of sk.lods) geometry.dispose();
    T0.dispose(); T1.dispose(); mesh.skeleton.dispose();
    cv.width = cv.height = sv.width = sv.height = 0;
    main.dispose(); out.dispose();
    sk.releaseBaked = null;
  };
  if (cloth) {
    cloth.dispose();
    cloth.image.width = cloth.image.height = 0;
  }
  for (const { k, e } of parts) {
    e.mesh.removeFromParent();
    e.mesh.geometry.dispose();
    if (k === 'costume') continue;
    // Disposing a Three texture only releases GPU storage. These per-body
    // paint canvases can otherwise stay attached to the VRM's materials.
    if (e.canvas?.canvas) e.canvas.canvas.width = e.canvas.canvas.height = 0;
    for (const q of e.mats) {
      for (const x of ['map', 'shadeMultiplyTexture', 'normalMap', 'matcapTexture', 'emissiveMap']) q[x]?.dispose();
      q.dispose();
    }
    delete sk.materials[k];
  }
  sk.group.traverse((o) => { if (o.isMesh && o !== mesh) for (const q of [].concat(o.material)) if (!q.visible) o.visible = false; }); sk.materials.costume = { mats: [main, out], mesh }; sk.mtoon = sk.mtoon.filter((x) => x.mat === main || sk.vrm.scene.getObjectByProperty('material', x.mat)); return mesh;
}
registerCostume(dressFolk); useMaker({ bake, CELL });

// =============================================================================
// THE FIGURE
// =============================================================================
let build = null;
/** player.js hands over its buildHumanoid (importing it here would go round in a circle). */
export function useBuilder(fn) { build = fn; }
// Important people (the first-quest Creator) have a costume of their own, like the heroes, instead of a FOLK entry. Their module
// registers a maker here: maker(model, buildHumanoid) -> Humanoid. tools/validate.mjs reads these calls, so keep the id a literal.
const OWN = {};
export function registerVillager(id, maker) { OWN[id] = maker; }
/** True when this NPC id has an anime body (a FOLK entry or its own costume). */
export function hasAnimeBody(id) { return !!(FOLK[id] || OWN[id]); }
const _f = new THREE.Frustum(), _m = new THREE.Matrix4(), _s = new THREE.Sphere(); let _fAt = -1; const people = new Set();
function inView(h) { const c = G.three.camera, p = h.root.position; if (!c) return true; _s.center.set(p.x, p.y + 1, p.z); _s.radius = 2.6; return _f.setFromProjectionMatrix(_m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)).intersectsSphere(_s); }
/** Everybody near who has no body yet gets in line, also while the title is up. */
function callIn() {
  if (G.mode === 'boot' || document.hidden || (G.sys.real && G.mode === 'menu' && G.menu === 'map')) return;
  const picking = G.mode === 'title' && !document.body.classList.contains('op-on');
  if (!picking) prepareStands();
  if (!picking && (compactGraphics || G.sys.real)) {
    // Cap ordinary detailed NPCs. Prefer existing outfits near the cutoff
    // so walking past a crowd doesn't keep rebuilding the same two people.
    // Students and residents share the same limit in the real world.
    const ranked = [], enter = compactGraphics ? 19 : 32, leave = enter + 12;
    const real = !!G.sys.real, busy = real && busyFrames(), now = performance.now();
    for (const h of people) {
      if (!h.root.parent || h.playable || h.must || (G.dialogue?.active && h.who === G.dialogue.npcId)) continue;
      const d = h.distance();
      h.detailed = false;
      if (d >= (h.skin ? leave : enter)) { h.inSightSince = 0; continue; }
      if (real && h.skin && d > 7 && (!h.root.visible || !inView(h))) {
        h.lastSeen ??= now;
        if (now-h.lastSeen>1800) continue;
      } else h.lastSeen = null;
      if (real && !h.skin) {
        // A runner briefly crossing the camera shouldn't evict a resident
        // and trigger two atlas bakes. Keep the moving stand-in meanwhile.
        if (!h.root.visible || !inView(h)) { h.inSightSince = 0; continue; }
        h.inSightSince ||= now;
        if (d > 8 && now - h.inSightSince < (busy ? 950 : 400)) continue;
      } else h.inSightSince = 0;
      ranked.push({ h, score: d - (h.skin ? (real ? 3 : 5) : 0) });
    }
    ranked.sort((a, b) => a.score - b.score);
    const limit = compactGraphics ? 5 : 9;
    let available = limit, promotions = busy ? 2 : limit;
    for (const { h } of ranked) {
      if (!h.skin && promotions <= 0) continue;
      if (!h.skin) promotions--;
      h.detailed = true;
      if (--available === 0) break;
    }
    for (const h of people) {
      if (!h.root.parent || h.playable || h.must || (G.dialogue?.active && h.who === G.dialogue.npcId) || h.detailed || !h.skin?.dispose) continue;
      h.retire();
    }
  }
  for (const h of people) if (!h.root.parent) { people.delete(h); drop(h); } else if (!h.skin && (!picking || h.playable)) h.wants();
}
if (typeof document !== 'undefined') { setInterval(callIn, 400); setInterval(() => lookAround(people), 3000); }
export function buildVillager(id, model, builder = build) {
  if (specialBody(id)) return roadFigure(id);
  if (OWN[id] && builder) return OWN[id](model, builder);
  if (!builder) return null;
  // New residents without a bespoke costume still use the regular face,
  // wardrobe and distance budget. Keep their authored palette and proportions.
  if (!FOLK[id]) {
    const long = ['ponytail', 'long', 'braid', 'bun'].includes(model?.hair?.style);
    registerFolk(id, {
      base: long ? 'F' : 'M', head: 1.06, hair: long ? 'lowbun' : 'short',
      lower: 'coat', len: 0.43, sleeve: 'cuffed', front: 'buttons', collar: 1,
    });
  }
  const F = FOLK[id];
  if (!(model?.height > 0)) model = { ...model, height: BASE[F.base].tall };
  return figure(id, model, F.shape ? { ...BASE[F.base], shape: F.shape } : BASE[F.base], { builder });
}
/**
 * The moving figure around a body that is made in the background. id: the name after 'npc:'. B: { file, tall, head, shape }.
 * Until it is ready a stand-in is shown (line/stand.js). opts.must: somebody the story needs; their body is made before the others.
 */
export function figure(id, model, B, { must = false, builder = build } = {}) {
  // Translate existing authored villagers once for both detail levels.
  const spec=FOLK[id]||{};
  const pattern={...model.pattern};
  if(spec.lower==='skirt')pattern.lower??='pleats';
  if(spec.glasses)pattern.face='rounds';
  if(spec.collar)pattern.collar='high';
  if(spec.old)pattern.detail='weathered';
  if(spec.beard)pattern.beard=spec.beard;
  if(spec.hood)pattern.cape='hood';
  else if(spec.cape)pattern.cape=spec.cape>.4?'long':'short';
  if(spec.lower==='robe')pattern.coat='robe';
  if(spec.sleeve==='puff'||spec.sleeve==='wide')pattern.sleeve=spec.sleeve==='wide'?'bell':'puff';
  const cut=({lowbun:'knot',bun:'knot',highpony:'tail',pony:'tail',short:'sweep',long:'long',bob:'bob'})[spec.hair];
  if(cut&&!pattern.cut&&model.hair?.style!=='braid')pattern.cut=cut;
  if(spec.eye)pattern.eyeSize=Math.round(100*spec.eye);
  if(model.campus){
    // Stable at either distance. Keep named characters' colours, props and
    // job uniforms while varying the cut, jaw, brows and fringe together.
    let variant=0;
    for(const ch of (spec.appearanceKey ?? id))variant=(variant*31+ch.charCodeAt(0))>>>0;
    const female=spec.base==='F'||spec.base==='G';
    const cuts=female?['bob','low','lob','braid','tail','twins','long','fringe','hime','pony','tails']:['sweep','curls','knot','bob','part','bramble','spikes','swept','wispy'];
    if(!pattern.cut && ['base','short',undefined].includes(spec.hair)){
      pattern.cut=model.hair?.style==='curly'?'curls':cuts[variant%cuts.length];
    }
    pattern.fringe??=pattern.cut==='curls'?'curl':['wisps','curtain','side','wisps'][(variant>>>5)%4];
    pattern.jaw??=(female?['heart','soft','oval','round']:['angular','oval','soft','diamond'])[(variant>>>9)%4];
    pattern.eyeTilt??=96+(variant>>>12)%10;
    pattern.eyeSize??=98+(variant>>>16)%6;
    const skirt=pattern.lower==='pleats'||pattern.lower==='tiers';
    if(!pattern.coat && spec.front==='open'){
      const tops=skirt?['club','blazer','varsity','sailor','grove','cove','fieldday']:['field','blazer','varsity','grove','studio','dawn','coast','cove'];
      pattern.coat=tops[(variant>>>20)%tops.length];
    }
    if(skirt) {
      pattern.boot??='tall';pattern.legwear??='socks';
    }
  }
  if(spec.front==='officer')pattern.hat='beret';
  if(!pattern.coat)pattern.coat=spec.front==='officer'?'field':spec.front==='open'?'varsity':model.outfit?.style;
  const h = builder(Object.assign({}, model, { pattern, frame:spec.base==='F'||spec.base==='G'?'female':'male', height: B.tall, extras: (model.extras || []).filter((x) => x === 'lantern') }), { npc: true }), k = model.height / B.tall;
  h.model.extras=model.extras||[];
  h.root.scale.setScalar(k); h.rig.visible = false;
  const step = h.update; let fitted = null, acc = 0, seen = true; h.who = id; h.must = must;
  const set = { file: B.file, head: B.head || 1, shape: B.shape, walk: 'walk', idleAlt: FOLK[id]?.idleAlt || null };
  const away = () => { if (h.playable) return 0; const p = h.root.position, c = G.mode === 'title' || G.mode === 'boot' ? G.player.pos : G.three.camera ? G.three.camera.position : G.player.pos; return Math.hypot(p.x - c.x, p.z - c.z, G.sys.real ? p.y - c.y : 0); };
  // the line asks this each time it has a free place: whom the player talks to, then the story's people, then near and in view
  // Keep a lightweight moving stand-in at distance. Check again when the
  // queue is ready so a teleport cannot start a village full of stale jobs.
  const priority = () => G.dialogue?.active && G.dialogue.npcId === id ? -1000 : must ? -20 : 0;
  h.distance = away;
  h.retire = () => {
    if (h.skin) takeOff(h, h.skin);
    fitted = null; seen = true;
    giveStand(h, h.standLook);
  };
  const range = () => {
    if (h.playable || priority() || (!compactGraphics && !G.sys.real && !model.campus)) return 70;
    return h.detailed ? (compactGraphics ? 19 : 32) : 0;
  };
  h.releaseVillager = () => {
    people.delete(h);
    drop(h);
    releaseStand(h);
    if (h.skin) takeOff(h, h.skin);
    fitted = null;
  };
  h.order = () => {
    if (h.skin || !h.root.parent || (G.sys.real && G.mode === 'menu' && G.menu === 'map' && !h.playable)) return null;
    const d = away();
    if (d >= range()) return null;
    const visible = inView(h);
    if (G.sys.real && !h.playable && !priority() && (!h.root.visible || !visible)) return null;
    return priority() + d * (visible ? 1 : 1.8) + (h.root.visible ? 0 : 60);
  };
  h.wants = () => {
    if (!h.skin && away() < range()) createVrmHero('npc:' + id, h.model, h, { npc: true, set, order: h.order });
  };
  people.add(h);
  h.update = (dt, move) => {
    const p = h.root.position, cam = G.three.camera, d = away(); people.add(h);
    if (h.skin && h.skin !== fitted) { fitted = h.skin; fitSprings(h.skin, k); }
    if (!h.skin) { fitted = null; h.rig.visible = !h.stand && (h.playable || d < 48); return step(dt, move); }
    if (cam && _fAt !== G.time.frame) { _fAt = G.time.frame; _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); }
    _s.center.set(p.x, p.y + 1, p.z); _s.radius = 2.6; const vis = h.playable || _f.intersectsSphere(_s); if (vis !== seen) { seen = vis; h.skin.group.visible = vis; }
    const L = h.skin.lods; if (L) { const lv = d < (must ? 9 : 7) ? 0 : d < 26 ? 1 : 2, m = h.skin.materials.costume.mesh; if (m.geometry !== L[lv]) m.geometry = L[lv]; }
    acc += dt; if (acc < (!vis ? 0.4 : d < 13 ? 0 : d < 28 ? 0.032 : 0.09)) return; const q = Math.min(acc, 0.12); acc = 0; step(q, move);   // far villagers move at a lower rate
  };
  giveStand(h, { file: B.file, head: (B.head || (FOLK[id] && FOLK[id].head) || 1) });              // somebody stands there from the start
  return h;
}
/** Swinging hair and cloth bump into round shapes whose sizes are in metres. On a small person they stayed grown-up size and pushed the fringe out like a visor. */
function fitSprings(sk, k) {
  const M = sk.vrm.springBoneManager; if (!M) return; const done = new Set();
  for (const j of M.joints) { j.settings.hitRadius *= k; for (const g of j.colliderGroups) for (const c of g.colliders) if (!done.has(c.shape)) { done.add(c.shape); if (c.shape.radius) c.shape.radius *= k; } }
}
// for people with a costume of their own (lucas.js)
export { marks, headMarks, skinTone, bake };
