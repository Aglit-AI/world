// =============================================================================
// Lumenreach — anime/env/kit.js
// Loads the packed CC0 model kit (assets/anime/world/: one binary, one index, shared textures) used by the restyled world.
// Geometry only carries shape, alpha and a little brightness detail: colour always comes from look/palette.js.
// =============================================================================
import * as THREE from 'three';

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
    const job = fetch(BASE + name, { signal: controller.signal }).then(r => {
      if (!r.ok) throw new Error(name + ' ' + r.status);
      return name === 'world.bin' ? r.arrayBuffer() : r.json();
    }).catch(err => { sources.delete(name); throw err; }).finally(() => clearTimeout(timeout));
    sources.set(name, job);
  }
  return sources.get(name);
}
async function loadTextures(index, signal) {
  const names = Object.entries(index.textures).concat([['ground_grass', 'tex/ground_grass.jpg'], ['ground_rock', 'tex/ground_rock.jpg']]);
  const images = new Array(names.length);
  let next = 0;
  async function worker() {
    while (next < names.length) {
      const i = next++;
      images[i] = await loadImage(BASE + names[i][1], signal);
    }
  }
  // Always keep up to four images in flight, even if one is unusually slow.
  await Promise.all([worker(), worker(), worker(), worker()]);
  return names.map(([name], i) => [name, images[i]]);
}
/** Fetch everything once. On timeout Dream Land can use its simple scenery. */
export function preloadKit() {
  return job ||= (async () => {
    const controller = new AbortController();
    let timer;
    const deadline = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('Scenery took longer than 20 seconds')), 20000);
    });
    try {
      const metadata = scenerySource('world.json');
      const [j, b, images] = await Promise.race([deadline, Promise.all([
        metadata, scenerySource('world.bin'), metadata.then(j => loadTextures(j, controller.signal))
      ])]);
      for (const [name, img] of images) addTexture(name, img, 4);
      index = j; bin = b; KITDATA.ready = true; return true;
    } catch (err) { controller.abort(); KITDATA.failed = err; console.warn('[anime world] the scenery kit did not load, keeping the simple scenery:', err); return false; }
    finally { clearTimeout(timer); }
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
