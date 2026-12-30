// =============================================================================
// Lumenreach — anime/env/sky.js
// Painted sky for the game: a gradient dome that ends in exactly the haze colour the land fades to, sun, moon, stars, brushed high
// wisps, the Hollow (the hole the star fell out of, and its relit state), and one instanced draw of big relit cumulus sprites.
// The noise tile and the cloud atlas (stored as normals, so one atlas is lit for every hour) are generated once; no image files.
// =============================================================================
import * as THREE from 'three';
import { GLSL } from '../../characters/look/palette.js';
import { LOOK } from '../../characters/look/hooks.js';
import { onRestored } from '../daylight/restored.js';

const TAU = Math.PI * 2;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// -----------------------------------------------------------------------------
// Tiling noise texture: R broad fbm · G medium fbm · B fine fbm · A long streaks
// -----------------------------------------------------------------------------
function createNoiseTexture(size = 256) {
  const layer = (seed, fx, fy, octaves) => {
    const r = rng(seed), out = new Float32Array(size * size);
    let amp = 1;
    for (let o = 0; o < octaves; o++, fx *= 2, fy *= 2, amp *= 0.5) {
      const lat = new Float32Array(fx * fy);
      for (let i = 0; i < lat.length; i++) lat[i] = r();
      for (let y = 0; y < size; y++) {
        const v = (y / size) * fy, y0 = Math.floor(v), ty = v - y0, sy = ty * ty * ty * (ty * (ty * 6 - 15) + 10), y1 = (y0 + 1) % fy;
        for (let x = 0; x < size; x++) {
          const u = (x / size) * fx, x0 = Math.floor(u), tx = u - x0, sx = tx * tx * tx * (tx * (tx * 6 - 15) + 10), x1 = (x0 + 1) % fx;
          const a = lat[y0 * fx + x0] + (lat[y0 * fx + x1] - lat[y0 * fx + x0]) * sx;
          const b = lat[y1 * fx + x0] + (lat[y1 * fx + x1] - lat[y1 * fx + x0]) * sx;
          out[y * size + x] += (a + (b - a) * sy) * amp;
        }
      }
    }
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < out.length; i++) { if (out[i] < lo) lo = out[i]; if (out[i] > hi) hi = out[i]; }
    for (let i = 0; i < out.length; i++) out[i] = (out[i] - lo) / (hi - lo);
    return out;
  };
  const R = layer(11, 4, 4, 5), G = layer(23, 9, 9, 4), B = layer(37, 24, 24, 3), A = layer(53, 3, 14, 4);
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    data[i * 4] = R[i] * 255; data[i * 4 + 1] = G[i] * 255; data[i * 4 + 2] = B[i] * 255; data[i * 4 + 3] = A[i] * 255;
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

// -----------------------------------------------------------------------------
// Cloud atlas, baked once on the GPU: 2 x 4 cells of 512 x 256 px, each a heap of
// round puffs. RG = surface normal, B = crease (0 deep fold .. 1 open), A = density
// (0.5 = edge). Storing normals lets one atlas be relit for every hour of the day.
// -----------------------------------------------------------------------------
const ATLAS_COLS = 2, ATLAS_ROWS = 4, PUFFS = 40, CLOUD_BASE = 0.3;

const BAKE_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform vec4 uP[${PUFFS}];
uniform float uSeed;
float h21(vec2 p){ vec3 a = fract(vec3(p.xyx) * .1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
vec2 h22(vec2 p){ vec3 a = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); a += dot(a, a.yzx + 33.33); return fract((a.xx + a.yz) * a.zy); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return vn(p)*.53 + vn(p*2.03+7.1)*.28 + vn(p*4.1+3.7)*.19; }
// smooth cellular bumps: xy = soft offset from the nearest feature points, z = distance
vec3 bumps(vec2 p){
  vec2 i = floor(p), f = fract(p); vec3 s = vec3(0.); float ws = 0.;
  for (int y=-1; y<=1; y++) for (int x=-1; x<=1; x++) {
    vec2 g = vec2(float(x), float(y)); vec2 d = f - g - h22(i + g); float l = length(d);
    float w = exp(-l * 11.); s += w * vec3(d, l); ws += w; }
  return s / ws;
}
void main(){
  vec2 p = vec2((vUv.x - .5) * 4., vUv.y * 2.);
  vec2 q = p + (vec2(fbm(p*1.6 + uSeed), fbm(p*1.6 + uSeed + 19.7)) - .5) * .30;
  q += (vec2(vn(p*7. + uSeed), vn(p*7. + uSeed + 5.3)) - .5) * .05;
  vec3 b1 = bumps(q * 3.4 + uSeed), b2 = bumps(q * 7.7 + uSeed + 9.);
  vec3 n = vec3(0.); float ws = 0., top = 0., ds = 0.;
  for (int i = 0; i < ${PUFFS}; i++) {
    vec4 c = uP[i]; vec2 d = q - c.xy; float l = length(d); float r = c.w;
    float k = min(l / r, 1.);
    float nz = sqrt(max(0., 1. - k*k));
    float h = l < r ? c.z + r * nz : c.z - (l - r) * 3.;
    float w = exp(h * 13.);
    n += w * vec3(d / max(l, r), nz); ws += w; top = max(top, w);
    ds += exp((r - l) * 15.);
  }
  n /= ws;
  float crease = smoothstep(.28, .85, top / ws);
  float dens = log(max(ds, 1e-20)) / 15.;
  dens += (.42 - b1.z) * .15 + (.42 - b2.z) * .07;
  n.xy += b1.xy * .62 + b2.xy * .34;
  crease *= .45 + .55 * smoothstep(.75, .25, b1.z);
  // soft, slightly ragged flat base
  dens = min(dens, (q.y - ${CLOUD_BASE.toFixed(2)} + (fbm(p*3. + uSeed) - .5) * .16) * .75);
  n = normalize(n);
  float a = clamp(.5 + dens * 1.25, 0., 1.);
  vec2 e = min(vUv, 1. - vUv); a *= smoothstep(0., .03, min(e.x * 2., e.y));
  gl_FragColor = vec4(n.xy * .5 + .5, crease, a);
}`;

/** Seeded puff heap that stays inside one cell (x -2..2, y 0..2). shape: 0 heap, 1 tower, 2 long bank, 3 flat puffy strip. */
function cloudPuffs(seed, shape) {
  const r = rng(seed), list = [];
  const W = [1.35, 1.05, 1.6, 1.62][shape], H = [1.05, 1.45, 0.78, 0.45][shape];
  const lean = (r() - 0.5) * 0.7, ph = r() * 6.28;
  const env = (x) => {
    const k = clamp01(1 - Math.pow(Math.abs(x / W - lean * 0.35 * (1 - Math.abs(x / W))), shape === 1 ? 1.5 : 2.2));
    return H * k * (0.74 + 0.26 * Math.sin(x * 4.1 + ph));
  };
  for (let i = 0; i < PUFFS; i++) {
    const big = i < PUFFS * 0.4;
    const x = (big ? (i / (PUFFS * 0.4 - 1)) * 2 - 1 + (r() - 0.5) * 0.16 : r() * 2 - 1) * W;
    const top = Math.max(0.1, env(x));
    let rad = big ? 0.2 + top * 0.3 : 0.1 + r() * 0.17 * (0.6 + top);
    let y = CLOUD_BASE + (big ? top * (0.35 + 0.3 * r()) : top * (0.3 + 0.75 * Math.sqrt(r())));
    rad = Math.min(rad, 0.55);
    y = Math.min(y, 1.86 - rad);
    const cx = Math.max(-1.86 + rad, Math.min(1.86 - rad, x));
    list.push(new THREE.Vector4(cx, y, (big ? 0 : 0.16 + r() * 0.2) - y * 0.12, rad));
  }
  return list;
}

function createCloudAtlas(renderer) {
  const rt = new THREE.WebGLRenderTarget(1024, 1024, {
    depthBuffer: false, stencilBuffer: false, generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter,
  });
  const shapes = [0, 1, 2, 0, 1, 2, 3, 3];
  const cells = shapes.map((s, i) => cloudPuffs(977 + i * 131, s));
  const bake = () => {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uP: { value: cells[0] }, uSeed: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: BAKE_FRAG, depthTest: false, depthWrite: false, toneMapped: false,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    quad.frustumCulled = false;
    const s = new THREE.Scene(); s.add(quad);
    const cam = new THREE.Camera();
    const prev = renderer.getRenderTarget(), auto = renderer.autoClear;
    renderer.autoClear = false;
    const w = 1024 / ATLAS_COLS, h = 1024 / ATLAS_ROWS;
    for (let i = 0; i < cells.length; i++) {
      mat.uniforms.uP.value = cells[i];
      mat.uniforms.uSeed.value = 3.7 + i * 11.3;
      rt.viewport.set((i % ATLAS_COLS) * w, Math.floor(i / ATLAS_COLS) * h, w, h);
      rt.scissor.copy(rt.viewport);
      renderer.setRenderTarget(rt);
      renderer.render(s, cam);
    }
    rt.viewport.set(0, 0, 1024, 1024); rt.scissor.set(0, 0, 1024, 1024);
    renderer.setRenderTarget(prev);
    renderer.autoClear = auto;
    quad.geometry.dispose(); mat.dispose();
  };
  bake(); onRestored(renderer, bake);
  return { rt, bake };
}

// -----------------------------------------------------------------------------
// Dome: rotation only, at depth 1, drawn after the opaque world so hidden sky costs nothing
// -----------------------------------------------------------------------------
const DOME_VERT = `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix*vec4(mat3(viewMatrix)*position, 1.); gl_Position.z = gl_Position.w*.999999; }`;
const DOME_FRAG = /* glsl */`
${GLSL.common}
varying vec3 vDir;
uniform sampler2D uNoise; uniform vec3 uLit, uSunDir, uMoonDir, uMoonX, uMoonY, uHollowDir; uniform float uSunRadius, uMoonRadius, uWind, uSunVis, uMoonVis, uWisp, uRelit, uFlash, uStarK;
uniform mat3 uStarRot;
uniform float uClear, uEarth, uLayer; uniform vec3 uPole, uShade;
#define uTime uLK[7].z
float h12(vec2 p){ vec3 a = fract(vec3(p.xyx)*.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y)*a.z); }
vec3 h32(vec2 p){ vec3 a = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); a += dot(a, a.yxz + 33.33); return fract((a.xxy + a.yzz) * a.zyx); }
// stars on the six faces of a cube: even density, no poles
vec3 stars(vec3 d, float n, float keep, float size){
  vec3 a = abs(d); vec2 uv; float f;
  if (a.x >= a.y && a.x >= a.z) { uv = d.yz / a.x; f = d.x > 0. ? 0. : 1.; }
  else if (a.y >= a.z) { uv = d.xz / a.y; f = d.y > 0. ? 2. : 3.; }
  else { uv = d.xy / a.z; f = d.z > 0. ? 4. : 5.; }
  uv = (atan(uv) * .63662 + .5) * n; // atan evens out the cell size across a face
  vec2 id = floor(uv) + f * 101. + n; vec3 r = h32(id);
  if (r.z > keep) return vec3(0.);
  vec3 r2 = h32(id + 57.3);
  vec2 q = fract(uv) - (.2 + .6 * r.xy); float l = length(q);
  float mag = .35 + .65 * r2.x * r2.x;
  float tw = .72 + .28 * sin(uTime * (1.2 + 2.6 * r2.y) + r2.z * 6.28);
  float core = smoothstep(size * mag, size * mag * .25, l);
  float halo = exp(-l * l / (size * size * 6.)) * smoothstep(.2, .04, l) * .30 * step(.84, r2.x);
  return mix(vec3(.72, .82, 1.), vec3(1., .9, .74), r2.y) * (core + halo) * mag * tw;
}
void main(){
  vec3 d = normalize(vDir), key = uLK[3].rgb; float y = d.y, up = max(y, 0.), above = smoothstep(.0, .05, y), px = length(fwidth(d))*.75, night = uLK[4].w;
  float brush = texture2D(uNoise, d.xz/(up + .35)*.16 + uWind*.02).r - .5;
  vec3 e = normalize(vec3(d.x, up + brush*.07*smoothstep(.02, .3, up), d.z)), col = lkSky(e);
  float sd = dot(d, uSunDir), side = max(sd, 0.);
  col += key*(pow(side, 22.)*.12 + pow(side, 5.)*.05)*uSunVis*above;
  // A narrow band of afterglow follows the actual sun even after it sets.
  float twilight = (1. - smoothstep(.025, .22, abs(uSunDir.y)))*uEarth*uClear;
  float band = (1. - smoothstep(.015, .24, up))*smoothstep(-.02, .035, y);
  col = mix(col, vec3(1.25, .39, .16), twilight*band*pow(side, 4.)*.78);
  float star = uStarK*smoothstep(.02, .30, y);
  if (star > .01) { vec3 s = uStarRot*d; float rv = uEarth>.5 ? dot(d,uPole) : s.x*.62 + s.y*.48 - s.z*.62, dust = texture2D(uNoise, s.xy*.55 + .3).r, river = exp(-rv*rv*16.)*smoothstep(.22, .85, dust + .12), lane = exp(-(rv + .03)*(rv + .03)*260.)*texture2D(uNoise, s.yz*.9).g;
    col += vec3(.20, .22, .52)*river*(1. - lane*.7)*star*.32; if(uEarth<.5)col += (stars(s, 24., .42, .052)*1.5 + stars(s, 64., .26 + river*.5, .095)*.8)*star; }
  float md = dot(d, uMoonDir);
  if (uMoonVis > .001 && md > .8) { float rad=uMoonRadius;
    vec2 m = vec2(dot(d, uMoonX), dot(d, uMoonY))/rad; float ml = length(m), aa = max(px/rad, .012), disc = 1. - smoothstep(1. - aa, 1. + aa, ml), seas = smoothstep(.44, .60, texture2D(uNoise, m*.13 + .62).r), limb = smoothstep(.55, 1., length(m - vec2(-.30, .26)));
    vec3 mc = mix(vec3(1.25, 1.16, .92), vec3(.34, .42, .74), seas*.55 + limb*.30);
    float glowK = 1.;
    if (uEarth>.5) {
      vec3 face = m.x*uMoonX + m.y*uMoonY - sqrt(max(0.,1.-ml*ml))*uMoonDir;
      float q = dot(face,uSunDir);
      float lit = smoothstep(-aa,aa,q);
      glowK = .5-.5*dot(uSunDir,uMoonDir);
      mc = mix(col*.76+vec3(.008,.012,.023),mc*(.76+.24*max(q,0.)),lit);
    }
    col += vec3(.075, .145, .31)*exp(-ml*.18)*glowK*uMoonVis*above*(1. - disc);
    col += vec3(.30, .40, .80)*exp(-ml*.62)*.40*glowK*uMoonVis*(1. - disc)*above; col = mix(col, mc, disc*uMoonVis*above); }
  if (uSunVis > .001 && sd > .5) { float radius=uSunRadius, an = length(cross(d,uSunDir))/radius, aa = max(px/radius, .01), disc = 1. - smoothstep(1. - aa, 1. + aa, an), vis = uSunVis*smoothstep(-.002, .055, y);
    if(uEarth>.5){
      // Angular scattering around the true photosphere. Keep the Moon
      // in front, even at new moon when its lit face is turned away.
      float sep=length(uMoonDir-uSunDir);
      float lunar=1.-smoothstep(uMoonRadius-px,uMoonRadius+px,length(d-uMoonDir));
      float overlap=clamp((uMoonRadius+radius-sep)/(2.*radius),0.,1.);
      float uncovered=1.-min(overlap,pow(min(1.,uMoonRadius/radius),2.));
      float h=max(0.,an-1.);
      vec3 warm=mix(vec3(1.,.42,.14),vec3(1.,.87,.60),smoothstep(.01,.33,uSunDir.y));
      col+=vis*warm*uncovered*(.70*exp(-h*.32)+.25*exp(-h*.06));
      col=mix(col,vec3(.012,.019,.042),lunar*vis*(1.-smoothstep(2.,4.,sep/radius)));
      vis*=1.-lunar;
      col=mix(col,vec3(1.,.96,.84),vis*uncovered*.66*exp(-h*.76));
      col=mix(col,key*2.6+.5,disc*vis);
    }else{
    col = mix(col, key*1.25, clamp((exp(-(an - 1.)*.85)*.60 + exp(-an*.16)*.26)*vis, 0., 1.)); col = mix(col, key*2.6 + .5, disc*vis); } }
  if (y > .04 && uWisp > .01) { vec2 c = d.xz/(y + .16), u = vec2(c.x*.82 + c.y*.57, c.y*.82 - c.x*.57), bend = vec2(0., texture2D(uNoise, u*.045 + uWind*.05).r - .5);
    float streak = texture2D(uNoise, u*vec2(.075, .10) + bend*.22 + vec2(uWind*.32, 0.)).a, patchy = texture2D(uNoise, u*.034 + vec2(uWind*.16, .41)).r, fine = texture2D(uNoise, u*vec2(.26, .52) + bend*.5 + vec2(uWind*.6, 0.)).a;
    float w = smoothstep(.50, .92, streak*.72 + fine*.28 + (patchy - .5)*.62); col = mix(col, mix(uLit, key, .25*pow(side, 6.)), w*uWisp*smoothstep(.05, .30, y)); }
  // Low cloud deck on Earth. One sample of the existing noise tile fills the
  // space above the drifting heaps, even when low quality omits the high sprites.
  if (uLayer > .25 && y > .0) {
    vec2 uv = d.xz * (.16 / (up + .10)) + vec2(.27, .09)*uWind;
    vec3 n = texture2D(uNoise, uv).rgb;
    float mass = dot(n, vec3(.56, .32, .12));
    float edge = .78 - .52*smoothstep(.25, 1., uLayer);
    float cover = max(smoothstep(edge-.08, edge+.08, mass), smoothstep(.84, .99, uLayer));
    float light = .10 + .64*(1.-mass) + .18*(n.b-.5) + .12*side*uClear;
    vec3 deck = mix(uShade, uLit, light*(1.-.42*night));
    col = mix(col, deck, cover*smoothstep(.0, .12, y));
  }
  // the Hollow: a ragged gap where a piece of the sky came down, hairline cracks running from it; relit, it glows like an ember of dawn
  float hz = dot(d, uHollowDir);
  if (hz > .6 && uEarth < .5) { vec3 t1 = normalize(cross(uHollowDir, vec3(1., 0., 0.))), t2 = cross(uHollowDir, t1); vec2 p = vec2(dot(d, t1), dot(d, t2))/.125; float ang = atan(p.y, p.x), rr = length(p), edge = .62 + .2*abs(sin(ang*2.5 + .6)) + .1*sin(ang*7. + 2.) + .05*sin(ang*13.), q = rr/edge, inside = smoothstep(1., .95, q);
    vec3 glow = mix(vec3(.62, .52, 1.), vec3(1.4, 1.05, .52), uRelit)*(.35 + .65*night + uRelit*.4), hole = vec3(.020, .014, .080) + stars(d, 60., .4, .08)*vec3(.9, .85, 1.1);
    hole = mix(hole, glow*1.1, uRelit*smoothstep(.95, 0., q)) + glow*uRelit*smoothstep(.16, 0., rr)*1.6; col = mix(col, hole, inside); col += glow*exp(-abs(q - 1.)*15.)*.55;
    col += glow*smoothstep(.04, 0., abs(sin(ang*3.5 + .9 + .3*sin(rr*5.))))*smoothstep(2.6, 1., q)*step(1., q)*.22; }
  col += uFlash*vec3(.30, .34, .52); col += (h12(gl_FragCoord.xy) - .5)*.004*above;
  gl_FragColor = vec4(max(col, 0.), 1.);
}`;

// -----------------------------------------------------------------------------
// Cumulus sprites
// -----------------------------------------------------------------------------
const CLOUD_VERT = /* glsl */`
attribute vec4 aSky;   // azimuth, elevation of the base, half width, height (radians-ish)
attribute vec4 aLook;  // atlas cell, flip (+1/-1), drift speed, opacity
varying vec2 vCell; varying vec2 vUv2; varying vec3 vDir; varying vec3 vL; varying vec4 vInfo;
uniform float uWind, uLayer; ${GLSL.common}
void main(){
  // Thin out whole clouds in fair weather. Under overcast blend them into the deck.
  float opacity = aLook.w;
  if (uLayer >= 0.) opacity *= smoothstep(.04, .17, uLayer - .31*fract(aSky.x*7.3)) * (1. - .70*smoothstep(.66, .98, uLayer));
  // Opacity is constant across the instance. Below the fragment cutoff
  // the entire quad can be clipped before either texture is sampled.
  if (opacity < .004) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float az = aSky.x + uWind * aLook.z;
  float ce = cos(aSky.y), se = sin(aSky.y);
  vec3 c = vec3(cos(az) * ce, se, sin(az) * ce);
  vec3 right = vec3(-sin(az), 0., cos(az));
  vec3 upv = cross(c, right);
  upv *= sign(upv.y + 1e-5);
  vec3 dir = c + right * position.x * aSky.z + upv * position.y * aSky.w;
  vDir = dir;
  vec2 uv01 = vec2(position.x * .5 * aLook.y + .5, position.y);
  float col = mod(aLook.x, ${ATLAS_COLS}.), row = floor(aLook.x / ${ATLAS_COLS}.);
  vCell = (vec2(col, row) + uv01) / vec2(${ATLAS_COLS}., ${ATLAS_ROWS}.);
  vUv2 = position.xy * vec2(aSky.z, aSky.w) + vec2(aSky.x, aLook.x * .37);
  vL = vec3(dot(uLK[4].xyz, right) * aLook.y, dot(uLK[4].xyz, upv), dot(uLK[4].xyz, -c));
  vInfo = vec4(opacity, position.y, aSky.x * 7.3, aLook.y);
  gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * dir, 1.);
  gl_Position.z = gl_Position.w * .999998;
}`;

const CLOUD_FRAG = /* glsl */`
${GLSL.common}
varying vec2 vCell; varying vec2 vUv2; varying vec3 vDir; varying vec3 vL; varying vec4 vInfo;
uniform sampler2D uAtlas, uNoise; uniform vec3 uLit, uShade; uniform float uCover, uGrey, uFlash, uSide;
void main(){
  vec3 d = normalize(vDir); if (d.y < .001) discard; float time = uLK[7].z;
  vec4 nz = texture2D(uNoise, vUv2*1.9 + vec2(time*.0011, time*.0006)); vec4 t = texture2D(uAtlas, vCell + (nz.rg - .5)*vec2(.012, .010));
  float dens = t.a + (nz.b - .5)*.075 + .035*sin(time*.021 + vInfo.z) - (1. - uCover)*.35, soft = mix(.13, .035, smoothstep(.12, .5, vInfo.y)), alpha = smoothstep(.5 - soft, .5 + soft, dens)*vInfo.x; if (alpha < .004) discard;
  vec3 n = vec3(t.rg*2. - 1., 0.); n.z = sqrt(max(0., 1. - dot(n.xy, n.xy))); vec3 L = normalize(vec3(vL.xy, max(vL.z, -.15) + .25));
  float tone = (dot(n, L)*.5*uSide + .5)*.68 + smoothstep(.12, .85, vInfo.y)*.27 + (t.b - .5)*.17 + (nz.g - .5)*.12 - uGrey*.10;
  vec3 col = mix(uShade, mix(uShade, uLit, .56), smoothstep(.36, .50, tone)); col = mix(col, uLit, smoothstep(.57, .69, tone)); col = mix(col, uLK[6].rgb, .22*(1. - smoothstep(.1, .5, vInfo.y)));
  float sd = max(dot(d, uLK[4].xyz), 0.); col += uLK[3].rgb*(1. - smoothstep(.5, .74, t.a))*pow(sd, 10.)*.55*(1. - uGrey); col += uFlash*vec3(.28, .30, .44);
  col = mix(col, lkHaze(d), exp(-d.y*8.5)*.84); alpha *= smoothstep(.0, .10, d.y);
  gl_FragColor = vec4(col, alpha);
}`;

function createCloudGeometry() {
  const quad = new THREE.PlaneGeometry(2, 1);
  quad.translate(0, 0.5, 0);
  const g = new THREE.InstancedBufferGeometry();
  g.index = quad.index;
  g.setAttribute('position', quad.getAttribute('position'));
  const r = rng(4242), sky = [], look = [];
  // far to near, so painter's order is right without sorting
  const ring = (count, el, elVar, w, wVar, squash, cells, speed, opacity) => {
    const off = r() * TAU;
    for (let i = 0; i < count; i++) {
      const hw = w + r() * wVar;
      sky.push(off + ((i + (r() - 0.5) * 0.75) / count) * TAU, el + r() * elVar, hw, hw * squash * (0.88 + r() * 0.24));
      look.push(cells[Math.floor(r() * cells.length)], r() < 0.5 ? -1 : 1, speed * (0.85 + r() * 0.3), opacity);
    }
  };
  ring(17, -0.045, 0.02, 0.2, 0.14, 0.92, [0, 2, 3, 5], 0.35, 0.9);    // distant bank on the horizon
  ring(9, -0.075, 0.03, 0.34, 0.16, 1.05, [1, 4, 0, 3], 0.55, 1);      // great towers
  ring(8, 0.2, 0.16, 0.2, 0.17, 0.78, [0, 2, 5, 3, 6], 0.95, 0.97);    // drifting heaps
  ring(6, 0.5, 0.3, 0.15, 0.11, 0.66, [6, 7, 2, 0], 1.35, 0.92);        // overhead strips
  g.setAttribute('aSky', new THREE.InstancedBufferAttribute(new Float32Array(sky), 4));
  g.setAttribute('aLook', new THREE.InstancedBufferAttribute(new Float32Array(look), 4));
  g.instanceCount = sky.length / 4;
  return g;
}

/** Returns { update(dt, { time, weather, flash, relit, wind, astronomy }) }. time = look.time. */
export function createSky(scene, renderer) {
  const V = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }), N = (v) => ({ value: v }), rot4 = new THREE.Matrix4(), axis = new THREE.Vector3(0.35, 0.8, -0.48).normalize();
  const U = { uClear: N(1), uEarth: N(0), uLayer: N(-1), uPole: V(0,1,0), uLK: LOOK, uNoise: N(createNoiseTexture()), uAtlas: N(createCloudAtlas(renderer).rt.texture), uLit: V(1, 1, 1), uShade: V(0.4, 0.5, 0.8), uSunDir: V(0, 1, 0), uMoonDir: V(0, -1, 0), uMoonX: V(1, 0, 0), uMoonY: V(0, 1, 0),
    uHollowDir: { value: new THREE.Vector3(0.1, 0.8, -0.59).normalize() }, uStarRot: { value: new THREE.Matrix3() }, uSunRadius: N(.040), uMoonRadius: N(.046), uWind: N(0), uSunVis: N(1), uMoonVis: N(0), uWisp: N(0.5), uCover: N(1), uRelit: N(0), uFlash: N(0), uStarK: N(0), uGrey: N(0), uSide: N(1) };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ uniforms: U, vertexShader: DOME_VERT, fragmentShader: DOME_FRAG, side: THREE.BackSide, depthWrite: false, fog: false }));
  const clouds = new THREE.Mesh(createCloudGeometry(), new THREE.ShaderMaterial({ uniforms: U, vertexShader: CLOUD_VERT, fragmentShader: CLOUD_FRAG, side: THREE.DoubleSide, transparent: true, depthWrite: false, fog: false }));
  dome.name = 'sky-dome'; dome.renderOrder = 1000; clouds.name = 'sky-clouds'; clouds.renderOrder = -1000;
  for (const m of [dome, clouds]) { m.frustumCulled = false; m.matrixAutoUpdate = false; m.userData.noOutline = true; m.raycast = () => {}; scene.add(m); }
  const total = clouds.geometry.instanceCount;
  return {
    dome, clouds, uniforms: U,
    quality(q) { clouds.geometry.instanceCount = q === 'low' ? Math.min(total, 26) : total; },
    update(dt, { time, weather, flash, relit, wind, astronomy }) {
      const t = time, w = weather, set = (v, c) => { const y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], g = w.grey * 1.1; v.set(c[0] + (y - c[0]) * g, c[1] + (y - c[1]) * g, c[2] + (y - c[2]) * g).multiplyScalar(w.light * (1 - w.grey * 0.35)); };
      set(U.uLit.value, t.cloudLit); set(U.uShade.value, t.cloudShade); U.uGrey.value = Math.min(1, w.grey * 1.8); U.uSide.value = t.swap;      // clouds lose their lit side while sun and moon change over
      (t.isMoon ? U.uMoonDir : U.uSunDir).value.fromArray(t.sunDir); const k = Math.min(1, t.key * 1.4) * (1 - Math.min(1, w.grey * 1.9)); U.uSunVis.value = t.isMoon ? 0 : k; U.uMoonVis.value = t.isMoon ? k : 0;
      U.uEarth.value = astronomy ? 1 : 0;
      U.uMoonRadius.value = astronomy?.moonRadius ?? .046;
      U.uSunRadius.value = astronomy?.sunRadius ?? .040;
      U.uLayer.value = astronomy ? w.cloud : -1;
      clouds.visible = !astronomy || w.cloud > .04;
      U.uClear.value = clamp01(1 - w.grey * 1.95) * (1 - smooth(.58, .94, U.uLayer.value));
      if (astronomy) {
        const { sun, moon, night, pole, rotation } = astronomy;
        astronomy.clear = U.uClear.value;
        U.uSunDir.value.fromArray(sun); U.uMoonDir.value.fromArray(moon);
        U.uPole.value.fromArray(pole);
        U.uSunVis.value = astronomy.clear * smooth(-.012,.026,sun[1]);
        U.uMoonVis.value = astronomy.clear * smooth(-.01,.032,moon[1]) * (.48+.52*night);
        U.uStarK.value = night * astronomy.clear;
        U.uStarRot.value.fromArray(rotation).transpose();
      } else {
        U.uStarK.value = t.star * (1 - Math.min(1, w.grey * 2));
        U.uStarRot.value.setFromMatrix4(rot4.makeRotationAxis(axis, t.hour / 24 * TAU));
      }
      const m = U.uMoonDir.value;
      if(Math.abs(m.y)>.999999) U.uMoonX.value.set(1,0,0);
      else U.uMoonX.value.set(m.z, 0, -m.x).normalize();
      U.uMoonY.value.crossVectors(m, U.uMoonX.value);
      U.uWind.value += dt * 0.0045 * wind; U.uCover.value = 0.86 + 0.5 * Math.max(0, w.cloud - 0.35);
      U.uWisp.value = astronomy ? .42 * smooth(.02, .32, w.cloud) * U.uClear.value : 0.42 + 0.5 * Math.max(0, w.cloud - 0.35);
      U.uFlash.value = flash; U.uRelit.value += (relit - U.uRelit.value) * (1 - Math.exp(-0.6 * dt));
    },
  };
}
