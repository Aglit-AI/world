// =============================================================================
// Lumenreach — toon.js
// The ONE place that defines the cel-shaded look. Every visual module (world,
// player, enemies, fx, quests props) builds its materials and outlines through
// these helpers so the whole game shares the same light bands, ink and rim light.
// Imports three only. See CONTRACT.md §4.
// =============================================================================
import * as THREE from 'three';
import { GLSL } from '../characters/look/palette.js';
import { worldStyle, onWorldStyle } from '../ui/worldStyle.js';

/** Ink colour for outlines: a deep indigo, never pure black. */
export const INK = '#241f3d';

// -----------------------------------------------------------------------------
// Light-band ramps (gradient maps for MeshToonMaterial). Red channel is sampled at u = dot(N,L)*0.5+0.5.
// -----------------------------------------------------------------------------
const RAMPS = {
  // characters, enemies, props: shadow | half-tone | lit   (3 hard bands)
  soft3: [0.46, 0.46, 0.46, 0.46, 0.76, 0.76, 1.0, 1.0],
  // bold 2-band look for small / far things and effects meshes
  hard2: [0.52, 0.52, 0.52, 0.52, 1.0, 1.0, 1.0, 1.0],
  // terrain + big structures: three bands with a slightly higher shadow so large areas stay readable
  terrain: [0.58, 0.58, 0.58, 0.58, 0.82, 0.82, 1.0, 1.0],
};
const _gradients = {};
/** Shared gradient-map texture for a ramp name: 'soft3' (default) | 'hard2' | 'terrain'. */
export function toonGradient(ramp = 'soft3') {
  if (_gradients[ramp]) return _gradients[ramp];
  const vals = RAMPS[ramp] || RAMPS.soft3;
  const data = new Uint8Array(vals.length * 4);
  for (let i = 0; i < vals.length; i++) {
    const v = Math.round(vals[i] * 255);
    data[i * 4] = v; data[i * 4 + 1] = v; data[i * 4 + 2] = v; data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, vals.length, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  _gradients[ramp] = tex;
  return tex;
}

// -----------------------------------------------------------------------------
// Rim light (shared colour, driven by time of day from world.js via setRimColor)
// -----------------------------------------------------------------------------
const RIM = { value: new THREE.Color('#fff0c0') };
/** Set the global rim-light colour (world.js calls this as the sky changes). Accepts hex string or THREE.Color. */
export function setRimColor(c) { RIM.value.set(c); }

function installRim(mat, strength) {
  mat.userData.rim = { value: strength };
  // NOTE: identical source for every material => three.js shares one compiled program per variant.
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = RIM;
    shader.uniforms.uRimStrength = mat.userData.rim;
    const rim = [
      'float rimDot = 1.0 - saturate( dot( normalize( vViewPosition ), normal ) );',
      '#ifdef LK_COMMON',   // with the painted look: a thin edge on the sunny side only
      '  rimDot *= smoothstep( 0.0, 0.4, dot( normal * mat3( viewMatrix ), uLK[4].xyz ) ) * lkFirm( lkCast ); float rimK = 0.55;',
      '#else',
      '  float rimK = 1.0;',
      '#endif',
      'outgoingLight += uRimColor * ( smoothstep( 0.60, 0.70, rimDot ) * uRimStrength * rimK ) * ( 0.3 + 0.7 * diffuseColor.rgb );',
    ].join('\n');
    const hook = shader.fragmentShader.indexOf('#include <opaque_fragment>') >= 0 ? '#include <opaque_fragment>' : '#include <output_fragment>';
    shader.fragmentShader = 'uniform vec3 uRimColor;\nuniform float uRimStrength;\n' +
      shader.fragmentShader.replace(hook, rim + '\n' + hook);
  };
}

// -----------------------------------------------------------------------------
// Materials
// -----------------------------------------------------------------------------
const _toonCache = new Map();
/**
 * Cel-shaded material (MeshToonMaterial + shared ramp + rim light).
 *   color: hex string | number | THREE.Color  (ignored tint = white when opts.vertexColors)
 *   opts: {
 *     ramp: 'soft3' | 'hard2' | 'terrain'      default 'soft3'
 *     rim: number                               rim strength, default 0.35 (0 = none; terrain should use 0.12)
 *     emissive: color, emissiveIntensity: n     self-lit parts (eyes, crystals, lava)
 *     vertexColors: bool                        use the geometry 'color' attribute
 *     map: THREE.Texture                        (materials with a map are never cached)
 *     transparent, opacity, alphaTest, side, depthWrite, fog
 *     unique: bool                              true = always a new instance (needed if you will mutate it, e.g. hit flash)
 *   }
 * Materials are cached and SHARED by parameters unless `unique` or `map` is set: do not mutate a shared one.
 */
export function toonMat(color = '#ffffff', opts = {}) {
  const hex = new THREE.Color(color).getHexString();
  const cacheable = !opts.unique && !opts.map;
  let key = '';
  if (cacheable) {
    key = hex + '|' + (opts.ramp || 'soft3') + '|' + (opts.rim === undefined ? 0.35 : opts.rim) + '|' +
      (opts.emissive ? new THREE.Color(opts.emissive).getHexString() : '') + '|' + (opts.emissiveIntensity || 0) + '|' +
      (opts.vertexColors ? 1 : 0) + '|' + (opts.transparent ? 1 : 0) + '|' + (opts.opacity === undefined ? 1 : opts.opacity) + '|' +
      (opts.alphaTest || 0) + '|' + (opts.side === undefined ? THREE.FrontSide : opts.side) + '|' + (opts.depthWrite === false ? 0 : 1) + '|' + (opts.fog === false ? 0 : 1);
    const hit = _toonCache.get(key);
    if (hit) return hit;
  }
  const mat = new THREE.MeshToonMaterial({
    color: opts.vertexColors ? 0xffffff : new THREE.Color(color),
    gradientMap: toonGradient(opts.ramp || 'soft3'),
    vertexColors: !!opts.vertexColors,
    transparent: !!opts.transparent,
    opacity: opts.opacity === undefined ? 1 : opts.opacity,
    alphaTest: opts.alphaTest || 0,
    side: opts.side === undefined ? THREE.FrontSide : opts.side,
    depthWrite: opts.depthWrite !== false,
    fog: opts.fog !== false,
  });
  if (opts.map) mat.map = opts.map;
  if (opts.emissive) { mat.emissive = new THREE.Color(opts.emissive); mat.emissiveIntensity = opts.emissiveIntensity === undefined ? 1 : opts.emissiveIntensity; }
  const rim = opts.rim === undefined ? 0.35 : opts.rim;
  if (rim > 0) installRim(mat, rim);
  if (cacheable) _toonCache.set(key, mat);
  return mat;
}

const _glowCache = new Map();
/**
 * Unlit glowing material for effects (additive by default). opts: { opacity=1, additive=true, side=DoubleSide,
 * depthTest=true, map, unique }. Never writes depth; ignores fog. Cached unless map/unique.
 */
export function glowMat(color = '#ffffff', opts = {}) {
  const cacheable = !opts.unique && !opts.map;
  const key = new THREE.Color(color).getHexString() + '|' + (opts.opacity === undefined ? 1 : opts.opacity) + '|' + (opts.additive === false ? 0 : 1) + '|' +
    (opts.side === undefined ? THREE.DoubleSide : opts.side) + '|' + (opts.depthTest === false ? 0 : 1);
  if (cacheable && _glowCache.has(key)) return _glowCache.get(key);
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(color), transparent: true, opacity: opts.opacity === undefined ? 1 : opts.opacity,
    blending: opts.additive === false ? THREE.NormalBlending : THREE.AdditiveBlending,
    side: opts.side === undefined ? THREE.DoubleSide : opts.side,
    depthWrite: false, depthTest: opts.depthTest !== false, fog: false,
  });
  if (opts.map) mat.map = opts.map;
  if (cacheable) _glowCache.set(key, mat);
  return mat;
}

// -----------------------------------------------------------------------------
// Ink outlines (inverted hull)
// -----------------------------------------------------------------------------
const _outlineMats = new Map();
const showLines=id=>!['storybook','clay','pastel','watercolor','diorama'].includes(id);
onWorldStyle(id=>{for(const mat of _outlineMats.values())mat.visible=showLines(id);});
const SOFT_INK = '#3b3158';   // what the default ink is drawn as: a violet line, not black
/**
 * Back-face material that pushes vertices out along their normals by `thickness` (object-space metres, so it
 * scales with the object). Cached by (thickness, color). Works with InstancedMesh. Respects fog.
 */
/** Vertex code that keeps a hull line fine: never wider than the art bible's line at this distance, gone when far. Sets `inkW` (0..1 of uOutline). */
export function inkLimit(shader) {
  if (!shader.uniforms.uLK) return { head: '', code: 'float inkW = 1.0;\n' };
  return { head: GLSL.common, code: `vec4 inkP = vec4( position, 1.0 ); float inkS = length( modelMatrix[ 0 ].xyz );
#ifdef USE_INSTANCING
  inkP = instanceMatrix * inkP; inkS *= length( instanceMatrix[ 0 ].xyz );
#endif
float inkD = max( - ( modelViewMatrix * inkP ).z, 0.3 );
float inkW = min( 1.0, lkInkPx( 1.5, 75.0, inkD ) * inkD / max( uOutline * inkS * uLK[ 8 ].x, 1e-4 ) );
` };
}
export function outlineMat(thickness = 0.03, color = INK) {
  const key = thickness + '|' + color;
  if (_outlineMats.has(key)) return _outlineMats.get(key);
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color === INK ? SOFT_INK : color), side: THREE.BackSide });
  mat.visible = showLines(worldStyle);
  mat.userData.outline = { value: thickness };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uOutline = mat.userData.outline;
    const ink = inkLimit(shader);
    shader.vertexShader = ink.head + 'uniform float uOutline;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      ink.code + 'vec3 transformed = vec3( position ) + normalize( normal ) * uOutline * inkW;');
  };
  _outlineMats.set(key, mat);
  return mat;
}

const _smoothGeo = new WeakMap();
/**
 * Copy of a geometry whose normals are averaged across coincident vertices, so the inverted hull stays closed
 * on hard-edged shapes (boxes, low-poly flat shading). Cached per source geometry. Shares nothing with the source.
 */
export function outlineGeometry(geo) {
  let out = _smoothGeo.get(geo);
  if (out) return out;
  const pos = geo.getAttribute('position');
  let nor = geo.getAttribute('normal');
  if (!nor) { geo.computeVertexNormals(); nor = geo.getAttribute('normal'); }
  const sums = new Map();
  const keys = new Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const k = Math.round(pos.getX(i) * 2000) + '_' + Math.round(pos.getY(i) * 2000) + '_' + Math.round(pos.getZ(i) * 2000);
    keys[i] = k;
    let s = sums.get(k);
    if (!s) { s = [0, 0, 0]; sums.set(k, s); }
    s[0] += nor.getX(i); s[1] += nor.getY(i); s[2] += nor.getZ(i);
  }
  const arr = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const s = sums.get(keys[i]);
    const len = Math.hypot(s[0], s[1], s[2]) || 1;
    arr[i * 3] = s[0] / len; arr[i * 3 + 1] = s[1] / len; arr[i * 3 + 2] = s[2] / len;
  }
  out = new THREE.BufferGeometry();
  out.setAttribute('position', pos);
  out.setAttribute('normal', new THREE.BufferAttribute(arr, 3));
  if (geo.index) out.setIndex(geo.index);
  if (geo.boundingSphere) out.boundingSphere = geo.boundingSphere.clone();
  if (geo.boundingBox) out.boundingBox = geo.boundingBox.clone();
  _smoothGeo.set(geo, out);
  return out;
}

/**
 * Give a mesh an ink outline: adds a child Mesh (same transform) using the inverted-hull material.
 * Returns the outline mesh (userData.isOutline = true). Call once per mesh. `thickness` in the mesh's local units.
 */
export function addOutline(mesh, thickness = 0.03, color = INK) {
  const o = new THREE.Mesh(outlineGeometry(mesh.geometry), outlineMat(thickness, color));
  o.userData.isOutline = true;
  o.matrixAutoUpdate = false; // identity relative to the parent, never changes
  o.frustumCulled = mesh.frustumCulled;
  o.raycast = () => {};
  mesh.add(o);
  return o;
}
/**
 * Outline every Mesh under `root` (skips meshes with userData.noOutline, existing outlines, transparent and
 * glow materials, Points and Sprites). Thickness is divided by each mesh's world scale so lines stay even
 * across differently scaled parts (call it AFTER the hierarchy's scales are set).
 */
export function outlineTree(root, thickness = 0.03, color = INK) {
  const targets = [];
  const s = new THREE.Vector3();
  root.updateWorldMatrix(true, true);
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.isOutline || o.userData.noOutline) return;
    const m = o.material;
    if (!m || m.transparent || m.blending === THREE.AdditiveBlending) return;
    targets.push(o);
  });
  const rootScale = new THREE.Vector3();
  root.getWorldScale(rootScale);
  for (const o of targets) {
    o.getWorldScale(s);
    const k = (Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.z)) / 3 / (((Math.abs(rootScale.x) + Math.abs(rootScale.y) + Math.abs(rootScale.z)) / 3) || 1);
    addOutline(o, Math.round((thickness / (k || 1)) * 1000) / 1000, color);
  }
  return root;
}
/**
 * Outline for an InstancedMesh: a second InstancedMesh sharing the same instanceMatrix attribute.
 * Add the returned mesh to the same parent; keep `outline.count = inst.count` if you change the count.
 */
export function instancedOutline(inst, thickness = 0.04, color = INK) {
  const o = new THREE.InstancedMesh(outlineGeometry(inst.geometry), outlineMat(thickness, color), inst.instanceMatrix.count);
  o.instanceMatrix = inst.instanceMatrix;
  o.count = inst.count;
  o.frustumCulled = inst.frustumCulled;
  o.userData.isOutline = true;
  o.raycast = () => {};
  return o;
}

// -----------------------------------------------------------------------------
// Geometry helpers (no three addons allowed, so the essentials live here)
// -----------------------------------------------------------------------------
const _c = new THREE.Color();
/** Fill (or create) the 'color' vertex attribute with one colour. Returns geo. */
export function bakeColor(geo, color) {
  _c.set(color);
  const n = geo.getAttribute('position').count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = _c.r; arr[i * 3 + 1] = _c.g; arr[i * 3 + 2] = _c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
/**
 * Clone `geo`, transform it and bake a vertex colour: the building block for merged static props.
 * t = { x,y,z, rx,ry,rz, sx,sy,sz, s } (all optional; s = uniform scale).
 */
export function part(geo, color, t = {}) {
  const g = geo.clone();
  const us = t.s === undefined ? 1 : t.s;
  _p.set(t.x || 0, t.y || 0, t.z || 0);
  _e.set(t.rx || 0, t.ry || 0, t.rz || 0);
  _q.setFromEuler(_e);
  _s.set((t.sx === undefined ? 1 : t.sx) * us, (t.sy === undefined ? 1 : t.sy) * us, (t.sz === undefined ? 1 : t.sz) * us);
  _m.compose(_p, _q, _s);
  g.applyMatrix4(_m);
  if (color !== null && color !== undefined) bakeColor(g, color);
  return g;
}
/**
 * Merge geometries into one (position, normal, and uv / color when ANY input has them; missing uv = 0, missing
 * color = white). Output is non-indexed. Inputs are not modified. Use with toonMat(…, { vertexColors: true }).
 */
export function mergeGeometries(list) {
  const geos = list.map((g) => (g.index ? g.toNonIndexed() : g));
  let total = 0, hasUv = false, hasColor = false;
  for (const g of geos) {
    total += g.getAttribute('position').count;
    if (g.getAttribute('uv')) hasUv = true;
    if (g.getAttribute('color')) hasColor = true;
  }
  const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3);
  const uv = hasUv ? new Float32Array(total * 2) : null;
  const col = hasColor ? new Float32Array(total * 3).fill(1) : null;
  let o = 0;
  for (const g of geos) {
    const p = g.getAttribute('position'), n0 = g.getAttribute('normal');
    if (!n0) g.computeVertexNormals();
    const n = g.getAttribute('normal'), u = g.getAttribute('uv'), c = g.getAttribute('color');
    for (let i = 0; i < p.count; i++, o++) {
      pos[o * 3] = p.getX(i); pos[o * 3 + 1] = p.getY(i); pos[o * 3 + 2] = p.getZ(i);
      nor[o * 3] = n.getX(i); nor[o * 3 + 1] = n.getY(i); nor[o * 3 + 2] = n.getZ(i);
      if (uv && u) { uv[o * 2] = u.getX(i); uv[o * 2 + 1] = u.getY(i); }
      if (col && c) { col[o * 3] = c.getX(i); col[o * 3 + 1] = c.getY(i); col[o * 3 + 2] = c.getZ(i); }
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (uv) out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (col) out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.computeBoundingSphere();
  out.computeBoundingBox();
  return out;
}

// -----------------------------------------------------------------------------
// Canvas textures (faces, signs, decals, soft particles)
// -----------------------------------------------------------------------------
/**
 * Draw a texture with the 2D canvas API. draw(ctx, w, h). Returns a THREE.CanvasTexture (sRGB, mipmapped,
 * clamp). opts: { pixel: true -> nearest filtering, repeat: true -> RepeatWrapping }.
 */
export function canvasTexture(w, h, draw, opts = {}) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (opts.pixel) { tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false; }
  if (opts.repeat) { tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; }
  tex.needsUpdate = true;
  return tex;
}
let _softDot = null;
/** Shared soft round sprite texture (white radial falloff) for particles and glows. */
export function softDotTexture() {
  if (_softDot) return _softDot;
  _softDot = canvasTexture(64, 64, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  return _softDot;
}

/** Recursively dispose geometries / unique materials under a root when removing a one-off object. Shared (cached) materials are left alone. */
export function disposeTree(root) {
  root.traverse((o) => {
    if (o.geometry && !o.userData.sharedGeometry) o.geometry.dispose();
  });
}
