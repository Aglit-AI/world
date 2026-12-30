// =============================================================================
// Lumenreach — anime/env/ground.js
// What the ground looks like, painted once on the GPU into textures that terrain, grass, rocks, walls and water all read
// (so a blade of grass, a rock foot and the turf under them are always the same colour). Shapes come from core.js's height grid and
// world.js's trails: nothing here changes where anything is.
//   lit.rgb + contact · shade.rgb + how grassy · normal.xz, lamplight, height
// =============================================================================
import * as THREE from 'three';
import * as P from '../../characters/look/palette.js';
import { LOOK, GRASS_DENSITY } from '../../characters/look/cohesion.js';

const RI = P.REGION_IDS, F = (n) => { const s = String(+(+n).toFixed(5)); return /[.e]/.test(s) ? s : s + '.0'; };
// warm layered cliffs: [lit, shade] of the main bed, and of the bed that alternates with it
export const CLIFFS = {
  meadow: [['#e6bf90', '#96708c'], ['#c9a488', '#7d6086']], highlands: [['#cbb8a6', '#776a90'], ['#a3999c', '#5a557e']], marsh: [['#a5ab9a', '#566585'], ['#7e9090', '#455478']],
  badlands: [['#dc9468', '#8c4a62'], ['#b9674e', '#713a58']], peak: [['#c8c6da', '#7a7cae'], ['#9ca7cb', '#5f679a']], crown: [['#dccfc8', '#8f86b0'], ['#c3b4be', '#7b729f']],
};
const DIRT = { meadow: ['#c9b27a', '#93706f'], highlands: ['#a8a07c', '#72656c'], marsh: ['#7f9478', '#4c6272'], badlands: ['#c07a58', '#84465e'], peak: ['#c6c8dc', '#8c8fb8'], crown: ['#cdbf9c', '#8f829a'] };
const SLOTS = ['ground', 'grassTip', 'path', 'sand', 'cliffA', 'dirt', 'rockTop'];
const pairFor = (id, slot) => slot === 'cliffA' ? CLIFFS[id][0] : slot === 'dirt' ? DIRT[id] : P.slotPair(slot, id);

const VERT = 'varying vec2 vP; uniform vec4 uGR; void main(){ vP = uGR.xy + uv*uGR.zw; gl_Position = vec4(position.xy, 0., 1.); }';
const PAL = SLOTS.flatMap((s) => [0, 1].map((k) => `const vec3 ${s}${k ? 'S' : 'L'}[6] = vec3[6](${RI.map((id) => `vec3(${P.lin(pairFor(id, s)[k]).map(F).join(',')})`).join(',')});`)).join('\n');
const FRAG = /* glsl */`
precision highp float; precision highp sampler2D; varying vec2 vP;
uniform highp sampler2D uHT; uniform sampler2D uVN, uW0, uW1, uCtl; uniform vec3 uHG; uniform vec4 uVil, uTem, uCau;
${P.GLSL.noise}
${PAL}
float tri(vec2 p){ vec2 f = clamp((p + uHG.x)/uHG.y, vec2(0.), vec2(uHG.z - .001)); ivec2 i = ivec2(f); vec2 u = f - vec2(i);
  float b = texelFetch(uHT, i + ivec2(1, 0), 0).r, c = texelFetch(uHT, i + ivec2(0, 1), 0).r;
  if (u.x + u.y <= 1.) { float a = texelFetch(uHT, i, 0).r; return a + (b - a)*u.x + (c - a)*u.y; }
  float d = texelFetch(uHT, i + ivec2(1), 0).r; return d + (c - d)*(1. - u.x) + (b - d)*(1. - u.y); }
float w6[6];
vec3 blend(vec3 a[6]){ vec3 o = vec3(0.); for (int i = 0; i < 6; i++) o += a[i]*w6[i]; return o; }
void main(){
  vec2 g = (vP + uHG.x)/uHG.y, uv = (g + .5)/(uHG.z + 1.); float h = tri(vP);
  vec3 n = normalize(texture2D(uVN, uv).xyz);
#if OUT == 2
  gl_FragColor = vec4(n.x, n.z, 0., h); return;
#endif
  vec4 a = texture2D(uW0, uv), b = texture2D(uW1, uv); w6[0] = a.x; w6[1] = a.y; w6[2] = a.z; w6[3] = a.w; w6[4] = b.x; w6[5] = b.y; float s = 0.; for (int i = 0; i < 6; i++) s += w6[i]; for (int i = 0; i < 6; i++) w6[i] /= max(s, 1e-3);
  float wBad = w6[3], wPeak = w6[4], wCrown = w6[5];
  float n1 = lkNoise(vP*.9) - .5, n2 = lkNoise(vP*2.7) - .5, rag = n1*.7 + n2*.35;
  vec3 L = blend(groundL), S = blend(groundS), tL = blend(grassTipL), tS = blend(grassTipS); float gr = 1.;
  // painted turf: broad sunny drifts, smaller cool pools
  float p1 = .65*lkNoise(vP*.045) + .35*lkNoise(vP*.17), k = .42*smoothstep(.48, .60, p1); L = mix(L, tL, k); S = mix(S, tS, k);
  float p2 = .6*lkNoise(vP*.031 + 41.) + .4*lkNoise(vP*.13 + 17.); k = .16*smoothstep(.56, .66, p2); L = mix(L, L*vec3(.80, .93, .96), k*2.); S = mix(S, S*vec3(.86, .94, 1.), k*2.);
  // bare earth
  float dk = smoothstep(.665, .71, .7*lkNoise(vP*.034 + 9.) + .3*lkNoise(vP*.11 + 3.) + rag*.05)*(1. - wPeak); L = mix(L, blend(dirtL), dk*.8); S = mix(S, blend(dirtS), dk*.8); gr *= 1. - dk*.85;
  // beach and the sea floor
  float sk = 1. - smoothstep(1.15, 1.6, h + rag*.7); L = mix(L, blend(sandL), sk); S = mix(S, blend(sandS), sk); gr *= 1. - sk;
  float wet = 1. - smoothstep(.05, .45, h + rag*.2); L *= mix(1., .84, wet); S *= mix(1., .88, wet);
  // snow: any high ground, and all of the peak
  float sn = max(smoothstep(121., 129., h + p1*24. + rag*6.), 0.); L = mix(L, groundL[4], sn); S = mix(S, groundS[4], sn); gr *= 1. - sn*.9;
  // cliffs
  float ck = 1. - smoothstep(.765, .815, n.y + rag*.07);
  if (ck > 0.) { L = mix(L, blend(cliffAL), ck); S = mix(S, blend(cliffAS), ck); gr *= 1. - ck; }          // the beds are drawn per pixel: look/cohesion.js, LK_TERRAIN
  // trails, the village green and the stone of the Hollow Crown
  float d = texture2D(uCtl, uv).r*12.; float pk = (1. - smoothstep(1.75, 2.25, d + rag*1.6))*(1. - ck)*step(.3, h); pk *= 1. - .62*(1. - smoothstep(.25, .75, d + rag*.8))*smoothstep(.46, .56, lkNoise(vP*.16 + 23.))*(1. - wBad);   /* a worn strip of green between the ruts */ vec3 pL = blend(pathL), pS = blend(pathS);
  float rut = smoothstep(.45, .75, lkNoise(vP*vec2(.5, .5) + 5.))*.10; pL *= 1. + rut; 
  L = mix(L, pL, pk); S = mix(S, pS, pk); gr *= 1. - pk;
  L *= 1. - .10*smoothstep(.12, .5, pk)*(1. - smoothstep(.5, .95, pk)); float vk = 1. - smoothstep(uVil.z - .6, uVil.z + .6, distance(vP, uVil.xy) + rag*2.4); L = mix(L, pL, vk); S = mix(S, pS, vk); gr *= 1. - vk;
  float tk = 1. - smoothstep(uTem.z - 3.5, uTem.z + 1., distance(vP, uTem.xy) + rag*2.); if (vP.y > uCau.z - 4. && vP.y < uCau.y + 4.) tk = max(tk, 1. - smoothstep(uCau.w - 2., uCau.w - .8, abs(vP.x - uCau.x) + rag));
  tk *= .85*(1. - ck); L = mix(L, vec3(.62, .57, .66), tk); S = mix(S, vec3(.26, .235, .43), tk); gr *= 1. - tk;
#if OUT == 0
  gl_FragColor = vec4(L, 0.);
#else
  gl_FragColor = vec4(S, clamp(gr, 0., 1.));
#endif
}`;

/**
 * o: { heights, NV, HALF, CELL, normals, weightsAt(x, z, out), roadDist(x, z), village, temple }
 * Returns a "ground" for look/cohesion.js: { uniforms, … , bake(renderer), splat(renderer, occluders, glows) }.
 */
export function createGround(o, res = 2048) {
  const { NV, HALF, CELL } = o, SIZE = HALF * 2, t0 = performance.now(), data = (d, w, h, f, t, filt) => { const x = new THREE.DataTexture(d, w, h, f, t); x.magFilter = x.minFilter = filt; x.needsUpdate = true; return x; };
  const HT = data(Float32Array.from(o.heights), NV, NV, THREE.RedFormat, THREE.FloatType, THREE.NearestFilter); HT.internalFormat = 'R32F';
  const half = THREE.DataUtils.toHalfFloat, vn = new Uint16Array(NV * NV * 4);
  // normals from a lightly blurred copy of the grid: soft hills, without the 3 m facets
  for (let z = 0; z < NV; z++) for (let x = 0; x < NV; x++) { let a = 0, b = 0, c = 0, q = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const u = x + i, v = z + j; if (u < 0 || v < 0 || u >= NV || v >= NV) continue; const k = (i ? 1 : 2) * (j ? 1 : 2), e = (v * NV + u) * 3; a += o.normals[e] * k; b += o.normals[e + 1] * k; c += o.normals[e + 2] * k; q += k; } const e = (z * NV + x) * 4; vn[e] = half(a / q); vn[e + 1] = half(b / q); vn[e + 2] = half(c / q); }
  const VN = data(vn, NV, NV, THREE.RGBAFormat, THREE.HalfFloatType, THREE.LinearFilter);
  // region weights on a coarse grid (they change over tens of metres), tips for the grass from the same grid
  const WG = 129, w0 = new Uint8Array(WG * WG * 4), w1 = new Uint8Array(WG * WG * 4), tl = new Uint8Array(WG * WG * 4), ts = new Uint8Array(WG * WG * 4), w = new Float64Array(RI.length), tips = RI.map((id) => P.slotPair('grassTip', id).map(P.lin));
  for (let j = 0; j < WG; j++) for (let i = 0; i < WG; i++) { o.weightsAt(-HALF + SIZE * i / (WG - 1), -HALF + SIZE * j / (WG - 1), w); const e = (j * WG + i) * 4, L = [0, 0, 0], S = [0, 0, 0]; let den = 0;
    for (let b = 0; b < RI.length; b++) { (b < 4 ? w0 : w1)[e + (b & 3)] = w[b] * 255; den += w[b] * GRASS_DENSITY[RI[b]]; for (let k = 0; k < 3; k++) { L[k] += w[b] * tips[b][0][k]; S[k] += w[b] * tips[b][1][k]; } }
    for (let k = 0; k < 3; k++) { tl[e + k] = Math.round(P.toSRGB(L[k]) * 255); ts[e + k] = Math.round(P.toSRGB(S[k]) * 255); } tl[e + 3] = Math.min(255, den * 255); ts[e + 3] = 255; }
  const W0 = data(w0, WG, WG, THREE.RGBAFormat, THREE.UnsignedByteType, THREE.LinearFilter), W1 = data(w1, WG, WG, THREE.RGBAFormat, THREE.UnsignedByteType, THREE.LinearFilter), TL = data(tl, WG, WG, THREE.RGBAFormat, THREE.UnsignedByteType, THREE.LinearFilter), TS = data(ts, WG, WG, THREE.RGBAFormat, THREE.UnsignedByteType, THREE.LinearFilter); TL.colorSpace = TS.colorSpace = THREE.SRGBColorSpace;
  // distance to the nearest trail, 0..12 m
  const CG = 801, ctl = new Uint8Array(CG * CG); for (let j = 0; j < CG; j++) for (let i = 0; i < CG; i++) ctl[j * CG + i] = Math.min(255, o.roadDist(-HALF + SIZE * i / (CG - 1), -HALF + SIZE * j / (CG - 1)) / 12 * 255);
  const CTL = data(ctl, CG, CG, THREE.RedFormat, THREE.UnsignedByteType, THREE.LinearFilter); CTL.unpackAlignment = 1;

  const rt = (srgb) => { const t = new THREE.WebGLRenderTarget(res, res, { type: srgb ? THREE.UnsignedByteType : THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: srgb, minFilter: srgb ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, magFilter: THREE.LinearFilter, anisotropy: srgb ? 8 : 1 }); if (srgb) { t.texture.colorSpace = THREE.SRGBColorSpace; t.texture.internalFormat = 'SRGB8_ALPHA8'; } return t; };
  const RT = [rt(true), rt(true), rt(false)], rect = new THREE.Vector4(-HALF, -HALF, SIZE, SIZE);
  const G = { targets: RT, rect, uniforms: { uGL: { value: RT[0].texture }, uGS: { value: RT[1].texture }, uGN: { value: RT[2].texture }, uTL: { value: TL }, uTS: { value: TS }, uGR: { value: rect }, uHT: { value: HT }, uHG: { value: new THREE.Vector3(HALF, CELL, NV - 1) } } };
  const cam = new THREE.Camera(), scn = new THREE.Scene(), tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const run = (renderer, target, mesh) => { const old = renderer.getRenderTarget(), ac = renderer.autoClear; renderer.autoClear = false; mesh.frustumCulled = false; scn.add(mesh); renderer.setRenderTarget(target); renderer.render(scn, cam); renderer.setRenderTarget(old); renderer.autoClear = ac; scn.remove(mesh); };
  G.bake = (renderer) => { const V = o.village, T = o.temple, c = T.causeway;
    for (let i = 0; i < 3; i++) { const m = new THREE.ShaderMaterial({ defines: { OUT: i }, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false, fog: false, toneMapped: false, uniforms: { uGR: { value: rect }, uHT: G.uniforms.uHT, uHG: G.uniforms.uHG, uVN: { value: VN }, uW0: { value: W0 }, uW1: { value: W1 }, uCtl: { value: CTL }, uVil: { value: new THREE.Vector4(V.greens[0].x, V.greens[0].z, V.greens[0].r, 0) }, uTem: { value: new THREE.Vector4(T.x, T.z, T.plateauR, 0) }, uCau: { value: new THREE.Vector4(c.x0, c.z0, c.z1, c.width) } } }); run(renderer, RT[i], new THREE.Mesh(tri, m)); m.dispose(); } };
  /** Contact shade under things that stand (into lit.a) and lamplight pools (into normal.b). Entries: {x, z, r, s} or boxes {x, z, hx, hz, ry, r, s}. */
  const laid = [];                                             // every call, for painting it all again
  G.splat = (renderer, occluders, glows, clearings = []) => { laid.push([[...occluders], [...glows], [...clearings]]); lay(renderer, occluders, glows, clearings); };
  /** After lost graphics came back (daylight/restored.js). */
  G.again = (renderer) => { G.bake(renderer); for (const l of laid) lay(renderer, ...l); };
  const lay = (renderer, occluders, glows, clearings) => {
    const draw = (list, target, frag, blend) => { if (!list.length) return; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const A = new Float32Array(list.length * 4), B = new Float32Array(list.length * 4); list.forEach((q, i) => { A.set([q.x, q.z, q.hx || 0, q.hz || 0], i * 4); B.set([q.r, q.s ?? 1, Math.cos(q.ry || 0), Math.sin(q.ry || 0)], i * 4); }); g.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = list.length;
      const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, ...blend, uniforms: { uGR: { value: rect } }, vertexShader: 'attribute vec4 aA, aB; uniform vec4 uGR; varying vec2 vL; varying vec4 vA; varying vec2 vB; void main(){ vec2 e = aA.zw + aB.x; vL = position.xy*e; vA = aA; vB = aB.xy; vec2 w = aA.xy + vec2(vL.x*aB.z + vL.y*aB.w, -vL.x*aB.w + vL.y*aB.z); gl_Position = vec4((w - uGR.xy)/uGR.zw*2. - 1., 0., 1.); }',
        fragmentShader: `varying vec2 vL; varying vec4 vA; varying vec2 vB; void main(){ vec2 q = max(abs(vL) - vA.zw, 0.); float d = clamp(1. - length(q)/vB.x, 0., 1.); float k = vB.y*d*d*(3. - 2.*d); ${frag} }` });
      run(renderer, target, new THREE.Mesh(g, m)); m.dispose(); g.dispose(); };
    const C = THREE.CustomBlending, Z = THREE.ZeroFactor, O = THREE.OneFactor;
    draw(occluders, RT[0], 'gl_FragColor = vec4(0., 0., 0., k);', { blending: C, blendEquation: THREE.AddEquation, blendSrc: Z, blendDst: O, blendSrcAlpha: Z, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
    draw(clearings, RT[1], 'gl_FragColor = vec4(0., 0., 0., smoothstep(.0, .35, k));', { blending: C, blendEquation: THREE.AddEquation, blendSrc: Z, blendDst: O, blendSrcAlpha: Z, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });   // no lawn through floors and stone bases
    draw(glows, RT[2], 'gl_FragColor = vec4(0., 0., k, 0.);', { blending: C, blendEquation: THREE.AddEquation, blendSrc: O, blendDst: O, blendSrcAlpha: O, blendDstAlpha: O });
  };
  G.ms = Math.round(performance.now() - t0); return G;
}
