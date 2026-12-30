// =============================================================================
// World: earth/window.js — the ground of the wide world near the player: one square of 6 x 6 chunks that moves along.
// Heights come from earth/shape.js; colours are painted on the GPU into three textures with the names look/cohesion.js knows, so the
// game's own terrain, grass and water materials work here as on the first island. The size never changes, so neither does the memory.
// =============================================================================
import * as THREE from 'three';
import * as P from '../../../../characters/look/palette.js';
import { terrainMat } from '../../../../characters/look/cohesion.js';
import { texture } from '../../../../rendering/environment/kit.js';
import { heightAt } from '../../../../core.js';
import { CHUNK, CELL, CN, CV, chunkAt, chunkReady } from './shape.js';
import { LAND_IDS, PATHS } from './lands.js';
import { lookOf } from './looks.js';

export const SPAN = 6;                                        // chunks along one side
const SIZE = SPAN * CHUNK, N = SPAN * CN, NV = N + 1, LG = 8, LN = CHUNK / LG + 1, LV = SIZE / LG + 1, HALF = SIZE / 2, HOME = 600;
const SLOTS = ['ground', 'tip', 'path', 'sand', 'cliff', 'dirt', 'patch'], half = THREE.DataUtils.toHalfFloat;
const SEG = []; for (const p of PATHS) for (let i = 1; i < p.length; i++) SEG.push([...p[i - 1], ...p[i]]);
const NSEG = Math.min(64, SEG.length);                       // path pieces painted at once: phones have few uniforms, so only the nearest count

// A distant tile may cross several streamed chunks. Keep sparse lists of
// touched cells only, so closing the terrain window never loses an edit.
const relief = new Map(), changed = new Set();
export function setRelief(tile, squares, size) {
  for (const [key, entries] of relief) {
    if (!entries.delete(tile)) continue;
    if (!entries.size) relief.delete(key);
    changed.add(key);
  }
  for (const [x,z] of squares) {
    for (let j = Math.floor(z/CELL); j < Math.ceil((z+size)/CELL); j++) {
      for (let i = Math.floor(x/CELL); i < Math.ceil((x+size)/CELL); i++) {
        const a = Math.floor(i/CN), b = Math.floor(j/CN), key = a + ',' + b;
        if (!relief.has(key)) relief.set(key,new Map());
        const entries = relief.get(key);
        if (!entries.has(tile)) entries.set(tile,new Set());
        entries.get(tile).add((j-b*CN)*CN + (i-a*CN));
        changed.add(key);
      }
    }
  }
}

// The wide world uses 4 m faces. Only touched faces need metre-resolution
// triangles. Matching the collision grid also lets a deep cut show through.
function refine(g,c,entries,indices) {
  const cells = new Set();
  for (const set of entries.values()) for (const cell of set) cells.add(cell);
  const side = CELL + 1, count = CV*CV + cells.size*side*side;
  const pos = new Float32Array(count*3), tris = [];
  pos.set(g.attributes.position.array);
  let vertex = CV*CV;
  for (let cell=0; cell<CN*CN; cell++) {
    if (!cells.has(cell)) {
      for (let j=0; j<6; j++) tris.push(indices[6*cell+j]);
      continue;
    }
    const x0 = c.i*CHUNK + cell%CN*CELL, z0 = c.j*CHUNK + Math.floor(cell/CN)*CELL;
    for (let j=0;j<=CELL;j++) for (let i=0;i<=CELL;i++,vertex++) {
      pos[3*vertex] = x0+i; pos[3*vertex+1] = heightAt(x0+i,z0+j); pos[3*vertex+2] = z0+j;
      if (i<CELL && j<CELL) tris.push(vertex,vertex+side,vertex+1,vertex+1,vertex+side,vertex+side+1);
    }
  }
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  g.deleteAttribute('normal');
  g.setIndex(tris);
  g.computeVertexNormals();
}

const VERT = 'varying vec2 vP; uniform vec4 uGR; void main(){ vP = uGR.xy + uv*uGR.zw; gl_Position = vec4(position.xy, 0., 1.); }';
const FRAG = /* glsl */`
precision highp float; precision highp sampler2D; varying vec2 vP;
uniform highp sampler2D uHT; uniform sampler2D uVN, uLW; uniform vec3 uHG, uCol[${SLOTS.length * 4}]; uniform vec4 uGR, uSeg[${NSEG}]; uniform vec2 uTile;
${P.GLSL.noise}
float tri(vec2 p){ vec2 f = clamp((p - uGR.xy)/uHG.y, vec2(0.), vec2(uHG.z - .001)); ivec2 i = ivec2(f); vec2 u = f - vec2(i);
  float b = texelFetch(uHT, i + ivec2(1, 0), 0).r, c = texelFetch(uHT, i + ivec2(0, 1), 0).r;
  if (u.x + u.y <= 1.) { float a = texelFetch(uHT, i, 0).r; return a + (b - a)*u.x + (c - a)*u.y; }
  float d = texelFetch(uHT, i + ivec2(1), 0).r; return d + (c - d)*(1. - u.x) + (b - d)*(1. - u.y); }
float K;                                                       // which of the window's two lands this is, 0..1
vec3 cL(int s){ return mix(uCol[s*4], uCol[s*4 + 2], K); }
vec3 cS(int s){ return mix(uCol[s*4 + 1], uCol[s*4 + 3], K); }
float hexEdge(vec2 p){ const vec2 r = vec2(1.7320508, 1.); vec2 a = mod(p, r) - r*.5, b = mod(p - r*.5, r) - r*.5, g = dot(a, a) < dot(b, b) ? a : b; g = abs(g); return .5 - max(g.y, dot(g, vec2(.8660254, .5))); }
void main(){
  vec2 g = (vP - uGR.xy)/uHG.y, uv = (g + .5)/(uHG.z + 1.); float h = tri(vP); vec3 n = normalize(texture2D(uVN, uv).xyz);
#if OUT == 2
  gl_FragColor = vec4(n.x, n.z, 0., h); return;
#endif
  vec4 w = texture2D(uLW, (vP - uGR.xy)/uGR.zw*(${(LV - 1).toFixed(1)}/${LV.toFixed(1)}) + ${(0.5 / LV).toFixed(6)}); 
  float n1 = lkNoise(vP*.9) - .5, n2 = lkNoise(vP*2.7) - .5, rag = n1*.7 + n2*.35; K = smoothstep(.35, .65, w.r + rag*.15); float tile = mix(uTile.x, uTile.y, K);
  vec3 L = cL(0), S = cS(0); float gr = 1.;
  float p1 = .65*lkNoise(vP*.040) + .35*lkNoise(vP*.15), k = .5*smoothstep(.48, .60, p1); L = mix(L, cL(1), k); S = mix(S, cS(1), k);
  float p2 = .6*lkNoise(vP*.029 + 41.) + .4*lkNoise(vP*.12 + 17.); k = .34*smoothstep(.55, .66, p2)*(1. - tile); L = mix(L, cL(6), k); S = mix(S, cS(6), k);
  // bare earth; on Honeystone the stone itself comes through, joint by joint
  float bare = .7*lkNoise(vP*.031 + 9.) + .3*lkNoise(vP*.10 + 3.), dk = smoothstep(.63, .68, bare + rag*.05); L = mix(L, mix(cL(5), cL(6), tile), dk*.88); S = mix(S, mix(cS(5), cS(6), tile), dk*.88); gr *= 1. - dk*.9;
  // beach and sea floor
  float sk = 1. - smoothstep(1.2, 1.9, h + rag*.7); L = mix(L, cL(3), sk); S = mix(S, cS(3), sk); gr *= 1. - sk;
  float wet = 1. - smoothstep(.05, .45, h + rag*.2); L *= mix(1., .84, wet); S *= mix(1., .88, wet);
  // steep ground
  float ck = 1. - smoothstep(.765, .815, n.y + rag*.07); L = mix(L, cL(4), ck); S = mix(S, cS(4), ck); gr *= 1. - ck;
  if (tile > .01) { float st = max(dk, ck*.6)*(1. - sk); vec2 q = vP/2.3; float e = hexEdge(q + rag*.05), c = lkHash(floor(q*1.1)); float j = (1. - smoothstep(.03, .075, e))*st*tile; L *= 1. + (c - .5)*.10*st; L = mix(L, S*1.1, j*.75); S *= 1. - j*.25; }
  // trodden paths
  float d = 99.; for (int i = 0; i < ${NSEG}; i++) { vec2 a = uSeg[i].xy, b = uSeg[i].zw - a; d = min(d, distance(vP - a, b*clamp(dot(vP - a, b)/dot(b, b), 0., 1.))); }
  float pk = (1. - smoothstep(1.7, 2.3, d + rag*1.7))*(1. - ck)*step(.3, h); L = mix(L, cL(2), pk); S = mix(S, cS(2), pk); gr *= 1. - pk;
  gr *= 1. - w.b;                                             // the first island keeps its own lawn
#if OUT == 0
  gl_FragColor = vec4(L, 0.);
#else
  gl_FragColor = vec4(S, clamp(gr, 0., 1.));
#endif
}`;

const data = (d, w, f, t, filt) => { const x = new THREE.DataTexture(d, w, w, f, t); x.magFilter = x.minFilter = filt; x.needsUpdate = true; return x; };

/** res: texels along one side of each texture. */
export function createWindow(renderer, res) {
  const H = new Float32Array(NV * NV), vn = new Uint16Array(NV * NV * 4), lw = new Uint8Array(LV * LV * 4), tl = new Uint8Array(LV * LV * 4), ts = new Uint8Array(LV * LV * 4), landOf = new Int8Array(LV * LV);
  const HT = data(H, NV, THREE.RedFormat, THREE.FloatType, THREE.NearestFilter); HT.internalFormat = 'R32F';
  const L = THREE.LinearFilter, U8 = THREE.UnsignedByteType, VN = data(vn, NV, THREE.RGBAFormat, THREE.HalfFloatType, L), LW = data(lw, LV, THREE.RGBAFormat, U8, L), TL = data(tl, LV, THREE.RGBAFormat, U8, L), TS = data(ts, LV, THREE.RGBAFormat, U8, L);
  TL.colorSpace = TS.colorSpace = THREE.SRGBColorSpace;
  const rt = (srgb) => { const t = new THREE.WebGLRenderTarget(res, res, { type: srgb ? U8 : THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: srgb, minFilter: srgb ? THREE.LinearMipmapLinearFilter : L, magFilter: L, anisotropy: srgb ? 4 : 1 }); if (srgb) { t.texture.colorSpace = THREE.SRGBColorSpace; t.texture.internalFormat = 'SRGB8_ALPHA8'; } return t; };
  const RT = [rt(true), rt(true), rt(false)], rect = new THREE.Vector4(1e6, 1e6, SIZE, SIZE);
  const uniforms = { uGL: { value: RT[0].texture }, uGS: { value: RT[1].texture }, uGN: { value: RT[2].texture }, uTL: { value: TL }, uTS: { value: TS }, uGR: { value: rect }, uHT: { value: HT }, uHG: { value: new THREE.Vector3(HALF, CELL, N) } };
  const detail = texture('ground_grass'), G = { uniforms, rect }, mat = terrainMat(G, detail ? { detailMap: detail, detailMean: 0.55 } : {});
  const group = new THREE.Group(); group.name = 'earth-ground';

  // ---- meshes: one per chunk, all with the same triangles ----
  const idx = new Uint16Array(CN * CN * 6); { let k = 0; for (let j = 0; j < CN; j++) for (let i = 0; i < CN; i++) { const a = j * CV + i, b = a + 1, c = a + CV; idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = c + 1; } }
  const INDEX = new THREE.BufferAttribute(idx, 1), up = new Int8Array(CV * CV * 4); for (let i = 1; i < up.length; i += 4) up[i] = 127; const UP = new THREE.BufferAttribute(up, 4, true), meshes = new Map();
  function meshOf(c) {
    const p = new Float32Array(CV * CV * 3); for (let b = 0, o = 0, q = 0; b < CV; b++) for (let a = 0; a < CV; a++) { p[o++] = c.i * CHUNK + a * CELL; p[o++] = c.h[q++]; p[o++] = c.j * CHUNK + b * CELL; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', UP); g.setIndex(INDEX);
    const edits = relief.get(c.i + ',' + c.j);
    if (edits) refine(g,c,edits,idx);
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.noOutline = true; return m;
  }

  // ---- painting ----
  const cam = new THREE.Camera(), scn = new THREE.Scene(), one = new THREE.BufferGeometry(); one.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); one.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const col = Array.from({ length: SLOTS.length * 4 }, () => new THREE.Vector3()), tile = new THREE.Vector2(), seg = SEG.slice(0, NSEG).map((s) => new THREE.Vector4(...s));
  const paint = [0, 1, 2].map((OUT) => { const m = new THREE.Mesh(one, new THREE.ShaderMaterial({ defines: { OUT }, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false, fog: false, toneMapped: false, uniforms: { uGR: uniforms.uGR, uHT: uniforms.uHT, uHG: uniforms.uHG, uVN: { value: VN }, uLW: { value: LW }, uCol: { value: col }, uTile: { value: tile }, uSeg: { value: seg } } })); m.frustumCulled = false; return m; });
  const draw = (target, mesh) => { const old = renderer.getRenderTarget(), ac = renderer.autoClear; renderer.autoClear = false; scn.add(mesh); renderer.setRenderTarget(target); renderer.render(scn, cam); renderer.setRenderTarget(old); renderer.autoClear = ac; scn.remove(mesh); };
  // contact shade under things that stand (into lit.a), and places without lawn (into shade.a)
  const spot = (alphaOnly) => new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, uniforms: { uGR: uniforms.uGR },
    vertexShader: 'attribute vec4 aA; varying vec2 vL; varying float vS; uniform vec4 uGR; void main(){ vL = position.xy; vS = aA.w; gl_Position = vec4((aA.xy + position.xy*aA.z - uGR.xy)/uGR.zw*2. - 1., 0., 1.); }',
    fragmentShader: `varying vec2 vL; varying float vS; void main(){ float d = clamp(1. - length(vL), 0., 1.); float k = vS*d*d*(3. - 2.*d); gl_FragColor = vec4(0., 0., 0., ${alphaOnly ? 'smoothstep(0., .3, k)' : 'k'}); }` }), spots = [spot(false), spot(true)];
  function splat(list, which) {
    if (!list.length) return; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(list.flat()), 4)); g.instanceCount = list.length;
    const m = new THREE.Mesh(g, spots[which]); m.frustumCulled = false; draw(RT[which], m); g.dispose();
  }

  // ---- moving ----
  let ci = NaN, cj = NaN, job = null;
  const W = {
    ground: G, group, meshes, H, NV, SIZE, ready: false, moves: 0, ms: 0,
    /** Chunks now in the window: fn(chunk). */
    each(fn) { if (W.ready) for (let j = cj; j < cj + SPAN; j++) for (let i = ci; i < ci + SPAN; i++) fn(chunkAt(i, j)); },
    has: (x, z, pad = 0) => W.ready && x > rect.x + pad && z > rect.y + pad && x < rect.x + SIZE - pad && z < rect.y + SIZE - pad,
    /** Follow the player. budget: ms this frame may cost. extras(chunkSquare) -> { shade: [[x, z, r, s]…], clear: […] }. Returns true in the frame in which the window moved. */
    follow(x, z, budget, extras) {
      for (const key of changed) {
        const mesh = meshes.get(key); if (!mesh) continue;
        const [i,j] = key.split(',').map(Number), c = chunkAt(i,j);
        mesh.geometry.dispose();
        mesh.geometry = meshOf(c).geometry;
        // Keep instanced grass rooted to the ground after an edit or undo.
        for (let b=0;b<CV;b++) for (let a=0;a<CV;a++) {
          const gx=(i-ci)*CN+a, gz=(j-cj)*CN+b;
          if (gx>=0 && gx<NV && gz>=0 && gz<NV) H[gz*NV+gx] = heightAt(i*CHUNK+a*CELL,j*CHUNK+b*CELL);
        }
        HT.needsUpdate = true;
      }
      changed.clear();
      const bi = Math.round(x / CHUNK) - SPAN / 2, bj = Math.round(z / CHUNK) - SPAN / 2, mid = SPAN / 2, off = Math.max(Math.abs(x / CHUNK - ci - mid), Math.abs(z / CHUNK - cj - mid)), now = !(off < 1.7);
      if (!job && !(off < 0.72)) job = { i: bi, j: bj, k: 0, row: 0, t: 0 };
      if (!job) return false; if (now && (Math.abs(job.i - bi) > 1 || Math.abs(job.j - bj) > 1)) job = { i: bi, j: bj, k: 0, row: 0, t: 0 };
      const t0 = performance.now(), late = () => !now && performance.now() - t0 > budget;
      while (job.k < SPAN * SPAN) { const i = job.i + job.k % SPAN, j = job.j + (job.k / SPAN | 0), had = chunkReady(i, j); chunkAt(i, j); if (extras) extras.prepare(i, j); job.k++; if (!had && late()) { job.t += performance.now() - t0; return false; } }
      job.H ||= new Float32Array(NV * NV);
      while (job.row < NV) { fillRow(job, job.row++); if ((job.row & 15) === 0 && late()) { job.t += performance.now() - t0; return false; } }
      commit(job, extras); W.ms = Math.round(job.t + performance.now() - t0); W.moves++; job = null; return true;
    },
    /** Paint the same place again, after lost graphics came back. */
    again(extras) { if (W.ready) commit({ i: ci, j: cj, H }, extras); },
    dispose() { for (const m of meshes.values()) m.geometry.dispose(); meshes.clear(); group.removeFromParent(); RT.forEach((t) => t.dispose()); [HT, VN, LW, TL, TS].forEach((t) => t.dispose()); paint.forEach((m) => m.material.dispose()); spots.forEach((m) => m.dispose()); mat.dispose(); W.ready = false; },
  };
  function fillRow(q, r) {
    const j = Math.min(SPAN - 1, r / CN | 0), v = r - j * CN, z = q.j * CHUNK + r * CELL;
    for (let i = 0; i < SPAN; i++) { const c = chunkAt(q.i + i, q.j + j), edited = relief.has(c.i + ',' + c.j), o = r * NV + i * CN, n = i === SPAN - 1 ? CV : CN; for (let a = 0; a < n; a++) { const x = (q.i + i) * CHUNK + a * CELL; q.H[o + a] = (Math.abs(x) < HOME && Math.abs(z) < HOME || edited) ? heightAt(x, z) : c.h[v * CV + a]; } }
  }
  function commit(q, extras) {
    ci = q.i; cj = q.j; H.set(q.H); HT.needsUpdate = true; rect.set(ci * CHUNK, cj * CHUNK, SIZE, SIZE);
    for (let z = 0; z < NV; z++) for (let x = 0; x < NV; x++) { const o = z * NV + x, a = H[x ? o - 1 : o], b = H[x < N ? o + 1 : o], c = H[z ? o - NV : o], d = H[z < N ? o + NV : o], sx = (a - b) / (2 * CELL), sz = (c - d) / (2 * CELL), l = 1 / Math.sqrt(sx * sx + 1 + sz * sz), e = o * 4; vn[e] = half(sx * l); vn[e + 1] = half(l); vn[e + 2] = half(sz * l); vn[e + 3] = 15360; }
    VN.needsUpdate = true;
    // the two lands that take most of this window
    const count = new Map(); landOf.fill(-1);
    for (let j = 0; j < SPAN; j++) for (let i = 0; i < SPAN; i++) { const c = chunkAt(ci + i, cj + j); for (let b = 0; b < LN; b++) for (let a = 0; a < LN; a++) { const l = c.land[b * LN + a]; landOf[(j * (LN - 1) + b) * LV + i * (LN - 1) + a] = l; if (l >= 0) count.set(l, (count.get(l) || 0) + 1); } }
    const top = [...count].sort((a, b) => b[1] - a[1]).map((e) => LAND_IDS[e[0]]), A = top[0] || '', B = top[1] || A, la = lookOf(A), lb = lookOf(B), ib = LAND_IDS.indexOf(B);
    SLOTS.forEach((s, k) => { [la[s][0], la[s][1], lb[s][0], lb[s][1]].forEach((c, e) => col[k * 4 + e].set(...P.lin(c))); }); tile.set(la.tiles, lb.tiles);
    const hex = (c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)), T = [la, lb].map((l) => [hex(l.tip[0]), hex(l.tip[1]), Math.min(255, l.lawn * 255)]);
    for (let b = 0; b < LV; b++) for (let a = 0; a < LV; a++) { const o = b * LV + a, e = o * 4, s = A !== B && landOf[o] === ib ? 1 : 0, x = rect.x + a * LG, z = rect.y + b * LG; lw[e] = s * 255; lw[e + 2] = Math.abs(x) < HOME + 4 && Math.abs(z) < HOME + 4 ? 255 : 0; for (let k = 0; k < 3; k++) { tl[e + k] = T[s][0][k]; ts[e + k] = T[s][1][k]; } tl[e + 3] = T[s][2]; ts[e + 3] = 255; }
    LW.needsUpdate = TL.needsUpdate = TS.needsUpdate = true;
    if (SEG.length > NSEG) { const mx = rect.x + HALF, mz = rect.y + HALF, far = (q) => Math.hypot((q[0] + q[2]) / 2 - mx, (q[1] + q[3]) / 2 - mz); [...SEG].sort((a, b) => far(a) - far(b)).slice(0, NSEG).forEach((q, i) => seg[i].set(...q)); }
    for (let i = 0; i < 3; i++) draw(RT[i], paint[i]);
    if (extras) { const x = extras.spots(ci, cj, SPAN); splat(x.shade, 0); splat(x.clear, 1); }
    const keep = new Set(); for (let j = 0; j < SPAN; j++) for (let i = 0; i < SPAN; i++) { const c = chunkAt(ci + i, cj + j), k = c.i + ',' + c.j; if (c.max < -6) continue; keep.add(k); if (!meshes.has(k)) { const m = meshOf(c); meshes.set(k, m); group.add(m); } }
    for (const [k, m] of meshes) if (!keep.has(k)) { m.geometry.dispose(); m.removeFromParent(); meshes.delete(k); }
    W.ready = true;
  }
  return W;
}
