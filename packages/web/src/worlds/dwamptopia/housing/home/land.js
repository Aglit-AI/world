// =============================================================================
// World — home/land.js
// Everything Lamplea's land looks like: the shaped ground and its painted textures, the lawn, ponds, brooks, waterfalls with foam and mist,
// rocks on tall banks, the wild growth and the Tending Post. Reads plot.js, never changes it. Untouched land looks exactly like the island's own.
// =============================================================================
import * as THREE from 'three';
import * as P from '../../../../characters/look/palette.js';
import { LOOK, LAWN_HOME, GRASS_DENSITY, terrainMat, waterMat, slotMat, pairMat, unifyModel, addInk } from '../../../../characters/look/cohesion.js';
import { CLIFFS } from '../../../../rendering/environment/ground.js';
import { texture, model } from '../../../../rendering/environment/kit.js';
import { G, HOME_LOT, biomeWeights, heightAt } from '../../../../core.js';
import { W, D, VX, VZ, NC, WATER, PAINT, SURFACE_DROP } from './plot.js';
import { KitSet, LOT_SPHERE, kitHas } from './kitset.js';
import { onRestored } from '../../../../rendering/daylight/restored.js';

const X0 = HOME_LOT.x0, Z0 = HOME_LOT.z0, S = 72, TN = S + 1, F = (n) => { const s = String(+(+n).toFixed(5)); return /[.e]/.test(s) ? s : s + '.0'; };
export const group = new THREE.Group(); group.name = 'homestead';
export let ground = null;
let plot = null, main = null, stage = null, renderer = null, mesh = null, live = false;
let HT = null, MK = null, CE = null, bakeMats = null, bakeWait = 0, bakeDue = false, waterGroup = null, falls = null, mist = null, clock = { value: 0 }, wildSets = [], rocks = null, lampMat = null, sortT = 0;
export const stats = { bakes: 0, bakeMs: 0, updateMs: 0 };
/** Soft contact shade and lamplight on the lot's ground: HOMES fills these lists, then calls repaint(). Entries { x, z, r, s } or boxes { x, z, hx, hz, ry, r, s } in world metres. */
export const contacts = { things: [], glows: [], bare: [] };     // bare: spots without grass, e.g. under a rug

const pal = (pair) => pair.map((c) => `vec3(${P.lin(c).map(F).join(',')})`);
const [CL, CS] = pal(CLIFFS.meadow[0]), [PL, PS] = pal(P.slotPair('path', 'meadow')), [SL, SS] = pal(P.slotPair('sand', 'meadow')), [KL, KS] = pal(P.VILLAGE.stone), [ML, MS] = pal(['#a9785a', '#644457']), [WL, WS] = pal(['#b98a63', '#74505f']);

// ---------- the painted ground ----------
const VERT = 'varying vec2 vP; uniform vec4 uGR; void main(){ vP = uGR.xy + uv*uGR.zw; gl_Position = vec4(position.xy, 0., 1.); }';
const FRAG = /* glsl */`
precision highp float; precision highp sampler2D; varying vec2 vP;
uniform highp sampler2D uHT; uniform sampler2D uMK, uCE, uML, uMS, uMN; uniform vec4 uGR, uMR;
${P.GLSL.noise}
float tri(vec2 q){ vec2 f = clamp(q, vec2(0.), vec2(${F(S - 0.001)})); ivec2 i = ivec2(f); vec2 u = f - vec2(i);
  float b = texelFetch(uHT, i + ivec2(1, 0), 0).r, c = texelFetch(uHT, i + ivec2(0, 1), 0).r;
  if (u.x + u.y <= 1.) { float a = texelFetch(uHT, i, 0).r; return a + (b - a)*u.x + (c - a)*u.y; }
  float d = texelFetch(uHT, i + ivec2(1), 0).r; return d + (c - d)*(1. - u.x) + (b - d)*(1. - u.y); }
vec4 cellAt(ivec2 i){ if (i.x < 0 || i.y < 0 || i.x >= ${W} || i.y >= ${D}) return vec4(0.); return texelFetch(uCE, i, 0); }
// stones: xy = distance to the nearest and to its border, z = id
vec3 stones(vec2 p){ vec2 n = floor(p), f = fract(p); float d1 = 9., d2 = 9., id = 0.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j), o = vec2(lkHash(n + g + 1.7), lkHash(n + g + 9.2))*.62 + .19, r = g + o - f; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; id = lkHash(n + g + 4.4); } else if (d < d2) d2 = d; } return vec3(sqrt(d1), sqrt(d2) - sqrt(d1), id); }
void main(){
  vec2 mu = (vP - uMR.xy)/uMR.zw, q = vP - uGR.xy; vec2 mw = (vP + (vec2(lkNoise(vP*1.3), lkNoise(vP*1.3 + 31.7)) - .5)*.8 + (lkNoise(vP*4.1) - .5)*.18 - uMR.xy)/uMR.zw;     // the same ragged borders lkGround gives the island
  vec4 ml = texture2D(uML, mw), ms = texture2D(uMS, mw), mn = texture2D(uMN, mu);
  float edge = min(min(q.x, ${F(W)} - q.x), min(q.y, ${F(D)} - q.y)), fade = smoothstep(.05, .75, edge), h = tri(q), was = texture2D(uMK, (q + .5)/${F(TN)}).r, k = smoothstep(.05, .6, was)*step(0., edge);
  vec3 n0 = vec3(mn.x, sqrt(max(0., 1. - mn.x*mn.x - mn.y*mn.y)), mn.y), nf = normalize(vec3(tri(q - vec2(.5, 0.)) - tri(q + vec2(.5, 0.)), 1., tri(q - vec2(0., .5)) - tri(q + vec2(0., .5)))), n = normalize(mix(n0, nf, k));
#if OUT == 2
  gl_FragColor = vec4(n.x, n.z, mn.b, h); return;
#endif
  vec3 L = ml.rgb, C = ms.rgb; float gr = ms.a, rag = (lkNoise(vP*.9) - .5)*.7 + (lkNoise(vP*2.7) - .5)*.35;
  // banks: the same warm rock as the island's cliffs, with a fringe of turf that hangs over the lip
  float ck = (1. - smoothstep(.765, .815, n.y + rag*.07))*k; L = mix(L, ${CL}, ck); C = mix(C, ${CS}, ck); gr *= 1. - ck;
  // what players painted: ragged borders, never on a face
  vec2 j = (vec2(lkNoise(vP*1.9), lkNoise(vP*1.9 + 31.7)) - .5)*.75; vec4 ce = cellAt(ivec2(floor(q + j))); int id = int(ce.r*255. + .5); float flat_ = (1. - ck)*fade;
  if (id > 0) { vec3 a = ${PL}, b = ${PS};
    if (id == 1) { a *= 1. + .10*smoothstep(.45, .75, lkNoise(vP*.5 + 5.)); }
    else if (id == 2) { vec3 s = stones(vP*2.6); float in_ = smoothstep(.10, .17, s.y)*step(.18, s.z); a = mix(a*.90, mix(${KL}, ${SL}, s.z*.7)*(.94 + .16*s.z), in_); b = mix(b*.88, mix(${KS}, ${SS}, s.z*.7), in_); }
    else if (id == 3) { vec3 s = stones(vP*.98 + .3); float in_ = smoothstep(.09, .125, s.y + (lkNoise(vP*5.) - .5)*.05); vec3 g = L, gs = C; a = mix(g*.86, ${KL}*(.93 + .20*s.z), in_); b = mix(gs*.84, ${KS}*(.93 + .14*s.z), in_); }
    else if (id == 4) { float r = vP.y/.5, i = floor(r), f = fract(r), x = vP.x/2.6 + lkHash(vec2(i, 3.))*7., e = min(min(f, 1. - f)*.5, min(fract(x), 1. - fract(x))*2.6), t = lkHash(vec2(i, floor(x))); a = ${WL}*(.88 + .22*t)*(1. - .07*step(.6, lkNoise(vec2(vP.x*.8, r*4. + t*9.)))); b = ${WS}*(.90 + .16*t); float gap = 1. - smoothstep(.025, .085, e); a = mix(a, b*.55, gap); b *= 1. - .45*gap; }
    else { float s = abs(fract(vP.y/.9 + (lkNoise(vP*vec2(.5, .2)) - .5)*.10) - .5)*2.; a = mix(${MS}*1.05, ${ML}*(1. + .12*lkNoise(vP*3.)), smoothstep(.25, .62, s)); b = mix(${MS}*.62, ${MS}*.92, smoothstep(.25, .62, s)); }
    L = mix(L, a, flat_); C = mix(C, b, flat_); gr *= 1. - flat_; }
  // sandy beds and a damp rim round the water
  ivec2 c0 = ivec2(floor(q)); float dw = 9.; for (int b = -1; b <= 1; b++) for (int a = -1; a <= 1; a++) { ivec2 c = c0 + ivec2(a, b); if (cellAt(c).g < .5) continue; vec2 lo = vec2(c), e = max(max(lo - q, q - lo - 1.), 0.); dw = min(dw, length(e)); }
  float wk = (1. - smoothstep(.16, .42, dw + rag*.45))*fade*(1. - ck*.75), damp = 1. - smoothstep(.0, .22, dw + rag*.3); L = mix(L, ${SL}*mix(1., .86, damp), wk); C = mix(C, ${SS}*mix(1., .90, damp), wk); gr *= 1. - (1. - smoothstep(.10, .55, dw + rag*.4))*fade;
  if (ce.b > .5) { L = mix(L, ${PL}, flat_); C = mix(C, ${PS}, flat_); gr *= 1. - flat_; }
#if OUT == 0
  gl_FragColor = vec4(L, ml.a);
#else
  gl_FragColor = vec4(C, clamp(gr, 0., 1.));
#endif
}`;

const quad = new THREE.BufferGeometry(); quad.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); quad.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
const cam = new THREE.Camera(), scn = new THREE.Scene();
function run(target, m) { const old = renderer.getRenderTarget(), ac = renderer.autoClear; renderer.autoClear = false; m.frustumCulled = false; scn.add(m); renderer.setRenderTarget(target); renderer.render(scn, cam); renderer.setRenderTarget(old); renderer.autoClear = ac; scn.remove(m); }
/** Paint soft spots into one channel of a target: contact shade (lit.a) or lamplight (normal.b). */
function splat(list, target, glow) {
  if (!list.length) return; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const A = new Float32Array(list.length * 4), B = new Float32Array(list.length * 4);
  list.forEach((q, i) => { A.set([q.x, q.z, q.hx || 0, q.hz || 0], i * 4); B.set([q.r, q.s ?? 1, Math.cos(q.ry || 0), Math.sin(q.ry || 0)], i * 4); }); g.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = list.length;
  const Z = THREE.ZeroFactor, O = THREE.OneFactor, m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, ...(glow ? { blendSrc: O, blendDst: O, blendSrcAlpha: O, blendDstAlpha: O } : { blendSrc: Z, blendDst: O, blendSrcAlpha: Z, blendDstAlpha: THREE.OneMinusSrcAlphaFactor }), uniforms: { uGR: { value: ground.rect } },
    vertexShader: 'attribute vec4 aA, aB; uniform vec4 uGR; varying vec2 vL; varying vec4 vA; varying vec2 vB; void main(){ vec2 e = aA.zw + aB.x; vL = position.xy*e; vA = aA; vB = aB.xy; vec2 w = aA.xy + vec2(vL.x*aB.z + vL.y*aB.w, -vL.x*aB.w + vL.y*aB.z); gl_Position = vec4((w - uGR.xy)/uGR.zw*2. - 1., 0., 1.); }',
    fragmentShader: `varying vec2 vL; varying vec4 vA; varying vec2 vB; void main(){ vec2 q = max(abs(vL) - vA.zw, 0.); float d = clamp(1. - length(q)/vB.x, 0., 1.); float k = vB.y*d*d*(3. - 2.*d); gl_FragColor = ${glow ? 'vec4(0., 0., k, 0.)' : 'vec4(0., 0., 0., k)'}; }` });
  run(target, new THREE.Mesh(g, m)); m.dispose(); g.dispose();
}
function bake() {
  const t = performance.now(); if (!bakeMats) bakeMats = [0, 1, 2].map((i) => new THREE.Mesh(quad, new THREE.ShaderMaterial({ defines: { OUT: i }, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false, fog: false, toneMapped: false, uniforms: { uGR: { value: ground.rect }, uMR: { value: main.rect }, uHT: { value: HT }, uMK: { value: MK }, uCE: { value: CE }, uML: main.uniforms.uGL, uMS: main.uniforms.uGS, uMN: main.uniforms.uGN } })));
  for (let i = 0; i < 3; i++) run(ground.targets[i], bakeMats[i]); splat(wildContacts.concat(contacts.things), ground.targets[0], false); splat(contacts.glows, ground.targets[2], true); splat(contacts.bare, ground.targets[1], false); stats.bakes++; stats.bakeMs = performance.now() - t; bakeDue = false; bakeWait = 0.1;
}
/** Ask for a new bake (at most ten a second; the last request always counts). */
export function repaint() { bakeDue = true; }

function makeGround() {
  const T = (d, w, h, f, t, filt) => { const x = new THREE.DataTexture(d, w, h, f, t); x.magFilter = x.minFilter = filt; x.unpackAlignment = 1; x.needsUpdate = true; return x; };
  HT = T(new Float32Array(TN * TN), TN, TN, THREE.RedFormat, THREE.FloatType, THREE.NearestFilter); HT.internalFormat = 'R32F'; MK = T(new Uint8Array(TN * TN), TN, TN, THREE.RedFormat, THREE.UnsignedByteType, THREE.LinearFilter); CE = T(new Uint8Array(S * S * 4), S, S, THREE.RGBAFormat, THREE.UnsignedByteType, THREE.NearestFilter);
  const RES = stage.getLook().stats.tier === 'low' ? 512 : 1024, rt = (srgb) => { const t = new THREE.WebGLRenderTarget(RES, RES, { type: srgb ? THREE.UnsignedByteType : THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: srgb, minFilter: srgb ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, magFilter: THREE.LinearFilter, anisotropy: srgb ? 8 : 1 }); if (srgb) { t.texture.colorSpace = THREE.SRGBColorSpace; t.texture.internalFormat = 'SRGB8_ALPHA8'; } return t; };
  // grass tips and density, from the same region weights as the island's ground
  const M = 9, tl = new Uint8Array(M * M * 4), ts = new Uint8Array(M * M * 4), w = new Float64Array(P.REGION_IDS.length), tips = P.REGION_IDS.map((id) => P.slotPair('grassTip', id).map(P.lin));
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { biomeWeights(X0 + S * (i + 0.5) / M, Z0 + S * (j + 0.5) / M, w); const e = (j * M + i) * 4, a = [0, 0, 0], b = [0, 0, 0]; let den = 0; P.REGION_IDS.forEach((id, r) => { den += w[r] * GRASS_DENSITY[id]; for (let k = 0; k < 3; k++) { a[k] += w[r] * tips[r][0][k]; b[k] += w[r] * tips[r][1][k]; } }); for (let k = 0; k < 3; k++) { tl[e + k] = Math.round(P.toSRGB(a[k]) * 255); ts[e + k] = Math.round(P.toSRGB(b[k]) * 255); } tl[e + 3] = Math.min(255, den * 255); ts[e + 3] = 255; }
  const TL = T(tl, M, M, THREE.RGBAFormat, THREE.UnsignedByteType, THREE.LinearFilter), TS = T(ts, M, M, THREE.RGBAFormat, THREE.UnsignedByteType, THREE.LinearFilter); TL.colorSpace = TS.colorSpace = THREE.SRGBColorSpace;
  const targets = [rt(true), rt(true), rt(false)], rect = new THREE.Vector4(X0, Z0, S, S);
  ground = { targets, rect, uniforms: { uGL: { value: targets[0].texture }, uGS: { value: targets[1].texture }, uGN: { value: targets[2].texture }, uTL: { value: TL }, uTS: { value: TS }, uGR: { value: rect }, uHT: { value: HT }, uHG: { value: new THREE.Vector3(S / 2, 1, S) } } };
}

// ---------- the ground mesh ----------
let around = null;                                            // natural heights of the strip east of the lot, for texture reads across the border
function makeMesh() {
  const rim = []; for (let i = 0; i < VX; i++) rim.push(i); for (let j = 1; j < VZ; j++) rim.push(j * VX + W); for (let i = W - 1; i >= 0; i--) rim.push(D * VX + i); for (let j = D - 1; j > 0; j--) rim.push(j * VX);
  const n = VX * VZ, pos = new Float32Array((n + rim.length) * 3), nor = new Float32Array(pos.length), idx = new Uint16Array(NC * 6 + rim.length * 6); let k = 0; for (let i = 1; i < nor.length; i += 3) nor[i] = 1;
  for (let j = 0; j < VZ; j++) for (let i = 0; i < VX; i++) { pos[(j * VX + i) * 3] = X0 + i; pos[(j * VX + i) * 3 + 2] = Z0 + j; } rim.forEach((v, i) => { const o = (n + i) * 3; pos[o] = pos[v * 3]; pos[o + 1] = plot.base[v] - 0.25; pos[o + 2] = pos[v * 3 + 2]; });     // a short skirt closes hairline cracks against the coarser island mesh
  for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) { const a = j * VX + i, b = a + 1, c = a + VX, d = c + 1; idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = d; }
  for (let i = 0; i < rim.length; i++) { const i2 = (i + 1) % rim.length, a = rim[i], b = rim[i2], c = n + i, d = n + i2; idx[k++] = a; idx[k++] = b; idx[k++] = c; idx[k++] = b; idx[k++] = d; idx[k++] = c; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingSphere = LOT_SPHERE; g.attributes.position.setUsage(THREE.DynamicDrawUsage);
  const t = texture('ground_grass'); mesh = new THREE.Mesh(g, terrainMat(ground, t ? { detailMap: t, detailMean: 0.55 } : {})); mesh.name = 'lamplea ground'; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.userData.noOutline = true; group.add(mesh);
}
function writeLand() {
  const E = plot.E, B = plot.base, p = mesh.geometry.attributes.position, h = HT.image.data, m = MK.image.data, c = CE.image.data;
  for (let j = 0; j < TN; j++) for (let i = 0; i < TN; i++) { const o = j * TN + i; if (i > W) { h[o] = around[o]; m[o] = 0; continue; } const v = j * VX + i; h[o] = E[v]; p.array[v * 3 + 1] = E[v]; m[o] = Math.abs(E[v] - B[v]) > 1e-6 ? 255 : 0; }
  for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) { const o = (j * S + i) * 4, n = j * W + i, v = plot.cell[n]; c[o] = v & WATER ? 0 : v & PAINT; c[o + 1] = plot.wet[n] ? 255 : 0; c[o + 2] = plot.houses.length && plot.inHouse(i + 0.5, j + 0.5) ? 255 : 0; }
  p.needsUpdate = HT.needsUpdate = MK.needsUpdate = CE.needsUpdate = true;
}

// ---------- ponds and brooks ----------
const pool = new Map();
function writeWater() {
  const by = new Map(); for (let j = 0, n = 0; j < D; j++) for (let i = 0; i < W; i++, n++) if (plot.wet[n]) { const q = plot.Q[n]; if (!by.has(q)) by.set(q, []); by.get(q).push(i, j); }
  for (const [q, m] of pool) if (!by.has(q)) m.visible = false;
  for (const [q, list] of by) {
    const n = list.length / 2, y = q / 2 - SURFACE_DROP, pos = new Float32Array(n * 12), idx = new Uint16Array(n * 6);
    for (let k = 0; k < n; k++) { const x = X0 + list[k * 2], z = Z0 + list[k * 2 + 1]; pos.set([x, y, z, x + 1, y, z, x, y, z + 1, x + 1, y, z + 1], k * 12); idx.set([k * 4, k * 4 + 2, k * 4 + 1, k * 4 + 1, k * 4 + 2, k * 4 + 3], k * 6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingSphere = LOT_SPHERE;
    let m = pool.get(q); if (!m) { m = new THREE.Mesh(g, waterMat({ ground, level: y })); m.renderOrder = -1; m.matrixAutoUpdate = false; m.userData.noOutline = true; m.raycast = () => {}; waterGroup.add(m); pool.set(q, m); } else { m.geometry.dispose(); m.geometry = g; } m.visible = true;
  }
}

// Falling water: one sheet per run (k = 0), a skirt of foam on the water below (k = 1); small steps in a brook are the same thing, lower.
const WATERC = P.REGIONS.meadow.water, wc = (k) => `vec3(${P.lin(WATERC[k]).map(F).join(',')})`;
const FALL_VERT = P.GLSL.common + 'attribute vec4 aF; varying vec4 vF; varying vec3 vWP; void main(){ vF = aF; vWP = position; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }';
const FALL_FRAG = P.GLSL.common + P.GLSL.noise + /* glsl */`uniform float uT; varying vec4 vF; varying vec3 vWP;     // vF = metres along the run, 0 lip .. 1 foot, drop, kind (+ share of the width near an end)
void main(){ float u = vF.x, v = vF.y, drop = vF.z; if (vF.w < 1. && v*v*(drop + .14) > drop + .02) discard;      // ends at the water, under the foam
   vec3 light = mix(uLK[1].rgb, uLK[0].rgb, .82), c; float al, rim = fract(vF.w);
  if (vF.w < 1.) {
    float s = v*drop, sp = uT*(1.5 + .9*sqrt(max(v, 0.))), a = lkNoise(vec2(u*1.5, s*.42 - sp)), b = lkNoise(vec2(u*4.6 + a, s*.62 - sp*1.7)), e = lkNoise(vec2(u*9., s*.9 - sp*2.4));
    c = mix(${wc('mid')}, ${wc('shallow')}, smoothstep(.36, .44, a*.6 + b*.4)); c = mix(c, ${wc('shallow')}*1.12, smoothstep(.60, .64, b));
    float foam = smoothstep(.60, .66, b*.55 + e*.45 + .16*smoothstep(.55, 1., v)); foam = max(foam, 1. - smoothstep(.03, .10, v + (e - .5)*.07)); foam = max(foam, smoothstep(.80, .93, v + (a - .5)*.30)*smoothstep(.0, .6, drop));
    c = mix(c, ${wc('foam')}, foam*.94); al = mix(.86, .97, foam); if (rim*2. < .10 + .22*(lkNoise(vec2(s*1.3 - sp, 7.)) - .3)) discard;
  } else {
    float r = v, n = lkNoise(vec2(u*1.4, r*3.) + uT*.5), ring = fract(r*1.5 - uT*.55 + n*.35), k = smoothstep(.50, .62, ring)*(1. - smoothstep(.80, .92, ring)); float body = 1. - smoothstep(.14, .30, r + (n - .5)*.30);
    al = max(body, k*.75)*(1. - smoothstep(.45, 1., r + (n - .5)*.3))*smoothstep(.0, .18, rim*2.); c = ${wc('foam')}; if (al < .04) discard; al *= .92; }
  gl_FragColor = vec4(lkAir(c*light, vWP - cameraPosition, vWP.y), al); }`;
const MIST_VERT = P.GLSL.common + 'uniform float uT, uPx; attribute vec4 aM; varying float vA; void main(){ float t = fract(uT*(.16 + .12*aM.x) + aM.y), s = aM.w; vec3 p = position + vec3(aM.z*(.25 + t*.9) + sin(uT*.7 + aM.y*6.)*.12, .05 + t*(.5 + s*.8), (aM.x - .5)*1.2*(.3 + t)); p.xz += uLK[7].xy*t*t*.9; vec4 v = viewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*v; vA = smoothstep(0., .18, t)*(1. - smoothstep(.45, 1., t))*(1. - smoothstep(45., 70., -v.z)); gl_PointSize = uPx*(.45 + s*.5 + t*1.1)/max(-v.z, .5); }';
const MIST_FRAG = P.GLSL.common + 'varying float vA; void main(){ vec2 q = gl_PointCoord*2. - 1.; float d = dot(q, q); if (d > 1. || vA < .01) discard; gl_FragColor = vec4(' + wc('foam') + '*mix(uLK[1].rgb, uLK[0].rgb, .85), vA*.34*(1. - d)*(1. - d)); }';
export const fallSpots = [];                                  // world { x, y, z, drop }: sound, and slimes that like watching
/** The sheets, foam and mist of every step in a plot's water, in world metres; also used for shared land (src/buildings/construction/ground.js). spots is filled with { x, y, z, drop }. */
export function fallShapes(plot, X0, Z0, spots, out = { pos: [], f: [], idx: [], mp: [], ma: [] }) {
  const { pos, f, idx, mp, ma } = out;
  const strip = (pts, normals, tops, lows, small) => {
    const n = pts.length, len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const total = len[n - 1], fine = [];
    for (let i = 0; i < n; i++) { if (i) { const h = 0.5; fine.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * h, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * h, normals[i - 1][0] + normals[i][0], normals[i - 1][1] + normals[i][1], (tops[i - 1] + tops[i]) / 2, Math.min(lows[i - 1], lows[i]), (len[i - 1] + len[i]) / 2]); } fine.push([pts[i][0], pts[i][1], normals[i][0], normals[i][1], tops[i], lows[i], len[i]]); }
    const rows = small ? 3 : 7, out = small ? 0.62 : 1.06, base = pos.length / 3, m = fine.length; for (const q of fine) { const l = Math.hypot(q[2], q[3]) || 1; q[2] /= l; q[3] /= l; }
    for (let r = 0; r <= rows + 1; r++) for (const q of fine) { const t = r ? (r - 1) / rows : -0.14, d = Math.max(t, t < 0 ? -0.14 : 0) * out, drop = q[4] - q[5]; pos.push(X0 + q[0] + q[2] * d, q[4] + 0.012 - (drop + 0.14) * Math.max(0, t) ** 2, Z0 + q[1] + q[3] * d); f.push(q[6], Math.max(0, t), drop, Math.min(0.49, Math.min(q[6], total - q[6]) * 0.5)); }
    for (let r = 0; r <= rows; r++) for (let i = 0; i < m - 1; i++) { const a = base + r * m + i; idx.push(a, a + m, a + 1, a + 1, a + m, a + m + 1); }
    const b2 = pos.length / 3, reach = small ? 0.8 : 1.7; for (let r = 0; r <= 3; r++) for (const q of fine) { const d = out * 0.86 + (r / 3) * reach; pos.push(X0 + q[0] + q[2] * d, q[5] + 0.02, Z0 + q[1] + q[3] * d); f.push(q[6], r / 3, q[4] - q[5], 1 + Math.min(0.49, Math.min(q[6], total - q[6]) * 0.5)); } for (let r = 0; r < 3; r++) for (let i = 0; i < m - 1; i++) { const a = b2 + r * m + i; idx.push(a, a + m, a + 1, a + 1, a + m, a + m + 1); }
    if (!small) { const mid = fine[m >> 1], drop = mid[4] - mid[5]; spots.push({ x: X0 + mid[0] + mid[2] * out, y: mid[5], z: Z0 + mid[1] + mid[3] * out, drop }); const c = Math.min(12, Math.round(total * 3 + drop)); for (let i = 0; i < c; i++) { const q = fine[Math.floor((i + 0.5) / c * m)], h = (k) => { const v = Math.sin(q[0] * 12.9 + q[1] * 78.2 + i * 37.7 + k) * 43758.5; return v - Math.floor(v); }; mp.push(X0 + q[0] + q[2] * (out + 0.1), q[5] + 0.05, Z0 + q[1] + q[3] * (out + 0.1)); ma.push(h(1), h(2), q[2] || 0.3, Math.min(1, drop / 5) * (0.5 + 0.5 * h(3))); } }
  };
  const at = (v) => [v % VX, Math.floor(v / VX)];
  for (const run of plot.water.falls) { const n = run.pts.length, N = run.pts.map((_, i) => { const a = run.edges[Math.max(0, i - 1)], b = run.edges[Math.min(run.edges.length - 1, i)]; return [a.nx + b.nx, a.nz + b.nz]; }), low = run.pts.map((_, i) => Math.min(run.edges[Math.max(0, i - 1)].low, run.edges[Math.min(run.edges.length - 1, i)].low) / 2 - SURFACE_DROP); if (n > 1) strip(run.pts.map(at), N, run.pts.map(() => run.top), low, false); }
  for (const e of plot.water.edges) if (e.top - e.low === 1) strip([at(e.a), at(e.b)], [[e.nx, e.nz], [e.nx, e.nz]], [e.top / 2 - SURFACE_DROP, e.top / 2 - SURFACE_DROP], [e.low / 2 - SURFACE_DROP, e.low / 2 - SURFACE_DROP], true);
  return out;
}
/** Materials for them: { sheet, mist, clock }. */
export const fallMats = () => { const o = { transparent: true, depthWrite: false, uniforms: { uLK: LOOK, uT: { value: 0 }, uPx: { value: 900 } } }; return { sheet: new THREE.ShaderMaterial({ ...o, side: THREE.DoubleSide, vertexShader: FALL_VERT, fragmentShader: FALL_FRAG }), mist: new THREE.ShaderMaterial({ ...o, vertexShader: MIST_VERT, fragmentShader: MIST_FRAG }), uniforms: o.uniforms }; };
function writeFalls() {
  fallSpots.length = 0; const { pos, f, idx, mp, ma } = fallShapes(plot, X0, Z0, fallSpots);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(f, 4)); g.setIndex(idx); g.boundingSphere = LOT_SPHERE; falls.geometry.dispose(); falls.geometry = g; falls.visible = idx.length > 0;
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(mp, 3)); m.setAttribute('aM', new THREE.Float32BufferAttribute(ma, 4)); m.boundingSphere = LOT_SPHERE; mist.geometry.dispose(); mist.geometry = m; mist.visible = mp.length > 0;
}
function makeWater() {
  waterGroup = new THREE.Group(); waterGroup.name = 'lamplea water'; group.add(waterGroup); const o = { transparent: true, depthWrite: false, uniforms: { uLK: LOOK, uT: clock, uPx: { value: 900 } } };
  falls = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ ...o, side: THREE.DoubleSide, vertexShader: FALL_VERT, fragmentShader: FALL_FRAG })); mist = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ ...o, vertexShader: MIST_VERT, fragmentShader: MIST_FRAG }));
  for (const m of [falls, mist]) { m.matrixAutoUpdate = false; m.userData.noOutline = true; m.raycast = () => {}; m.visible = false; waterGroup.add(m); } falls.renderOrder = 0; mist.renderOrder = 2;
}

// ---------- what grows and lies about ----------
let wildContacts = [];
const WILD = { tree: [['tree_round_a', 0.96], ['tree_round_c', 1.0]], blossom: [['tree_round_a', 0.76, { alt: true }]], bush: [['bush', 0.8]], flowerbush: [['bush_flowers', 0.78, { accent: 1 }]], rock: [['rock_a', 0.42], ['rock_c', 0.36]], flowers: [['flower_a_group', 0.4, { accent: 0 }], ['flower_b_group', 0.33, { accent: 2 }]], fern: [['fern', 0.58]] };
const KIND = { tree: 'tree', blossom: 'tree', bush: 'bush', flowerbush: 'bush', rock: 'rock', flowers: 'flower', fern: 'plant' };
let wildReady = false;
function makeWild() {
  wildReady = true;
  for (const kind in WILD) WILD[kind].forEach(([key, scale, o], n) => { if (!kitHas(key)) return; const big = KIND[kind] === 'tree', small = kind === 'flowers' || kind === 'fern'; wildSets.push({ kind, n, of: WILD[kind].length, scale, set: new KitSet(group, key, { kind: KIND[kind], cap: 40, ground, near: big ? 24 : small ? 16 : 20, far: big ? 420 : small ? 85 : 170, shadow: !small, ink: kind === 'rock', ...o }) }); });
  if (kitHas('rock_b')) rocks = new KitSet(group, 'rock_b', { kind: 'rock', cap: 160, ground, near: 30, far: 130, ink: false });
}
const clampV = (v, n) => (v < 0 ? 0 : v > n ? n : v), nearWater = (c) => { const w = plot.wet; return w[c] || w[c - 1] || w[c + 1] || w[c - W] || w[c + W] || w[c - W - 1] || w[c - W + 1] || w[c + W - 1] || w[c + W + 1]; };
function writeWild() {
  wildContacts = []; const lists = wildSets.map(() => []);
  plot.wild.forEach((q, n) => { if (!plot.wildShown(n)) return; const i = wildSets.findIndex((s) => s.kind === q.kind && s.n === Math.floor(q.pick * s.of)); if (i < 0) return; const s = q.s * wildSets[i].scale, x = X0 + q.x, z = Z0 + q.z, big = KIND[q.kind] === 'tree'; lists[i].push({ x, y: plot.heightAt(q.x, q.z) - (big ? 0.12 : q.kind === 'rock' ? 0.10 : 0.02), z, s, rot: q.rot });
    if (big) wildContacts.push({ x, z, r: 1.7 * s, s: 0.6 }, { x, z, r: 2.2 * s, s: 0.34 }); else if (KIND[q.kind] === 'bush') wildContacts.push({ x, z, r: 1.25 * s, s: 0.5 }); else if (q.kind === 'rock') wildContacts.push({ x, z, r: 1.9 * s, s: 0.6 }); });
  wildSets.forEach((s, i) => s.set.set(lists[i]));
  // loose rock at the foot of tall banks, always at the same spots
  if (!rocks) return; const list = [], E = plot.E; for (let j = 0, c = 0; j < D && list.length < 160; j++) for (let i = 0; i < W && list.length < 160; i++, c++) { const k = j * VX + i, a = E[k], b = E[k + 1], d = E[k + VX], e = E[k + VX + 1], lo = Math.min(a, b, d, e), hi = Math.max(a, b, d, e); if (hi - lo < 1.5 || nearWater(c)) continue; const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453, r = h - Math.floor(h); if (r > 0.42) continue; const li = lo === a || lo === d ? i : i + 1, lj = lo === a || lo === b ? j : j + 1; let foot = 1e9; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) foot = Math.min(foot, E[clampV(lj + q, D) * VX + clampV(li + p, W)]); if (lo - foot > 0.3) continue; const x = li + (li === i ? 0.06 : -0.06), z = lj + (lj === j ? 0.06 : -0.06); list.push({ x: X0 + x, y: plot.heightAt(x, z) - 0.08, z: Z0 + z, s: 0.14 + r * 0.42, rot: r * 40 }); }
  rocks.set(list);
}

// ---------- the Tending Post ----------
export const POST = { x: -8.0, z: 382.2 }, FENCE = [-11.4, -9.4, -1.6, 0.4];
function makePost() {
  const g = new THREE.Group(), y = plot.heightAt(POST.x - X0, POST.z - Z0), wood = slotMat('prop', 'timber'), stone = slotMat('building', 'stone', { ground }), brass = slotMat('prop', 'brass'), add = (geo, m, x, yy, z, rx = 0, ry = 0, rz = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, yy, z); q.rotation.set(rx, ry, rz); q.castShadow = q.receiveShadow = true; g.add(q); addInk(q, 'prop'); return q; };
  g.position.set(POST.x, y, POST.z); g.name = 'tending post'; lampMat = pairMat('prop', ['#ffdc94', '#c9906e'], { emissive: [0.001, 0.0011, 0.0013] });
  add(new THREE.CylinderGeometry(0.34, 0.42, 0.34, 7), stone, 0, 0.10, 0); add(new THREE.CylinderGeometry(0.085, 0.12, 2.7, 7), wood, 0, 1.5, 0); add(new THREE.BoxGeometry(0.95, 0.11, 0.12), wood, 0.36, 2.62, 0); add(new THREE.BoxGeometry(0.55, 0.08, 0.09), wood, 0.24, 2.36, 0, 0, 0, 0.72); add(new THREE.ConeGeometry(0.15, 0.24, 7), wood, 0, 2.95, 0);
  // a lamp in the shape of a seed: glass between two brass leaves
  const seed = new THREE.LatheGeometry([[0.0, -0.30], [0.12, -0.26], [0.21, -0.12], [0.22, 0.03], [0.15, 0.20], [0.0, 0.31]].map((p) => new THREE.Vector2(...p)), 10); add(seed, lampMat, 0.72, 2.12, 0); add(new THREE.ConeGeometry(0.20, 0.16, 6), brass, 0.72, 2.47, 0); add(new THREE.CylinderGeometry(0.06, 0.02, 0.10, 6), brass, 0.72, 1.79, 0);
  add(new THREE.BoxGeometry(0.78, 0.44, 0.06), wood, 0, 1.42, 0.13, 0, 0, -0.04); const leaf = slotMat('prop', 'roof3'); for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.13, 8, 6), leaf, s * 0.10, 1.44, 0.17, 0, 0, s * -0.7).scale.set(0.55, 1, 0.25);
  group.add(g); if (!kitHas('fence_wood')) return;
  const f = (x, z) => { const m = unifyModel(model('fence_wood'), { kind: 'prop', ink: true }); m.position.set(x, plot.base[Math.round(z - Z0) * VX + Math.round(x - X0)] - 0.02, z); group.add(m); }; for (const x of FENCE) f(x, 381.5);
}
/** Solid parts of the gate, for the collider list. */
export const gateSolids = (add) => { add.circle(POST.x, POST.z, 0.4); for (const x of FENCE) add.box(x, 381.5, 1.0, 0.1, 0, null, { top: heightAt(x, 381.5) + 0.85, kind: 'wall' }); };

// ---------- life cycle ----------
export function init(ctx, thePlot, natural) {
  plot = thePlot; renderer = ctx.renderer; stage = ctx.stage; main = stage.ground; if (!main) throw new Error('the island has no painted ground');
  around = new Float32Array(TN * TN); for (let j = 0; j < TN; j++) for (let i = 0; i < TN; i++) around[j * TN + i] = natural(X0 + i, Z0 + j);
  makeGround(); makeMesh(); makeWater(); if (!G.sys.real) makeWild(); makePost(); const u = ground.uniforms; for (const k of ['GL', 'GS', 'GN', 'TL', 'TS', 'HT', 'GR', 'HG']) LAWN_HOME['h' + k].value = u['u' + k].value;     // the island's lawn reads the lot's ground inside the box
  onRestored(renderer, repaint); group.visible = false; ctx.scene.add(group); writeLand(); if (G.sys.real) repaint(); else bake();
}
/** Show the homestead or give the lot back to the plain island. */
export function setLive(v) { live = v; group.visible = v; if (v) LAWN_HOME.uBox.value.set(HOME_LOT.x0, HOME_LOT.z0, HOME_LOT.x1, HOME_LOT.z1); else LAWN_HOME.uBox.value.set(0, 0, 0, 0); if (!v) G.env.falls = 0; }
/** Bring the picture up to date with the plot. change: as returned by plot.apply, or { all: true }. */
export function rebuild(change) {
  const t = performance.now(), land = change.all || change.land || change.houses.length; if (land) { writeLand(); writeWater(); writeFalls(); } if (wildReady && (land || change.wild)) writeWild(); sortT = 0; repaint(); if (change.all && !G.sys.real) { bake(); } stats.updateMs = performance.now() - t;
}
export function update(dt, tending) {
  // Keep plot changes live on Earth. Only the island uses these GPU resources.
  if (!live || G.sys.real) return;
  if (!wildReady) { makeWild(); writeWild(); repaint(); }
  clock.value = (clock.value + dt) % 3600; bakeWait -= dt; if (bakeDue && bakeWait <= 0) bake();
  const c = G.three.camera.position, dx = Math.max(HOME_LOT.x0 - c.x, 0, c.x - HOME_LOT.x1), dz = Math.max(HOME_LOT.z0 - c.z, 0, c.z - HOME_LOT.z1), d = Math.hypot(dx, dz);
  sortT -= dt; if (sortT <= 0) { sortT = tending ? 0.12 : 0.25; const far = d > 260, clear = tending ? 4 : 0; for (const s of wildSets) { s.set.group.visible = !far; if (!far) s.set.sort(c.x, c.y, c.z, KIND[s.kind] === 'tree' ? clear : 0); } if (rocks) { rocks.group.visible = !far; if (!far) rocks.sort(c.x, c.y, c.z); } waterGroup.visible = d < 260; }
  const look = stage.getLook(), w = look.time ? look.time.window : 0, u = lampMat.userData.look.u.uEmis.value, l = P.lin('#ffdc94'); u.set(l[0], l[1], l[2]).multiplyScalar(0.12 + 1.35 * w);
  mist.material.uniforms.uPx.value = look.stats.pixels ? Math.sqrt(look.stats.pixels / Math.max(0.2, G.three.camera.aspect)) * 0.95 : 900;
}
/** How loud falling water is at a point, 0..1. */
export function fallLevel(x, z) { let k = 0; for (const s of fallSpots) { const d = Math.hypot(s.x - x, s.z - z), v = Math.max(0, 1 - d / 34); k = Math.max(k, v * v * (0.35 + 0.65 * Math.min(1, s.drop / 5))); } return k; }
export const debug = () => ({ sets: wildSets.map((s) => [s.set.key, s.set.n]), rocks: rocks ? rocks.n : 0, levels: [...pool].filter(([, m]) => m.visible).length, falls: falls.geometry.index ? falls.geometry.index.count / 3 : 0, mist: mist.geometry.attributes.position ? mist.geometry.attributes.position.count : 0 });
