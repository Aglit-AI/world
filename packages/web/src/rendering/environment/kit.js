// =============================================================================
// Lumenreach — anime/env/kit.js
// Loads the packed CC0 model kit (assets/anime/world/: one binary, one index, shared textures) used by the restyled world.
// Geometry only carries shape, alpha and a little brightness detail: colour always comes from look/palette.js.
// =============================================================================
import * as THREE from 'three';
import { compactGraphics } from '../quality/index.js';
import { modelBytes } from '../../characters/line/files.js';
import { compactImage } from '../../characters/compactTextures.js';

// Dev versions the modules, but /v/<id>/assets/ is just another address
// for /assets/. Match the HTML preload exactly so the browser reuses it.
// Packed releases resolve relative to the stamped module and its catalog.
const BASE = new URL(globalThis.document?.getElementById('dev-version')
  ? '/assets/anime/world/' : '../../../assets/anime/world/', import.meta.url).href;
export const KITDATA = { ready: false, failed: null };
const textures = new Map(), srcMats = new Map(), geos = new Map();
let index = null, bin = null, job = null;

function loadImage(url, signal) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const abort = () => { clear(); img.removeAttribute('src'); reject(new Error('Cancelled ' + url)); };
    const clear = () => {
      signal.removeEventListener('abort', abort);
      img.onload = img.onerror = null;
    };
    if (signal.aborted) return abort();
    signal.addEventListener('abort', abort);
    img.onload = () => { clear(); resolve(img); };
    img.onerror = () => { clear(); reject(new Error('texture ' + url)); };
    img.src = url;
  });
}
function addTexture(name, img, aniso) {
  const t = new THREE.Texture(img); t.name = name; t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; t.needsUpdate = true; textures.set(name, t); return t;
}
// The World also needs these two files. A slow title or a missing texture
// must not discard completed geometry or restart an active download on Play.
const sources = new Map();
export function scenerySource(name) {
  if (!sources.has(name)) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);
    const data = modelBytes(BASE + name, controller.signal).then(bytes =>
      name === 'world.json' ? JSON.parse(new TextDecoder().decode(bytes)) : bytes);
    const job = data.catch(err => { sources.delete(name); throw err; }).finally(() => clearTimeout(timeout));
    sources.set(name, job);
  }
  return sources.get(name);
}
// Geometry and texture handles are the only prerequisites for building
// models. Keep the same handles while images arrive so roofs and foliage
// that have already been instanced pick up the final maps automatically.
// Shared kit foliage. Keep pine sprays opaque at their core so seams
// between tiers stay closed. Broadleaf cards need transparent margins.
function foliageTile(pine) {
  const tile = document.createElement('canvas');
  const size = tile.width = tile.height = 512;
  const ctx = tile.getContext('2d');
  if (!ctx) return null;
  let seed = 571;
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  if (pine) {
    ctx.fillStyle = '#304f10';
    ctx.fillRect(0, 0, size, size);
  }
  const tones = pine ? ['#304d0b','#415f12','#52771e','#678927'] :
    ['#496e2e','#64943f','#83ad50','#a3c563'];
  for (let i = 0; i < (pine ? 320 : 105); i++) {
    const a = random() * Math.PI * 2, r = Math.sqrt(random()) * 203;
    const x = pine ? random()*size : 256+r*Math.cos(a);
    const y = pine ? random()*size : 256+r*Math.sin(a);
    const lean = random()-.5;
    for (let j = 0; j < 12; j++) {
      const side = j%2 ? 1 : -1;
      const dx = x+lean*j*4+side*(pine ? 6 : 13);
      const dy = y+j*4-24;
      ctx.fillStyle = tones[Math.floor(random()*4)];
      ctx.beginPath();
      ctx.ellipse(dx,dy,pine ? 3 : 10,18-j*.6,lean+side*.64,0,Math.PI*2);
      ctx.fill();
    }
  }
  return tile;
}

function prepareTextures(index) {
  const names = Object.entries(index.textures).concat([['ground_grass', 'tex/ground_grass.jpg'], ['ground_rock', 'tex/ground_rock.jpg']]);
  const neutral = document.createElement('canvas');
  neutral.width = neutral.height = 1;
  const ctx = neutral.getContext('2d');
  if (ctx) { ctx.fillStyle = '#888'; ctx.fillRect(0, 0, 1, 1); }
  const empty = document.createElement('canvas');
  empty.width = empty.height = 1;

  // Village meshes and collision exist before the player visits the island.
  // Wait for the first GPU upload of each map instead of fetching every
  // texture referenced by those hidden meshes. Warm the cutouts used by
  // campus trees and bushes immediately so their silhouettes arrive early.
  const queue = [], limit = compactGraphics ? 2 : 4;
  let active = 0;
  async function next() {
    if (active >= limit || !queue.length) return;
    const [map, path, attempt = 0] = queue.shift();
    active++;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);
    try {
      const image = await loadImage(BASE + path, controller.signal);
      const ready = compactGraphics && /\.jpe?g$/i.test(path) ? await compactImage(image) : image;
      // A GPU allocation made for the tiny placeholder may be immutable.
      // Release it before uploading a differently sized image.
      map.dispose();
      map.image = ready;
      map.needsUpdate = true;
    } catch (err) {
      // Warm foliage starts transparent. A transient timeout during travel
      // must not leave the whole forest bare for the rest of the session.
      if (attempt < 2 && /^(leaves_|flowers_atlas)/.test(map.name)) {
        setTimeout(() => {
          queue.push([map, path, attempt + 1]);
          next();
        }, 1500 * (attempt + 1));
      } else {
        if (map.name === 'leaves_round' || map.name === 'leaves_twisted') {
          const fallback = foliageTile(false);
          if (fallback) {
            map.dispose();
            map.image = fallback;
            map.needsUpdate = true;
          }
        }
        console.warn('[anime world] missing scenery texture:', map.name);
      }
    } finally {
      clearTimeout(timeout);
      active--;
      next();
    }
  }
  for (const [name, path] of names) {
    const warm = /^(leaves_|flowers_atlas)/.test(name);
    const cutout = warm || /^(foliage_atlas|v_vine)/.test(name);
    const map = addTexture(name, cutout ? empty : neutral, 4);
    // The packed pine map is a solid swatch. Retain its texture handle.
    if (name === 'leaves_pine') {
      const needles = foliageTile(true);
      if (needles) {
        map.image = needles;
        map.needsUpdate = true;
        continue;
      }
    }
    const request = () => {
      map.onUpdate = null;
      queue.push([map, path]);
      next();
    };
    if (warm) request();
    else map.onUpdate = request;
  }
}
/** Fetch the shared geometry once. Texture downloads do not gate Play. */
export function preloadKit() {
  return job ||= (async () => {
    try {
      const metadata = scenerySource('world.json');
      const meshes = scenerySource('world.bin');
      metadata.then(j => prepareTextures(j)).catch(err => console.warn('[anime world] scenery textures unavailable', err));
      [index, bin] = await Promise.all([metadata, meshes]);
      KITDATA.ready = true;
      return true;
    } catch (err) { KITDATA.failed = err; console.warn('[anime world] the scenery kit did not load, keeping the simple scenery:', err); return false; }
  })();
}
export const texture = (n) => textures.get(n) || null;
export const info = (key) => index.models[key];
/** A stand-in material that only carries what look/cohesion.js reads: name, map, alphaTest, side, colour. */
function srcMat(p) {
  const k = p.m + '|' + p.t; let m = srcMats.get(k); if (m) return m;
  m = new THREE.MeshBasicMaterial({ map: p.t ? textures.get(p.t) : null, alphaTest: p.at, side: p.ds ? THREE.DoubleSide : THREE.FrontSide }); m.name = p.m; if (p.c) m.color.setRGB(p.c[0], p.c[1], p.c[2]); srcMats.set(k, m); return m;
}
function geoOf(p, key) {
  let g = geos.get(key); if (g) return g; g = new THREE.BufferGeometry(); const A = (T, o, n, s, norm) => new THREE.BufferAttribute(new T(bin, o, n * s), s, norm);
  g.setAttribute('position', A(Float32Array, p.p, p.n, 3));
  const q = new Int8Array(bin, p.nr, p.n * 4), nr = new Float32Array(p.n * 3); for (let i = 0; i < p.n; i++) for (let k = 0; k < 3; k++) nr[i * 3 + k] = q[i * 4 + k] / 127; g.setAttribute('normal', new THREE.BufferAttribute(nr, 3));
  if (p.u !== undefined) g.setAttribute('uv', A(Float32Array, p.u, p.n, 2));
  if (p.k !== undefined) { const c = new Uint8Array(bin, p.k, p.n * 4), f = new Float32Array(p.n * 3); for (let i = 0; i < p.n; i++) for (let k = 0; k < 3; k++) f[i * 3 + k] = c[i * 4 + k] / 255; g.setAttribute('color', new THREE.BufferAttribute(f, 3)); }
  g.setIndex(new THREE.BufferAttribute(new (p.i32 ? Uint32Array : Uint16Array)(bin, p.i, p.ic), 1)); g.computeBoundingSphere(); geos.set(key, g); return g;
}
/** A fresh Group for a model (geometry shared). lod is clamped to what exists. */
export function model(key, lod = 0) {
  const M = index.models[key]; if (!M) throw new Error('[anime world] no model ' + key); const l = Math.min(lod, M.lods.length - 1), g = new THREE.Group(); g.name = key;
  M.lods[l].forEach((p, i) => { const m = new THREE.Mesh(geoOf(p, key + l + '/' + i), srcMat(p)); g.add(m); }); return g;
}
