// =============================================================================
// Aglitica — wardrobe/paint.js
// Shows a look (look.js) on a body: the player's own heroes and the other players' figures (net/figure.js), which share
// their materials. So nothing shared is ever painted over: each dressed body gets its own recoloured pictures, made on the
// graphics card from the originals, and its meshes swap them in for the moment they are drawn. Taking a look off is
// letting go of those pictures. The outfit itself is never touched: only colours change, and small things are added.
// =============================================================================
import * as THREE from 'three';
import { G } from '../core.js';
import { HEROES } from '../data.js';
import { lookKey, PLACES, coloursOf, FACES, SKIN } from './look.js';
import { buildExtras } from './extras.js';
import { sew, shapeKey, makeRoom } from './shapes.js';
import { onRestored } from '../daylight/restored.js';

const INK = '#241f3d', MAX = 10;
/** The colours each outfit is made of. `at`: 1 only on what grows from the head, 0 only elsewhere, 2 everywhere. A null field stays as it is. */
const m = (id) => HEROES[id].model;
const ANCHORS = {
  sorrel: () => [['main', '#e8432e', 0], ['trim', '#ffc83a', 0], ['scarf', '#fff1d6', 0], ['legs', '#3a3a52', 0], ['shoes', '#6b3a2a', 0], ['hair', m('sorrel').hair.color, 1], [null, INK, 2], [null, '#ffc83a', 1], [null, '#e8432e', 1]],
  niv: () => [['main', '#f4fbff', 0], ['trim', '#5fb8f0', 0], ['legs', '#2a3f7a', 0], ['accent', '#ffd27a', 0], ['hair', m('niv').hair.color, 1], [null, INK, 2], [null, '#5fb8f0', 1], [null, '#2a3f7a', 1], [null, '#ffd27a', 1]],
  tock: () => [['main', '#8a5fe0', 0], ['trim', '#ffe95e', 0], ['accent', '#3fd0c0', 0], ['legs', '#4a3f6a', 0], ['shoes', '#3a3048', 0], ['hair', m('tock').hair.color, 1], [null, INK, 2], [null, '#ffe95e', 1], [null, '#3fd0c0', 1]],
  maren: () => [['main', '#4fae6a', 0], ['scarf', '#2f6f4a', 0], ['trim', '#f7e6c8', 0], ['accent', '#ff8fb0', 2], ['legs', '#7a5a3c', 0], ['shoes', '#5a3f2a', 0], ['hair', m('maren').hair.color, 1], [null, INK, 2], [null, '#4fae6a', 1]],
};
const HAIR = /HairBack|HAIR_0[12]/, EYES = /EyeIris/, CLOTH = /^costume$|Tops|Bottoms|Shoes|AccessoryNeck|HAIR_03/, BROW = /FaceBrow/;

// ---- the recolouring picture ------------------------------------------------------------------------------------------
const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
const FRAG = `
precision highp float; varying vec2 vUv; uniform sampler2D tMap, tMask; uniform float uWhole, uMasked; uniform int uN;
uniform vec3 uFrom[${MAX}], uTo[${MAX}]; uniform float uOn[${MAX}], uAt[${MAX}];
vec3 lab( vec3 c ) { vec3 q = pow( max( mat3( 0.4122214708, 0.2119034982, 0.0883024619, 0.5363325363, 0.6806995451, 0.2817188376, 0.0514459929, 0.1073969566, 0.6299787005 ) * c, 0.0 ), vec3( 1.0 / 3.0 ) );
  return mat3( 0.2104542553, 1.9779984951, 0.0259040371, 0.7936177850, -2.4285922050, 0.7827717662, -0.0040720468, 0.4505937099, -0.8086757660 ) * q; }
vec3 rgb( vec3 c ) { vec3 q = mat3( 1.0, 1.0, 1.0, 0.3963377774, -0.1055613458, -0.0894841775, 0.2158037573, -0.0638541728, -1.2914855480 ) * c; q = q * q * q;
  return mat3( 4.0767416621, -1.2684380046, -0.0041960863, -3.3077115913, 2.6097574011, -0.7034186147, 0.2309699292, -0.3413193965, 1.7076147010 ) * q; }
float tone( float L, float La ) { return L < La ? clamp( L / La, 0.0, 1.0 ) : clamp( ( 1.0 - L ) / max( 0.02, 1.0 - La ), 0.0, 1.0 ); }
void main() {
  vec4 px = texture2D( tMap, vUv ); vec3 p = lab( px.rgb );
  float head = 0.0;
  if ( uMasked > 0.5 ) { head = texture2D( tMask, vUv ).r; for ( int i = 0; i < 8; i ++ ) { float a = float( i ) * 0.7853982; head = max( head, texture2D( tMask, vUv + vec2( cos( a ), sin( a ) ) * 0.003 ).r ); } head = step( 0.5, head ); }
  float d[${MAX}]; float best = 9.0;
  for ( int i = 0; i < ${MAX}; i ++ ) { d[ i ] = 9.0; if ( i >= uN ) continue;
    if ( uWhole < 0.5 && uAt[ i ] < 1.5 && abs( uAt[ i ] - head ) > 0.5 ) continue;
    vec3 f = uFrom[ i ]; float k = tone( p.x, f.x ), dl = p.x - f.x; vec2 ab = f.yz * mix( k, 1.0, p.x < f.x ? 0.35 : 0.1 );
    d[ i ] = ( dl > 0.0 ? 0.30 : 0.16 ) * dl * dl + dot( p.yz - ab, p.yz - ab ); best = min( best, d[ i ] ); }
  vec3 sum = vec3( 0.0 ); float all = 0.0;
  for ( int i = 0; i < ${MAX}; i ++ ) { if ( i >= uN || d[ i ] > 8.0 ) continue;
    float w = exp( - ( d[ i ] - best ) / 0.0011 ); vec3 q = p;
    if ( uOn[ i ] > 0.5 ) { vec3 f = uFrom[ i ], t = uTo[ i ]; float k = tone( p.x, f.x );
      q.x = p.x < f.x ? t.x * k : 1.0 - ( 1.0 - t.x ) * k; q.yz = t.yz * mix( k, 1.0, p.x < f.x ? 0.3 : 0.0 ); }
    sum += q * w; all += w; }
  vec3 o = all > 0.0 ? sum / all : p; float sure = uWhole > 0.5 ? 1.0 : 1.0 - smoothstep( 0.12, 0.2, sqrt( best ) );
  gl_FragColor = vec4( clamp( rgb( mix( p, o, sure ) ), 0.0, 1.0 ), px.a );
}`;
let kit = null;
const _c = new THREE.Color();
/** OKLab of a hex colour (THREE.Color holds it in linear light). */
function lab(hex, out = new THREE.Vector3()) {
  const { r, g, b } = _c.set(hex), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), q = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return out.set(0.2104542553 * l + 0.793617785 * q - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * q + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * q - 0.808675766 * s);
}
function tools() {
  if (kit) return kit;
  const vecs = () => Array.from({ length: MAX }, () => new THREE.Vector3());
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false,
    uniforms: { tMap: { value: null }, tMask: { value: null }, uWhole: { value: 0 }, uMasked: { value: 0 }, uN: { value: 0 }, uFrom: { value: vecs() }, uTo: { value: vecs() }, uOn: { value: new Array(MAX).fill(0) }, uAt: { value: new Array(MAX).fill(0) } } });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false;
  const scene = new THREE.Scene(); scene.add(quad);
  onRestored(G.three.renderer, dyeAgain);
  return (kit = { mat, scene, cam: new THREE.Camera(), masks: new Map() });
}
/** Draw into `rt` without leaving a trace on the game's renderer. */
function draw(rt, scene, cam) {
  const r = G.three.renderer, old = r.getRenderTarget(), auto = r.autoClear, info = r.info.autoReset, sh = r.shadowMap.autoUpdate, need = r.shadowMap.needsUpdate, a = r.getClearAlpha(), col = r.getClearColor(new THREE.Color());
  try { r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = false; r.info.autoReset = false; r.autoClear = true; r.setClearColor(0, 0); r.setRenderTarget(rt); r.render(scene, cam); }
  finally { r.setRenderTarget(old); r.setClearColor(col, a); r.autoClear = auto; r.info.autoReset = info; r.shadowMap.autoUpdate = sh; r.shadowMap.needsUpdate = need; }
}
/** Where on the costume's picture the hair and hats are: the pieces that grow from the head. Drawn once per hero. */
function mask(sk) {
  const t = tools(); let rt = t.masks.get(sk.id); if (rt) return rt.texture;
  const e = sk.materials.costume; if (!e) return null;
  const mesh = e.mesh, g = mesh.geometry, bones = mesh.skeleton.bones, on = bones.map((b) => { for (let o = b; o; o = o.parent) if (o === sk.bones.head || /_C_Head$|^attach:head$/.test(o.name)) return 1; return 0; });      // by name too: a friend's figure has bones of its own
  const si = g.attributes.skinIndex, sw = g.attributes.skinWeight, a = new Float32Array(si.count);
  for (let i = 0; i < si.count; i++) for (let k = 0; k < 4; k++) if (on[si.getComponent(i, k)]) a[i] += sw.getComponent(i, k);
  if (g.index) {                                                                     // a braid starts at the head and hangs down the back: the whole piece counts
    const ix = g.index.array, up = new Uint32Array(a.length).map((_, i) => i), top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, best = new Float32Array(a.length);
    for (let i = 0; i < ix.length; i += 3) { const q = top(ix[i]); up[top(ix[i + 1])] = q; up[top(ix[i + 2])] = q; }
    for (let i = 0; i < a.length; i++) { const q = top(i); if (a[i] > best[q]) best[q] = a[i]; } for (let i = 0; i < a.length; i++) if (best[top(i)] > 0.9) a[i] = 1;
  }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', g.attributes.position); q.setAttribute('uv', g.attributes.uv); q.setAttribute('aHead', new THREE.BufferAttribute(a, 1)); if (g.index) q.setIndex(g.index);
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    vertexShader: 'attribute float aHead; varying float vH; void main() { vH = aHead; gl_Position = vec4( uv * 2.0 - 1.0, 0.0, 1.0 ); }', fragmentShader: 'varying float vH; void main() { gl_FragColor = vec4( vec3( step( 0.5, vH ) ), 1.0 ); }' });
  const s = new THREE.Scene(), o = new THREE.Mesh(q, mat); o.frustumCulled = false; s.add(o);
  rt = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: false }); draw(rt, s, t.cam); mat.dispose(); if (on.includes(1)) t.masks.set(sk.id, rt); return rt.texture;
}

/** One recoloured picture of `src` for this look, drawn into `rt` (made when missing). */
function recolour(sk, key, src, hue, rt, small) {
  const t = tools(), u = t.mat.uniforms, w = src.image.width, h = src.image.height, k = small ? Math.min(1, (key === 'costume' ? 1024 : 512) / Math.max(w, h)) : 1, W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k));
  if (rt && (rt.width !== W || rt.height !== H)) { rt.dispose(); rt = null; }
  if (!rt) {
    rt = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, colorSpace: THREE.SRGBColorSpace, wrapS: src.wrapS, wrapT: src.wrapT, anisotropy: 4 });
    rt.texture.name = key + ' (look)';
  }
  const list = HAIR.test(key) ? [['hair', HEROES[sk.id].model.hair.color, 2]] : EYES.test(key) ? [['eyes', HEROES[sk.id].model.eyes.color, 2]] : ANCHORS[sk.id]();
  list.forEach(([f, from, at], i) => { const to = (f && hue[f]) || null; lab(from, u.uFrom.value[i]); u.uOn.value[i] = to ? 1 : 0; u.uAt.value[i] = at; if (to) lab(to, u.uTo.value[i]); });
  u.uN.value = list.length; u.uWhole.value = HAIR.test(key) || EYES.test(key) ? 1 : 0; u.tMap.value = src; const mk = key === 'costume' ? mask(sk) : null; u.tMask.value = mk; u.uMasked.value = mk ? 1 : 0;
  draw(rt, t.scene, t.cam); u.tMap.value = null; return rt;
}

// ---- putting it on ------------------------------------------------------------------------------------------------------
const worn = new WeakMap();                     // skin -> { key, over: Map(material -> changes), rts, dyes: key -> how its picture was painted last, extras }
const dressed = new Set();                      // WeakRef(skin) of everybody in `worn`
/** Lost graphics came back: the masks and the dyed pictures are empty, so paint them into the same targets again. */
function dyeAgain() {
  for (const rt of kit.masks.values()) rt.dispose(); kit.masks.clear();
  for (const ref of dressed) { const sk = ref.deref(), w = sk && worn.get(sk); if (!w) { dressed.delete(ref); continue; } for (const k in w.rts) { const [src, hue, small] = w.dyes[k]; w.rts[k] = recolour(sk, k, src, hue, w.rts[k], small); } }
}
const FACTORS = ['color', 'shadeColorFactor', 'outlineColorFactor'];
const swap = (mat, o, back) => {
  if (o.map) { mat.map = back ? o.map0 : o.map; if (o.shade0) mat.shadeMultiplyTexture = back ? o.shade0 : o.map; }
  for (const f of FACTORS) if (o[f]) mat[f].copy(back ? o[f + '0'] : o[f]);
  mat.uniformsNeedUpdate = true;
};
function hook(mesh, sk) {
  if (mesh.userData.wardrobe) return; mesh.userData.wardrobe = true;
  const before = mesh.onBeforeRender, after = mesh.onAfterRender;
  mesh.onBeforeRender = function (r, s, c, g, mat, group) { before.call(this, r, s, c, g, mat, group); const w = worn.get(sk), o = w && w.over.get(mat); if (o) swap(mat, o, false); };
  mesh.onAfterRender = function (r, s, c, g, mat, group) { const w = worn.get(sk), o = w && w.over.get(mat); if (o) swap(mat, o, true); after.call(this, r, s, c, g, mat, group); };
}
/** The colours this hero comes with, for a shape whose colour the look leaves alone. */
const ownColours = (id) => { const out = { hair: m(id).hair }; for (const [f, c] of ANCHORS[id]()) if (f && f !== 'hair') out[f] = c; out.shoes = out.shoes || '#3a3048'; out.scarf = out.scarf || out.legs; return out; };
const mix = (a, b, t) => new THREE.Color(a).lerp(_c.set(b), t);

// A multiplayer clone can inherit the source player's current geometry.
// Always reshape from the original, never mutate a shared position buffer.
const baseFaces = new WeakMap();
function fitFace(sk, w, jaw) {
  if (w.jaw === jaw && w.faceParts) return;
  if (!w.faceParts) {
    w.faceParts = [];
    sk.group.traverse(mesh => {
      if (!mesh.isSkinnedMesh || ![].concat(mesh.material).some(m => /Face_00_SKIN/.test(m.name))) return;
      const base = baseFaces.get(mesh.geometry) || mesh.geometry;
      w.faceParts.push({ mesh, base });
    });
  }
  w.jaw = jaw;
  for (const part of w.faceParts) {
    const { mesh, base } = part;
    mesh.geometry = base;
    part.own?.dispose();
    part.own = null;
    if (!jaw || jaw === 'oval') continue;
    const [width, cheeks, chin] = FACES[jaw];
    const g = part.own = base.clone();
    baseFaces.set(g, base);
    const pos = g.attributes.position;
    g.computeBoundingBox();
    const low = g.boundingBox.min.y, span = g.boundingBox.max.y - low;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i), t = (y - low) / span;
      if (t >= .48) continue;
      const lower = 1 - THREE.MathUtils.smoothstep(t, .06, .32);
      const cheek = (1 - lower) * (1 - THREE.MathUtils.smoothstep(t, .27, .48));
      pos.setX(i, pos.getX(i) * (1 + width * lower + cheeks * cheek));
      pos.setY(i, y - chin * span * lower);
    }
    g.computeBoundingBox(); g.computeBoundingSphere();
    mesh.geometry = g;
  }
}

/** Dress this body (a skin from anime/vrmhero.js or a copy of one) in `look`; {} or null gives the hero's own back. */
export function wearLook(sk, look, { small = false } = {}) {
  if (!sk || !sk.materials || !sk.group) return false;
  const key = lookKey(look);
  let w = worn.get(sk);
  if (w ? w.key === key : !key && !sk.copy) return true;
  // Body sliders affect the rig directly. Reuse its cloth and hair textures.
  sk.stature = (look?.stature || 100) / 100;
  sk.build = (look?.build || 100) / 100;
  sk.chestSize = (look?.chest || 100) / 100;
  const materials = key.replace(/(?:stature|build|chest):\d+;/g,'');
  if (w && w.materials === materials) { w.key = key; return true; }
  look = look || {};
  if (!w) { w = { key: '', over: new Map(), rts: {}, dyes: {}, extras: null, exKey: '', shapes: null, shKey: '' }; worn.set(sk, w); dressed.add(new WeakRef(sk)); }
  if (sk.copy && !sk.roomy) { sk.roomy = true; makeRoom(sk, []); }
  fitFace(sk, w, look.jaw);
  w.materials = materials;
  w.key = key; w.over.clear(); const hue = coloursOf(look);
  const list = ANCHORS[sk.id] ? ANCHORS[sk.id]() : [], cloth = list.some(([f]) => f && hue[f]), used = new Set();
  for (const k of Object.keys(sk.materials)) {
    if (look.skin && /(?:Face|Body)_00_SKIN/.test(k)) {
      const tint = new THREE.Color(SKIN[look.skin]);
      // The base map includes warm skin, lips and blush. Compensate for its tint.
      tint.g *= 1.29; tint.b *= 1.54;
      for (const mat of sk.materials[k].mats) {
        const o = {};
        for (const f of ['color', 'shadeColorFactor']) if (mat[f]) {
          o[f + '0'] = mat[f].clone();
          o[f] = mat[f].clone().multiply(tint);
        }
        w.over.set(mat, o);
      }
      continue;
    }
    const hair = HAIR.test(k), eyes = EYES.test(k), brow = BROW.test(k);
    if (!(hair || brow ? hue.hair : eyes ? hue.eyes : CLOTH.test(k) && cloth)) continue;
    const mats = sk.materials[k].mats, first = mats.find((q) => q.map && q.visible !== false); if (!first && !brow) continue;
    const src = first && first.map; if (!brow && !(src && src.image)) continue;
    if (!brow) {
      const previous = w.dyes[k];
      const changed = !previous || previous[0] !== src || previous[2] !== small ||
        (hair || eyes ? previous[1][hair ? 'hair' : 'eyes'] !== hue[hair ? 'hair' : 'eyes']
          : ANCHORS[sk.id]().some(([field]) => field && previous[1][field] !== hue[field]));
      if (changed) {
        w.rts[k] = recolour(sk, k, src, hue, w.rts[k], small);
        w.dyes[k] = [src, hue, small];
      }
      used.add(k);
    }
    for (const mat of mats) {
      const o = {};
      if (!brow && mat.map === src) { o.map = w.rts[k].texture; o.map0 = mat.map; if (mat.shadeMultiplyTexture === src) o.shade0 = src; }
      if (hair || brow) {
        const c = hue.hair, set = (f, v) => { if (mat[f]) { o[f] = v; o[f + '0'] = mat[f].clone(); } };
        if (brow) { set('color', mix(c, INK, 0.45)); set('shadeColorFactor', mix(c, INK, 0.45)); }
        else { set('shadeColorFactor', mix(mix(c, INK, 0.3), '#ffffff', 0.4)); if (mat.isOutline) set('outlineColorFactor', mix(c, INK, 0.72)); }
      }
      w.over.set(mat, o);
    }
  }
  for (const k in w.rts) if (!used.has(k)) { w.rts[k].dispose(); delete w.rts[k]; delete w.dyes[k]; }
  sk.group.traverse((o) => { if (o.isMesh && [].concat(o.material).some((q) => w.over.has(q))) hook(o, sk); });
  const ex = PLACES.map((p) => look[p] || '').join() + (look.bits || '');
  if (ex !== w.exKey) { if (w.extras) w.extras.dispose(); w.exKey = ex; w.extras = PLACES.some((p) => look[p]) ? buildExtras(sk, look) : null; }
  const sh = shapeKey(look); if (sh.replace(/,/g, '') !== w.shKey) { if (w.shapes) w.shapes.dispose(); w.shapes = null; w.shKey = sh.replace(/,/g, ''); if (w.shKey) w.shapes = sew(sk, look, ownColours(sk.id)); }
  return true;
}
/** Let go of everything a body was given, before the body itself goes. */
export function unwear(sk) { const w = sk && worn.get(sk); if (!w) return; fitFace(sk, w, null); sk.stature = sk.build = sk.chestSize = 1; for (const k in w.rts) w.rts[k].dispose(); if (w.extras) w.extras.dispose(); if (w.shapes) w.shapes.dispose(); worn.delete(sk); }
export const wornKey = (sk) => { const w = sk && worn.get(sk); return w ? w.key : ''; };
