// =============================================================================
// Lumenreach — enemies.js
// Everything hostile: procedural cel-shaded enemy models (one rig builder per
// `def.model.kind`), part-based animation, one AI state machine per archetype,
// the telegraphed attack flow for every attack kind in data.js, camps
// (spawn / despawn / respawn / clear reports) and the two phased bosses.
// Imports only three, core, data and toon. Other modules are reached through
// G.sys.* (always guarded) and events. See CONTRACT.md §10.5.
// =============================================================================
import * as THREE from 'three';
import {
  G, C, TAU, on, emit, clamp, clamp01, lerp, damp, angleDelta, yawTo, smoothstep, easeOutCubic, easeOutBack,
  hashStr, makeRng, rand, makePool, heightAt, slopeAt, inWorld, enemyDef, enemyStats, checkCond, anyHeroAlive,
} from '../../../core.js';
import { ELEMENTS, STATUSES, CAMPS, BOSSES, TEMPLE } from '../content/data.js';
import { toonMat, glowMat, outlineTree, part, mergeGeometries, canvasTexture, softDotTexture } from '../../../rendering/toon.js';
import * as townfight from '../battles/townfight.js';
import * as lowlands from './monsters/lowlands/index.js';
import * as push from '../battles/push/index.js';
import * as bodies from '../battles/worldboss/bodies.js';
import * as drama from '../battles/worldboss/drama.js';
import * as camps from './monsters/camps.js';

const PI = Math.PI, HALF_PI = Math.PI / 2;
const sin = Math.sin, cos = Math.cos, abs = Math.abs;

// -----------------------------------------------------------------------------
// 0. MODULE STATE + GUARDED CALLS INTO OTHER MODULES
// -----------------------------------------------------------------------------
let scene = null;
let ready = false;
let nextId = 1;
const idMap = new Map();          // enemy id -> Enemy
const campRt = {};                // camp id -> runtime { camp, spots, spawned, members, dead, lastKill }
const bossRt = {};                // boss id -> runtime { def, enemy, fighting, dome }
let scanT = 0;

const _warned = {};
function warnOnce(tag, err) {
  if (_warned[tag]) return;
  _warned[tag] = true;
  console.warn('[enemies] ' + tag, err);
}

/** fx.spawn that never throws and tolerates a missing fx module. Returns the handle (0 = none). */
function fx(type, o) {
  const f = G.sys.fx;
  if (!f || !f.spawn) return 0;
  try { return f.spawn(type, o) || 0; } catch (err) { warnOnce('fx.spawn(' + type + ')', err); return 0; }
}
function fxKill(handle) {
  const f = G.sys.fx;
  if (!handle || !f || !f.kill) return;
  try { f.kill(handle); } catch (err) { warnOnce('fx.kill', err); }
}
function shake(amp, dur) {
  const f = G.sys.fx;
  if (!f || !f.shake) return;
  try { f.shake(amp, dur); } catch (err) { warnOnce('fx.shake', err); }
}

const _rc = { x: 0, z: 0, hit: false };
/** world.resolveCircle into a shared result (falls back to the input when world is not there yet). */
function resolve(x, z, r) {
  _rc.x = x; _rc.z = z; _rc.hit = false;
  const w = G.sys.world;
  if (w && w.resolveCircle) {
    try { w.resolveCircle(x, z, r, _rc); } catch (err) { warnOnce('world.resolveCircle', err); _rc.x = x; _rc.z = z; }
    if (!(_rc.x === _rc.x) || !(_rc.z === _rc.z)) { _rc.x = x; _rc.z = z; } // NaN guard
  }
  return _rc;
}

// Shared shape / option objects handed to combat.enemyAttack (read synchronously by combat).
const _shape = { type: 'circle', x: 0, z: 0, radius: 0, yaw: 0, range: 0, arc: 0, length: 0, width: 0 };
const _hitOpts = { dmg: 1, element: 'none', knock: 4, heavy: false, grounded: false };
function strikeHero(e, a, mul, knock, heavy, grounded) {
  const cb = G.sys.combat;
  try { townfight.struck(e, _shape, (a.dmg === undefined ? 1 : a.dmg) * mul, heavy); } catch (err) { warnOnce('townfight.struck', err); }
  if (!cb || !cb.enemyAttack) return false;
  _hitOpts.dmg = (a.dmg === undefined ? 1 : a.dmg) * mul;
  _hitOpts.element = a.element || 'none';
  _hitOpts.knock = knock; _hitOpts.heavy = heavy; _hitOpts.grounded = grounded;
  _hitOpts.kind = a.kind || 'melee';   // src/timing reads this: parry, dodge-only or jump (ANSWER in timing/rules.js)
  try { return !!cb.enemyAttack(e, _shape, _hitOpts); } catch (err) { warnOnce('combat.enemyAttack', err); return false; }
}
function hitCircle(e, a, x, z, radius, mul, knock, heavy, grounded) {
  _shape.type = 'circle'; _shape.x = x; _shape.z = z; _shape.radius = radius;
  return strikeHero(e, a, mul, knock, heavy, grounded);
}
function hitArc(e, a, x, z, yaw, range, arc, mul, knock, heavy) {
  _shape.type = 'arc'; _shape.x = x; _shape.z = z; _shape.yaw = yaw; _shape.range = range; _shape.arc = arc;
  return strikeHero(e, a, mul, knock, heavy, false);
}
function hitLine(e, a, x, z, yaw, length, width, mul, knock, heavy) {
  _shape.type = 'line'; _shape.x = x; _shape.z = z; _shape.yaw = yaw; _shape.length = length; _shape.width = width;
  return strikeHero(e, a, mul, knock, heavy, false);
}
function hitRing(e, a, x, z, radius, width, mul, knock) {
  _shape.type = 'ring'; _shape.x = x; _shape.z = z; _shape.radius = radius; _shape.width = width;
  return strikeHero(e, a, mul, knock, false, true);
}
function shoot(spec) {
  const cb = G.sys.combat;
  if (!cb || !cb.spawnProjectile) return null;
  try { return cb.spawnProjectile(spec); } catch (err) { warnOnce('combat.spawnProjectile', err); return null; }
}

const elemColor = (el) => (ELEMENTS[el] ? ELEMENTS[el].color : '#ff9a4a');

// =============================================================================
// 1. MODELS — procedural rigs, one builder + one animator per model kind
// =============================================================================
// A rig is { outer (= enemy.mesh: world position + yaw), root (model scale, squash, lean), p (named animated
// parts), nodes (rest transforms of every animated part), mat (the per-enemy vertex-colour toon material used for
// hit flash / frozen tint) }. Static sub-parts are merged per animated part with baked vertex colours, so a whole
// enemy is 5-12 meshes. Geometries are built once per enemy definition and shared by every instance.

const PRIM = {};
function initPrims() {
  if (PRIM.sph) return;
  PRIM.sph = new THREE.SphereGeometry(1, 22, 16);
  PRIM.sphLo = new THREE.SphereGeometry(1, 12, 9);
  PRIM.hemi = new THREE.SphereGeometry(1, 14, 6, 0, TAU, 0, HALF_PI);   // dome, open underneath
  PRIM.box = new THREE.BoxGeometry(1, 1, 1);
  PRIM.cyl = new THREE.CylinderGeometry(1, 1, 1, 10);
  PRIM.cyl6 = new THREE.CylinderGeometry(1, 1, 1, 6);
  PRIM.cone = new THREE.ConeGeometry(1, 1, 8);
  PRIM.cone4 = new THREE.CylinderGeometry(0.12, 1, 1, 7);                   // thorns and icicles: a blunt tip, no needle
  PRIM.tor = new THREE.TorusGeometry(1, 0.25, 6, 14);
  PRIM.arch = new THREE.TorusGeometry(1, 0.13, 5, 8, PI);                // half ring standing on the XZ plane
  PRIM.oct = new THREE.OctahedronGeometry(1, 0);
  PRIM.ico = new THREE.IcosahedronGeometry(1, 0);
}
/** Tapered cylinder of height 1 (template-build time only). */
const taper = (rt, rb, seg = 10) => new THREE.CylinderGeometry(rt, rb, 1, seg);
/** Clone of a geometry spun about its own Y axis first (part() applies X after Y, so pre-spin when both are needed). */
const spunY = (geo, a) => geo.clone().rotateY(a);
/** Euler (rx, rz) that turns a part's +Y axis to the unit direction (nx, ny, nz). */
const _ori = { rx: 0, rz: 0 };
function orient(nx, ny, nz) { _ori.rz = -Math.asin(clamp(nx, -1, 1)); _ori.rx = Math.atan2(nz, ny); return _ori; }

const geoCache = {};              // defId -> { partName: merged geometry }
function geoFor(defId) {
  const cache = geoCache[defId] || (geoCache[defId] = {});
  return (name, make) => cache[name] || (cache[name] = mergeGeometries(make()));
}
/** Self-lit toon material for eyes, lamps, crystals (cached + shared by toon.js). */
const glowToon = (color, k = 1) => toonMat(color, { emissive: color, emissiveIntensity: k, rim: 0 });

function mk(rig, parent, geo, mat, x, y, z) {
  const m = new THREE.Mesh(geo, mat || rig.mat);
  m.position.set(x || 0, y || 0, z || 0);
  parent.add(m);
  return m;
}
/** Soft round glow that always faces the camera (a low-poly shell shows its flat edges). scale = diameter. */
function halo(parent, color, opacity, x, y, z) {
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDotTexture(), color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function grp(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x || 0, y || 0, z || 0);
  parent.add(g);
  return g;
}
/** Register an animated node: remembers its rest transform so animators only ever add offsets. */
function reg(rig, o) {
  rig.nodes.push({ o, px: o.position.x, py: o.position.y, pz: o.position.z, rx: o.rotation.x, ry: o.rotation.y, rz: o.rotation.z,
    sx: o.scale.x, sy: o.scale.y, sz: o.scale.z });
  return o;
}
function resetPose(rig) {
  const n = rig.nodes;
  for (let i = 0; i < n.length; i++) {
    const r = n[i], o = r.o;
    o.position.set(r.px, r.py, r.pz);
    o.rotation.set(r.rx, r.ry, r.rz);
    o.scale.set(r.sx, r.sy, r.sz);
  }
}
const noLine = (m) => { m.userData.noOutline = true; return m; };

// ---- canvas-texture faces / cloth --------------------------------------------------------------------------------
const texCache = {};
function wispFaceTex(eye) {
  const key = 'wisp' + eye;
  return texCache[key] || (texCache[key] = canvasTexture(128, 96, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = eye; ctx.lineCap = 'round'; ctx.lineWidth = 7;
    // sleepy closed eyes (two little hammocks) and a tiny round mouth
    ctx.beginPath(); ctx.arc(w * 0.29, h * 0.38, 14, 0.12 * PI, 0.88 * PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(w * 0.71, h * 0.38, 14, 0.12 * PI, 0.88 * PI); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.68, 5, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,150,0.5)';
    ctx.beginPath(); ctx.ellipse(w * 0.16, h * 0.62, 11, 6, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(w * 0.84, h * 0.62, 11, 6, 0, 0, TAU); ctx.fill();
  }));
}
function puffFaceTex(eye) {
  const key = 'puff' + eye;
  return texCache[key] || (texCache[key] = canvasTexture(128, 96, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    for (const sx of [0.3, 0.7]) {
      // big worried eyes looking up
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(w * sx, h * 0.46, 15, 18, 0, 0, TAU); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = eye; ctx.stroke();
      ctx.fillStyle = eye; ctx.beginPath(); ctx.ellipse(w * sx, h * 0.39, 8, 10, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(w * sx + 3, h * 0.35, 3, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = eye; ctx.lineCap = 'round'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(w * 0.16, h * 0.2); ctx.lineTo(w * 0.38, h * 0.1); ctx.stroke();   // brows pinched upward
    ctx.beginPath(); ctx.moveTo(w * 0.84, h * 0.2); ctx.lineTo(w * 0.62, h * 0.1); ctx.stroke();
    ctx.lineWidth = 4;                                                                             // wobbly mouth
    ctx.beginPath(); ctx.moveTo(w * 0.4, h * 0.8);
    ctx.quadraticCurveTo(w * 0.45, h * 0.72, w * 0.5, h * 0.8); ctx.quadraticCurveTo(w * 0.55, h * 0.88, w * 0.6, h * 0.8); ctx.stroke();
  }));
}
function cloakTex(c, tattered) {
  const key = 'cloak' + (tattered ? 1 : 0);
  return texCache[key] || (texCache[key] = canvasTexture(64, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, c.cloak); g.addColorStop(1, tattered ? c.cloakInner : c.cloak);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // star map: dots joined by hairlines
    const rng = makeRng(tattered ? 911 : 407);
    const pts = [];
    for (let i = 0; i < 9; i++) pts.push([4 + rng() * (w - 8), 6 + rng() * (h - 26)]);
    ctx.strokeStyle = c.glass; ctx.globalAlpha = 0.55; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < 6; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
    ctx.globalAlpha = 1; ctx.fillStyle = c.trim;
    for (let i = 0; i < pts.length; i++) { ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], i % 3 === 0 ? 2.4 : 1.4, 0, TAU); ctx.fill(); }
    if (tattered) {
      // torn hem: bite triangles out of the bottom edge
      ctx.globalCompositeOperation = 'destination-out';
      for (let x = 0; x < w; x += 9) {
        const d = 10 + rng() * 22;
        ctx.beginPath(); ctx.moveTo(x - 1, h); ctx.lineTo(x + 4.5, h - d); ctx.lineTo(x + 10, h); ctx.closePath(); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
  }));
}
const faceMats = {};
function faceMat(key, tex) {
  return faceMats[key] || (faceMats[key] = toonMat('#ffffff', { map: tex, transparent: true, alphaTest: 0.08, depthWrite: false, rim: 0 }));
}

const BUILD = {};
const ANIM = {};
const OUTLINE = { zean: 0.012, gloomkin: 0.03, shellback: 0.035, wisp: 0.028, puffcap: 0.03, rimefang: 0.028, lurker: 0.03, sentinel: 0.045, bramblemaw: 0.07, noctyra: 0.04 };
const blink = (t) => ((t % 3.7) < 0.12 ? 0.12 : 1);

// ---- Gloomkin: knee-high soot imp, bent-wick horns, ceramic mask with one glowing slit eye --------------------------
function gloomProp(kind) {
  const wood = '#8a5a3c';
  switch (kind) {
    case 'coalClub': return [part(PRIM.cyl, wood, { y: 0.2, sx: 0.028, sy: 0.44, sz: 0.028 }), part(PRIM.ico, '#2b2126', { y: 0.47, s: 0.13 })];
    case 'icicleClub': return [part(PRIM.cyl, wood, { y: 0.1, sx: 0.028, sy: 0.24, sz: 0.028 }), part(PRIM.sphLo, '#e9fbff', { y: 0.22, s: 0.07 }),
      part(PRIM.cone, '#bfefff', { y: 0.45, sx: 0.1, sy: 0.5, sz: 0.1 })];
    case 'sling': return [part(PRIM.box, wood, { y: 0.14, sx: 0.022, sy: 0.28, sz: 0.022 }), part(PRIM.sphLo, '#8f8a9a', { y: 0.3, s: 0.065 })];
    case 'lampPost': return [part(PRIM.cyl, '#4a4670', { y: 0.55, sx: 0.045, sy: 1.3, sz: 0.045 }), part(PRIM.box, '#4a4670', { y: 1.12, z: 0.1, sx: 0.05, sy: 0.05, sz: 0.26 }),
      part(PRIM.box, '#3a3658', { y: 1.0, z: 0.22, sx: 0.17, sy: 0.2, sz: 0.17 }), part(PRIM.cone4, '#3a3658', { y: 1.15, z: 0.22, sx: 0.15, sy: 0.1, sz: 0.15 }),
      part(PRIM.ico, '#6b4a3a', { y: -0.12, s: 0.13 })];
    default: return [part(PRIM.cyl, wood, { y: 0.2, sx: 0.028, sy: 0.46, sz: 0.028 }), part(PRIM.box, '#5a5470', { y: 0.5, sx: 0.12, sy: 0.14, sz: 0.12 }),
      part(PRIM.cone4, '#5a5470', { y: 0.61, sx: 0.11, sy: 0.08, sz: 0.11 })];
  }
}
// Zean winds one strand at a time. The two needles pivot at the mittens.
BUILD.zean = (rig, def, c, geo) => {
  const p = rig.p, wool = '#93447e', cream = '#fff1cc', mint = '#66dfcd', ink = '#331e46';
  p.body = reg(rig, mk(rig, rig.root, geo('wool', () => {
    const L = [part(PRIM.sph, wool, { s: 0.48 })];
    const strand = new THREE.TorusGeometry(1, 0.065, 7, 32);
    for (let i = -6; i <= 6; i++) {
      const d = i * 0.06, r = Math.sqrt(0.48 ** 2 - d * d);
      L.push(part(strand, i % 2 ? '#b3568e' : '#d474a2', { s: r, x: d * 0.84, y: d * 0.54, ry: HALF_PI, rx: 0.57 }));
    }
    L.push(part(PRIM.sph, ink, { y: 0.035, z: 0.39, sx: 0.32, sy: 0.235, sz: 0.14 }),
      part(PRIM.tor, mint, { y: -0.23, rx: HALF_PI, sx: 0.405, sy: 0.405, sz: 0.31 }),
      part(PRIM.sph, cream, { y: 0.51, s: 0.135 }));
    for (const side of [-1, 1]) {
      L.push(part(PRIM.sphLo, '#ff9c94', { x: 0.206 * side, y: -0.023, z: 0.497, sx: 0.048, sy: 0.022, sz: 0.013 }));
      for (let i = 0; i < 5; i++) L.push(part(PRIM.sphLo, i % 2 ? mint : cream,
        { x: side * (0.15 + i * 0.049), y: 0.365 - i * 0.033, z: 0.32, sx: 0.021, sy: 0.047, sz: 0.025, rz: side * 0.52 }));
    }
    return L;
  }), null, 0, 0.67, 0));
  const needle = geo('needle', () => [
    part(PRIM.cyl, '#ffd284', { y: 0.074, sx: 0.018, sy: 0.68, sz: 0.018 }),
    part(PRIM.cone, cream, { y: 0.455, sx: 0.018, sy: 0.085, sz: 0.018 }),
    part(PRIM.sphLo, '#fa734e', { y: -0.27, s: 0.047 }),
    part(PRIM.sph, cream, { sx: 0.108, sy: 0.105, sz: 0.12 }),
  ]);
  for (const i of [-1, 1]) {
    p['eye' + i] = reg(rig, mk(rig, p.body, geo('eye', () => [part(PRIM.sphLo, cream, { sx: 0.04, sy: 0.065, sz: 0.022 })]), null, i * 0.13, 0.052, 0.52));
    p['paw' + i] = reg(rig, mk(rig, p.body, needle, null, i * 0.31, -0.235, 0.55 + i * 0.022));
    p['foot' + i] = reg(rig, mk(rig, rig.root, geo('foot', () => [part(PRIM.sph, wool, { sx: 0.16, sy: 0.12, sz: 0.21 })]), null, i * 0.19, 0.12, 0.035));
  }
  p.knit = reg(rig, mk(rig, p.body, geo('knit', () => Array.from({ length: 8 }, (_, i) =>
    part(PRIM.sph, i % 3 === 1 ? cream : mint, { y: -0.05 * i, sx: 0.16, sy: 0.04, sz: 0.04 }))), null, 0, -0.145, 0.566));
};
ANIM.zean = (e, rig, a) => {
  const p = rig.p, step = sin(a.ph) * a.mv, stitch = sin(a.t * 5.4), hit = a.st, wind = a.wu;
  p.body.position.y += 0.016 * sin(a.t * 2.6) + 0.075 * step * step;
  p.body.rotation.z += step * 0.09;
  p.body.rotation.x += -wind * 0.21 + hit * 0.23;
  p.knit.rotation.z += 0.12 * stitch;
  for (const i of [-1, 1]) {
    p['eye' + i].scale.y *= blink(a.t);
    const paw = p['paw' + i];
    paw.rotation.z += i * (1.03 - wind * 0.85) + stitch * 0.14;
    paw.rotation.x += hit * 1.12;
    paw.position.y += i * stitch * 0.043 + wind * 0.14;
    paw.position.z += hit * 0.23;
    p['foot' + i].position.z += i * step * 0.15;
    p['foot' + i].position.y += Math.max(0, i * cos(a.ph)) * a.mv * 0.095;
  }
};

BUILD.gloomkin = (rig, def, c, geo) => {
  const m = def.model, R = rig.root, p = rig.p;
  p.body = reg(rig, mk(rig, R, geo('body', () => {
    const L = [
      part(PRIM.sph, c.body, { y: 0.5, sx: 0.38, sy: 0.41, sz: 0.36 }),
      part(PRIM.sph, c.belly, { y: 0.4, z: 0.11, sx: 0.29, sy: 0.27, sz: 0.28 }),
      part(PRIM.cone, c.accent, { x: -0.19, y: 0.93, sx: 0.055, sy: 0.24, sz: 0.055, rz: 0.45 }),
      part(PRIM.cone, c.accent, { x: 0.19, y: 0.93, sx: 0.055, sy: 0.24, sz: 0.055, rz: -0.45 }),
      part(PRIM.sphLo, c.eye, { x: -0.25, y: 1.04, s: 0.04 }), part(PRIM.sphLo, c.eye, { x: 0.25, y: 1.04, s: 0.04 }),
      part(PRIM.sph, c.mask, { y: 0.6, z: 0.275, sx: 0.215, sy: 0.195, sz: 0.085 }),
      part(PRIM.sph, c.mask, { y: 0.45, z: 0.3, sx: 0.09, sy: 0.075, sz: 0.05 }),
    ];
    if (m.hat === 'funnel') {
      L.push(part(PRIM.cone, '#c8c2d6', { y: 1.0, sx: 0.2, sy: 0.24, sz: 0.2 }), part(PRIM.cyl, '#c8c2d6', { y: 1.17, sx: 0.035, sy: 0.12, sz: 0.035 }),
        part(PRIM.tor, c.accent, { y: 0.89, rx: HALF_PI, sx: 0.2, sy: 0.2, sz: 0.12 }));
    } else if (m.hat === 'mushroom') {
      L.push(part(PRIM.hemi, c.accent, { y: 0.86, sx: 0.31, sy: 0.2, sz: 0.31 }), part(PRIM.cyl, '#f7e6c8', { y: 0.86, sx: 0.29, sy: 0.03, sz: 0.29 }),
        part(PRIM.sphLo, '#ffb3d1', { x: 0.12, y: 1.0, z: 0.1, sx: 0.06, sy: 0.03, sz: 0.06 }), part(PRIM.sphLo, '#ffb3d1', { x: -0.14, y: 0.98, z: -0.05, sx: 0.07, sy: 0.03, sz: 0.07 }),
        part(PRIM.sphLo, '#ffb3d1', { x: 0.02, y: 1.04, z: -0.12, sx: 0.05, sy: 0.03, sz: 0.05 }));
    }
    if (m.scarf) {
      L.push(part(PRIM.tor, '#e8604a', { y: 0.36, rx: HALF_PI, sx: 0.33, sy: 0.33, sz: 0.5 }), part(PRIM.box, '#e8604a', { x: 0.2, y: 0.2, z: 0.3, sx: 0.1, sy: 0.26, sz: 0.035, rz: -0.2 }));
    }
    if (m.masks === 2) L.push(part(PRIM.sph, c.mask, { x: 0.33, y: 0.74, z: 0.08, sx: 0.15, sy: 0.14, sz: 0.06, ry: 0.9 }));
    return L;
  })));
  p.eye = noLine(mk(rig, p.body, PRIM.box, glowToon(c.eye), 0, 0.61, 0.362));
  p.eye.scale.set(0.04, 0.12, 0.02); reg(rig, p.eye);
  const armGeo = geo('arm', () => [part(PRIM.sph, c.body, { y: -0.13, sx: 0.085, sy: 0.17, sz: 0.085 }), part(PRIM.sphLo, c.belly, { y: -0.28, s: 0.078 })]);
  p.armL = mk(rig, R, armGeo, null, -0.36, 0.58, 0); p.armL.rotation.z = -0.3; reg(rig, p.armL);
  p.armR = mk(rig, R, armGeo, null, 0.36, 0.58, 0); p.armR.rotation.z = 0.3; reg(rig, p.armR);
  const legGeo = geo('leg', () => [part(PRIM.cyl, c.body, { y: -0.1, sx: 0.09, sy: 0.2, sz: 0.09 }), part(PRIM.sphLo, c.body, { y: -0.2, z: 0.04, sx: 0.1, sy: 0.06, sz: 0.14 })]);
  p.legL = reg(rig, mk(rig, R, legGeo, null, -0.16, 0.22, 0));
  p.legR = reg(rig, mk(rig, R, legGeo, null, 0.16, 0.22, 0));
  const prop = m.prop || 'lampClub';
  p.prop = mk(rig, p.armR, geo('prop', () => gloomProp(prop)), null, 0, -0.28, 0.03);
  p.prop.rotation.x = prop === 'lampPost' ? -2.2 : prop === 'sling' ? PI : 1.1;
  if (prop === 'lampClub' || prop === 'coalClub' || prop === 'lampPost') {
    p.bulb = noLine(mk(rig, p.prop, PRIM.sphLo, glowToon(prop === 'coalClub' ? '#ff6a3d' : c.eye), 0, prop === 'lampPost' ? 1.0 : prop === 'coalClub' ? 0.5 : 0.5, prop === 'lampPost' ? 0.22 : 0));
    p.bulb.scale.setScalar(prop === 'lampPost' ? 0.1 : prop === 'coalClub' ? 0.09 : 0.065); reg(rig, p.bulb);
  }
};
ANIM.gloomkin = (e, rig, a) => {
  const p = rig.p, R = rig.root, w = sin(a.ph), mv = a.mv, u = a.wu, s = a.st, k = a.kind;
  p.body.position.y += sin(a.t * 3.1) * 0.015 + abs(w) * 0.05 * mv;
  p.body.rotation.z += w * 0.13 * mv;
  p.body.rotation.x += 0.1 * mv;
  p.legL.rotation.x += w * 0.95 * mv; p.legR.rotation.x -= w * 0.95 * mv;
  p.armL.rotation.x -= w * 0.7 * mv; p.armR.rotation.x += w * 0.45 * mv;
  p.eye.scale.y *= blink(a.t);
  if (p.bulb) p.bulb.scale.multiplyScalar(1 + sin(a.t * 9) * 0.12);
  if (k === 'melee' || k === 'slam') {
    p.armR.rotation.x += -2.7 * u - 1.0 * s;
    p.body.rotation.x += -0.28 * u + 0.45 * s;
    if (k === 'slam') { p.armL.rotation.x += -2.7 * u - 1.0 * s; R.position.y += smoothstep(0.5, 1, u) * 0.35; R.scale.y *= 1 - 0.18 * s; }
  } else if (k === 'lunge') {
    const act = a.act > 0 ? 1 : 0;
    R.scale.y *= 1 - 0.22 * u;
    p.body.rotation.x += 0.25 * u + 0.6 * act + 0.3 * s;
    p.armR.rotation.x += 1.2 * u - 1.6 * act - 1.2 * s; p.armL.rotation.x += 1.0 * act;
  } else if (k === 'shoot') {
    p.armR.rotation.x += -u * 13 - 1.2 * s; p.body.rotation.x += -0.12 * u + 0.25 * s;
  } else if (k === 'summon') {
    p.armL.rotation.z -= 2.5 * u; p.armR.rotation.z += 2.5 * u; R.position.y += abs(sin(a.t * 11)) * 0.12 * u;
  }
};

// ---- Shellback: hunched tortoise-beast behind a slab of its own crystal shell ------------------------------------------
BUILD.shellback = (rig, def, c, geo) => {
  const R = rig.root, p = rig.p;
  p.body = reg(rig, mk(rig, R, geo('body', () => {
    const L = [
      part(PRIM.sph, c.body, { y: 0.82, sx: 0.62, sy: 0.55, sz: 0.55 }),
      part(PRIM.sph, c.belly, { y: 0.72, z: 0.22, sx: 0.46, sy: 0.4, sz: 0.4 }),
      part(PRIM.sph, c.shell, { y: 0.98, z: -0.2, sx: 0.66, sy: 0.6, sz: 0.56 }),
      part(PRIM.sph, c.body, { y: 1.28, z: 0.4, s: 0.25 }),
      part(PRIM.cone, c.belly, { y: 1.22, z: 0.62, sx: 0.12, sy: 0.2, sz: 0.1, rx: HALF_PI }),
      part(PRIM.cone, c.body, { y: 0.6, z: -0.72, sx: 0.13, sy: 0.3, sz: 0.13, rx: -1.9 }),
    ];
    // crystal spikes growing out of the back shell
    const sp = [[0, 1.0, -0.2], [0.34, 0.86, -0.42], [-0.34, 0.86, -0.42], [0.2, 0.66, -0.66], [-0.2, 0.66, -0.66], [0, 0.4, -0.5]];
    for (let i = 0; i < sp.length; i++) {
      const o = orient(sp[i][0], sp[i][1], sp[i][2]);
      L.push(part(PRIM.cone4, c.crystal, { x: sp[i][0] * 0.9, y: 0.98 + sp[i][1] * 0.6, z: -0.2 + sp[i][2] * 0.75, sx: 0.09, sy: 0.34 - i * 0.02, sz: 0.09, rx: o.rx, rz: o.rz }));
    }
    return L;
  })));
  for (const sx of [-1, 1]) {
    const eye = noLine(mk(rig, p.body, PRIM.sphLo, glowToon(c.eye), sx * 0.11, 1.36, 0.6));
    eye.scale.set(0.05, 0.03, 0.04);
  }
  const legGeo = geo('leg', () => [part(PRIM.cyl, c.body, { y: -0.2, sx: 0.17, sy: 0.42, sz: 0.17 }), part(PRIM.sph, c.belly, { y: -0.38, z: 0.06, sx: 0.22, sy: 0.1, sz: 0.27 })]);
  p.legL = reg(rig, mk(rig, R, legGeo, null, -0.3, 0.44, 0));
  p.legR = reg(rig, mk(rig, R, legGeo, null, 0.3, 0.44, 0));
  const armGeo = geo('arm', () => [part(PRIM.sph, c.body, { y: -0.2, sx: 0.12, sy: 0.27, sz: 0.12 }), part(PRIM.sphLo, c.belly, { y: -0.44, s: 0.1 })]);
  p.armL = mk(rig, R, armGeo, null, -0.56, 1.0, 0.15); p.armL.rotation.x = -1.15; reg(rig, p.armL);
  p.armR = mk(rig, R, armGeo, null, 0.56, 1.0, 0.15); p.armR.rotation.x = -1.15; reg(rig, p.armR);
  // the tower-shield slab: self-lit, shown only while the elemental shield holds
  const slabMat = toonMat('#ffffff', { vertexColors: true, emissive: c.shell, emissiveIntensity: 0.4 });
  p.slab = reg(rig, mk(rig, R, geo('slab', () => [
    part(PRIM.cyl6, c.shell, { rx: HALF_PI, sx: 0.62, sy: 0.14, sz: 0.82 }),
    part(PRIM.cyl6, c.crystal, { z: 0.03, rx: HALF_PI, sx: 0.42, sy: 0.14, sz: 0.58 }),
    part(PRIM.cone4, c.crystal, { y: 0.86, sx: 0.1, sy: 0.3, sz: 0.07 }),
    part(PRIM.cone4, c.crystal, { x: -0.36, y: 0.62, sx: 0.08, sy: 0.24, sz: 0.06, rz: 0.5 }),
    part(PRIM.cone4, c.crystal, { x: 0.36, y: 0.62, sx: 0.08, sy: 0.24, sz: 0.06, rz: -0.5 }),
  ]), slabMat, 0, 0.92, 0.76));
};
ANIM.shellback = (e, rig, a) => {
  const p = rig.p, R = rig.root, w = sin(a.ph), mv = a.mv, u = a.wu, s = a.st, k = a.kind;
  R.position.y += abs(w) * 0.05 * mv;
  p.body.rotation.z += w * 0.07 * mv;
  p.body.scale.y *= 1 + sin(a.t * 1.8) * 0.015;
  p.legL.rotation.x += w * 0.6 * mv; p.legR.rotation.x -= w * 0.6 * mv;
  p.slab.rotation.z += sin(a.t * 1.3) * 0.03;
  const regrow = k === 'shieldUp' && u > 0;
  p.slab.visible = (!!e.shield && e.shield.hp > 0) || regrow;
  if (regrow) { p.slab.scale.multiplyScalar(0.15 + 0.85 * u); R.scale.y *= 1 - 0.12 * u; p.slab.rotation.z += sin(a.t * 30) * 0.06; }
  if (k === 'melee') {
    p.slab.position.z += -0.28 * u + 0.75 * s; p.slab.rotation.x += -0.3 * u + 0.35 * s;
    p.body.rotation.x += -0.16 * u + 0.34 * s;
    p.armL.rotation.x += 0.5 * u - 0.5 * s; p.armR.rotation.x += 0.5 * u - 0.5 * s;
  } else if (k === 'slam') {
    R.position.y += smoothstep(0.4, 1, u) * 0.95;
    R.scale.y *= 1 - 0.25 * s; R.scale.x *= 1 + 0.12 * s; R.scale.z *= 1 + 0.12 * s;
    p.armL.rotation.x -= 1.2 * u; p.armR.rotation.x -= 1.2 * u;
  }
};

// ---- Driftwisp: a paper-lantern jellyfish with a sleepy face and rippling ribbons -------------------------------------
BUILD.wisp = (rig, def, c, geo) => {
  const R = rig.root, p = rig.p;
  p.bell = reg(rig, mk(rig, R, geo('bell', () => [
    part(PRIM.sph, c.body, { sx: 0.42, sy: 0.46, sz: 0.42 }),
    part(PRIM.cyl, c.ribbon, { y: 0.46, sx: 0.13, sy: 0.07, sz: 0.13 }),
    part(PRIM.tor, c.ribbon, { y: 0.52, sx: 0.06, sy: 0.06, sz: 0.06 }),
    part(PRIM.tor, c.ribbon, { y: -0.32, rx: HALF_PI, sx: 0.27, sy: 0.27, sz: 0.22 }),
    part(PRIM.tor, c.ribbon, { y: 0.17, rx: HALF_PI, sx: 0.385, sy: 0.385, sz: 0.06 }),
    part(PRIM.tor, c.ribbon, { y: -0.14, rx: HALF_PI, sx: 0.395, sy: 0.395, sz: 0.06 }),
  ]), null, 0, 0.58, 0));
  const face = noLine(mk(rig, p.bell, geo('face', () => [new THREE.SphereGeometry(1, 8, 6, HALF_PI - 0.75, 1.5, HALF_PI - 0.5, 1.0)]),
    faceMat('wisp' + c.eye, wispFaceTex(c.eye)), 0, 0, 0));
  face.scale.set(0.432, 0.472, 0.432);
  p.glow = halo(R, c.glow, 0.45, 0, 0.58, 0);
  p.glow.scale.setScalar(1.9); reg(rig, p.glow);
  const ribGeo = geo('rib', () => [part(PRIM.box, c.ribbon, { y: -0.17, sx: 0.075, sy: 0.34, sz: 0.02 })]);
  p.rib = []; p.rib2 = [];
  for (let i = 0; i < 4; i++) {
    const ang = i * HALF_PI + 0.78;
    const r1 = mk(rig, R, ribGeo, null, sin(ang) * 0.21, 0.3, cos(ang) * 0.21);
    r1.rotation.y = ang; r1.rotation.order = 'YXZ'; reg(rig, r1);
    const r2 = reg(rig, mk(rig, r1, ribGeo, null, 0, -0.34, 0));
    r2.scale.set(0.8, 0.9, 1);
    p.rib.push(r1); p.rib2.push(r2);
  }
};
ANIM.wisp = (e, rig, a) => {
  const p = rig.p, R = rig.root, mv = a.mv, u = a.wu, s = a.st, k = a.kind;
  R.position.y += sin(a.t * 2.2) * 0.12;
  p.bell.scale.y *= 1 + sin(a.t * 4.4) * 0.05;
  R.rotation.x += 0.25 * mv;
  for (let i = 0; i < 4; i++) {
    p.rib[i].rotation.x += sin(a.t * 4 + i * 1.7) * 0.3 + 0.25 * mv;
    p.rib2[i].rotation.x += sin(a.t * 4 + i * 1.7 - 1.1) * 0.42 + 0.2 * mv;
  }
  p.glow.scale.multiplyScalar(1 + sin(a.t * 3) * 0.06 + 0.5 * u + 0.4 * s);
  if (k === 'shoot') { p.bell.scale.multiplyScalar(1 - 0.18 * u + 0.26 * s); R.rotation.x += -0.3 * u + 0.4 * s; }
  else if (k === 'swoop') { R.rotation.x += 0.5 * u + (a.act > 0 ? 1.0 : 0); p.bell.scale.y *= 1 + 0.2 * u; }
};

// ---- Puffcap: a fat mushroom on two stubby legs with a worried face ---------------------------------------------------
BUILD.puffcap = (rig, def, c, geo) => {
  const R = rig.root, p = rig.p;
  p.stem = reg(rig, mk(rig, R, geo('stem', () => [
    part(taper(0.22, 0.29), c.stem, { y: 0.39, sy: 0.46 }),
    part(PRIM.sph, c.stem, { y: 0.19, sx: 0.29, sy: 0.12, sz: 0.29 }),
  ])));
  noLine(mk(rig, p.stem, geo('face', () => [new THREE.CylinderGeometry(0.232, 0.292, 0.4, 8, 1, true, -0.85, 1.7)]),
    faceMat('puff' + c.eye, puffFaceTex(c.eye)), 0, 0.4, 0));
  p.cap = reg(rig, mk(rig, R, geo('cap', () => {
    const L = [part(PRIM.hemi, c.cap, { sx: 0.56, sy: 0.46, sz: 0.56 }), part(PRIM.cyl, c.stem, { y: -0.01, sx: 0.53, sy: 0.05, sz: 0.53 })];
    const sp = [[0, 1, 0, 0.13], [0.6, 0.62, 0.3, 0.1], [-0.55, 0.6, 0.4, 0.11], [0.2, 0.55, -0.7, 0.12], [-0.5, 0.5, -0.55, 0.09], [0.75, 0.35, -0.35, 0.08]];
    for (const q of sp) {
      // sit each spot on the cap's surface, tilted to the surface normal
      const l = Math.hypot(q[0], q[1], q[2]), dx = q[0] / l, dy = q[1] / l, dz = q[2] / l;
      const nx = dx / 0.56, ny = dy / 0.46, nz = dz / 0.56, nl = Math.hypot(nx, ny, nz);
      orient(nx / nl, ny / nl, nz / nl);
      L.push(part(PRIM.sphLo, c.spots, { x: dx * 0.56, y: dy * 0.46, z: dz * 0.56, sx: q[3], sy: 0.03, sz: q[3], rx: _ori.rx, rz: _ori.rz }));
    }
    return L;
  }), null, 0, 0.6, 0));
  p.glow = halo(p.cap, c.glow, 0.9, 0, 0.12, 0);
  p.glow.scale.set(1.9, 1.6, 1); p.glow.visible = false;
  const legGeo = geo('leg', () => [part(PRIM.cyl, c.stem, { y: -0.08, sx: 0.07, sy: 0.16, sz: 0.07 }), part(PRIM.sphLo, c.cap, { y: -0.16, z: 0.04, sx: 0.09, sy: 0.05, sz: 0.13 })]);
  p.legL = reg(rig, mk(rig, R, legGeo, null, -0.13, 0.19, 0));
  p.legR = reg(rig, mk(rig, R, legGeo, null, 0.13, 0.19, 0));
};
ANIM.puffcap = (e, rig, a) => {
  const p = rig.p, R = rig.root, w = sin(a.ph), mv = a.mv, u = a.wu;
  R.position.y += abs(w) * 0.07 * mv;
  R.rotation.z += w * 0.1 * mv;
  p.cap.rotation.z -= w * 0.09 * mv; p.cap.position.y += sin(a.t * 2.6) * 0.012;
  p.legL.rotation.x += w * 1.1 * mv; p.legR.rotation.x -= w * 1.1 * mv;
  const fuse = a.kind === 'explode' ? u : 0;
  p.glow.visible = fuse > 0 && sin(fuse * fuse * 46) > -0.2;
  if (fuse > 0) {
    R.scale.multiplyScalar(1 + 0.4 * fuse * fuse);
    p.cap.scale.multiplyScalar(1 + 0.22 * fuse);
    R.rotation.z += sin(a.t * 42) * 0.05 * fuse;
  }
};

// ---- Rimefang: lanky fox-wolf of packed snow with an icicle mane -----------------------------------------------------
BUILD.rimefang = (rig, def, c, geo) => {
  const R = rig.root, p = rig.p;
  p.body = reg(rig, mk(rig, R, geo('body', () => {
    const L = [
      part(PRIM.sph, c.body, { sx: 0.25, sy: 0.27, sz: 0.58 }),
      part(PRIM.sph, c.body, { y: -0.02, z: 0.36, sx: 0.26, sy: 0.3, sz: 0.26 }),
      part(PRIM.sph, c.body, { z: -0.38, sx: 0.23, sy: 0.25, sz: 0.26 }),
      part(PRIM.sph, c.body, { y: 0.16, z: 0.5, sx: 0.15, sy: 0.22, sz: 0.16, rx: 0.6 }),
    ];
    for (let i = 0; i < 6; i++) L.push(part(PRIM.cone4, c.mane, { y: 0.27 - i * 0.012, z: 0.42 - i * 0.14, sx: 0.06, sy: 0.3 - i * 0.025, sz: 0.06, rx: -0.75 }));
    return L;
  }), null, 0, 0.72, 0));
  p.head = reg(rig, mk(rig, p.body, geo('head', () => [
    part(PRIM.sph, c.body, { sx: 0.19, sy: 0.18, sz: 0.2 }),
    part(PRIM.cone, c.body, { y: -0.04, z: 0.25, sx: 0.1, sy: 0.26, sz: 0.085, rx: HALF_PI }),
    part(PRIM.sphLo, c.nose, { y: -0.03, z: 0.38, s: 0.035 }),
    part(PRIM.cone4, c.body, { x: -0.11, y: 0.26, z: -0.05, sx: 0.055, sy: 0.32, sz: 0.04, rz: 0.22, rx: -0.2 }),
    part(PRIM.cone4, c.body, { x: 0.11, y: 0.26, z: -0.05, sx: 0.055, sy: 0.32, sz: 0.04, rz: -0.22, rx: -0.2 }),
    part(PRIM.cone4, c.mane, { x: -0.2, y: -0.06, z: 0.02, sx: 0.05, sy: 0.2, sz: 0.04, rz: 1.9 }),
    part(PRIM.cone4, c.mane, { x: 0.2, y: -0.06, z: 0.02, sx: 0.05, sy: 0.2, sz: 0.04, rz: -1.9 }),
  ]), null, 0, 0.3, 0.64));
  for (const sx of [-1, 1]) {
    const eye = noLine(mk(rig, p.head, PRIM.box, glowToon(c.eye), sx * 0.09, 0.04, 0.165));
    eye.scale.set(0.075, 0.022, 0.03); eye.rotation.z = sx * 0.35;
  }
  const legGeo = geo('leg', () => [part(PRIM.cyl, c.body, { y: -0.26, sx: 0.055, sy: 0.52, sz: 0.055 }), part(PRIM.sphLo, c.claws, { y: -0.52, z: 0.03, sx: 0.08, sy: 0.05, sz: 0.11 })]);
  p.legFL = reg(rig, mk(rig, R, legGeo, null, -0.15, 0.6, 0.38));
  p.legFR = reg(rig, mk(rig, R, legGeo, null, 0.15, 0.6, 0.38));
  p.legBL = reg(rig, mk(rig, R, legGeo, null, -0.15, 0.6, -0.4));
  p.legBR = reg(rig, mk(rig, R, legGeo, null, 0.15, 0.6, -0.4));
  const tailGeo = geo('tail', () => [part(PRIM.cone, c.mane, { z: -0.2, sx: 0.11, sy: 0.42, sz: 0.11, rx: -HALF_PI })]);
  p.tail = mk(rig, p.body, tailGeo, null, 0, 0.06, -0.58); p.tail.rotation.x = 0.35; reg(rig, p.tail);
  p.tail2 = mk(rig, p.tail, tailGeo, null, 0, 0, -0.36); p.tail2.scale.setScalar(0.72); reg(rig, p.tail2);
};
ANIM.rimefang = (e, rig, a) => {
  const p = rig.p, R = rig.root, mv = a.mv, u = a.wu, s = a.st, k = a.kind, act = a.act > 0 ? 1 : 0;
  const wf = sin(a.ph), wb = sin(a.ph + 2.2);
  p.legFL.rotation.x += wf * 0.9 * mv; p.legFR.rotation.x += sin(a.ph + 0.7) * 0.9 * mv;
  p.legBL.rotation.x += wb * 0.9 * mv; p.legBR.rotation.x += sin(a.ph + 2.9) * 0.9 * mv;
  p.body.position.y += abs(wf) * 0.07 * mv + sin(a.t * 2) * 0.01;
  p.body.rotation.x += sin(a.ph + 1) * 0.08 * mv;
  p.tail.rotation.y += sin(a.t * 2.5) * 0.3; p.tail2.rotation.y += sin(a.t * 2.5 - 0.9) * 0.4;
  p.tail.rotation.x -= 0.3 * mv;
  p.head.rotation.y += sin(a.t * 0.9) * 0.15 * (1 - mv);
  if (k === 'lunge') {
    R.position.y -= 0.16 * u; p.body.rotation.x += 0.18 * u - 0.25 * act;
    p.legFL.rotation.x += 0.5 * u - 1.5 * act; p.legFR.rotation.x += 0.5 * u - 1.5 * act;
    p.legBL.rotation.x += -0.4 * u + 1.3 * act; p.legBR.rotation.x += -0.4 * u + 1.3 * act;
    R.scale.z *= 1 + 0.16 * act; p.head.rotation.x += -0.2 * u + 0.4 * s;
  } else if (k === 'melee') {
    p.head.rotation.x += -0.35 * u + 0.5 * s; p.head.position.z += -0.06 * u + 0.2 * s; p.body.rotation.x += 0.15 * s;
  } else if (k === 'nova') {
    p.head.rotation.x -= 1.05 * u + 0.9 * s; p.body.rotation.x -= 0.22 * u + 0.15 * s; p.tail.rotation.x += 0.5 * u;
  }
};

// ---- Mire Lurker: flat wide-mouthed newt with a frilled fin and a glowing lure ---------------------------------------
BUILD.lurker = (rig, def, c, geo) => {
  const p = rig.p;
  p.sink = reg(rig, grp(rig.root));
  p.body = reg(rig, mk(rig, p.sink, geo('body', () => {
    const L = [
      part(PRIM.sph, c.body, { y: 0.3, sx: 0.55, sy: 0.26, sz: 0.7 }),
      part(PRIM.sph, c.belly, { y: 0.22, sx: 0.5, sy: 0.2, sz: 0.62 }),
      part(PRIM.sph, c.body, { y: 0.37, z: 0.62, sx: 0.56, sy: 0.2, sz: 0.42 }),
      part(PRIM.cone, c.body, { y: 0.26, z: -1.02, sx: 0.3, sy: 0.85, sz: 0.16, rx: -HALF_PI }),
    ];
    for (let i = 0; i < 6; i++) L.push(part(PRIM.cone4, c.fin, { y: 0.6 - i * 0.03, z: 0.3 - i * 0.24, sx: 0.035, sy: 0.3 - i * 0.03, sz: 0.15, rx: -0.3 }));
    for (const sx of [-1, 1]) for (const sz of [0.42, -0.4]) {
      L.push(part(PRIM.sph, c.body, { x: sx * 0.56, y: 0.13, z: sz, sx: 0.17, sy: 0.1, sz: 0.2 }), part(PRIM.sphLo, c.fin, { x: sx * 0.66, y: 0.07, z: sz + 0.12, sx: 0.1, sy: 0.04, sz: 0.11 }));
    }
    for (let i = -3; i <= 3; i++) L.push(part(PRIM.cone4, '#ffffff', { x: i * 0.13, y: 0.25, z: 0.96 - abs(i) * 0.045, sx: 0.035, sy: 0.1, sz: 0.035, rx: PI }));
    for (const sx of [-1, 1]) L.push(part(PRIM.sph, c.body, { x: sx * 0.3, y: 0.53, z: 0.68, s: 0.1 }));
    return L;
  })));
  for (const sx of [-1, 1]) noLine(mk(rig, p.body, PRIM.sphLo, glowToon(c.eye), sx * 0.31, 0.56, 0.74)).scale.setScalar(0.065);
  p.jaw = reg(rig, mk(rig, p.body, geo('jaw', () => {
    const L = [part(PRIM.sph, c.belly, { y: -0.03, z: 0.22, sx: 0.53, sy: 0.12, sz: 0.44 }), part(PRIM.cyl, '#7a2038', { y: 0.065, z: 0.22, sx: 0.44, sy: 0.02, sz: 0.36 })];
    for (let i = -3; i <= 3; i++) L.push(part(PRIM.cone4, '#ffffff', { x: i * 0.125, y: 0.11, z: 0.56 - abs(i) * 0.045, sx: 0.03, sy: 0.09, sz: 0.03 }));
    return L;
  }), null, 0, 0.26, 0.42));
  p.stalk = reg(rig, mk(rig, p.body, geo('stalk', () => [
    part(PRIM.cyl, c.body, { y: 0.22, z: 0.05, sx: 0.028, sy: 0.46, sz: 0.028, rx: 0.2 }),
    part(PRIM.cyl, c.body, { y: 0.58, z: 0.2, sx: 0.022, sy: 0.36, sz: 0.022, rx: 0.65 }),
  ]), null, 0, 0.5, 0.5));
  noLine(mk(rig, p.stalk, PRIM.sphLo, glowToon(c.lure), 0, 0.76, 0.33)).scale.setScalar(0.1);
  p.halo = halo(p.stalk, c.lure, 0.7, 0, 0.76, 0.33);
  p.halo.scale.setScalar(0.75); reg(rig, p.halo);
};
ANIM.lurker = (e, rig, a) => {
  const p = rig.p, mv = a.mv, u = a.wu, s = a.st, k = a.kind;
  p.sink.position.y -= 1.0 * a.sink;
  p.sink.position.y += 0.35 * a.pop * sin(a.pop * PI);
  p.body.rotation.y += sin(a.ph) * 0.2 * mv;
  p.body.position.y += sin(a.t * 1.7) * 0.012;
  p.stalk.rotation.x += sin(a.t * 2) * 0.12 - 0.3 * a.sink; p.stalk.rotation.z += sin(a.t * 1.3) * 0.1;
  p.halo.scale.multiplyScalar(1 + sin(a.t * 3.3) * 0.15);
  p.jaw.rotation.x += 0.06 + sin(a.t * 1.7) * 0.03;
  if (k === 'lob') { p.body.rotation.x += -0.4 * u + 0.25 * s; p.jaw.rotation.x += 0.75 * u + 0.5 * s; }
  else if (k === 'melee') { p.jaw.rotation.x += 0.9 * u; p.body.rotation.x += -0.15 * u + 0.2 * s; p.body.position.z += -0.1 * u + 0.35 * s; }
  else if (k === 'burrow') { p.body.rotation.x += 0.35 * u; p.jaw.rotation.x += 0.8 * a.pop; }
};

// ---- Glasswright Sentinel: stained-glass guardian in a lead frame, floating lens for a head ----------------------------
BUILD.sentinel = (rig, def, c, geo) => {
  const R = rig.root, p = rig.p;
  const legGeo = geo('leg', () => [
    part(PRIM.cyl6, c.frame, { y: -0.72, sx: 0.06, sy: 1.45, sz: 0.06 }),
    part(PRIM.box, c.glass, { y: -0.95, z: 0.075, sx: 0.2, sy: 0.6, sz: 0.05 }),
    part(PRIM.box, c.frame, { y: -1.46, z: 0.08, sx: 0.22, sy: 0.08, sz: 0.4 }),
    part(PRIM.sphLo, c.joints, { s: 0.11 }),
  ]);
  p.legL = reg(rig, mk(rig, R, legGeo, null, -0.28, 1.5, 0));
  p.legR = reg(rig, mk(rig, R, legGeo, null, 0.28, 1.5, 0));
  p.upper = reg(rig, grp(R, 0, 1.5, 0));
  mk(rig, p.upper, geo('torso', () => {
    const L = [
      part(PRIM.box, c.frame, { y: 0.1, sx: 0.56, sy: 0.22, sz: 0.34 }),
      part(spunY(taper(0.62, 0.36, 4), PI / 4), c.glass, { y: 0.85, sy: 1.15 }),
      part(PRIM.box, c.frame, { y: 1.44, sx: 0.96, sy: 0.07, sz: 0.96 }),
      part(PRIM.box, c.frame, { y: 0.27, sx: 0.58, sy: 0.07, sz: 0.58 }),
      part(PRIM.box, c.frame, { y: 1.52, sx: 1.42, sy: 0.12, sz: 0.3 }),
      part(PRIM.oct, c.glass2, { y: 0.9, z: 0.37, sx: 0.2, sy: 0.32, sz: 0.05 }),
      part(PRIM.oct, c.glass2, { y: 0.9, z: -0.37, sx: 0.2, sy: 0.32, sz: 0.05 }),
      part(PRIM.box, c.frame, { y: 0.85, z: 0.345, sx: 0.045, sy: 1.14, sz: 0.045, rx: 0.16 }),
      part(PRIM.box, c.frame, { y: 0.85, z: -0.345, sx: 0.045, sy: 1.14, sz: 0.045, rx: -0.16 }),
      part(PRIM.cyl6, c.frame, { y: 1.66, sx: 0.16, sy: 0.2, sz: 0.16 }),
    ];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) L.push(part(PRIM.box, c.frame, { x: sx * 0.35, y: 0.85, z: sz * 0.35, sx: 0.05, sy: 1.18, sz: 0.05, rz: -sx * 0.16, rx: sz * 0.16 }));
    return L;
  }));
  noLine(mk(rig, p.upper, PRIM.sphLo, glowToon(c.core), 0, 1.76, 0)).scale.setScalar(0.13);
  p.lens = mk(rig, p.upper, PRIM.oct, glowToon(c.glass2, 0.6), 0, 2.2, 0);
  p.lens.scale.set(0.24, 0.34, 0.1); reg(rig, p.lens);
  const armGeo = geo('arm', () => [
    part(PRIM.cyl6, c.frame, { y: -0.45, sx: 0.05, sy: 0.9, sz: 0.05 }),
    part(PRIM.sphLo, c.joints, { s: 0.1 }), part(PRIM.sphLo, c.joints, { y: -0.9, s: 0.085 }),
    part(PRIM.box, c.glass, { y: -1.5, z: 0.06, sx: 0.05, sy: 1.1, sz: 0.26 }),
    part(PRIM.box, c.glass2, { y: -1.5, z: 0.2, sx: 0.022, sy: 1.0, sz: 0.06 }),
    part(PRIM.cone4, c.glass, { y: -2.2, z: 0.06, sx: 0.035, sy: 0.3, sz: 0.13, rx: PI }),
  ]);
  p.armL = mk(rig, p.upper, armGeo, null, -0.72, 1.48, 0); p.armL.rotation.z = -0.12; reg(rig, p.armL);
  p.armR = mk(rig, p.upper, armGeo, null, 0.72, 1.48, 0); p.armR.rotation.z = 0.12; reg(rig, p.armR);
};
// how it moves: worldboss/sentinel.js

// ---- Bramblemaw: a house-sized marsh toad with a briar thicket and one enormous flower -------------------------------
BUILD.bramblemaw = (rig, def, c, geo) => {
  const p = rig.p;
  p.sink = reg(rig, grp(rig.root));
  p.body = reg(rig, mk(rig, p.sink, geo('body', () => {
    const L = [
      part(PRIM.sph, c.body, { y: 2.1, sx: 3.0, sy: 2.05, sz: 2.9 }),
      part(PRIM.sph, c.belly, { y: 1.72, z: 0.55, sx: 2.62, sy: 1.6, sz: 2.42 }),
      part(PRIM.sph, c.body, { y: 2.85, z: 1.7, sx: 2.5, sy: 0.72, sz: 1.5 }),
      part(PRIM.cyl, c.mouth, { y: 2.12, z: 1.85, sx: 2.1, sy: 0.08, sz: 1.2 }),
      part(PRIM.sph, c.body, { x: -1.7, y: 3.72, z: 1.3, s: 0.52 }), part(PRIM.sph, c.body, { x: 1.7, y: 3.72, z: 1.3, s: 0.52 }),
      part(PRIM.sph, c.body, { x: -2.3, y: 0.95, z: -1.2, sx: 1.1, sy: 1.0, sz: 1.35 }), part(PRIM.sph, c.body, { x: 2.3, y: 0.95, z: -1.2, sx: 1.1, sy: 1.0, sz: 1.35 }),
      part(PRIM.sph, c.belly, { x: -2.65, y: 0.26, z: -0.4, sx: 0.9, sy: 0.3, sz: 1.15 }), part(PRIM.sph, c.belly, { x: 2.65, y: 0.26, z: -0.4, sx: 0.9, sy: 0.3, sz: 1.15 }),
    ];
    // briar thicket over the back: arches of bramble and a scatter of thorns
    const rng = makeRng(7717);
    for (let i = 0; i < 26; i++) {
      const az = PI + rng.range(-1.9, 1.9), el = rng.range(0.3, 1.35);
      const nx = cos(el) * sin(az), ny = sin(el), nz = cos(el) * cos(az);
      const o = orient(nx, ny, nz), x = nx * 2.95, y = 2.1 + ny * 2.0, z = nz * 2.85;
      if (i % 3 === 0) L.push(part(spunY(PRIM.arch, rng() * PI), c.bramble, { x, y, z, s: rng.range(0.55, 0.95), rx: o.rx, rz: o.rz }));
      else L.push(part(PRIM.cone4, i % 3 === 1 ? c.thorn : c.bramble, { x, y, z, sx: 0.16, sy: rng.range(0.5, 0.95), sz: 0.16, rx: o.rx, rz: o.rz }));
    }
    for (let i = 0; i < 7; i++) {
      const az = rng.range(-1.2, 1.2), el = rng.range(-0.1, 0.5);
      L.push(part(PRIM.sphLo, c.bramble, { x: cos(el) * sin(az) * 2.95, y: 2.1 + sin(el) * 2.0, z: cos(el) * cos(az) * 2.86, sx: 0.22, sy: 0.22, sz: 0.1 }));
    }
    return L;
  })));
  p.eyes = [];
  for (const sx of [-1, 1]) {
    const eye = mk(rig, p.body, PRIM.sph, glowToon(c.eye, 0.7), sx * 1.7, 3.84, 1.62);
    eye.scale.setScalar(0.3); reg(rig, eye); p.eyes.push(eye);
    const pupil = noLine(mk(rig, eye, PRIM.sphLo, toonMat('#2a2440', { rim: 0 }), 0, 0, 0.82));
    pupil.scale.set(0.46, 0.68, 0.3);
    for (const [x, y, s] of [[-0.18, 0.28, 0.17], [0.17, -0.25, 0.08]]) noLine(mk(rig, eye, PRIM.sphLo, toonMat('#fffaf2', { rim: 0 }), x, y, 1.08)).scale.set(s, s, s * 0.5);
  }
  p.jaw = reg(rig, mk(rig, p.sink, geo('jaw', () => {
    const L = [
      part(PRIM.sph, c.belly, { y: -0.35, z: 0.55, sx: 2.45, sy: 0.75, sz: 1.72 }),
      part(PRIM.cyl, c.mouth, { y: 0.06, z: 0.62, sx: 2.2, sy: 0.06, sz: 1.5 }),
      part(PRIM.sph, '#e86a84', { y: 0.12, z: 0.4, sx: 1.1, sy: 0.2, sz: 0.9 }),
    ];
    for (let i = -4; i <= 4; i++) L.push(part(PRIM.cone4, c.thorn, { x: i * 0.44, y: 0.3, z: 2.0 - abs(i) * 0.14, sx: 0.13, sy: 0.38, sz: 0.1 }));
    return L;
  }), null, 0, 2.0, 1.15));
  p.tongue = mk(rig, p.sink, geo('tongue', () => [part(PRIM.cyl, '#e86a84', { rx: HALF_PI, z: 0.5 }), part(PRIM.sphLo, '#e86a84', { z: 1, sx: 1.5, sy: 1.5, sz: 0.04 })]), null, 0, 2.0, 2.4);
  p.tongue.scale.set(0.34, 0.26, 1); p.tongue.visible = false; reg(rig, p.tongue); noLine(p.tongue); p.tongue.userData.noShadow = true;
  const legGeo = geo('leg', () => [
    part(PRIM.sph, c.body, { y: -0.5, sx: 0.55, sy: 0.9, sz: 0.6 }),
    part(PRIM.sph, c.belly, { y: -1.05, z: 0.32, sx: 0.8, sy: 0.25, sz: 0.95 }),
    part(PRIM.sphLo, c.belly, { x: -0.5, y: -1.08, z: 1.0, s: 0.22 }), part(PRIM.sphLo, c.belly, { x: 0, y: -1.08, z: 1.15, s: 0.22 }), part(PRIM.sphLo, c.belly, { x: 0.5, y: -1.08, z: 1.0, s: 0.22 }),
  ]);
  p.legL = reg(rig, mk(rig, p.sink, legGeo, null, -2.05, 1.3, 1.5));
  p.legR = reg(rig, mk(rig, p.sink, legGeo, null, 2.05, 1.3, 1.5));
  // phase-2 thorns: hidden inside the body until it goes "In Full Thorn"
  p.thorns = mk(rig, p.sink, geo('thorns', () => {
    const L = [], rng = makeRng(3131);
    for (let i = 0; i < 18; i++) {
      const az = PI + rng.range(-2.2, 2.2), el = rng.range(0.15, 1.3);
      const nx = cos(el) * sin(az), ny = sin(el), nz = cos(el) * cos(az), o = orient(nx, ny, nz);
      L.push(part(PRIM.cone4, c.thorn, { x: nx * 3.0, y: ny * 2.05, z: nz * 2.9, sx: 0.26, sy: rng.range(1.2, 1.9), sz: 0.26, rx: o.rx, rz: o.rz }));
    }
    return L;
  }), null, 0, 2.1, 0);
  reg(rig, p.thorns);
  p.flower = reg(rig, grp(p.sink, 0, 3.85, -0.9));
  p.flower.rotation.x = -0.35;
  mk(rig, p.flower, geo('bud', () => [part(PRIM.cyl, c.bramble, { y: 0.3, sx: 0.16, sy: 0.7, sz: 0.16 }), part(PRIM.sph, '#ffd84a', { y: 0.72, sx: 0.5, sy: 0.3, sz: 0.5 })]));
  const petalGeo = geo('petal', () => [part(PRIM.sph, c.flower, { z: 0.85, sx: 0.46, sy: 0.09, sz: 0.85 }), part(PRIM.sph, '#ffd0de', { y: 0.03, z: 0.7, sx: 0.2, sy: 0.08, sz: 0.55 })]);
  p.petals = [];
  for (let i = 0; i < 6; i++) {
    const pt = mk(rig, p.flower, petalGeo, null, 0, 0.72, 0);
    pt.rotation.order = 'YXZ'; pt.rotation.y = i * (TAU / 6); reg(rig, pt); p.petals.push(pt);
  }
};
ANIM.bramblemaw = (e, rig, a) => {
  const p = rig.p, R = rig.root, w = sin(a.ph), mv = a.mv, u = a.wu, s = a.st, k = a.kind, act = a.act > 0 ? 1 : 0;
  p.sink.position.y -= 2.8 * a.dorm;
  p.body.scale.y *= 1 + sin(a.t * 1.4) * 0.015; p.body.scale.x *= 1 - sin(a.t * 1.4) * 0.008;
  R.position.y += abs(w) * 0.28 * mv;
  R.rotation.z += w * 0.05 * mv;
  p.legL.rotation.x += w * 0.5 * mv; p.legR.rotation.x -= w * 0.5 * mv;
  const lid = Math.max(a.dorm, blink(a.t + 1.3) < 1 ? 0.9 : 0);
  p.eyes[0].scale.y *= 1 - 0.92 * lid; p.eyes[1].scale.y *= 1 - 0.92 * lid;
  // flower + thorns follow the phase (bloom 0 = bud, 1 = open)
  const b = a.bloom;
  p.flower.scale.multiplyScalar(0.55 + 0.75 * b);
  for (let i = 0; i < 6; i++) p.petals[i].rotation.x += -1.35 + 1.2 * b + sin(a.t * 2 + i) * 0.04;
  p.thorns.visible = b > 0.03;
  p.thorns.scale.multiplyScalar(0.62 + 0.38 * easeOutBack(b));
  let jaw = 0.05 + sin(a.t * 1.4) * 0.02 + 0.5 * a.intro * abs(sin(a.t * 7)) + 0.5 * a.sg;
  p.tongue.visible = false;
  if (k === 'melee') {
    jaw += 0.85 * u; p.body.rotation.x += -0.1 * u; R.rotation.x += -0.08 * u + 0.16 * s; p.sink.position.z += -0.4 * u + 1.0 * s;
  } else if (k === 'slam') {
    R.position.y += easeOutCubic(smoothstep(0.35, 1, u)) * 3.2;
    R.scale.y *= 1 - 0.3 * s; R.scale.x *= 1 + 0.12 * s; R.scale.z *= 1 + 0.12 * s;
    p.legL.rotation.x -= 0.8 * u; p.legR.rotation.x -= 0.8 * u;
  } else if (k === 'rain') {
    const amt = Math.max(u, act);
    p.flower.rotation.z += sin(a.t * 30) * 0.14 * amt; R.rotation.x -= 0.1 * amt; jaw += 0.35 * amt;
    R.scale.y *= 1 + sin(a.t * 14) * 0.02 * amt;
  } else if (k === 'beam') {
    jaw += 0.95 * Math.max(u, act);
    if (act) { p.tongue.visible = true; p.tongue.scale.z *= Math.max(0.05, a.reach * easeOutCubic(Math.min(1, a.act * 3)) / rig.baseScale); }
  } else if (k === 'summon') {
    R.scale.y *= 1 + sin(a.t * 18) * 0.04 * u; jaw += 0.5 * u;
  } else if (k === 'spin') {
    R.scale.y *= 1 - 0.15 * u; R.rotation.y += act * a.t * 9; jaw += 0.4 * act;
  } else if (k === 'nova') {
    R.rotation.x -= 0.22 * u; R.position.y += 0.6 * u; R.scale.y *= 1 - 0.22 * s; jaw += 0.3 * u;
  }
  p.jaw.rotation.x += jaw;
};

// ---- Noctyra: the dark star — glass armour, star-map cloak, broken halo, six shard wings, crescent glaive -------------
BUILD.noctyra = (rig, def, c, geo) => {
  const p = rig.p;
  // one unique self-lit material for everything that changes colour with the phase
  rig.glowU = toonMat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 1, rim: 0, unique: true });
  rig.glowTarget = new THREE.Color(c.eye);
  rig.glowDim = new THREE.Color('#4a4488');
  rig.glowPhase = [new THREE.Color(c.eye), new THREE.Color(c.p2 || c.eye), new THREE.Color(c.p3 || c.eye)];
  rig.glowU.color.copy(rig.glowDim); rig.glowU.emissive.copy(rig.glowDim);
  p.sink = reg(rig, grp(rig.root));
  mk(rig, p.sink, geo('torso', () => {
    const L = [
      part(PRIM.cone, c.armor, { y: 1.0, sx: 0.5, sy: 1.7, sz: 0.42, rx: PI }),
      part(PRIM.cyl, c.armor, { y: 1.95, sx: 0.26, sy: 0.3, sz: 0.24 }),
      part(PRIM.tor, c.trim, { y: 1.84, rx: HALF_PI, sx: 0.3, sy: 0.27, sz: 0.3 }),
      part(taper(0.46, 0.27), c.armor, { y: 2.45, sy: 0.75, sz: 0.72 }),
      part(PRIM.oct, c.trim, { y: 2.5, z: 0.3, sx: 0.22, sy: 0.3, sz: 0.06 }),
      part(PRIM.cone, c.armor, { x: -0.62, y: 2.9, sx: 0.2, sy: 0.6, sz: 0.2, rz: 1.0 }), part(PRIM.cone, c.armor, { x: 0.62, y: 2.9, sx: 0.2, sy: 0.6, sz: 0.2, rz: -1.0 }),
      part(PRIM.sphLo, c.trim, { x: -0.87, y: 3.06, s: 0.06 }), part(PRIM.sphLo, c.trim, { x: 0.87, y: 3.06, s: 0.06 }),
      part(PRIM.cyl, c.armor, { y: 2.93, sx: 0.09, sy: 0.22, sz: 0.09 }),
      part(PRIM.sph, c.armor, { y: 3.25, sx: 0.24, sy: 0.32, sz: 0.26 }),
      part(PRIM.cone4, c.trim, { y: 3.62, z: -0.06, sx: 0.07, sy: 0.4, sz: 0.07, rx: -0.3 }),
      part(PRIM.box, c.trim, { y: 3.02, z: 0.02, sx: 0.5, sy: 0.05, sz: 0.5, ry: PI / 4 }),
    ];
    for (let i = 0; i < 4; i++) {
      const ang = i * HALF_PI + PI / 4;
      L.push(part(PRIM.box, c.trim, { x: sin(ang) * 0.3, y: 1.35, z: cos(ang) * 0.25, sx: 0.05, sy: 0.9, sz: 0.03, rz: -sin(ang) * 0.2, rx: cos(ang) * 0.2 }));
    }
    return L;
  }));
  const slit = noLine(mk(rig, p.sink, PRIM.box, rig.glowU, 0, 3.25, 0.255)); slit.scale.set(0.04, 0.3, 0.03);
  p.star = noLine(mk(rig, p.sink, PRIM.oct, rig.glowU, 0, 2.5, 0.37)); p.star.scale.set(0.1, 0.14, 0.05); reg(rig, p.star);
  p.halo = noLine(mk(rig, p.sink, geo('halo', () => [new THREE.TorusGeometry(0.62, 0.04, 6, 20, PI * 1.25)]), rig.glowU, 0, 3.5, -0.32));
  p.halo.rotation.z = -0.25; reg(rig, p.halo);
  const armGeo = geo('arm', () => [
    part(PRIM.cyl, c.armor, { y: -0.4, sx: 0.07, sy: 0.8, sz: 0.07 }),
    part(PRIM.cyl, c.trim, { y: -0.74, sx: 0.085, sy: 0.3, sz: 0.085 }),
    part(PRIM.sphLo, c.armor, { y: -0.95, s: 0.085 }), part(PRIM.sphLo, c.trim, { s: 0.11 }),
  ]);
  p.armL = mk(rig, p.sink, armGeo, null, -0.56, 2.74, 0); p.armL.rotation.z = -0.14; reg(rig, p.armL);
  p.armR = mk(rig, p.sink, armGeo, null, 0.56, 2.74, 0); p.armR.rotation.z = 0.14; reg(rig, p.armR);
  // crescent glaive, carried blade-down along the right arm
  p.glaive = reg(rig, mk(rig, p.armR, geo('glaive', () => [
    part(PRIM.cyl6, c.trim, { y: -0.45, sx: 0.03, sy: 2.3, sz: 0.03 }),
    part(PRIM.sphLo, c.trim, { y: 0.72, s: 0.07 }), part(PRIM.oct, c.trim, { y: -1.56, sx: 0.09, sy: 0.14, sz: 0.09 }),
  ]), null, 0, -0.95, 0.06));
  const blade = noLine(mk(rig, p.glaive, geo('blade', () => [new THREE.TorusGeometry(0.55, 0.05, 4, 14, PI * 1.1)]), rig.glowU, 0, -2.12, 0));
  blade.rotation.set(0, HALF_PI, -PI * 0.05); blade.scale.set(1, 1, 0.5);
  // star-map cloak: five hanging strips of two segments each
  const upper = toonMat('#ffffff', { map: cloakTex(c, false), side: THREE.DoubleSide, rim: 0.2 });
  const lower = toonMat('#ffffff', { map: cloakTex(c, true), side: THREE.DoubleSide, alphaTest: 0.5, rim: 0.2 });
  const stripGeo = geo('strip', () => [new THREE.PlaneGeometry(0.36, 1.3, 1, 2).translate(0, -0.65, 0)]);
  p.cloak = []; p.cloak2 = [];
  for (let i = 0; i < 5; i++) {
    const t = (i - 2) / 2;
    const s1 = noLine(mk(rig, p.sink, stripGeo, upper, t * 0.56, 2.96, -0.26 + abs(t) * 0.14));
    s1.rotation.order = 'YXZ'; s1.rotation.y = PI - t * 0.55; s1.rotation.x = -0.1; reg(rig, s1);
    const s2 = noLine(mk(rig, s1, stripGeo, lower, 0, -1.3, 0)); reg(rig, s2);
    p.cloak.push(s1); p.cloak2.push(s2);
  }
  // six blade shards hovering behind like wings
  p.wings = reg(rig, grp(p.sink, 0, 3.0, -0.6));
  const shardMat = glowToon(c.glass, 0.45);
  p.shards = [];
  for (let i = 0; i < 6; i++) {
    const side = i < 3 ? -1 : 1, kk = i % 3;
    const sh = mk(rig, p.wings, PRIM.oct, shardMat, side * (0.72 + kk * 0.4), 0.1 + kk * 0.42, 0);
    sh.scale.set(0.11, 0.66 - kk * 0.06, 0.05); sh.rotation.z = -side * (0.45 + kk * 0.38); reg(rig, sh); p.shards.push(sh);
  }
};
ANIM.noctyra = (e, rig, a) => {
  const p = rig.p, R = rig.root, mv = a.mv, u = a.wu, s = a.st, k = a.kind, act = a.act > 0 ? 1 : 0, d = a.dorm;
  R.position.y += sin(a.t * 1.6) * 0.12 * (1 - d);
  p.sink.position.y -= 0.72 * d; p.sink.rotation.x += 0.32 * d + 0.12 * mv;
  for (let i = 0; i < 5; i++) {
    p.cloak[i].rotation.x += -0.12 + sin(a.t * 1.8 + i) * 0.07 * (1 - d) - 0.45 * mv;
    p.cloak2[i].rotation.x += sin(a.t * 1.8 + i - 0.9) * 0.12 * (1 - d) - 0.3 * mv;
  }
  for (let i = 0; i < 6; i++) {
    const sh = p.shards[i];
    sh.position.y += sin(a.t * 2 + i * 1.1) * 0.06 * (1 - d) - 1.0 * d;
    sh.rotation.z *= 1 - 0.85 * d;
    sh.position.x *= 1 - 0.45 * d;
  }
  p.halo.rotation.z += sin(a.t * 0.7) * 0.05; p.halo.position.y += sin(a.t * 1.6 + 1) * 0.03;
  p.star.scale.multiplyScalar(1 + sin(a.t * 4) * 0.12 + 0.6 * a.intro);
  p.armL.rotation.x += sin(a.t * 1.3) * 0.04; p.glaive.rotation.x += 0.1 + 0.5 * d;
  if (a.intro > 0) { const f = sin(a.intro * PI); p.armL.rotation.z -= 1.4 * f; p.armR.rotation.z += 1.2 * f; R.position.y += 0.5 * f; }
  if (k === 'melee') {
    p.armR.rotation.z += 1.7 * u + 1.4 * s; p.armR.rotation.y += 0.6 * u - 1.8 * s;
    p.sink.rotation.y += 0.5 * u - 0.8 * s; p.sink.rotation.x += 0.2 * s;
  } else if (k === 'lunge') {
    // "blink": squeeze into a sliver of light, then snap back at the far end
    R.scale.x *= 1 - 0.75 * u; R.scale.z *= 1 - 0.75 * u; R.scale.y *= 1 + 0.25 * u;
    p.sink.rotation.x += 0.5 * act; p.armR.rotation.x -= 1.5 * act + 1.2 * s; p.armR.rotation.z += 0.6 * s;
  } else if (k === 'shoot') {
    for (let i = 0; i < 6; i++) { p.shards[i].rotation.x += 1.45 * Math.max(u, s); p.shards[i].position.z += 0.5 * u + 0.4 * s; }
    p.armL.rotation.x -= 1.4 * u + 1.0 * s;
  } else if (k === 'rain' || k === 'lob' || k === 'summon') {
    const amt = Math.max(u, act);
    p.armL.rotation.z -= 2.6 * amt; p.armR.rotation.z += 0.5 * amt; p.halo.scale.multiplyScalar(1 + 0.3 * amt);
  } else if (k === 'beam') {
    const amt = Math.max(u, act);
    p.armL.rotation.x -= 1.5 * amt; p.armR.rotation.x -= 1.5 * amt;
    p.halo.scale.multiplyScalar(1 + 0.8 * amt); p.sink.rotation.x += -0.2 * u + 0.15 * act;
    p.wings.rotation.z += act * a.t * 2.5;
  } else if (k === 'nova') {
    R.position.y += 1.0 * u; p.armR.rotation.x -= 2.6 * u + 0.6 * s; R.scale.y *= 1 - 0.1 * s;
  } else if (k === 'volley') {
    const amt = Math.max(u, act);
    R.position.y += 1.4 * amt; p.wings.rotation.z += a.t * 3.2 * amt; p.wings.scale.multiplyScalar(1 + 0.35 * amt);
    p.armL.rotation.z -= 1.5 * amt; p.armR.rotation.z += 1.5 * amt;
  } else if (k === 'pull') {
    const amt = Math.max(u, act), close = act ? a.act : 0;
    p.armL.rotation.z -= (1.6 - 1.3 * close) * amt; p.armR.rotation.z += (1.6 - 1.3 * close) * amt;
    p.wings.rotation.z -= a.t * 1.6 * amt; p.star.scale.multiplyScalar(1 + 1.5 * amt);
    R.scale.multiplyScalar(1 + sin(a.t * 12) * 0.015 * amt);
  }
};

/** Build a complete rig for an enemy definition (geometry comes from the per-def cache). */
function buildRig(def) {
  const m = def.model || {}, kind = BUILD[m.kind] ? m.kind : 'gloomkin';
  const rig = {
    kind, defId: def.id, outer: new THREE.Group(), root: new THREE.Group(), nodes: [], p: {},
    mat: toonMat('#ffffff', { vertexColors: true, unique: true }),
    baseScale: m.scale || 1, glowU: null, mote: null, bubble: null, tint: -1,
  };
  rig.outer.add(rig.root);
  BUILD[kind](rig, def, m.colors || {}, geoFor(def.id));
  rig.root.scale.setScalar(rig.baseScale);
  outlineTree(rig.root, OUTLINE[kind] || 0.03);
  rig.root.traverse((o) => { if (o.isMesh && !o.userData.isOutline && !o.userData.noShadow && !o.material.transparent) o.castShadow = true; });
  // aura mote over the head (shared geometry, cached glow material swapped per element)
  rig.mote = new THREE.Mesh(PRIM.sphLo, glowMat('#ffffff', { opacity: 0.9 }));
  rig.mote.scale.setScalar(Math.max(0.09, def.radius * 0.11));
  rig.mote.position.y = def.height + 0.35 + (def.hover ? 0.1 : 0);
  rig.mote.visible = false;
  rig.outer.add(rig.mote);
  return rig;
}
const rigPools = {};              // defId -> spare rigs
function acquireRig(def) {
  const pool = rigPools[def.id];
  const rig = pool && pool.length ? pool.pop() : buildRig(def);
  rig.tint = -1;
  rig.mat.color.setRGB(1, 1, 1); rig.mat.emissive.setRGB(0, 0, 0);
  rig.mote.visible = false;
  if (rig.bubble) rig.bubble.visible = false;
  if (rig.glowU) { rig.glowU.color.copy(rig.glowDim); rig.glowU.emissive.copy(rig.glowDim); rig.glowTarget.copy(rig.glowDim); }
  resetPose(rig);
  rig.root.position.set(0, 0, 0); rig.root.rotation.set(0, 0, 0); rig.root.scale.setScalar(rig.baseScale);
  rig.outer.visible = true;
  return rig;
}
function releaseRig(rig) {
  if (rig.outer.parent) rig.outer.parent.remove(rig.outer);
  (rigPools[rig.defId] || (rigPools[rig.defId] = [])).push(rig);
}
// =============================================================================
// 2. ENEMY LIFECYCLE
// =============================================================================
const SPAWN_IN = 0.35;            // seconds of pop-in scale
const ANIM_RANGE = 90;            // no part animation beyond this distance from the hero
const CADENCE = { gloomkin: 1.6, shellback: 0.8, wisp: 1, puffcap: 2.0, rimefang: 1.5, lurker: 1.1, sentinel: 0.7, bramblemaw: 0.55, noctyra: 1 };
const _stats = {};
let updating = false;             // inside update(): array removals and "calm down" requests are deferred
let sweepNeeded = false;
let calmPending = false;
let heroUp = true;

const groundAt = (x, z) => Math.max(heightAt(x, z), 0);
/** Feet height for an enemy standing at (x, z): flyers hover (also over water), lurkers float at the surface. */
function footY(e, x, z) {
  const h = heightAt(x, z);
  if (e._flyer) return Math.max(h, 0) + e.hover;
  return e._amph ? Math.max(h, -0.3) : h;
}
function setShield(e, element, frac) {
  const hp = Math.max(1, Math.round(e.maxHp * frac));
  if (e.shield) { e.shield.element = element; e.shield.hp = hp; e.shield.maxHp = hp; }
  else e.shield = { element, hp, maxHp: hp };
}
function setState(e, s) { e.state = s; e.stateT = 0; }

/**
 * Spawn an enemy. opts { group: 'camp' | 'summon' | 'trial' | 'boss' (default 'summon'), campId?, aggro? }.
 * Returns the Enemy (already in G.enemies) or null for an unknown def / before init.
 */
export function spawnAt(defId, x, z, level, opts) {
  const def = enemyDef(defId);
  if (!def) { warnOnce('unknown enemy def "' + defId + '"'); return null; }
  if (!scene) return null;
  opts = opts || {};
  const lvl = Math.max(1, Math.round(level || def.level || 1));
  const st = enemyStats(def, lvl, _stats);
  const flyer = (def.hover || 0) > 0;
  if (!flyer) { const r = resolve(x, z, def.radius); x = r.x; z = r.z; }
  const kind = def.model && BUILD[def.model.kind] ? def.model.kind : 'gloomkin';
  const e = {
    id: nextId++, defId: def.id, def, name: def.name, tag: def.tag, level: lvl, elite: !!def.elite, boss: !!def.boss,
    x, y: 0, z, yaw: rand() * TAU, radius: def.radius, height: def.height, hover: def.hover || 0,
    hp: st.maxHp, maxHp: st.maxHp, atk: st.atk, defense: st.def,
    poise: def.poise, maxPoise: def.poise,
    shield: null,
    aura: { element: null, t: 0 }, reactT: 0,
    statuses: {},
    staggerT: 0, knockX: 0, knockZ: 0, hitFlash: 0,
    taunt: null,
    invuln: false, hidden: false,
    state: 'idle', stateT: 0, aggro: false, alive: true, removed: false,
    campId: opts.campId || null, group: opts.group || 'summon', spawnX: x, spawnZ: z,
    mesh: null,
    // ---- private to enemies.js ----
    _rig: null, _an: { t: rand() * 10, ph: rand() * TAU, mv: 0, wu: 0, st: 0, act: 0, kind: '', sg: 0, sink: 0, pop: 0, dorm: 0, intro: 0, bloom: 0, reach: 0 },
    _flyer: flyer, _amph: def.ai === 'lurker' || !!def.boss, _cadence: CADENCE[kind] || 1,
    _cd: new Float32Array(def.attacks.length), _atk: null, _atkI: -1, _gcd: 0.6, _actDur: 0.15,
    _aimYaw: 0, _beamYaw: 0, _sweepDir: 1, _dash: 0, _dashLeft: 0, _sx: 0, _sz: 0, _dive: 0, _pass: false,
    _sub: 0, _subT: 0, _tickDt: 0.3, _hitDone: false, _tele: 0,
    _strafe: rand() < 0.5 ? -1 : 1, _strafeT: rand() * 2, _orbit: rand() * TAU, _retreatT: 0,
    _wanderT: rand() * 4, _wx: x, _wz: z, _alertT: 0, _noAggroT: 0, _lostT: 0, _stuckT: 0,
    _slow: 1, _rooted: false, _frozen: false, _stun: false, _gy: 0, _steep: false, _px: x, _pz: z,
    _phase: 0, _allowed: null, _speedMul: 1, _introDur: 0, _arena: null, _owner: null,
    _pref: 2, _dying: false, _deathT: 0, _deathDur: 0.45, _spawnT: 0, _campIdx: -1, _night: false,
  };
  // preferred fighting distance: just inside the shortest close-range attack
  let pref = 99;
  const now = G.time.now;
  for (let i = 0; i < def.attacks.length; i++) {
    const a = def.attacks[i];
    if (a.range[0] <= 0.01 && (a.kind === 'melee' || a.kind === 'slam' || a.kind === 'spin' || a.kind === 'explode')) pref = Math.min(pref, a.range[1]);
    e._cd[i] = now + (a.kind === 'summon' || a.kind === 'shieldUp' ? a.cd * 0.45 : rand() * Math.min(a.cd, 4) * 0.5);
  }
  e._pref = pref === 99 ? 2.2 : Math.max(def.radius + 0.7, pref * 0.78);
  if (def.shield) setShield(e, def.shield.element, def.shield.hpFrac);
  e._gy = heightAt(x, z);
  e.y = footY(e, x, z);
  const rig = acquireRig(def);
  e._rig = rig; e.mesh = rig.outer;
  rig.outer.position.set(e.x, e.y, e.z); rig.outer.rotation.y = e.yaw;
  rig.root.scale.setScalar(rig.baseScale * 0.05);
  scene.add(rig.outer);
  G.enemies.push(e);
  idMap.set(e.id, e);
  if (e.campId && campRt[e.campId]) campRt[e.campId].members.push(e);
  if (def.ai === 'lurker' && !opts.aggro && e.group === 'camp') { e.state = 'hidden'; e.hidden = true; e._an.sink = 1; }
  emit('enemy:spawn', { enemy: e });
  if (opts.aggro) setAggro(e);
  return e;
}

/** Enter an enemy that another module builds and moves ({ external: true }) so that combat, targeting and the HUD see it. */
export function adopt(e) {
  e.id = nextId++;
  if (!e._cd) e._cd = [];                                    // interruptAttack() writes these when a blow is called off, as when the hero travels away
  if (e._atkI === undefined) e._atkI = -1;
  if (!e._an) e._an = {};
  G.enemies.push(e); idMap.set(e.id, e);
  emit('enemy:spawn', { enemy: e });
  return e;
}

/** Take an enemy out of the world right now (no drops, no death). The G.enemies slot is swept on the next update. */
function removeEnemy(e) {
  if (!e || e.removed) return;
  if (e._made && e.mesh) e.mesh.scale.setScalar(1);          // the figure goes back to the shared pool in its normal size
  e.removed = true; e.hidden = true; e.aggro = false;
  if (e._tele) { fxKill(e._tele); e._tele = 0; }
  idMap.delete(e.id);
  if (e._rig) { releaseRig(e._rig); e._rig = null; }
  campForget(e);
  if (G.boss.enemy === e) G.boss.enemy = null;
  sweepNeeded = true;
  emit('enemy:despawn', { enemy: e });
}
function sweep() {
  sweepNeeded = false;
  const list = G.enemies;
  let w = 0;
  for (let i = 0; i < list.length; i++) { const e = list[i]; if (!e.removed) list[w++] = e; }
  list.length = w;
}

/** Silent removal (no drops). Safe to call from anywhere; the enemy is ignored by every system immediately. */
export function despawn(enemy) { removeEnemy(enemy); }

// ---- creatures the player brought to the own world (src/buildings/creator/creatures.js): e._made = their number, e._manner 0 calm | 1 spar, e._struck = somebody hit it
/** End its fight: it walks back to its place and heals. */
export function settle(e) { if (e && e.alive && !e.removed && !e._dying && !e.external) { e._struck = false; if (e.aggro || e._atk) dropAggro(e); } }
/** A bare figure for a picture or a ghost; give it back with putFigure. */
export function takeFigure(defId) { const def = enemyDef(defId); return def && ready ? acquireRig(def) : null; }
// Use a pooled rig's own gait and facial animation without registering a foe,
// starting its AI, creating warnings or awarding drops.
export function poseFigure(rig, actor, phase) {
  resetPose(rig);
  rig.root.position.set(0, 0, 0);
  rig.root.rotation.set(0, 0, 0);
  rig.root.scale.setScalar(rig.baseScale);
  ANIM[rig.kind](actor, rig, phase);
}
export function putFigure(rig) { if (rig) { rig.outer.scale.setScalar(1); releaseRig(rig); } }
const offLot = (x, z) => !!(G.sys.home && !G.sys.home.owns(x, z, 1));

/** Live enemy by id, or null. */
export function byId(id) { return idMap.get(id) || null; }

/** Remove every live enemy and forget camp / boss spawn state (camps repopulate as the hero comes near). */
export function clearAll() {
  const list = G.enemies;
  for (let i = 0; i < list.length; i++) removeEnemy(list[i]);
  list.length = 0;
  sweepNeeded = false;
  idMap.clear();
  hazards.releaseAll();
  for (const id in campRt) { const cs = campRt[id]; cs.spawned = false; cs.members.length = 0; }
  let wasFighting = null;
  for (const id in bossRt) {
    const rt = bossRt[id];
    if (rt.fighting) wasFighting = id;
    rt.enemy = null; rt.fighting = false; rt.cool = 0;
    if (rt.dome) { fxKill(rt.dome); rt.dome = 0; }
  }
  G.boss.active = false; G.boss.enemy = null;
  if (wasFighting) emit('boss:reset', { id: wasFighting });
  scanT = 0;
}

// ---- death --------------------------------------------------------------------------------------------------------
function beginDeath(e, fast) {
  if (e._dying || e.removed) return;
  e._dying = true; e.alive = false; e.aggro = false;
  e._deathT = 0;
  e._deathDur = fast ? 0.22 : e.def.fall ? e.def.fall : e.boss ? 2.4 : e.elite ? 0.95 : camps.soft(e) ? 0.7 : 0.45;
  if (e._tele) { fxKill(e._tele); e._tele = 0; }
  e._atk = null; e._pass = false;
  e.state = 'dead'; e.stateT = 0;
}

// =============================================================================
// 3. AI
// =============================================================================
const _t = { x: 0, y: 0, z: 0, d: 0, taunt: false };   // current target of the enemy being updated
/** Fill _t with what this enemy is after: the decoy point while taunted, otherwise the hero. */
function aim(e, px, py, pz) {
  const tn = e.taunt;
  if (tn && tn.t > 0) { _t.x = tn.x; _t.z = tn.z; _t.y = heightAt(tn.x, tn.z); _t.taunt = true; }
  else { _t.x = px; _t.y = py; _t.z = pz; _t.taunt = false; }
  _t.d = Math.hypot(_t.x - e.x, _t.z - e.z);
}
function face(e, yaw, rate, dt) {
  const d = angleDelta(e.yaw, yaw), m = rate * dt;
  e.yaw += d > m ? m : d < -m ? -m : d;
}
/** The steepest ground it walks on, in radians (def.climb: a heavy foe keeps to gentler ground than a hero). */
const climbOf = (e) => e.def.climb || C.MAX_WALK_SLOPE;
function canStand(e, x, z) {
  if (!inWorld(x, z, 6) || (e._made && offLot(x, z))) return false;
  const ar = e._arena;
  if (ar) {
    // bosses stay in their arena (moving back toward the centre is always allowed)
    const dx = x - ar.x, dz = z - ar.z, lim = ar.r + 4, d2 = dx * dx + dz * dz;
    if (d2 > lim * lim) { const cx = e.x - ar.x, cz = e.z - ar.z; if (d2 > cx * cx + cz * cz) return false; }
  }
  if (e._flyer) return true;
  const h = heightAt(x, z);
  if (!e._amph && h < -0.8) return false;
  if (slopeAt(x, z) > climbOf(e) && !(e._steep && h <= e._gy)) return false;
  return true;
}
/** Foes with def.climb look a few steps ahead: round the foot of steep rock, always by the same side until the way is clear. False: no way, wait. */
const _way = { x: 0, z: 0 };
const clearAhead = (e, x, z) => canStand(e, e.x + x * 0.7, e.z + z * 0.7) && canStand(e, e.x + x * 2.4, e.z + z * 2.4);
function wayRound(e, dx, dz) {
  _way.x = dx; _way.z = dz; e._blocked = false;
  if (!e.def.climb || e._steep || clearAhead(e, dx, dz)) return true;
  e._blocked = true;
  const first = e._side || e._strafe;
  for (const s of [first, -first]) for (let a = 0.4; a < 2.1; a += 0.4) {
    const c = cos(a), n = sin(a) * s, x = dx * c + dz * n, z = dz * c - dx * n;
    if (clearAhead(e, x, z)) { e._side = s; _way.x = x; _way.z = z; return true; }
  }
  return false;
}
/** You stand where it cannot walk: its beam comes three times as often, and out of the beam's reach it gives up, goes home and mends. */
const BARRED = { after: 2, leave: 9, up: 6 };
function barred(e, dt) {
  if (!e.def.climb) return false;
  e._barT = e._blocked && _t.d > e._pref ? Math.min(BARRED.leave + 1, (e._barT || 0) + dt) : Math.max(0, (e._barT || 0) - dt * 2);
  if (e._barT < BARRED.after) return false;
  let reach = 0; for (let i = 0; i < e.def.attacks.length; i++) if (e.def.attacks[i].kind === 'beam') { e._cd[i] -= dt * 2; reach = e.def.attacks[i].range[1]; }
  if (e._barT < BARRED.leave || e.group !== 'camp' || (_t.d <= reach && _t.y - e.y < BARRED.up)) return false;
  e._barT = 0; dropAggro(e); return true;
}
/** Move along the unit direction (dx, dz) with wall / water / obstacle handling. Returns false when fully blocked. */
function stepMove(e, dx, dz, speed, dt, noResolve) {
  const st = speed * dt;
  if (!(st > 0)) return false;
  let nx = e.x + dx * st, nz = e.z + dz * st;
  if (!canStand(e, nx, nz)) {
    if (canStand(e, nx, e.z)) nz = e.z;
    else if (canStand(e, e.x, nz)) nx = e.x;
    else return false;
  }
  if (!noResolve) { const r = resolve(nx, nz, e.radius); nx = r.x; nz = r.z; }
  e.x = nx; e.z = nz;
  return true;
}

const huntNear = (e) => { const h = G.sys.hunt; return e.group === 'camp' && !!(h && h.quiet && h.quiet(e.x, e.z)); };      // a great beast fights here: they keep out of it
function setAggro(e) {
  if (e.aggro || !e.alive || e.removed || e._dying || e.state === 'dormant' || e.state === 'intro') return;
  if (e._net && !e._net.mine) return;            // co-op: whoever runs this monster decides
  if (huntNear(e)) return;
  if (e._made && !(e._manner && e._struck)) return;             // the player's own creatures fight only when struck, calm ones never
  if (e.state === 'return' && e._noAggroT > 0) return;
  e.aggro = true; e._lostT = 0; e._alertT = 0;
  if (e.state === 'hidden') { e.hidden = false; e._an.pop = 1; setState(e, 'emerge'); fx(e.def.dry ? 'dust' : 'splash', { x: e.x, y: groundAt(e.x, e.z), z: e.z, scale: 1.2 }); }
  else if (e.state === 'idle' || e.state === 'return') setState(e, 'combat');
  e._gcd = 0.3 + rand() * 0.5;
  emit('enemy:aggro', { enemy: e });
  // the rest of the camp notices a moment later
  const cs = e.campId ? campRt[e.campId] : null;
  if (cs) {
    for (let i = 0; i < cs.members.length; i++) {
      const m = cs.members[i];
      if (m !== e && m.alive && !m.aggro && m._alertT <= 0 && Math.hypot(m.x - e.x, m.z - e.z) < 20) m._alertT = 0.25 + rand() * 0.5;
    }
  }
}
function healFull(e) {
  e.hp = e.maxHp;
  if (e.def.shield && !e.boss) setShield(e, e.def.shield.element, e.def.shield.hpFrac);
}
function dropAggro(e) {
  interruptAttack(e, true);
  e.aggro = false; e._alertT = 0; e._noAggroT = 2.2; e._stuckT = 0; e._lostT = 0;
  if (!e._dying && e.state !== 'dormant' && e.state !== 'intro') setState(e, 'return');
}
function arriveHome(e) {
  healFull(e);
  e._stuckT = 0;
  if (e.def.ai === 'lurker' && e.group === 'camp') { setState(e, 'hidden'); e.hidden = true; }
  else setState(e, 'idle');
}

function idle(e, dt, dHero, py) {
  const def = e.def;
  if (e._alertT > 0) { e._alertT -= dt; if (e._alertT <= 0) { setAggro(e); return; } }
  if (e._noAggroT > 0) e._noAggroT -= dt;
  else if (heroUp && dHero < def.aggro && abs(py - e.y) < 8 + e.hover) { setAggro(e); return; }
  if (((def.ai === 'elite' || def.ai === 'shield') && !e._made) || e._rooted) return;   // the big ones stand guard
  e._wanderT -= dt;
  if (e._wanderT <= 0) {
    e._wanderT = 3 + rand() * 5;
    const a = rand() * TAU, r = 1 + rand() * 3.5;
    e._wx = e.spawnX + sin(a) * r; e._wz = e.spawnZ + cos(a) * r;
  }
  const dx = e._wx - e.x, dz = e._wz - e.z, d = Math.hypot(dx, dz);
  if (d > 0.5) {
    if (!stepMove(e, dx / d, dz / d, def.speed * 0.3 * e._slow, dt)) e._wanderT = 0;
    face(e, Math.atan2(dx, dz), def.turn * 0.6, dt);
  }
}
function goHome(e, dt, dHero, px, pz) {
  const def = e.def;
  e.stateT += dt;
  e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.6 * dt);
  if (e._noAggroT > 0) e._noAggroT -= dt;
  const dx = e.spawnX - e.x, dz = e.spawnZ - e.z, d = Math.hypot(dx, dz);
  if (d < 1.2) { arriveHome(e); return; }
  const moved = wayRound(e, dx / d, dz / d) && !e._rooted && stepMove(e, _way.x, _way.z, def.speed * 1.15 * e._slow, dt);
  face(e, Math.atan2(_way.x, _way.z), def.turn, dt);
  e._stuckT = moved ? 0 : e._stuckT + dt;
  if (e._stuckT > 3 || e.stateT > 16) {
    // walled in or fell down a ledge: slip home unseen rather than pace forever
    e.x = e.spawnX; e.z = e.spawnZ; e.y = footY(e, e.x, e.z); e._spawnT = 0;
    arriveHome(e);
    return;
  }
  if (e._noAggroT <= 0 && heroUp && dHero < def.aggro * 0.8 && Math.hypot(px - e.spawnX, pz - e.spawnZ) < def.leash * 0.7) setAggro(e);
}

/** Per-archetype positioning while fighting (attacks are started by fight()). */
/** A great foe does not stay standing on the hero: it steps back until both can see each other again. */
const tooClose = (e) => e.boss && e.radius > 1.5 && _t.d > 0.05 && _t.d < e.radius + 0.4;
function combatMove(e, dt) {
  const def = e.def, d = _t.d;
  const inv = d > 0.001 ? 1 / d : 0, dx = (_t.x - e.x) * inv, dz = (_t.z - e.z) * inv;
  e._strafeT -= dt;
  if (e._strafeT <= 0) { e._strafeT = 1.4 + rand() * 2.2; e._strafe = -e._strafe; }
  const sx = -dz * e._strafe, sz = dx * e._strafe;       // sideways
  let mx = 0, mz = 0, k = 0;
  switch (def.ai) {
    case 'rusher':
      if (d > e._pref + 2.5) { mx = dx; mz = dz; k = 1; }
      else if (d > e._pref + 0.3) { mx = dx + sx * (e._gcd > 0.2 ? 0.8 : 0); mz = dz + sz * (e._gcd > 0.2 ? 0.8 : 0); k = 0.9; }
      else if (d < e._pref * 0.45) { mx = -dx; mz = -dz; k = 0.5; }
      else if (e._gcd > 0.25) { mx = sx; mz = sz; k = 0.45; }
      break;
    case 'ranged': {
      const keep = def.keepRange || 10;
      if (d < keep - 3.5) { mx = -dx + sx * 0.4; mz = -dz + sz * 0.4; k = 0.9; }
      else if (d > keep + 2.5) { mx = dx; mz = dz; k = 1; }
      else { mx = sx; mz = sz; k = 0.4; }
      break;
    }
    case 'flyer': {
      // drift around the target on a lazy orbit
      e._orbit += dt * 0.55 * e._strafe;
      const ox = _t.x + sin(e._orbit) * 8 - e.x, oz = _t.z + cos(e._orbit) * 8 - e.z, od = Math.hypot(ox, oz);
      if (od > 0.8) { mx = ox / od; mz = oz / od; k = Math.min(1, od / 3); }
      break;
    }
    case 'exploder': mx = dx; mz = dz; k = 1; break;
    case 'stalker':
      if (e._retreatT > 0) { e._retreatT -= dt; mx = -dx + sx * 0.5; mz = -dz + sz * 0.5; k = 1; }
      else { const err = clamp((d - 7) / 2.5, -1, 1); mx = dx * err + sx * 0.9; mz = dz * err + sz * 0.9; k = 0.8; }
      break;
    case 'lurker':
      if (d > 13) { mx = dx; mz = dz; k = 0.9; }
      else if (d > 5) { mx = sx; mz = sz; k = 0.35; }
      break;
    default:   // shield, elite, boss: walk it down
      if (d > e._pref) { mx = dx; mz = dz; k = 1; }
      else if (e._flyer && e._gcd > 0.2) { mx = sx; mz = sz; k = 0.35; }
      else if (tooClose(e)) { mx = -dx; mz = -dz; k = 0.9; }
  }
  if (k > 0 && !e._rooted) {
    const len = Math.hypot(mx, mz);
    if (len > 0.001 && wayRound(e, mx / len, mz / len) && !stepMove(e, _way.x, _way.z, def.speed * k * e._slow * e._speedMul, dt)) e._strafe = -e._strafe;
  }
  face(e, Math.atan2(_t.x - e.x, _t.z - e.z), def.turn, dt);
}

function fight(e, dt, dHero) {
  const def = e.def;
  // leash and lost interest
  if (e.group === 'camp') {
    const far = dHero > def.aggro * 2 + 14 && !_t.taunt;
    e._lostT = far ? e._lostT + dt : 0;
    if (!heroUp || huntNear(e) || e._lostT > 4 || Math.hypot(e.x - e.spawnX, e.z - e.spawnZ) > def.leash) { dropAggro(e); return; }
  } else if (e.group === 'summon') {
    if (!heroUp || dHero > 70) { dropAggro(e); return; }
  }
  combatMove(e, dt);
  if (barred(e, dt)) return;
  e._gcd -= dt;
  if (e._gcd <= 0) {
    const i = chooseAttack(e, _t.d);
    if (i < 0) { e._gcd = 0.15; return; }
    const a = def.attacks[i];
    // directional attacks need the enemy to be roughly facing its target first
    if (DIRECTIONAL[a.kind] && abs(angleDelta(e.yaw, Math.atan2(_t.x - e.x, _t.z - e.z))) > 0.9) { e._gcd = 0.08; return; }
    startAttack(e, i);
  }
}

// =============================================================================
// 4. ATTACKS — choose → windup (telegraph) → strike → active → recover
// =============================================================================
const DIRECTIONAL = { melee: 1, lunge: 1, beam: 1, swoop: 1, shoot: 1 };
const LOCKED = { melee: 1, lunge: 1, beam: 1, swoop: 1 };      // aim is fixed when the wind-up starts (dodgeable)
const RAIN_WARN = 0.85, BURROW_WARN = 0.7;
const _evAtk = { enemy: null, attack: null, phase: 'windup' };

function countSummons(owner) {
  const list = G.enemies;
  let n = 0;
  for (let i = 0; i < list.length; i++) { const m = list[i]; if (m._owner === owner && m.alive && !m.removed) n++; }
  return n;
}
function usable(e, a, i, d, now) {
  if (a.call && i !== e._phaseCall) return false;
  if (e._cd[i] > now) return false;
  if (e._allowed && e._allowed.indexOf(a.id) < 0) return false;
  if (d < a.range[0] || d > a.range[1]) return false;
  if (a.below && e.hp > e.maxHp * a.below) return false;                    // kept for when it is worn
  if (a.last && e.shield && e.shield.hp > 0) return false;                 // behind a shield nobody could break it
  switch (a.kind) {
    case 'summon': return countSummons(e) < (a.max || 3);
    case 'shieldUp': return !!e.def.shield && (!e.shield || e.shield.hp <= 0);
    case 'lunge': case 'swoop': case 'burrow': return !e._rooted;
    default: return true;
  }
}
/** Weighted pick among the attacks that are off cooldown, allowed in this phase and in range. -1 = none. */
function chooseAttack(e, d) {
  const atks = e.def.attacks, now = G.time.now;
  const opening = e._phaseCall;
  if (opening >= 0 && usable(e, atks[opening], opening, d, now)) return opening;
  let total = 0, last = -1;
  for (let i = 0; i < atks.length; i++) if (usable(e, atks[i], i, d, now)) { total += atks[i].weight || 1; last = i; }
  if (last < 0) return -1;
  let r = rand() * total;
  for (let i = 0; i < atks.length; i++) {
    if (!usable(e, atks[i], i, d, now)) continue;
    r -= atks[i].weight || 1;
    if (r <= 0) return i;
  }
  return last;
}

function startAttack(e, i, order) {
  let a = e.def.attacks[i];
  e._atk = a; e._atkI = i; e._atkN = (e._atkN || 0) + 1;
  setState(e, 'windup');
  e._aimYaw = order ? order.y : Math.atan2(_t.x - e.x, _t.z - e.z);
  if (e._net) coopSeed(e, i, order);             // co-op: same random numbers for everybody, and tell the others
  // Roll once from the shared attack seed. The pose, warning and strike read the same duration.
  if (a.windup >= 0.36 && !a.last && a.lands == null && ['melee', 'lunge', 'slam', 'spin'].includes(a.kind)) {
    const windup = Math.max(0.32, a.windup * (0.8 + 0.55 * (e._rnd || rand)()));
    e._atk = a = { ...a, windup };
  }
  e._sub = 0; e._subT = 0; e._hitDone = false; e._dive = 0; e._pass = false;
  if (a.kind === 'lunge') e._dash = Math.max(0, Math.min(a.dist, _t.d - a.reach * 0.55));
  if (a.kind === 'beam') {
    // sweeping beams start beside the target and rake across it
    e._sweepDir = e._strafe;
    e._beamYaw = a.sweep ? e._aimYaw - e._sweepDir * Math.min(1.0, a.sweep * 0.25) : e._aimYaw;
  }
  if (a.call) {
    // The lead sends the regular attack order. All screens play the warning, and
    // consume the opener even if the cast is interrupted or the lead changes.
    e._phaseCall = -1;
    e._callYaw = e._aimYaw;
    if (Math.hypot(e.x - G.player.pos.x, e.z - G.player.pos.z) < 65) {
      emit('toast', { text: a.call, kind: 'warn', icon: 'boss' });
      for (const side of [-1, 1]) {
        const point = callPoint(e, side);
        fx('ring', { ...point, radius: 2.2, width: 0.35, speed: 1.6, dur: a.windup, element: a.element });
        if (G.settings?.flashes !== 'reduced') fx('chain', {
          x: e.x, y: e.y + e.height * 0.72, z: e.z, tx: point.x, ty: point.y, tz: point.z,
          element: a.element, dur: 0.45, scale: 1.3,
        });
      }
    }
  }
  _evAtk.enemy = e; _evAtk.attack = a; _evAtk.phase = 'windup';
  emit('enemy:attack', _evAtk);
  e._tele = telegraph(e, a);
  if (a.last) drama.last.begin(e, a.last);
}
/** Ground warning for the attack being wound up (0 when the wind-up pose alone is the tell). */
function telegraph(e, a) {
  const x = e.x, z = e.z, y = groundAt(x, z), element = a.element, dur = a.windup;
  switch (a.kind) {
    case 'melee':
      return fx('telegraph', { shape: 'cone', x, y, z, yaw: e._aimYaw, radius: a.reach, arc: a.arc, dur, element });
    case 'lunge': return fx('telegraph', { shape: 'line', x, y, z, yaw: e._aimYaw, length: e._dash + a.reach, width: Math.max(1.2, e.radius * 2), dur: dur + a.active, element });
    case 'explode': case 'slam': case 'spin': return fx('telegraph', { shape: 'circle', x, y, z, radius: a.radius, dur, element });
    case 'beam': return fx('telegraph', { shape: 'line', x, y, z, yaw: e._beamYaw, length: a.length, width: a.width, dur, element });
    case 'swoop': return fx('telegraph', { shape: 'line', x, y, z, yaw: e._aimYaw, length: a.dist, width: a.width, dur: dur + a.active * 0.5, element });
    case 'nova': return fx('telegraph', { shape: 'ring', x, y, z, radius: e.radius + 2.2, width: a.width, dur, element });
    case 'pull': return fx('telegraph', { shape: 'circle', x, y, z, radius: a.then ? a.then.radius : 6, dur: dur + a.active, element });
    default: return 0;
  }
}
/** Nothing ordinary ends a last resort: only its own weak spot, or a parry (worldboss/drama.js). */
const holdsOn = (e) => !!(e._atk && e._atk.last) && (e.state === 'windup' || e.state === 'active') && !drama.last.broken(e);
/** Abort the current attack (stagger, freeze, leash, phase change). */
function interruptAttack(e, quiet) {
  const a = e._atk;
  if (!a) return;
  if (e._tele) { fxKill(e._tele); e._tele = 0; }
  if (a.last) drama.last.end(e, true);
  if (a.kind === 'burrow' && e.hidden) { e.hidden = false; e._an.pop = 1; }
  e._cd[e._atkI] = G.time.now + (a.last ? a.cd : quiet ? 0.5 : Math.min(a.cd, 6) * 0.4 + 0.4);          // a last resort is not tried again at once
  e._atk = null; e._atkI = -1; e._dive = 0; e._pass = false;
  if (e.state === 'windup' || e.state === 'active' || e.state === 'recover') setState(e, 'combat');
  e._gcd = 0.4;
}

function windup(e, dt) {
  const a = e._atk;
  e.stateT += dt;
  if (!LOCKED[a.kind]) e._aimYaw = Math.atan2(_t.x - e.x, _t.z - e.z);
  face(e, a.kind === 'beam' ? e._beamYaw : e._aimYaw, Math.max(e.def.turn * 2.5, 6), dt);
  if (a.last) {                                  // a last resort: it can be broken off, and it draws the hero in (worldboss/drama.js)
    if (drama.last.broken(e)) { e.staggerT = Math.max(e.staggerT, a.last.open || 3.4); interruptAttack(e, false); return; }
    drawIn(e, a.last.draw, dt);
  }
  if (e.stateT >= a.windup) strike(e, a);
}
/** The hero is pulled towards its mouth: walking away holds it off, running wins. */
function drawIn(e, pull, dt) {
  e._subT -= dt;
  if (!pull || e._subT > 0 || e.stateT < 0.5) return;
  e._subT = 0.2;
  const p = G.player.pos, d = Math.hypot(p.x - e.x, p.z - e.z), pl = G.sys.player;
  if (d < e.radius + 2 || d > 22 || !pl || !pl.knockback) return;
  try { pl.knockback((e.x - p.x) / d, (e.z - p.z) / d, pull); } catch (err) { warnOnce('player.knockback', err); }
}

function fireShots(e, a) {
  const n = a.count || 1, spread = a.spread || 0, yaw = e._aimYaw;
  const ox = e.x + sin(yaw) * e.radius * 0.8, oz = e.z + cos(yaw) * e.radius * 0.8, oy = e.y + e.height * 0.7;
  const d = Math.max(0.5, Math.hypot(_t.x - ox, _t.z - oz)), fly = d / a.speed;
  // aim at the chest; lift the shot to cancel its own gravity drop
  const pitch = clamp(Math.atan2(_t.y + 1.0 - oy + 0.5 * (a.gravity || 0) * fly * fly, d), -1.1, 1.1);
  const cp = cos(pitch), sp = sin(pitch);
  for (let i = 0; i < n; i++) {
    const y2 = yaw + (n > 1 ? (i / (n - 1) - 0.5) * spread : 0);
    shoot({ owner: 'enemy', src: e, x: ox, y: oy, z: oz, dx: sin(y2) * cp, dy: sp, dz: cos(y2) * cp, speed: a.speed, radius: a.radius || 0.35,
      life: a.life || 2.5, gravity: a.gravity || 0, homing: a.homing || 0, element: a.element || 'none', visual: a.visual || 'pebble',
      dmg: a.dmg, kind: 'enemy', heavy: false });
  }
}
function fireLob(e, a) {
  const tx = _t.x, tz = _t.z, ox = e.x + sin(e.yaw) * e.radius * 0.6, oz = e.z + cos(e.yaw) * e.radius * 0.6;
  shoot({ owner: 'enemy', src: e, x: ox, y: e.y + e.height * 0.8, z: oz, lob: { tx, tz, flight: a.flight }, speed: Math.hypot(tx - ox, tz - oz) / a.flight,
    radius: 0.5, life: a.flight + 0.6, aoe: a.aoe, element: a.element || 'none', visual: a.visual || 'tideGlob', dmg: a.dmg, kind: 'enemy', heavy: a.aoe >= 5 });
  fx('telegraph', { shape: 'circle', x: tx, y: groundAt(tx, tz), z: tz, radius: a.aoe, dur: a.flight, element: a.element });
}
/** One radial ring of bullets (Noctyra's Starfall). */
function fireRing(e, a, offset) {
  const n = a.perWave || 12, y = groundAt(e.x, e.z) + 1.0;
  for (let i = 0; i < n; i++) {
    const ang = offset + (i / n) * TAU;
    shoot({ owner: 'enemy', src: e, x: e.x + sin(ang) * e.radius, y, z: e.z + cos(ang) * e.radius, dx: sin(ang), dy: 0, dz: cos(ang), speed: a.speed,
      radius: a.radius || 0.5, life: a.life || 3, gravity: 0, homing: 0, element: a.element || 'none', visual: a.visual || 'starBolt', dmg: a.dmg, kind: 'enemy', heavy: false });
  }
}
// Put one gate on each flank. Turn inward near the rim so the helpers can join the fight.
function callPoint(e, side) {
  const ar = e._arena, radius = e.radius + 3.5;
  const nearEdge = ar && Math.hypot(e.x - ar.x, e.z - ar.z) + radius > ar.r;
  const yaw = nearEdge ? Math.atan2(ar.x - e.x, ar.z - e.z) : e._callYaw;
  let x = e.x, z = e.z;
  for (const offset of [1, 0.65, 0.32]) {
    x = e.x + sin(yaw + side * offset) * radius;
    z = e.z + cos(yaw + side * offset) * radius;
    if (heightAt(x, z) >= -0.6 && slopeAt(x, z) <= 0.7) break;
  }
  return { x, y: groundAt(x, z) + 0.1, z };
}
function doSummon(e, a) {
  let have = countSummons(e);
  const max = a.max || 3, lvl = Math.max(1, e.level - 2), asked = [];
  if (e._net && !e._net.mine) return;            // co-op: the server sends them
  let slot = 0;
  for (let k = 0; k < a.adds.length && have < max; k++) {
    for (let c = 0; c < a.adds[k].count && have < max; c++) {
      let x, z;
      if (a.call) ({ x, z } = callPoint(e, slot++ ? 1 : -1));
      else {
        const ang = rand() * TAU, r = e.radius + 2.2 + rand() * 2.5;
        x = e.x + sin(ang) * r; z = e.z + cos(ang) * r;
        if (heightAt(x, z) < -0.6 || slopeAt(x, z) > 0.7) { x = e.x + sin(ang) * (e.radius + 1.2); z = e.z + cos(ang) * (e.radius + 1.2); }
      }
      if (e._net) { asked.push([k, x, z]); have++; continue; }
      const m = spawnAt(a.adds[k].def, x, z, lvl, { group: 'summon' });
      if (!m) continue;
      m._owner = e; m._arena = e._arena; if (e._made) { m._made = -1; m._manner = 1; m._struck = true; }
      setAggro(m);
      fx('elemBurst', { x: m.x, y: m.y + 0.5, z: m.z, element: m.def.element || e.def.element || 'none', radius: 1.2 });
      have++;
    }
  }
  if (asked.length) coop.send('adds', e, asked);
}
function beamFx(e, a, yaw, dur) {
  const y = e.y + Math.min(e.height * 0.6, 2.4), r = Math.min(e.radius, 2.2);
  fx('beam', { x: e.x + sin(yaw) * r, y, z: e.z + cos(yaw) * r, tx: e.x + sin(yaw) * a.length, ty: groundAt(e.x + sin(yaw) * a.length, e.z + cos(yaw) * a.length) + 1.0,
    tz: e.z + cos(yaw) * a.length, radius: a.width * 0.5, dur, element: a.element });
}

function strike(e, a) {
  const an = e._an, gy = groundAt(e.x, e.z), knock = e.boss ? 8 : e.elite ? 6 : 4;
  an.st = 1;
  e._tele = 0;                                   // wind-up telegraphs end by themselves
  e._actDur = Math.max(a.active || 0.15, 0.05);
  e._sub = 0; e._subT = 0; e._hitDone = false;
  setState(e, 'active');
  if (a.kind !== 'lunge') {
    _evAtk.enemy = e; _evAtk.attack = a; _evAtk.phase = 'strike';
    emit('enemy:attack', _evAtk);
  }
  switch (a.kind) {
    case 'melee':
      hitArc(e, a, e.x, e.z, e._aimYaw, a.reach, a.arc, 1, knock, e.boss || e.elite);   // fx.js draws the swipe on the strike event
      break;
    case 'lunge': e._dashLeft = e._dash; e._pass = true; break;
    case 'shoot':
      fireShots(e, a); e._sub = 1;
      e._actDur = Math.max(e._actDur, ((a.burst || 1) - 1) * (a.interval || 0.3) + 0.1);
      break;
    case 'lob': fireLob(e, a); break;
    case 'explode':
      fx('elemBurst', { x: e.x, y: e.y + 0.5, z: e.z, element: a.element, radius: a.radius });
      fx('ring', { x: e.x, y: gy, z: e.z, radius: a.radius, dur: 0.35, element: a.element });
      shake(0.3, 0.25);
      hitCircle(e, a, e.x, e.z, a.radius, 1, 7, true, false);
      if (e._net) { if (e._net.mine) coop.send('fuse', e); break; }
      // the fuse ran out: it is gone, without drops, XP or a kill credit
      e.hp = 0; e.alive = false;
      beginDeath(e, true);
      campKill(e);
      break;
    case 'slam':
      fx('ring', { x: e.x, y: gy, z: e.z, radius: a.radius, dur: 0.35, element: a.element });
      shake(e.boss ? 0.6 : 0.35, 0.3);
      if (a.ring) addRing(e, a, e.x, e.z, a.ring.speed, a.ring.maxR, a.ring.width, 0.05, a.radius);       // the wave begins where the blow ends: never both at once
      hitCircle(e, a, e.x, e.z, a.radius, 1, knock + 2, true, false);
      break;
    case 'spin': e._tickDt = e._actDur / Math.max(1, a.ticks || 4); break;
    case 'beam':
      if (!a.sweep) { beamFx(e, a, e._beamYaw, e._actDur); shake(0.25, 0.2); }
      break;
    case 'swoop': e._sx = e.x; e._sz = e.z; e._pass = true; break;
    case 'summon': doSummon(e, a); break;
    case 'rain': e._actDur = Math.max(e._actDur, (a.count || 1) * (a.interval || 0.3) + 0.1); break;
    case 'nova':
      for (let i = 0; i < (a.rings || 1); i++) addRing(e, a, e.x, e.z, a.speed, a.maxR, a.width, i * (a.interval || 0), e.radius * 0.5);
      shake(e.boss ? 0.5 : 0.25, 0.3);
      break;
    case 'pull': break;
    case 'burrow':
      e.hidden = true;
      break;
    case 'volley': e._actDur = Math.max(e._actDur, (a.waves || 1) * (a.interval || 0.5) + 0.1); e._orbit = (e._rnd || rand)() * TAU; break;
    case 'shieldUp':
      setShield(e, a.element && a.element !== 'none' ? a.element : e.def.shield.element, a.hpFrac || 0.5);
      fx('elemBurst', { x: e.x, y: e.y + e.height * 0.5, z: e.z, element: e.shield.element, radius: e.radius + 1 });
      if (e._net && e._net.mine) coop.send('ward', e);
      break;
    default: break;
  }
}

function toRecover(e) {
  const a = e._atk;
  if (!a) return;
  if (a.last) { const got = drama.last.broken(e); drama.last.end(e, got); if (got) e.staggerT = Math.max(e.staggerT, a.last.open || 3.4); }
  e._cd[e._atkI] = G.time.now + a.cd;
  e._pass = false; e._dive = 0;
  setState(e, 'recover');
}
function active(e, dt, px, pz, dHero) {
  const a = e._atk, def = e.def;
  e.stateT += dt;
  switch (a.kind) {
    case 'lunge': {
      const sp = e._dash / Math.max(0.05, a.active);
      if (e._dashLeft > 0) {
        if (_t.d < a.reach * 0.55 + e.radius * 0.3 || e._rooted || !stepMove(e, sin(e._aimYaw), cos(e._aimYaw), sp, dt)) e._dashLeft = 0;
        else e._dashLeft -= sp * dt;
      }
      if (e._dashLeft <= 0 || e.stateT >= e._actDur) {
        e._an.st = 1;
        e.yaw = e._aimYaw;
        _evAtk.enemy = e; _evAtk.attack = a; _evAtk.phase = 'strike';
        emit('enemy:attack', _evAtk);                // a lunge "strikes" where the dash ends
        hitArc(e, a, e.x, e.z, e._aimYaw, a.reach, a.arc, 1, e.boss ? 8 : 6, e.boss || e.elite);
        toRecover(e);
        return;
      }
      break;
    }
    case 'shoot':
      face(e, Math.atan2(_t.x - e.x, _t.z - e.z), def.turn * 2, dt);
      if (e._sub < (a.burst || 1)) {
        e._subT += dt;
        if (e._subT >= (a.interval || 0.3)) { e._subT = 0; e._sub++; e._aimYaw = Math.atan2(_t.x - e.x, _t.z - e.z); e._an.st = 1; fireShots(e, a); }
      }
      break;
    case 'spin':
      if (!e._rooted && _t.d > 1.2) stepMove(e, (_t.x - e.x) / _t.d, (_t.z - e.z) / _t.d, (a.moveSpeed || 3) * e._slow, dt);
      e._subT -= dt;
      if (e._subT <= 0 && e._sub < (a.ticks || 4)) {
        e._subT += e._tickDt; e._sub++;
        fx('slash', { x: e.x, y: e.y + e.height * 0.4, z: e.z, yaw: e.yaw + e._sub * 1.3, radius: a.radius, arc: TAU, element: a.element });
        hitCircle(e, a, e.x, e.z, a.radius, 1, 5, false, false);
      }
      break;
    case 'beam':
      if (a.sweep) {
        e._beamYaw += e._sweepDir * (a.sweep / e._actDur) * dt;
        e.yaw = e._beamYaw;
        e._subT -= dt;
        if (e._subT <= 0) { e._subT = 0.09; beamFx(e, a, e._beamYaw, 0.15); }
        if (!e._hitDone && hitLine(e, a, e.x, e.z, e._beamYaw, a.length, a.width, 1, 6, true)) e._hitDone = true;   // one pass, one blow
      } else if (!e._hitDone && hitLine(e, a, e.x, e.z, e._beamYaw, a.length, a.width, 1, 7, true)) e._hitDone = true;
      break;
    case 'swoop': {
      const u = clamp01(e.stateT / e._actDur);
      const nx = e._sx + sin(e._aimYaw) * a.dist * u, nz = e._sz + cos(e._aimYaw) * a.dist * u;
      if (inWorld(nx, nz, 6)) { e.x = nx; e.z = nz; }
      e._dive = sin(u * PI);
      if (!e._hitDone && hitCircle(e, a, e.x, e.z, a.width * 0.5 + 0.2, 1, 5, false, false)) e._hitDone = true;
      break;
    }
    case 'rain':
      e._subT -= dt;
      if (e._sub < (a.count || 1) && e._subT <= 0) {
        e._subT = a.interval || 0.3;
        // the first one lands right on the target, the rest scatter around it
        const rn = e._rnd || rand, ang = rn() * TAU, r = e._sub === 0 ? 0 : Math.sqrt(rn()) * (a.spreadR || 6);
        addBlast(e, a, _t.x + sin(ang) * r, _t.z + cos(ang) * r, a.radius, RAIN_WARN);
        e._sub++;
      }
      break;
    case 'pull':
      e._subT -= dt;
      if (e._subT <= 0) {
        e._subT = 0.2;
        const pl = G.sys.player;
        if (e._net) { px = G.player.pos.x; pz = G.player.pos.z; dHero = Math.hypot(px - e.x, pz - e.z); }   // co-op: it drags every hero, each on their own screen
        if (pl && pl.knockback && dHero < a.radius && dHero > 1.5 + e.radius) {
          try { pl.knockback((e.x - px) / dHero, (e.z - pz) / dHero, a.strength); } catch (err) { warnOnce('player.knockback', err); }
        }
      }
      if (e.stateT >= e._actDur) {
        const r = a.then ? a.then.radius : 6;
        fx('elemBurst', { x: e.x, y: e.y + 1, z: e.z, element: a.element, radius: r });
        fx('ring', { x: e.x, y: groundAt(e.x, e.z), z: e.z, radius: r, dur: 0.4, element: a.element });
        shake(0.7, 0.4);
        hitCircle(e, a, e.x, e.z, r, 1, 10, true, false);
      }
      break;
    case 'burrow': {
      const lockAt = Math.max(0.1, e._actDur - BURROW_WARN);
      if (!e._hitDone) {
        if (e.stateT < lockAt) {
          // tunnel toward the target fast enough to arrive just before surfacing
          if (_t.d > 0.8) stepMove(e, (_t.x - e.x) / _t.d, (_t.z - e.z) / _t.d, Math.min(16, Math.max(def.speed * 2.5, _t.d / Math.max(0.1, lockAt - e.stateT))), dt, true);
        } else {
          e._hitDone = true;
          fx('telegraph', { shape: 'circle', x: e.x, y: groundAt(e.x, e.z), z: e.z, radius: a.emergeRadius, dur: Math.max(0.1, e._actDur - e.stateT), element: a.element });
        }
      }
      if (e.stateT >= e._actDur) {
        e.hidden = false; e._an.pop = 1; e._an.st = 1;
        fx(e.def.dry ? 'dust' : 'splash', { x: e.x, y: groundAt(e.x, e.z), z: e.z, scale: 1.6 });
        fx('elemBurst', { x: e.x, y: e.y + 0.4, z: e.z, element: a.element, radius: a.emergeRadius * 0.7 });
        hitCircle(e, a, e.x, e.z, a.emergeRadius, 1, 7, true, false);
      }
      break;
    }
    case 'volley':
      e._subT -= dt;
      if (e._sub < (a.waves || 1) && e._subT <= 0) {
        e._subT = a.interval || 0.5;
        e._an.st = 1;
        fireRing(e, a, e._orbit + e._sub * (a.spin || 0));
        e._sub++;
      }
      break;
    default: break;
  }
  if (e.state === 'active' && e.stateT >= e._actDur) toRecover(e);
}
function recover(e, dt) {
  const a = e._atk;
  e.stateT += dt;
  if (!a) { setState(e, 'combat'); return; }
  if (a.last && drama.last.late(e)) { e.staggerT = Math.max(e.staggerT, a.last.open || 3.4); interruptAttack(e, false); setState(e, 'combat'); return; }
  face(e, Math.atan2(_t.x - e.x, _t.z - e.z), e.def.turn * 0.5, dt);
  if (tooClose(e) && !e._rooted && e.stateT > a.recover * 0.5 / e._speedMul && (!e._net || e._net.mine)) stepMove(e, (e.x - _t.x) / _t.d, (e.z - _t.z) / _t.d, e.def.speed * 0.8 * e._slow, dt);
  if (a.chain && e._phase >= 2 && e.stateT > 0.25 && e._chainN !== e._atkN && (!e._net || e._net.mine)) {       // desperate: one blow runs into the next
    e._chainN = e._atkN;                                                               // decided once for each blow
    const i = e.def.attacks.findIndex((q) => q.id === a.chain), q = e.def.attacks[i];
    if (q && _t.d <= q.range[1] && rand() < 0.7) { startAttack(e, i); return; }
  }
  if (e.stateT >= a.recover / e._speedMul) {
    e._atk = null; e._atkI = -1;
    setState(e, 'combat');
    e._gcd = e.elite || e.boss ? 0.25 + rand() * 0.35 : 0.5 + rand() * 0.7;
    if (e.def.ai === 'stalker') e._retreatT = 0.8 + rand() * 0.6;
  }
}

// =============================================================================
// 5. HAZARDS — attack zones that outlive the attacker's animation (ground rings, delayed blasts)
// =============================================================================
const hazards = makePool(() => ({ type: 'ring', src: null, a: null, x: 0, y: 0, z: 0, r: 0, speed: 0, maxR: 0, width: 0, radius: 0, delay: 0, hit: false, started: false }));
/** Expanding ground ring (jump over it). Starts after `delay` at radius r0 and dies at maxR. */
function addRing(src, a, x, z, speed, maxR, width, delay, r0) {
  const h = hazards.get();
  h.type = 'ring'; h.src = src; h.a = a; h.x = x; h.z = z; h.y = groundAt(x, z);
  h.r = r0 || 0; h.speed = speed || 8; h.maxR = maxR || 10; h.width = width || 1.2; h.delay = delay || 0; h.hit = false; h.started = false;
}
/** Telegraphed circle that detonates after `delay`. */
function addBlast(src, a, x, z, radius, delay) {
  const h = hazards.get();
  h.type = 'blast'; h.src = src; h.a = a; h.x = x; h.z = z; h.y = groundAt(x, z);
  h.radius = radius || 3; h.delay = delay; h.hit = false; h.started = false;
  fx('telegraph', { shape: 'circle', x, y: h.y, z, radius: h.radius, dur: delay, element: a.element });
}
/** Ground waves and strikes from above that are on their way: src/timing shows when they reach the hero. */
export const hazardList = () => hazards.active;
function clearHazardsOf(src) {
  const act = hazards.active;
  for (let i = act.length - 1; i >= 0; i--) if (act[i].src === src) hazards.release(act[i]);
}
function updateHazards(dt) {
  const act = hazards.active;
  for (let i = act.length - 1; i >= 0; i--) {
    const h = act[i], a = h.a;
    if (h.delay > 0) { h.delay -= dt; if (h.delay > 0) continue; }
    if (h.type === 'ring') {
      if (!h.started) {
        h.started = true;
        fx('ring', { x: h.x, y: h.y, z: h.z, radius: h.maxR, speed: h.speed, dur: (h.maxR - h.r) / h.speed, width: h.width, element: a.element });
      }
      h.r += h.speed * dt;
      if (!h.hit && hitRing(h.src, a, h.x, h.z, h.r, h.width, 1, 5)) h.hit = true;
      if (h.r >= h.maxR) hazards.release(h);
    } else {
      if (a.element === 'volt') fx('lightning', { x: h.x, y: h.y, z: h.z, element: a.element });
      else fx('pillar', { x: h.x, y: h.y, z: h.z, radius: h.radius * 0.6, dur: 0.45, element: a.element });
      fx('elemBurst', { x: h.x, y: h.y + 0.4, z: h.z, radius: h.radius, element: a.element });
      hitCircle(h.src, a, h.x, h.z, h.radius, 1, 5, false, false);
      hazards.release(h);
    }
  }
}

// =============================================================================
// 6. PER-ENEMY UPDATE (timers, statuses, state machine, body, visuals)
// =============================================================================
function updateEnemy(e, dt, px, py, pz) {
  if (e._dying) {
    e._deathT += dt;
    if (e._deathT >= e._deathDur) { removeEnemy(e); return; }
    updateVisual(e, dt, 0);
    return;
  }
  if (!e.alive) { beginDeath(e); campKill(e); if (e.boss) onBossKilled(e); return; }   // killed without an 'enemy:killed' reaching us
  const def = e.def;
  // ---- impulses set by combat
  if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 5);
  if (e.staggerT > 0) e.staggerT = Math.max(0, e.staggerT - dt);
  if (e.knockX !== 0 || e.knockZ !== 0) {
    if (!e.boss && !e.hidden && !e._pass) push.slide(e, dt, (x, z) => canStand(e, x, z), (x, z) => resolve(x, z, e.radius));
    else e.knockX = e.knockZ = 0;
  }
  // ---- statuses (combat owns them; we only obey)
  let stun = e.staggerT > 0, rooted = false, slow = 0, frozen = false;
  const sts = e.statuses;
  for (const id in sts) {
    const s = sts[id], sd = STATUSES[id];
    if (!s || !sd || !(s.t > 0)) continue;
    if (sd.kind === 'stun') { stun = true; if (id === 'frozen') frozen = true; }
    else if (sd.kind === 'root') rooted = true;
    else if (sd.kind === 'slow') slow = Math.max(slow, s.power || 0);
  }
  if (e.state === 'dormant' || e.state === 'intro' || holdsOn(e)) { stun = false; frozen = false; e.staggerT = 0; }
  e._stun = stun; e._frozen = frozen; e._rooted = rooted; e._slow = 1 - clamp(slow, 0, 0.9);
  if (e._spawnT < SPAWN_IN) e._spawnT += dt;

  // ---- a strong foe without an arena still changes for good when it is worn (data.js: worn). Read from its health, so every screen agrees
  if (def.worn) {
    const low = e.hp <= e.maxHp / 3;
    if (low && e._phase < 2 && !holdsOn(e)) {
      e._phase = 2; e._speedMul = def.worn.speedMul || 1; e.staggerT = Math.max(e.staggerT, 1.5); e._stun = stun = true;
      fx('elemBurst', { x: e.x, y: e.y + def.height * 0.55, z: e.z, radius: 2.6, element: def.element }); fx('ring', { x: e.x, y: e.y, z: e.z, radius: 7, speed: 12, dur: 0.55, width: 0.7, element: def.element }); shake(0.3, 0.35);
    } else if (e._phase >= 2 && e.hp > e.maxHp * 0.6) { e._phase = 0; e._speedMul = 1; }
  }

  aim(e, px, py, pz);
  const dHero = Math.hypot(px - e.x, pz - e.z);

  if (stun) {
    // staggered / frozen: no thinking; a wind-up or strike in progress is lost
    if (e.state === 'windup' || e.state === 'active') interruptAttack(e, false);
  } else {
    switch (e.state) {
      case 'dormant': break;
      case 'intro':
        e.stateT += dt;
        e._an.intro = clamp01(e.stateT / e._introDur);
        face(e, Math.atan2(px - e.x, pz - e.z), 2.5, dt);
        if (e.stateT >= e._introDur) { e.invuln = false; e._an.intro = 0; setState(e, 'combat'); e._gcd = 0.5; }
        break;
      case 'hidden':
        if (e._alertT > 0) { e._alertT -= dt; if (e._alertT <= 0) setAggro(e); }
        else if (heroUp && dHero < def.aggro && abs(py - e.y) < 6) setAggro(e);
        break;
      case 'emerge':
        e.stateT += dt;
        if (e.stateT > 0.55) setState(e, 'combat');
        break;
      case 'idle':
        if (_t.taunt && _t.d < 30) setAggro(e);      // a decoy calls them over
        else idle(e, dt, dHero, py);
        break;
      case 'return': goHome(e, dt, dHero, px, pz); break;
      case 'combat': fight(e, dt, dHero); break;
      case 'windup': windup(e, dt); break;
      case 'active': active(e, dt, px, pz, dHero); break;
      case 'recover': recover(e, dt); break;
      default: setState(e, e.aggro ? 'combat' : 'idle');
    }
  }
  if (e.removed) return;
  // far-away strays that belong to no camp just fade from the world
  if (!e._net && !e.campId && !e.boss && !e.aggro && dHero > C.ENEMY_DESPAWN_RANGE) { removeEnemy(e); return; }

  // ---- body: stick to the ground (or hover), remember the footing for the wall test
  const gh = heightAt(e.x, e.z);
  e._gy = gh;
  e._steep = !e._flyer && slopeAt(e.x, e.z) > climbOf(e);
  let ty = e._flyer ? Math.max(gh, 0) + e.hover : e._amph ? Math.max(gh, -0.3) : gh;
  if (e._dive > 0) ty -= Math.max(0, e.hover - 0.7) * e._dive;
  e.y = e._flyer ? damp(e.y, ty, e._dive > 0 ? 16 : 6, dt) : damp(e.y, ty, 16, dt);
  const air = push.fly(e, dt);                                  // thrown by a blow (src/worlds/dwamptopia/battles/push/)
  if (air > 0) e.y = ty + air;
  updateVisual(e, dt, e._net ? Math.hypot(G.player.pos.x - e.x, G.player.pos.z - e.z) : dHero);
}

const moteMats = {}, bubbleMats = {};
/** Elemental shell: clear in the middle, a crisp two-step cel rim and a slow band of light, so the enemy stays readable. */
function bubbleMat(el) {
  if (bubbleMats[el]) return bubbleMats[el];
  return (bubbleMats[el] = new THREE.ShaderMaterial({
    uniforms: { uC: { value: new THREE.Color(elemColor(el)) } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY;\nvoid main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vY = position.y + position.x * 0.35; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uC; varying vec3 vN; varying vec3 vV; varying float vY;\nvoid main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));\n' +
      'float a = 0.05 + 0.16 * smoothstep(0.52, 0.56, f) + 0.45 * smoothstep(0.80, 0.84, f) + 0.10 * step(abs(vY - 0.3), 0.07);\n' +
      'gl_FragColor = vec4(mix(uC, vec3(1.0), 0.45 * smoothstep(0.80, 0.84, f)), a);\n#include <colorspace_fragment>\n}',
    transparent: true, depthWrite: false,
  }));
}
function updateVisual(e, dt, dHero) {
  const rig = e._rig;
  if (!rig) return;
  const an = e._an, o = rig.outer, R = rig.root;
  o.position.set(e.x, e.y, e.z);
  o.rotation.y = e.yaw;
  // per-enemy material: white hit flash, icy tint while frozen, white-out while dying
  const fl = e.hitFlash > 0 ? Math.min(1, e.hitFlash) * (e.boss ? 0.45 : 0.85) : 0, fz = e._frozen ? 1 : 0, dk = e._dying ? e._deathT / e._deathDur : 0;
  const tint = fl + fz * 2 + dk * 4;
  if (tint !== rig.tint) {
    rig.tint = tint;
    const em = rig.soft && dk > 0 ? Math.max(0, 0.8 - e._deathT * 1.4) + dk * 0.1 : fl * 0.85 + dk * 0.7;      // the soft ones keep their colours as they go
    rig.mat.emissive.setRGB(em + fz * 0.06, em + fz * 0.18, em + fz * 0.3);
    if (fz) rig.mat.color.setRGB(0.6, 0.85, 1); else rig.mat.color.setRGB(1, 1, 1);
  }
  const mote = rig.mote, el = e.aura ? e.aura.element : null;
  if (el && e.aura.t > 0 && !e.hidden && !e._dying && ELEMENTS[el]) {
    mote.visible = true;
    mote.material = moteMats[el] || (moteMats[el] = glowMat(ELEMENTS[el].color, { opacity: 0.9 }));
    mote.position.y = e.height + 0.35 + (rig.low || 0) + sin(an.t * 4) * 0.05;
  } else mote.visible = false;
  if (e.boss) bodies.seeThrough(e, rig, dt);
  if (dHero > ANIM_RANGE && !e._dying) return;

  // ---- animation parameters
  const adt = e._frozen ? 0 : dt, a = e._atk;
  an.t += adt;
  const sp = dt > 0 ? Math.hypot(e.x - e._px, e.z - e._pz) / dt : 0;
  e._px = e.x; e._pz = e.z;
  an.mv = damp(an.mv, e._frozen ? 0 : clamp01(sp / Math.max(1.5, e.def.speed)), 10, dt);
  an.ph += adt * (5 + 7 * an.mv) * e._cadence;
  an.kind = a ? a.kind : '';
  an.wu = a && e.state === 'windup' ? clamp01(e.stateT / a.windup) : 0;
  an.act = a && e.state === 'active' ? clamp(e.stateT / e._actDur, 0.001, 1) : 0;
  an.reach = a ? (a.length || a.reach || 0) : 0;
  if (an.st > 0) an.st = Math.max(0, an.st - adt * 3.2);
  if (an.pop > 0) an.pop = Math.max(0, an.pop - adt * 2.2);
  an.sg = damp(an.sg, e._stun ? 1 : 0, 12, dt);
  const sunk = e.state === 'hidden' || (a && a.kind === 'burrow' && (e.state === 'active' ? e.hidden : e.state === 'windup' && an.wu > 0.35));
  an.sink = damp(an.sink, sunk ? 1 : 0, 9, dt);
  an.dorm = damp(an.dorm, e.state === 'dormant' ? 1 : 0, 2.2, dt);
  an.bloom = damp(an.bloom, e.boss && e._phase >= 1 && e.state !== 'dormant' ? 1 : 0, 1.6, dt);

  // ---- pose: rest pose, then the kind's animator adds offsets
  resetPose(rig);
  R.position.set(0, 0, 0); R.rotation.set(0, 0, 0);
  R.scale.setScalar(rig.baseScale * (e._spawnT < SPAWN_IN ? Math.max(0.05, easeOutBack(e._spawnT / SPAWN_IN)) : 1));
  ANIM[rig.kind](e, rig, an);
  if (an.sg > 0.01 && !rig.ownPose) { R.rotation.x -= 0.26 * an.sg; R.rotation.z += sin(an.t * 26) * 0.06 * an.sg; }
  if (e._dying && !rig.soft) {
    // squash, then pop out of existence (fx.js adds the burst on 'enemy:killed')
    const q = easeOutCubic(Math.min(1, dk * 1.7));
    R.scale.y *= 1 - 0.55 * q; R.scale.x *= 1 + 0.3 * q; R.scale.z *= 1 + 0.3 * q;
    if (e.boss) R.rotation.z += sin(dk * 40) * 0.05 * (1 - dk);
    if (dk > 0.7) R.scale.multiplyScalar(Math.max(0.001, 1 - (dk - 0.7) / 0.3));
  }
  // ---- extras: phase glow, elemental bubble
  if (rig.glowU) {
    rig.glowU.color.lerp(rig.glowTarget, 1 - Math.exp(-3 * dt));
    rig.glowU.emissive.copy(rig.glowU.color);
  }
  if (e.shield || rig.bubble) {
    const show = !!e.shield && e.shield.hp > 0 && rig.kind !== 'shellback' && !e._dying;
    if (!show) { if (rig.bubble) rig.bubble.visible = false; }
    else {
      const sel = e.shield.element;
      if (!rig.bubble) { rig.bubble = new THREE.Mesh(PRIM.bub || (PRIM.bub = new THREE.SphereGeometry(1, 32, 22)), bubbleMat(sel)); rig.bubble.position.y = e.height * 0.5; o.add(rig.bubble); }
      const b = rig.bubble;
      b.visible = true;
      b.material = bubbleMat(sel);
      b.scale.setScalar(Math.max(e.radius * 1.35, e.height * 0.62) * (1 + sin(an.t * 3) * 0.03));
      b.rotation.y = an.t * 0.5; b.rotation.x = an.t * 0.31;
    }
  }
}

/** Soft collisions: enemies do not stack on each other or stand inside the hero. */
/** A foe whose place is no longer a number goes back to its last good one, or home; the console says so once per kind. */
function keepPlace(e) {
  if (Number.isFinite(e.x) && Number.isFinite(e.z)) { e._okX = e.x; e._okZ = e.z; return; }
  const last = Number.isFinite(e._okX) && Number.isFinite(e._okZ), home = Number.isFinite(e.spawnX) && Number.isFinite(e.spawnZ);
  if (!last && !home) return;                                  // separate() passes over it
  e.x = last ? e._okX : e.spawnX; e.z = last ? e._okZ : e.spawnZ; e.y = footY(e, e.x, e.z);
  if (!Number.isFinite(e.knockX)) e.knockX = 0; if (!Number.isFinite(e.knockZ)) e.knockZ = 0;
  warnOnce(e.defId + ' had no real place and was put back', '');
}
function separate(px, py, pz) {
  const list = G.enemies, n = list.length;
  for (let i = 0; i < n; i++) if (!list[i].removed) keepPlace(list[i]);
  for (let i = 0; i < n; i++) {
    const a = list[i];
    if (a.removed || !a.alive || a.hidden || a.state === 'dormant') continue;
    const aFar = !!a._net && !a._net.mine;                     // co-op: moved by another player
    if (!aFar && !a._flyer && !a._pass && !a.boss && abs(py - a.y) < 2) {
      const dx = a.x - px, dz = a.z - pz, rr = a.radius + C.HERO_RADIUS, d2 = dx * dx + dz * dz;
      if (d2 < rr * rr && d2 > 1e-6) { const d = Math.sqrt(d2), k = (rr - d) / d; a.x += dx * k; a.z += dz * k; }
    }
    const wa = a.boss || aFar ? 0 : a.elite ? 0.3 : 1;
    for (let j = i + 1; j < n; j++) {
      const b = list[j];
      if (b.removed || !b.alive || b.hidden || b.state === 'dormant' || a._flyer !== b._flyer) continue;
      const dx = b.x - a.x, dz = b.z - a.z, rr = (a.radius + b.radius) * 0.9, d2 = dx * dx + dz * dz;
      if (!(d2 < rr * rr) || d2 < 1e-6) continue;               // also skips a foe whose place is not a number, so it stays with that one
      const wb = b.boss || (b._net && !b._net.mine) ? 0 : b.elite ? 0.3 : 1, tot = wa + wb;
      if (tot <= 0) continue;
      const d = Math.sqrt(d2), push = (rr - d) / d;
      a.x -= dx * push * (wa / tot); a.z -= dz * push * (wa / tot);
      b.x += dx * push * (wb / tot); b.z += dz * push * (wb / tot);
    }
  }
}

// =============================================================================
// 7. CAMPS
// =============================================================================
function initCamps() {
  for (let i = 0; i < CAMPS.length; i++) {
    const camp = CAMPS[i];
    campRt[camp.id] = { camp, spots: null, spawned: false, members: [], dead: null, lastKill: -1e9 };
  }
}
/** Deterministic spawn spots for a camp (same every visit): [{ def, x, z }]. */
function campSpots(cs) {
  if (cs.spots) return cs.spots;
  const camp = cs.camp, rng = makeRng(hashStr(camp.id) + 97), out = [], R = camp.r || 12;
  for (let s = 0; s < camp.spawns.length; s++) {
    const sp = camp.spawns[s], def = enemyDef(sp.def);
    if (!def) { warnOnce('camp ' + camp.id + ' uses unknown def ' + sp.def); continue; }
    const free = def.ai === 'flyer' || def.ai === 'lurker';
    for (let n = 0; n < sp.count; n++) {
      let x = camp.x, z = camp.z;
      for (let tries = 0; tries < 16; tries++) {
        const ang = rng() * TAU, rad = lerp(3.2, Math.max(4.5, R * 0.8), Math.sqrt(rng()));
        x = camp.x + sin(ang) * rad; z = camp.z + cos(ang) * rad;
        let ok = free || (heightAt(x, z) > -0.4 && slopeAt(x, z) < 0.6);
        for (let k = 0; ok && k < out.length; k++) if (Math.hypot(out[k].x - x, out[k].z - z) < 1.9) ok = false;
        if (ok) break;
      }
      out.push({ def: sp.def, x, z });
    }
  }
  cs.spots = out;
  cs.dead = new Array(out.length).fill(false);
  return out;
}
function addNightWisp(cs) {
  const camp = cs.camp;
  for (let i = 0; i < cs.members.length; i++) if (cs.members[i]._night) return;
  const e = spawnAt('driftwisp', camp.x + 2.5, camp.z - 2.5, camp.level, { group: 'camp', campId: camp.id });
  if (e) e._night = true;
}
function spawnCamp(cs) {
  const camp = cs.camp, spots = campSpots(cs);
  if (G.time.playSec - cs.lastKill > camp.respawn) cs.dead.fill(false);   // partial kills are remembered for one respawn period
  cs.members.length = 0;
  cs.spawned = true;
  for (let i = 0; i < spots.length; i++) {
    if (cs.dead[i]) continue;
    const e = spawnAt(spots[i].def, spots[i].x, spots[i].z, camp.level, { group: 'camp', campId: camp.id });
    if (e) e._campIdx = i;
  }
  if (cs.members.length === 0) { cs.dead.fill(false); cs.spawned = false; return; }
  if (G.time.phase === 'night' && (camp.biome === 'meadow' || camp.biome === 'highlands')) addNightWisp(cs);
}
function despawnCamp(cs) {
  while (cs.members.length) removeEnemy(cs.members.pop());
  cs.spawned = false;
}
/** A member left the world without dying. */
function campForget(e) {
  const cs = e.campId ? campRt[e.campId] : null;
  if (!cs) return;
  const i = cs.members.indexOf(e);
  if (i < 0) return;
  cs.members.splice(i, 1);
  if (cs.spawned && cs.members.length === 0) checkCampClear(cs);
}
/** A member died (killed by the party or by its own fuse). */
function campKill(e) {
  const cs = e.campId ? campRt[e.campId] : null;
  if (!cs) return;
  const i = cs.members.indexOf(e);
  if (i < 0) return;
  cs.members.splice(i, 1);
  if (e._campIdx >= 0 && cs.dead) cs.dead[e._campIdx] = true;
  cs.lastKill = G.time.playSec;
  checkCampClear(cs);
}
function checkCampClear(cs) {
  if (!cs.spawned || cs.members.length > 0) return;
  cs.spawned = false;
  if (!cs.dead) return;
  for (let i = 0; i < cs.dead.length; i++) if (!cs.dead[i]) return;       // the rest only wandered off: not a clear
  const id = cs.camp.id, first = !G.world.campsEver[id];
  G.world.camps[id] = G.time.playSec;
  G.world.campsEver[id] = true;
  cs.dead.fill(false);
  emit('camp:cleared', { campId: id, x: cs.camp.x, z: cs.camp.z, first });
}
function scanCamps(px, pz) {
  const now = G.time.playSec, wc = G.world.camps;
  const act2 = C.ENEMY_ACTIVE_RANGE * C.ENEMY_ACTIVE_RANGE, des2 = C.ENEMY_DESPAWN_RANGE * C.ENEMY_DESPAWN_RANGE;
  for (let i = 0; i < CAMPS.length; i++) {
    const camp = CAMPS[i], cs = campRt[camp.id];
    const dx = px - camp.x, dz = pz - camp.z, d2 = dx * dx + dz * dz;
    if (!cs.spawned) {
      if (d2 > act2) continue;
      const cleared = wc[camp.id];
      if (cleared !== undefined && cleared !== null) {
        if (typeof cleared === 'number' && now >= cleared && now - cleared < camp.respawn) continue;
        delete wc[camp.id];                       // respawn time is up: the camp is hostile again
      }
      spawnCamp(cs);
    } else if (d2 > des2) {
      let busy = false;
      for (let k = 0; k < cs.members.length; k++) if (cs.members[k].aggro) { busy = true; break; }
      if (!busy) despawnCamp(cs);
    }
  }
}

// =============================================================================
// 8. BOSSES
// =============================================================================
function initBosses() {
  for (const id in BOSSES) bossRt[id] = { def: BOSSES[id], enemy: null, fighting: false, dome: 0, cool: 0 };
}
const bossHome = (def) => (def.id === 'noctyra' && TEMPLE.bossSpawn ? TEMPLE.bossSpawn : def.arena);
function bossAvailable(def) {
  if (def.id === 'noctyra' && G.crownTaken) return false;       // the Bell Mother is fighting on the same floor (worldboss/bellmother.js)
  if (!checkCond(def.requires)) return false;
  const wb = G.world.bosses[def.id];
  return !wb || !(wb.kills > 0) || (G.time.day - (wb.day || 0)) >= (def.respawnDays || 1);
}
function spawnBoss(rt) {
  const def = rt.def, home = bossHome(def);
  const e = spawnAt(def.id, home.x, home.z, def.level, { group: 'boss' });
  if (!e) return;
  e.x = home.x; e.z = home.z; e.spawnX = home.x; e.spawnZ = home.z;
  e.state = 'dormant'; e.hidden = true; e.invuln = true;
  e._arena = def.arena;
  e.yaw = def.id === 'noctyra' && TEMPLE.gate ? yawTo(home.x, home.z, TEMPLE.gate.x, TEMPLE.gate.z) : yawTo(home.x, home.z, 0, 0);
  e._an.dorm = 1; e._spawnT = SPAWN_IN;
  rt.enemy = e; rt.fighting = false; rt.cool = 0;
}
/** Shared by the opening and by every later phase: invulnerable intro, attack set, speed, shield, glow, dimming. */
function applyPhase(rt, i) {
  const e = rt.enemy, def = rt.def, ph = def.phases[i], ar = def.arena;
  interruptAttack(e, true);
  e._phase = i; G.boss.phase = i;
  e._allowed = ph.attacks || null;
  e._phaseCall = def.attacks.findIndex(a => a.kind === 'summon' && a.call && ph.attacks?.includes(a.id));
  if (e._phaseCall >= 0) e._cd[e._phaseCall] = 0;
  e._speedMul = ph.speedMul || 1;
  e.invuln = true; e.staggerT = 0;
  e._introDur = ph.intro || 1.5;
  setState(e, 'intro');
  if (ph.shield) setShield(e, ph.shield.element, ph.shield.hpFrac);
  const rig = e._rig;
  if (rig && rig.glowTarget) rig.glowTarget.copy(rig.glowPhase[Math.min(i, rig.glowPhase.length - 1)]);
  if (ph.dimArena && !rt.dome) rt.dome = fx('darkDome', { x: ar.x, y: heightAt(ar.x, ar.z), z: ar.z, radius: ar.r + 10, dur: 900 });
  shake(0.5, 0.6);
}
function startFight(rt) {
  const e = rt.enemy, def = rt.def;
  rt.fighting = true;
  e.hidden = false; e.aggro = true;
  const b = G.boss;
  b.active = true; b.id = def.id; b.enemy = e; b.phase = 0; b.name = def.name; b.title = def.title;
  emit('boss:start', { id: def.id, name: def.name, title: def.title, enemy: e });
  emit('enemy:aggro', { enemy: e });
  applyPhase(rt, 0);
  if (def.phases[0].line) emit('toast', { text: def.phases[0].line, kind: 'area' });
}
function enterPhase(rt, i) {
  const e = rt.enemy, def = rt.def, ph = def.phases[i];
  applyPhase(rt, i);
  const el = ph.element || (ph.shield && ph.shield.element) || def.element;
  fx('elemBurst', { x: e.x, y: e.y + e.height * 0.5, z: e.z, element: el, radius: e.radius + 4 });
  emit('screen:flash', { color: elemColor(el), alpha: 0.35, dur: 0.5 });
  emit('boss:phase', { id: def.id, phase: i, name: ph.name, line: ph.line });
}
function removeSummonsOf(owner) {
  const list = G.enemies;
  for (let i = 0; i < list.length; i++) {
    const m = list[i];
    if (m._owner !== owner || m.removed) continue;
    fx('elemBurst', { x: m.x, y: m.y + 0.5, z: m.z, element: m.def.element || 'none', radius: 1 });
    removeEnemy(m);
  }
}
/** Put a boss back to sleep at full health (hero left the arena, party wiped). */
function resetBoss(rt) {
  const e = rt.enemy, was = rt.fighting;
  rt.fighting = false; rt.cool = 1.5;
  if (rt.dome) { fxKill(rt.dome); rt.dome = 0; }
  if (e) {
    clearHazardsOf(e);
    removeSummonsOf(e);
    if (!e.removed && e.alive && !e._dying) {
      interruptAttack(e, true);
      const home = bossHome(rt.def);
      e.hp = e.maxHp; e.poise = e.maxPoise; e.shield = null;
      e.staggerT = 0; e.knockX = 0; e.knockZ = 0; e.taunt = null;
      for (const id in e.statuses) delete e.statuses[id];
      if (e.aura) { e.aura.element = null; e.aura.t = 0; }
      e._phase = 0; e._allowed = null; e._speedMul = 1; e._an.intro = 0;
      e.aggro = false; e.invuln = true; e.hidden = true;
      e.x = home.x; e.z = home.z; e.y = footY(e, e.x, e.z);
      setState(e, 'dormant');
      if (e._rig && e._rig.glowTarget) e._rig.glowTarget.copy(e._rig.glowDim);
    }
  }
  if (was) {
    G.boss.active = false; G.boss.enemy = null; G.boss.phase = 0;
    emit('boss:reset', { id: rt.def.id });
  }
}
function onBossKilled(e) {
  const rt = bossRt[e.defId];
  if (!rt) return;
  rt.fighting = false; rt.cool = 0;
  if (rt.dome) { fxKill(rt.dome); rt.dome = 0; }
  clearHazardsOf(e);
  removeSummonsOf(e);
  const id = rt.def.id, wb = G.world.bosses[id];
  G.world.bosses[id] = { kills: ((wb && wb.kills) || 0) + 1, day: G.time.day };
  G.stats.bossKills = (G.stats.bossKills || 0) + 1;
  G.boss.active = false;
  emit('boss:defeated', { id, x: e.x, y: e.y, z: e.z });
  emit('save:request', {});
}
function scanBosses(px, pz) {
  for (const id in bossRt) {
    const rt = bossRt[id], def = rt.def, ar = def.arena;
    if (rt.enemy && rt.enemy.removed) rt.enemy = null;
    const d = Math.hypot(px - ar.x, pz - ar.z);
    if (!rt.enemy) { if (d < C.ENEMY_ACTIVE_RANGE && bossAvailable(def)) spawnBoss(rt); }
    else if (!rt.fighting && !rt.enemy._dying && (d > C.ENEMY_DESPAWN_RANGE || !bossAvailable(def))) { removeEnemy(rt.enemy); rt.enemy = null; }
  }
}
/** Every frame: start the fight when the hero steps into the arena, change phases, reset on leaving the leash. */
function bossFlow(dt, px, pz) {
  for (const id in bossRt) {
    const rt = bossRt[id], e = rt.enemy;
    if (!e || e.removed || e._dying || !e.alive) continue;
    const ar = rt.def.arena, d = Math.hypot(px - ar.x, pz - ar.z);
    if (!rt.fighting) {
      if (rt.cool > 0) rt.cool -= dt;
      else if (heroUp && d < ar.r && e.state === 'dormant') startFight(rt);
    } else if (d > ar.leash) resetBoss(rt);
    else {
      const ph = rt.def.phases, nx = e._phase + 1;
      if (nx < ph.length && e.state !== 'intro' && e.hp / e.maxHp <= ph[nx].at) enterPhase(rt, nx);
    }
  }
}

// =============================================================================
// 8b. CO-OP — monsters shared by a room (src/net/mobs.js). Nothing here runs in single-player.
// e._net = { id, g, mine, seed, next } marks a shared monster. mine: this client moves it and chooses its attacks; otherwise it
// follows what the room says and only plays the attacks, which still strike nobody but this player's own hero.
// =============================================================================
export const coop = {
  on: false,                      // the room decides which camps and bosses exist
  send: () => {},                 // (kind, enemy, data)
  target: null,                   // (enemy, out) fills out { x, y, z, up }: the player it is after
  follow: null,                   // (enemy) -> { x, y, z, yaw, state, aggro, hidden, stun } or null
  /** Bring in a monster. o: { d, n, lv, x?, z?, camp?, boss? } */
  spawn(o) {
    if (o.boss) {
      const rt = bossRt[o.d];
      if (!rt) return null;
      if (rt.enemy) { removeEnemy(rt.enemy); rt.enemy = null; }
      spawnBoss(rt);
      return rt.enemy;
    }
    const cs = o.camp ? campRt[o.camp] : null, spot = cs && o.n >= 0 ? campSpots(cs)[o.n] : null;
    const hx = spot ? spot.x : cs ? cs.camp.x + 2.5 : o.x, hz = spot ? spot.z : cs ? cs.camp.z - 2.5 : o.z;
    const e = spawnAt(o.d, o.x === undefined ? hx : o.x, o.z === undefined ? hz : o.z, o.lv, { group: cs ? 'camp' : 'summon', campId: cs ? o.camp : null });
    if (!e) return null;
    if (o.x !== undefined) { e.x = o.x; e.z = o.z; }
    e.spawnX = hx; e.spawnZ = hz; e._campIdx = o.n; e.y = footY(e, e.x, e.z);
    e.state = 'idle'; e.hidden = false; e._an.sink = 0;
    return e;
  },
  /** Give a monster the state the room reports (when it appears, or when this client takes it over). */
  assume(e, state, aggro, hidden) {
    if (e._atk) interruptAttack(e, true);
    e.aggro = aggro; e.hidden = hidden; e._alertT = 0; e._noAggroT = 0; e._lostT = 0; e._stuckT = 0;
    if (e.state !== 'intro' && e.state !== 'dormant') setState(e, state === 'windup' || state === 'active' || state === 'recover' || state === 'intro' || state === 'dead' ? 'combat' : state);
    if (state === 'hidden') e._an.sink = 1;
    e._gcd = 0.4;
  },
  attack(e, order) { if (e._net) e._net.next = order; },         // { i, y, x, z, s, at (G.time.now) }
  aggro(e) { setAggro(e); },
  shield(e, element, hp, max) {
    if (!(max > 0)) { e.shield = null; return; }
    if (!e.shield) e.shield = { element, hp, maxHp: max };
    e.shield.hp = hp; e.shield.maxHp = max; if (element) e.shield.element = element;
  },
  boss(e, on, phase, introSec) {
    const rt = bossRt[e.defId];
    if (!rt || rt.enemy !== e) return;
    if (!on) { resetBoss(rt); return; }
    if (!rt.fighting) startFight(rt);
    if (phase > e._phase) enterPhase(rt, phase);
    // Joining a fight in progress must not replay its phase opener on handoff.
    if (!(introSec > 0)) e._phaseCall = -1;
    if (introSec > 0) e._introDur = introSec; else if (e.state === 'intro') { e.invuln = false; e._an.intro = 0; setState(e, 'combat'); }
  },
  /** It died and this player gets nothing for it: only the show. */
  fade(e, fast) {
    if (e.removed || e._dying) return;
    if (e.external) { e.alive = false; e.hp = 0; return; }
    const cs = e.campId ? campRt[e.campId] : null, rt = e.boss ? bossRt[e.defId] : null;
    if (cs) { const i = cs.members.indexOf(e); if (i >= 0) cs.members.splice(i, 1); }
    fx('elemBurst', { x: e.x, y: e.y + e.height * 0.5, z: e.z, element: e.def.element || 'none', radius: e.radius + 0.6 });
    beginDeath(e, !!fast);
    if (rt) {
      const was = rt.fighting;
      rt.fighting = false;
      if (rt.dome) { fxKill(rt.dome); rt.dome = 0; }
      clearHazardsOf(e); removeSummonsOf(e);
      G.boss.active = false; G.boss.enemy = null;
      if (was) emit('boss:reset', { id: rt.def.id });
    }
  },
  /** A boss fell while this player's connection was down: the same record as for any other win. */
  bossWon(id, x, y, z) {
    const wb = G.world.bosses[id];
    G.world.bosses[id] = { kills: ((wb && wb.kills) || 0) + 1, day: G.time.day };
    G.stats.bossKills = (G.stats.bossKills || 0) + 1;
    emit('boss:defeated', { id, x, y, z });
  },
};
const _ct = { x: 0, y: 0, z: 0, up: true };
function coopSeed(e, i, order) {
  const s = order ? order.s : (Math.random() * 4294967296) >>> 0;
  e._rnd = makeRng(s); e._strafe = s & 1 ? 1 : -1;
  if (!order && e._net.mine) coop.send('foe', e, { i, y: e._aimYaw, x: _t.x, z: _t.z, s });
}
function coopUpdate(e, dt) {
  const n = e._net, own = G.player.pos;
  if (n.mine || e._dying) {
    const up = heroUp;
    _ct.x = own.x; _ct.y = own.y; _ct.z = own.z; _ct.up = up;
    if (coop.target) coop.target(e, _ct);
    heroUp = _ct.up;
    try { updateEnemy(e, dt, _ct.x, _ct.y, _ct.z); } finally { heroUp = up; }
    return;
  }
  const s = coop.follow ? coop.follow(e) : null, dOwn = Math.hypot(own.x - e.x, own.z - e.z);
  if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 5);
  if (e.staggerT > 0) e.staggerT = Math.max(0, e.staggerT - dt);
  if (e._spawnT < SPAWN_IN) e._spawnT += dt;
  e.knockX = 0; e.knockZ = 0; e._airY = 0; e._airV = 0; e._rooted = false; e._slow = 1;
  const fz = e.statuses.frozen, calm = e.state === 'dormant' || e.state === 'intro';
  e._frozen = !calm && !!fz && fz.t > 0;
  if (holdsOn(e)) { e.staggerT = 0; e._frozen = false; }
  e._stun = !calm && (e._frozen || e.staggerT > 0 || !!(s && s.stun));
  _t.x = own.x; _t.y = own.y; _t.z = own.z; _t.taunt = false;
  _ct.x = own.x; _ct.y = own.y; _ct.z = own.z;
  if (coop.target) { coop.target(e, _ct); _t.x = _ct.x; _t.y = _ct.y; _t.z = _ct.z; }
  _t.d = Math.hypot(_t.x - e.x, _t.z - e.z);
  if (n.next && G.time.now >= n.next.at) {
    const q = n.next; n.next = null;
    if (!e._stun && !calm && e.def.attacks[q.i]) {
      if (e._atk) interruptAttack(e, true);
      const kx = _t.x, kz = _t.z;
      _t.x = q.x; _t.z = q.z; _t.d = Math.hypot(q.x - e.x, q.z - e.z);
      e.hidden = false;
      startAttack(e, q.i, q);
      _t.x = kx; _t.z = kz; _t.d = Math.hypot(kx - e.x, kz - e.z);
    }
  }
  if (e._stun) { if (e.state === 'windup' || e.state === 'active') interruptAttack(e, false); }
  else if (e.state === 'intro') {
    e.stateT += dt; e._an.intro = clamp01(e.stateT / e._introDur);
    if (e.stateT >= e._introDur) { e.invuln = false; e._an.intro = 0; setState(e, 'combat'); }
  } else if (e.state === 'windup') windup(e, dt);
  else if (e.state === 'active') active(e, dt, own.x, own.z, dOwn);
  else if (e.state === 'recover') recover(e, dt);
  if (e.removed) return;
  const busy = e._atk && (e.state === 'windup' || e.state === 'active');
  if (s) {
    e.x = s.x; e.y = s.y; e.z = s.z;
    if (!busy) e.yaw = s.yaw;
    if (!e._atk && e.state !== 'intro' && e.state !== 'dormant') {
      const st = s.state === 'windup' || s.state === 'active' || s.state === 'recover' || s.state === 'intro' || s.state === 'dead' ? 'combat' : s.state;
      if (st !== e.state) { if (st === 'emerge') { e._an.pop = 1; fx(e.def.dry ? 'dust' : 'splash', { x: e.x, y: groundAt(e.x, e.z), z: e.z, scale: 1.2 }); } setState(e, st); }
      e.hidden = s.hidden;
      if (s.aggro !== e.aggro) { e.aggro = s.aggro; if (e.aggro) emit('enemy:aggro', { enemy: e }); }
    }
  }
  updateVisual(e, dt, dOwn);
}

// =============================================================================
// 9. EVENTS, INIT, UPDATE
// =============================================================================
function onKilled(p) {
  const e = p && p.enemy;
  if (!e || e.removed || e._dying === undefined) return;
  beginDeath(e, false);
  campKill(e);
  if (e.boss || e.def.worn) drama.fall(e);
  if (e.boss) onBossKilled(e);
}
function onHit(p) {
  if (!p || p.target !== 'enemy') return;
  const e = p.enemy;
  if (e && e._made && e._manner) e._struck = true;
  if (e && e.alive && !e.aggro && !e.removed && e._dying === false) setAggro(e);
}
/** Party wiped or the hero teleported: everyone calms down, heals up; temporary spawns vanish; bosses reset. */
function calmAll() {
  const list = G.enemies;
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    if (e.removed || !e.alive || e._dying || e._net) continue;  // shared monsters belong to the room
    if (e.group === 'summon' || e.group === 'trial') { removeEnemy(e); continue; }
    if (e.boss) continue;
    if (e.aggro || e._atk) dropAggro(e);
    healFull(e);
  }
  if (!coop.on) for (const id in bossRt) if (bossRt[id].fighting) resetBoss(bossRt[id]);
  hazards.releaseAll();
}
function requestCalm() { if (updating) calmPending = true; else calmAll(); }
function onPhase(p) {
  if (coop.on) return;
  const night = p && p.phase === 'night';
  for (const id in campRt) {
    const cs = campRt[id];
    if (!cs.spawned) continue;
    if (night) { if (cs.camp.biome === 'meadow' || cs.camp.biome === 'highlands') addNightWisp(cs); }
    else {
      // dawn: night visitors that are not in a fight drift away
      for (let i = cs.members.length - 1; i >= 0; i--) { const m = cs.members[i]; if (m && m._night && !m.aggro) removeEnemy(m); }
    }
  }
}
function onGameStart() {
  clearAll();
  for (const id in campRt) { const cs = campRt[id]; if (cs.dead) cs.dead.fill(false); cs.lastKill = -1e9; }
  for (const id in bossRt) bossRt[id].cool = 0;
  calmPending = false;
  // build one rig per definition ahead of time (one per frame) so the first camp does not hitch
  warm.length = 0;
  for (let i = 0; i < CAMPS.length; i++) for (const sp of CAMPS[i].spawns) if (warm.indexOf(sp.def) < 0 && !rigPools[sp.def]) warm.push(sp.def);
  for (const id in BOSSES) if (!rigPools[id]) warm.push(id);
}
const warm = [];
function warmOne() {
  const def = enemyDef(warm.pop());
  if (!def || (rigPools[def.id] && rigPools[def.id].length)) return;
  try { releaseRig(buildRig(def)); } catch (err) { warnOnce('rig build failed for ' + def.id, err); }
}

export function init(ctx) {
  if (ready) return;
  scene = (ctx && ctx.scene) || G.three.scene;
  initPrims();
  lowlands.install({ BUILD, ANIM, OUTLINE, CADENCE });
  camps.install({ BUILD, ANIM, OUTLINE });
  bodies.install({ ANIM, BUILD });
  initCamps();
  initBosses();
  on('game:start', onGameStart);
  on('enemy:killed', onKilled);
  on('hit', onHit);
  on('party:wiped', requestCalm);
  on('player:teleport', requestCalm);
  on('env:phase', onPhase);
  on('env:newDay', () => { scanT = 0; });        // bosses may be back
  townfight.init();                               // townsfolk fight back / flee (src/worlds/dwamptopia/battles/townfight.js)
  ready = true;
}

export function update(dt) {
  if (!ready || !(dt > 0)) return;
  if (sweepNeeded) sweep();
  const pp = G.player.pos, px = pp.x, py = pp.y, pz = pp.z;
  heroUp = anyHeroAlive();
  scanT -= dt;
  if (scanT <= 0 && !coop.on) { scanT = 0.5; scanCamps(px, pz); scanBosses(px, pz); }
  // Defer the island rig pool until entering Dream Land. Live spawns still build on demand.
  if (warm.length && !G.sys.real) warmOne();
  try { drama.update(dt); } catch (err) { warnOnce('drama.update', err); }        // near defeat, a foe's last resort, the last blow
  updating = true;
  try {
    if (!coop.on) bossFlow(dt, px, pz);
    const list = G.enemies;
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      if (e.removed || e.external) continue;      // external: another module moves it (anime/veyrhowl.js)
      try { if (e._net) coopUpdate(e, dt); else updateEnemy(e, dt, px, py, pz); } catch (err) { warnOnce('update failed for ' + e.defId, err); }
    }
    separate(px, py, pz);
    updateHazards(dt);
    try { townfight.update(dt, coop.on); } catch (err) { warnOnce('townfight.update', err); } // stands down and sleeps in shared rooms; cheap when nothing is near
  } finally {
    updating = false;
  }
  if (calmPending) { calmPending = false; calmAll(); }
  if (sweepNeeded) sweep();
}
