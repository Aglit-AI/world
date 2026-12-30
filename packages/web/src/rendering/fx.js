// =============================================================================
// Lumenreach — fx.js
// Every visual effect that is not a model: pooled particles, elemental bursts,
// slash arcs, ground decals (zones, telegraphs, rings), beams, lightning, trails,
// persistent companions (drone, decoy, crystal, orbit moons, ward bubble),
// projectile rendering and screen shake. Reacts to bus events by itself and
// exposes spawn / kill / shake for combat.js and enemies.js. See CONTRACT §10.6.
//
// Layout of this file:
//   1 helpers + colours      2 particle batches        3 pooled meshes, decals, strips
//   4 effect records         5 effect definitions      6 composite one-shots
//   7 spawn() type table     8 bus listeners           9 projectiles
//   10 hero ambience         11 init / update / kill / shake
// Hot paths never allocate: particles live in typed arrays, meshes and effect
// records come from pools, colours are cached THREE.Color objects.
// =============================================================================
import * as THREE from 'three';
import { G, C, TAU, on, emit, clamp, clamp01, lerp, easeOutCubic, easeOutBack, heightAt, surfaceAt, waterDepthAt, makePool } from '../core.js';
import { ELEMENTS, PHYSICAL, REACTIONS, STATUSES, HEROES, CHEST_TIERS, BOSSES } from '../worlds/dwamptopia/content/data.js';
import { glowMat, toonMat, canvasTexture, outlineTree, addOutline, instancedOutline, part, mergeGeometries } from './toon.js';
import { veil } from '../characters/look/veil.js';   // soft edges for shells, pillars and beams

// -----------------------------------------------------------------------------
// 1. HELPERS + COLOURS
// -----------------------------------------------------------------------------
let scene = null, camera = null, root = null, ready = false;
let Q = 1;                       // particle density factor from G.settings.quality
let clock = 0;                   // fx-local time (seconds of fx.update)
// camera basis, refreshed once per update (right, up, forward, position)
let rX = 1, rY = 0, rZ = 0, uX = 0, uY = 1, uZ = 0, fX = 0, fY = 0, fZ = 1, camX = 0, camY = 0, camZ = 0;

// visual-only RNG (xorshift32) so effects never disturb the gameplay RNG stream
let _seed = 0x2545f491;
function rnd() { _seed ^= _seed << 13; _seed ^= _seed >>> 17; _seed ^= _seed << 5; return (_seed >>> 0) / 4294967296; }
function rr(a, b) { return a + (b - a) * rnd(); }
const sin = Math.sin, cos = Math.cos, sqrt = Math.sqrt, PI = Math.PI;

/** Ground or water surface height, whichever is higher. */
function ground(x, z) { const h = heightAt(x, z); return h > 0 ? h : 0; }
/** Particle count scaled by quality (at least 1). */
function qn(n) { const v = (n * Q + 0.5) | 0; return v > 0 ? v : 1; }

// Cached colours: never mutated after creation, so effect records may hold references.
const _cols = new Map(), _lites = new Map();
const WHITE = new THREE.Color(1, 1, 1);
function col(c) {
  if (c && c.isColor) return c;
  let v = _cols.get(c);
  if (!v) { v = new THREE.Color(c); _cols.set(c, v); }
  return v;
}
/** A lighter companion of a colour (for hot cores). */
function lite(c) {
  let v = _lites.get(c);
  if (!v) { v = new THREE.Color(c).lerp(WHITE, 0.6); _lites.set(c, v); }
  return v;
}
const PAL = {};                  // element id -> { a: main, b: light, d: dark, id }
function pal(el) { return PAL[el] || PAL.none; }
function buildPalettes() {
  for (const id in ELEMENTS) PAL[id] = { id, a: col(ELEMENTS[id].color), b: col(ELEMENTS[id].color2), d: col(ELEMENTS[id].dark) };
  PAL.none = { id: 'none', a: col(PHYSICAL.color), b: col(PHYSICAL.color2), d: col(PHYSICAL.dark) };
}
// named colours used by several effects
const K = {
  white: '#ffffff', cream: '#fff4dc', gold: '#ffc83a', goldLt: '#ffe9a8', steam: '#f2f7ff', ink: '#241f3d', gloom: '#4a4270',
  warn: '#ff5a36', warnFill: '#ff8a3a', warnRim: '#ffd27a', leaf: '#7be06a', petal: '#ffb3d1', flameHot: '#ffe08a', flame: '#ff7a3a',
  smoke: '#6a6078', night: '#120e2c', teal: '#3fd0c0', hurt: '#ff5a5a', snow: '#f4fbff', ice: '#9fdcff',
};
const SURF = { grass: '#dcecb4', sand: '#f4e6bc', stone: '#dedad2', wood: '#e2c9a4', snow: '#ffffff', mud: '#b39c7c', water: '#d8f4ff' };
const RAINBOW = ['#ff8a8a', '#ffd27a', '#d6ff7a', '#7fd8ff', '#c18bff', '#ffb3d1'];

// resolved colours of the spawn() call being processed (see readOpts)
const S = { x: 0, y: 0, z: 0, ca: WHITE, cb: WHITE, el: 'none', scale: 1 };
function readOpts(o) {
  const f = o.follow;
  if (f) { const p = f.pos || f; S.x = p.x; S.y = p.y; S.z = p.z; }
  else { S.x = +o.x || 0; S.z = +o.z || 0; S.y = o.y; }
  if (!(S.y === S.y) || S.y === undefined || S.y === null) S.y = ground(S.x, S.z);
  S.el = o.element && PAL[o.element] ? o.element : 'none';
  if (o.color) { S.ca = col(o.color); S.cb = lite(o.color); }
  else { const p = pal(S.el); S.ca = p.a; S.cb = p.b; }
  S.scale = o.scale > 0 ? o.scale : 1;
}

// follow targets: the player ({ pos }), enemies / projectiles / plain points ({ x, y, z })
function gone(f) { return f.removed === true || f.alive === false; }
function bodyH(f) { return f.pos ? C.HERO_HEIGHT : (f.height || 0); }
function bodyR(f) { return f.pos ? C.HERO_RADIUS : (f.radius || 0.4); }

// -----------------------------------------------------------------------------
// 2. PARTICLE BATCHES
// Two InstancedMesh batches of camera-facing quads, each with a 2x2 sprite atlas:
//   GLOW (additive):   0 soft dot · 1 four-point star · 2 thin ring · 3 needle streak
//   CEL  (alpha-test): 0 cloud puff · 1 petal / leaf · 2 ice chip · 3 flame lick / droplet
// Simulated particles live in one Float32Array (struct of STR floats); "immediates"
// are sprites other code re-submits every frame (halos, comet tails, glints).
// -----------------------------------------------------------------------------
const STR = 22, IMM_STR = 12, IMM_CAP = 360;
// fields: 0 x 1 y 2 z 3 vx 4 vy 5 vz 6 age 7 life 8 size0 9 size1 10-12 rgb0 13-15 rgb1 16 drag 17 gravity 18 rot 19 spin 20 frame 21 stretch

function atlasPatch(shader) {
  shader.vertexShader = 'attribute float aFrame;\n' + shader.vertexShader.replace('#include <uv_vertex>',
    '#include <uv_vertex>\n#ifdef USE_MAP\n\tvMapUv = vMapUv * 0.5 + vec2( mod( aFrame, 2.0 ), floor( aFrame * 0.5 + 0.01 ) ) * 0.5;\n#endif');
}

class Batch {
  constructor(cap, tex, cel) {
    this.cap = cap; this.cel = cel; this.n = 0; this.immN = 0; this.wasEmpty = true;
    this.d = new Float32Array(cap * STR);
    this.imm = new Float32Array(IMM_CAP * IMM_STR);
    const total = cap + IMM_CAP;
    const geo = new THREE.PlaneGeometry(1, 1);
    this.frames = new THREE.InstancedBufferAttribute(new Float32Array(total), 1);
    this.frames.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aFrame', this.frames);
    const mat = glowMat('#ffffff', { map: tex, additive: !cel, unique: true });
    if (cel) { mat.transparent = false; mat.alphaTest = 0.5; mat.depthWrite = true; } // hard-edged cel sprites sort themselves
    mat.onBeforeCompile = atlasPatch;
    const mesh = new THREE.InstancedMesh(geo, mat, total);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(total * 3), 3);
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false; mesh.count = 0; mesh.visible = false; mesh.renderOrder = 6;
    mesh.raycast = () => {};
    this.mesh = mesh;
  }
  clear() { this.n = 0; this.immN = 0; }
  /** Integrate, cull and write every particle + immediate into the instance buffers. */
  flush(dt) {
    const d = this.d, M = this.mesh.instanceMatrix.array, KC = this.mesh.instanceColor.array, F = this.frames.array, cel = this.cel;
    let n = this.n, i = 0;
    while (i < n) {
      const o = i * STR;
      const age = d[o + 6] + dt, life = d[o + 7];
      if (age >= life) { n--; if (i !== n) d.copyWithin(o, n * STR, n * STR + STR); continue; }
      d[o + 6] = age;
      const dr = 1 - Math.min(1, d[o + 16] * dt);
      const vx = d[o + 3] * dr, vy = (d[o + 4] - d[o + 17] * dt) * dr, vz = d[o + 5] * dr;
      d[o + 3] = vx; d[o + 4] = vy; d[o + 5] = vz;
      const x = (d[o] += vx * dt), y = (d[o + 1] += vy * dt), z = (d[o + 2] += vz * dt);
      const t = age / life;
      let size = d[o + 8] + (d[o + 9] - d[o + 8]) * t, k = 1;
      if (cel) {                                   // cel sprites pop in, then shrink away instead of fading
        if (t > 0.55) { const q = (t - 0.55) / 0.45; size *= 1 - q * q; } else if (t < 0.12) size *= 0.4 + t * 5;
      } else k = (t < 0.0625 ? t * 16 : 1) * (1 - t * t);
      const m = i * 16, st = d[o + 21];
      let done = false;
      if (st !== 0) {                              // velocity-aligned (sparks, rain, droplets); st < 0 flips the sprite
        const sp = sqrt(vx * vx + vy * vy + vz * vz);
        if (sp > 1e-3) {
          const inv = 1 / sp, sg = st < 0 ? -1 : 1, len = size * (1 + sp * st * sg) * sg;
          const dx = vx * inv, dy = vy * inv, dz = vz * inv, tx = camX - x, ty = camY - y, tz = camZ - z;
          const sx = dy * tz - dz * ty, sy = dz * tx - dx * tz, sz = dx * ty - dy * tx;
          const w = size / (sqrt(sx * sx + sy * sy + sz * sz) || 1);
          M[m] = sx * w; M[m + 1] = sy * w; M[m + 2] = sz * w; M[m + 4] = dx * len; M[m + 5] = dy * len; M[m + 6] = dz * len;
          done = true;
        }
      }
      if (!done) {
        const rot = (d[o + 18] += d[o + 19] * dt);
        if (rot !== 0) {
          const c = cos(rot) * size, s = sin(rot) * size;
          M[m] = rX * c + uX * s; M[m + 1] = rY * c + uY * s; M[m + 2] = rZ * c + uZ * s;
          M[m + 4] = uX * c - rX * s; M[m + 5] = uY * c - rY * s; M[m + 6] = uZ * c - rZ * s;
        } else {
          M[m] = rX * size; M[m + 1] = rY * size; M[m + 2] = rZ * size; M[m + 4] = uX * size; M[m + 5] = uY * size; M[m + 6] = uZ * size;
        }
      }
      M[m + 3] = 0; M[m + 7] = 0; M[m + 8] = fX; M[m + 9] = fY; M[m + 10] = fZ; M[m + 11] = 0;
      M[m + 12] = x; M[m + 13] = y; M[m + 14] = z; M[m + 15] = 1;
      const c3 = i * 3;
      KC[c3] = (d[o + 10] + (d[o + 13] - d[o + 10]) * t) * k;
      KC[c3 + 1] = (d[o + 11] + (d[o + 14] - d[o + 11]) * t) * k;
      KC[c3 + 2] = (d[o + 12] + (d[o + 15] - d[o + 12]) * t) * k;
      F[i] = d[o + 20];
      i++;
    }
    this.n = n;
    // immediates go after the simulated particles
    const a = this.imm, im = this.immN;
    for (let j = 0; j < im; j++) {
      const o = j * IMM_STR, m = (n + j) * 16, x = a[o], y = a[o + 1], z = a[o + 2], dx = a[o + 3], dy = a[o + 4], dz = a[o + 5], size = a[o + 6];
      if (dx !== 0 || dy !== 0 || dz !== 0) {      // a line sprite: y axis = full extent vector, x axis = width
        const tx = camX - x, ty = camY - y, tz = camZ - z;
        const sx = dy * tz - dz * ty, sy = dz * tx - dx * tz, sz = dx * ty - dy * tx;
        const w = size / (sqrt(sx * sx + sy * sy + sz * sz) || 1);
        M[m] = sx * w; M[m + 1] = sy * w; M[m + 2] = sz * w; M[m + 4] = dx; M[m + 5] = dy; M[m + 6] = dz;
      } else {
        const rot = a[o + 11], c = cos(rot) * size, s = sin(rot) * size;
        M[m] = rX * c + uX * s; M[m + 1] = rY * c + uY * s; M[m + 2] = rZ * c + uZ * s;
        M[m + 4] = uX * c - rX * s; M[m + 5] = uY * c - rY * s; M[m + 6] = uZ * c - rZ * s;
      }
      M[m + 3] = 0; M[m + 7] = 0; M[m + 8] = fX; M[m + 9] = fY; M[m + 10] = fZ; M[m + 11] = 0;
      M[m + 12] = x; M[m + 13] = y; M[m + 14] = z; M[m + 15] = 1;
      const c3 = (n + j) * 3;
      KC[c3] = a[o + 7]; KC[c3 + 1] = a[o + 8]; KC[c3 + 2] = a[o + 9];
      F[n + j] = a[o + 10];
    }
    this.immN = 0;
    const total = n + im, mesh = this.mesh;
    mesh.count = total; mesh.visible = total > 0;
    if (total > 0) { mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; this.frames.needsUpdate = true; }
  }
}
let GLOW = null, CEL = null;

/** Add one particle. ca -> cb over its life; grav > 0 pulls down; stretch != 0 aligns it to its velocity. */
function pAdd(B, frame, x, y, z, vx, vy, vz, life, s0, s1, ca, cb, drag, grav, stretch, spin) {
  if (B.n >= B.cap) return;
  const d = B.d, o = B.n++ * STR;
  d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = vx; d[o + 4] = vy; d[o + 5] = vz; d[o + 6] = 0; d[o + 7] = life;
  d[o + 8] = s0; d[o + 9] = s1; d[o + 10] = ca.r; d[o + 11] = ca.g; d[o + 12] = ca.b; d[o + 13] = cb.r; d[o + 14] = cb.g; d[o + 15] = cb.b;
  d[o + 16] = drag; d[o + 17] = grav; d[o + 18] = spin !== 0 ? rnd() * TAU : 0; d[o + 19] = spin; d[o + 20] = frame; d[o + 21] = stretch;
}
/** Spherical burst of n particles; `up` is added to the vertical speed. */
function pBurst(B, frame, n, x, y, z, v0, v1, up, l0, l1, s0, s1, ca, cb, drag, grav, stretch, spin) {
  n = qn(n);
  for (let i = 0; i < n; i++) {
    const u = rnd() * 2 - 1, a = rnd() * TAU, q = sqrt(1 - u * u), dx = q * cos(a), dz = q * sin(a), sp = rr(v0, v1);
    pAdd(B, frame, x + dx * 0.12, y + u * 0.12, z + dz * 0.12, dx * sp, u * sp + up, dz * sp, rr(l0, l1), s0 * rr(0.7, 1.3), s1, ca, cb, drag, grav, stretch, spin * (rnd() < 0.5 ? -1 : 1));
  }
}
/** n particles on a horizontal circle, flying outward (vOut) and up (vy0..vy1). */
function pRing(B, frame, n, x, y, z, radius, vOut, vy0, vy1, l0, l1, s0, s1, ca, cb, drag, grav, stretch, spin) {
  n = qn(n);
  const off = rnd() * TAU;
  for (let i = 0; i < n; i++) {
    const a = off + (i + rr(-0.3, 0.3)) * TAU / n, sx = sin(a), cz = cos(a);
    pAdd(B, frame, x + sx * radius, y, z + cz * radius, sx * vOut * rr(0.7, 1.2), rr(vy0, vy1), cz * vOut * rr(0.7, 1.2), rr(l0, l1), s0 * rr(0.75, 1.25), s1, ca, cb, drag, grav, stretch, spin * (rnd() < 0.5 ? -1 : 1));
  }
}
/** n particles scattered over a ground disc (each snapped to the terrain), drifting up. */
function pDisc(B, frame, n, x, z, radius, vOut, vy0, vy1, l0, l1, s0, s1, ca, cb, drag, grav, stretch, spin) {
  n = qn(n);
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU, rd = sqrt(rnd()) * radius, sx = sin(a), cz = cos(a), px = x + sx * rd, pz = z + cz * rd;
    pAdd(B, frame, px, ground(px, pz) + 0.15, pz, sx * vOut, rr(vy0, vy1), cz * vOut, rr(l0, l1), s0 * rr(0.75, 1.25), s1, ca, cb, drag, grav, stretch, spin * (rnd() < 0.5 ? -1 : 1));
  }
}
/** One-frame billboard sprite (re-submit every frame while it should exist). */
function imm(B, frame, x, y, z, size, c, bright, rot) {
  if (B.immN >= IMM_CAP) return;
  const a = B.imm, o = B.immN++ * IMM_STR;
  a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = 0; a[o + 4] = 0; a[o + 5] = 0; a[o + 6] = size;
  a[o + 7] = c.r * bright; a[o + 8] = c.g * bright; a[o + 9] = c.b * bright; a[o + 10] = frame; a[o + 11] = rot;
}
/** One-frame line sprite centred on x,y,z spanning the vector d (comet tails, flares). */
function immLine(B, frame, x, y, z, dx, dy, dz, width, c, bright) {
  if (B.immN >= IMM_CAP) return;
  const a = B.imm, o = B.immN++ * IMM_STR;
  a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = dx; a[o + 4] = dy; a[o + 5] = dz; a[o + 6] = width;
  a[o + 7] = c.r * bright; a[o + 8] = c.g * bright; a[o + 9] = c.b * bright; a[o + 10] = frame; a[o + 11] = 0;
}

// ---- sprite atlases (frame f sits at column f % 2, row floor(f / 2) counted from the BOTTOM of the texture) ----
function cellCtx(ctx, f, W) { const s = W / 2; ctx.setTransform(1, 0, 0, 1, (f % 2) * s + s / 2, (1 - (f >> 1)) * s + s / 2); return s; }
function drawGlowAtlas(ctx, W) {
  ctx.clearRect(0, 0, W, W);
  let s = cellCtx(ctx, 0, W);                      // 0 soft dot
  let g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.46);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.22, 'rgba(255,255,255,0.92)'); g.addColorStop(0.55, 'rgba(255,255,255,0.3)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(-s / 2, -s / 2, s, s);
  s = cellCtx(ctx, 1, W);                          // 1 four-point star with a small halo
  g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.3);
  g.addColorStop(0, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(-s / 2, -s / 2, s, s);
  ctx.fillStyle = '#ffffff'; ctx.beginPath();
  for (let k = 0; k < 8; k++) { const a = k * PI / 4, r = k % 2 === 0 ? s * 0.45 : s * 0.075; if (k === 0) ctx.moveTo(sin(a) * r, -cos(a) * r); else ctx.lineTo(sin(a) * r, -cos(a) * r); }
  ctx.closePath(); ctx.fill();
  s = cellCtx(ctx, 2, W);                          // 2 thin ring
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = s * 0.13; ctx.beginPath(); ctx.arc(0, 0, s * 0.36, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = s * 0.055; ctx.beginPath(); ctx.arc(0, 0, s * 0.36, 0, TAU); ctx.stroke();
  s = cellCtx(ctx, 3, W);                          // 3 needle streak (soft, tall, narrow)
  ctx.transform(0.2, 0, 0, 1, 0, 0);
  g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.46);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s * 0.46, 0, TAU); ctx.fill();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function drawCelAtlas(ctx, W) {
  ctx.clearRect(0, 0, W, W);
  const shade = '#c9c4ea';
  let s = cellCtx(ctx, 0, W);                      // 0 cloud puff: lobed blob, lit from the upper left
  const lobes = [[0, 0.02, 0.27], [-0.2, 0.08, 0.18], [0.2, 0.07, 0.2], [-0.07, -0.16, 0.2], [0.13, -0.13, 0.16]];
  ctx.fillStyle = shade; ctx.beginPath();
  for (const l of lobes) { ctx.moveTo(l[0] * s + l[2] * s, l[1] * s); ctx.arc(l[0] * s, l[1] * s, l[2] * s, 0, TAU); }
  ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-0.07 * s, -0.1 * s, 0.32 * s, 0, TAU); ctx.fill(); ctx.restore();
  s = cellCtx(ctx, 1, W);                          // 1 petal / leaf with a shaded half
  const petal = () => { ctx.beginPath(); ctx.moveTo(0, -0.42 * s); ctx.bezierCurveTo(0.32 * s, -0.16 * s, 0.24 * s, 0.3 * s, 0, 0.42 * s); ctx.bezierCurveTo(-0.24 * s, 0.3 * s, -0.32 * s, -0.16 * s, 0, -0.42 * s); ctx.closePath(); };
  ctx.fillStyle = '#ffffff'; petal(); ctx.fill();
  ctx.save(); petal(); ctx.clip(); ctx.fillStyle = '#d6d0e6'; ctx.fillRect(0.02 * s, -s / 2, s / 2, s); ctx.restore();
  s = cellCtx(ctx, 2, W);                          // 2 ice chip: irregular shard with one shaded facet
  const chip = [[-0.1, -0.4], [0.26, -0.2], [0.3, 0.18], [-0.02, 0.42], [-0.3, 0.1], [-0.28, -0.2]];
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); chip.forEach((p, i) => (i ? ctx.lineTo(p[0] * s, p[1] * s) : ctx.moveTo(p[0] * s, p[1] * s))); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#bcd0ea'; ctx.beginPath(); ctx.moveTo(0.04 * s, 0); ctx.lineTo(0.3 * s, 0.18 * s); ctx.lineTo(-0.02 * s, 0.42 * s); ctx.lineTo(-0.3 * s, 0.1 * s); ctx.closePath(); ctx.fill();
  s = cellCtx(ctx, 3, W);                          // 3 flame lick / droplet: teardrop, tip up, hot core
  const drop = (k, oy) => {
    ctx.beginPath(); ctx.moveTo(0, (-0.43 * k + oy) * s);
    ctx.bezierCurveTo(0.1 * k * s, (-0.2 * k + oy) * s, 0.3 * k * s, (0.0 + oy) * s, 0.3 * k * s, (0.15 * k + oy) * s);
    ctx.bezierCurveTo(0.3 * k * s, (0.34 * k + oy) * s, 0.14 * k * s, (0.43 * k + oy) * s, 0, (0.43 * k + oy) * s);
    ctx.bezierCurveTo(-0.14 * k * s, (0.43 * k + oy) * s, -0.3 * k * s, (0.34 * k + oy) * s, -0.3 * k * s, (0.15 * k + oy) * s);
    ctx.bezierCurveTo(-0.3 * k * s, (0.0 + oy) * s, -0.1 * k * s, (-0.2 * k + oy) * s, 0, (-0.43 * k + oy) * s);
    ctx.closePath();
  };
  ctx.fillStyle = '#cfcfcf'; drop(1, 0); ctx.fill();
  ctx.fillStyle = '#ffffff'; drop(0.58, 0.13); ctx.fill();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// -----------------------------------------------------------------------------
// 3. POOLED MESHES: decals, shells, tubes, crescents, strips, models
// Every pooled mesh owns a unique material (colour / opacity change per use) and
// stays in the scene; taking and giving back only toggles `visible`.
// -----------------------------------------------------------------------------
function mkPool(make) { return makePool(() => { const m = make(); m.visible = false; root.add(m); return m; }); }
function take(pool) { const m = pool.get(); m.userData.pool = pool; m.visible = true; return m; }
function give(m) { m.visible = false; m.userData.pool.release(m); }
let P_DECAL, P_SIGIL, P_SHELL, P_TUBE, P_TUBEF, P_CRES, P_STRIP, P_BUBBLE, P_DRONE, P_DECOY, P_CRYSTAL, P_ROCK, P_DOME;
const P_ORB = {};

// ---- ground decals: a (DU x DV) grid re-shaped per use and draped over the terrain ----
const DU = 40, DV = 3, DVERT = (DU + 1) * (DV + 1);
let decalIndex = null, sigilTex = null;
function makeDecal(map) {
  const g = new THREE.BufferGeometry();
  const pos = new THREE.BufferAttribute(new Float32Array(DVERT * 3), 3); pos.setUsage(THREE.DynamicDrawUsage);
  const uv = new THREE.BufferAttribute(new Float32Array(DVERT * 2), 2); uv.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', pos); g.setAttribute('uv', uv); g.setIndex(decalIndex);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1);
  const mat = glowMat('#ffffff', map ? { unique: true, map } : { unique: true });
  mat.polygonOffset = true; mat.polygonOffsetFactor = -4; mat.polygonOffsetUnits = -10;   // above the painted floors, which use -2 / -4
  const m = new THREE.Mesh(g, mat);
  m.matrixAutoUpdate = false; m.renderOrder = 3; m.raycast = () => {};
  return m;
}
/** Shape a decal as a polar patch (disc, annulus, sector) centred on cx,cz; angles are yaws. */
function decalPolar(m, cx, cz, r0, r1, a0, a1, lift) {
  const g = m.geometry, pa = g.attributes.position, ua = g.attributes.uv, p = pa.array, uv = ua.array;
  const inv = r1 > 0 ? 0.5 / r1 : 0;
  let k = 0, j = 0;
  for (let iu = 0; iu <= DU; iu++) {
    const ang = a0 + (a1 - a0) * iu / DU, sn = sin(ang), cs = cos(ang);
    for (let iv = 0; iv <= DV; iv++) {
      const r = r0 + (r1 - r0) * iv / DV, x = cx + sn * r, z = cz + cs * r, h = heightAt(x, z);
      p[k++] = x; p[k++] = (h > 0 ? h : 0) + lift; p[k++] = z;
      uv[j++] = 0.5 + sn * r * inv; uv[j++] = 0.5 + cs * r * inv;
    }
  }
  pa.needsUpdate = true; ua.needsUpdate = true;
  g.boundingSphere.center.set(cx, p[1], cz); g.boundingSphere.radius = r1 * 1.6 + 6;
}
/** Shape a decal as a rectangle starting at ox,oz and running l0..l1 along `yaw`, `width` wide. */
function decalRect(m, ox, oz, yaw, l0, l1, width, lift) {
  const g = m.geometry, pa = g.attributes.position, p = pa.array, sn = sin(yaw), cs = cos(yaw);
  let k = 0;
  for (let iu = 0; iu <= DU; iu++) {
    const l = l0 + (l1 - l0) * iu / DU;
    for (let iv = 0; iv <= DV; iv++) {
      const sd = (iv / DV - 0.5) * width, x = ox + sn * l + cs * sd, z = oz + cs * l - sn * sd, h = heightAt(x, z);
      p[k++] = x; p[k++] = (h > 0 ? h : 0) + lift; p[k++] = z;
    }
  }
  pa.needsUpdate = true;
  g.boundingSphere.center.set(ox + sn * (l0 + l1) * 0.5, p[1], oz + cs * (l0 + l1) * 0.5); g.boundingSphere.radius = (l1 - l0) * 0.8 + width + 6;
}
function decal(additive, c, opacity) {
  const m = take(P_DECAL), mt = m.material;
  mt.blending = additive ? THREE.AdditiveBlending : THREE.NormalBlending; mt.color.copy(c); mt.opacity = opacity;
  return m;
}
/** The "constellation circle" drawn on zones: dots joined by hairlines, the game's own motif. */
function drawSigil(ctx, W) {
  const c = W / 2;
  ctx.clearRect(0, 0, W, W); ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.lineCap = 'round';
  ctx.lineWidth = W * 0.012; ctx.beginPath(); ctx.arc(c, c, W * 0.46, 0, TAU); ctx.stroke();
  ctx.lineWidth = W * 0.005; ctx.beginPath(); ctx.arc(c, c, W * 0.4, 0, TAU); ctx.stroke();
  ctx.setLineDash([W * 0.02, W * 0.03]); ctx.beginPath(); ctx.arc(c, c, W * 0.24, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  const pts = [];
  for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + (i % 2) * 0.16, r = W * (i % 3 === 0 ? 0.4 : i % 3 === 1 ? 0.29 : 0.34); pts.push([c + sin(a) * r, c - cos(a) * r]); }
  ctx.lineWidth = W * 0.006; ctx.beginPath();
  for (let i = 0; i < pts.length; i++) { const q = pts[(i * 4) % 9]; if (i === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]); }
  ctx.closePath(); ctx.stroke();
  for (let i = 0; i < pts.length; i++) {
    const q = pts[i], r = W * (i % 3 === 0 ? 0.026 : 0.014);
    ctx.beginPath();
    if (i % 3 === 0) { for (let k = 0; k < 8; k++) { const a = k * PI / 4, rad = k % 2 === 0 ? r * 1.6 : r * 0.45; if (k === 0) ctx.moveTo(q[0] + sin(a) * rad, q[1] - cos(a) * rad); else ctx.lineTo(q[0] + sin(a) * rad, q[1] - cos(a) * rad); } ctx.closePath(); }
    else ctx.arc(q[0], q[1], r, 0, TAU);
    ctx.fill();
  }
  for (let i = 0; i < 18; i++) { const a = i * TAU / 18; ctx.beginPath(); ctx.arc(c + sin(a) * W * 0.43, c - cos(a) * W * 0.43, W * 0.006, 0, TAU); ctx.fill(); }
}

// ---- unit shells / tubes ----
let icoGeo = null, tubeFadeGeo = null, tubeFlatGeo = null;
function makeShell() { const m = new THREE.Mesh(icoGeo, veil(glowMat('#ffffff', { unique: true }))); m.renderOrder = 4; m.raycast = () => {}; return m; }
function shell(additive, c, opacity, glow) {
  const m = take(P_SHELL), mt = m.material; mt.userData.veil.value = glow ? 1 : 0;
  mt.blending = additive ? THREE.AdditiveBlending : THREE.NormalBlending; mt.color.copy(c); mt.opacity = opacity;
  return m;
}
function makeTube(fadeUp) {
  const mat = veil(glowMat('#ffffff', { unique: true }));
  if (fadeUp) mat.vertexColors = true;
  const m = new THREE.Mesh(fadeUp ? tubeFadeGeo : tubeFlatGeo, mat); m.renderOrder = 4; m.raycast = () => {};
  return m;
}
function tube(fadeUp, c, opacity, additive) {
  const m = take(fadeUp ? P_TUBE : P_TUBEF), mt = m.material; mt.userData.veil.value = additive ? 1 : 0;
  mt.blending = additive ? THREE.AdditiveBlending : THREE.NormalBlending; mt.color.copy(c); mt.opacity = opacity; m.quaternion.identity(); m.renderOrder = additive ? 5 : 4;
  return m;
}

// ---- crescents (slash arcs): body = flat-coloured gradient blade, core = thin hot additive edge; cached per arc ----
const _cres = new Map();
function crescentGeo(arc) {
  const key = Math.round(clamp(arc, 0.5, TAU - 0.05) * 8);
  let g = _cres.get(key);
  if (g) return g;
  const A = key / 8, seg = Math.max(10, Math.ceil(A / 0.09));
  const mk = (rOut, thick, inner) => {
    const pos = new Float32Array((seg + 1) * 6), colr = new Float32Array((seg + 1) * 8).fill(1), idx = [];   // rgba: white, alpha carries the blade's gradient
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, ang = (u - 0.5) * A, w = Math.pow(sin(PI * u), 0.65), ri = rOut - thick * w - 0.002, sn = sin(ang), cs = cos(ang), o = i * 6;
      const edge = Math.min(1, w * 2.5);
      pos[o] = sn * rOut; pos[o + 1] = 0; pos[o + 2] = cs * rOut; pos[o + 3] = sn * ri; pos[o + 4] = 0; pos[o + 5] = cs * ri;
      colr[i * 8 + 3] = edge; colr[i * 8 + 7] = edge * inner;
      if (i < seg) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(colr, 4)); geo.setIndex(idx);
    geo.computeBoundingSphere();
    return geo;
  };
  g = { body: mk(1, 0.58, 0), core: mk(1.012, 0.1, 1) };
  _cres.set(key, g);
  return g;
}
function makeCrescent() {
  const mat = glowMat('#ffffff', { unique: true }); mat.vertexColors = true;
  const m = new THREE.Mesh(crescentGeo(2).body, mat); m.rotation.order = 'YXZ'; m.renderOrder = 4; m.raycast = () => {};
  return m;
}

// ---- strips: camera-facing ribbons through a list of points (trails, lightning, aurora curtains) ----
const SN = 28;
let stripIndex = null;
function makeStrip() {
  const g = new THREE.BufferGeometry();
  const pos = new THREE.BufferAttribute(new Float32Array(SN * 6), 3); pos.setUsage(THREE.DynamicDrawUsage);
  const colr = new THREE.BufferAttribute(new Float32Array(SN * 6), 3); colr.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', pos); g.setAttribute('color', colr); g.setIndex(stripIndex); g.setDrawRange(0, 0);
  const mat = glowMat('#ffffff', { unique: true }); mat.vertexColors = true;
  const m = new THREE.Mesh(g, mat);
  m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = 5; m.raycast = () => {};
  m.userData.pts = new Float32Array(SN * 3); m.userData.n = 0;
  return m;
}
function strip(opacity) { const m = take(P_STRIP); m.material.opacity = opacity; m.userData.n = 0; m.geometry.setDrawRange(0, 0); return m; }
/** Rebuild a strip through pts[0..n): width w0 -> w1 and brightness b0 -> b1 from first to last point. */
function stripBuild(m, pts, n, w0, w1, c, b0, b1) {
  const g = m.geometry;
  if (n < 2) { g.setDrawRange(0, 0); return; }
  const P = g.attributes.position.array, KC = g.attributes.color.array;
  for (let i = 0; i < n; i++) {
    const a = i * 3, p = (i > 0 ? i - 1 : 0) * 3, q = (i < n - 1 ? i + 1 : n - 1) * 3;
    const x = pts[a], y = pts[a + 1], z = pts[a + 2];
    const tx = pts[q] - pts[p], ty = pts[q + 1] - pts[p + 1], tz = pts[q + 2] - pts[p + 2], vx = camX - x, vy = camY - y, vz = camZ - z;
    let sx = ty * vz - tz * vy, sy = tz * vx - tx * vz, sz = tx * vy - ty * vx;
    const u = i / (n - 1), w = (w0 + (w1 - w0) * u) * 0.5 / (sqrt(sx * sx + sy * sy + sz * sz) || 1);
    sx *= w; sy *= w; sz *= w;
    const o = i * 6, b = b0 + (b1 - b0) * u;
    P[o] = x + sx; P[o + 1] = y + sy; P[o + 2] = z + sz; P[o + 3] = x - sx; P[o + 4] = y - sy; P[o + 5] = z - sz;
    KC[o] = KC[o + 3] = c.r * b; KC[o + 1] = KC[o + 4] = c.g * b; KC[o + 2] = KC[o + 5] = c.b * b;
  }
  g.setDrawRange(0, (n - 1) * 6);
  g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true;
}
/** Shape a strip as a waving vertical curtain of light across a circle (aurora). */
function curtainBuild(m, cx, cy, cz, radius, phase, height, c, bright) {
  const g = m.geometry, P = g.attributes.position.array, KC = g.attributes.color.array, n = SN;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), sx = (u - 0.5) * 2 * radius, o = i * 6;
    const x = cx + sx * cos(phase * 0.13) + sin(u * 7 + phase) * radius * 0.16, z = cz + sx * sin(phase * 0.13) + sin(u * 5 - phase * 1.3) * radius * 0.3;
    const y = cy + sin(u * 9 + phase * 1.7) * 0.9, edge = sin(PI * u), b = bright * edge;
    P[o] = x; P[o + 1] = y; P[o + 2] = z; P[o + 3] = x; P[o + 4] = y + height * (0.7 + 0.3 * sin(u * 11 - phase)); P[o + 5] = z;
    KC[o] = c.r * b; KC[o + 1] = c.g * b; KC[o + 2] = c.b * b; KC[o + 3] = KC[o + 4] = KC[o + 5] = 0;
  }
  g.setDrawRange(0, (n - 1) * 6);
  g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true;
}

// ---- small toon models (original designs; outlined) ----
function makeBubble() {
  const mat = toonMat('#ffffff', { transparent: true, opacity: 0.12, depthWrite: false, rim: 1.25, emissive: '#ffffff', emissiveIntensity: 0.35, unique: true });
  const m = new THREE.Mesh(icoGeo, mat); m.renderOrder = 4; m.raycast = () => {};
  return m;
}
/** Tock's Stormbrolly: a tiny open umbrella with a sulky little cloud tucked under it and a crook that sparks. */
function buildDrone() {
  const g = new THREE.Group();
  // canopy: shallow 8-panel cone, panels alternate violet / yellow
  let cone = new THREE.ConeGeometry(0.64, 0.3, 8, 1, true).toNonIndexed();
  const cp = cone.getAttribute('position'), cnt = cp.count, cc = new Float32Array(cnt * 3), c1 = new THREE.Color('#8a5fe0'), c2 = new THREE.Color('#ffe95e');
  for (let i = 0; i < cnt; i += 3) {             // colour each triangle by the panel its centroid falls in
    const mx = cp.getX(i) + cp.getX(i + 1) + cp.getX(i + 2), mz = cp.getZ(i) + cp.getZ(i + 1) + cp.getZ(i + 2);
    const c = (Math.floor((Math.atan2(mx, mz) + PI) / (TAU / 8) + 1e-4) % 2) ? c2 : c1;
    for (let j = i; j < i + 3 && j < cnt; j++) { cc[j * 3] = c.r; cc[j * 3 + 1] = c.g; cc[j * 3 + 2] = c.b; }
  }
  cone.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  const canopy = new THREE.Mesh(cone, toonMat('#ffffff', { vertexColors: true, side: THREE.DoubleSide }));
  canopy.position.y = 0.5; g.add(canopy);
  const frame = new THREE.Mesh(mergeGeometries([
    part(new THREE.SphereGeometry(0.06, 8, 6), '#ffe95e', { y: 0.68 }),
    part(new THREE.CylinderGeometry(0.024, 0.024, 1.1, 6), '#4a3f6a', { y: 0.1 }),
    part(new THREE.TorusGeometry(0.09, 0.026, 6, 10, PI), '#ffe95e', { x: 0.09, y: -0.45, rz: PI }),
  ]), toonMat('#ffffff', { vertexColors: true }));
  g.add(frame);
  // the cloud: five blobs, pale lilac with a darker belly
  const blob = new THREE.IcosahedronGeometry(1, 2);
  const cloud = new THREE.Mesh(mergeGeometries([
    part(blob, '#f1ecff', { x: 0, y: 0.12, z: 0.1, s: 0.27 }), part(blob, '#f1ecff', { x: -0.26, y: 0.06, z: 0.02, s: 0.2 }),
    part(blob, '#f1ecff', { x: 0.27, y: 0.07, z: 0.0, s: 0.21 }), part(blob, '#e2d9ff', { x: 0.05, y: 0.2, z: -0.14, s: 0.22 }),
    part(blob, '#cdbdf5', { x: -0.06, y: -0.05, z: 0.02, s: 0.2 }), part(blob, '#cdbdf5', { x: 0.15, y: -0.04, z: 0.06, s: 0.16 }),
  ]), toonMat('#ffffff', { vertexColors: true }));
  g.add(cloud);
  outlineTree(g, 0.028);
  // sulky face (unlit decal just in front of the front blob)
  const faceTex = canvasTexture(128, 80, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h); ctx.strokeStyle = '#3a3048'; ctx.fillStyle = '#3a3048'; ctx.lineCap = 'round'; ctx.lineWidth = 6;
    for (const sx of [-1, 1]) {
      const ex = w / 2 + sx * 26;
      ctx.beginPath(); ctx.arc(ex, 34, 9, 0, PI); ctx.fill();                       // half-lidded eye
      ctx.beginPath(); ctx.moveTo(ex - 13 * sx, 26 - 5); ctx.lineTo(ex + 11 * sx, 26 + 1); ctx.stroke(); // grumpy lid / brow
    }
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(w / 2 - 11, 62); ctx.quadraticCurveTo(w / 2, 52, w / 2 + 11, 62); ctx.stroke(); // frown
    ctx.fillStyle = 'rgba(255,143,176,0.55)'; ctx.beginPath(); ctx.arc(w / 2 - 44, 52, 8, 0, TAU); ctx.arc(w / 2 + 44, 52, 8, 0, TAU); ctx.fill();
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.21), glowMat('#ffffff', { additive: false, map: faceTex, side: THREE.FrontSide }));
  face.position.set(0, 0.12, 0.385); face.userData.noOutline = true; g.add(face);
  g.userData.canopy = canopy; g.userData.cloud = cloud;
  return g;
}
/** Niv's Snowglobe Decoy: a jingling glass globe with a tiny snow-pine inside. */
function buildDecoy() {
  const g = new THREE.Group();
  const solid = new THREE.Mesh(mergeGeometries([
    part(new THREE.CylinderGeometry(0.44, 0.52, 0.22, 14), '#2a3f7a', { y: 0.11 }),
    part(new THREE.TorusGeometry(0.46, 0.04, 6, 18), '#ffd27a', { y: 0.22, rx: PI / 2 }),
    part(new THREE.SphereGeometry(0.4, 12, 6, 0, TAU, 0, PI / 2), '#ffffff', { y: 0.22, sy: 0.4 }),
    part(new THREE.CylinderGeometry(0.035, 0.045, 0.14, 5), '#8a5a3a', { y: 0.42 }),
    part(new THREE.ConeGeometry(0.2, 0.28, 6), '#58d0c0', { y: 0.58 }),
    part(new THREE.ConeGeometry(0.14, 0.24, 6), '#e9fbff', { y: 0.76 }),
    part(new THREE.OctahedronGeometry(0.06), '#ffe95e', { y: 0.93 }),
    part(new THREE.SphereGeometry(0.08, 8, 6), '#ffd27a', { y: 1.27 }),
    part(new THREE.TorusGeometry(0.06, 0.018, 5, 10), '#ffd27a', { y: 1.38 }),
  ]), toonMat('#ffffff', { vertexColors: true }));
  g.add(solid);
  outlineTree(g, 0.03);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.52, 18, 12), toonMat('#e9fbff', { transparent: true, opacity: 0.3, depthWrite: false, rim: 1.2 }));
  glass.position.y = 0.7; glass.renderOrder = 4; g.add(glass);
  return g;
}
/** Prism reaction pickup: three leaning shards of pale glass. */
function buildCrystal() {
  const g = new THREE.Group(), inner = new THREE.Group();
  const oct = new THREE.OctahedronGeometry(1);
  inner.add(new THREE.Mesh(mergeGeometries([
    part(oct, '#f2fbff', { sx: 0.2, sy: 0.56, sz: 0.2 }),
    part(oct, '#cfeaff', { x: 0.2, y: -0.14, rz: -0.5, sx: 0.13, sy: 0.36, sz: 0.13 }),
    part(oct, '#e6dcff', { x: -0.19, y: -0.17, z: 0.05, rz: 0.55, sx: 0.12, sy: 0.32, sz: 0.12 }),
  ]), toonMat('#ffffff', { vertexColors: true, emissive: '#7fd8ff', emissiveIntensity: 0.4 })));
  g.add(inner); outlineTree(g, 0.03);
  g.userData.inner = inner;
  return g;
}
/** Orbiting moon (Grand Orrery): a small ringed sphere in the element's colours. */
function buildOrb(el) {
  const e = ELEMENTS[el] || PHYSICAL, g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.25, 1), toonMat(e.color2, { emissive: e.color2, emissiveIntensity: 0.55 })));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.028, 5, 22), toonMat(e.color, { emissive: e.color, emissiveIntensity: 0.4 }));
  ring.rotation.set(1.1, 0, 0.4); g.add(ring);
  outlineTree(g, 0.025);
  return g;
}
function orbPool(el) { return P_ORB[el] || (P_ORB[el] = mkPool(() => buildOrb(el))); }
function buildRock() {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 0), toonMat('#4a2a2e', { emissive: '#ff6a3d', emissiveIntensity: 0.5 }));
  m.scale.set(1, 0.86, 1.12); addOutline(m, 0.05);
  return m;
}
function makeDome() {
  const mat = glowMat(K.night, { additive: false, side: THREE.BackSide, unique: true });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), mat); m.renderOrder = 2; m.raycast = () => {};
  return m;
}

// -----------------------------------------------------------------------------
// 4. EFFECT RECORDS
// One pooled record per live mesh-based effect. `def` supplies tick/end;
// defs with `fadeOut` are persistent: they fade when their time is up or when
// kill(handle) is called, the others simply end at t >= dur.
// -----------------------------------------------------------------------------
let handleSeq = 0, silentEnd = false;
const handles = new Map();
function resetFx(e) {
  e.id = 0; e.def = null; e.t = 0; e.dur = 0; e.x = e.y = e.z = 0; e.tx = e.ty = e.tz = 0; e.follow = null; e.fy = 0;
  e.r = 1; e.yaw = 0; e.arc = 0; e.len = 0; e.wid = 0; e.ca = WHITE; e.cb = WHITE; e.el = 'none';
  e.a = 0; e.b = 0; e.c = 0; e.acc = 0; e.fade = 1; e.killed = false; e.shape = 0; e.n = 0; e.px = e.py = e.pz = 0; e.hero = false;
}
const fxPool = makePool(() => ({ id: 0, def: null, t: 0, dur: 0, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, follow: null, fy: 0,
  r: 1, yaw: 0, arc: 0, len: 0, wid: 0, ca: WHITE, cb: WHITE, el: 'none', m: [null, null, null, null, null, null],
  a: 0, b: 0, c: 0, acc: 0, fade: 1, killed: false, shape: 0, n: 0, px: 0, py: 0, pz: 0, hero: false }), resetFx);

function fxNew(def, x, y, z, dur) {
  const e = fxPool.get();
  e.def = def; e.x = x; e.y = y; e.z = z; e.dur = dur > 0 ? dur : 0.01; e.id = ++handleSeq;
  handles.set(e.id, e);
  return e;
}
/** Attach an effect to a follow target (offset fy above its feet / centre) and snap to it. */
function fxFollow(e, f, fy) {
  if (!f || gone(f)) return;
  const p = f.pos || f;
  e.follow = f; e.fy = fy; e.x = p.x; e.y = p.y + fy; e.z = p.z;
}
function fxEnd(e) {
  if (e.def.end && !silentEnd) e.def.end(e);
  for (let i = 0; i < 6; i++) if (e.m[i]) { give(e.m[i]); e.m[i] = null; }
  handles.delete(e.id); e.def = null; e.follow = null;
  fxPool.release(e);
}
function fxTick(dt) {
  const act = fxPool.active;
  for (let i = act.length - 1; i >= 0; i--) {
    const e = act[i];
    if (!e || !e.def) continue;
    e.t += dt;
    const f = e.follow;
    if (f) {
      if (gone(f)) { e.follow = null; e.killed = true; }
      else { const p = f.pos || f; e.x = p.x; e.y = p.y + e.fy; e.z = p.z; }
    }
    const fo = e.def.fadeOut;
    if (fo) {
      if (!e.killed && e.t >= e.dur) e.killed = true;
      if (e.killed) { e.fade -= dt / fo; if (e.fade <= 0) { e.fade = 0; fxEnd(e); continue; } }
    } else if (e.killed || e.t >= e.dur) { fxEnd(e); continue; }
    e.def.tick(e, dt);
  }
}
function fxClear() {
  silentEnd = true;
  const act = fxPool.active;
  while (act.length) fxEnd(act[act.length - 1]);
  silentEnd = false;
}

// tiny scheduler for staggered one-shots: later(delay, fn, 7 numbers, 2 colours)
const laterPool = makePool(() => ({ t: 0, fn: null, a: 0, b: 0, c: 0, d: 0, e: 0, f: 0, g: 0, c1: null, c2: null }));
function later(delay, fn, a, b, c, d, e, f, g, c1, c2) {
  const r = laterPool.get();
  r.t = delay; r.fn = fn; r.a = a; r.b = b; r.c = c; r.d = d; r.e = e; r.f = f; r.g = g; r.c1 = c1; r.c2 = c2;
}
function laterTick(dt) {
  const act = laterPool.active;
  for (let i = act.length - 1; i >= 0; i--) {
    const r = act[i];
    if ((r.t -= dt) > 0) continue;
    const fn = r.fn, a = r.a, b = r.b, c = r.c, d = r.d, e = r.e, f = r.f, g = r.g, c1 = r.c1, c2 = r.c2;
    r.fn = null; laterPool.release(r);
    fn(a, b, c, d, e, f, g, c1, c2);
  }
}

// -----------------------------------------------------------------------------
// 5. EFFECT DEFINITIONS (primitives)
// -----------------------------------------------------------------------------
/** One ambient mote in an element's own style, rising from x,y,z (zones, auras, pillars). */
function mote(el, x, y, z, ca, cb, sp) {
  switch (el) {
    case 'ember':
      if (rnd() < 0.6) pAdd(CEL, 3, x, y, z, rr(-0.3, 0.3), sp * rr(0.5, 1), rr(-0.3, 0.3), rr(0.35, 0.7), rr(0.28, 0.44), 0.1, col(K.flameHot), ca, 1.2, -1.5, 0, 0);
      else pAdd(GLOW, 0, x, y, z, rr(-0.6, 0.6), sp * rr(0.6, 1.2), rr(-0.6, 0.6), rr(0.5, 1), 0.15, 0, cb, ca, 0.8, -0.5, 0, 0);
      break;
    case 'rime':
      if (rnd() < 0.35) pAdd(CEL, 2, x, y + rr(0, 0.4), z, rr(-0.8, 0.8), sp * 0.7, rr(-0.8, 0.8), rr(0.5, 0.8), rr(0.12, 0.2), 0.05, WHITE, ca, 1, 6, 0, rr(3, 7));
      else pAdd(GLOW, 0, x, y + rr(0.3, 1.7), z, rr(-0.4, 0.4), -rr(0.3, 0.9), rr(-0.4, 0.4), rr(0.7, 1.2), 0.13, 0.04, WHITE, cb, 0.5, 0, 0, 0);
      break;
    case 'volt':
      pAdd(GLOW, 3, x, y, z, rr(-2, 2), sp * rr(1, 2.2), rr(-2, 2), rr(0.1, 0.22), 0.07, 0.02, cb, ca, 2, 0, 0.1, 0);
      if (rnd() < 0.25) pAdd(GLOW, 1, x, y + rr(0.2, 1), z, 0, 0, 0, 0.18, rr(0.3, 0.5), 0.05, cb, ca, 0, 0, 0, 0);
      break;
    case 'bloom':
      if (rnd() < 0.55) pAdd(CEL, 1, x, y, z, rr(-0.6, 0.6), sp * rr(0.3, 0.6), rr(-0.6, 0.6), rr(0.9, 1.5), rr(0.16, 0.24), 0.1, rnd() < 0.5 ? col(K.petal) : ca, cb, 1.2, -0.2, 0, rr(2, 5));
      else pAdd(GLOW, 0, x, y, z, rr(-0.3, 0.3), sp * rr(0.3, 0.7), rr(-0.3, 0.3), rr(0.8, 1.3), 0.14, 0, ca, col(K.goldLt), 0.6, -0.3, 0, 0);
      break;
    case 'tide':
      pAdd(CEL, 3, x, y, z, rr(-0.8, 0.8), sp * rr(0.8, 1.3), rr(-0.8, 0.8), rr(0.4, 0.7), rr(0.1, 0.16), 0.04, cb, ca, 0.3, 11, -0.05, 0);
      break;
    case 'lumen':
      pAdd(GLOW, 1, x, y, z, rr(-0.3, 0.3), sp * rr(0.3, 0.7), rr(-0.3, 0.3), rr(0.6, 1.1), rr(0.25, 0.42), 0, WHITE, ca, 0.5, -0.3, 0, rr(0.5, 2));
      break;
    default:
      pAdd(GLOW, 0, x, y, z, rr(-0.4, 0.4), sp * rr(0.4, 0.8), rr(-0.4, 0.4), rr(0.5, 0.9), 0.14, 0, cb, ca, 0.6, -0.2, 0, 0);
  }
}
/** A burst of n element-flavoured bits around x,y,z (r = how far they fly). */
function flavour(el, x, y, z, r, n) {
  const p = pal(el);
  switch (el) {
    case 'ember':
      pBurst(CEL, 3, n, x, y, z, 0.5 * r, 2.2 * r, 2.4, 0.3, 0.6, 0.34, 0.06, col(K.flameHot), p.a, 2, -1.5, 0, 0);
      pBurst(GLOW, 0, n, x, y, z, r, 3 * r, 2, 0.4, 0.9, 0.13, 0, p.b, p.a, 1.5, -1, 0, 0);
      break;
    case 'rime':
      pBurst(CEL, 2, n, x, y, z, 2 * r, 5 * r, 2.2, 0.4, 0.8, 0.17, 0.05, WHITE, p.a, 1.5, 12, 0, 8);
      pBurst(GLOW, 0, n, x, y, z, 0.5 * r, 2 * r, 0.5, 0.5, 1, 0.12, 0.03, WHITE, p.b, 2, 1, 0, 0);
      break;
    case 'volt':
      pBurst(GLOW, 3, n + 2, x, y, z, 6 * r, 12 * r, 0, 0.08, 0.2, 0.07, 0.02, p.b, p.a, 3, 0, 0.1, 0);
      pBurst(GLOW, 1, n * 0.5, x, y, z, r, 2.5 * r, 0, 0.15, 0.3, 0.4, 0.05, p.b, p.a, 2, 0, 0, 0);
      break;
    case 'bloom':
      pBurst(CEL, 1, n * 0.6, x, y, z, 1.5 * r, 4 * r, 2.5, 0.7, 1.2, 0.2, 0.1, col(K.petal), p.b, 2.5, 3, 0, 6);
      pBurst(CEL, 1, n * 0.5, x, y, z, 1.5 * r, 4 * r, 2.5, 0.7, 1.2, 0.18, 0.1, p.a, p.d, 2.5, 3, 0, 6);
      break;
    case 'tide':
      pBurst(CEL, 3, n, x, y, z, 2 * r, 5 * r, 3.5, 0.4, 0.7, 0.15, 0.05, p.b, p.a, 0.5, 14, -0.06, 0);
      break;
    case 'lumen':
      pBurst(GLOW, 1, n, x, y, z, 0.6 * r, 2.4 * r, 1.2, 0.5, 1, 0.36, 0, WHITE, p.a, 2, -0.5, 0, 2);
      break;
    default:
      pBurst(CEL, 0, Math.max(1, n * 0.4), x, y, z, 0.5, 1.6, 0.8, 0.3, 0.5, 0.3, 0.42, col(K.cream), col(K.cream), 3, 0, 0, 1);
  }
}

// ---- expanding ground ring ----
const D_RING = { tick(e) {
  const k = clamp01(e.t / e.dur);
  let r, op;
  if (e.c > 0) { r = Math.min(e.r, e.a + e.c * e.t); op = e.b * (k > 0.8 ? (1 - k) * 5 : 1); }   // travelling ring (constant speed)
  else { r = lerp(e.a, e.r, easeOutCubic(k)); op = e.b * (1 - k) * (1 - k * 0.4); }
  const w = e.wid > 0 ? e.wid : Math.max(0.14, r * 0.17) * (1 - k * 0.6);
  decalPolar(e.m[0], e.x, e.z, Math.max(0, r - w * 0.5), r + w * 0.5, 0, TAU, 0.1);
  e.m[0].material.opacity = op;
} };
function ringFx(x, z, r0, r1, dur, c, width, opacity, speed) {
  const e = fxNew(D_RING, x, 0, z, dur);
  e.a = r0; e.r = r1; e.wid = width; e.b = opacity; e.c = speed; e.m[0] = decal(false, c, opacity);
  D_RING.tick(e, 0);
  return e;
}

// ---- burst shell: translucent outer sphere + a flat cel "flash ball" core ----
const D_SHELL = { tick(e) {
  const k = clamp01(e.t / e.dur), m0 = e.m[0], m1 = e.m[1];
  m0.position.set(e.x, e.y, e.z); m0.scale.setScalar(e.r * (0.25 + 0.75 * easeOutCubic(k))); m0.material.opacity = e.b * (1 - k) * (1 - k);
  if (m1) {
    const q = k < 0.16 ? 1 : 1 - (k - 0.16) / 0.84;
    m1.position.set(e.x, e.y, e.z); m1.scale.setScalar(e.r * 0.52 * easeOutCubic(clamp01(k * 2.4)) * (1 - k * 0.25)); m1.material.opacity = 0.95 * q * q * (e.r > 2.4 ? q * q : 1);   // a big burst clears off its caster fast
  }
} };
function shellFx(x, y, z, radius, ca, cb, dur, opacity, core) {
  const e = fxNew(D_SHELL, x, y, z, dur);
  e.r = radius; e.b = opacity; e.m[0] = shell(false, ca, opacity); e.m[0].renderOrder = 4;
  if (core) { e.m[1] = shell(false, cb, 0.95, true); e.m[1].renderOrder = 5; }
  D_SHELL.tick(e, 0);
  return e;
}

// ---- pillar of light / fire / ice ----
const D_PILLAR = { tick(e, dt) {
  const k = clamp01(e.t / e.dur), grow = easeOutBack(clamp01(e.t / 0.16)), thin = k > 0.65 ? 1 - (k - 0.65) / 0.35 : 1;
  const r = e.r * thin * (1 + 0.07 * sin(e.t * 34)), h = e.len * (0.2 + 0.8 * grow), m0 = e.m[0], m1 = e.m[1], wide = e.r > 1.15, hot = wide ? Math.max(0, 1 - e.t / 0.1) : 1;   // wide: somebody stands in it, so only the first instant is blinding
  m0.position.set(e.x, e.y, e.z); m0.scale.set(r, h, r); m0.rotation.y = e.t * 2; m0.material.opacity = (wide ? 0.4 : 0.62) * (0.35 + 0.65 * thin);
  m1.position.set(e.x, e.y, e.z); m1.scale.set(r * 0.42, h * 1.08, r * 0.42); m1.material.opacity = (0.24 + 0.66 * hot) * thin;
  imm(GLOW, 0, e.x, e.y + 0.3, e.z, e.r * 4.5 * thin, e.ca, wide ? 0.2 + 0.3 * hot : 0.5, 0);
  e.acc += dt * 26 * Q;
  while (e.acc >= 1) { e.acc -= 1; const a = rnd() * TAU, rd = e.r * rr(0.2, 1); mote(e.el, e.x + sin(a) * rd, e.y + rr(0, 0.6), e.z + cos(a) * rd, e.ca, e.cb, 4 + e.len * 0.4); }
} };
function pillarFx(x, y, z, radius, height, dur, el, ca, cb) {
  const e = fxNew(D_PILLAR, x, y, z, dur);
  e.r = radius; e.len = height; e.el = el; e.ca = ca; e.cb = cb;
  e.m[0] = tube(true, ca, 0.6, false); e.m[1] = tube(true, cb, 0.9, true);
  D_PILLAR.tick(e, 0);
  return e;
}

// ---- straight beam ----
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
const _m4 = new THREE.Matrix4(), _sc = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), FWD = new THREE.Vector3(0, 0, 1);
const D_BEAM = { tick(e, dt) {
  const k = clamp01(e.t / e.dur), dx = e.tx - e.x, dy = e.ty - e.y, dz = e.tz - e.z, len = sqrt(dx * dx + dy * dy + dz * dz) || 0.01;
  const w = clamp01(e.t / 0.06) * (k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1) * (1 + 0.12 * sin(e.t * 52)), r = e.r * w;
  _v1.set(dx / len, dy / len, dz / len); _q1.setFromUnitVectors(UP, _v1);
  const m0 = e.m[0], m1 = e.m[1];
  m0.position.set(e.x, e.y, e.z); m0.quaternion.copy(_q1); m0.scale.set(r, len, r); m0.material.opacity = 0.55;
  m1.position.set(e.x, e.y, e.z); m1.quaternion.copy(_q1); m1.scale.set(r * 0.45, len, r * 0.45); m1.material.opacity = 0.95;
  imm(GLOW, 0, e.x, e.y, e.z, e.r * 3 * w, e.ca, 0.8, 0); imm(GLOW, 1, e.x, e.y, e.z, e.r * 2.6 * w, e.cb, 0.9, e.t * 9);
  imm(GLOW, 0, e.tx, e.ty, e.tz, e.r * 3.6 * w, e.ca, 0.8, 0); imm(GLOW, 1, e.tx, e.ty, e.tz, e.r * 4.4 * w, e.cb, 0.9, -e.t * 12);
  e.acc += dt * Math.min(60, len * 3) * Q;
  while (e.acc >= 1) {
    e.acc -= 1; const u = rnd();
    pAdd(GLOW, 3, e.x + dx * u + rr(-r, r), e.y + dy * u + rr(-r, r), e.z + dz * u + rr(-r, r), _v1.x * rr(4, 12), _v1.y * rr(4, 12) + rr(-1, 1), _v1.z * rr(4, 12), rr(0.15, 0.35), 0.09, 0.02, e.cb, e.ca, 1, 0, 0.12, 0);
  }
} };
function beamFx(x, y, z, tx, ty, tz, radius, dur, ca, cb) {
  const e = fxNew(D_BEAM, x, y, z, dur);
  e.tx = tx; e.ty = ty; e.tz = tz; e.r = radius; e.ca = ca; e.cb = cb;
  e.m[0] = tube(false, ca, 0.55, false); e.m[1] = tube(false, lite(cb), 0.95, true);
  D_BEAM.tick(e, 0);
  return e;
}

// ---- jagged lightning between two points (re-jittered a few times while it lives) ----
const D_BOLT = { tick(e, dt) {
  const m0 = e.m[0], pts = m0.userData.pts;
  if ((e.b -= dt) <= 0) {
    e.b = 0.045;
    const dx = e.tx - e.x, dy = e.ty - e.y, dz = e.tz - e.z, len = sqrt(dx * dx + dy * dy + dz * dz) || 0.01;
    const n = clamp(Math.ceil(len / 0.9) + 1, 4, SN);
    let p1x = dz, p1z = -dx; const hl = sqrt(p1x * p1x + p1z * p1z);
    if (hl < 1e-3) { p1x = 1; p1z = 0; } else { p1x /= hl; p1z /= hl; }
    // second axis = d x p1 (p1 is horizontal)
    let p2x = dy * p1z, p2y = dz * p1x - dx * p1z, p2z = -dy * p1x; const l2 = sqrt(p2x * p2x + p2y * p2y + p2z * p2z) || 1;
    p2x /= l2; p2y /= l2; p2z /= l2;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), env = sin(PI * u) * e.a, j1 = rr(-1, 1) * env, j2 = rr(-1, 1) * env, o = i * 3;
      pts[o] = e.x + dx * u + p1x * j1 + p2x * j2; pts[o + 1] = e.y + dy * u + p2y * j2; pts[o + 2] = e.z + dz * u + p1z * j1 + p2z * j2;
    }
    m0.userData.n = n;
  }
  const n = m0.userData.n, k = clamp01(e.t / e.dur), op = (1 - k * k) * (rnd() < 0.5 ? 1 : 0.6);
  stripBuild(m0, pts, n, e.wid, e.wid * 0.7, e.ca, 1, 1); m0.material.opacity = op * 0.9;
  stripBuild(e.m[1], pts, n, e.wid * 0.36, e.wid * 0.26, WHITE, 1, 1); e.m[1].material.opacity = op;
  imm(GLOW, 1, e.tx, e.ty, e.tz, e.wid * 7 * (1 - k), e.cb, 1, e.t * 20); imm(GLOW, 0, e.x, e.y, e.z, e.wid * 4 * (1 - k), e.ca, 0.8, 0);
} };
function boltFx(x, y, z, tx, ty, tz, width, dur, ca, cb, amp) {
  const e = fxNew(D_BOLT, x, y, z, dur);
  e.tx = tx; e.ty = ty; e.tz = tz; e.wid = width; e.a = amp; e.ca = ca; e.cb = cb; e.b = 0;
  e.m[0] = strip(0.9); e.m[1] = strip(1);
  D_BOLT.tick(e, 0);
  return e;
}

// ---- slash crescent ----
const D_SLASH = { tick(e) {
  const k = clamp01(e.t / e.dur), ek = easeOutCubic(k), s = e.r * (0.82 + 0.24 * ek), ry = e.yaw + e.b * e.arc * (ek * 0.42 - 0.24);
  const m0 = e.m[0], m1 = e.m[1];
  m0.position.set(e.x, e.y, e.z); m0.rotation.set(0, ry, e.a); m0.scale.setScalar(s); m0.material.opacity = 0.95 * (1 - k) * (1 - k * 0.5);
  m1.position.set(e.x, e.y, e.z); m1.rotation.set(0, ry, e.a); m1.scale.setScalar(s); m1.material.opacity = Math.max(0, 1 - k * 1.7);
} };
function slashFx(x, y, z, yaw, radius, arc, ca, cb, tilt, dir, dur) {
  const e = fxNew(D_SLASH, x, y, z, dur), g = crescentGeo(arc);
  e.yaw = yaw; e.r = radius; e.arc = Math.min(arc, 3.2); e.a = tilt; e.b = dir;
  const m0 = take(P_CRES), m1 = take(P_CRES);
  m0.geometry = g.body; m0.material.color.copy(ca); m0.material.blending = THREE.NormalBlending; m0.renderOrder = 4;
  m1.geometry = g.core; m1.material.color.copy(cb); m1.material.blending = THREE.AdditiveBlending; m1.renderOrder = 5;
  e.m[0] = m0; e.m[1] = m1;
  D_SLASH.tick(e, 0);
  return e;
}

// ---- persistent ground zone: fill + constellation sigil + rim, with element motes ----
const D_ZONE = { fadeOut: 0.4, tick(e, dt) {
  const grow = e.t < 0.32 ? easeOutBack(e.t / 0.32) : 1;
  if (e.c === 0 || e.px !== e.x || e.pz !== e.z) {          // (re)drape while growing or when the anchor moved
    const r = e.r * grow; e.px = e.x; e.pz = e.z; if (grow === 1) e.c = 1;
    decalPolar(e.m[0], e.x, e.z, 0, r, 0, TAU, 0.05); decalPolar(e.m[1], e.x, e.z, 0, r * 0.97, 0, TAU, 0.08); decalPolar(e.m[2], e.x, e.z, r * 0.95 - 0.06, r, 0, TAU, 0.11);
  }
  const f = e.fade, pulse = 0.5 + 0.5 * sin(e.t * 3.2);
  e.m[0].material.opacity = (e.burn ? 0.72 : 0.2 + 0.08 * pulse) * f; e.m[1].material.opacity = (0.6 + 0.25 * pulse) * f; e.m[2].material.opacity = 0.9 * f;
  if (e.killed) return;
  if (e.burn) {                                              // flames as high as a knee, so that it reads as fire on any ground
    e.lick += dt * clamp(e.r * e.r * 2.2, 6, 30) * Q;
    while (e.lick >= 1) { e.lick -= 1; const a = rnd() * TAU, rd = sqrt(rnd()) * e.r * 0.92, px = e.x + sin(a) * rd, pz = e.z + cos(a) * rd; pAdd(CEL, 3, px, ground(px, pz) + 0.12, pz, rr(-0.15, 0.15), rr(0.9, 1.7), rr(-0.15, 0.15), rr(0.4, 0.75), rr(0.55, 0.9), 0.12, col(K.flameHot), e.ca, 1, -1, 0, 0); }
  }
  e.acc += dt * clamp(e.r * e.r * 0.45, 4, 24) * Q;
  while (e.acc >= 1) {
    e.acc -= 1; const a = rnd() * TAU, rd = sqrt(rnd()) * e.r * 0.95, px = e.x + sin(a) * rd, pz = e.z + cos(a) * rd;
    mote(e.el, px, ground(px, pz) + 0.1, pz, e.ca, e.cb, 2.2);
  }
  for (let i = 0; i < 5; i++) {
    const a = e.t * 0.9 + i * TAU / 5, px = e.x + sin(a) * e.r, pz = e.z + cos(a) * e.r;
    imm(GLOW, 1, px, ground(px, pz) + 0.3, pz, 0.45 + 0.15 * sin(e.t * 6 + i), e.cb, f, e.t * 2);
  }
} };
const CHAR = new THREE.Color('#2b1713');
function zoneFx(x, z, radius, dur, el, ca, cb, burn) {
  const e = fxNew(D_ZONE, x, 0, z, dur);
  e.r = radius; e.el = el; e.ca = ca; e.cb = cb; e.burn = !!burn; e.lick = 0;
  e.m[0] = decal(false, burn ? CHAR : ca, 0.2);
  const sg = take(P_SIGIL); sg.material.blending = THREE.NormalBlending; sg.material.color.copy(cb); sg.material.opacity = 0.6; e.m[1] = sg;
  e.m[2] = decal(false, ca, 0.85);
  D_ZONE.tick(e, 0);
  return e;
}

// ---- telegraph: warning decal that fills up over `dur` ----
function teleShape(e, m, k, layer) {
  const x = e.x, z = e.z, lift = 0.05 + layer * 0.03;
  switch (e.shape) {
    case 1: {                                                  // cone
      const a0 = e.yaw - e.arc * 0.5, a1 = e.yaw + e.arc * 0.5;
      if (layer === 2) decalPolar(m, x, z, e.r - 0.16, e.r, a0, a1, lift); else decalPolar(m, x, z, 0, e.r * k, a0, a1, lift);
      break;
    }
    case 2:                                                    // line
      if (layer === 2) decalRect(m, x, z, e.yaw, e.len - 0.2, e.len, e.wid, lift); else decalRect(m, x, z, e.yaw, 0, e.len * k, e.wid, lift);
      break;
    case 3: {                                                  // ring (annulus radius +- width / 2)
      const h = e.wid * 0.5;
      if (layer === 2) decalPolar(m, x, z, e.r + h - 0.14, e.r + h, 0, TAU, lift); else decalPolar(m, x, z, Math.max(0, e.r - h * k), e.r + h * k, 0, TAU, lift);
      break;
    }
    default:                                                   // circle
      if (layer === 2) decalPolar(m, x, z, e.r - 0.16, e.r, 0, TAU, lift); else decalPolar(m, x, z, 0, e.r * k, 0, TAU, lift);
  }
}
const D_TELE = { fadeOut: 0.12, tick(e) {
  const k = clamp01(e.t / e.dur);
  if (e.c === 0 || e.px !== e.x || e.pz !== e.z) { e.c = 1; e.px = e.x; e.pz = e.z; teleShape(e, e.m[0], 1, 0); teleShape(e, e.m[2], 1, 2); }
  teleShape(e, e.m[1], Math.max(0.03, k), 1);
  const f = e.fade, beat = 0.5 + 0.5 * sin(e.t * (7 + k * 16)), full = e.t >= e.dur ? 0.35 : 0;   // brief flash when it goes off
  e.m[0].material.opacity = (0.26 + 0.1 * beat) * f;
  e.m[1].material.opacity = (0.4 + 0.3 * k + full) * f;
  e.m[2].material.opacity = (0.55 + 0.45 * beat) * f;
} };
function teleFx(shape, x, z, yaw, radius, arc, length, width, dur, fillC, rimC, follow) {
  const e = fxNew(D_TELE, x, 0, z, dur);
  e.shape = shape; e.yaw = yaw; e.r = radius; e.arc = arc; e.len = length; e.wid = width;
  fxFollow(e, follow, 0);
  e.m[0] = decal(false, fillC, 0.26); e.m[1] = decal(false, fillC, 0.4); e.m[2] = decal(false, rimC, 0.9);
  D_TELE.tick(e, 0);
  return e;
}

// ---- ribbon trail behind a moving target ----
const D_TRAIL = { fadeOut: 0.28, tick(e, dt) {
  const m = e.m[0], pts = m.userData.pts;
  let n = m.userData.n;
  if (n === 0) { pts[0] = pts[3] = e.x; pts[1] = pts[4] = e.y; pts[2] = pts[5] = e.z; n = 2; }
  else if (!e.killed) {
    const dx = e.x - pts[3], dy = e.y - pts[4], dz = e.z - pts[5];
    if (dx * dx + dy * dy + dz * dz > 0.06) { pts.copyWithin(3, 0, (SN - 1) * 3); if (n < SN) n++; e.b = 1; }
    pts[0] = e.x; pts[1] = e.y; pts[2] = e.z;
  }
  if ((e.acc += dt) > 0.04) { e.acc = 0; if (e.b === 0 && n > 2) n--; e.b = 0; }    // the tail catches up when the target stops
  m.userData.n = n;
  stripBuild(m, pts, n, e.wid, 0, e.ca, 1, 0.1);
  m.material.opacity = 0.85 * e.fade;
} };
function trailFx(follow, fy, dur, width, ca) {
  const p = follow.pos || follow, e = fxNew(D_TRAIL, p.x, p.y + fy, p.z, dur);
  fxFollow(e, follow, fy); e.wid = width; e.ca = ca; e.m[0] = strip(0.85);
  D_TRAIL.tick(e, 0);
  return e;
}

// ---- looping motes around a body ----
const D_AURA = { fadeOut: 0.2, tick(e, dt) {
  if (e.killed) return;
  e.acc += dt * e.a * Q;
  while (e.acc >= 1) { e.acc -= 1; const a = rnd() * TAU; mote(e.el, e.x + sin(a) * e.r, e.y + rr(0.05, e.len * 0.85), e.z + cos(a) * e.r, e.ca, e.cb, 1.6); }
} };
function auraFx(x, y, z, follow, dur, rate, el, ca, cb) {
  const e = fxNew(D_AURA, x, y, z, dur);
  e.el = el; e.ca = ca; e.cb = cb; e.a = rate; e.r = 0.6; e.len = 1.4;
  if (follow) { fxFollow(e, follow, 0); e.r = bodyR(follow) + 0.2; e.len = bodyH(follow) || 1.2; }
  return e;
}

// ---- ward bubble ----
let heroBubbles = 0;             // explicit bubbles following the hero (suppresses the automatic ward bubble)
const D_BUBBLE = { fadeOut: 0.3,
  tick(e) {
    const m = e.m[0], grow = e.t < 0.25 ? easeOutBack(e.t / 0.25) : 1, s = e.r * grow * (1 + 0.03 * sin(e.t * 5)) * (0.6 + 0.4 * e.fade);
    m.position.set(e.x, e.y, e.z); m.scale.setScalar(s); m.rotation.y = e.t * 0.6; m.material.opacity = (0.1 + 0.04 * sin(e.t * 3)) * e.fade;   // the hero inside keeps their own colours
    for (let i = 0; i < 3; i++) {
      const a = e.t * 1.7 + i * 2.1, b = sin(e.t * 1.1 + i * 1.9) * 0.9, cb = cos(b);
      imm(GLOW, 1, e.x + sin(a) * cb * s, e.y + sin(b) * s, e.z + cos(a) * cb * s, 0.32, e.cb, e.fade, 0);
    }
  },
  end(e) {
    if (e.hero) heroBubbles = Math.max(0, heroBubbles - 1);
    pAdd(GLOW, 2, e.x, e.y, e.z, 0, 0, 0, 0.3, e.r * 1.8, e.r * 3, e.cb, e.ca, 0, 0, 0, 0);
    pBurst(GLOW, 1, 6, e.x, e.y, e.z, e.r, e.r * 2.5, 0.5, 0.3, 0.6, 0.3, 0, e.cb, e.ca, 2, 0, 0, 2);
  } };
function bubbleFx(follow, x, y, z, radius, dur, ca, cb) {
  const e = fxNew(D_BUBBLE, x, y, z, dur), m = take(P_BUBBLE);
  m.material.color.copy(ca); m.material.emissive.copy(ca); m.material.opacity = 0;
  e.m[0] = m; e.ca = ca; e.cb = cb; e.r = radius;
  if (follow) fxFollow(e, follow, bodyH(follow) * 0.5);
  D_BUBBLE.tick(e, 0);
  return e;
}

// ---- orbiting moons ----
const D_ORBIT = { fadeOut: 0.3,
  tick(e, dt) {
    const n = e.n, grow = clamp01(e.t / 0.4) * e.fade, r = e.r * (0.3 + 0.7 * easeOutCubic(grow));
    for (let i = 0; i < n; i++) {
      const a = e.t * 2.5 + i * TAU / n, sa = sin(a), ca = cos(a), x = e.x + sa * r, y = e.y + sin(e.t * 3 + i * 1.7) * 0.18, z = e.z + ca * r;
      const m = i < 6 ? e.m[i] : null;
      if (m) { m.position.set(x, y, z); m.rotation.y = e.t * 3 + i; m.rotation.x = 0.3 * sin(e.t * 2 + i); m.scale.setScalar(Math.max(0.01, grow)); }
      else imm(GLOW, 1, x, y, z, 0.6 * grow, e.cb, 1, e.t * 4);
      imm(GLOW, 0, x, y, z, 1.15 * grow, e.ca, 0.7, 0);
      immLine(GLOW, 3, x - ca * 0.55, y, z + sa * 0.55, ca * 1.5, 0, -sa * 1.5, 0.3 * grow, e.ca, 0.8);     // comet tail along the tangent
      if (rnd() < dt * 7 * Q) pAdd(GLOW, 3, x, y, z, rr(-3, 3), rr(-1, 3), rr(-3, 3), rr(0.1, 0.2), 0.07, 0.02, e.cb, e.ca, 2, 0, 0.1, 0);
    }
  },
  end(e) {
    for (let i = 0; i < e.n; i++) { const a = e.t * 2.5 + i * TAU / e.n; flavour(e.el, e.x + sin(a) * e.r, e.y, e.z + cos(a) * e.r, 0.6, 3); }
  } };
function orbitFx(follow, x, y, z, count, radius, dur, el, ca, cb) {
  const e = fxNew(D_ORBIT, x, y, z, dur), pool = orbPool(el);
  e.n = clamp(count | 0, 1, 12); e.r = radius; e.el = el; e.ca = ca; e.cb = cb;
  for (let i = 0; i < e.n && i < 6; i++) e.m[i] = take(pool);
  if (follow) fxFollow(e, follow, follow.pos ? 1.0 : bodyH(follow) * 0.55);
  D_ORBIT.tick(e, 0);
  return e;
}

// ---- Stormbrolly drone ----
const D_DRONE = { fadeOut: 0.3,
  tick(e, dt) {
    const m = e.m[0], tx = e.x + 0.55 * cos(e.t * 0.7), ty = e.y + e.len, tz = e.z + 0.55 * sin(e.t * 0.7);
    if (e.c === 0) { e.c = 1; e.px = tx; e.py = ty; e.pz = tz; }
    else { const k = 1 - Math.exp(-5 * dt); e.px += (tx - e.px) * k; e.py += (ty - e.py) * k; e.pz += (tz - e.pz) * k; }
    const bob = sin(e.t * 2.4) * 0.08, y = e.py + bob, grow = (e.t < 0.3 ? easeOutBack(e.t / 0.3) : 1) * (0.2 + 0.8 * e.fade);
    m.position.set(e.px, y, e.pz); m.rotation.y = Math.atan2(camX - e.px, camZ - e.pz); m.rotation.z = sin(e.t * 1.7) * 0.07; m.scale.setScalar(grow * 1.15);
    m.userData.canopy.rotation.y = e.t * 1.2;
    const sq = 0.04 * sin(e.t * 3.1); m.userData.cloud.scale.set(1 + sq, 1 - sq, 1 + sq);
    imm(GLOW, 0, e.px, y, e.pz, 2.1, e.ca, 0.2 * e.fade, 0);
    if ((e.acc += dt) > 0.16 && !e.killed) {
      e.acc = 0;
      pAdd(CEL, 3, e.px + rr(-0.3, 0.3), y - 0.12, e.pz + rr(-0.3, 0.3), 0, -1, 0, 0.5, 0.1, 0.05, e.cb, e.ca, 0, 9, -0.05, 0);   // a sulky drizzle
      if (rnd() < 0.5) pAdd(GLOW, 3, e.px, y - 0.55, e.pz, rr(-2.5, 2.5), rr(-2, 1), rr(-2.5, 2.5), rr(0.1, 0.2), 0.06, 0.02, e.cb, e.ca, 2, 0, 0.1, 0);
    }
  },
  end(e) { pBurst(CEL, 0, 6, e.px, e.py, e.pz, 0.6, 1.8, 0.5, 0.35, 0.6, 0.4, 0.5, col('#f1ecff'), col('#cdbdf5'), 3, 0, 0, 1); flavour(e.el, e.px, e.py, e.pz, 0.6, 4); } };
function droneFx(follow, x, y, z, dur, el, ca, cb) {
  const e = fxNew(D_DRONE, x, y, z, dur);
  e.el = el; e.ca = ca; e.cb = cb; e.len = 2.65; e.m[0] = take(P_DRONE);
  if (follow) { fxFollow(e, follow, 0); e.len = (bodyH(follow) || 1.6) + 1.0; }
  D_DRONE.tick(e, 0);
  return e;
}

// ---- Snowglobe decoy ----
const D_DECOY = { fadeOut: 0.2,
  tick(e) {
    const m = e.m[0], grow = e.t < 0.3 ? easeOutBack(e.t / 0.3) : 1, drop = e.t < 0.28 ? 1 - e.t / 0.28 : 0, beat = e.t % 1;
    m.position.set(e.x, e.y + drop * drop * 1.6, e.z); m.rotation.z = sin(e.t * 14) * 0.14 * Math.max(0, 1 - beat * 2.2); m.rotation.y = e.t * 0.5;
    m.scale.setScalar(Math.max(0.01, e.r * grow * (0.3 + 0.7 * e.fade)));
    for (let i = 0; i < 5; i++) {                                // snow swirling inside the glass
      const a = e.t * (1.2 + i * 0.23) + i * 1.3;
      imm(GLOW, 0, e.x + sin(a) * 0.3 * e.r, e.y + (0.72 + 0.3 * sin(e.t * 1.6 + i * 2.2)) * e.r, e.z + cos(a) * 0.3 * e.r, 0.13, WHITE, 0.9, 0);
    }
    imm(GLOW, 0, e.x, e.y + 0.7 * e.r, e.z, 2.3 * e.r, e.ca, 0.18 * e.fade, 0);
    if (beat < 0.14) imm(GLOW, 1, e.x, e.y + 1.4 * e.r, e.z, 0.7 * (1 - beat * 5), col(K.goldLt), 1, 0);      // jingle
  },
  end(e) {
    const y = e.y + 0.7 * e.r;
    pBurst(CEL, 2, 12, e.x, y, e.z, 2, 6, 2.5, 0.4, 0.8, 0.2, 0.05, WHITE, e.ca, 1.5, 12, 0, 8);
    pBurst(CEL, 0, 5, e.x, y, e.z, 0.8, 2, 0.6, 0.4, 0.7, 0.5, 0.7, WHITE, col(K.snow), 3, 0, 0, 1);
    pAdd(GLOW, 2, e.x, y, e.z, 0, 0, 0, 0.3, 0.6, 3, WHITE, e.ca, 0, 0, 0, 0);
  } };
function decoyFx(x, y, z, scale, dur, ca, cb) {
  const e = fxNew(D_DECOY, x, y, z, dur);
  e.r = scale * 1.25; e.ca = ca; e.cb = cb; e.m[0] = take(P_DECOY);
  D_DECOY.tick(e, 0);
  return e;
}

// ---- Prism crystal ----
const D_CRYSTAL = { fadeOut: 0.25,
  tick(e) {
    const m = e.m[0], grow = (e.t < 0.3 ? easeOutBack(e.t / 0.3) : 1) * (0.2 + 0.8 * e.fade), y = e.y + 0.85 + sin(e.t * 2) * 0.12, beat = e.t % 1.2 / 1.2;
    m.position.set(e.x, y, e.z); m.scale.setScalar(Math.max(0.01, grow * e.r)); m.userData.inner.rotation.y = e.t * 1.4;
    imm(GLOW, 0, e.x, y, e.z, 1.7 * e.r, col(RAINBOW[(e.t * 3 | 0) % 6]), 0.35 * e.fade, 0);
    imm(GLOW, 2, e.x, e.y + 0.12, e.z, (0.8 + beat * 1.6) * e.r, e.ca, (1 - beat) * e.fade, 0);
    for (let i = 0; i < 2; i++) { const a = e.t * 2.2 + i * PI; imm(GLOW, 1, e.x + sin(a) * 0.5, y + 0.25 * sin(e.t * 3 + i), e.z + cos(a) * 0.5, 0.3, WHITE, e.fade, 0); }
  },
  end(e) { const y = e.y + 0.85; for (let i = 0; i < 6; i++) pBurst(GLOW, 1, 2, e.x, y, e.z, 1, 3.5, 0.6, 0.35, 0.7, 0.34, 0, WHITE, col(RAINBOW[i]), 2, 0, 0, 2); } };
function crystalFx(x, y, z, scale, dur, ca, cb) {
  const e = fxNew(D_CRYSTAL, x, y, z, dur);
  e.r = scale; e.ca = ca; e.cb = cb; e.m[0] = take(P_CRYSTAL);
  D_CRYSTAL.tick(e, 0);
  return e;
}

// ---- rain of streaks under an aurora (Aurora Volley) ----
const RAIN_H = 15, RAIN_V = 42;
function rainHit(x, y, z, a, b, c, d, ca, cb) {
  pAdd(GLOW, 2, x, y + 0.15, z, 0, 0, 0, 0.22, 0.25, 1.1, cb, ca, 0, 0, 0, 0);
  pAdd(CEL, 2, x, y + 0.1, z, rr(-1.5, 1.5), rr(2, 4), rr(-1.5, 1.5), 0.4, 0.15, 0.05, WHITE, ca, 0.5, 12, 0, 6);
}
const D_RAIN = { fadeOut: 0.5, tick(e, dt) {
  if (!e.killed) {
    e.acc += dt * clamp(e.r * e.r * 1.1, 14, 80) * Q;
    const tf = RAIN_H / RAIN_V;
    while (e.acc >= 1) {
      e.acc -= 1; const a = rnd() * TAU, rd = sqrt(rnd()) * e.r, px = e.x + sin(a) * rd, pz = e.z + cos(a) * rd, gy = ground(px, pz);
      pAdd(GLOW, 3, px - 3.4 * tf, gy + RAIN_H, pz - 1.7 * tf, 3.4, -RAIN_V, 1.7, tf, 0.14, 0.1, e.cb, e.ca, 0, 0, 0.35, 0);
      if (rnd() < 0.5) later(tf, rainHit, px, gy, pz, 0, 0, 0, 0, e.ca, e.cb);
    }
  }
  const b = clamp01(e.t / 0.5) * e.fade;
  curtainBuild(e.m[0], e.x, e.y + RAIN_H, e.z, e.r * 1.15, e.t * 0.8, 5, e.ca, 0.6 * b);
  curtainBuild(e.m[1], e.x, e.y + RAIN_H + 1.5, e.z, e.r * 0.9, e.t * 0.6 + 2, 4, e.cb, 0.4 * b);
} };
function rainFx(x, y, z, radius, dur, ca, cb) {
  const e = fxNew(D_RAIN, x, y, z, dur);
  e.r = radius; e.ca = ca; e.cb = cb; e.m[0] = strip(0.9); e.m[1] = strip(0.9);
  D_RAIN.tick(e, 0);
  return e;
}

// ---- falling meteor ----
const D_METEOR = {
  tick(e, dt) {
    const k = clamp01(e.t / e.dur), q = k * k, x = lerp(e.px, e.tx, q), y = lerp(e.py, e.ty, q), z = lerp(e.pz, e.tz, q), m = e.m[0], s = e.a;
    let dx = e.tx - e.px, dy = e.ty - e.py, dz = e.tz - e.pz; const il = 1 / (sqrt(dx * dx + dy * dy + dz * dz) || 1);
    dx *= il; dy *= il; dz *= il;
    m.position.set(x, y, z); m.rotation.x += dt * 5; m.rotation.z += dt * 3; m.scale.set(s, s * 0.86, s * 1.12);
    imm(GLOW, 0, x, y, z, 5.5 * s, col(K.flame), 0.8, 0); imm(GLOW, 0, x, y, z, 2.6 * s, col(K.flameHot), 1, 0);
    immLine(GLOW, 3, x - dx * 3.5 * s, y - dy * 3.5 * s, z - dz * 3.5 * s, dx * 8 * s, dy * 8 * s, dz * 8 * s, 1.7 * s, col(K.flame), 0.9);
    e.acc += dt * 55 * Q;
    while (e.acc >= 1) {
      e.acc -= 1;
      if (rnd() < 0.7) pAdd(CEL, 3, x + rr(-0.5, 0.5) * s, y + rr(-0.5, 0.5) * s, z + rr(-0.5, 0.5) * s, -dx * 4 + rr(-1, 1), -dy * 4 + rr(-1, 1), -dz * 4 + rr(-1, 1), rr(0.3, 0.5), 0.8 * s, 0.2, col(K.flameHot), col(K.flame), 1, -1, 0, 0);
      else pAdd(CEL, 0, x, y, z, rr(-1, 1), rr(0, 1.5), rr(-1, 1), rr(0.6, 1), 0.6 * s, 1.1 * s, col(K.smoke), col(K.smoke), 1, -0.5, 0, 1);
    }
  },
  end(e) {
    if (e.t < e.dur * 0.9) return;                               // killed in flight: no impact
    const p = pal('ember');
    burstFx(e.tx, e.ty + 0.4, e.tz, e.r, 'ember', p.a, p.b);
    ringFx(e.tx, e.tz, e.r * 0.4, e.r * 1.4, 0.6, p.b, 0, 0.7, 0);
    pRing(CEL, 0, 12, e.tx, e.ty + 0.3, e.tz, e.r * 0.5, 4, 0.5, 2, 0.5, 0.9, 0.8, 1.1, col(K.smoke), col(K.cream), 2.5, 0, 0, 1);
    nearShake(e.tx, e.tz, 0.45, 60);
  } };
function meteorFx(x, y, z, radius, dur, scale) {
  const e = fxNew(D_METEOR, x, y, z, dur), H = 36;
  e.tx = x; e.ty = y; e.tz = z; e.px = x - H * 0.45; e.py = y + H; e.pz = z - H * 0.25; e.r = radius; e.a = scale;
  e.m[0] = take(P_ROCK);
  D_METEOR.tick(e, 0);
  return e;
}

// ---- dark dome (Noctyra phase 3): a night shell with stars + a dimmed floor ----
const D_DOME = { fadeOut: 1.0, tick(e) {
  const f = clamp01(e.t / 1.4) * e.fade, m = e.m[0];
  m.position.set(e.x, e.y, e.z); m.scale.setScalar(e.r); m.rotation.y = e.t * 0.02; m.material.opacity = 0.66 * f;
  if (e.c === 0) { e.c = 1; decalPolar(e.m[1], e.x, e.z, 0, e.r, 0, TAU, 0.04); }
  e.m[1].material.opacity = 0.34 * f;
  for (let i = 0; i < 24; i++) {
    const a = i * 2.399 + e.t * 0.03, el = 0.12 + 0.8 * ((i * 0.618) % 1) * 1.3, ce = cos(el), tw = 0.5 + 0.5 * sin(e.t * (1.5 + (i % 5) * 0.6) + i);
    imm(GLOW, 1, e.x + sin(a) * ce * e.r * 0.96, e.y + sin(el) * e.r * 0.96, e.z + cos(a) * ce * e.r * 0.96, e.r * 0.045 * (0.6 + tw), i % 3 === 0 ? col(K.goldLt) : WHITE, f * (0.3 + 0.7 * tw), 0);
  }
} };
function domeFx(x, y, z, radius, dur) {
  const e = fxNew(D_DOME, x, y, z, dur);
  e.r = radius; e.m[0] = take(P_DOME); e.m[0].material.opacity = 0; e.m[1] = decal(false, col(K.night), 0);
  D_DOME.tick(e, 0);
  return e;
}

// ---- generic timed emitters (shape selects the pattern) ----
const EM_HEAL = 0, EM_HELIX = 1, EM_FOUNT = 2, EM_COLUMN = 3, EM_BODY = 4;
const D_EMIT = { tick(e, dt) {
  const k = clamp01(e.t / e.dur);
  e.acc += dt * e.a * Q;
  while (e.acc >= 1) {
    e.acc -= 1;
    const a = rnd() * TAU;
    switch (e.shape) {
      case EM_HEAL: {
        const rd = e.r * rr(0.3, 1), x = e.x + sin(a) * rd, z = e.z + cos(a) * rd;
        if (rnd() < 0.4) pAdd(CEL, 1, x, e.y + rr(0, 0.5), z, 0, rr(1.2, 2.2), 0, rr(0.7, 1.1), 0.2, 0.1, col(K.leaf), col(K.petal), 0.5, -0.4, 0, rr(2, 5));
        else pAdd(GLOW, rnd() < 0.3 ? 1 : 0, x, e.y + rr(0, 0.8), z, 0, rr(1.5, 3), 0, rr(0.6, 1), rr(0.18, 0.32), 0, e.ca, e.cb, 0.4, 0, 0, 0);
        break;
      }
      case EM_HELIX: {                                          // two strands of stars winding upward
        const h = e.t * 9 + (e.n++ % 2) * PI, y = e.y + k * e.len, sx = sin(h), cz = cos(h);
        pAdd(GLOW, 1, e.x + sx * e.r, y, e.z + cz * e.r, sx * 0.6, 1.2, cz * 0.6, rr(0.5, 0.8), rr(0.32, 0.5), 0, e.cb, e.ca, 1, 0, 0, 2);
        pAdd(GLOW, 0, e.x + sx * e.r, y, e.z + cz * e.r, 0, 0.4, 0, rr(0.4, 0.7), 0.2, 0, e.ca, e.ca, 0, 0, 0, 0);
        break;
      }
      case EM_FOUNT: {                                          // glints tossed up and falling back
        const sp = rr(0.8, 3.2), star = rnd() < 0.5;
        pAdd(GLOW, star ? 1 : 3, e.x, e.y, e.z, sin(a) * sp, rr(5, 9), cos(a) * sp, rr(0.6, 1), star ? 0.34 : 0.09, 0.04, e.cb, e.ca, 0.6, 12, star ? 0 : 0.08, star ? 3 : 0);
        break;
      }
      case EM_COLUMN: {                                         // streaks racing up a column
        const rd = e.r * sqrt(rnd());
        pAdd(GLOW, 3, e.x + sin(a) * rd, e.y + rr(0, 0.4), e.z + cos(a) * rd, 0, rr(7, 13), 0, rr(0.25, 0.45), 0.1, 0.04, e.cb, e.ca, 0, 0, 0.18, 0);
        break;
      }
      default:
        mote(e.el, e.x + sin(a) * e.r, e.y + rr(0.05, Math.max(0.3, e.len * 0.85)), e.z + cos(a) * e.r, e.ca, e.cb, 1.6);
    }
  }
} };
function emitFx(shape, x, y, z, follow, dur, rate, radius, height, el, ca, cb) {
  const e = fxNew(D_EMIT, x, y, z, dur);
  e.shape = shape; e.a = rate; e.r = radius; e.len = height; e.el = el; e.ca = ca; e.cb = cb;
  if (follow) fxFollow(e, follow, 0);
  return e;
}

// ---- static decal that just fades (scorch lines, flashes on the ground) ----
const D_FADE = { tick(e) { const k = clamp01(e.t / e.dur); e.m[0].material.opacity = e.b * (1 - k) * (1 - k); } };
function fadeRect(x, z, yaw, length, width, dur, c, opacity) {
  const e = fxNew(D_FADE, x, 0, z, dur);
  e.b = opacity; e.m[0] = decal(true, c, opacity); decalRect(e.m[0], x, z, yaw, 0, length, width, 0.07);
  return e;
}
function fadeDisc(x, z, radius, dur, c, opacity) {
  const e = fxNew(D_FADE, x, 0, z, dur);
  e.b = opacity; e.m[0] = decal(true, c, opacity); decalPolar(e.m[0], x, z, 0, radius, 0, TAU, 0.07);
  return e;
}

// -----------------------------------------------------------------------------
// 6. COMPOSITE ONE-SHOTS (built from the primitives above)
// -----------------------------------------------------------------------------
/** Shake that falls off with distance from the camera. */
function nearShake(x, z, amp, range) {
  const dx = x - camX, dz = z - camZ, d = sqrt(dx * dx + dz * dz);
  if (d < range) shake(amp * (1 - d / range));
}
const _flash = { color: '#ffffff', alpha: 0.3, dur: 0.3 };
function screenFlash(color, alpha, dur) { _flash.color = color; _flash.alpha = alpha; _flash.dur = dur; emit('screen:flash', _flash); }

function burstFx(x, y, z, radius, el, ca, cb) {
  shellFx(x, y, z, radius, ca, cb, 0.34 + radius * 0.02, 0.6, true);
  if (y - ground(x, z) < radius * 0.9 + 0.5) ringFx(x, z, radius * 0.25, radius * 1.05, 0.42, ca, 0, 0.75, 0);
  pAdd(GLOW, 1, x, y, z, 0, 0, 0, 0.18, radius * 2.4, radius * 0.6, cb, ca, 0, 0, 0, 0);
  pBurst(GLOW, 0, 8 + radius * 3, x, y, z, radius * 1.5, radius * 4, 0.5, 0.3, 0.6, 0.2 + radius * 0.05, 0, cb, ca, 4, 0, 0, 0);
  pBurst(GLOW, 3, 8 + radius * 3, x, y, z, radius * 4, radius * 8, 1, 0.16, 0.34, 0.08, 0.03, cb, ca, 5, 6, 0.1, 0);
  flavour(el, x, y, z, radius * 0.8, 4 + radius * 1.5);
}
function hitSpark(x, y, z, el, ca, cb, s, crit) {
  pAdd(GLOW, 1, x, y, z, 0, 0, 0, 0.14, 1.5 * s, 0.3 * s, cb, ca, 0, 0, 0, 0);
  pAdd(GLOW, 2, x, y, z, 0, 0, 0, 0.22, 0.3 * s, 1.8 * s, ca, ca, 0, 0, 0, 0);
  pBurst(GLOW, 3, 4 + 4 * s, x, y, z, 5 * s, 11 * s, 1, 0.14, 0.3, 0.075 * s, 0.03, cb, ca, 5, 12, 0.12, 0);
  pBurst(GLOW, 0, 3, x, y, z, 1, 3, 0.5, 0.25, 0.45, 0.22 * s, 0, ca, ca, 3, 0, 0, 0);
  if (crit) {
    const g = col(K.gold);
    pAdd(GLOW, 1, x, y, z, 0, 0, 0, 0.24, 2.6 * s, 0.6 * s, WHITE, g, 0, 0, 0, 1.5);
    pBurst(GLOW, 1, 4, x, y, z, 2, 5, 1, 0.3, 0.5, 0.36, 0, WHITE, g, 3, 0, 0, 3);
  }
  flavour(el, x, y, z, 0.6 * s, 1 + s * 2);
}
/** ringFx with the argument order later() delivers (7 numbers, then colours). */
function ringLater(x, z, r0, r1, dur, width, opacity, c) { ringFx(x, z, r0, r1, dur, c, width, opacity, 0); }
function dustFx(x, y, z, n, c, s) {
  pBurst(CEL, 0, n, x, y + 0.12, z, 0.6 * s, 1.8 * s, 0.5, 0.3, 0.55, 0.3 * s, 0.42 * s, c, c, 3.5, -0.3, 0, 1);
}
function landingFx(x, y, z, s, c) {
  pRing(CEL, 0, 6 + s * 4, x, y + 0.14, z, 0.25 * s, 3.2 * s, 0.2, 1, 0.35, 0.6, 0.34 * s, 0.5 * s, c, c, 4, 0, 0, 1);
  if (s > 1.05) ringFx(x, z, 0.2, 1.6 * s, 0.32, c, 0, 0.45, 0);
}
// Surface-relative impacts. Droplets travel out and up, then fall under
// gravity. A walking foot disturbs less water than a running landing.
function wadeFx(x,y,z,depth,speed,impact=false){
  const force=clamp(.38+.055*speed+.34*Math.min(1,depth),.42,1.3);
  const scale=force*(impact?1.3:1);
  ringFx(x,z,.08,.85*scale,.46,col(SURF.water),.045,.78,0);
  pRing(CEL,3,Math.round(12*scale),x,y+.035,z,.09,1.05*scale,
    1.4*scale,3.5*scale,.24,.48,.14*scale,.035,WHITE,col(SURF.water),.6,9.81,-.07,0);
}
function contact(p){
  const player=G.player;
  if(player.deck||player.ride||player.seat)return;
  return G.sys.real?.waterContact?.(p.x,p.z,p.y);
}
function splashFx(x, y, z, s) {
  const t = pal('tide');
  ringFx(x, z, 0.2, 1.5 * s, 0.6, col(SURF.water), 0, 0.7, 0);
  later(0.15, ringLater, x, z, 0.1, 1.0 * s, 0.5, 0, 0.5, col(SURF.water), null);
  pBurst(CEL, 3, 8 * s, x, y + 0.1, z, 1.5 * s, 3.5 * s, 4 * s, 0.45, 0.8, 0.16, 0.05, WHITE, t.b, 0.4, 13, -0.06, 0);
  pBurst(CEL, 0, 3, x, y + 0.2, z, 0.5, 1.4, 0.8, 0.3, 0.5, 0.34 * s, 0.42 * s, WHITE, col(SURF.water), 3, 0, 0, 1);
}
function healFx(x, y, z, follow, s) {
  const g = col(K.leaf), au = col(K.goldLt);
  emitFx(EM_HEAL, x, y, z, follow, 0.9, 34, 0.55 * s, 1.6, 'bloom', g, au);
  pAdd(GLOW, 2, x, y + 0.25, z, 0, 0, 0, 0.4, 0.5, 2.6 * s, g, au, 0, 0, 0, 0);
  ringFx(x, z, 0.2, 1.3 * s, 0.5, g, 0, 0.6, 0);
}
function levelUpFx(x, y, z, follow, ca, cb) {
  const p = pillarFx(x, y, z, 0.7, 5.5, 1.0, 'lumen', ca, cb);
  if (follow) fxFollow(p, follow, 0);
  ringFx(x, z, 0.3, 3.2, 0.6, ca, 0, 0.85, 0);
  later(0.18, ringLater, x, z, 0.3, 2.2, 0.5, 0, 0.6, cb, null);
  emitFx(EM_HELIX, x, y, z, follow, 1.1, 46, 0.75, 2.4, 'lumen', ca, cb);
  pBurst(GLOW, 1, 12, x, y + 1.2, z, 2, 5, 2, 0.5, 0.9, 0.4, 0, WHITE, ca, 2.5, 2, 0, 3);
}
function unlockFx(x, y, z, follow, ca, cb) {
  levelUpFx(x, y, z, follow, ca, cb);
  shellFx(x, y + 1, z, 3.2, ca, cb, 0.5, 0.5, false);
  later(0.3, ringLater, x, z, 0.5, 5, 0.7, 0, 0.7, ca, null);
  for (let i = 0; i < 6; i++) pBurst(CEL, 1, 4, x, y + 1.6, z, 2, 5, 4, 1.0, 1.7, 0.2, 0.12, col(RAINBOW[i]), col(RAINBOW[(i + 1) % 6]), 1.6, 5, 0, 7);   // confetti
  emitFx(EM_FOUNT, x, y + 0.4, z, follow, 0.7, 40, 0, 0, 'lumen', ca, cb);
}
function pickupFx(x, y, z, ca, cb) {
  pAdd(GLOW, 1, x, y, z, 0, 0, 0, 0.2, 1.1, 0.2, cb, ca, 0, 0, 0, 0);
  pBurst(GLOW, 1, 4, x, y, z, 0.6, 1.8, 1.4, 0.35, 0.6, 0.26, 0, cb, ca, 2, 0, 0, 2);
  pAdd(GLOW, 2, x, y, z, 0, 0, 0, 0.25, 0.2, 1.1, ca, ca, 0, 0, 0, 0);
}
function chestFx(x, y, z, ca, cb) {
  pillarFx(x, y + 0.3, z, 0.55, 4.2, 0.9, 'lumen', ca, cb);
  ringFx(x, z, 0.3, 2.6, 0.5, ca, 0, 0.8, 0);
  emitFx(EM_FOUNT, x, y + 0.6, z, null, 0.8, 44, 0, 0, 'lumen', ca, cb);
  pAdd(GLOW, 1, x, y + 0.8, z, 0, 0, 0, 0.3, 3.2, 0.6, WHITE, ca, 0, 0, 0, 1);
  pBurst(GLOW, 1, 8, x, y + 0.8, z, 1.5, 4, 2.5, 0.5, 0.9, 0.36, 0, WHITE, ca, 2.2, 3, 0, 3);
}
function shardBurst(x, y, z, a, b, c, d, ca, cb) {
  pAdd(GLOW, 1, x, y, z, 0, 0, 0, 0.3, 3, 0.5, WHITE, ca, 0, 0, 0, 2);
  pBurst(GLOW, 1, 10, x, y, z, 1.5, 4.5, 1, 0.5, 1, 0.36, 0, WHITE, ca, 2.4, 0, 0, 3);
  pBurst(GLOW, 3, 10, x, y, z, 5, 10, 0, 0.2, 0.4, 0.07, 0.02, cb, ca, 4, 0, 0.12, 0);
  pAdd(GLOW, 2, x, y, z, 0, 0, 0, 0.4, 0.4, 3.4, cb, ca, 0, 0, 0, 0);
}
function shardFx(x, y, z) {
  const ca = col('#c9b8ff'), cb = WHITE;
  pAdd(GLOW, 2, x, y, z, 0, 0, 0, 0.16, 2.4, 0.2, ca, cb, 0, 0, 0, 0);            // the sky-splinter pulls its light in...
  pRing(GLOW, 0, 8, x, y, z, 1.4, -8, -0.3, 0.3, 0.14, 0.17, 0.16, 0.05, ca, cb, 0, 0, 0, 0);
  later(0.15, shardBurst, x, y, z, 0, 0, 0, 0, ca, cb);                           // ...and lets it go
}
function waypointFx(x, y, z) {
  const g = col(K.gold), gl = col(K.goldLt);
  pillarFx(x, y, z, 0.6, 8, 1.3, 'ember', g, gl);
  ringFx(x, z, 0.4, 6, 0.8, g, 0, 0.85, 0);
  later(0.22, ringLater, x, z, 0.4, 4, 0.7, 0, 0.6, gl, null);
  pDisc(GLOW, 0, 20, x, z, 3, 0, 1.5, 4, 0.8, 1.6, 0.18, 0, gl, g, 0.8, -0.6, 0, 0);
  pAdd(GLOW, 1, x, y + 2.6, z, 0, 0, 0, 0.35, 4, 0.8, WHITE, g, 0, 0, 0, 1);
  fadeDisc(x, z, 4.5, 1.2, g, 0.25);
}
function shrineFx(x, y, z) {
  const t = col(K.teal), g = col(K.goldLt);
  pillarFx(x, y, z, 0.9, 9, 1.5, 'lumen', t, g);
  ringFx(x, z, 0.5, 7, 0.8, t, 0, 0.85, 0);                                       // three bell-rings
  later(0.3, ringLater, x, z, 0.5, 7, 0.8, 0, 0.75, g, null);
  later(0.6, ringLater, x, z, 0.5, 7, 0.8, 0, 0.65, t, null);
  emitFx(EM_HELIX, x, y, z, null, 1.4, 40, 1.1, 4, 'lumen', t, g);
  pBurst(GLOW, 1, 12, x, y + 1.5, z, 2, 6, 2, 0.6, 1.1, 0.4, 0, WHITE, g, 2.2, 2, 0, 3);
}
function teleportFx(x, y, z, ca, cb) {
  emitFx(EM_COLUMN, x, y, z, null, 0.45, 70, 0.65, 0, 'lumen', ca, cb);
  ringFx(x, z, 0.3, 2.4, 0.45, ca, 0, 0.8, 0);
  pillarFx(x, y, z, 0.45, 5, 0.45, 'none', ca, cb);
  pAdd(GLOW, 1, x, y + 1, z, 0, 0, 0, 0.22, 2.6, 0.4, WHITE, ca, 0, 0, 0, 0);
}
function lightningFx(x, z, distant = false) {
  const g = ground(x, z), ca = col('#d9c8ff'), cb = WHITE, sx = x + rr(-8, 8), sz = z + rr(-8, 8), top = g + 72;
  boltFx(sx, top, sz, x, g, z, 0.95, 0.42, ca, cb, 3.2);
  for (let i = 0; i < 2; i++) {                                                   // side forks from part-way down
    const u = rr(0.3, 0.7), bx = lerp(sx, x, u), by = lerp(top, g, u), bz = lerp(sz, z, u);
    boltFx(bx, by, bz, bx + rr(-14, 14), by - rr(8, 20), bz + rr(-14, 14), 0.4, 0.3, ca, cb, 1.6);
  }
  if (distant) return; // Earth storms light the sky without a combat impact, screen flash or shake.
  shellFx(x, g + 0.5, z, 3, ca, cb, 0.3, 0.6, true);
  ringFx(x, z, 0.4, 5, 0.5, ca, 0, 0.8, 0);
  flavour('volt', x, g + 0.5, z, 2, 8);
  dustFx(x, g, z, 5, col(K.smoke), 1.4);
  const dx = x - camX, dz = z - camZ, d = sqrt(dx * dx + dz * dz);
  if (d < 220) screenFlash('#efe6ff', 0.34 * (1 - d / 240), 0.22);
  nearShake(x, z, 0.4, 70);
}

// signature bursts of the 15 reactions (x,y,z = target, c = reaction colour, cl = its light tone)
const REACT = {
  thawburst(x, y, z, c, cl) {                                                     // frost flash-boils
    shellFx(x, y, z, 1.9, c, cl, 0.3, 0.55, true);
    pBurst(CEL, 0, 8, x, y, z, 1, 3.5, 1.5, 0.5, 0.9, 0.5, 0.8, WHITE, col(K.steam), 2.5, -0.6, 0, 1.5);
    flavour('ember', x, y, z, 1, 3); flavour('rime', x, y, z, 1, 3);
  },
  flashfire(x, y, z, c, cl) {                                                     // explosion
    burstFx(x, y, z, 4.5, 'ember', c, cl);
    pRing(CEL, 3, 14, x, ground(x, z) + 0.2, z, 2.4, 3.5, 2, 4, 0.4, 0.7, 0.5, 0.1, col(K.flameHot), c, 2, -1, 0, 0);
    nearShake(x, z, 0.16, 40);
  },
  wildfire(x, y, z, c, cl) {                                                      // fire running through briar
    ringFx(x, z, 0.5, 5, 0.6, c, 0, 0.8, 0);
    pDisc(CEL, 3, 22, x, z, 5, 0.4, 1.5, 3.5, 0.5, 1.1, 0.42, 0.1, col(K.flameHot), c, 1.2, -1.5, 0, 0);
    pDisc(CEL, 1, 8, x, z, 4, 1, 2, 4, 0.7, 1.1, 0.18, 0.08, col(K.leaf), c, 1.5, 3, 0, 6);
  },
  scald(x, y, z, c, cl) {                                                         // steam
    pBurst(CEL, 0, 12, x, y, z, 0.8, 2.6, 2.4, 0.6, 1.1, 0.5, 0.9, WHITE, col(K.steam), 2.2, -1.2, 0, 1.5);
    pAdd(GLOW, 2, x, y, z, 0, 0, 0, 0.35, 0.5, 3.4, cl, c, 0, 0, 0, 0);
    flavour('tide', x, y, z, 1, 4);
  },
  sunflare(x, y, z, c, cl) {                                                      // a little noon
    pAdd(GLOW, 1, x, y, z, 0, 0, 0, 0.4, 7, 1.5, WHITE, c, 0, 0, 0, 0.6);
    pBurst(GLOW, 3, 20, x, y, z, 10, 18, 0, 0.2, 0.36, 0.1, 0.03, WHITE, c, 3, 0, 0.14, 0);
    shellFx(x, y, z, 3.5, c, cl, 0.4, 0.6, true);
    ringFx(x, z, 0.4, 3.5, 0.45, c, 0, 0.8, 0);
  },
  shatterarc(x, y, z, c, cl) {                                                    // lightning cracks the ice
    const g = ground(x, z) + 0.3, v = pal('volt');
    for (let i = 0; i < 4; i++) { const a = rnd() * TAU; boltFx(x, y, z, x + sin(a) * 3.5, g, z + cos(a) * 3.5, 0.2, 0.26, v.a, v.b, 0.5); }
    flavour('rime', x, y, z, 1.6, 10);
    ringFx(x, z, 0.3, 3.5, 0.45, c, 0, 0.8, 0);
  },
  frostbriar(x, y, z, c, cl) {                                                    // frozen thorns erupt in a ring
    const g = ground(x, z) + 0.1;
    ringFx(x, z, 0.3, 3, 0.5, c, 0, 0.8, 0);
    pRing(CEL, 2, 16, x, g, z, 1.9, 0.6, 6, 9, 0.35, 0.55, 0.22, 0.08, WHITE, c, 1, 16, 0.22, 0);
    pRing(CEL, 1, 8, x, g, z, 1.2, 2, 2, 4, 0.7, 1.1, 0.18, 0.08, col(K.leaf), cl, 1.5, 4, 0, 6);
  },
  glaciate(x, y, z, c, cl) {                                                      // freezes solid
    const r = pal('rime');
    pillarFx(x, ground(x, z), z, 0.8, 2.8, 0.5, 'rime', r.a, r.b);
    flavour('rime', x, y, z, 1.2, 8);
    pBurst(CEL, 0, 5, x, y, z, 0.6, 1.8, 0.4, 0.4, 0.7, 0.45, 0.7, WHITE, col(K.snow), 3, 0, 0, 1);
    ringFx(x, z, 0.3, 2.4, 0.5, c, 0, 0.8, 0);
  },
  prism(x, y, z, c, cl) {                                                         // starlight sets in ice
    for (let i = 0; i < 6; i++) pBurst(GLOW, 1, 3, x, y, z, 1.5, 4, 0.8, 0.45, 0.85, 0.36, 0, WHITE, col(RAINBOW[i]), 2.4, 0, 0, 2.5);
    pAdd(GLOW, 2, x, y, z, 0, 0, 0, 0.35, 0.4, 3.2, WHITE, c, 0, 0, 0, 0);
    shellFx(x, y, z, 1.6, c, cl, 0.3, 0.5, false);
  },
  sporestorm(x, y, z, c, cl) {                                                    // charged pollen
    pBurst(CEL, 0, 7, x, y, z, 1, 2.8, 0.8, 0.5, 0.9, 0.42, 0.7, cl, c, 2.6, -0.3, 0, 1.2);
    pBurst(GLOW, 0, 14, x, y, z, 1, 4, 0.5, 0.6, 1.2, 0.14, 0, cl, c, 2, -0.4, 0, 0);
    flavour('volt', x, y, z, 0.8, 4);
    pAdd(GLOW, 2, x, y, z, 0, 0, 0, 0.3, 0.4, 2.6, c, c, 0, 0, 0, 0);
  },
  conduct(x, y, z, c, cl) {                                                       // lightning takes the wet road
    const g = ground(x, z) + 0.2, v = pal('volt');
    ringFx(x, z, 0.3, 2.8, 0.4, c, 0, 0.85, 0);
    for (let i = 0; i < 3; i++) { const a = rnd() * TAU; boltFx(x, y + 0.6, z, x + sin(a) * 2.4, g, z + cos(a) * 2.4, 0.18, 0.22, v.a, v.b, 0.4); }
    flavour('volt', x, y, z, 1.2, 8); flavour('tide', x, y, z, 0.8, 3);
  },
  starpulse(x, y, z, c, cl) {                                                     // ringing pulse of light
    ringFx(x, z, 0.4, 5, 0.5, c, 0, 0.85, 0);
    later(0.16, ringLater, x, z, 0.4, 5, 0.5, 0, 0.7, cl, null);
    shellFx(x, y, z, 5, c, cl, 0.45, 0.35, false);
    pBurst(GLOW, 1, 14, x, y, z, 3, 8, 0.5, 0.4, 0.8, 0.4, 0, WHITE, c, 2.6, 0, 0, 2);
  },
  overgrowth(x, y, z, c, cl) {                                                    // a watered garden springs up
    ringFx(x, z, 0.4, 4.5, 0.6, c, 0, 0.8, 0);
    pDisc(CEL, 1, 16, x, z, 4, 0.5, 2.5, 5, 0.8, 1.3, 0.2, 0.1, col(K.leaf), col(K.petal), 1.2, 4, 0, 6);
    pDisc(GLOW, 0, 12, x, z, 4, 0, 1, 2.5, 0.8, 1.4, 0.16, 0, c, col(K.goldLt), 0.6, -0.3, 0, 0);
    flavour('tide', x, y, z, 1, 4);
  },
  radiantbloom(x, y, z, c, cl) {                                                  // a flower opens to the starlight
    pRing(CEL, 1, 12, x, y, z, 0.3, 3.4, 0.6, 1.4, 0.6, 0.9, 0.34, 0.16, col(K.petal), cl, 2.4, 0.6, 0, 3);
    pRing(CEL, 1, 8, x, y, z, 0.2, 1.8, 1.2, 2, 0.6, 0.9, 0.26, 0.12, WHITE, col(K.petal), 2.4, 0.6, 0, 3);
    pBurst(GLOW, 0, 14, x, y, z, 0.5, 2, 2.2, 0.8, 1.4, 0.17, 0, col(K.goldLt), c, 1, -0.8, 0, 0);
    pAdd(GLOW, 1, x, y, z, 0, 0, 0, 0.35, 3.2, 0.6, WHITE, c, 0, 0, 0, 0);
  },
  mirrormist(x, y, z, c, cl) {                                                    // shining fog
    pDisc(CEL, 0, 12, x, z, 5, 0.5, 0.2, 0.8, 1.0, 1.8, 0.7, 1.1, WHITE, c, 1, 0, 0, 0.6);
    pDisc(GLOW, 1, 12, x, z, 5, 0, 0.4, 1.4, 0.6, 1.2, 0.34, 0, WHITE, c, 0.5, 0, 0, 1.5);
    ringFx(x, z, 0.4, 5, 0.7, c, 0, 0.6, 0);
  },
};

// -----------------------------------------------------------------------------
// 7. spawn() TYPE TABLE  (each entry maps the option bag onto the primitives; returns a handle or 0)
// -----------------------------------------------------------------------------
const EMPTY = Object.freeze({});
function isHero(f) { return !!f && (f === G.player || f.pos === G.player.pos); }
function dur(o, d) { return o.dur > 0 ? o.dur : d; }
/** End point of a two-point effect: tx/ty/tz, else dir * len, else yaw * len. Result in _v2. */
function endPoint(o, len) {
  if (o.tx !== undefined || o.tz !== undefined) _v2.set(o.tx !== undefined ? o.tx : S.x, o.ty !== undefined ? o.ty : S.y, o.tz !== undefined ? o.tz : S.z);
  else if (o.dirX !== undefined || o.dirY !== undefined || o.dirZ !== undefined) _v2.set(S.x + (o.dirX || 0) * len, S.y + (o.dirY || 0) * len, S.z + (o.dirZ || 0) * len);
  else { const yaw = o.yaw || 0; _v2.set(S.x + sin(yaw) * len, S.y, S.z + cos(yaw) * len); }
  return _v2;
}
const TYPES = {
  hitSpark(o) { readOpts(o); hitSpark(S.x, S.y, S.z, S.el, S.ca, S.cb, S.scale * (o.heavy ? 1.45 : 1), !!o.crit); return 0; },
  slash(o) {
    readOpts(o);
    slashFx(S.x, S.y, S.z, o.yaw || 0, (o.radius > 0 ? o.radius : 2.6) * S.scale, o.arc > 0 ? o.arc : 2.2, S.ca, S.cb, o.tilt || 0, o.dir < 0 ? -1 : 1, dur(o, 0.24));
    return 0;
  },
  elemBurst(o) { readOpts(o); burstFx(S.x, S.y, S.z, (o.radius > 0 ? o.radius : 2) * S.scale, S.el, S.ca, S.cb); return 0; },
  ring(o) {
    readOpts(o);
    const sp = o.speed > 0 ? o.speed : 0;
    const r = (o.radius > 0 ? o.radius : sp > 0 && o.dur > 0 ? sp * o.dur : 3) * S.scale, r0 = sp > 0 ? 0.3 : r * 0.15;
    return ringFx(S.x, S.z, r0, r, o.dur > 0 ? o.dur : sp > 0 ? Math.max(0.1, (r - r0) / sp) : 0.5, S.ca, o.width > 0 ? o.width : 0, 0.85, sp).id;
  },
  pillar(o) {
    readOpts(o);
    const r = (o.radius > 0 ? o.radius : 1) * S.scale;
    ringFx(S.x, S.z, r * 0.3, r * 1.9, 0.4, S.ca, 0, 0.7, 0);
    const e = pillarFx(S.x, S.y, S.z, r, o.height > 0 ? o.height : 5 + r * 2, dur(o, 0.8), S.el, S.ca, S.cb);
    if (o.follow) fxFollow(e, o.follow, 0);
    return e.id;
  },
  beam(o) {
    readOpts(o);
    const t = endPoint(o, o.length > 0 ? o.length : 12);
    const e = beamFx(S.x, S.y, S.z, t.x, t.y, t.z, (o.radius > 0 ? o.radius : 0.5) * S.scale, dur(o, 0.4), S.ca, S.cb);
    if (o.follow) fxFollow(e, o.follow, o.follow.pos ? 1.0 : bodyH(o.follow) * 0.5);
    return e.id;
  },
  chain(o) {
    readOpts(o);
    const t = endPoint(o, o.length > 0 ? o.length : 6), len = Math.hypot(t.x - S.x, t.y - S.y, t.z - S.z);
    const e = boltFx(S.x, S.y, S.z, t.x, t.y, t.z, 0.22 * S.scale, dur(o, 0.25), S.ca, S.cb, Math.min(1.1, 0.25 + len * 0.07));
    flavour(S.el === 'none' ? 'volt' : S.el, t.x, t.y, t.z, 0.6, 3);
    return e.id;
  },
  zone(o) {
    readOpts(o);
    const e = zoneFx(S.x, S.z, (o.radius > 0 ? o.radius : 3) * S.scale, dur(o, Infinity), S.el, S.ca, S.cb, o.burn);
    if (o.follow) fxFollow(e, o.follow, 0);
    return e.id;
  },
  telegraph(o) {
    readOpts(o);
    const sh = o.shape === 'cone' ? 1 : o.shape === 'line' ? 2 : o.shape === 'ring' ? 3 : 0;
    const fill = o.color ? S.ca : col(K.warn), rim = S.el !== 'none' ? pal(S.el).a : col(K.warnRim);
    const radius = o.radius > 0 ? o.radius : 3, length = o.length > 0 ? o.length : radius, width = o.width > 0 ? o.width : sh === 3 ? 1.2 : 2;
    return teleFx(sh, S.x, S.z, o.yaw || 0, radius, o.arc > 0 ? o.arc : 1.6, length, width, dur(o, 1), fill, rim, o.follow).id;
  },
  trail(o) {
    const f = o.follow;
    if (!f || gone(f)) return 0;
    readOpts(o);
    return trailFx(f, f.pos ? 0.95 : bodyH(f) * 0.5, dur(o, 0.5), (o.width > 0 ? o.width : 0.55) * S.scale, S.ca).id;
  },
  aura(o) { readOpts(o); return auraFx(S.x, S.y, S.z, o.follow, dur(o, Infinity), o.count > 0 ? o.count : 9, S.el, S.ca, S.cb).id; },
  shieldBubble(o) {
    readOpts(o);
    const f = o.follow, r = (o.radius > 0 ? o.radius : f ? Math.max(bodyH(f) * 0.66, bodyR(f) * 1.6, 0.9) : 1.1) * S.scale;
    const e = bubbleFx(f, S.x, f ? S.y : S.y + r * 0.8, S.z, r, dur(o, Infinity), S.ca, S.cb);
    if (isHero(f)) { e.hero = true; heroBubbles++; }
    return e.id;
  },
  orbit(o) {
    readOpts(o);
    return orbitFx(o.follow, S.x, S.y + 1, S.z, o.count > 0 ? o.count : 3, (o.radius > 0 ? o.radius : 2.5) * S.scale, dur(o, Infinity), S.el, S.ca, S.cb).id;
  },
  drone(o) {
    readOpts(o);
    const p = S.el === 'none' && !o.color ? pal('volt') : null;
    return droneFx(o.follow, S.x, S.y, S.z, dur(o, Infinity), p ? 'volt' : S.el, p ? p.a : S.ca, p ? p.b : S.cb).id;
  },
  decoy(o) {
    readOpts(o);
    const p = S.el === 'none' && !o.color ? pal('rime') : null;
    return decoyFx(S.x, S.y, S.z, S.scale, dur(o, Infinity), p ? p.a : S.ca, p ? p.b : S.cb).id;
  },
  crystal(o) {
    readOpts(o);
    const p = S.el === 'none' && !o.color ? pal('rime') : null;
    return crystalFx(S.x, S.y, S.z, S.scale, dur(o, Infinity), p ? p.a : S.ca, p ? p.b : S.cb).id;
  },
  heal(o) { readOpts(o); healFx(S.x, S.y, S.z, o.follow || null, S.scale); return 0; },
  levelUp(o) { readOpts(o); levelUpFx(S.x, S.y, S.z, o.follow || null, o.color ? S.ca : col(K.gold), o.color ? S.cb : col(K.goldLt)); return 0; },
  unlock(o) { readOpts(o); unlockFx(S.x, S.y, S.z, o.follow || null, o.color || S.el !== 'none' ? S.ca : col(K.gold), o.color || S.el !== 'none' ? S.cb : col(K.goldLt)); return 0; },
  pickup(o) { readOpts(o); pickupFx(S.x, S.y + (o.y === undefined ? 0.5 : 0), S.z, o.color || S.el !== 'none' ? S.ca : col(K.gold), o.color || S.el !== 'none' ? S.cb : col(K.goldLt)); return 0; },
  chestOpen(o) {
    readOpts(o);
    const tier = o.tier && CHEST_TIERS[o.tier] ? CHEST_TIERS[o.tier].color : null, c = o.color || tier || K.gold;
    chestFx(S.x, S.y, S.z, col(c), lite(c));
    return 0;
  },
  shardCollect(o) { readOpts(o); shardFx(S.x, S.y, S.z); return 0; },
  waypointLight(o) { readOpts(o); waypointFx(S.x, S.y, S.z); return 0; },
  shrineSolve(o) { readOpts(o); shrineFx(S.x, S.y, S.z); return 0; },
  teleport(o) { readOpts(o); teleportFx(S.x, S.y, S.z, o.color || S.el !== 'none' ? S.ca : col(K.goldLt), o.color || S.el !== 'none' ? S.cb : WHITE); return 0; },
  dust(o) {
    readOpts(o);
    dustFx(S.x, S.y, S.z, o.count > 0 ? o.count : 4, o.color ? S.ca : col(SURF[surfaceAt(S.x, S.z)] || K.cream), S.scale);
    return 0;
  },
  splash(o) { readOpts(o); splashFx(S.x, o.y === undefined ? 0 : S.y, S.z, S.scale); return 0; },
  landing(o) { readOpts(o); landingFx(S.x, S.y, S.z, S.scale, o.color ? S.ca : col(SURF[surfaceAt(S.x, S.z)] || K.cream)); return 0; },
  arrowRain(o) {
    readOpts(o);
    const p = S.el === 'none' && !o.color ? pal('rime') : null;
    return rainFx(S.x, S.y, S.z, (o.radius > 0 ? o.radius : 6) * S.scale, dur(o, 6), p ? p.a : S.ca, p ? p.b : S.cb).id;
  },
  meteor(o) {
    readOpts(o);
    const r = o.radius > 0 ? o.radius : 4;
    return meteorFx(S.x, o.y === undefined ? ground(S.x, S.z) : S.y, S.z, r, dur(o, 1.2), S.scale * clamp(r * 0.22, 0.7, 1.6)).id;
  },
  darkDome(o) { readOpts(o); return domeFx(S.x, S.y, S.z, (o.radius > 0 ? o.radius : 24) * S.scale, dur(o, Infinity)).id; },
  lightning(o) { readOpts(o); lightningFx(S.x, S.z); return 0; },
  text() { return 0; },                    // reaction / floating labels are drawn by ui.js
};

// -----------------------------------------------------------------------------
// 8. BUS LISTENERS (fx reacts to the game by itself)
// -----------------------------------------------------------------------------
const statusUntil = new WeakMap();           // follow target -> fx clock time its status motes run to
let swingFlip = 1, lastTpT = -9, lastTpX = 0, lastTpZ = 0;
const SWING_TILT = [0.32, -0.32, 0.12, -0.85];
function okPos(p) { return !!p && p.x === p.x && p.z === p.z && p.x !== undefined && p.z !== undefined; }
function yOf(p) { return p.y === p.y && p.y !== undefined && p.y !== null ? p.y : ground(p.x, p.z); }
function applyQuality() { const q = G.settings && G.settings.quality; Q = q === 'low' ? 0.5 : q === 'medium' ? 0.75 : 1; }

function onHit(p) {
  if (!okPos(p)) return;
  const el = p.element && PAL[p.element] ? p.element : 'none', pl = pal(el), x = p.x, y = yOf(p), z = p.z;
  if (p.blocked) {                                             // dodged / invulnerable: a clean white ping
    pAdd(GLOW, 2, x, y, z, 0, 0, 0, 0.25, 0.4, 1.7, WHITE, WHITE, 0, 0, 0, 0);
    pAdd(GLOW, 1, x, y, z, 0, 0, 0, 0.18, 0.9, 0.2, WHITE, WHITE, 0, 0, 0, 0);
    return;
  }
  if (p.kind === 'dot') { flavour(el, x, y, z, 0.4, 1); return; }
  if (p.kind === 'fall') { dustFx(x, ground(x, z), z, 6, col(SURF[surfaceAt(x, z)] || K.cream), 1.2); return; }
  if (p.target === 'hero') {
    if (el === 'none') hitSpark(x, y, z, el, col(K.hurt), WHITE, p.heavy ? 1.5 : 1.05, false);
    else hitSpark(x, y, z, el, pl.a, pl.b, p.heavy ? 1.5 : 1.05, false);
    return;
  }
  let s = p.heavy ? 1.45 : 1;
  if (p.crit) s *= 1.2;
  if (p.kind === 'reaction' || p.kind === 'proc') s *= 0.8;
  if (p.shield) {                                              // soaked up by an elemental shell: glassy chips, no flesh hit
    const sh = p.enemy && p.enemy.shield, sp = pal(sh && sh.element ? sh.element : el);
    pAdd(GLOW, 2, x, y, z, 0, 0, 0, 0.26, 0.5, 2.2 * s, sp.b, sp.a, 0, 0, 0, 0);
    pBurst(CEL, 2, 3, x, y, z, 2, 5, 1.5, 0.3, 0.6, 0.16, 0.05, WHITE, sp.a, 1.5, 12, 0, 8);
    s *= 0.75;
  }
  hitSpark(x, y, z, el, pl.a, pl.b, s, !!p.crit);
}

function onSwing(p) {
  if (!p || !p.shape) return;
  const pp = G.player.pos, x = p.x === p.x && p.x !== undefined ? p.x : pp.x, z = p.z === p.z && p.z !== undefined ? p.z : pp.z;
  const y = p.y === p.y && p.y !== undefined ? p.y : pp.y, yaw = p.yaw || 0, sh = p.shape;
  const el = p.element && PAL[p.element] ? p.element : 'none', pl = pal(el), sn = sin(yaw), cs = cos(yaw);
  const heavy = !!(p.hit && p.hit.heavy) || p.kind === 'charged' || p.kind === 'plunge' || p.kind === 'ult';
  const big = p.kind === 'ult' ? 2 : p.kind === 'skill' ? 1 : 0;
  swingFlip = -swingFlip;
  switch (sh.type) {
    case 'arc': {
      const range = sh.range || 2.6, arc = sh.arc || 2.2;
      if (el === 'volt' && range > 5) {                        // a forking cone of lightning instead of a blade arc
        for (let i = 0; i < 4; i++) {
          const a = yaw + (i / 3 - 0.5) * arc * 0.85 + rr(-0.08, 0.08), d = range * rr(0.8, 1);
          boltFx(x + sn * 0.6, y + 1.15, z + cs * 0.6, x + sin(a) * d, y + rr(0.4, 1.4), z + cos(a) * d, 0.2, 0.26, pl.a, pl.b, 0.55);
        }
        flavour('volt', x + sn * range * 0.5, y + 1, z + cs * range * 0.5, 2, 8);
        break;
      }
      const idx = (p.index | 0) & 3;
      slashFx(x, y + 1.0, z, yaw, range, arc, pl.a, pl.b, SWING_TILT[idx] * (idx === 2 ? swingFlip : 1), idx % 2 ? -1 : 1, heavy ? 0.3 : 0.22);
      if (heavy) slashFx(x, y + 1.0, z, yaw, range * 0.72, arc, pl.b, WHITE, -SWING_TILT[idx], idx % 2 ? 1 : -1, 0.24);
      if (el !== 'none') flavour(el, x + sn * range * 0.6, y + 1, z + cs * range * 0.6, 1.2, 3);
      break;
    }
    case 'circle': {
      const r = sh.radius || 3, off = sh.offset || 0, cx = x + sn * off, cz = z + cs * off, g = ground(cx, cz);
      if (p.kind === 'plunge') {
        landingFx(cx, g, cz, 1.6, col(SURF[surfaceAt(cx, cz)] || K.cream));
        ringFx(cx, cz, 0.3, r, 0.35, pl.a, 0, 0.85, 0);
        shellFx(cx, g + 0.3, cz, r * 0.6, pl.a, pl.b, 0.26, 0.5, false);
        flavour(el, cx, g + 0.4, cz, 1.4, 5);
        break;
      }
      slashFx(cx, y + 0.9, cz, yaw, r, 5.8, pl.a, pl.b, 0.08 * swingFlip, swingFlip, heavy ? 0.34 : 0.26);
      if (heavy || big) ringFx(cx, cz, r * 0.25, r, 0.38, pl.a, 0, 0.8, 0);
      if (big === 2) { burstFx(cx, g + 0.6, cz, r * 0.8, el, pl.a, pl.b); pillarFx(cx, g, cz, Math.min(2.2, r * 0.3), 9, 0.7, el, pl.a, pl.b); }
      else if (big === 1) { shellFx(cx, y + 0.8, cz, r * 0.75, pl.a, pl.b, 0.32, 0.5, false); flavour(el, cx, y + 0.8, cz, r * 0.5, 8); }
      break;
    }
    case 'line': {
      const len = sh.length || 5, w = sh.width || 1.6, sp = len / 0.16;
      pAdd(GLOW, 3, x + sn * 0.4, y + 1.0, z + cs * 0.4, sn * sp, 0, cs * sp, 0.17, w * 0.5, w * 0.2, pl.b, pl.a, 1.5, 0, 0.045, 0);   // the lance
      pAdd(GLOW, 3, x + sn * 0.4, y + 1.0, z + cs * 0.4, sn * sp * 0.8, 0, cs * sp * 0.8, 0.2, w * 0.22, w * 0.1, WHITE, pl.b, 1.5, 0, 0.05, 0);
      pAdd(GLOW, 1, x + sn * len, y + 1.0, z + cs * len, 0, 0, 0, 0.2, w * 1.3, 0.2, WHITE, pl.a, 0, 0, 0, 0);
      if (el !== 'none' || big) {
        fadeRect(x, z, yaw, len, w * 0.8, 0.5, pl.a, 0.5);
        const n = qn(len * 1.6);
        for (let i = 0; i < n; i++) { const d = rr(0.5, len), sd = rr(-0.4, 0.4) * w, px = x + sn * d + cs * sd, pz = z + cs * d - sn * sd; mote(el, px, ground(px, pz) + 0.15, pz, pl.a, pl.b, 2.6); }
      }
      break;
    }
    default:                                                   // projectile release: a small muzzle glint
      pAdd(GLOW, 1, x + sn * 0.7, y + 1.25, z + cs * 0.7, 0, 0, 0, 0.12, 0.8, 0.2, pl.b, pl.a, 0, 0, 0, 0);
  }
}

function onReaction(p) {
  if (!okPos(p)) return;
  const def = REACTIONS[p.id], hex = p.color || (def && def.color) || K.white, c = col(hex), cl = lite(hex), x = p.x, y = yOf(p), z = p.z;
  pAdd(GLOW, 1, x, y, z, 0, 0, 0, 0.2, 2.6, 0.5, WHITE, c, 0, 0, 0, 0);
  const fn = REACT[p.id];
  if (fn) fn(x, y, z, c, cl); else { shellFx(x, y, z, 2, c, cl, 0.35, 0.5, true); pBurst(GLOW, 0, 10, x, y, z, 2, 5, 0.5, 0.3, 0.7, 0.2, 0, cl, c, 3, 0, 0, 0); }
}

function onStatus(p) {
  if (!p) return;
  const st = STATUSES[p.id];
  if (!st) return;
  const f = p.target === 'hero' ? G.player : p.enemy;
  if (!f || gone(f)) return;
  const pp = f.pos || f, h = bodyH(f) || 1.2, r = bodyR(f), x = pp.x, y = pp.y, z = pp.z, c = col(st.color), cl = lite(st.color);
  const el = st.element || (PAL[st.icon] ? st.icon : 'none');
  let body = 0;                                                // motes per second on the body while it lasts
  switch (p.id) {
    case 'frozen':
      pBurst(CEL, 2, 8, x, y + h * 0.5, z, 1.5, 4, 1.5, 0.4, 0.7, 0.2, 0.05, WHITE, c, 1.5, 10, 0, 7);
      pAdd(GLOW, 2, x, y + h * 0.5, z, 0, 0, 0, 0.3, r * 5, r * 2, WHITE, c, 0, 0, 0, 0);
      body = 5; break;
    case 'burn': body = 8; break;
    case 'rooted': case 'snare':
      pRing(CEL, 1, 8, x, y + 0.1, z, r + 0.3, 0.5, 2, 4, 0.5, 0.9, 0.2, 0.08, col(K.leaf), c, 1.5, 6, 0, 5);
      pRing(CEL, 2, 6, x, y + 0.1, z, r + 0.2, 0.2, 4, 6, 0.3, 0.5, 0.16, 0.06, cl, c, 1, 14, 0.2, 0);
      break;
    case 'stagger':
      pRing(GLOW, 1, 4, x, y + h + 0.25, z, r * 0.8 + 0.2, 0.8, 0.2, 0.7, 0.5, 0.8, 0.36, 0.05, WHITE, col(K.gold), 2, 0, 0, 4);
      break;
    case 'taunted':
      pAdd(GLOW, 1, x, y + h + 0.4, z, 0, 0.6, 0, 0.5, 0.6, 0.1, WHITE, c, 0, 0, 0, 2);
      break;
    default:                                                   // generic debuff: motes sinking from the head
      pRing(GLOW, 0, 6, x, y + h + 0.1, z, r + 0.15, 0.1, -2.4, -1.2, 0.5, 0.8, 0.17, 0.04, cl, c, 0.5, 0, 0, 0);
      pAdd(GLOW, 2, x, y + h * 0.6, z, 0, 0, 0, 0.3, r * 4, r * 1.5, c, c, 0, 0, 0, 0);
  }
  if (body > 0 && (statusUntil.get(f) || 0) < clock + 0.4) {
    const d = clamp(+p.dur || 3, 0.5, 12);
    statusUntil.set(f, clock + d);
    emitFx(EM_BODY, x, y, z, f, d, body, r + 0.2, h, el, c, cl);
  }
}

function onEnemyKilled(p) {
  if (!okPos(p)) return;
  const en = p.enemy, h = en && en.height ? en.height : 1, r = en && en.radius ? en.radius : 0.5;
  const x = p.x, y = yOf(p) + h * 0.5, z = p.z, s = clamp(r * 1.6, 0.7, 3.5);
  const de = en && en.def && en.def.element, pl = pal(de && PAL[de] ? de : 'none');
  pBurst(CEL, 0, 5 + s * 3, x, y, z, s, 3 * s, 1, 0.4, 0.8, 0.5 * s, 0.7 * s, col(K.gloom), col('#8a7fc0'), 3, -0.4, 0, 1);       // the gloom pops...
  pBurst(GLOW, 0, 8 + s * 4, x, y, z, 0.5, 2, 2.5, 0.8, 1.5, 0.17, 0, col(K.goldLt), col(K.gold), 1.2, -1.2, 0, 0);               // ...and stolen lamplight drifts free
  pAdd(GLOW, 1, x, y, z, 0, 0, 0, 0.2, 2.4 * s, 0.5, WHITE, pl.a, 0, 0, 0, 0);
  pBurst(GLOW, 1, 3 + s * 2, x, y, z, 1.5, 4, 1, 0.3, 0.6, 0.32, 0, WHITE, pl.a, 2.5, 0, 0, 3);
  if (p.elite || p.boss) { ringFx(x, z, 0.3, 4 * s, 0.5, pl.a, 0, 0.8, 0); shellFx(x, y, z, 2 * s, pl.a, pl.b, 0.4, 0.5, true); }
}

function onEnemyAttack(p) {
  if (!p || !p.enemy || !p.attack) return;
  const en = p.enemy, a = p.attack, el = a.element && PAL[a.element] ? a.element : 'none', pl = pal(el), h = en.height || 1.2;
  if (p.phase === 'windup') {                                  // the classic glint before a strike
    pAdd(GLOW, 1, en.x, en.y + h + 0.3, en.z, 0, 0, 0, 0.3, 1.5, 0.2, WHITE, el === 'none' ? col(K.warnRim) : pl.a, 0, 0, 0, 3);
    return;
  }
  const yaw = en.yaw || 0;
  switch (a.kind) {
    case 'melee': case 'lunge':
      slashFx(en.x, en.y + Math.min(h * 0.55, 1.6), en.z, yaw, (a.reach || 2) + (en.radius || 0) * 0.5, clamp(a.arc || 1.8, 0.8, 3.2), el === 'none' ? col(K.cream) : pl.a, el === 'none' ? WHITE : pl.b, 0.25 * swingFlip, swingFlip, 0.24);
      swingFlip = -swingFlip;
      break;
    case 'swoop':
      pAdd(GLOW, 3, en.x, en.y + h * 0.5, en.z, sin(yaw) * 30, 0, cos(yaw) * 30, 0.2, (a.width || 1.5) * 0.4, 0.1, pl.b, pl.a, 1.5, 0, 0.05, 0);
      break;
    case 'slam': case 'burrow':
      landingFx(en.x, ground(en.x, en.z), en.z, clamp((a.radius || a.emergeRadius || 3) * 0.45, 1, 2.6), col(SURF[surfaceAt(en.x, en.z)] || K.cream));
      break;
    default:
  }
}

function onProjHit(p) {
  const pr = p && p.proj;
  if (!pr || !okPos(p)) return;
  const el = pr.element && PAL[pr.element] ? pr.element : 'none', pl = pal(el), x = p.x, y = yOf(p), z = p.z;
  if (pr.aoe > 0) burstFx(x, y, z, pr.aoe, el, pl.a, pl.b);
  switch (pr.visual) {
    case 'pebble': dustFx(x, y, z, 3, col(SURF.stone), 0.7); break;
    case 'tideGlob': flavour('tide', x, y, z, 1.3, 8); ringFx(x, z, 0.2, Math.max(1.5, pr.aoe || 0), 0.4, pl.a, 0, 0.6, 0); break;
    case 'meteor':
      if (!(pr.aoe > 0)) burstFx(x, y, z, 4, 'ember', pl.a, pl.b);
      pRing(CEL, 0, 10, x, y + 0.3, z, 1.5, 4, 0.5, 2, 0.5, 0.9, 0.8, 1.1, col(K.smoke), col(K.cream), 2.5, 0, 0, 1);
      nearShake(x, z, 0.4, 60);
      break;
    default:
      pAdd(GLOW, 2, x, y, z, 0, 0, 0, 0.2, 0.25, 1.3, pl.b, pl.a, 0, 0, 0, 0);
      if (!(pr.aoe > 0)) flavour(el, x, y, z, 0.5, 2);
  }
}

function onBossPhase(p) {
  if (!p) return;
  const def = BOSSES[p.id], en = G.boss && G.boss.enemy;
  const x = en ? en.x : def ? def.arena.x : G.player.pos.x, z = en ? en.z : def ? def.arena.z : G.player.pos.z, g = ground(x, z);
  const ph = def && def.phases ? def.phases[p.phase] || def.phases[(p.phase | 0) - 1] : null;
  const el = (ph && ph.element) || (def && def.element) || 'lumen', pl = pal(el);
  pillarFx(x, g, z, 2.2, 15, 1.3, el, pl.a, pl.b);
  ringFx(x, z, 1, 18, 0.9, pl.a, 0, 0.9, 0);
  later(0.25, ringLater, x, z, 1, 14, 0.9, 0, 0.7, pl.b, null);
  burstFx(x, g + (en ? (en.height || 3) * 0.5 : 2), z, 5.5, el, pl.a, pl.b);
  shake(0.32, 0.5);
  screenFlash(ELEMENTS[el] ? ELEMENTS[el].color2 : '#ffffff', 0.28, 0.5);
}
function onBossDefeated(p) {
  if (!okPos(p)) return;
  const x = p.x, z = p.z, g = ground(x, z), gold = col(K.gold), gl = col(K.goldLt);
  pillarFx(x, g, z, 3, 26, 2.4, 'lumen', gl, WHITE);
  for (let i = 0; i < 4; i++) later(i * 0.28, ringLater, x, z, 1, 22, 1.1, 0, 0.9 - i * 0.12, i % 2 ? gl : gold, null);
  emitFx(EM_FOUNT, x, g + 1.5, z, null, 2.4, 60, 0, 0, 'lumen', gold, gl);
  emitFx(EM_HELIX, x, g, z, null, 2.2, 50, 3.4, 10, 'lumen', gold, gl);
  burstFx(x, g + 2, z, 7, 'lumen', gl, WHITE);
  shake(0.4, 0.8);
  screenFlash('#fff8e0', 0.55, 0.9);
}

function listen() {
  on('hit', onHit);
  on('action:swing', onSwing);
  on('reaction', onReaction);
  on('status:applied', onStatus);
  on('enemy:killed', onEnemyKilled);
  on('enemy:attack', onEnemyAttack);
  on('proj:hit', onProjHit);
  on('boss:phase', onBossPhase);
  on('boss:defeated', onBossDefeated);
  on('proj:spawn', (p) => {
    const pr = p && p.proj;
    if (!pr || !okPos(pr)) return;
    const pl = pal(pr.element);
    pAdd(GLOW, 1, pr.x, pr.y, pr.z, 0, 0, 0, 0.12, 0.9, 0.2, pl.b, pl.a, 0, 0, 0, 0);
  });
  on('aura:applied', (p) => {
    const en = p && p.enemy;
    if (!en || !PAL[p.element] || !okPos(en)) return;
    flavour(p.element, en.x, en.y + (en.height || 1) * 0.6, en.z, 0.5, 2);
  });
  on('shield:break', (p) => {
    if (!okPos(p)) return;
    const pl = pal(p.element), x = p.x, y = yOf(p), z = p.z;
    pBurst(CEL, 2, 16, x, y, z, 3, 8, 2.5, 0.5, 0.9, 0.26, 0.06, WHITE, pl.a, 1.2, 13, 0, 9);
    shellFx(x, y, z, 2.2, pl.a, pl.b, 0.35, 0.6, true);
    pAdd(GLOW, 2, x, y, z, 0, 0, 0, 0.35, 0.6, 5, WHITE, pl.a, 0, 0, 0, 0);
    ringFx(x, z, 0.3, 3.5, 0.45, pl.a, 0, 0.8, 0);
    nearShake(x, z, 0.18, 40);
  });
  on('shield:gain', (p) => {
    const pp = G.player.pos, pl = pal(p && p.element);
    ringFx(pp.x, pp.z, 0.3, 1.9, 0.4, pl.a, 0, 0.7, 0);
    flavour(p && PAL[p.element] ? p.element : 'lumen', pp.x, pp.y + 1, pp.z, 0.8, 4);
  });
  on('shield:lost', (p) => {
    if (!p || !p.broken) return;
    const pp = G.player.pos;
    pBurst(CEL, 2, 10, pp.x, pp.y + 0.9, pp.z, 2, 6, 2, 0.4, 0.8, 0.2, 0.05, WHITE, col(K.ice), 1.4, 12, 0, 8);
  });
  on('hero:healed', (p) => {
    if (!p || (p.heroId && p.heroId !== G.player.heroId)) return;                        // a hero waiting off the field shows nothing
    const active = p.heroId === G.player.heroId, pp = G.player.pos;
    if (active || !okPos(p)) healFx(pp.x, pp.y, pp.z, G.player, 1); else healFx(p.x, yOf(p), p.z, null, 1);
  });
  on('hero:levelup', (p) => {
    if (!p || p.heroId !== G.player.heroId) return;
    const pp = G.player.pos;
    levelUpFx(pp.x, pp.y, pp.z, G.player, col(K.gold), col(K.goldLt));
  });
  on('hero:unlocked', (p) => {
    const h = p && HEROES[p.heroId], pp = G.player.pos, c = h ? h.colors.ui : K.gold;
    unlockFx(pp.x, pp.y, pp.z, G.player, col(c), lite(c));
  });
  on('hero:down', () => {
    const pp = G.player.pos;
    pBurst(CEL, 0, 6, pp.x, pp.y + 0.8, pp.z, 0.8, 2.2, 0.6, 0.5, 0.9, 0.5, 0.7, col(K.gloom), col(K.smoke), 3, -0.3, 0, 1);
    pBurst(GLOW, 0, 8, pp.x, pp.y + 0.8, pp.z, 0.4, 1.4, 1.6, 0.8, 1.4, 0.16, 0, col(K.goldLt), col(K.hurt), 1, -0.6, 0, 0);
  });
  on('hero:revived', () => { const pp = G.player.pos; healFx(pp.x, pp.y, pp.z, G.player, 1.2); });
  on('party:switch', (p) => {
    const h = p && HEROES[p.to], pp = G.player.pos, c = h ? h.colors.ui : K.goldLt, ca = col(c), cb = lite(c);
    ringFx(pp.x, pp.z, 0.3, 2.2, 0.36, ca, 0, 0.85, 0);
    const e = pillarFx(pp.x, pp.y, pp.z, 0.5, 3.4, 0.36, 'none', ca, cb); fxFollow(e, G.player, 0);
    pAdd(GLOW, 1, pp.x, pp.y + 1, pp.z, 0, 0, 0, 0.2, 2.6, 0.4, WHITE, ca, 0, 0, 0, 0);
    pBurst(GLOW, 1, 6, pp.x, pp.y + 1, pp.z, 1.5, 4, 1, 0.3, 0.55, 0.3, 0, cb, ca, 3, 0, 0, 3);
  });
  on('player:jump', () => { const pp = G.player.pos,water=contact(pp);
    if(water){wadeFx(pp.x,water.surface,pp.z,water.depth,5);return}
    if (waterDepthAt(pp.x, pp.z) < 0.3) dustFx(pp.x, pp.y, pp.z, 2, col(SURF[surfaceAt(pp.x, pp.z)] || K.cream), 0.7); });
  on('player:land', (p) => {
    const pp = G.player.pos;
    const water=contact(pp);
    if(water){wadeFx(pp.x,water.surface,pp.z,water.depth,p?.speed||4,true);return}
    if (waterDepthAt(pp.x, pp.z) > 0.3) return;                 // 'player:splash' covers water
    landingFx(pp.x, pp.y, pp.z, clamp(((p && p.speed) || 8) / 11, 0.6, 1.9) * (p && p.hard ? 1.25 : 1), col(SURF[surfaceAt(pp.x, pp.z)] || K.cream));
  });
  on('player:dash', () => {
    const pp = G.player.pos, h = HEROES[G.player.heroId], pl = pal(h ? h.element : 'none');
    const water=contact(pp);
    if(water)wadeFx(pp.x,water.surface,pp.z,water.depth,9);
    else if (waterDepthAt(pp.x, pp.z) < 0.3) dustFx(pp.x, pp.y, pp.z, 4, col(SURF[surfaceAt(pp.x, pp.z)] || K.cream), 1);
    // thin streaks of wind along the way (flat ribbons folded into zigzags when the camera was behind the hero)
    const yaw = G.player.yaw || 0, fx = sin(yaw), fz = cos(yaw);
    for (let i = qn(9); i > 0; i--) {
      const side = rr(-0.55, 0.55), on = rr(-0.2, 3.4), v = rr(-7, -3.5);
      pAdd(GLOW, 3, pp.x + fx * on + fz * side, pp.y + rr(0.25, 1.5), pp.z + fz * on - fx * side, fx * v, 0, fz * v, rr(0.16, 0.34), 0.045, 0.01, pl.b, pl.a, 1.5, 0, 0.2, 0);
    }
  });
  on('player:splash', (p) => { if (okPos(p)) splashFx(p.x, p.y ?? 0, p.z, 1.2); });
  on('player:footstep', (p) => {
    if (!okPos(p)) return;
    const y = yOf(p);
    if (p.surface === 'water') {
      if(!G.sys.real||p.waterDepth>0)wadeFx(p.x,G.sys.real?y:C.SEA_LEVEL,p.z,p.waterDepth||.2,G.player.speed);
      return;
    }
    const soft = p.surface === 'snow' || p.surface === 'sand' || p.surface === 'mud';
    if (p.sprint) dustFx(p.x, y, p.z, soft ? 3 : 2, col(SURF[p.surface] || K.cream), 0.75);
    else if (soft) dustFx(p.x, y, p.z, 1, col(SURF[p.surface]), 0.5);
    if (G.env.wetness > 0.5 && rnd() < 0.5) pBurst(CEL, 3, 1, p.x, y + 0.08, p.z, 0.6, 1.2, 1.8, 0.25, 0.4, 0.08, 0.03, WHITE, col(SURF.water), 0.4, 12, -0.06, 0);
  });
  const tp = (x, z) => {                                        // 'teleport' and 'player:teleport' usually arrive together: once is enough
    if (G.sys.enteringWorld) return;
    if (G.sys.travel && G.sys.travel.busy) return;              // one-click travel draws its own poof (src/mechanics/move/teleport.js)
    if (clock - lastTpT < 0.6 && Math.abs(x - lastTpX) + Math.abs(z - lastTpZ) < 6) return;
    lastTpT = clock; lastTpX = x; lastTpZ = z;
    teleportFx(x, ground(x, z), z, col(K.goldLt), WHITE);
  };
  on('player:teleport', (p) => { if (okPos(p) && G.mode !== 'title' && G.mode !== 'boot') tp(p.x, p.z); });
  on('teleport', (p) => { if (okPos(p)) tp(p.x, p.z); });
  on('chest:opened', (p) => {
    if (!okPos(p)) return;
    const c = p.tier && CHEST_TIERS[p.tier] ? CHEST_TIERS[p.tier].color : K.gold;
    chestFx(p.x, yOf(p), p.z, col(c), lite(c));
  });
  on('shard:collected', (p) => { if (okPos(p)) shardFx(p.x, yOf(p), p.z); });
  on('waypoint:activated', (p) => { if (okPos(p)) waypointFx(p.x, ground(p.x, p.z), p.z); });
  on('shrine:solved', (p) => { if (okPos(p)) shrineFx(p.x, ground(p.x, p.z), p.z); });
  on('gather:done', (p) => {
    if (!okPos(p)) return;
    const y = yOf(p) + 0.5;
    pBurst(CEL, 1, 5, p.x, y, p.z, 1, 2.6, 2, 0.5, 0.9, 0.17, 0.08, col(K.leaf), col(K.petal), 2, 5, 0, 6);
    pickupFx(p.x, y, p.z, col(K.goldLt), WHITE);
  });
  on('loom:upgraded', () => {
    const pp = G.player.pos, t = col(K.teal), g = col(K.goldLt);
    emitFx(EM_HELIX, pp.x, pp.y, pp.z, G.player, 1.4, 50, 0.8, 2.6, 'lumen', t, g);
    ringFx(pp.x, pp.z, 0.3, 3.4, 0.6, t, 0, 0.85, 0);
    later(0.2, ringLater, pp.x, pp.z, 0.3, 2.4, 0.5, 0, 0.6, g, null);
    pBurst(GLOW, 1, 10, pp.x, pp.y + 1.2, pp.z, 2, 5, 2, 0.5, 0.9, 0.38, 0, WHITE, t, 2.5, 2, 0, 3);
  });
  on('env:lightning', (p) => { if (okPos(p) && p.visual !== false) lightningFx(p.x, p.z, !!G.sys.real); });
  on('settings:changed', applyQuality);
  on('game:start', () => { clearAll(); applyQuality(); });
}

// -----------------------------------------------------------------------------
// 9. PROJECTILES  (one InstancedMesh per visual key, drawn from G.projectiles every frame)
// -----------------------------------------------------------------------------
const PROJ_CAP = 96;
const TUMBLE = new THREE.Vector3(0.6, 0.5, 0.62).normalize();
function geoArrow() {
  return mergeGeometries([
    part(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 5), '#f4efe6', { rx: PI / 2 }),
    part(new THREE.ConeGeometry(0.065, 0.2, 5), '#fff1d6', { rx: PI / 2, z: 0.45 }),
    part(new THREE.BoxGeometry(0.014, 0.14, 0.2), '#5fb8f0', { z: -0.3 }),
    part(new THREE.BoxGeometry(0.14, 0.014, 0.2), '#5fb8f0', { z: -0.3 }),
  ]);
}
function geoFrostArrow() {
  return mergeGeometries([
    part(new THREE.CylinderGeometry(0.026, 0.026, 0.7, 5), '#7fd8ff', { rx: PI / 2 }),
    part(new THREE.OctahedronGeometry(1), '#e9fbff', { z: 0.46, sx: 0.09, sy: 0.09, sz: 0.26 }),
    part(new THREE.OctahedronGeometry(1), '#bfefff', { z: -0.3, sx: 0.12, sy: 0.02, sz: 0.16 }),
    part(new THREE.OctahedronGeometry(1), '#bfefff', { z: -0.3, sx: 0.02, sy: 0.12, sz: 0.16 }),
  ]);
}
function geoOrb() { return new THREE.IcosahedronGeometry(1, 1); }
function geoYarn() {
  const strand = new THREE.TorusGeometry(0.17, 0.016, 6, 18);
  return mergeGeometries([part(new THREE.SphereGeometry(0.17, 16, 12), '#a34182', {}),
    ...Array.from({ length: 8 }, (_, i) => part(strand, i % 2 ? '#fe97af' : '#ffca96', { ry: i * 0.4, rx: 0.35 }))]);
}
function geoPebble() { return part(new THREE.DodecahedronGeometry(0.17, 0), '#a39c90', { sy: 0.85 }); }
function geoGlob() {
  return mergeGeometries([part(new THREE.IcosahedronGeometry(0.3, 1), '#3fa7ff', {}), part(new THREE.IcosahedronGeometry(0.1, 0), '#e9fbff', { x: 0.1, y: 0.16, z: 0.12 })]);
}
function geoShard() { return part(new THREE.OctahedronGeometry(1), '#f2fbff', { sx: 0.11, sy: 0.11, sz: 0.48 }); }
function geoStar() {                          // a three-axis "jack" of light
  const o = new THREE.OctahedronGeometry(1);
  return mergeGeometries([part(o, '#ffffff', { sx: 0.2, sy: 1, sz: 0.2 }), part(o, '#ffffff', { sx: 1, sy: 0.2, sz: 0.2 }), part(o, '#ffffff', { sx: 0.2, sy: 0.2, sz: 0.7 })]);
}
function geoMeteor() {
  const ico = new THREE.IcosahedronGeometry(1, 0);
  return mergeGeometries([part(ico, '#4a2a2e', { s: 0.7, sy: 0.86 }), part(ico, '#ff8a3a', { x: 0.4, y: 0.3, z: 0.2, s: 0.22 }), part(ico, '#ffd04a', { x: -0.35, y: -0.2, z: 0.4, s: 0.18 })]);
}
// kind: 0 toon (vertex colours) · 1 toon + emissive · 2 solid unlit core tinted per instance
const VDEF = {
  arrow:      { geo: geoArrow,      kind: 0, ol: 0.0113, size: 1.35, spin: 0, tumble: 0, wobble: 0, halo: 0,   tail: 1.7, tw: 0.09, trail: 0 },
  frostArrow: { geo: geoFrostArrow, kind: 1, ol: 0.0127, size: 1.6,  spin: 0, tumble: 0, wobble: 0, halo: 1.3, tail: 3.2, tw: 0.2,  trail: 1, emis: '#7fd8ff' },
  voltOrb:    { geo: geoOrb,        kind: 2, ol: 0,      size: 0.2,  spin: 0, tumble: 0, wobble: 0, halo: 1.1, tail: 1.0, tw: 0.24, trail: 2 },
  voltOrbBig: { geo: geoOrb,        kind: 2, ol: 0,      size: 0.34, spin: 0, tumble: 0, wobble: 0, halo: 1.9, tail: 1.3, tw: 0.4,  trail: 2 },
  yarn:       { geo: geoYarn,       kind: 0, ol: 0.009, size: 1, spin: 7, tumble: 1, wobble: 0, halo: 0, tail: 1.4, tw: 0.035, trail: 0 },
  pebble:     { geo: geoPebble,     kind: 0, ol: 0.0137, size: 1,    spin: 9, tumble: 1, wobble: 0, halo: 0,   tail: 0.6, tw: 0.1,  trail: 0 },
  tideGlob:   { geo: geoGlob,       kind: 0, ol: 0.0149, size: 1,    spin: 0, tumble: 0, wobble: 1, halo: 0,   tail: 0.9, tw: 0.22, trail: 3 },
  glassShard: { geo: geoShard,      kind: 1, ol: 0.0157, size: 1,    spin: 8, tumble: 0, wobble: 0, halo: 0.9, tail: 1.5, tw: 0.14, trail: 0, emis: '#bfefff' },
  starBolt:   { geo: geoStar,       kind: 2, ol: 0,      size: 0.34, spin: 5, tumble: 1, wobble: 0, halo: 1.3, tail: 1.1, tw: 0.26, trail: 4 },
  meteor:     { geo: geoMeteor,     kind: 1, ol: 0.0431, size: 1,    spin: 3, tumble: 1, wobble: 0, halo: 3.6, tail: 4.0, tw: 1.1,  trail: 5, emis: '#ff6a3d' },
  spore:      { geo: geoOrb,        kind: 2, ol: 0,      size: 0.15, spin: 0, tumble: 0, wobble: 0, halo: 0.8, tail: 0.7, tw: 0.16, trail: 6 },
  orb:        { geo: geoOrb,        kind: 2, ol: 0,      size: 0.24, spin: 0, tumble: 0, wobble: 0, halo: 1.2, tail: 1.0, tw: 0.26, trail: 0 },
};
const VIS = {}, VIS_LIST = [];
function visFor(key) {
  let v = VIS[key];
  if (v) return v;
  const def = VDEF[key];
  if (!def) return (VIS[key] = visFor('orb'));                 // unknown visual -> element-coloured orb
  let mat;
  if (def.kind === 2) { mat = glowMat('#ffffff', { additive: false, unique: true, side: THREE.FrontSide }); mat.transparent = false; mat.depthWrite = true; }
  else mat = toonMat('#ffffff', def.kind === 1 ? { vertexColors: true, emissive: def.emis, emissiveIntensity: 0.45, unique: true } : { vertexColors: true, unique: true });
  const mesh = new THREE.InstancedMesh(def.geo(), mat, PROJ_CAP);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(PROJ_CAP * 3).fill(1), 3);
  mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false; mesh.count = 0; mesh.visible = false; mesh.castShadow = def.kind !== 2; mesh.raycast = () => {};
  root.add(mesh);
  let outline = null;
  if (def.ol > 0) { outline = instancedOutline(mesh, def.ol); outline.count = 0; outline.visible = false; outline.frustumCulled = false; root.add(outline); }
  v = { def, mesh, outline, n: 0 };
  VIS[key] = v; VIS_LIST.push(v);
  return v;
}
const projMap = new Map();
const recPool = makePool(() => ({ id: 0, stamp: 0, lx: 0, ly: 0, lz: 0, roll: 0, dist: 0, dx: 0, dy: 0, dz: 1 }));
let projStamp = 0;

/** A bit of trail left behind a projectile (one every ~0.7 m of travel). */
function trailBit(kind, x, y, z, pl) {
  switch (kind) {
    case 1: if (rnd() < 0.5) pAdd(CEL, 2, x, y, z, rr(-0.6, 0.6), rr(-0.2, 0.8), rr(-0.6, 0.6), 0.4, 0.13, 0.04, WHITE, pl.a, 1, 6, 0, 6); else pAdd(GLOW, 0, x, y, z, 0, -0.3, 0, 0.5, 0.2, 0.04, WHITE, pl.a, 0, 0, 0, 0); break;
    case 2: pAdd(GLOW, 3, x, y, z, rr(-3, 3), rr(-3, 3), rr(-3, 3), rr(0.1, 0.18), 0.06, 0.02, pl.b, pl.a, 2, 0, 0.1, 0); break;
    case 3: pAdd(CEL, 3, x, y, z, rr(-0.5, 0.5), rr(0, 1), rr(-0.5, 0.5), 0.4, 0.12, 0.04, pl.b, pl.a, 0.3, 11, -0.05, 0); break;
    case 4: pAdd(GLOW, 1, x, y, z, 0, 0, 0, rr(0.3, 0.5), 0.34, 0, WHITE, pl.a, 0, 0, 0, 1.5); break;
    case 5:
      pAdd(CEL, 3, x + rr(-0.3, 0.3), y + rr(-0.3, 0.3), z + rr(-0.3, 0.3), rr(-1, 1), rr(0.5, 2), rr(-1, 1), rr(0.3, 0.5), 0.7, 0.2, col(K.flameHot), col(K.flame), 1, -1, 0, 0);
      if (rnd() < 0.4) pAdd(CEL, 0, x, y, z, rr(-0.6, 0.6), rr(0.2, 1.2), rr(-0.6, 0.6), rr(0.6, 0.9), 0.5, 0.9, col(K.smoke), col(K.smoke), 1, -0.5, 0, 1);
      break;
    case 6: pAdd(GLOW, 0, x, y, z, rr(-0.5, 0.5), rr(-0.2, 0.6), rr(-0.5, 0.5), rr(0.4, 0.7), 0.13, 0, pl.b, pl.a, 1, 0, 0, 0); break;
    default:
  }
}
function projTick(dt) {
  const list = G.projectiles;
  projStamp++;
  for (let i = 0; i < VIS_LIST.length; i++) VIS_LIST[i].n = 0;
  if (list) {
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (!p || p.alive === false || !(p.x === p.x) || p.visual === 'spear') continue;      // spears/ draws those
      let rec = projMap.get(p.id);
      if (!rec) {
        rec = recPool.get(); rec.id = p.id; rec.lx = p.x; rec.ly = p.y; rec.lz = p.z; rec.roll = rnd() * TAU; rec.dist = 0; rec.dx = 0; rec.dy = 0; rec.dz = 1;
        projMap.set(p.id, rec);
      }
      rec.stamp = projStamp;
      // heading: the velocity, or (for projectiles moved by other means) the last displacement
      let vx = p.vx || 0, vy = p.vy || 0, vz = p.vz || 0, sp = sqrt(vx * vx + vy * vy + vz * vz);
      const mx = p.x - rec.lx, my = p.y - rec.ly, mz = p.z - rec.lz, moved = sqrt(mx * mx + my * my + mz * mz);
      if (sp < 0.01 && moved > 1e-4) { vx = mx; vy = my; vz = mz; sp = moved; }
      if (sp >= 0.01) { rec.dx = vx / sp; rec.dy = vy / sp; rec.dz = vz / sp; }
      const dx = rec.dx, dy = rec.dy, dz = rec.dz;
      rec.lx = p.x; rec.ly = p.y; rec.lz = p.z;
      const v = visFor(p.visual || 'orb'), def = v.def, pl = pal(p.element);
      rec.roll += def.spin * dt;
      if (v.n < PROJ_CAP) {
        const k = v.n++, s = def.size;
        _v1.set(dx, dy, dz);
        if (def.tumble) _q1.setFromAxisAngle(TUMBLE, rec.roll);
        else { _q1.setFromUnitVectors(FWD, _v1); if (def.spin) { _q2.setFromAxisAngle(FWD, rec.roll); _q1.multiply(_q2); } }
        if (def.wobble) { const w = 0.14 * sin(clock * 16 + rec.roll); _sc.set(s * (1 - w), s * (1 - w), s * (1 + w * 2)); } else _sc.set(s, s, s);
        _v2.set(p.x, p.y, p.z); _m4.compose(_v2, _q1, _sc); v.mesh.setMatrixAt(k, _m4);
        const ic = v.mesh.instanceColor;
        if (def.kind === 2) ic.setXYZ(k, pl.b.r * 0.5 + 0.5, pl.b.g * 0.5 + 0.5, pl.b.b * 0.5 + 0.5);      // bright core, element tinted
        else if (p.visual === 'pebble' && pl.id !== 'none') ic.setXYZ(k, pl.b.r, pl.b.g, pl.b.b);             // coals, snowballs...
        else ic.setXYZ(k, 1, 1, 1);
      }
      const glow = pl.id === 'none' ? PAL.none.a : pl.a;
      if (def.halo > 0) { imm(GLOW, 0, p.x, p.y, p.z, def.halo, glow, 0.75, 0); if (def.kind === 2) imm(GLOW, 1, p.x, p.y, p.z, def.halo * 0.9, pl.b, 0.8, rec.roll + clock * 3); }
      else if (pl.id !== 'none') imm(GLOW, 0, p.x, p.y, p.z, 0.9, glow, 0.6, 0);
      const tl = def.tail;
      immLine(GLOW, 3, p.x - dx * tl * 0.5, p.y - dy * tl * 0.5, p.z - dz * tl * 0.5, dx * tl, dy * tl, dz * tl, def.tw, glow, 0.8);
      if (def.trail) { rec.dist += moved; while (rec.dist > 0.7) { rec.dist -= 0.7; trailBit(def.trail, p.x - dx * rec.dist, p.y - dy * rec.dist, p.z - dz * rec.dist, pl); } }
    }
  }
  const recs = recPool.active;
  for (let i = recs.length - 1; i >= 0; i--) { const r = recs[i]; if (r.stamp !== projStamp) { projMap.delete(r.id); recPool.release(r); } }
  for (let i = 0; i < VIS_LIST.length; i++) {
    const v = VIS_LIST[i], n = v.n;
    v.mesh.count = n; v.mesh.visible = n > 0;
    if (n > 0) { v.mesh.instanceMatrix.needsUpdate = true; v.mesh.instanceColor.needsUpdate = true; }
    if (v.outline) { v.outline.count = n; v.outline.visible = n > 0; }
  }
}

// -----------------------------------------------------------------------------
// 10. HERO AMBIENCE (state-driven effects nobody has to ask for)
// -----------------------------------------------------------------------------
let wardId = 0, glideAcc = 0, swimAcc = 0, infAcc = 0;
const _tip = { x: 0, y: 0, z: 0 };
function heroAmbience(dt) {
  if (G.mode === 'title' || G.mode === 'boot') { if (wardId) { kill(wardId); wardId = 0; } return; }
  const pl = G.player, pos = pl.pos;
  // the party ward: one bubble while G.partyFx.shield holds (unless combat already attached its own to the hero)
  if (wardId && !handles.has(wardId)) wardId = 0;
  const sh = G.partyFx.shield, want = !!(sh && sh.hp > 0) && heroBubbles === 0 && pl.state !== 'dead';
  if (want && !wardId) { const p = pal(sh.element && PAL[sh.element] ? sh.element : 'bloom'); wardId = bubbleFx(pl, pos.x, pos.y, pos.z, 1.12, Infinity, p.a, p.b).id; }
  else if (!want && wardId) { kill(wardId); wardId = 0; }
  // wind streaks off the Windkite
  if (pl.state === 'glide' && (glideAcc += dt) > 0.05) {
    glideAcc = 0;
    const side = rnd() < 0.5 ? -1 : 1, rx = cos(pl.yaw) * side, rz = -sin(pl.yaw) * side;
    pAdd(GLOW, 3, pos.x + rx * rr(0.7, 1.1), pos.y + rr(1.5, 1.9), pos.z + rz * rr(0.7, 1.1), -pl.vel.x * 0.25, 0.3, -pl.vel.z * 0.25, 0.35, 0.05, 0.02, WHITE, col(K.cream), 0, 0, 0.9, 0);
  }
  // ripples while swimming
  if (pl.state === 'swim' && !G.sys.real?.underwater && (swimAcc += dt * (pl.moving ? 1 : 0.4)) > 0.45) { swimAcc = 0; ringFx(pos.x, pos.z, 0.25, 1.3, 0.8, col(SURF.water), 0, 0.5, 0); }
  // an infused weapon sheds motes of its element
  const inf = G.partyFx.infuse ? G.partyFx.infuse[pl.heroId] : null;
  if (inf && inf.t > 0 && PAL[inf.element] && (infAcc += dt) > 0.045) {
    infAcc = 0;
    _tip.x = pos.x; _tip.y = pos.y + 1.0; _tip.z = pos.z;
    const pm = G.sys.player;
    if (pm && typeof pm.weaponTip === 'function') { try { pm.weaponTip(_tip); } catch (err) { /* keep the fallback */ } }
    if (!(_tip.x === _tip.x && _tip.y === _tip.y && _tip.z === _tip.z)) { _tip.x = pos.x; _tip.y = pos.y + 1.0; _tip.z = pos.z; }
    const p = pal(inf.element);
    mote(inf.element, _tip.x + rr(-0.12, 0.12), _tip.y + rr(-0.12, 0.12), _tip.z + rr(-0.12, 0.12), p.a, p.b, 1.2);
  }
}

// -----------------------------------------------------------------------------
// 11. PUBLIC API
// -----------------------------------------------------------------------------
let shakeAmp = 0, shakeT = 0, shakeDur = 0, warned = false;
const _warnedTypes = {};

function clearAll() {
  if (!ready) return;
  fxClear(); laterPool.releaseAll();
  GLOW.clear(); CEL.clear();
  heroBubbles = 0; wardId = 0; shakeT = 0;
}

/** Build batches, pools and shared geometry; subscribe to the bus. Adds one 'fx' group to the scene. */
export function init(ctx) {
  if (ready) return;
  scene = (ctx && ctx.scene) || G.three.scene; camera = (ctx && ctx.camera) || G.three.camera;
  if (!scene || !camera) return;
  root = new THREE.Group(); root.name = 'fx'; scene.add(root);
  buildPalettes(); applyQuality();

  const glowTex = canvasTexture(256, 256, drawGlowAtlas), celTex = canvasTexture(256, 256, drawCelAtlas);
  for (const t of [glowTex, celTex]) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }   // atlas cells must not bleed into each other
  GLOW = new Batch(980, glowTex, false);
  CEL = new Batch(440, celTex, true);
  root.add(CEL.mesh); root.add(GLOW.mesh);

  icoGeo = new THREE.IcosahedronGeometry(1, 5);
  tubeFlatGeo = new THREE.CylinderGeometry(1, 1, 1, 18, 1, true); tubeFlatGeo.translate(0, 0.5, 0);
  tubeFadeGeo = new THREE.CylinderGeometry(0.7, 1, 1, 28, 4, true); tubeFadeGeo.translate(0, 0.5, 0);
  { // pillars fade to nothing toward the top (vertex alpha, so it works with either blending)
    const pos = tubeFadeGeo.getAttribute('position'), cl = new Float32Array(pos.count * 4);
    for (let i = 0; i < pos.count; i++) { cl[i * 4] = cl[i * 4 + 1] = cl[i * 4 + 2] = 1; cl[i * 4 + 3] = 1 - clamp01(pos.getY(i)); }
    tubeFadeGeo.setAttribute('color', new THREE.BufferAttribute(cl, 4));
  }
  { const idx = new Uint16Array(DU * DV * 6); let k = 0;
    for (let iu = 0; iu < DU; iu++) for (let iv = 0; iv < DV; iv++) { const a = iu * (DV + 1) + iv, b = a + 1, c = a + DV + 1, d = c + 1; idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = d; }
    decalIndex = new THREE.BufferAttribute(idx, 1); }
  { const idx = new Uint16Array((SN - 1) * 6); let k = 0;
    for (let i = 0; i < SN - 1; i++) { const a = i * 2; idx[k++] = a; idx[k++] = a + 1; idx[k++] = a + 2; idx[k++] = a + 1; idx[k++] = a + 3; idx[k++] = a + 2; }
    stripIndex = new THREE.BufferAttribute(idx, 1); }
  sigilTex = canvasTexture(256, 256, drawSigil); sigilTex.center.set(0.5, 0.5);

  P_DECAL = mkPool(() => makeDecal(null)); P_SIGIL = mkPool(() => makeDecal(sigilTex));
  P_SHELL = mkPool(makeShell); P_TUBE = mkPool(() => makeTube(true)); P_TUBEF = mkPool(() => makeTube(false));
  P_CRES = mkPool(makeCrescent); P_STRIP = mkPool(makeStrip); P_BUBBLE = mkPool(makeBubble);
  P_DRONE = mkPool(buildDrone); P_DECOY = mkPool(buildDecoy); P_CRYSTAL = mkPool(buildCrystal); P_ROCK = mkPool(buildRock); P_DOME = mkPool(makeDome);

  listen();
  ready = true;
}

/** Per-frame: effects, projectiles, then both particle batches. */
export function update(dt) {
  if (!ready) return;
  if (!(dt > 0)) dt = 0; else if (dt > 0.1) dt = 0.1;
  try {
    clock += dt;
    const me = camera.matrixWorld.elements;
    rX = me[0]; rY = me[1]; rZ = me[2]; uX = me[4]; uY = me[5]; uZ = me[6]; fX = me[8]; fY = me[9]; fZ = me[10]; camX = me[12]; camY = me[13]; camZ = me[14];
    if (shakeT > 0) {                                           // sustained shake asked for with a duration
      shakeT -= dt;
      const a = shakeAmp * Math.min(1, 2 * Math.max(0, shakeT) / shakeDur);
      if (a > G.cam.shake) G.cam.shake = a;
    }
    sigilTex.rotation = clock * 0.25;
    laterTick(dt);
    heroAmbience(dt);
    fxTick(dt);
    projTick(dt);
    CEL.flush(dt);
    GLOW.flush(dt);
  } catch (err) {
    if (!warned) { warned = true; console.error('[fx] update failed:', err); }
  }
}

/** Start an effect. Returns a handle for effects that last (0 for one-shots and unknown types). */
export function spawn(type, o) {
  if (!ready) return 0;
  const fn = TYPES[type];
  if (typeof fn !== 'function' || !Object.prototype.hasOwnProperty.call(TYPES, type)) return 0;
  try { return fn(o || EMPTY) | 0; }
  catch (err) {
    if (!_warnedTypes[type]) { _warnedTypes[type] = true; console.error('[fx] spawn("' + type + '") failed:', err); }
    return 0;
  }
}

/** End a persistent effect early; it fades out on its own. Unknown / finished handles are ignored. */
export function kill(handle) {
  const e = handles.get(handle);
  if (e) e.killed = true;
}

/** Raise the camera shake to `amp` metres (scaled by the shake setting); with `dur` it is held that long. */
export function shake(amp, dur) {
  const k = G.settings && G.settings.shake !== undefined ? +G.settings.shake : 1;
  const a = clamp(+amp || 0, 0, 1.5) * (k === k ? k : 1);
  if (!(a > 0)) return;
  if (a > G.cam.shake) G.cam.shake = a;
  if (dur > 0 && (shakeT <= 0 || a >= shakeAmp)) { shakeAmp = a; shakeT = shakeDur = dur; }
}
