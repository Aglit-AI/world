// =============================================================================
// World — quality/release.js
// Gives graphics memory back. three.js keeps every picture and shape on the graphics card until it is told otherwise, so the three heroes
// who are resting, a village left behind and a friend who went home all stayed there. Here anything not shown for a while is freed; three
// uploads it again by itself when it is next drawn. What comes back into reach is uploaded one picture per frame beforehand.
// Never freed: what the graphics card painted itself (the ground), and anything whose picture is no longer in the page.
// =============================================================================
import {memorySample,guardActive} from './memoryGuard.js';
import * as THREE from 'three';
import { G } from '../../core.js';

const EVERY = 3000, HOLD = 30000, NEAR = 60, BIG = 200000;         // ms between looks, ms unseen, metres that count as "about to be seen", bytes
const ASLEEP = 30000;                                             // ms in a hidden tab before nearly everything is freed
let renderer = null, scene = null, opts = {}, shrinkOn = false, lastAt = 0, sleeping = 0, isAsleep = false;
const tex = new Map(), geo = new Map();                            // thing -> { t: last wanted, freed, keep }
const queue = [], shrunk = new WeakMap(), thumbnails = new WeakMap();
export const stats = { freedTextures: 0, freedShapes: 0, returned: 0, shrunk: 0, tracked: 0, memoryGuard: false, estimatedAssetMiB: 0 };

// When the owner destroys a streamed block or retires a character, drop
// the strong reference straight away. Our own GPU-only releases are temporary.
let cooling = null;
function forget(resource) {
  if (resource.isTexture && queue.length) {
    const i = queue.indexOf(resource);
    if (i >= 0) queue.splice(i, 1);
  }
  resource.removeEventListener('dispose', onDispose);
  (resource.isTexture ? tex : geo).delete(resource);
}
function onDispose({ target }) {
  if (target !== cooling) forget(target);
}
function cool(resource) {
  cooling = resource;
  try { resource.dispose(); } finally { cooling = null; }
}
const live = (t) => !!renderer.properties.get(t).__webglInit;
/** The picture is still in the page, so it can be uploaded again. */
function safe(t) {
  if (t.isRenderTargetTexture || t.isVideoTexture || t.isFramebufferTexture || t.isCompressedTexture || !(t.version > 0)) return false;
  const im = t.image; return !!im && !Array.isArray(im) && im.width > 0 && im.height > 0;
}
/** Static, not instanced, and not sharing its data with another shape (freeing would pull it away under the other one). */
function plain(g, users) {
  // A surveyed facade releases its share of a texture on final disposal.
  // Its block owns the geometry for that entire lifetime.
  let b = 0; if (g.isInstancedBufferGeometry || g.userData?.blockOwned || g.userData?.standOwned) return false;
  for (const k in g.attributes) { const a = g.attributes[k]; if (!a.isBufferAttribute || a.isInstancedBufferAttribute || a.usage !== THREE.StaticDrawUsage || !a.array || !a.array.length || users.get(a) > 1) return false; b += a.array.byteLength; }
  if (g.index && users.get(g.index) > 1) return false;
  for (const k in g.morphAttributes) if (g.morphAttributes[k].length) return false;
  return b > BIG;
}

/** Phones: pictures of 1024 and more at half size, a quarter of the memory. A picture that is painted again gets its own size back first. */
function shrink(t) {
  const rec = shrunk.get(t);
  if (rec) { if (t.version === rec.v) return; t.source = rec.source; shrunk.delete(t); cool(t); t.needsUpdate = true; return; }
  const im = t.image, w = im.width, h = im.height;
  if (w < 1024 || h < 1024 || im.data || typeof im.getContext === 'undefined' && !(im instanceof HTMLImageElement) && !(typeof ImageBitmap !== 'undefined' && im instanceof ImageBitmap)) return;
  if (w === 1024 && /face|eye| atlas$/i.test(t.name || '')) return;
  try {
    // Villagers clone textures from the same decoded image. Reuse its small
    // source too, but never share a snapshot of a repaintable canvas.
    const immutable = typeof ImageBitmap !== 'undefined' && im instanceof ImageBitmap;
    let small = immutable && thumbnails.get(im);
    if (!small) {
      const c = document.createElement('canvas'); c.width = w >> 1; c.height = h >> 1;
      const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
      small = new THREE.Source(c);
      if (immutable) thumbnails.set(im, small);
    }
    const source = t.source; cool(t); t.source = small; t.needsUpdate = true; shrunk.set(t, { source, v: t.version }); stats.shrunk++;
  } catch { /* a picture from elsewhere: leave it */ }
}

function walk(fn) {
  const cam = G.three.camera, cx = cam.position.x, cz = cam.position.z, busy = !!(G.combat && G.combat.inCombat);
  const go = (o, shown, rests) => {
    shown = shown && o.visible; if (!rests && o.name && o.name.startsWith('hero:')) rests = true;       // a resting hero stands beside the player, unseen
    if ((o.isMesh || o.isPoints || o.isLine) && o.geometry) {
      const e = o.matrixWorld.elements, near = rests ? busy : (e[12] - cx) ** 2 + (e[14] - cz) ** 2 < NEAR * NEAR;
      fn(o, shown || near);
    }
    for (const c of o.children) go(c, shown, rests);
  };
  go(scene, true, false);
}

/** Look once at everything in the scene. now = true frees at once instead of after HOLD. */
export function sweep(atOnce = false) {
  const t = performance.now(), users = new Map(), done = new Set();
  const sample = opts.handheld ? memorySample() : null;
  const touch = (map, thing, wanted) => {
    let r = map.get(thing); if (!r) {
      map.set(thing, r = { t, freed: false, keep: false, back: 0 });
      thing.addEventListener('dispose', onDispose);
    }
    if (wanted) { r.t = t; if (r.freed) { r.freed = false; if (map === tex) queue.push(thing); } }
  };
  // Many thousands of meshes share a handful of materials. Collect visibility
  // first, then inspect each material once, including shader uniforms.
  const materials = new Map();
  const collect = (m, wanted) => {
    if (m && (wanted || !materials.has(m))) materials.set(m, wanted);
  };
  const seenTex = (x, wanted) => {
    if (!x?.isTexture || !safe(x)) return;
    touch(tex, x, wanted);
    if (done.has(x)) return;
    done.add(x);
    if (shrinkOn && (!opts.handheld || wanted)) shrink(x);
  };
  walk((o, wanted) => {
    const g = o.geometry;
    if (!done.has(g)) { done.add(g); for (const k in g.attributes) users.set(g.attributes[k], (users.get(g.attributes[k]) || 0) + 1); if (g.index) users.set(g.index, (users.get(g.index) || 0) + 1); }
    sample?.attribute(o.instanceMatrix);
    sample?.attribute(o.instanceColor);
    touch(geo, g, wanted);
    if (Array.isArray(o.material)) {
      for (const m of o.material) collect(m, wanted);
    } else collect(o.material, wanted);
  });
  for (const [m, wanted] of materials) {
    for (const k in m) if (m[k]?.isTexture) seenTex(m[k], wanted);
    if (m.uniforms) for (const k in m.uniforms) seenTex(m.uniforms[k]?.value, wanted);
  }
  // Keep a shorter cache on phones. Use the existing sweep so a camera
  // transition never triggers an extra scene traversal.
  if (sample) {
    for (const a of users.keys()) sample.attribute(a);
    for (const x of tex.keys()) if (done.has(x) || live(x)) sample.texture(x);
    stats.estimatedAssetMiB = Math.round(sample.bytes / 1048576);
  }
  const flight = !!G.player?.ride?.space && !G.player.grounded;
  stats.memoryGuard = !!sample && guardActive(sample.bytes, stats.memoryGuard, flight);
  const recovery = opts.handheld && globalThis.worldPreview?.previousExit;
  const hold = stats.memoryGuard ? 3000 : recovery ? 6000 : opts.handheld ? 12000 : HOLD;
  const wait = atOnce ? 0 : hold;
  for (const [x, r] of tex) {
    if (r.t === t) continue;                                          // wanted now
    // A discarded model may never have been uploaded, or may have disposed
    // its own texture. Neither goes through our r.freed path.
    if (!done.has(x) && t - r.t >= hold && !live(x)) { forget(x); continue; }
    if (r.freed) { if (live(x)) { r.freed = false; r.keep = ++r.back > 2; stats.returned++; } continue; }   // drawn by something this walk cannot see: leave it alone from now on
    // Drop the tracking reference for off-scene assets with an external
    // owner. The renderer may still be using them in a different pass.
    if (r.keep && !done.has(x) && t - r.t >= hold) { forget(x); continue; }
    if (r.keep || t - r.t < wait || !live(x) || !safe(x)) continue;
    cool(x); r.freed = true; stats.freedTextures++;
  }
  for (const [g, r] of geo) {
    if (r.t === t) { r.freed = false; continue; }
    if (!r.freed && t - r.t >= wait && plain(g, users)) { cool(g); r.freed = true; stats.freedShapes++; }
    // Detached effects and figures used to retain their arrays for ten minutes.
    if (!done.has(g) && t - r.t >= hold) forget(g);
  }
  stats.tracked = tex.size;
}

/** The tab has been hidden for a while: free all that can be uploaded again, and the picture buffers. */
export function asleep() {
  if (isAsleep) return; isAsleep = true; sweep();
  for (const [x, r] of tex) if (!r.freed && live(x) && safe(x)) { cool(x); stats.freedTextures++; }
  if (opts.freeTargets) opts.freeTargets();
}
export function awake() { clearTimeout(sleeping); sleeping = 0; if (!isAsleep) return; isAsleep = false; if (opts.buildTargets) opts.buildTargets(); }

// The scene walk must see a consistent set of shared attributes. Run it
// between frames where possible. Bound the delay even on a busy device.
let scheduled = false;
function scheduleSweep(t) {
  if (scheduled) return;
  scheduled = true;
  const until = t + 1200;
  const run = deadline => {
    const start = performance.now();
    if (isAsleep || document.hidden) { scheduled = false; return; }
    if (deadline && start < until && deadline.timeRemaining() < 12) {
      requestIdleCallback(run, { timeout: Math.ceil(until - start) });
      return;
    }
    scheduled = false;
    lastAt = start;
    sweep();
    opts.onSweep?.(start);
  };
  if (globalThis.requestIdleCallback) requestIdleCallback(run, { timeout: 1200 });
  else setTimeout(run, 0);
}
/** Once per picture. */
export function tick(t) {
  if (isAsleep) awake();
  // Nearby hidden objects also enter the prefetch queue. During phone
  // dialogue let the renderer upload only what the close-up actually draws.
  if (stats.memoryGuard || (opts.handheld && G.mode === 'dialogue')) queue.length = 0;
  else if (queue.length) {
    const x = queue.shift(), entry = tex.get(x);
    if (entry && !entry.freed && safe(x) && !live(x)) { renderer.initTexture(x); stats.returned++; }
  }
  if (t - lastAt < EVERY || G.mode === 'boot') return;
  if (G.sys.real) scheduleSweep(t);
  else if (!scheduled) { lastAt = t; sweep(); }
}
export function small(v) { shrinkOn = !!v; }                       // turning it off takes effect for pictures made from then on
export function init(o) {
  renderer = o.renderer; scene = o.scene; opts = o; shrinkOn = !!o.small; if (sleeping) return;
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(sleeping); sleeping = setTimeout(asleep, ASLEEP); } else awake(); });
}
