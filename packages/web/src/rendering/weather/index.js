// =============================================================================
// weather/index.js: living weather (Weather and Seasons team, WEATHER.md).
//
// Alone, the weather follows forecast.js: worked out from the clock, so it is the
// same for everyone and changes gently, region by region. world.js still draws the
// rain, fog, wind and lightning; this module only tells it which weather it is,
// and keeps its own timer from picking at random. Anyone else who sets the weather
// (a hunt, the shared room, a cutscene) gets the sky until their timer runs low.
//
// It adds: puddles that fill in the rain and ring under the drops, petals that drift
// on clear spring days, golden motes on clear evenings, and snow instead of rain up
// high. Other teams read G.sys.weather.now() and listen for 'env:weather'.
// =============================================================================
import * as THREE from 'three';
import { G, on, emit, clamp01, damp, heightAt, slopeAt } from '../../core.js';
import { WEATHER } from '../../worlds/dwamptopia/content/data.js';
import { resolveCircle, updateRainCovers, rainCoverLimit, roofWeatherShader, roofWeatherUniforms } from '../../worlds/dwamptopia/geography/world.js';
import { weatherAt, snowlineAt, seasonOf, SLOT_HOURS } from './forecast.js';
import { nameAt } from '../daylight/blend.js';

const OWN_T = 41.5;                 // the timer we keep world.js on; an odd number nobody else uses, so we know our own
const PETAL_LAND = { meadow: 1, highlands: 0.55, marsh: 0.3 };

let scene = null, camera = null, renderer = null, ready = false;
let leading = false, lastSeason = -1;
const wx = { rain: 0, snow: 0, golden: 0, petals: 0, puddles: 0, snowline: 999, intensity: 0, next: 'clear', blend: 0, front: 0, season: null, leading: false };
const _rc = { x: 0, z: 0, hit: false };

// ---- puddles ---------------------------------------------------------------------------------------------------------------------
const CELL = 5, REACH = 6, MAX_PUDDLES = 120;
const CHECKS_PER_FRAME = 6, pending = [];
let puddles = null, pudU = null, cells = new Map();
let gridX = NaN, gridZ = NaN, gridWorld, gridRevision;
const _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _flat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
function cellHash(ix, iz, k) {
  let h = Math.imul(ix ^ 0x27d4eb2f, 0x85ebca6b) ^ Math.imul(iz + 0x165667b1, 0xc2b2ae35) ^ Math.imul(k + 0x9e3779b9, 0x2c1b3c6d);
  h ^= h >>> 15; h = Math.imul(h, 0x297a2d39); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
const PUD_VERT = /* glsl */`
  attribute float aSeed; varying vec2 vUv; varying float vSeed;
  uniform vec3 uCoverEye; varying vec3 vCoverPos;
  void main() {
    vUv = uv * 2.0 - 1.0; vSeed = aSeed;
    vec4 localPoint = instanceMatrix * vec4(position, 1.0);
    vCoverPos = (modelMatrix * localPoint).xyz - uCoverEye;
    gl_Position = projectionMatrix * modelViewMatrix * localPoint;
  }`;
const puddleFragment = () => /* glsl */`
  ${roofWeatherShader}
  uniform vec3 uCoverEye;
  uniform float uWet, uRain, uTime, uLight; uniform vec3 uDeep, uSky;
  varying vec2 vUv; varying float vSeed;
  varying vec3 vCoverPos;
  uniform int uCoverCount;
  uniform mat4 uRainBox[${rainCoverLimit}];
  float h1(float n) { return fract(sin(n) * 43758.5453); }
  void main() {
    float a = atan(vUv.y, vUv.x);
    float edge = 0.78 + 0.12 * sin(a * 3.0 + vSeed * 17.0) + 0.07 * sin(a * 5.0 + vSeed * 31.0);   // a soft, uneven rim
    float r = length(vUv) / edge;
    float fill = smoothstep(1.0, 1.0 - 0.6 * uWet, r / max(uWet, 0.05) * 0.95);
    if (r > 1.0 || fill <= 0.01) discard;
    if (roofAbove(vCoverPos + uCoverEye)) discard;
    // Clip the wet surface and its rings together, including partial
    // overlaps at a doorway. Do not reject a whole cached street cell.
    for (int i = 0; i < ${rainCoverLimit}; ++i) {
      if (i >= uCoverCount) break;
      vec4 q = uRainBox[i] * vec4(vCoverPos, 1.0);
      float edge = q.w < 0.0 ? dot(q.xz, q.xz) : max(abs(q.x), abs(q.z));
      if (max(edge, abs(q.y)) <= 1.0) discard;
    }
    vec3 col = mix(uDeep, uSky, 0.45 + 0.35 * vUv.y) * uLight;
    col += vec3(0.22) * smoothstep(0.72, 0.92, r) * uLight;               // the lighter rim where the water is shallow
    float ring = 0.0;
    for (int i = 0; i < 3; i++) {                                         // drops: one ring at a time from each of three spots
      float fi = float(i), t = uTime * (0.9 + 0.2 * fi) + fi * 0.33 + vSeed * 7.0, n = floor(t), ph = fract(t);
      vec2 c = vec2(h1(n * 3.1 + vSeed * 91.0 + fi), h1(n * 5.7 + vSeed * 53.0 + fi)) * 1.1 - 0.55;
      float d = length(vUv - c) - ph * 0.5;
      ring += smoothstep(0.045, 0.0, abs(d)) * (1.0 - ph);
    }
    col += vec3(0.55) * ring * uRain * uLight;
    gl_FragColor = vec4(col, fill * 0.72);
  }`;
function makePuddles() {
  const geo = new THREE.CircleGeometry(1, 20);
  geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(MAX_PUDDLES), 1));
  pudU = { ...roofWeatherUniforms, uWet: { value: 0 }, uRain: { value: 0 }, uTime: { value: 0 }, uLight: { value: 1 }, uDeep: { value: new THREE.Color('#3d5566') }, uSky: { value: new THREE.Color('#a9c3d6') } };
  // Wet paving can outlast the rain particle batch.
  pudU.uCoverCount = { value: 0 };
  pudU.uCoverEye = { value: new THREE.Vector3() };
  pudU.uRainBox = { value: Array.from({length: rainCoverLimit}, () => new THREE.Matrix4()) };
  const span = (2 * REACH + 1) * CELL;
  pudU.uBox = { value: new THREE.Vector3(span, 0, span) };
  const mat = new THREE.ShaderMaterial({ uniforms: pudU, vertexShader: PUD_VERT, fragmentShader: puddleFragment(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  puddles = new THREE.InstancedMesh(geo, mat, MAX_PUDDLES);
  puddles.name = 'weather-puddles'; puddles.count = 0; puddles.frustumCulled = false; puddles.visible = false; puddles.renderOrder = 2;
  scene.add(puddles);
}
function clearPuddles() {
  cells.clear(); pending.length = 0;
  gridX = gridZ = NaN; gridWorld = gridRevision = undefined;
  puddles.count = 0; puddles.visible = false;
}
function checkCell(cell, real) {
  const { ix, iz } = cell;
  const x = (ix + 0.15 + 0.7 * cellHash(ix, iz, 2)) * CELL, z = (iz + 0.15 + 0.7 * cellHash(ix, iz, 3)) * CELL;
  const r = 0.55 + 1.1 * cellHash(ix, iz, 4) ** 2, y = heightAt(x, z);
  if (y < 0.25 || slopeAt(x, z) > 0.09) return null;
  if (real) G.sys.world.resolveCircle(x, z, r * 0.8, _rc, y + 0.2);
  else resolveCircle(x, z, r * 0.8, _rc);
  if (_rc.hit) return null;
  _p.set(x, y + 0.03, z); _s.set(r * (1 + 0.5 * cellHash(ix, iz, 5)), r, 1);
  _q.setFromAxisAngle(_up, cellHash(ix, iz, 6) * Math.PI * 2).multiply(_flat);
  return (cell.matrix || new THREE.Matrix4()).compose(_p, _q, _s);
}
function placePuddles(x, z) {
  const real = G.sys.real, revision = real?.terrainRevision ?? 0;
  if (real !== gridWorld) { clearPuddles(); gridWorld = real; }
  const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
  let dirty = cx !== gridX || cz !== gridZ;
  if (dirty || revision !== gridRevision) {
    // Only retain the overlapping part of the 13 × 13 window, including
    // rejected cells. A one-cell step normally exposes just one new row.
    const next = new Map();
    pending.length = 0;
    for (let iz = cz - REACH; iz <= cz + REACH; iz++) for (let ix = cx - REACH; ix <= cx + REACH; ix++) {
      if (cellHash(ix, iz, 1) > 0.34) continue;
      const key = ix + ',' + iz, cell = cells.get(key) || { ix, iz, matrix: null };
      next.set(key, cell);
      if (cell.revision !== revision) pending.push(cell);
    }
    cells = next; gridX = cx; gridZ = cz; gridRevision = revision;
    const distance = c => (c.ix - cx) ** 2 + (c.iz - cz) ** 2;
    pending.sort((a, b) => distance(b) - distance(a));
  }
  // Replace old elevations nearest first as tiles arrive. Avoid blanking
  // the entire street while the new terrain is being checked.
  for (let n = 0; n < CHECKS_PER_FRAME && pending.length; n++) {
    const cell = pending.pop(), prior = cell.matrix;
    cell.matrix = checkCell(cell, real);
    cell.revision = revision;
    if (prior || cell.matrix) dirty = true;
  }
  if (!dirty) return;
  const seeds = puddles.geometry.attributes.aSeed;
  let n = 0;
  for (const cell of cells.values()) {
    if (!cell.matrix) continue;
    puddles.setMatrixAt(n, cell.matrix); seeds.setX(n, cellHash(cell.ix, cell.iz, 7));
    if (++n === MAX_PUDDLES) break;
  }
  puddles.count = n;
  if (n) { puddles.instanceMatrix.needsUpdate = true; seeds.needsUpdate = true; }
}

// ---- drifting petals and golden motes ----------------------------------------------------------------------------------------------
const DRIFT_N = 260, BOX = [44, 16, 44];
let petals = null, motes = null, driftU = null;
const DRIFT_VERT = /* glsl */`
  uniform vec3 uCam, uOffset, uBox; uniform float uTime, uSize, uViewH; attribute float aSeed;
  varying float vSeed, vFade;
  void main() {
    vec3 p = position + uOffset;
    p += vec3(sin(uTime * 0.7 + aSeed * 6.28) * 0.7, sin(uTime * 1.3 + aSeed * 12.0) * 0.35, cos(uTime * 0.6 + aSeed * 9.0) * 0.7);
    p = mod(p - uCam + uBox * 0.5, uBox) - uBox * 0.5 + uCam;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vFade = 1.0 - smoothstep(uBox.x * 0.28, uBox.x * 0.5, length(p.xz - uCam.xz));
    gl_PointSize = uSize * uViewH / max(1.0, -mv.z) * (0.7 + 0.6 * fract(aSeed * 7.13));
    vSeed = aSeed;
  }`;
const PETAL_FRAG = /* glsl */`
  uniform float uOpacity, uTime, uLight; varying float vSeed, vFade;
  void main() {
    float a = uTime * (1.2 + vSeed) + vSeed * 40.0, c = cos(a), s = sin(a);
    vec2 q = gl_PointCoord * 2.0 - 1.0; q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
    q.y *= 1.0 + 0.9 * abs(sin(a * 0.7));                                   // a petal turning over shows its edge
    float d = length(vec2(q.x * 1.7, q.y));
    if (d > 0.9) discard;
    vec3 col = mix(vec3(1.0, 0.78, 0.86), vec3(1.0, 0.97, 0.95), fract(vSeed * 13.7)) * uLight;
    col = mix(col * 0.82, col, smoothstep(0.9, 0.3, d));
    gl_FragColor = vec4(col, uOpacity * vFade);
  }`;
const MOTE_FRAG = /* glsl */`
  uniform float uOpacity, uTime; varying float vSeed, vFade;
  void main() {
    float d = length(gl_PointCoord * 2.0 - 1.0);
    if (d > 1.0) discard;
    float tw = 0.6 + 0.4 * sin(uTime * (1.5 + vSeed * 2.0) + vSeed * 30.0);
    gl_FragColor = vec4(vec3(1.0, 0.78, 0.42) * pow(1.0 - d, 2.0) * tw * uOpacity * vFade, 1.0);
  }`;
function makeDrift() {
  const pos = new Float32Array(DRIFT_N * 3), seed = new Float32Array(DRIFT_N);
  for (let i = 0; i < DRIFT_N; i++) {
    const r = (k) => cellHash(i, k, 99);
    pos[i * 3] = r(1) * BOX[0]; pos[i * 3 + 1] = r(2) * BOX[1]; pos[i * 3 + 2] = r(3) * BOX[2]; seed[i] = r(4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  driftU = { uCam: { value: new THREE.Vector3() }, uOffset: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(...BOX) }, uTime: { value: 0 }, uViewH: { value: 800 }, uLight: { value: 1 } };
  const mk = (frag, size, additive) => {
    const u = { ...driftU, uSize: { value: size }, uOpacity: { value: 0 } };
    const p = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: DRIFT_VERT, fragmentShader: frag, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
    p.frustumCulled = false; p.visible = false; scene.add(p); return p;
  };
  petals = mk(PETAL_FRAG, 0.16, false); petals.name = 'weather-petals';
  motes = mk(MOTE_FRAG, 0.22, true); motes.name = 'weather-motes';
}

// ---- the forecast drives the sky -------------------------------------------------------------------------------------------------
/** Is the weather ours to set? Ours if the timer is the one we keep, or fresh from a new game, or anyone else's has run low. */
function ours(env) {
  const t = env.weatherT;
  return (t > OWN_T - 0.6 && t <= OWN_T) || (t > 119.4 && t <= 120 && !leading) || !(t > 2);
}
function drive(env) {
  const fc = weatherAt(env.biome, G.time.day, G.time.hours);
  wx.intensity = fc.intensity; wx.next = fc.next; wx.blend = fc.blend; wx.front = fc.front; wx.season = fc.season;
  wx.snowline = snowlineAt(G.time.day, G.time.hours);
  let want = nameAt(fc.id, fc.next, fc.k);                              // the rules change with the first drops; the sky is on its way before
  const y = G.player && G.player.pos ? G.player.pos.y : 0;
  if (want === 'rain' && y > wx.snowline) want = 'snow';                 // up high, the rain falls as snow
  if (fc.season.i !== lastSeason) { const was = lastSeason; lastSeason = fc.season.i; if (was >= 0) emit('weather:season', { season: fc.season.id, name: fc.season.name }); }
  leading = ours(env);
  if (!leading) return;
  if (!WEATHER[want]) want = 'clear';
  if (env.weather !== want) { const prev = env.weather; env.weather = want; emit('env:weather', { weather: want, prev }); }
  env.weatherT = OWN_T;
}

function hourNear(h, at, half) { let d = Math.abs(h - at); if (d > 12) d = 24 - d; return clamp01(1 - d / half); }

export function init(ctx) {
  if (ready) return;
  scene = ctx.scene; camera = ctx.camera; renderer = ctx.renderer;
  makePuddles(); makeDrift();
  on('player:teleport', clearPuddles);
  ready = true;
}

export function update(dt) {
  if (!ready || !G.env) return;
  const env = G.env, h = G.time.hours, live = G.mode !== 'boot';
  if (!live) return;
  if (G.sys.real) leading = false;
  else if (env.biome) drive(env);
  wx.leading = leading;
  const m = env.mix; if (!m) return;                                    // the picture's amounts (daylight/): never the name
  const outdoors = !env.indoors && !env.sheltered;
  const rainNow = m.rain * (leading ? 0.55 + 0.45 * wx.intensity : 1) * (outdoors ? 1 : 0);
  wx.rain = damp(wx.rain, rainNow, 0.6, dt);
  wx.snow = damp(wx.snow, m.snow, 0.6, dt);
  if (G.sys.real) {
    // Dream Land petals and evening motes read as flakes in the Earth sky.
    wx.golden = wx.petals = 0;
    if (!m.snow) wx.snow = 0;
    if (!m.rain) wx.rain = 0;
  }
  const clear = G.sys.real ? 0 : m.clear;
  const cloud = clamp01(1 - (env.wetness || 0) * 1.5);
  wx.golden = damp(wx.golden, clear * cloud * Math.max(hourNear(h, 18.2, 1.6), 0.6 * hourNear(h, 6.6, 1.0)), 0.5, dt);
  const day = clamp01((h - 6) / 0.6) * clamp01((19 - h) / 0.6);
  const breeze = clamp01(Math.hypot(env.windX || 0, env.windZ || 0) / 0.9);
  const se = wx.season || seasonOf(G.time.day);
  wx.petals = damp(wx.petals, clear * day * (PETAL_LAND[env.biome] || 0) * se.petals * (0.5 + 0.5 * breeze) * (outdoors ? 1 : 0), 0.3, dt);
  wx.puddles = env.wetness || 0;
  env.wx = wx;

  // puddles: near the hero, filling with wetness, rings while it rains
  const p = G.player && G.player.pos;
  const pudOn = G.settings.rainEffects !== 'off' && outdoors && wx.puddles > 0.08 && m.snow < 0.95 && env.biome !== 'peak';
  if (pudOn && p) {
    placePuddles(p.x, p.z);
    puddles.visible = puddles.count > 0;
    pudU.uCoverEye.value.copy(camera.position);
    updateRainCovers(puddles.visible, pudU);
    pudU.uWet.value = Math.min(1, wx.puddles * 1.4) * (1 - m.snow); pudU.uRain.value = Math.min(1, wx.rain * 1.3);
    pudU.uTime.value += dt; pudU.uLight.value = 0.35 + 0.65 * clamp01(env.light === undefined ? 1 : env.light);
  } else if (Number.isFinite(gridX)) clearPuddles();

  // petals and motes drift with the wind around the camera
  const vis = wx.petals > 0.01 || wx.golden > 0.01;
  petals.visible = wx.petals > 0.01; motes.visible = wx.golden > 0.01;
  if (vis) {
    driftU.uTime.value += dt; driftU.uCam.value.copy(camera.position); driftU.uViewH.value = renderer.domElement.height;
    driftU.uLight.value = 0.45 + 0.55 * clamp01(env.light === undefined ? 1 : env.light);
    driftU.uOffset.value.x += (env.windX || 0) * 1.6 * dt; driftU.uOffset.value.z += (env.windZ || 0) * 1.6 * dt; driftU.uOffset.value.y -= 0.35 * dt;
    petals.material.uniforms.uOpacity.value = Math.min(0.95, wx.petals);
    motes.material.uniforms.uOpacity.value = 0.9 * wx.golden;
  }
}

/** What the weather is doing, for other teams: read, do not write. */
export function now() {
  const e = G.env || {};
  return { weather: e.weather, rain: wx.rain, snow: wx.snow, wetness: e.wetness || 0, windX: e.windX || 0, windZ: e.windZ || 0,
    golden: wx.golden, petals: wx.petals, season: wx.season ? wx.season.id : null, seasonName: wx.season ? wx.season.name : '',
    snowline: wx.snowline, next: wx.next, front: wx.front, leading };
}

/** How the weather leans on an element's damage: rain dampens Ember and feeds Volt; snow helps Rime. 1 = no change. */
export function elementMul(el) {
  const r = wx.rain, wet = G.env ? G.env.wetness || 0 : 0;
  if (el === 'ember') return 1 - 0.2 * r - 0.05 * wet;
  if (el === 'volt') return 1 + 0.15 * Math.max(r, wet * 0.5);
  if (el === 'tide') return 1 + 0.1 * r;
  if (el === 'rime') return 1 + 0.1 * wx.snow;
  return 1;
}

/** The forecast for a region some game hours ahead (for a sign, a villager's chat or a menu). */
export function forecast(biome, hoursAhead = SLOT_HOURS) {
  const t = G.time.hours + hoursAhead, d = G.time.day + Math.floor(t / 24);
  return weatherAt(biome || (G.env && G.env.biome) || 'meadow', d, ((t % 24) + 24) % 24).id;
}
