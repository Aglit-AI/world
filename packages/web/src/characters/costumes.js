// =============================================================================
// Lumenreach — anime/costumes.js
// Turns the four plain bodies into Sorrel, Niv, Tock and Maren as data.js HEROES describes them: outfits cut and painted here, own
// hair shapes, eyes and faces. Each hero gets one extra skinned mesh and one painted atlas (see garments.js for the tailoring tools).
// Runs once per loaded body, before it is first shown.
// =============================================================================
import * as THREE from 'three';
import { calmFace, roundLight, softBrows, warmMouth } from './look/faces.js';
import { HEROES } from '../worlds/dwamptopia/content/data.js';
import { registerCostume } from './vrmhero.js';
import { softDotTexture } from '../rendering/toon.js';
import { Tailor, V, INK, TORSO, NECK, HEAD, ARM, HAND, LEG, FOOT, mix, shade, light, lerp, clamp, smooth, rng, tube, paintByPlace, cutHair, growIris } from './garments.js';

const PI = Math.PI, TAU = PI * 2;
const DRESS = {};
async function dress(sk) {
  const f = DRESS[sk.id]; if (!f) return;
  if (sk.shown) { console.warn('[anime] ' + sk.id + ' was already moving: costume skipped'); return; }
  const m = HEROES[sk.id].model, t = performance.now(); await f(sk, m, m.outfit); sk.costumeMs = Math.round(performance.now() - t);
}

// =============================================================================
// SHARED: heads, eyes, hair
// =============================================================================
/** Head size on top of the engine's. Must run before a Tailor is made. */
function headSize(sk, k) { sk.bones.head.scale.setScalar(k); sk.group.updateMatrixWorld(true); }
/** Crisp cel edges on the stock materials, indigo shade instead of grey, a finer dark line, no white sheen on dark cloth. */
function celLook(sk, line = 0.0013) {
  for (const k in sk.materials) for (const m of sk.materials[k].mats) {
    if (!m.isMToonMaterial || k === 'costume') continue;
    if (/CLOTH|SKIN/.test(k)) { m.outlineWidthFactor = line; m.outlineColorFactor.set(/SKIN/.test(k) ? '#5a2f3a' : INK); }
    if (/CLOTH|Body|HAIR/.test(k)) m.matcapTexture = null;
    if (/CLOTH/.test(k)) { m.shadeColorFactor.set('#b8a2cc'); m.shadingToonyFactor = 0.8; m.shadingShiftFactor = -0.12; }
    if (/HAIR/.test(k)) { m.shadingToonyFactor = 0.75; m.shadingShiftFactor = -0.18; }
    m.needsUpdate = true;
  }
}
/** Ink line around the stock hair (the bases have none). */
function hairLine(sk, col, w = 0.0011) {
  for (const k in sk.materials) {
    const e = sk.materials[k]; if (!/HAIR/.test(k) || !e.mats[0].visible || Array.isArray(e.mesh.material)) continue;
    const g = e.mesh.geometry, main = e.mats[0], o = main.clone(), n = g.index ? g.index.count : g.attributes.position.count; o.name = main.name + ' (Outline)'; o.isOutline = true; o.side = THREE.BackSide; o.outlineWidthMode = 'worldCoordinates'; o.outlineWidthFactor = w; o.outlineColorFactor.set(col); o.outlineLightingMixFactor = 0; o.needsUpdate = true;
    main.side = THREE.FrontSide; g.clearGroups(); g.addGroup(0, n, 0); g.addGroup(0, n, 1); e.mesh.material = [main, o]; e.mats.push(o); if (sk.vrm.materials) sk.vrm.materials.push(o);
  }
}
/** Hand-drawn irises: dark lid shadow, coloured body, rays, a glow in `glow`, pupil and lights. */
function drawEyes(sk, col, glow, { pupil = 0.3, grow = [1.1, 1.1] } = {}) {
  growIris(sk, grow[0], grow[1]);
  const c = sk.canvas('EyeIris'), g = c.ctx, W = c.w, H = c.h, d = g.getImageData(0, 0, W, H).data, dark = mix(col, '#1c1240', 0.78), deep = mix(col, '#2a1a58', 0.45), lit = mix(col, '#fffbe8', 0.55);
  const eyes = [[0.06, 0.44], [0.56, 0.94]].map(([a, b]) => { let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H * 0.64; y++) for (let x = Math.floor(a * W); x < b * W; x++) if (d[(y * W + x) * 4 + 3] > 100) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return [(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2]; });
  if (eyes.some(([, , rx, ry]) => rx <= 0 || ry <= 0)) return;
  g.clearRect(0, 0, W, H);
  for (const [x, y, rx, ry] of eyes) {
    const el = (px, py, a, b, f, rot = 0) => { g.beginPath(); g.ellipse(x + px * rx, y + py * ry, a * rx, b * ry, rot, 0, TAU); g.fillStyle = f; g.fill(); };
    g.save(); { const o = g.createLinearGradient(0, y - ry, 0, y + ry); o.addColorStop(0, dark); o.addColorStop(0.5, dark); o.addColorStop(1, deep); el(0, 0, 1.0, 1.0, o); } g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.clip();
    const q = g.createLinearGradient(0, y - ry, 0, y + ry); q.addColorStop(0, dark); q.addColorStop(0.28, deep); q.addColorStop(0.55, col); q.addColorStop(1, lit); el(0, 0.02, 0.9, 0.93, q);
    // Broken facets are clearest in the lower half, under the lid shadow.
    for (let i = 0; i < 28; i++) {
      const t = (i + 0.12 * Math.sin(i * 4)) / 28 * TAU, k = 0.67 + 0.07 * ((i * 5) % 4);
      const width = 0.026 + (i % 3) * 0.012;
      g.globalAlpha = 0.21 + 0.15 * Math.sin(t);
      g.beginPath(); g.moveTo(x + Math.cos(t) * rx * 0.34, y + Math.sin(t) * ry * 0.34);
      g.lineTo(x + Math.cos(t - width) * rx * k, y + Math.sin(t - width) * ry * k);
      g.lineTo(x + Math.cos(t + width) * rx * k, y + Math.sin(t + width) * ry * k);
      g.fillStyle = i % 2 ? lit : deep; g.fill();
    }
    g.globalAlpha = 1; const s = g.createRadialGradient(x, y + ry * 0.62, 0, x, y + ry * 0.62, rx * 0.8); s.addColorStop(0, glow); s.addColorStop(0.45, glow + 'aa'); s.addColorStop(1, glow + '00'); el(0, 0.5, 0.72, 0.42, s);
    const ink = mix(dark, '#120a2c', 0.62);
    const iris = g.createLinearGradient(x, y, x, y + pupil * ry * 1.31);
    iris.addColorStop(0, ink); iris.addColorStop(1, mix(col, dark, 0.32));
    el(0, -0.015, pupil * 1.13, pupil * 1.34, iris);
    // Deep upper lid with a soft penumbra and a cool reflection along the iris.
    const lid = g.createLinearGradient(x, y - ry, x, y);
    lid.addColorStop(0, ink); lid.addColorStop(0.49, ink + 'aa'); lid.addColorStop(0.8, ink + '00');
    el(0, -0.86, 1.12, 0.73, lid);
    g.globalAlpha = 0.34;
    el(0.62, -0.24, 0.097, 0.32, mix(col, '#bbdaff', 0.75), -0.38);
    g.globalAlpha = 0.76;
    // A warm reflected crescent and a cooler upper window catchlight.
    g.save(); g.translate(x, y); g.scale(rx, ry);
    g.beginPath(); g.moveTo(-0.63, 0.42);
    g.bezierCurveTo(-0.39, 0.73, 0.13, 0.75, 0.54, 0.46);
    g.bezierCurveTo(0.2, 0.89, -0.47, 0.88, -0.63, 0.42);
    g.fillStyle = mix(glow, '#fffbea', 0.65); g.fill(); g.restore();
    g.globalAlpha = 0.42; el(-0.35, -0.32, 0.37, 0.25, '#bbdaff', -0.42);
    g.globalAlpha = 1; el(-0.36, -0.33, 0.25, 0.18, '#ffffff', -0.42);
    el(-0.04, -0.5, 0.063, 0.058, '#ffffff');
    el(0.42, 0.38, 0.105, 0.082, '#fffeed', -0.5);
    g.restore();
  }
  c.commit(); sk.hide(/EyeHighlight/);
}
/** Lashes, lids and brows in a dark tone of the hair instead of black. */
function lashes(sk, col, brow) { for (const k in sk.materials) { const c = /FaceEyelash|FaceEyeline/.test(k) ? col : /FaceBrow/.test(k) ? brow : null; if (c) for (const m of sk.materials[k].mats) { m.color.set(c); m.shadeColorFactor.set(c); } } }
/** Paint on the face texture (frontal projection). */
function face(sk, f, how) { const c = sk.canvas('Face_00_SKIN'); if (sk.id.startsWith('npc:') && !(how && how.own)) { softBrows(sk, { level: 0.6, thick: 1 }); warmMouth(sk, c.ctx, c.w, c.h); } calmFace(sk, c.ctx, c.w, c.h, how); f(c.ctx, c.w, c.h); c.commit(); roundLight(sk); }
/** A soft round warmth on the cheeks, no drawn lines: at the size a face has on screen they read as scratches. */
function blush(g, W, H, col, y = 0.625, dx = 0.185, a = 0.5) {
  for (const s of [-1, 1]) { g.save(); g.globalAlpha = a * 0.8; g.translate((0.5 + s * dx) * W, y * H); g.scale(1, 0.62); const q = g.createRadialGradient(0, 0, 0, 0, 0, 0.09 * W); q.addColorStop(0, col); q.addColorStop(0.45, col + 'a0'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(-0.1 * W, -0.1 * W, 0.2 * W, 0.2 * W); g.restore(); }
}
function mood(sk, name, v) { const x = sk.vrm.expressionManager; if (x && x.getExpression(name)) x.setValue(name, v); }

/** One lock of hair: pointed tube, flattened towards `up`. */
function lock(tl, reg, pts, w, { flat = 0.42, up, bone = 'head', nv = 9, nu = 8, ridge = 0.3, root = 0.7, fat = 0.35, weights, end = 0 } = {}) {
  const prof = (v) => (v < fat ? lerp(root, 1, smooth(0, fat, v)) : lerp(Math.pow(Math.max(0, 1 - (v - fat) / (1 - fat)), 0.72), 1, end));
  // Sculpt a fuller crown and a finer tip on pointed locks at the same vertex count.
  const section = (v) => {
    const r = w * prof(v);
    if (end) return [r, r * flat];
    const tip = smooth(0.56, 1, v);
    return [r * (1 + 0.08 * Math.sin(v * Math.PI) - 0.29 * tip), r * flat * (1 - 0.36 * tip)];
  };
  tl.sheet({ P: tube(pts, section, { up, ridge }), nu, nv, closed: true, region: reg, weights: weights || bone, capTop: true });
}
/** Lock that lies along the skull and flicks away at its tip. ang 0 = front, + = its left; y0 root, y1 where it leaves the head. */
function flick(tl, reg, hf, ang, y0, y1, out, w, { turn = 0, rise = 0.02, lift = 0.004, flat = 0.4, nv = 10 } = {}) {
  const a1 = ang + turn * 0.5, a2 = ang + turn, mid = (y0 + y1) / 2, p = [hf.p(y0, ang, -0.012), hf.p(mid, lerp(ang, a1, 0.6), lift + 0.005), hf.p(y1, a1, lift + 0.01), hf.p(y1, a2, out * 0.8 + 0.006)]; p[3].y = y1 - out * 0.75 + rise * 0.8;
  lock(tl, reg, p, w, { up: (v, q) => V(q.x, 0.03, q.z), flat, nv, root: 0.5, fat: 0.45 });
}
/** Keep a front opening straight: near the edge |x| = open(y) cloth keeps its cut x. */
const straight = (open) => (p, p0) => { if (p0.z > 0.01) p.x = lerp(p0.x, p.x, smooth(0, 0.03, Math.abs(p0.x) - open(p0.y))); };
const armMap = (cy, cz) => (p) => [Math.atan2(p.y - cy, p.z - cz), Math.abs(p.x)];
const torsoMap = (cz = 0) => (p) => [Math.atan2(p.x, p.z - cz), p.y];

// =============================================================================
// SHARED: clothing parts
// =============================================================================
function flame(p, a, b, r, c1, c2) { const c = p.c, x = p.X(a), y = p.Y(b), f = (k, col, dy) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r * k + dy); c.bezierCurveTo(x + r * 0.9 * k, y - r * 0.1 * k + dy, x + r * 0.6 * k, y + r * 0.8 * k + dy, x, y + r * 0.8 * k + dy); c.bezierCurveTo(x - r * 0.75 * k, y + r * 0.8 * k + dy, x - r * 0.7 * k, y - r * 0.05 * k + dy, x - r * 0.2 * k, y - r * 0.35 * k + dy); c.bezierCurveTo(x - r * 0.1 * k, y - r * 0.55 * k + dy, x, y - r * 0.7 * k + dy, x, y - r * k + dy); c.fill(); }; f(1, c1, 0); f(0.55, c2, r * 0.3); }
/** The Lantern Wardens' mark: a lantern with a flame inside. */
function lampMark(p, a, b, r, body, glow, ink) { const c = p.c, x = p.X(a), y = p.Y(b); c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineWidth = r * 0.12; c.strokeStyle = ink; c.beginPath(); c.arc(0, -r * 0.72, r * 0.22, 0, TAU); c.stroke(); c.fillStyle = body; c.beginPath(); c.moveTo(-r * 0.3, -r * 0.5); c.lineTo(r * 0.3, -r * 0.5); c.lineTo(r * 0.55, -r * 0.15); c.lineTo(r * 0.4, r * 0.62); c.lineTo(-r * 0.4, r * 0.62); c.lineTo(-r * 0.55, -r * 0.15); c.closePath(); c.fill(); c.stroke(); c.restore(); flame(p, a, b + (p.r.b1 - p.r.b0) * r * 0.12 / p.h, r * 0.42, glow, '#fffbe8'); }
/** Niv's survey mark: a four-pointed needle over a snow star. */
function needleMark(p, a, b, r, c1, c2) { const c = p.c; c.save(); c.translate(p.X(a), p.Y(b)); c.strokeStyle = c2; c.lineWidth = r * 0.07; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r * 0.72); c.moveTo(-r * 0.16, -r * 0.62); c.lineTo(0, -r * 0.46); c.lineTo(r * 0.16, -r * 0.62); c.stroke(); c.restore(); } for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * PI / 2); const L = i % 2 ? 0.6 : 1; c.fillStyle = c1; c.beginPath(); c.moveTo(0, -r * L); c.lineTo(r * 0.15, 0); c.lineTo(-r * 0.15, 0); c.fill(); c.fillStyle = shade(c1, 0.35); c.beginPath(); c.moveTo(0, -r * L); c.lineTo(r * 0.15, 0); c.lineTo(0, 0); c.fill(); c.restore(); } c.restore(); }
/** Tock's mark: a cog with a spark in it. */
function cogMark(p, a, b, r, c1, c2) { const c = p.c; c.save(); c.translate(p.X(a), p.Y(b)); c.fillStyle = c1; c.beginPath(); for (let i = 0; i < 9; i++) { const t = i / 9 * TAU, w = 0.2; for (const [k, q] of [[0.78, -w * 1.5], [1, -w], [1, w], [0.78, w * 1.5]]) { const x = Math.sin(t + q) * r * k, y = -Math.cos(t + q) * r * k; if (!i && q === -w * 1.5) c.moveTo(x, y); else c.lineTo(x, y); } } c.closePath(); c.fill(); c.fillStyle = c2; c.beginPath(); c.arc(0, 0, r * 0.56, 0, TAU); c.fill(); c.fillStyle = c1; c.beginPath(); for (const [i, q] of [[0.12, -0.5], [-0.3, 0.08], [-0.02, 0.08], [-0.14, 0.5], [0.3, -0.1], [0.02, -0.1]].entries()) { const x = q[0] * r, y = q[1] * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.fill(); c.restore(); }
function sprig(p, a, b, r, rot, leaf, bloom) { const c = p.c; c.save(); c.translate(p.X(a), p.Y(b)); c.rotate(rot); c.fillStyle = leaf; for (const [x, y, t] of [[0, 0, -0.9], [0, 0, 0.9], [0, -r * 0.45, -0.7], [0, -r * 0.45, 0.7]]) { c.save(); c.translate(x, y); c.rotate(t); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * 0.24, -r * 0.35, 0, -r * 0.7); c.quadraticCurveTo(-r * 0.24, -r * 0.35, 0, 0); c.fill(); c.restore(); } if (bloom) { c.translate(0, -r * 0.8); c.fillStyle = bloom; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(Math.sin(i / 5 * TAU) * r * 0.2, -Math.cos(i / 5 * TAU) * r * 0.2, r * 0.17, 0, TAU); c.fill(); } c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(0, 0, r * 0.12, 0, TAU); c.fill(); } c.restore(); }

function cuffRegion(tl, col, trim) { const k = 'cuff' + col + trim; let r = tl.regions.get(k); if (!r) { r = tl.region(200, 60, (p) => { p.grad([[0, light(col, 0.15)], [1, shade(col, 0.12)]]); p.folds(9, shade(col, 0.28), { seed: 3, len: 0.7, wid: 0.03 }); p.rect(0, 0.78, 1, 1.2, trim); p.line([[0, 0.77], [1, 0.77]], shade(trim, 0.55), 3, false); }); tl.regions.set(k, r); } return r; }
/** Short lumpy fur: pale tufts with a cool shade between them. */
function furRegion(tl, col, tint) { const k = 'fur' + col; let r = tl.regions.get(k); if (!r) { r = tl.region(160, 160, (p) => { p.fill(mix(col, tint, 0.18)); const R = rng(5), c = p.c; for (let i = 0; i < 170; i++) { const x = R() * p.w, y = R() * p.h, s = 7 + R() * 9; c.fillStyle = R() < 0.35 ? mix(col, tint, 0.45) : light(col, 0.3 + R() * 0.4); c.beginPath(); c.moveTo(x - s * 0.5, y); c.quadraticCurveTo(x, y + s * 1.5, x + s * 0.5, y); c.quadraticCurveTo(x, y + s * 0.3, x - s * 0.5, y); c.fill(); } }); tl.regions.set(k, r); } return r; }
/** Roll of fur through points; weights as in sheet(). */
function fur(tl, reg, pts, r, { closed = false, weights, nv = 40, up = V(0, 1, 0), nu = 9, from, parts, half } = {}) { const lump = (v) => 1 + 0.12 * Math.sin(v * nv * 1.9) + 0.08 * Math.sin(v * nv * 3.1 + 1); tl.sheet({ P: tube(pts, (v) => { const e = closed ? 1 : Math.min(1, Math.sin(clamp(v, 0, 1) * PI) * 6); return [r * lump(v) * e, r * lump(v + 0.02) * e]; }, { closed, up }), nu, nv, closed: true, region: reg, map: (u, v) => [u, (v * 4) % 1.0001], weights: weights || 'body', from, parts, half }); }

function belt(tl, f, y0, y1, e, col, metal, { tilt = 0, buckle = 1, parts = TORSO, holes = true } = {}) {
  const r = tl.region(520, 48, (p) => { p.grad([[0, light(col, 0.25)], [0.4, col], [1, shade(col, 0.35)]]); p.line([[0, 0.14], [1, 0.14]], light(col, 0.4), 2, false, [9, 6]); p.line([[0, 0.86], [1, 0.86]], light(col, 0.25), 2, false, [9, 6]); if (holes) for (let i = 1; i < 9; i++) p.dot(i / 34, 0.5, 4, shade(col, 0.7)); });
  tl.sheet({ P: (u, v) => { const a = u * TAU, y = lerp(y1, y0, v) + tilt * Math.sin(a); return f.p(y, a, e, Math.max(f.lo, y)); }, nu: 36, nv: 2, closed: true, region: r, parts, lining: shade(col, 0.4), thick: 0.01 });
  const p = f.p((y0 + y1) / 2, 0, e + 0.002), h = y1 - y0; if (buckle) tl.solid(frame(h * 1.15, h * 1.1, h * 0.22, 0.012), () => [['spine', 0.5], ['hips', 0.5]], metal, { x: 0, y: p.y, z: p.z }); return p;
}
/** Rounded square ring, facing +Z. */
function frame(w, h, t, d) { const box = (S, a, b, q) => { S.moveTo(-a + q, -b); S.lineTo(a - q, -b); S.quadraticCurveTo(a, -b, a, -b + q); S.lineTo(a, b - q); S.quadraticCurveTo(a, b, a - q, b); S.lineTo(-a + q, b); S.quadraticCurveTo(-a, b, -a, b - q); S.lineTo(-a, -b + q); S.quadraticCurveTo(-a, -b, -a + q, -b); }, s = new THREE.Shape(), hole = new THREE.Path(); box(s, w / 2, h / 2, t * 0.8); if (t) { box(hole, w / 2 - t, h / 2 - t, t * 0.4); s.holes.push(hole); } return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 4 }); }
/** Rounded block. */
function block(w, h, d, r = 0.2) { const g = new THREE.BoxGeometry(w, h, d, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal, q = Math.min(w, h, d) * r, c = V(0, 0, 0), v = V(0, 0, 0); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(clamp(v.x, -w / 2 + q, w / 2 - q), clamp(v.y, -h / 2 + q, h / 2 - q), clamp(v.z, -d / 2 + q, d / 2 - q)); const o = v.clone().sub(c); if (o.lengthSq() > 1e-12) { o.normalize(); n.setXYZ(i, o.x, o.y, o.z); v.copy(c).addScaledVector(o, q); p.setXYZ(i, v.x, v.y, v.z); } } return g; }
function colliders(tl, sk) {
  const b = sk.bones, at = (n) => new THREE.Vector3().setFromMatrixPosition(b[n].matrixWorld), k = sk.h.height / 1.6;
  tl.collider('hip', 'hips', 0.108 * k, at('hips').add(V(0, 0.01, -0.01))); tl.collider('chest', 'chest', 0.1 * k, at('spine').add(V(0, 0.03, -0.01)), at('upperChest').add(V(0, 0.03, -0.02)));
  for (const [s, n] of [['L', 'left'], ['R', 'right']]) { tl.collider('leg' + s, 'leg' + s, 0.075 * k, at(n + 'UpperLeg').add(V(0, -0.02, -0.005)), at(n + 'LowerLeg')); tl.collider('shin' + s, 'shin' + s, 0.055 * k, at(n + 'LowerLeg'), at(n + 'Foot')); tl.collider('arm' + s, 'upper' + s, 0.045 * k, at(n + 'UpperArm'), at(n + 'LowerArm')); }
}
const LEGS = ['hip', 'legL', 'legR', 'shinL', 'shinR'];
/** Hanging cloth with a net of spring bones: P(u, v) is its rest shape, `across` chains of `seg` bones each from parent. */
function hang(tl, parent, P, { across, seg, closed = false, nu = 16, nv = 12, region, liningRegion, lining, thick = 0.007, stiff = 1, stiffEnd = 0.45, gravity = 0.35, drag = 0.4, hit = 0.02, cols = LEGS, v0 = 0.03, blend, flip, calm = 0.88 }) {
  const ch = [], n = closed ? across : across - 1; for (let i = 0; i < across; i++) { const pts = []; for (let j = 0; j <= seg; j++) pts.push(P(i / n, v0 + (1 - v0) * j / seg)); ch.push(tl.chain(parent, pts, { stiff, stiffEnd, gravity, drag, hit, cols, calm })); }
  const W = (p, u, v) => { const g = Tailor.grid(ch, u * n, Math.max(0, (v - v0) / (1 - v0) * seg), closed), k = blend ? 1 - smooth(0, blend, v) : 0; if (!k) return g; const o = g.map(([b, w]) => [b, w * (1 - k)]); for (const [b, w] of normal(tl._near(p, TORSO))) o.push([b, w * k]); return o; };
  tl.sheet({ P, nu, nv, closed, region, liningRegion, lining, weights: W, thick, flip }); return { ch, W };
}
function normal(m) { let s = 0; for (const [, w] of m) s += w; return [...m].map(([b, w]) => [b, w / s]); }
/** Tall boots over the stock shoes. */
function boots(tl, sk, { top, col, region, ease = 0.008, flare = 0.012, bottom = 0.115, from = /Body/ }) {
  const at = (n) => new THREE.Vector3().setFromMatrixPosition(sk.bones[n].matrixWorld), a = at('leftFoot'), k = at('leftLowerLeg');
  for (const s of [1, -1]) tl.shell({ from, parts: LEG | FOOT, relax: 5, lining: shade(col, 0.4), cut: [(p) => p.x * s, (p) => top - p.y, (p) => p.y - bottom], ease: (p) => ease + flare * smooth(bottom, top, p.y), charts: [{ region, map: (p) => { const t = clamp((p.y - a.y) / (k.y - a.y), 0, 1); return [Math.atan2((p.x - s * lerp(a.x, k.x, t)) * s, p.z - lerp(a.z, k.z, t)), p.y]; }, wrap: TAU }] });
}
function scarfTail(tl, reg, root, pts, w0, w1, lining) {
  const all = [root, ...pts], c = new THREE.CatmullRomCurve3(all), n = pts.length, ch = tl.chain('chest', all, { stiff: 0.5, stiffEnd: 0.12, gravity: 0.32, drag: 0.32, hit: 0.03, cols: ['chest', 'hip', 'legL', 'legR'] });
  tl.sheet({ P: (u, v) => { const p = c.getPoint(v), w = lerp(w0, w1, smooth(0, 0.6, v)), x = (u - 0.5) * 2; return p.add(V(x * w, 0, 0.012 * Math.sin(x * 4 + v * 5) * smooth(0, 0.3, v))); }, nu: 6, nv: n * 4, region: reg, lining, thick: 0.007, flip: true, weights: (p, u, v) => Tailor.along(ch, v * n) });
}
/** Soft light around something that glows. */
function halo(sk, parent, pos, r, col, a = 0.55) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDotTexture(), color: col, transparent: true, opacity: a, depthWrite: false, fog: false })); s.scale.setScalar(r * 2); s.position.copy(pos); s.raycast = () => {}; parent.add(s); return s; }
/** Self-lit parts (lamp flame, jar of thunder): little unlit meshes. */
function glowing(sk, parent, geo, col, pos) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, fog: false })); m.position.copy(pos); m.userData.noOutline = true; m.frustumCulled = false; parent.add(m); return m; }
/** Position of a figure-space point inside an attach group or bone. */
const inside = (o, p) => { o.updateWorldMatrix(true, false); return p.clone().applyMatrix4(o.matrixWorld.clone().invert()); };

// =============================================================================
// SORREL — Junior Lantern Warden: cropped red jacket with long tails, cream scarf, ribbon headband, tall boots, hip lantern
// =============================================================================
DRESS.sorrel = async (sk, m, o) => {
  const RED = o.top, GOLD = o.trim, NAVY = o.bottom, BROWN = o.boots, CREAM = o.accent, H = m.hair;
  // the male base (the same body as Tock), measured so every number below follows Sorrel's own height
  sk.group.updateMatrixWorld(true);
  const fig = (b) => new THREE.Vector3().setFromMatrixPosition(b.matrixWorld).applyMatrix4(sk.group.matrixWorld.clone().invert());
  const k = fig(sk.bones.head).y / 1.277, K = (v) => v * k, HS = 1.06, Y = (y) => k * (1.277 + (y - 1.277) * HS / 1.16);
  // squarer shoulders than Tock: the arms sit further out
  const hand0 = Math.abs(fig(sk.bones.rightHand).x); for (const n of ['leftUpperArm', 'rightUpperArm']) sk.bones[n].position.multiplyScalar(1.22); sk.group.updateMatrixWorld(true);
  const dx = Math.abs(fig(sk.bones.rightHand).x) - hand0, X = (x) => K(x) + (x > 0.13 ? dx : x < -0.13 ? -dx : 0);
  headSize(sk, HS); sk.hide(/AccessoryNeck/);
  const tl = new Tailor(sk), ramp = [mix(H.shade, INK, 0.25), H.color, mix(H.color, '#ffd9a0', 0.45)], ALL = /Body|Tops/;
  // under the jacket: a navy shirt, navy half gloves, so nothing can ever show through a gap
  await paintByPlace(tl, /Tops/, (x, y, z) => { if (Math.abs(x) > K(0.108)) return RED; if (y > K(1.195)) return CREAM; if (z > 0 && Math.abs(x) < K(0.003)) return GOLD; return (y / k * 90) % 1 < 0.22 ? shade(NAVY, 0.45) : light(NAVY, 0.08); });
  await paintByPlace(tl, /Body/, (x, y, z, part) => { if (part & HAND) return Math.abs(x) > X(0.455) ? null : NAVY; if (part & ARM) return NAVY; return y < K(0.9) ? NAVY : null; });
  await tl.rest();
  const fT = tl.field(TORSO, { lo: K(0.88), hi: K(1.18), from: ALL }); await tl.rest(); const hf = tl.field(HEAD, { lo: K(1.25), hi: Y(1.6), nt: 24, from: /HAIR|Face/ });
  colliders(tl, sk);

  await tl.rest();
  // cropped red jacket, open at the front, gold edge
  const open = (y) => k * (0.034 + 0.05 * smooth(1.08, 1.2, y / k) + 0.02 * smooth(1.01, 0.95, y / k)), edge = (x, y, z) => (z > 0 ? Math.abs(x) - open(y) : 1), S = shade(RED, 0.36), L = light(RED, 0.22);
  const rJ = tl.region(760, 420, (p) => { p.grad([[0, light(RED, 0.12)], [0.5, RED], [1, shade(RED, 0.14)]]);
    for (const s of [-1, 1]) { p.folds(5, S, { seed: 4 + s, from: s < 0 ? 0.06 : 0.58, to: s < 0 ? 0.42 : 0.94, top: 0.35, len: 0.5, wid: 0.022, slant: -s * 0.25, lip: L }); p.line([[s * 1.62, K(1.18)], [s * 1.5, K(1.08)], [s * 1.55, K(0.97)]], shade(RED, 0.5), 3); }
    p.line([[-2.6, K(1.12)], [-3.14, K(1.1)], [-3.7, K(1.12)]], shade(RED, 0.5), 3); p.line([[2.6, K(1.12)], [3.14, K(1.1)], [3.7, K(1.12)]], shade(RED, 0.5), 3); p.band(K(0.948), K(0.978), GOLD); }, [-3.5, 3.5, K(1.24), K(0.948)]);
  await tl.rest();
  tl.shell({ from: /Tops/, parts: TORSO | ARM | NECK, relax: 12, thick: 0.007, lining: GOLD, shape: straight(open), cut: [(p) => K(1.205) - p.y - 0.2 * Math.max(0, p.z), (p) => p.y - K(0.952), (p) => K(0.13) - Math.abs(p.x), (p) => edge(p.x, p.y, p.z)],
    ease: (p) => lerp(0.012 + 0.006 * smooth(1.1, 0.97, p.y / k), 0.003, smooth(0.095, 0.125, Math.abs(p.x) / k)),
    charts: [{ region: rJ, map: torsoMap(0), wrap: TAU, place: (x, y, z) => { if (y > K(1.19)) return null; const d = edge(x, y, z); return d < 0.013 ? GOLD : d < 0.0165 ? INK : null; } }] });
  // a firm shoulder line with gold piping: the jacket of a warden, not a workshop coat
  const rSh = tl.region(200, 120, (p) => { p.grad([[0, light(RED, 0.15)], [1, RED]]); p.band(0.78, 1.05, GOLD, shade(GOLD, 0.4)); });
  const rS = tl.region(420, 520, (p) => { p.fill(RED); p.folds(6, S, { seed: 9, top: 0.42, len: 0.2, wid: 0.09, slant: 0.9, lip: L }); p.folds(5, S, { seed: 21, top: 0.72, len: 0.16, wid: 0.09, slant: -0.8, lip: L }); p.folds(5, S, { seed: 5, top: 0.02, len: 0.3, wid: 0.05, slant: 0.2, lip: L }); p.dot(0.75, 0.3, 40, INK); p.dot(0.75, 0.3, 36, CREAM); flame(p, 0.75, 0.3, 28, RED, GOLD); });
  await tl.rest();
  for (const s of [1, -1]) {
    const fa = tl.field(ARM, { axis: 'x', lo: K(0.12), hi: X(0.46), nt: 16, side: s, from: ALL, blur: 3 }), e = (v) => k * lerp(0.013, 0.02, smooth(0.2, 1, v));
    tl.sheet({ P: (u, v) => { const x = lerp(K(0.105), X(0.385), v); return fa.p(x, u * TAU, e(v), Math.max(K(0.15), x)); }, nu: 22, nv: 16, closed: true, region: rS, parts: ARM | TORSO, from: ALL, half: s, lining: GOLD, flip: s < 0 });
    tl.sheet({ P: (u, v) => { const x = lerp(K(0.13), K(0.2), v), a = u * PI - PI / 2; return fa.p(x, a, k * (0.024 - 0.012 * v) * (0.6 + 0.4 * Math.cos(a)), Math.max(K(0.15), x)); }, nu: 12, nv: 4, region: rSh, parts: ARM | TORSO, from: ALL, half: s, lining: GOLD, flip: s < 0 });
    tl.sheet({ P: (u, v) => fa.p(lerp(X(0.35), X(0.392), v), u * TAU, k * (0.028 + 0.005 * v)), nu: 22, nv: 2, closed: true, region: cuffRegion(tl, CREAM, GOLD), parts: ARM, from: /Body/, half: s, lining: shade(CREAM, 0.2), flip: s < 0 });
    const fh = tl.field(ARM | HAND, { axis: 'x', lo: X(0.38), hi: X(0.53), nt: 10, side: s, from: /Body/ });
    tl.sheet({ P: (u, v) => fh.p(lerp(X(0.47), X(0.405), v), u * TAU, 0.004 + 0.013 * v), nu: 18, nv: 3, closed: true, region: cuffRegion(tl, NAVY, GOLD), parts: ARM | HAND, from: /Body/, half: s, lining: shade(NAVY, 0.3), flip: s > 0 });
  }
  await tl.rest();
  belt(tl, fT, K(0.928), K(0.966), 0.02, BROWN, GOLD);
  await tl.rest();
  // coat tails
  const rT = tl.region(300, 480, (p) => { p.grad([[0, RED], [1, shade(RED, 0.08)]]); p.folds(4, shade(RED, 0.34), { seed: 8, top: 0, len: 0.85, wid: 0.05, slant: 0.05, lip: light(RED, 0.2) }); const Q = [[0.045, -0.1], [0.045, 0.955], [0.955, 0.955], [0.955, -0.1]]; p.line(Q, INK, 26, false); p.line(Q, GOLD, 20, false); p.line([[0.12, -0.1], [0.12, 0.905], [0.88, 0.905], [0.88, -0.1]], shade(RED, 0.5), 2.5, false, [9, 7]); p.dot(0.5, 0.72, 62, INK); p.dot(0.5, 0.72, 57, CREAM); lampMark(p, 0.5, 0.72, 46, RED, GOLD, INK); });
  const rTi = tl.region(120, 200, (p) => { p.grad([[0, shade(GOLD, 0.35)], [0.3, GOLD], [1, GOLD]]); p.folds(4, shade(GOLD, 0.3), { seed: 2, len: 0.9, wid: 0.05 }); });
  await tl.rest();
  for (const s of [1, -1]) hang(tl, 'hips', (u, v) => { const q = s > 0 ? u : 1 - u, a = s * lerp(1.75, 3.05, q), y = lerp(K(0.958), lerp(K(0.6), K(0.47), q), v), b = fT.p(Math.max(y, K(0.9)), a, 0.022); b.y = y; return b.add(V(Math.sin(a), 0, Math.cos(a)).multiplyScalar(k * (0.09 * v + 0.02 * smooth(0, 0.3, v)))); }, { across: 3, seg: 4, nu: 8, region: rT, liningRegion: rTi, lining: GOLD, stiff: 1.1 });
  await tl.rest();
  // tall boots over the trousers, red and gold turned-down tops
  const rB = tl.region(300, 380, (p) => { p.grad([[0, light(BROWN, 0.16)], [0.5, BROWN], [1, shade(BROWN, 0.25)]]); p.folds(5, shade(BROWN, 0.5), { seed: 6, top: 0.6, len: 0.2, wid: 0.09, slant: 1.4, lip: light(BROWN, 0.3) }); for (const y of [K(0.2), K(0.29)]) { p.band(y - 0.011, y + 0.011, shade(BROWN, 0.35)); p.rect(-0.25, y - 0.015, 0.25, y + 0.015, INK); p.rect(-0.2, y - 0.012, 0.2, y + 0.012, GOLD); p.rect(-0.1, y - 0.005, 0.1, y + 0.005, INK); } }, [-3.5, 3.5, K(0.44), K(0.1)]);
  boots(tl, sk, { top: K(0.42), col: BROWN, region: rB, from: /Body|Bottoms/, bottom: K(0.115) });
  await tl.rest();
  for (const s of [1, -1]) { const fl = tl.field(LEG, { lo: K(0.3), hi: K(0.48), nt: 6, side: s, from: /Body|Bottoms/ }); tl.sheet({ P: (u, v) => fl.p(lerp(K(0.44), K(0.39), v) + 0.014 * k * Math.cos(u * TAU), u * TAU, k * (0.018 + 0.008 * v)), nu: 20, nv: 3, closed: true, region: cuffRegion(tl, RED, GOLD), parts: LEG, half: s, from: /Body|Bottoms/, lining: BROWN }); }
  await tl.rest();
  // scarf: two soft turns round the neck, a long tail and a short one
  const wool = (p, across) => p.grad([[0, shade(CREAM, 0.14)], [0.25, light(CREAM, 0.3)], [0.6, CREAM], [1, shade(CREAM, 0.14)]], across);
  const rW = tl.region(200, 480, (p) => { wool(p, true); for (const [a, b, c] of [[12, 0, 0.35], [17, 0.3, -0.35], [23, 0.62, 0.3]]) p.folds(7, shade(CREAM, 0.26), { seed: a, top: b, len: 0.36, wid: 0.05, slant: c, alpha: 0.7 }); });
  const loop = (r, y, drop, th, ph) => { const pts = []; for (let i = 0; i < 12; i++) { const a = PI + i / 12 * TAU, w = 1 + 0.05 * Math.sin(a * 3 + ph); pts.push(V(Math.sin(a) * r * 1.08 * w, y - drop * (0.5 + 0.5 * Math.cos(a)) + 0.006 * Math.sin(a * 2 + ph), Math.cos(a) * r * w - 0.004)); } tl.sheet({ P: tube(pts, (v) => [th * 0.72 * (1 + 0.14 * Math.sin(v * TAU * 5 + ph)), th * (1 + 0.1 * Math.sin(v * TAU * 4 + ph))], { closed: true, up: V(0, 1, 0) }), nu: 10, nv: 36, closed: true, region: rW, weights: () => [['chest', 0.6], ['neck', 0.4]] }); };
  loop(K(0.092), K(1.205), K(0.032), K(0.027), 0.4); loop(K(0.08), K(1.236), K(0.03), K(0.022), 2.2);
  const rTail = tl.region(170, 480, (p) => { p.fill(CREAM); p.folds(3, shade(CREAM, 0.24), { seed: 5, top: 0, len: 0.95, wid: 0.06, slant: 0.02, alpha: 0.7 }); for (const x of [0.03, 0.97]) p.line([[x, 0], [x, 1]], shade(CREAM, 0.35), 3, false); for (const [y, h, c] of [[0.8, 0.05, RED], [0.87, 0.018, GOLD], [0.905, 0.05, RED]]) p.band(y, y + h, c, shade(c, 0.45)); for (let i = 0; i < 9; i++) p.line([[(i + 0.5) / 9, 0.965], [(i + 0.5) / 9, 1.02]], shade(CREAM, 0.45), 4, false); });
  const P3 = (x, y, z) => V(x, y, z).multiplyScalar(k);
  scarfTail(tl, rTail, P3(0.045, 1.198, -0.108), [P3(0.055, 1.1, -0.18), P3(0.065, 0.97, -0.215), P3(0.08, 0.84, -0.24), P3(0.095, 0.71, -0.26), P3(0.11, 0.58, -0.28)], K(0.036), K(0.062), CREAM); scarfTail(tl, rTail, P3(-0.012, 1.198, -0.11), [P3(-0.035, 1.11, -0.18), P3(-0.065, 1.01, -0.21), P3(-0.09, 0.91, -0.23)], K(0.032), K(0.05), CREAM);
  { const q = P3(0.02, 1.2, -0.108); tl.solid(new THREE.SphereGeometry(K(0.03), 12, 8), 'chest', CREAM, { x: q.x, y: q.y, z: q.z, s: 0.78, sx: 1.25, sz: 0.8 }); }
  await tl.rest();
  // hair: copper, wind-blown and swept back, every end kicked out (Tock's tufts point every way; Sorrel's all go one way)
  const hy = (y) => Y(1.26 + (y - 1.29) * 0.92), q = 0.9 * k * HS / 1.16;
  const rH = tl.region(220, 340, (p) => p.hair(ramp, { band: 0.36, seed: 7 })), F = (a, y0, y1, out, w, o2) => flick(tl, rH, hf, a, hy(y0), hy(y1), out * q, w * q, { ...o2, rise: (o2 && o2.rise != null ? o2.rise : 0.02) * q });
  await tl.rest();
  for (const s of [1, -1]) { F(s * 1.25, 1.52, 1.37, 0.055, 0.03, { turn: s * 0.35 }); F(s * 1.7, 1.525, 1.4, 0.075, 0.036, { turn: s * 0.35, rise: 0.03 }); F(s * 2.2, 1.53, 1.42, 0.09, 0.04, { turn: s * 0.25, rise: 0.045 }); F(s * 2.7, 1.535, 1.44, 0.1, 0.042, { turn: s * 0.15, rise: 0.06 });
    F(s * 1.6, 1.46, 1.31, 0.06, 0.034, { turn: s * 0.4, rise: 0.02 }); F(s * 2.1, 1.47, 1.32, 0.075, 0.038, { turn: s * 0.25, rise: 0.02 }); F(s * 2.65, 1.47, 1.31, 0.08, 0.04, { turn: s * 0.12, rise: 0.015 }); F(s * 0.95, 1.53, 1.475, 0.045, 0.026, { turn: s * 0.5, rise: 0.05 }); }
  F(PI, 1.54, 1.455, 0.115, 0.044, { rise: 0.075 }); F(PI, 1.48, 1.35, 0.09, 0.042, { rise: 0.03 }); F(PI, 1.42, 1.29, 0.05, 0.036, { rise: 0 });
  lock(tl, rH, [V(0.006 * q, hy(1.512), -0.01 * q), V(0.02 * q, hy(1.553), -0.02 * q), V(0.008 * q, hy(1.583), -0.012 * q), V(-0.026 * q, hy(1.588), 0.006 * q)], 0.0095 * q, { up: V(0, 0, 1), fat: 0.5, root: 0.8, flat: 0.5 });
  await tl.rest();
  // ribbon headband, knotted above his left ear
  const by = (a) => hy(1.468) - 0.02 * q * Math.cos(a), rHb = tl.region(420, 40, (p) => { p.fill(CREAM); for (let i = 0; i < 26; i++) p.poly([[i / 26, 0.2], [(i + 0.5) / 26, 0.5], [i / 26, 0.8], [(i - 0.5) / 26, 0.5]], i % 2 ? RED : GOLD); p.line([[0, 0.06], [1, 0.06]], RED, 5, false); p.line([[0, 0.94], [1, 0.94]], RED, 5, false); });
  tl.sheet({ P: (u, v) => { const a = u * TAU; return hf.p(by(a) + lerp(0.012, -0.012, v) * q, a, 0.01 + 0.002 * Math.sin(v * PI)); }, nu: 40, nv: 2, closed: true, region: rHb, weights: 'head', lining: RED, thick: 0.012 });
  const kn = hf.p(by(1.85), 1.85, 0.016); tl.solid(new THREE.SphereGeometry(0.015, 10, 8), 'head', RED, { x: kn.x, y: kn.y, z: kn.z });
  const rRib = tl.region(60, 160, (p) => { p.fill(CREAM); p.rect(0, 0.8, 1, 1.1, RED); for (const x of [0.07, 0.93]) p.line([[x, 0], [x, 1]], RED, 6, false); });
  for (const [dz, dy, Ln] of [[-0.07, -0.06, 0.12], [-0.03, -0.085, 0.1]]) { const e = kn.clone().add(V(0.035, dy * 0.5, dz * 0.5)), e2 = kn.clone().add(V(0.03, dy - Ln * 0.4, dz)), ch = tl.chain('head', [kn, e, e2], { stiff: 0.7, stiffEnd: 0.3, gravity: 0.25, hit: 0.01 }), c = new THREE.CatmullRomCurve3([kn, e, e2]); tl.sheet({ P: (u, v) => c.getPoint(v).add(V(0, 0, (u - 0.5) * lerp(0.012, 0.034, v))), nu: 3, nv: 6, region: rRib, lining: CREAM, thick: 0.004, weights: (p, u, v) => Tailor.along(ch, v * 2) }); }
  await tl.rest();
  // hip lantern on a short chain, instead of the built-in one
  const lampO = sk.h.lights[0] && sk.h.lights[0].parent; if (lampO) lampO.traverse((z) => { if (z.isMesh || z.isSprite) z.visible = false; });
  const lp = V(K(0.13), K(0.912), K(0.11)), lc = tl.chain('hips', [lp, lp.clone().add(V(0.012, -0.05, 0)), lp.clone().add(V(0.02, -0.15, 0))], { stiff: 0.5, stiffEnd: 0.25, gravity: 0.5, drag: 0.25, hit: 0.03, cols: ['legL', 'hip'] }), L0 = lp.clone().add(V(0.016, -0.1, 0)), wl = () => [[lc[1], 1]], Lp = (y) => ({ x: L0.x, y: L0.y + y, z: L0.z });
  tl.solid(new THREE.TorusGeometry(0.014, 0.0028, 6, 12), wl, GOLD, Lp(0.056)); tl.solid(new THREE.CylinderGeometry(0.012, 0.034, 0.018, 8), wl, GOLD, Lp(0.034)); tl.solid(new THREE.CylinderGeometry(0.034, 0.034, 0.006, 8), wl, BROWN, Lp(0.023)); tl.solid(new THREE.CylinderGeometry(0.032, 0.028, 0.014, 8), wl, GOLD, Lp(-0.04)); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; tl.solid(new THREE.CylinderGeometry(0.0032, 0.0032, 0.06, 5), wl, BROWN, { x: L0.x + Math.sin(a) * 0.028, y: L0.y - 0.006, z: L0.z + Math.cos(a) * 0.028 }); }
  tl.solid(new THREE.CylinderGeometry(0.003, 0.003, 0.05, 5), () => [[lc[0], 1]], GOLD, { x: lp.x + 0.006, y: lp.y - 0.024, z: lp.z });
  const lb = lc[1], fl = inside(lb, V(L0.x, L0.y - 0.008, L0.z)); glowing(sk, lb, new THREE.CylinderGeometry(0.021, 0.021, 0.05, 8), '#ffd76a', fl); const core = glowing(sk, lb, new THREE.SphereGeometry(0.0135, 8, 8), '#fffbe0', fl); core.scale.set(1.75, 1.6, 1.75); halo(sk, lb, fl, 0.1, '#ffb04a', 0.45);

  tl.build();
  // face: warm amber eyes, straight copper brows, freckles and a grin
  drawEyes(sk, m.eyes.color, '#ff7a3a', { grow: [1.2, 1.2], pupil: 0.29 }); await tl.rest(); lashes(sk, '#4a1a1e', '#8a3a1c');
  face(sk, (g, W, Hh) => { blush(g, W, Hh, '#ff9a86', 0.64, 0.19, 0.38); g.fillStyle = 'rgba(176,86,52,.55)'; for (const [x, y, r] of [[0.4, 0.655, 3], [0.425, 0.675, 2.4], [0.44, 0.645, 2.4], [0.56, 0.645, 2.4], [0.578, 0.675, 2.6], [0.6, 0.655, 3], [0.375, 0.68, 2.2], [0.622, 0.68, 2.2]]) { g.beginPath(); g.arc((0.5 + (x - 0.5) * 1.03) * W, (y + 0.015) * Hh, r * W / 1024, 0, TAU); g.fill(); } });
  sk.tint(/Shoes/, [shade(BROWN, 0.55), BROWN, light(BROWN, 0.35)], 1); await tl.rest(); sk.tint(/Bottoms/, [shade(NAVY, 0.45), NAVY, light(NAVY, 0.2)], 1); mood(sk, 'relaxed', 0.35);
  celLook(sk); hairLine(sk, mix(H.shade, INK, 0.55));
};

// =============================================================================
// NIV — Cartographer of Cold Places: white A-line coat with frosted hem, navy capelet, earmuffs, map satchel, long twin tails
// =============================================================================
DRESS.niv = async (sk, m, o) => {
  const ICE = o.top, SKY = o.trim, NAVY = o.bottom, GOLD = o.accent, H = m.hair, PALE = '#dcecf9', S1 = mix(ICE, '#7f9fd8', 0.42);
  cutHair(sk, /HAIR_01/, (b) => (b.x0 > 0.035 && b.x1 > 0.115 && b.y1 > 1.512) || (b.z0 < -0.06 && b.y0 < 1.23)); headSize(sk, 1.1); sk.hide(/Tops/); sk.hide(/HAIR_03/);
  const tl = new Tailor(sk), ramp = [H.shade, H.color, '#ffffff'];
  await paintByPlace(tl, /Body/, (x, y, z, part) => { if (part & (HAND | ARM)) return Math.abs(x) > 0.44 ? SKY : ICE; if (part & HEAD || y > 1.235) return null; return y > 0.93 ? ICE : NAVY; });
  await tl.rest();
  const fT = tl.field(TORSO, { lo: 0.86, hi: 1.22, from: /Body/ }); await tl.rest(); const hf = tl.field(HEAD, { lo: 1.3, hi: 1.57, nt: 24, from: /HAIR|Face/ }); colliders(tl, sk);
  await tl.rest();
  // coat body and sleeves
  const cut = 0.118, rJ = tl.region(760, 420, (p) => { p.grad([[0, light(ICE, 0.3)], [0.6, ICE], [1, mix(ICE, SKY, 0.18)]]); for (const s of [-1, 1]) { p.folds(4, S1, { seed: 14 + s, from: s < 0 ? 0.1 : 0.6, to: s < 0 ? 0.4 : 0.9, top: 0.4, len: 0.5, wid: 0.02, slant: -s * 0.2 }); p.line([[s * 1.62, 1.22], [s * 1.5, 1.1], [s * 1.5, 0.94]], S1, 3); } }, [-3.5, 3.5, 1.25, 0.93]);
  const rS = tl.region(420, 520, (p) => { p.grad([[0, ICE], [0.7, ICE], [1, mix(ICE, SKY, 0.3)]]); p.folds(6, S1, { seed: 9, top: 0.42, len: 0.2, wid: 0.08, slant: 0.9 }); p.folds(5, S1, { seed: 21, top: 0.7, len: 0.2, wid: 0.08, slant: -0.8 }); p.band(0.36, 0.374, SKY, shade(SKY, 0.4)); p.band(0.382, 0.388, NAVY, NAVY, 0); }, [-PI - 0.3, PI + 0.6, 0.1, 0.43]);
  await tl.rest();
  tl.shell({ parts: TORSO | ARM | NECK, relax: 12, thick: 0.006, lining: PALE, cut: [(p) => 1.225 - p.y - 0.2 * Math.max(0, p.z), (p) => p.y - 0.94, (p) => 0.425 - Math.abs(p.x)], ease: (p) => { const x = Math.abs(p.x); return x < cut ? 0.011 : 0.01 + 0.026 * smooth(0.24, 0.42, x); },
    charts: [{ keep: (p) => cut - Math.abs(p.x), region: rJ, map: torsoMap(0.005), wrap: TAU, place: (x, y, z) => { if (z < 0) return null; const d = Math.abs(x + 0.0); return d < 0.028 ? (d < 0.0022 ? shade(NAVY, 0.3) : d < 0.0245 ? NAVY : GOLD) : null; } }, { keep: (p) => Math.abs(p.x) - cut, region: rS, map: armMap(1.2, 0), wrap: TAU }] });
  const rF = furRegion(tl, '#ffffff', '#8fb8e8');
  await tl.rest();
  for (const s of [1, -1]) { const fa = tl.field(ARM, { axis: 'x', lo: 0.36, hi: 0.46, nt: 6, side: s, from: /Body/ }), pts = []; for (let i = 0; i < 9; i++) pts.push(fa.p(0.425, i / 9 * TAU, 0.03)); fur(tl, rF, pts, 0.017, { closed: true, up: V(s, 0, 0), nv: 22, nu: 8, parts: ARM, from: /Body/, half: s }); }
  for (const y of [1.15, 1.095, 1.04, 0.99]) for (const s of [-1, 1]) { const p = fT.p(y, s * 0.42, 0.013); tl.solid(new THREE.SphereGeometry(0.0095, 8, 6), 'body' && ((q) => normal(tl._near(q, TORSO))), GOLD, { x: p.x, y, z: p.z, sz: 0.6 }); }
  await tl.rest();
  // skirt of the coat, open at the front, with contour lines like one of her maps
  const rK = tl.region(1000, 380, (p) => { p.grad([[0, ICE], [0.55, light(ICE, 0.1)], [1, mix(ICE, SKY, 0.45)]]); p.folds(18, S1, { seed: 31, top: 0.02, len: 0.75, wid: 0.012 });
    const c = p.c; c.save(); for (let i = 0; i < 6; i++) { const pts = []; for (let k = 0; k <= 60; k++) { const u = k / 60; pts.push([u, 0.9 - i * 0.055 - 0.05 * (1 + i * 0.25) * Math.sin(u * 19 + i * 0.35) * Math.sin(u * 7 + 1) - 0.02 * Math.sin(u * 43)]); } p.line(pts, i % 3 === 0 ? SKY : mix(SKY, ICE, 0.45), i % 3 === 0 ? 5 : 2.6); } c.restore();
    for (const x of [0.03, 0.97]) { p.line([[x, 0], [x, 1]], GOLD, 5, false); } for (const x of [0.012, 0.988]) p.line([[x, 0], [x, 1]], NAVY, 24, false); for (const x of [0.17, 0.83]) needleMark(p, x, 0.42, 44, NAVY, SKY); });
  const rKi = tl.region(300, 120, (p) => { p.grad([[0, shade(NAVY, 0.3)], [1, light(NAVY, 0.18)]]); p.folds(14, shade(NAVY, 0.6), { seed: 5, len: 0.9, wid: 0.015 }); });
  const a0 = 0.2, KP = (u, v) => { const a = lerp(a0, TAU - a0, u), y = lerp(0.965, 0.6 - 0.035 * (0.5 - 0.5 * Math.cos(a)), v), b = fT.p(Math.max(y, 0.93), a, 0.014), w = 1 + 0.1 * Math.sin(u * 44) * smooth(0.2, 1, v); b.y = y; return b.add(V(Math.sin(a) * 0.74, 0, Math.cos(a)).multiplyScalar((0.018 * smooth(0, 0.2, v) + 0.13 * Math.pow(v, 0.85)) * w)); };
  const sk1 = hang(tl, 'hips', KP, { across: 9, seg: 3, nu: 52, nv: 10, region: rK, liningRegion: rKi, lining: NAVY, stiff: 1.6, stiffEnd: 0.8, gravity: 0.25, drag: 0.45, hit: 0.035, blend: 0.14 });
  const hem = []; for (let i = 0; i <= 40; i++) hem.push(KP(i / 40, 0.985)); fur(tl, rF, hem, 0.019, { nv: 84, nu: 8, weights: (p, u, v) => sk1.W(p, v, 0.985) });
  await tl.rest();
  // belt with a compass
  const bp = belt(tl, fT, 0.95, 0.982, 0.021, NAVY, GOLD, { buckle: 0, holes: false }); tl.solid(new THREE.CylinderGeometry(0.03, 0.03, 0.01, 18), () => [['spine', 0.5], ['hips', 0.5]], GOLD, { x: 0, y: bp.y, z: bp.z + 0.003, rx: PI / 2 }); const rC = tl.region(110, 110, (p) => { p.fill(ICE); needleMark(p, 0.5, 0.5, 46, NAVY, SKY); }); tl.solid(new THREE.CircleGeometry(0.024, 18), () => [['spine', 0.5], ['hips', 0.5]], rC, { x: 0, y: bp.y, z: bp.z + 0.0095 }, false);
  await tl.rest();
  // capelet
  const CAPE = o.cape.color, INNER = o.cape.inner, rCp = tl.region(760, 260, (p) => { p.grad([[0, light(CAPE, 0.12)], [0.4, CAPE], [1, shade(CAPE, 0.12)]]); p.folds(13, shade(CAPE, 0.5), { seed: 4, top: 0.25, len: 0.7, wid: 0.014, lip: light(CAPE, 0.18) }); p.line([[0, 0.9], [1, 0.9]], SKY, 9, false); p.line([[0, 0.83], [1, 0.83]], SKY, 3, false); needleMark(p, 0.5, 0.56, 46, GOLD, SKY); const c = p.c; for (let i = 0; i < 30; i++) { const x = (i + 0.5) / 30; p.poly([[x, 0.93], [x + 0.008, 0.965], [x, 1], [x - 0.008, 0.965]], ICE); } });
  const rCi = tl.region(200, 80, (p) => { p.grad([[0, shade(INNER, 0.35)], [1, INNER]]); p.folds(10, shade(INNER, 0.3), { seed: 6, len: 0.9, wid: 0.02 }); });
  const ca = 0.5, CP = (u, v) => { const a = lerp(ca, TAU - ca, u), s = Math.abs(Math.sin(a)), q = smooth(0, 0.42, v), rx = lerp(0.062, 0.175, q) + 0.035 * v, rz = lerp(0.058, 0.112, q) + 0.06 * v, y = lerp(1.238, 1.205 - 0.02 * (1 - s), q) - 0.235 * Math.max(0, v - 0.28) / 0.72 * (1 - 0.12 * Math.cos(a)), w = 1 + 0.05 * Math.sin(u * 34) * smooth(0.4, 1, v); return V(Math.sin(a) * rx * w, y, Math.cos(a) * rz * w - 0.012); };
  await tl.rest();
  hang(tl, 'chest', CP, { across: 7, seg: 3, nu: 40, nv: 11, region: rCp, liningRegion: rCi, lining: INNER, v0: 0.3, stiff: 0.9, stiffEnd: 0.5, gravity: 0.3, drag: 0.45, hit: 0.02, cols: ['armL', 'armR', 'chest'] });
  const col = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; col.push(V(Math.sin(a) * 0.069, 1.243 - 0.03 * (0.5 + 0.5 * Math.cos(a)), Math.cos(a) * 0.066 - 0.003)); } fur(tl, rF, col, 0.024, { closed: true, nv: 34, nu: 9, weights: () => [['chest', 0.75], ['neck', 0.25]] });
  tl.solid(new THREE.OctahedronGeometry(0.016), 'chest', SKY, { x: 0, y: 1.196, z: 0.092, sz: 0.6 }); for (const s of [-1, 1]) tl.solid(new THREE.SphereGeometry(0.009, 8, 6), 'chest', GOLD, { x: s * 0.02, y: 1.196, z: 0.088 });
  await tl.rest();
  // satchel, strap and rolled maps
  const LEATHER = '#8a5f4a', bag = V(0.205, 0.82, -0.035), wh = () => [['hips', 1]];
  tl.sheet({ P: (u, v) => { const a = lerp(-2.6, 1.35, v), y = lerp(1.2, 0.94, (Math.sin(lerp(-PI / 2, PI / 2, v)) + 1) / 2), b = fT.p(y, a, 0.026); return b.add(V(0, (u - 0.5) * 0.026, 0)); }, nu: 2, nv: 26, region: tl.region(40, 300, (p) => { p.fill(LEATHER); for (const x of [0.12, 0.88]) p.line([[x, 0], [x, 1]], light(LEATHER, 0.45), 2.5, false, [9, 6]); }), parts: TORSO, lining: shade(LEATHER, 0.3), flip: true, thick: 0.004 });
  tl.solid(block(0.06, 0.125, 0.15, 0.3), wh, LEATHER, { x: bag.x, y: bag.y, z: bag.z, rz: 0.16 }); tl.solid(block(0.066, 0.07, 0.158, 0.3), wh, shade(LEATHER, 0.22), { x: bag.x + 0.004, y: bag.y + 0.032, z: bag.z, rz: 0.16 }); tl.solid(new THREE.CylinderGeometry(0.013, 0.013, 0.008, 12), wh, GOLD, { x: bag.x + 0.037, y: bag.y + 0.006, z: bag.z, rz: PI / 2 + 0.16 });
  for (const [z, h, c] of [[-0.035, 0.1, '#fbf0d8'], [0.0, 0.13, '#eadfc4'], [0.03, 0.085, '#fbf0d8']]) { tl.solid(new THREE.CylinderGeometry(0.0125, 0.0125, h, 10), wh, c, { x: bag.x - 0.012, y: bag.y + 0.055 + h / 2, z: bag.z + z, rz: 0.12, rx: z * 3 }); tl.solid(new THREE.CylinderGeometry(0.0138, 0.0138, 0.012, 10), wh, SKY, { x: bag.x - 0.012, y: bag.y + 0.055 + h * 0.6, z: bag.z + z, rz: 0.12, rx: z * 3 }); }
  await tl.rest();
  // boots with fur tops
  const rB = tl.region(280, 360, (p) => { p.grad([[0, light(NAVY, 0.16)], [0.5, NAVY], [1, shade(NAVY, 0.25)]]); p.folds(5, shade(NAVY, 0.5), { seed: 6, top: 0.55, len: 0.2, wid: 0.09, slant: 1.4, lip: light(NAVY, 0.25) }); for (let i = 0; i < 6; i++) { const y = 0.16 + i * 0.035; p.line([[-0.42, y], [0, y + 0.018], [0.42, y]], SKY, 5, false); } p.line([[0, 0.4], [0, 0.1]], shade(NAVY, 0.6), 3, false); }, [-3.5, 3.5, 0.4, 0.1]);
  boots(tl, sk, { top: 0.385, col: NAVY, region: rB });
  await tl.rest();
  for (const s of [1, -1]) { const fl = tl.field(LEG, { lo: 0.32, hi: 0.44, nt: 6, side: s, from: /Body/ }), pts = []; for (let i = 0; i < 10; i++) pts.push(fl.p(0.388, i / 10 * TAU, 0.017)); fur(tl, rF, pts, 0.02, { closed: true, nv: 26, nu: 8, parts: LEG, from: /Body/, half: s }); }
  await tl.rest();
  // low twin tails, bound three times with ribbon so they fall in soft links
  const rH = tl.region(220, 480, (p) => { p.hair(ramp, { band: 2, seed: 11, n: 34 }); for (let i = 0; i < 4; i++) { p.rect(0, i / 4 - 0.03, 1, i / 4 + 0.03, H.shade); for (let k = 0; k < 9; k++) { const h = 0.02 + 0.018 * ((k * 5) % 4), y = i / 4 + 0.085; p.poly([[k / 9, y], [(k + 0.4) / 9, y - h], [(k + 0.95) / 9, y], [(k + 0.55) / 9, y + h * 0.8]], '#ffffff'); } } p.fade(mix(H.shade, SKY, 0.55), 0.5, 1, 0.7); }), rH2 = tl.region(200, 300, (p) => p.hair(ramp, { band: 2, seed: 5, n: 34 }));
  await tl.rest();
  for (const s of [1, -1]) {
    const path = [V(s * 0.08, 1.4, -0.075), V(s * 0.128, 1.36, -0.1), V(s * 0.178, 1.25, -0.115), V(s * 0.195, 1.12, -0.12), V(s * 0.19, 0.99, -0.12), V(s * 0.192, 0.87, -0.115)], n = path.length - 1, c = new THREE.CatmullRomCurve3(path, false, 'centripetal'), ch = tl.chain('head', path, { stiff: 1.1, stiffEnd: 0.4, gravity: 0.35, drag: 0.35, hit: 0.045, cols: ['armL', 'armR', 'chest', 'hip'] }), W = (v) => Tailor.along(ch, v * n), up = () => V(s, 0, 0.4);
    const R1 = (v) => { const link = Math.pow(Math.abs(Math.sin(v * PI * 4)), 0.75), w = lerp(0.024, 0.05 - 0.014 * v, link); return [w, w * 0.78]; };
    tl.sheet({ P: tube(path, (v) => R1(v * 0.98), { up }), nu: 12, nv: 40, closed: true, region: rH, weights: (p, u, v) => W(v), capTop: true, capEnd: true });
    for (const v of [0.25, 0.5, 0.75, 0.99]) { const q = c.getPoint(v), T = c.getTangent(v), M = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), T)).setPosition(q); tl.solid(new THREE.CylinderGeometry(0.0255, 0.0255, 0.026, 14), () => W(v), NAVY, M); tl.solid(new THREE.TorusGeometry(0.0258, 0.0035, 6, 14).rotateX(PI / 2), () => W(v), SKY, M, false); }
    const e = c.getPoint(0.99); for (const [dx, dz, L] of [[0.0, 0, 0.13], [0.028, 0.014, 0.1], [-0.024, -0.014, 0.09]]) lock(tl, rH2, [e, e.clone().add(V(s * dx * 0.8, -L * 0.5, dz)), e.clone().add(V(s * dx * 1.2, -L, dz * 1.6))], 0.024, { up, flat: 0.6, root: 0.6, weights: () => W(1) });
  }
  await tl.rest();
  for (const s of [1, -1]) for (const [a, y0, y1, t] of [[2.75, 1.52, 1.3, 0.1], [2.25, 1.5, 1.3, 0.1]]) flick(tl, rH2, hf, s * a, y0, y1, 0.012, a < 2 ? 0.026 : 0.036, { turn: s * t, rise: 0 }); flick(tl, rH2, hf, PI, 1.52, 1.3, 0.012, 0.038, { rise: 0 });
  await tl.rest();
  // earmuffs
  const band = []; for (let i = 0; i <= 12; i++) { const t = lerp(-1.62, 1.62, i / 12); band.push(V(Math.sin(t) * 0.116, 1.42 + Math.cos(t) * 0.132, 0.008)); } tl.sheet({ P: tube(band, () => [0.0065, 0.009], { up: V(0, 0, 1) }), nu: 8, nv: 24, closed: true, region: tl.swatch(GOLD), weights: 'head', capTop: true, capEnd: true });
  await tl.rest();
  for (const s of [1, -1]) { const q = new THREE.IcosahedronGeometry(0.043, 3), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const v = V(P.getX(i), P.getY(i), P.getZ(i)), k = 1 + 0.07 * Math.sin(v.x * 260 + 1) * Math.sin(v.y * 240) + 0.05 * Math.sin(v.z * 300 + v.y * 90); P.setXYZ(i, v.x * k, v.y * k, v.z * k); } q.computeVertexNormals(); tl.solid(q, 'head', tl.swatch('#eef7ff', 0.25), { x: s * 0.118, y: 1.405, z: 0.008, sx: 0.72 }); tl.solid(new THREE.CylinderGeometry(0.022, 0.026, 0.012, 16), 'head', SKY, { x: s * 0.15, y: 1.405, z: 0.008, rz: PI / 2 }); }

  tl.build({ shadeTint: '#b6b8e0' });
  drawEyes(sk, m.eyes.color, '#9fe8ff', { pupil: 0.28 }); await tl.rest(); lashes(sk, '#24305e', mix(H.shade, NAVY, 0.35)); face(sk, (g, W, Hh) => blush(g, W, Hh, '#ffa9b8', 0.625, 0.185, 0.35));
  sk.tint(/Shoes/, [shade(NAVY, 0.45), NAVY, light(NAVY, 0.4)], 1); celLook(sk); hairLine(sk, mix(H.shade, NAVY, 0.6));
};

// =============================================================================
// TOCK — Self-Appointed Stormwright: boxy violet workshop coat, huge yellow gloves, goggles, gadget pack with a jar of thunder
// =============================================================================
DRESS.tock = async (sk, m, o) => {
  const PUR = o.top, YEL = o.trim, PANT = o.bottom, BOOT = o.boots, TEAL = o.accent, H = m.hair, CREAM = '#fff3d6', BRASS = '#d9a24a', LEA = '#7a5448';
  const HS = 1.32, Y = (y) => 1.277 + (y - 1.277) * HS / 1.16; headSize(sk, HS); for (const n of ['leftHand', 'rightHand']) sk.bones[n].scale.setScalar(1.28); sk.group.updateMatrixWorld(true); sk.hide(/AccessoryNeck/);
  const tl = new Tailor(sk), ramp = [mix(H.shade, INK, 0.15), H.color, light(H.color, 0.55)], ALL = /Body|Tops/;
  await paintByPlace(tl, /Tops/, (x, y, z) => { if (Math.abs(x) > 0.108) return PUR; if (z > 0 && Math.abs(x) < (y - 1.09) * 0.55) return CREAM; if (y > 1.195) return CREAM; if (z > 0 && Math.abs(x) < 0.0025) return shade(TEAL, 0.5); const d = z > 0 ? Math.abs(x) - (y - 1.09) * 0.55 : 1; return d < 0.008 ? YEL : Math.abs(((x + y) * 40) % 2) < 0.16 || Math.abs(((x - y) * 40) % 2) < 0.16 ? shade(TEAL, 0.28) : TEAL; }, 0.35);
  await paintByPlace(tl, /Body/, (x, y, z, part) => { if (part & (HAND | ARM)) return Math.abs(x) > 0.43 ? YEL : CREAM; return y < 0.9 ? PANT : null; });
  await tl.rest();
  const fT = tl.field(TORSO, { lo: 0.88, hi: 1.18, from: ALL }); await tl.rest(); const hf = tl.field(HEAD, { lo: 1.25, hi: 1.6, nt: 26, from: /HAIR|Face/ }); colliders(tl, sk);
  await tl.rest();
  // coat: loose body, wide sleeves, skirts to the knee
  const open = (y) => 0.036 + 0.045 * smooth(1.05, 1.19, y), edge = (x, y, z) => (z > 0 ? Math.abs(x) - open(y) : 1), S = shade(PUR, 0.4), L = light(PUR, 0.2);
  const rJ = tl.region(720, 420, (p) => { p.grad([[0, light(PUR, 0.1)], [0.6, PUR], [1, PUR]]); for (const s of [-1, 1]) p.folds(4, S, { seed: 4 + s, from: s < 0 ? 0.08 : 0.6, to: s < 0 ? 0.4 : 0.92, top: 0.4, len: 0.5, wid: 0.02, slant: -s * 0.2, lip: L }); }, [-3.5, 3.5, 1.23, 0.93]);
  await tl.rest();
  tl.shell({ from: /Tops/, parts: TORSO | ARM | NECK, relax: 12, thick: 0.008, lining: TEAL, shape: straight(open), cut: [(p) => 1.205 - p.y - 0.2 * Math.max(0, p.z), (p) => p.y - 0.94, (p) => 0.13 - Math.abs(p.x), (p) => edge(p.x, p.y, p.z)], ease: (p) => lerp(0.014 + 0.008 * smooth(1.1, 0.96, p.y), 0.003, smooth(0.095, 0.125, Math.abs(p.x))), charts: [{ region: rJ, map: torsoMap(0), wrap: TAU, place: (x, y, z) => { const d = edge(x, y, z); return d < 0.012 ? YEL : d < 0.0155 ? INK : null; } }] });
  const rS = tl.region(420, 420, (p) => { p.grad([[0, PUR], [1, PUR]]); p.folds(6, S, { seed: 9, top: 0.35, len: 0.25, wid: 0.08, slant: 0.9, lip: L }); p.folds(5, S, { seed: 21, top: 0.65, len: 0.25, wid: 0.08, slant: -0.8, lip: L }); });
  await tl.rest();
  for (const s of [1, -1]) {
    const fa = tl.field(ARM, { axis: 'x', lo: 0.12, hi: 0.46, nt: 16, side: s, from: ALL, blur: 3 }), e = (v) => lerp(0.017, 0.036, smooth(0.2, 1, v));
    tl.sheet({ P: (u, v) => { const x = lerp(0.105, 0.385, v), q = fa.p(x, u * TAU, e(v), Math.max(0.15, x)); return q; }, nu: 22, nv: 16, closed: true, region: rS, parts: ARM | TORSO, from: ALL, half: s, lining: TEAL, flip: s < 0 });
    tl.sheet({ P: (u, v) => fa.p(lerp(0.35, 0.392, v), u * TAU, 0.044 + 0.004 * v), nu: 22, nv: 2, closed: true, region: cuffRegion(tl, YEL, TEAL), parts: ARM, from: /Body/, half: s, lining: TEAL, flip: s < 0 });
    // gauntlets and the big rubber gloves
    const fh = tl.field(ARM | HAND, { axis: 'x', lo: 0.38, hi: 0.53, nt: 10, side: s, from: /Body/ }); tl.sheet({ P: (u, v) => fh.p(lerp(0.485, 0.39, v), u * TAU, 0.008 + 0.022 * v), nu: 20, nv: 5, closed: true, region: cuffRegion(tl, YEL, PUR), parts: ARM | HAND, from: /Body/, half: s, lining: shade(YEL, 0.4), flip: s > 0 });
    const rG = tl.regions.get('glove') || tl.region(260, 260, (p) => { p.grad([[0, light(YEL, 0.25)], [1, YEL]]); p.folds(6, shade(YEL, 0.3), { seed: 8, top: 0.1, len: 0.3, wid: 0.04 }); }, [-PI - 0.3, PI + 0.6, 0.44, 0.68]); tl.regions.set('glove', rG);
    tl.shell({ parts: HAND, relax: 3, lining: null, cut: [(p) => p.x * s, (p) => Math.abs(p.x) - 0.462], ease: 0.0075, minEase: 0.9, charts: [{ region: rG, map: armMap(1.16, 0.02), wrap: TAU }] });
  }
  const rK = tl.region(900, 360, (p) => { p.grad([[0, PUR], [1, shade(PUR, 0.1)]]); p.folds(12, S, { seed: 31, top: 0, len: 0.8, wid: 0.014, lip: L }); p.line([[0, 0.955], [1, 0.955]], INK, 34, false); p.line([[0, 0.96], [1, 0.96]], YEL, 27, false); for (const x of [0.012, 0.988]) p.line([[x, 0], [x, 1]], YEL, 20, false); cogMark(p, 0.5, 0.56, 62, YEL, PUR);
    for (const x of [0.16, 0.84]) { p.rect(x - 0.075, 0.24, x + 0.075, 0.66, INK); p.rect(x - 0.071, 0.252, x + 0.071, 0.648, light(PUR, 0.12)); p.rect(x - 0.075, 0.24, x + 0.075, 0.33, YEL); p.line([[x - 0.075, 0.335], [x + 0.075, 0.335]], INK, 4, false); } p.line([[0.33, 0.7], [0.4, 0.66], [0.41, 0.8], [0.34, 0.84], [0.33, 0.7]], shade(TEAL, 0.5), 5, false); p.poly([[0.33, 0.7], [0.4, 0.66], [0.41, 0.8], [0.34, 0.84]], TEAL); p.line([[0.33, 0.7], [0.4, 0.66], [0.41, 0.8], [0.34, 0.84], [0.33, 0.7]], CREAM, 3, false, [8, 6]); });
  const rKi = tl.region(300, 120, (p) => { p.grad([[0, shade(TEAL, 0.4)], [1, TEAL]]); p.folds(12, shade(TEAL, 0.35), { seed: 5, len: 0.9, wid: 0.015 }); });
  const a0 = 0.34; hang(tl, 'hips', (u, v) => { const a = lerp(a0, TAU - a0, u), y = lerp(0.965, 0.53, v), b = fT.p(Math.max(y, 0.94), a, 0.024), w = 1 + 0.06 * Math.sin(u * 30) * smooth(0.2, 1, v); b.y = y; return b.add(V(Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.088 * v * w)); }, { across: 8, seg: 3, nu: 40, nv: 10, region: rK, liningRegion: rKi, lining: TEAL, stiff: 1.5, stiffEnd: 0.9, gravity: 0.25, drag: 0.45, hit: 0.03, blend: 0.14, thick: 0.008 });
  await tl.rest();
  // standing collar
  const fc = (u, v) => { const a = lerp(0.55, TAU - 0.55, u), k = 0.5 - 0.5 * Math.cos(a); return V(Math.sin(a) * lerp(0.075, 0.1, v), lerp(1.175, 1.222 + 0.03 * k, v), Math.cos(a) * lerp(0.068, 0.092, v) - 0.004); }; tl.sheet({ P: fc, nu: 20, nv: 4, region: tl.region(300, 60, (p) => { p.fill(PUR); p.rect(0, -0.1, 1, 0.22, YEL); p.rect(0, 0.8, 1, 1.1, YEL); }), lining: TEAL, weights: () => [['chest', 0.8], ['neck', 0.2]], flip: true });
  await tl.rest();
  // trousers: loose legs with a turned-up teal cuff
  const rP = tl.region(420, 420, (p) => { p.grad([[0, PANT], [1, light(PANT, 0.08)]]); p.folds(6, shade(PANT, 0.55), { seed: 6, top: 0.35, len: 0.2, wid: 0.06, slant: 1, lip: light(PANT, 0.18) }); p.folds(6, shade(PANT, 0.55), { seed: 7, top: 0.7, len: 0.2, wid: 0.06, slant: -1, lip: light(PANT, 0.18) }); }, [-3.5, 3.5, 0.9, 0.12]);
  await tl.rest();
  for (const s of [1, -1]) {
    tl.shell({ from: /Bottoms/, parts: LEG, relax: 7, lining: shade(PANT, 0.4), cut: [(p) => p.x * s, (p) => 0.86 - p.y, (p) => p.y - 0.15], ease: (p) => 0.008 + 0.012 * smooth(0.5, 0.2, p.y), charts: [{ region: rP, map: (p) => [Math.atan2((p.x - s * 0.045) * s, p.z), p.y], wrap: TAU, place: (x, y, z) => { if (z < 0.005) return null; const q = Math.max(Math.abs(x - s * 0.043) / 0.03, Math.abs(y - 0.435) / 0.038); return q > 1 ? null : q > 0.88 ? shade(YEL, 0.55) : q > 0.72 && q < 0.8 && ((x + y) * 160 % 2 + 2) % 2 < 1.2 ? PUR : YEL; } }] });
    const fl = tl.field(LEG | FOOT, { lo: 0.05, hi: 0.24, nt: 10, side: s, from: /Bottoms|Body/ }); tl.sheet({ P: (u, v) => fl.p(lerp(0.2, 0.15, v), u * TAU, 0.02 + 0.004 * v), nu: 22, nv: 2, closed: true, region: cuffRegion(tl, TEAL, YEL), parts: LEG, half: s, lining: shade(TEAL, 0.3) });
    const c = (t) => [s * 0.034, lerp(0.03, -0.02, smooth(0.04, 0.12, t))]; tl.sheet({ P: (u, v) => { const y = lerp(0.155, 0.06, v), a = u * TAU, q = c(y); return V(q[0] + Math.sin(a) * (0.05 + 0.004 * v), y, -0.018 + Math.cos(a) * (0.055 + 0.004 * v)); }, nu: 18, nv: 4, closed: true, region: cuffRegion(tl, BOOT, YEL), parts: LEG | FOOT, half: s, from: /Body/, lining: shade(BOOT, 0.3) });
  }
  await tl.rest();
  // gadget pack: case, jar of thunder, dial, coil and straps
  const C = V(0, 1.045, -0.175), wc = () => [['chest', 1]], B = (g, c, a, l) => tl.solid(g, wc, c, { ...a, x: C.x + (a.x || 0), y: C.y + (a.y || 0), z: C.z + (a.z || 0) }, l);
  B(block(0.22, 0.25, 0.1, 0.28), LEA, {}); B(block(0.17, 0.09, 0.05, 0.3), shade(LEA, 0.18), { y: -0.06, z: -0.055 }); for (const x of [-0.07, 0.07]) { B(block(0.02, 0.27, 0.112, 0.2), shade(LEA, 0.45), { x }); B(frame(0.03, 0.026, 0.006, 0.006), BRASS, { x, y: 0.0, z: -0.064 }); }
  B(new THREE.CylinderGeometry(0.036, 0.036, 0.014, 18), BRASS, { x: 0, y: 0.045, z: -0.053, rx: PI / 2 }); const rD = tl.region(90, 90, (p) => { p.fill(CREAM); for (let i = 0; i < 9; i++) { const t = -2.2 + i * 0.55; p.line([[0.5 + Math.sin(t) * 0.36, 0.5 - Math.cos(t) * 0.36], [0.5 + Math.sin(t) * 0.45, 0.5 - Math.cos(t) * 0.45]], i > 6 ? '#e8432e' : INK, 4, false); } p.line([[0.5, 0.55], [0.74, 0.26]], '#e8432e', 6, false); p.dot(0.5, 0.52, 6, INK); }); B(new THREE.CircleGeometry(0.03, 18), rD, { y: 0.045, z: -0.0605, ry: PI }, false);
  B(new THREE.CylinderGeometry(0.044, 0.05, 0.02, 14), BRASS, { x: 0.035, y: 0.135 }); B(new THREE.CylinderGeometry(0.03, 0.042, 0.018, 14), BRASS, { x: 0.035, y: 0.225 }); for (let i = 0; i < 4; i++) { const t = i * PI / 2 + 0.7; B(new THREE.CylinderGeometry(0.003, 0.003, 0.08, 5), BRASS, { x: 0.035 + Math.sin(t) * 0.041, y: 0.178, z: Math.cos(t) * 0.041 }); }
  const coil = []; for (let i = 0; i <= 30; i++) { const t = i / 30; coil.push(V(C.x - 0.065 + Math.sin(t * 26) * 0.014, C.y + 0.12 + t * 0.09, C.z + Math.cos(t * 26) * 0.014)); } tl.sheet({ P: tube(coil, () => [0.004, 0.004], { up: V(0, 1, 0.1) }), nu: 5, nv: 70, closed: true, region: tl.swatch(TEAL), weights: 'chest' }); B(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 6), BRASS, { x: -0.065, y: 0.18 }); B(new THREE.SphereGeometry(0.017, 12, 8), YEL, { x: -0.065, y: 0.255 });
  B(new THREE.CylinderGeometry(0.024, 0.024, 0.13, 12), TEAL, { x: 0.128, y: -0.03 }); B(new THREE.CylinderGeometry(0.0265, 0.0265, 0.016, 12), BRASS, { x: 0.128, y: 0.032 }); B(new THREE.CylinderGeometry(0.0265, 0.0265, 0.016, 12), BRASS, { x: 0.128, y: -0.09 }); B(new THREE.TorusGeometry(0.03, 0.007, 7, 16), BRASS, { x: -0.122, y: -0.03, ry: PI / 2 }); B(block(0.012, 0.09, 0.016, 0.3), BRASS, { x: -0.124, y: -0.1 });
  await tl.rest();
  tl.shell({ from: /Tops/, parts: TORSO | ARM | NECK, relax: 8, thick: 0.007, lining: LEA, cut: [(p) => 0.106 - Math.abs(p.x), (p) => Math.abs(p.x) - 0.076, (p) => p.y - (p.z > 0 ? 1.0 : 0.98)], ease: 0.03, shape: (p, p0) => { p.x = p0.x; }, charts: [{ region: tl.region(120, 200, (p) => p.grad([[0, light(LEA, 0.15)], [1, LEA]]), [0.07, 0.11, 1.25, 0.96]), map: (p) => [Math.abs(p.x), p.y] }] });
  const jar = V(C.x + 0.035, C.y + 0.178, C.z), at = sk.attach.chest, jp = inside(at, jar); const glass = glowing(sk, at, new THREE.CylinderGeometry(0.036, 0.036, 0.075, 14), '#fff27a', jp); void glass; const boltG = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.01, 0.034, 0), V(0.016, 0.01, 0), V(-0.016, 0.0, 0), V(0.01, -0.034, 0)], false, 'catmullrom', 0), 12, 0.004, 5); for (const t of [0, 1.57, 3.14, 4.71]) { const b = glowing(sk, at, boltG, '#ffffff', jp.clone().add(V(Math.sin(t) * 0.035, 0, Math.cos(t) * 0.035))); b.rotation.y = t; } halo(sk, at, jp, 0.1, '#fff27a', 0.45);
  await tl.rest();
  // hair: loose tufts in every direction, and one that looks like a spark
  const rH = tl.region(220, 340, (p) => p.hair(ramp, { band: 0.36, seed: 7 })), F = (a, y0, y1, out, w, q) => flick(tl, rH, hf, a, y0, y1, out, w, q), hy = Y;
  await tl.rest();
  for (const s of [1, -1]) { F(s * 1.45, hy(1.46), hy(1.34), 0.06, 0.028, { turn: s * 0.4, rise: 0.03 }); F(s * 2.0, hy(1.475), hy(1.38), 0.07, 0.032, { turn: -s * 0.3, rise: 0.04 }); F(s * 2.6, hy(1.48), hy(1.4), 0.075, 0.032, { turn: s * 0.3, rise: 0.05 }); F(s * 1.7, hy(1.4), hy(1.28), 0.05, 0.028, { turn: s * 0.3, rise: 0.012 }); F(s * 2.35, hy(1.41), hy(1.28), 0.06, 0.032, { turn: s * 0.25, rise: 0.02 }); F(s * 0.9, hy(1.485), hy(1.45), 0.045, 0.024, { turn: s * 0.6, rise: 0.05 }); }
  F(PI, hy(1.48), hy(1.36), 0.07, 0.034, { rise: 0.035, turn: 0.2 }); F(PI + 0.1, hy(1.4), hy(1.26), 0.05, 0.03, { rise: 0.005 });
  { const z = [V(0, Y(1.47), 0.01), V(0.014, Y(1.51), 0.004), V(-0.018, Y(1.523), 0.008), V(0.012, Y(1.572), 0.012)], c = new THREE.CurvePath(); for (let i = 0; i < 3; i++) c.add(new THREE.LineCurve3(z[i], z[i + 1])); const w = (v) => [0.013 * (v < 0.7 ? 1 : (1 - v) / 0.3), 0.007 * (v < 0.7 ? 1 : (1 - v) / 0.3)]; tl.sheet({ P: (u, v) => { const p = c.getPoint(Math.min(v, 0.9999)), a = -u * TAU, q = w(v); return p.add(V(Math.cos(a) * q[0], 0, 0)).add(V(0, 0, -Math.sin(a) * q[1])); }, nu: 8, nv: 18, closed: true, region: rH, weights: 'head' }); }
  await tl.rest();
  // goggles pushed up over the fringe
  const gy = (a) => Y(1.446) - 0.018 * Math.cos(a), rBd = tl.region(300, 40, (p) => { p.fill(LEA); p.line([[0, 0.12], [1, 0.12]], light(LEA, 0.45), 3, false, [9, 6]); p.line([[0, 0.88], [1, 0.88]], light(LEA, 0.45), 3, false, [9, 6]); });
  tl.sheet({ P: (u, v) => { const a = u * TAU; return hf.p(gy(a) + lerp(0.015, -0.015, v), a, 0.01); }, nu: 40, nv: 2, closed: true, region: rBd, weights: 'head', lining: shade(LEA, 0.3), thick: 0.012 });
  const rLn = tl.region(110, 110, (p) => { p.grad([[0, shade(TEAL, 0.35)], [0.6, TEAL], [1, light(TEAL, 0.5)]]); p.poly([[0.1, 0.62], [0.62, 0.05], [0.8, 0.05], [0.1, 0.85]], '#e8fffb'); p.poly([[0.3, 0.95], [0.95, 0.24], [0.95, 0.34], [0.42, 0.95]], '#c8fff4'); });
  await tl.rest();
  for (const s of [1, -1]) { const a = s * 0.42, p = hf.p(Y(1.432), a, 0.016), ry = a * 0.8, rx = -0.16; const E = (g, c, d, l) => { const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')), n = V(0, 0, d).applyMatrix4(M); M.setPosition(p.clone().add(n)); tl.solid(g, 'head', c, M, l); }; const cyl = new THREE.CylinderGeometry(0.036, 0.041, 0.03, 20); cyl.rotateX(PI / 2); E(cyl, BRASS, 0.004); E(new THREE.TorusGeometry(0.034, 0.0065, 8, 22), YEL, 0.02); E(new THREE.CircleGeometry(0.031, 20), rLn, 0.021, false); }
  { const p = hf.p(Y(1.432), 0, 0.026); tl.solid(block(0.026, 0.014, 0.014, 0.3), 'head', BRASS, { x: 0, y: p.y, z: p.z }); }

  tl.build();
  drawEyes(sk, m.eyes.color, '#ffe95e', { grow: [1.26, 1.42], pupil: 0.27 }); await tl.rest(); lashes(sk, '#3a2a5e', mix(H.shade, INK, 0.2));
  face(sk, (g, W, Hh) => { blush(g, W, Hh, '#ffa07a', 0.64, 0.19, 0.4); g.save(); g.translate(W * 0.665, Hh * 0.68); g.rotate(-0.35); g.fillStyle = '#fff3d6'; g.strokeStyle = '#a8785a'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(-W * 0.034, -W * 0.012, W * 0.068, W * 0.024, W * 0.01); g.fill(); g.stroke(); g.fillStyle = '#ecd2a8'; g.fillRect(-W * 0.012, -W * 0.011, W * 0.024, W * 0.022); g.restore(); });
  sk.tint(/Shoes/, [shade(BOOT, 0.5), BOOT, light(BOOT, 0.3)], 1); if (tl) await tl.rest(); sk.tint(/Bottoms/, [shade(PANT, 0.45), PANT, light(PANT, 0.2)], 1); mood(sk, 'relaxed', 0.3); celLook(sk); hairLine(sk, mix(H.shade, INK, 0.55));
};

// =============================================================================
// MAREN — Hedge-Warden of the Fen Road: long green tunic, leaf skirts, pink-lined cape, flower crown, one pauldron, a braid to the waist
// =============================================================================
DRESS.maren = async (sk, m, o) => {
  const GRN = o.top, CREAM = o.trim, BRN = o.bottom, BOOT = o.boots, PINK = o.accent, H = m.hair, CAPE = o.cape.color, INNER = o.cape.inner, GOLD = '#e0b050', DEEP = shade(GRN, 0.34);
  cutHair(sk, /HAIR_01/, (b) => (b.y0 < 1.28 && b.z1 < 0.062) || Math.max(-b.x0, b.x1) > 0.135); headSize(sk, 1.08); sk.hide(/Bottoms|AccessoryNeck/);
  const tl = new Tailor(sk), ramp = [mix(H.shade, INK, 0.2), H.color, mix(H.color, '#ffc08a', 0.4)], ALL = /Body|Tops/;
  sk.tint(/HAIR/, ramp, 1); await tl.rest(); await paintByPlace(tl, /Tops/, (x, y) => (y < 1.04 ? shade(GRN, 0.3) : CREAM), 0.25); await paintByPlace(tl, /Body/, (x, y, z, part) => { if (part & (HAND | ARM)) return Math.abs(x) > 0.36 ? (Math.abs(x) > 0.632 && !(part & ARM) ? null : BRN) : CREAM; if (part & HEAD || y > 1.3) return null; return y < 1.05 ? shade(BRN, 0.25) : CREAM; });
  await tl.rest();
  const fT = tl.field(TORSO, { lo: 0.96, hi: 1.33, from: ALL }); await tl.rest(); const hf = tl.field(HEAD, { lo: 1.4, hi: 1.68, nt: 24, from: /HAIR|Face/ }); colliders(tl, sk);
  const S = shade(GRN, 0.38), L = light(GRN, 0.22);
  await tl.rest();
  // bodice with laced front
  const neck = (x, y, z) => (z > 0 ? Math.max(1.262 + 0.7 * Math.max(0, Math.abs(x) - 0.058) - y, -1) : 1.33 - y);
  const rJ = tl.region(720, 420, (p) => { p.grad([[0, light(GRN, 0.12)], [0.6, GRN], [1, shade(GRN, 0.12)]]); for (const s of [-1, 1]) { p.folds(4, S, { seed: 4 + s, from: s < 0 ? 0.08 : 0.62, to: s < 0 ? 0.38 : 0.92, top: 0.45, len: 0.5, wid: 0.018, slant: -s * 0.2, lip: L }); p.line([[s * 0.62, 1.3], [s * 0.72, 1.17], [s * 0.5, 1.02]], shade(GRN, 0.5), 3); } for (let i = 0; i < 5; i++) { const y = 1.05 + i * 0.036; p.line([[-0.2, y], [0.2, y + 0.03]], PINK, 5, false); p.line([[0.2, y], [-0.2, y + 0.03]], light(PINK, 0.3), 5, false); for (const s of [-1, 1]) p.dot(s * 0.2, y, 5, GOLD, INK); } }, [-3.5, 3.5, 1.35, 1.0]);
  await tl.rest();
  tl.shell({ from: /Tops/, parts: TORSO | ARM | NECK, relax: 12, thick: 0.007, lining: shade(GRN, 0.4), cut: [(p) => neck(p.x, p.y, p.z), (p) => p.y - 1.01, (p) => 0.132 - Math.abs(p.x)], ease: 0.01, charts: [{ region: rJ, map: torsoMap(0.005), wrap: TAU, place: (x, y, z) => { const d = Math.min(neck(x, y, z), 0.132 - Math.abs(x)); return d < 0.011 ? CREAM : d < 0.014 ? INK : null; } }] });
  await tl.rest();
  // puffed blouse sleeves, bracers
  const rSl = tl.region(360, 300, (p) => { p.grad([[0, CREAM], [0.8, light(CREAM, 0.2)], [1, shade(CREAM, 0.12)]]); p.folds(9, shade(CREAM, 0.28), { seed: 9, top: 0.02, len: 0.4, wid: 0.03 }); p.folds(9, shade(CREAM, 0.28), { seed: 10, top: 0.6, len: 0.4, wid: 0.03 }); }), rBr = tl.region(300, 260, (p) => { p.grad([[0, light(BRN, 0.2)], [1, BRN]]); p.rect(0, -0.1, 1, 0.09, CREAM); p.rect(0, 0.91, 1, 1.1, CREAM); for (const y of [0.3, 0.55, 0.78]) p.band(y - 0.035, y + 0.035, shade(BRN, 0.4)); for (const x of [0.25]) sprig(p, x, 0.86, 90, 0, GRN, PINK); });
  await tl.rest();
  for (const s of [1, -1]) {
    const fa = tl.field(ARM, { axis: 'x', lo: 0.13, hi: 0.54, nt: 18, side: s, from: ALL, blur: 3 });
    tl.sheet({ P: (u, v) => { const x = lerp(0.112, 0.345, v); return fa.p(x, u * TAU, 0.006 + 0.021 * Math.pow(Math.sin(clamp(v, 0, 1) * PI * 0.94 + 0.12), 0.8) * (1 + 0.07 * Math.sin(u * TAU * 7)), Math.max(0.16, x)); }, nu: 28, nv: 14, closed: true, region: rSl, parts: ARM | TORSO, from: ALL, half: s, lining: CREAM, flip: s < 0 });
    tl.sheet({ P: (u, v) => fa.p(lerp(0.325, 0.53, v), u * TAU, lerp(0.016, 0.009, v)), nu: 20, nv: 8, closed: true, region: rBr, parts: ARM, from: /Body/, half: s, lining: shade(BRN, 0.4), flip: s < 0 });
  }
  await tl.rest();
  // long skirt with an embroidered hem, and a row of leaf panels over the hips
  const rK = tl.region(1000, 480, (p) => { p.grad([[0, GRN], [0.7, GRN], [1, shade(GRN, 0.1)]]); p.folds(18, S, { seed: 31, top: 0, len: 0.8, wid: 0.012, lip: L }); p.band(0.93, 1.02, CREAM, INK, 4); p.line([[0, 0.905], [1, 0.905]], PINK, 4, false);
    const pts = []; for (let i = 0; i <= 80; i++) pts.push([i / 80, 0.82 + 0.035 * Math.sin(i / 80 * TAU * 10)]); p.line(pts, CREAM, 5); for (let i = 0; i < 20; i++) sprig(p, (i + 0.5) / 20, 0.82 + (i % 2 ? 0.03 : -0.03), 30, i % 2 ? PI : 0, i % 4 === 1 ? light(GRN, 0.5) : CREAM, i % 2 ? null : PINK); });
  const rKi = tl.region(300, 120, (p) => { p.grad([[0, shade(CREAM, 0.35)], [1, CREAM]]); p.folds(14, shade(CREAM, 0.3), { seed: 5, len: 0.9, wid: 0.015 }); });
  const a0 = 0.13, KP = (u, v) => { const a = lerp(a0, TAU - a0, u), y = lerp(1.03, 0.4 - 0.05 * (0.5 - 0.5 * Math.cos(a)), v), b = fT.p(Math.max(y, 1.0), a, 0.012), w = 1 + 0.09 * Math.sin(u * 46) * smooth(0.25, 1, v); b.y = y; return b.add(V(Math.sin(a), 0, Math.cos(a) * (1 - 0.3 * smooth(0, 1, -Math.cos(a)))).multiplyScalar((0.045 * smooth(0, 0.22, v) + 0.125 * v) * w)); };
  await tl.rest();
  hang(tl, 'hips', KP, { across: 9, seg: 4, nu: 52, nv: 14, region: rK, liningRegion: rKi, lining: CREAM, stiff: 1.5, stiffEnd: 0.6, gravity: 0.3, drag: 0.45, hit: 0.03, blend: 0.1 });
  const rA = tl.region(200, 420, (p) => { p.grad([[0, CREAM], [1, light(CREAM, 0.1)]]); p.folds(5, shade(CREAM, 0.26), { seed: 3, top: 0, len: 0.8, wid: 0.05 }); p.line([[0, 0.94], [1, 0.94]], GRN, 14, false); p.line([[0, 0.9], [1, 0.9]], PINK, 4, false); for (const [x, y, t] of [[0.5, 0.84, 0], [0.24, 0.83, -0.35], [0.76, 0.83, 0.35]]) sprig(p, x, y, 60, t, GRN, PINK); });
  await tl.rest();
  hang(tl, 'hips', (u, v) => { const a = lerp(-0.62, 0.62, u), y = lerp(1.03, 0.46, v), b = fT.p(Math.max(y, 1.0), a, 0.006); b.y = y; return b.add(V(Math.sin(a) * 0.05 * v, 0, 0.03 * smooth(0, 0.22, v) + 0.075 * v)); }, { across: 3, seg: 4, nu: 8, nv: 12, region: rA, lining: CREAM, stiff: 1.5, stiffEnd: 0.6, gravity: 0.3, drag: 0.45, hit: 0.025, blend: 0.1 });
  const rL = tl.region(180, 300, (p) => { p.grad([[0, DEEP], [1, mix(DEEP, GRN, 0.5)]]); p.line([[0.5, 0], [0.5, 1]], light(GRN, 0.35), 5, false); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) p.line([[0.5, 0.12 + i * 0.13], [0.5 + s * 0.46, 0.27 + i * 0.13]], light(GRN, 0.25), 3, false); for (const x of [0.03, 0.97]) p.line([[x, 0], [x, 1]], GOLD, 9, false); });
  for (const a of [0.74, 1.5, -1.5, -0.74]) hang(tl, 'hips', (u, v) => { const w = 0.36 * Math.pow(Math.sin(clamp(0.22 + v * 0.78, 0, 1) * PI), 0.7), q = a + (u - 0.5) * 2 * w, y = lerp(1.035, 0.79, v), b = fT.p(Math.max(y, 1.0), q, 0.02); b.y = y; return b.add(V(Math.sin(q), 0, Math.cos(q)).multiplyScalar(0.05 * smooth(0, 0.25, v) + 0.055 * v + 0.012)); }, { across: 2, seg: 2, nu: 6, nv: 8, region: rL, lining: shade(GRN, 0.5), stiff: 1.6, stiffEnd: 1, gravity: 0.25, drag: 0.45, hit: 0.03, cols: ['hip', 'legL', 'legR'], thick: 0.006 });
  belt(tl, fT, 1.018, 1.058, 0.021, BRN, GOLD); const wh = () => [['hips', 0.6], ['spine', 0.4]];
  for (const [a, w] of [[-0.95, 0.055], [-1.55, 0.065], [2.1, 0.06]]) { const p = fT.p(1.01, a, 0.045); tl.solid(block(w, 0.07, 0.04, 0.35), wh, BRN, { x: p.x, y: 0.995, z: p.z, ry: a }); tl.solid(block(w * 1.08, 0.034, 0.046, 0.35), wh, shade(BRN, 0.3), { x: p.x, y: 1.015, z: p.z, ry: a }); tl.solid(new THREE.SphereGeometry(0.0065, 8, 6), wh, GOLD, { x: p.x + Math.sin(a) * 0.025, y: 1.002, z: p.z + Math.cos(a) * 0.025 }); }
  await tl.rest();
  // boots
  const rB = tl.region(280, 420, (p) => { p.grad([[0, light(BOOT, 0.18)], [0.5, BOOT], [1, shade(BOOT, 0.25)]]); p.folds(5, shade(BOOT, 0.5), { seed: 6, top: 0.6, len: 0.2, wid: 0.09, slant: 1.4, lip: light(BOOT, 0.28) }); for (let i = 0; i < 8; i++) { const y = 0.14 + i * 0.036; p.line([[-0.36, y], [0.36, y + 0.025]], CREAM, 4, false); p.line([[0.36, y], [-0.36, y + 0.025]], CREAM, 4, false); } p.band(0.42, 0.455, GRN); }, [-3.5, 3.5, 0.455, 0.08]);
  boots(tl, sk, { top: 0.45, col: BOOT, region: rB, bottom: 0.095 });
  await tl.rest();
  // cape
  const rC = tl.region(760, 560, (p) => { p.grad([[0, light(CAPE, 0.14)], [0.4, CAPE], [1, shade(CAPE, 0.16)]]); p.folds(11, shade(CAPE, 0.45), { seed: 4, top: 0.08, len: 0.95, wid: 0.018, lip: light(CAPE, 0.16) }); const Q = [[0.022, -0.1], [0.022, 0.97], [0.978, 0.97], [0.978, -0.1]]; p.line(Q, INK, 24, false); p.line(Q, CREAM, 17, false); const pts = []; for (let i = 0; i <= 60; i++) pts.push([0.06 + i / 60 * 0.88, 0.87 + 0.022 * Math.sin(i / 60 * TAU * 7)]); p.line(pts, light(GRN, 0.35), 5); for (let i = 0; i < 14; i++) sprig(p, 0.09 + i / 14 * 0.88, 0.87 + (i % 2 ? 0.02 : -0.02), 34, i % 2 ? PI : 0, light(GRN, 0.35), i % 2 ? null : PINK); });
  const rCi = tl.region(360, 300, (p) => { p.grad([[0, shade(INNER, 0.4)], [0.3, INNER], [1, light(INNER, 0.2)]]); p.folds(10, shade(INNER, 0.28), { seed: 6, len: 0.95, wid: 0.02 }); });
  const CP = (u, v) => { const ca = lerp(1.02, 2.0, smooth(0.04, 0.3, v)), a = lerp(ca, TAU - ca, u), q = smooth(0, 0.14, v), rx = lerp(0.078, 0.206, q) + 0.06 * v, rz = lerp(0.07, 0.138, q) + 0.165 * v, s = Math.abs(Math.sin(a)), y = lerp(1.352, 1.335 - 0.022 * s, q) - 0.95 * Math.max(0, v - 0.08) / 0.92 * (1 - 0.09 * s), w = 1 + 0.045 * Math.sin(u * 36) * smooth(0.12, 0.6, v); return V(Math.sin(a) * rx * w, y, Math.cos(a) * rz * w - 0.012 - 0.056 * s * smooth(0.02, 0.2, v)); };
  await tl.rest();
  hang(tl, 'chest', CP, { across: 6, calm: 0.72, seg: 6, nu: 40, nv: 22, region: rC, liningRegion: rCi, lining: INNER, v0: 0.1, stiff: 0.75, stiffEnd: 0.22, gravity: 0.42, drag: 0.42, hit: 0.035, cols: ['chest', 'hip', 'legL', 'legR', 'shinL', 'shinR', 'armL', 'armR'] });
  const ring = []; for (let i = 0; i <= 14; i++) { const a = lerp(0.35, TAU - 0.35, i / 14), k = 0.5 + 0.5 * Math.cos(a); ring.push(V(Math.sin(a) * 0.092, 1.352 - 0.045 * k, Math.cos(a) * 0.082 - 0.008)); } tl.sheet({ P: tube(ring, (v) => { const k = Math.min(1, Math.sin(v * PI) * 3); return [0.013 * k + 0.004, 0.026 * k + 0.004]; }, { up: V(0, 1, 0) }), nu: 10, nv: 30, closed: true, region: tl.region(120, 200, (p) => { p.grad([[0, light(CAPE, 0.2)], [1, CAPE]], true); p.folds(6, shade(CAPE, 0.4), { len: 0.9, wid: 0.05 }); }), weights: () => [['chest', 0.85], ['neck', 0.15]], capTop: true, capEnd: true });
  await tl.rest();
  // hair: braid down the back
  const rH = tl.region(200, 420, (p) => p.hair(ramp, { band: 0.25, seed: 7 })), rBd = tl.region(120, 480, (p) => { p.hair(ramp, { band: 2, seed: 9, n: 40 }); p.fade(ramp[0], 0.4, 0, 0.25); for (let i = 0; i < 11; i++) { p.rect(0, i / 11, 1, i / 11 + 0.02, mix(ramp[0], ramp[1], 0.35)); p.line([[0.1, (i + 0.5) / 11], [0.5, (i + 0.42) / 11], [0.9, (i + 0.5) / 11]], ramp[2], 9); } });
  const bp = [V(0, 1.45, -0.115), V(0, 1.37, -0.155), V(0, 1.25, -0.19), V(0, 1.12, -0.215), V(0, 0.98, -0.235), V(0, 0.85, -0.25), V(0, 0.75, -0.26)], bc = new THREE.CatmullRomCurve3(bp), ch = tl.chain('head', [bp[0], bp[1]], { stiff: 3 }), ch2 = tl.chain('chest', bp.slice(1), { stiff: 0.8, stiffEnd: 0.3, gravity: 0.4, drag: 0.35, hit: 0.045, cols: ['chest', 'hip'] }); void ch;
  const bw = (p, v) => { const s = v * 6; return s < 1 ? [['head', 1 - smooth(0.25, 1, s)], [ch2[0], smooth(0.25, 1, s)]] : Tailor.along(ch2, s - 1); };
  for (let i = 0; i < 3; i++) { const Q = []; for (let k = 0; k <= 44; k++) { const v = k / 44, t = (v * 5.2 + i / 3) * TAU, w = lerp(0.8, 1, smooth(0, 0.15, v)) * lerp(1, 0.55, smooth(0.5, 1, v)); Q.push(bc.getPoint(v * 0.93).add(V(Math.sin(t) * 0.025 * w, 0, Math.sin(t * 2) * 0.012 * w))); } tl.sheet({ P: tube(Q, (v) => { const w = lerp(0.9, 1, smooth(0, 0.15, v)) * lerp(1, 0.55, smooth(0.5, 1, v)); return [0.0245 * w, 0.0195 * w]; }, { up: V(0, 0, -1) }), nu: 8, nv: 60, closed: true, region: rBd, weights: (p, u, v) => bw(p, v * 0.93) }); }
  const be = bc.getPoint(0.93); tl.solid(new THREE.CylinderGeometry(0.017, 0.019, 0.026, 12), (p) => bw(p, 0.93), PINK, { x: be.x, y: be.y, z: be.z }); lock(tl, rH, [be, V(0.004, be.y - 0.06, be.z - 0.01), V(-0.006, be.y - 0.14, be.z - 0.004)], 0.028, { up: V(0, 0, 1), flat: 0.7, root: 0.5, fat: 0.3, weights: (p) => bw(p, 1) });
  for (const q of [1, -1]) tl.sheet({ P: tube([be, be.clone().add(V(q * 0.024, 0.024, -0.02)), be.clone().add(V(q * 0.056, 0.03, -0.014))], (v) => { const w = Math.sin(clamp(0.1 + v * 0.72, 0, 1) * PI); return [0.02 * w, 0.008 * w]; }, { up: V(0, 0, -1) }), nu: 8, nv: 5, closed: true, region: tl.swatch(PINK), weights: (p) => bw(p, 0.93), capTop: true, capEnd: true });
  await tl.rest();
  // the rest is swept back into the braid
  await tl.rest();
  for (const s of [1, -1]) for (const [a, w, y] of [[1.2, 0.034, 1.6], [1.65, 0.04, 1.625], [2.15, 0.042, 1.64], [2.7, 0.042, 1.645]]) lock(tl, rH, [hf.p(y, s * a, -0.014), hf.p(1.555, s * lerp(a, PI, 0.1), 0.006), hf.p(1.47, s * lerp(a, PI, 0.42), 0.007), V(s * lerp(0.03, 0.012, a / PI), 1.4, -0.122), V(s * 0.004, 1.355, -0.15)], w, { up: (v, q) => V(q.x, 0.05, q.z), flat: 0.42, nv: 13, root: 0.5, fat: 0.45 });
  lock(tl, rH, [hf.p(1.65, PI, -0.014), hf.p(1.56, PI, 0.008), hf.p(1.46, PI, 0.01), V(0, 1.38, -0.135)], 0.044, { up: V(0, 0.05, -1), nv: 12, root: 0.5, fat: 0.45 });
  await tl.rest();
  for (const s of [1, -1]) lock(tl, rH, [hf.p(1.57, s * 1.02, -0.004), hf.p(1.5, s * 1.05, 0.006), V(s * 0.098, 1.41, 0.066), V(s * 0.088, 1.3, 0.085), V(s * 0.1, 1.22, 0.098)], 0.017, { up: V(s, 0, 1), flat: 0.5, nv: 14, fat: 0.4 });
  await tl.rest();
  // flower crown
  const cy = (a) => 1.602 - 0.022 * Math.cos(a), vine = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; vine.push(hf.p(cy(a) + 0.004 * Math.sin(i * 2.4), a, 0.006)); } tl.sheet({ P: tube(vine, () => [0.0075, 0.0075], { closed: true, up: V(0, 1, 0) }), nu: 6, nv: 60, closed: true, region: tl.swatch('#4a7a3e'), weights: 'head' });
  const leafG = new THREE.SphereGeometry(1, 6, 5), petal = new THREE.SphereGeometry(1, 6, 4), pol = new THREE.SphereGeometry(1, 7, 5), R = rng(4), K = [PINK, '#fff3e0', '#ffc1d6', PINK, '#ffe08a'];
  for (let i = 0; i < 15; i++) { const a = (i + 0.0) / 15 * TAU, big = i % 3 === 0 ? 0.03 : 0.021 + 0.004 * R(), p = hf.p(cy(a) + (R() - 0.5) * 0.012, a, 0.016), F1 = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.35, a, 0, 'YXZ')).setPosition(p), col = K[i % 5];
    for (let j = 0; j < 5; j++) { const t = j / 5 * TAU + i, M = F1.clone().multiply(new THREE.Matrix4().makeRotationZ(t)).multiply(new THREE.Matrix4().compose(V(0, big * 0.55, 0.002), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.35, 0, 0)), V(big * 0.4, big * 0.52, big * 0.14))); tl.solid(petal, 'head', col, M); } tl.solid(pol, 'head', col === '#ffe08a' ? '#c8702e' : '#ffc83a', F1.clone().multiply(new THREE.Matrix4().compose(V(0, 0, big * 0.14), new THREE.Quaternion(), V(big * 0.25, big * 0.25, big * 0.16))));
    for (const s of [-1, 1]) tl.solid(leafG, 'head', s > 0 ? '#5a9a4a' : '#7abf5e', F1.clone().multiply(new THREE.Matrix4().makeRotationZ(s * (1.2 + R() * 0.7))).multiply(new THREE.Matrix4().compose(V(0, big * 1.05, -0.006), new THREE.Quaternion(), V(big * 0.24, big * 0.6, big * 0.09)))); }
  await tl.rest();
  // pauldron on her left shoulder: three overlapping bark-brown plates with a brass rim
  const pr = tl.region(260, 160, (p) => { p.grad([[0, light(BRN, 0.3)], [0.55, BRN], [1, shade(BRN, 0.2)]]); p.rect(0, 0.84, 1, 1.1, GOLD); p.line([[0, 0.83], [1, 0.83]], INK, 4, false); for (let i = 0; i < 7; i++) p.dot((i + 0.5) / 7, 0.92, 4, shade(GOLD, 0.45)); sprig(p, 0.5, 0.72, 62, 0, light(BRN, 0.4), null); });
  for (const [x0, x1, r0, r1, b] of [[0.2, 0.268, 0.066, 0.078, 0.85], [0.15, 0.225, 0.066, 0.086, 0.7], [0.082, 0.18, 0.03, 0.092, 0.5]]) tl.sheet({ P: (u, v) => { const a = lerp(-0.75, PI + 0.75, u), k = Math.sin(v * PI / 2), r = lerp(r0, r1, k); return V(lerp(x0, x1, v), 1.312 + Math.sin(a) * r * 1.06, -0.004 + Math.cos(a) * r); }, nu: 18, nv: 6, region: pr, lining: shade(BRN, 0.4), thick: 0.008, weights: () => [['upperL', b], ['chest', 1 - b]] });
  { const F1 = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.1, 0.25, 0)).setPosition(V(0.05, 1.312, 0.092)); for (let j = 0; j < 5; j++) tl.solid(petal, 'chest', PINK, F1.clone().multiply(new THREE.Matrix4().makeRotationZ(j / 5 * TAU)).multiply(new THREE.Matrix4().compose(V(0, 0.015, 0), new THREE.Quaternion(), V(0.011, 0.014, 0.005)))); tl.solid(pol, 'chest', GOLD, F1.clone().multiply(new THREE.Matrix4().makeScale(0.009, 0.009, 0.008))); }

  tl.build();
  drawEyes(sk, m.eyes.color, '#d8ff9a', { pupil: 0.28 }); await tl.rest(); lashes(sk, '#3a221e', '#4a3028'); face(sk, (g, W, Hh) => { blush(g, W, Hh, '#f08a78', 0.63, 0.185, 0.4); g.fillStyle = 'rgba(90,44,36,.85)'; g.beginPath(); g.arc(W * 0.625, Hh * 0.635, 3.6 * W / 1024, 0, TAU); g.fill(); });
  sk.tint(/Shoes/, [shade(BOOT, 0.5), BOOT, light(BOOT, 0.3)], 1); mood(sk, 'relaxed', 0.35); celLook(sk); hairLine(sk, mix(H.shade, INK, 0.5));
};

registerCostume(dress);
// shared with the townsfolk (villagers.js)
export { headSize, celLook, hairLine, drawEyes, lashes, face, blush, mood, lock, torsoMap, colliders, hang, belt, boots, block, frame, normal, scarfTail, furRegion, fur, lampMark, flame };
