// =============================================================================
// Lumenreach — anime/env/kit.js
// Loads the packed CC0 model kit (assets/anime/world/: one binary, one index, shared textures) used by the restyled world.
// Geometry only carries shape, alpha and a little brightness detail: colour always comes from look/palette.js.
// =============================================================================
import * as THREE from 'three';
import { compactGraphics } from '../../quality/index.js';
import { modelBytes } from '../line/files.js';
import { compactImage } from '../compactTextures.js';

const BASE = new URL('../../../assets/anime/world/', import.meta.url).href;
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
    const data = name === 'world.bin' ? modelBytes(BASE + name, controller.signal)
      : fetch(BASE + name, { signal: controller.signal }).then(r => {
        if (!r.ok) throw new Error(name + ' ' + r.status);
        return r.json();
      });
    const job = data.catch(err => { sources.delete(name); throw err; }).finally(() => clearTimeout(timeout));
    sources.set(name, job);
  }
  return sources.get(name);
}
// Geometry and texture handles are the only prerequisites for building
// models. Keep the same handles while images arrive so roofs and foliage
// that have already been instanced pick up the final maps automatically.
async function loadTextures(index, signal) {
  const names = Object.entries(index.textures).concat([['ground_grass', 'tex/ground_grass.jpg'], ['ground_rock', 'tex/ground_rock.jpg']]);
  const cutout = name => /^(leaves_|flowers_atlas|foliage_atlas|v_vine)/.test(name);
  names.sort(([a], [b]) => Number(cutout(b)) - Number(cutout(a)));
  const neutral = document.createElement('canvas');
  neutral.width = neutral.height = 1;
  const ctx = neutral.getContext('2d');
  if (ctx) { ctx.fillStyle = '#888'; ctx.fillRect(0, 0, 1, 1); }
  const empty = document.createElement('canvas');
  empty.width = empty.height = 1;
  for (const [name] of names) addTexture(name, cutout(name) ? empty : neutral, 4);
  let next = 0;
  async function worker() {
    while (next < names.length && !signal.aborted) {
      const [name, path] = names[next++];
      try {
        const image = await loadImage(BASE + path, signal);
        const ready = compactGraphics && /\.jpe?g$/i.test(path) ? await compactImage(image) : image;
        const map = textures.get(name);
        // A GPU allocation made for the tiny placeholder may be immutable.
        // Release it before uploading a differently sized image.
        map.dispose();
        map.image = ready;
        map.needsUpdate = true;
      } catch (err) {
        if (!signal.aborted) console.warn('[anime world] missing scenery texture:', name);
      }
    }
  }
  await Promise.all(Array.from({ length: compactGraphics ? 2 : 4 }, worker));
}
/** Fetch the shared geometry once. Texture downloads do not gate Play. */
export function preloadKit() {
  return job ||= (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);
    try {
      const metadata = scenerySource('world.json');
      const meshes = scenerySource('world.bin');
      const images = metadata.then(j => loadTextures(j, controller.signal));
      images.catch(err => console.warn('[anime world] scenery textures unavailable', err)).finally(() => clearTimeout(timeout));
      [index, bin] = await Promise.all([metadata, meshes]);
      KITDATA.ready = true;
      return true;
    } catch (err) { controller.abort(); KITDATA.failed = err; console.warn('[anime world] the scenery kit did not load, keeping the simple scenery:', err); return false; }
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
