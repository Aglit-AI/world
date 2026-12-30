// =============================================================================
// World — anime/env/paving.js
// Flagstone lanes for the village, laid over the painted ground as one mesh. Whole stones go missing towards the edges, so a lane frays into
// earth and grass. Takes the sun, the shadows, the contact shade and the lamplight pools of the ground under it.
// =============================================================================
import * as THREE from 'three';
import { pairMat } from '../../characters/look/cohesion.js';

const S = 512, TILE = 3.6;                         // one tile of the pattern is 3.6 m: stones of 18 to 30 cm, small beside the hero
/** Irregular flagstones. rgb = colour, a = how early a stone goes missing (1 = first). Tiles in both directions. */
function stones() {
  let s = 4242; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const N = 15, P = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) P.push({ x: (i + 0.5 + (r() - 0.5) * 0.78 + (j % 2) * 0.35) / N, y: (j + 0.5 + (r() - 0.5) * 0.7) / N, t: r(), k: r(), a: r() });
  const COL = [[219, 151, 108], [241, 209, 161], [154, 161, 183], [235, 189, 120], [200, 131, 105], [112, 140, 159], [226, 197, 170]], J = [119, 102, 113], d = new Uint8Array(S * S * 4);
  const wrap = (v) => v - Math.round(v);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const wob = Math.sin(y * 0.11 + Math.sin(x * 0.05) * 2) * 0.0016, u = x / S + wob, v = y / S + Math.sin(x * 0.0981747704 * 1) * 0.0014, ci = Math.floor(u * N), cj = Math.floor(v * N); let d1 = 9, d2 = 9, q = null, qx = 0, qy = 0, q2x = 0, q2y = 0;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const p = P[((cj + j + N) % N) * N + (ci + i + N) % N], dx = wrap(u - p.x), dy = wrap(v - p.y), e = dx * dx + dy * dy; if (e < d1) { d2 = d1; q2x = qx; q2y = qy; d1 = e; q = p; qx = dx; qy = dy; } else if (e < d2) { d2 = e; q2x = dx; q2y = dy; } }
    const L = Math.hypot(q2x - qx, q2y - qy) || 1, edge = (d2 - d1) / (2 * L) * TILE, o = (y * S + x) * 4;     // metres to the joint
    const k = Math.min(1, Math.max(0, (edge - 0.012) / 0.02)), rim = Math.min(1, Math.max(0, (edge - 0.02) / 0.04)), c = COL[Math.floor(q.t * COL.length)], sh = (0.955 + q.k * 0.07) * (0.93 + 0.07 * rim + (1 - rim) * 0.052 * (qx - q2x + qy - q2y) / L) * (1 + 0.02 * Math.sin(x * 0.21 + y * 0.07 + q.k * 9));
    for (let i = 0; i < 3; i++) d[o + i] = Math.min(255, J[i] + (c[i] * sh - J[i]) * k); d[o + 3] = Math.round((k > 0.5 ? 0.08 + 0.80 * q.a : 0.90) * 255);
  }
  const t = new THREE.DataTexture(d, S, S); t.name = 'lantern-paving'; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
/**
 * o: { ground, heightAt(x, z), inside(x, z) -> metres inside the edge of the paving (negative outside), box: [x0, z0, x1, z1] }. Returns the mesh.
 */
let stoneMap;
export function pavingMesh(o) {
  // The village and the editor still build synchronously.
  const job = pavingRows(o);
  let part;
  do { part = job.next(); } while (!part.done);
  return part.value;
}

// In the streamed city resume a patch a few rows at a time. Yielding
// doesn't change any vertex, random sample or triangle ordering.
export function* pavingRows(o) {
  const step = 0.7, [x0, z0, x1, z1] = o.box, nx = Math.ceil((x1 - x0) / step), nz = Math.ceil((z1 - z0) / step), id = new Int32Array((nx + 1) * (nz + 1)).fill(-1), K = new Float32Array(id.length), P = [], UV = [], A = [], N = [], I = [];
  for (let j = 0; j <= nz; j++) {
    for (let i = 0; i <= nx; i++) K[j * (nx + 1) + i] = Math.max(0, Math.min(1.25, o.inside(x0 + i * step, z0 + j * step) / 0.85));
    if ((j & 7) === 7) yield;
  }
  const vert = (i, j) => { const k = j * (nx + 1) + i; if (id[k] < 0) { const x = x0 + i * step, z = z0 + j * step; id[k] = P.length / 3; P.push(x, o.heightAt(x, z) + 0.025, z); UV.push(x / TILE, z / TILE); A.push(K[k]); N.push(0, 1, 0); } return id[k]; };
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; if (Math.max(K[a], K[a + 1], K[a + nx + 1], K[a + nx + 2]) <= 0) continue; const p = vert(i, j), q = vert(i + 1, j), r = vert(i, j + 1), s = vert(i + 1, j + 1); I.push(p, r, q, q, r, s); }
    if ((j & 7) === 7) yield;
  }
  const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', P, 3], ['normal', N, 3], ['uv', UV, 2], ['aLaid', A, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(I); g.computeBoundingSphere();
  const m = pairMat('building', null, { map: stoneMap ??= stones(), detail: 0, pavingGround: o.ground });
  if (!m.userData.paving) {
    configurePaving(m, o.ground.uniforms, o.matte);
    m.userData.paving = true;
  }
  return pavingPatch(g, m);
}
function configurePaving(m, U, matte) {
  const base = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -4; m.customProgramCacheKey = () => key() + (matte ? 'matte-paving' : 'paving');
  m.onBeforeCompile = (s, r) => {
    base(s, r); Object.assign(s.uniforms, { uGL: U.uGL, uGN: U.uGN, uGR: U.uGR });
    const put = (src, a, b) => { if (!src.includes(a)) throw new Error('paving: shader changed at ' + a); return src.replace(a, () => b); };
    s.vertexShader = put('attribute float aLaid; varying float vLaid;\n' + s.vertexShader, '#include <uv_vertex>', '#include <uv_vertex>\n vLaid = aLaid;');
    let f = put('uniform sampler2D uGL, uGN; uniform vec4 uGR; varying float vLaid;\n' + s.fragmentShader, 'diffuseColor.a = tx.a;', 'diffuseColor.a = smoothstep(-.05, .05, vLaid - tx.a); if (diffuseColor.a < .01) discard;');
    f = put(f, 'float ndl = dot(Nw, uLK[4].xyz);', 'float ndl = dot(Nw, uLK[4].xyz); vec2 gu = (vWP.xz - uGR.xy)/uGR.zw; con = texture2D(uGL, gu).a;');
    s.fragmentShader = put(f, 'vec3 outgoing = lkShade(lit, shd, t);', matte ? 'vec3 outgoing = lkShade(lit, shd, t) * vec3(.75, .72, .70);' : 'vec3 outgoing = lkGlow(lkShade(lit, shd, t), lit, max(texture2D(uGN, gu).b, 0.));');
  };
}
function pavingPatch(g, m) {
  const mesh = new THREE.Mesh(g, m); mesh.name = 'lantern paving'; mesh.receiveShadow = true; mesh.renderOrder = -0.5; mesh.matrixAutoUpdate = false; mesh.userData.noOutline = true; mesh.raycast = () => {}; return mesh;
}
