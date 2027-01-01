// =============================================================================
// Lumenreach — anime/env/stage.js
// The one door between the game (main.js, world.js) and the restyled world: light and post (look/), painted ground, grass, sky, water,
// and the kit scenery (flora.js, village.js). Every call is safe when something did not load: the caller keeps its old scenery.
// =============================================================================
import * as THREE from 'three';
import { worldStyle } from '../../ui/worldStyle.js';
import { createLook } from '../../characters/look/render.js';
import { terrainMat, grassField, waterMat, setContact, setFoliageAA } from '../../characters/look/cohesion.js';
import { REGIONS, REGION_IDS, QUALITY, GRASS, lin } from '../../characters/look/palette.js';
import { createGround } from './ground.js';
import { createSky } from './sky.js';
import { preloadKit, KITDATA, texture } from './kit.js';
import { openVillage, villagePiece, closeVillage, lightVillage, chimneys } from '../../worlds/dwamptopia/geography/village.js';
import { pavingMesh } from './paving.js';
import { makeSmoke, updateSmoke } from './smoke.js';
import { plantFlora, updateFlora, setFloraDensity, setFloraActive } from './flora.js';
import { onRestored } from '../daylight/restored.js';   // paints the ground again after lost graphics
import * as saver from '../quality/index.js';   // steps down when frames are late, frees graphics memory

/** Build times in ms, for the look tests. */
export const timing = {};
const timed = (name, fn) => { const t = performance.now(), r = fn(); timing[name] = Math.round((timing[name] || 0) + performance.now() - t); return r; };
let renderer = null, scene = null, camera = null, look = null, sky = null, water = null, field = null, village = null, tier = 'high', grassR = -1, grassQ = 1;
const wind = { x: 0.8, z: 0.6 }, focus = new THREE.Vector3(), waterC = {};
const occluders = [], glows = [], clearings = [];
export const TIER = { high: 'auto', medium: 'low', low: 'low' };

/** Scenery on the kit is ready (models and textures loaded). */
export const kitReady = () => KITDATA.ready;
export async function preload() { const t = performance.now(), ok = await preloadKit(); timing.load = Math.round(performance.now() - t); return ok; }
export const getLook = () => look;
export let ground = null;

// ---------- main.js ----------
export function attach(r, s, c, quality = 'high') {
  renderer = r; scene = s; camera = c; tier = quality; look = createLook(r, s, c, { streamed: true, quality: saver.compactGraphics ? 'low' : TIER[quality] || 'auto', wind }); setFoliageAA(look.stats.msaa > 0);
  look.adaptive = false; try { saver.attach({ renderer, scene, look, tune, gpuMs: () => look.stats.gpuMs, freeTargets: () => look.freeTargets(), buildTargets: () => resize(size.w, size.h, size.ratio) }); } catch (err) { console.error('[quality] steps are off:', err); look.adaptive = true; }
}
const size = { w: 1, h: 1, ratio: 2, most: 3 }; let plants = 1;
export function resize(w, h, ratio = 2) {
  size.w = w; size.h = h; size.ratio = ratio;
  // Give narrow phone screens extra detail without multiplying the number of
  // render-target pixels on tablets. The DOM stays at native resolution.
  const budget = saver.handheld ? Math.sqrt(750000 / Math.max(1, w * h)) : Infinity;
  look.maxRatio = Math.min(ratio, size.most, budget);
  look.setSize(w, h); saver.redraw();
}
/** One of the steps in quality/index.js, below what the player's setting allows. */
function tune(s) {
  if (s.ratio !== size.most) { size.most = s.ratio; if (size.w > 1) resize(size.w, size.h, size.ratio); }
  look.tune(s); setFoliageAA(look.stats.msaa > 0); if (s.plants !== plants) { plants = s.plants; setFloraDensity(grassQ * plants); }
}
/** Shaders up front, for the target the scene is really drawn into: the first frame does it. */
export function compile() {
  // A rotation while assets loaded may have happened before resize listeners were installed.
  const w = renderer.domElement.clientWidth || window.innerWidth;
  const h = renderer.domElement.clientHeight || window.innerHeight;
  if (w && h && (size.w !== w || size.h !== h)) resize(w, h, size.ratio);
  // Draw the first visible scene directly on WebKit and phones. The preflight
  // render otherwise compiles an extra view at the unpositioned camera.
  if (!saver.compactGraphics) timed('compile', () => look.render(0));
}
// The two worlds share a scene. Three normally recalculates transforms for
// both of them and every hidden actor on each draw. Walk visible containers
// only. Preserve Three's own full updates for rigs, bones, LODs and meshes
// with custom transforms. Refresh parents first, including on reappearance.
export function updateVisible(node) {
  if (!node.visible) return;
  if (!node.children.length || node.updateMatrixWorld !== THREE.Object3D.prototype.updateMatrixWorld ||
      node.isBone || node.isLOD || node.isMesh) {
    node.updateMatrixWorld(true);
    return;
  }
  node.updateWorldMatrix(false, false);
  node.matrixWorldNeedsUpdate = false;
  for (let i = 0; i < node.children.length; i++) updateVisible(node.children[i]);
}
let earth = false, waterVisible = true;
export function renderPortrait(root, lens) { return look?.renderPortrait(root, lens); }
const portraitAxis=new THREE.Vector3(), portraitBase=new THREE.Vector3();
export function render(dt, afterRender, subject = null, opening = false) {
  const d = saver.before(dt);
  if (d < 0) return;
  if (!earth) { camera.updateMatrixWorld(); updateFlora(camera, focus); }
  const started = performance.now();
  // Keep the avatar in the scene for shadow casting, lighting and antialiasing.
  scene.userData.portraitLight=worldStyle !== 'ink' && worldStyle !== 'paper' && !!subject?.visible;
  const savedNear=camera.near;
  try {
    // Clip foreground trees in the title portrait only. Leave room for the
    // full silhouette and account for lens pitch on uneven terrain.
    if(subject?.visible && camera.isPerspectiveCamera){
      camera.getWorldDirection(portraitAxis);
      subject.getWorldPosition(portraitBase).sub(camera.position);
      const depth=portraitBase.dot(portraitAxis)+Math.min(0,2.35*portraitAxis.y);
      const near=Math.min(camera.far*.5,depth-.65);
      if(near>savedNear){camera.near=near;camera.updateProjectionMatrix();}
    }
    if (look.render(d, earth ? updateVisible : null, null, opening) === false) return;
  } finally {
    if(camera.near!==savedNear){camera.near=savedNear;camera.updateProjectionMatrix();}
    scene.userData.portraitLight=false;
  }
  saver.recordCost('draw', started);
  afterRender?.(renderer.domElement);   // The frame limiter may skip a draw. Only copy a freshly rendered frame.
  return true;
}
export function setQuality(q) {
  tier = q; if (!look) return; look.quality(saver.compactGraphics ? 'low' : TIER[q] || 'auto'); setFoliageAA(look.stats.msaa > 0); look.sun.castShadow = q !== 'low'; grassQ = q === 'high' ? 1 : q === 'medium' ? 0.8 : 0.5; grassR = -1; if (sky) sky.quality(q); setFloraDensity(grassQ * plants); saver.refresh();
}

// ---------- world.js ----------
/** Ground first: everything else reads it. o: see ground.js. */
export function makeGround(o) { timed('ground', () => { ground = createGround(o, saver.compactGraphics || tier === 'low' ? 1024 : 2048); ground.bake(renderer); }); onRestored(renderer, () => ground.again(renderer)); return ground; }
export function terrainMaterial() { const t = texture('ground_grass'); return terrainMat(ground, t ? { detailMap: t, detailMean: 0.55 } : {}); }
/** Kit trees, plants and rocks instead of the simple ones, at the same spots. Buckets that were taken over are removed. */
export function plant(buckets, helpers, occlude = addOccluder) { if (kitReady()) timed('flora', () => plantFlora(scene, buckets, helpers, ground, occlude)); }
/** One building or piece of village dressing from the kit. Returns its lights, or null: then draw the simple one. */
export function piece(type, x, y, z, yaw, data) { if (!kitReady()) return null; if (!village) { village = {}; openVillage(ground); } try { return timed('village', () => villagePiece(type, x, y, z, yaw, data)); } catch (err) { console.error('[anime world] ' + type + ' failed:', err); return null; } }
export function finishVillage(x, z, r) { if (village) village = Object.assign({ x, z, r }, timed('merge', () => closeVillage(scene))); makeSmoke(scene, chimneys); }
/** Flagstones over the painted ground. o: { heightAt, inside(x, z), box } (paving.js). */
export function pave(o) { scene.add(timed('paving', () => pavingMesh({ ground, ...o }))); }
export function addOccluder(q) { occluders.push(q); }
export function addGlow(q) { glows.push(q); }
/** No grass here (a floor, a stone base). r = radius; hx, hz, ry for a box. */
export function addClearing(q) { clearings.push(q); }
/** After all scenery stands: contact shade and lamplight pools go into the ground, then the lawn is planted. */
export function finishGround() { ground.splat(renderer, occluders, glows, clearings); field = grassField({ ground, density: QUALITY[look.stats.tier].grassMul }); scene.add(field.group); }
export function makeSky() { timed('sky', () => { sky = createSky(scene, renderer); }); sky.quality(tier); return sky; }
export function makeWater(level) {
  const g = new THREE.PlaneGeometry(6400, 6400, 1, 1); g.rotateX(-Math.PI / 2); water = new THREE.Mesh(g, waterMat({ ground, level })); water.position.y = level; water.renderOrder = -1; water.frustumCulled = false; water.matrixAutoUpdate = false; water.updateMatrix(); water.userData.noOutline = true; scene.add(water);
  for (const k of ['shallow', 'mid', 'deep', 'foam']) waterC[k] = REGION_IDS.map((id) => lin(REGIONS[id].water[k])); return water;
}
const flat = new Float32Array(REGION_IDS.length), ease = (a, b, k) => a + (b - a) * k;
/**
 * Every frame, after the clock and the weather. s: { hours, mix (daylight/blend.js), weights (array in BIOME_IDS order), flash 0..1, relit 0|1, windX, windZ, focus {x,y,z}, title, lightDir (written), near: [{x,z,r,s}] }
 */
export function update(dt, s) {
  look.flight = s.flight;
  look.horizon = s.horizon;
  look.setTimeOfDay(s.astronomy?.paintHour ?? s.hours); for (let i = 0; i < flat.length; i++) flat[i] = s.weights[i]; look.setRegion(flat, dt <= 0); look.setWeather(s.mix); look.flash = s.flash; look.followTarget(focus.set(s.focus.x, s.focus.y, s.focus.z));
  wind.x = s.windX; wind.z = s.windZ; const t = look.time;
  t.astronomy = s.astronomy;
  if (s.astronomy) t.sunDir = s.astronomy.light;
  s.lightDir.fromArray(t.sunDir);
  if (sky) sky.update(dt, { astronomy: s.astronomy, time: t, weather: t.weather, flash: s.flash, relit: s.relit, wind: 0.5 + Math.hypot(wind.x, wind.z) });
  let n = 0; for (const q of s.near) { if (n >= 8) break; setContact(n++, q.x, q.z, q.r, q.s); } for (; n < 8; n++) setContact(n, 0, 0, 0.01, 0);
  // The two maps share the sky, weather and contact shading. Only Dream
  // Land needs its island vegetation, sea plane and village lights.
  if (earth !== !!s.astronomy) {
    earth = !!s.astronomy;
    setFloraActive(!earth);
    if (water) {
      if (earth) waterVisible = water.visible;
      water.visible = !earth && waterVisible;
    }
    if (earth) {
      if (village?.group) village.group.visible = false;
      updateSmoke(0, t.star, wind.x, wind.z, false);
    }
  }
  if (earth) return;
  if (water) { const u = water.material.uniforms, k = dt > 0 ? 1 - Math.exp(-0.6 * dt) : 1; for (const [n, key] of [['uA', 'shallow'], ['uB', 'mid'], ['uC', 'deep'], ['uF', 'foam']]) { let r = 0, g = 0, b = 0, q = 1e-6; for (let i = 0; i < flat.length; i++) { const w = flat[i], c = waterC[key][i]; r += c[0] * w; g += c[1] * w; b += c[2] * w; q += w; } const v = u[n].value; v.set(ease(v.x, r / q, k), ease(v.y, g / q, k), ease(v.z, b / q, k)); } }
  if (village && village.group) { lightVillage(t.window); const d = Math.hypot(camera.position.x - village.x, camera.position.z - village.z); village.group.visible = d < 620; if (village.ink) village.ink.visible = d < village.r + 50; }
  updateSmoke(dt, t.star, wind.x, wind.z, Math.hypot(camera.position.x + 20, camera.position.z - 300) < 170);
  if (field) { const R = look.stats.grassRadius * grassQ; if (R !== grassR) { grassR = R; field.setRadius(R); } }
}
