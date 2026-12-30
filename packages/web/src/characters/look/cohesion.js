// =============================================================================
// Lumenreach — look/cohesion.js
// Copied from the character lab's look kit and adapted to the island (exact terrain height for roots, layered cliffs).
// The material kit of ART.md section 10: one light, one air, authored [lit, shade] pairs for every surface.
// Kit textures only give alpha and a little luma; hue comes from palette.js. Extra exports beyond ART.md are marked (+).
// =============================================================================
import * as THREE from 'three';
import * as P from './palette.js';
import { installLook, LOOK } from './hooks.js';
export { installLook, LOOK };

const { GLSL, BANDS, KIT, GRASS, LINES, LINE_RULE, CONTACT, REGIONS } = P;
const F = (n) => { const s = String(+(+n).toFixed(5)); return /[.e]/.test(s) ? s : s + '.0'; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** hex | [r,g,b] linear | THREE.Color -> linear [r,g,b] */
const L3 = (c) => (typeof c === 'string' ? P.lin(c) : c.isColor ? [c.r, c.g, c.b] : c);
const isPair = (p) => Array.isArray(p) && p.length === 2;
const ids = new WeakMap(); let nid = 0;
const idOf = (o) => { if (!o || typeof o !== 'object') return String(o); if (!ids.has(o)) ids.set(o, 'o' + ++nid); return ids.get(o); };
const regionOf = (r) => (r && typeof r === 'object' ? r : REGIONS[r] || REGIONS.meadow);
/** slot -> linear pair, for a region id or a blendRegions() object */
function pairOf(slot, region, index = 0) {
  if (region && typeof region === 'object') { if (region[slot] && isPair(region[slot])) return region[slot].map(L3); if (slot === 'accent') { const a = L3(region.accent[index % region.accent.length]); return [a, P.autoShade(a)]; } region = 'meadow'; }
  return P.slotPair(slot, region, index).map(L3);
}

// ---------- contacts: soft dark under things that move, read by terrain and grass ----------
export const CONTACTS = new Float32Array(CONTACT.max * 4);
/** i 0..7; r metres; s 0..1 (fade it out yourself as the foot or hero leaves the ground). */
export function setContact(i, x, z, r = CONTACT.hero, s = CONTACT.strength) { CONTACTS.set([x, z, r, s], i * 4); }
const CON = { value: CONTACTS };
/** The homestead (src/home/land.js): inside the rectangle uBox (x0, z0, x1, z1) the one lawn reads this ground instead of the island's. Empty box = no homestead. */
export const LAWN_HOME = { uBox: { value: new THREE.Vector4() }, hGL: { value: null }, hGS: { value: null }, hGN: { value: null }, hTL: { value: null }, hTS: { value: null }, hHT: { value: null }, hGR: { value: new THREE.Vector4(0, 0, 1, 1) }, hHG: { value: new THREE.Vector3(1, 1, 1) } };

// ---------- shared GLSL ----------
const G_CONTACT = `
uniform vec4 uCon[${CONTACT.max}];
float lkContact(vec2 p){ float k = 1.; for (int i = 0; i < ${CONTACT.max}; i++){ vec4 c = uCon[i]; float q = clamp(1. - distance(p, c.xy)/max(c.z, .01), 0., 1.); k *= 1. - c.w*q*q*(3.-2.*q); } return 1. - k; }
`;
// the baked ground, read the same way by terrain (fragment), grass, rocks, walls and plants (vertex)
const G_GROUND = `
uniform sampler2D uGL, uGS, uGN, uTL, uTS; uniform highp sampler2D uHT; uniform vec4 uGR; uniform vec3 uHG;
#if __VERSION__ >= 300
#ifdef LK_WRAP
uniform sampler2D hGL, hGS, hGN, hTL, hTS; uniform highp sampler2D hHT; uniform vec4 hGR, uBox; uniform vec3 hHG; bool lkHome;     // lkHome: this blade stands on the homestead
#define LKR (lkHome ? hGR : uGR)
#define LKH (lkHome ? hHG : uHG)
#define LKF(i) (lkHome ? texelFetch(hHT, i, 0).r : texelFetch(uHT, i, 0).r)
#define LKT(u, h, p) (lkHome ? texture2D(h, p) : texture2D(u, p))
#else
#define LKR uGR
#define LKH uHG
#define LKF(i) texelFetch(uHT, i, 0).r
#define LKT(u, h, p) texture2D(u, p)
#endif
#else
float lkHeight(highp sampler2D grid, ivec2 ij, float cells){
  highp vec4 v=texture2D(grid,(vec2(ij)+0.5)/(cells+1.0));
  #ifdef LK_HEIGHT_BYTES
    highp vec4 b=floor(v*255.0+0.5);
    highp float e=mod(b.r,128.0)*2.0+floor(b.g/128.0);
    if(e==0.0)return 0.0;
    highp float m=mod(b.g,128.0)*65536.0+b.b*256.0+b.a;
    return (b.r>=128.0?-1.0:1.0)*(1.0+m/8388608.0)*exp2(e-127.0);
  #else
    return v.r;
  #endif
}
#ifdef LK_WRAP
uniform sampler2D hGL, hGS, hGN, hTL, hTS; uniform highp sampler2D hHT; uniform vec4 hGR, uBox; uniform vec3 hHG; bool lkHome;     // lkHome: this blade stands on the homestead
#define LKR (lkHome ? hGR : uGR)
#define LKH (lkHome ? hHG : uHG)
#define LKF(i) (lkHome ? lkHeight(hHT, i, hHG.z) : lkHeight(uHT, i, uHG.z))
#define LKT(u, h, p) (lkHome ? texture2D(h, p) : texture2D(u, p))
#else
#define LKR uGR
#define LKH uHG
#define LKF(i) lkHeight(uHT, i, uHG.z)
#define LKT(u, h, p) texture2D(u, p)
#endif
#endif
// the height the terrain mesh really draws (same triangles): uGR.xy = its corner, uHG = half size, cell, cells per side
float lkTri(vec2 p){ vec2 f = clamp((p - LKR.xy)/LKH.y, vec2(0.), vec2(LKH.z - .001)); ivec2 i = ivec2(f); vec2 u = f - vec2(i);
  float b = LKF(i + ivec2(1, 0)), c = LKF(i + ivec2(0, 1));
  if (u.x + u.y <= 1.) { float a = LKF(i); return a + (b - a)*u.x + (c - a)*u.y; }
  float d = LKF(i + ivec2(1)); return d + (c - d)*(1. - u.x) + (b - d)*(1. - u.y); }
struct LkG { vec3 lit; vec3 shd; vec3 n; vec3 tl; vec3 ts; float con; float gr; float h; float glow; float dens; };
LkG lkGround(vec2 p, float dist){
  LkG g; vec2 w = p; if (dist < 70. && LKH.y > 1.5) w += (vec2(lkNoise(p*1.3), lkNoise(p*1.3 + 31.7)) - .5)*.8 + (lkNoise(p*4.1) - .5)*.18;   // ragged, hand-cut borders (the homestead's 1 m ground has them baked in, so that boards stay straight)
  vec2 uv = (p - LKR.xy)/LKR.zw, uw = (w - LKR.xy)/LKR.zw;
  vec4 a = LKT(uGL, hGL, uw), b = LKT(uGS, hGS, uw), n = LKT(uGN, hGN, uv), tl = LKT(uTL, hTL, uv);
  g.lit = a.rgb; g.shd = b.rgb; g.con = a.a; g.gr = b.a; g.h = n.a; g.glow = n.b; g.tl = tl.rgb; g.dens = tl.a; g.ts = LKT(uTS, hTS, uv).rgb;
  g.n = vec3(n.x, sqrt(max(0., 1. - n.x*n.x - n.y*n.y)), n.y);
  float lip = smoothstep(.10, .34, g.gr)*(1. - smoothstep(.40, .72, g.gr))*(1. - smoothstep(30., 60., dist));
  g.lit = mix(g.lit, g.shd, lip*.34);
  float far = ${F(GRASS.farTip)}*smoothstep(20., 52., dist)*g.gr*g.dens;                                                        // the end of the grass is invisible
  g.lit = mix(g.lit, g.tl, far); g.shd = mix(g.shd, g.ts, far);
  return g; }
`;
const G_WIND = `
float lkGust(vec2 p){ vec2 q = p*.055 - uLK[7].xy*uLK[7].z*.30; float n = lkNoise(q + vec2(lkNoise(q*1.9)*.7, 0.)); return smoothstep(.42, .82, n)*uLK[7].w; }
`;

// ---------- pair material ----------
const cache = new Map();
let aa = false;
/** (+) true when the scene target has MSAA: leaf edges then use alphaToCoverage. */
export function setFoliageAA(on) { if (aa === !!on) return; aa = !!on; for (const m of cache.values()) if (m.userData.look.leaf) { m.alphaToCoverage = aa; m.needsUpdate = true; } }
/** (+) drop every cached material (after changing palette.js values at runtime). */
export function clearCohesionCache() { for (const m of cache.values()) m.dispose(); cache.clear(); }

const VERT_HEAD = `${GLSL.common}${GLSL.noise}
varying vec3 vWP; varying vec2 vSeed; attribute float aSeed;
#ifdef LK_FOLIAGE
attribute float aIn; attribute vec2 aClump; varying float vIn;
#endif
#if defined(LK_PLANT) || defined(LK_KGRASS)
attribute float aH; varying float vH;
#endif
#ifdef LK_EAVE
attribute float aEave; varying float vEave;
#endif
#if defined(LK_GROUND) || defined(LK_GRASS)
${G_GROUND}
varying vec3 vGL, vGS; varying float vGH;
#endif
#ifdef LK_GRASS
varying vec4 vG;
uniform vec4 uRing; uniform vec3 uBlade;
${G_CONTACT}
#ifdef LK_WRAP
attribute vec4 aBlade;
#endif
#ifdef LK_ROOTATTR
attribute vec3 aRoot;
#endif
#endif
uniform float uWind;
${G_WIND}`;

// grass: everything but the shadow lookup happens per vertex, at the root, so a blade is one flat stroke of ground colour
const VERT_GRASS = `
  float bh = clamp(BLADE_H, 0., 1.); vec3 root; float sink = 1., rnd = .5; vec4 lkW;
#ifdef LK_WRAP
  float S = uRing.y*2. + 4.; vec2 c = cameraPosition.xz;
  root = vec3(0.); root.xz = c + (fract(aBlade.xy - c/S) - .5)*S; rnd = aBlade.z;
  vec2 dv = root.xz - c; float dist = length(dv), e = (fract(rnd*7.31) - .5)*3.;
  vec3 fw = -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]); vec2 rt = vec2(viewMatrix[0][0], viewMatrix[2][0]); float cp = length(fw.xz);
  bool off = dist < uRing.x + e || dist > uRing.y + (uRing.z > 0. ? 0. : e);
  if (cp > .5) { float ahead = dot(dv, fw.xz)/cp; off = off || ahead < -1.5 || abs(dot(dv, rt)) > (max(ahead, 0.) + 5.)/(projectionMatrix[0][0]*cp) + 1.; }
  if (off) { gl_Position = vec4(2., 2., 2., 1.); return; }                         // before any texture read
  if (uRing.z > 0.) sink = 1. - smoothstep(uRing.z, uRing.y, dist);
  lkHome = root.x > uBox.x && root.z > uBox.y && root.x < uBox.z && root.z < uBox.w;
#else
  mat4 lkM = modelMatrix;
 #ifdef USE_INSTANCING
  lkM = lkM*instanceMatrix;
 #endif
 #ifdef LK_ROOTATTR
  root = (lkM*vec4(aRoot, 1.)).xyz;
 #else
  root = lkM[3].xyz;
 #endif
  float dist = distance(root, cameraPosition); rnd = lkHash(root.xz*13.7);
#endif
  LkG g = lkGround(root.xz, dist);
#ifdef LK_WRAP
  root.y = lkTri(root.xz) - .03;
  float clumped = g.dens > .5 ? 0. : smoothstep(.45, .75, lkNoise(root.xz*.35))*.8 - .35;   // dry regions: clumps, not lawn
  if (rnd > g.dens + clumped*step(.02, g.dens) || g.gr < .35) { gl_Position = vec4(2., 2., 2., 1.); return; }
  // Reuse the existing height noise and near blade rows for flowering spikes.
  float patchTone = lkNoise(root.xz*.21);
  float spike = step(.79, rnd)*smoothstep(.45,.61,patchTone)*(1. - smoothstep(8.,13.,dist));
  float H = uBlade.y*(1. + (fract(rnd*31.7) - .5)*2.*${F(GRASS.heightVar)})*sink*smoothstep(.30, .85, g.gr)*(.78 + .5*patchTone + .56*spike);
  vec2 dir = vec2(cos(aBlade.w), sin(aBlade.w)), side = normalize(vec2(-dir.y, dir.x)*sign(dot(vec2(-dir.y, dir.x), rt) + 1e-4) + rt*.9);
  vec3 off3 = vec3(0.); off3.xz = side*position.x*uBlade.x*mix(1.,bh > .6 ? 1.85 : .34,spike); off3.y = bh*H; off3.xz += dir*bh*bh*H*(.16 + .42*fract(rnd*17.3));
  lkW = vec4(root + off3, 1.);
#else
  lkW = lkM*vec4(transformed, 1.); float H = max(lkW.y - root.y, .05)/max(bh, .2);
#endif
  float gust = lkGust(root.xz), b2 = bh*bh*min(H*2.6, 1.);
  float sw = sin(uLK[7].z*2.1 + root.x*.7 + root.z*.5 + rnd*2.5);
  vec2 bend = uLK[7].xy*(${F(GRASS.bend)}*(.55 + .45*sw) + ${F(GRASS.gustBend)}*gust)*b2*uWind;
  for (int i = 0; i < ${CONTACT.max}; i++){ vec4 k = uCon[i]; if (k.w <= 0.) continue; vec2 d = root.xz - k.xy; float l = length(d) + 1e-3; bend += d/l*(1. - smoothstep(k.z*.5, k.z + .28, l))*bh*.34*k.w; }
  lkW.xz += bend; lkW.y -= dot(bend, bend)*1.1;
  float tp = ${F(GRASS.tip)}*pow(bh, ${F(GRASS.tipPow)});
  vGL = mix(g.lit, g.tl, tp)*(1. + ${F(GRASS.gustLight)}*gust*bh); vGS = mix(g.shd, g.ts, tp);
  // Keep roots the colour of the turf. Let wind carry bands of light across the tips.
  float sweep = clamp(.5 + .45*gust + .35*(rnd - .5), 0., 1.);
  vGS *= mix(vec3(1.), vec3(.68, .95, 1.14), bh);
#ifdef LK_WRAP
  float gold = smoothstep(.34,.72,patchTone);
  vGL *= mix(vec3(.43,.86,1.10),vec3(1.27,1.04,.68),gold);
  vGS *= mix(vec3(.48,.79,1.06),vec3(1.14,1.03,.85),gold);
  vec3 flower = mix(vec3(.51,.27,.98),vec3(1.,.53,.055),smoothstep(.61,.69,patchTone));
  flower = mix(flower,vec3(1.,.95,.78),step(.935,rnd));
  float petals = spike*step(.6,bh);
  vGL = mix(vGL,flower*(.82+.42*bh),petals);
  vGS = mix(vGS,flower*vec3(.68,.63,.86),petals);
#endif
  vec3 viewRay = (root - cameraPosition)/max(dist, .01);
  float backlit = smoothstep(.12, .94, dot(viewRay, uLK[4].xyz));
  vGH = bh*bh*sweep*(.08 + .72*backlit)*(1. - smoothstep(12., 36., dist));
  vG = vec4(dot(g.n, uLK[4].xyz), (lkNoise(root.xz*1.1 + g.h*.7) - .5)*BRUSH, 1. - (1. - g.con)*(1. - lkContact(root.xz)), g.glow);
  vec3 lkRecv = mix(root + vec3(0., .05, 0.), lkW.xyz, .85);                     // a shadow lies across the blades; taken at the root it paints whole blades dark
  vec4 mvPosition = viewMatrix*lkW; gl_Position = projectionMatrix*mvPosition;
`;
const VERT_BODY = `
  mat4 lkM = modelMatrix;
#ifdef USE_INSTANCING
  lkM = lkM*instanceMatrix;
#endif
  vec4 lkW = lkM*vec4(transformed, 1.); vec3 org = lkM[3].xyz; vec3 lkRecv = lkW.xyz;
  vSeed = aSeed > 0. ? vec2(aSeed, fract(aSeed*57.31)) : vec2(lkHash(org.xz*3.1), lkHash(org.zx*5.7 + org.y));
#ifdef LK_FOLIAGE
  vIn = aIn > 0. ? aIn : 1.; float scl = length(lkM[0].xyz), tm = uLK[7].z, gst = .35 + lkGust(org.xz);
 #ifdef LK_PLANT
  vH = clamp(aH, 0., 1.); lkW.xz += uLK[7].xy*(sin(tm*2.3 + org.x*1.7 + org.z)*.05 + .09*lkGust(org.xz))*vH*vH*uWind*min(scl*2., 1.);
 #else
  vSeed = fract(vSeed + aClump.x*vec2(3.7, 7.9)); float ph = aClump.x*6.283 + dot(org.xz, vec2(.21, .17));
  lkW.xyz += (vec3(uLK[7].x, .25, uLK[7].y)*sin(tm*2.5 + ph)*.05*gst)*uWind;                                  // whole clumps sway
  lkW.xyz += vec3(1., .6, -.8)*sin(tm*6.5 + dot(position, vec3(5.3, 7.1, 4.7)))*.01*gst*uWind*(1. - smoothstep(9., 15., distance(org, cameraPosition)));
  lkRecv = lkW.xyz + uLK[4].xyz*aClump.y*scl*1.15;                                                            // a clump never shadows itself: form shade does that
 #endif
#endif
#ifdef LK_EAVE
  vEave = aEave;
#endif
#ifdef LK_GROUND
  { LkG g = lkGround(lkW.xz, 0.); vGL = g.lit; vGS = g.shd; vGH = lkW.y - lkTri(lkW.xz); }
#endif
  vec4 mvPosition = viewMatrix*lkW; gl_Position = projectionMatrix*mvPosition;
`;

const FRAG_HEAD = `${GLSL.common}${GLSL.noise}
uniform vec3 uLit, uShd, uTipL, uTipS, uEmis; uniform vec4 uP;       // uP = mean luma, detail, keep, alpha cut
varying vec3 vWP; varying vec2 vSeed;
#ifdef LK_FOLIAGE
varying float vIn;
#endif
#ifdef LK_PLANT
varying float vH;
#endif
#ifdef LK_EAVE
varying float vEave;
#endif
#if defined(LK_GROUND) || defined(LK_GRASS)
varying vec3 vGL, vGS; varying float vGH;
#endif
#ifdef LK_GRASS
varying vec4 vG;
#endif
#ifdef LK_TERRAIN
${G_GROUND}${G_CONTACT}
uniform sampler2D uDet; uniform vec2 uDetP;
#endif
const vec3 LANTERN = vec3(${P.lin(P.LANTERN).map(F).join(',')});
// painted lamplight on the ground: lifts the colour it falls on, so grass and path stay themselves
vec3 lkGlow(vec3 c, vec3 lit, float g){ return c + LANTERN*(lit*1.15 + .05)*g*uLK[6].w; }
`;
const FRAG_BODY = `
  vec3 lit = uLit, shd = uShd; float con = 0., glow = 0.;
#if defined(LK_GRASS)
  float shK = lkFirm(getShadowMask()); lit = vGL; shd = vGS; con = clamp(vG.z, 0., 1.);
  float t = lkBand(vG.x, shK, BT, BW, vG.y)*(1. - con); shd *= 1. - ${F(CONTACT.shadeDark)}*con;
  vec3 outgoing = lkGlow(lkShade(lit, shd, t), lit, max(vG.w, 0.));
  outgoing += uLK[9].rgb*(uLK[9].w*vGH*shK*(1. - con));
#else
  float shK = lkFirm(getShadowMask()), ragged = (lkNoise(vWP.xz*1.1 + vWP.y*.7) - .5)*BRUSH;
 #ifdef LK_TERRAIN
  float dist = distance(vWP, cameraPosition); LkG g = lkGround(vWP.xz, dist); vec3 Nw = normalize(g.n); lit = g.lit; shd = g.shd; glow = g.glow;
  #ifdef LK_GEO
  Nw = normalize(normal*mat3(viewMatrix)); { float rk = 1. - smoothstep(.77, .83, Nw.y + ragged*.2); lit = mix(lit, vColor.rgb, rk); shd = mix(shd, vColor.rgb*vec3(.62, .55, .80), rk); g.gr *= 1. - rk; g.con *= .35; }    // shaped land (src/buildings/construction/): lit by its real shape, rock on its banks
  #endif
  #ifdef LK_DETAIL
  { float d = .6*lkLum(texture2D(uDet, vWP.xz/9.).rgb) + .4*lkLum(texture2D(uDet, vWP.zx/31.).rgb); d = clamp(pow(d, .4545)/uDetP.x - 1., -1., 1.)*uDetP.y*(1. - smoothstep(25., 60., dist)); lit *= 1. + d; shd *= 1. + .6*d; }
  #endif
  con = 1. - (1. - g.con)*(1. - lkContact(vWP.xz));
  float bare = (1. - g.gr)*(1. - smoothstep(45., 110., dist)), lawn = g.gr;
  { vec2 q = vWP.xz; float b1 = lkNoise(vec2(q.x*.9 + q.y*.5, q.y*.55 - q.x*.3) + lkNoise(q*.21)*3.), b2 = lkNoise(q*.27 + 11.);          // dry-brush strokes on bare ground, soft tufted patches on the lawn
    float st = (smoothstep(.57, .63, b1)*.075 - smoothstep(.41, .35, b1)*.065)*bare; lit *= 1. + st; shd *= 1. + st*.7;
    float tf = (smoothstep(.55, .62, lkNoise(q*vec2(1.1, .8) + b2*2.))*.07 - smoothstep(.40, .32, b2)*.05)*lawn*(1. - smoothstep(90., 220., dist)); lit *= vec3(1. + tf, 1. + tf*.8, 1. + tf*.2); shd *= 1. + tf*.6;
    vec2 pc = q*1.35, pi = floor(pc), pf = fract(pc) - .5; float ph = lkHash(pi + 3.3); if (ph > .80 && bare > .5) { vec2 o = (vec2(lkHash(pi + 8.1), lkHash(pi + 5.7)) - .5)*.5; float rr = .07 + .13*fract(ph*41.), dd = length((pf - o)*vec2(1., 1.25 + .3*ph)), k = (1. - smoothstep(rr - .02, rr, dd))*(1. - smoothstep(18., 34., dist)); float up = step(0., dot(pf - o, uLK[4].xz) + rr*.1); lit = mix(lit, mix(shd*1.15, lit*1.16, up), k); } }   // pebbles
  float ck = 1. - smoothstep(.755, .80, Nw.y + ragged*.35);
  if (ck > .002) {                                                       // layered cliffs: crooked beds of uneven height, broken ledges in the sun, tall clefts, dry-brush strokes
    float a = vWP.x + vWP.z*.8, bend = sin(vWP.x*.11 + vWP.z*.07)*.9 + sin(vWP.x*.029 - vWP.z*.041)*2.6 + (lkNoise(vec2(a*.30, vWP.y*.2)) - .5)*2.4;
    float yy = vWP.y + bend, ch = yy/5.2 + sin(yy*.43)*.30 + sin(yy*.17 + 1.)*.35;
    #if __VERSION__ >= 300 || defined(GL_OES_standard_derivatives)
      float w = fwidth(ch) + .012;
    #else
      // Approximate the cliff band footprint with distance on derivative-free WebGL1.
      float w = min(.42, .025 + .0006*dist);
    #endif
    float id = floor(ch), fr = ch - id, tone = lkHash(vec2(id, 3.)), fade = 1. - smoothstep(.10, .42, w);
    vec2 cq = vec2(a*.17 + tone*7., vWP.y*.045 + tone); float cell = lkHash(floor(vec2(a*.22 + lkNoise(vec2(vWP.y*.35, id))*1.1 + tone*5., id))), cleft = lkNoise(cq*vec2(1.6, 1.));
    vec3 bed = mix(vec3(1.), vec3(.86, .78, .80), step(.5, tone)*.9)*(.93 + .14*cell);
    float brush = lkNoise(vec2(a*1.2, vWP.y*.30 + tone*9.)), st = smoothstep(.58, .66, brush)*.07 - smoothstep(.42, .34, brush)*.06;
    vec3 m = bed*(1. + st*fade); lit *= mix(vec3(1.), m, ck); shd *= mix(vec3(1.), mix(vec3(1.), m, .7), ck);
    Nw = normalize(Nw + ck*(vec3(cell - .5, 0., fract(cell*13.7) - .5)*.50 + vec3(cleft - .5, 0., .5 - cleft)*.7));                 // broad facets, so a face breaks into lit and shaded planes
    float broken = smoothstep(.36, .52, lkNoise(vec2(a*.21, id*3.7))), ledge = smoothstep(.80 - w, .80 + w, fr)*broken*fade, lip = (1. - smoothstep(.02, .12 + w, fr))*broken*fade;
    Nw = normalize(Nw + vec3(0., 1.2, 0.)*ledge*ck); lit = mix(lit, lit*vec3(1.14, 1.12, 1.05), ledge*ck); con = 1. - (1. - con)*(1. - lip*.55*ck);
  }
 #else
  vec3 Nw = normalize(normal*mat3(viewMatrix));                       // view -> world
 #endif
 #ifdef LK_VARY
  { vec2 r = vSeed - .5; vec3 v = vec3(1. + r.y*.09, 1., 1. - r.y*.09)*(1. + r.x*.20); lit *= v; shd *= mix(vec3(1.), v, .6); }
 #endif
 #ifdef LK_MAP
  vec3 kc = tx.rgb;
  #ifdef LK_VCOL
  kc *= vColor.rgb;
  #endif
  float ky = lkLum(kc), d = clamp(pow(max(ky, 1e-5), .4545)/uP.x - 1., -1., 1.)*uP.y;
  #ifdef LK_AUTO
  lit = kc*uLit; shd = lkAutoShade(lit);
  #else
   #ifdef LK_KEEP
  { vec3 h = kc/max(ky, .02); h = mix(vec3(1.), h, min(1., 1.35/max(max(h.r, max(h.g, h.b)) - min(h.r, min(h.g, h.b)), 1e-3)));    // chroma cap
    vec3 kl = h*lkLum(lit); lit = mix(lit, kl, uP.z); vec3 ks = lkAutoShade(kl); shd = mix(shd, ks*(lkLum(shd)/max(lkLum(ks), 1e-3)), uP.z); }
   #endif
  lit *= 1. + d; shd *= 1. + .5*d;
  #endif
 #elif defined(LK_VCOL) && !defined(LK_GEO)
  lit *= vColor.rgb; shd *= vColor.rgb;
 #endif
  float ndl = dot(Nw, uLK[4].xyz);
 #ifdef LK_ROCK
  #ifdef LK_TIP
  { float cap = smoothstep(.74, .84, Nw.y + ragged*2.); lit = mix(lit, uTipL, cap); shd = mix(shd, uTipS, cap); }
  #endif
  #ifdef LK_GROUND
  { float k = 1. - smoothstep(.04, .36, vGH + ragged*3.); lit = mix(lit, vGL, k); shd = mix(shd, vGS, k); }
  #endif
 #elif defined(LK_GROUND) && !defined(LK_PLANT)
  { float k = .15*(1. - smoothstep(.1, .65, vGH + ragged*4.)); lit = mix(lit, vGS, k); shd = mix(shd, vGS, k); }
 #endif
 #ifdef LK_EAVE
  { float k = .25*smoothstep(2.52, 2.62, vEave + ragged*3.); lit = mix(lit, shd, k); }
 #endif
 #ifdef LK_FOLIAGE
  #ifdef LK_PLANT
   #ifdef LK_GROUND
  { float k = 1. - smoothstep(.0, .65, vH); lit = mix(lit, vGL, k); shd = mix(shd, vGS, k); }
   #endif
   #ifdef LK_TIP
  { float k = .7*smoothstep(.45, 1., vH); lit = mix(lit, uTipL, k); shd = mix(shd, uTipS, k); }
   #endif
  #else
  float inn = clamp(vIn, 0., 1.);
  ragged -= (1. - smoothstep(.45, .95, inn))*.16; shK = mix(.35, 1., shK);
   #ifdef LK_TIP
  lit = mix(lit, uTipL, .75*smoothstep(.84, .93, ndl*.5 + .5 + ragged));
   #endif
  shd *= mix(.82, 1., smoothstep(.35, .95, inn));
  #endif
 #endif
  #if defined(LK_CANOPY) && defined(USE_COLOR)
  // Keep the painted light bands and tip highlights on seasonal leaf cards.
  float turning = smoothstep(.0, .18, vColor.r - vColor.g);
  lit = mix(lit, vColor.rgb * (.68 + lkLum(lit)), turning);
  shd = mix(shd, vColor.rgb * (.24 + lkLum(shd)), turning);
  #endif
  float t = lkBand(ndl, shK, BT, BW, ragged)*(1. - con); shd *= 1. - ${F(CONTACT.shadeDark)}*con;
  vec3 outgoing = lkShade(lit, shd, t);
 #ifdef LK_FOLIAGE
  { vec3 rd = normalize(vWP - cameraPosition); outgoing += uLit*uLK[9].rgb*(uLK[9].w*1.6*pow(max(dot(rd, uLK[4].xyz), 0.), 4.)*smoothstep(.6, 1., vIn)*shK); }   // gilt edge against the sun
 #endif
 #ifdef LK_TERRAIN
  outgoing = lkGlow(outgoing, lit, max(glow, 0.));
 #endif
 #ifdef LK_WINDOW
  { float s = fract(dot(vWP, vec3(.31, .42, .31)) + vSeed.x); float st = step(.30, s)*step(s, .42) + step(.47, s)*step(s, .51);            // painted sky streaks
    outgoing = mix(outgoing, uLK[6].rgb, .10 + .40*st);
    float on = step(vSeed.y, .6)*uLK[6].w; outgoing = mix(outgoing, LANTERN*${F(P.EMISSIVE.window)}*(.82 + .18*step(.5, s)), on); }
 #endif
#endif
  outgoing += uEmis;
  outgoingLight = outgoing;
  #include <opaque_fragment>
#ifdef LK_A2C
  gl_FragColor.a = lkA;
#endif
`;

/**
 * The base material. kind = BANDS key; pair = [lit, shade] (hex or linear), or null to take colour from the map with an automatic shade.
 * opts: { map, mean, keep, tip:[lit,shade], side, alphaTest, vertexColors, instanced, emissive, detail, ground, wind, plant, vary, eave, window, … }
 * `instanced` is accepted but not needed: the same material works on Mesh, SkinnedMesh and InstancedMesh.
 */
export function pairMat(kind, pair, opts = {}) {
  installLook();
  const o = opts, b = BANDS[kind]; if (!b) throw new Error('cohesion: unknown kind ' + kind);
  const c3 = (c) => L3(c).map((v) => v.toFixed(5)).join(), mapId = o.map ? (o.map.name ? o.map.name + '@' + (o.map.image?.width || 0) + (o.map.flipY ? 'f' : '') : o.map.uuid) : '-';
  const key = [kind, pair ? c3(pair[0]) + '/' + c3(pair[1]) : 'auto', mapId, o.mean || '', o.keep || 0, o.tip ? c3(o.tip[0]) + '/' + c3(o.tip[1]) : '', o.side || 0, o.alphaTest || 0, o.vertexColors ? 1 : 0,
    o.emissive ? c3(o.emissive) : '', o.detail ?? '', idOf(o.ground || o.pavingGround), o.wind ?? 1, o.plant ? 1 : 0, o.vary ? 1 : 0, o.eave ? 1 : 0, o.window ? 1 : 0, o.root || '', o.ring ? o.ring.join() + '/' + (o.blade || '') + '/' + (o.fadeTo || '') : '', o.kitGrass ? 1 : 0, o.detailMap ? idOf(o.detailMap) : '', o.geo ? 1 : 0, o.canopyTint ? 1 : 0].join('|');
  const hit = cache.get(key); if (hit) return hit;

  const col = (c) => ({ value: new THREE.Vector3(...L3(c)) }), white = [1, 1, 1], [lit, shd] = pair || [white, white];
  const u = { uLK: LOOK, uLit: col(lit), uShd: col(shd), uTipL: col(o.tip ? o.tip[0] : lit), uTipS: col(o.tip ? o.tip[1] : shd), uEmis: col(o.emissive || [0, 0, 0]),
    uP: { value: new THREE.Vector4(o.mean || 0.5, o.detail ?? b.detail, o.keep || 0, o.alphaTest || 0) }, uWind: { value: o.wind ?? 1 }, uCon: CON };
  if (o.ground) Object.assign(u, o.ground.uniforms);
  if (kind === 'grass') { Object.assign(u, LAWN_HOME); u.uRing = { value: new THREE.Vector4(...(o.ring || [0, 0, 0, 0])) }; u.uBlade = { value: new THREE.Vector3(...(o.blade || [0.045, 0.34, 0])) }; }
  if (o.detailMap) { o.detailMap.wrapS = o.detailMap.wrapT = THREE.RepeatWrapping; u.uDet = { value: o.detailMap }; u.uDetP = { value: new THREE.Vector2(o.detailMean || 0.5, b.detail) }; }
  if ((kind === 'grass' || kind === 'terrain') && !o.ground) throw new Error('cohesion: ' + kind + ' needs { ground: bakeGround(...) }');

  const leaf = kind === 'foliage' && !!o.map && !o.solid, D = { BT: F(b.T), BW: F(b.W), BRUSH: F(b.brush) }, on = (k, v) => { if (v) D[k] = ''; };
  on('LK_TERRAIN', kind === 'terrain'); on('LK_GRASS', kind === 'grass'); on('LK_FOLIAGE', kind === 'foliage'); on('LK_CANOPY', o.canopyTint); on('LK_ROCK', kind === 'rock'); on('LK_PLANT', o.plant);
  on('LK_HEIGHT_BYTES', o.ground?.heightBytes);
  on('LK_MAP', o.map); on('LK_KEEP', o.keep && pair); on('LK_AUTO', !pair && o.map); on('LK_TIP', o.tip); on('LK_VCOL', o.vertexColors); on('LK_GEO', o.geo); on('LK_VARY', o.vary); on('LK_EAVE', o.eave); on('LK_WINDOW', o.window);
  on('LK_GROUND', o.ground && kind !== 'terrain' && kind !== 'grass'); on('LK_DETAIL', o.detailMap); on('LK_WRAP', o.root === 'wrap'); on('LK_ROOTATTR', o.root === 'attribute'); on('LK_KGRASS', kind === 'grass' && o.kitGrass);
  if (kind === 'grass') D.BLADE_H = o.kitGrass ? 'aH' : 'uv.y';
  const defs = () => { const d = { ...D }; if (leaf && aa) d.LK_A2C = ''; return Object.entries(d).map(([k, v]) => `#define ${k} ${v}`).join('\n') + '\n'; };

  const m = new THREE.MeshLambertMaterial({ map: o.map || null, side: o.side ?? THREE.FrontSide, alphaTest: leaf ? o.alphaTest || 0.42 : 0, vertexColors: !!o.vertexColors });
  if (kind === 'terrain') m.extensions = { ...m.extensions, derivatives: true };
  if (leaf) { u.uP.value.w = m.alphaTest; m.alphaToCoverage = aa; }
  if (kind === 'grass') m.defines = { USE_UV: '' };
  m.name = 'lk-' + kind; m.userData.look = { kind, shade: L3(shd), auto: !pair, leaf, u };
  m.customProgramCacheKey = () => 'lk' + kind + defs();
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    let v = s.vertexShader, f = s.fragmentShader; const rep = (src, a, c) => { if (!src.includes(a)) throw new Error('cohesion: Lambert shader changed at ' + a); return src.replace(a, () => c); };
    v = rep(v, '#include <project_vertex>', kind === 'grass' ? VERT_GRASS : VERT_BODY);
    v = rep(v, '#include <worldpos_vertex>', '#ifdef USE_SHADOWMAP\n vec4 worldPosition = vec4(lkRecv, 1.);\n#endif');
    v = rep(v, '#include <fog_vertex>', '#include <fog_vertex>\n vWP = lkW.xyz;');
    s.vertexShader = defs() + VERT_HEAD + '\n' + v;
    for (const k of ['lights_lambert_fragment', 'lights_fragment_begin', 'lights_fragment_maps', 'lights_fragment_end', 'aomap_fragment', 'color_fragment']) f = f.replace(`#include <${k}>`, '');
    f = rep(f, '#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>');
    f = rep(f, '#include <map_fragment>', o.map ? 'vec4 tx = texture2D(map, vMapUv); diffuseColor.a = tx.a;' : '');
    f = rep(f, '#include <alphatest_fragment>', !leaf ? '' : `float lkA = 1.; { float cut = mix(uP.w, .28, smoothstep(6., 40., distance(vWP, cameraPosition)));
      #if defined(LK_CANOPY) && defined(USE_COLOR)
        // Open gaps along the textured edges of turning leaves.
        cut += .15 * smoothstep(.0, .26, vColor.r - vColor.g);
      #endif
      #ifdef LK_A2C
        lkA = clamp((tx.a - cut)/max(fwidth(tx.a), 1e-4) + .5, 0., 1.); if (lkA <= .02) discard;
      #else
        if (tx.a < cut) discard;
      #endif
      }`);
    if (kind === 'grass' || kind === 'foliage' || kind === 'terrain') f = rep(f, '#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal);');   // DoubleSide must not flip transferred normals
    f = rep(f, '#include <opaque_fragment>', FRAG_BODY);
    s.fragmentShader = defs() + FRAG_HEAD + '\n' + f;
  };
  cache.set(key, m); return m;
}

/** (+) pairMat from a palette slot. Remembers its recipe, so retint() can move it to another region. Slots with a natural second colour get their tip by themselves. */
const TIPS = { foliage: 'foliageTip', rock: 'rockTop', grassTip: null };
export function slotMat(kind, slot, opts = {}) {
  const region = opts.region || 'meadow', o = { ...opts }; let tip = o.tip;
  if (tip === undefined) tip = kind === 'foliage' || kind === 'rock' ? TIPS[slot] : null;
  if (slot === 'foliageAlt' && kind === 'foliage') { const p = pairOf(slot, region), w = P.lin(P.PAPER); o.tip = [P.mix3(p[0], w, 0.38), P.mix3(p[1], p[0], 0.4)]; }
  else o.tip = typeof tip === 'string' ? pairOf(tip, region) : tip || undefined;
  const m = pairMat(kind, pairOf(slot, region, o.accent || 0), o);
  m.userData.recipe ||= { kind, slot, opts: { ...opts } };
  return m;
}
const recipeMat = (r, change) => slotMat(r.kind, r.slot, { ...r.opts, ...change });
/** (+) Move everything unified under root to another region (and ground bake). Cheap: programs are shared, only uniforms differ. */
export function retint(root, { region, ground }) {
  root.traverse((n) => { const r = n.material && n.material.userData && n.material.userData.recipe; if (!r) return; const ch = { region }; if (ground && r.opts.ground) ch.ground = ground; n.material = recipeMat(r, ch); });
  return root;
}

// ---------- foliage ----------
/** Card (connected triangles) id per vertex, plus card centres. */
function cardsOf(g) {
  const p = g.attributes.position, n = p.count, root = new Int32Array(n), idx = g.index; for (let i = 0; i < n; i++) root[i] = i;
  const find = (i) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; }, at = idx ? (i) => idx.getX(i) : (i) => i, m = idx ? idx.count : n;
  for (let i = 0; i < m; i += 3) { const a = find(at(i)); root[find(at(i + 1))] = a; root[find(at(i + 2))] = a; }
  const map = new Map(), of = new Int32Array(n), cs = [];
  for (let i = 0; i < n; i++) { const r = find(i); let k = map.get(r); if (k === undefined) { map.set(r, k = cs.length); cs.push({ x: 0, y: 0, z: 0, n: 0 }); } of[i] = k; const c = cs[k]; c.x += p.getX(i); c.y += p.getY(i); c.z += p.getZ(i); c.n++; }
  for (const c of cs) { c.x /= c.n; c.y /= c.n; c.z /= c.n; }
  return { of, cs };
}
const d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2;
/**
 * Replace leaf-card normals by the normals of a few soft masses. Writes normal, aIn (0 core .. 1 edge), aClump (id 0..1, radius).
 * opts: { clumps:6, byHeight:false, reuse, seed }. Returns { centers, radii, extents, center }: pass it as `reuse` for LODs and to clumpBlobs.
 */
export function applyClumpNormals(geometry, center = null, { clumps = 6, byHeight = false, reuse = null, seed = 3 } = {}) {
  const g = geometry, p = g.attributes.position, { of, cs } = cardsOf(g), n = p.count; let C;
  if (reuse) C = reuse.centers.map((c) => c.clone());
  else if (byHeight) {
    let y0 = 1e9, y1 = -1e9; for (const c of cs) { y0 = Math.min(y0, c.y); y1 = Math.max(y1, c.y); } const k = Math.min(clumps, cs.length);
    C = []; for (let i = 0; i < k; i++) { const lo = y0 + (y1 - y0) * i / k, hi = lo + (y1 - y0) / k + 1e-4, s = new THREE.Vector3(); let q = 0; for (const c of cs) if (c.y >= lo - 1e-4 && c.y <= hi) { s.x += c.x; s.y += c.y; s.z += c.z; q++; } if (q) C.push(s.multiplyScalar(1 / q)); }
  } else {
    C = [new THREE.Vector3().copy(cs[seed % cs.length])];
    while (C.length < Math.min(clumps, cs.length)) { let best = cs[0], bd = -1; for (const e of cs) { let d = 1e9; for (const c of C) d = Math.min(d, d2(c, e)); if (d > bd) { bd = d; best = e; } } C.push(new THREE.Vector3().copy(best)); }
  }
  const near = (e) => { let b = 0, bd = 1e9; for (let i = 0; i < C.length; i++) { const d = byHeight ? Math.abs(C[i].y - e.y) : d2(C[i], e); if (d < bd) { bd = d; b = i; } } return b; };
  if (!reuse && !byHeight) for (let it = 0; it < 10; it++) { const S = C.map(() => [0, 0, 0, 0]); for (const e of cs) { const s = S[near(e)]; s[0] += e.x; s[1] += e.y; s[2] += e.z; s[3]++; } S.forEach((s, i) => s[3] && C[i].set(s[0] / s[3], s[1] / s[3], s[2] / s[3])); }
  const own = cs.map(near), v = new THREE.Vector3(), w = new THREE.Vector3(), all = center || (reuse && reuse.center) || new THREE.Box3().setFromBufferAttribute(p).getCenter(new THREE.Vector3());
  const R = C.map(() => 0.01), E = C.map(() => [0, 0, 0]);
  for (let i = 0; i < n; i++) { const k = own[of[i]]; v.fromBufferAttribute(p, i); R[k] = Math.max(R[k], v.distanceTo(C[k])); const e = E[k]; e[0] += (v.x - C[k].x) ** 2 + (v.z - C[k].z) ** 2; e[1] += (v.y - C[k].y) ** 2; e[2]++; }
  const ext = E.map((e, i) => (e[2] ? [Math.sqrt(e[0] / e[2]) * 1.22, Math.sqrt(e[1] / e[2]) * 1.7] : [R[i], R[i]]));
  const N = new Float32Array(n * 3), I = new Float32Array(n), A = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const k = own[of[i]]; v.fromBufferAttribute(p, i); I[i] = clamp(v.distanceTo(C[k]) / (R[k] * 0.92), 0.02, 1); A[i * 2] = (k + 0.5) / C.length; A[i * 2 + 1] = byHeight ? ext[k][0] : R[k];
    w.copy(v).sub(all); if (byHeight) { w.y = 0; } w.normalize(); v.sub(C[k]); if (byHeight) v.y *= 1.6; v.normalize().lerp(w, 0.4); v.y += byHeight ? 0.35 : 0.2; v.normalize(); N[i * 3] = v.x; N[i * 3 + 1] = v.y; N[i * 3 + 2] = v.z;
  }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aIn', new THREE.BufferAttribute(I, 1)); g.setAttribute('aClump', new THREE.BufferAttribute(A, 2));
  return { centers: C, radii: R, extents: ext, center: all.clone() };
}
/** Low-poly geometry of the clumps, for shadow casting. */
export function clumpBlobs(result, { detail = 1, scale = 1 } = {}) {
  const ico = new THREE.IcosahedronGeometry(1, detail), q = ico.attributes.position, k = q.count, pos = new Float32Array(result.centers.length * k * 3);
  result.centers.forEach((c, j) => { const [rx, ry] = result.extents[j]; for (let i = 0; i < k; i++) { const l = 1 + 0.16 * Math.sin(q.getX(i) * 5.1 + j * 2.3) * Math.cos(q.getZ(i) * 4.3 + j); pos.set([c.x + q.getX(i) * rx * l * scale, c.y + q.getY(i) * ry * l * scale, c.z + q.getZ(i) * rx * l * scale], (j * k + i) * 3); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
const NONE = [1, -1], shadowOnlyMat = new THREE.MeshBasicMaterial();
const hideG = (g) => { if (!g.userData.lkCaster) { g.userData.lkCaster = true; g.setDrawRange(...NONE); } return g; };
/** (+) Casts a shadow, is never drawn: no GL call in the main pass. Survives clone(). */
export class ShadowMesh extends THREE.Mesh {
  constructor(g, m = shadowOnlyMat) { super(g && hideG(g), m); this.castShadow = true; this.userData.lkShadow = true; }
  onBeforeShadow(r, o, c, sc, g) { g.setDrawRange(0, Infinity); } onAfterShadow(r, o, c, sc, g) { g.setDrawRange(...NONE); } raycast() {}
}
/** (+) The instanced form: new ShadowInstances(blobGeometry, count), then share instanceMatrix with the visible mesh. */
export class ShadowInstances extends THREE.InstancedMesh {
  constructor(g, count, matrix) { super(g && hideG(g), shadowOnlyMat, matrix ? 0 : count || 0); if (matrix) { this.instanceMatrix = matrix; this.count = count; } this.castShadow = true; this.userData.lkShadow = true; }
  onBeforeShadow(r, o, c, sc, g) { g.setDrawRange(0, Infinity); } onAfterShadow(r, o, c, sc, g) { g.setDrawRange(...NONE); } raycast() {}
}
export const foliageMat = ({ map, region = 'meadow', slot = 'foliage', wind = 1, alphaTest = 0.42, ...rest } = {}) => slotMat('foliage', slot, { side: THREE.DoubleSide, vary: true, ...rest, map, region, wind, alphaTest });

/** Plants, flowers and kit tufts: lit like the ground they stand on. Writes normal (mostly up) and aH (0 root .. 1 tip). */
function applyPlantNormals(g) {
  const p = g.attributes.position; g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), y0 = Math.max(0, b.min.y), hy = Math.max(b.max.y - y0, 0.05), r = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2 || 1, N = new Float32Array(p.count * 3), H = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) { const x = (p.getX(i) - c.x) / r * 0.45, z = (p.getZ(i) - c.z) / r * 0.45, l = Math.hypot(x, 1, z); N[i * 3] = x / l; N[i * 3 + 1] = 1 / l; N[i * 3 + 2] = z / l; H[i] = clamp((p.getY(i) - y0) / hy, 0, 1); }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aH', new THREE.BufferAttribute(H, 1));
}

// ---------- ground bake ----------
const jHash = (x, y) => { let a = (Math.fround(x * 0.1031)) % 1, b = (y * 0.1031) % 1, c = a; if (a < 0) a++; if (b < 0) b++; c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; const v = (a + b) * c; return v - Math.floor(v); };
// A scanline reuses the same four noise corners for many neighbouring
// pixels. Keep only the two active rows per octave, at the original precision.
function noiseStrip(x0, width, scale) {
  const start = Math.floor(x0 * scale), stride = Math.ceil(width * scale) + 2;
  const rows = new Float64Array(2 * stride), tags = [null, null];
  function row(j) {
    const k = j & 1, base = k * stride;
    if (tags[k] !== j) {
      for (let i = 0; i < stride; i++) rows[base + i] = jHash(start + i, j);
      tags[k] = j;
    }
    return base;
  }
  return (x, y) => {
    x *= scale; y *= scale;
    const i = Math.floor(x), j = Math.floor(y), p = row(j) + i - start, q = row(j + 1) + i - start;
    let u = x - i, v = y - j;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = rows[p], b = rows[p + 1], c = rows[q], d = rows[q + 1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
const SRGB = (() => { const t = new Uint8Array(4097); for (let i = 0; i <= 4096; i++) t[i] = Math.round(P.toSRGB((i / 4096) ** 2) * 255); return (v) => t[(Math.sqrt(v < 0 ? 0 : v > 1 ? 1 : v) * 4096) | 0]; })();   // sqrt spacing keeps the darks exact
const WK = ['path', 'sand', 'rock', 'grass'], FIELDS = ['ground', 'path', 'sand', 'rock', 'grassTip'];
/** (+) How much of the lawn grows in each region (1 = full). */
export const GRASS_DENSITY = { meadow: 1, highlands: 1, marsh: 0.85, badlands: 0.25, peak: 0.1, crown: 0.7 };
/**
 * Bake what the ground looks like, once, into textures that terrain, grass, rocks, walls and water all read.
 *  center {x,z}|[x,z]|Vector3, size metres (or [sx, sz]), res texels (keep size/res under 0.5 m)
 *  heightAt(x,z) -> metres.   regionAt(x,z) -> region id, or blend weights (array in REGION_IDS order / {id: w}); a plain string is fine too
 *  colorAt(x,z) -> null (region lawn) | { path, sand, rock, grass } weights 0..1 | [lit, shade] | one colour (gets an automatic shade)
 *  occluders [{ x, z, r, s }] or boxes [{ x, z, hx, hz, ry, r, s }].   glows [{ x, z, r, s }] (+) lamplight pools, lit by the clock's window level
 *  step (+) call the callbacks every n-th texel and interpolate, for slow height functions
 */
export function bakeGround(options) { return groundRows(options, false).next().value; }
// The rolling lawn is tiny and synchronous. For a full campus, allow input
// and rendering between batches without changing the finished textures.
export async function bakeGroundAsync(options) {
  const rows = groundRows(options, true);
  for (;;) {
    const next = rows.next();
    if (next.done) return next.value;
    await (globalThis.scheduler?.yield?.() ?? new Promise(resolve => setTimeout(resolve, 0)));
  }
}
function* groundRows({ center = [0, 0], size = 512, res = 1024, colorAt = null, heightAt = () => 0, regionAt = 'meadow', occluders = [], glows = [], step = 1, slopeRock = true, anisotropy = 4 } = {}, sliced) {
  installLook(); const t0 = performance.now();
  let deadline = t0 + 7;
  const cx = center.x ?? center[0], cz = center.z ?? center[center.length - 1], [sx, sz] = Array.isArray(size) ? size : [size, size], x0 = cx - sx / 2, z0 = cz - sz / 2, dx = sx / res, dz = sz / res, X = (i) => x0 + (i + 0.5) * dx, Z = (j) => z0 + (j + 0.5) * dz;
  // region palette on a coarse grid; hard ids are blurred over about 40 m
  const PG = 65, FN = FIELDS.length * 6 + 1, RI = P.REGION_IDS, wg = new Float32Array(PG * PG * RI.length); let hard = false;
  for (let j = 0; j < PG; j++) for (let i = 0; i < PG; i++) { const r = typeof regionAt === 'function' ? regionAt(x0 + sx * i / (PG - 1), z0 + sz * j / (PG - 1)) : regionAt, o = (j * PG + i) * RI.length; if (typeof r === 'string') { hard = true; wg[o + Math.max(0, RI.indexOf(r))] = 1; } else RI.forEach((id, k) => { wg[o + k] = (r[id] ?? r[k]) || 0; }); }
  if (hard && typeof regionAt === 'function') for (let pass = 0; pass < 2; pass++) { const rad = Math.max(1, Math.round(10 / (sx / (PG - 1)))), src = wg.slice(); for (let j = 0; j < PG; j++) for (let i = 0; i < PG; i++) for (let k = 0; k < RI.length; k++) { let s = 0, q = 0; for (let b = -rad; b <= rad; b++) for (let a = -rad; a <= rad; a++) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= PG || v >= PG) continue; s += src[(v * PG + u) * RI.length + k]; q++; } wg[(j * PG + i) * RI.length + k] = s / q; } }
  const flat = RI.map((id) => { const a = []; for (const f of FIELDS) for (const c of P.slotPair(f, id)) a.push(...P.lin(c)); a.push(GRASS_DENSITY[id]); return a; }), pg = new Float32Array(PG * PG * FN);
  for (let q = 0; q < PG * PG; q++) { let sum = 0; for (let k = 0; k < RI.length; k++) sum += wg[q * RI.length + k]; for (let k = 0; k < RI.length; k++) { const w = wg[q * RI.length + k] / (sum || 1); if (w) for (let f = 0; f < FN; f++) pg[q * FN + f] += flat[k][f] * w; } }
  // heights
  const st = Math.max(1, step | 0), hr = Math.ceil(res / st) + 3, hg = new Float32Array(hr * hr);
  for (let j = 0; j < hr; j++) {
    if (sliced && !(j % 16) && performance.now() >= deadline) { yield; deadline = performance.now() + 7; }
    const z = Z((j - 1) * st);
    for (let i = 0; i < hr; i++) hg[j * hr + i] = heightAt(X((i - 1) * st), z);
  }
  const hAt = st === 1 ? (i, j) => hg[(j + 1) * hr + i + 1] : (i, j) => { const u = i / st + 1, v = j / st + 1, a = Math.max(0, Math.floor(u)), b = Math.max(0, Math.floor(v)), s = u - a, t = v - b, o = b * hr + a; return (hg[o] * (1 - s) + hg[o + 1] * s) * (1 - t) + (hg[o + hr] * (1 - s) + hg[o + hr + 1] * s) * t; };
  const lit = new Uint8Array(res * res * 4), shd = new Uint8Array(res * res * 4), nor = new Uint16Array(res * res * 4), half = THREE.DataUtils.toHalfFloat, pal = new Float32Array(FN), rowC = new Array(Math.ceil(res / st) + 1), zero = half(0);
  const hexes = new Map(), toLin = (c) => { if (typeof c !== 'string') return L3(c); let v = hexes.get(c); if (!v) hexes.set(c, v = P.lin(c)); return v; };
  const broad = noiseStrip(x0, sx, .045), mottling = noiseStrip(x0, sx, .17), grain = noiseStrip(x0, sx, .9);
  const constant = typeof regionAt === 'string';
  if (constant) pal.set(pg.subarray(0, FN));
  for (let j = 0; j < res; j++) {
    if (sliced && !(j % 4) && performance.now() >= deadline) { yield; deadline = performance.now() + 7; }
    paintRow(j);
  }
  function paintRow(j) {
    for (let i = 0; i < res; i++) {
    const x = X(i), z = Z(j), o = (j * res + i) * 4, fu = (i + 0.5) / res * (PG - 1), fv = (j + 0.5) / res * (PG - 1), a = fu | 0, b = fv | 0, u = fu - a, v = fv - b, q0 = (b * PG + a) * FN, q1 = q0 + FN, q2 = q0 + PG * FN, q3 = q2 + FN;
    if (!constant) for (let f = 0; f < FN; f++) pal[f] = (pg[q0 + f] * (1 - u) + pg[q1 + f] * u) * (1 - v) + (pg[q2 + f] * (1 - u) + pg[q3 + f] * u) * v;
    const nx = (hAt(i - 1, j) - hAt(i + 1, j)) / (2 * dx), nz = (hAt(i, j - 1) - hAt(i, j + 1)) / (2 * dz), nl = 1 / Math.hypot(nx, 1, nz);
    nor[o] = half(nx * nl); nor[o + 1] = half(nz * nl); nor[o + 2] = zero; nor[o + 3] = half(hAt(i, j));
    const n = 0.65 * broad(x,z) + 0.35 * mottling(x,z), k = 0.30 * sstep(0.50, 0.62, n), edge = grain(x,z) - 0.5; let c = null, gr = 1, A0, A1, A2, S0, S1, S2;
    A0 = pal[0] + (pal[24] - pal[0]) * k; A1 = pal[1] + (pal[25] - pal[1]) * k; A2 = pal[2] + (pal[26] - pal[2]) * k; S0 = pal[3] + (pal[27] - pal[3]) * k; S1 = pal[4] + (pal[28] - pal[4]) * k; S2 = pal[5] + (pal[29] - pal[5]) * k;
    if (colorAt) { const ci = (i / st) | 0; if (j % st === 0 && i % st === 0) { const r = colorAt(x, z); rowC[ci] = r && WK.some((k) => r[k] !== undefined) ? { path: r.path, sand: r.sand, rock: r.rock, grass: r.grass, w: 1 } : r; } c = rowC[ci]; }
    const over = (f, w) => { if (!(w > 0)) return; w = sstep(0.38, 0.62, w + edge * 0.3 * (w < 1 ? 1 : 0)); if (!w) return; A0 += (pal[f] - A0) * w; A1 += (pal[f + 1] - A1) * w; A2 += (pal[f + 2] - A2) * w; S0 += (pal[f + 3] - S0) * w; S1 += (pal[f + 4] - S1) * w; S2 += (pal[f + 5] - S2) * w; gr *= 1 - w; };
    if (c) { if (c.w) { over(12, c.sand); over(6, c.path); over(18, c.rock); if (c.grass !== undefined) gr *= c.grass; } else { const l = toLin(isPair(c) ? c[0] : c), s = isPair(c) ? toLin(c[1]) : P.autoShade(l); [A0, A1, A2] = l; [S0, S1, S2] = s; } }
    if (slopeRock) { const w = 1 - sstep(0.755, 0.82, nl + edge * 0.10); if (w > 0) over(18, w); }
    lit[o] = SRGB(A0); lit[o + 1] = SRGB(A1); lit[o + 2] = SRGB(A2); shd[o] = SRGB(S0); shd[o + 1] = SRGB(S1); shd[o + 2] = SRGB(S2); shd[o + 3] = gr * 255;
    }
  }
  const splat = (q, put) => { const s = q.s ?? CONTACT.strength, r = q.r, ex = q.hx !== undefined ? Math.hypot(q.hx, q.hz) + r : r, cs = Math.cos(q.ry || 0), sn = Math.sin(q.ry || 0);
    const i0 = clamp(Math.floor((q.x - ex - x0) / dx), 0, res), i1 = clamp(Math.ceil((q.x + ex - x0) / dx), 0, res), j0 = clamp(Math.floor((q.z - ex - z0) / dz), 0, res), j1 = clamp(Math.ceil((q.z + ex - z0) / dz), 0, res);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { let ux = X(i) - q.x, uz = Z(j) - q.z; if (q.hx !== undefined) { const a = ux * cs - uz * sn, b = ux * sn + uz * cs; ux = Math.max(0, Math.abs(a) - q.hx); uz = Math.max(0, Math.abs(b) - q.hz); } const d = 1 - Math.hypot(ux, uz) / r; if (d > 0) put((j * res + i) * 4, s * d * d * (3 - 2 * d)); } };
  for (const q of occluders) splat(q, (o, k) => { lit[o + 3] = 255 - (255 - lit[o + 3]) * (1 - k); });
  if (glows.length) { const gl = new Float32Array(res * res); for (const q of glows) splat({ s: 1, ...q }, (o, k) => { gl[o >> 2] = Math.min(1, gl[o >> 2] + k); }); for (let i = 0; i < gl.length; i++) if (gl[i]) nor[i * 4 + 2] = half(gl[i]); }
  // tips, coarse: they only change with the region
  const tl = new Uint8Array(PG * PG * 4), ts = new Uint8Array(PG * PG * 4); for (let q = 0; q < PG * PG; q++) { for (let k = 0; k < 3; k++) { tl[q * 4 + k] = SRGB(pg[q * FN + 24 + k]); ts[q * 4 + k] = SRGB(pg[q * FN + 27 + k]); } tl[q * 4 + 3] = pg[q * FN + 30] * 255; ts[q * 4 + 3] = 255; }
  const tex = (data, w, srgb, mip) => { const t = new THREE.DataTexture(data, w, w, THREE.RGBAFormat, srgb ? THREE.UnsignedByteType : THREE.HalfFloatType); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = !!mip; if (mip) t.anisotropy = anisotropy; t.needsUpdate = true; return t; };
  const G = { lit: tex(lit, res, true, true), shade: tex(shd, res, true, true), normal: tex(nor, res, false, false), tipLit: tex(tl, PG, true), tipShade: tex(ts, PG, true), rect: new THREE.Vector4(x0, z0, sx, sz) };
  G.uniforms = { uGL: { value: G.lit }, uGS: { value: G.shade }, uGN: { value: G.normal }, uTL: { value: G.tipLit }, uTS: { value: G.tipShade }, uGR: { value: G.rect } };
  G.dispose = () => ['lit', 'shade', 'normal', 'tipLit', 'tipShade'].forEach((k) => G[k].dispose()); G.ms = Math.round(performance.now() - t0);
  /** (+) Take over another bake: every material already bound to this ground follows. */
  G.adopt = (B) => { for (const k in B.uniforms) G.uniforms[k].value = B.uniforms[k].value; for (const k of ['lit', 'shade', 'normal', 'tipLit', 'tipShade', 'rect']) G[k] = B[k]; return G; };
  return G;
}

// ---------- terrain and grass ----------
export const terrainMat = (ground, { detailMap = null, detailMean = 0.5, geo = false } = {}) => pairMat('terrain', ['#ffffff', '#ffffff'], { ground, detailMap, detailMean, geo, vertexColors: geo });     // geo: shaded by the mesh itself, vertex colour = the rock of its banks
/** opts.root: 'matrix' (default: root = origin of the instance), 'attribute' (vec3 aRoot), 'wrap' (used by grassField). fadeFrom/fadeTo shrink blades with distance in 'wrap'. */
export const grassMat = ({ ground, region, wind = 1, fadeFrom = GRASS.sinkFrom, fadeTo = GRASS.sinkTo, root, ring, blade, kitGrass } = {}) =>
  pairMat('grass', ['#ffffff', '#ffffff'], { ground, wind, side: THREE.DoubleSide, root, ring: ring && [ring[0], ring[1], ring[2] ? fadeFrom : 0, 0], blade, kitGrass, fadeTo });
/**
 * (+) The whole lawn as one draw per ring, no CPU work per frame: blades wrap around the camera in the vertex shader and read height, colour, normal and contact from the bake.
 * Add .group to the scene. density: 1 = low, QUALITY.high.grassMul on high. setRadius(m) for the performance ladder.
 */
export function grassField({ ground, density = 1, wind = 1, radius = GRASS.sinkTo } = {}) {
  const group = new THREE.Group(), rings = []; group.name = 'lk-grass'; let from = 0, seed = 1234567; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  GRASS.rings.forEach((r, k) => {
    const last = k === GRASS.rings.length - 1, S = r.to * 2 + 4, n = Math.round(r.perM2 * density * S * S), g = new THREE.InstancedBufferGeometry(), rows = (r.tris - 1) / 2, pos = [], uv = [], idx = [];
    for (let i = 0; i <= rows; i++) { const h = i / (rows + 1), w = 0.5 * (1 - 0.45 * h * h) * (i ? 1 : 0.8); pos.push(-w, h, 0, w, h, 0); uv.push(0, h, 1, h); if (i) { const b = i * 2; idx.push(b - 2, b - 1, b, b - 1, b + 1, b); } } pos.push(0, 1, 0); uv.push(0.5, 1); const t = rows * 2; idx.push(t, t + 1, t + 2);
    const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = R(); a[i * 4 + 1] = R(); a[i * 4 + 2] = R(); a[i * 4 + 3] = R() * 6.2832; }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aBlade', new THREE.InstancedBufferAttribute(a, 4)); g.setIndex(idx); g.instanceCount = n;
    const m = new THREE.Mesh(g, grassMat({ ground, wind, root: 'wrap', ring: [from, r.to, last ? 1 : 0], blade: [r.width, r.height, 0] })); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; m.raycast = () => {}; m.renderOrder = 1; group.add(m); rings.push({ m, from, to: r.to, n }); from = r.to;
  });
  const F0 = {
    group, count: rings.reduce((s, r) => s + r.n, 0),
    setRadius(d) {
      for (const r of rings) {
        r.m.visible = r.from < d;
        if (!r.m.visible) continue;
        const u = r.m.material.userData.look.u.uRing.value;
        u.y = Math.min(r.to, d);
        u.z = d <= r.to ? Math.max(r.from, d - 12) : 0;
        // VERT_GRASS wraps seeds over a square of side 2*radius+4. Keep
        // seeds per square metre stable as the quality ladder shrinks it.
        const side = (2 * u.y + 4) / (2 * r.to + 4);
        r.m.geometry.instanceCount = Math.round(r.n * side * side);
      }
    },
    dispose() { rings.forEach((r) => r.m.geometry.dispose()); group.removeFromParent(); },
  };
  F0.setRadius(radius); return F0;
}

// ---------- rocks, buildings ----------
export const rockMat = ({ region = 'meadow', map = null, slot = 'rock', ground = null, ...rest } = {}) => slotMat('rock', slot, { vary: true, ...rest, region, map, ground });
export const buildingMat = ({ region = 'meadow', map = null, slot = 'plaster', ground = null, ...rest } = {}) => slotMat('building', slot, { ...rest, region, map, ground });

// ---------- water and sky ----------
const RAY_VERT = GLSL.common + 'varying vec3 vWP; void main(){ vec4 w = modelMatrix*vec4(position, 1.); vWP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }';
const waters = new Map();
/** Flat water at `level`, on any horizontal mesh. Depth, shore and foam come from the baked height, so it needs no scene copy. Draw it after the opaque world. */
/** own: the mesh brings its depth as attribute aD (many levels in one mesh) instead of reading the baked ground. */
export function waterMat({ ground, level = 0, region = 'meadow', own = false } = {}) {
  installLook(); const key = idOf(ground) + level + idOf(region) + region + (own ? 'own' : ''); if (waters.has(key)) return waters.get(key);
  const W = regionOf(region).water, c = (k) => ({ value: new THREE.Vector3(...L3(W[k])) });
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uLK: LOOK, uGN: ground.uniforms.uGN, uGR: ground.uniforms.uGR, uLevel: { value: level }, uA: c('shallow'), uB: c('mid'), uC: c('deep'), uF: c('foam') }, defines: own ? { OWN: '' } : {}, vertexShader: own ? RAY_VERT.replace('varying vec3 vWP;', 'attribute float aD; varying float vD; varying vec3 vWP;').replace('main(){', 'main(){ vD = aD;') : RAY_VERT,
    fragmentShader: GLSL.common + GLSL.noise + `
    #ifdef OWN
    varying float vD;
    #endif
    uniform sampler2D uGN; uniform vec4 uGR; uniform float uLevel; uniform vec3 uA, uB, uC, uF; varying vec3 vWP;
    void main(){ vec2 p = vWP.xz; float t = uLK[7].z, near; vec3 ray = vWP - cameraPosition; float dist = length(ray); vec3 V = -ray/dist; near = 1. - smoothstep(30., 110., dist);
      #ifdef OWN
      if (vD < -.02) discard; float d = max(vD, 0.);
      #else
      float d = uLevel - texture2D(uGN, (p - uGR.xy)/uGR.zw).a; if (d < -.02) discard;
      #endif
      vec2 dr = uLK[7].xy*t; float a = lkNoise(p*.55 + dr*.22), b = lkNoise(p*1.7 - dr*.31 + a*1.5), wob = (a - .5)*.7 + (b - .5)*.25;
      vec3 c = mix(uA, uB, smoothstep(.2, 1.4, d + wob*.55)); c = mix(c, uC, smoothstep(1.8, 6., d + wob*1.6));
      c = mix(c, uA, .16*smoothstep(.60, .66, a*.55 + b*.45)*near);                                                     // flat painted ripple shapes
      c *= mix(uLK[1].rgb, uLK[0].rgb, .8);
      vec3 N = normalize(vec3((a - .5)*.10 + (b - .5)*.10, 1., (lkNoise(p*1.7 + 9.1 + dr*.27) - .5)*.18)*vec3(near*.8 + .2, 1., near*.8 + .2));
      float fr = pow(1. - max(dot(N, V), 0.), 4.)*.5; vec3 R = reflect(-V, N); R.y = abs(R.y); c = mix(c, lkSky(normalize(R)), fr);
      float al = mix(.60, .96, smoothstep(0., 1.6, d)); al = max(al, fr);
      float n = lkNoise(p*2.3 + dr*.15), ph = fract(t*.11 + lkNoise(p*.13)*.8), ln = mix(.95, .08, ph);                       // one broken line drifting shoreward
      float foam = 1. - smoothstep(.10, .13, d + (n - .5)*.09); foam = max(foam, (1. - smoothstep(.028, .045, abs(d - ln + (n - .5)*.12)))*step(.42, lkNoise(p*.9 + 3.7))*smoothstep(0., .25, ph)*(1. - smoothstep(.8, 1., ph))*near);
      c = mix(c, uF*mix(uLK[1].rgb, uLK[0].rgb, .85), foam*.92); al = max(al, foam*.95);
      vec2 cell = p*vec2(1.6, 3.2) + dr*.4; float gl = step(.955, lkHash(floor(cell)))*step(.55, lkHash(floor(cell) + floor(t*2.2)*.37)); vec2 q = abs(fract(cell) - .5);
      gl *= step(q.x*1.1 + q.y*2.4, .42)*smoothstep(.55, .92, dot(normalize(vec3(R.x, .12, R.z)), normalize(vec3(uLK[4].x, .12, uLK[4].z))))*uLK[0].w*(1. - smoothstep(60., 140., dist))*smoothstep(.4, 1., d);
      c += uLK[3].rgb*${F(P.EMISSIVE.glint)}*gl; al = max(al, gl);
      gl_FragColor = vec4(lkAir(c, ray, vWP.y), al); }` });
  m.name = 'lk-water'; waters.set(key, m); return m;
}
/** Sky for a unit sphere or box around the camera: no depth, drawn first, follows the camera by itself. Set mesh.frustumCulled = false, renderOrder = -10. */
let skyM = null;
export function skyMat() {
  installLook(); return skyM ||= Object.assign(new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { uLK: LOOK }, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*vec4(mat3(viewMatrix)*position, 1.); gl_Position.z = gl_Position.w*.99999; }',
    fragmentShader: GLSL.common + GLSL.noise + `varying vec3 vD;
    void main(){ vec3 d = normalize(vD), s = uLK[4].xyz; vec3 c = lkSky(d); float m = dot(d, s), nt = uLK[4].w, up = smoothstep(.02, .30, d.y);
      c += uLK[3].rgb*(pow(max(m, 0.), 40.)*.10 + pow(max(m, 0.), 600.)*.30)*(1. - nt*.4);
      float r = mix(.99990, .99965, nt); vec3 disc = mix(uLK[3].rgb*${F(P.EMISSIVE.sunDisc)}, vec3(1.55, 1.6, 1.75), nt);
      c = mix(c, disc, smoothstep(r - .00006, r, m)*max(uLK[0].w, .15));
      if (nt > .01 && d.y > .02) { vec2 g = d.xz/(1. + d.y)*13.; vec2 i = floor(g), f = fract(g) - .5; float h = lkHash(i + 4.2); vec2 o = vec2(lkHash(i + 11.), lkHash(i + 23.)) - .5;
        float sz = h > .985 ? .085 : h > .95 ? .055 : .035; float tw = .75 + .25*sin(uLK[7].z*1.7 + h*90.); c += vec3(.92, .95, 1.)*step(.62, h)*(1. - smoothstep(sz*.6, sz, length(f - o*.8)))*nt*tw*up*1.1; }
      float ra = abs(dot(d, normalize(vec3(.30, .93, -.22))) - .900), arc = smoothstep(-.35, .75, dot(normalize(d.xz + 1e-4), normalize(vec2(-.5, -.86))));          // the pale ring: memory of the fallen star
      c = mix(c, vec3(1., .879, .631), (1. - smoothstep(.0012, .0030, ra) + .30*(1. - smoothstep(.0, .010, ra)))*arc*mix(.10, .35, nt)*up);
      gl_FragColor = vec4(c + (lkHash(gl_FragCoord.xy) - .5)/255., 1.); }` }), { name: 'lk-sky' });
}

// ---------- palette remap ----------
const avgCache = new WeakMap();
/** Alpha-weighted mean colour (linear) and mean display-space luma of a texture. */
function average(tex) {
  const im = tex && tex.image; if (!im) return null; if (avgCache.has(im)) return avgCache.get(im); let out = null;
  try { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 32, 32); const d = x.getImageData(0, 0, 32, 32).data, s = [0, 0, 0]; let w = 0, y = 0;
    for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; if (a < 0.1) continue; const l = [0, 1, 2].map((k) => P.toLinear(d[i + k] / 255)); for (let k = 0; k < 3; k++) s[k] += l[k] * a; y += P.luma(l) ** 0.4545 * a; w += a; } if (w) out = { color: s.map((v) => v / w), mean: y / w }; } catch (e) { console.warn('cohesion: cannot read texture ' + (tex.name || ''), e.message); }
  avgCache.set(im, out); return out;
}
const warned = new Set(), LEAFY = new Set(['foliage', 'foliageAlt', 'accent', 'grassTip']);
/** kit material -> cached look material. o: { kind (manifest), region, ground, slots, slot, accent, alt } */
function convert(mat, o) {
  const ud = mat.userData || {}; if (ud.look || ud.lkInk) return mat;
  const K = KIT[mat.name], region = o.region || 'meadow', map = mat.map || null; let slot = o.slot || (o.slots && o.slots[mat.name]) || (K && K.slot);
  if (!slot) {
    if (!warned.has(mat.name)) { warned.add(mat.name); console.warn(`cohesion: no palette slot for material "${mat.name}", using its average colour`); }
    const a = average(map), tint = [mat.color.r, mat.color.g, mat.color.b], c = (a ? a.color : [1, 1, 1]).map((v, i) => clamp(v * tint[i], 0.03, 0.85));
    return pairMat(o.kind === 'beast' ? 'beast' : 'prop', [c, P.autoShade(c)], { map, mean: a && a.mean, side: mat.side, alphaTest: mat.alphaTest || 0 });
  }
  if (slot === 'foliage' && o.alt) slot = 'foliageAlt';
  const mean = (K && K.mean) || (map && average(map)?.mean) || 0.5, keep = K && K.keep, plantKind = o.kind === 'plant' || o.kind === 'flower' || o.kind === 'grass';
  if (LEAFY.has(slot)) {
    const plant = plantKind || slot !== 'foliage' && slot !== 'foliageAlt' || mat.name === 'MI_Vine', tex = map || null;
    if (mat.name === 'Grass' && o.ground) return grassMat({ ground: o.ground, kitGrass: true });
    return slotMat('foliage', slot, { region, map: tex, mean, side: THREE.DoubleSide, vary: true, plant, solid: mat.name === 'Mushrooms' || mat.name === 'Grass', keep: slot === 'accent' ? 0.12 : 0, detail: slot === 'accent' ? 0.30 : plant ? 0.14 : 0, accent: o.accent || 0, ground: slot === 'accent' || mat.name === 'MI_Vine' ? null : plant ? o.ground : null, tip: slot === 'accent' || mat.name === 'MI_Vine' ? null : slot === 'grassTip' ? undefined : slot === 'foliageAlt' ? undefined : 'foliageTip' });
  }
  if (slot.startsWith('bark.')) return slotMat('bark', slot, { region, map, mean, ground: o.ground });
  if (slot === 'rock') return slotMat('rock', slot, { region, map, mean, vary: true, ground: o.ground });
  const cloth = slot.startsWith('cloth'), building = o.kind === 'building-piece';
  return slotMat(building ? 'building' : 'prop', slot, { region, map: slot === 'glassDay' ? null : map, mean, keep, detail: keep ? 0.12 + keep * 0.6 : undefined, vertexColors: !!(keep && mat.vertexColors), side: cloth ? THREE.DoubleSide : THREE.FrontSide,
    ground: building ? o.ground : null, eave: building && slot === 'plaster', window: slot === 'glassDay' });
}
/** Material -> the matching cached look material. Texture -> a luma-normalised CanvasTexture in the slot's lit colour (for unlit uses such as sprites or distant cards). */
export function remapToPalette(src, regionId = 'meadow', slot = null, opts = {}) {
  if (!src.isTexture) return convert(src, { region: regionId, slot, ...opts });
  const im = src.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), a = average(src), mean = (a && a.mean) || 0.5, l = pairOf(slot || 'foliage', regionId)[0];
  for (let i = 0; i < d.data.length; i += 4) { const y = P.luma([0, 1, 2].map((k) => P.toLinear(d.data[i + k] / 255))) ** 0.4545, k = 1 + clamp(y / mean - 1, -1, 1) * 0.10; for (let q = 0; q < 3; q++) d.data[i + q] = SRGB(l[q] * k); }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = src.flipY; t.wrapS = src.wrapS; t.wrapT = src.wrapT; t.name = (src.name || 'tex') + '-' + regionId; return t;
}

// ---------- ink ----------
const inks = new Map(), hulls = new WeakMap();
/** Hull line material, constant pixels in clip space. kind = LINES key; shade = the surface's shade colour, or null when the geometry carries `aShd`. */
export function inkMat(kind = 'prop', shade = '#6b6488') {
  installLook(); const L = LINES[kind] || LINES.prop, c = shade ? L3(shade) : null, key = kind + (c ? c.map((v) => v.toFixed(3)).join() : '*'); if (inks.has(key)) return inks.get(key);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, uniforms: { uLK: LOOK, uShd: { value: new THREE.Vector3(...(c || [0, 0, 0])) } }, defines: c ? {} : { LK_ASHD: '' },
    vertexShader: `#include <common>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n${GLSL.common}
    uniform vec3 uShd; varying vec3 vRay, vShd; varying float vPx;
    #ifdef LK_ASHD
    attribute vec3 aShd;
    #endif
    void main(){ vec3 objectNormal = normal;
      #include <morphnormal_vertex>
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      vec3 transformed = position;
      #include <morphtarget_vertex>
      #include <skinning_vertex>
      vec4 w = vec4(transformed, 1.); vec3 n = objectNormal;
      #ifdef USE_INSTANCING
      w = instanceMatrix*w; n = mat3(instanceMatrix)*n;
      #endif
      vec4 mv = modelViewMatrix*w; float p = lkInkPx(${F(L.px)}, ${F(L.far)}, -mv.z); vPx = p; vRay = mv.xyz*mat3(viewMatrix);
      #ifdef LK_ASHD
      vShd = aShd;
      #else
      vShd = uShd;
      #endif
      if (p < ${F(LINE_RULE.minPx)}) { gl_Position = vec4(2., 2., 2., 1.); return; }
      gl_Position = projectionMatrix*mv; n = normalize(normalMatrix*n); gl_Position.xy += n.xy/max(length(n.xy), .25)*p*2./uLK[8].yz*gl_Position.w; }`,
    fragmentShader: GLSL.common + `varying vec3 vRay, vShd; varying float vPx; void main(){ vec3 c = mix(vShd*uLK[1].rgb, lkInk(vShd), smoothstep(${F(LINE_RULE.minPx)}, ${F(LINE_RULE.minPx * 2)}, vPx)); gl_FragColor = vec4(lkAir(c, vRay, cameraPosition.y + vRay.y), 1.); }` });
  m.name = 'lk-ink-' + kind; m.userData.lkInk = true; inks.set(key, m); return m;
}
/** Position + normals averaged over coincident vertices, so the hull stays closed on hard edges. Keeps skinning and morphs. */
function hullOf(g) {
  if (hulls.has(g)) return hulls.get(g);
  const p = g.attributes.position; if (!g.attributes.normal) g.computeVertexNormals(); const nn = g.attributes.normal, sums = new Map(), keys = new Array(p.count);
  for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 2000) + '_' + Math.round(p.getY(i) * 2000) + '_' + Math.round(p.getZ(i) * 2000); keys[i] = k; let s = sums.get(k); if (!s) sums.set(k, s = [0, 0, 0]); s[0] += nn.getX(i); s[1] += nn.getY(i); s[2] += nn.getZ(i); }
  const a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const s = sums.get(keys[i]), l = Math.hypot(...s) || 1; a.set([s[0] / l, s[1] / l, s[2] / l], i * 3); }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', p); h.setAttribute('normal', new THREE.BufferAttribute(a, 3)); for (const k of ['skinIndex', 'skinWeight', 'aShd']) if (g.attributes[k]) h.setAttribute(k, g.attributes[k]);
  if (g.index) h.setIndex(g.index); if (g.morphAttributes.position) { h.morphAttributes.position = g.morphAttributes.position; h.morphTargetsRelative = g.morphTargetsRelative; } h.boundingSphere = g.boundingSphere; h.boundingBox = g.boundingBox; hulls.set(g, h); return h;
}
/** Ink one mesh, skinned mesh or instanced mesh. Returns the hull (a child of the mesh). */
export function addInk(mesh, kind = 'prop', shade = null) {
  const old = mesh.children.find((c) => c.userData.isOutline && c.userData.lkInkHull); if (old) return old;
  const look = mesh.material.userData && mesh.material.userData.look, own = mesh.geometry.attributes.aShd, s = shade || (look && !look.auto ? look.shade : P.autoShade(mesh.material.color ? L3(mesh.material.color) : [0.4, 0.38, 0.5])), m = inkMat(kind, own && !shade ? null : s), g = hullOf(mesh.geometry); let h;
  if (mesh.isInstancedMesh) { h = new THREE.InstancedMesh(g, m, 0); h.instanceMatrix = mesh.instanceMatrix; h.count = mesh.count; h.boundingSphere = mesh.boundingSphere; }
  else if (mesh.isSkinnedMesh) { h = new THREE.SkinnedMesh(g, m); h.bindMode = mesh.bindMode; h.bind(mesh.skeleton, mesh.bindMatrix); if (mesh.morphTargetInfluences) { h.morphTargetInfluences = mesh.morphTargetInfluences; h.morphTargetDictionary = mesh.morphTargetDictionary; } }
  else h = new THREE.Mesh(g, m);
  h.userData.isOutline = h.userData.lkInkHull = true; h.castShadow = h.receiveShadow = false; h.matrixAutoUpdate = false; h.frustumCulled = mesh.frustumCulled; h.raycast = () => {}; mesh.add(h); return h;
}

// ---------- whole models ----------
const CLUMPS = { tree: 6, pine: 5, bush: 3 };
const INKED = { 'building-piece': 'building', prop: 'prop', beast: 'beast', weapon: 'weapon' };
/**
 * Convert a glTF subtree in place. opts: { kind, region, ink:true, ground, clumps, reuse }
 * (+) slots {materialName: slot} (e.g. { MI_RoundTiles: 'roof2' }), alt: second foliage colour, accent: 0..2 flower colour, merge: one mesh per material and one hull.
 * Leaves its clump result in root.userData.clumps: pass that as `reuse` for the model's LODs. Geometry shared between clones is processed once.
 */
export function unifyModel(root, { kind = 'prop', region = 'meadow', ink = true, ground = null, clumps, reuse = null, slots, alt, accent, merge = false } = {}) {
  installLook(); const list = []; root.updateWorldMatrix(true, true); root.traverse((n) => { if (n.isMesh && !n.userData.isOutline && !n.userData.lkShadow) list.push(n); });
  const o = { kind, region, ground, slots, alt, accent };
  if (kind === 'beast') {
    root.traverse((n) => { if (!n.isMesh) return; const mats = Array.isArray(n.material) ? n.material : [n.material];
      if (n.userData.isOutline && !n.userData.lkInkHull) { if (ink && n.parent && n.parent.material) { const p = n.parent.material, c = p.color ? L3(p.color) : [0.4, 0.38, 0.5]; n.material = inkMat('beast', P.autoShade(c)); n.userData.lkInkHull = true; } return; }
      if (mats.some((m) => m.transparent || m.blending === THREE.AdditiveBlending)) return;
      n.castShadow = n.receiveShadow = true;
      if (!Array.isArray(n.material) && !n.material.isMeshToonMaterial && !n.material.isMeshBasicMaterial && !n.material.isShaderMaterial) { const m = n.material; n.material = m.map ? pairMat('beast', null, { map: m.map, side: m.side, alphaTest: m.alphaTest || 0, detail: 0 }) : pairMat('beast', [L3(m.color), P.autoShade(L3(m.color))], { side: m.side }); }
      if (ink && !n.userData.noOutline && !n.children.some((c) => c.userData.isOutline) && !Array.isArray(n.material)) addInk(n, 'beast'); });
    return root;
  }
  let result = reuse; const size = new THREE.Vector3(), scl = new THREE.Vector3();
  for (const n of list) {
    const src = n.material, name = src.name, g = n.geometry, look = src.userData && src.userData.look; if (look) continue; const m = convert(src, o), lk = m.userData.look, plant = m.userData.recipe && m.userData.recipe.opts.plant;
    if (lk.kind === 'foliage' && !plant) {
      if (!g.userData.lkClumps) g.userData.lkClumps = applyClumpNormals(g, null, { clumps: clumps || (/Twisted/.test(name) && kind === 'tree' ? 7 : CLUMPS[kind] || 4), byHeight: kind === 'pine', reuse: result });
      result = g.userData.lkClumps; g.userData.lkBlobs ||= clumpBlobs(result);
      if (!n.children.some((c) => c.userData.lkShadow)) n.add(new ShadowMesh(g.userData.lkBlobs));
      n.castShadow = false; n.receiveShadow = true;
    } else if (lk.kind === 'foliage' || lk.kind === 'grass') { if (!g.userData.lkPlant) { if (kind === 'bush') { const p = g.attributes.position; g.setAttribute('aH', new THREE.BufferAttribute(new Float32Array(p.count).fill(1), 1)); } else applyPlantNormals(g); g.userData.lkPlant = true; } n.castShadow = false; n.receiveShadow = true; }
    else {
      n.castShadow = n.receiveShadow = true; if (m.userData.recipe && m.userData.recipe.slot === 'glassDay') n.castShadow = false;
      if (m.userData.recipe && m.userData.recipe.opts.eave && !g.attributes.aEave) { g.computeBoundingBox(); const h = g.boundingBox.max.y, p = g.attributes.position, a = new Float32Array(p.count); if (h > 2.7 && h < 3.3) for (let i = 0; i < p.count; i++) a[i] = p.getY(i); g.setAttribute('aEave', new THREE.BufferAttribute(a, 1)); }
    }
    n.material = m;
  }
  if (merge) mergeStatic(root, { ink });
  if (ink) { const L = []; root.traverse((n) => { if (n.isMesh && !n.userData.isOutline && !n.userData.lkShadow) L.push(n); });
    for (const n of L) { const lk = n.material.userData.look; if (!lk || lk.leaf || lk.kind === 'foliage' || lk.kind === 'grass' || lk.kind === 'bark') continue; if (n.userData.lkNoInk) continue; const r = n.material.userData.recipe; if (r && r.slot === 'glassDay') continue;
      let k = INKED[kind]; if (lk.kind === 'rock') { n.geometry.computeBoundingBox(); n.geometry.boundingBox.getSize(size); n.getWorldScale(scl); k = size.y * scl.y > 1.5 ? 'rock' : null; } if (k) addInk(n, k); } }
  if (result) root.userData.clumps = result; root.userData.unified = { kind, region }; return root;
}
const ITEMS = { position: 3, normal: 3, uv: 2, color: 3, aIn: 1, aClump: 2, aH: 1, aEave: 1, aSeed: 1, aShd: 3 };
/** (+) Merge a static subtree (a house, a fence run) into one mesh per material, plus one ink mesh for all of it when unifyModel adds the lines. Call through unifyModel({ merge: true }). */
export function mergeStatic(root, { ink = true } = {}) {
  root.updateWorldMatrix(true, true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), groups = new Map(), gone = [], M = new THREE.Matrix4(), N3 = new THREE.Matrix3(), v = new THREE.Vector3();
  root.traverse((n) => { if (!n.isMesh || n.isSkinnedMesh || n.isInstancedMesh || Array.isArray(n.material) || n === root) return; const k = n.userData.lkShadow ? 'shadow' : n.userData.isOutline ? null : n.material.uuid; if (!k) { gone.push(n); return; } if (!groups.has(k)) groups.set(k, []); groups.get(k).push(n); gone.push(n); });
  const out = [], hull = [];
  const build = (list, names, shades) => {
    let nv = 0, ni = 0; for (const n of list) { nv += n.geometry.attributes.position.count; ni += n.geometry.index ? n.geometry.index.count : n.geometry.attributes.position.count; }
    const A = {}; for (const k of names) A[k] = new Float32Array(nv * ITEMS[k]); const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let vo = 0, io = 0;
    list.forEach((n) => { const g = n.geometry, c = g.attributes.position.count; M.multiplyMatrices(inv, n.matrixWorld); N3.getNormalMatrix(M); const e = n.matrixWorld.elements, seed = jHash(Math.round(e[12] * 20) * 1.7 + 3.1, Math.round(e[14] * 20) * 2.3 + Math.round(e[13] * 20) * 7.9) * 0.98 + 0.01;
      for (const k of names) { const s = ITEMS[k], a = A[k], t = g.attributes[k]; if (k === 'aSeed') { a.fill(seed, vo, vo + c); continue; } if (k === 'aShd') { const q = shades(n); for (let i = 0; i < c; i++) a.set(q, (vo + i) * 3); continue; } if (!t) { if (k === 'color') a.fill(1, vo * 3, (vo + c) * 3); continue; }
        for (let i = 0; i < c; i++) { if (s === 3) { v.fromBufferAttribute(t, i); if (k === 'position') v.applyMatrix4(M); else if (k === 'normal') v.applyMatrix3(N3).normalize(); a[(vo + i) * 3] = v.x; a[(vo + i) * 3 + 1] = v.y; a[(vo + i) * 3 + 2] = v.z; } else { a[(vo + i) * s] = t.getX(i); if (s === 2) a[(vo + i) * 2 + 1] = t.getY(i); } } }
      const q = g.index ? g.index.count : c, flip = M.determinant() < 0; for (let i = 0; i < q; i++) { const j = flip && i % 3 ? i + (i % 3 === 1 ? 1 : -1) : i; idx[io + i] = vo + (g.index ? g.index.getX(j) : j); } vo += c; io += q; });
    const g = new THREE.BufferGeometry(); for (const k of names) g.setAttribute(k, new THREE.BufferAttribute(A[k], ITEMS[k])); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); return g; };
  for (const [k, list] of groups) {
    if (k === 'shadow') { out.push(new ShadowMesh(build(list, ['position', 'normal']))); continue; }
    const has = new Set(['aSeed']); for (const n of list) for (const a in n.geometry.attributes) if (ITEMS[a]) has.add(a); const mat = list[0].material, r = mat.userData.recipe, lk = mat.userData.look; if (!mat.vertexColors) has.delete('color'); if (!mat.map) has.delete('uv');
    const m = new THREE.Mesh(build(list, [...has]), mat); m.castShadow = list[0].castShadow; m.receiveShadow = true; m.userData.lkNoInk = true; out.push(m); if (lk && !lk.leaf && lk.kind !== 'foliage' && lk.kind !== 'grass' && lk.kind !== 'bark' && !(r && r.slot === 'glassDay') && !(r && r.slot === 'rope')) hull.push(...list.filter((n) => !n.userData.lkNoInk));
  }
  let inkMesh = null; if (ink && hull.length) { const g = build(hull, ['position', 'normal', 'aShd'], (n) => n.material.userData.look.shade); const kind = hull[0].material.userData.look.kind; inkMesh = new THREE.Mesh(hullOf(g), inkMat(LINES[kind] ? kind : 'prop', null)); inkMesh.userData.isOutline = inkMesh.userData.lkInkHull = true; inkMesh.raycast = () => {}; }
  for (const n of gone) n.removeFromParent(); for (const m of out) root.add(m); if (inkMesh) root.add(inkMesh); return root;
}

// ---------- heroes ----------
/**
 * Bring a VRM hero (MToon) into the scene's light. Lights themselves belong to render.js; this owns shade colour, rim, line width and the shadow rule.
 * update(time, inShade 0..1, dt): time = look.time (timeAt result).
 */
export function bridgeHero(vrmRoot) {
  installLook(); const H = P.HERO, mats = [], undo = [], dim = { value: 1 }, seen = new Set(), at = new THREE.Vector3(); let probe = null, dist = LINE_RULE.refDist, vh = 900;
  vrmRoot.traverse((n) => { if (!n.isMesh) return; const was = [n.castShadow, n.receiveShadow]; n.castShadow = true; n.receiveShadow = false; undo.push(() => { [n.castShadow, n.receiveShadow] = was; }); probe ||= n;
    for (const m of Array.isArray(n.material) ? n.material : [n.material]) {
      if (!m || seen.has(m)) continue; seen.add(m); if (!m.isMToonMaterial) continue;
      const keep = { shade: m.shadeColorFactor.clone(), rim: m.parametricRimColorFactor.clone(), mode: m.outlineWidthMode, width: m.outlineWidthFactor, line: m.outlineColorFactor.clone(), mix: m.outlineLightingMixFactor, obc: m.onBeforeCompile, key: m.customProgramCacheKey, fog: m.fog, toony: m.shadingToonyFactor, shift: m.shadingShiftFactor };
      const HL = P.HERO_LOOK, line = m.isOutline || /outline/i.test(m.name), hair = !line && /hair/i.test(m.name), eye = !line && /eye(iris|highlight|white|extra)/i.test(m.name), faceSkin = /face.*skin/i.test(m.name), bodySkin = !line && !faceSkin && /skin/i.test(m.name), cloth = !line && !hair && !eye && !/face|eye|mouth|brow|skin/i.test(m.name);
      keep.base = keep.shade.clone(); if (cloth || bodySkin) keep.base.setRGB(keep.shade.r * HL.warm[0], keep.shade.g * HL.warm[1], keep.shade.b * HL.warm[2]);
      if (cloth) m.shadingToonyFactor = Math.max(keep.toony, HL.toonCloth); else if (bodySkin) m.shadingToonyFactor = Math.max(keep.toony, HL.toonSkin); else if (hair) m.shadingToonyFactor = Math.max(keep.toony, HL.toonHair);
      if (eye) m.shadingShiftFactor = Math.min(keep.shift, HL.eyeShift);
      m.fog = true; m.parametricRimColorFactor.setRGB(0, 0, 0); m.uniforms.uDim = dim; m.uniforms.uLK = LOOK;
      m.onBeforeCompile = function (s, r) { keep.obc.call(m, s, r); const a = 'vec3 col = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;'; if (!s.fragmentShader.includes(a)) return; s.uniforms.uDim = dim; s.uniforms.uLK = LOOK;
        s.fragmentShader = GLSL.common + 'uniform float uDim;\n' + s.fragmentShader.replace(a, () => a + `
  #ifndef OUTLINE
  {
    vec3 nw = normalize(normal*mat3(viewMatrix));
    float fr = 1. - saturate(dot(normalize(vViewPosition), normal));
    float toward = dot(nw, uLK[4].xyz);
    // Keep the painted folds visible in shade. A narrow warm transition
    // separates the key plane from the cool sky reflection.
    float day = saturate(uLK[0].w);
    // Soften the key on skin and let skylight fill the shadow side in overcast weather.
    float form = toward + .16*nw.y;
    float key = mix(.5, smoothstep(${faceSkin || bodySkin ? '-.28, .48' : '-.04, .24'}, form), day);
    float turn = 4.*key*(1.-key)*day;
    ${hair || cloth ? `col *= mix(vec3(.73,.78,.96),vec3(1.16,1.09,1.02),key);
    col += diffuseColor.rgb*(mix(.065*uLK[6].rgb,vec3(.035,.05,.10),.55)*(1.-key) + vec3(.08,.035,.012)*turn*day);` : ''}
    ${faceSkin || bodySkin ? `// Peach bounce on the shadow cheek and the underside of the hands.
    float bounce = (1.-key)*(.65 + .35*saturate(-nw.y))*(1.-fr);
    col += diffuseColor.rgb*uLK[6].rgb*(.085*(1.-key)*saturate(nw.y+.45));
    col += diffuseColor.rgb*(vec3(.18,.105,.095)*bounce + vec3(.085,.024,.012)*turn)*(.38+.62*day);` : ''}
    ${eye ? `// Preserve the dark pupil and the painted reflections under the brow.
    col += diffuseColor.rgb*diffuseColor.rgb*(.06+.09*day);` : ''}
    vec3 edgeColor = mix(diffuseColor.rgb, vec3(1.,.93,.86), ${hair ? '.55' : cloth ? '.34' : '.18'});
    float edge = smoothstep(.38,.78,fr) * smoothstep(-.25,.46,toward);
    col += edgeColor*uLK[9].rgb*(${faceSkin ? '.32*' : ''}uLK[9].w*edge);
    ${hair ? `// Anchor the sheen to world up so looking down does not slide it across the bangs.
    float arc = nw.y + .12*toward;
    float silk = smoothstep(.16,.40,arc)*(1.-smoothstep(.41,.65,arc));
    float glint = smoothstep(.32,.39,arc)*(1.-smoothstep(.40,.46,arc));
    vec3 sheen = mix(diffuseColor.rgb,vec3(.96,.87,1.),.38);
    col += sheen*((.68*silk+.58*glint)*${P.HERO_LOOK.hairBand.toFixed(3)}*(.28+.72*day)*(.5+.5*key));` : ''}
  }
  #endif
  col *= uDim;`); };
      m.customProgramCacheKey = () => keep.key.call(m) + (hair ? '|lkhero|lkhair' : faceSkin ? '|lkhero|lkface' : cloth ? '|lkhero|lkcloth' : bodySkin ? '|lkhero|lkskin' : eye ? '|lkhero|lkeye' : '|lkhero'); m.needsUpdate = true;
      const face = /face|eye|mouth|brow|skin/i.test(m.name); if (line) { m.outlineWidthMode = 'screenCoordinates'; m.outlineColorFactor.setRGB(...P.mix3(P.lin(P.INK), P.mix3([0, 0, 0], L3(keep.base), LINE_RULE.shadeDark), HL.lineInk)); m.outlineLightingMixFactor = 0.6; }
      mats.push({ m, keep, face: /face/i.test(m.name) || face && !/body/i.test(m.name), line });
    } });
  if (probe) { const old = probe.onBeforeRender; probe.onBeforeRender = function (r, s, cam, ...a) { vrmRoot.getWorldPosition(at); at.y += 1.2; dist = at.distanceTo(cam.position); vh = P.PACK[34] || 900; old.call(this, r, s, cam, ...a); }; undo.push(() => { probe.onBeforeRender = old; }); }
  const px = (k) => { const L = LINES[k], w = L.px * (P.PACK[35] || 1) * Math.min((LINE_RULE.refDist / Math.max(dist, 0.1)) ** LINE_RULE.falloff, LINE_RULE.maxScale) * (1 - sstep(L.far * 0.6, L.far, dist)); return w < LINE_RULE.minPx ? 0 : w; };   // at 900 px height, so 2*px/900 holds at any height
  return {
    materials: mats.map((e) => e.m),
    update(time, inShade = 0, dt = 0.016) {
      const target = 1 - (1 - H.inShade) * clamp(inShade, 0, 1); dim.value += (target - dim.value) * (dt > 0 ? 1 - Math.exp(-dt * 3 / H.easeSec) : 1);
      const K = P.PACK, wH = 2 * px('hero') / 900, wF = 2 * px('heroFace') / 900;
      for (const { m, keep, face, line } of mats) {
        const r = (i) => clamp(K[4 + i] / Math.max(K[i], 1e-3), H.shadeClamp[0], H.shadeClamp[1]); m.shadeColorFactor.setRGB(keep.base.r * r(0), keep.base.g * r(1), keep.base.b * r(2));
        if (line) m.outlineWidthFactor = keep.width > 0 ? (face ? wF : wH) : 0;
      }
    },
    dispose() { for (const { m, keep } of mats) { m.shadeColorFactor.copy(keep.shade); m.parametricRimColorFactor.copy(keep.rim); m.outlineWidthMode = keep.mode; m.outlineWidthFactor = keep.width; m.outlineColorFactor.copy(keep.line); m.outlineLightingMixFactor = keep.mix; m.onBeforeCompile = keep.obc; m.customProgramCacheKey = keep.key; m.fog = keep.fog; m.shadingToonyFactor = keep.toony; m.shadingShiftFactor = keep.shift; m.needsUpdate = true; } undo.forEach((f) => f()); },
  };
}

// ---------- foreign materials ----------
/**
 * Opt one existing material into the shared shade and air without replacing it. Chains onBeforeCompile and the program key.
 * MeshToonMaterial + { lit, shade }: an authored pair instead of lkAutoShade (textures keep their detail). Lambert, Phong and Standard lose their own lighting and take lkShade.
 */
export function shadowTint(material, { lit = null, shade = null, kind = 'beast' } = {}) {
  installLook(); const m = material, obc = m.onBeforeCompile, key = m.customProgramCacheKey, authored = !!(lit && shade), b = BANDS[kind], ratio = new THREE.Vector3(1, 1, 1);
  if (authored) { const a = L3(lit), s = L3(shade); ratio.set(...a.map((v, i) => s[i] / Math.max(v, 1e-3))); }
  if (m.userData.lkTint) { m.userData.lkTint.value.copy(ratio); return m; } const u = m.userData.lkTint = { value: ratio };
  const sh = authored ? 'uLkRatio*' : '';
  m.onBeforeCompile = function (s, r) {
    obc.call(this, s, r); Object.assign(s.uniforms, { uLK: LOOK, uLkRatio: u }); const head = GLSL.common + 'uniform vec3 uLkRatio;\n';
    if (m.isMeshToonMaterial) { if (authored) s.fragmentShader = head + s.fragmentShader.replace('#include <lights_toon_pars_fragment>', () => THREE.ShaderChunk.lights_toon_pars_fragment.replace('lkAutoShade( material.diffuseColor )', 'uLkRatio * material.diffuseColor')); return; }
    if (!s.fragmentShader.includes('normal_fragment_begin') || !s.fragmentShader.includes('#include <opaque_fragment>')) return;
    s.fragmentShader = head + s.fragmentShader.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>').replace('#include <opaque_fragment>', () => `
      outgoingLight = lkShade(diffuseColor.rgb, ${authored ? sh + 'diffuseColor.rgb' : 'lkAutoShade(diffuseColor.rgb)'}, lkBand(dot(normalize(normal*mat3(viewMatrix)), uLK[4].xyz), lkFirm(getShadowMask()), ${F(b.T)}, ${F(b.W)}, 0.)) + totalEmissiveRadiance;
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = function () { return (key ? key.call(this) : '') + '|lktint' + (authored ? 1 : 0) + kind; }; m.fog = true; m.needsUpdate = true; return m;
}
