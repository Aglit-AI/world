import {tackleJoints,fallPose,frameTackle,tackleDuration} from '../tacklePose.js';
import {bodySweep} from '../npcBodies.js';
import {miles} from '../distance.js';
import {carBounce} from '../worlds/earth/districts/carBounce.js';
import {vehicleHealth} from '../worlds/earth/districts/injury.js';
import {drive,lapTimer,impact,pedestrianContact} from '../worlds/earth/districts/driving.js';
import {flightSpeed,descentSpeed,flightPitch,flightElevation,airRetention,rocketLift} from '../pets/travel.js';
// =============================================================================
// Lumenreach — player.js
// Procedural cel-shaded humanoids (heroes + NPCs) with part-based animation,
// the character controller (run / sprint / dash / jump / glide / climb / swim /
// plunge + the combat action protocol), party switching, stamina and the
// third-person camera. See CONTRACT.md §10.7.
//
// Layout of this file:
//   1. shared helpers (geometry cache, colours, oriented parts)
//   2. face atlas (canvas texture: moods x blink)
//   3. buildHumanoid  (model spec -> rig of merged, outlined bone meshes)
//   4. animation      (pose channels, procedural loops, keyframed attacks)
//   5. controller     (state machine driven by G.intent)
//   6. camera
//   7. init / events / public API
// =============================================================================
import { simpleFeet } from './footing.js';
import { activePerk } from '../mechanics/mount/perks.js';
import { stand as leaveBench } from '../worlds/earth/benches.js';
import * as THREE from 'three';
import { backWings } from '../pets/wings.js';
import {
  G, C, TAU, on, emit, clamp, clamp01, lerp, damp, dampAngle, angleDelta, wrapAngle, smoothstep, dist2, yawTo,
  TERRAIN, heightAt, normalAt, slopeAt, surfaceAt, raycastTerrain, updraftAt,
  heroStats, activeHeroId, maxStamina, weaponByUid, makeRng, hashStr, createIntent,
} from '../core.js';
import { HEROES, WORLD, WEAPONS, RARITY } from '../worlds/dwamptopia/content/data.js';
import { weaponTypeOf } from '../worlds/dwamptopia/equipment/arms.js';
import { addBorrowed, poseName } from '../worlds/dwamptopia/equipment/armposes.js';
import { addSpear } from '../worlds/dwamptopia/equipment/spears/poses.js';
import { buildSpear } from '../worlds/dwamptopia/equipment/spears/look.js';
import { createVrmHero, gripFor } from './vrmhero.js';
import { buildVillager, useBuilder } from '../worlds/dwamptopia/settlements/villagers.js';
import './costumes.js';   // dresses each anime body before it is shown
import { groundAccel, turnRate, runLean, rollLanding, FEEL } from '../mechanics/move/feel.js';   // Movement team (TEAMS.md)
import { POSES } from '../mechanics/climb/poses.js';
import { boomClear, boomEase } from '../mechanics/move/camera.js';
import { INK, toonMat, glowMat, addOutline, outlineMat, outlineGeometry, bakeColor, part, mergeGeometries, canvasTexture } from '../rendering/toon.js';

const PI = Math.PI, HALF_PI = Math.PI / 2;

// =============================================================================
// 1. SHARED HELPERS
// =============================================================================
const _geoCache = new Map();
function cached(key, make) { let g = _geoCache.get(key); if (!g) { g = make(); _geoCache.set(key, g); } return g; }
const gSphere = (seg) => cached('s' + seg, () => new THREE.SphereGeometry(1, seg, Math.max(6, Math.round(seg * 0.7))));
const gCap = (seg, len) => cached('c' + seg + '_' + len, () => new THREE.SphereGeometry(1, seg, Math.max(5, Math.round(seg * 0.5)), 0, TAU, 0, len));
const gBand = (seg, gap, t0, tl) => cached('n' + seg + '_' + gap + '_' + t0 + '_' + tl, () => new THREE.SphereGeometry(1, seg, 5, HALF_PI + gap, TAU - gap * 2, t0, tl));
const gCyl = (taper, seg) => cached('y' + taper.toFixed(2) + '_' + seg, () => new THREE.CylinderGeometry(taper, 1, 1, seg));
const gCone = (seg) => cached('k' + seg, () => new THREE.ConeGeometry(1, 1, seg));
const gBox = () => cached('b', () => new THREE.BoxGeometry(1, 1, 1));
const gTorus = (tube, seg, arc) => cached('t' + tube + '_' + seg + '_' + arc, () => new THREE.TorusGeometry(1, tube, 6, seg, arc));
const gOcta = () => cached('o', () => new THREE.OctahedronGeometry(1, 0));
// the curved patch on the front of the head that carries the face texture
const FACE_AZ = 1.15, FACE_T0 = 0.95, FACE_TL = 1.45;
const gFace = () => cached('face', () => softNormals(new THREE.SphereGeometry(1, 16, 12, HALF_PI - FACE_AZ, FACE_AZ * 2, FACE_T0, FACE_TL)));
/**
 * Bend a geometry's normals towards +Y. Used on faces and head skin so the toon ramp never draws a hard shadow band
 * across a face (the usual anime-face trick): the whole face sits in one light band, whichever way the hero looks.
 */
function softNormals(geo) {
  const n = geo.attributes.normal;
  if (!n) return geo;
  const a = n.array;
  for (let i = 0; i < a.length; i += 3) {
    const x = a[i], y = a[i + 1] + 1.1, z = a[i + 2], l = Math.hypot(x, y, z) || 1;
    a[i] = x / l; a[i + 1] = y / l; a[i + 2] = z / l;
  }
  n.needsUpdate = true;
  return geo;
}

const _ca = new THREE.Color(), _cb = new THREE.Color();
/** Mix two hex colours (t = 0 -> a, 1 -> b); returns a '#rrggbb' string. */
function mixHex(a, b, t) { _ca.set(a); _cb.set(b); _ca.lerp(_cb, t); return '#' + _ca.getHexString(); }

const vcMat = () => toonMat('#ffffff', { vertexColors: true });

function makeBone(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return { g, parts: [], mesh: null };
}
/** Merge everything collected on a bone into one vertex-coloured mesh (one draw call + one outline per bone). */
function finishBone(bone, mat) {
  if (!bone.parts.length) return null;
  const geo = mergeGeometries(bone.parts);
  for (let i = 0; i < bone.parts.length; i++) bone.parts[i].dispose();
  bone.parts.length = 0;
  const mesh = new THREE.Mesh(geo, mat || vcMat());
  mesh.castShadow = true;
  bone.g.add(mesh);
  bone.mesh = mesh;
  return mesh;
}

// primitive builders: push a transformed, coloured clone onto a bone
function sph(b, col, x, y, z, sx, sy, sz, seg) {
  b.parts.push(part(gSphere(seg || 10), col, { x, y, z, sx, sy: sy === undefined ? sx : sy, sz: sz === undefined ? sx : sz }));
}
/** Cylinder along Y: bottom radius r, top radius r*taper, optional different depth radius (flattening). */
function cyl(b, col, x, y, z, r, len, taper, rz, seg) {
  b.parts.push(part(gCyl(taper === undefined ? 1 : taper, seg || 10), col, { x, y, z, sx: r, sy: len, sz: rz === undefined ? r : rz }));
}
function box(b, col, x, y, z, w, h, d, rot) {
  const t = { x, y, z, sx: w, sy: h, sz: d };
  if (rot) { t.rx = rot.rx; t.ry = rot.ry; t.rz = rot.rz; }
  b.parts.push(part(gBox(), col, t));
}
/** Horizontal ring (torus lying flat) with radii rx / rz and tube thickness `tube`. */
function ring(b, col, x, y, z, rx, rz, tube) {
  b.parts.push(part(gTorus(0.12, 14, TAU), col, { x, y, z, rx: HALF_PI, sx: rx, sy: rz, sz: tube / 0.12 }));
}
const _bx = new THREE.Vector3(), _by = new THREE.Vector3(), _bz = new THREE.Vector3(), _bm = new THREE.Matrix4(), _bs = new THREE.Matrix4();
/**
 * Piece whose +Y axis points along (dx,dy,dz), centred at (px,py,pz); (nx,ny,nz) hints where its local +Z should
 * face (so flattened shapes keep their flat side towards the surface they sit on).
 */
function orient(b, geo, col, px, py, pz, dx, dy, dz, nx, ny, nz, sx, sy, sz) {
  _by.set(dx, dy, dz).normalize();
  _bz.set(nx, ny, nz);
  _bx.crossVectors(_by, _bz);
  if (_bx.lengthSq() < 1e-6) {                       // hint parallel to the axis: any perpendicular will do
    _bx.set(1, 0, 0).cross(_by);
    if (_bx.lengthSq() < 1e-6) _bx.set(0, 0, 1).cross(_by);
  }
  _bx.normalize();
  _bz.crossVectors(_bx, _by).normalize();
  _bm.makeBasis(_bx, _by, _bz);
  _bm.setPosition(px, py, pz);
  _bs.makeScale(sx, sy, sz);
  _bm.multiply(_bs);
  const g = geo.clone();
  g.applyMatrix4(_bm);
  bakeColor(g, col);
  b.parts.push(g);
}

// Build proportions, half-widths in metres for a 1.6 m figure (scaled by height / 1.6).
const BUILDS = {
  slim:   { sh: 0.160, waist: 0.102, hip: 0.122, limb: 0.044, flat: 0.70 },
  sturdy: { sh: 0.215, waist: 0.150, hip: 0.150, limb: 0.060, flat: 0.74 },
  tall:   { sh: 0.180, waist: 0.112, hip: 0.132, limb: 0.048, flat: 0.70 },
  small:  { sh: 0.148, waist: 0.104, hip: 0.118, limb: 0.045, flat: 0.74 },
  round:  { sh: 0.185, waist: 0.185, hip: 0.175, limb: 0.056, flat: 0.92 },
};
const DEFAULT_MODEL = {
  height: 1.6, headScale: 1.05, build: 'slim', skin: '#f2d2b8', hair: { color: '#6b4a3a', shade: '#4a3028', style: 'short', length: 0.3 },
  eyes: { color: '#5a7ab0', style: 'round', brow: 'soft' }, mouth: 'smile',
  outfit: { style: 'tunic', top: '#7a9ab0', trim: '#f4efe6', bottom: '#4a4a5a', boots: '#5a3f2a', gloves: '#f2d2b8', accent: '#ffc83a' },
  extras: [], weapon: null,
};

// =============================================================================
// 2. FACE ATLAS  (4 moods x 2 rows: eyes open / blink) on one canvas per character
// =============================================================================
const FACE_CELL = 192;
const MOODS = ['neutral', 'happy', 'hurt', 'talk'];
const MOOD_COL = { neutral: 0, happy: 1, hurt: 2, talk: 3 };

function drawMouth(ctx, S, kind) {
  const mx = S * 0.5, my = S * 0.785;
  ctx.strokeStyle = INK; ctx.lineWidth = S * 0.02; ctx.fillStyle = '#b8424a';
  ctx.beginPath();
  switch (kind) {
    case 'neutral': ctx.moveTo(mx - S * 0.04, my); ctx.lineTo(mx + S * 0.04, my); ctx.stroke(); break;
    case 'frown': ctx.moveTo(mx - S * 0.055, my + S * 0.02); ctx.quadraticCurveTo(mx, my - S * 0.03, mx + S * 0.055, my + S * 0.02); ctx.stroke(); break;
    case 'cat':
      ctx.moveTo(mx - S * 0.065, my - S * 0.012); ctx.quadraticCurveTo(mx - S * 0.03, my + S * 0.04, mx, my - S * 0.008);
      ctx.quadraticCurveTo(mx + S * 0.03, my + S * 0.04, mx + S * 0.065, my - S * 0.012); ctx.stroke(); break;
    case 'open': ctx.ellipse(mx, my + S * 0.008, S * 0.036, S * 0.034, 0, 0, TAU); ctx.fill(); ctx.stroke(); break;
    case 'talk': ctx.ellipse(mx, my + S * 0.012, S * 0.044, S * 0.05, 0, 0, TAU); ctx.fill(); ctx.stroke(); break;
    case 'hurt':
      ctx.moveTo(mx - S * 0.06, my + S * 0.012); ctx.lineTo(mx - S * 0.03, my - S * 0.012); ctx.lineTo(mx, my + S * 0.012);
      ctx.lineTo(mx + S * 0.03, my - S * 0.012); ctx.lineTo(mx + S * 0.06, my + S * 0.012); ctx.stroke(); break;
    case 'grin':
      ctx.moveTo(mx - S * 0.075, my - S * 0.018); ctx.quadraticCurveTo(mx, my + S * 0.1, mx + S * 0.075, my - S * 0.018); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(mx - S * 0.048, my - S * 0.012, S * 0.096, S * 0.02);
      break;
    default: // smile
      ctx.moveTo(mx - S * 0.058, my - S * 0.014); ctx.quadraticCurveTo(mx, my + S * 0.044, mx + S * 0.058, my - S * 0.014); ctx.stroke();
  }
}

function drawFace(ctx, S, m, mood, blink) {
  const eyes = m.eyes || {}, style = eyes.style || 'round', brow = eyes.brow || 'soft';
  const eyeCol = eyes.color || '#5a7ab0';
  const hair = m.hair || {}, extras = m.extras || [];
  const skin = m.skin || '#f2d2b8';
  const browCol = mixHex(hair.shade || hair.color || '#4a3028', INK, 0.4);
  ctx.fillStyle = skin; ctx.fillRect(-2, -2, S + 4, S + 4);      // opaque skin base: the patch blends into the head
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // cheeks
  for (let sd = -1; sd <= 1; sd += 2) {
    const bx = S * (0.5 + sd * 0.32), by = S * 0.68;
    const g = ctx.createRadialGradient(bx, by, 0, bx, by, S * 0.105);
    g.addColorStop(0, mood === 'hurt' ? 'rgba(255,96,96,0.5)' : 'rgba(255,120,128,0.4)');
    g.addColorStop(1, 'rgba(255,120,128,0)');
    ctx.fillStyle = g; ctx.fillRect(bx - S * 0.11, by - S * 0.11, S * 0.22, S * 0.22);
  }
  let w = S * 0.13, h = S * 0.17, slant = 0;
  if (style === 'wide') { w *= 1.08; h *= 1.12; } else if (style === 'sharp') { w *= 1.1; h *= 0.74; slant = 0.16; } else if (style === 'sleepy') { h *= 0.92; }
  const ey = S * 0.47;
  const closed = blink || mood === 'happy' || mood === 'hurt';
  for (let sd = -1; sd <= 1; sd += 2) {
    const ex = S * (0.5 + sd * 0.215);
    if (sd === -1 && extras.indexOf('eyepatch') >= 0) {
      ctx.strokeStyle = INK; ctx.lineWidth = S * 0.016;
      ctx.beginPath(); ctx.moveTo(S * 0.04, S * 0.2); ctx.lineTo(ex, ey); ctx.lineTo(S * 0.96, S * 0.16); ctx.stroke();
      ctx.fillStyle = '#2a2438';
      ctx.beginPath(); ctx.ellipse(ex, ey + h * 0.05, w * 1.2, h * 1.05, 0.1, 0, TAU); ctx.fill(); ctx.stroke();
      continue;
    }
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(-sd * slant);
    if (closed) {
      ctx.strokeStyle = INK; ctx.lineWidth = S * 0.03; ctx.beginPath();
      if (mood === 'happy') { ctx.moveTo(-w, h * 0.25); ctx.quadraticCurveTo(0, -h * 0.8, w, h * 0.25); }
      else if (mood === 'hurt') { ctx.moveTo(sd * w * 0.9, -h * 0.5); ctx.lineTo(-sd * w * 0.7, 0); ctx.lineTo(sd * w * 0.9, h * 0.5); }
      else { ctx.moveTo(-w, -h * 0.05); ctx.quadraticCurveTo(0, h * 0.55, w, -h * 0.05); }
      ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.save(); ctx.clip();
      const ig = ctx.createLinearGradient(0, -h, 0, h);
      ig.addColorStop(0, mixHex(eyeCol, INK, 0.62)); ig.addColorStop(0.5, eyeCol); ig.addColorStop(1, mixHex(eyeCol, '#ffffff', 0.55));
      ctx.fillStyle = ig; ctx.beginPath(); ctx.ellipse(0, h * 0.06, w * 0.82, h * 0.92, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = mixHex(eyeCol, INK, 0.82); ctx.beginPath(); ctx.ellipse(0, h * 0.05, w * 0.36, h * 0.46, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.6; ctx.fillStyle = mixHex(eyeCol, '#ffffff', 0.7);
      ctx.beginPath(); ctx.ellipse(0, h * 0.62, w * 0.5, h * 0.2, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(36,31,61,0.26)'; ctx.fillRect(-w, -h, w * 2, h * 0.44);              // shadow under the lid
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(-w * 0.32, -h * 0.38, w * 0.3, h * 0.24, -0.4, 0, TAU); ctx.fill();   // big highlight
      ctx.beginPath(); ctx.arc(w * 0.36, h * 0.32, w * 0.13, 0, TAU); ctx.fill();                         // small highlight
      if (style === 'sleepy') { ctx.fillStyle = skin; ctx.fillRect(-w * 1.2, -h * 1.1, w * 2.4, h * 0.74); }
      ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = S * 0.032; ctx.beginPath();
      if (style === 'sleepy') { ctx.moveTo(-w * 1.02, -h * 0.34); ctx.quadraticCurveTo(0, -h * 0.5, w * 1.02, -h * 0.34); }
      else ctx.ellipse(0, 0, w, h, 0, PI * 1.08, PI * 1.92);
      ctx.stroke();
      ctx.lineWidth = S * 0.022; ctx.beginPath();                                                  // outer lash flick
      ctx.moveTo(sd * w * 0.95, -h * 0.3); ctx.lineTo(sd * w * 1.28, -h * (style === 'sharp' ? 0.8 : 0.56)); ctx.stroke();
      ctx.lineWidth = S * 0.012; ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, PI * 0.25, PI * 0.75); ctx.stroke();
    }
    ctx.restore();
    // eyebrow
    let inner = 0, outer = 0, arch = 0;
    if (brow === 'arched') arch = -S * 0.04; else if (brow === 'stern') { inner = S * 0.038; outer = -S * 0.022; }
    else if (brow === 'soft') { outer = S * 0.02; arch = -S * 0.014; }
    if (mood === 'hurt') { inner = -S * 0.04; outer = S * 0.025; arch = 0; } else if (mood === 'happy') arch -= S * 0.02;
    const by0 = ey - h - S * 0.055;
    ctx.strokeStyle = browCol; ctx.lineWidth = S * 0.024; ctx.beginPath();
    ctx.moveTo(ex - sd * w * 0.85, by0 + inner);
    ctx.quadraticCurveTo(ex, by0 + arch + (inner + outer) * 0.5, ex + sd * w * 0.95, by0 + outer);
    ctx.stroke();
  }
  // nose hint
  ctx.strokeStyle = 'rgba(140,70,60,0.5)'; ctx.lineWidth = S * 0.012;
  ctx.beginPath(); ctx.moveTo(S * 0.497, S * 0.655); ctx.lineTo(S * 0.507, S * 0.673); ctx.stroke();
  // mouth
  let mo = m.mouth || 'smile';
  if (mood === 'happy') mo = (mo === 'neutral' || mo === 'frown') ? 'smile' : (mo === 'cat' ? 'cat' : 'grin');
  else if (mood === 'hurt') mo = 'hurt';
  else if (mood === 'talk') mo = 'talk';
  drawMouth(ctx, S, mo);
  if (extras.indexOf('moustache') >= 0) {
    ctx.strokeStyle = hair.color || '#888888'; ctx.lineWidth = S * 0.034; ctx.beginPath();
    ctx.moveTo(S * 0.5, S * 0.722); ctx.quadraticCurveTo(S * 0.44, S * 0.715, S * 0.385, S * 0.76);
    ctx.moveTo(S * 0.5, S * 0.722); ctx.quadraticCurveTo(S * 0.56, S * 0.715, S * 0.615, S * 0.76);
    ctx.stroke();
  }
}

function makeFaceTexture(m) {
  const tex = canvasTexture(FACE_CELL * MOODS.length, FACE_CELL * 2, (ctx) => {
    for (let c = 0; c < MOODS.length; c++) for (let r = 0; r < 2; r++) {
      ctx.save(); ctx.translate(c * FACE_CELL, r * FACE_CELL);
      ctx.beginPath(); ctx.rect(0, 0, FACE_CELL, FACE_CELL); ctx.clip();
      drawFace(ctx, FACE_CELL, m, MOODS[c], r === 1);
      ctx.restore();
    }
  });
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.repeat.set(1 / MOODS.length, 0.5);
  tex.offset.set(0, 0.5);
  tex.needsUpdate = true;
  return tex;
}

// =============================================================================
// 3. HUMANOID BUILDER
// =============================================================================
function buildWeapon(spec, k) {
  if (spec.type === 'spear') return buildSpear(spec, k);
  const type = spec.type, a = spec.a || '#e8e8f0', b = spec.b || '#8a5a3c', glow = spec.glow || '#ffffff';
  const obj = new THREE.Group();
  const bone = { g: obj, parts: [], mesh: null };
  const tip = new THREE.Object3D();
  obj.add(tip);
  const gemMat = toonMat('#ffffff', { unique: true, emissive: '#ffffff', emissiveIntensity: 0.3 });
  const litMat = toonMat(glow, { emissive: glow, emissiveIntensity: 0.85, rim: 0 });
  const dark = mixHex(b, INK, 0.5);
  const gem = new THREE.Mesh(gOcta(), gemMat);
  const spinners = [];
  let lit = null;
  if (type === 'broom') {
    cyl(bone, '#99512d', 0, 0.23 * k, 0, 0.024 * k, 1.66 * k, 1);
    for (let i = -4; i <= 4; i++) {
      const straw = part(gCyl(1.65, 6), i % 2 ? '#e5ad55' : '#ffc971', {
        x: i * 0.036 * k, y: 1.15 * k, sx: 0.036 * k, sy: 0.43 * k, sz: 0.064 * k, rz: -i * 0.055 });
      bone.parts.push(straw);
    }
    box(bone, '#853431', 0, 1.02 * k, 0, 0.32 * k, 0.074 * k, 0.13 * k);
    gem.scale.setScalar(0.038 * k); gem.position.y = -0.6 * k;
    tip.position.set(0, 1.37 * k, 0);
  } else if (type === 'hammer') {
    cyl(bone, dark, 0, 0.34 * k, 0, 0.029 * k, 0.94 * k, 1);
    box(bone, a, 0, 0.72 * k, 0, 0.46 * k, 0.24 * k, 0.21 * k);
    for (const side of [-1, 1]) box(bone, b, side * 0.2 * k, 0.72 * k, 0, 0.075 * k, 0.29 * k, 0.25 * k);
    lit = new THREE.Mesh(gBox(), litMat); lit.scale.set(0.055 * k, 0.25 * k, 0.22 * k); lit.position.y = 0.72 * k;
    gem.scale.setScalar(0.05 * k); gem.position.y = -0.115 * k;
    tip.position.set(0, 0.86 * k, 0);
  } else if (type === 'sword') {
    bone.parts.push(part(gCyl(1, 4), a, { y: 0.5 * k, sx: 0.05 * k, sy: 0.72 * k, sz: 0.013 * k }));          // diamond-section blade
    bone.parts.push(part(gCone(4), a, { y: 0.93 * k, sx: 0.05 * k, sy: 0.14 * k, sz: 0.013 * k }));            // point
    box(bone, b, 0, 0.115 * k, 0, 0.3 * k, 0.045 * k, 0.06 * k);                                              // guard
    sph(bone, b, 0.15 * k, 0.125 * k, 0, 0.035 * k); sph(bone, b, -0.15 * k, 0.125 * k, 0, 0.035 * k);
    cyl(bone, dark, 0, 0.01 * k, 0, 0.02 * k, 0.18 * k, 1);                                                   // grip
    lit = new THREE.Mesh(gBox(), litMat); lit.scale.set(0.02 * k, 0.56 * k, 0.03 * k); lit.position.y = 0.46 * k;   // glowing fuller
    gem.scale.setScalar(0.04 * k); gem.position.y = -0.1 * k;
    tip.position.set(0, 0.98 * k, 0);
  } else if (type === 'glaive') {
    cyl(bone, b, 0, 0.175 * k, 0, 0.02 * k, 1.75 * k, 1, undefined, 6);                                       // shaft
    ring(bone, a, 0, 1.05 * k, 0, 0.04 * k, 0.04 * k, 0.02 * k);
    ring(bone, a, 0, 0.2 * k, 0, 0.028 * k, 0.028 * k, 0.012 * k);
    bone.parts.push(part(gCone(4), a, { x: 0.02 * k, y: 1.36 * k, sx: 0.11 * k, sy: 0.62 * k, sz: 0.016 * k }));   // leaf blade
    orient(bone, gCone(4), a, -0.09 * k, 1.16 * k, 0, -0.8, 0.6, 0, 0, 0, 1, 0.05 * k, 0.2 * k, 0.014 * k);       // back hook
    orient(bone, gCone(5), spec.glow || '#ffffff', 0.05 * k, 0.98 * k, 0, 0.3, -1, 0, 0, 0, 1, 0.025 * k, 0.14 * k, 0.025 * k); // tassel
    sph(bone, a, 0, -0.7 * k, 0, 0.035 * k);
    lit = new THREE.Mesh(gBox(), litMat); lit.scale.set(0.014 * k, 0.46 * k, 0.03 * k); lit.position.set(-0.035 * k, 1.3 * k, 0);
    gem.scale.setScalar(0.04 * k); gem.position.set(0, 1.05 * k, 0.045 * k);
    tip.position.set(0, 1.62 * k, 0);
  } else if (type === 'bow') {
    const R = 0.72 * k, al = 0.92;
    bone.parts.push(part(gTorus(0.03, 16, al * 2), a, { rz: -al, ry: -HALF_PI, z: -R, s: R }));                 // limbs (arc in the YZ plane)
    sph(bone, b, 0, 0, 0.005 * k, 0.035 * k, 0.11 * k, 0.04 * k);                                             // grip wrap
    const tz = R * Math.cos(al) - R, ty = R * Math.sin(al);
    cyl(bone, '#f4efe6', 0, 0, tz, 0.005 * k, ty * 2, 1, undefined, 4);                                       // string
    orient(bone, gCone(5), b, 0, ty + 0.03 * k, tz - 0.015 * k, 0, 0.8, -0.6, 1, 0, 0, 0.03 * k, 0.1 * k, 0.03 * k);
    orient(bone, gCone(5), b, 0, -ty - 0.03 * k, tz - 0.015 * k, 0, -0.8, -0.6, 1, 0, 0, 0.03 * k, 0.1 * k, 0.03 * k);
    lit = new THREE.Mesh(gSphere(8), litMat); lit.scale.setScalar(0.03 * k); lit.position.set(0, 0.12 * k, 0.012 * k);
    gem.scale.setScalar(0.035 * k); gem.position.set(0, -0.13 * k, 0.012 * k);
    tip.position.set(0, 0, 0.15 * k);
  } else { // focus: a little floating orrery
    lit = new THREE.Mesh(gSphere(10), litMat); lit.scale.setScalar(0.085 * k);
    const halo = new THREE.Mesh(gSphere(8), glowMat(glow, { opacity: 0.3 })); halo.scale.setScalar(0.15 * k); halo.userData.noOutline = true;
    obj.add(halo);
    const r1 = new THREE.Group(), r2 = new THREE.Group();
    const b1 = { g: r1, parts: [], mesh: null }, b2 = { g: r2, parts: [], mesh: null };
    b1.parts.push(part(gTorus(0.07, 18, TAU), a, { s: 0.17 * k }));
    sph(b1, a, 0.17 * k, 0, 0, 0.028 * k);
    b2.parts.push(part(gTorus(0.055, 18, TAU), b, { s: 0.225 * k }));
    finishBone(b1); finishBone(b2);
    r1.rotation.set(1.1, 0, 0.3); r2.rotation.set(0.5, 0.8, 0);
    obj.add(r1, r2);
    spinners.push({ g: r1, ax: 'y', sp: 2.6 }, { g: r2, ax: 'z', sp: -1.7 });
    gem.scale.setScalar(0.034 * k); gem.position.set(0.225 * k, 0, 0); r2.add(gem);
    tip.position.set(0, 0, 0);
  }
  finishBone(bone);
  gem.userData.noOutline = true;
  if (lit) { lit.userData.noOutline = type !== 'focus'; obj.add(lit); }
  if (type !== 'focus') obj.add(gem);
  return { obj, tip, gemMat, type, spinners };
}

/** The Windkite: a swept paper kite with a hand bar, in the wearer's colours. Origin = centre of the hand bar. */
function buildKite(k, colA, colB, sways) {
  const g = new THREE.Group();
  const N = [0, 0.3, 0.62], T = [0, 0.24, -0.7], L = [1.4, 0.4, -0.12], R = [-1.4, 0.4, -0.12], ML = [0.72, 0.27, -0.58], MR = [-0.72, 0.27, -0.58];
  const tris = [[N, L, ML, colA], [N, ML, T, colB], [N, T, MR, colB], [N, MR, R, colA]];
  const pos = new Float32Array(tris.length * 9), col = new Float32Array(tris.length * 9);
  for (let i = 0; i < tris.length; i++) {
    _ca.set(tris[i][3]);
    for (let v = 0; v < 3; v++) {
      const p = tris[i][v], o = i * 9 + v * 3;
      pos[o] = p[0] * k; pos[o + 1] = p[1] * k; pos[o + 2] = p[2] * k;
      col[o] = _ca.r; col[o + 1] = _ca.g; col[o + 2] = _ca.b;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const canopy = new THREE.Mesh(geo, toonMat('#ffffff', { vertexColors: true, side: THREE.DoubleSide }));
  canopy.castShadow = true; canopy.userData.noOutline = true;
  g.add(canopy);
  const frame = { g, parts: [], mesh: null };
  const spar = '#5a3f2a';
  const seg = (a, b, r) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz) * k;
    orient(frame, gCyl(1, 5), spar, (a[0] + b[0]) * 0.5 * k, (a[1] + b[1]) * 0.5 * k, (a[2] + b[2]) * 0.5 * k, dx, dy, dz, 0, 1, 0.01, r * k, len, r * k);
  };
  seg(N, T, 0.014); seg(N, L, 0.014); seg(N, R, 0.014); seg(L, ML, 0.01); seg(R, MR, 0.01); seg(ML, T, 0.01); seg(MR, T, 0.01);
  seg([0.34, 0, 0], [-0.34, 0, 0], 0.016);                                    // hand bar
  seg([0.2, 0, 0], [0.26, 0.31, 0.1], 0.009); seg([-0.2, 0, 0], [-0.26, 0.31, 0.1], 0.009);
  sph(frame, colB, 0, 0.31 * k, 0.62 * k, 0.045 * k, 0.045 * k, 0.045 * k, 8);   // nose bead
  finishBone(frame);
  // two paper streamers off the tail
  for (let s = -1; s <= 1; s += 2) {
    const t1 = makeBone(g, s * 0.1 * k, 0.24 * k, -0.7 * k);
    box(t1, colA, 0, -0.2 * k, 0, 0.07 * k, 0.4 * k, 0.012 * k);
    const t2 = makeBone(t1.g, 0, -0.4 * k, 0);
    box(t2, colB, 0, -0.18 * k, 0, 0.06 * k, 0.36 * k, 0.012 * k);
    finishBone(t1); finishBone(t2);
    sways.push(makeSway(t1.g, 1.3, s * 0.15, 0.35, 0.12, 60, s));
    sways.push(makeSway(t2.g, 0.2, 0, 0.3, 0.16, 50, s + 1.3));
  }
  return g;
}

function makeSway(g, restX, restZ, gain, amp, stiff, phase) {
  g.rotation.x = restX; g.rotation.z = restZ;
  return { g, rx: restX, rz: restZ, gain, amp, k: stiff, c: 2 * Math.sqrt(stiff) * 0.45, ph: phase, x: restX, vx: 0, z: restZ, vz: 0 };
}

// The dressed model is a sibling of this fallback skeleton. Keep the
// fallback available for swaps without updating invisible joints each frame.
// Explicit world-space queries and the active model still use Three normally.
function updateFallbackRig(force) {
  if (this.visible) THREE.Object3D.prototype.updateMatrixWorld.call(this, force);
}

/**
 * Build a Humanoid from a MODEL SPEC (data.js). opts.npc = lighter model (fewer segments, no weapon, no Windkite).
 * Returns { root, height, setAnim(name, { speed?, once? }), update(dt, moveSpeed01), setFace(mood),
 *           setWeaponVisible(bool), headPos(out) } plus fields player.js itself uses.
 */
export function buildHumanoid(model, opts) {
  // Keep the same face and clothes on the procedural rig, shared stand-in
  // and finished outfit, even when a crowd entry supplies only a few colours.
  const skinTone = model?.skin || DEFAULT_MODEL.skin;
  const m = {
    ...DEFAULT_MODEL, ...model,
    skin: skinTone,
    height: model?.height > 0 ? model.height : DEFAULT_MODEL.height,
    hair: { ...DEFAULT_MODEL.hair, ...model?.hair },
    eyes: { ...DEFAULT_MODEL.eyes, ...model?.eyes },
    outfit: { ...DEFAULT_MODEL.outfit, gloves: skinTone, ...model?.outfit },
  }, o = opts || {};
  if (model?.hair?.color && !model.hair.shade) m.hair.shade = mixHex(m.hair.color, INK, 0.3);
  const npc = !!o.npc;
  const seg = npc ? 8 : 12;
  const H = m.height || 1.6, hs = m.headScale || 1, k = H / 1.6;
  const B = BUILDS[m.build] || BUILDS.slim;
  const out = m.outfit || DEFAULT_MODEL.outfit, hair = m.hair || DEFAULT_MODEL.hair, extras = m.extras || [];
  const has = (x) => extras.indexOf(x) >= 0;
  const style = out.style || 'tunic';
  const skin = m.skin || '#f2d2b8';
  const top = out.top || '#7a9ab0', trim = out.trim || '#f4efe6', bottom = out.bottom || '#4a4a5a', boots = out.boots || '#5a3f2a';
  const gloves = out.gloves || skin, accent = out.accent || trim;
  const rng = makeRng(hashStr((hair.color || '') + (hair.style || '') + top + H));
  const sways = [];

  // ---- proportions (anime: big head, long legs)
  const hd = H * 0.232 * hs, hr = hd / 2;
  const hipY = H * 0.47, neckY = H - hd * 0.96;
  const shW = B.sh * k, waistW = B.waist * k, hipW = B.hip * k, limb = B.limb * k, flat = B.flat;
  const armLen = H * 0.35, upper = armLen * 0.48, fore = armLen * 0.52;
  const legTop = hipW * 0.2, legLen = hipY - legTop, thigh = legLen * 0.5, shin = legLen * 0.5;
  const waistUp = hipW * 0.25, tl = neckY - hipY - waistUp;      // torso bone: waist -> base of the neck
  const longSkirt = style === 'robe' || style === 'dress';
  const skirted = !!out.skirt || longSkirt;

  // ---- skeleton
  const root = new THREE.Group(); root.name = 'humanoid';
  const rig = new THREE.Group(); root.add(rig);
  rig.updateMatrixWorld = updateFallbackRig;
  const body = makeBone(rig, 0, hipY, 0); body.g.rotation.order = 'YXZ';
  const hips = makeBone(body.g);
  const torso = makeBone(body.g, 0, waistUp, 0);
  const head = makeBone(torso.g, 0, tl, 0);
  const shY = tl * 0.86;
  const armL = makeBone(torso.g, shW, shY, 0), armR = makeBone(torso.g, -shW, shY, 0);
  armL.g.rotation.order = 'YXZ'; armR.g.rotation.order = 'YXZ';
  const foreL = makeBone(armL.g, 0, -upper, 0), foreR = makeBone(armR.g, 0, -upper, 0);
  const legX = hipW * 0.5;
  const legL = makeBone(hips.g, legX, -legTop, 0), legR = makeBone(hips.g, -legX, -legTop, 0);
  const shinL = makeBone(legL.g, 0, -thigh, 0), shinR = makeBone(legR.g, 0, -thigh, 0);
  const handL = new THREE.Group(), handR = new THREE.Group();
  handL.position.set(0, -fore * 0.86, 0); handR.position.set(0, -fore * 0.86, 0);
  foreL.g.add(handL); foreR.g.add(handR);
  const bones = [hips, torso, head, armL, armR, foreL, foreR, legL, legR, shinL, shinR];
  const zf = (y) => lerp(waistW, shW * 0.92, clamp01(y / tl)) * flat;     // front surface of the chest at height y

  // ---- hips + legs
  sph(hips, bottom, 0, -hipW * 0.08, 0, hipW, hipW * 0.74, hipW * flat * 1.05, seg);
  const beltCol = style === 'robe' || style === 'tunic' || style === 'dress' ? trim : mixHex(bottom, INK, 0.35);
  ring(hips, beltCol, 0, hipW * 0.36, 0, waistW * 1.05, waistW * flat * 1.08, 0.022 * k);
  if (style === 'tunic' || style === 'coat') sph(hips, accent, 0, hipW * 0.36, waistW * flat * 1.1, 0.03 * k, 0.03 * k, 0.018 * k, 8);
  const legCol = skirted ? skin : bottom;
  const bootTop = skirted ? 0.18 : 0.5;         // where the boot starts, as a fraction of the shin (tall boots under skirts)
  // The two sides have identical bone-local vertices and colours.
  for (let s = 0; s < (npc ? 1 : 2); s++) {
    const leg = s ? legR : legL, sh = s ? shinR : shinL;
    cyl(leg, legCol, 0, -thigh * 0.5, 0, limb * 1.02, thigh, 1.32, undefined, seg);
    sph(leg, legCol, 0, -thigh, 0, limb * 1.04, limb * 1.04, limb * 1.04, 8);
    if (bootTop > 0.2) cyl(sh, legCol, 0, -shin * bootTop * 0.5, 0, limb * 0.9, shin * bootTop, 1.12, undefined, seg);
    const bl = shin * (0.94 - bootTop);
    cyl(sh, boots, 0, -shin * bootTop - bl * 0.5, 0, limb * 1.06, bl, skirted ? 1.0 : 0.98, undefined, seg);
    ring(sh, trim, 0, -shin * bootTop, 0, limb * 1.14, limb * 1.14, limb * 0.2);
    sph(sh, boots, 0, -shin + limb * 0.62, limb * 0.72, limb * 1.15, limb * 0.62, limb * 1.95, 8);
    if (style === 'armor') sph(sh, trim, 0, 0, limb * 0.7, limb * 0.9, limb * 1.0, limb * 0.5, 8);
  }

  // ---- torso
  const taper = (shW * 0.92) / waistW;
  cyl(torso, top, 0, tl * 0.46, 0, waistW, tl * 0.92, taper, waistW * flat, seg);
  sph(torso, top, 0, tl * 0.9, 0, shW * 0.93, tl * 0.13, shW * 0.9 * flat, seg);
  cyl(torso, skin, 0, tl * 0.99, 0, limb * 0.82, tl * 0.14, 1, undefined, 8);
  ring(torso, trim, 0, tl * 0.945, 0, limb * 1.3, limb * 1.2, limb * 0.3);
  const aproned = style === 'apron' || has('apron');
  switch (style) {
    case 'jacket':
      box(torso, accent, 0, tl * 0.5, zf(tl * 0.5) * 0.93, waistW * 0.55, tl * 0.74, 0.03 * k);
      box(torso, trim, waistW * 0.36, tl * 0.58, zf(tl * 0.58) * 0.99, 0.034 * k, tl * 0.56, 0.03 * k, { rz: -0.12 });
      box(torso, trim, -waistW * 0.36, tl * 0.58, zf(tl * 0.58) * 0.99, 0.034 * k, tl * 0.56, 0.03 * k, { rz: 0.12 });
      ring(torso, trim, 0, tl * 0.03, 0, waistW * 1.07, waistW * flat * 1.09, 0.024 * k);
      break;
    case 'coat':
      for (let i = 0; i < 3; i++) for (let s = -1; s <= 1; s += 2) sph(torso, trim, s * waistW * 0.24, tl * (0.3 + i * 0.2), zf(tl * (0.3 + i * 0.2)) * 1.02, 0.02 * k, 0.02 * k, 0.012 * k, 8);
      ring(torso, trim, 0, tl * 0.9, 0, shW * 0.62, shW * 0.55, 0.03 * k);       // wide collar
      ring(torso, accent, 0, tl * 0.14, 0, waistW * 1.05, waistW * flat * 1.07, 0.02 * k);
      break;
    case 'tunic':
      b_cone(torso, trim, 0, tl * 0.74, zf(tl * 0.74) * 0.985, waistW * 0.42, tl * 0.3, 0.02 * k);
      ring(torso, trim, 0, tl * 0.1, 0, waistW * 1.05, waistW * flat * 1.07, 0.02 * k);
      break;
    case 'dress':
      b_cone(torso, accent, 0.05 * k, tl * 0.76, zf(tl * 0.76) * 1.04, 0.045 * k, 0.07 * k, 0.02 * k, HALF_PI);
      b_cone(torso, accent, -0.05 * k, tl * 0.76, zf(tl * 0.76) * 1.04, 0.045 * k, 0.07 * k, 0.02 * k, -HALF_PI);
      sph(torso, trim, 0, tl * 0.76, zf(tl * 0.76) * 1.05, 0.02 * k, 0.02 * k, 0.016 * k, 8);
      ring(torso, trim, 0, tl * 0.12, 0, waistW * 1.04, waistW * flat * 1.06, 0.02 * k);
      break;
    case 'robe':
      ring(torso, trim, 0, tl * 0.14, 0, waistW * 1.06, waistW * flat * 1.08, 0.036 * k);
      box(torso, trim, 0, tl * 0.52, zf(tl * 0.52) * 0.96, waistW * 0.3, tl * 0.8, 0.03 * k);
      break;
    case 'armor':
      cyl(torso, mixHex(top, '#ffffff', 0.12), 0, tl * 0.58, 0, waistW * 1.1, tl * 0.6, taper, waistW * flat * 1.12, seg);
      ring(torso, trim, 0, tl * 0.29, 0, waistW * 1.12, waistW * flat * 1.14, 0.02 * k);
      ring(torso, trim, 0, tl * 0.87, 0, shW * 0.98, shW * flat, 0.02 * k);
      sph(torso, accent, 0, tl * 0.62, zf(tl * 0.62) * 1.14, 0.05 * k, 0.05 * k, 0.02 * k, 8);
      for (let s = -1; s <= 1; s += 2) box(hips, top, s * hipW * 0.82, -hipW * 0.35, 0, 0.03 * k, hipW * 0.9, hipW * 1.1, { rz: s * 0.2 });
      break;
    case 'vest':
      box(torso, accent, 0, tl * 0.5, zf(tl * 0.5) * 0.95, waistW * 0.7, tl * 0.82, 0.03 * k);
      ring(torso, trim, 0, tl * 0.05, 0, waistW * 1.05, waistW * flat * 1.07, 0.018 * k);
      break;
    default: break;
  }
  if (aproned) {
    const ac = style === 'apron' ? trim : '#7a5236';
    box(torso, ac, 0, tl * 0.38, zf(tl * 0.38) * 1.02, waistW * 1.3, tl * 0.66, 0.025 * k);
    box(hips, ac, 0, -hipW * 0.75, hipW * flat * 1.08, hipW * 1.5, hipW * 2.0, 0.025 * k);
    ring(torso, ac, 0, tl * 0.12, 0, waistW * 1.07, waistW * flat * 1.09, 0.014 * k);
  }

  // ---- arms
  const longSleeve = style === 'jacket' || style === 'coat' || style === 'robe';
  const upCol = style === 'vest' ? accent : style === 'armor' ? bottom : top;
  const foreCol = longSleeve ? top : style === 'armor' ? gloves : skin;
  const puff = style === 'dress' || style === 'tunic' || style === 'apron';
  const pairedArms = npc && !has('pauldron');
  for (let s = 0; s < (pairedArms ? 1 : 2); s++) {
    const arm = s ? armR : armL, fa = s ? foreR : foreL;
    sph(arm, upCol, 0, 0, 0, limb * (puff ? 1.55 : 1.32), limb * (puff ? 1.4 : 1.32), limb * (puff ? 1.5 : 1.32), 8);
    cyl(arm, upCol, 0, -upper * 0.5, 0, limb * 0.9, upper, 1.18, undefined, 8);
    sph(fa, foreCol, 0, 0, 0, limb * 0.94, limb * 0.94, limb * 0.94, 8);
    const wr = style === 'robe' ? limb * 1.4 : limb * (style === 'armor' ? 1.05 : 0.82);
    cyl(fa, foreCol, 0, -fore * 0.36, 0, wr, fore * 0.72, style === 'robe' ? 0.62 : 1.12, undefined, 8);
    if (longSleeve || style === 'armor') ring(fa, trim, 0, -fore * 0.7, 0, wr * 1.06, wr * 1.06, limb * 0.2);
    sph(fa, gloves, 0, -fore * 0.86, 0, limb * 1.1, limb * 1.25, limb * 1.0, 8);
  }
  if (has('pauldron')) {
    sph(armL, mixHex(trim, '#aab0c4', 0.55), limb * 0.3, limb * 0.55, 0, limb * 2.2, limb * 1.3, limb * 2.1, 8);
    ring(armL, accent, limb * 0.3, limb * 0.15, 0, limb * 2.15, limb * 2.05, limb * 0.22);
  }

  // ---- head + face
  const cy = hr * 0.9;
  // skin is its own mesh: it is shaded with softened normals but outlined with the true ones
  const skull = makeBone(head.g);
  sph(skull, skin, 0, cy, 0, hr, hr * 0.98, hr * 0.95, seg + 4);
  sph(skull, skin, 0, cy - hr * 0.52, hr * 0.1, hr * 0.7, hr * 0.55, hr * 0.64, seg);
  sph(skull, skin, hr * 0.96, cy - hr * 0.06, -hr * 0.02, hr * 0.13, hr * 0.2, hr * 0.12, 6);
  sph(skull, skin, -hr * 0.96, cy - hr * 0.06, -hr * 0.02, hr * 0.13, hr * 0.2, hr * 0.12, 6);
  const skullTrue = mergeGeometries(skull.parts);
  for (let i = 0; i < skull.parts.length; i++) skull.parts[i].dispose();
  skull.parts.length = 0;
  const skullMesh = new THREE.Mesh(softNormals(skullTrue.clone()), vcMat());
  skullMesh.castShadow = true; skullMesh.userData.noOutline = true;
  skull.g.add(skullMesh);
  const faceTex = makeFaceTexture(m);
  const faceMesh = new THREE.Mesh(gFace(), toonMat('#ffffff', { map: faceTex }));
  faceMesh.position.set(0, cy, 0);
  faceMesh.scale.set(hr * 1.012, hr * 0.98 * 1.012, hr * 0.95 * 1.012);
  faceMesh.userData.noOutline = true;
  head.g.add(faceMesh);

  // ---- hair
  const hc = hair.color || '#6b4a3a', hsd = hair.shade || mixHex(hc, INK, 0.3);
  const hstyle = hair.style || 'short', hlen = hair.length === undefined ? 0.4 : hair.length;
  const R = hr * 1.075;
  const bang = (az, len, wid, sweep) => {
    const pol = 0.72, ra = Math.sin(pol) * R * 0.84, yTop = cy + Math.cos(pol) * R * 0.9, rb = hr * 1.07;   // roots buried in the cap
    const az2 = az + (sweep || 0);
    const tx = Math.sin(az) * ra, tz = Math.cos(az) * ra * 0.97, bx = Math.sin(az2) * rb, bz = Math.cos(az2) * rb * 0.97;
    let L = (len + 0.22) * hr;
    const overEye = Math.abs(az2) > 0.2 && Math.abs(az2) < 0.78;
    if (overEye) L = Math.min(L, yTop - (cy + hr * 0.2));     // strands over an eye stop at the lash line
    orient(head, gCone(5), hc, (tx + bx) * 0.5, yTop - L * 0.42, (tz + bz) * 0.5, bx - tx, -L, bz - tz, Math.sin(az), 0, Math.cos(az), wid * hr, L * 1.15, hr * 0.1);
  };
  const spike = (dx, dy, dz, len, wid, bx, by, bz) => {
    const dl = Math.hypot(dx, dy, dz) || 1; dx /= dl; dy /= dl; dz /= dl;
    const ox = dx + (bx || 0), oy = dy + (by || 0), oz = dz + (bz || 0);
    orient(head, gCone(6), hc, dx * (R * 0.9 + len * hr * 0.3), cy + dy * (R * 0.9 + len * hr * 0.3), dz * (R * 0.9 + len * hr * 0.3), ox, oy, oz, dx, dy + 0.01, dz, wid * hr, len * hr, wid * hr * 0.8);
  };
  const tailChain = (ax, ay, az, len, r, restX, restZ, gain, kind) => {
    const s1 = makeBone(head.g, ax, ay, az);
    const l1 = len * 0.5, l2 = len * 0.55;
    if (kind === 'braid') {
      for (let i = 0; i < 3; i++) sph(s1, i % 2 ? hsd : hc, 0, -l1 * (0.18 + i * 0.32), 0, r * (1 - i * 0.06), l1 * 0.22, r * (0.9 - i * 0.06), 8);
    } else if (kind === 'curtain') {
      cyl(s1, hc, 0, -l1 * 0.5, 0, r, l1, 1.05, r * 0.38, 10);
    } else sph(s1, hc, 0, -l1 * 0.5, 0, r, l1 * 0.62, r, 8);
    const s2 = makeBone(s1.g, 0, -l1, 0);
    if (kind === 'braid') {
      for (let i = 0; i < 3; i++) sph(s2, i % 2 ? hc : hsd, 0, -l2 * (0.1 + i * 0.27), 0, r * (0.8 - i * 0.08), l2 * 0.2, r * (0.72 - i * 0.08), 8);
      ring(s2, accent, 0, -l2 * 0.78, 0, r * 0.62, r * 0.6, r * 0.2);
      s2.parts.push(part(gCone(6), hc, { y: -l2 * 0.92, sx: r * 0.55, sy: l2 * 0.3, sz: r * 0.5, rx: PI }));
    } else if (kind === 'curtain') {
      s2.parts.push(part(gCone(8), hsd, { y: -l2 * 0.45, sx: r * 0.98, sy: l2, sz: r * 0.36, rx: PI }));
    } else s2.parts.push(part(gCone(8), hc, { y: -l2 * 0.42, sx: r * 0.95, sy: l2, sz: r * 0.95, rx: PI }));
    bones.push(s1, s2);
    sways.push(makeSway(s1.g, restX, restZ, gain, 0.05, 70, ax * 9 + 1));
    sways.push(makeSway(s2.g, 0.08, 0, gain * 0.9, 0.08, 55, ax * 9 + 2.4));
  };
  if (hstyle !== 'bald') {
    head.parts.push(part(gCap(seg + 4, 1.5), hc, { y: cy, rx: -0.5, s: R }));
    sph(head, hsd, 0, cy - hr * 0.22, -hr * 0.3, hr * 0.94, hr * 0.8, hr * 0.8, seg);              // darker under-layer at the nape
  } else {
    head.parts.push(part(gTorus(0.16, 12, 3.4), hc, { y: cy - hr * 0.12, rz: -HALF_PI - 1.7, rx: HALF_PI, sx: hr * 0.94, sy: hr * 0.9, sz: hr * 0.7 }));
  }
  // a fringe over the forehead for the styles that wear one; the bangs below are its jagged edge
  if (hstyle !== 'bald' && hstyle !== 'short' && hstyle !== 'bun' && hstyle !== 'curly') {
    head.parts.push(part(gCap(seg + 4, 0.8), hc, { y: cy, z: hr * 0.01, rx: 0.47, s: R * 0.992 }));
  }
  const neat = [[-0.66, 0.6, 0.4, -0.08], [-0.3, 0.5, 0.4, 0.04], [0.02, 0.62, 0.36, 0], [0.32, 0.5, 0.4, -0.04], [0.66, 0.6, 0.4, 0.08]];
  switch (hstyle) {
    case 'spiky': {
      [[-0.78, 0.74, 0.3, -0.16], [-0.38, 0.6, 0.3, -0.1], [0, 0.86, 0.3, 0.12], [0.36, 0.6, 0.3, 0.1], [0.76, 0.78, 0.3, 0.16]].forEach((b) => bang(b[0], b[1], b[2], b[3]));
      [[0, 0.95, -0.3], [0.5, 0.8, -0.3], [-0.5, 0.8, -0.3], [0.85, 0.4, -0.4], [-0.85, 0.4, -0.4], [0, 0.6, -0.8], [0.5, 0.2, -0.88], [-0.5, 0.2, -0.88],
        [0, 0.02, -1], [0.3, 0.95, 0.15], [-0.3, 0.95, 0.15], [0.75, -0.1, -0.7], [-0.75, -0.1, -0.7]]
        .forEach((d) => spike(d[0], d[1], d[2], 0.62 + rng() * 0.3, 0.32, 0, 0.25, -0.4));
      break;
    }
    case 'messy': {
      [[-0.72, 0.7, 0.33, 0.2], [-0.3, 0.5, 0.3, -0.16], [0.1, 0.74, 0.3, 0.2], [0.5, 0.55, 0.3, -0.1], [0.85, 0.7, 0.3, 0.1]].forEach((b) => bang(b[0], b[1], b[2], b[3]));
      for (let i = 0; i < 11; i++) {
        const a = rng() * TAU, e = 0.15 + rng() * 1.1;
        spike(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e) - 0.35, 0.36 + rng() * 0.3, 0.34, rng.range(-0.5, 0.5), rng.range(-0.1, 0.4), rng.range(-0.5, 0.2));
      }
      break;
    }
    case 'twintails': {
      neat.forEach((b) => bang(b[0], b[1], b[2], b[3]));
      bang(-1.2, 1.2, 0.26, 0); bang(1.2, 1.2, 0.26, 0);
      const L = H * (0.12 + 0.3 * hlen);
      for (let s = -1; s <= 1; s += 2) {
        sph(head, accent, s * hr * 0.95, cy + hr * 0.48, -hr * 0.15, hr * 0.17, hr * 0.17, hr * 0.17, 8);
        tailChain(s * hr * 1.0, cy + hr * 0.44, -hr * 0.18, L, hr * 0.3, 0.1, s * 0.38, 0.75, 'tail');
      }
      break;
    }
    case 'ponytail': {
      neat.forEach((b) => bang(b[0], b[1], b[2], b[3]));
      sph(head, accent, 0, cy + hr * 0.6, -hr * 0.88, hr * 0.17, hr * 0.17, hr * 0.17, 8);
      tailChain(0, cy + hr * 0.58, -hr * 0.95, H * (0.1 + 0.3 * hlen), hr * 0.3, 0.55, 0, 0.8, 'tail');
      break;
    }
    case 'braid': {
      neat.forEach((b) => bang(b[0], b[1], b[2], b[3]));
      bang(-1.15, 1.25, 0.28, 0); bang(1.15, 1.25, 0.28, 0);
      tailChain(0, cy - hr * 0.4, -hr * 0.82, H * (0.15 + 0.3 * hlen), hr * 0.24, 0.12, 0, 0.6, 'braid');
      break;
    }
    case 'long': {
      neat.forEach((b) => bang(b[0], b[1], b[2], b[3]));
      bang(-1.15, 1.5, 0.3, 0); bang(1.15, 1.5, 0.3, 0);
      tailChain(0, cy - hr * 0.05, -hr * 0.6, H * (0.12 + 0.3 * hlen), hr * 0.92, 0.1, 0, 0.5, 'curtain');
      break;
    }
    case 'bun': {
      neat.forEach((b) => bang(b[0], b[1], b[2], b[3]));
      sph(head, hc, 0, cy + hr * 0.82, -hr * 0.62, hr * 0.42, hr * 0.4, hr * 0.42, 10);
      orient(head, gCyl(1, 5), accent, 0, cy + hr * 0.86, -hr * 0.62, 1, 0.25, 0.1, 0, 1, 0, hr * 0.03, hr * 1.15, hr * 0.03);
      break;
    }
    case 'bob': {
      for (let i = 0; i < 6; i++) bang(-0.8 + i * 0.32, 0.52, 0.3, 0);
      head.parts.push(part(gBand(14, 0.85, 1.05, 1.05), hc, { y: cy, s: hr * 1.11 }));
      break;
    }
    case 'curly': {
      for (let i = 0; i < 16; i++) {
        const a = rng() * TAU, e = -0.25 + rng() * 1.5;
        const dx = Math.sin(a) * Math.cos(e), dy = Math.sin(e), dz = Math.cos(a) * Math.cos(e);
        if (dz > 0.45 && dy < 0.45) continue;                                    // keep the face clear
        sph(head, i % 3 ? hc : hsd, dx * hr * 0.98, cy + dy * hr * 0.98, dz * hr * 0.98, hr * 0.3, hr * 0.3, hr * 0.3, 8);
      }
      for (let i = 0; i < 4; i++) sph(head, hc, Math.sin(-0.6 + i * 0.4) * hr * 0.9, cy + hr * 0.62, Math.cos(-0.6 + i * 0.4) * hr * 0.86, hr * 0.24, hr * 0.22, hr * 0.2, 8);
      break;
    }
    case 'short': [[-0.5, 0.4, 0.36, 0], [0, 0.46, 0.36, 0.1], [0.5, 0.4, 0.36, 0]].forEach((b) => bang(b[0], b[1], b[2], b[3])); break;
    default: break;
  }
  if (hair.ahoge) {
    const ah = makeBone(head.g, 0, cy + R * 0.96, hr * 0.12);
    orient(ah, gCone(5), hc, 0, hr * 0.2, hr * 0.06, 0, 1, 0.35, 0, 0, 1, hr * 0.1, hr * 0.44, hr * 0.05);
    orient(ah, gCone(5), hc, 0, hr * 0.44, hr * 0.2, 0, 0.35, 1, 0, 1, 0, hr * 0.07, hr * 0.34, hr * 0.045);
    bones.push(ah);
    sways.push(makeSway(ah.g, 0, 0, 0.5, 0.12, 110, 0.7));
  }

  // ---- extras
  if (has('headband')) {
    ring(head, trim, 0, cy + hr * 0.5, 0, hr * 0.95, hr * 0.92, hr * 0.085);
    for (let s = -1; s <= 1; s += 2) {
      const tb = makeBone(head.g, s * hr * 0.12, cy + hr * 0.46, -hr * 0.95);
      box(tb, trim, 0, -hr * 0.42, 0, hr * 0.17, hr * 0.84, hr * 0.03);
      bones.push(tb);
      sways.push(makeSway(tb.g, 0.5, s * 0.2, 1.0, 0.14, 55, s * 2));
    }
  }
  if (has('goggles')) {
    ring(head, '#6b4a3a', 0, cy + hr * 0.66, 0, hr * 0.84, hr * 0.8, hr * 0.06);
    for (let s = -1; s <= 1; s += 2) {
      orient(head, gCyl(1, 10), '#c9a05a', s * hr * 0.34, cy + hr * 0.72, hr * 0.74, 0, 0.45, 1, 0, 1, 0, hr * 0.24, hr * 0.16, hr * 0.24);
      orient(head, gCyl(1, 10), accent, s * hr * 0.34, cy + hr * 0.745, hr * 0.79, 0, 0.45, 1, 0, 1, 0, hr * 0.18, hr * 0.14, hr * 0.18);
    }
  }
  if (has('flowerCrown')) {
    const cols = [accent, '#fff6e6', '#ffd84a'];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      sph(head, cols[i % 3], Math.sin(a) * hr * 0.9, cy + hr * 0.62 + Math.cos(a) * hr * 0.05, Math.cos(a) * hr * 0.86, hr * 0.15, hr * 0.12, hr * 0.15, 6);
      orient(head, gCone(4), '#4fae6a', Math.sin(a + 0.3) * hr * 0.95, cy + hr * 0.57, Math.cos(a + 0.3) * hr * 0.9, Math.sin(a + 0.3), 0.3, Math.cos(a + 0.3), 0, 1, 0, hr * 0.07, hr * 0.22, hr * 0.03);
    }
  }
  if (has('wideHat')) {
    const hatCol = mixHex(top, '#ffffff', 0.08);
    head.parts.push(part(gCyl(1, 16), hatCol, { y: cy + hr * 0.7, sx: hr * 1.95, sy: hr * 0.07, sz: hr * 1.95, rx: -0.12 }));
    head.parts.push(part(gCyl(0.55, 12), hatCol, { y: cy + hr * 1.08, z: -hr * 0.05, sx: hr * 0.98, sy: hr * 0.72, sz: hr * 0.98, rx: -0.12 }));
    sph(head, hatCol, 0, cy + hr * 1.42, -hr * 0.1, hr * 0.54, hr * 0.2, hr * 0.54, 10);
    head.parts.push(part(gTorus(0.12, 14, TAU), trim, { y: cy + hr * 0.8, z: -hr * 0.02, rx: HALF_PI - 0.12, sx: hr * 1.0, sy: hr * 1.0, sz: hr * 0.6 }));
  }
  if (has('cap')) {
    sph(head, trim, 0, cy + hr * 0.98, -hr * 0.08, hr * 0.8, hr * 0.46, hr * 0.8, 10);
    ring(head, mixHex(trim, INK, 0.12), 0, cy + hr * 0.74, -hr * 0.04, hr * 0.8, hr * 0.78, hr * 0.09);
  }
  if (has('hood')) {
    head.parts.push(part(gCap(seg + 2, 2.0), top, { y: cy, z: -hr * 0.06, rx: -0.55, s: hr * 1.2 }));
    ring(torso, top, 0, tl * 0.95, -0.01 * k, shW * 0.66, shW * 0.6, 0.045 * k);
  }
  if (has('earmuffs')) {
    head.parts.push(part(gTorus(0.06, 14, PI), accent, { y: cy, sx: hr * 1.1, sy: hr * 1.12, sz: hr * 1.0 }));
    for (let s = -1; s <= 1; s += 2) sph(head, '#ffffff', s * hr * 1.02, cy - hr * 0.06, 0, hr * 0.2, hr * 0.33, hr * 0.33, 8);
  }
  if (has('glasses')) {
    for (let s = -1; s <= 1; s += 2) head.parts.push(part(gTorus(0.07, 14, TAU), '#3a3048', { x: s * hr * 0.4, y: cy - hr * 0.08, z: hr * 0.95, ry: s * 0.4, s: hr * 0.29 }));
    box(head, '#3a3048', 0, cy - hr * 0.06, hr * 1.02, hr * 0.26, hr * 0.035, hr * 0.03);
  }
  if (has('beard')) {
    sph(head, hc, 0, cy - hr * 1.0, hr * 0.32, hr * 0.6, hr * 0.46, hr * 0.48, 10);
    sph(head, hsd, 0, cy - hr * 1.28, hr * 0.3, hr * 0.38, hr * 0.34, hr * 0.32, 8);
  }
  if (has('bow')) {
    for (let s = -1; s <= 1; s += 2) b_cone(head, accent, s * hr * 0.3, cy + hr * 1.02, -hr * 0.3, hr * 0.26, hr * 0.5, hr * 0.12, s * HALF_PI);
    sph(head, accent, 0, cy + hr * 1.02, -hr * 0.3, hr * 0.13, hr * 0.13, hr * 0.13, 8);
  }
  if (has('pipe')) {
    orient(head, gCyl(1, 5), '#5a3f2a', hr * 0.3, cy - hr * 0.56, hr * 1.02, 0.25, -0.35, 1, 0, 1, 0, hr * 0.03, hr * 0.42, hr * 0.03);
    cyl(head, '#5a3f2a', hr * 0.36, cy - hr * 0.6, hr * 1.22, hr * 0.07, hr * 0.14, 1.2, undefined, 6);
  }
  if (has('satchel')) {
    box(hips, '#8a5a3c', -hipW * 1.12, -hipW * 0.25, -hipW * 0.1, hipW * 0.5, hipW * 1.1, hipW * 1.25);
    box(hips, trim, -hipW * 1.4, -hipW * 0.05, -hipW * 0.1, hipW * 0.06, hipW * 0.55, hipW * 1.3);
    // strap from the left shoulder to the right hip, front and back
    const strapA = Math.atan2(shW * 1.5, tl * 0.8), strapL = Math.hypot(shW * 1.5, tl * 0.8) * 1.04;
    box(torso, '#8a5a3c', 0, tl * 0.5, zf(tl * 0.5) * 1.03, 0.036 * k, strapL, 0.014 * k, { rz: -strapA });
    box(torso, '#8a5a3c', 0, tl * 0.5, -zf(tl * 0.5) * 1.03, 0.036 * k, strapL, 0.014 * k, { rz: -strapA });
  }
  if (has('backpack')) {
    const bz = -(zf(tl * 0.5) + 0.085 * k);
    box(torso, '#8a5a3c', 0, tl * 0.48, bz, 0.3 * k, 0.34 * k, 0.17 * k);
    box(torso, trim, 0, tl * 0.6, bz - 0.09 * k, 0.26 * k, 0.12 * k, 0.02 * k);
    torso.parts.push(part(gCyl(1, 8), accent, { y: tl * 0.48 + 0.21 * k, z: bz, rz: HALF_PI, sx: 0.06 * k, sy: 0.34 * k, sz: 0.06 * k }));
    for (let s = -1; s <= 1; s += 2) box(torso, '#6b4a3a', s * shW * 0.6, tl * 0.62, zf(tl * 0.62) * 1.0, 0.035 * k, tl * 0.62, 0.02 * k);
  }

  // ---- skirts and coat tails (one swaying bone under the hips)
  let skirtLen = 0, skirtCol = bottom, overLen = 0;
  if (style === 'robe') { overLen = legLen * 0.86; } else if (style === 'dress') { overLen = legLen * 0.62; }
  else if (style === 'coat') { overLen = legLen * 0.4; } else if (style === 'tunic') { overLen = legLen * 0.26; }
  if (out.skirt && !longSkirt) skirtLen = Math.max(legLen * 0.36, overLen + legLen * 0.08);
  if (skirtLen > 0 || overLen > 0) {
    const sk = makeBone(hips.g, 0, hipW * 0.3, 0);
    if (skirtLen > 0) cyl(sk, skirtCol, 0, -skirtLen * 0.5, 0, hipW * 1.55 + skirtLen * 0.16, skirtLen, (waistW * 1.02) / (hipW * 1.55 + skirtLen * 0.16), (hipW * 1.55 + skirtLen * 0.16) * 0.9, seg);
    if (overLen > 0) {
      const rb = hipW * 1.3 + overLen * 0.24;
      cyl(sk, top, 0, -overLen * 0.5, 0, rb, overLen, (waistW * 1.06) / rb, rb * (style === 'robe' ? 0.92 : 0.86), seg);
      ring(sk, trim, 0, -overLen * 0.97, 0, rb * 1.01, rb * (style === 'robe' ? 0.93 : 0.87), 0.016 * k);
      if (style === 'robe') box(sk, trim, 0, -overLen * 0.5, rb * 0.8, waistW * 0.3, overLen * 0.96, 0.03 * k, { rx: -0.2 });
    }
    bones.push(sk);
    sways.push(makeSway(sk.g, 0, 0, 0.14, 0.02, 90, 0.3));
  }

  // ---- cape, scarf, lantern (secondary motion)
  const zb = -zf(tl * 0.9);
  if (out.cape) {
    const cp = out.cape, total = (0.25 + 0.6 * (cp.length || 0.5)) * H * 0.62, n = 3, sl = total / n;
    let parent = torso.g, py = tl * 0.92, pz = zb - 0.012 * k;
    box(torso, cp.color, 0, tl * 0.93, zb * 0.5, shW * 1.95, 0.03 * k, Math.abs(zb) * 1.5);       // mantle over the shoulders
    for (let i = 0; i < n; i++) {
      const cb = makeBone(parent, 0, py, pz);
      // each panel flares towards the hem, so the three of them read as one piece of cloth
      const wT = shW * (0.9 + i * 0.13), wB = shW * (0.9 + (i + 1) * 0.13), w0 = wB * 2;
      cyl(cb, cp.color, 0, -sl * 0.5, -0.008 * k, wB, sl * 1.03, wT / wB, 0.014 * k, 4);
      cyl(cb, cp.inner || cp.color, 0, -sl * 0.5, 0.008 * k, wB * 0.93, sl * 1.0, wT / wB, 0.01 * k, 4);
      if (i === n - 1) for (let j = -1; j <= 1; j++) cb.parts.push(part(gCone(4), cp.color, { x: j * w0 * 0.3, y: -sl * 1.08, z: -0.008 * k, sx: w0 * 0.16, sy: sl * 0.3, sz: 0.012 * k, rx: PI }));
      bones.push(cb);
      sways.push(makeSway(cb.g, i === 0 ? 0.16 : 0.06, 0, i === 0 ? 0.55 : 0.45, 0.035 + i * 0.02, 60 - i * 8, i * 1.1));
      parent = cb.g; py = -sl; pz = 0;
    }
  }
  if (out.scarf) {
    const sc = out.scarf, tailLen = (0.12 + 0.34 * (sc.tail === undefined ? 0.5 : sc.tail)) * H;
    ring(torso, sc.color, 0, tl * 0.97, 0, limb * 1.75, limb * 1.6, limb * 0.62);
    sph(torso, sc.color, -limb * 1.2, tl * 0.96, -limb * 1.3, limb * 0.7, limb * 0.6, limb * 0.7, 8);    // knot
    for (let t = 0; t < 2; t++) {
      const l1 = tailLen * (t ? 0.4 : 0.5), l2 = tailLen * (t ? 0.4 : 0.5);
      const s1 = makeBone(torso.g, -limb * (1.2 + t * 0.5), tl * 0.95, -limb * 1.5);
      box(s1, sc.color, 0, -l1 * 0.5, 0, limb * 2.3, l1 * 1.05, 0.014 * k);
      const s2 = makeBone(s1.g, 0, -l1, 0);
      box(s2, sc.color, 0, -l2 * 0.45, 0, limb * 2.1, l2 * 0.9, 0.014 * k);
      box(s2, mixHex(sc.color, accent, 0.6), 0, -l2 * 0.84, 0, limb * 2.14, l2 * 0.12, 0.018 * k);
      for (let j = -1; j <= 1; j += 2) s2.parts.push(part(gCone(4), sc.color, { x: j * limb * 0.55, y: -l2 * 1.0, sx: limb * 0.5, sy: l2 * 0.24, sz: 0.012 * k, rx: PI }));
      bones.push(s1, s2);
      sways.push(makeSway(s1.g, 0.22 + t * 0.16, -0.1 - t * 0.2, 1.0, 0.1, 50, t * 2.1));
      sways.push(makeSway(s2.g, 0.15, 0, 0.9, 0.14, 42, t * 2.1 + 1));
    }
  }
  const lights = [];
  if (has('lantern')) {
    const lb = makeBone(hips.g, hipW * 1.02, hipW * 0.25, hipW * 0.25);
    cyl(lb, '#5a3f2a', 0, -0.05 * k, 0, 0.006 * k, 0.1 * k, 1, undefined, 4);
    cyl(lb, trim, 0, -0.105 * k, 0, 0.042 * k, 0.018 * k, 0.6, undefined, 6);
    cyl(lb, trim, 0, -0.215 * k, 0, 0.03 * k, 0.018 * k, 1.4, undefined, 6);
    for (let i = 0; i < 4; i++) cyl(lb, '#5a3f2a', Math.sin(i * HALF_PI) * 0.036 * k, -0.16 * k, Math.cos(i * HALF_PI) * 0.036 * k, 0.004 * k, 0.1 * k, 1, undefined, 4);
    bones.push(lb);
    const core = new THREE.Mesh(gSphere(8), toonMat('#ffd27a', { emissive: '#ffb84a', emissiveIntensity: 1.0, rim: 0 }));
    core.scale.set(0.03 * k, 0.04 * k, 0.03 * k); core.position.y = -0.16 * k; core.userData.noOutline = true;
    const halo = new THREE.Mesh(gSphere(8), glowMat('#ffc85a', { opacity: 0.28 }));
    halo.scale.setScalar(0.085 * k); halo.position.y = -0.16 * k;
    lb.g.add(core, halo);
    lights.push(halo);
    sways.push(makeSway(lb.g, 0, 0, 0.7, 0.07, 40, 2.2));
  }
  if (has('starPin')) {
    const pin = new THREE.Mesh(gOcta(), toonMat('#ffe9a8', { emissive: '#ffd84a', emissiveIntensity: 0.8, rim: 0 }));
    pin.scale.set(0.035 * k, 0.045 * k, 0.014 * k); pin.userData.noOutline = true;
    if (has('wideHat')) { pin.position.set(0, cy + hr * 0.86, hr * 0.98); head.g.add(pin); }
    else { pin.position.set(waistW * 0.5, tl * 0.72, zf(tl * 0.72) * 1.08); torso.g.add(pin); }
  }

  // ---- merge bones into meshes
  for (let i = 0; i < bones.length; i++) finishBone(bones[i]);

  if (npc) {
    // Separate transforms, shared immutable geometry. The left mesh owns
    // disposal and outlineGeometry can reuse its smoothed normals.
    const pair = (left, right) => {
      right.mesh = left.mesh.clone(false);
      right.mesh.userData.sharedGeometry = true;
      right.g.add(right.mesh);
    };
    pair(legL, legR);
    pair(shinL, shinR);
    if (pairedArms) {
      pair(armL, armR);
      pair(foreL, foreR);
    }
  }

  // ---- weapon, mounts, Windkite
  const wspec = !npc && m.weapon ? m.weapon : null;
  const wtype = wspec ? wspec.type : null;
  let weapon = null;
  const backMount = new THREE.Group();
  backMount.position.set(0, tl * 0.55, -(zf(tl * 0.55) + 0.07 * k + (out.cape ? 0.03 * k : 0)));
  torso.g.add(backMount);
  const focusMount = new THREE.Group();
  const focusBase = { x: -0.36 * k, y: waistUp + tl * 0.72, z: 0.24 * k };
  focusMount.position.set(focusBase.x, focusBase.y, focusBase.z);
  body.g.add(focusMount);
  if (wspec) weapon = buildWeapon(wspec, k);
  let kite = null;
  if (!npc && o.kite !== false) {
    kite = buildKite(k, top, mixHex(trim, '#ffffff', 0.2), sways);
    kite.position.set(0, shY + armLen * 0.9, armLen * 0.34);
    kite.visible = false;
    torso.g.add(kite);
  }

  // ink outlines: a finer line on the head, where the detail is
  if (kite) kite.scale.setScalar(1);
  const ink = 0.015 * clamp(k, 0.85, 1.1);
  root.updateWorldMatrix(true, true);
  const inkList = [];
  root.traverse((ob) => {
    if (!ob.isMesh || ob.userData.noOutline || ob.userData.isOutline || ob.material.transparent) return;
    let onHead = false;
    for (let q = ob.parent; q && q !== root; q = q.parent) if (q === head.g) { onHead = true; break; }
    inkList.push(ob, onHead ? ink * 0.72 : ink);
  });
  for (let i = 0; i < inkList.length; i += 2) {
    const ob = inkList[i];
    const outline = addOutline(ob, Math.round((inkList[i + 1] / (ob.scale.x || 1)) * 2000) / 2000);
    if (npc && ob.userData.sharedGeometry) outline.userData.sharedGeometry = true;
  }
  const skullInk = new THREE.Mesh(outlineGeometry(skullTrue), outlineMat(Math.round(ink * 0.72 * 2000) / 2000, INK));
  skullInk.userData.isOutline = true; skullInk.matrixAutoUpdate = false; skullInk.raycast = () => {};
  skullMesh.add(skullInk);
  if (kite) kite.scale.setScalar(0.01);

  // ---- the Humanoid object
  const h = {
    root, height: H, model: m, k, hipY, wtype, npc,
    rig, body: body.g, torso: torso.g, head: head.g, armL: armL.g, armR: armR.g, foreL: foreL.g, foreR: foreR.g,
    legL: legL.g, legR: legR.g, shinL: shinL.g, shinR: shinR.g, handL, handR, backMount, focusMount, focusBase,
    weapon, weaponShown: true, stowed: false, kite, kiteOn: false, kiteS: 0,
    releaseAppearance() {
      faceTex.dispose(); faceMesh.material.dispose();
      for (const w of new Set([h.weapon, ...Object.values(h.arsenal || {})])) w?.gemMat?.dispose();
    },
    faceTex, faceCy: cy, mood: 'neutral', moodT: 0, blinkT: 1 + rng() * 3, blinkOn: 0, talkT: 0, talkOpen: false,
    sways, lights, seed: rng() * 10,
    pose: new Float32Array(NCH), from: new Float32Array(NCH), target: new Float32Array(NCH),
    anim: '', animDef: null, animT: 0, animSpeed: 1, animOnce: false, blendT: 1, blendDur: 0.16,
    phase: 0, moveAmt: 0, time: rng() * 20, stepped: 0,
    motion: { fwd: 0, up: 0, turn: 0 },
    setAnim(name, op) { setAnim(h, name, op); },
    update(dt, moveSpeed01) { updateHumanoid(h, dt, moveSpeed01 || 0); },
    setFace(mood) { setFace(h, mood); },
    setWeaponVisible(v) { h.weaponShown = !!v; if (h.weapon) h.weapon.obj.visible = h.weaponShown && !G.sys.real && G.mode !== 'title'; },
    headPos(out) {
      h.head.updateWorldMatrix(true, false);
      const e = h.head.matrixWorld.elements;
      out.x = e[12] + e[4] * h.faceCy; out.y = e[13] + e[5] * h.faceCy; out.z = e[14] + e[6] * h.faceCy;
      return out;
    },
  };
  if (weapon) { h.stowed = true; setStowed(h, false); }
  setAnim(h, 'idle');
  restPose(h.pose, wtype);
  applyPose(h, h.pose);
  return h;
}

/** Flattened cone used for ribbons and necklines: tip down by default, `roll` turns it about Z. */
function b_cone(b, col, x, y, z, w, hgt, d, roll) {
  b.parts.push(part(gCone(4), col, { x, y, z, sx: w, sy: hgt, sz: d, rz: roll === undefined ? PI : roll }));
}

/** Move the weapon between the hand and the back (or, for a focus, between floating at the hand and at the shoulder). */
function setStowed(h, stowed) {
  const w = h.weapon;
  if (!w || h.stowed === stowed) return;
  h.stowed = stowed;
  const o = w.obj, k = h.k;
  o.rotation.set(0, 0, 0); o.position.set(0, 0, 0); o.scale.setScalar(1);
  if (w.type === 'focus') {
    h.focusMount.add(o);
    if (stowed) { o.position.set(0.5 * k, 0.05 * k, -0.42 * k); o.scale.setScalar(0.7); }
    return;
  }
  if (!stowed) { (w.type === 'bow' ? h.handL : h.handR).add(o); return; }
  h.backMount.add(o);
  if (w.type === 'sword' || w.type === 'hammer') { o.rotation.z = 2.55; o.position.set(0.22 * k, 0.32 * k, 0); }
  else if (w.type === 'broom' || w.type === 'glaive' || w.type === 'spear') { o.rotation.z = 0.32; o.position.set(-0.06 * k, -0.3 * k, 0); }
  else { o.rotation.set(0, HALF_PI, 0.5); o.position.set(0, 0.04 * k, -0.03 * k); }
}

/** Another kind of weapon in this figure's hands (or on its back). Each kind is built once and kept. The caller sees to it that no swing is running. */
export function rearm(h, type) {
  const w = h.weapon;
  if (!w || h.wtype === type || !Object.hasOwn(GRIP_REST, type)) return;
  const made = h.arsenal || (h.arsenal = {}), stowed = h.stowed;
  made[h.wtype] = w; w.obj.removeFromParent();
  let n = made[type];
  if (!n) {
    n = buildWeapon({ ...h.model.weapon, type }, h.k);
    const list = []; n.obj.traverse((ob) => { if (ob.isMesh && !ob.userData.noOutline && !ob.userData.isOutline && !ob.material.transparent) list.push(ob); });
    for (const ob of list) addOutline(ob, Math.round((0.015 * clamp(h.k, 0.85, 1.1) / (ob.scale.x || 1)) * 2000) / 2000);
  }
  h.weapon = n; h.wtype = type; n.obj.visible = h.weaponShown && !G.sys.real && G.mode !== 'title';
  n.gemMat.color.copy(w.gemMat.color); n.gemMat.emissive.copy(w.gemMat.emissive);
  if (h.skin) gripFor(h.skin, h);
  h.stowed = !stowed; setStowed(h, stowed);
}

function setFace(h, mood) {
  if (!(mood in MOOD_COL)) mood = 'neutral';
  h.mood = mood;
  h.talkOpen = false;
  h.faceTex.offset.x = MOOD_COL[mood] / MOODS.length;
}

// =============================================================================
// 4. ANIMATION
// =============================================================================
// Pose channels (radians unless noted). Arms: x = raise forward, y = sweep inward, z = lift sideways; e = elbow.
// Legs: x = swing forward, z = spread; k = knee. w* = weapon grip rotation. f* = focus offset (m). sq = squash.
const BY = 0, BRX = 1, BRY = 2, BRZ = 3, TRX = 4, TRY = 5, TRZ = 6, HRX = 7, HRY = 8, HRZ = 9,
  ALX = 10, ALY = 11, ALZ = 12, EL = 13, ARX = 14, ARY = 15, ARZ = 16, ER = 17,
  LLX = 18, LLZ = 19, KL = 20, LRX = 21, LRZ = 22, KR = 23,
  WRX = 24, WRY = 25, WRZ = 26, FX = 27, FY = 28, FZ = 29, SQ = 30, BZ = 31, NCH = 32;
const CHN = {
  by: BY, brx: BRX, bry: BRY, brz: BRZ, trx: TRX, try: TRY, trz: TRZ, hrx: HRX, hry: HRY, hrz: HRZ,
  alx: ALX, aly: ALY, alz: ALZ, el: EL, arx: ARX, ary: ARY, arz: ARZ, er: ER,
  llx: LLX, llz: LLZ, kl: KL, lrx: LRX, lrz: LRZ, kr: KR, wrx: WRX, wry: WRY, wrz: WRZ, fx: FX, fy: FY, fz: FZ, sq: SQ, bz: BZ,
};
const GRIP_REST = { broom: 0.2, hammer: 2.3, sword: 2.3, glaive: 0.2, spear: 0.2, bow: 0.12, focus: 0 };
const GRIP_REST_Z = { broom: 0, hammer: 0.3, sword: 0.3, glaive: 0, bow: 0, focus: 0 };

function restPose(p, wtype) {
  p.fill(0);
  p[ALZ] = 0.13; p[ARZ] = 0.13; p[EL] = 0.2; p[ER] = 0.2;
  p[WRX] = GRIP_REST[wtype] || 0; p[WRZ] = GRIP_REST_Z[wtype] || 0;
}

function applyPose(h, p) {
  const b = h.body;
  b.position.y = h.hipY + p[BY] * h.k; b.position.z = p[BZ] * h.k;
  b.rotation.set(p[BRX], p[BRY], p[BRZ]);
  h.torso.rotation.set(p[TRX], p[TRY], p[TRZ]);
  h.head.rotation.set(p[HRX], p[HRY], p[HRZ]);
  h.armL.rotation.set(-p[ALX], -p[ALY], p[ALZ]);
  h.armR.rotation.set(-p[ARX], p[ARY], -p[ARZ]);
  h.foreL.rotation.x = -p[EL]; h.foreR.rotation.x = -p[ER];
  h.legL.rotation.set(-p[LLX], 0, p[LLZ]);
  h.legR.rotation.set(-p[LRX], 0, -p[LRZ]);
  h.shinL.rotation.x = p[KL]; h.shinR.rotation.x = p[KR];
  if (h.wtype === 'bow') h.handL.rotation.set(p[WRX], p[WRY], p[WRZ]);
  else if (h.wtype) h.handR.rotation.set(p[WRX], p[WRY], p[WRZ]);
  const sq = p[SQ];
  h.rig.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5);
  if (h.wtype === 'focus') {
    const fb = h.focusBase;
    h.focusMount.position.set(fb.x + p[FX] * h.k, fb.y + (p[FY] + Math.sin(h.time * 2.2) * 0.03) * h.k, fb.z + p[FZ] * h.k);
  }
}

// ---- procedural loops ---------------------------------------------------------
function poseIdle(h, t, p) {
  const b = Math.sin(t * 1.9 + h.seed), b2 = Math.sin(t * 0.7 + h.seed * 2.3);
  p[BY] = -0.006 + b * 0.006;
  p[TRX] = 0.02 + b * 0.018;
  p[HRX] = -0.03 - b * 0.012; p[HRY] = b2 * 0.12; p[HRZ] = Math.sin(t * 0.43 + 1) * 0.03;
  p[ALX] = -0.04 + b * 0.03; p[ARX] = -0.04 - b * 0.03;
  p[ALZ] = 0.14 + b * 0.015; p[ARZ] = 0.14 + b * 0.015;
  p[EL] = 0.24; p[ER] = 0.24;
  p[LLZ] = 0.05; p[LRZ] = 0.05;
  p[BRZ] = b2 * 0.012;
}
function poseTalk(h, t, p) {
  poseIdle(h, t, p);
  const g = Math.sin(t * 2.6 + h.seed), g2 = Math.sin(t * 4.1);
  p[ARX] = 0.85 + g * 0.18; p[ARY] = 0.3 + g2 * 0.1; p[ER] = 1.35 + g2 * 0.25;
  p[ALX] = 0.25 + g * 0.08; p[EL] = 0.7;
  p[HRX] = Math.sin(t * 5) * 0.04; p[TRX] = 0.04;
}
function poseLoco(h, p, gait) {
  const ph = h.phase, s = Math.sin(ph), c = Math.cos(ph);
  const A = gait === 0 ? 0.42 : gait === 1 ? 0.82 : 1.02;
  const kb = gait === 0 ? 0.55 : gait === 1 ? 1.25 : 1.5;
  const arm = gait === 0 ? 0.36 : gait === 1 ? 0.85 : 1.12;
  p[LLX] = s * A + 0.08; p[LRX] = -s * A + 0.08;
  p[KL] = 0.12 + kb * Math.max(0, c); p[KR] = 0.12 + kb * Math.max(0, -c);
  p[ALX] = -s * arm; p[ARX] = s * arm;
  const eb = gait === 0 ? 0.32 : 1.15;
  p[EL] = eb + Math.max(0, -s) * 0.3; p[ER] = eb + Math.max(0, s) * 0.3;
  p[ALZ] = p[ARZ] = gait === 0 ? 0.12 : 0.2;
  p[BY] = (Math.cos(2 * ph) * 0.5 - 0.5) * (gait === 0 ? 0.022 : 0.055) - (gait === 2 ? 0.03 : 0);
  p[BRX] = gait === 0 ? 0.04 : gait === 1 ? 0.16 : 0.3;
  p[TRY] = s * (gait === 0 ? 0.08 : 0.2);
  p[HRY] = -p[TRY] * 0.7; p[HRX] = -p[BRX] * 0.6;
  p[BRZ] = s * 0.03;
  if (gait === 2) {
    // Recover the heel as the thigh passes under the hips, then extend for contact.
    const recovery = 0.94 * c - 0.34 * s;
    p[LLX] = 0.22 + 0.73 * s; p[LRX] = 0.22 - 0.73 * s;
    p[KL] = 0.23 + 1.03 * Math.max(0, recovery) ** 2;
    p[KR] = 0.23 + 1.03 * Math.max(0, -recovery) ** 2;
    p[BRX] = 0.18; p[HRX] = -0.14;
    p[BY] = -0.024 - 0.044 * c * c;
    p[ALX] = -0.31 - 0.79 * s; p[ARX] = -0.31 + 0.79 * s;
    p[TRY] = 0.21 * s + 0.05 * c;
    p[HRY] = -0.8 * p[TRY];
  }
  if ((h.wtype === 'sword' || h.wtype === 'hammer') && !h.stowed) { p[ARX] = s * arm * 0.4 - 0.2; p[ER] = 0.7; p[WRX] = 2.5; }   // blade trails low
}
function poseJump(h, t, p) {
  const u = 1 - (1 - t) * (1 - t);
  p[LLX] = lerp(0.2, 0.8, u); p[KL] = lerp(0.4, 1.35, u); p[LRX] = lerp(0, -0.3, u); p[KR] = lerp(0.2, 0.55, u);
  p[ALX] = -0.45 * u; p[ARX] = -0.45 * u; p[ALZ] = 0.13 + 0.45 * u; p[ARZ] = 0.13 + 0.45 * u; p[EL] = 0.5; p[ER] = 0.5;
  p[BRX] = 0.12; p[SQ] = 0.07 * (1 - u); p[HRX] = -0.1;
}
// Tuck on release, then lean into the wind. Open the arms
// as vertical speed runs out so the kite takes over from a balanced pose.
function poseLaunch(h, t, p) {
  const rise = smoothstep(0, 29, h.motion.up);
  const tuck = 1 - smoothstep(.035, .24, t);
  const reach = rise * (1 - tuck);
  p[BRX] = .08 + .43 * reach; p[HRX] = -.85 * p[BRX];
  p[BRZ] = -.12 * Math.sin(t * 6) * rise;
  p[ALX] = -.58 * reach; p[ARX] = -.72 * reach;
  p[ALZ] = 1.27 - .99 * rise; p[ARZ] = 1.23 - .91 * rise;
  p[EL] = .34 + .86 * tuck; p[ER] = .29 + .72 * tuck;
  p[LLX] = .19 + .79 * tuck - .38 * reach; p[KL] = .45 + .91 * tuck;
  p[LRX] = -.22 + .5 * tuck - .19 * reach; p[KR] = .63 + .52 * tuck;
}
function poseFall(h, t, p) {
  const w = Math.sin(t * 9);
  p[ALX] = 0.3 + w * 0.12; p[ARX] = 0.3 - w * 0.12; p[ALZ] = 1.1 + w * 0.1; p[ARZ] = 1.1 - w * 0.1; p[EL] = 0.5; p[ER] = 0.5;
  p[LLX] = 0.25 + w * 0.1; p[KL] = 0.5; p[LRX] = -0.15 - w * 0.1; p[KR] = 0.7;
  p[BRX] = -0.06; p[HRX] = 0.15;
}
function poseGlide(h, t, p) {
  const { cruise, pitch, bank, beat } = h.flight;
  // Hands float out for balance at low speed and sweep aft into the slipstream.
  const drift = Math.sin(t * 2.1) * 0.025;
  p[BRX] = pitch;
  p[BRZ] = bank; p[BY] = -0.035 * beat;
  p[HRX] = -0.82 * p[BRX]; p[HRZ] = -0.55 * bank;
  p[ALX] = p[ARX] = 0.13 - 0.16 * cruise;
  p[ALZ] = 0.28 - 0.11 * cruise + bank * 0.09;
  p[ARZ] = 0.28 - 0.11 * cruise - bank * 0.09;
  p[EL] = p[ER] = 0.29 - 0.11 * cruise;
  p[LLX] = -0.09 - 0.12 * cruise + drift;
  p[LRX] = -0.09 - 0.12 * cruise - drift;
  p[LLZ] = p[LRZ] = 0.075 - 0.04 * cruise;
  p[KL] = p[KR] = 0.32 - 0.16 * cruise + beat * 0.035;
}
function poseClimb(h, t, p) {
  const s = Math.sin(h.phase), c = Math.cos(h.phase);
  p[ALX] = 2.3 + s * 0.5; p[EL] = 0.9 - s * 0.6; p[ARX] = 2.3 - s * 0.5; p[ER] = 0.9 + s * 0.6; p[ALZ] = 0.3; p[ARZ] = 0.3;
  p[LLX] = 0.75 - s * 0.55; p[KL] = 1.3 - s * 0.8; p[LRX] = 0.75 + s * 0.55; p[KR] = 1.3 + s * 0.8;
  p[LLZ] = 0.3; p[LRZ] = 0.3;
  p[BRX] = 0.06; p[HRX] = -0.35; p[BY] = c * 0.02; p[BZ] = -0.1;
}
function poseSwim(h, t, p) {
  const mv = h.moveAmt, s = Math.sin(h.phase), c = Math.cos(h.phase);
  p[BRX] = lerp(0.2, 1.2, mv); p[HRX] = -p[BRX] * 0.78; p[BY] = lerp(0, -0.12, mv) + s * 0.012;
  p[ALX] = lerp(0.9, 1.9 + s * 0.8, mv); p[ARX] = p[ALX];
  p[ALZ] = lerp(0.9 + s * 0.35, 0.2 + (c * 0.5 + 0.5) * 1.0, mv); p[ARZ] = p[ALZ];
  p[EL] = 0.4 + Math.max(0, -s) * 0.7 * mv; p[ER] = p[EL];
  p[LLX] = s * 0.4 - 0.1; p[LRX] = -s * 0.4 - 0.1;
  p[KL] = 0.3 + Math.max(0, c) * 0.5; p[KR] = 0.3 + Math.max(0, -c) * 0.5;
}
function poseDash(h, t, p) {
  p[BRX] = 0.6; p[HRX] = -0.42; p[ALX] = -1.0; p[ARX] = -0.9; p[ALZ] = 0.35; p[ARZ] = 0.35; p[EL] = 0.3; p[ER] = 0.3;
  p[LLX] = 1.0; p[KL] = 0.5; p[LRX] = -0.8; p[KR] = 0.9; p[SQ] = -0.06; p[BY] = -0.06;
}
function poseHit(h, t, p) {
  const r = Math.sin(Math.min(1, t / 0.25) * HALF_PI) * (1 - smoothstep(0.4, 1, t));
  p[BRX] = -0.3 * r; p[TRX] = -0.2 * r; p[HRX] = -0.3 * r;
  p[ALZ] = 0.13 + 0.7 * r; p[ARZ] = 0.13 + 0.7 * r; p[ALX] = -0.3 * r; p[ARX] = -0.3 * r;
  p[KL] = 0.4 * r; p[KR] = 0.4 * r; p[BY] = -0.05 * r;
}
// on a bench or a bed of the homestead: P.seat = { x, y, z, h: height of the seat, yaw, bed } (home/decor.js)
function seatedGreeting(seat,p){
  if(!seat?.hello)return;
  const phase=seat.hello*Math.PI,e=Math.sin(phase);
  p[HRY]+=.46*seat.look*e;
  p[HRX]+=(seat.gesture==='nod'?.28:.1)*e;
  if(seat.gesture==='bow'){
    p[TRX]+=.13*e;
    p[HRX]+=.14*e;
  }
  if(seat.gesture==='tilt')p[HRZ]+=.16*seat.look*e;
  if(seat.gesture==='wave'&&!seat.bike){
    // Keep the elbow close to the body inside narrow cabins.
    p[ARX]=lerp(p[ARX],1.04,e);
    p[ARZ]=lerp(p[ARZ],.44+.17*Math.sin(phase*5),e);
    p[ER]=lerp(p[ER],1.83,e);
  }
}
function poseSit(h, t, p) {
  const seat=h.trafficSeat;
  if(seat&&!seat.passenger){
    const bike=seat.bike;
    p[BY]=(h.seatH+.085-h.hipY)/h.k;
    p[TRX]=bike?.35:.055;p[HRX]=bike?-.25:-.025;
    p[HRY]=.07*Math.sin(t*1.25+h.seed);
    p[ALX]=p[ARX]=bike?.46:.67;p[EL]=p[ER]=bike?.41:.96;
    p[ALZ]=p[ARZ]=bike?.055:.105;
    p[LLZ]=p[LRZ]=bike?.21:.09;
    for(const side of [-1,1]){
      // Solve thigh and shin against opposite crank positions. Phase
      // follows wheel travel and freezes at traffic lights.
      const crank=seat.pedal?.111*side:0;
      const down=bike?.57-crank*Math.cos(seat.phase):.34;
      const forward=bike?.17+crank*Math.sin(seat.phase):.47;
      const knee=2*Math.acos(Math.min(1,Math.hypot(down,forward)/.72));
      p[side<0?LLX:LRX]=Math.atan2(forward,down)+knee*.5;
      p[side<0?KL:KR]=knee;
    }
    seatedGreeting(seat,p);
    return;
  }
  const b = Math.sin(t * 1.6 + h.seed), up = h.seatH != null ? h.seatH : P.seat ? P.seat.h : 0.46; p[BY] = (up + 0.09 - h.hipY) / h.k; p[TRX] = 0.05 + b * 0.015; p[HRX] = 0.02 - b * 0.01; p[HRY] = Math.sin(t * 0.5 + h.seed) * 0.22;
  const low = clamp01((0.4 - up) / 0.25); p[LLX] = p[LRX] = 1.45 + 0.1 * low; p[KL] = 1.4 - 1.0 * low; p[KR] = 1.28 - 0.95 * low; p[LLZ] = p[LRZ] = 0.1; p[ALX] = p[ARX] = 0.42; p[ALZ] = p[ARZ] = 0.1; p[EL] = p[ER] = 0.55;
  seatedGreeting(seat,p);
}
function poseRest(h, t, p) { const b = Math.sin(t * 1.1 + h.seed), up = P.seat ? P.seat.h : 0.5; p[BRX] = -1.53; p[BY] = (up + 0.13 - h.hipY) / h.k; p[TRX] = 0.02 + b * 0.012; p[HRX] = 0.1; p[HRZ] = 0.08; p[LLZ] = p[LRZ] = 0.05; p[KL] = 0.05; p[ALX] = 0.10; p[EL] = 0.35; p[ARX] = 0.05; p[ALZ] = 0.16; p[ARZ] = 0.2; p[ER] = 0.2; }
// astride a Cat Horse: P.ride = { h: saddle height above P.pos.y } (mount/, TEAMS.md); h.rideH lets a friend's copy sit too
function poseRide(h, t, p) {
  const up = h.rideH ?? P.ride?.h ?? 1.47;
  // The saddle supplies all vertical travel. Knees sit outside the flank.
  p[BY] = (up - h.hipY) / h.k + 0.105;
  p[TRX] = 0.13; p[HRX] = -0.09;
  p[LLX] = p[LRX] = 1.02; p[KL] = p[KR] = 1.23;
  p[LLZ] = p[LRZ] = 0.94;
  p[ALX] = p[ARX] = 0.22; p[ALZ] = p[ARZ] = 0.34; p[EL] = p[ER] = 1.37;
}
function poseDeath(h, t, p) {
  const u = t * t * (3 - 2 * t);
  p[BRX] = -1.5 * u; p[BY] = -(h.hipY / h.k - 0.14) * u;
  p[ALZ] = 0.13 + 1.1 * u; p[ARZ] = 0.13 + 1.0 * u; p[EL] = 0.3; p[ER] = 0.5;
  p[LLZ] = 0.16 * u; p[LRZ] = 0.1 * u; p[KR] = 0.5 * u; p[LRX] = 0.3 * u; p[HRX] = 0.2 * u; p[HRZ] = 0.3 * u;
}
/** On one knee by a fallen friend (net/): a hand under their shoulder, the weight going from knee to knee. */
function poseHelp(h, t, p) {
  const w = Math.sin(t * 3.2), k = h.hipY / h.k;
  p[BY] = -k * 0.44 + 0.012 * w; p[BRX] = 0.34 + 0.03 * w; p[HRX] = 0.28; p[LLX] = 1.35; p[KL] = 1.5; p[LRX] = 0.05; p[KR] = 1.75;
  p[ALX] = 1.0 + 0.06 * w; p[ALZ] = 0.1; p[EL] = 0.35; p[ARX] = 0.85 - 0.06 * w; p[ARZ] = 0.16; p[ER] = 0.55;
}
/** Helped up: from the back over one knee to the feet. */
function poseRise(h, t, p) {
  const d = 1 - smoothstep(0, 0.45, t), c = smoothstep(0.1, 0.45, t) * (1 - smoothstep(0.55, 1, t));
  poseDeath(h, d, p); p[BY] = -(h.hipY / h.k) * Math.max(d * 0.86, 0.42 * c); p[BRX] = -1.5 * d * d * (3 - 2 * d) + 0.4 * c; p[LLX] = 1.2 * c; p[KL] = 1.4 * c; p[KR] = Math.max(p[KR], 1.6 * c); p[ALX] = 0.7 * c; p[EL] = 0.3 + 0.4 * c;
}
function poseLand(h, t, p) {
  const c = 1 - smoothstep(0, 1, t);
  p[BY] = -0.2 * c; p[KL] = 1.0 * c; p[KR] = 1.0 * c; p[LLX] = 0.5 * c; p[LRX] = 0.5 * c; p[BRX] = 0.3 * c;
  p[ALZ] = 0.13 + 0.5 * c; p[ARZ] = 0.13 + 0.5 * c; p[SQ] = -0.1 * c;
}
// a landing roll (src/mechanics/move/feel.js rollLanding): tuck, one forward turn low over the ground, up running
function poseRoll(h, t, p) {
  const u = smoothstep(0, 1, t), tuck = Math.sin(Math.PI * Math.min(1, t * 1.15));
  p[BRX] = TAU * (u < 0.5 ? u : u - 1); p[BY] = -(h.hipY / h.k) * 0.55 * tuck; p[HRX] = 0.5 * tuck; p[TRX] = 0.3 * tuck;
  p[LLX] = p[LRX] = 1.3 * tuck; p[KL] = p[KR] = 1.7 * tuck; p[ALX] = p[ARX] = 0.9 * tuck; p[EL] = p[ER] = 1.2 * tuck; p[ALZ] = p[ARZ] = 0.13;
}
function posePlunge(h, t, p) {
  p[BRX] = 0.35; p[HRX] = 0.2;
  p[ARX] = 0.9; p[ER] = 0.6; p[ARY] = 0.3; p[ALX] = 0.9; p[EL] = 0.7; p[ALY] = 0.4;
  if (h.wtype === 'sword' || h.wtype === 'hammer' || h.wtype === 'broom' || h.wtype === 'glaive' || h.wtype === 'spear') p[WRX] = PI + 1.5;
  p[LLX] = 0.6; p[KL] = 1.2; p[LRX] = -0.2; p[KR] = 0.9;
}
function poseWave(h, t, p) {
  poseIdle(h, h.time, p);
  const e = smoothstep(0, 0.23, t) * (1 - smoothstep(0.74, 0.99, t));
  const phase = (t - 0.2) * TAU * 3.4;
  const beat = e * (1 - 0.38 * smoothstep(0.42, 0.8, t));
  p[ARX] = lerp(p[ARX], 0.1, e);
  p[ARZ] = lerp(p[ARZ], 2.12 + 0.18 * beat * Math.sin(phase), e);
  p[ER] = lerp(p[ER], 0.94 + 0.19 * beat * Math.sin(phase - 0.52), e);
  p[HRX] += 0.09 * e * (1 - smoothstep(0.22, 0.42, t));
  p[HRZ] += 0.12 * e;
  p[TRZ] -= 0.055 * e;
}

// ---- keyframed attacks ----------------------------------------------------------
// Each attack: [time 0..1, { channel: value }, snap?]. Values are overrides on the weapon's combat stance;
// `_: 1` keeps the previous key's overrides (then applies its own). Strike keys use `snap` (accelerating ease).
const STANCE = {
  sword:  { bry: -0.3, hry: 0.3, llx: 0.3, kl: 0.25, lrx: -0.25, kr: 0.3, by: -0.05, arx: 0.9, ary: 0.15, er: 0.9, wrx: 2.0, alx: -0.2, alz: 0.45, el: 0.5 },
  glaive: { bry: -0.35, hry: 0.35, llx: 0.3, kl: 0.25, lrx: -0.25, kr: 0.3, by: -0.05, arx: 0.75, ary: 0.35, er: 1.0, wrx: 2.5, alx: 0.95, aly: 0.7, el: 0.9 },
  bow:    { bry: -0.5, hry: 0.5, alx: 0.7, aly: -0.2, el: 0.5, wrx: 1.3, arx: 0.2, er: 0.6, llx: 0.25, lrx: -0.2, kl: 0.2, kr: 0.25, by: -0.04 },
  focus:  { arx: 0.8, ary: 0.25, er: 1.3, alx: -0.1, alz: 0.3, el: 0.4, llx: 0.15, lrx: -0.12, by: -0.02 },
};
const AIM = { bry: -1.05, hry: 0.95, alx: 1.55, aly: -1.0, el: 0.05, wrx: 1.57, arx: 1.45, ary: -1.4, er: 2.4 };
const A2 = TAU, A4 = TAU * 2;
const ATTACKS = {
  sword: {
    n1: { len: 0.42, keys: [
      [0.16, { bry: -0.75, try: -0.4, arx: 1.5, ary: -1.25, er: 0.7, wrx: 2.7, alx: 0.4, alz: 0.6 }],
      [0.36, { bry: 0.35, try: 0.45, arx: 1.35, ary: 1.05, er: 0.15, wrx: 3.0, alx: -0.6, alz: 0.7, brx: 0.15, llx: 0.55, kl: 0.5, hry: -0.2 }, 1],
      [0.7, { bry: 0.45, try: 0.5, arx: 1.0, ary: 1.2, er: 0.5, wrx: 2.8, brx: 0.1, hry: -0.3 }],
      [1, { bry: 0.3, try: 0.3, arx: 0.9, ary: 0.9, er: 0.8, wrx: 2.4, hry: -0.2 }]] },
    n2: { len: 0.42, keys: [
      [0.16, { bry: 0.6, try: 0.5, arx: 1.3, ary: 1.25, er: 0.9, wrx: 2.8, hry: -0.4 }],
      [0.36, { bry: -0.5, try: -0.45, arx: 1.4, ary: -1.1, er: 0.1, wrx: 3.05, brx: 0.15, alx: 0.5, alz: 0.5, lrx: 0.4, kr: 0.45, llx: -0.2, hry: 0.4 }, 1],
      [0.7, { bry: -0.6, try: -0.5, arx: 1.1, ary: -1.25, er: 0.4, wrx: 2.8, hry: 0.5 }],
      [1, { bry: -0.4, arx: 0.9, ary: -0.6, er: 0.8, wrx: 2.3 }]] },
    n3: { len: 0.55, keys: [
      [0.1, { bry: -0.7, try: -0.3, arx: 1.45, ary: -1.0, er: 0.5, wrx: 2.9, by: -0.1 }],
      [0.27, { bry: 2.6, try: 0.4, arx: 1.45, ary: 0.6, er: 0.1, wrx: 3.05, alz: 0.9, alx: 0.2, hry: 0 }, 1],
      [0.52, { bry: A2 + 0.3, try: 0.4, arx: 1.4, ary: 0.9, er: 0.1, wrx: 3.05, alz: 0.9, brx: 0.12, hry: -0.2 }, 1],
      [0.8, { bry: A2 + 0.45, arx: 1.0, ary: 1.0, er: 0.5, wrx: 2.7, hry: -0.3 }],
      [1, { bry: A2 + 0.3, arx: 0.9, ary: 0.8, er: 0.8, wrx: 2.4, hry: -0.2 }]] },
    n4: { len: 0.78, keys: [
      [0.14, { by: -0.22, kl: 0.9, kr: 0.9, llx: 0.6, lrx: 0.3, arx: 0.4, er: 1.2, brx: 0.2, bry: -0.2 }],
      [0.32, { bry: 0, hry: 0, brx: -0.3, trx: -0.2, arx: 3.0, ary: 0, er: 0.5, wrx: 2.6, alx: 2.8, alz: 0.2, el: 0.6, llx: 0.5, kl: 1.0, lrx: -0.3, kr: 0.8, by: 0 }],
      [0.43, { bry: 0, hry: 0, brx: 0.55, trx: 0.25, arx: 0.75, er: 0.05, wrx: 3.1, alx: 0.7, alz: 0.2, el: 0.2, by: -0.25, llx: 0.9, kl: 1.0, lrx: -0.5, kr: 0.9, hrx: -0.3 }, 1],
      [0.75, { _: 1, by: -0.2 }],
      [1, {}]] },
    charged: { len: 0.85, keys: [
      [0.08, { by: -0.2, kl: 0.8, kr: 0.8, bry: -0.8, arx: 1.4, ary: -1.0, er: 0.4, wrx: 3.0 }],
      [0.26, { bry: 5.5, hry: 0, arx: 1.5, ary: 0.2, er: 0.1, wrx: 3.05, alz: 1.2, brz: 0.15, llx: 0.4, kl: 0.9, lrx: -0.3, kr: 0.5, sq: 0.06, by: 0 }, 1],
      [0.55, { bry: 12.2, hry: 0, arx: 1.6, ary: 0.4, er: 0.1, wrx: 3.05, alz: 1.2, brz: -0.1, llx: 0.4, kl: 0.9, lrx: -0.3, kr: 0.5, by: 0 }],
      [0.78, { bry: A4 + 0.2, by: -0.18, kl: 0.8, kr: 0.8, arx: 0.9, ary: 0.9, er: 0.5, wrx: 2.6 }],
      [1, { bry: A4 - 0.3 }]] },
    skill: { len: 0.55, keys: [
      [0.1, { brx: 0.3, bry: -0.6, arx: 0.6, ary: -0.8, er: 1.4, wrx: 2.9, by: -0.15, kl: 0.7, kr: 0.7 }],
      [0.3, { brx: 0.65, bry: 0.1, hry: 0, try: 0.3, arx: 1.6, ary: 0.35, er: 0, wrx: 3.14, alx: -1.0, alz: 0.5, llx: 1.0, kl: 0.5, lrx: -0.9, kr: 0.7, by: -0.12, hrx: -0.5 }, 1],
      [0.6, { _: 1 }],
      [0.8, { brx: 0.25, bry: 0.5, hry: -0.3, arx: 1.1, ary: 1.1, er: 0.3, wrx: 2.9, llx: 0.5, kl: 0.5, lrx: -0.3, kr: 0.4 }],
      [1, {}]] },
    ult: { len: 1.5, keys: [
      [0.12, { by: -0.3, kl: 1.1, kr: 1.1, llx: 0.7, lrx: 0.4, brx: 0.35, bry: 0, hry: 0, arx: -0.5, alx: -0.5, er: 0.4, el: 0.4, wrx: 2.2 }],
      [0.3, { by: 0, brx: -0.35, trx: -0.25, bry: 0, hry: 0, arx: 3.0, alx: 2.9, alz: 0.15, arz: 0.15, er: 0.4, el: 0.5, wrx: 2.75, llx: 0.3, kl: 1.2, lrx: -0.4, kr: 1.0, hrx: -0.2, sq: 0.05 }],
      [0.5, { _: 1, brx: -0.45 }],
      [0.58, { by: -0.32, brx: 0.7, trx: 0.3, bry: 0, hry: 0, arx: 0.6, alx: 0.65, er: 0.05, el: 0.2, wrx: 3.2, llx: 1.0, kl: 1.2, lrx: -0.6, kr: 1.1, hrx: -0.4, sq: -0.06 }, 1],
      [0.8, { _: 1, sq: 0 }],
      [1, {}]] },
  },
  glaive: {
    n1: { len: 0.56, keys: [
      [0.18, { bry: -0.8, try: -0.45, arx: 1.3, ary: -1.1, er: 0.6, wrx: 3.2, alx: 1.2, aly: 0.2, el: 0.8 }],
      [0.38, { bry: 0.35, try: 0.5, arx: 1.3, ary: 0.95, er: 0.25, wrx: 3.0, alx: 1.0, aly: 1.0, el: 1.2, brx: 0.15, llx: 0.5, kl: 0.5, hry: -0.2 }, 1],
      [0.72, { bry: 0.45, try: 0.5, arx: 1.0, ary: 1.1, er: 0.5, wrx: 2.9, hry: -0.3 }],
      [1, { bry: 0.3, arx: 0.8, ary: 0.8, er: 0.9, wrx: 2.6, hry: -0.2 }]] },
    n2: { len: 0.56, keys: [
      [0.18, { bry: 0.6, try: 0.5, arx: 1.3, ary: 1.2, er: 0.7, wrx: 3.2, alx: 1.0, aly: 1.0, el: 1.2, hry: -0.4 }],
      [0.38, { bry: -0.5, try: -0.45, arx: 1.3, ary: -1.05, er: 0.2, wrx: 3.0, alx: 1.3, aly: 0.1, el: 0.6, brx: 0.15, lrx: 0.4, kr: 0.45, llx: -0.2, hry: 0.4 }, 1],
      [0.72, { bry: -0.6, try: -0.5, arx: 1.1, ary: -1.2, er: 0.4, wrx: 2.9, hry: 0.5 }],
      [1, {}]] },
    n3: { len: 0.62, keys: [
      [0.16, { bry: -0.6, arx: 0.5, ary: 0.1, er: 1.9, wrx: 3.9, alx: 1.3, aly: 0.5, el: 0.4, by: -0.1 }],
      [0.36, { bry: 0.15, hry: 0, brx: 0.35, arx: 1.5, ary: 0.25, er: 0.05, wrx: 3.1, alx: 0.9, aly: 0.8, el: 1.0, llx: 0.9, kl: 0.6, lrx: -0.6, kr: 0.4, by: -0.12, hrx: -0.3 }, 1],
      [0.65, { _: 1 }],
      [1, {}]] },
    n4: { len: 0.9, keys: [
      [0.14, { bry: -0.9, try: -0.4, arx: 1.4, ary: -1.0, er: 0.4, wrx: 3.3, by: -0.1 }],
      [0.42, { bry: 5.4, hry: 0, arx: 1.45, ary: 0.1, er: 0.15, wrx: 3.15, alx: 1.2, aly: 0.6, el: 0.9, brx: 0.1 }, 1],
      [0.6, { bry: A2 + 0.3, hry: -0.2, arx: 1.3, ary: 0.6, er: 0.3, wrx: 3.0 }],
      [1, { bry: A2 - 0.35 }]] },
    charged: { len: 0.9, keys: [
      [0.18, { bry: -0.5, brx: 0.25, arx: 0.6, er: 1.7, wrx: 3.85, alx: 1.3, aly: 0.5, el: 0.5, by: -0.15, kl: 0.7, kr: 0.7 }],
      [0.25, { brx: 0.5, bry: 0, hry: 0, arx: 1.35, ary: 0.3, er: 0.2, wrx: 3.1, alx: 1.0, aly: 0.8, el: 0.9, llx: 0.9, kl: 0.5, lrx: -0.8, kr: 0.8, hrx: -0.4, by: -0.1 }, 1],
      [0.36, { _: 1, llx: -0.7, kl: 0.8, lrx: 0.9, kr: 0.5 }],
      [0.47, { _: 1, llx: 0.9, kl: 0.5, lrx: -0.8, kr: 0.8 }],
      [0.7, { brx: 0.3, bry: 0, hry: 0, arx: 1.4, er: 0.1, wrx: 3.05, llx: 0.6, kl: 0.5, lrx: -0.4, kr: 0.4 }],
      [1, {}]] },
    skill: { len: 0.7, keys: [
      [0.25, { bry: 0, hry: 0, arx: 2.5, ary: 0.2, er: 0.5, wrx: 3.0, alx: 2.3, aly: 0.3, el: 0.6, brx: -0.15, by: 0.02 }],
      [0.44, { bry: 0, hry: 0, arx: 0.9, ary: 0.3, er: 0.7, wrx: 1.6, alx: 1.1, aly: 0.6, el: 0.9, brx: 0.25, by: -0.2, kl: 0.7, kr: 0.7, llx: 0.5, lrx: 0.1 }, 1],
      [0.75, { _: 1 }],
      [1, {}]] },
    ult: { len: 1.4, keys: [
      [0.15, { bry: 0, hry: 0, by: -0.2, kl: 0.8, kr: 0.8, arx: 0.8, er: 0.9, wrx: 1.7, alx: 0.8, el: 0.9, brx: 0.2 }],
      [0.4, { bry: 0, hry: 0, arx: 2.6, ary: 0.2, er: 0.4, wrx: 3.0, alx: 2.6, aly: 0.2, el: 0.4, brx: -0.2, hrx: -0.3, by: 0.03 }],
      [0.58, { bry: 0, hry: 0, arx: 0.9, ary: 0.3, er: 0.7, wrx: 1.6, alx: 0.2, aly: 0, alz: 1.3, el: 0.2, brx: 0.2, by: -0.22, kl: 0.8, kr: 0.8, llx: 0.5 }, 1],
      [0.85, { _: 1, alx: 1.6, alz: 1.0, hrx: -0.3 }],
      [1, {}]] },
  },
  bow: {
    n1: { len: 0.46, keys: [
      [0.2, AIM], [0.34, { _: 1, brx: -0.05 }], [0.4, { _: 1, ary: -1.9, er: 1.5, alx: 1.6 }, 1],
      [1, { bry: -0.8, hry: 0.75, alx: 1.2, aly: -0.8, el: 0.2, wrx: 1.5, arx: 0.6, er: 0.8 }]] },
    n2: { len: 0.46, keys: [
      [0.2, Object.assign({}, AIM, { by: -0.07, kl: 0.4, kr: 0.4 })], [0.34, { _: 1, brx: -0.05 }], [0.4, { _: 1, ary: -1.9, er: 1.5, alx: 1.6 }, 1],
      [1, { bry: -0.8, hry: 0.75, alx: 1.2, aly: -0.8, el: 0.2, wrx: 1.5, arx: 0.6, er: 0.8 }]] },
    n3: { len: 0.72, keys: [
      [0.12, Object.assign({}, AIM, { by: -0.15, kl: 0.8, kr: 0.8, er: 2.0, ary: -1.2 })],
      [0.3, Object.assign({}, AIM, { by: 0.05, llx: 0.5, kl: 0.9, lrx: -0.2, kr: 0.6, brx: -0.12 })],
      [0.36, { _: 1, ary: -1.9, er: 1.5 }, 1],
      [0.6, { _: 1, by: -0.1, kl: 0.6, kr: 0.6, llx: 0.3, lrx: -0.2 }],
      [1, {}]] },
    charged: { len: 0.9, keys: [
      [0.15, Object.assign({}, AIM, { er: 1.6, by: -0.08, kl: 0.4, kr: 0.4 })],
      [0.5, Object.assign({}, AIM, { er: 2.5, ary: -1.5, brx: -0.08, trz: 0.05, by: -0.08, kl: 0.4, kr: 0.4 })],
      [0.58, { _: 1, ary: -2.0, er: 1.3, alx: 1.62, brx: -0.15 }, 1],
      [0.8, { _: 1, brx: -0.05 }],
      [1, {}]] },
    skill: { len: 0.6, keys: [
      [0.15, { by: -0.15, kl: 0.8, kr: 0.8, arx: -0.9, er: 0.5, bry: -0.3 }],
      [0.45, { arx: 2.2, ary: 0.2, er: 0.1, brx: 0.2, by: 0.03, bry: 0.2, llx: 0.4, kl: 0.8, lrx: -0.3, kr: 0.5 }, 1],
      [0.7, { _: 1, by: -0.1 }],
      [1, {}]] },
    ult: { len: 1.2, keys: [
      [0.2, { bry: -1.05, hry: 0.7, brx: -0.25, trx: -0.2, hrx: -0.5, alx: 2.6, aly: -0.6, el: 0.05, wrx: 1.57, arx: 2.2, ary: -1.2, er: 2.3, by: -0.08, kl: 0.4, kr: 0.4 }],
      [0.45, { _: 1, er: 2.5 }],
      [0.5, { _: 1, arx: 2.0, ary: -1.8, er: 1.4 }, 1],
      [0.8, { _: 1 }],
      [1, {}]] },
  },
  focus: {
    n1: { len: 0.48, keys: [
      [0.2, { arx: 0.5, ary: 0.7, er: 2.0, try: 0.35, bry: 0.2, fz: -0.1 }],
      [0.39, { arx: 1.5, ary: 0.1, er: 0.05, try: -0.35, bry: -0.15, brx: 0.12, fz: 0.55, fy: 0.05, llx: 0.35, kl: 0.3 }, 1],
      [0.7, { _: 1 }],
      [1, {}]] },
    n2: { len: 0.48, keys: [
      [0.2, { alx: 0.5, aly: 0.7, el: 2.0, try: -0.35, bry: -0.2, fz: -0.1 }],
      [0.39, { alx: 1.5, aly: 0.1, el: 0.05, alz: 0.1, try: 0.35, bry: 0.15, brx: 0.12, fz: 0.55, fx: 0.3, lrx: 0.35, kr: 0.3 }, 1],
      [0.7, { _: 1 }],
      [1, {}]] },
    n3: { len: 0.8, keys: [
      [0.2, { arx: 0.7, er: 2.1, ary: 0.4, alx: 0.7, el: 2.1, aly: 0.4, alz: 0.1, brx: -0.15, by: -0.08, kl: 0.4, kr: 0.4, fz: -0.1, fy: 0.1, fx: 0.3 }],
      [0.39, { arx: 1.5, er: 0.05, ary: 0.3, alx: 1.5, el: 0.05, aly: 0.3, alz: 0.1, brx: 0.25, fz: 0.7, fy: 0.1, fx: 0.3, llx: 0.5, kl: 0.4, lrx: -0.4, kr: 0.3 }, 1],
      [0.7, { _: 1 }],
      [1, {}]] },
    charged: { len: 0.95, keys: [
      [0.15, { arx: 2.6, er: 0.3, ary: 0.2, fy: 0.7, brx: -0.15 }],
      [0.3, { arx: 1.6, er: 1.2, ary: 0.9, fy: 0.4, bry: 0.4, try: 0.4 }],
      [0.38, { arx: 0.7, er: 2.0, ary: 0.3, fy: 0.1, bry: -0.3, try: -0.3, by: -0.1, kl: 0.5, kr: 0.5 }],
      [0.46, { arx: 1.5, er: 0, ary: 0.1, alx: 1.4, el: 0.1, aly: 0.4, alz: 0.1, brx: 0.3, fz: 0.8, fy: 0.1, fx: 0.2, llx: 0.6, kl: 0.5, lrx: -0.5, kr: 0.4 }, 1],
      [0.75, { _: 1 }],
      [1, {}]] },
    skill: { len: 0.6, keys: [
      [0.2, { by: -0.1, kl: 0.5, kr: 0.5, arx: 0.3, er: 1.5 }],
      [0.42, { arx: 3.0, er: 0.05, ary: 0, arz: 0.15, alz: 0.9, alx: -0.2, by: 0.03, brx: -0.1, hrx: -0.3, fy: 1.1, fz: 0.1, fx: 0.15, sq: 0.04 }, 1],
      [0.8, { _: 1, sq: 0 }],
      [1, {}]] },
    ult: { len: 1.3, keys: [
      [0.15, { by: -0.2, kl: 0.9, kr: 0.9, arx: 0.4, er: 1.8, alx: 0.4, el: 1.8, aly: 0.5, ary: 0.5, alz: 0.1, brx: 0.25, fy: -0.1, fx: 0.3 }],
      [0.5, { bry: A2, arx: 0, arz: 1.5, er: 0.1, alx: 0, alz: 1.5, el: 0.1, by: 0.05, fy: 1.0, fx: 0.36, brx: -0.1, llx: 0.2, lrx: -0.2 }],
      [0.56, { bry: A2, arx: 2.9, arz: 0.5, alx: 2.9, alz: 0.5, er: 0.1, el: 0.1, hrx: -0.4, fy: 1.5, fx: 0.36, brx: -0.2, sq: 0.05 }, 1],
      [0.85, { _: 1, sq: 0 }],
      [1, { bry: A2 }]] },
  },
};
addBorrowed(ATTACKS);                                        // skills and bursts with another hero's kind of weapon (armposes.js)
STANCE.broom = STANCE.glaive; ATTACKS.broom = ATTACKS.glaive;
STANCE.hammer = STANCE.sword; ATTACKS.hammer = ATTACKS.sword;
addSpear(STANCE, ATTACKS);                                   // spears/poses.js
// compile: every key becomes a full pose (rest + stance + overrides)
(function compileAttacks() {
  for (const wt in ATTACKS) {
    for (const name in ATTACKS[wt]) {
      const def = ATTACKS[wt][name];
      let prev = {};
      const keys = [];
      const base = new Float32Array(NCH);
      restPose(base, wt);
      for (const ch in STANCE[wt]) base[CHN[ch]] = STANCE[wt][ch];
      keys.push({ t: 0, p: base, snap: false });
      for (const raw of def.keys) {
        const ov = raw[1]._ ? Object.assign({}, prev, raw[1]) : raw[1];
        const p = new Float32Array(base);
        for (const ch in ov) if (ch !== '_') p[CHN[ch]] = ov[ch];
        keys.push({ t: raw[0], p, snap: !!raw[2] });
        prev = ov;
      }
      def.ck = keys;
    }
  }
})();
function evalKeys(keys, t, out) {
  let i = 0;
  const last = keys.length - 1;
  if (t >= keys[last].t) { out.set(keys[last].p); return; }
  while (i < last - 1 && t >= keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1];
  let u = clamp01((t - a.t) / (b.t - a.t));
  u = b.snap ? u * u * u : u * u * (3 - 2 * u);
  const pa = a.p, pb = b.p;
  for (let c = 0; c < NCH; c++) out[c] = pa[c] + (pb[c] - pa[c]) * u;
}

// Animation table. loop anims get seconds; once anims get normalised time 0..1 (len = seconds at speed 1).
const ANIMS = {
  idle:   { loop: true, blend: 0.2, fn: poseIdle },
  talk:   { loop: true, blend: 0.25, fn: poseTalk },
  walk:   { loop: true, blend: 0.16, gait: 0 },
  run:    { loop: true, blend: 0.14, gait: 1 },
  sprint: { loop: true, blend: 0.14, gait: 2 },
  jump:   { loop: false, len: 0.35, blend: 0.07, fn: poseJump },
  launch: { loop: true, blend: 0.055, fn: poseLaunch },
  fall:   { loop: true, blend: 0.2, fn: poseFall },
  glide:  { loop: true, blend: 0.18, fn: poseGlide },
  climb:  { loop: true, blend: 0.16, fn: poseClimb, phase: 1 },
  swim:   { loop: true, blend: 0.25, fn: poseSwim, phase: 1 },
  dash:   { loop: true, blend: 0.05, fn: poseDash },
  hit:    { loop: false, len: 0.36, blend: 0.04, fn: poseHit },
  death:  { loop: false, len: 0.9, blend: 0.08, fn: poseDeath },
  help:   { loop: true, blend: 0.16, fn: poseHelp },
  rise:   { loop: false, len: 1.0, blend: 0.04, fn: poseRise },
  land:   { loop: false, len: 0.32, blend: 0.05, fn: poseLand },
  roll:   { loop: false, len: FEEL.rollTime, blend: 0.04, fn: poseRoll },
  plunge: { loop: true, blend: 0.08, fn: posePlunge },
  wave:   { loop: false, len: 1.8, blend: 0.2, fn: poseWave },
  sit:    { loop: true, blend: 0.22, fn: poseSit },
  ski: { loop:true, blend:.18, fn(h,t,p){
    const bend=.66+.045*Math.sin(5*t);
    p[BY]=-.05; p[TRX]=.34; p[HRX]=-.18;
    p[LLX]=p[LRX]=bend*.5; p[KL]=p[KR]=bend;
    p[ALZ]=p[ARZ]=.34; p[ALX]=p[ARX]=-.32; p[EL]=p[ER]=.55;
  }},
  ride:   { loop: true, blend: 0.22, fn: poseRide },
  rest:   { loop: true, blend: 0.3, fn: poseRest },
  n1: { attack: true }, n2: { attack: true }, n3: { attack: true }, n4: { attack: true },
  charged: { attack: true }, skill: { attack: true }, ult: { attack: true },
  poke: { attack: true }, throw: { attack: true }, pull: { attack: true },      // a spear's own (spears/)
};

for (const k in POSES) ANIMS[k] = { loop: true, blend: 0.09, fn: (h, t, p) => POSES[k](h === P.hum ? (P.climb?.poseTime ?? t) : t, p, CHN, h.moveAmt, h === P.hum ? P.climb?.rise : undefined) };   // vault, hang, pull (climb/)

function attackDef(h, name) {
  const set = ATTACKS[h.wtype] || ATTACKS.sword;
  return set[poseName(h, name)] || set[name] || set.n1;
}

/** setAnim(name, { speed?, once?, restart?, dur? }): unknown names fall back to 'idle'. `dur` stretches a one-shot to exactly that many seconds. */
function setAnim(h, name, op) {
  let def = ANIMS[name];
  if (!def) { name = 'idle'; def = ANIMS.idle; }
  const once = def.attack ? true : (op && op.once !== undefined ? !!op.once : !def.loop);
  const same = h.anim === name;
  if (same && !(op && op.restart) && !(once && h.animT >= 1 && op && op.once)) {
    if (op && op.speed !== undefined) h.animSpeed = op.speed;
    return;
  }
  // blend from whatever is on screen right now
  h.from.set(h.pose);
  h.from[BRY] = wrapAngle(h.from[BRY]);
  h.blendT = 0;
  h.animSeq = (h.animSeq | 0) + 1;                       // lets the anime body (h.skin) notice restarts
  h.anim = name; h.animDef = def; h.animT = 0; h.animOnce = once;
  let len = def.len || 1, blend = def.blend === undefined ? 0.16 : def.blend;
  if (def.attack) { h.atk = attackDef(h, name); len = h.atk.len; blend = 0.06; } else h.atk = null;
  h.animLen = len;
  h.blendDur = blend;
  h.animSpeed = op && op.speed !== undefined ? op.speed : 1;
  if (op && op.dur > 0) h.animSpeed = len / op.dur;
  h.kiteOn = false; // The feather wings now open during a glide.
}

// A successful block plants the feet, then sweeps the weapon up and out.
// Blend only the visible pose. Movement, damage and the counter window stay live.
function brace(h, p, pose) {
  const { weight: w, lift } = pose;
  const heavy = h.wtype === 'hammer', high = lift * (heavy ? 0.68 : 1);
  p[BY] -= (0.085 - high * 0.065) * w;
  p[TRY] += (0.45 - high * 0.75) * w;
  p[HRY] -= (0.32 - high * 0.52) * w;
  p[TRX] += (0.16 - high * 0.23) * w;
  p[LLZ] += 0.2 * w; p[LRZ] += 0.19 * w;
  p[KL] += 0.42 * w; p[LLX] += 0.31 * w; p[KR] += 0.19 * w;
  p[ARX] = lerp(p[ARX], 0.76 + high * 0.72, w);
  p[ARY] = lerp(p[ARY], 0.55 - high * 0.8, w);
  p[ARZ] = lerp(p[ARZ], 0.24 + high * 0.54, w);
  p[ER] = lerp(p[ER], 1.05 - high * 0.65, w);
  p[WRZ] = lerp(p[WRZ], 0.85 - 0.55 * high, w);
  p[ALX] = lerp(p[ALX], heavy ? 0.92 : -0.24, w);
  p[ALZ] = lerp(p[ALZ], heavy ? 0.18 : 0.72, w);
  p[EL] = lerp(p[EL], heavy ? 1.1 : 0.52, w);
}

function updateHumanoid(h, dt, move01) {
  // Applies to the local hero, companions and remote rigs. Preserve the saved
  // loadout and temporary visibility overrides for the return to Dream Land.
  if (h.weapon) h.weapon.obj.visible = h.weaponShown && !G.sys.real && G.mode !== 'title';
  // A one-shot animation can outlive the movement state (especially a fall).
  const flying = h === G.player.hum ? S.base === 'glide' && !P.grounded && !S.dead && !S.stunned && !P.ride && !G.sys.space : h.anim === 'glide';
  if (flying || h.anim === 'glide') {
    const f = h.flight ??= { cruise: 0, lift: 0, bank: 0, phase: 0, beat: 0 };
    f.cruise = damp(f.cruise, smoothstep(0, FLY.fast, Math.abs(h.motion.fwd)), 6, dt);
    f.lift = damp(f.lift, clamp(h.motion.up / FLY.rise, -1, 1), 6, dt);
    f.bank = damp(f.bank, clamp(-h.motion.turn * 0.12, -0.4, 0.4), 9, dt);
    f.phase += dt * (5.6 - 1.9 * f.cruise + 3 * Math.max(0, f.lift));
    f.amplitude = 1 - 0.65 * f.cruise + 0.35 * f.lift;
    f.beat = Math.sin(f.phase) * f.amplitude;
    f.pitch = 0.16 + 0.63 * f.cruise - 0.11 * f.lift + f.beat * 0.025;
  } else h.flight = null;
  if (h.flap || (h.kite && flying)) {
    h.flap ??= backWings(h);
    h.flap(dt, flying ? 'glide' : 'ground', h.flight);
  }
  if (h === G.player.hum && h.parryPose) {
    const pose = h.parryPose, t = (performance.now() - pose.start) / 1000;
    const end = pose.perfect ? 0.58 : 0.36;
    if (t >= end || G.mode !== 'play' || G.player.ride ||
        !['ground', 'action'].includes(G.player.state) ||
        (G.player.action && G.player.action.kind !== 'parry')) h.parryPose = null;
    else {
      pose.weight = smoothstep(0, 0.055, t) * (1 - smoothstep(end * 0.55, end, t));
      pose.lift = smoothstep(0.09, end * 0.62, t) * (pose.perfect ? 1 : 0.38);
    }
  }
  h.time += dt;
  h.stepped = 0;
  const def = h.animDef || ANIMS.idle, p = h.target;
  // --- advance time / stride phase
  if (def.gait !== undefined) {
    let speed = move01 * C.SPRINT_SPEED;
    if (speed < 0.05) speed = def.gait === 0 ? 1.6 : def.gait === 1 ? C.WALK_SPEED : C.SPRINT_SPEED;
    const cycle = h.cycleM || (def.gait === 0 ? 1.5 : def.gait === 1 ? 2.7 : 3.4) * h.k;       // metres per two steps
    const prev = h.phase;
    h.phase += (TAU * speed / cycle) * dt * h.animSpeed;
    const a = Math.floor((prev - HALF_PI) / PI), b = Math.floor((h.phase - HALF_PI) / PI);
    if (a !== b) h.stepped = (b & 1) ? 2 : 1;
  } else if (def.phase) {
    h.moveAmt = damp(h.moveAmt, clamp01(move01 * 1.6), 6, dt);
    h.phase += (h.anim === 'swim' ? 2.6 + move01 * 5.5 : move01 * 11) * dt;
  }
  if (h.animOnce) h.animT = Math.min(1, h.animT + (dt * h.animSpeed) / (h.animLen || 1));
  else h.animT += dt * h.animSpeed;
  // --- target pose
  if (h.atk) evalKeys(h.atk.ck, h.animT, p);
  else {
    restPose(p, h.stowed ? null : h.wtype);
    if (def.gait !== undefined) poseLoco(h, p, def.gait);
    else def.fn(h, h.animT, p);
  }
  if (h.heldArms) h.heldArms(p, h);                                           // carry/: arms around what is held (TEAMS.md)
  // --- blend from the pose that was showing when the animation changed
  const out = h.pose;
  if (h.blendT < h.blendDur) {
    h.blendT += dt;
    let a = clamp01(h.blendT / h.blendDur);
    a = a * a * (3 - 2 * a);
    const f = h.from;
    for (let c = 0; c < NCH; c++) out[c] = f[c] + (p[c] - f[c]) * a;
  } else out.set(p);
  if (h.parryPose && !h.heldArms) brace(h, out, h.parryPose);
  if(h.tackleMotion)tackleJoints(h.tackleMotion,out,h.tackleMotion.n.humanoid===h);
  applyPose(h, out);

  // --- face: blink + talk flap + timed moods
  if (h.moodT > 0) { h.moodT -= dt; if (h.moodT <= 0) setFace(h, 'neutral'); }
  h.blinkT -= dt;
  if (h.blinkT <= 0) {
    if (h.blinkOn) { h.blinkOn = 0; h.blinkT = 2.2 + Math.random() * 3.2; } else { h.blinkOn = 1; h.blinkT = 0.11; }
    h.faceTex.offset.y = h.blinkOn ? 0 : 0.5;
  }
  const beat = h.chatBeat;
  const speaking = beat && !beat.listening && performance.now() < beat.end;
  if (beat && !beat.localChat && !speaking) delete h.chatBeat;
  if (beat ? speaking : h.mood === 'talk' || h.anim === 'talk') {
    h.talkT -= dt;
    if (h.talkT <= 0) {
      h.talkT = 0.09 + Math.random() * 0.1;
      h.talkOpen = !h.talkOpen;
      h.faceTex.offset.x = (h.talkOpen ? MOOD_COL.talk : MOOD_COL.neutral) / MOODS.length;
    }
  } else if (h.talkOpen || (beat && h.mood === 'talk')) {
    h.talkOpen = false;
    h.faceTex.offset.x = MOOD_COL[h.mood === 'talk' ? 'neutral' : h.mood] / MOODS.length;
  }

  // --- secondary motion: hair, cape, scarf, skirt, lantern, kite streamers
  const mo = h.motion, t = h.time;
  const back = clamp(mo.fwd * 0.085 - mo.up * 0.05, -0.6, 1.5);
  const side = clamp(-mo.turn * 0.12, -0.6, 0.6);
  const wind = (Math.sin(t * 1.3) + Math.sin(t * 2.1 + 1.7) * 0.5) * 0.6;
  const d = Math.min(dt, 0.034), sw = h.sways;
  for (let i = 0; i < sw.length; i++) {
    const s = sw[i];
    const tx = s.rx + back * s.gain + (wind + Math.sin(t * 3.1 + s.ph)) * s.amp;
    const tz = s.rz + side * s.gain + Math.sin(t * 2.3 + s.ph * 1.7) * s.amp * 0.6;
    s.vx += ((tx - s.x) * s.k - s.vx * s.c) * d; s.x += s.vx * d;
    s.vz += ((tz - s.z) * s.k - s.vz * s.c) * d; s.z += s.vz * d;
    s.g.rotation.x = s.x; s.g.rotation.z = s.z;
  }
  if (h.weapon && h.weapon.spinners.length) {
    const sp = h.weapon.spinners;
    for (let i = 0; i < sp.length; i++) sp[i].g.rotation[sp[i].ax] += sp[i].sp * dt * (h.atk ? 3 : 1);
  }
  for (let i = 0; i < h.lights.length; i++) h.lights[i].scale.setScalar(0.085 * h.k * (1 + Math.sin(t * 5.3 + i) * 0.12));
  // --- Windkite pops open / folds away
  if (h.kite) {
    const target = h.kiteOn ? 1 : 0;
    if (h.kiteS !== target) {
      h.kiteS = target > h.kiteS ? Math.min(1, h.kiteS + dt * 7) : Math.max(0, h.kiteS - dt * 9);
      h.kite.visible = h.kiteS > 0.02;
      const e = h.kiteS, s = e < 1 ? e * (1.25 - 0.25 * e) : 1;       // slight overshoot while opening
      h.kite.scale.set(Math.max(0.01, s), Math.max(0.01, 0.4 + 0.6 * e), Math.max(0.01, s));
    }
  }
  if (!h.tackleMotion && !h.skin && !h.stand) simpleFeet(h, dt, move01);
  if (h.stand && !h.skin) h.stand.update(dt, move01);       // until the anime body is ready (anime/line/stand.js)
  if (h.skin) h.skin.update(dt, move01);                    // anime body: follows the pose, phase and moods worked out above
}

// =============================================================================
// 5. CONTROLLER
// =============================================================================
const P = G.player;                                   // G.player is mutated in place, never replaced
const FLOAT_Y = -C.SWIM_DEPTH + 0.2;                  // feet height while swimming
const TAN_WALK = Math.tan(C.MAX_WALK_SLOPE);
const NO_INTENT = Object.freeze(createIntent());      // what the hero "hears" when the player has no control
const ACCEL_GROUND = 44, DECEL_GROUND = 38, ACCEL_AIR = 44 * C.AIR_CONTROL;
const COYOTE = 0.12, JUMP_BUFFER = 0.13, INPUT_BUFFER = 0.3, STOW_DELAY = 5, STEEP_PAD = 0.06;

// private controller state
const S = {
  ready: false, scene: null, camera: null,
  models: {}, active: null, prebuildT: 3,
  shoreLift: 0, waterY: 0, waterFrom: 0,
  base: 'ground', baseT: 0,           // physics state; the public label G.player.state adds 'hitstun' / 'dead'
  dead: false, stunned: false, tumble: null,
  moveMul: 1, costMul: 1, snared: false,
  coyoteT: 0, jumpBufT: 0, jumped: false, fallHoldT: 0, holdLatch: false, glideCdT: 0,
  chargeUsed: false, bufKind: null, bufT: 0, faceYaw: null,
  exhausted: false, emptySent: false,
  knockX: 0, knockZ: 0,
  blocked: false, wallUX: 0, wallUZ: 1, movedD: 0, pushT: 0,
  flyHit: false, flyNX: 0, flyNZ: 0, climbCdT: 0, leapT: 0, leapMX: 0, leapMZ: 1, climbSpeed: 0,
  sliding: false, slideStuckT: 0, graceT: 0,
  dashT: 0, dashX: 0, dashZ: 1,
  landLockT: 0, landAnimT: 0, rollT: 0,
  hop: 0, hopVis: 0, stowT: 0, safeT: 0,
  yawRate: 0, bank: 0, tilt: 0,
};
let wishX = 0, wishZ = 0, wishMag = 0;                // camera-relative move wish in world space (unit dir + 0..1)
const _n = { x: 0, y: 1, z: 0 }, _res = { x: 0, z: 0, hit: false }, _mv = { x: 0, z: 0 };
// event payloads are reused (listeners copy what they keep)
const EV_NONE = {}, EV_STATE = { state: 'ground', prev: 'ground' }, EV_LAND = { speed: 0, hard: false };
const EV_POS = { x: 0, y: 0, z: 0 }, EV_STEP = { surface: 'grass', sprint: false, x: 0, y: 0, z: 0 };
const EV_SWITCH = { from: '', to: '', index: 0, forced: false }, EV_TP = { x: 0, y: 0, z: 0 };
const roadHealth=vehicleHealth(G,activeHeroId,heroStats);
const HURT = { frac: 0, kind: 'fall' };

function heroAlive() { const hh = G.party && G.party.heroes[P.heroId]; return !!hh && hh.hp > 0; }
function questFlag(name) { return !!(G.quests && G.quests.flags && G.quests.flags[name]); }
function statusPower(id) { const s = G.partyFx.statuses[id]; return s && !(s.t <= 0) ? (s.power || 0) : 0; }
function hasStatus(id) { const s = G.partyFx.statuses[id]; return !!s && !(s.t <= 0); }

// A tour jump is armed only by the map's explicit skydive action.
function clearSkydive(){
  P.skydiving=false;P.chuteOpen=false;
}
export function startSkydive(){
  if(!G.sys.real||P.ride||P.deck||P.seat||S.dead||S.stunned||!S.ready)return false;
  const floor=G.sys.real.footHeight(P.pos.x,P.pos.z);
  if(!Number.isFinite(floor))return false;
  setBase('air');
  P.skydiving=true;P.chuteOpen=false;P.grounded=false;
  P.airTime=0;P.pos.y=P.fallStart=Math.max(0,floor)+650;
  P.vel.x=P.vel.y=P.vel.z=0;
  S.jumped=S.launched=false;S.coyoteT=S.jumpBufT=0;
  if(S.active)placeModel(S.active);
  CAM.snap=true;refreshLabel();
  return true;
}
function setBase(b) {
  if(b!=='air'&&P.skydiving)clearSkydive();
  if (b !== 'ground') S.resumeUntil = 0;
  if (S.base === b) return;
  if (S.base === 'glide') S.active?.flap?.(0, 'ground');
  if (b !== 'air') S.launched = false;
  // Keep the rendered height continuous even on a quick reversal at the shore.
  S.waterFrom = S.waterY;
  S.shoreLift = 0;
  S.base = b; S.baseT = 0;
}
function refreshLabel() {
  const label = S.dead ? 'dead' : S.stunned ? 'hitstun' : S.base;
  if (label === P.state) return;
  EV_STATE.prev = P.state; EV_STATE.state = label;
  P.state = label;
  emit('player:state', EV_STATE);
}
function spend(amount) {
  if (amount <= 0) return;
  P.stamina -= amount * S.costMul;
  if (P.stamina < 0) P.stamina = 0;
  P.staminaLockT = C.STAMINA_REGEN_DELAY;
}

// ---- hero models -------------------------------------------------------------------
function applyWeaponTint(id) {
  const h = S.models[id];
  if (!h || !h.weapon) return;
  if (h.wtype !== weaponTypeOf(id)) {                     // the equipped weapon decides what is in the hands (arms.js)
    if (h.atk) { if (h === S.active) dropAction(false); setAnim(h, 'idle'); }
    rearm(h, weaponTypeOf(id));
  }
  let rarity = 1;
  h.setWeaponVisible(!!weaponByUid(G.party.heroes[id].weapon) && G.mode !== 'title');
  try {
    const inst = weaponByUid(G.party.heroes[id].weapon);
    if (inst && WEAPONS[inst.id]) rarity = WEAPONS[inst.id].rarity;
  } catch (err) { rarity = 1; }
  const col = (RARITY[rarity] || RARITY[1]).color;
  h.weapon.gemMat.color.set(col);
  h.weapon.gemMat.emissive.set(col);
}
/** Give a story stand-in of a hero (quests.js) the same anime body as the playable one. */
export { buildVillager, setStowed as stowWeapon };
useBuilder(buildHumanoid);
export function dressHero(id, humanoid) { return createVrmHero(id, HEROES[id].model, humanoid, { npc: true }); }
function getModel(id) {
  let h = S.models[id];
  if (h) return h;
  const def = HEROES[id] || HEROES.sorrel;
  h = createVrmHero(id, def.model, buildHumanoid(def.model));   // shows the built figure until the anime body has loaded
  h.root.visible = false;
  h.root.name = 'hero:' + id;
  if (S.scene) S.scene.add(h.root);
  S.models[id] = h;
  applyWeaponTint(id);
  return h;
}
/** Start loading a hero's body before it is needed (anime/portraits.js). Returns its model. */
export function loadHero(id) { return getModel(id); }
function placeModel(h) {
  const p = P.pos;
  h.root.position.set(p.x, p.y + S.hopVis, p.z);
  h.root.rotation.y = P.yaw;
}
/** Make `id` the visible hero, carrying the animation state over so a switch is seamless. */
function showHero(id) {
  const next = getModel(id), prev = S.active;
  if (prev && prev !== next) prev.root.visible = false;
  next.root.visible = true;
  S.active = next;
  P.model = next.root; P.hum = next;                                          // P.hum: the rig, for carry/ (TEAMS.md)
  if (prev && prev !== next) {
    next.phase = prev.phase;
    setAnim(next, prev.atk ? 'idle' : prev.anim, { restart: true });
    next.blendT = next.blendDur;                       // no blend-in: the new hero is simply there
    setStowed(next, !(G.combat && G.combat.inCombat));
    S.stowT = STOW_DELAY;
  }
  placeModel(next);
  return next;
}
function ensureActive() {
  if (S.active && S.models[P.heroId] === S.active) return S.active;
  if (!S.scene) return null;
  return showHero(HEROES[P.heroId] ? P.heroId : activeHeroId());
}

// ---- actions (combat protocol, CONTRACT §10.4) ----------------------------------------
function dropAction(interrupted) {
  const a = P.action;
  S.hop = 0;
  if (!a) return;
  P.action = null;
  if (interrupted && a.t < a.cancel) {
    const c = G.sys.combat;
    if (c && c.cancelAction) { try { c.cancelAction(); } catch (err) { /* combat logs its own errors */ } }
  }
}
function beginAction(a) {
  P.action = a;
  a.t = 0;
  setBase('action');
  S.faceYaw = typeof a.faceYaw === 'number' && Number.isFinite(a.faceYaw) ? a.faceYaw : null;
  S.hop = 0; S.stowT = STOW_DELAY; S.bufKind = null; S.pushT = 0;
  P.vel.x = 0; P.vel.z = 0; P.vel.y = 0; P.sprinting = false;
  const h = S.active;
  if (h) { setStowed(h, false); setAnim(h, a.anim, { restart: true, dur: a.dur > 0 ? a.dur : 0.4 }); }
}
function tryStart(kind) {
  const c = G.sys.combat;
  if (!c || !c.tryAction) return false;
  let a = null;
  try { a = c.tryAction(kind); } catch (err) { a = null; }
  if (!a || !(a.dur > 0)) return false;
  beginAction(a);
  return true;
}
/** src/timing: a parry or a counter takes over the body for a moment. False where that cannot be (climbing, swimming, gliding). */
export function act(a) {
  if (!S.active || P.state === 'dead' || (S.base !== 'ground' && S.base !== 'action' && S.base !== 'dash')) return false;
  beginAction(a);
  return true;
}
function bufferInput(kind) { S.bufKind = kind; S.bufT = INPUT_BUFFER; }
/** Remember this frame's combat press so one made a moment too early (end of a swing, a dash, a landing) still counts. */
function bufferCombat(act) {
  if (act.ult) bufferInput('ult'); else if (act.skill) bufferInput('skill'); else if (act.attack) bufferInput('normal');
}

// ---- movement primitives ----------------------------------------------------------------
function readWish(it) {
  const yaw = G.cam.yaw, s = Math.sin(yaw), c = Math.cos(yaw);
  const x = s * it.moveZ - c * it.moveX, z = c * it.moveZ + s * it.moveX;   // forward * moveZ + right * moveX
  const m = Math.hypot(x, z);
  if (m > 0.02) { wishMag = Math.min(1, m); wishX = x / m; wishZ = z / m; } else { wishMag = 0; wishX = 0; wishZ = 0; }
}
/** Push (x,z) out of static obstacles and keep it inside the world. Result in _mv. */
const sweepPeople=bodySweep();
function resolveXZ(x, z, walking = false) {
  const w = G.sys.world;
  if (w && w.resolveCircle) {
    const radius = P.shape ? P.shape.r : C.HERO_RADIUS;
    _res.x=x;_res.z=z;
    const person=sweepPeople(G,P,radius,_res);
    if(person){x=_res.x;z=_res.z}
    const feet = P.climb ? P.pos.y + P.stepUp : undefined;
    // Walking already sweeps from P.pos. For endpoint-only moves, keep each
    // advance within the body radius and continue from the corrected point.
    const dx = x - P.pos.x, dz = z - P.pos.z;
    const slices = walking || !(radius > 0) ? 1 :
      Math.max(1, Math.ceil(Math.hypot(dx, dz) / radius));
    // Cap work on a stalled frame without increasing the step length.
    const steps = Math.min(64, slices);
    let hit = false;
    if (steps > 1) { x = P.pos.x; z = P.pos.z; }
    for (let i = 0; i < steps; i++) {
      _res.x = steps > 1 ? x + dx / slices : x;
      _res.z = steps > 1 ? z + dz / slices : z;
      _res.hit = false;
      w.resolveCircle(_res.x, _res.z, radius, _res, feet, walking);
      if (!Number.isFinite(_res.x) || !Number.isFinite(_res.z)) {
        if (steps === 1) { x = P.pos.x; z = P.pos.z; }
        hit = true;
        break;
      }
      x = _res.x; z = _res.z;
      hit ||= _res.hit;
    }
    _res.hit = hit || person;
  }
  const lim = C.WORLD_HALF - 3;
  if (TERRAIN.far) TERRAIN.far.keep(x, z, _mv);      // the wide world (src/earth): only the fog stops you
  else { _mv.x = clamp(x, -lim, lim); _mv.z = clamp(z, -lim, lim); }
}
/** Accelerate the horizontal velocity towards (tx,tz) by at most `step` m/s. */
function steer(tx, tz, step) {
  const v = P.vel, ax = tx - v.x, az = tz - v.z, al = Math.hypot(ax, az);
  if (al <= step || al < 1e-6) { v.x = tx; v.z = tz; } else { v.x += (ax / al) * step; v.z += (az / al) * step; }
}
/** Things a hero can stand on besides the ground: crate tops (P.floorAt, carry/) and what is in P.floors, e.g. ice (sea/).
 *  Each is (x, z, y) -> height, or far below when there is nothing under feet at height y. */
P.floors = [];
function deckAt(x, z, y) {
  let h = P.floorAt ? P.floorAt(x, z, y) : -1e9;
  for (let i = 0; i < P.floors.length; i++) h = Math.max(h, P.floors[i](x, z, y));
  return h;
}
const floorOf = (x, z, y) => Math.max(heightAt(x, z), deckAt(x, z, y));
// A walkable mezzanine can be the height field itself. Its open edge
// changes the centred terrain gradient even while both feet are on it.
const onDeck = (x, z, y) => G.sys.real?.supportedWalk?.(x,z,y) ||
  P.floors.length > 0 && deckAt(x, z, y) > heightAt(x, z) + 0.02;
// A wide terrain stencil can straddle two storeys at an open edge.
// Confirm a steep reading with one-sided grades under the feet. A wall
// on just one side is still handled by groundMove and the wall survey.
function footingSlope(x,z) {
  const wide = slopeAt(x,z);
  if (!G.sys.real || wide <= C.MAX_WALK_SLOPE) return wide;
  const h = heightAt(x,z), r = .24;
  const dx = Math.min(Math.abs(heightAt(x+r,z)-h),Math.abs(heightAt(x-r,z)-h));
  const dz = Math.min(Math.abs(heightAt(x,z+r)-h),Math.abs(heightAt(x,z-r)-h));
  return Math.min(wide,Math.atan(Math.hypot(dx,dz)/r));
}
// A height field can include individual risers. Their apparent slope grows
// without bound at slow speeds. Check the run under one stride as well as
// the rise, so a continuous steep bank still needs a climb.
function shortRiser(x, z, dx, dz, distance, rise, floor) {
  if (!G.sys.real || !P.grounded || P.ride || P.shape || P.deck ||
      rise > .23 || rise > P.stepUp || Math.abs(floor - P.pos.y) > .08) return false;
  const reach = .24 / distance;
  const back = heightAt(x - dx * reach, z - dz * reach);
  const ahead = heightAt(x + dx * (1 + reach), z + dz * (1 + reach));
  if (Math.abs(back - floor) > .23 || Math.abs(ahead - floor - rise) > .23 ||
      ahead - back > (.48 + distance) * TAN_WALK) return false;
  const head = floor + rise + C.HERO_HEIGHT;
  return G.sys.climb?.solids.ceiling(x + dx, z + dz, floor + .01) >= head;
}

/**
 * Walk the hero horizontally by (vx,vz)*dt over the terrain: obstacles, world edge, and no walking up ground
 * steeper than MAX_WALK_SLOPE (the step is bent along the contour instead). Sets S.blocked / S.wallU* / S.movedD
 * and returns the ground height at the new spot (the caller decides about pos.y).
 */
function groundMove(dt, vx, vz) {
  const p = P.pos, ox = p.x, oz = p.z;
  const walking = G.sys.real && P.grounded && !P.ride && !P.deck && !P.seat;
  resolveXZ(ox + vx * dt, oz + vz * dt, walking);
  let nx = _mv.x, nz = _mv.z;
  const gh0 = floorOf(ox, oz, p.y);
  let gh1 = floorOf(nx, nz, p.y);
  let dx = nx - ox, dz = nz - oz, d = Math.hypot(dx, dz);
  S.blocked = false;
  if (d > 1e-5 && gh1 - gh0 > d * TAN_WALK && S.graceT <= 0 && !onDeck(nx, nz, p.y) &&
      !shortRiser(ox, oz, dx, dz, d, gh1 - gh0, gh0)) {
    S.blocked = true;
    if (G.sys.real) { S.wallUX = dx / d; S.wallUZ = dz / d; }
    normalAt(ox + (dx / d) * 0.5, oz + (dz / d) * 0.5, _n);
    let ux = -_n.x, uz = -_n.z;
    const ul = Math.hypot(ux, uz);
    if (ul > 1e-4) {
      ux /= ul; uz /= ul;
      S.wallUX = ux; S.wallUZ = uz;
      const along = dx * ux + dz * uz;
      if (along > 0) { dx -= ux * along; dz -= uz * along; }
    } else { dx = 0; dz = 0; }
    nx = ox + dx; nz = oz + dz;
    // Bending along a contour can point back through a rail.
    if (walking && (dx || dz)) {
      resolveXZ(nx, nz, true);
      nx = _mv.x; nz = _mv.z; dx = nx - ox; dz = nz - oz;
    }
    gh1 = floorOf(nx, nz, p.y);
    d = Math.hypot(dx, dz);
    if (d > 1e-5 && gh1 - gh0 > d * TAN_WALK) { nx = ox; nz = oz; gh1 = gh0; d = 0; }
  }
  p.x = nx; p.z = nz;
  S.movedD = d;
  return gh1;
}

function jumpSpeed() {
  // A full Earth jump clears about 62 cm. Keep animal and island moves.
  return G.sys.real && !P.ride ? 3.5 : C.JUMP_SPEED * (P.rideJump || 1);
}
function earthFall(v,dt) {
  const h=flightElevation(G);
  const half=.5*C.GRAVITY*dt/(1+h/6371000)**2;
  v.y-=half;
  const keep=airRetention(h,Math.hypot(v.x,v.y,v.z),dt,P.ride?.space);
  v.x*=keep;v.z*=keep;v.y=v.y*keep-half;
}
function doJump() {
  G.sys.real?.balance?.release();
  const v = P.vel;
  v.y = jumpSpeed();
  P.grounded = false; P.airTime = 0; P.fallStart = P.pos.y;
  S.coyoteT = 0; S.jumpBufT = 0; S.jumped = true; S.holdLatch = false; S.fallHoldT = 0; S.sliding = false; S.hop = 0;
  setBase('air');
  emit('player:jump', EV_NONE);
  if (S.active) setAnim(S.active, 'jump', { restart: true });
}
const reducedLaunchMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
/** A slime cannon gives a full arc even after releasing the interact button. */
export function launch(yaw) {
  if (G.mode !== 'play' || !P.grounded || P.deck || P.seat || P.climb?.on || S.dead || S.stunned) return false;
  if (P.ride) G.sys.mount.dismount();
  dropAction(true);
  const ux = Math.sin(yaw), uz = Math.cos(yaw);
  doJump();
  S.jumped = false;
  S.launched = true;
  P.yaw = G.cam.yaw = yaw;
  // Keep the cannon's authored arc and range under Earth gravity.
  const launchScale = Math.sqrt(C.GRAVITY / 30);
  P.vel.x = 22 * launchScale * ux;
  P.vel.y = 37 * launchScale;
  P.vel.z = 22 * launchScale * uz;
  G.sys.fx?.spawn('hitSpark', { ...P.pos, element: 'tide', scale: .78 });
  G.sys.fx?.spawn('trail', { follow: P, width: .095, color: '#78cde6', dur: .5 });
  G.sys.fx?.spawn('ring', { ...P.pos, radius: 2.4, color: '#74dfff', dur: .4 });
  G.sys.fx?.spawn('aura', { follow: P, element: 'tide', dur: .95, count: 12 });
  return true;
}
function leaveGround() {
  G.sys.real?.balance?.release();
  P.grounded = false; P.airTime = 0; P.fallStart = P.pos.y;
  S.coyoteT = COYOTE; S.jumped = false; S.holdLatch = false; S.fallHoldT = 0;
  setBase('air');
}
function tryDash() {
  if (P.dashCdT > 0 || S.snared || S.exhausted || P.stamina <= 0) return false;
  spend(C.COST_DASH);
  let dx = Math.sin(P.yaw), dz = Math.cos(P.yaw);
  if (wishMag > 0.2) { dx = wishX; dz = wishZ; P.yaw = Math.atan2(dx, dz); }
  S.dashX = dx; S.dashZ = dz; S.dashT = C.DASH_TIME;
  P.dashCdT = C.DASH_CD;
  if (P.iframeT < C.DASH_IFRAME) P.iframeT = C.DASH_IFRAME;
  dropAction(true);
  S.landLockT = 0; S.landAnimT = 0; S.rollT = 0;
  setBase('dash');
  emit('player:dash', EV_NONE);
  return true;
}
function canClimb() { return !S.exhausted && P.stamina > 0 && S.climbCdT <= 0 && !S.dead && !S.stunned; }
/**
 * Is there a climbable face (>= CLIMB_SLOPE) just ahead in direction (ux,uz), reached without the ground levelling
 * out first? Smooth terrain always has a band at the foot of a cliff that is too steep to walk but not yet steep
 * enough to climb; without this look-ahead that band would fence off every cliff.
 */
function climbableAhead(x, z, ux, uz) {
  // A centred gradient can see a drop behind the player or on the
  // other side of a rail. Only start terrain climbing on a real rise
  // ahead. Authored wall grips use their own solid survey.
  if (G.sys.real) {
    const floor = heightAt(x,z);
    if (heightAt(x + ux*.55, z + uz*.55) - floor < .32) return false;
  }
  let steep = false;
  for (let d = 0; d <= 3.01; d += 0.6) {
    const sl = slopeAt(x + ux * d, z + uz * d);
    if (sl >= C.CLIMB_SLOPE) return true;
    // Bridge the 48–55° band on Earth only after two uphill samples.
    // A single curb or a noisy height texel should not start a climb.
    if (G.sys.real && sl >= C.MAX_WALK_SLOPE) {
      if (steep && heightAt(x + ux*d, z + uz*d) > heightAt(x + ux*(d-.6), z + uz*(d-.6))) return true;
      steep = true;
    } else steep = false;
    if (d > 0 && sl < C.MAX_WALK_SLOPE - 0.15) return false;
  }
  return false;
}
function startClimb() {
  dropAction(true);
  setBase('climb');
  P.grounded = false; P.sprinting = false;
  P.vel.x = 0; P.vel.y = 0; P.vel.z = 0;
  S.leapT = 0; S.pushT = 0; S.sliding = false; S.jumped = false; S.jumpBufT = 0; S.climbSpeed = 0;
  if (S.active) setStowed(S.active, true);
}
function releaseClimb(ux, uz, push) {
  P.vel.x = -ux * push; P.vel.z = -uz * push; P.vel.y = 0;
  P.airTime = 0; P.fallStart = P.pos.y;
  S.climbCdT = 0.5; S.jumped = false; S.holdLatch = true; S.coyoteT = 0;
  setBase('air');
}
/** Powered flight comes from the current saddle or the hero’s own ability. The server allows for FLY's speeds: server/rules.mjs. */
function canFly() { return P.ride?.flight || questFlag('flight'); }
const FLY = { speed: 13, fast: 25, rise: 9, climb: 18, ceiling: 270 };
// Reuse the physical collision normal, including the last bit of coasting
// after lifting a thumb. There is no wall search during unobstructed flight.
function flightMove(x, z) {
  resolveXZ(x, z);
  S.flyHit = false;
  if (!_res.hit || !P.climb) return;
  const dx = x - _mv.x, dz = z - _mv.z, d = Math.hypot(dx, dz);
  const v = P.vel, speed = Math.hypot(v.x, v.z);
  if (d < .0001 || speed < .45 || v.x * dx + v.z * dz < .32 * speed * d) return;
  S.flyNX = dx / d; S.flyNZ = dz / d; S.flyHit = true;
}
function leaveRocket(grounded){
  S.jumpBufT=S.coyoteT=0;S.flyHit=false;S.holdLatch=true;
  S.climbCdT=.55;
  const v=P.vel;
  v.x=v.z=0;
  if(!grounded){
    // Release against the outside face. Airborne contact is not a landing.
    setBase('air');P.grounded=false;P.airTime=0;P.fallStart=P.pos.y;
    v.y=Math.min(0,v.y);
  }
  G.sys.mount.dismount(false,true);
  // The capsule fades around the player. Resume from the controller,
  // never interpolate the body down through the fuel tank.
  if(S.active){
    S.active.root.position.copy(P.pos);
    S.active.root.rotation.set(0,P.yaw,0);
    S.active.pose[BY]=0;
    setAnim(S.active,grounded?'land':'fall',{restart:true});
  }
  P.rocketExit=reducedLaunchMotion?.matches?1:0;
  if(grounded)S.landAnimT=.32;
}
const flightRay=new THREE.Vector3();
function stepFly(dt, act) {
  const p = P.pos, v = P.vel;
  P.airTime += dt; P.sprinting = false; P.fallStart = p.y;                       // no fall damage from where the flight began
  const above = p.y - Math.max(floorOf(p.x, p.z, p.y), FLOAT_Y);
  // Resolve a fresh tap on release, so continuing to hold the takeoff
  // button, or pressing and holding again to climb, never folds the wings.
  if (act.jump) S.foldTap = .22;
  const drive=!!P.ride?.space;
  // Ease only the default downward launch framing above the horizon.
  // A camera drag or cursor aim immediately takes ownership of the view.
  if(drive&&P.ride.takingOff){
    if(act.lookX||act.lookY||act.aimX||act.aimY)P.ride.aimed=true;
    if(!P.ride.aimed&&G.cam.pitch>-.42)G.cam.pitch=damp(G.cam.pitch,-.42,4,dt);
  }
  const liftOff=rocketLift(P.ride,act,above);
  const rising=act.jumpHeld||liftOff;
  if(drive){
    if(act.drop)P.ride.descending=true;
    else if(rising||act.boost||act.moveZ>.05)P.ride.descending=false;
  }
  const fold = !drive&&(act.drop || (S.foldTap > 0 && !act.jumpHeld));
  S.foldTap = act.jumpHeld ? Math.max(0, S.foldTap - dt) : 0;
  if (fold || (!drive && act.attack && above >= C.PLUNGE_MIN_HEIGHT)) {
    S.glideCdT = 0.3; S.holdLatch = true; S.jumpBufT = 0; S.jumped = false; S.coyoteT = 0;
    setBase(fold ? 'air' : 'plunge');
    if (fold) v.y = Math.min(v.y, 0);
    else { v.x *= 0.25; v.z *= 0.25; v.y = -10; if (S.active) setStowed(S.active, false); }
    return;
  }
  const go = wishMag > 0.05, sp = go ? (act.sprint ? FLY.fast : FLY.speed) * wishMag : 0;
  const forward = go ? Math.max(0, act.moveZ) : 0;
  // Carry the full burn through launch, steering and boost release.
  const powered=drive&&(go||rising)&&!P.ride.descending;
  let heading=Math.atan2(wishX,wishZ),horizontal=sp,vertical;
  if(powered){
    const speed=Math.hypot(v.x,v.y,v.z);
    const burn=dt*(rising?1:wishMag)*(act.sprint?1.6:1);
    // Local flight hands off at 120 m. A slow download must never integrate
    // exponential orbital thrust in the district's metre-scale coordinates.
    const thrust=Math.min(above>=120?180:Infinity,flightSpeed(speed,burn,Math.min(above,120),act.boost));
    horizontal=0;
    vertical=v.y<0?damp(v.y,5,3.2,dt):thrust;
    if(go&&!liftOff){
      // Aim through the real lens and spend one burn on the whole vector.
      const eye=G.three.camera,projection=eye.projectionMatrix.elements;
      const aim=rising?0:forward;
      flightRay.set(act.moveX+aim*(act.aimX||0)/projection[0],
        aim*(act.aimY||0)/projection[5],-act.moveZ).applyQuaternion(eye.quaternion);
      if(rising)flightRay.y+=1;
      flightRay.setLength(thrust);
      heading=Math.atan2(flightRay.x,flightRay.z);
      horizontal=Math.hypot(flightRay.x,flightRay.z);
      if(flightRay.y<-.999999*thrust)horizontal=0;
      vertical=Math.max(-descentSpeed(above),flightRay.y);
    }
  }
  if (go) P.yaw = dampAngle(P.yaw, heading, 5, dt);
  // Releasing thrust coasts under gravity. Explicit Fall allows lateral
  // steering until forward thrust, Boost or Rise re-engages the engine.
  const fall=drive&&!rising&&(P.ride.descending||!go);
  const verticalDt=fall?(G.time.fallDt??dt):dt;
  // Hold forward + sprint while aiming at a high aircraft. Keep normal
  // flight collision and terrain checks. Releasing either cancels steering.
  const traffic=G.sys.real?.aircraft;
  if(traffic?.escort&&!drive&&!P.ride?.rocket){
    const toggle=act.trackAircraft&&above>=65;
    traffic.escort(dt,p,above,act.sprint&&forward>.75&&!rising&&Math.abs(act.moveX)<.25,
      toggle,go||rising||act===NO_INTENT);
    if(toggle)act.trackAircraft=false;
  }
  const escorting=!drive&&!P.ride?.rocket&&traffic?.steering;
  if(fall){
    const push=go?12*wishMag*verticalDt*(act.sprint?1.6:1):0;
    if(push){v.x+=wishX*push;v.z+=wishZ*push;}
  }else if(!escorting){
    const bearing=powered?heading:P.yaw;
    const dx=Math.sin(bearing)*horizontal,dz=Math.cos(bearing)*horizontal;
    v.x=powered?dx:damp(v.x,dx,3.2,dt);
    v.z=powered?dz:damp(v.z,dz,3.2,dt);
  }
  // Use the player's pitch, independent of saddle framing and obstacle avoidance.
  // Keep the normal third-person view level. Only forward input follows the view.
  const pitch = G.cam.pitch;
  const tilt = pitch < 0 ? -pitch : pitch > .32 ? .32 - pitch : 0;
  let up = rising && (liftOff || S.baseT > 0.15) ? FLY.rise
    : Math.sin(tilt) * (act.sprint ? FLY.fast : FLY.speed) * forward;
  if (up > 0) {
    const lift = P.ride?.flight || activePerk(G.world)?.lift;
    up = Math.min(FLY.climb, up * (lift ? 1.3 : 1));
    if (!G.sys.real) up *= clamp((FLY.ceiling + (lift ? 25 : 0) - p.y) / 12, 0, 1);
  }
  if(powered && vertical>0 && above>300){
    // Ease into a hold during extended loads. Steering and descent still work.
    vertical=Math.min(vertical,Math.max(0,600-above)*.8);
  }
  const initialY=v.y;
  if(powered)v.y=vertical;
  else if(fall)earthFall(v,verticalDt);
  else if(!escorting)v.y=damp(v.y,up,4.5,dt);
  if(escorting){
    const steer=traffic.steering;
    P.yaw=dampAngle(P.yaw,Math.atan2(steer.x,steer.z),5,dt);
    v.x=damp(v.x,steer.x,2.8,dt);
    v.y=damp(v.y,steer.y,3.5,dt);
    v.z=damp(v.z,steer.z,2.8,dt);
  }
  flightMove(p.x + (v.x + S.knockX) * verticalDt, p.z + (v.z + S.knockZ) * verticalDt);
  const nx = _mv.x, nz = _mv.z, gh = floorOf(nx, nz, p.y), floor = Math.max(gh, FLOAT_Y + 0.6);
  let ny = p.y + (fall ? (initialY+v.y)*.5 : v.y)*verticalDt;
  if (!rising && v.y < 0 && G.sys.real?.catchCar(nx,nz,p.y,ny)) { land(p.y, 0, false); return; }
  if(P.ride?.rocket){
    if(gh>=FLOAT_Y&&ny<=gh&&gh<=p.y+.35&&v.y<=0){
      p.x=nx;p.z=nz;land(gh,0,false);return;
    }
    if(S.flyHit||gh>p.y+.35&&ny<gh||P.ride.contact?.(G.sys.climb?.solids,p,nx,ny,nz)){
      // Stay on the clear side of the obstruction, including overhangs.
      const support=floorOf(p.x,p.z,p.y);
      if(p.y<=support+.08)land(support,0,false);
      else leaveRocket(false);
      return;
    }
  }
  p.x = nx; p.z = nz;
  if (!act.jumpHeld && touchWater(nx, nz, ny, gh)) return;
  if(drive&&ny<=0&&v.y<0&&!act.jumpHeld&&(deepIslandWater(gh)||G.sys.real?.oceanAt?.(nx,nz))){
    // Cross the mean waterline only once. Ground and dive share the
    // camera while the mounted boom retracts and the swimmer surfaces.
    p.y=0;P.fallStart=0;enterSwim(true);return;
  }
  if (ny <= floor) {
    if (gh >= FLOAT_Y && v.y <= 0 && !act.jumpHeld && (onDeck(nx, nz, p.y) || footingSlope(nx, nz) <= C.MAX_WALK_SLOPE + STEEP_PAD)) { land(gh, 0, false); return; }
    ny = floor; if (v.y < 0) v.y = 0;                                            // skim over water and up steep ground
  }
  p.y = ny;
}
function canGlide() { if (canFly()) return S.glideCdT <= 0; return !S.exhausted && P.stamina > 0 && S.glideCdT <= 0; }
function startGlide() {
  S.foldTap = 0;
  dropAction(true);
  S.flyHit = false;
  setBase('glide');
  S.jumpBufT = 0; S.fallHoldT = 0; S.sliding = false; S.jumped = false;
  if (P.vel.y < -7) P.vel.y = -7;                    // the kite catches the fall
  if (S.active) setStowed(S.active, true);
}
// World renders water on the local height field. The island instead
// uses a fixed sea plane above a submerged floor. Keep decks walkable.
function deepIslandWater(floor) {
  return !G.sys.real && floor < -C.SWIM_DEPTH;
}
function mappedWater(x, z, feet) {
  return !P.ride && !P.seat && !P.deck && G.sys.real?.oceanAt?.(x, z) && !onDeck(x, z, feet);
}
function touchWater(x, z, ny, floor) {
  const p = P.pos;
  if (ny > floor || P.vel.y > 0 || !mappedWater(x, z, p.y)) return false;
  p.x = x; p.z = z; p.y = floor;
  enterSwim(P.vel.y < -2);
  return true;
}
function enterSwim(splash) {
  S.vehicleDrop=false;
  dropAction(true);
  const p = P.pos;
  P.airTime = 0; P.fallStart = p.y;
  S.landAnimT = S.landLockT = S.rollT = S.coyoteT = 0;
  if (splash) { EV_POS.x = p.x; EV_POS.y = G.sys.real ? p.y + G.sys.real.waveAt(p.x, p.z) : 0; EV_POS.z = p.z; emit('player:splash', EV_POS); }
  setBase('swim');
  P.grounded = false; P.sprinting = false;
  S.sliding = false; S.jumped = false; S.jumpBufT = 0;
  P.vel.y = 0; P.vel.x *= 0.5; P.vel.z *= 0.5;
  if (!G.sys.real && p.y < FLOAT_Y - 0.6) p.y = FLOAT_Y - 0.6;
  if (S.active) setStowed(S.active, true);
}
function land(gh, speed, plunge) {
  const p = P.pos, v = P.vel, h = S.active;
  const wasGlide = S.base === 'glide';
  S.pushT = 0;
  p.y = gh; v.y = 0;
  P.grounded = true; P.airTime = 0;
  S.sliding = false; S.slideStuckT = 0; S.jumped = false; S.fallHoldT = 0;
  setBase('ground');
  if(P.ride?.space)P.ride.descending=false;
  // Only disembark on the airborne → grounded transition. Mounting a
  // rocket on the launch pad must leave it ready to take off.
  if(P.ride?.rocket)leaveRocket(true);
  const wet = !G.sys.real && gh < -0.3;
  EV_LAND.speed = speed; EV_LAND.hard = speed > 15;
  emit('player:land', EV_LAND);
  if (wet && speed > 5) { EV_POS.x = p.x; EV_POS.y = 0; EV_POS.z = p.z; emit('player:splash', EV_POS); }
  if (plunge) {
    S.vehicleDrop=false;
    v.x = 0; v.z = 0;
    S.landLockT = 0.3; S.landAnimT = 0.34;
    if (h) { setStowed(h, false); S.stowT = STOW_DELAY; setAnim(h, 'land', { restart: true }); }
    const c = G.sys.combat;
    if (!wet && c && c.tryAction) { try { c.tryAction('plunge'); } catch (err) { /* ignore */ } }   // resolved instantly by combat
    return;
  }
  const roll = !wasGlide && !wet && !P.ride && rollLanding(speed, wishMag, Math.hypot(v.x, v.z));   // src/mechanics/move/feel.js
  const vehicleDrop=S.vehicleDrop;
  S.vehicleDrop=false;
  if(!wet&&!wasGlide&&(vehicleDrop||G.sys.real&&!P.ride&&speed>C.FALL_DMG_SPEED)){
    if(P.ride?.car&&speed>5){
      P.ride.kick=Math.min(1,speed/16);P.ride.kickTime=0;P.ride.flank=0;P.ride.nose=1;
      P.ride.lock=Math.max(P.ride.lock,Math.min(.65,speed*.023));
    }
    roadHealth.hit(speed,true);
  }
  else if (!wasGlide && !wet && speed > C.FALL_DMG_SPEED && !canFly()) {
    const c = G.sys.combat;
    HURT.frac = (speed - C.FALL_DMG_SPEED) * C.FALL_DMG_PER * (roll ? FEEL.rollHurt : 1); HURT.kind = 'fall';
    if (c && c.hurtHero) { try { c.hurtHero(HURT); } catch (err) { /* ignore */ } }
  }
  S.rollT = 0;
  if (roll) {                                                // keep running: tuck and roll instead of a stiff stop
    S.rollT = FEEL.rollTime; S.landAnimT = 0; v.x *= FEEL.rollKeep; v.z *= FEEL.rollKeep;
    if (h) setAnim(h, 'roll', { restart: true });
  } else if (speed > 15) {
    S.landLockT = 0.2; S.landAnimT = 0.32; v.x *= 0.3; v.z *= 0.3;
    if (h) setAnim(h, 'land', { restart: true });
  } else if (speed > 8) {
    S.landAnimT = 0.16;
    if (h) setAnim(h, 'land', { restart: true });
  }
}
function drown() {
  const c = G.sys.combat;
  HURT.frac = 0.12; HURT.kind = 'env';
  if (c && c.hurtHero) { try { c.hurtHero(HURT); } catch (err) { /* ignore */ } }
  P.stamina = P.maxStamina * 0.5; S.exhausted = false;
  emit('toast', { text: 'Out of breath! The tide carries you back to shore.', kind: 'warn' });
  teleport(P.safeX, P.safeZ);
  emit('player:washedAshore', {});
}

// ---- state steps ---------------------------------------------------------------------------
function stepCar(dt,act){
  const p=P.pos,v=P.vel,r=P.ride;
  S.jumpBufT=0;P.sprinting=false;
  if(r.street?.time<0){
    v.x=v.y=v.z=0;r.steer=r.spin=r.roll=r.slide=r.scrub=r.forward=r.pitch=r.weight=r.load=r.shift=0;
    r.gear=1;r.braking=true;r.throttle=Math.max(0,act.moveZ);
    r.rpm=damp(r.rpm,900+r.redline*.52*r.throttle,9,dt);return;
  }
  drive(P,act,dt,G.sys.real?.driveSurface?.(),miles());
  const sx=Math.sin(P.yaw),sz=Math.cos(P.yaw);
  // Fit the body to the road at axle height. Reject discontinuities
  // at drops and stacked decks instead of pitching toward another floor.
  const axle=r.axle||r.length*.63;
  const front=floorOf(p.x+sx*axle,p.z+sz*axle,p.y)-p.y;
  const back=floorOf(p.x-sx*axle,p.z-sz*axle,p.y)-p.y;
  const incline=Math.max(Math.abs(front),Math.abs(back))<axle*.56?
    Math.atan2(front-back,2*axle):0;
  const follow=1-Math.exp(-15*dt);
  r.grade=(r.grade??incline)+(incline-(r.grade??incline))*follow;
  const steps=Math.max(1,Math.ceil(Math.hypot(v.x,v.z)*dt/.48)),h=dt/steps;
  // Use the whole bumper for thin trunks and posts. Three circles alone
  // round away most of the front corners and leave gaps along the doors.
  const probe={},posts=[],reach=Math.hypot(r.length,r.width)+steps*.48;
  G.sys.climb?.solids?.each(p.x,p.z,reach,q=>{
    if(q.r>0&&!q.low&&(q.tree||q.kind==='wall')&&
       Math.hypot(q.x-p.x,q.z-p.z)<=reach+q.r&&!posts.includes(q))posts.push(q);
  },p.y+.45);
  const corner=.28,end=r.length-corner,side=r.width-corner;
  for(let i=0;i<steps;i++){
    const ox=p.x,oz=p.z;
    let tree=false,contact=0,moveX=v.x*h,moveZ=v.z*h;
    // Advance to each candidate's separating plane until it touches the
    // rounded body. Using the end of the step would miss a glancing blow
    // or return a side normal for a strike on a front corner at low FPS.
    let first=1,hit;
    for(const q of posts){
      if(q.lo>p.y+.45||q.top<=p.y+.45||q.base>p.y+1.1)continue;
      let t=0;
      for(let n=0;n<8&&t<=first;n++){
        const dx=q.x-ox-moveX*t,dz=q.z-oz-moveZ*t;
        const a=Math.max(-end,Math.min(end,dx*sx+dz*sz));
        const b=Math.max(-side,Math.min(side,dx*sz-dz*sx));
        const nx=a*sx+b*sz-dx,nz=a*sz-b*sx-dz;
        const d=Math.hypot(nx,nz),gap=d-q.r-corner;
        const toward=-(moveX*nx+moveZ*nz);
        if(toward<=1e-10)break;
        if(gap<.00001){
          first=t;hit={q,a,nx:nx/d,nz:nz/d,gap};break;
        }
        t+=gap*d/toward;
      }
    }
    if(hit){
      const {q,a,nx,nz,gap}=hit,old=r.burst;
      impact(P,nx,nz,q.tree?'tree':'wall',0,a);
      if(r.burst&&r.burst!==old){
        r.burst.x=q.x+nx*q.r;r.burst.z=q.z+nz*q.r;
      }
      const clear=.0001-Math.min(0,gap);
      moveX=moveX*first+v.x*h*(1-first)+nx*clear;
      moveZ=moveZ*first+v.z*h*(1-first)+nz*clear;
    }
    const tx=ox+moveX,tz=oz+moveZ;
    let floor=groundMove(h,h?moveX/h:0,h?moveZ/h:0);
    const world=G.sys.world;
    if(world?.resolveCircle){
      // Round the nose and tail, and prevent the doors clipping a wall.
      for(const t of [0,r.length-r.width,r.width-r.length]){
        const x=p.x+sx*t,z=p.z+sz*t;
        probe.hit=false;probe.tree=null;probe.x=x;probe.z=z;
        world.resolveCircle(x,z,r.width,probe,p.y+.45,false);
        if(probe.hit&&Number.isFinite(probe.x+probe.z)){
          if(probe.tree)tree=true;
          contact=t;
          p.x+=probe.x-x;p.z+=probe.z-z;
        }
      }
      floor=floorOf(p.x,p.z,p.y);
    }
    const dx=p.x-tx,dz=p.z-tz,d=Math.hypot(dx,dz);
    if(d>.0001)impact(P,dx/d,dz/d,tree?'tree':'wall',0,contact);
    if(deepIslandWater(floor)){enterSwim(false);return}
    if(p.y-floor>Math.hypot(p.x-ox,p.z-oz)*1.6+.18){v.y=0;S.vehicleDrop=true;leaveGround();return}
    p.y=floor;v.y=0;
    for(const n of G.npcs){
      if(!n.visible||n.down||!pedestrianContact(P,n))continue;
      p.x=ox;p.z=oz;p.y=floorOf(ox,oz,p.y);
      r.bumped=n;
      return;
    }
  }
}

function stepGround(dt, act) {
  // Only the unresolved initial on-foot placement. World streaming keeps ticking.
  if (!S.knockX && !S.knockZ && G.sys.real?.arrivalPending) return;
  // Give streamed collision a chance to catch up to a stationary reload.
  // Never extend the grace period to movement, jumps or subsequent falls.
  if(P.ride?.car){
    stepCar(dt,act);
    if(P.ride?.car){
      if(!G.sys.real)lapTimer(P,dt,act.dash);
      else if(act.dash)P.ride.requestRace=true;
    }
    return;
  }
  if (S.resumeUntil) {
    const p = P.pos, floor = floorOf(p.x, p.z, p.y);
    const idle = !wishMag && !act.jump && S.jumpBufT <= 0 && !P.ride && !S.knockX && !S.knockZ;
    if (idle && floor < p.y - .04) {
      if (performance.now() < S.resumeUntil) return;
      // A changed or removed floor must not turn a reload into fall damage.
      p.y = P.fallStart = floor;
    }
    S.resumeUntil = 0;
  }
  const p = P.pos, v = P.vel;
  if (mappedWater(p.x, p.z, p.y)) {
    // A deliberate stride gets a small push-off. Skip it on arrival, after
    // landing from a jump, or while turning back before the feet have settled.
    const stride = S.baseT > .24 && wishMag > .1 ? smoothstep(1, C.SPRINT_SPEED, P.speed) : 0;
    enterSwim(false);
    S.shoreLift = .26 * Math.sqrt(stride);
    stepSwim(dt,act);
    return;
  }
  // ground too steep to stand on: slide
  if (S.graceT <= 0 && footingSlope(p.x, p.z) > C.MAX_WALK_SLOPE + STEEP_PAD && !onDeck(p.x, p.z, p.y)) {
    P.grounded = false; P.airTime = 0; P.fallStart = p.y;
    S.coyoteT = 0; S.jumped = false; S.sliding = true;
    setBase('air');
    stepAir(dt, act);
    return;
  }
  bufferCombat(act);
  if (S.landLockT <= 0) {
    if (S.bufT > 0 && S.bufKind) {
      const kind = S.bufKind;
      S.bufKind = null;
      if (tryStart(kind)) return;
    } else if (act.attackHeld && act.attackHeldT >= C.CHARGE_HOLD && !S.chargeUsed) { S.chargeUsed = true; if (tryStart('charged')) return; }
    if (act.dash && tryDash()) { stepDash(dt, act); return; }
    if (S.jumpBufT > 0) { doJump(); stepAir(dt, act); return; }
  }
  // run / sprint
  const skiing=G.sys.real?.ski?.glide(dt,wishX*wishMag,wishZ*wishMag);
  const sprint = !skiing && act.sprint && wishMag > 0.2 && !S.exhausted && P.stamina > 0;
  P.sprinting = sprint;
  if (sprint && (!G.sys.real || P.speed > .25)) spend(C.COST_SPRINT * dt);
  let maxSp = (sprint ? C.SPRINT_SPEED : C.WALK_SPEED) * S.moveMul;
  const trailSpeed=G.sys.real?.activities?.trailSpeed;
  if(trailSpeed>1&&!skiing&&!P.ride)maxSp=Math.min(18,maxSp*trailSpeed);
  // The Cat Horse beats unboosted flight on open ground, without speeding
  // up swimming or jumping. Stay within the shared movement budget.
  if (P.ride?.gallop) maxSp = Math.min(27, (sprint ? 26.7 : 14) * S.moveMul / P.rideMul);
  const gh0 = floorOf(p.x, p.z, p.y);
  const wading=G.sys.real?G.sys.real.wadingDepth?.(p.x,p.z,p.y):-gh0;
  if (wading > 0) maxSp *= 1 - 0.4 * clamp01(wading / C.SWIM_DEPTH);                   // wading
  if (S.landLockT > 0) maxSp *= 0.2;
  if (S.rollT > 0) maxSp = Math.max(maxSp, Math.hypot(v.x, v.z));                // a roll carries its speed through
  const sp0 = Math.hypot(v.x, v.z), dot0 = sp0 > 0.1 ? (v.x * wishX + v.z * wishZ) / sp0 : 1;   // src/mechanics/move/feel.js
  // Reduce the delay at stick onset and release on foot. Keep the same
  // speed, sprint, rolling, mount, collision and landing rules.
  const responsive=G.intent.device==='touch'&&G.sys.real&&!P.ride&&!P.deck&&!P.shape&&!sprint&&S.rollT<=0&&S.landLockT<=0;
  const response=responsive ? (wishMag<=.01?1.35:dot0<.5?1.28:1.18) : 1;
  if (!skiing) steer(wishX * wishMag * maxSp, wishZ * wishMag * maxSp, groundAccel(sp0, wishMag * maxSp, dot0, wishMag > 0.01) * dt * response);
  if (!skiing && wishMag > 0.05) P.yaw = dampAngle(P.yaw, Math.atan2(wishX, wishZ), turnRate(sp0, C.SPRINT_SPEED, C.WALK_SPEED) * (responsive ? 1.25 : 1) * (P.shape ? P.shape.turn : 1), dt);
  let gh = Math.max(groundMove(dt, v.x + S.knockX, v.z + S.knockZ), deckAt(p.x, p.z, p.y));
  const line=G.sys.real?.balance;
  if(line?.riding)gh=Math.max(gh,line.touch(P,p.x,p.z,p.y,G.time.playSec,true));   // carry/: crate tops (TEAMS.md)
  if (S.blocked) {
    // pushing into a climbable face grabs it after a brief moment
    const into = wishMag > 0.3 ? wishX * S.wallUX + wishZ * S.wallUZ : 0;
    const deliberate = G.sys.real ? into > .72 && wishMag >= .55 && !G.sys.real.stairFooting?.(p.x,p.z)
      && !G.sys.real.supportedWalk?.(p.x,p.z,p.y) : into > .45;
    if (deliberate && canClimb() && climbableAhead(p.x, p.z, S.wallUX, S.wallUZ)) {
      S.pushT += dt;
      if (S.pushT > (G.sys.real ? .28 : .14)) {
        resolveXZ(p.x + S.wallUX * 0.3, p.z + S.wallUZ * 0.3);
        p.x = _mv.x; p.z = _mv.z; p.y = heightAt(p.x, p.z);
        startClimb();
        return;
      }
    } else S.pushT = 0;
    v.x *= 0.6; v.z *= 0.6;
  } else S.pushT = 0;
  if (p.y - gh > S.movedD * 1.6 + (P.climb ? 0.42 : 0.04)) { v.y = 0; leaveGround(); }                 // walked off an edge
  else { p.y = gh; v.y = 0; P.grounded = true; }
  if (deepIslandWater(gh)) enterSwim(false);
}

function stepDash(dt, act) {
  const p = P.pos, v = P.vel;
  bufferCombat(act);
  S.dashT -= dt;
  const k = S.dashT > 0.08 ? 1 : lerp(0.55, 1, Math.max(0, S.dashT) / 0.08);
  v.x = S.dashX * C.DASH_SPEED * k; v.z = S.dashZ * C.DASH_SPEED * k; v.y = 0;
  P.sprinting = false;
  // The west switchback limits each support query to a single .23 m rise.
  // Keep the existing wall sweep and re-evaluate the deck along long dashes.
  const distance = C.DASH_SPEED * k * dt;
  const slices = distance > .32 && P.grounded && !P.shape && !P.seat &&
    (G.sys.real?.stairFooting?.(p.x, p.z) || G.sys.real?.stairFooting?.(p.x + v.x * dt, p.z + v.z * dt))
    ? Math.min(6, Math.ceil(distance / .18)) : 1;
  let gh;
  for (let i = 0; i < slices; i++) {
    gh = groundMove(dt / slices, v.x, v.z);
    if (i + 1 === slices || deepIslandWater(gh) || p.y - gh > S.movedD * 1.6 + 0.04) break;
    p.y = gh;
  }
  if (deepIslandWater(gh)) { p.y = Math.min(p.y, FLOAT_Y + 0.3); enterSwim(true); return; }
  if (p.y - gh > S.movedD * 1.6 + 0.04) {
    const sp = Math.hypot(v.x, v.z), cap = C.SPRINT_SPEED * 1.15;
    if (sp > cap) { v.x *= cap / sp; v.z *= cap / sp; }
    leaveGround();
    return;
  }
  p.y = gh; P.grounded = true;
  if (mappedWater(p.x, p.z, p.y)) { enterSwim(true); return; }
  if (S.jumpBufT > 0) {                                  // dash-jump keeps a good part of the burst
    const sp = Math.hypot(v.x, v.z), cap = C.SPRINT_SPEED * 1.15;
    if (sp > cap) { v.x *= cap / sp; v.z *= cap / sp; }
    doJump();
    return;
  }
  if (S.dashT <= 0) {
    // Carry the held sprint through the frame that returns to ground.
    P.sprinting = act.sprint && wishMag > 0.2 && !S.exhausted && P.stamina > 0;
    const keep = (P.sprinting ? C.SPRINT_SPEED : C.WALK_SPEED) * S.moveMul * (wishMag > 0.1 ? 1 : 0.35);
    v.x = S.dashX * keep; v.z = S.dashZ * keep;
    setBase('ground');
  }
}

function stepAir(dt, act) {
  const p = P.pos, v = P.vel;
  let plunge = S.base === 'plunge';
  P.airTime += dt;
  P.sprinting = false;
  if (!act.jumpHeld) S.holdLatch = false;
  if(P.skydiving){
    // Leave lateral input and landing contacts to the normal air controller.
    const clearance=p.y-Math.max(0,floorOf(p.x,p.z,p.y));
    if(act.jump||clearance<=130)P.chuteOpen=true;
    S.jumpBufT=0;
  }else if(P.ride?.car){
    // The handbrake never opens wings or triggers a jump on a crest.
    S.jumpBufT=0;
  }else if (!plunge) {
    if (S.jumpBufT > 0 && S.coyoteT > 0 && !S.sliding) { doJump(); }
    else {
      const above = p.y - Math.max(floorOf(p.x, p.z, p.y), FLOAT_Y);
      // Windkite: press jump in the air, or keep it held while falling
      if (act.jumpHeld && v.y < 0 && !S.holdLatch) S.fallHoldT += dt; else S.fallHoldT = 0;
      const press = act.jump && S.coyoteT <= 0 && P.airTime > 0.1 && above > (G.sys.real && !P.ride ? .18 : .8);
      const hold = S.fallHoldT >= 0.25 && above > 2.0;
      // An intentional buffalo jump opens the wings once clear of the ground.
      // Dropping clears jumped, so flight stays off until another jump.
      const takeoff = P.ride?.flight && S.jumped && P.airTime > 0.1 && above > 0.8;
      if ((takeoff || press || hold || (S.launched && v.y <= 0 && above > 2)) && canGlide()) { startGlide(); stepGlide(dt, NO_INTENT); return; }
      if (act.attack && above >= C.PLUNGE_MIN_HEIGHT) {
        setBase('plunge'); plunge = true;
        S.sliding = false;
        v.x *= 0.25; v.z *= 0.25; if (v.y > -10) v.y = -10;
        if (S.active) setStowed(S.active, false);
      }
    }
  }
  // Standard gravity in metres per second squared. A short tap limits
  // launch speed once, without increasing gravity during free fall.
  if (S.jumped && !act.jumpHeld && !P.ride?.flight) v.y = Math.min(v.y, jumpSpeed() * .67);
  const vy0 = v.y;
  const gravity = C.GRAVITY * (plunge ? 3 : 1);
  const elapsed=G.sys.real&&!plunge?(G.time.fallDt??dt):dt;
  let dy;
  if(G.sys.real&&!plunge&&!S.launched){
    if(P.chuteOpen){
      // Air resistance under canopy, with a flare at the end of the descent.
      const height=p.y-Math.max(0,floorOf(p.x,p.z,p.y));
      v.y=damp(v.y,height<5?-2.5:-6,2.6,elapsed);
    }else earthFall(v,elapsed);
    dy=(vy0+v.y)*.5*elapsed;
  }else{
    const fallingTime = clamp((vy0 + C.TERMINAL_FALL) / gravity, 0, elapsed);
    v.y = Math.max(-C.TERMINAL_FALL, vy0 - gravity * elapsed);
    dy = (vy0 + v.y) * .5 * fallingTime + v.y * (elapsed - fallingTime);
  }
  // air control
  if (!plunge && !S.sliding && !S.launched && !P.ride?.car) {
    if (wishMag > 0.01) {
      const cur = Math.hypot(v.x, v.z);
      const maxSp = Math.max(C.WALK_SPEED * S.moveMul, Math.min(cur, C.SPRINT_SPEED * 1.15));
      steer(wishX * wishMag * maxSp, wishZ * wishMag * maxSp, ACCEL_AIR * dt);
      P.yaw = dampAngle(P.yaw, Math.atan2(wishX, wishZ), 9, dt);
    } else { const f = Math.exp(-0.7 * dt); v.x *= f; v.z *= f; }
  }
  resolveXZ(p.x + (v.x + S.knockX) * dt, p.z + (v.z + S.knockZ) * dt);
  const nx = _mv.x, nz = _mv.z, ny = p.y + dy;
  if (!plunge && v.y < 0 && G.sys.real?.catchCar(nx,nz,p.y,ny)) {
    S.vehicleDrop=false;
    if(-vy0>C.FALL_DMG_SPEED)roadHealth.hit(-vy0,true);
    setBase('ground'); P.fallStart = p.y; P.airTime = 0; return;
  }
  const gh = floorOf(nx, nz, p.y);
  const line=G.sys.real?.balance;
  if(line){
    const surface=line.touch(P,nx,nz,ny,G.time.playSec,false);
    if(surface>gh){land(surface,-v.y,plunge);return;}
  }
  // carry/: crate tops (TEAMS.md)
  if (touchWater(nx, nz, ny, gh)) return;
  if (deepIslandWater(gh) && ny <= FLOAT_Y) {             // into deep water
    const sp = -v.y;
    p.x = nx; p.z = nz; p.y = ny;
    enterSwim(sp > 4);
    return;
  }
  if (ny > gh) { p.x = nx; p.y = ny; p.z = nz; S.sliding = false; S.slideStuckT = 0; return; }
  // A blocked slide can retain a large commanded velocity even when
  // a guard stops all displacement. Count actual progress for recovery.
  const stuck = G.sys.real && S.sliding && Math.hypot(nx-p.x,nz-p.z,gh-p.y) < dt*.15;
  // --- touching the terrain
  const sl = onDeck(nx, nz, p.y) ? 0 : footingSlope(nx, nz);
  if (P.ride?.car || sl <= C.MAX_WALK_SLOPE + STEEP_PAD || S.graceT > 0) { p.x = nx; p.z = nz; land(gh, -v.y, plunge); return; }
  normalAt(nx, nz, _n);
  let ux = -_n.x, uz = -_n.z;
  const ul = Math.hypot(ux, uz) || 1;
  ux /= ul; uz /= ul;
  p.x = nx; p.z = nz; p.y = gh;
  if (plunge) { S.graceT = 1.0; land(gh, -v.y, true); return; }
  const into = wishMag > 0.25 ? wishX * ux + wishZ * uz : 0;
  if (into > (G.sys.real ? .68 : .25) && canClimb() && climbableAhead(nx, nz, ux, uz)) { S.wallUX = ux; S.wallUZ = uz; startClimb(); return; }
  // slide down the face: drop the velocity into the surface, add a little friction
  const vn = v.x * _n.x + v.y * _n.y + v.z * _n.z;
  if (vn < 0) { v.x -= _n.x * vn; v.y -= _n.y * vn; v.z -= _n.z * vn; }
  const f = Math.exp(-1.4 * dt);
  v.x *= f; v.y *= f; v.z *= f;
  S.sliding = true; S.coyoteT = 0;
  if (stuck || Math.hypot(v.x, v.y, v.z) < 1.2) {
    S.slideStuckT += dt;
    if (S.slideStuckT > 0.35) {
      S.graceT = 1.2;
      if (G.sys.real) { v.x = v.z = 0; S.climbCdT = Math.max(S.climbCdT,.45); }
      land(gh, 0, false);
    }     // wedged in a gully: let the hero stand and walk out
  } else S.slideStuckT = 0;
}

function stepGlide(dt, act) {
  if (canFly()) { stepFly(dt, act); return; }
  const p = P.pos, v = P.vel;
  P.airTime += dt;
  P.sprinting = false;
  if (!updraftAt(P.pos.x, P.pos.z)) spend(C.COST_GLIDE * dt);   // rising air carries the kite for free
  if (act.drop || act.jump || P.stamina <= 0 || S.exhausted) {
    S.glideCdT = 0.3; S.holdLatch = true; S.jumpBufT = 0; S.jumped = false; S.coyoteT = 0;
    setBase('air');
    return;
  }
  const gh0 = heightAt(p.x, p.z);
  if (act.attack && p.y - Math.max(floorOf(p.x, p.z, p.y), FLOAT_Y) >= C.PLUNGE_MIN_HEIGHT) {
    S.glideCdT = 0.3;
    setBase('plunge');
    v.x *= 0.25; v.z *= 0.25; v.y = -10;
    if (S.active) setStowed(S.active, false);
    return;
  }
  if (wishMag > 0.05) P.yaw = dampAngle(P.yaw, Math.atan2(wishX, wishZ), 3.4, dt);
  const up = updraftAt(p.x, p.z);
  if (up && wishMag <= 0.05) {
    // hands off the stick inside an updraft: circle up its middle instead of drifting out of the side
    v.x = damp(v.x, clamp((up.x - p.x) * 1.5, -4, 4), 4, dt);
    v.z = damp(v.z, clamp((up.z - p.z) * 1.5, -4, 4), 4, dt);
  } else {
    const sp = C.GLIDE_SPEED * (0.4 + 0.6 * wishMag);
    v.x = damp(v.x, Math.sin(P.yaw) * sp, 4, dt);
    v.z = damp(v.z, Math.cos(P.yaw) * sp, 4, dt);
  }
  // sink slowly, or ride the updraft up to its ceiling
  let vyT = -C.GLIDE_FALL * (activePerk(G.world)?.lift ? 0.7 : 1);
  if (up) {
    const top = Math.max(gh0, 0) + up.h;
    vyT = p.y < top - 3 ? up.strength : p.y < top ? up.strength * (top - p.y) / 3 : -C.GLIDE_FALL * 0.4;
  }
  v.y = damp(v.y, vyT, up ? 3.5 : 7, dt);
  flightMove(p.x + (v.x + S.knockX) * dt, p.z + (v.z + S.knockZ) * dt);
  const nx = _mv.x, nz = _mv.z, ny = p.y + v.y * dt;
  if (v.y < 0 && G.sys.real?.catchCar(nx,nz,p.y,ny)) { land(p.y, 0, false); return; }
  const gh = floorOf(nx, nz, p.y);
  if (touchWater(nx, nz, ny, gh)) return;
  if (deepIslandWater(gh) && ny <= FLOAT_Y) { p.x = nx; p.z = nz; p.y = ny; enterSwim(true); return; }
  if (ny > gh) { p.x = nx; p.y = ny; p.z = nz; return; }
  const sl = onDeck(nx, nz, p.y) ? 0 : footingSlope(nx, nz);
  p.x = nx; p.z = nz;
  if (sl <= C.MAX_WALK_SLOPE + STEEP_PAD) { land(gh, 0, false); return; }
  p.y = gh;
  normalAt(nx, nz, _n);
  let ux = -_n.x, uz = -_n.z;
  const ul = Math.hypot(ux, uz) || 1;
  ux /= ul; uz /= ul;
  const into = wishMag > 0.25 ? wishX * ux + wishZ * uz : Math.sin(P.yaw) * ux + Math.cos(P.yaw) * uz;
  if (into > (G.sys.real ? .68 : .25) && canClimb() && climbableAhead(nx, nz, ux, uz)) { S.wallUX = ux; S.wallUZ = uz; startClimb(); return; }
  S.glideCdT = 0.3; S.holdLatch = true; S.sliding = true; S.jumped = false; S.coyoteT = 0;
  setBase('air');
}

function stepClimb(dt, act) {
  const p = P.pos, v = P.vel;
  if (G.sys.real?.supportedWalk?.(p.x,p.z,p.y)) {
    S.pushT = 0;
    S.climbCdT = Math.max(S.climbCdT, .35);
    S.graceT = .2;
    land(floorOf(p.x,p.z,p.y), 0, false);
    return;
  }
  normalAt(p.x, p.z, _n);
  let ux = -_n.x, uz = -_n.z;
  const ul = Math.hypot(ux, uz);
  const sl = footingSlope(p.x, p.z);
  // the face has flattened out: stand up (not in the first moment of a climb, which starts at the gentler foot)
  if (ul < 1e-3 || (sl < C.MAX_WALK_SLOPE - 0.02 && (S.baseT > 0.9 || sl < 0.5))) {
    p.y = heightAt(p.x, p.z);
    v.x = 0; v.y = 0; v.z = 0;
    P.grounded = true; S.graceT = 0.5;
    setBase('ground');
    return;
  }
  ux /= ul; uz /= ul;
  S.wallUX = ux; S.wallUZ = uz;
  P.yaw = dampAngle(P.yaw, Math.atan2(ux, uz), 12, dt);
  if (P.stamina <= 0 || S.exhausted) { releaseClimb(ux, uz, 0.6); return; }
  if (act.drop) { releaseClimb(ux, uz, 1.6); return; }
  let mx = act.moveX, mz = act.moveZ;                    // up / down / sideways relative to the hero, not the camera
  const rx = -uz, rz = ux;                               // the hero's right while facing the wall
  if (act.jump && S.leapT <= 0) {
    if (mz < -0.3) {                                     // kick off the wall
      spend(C.COST_CLIMB_JUMP * 0.5);
      v.x = -ux * 5.5; v.z = -uz * 5.5; v.y = 4.29;
      P.yaw = Math.atan2(-ux, -uz);
      P.airTime = 0; P.fallStart = p.y;
      S.climbCdT = 0.45; S.jumped = true; S.jumpBufT = 0; S.coyoteT = 0; S.holdLatch = true;
      setBase('air');
      emit('player:jump', EV_NONE);
      if (S.active) setAnim(S.active, 'jump', { restart: true });
      return;
    }
    spend(C.COST_CLIMB_JUMP);
    S.leapT = 0.3; S.jumpBufT = 0;
    const il = Math.hypot(mx, mz);
    if (il > 0.3) { S.leapMX = mx / il; S.leapMZ = mz / il; } else { S.leapMX = 0; S.leapMZ = 1; }
    emit('player:jump', EV_NONE);
  }
  let speed = C.CLIMB_SPEED;
  if (S.leapT > 0) { S.leapT -= dt; mx = S.leapMX; mz = S.leapMZ; speed = C.CLIMB_JUMP / 0.3; }
  const ml = Math.min(1, Math.hypot(mx, mz));
  if (ml > 0.05) {
    if (S.leapT <= 0) spend(C.COST_CLIMB * dt * ml);
    const cs = Math.max(0.12, _n.y);                     // uphill travel is foreshortened on the map by the slope
    const hx = (ux * mz * cs + rx * mx) * speed, hz = (uz * mz * cs + rz * mx) * speed;
    resolveXZ(p.x + hx * dt, p.z + hz * dt);
    const ny = heightAt(_mv.x, _mv.z);
    v.x = (_mv.x - p.x) / dt; v.z = (_mv.z - p.z) / dt; v.y = (ny - p.y) / dt;
    p.x = _mv.x; p.z = _mv.z; p.y = ny;
  } else { v.x = 0; v.y = 0; v.z = 0; p.y = heightAt(p.x, p.z); }
  S.climbSpeed = ml * speed;
  if (p.y <= FLOAT_Y && deepIslandWater(heightAt(p.x, p.z))) enterSwim(false);
}

function stepSwim(dt, act) {
  const p = P.pos, v = P.vel;
  const fast = act.sprint && wishMag > 0.2 && P.stamina > 0;
  P.sprinting = fast;
  // Keep collision, camera and saved altitude in the mapped ground frame.
  // Only the rendered rig is submerged. World exploration has no drowning timer.
  if (G.sys.real) {
    if(act.jump){
      if(G.sys.real.underwater)G.sys.real.underwater.rise();
      else{doJump();return}
    }
    const sea=G.sys.real.underwater;
    const sp=(sea?.travelSpeed(fast)||(fast?C.SWIM_FAST_SPEED:C.SWIM_SPEED))*wishMag;
    let vx=wishX*sp,vz=wishZ*sp;
    if(sea&&sp>0){
      // Use the same lens projection as flight. The dive camera uses
      // yaw - PI and negative pitch, with positive depth pointing down.
      const lens=G.three.camera.projectionMatrix.elements;
      const aim=act.moveZ>0&&!act.jumpHeld?act.moveZ:0;
      const right=act.moveX+aim*(act.aimX||0)/lens[0];
      const up=aim*(act.aimY||0)/lens[5];
      const s=Math.sin(G.cam.pitch),c=Math.cos(G.cam.pitch);
      const forward=act.moveZ*c+up*s,down=act.moveZ*s-up*c;
      const sx=Math.sin(G.cam.yaw),sz=Math.cos(G.cam.yaw);
      const scale=sp/Math.max(.001,Math.hypot(right,forward,down));
      // Stay planted until the player deliberately swims upward.
      if(!sea.walking||down<-.12){
        vx=(sx*forward-sz*right)*scale;
        vz=(sz*forward+sx*right)*scale;
        sea.downSpeed=down*scale;
      }
    }
    steer(vx,vz,(sea?.sub?42:sea?.cat?30:wishMag>.01?13:6)*dt);
    if(wishMag>.05&&Math.hypot(vx,vz)>.01)P.yaw=dampAngle(P.yaw,Math.atan2(vx,vz),6,dt);
    const floor = groundMove(dt,v.x,v.z);
    // A shore can end at a retaining wall. Keep falling off a drop
    // instead of planting the feet on the lower bank in one frame.
    if (p.y - floor > S.movedD * 1.6 + .42 && !G.sys.real.oceanAt(p.x,p.z)) {
      leaveGround(); return;
    }
    p.y = floor;
    v.y=0; P.fallStart=p.y; S.jumpBufT=0;
    if(P.ride||!G.sys.real.oceanAt(p.x,p.z)||onDeck(p.x,p.z,p.y)){
      setBase('ground');P.grounded=true;S.graceT=.4;
    }
    return;
  }
  spend((fast ? C.COST_SWIM_FAST : C.COST_SWIM * (wishMag > 0.1 ? 1 : 0.35)) * dt);
  if (P.stamina <= 0 && !S.dead) { drown(); return; }
  const sp = (fast ? C.SWIM_FAST_SPEED : C.SWIM_SPEED) * S.moveMul * wishMag;
  steer(wishX * sp, wishZ * sp, (wishMag > 0.01 ? 13 : 6) * dt);
  if (wishMag > 0.05) P.yaw = dampAngle(P.yaw, Math.atan2(wishX, wishZ), 6, dt);
  resolveXZ(p.x + (v.x + S.knockX) * dt, p.z + (v.z + S.knockZ) * dt);
  const gh = floorOf(_mv.x, _mv.z, p.y);
  p.x = _mv.x; p.z = _mv.z;
  v.y = 0;
  if (-gh < C.SWIM_DEPTH - 0.12) {                        // feet find the bottom: wade out
    p.y = gh;
    P.grounded = true; S.graceT = Math.max(S.graceT, 0.4);
    setBase('ground');
  } else p.y = damp(p.y, FLOAT_Y, 8, dt);
}

function stepAction(dt, act) {
  const a = P.action, p = P.pos, v = P.vel;
  if (!a) { setBase('ground'); return; }
  const t0 = a.t;
  a.t += dt;
  const t = a.t;
  bufferCombat(act);                                      // presses made too early are served once the action allows it
  if (S.faceYaw !== null) P.yaw = dampAngle(P.yaw, S.faceYaw, 26, dt);
  // scripted motion along the facing (collision checked, never over a ledge)
  let mvx = 0, mvz = 0;
  S.hop = 0;
  const m = a.motion;
  if (m && m.t1 > m.t0) {
    const seg = Math.min(t, m.t1) - Math.max(t0, m.t0);
    if (seg > 0) {
      const sp = ((m.dist || 0) / (m.t1 - m.t0)) * (seg / dt);
      mvx = Math.sin(P.yaw) * sp; mvz = Math.cos(P.yaw) * sp;
    }
    if (m.hop) S.hop = m.hop * Math.sin(PI * clamp01((t - m.t0) / (m.t1 - m.t0)));
  }
  v.x = mvx; v.z = mvz; v.y = 0;
  const tx = mvx + S.knockX, tz = mvz + S.knockZ;
  if (tx !== 0 || tz !== 0) {
    if (floorOf(p.x + tx * dt, p.z + tz * dt, p.y) > p.y - 1.4) {
      const gh = groundMove(dt, tx, tz);
      if (deepIslandWater(gh)) { enterSwim(true); return; }
      p.y = gh;
    }
  } else p.y = floorOf(p.x, p.z, p.y);
  if (t >= a.dur) { P.action = null; S.hop = 0; setBase('ground'); return; }
  const light = a.kind === 'normal' || a.kind === 'charged';
  if (act.dash && (light || t >= a.cancel) && tryDash()) return;          // dodge-cancel
  if (t < a.cancel) return;
  if (S.bufT > 0 && S.bufKind) {
    const k = S.bufKind;
    S.bufKind = null;
    if (tryStart(k)) return;
  }
  if (act.attackHeld && act.attackHeldT >= C.CHARGE_HOLD && !S.chargeUsed) { S.chargeUsed = true; if (tryStart('charged')) return; }
  if (S.jumpBufT > 0) { P.action = null; doJump(); return; }
  if (wishMag > 0.35) { P.action = null; S.hop = 0; setBase('ground'); }
}

/** Per-frame controller. `dt` is already scaled by hit-stop. */
export function update(dt) {
  if (!S.ready || !(dt > 0)) return;
  let h = ensureActive();
  if (!h) return;
  if(G.mode==='play'&&P.crashSpeed){
    const speed=P.crashSpeed;P.crashSpeed=0;
    roadHealth.hit(speed);
    if(G.mode==='dead'||P.state==='dead')return;
  }
  roadHealth.tick(dt);
  const mode = G.mode, p = P.pos, v = P.vel;
  if (!Number.isFinite(p.x + p.y + p.z) || p.y < -60) { v.x = v.y = v.z = 0; teleport(P.safeX, P.safeZ); }
  const x0 = p.x, z0 = p.z, yaw0 = P.yaw;

  // --- stats and statuses that shape movement this frame
  let moveMul = 1;
  S.costMul = 1;
  if (G.party.heroes[P.heroId]) { const st = heroStats(P.heroId); moveMul = st.moveSpd; S.costMul = 1 - st.staminaSave; }
  moveMul *= (1 - statusPower('chill')) * (1 - statusPower('snare'));
  S.moveMul = clamp(moveMul * (P.carryMul || 1) * (P.rideMul || 1), 0.2, 3);  // P.carryMul: slower with a heavy load (carry/, TEAMS.md); P.rideMul: on a Cat Horse (mount/)
  S.snared = hasStatus('snare');

  // --- timers
  if (P.switchCdT > 0) P.switchCdT = Math.max(0, P.switchCdT - dt);
  if (P.dashCdT > 0) P.dashCdT = Math.max(0, P.dashCdT - dt);
  if (P.iframeT > 0) P.iframeT = Math.max(0, P.iframeT - dt);
  if (P.hitstunT > 0) P.hitstunT = Math.max(0, P.hitstunT - dt);
  if (P.staminaLockT > 0) P.staminaLockT = Math.max(0, P.staminaLockT - dt);
  S.coyoteT -= dt; S.jumpBufT -= dt; S.bufT -= dt; S.climbCdT -= dt; S.glideCdT -= dt; S.graceT -= dt;
  S.landLockT -= dt; S.landAnimT -= dt; S.baseT += dt; S.rollT -= dt;
  const kf = Math.exp(-5.5 * dt);
  S.knockX *= kf; S.knockZ *= kf;
  if (Math.abs(S.knockX) + Math.abs(S.knockZ) < 0.05) { S.knockX = 0; S.knockZ = 0; }

  // --- dead / hit-stun overlays
  const dead = mode === 'dead' || !heroAlive();
  if (dead !== S.dead) {
    S.dead = dead;
    if (dead) {
      dropAction(true);
      if (S.base !== 'ground' && S.base !== 'air' && S.base !== 'swim') setBase(P.grounded ? 'ground' : 'air');
      setAnim(h, 'death', { restart: true }); setFace(h, 'hurt'); h.moodT = 0;
    } else { setFace(h, 'neutral'); setAnim(h, 'idle', { restart: true }); }
  }
  if (S.tumble) {
    const pose = S.tumble, t = pose.time += dt / (.48 + .52 * pose.strength);
    if(pose.tackle){
      if(dead||pose.tackle.time>=tackleDuration)S.tumble=null;
      else {
        P.yaw=pose.tackle.yaw+PI;
        Object.assign(pose,fallPose(pose.tackle,h.k));
      }
    }else if (dead || !P.grounded || P.deck || P.ride || P.seat || !G.sys.real || t >= .94) S.tumble = null;
    else {
      // Feet pop off the road, the back lands, then a much smaller second
      // bounce before springing upright. Only the art leaves the ground.
      const down = smoothstep(.025, .34, t) * (1 - smoothstep(.56, .86, t));
      const arc = Math.sin(PI * clamp01(t / .34));
      const bounce = Math.sin(PI * clamp01((t - .34) / .17));
      const spring = Math.sin(PI * clamp01((t - .78) / .16));
      pose.pitch = pose.strength * (-1.48 * down + .14 * spring);
      pose.roll = pose.strength * pose.side * (.32 * arc - .14 * bounce);
      pose.lift = pose.strength * (.24 * down + .52 * arc + .12 * bounce + .07 * spring);
      if(pose.speed)carBounce(pose);

    }
  }
  const stunned = !dead && (P.hitstunT > 0 || !!S.tumble);
  if (stunned !== S.stunned) {
    S.stunned = stunned;
    if (stunned) {
      dropAction(true);
      if (S.base !== 'ground' && S.base !== 'air' && S.base !== 'swim') { setBase(P.grounded ? 'ground' : 'air'); S.climbCdT = 0.4; S.glideCdT = 0.4; S.jumped = false; }
    }
  }
  const free = mode === 'play' && !dead && !stunned;
  const act = free ? G.intent : NO_INTENT;
  readWish(act);
  if (act.jump) S.jumpBufT = JUMP_BUFFER;
  if (!act.attackHeld) S.chargeUsed = false;
  if (act.switchTo) { switchTo(act.switchTo - 1, false); h = S.active; }

  // --- sitting or lying down: any wish to move, jump or fight gets the hero up
  const seat = P.seat;
  // Moving chairs own their passenger until a grounded unloading point.
  if (seat && !seat.skiLift) {
    seat.t += dt;
    if (!free || S.base !== 'ground' || (seat.t > 0.35 && (wishMag > 0.3 || act.jump || act.dash || act.attack || act.skill || act.ult))) {
      S.jumpBufT = 0;
      if (seat.bench) leaveBench();
      else if (G.sys.home && G.sys.home.part('decor')) G.sys.home.part('decor').stand(S.base === 'ground');
      P.seat = null;
    }
  }

  // Boarding a grounded space mount starts the normal flight controller.
  // Restoring an airborne save never starts a new launch.
  if(free&&P.ride?.takingOff&&P.grounded&&!P.deck&&!P.seat){
    startGlide();
    P.airTime=0;P.grounded=false;S.coyoteT=0;S.hop=S.hopVis=0;
    v.x=v.z=0;v.y=1.5;
  }
  // --- physics
  if(P.deck?.windowSeat&&(P.deck.cabin||P.deck.bus||P.deck.localRail)&&act.jump&&G.mode==='play'){
    P.deck.view=((P.deck.view||0)+1)%(P.deck.caltrain?5:4);
    S.jumpBufT=0;
  }
  if (P.deck?.car && act.jump) {
    P.deck.dismount();
    doJump();
  }
  if (P.deck) { const q = P.deck; p.x = q.x; p.y = q.y; p.z = q.z; v.x = v.y = v.z = 0; P.yaw = q.yaw; S.jumpBufT = 0; P.fallStart = p.y; if (S.base !== 'ground') { dropAction(true); setBase('ground'); } }   // aboard a skiff (sea/)
  else if (P.climb && P.climb.step(dt, act, S, wishX, wishZ, wishMag)) { /* over a wall: climb/ */ }
  else if (P.seat?.bench) {
    const u = smoothstep(0, .24, seat.t);
    p.x = lerp(seat.back.x, seat.x, u); p.y = lerp(seat.back.y, seat.y, u); p.z = lerp(seat.back.z, seat.z, u);
    P.sprinting = false; v.x = v.y = v.z = 0; P.yaw = dampAngle(P.yaw, seat.yaw, 12, dt);
  } else if (P.seat) { p.x = seat.x; p.y = seat.y; p.z = seat.z; v.x = v.y = v.z = 0; P.yaw = dampAngle(P.yaw, seat.yaw, 12, dt); } else switch (S.base) {
    case 'ground': stepGround(dt, act); break;
    case 'air': case 'plunge': stepAir(dt, act); break;
    case 'glide': stepGlide(dt, act); break;
    case 'climb': stepClimb(dt, act); break;
    case 'swim': stepSwim(dt, act); break;
    case 'dash': stepDash(dt, act); break;
    case 'action': stepAction(dt, act); break;
    default: setBase('ground');
  }
  h = S.active;                                           // (drowning teleports, switching swaps models)
  P.grounded = S.base === 'ground' || S.base === 'dash' || S.base === 'action';
  if (mode === 'dialogue' && S.base === 'ground' && G.cam.focus) {
    P.yaw = dampAngle(P.yaw, yawTo(p.x, p.z, G.cam.focus.x, G.cam.focus.z), 6, dt);   // turn to whoever is talking
  }

  // --- bookkeeping others read
  const sp = P.seat?.bench ? 0 : Math.hypot(p.x - x0, p.z - z0) / dt;
  P.speed = P.ride?.space&&S.base==='glide'?Math.hypot(v.x,v.y,v.z):
    sp < (P.ride?.car?70:40) ? damp(P.speed, sp, 25, dt) : 0;      // teleports do not count as speed
  P.moving = P.speed > 0.3;
  if (S.base !== 'ground' && S.base !== 'swim') P.sprinting = false;

  // --- stamina
  const busy = S.base === 'climb' || S.base === 'glide' || S.base === 'swim' || S.base === 'dash' || (P.sprinting && (!G.sys.real || P.speed > .25));
  if (!busy && P.staminaLockT <= 0 && P.stamina < P.maxStamina) {
    P.stamina = Math.min(P.maxStamina, P.stamina + C.STAMINA_REGEN * (hasStatus('soaked') ? 0.5 : 1) * dt);
  }
  if (P.stamina <= 0.001) {
    P.stamina = 0; S.exhausted = true;
    if (!S.emptySent) { S.emptySent = true; emit('stamina:empty', EV_NONE); }
  } else {
    if (P.stamina > 8) S.emptySent = false;
    if (S.exhausted && P.stamina >= Math.min(22, P.maxStamina * 0.22)) S.exhausted = false;
  }

  // --- slow housekeeping: safe spot, max stamina, background model builds
  S.safeT -= dt;
  if (S.safeT <= 0) {
    S.safeT = 0.4;
    const ms = maxStamina();
    if (ms !== P.maxStamina) { P.stamina = clamp(P.stamina + Math.max(0, ms - P.maxStamina), 0, ms); P.maxStamina = ms; }
    if (S.base === 'ground' && !P.seat && !S.dead && !(G.combat && G.combat.inCombat) && heightAt(p.x, p.z) > 0.15 && !onDeck(p.x, p.z, p.y) &&
        slopeAt(p.x, p.z) < C.MAX_WALK_SLOPE * 0.85) { P.safeX = p.x; P.safeZ = p.z; }
  }
  S.prebuildT -= dt;
  if (S.prebuildT <= 0 && mode === 'play' && S.base === 'ground' && !P.moving) {
    S.prebuildT = 1.5;                                    // build the other party members while standing still, one at a time
    const mem = G.party.members;
    for (let i = 0; i < mem.length; i++) if (!S.models[mem[i]] && HEROES[mem[i]]) { getModel(mem[i]); break; }
  }

  // --- weapon in hand while fighting, on the back after a while
  if (S.base === 'action' || (G.combat && G.combat.inCombat)) { S.stowT = STOW_DELAY; if (h && h.stowed && S.base === 'ground' && mode === 'play' && !h.heldArms) setStowed(h, false); }   // drawn as soon as a fight starts
  else if (S.stowT > 0) { S.stowT -= dt; if (S.stowT <= 0) setStowed(h, true); }

  // --- animation + model
  let name = null, sp01 = 0;
  if (S.dead) name = 'death';
  else if (S.stunned && S.tumble?.anim) name = S.tumble.anim;
  else {
    switch (S.base) {
      case 'ground':
        if (S.rollT > 0) name = 'roll';
        else if (P.riseT > 0) { P.riseT -= dt; name = 'rise'; } else if (P.helping && G.sys.net && G.sys.net.live) name = 'help';
        else if (S.landAnimT > 0) name = 'land';
        else if (P.speed > 0.5) {
          name = P.sprinting && P.speed > C.WALK_SPEED * 1.05 ? 'sprint' : P.speed > 3.0 ? 'run' : 'walk';
          sp01 = P.speed / C.SPRINT_SPEED;
        } else name = mode === 'dialogue' && G.dialogue.active && G.dialogue.speaker === P.heroId ? 'talk' : 'idle';
        break;
      case 'air': name = S.launched && v.y > 0 ? 'launch' : !S.sliding && S.jumped && v.y > 1.5 ? 'jump' : 'fall'; break;
      case 'plunge': name = 'plunge'; break;
      case 'glide': name = 'glide'; break;
      case 'climb': name = 'climb'; sp01 = Math.min(1.6, (S.climbSpeed / C.CLIMB_SPEED) * 0.6); break;
      case 'swim': {
        const sea=G.sys.real?.underwater;
        if(sea?.walking){
          name=P.speed>.12?'walk':'idle';
          sp01=P.speed/C.SPRINT_SPEED;
        }else{
          name=sea?.cat?'ride':S.shoreLift > .04 && S.baseT < .16 ? 'jump' : 'swim';
          sp01=P.speed/C.SWIM_FAST_SPEED;
        }
        break;
      }
      // Keep the current footfall through the burst. The dash moves
      // faster than a run, but the legs should stay at running cadence.
      case 'dash': name = 'sprint'; sp01 = 1; break;
      default: break;                                     // 'action': the attack animation is already playing
    }
  }
  if(P.rocketExit!=null){
    if(P.ride||S.dead||S.stunned||P.rocketExit>=1)P.rocketExit=null;
    else{
      P.rocketExit=Math.min(1,P.rocketExit+dt/.96);
    }
  }
  if (P.ride && name) name = P.ride.rocket?'sit':'ride';                                        // on a Cat Horse (mount/)
  else if (P.deck && name && name !== 'death') name = P.deck.tourPose || (P.deck.windowSeat ? 'sit' : P.deck.cabin || P.deck.bus ? (P.deck.walking ? 'walk' : 'idle') : P.deck.local && (P.deck.car || P.deck.elevator) ? 'idle' : 'sit');
  else if (P.seat && (name === 'idle' || name === 'walk' || name === 'run' || name === 'land')) name = P.seat.bed ? 'rest' : 'sit';
  if (name === 'idle' && G.sys.net && G.sys.net.posing) name = null;   // a gesture for friends (src/net/)
  if (G.sys.real?.ski?.riding && P.grounded && ['idle','walk','run','sprint'].includes(name)) name='ski';
  h.onStrap=!!(P.grounded&&G.sys.real?.balance?.riding);
  if(h.onStrap&&name==='run')name='walk';
  if (P.climb) name = P.climb.late(S, name);
  if (name) setAnim(h, name);
  const yr = angleDelta(yaw0, P.yaw) / dt;
  S.yawRate = damp(S.yawRate, clamp(yr, -12, 12), 10, dt);
  S.hopVis = damp(S.hopVis, S.hop, 28, dt);
  const run = S.base === 'ground' ? clamp01(P.speed / C.SPRINT_SPEED) : 0;
  S.bank = damp(S.bank, clamp(-S.yawRate * 0.045 * run, -0.3, 0.3), 8, dt);
  S.mvAcc = damp(S.mvAcc || 0, run > 0 ? (P.speed - (S.mvSp0 ?? P.speed)) / dt : 0, 6, dt); S.mvSp0 = P.speed;   // lean into runs (src/move/)
  S.tilt = damp(S.tilt, S.base === 'climb' ? P.climb && P.climb.on ? 0 : clamp(HALF_PI - slopeAt(p.x, p.z), 0, 0.75) * 0.9 : runLean(run, S.mvAcc), 10, dt);
  // In the shallows place the rig on the inferred or surveyed bottom.
  // Keep the same surface controller as swimming, including deck support.
  const wade=S.base==='ground'&&P.grounded&&!P.ride&&!P.deck&&!P.seat?
    G.sys.real?.wadingDepth?.(p.x,p.z,p.y)||0:0;
  const floatOffset=wade?-Math.min(wade,-FLOAT_Y):S.base!=='swim'||G.sys.real?.underwater?.walking?0:G.sys.real?
    FLOAT_Y + G.sys.real.waveAt(p.x,p.z) : Math.sin(G.time.now * 2.1)*.035;
  // Match the descent to the swim crossfade. Only the rig leaves the ground,
  // so steering, dive input and the camera remain live throughout the arc.
  const push = S.shoreLift > .04;
  const settle = S.base === 'swim' ? .25 : .2;
  const start = push ? .16 : 0;
  S.waterY = lerp(S.waterFrom, floatOffset, smoothstep(start, start + settle, S.baseT));
  if (push) {
    const t = clamp01(S.baseT / .32);
    S.waterY += S.shoreLift * 16 * t * t * (1 - t) * (1 - t);
  }
  h.root.position.set(p.x,p.y+S.hopVis+S.waterY,p.z);
  h.root.rotation.set(0,P.yaw,0);
  h.rig.rotation.set(S.tilt, 0, S.bank);
  if (S.tumble) {
    h.rig.rotation.set(S.tumble.pitch, 0, S.tumble.roll);
    h.root.position.y += S.tumble.lift;
    if(S.tumble.shift){
      h.root.position.x+=S.tumble.shift*Math.sin(P.yaw);
      h.root.position.z+=S.tumble.shift*Math.cos(P.yaw);
    }
  }
  h.motion.fwd = v.x * Math.sin(P.yaw) + v.z * Math.cos(P.yaw);
  h.motion.up = v.y;
  h.motion.turn = S.yawRate;
  h.tackleMotion=S.tumble?.tackle;
  try { updateHumanoid(h, dt, sp01); } finally { h.tackleMotion=null; }
  if(mode==='play')G.sys.matchAction?.pose(h,dt);
  P.ride?.seatPilot?.(h.root);
  if (h.stepped && S.base === 'ground' && P.speed > 0.5) {
    const deck=onDeck(p.x,p.z,p.y);
    const water=!deck&&!P.ride&&!P.seat&&!P.deck&&G.sys.real?.waterContact?.(p.x,p.z,p.y);
    EV_STEP.surface=deck?'stone':water?'water':surfaceAt(p.x,p.z);
    EV_STEP.sprint=P.sprinting;
    EV_STEP.x=p.x;EV_STEP.y=water?.surface??p.y;EV_STEP.z=p.z;
    EV_STEP.waterDepth=water?.depth??0;
    emit('player:footstep', EV_STEP);
  }
  refreshLabel();
}

// ---- public controller API ---------------------------------------------------------------------
/** Put the hero on the ground at (x,z): zero velocity, camera snapped behind, emits 'player:teleport'. */
export function teleport(x, z, yaw, indoorLanding, savedFeet) {
  S.resumeUntil = 0;
  P.rocketExit=null;
  S.tumble = null;
  P.seat = null;
  const lim = C.WORLD_HALF - 3;
  x = Number.isFinite(x) ? x : WORLD.spawn.x;
  z = Number.isFinite(z) ? z : WORLD.spawn.z;
  if (TERRAIN.far) { TERRAIN.far.keep(x, z, _mv); x = _mv.x; z = _mv.z; } else { x = clamp(x, -lim, lim); z = clamp(z, -lim, lim); }
  dropAction(true);
  const indoors = Number.isFinite(indoorLanding?.floorY);
  const p = P.pos, v = P.vel;
  const restoring = !indoors && G.sys.real && Number.isFinite(savedFeet) && savedFeet > -60 && savedFeet < 12000;
  // Multi-storey contacts select the surface using the hero's current feet.
  if (restoring) p.y = savedFeet;
  const floor = indoors ? indoorLanding.floorY : restoring ? floorOf(x, z, savedFeet) : heightAt(x, z);
  const gh = restoring ? Math.max(savedFeet, floor) : floor, deep = !indoors && deepIslandWater(gh);
  if (restoring && !deep && gh > floor + .04) S.resumeUntil = performance.now() + 10000;
  p.x = x; p.z = z; p.y = deep ? FLOAT_Y : gh;
  v.x = 0; v.y = 0; v.z = 0;
  if (Number.isFinite(yaw)) { P.yaw = yaw; G.cam.yaw = yaw; }
  S.vehicleDrop=false;
  P.grounded = !deep; P.airTime = 0; P.fallStart = p.y; P.speed = 0; P.moving = false; P.sprinting = false;
  if (!deep) { P.safeX = x; P.safeZ = z; }
  S.knockX = 0; S.knockZ = 0; S.sliding = false; S.jumped = false; S.hop = 0; S.hopVis = 0;
  S.landLockT = 0; S.landAnimT = 0; S.rollT = 0; S.coyoteT = 0; S.jumpBufT = 0; S.graceT = 0.6; S.pushT = 0;
  S.waterY = S.waterFrom = S.shoreLift = 0;
  setBase(deep ? 'swim' : 'ground');
  if (S.active) placeModel(S.active);
  CAM.snap = true;
  refreshLabel();
  EV_TP.x = p.x; EV_TP.y = p.y; EV_TP.z = p.z;
  if(!indoors) emit('player:teleport', EV_TP);
}

/** Resume powered World flight after teleport and any required remount. */
export function resumeFlight(altitude) {
  // The district teleport initializes the surface underneath the aircraft.
  // A sea below the player does not mean they have entered the water.
  const returning=!!G.sys.space&&!!P.ride?.space;
  if (G.mode !== 'play' || !G.sys.real || !S.ready || !heroAlive() || S.dead || S.stunned ||
      (!returning&&!P.grounded) || P.deck || P.seat || P.climb?.on || P.action || !canFly() ||
      !Number.isFinite(altitude) || altitude <= 0 || altitude > 20000) return false;
  const p = P.pos, floor = G.sys.real.footHeight(p.x, p.z);
  if (!Number.isFinite(floor)) return false;
  if(P.ride?.space)P.ride.takingOff=false;
  // Enter the same controller state as takeoff before raising the hero.
  // Clear velocity and fall history so the first frame is already hovering.
  startGlide();
  P.grounded = false;
  P.vel.x = P.vel.y = P.vel.z = 0;
  P.airTime = returning?1:0;
  p.y = P.fallStart = (returning?Math.max(0,floor):floor) + altitude;
  if (S.active) placeModel(S.active);
  CAM.snap = true;
  refreshLabel();
  return true;
}

/** Switch to party slot `index` (0..3). `forced` skips the cooldown / iframe checks (hero down). */
export function switchTo(index, forced) {
  const party = G.party;
  if (!party || !Number.isInteger(index) || index < 0 || index >= party.members.length) return false;
  const id = party.members[index];
  if (!id || id === P.heroId) return false;
  const hero = party.heroes[id];
  if (!hero || !(hero.hp > 0)) return false;
  if (!forced) {
    if (P.switchCdT > 0) return false;
    const a = P.action;
    if (a && a.iframes && a.t >= a.iframes[0] && a.t <= a.iframes[1]) return false;
  }
  const from = P.heroId;
  P.action = null; S.hop = 0; S.bufKind = null;
  const c = G.sys.combat;
  if (c && c.cancelAction) { try { c.cancelAction(); } catch (err) { /* ignore */ } }
  if (S.base === 'action') setBase('ground');
  party.active = index;
  P.heroId = id;
  P.switchCdT = C.SWITCH_CD;
  if (S.scene) showHero(id);
  EV_SWITCH.from = from; EV_SWITCH.to = id; EV_SWITCH.index = index; EV_SWITCH.forced = !!forced;
  emit('party:switch', EV_SWITCH);
  return true;
}

/** Horizontal shove (unit direction, m/s). Ignored during dodge / skill invulnerability. */
export function knockback(dirX, dirZ, speed) {
  if (!(speed > 0) || !Number.isFinite(dirX) || !Number.isFinite(dirZ)) return;
  // A hit sets its own post-hit iframes (and hit-stun) right before calling this, so "ignored while iframes"
  // can only mean invulnerability that did NOT come from that hit: dashes and skill windows never carry hit-stun.
  if (P.iframeT > 0 && !(P.hitstunT > 0)) return;
  const l = Math.hypot(dirX, dirZ);
  if (l < 1e-5) return;
  S.knockX += (dirX / l) * speed; S.knockZ += (dirZ / l) * speed;
  const m = Math.hypot(S.knockX, S.knockZ);
  if (m > 16) { S.knockX *= 16 / m; S.knockZ *= 16 / m; }
}

// Traffic is a short slapstick interruption, independent of combat HP,
// invulnerability and status timers. Ground movement resolves the shove.
export function trafficSlide(nx, nz, depth) {
  if (!S.ready || S.dead || !P.grounded || P.deck || P.seat || !Number.isFinite(depth)) return;
  // Remove only inward velocity. Keep walking along the body, respecting
  // the same walls and steep slopes that constrain ordinary movement.
  const inward = Math.min(0, P.vel.x * nx + P.vel.z * nz);
  P.vel.x -= nx * inward; P.vel.z -= nz * inward;
  const distance = Math.min(depth, .06 + 7 * G.time.dt);
  const moved = S.movedD;
  groundMove(1, nx * distance, nz * distance);
  S.movedD = moved;
}
// Capture uses the same grounded fall and input lock as a street impact.
export function tackle(motion) {
  P.yaw=motion.yaw+PI;
  P.vel.x=P.vel.z=S.knockX=S.knockZ=0;
  S.bufKind=null;S.bufT=S.jumpBufT=0;
  S.tumble={time:0,pitch:0,roll:0,lift:0,side:1,strength:1,tackle:motion};
}
export function trafficBump(dx, dz, side, strength = 1, speed = 0) {
  if (!S.ready || S.tumble || S.dead || S.stunned || P.hitstunT > 0 || P.iframeT > 0 ||
      S.graceT > 0 || S.jumpBufT > 0 || S.base !== 'ground' || P.action || !heroAlive()) return false;
  S.tumble = { time: 0, pitch: 0, roll: 0, lift: 0, side, strength, speed };
  S.bufKind = null; S.bufT = S.jumpBufT = 0;
  P.vel.x = P.vel.z = 0;
  P.yaw = Math.atan2(-dx, -dz);
  knockback(dx, dz, 12 * strength);
  return true;
}
export function trafficPose() { return S.tumble; }

/** World position of the active hero's weapon tip (or focus). Fills and returns `out`. */
export function weaponTip(out) {
  const h = S.active, p = P.pos;
  if (!h || !h.weapon || (h.stowed && h.weapon.type !== 'focus')) {
    out.x = p.x + Math.sin(P.yaw) * 0.6; out.y = p.y + 1.1; out.z = p.z + Math.cos(P.yaw) * 0.6;
    return out;
  }
  const tip = h.weapon.tip;
  tip.updateWorldMatrix(true, false);
  const e = tip.matrixWorld.elements;
  out.x = e[12]; out.y = e[13]; out.z = e[14];
  return out;
}

// =============================================================================
// 6. CAMERA
// =============================================================================
const CAM = { tx: 0, ty: 0, tz: 0, dist: C.CAM_DIST, snap: true, titleA: 0, dlg: 0, fight: 0, lift: 0, fx: 0, fy: 0, fz: 0 };
const _look = new THREE.Vector3();

function findEnemy(id) {
  if (!id) return null;
  const es = G.sys.enemies;
  let e = null;
  if (es && es.byId) e = es.byId(id);
  else { const list = G.enemies; for (let i = 0; i < list.length; i++) if (list[i].id === id) { e = list[i]; break; } }
  return e && e.alive !== false && !e.hidden && !e.removed ? e : null;
}
/** Vertical field of view; a tall phone screen gets a wider one so the hero does not fill it. */
function baseFov() {
  const a = S.camera ? S.camera.aspect : 1.6;
  return C.CAM_FOV + (a < 1 ? (1 - a) * 28 : 0);
}
/** A great foe may roll or leap over the hero: the camera rises over its back instead of ending up inside it. */
function overFoe(cx, cy, cz) {
  const e = G.boss && G.boss.active && !G.boss.tall ? G.boss.enemy : null; if (!e || e.removed || !(e.radius > 1.5)) return cy;      // beside one as tall as a house: outside()
  const r = e.radius * 1.3, k = 1 - Math.max(0, Math.min(1, (Math.hypot(cx - e.x, cz - e.z) - r) / 2.5)); if (k <= 0) return cy;
  const top = e.y + e.height * 1.15 + 0.8; return cy >= top ? cy : cy + (top - cy) * k * k * (3 - 2 * k);
}
// Resume the same boom after atmospheric flight, including the vehicle's
// clearance. Resetting to the on-foot distance puts the lens inside the hull.
export function cameraDistance(){return CAM.dist;}
export function recenterCamera(dx,dz){
  CAM.tx+=dx;CAM.tz+=dz;
  const eye=G.three.camera.position;
  eye.x+=dx;eye.z+=dz;
}
export function resumeFlightCamera(distance,focus){
  const p=G.player;
  CAM.tx=p.pos.x;CAM.ty=p.pos.y+focus;CAM.tz=p.pos.z;
  CAM.snap=false;CAM.dist=distance;CAM.lift=CAM.dlg=0;
  CAM.buffalo=p.ride?.flight?1:0;CAM.rocket=p.ride?.rocket?1:0;
}

function writeCamera(cx, cy, cz, lx, ly, lz) {
  cy = overFoe(cx, cy, cz);
  const cam = G.cam, camera = S.camera;
  let fx = lx - cx, fy = ly - cy, fz = lz - cz;
  const fl = Math.hypot(fx, fy, fz) || 1;
  fx /= fl; fy /= fl; fz /= fl;
  // shake: random offset, decaying ~6/s
  if (cam.shake > 0.0008) {
    const a = cam.shake;
    cx += (Math.random() - 0.5) * 2 * a; cy += (Math.random() - 0.5) * 2 * a; cz += (Math.random() - 0.5) * 2 * a;
  }
  cam.x = cx; cam.y = cy; cam.z = cz; cam.fx = fx; cam.fy = fy; cam.fz = fz;
  camera.position.set(cx, cy, cz);
  _look.set(cx + fx, cy + fy, cz + fz);
  camera.lookAt(_look);
  if (Math.abs(camera.fov - cam.fov) > 0.02) { camera.fov = cam.fov; camera.updateProjectionMatrix(); }
}

// Art inspection uses the real orbit camera as its moving start/end pose.
// Track a bearing around the work instead of cutting through its middle.
let artFrame = null, artTime = 0;
function presentArt(shot, dt, cx, cy, cz, lx, ly, lz) {
  const cam = G.cam, oldFov = cam.fov;
  if (shot) artFrame = shot;
  const [fov, x, y, z, a, b, c] = artFrame;
  if (reducedLaunchMotion?.matches) artTime = shot ? 1 : 0;
  else artTime = clamp01(artTime + dt / (shot ? .83 : -.56));
  if (artTime === 0) {
    artFrame = null;
    writeCamera(cx, cy, cz, lx, ly, lz);
    return;
  }
  // A wide artwork can put the inspection camera behind the player.
  // Normal boom visibility is restored on the return to the walking camera.
  if (S.active && artTime > .23) S.active.root.visible = false;
  const t = artTime * artTime * (3 - 2 * artTime);
  const r0 = Math.hypot(cx - a, cz - c), r1 = Math.hypot(x - a, z - c);
  const start = Math.atan2(cx - a, cz - c), end = Math.atan2(x - a, z - c);
  const angle = start + angleDelta(start, end) * t;
  const r = lerp(r0, r1, t);
  const u = a + r * Math.sin(angle), w = c + r * Math.cos(angle);
  const v = lerp(cy, y, t) + Math.min(r0, r1, 14) * t * (1 - t) * .42;
  // Keep the subject in frame when the player approaches from the far side.
  const bearing = Math.atan2(lx - cx, lz - cz);
  const yaw = angle + Math.PI + angleDelta(start + Math.PI, bearing) * (1 - t);
  const pitch = lerp(Math.atan2(ly - cy, Math.hypot(lx - cx, lz - cz)), Math.atan2(b - y, r1), t);
  cam.fov = lerp(oldFov, fov, t);
  writeCamera(u, v, w, u + Math.sin(yaw), v + Math.tan(pitch), w + Math.cos(yaw));
  cam.fov = oldFov;
}

/** Third-person orbit camera (title: slow orbit over the village). Runs after everything has moved. */
export function cabinView(){
    const cam=G.cam;
    // Eye height stays inside the moving shell, including on hillsides.
    const q=P.deck;
    // Traffic finishes after player animation. Move the visible root with
    // the passenger and camera, without advancing the animation a second time.
    if(q&&(q.bus||q.cabin||q.localRail)&&S.active){
      P.yaw=q.yaw;
      placeModel(S.active);
    }
    const eye=P.pos.y+(q?.windowSeat?1.09:1.52),cp=Math.cos(cam.pitch);
    if(q?.boarding){
      const a=q.boarding.yaw,u=Math.sin(a),v=Math.cos(a);
      if(S.active)S.active.root.visible=true;
      cam.fov=baseFov()+12;
      writeCamera(P.pos.x-u*1.8+v*.27,eye+.19,P.pos.z-v*1.8-u*.27,
        P.pos.x+u*1.4,eye-.08,P.pos.z+v*1.4);
      CAM.tx=P.pos.x;CAM.ty=eye;CAM.tz=P.pos.z;CAM.dist=1.8;
      return;
    }
    if(q?.windowSeat&&q.view&&!q.inTunnel){
      const p=P.pos,angle=q.bearing??cam.yaw;
      const u=Math.sin(angle),v=Math.cos(angle);
      if(q.caltrain&&q.view===4){
        // North-up inspection view. A slight tilt keeps the camera up
        // vector well defined, independent of which way the car faces.
        if(S.active)S.active.root.visible=true;
        cam.fov=baseFov()+6;
        writeCamera(p.x,eye+53,p.z+3,p.x,eye,p.z);
        CAM.tx=p.x;CAM.ty=eye;CAM.tz=p.z;CAM.dist=.56;
        return;
      }
      const side=q.view===2,high=q.view===3;
      const back=high?(q.bus?15:19):side?-4:q.bus?12:22;
      const offset=high?(q.bus?-4:-7):side?13:4;
      // Frame the whole hull from its centre, independent of seat row.
      const cx=q.ferry||q.bus?p.x-u*q.row+v*q.across*(q.bus?-1:1):p.x;
      const cz=q.ferry||q.bus?p.z-v*q.row-u*q.across*(q.bus?-1:1):p.z;
      const range=q.ferry?(high?28:side?-9:31):back;
      const lateral=q.ferry?(high?-23:side?28:12):offset;
      const rise=q.ferry?(high?9:side?2.9:5):high?6:side?1:3;
      const dx=v*lateral-u*range,dz=-u*lateral-v*range;
      let fraction=1;
      if(!q.ferry){
        // Reuse the walking camera's wall probes. The vehicle and player
        // both refresh the camera, so share the result between passes.
        const length=Math.hypot(dx,dz,rise),now=performance.now();
        if(q.shot!==q.view||now>=q.probeAt||Math.abs(angle-q.probeYaw)>.09){
          const clear=boomClear(G.sys.world,heightAt,cx,eye,cz,dx/length,rise/length,dz/length,length);
          const next=Math.min(1,Math.max(side?.32:.5,clear/length));
          q.reach=q.shot===q.view?Math.min(next,q.reach+.085):next;
          q.shot=q.view;q.probeAt=now+75;q.probeYaw=angle;
        }
        fraction=q.reach;
      }
      const x=cx+dx*fraction,z=cz+dz*fraction;
      const y=Math.max(eye+rise*fraction,heightAt(x,z)+1.6);
      if(S.active)S.active.root.visible=true;
      cam.fov=baseFov()+(high?2:side?-6:6);
      writeCamera(x,y,z,cx+u*2,eye+(q.ferry?1:0),cz+v*2);
      CAM.tx=p.x;CAM.ty=eye;CAM.tz=p.z;CAM.dist=.56;
      return;
    }
    if(q&&!q.windowSeat){
      // Constrain the shoulder camera to the aisle on turns and on both decks.
      const p=P.pos,a=q.bearing??cam.yaw,da=cam.yaw-a;
      const u=Math.sin(a),v=Math.cos(a),sign=q.bus?1:-1;
      const limit=q.bus?(q.cameraLimit??Math.abs(q.row)+.75):q.upper?5.82:q.cameraLimit??12.1;
      const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
      const back=clamp(1.64*Math.cos(da),q.row-limit,q.row+limit);
      const across=sign*(q.across||0),mid=q.stair?across:0;
      const room=q.bus?.31:.52;
      const offset=clamp(across-1.45*Math.sin(da)+(q.bus?.22:.32),mid-room,mid+room)-across;
      const x=p.x-u*back+v*offset,z=p.z-v*back-u*offset;
      if(S.active)S.active.root.visible=true;
      cam.fov=baseFov()+14;
      const cameraY=q.bus?eye+(q.bus.type==='minibus'||q.bus.type==='doubleDecker'?.06:.2):eye+.28;
      writeCamera(x,cameraY,z,p.x+Math.sin(cam.yaw)*cp*2,eye-.04-2*Math.sin(cam.pitch),p.z+Math.cos(cam.yaw)*cp*2);
      CAM.tx=p.x;CAM.ty=eye;CAM.tz=p.z;CAM.dist=1.6;
      return;
    }
    if(S.active)S.active.root.visible=false;
    cam.fov=baseFov()+12;
    writeCamera(P.pos.x,eye,P.pos.z,P.pos.x+Math.sin(cam.yaw)*cp,eye-Math.sin(cam.pitch),P.pos.z+Math.cos(cam.yaw)*cp);
    CAM.tx=P.pos.x;CAM.ty=eye;CAM.tz=P.pos.z;CAM.dist=.56;
}
export function updateCamera(dt) {
  const camera = S.camera, cam = G.cam;
  if (!camera || !(dt > 0)) return;
  const mode = G.mode;
  cam.shake = cam.shake > 0.0008 ? cam.shake * Math.exp(-6 * dt) : 0;
  if (mode === 'title' || mode === 'boot') {
    artFrame = null; artTime = 0;
    const tc = WORLD.titleCam;
    CAM.titleA += tc.speed * dt;
    const cx = tc.x + Math.sin(CAM.titleA) * tc.radius, cz = tc.z + Math.cos(CAM.titleA) * tc.radius;
    const base = Math.max(heightAt(tc.x, tc.z), 0);
    const cy = Math.max(base + tc.height, heightAt(cx, cz) + 8);
    cam.fov = baseFov();
    CAM.snap = true;
    writeCamera(cx, cy, cz, tc.x, base + 6, tc.z);
    return;
  }
  if(P.deck?.elevator&&G.sys.real){
    const {eyeX,eyeZ,yaw}=P.deck,eyeY=P.pos.y+1.56;
    if(S.active)S.active.root.visible=false;
    cam.fov=baseFov()+9;
    writeCamera(eyeX,eyeY,eyeZ,eyeX+Math.sin(yaw),eyeY+.065,eyeZ+Math.cos(yaw));
    CAM.tx=P.pos.x;CAM.ty=eyeY;CAM.tz=P.pos.z;CAM.dist=.56;
    return;
  }
  const shot = mode === 'dialogue' && G.dialogue.id === 'world_artwork'
    ? G.sys.real?.artView?.(camera.aspect) : null;
  if (CAM.snap || !G.sys.real || (!shot && mode !== 'play')) {
    artFrame = null; artTime = 0;
  }
  const it = G.intent, p = P.pos;
  // Only backed chairs that request a stage view. Capture the approach
  // before look input and keep the adjustment on this sit alone.
  const chair = P.seat?.bench?.room?.stagePitch;
  const seatedView = Number.isFinite(chair) && mode === 'play' && G.sys.real &&
    !P.deck && !P.ride && !P.lockOn && !G.combat.inCombat && !G.boss.active && !P.shape;
  if (seatedView) P.seat.stageLift ??= clamp(chair - cam.pitch, 0, .48);
  if (mode === 'play' || mode === 'dead') {
    cam.yaw = wrapAngle(cam.yaw - it.lookX);
    const trim=P.ride?.flight ? .245:0;
    const submerged=!!G.sys.real?.underwater;
    const maxPitch=submerged?flightPitch:P.ride?.space?flightPitch-trim:C.CAM_PITCH_MAX;
    const minPitch=submerged?-flightPitch:C.CAM_PITCH_MIN;
    // Ease out of a vertical view on surfacing or landing.
    const ceiling=cam.pitch>maxPitch?damp(cam.pitch,maxPitch,5,dt):maxPitch;
    const lower=cam.pitch<minPitch?damp(cam.pitch,minPitch,5,dt):minPitch;
    cam.pitch = clamp(cam.pitch + it.lookY, lower, ceiling);
    cam.dist = clamp(cam.dist + it.zoom, C.CAM_DIST_MIN, C.CAM_DIST_MAX);
  }
  if((P.deck?.cabin||P.deck?.bus||P.deck?.localRail)&&G.sys.real)return cabinView();
  const drivingView=P.ride?.car&&mode==='play';
  const rush=drivingView&&!reducedLaunchMotion?.matches?smoothstep(4,48,P.speed):0;
  if(drivingView&&P.ride.view&&P.ride.eye){
    const r=P.ride,e=r.eye,hood=r.view===2;
    const u=Math.sin(P.yaw),v=Math.cos(P.yaw);
    const side=hood?0:e.side,forward=hood?e.front+.05:e.seat;
    const x=p.x+u*forward+v*side,z=p.z+v*forward-u*side;
    const grade=(r.grade||0)-(reducedLaunchMotion?.matches?0:r.pitch||0);
    const y=p.y+(hood?e.belt+.23:e.height)+side*r.roll+forward*Math.sin(grade);
    cam.yaw=P.yaw;
    cam.fov=(camera.aspect<1?82:70)+rush*7;
    if(S.active)S.active.root.visible=false;
    writeCamera(x,y,z,x+u,y+Math.tan(grade)-(hood?.09:.065),z+v);
    CAM.tx=p.x;CAM.ty=y;CAM.tz=p.z;CAM.snap=true;
    return;
  }
  if(drivingView&&!it.lookX&&!it.lookY){
    // Follow a fraction of the slip angle so a driver can see the exit
    // while countersteering. Keep the ordinary camera collision probes.
    const forward=P.vel.x*Math.sin(P.yaw)+P.vel.z*Math.cos(P.yaw);
    const slip=forward>3?wrapAngle(Math.atan2(P.vel.x,P.vel.z)-P.yaw):0;
    const preview=P.ride.street?.previewHeading;
    const turn=preview==null||forward<4||reducedLaunchMotion?.matches?0:wrapAngle(preview-P.yaw);
    const look=Math.abs(turn)<1.35?clamp(turn*.26,-.18,.18):0;
    const aim=P.yaw+clamp(slip*.62,-.48,.48)+clamp(P.ride.spin*.11,-.14,.14)+look;
    cam.yaw=wrapAngle(dampAngle(cam.yaw,aim,8,dt));
    cam.pitch=damp(cam.pitch,clamp(.148-.046*rush-(P.ride.grade||0)*.88,.02,.4),5,dt);
  }
  if (mode === 'dead') cam.yaw = wrapAngle(cam.yaw + 0.08 * dt);

  const traffic=G.sys.real?.aircraft;
  if(traffic?.steering){
    if(mode!=='play'||S.base!=='glide'||P.ride?.rocket||P.ride?.space)traffic.cancelEscort();
    else if(!it.lookX&&!it.lookY){
      const to=traffic.sight;
      const dx=to.x-p.x,dz=to.z-p.z;
      // Frame the jet beside the mount, with less offset on narrow screens.
      const side=Math.min(.36,.23*camera.aspect);
      cam.yaw=wrapAngle(dampAngle(cam.yaw,Math.atan2(dx,dz)-side,6,dt));
      // Offset the aircraft above the hero's head. Compensate for a mounted camera.
      const pitch=Math.atan2(p.y+1.35-to.y,Math.hypot(dx,dz))+.11-(P.ride?.flight ? .245 : 0);
      cam.pitch=damp(cam.pitch,clamp(pitch,C.CAM_PITCH_MIN,C.CAM_PITCH_MAX),6,dt);
    }
  }
  // --- lock-on: toggle, validate, ease the view towards the target
  if (mode === 'play' && it.lockOn) {
    if (P.lockOn) P.lockOn = false;
    else {
      const c = G.sys.combat;
      let e = null;
      if (c && c.pickTarget) { try { e = c.pickTarget(34); } catch (err) { e = null; } }
      if (e) { P.lockOn = true; if (e.id) P.targetId = e.id; }
    }
  }
  if (P.lockOn) {
    const e = findEnemy(P.targetId);
    if (!e || dist2(p.x, p.z, e.x, e.z) > 48) P.lockOn = false;
    else if (mode === 'play') {
      const d = angleDelta(cam.yaw, yawTo(p.x, p.z, e.x, e.z));
      const turn = clamp((Math.abs(d) - 0.15) / 0.4, 0, 1);
      const rate = 1.6 + 3.9 * turn * turn * (3 - 2 * turn);
      cam.yaw = wrapAngle(cam.yaw + d * (1 - Math.exp(-rate * dt)));
      const want = clamp(0.2 + (p.y - e.y) * 0.04, 0.02, 0.7);
      cam.pitch = damp(cam.pitch, clamp(cam.pitch, want - 0.25, want + 0.3), 3, dt);
    }
  }

  // --- follow point (chest), smoothed so steps and hops do not jolt the view
  // Frame the rider above the folded wings, easing out for the full span.
  const previousTrim=CAM.buffalo||0;
  const splash=P.state==='swim'&&!P.ride&&(CAM.rocket||previousTrim)>.001;
  const exiting=P.rocketExit!=null;
  const ease=splash?3:6;
  CAM.buffalo=damp(previousTrim,P.ride?.flight?1:0,ease,dt);
  const remaining=exiting?1-smoothstep(.06,.95,P.rocketExit):0;
  CAM.rocket=exiting?Math.min(CAM.rocket||0,remaining):damp(CAM.rocket||0,P.ride?.rocket?1:0,ease,dt);
  if(splash||exiting)cam.pitch=clamp(cam.pitch+.245*(previousTrim-CAM.buffalo),C.CAM_PITCH_MIN,flightPitch);
  const tx = p.x, ty = p.y + CAM.rocket*13 + CAM.buffalo * .51 + (P.shape ? P.shape.up : 1.35) + S.hopVis * 0.5, tz = p.z;
  // W steers through this lens. Follow the mount without translational
  // lag, even while orbital assets load. A fast frame is not a teleport.
  const flying = P.ride?.space && !P.grounded;
  if (CAM.snap || (!flying && Math.abs(tx - CAM.tx) + Math.abs(ty - CAM.ty) + Math.abs(tz - CAM.tz) > 30)) {
    CAM.tx = tx; CAM.ty = ty; CAM.tz = tz; CAM.dist = cam.dist; CAM.dlg = 0; CAM.lift = -1; CAM.snap = false;
  } else if(flying || traffic?.steering){
    CAM.tx=tx; CAM.ty=ty; CAM.tz=tz;
  } else {
    CAM.tx = damp(CAM.tx, tx, 22, dt); CAM.tz = damp(CAM.tz, tz, 22, dt);
    CAM.ty = damp(CAM.ty, ty, S.launched ? 30 : 12, dt);
  }
  CAM.fight = damp(CAM.fight, G.combat.inCombat && mode === 'play' ? 1 : 0, 1.4, dt);
  let lx = CAM.tx, ly = CAM.ty + (cam.up || 0), lz = CAM.tz, wantDist = Math.max(cam.dist, Math.min(cam.dist + CAM.fight * C.CAM_FIGHT, C.CAM_DIST_MAX)) + (P.shape ? P.shape.back : 0) + (cam.back || 0);      // back, up: room for a tall foe (worldboss/arena.js)

  const court=G.sys.courtView;
  if(court&&mode==='play'&&!P.ride){
    lx+=(court.x-lx)*court.amount;
    lz+=(court.z-lz)*court.amount;
  }
  if(drivingView){
    // Set clearance from the rear bumper, keeping the same composition
    // across body lengths. The target and arm advance together at speed.
    const lead=Math.min(1.6,P.speed*.055),portrait=Math.max(0,1-camera.aspect);
    const tall=P.ride.type===4||P.ride.type===3||P.ride.type===10;
    lx=p.x+Math.sin(cam.yaw)*lead;lz=p.z+Math.cos(cam.yaw)*lead;
    ly=CAM.ty-.13+(tall?.30:0)+lead*(P.ride.grade||0);
    const gap=3.54+(tall?.48:0)+portrait*1.65+.16*rush;
    wantDist=P.ride.length+gap+lead+Math.max(-.3,wantDist-C.CAM_DIST);
  }
  wantDist += (traffic?.steering ? 4 : 0) + CAM.rocket*37 + CAM.buffalo * (P.grounded ? 1.45 : 2.4);
  // --- dialogue: over-the-shoulder two-shot of the hero and whoever G.cam.focus points at
  const f = shot ? null : cam.focus;
  if (mode === 'dialogue' && f) {
    CAM.fx = f.x; CAM.fy = f.y; CAM.fz = f.z;
    const yawF = yawTo(p.x, p.z, f.x, f.z);
    const side = angleDelta(yawF, cam.yaw) >= 0 ? 1 : -1;
    cam.yaw = wrapAngle(dampAngle(cam.yaw, yawF + side * 0.55, 3, dt));
    cam.pitch = damp(cam.pitch, 0.14, 3, dt);
    CAM.dlg = damp(CAM.dlg, 1, 3.5, dt);
  } else CAM.dlg = damp(CAM.dlg, 0, 5, dt);
  if (CAM.dlg > 0.003) {
    const k = CAM.dlg * 0.72;                            // whoever talks is the subject, the hero's shoulder frames them
    lx = lerp(lx, CAM.fx, k); ly = lerp(ly, CAM.fy, k * 0.8); lz = lerp(lz, CAM.fz, k);
    wantDist = lerp(wantDist, clamp(2.1 + dist2(p.x, p.z, CAM.fx, CAM.fz) * 0.5, 2.7, 7), CAM.dlg);
  }

  // Frame both characters from the side without changing the user's orbit.
  const capture=S.tumble?.tackle;
  const view=capture&&frameTackle(capture,cam.yaw,cam.pitch,wantDist,ly-p.y,camera.aspect);
  const orbitYaw=view?view.yaw:cam.yaw,orbitPitch=view?view.pitch:cam.pitch;
  if(view){wantDist=view.dist;ly=p.y+view.y}
  // --- boom with terrain / obstacle collision (pulls in at once, eases back out)
  const indoor = G.sys.world?.indoorCamera;
  const oy = Math.max(ly, (indoor ? p.y : heightAt(lx, lz)) + 0.35);
  // a slope right behind the hero: look over it from higher up instead of ramming the camera into the hero's back
  const need = Math.min(wantDist, 3.6);
  let lift = 0;
  if (!indoor && orbitPitch > -0.2) for (; lift < 0.9; lift += 0.15) {
    const p = Math.min(orbitPitch + lift, 1.3), c = Math.cos(p);
    const h = raycastTerrain(lx, oy, lz, -Math.sin(orbitYaw) * c, Math.sin(p), -Math.cos(orbitYaw) * c, need + 0.6);
    if (h < 0) break;
  }
  CAM.lift = indoor || CAM.lift < 0 ? lift : damp(CAM.lift, lift, lift > CAM.lift ? 9 : 2.5, dt);
  // Ease the lens above the pad before a tall vehicle reaches the ground.
  // A ray through the hull should never pull the camera inside the engines.
  let pitch = Math.min(P.ride?.space||exiting||splash?flightPitch:1.3, orbitPitch + CAM.lift + CAM.buffalo * .245 * (1 - CAM.dlg));
  if(P.ride?.rocket||splash||exiting){
    const clear=Math.max(0,oy-Math.max(0,heightAt(p.x,p.z))-2);
    const limit=-Math.asin(Math.min(1,clear/Math.max(1,wantDist)));
    pitch=Math.max(pitch,limit);
  }
  if (seatedView && !P.lockOn && CAM.dlg < .003 && !traffic?.steering) {
    // Keep orbit responsive through both pitch limits. Resolve every
    // collision and ceiling probe on this arm, never move the lens after.
    const margin = Math.min(pitch - C.CAM_PITCH_MIN, C.CAM_PITCH_MAX - pitch);
    const lift = Math.min(P.seat.stageLift, Math.max(0, margin * .55));
    pitch += smoothstep(0, .24, P.seat.t) * lift;
  }
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const bx = -Math.sin(orbitYaw) * cp, by = sp, bz = -Math.cos(orbitYaw) * cp;       // from the follow point back to the camera
  let maxD = wantDist;
  const hit = raycastTerrain(lx, oy, lz, bx, by, bz, wantDist + 0.6);
  if (hit >= 0) maxD = Math.min(maxD, Math.max(0.6, hit - 0.45));
  maxD = Math.min(maxD, boomClear(G.sys.world, heightAt, lx, oy, lz, bx, by, bz, maxD));
  maxD = outside(lx, lz, bx, bz, maxD);
  if (indoor) maxD = G.sys.world.cameraLimit(lx, oy, lz, bx, by, bz, maxD);
  if (!indoor && G.sys.real?.stairFooting?.(p.x, p.z) && G.sys.real.stairCameraLimit)
    maxD = G.sys.real.stairCameraLimit(lx, oy, lz, bx, by, bz, maxD);
  // Probe a short way ahead while moving past a wall. Ease towards an
  // impending hit before the hard safety limit has to pull the lens in.
  // Never delay the actual collision response or move the player.
  if (G.sys.real && !indoor && !P.ride && mode === 'play' &&
      (P.grounded || P.state === 'climb') && CAM.dist > 1.1 && dt > 0) {
    const dx = clamp(P.vel.x * .14, -.85, .85), dz = clamp(P.vel.z * .14, -.85, .85);
    const dy = clamp(P.vel.y * .14, -.5, .5);
    if (dx*dx + dy*dy + dz*dz > .01) {
      const reach = Math.min(maxD, CAM.dist);
      const ahead = boomClear(G.sys.world, heightAt, lx+dx, oy+dy, lz+dz, bx, by, bz, reach);
      if (ahead < reach) maxD = Math.min(maxD, damp(CAM.dist, ahead, 14, dt));
    }
  }
  boomEase(CAM, maxD, dt);
  let cx = lx + bx * CAM.dist, cy = oy + by * CAM.dist, cz = lz + bz * CAM.dist;
  // A basement can sit below sea level. Keep the lens on the occupied floor.
  const floor = (indoor ? Math.min(p.y, heightAt(cx, cz)) : Math.max(heightAt(cx, cz), C.SEA_LEVEL)) + 0.4;
  // A high terrain sample at the tip (a ledge beside the path) must
  // shorten the arm, not send the camera vertically onto the roof.
  if (G.sys.real && !indoor && !P.ride && (P.grounded || P.state === 'climb') &&
      floor > cy + .35 && CAM.dist > .65) {
    let d = CAM.dist;
    do {
      d = Math.max(.6, d - .2);
      cx = lx + bx*d; cz = lz + bz*d; cy = oy + by*d;
    } while (d > .6 && cy < Math.max(heightAt(cx,cz), C.SEA_LEVEL) + .4);
    boomEase(CAM, d, 0);
    cy = Math.max(cy, Math.max(heightAt(cx,cz), C.SEA_LEVEL) + .4);
  } else if (cy < floor) cy = floor;

  // --- field of view: a little wider when moving fast, a little tighter in conversation
  const fast = (P.sprinting && P.moving) || S.base === 'glide' || S.base === 'dash';
  // A short collision boom is still third person. Keep the avatar, easing
  // out the lens and aiming slightly toward the shoulders in tight passages.
  const squeeze = shot || artFrame || P.ride?.car ? 0 : clamp01((1.65 - CAM.dist) / 1.05);
  // On portrait phones, leave more of the street visible ahead of the player.
  // Keep the collision-resolved lens, zoom limits, and tight-space fitting.
  const phone = mode === 'play' && !shot && !artFrame && !P.ride && !P.seat && !P.lockOn &&
    !G.combat.inCombat && !G.boss.tall && !S.launched && !G.sys.travelCamera
    ? (1-smoothstep(.54,1,camera.aspect)) * (1-squeeze) * (1-CAM.dlg) : 0;
  cam.fov = damp(cam.fov, baseFov() + (drivingView ? 5 : 0) + 12 * rush + 5 * phone + 12 * squeeze + (S.launched && !reducedLaunchMotion?.matches ? 8 * clamp01(P.vel.y / 30) : fast ? 6 : 0) - CAM.dlg * 6 + (CAM.tall > 0.01 ? 9 : 0), 5, dt);
  // The wall probe can stop almost on top of a head, particularly when
  // the follow point lags behind a corner. Measure from the resolved lens.
  const rider = P.ride && !P.ride.car && !P.ride.space;
  const root = S.active?.root.position;
  const nearBody = root && Math.hypot(cx-root.x, cz-root.z,
    cy-clamp(cy,root.y,root.y+(P.ride?.h||0)+S.active.height));
  // A wall can stop the boom at 0.6 m even when the lens is clear.
  // Hide only on actual body proximity during ordinary on-foot play.
  const onFoot = G.sys.real && mode==='play' && !P.ride && !P.seat && !P.deck &&
    !P.shape && !shot && !artFrame && !P.lockOn && !G.combat.inCombat &&
    !G.sys.travelCamera && !court && !f && (S.base==='ground'||S.base==='air');
  const margin = CAM.insideActor ? (onFoot ? .07 : .19) : 0;
  CAM.insideActor = !!(root && !shot && !artFrame && !P.ride?.space &&
    (nearBody < (onFoot ? .36 : .5) + margin || (!onFoot && CAM.dist < 0.68 + margin) ||
      (rider && nearBody < 1.18 + margin)));
  if (S.active) S.active.root.visible = !P.ride?.car && !CAM.insideActor;
  if (rider && CAM.insideActor) {
    for (const model of G.sys.mount?.flightRoots?.() || []) model.visible = false;
  }
  let targetY = oy - .14 * squeeze * cp + tallView(cx, cy, cz, lx, oy, lz, dt);
  targetY += phone * .07 * CAM.dist * Math.tan(cam.fov * PI / 360) * cp;
  // A collision can shorten the boom in one frame. Fit the on-foot
  // figure from the resolved lens, without moving it through the wall.
  if (!CAM.insideActor && squeeze > 0 && G.sys.real && S.active && mode === 'play' && !P.ride &&
      !P.deck && !P.seat && !P.shape && !G.combat.inCombat && !G.boss.tall && !G.boss.active && !P.lockOn &&
      !S.launched && !exiting && !S.tumble && !S.stunned && !S.dead && CAM.dlg < .003 &&
      Number.isFinite(S.active.height) && S.active.height >= .5 && S.active.height <= 3 &&
      Number.isFinite(camera.aspect) && camera.aspect > 0 && cp > .38 && (S.base === 'ground' || S.base === 'air')) {
    // Recenter the aim on the rendered body when lateral follow lag
    // would push it off a narrow screen. Never move the resolved lens.
    if(onFoot && root){
      const follow=smoothstep(0,.52,squeeze);
      lx=lerp(lx,root.x,follow);
      lz=lerp(lz,root.z,follow);
    }
    const range = Math.hypot(lx - cx, lz - cz);
    // Use projected depth and the rendered feet, including step smoothing
    // and vertical lag while climbing stairs. Preserve steep orbits.
    const fit = smoothstep(0, .48, squeeze) * smoothstep(.38, .72, cp);
    const depth = ((p.x - cx) * (lx - cx) + (p.z - cz) * (lz - cz)) / Math.max(.01, range);
    const feet = S.active.root.position.y - cy, height = S.active.height;
    if (range > .01 && Number.isFinite(range) && depth > 0 && Number.isFinite(depth) &&
        Number.isFinite(feet) && Number.isFinite(targetY) && Number.isFinite(cam.fov)) {
      const top = feet + height * 1.06;
      const head = Math.atan2(top, Math.max(.2, depth - Math.sign(top) * height * .08));
      const foot = Math.atan2(feet, Math.max(.2, depth + Math.sign(feet) * height * .04));
      // Match the inward snap, then let the normal FOV damping restore the
      // view. At the widest useful angle, give headroom priority over shoes.
      const span = Math.min(96, (head - foot) * 180 / PI + 8);
      cam.fov = Math.max(cam.fov, lerp(baseFov(), span, fit));
      const aim = Math.max((head + foot) / 2, head - (cam.fov / 2 - 4) * PI / 180);
      const angle = lerp(Math.atan2(targetY - cy, range), clamp(aim, -1.3, 1.3), fit);
      targetY = cy + range * Math.tan(angle);
    }
  }
  if (shot || artFrame) presentArt(shot, dt, cx, cy, cz, lx, targetY, lz);
  else {
    // Travel only moves the lens. Keep streaming, collision and the normal
    // camera boom centred on the actual destination throughout the approach.
    const flight=G.sys.travelCamera;
    // Stationary plaza photograph only. Release on the first camera or
    // movement input. Never overwrite saved distances or steer a walking player.
    if(mode==='play'&&G.sys.real?.needleOverview?.(indoor||P.ride||P.deck||P.seat||
       P.lockOn||P.moving||it.moveX||it.moveZ||it.lookX||it.lookY||it.zoom||
       G.combat.inCombat||!P.grounded)){
      if(!flight||flight.done){
        const eye=p.y+1.56;
        if(S.active)S.active.root.visible=false;
        const ordinaryFov=cam.fov;
        cam.fov=82;
        writeCamera(p.x,eye,p.z,p.x+Math.sin(cam.yaw),eye-Math.tan(cam.pitch),p.z+Math.cos(cam.yaw));
        cam.fov=ordinaryFov;
        return;
      }
    }
    if (flight && flight.world===G.sys.real && mode==='play' && !indoor && !P.ride && !P.deck) {
      const now=performance.now();
      // Streaming a new district can stall the main thread. Advance the
      // descent on camera frames so that load time cannot consume the shot.
      flight.elapsed = (flight.elapsed || 0) + Math.min(dt, 0.08);
      // Sync map arrivals to the cloud reveal even on slow frames.
      const t=flight.mapTrip ? clamp01((now-flight.start-300)/800)
                             : clamp01((flight.elapsed-0.36)/2.45);
      if (!G.sys.mapTravelLocked && !flight.skip && (P.moving || it.lookX || it.lookY || it.zoom)) flight.skip=now;
      const remaining=(1-smoothstep(0,1,t))*(flight.skip ? 1-smoothstep(0,1,(now-flight.skip)/320) : 1);
      // Open on the skyline side of the block. Tuck back over the landing
      // point before roof height, then ease into the collision-resolved boom.
      const lift=5*Math.expm1(Math.log(flight.mapTrip ? 5 : 25)*remaining);
      const offset=lift*(.035+.52*smoothstep(25,105,lift));
      const back=offset/Math.max(.5,Math.hypot(cx-lx,cz-lz));
      writeCamera(cx+(cx-lx)*back,cy+lift,cz+(cz-lz)*back,lx,targetY,lz);
      if (!remaining) flight.done=true;
    } else {
      if(flight)flight.done=true;
      writeCamera(cx, cy, cz, lx, targetY, lz);
    }
  }
}
/** With such a foe right behind the camera, the view comes closer to the hero instead of going into its body. */
function outside(lx, lz, bx, bz, dist) {
  const e = G.mode === 'play' ? G.boss.tall : null; if (!e || !e.r) return dist;
  const f = Math.hypot(bx, bz) || 1e-4, dx = e.x - lx, dz = e.z - lz, along = (dx * bx + dz * bz) / f, off = dx * dx + dz * dz - along * along, in2 = e.r * e.r - off;
  if (along <= 0 || in2 <= 0) return dist;
  return Math.min(dist, Math.max(2.2, (along - Math.sqrt(in2)) / f));
}
/** A foe as tall as a house (G.boss.tall: where it stands and h, metres): the picture is aimed higher, so its face and the hero are both in it. Where the camera
 *  stands and how it turns stay the player's; looking away from the foe brings the ordinary picture back. */
function tallView(cx, cy, cz, lx, oy, lz, dt) {
  const e = G.mode === 'play' ? G.boss.tall : null, d = Math.hypot(lx - cx, lz - cz) || 0.01, now = Math.atan2(oy - cy, d);
  let want = 0;
  if (e) {
    const half = G.cam.fov * Math.PI / 360, face = clamp((Math.cos(angleDelta(G.cam.yaw, yawTo(cx, cz, e.x, e.z))) - 0.3) / 0.5, 0, 1);
    want = clamp(Math.atan2(e.y + e.h - cy, dist2(cx, cz, e.x, e.z)) - half * 0.62 - now, 0, half * 0.66) * face;      // below the bar at the top, above the buttons
  }
  CAM.tall = damp(CAM.tall || 0, want, 2.2, dt);
  return CAM.tall < 0.002 ? 0 : d * Math.tan(clamp(now + CAM.tall, -1.4, 1.2)) - (oy - cy);
}

// =============================================================================
// 7. INIT + EVENTS
// =============================================================================
function resetController() {
  clearSkydive();
  S.tumble = null;
  S.dead = false; S.stunned = false;
  roadHealth.clear();P.crashSpeed=0;S.vehicleDrop=false;
  S.coyoteT = 0; S.jumpBufT = 0; S.jumped = false; S.fallHoldT = 0; S.holdLatch = false; S.glideCdT = 0;
  S.chargeUsed = false; S.bufKind = null; S.bufT = 0; S.faceYaw = null;
  S.exhausted = false; S.emptySent = false;
  S.knockX = 0; S.knockZ = 0; S.blocked = false; S.pushT = 0; S.climbCdT = 0; S.leapT = 0; S.climbSpeed = 0;
  S.sliding = false; S.slideStuckT = 0; S.graceT = 0.6; S.dashT = 0; S.landLockT = 0; S.landAnimT = 0; S.rollT = 0;
  S.hop = 0; S.hopVis = 0; S.stowT = 0; S.safeT = 0; S.yawRate = 0; S.bank = 0; S.tilt = 0; S.prebuildT = 3;
  P.action = null; P.vel.x = 0; P.vel.y = 0; P.vel.z = 0;
  P.moving = false; P.sprinting = false; P.speed = 0; P.airTime = 0;
  P.staminaLockT = 0; P.iframeT = 0; P.hitstunT = 0; P.switchCdT = 0; P.dashCdT = 0; P.lockOn = false;
}
/** 'game:start': throw away live state and rebuild from G (new game or loaded save). */
function onGameStart() {
  resetController();
  for (const id in S.models) { S.models[id].root.visible = false; applyWeaponTint(id); }
  S.active = null;
  const id = activeHeroId();
  P.heroId = HEROES[id] ? id : 'sorrel';
  P.maxStamina = maxStamina();
  P.stamina = clamp(Number.isFinite(P.stamina) ? P.stamina : P.maxStamina, 0, P.maxStamina);
  const p = P.pos, gh = heightAt(p.x, p.z), deep = deepIslandWater(gh);
  p.y = deep ? FLOAT_Y : gh;
  P.grounded = !deep; P.fallStart = p.y;
  S.waterY = S.waterFrom = S.shoreLift = 0;
  S.launched = false; S.base = deep ? 'swim' : 'ground'; S.baseT = 0;
  if (S.scene) {
    const h = showHero(P.heroId);
    setFace(h, 'neutral');
    setAnim(h, 'idle', { restart: true });
    setStowed(h, true);
  }
  // Discard the close-up title lens and any drag/scroll from the picker.
  G.cam.fov = baseFov();
  G.intent.lookX = G.intent.lookY = G.intent.zoom = 0;
  CAM.snap = true;
  refreshLabel();
}

export function init(ctx) {
  S.scene = (ctx && ctx.scene) || G.three.scene;
  S.camera = (ctx && ctx.camera) || G.three.camera;
  if (S.ready) return;
  S.ready = true;
  on('game:start', onGameStart);
  on('defence:parry', ({ perfect }) => {
    if (P.hum) P.hum.parryPose = { start: performance.now(), perfect, weight: 0, lift: 0 };
  });
  on('boot:ready', () => { const id = activeHeroId(); getModel(HEROES[id] ? id : 'sorrel'); });   // title screen: load the first hero's anime body before play starts
  on('equip:changed', (e) => { if (e && e.heroId) applyWeaponTint(e.heroId); else for (const id in S.models) applyWeaponTint(id); });
  on('loom:upgraded', () => {
    const ms = maxStamina();
    P.stamina = clamp(P.stamina + Math.max(0, ms - P.maxStamina), 0, ms);
    P.maxStamina = ms;
  });
  on('hero:levelup', (e) => { const h = S.active; if (h && e && e.heroId === P.heroId && !S.dead) { setFace(h, 'happy'); h.moodT = 1.6; } });
  on('quest:completed', () => { const h = S.active; if (h && !S.dead) { setFace(h, 'happy'); h.moodT = 2.0; } });
  on('mode:changed', (e) => {
    // coming back from death (respawn): stand up at once instead of waiting for the next frame's pose
    if (e && e.prev === 'dead' && S.active && heroAlive()) { S.dead = false; setFace(S.active, 'neutral'); setAnim(S.active, 'idle', { restart: true }); refreshLabel(); }
  });
}
