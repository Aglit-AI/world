// =============================================================================
// Aglitica — wardrobe/paint.js
// Puts a hero look (creator/doc.js: colour fields are PALETTE names) on a hero's live body, and takes it off again.
// Only each material's main picture is recoloured; Looks works out shade, sheen and outlines from it (TEAMS.md), so
// every change ends with 'hero:dressed'. The stock-and-costume picture is kept before the first change, so a preview
// can always be taken back exactly.
// =============================================================================
import { emit } from '../core.js';
import { HEROES } from '../data.js';
import { PALETTE } from '../creator/objects.js';
import { getSkin } from '../anime/vrmhero.js';

/** Which body materials each look field recolours. Fields without a material here (trim, accent, cut) are kept in the look only. */
export const SLOTS = Object.freeze({
  hair: /HairBack|_HAIR_0/,
  eyes: /EyeIris/,
  main: /Tops/,
  legs: /Bottoms/,
  shoes: /Shoes/,
  scarf: /AccessoryNeck/,
});
const ANY = new RegExp(Object.values(SLOTS).map((r) => r.source).join('|'));

const hex = (h) => { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((c, i) => Math.round(c + (y[i] - c) * t).toString(16).padStart(2, '0')).join(''); };
/** [dark, mid, light] for one PALETTE name: the colour itself in the middle, a cool deep shade below, a soft light above. */
export function ramp(name) { const c = PALETTE[name]; if (!c) return null; return [mix(c, '#241f3d', 0.6), c, mix(c, '#ffffff', 0.5)]; }

const kept = new WeakMap();           // skin -> { materialKey: ImageData } as it was before the wardrobe touched it
function keep(sk) {
  let k = kept.get(sk); if (k) return k; k = {};
  sk.tint(ANY, ['#000000', '#000000', '#000000'], 0);         // amount 0 changes nothing but makes each picture editable
  for (const key of Object.keys(sk.materials)) {
    const c = sk.materials[key].canvas; if (!c || !ANY.test(key)) continue;
    k[key] = c.ctx.getImageData(0, 0, c.w, c.h);
  }
  kept.set(sk, k); return k;
}
function restore(sk) {
  const k = kept.get(sk); if (!k) return;
  for (const key of Object.keys(k)) { const c = sk.materials[key] && sk.materials[key].canvas; if (c) { c.ctx.putImageData(k[key], 0, 0); c.commit(); } }
}

/** Dress the shown hero in `look` (null or {} = the hero's own clothes). Returns false when the body is not loaded. */
export function paint(heroId, look) {
  const sk = getSkin(heroId); if (!sk || !sk.tint || !sk.materials) return false;
  keep(sk); restore(sk);
  for (const field of Object.keys(SLOTS)) {
    const r = look && look[field] ? ramp(look[field]) : null; if (!r) continue;
    sk.tint(SLOTS[field], r, field === 'eyes' ? 0.9 : 0.92);
  }
  try { dressCostume(sk, look); } catch (err) { console.warn('[wardrobe] costume colours skipped', err); }
  emit('hero:dressed', { hero: heroId, id: heroId });
  return true;
}

// ---- the costume picture -----------------------------------------------------------------------------------------------
// Looks paints each hero's outfit, braid and swept-back hair into one costume picture. It does not say which pixel is hair or
// coat, so every pixel is sorted once: by the body part its piece hangs from (so a brown braid and brown boots stay apart) and
// then by the nearest of the hero's own outfit colours. A look then only moves those pixels along a new [dark, mid, light].
const PART = { head: 1, neck: 1, leftEye: 1, rightEye: 1, hips: 2, spine: 2, chest: 2, upperChest: 2, leftUpperLeg: 4, rightUpperLeg: 4, leftLowerLeg: 4, rightLowerLeg: 4, leftFoot: 5, rightFoot: 5, leftToes: 5, rightToes: 5 };
const partOf = (name) => PART[name] || (/Shoulder|Arm|Hand|Thumb|Index|Middle|Ring|Little/.test(name) ? 3 : 2);
/** Outfit colours that may sit on each part (1 head, 2 body, 3 arms, 4 legs, 5 feet); a hanging piece (braid, cape, skirt) may be any. */
const ON = { 1: ['hair', 'accent', 'trim', 'top', 'scarf', 'cape', 'inner'], 2: ['top', 'trim', 'accent', 'bottom', 'scarf', 'cape', 'inner', 'gloves'], 3: ['top', 'trim', 'accent', 'gloves', 'bottom', 'cape', 'inner'], 4: ['bottom', 'boots', 'trim', 'accent', 'top'], 5: ['boots', 'trim', 'accent', 'bottom'] };
/** Which look field moves which outfit colour. The cape follows the coat; gloves and inner are only listed so their pixels are not taken by another. */
const FIELD = { hair: 'hair', top: 'main', cape: 'main', trim: 'trim', bottom: 'legs', boots: 'shoes', accent: 'accent', scarf: 'scarf' };
const NEAR = 48;                                                   // furthest a pixel may be from an outfit colour and still be it

function atlas(sk) {
  const e = sk.materials.costume, tex = e && e.mats && e.mats[0] && e.mats[0].map; if (!tex || !tex.image) return null;
  let cv = tex.image;
  if (!cv.getContext) { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); tex.image = c; cv = c; }
  return { e, tex, cv, ctx: cv.getContext('2d', { willReadFrequently: true }) };
}
function sources(id) {
  const m = HEROES[id] && HEROES[id].model; if (!m) return [];
  const o = m.outfit || {}, out = [];
  const add = (key, c) => { if (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)) out.push({ key, d: hex(mix(c, '#1a1426', 0.62)), mid: hex(c), l: hex(mix(c, '#ffffff', 0.62)) }); };
  add('hair', m.hair && m.hair.color); add('top', o.top); add('trim', o.trim); add('bottom', o.bottom); add('boots', o.boots); add('accent', o.accent); add('gloves', o.gloves);
  if (o.cape) { add('cape', o.cape.color); add('inner', o.cape.inner); }
  if (o.scarf) add('scarf', o.scarf.color);
  return out;
}
/** Squared distance from pixel p to the segment a-b, and where along it (0..1). */
function seg(p, a, b) {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2] || 1;
  let t = ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / L; t = t < 0 ? 0 : t > 1 ? 1 : t;
  const x = a[0] + ab[0] * t - p[0], y = a[1] + ab[1] * t - p[1], z = a[2] + ab[2] * t - p[2];
  return [x * x + y * y + z * z, t];
}
/** Once per body: for each costume pixel, which outfit colour it is (255 = none) and how far from dark to light (0..255). */
function sortCostume(sk, A, data) {
  const mesh = A.e.mesh, g = mesh.geometry, uv = g.attributes.uv, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
  const I = g.index ? g.index.array : null, n = I ? I.length : g.attributes.position.count;
  const named = new Map(); for (const k in sk.bones) named.set(sk.bones[k], k);
  const partCache = new Map();
  const part = (b) => { let r = partCache.get(b); if (r === undefined) { let o = b; while (o && !named.has(o)) o = o.parent; r = (o ? partOf(named.get(o)) : 2) | (named.has(b) ? 0 : 8); partCache.set(b, r); } return r; };
  const W = A.cv.width, H = A.cv.height, mk = document.createElement('canvas'); mk.width = W; mk.height = H;
  const c = mk.getContext('2d', { willReadFrequently: true }), paths = new Map(), flip = A.tex.flipY;
  for (let i = 0; i < n; i += 3) {
    const v0 = I ? I[i] : i; let best = 0, bi = 0;
    for (let j = 0; j < 4; j++) { const w = sw.getComponent(v0, j); if (w > best) { best = w; bi = si.getComponent(v0, j); } }
    const p = part(mesh.skeleton.bones[bi]); let P = paths.get(p); if (!P) { P = new Path2D(); paths.set(p, P); }
    for (let k = 0; k < 3; k++) { const v = I ? I[i + k] : i + k, x = uv.getX(v) * W, y = (flip ? 1 - uv.getY(v) : uv.getY(v)) * H; if (k) P.lineTo(x, y); else P.moveTo(x, y); }
    P.closePath();
  }
  for (const [p, P] of paths) { c.fillStyle = 'rgb(' + p * 16 + ',0,0)'; c.fill(P); }
  const mask = c.getImageData(0, 0, W, H).data, src = sources(sk.id), which = new Uint8Array(W * H).fill(255), dark = new Uint8Array(W * H), px = [0, 0, 0];
  const allow = {};
  for (let p = 1; p < 16; p++) { const keys = p & 8 ? null : ON[p & 7]; allow[p] = keys === undefined ? [] : src.map((s, i) => (!keys || keys.includes(s.key) ? i : -1)).filter((i) => i >= 0); }
  for (let q = 0, j = 0; q < which.length; q++, j += 4) {
    const p = Math.round(mask[j] / 16); if (!p || !allow[p] || data[j + 3] < 8) continue;
    px[0] = data[j]; px[1] = data[j + 1]; px[2] = data[j + 2]; let bd = NEAR * NEAR, bs = -1, bt = 0;
    for (const s of allow[p]) {
      const S = src[s], a = seg(px, S.d, S.mid), b = seg(px, S.mid, S.l);
      if (a[0] < bd) { bd = a[0]; bs = s; bt = a[1] * 0.5; }
      if (b[0] < bd) { bd = b[0]; bs = s; bt = 0.5 + b[1] * 0.5; }
    }
    if (bs >= 0 && FIELD[src[bs].key]) { which[q] = bs; dark[q] = Math.round(bt * 255); }
  }
  return { src, which, dark };
}
const costumeKept = new WeakMap();   // skin -> { A, data (as Looks painted it), sort }
function dressCostume(sk, look) {
  let K = costumeKept.get(sk);
  if (!K) {
    const A = atlas(sk); if (!A) return;
    const data = A.ctx.getImageData(0, 0, A.cv.width, A.cv.height);
    K = { A, data, sort: null }; costumeKept.set(sk, K);
  }
  const { A, data } = K, has = look && Object.values(FIELD).some((f) => look[f]);
  if (!has) { A.ctx.putImageData(data, 0, 0); A.tex.needsUpdate = true; return; }
  if (!K.sort) K.sort = sortCostume(sk, A, data.data);
  const sort = K.sort, out = new ImageData(new Uint8ClampedArray(data.data), data.width, data.height), d = out.data;
  const to = sort.src.map((s) => { const f = FIELD[s.key], r = f && look[f] ? ramp(look[f]) : null; return r ? r.map(hex) : null; });
  for (let q = 0, j = 0; q < sort.which.length; q++, j += 4) {
    const s = sort.which[q]; if (s === 255) continue; const R = to[s]; if (!R) continue;
    const t = sort.dark[q] / 255, lo = t < 0.5, a = lo ? R[0] : R[1], b = lo ? R[1] : R[2], k = lo ? t * 2 : (t - 0.5) * 2;
    d[j] = a[0] + (b[0] - a[0]) * k; d[j + 1] = a[1] + (b[1] - a[1]) * k; d[j + 2] = a[2] + (b[2] - a[2]) * k;
  }
  A.ctx.putImageData(out, 0, 0); A.tex.needsUpdate = true;
}
