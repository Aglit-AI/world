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

const loadImage = (url) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('texture ' + url)); i.src = url; });
function addTexture(name, img, aniso) {
  const t = new THREE.Texture(img); t.name = name; t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; t.needsUpdate = true; textures.set(name, t); return t;
}
/** Fetch everything once. Resolves true, or false when a file is missing (the caller then keeps the old scenery). */
export function preloadKit() {
  return job ||= (async () => {
    try {
      const get = async (f) => { const r = await fetch(BASE + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r; };
      const [j, b] = await Promise.all([get('world.json').then((r) => r.json()), get('world.bin').then((r) => r.arrayBuffer())]);
      const names = Object.entries(j.textures).concat([['ground_grass', 'tex/ground_grass.jpg'], ['ground_rock', 'tex/ground_rock.jpg']]);
      await Promise.all(names.map(async ([n, f]) => addTexture(n, await loadImage(BASE + f), 4)));
      index = j; bin = b; KITDATA.ready = true; return true;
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
