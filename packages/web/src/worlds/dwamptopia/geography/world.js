// =============================================================================
// Lumenreach — world.js
// The island itself: terrain meshes, sea, sky, sun/moon/stars, the Hollow, clouds,
// fog, lights + sun shadow, day/night, weather, vegetation, Dwampville, the
// Hollow Crown ruins, scenic structures, camp dressing, updraft swirls, static
// collision, the map canvas and every landmark prop (makeProp).
// Imports only three, core, data and toon (CONTRACT §2). See CONTRACT §10.3.
// =============================================================================
import * as THREE from 'three';
import {
  G, C, TAU, on, emit, clamp, clamp01, lerp, smoothstep, damp, makeRng, rand, hash2, valueNoise2, fbm2,
  TERRAIN, heightAt, slopeAt, biomeAt, biomeWeights, isReserved, gatherNodes, phaseForHour, laneInside,
} from '../../../core.js';
import {
  BIOMES, BIOME_IDS, SKY_KEYS, WEATHER, WORLD, VILLAGE, TEMPLE, UPDRAFTS, ELEMENTS, NPCS, LOOM,
  WAYPOINTS, SHRINES, CAMPS, CHESTS, SHARDS, QUEST_OBJECTS, STRUCTURES, DIALOGUES,
} from '../content/data.js';
import * as stage from '../../../rendering/environment/stage.js';
import * as daylight from '../../../rendering/daylight/index.js';      // the hour and weather to show: always on the way, never jumping
import * as feet from '../../../rendering/daylight/feet.js';
import { advance } from '../../../rendering/daylight/clock.js';
/** Something built fills this point: the camera boom asks (move/camera.js). */
export const builtAt = (x, z, y) => { const q = CLIMB.solids.at(x, z, y); return q !== null && q.kind !== 'plant' && q.kind !== 'folk'; };
import * as CLIMB from '../../../mechanics/climb/index.js';
import { YARDS, HALF as YARD, inYard } from '../adventure/hours/yards.js';
import { LIBRARY, LIBRARY_ROWS } from '../settlements/rachel/who.js';
import { raise as raiseChapel } from '../settlements/chapel/raise.js';
import { raise as raiseCafe } from '../settlements/cafe/raise.js';
import { WALLS, FENCES, HEDGES, TREES, BEDS, POSTS, STRINGS, GATES, THINGS } from './lanternrest.js';
import { SITE as VIK, SOLIDS as VIK_SOLIDS, at as vikAt } from '../settlements/vik/who.js';
import {
  INK, toonMat, glowMat, setRimColor, addOutline, outlineTree, instancedOutline,
  part, mergeGeometries, canvasTexture, softDotTexture, inkLimit,
} from '../../../rendering/toon.js';

// -----------------------------------------------------------------------------
// 0. Module state + small helpers
// -----------------------------------------------------------------------------
const HALF = WORLD.half, SIZE = WORLD.size;
const N = TERRAIN.N, NV = TERRAIN.NV, CELL = TERRAIN.CELL;

let scene = null, camera = null, renderer = null;
// The two maps share the sky, weather and contact shadows. Keep island-only
// meshes under a single visibility switch, including lamps and updrafts
// that opt out of frustum culling.
const islandScenery = new THREE.Group();
islandScenery.name = 'island-scenery';
let quality = 'high';
let ready = false;
let warned = false;

// Uniform holders shared by several shader materials (mutated in update, never replaced).
const U = {
  time: { value: 0 },
  wind: { value: new THREE.Vector2(0.7, 0.3) },
  lightDir: { value: new THREE.Vector3(0.3, 0.8, 0.5) },
  night: { value: 0 },
};

const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
const _m1 = new THREE.Matrix4();
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
const _one = new THREE.Vector3(1, 1, 1);
const _up = new THREE.Vector3(0, 1, 0);
const _e1 = new THREE.Euler();

const col = (c) => new THREE.Color(c);
/** New colour between a and b. */
const mix = (a, b, t) => new THREE.Color(a).lerp(_c2.set(b), t);
const lighten = (c, t) => mix(c, '#ffffff', t);
const darken = (c, t) => mix(c, '#221c3a', t);

// ---- primitive parts (all positioned by their CENTRE; colours baked into vertex colours) ----
const _BOX = new THREE.BoxGeometry(1, 1, 1);
const _ICO = [new THREE.IcosahedronGeometry(1, 0), new THREE.IcosahedronGeometry(1, 1), new THREE.IcosahedronGeometry(1, 2)];
const bx = (c, w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => part(_BOX, c, { x, y, z, rx, ry, rz, sx: w, sy: h, sz: d });
const cy = (c, rt, rb, h, seg, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg);
  const out = part(g, c, { x, y, z, rx, ry, rz });
  g.dispose();
  return out;
};
const co = (c, r, h, seg, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => cy(c, 0, r, h, seg, x, y, z, rx, ry, rz);
const sp = (c, r, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, detail = 1) => part(_ICO[detail], c, { x, y, z, sx: r * sx, sy: r * sy, sz: r * sz });
const tor = (c, R, r, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, rs = 6, ts = 14, arc = TAU) => {
  const g = new THREE.TorusGeometry(R, r, rs, ts, arc);
  const out = part(g, c, { x, y, z, rx, ry, rz });
  g.dispose();
  return out;
};
/** Flat disc lying on the ground (normal +Y). */
const disc = (c, r, seg, x = 0, y = 0, z = 0, ry = 0) => {
  const g = new THREE.CircleGeometry(r, seg);
  const out = part(g, c, { x, y, z, rx: -Math.PI / 2, rz: ry });
  g.dispose();
  return out;
};
/** Flat ring lying on the ground. */
const ringFlat = (c, r0, r1, seg, x = 0, y = 0, z = 0) => {
  const g = new THREE.RingGeometry(r0, r1, seg);
  const out = part(g, c, { x, y, z, rx: -Math.PI / 2 });
  g.dispose();
  return out;
};
/** Gable roof prism: ridge along X, width w (x), depth d (z), height h; base at y = 0, centred. */
function gable(c, w, d, h, x = 0, y = 0, z = 0, ry = 0) {
  const hw = w / 2, hd = d / 2;
  const P = [
    // front slope (+z)
    -hw, 0, hd, hw, 0, hd, hw, h, 0, -hw, 0, hd, hw, h, 0, -hw, h, 0,
    // back slope (-z)
    hw, 0, -hd, -hw, 0, -hd, -hw, h, 0, hw, 0, -hd, -hw, h, 0, hw, h, 0,
    // gable ends
    -hw, 0, -hd, -hw, 0, hd, -hw, h, 0, hw, 0, hd, hw, 0, -hd, hw, h, 0,
    // underside
    -hw, 0, -hd, hw, 0, -hd, hw, 0, hd, -hw, 0, -hd, hw, 0, hd, -hw, 0, hd,
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
  g.computeVertexNormals();
  const out = part(g, c, { x, y, z, ry });
  g.dispose();
  return out;
}
/** Jittered low-poly rock (flat facets). Unit-ish radius; sy squashes it. */
function rockGeo(seed, detail = 1, jitter = 0.22, sy = 0.75) {
  const g = new THREE.IcosahedronGeometry(1, detail);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + (hash2(Math.round(x * 97) + Math.round(z * 131), Math.round(y * 113), seed) - 0.5) * 2 * jitter;
    p.setXYZ(i, x * k, y * k * sy, z * k);
  }
  g.computeVertexNormals();
  return g;
}
/** Vertex colours by facet normal: faces looking up get `top` (moss / snow caps), the rest `base`. */
function colorByNormal(g, base, top, minY = 0.55) {
  const n = g.getAttribute('normal'), cnt = n.count;
  const arr = new Float32Array(cnt * 3);
  const a = col(base), b = col(top);
  for (let i = 0; i < cnt; i++) {
    const c = n.getY(i) > minY ? b : a;
    arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return g;
}
const rock = (seed, base, top, r, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, detail = 1) =>
  part(colorByNormal(rockGeo(seed, detail), base, top), null, { x, y, z, ry, sx: r * sx, sy: r * sy, sz: r * sz });

// ---- shared materials ----
const VC = toonMat('#ffffff', { vertexColors: true });                                   // props
const VC_T = toonMat('#ffffff', { vertexColors: true, ramp: 'terrain', rim: 0.12 });    // terrain + big structures
let VC_GROUND = null;   // ground-hugging paving (polygon offset), created in init
let windowMat = null;   // house windows: glow at night
let lampMat = null;     // lantern paper: glow at night
let glowVC = null;      // additive vertex-coloured glow (lava, crystals)
const nightMats = [];   // [{ mat, base, gain }] emissive intensity follows the night

function nightEmissive(color, emissive, base, gain, opts) {
  const m = toonMat(color, Object.assign({ emissive, emissiveIntensity: base, unique: true }, opts || {}));
  nightMats.push({ mat: m, base, gain });
  return m;
}

/** Mesh from merged parts with shared-geometry flag + shadows. */
function meshOf(geo, mat, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.userData.sharedGeometry = true;
  m.castShadow = shadow;
  return m;
}
const geoCache = new Map();
/** Cache merged prop geometry by key (props are created many times, even at runtime). */
function cached(key, make) {
  let g = geoCache.get(key);
  if (!g) { g = make(); geoCache.set(key, g); }
  return g;
}

// -----------------------------------------------------------------------------
// 1. Terrain: colours, normals, chunk meshes, map canvas
// -----------------------------------------------------------------------------
let vcol = null;       // Float32Array(NV*NV*3) linear RGB per grid vertex
let vnorm = null;      // Float32Array(NV*NV*3)
let grassMask = null;  // Uint8Array(NV*NV): 0..255 how grassy a vertex is (drives the near-grass field)
const terrainChunks = [];
let mapCanvas = null;

// Dirt trails between landmarks (terrain tint only; scenery keeps off them).
const ROADS = [
  ...VILLAGE.lanes.map((l) => l.pts),                                      // inside the village; the next four go on from their ends
  [[-8, 250], [-2, 215], [14, 182], [30, 156]],
  [[14, 182], [60, 186], [96, 186]],
  [[25, 301.2], [40, 300], [90, 292], [141, 290], [190, 268], [236, 246], [262, 236], [300, 236], [340, 238], [371, 234]],
  [[-49, 308], [-80, 300], [-108, 250], [-111, 220]],
  [[-80, 300], [-150, 290], [-211, 268], [-250, 210], [-240, 160], [-232, 124]],
  [[-232, 122], [-262, 95], [-300, 60], [-335, 20], [-352, -8], [-366, -30]],
  [[30, 156], [60, 120], [98, 74], [150, 10], [190, -50], [228, -88], [255, -125], [300, -170], [350, -212], [372, -230]],
  [[-232, 122], [-228, -18], [-200, -120], [-140, -200], [-114, -300], [-70, -340], [-34, -350]],
  [[-9.5, 352], [-5.6, 364], [-6, 381]],                                    // from the foot of Lamp Lane to the homestead gate (HOME.md)
];
let roadSeg = null; // Float32Array [x0,z0,x1,z1, minx,minz,maxx,maxz] per segment
const ROAD_CELL = 32, ROAD_WOBBLE = 9;
const roadRows = new Map(); // cell z -> cell x -> offsets in roadSeg, in original order
function buildRoads() {
  const list = [];
  for (const r of ROADS) for (let i = 0; i < r.length - 1; i++) {
    const a = r[i], b = r[i + 1];
    list.push(a[0], a[1], b[0], b[1], Math.min(a[0], b[0]) - 14, Math.min(a[1], b[1]) - 14, Math.max(a[0], b[0]) + 14, Math.max(a[1], b[1]) + 14);
  }
  roadSeg = new Float32Array(list);
  // The ground bake asks for more than 640,000 distances. Index the actual
  // float32 bounds, already padded by 14 m. Noise moves each coordinate by
  // at most half ROAD_WOBBLE, so empty cells can skip even the noise lookup.
  roadRows.clear();
  const margin = Math.ceil(ROAD_WOBBLE / 2);
  for (let i = 0; i < roadSeg.length; i += 8) {
    const x0 = Math.floor((roadSeg[i + 4] - margin) / ROAD_CELL);
    const z0 = Math.floor((roadSeg[i + 5] - margin) / ROAD_CELL);
    const x1 = Math.floor((roadSeg[i + 6] + margin) / ROAD_CELL);
    const z1 = Math.floor((roadSeg[i + 7] + margin) / ROAD_CELL);
    for (let iz = z0; iz <= z1; iz++) {
      let row = roadRows.get(iz);
      if (!row) roadRows.set(iz, row = new Map());
      for (let ix = x0; ix <= x1; ix++) {
        let offsets = row.get(ix);
        if (!offsets) row.set(ix, offsets = []);
        offsets.push(i);
      }
    }
  }
}
/** Distance to the nearest (slightly wobbly) trail, capped at 99. */
function roadDist(x, z) {
  const offsets = roadRows.get(Math.floor(z / ROAD_CELL))?.get(Math.floor(x / ROAD_CELL));
  if (!offsets) return 99;
  const wob = ROAD_WOBBLE * smoothstep(54, 84, Math.hypot(x - VILLAGE.x, z - VILLAGE.z));      // straight between the houses, wandering outside
  const wx = x + (valueNoise2(x * 0.021, z * 0.021, 71) - 0.5) * wob;
  const wz = z + (valueNoise2(x * 0.021 + 40, z * 0.021 - 17, 72) - 0.5) * wob;
  let best = 9801;
  const s = roadSeg;
  for (let k = 0; k < offsets.length; k++) {
    const i = offsets[k];
    if (wx < s[i + 4] || wz < s[i + 5] || wx > s[i + 6] || wz > s[i + 7]) continue;
    const ax = s[i + 2] - s[i], az = s[i + 3] - s[i + 1];
    let t = ((wx - s[i]) * ax + (wz - s[i + 1]) * az) / (ax * ax + az * az);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = wx - (s[i] + ax * t), dz = wz - (s[i + 1] + az * t);
    const d2 = dx * dx + dz * dz;
    if (d2 < best) best = d2;
  }
  return Math.sqrt(best);
}

function buildTerrainColors() {
  const H = TERRAIN.heights;
  vcol = new Float32Array(NV * NV * 3);
  vnorm = new Float32Array(NV * NV * 3);
  grassMask = new Uint8Array(NV * NV);
  const PAL = BIOME_IDS.map((id) => {
    const p = BIOMES[id].palette;
    return [col(p.grassLo), col(p.grassHi), col(p.dirt), col(p.rock), col(p.cliff), col(p.sand)];
  });
  const GRASSY = [1, 0.85, 0.5, 0.1, 0, 0.55];
  const BI_BAD = BIOME_IDS.indexOf('badlands'), BI_PEAK = BIOME_IDS.indexOf('peak');
  const w = new Float64Array(BIOME_IDS.length);
  const deep = col('#2a6f96'), seaSand = col('#58b0a8'), snow = col('#f4fbff'), paving = col('#cfc6d8');
  const cw = TEMPLE.causeway;
  for (let iz = 0; iz < NV; iz++) {
    const z = -HALF + iz * CELL;
    for (let ix = 0; ix < NV; ix++) {
      const x = -HALF + ix * CELL, i = iz * NV + ix, h = H[i];
      // smooth normal from the height grid (same on every chunk edge)
      const hl = H[ix > 0 ? i - 1 : i], hr = H[ix < N ? i + 1 : i], hu = H[iz > 0 ? i - NV : i], hd = H[iz < N ? i + NV : i];
      const sx = (hr - hl) / (ix > 0 && ix < N ? 2 * CELL : CELL), sz = (hd - hu) / (iz > 0 && iz < N ? 2 * CELL : CELL);
      const inv = 1 / Math.hypot(sx, 1, sz);
      vnorm[i * 3] = -sx * inv; vnorm[i * 3 + 1] = inv; vnorm[i * 3 + 2] = -sz * inv;
      if (h < -9) { vcol[i * 3] = deep.r; vcol[i * 3 + 1] = deep.g; vcol[i * 3 + 2] = deep.b; continue; }
      const slope = Math.acos(inv);
      biomeWeights(x, z, w);
      const n = fbm2(x * 0.018, z * 0.018, 3, 61);
      const n2 = valueNoise2(x * 0.09, z * 0.09, 13);
      // painterly: three broad tone steps between grassLo and grassHi instead of a smooth gradient
      const tg = smoothstep(0.3, 0.7, n);
      const tone = tg < 0.33 ? 0.12 : tg < 0.66 ? 0.5 : 0.9;
      const tq = lerp(tg, tone, 0.6);
      let gr = 0, gg = 0, gb = 0, dr = 0, dg = 0, db = 0, rr = 0, rg = 0, rb = 0, cr = 0, cg = 0, cb = 0, sr = 0, sg = 0, sb = 0, grassy = 0;
      for (let b = 0; b < w.length; b++) {
        const wb = w[b];
        if (wb < 0.004) continue;
        const p = PAL[b];
        gr += wb * lerp(p[0].r, p[1].r, tq); gg += wb * lerp(p[0].g, p[1].g, tq); gb += wb * lerp(p[0].b, p[1].b, tq);
        dr += wb * p[2].r; dg += wb * p[2].g; db += wb * p[2].b;
        rr += wb * p[3].r; rg += wb * p[3].g; rb += wb * p[3].b;
        cr += wb * p[4].r; cg += wb * p[4].g; cb += wb * p[4].b;
        sr += wb * p[5].r; sg += wb * p[5].g; sb += wb * p[5].b;
        grassy += wb * GRASSY[b];
      }
      let r = gr, g = gg, bl = gb;
      // bare dirt patches
      const dirtK = smoothstep(0.6, 0.74, fbm2(x * 0.031 + 9, z * 0.031 - 4, 2, 91)) * 0.4;
      r = lerp(r, dr, dirtK); g = lerp(g, dg, dirtK); bl = lerp(bl, db, dirtK);
      // slopes: rock, then cliff
      const rockK = smoothstep(0.48, 0.7, slope), cliffK = smoothstep(0.76, 1.0, slope);
      r = lerp(r, rr, rockK); g = lerp(g, rg, rockK); bl = lerp(bl, rb, rockK);
      r = lerp(r, cr, cliffK); g = lerp(g, cg, cliffK); bl = lerp(bl, cb, cliffK);
      // Cinderscar strata: striped terraces
      if (w[BI_BAD] > 0.25 && slope > 0.3) {
        const band = (Math.floor((h + n2 * 1.5) / 3.3) & 1) * 0.3 * w[BI_BAD] * smoothstep(0.3, 0.55, slope);
        r = lerp(r, dr * 1.25, band); g = lerp(g, dg * 1.2, band); bl = lerp(bl, db * 1.15, band);
      }
      // snow line (any biome) and frosted ledges on the peak
      const snowK = Math.max(smoothstep(118, 150, h + n * 22) * (1 - cliffK * 0.75), w[BI_PEAK] * (1 - rockK) * 0.35);
      r = lerp(r, snow.r, snowK); g = lerp(g, snow.g, snowK); bl = lerp(bl, snow.b, snowK);
      // trails
      const rd = h > 0.4 ? roadDist(x, z) : 99;
      const roadK = smoothstep(4.6, 2.0, rd) * (1 - cliffK) * (1 - snowK * 0.6);
      r = lerp(r, dr * 1.12, roadK * 0.85); g = lerp(g, dg * 1.1, roadK * 0.85); bl = lerp(bl, db * 1.06, roadK * 0.85);
      // village plaza, temple plateau and causeway: worn stone
      const plazaK = smoothstep(-1.8, 0.4, laneInside(x, z));
      r = lerp(r, dr * 1.1, plazaK); g = lerp(g, dg * 1.08, plazaK); bl = lerp(bl, db * 1.05, plazaK);
      const dt = Math.hypot(x - TEMPLE.x, z - TEMPLE.z);
      let stoneK = smoothstep(TEMPLE.plateauR + 3, TEMPLE.plateauR - 6, dt);
      if (z > cw.z1 - 4 && z < cw.z0 + 4) stoneK = Math.max(stoneK, smoothstep(cw.width, cw.width - 3.5, Math.abs(x - cw.x0)));
      r = lerp(r, paving.r, stoneK * 0.8); g = lerp(g, paving.g, stoneK * 0.8); bl = lerp(bl, paving.b, stoneK * 0.8);
      // beaches and the shallows
      const sandK = smoothstep(2.1, 0.7, h);
      r = lerp(r, sr, sandK); g = lerp(g, sg, sandK); bl = lerp(bl, sb, sandK);
      if (h < 0) {
        const uk = smoothstep(0, -3.5, h), dk = smoothstep(-3, -9, h);
        r = lerp(r, seaSand.r, uk * 0.75); g = lerp(g, seaSand.g, uk * 0.75); bl = lerp(bl, seaSand.b, uk * 0.75);
        r = lerp(r, deep.r, dk); g = lerp(g, deep.g, dk); bl = lerp(bl, deep.b, dk);
      }
      // mottling + a touch of height brightening
      const m = 0.93 + 0.13 * n2 + clamp01(h / 260) * 0.05;
      vcol[i * 3] = r * m; vcol[i * 3 + 1] = g * m; vcol[i * 3 + 2] = bl * m;
      const gm = grassy * (1 - rockK) * (1 - sandK) * (1 - roadK) * (1 - snowK) * (1 - plazaK) * (1 - stoneK) * (1 - dirtK * 1.4) * (h > 0.7 ? 1 : 0);
      grassMask[i] = Math.round(clamp01(gm) * 255);
    }
  }
}

const vertIndex = (x, z) => clamp(Math.round((z + HALF) / CELL), 0, N) * NV + clamp(Math.round((x + HALF) / CELL), 0, N);

/**
 * Painted cliffs: on steep ground the terrain material gets uneven strata, a pale ledge line per layer and short ink
 * cracks, all from world position, so tall rock faces never read as one flat colour. Costs a few fragment ops.
 */
function paintCliffs(mat) {
  const base = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, r) => {
    base.call(mat, shader, r);
    shader.vertexShader = 'varying vec3 vCliffP;\nvarying float vCliffN;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvCliffP = ( modelMatrix * vec4( position, 1.0 ) ).xyz;\nvCliffN = normal.y;');
    shader.fragmentShader = 'varying vec3 vCliffP;\nvarying float vCliffN;\n' + shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  float clK = 1.0 - smoothstep( 0.56, 0.72, vCliffN );
  if ( clK > 0.002 ) {
    vec3 cp = vCliffP;
    float clH = ( cp.y + sin( cp.x * 0.11 + cp.z * 0.07 ) * 1.5 + sin( cp.x * 0.029 - cp.z * 0.041 ) * 3.2 ) / 5.6;
    float clI = floor( clH ), clF = clH - clI, clW = fwidth( clH ) + 0.004;
    float clTone = fract( sin( clI * 12.9898 ) * 43758.5453 );
    float clEdge = smoothstep( 0.0, clW, clF ) - smoothstep( 0.075, 0.075 + clW, clF );
    float clA = ( cp.x + cp.z * 0.8 ) * 0.13 + clTone * 9.0 + sin( cp.y * 0.55 ) * 0.10;
    float clC = abs( fract( clA ) - 0.5 );
    float clAw = fwidth( clA );
    float clCrack = ( 1.0 - smoothstep( 0.012, 0.012 + clAw * 1.5, clC ) ) * step( 0.18, clF ) * step( clF, 0.45 + 0.5 * clTone ) * ( 1.0 - smoothstep( 0.04, 0.16, clAw ) );
    float clFade = 1.0 - smoothstep( 0.22, 0.6, clW );
    vec3 clCol = diffuseColor.rgb * ( 0.86 + 0.24 * clTone );
    clCol = mix( clCol, diffuseColor.rgb * 1.28, clEdge * 0.75 );
    clCol = mix( clCol, diffuseColor.rgb * vec3( 0.56, 0.54, 0.66 ), clCrack * 0.8 );
    diffuseColor.rgb = mix( diffuseColor.rgb, clCol, clK * clFade );
  }`);
  };
  mat.customProgramCacheKey = () => 'lr-cliffs';
}

function buildTerrainMeshes() {
  stage.makeGround({ heights: TERRAIN.heights, NV, HALF, CELL, normals: vnorm, weightsAt: biomeWeights, roadDist, village: VILLAGE, temple: TEMPLE });
  const ground = stage.terrainMaterial();
  const CH = 8, CS = N / CH, CV = CS + 1;
  const H = TERRAIN.heights;
  const idx = new Uint16Array(CS * CS * 6);
  let k = 0;
  // CONTRACT triangulation: a=(ix,iz) b=(ix+1,iz) c=(ix,iz+1) d=(ix+1,iz+1); triangles (a,c,b) and (b,c,d)
  for (let iz = 0; iz < CS; iz++) for (let ix = 0; ix < CS; ix++) {
    const a = iz * CV + ix, b = a + 1, c = a + CV, d = c + 1;
    idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = d;
  }
  const indexAttr = new THREE.BufferAttribute(idx, 1);
  const group = new THREE.Group();
  group.name = 'terrain';
  for (let cz = 0; cz < CH; cz++) for (let cx = 0; cx < CH; cx++) {
    const pos = new Float32Array(CV * CV * 3), nor = new Float32Array(CV * CV * 3), colr = new Float32Array(CV * CV * 3);
    let maxH = -1e9, o = 0;
    for (let iz = 0; iz < CV; iz++) for (let ix = 0; ix < CV; ix++, o += 3) {
      const gx = cx * CS + ix, gz = cz * CS + iz, gi = gz * NV + gx;
      pos[o] = -HALF + gx * CELL; pos[o + 1] = H[gi]; pos[o + 2] = -HALF + gz * CELL;
      nor[o] = vnorm[gi * 3]; nor[o + 1] = vnorm[gi * 3 + 1]; nor[o + 2] = vnorm[gi * 3 + 2];
      colr[o] = vcol[gi * 3]; colr[o + 1] = vcol[gi * 3 + 1]; colr[o + 2] = vcol[gi * 3 + 2];
      if (H[gi] > maxH) maxH = H[gi];
    }
    if (maxH < -6) continue; // open sea: the water is opaque there
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colr, 3));
    geo.setIndex(indexAttr);
    geo.computeBoundingSphere();
    geo.computeBoundingBox();
    const mesh = new THREE.Mesh(geo, ground);
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    mesh.userData.noOutline = true;
    group.add(mesh);
    terrainChunks.push(mesh);
  }
  islandScenery.add(group);
}

/**
 * Leave a hole in the terrain mesh where something else draws the ground: whole grid cells whose middle lies inside the
 * rectangle {x0, z0, x1, z1}. Pass null to close it again. Only what is drawn changes, never a height.
 * Holes are kept by key ('home' for the homestead; the start-area builder uses its own keys), so one owner never closes another's.
 */
const cuts = new Map();
export function cutTerrain(rect, key = 'home') {
  if (rect) cuts.set(key, rect); else cuts.delete(key);
  const list = [...cuts.values()], inside = (x, z) => list.some((r) => (r.test ? r.test(x, z) : x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1));
  for (const m of terrainChunks) {
    const g = m.geometry, full = m.userData.fullIndex || (m.userData.fullIndex = g.index), P = g.attributes.position.array, I = full.array;
    if (!list.length) { if (g.index !== full) g.setIndex(full); continue; }
    const keep = [];
    for (let k = 0; k < I.length; k += 6) {
      const a = I[k] * 3, x = P[a] + CELL / 2, z = P[a + 2] + CELL / 2;
      if (inside(x, z)) continue;
      for (let j = 0; j < 6; j++) keep.push(I[k + j]);
    }
    g.setIndex(keep.length === I.length ? full : new THREE.BufferAttribute(new Uint16Array(keep), 1));
  }
}

function buildMapCanvas() {
  const S = 512;
  mapCanvas = document.createElement('canvas');
  mapCanvas.width = S; mapCanvas.height = S;
  const ctx = mapCanvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const d = img.data, H = TERRAIN.heights;
  const toS = (v) => Math.round(Math.pow(clamp01(v), 1 / 2.2) * 255);
  // light from the north-west so hills read on a north-up map
  const lx = -0.5, ly = 0.7, lz = -0.5;
  for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
    const gx = Math.min(N, Math.round(px / S * N)), gz = Math.min(N, Math.round(py / S * N)), gi = gz * NV + gx;
    const h = H[gi], o = (py * S + px) * 4;
    let r, g, b;
    if (h < 0) {
      const t = smoothstep(0, -9, h);
      r = lerp(0.32, 0.07, t); g = lerp(0.66, 0.26, t); b = lerp(0.74, 0.52, t);
      if (h > -0.9) { r = lerp(r, 0.85, 0.5); g = lerp(g, 0.95, 0.5); b = lerp(b, 0.95, 0.5); } // shoreline foam
    } else {
      const sh = clamp(0.55 + (vnorm[gi * 3] * lx + vnorm[gi * 3 + 1] * ly + vnorm[gi * 3 + 2] * lz) * 0.75, 0.55, 1.2);
      r = vcol[gi * 3] * sh; g = vcol[gi * 3 + 1] * sh; b = vcol[gi * 3 + 2] * sh;
    }
    d[o] = toS(r); d[o + 1] = toS(g); d[o + 2] = toS(b); d[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  for (const b of VILLAGE.buildings) {             // the roofs of Dwampville
    ctx.save(); ctx.translate((b.x + HALF) / SIZE * S, (b.z + HALF) / SIZE * S); ctx.rotate(-b.yaw);
    const w = b.w / SIZE * S, d2 = b.d / SIZE * S; ctx.fillStyle = 'rgba(60,44,70,.75)'; ctx.fillRect(-w / 2 - 0.4, -d2 / 2 - 0.4, w + 0.8, d2 + 0.8);
    ctx.fillStyle = b.roof; ctx.fillRect(-w / 2, -d2 / 2, w, d2); ctx.restore();
  }
}

// -----------------------------------------------------------------------------
// 2. Static collision: uniform spatial hash of circles and oriented boxes
// -----------------------------------------------------------------------------
const GS = 8, GW = SIZE / GS;                 // 8 m cells, 150 x 150
const _sc = [], _sb = [];                     // build-time lists (flattened): circles x,z,r · boxes x,z,hw,hd,cos,sin
let cX = null, cZ = null, cR = null;          // circles
let bX = null, bZ = null, bHW = null, bHD = null, bC = null, bS = null; // boxes
let cellStart = null, cellItems = null;       // CSR: items of cell i = cellItems[cellStart[i] .. cellStart[i+1])
// dynamic obstacles (gates, landmark props): a short dense list scanned linearly
let dynX = new Float32Array(256), dynZ = new Float32Array(256), dynR = new Float32Array(256);
let dynHandle = new Int32Array(256), dynCount = 0, nextHandle = 1;
const _rcOut = { x: 0, z: 0, hit: false };

// how high things are: a number above the ground there, or { h, y: foot, lo: underside above the foot, kind, rise, ridge, dome } (climb/solids.js)
const tall = (x, z, o, kind) => { const q = typeof o === 'number' ? { h: o } : o || {}, y = q.y === undefined ? heightAt(x, z) : q.y; return [q.lo === undefined ? -Infinity : y + q.lo, q.h === undefined ? Infinity : y + q.h, q.kind || kind, q.dome ? { dome: q.dome } : q.ridge ? { ridge: q.ridge, rise: q.rise } : null]; };
function addStaticCircle(x, z, r, o, kind = 'wall') { _sc.push(x, z, r); CLIMB.land.add(CLIMB.round(x, z, r, ...tall(x, z, o, kind))); }
/** Oriented box: centre, full width (local x), full depth (local z), yaw. */
function addStaticBox(x, z, w, d, yaw, o, kind = 'wall') { _sb.push(x, z, w / 2, d / 2, Math.cos(yaw), Math.sin(yaw)); addTop(x, z, w, d, yaw, o, kind); }
/** Only for feet and hands: a roof, a platform, an awning. Nothing on the ground is stopped by it. */
function addTop(x, z, w, d, yaw, o, kind = 'roof') { CLIMB.land.add(CLIMB.box(x, z, w / 2, d / 2, yaw, ...tall(x, z, o, kind))); }
const cellOf = (v) => { const c = ((v + HALF) / GS) | 0; return c < 0 ? 0 : c >= GW ? GW - 1 : c; };

function finalizeColliders() {
  const nc = _sc.length / 3, nb = _sb.length / 6;
  cX = new Float32Array(nc); cZ = new Float32Array(nc); cR = new Float32Array(nc);
  bX = new Float32Array(nb); bZ = new Float32Array(nb); bHW = new Float32Array(nb); bHD = new Float32Array(nb); bC = new Float32Array(nb); bS = new Float32Array(nb);
  const counts = new Int32Array(GW * GW + 1);
  const spans = [];
  for (let i = 0; i < nc; i++) {
    const x = cX[i] = _sc[i * 3], z = cZ[i] = _sc[i * 3 + 1], r = cR[i] = _sc[i * 3 + 2];
    spans.push(i, cellOf(x - r), cellOf(x + r), cellOf(z - r), cellOf(z + r));
  }
  for (let j = 0; j < nb; j++) {
    const x = bX[j] = _sb[j * 6], z = bZ[j] = _sb[j * 6 + 1];
    bHW[j] = _sb[j * 6 + 2]; bHD[j] = _sb[j * 6 + 3]; bC[j] = _sb[j * 6 + 4]; bS[j] = _sb[j * 6 + 5];
    const r = Math.hypot(bHW[j], bHD[j]);
    spans.push(-(j + 1), cellOf(x - r), cellOf(x + r), cellOf(z - r), cellOf(z + r));
  }
  for (let s = 0; s < spans.length; s += 5) {
    for (let gz = spans[s + 3]; gz <= spans[s + 4]; gz++) for (let gx = spans[s + 1]; gx <= spans[s + 2]; gx++) counts[gz * GW + gx + 1]++;
  }
  for (let i = 0; i < GW * GW; i++) counts[i + 1] += counts[i];
  cellStart = counts;
  cellItems = new Int32Array(cellStart[GW * GW]);
  const fill = new Int32Array(GW * GW);
  for (let s = 0; s < spans.length; s += 5) {
    for (let gz = spans[s + 3]; gz <= spans[s + 4]; gz++) for (let gx = spans[s + 1]; gx <= spans[s + 2]; gx++) {
      const c = gz * GW + gx;
      cellItems[cellStart[c] + fill[c]++] = spans[s];
    }
  }
  _sc.length = 0; _sb.length = 0;
}

/**
 * Push the circle (x, z, r) out of every static obstacle and dynamic blocker.
 * Fills out = { x, z, hit } (a shared object when `out` is omitted) and returns it. Allocation free.
 */
export function resolveCircle(x, z, r, out, feet) {
  if (!out) out = _rcOut;
  if (feet !== undefined && feet === feet && x === x && z === z) return CLIMB.solids.resolve(x, z, r, feet, out);   // with a height: over low things, under roofs (climb/)
  let px = x, pz = z, hit = false;
  if (!(px === px) || !(pz === pz)) { out.x = x; out.z = z; out.hit = false; return out; } // NaN guard
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    if (cellStart) {
      const gx0 = cellOf(px - r), gx1 = cellOf(px + r), gz0 = cellOf(pz - r), gz1 = cellOf(pz + r);
      for (let gz = gz0; gz <= gz1; gz++) for (let gx = gx0; gx <= gx1; gx++) {
        const c = gz * GW + gx;
        for (let k = cellStart[c], e = cellStart[c + 1]; k < e; k++) {
          const it = cellItems[k];
          if (it >= 0) {
            const dx = px - cX[it], dz = pz - cZ[it], rr = r + cR[it], d2 = dx * dx + dz * dz;
            if (d2 < rr * rr) {
              const d = Math.sqrt(d2);
              if (d > 1e-4) { const f = (rr - d) / d; px += dx * f; pz += dz * f; } else px += rr;
              moved = hit = true;
            }
          } else {
            const j = -it - 1, cs = bC[j], sn = bS[j];
            const wx = px - bX[j], wz = pz - bZ[j];
            let lx = wx * cs - wz * sn, lz = wx * sn + wz * cs; // world -> box space
            const hw = bHW[j], hd = bHD[j];
            const qx = lx < -hw ? -hw : lx > hw ? hw : lx, qz = lz < -hd ? -hd : lz > hd ? hd : lz;
            const ex = lx - qx, ez = lz - qz, d2 = ex * ex + ez * ez;
            if (d2 >= r * r) continue;
            if (d2 > 1e-8) {
              const d = Math.sqrt(d2), f = (r - d) / d;
              lx += ex * f; lz += ez * f;
            } else if (hw - Math.abs(lx) < hd - Math.abs(lz)) lx = (lx < 0 ? -1 : 1) * (hw + r);
            else lz = (lz < 0 ? -1 : 1) * (hd + r);
            px = bX[j] + lx * cs + lz * sn; pz = bZ[j] - lx * sn + lz * cs;
            moved = hit = true;
          }
        }
      }
    }
    if (extraColliders !== null && extraColliders(px, pz, r, _exOut)) { px = _exOut.x; pz = _exOut.z; moved = hit = true; }
    if (raisedColliders !== null && raisedColliders(px, pz, r, _exOut)) { px = _exOut.x; pz = _exOut.z; moved = hit = true; }
    for (let i = 0; i < dynCount; i++) {
      const dx = px - dynX[i], dz = pz - dynZ[i], rr = r + dynR[i], d2 = dx * dx + dz * dz;
      if (d2 < rr * rr) {
        const d = Math.sqrt(d2);
        if (d > 1e-4) { const f = (rr - d) / d; px += dx * f; pz += dz * f; } else px += rr;
        moved = hit = true;
      }
    }
    if (!moved) break;
  }
  out.x = px; out.z = pz; out.hit = hit;
  return out;
}

let extraColliders = null;
const _exOut = { x: 0, z: 0 };
/** One more set of obstacles, asked once per pass: fn(x, z, r, out) pushes the circle out, fills out {x, z} and returns true when it moved. */
export function setExtraColliders(fn) { extraColliders = typeof fn === 'function' ? fn : null; }
let raisedColliders = null;
/** The same for walls and ramps that players put up (src/worlds/dwamptopia/housing/raise/). */
export function setRaisedColliders(fn) { raisedColliders = typeof fn === 'function' ? fn : null; }

CLIMB.addSource({ near(x, z, r, visit) { for (let i = 0; i < dynCount; i++) if (Math.abs(dynX[i] - x) <= dynR[i] + r && Math.abs(dynZ[i] - z) <= dynR[i] + r) visit({ x: dynX[i], z: dynZ[i], r: dynR[i], lo: -Infinity, top: dynTop.get(dynHandle[i]) ?? Infinity, kind: dynTop.has(dynHandle[i]) ? 'thing' : 'folk' }); } });
const dynTop = new Map();   // handle -> height of its top, for those that have one: { h } above the ground
/** Add a dynamic circular blocker. Returns a numeric handle (never reused) for removeObstacle. */
export function addObstacle(o) {
  if (!o || !(o.r > 0) || !Number.isFinite(o.x) || !Number.isFinite(o.z)) return 0;
  if (dynCount >= dynX.length) {
    const grow = (a, T) => { const b = new T(a.length * 2); b.set(a); return b; };
    dynX = grow(dynX, Float32Array); dynZ = grow(dynZ, Float32Array); dynR = grow(dynR, Float32Array); dynHandle = grow(dynHandle, Int32Array);
  }
  dynX[dynCount] = o.x; dynZ[dynCount] = o.z; dynR[dynCount] = o.r; dynHandle[dynCount] = nextHandle; if (o.h > 0) dynTop.set(nextHandle, heightAt(o.x, o.z) + o.h);
  dynCount++;
  return nextHandle++;
}
/** A felled tree stops nobody, a standing one does (wood/). x, z: where it was planted. */
export function treeSolid(x, z, on) {
  const c = cellOf(z) * GW + cellOf(x);
  for (let k = cellStart[c]; k < cellStart[c + 1]; k++) { const i = cellItems[k]; if (i >= 0 && Math.abs(cX[i] - x) < 0.4 && Math.abs(cZ[i] - z) < 0.4) { if (!on && cR[i] === cR[i]) { downR.set(i, cR[i]); cR[i] = NaN; } else if (on && downR.has(i)) { cR[i] = downR.get(i); downR.delete(i); } } }
  CLIMB.land.near(x, z, 0.5, (q) => { if (q.kind === 'plant' && q.r !== undefined && Math.abs(q.x - x) < 0.4 && Math.abs(q.z - z) < 0.4) { q.lo = on ? -Infinity : Infinity; q.top = on ? Infinity : -Infinity; } });
}
const downR = new Map();
/** Remove a blocker by handle. Unknown / stale handles are ignored. */
export function removeObstacle(handle) {
  if (!handle) return;
  dynTop.delete(handle);
  for (let i = 0; i < dynCount; i++) {
    if (dynHandle[i] !== handle) continue;
    const last = --dynCount;
    dynX[i] = dynX[last]; dynZ[i] = dynZ[last]; dynR[i] = dynR[last]; dynHandle[i] = dynHandle[last];
    return;
  }
}

// Spots that scenery and dressing must keep clear (NPCs, props, placements, gather nodes).
const keepList = [];
function buildKeepList() {
  const add = (x, z, r) => keepList.push(x, z, r);
  add(LIBRARY.x, LIBRARY.z, 3.8);
  for (const id in NPCS) add(NPCS[id].x, NPCS[id].z, 2.2);
  for (const k in VILLAGE.props) add(VILLAGE.props[k].x, VILLAGE.props[k].z, 3.2);
  for (const w of WAYPOINTS) add(w.x, w.z, 3);
  for (const s of SHRINES) add(s.x, s.z, 9);
  for (const y of YARDS) add(y.x, y.z, 14.5);                        // the ringers' yards (hours/)
  for (const c of CHESTS) add(c.x, c.z, 2);
  for (const s of SHARDS) add(s.x, s.z, 1.8);
  for (const q of QUEST_OBJECTS) add(q.x, q.z, 2);
  for (const g of gatherNodes()) add(g.x, g.z, 1.8);
  add(TEMPLE.gate.x, TEMPLE.gate.z, 4);
}
function keepClear(x, z, pad = 0) {
  for (let i = 0; i < keepList.length; i += 3) {
    const dx = x - keepList[i], dz = z - keepList[i + 1], rr = keepList[i + 2] + pad;
    if (dx * dx + dz * dz < rr * rr) return false;
  }
  return true;
}

// -----------------------------------------------------------------------------
// 3. Sky dome (gradient, sun, moon, stars, the Hollow), clouds, lights, fog
// -----------------------------------------------------------------------------
const KEYS = SKY_KEYS.map((k) => ({
  hour: k.hour, top: col(k.top), horizon: col(k.horizon), sun: col(k.sun), ambient: col(k.ambient), fog: col(k.fog),
  rim: col(k.rim), cloud: col(k.cloud), light: k.light, stars: k.stars,
}));
const sky = { top: col('#3f8fe8'), horizon: col('#bfe6ff'), sun: col('#fff4d8'), ambient: col('#b8d0f0'), fog: col('#cfeaff'), rim: col('#fff0c0'), cloud: col('#ffffff'), light: 1, stars: 0 };
const sunDir = new THREE.Vector3(0.3, 0.8, 0.5), moonDir = new THREE.Vector3(-0.3, -0.8, -0.5);
const lightDir = U.lightDir.value;
const bgColor = col('#cfeaff'), biomeFog = col(BIOMES.meadow.palette.fog), GREY = col('#8e98ad'), WHITE = col('#ffffff');
const FOG_FAR = { high: 640, medium: 500, low: 380 };
let skyMesh = null, skyU = null, sunLight = null, hemiLight = null, fog = null;
let fogMul = 1, lightMul = 1, flashT = 9, flash = 0;

function sampleSky(h) {
  let i = 0;
  while (i < KEYS.length - 2 && h >= KEYS[i + 1].hour) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  let t = clamp01((h - a.hour) / (b.hour - a.hour));
  t = t * t * (3 - 2 * t);
  sky.top.lerpColors(a.top, b.top, t); sky.horizon.lerpColors(a.horizon, b.horizon, t); sky.sun.lerpColors(a.sun, b.sun, t);
  sky.ambient.lerpColors(a.ambient, b.ambient, t); sky.fog.lerpColors(a.fog, b.fog, t); sky.rim.lerpColors(a.rim, b.rim, t);
  sky.cloud.lerpColors(a.cloud, b.cloud, t);
  sky.light = lerp(a.light, b.light, t); sky.stars = lerp(a.stars, b.stars, t);
}

/** Sun: up 05:00 (east, +X) to 19:30 (west), leaning south. Moon: up 18:30 to 06:00, leaning north. */
function celestial(hours) {
  const ts = (hours - 5) / 14.5 * Math.PI;
  sunDir.set(Math.cos(ts), Math.sin(ts), 0.42).normalize();
  let hm = hours - 18.5;
  if (hm < 0) hm += 24;
  if (hm <= 11.5) { const tm = hm / 11.5 * Math.PI; moonDir.set(Math.cos(tm) * 0.9, Math.sin(tm), -0.38).normalize(); }
  else moonDir.set(0.2, -0.6, -0.38).normalize();
  // the one directional light: whichever body is up, never lower than ~13 degrees so bands stay readable
  const k = smoothstep(-0.04, 0.14, sunDir.y);
  _v1.copy(sunDir); if (_v1.y < 0.22) { _v1.y = 0.22; _v1.normalize(); }
  _v2.copy(moonDir); if (_v2.y < 0.3) { _v2.y = 0.3; _v2.normalize(); }
  lightDir.copy(_v2).lerp(_v1, k).normalize();
}

const SKY_VERT = /* glsl */`
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * p;
}`;
const SKY_FRAG = /* glsl */`
uniform vec3 uTop, uHorizon, uBottom, uSunDir, uMoonDir, uSunCol, uMoonCol, uHollowDir, uHollowGlow;
uniform float uStars, uTime, uRelit, uFlash;
varying vec3 vDir;
float h13(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float starField(vec3 d, float scale, float cut) {
  vec3 g = d * scale; vec3 id = floor(g); vec3 f = fract(g) - 0.5;
  float r = h13(id);
  float s = step(cut, r) * smoothstep(0.1 + 0.16 * fract(r * 17.0), 0.0, length(f));
  return s * (0.55 + 0.45 * sin(uTime * (1.2 + 3.0 * fract(r * 7.0)) + r * 90.0));
}
void main() {
  vec3 d = normalize(vDir);
  float e = d.y;
  vec3 col = mix(uHorizon, uTop, pow(smoothstep(0.0, 0.62, e), 0.8));
  col = mix(col, uHorizon, 0.3 * smoothstep(0.24, 0.0, e));
  float above = smoothstep(-0.03, 0.08, e);
  if (uStars > 0.01) col += starField(d, 64.0, 0.9) * uStars * above * vec3(1.0, 0.96, 0.86);
  // sun: hard anime disc + soft halo
  float sd = dot(d, uSunDir);
  col += uSunCol * (pow(max(sd, 0.0), 26.0) * 0.32 + pow(max(sd, 0.0), 5.0) * 0.1) * above;
  col = mix(col, min(uSunCol * 1.25 + 0.12, vec3(1.0)), smoothstep(0.99905, 0.9993, sd) * above);
  // moon: crescent
  float md = dot(d, uMoonDir);
  float moon = smoothstep(0.9986, 0.99885, md);
  float cut = smoothstep(0.9988, 0.9991, dot(d, normalize(uMoonDir + vec3(0.02, 0.012, 0.006))));
  col += uMoonCol * pow(max(md, 0.0), 70.0) * 0.22 * above;
  col = mix(col, uMoonCol, moon * (1.0 - cut * 0.9) * above);
  // the Hollow: a jagged hole where a piece of the sky fell out, cracks spreading from it
  float hz = dot(d, uHollowDir);
  if (hz > 0.6) {
    vec3 t1 = normalize(cross(uHollowDir, vec3(1.0, 0.0, 0.0)));
    vec3 t2 = cross(uHollowDir, t1);
    vec2 p = vec2(dot(d, t1), dot(d, t2)) / 0.125;
    float ang = atan(p.y, p.x), rr = length(p);
    float edge = 0.62 + 0.2 * abs(sin(ang * 2.5 + 0.6)) + 0.1 * sin(ang * 7.0 + 2.0) + 0.05 * sin(ang * 13.0);
    float q = rr / edge;
    float inside = smoothstep(1.0, 0.95, q);
    vec3 hole = vec3(0.022, 0.016, 0.075) + starField(d, 120.0, 0.86) * vec3(0.85, 0.8, 1.0);
    hole = mix(hole, uHollowGlow * 1.15, uRelit * smoothstep(0.95, 0.0, q));
    hole += uHollowGlow * uRelit * smoothstep(0.16, 0.0, rr) * 1.5;
    col = mix(col, hole, inside);
    col += uHollowGlow * exp(-abs(q - 1.0) * 15.0) * 0.75;
    float crack = smoothstep(0.04, 0.0, abs(sin(ang * 3.5 + 0.9 + 0.3 * sin(rr * 5.0)))) * smoothstep(2.6, 1.0, q) * step(1.0, q);
    col += uHollowGlow * crack * 0.3;
  }
  col = mix(uBottom, col, smoothstep(-0.07, 0.03, e));
  col += uFlash * vec3(0.55, 0.6, 0.75);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function buildSky() {
  skyU = {
    uTop: { value: col('#3f8fe8') }, uHorizon: { value: col('#bfe6ff') }, uBottom: { value: col('#cfeaff') },
    uSunDir: { value: sunDir }, uMoonDir: { value: moonDir }, uSunCol: { value: col('#fff4d8') }, uMoonCol: { value: col('#e6ecff') },
    uHollowDir: { value: new THREE.Vector3(0.1, 0.8, -0.59).normalize() }, uHollowGlow: { value: col('#cdbcff') },
    uStars: { value: 0 }, uTime: U.time, uRelit: { value: 0 }, uFlash: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({ uniforms: skyU, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false });
  skyMesh = new THREE.Mesh(new THREE.SphereGeometry(1300, 32, 20), mat);
  skyMesh.frustumCulled = false;
  skyMesh.renderOrder = -100;
  skyMesh.userData.noOutline = true;
  skyMesh.visible = false;           // the painted sky (anime/env/sky.js) draws instead
  scene.add(skyMesh);
  stage.makeSky(); feet.init(scene); G.sys.daylight = daylight;

  sunLight = new THREE.DirectionalLight(0xffffff, 2.2);
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.05;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 320;
  hemiLight = new THREE.HemisphereLight(0xffffff, 0x8890a8, 1.0);
  scene.add(sunLight, sunLight.target, hemiLight);
  fog = new THREE.Fog(bgColor.getHex(), 100, 640);
  scene.fog = fog;
}

// ---- clouds: fluffy instanced blobs drifting on the wind around the camera ----
const CLOUD_R = 1000, CLOUD_N = 30;
const cloudMeshes = [];
const cloudData = new Float32Array(CLOUD_N * 7); // x, z, alt, sx, sy, cos, sin
let cloudOffX = 0, cloudOffZ = 0, cloudU = null;

function cloudGeo(seed) {
  const rng = makeRng(seed), parts = [];
  const n = 6 + rng.int(0, 3);
  for (let i = 0; i < n; i++) {
    const r = rng.range(0.26, 0.46) * (i === 0 ? 1.35 : 1);
    parts.push(part(_ICO[2], null, { x: i === 0 ? 0 : rng.range(-0.85, 0.85), y: r * 0.5 + rng.range(0, 0.1), z: rng.range(-0.3, 0.3), sx: r * 1.3, sy: r * 0.82, sz: r }));
  }
  const g = mergeGeometries(parts);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0.06) p.setY(i, 0.06 - (0.06 - y) * 0.12); } // flat bottoms
  g.computeBoundingSphere();
  return g;
}

function buildClouds() {
  cloudU = { uLit: { value: col('#ffffff') }, uShade: { value: col('#c8d8f0') }, uLightDir: U.lightDir };
  const mat = new THREE.ShaderMaterial({
    uniforms: cloudU, transparent: true, fog: false,
    vertexShader: /* glsl */`
      varying vec3 vN; varying vec3 vW; varying float vY;
      void main() {
        vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vW = wp.xyz; vY = position.y;
        vN = normalize(mat3(instanceMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uLit, uShade, uLightDir;
      varying vec3 vN; varying vec3 vW; varying float vY;
      void main() {
        float nl = dot(normalize(vN), uLightDir) * 0.55 + vY * 1.1 - 0.22;
        vec3 c = mix(uShade, uLit, smoothstep(0.0, 0.05, nl));
        c = mix(c, min(uLit * 1.06 + 0.04, vec3(1.0)), smoothstep(0.5, 0.55, nl));
        float d = length(vW.xz - cameraPosition.xz);
        gl_FragColor = vec4(c, 1.0 - smoothstep(680.0, 960.0, d));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const rng = makeRng(WORLD.seed + 5);
  const per = CLOUD_N / 3;
  for (let v = 0; v < 3; v++) {
    const m = new THREE.InstancedMesh(cloudGeo(900 + v * 13), mat, per);
    m.frustumCulled = false; m.renderOrder = -50; m.userData.noOutline = true;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(m);
    cloudMeshes.push(m);
  }
  for (let i = 0; i < CLOUD_N; i++) {
    const s = rng.range(48, 92), a = rng() * TAU;
    cloudData[i * 7] = rng.range(0, CLOUD_R * 2); cloudData[i * 7 + 1] = rng.range(0, CLOUD_R * 2); cloudData[i * 7 + 2] = rng.range(290, 400);
    cloudData[i * 7 + 3] = s; cloudData[i * 7 + 4] = s * rng.range(0.7, 0.95); cloudData[i * 7 + 5] = Math.cos(a); cloudData[i * 7 + 6] = Math.sin(a);
  }
}

function updateClouds(dt) {
  cloudOffX += G.env.windX * dt * 5; cloudOffZ += G.env.windZ * dt * 5;
  const W2 = CLOUD_R * 2, per = CLOUD_N / 3, cxm = camera.position.x, czm = camera.position.z;
  for (let v = 0; v < 3; v++) {
    const arr = cloudMeshes[v].instanceMatrix.array;
    for (let j = 0; j < per; j++) {
      const i = (v * per + j) * 7, o = j * 16;
      let x = (cloudData[i] + cloudOffX - cxm) % W2; if (x < 0) x += W2;
      let z = (cloudData[i + 1] + cloudOffZ - czm) % W2; if (z < 0) z += W2;
      const sx = cloudData[i + 3], sy = cloudData[i + 4], c = cloudData[i + 5], s = cloudData[i + 6];
      arr[o] = c * sx; arr[o + 1] = 0; arr[o + 2] = -s * sx; arr[o + 3] = 0;
      arr[o + 4] = 0; arr[o + 5] = sy; arr[o + 6] = 0; arr[o + 7] = 0;
      arr[o + 8] = s * sx * 0.75; arr[o + 9] = 0; arr[o + 10] = c * sx * 0.75; arr[o + 11] = 0;
      arr[o + 12] = x - CLOUD_R + cxm; arr[o + 13] = cloudData[i + 2]; arr[o + 14] = z - CLOUD_R + czm; arr[o + 15] = 1;
    }
    cloudMeshes[v].instanceMatrix.needsUpdate = true;
  }
}

// -----------------------------------------------------------------------------
// 4. The sea
// -----------------------------------------------------------------------------
let waterU = null;
const WATER_TINT = {
  meadow: ['#8ff2e2', '#3fb6ea', '#2a66c8'], highlands: ['#8feadc', '#3aa6d8', '#2560b8'], marsh: ['#8fe8b4', '#3aa890', '#1f6a78'],
  badlands: ['#a8e8d8', '#4ab0d0', '#2c64b0'], peak: ['#c8f4ff', '#6ac4f0', '#3a78d0'], crown: ['#b8ecff', '#5ab8f0', '#3470d0'],
};
const waterCur = [col(WATER_TINT.meadow[0]), col(WATER_TINT.meadow[1]), col(WATER_TINT.meadow[2])];

function buildWater() {
  const H = TERRAIN.heights;
  const data = new Uint8Array(NV * NV * 4);
  for (let i = 0; i < NV * NV; i++) {
    const h = H[i];
    data[i * 4] = Math.round(Math.sqrt(clamp01(-h / 12)) * 255);   // sqrt-encoded depth (0..12 m)
    data[i * 4 + 1] = Math.round(clamp01(h / 2) * 255);            // land height just above the waterline
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, NV, NV, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  tex.needsUpdate = true;
  waterU = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    uShallow: { value: col('#8ff2e2') }, uMid: { value: col('#3fb6ea') }, uDeep: { value: col('#2a66c8') }, uFoam: { value: col('#ffffff') },
    uSky: { value: col('#bfe6ff') }, uSunCol: { value: col('#fff4d8') },
  }]);
  waterU.uDepthTex = { value: tex };
  waterU.uTime = U.time;
  waterU.uLightDir = U.lightDir;
  const mat = new THREE.ShaderMaterial({
    uniforms: waterU, transparent: true, depthWrite: false, fog: true,
    vertexShader: /* glsl */`
      varying vec3 vW;
      #include <fog_pars_vertex>
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vW = wp.xyz;
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uDepthTex;
      uniform vec3 uShallow, uMid, uDeep, uFoam, uSky, uSunCol, uLightDir;
      uniform float uTime;
      varying vec3 vW;
      #include <fog_pars_fragment>
      float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      // distance between the two nearest drifting cell points: thin where cells meet (toon caustic web)
      float web(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        float d1 = 8.0, d2 = 8.0;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
          vec2 g = vec2(float(x), float(y));
          vec2 o = vec2(h21(i + g), h21(i + g + 17.3));
          o = 0.5 + 0.4 * sin(uTime * 0.7 + 6.2831 * o);
          float d = length(g + o - f);
          if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
        }
        return d2 - d1;
      }
      void main() {
        vec2 uv = (vW.xz + 600.0) / 1200.0;
        float inMap = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
        vec4 tx = texture2D(uDepthTex, clamp(uv, 0.0, 1.0));
        float depth = mix(14.0, tx.r * tx.r * 12.0, inMap);
        float wob = vn(vW.xz * 0.35 + vec2(uTime * 0.25, -uTime * 0.18));
        vec3 c = mix(uShallow, uMid, smoothstep(0.1, 1.8, depth));
        c = mix(c, uDeep, smoothstep(1.5, 7.0, depth));
        float dist = length(cameraPosition - vW);
        float near = 1.0 - smoothstep(90.0, 260.0, dist);
        float lines = smoothstep(0.075, 0.02, web(vW.xz * 0.22 + wob * 0.6)) * near;
        c += uFoam * lines * 0.17 * (1.0 - 0.6 * smoothstep(4.0, 10.0, depth));
        float swell = smoothstep(0.62, 0.7, vn(vW.xz * vec2(0.035, 0.09) + vec2(uTime * 0.06, uTime * 0.11)));
        c += uFoam * swell * 0.06;
        // foam: a solid fringe on the waterline, then bands rolling in
        float fringe = smoothstep(0.42, 0.22, depth + wob * 0.25);
        float bands = sin(depth * 5.5 - uTime * 1.4 + wob * 4.0);
        float roll = smoothstep(0.72, 0.86, bands) * smoothstep(1.7, 0.4, depth) * step(0.02, depth);
        float foam = clamp(max(fringe, roll * 0.85), 0.0, 1.0) * inMap;
        vec3 V = normalize(cameraPosition - vW);
        c = mix(c, uSky, pow(1.0 - max(V.y, 0.0), 3.0) * 0.55);
        // glitter toward the light
        float gl = pow(max(dot(normalize(V + uLightDir), vec3(0.0, 1.0, 0.0)), 0.0), 220.0);
        c += uSunCol * gl * step(0.5, vn(vW.xz * 1.9 + uTime * 0.9)) * 0.7;
        c = mix(c, uFoam, foam);
        float a = max(mix(0.58, 1.0, smoothstep(0.0, 4.0, depth)), foam);
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const g = new THREE.PlaneGeometry(6400, 6400, 1, 1);
  g.rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(g, mat);
  water.position.y = C.SEA_LEVEL;
  water.renderOrder = -1;
  water.frustumCulled = false;
  water.userData.noOutline = true;
  water.matrixAutoUpdate = false;
  water.updateMatrix();
  scene.add(water);
}

// -----------------------------------------------------------------------------
// 5. Day / night clock and weather
// -----------------------------------------------------------------------------
const evPhase = { phase: 'day', prev: 'day' }, evDay = { day: 1 }, evWeather = { weather: 'clear', prev: 'clear' };
const evBiome = { biome: 'meadow', prev: 'meadow' }, evLightning = { x: 0, z: 0 };
let lastPhase = null, biomeT = 0, lightningT = 10, windAng = 0.4, windMag = 0.75;
let wxPoints = null, wxU = null, wxType = null, wxK = 0, wxRoof = false;      // wxRoof: the hero stood in a house last frame, so nothing falls round the camera
const WX = {
  rain:  { vx: 0, vy: -25, size: 0.78, color: '#cfe6ff', color2: '#ffffff', opacity: 0.34, sway: 0.0, shape: 0, box: [34, 26, 34], wind: 4, additive: false },
  snow:  { vx: 0, vy: -2.4, size: 0.16, color: '#ffffff', color2: '#dff3ff', opacity: 0.92, sway: 0.7, shape: 1, box: [40, 24, 40], wind: 2.5, additive: false },
  ash:   { vx: 0, vy: -1.3, size: 0.13, color: '#6a5a5c', color2: '#ff9a4a', opacity: 0.85, sway: 0.9, shape: 2, box: [40, 24, 40], wind: 2, additive: false },
  motes: { vx: 0, vy: 0.4, size: 0.24, color: '#7af7e0', color2: '#c9a0ff', opacity: 0.8, sway: 1.3, shape: 3, box: [44, 18, 44], wind: 0.6, additive: true },
};
const WX_COUNT = { high: 2600, medium: 1500, low: 700 };

const reducedWeatherMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
let weatherBudget = WX_COUNT.high, rainDensity = 1;
function setParticleBudget() {
  const falling = wxType === 'rain' || wxType === 'snow';
  const strength = falling ? clamp01(G.sys.real?.climate?.rainScale ?? 1) * (wxType === 'rain' ? .62 * rainDensity : 1) : 1;
  const count = Math.ceil(weatherBudget * strength);
  if (wxPoints && wxPoints.geometry.drawRange.count !== count) wxPoints.geometry.setDrawRange(0, count);
}
// Rain and puddles use the same camera-relative transform. Select across
// all mounted roots before writing either caller's four shader slots.
export const rainCoverLimit = 4;
// Nearby solid roofs intercept precipitation independently of whose
// doorway or map is active. World metres, including the district offset.
// A single cached height field serves both drops and rain on paving.
import {covers as roofContains,surfaceOf as roofSurface} from '../../../mechanics/climb/solids.js';
const roofN=128, roofSpan=40, roofStep=roofSpan/roofN, emptySky=-1e8;
const makeRoofGrid=()=>new Float32Array(roofN*roofN).fill(emptySky);
const rainGrid=new THREE.DataTexture(makeRoofGrid(),roofN,roofN,THREE.RedFormat,THREE.FloatType);
rainGrid.minFilter=rainGrid.magFilter=THREE.NearestFilter;
rainGrid.generateMipmaps=false;
rainGrid.needsUpdate=true;
const gridRect=new THREE.Vector3();
export const roofWeatherUniforms={uRoofGrid:{value:rainGrid},uRoofRect:{value:gridRect}};
export const roofWeatherShader=`
 uniform sampler2D uRoofGrid;
 uniform vec3 uRoofRect;
 bool roofAbove(vec3 worldPos){
   if(uRoofRect.z<=0.0)return false;
   vec2 uv=(worldPos.xz-uRoofRect.xy)*uRoofRect.z;
   if(any(lessThan(uv,vec2(0.0)))||any(greaterThanEqual(uv,vec2(1.0))))return false;
   return worldPos.y<texture2D(uRoofGrid,uv).r;
 }`;
let pendingHeights=makeRoofGrid(),roofOwner=null,roofRevision=-1,roofWork=null,nextRoofCheck=0;
function shelteredColumn(p){
  if(!p||!gridRect.z)return false;
  const i=Math.floor((p.x-gridRect.x)/roofStep),j=Math.floor((p.z-gridRect.y)/roofStep);
  return i>=0&&j>=0&&i<roofN&&j<roofN&&p.y<rainGrid.image.data[j*roofN+i];
}
function updateRoofGrid(active){
  const owner=active?G.sys.real?.rainRoofs:null;
  const eye=camera.position;
  if(owner!==roofOwner||Math.abs(eye.x-gridRect.x-roofSpan/2)>roofSpan||
     Math.abs(eye.z-gridRect.y-roofSpan/2)>roofSpan){
    if(owner!==roofOwner||gridRect.z){
      roofOwner=owner;gridRect.z=0;roofWork=null;nextRoofCheck=0;
    }
  }
  if(!owner)return;
  const now=performance.now();
  if(roofWork&&(Math.abs(eye.x-roofWork.x-roofSpan/2)>roofSpan/2||
                Math.abs(eye.z-roofWork.z-roofSpan/2)>roofSpan/2))roofWork=null;
  if(!roofWork){
    const revision=owner.revision();
    if(gridRect.z&&now<nextRoofCheck)return;
    if(gridRect.z&&revision===roofRevision&&Math.abs(eye.x-gridRect.x-roofSpan/2)<2.5&&
       Math.abs(eye.z-gridRect.y-roofSpan/2)<2.5)return;
    const x=Math.round(eye.x/roofStep)*roofStep-roofSpan/2;
    const z=Math.round(eye.z/roofStep)*roofStep-roofSpan/2;
    const unique=new Set();
    owner.near(x+roofSpan/2,z+roofSpan/2,roofSpan/2,q=>{
      if(q.kind==='roof'&&Number.isFinite(q.top)&&!q.stair)unique.add(q);
    });
    pendingHeights.fill(emptySky);
    roofWork={x,z,revision,roofs:[...unique],index:0,row:-1};
    nextRoofCheck=now+200;
  }
  // A partial rebuild is never visible. Continue across frames, keeping
  // the last complete tile at its original coordinates during a walk.
  const work=roofWork,{x,z,roofs}=work;
  let checks=0;
  while(work.index<roofs.length){
    const q=roofs[work.index];
    const rx=q.r??(Math.abs(q.hx*q.c)+Math.abs(q.hz*q.s));
    const rz=q.r??(Math.abs(q.hx*q.s)+Math.abs(q.hz*q.c));
    const i0=Math.max(0,Math.floor((q.x-rx-x)/roofStep));
    const i1=Math.min(roofN-1,Math.floor((q.x+rx-x)/roofStep));
    const end=Math.min(roofN-1,Math.floor((q.z+rz-z)/roofStep));
    if(work.row<0)work.row=Math.max(0,Math.floor((q.z-rz-z)/roofStep));
    while(work.row<=end&&i0<=i1){
      const j=work.row++,b=z+(j+.5)*roofStep;
      for(let i=i0;i<=i1;i++){
        const a=x+(i+.5)*roofStep;
        if(!roofContains(q,a,b))continue;
        const h=q.sampleTop?q.sampleTop(a,b):q.ridge||q.tilt||q.dome?roofSurface(q,a,b):q.top;
        const n=j*roofN+i;
        if(Number.isFinite(h)&&h>pendingHeights[n])pendingHeights[n]=h;
      }
      checks+=i1-i0+1;
      if(checks>=512){
        if(performance.now()-now>1.5)return;
        checks=0;
      }
    }
    work.index++;work.row=-1;
    if(work.index%32===0&&performance.now()-now>1.5)return;
  }
  const old=rainGrid.image.data;
  rainGrid.image.data=pendingHeights;pendingHeights=old;rainGrid.needsUpdate=true;
  gridRect.set(x,z,1/roofSpan);roofRevision=work.revision;roofWork=null;
}

const rainInverse = new THREE.Matrix4(), rainEye = new THREE.Vector3(), rainFeet = new THREE.Vector3();
function rainPick() {
  return { id: -1, score: Infinity, inverse: new THREE.Matrix4(), x: 0, y: 0, z: 0, w: 0, h: 0, t: 0 };
}
const rainNear = Array.from({length: rainCoverLimit}, rainPick);
const eyeRoof = rainPick(), feetRoof = rainPick();
let rainRadius = 0, rainId = 0;

// Outside: squared distance to the actual box, including level separation.
// Inside: prefer more lateral clearance. A floor-level probe would otherwise
// tie all nine nested Custom House rectangles on their common bottom face.
function rainDistance(p, b) {
  const x = Math.abs(p.x-b.x)-b.w/2, z = Math.abs(p.z-b.z)-b.t/2;
  const y = Math.max(b.bottom-p.y, p.y-b.top);
  if (b.oval) {
    // Rank by signed radial clearance in units of the shorter radius.
    const r = Math.hypot(2*(p.x-b.x)/b.w, 2*(p.z-b.z)/b.t);
    const clearance = (r-1)*Math.min(b.w,b.t)*.5;
    if (clearance <= 0 && y <= 0) return clearance;
    return Math.max(0,clearance)**2 + Math.max(0,y)**2;
  }
  if (x <= 0 && y <= 0 && z <= 0) return Math.max(x, z);
  return Math.max(0,x)**2 + Math.max(0,y)**2 + Math.max(0,z)**2;
}
function saveRainPick(slot, b, score) {
  slot.id = rainId;
  slot.score = score;
  slot.inverse.copy(rainInverse);
  slot.oval = b.oval === true;
  slot.x = rainEye.x-b.x; slot.y = rainEye.y-(b.top+b.bottom)/2; slot.z = rainEye.z-b.z;
  slot.w = b.w; slot.h = b.top-b.bottom; slot.t = b.t;
}
function collectRainCovers(covers, root) {
  let node = root;
  while (node && node.visible && node !== scene) node = node.parent;
  if (node !== scene) return;
  root.updateWorldMatrix(true, false);
  rainInverse.copy(root.matrixWorld).invert();
  rainEye.copy(camera.position).applyMatrix4(rainInverse);
  rainFeet.copy(G.player?.pos ?? camera.position).applyMatrix4(rainInverse);
  for (let i = 0; i < covers.length; i++) {
    const b = covers[i];
    if (Math.abs(rainEye.x-b.x) > rainRadius+b.w/2 || Math.abs(rainEye.z-b.z) > rainRadius+b.t/2 ||
        rainEye.y > b.top+rainRadius || rainEye.y < b.bottom-rainRadius) continue;
    rainId++;
    const eye = rainDistance(rainEye,b), feet = rainDistance(rainFeet,b);
    if (eye <= 0 && eye < eyeRoof.score) saveRainPick(eyeRoof,b,eye);
    if (feet <= 0 && feet < feetRoof.score) saveRainPick(feetRoof,b,feet);
    const score = Math.min(eye,feet);
    let j = rainCoverLimit-1;
    const spare = rainNear[j];
    if (score >= spare.score) continue;
    while (j && score < rainNear[j-1].score) {
      rainNear[j] = rainNear[j-1];
      j--;
    }
    rainNear[j] = spare;
    saveRainPick(spare,b,score);
  }
}
function writeRainCover(uniforms, slot) {
  const m = uniforms.uRainBox.value[uniforms.uCoverCount.value++];
  m.makeScale(2/slot.w, 2/slot.h, 2/slot.t).multiply(slot.inverse);
  m.setPosition(2*slot.x/slot.w, 2*slot.y/slot.h, 2*slot.z/slot.t);
  // Both shaders use affine xyz without a perspective divide. Carry
  // the oval flag in the unused homogeneous component, resetting on reuse.
  m.elements[15] = slot.oval ? -1 : 1;
}
export function updateRainCovers(raining, uniforms = wxU) {
  uniforms.uCoverCount.value = 0;
  if (!raining || !G.sys.real || !G.sys.rainCovers?.size) return;
  const box = uniforms.uBox.value;
  rainRadius = .5 * Math.hypot(box.x, box.y, box.z);
  rainId = 0;
  eyeRoof.id = feetRoof.id = -1;
  eyeRoof.score = feetRoof.score = Infinity;
  for (let i = 0; i < rainCoverLimit; i++) rainNear[i].score = Infinity;
  G.sys.rainCovers.forEach(collectRainCovers);
  // Reserve both occupied volumes at a doorway, counting a shared box once.
  if (eyeRoof.id !== -1) writeRainCover(uniforms,eyeRoof);
  if (feetRoof.id !== -1 && feetRoof.id !== eyeRoof.id) writeRainCover(uniforms,feetRoof);
  for (let i = 0; i < rainCoverLimit && uniforms.uCoverCount.value < rainCoverLimit; i++) {
    const slot = rainNear[i];
    if (slot.score === Infinity) break;
    if (slot.id !== eyeRoof.id && slot.id !== feetRoof.id) writeRainCover(uniforms,slot);
  }
}
function buildWeatherParticles() {
  const MAXN = WX_COUNT.high;
  const pos = new Float32Array(MAXN * 3), rnd = new Float32Array(MAXN);
  const rng = makeRng(4242);
  for (let i = 0; i < MAXN; i++) { pos[i * 3] = rng(); pos[i * 3 + 1] = rng(); pos[i * 3 + 2] = rng(); rnd[i] = rng(); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  wxU = {
    ...roofWeatherUniforms,
    uCoverCount: { value: 0 },
    uRainBox: { value: Array.from({length: rainCoverLimit}, () => new THREE.Matrix4()) },
    uCam: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(40, 24, 40) }, uOffset: { value: new THREE.Vector3() },
    uTime: U.time, uSize: { value: 0.2 }, uLimit: { value: 90 }, uViewH: { value: 720 }, uSway: { value: 0 }, uShape: { value: 0 }, uOpacity: { value: 0 },
    uColor: { value: col('#ffffff') }, uColor2: { value: col('#ffffff') },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: wxU, transparent: true, depthWrite: false, fog: false,
    vertexShader: /* glsl */`
      attribute float aRnd;
      uniform vec3 uCam, uBox, uOffset;
      ${roofWeatherShader}
      uniform int uCoverCount;
      uniform mat4 uRainBox[${rainCoverLimit}];
      uniform float uTime, uSize, uViewH, uSway, uLimit;
      varying float vFade; varying float vRnd;
      void main() {
        vec3 p = position * uBox + uOffset * vec3(1.0, 0.8 + 0.4 * aRnd, 1.0);
        p.x += sin(uTime * (0.5 + aRnd) + aRnd * 40.0) * uSway;
        p.z += cos(uTime * (0.4 + aRnd * 0.8) + aRnd * 23.0) * uSway;
        p = mod(p - uCam, uBox) - 0.5 * uBox;            // wrap the box around the camera
        vec3 e = abs(p) / (0.5 * uBox);
        vFade = 1.0 - smoothstep(0.72, 1.0, max(e.x, max(e.y, e.z)));
        for (int i = 0; i < ${rainCoverLimit}; ++i) {
          if (i >= uCoverCount) break;
          vec4 q = uRainBox[i] * vec4(p, 1.0);
          float edge = q.w < 0.0 ? dot(q.xz, q.xz) : max(abs(q.x), abs(q.z));
          if (max(edge, abs(q.y)) <= 1.0) vFade = 0.0;
        }
        if (roofAbove(p + uCam)) vFade = 0.0;
        vRnd = aRnd;
        vec4 mv = viewMatrix * vec4(p + uCam, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(uSize * (0.7 + 0.6 * aRnd) * projectionMatrix[1][1] * uViewH * 0.5 / max(-mv.z, 0.5), 1.0, uLimit);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor, uColor2;
      uniform float uShape, uOpacity;
      varying float vFade; varying float vRnd;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float a;
        vec3 colr = uColor;
        if (uShape < 0.5) { a = smoothstep(0.055, 0.0, abs(c.x + c.y * 0.12)) * (1.0 - abs(c.y) * 2.0); }           // rain streak
        else if (uShape < 1.5) { a = smoothstep(0.5, 0.15, length(c)); colr = mix(uColor, uColor2, vRnd); }            // snow
        else if (uShape < 2.5) { a = step(abs(c.x) + abs(c.y) * (0.6 + vRnd), 0.4); colr = mix(uColor, uColor2, step(0.82, vRnd)); } // ash + embers
        else { a = pow(smoothstep(0.5, 0.0, length(c)), 1.6); colr = mix(uColor, uColor2, step(0.7, vRnd)); }          // glowmist motes
        gl_FragColor = vec4(colr, a * vFade * uOpacity);
        if (gl_FragColor.a < 0.01) discard;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  wxPoints = new THREE.Points(geo, mat);
  wxPoints.frustumCulled = false;
  wxPoints.renderOrder = 6;
  wxPoints.visible = false;
  scene.add(wxPoints);
}

function pickWeather(biome) {
  const odds = (BIOMES[biome] || BIOMES.meadow).weather;
  let total = 0;
  for (const id in odds) total += odds[id];
  let r = rand() * total;
  for (const id in odds) { r -= odds[id]; if (r <= 0) return WEATHER[id] ? id : 'clear'; }
  return 'clear';
}
function setWeather(id) {
  const prev = G.env.weather;
  const w = WEATHER[id] || WEATHER.clear;
  G.env.weather = w.id;
  G.env.weatherT = rand.range(w.minDur, w.maxDur);
  if (prev !== w.id) { evWeather.weather = w.id; evWeather.prev = prev; emit('env:weather', evWeather); }
}

function updateWeather(dt, playing) {
  const env = G.env;
  if (!WEATHER[env.weather]) env.weather = 'clear';
  const local = G.sys.real?.climate.weather;
  if (local) {
    if (env.weather !== local) setWeather(local);
  } else if (playing) {
    env.weatherT -= dt;
    const odds = (BIOMES[env.biome] || BIOMES.meadow).weather;
    if (odds[env.weather] === undefined && env.weatherT > 8) env.weatherT = 8; // this weather does not belong here: move on soon
    if (!(env.weatherT > 0)) setWeather(pickWeather(env.biome));
  }
  const at = G.mode === 'title' || G.mode === 'boot' ? PAINT_TITLE : G.player.pos, m = daylight.update(dt, at.x, at.z);      // amounts, never the name; the own world's weather (env.show) is in them
  fogMul = m.fog; lightMul = m.lum;
  env.wetness = clamp01(env.wetness + (WEATHER[env.weather].wet ? dt / 30 : -dt / 90));
  // wind: a slowly wandering direction, stronger in rough weather
  windAng += dt * 0.02 * (1 + Math.sin(U.time.value * 0.05));
  windMag = m.wind;
  const gust = 1 + 0.25 * Math.sin(U.time.value * 0.37) + 0.12 * Math.sin(U.time.value * 1.13);
  env.windX = Math.cos(windAng) * windMag * gust; env.windZ = Math.sin(windAng) * windMag * gust;
  U.wind.value.set(env.windX, env.windZ);

  // particles: fade the old kind out, swap, fade the new one in
  let want = null, much = 0.004; for (const k in FALLS) if (m[k] > much) { much = m[k]; want = FALLS[k]; }
  if (local && wxType !== want) wxK = 0;
  if (wxType !== want) {
    wxK = Math.max(0, wxK - dt * 0.25);
    if (wxK <= 0) {
      wxType = want;
      if (want) {
        const d = WX[want];
        wxU.uBox.value.set(d.box[0], d.box[1], d.box[2]); wxU.uSize.value = d.size; wxU.uSway.value = d.sway; wxU.uShape.value = d.shape;
        wxU.uColor.value.set(d.color); wxU.uColor2.value.set(d.color2);
        wxPoints.material.blending = d.additive ? THREE.AdditiveBlending : THREE.NormalBlending;
      }
    }
  } else if (want) wxK += clamp(much - wxK, -dt * 0.25, dt * 0.25);
  wxPoints.visible = false;
  const wetSky=wxType==='rain'&&wxK>.001&&G.settings.rainEffects!=='off';
  updateRoofGrid(wetSky);
  if (wxType !== null && wxK > 0.001) {
    const d = WX[wxType], rain = wxType === 'rain';
    // Keep the forecast and game rules intact. A hidden batch still moves
    // with the wind, but never reaches the GPU at zero opacity.
    const alpha = wxType === 'motes' ? (G.sys.real ? 0 : 0.55 + 0.45 * U.night.value) : 1;
    wxU.uOpacity.value = d.opacity * wxK * alpha;
    // The player can stay outdoors on the library steps while an
    // inspection moves the camera inside. Leave local weather unchanged.
    const indoorView = G.sys.real && G.dialogue?.active && DIALOGUES[G.dialogue.id]?.indoorView;
    const localRain=rain&&wetSky&&!!G.sys.real&&!G.sys.real.underwater;
    updateRainCovers(localRain);
    // Existing opt-in prisms remain exact even while the surrounding
    // tile warms up. Keep legacy shelter for unsupported interior views.
    const clipped=localRain&&(shelteredColumn(camera.position)||shelteredColumn(G.player?.pos)||
      (wxU.uCoverCount.value>0&&(eyeRoof.id!==-1||feetRoof.id!==-1)));
    wxPoints.visible = ((!wxRoof&&!indoorView)||clipped) && (!rain||wetSky) && wxU.uOpacity.value >= 0.01;
    if (wxPoints.visible) {
      if (rain) {
        const target = G.settings.rainEffects === 'full' ? 1 : G.sys.quality?.rainBudget ?? 1;
        rainDensity = G.settings.rainEffects === 'full' ? 1 : damp(rainDensity, target, target < rainDensity ? 4 : 0.7, dt);
      }
      setParticleBudget();
    }
    wxU.uOffset.value.x += (d.vx + env.windX * d.wind) * dt;
    wxU.uOffset.value.y += d.vy * dt;
    wxU.uOffset.value.z += env.windZ * d.wind * dt;
    wxU.uCam.value.copy(camera.position);
    // Match the 3D target instead of oversizing each streak on reduced-resolution frames.
    wxU.uLimit.value = rain ? 36 + 54 * rainDensity : 90;
    wxU.uViewH.value = renderer.domElement.height * (rain || wxType === 'snow' ? stage.getLook()?.stats.scale ?? 1 : 1);
  }

  // Thunder can accompany snow. Keep thunder audible when flashes are disabled.
  const lightning = local ? (G.sys.real.climate.lightning ?? local === 'storm') : m.storm > .6;
  const visual = !wxRoof && !reducedWeatherMotion?.matches && G.settings.flashes !== 'reduced';
  if (local && !lightning) { flashT = 9; lightningT = 6; }
  flashT += dt;
  if (lightning && playing) {
    lightningT -= dt;
    if (lightningT <= 0) {
      lightningT = local ? rand.range(10, 24) : rand.range(5, 14);
      const a = rand() * TAU, r = local ? rand.range(110, 210) : rand.range(35, 150), p = G.player.pos;
      evLightning.visual = visual;
      evLightning.x = p.x + Math.sin(a) * r; evLightning.z = p.z + Math.cos(a) * r;
      flashT = 0;
      emit('env:lightning', evLightning);
    }
  }
  if (!visual) flash = 0;
  else if (local) flash = .24 * smoothstep(0, .12, flashT) * (1 - smoothstep(.12, .72, flashT));
  else flash = flashT < 0.07 ? 1 : flashT < 0.13 ? 0.2 : flashT < 0.2 ? 0.75 : Math.max(0, 0.75 - (flashT - 0.2) * 3);
}

function checkPhase(force) {
  const ph = phaseForHour(G.time.hours);
  G.time.phase = ph;
  if (ph !== lastPhase || force) {
    evPhase.phase = ph; evPhase.prev = lastPhase || ph;
    lastPhase = ph;
    emit('env:phase', evPhase);
  }
}

function updateClock(dt) {
  const t = G.time, mode = G.mode;
  const rate = mode === 'play' || mode === 'dialogue' || mode === 'dead' ? 1 : mode === 'title' ? 0.2 : 0;
  if (!Number.isFinite(t.hours)) t.hours = 8;
  const a = G.sys.real ? G.sys.real.climate.time() : advance(t.hours, dt * rate * (t.scale || 1)); t.hours = a.h;
  if (a.days > 0) {
    if (rate === 1) { t.day = (t.day | 0) + a.days; evDay.day = t.day; emit('env:newDay', evDay); }
  }
  if (lastPhase === null) lastPhase = phaseForHour(t.hours);
  checkPhase(false);
}

/** Jump the clock. Going "backwards" means the next day (emits 'env:newDay'). */
export function setTime(hours) {
  let h = +hours;
  if (!Number.isFinite(h)) return;
  h = ((h % 24) + 24) % 24;
  const t = G.time;
  if (h < t.hours) { t.day = (t.day | 0) + 1; evDay.day = t.day; emit('env:newDay', evDay); }
  t.hours = h;
  checkPhase(false);
}

function updateBiome(dt, force) {
  biomeT -= dt;
  if (biomeT > 0 && !force) return;
  biomeT = 0.25;
  const p = G.player.pos, env = G.env;
  const b = biomeAt(p.x, p.z);
  if (b !== env.biome || force) {
    evBiome.prev = env.biome; evBiome.biome = b;
    env.biome = b;
    emit('env:biome', evBiome);
  }
  const dx = p.x - VILLAGE.x, dz = p.z - VILLAGE.z;
  env.inVillage = dx * dx + dz * dz < VILLAGE.radius * VILLAGE.radius;
  wxRoof = env.sheltered = !!env.indoors; env.indoors = false;
}

// ---- sky, light, fog, shadow: everything that follows the clock and the weather ----
const SHADOW = { high: 2048, medium: 1024, low: 0 };
let shadowHalf = 46;

function applyShadowQuality() {
  if (!sunLight) return;
  const size = SHADOW[quality] || 0;
  if (renderer) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
  sunLight.castShadow = size > 0;
  if (size > 0 && sunLight.shadow.mapSize.x !== size) {
    sunLight.shadow.mapSize.set(size, size);
    if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
  }
}

// what the painted world (anime/env/stage.js) needs to know each frame
const FALLS = { rain: 'rain', snow: 'snow', ash: 'ash', mist: 'motes' };      // amounts in daylight's mix -> particles
const PAINT = { hours: 12, mix: daylight.mix, weights: new Float64Array(BIOME_IDS.length), flash: 0, relit: 0, windX: 0.7, windZ: 0.3, focus: null, lightDir, near: [] };
let paintT = 0;
function paintedWorld(dt, hours) {
  const title = G.mode === 'title' || G.mode === 'boot', home = G.sys.home, p = title ? (G.sys.loginView || PAINT_TITLE) : home && home.tending ? home.focus : G.player.pos;   // while tending, light and shadows follow the view
  paintT -= dt;
  if (paintT <= 0) { paintT = 0.25; biomeWeights(p.x, p.z, PAINT.weights); }
  PAINT.astronomy = title ? G.sys.loginView?.sky : G.sys.real?.sky;
  PAINT.hours = title ? (G.sys.loginView?.sky?.paintHour ?? 6.15) : hours; PAINT.flash = flash; PAINT.windX = G.env.windX; PAINT.windZ = G.env.windZ; PAINT.focus = p;
  PAINT.relit = G.quests && G.quests.flags && G.quests.flags.star_relit ? 1 : 0;
  // soft contact shade under whoever stands on the ground nearby
  feet.near(p, PAINT.near, title ? null : G.player.pos, quality !== 'low');
  // Base visibility on height even while hovering, falling or looking at the
  // city from a rooftop. Match the streamed skyline rather than the saddle.
  const altitude=G.sys.real?.altitude||0;
  PAINT.flight = damp(PAINT.flight || 0, G.sys.real ? smoothstep(12,90,altitude) :
    G.player.state === 'glide' ? 1 : 0, 2.6, dt);
  PAINT.horizon=G.sys.real?.horizon||0;
  const camera=G.three.camera;
  const clip=1500+Math.max(0,Math.ceil((altitude-600)/250))*250;
  if(camera.far!==clip){camera.far=clip;camera.updateProjectionMatrix()}
  stage.update(dt, PAINT);
}
const shownHours = () => (G.env.show && G.env.show.hours !== null && G.env.show.hours !== undefined ? G.env.show.hours : G.time.hours);
const PAINT_TITLE = { ...WORLD.overlook, y: 63 };

function updateSky(dt) {
  const env = G.env, hours = G.sys.real ? G.time.hours : daylight.hour(shownHours(), dt);      // glides when somebody turned the clock
  const localSky = G.sys.real?.sky || G.sys.loginView?.sky;
  sampleSky(localSky?.paintHour ?? hours);
  celestial(hours);
  if (localSky) {
    sunDir.fromArray(localSky.sun);
    moonDir.fromArray(localSky.moon);
  }
  const overcast = clamp01((1 - lightMul) / 0.42);
  const night = localSky?.night ?? sky.stars;
  env.night = night; U.night.value = night;
  env.light = sky.light * lightMul;
  paintedWorld(dt, hours);
  env.sunX = lightDir.x; env.sunY = lightDir.y; env.sunZ = lightDir.z;

  // overcast greys the sky toward a flat tone of the same brightness
  _c1.copy(GREY).multiplyScalar(0.25 + 0.85 * sky.light);
  skyU.uTop.value.copy(sky.top).lerp(_c1, overcast * 0.8);
  skyU.uHorizon.value.copy(sky.horizon).lerp(_c1, overcast * 0.65);
  skyU.uSunCol.value.copy(sky.sun).multiplyScalar(1 - overcast * 0.7);
  skyU.uMoonCol.value.set(0.86, 0.9, 1.0).multiplyScalar(1 - overcast * 0.6);
  skyU.uStars.value = night * (1 - overcast);
  skyU.uFlash.value = flash * 0.5;
  const relit = G.quests && G.quests.flags && G.quests.flags.star_relit ? 1 : 0;
  skyU.uRelit.value = damp(skyU.uRelit.value, relit, 0.6, dt);
  skyU.uHollowGlow.value.set(0.8, 0.74, 1.0).lerp(_c2.set(1.0, 0.9, 0.62), skyU.uRelit.value).multiplyScalar((0.4 + 0.6 * night) * (1 - overcast * 0.5) + skyU.uRelit.value * 0.5);

  // fog: the sky key's fog tinted by the biome's own haze, thicker in bad weather
  const tgt = BIOMES[env.biome] ? _c2.set(BIOMES[env.biome].palette.fog) : _c2.set('#cfeeff');
  biomeFog.lerp(tgt, 1 - Math.exp(-0.6 * dt));
  _c2.copy(biomeFog).multiplyScalar(Math.min(1, sky.light * sky.light + 0.03));
  bgColor.copy(sky.fog).lerp(_c2, 0.34).lerp(_c1, overcast * 0.45);
  bgColor.r += flash * 0.25; bgColor.g += flash * 0.27; bgColor.b += flash * 0.32;
  fog.color.copy(bgColor);
  skyU.uBottom.value.copy(bgColor);
  const baseFog = FOG_FAR[quality] || 640;
  const far = lerp(baseFog,PAINT.horizon||baseFog, PAINT.flight||0) / Math.pow(fogMul, 0.85);
  fog.far = damp(fog.far, far, 2, dt);
  fog.near = fog.far * (0.2 + .17 * (PAINT.flight || 0) - 0.12 * clamp01(fogMul - 1));
  setRimColor(sky.rim);

  // the two lights (sun 2.2 + hemisphere 1.0 = pi at light 1, see CONTRACT §4)
  sunLight.color.copy(sky.sun);
  sunLight.intensity = 2.2 * env.light * (1 - overcast * 0.25);
  hemiLight.color.copy(sky.ambient).lerp(WHITE, 0.3);
  hemiLight.groundColor.copy(sky.ambient).multiplyScalar(0.72);
  hemiLight.intensity = (1.0 + overcast * 0.5) * env.light + flash * 2.2;

  // sun + shadow box follow the hero (the title screen frames the village instead)
  const title = G.mode === 'title' || G.mode === 'boot';
  const p = G.player.pos;
  const tx = title ? WORLD.titleCam.x : p.x, tz = title ? WORLD.titleCam.z : p.z, ty = title ? VILLAGE.groundY : p.y;
  const half = title ? 26 : 46;
  if (half !== shadowHalf || sunLight.shadow.camera.right !== half) {
    shadowHalf = half;
    const sc = sunLight.shadow.camera;
    sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half;
    sc.updateProjectionMatrix();
  }
  // snap the target to shadow texels (in light space) so the shadow edge does not shimmer as the hero moves
  const texel = (half * 2) / (sunLight.shadow.mapSize.x || 1024);
  _v1.crossVectors(_up, lightDir).normalize();     // light-space right
  _v2.crossVectors(lightDir, _v1);                 // light-space up
  _v3.set(tx, ty, tz);
  const a = Math.round(_v3.dot(_v1) / texel) * texel, b = Math.round(_v3.dot(_v2) / texel) * texel, c = _v3.dot(lightDir);
  _v3.set(0, 0, 0).addScaledVector(_v1, a).addScaledVector(_v2, b).addScaledVector(lightDir, c);
  sunLight.target.position.copy(_v3);
  sunLight.position.copy(_v3).addScaledVector(lightDir, 160);

  /* clouds, water: drawn by anime/env (see paintedWorld)
  _c1.copy(GREY).multiplyScalar(0.3 + 0.75 * sky.light);
  cloudU.uLit.value.copy(sky.cloud).lerp(_c1, overcast * 0.75);
  cloudU.uShade.value.copy(sky.cloud).lerp(skyU.uTop.value, 0.42).multiplyScalar(0.86).lerp(_c1, overcast * 0.5);

  // water colours: biome tint, dimmed by the light level, reflecting the horizon
  const wt = WATER_TINT[env.biome] || WATER_TINT.meadow, k = 1 - Math.exp(-0.5 * dt);
  const lv = clamp(0.18 + 0.82 * env.light, 0, 1.05);
  waterCur[0].lerp(_c2.set(wt[0]), k); waterCur[1].lerp(_c2.set(wt[1]), k); waterCur[2].lerp(_c2.set(wt[2]), k);
  waterU.uShallow.value.copy(waterCur[0]).multiplyScalar(lv);
  waterU.uMid.value.copy(waterCur[1]).multiplyScalar(lv);
  waterU.uDeep.value.copy(waterCur[2]).multiplyScalar(lv);
  waterU.uFoam.value.copy(WHITE).lerp(sky.ambient, 0.25).multiplyScalar(Math.min(1, 0.3 + 0.75 * env.light));
  waterU.uSky.value.copy(skyU.uHorizon.value);
  waterU.uSunCol.value.copy(sky.sun).multiplyScalar(env.light * (1 - overcast)); */

  // night-reactive emissives (windows, lanterns, glowing flora)
  for (let i = 0; i < nightMats.length; i++) { const n = nightMats[i]; n.mat.emissiveIntensity = n.base + n.gain * night; }
}

// -----------------------------------------------------------------------------
// 6. Vegetation and rocks (instanced, per biome rule) + the near-grass field
// -----------------------------------------------------------------------------
U.grassCentre = { value: new THREE.Vector2() };
U.grassFade = { value: new THREE.Vector2(30, 38) };

const SWAY_PARS = 'uniform float uTime;\nuniform vec2 uWind;\nuniform vec3 uSway;\nuniform vec2 uGrassCentre;\nuniform vec2 uGrassFade;\n';
// Wind sway in object space: displacement grows with the square of the local height, phase from the instance origin.
const SWAY_GLSL = /* glsl */`
#ifdef USE_INSTANCING
  vec3 swO = instanceMatrix[3].xyz;
#else
  vec3 swO = modelMatrix[3].xyz;
#endif
#ifdef GRASS_FADE
  transformed *= 1.0 - smoothstep( uGrassFade.x, uGrassFade.y, distance( swO.xz, uGrassCentre ) );
  transformed *= smoothstep( 1.4, 3.4, distance( swO, cameraPosition ) );   // no giant blades right in front of the lens
#endif
float swP = dot( swO.xz, vec2( 0.21, 0.17 ) ) + uTime * ( 1.15 + uSway.z );
#ifdef SWAY_BOB
  transformed.y += sin( swP * 0.45 ) * uSway.x;
#else
  float swK = uSway.x * pow( max( transformed.y, 0.0 ) / uSway.y, 2.0 );
  float swG = sin( swP ) + 0.45 * sin( swP * 2.3 + 1.7 );
  transformed.xz += ( uWind * ( 0.45 + 0.55 * swG ) + vec2( cos( swP * 1.3 ), sin( swP * 0.9 ) ) * 0.25 ) * swK;
#endif
`;
function installSway(shader, uSway) {
  shader.uniforms.uTime = U.time; shader.uniforms.uWind = U.wind; shader.uniforms.uSway = uSway;
  shader.uniforms.uGrassCentre = U.grassCentre; shader.uniforms.uGrassFade = U.grassFade;
}
/** Vertex-coloured toon material whose vertices sway in the wind. extra: { upNormals, fade, bob }. */
function swayMat(opts, amp, hNorm, speed = 0, extra = {}) {
  const m = toonMat('#ffffff', Object.assign({ vertexColors: true, unique: true }, opts));
  const base = m.onBeforeCompile, uSway = { value: new THREE.Vector3(amp, hNorm, speed) };
  m.onBeforeCompile = (shader, r) => {
    base.call(m, shader, r);
    installSway(shader, uSway);
    shader.vertexShader = SWAY_PARS + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + SWAY_GLSL);
    // grass is lit like the ground under it: ignore which side of the blade we see
    if (extra.upNormals) shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize( vNormal );');
  };
  m.defines = Object.assign({}, m.defines);
  if (extra.fade) m.defines.GRASS_FADE = '';
  if (extra.bob) m.defines.SWAY_BOB = '';
  const key = 'lr-sway|' + (opts.rim === 0 ? 'n' : 'r') + (extra.upNormals ? 'u' : '');
  m.customProgramCacheKey = () => key;
  return m;
}
/**
 * Ink hull for a swaying InstancedMesh. Same look as toon.outlineMat (INK, back faces pushed along the normal) but it
 * applies the same wind displacement, otherwise the outline would stay still while the canopy moves.
 */
function swayOutlineMat(thickness, amp, hNorm, speed, bob) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(INK), side: THREE.BackSide });
  const uO = { value: thickness }, uSway = { value: new THREE.Vector3(amp, hNorm, speed) };
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uOutline = uO;
    installSway(shader, uSway);
    const ink = inkLimit(shader);
    shader.vertexShader = ink.head + 'uniform float uOutline;\n' + SWAY_PARS + shader.vertexShader.replace('#include <begin_vertex>',
      ink.code + 'vec3 transformed = vec3( position ) + normalize( normal ) * uOutline * inkW;\n' + SWAY_GLSL);
  };
  if (bob) m.defines = { SWAY_BOB: '' };
  m.customProgramCacheKey = () => 'lr-sway-outline';
  return m;
}

/** One grass / reed blade: a tapered, slightly bent strip with up-facing normals and a root-to-tip gradient. */
function blade(c0, c1, w, h, x, z, ang, lean) {
  const a = col(c0), b = col(c1);
  const dx = Math.cos(ang) * w, dz = Math.sin(ang) * w, lx = -Math.sin(ang) * lean, lz = Math.cos(ang) * lean;
  const P = [
    [x - dx, 0, z - dz, 0], [x + dx, 0, z + dz, 0],
    [x - dx * 0.7 + lx * 0.35, h * 0.55, z - dz * 0.7 + lz * 0.35, 0.6], [x + dx * 0.7 + lx * 0.35, h * 0.55, z + dz * 0.7 + lz * 0.35, 0.6],
    [x + lx, h, z + lz, 1],
  ];
  const T = [0, 1, 3, 0, 3, 2, 2, 3, 4];
  const pos = new Float32Array(27), nor = new Float32Array(27), colr = new Float32Array(27);
  for (let i = 0; i < 9; i++) {
    const p = P[T[i]];
    pos[i * 3] = p[0]; pos[i * 3 + 1] = p[1]; pos[i * 3 + 2] = p[2];
    nor[i * 3 + 1] = 1;
    colr[i * 3] = lerp(a.r, b.r, p[3]); colr[i * 3 + 1] = lerp(a.g, b.g, p[3]); colr[i * 3 + 2] = lerp(a.b, b.b, p[3]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(colr, 3));
  return g;
}

// mat: 'tree' (sway + rim) | 'static' | 'grass' (sway, double sided, ground-lit) | 'flat' (decal) | 'bob'
// collide = collision radius at scale 1 (0 = walk-through) · decor = thinned by the quality setting
const VEG = {
  roundTree: { mat: 'tree', outline: 0.05, collide: 0.45, sway: [0.1, 5, 0], shadow: true, build(p) {
    const L0 = p.leaf[0], L1 = p.leaf[1];
    return { geo: mergeGeometries([
      cy(p.trunk, 0.2, 0.32, 2.4, 6, 0, 1.2, 0), cy(p.trunk, 0.08, 0.14, 1.0, 5, 0.4, 2.3, 0, 0, 0, -0.75),
      sp(L0, 1.55, 0, 3.6, 0, 1, 0.82, 1), sp(L1, 1.15, 0.9, 4.3, 0.3, 1, 0.85, 1),
      sp(darken(L0, 0.22), 1.2, -0.9, 3.2, -0.4, 1, 0.8, 1), sp(lighten(L1, 0.28), 0.8, -0.2, 4.95, 0.4, 1, 0.8, 1),
    ]) };
  } },
  blossomTree: { mat: 'tree', outline: 0.05, collide: 0.4, sway: [0.12, 4.4, 0.2], shadow: true, build(p) {
    const B = p.leaf[2] || p.leaf[0];
    return { geo: mergeGeometries([
      cy(p.trunk, 0.17, 0.28, 1.7, 6, 0, 0.85, 0, 0, 0, 0.14), cy(p.trunk, 0.1, 0.17, 1.6, 6, -0.32, 2.3, 0, 0, 0, -0.38),
      cy(p.trunk, 0.06, 0.1, 1.1, 5, 0.3, 2.5, 0.2, 0.3, 0, -0.9),
      sp(B, 1.3, -0.55, 3.5, 0, 1, 0.74, 1), sp(lighten(B, 0.4), 1.0, 0.55, 3.95, 0.3, 1, 0.74, 1),
      sp(darken(B, 0.15), 0.95, -0.1, 3.05, -0.75, 1, 0.7, 1), sp('#ffffff', 0.62, -0.95, 4.1, 0.25, 1, 0.75, 1), sp(B, 0.7, 0.95, 3.1, -0.3, 1, 0.7, 1),
    ]) };
  } },
  bush: { mat: 'tree', outline: 0.04, collide: 0, sway: [0.04, 0.9, 0.4], decor: true, build(p) {
    return { geo: mergeGeometries([
      sp(p.leaf[0], 0.56, 0, 0.4, 0, 1, 0.8, 1), sp(p.leaf[1], 0.42, 0.42, 0.36, 0.15, 1, 0.8, 1), sp(darken(p.leaf[0], 0.2), 0.4, -0.36, 0.3, -0.2, 1, 0.8, 1),
      sp(lighten(p.leaf[1], 0.3), 0.26, 0.1, 0.72, 0.1, 1, 0.8, 1),
    ]) };
  } },
  flowerPatch: { mat: 'grass', outline: 0, collide: 0, sway: [0.08, 0.4, 0.6], decor: true, maxSlope: 0.5, build(p) {
    const rng = makeRng(hashKey(p.grassLo) + 3), parts = [], stem = darken(p.grassLo, 0.25);
    for (let i = 0; i < 7; i++) {
      const a = rng() * TAU, r = rng.range(0.08, 0.62), x = Math.cos(a) * r, z = Math.sin(a) * r, h = rng.range(0.22, 0.4);
      parts.push(blade(stem, p.grassLo, 0.03, h, x, z, rng() * TAU, 0.03));
      const c = p.flowers[i % p.flowers.length];
      parts.push(sp(c, 0.085, x, h + 0.03, z, 1, 0.55, 1, 0), sp('#ffe27a', 0.035, x, h + 0.075, z, 1, 1, 1, 0));
    }
    return { geo: mergeGeometries(parts) };
  } },
  grassTuft: { mat: 'grass', outline: 0, collide: 0, sway: [0.2, 0.7, 0.3], decor: true, maxSlope: 0.6, build(p) {
    const rng = makeRng(hashKey(p.grassHi) + 9), parts = [], lo = darken(p.grassLo, 0.18), hi = lighten(p.grassHi, 0.12);
    for (let i = 0; i < 8; i++) parts.push(blade(lo, hi, rng.range(0.045, 0.075), rng.range(0.42, 0.85), rng.range(-0.3, 0.3), rng.range(-0.3, 0.3), rng() * TAU, rng.range(0.08, 0.26)));
    return { geo: mergeGeometries(parts) };
  } },
  rock: { mat: 'static', outline: 0.03, collide: 0, decor: true, build(p) {
    const top = mix(p.rock, p.grassHi, 0.4);
    return { geo: mergeGeometries([rock(11, p.rock, top, 0.42, 0, 0.12, 0, 1.25, 0.8, 1, 0, 0), rock(12, darken(p.rock, 0.15), top, 0.24, 0.42, 0.06, 0.2, 1, 0.8, 1.2, 1, 0)]) };
  } },
  pine: { mat: 'tree', outline: 0.05, collide: 0.45, sway: [0.09, 6.5, 0], shadow: true, build(p) {
    return { geo: mergeGeometries([
      cy(p.trunk, 0.14, 0.26, 2.1, 6, 0, 1.05, 0),
      co(p.leaf[0], 1.55, 2.3, 7, 0, 2.55, 0), co(p.leaf[1], 1.22, 2.0, 7, 0, 3.75, 0), co(p.leaf[2], 0.88, 1.8, 7, 0, 4.9, 0),
      co(lighten(p.leaf[2], 0.2), 0.5, 1.2, 6, 0, 5.9, 0),
    ]) };
  } },
  snowPine: { mat: 'tree', outline: 0.05, collide: 0.45, sway: [0.07, 6.5, 0], shadow: true, build(p) {
    const snow = '#ffffff';
    return { geo: mergeGeometries([
      cy(p.trunk, 0.14, 0.26, 2.1, 6, 0, 1.05, 0),
      co(p.leaf[2], 1.5, 2.3, 7, 0, 2.55, 0), co(snow, 0.9, 1.4, 7, 0, 3.08, 0),
      co(p.leaf[1], 1.18, 2.0, 7, 0, 3.75, 0), co(snow, 0.72, 1.24, 7, 0, 4.2, 0),
      co(p.leaf[1], 0.85, 1.8, 7, 0, 4.9, 0), co(snow, 0.56, 1.2, 7, 0, 5.28, 0),
    ]) };
  } },
  boulder: { mat: 'static', outline: 0.05, collide: 1.0, shadow: true, pad: 1.5, build(p, id) {
    const cap = id === 'peak' ? '#ffffff' : mix(p.rock, p.grassLo, 0.55);
    return { geo: mergeGeometries([rock(21, p.rock, cap, 1.1, 0, 0.5, 0, 1.1, 0.95, 1, 0, 1), rock(22, p.cliff, cap, 0.62, 0.95, 0.25, 0.35, 1, 0.9, 1.1, 0.7, 0)]) };
  } },
  glowMushroom: { mat: 'static', outline: 0.045, collide: 0.36, shadow: true, minH: 0.25, build(p) {
    const stalk = lighten(p.trunk, 0.6), cap = p.leaf[1], acc = p.accent;
    return {
      geo: mergeGeometries([
        cy(stalk, 0.15, 0.27, 1.5, 7, 0, 0.75, 0, 0, 0, 0.05), sp(cap, 1.0, 0, 1.55, 0, 1, 0.44, 1, 2), sp(darken(cap, 0.2), 1.02, 0, 1.5, 0, 1, 0.2, 1, 1),
        cy(stalk, 0.07, 0.11, 0.5, 6, 0.6, 0.25, 0.3), sp(p.leaf[0], 0.3, 0.6, 0.52, 0.3, 1, 0.5, 1),
      ]),
      glow: mergeGeometries([
        cy(acc, 0.86, 0.2, 0.14, 10, 0, 1.42, 0), sp(acc, 0.15, 0.42, 1.88, 0.22, 1, 0.5, 1, 0), sp(acc, 0.12, -0.35, 1.9, -0.3, 1, 0.5, 1, 0),
        sp(acc, 0.1, -0.2, 1.94, 0.45, 1, 0.5, 1, 0), sp(acc, 0.13, 0.1, 1.97, -0.1, 1, 0.5, 1, 0), sp(acc, 0.09, 0.66, 1.76, -0.3, 1, 0.5, 1, 0),
        cy(acc, 0.26, 0.08, 0.06, 7, 0.6, 0.47, 0.3),
      ]),
    };
  } },
  willow: { mat: 'tree', outline: 0.05, collide: 0.5, sway: [0.16, 4.6, 0.1], shadow: true, minH: 0.25, build(p) {
    const parts = [cy(p.trunk, 0.22, 0.38, 2.7, 7, 0, 1.35, 0, 0, 0, 0.1), sp(p.leaf[0], 1.7, 0.2, 3.7, 0, 1, 0.58, 1), sp(lighten(p.leaf[2], 0.15), 1.05, -0.3, 4.2, 0.2, 1, 0.55, 1)];
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * TAU + 0.2, r = 1.45, len = 1.7 + (i % 3) * 0.45;
      parts.push(bx(i % 2 ? p.leaf[2] : darken(p.leaf[0], 0.12), 0.3, len, 0.08, 0.2 + Math.cos(a) * r, 3.55 - len / 2, Math.sin(a) * r, 0, -a + Math.PI / 2, 0));
    }
    return { geo: mergeGeometries(parts) };
  } },
  reed: { mat: 'grass', outline: 0, collide: 0, sway: [0.3, 1.6, 0.2], decor: true, minH: -0.5, maxH: 1.0, build(p) {
    const rng = makeRng(77), parts = [], lo = darken(p.grassLo, 0.3);
    for (let i = 0; i < 6; i++) {
      const x = rng.range(-0.28, 0.28), z = rng.range(-0.28, 0.28), h = rng.range(1.1, 1.9);
      parts.push(blade(lo, p.grassHi, 0.035, h, x, z, rng() * TAU, rng.range(0.05, 0.2)));
      if (i < 3) parts.push(bx('#6a4a3a', 0.075, 0.3, 0.075, x, h * 0.9, z));
    }
    return { geo: mergeGeometries(parts) };
  } },
  lilyPad: { mat: 'flat', outline: 0, collide: 0, decor: true, minH: -2.6, maxH: -0.2, water: true, build(p) {
    const pad = (c, r, x, z, rot) => { const g = new THREE.CircleGeometry(r, 9, 0.35, 5.6); const o = part(g, c, { x, y: 0.03, z, rx: -Math.PI / 2, rz: rot }); g.dispose(); return o; };
    return { geo: mergeGeometries([pad('#5fc890', 0.5, 0, 0, 0), pad('#48b07c', 0.3, 0.62, 0.3, 2), pad('#6fd89c', 0.22, -0.3, 0.6, 4),
      sp(p.flowers[1] || '#ffb3d1', 0.11, 0.05, 0.1, 0.02, 1, 0.7, 1, 0), sp('#fff3a8', 0.05, 0.05, 0.17, 0.02, 1, 1, 1, 0)]) };
  } },
  charTree: { mat: 'static', outline: 0.045, collide: 0.35, shadow: true, build(p) {
    const t = p.trunk, acc = p.accent;
    return {
      geo: mergeGeometries([
        cy(t, 0.12, 0.3, 2.6, 6, 0, 1.3, 0, 0, 0, 0.08), cy(t, 0.04, 0.1, 1.7, 5, 0.52, 3.0, 0, 0, 0, -0.8), cy(t, 0.04, 0.1, 1.4, 5, -0.5, 2.75, 0.2, 0.3, 0, 0.75),
        cy(t, 0.03, 0.09, 1.3, 5, -0.05, 3.6, -0.25, -0.45, 0, 0.12), cy(t, 0.02, 0.05, 0.7, 4, 0.95, 3.75, 0, 0, 0, -0.2),
      ]),
      glow: mergeGeometries([sp(acc, 0.11, 0.12, 1.4, 0.24, 1, 1, 1, 0), bx(acc, 0.05, 0.8, 0.05, 0.16, 0.85, 0.2, 0, 0, 0.1), sp(p.leaf[2], 0.07, 1.05, 4.1, 0, 1, 1, 1, 0), sp(acc, 0.07, -1.0, 3.3, 0.4, 1, 1, 1, 0)]),
    };
  } },
  emberBush: { mat: 'static', outline: 0.035, collide: 0, decor: true, build(p) {
    const parts = [], glow = [];
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU, tilt = 0.75;
      parts.push(co(p.leaf[0], 0.14, 0.85, 5, Math.cos(a) * 0.24, 0.36, Math.sin(a) * 0.24, Math.sin(a) * tilt, 0, -Math.cos(a) * tilt));
      glow.push(sp(i % 2 ? p.leaf[1] : p.leaf[2], 0.075, Math.cos(a) * 0.52, 0.66, Math.sin(a) * 0.52, 1, 1, 1, 0));
    }
    parts.push(co(p.leaf[0], 0.16, 0.9, 5, 0, 0.45, 0));
    glow.push(sp(p.leaf[2], 0.08, 0, 0.92, 0, 1, 1, 1, 0));
    return { geo: mergeGeometries(parts), glow: mergeGeometries(glow) };
  } },
  basaltSpire: { mat: 'static', outline: 0.05, collide: 0.95, shadow: true, pad: 1.5, build(p) {
    const rng = makeRng(31), parts = [], cols = [p.cliff, p.rock, darken(p.cliff, 0.2), mix(p.rock, p.dirt, 0.4)];
    const P = [[0, 0, 3.6], [0.62, 0.3, 2.5], [-0.55, 0.42, 2.9], [0.2, -0.66, 1.9], [-0.5, -0.45, 1.3], [0.85, -0.35, 1.0]];
    for (let i = 0; i < P.length; i++) parts.push(cy(cols[i % 4], 0.4, 0.46, P[i][2] + 0.6, 6, P[i][0], P[i][2] / 2 - 0.3, P[i][1], 0, rng() * 1, 0));
    const g = mergeGeometries(parts), n = g.getAttribute('normal'), c = g.getAttribute('color'), top = lighten(p.rock, 0.3);
    for (let i = 0; i < n.count; i++) if (n.getY(i) > 0.9) c.setXYZ(i, top.r, top.g, top.b);
    return { geo: g };
  } },
  lavaCrack: { mat: 'flat', outline: 0, collide: 0, maxSlope: 0.16, align: true, build(p) {
    const hot = p.accent, core = '#ffe07a';
    return {
      geo: mergeGeometries([disc(darken(p.dirt, 0.45), 0.95, 7, 0.1, 0.02, 0.1), disc(darken(p.dirt, 0.55), 0.6, 6, -0.6, 0.025, -0.3), disc(darken(p.dirt, 0.5), 0.5, 6, 0.5, 0.025, 0.7)]),
      glow: mergeGeometries([
        bx(hot, 1.4, 0.03, 0.11, 0.25, 0.05, 0.1, 0, 0.5, 0), bx(hot, 0.95, 0.03, 0.09, -0.55, 0.05, -0.25, 0, -0.7, 0), bx(hot, 0.7, 0.03, 0.08, 0.2, 0.05, 0.62, 0, 1.9, 0),
        bx(core, 0.9, 0.035, 0.045, 0.25, 0.06, 0.1, 0, 0.5, 0), bx(core, 0.5, 0.035, 0.04, -0.5, 0.06, -0.22, 0, -0.7, 0),
      ]),
    };
  } },
  iceSpike: { mat: 'static', outline: 0.045, collide: 0.7, shadow: true, pad: 1.2, build(p) {
    return {
      geo: mergeGeometries([
        cy('#ffffff', 0.04, 0.44, 2.7, 6, 0, 1.2, 0, 0, 0, 0.12), cy(p.leaf[1], 0.04, 0.32, 1.8, 6, 0.46, 0.75, 0.15, 0.1, 0, -0.36),
        cy(p.leaf[2], 0.03, 0.26, 1.25, 6, -0.42, 0.5, -0.2, -0.2, 0, 0.42), cy(p.leaf[0], 0.03, 0.2, 0.9, 5, 0.1, 0.35, -0.5, -0.5, 0, 0),
      ]),
      glow: mergeGeometries([cy(p.accent, 0.02, 0.12, 1.6, 4, -0.04, 1.0, 0.0, 0, 0, 0.12)]),
    };
  } },
  ruinPillar: { mat: 'static', outline: 0.05, collide: 0.68, shadow: true, pad: 1.5, build(p) {
    const s = p.rock, d = p.cliff;
    return {
      geo: mergeGeometries([
        bx(d, 1.3, 0.5, 1.3, 0, 0.1, 0), cy(lighten(s, 0.15), 0.58, 0.6, 0.16, 10, 0, 0.45, 0), cy(s, 0.47, 0.52, 2.6, 10, 0, 1.75, 0),
        cy(lighten(s, 0.15), 0.56, 0.56, 0.12, 10, 0, 2.55, 0), cy(d, 0.3, 0.47, 0.55, 10, 0.07, 3.25, 0, 0, 0, 0.26),
        cy(d, 0.46, 0.46, 0.9, 10, 1.35, 0.4, 0.5, Math.PI / 2, 0, 0.5), sp(p.grassLo, 0.32, 0.38, 0.4, 0.5, 1, 0.4, 1, 0),
      ]),
      glow: mergeGeometries([cy(p.accent, 0.505, 0.515, 0.07, 10, 0, 2.1, 0)]),
    };
  } },
  floatRock: { mat: 'bob', outline: 0.05, collide: 0, sway: [0.45, 1, -0.4], float: true, pad: 0, maxSlope: 1.2, build(p) {
    return { geo: mergeGeometries([
      rock(41, p.cliff, p.grassHi, 1.3, 0, 0, 0, 1, 0.8, 1, 0, 1), co(darken(p.cliff, 0.12), 1.02, 2.0, 6, 0, -1.35, 0, Math.PI, 0, 0),
      sp(p.grassLo, 0.5, 0.2, 0.66, 0, 1, 0.35, 1, 0), sp(p.rock, 0.2, 1.3, -1.7, 0.3, 1, 1, 1, 0), sp(p.rock, 0.14, -0.9, -2.3, -0.5, 1, 1, 1, 0),
    ]) };
  } },
};
function hashKey(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h) % 100000; }

const VEG_REGIONS = 6, VEG_RSIZE = SIZE / VEG_REGIONS;
const vegMeshes = [];           // { mesh, extras[], decor, full, x, z, r }
const VEG_FACTOR = { high: 1, medium: 0.6, low: 0.3 };
const VEG_DIST = { high: [520, 230], medium: [400, 170], low: [300, 120] }; // [trees, decor] view distance
const DECOR_BOOST = 1.5;
const vegMatCache = new Map();

function vegMaterial(kind, def) {
  let m = vegMatCache.get(kind);
  if (m) return m;
  const s = def.sway || [0, 1, 0];
  if (def.mat === 'tree') m = swayMat({}, s[0], s[1], s[2]);
  else if (def.mat === 'grass') m = swayMat({ ramp: 'hard2', rim: 0, side: THREE.DoubleSide }, s[0], s[1], s[2], { upNormals: true });
  else if (def.mat === 'bob') m = swayMat({}, s[0], s[1], s[2], { bob: true });
  else if (def.mat === 'flat') m = VC_GROUND;
  else m = VC;
  vegMatCache.set(kind, m);
  return m;
}

/** Tops of the scattered rocks, for size 1. */
const ROCKY = { boulder: 1.12, basaltSpire: 3.6, iceSpike: 1.7, ruinPillar: 3.4 };
function scatterVegetation() {
  const rng = makeRng(WORLD.seed + 77);
  const buckets = new Map();
  for (const biome of BIOME_IDS) {
    const B = BIOMES[biome];
    for (const rule of B.veg) {
      const def = VEG[rule.kind];
      if (!def) continue;
      const dens = rule.density * (def.decor ? DECOR_BOOST : 1);
      const step = Math.sqrt(10000 / dens), n = Math.ceil(SIZE / step);
      const minH = def.minH === undefined ? 0.35 : def.minH, maxH = def.maxH === undefined ? 400 : def.maxH;
      const maxSlope = def.maxSlope === undefined ? 0.7 : def.maxSlope, pad = def.pad === undefined ? 0.5 : def.pad;
      const solid = def.collide > 0 || def.float;
      for (let gz = 0; gz < n; gz++) for (let gx = 0; gx < n; gx++) {
        const x = -HALF + (gx + rng()) * step, z = -HALF + (gz + rng()) * step;
        const sc = rng.range(rule.minScale, rule.maxScale), rot = rng() * TAU, tint = rng.range(0.9, 1.1);
        if (x < -HALF + 2 || x > HALF - 2 || z < -HALF + 2 || z > HALF - 2) continue;
        if (biomeAt(x, z) !== biome) continue;
        const h = heightAt(x, z);
        if (h < minH || h > maxH) continue;
        if (slopeAt(x, z) > maxSlope) continue;
        if (isReserved(x, z, pad)) continue;
        if (solid && (!keepClear(x, z, def.collide * sc + 0.6) || roadDist(x, z) < 3.4 + def.collide * sc)) continue;
        if (YARDS.some((Y) => Math.abs(x - Y.x) < 14 && Math.abs(z - Y.z) < 14 && inYard(Y, x, z))) continue;   // no flowers through the ringers' floors (hours/)
        const rgx = Math.min(VEG_REGIONS - 1, ((x + HALF) / VEG_RSIZE) | 0), rgz = Math.min(VEG_REGIONS - 1, ((z + HALF) / VEG_RSIZE) | 0);
        const key = (rgz * VEG_REGIONS + rgx) + '|' + biome + '|' + rule.kind;
        let arr = buckets.get(key);
        if (!arr) { arr = []; buckets.set(key, arr); }
        const y = def.water ? 0 : def.float ? h + 6 + rng() * 9 : h - (def.collide > 0 ? 0.12 * sc : 0.02);
        arr.push(x, y, z, sc, rot, tint);
        if (def.collide > 0) addStaticCircle(x, z, def.collide * sc, ROCKY[rule.kind] ? { h: ROCKY[rule.kind] * sc } : null, ROCKY[rule.kind] ? 'rock' : 'plant');
      }
    }
  }
  villagePlants(buckets);
  return buckets;
}

/** The trees, hedges and flower beds of Dwampville (lanternrest.js) join the wild ones, so they cost no extra draws. */
function villagePlants(buckets) {
  const rng = makeRng(5150);
  const add = (kind, x, z, sc) => {
    if (!VEG[kind] && !stage.kitReady()) return;
    const key = (Math.min(VEG_REGIONS - 1, ((z + HALF) / VEG_RSIZE) | 0) * VEG_REGIONS + Math.min(VEG_REGIONS - 1, ((x + HALF) / VEG_RSIZE) | 0)) + '|meadow|' + kind;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(x, heightAt(x, z) - 0.04, z, sc, rng() * TAU, rng.range(0.94, 1.06));
  };
  for (const [kind, x, z, sc] of TREES) { add(kind, x, z, sc); addStaticCircle(x, z, 0.42 * sc, null, 'plant'); }
  for (const [kind, x, z, n, r] of BEDS) for (let i = 0; i < n; i++) { const a = i * 2.4 + rng() * 0.8, d = r * Math.sqrt((i + 0.3) / n); add(kind, x + Math.cos(a) * d, z + Math.sin(a) * d, rng.range(0.7, 1.05)); }
  for (const run of HEDGES) for (let k = 0; k < run.length - 1; k++) {
    const [ax, az] = run[k], [bx2, bz2] = run[k + 1], len = Math.hypot(bx2 - ax, bz2 - az), n = Math.max(2, Math.round(len / 0.85));
    for (let i = 0; i <= n; i++) add('bush', lerp(ax, bx2, i / n) + rng.range(-0.08, 0.08), lerp(az, bz2, i / n) + rng.range(-0.08, 0.08), rng.range(0.76, 0.98));
    addStaticBox((ax + bx2) / 2, (az + bz2) / 2, len + 0.8, 0.9, Math.atan2(az - bz2, bx2 - ax), 1.05);
  }
}

// Keep the deterministic collision layout at boot, but do not allocate the
// island's tree, grass and flower meshes until the player enters Dream Land.
let islandPlants = null;
export function prepareDream() {
  if (!islandPlants) return;
  const buckets = islandPlants;
  islandPlants = null;
  step('vegetation', () => buildVegetation(buckets));
  applyVegQuality();
  cullT = 0;
}
function buildVegetation(buckets) {
  // The base ground pass has already run. Apply just the new tree shadows,
  // including on WebGL restoration, without constructing another grass field.
  const shade = [];
  stage.plant(buckets, { biomeAt, heightAt, slopeAt, isReserved, roadDist, half: HALF, village: VILLAGE }, q => shade.push(q));
  if (shade.length) stage.ground.splat(renderer, shade, []);
  const geoSets = new Map();
  const glowMats = new Map();
  const group = new THREE.Group();
  group.name = 'vegetation';
  const rng = makeRng(991);
  const pos = new THREE.Vector3(), scl = new THREE.Vector3(), nrm = { x: 0, y: 1, z: 0 };
  for (const [key, arr] of buckets) {
    const [, biome, kind] = key.split('|');
    const def = VEG[kind], pal = BIOMES[biome].palette;
    const gk = biome + '|' + kind;
    let gs = geoSets.get(gk);
    if (!gs) { gs = def.build(pal, biome); geoSets.set(gk, gs); }
    const n = arr.length / 6;
    // shuffle so a reduced instance count (quality) thins the field evenly
    const order = new Int32Array(n);
    for (let i = 0; i < n; i++) order[i] = i;
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
    const mesh = new THREE.InstancedMesh(gs.geo, vegMaterial(kind, def), n);
    for (let i = 0; i < n; i++) {
      const o = order[i] * 6;
      pos.set(arr[o], arr[o + 1], arr[o + 2]);
      const sc = arr[o + 3];
      _q1.setFromAxisAngle(_up, arr[o + 4]);
      if (def.align) { // lie on the slope
        const vi = vertIndex(arr[o], arr[o + 2]);
        nrm.x = vnorm[vi * 3]; nrm.y = vnorm[vi * 3 + 1]; nrm.z = vnorm[vi * 3 + 2];
        _q2.setFromUnitVectors(_up, _v1.set(nrm.x, nrm.y, nrm.z));
        _q1.premultiply(_q2);
      }
      scl.set(sc, def.mat === 'tree' ? sc * (0.9 + 0.2 * ((i * 7) % 10) / 10) : sc, sc);
      _m1.compose(pos, _q1, scl);
      mesh.setMatrixAt(i, _m1);
      const t = arr[o + 5];
      mesh.setColorAt(i, _c1.setRGB(t, t * (0.98 + (t - 1) * 0.4), t));
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.castShadow = !!def.shadow;
    mesh.receiveShadow = def.mat === 'flat';
    mesh.matrixAutoUpdate = false;
    mesh.userData.noOutline = true;
    group.add(mesh);
    const extras = [];
    if (def.outline > 0) {
      const ol = instancedOutline(mesh, def.outline);
      if (def.sway) ol.material = swayOutlineMat(def.outline, def.sway[0], def.sway[1], def.sway[2], def.mat === 'bob');
      ol.boundingSphere = mesh.boundingSphere; ol.matrixAutoUpdate = false;
      group.add(ol); extras.push(ol);
    }
    if (gs.glow) {
      let gm = glowMats.get(gk);
      if (!gm) { gm = nightEmissive('#ffffff', pal.accent, 0.55, 1.1, { vertexColors: true, rim: 0 }); glowMats.set(gk, gm); }
      const gl = new THREE.InstancedMesh(gs.glow, gm, n);
      gl.instanceMatrix = mesh.instanceMatrix;
      gl.boundingSphere = mesh.boundingSphere; gl.matrixAutoUpdate = false; gl.userData.noOutline = true;
      group.add(gl); extras.push(gl);
    }
    const bs = mesh.boundingSphere;
    vegMeshes.push({ mesh, extras, decor: !!def.decor, full: n, x: bs.center.x, y: bs.center.y, z: bs.center.z, r: bs.radius });
  }
  islandScenery.add(group);
}

function applyVegQuality() {
  const f = VEG_FACTOR[quality] || 1;
  for (const v of vegMeshes) {
    const c = v.decor ? Math.max(1, Math.ceil(v.full * f)) : v.full;
    v.mesh.count = c;
    for (const e of v.extras) e.count = c;
  }
}

let cullT = 0;
/** Distance culling for vegetation regions and terrain chunks (a few times per second). */
function updateCulling(dt) {
  cullT -= dt;
  if (cullT > 0) return;
  cullT = 0.3;
  const cx = camera.position.x, cyy = camera.position.y, cz = camera.position.z;
  const vd = VEG_DIST[quality] || VEG_DIST.high;
  for (let i = 0; i < vegMeshes.length; i++) {
    const v = vegMeshes[i];
    const d = Math.hypot(v.x - cx, v.y - cyy, v.z - cz) - v.r;
    const vis = d < (v.decor ? vd[1] : vd[0]);
    if (v.mesh.visible !== vis) { v.mesh.visible = vis; for (let k = 0; k < v.extras.length; k++) v.extras[k].visible = vis; }
  }
  const far = fog ? fog.far + 20 : 700;
  for (let i = 0; i < terrainChunks.length; i++) {
    const m = terrainChunks[i], bs = m.geometry.boundingSphere;
    m.visible = Math.hypot(bs.center.x - cx, bs.center.z - cz) - bs.radius < far;
  }
  for (let i = 0; i < siteMeshes.length; i++) {
    const s = siteMeshes[i];
    s.mesh.visible = Math.hypot(s.x - cx, s.z - cz) - s.r < far;
  }
}

// ---- near grass: a dense field of blades that follows the camera on a wrapping grid of cells ----
const NG = { cell: 6, w: 15, cap: 30, per: 30, mesh: null, slotX: null, slotZ: null, lastX: 1e9, lastZ: 1e9, pending: 0 };
const NG_PER = { high: 30, medium: 16, low: 0 };

function buildNearGrass() {
  const rng = makeRng(555), parts = [];
  for (let i = 0; i < 5; i++) parts.push(blade('#b0b0b0', '#ffffff', rng.range(0.05, 0.08), rng.range(0.38, 0.68), rng.range(-0.34, 0.34), rng.range(-0.34, 0.34), rng() * TAU, rng.range(0.06, 0.22)));
  const geo = mergeGeometries(parts);
  const total = NG.w * NG.w * NG.cap;
  const mat = swayMat({ ramp: 'hard2', rim: 0, side: THREE.DoubleSide }, 0.17, 0.6, 0.35, { upNormals: true, fade: true });
  const mesh = new THREE.InstancedMesh(geo, mat, total);
  mesh.instanceMatrix.array.fill(0);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(total * 3).fill(1), 3);
  mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  mesh.userData.noOutline = true;
  NG.mesh = mesh;
  NG.slotX = new Int32Array(NG.w * NG.w).fill(1 << 30);
  NG.slotZ = new Int32Array(NG.w * NG.w).fill(1 << 30);
  islandScenery.add(mesh);
}

function fillGrassCell(slot, wx, wz) {
  const m = NG.mesh.instanceMatrix.array, c = NG.mesh.instanceColor.array, S = NG.cell;
  NG.slotX[slot] = wx; NG.slotZ[slot] = wz;
  // cells are packed at the active density, so mesh.count (and the GPU's vertex work) follows the quality setting
  for (let k = 0; k < NG.per; k++) {
    const o = (slot * NG.per + k) * 16, oc = (slot * NG.per + k) * 3;
    let sc = 0, y = -50, vi = 0;
    const x = (wx + hash2(wx, wz, 1000 + k * 3)) * S, z = (wz + hash2(wx, wz, 1001 + k * 3)) * S;
    if (x > -HALF && x < HALF && z > -HALF && z < HALF) {
      vi = vertIndex(x, z);
      const r = hash2(wx, wz, 1002 + k * 3);
      if (r * 255 < grassMask[vi]) { sc = 0.75 + 0.75 * hash2(wz, wx, 1500 + k); y = heightAt(x, z) - 0.03; }
    }
    if (sc === 0) { for (let j = 0; j < 16; j++) m[o + j] = 0; m[o + 15] = 1; continue; }
    const a = hash2(wx + k, wz - k, 77) * TAU, cs = Math.cos(a) * sc, sn = Math.sin(a) * sc;
    m[o] = cs; m[o + 1] = 0; m[o + 2] = -sn; m[o + 3] = 0;
    m[o + 4] = 0; m[o + 5] = sc * (0.8 + 0.5 * hash2(wx - k, wz + k, 78)); m[o + 6] = 0; m[o + 7] = 0;
    m[o + 8] = sn; m[o + 9] = 0; m[o + 10] = cs; m[o + 11] = 0;
    m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1;
    const br = 1.08 + 0.22 * hash2(wx + k * 5, wz, 79);
    c[oc] = vcol[vi * 3] * br; c[oc + 1] = vcol[vi * 3 + 1] * br; c[oc + 2] = vcol[vi * 3 + 2] * br;
  }
}

function resetNearGrass() {
  if (!NG.mesh) return;
  NG.per = NG_PER[quality] === undefined ? NG.cap : NG_PER[quality];
  NG.mesh.visible = NG.per > 0;
  NG.mesh.count = NG.w * NG.w * NG.per;
  NG.mesh.instanceMatrix.array.fill(0);
  NG.slotX.fill(1 << 30); NG.slotZ.fill(1 << 30);
  NG.lastX = 1e9; NG.pending = 0;
}

function updateNearGrass() {
  if (!NG.mesh || NG.per <= 0) return;
  // centre the field a little ahead of the camera so most of it is on screen
  const gx = camera.position.x + (G.cam.fx || 0) * 13, gz = camera.position.z + (G.cam.fz || 0) * 13;
  U.grassCentre.value.set(gx, gz);
  const ccx = Math.floor(gx / NG.cell), ccz = Math.floor(gz / NG.cell);
  if (ccx === NG.lastX && ccz === NG.lastZ && NG.pending === 0) return;
  NG.lastX = ccx; NG.lastZ = ccz; NG.pending = 0;
  const W = NG.w, half = (W - 1) / 2;
  let budget = 16, changed = false;
  for (let dz = -half; dz <= half; dz++) for (let dx = -half; dx <= half; dx++) {
    const wx = ccx + dx, wz = ccz + dz;
    const slot = (((wz % W) + W) % W) * W + (((wx % W) + W) % W);
    if (NG.slotX[slot] === wx && NG.slotZ[slot] === wz) continue;
    if (budget <= 0) { NG.pending++; continue; }
    budget--;
    fillGrassCell(slot, wx, wz);
    changed = true;
  }
  if (changed) { NG.mesh.instanceMatrix.needsUpdate = true; NG.mesh.instanceColor.needsUpdate = true; }
}

// -----------------------------------------------------------------------------
// 7. Built scenery: kits (local space, front = +Z) merged into world-space "sites"
// -----------------------------------------------------------------------------
const siteMeshes = [];   // { mesh, x, z, r } for distance culling
const lampPts = [];      // x, y, z, r, g, b : soft glows for lanterns (strongest at night)
const flames = [];       // x, y, z, scale, r, g, b
const animated = [];     // { kind, obj, a, b } small set of moving scenery (sails, beam, floating ruins)
let lampPoints = null, flameU = null, beadMat = null;
const STONE = '#b8b4c8', STONE_D = '#8f8aa6', WOOD = '#8a5a3c', WOOD_D = '#6b4a3a', CREAM = '#fff1d6', GOLD = '#ffd84a', ROPE = '#d8c8a0';

const newKit = () => ({ main: [], ground: [], win: [], lamp: [], bead: [], glow: [], lights: [], fires: [] });
function addLamp(x, y, z, color = '#ffd27a', small = false) {
  _c1.set(color); lampPts.push(x, y, z, _c1.r, _c1.g, _c1.b);
  if (y - heightAt(x, z) < 7) stage.addGlow({ x, z, r: small ? 3.2 : 5, s: small ? 0.16 : 0.5 });   // a painted pool of light on the ground at night
}
function addFlame(x, y, z, scale = 1, color = '#ff8a3a') { _c1.set(color); flames.push(x, y, z, scale, _c1.r, _c1.g, _c1.b); }
const KIT_LISTS = ['main', 'ground', 'win', 'lamp', 'bead', 'glow'];
/** Move a kit into a site at world (x, y, z) with yaw. kit.lights = [lx, ly, lz, color?], kit.fires = [lx, ly, lz, scale?, color?]. */
function place(site, kit, x, y, z, yaw = 0) {
  const t = { x, y, z, ry: yaw };
  for (const k of KIT_LISTS) if (kit[k].length) site[k].push(part(mergeGeometries(kit[k]), null, t));
  const c = Math.cos(yaw), s = Math.sin(yaw);
  for (const l of kit.lights) addLamp(x + l[0] * c + l[2] * s, y + l[1], z - l[0] * s + l[2] * c, l[3]);
  for (const f of kit.fires) addFlame(x + f[0] * c + f[2] * s, y + f[1], z - f[0] * s + f[2] * c, f[3], f[4]);
}
/** A village piece from the model kit when it is loaded, otherwise the simple one that make() builds. */
function dress(site, type, x, y, z, yaw, data, make) {
  const lights = stage.piece(type, x, y, z, yaw, data);
  if (!lights) { const k = make && make(); if (k) place(site, k, x, y, z, yaw); return null; }
  const c = Math.cos(yaw), s = Math.sin(yaw);
  for (const l of lights) addLamp(x + l[0] * c + l[2] * s, y + l[1], z - l[0] * s + l[2] * c, l[3], !!l[4]);
  if (lights.step) { const [lx, lz, w, d] = lights.step; addStaticBox(x + lx * c + lz * s, z - lx * s + lz * c, w, d, yaw, { y, h: 0.32 }); }
  for (const t of lights.tops || []) { const [lx, lz, w, d, o] = t; addTop(x + lx * c + lz * s, z - lx * s + lz * c, w, d, yaw, { y, ...o }); }   // roofs and platforms
  return lights;
}
/** A thin square bar from point a to point b (ropes, wires). */
function beam(c, th, ax, ay, az, bx2, by2, bz2) {
  const dx = bx2 - ax, dy = by2 - ay, dz = bz2 - az, len = Math.hypot(dx, dy, dz) || 1e-3;
  const g = part(_BOX, c, { sx: th, sy: th, sz: len });
  g.applyQuaternion(_q1.setFromUnitVectors(_v1.set(0, 0, 1), _v2.set(dx / len, dy / len, dz / len)));
  g.translate((ax + bx2) / 2, (ay + by2) / 2, (az + bz2) / 2);
  return g;
}
/** Local (lx, lz) of something at (x, z, yaw) -> world, into _v3 (x, 0, z). */
function toWorld(x, z, yaw, lx, lz) { const c = Math.cos(yaw), s = Math.sin(yaw); return _v3.set(x + lx * c + lz * s, 0, z - lx * s + lz * c); }
function finishSite(site, th = 0.05) {
  const add = (list, mat, outline, shadow) => {
    if (!list.length) return;
    const geo = mergeGeometries(list);
    if (mat.vertexColors && !geo.getAttribute('color')) geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.getAttribute('position').count * 3).fill(1), 3));
    const m = new THREE.Mesh(geo, mat);
    m.matrixAutoUpdate = false; m.castShadow = shadow; m.receiveShadow = true; m.userData.noOutline = true;
    if (outline) addOutline(m, th);
    islandScenery.add(m);
    const bs = geo.boundingSphere;
    siteMeshes.push({ mesh: m, x: bs.center.x, z: bs.center.z, r: bs.radius });
  };
  add(site.main, VC_T, true, true);
  add(site.ground, VC_GROUND, false, false);
  add(site.win, windowMat, false, false);
  add(site.lamp, lampMat, false, false);
  add(site.bead, beadMat, false, false);
  add(site.glow, glowVC, false, false);
}

/** Window on a wall: frame + glass (glows at night) + cross bars, optional planter. Faces local +Z rotated by ry. */
function windowPart(k, trim, x, y, z, ry, w = 1.0, h = 1.1, flowers = null) {
  const c = Math.cos(ry), s = Math.sin(ry);
  k.main.push(bx(trim, w + 0.26, h + 0.26, 0.12, x, y, z, 0, ry, 0), bx(trim, 0.07, h, 0.2, x, y, z, 0, ry, 0), bx(trim, w, 0.07, 0.2, x, y, z, 0, ry, 0));
  k.win.push(bx(null, w, h, 0.16, x, y, z, 0, ry, 0));
  if (flowers) {
    const px = x + s * 0.22, pz = z + c * 0.22, py = y - h / 2 - 0.24;
    k.main.push(bx(trim, w + 0.3, 0.22, 0.34, px, py, pz, 0, ry, 0));
    for (let i = -1; i <= 1; i++) k.main.push(sp(flowers[(i + 1) % flowers.length], 0.15, px + c * i * 0.36, py + 0.2, pz - s * i * 0.36, 1, 0.8, 1, 0));
  }
}
/** Two roof slabs + gable wall + bargeboards + ridge. Ridge along X, wall top at `top`, half sizes hw / hd. */
function roofPart(k, roof, wall, trim, hw, hd, top, rh, ov = 0.85) {
  const a = Math.atan2(rh, hd), run = hd + ov, L = run / Math.cos(a) + 0.15;
  const yc = top + rh - Math.tan(a) * run / 2 + 0.1;
  for (const s of [-1, 1]) {
    k.main.push(bx(roof, (hw + ov) * 2, 0.2, L, 0, yc, s * run / 2, s * a, 0, 0));
    k.main.push(bx(trim, 0.14, 0.32, L + 0.05, hw + ov, yc, s * run / 2, s * a, 0, 0), bx(trim, 0.14, 0.32, L + 0.05, -hw - ov, yc, s * run / 2, s * a, 0, 0));
  }
  k.main.push(gable(wall, hw * 2, hd * 2, rh, 0, top, 0));
  k.main.push(bx(darken(roof, 0.25), (hw + ov) * 2 + 0.1, 0.22, 0.36, 0, top + rh + 0.16, 0));
  k.main.push(sp(lighten(roof, 0.3), 0.2, hw + ov, top + rh + 0.36, 0, 1, 1.2, 1, 0), sp(lighten(roof, 0.3), 0.2, -hw - ov, top + rh + 0.36, 0, 1, 1.2, 1, 0));
}

const FLOWERS = ['#ff8fb0', '#ffd84a', '#ffffff', '#8fb8ff', '#ff9a5a'];
function houseKit(b) {
  const k = newKit(), kind = b.kind;
  const w = b.w - 1, d = b.d - 1, h = b.h, hw = w / 2, hd = d / 2, y0 = 0.45, top = y0 + h;
  const wall = b.wall, trim = b.trim, roof = b.roof, hs = hashKey(b.id);
  k.main.push(bx(STONE, w + 0.5, 1.5, d + 0.5, 0, -0.3, 0), bx(wall, w, h, d, 0, y0 + h / 2, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.main.push(bx(trim, 0.34, h + 0.1, 0.34, sx * hw, y0 + h / 2, sz * hd));
  k.main.push(bx(trim, w + 0.16, 0.22, d + 0.16, 0, y0 + h * 0.52, 0), bx(trim, w + 0.24, 0.28, d + 0.24, 0, top, 0));
  const rh = d * (kind === 'hall' ? 0.5 : 0.56);
  roofPart(k, roof, wall, trim, hw, hd, top, rh);
  // door (front), step, little awning, lantern
  const dx = kind === 'house' ? ((hs % 3) - 1) * w * 0.18 : 0;
  const dw = kind === 'smithy' ? 2.4 : kind === 'hall' ? 1.9 : 1.2;
  k.main.push(bx(kind === 'smithy' ? '#2a2430' : darken(trim, 0.25), dw, 2.1, 0.14, dx, y0 + 1.05, hd + 0.05), bx(trim, dw + 0.3, 2.3, 0.1, dx, y0 + 1.1, hd + 0.02),
    bx(STONE, dw + 0.7, 0.5, 1.0, dx, 0.2, hd + 0.5), sp(GOLD, 0.06, dx + dw * 0.32, y0 + 1.05, hd + 0.15, 1, 1, 1, 0));
  if (kind === 'house' || kind === 'inn') k.main.push(bx(roof, dw + 0.7, 0.1, 1.0, dx, y0 + 2.62, hd + 0.5, 0.3, 0, 0));
  const lx = dx - dw / 2 - 0.5;
  k.main.push(bx(trim, 0.08, 0.08, 0.6, lx, y0 + 2.35, hd + 0.3));
  k.lamp.push(sp(null, 0.2, lx, y0 + 2.05, hd + 0.55, 1, 1.25, 1));
  k.lights.push([lx, y0 + 2.05, hd + 0.55]);
  // windows
  const wy = y0 + Math.min(h * 0.58, 2.3), fl = [FLOWERS[hs % 5], FLOWERS[(hs + 2) % 5], FLOWERS[(hs + 3) % 5]];
  for (const sx of [-1, 1]) {
    const wx = dx + sx * (dw / 2 + 1.5);
    if (Math.abs(wx) < hw - 0.9) windowPart(k, trim, wx, wy, hd + 0.03, 0, 1.0, 1.1, kind === 'smithy' ? null : fl);
    windowPart(k, trim, sx * (hw + 0.03), wy, hd * 0.1 * sx, sx * Math.PI / 2, 1.0, 1.1, null);
  }
  windowPart(k, trim, -hw * 0.4, wy, -hd - 0.03, Math.PI, 1.0, 1.1, null);
  if (w > 8) windowPart(k, trim, hw * 0.4, wy, -hd - 0.03, Math.PI, 1.0, 1.1, null);
  windowPart(k, trim, hw + 0.05, top + rh * 0.38, 0, Math.PI / 2, 0.7, 0.7, null); // attic
  // chimney
  const cxs = hs % 2 ? 1 : -1;
  k.main.push(bx(STONE_D, 0.85, rh + 1.3, 0.85, cxs * hw * 0.5, top + rh * 0.5 + 0.3, -hd * 0.35), bx(STONE, 1.05, 0.2, 1.05, cxs * hw * 0.5, top + rh + 0.95, -hd * 0.35));
  if (kind === 'hall') {
    // porch on four columns, lantern cupola, gold banners
    k.main.push(bx(roof, w * 0.62, 0.18, 3.1, 0, y0 + h * 0.74, hd + 1.35, 0.2, 0, 0), bx(trim, w * 0.62, 0.2, 0.2, 0, y0 + h * 0.66 - 0.05, hd + 2.6));
    for (const sx of [-1, 1]) for (const f of [0.28, 0.1]) k.main.push(cy(CREAM, 0.16, 0.19, h * 0.66, 7, sx * w * f, y0 + h * 0.33 - 0.2, hd + 2.6));
    k.main.push(bx(STONE, w * 0.66, 0.4, 3.2, 0, 0.15, hd + 1.5));
    k.main.push(bx(wall, 1.7, 1.3, 1.7, 0, top + rh + 0.6, 0), co(roof, 1.6, 1.3, 4, 0, top + rh + 1.9, 0, 0, Math.PI / 4, 0), sp(GOLD, 0.16, 0, top + rh + 2.65, 0, 1, 1.4, 1, 0));
    k.lamp.push(bx(null, 1.0, 0.8, 1.74, 0, top + rh + 0.62, 0), bx(null, 1.74, 0.8, 1.0, 0, top + rh + 0.62, 0));
    k.lights.push([0, top + rh + 0.7, 0]);
    for (const sx of [-1, 1]) k.main.push(bx(GOLD, 0.75, 2.3, 0.05, sx * 2.6, y0 + h * 0.56, hd + 0.09), bx('#d9603f', 0.4, 0.4, 0.06, sx * 2.6, y0 + h * 0.56 + 0.5, hd + 0.11, 0, 0, Math.PI / 4));
  } else if (kind === 'inn') {
    // hanging kettle sign + striped awning + bench
    const sx = hw * 0.62;
    k.main.push(bx(trim, 0.1, 0.1, 1.5, sx, y0 + 3.3, hd + 0.75), sp('#3a3a48', 0.36, sx, y0 + 2.75, hd + 1.3, 1, 0.85, 1), co('#3a3a48', 0.1, 0.4, 5, sx + 0.42, y0 + 2.85, hd + 1.3, 0, 0, -1.1),
      tor('#3a3a48', 0.22, 0.03, sx, y0 + 3.05, hd + 1.3, 0, Math.PI / 2, 0, 4, 8), bx(ROPE, 0.03, 0.3, 0.03, sx, y0 + 3.2, hd + 1.3));
    for (let i = 0; i < 6; i++) k.main.push(bx(i % 2 ? roof : CREAM, 0.6, 0.08, 1.6, -hw * 0.55 + (i - 2.5) * 0.6, y0 + 2.5, hd + 0.75, 0.32, 0, 0));
    k.main.push(bx(WOOD, 2.0, 0.12, 0.5, -hw * 0.55, 0.55, hd + 0.75), bx(WOOD_D, 0.12, 0.5, 0.4, -hw * 0.55 - 0.8, 0.28, hd + 0.75), bx(WOOD_D, 0.12, 0.5, 0.4, -hw * 0.55 + 0.8, 0.28, hd + 0.75));
  } else if (kind === 'smithy') {
    // open lean-to over the forge front, big chimney with a glowing throat, quench barrel
    k.main.push(bx(darken(roof, 0.1), w * 0.92, 0.16, 3.7, 0, y0 + h * 0.8, hd + 1.75, 0.2, 0, 0));
    for (const sx of [-1, 1]) k.main.push(cy(trim, 0.13, 0.15, h * 0.74, 6, sx * w * 0.43, h * 0.37, hd + 3.3));
    k.main.push(bx(STONE_D, 1.6, top + rh + 1.6, 1.6, -hw * 0.55, (top + rh + 1.6) / 2 - 0.3, -hd * 0.3), bx(STONE, 1.9, 0.3, 1.9, -hw * 0.55, top + rh + 1.2, -hd * 0.3));
    k.glow.push(bx('#b8501a', 1.1, 0.1, 1.1, -hw * 0.55, top + rh + 1.36, -hd * 0.3), bx('#a04a18', 2.0, 1.2, 0.05, 0, y0 + 0.9, hd + 0.13));
    k.lights.push([0, y0 + 1.2, hd + 0.4, '#ff8a3a']);
    k.main.push(cy(WOOD, 0.38, 0.34, 0.8, 8, hw - 0.3, 0.4, hd + 1.0), cy('#3f7fd0', 0.33, 0.33, 0.04, 8, hw - 0.3, 0.8, hd + 1.0));
  }
  return k;
}

function towerKit(b) {
  const k = newKit(), r = b.w / 2 - 0.4, h = b.h, y0 = 0.4, top = y0 + h;
  k.main.push(cy(STONE, r + 0.3, r + 0.55, 1.6, 8, 0, -0.1, 0), cy(b.wall, r * 0.9, r, h, 8, 0, y0 + h / 2, 0));
  for (const f of [0.3, 0.62, 1]) k.main.push(cy(b.trim, r * (1 - 0.1 * f) + 0.14 + (f === 1 ? 0.2 : 0), r * (1 - 0.1 * f) + 0.14 + (f === 1 ? 0.2 : 0), 0.26, 8, 0, y0 + h * f, 0));
  k.main.push(sp(b.roof, r + 0.2, 0, top + 0.05, 0, 1, 0.86, 1, 2), bx(darken(b.roof, 0.55), 0.8, r * 0.95, r + 0.3, 0, top + r * 0.42, r * 0.5, -0.55, 0, 0));
  k.main.push(cy('#d8b060', 0.2, 0.28, 2.8, 8, 0, top + r * 0.72, r * 0.72, 0.95, 0, 0), cy('#b08a3a', 0.3, 0.3, 0.2, 8, 0, top + r * 0.72 + 0.82, r * 0.72 + 1.12, 0.95, 0, 0));
  k.main.push(bx(b.trim, 0.06, 1.3, 0.06, 0, top + r * 0.86 + 0.7, 0));
  k.lamp.push(sp(null, 0.3, 0, top + r * 0.86 + 1.5, 0, 1, 1, 0.3, 0));
  k.lights.push([0, top + r * 0.86 + 1.5, 0, '#c9b8ff']);
  k.main.push(bx(darken(b.trim, 0.2), 1.3, 2.2, 0.2, 0, y0 + 1.1, r * 0.97), bx(b.trim, 1.6, 2.4, 0.14, 0, y0 + 1.15, r * 0.95), bx(STONE, 2.0, 0.5, 1.0, 0, 0.18, r + 0.45));
  for (let i = 0; i < 5; i++) { const a = 0.9 + i * 1.25, rr = r * (1 - 0.1 * (0.2 + i * 0.16)) * 0.985; windowPart(k, b.trim, Math.sin(a) * rr, y0 + 2.4 + i * 1.75, Math.cos(a) * rr, a, 0.7, 1.0, null); }
  k.lamp.push(sp(null, 0.2, -1.2, y0 + 2.2, r + 0.25, 1, 1.25, 1));
  k.lights.push([-1.2, y0 + 2.2, r + 0.25, '#c9b8ff']);
  return k;
}

function watchpostKit(b) {
  const k = newKit(), w = b.w - 1, d = b.d - 1, h = b.h, deck = h * 0.58;
  k.main.push(bx(b.wall, w * 0.72, 2.6, d * 0.72, 0, 0.9, 0), bx(STONE_D, w * 0.8, 0.3, d * 0.8, 0, 2.3, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    k.main.push(cy(b.trim, 0.16, 0.2, deck + 0.4, 6, sx * w * 0.44, deck / 2 - 0.2, sz * d * 0.44), cy(b.trim, 0.1, 0.1, h - deck + 0.6, 5, sx * w * 0.44, deck + (h - deck) / 2 + 0.2, sz * d * 0.44));
  }
  k.main.push(bx(WOOD, w + 0.3, 0.22, d + 0.3, 0, deck, 0));
  for (const s of [-1, 1]) k.main.push(bx(b.trim, w + 0.2, 0.1, 0.1, 0, deck + 1.0, s * d * 0.5), bx(b.trim, 0.1, 0.1, d + 0.2, s * w * 0.5, deck + 1.0, 0));
  k.main.push(co(b.roof, w * 0.82, 1.9, 4, 0, h + 1.5, 0, 0, Math.PI / 4, 0), bx(b.trim, 0.07, 1.6, 0.07, 0, h + 3.1, 0), bx(b.roof, 0.9, 0.5, 0.04, 0.48, h + 3.55, 0));
  // ladder on the front
  k.main.push(bx(b.trim, 0.09, deck + 0.6, 0.09, -0.35, deck / 2, d * 0.5 + 0.55, 0.22, 0, 0), bx(b.trim, 0.09, deck + 0.6, 0.09, 0.35, deck / 2, d * 0.5 + 0.55, 0.22, 0, 0));
  for (let i = 1; i < 8; i++) { const t = i / 8; k.main.push(bx(b.trim, 0.7, 0.07, 0.07, 0, t * deck, d * 0.5 + 1.05 - t * 1.0)); }
  k.lamp.push(sp(null, 0.24, 0, deck + 1.9, 0, 1, 1.25, 1));
  k.lights.push([0, deck + 1.9, 0]);
  return k;
}

function stallKit(roof, wall, trim, w, d, h, rich) {
  const k = newKit();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.main.push(cy(trim, 0.09, 0.1, h + 0.4, 5, sx * w / 2, h / 2 - 0.2, sz * d / 2));
  k.main.push(bx(wall, w, 0.95, d * 0.55, 0, 0.42, -d * 0.12), bx(trim, w + 0.2, 0.1, d * 0.6 + 0.1, 0, 0.94, -d * 0.12), bx(roof, w, 1.0, 0.06, 0, h - 0.45, -d / 2));
  const n = Math.max(4, Math.round(w / 0.7));
  for (let i = 0; i < n; i++) k.main.push(bx(i % 2 ? roof : CREAM, w / n + 0.02, 0.09, d + 1.0, -w / 2 + (i + 0.5) * w / n, h + 0.22, 0.12, 0.26, 0, 0));
  const goods = ['#ff6a3d', '#7be06a', '#ffd84a', '#c18bff', '#7fd8ff', '#ff8fb0'];
  for (let i = 0; i < (rich ? 7 : 5); i++) k.main.push(sp(goods[i % 6], 0.17, -w / 2 + 0.4 + i * (w - 0.8) / (rich ? 6 : 4), 1.12, -d * 0.12 + ((i % 2) - 0.5) * 0.4, 1, 0.85, 1, 0));
  k.main.push(bx(WOOD, 0.7, 0.6, 0.7, w / 2 + 0.6, 0.3, -d * 0.2, 0, 0.4, 0), bx(WOOD_D, 0.55, 0.5, 0.55, w / 2 + 0.55, 0.85, -d * 0.2, 0, 0.9, 0));
  k.lamp.push(sp(null, 0.17, -w / 2 + 0.3, h - 0.3, d / 2 + 0.25, 1, 1.25, 1));
  k.main.push(bx(trim, 0.05, 0.05, 0.5, -w / 2 + 0.3, h, d / 2 + 0.1));
  k.lights.push([-w / 2 + 0.3, h - 0.3, d / 2 + 0.25]);
  if (rich) for (let i = 0; i < 4; i++) { k.lamp.push(sp(null, 0.1, -w / 2 + 0.9 + i * (w - 1.2) / 3, h - 0.25 - (i % 2) * 0.15, d / 2 + 0.55, 1, 1.3, 1, 0)); }
  return k;
}

function wellKit(b) {
  const k = newKit();
  k.main.push(cy(b.wall, 1.25, 1.38, 1.3, 10, 0, 0.25, 0), cy(STONE, 1.4, 1.4, 0.16, 10, 0, 0.9, 0), cy('#2f5f9a', 1.02, 1.02, 0.1, 10, 0, 0.92, 0));
  for (const s of [-1, 1]) k.main.push(bx(b.trim, 0.16, 2.3, 0.16, s * 1.18, 1.75, 0));
  k.main.push(cy(b.trim, 0.08, 0.08, 2.5, 6, 0, 2.5, 0, 0, 0, Math.PI / 2), bx(ROPE, 0.03, 0.85, 0.03, 0.2, 2.05, 0), cy(WOOD, 0.2, 0.16, 0.3, 6, 0.2, 1.55, 0));
  roofPart(k, b.roof, b.trim, b.trim, 1.3, 0.85, 2.85, 0.7, 0.35);
  return k;
}

function signTexture(text, w, h) {
  return canvasTexture(w, h, (ctx) => {
    ctx.fillStyle = '#54394a'; ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 0.16; ctx.fillStyle = '#2c1d33';                    // the grain of three planks
    for (let i = 1; i < 3; i++) ctx.fillRect(0, h * i / 3 - 1.5, w, 3);
    for (let i = 0; i < 26; i++) ctx.fillRect((i * 137) % w, (i * 71) % h, 40 + (i * 53) % 120, 1.5);
    ctx.globalAlpha = 1; ctx.fillStyle = '#f3dcae'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let px = h * 0.56; const font = () => { ctx.font = '700 ' + px + 'px Philosopher, Georgia, serif'; };
    font(); while (ctx.measureText(text).width > w - h * 0.5 && px > 14) { px -= 2; font(); }
    ctx.fillText(text, w / 2, h * 0.53);
  });
}
/** Where each kind of house carries its name: [lx, y, lz out of the front wall, width, 'arm' (sticks out over the lane) | 'flat'] */
const SIGN_AT = { library: [0, 2.82, 0.63, 2.5, 'flat'], cafe: [0, 3.52, 0.5, 2.7, 'flat'], vik: [0, 4.3, 0.35, 3.1, 'flat'], hall: [0, 4.35, 0.86, 4.4, 'flat'], inn: [1.75, 3.25, 0.1, 2.0, 'arm'], smithy: [0, 2.36, 3.05, 3.0, 'flat'], tower: [0, 3.62, 0.34, 3.4, 'flat'], watchpost: [-1.45, 2.5, 0.42, 1.7, 'flat'] };
function addSign(site, b, y) {
  const at = SIGN_AT[b.kind]; if (!at) return;
  const [lx, ly, out, wide, how] = at, front = b.kind === 'tower' ? b.w / 2 - 0.55 : b.kind === 'watchpost' ? (b.w - 1.4) / 2 : (b.d - 0.9) / 2, arm = how === 'arm', h = arm ? 0.5 : 0.5;
  const p = toWorld(b.x, b.z, b.yaw, lx, front + out), x = p.x, z = p.z;
  dress(site, arm ? 'sign' : 'board', x, y + ly, z, b.yaw, { w: wide, h: 0.62 }, () => { const k = newKit(); k.main.push(arm ? bx(WOOD_D, 0.07, 0.56, wide, 0, 0, wide / 2 + 0.16) : bx(WOOD_D, wide, 0.62, 0.08, 0, 0, 0)); return k; });
  const mat = toonMat('#ffffff', { map: signTexture(b.sign, 512, Math.round(512 * h / (wide - 0.1))), ramp: 'terrain', rim: 0 }), geo = new THREE.PlaneGeometry(wide - 0.1, h);
  for (const s of arm ? [1, -1] : [1]) {
    const m = new THREE.Mesh(geo, mat), yaw = arm ? b.yaw + s * Math.PI / 2 : b.yaw, q = arm ? wide / 2 + 0.16 : 0;
    m.position.set(x + Math.sin(b.yaw) * q + Math.sin(yaw) * 0.045, y + ly, z + Math.cos(b.yaw) * q + Math.cos(yaw) * 0.045); m.rotation.y = yaw;
    m.userData.noOutline = true; m.matrixAutoUpdate = false; m.updateMatrix(); islandScenery.add(m);
  }
}

/** Lantern post: leaning wooden pole with a curled arm and a hanging paper lantern. */
function lampPostKit(tint = '#ffd27a', h = 3.3) {
  const k = newKit();
  k.main.push(cy(WOOD_D, 0.09, 0.13, h + 0.5, 6, 0, h / 2 - 0.25, 0, 0, 0, 0.04), cy(STONE_D, 0.24, 0.3, 0.4, 6, 0, 0.1, 0),
    bx(WOOD_D, 0.7, 0.08, 0.08, 0.3, h, 0, 0, 0, 0.2), bx(ROPE, 0.025, 0.3, 0.025, 0.6, h - 0.1, 0));
  k.lamp.push(sp(null, 0.24, 0.6, h - 0.5, 0, 1, 1.2, 1));
  k.main.push(cy(WOOD_D, 0.12, 0.12, 0.05, 6, 0.6, h - 0.21, 0), cy(WOOD_D, 0.1, 0.1, 0.05, 6, 0.6, h - 0.79, 0));
  k.lights.push([0.6, h - 0.5, 0, tint]);
  return k;
}

/** What each small thing blocks: [width, depth] of a box, or one radius. */
const SOLID = { bench: [2.0, 0.6], planter: 0.78, flowerbed: 1.36, trough: [2.1, 0.9], pots: 0.4, wood: [2.5, 0.95], barrels: 0.62, garden: [4.0, 4.6], wagon: [2.0, 3.9], cart: [3.0, 1.1], baskets: 0.45 };
/** And how high it is where one can stand on it. */
const TOPS = { bench: 0.5, planter: 0.5, flowerbed: 0.24, trough: 0.6, pots: 0.5, wood: 1.0, barrels: 0.95, garden: 0.25, wagon: 1.0, cart: 0.9, baskets: 0.5 };
function buildLibrary(site) {
  const { x, y, z, yaw, w, d, h, rise, eave } = LIBRARY;
  const k = newKit(), front = d / 2, teal = '#23737a', cream = '#f4e4bc', gold = '#edbc59';
  const bindings = [teal, '#bd5145', '#5967a4', '#d79b46', '#77904c', '#843f58'];
  k.main.push(bx(cream, w, h + 0.5, d - 0.24, 0, h / 2 - 0.25, -0.12),
    bx(STONE_D, w, 0.75, d, 0, -0.19), bx(WOOD_D, w, 0.18, d, 0, 3.18),
    bx(WOOD_D, 1.48, 2.54, 0.22, 0, 1.21, front - 0.12));
  roofPart(k, teal, cream, WOOD_D, w / 2, d / 2, h, rise, eave);
  for (const side of [-1, 1]) {
    k.main.push(bx(teal, 0.62, 2.28, 0.09, side * 0.32, 1.15, front),
      sp(gold, 0.068, side * 0.12, 1.02, front + 0.09),
      bx(WOOD_D, 0.16, h, d, side * 2.62, h / 2),
      bx(WOOD_D, 1.56, 2.12, 0.12, side * 1.67, 1.43, front - 0.18));
    // Open book above each display window, with a gold cover and cream pages.
    for (const page of [-1, 1]) {
      const px = side * 1.67 + page * 0.17;
      k.main.push(bx(gold, 0.38, 0.27, 0.07, px, 2.78, front, 0, 0, page * 0.24),
        bx(cream, 0.33, 0.23, 0.07, px, 2.82, front + 0.04, 0, 0, page * 0.24));
    }
    for (let row = 0; row <= 4; row++) {
      const shelf = 0.42 + row * 0.51;
      k.main.push(bx(WOOD, 1.62, 0.075, 0.32, side * 1.67, shelf, front - 0.06));
      if (row === 4) break;
      for (let i = 0; i < 9; i++) {
        const n = i * 5 + row * 7 + side + 1, bh = 0.3 + (n % 4) * 0.04;
        k.main.push(bx(bindings[n % bindings.length], 0.147, bh, 0.19,
          side * 1.67 + (i - 4) * 0.16, shelf + 0.038 + bh / 2, front - 0.035));
      }
    }
  }
  place(site, k, x, y, z, yaw);
  addSign(site, { ...LIBRARY, kind: 'library', sign: 'Library' }, y);
  for (const [, , , hw, hd, , lo, top, kind, ridge, slope] of LIBRARY_ROWS) {
    if (kind === 'wall') addStaticBox(x, z, hw * 2, hd * 2, yaw, { y, h: top - y });
    else addTop(x, z, hw * 2, hd * 2, yaw, { y, lo: lo - y, h: top - y, ridge, rise: slope });
  }
  const plot = { x, z, hx: w / 2, hz: d / 2, ry: yaw };
  stage.addClearing({ ...plot, r: 0.45 });
  stage.addOccluder({ ...plot, r: 0.8, s: 0.6 });
}

function buildVillage() {
  const site = newKit(), V = VILLAGE, gy = heightAt(V.x, V.z), byId = {};
  for (const b of V.buildings) {
    const y = heightAt(b.x, b.z); byId[b.id] = b;
    if (b.kind === 'cafe') { raiseCafe({ put: (...a) => dress(site, ...a), wall: addStaticBox, round: addStaticCircle, top: addTop, sign: (c, h) => addSign(site, c, h), stage }); continue; }   // cafe/: open in front
    let k = () => houseKit(b);   // builds the simple version
    if (b.kind === 'tower') { k = () => towerKit(b); addStaticCircle(b.x, b.z, b.w / 2 - 0.15, { h: 10.9, dome: 3.4 }); }
    else if (b.kind === 'watchpost') { k = () => watchpostKit(b); addStaticBox(b.x, b.z, b.w - 1.4, b.d - 1.4, b.yaw, 3.47); }
    else if (b.kind === 'stall') { k = () => stallKit(b.roof, b.wall, b.trim, b.w, b.d, b.h, false); addStaticBox(b.x, b.z, b.w, b.d * 0.8, b.yaw, 1.0, 'thing'); }
    else if (b.kind === 'well') { k = () => wellKit(b); addStaticCircle(b.x, b.z, 1.45, 1.0, 'thing'); }
    else if (b.kind === 'loomhouse') {       // open: only the posts and the low board wall at the back stand in the way
      k = () => { const q = newKit(); for (const sx of [-1, 1]) for (const sz of [-1, 1]) q.main.push(bx(b.trim, 0.2, b.h, 0.2, sx * (b.w / 2 - 0.3), b.h / 2, sz * (b.d / 2 - 0.3))); roofPart(q, b.roof, b.trim, b.trim, b.w / 2 + 0.3, b.d / 2 + 0.3, b.h, 1.6, 0.3); return q; };
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = toWorld(b.x, b.z, b.yaw, sx * (b.w / 2 - 0.3), sz * (b.d / 2 - 0.3)); addStaticCircle(p.x, p.z, 0.24, b.h); }
      const p = toWorld(b.x, b.z, b.yaw, 0, -b.d / 2 + 0.3); addStaticBox(p.x, p.z, b.w - 0.6, 0.3, b.yaw, 1.1);
    } else addStaticBox(b.x, b.z, b.w - 0.9, b.d - 0.9, b.yaw, stage.kitReady() ? 3 : b.h);
    dress(site, b.kind, b.x, y, b.z, b.yaw, b, k);
    if (b.sign) addSign(site, b, y);
    stage.addOccluder(b.kind === 'tower' || b.kind === 'well' ? { x: b.x, z: b.z, r: b.w / 2 + 1.1, s: 0.6 } : { x: b.x, z: b.z, hx: b.w / 2 - 0.8, hz: b.d / 2 - 0.8, ry: b.yaw, r: 1.7, s: b.kind === 'loomhouse' ? 0.4 : 0.6 });
  }
  // walls and fences, corner to corner
  const runs = (list, type, thick, make) => list.forEach((run, n) => { for (let i = 0; i < run.length - 1; i++) {
    const [ax, az] = run[i], [bx2, bz2] = run[i + 1], len = Math.hypot(bx2 - ax, bz2 - az), x = (ax + bx2) / 2, z = (az + bz2) / 2, yaw = Math.atan2(az - bz2, bx2 - ax);
    dress(site, type, x, heightAt(x, z), z, yaw, { len, i: n * 7 + i }, () => { const k = newKit(); k.main.push(make(len)); return k; });
    addStaticBox(x, z, len + 0.1, thick, yaw, type === 'fence' ? 0.85 : 0.9); stage.addOccluder({ x, z, hx: len / 2, hz: 0.1, ry: yaw, r: 0.8, s: 0.5 });
  } });
  runs(WALLS, 'drywall', 0.56, (l) => bx(STONE, l, 0.9, 0.5, 0, 0.42, 0));
  runs(FENCES, 'fence', 0.2, (l) => bx(WOOD, l, 0.12, 0.1, 0, 0.7, 0));
  // lamp posts, strings of lanterns from house to house, gates
  for (const [x, z, yaw] of POSTS) {
    dress(site, 'post', x, heightAt(x, z), z, yaw, { h: 3.7 }, () => lampPostKit('#ffd27a', 3.3));
    stage.addOccluder({ x, z, r: 0.9, s: 0.5 }); addStaticCircle(x, z, 0.22, 3.7, 'smooth');
  }
  STRINGS.forEach(([ax, az, ah, bx2, bz2, bh], i) => dress(site, 'garland', 0, gy + ah, 0, 0, { ax, az, bx: bx2, bz: bz2, i, dy: bh - ah }));
  for (const g of GATES) {
    dress(site, 'gate', g[0], heightAt(g[0], g[1]), g[1], g[2], {}, () => { const k = newKit(); for (const s of [-1, 1]) k.main.push(cy('#d9603f', 0.2, 0.26, 5.4, 7, s * 2.9, 2.2, 0)); k.main.push(bx('#d9603f', 7.4, 0.3, 0.4, 0, 4.9, 0)); return k; });
    const c = Math.cos(g[2]), s = Math.sin(g[2]);
    addStaticCircle(g[0] + 2.9 * c, g[1] - 2.9 * s, 0.38, 4.7); addStaticCircle(g[0] - 2.9 * c, g[1] + 2.9 * s, 0.38, 4.7);
  }
  // the things people left outside
  THINGS.forEach(([type, spot, turn, data], i) => {
    const b = typeof spot[0] === 'string' ? byId[spot[0]] : null, p = b ? toWorld(b.x, b.z, b.yaw, spot[1], spot[2]) : { x: spot[0], z: spot[1] }, x = p.x, z = p.z, yaw = turn + (b ? b.yaw : 0);
    if (!dress(site, type, x, heightAt(x, z), z, yaw, { i, ...data })) return;
    const q = SOLID[type];
    if (type === 'wash') for (const s of [-1, 1]) addStaticCircle(x + s * data.len / 2 * Math.cos(yaw), z - s * data.len / 2 * Math.sin(yaw), 0.14, 2.2, 'smooth');
    else if (Array.isArray(q)) { addStaticBox(x, z, q[0], q[1], yaw, TOPS[type], 'thing'); if (type !== 'garden') stage.addOccluder({ x, z, hx: q[0] / 2 - 0.2, hz: q[1] / 2 - 0.2, ry: yaw, r: 0.9, s: 0.5 }); }
    else if (q) { addStaticCircle(x, z, q, TOPS[type], 'thing'); stage.addOccluder({ x, z, r: q + 0.6, s: 0.5 }); }
  });
  // The Open Secret, Vik's restaurant outside the west gate (vik/)
  dress(site, 'vik', VIK.x, heightAt(VIK.x, VIK.z), VIK.z, VIK.yaw, {}); addSign(site, { ...VIK, kind: 'vik', sign: VIK.name }, heightAt(VIK.x, VIK.z));
  for (const [lx, lz, w, d, h, kind] of VIK_SOLIDS) { const [x, z] = vikAt(lx, lz); if (d === null) addStaticCircle(x, z, w, h, kind); else addStaticBox(x, z, w, d, VIK.yaw, h, kind); }
  stage.addClearing({ x: VIK.x, z: VIK.z, hx: VIK.w / 2 - 0.3, hz: VIK.d / 2 - 0.3, ry: VIK.yaw, r: 0.8 }); stage.addOccluder({ x: VIK.x, z: VIK.z, hx: VIK.w / 2 - 0.4, hz: VIK.d / 2 - 0.4, ry: VIK.yaw, r: 1.2, s: 0.35 });
  buildLibrary(site);
  raiseChapel({ put: (...a) => dress(site, ...a), wall: addStaticBox, top: addTop, stage });   // chapel/: the church outside the north gate
  finishSite(site);
  stage.finishVillage(V.x, V.z, V.radius);
  // flagstones on the lanes and squares, and no lawn through them
  const edge = (x, z) => laneInside(x, z) + (valueNoise2(x * 0.55, z * 0.55, 33) - 0.5) * 1.1;
  stage.pave({ heightAt, inside: edge, box: [-54, 246, 30, 356] });
  for (const g of V.greens) stage.addClearing({ x: g.x, z: g.z, r: g.r + 0.4 });
  for (const l of V.lanes) for (let i = 0; i < l.pts.length - 1; i++) {
    const a = l.pts[i], b = l.pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    stage.addClearing({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, hx: len / 2, hz: l.w - 0.9, ry: Math.atan2(a[1] - b[1], b[0] - a[0]), r: 1.2 });
  }
}
/** A place to stand near (x, z): the spot itself when nothing is in the way, else the nearest free one. A save can be older than the house on it. */
export function freeSpot(x, z, r = 0.5) {
  const o = { x, z, hit: false }; resolveCircle(x, z, r, o);
  if (!o.hit) return { x, z };
  for (let d = 0.8; d < 16; d += 0.8) for (let i = 0, n = 8 + Math.round(d * 3); i < n; i++) {
    const a = i / n * TAU, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d;
    if (slopeAt(px, pz) > 0.6 || heightAt(px, pz) < 0.3) continue;
    resolveCircle(px, pz, r, o); if (!o.hit) return { x: px, z: pz };
  }
  return { x, z };
}

// ---- the Hollow Crown ----
function buildTemple() {
  const T = TEMPLE, ty = heightAt(T.x, T.z), site = newKit();
  const S0 = '#c8c2d6', S1 = '#9a94b4', S2 = '#e0dcec', ACC = '#ffe9a8', VIO = '#c9b8ff';
  const rng = makeRng(6060);
  // pillar ring (half a step off the axes so the way in from the gate stays open)
  const tops = [];
  for (let i = 0; i < T.pillars; i++) {
    const a = (i + 0.5) / T.pillars * TAU, x = T.x + Math.sin(a) * T.pillarRingR, z = T.z + Math.cos(a) * T.pillarRingR;
    const h = [10.5, 6.2, 9, 3.6, 11, 7.4, 4.4, 10, 5.6, 8.6, 3.2, 9.6][i % 12], broken = h < 9;
    const k = newKit();
    k.main.push(bx(S1, 3.3, 1.6, 3.3, 0, 0, 0), bx(S2, 2.9, 0.4, 2.9, 0, 0.95, 0), cy(S0, 1.15, 1.28, h, 12, 0, 1.1 + h / 2, 0));
    for (let f = 0; f < 3; f++) k.main.push(cy(S2, 1.3, 1.3, 0.22, 12, 0, 1.4 + (h - 0.6) * (f / 2), 0));
    if (broken) k.main.push(cy(S1, 0.7, 1.15, 0.9, 12, 0.12, 1.1 + h + 0.4, 0, 0, 0, 0.3), cy(S1, 1.1, 1.1, 1.3, 12, 2.6, 0.6, 1.2, Math.PI / 2, 0, 0.6 + i));
    else { k.main.push(bx(S2, 3.0, 0.7, 3.0, 0, 1.1 + h + 0.35, 0)); tops.push([x, z, ty + 1.1 + h + 0.7, a]); }
    k.glow.push(cy(i % 2 ? ACC : VIO, 1.3, 1.31, 0.14, 12, 0, 1.1 + Math.min(h, 4) * 0.6, 0));
    place(site, k, x, heightAt(x, z), z, a);
    addStaticCircle(x, z, 1.75, 1.1); addStaticCircle(x, z, 1.25, 1.1 + h + (broken ? 0.4 : 0.7), 'smooth');
  }
  // surviving lintels between neighbouring whole pillars
  for (let i = 0; i < tops.length; i++) {
    const a = tops[i], b = tops[(i + 1) % tops.length], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (d > 22 || d < 2) continue;
    site.main.push(bx(S0, 1.6, 1.0, d * 0.55, lerp(a[0], b[0], 0.3), a[2] + 0.5, lerp(a[1], b[1], 0.3), 0, Math.atan2(b[0] - a[0], b[1] - a[1]), 0));
  }
  // broken outer wall on the plateau rim (open to the south gate and around the vault to the north)
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * TAU, da = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    if (da < 0.5 || da > Math.PI - 0.3 || rng() < 0.3) continue;
    const x = T.x + Math.sin(a) * 43.5, z = T.z + Math.cos(a) * 43.5, h = rng.range(1.2, 3.6);
    const k = newKit();
    k.main.push(bx(S1, 8.6, h + 2, 1.5, 0, h / 2 - 1, 0), bx(S2, 8.8, 0.3, 1.7, 0, h * 0.45, 0), bx(S0, rng.range(2, 4), rng.range(0.6, 1.4), 1.5, rng.range(-2.5, 2.5), h + 0.4, 0));
    place(site, k, x, heightAt(x, z), z, a);
    addStaticBox(x, z, 8.6, 1.6, a, h + 0.05);
  }
  // four braziers at the corners of the arena
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2, x = T.x + Math.sin(a) * (T.arenaR - 2.5), z = T.z + Math.cos(a) * (T.arenaR - 2.5);
    const k = newKit();
    k.main.push(cy(S1, 0.5, 0.75, 1.3, 8, 0, 0.5, 0), cy(S2, 0.95, 0.5, 0.5, 8, 0, 1.38, 0), cy('#3a3248', 0.8, 0.8, 0.08, 8, 0, 1.62, 0));
    k.fires.push([0, 1.6, 0, 1.5, '#ffe9a8']);
    k.lights.push([0, 2.2, 0, '#ffe9a8']);
    place(site, k, x, ty, z, a);
    addStaticCircle(x, z, 0.85, 1.65, 'smooth');
  }
  // gate towers, lintel and wing walls across the top of the causeway
  const gx = T.gate.x, gz = T.gate.z, gyy = heightAt(gx, gz);
  const gk = newKit();
  for (const s of [-1, 1]) {
    gk.main.push(bx(S1, 2.8, 15, 2.8, s * 5.1, 2.5, 0), bx(S2, 3.2, 0.5, 3.2, s * 5.1, 7.4, 0), bx(S2, 3.2, 0.5, 3.2, s * 5.1, 10.2, 0), co(S0, 2.3, 2.2, 4, s * 5.1, 11.3, 0, 0, Math.PI / 4, 0));
    gk.main.push(bx(S1, 9, 10, 1.6, s * 11, -1.0, -0.6), bx(S2, 9.2, 0.3, 1.8, s * 11, 4.1, -0.6), bx(S0, 2.6, 1.1, 1.6, s * 8.4, 4.75, -0.6), bx(S0, 1.8, 0.7, 1.6, s * 12.6, 4.55, -0.6));
    gk.lamp.push(sp(null, 0.35, s * 5.1, 6.2, 1.7, 1, 1.25, 1));
    gk.lights.push([s * 5.1, 6.2, 1.7, '#ffe9a8']);
  }
  gk.main.push(bx(S0, 10.4, 2.3, 2.4, 0, 7.9, 0), bx(S2, 11, 0.35, 2.7, 0, 9.2, 0));
  gk.glow.push(sp(ACC, 0.5, 0, 8.4, 1.25, 1, 1, 0.25, 0), bx(ACC, 0.12, 0.9, 0.06, -1.4, 8.4, 1.22), bx(ACC, 0.12, 0.9, 0.06, 1.4, 8.4, 1.22));
  place(site, gk, gx, gyy, gz, 0);
  for (const s of [-1, 1]) { addStaticBox(gx + s * 5.1, gz, 2.9, 2.9, 0, { y: gyy, h: 10.4 }, 'smooth'); addStaticBox(gx + s * 11, gz - 0.6, 9, 1.7, 0, { y: gyy, h: 4.25 }); }
  // causeway: paving slabs that follow the ramp, lantern stones on both sides
  const cw = T.causeway, len = Math.abs(cw.z0 - cw.z1);
  for (let t = 1.2; t < len + 4; t += 2.75) {
    const z = cw.z0 - t;
    for (const sx of [-1.75, 1.75]) {
      if (rng() < 0.08) continue;
      const x = cw.x0 + sx + rng.range(-0.08, 0.08), h0 = heightAt(x, z + 1.2), h1 = heightAt(x, z - 1.2);
      site.ground.push(bx(rng() < 0.5 ? '#d6d0e2' : '#c4bdd4', 3.3, 0.08, 2.6, x, (h0 + h1) / 2 + 0.03, z, Math.atan2(h1 - h0, 2.4), rng.range(-0.02, 0.02), 0));
    }
  }
  for (let t = 6; t < len - 4; t += 17) {
    const z = cw.z0 - t;
    for (const s of [-1, 1]) {
      const x = cw.x0 + s * 5.6, y = heightAt(x, z), k = newKit();
      k.main.push(bx(S1, 0.9, 2.2, 0.9, 0, 0.5, 0), bx(S2, 1.1, 0.2, 1.1, 0, 1.65, 0), co(S0, 0.8, 0.7, 4, 0, 2.75, 0, 0, Math.PI / 4, 0));
      for (const c of [-1, 1]) k.main.push(bx(S1, 0.14, 0.7, 0.14, c * 0.36, 2.05, 0.36), bx(S1, 0.14, 0.7, 0.14, c * 0.36, 2.05, -0.36));
      k.lamp.push(bx(null, 0.6, 0.6, 0.6, 0, 2.05, 0));
      k.lights.push([0, 2.05, 0, '#ffe9a8']);
      place(site, k, x, y, z, 0);
      addStaticCircle(x, z, 0.6, 1.75);
    }
  }
  finishSite(site, 0.06);

  // the cracked star-map floor of the arena
  const tex = canvasTexture(1024, 1024, (ctx, w) => {
    const c = w / 2, rr = makeRng(303);
    ctx.fillStyle = '#cfc8dc'; ctx.fillRect(0, 0, w, w);
    for (let ring = 0; ring < 8; ring++) {
      const r0 = 40 + ring * 60, r1 = r0 + 56, n = 8 + ring * 6;
      for (let i = 0; i < n; i++) {
        const a0 = (i + (ring % 2) * 0.5) / n * TAU, a1 = a0 + TAU / n - 0.016, v = rr();
        ctx.fillStyle = v < 0.35 ? '#c2bad2' : v < 0.7 ? '#dcd6e8' : v < 0.93 ? '#d0c8de' : '#b8aed0';
        ctx.beginPath(); ctx.arc(c, c, r1, a0, a1); ctx.arc(c, c, r0, a1, a0, true); ctx.closePath(); ctx.fill();
      }
    }
    // star map: rings, spokes and a many-pointed star
    ctx.strokeStyle = '#7a6fc0'; ctx.lineWidth = 5;
    for (const r of [150, 300, 440]) { ctx.beginPath(); ctx.arc(c, c, r, 0, TAU); ctx.stroke(); }
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(c + Math.cos(a) * 150, c + Math.sin(a) * 150); ctx.lineTo(c + Math.cos(a) * 440, c + Math.sin(a) * 440); ctx.stroke(); }
    ctx.fillStyle = '#f2e2a8'; ctx.beginPath();
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? 52 : 138; ctx.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); }
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#b08a2e'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#7a6fc0';
    for (let i = 0; i < 40; i++) { const a = rr() * TAU, r = 170 + rr() * 260; ctx.beginPath(); ctx.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, 3 + rr() * 5, 0, TAU); ctx.fill(); }
    // cracks
    ctx.strokeStyle = '#4a4268'; ctx.lineCap = 'round';
    for (let k = 0; k < 9; k++) {
      let a = rr() * TAU, r = 30 + rr() * 80, x = c + Math.cos(a) * r, y = c + Math.sin(a) * r;
      ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y);
      for (let s = 0; s < 12; s++) { a += rr.range(-0.6, 0.6); const st = 22 + rr() * 30; x += Math.cos(a) * st; y += Math.sin(a) * st; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    const g = ctx.createRadialGradient(c, c, w * 0.44, c, c, w * 0.5);
    g.addColorStop(0, 'rgba(200,194,214,0)'); g.addColorStop(1, 'rgba(200,194,214,1)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, w);
  });
  const fm = toonMat('#ffffff', { map: tex, ramp: 'terrain', rim: 0 });
  fm.polygonOffset = true; fm.polygonOffsetFactor = -2; fm.polygonOffsetUnits = -4;
  const fg = new THREE.CircleGeometry(T.arenaR + 1.5, 48);
  fg.rotateX(-Math.PI / 2);
  const floor = new THREE.Mesh(fg, fm);
  floor.position.set(T.x, ty + 0.04, T.z);
  floor.receiveShadow = true; floor.userData.noOutline = true;
  floor.matrixAutoUpdate = false; floor.updateMatrix();
  islandScenery.add(floor);

  // floating ruins: the broken crown ring turning slowly overhead, and two belts of drifting rubble
  const ring = new THREE.Group(), R = 21;
  const rp = [], rg = [];
  for (let i = 0; i < 11; i++) {
    if (i === 3 || i === 7 || i === 8) continue;
    const a = i / 11 * TAU, lift = (i % 3) * 0.9;
    rp.push(part(mergeGeometries([bx(S0, 9.6, 2.2, 2.6, 0, 0, 0), bx(S2, 9.9, 0.4, 2.9, 0, 1.2, 0), bx(S1, 2.2, 3.4, 2.2, -2.2, 0.3, 0, 0, 0, 0.1), co(S2, 1.2, 2.6, 4, 2.6, 2.6, 0, 0, Math.PI / 4, 0)]), null,
      { x: Math.sin(a) * R, y: lift, z: Math.cos(a) * R, ry: a + Math.PI / 2 }));
    rg.push(part(bx(i % 2 ? ACC : VIO, 7.5, 0.25, 0.1, 0, -0.2, 1.36), null, { x: Math.sin(a) * R * 0.94, y: lift, z: Math.cos(a) * R * 0.94, ry: a + Math.PI / 2 }));
  }
  const ringMesh = meshOf(mergeGeometries(rp), VC_T, false);
  addOutline(ringMesh, 0.07);
  ring.add(ringMesh, new THREE.Mesh(mergeGeometries(rg), glowVC));
  ring.position.set(T.x, ty + 27, T.z);
  ring.rotation.set(0.16, 0, 0.1);
  islandScenery.add(ring);
  animated.push({ kind: 'spin', obj: ring, a: 0.035, b: ty + 27 });
  for (let b = 0; b < 2; b++) {
    const belt = new THREE.Group(), parts = [];
    for (let i = 0; i < 13; i++) {
      const a = rng() * TAU, r = rng.range(46, 78), s = rng.range(0.9, 3.2);
      const ry = rng.range(6, 30);
      parts.push(rock(50 + i + b * 20, i % 3 ? S1 : S0, '#b8b07a', s, Math.sin(a) * r, ry, Math.cos(a) * r, 1, rng.range(0.7, 1.3), 1, rng() * 3, 1));
      if (i % 4 === 0) parts.push(co(S1, s * 0.8, s * 1.6, 5, Math.sin(a) * r, ry - s * 1.2, Math.cos(a) * r, Math.PI, 0, 0));
    }
    const m = meshOf(mergeGeometries(parts), VC_T, false);
    addOutline(m, 0.07);
    belt.add(m);
    belt.position.set(T.x, ty + 4 + b * 9, T.z);
    islandScenery.add(belt);
    animated.push({ kind: 'spin', obj: belt, a: b ? -0.012 : 0.017, b: ty + 4 + b * 9 });
  }
}

// ---- scenic structures (data STRUCTURES) ----
function buildWindmill(s) {
  const y = heightAt(s.x, s.z), site = newKit(), k = newKit();
  k.main.push(cy(STONE, 3.3, 3.8, 2.6, 8, 0, 0.5, 0), cy(CREAM, 2.3, 3.1, 8.2, 8, 0, 5.6, 0), cy(WOOD_D, 3.0, 3.05, 0.22, 8, 0, 3.4, 0),
    cy(WOOD, 3.35, 3.35, 0.18, 8, 0, 6.0, 0), tor(WOOD_D, 3.3, 0.06, 0, 6.9, 0, Math.PI / 2, 0, 0, 4, 8), cy(WOOD_D, 2.5, 2.5, 0.3, 8, 0, 9.75, 0),
    co('#4f7f9c', 2.95, 2.7, 8, 0, 11.2, 0), sp(GOLD, 0.2, 0, 12.7, 0, 1, 1.4, 1, 0), cy(WOOD_D, 0.28, 0.28, 1.9, 6, 0, 8.7, 2.9, Math.PI / 2, 0, 0));
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.39; k.main.push(bx(WOOD_D, 0.1, 0.9, 0.1, Math.sin(a) * 3.3, 6.45, Math.cos(a) * 3.3)); }
  k.main.push(bx(darken(WOOD, 0.25), 1.3, 2.2, 0.2, 0, 2.6, 3.18), bx(WOOD_D, 1.6, 2.4, 0.14, 0, 2.65, 3.15), bx(STONE, 2.0, 0.5, 1.1, 0, 1.55, 3.7));
  for (let i = 0; i < 3; i++) { const a = 1.6 + i * 1.7, r = 3.05 - (2.9 + i * 2.1 - 1.5) * 0.098; windowPart(k, WOOD_D, Math.sin(a) * r, 3.4 + i * 2.1, Math.cos(a) * r, a, 0.75, 1.0, null); }
  k.lamp.push(sp(null, 0.22, -1.3, 3.3, 3.25, 1, 1.25, 1));
  k.lights.push([-1.3, 3.3, 3.25]);
  place(site, k, s.x, y, s.z, s.yaw);
  finishSite(site);
  addStaticCircle(s.x, s.z, 3.6, 1.8); addStaticCircle(s.x, s.z, 2.75, 9.9);
  // sails: four lattice arms with cloth, turning with the wind
  const arm = mergeGeometries([bx(WOOD_D, 0.22, 6.6, 0.16, 0, 3.7, 0), bx(CREAM, 1.5, 5.0, 0.05, 0.86, 4.1, 0.02), bx(WOOD_D, 1.6, 0.08, 0.1, 0.86, 1.65, 0), bx(WOOD_D, 1.6, 0.08, 0.1, 0.86, 3.3, 0),
    bx(WOOD_D, 1.6, 0.08, 0.1, 0.86, 4.95, 0), bx(WOOD_D, 1.6, 0.08, 0.1, 0.86, 6.55, 0), bx(WOOD_D, 0.08, 5.0, 0.1, 1.62, 4.1, 0)]);
  const blades = [];
  for (let i = 0; i < 4; i++) blades.push(part(arm, null, { rz: i * Math.PI / 2 }));
  blades.push(cy(WOOD, 0.45, 0.45, 0.4, 8, 0, 0, 0.05, Math.PI / 2, 0, 0), sp(GOLD, 0.2, 0, 0, 0.3, 1, 1, 1, 0));
  const hub = new THREE.Group(), sails = meshOf(mergeGeometries(blades), VC);
  addOutline(sails, 0.05);
  hub.add(sails);
  const p = toWorld(s.x, s.z, s.yaw, 0, 3.85);
  hub.position.set(p.x, y + 8.7, p.z);
  hub.rotation.set(0, s.yaw, 0);
  islandScenery.add(hub);
  animated.push({ kind: 'sails', obj: hub, a: 0.45, b: 0 });
}

function buildWorkshop(s) {
  const y = heightAt(s.x, s.z), site = newKit(), k = newKit(), COP = '#58b89a', BRASS = '#d8b060';
  k.main.push(cy(STONE, 3.6, 3.95, 1.9, 10, 0, 0.15, 0), cy('#e6d8c8', 3.3, 3.5, 3.4, 10, 0, 2.7, 0), cy(WOOD_D, 3.6, 3.6, 0.26, 10, 0, 4.4, 0),
    sp(COP, 3.75, 0, 4.4, 0, 1, 0.62, 1, 2), cy(BRASS, 0.5, 0.8, 0.5, 8, 0, 6.8, 0));
  k.main.push(bx(darken(WOOD, 0.25), 1.3, 2.2, 0.2, 0, 2.1, 3.42), bx(WOOD_D, 1.6, 2.4, 0.14, 0, 2.15, 3.38), bx(STONE, 2.0, 0.5, 1.1, 0, 0.85, 3.9));
  windowPart(k, WOOD_D, Math.sin(1.1) * 3.4, 2.9, Math.cos(1.1) * 3.4, 1.1, 0.9, 1.0, null);
  windowPart(k, WOOD_D, Math.sin(-2.2) * 3.4, 2.9, Math.cos(-2.2) * 3.4, -2.2, 0.9, 1.0, null);
  // a big cog on the wall, pipes, and the storm mast with its coil and orb
  const ga = -0.95, gx = Math.sin(ga) * 3.55, gz = Math.cos(ga) * 3.55;
  k.main.push(tor(BRASS, 1.05, 0.17, gx, 3.0, gz, 0, ga, 0, 5, 10), cy(BRASS, 0.3, 0.3, 0.3, 8, gx, 3.0, gz, Math.PI / 2, 0, -ga));
  for (let i = 0; i < 4; i++) k.main.push(bx(BRASS, 0.14, 2.0, 0.12, gx, 3.0, gz, 0, ga, i * Math.PI / 4));
  k.main.push(cy('#8a8a9a', 0.22, 0.22, 2.6, 6, 1.7, 6.3, -1.3), cy('#8a8a9a', 0.3, 0.3, 0.2, 6, 1.7, 7.6, -1.3), cy('#8a8a9a', 0.16, 0.16, 1.8, 6, 2.3, 5.7, -0.4));
  k.main.push(cy(WOOD_D, 0.1, 0.15, 4.4, 5, -0.7, 8.6, -0.5));
  for (let i = 0; i < 4; i++) k.main.push(tor(BRASS, 0.55 - i * 0.09, 0.05, -0.7, 9.0 + i * 0.42, -0.5, Math.PI / 2, 0, 0, 4, 10));
  k.lamp.push(sp(null, 0.36, -0.7, 11.1, -0.5));
  k.lights.push([-0.7, 11.1, -0.5, '#c18bff']);
  // workbench under a striped awning
  k.main.push(bx(WOOD, 2.8, 0.12, 1.1, 5.0, 1.05, 0.4), bx(WOOD_D, 0.12, 1.0, 0.12, 3.8, 0.5, 0.0), bx(WOOD_D, 0.12, 1.0, 0.12, 6.2, 0.5, 0.0), bx(WOOD_D, 0.12, 1.0, 0.12, 3.8, 0.5, 0.8), bx(WOOD_D, 0.12, 1.0, 0.12, 6.2, 0.5, 0.8),
    bx(BRASS, 0.5, 0.3, 0.4, 4.6, 1.26, 0.4), tor(BRASS, 0.22, 0.05, 5.6, 1.14, 0.4, Math.PI / 2, 0, 0, 4, 8), cy(WOOD_D, 0.08, 0.1, 3.0, 5, 3.7, 1.5, 1.3), cy(WOOD_D, 0.08, 0.1, 3.0, 5, 6.4, 1.5, 1.3));
  for (let i = 0; i < 5; i++) k.main.push(bx(i % 2 ? '#6f5fd0' : CREAM, 0.6, 0.08, 2.4, 3.8 + i * 0.6, 2.9, 0.4, 0.18, 0, 0));
  k.main.push(bx(WOOD, 0.8, 0.7, 0.8, -4.3, 0.35, 1.6, 0, 0.5, 0), cy(WOOD, 0.4, 0.36, 0.9, 8, -4.6, 0.45, 0.3));
  place(site, k, s.x, y, s.z, s.yaw);
  finishSite(site);
  addStaticCircle(s.x, s.z, 3.95, 1.1); addStaticCircle(s.x, s.z, 3.55, { h: 4.45, dome: 2.3 });
  const p = toWorld(s.x, s.z, s.yaw, 5.0, 0.4);
  addStaticBox(p.x, p.z, 2.9, 1.3, s.yaw, 1.11, 'thing');
}

function buildBoardwalk(s) {
  const site = newKit(), rng = makeRng(808), c = Math.cos(s.yaw), sn = Math.sin(s.yaw);
  for (let i = 0; i < 40; i++) {
    if (rng() < 0.07) continue;
    const lx = -12.1 + i * 0.62, lz = Math.sin(i * 0.35) * 0.25, x = s.x + lx * c + lz * sn, z = s.z - lx * sn + lz * c;
    site.ground.push(bx(rng() < 0.5 ? '#9a7450' : '#86623e', 0.54, 0.07, rng.range(2.4, 2.8), x, heightAt(x, z) + 0.05, z, 0, s.yaw + rng.range(-0.06, 0.06), 0));
  }
  for (let i = 0; i <= 6; i++) for (const side of [-1, 1]) {
    const lx = -12 + i * 4, lz = side * 1.55, x = s.x + lx * c + lz * sn, z = s.z - lx * sn + lz * c, y = heightAt(x, z), k = newKit();
    k.main.push(cy(WOOD_D, 0.1, 0.13, 1.7, 5, 0, 0.55, 0), cy(ROPE, 0.13, 0.13, 0.1, 5, 0, 1.2, 0));
    if (i < 6) k.main.push(bx(ROPE, 4.0, 0.035, 0.035, 2, 1.08, 0), bx(ROPE, 4.0, 0.035, 0.035, 2, 0.7, 0));
    if ((i === 1 || i === 5) && side > 0) {
      k.main.push(cy(WOOD_D, 0.07, 0.09, 1.9, 5, 0, 2.2, 0), bx(WOOD_D, 0.6, 0.07, 0.07, 0.25, 3.1, 0));
      k.lamp.push(sp(null, 0.2, 0.5, 2.8, 0, 1, 1.25, 1));
      k.lights.push([0.5, 2.8, 0, '#7af7e0']);
    }
    place(site, k, x, y, z, s.yaw);
  }
  finishSite(site, 0.035);
}

function buildForgeRuin(s) {
  const y = heightAt(s.x, s.z), site = newKit(), k = newKit(), D = '#52323e', M = '#6a4a52', L = '#8a626a';
  k.main.push(cy(M, 1.7, 2.3, 9.4, 8, 0, 4.2, -4.3, 0.06, 0, 0.05), cy(L, 1.95, 1.95, 0.3, 8, 0.08, 6.0, -4.15), cy(L, 2.25, 2.25, 0.3, 8, 0, 2.6, -4.3),
    cy(D, 1.15, 1.7, 1.1, 8, 0.3, 9.3, -4.0, 0.1, 0, 0.32), bx(D, 6.6, 3.4, 3.6, 0, 1.3, -3.4), bx(L, 6.9, 0.35, 3.9, 0, 3.1, -3.4),
    bx('#1a1016', 2.6, 1.9, 0.3, 0, 1.15, -1.72), bx(L, 3.2, 0.4, 0.5, 0, 2.3, -1.6), bx(L, 0.4, 2.2, 0.5, -1.5, 1.1, -1.6), bx(L, 0.4, 2.2, 0.5, 1.5, 1.1, -1.6));
  k.main.push(bx(M, 1.2, 3.2, 3.4, -4.6, 0.9, -2.2, 0, 0.12, 0), bx(M, 1.2, 1.7, 2.6, 4.7, 0.4, -2.6, 0, -0.1, 0), rock(61, D, L, 0.9, 4.4, 0.4, 0.4, 1.2, 0.8, 1, 0.4, 1), rock(62, M, L, 0.6, -5.2, 0.3, 1.2, 1, 0.8, 1.3, 1, 0));
  k.main.push(bx('#3a2a30', 1.9, 0.5, 1.0, -3.3, 1.05, 2.4), bx('#3a2a30', 1.0, 0.9, 0.8, -3.3, 0.4, 2.4), co('#3a2a30', 0.3, 1.1, 6, -4.6, 1.08, 2.4, 0, 0, Math.PI / 2));
  for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) k.main.push(bx(i % 2 ? D : M, 0.4, 0.3, 0.85, sd * 0.52, 0.08, -1.2 + i * 0.95, 0, sd * 0.05, 0));
  k.ground.push(bx('#2a1a20', 0.7, 0.06, 6.0, 0, 0.03, 1.25));
  k.glow.push(bx('#c85a1a', 2.2, 1.4, 0.1, 0, 1.05, -1.55), bx('#ff8a3a', 0.5, 0.05, 5.8, 0, 0.09, 1.3), bx('#ffe07a', 0.2, 0.06, 5.6, 0, 0.1, 1.3), disc('#ff8a3a', 0.9, 8, 0, 0.09, 4.5));
  k.fires.push([0, 0.5, -1.6, 1.9, '#ff7a3a'], [0.3, 9.6, -4.0, 1.2, '#ff9a4a']);
  k.lights.push([0, 1.3, -1.0, '#ff8a3a'], [0, 0.4, 4.5, '#ff8a3a']);
  place(site, k, s.x, y, s.z, s.yaw);
  finishSite(site, 0.06);
  let p = toWorld(s.x, s.z, s.yaw, 0, -4.3); addStaticCircle(p.x, p.z, 2.5, { y, h: 2.75 }); addStaticCircle(p.x, p.z, 1.9, { y, h: 9.2 });
  p = toWorld(s.x, s.z, s.yaw, 0, -3.4); addStaticBox(p.x, p.z, 6.7, 3.7, s.yaw, { y, h: 3.27 });
  p = toWorld(s.x, s.z, s.yaw, -3.3, 2.4); addStaticCircle(p.x, p.z, 1.1, { y, h: 1.3 });
  p = toWorld(s.x, s.z, s.yaw, -4.6, -2.2); addStaticCircle(p.x, p.z, 1.6, { y, h: 2.5 });
  p = toWorld(s.x, s.z, s.yaw, 4.7, -2.6); addStaticCircle(p.x, p.z, 1.4, { y, h: 1.25 });
}

function buildTent(s) {
  const y = heightAt(s.x, s.z), site = newKit(), k = newKit(), CAN = '#efe4c8';
  k.main.push(gable(CAN, 4.6, 3.8, 2.6, 0, -0.05, 0, Math.PI / 2), gable('#3a3248', 0.12, 2.3, 1.75, 0, -0.05, 2.28, Math.PI / 2), bx(WOOD_D, 0.1, 0.1, 5.2, 0, 2.58, 0));
  for (const sd of [-1, 1]) {
    k.main.push(cy(WOOD_D, 0.06, 0.07, 3.4, 5, sd * 0.95, 1.3, 2.36, 0, 0, sd * 0.63), bx('#3fb8b0', 0.07, 0.07, 4.62, sd * 0.98, 1.32, 0, 0, 0, sd * -0.94), bx('#d9603f', 0.07, 0.07, 4.62, sd * 1.5, 0.6, 0, 0, 0, sd * -0.94));
  }
  k.main.push(bx('#d9603f', 1.0, 1.7, 0.05, -1.05, 0.85, 2.34, 0, 0, 0.42), cy('#d0609a', 0.24, 0.24, 1.3, 8, 2.4, 0.24, 1.0, Math.PI / 2, 0, 0.3), bx(WOOD, 0.8, 0.7, 0.8, -2.6, 0.35, 0.6, 0, 0.3, 0), bx(WOOD_D, 0.6, 0.5, 0.6, -2.55, 0.95, 0.6, 0, 0.9, 0));
  // kettle on a tripod over the fire
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; k.main.push(cy(WOOD_D, 0.04, 0.05, 2.0, 4, Math.sin(a) * 0.45, 0.85, 4.0 + Math.cos(a) * 0.45, -Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45)); }
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.main.push(sp(STONE_D, 0.17, Math.sin(a) * 0.6, 0.08, 4.0 + Math.cos(a) * 0.6, 1, 0.7, 1, 0)); }
  k.main.push(sp('#3a3a48', 0.3, 0, 0.95, 4.0, 1, 0.85, 1), co('#3a3a48', 0.08, 0.34, 5, 0.34, 1.02, 4.0, 0, 0, -1.1), tor('#3a3a48', 0.2, 0.025, 0, 1.2, 4.0, 0, 0, 0, 4, 8));
  k.fires.push([0, 0.1, 4.0, 0.8, '#ff8a3a']);
  k.lights.push([0, 0.6, 4.0, '#ff8a3a']);
  k.main.push(cy(WOOD_D, 0.07, 0.09, 2.6, 5, 2.4, 1.2, 3.0), bx(WOOD_D, 0.6, 0.07, 0.07, 2.65, 2.4, 3.0));
  k.lamp.push(sp(null, 0.2, 2.9, 2.1, 3.0, 1, 1.25, 1));
  k.lights.push([2.9, 2.1, 3.0]);
  place(site, k, s.x, y, s.z, s.yaw);
  finishSite(site, 0.04);
  addStaticBox(s.x, s.z, 3.4, 4.4, s.yaw, { y, h: 0.6, ridge: 'z', rise: 1.95 });
  const p = toWorld(s.x, s.z, s.yaw, 0, 4.0);
  addStaticCircle(p.x, p.z, 0.6, 0.3, 'thing');
}

function buildPeddlerStall(s) {
  const y = heightAt(s.x, s.z), site = newKit(), k = stallKit('#ff8a3a', '#c9a06a', WOOD_D, 5.2, 3.4, 2.9, true);
  for (let i = 0; i < 7; i++) k.main.push(bx(['#c18bff', '#7fd8ff', '#ffd84a', '#7be06a', '#ff8fb0'][i % 5], 0.36, 0.5, 0.03, -2.4 + i * 0.8, 2.45, 2.25, 0, 0, Math.PI / 4));
  k.main.push(bx(WOOD, 1.0, 0.9, 1.0, -3.5, 0.45, 0.6, 0, 0.3, 0), cy(WOOD, 0.42, 0.38, 0.95, 8, -3.4, 0.47, -0.7), bx('#c18bff', 1.6, 0.06, 2.2, 3.9, 0.04, 0.8), sp('#ffd84a', 0.2, 3.6, 0.2, 0.5, 1, 0.8, 1, 0), sp('#7fd8ff', 0.16, 4.2, 0.17, 1.1, 1, 0.8, 1, 0));
  place(site, k, s.x, y, s.z, s.yaw);
  const p = toWorld(s.x, s.z, s.yaw, -4.6, 3.2);
  if (keepClear(p.x, p.z, 1.2)) addSign(site, "Gen's Emporium", p.x, p.z, s.yaw + 0.3, 2.7);
  finishSite(site, 0.04);
  addStaticBox(s.x, s.z, 5.2, 2.9, s.yaw, 1.0, 'thing');
}

function buildLighthouse(s) {
  const y = heightAt(s.x, s.z), site = newKit(), k = newKit();
  k.main.push(cy(STONE, 3.6, 4.1, 2.6, 10, 0, 0.3, 0));
  for (let i = 0; i < 5; i++) { const rb = 3.2 - i * 0.2; k.main.push(cy(i % 2 ? '#ff7a6a' : '#fff6e6', rb - 0.2, rb, 3.62, 10, 0, 1.6 + 1.8 + i * 3.6, 0)); }
  k.main.push(cy(WOOD_D, 3.0, 2.6, 0.3, 10, 0, 19.75, 0), tor(WOOD_D, 2.9, 0.06, 0, 20.8, 0, Math.PI / 2, 0, 0, 4, 12), co('#d9603f', 2.3, 1.9, 8, 0, 23.75, 0), sp(GOLD, 0.2, 0, 24.9, 0, 1, 1.4, 1, 0),
    cy(WOOD_D, 1.75, 1.75, 0.2, 8, 0, 22.8, 0), cy(WOOD_D, 1.75, 1.75, 0.2, 8, 0, 19.95, 0));
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.main.push(bx(WOOD_D, 0.1, 1.0, 0.1, Math.sin(a) * 2.9, 20.35, Math.cos(a) * 2.9), bx(WOOD_D, 0.12, 2.8, 0.12, Math.sin(a) * 1.62, 21.4, Math.cos(a) * 1.62)); }
  k.lamp.push(cy(null, 1.5, 1.5, 2.7, 8, 0, 21.4, 0));
  k.lights.push([0, 21.4, 0, '#fff3c0'], [0, 21.4, 1.2, '#fff3c0']);
  k.main.push(bx(darken(WOOD, 0.25), 1.3, 2.2, 0.2, 0, 2.7, 3.25), bx(WOOD_D, 1.6, 2.4, 0.14, 0, 2.75, 3.2), bx(STONE, 2.0, 0.5, 1.1, 0, 1.45, 3.9));
  for (let i = 0; i < 4; i++) { const a = 1.3 + i * 1.5, r = 3.2 - (5 + i * 3.6 - 1.6) * 0.0556 + 0.02; windowPart(k, WOOD_D, Math.sin(a) * r, 5 + i * 3.6, Math.cos(a) * r, a, 0.7, 1.0, null); }
  place(site, k, s.x, y, s.z, s.yaw);
  finishSite(site, 0.06);
  addStaticCircle(s.x, s.z, 3.9, 1.6); addStaticCircle(s.x, s.z, 3.1, { h: 19.9 }, 'smooth');
  // the turning beam (two soft cones), brightest at night
  const cg = new THREE.ConeGeometry(5.5, 70, 12, 1, true);
  cg.translate(0, -35, 0); cg.rotateZ(-Math.PI / 2);
  const beamMat = glowMat('#fff3c0', { opacity: 0.1, unique: true });
  const beam = new THREE.Group(), b1 = new THREE.Mesh(cg, beamMat), b2 = new THREE.Mesh(cg, beamMat);
  b2.rotation.y = Math.PI;
  beam.add(b1, b2);
  beam.position.set(s.x, y + 21.4, s.z);
  islandScenery.add(beam);
  animated.push({ kind: 'beam', obj: beam, a: 0.35, b: beamMat });
}

function buildJetty(s) {
  // a pier from the shore out over the water along the structure's yaw; the deck stays just above the sea
  const site = newKit(), sn = Math.sin(s.yaw), c = Math.cos(s.yaw), rng = makeRng(404), DECK = 0.8, LEN = 24;
  let endY = DECK;
  for (let t = 0.6; t < LEN; t += 0.6) {
    const x = s.x + sn * t, z = s.z + c * t, gh = heightAt(x, z);
    const yy = Math.max(gh + 0.05, DECK);
    endY = yy;
    if (rng() < 0.05 && t > 6) continue;
    site.ground.push(bx(rng() < 0.5 ? '#9a7450' : '#86623e', rng.range(2.3, 2.6), 0.09, 0.53, x, yy, z, 0, s.yaw + rng.range(-0.04, 0.04), 0));
  }
  for (let t = 3.5; t <= LEN; t += 3.4) for (const side of [-1, 1]) {
    const x = s.x + sn * t + c * side * 1.25, z = s.z + c * t - sn * side * 1.25, gh = heightAt(x, z);
    if (gh > DECK - 0.2) continue;
    const top = DECK + 0.75, h = top - gh + 0.6;
    site.main.push(cy(WOOD_D, 0.12, 0.14, h, 6, x, top - h / 2, z), cy(ROPE, 0.15, 0.15, 0.1, 6, x, DECK + 0.5, z));
    addStaticCircle(x, z, 0.2, { y: 0, h: top });
  }
  addTop(s.x + sn * LEN / 2, s.z + c * LEN / 2, 2.5, LEN, s.yaw, { y: 0, lo: DECK - 0.15, h: DECK + 0.05 });   // the deck carries feet, and one can swim under it
  const k = newKit();
  k.main.push(cy(WOOD_D, 0.08, 0.1, 2.7, 5, 1.2, 1.3, 0), bx(WOOD_D, 0.6, 0.07, 0.07, 0.95, 2.55, 0), bx(WOOD, 0.7, 0.5, 0.6, -0.9, 0.3, -0.6, 0, 0.3, 0), cy(WOOD, 0.3, 0.27, 0.6, 7, -0.95, 0.35, -1.6));
  k.lamp.push(sp(null, 0.2, 0.7, 2.25, 0, 1, 1.25, 1));
  k.lights.push([0.7, 2.25, 0]);
  place(site, k, s.x + sn * (LEN - 0.8), endY, s.z + c * (LEN - 0.8), s.yaw);
  // a small moored rowboat
  const bk = newKit();
  bk.main.push(sp('#d9603f', 1.0, 0, 0.12, 0, 0.6, 0.42, 1.7, 1), sp(CREAM, 0.86, 0, 0.3, 0, 0.56, 0.2, 1.62, 1), bx(WOOD, 1.0, 0.07, 0.3, 0, 0.36, 0.2), bx(WOOD, 0.9, 0.07, 0.3, 0, 0.36, -0.7));
  place(site, bk, s.x + sn * (LEN - 6) + c * 2.4, 0, s.z + c * (LEN - 6) - sn * 2.4, s.yaw + 0.25);
  finishSite(site, 0.035);
}

function buildRuinArch(s) {
  const y = heightAt(s.x, s.z), site = newKit(), k = newKit(), S0 = '#c8c2d6', S1 = '#9a94b4', S2 = '#e0dcec';
  for (const sd of [-1, 1]) {
    k.main.push(bx(S1, 1.7, 1.6, 1.7, sd * 2.4, 0, 0), bx(S2, 1.5, 0.3, 1.5, sd * 2.4, 0.9, 0), cy(S0, 0.6, 0.66, sd < 0 ? 4.6 : 3.2, 10, sd * 2.4, 1.05 + (sd < 0 ? 2.3 : 1.6), 0),
      cy(S2, 0.72, 0.72, 0.18, 10, sd * 2.4, 1.5, 0));
  }
  k.main.push(bx(S2, 1.5, 0.4, 1.5, -2.4, 5.85, 0), tor(S0, 2.4, 0.5, 0, 6.0, 0, 0, 0, 0.95, 5, 9, 2.15), cy(S1, 0.55, 0.62, 0.8, 10, 2.5, 4.55, 0, 0, 0, -0.3),
    cy(S1, 0.6, 0.6, 1.0, 10, 3.6, 0.45, 1.4, Math.PI / 2, 0, 0.7), rock(71, S1, '#b8b07a', 0.6, 1.2, 0.25, -1.5, 1.2, 0.7, 1, 0.5, 0), sp('#8fdc5a', 0.4, -2.6, 0.95, 0.5, 1, 0.4, 1, 0));
  k.glow.push(cy('#ffe9a8', 0.625, 0.635, 0.08, 10, -2.4, 3.2, 0), cy('#c9b8ff', 0.625, 0.64, 0.08, 10, 2.4, 2.4, 0));
  place(site, k, s.x, y, s.z, s.yaw);
  finishSite(site, 0.055);
  let p = toWorld(s.x, s.z, s.yaw, -2.4, 0); addStaticCircle(p.x, p.z, 0.95, { y, h: 1.05 }); addStaticCircle(p.x, p.z, 0.66, { y, h: 6.05 });
  p = toWorld(s.x, s.z, s.yaw, 2.4, 0); addStaticCircle(p.x, p.z, 0.95, { y, h: 1.05 }); addStaticCircle(p.x, p.z, 0.66, { y, h: 4.3 });
}

function buildStructures() {
  const B = { windmill: buildWindmill, workshop: buildWorkshop, boardwalk: buildBoardwalk, forgeRuin: buildForgeRuin, tent: buildTent, stall: buildPeddlerStall, lighthouse: buildLighthouse, jetty: buildJetty, ruinArch: buildRuinArch };
  for (const s of STRUCTURES) {
    const fn = B[s.kind];
    if (!fn) continue;
    try { fn(Object.assign({ yaw: 0 }, s)); } catch (err) { console.error('[world] structure ' + s.id + ' failed:', err); }
  }
}

// ---- camp dressing: a campfire and a few themed props per CAMPS entry (never blocking) ----
const CAMP_PROPS = {
  leanTo(k, c) {
    k.main.push(bx(c.cloth, 3.0, 0.08, 2.7, 0, 1.2, 0, 0.6, 0, 0), bx(c.patch, 0.8, 0.09, 0.7, 0.6, 1.25, 0.1, 0.6, 0, 0), bx(c.patch, 0.5, 0.09, 0.5, -0.8, 1.0, 0.5, 0.6, 0, 0),
      cy(c.wood, 0.06, 0.08, 2.4, 5, -1.4, 1.1, -1.05), cy(c.wood, 0.06, 0.08, 2.4, 5, 1.4, 1.1, -1.05), bx(c.cloth, 1.8, 0.14, 0.8, 0, 0.08, 0.2));
  },
  barricade(k, c) {
    for (let i = -1; i <= 1; i++) k.main.push(cy(c.wood, 0.03, 0.1, 2.1, 5, i * 1.0, 0.8, 0, 0.55, 0, 0), cy(c.wood, 0.03, 0.1, 2.1, 5, i * 1.0 + 0.3, 0.8, 0, -0.55, 0, 0));
    k.main.push(cy(c.wood, 0.07, 0.07, 3.2, 5, 0.15, 0.75, 0, 0, 0, Math.PI / 2));
  },
  banner(k, c) {
    k.main.push(cy(c.wood, 0.06, 0.09, 3.8, 5, 0, 1.8, 0), bx(c.cloth, 1.0, 1.1, 0.04, 0.55, 3.0, 0), bx(c.cloth, 0.3, 0.5, 0.04, 0.2, 2.2, 0), bx(c.cloth, 0.3, 0.7, 0.04, 0.9, 2.1, 0),
      cy(c.mask, 0.3, 0.3, 0.06, 8, 0.55, 3.05, 0.05, Math.PI / 2, 0, 0));
    k.glow.push(sp(c.fire, 0.06, 0.44, 3.1, 0.1, 1, 1, 1, 0), sp(c.fire, 0.06, 0.66, 3.1, 0.1, 1, 1, 1, 0));
  },
  crates(k, c) {
    k.main.push(bx(c.wood, 0.9, 0.8, 0.9, 0, 0.4, 0, 0, 0.3, 0), bx(lighten(c.wood, 0.15), 0.7, 0.6, 0.7, 0.1, 1.1, 0, 0, 0.8, 0), bx(c.wood, 0.7, 0.6, 0.7, 1.0, 0.3, 0.3, 0, -0.2, 0), sp(c.cloth, 0.4, -0.9, 0.3, 0.2, 1, 0.8, 1, 0));
  },
  logSeat(k, c) { k.main.push(cy(c.wood, 0.28, 0.3, 2.0, 7, 0, 0.27, 0, 0, 0, Math.PI / 2), cy(lighten(c.wood, 0.3), 0.2, 0.2, 2.02, 7, 0, 0.27, 0, 0, 0, Math.PI / 2)); },
  lampPile(k, c) {
    k.main.push(bx(c.wood, 1.0, 0.6, 0.8, 0, 0.3, 0, 0, 0.2, 0));
    for (let i = 0; i < 3; i++) { k.lamp.push(sp(null, 0.17, -0.3 + i * 0.32, 0.78 + (i % 2) * 0.05, (i - 1) * 0.12, 1, 1.25, 1, 0)); k.main.push(cy(c.wood, 0.1, 0.1, 0.05, 6, -0.3 + i * 0.32, 0.99 + (i % 2) * 0.05, (i - 1) * 0.12)); }
    k.lights.push([0, 0.9, 0, '#9fc8ff']);
  },
  mushrooms(k, c) {
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7, r = 0.2 + i * 0.22, h = 0.5 + (i % 3) * 0.35, x = Math.cos(a) * r, z = Math.sin(a) * r;
      k.main.push(cy('#d8d0e8', 0.06, 0.1, h, 6, x, h / 2, z), sp('#6f6fd0', 0.3 + (i % 2) * 0.1, x, h, z, 1, 0.5, 1));
      k.glow.push(cy('#3a9a8a', 0.26 + (i % 2) * 0.08, 0.08, 0.05, 7, x, h - 0.07, z));
    }
    k.lights.push([0, 0.8, 0, '#7af7e0']);
  },
  rockPile(k, c) { k.main.push(rock(81, c.rock, lighten(c.rock, 0.25), 0.7, 0, 0.3, 0, 1.2, 0.8, 1, 0, 1), rock(82, darken(c.rock, 0.15), lighten(c.rock, 0.25), 0.45, 0.8, 0.2, 0.3, 1, 0.8, 1, 1, 0), rock(83, c.rock, lighten(c.rock, 0.25), 0.35, -0.5, 0.6, -0.1, 1, 0.8, 1, 2, 0)); },
  totem(k, c) {
    k.main.push(cy(c.rock, 0.5, 0.62, 0.8, 6, 0, 0.3, 0), cy(darken(c.rock, 0.15), 0.42, 0.48, 0.8, 6, 0, 1.05, 0, 0, 0.4, 0), cy(c.rock, 0.34, 0.4, 0.7, 6, 0, 1.75, 0, 0, 0.9, 0), co(darken(c.rock, 0.2), 0.34, 0.6, 6, 0, 2.4, 0));
    k.glow.push(sp(c.fire, 0.12, 0, 1.75, 0.36, 1, 1, 0.4, 0), bx(c.fire, 0.5, 0.05, 0.03, 0, 1.05, 0.46));
  },
  iceWall(k, c) { for (let i = 0; i < 5; i++) k.main.push(bx(i % 2 ? '#ffffff' : '#cfe8f8', 0.95, 0.6, 0.6, -1.4 + (i % 3) * 1.0 + (i > 2 ? 0.5 : 0), i > 2 ? 0.85 : 0.28, 0, 0, (i % 2) * 0.1, 0)); },
  shards(k, c) {
    for (let i = 0; i < 5; i++) { const a = i * 1.3; k.main.push(co(i % 2 ? '#c9b8ff' : '#e6dcff', 0.2, 1.0 + (i % 3) * 0.5, 5, Math.cos(a) * 0.5, 0.45, Math.sin(a) * 0.5, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3)); }
    k.glow.push(sp('#6a58b0', 0.3, 0, 0.3, 0, 1, 0.6, 1, 0));
    k.lights.push([0, 0.8, 0, '#c9b8ff']);
  },
  column(k, c) { k.main.push(cy('#c8c2d6', 0.5, 0.5, 2.6, 10, 0, 0.5, 0, 0, 0, Math.PI / 2 - 0.08), cy('#9a94b4', 0.58, 0.58, 0.3, 10, -1.4, 0.56, 0, 0, 0, Math.PI / 2 - 0.08), cy('#c8c2d6', 0.5, 0.5, 0.8, 10, 2.2, 0.4, 0.8, 0.2, 0, 0.2)); },
};
const CAMP_THEME = {
  meadow: { list: ['leanTo', 'banner', 'crates', 'barricade', 'logSeat', 'lampPile'], cloth: '#7a5a9a', patch: '#3fa58a', wood: WOOD_D, mask: '#e6dcc8', rock: '#a9a6b8', fire: '#ff8a3a' },
  highlands: { list: ['leanTo', 'banner', 'barricade', 'logSeat', 'lampPile', 'rockPile'], cloth: '#4a6a8a', patch: '#d0a03a', wood: '#5a4032', mask: '#e6dcc8', rock: '#8f93a8', fire: '#ff8a3a' },
  marsh: { list: ['mushrooms', 'leanTo', 'banner', 'logSeat', 'rockPile', 'crates'], cloth: '#3f7f6a', patch: '#6f6fd0', wood: '#4a4a5c', mask: '#cfe8d8', rock: '#6f7f8a', fire: '#9af7c0' },
  badlands: { list: ['totem', 'rockPile', 'barricade', 'crates', 'banner', 'leanTo'], cloth: '#8a3a2a', patch: '#ffc04a', wood: '#2e2228', mask: '#f0d8b8', rock: '#6a4a52', fire: '#ff6a3d' },
  peak: { list: ['iceWall', 'banner', 'crates', 'logSeat', 'rockPile', 'leanTo'], cloth: '#6a8ac0', patch: '#ffffff', wood: '#5a5068', mask: '#eef6ff', rock: '#8fa0c0', fire: '#9fe0ff' },
  crown: { list: ['column', 'shards', 'rockPile', 'totem', 'column'], cloth: '#8a84a0', patch: '#ffe9a8', wood: '#8a84a0', mask: '#ffffff', rock: '#c8c2d6', fire: '#ffe9a8' },
};

function buildCamps() {
  for (const camp of CAMPS) {
    if (camp.wild) continue;                                   // a monsters' lair: no fire, no tents (monsters/lowlands)
    const th = CAMP_THEME[camp.biome] || CAMP_THEME.meadow, rng = makeRng(hashKey(camp.id) + 17), site = newKit();
    const y = heightAt(camp.x, camp.z), fire = newKit();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; fire.main.push(rock(90 + i, th.rock, lighten(th.rock, 0.2), 0.2, Math.sin(a) * 0.72, 0.08, Math.cos(a) * 0.72, 1, 0.8, 1, i, 0)); }
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.3; fire.main.push(cy(th.wood, 0.07, 0.09, 1.1, 5, Math.sin(a) * 0.2, 0.38, Math.cos(a) * 0.2, Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6)); }
    fire.ground.push(disc('#3a3038', 0.95, 9, 0, 0.03, 0));
    fire.fires.push([0, 0.12, 0, 1.25, th.fire]);
    fire.lights.push([0, 0.8, 0, th.fire]);
    place(site, fire, camp.x, y, camp.z, rng() * TAU);
    const n = 3 + rng.int(0, 1), a0 = rng() * TAU, R = (camp.r || 12);
    let placed = 0;
    for (let i = 0; i < 7 && placed < n; i++) {
      const a = a0 + i * (TAU / 4.3) + rng.range(-0.25, 0.25), r = rng.range(4.6, R - 2.5);
      const x = camp.x + Math.sin(a) * r, z = camp.z + Math.cos(a) * r;
      if (!keepClear(x, z, 2.2) || heightAt(x, z) < 0.3) continue;
      const k = newKit(), name = th.list[(placed + (rng() < 0.3 ? 1 : 0) + hashKey(camp.id)) % th.list.length];
      CAMP_PROPS[name](k, th);
      place(site, k, x, heightAt(x, z), z, a + Math.PI + rng.range(-0.4, 0.4));
      placed++;
    }
    finishSite(site, 0.04);
  }
}

// ---- updraft swirls ----
function buildUpdrafts() {
  const u = { uTime: U.time, uColor: { value: col('#dffaff') } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.xz *= 0.7 + 0.45 * uv.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float s = fract(vUv.x * 3.0 + vUv.y * 2.4 - uTime * 0.32);
        float band = smoothstep(0.0, 0.1, s) * smoothstep(0.34, 0.12, s);
        float streak = smoothstep(0.55, 1.0, sin(vUv.x * 44.0 + vUv.y * 10.0 - uTime * 2.6));
        float fade = smoothstep(0.0, 0.1, vUv.y) * smoothstep(1.0, 0.5, vUv.y);
        gl_FragColor = vec4(uColor, (band * 0.34 + band * streak * 0.3 + streak * 0.05) * fade);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const geo = new THREE.CylinderGeometry(1, 1, 1, 24, 8, true);
  geo.translate(0, 0.5, 0);
  const ringGeo = new THREE.RingGeometry(0.955, 1, 72);
  ringGeo.rotateX(-Math.PI / 2);
  for (const up of UPDRAFTS) {
    const y = heightAt(up.x, up.z);
    for (let i = 0; i < 2; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(up.x, y + 0.2, up.z);
      m.scale.set(up.r * (i ? 0.45 : 0.8), up.h * (i ? 0.8 : 1), up.r * (i ? 0.45 : 0.8));
      m.rotation.y = i * 2.1;
      m.renderOrder = 4; m.userData.noOutline = true;
      m.matrixAutoUpdate = false; m.updateMatrix();
      islandScenery.add(m);
    }
    const ring = new THREE.Mesh(ringGeo, glowMat('#dffaff', { opacity: 0.3 }));
    ring.position.set(up.x, y + 0.12, up.z);
    ring.scale.setScalar(up.r);
    ring.userData.noOutline = true;
    islandScenery.add(ring);
    animated.push({ kind: 'ring', obj: ring, a: 0.5, b: up.r });
  }
}

// ---- lantern glows + fires (built last, from everything the kits registered) ----
function buildGlows() {
  if (lampPts.length) {
    const n = lampPts.length / 6, pos = new Float32Array(n * 3), colr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { pos[i * 3 + j] = lampPts[i * 6 + j]; colr[i * 3 + j] = lampPts[i * 6 + 3 + j]; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(colr, 3));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    const m = new THREE.PointsMaterial({ map: softDotTexture(), size: 1.8, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    lampPoints = new THREE.Points(g, m);
    lampPoints.frustumCulled = false; lampPoints.renderOrder = 3;
    islandScenery.add(lampPoints);
  }
  if (flames.length) {
    const n = flames.length / 7;
    const prof = [[0, 0], [0.2, 0.1], [0.3, 0.34], [0.22, 0.68], [0.09, 1.02], [0, 1.25]].map((p) => new THREE.Vector2(p[0], p[1]));
    const geo = new THREE.LatheGeometry(prof, 8);
    flameU = { uTime: U.time };
    const mat = new THREE.ShaderMaterial({
      uniforms: flameU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      vertexShader: /* glsl */`
        uniform float uTime;
        varying vec3 vC; varying float vH;
        void main() {
          vec3 p = position;
          float t = uTime * 7.0 + instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 2.3;
          p.x += sin(t + p.y * 5.0) * 0.08 * p.y; p.z += cos(t * 1.3 + p.y * 4.0) * 0.08 * p.y;
          p.y *= 1.0 + 0.16 * sin(t * 1.7);
          p.xz *= 1.0 + 0.1 * sin(t * 2.3 + 1.0);
          vH = position.y / 1.25;
          #ifdef USE_INSTANCING_COLOR
            vC = instanceColor;
          #else
            vC = vec3(1.0, 0.55, 0.2);
          #endif
          gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */`
        varying vec3 vC; varying float vH;
        void main() {
          vec3 c = mix(vec3(1.0, 0.95, 0.72), vC, smoothstep(0.05, 0.7, vH));
          gl_FragColor = vec4(c, (1.0 - smoothstep(0.5, 1.0, vH)) * 0.85);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new THREE.InstancedMesh(geo, mat, n);
    for (let i = 0; i < n; i++) {
      const s = flames[i * 7 + 3];
      _m1.compose(_v1.set(flames[i * 7], flames[i * 7 + 1], flames[i * 7 + 2]), _q1.identity(), _v2.set(s, s, s));
      mesh.setMatrixAt(i, _m1);
      mesh.setColorAt(i, _c1.setRGB(flames[i * 7 + 4], flames[i * 7 + 5], flames[i * 7 + 6]));
    }
    mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.userData.noOutline = true;
    islandScenery.add(mesh);
  }
}

function updateAnimated(dt) {
  const t = U.time.value, night = U.night.value;
  for (let i = 0; i < animated.length; i++) {
    const a = animated[i], o = a.obj;
    if (a.kind === 'sails') o.rotation.z -= dt * a.a * (0.5 + Math.hypot(G.env.windX, G.env.windZ));
    else if (a.kind === 'spin') { o.rotation.y += dt * a.a; o.position.y = a.b + Math.sin(t * 0.3 + i) * 0.8; }
    else if (a.kind === 'beam') { o.rotation.y += dt * a.a; a.b.opacity = 0.02 + 0.16 * night; o.visible = night > 0.05; }
    else if (a.kind === 'ring') { o.rotation.y += dt * a.a; const s = a.b * (0.92 + 0.08 * Math.sin(t * 2 + i)); o.scale.set(s, 1, s); }
  }
  if (lampPoints) lampPoints.material.opacity = 0.1 + 0.65 * night;
}

// -----------------------------------------------------------------------------
// 8. Landmark props (makeProp): outlined, base at the origin, facing +Z, not added to the scene
// -----------------------------------------------------------------------------
const NOOP = () => {};
const PS = '#a9a4c0', PSD = '#7f7a9c', PSL = '#cfcae0';     // prop stone tones
const _haloGeo = new THREE.PlaneGeometry(1, 1);
const haloMats = new Map();
let propSeq = 0;

const mk = (key, make, mat = VC) => meshOf(cached(key, make), mat);
const EM = (color, emissive, k = 1) => toonMat(color, { emissive, emissiveIntensity: k });
/** Camera-facing soft glow (call faceCam on it from tick). */
function halo(color, size, opacity = 0.8) {
  const key = color + '|' + opacity;
  let m = haloMats.get(key);
  if (!m) { m = glowMat(color, { map: softDotTexture(), opacity }); haloMats.set(key, m); }
  const h = new THREE.Mesh(_haloGeo, m);
  h.scale.setScalar(size);
  h.renderOrder = 2;
  return h;
}
function faceCam(m) {
  if (!camera || !m.parent) return;
  m.parent.getWorldQuaternion(_q1).invert();
  m.quaternion.multiplyQuaternions(_q1, camera.quaternion);
}
const glowMesh = (key, make, color, opacity = 1) => { const m = new THREE.Mesh(cached(key, make), glowMat(color, { opacity })); m.userData.sharedGeometry = true; return m; };

function finishProp(root, radius, height, states, tick, th = 0.035, initial = null) {
  outlineTree(root, th);
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.userData.sharedGeometry = true;
    if (!o.userData.isOutline && !o.material.transparent) o.castShadow = true;
  });
  const ud = root.userData;
  ud.radius = radius; ud.height = height; ud.state = null; ud.stateT = 0;
  ud.setState = (name) => { const f = states && states[name]; if (f) { ud.state = name; ud.stateT = 0; f(); } };
  ud.tick = tick ? (dt, t) => { const d = dt || 0; ud.stateT += d; tick(d, t === undefined ? U.time.value : t); } : NOOP;
  if (initial) ud.setState(initial);
  return root;
}

function propWaypoint() {
  const root = new THREE.Group();
  root.add(mk('wp:body', () => mergeGeometries([
    cy(PSD, 0.62, 0.78, 0.34, 6, 0, 0.12, 0), cy(PS, 0.45, 0.56, 0.26, 6, 0, 0.42, 0),
    bx(PS, 0.38, 1.5, 0.38, 0.06, 1.25, 0, 0, 0.2, 0.08), bx(PSL, 0.31, 1.4, 0.31, 0.2, 2.62, 0, 0, -0.15, 0.13), bx(PS, 0.25, 1.05, 0.25, 0.37, 3.68, 0, 0, 0.3, 0.2),
    bx(PSD, 1.0, 0.16, 0.18, 0.0, 4.16, 0, 0, 0, -0.26), bx(PSD, 0.16, 0.36, 0.16, -0.44, 4.16, 0), sp('#8fdc5a', 0.22, -0.1, 0.56, 0.22, 1, 0.5, 1, 0), sp('#8fdc5a', 0.16, 0.3, 1.9, -0.12, 1, 0.5, 1, 0),
  ])));
  const lamp = new THREE.Group();
  lamp.position.set(-0.44, 3.98, 0);
  lamp.add(mk('wp:frame', () => {
    const p = [bx('#3a3458', 0.03, 0.26, 0.03, 0, -0.13, 0), co(PSD, 0.3, 0.22, 6, 0, -0.33, 0), cy(PSD, 0.27, 0.2, 0.09, 6, 0, -1.05, 0), sp('#ffd27a', 0.05, 0, -1.13, 0, 1, 1, 1, 0)];
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; p.push(bx(PSD, 0.03, 0.6, 0.03, Math.sin(a) * 0.22, -0.72, Math.cos(a) * 0.22)); }
    return mergeGeometries(p);
  }));
  const mDark = EM('#3a3458', '#ff6a3d', 0.15), mLit = EM('#fff3c0', '#ffc84a', 1.4);
  const glass = meshOf(cached('wp:glass', () => { const g = new THREE.CylinderGeometry(0.2, 0.2, 0.58, 6); g.translate(0, -0.72, 0); return g; }), mDark);
  const glow = halo('#ffd27a', 1.7, 0.75), ember = halo('#ff7a3a', 0.4, 0.55);
  glow.position.y = ember.position.y = -0.72;
  lamp.add(glass, glow, ember);
  root.add(lamp);
  const ring = glowMesh('wp:ring', () => { const g = new THREE.RingGeometry(1.28, 1.42, 40); g.rotateX(-Math.PI / 2); return g; }, '#ffd27a', 0.55);
  const ring2 = glowMesh('wp:ring2', () => { const g = new THREE.RingGeometry(0.92, 1.0, 8); g.rotateX(-Math.PI / 2); return g; }, '#fff3c0', 0.4);
  ring.position.y = 0.07; ring2.position.y = 0.08;
  root.add(ring, ring2);
  let lit = false;
  const set = (on) => { lit = on; glass.material = on ? mLit : mDark; glow.visible = on; ember.visible = !on; ring.visible = ring2.visible = on; };
  const ph = propSeq++;
  return finishProp(root, 0.6, 4.3, { dormant: () => set(false), active: () => set(true) }, (dt, t) => {
    lamp.rotation.z = Math.sin(t * 1.3 + ph) * 0.06;
    if (lit) {
      ring.rotation.y += dt * 0.4; ring2.rotation.y -= dt * 0.7;
      const s = 1 + 0.06 * Math.sin(t * 2 + ph);
      ring.scale.set(s, 1, s);
      glow.scale.setScalar(1.7 + 0.2 * Math.sin(t * 3.1 + ph));
      faceCam(glow);
    } else faceCam(ember);
  }, 0.035, 'dormant');
}

/** Half cylinder (dome up), axis along X: lids and barrel roofs. */
const halfCyl = (c, r, len, x, y, z) => { const g = new THREE.CylinderGeometry(r, r, len, 10, 1, false, 0, Math.PI); const o = part(g, c, { x, y, z, rz: Math.PI / 2 }); g.dispose(); return o; };

function propChest(o) {
  const tier = o && (o.tier === 'gilded' || o.tier === 'starbound') ? o.tier : 'wicker';
  const root = new THREE.Group(), lid = new THREE.Group();
  let pivot, ribbonCol = '#9fc8ff', extra = null;
  if (tier === 'wicker') {
    const W = '#c9a06a', WD = '#a07c4a';
    root.add(mk('ch:w:body', () => {
      const p = [bx(W, 1.1, 0.56, 0.76, 0, 0.32, 0), bx(WD, 1.0, 0.08, 0.66, 0, 0.04, 0)];
      for (const y of [0.16, 0.32, 0.48]) p.push(bx(WD, 1.14, 0.05, 0.8, 0, y, 0));
      for (const x of [-0.42, -0.14, 0.14, 0.42]) p.push(bx(WD, 0.05, 0.56, 0.8, x, 0.32, 0));
      p.push(tor(ROPE, 0.14, 0.03, -0.6, 0.38, 0, 0, Math.PI / 2, 0, 4, 8), tor(ROPE, 0.14, 0.03, 0.6, 0.38, 0, 0, Math.PI / 2, 0, 4, 8));
      return mergeGeometries(p);
    }));
    lid.add(mk('ch:w:lid', () => mergeGeometries([halfCyl('#d8b47c', 0.38, 1.1, 0, 0, 0.38), halfCyl(WD, 0.395, 0.07, -0.4, 0, 0.38), halfCyl(WD, 0.395, 0.07, 0.4, 0, 0.38), bx(WD, 1.14, 0.06, 0.8, 0, 0, 0.38), bx('#e06a4a', 0.16, 0.2, 0.05, 0, -0.04, 0.78)])));
    pivot = [0, 0.6, -0.38];
  } else if (tier === 'gilded') {
    const R = '#d9544a', RD = '#a8322e';
    root.add(mk('ch:g:body', () => mergeGeometries([
      cy(R, 0.56, 0.5, 0.56, 12, 0, 0.36, 0), cy(GOLD, 0.58, 0.58, 0.07, 12, 0, 0.61, 0), cy(GOLD, 0.53, 0.53, 0.07, 12, 0, 0.12, 0), cy(RD, 0.4, 0.46, 0.1, 12, 0, 0.05, 0),
      bx(GOLD, 0.1, 0.5, 0.06, 0, 0.36, 0.54), bx(GOLD, 0.1, 0.5, 0.06, 0.47, 0.36, 0.27, 0, 1.05, 0), bx(GOLD, 0.1, 0.5, 0.06, -0.47, 0.36, 0.27, 0, -1.05, 0),
    ])));
    lid.add(mk('ch:g:lid', () => mergeGeometries([sp(R, 0.57, 0, 0, 0.56, 1, 0.62, 1, 2), cy(GOLD, 0.585, 0.585, 0.06, 12, 0, 0.0, 0.56), sp(GOLD, 0.1, 0, 0.38, 0.56, 1, 1.2, 1, 0), tor(GOLD, 0.3, 0.03, 0, 0.26, 0.56, Math.PI / 2, 0, 0, 4, 12), sp('#7fd8ff', 0.08, 0, 0.0, 1.14, 1, 1, 0.6, 0)])));
    pivot = [0, 0.66, -0.56]; ribbonCol = '#ffe08a';
  } else {
    const I = '#3a3470', IL = '#5a52a0';
    root.add(mk('ch:s:body', () => mergeGeometries([cy(I, 0.52, 0.42, 0.8, 6, 0, 0.46, 0), cy(PSL, 0.55, 0.55, 0.06, 6, 0, 0.86, 0), cy(PSL, 0.46, 0.46, 0.06, 6, 0, 0.08, 0), cy(IL, 0.3, 0.4, 0.1, 6, 0, 0.03, 0)])));
    extra = meshOf(cached('ch:s:studs', () => {
      const p = [];
      for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * TAU; p.push(sp(null, 0.07, Math.sin(a) * 0.43, 0.3 + (i % 2) * 0.3, Math.cos(a) * 0.43, 1, 1, 1, 0), sp(null, 0.04, Math.sin(a + 0.2) * 0.45, 0.62 - (i % 2) * 0.3, Math.cos(a + 0.2) * 0.45, 1, 1, 1, 0)); }
      return mergeGeometries(p);
    }), EM('#ffe9a8', '#ffe9a8', 1.1));
    root.add(extra);
    lid.add(mk('ch:s:lid', () => mergeGeometries([co(IL, 0.58, 0.55, 6, 0, 0.27, 0.5), cy(PSL, 0.6, 0.6, 0.06, 6, 0, 0.0, 0.5)])));
    lid.add(meshOf(cached('ch:s:star', () => mergeGeometries([sp(null, 0.13, 0, 0.66, 0.5, 1, 1.6, 0.5, 0), sp(null, 0.13, 0, 0.66, 0.5, 1.6, 1, 0.5, 0)])), EM('#ffe9a8', '#ffe9a8', 1.3)));
    pivot = [0, 0.9, -0.5]; ribbonCol = '#c9b8ff';
  }
  lid.position.set(pivot[0], pivot[1], pivot[2]);
  root.add(lid);
  const ribbon = new THREE.Group();
  const rg = () => new THREE.TorusGeometry(0.95, 0.035, 5, 28);
  const r1 = glowMesh('ch:ribbon', rg, ribbonCol, 0.5), r2 = glowMesh('ch:ribbon', rg, ribbonCol, 0.5);
  r1.rotation.set(1.2, 0, 0.3); r2.rotation.set(1.9, 0.6, -0.2);
  ribbon.add(r1, r2);
  ribbon.position.y = 0.5;
  const glowIn = halo(ribbonCol, 1.4, 0.6);
  glowIn.position.y = 0.75;
  root.add(ribbon, glowIn);
  let target = 0;
  return finishProp(root, 0.55, 1.0, {
    locked: () => { target = 0; ribbon.visible = true; glowIn.visible = false; },
    closed: () => { target = 0; ribbon.visible = false; glowIn.visible = false; },
    open: () => { target = -1.9; ribbon.visible = false; glowIn.visible = true; },
  }, (dt, t) => {
    lid.rotation.x = damp(lid.rotation.x, target, 7, dt);
    if (ribbon.visible) { ribbon.rotation.y += dt * 0.9; ribbon.position.y = 0.5 + Math.sin(t * 1.7) * 0.05; }
    if (glowIn.visible) {
      const k = Math.max(0, 1 - root.userData.stateT * 0.4);
      glowIn.scale.setScalar(0.01 + 1.6 * k);
      if (k <= 0) glowIn.visible = false; else faceCam(glowIn);
    }
  }, 0.03, 'closed');
}

function propShard() {
  const root = new THREE.Group(), body = new THREE.Group(), spin = new THREE.Group();
  spin.add(meshOf(cached('shard:glass', () => mergeGeometries([co(null, 0.15, 0.46, 4, 0, 0.2, 0), co(null, 0.15, 0.3, 4, 0, -0.18, 0, Math.PI, 0, 0), co(null, 0.07, 0.24, 4, 0.14, -0.02, 0.05, 0, 0, -0.5)])), EM('#1c1a48', '#4a3fa8', 0.7)));
  spin.add(glowMesh('shard:stars', () => mergeGeometries([sp(null, 0.025, 0.06, 0.2, 0.065, 1, 1, 1, 0), sp(null, 0.02, -0.07, 0.05, 0.075, 1, 1, 1, 0), sp(null, 0.018, 0.03, -0.12, -0.085, 1, 1, 1, 0),
    sp(null, 0.022, -0.05, 0.28, -0.05, 1, 1, 1, 0), sp(null, 0.02, 0.08, -0.03, -0.07, 1, 1, 1, 0), sp(null, 0.016, -0.085, -0.1, 0.03, 1, 1, 1, 0)]), '#ffffff', 1));
  const h = halo('#b9a8ff', 1.3, 0.5);
  body.add(spin, h);
  root.add(body);
  const ph = (propSeq++) * 1.7;
  return finishProp(root, 0, 0.7, { idle: () => { body.visible = true; }, hidden: () => { body.visible = false; } }, (dt, t) => {
    if (!body.visible) return;
    spin.rotation.y += dt * 1.7;
    spin.rotation.z = Math.sin(t * 0.9 + ph) * 0.2;
    body.position.y = Math.sin(t * 2 + ph) * 0.12;
    h.scale.setScalar(1.25 + 0.2 * Math.sin(t * 3 + ph));
    faceCam(h);
  }, 0.02, 'idle');
}

const SHRINE_COL = { sequence: '#ffd27a', element: '#7af7e0', timetrial: '#ff9a5a', trial: '#c9a0ff' };
function propShrine(o) {
  const c = SHRINE_COL[o && o.type] || '#ffd27a';
  const root = new THREE.Group();
  root.add(mk('shrine:body', () => mergeGeometries([
    cy(PSD, 2.35, 2.55, 0.14, 16, 0, 0.05, 0), cy(PSL, 1.55, 1.7, 0.1, 16, 0, 0.16, 0), cy(PSD, 0.88, 0.94, 0.18, 12, 0, 0.3, 0),
    cy(PS, 0.42, 0.82, 1.15, 12, 0, 0.95, 0), sp(PS, 0.42, 0, 1.5, 0, 1, 0.85, 1), cy(PSL, 0.86, 0.86, 0.07, 12, 0, 0.42, 0), cy(PSD, 0.1, 0.14, 0.2, 6, 0, 1.92, 0), sp(PSL, 0.1, 0, 2.05, 0, 1, 1, 1, 0),
  ])));
  const mIdle = EM(c, c, 0.2), mOn = EM(c, c, 1.5), mDone = EM('#fff6d8', '#ffe9a8', 0.85);
  const band = meshOf(cached('shrine:band', () => {
    const p = [cy(null, 0.665, 0.715, 0.09, 12, 0, 0.8, 0), cy(null, 0.5, 0.55, 0.06, 12, 0, 1.25, 0)];
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; p.push(bx(null, 0.12, 0.03, 0.5, Math.sin(a) * 1.95, 0.135, Math.cos(a) * 1.95, 0, a, 0)); }
    return mergeGeometries(p);
  }), mIdle);
  const ring = glowMesh('shrine:ring', () => new THREE.TorusGeometry(1.25, 0.03, 5, 36), c, 0.8);
  ring.rotation.x = Math.PI / 2;
  const h = halo(c, 2.2, 0.45);
  h.position.y = 1.6;
  root.add(band, ring, h);
  let mode = 0;
  return finishProp(root, 1.0, 2.2, {
    idle: () => { mode = 0; band.material = mIdle; ring.visible = false; h.visible = false; },
    active: () => { mode = 1; band.material = mOn; ring.visible = true; h.visible = true; },
    solved: () => { mode = 2; band.material = mDone; ring.visible = true; h.visible = false; },
  }, (dt, t) => {
    if (mode === 0) return;
    ring.rotation.z += dt * (mode === 1 ? 1.4 : 0.25);
    ring.position.y = mode === 1 ? 1.9 + Math.sin(t * 2.2) * 0.2 : 0.62;
    if (mode === 1) { h.scale.setScalar(2.1 + 0.4 * Math.sin(t * 4)); faceCam(h); }
  }, 0.04, 'idle');
}

function propPillar() {
  const root = new THREE.Group();
  root.add(mk('pillar:body', () => mergeGeometries([
    bx(PSD, 0.78, 0.3, 0.78, 0, 0.1, 0), cy(PSL, 0.33, 0.36, 0.12, 8, 0, 0.3, 0), cy(PS, 0.24, 0.3, 1.45, 8, 0, 1.05, 0), cy(PSL, 0.3, 0.3, 0.1, 8, 0, 1.8, 0),
    bx(PS, 0.14, 0.75, 0.22, -0.27, 2.12, 0, 0, 0, 0.3), bx(PS, 0.14, 0.75, 0.22, 0.27, 2.12, 0, 0, 0, -0.3), bx(PSD, 0.78, 0.08, 0.12, 0, 2.44, 0), bx('#3a3458', 0.02, 0.2, 0.02, 0, 2.32, 0),
  ])));
  const mOff = EM('#6a6a8a', '#8f9cff', 0.15), mLit = EM('#fff3c0', '#ffd27a', 1.6), mBad = EM('#ff8a7a', '#ff3a3a', 1.4);
  const cr = meshOf(cached('pillar:crystal', () => mergeGeometries([co(null, 0.15, 0.2, 5, 0, -0.1, 0), co(null, 0.15, 0.3, 5, 0, -0.35, 0, Math.PI, 0, 0)])), mOff);
  const sw = new THREE.Group();
  sw.position.y = 2.24;
  const hl = halo('#ffd27a', 1.5, 0.6), hb = halo('#ff5a4a', 1.5, 0.6);
  hl.position.y = hb.position.y = -0.25;
  sw.add(cr, hl, hb);
  root.add(sw);
  const ph = propSeq++;
  return finishProp(root, 0.5, 2.5, {
    off: () => { cr.material = mOff; hl.visible = hb.visible = false; },
    lit: () => { cr.material = mLit; hl.visible = true; hb.visible = false; },
    wrong: () => { cr.material = mBad; hl.visible = false; hb.visible = true; },
  }, (dt, t) => {
    const lit = hl.visible || hb.visible, k = lit ? Math.max(0, 1 - root.userData.stateT * 2.5) : 0;
    sw.rotation.z = Math.sin(t * 1.5 + ph) * 0.07 + Math.sin(t * 22) * 0.12 * k;
    if (hl.visible) { hl.scale.setScalar(1.4 + 0.9 * k); faceCam(hl); }
    if (hb.visible) { hb.scale.setScalar(1.4 + 0.9 * k); faceCam(hb); }
  }, 0.035, 'off');
}

function propTotem(o) {
  const el = ELEMENTS[o && o.element] || { id: 'x', color: '#ffd27a', color2: '#ffffff', dark: '#8a6a2e' };
  const root = new THREE.Group();
  root.add(mk('totem:' + el.id, () => mergeGeometries([
    bx(PSD, 0.86, 0.26, 0.86, 0, 0.1, 0), cy(PS, 0.3, 0.4, 0.95, 6, 0, 0.7, 0), cy(el.color, 0.37, 0.39, 0.14, 6, 0, 0.62, 0), cy(el.dark, 0.34, 0.35, 0.05, 6, 0, 0.92, 0),
    bx(el.color, 0.22, 0.22, 0.05, 0, 0.62, 0.36, 0, 0, Math.PI / 4), cy(PS, 0.58, 0.32, 0.36, 8, 0, 1.32, 0), cy(PSL, 0.62, 0.62, 0.07, 8, 0, 1.5, 0), cy('#2a2430', 0.5, 0.5, 0.05, 8, 0, 1.52, 0),
  ])));
  const fl = new THREE.Group();
  fl.position.y = 1.52;
  fl.add(glowMesh('totem:f1', () => { const g = new THREE.ConeGeometry(0.32, 0.9, 7); g.translate(0, 0.45, 0); return g; }, el.color, 0.85));
  fl.add(glowMesh('totem:f2', () => { const g = new THREE.ConeGeometry(0.17, 0.6, 6); g.translate(0, 0.32, 0); return g; }, el.color2, 0.9));
  const h = halo(el.color, 2.0, 0.55);
  h.position.y = 0.5;
  fl.add(h);
  const coal = halo(el.color, 0.5, 0.3);
  coal.position.y = 1.6;
  root.add(fl, coal);
  const ph = propSeq++;
  return finishProp(root, 0.5, 1.6, { off: () => { fl.visible = false; coal.visible = true; }, lit: () => { fl.visible = true; coal.visible = false; } }, (dt, t) => {
    if (fl.visible) {
      const k = Math.min(1, root.userData.stateT * 4);
      fl.scale.set(k * (1 + 0.1 * Math.sin(t * 13 + ph)), k * (1 + 0.18 * Math.sin(t * 9 + ph * 2)), k * (1 + 0.1 * Math.cos(t * 11 + ph)));
      faceCam(h);
    } else faceCam(coal);
  }, 0.035, 'off');
}

function propMote() {
  const root = new THREE.Group(), body = new THREE.Group();
  const core = glowMesh('mote:core', () => new THREE.OctahedronGeometry(0.13, 0), '#ffe0a0', 1);
  const h = halo('#ff9a4a', 1.0, 0.75);
  body.add(core, h);
  root.add(body);
  const ph = (propSeq++) * 2.1;
  return finishProp(root, 0, 0.5, { idle: () => { body.visible = true; }, hidden: () => { body.visible = false; } }, (dt, t) => {
    if (!body.visible) return;
    core.rotation.y += dt * 3; core.rotation.x += dt * 2;
    body.position.y = Math.sin(t * 3 + ph) * 0.15;
    h.scale.setScalar(0.9 + 0.25 * Math.sin(t * 6 + ph));
    faceCam(h);
  }, 0.02, 'idle');
}

function propLoom() {
  const root = new THREE.Group(), w = new THREE.Group();     // drawn large, shown the size of a loom somebody can work at
  w.scale.setScalar(0.62); root.add(w);
  w.add(mk('loom:frame', () => {
    const p = [bx(WOOD_D, 0.55, 0.26, 1.7, -1.6, 0.12, 0), bx(WOOD_D, 0.55, 0.26, 1.7, 1.6, 0.12, 0), bx(WOOD, 0.28, 4.7, 0.3, -1.52, 2.4, 0, 0, 0, -0.045), bx(WOOD, 0.28, 4.7, 0.3, 1.52, 2.4, 0, 0, 0, 0.045),
      bx(WOOD_D, 3.9, 0.28, 0.34, 0, 4.7, 0), bx(WOOD_D, 3.2, 0.22, 0.28, 0, 0.72, 0), bx(WOOD, 3.05, 0.1, 0.14, 0, 2.55, 0.12), cy(WOOD, 0.16, 0.16, 3.1, 8, 0, 4.2, 0.0, 0, 0, Math.PI / 2),
      bx(WOOD_D, 2.2, 0.16, 0.6, 0, 0.95, 1.5), bx(WOOD_D, 0.16, 0.9, 0.5, -0.9, 0.45, 1.5), bx(WOOD_D, 0.16, 0.9, 0.5, 0.9, 0.45, 1.5),   // the weaver's stool
      bx('#efe2cf', 2.62, 1.15, 0.05, 0, 1.42, 0.02), bx('#c65a52', 2.63, 0.14, 0.06, 0, 1.2, 0.02), bx('#5b6ba8', 2.63, 0.1, 0.06, 0, 1.5, 0.02), bx('#d9b06a', 2.63, 0.06, 0.06, 0, 1.74, 0.02)];   // the cloth so far
    return mergeGeometries(p);
  }));
  const tm = glowMat('#ffffff', { unique: true, opacity: 0.3 });
  tm.vertexColors = true;
  const threads = new THREE.Mesh(cached('loom:threads', () => {
    const p = [], cols = ['#ffd27a', '#9fe8ff', '#ffb3d1', '#c9b8ff', '#fff3c0'];
    for (let i = 0; i < 15; i++) p.push(bx(cols[i % 5], 0.028, 2.2, 0.028, -1.26 + i * 0.18, 3.1, 0));
    return mergeGeometries(p);
  }), tm);
  const shuttle = mk('loom:shuttle', () => mergeGeometries([sp(GOLD, 0.16, 0, 0, 0, 2.2, 0.5, 0.7, 0), sp('#fff3c0', 0.07, 0, 0, 0, 1, 1, 1, 0)]));
  shuttle.position.set(0, 2.15, 0.2);
  const h = halo('#ffe9a8', 3.6, 0.3);
  h.position.y = 3.0;
  w.add(threads, shuttle, h);
  let fast = 0;
  return finishProp(root, 1.15, 3.2, { idle: () => { fast = 0; }, weave: () => { fast = 1; } }, (dt, t) => {
    const due = fast || (G.inv.shards | 0) >= LOOM.perLevel;               // it only lights up while it weaves, or when the player brings enough shards
    shuttle.position.x = fast ? Math.sin(t * 5.5) * 1.15 : 1.05;
    shuttle.position.y = fast ? 2.15 + (root.userData.stateT * 0.25 % 1.2) : 2.15;
    tm.opacity = due ? (fast ? 0.85 : 0.55) + 0.15 * Math.sin(t * (fast ? 9 : 2)) : 0.22;
    h.visible = !!due;
    if (due) { h.scale.setScalar((fast ? 5 : 3.6) + 0.3 * Math.sin(t * 2)); faceCam(h); }
  }, 0.04, 'idle');
}

function propCookpot() {
  const root = new THREE.Group(), IRON = '#3a3a48';
  root.add(mk('pot:body', () => {
    const p = [sp(IRON, 0.62, 0, 0.92, 0, 1, 0.8, 1), tor(IRON, 0.52, 0.06, 0, 1.2, 0, Math.PI / 2, 0, 0, 5, 14), cy('#d98a3a', 0.49, 0.49, 0.04, 12, 0, 1.2, 0), sp('#f0c06a', 0.1, 0.15, 1.22, 0.1, 1, 0.5, 1, 0), sp('#7fc86a', 0.08, -0.2, 1.22, -0.1, 1, 0.5, 1, 0),
      cy(WOOD, 0.03, 0.03, 0.9, 5, 0.3, 1.55, -0.1, 0, 0, -0.5), bx(IRON, 0.025, 0.5, 0.025, 0, 2.05, 0)];
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; p.push(cy(WOOD_D, 0.05, 0.07, 2.7, 5, Math.sin(a) * 0.62, 1.2, Math.cos(a) * 0.62, -Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5)); }
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; p.push(cy(WOOD, 0.08, 0.09, 0.9, 5, Math.sin(a) * 0.22, 0.12, Math.cos(a) * 0.22, Math.PI / 2, 0, a)); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; p.push(sp(PSD, 0.14, Math.sin(a) * 0.72, 0.06, Math.cos(a) * 0.72, 1, 0.7, 1, 0)); }
    return mergeGeometries(p);
  }));
  const fl = new THREE.Group();
  fl.add(glowMesh('pot:f1', () => { const g = new THREE.ConeGeometry(0.3, 0.5, 7); g.translate(0, 0.3, 0); return g; }, '#ff8a3a', 0.85), glowMesh('pot:f2', () => { const g = new THREE.ConeGeometry(0.16, 0.36, 6); g.translate(0, 0.24, 0); return g; }, '#ffe07a', 0.9));
  const h = halo('#ff9a4a', 1.6, 0.45);
  h.position.y = 0.4;
  fl.add(h);
  root.add(fl);
  const puffs = [];
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(_ICO[1], glowMat('#ffffff', { additive: false, opacity: 0.32 })); m.userData.sharedGeometry = true; puffs.push(m); root.add(m); }
  let hot = 0;
  return finishProp(root, 0.8, 2.4, { idle: () => { hot = 0; }, cooking: () => { hot = 1; } }, (dt, t) => {
    const f = hot ? 1.5 : 1;
    fl.scale.set(f * (1 + 0.1 * Math.sin(t * 13)), f * (1 + 0.2 * Math.sin(t * 9)), f * (1 + 0.1 * Math.cos(t * 11)));
    faceCam(h);
    for (let i = 0; i < 3; i++) {
      const u = (t * (hot ? 0.8 : 0.35) + i / 3) % 1, m = puffs[i];
      m.position.set(Math.sin(t * 0.7 + i * 2) * 0.15, 1.3 + u * 1.3, Math.cos(t * 0.5 + i) * 0.15);
      m.scale.setScalar((0.08 + u * 0.22) * (1 - u * 0.5) * (hot ? 1.4 : 1));
    }
  }, 0.035, 'idle');
}

function propAnvil() {
  const root = new THREE.Group(), IRON = '#4a4a5c';
  root.add(mk('anvil:body', () => mergeGeometries([
    cy(WOOD, 0.42, 0.46, 0.62, 8, 0, 0.3, 0), bx(IRON, 0.72, 0.12, 0.42, 0, 0.67, 0), bx(IRON, 0.4, 0.26, 0.3, 0, 0.84, 0), bx(IRON, 0.95, 0.22, 0.38, 0, 1.06, 0), co(IRON, 0.17, 0.5, 6, 0.7, 1.06, 0, 0, 0, -Math.PI / 2),
    bx(PSD, 1.0, 1.0, 1.0, -1.25, 0.45, -0.35), bx(PS, 1.14, 0.14, 1.14, -1.25, 1.0, -0.35), bx(PSD, 0.42, 1.0, 0.42, -1.25, 1.5, -0.55), bx(PS, 0.54, 0.12, 0.54, -1.25, 2.02, -0.55), bx('#1a1016', 0.56, 0.44, 0.1, -1.25, 0.55, 0.13),
    cy(WOOD, 0.34, 0.3, 0.5, 8, 0.95, 0.25, -0.7), cy('#3f7fd0', 0.29, 0.29, 0.04, 8, 0.95, 0.5, -0.7),
  ])));
  const coals = meshOf(cached('anvil:coals', () => mergeGeometries([bx(null, 0.46, 0.2, 0.06, -1.25, 0.47, 0.16), bx(null, 0.2, 0.06, 0.2, -1.25, 2.06, -0.55)])), EM('#ff8a3a', '#ff6a2a', 1.3));
  const hammer = new THREE.Group();
  hammer.add(mk('anvil:hammer', () => mergeGeometries([cy(WOOD_D, 0.03, 0.035, 0.7, 5, 0, 0.35, 0), bx(IRON, 0.3, 0.16, 0.16, 0, 0.72, 0)])));
  hammer.position.set(-0.5, 1.17, 0);
  hammer.rotation.z = -1.35;
  const spark = halo('#ffd27a', 0.01, 0.9), h = halo('#ff8a3a', 0.9, 0.4);
  spark.position.set(0.15, 1.2, 0);
  h.position.set(-1.25, 0.55, 0.3);
  root.add(coals, hammer, spark, h);
  let striking = false;
  return finishProp(root, 0.8, 2.1, { idle: () => { striking = false; }, strike: () => { striking = true; } }, (dt, t) => {
    faceCam(h);
    let sk = 0;
    if (striking) {
      const u = (root.userData.stateT * 2.4) % 1;                 // one blow every ~0.42 s
      hammer.rotation.z = u < 0.7 ? lerp(-1.35, 0.25, u / 0.7) : lerp(0.25, -1.35, Math.pow((u - 0.7) / 0.3, 2));
      sk = u > 0.92 || u < 0.12 ? 1 : 0;
      if (root.userData.stateT > 2.6) striking = false;
    } else hammer.rotation.z = damp(hammer.rotation.z, -1.35, 8, dt);
    spark.scale.setScalar(0.01 + sk * (0.9 + 0.4 * Math.sin(t * 60)));
    if (sk) faceCam(spark);
  }, 0.035, 'idle');
}

let starTex = null;
function starwellTexture() {
  if (starTex) return starTex;
  starTex = canvasTexture(256, 256, (ctx, w) => {
    const c = w / 2, rr = makeRng(12);
    ctx.clearRect(0, 0, w, w);
    const g = ctx.createRadialGradient(c, c, 0, c, c, c);
    g.addColorStop(0, 'rgba(160,140,255,0.55)'); g.addColorStop(0.6, 'rgba(70,60,170,0.3)'); g.addColorStop(1, 'rgba(30,20,90,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, w);
    for (let i = 0; i < 90; i++) {
      const a = i * 0.42, r = 6 + i * 1.3, x = c + Math.cos(a) * r, y = c + Math.sin(a) * r, s = 0.8 + rr() * 2.2;
      ctx.fillStyle = i % 4 === 0 ? '#ffe9a8' : i % 4 === 1 ? '#c9b8ff' : '#ffffff';
      ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
      if (i % 9 === 0) { ctx.fillRect(x - s * 3.5, y - 0.6, s * 7, 1.2); ctx.fillRect(x - 0.6, y - s * 3.5, 1.2, s * 7); }
    }
  });
  return starTex;
}
function propStarAltar() {
  const root = new THREE.Group();
  root.add(mk('well:body', () => {
    const p = [cy(PS, 1.38, 1.5, 0.74, 14, 0, 0.33, 0), cy(PSL, 1.52, 1.52, 0.12, 14, 0, 0.73, 0), cy('#141038', 1.2, 1.2, 0.06, 14, 0, 0.62, 0), cy(PSD, 1.75, 1.9, 0.12, 14, 0, 0.04, 0)];
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; p.push(bx(PS, 0.26, 1.5, 0.26, Math.sin(a) * 1.62, 0.75, Math.cos(a) * 1.62, 0, a, 0), bx(PSL, 0.36, 0.1, 0.36, Math.sin(a) * 1.62, 1.5, Math.cos(a) * 1.62, 0, a, 0)); }
    return mergeGeometries(p);
  }));
  root.add(meshOf(cached('well:tips', () => { const p = []; for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; p.push(sp(null, 0.14, Math.sin(a) * 1.62, 1.78, Math.cos(a) * 1.62, 1, 1.7, 1, 0)); } return mergeGeometries(p); }), EM('#c9b8ff', '#9f8cff', 1.1)));
  const mkDisc = (r, op) => { const m = new THREE.Mesh(cached('well:disc', () => { const g = new THREE.CircleGeometry(1, 28); g.rotateX(-Math.PI / 2); return g; }), glowMat('#ffffff', { map: starwellTexture(), opacity: op })); m.scale.setScalar(r); m.userData.sharedGeometry = true; return m; };
  const d1 = mkDisc(1.18, 1), d2 = mkDisc(0.9, 0.8);
  d1.position.y = 0.67; d2.position.y = 0.7;
  const motes = new THREE.Group();
  for (let i = 0; i < 6; i++) { const m = glowMesh('well:mote', () => new THREE.OctahedronGeometry(0.06, 0), i % 2 ? '#ffe9a8' : '#c9b8ff', 1); m.position.set(Math.sin(i * 1.05) * (0.5 + (i % 3) * 0.22), 1.1 + (i % 4) * 0.28, Math.cos(i * 1.05) * (0.5 + (i % 3) * 0.22)); motes.add(m); }
  const beam = glowMesh('well:beam', () => { const g = new THREE.CylinderGeometry(0.45, 0.95, 9, 16, 1, true); g.translate(0, 5.1, 0); return g; }, '#a898ff', 0.1);
  const h = halo('#b9a8ff', 3.2, 0.35);
  h.position.y = 1.0;
  root.add(d1, d2, motes, beam, h);
  let call = 0;
  return finishProp(root, 1.4, 2.0, { idle: () => { call = 0; beam.visible = false; }, call: () => { call = 1; beam.visible = true; } }, (dt, t) => {
    const sp2 = call ? 3.2 : 0.3;
    d1.rotation.y += dt * sp2; d2.rotation.y -= dt * sp2 * 1.7;
    motes.rotation.y += dt * (call ? 2.6 : 0.5);
    motes.position.y = call ? Math.min(2.5, root.userData.stateT * 0.9) : damp(motes.position.y, 0, 3, dt);
    if (call) { const k = Math.min(1, root.userData.stateT * 2); beam.scale.set(k, 1, k); beam.rotation.y += dt; }
    h.scale.setScalar((call ? 4.6 : 3.2) + 0.3 * Math.sin(t * 2.4));
    faceCam(h);
  }, 0.04, 'idle');
}

function propBoard() {
  const root = new THREE.Group();
  root.add(mk('board:body', () => {
    const p = [bx(WOOD_D, 0.17, 2.5, 0.17, -0.98, 1.2, 0), bx(WOOD_D, 0.17, 2.5, 0.17, 0.98, 1.2, 0), bx(WOOD, 2.0, 1.35, 0.1, 0, 1.55, 0), bx(WOOD_D, 2.1, 0.1, 0.14, 0, 2.25, 0), bx(WOOD_D, 2.1, 0.1, 0.14, 0, 0.86, 0),
      gable('#d9603f', 2.6, 0.8, 0.36, 0, 2.42, 0), bx(WOOD_D, 0.5, 0.06, 0.06, 1.25, 2.3, 0.2)];
    const notes = [[-0.62, 1.82, 0.12, CREAM], [-0.1, 1.7, -0.08, '#ffe9a8'], [0.5, 1.84, 0.06, CREAM], [-0.4, 1.24, -0.05, '#d8f0ff'], [0.3, 1.2, 0.1, CREAM], [0.72, 1.3, -0.12, '#ffd8e0']];
    notes.forEach((n, i) => p.push(bx(n[3], 0.4, 0.48, 0.02, n[0], n[1], 0.065, 0, 0, n[2]), sp(['#ff6a3d', '#3fa7ff', '#7be06a'][i % 3], 0.035, n[0], n[1] + 0.19, 0.085, 1, 1, 1, 0), bx('#8a84a0', 0.26, 0.02, 0.022, n[0], n[1] + 0.04, 0.067, 0, 0, n[2]), bx('#8a84a0', 0.2, 0.02, 0.022, n[0] - 0.02, n[1] - 0.06, 0.067, 0, 0, n[2])));
    return mergeGeometries(p);
  }));
  const lan = meshOf(cached('board:lan', () => mergeGeometries([sp(null, 0.14, 1.45, 2.02, 0.2, 1, 1.25, 1)])), EM('#fff3d0', '#ffd070', 0.8));
  const h = halo('#ffd27a', 0.9, 0.4);
  h.position.set(1.45, 2.02, 0.2);
  root.add(lan, h);
  return finishProp(root, 0.7, 2.7, { idle: NOOP }, () => { h.scale.setScalar(0.5 + 0.7 * U.night.value); faceCam(h); }, 0.035, 'idle');
}

// gather models: base (always) + fruit (hidden when depleted). mat = material of the fruit mesh.
const GATHER_MODELS = {
  iris: () => ({ r: 0, h: 0.88, glow: '#dcb0ff',
    base: () => {
      const leaves = [];
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6;
        leaves.push(co(i % 2 ? '#499960' : '#78bf73', .055, .65, 4, .14*Math.sin(a), .26, .14*Math.cos(a), .46*Math.cos(a), 0, -.46*Math.sin(a)));
      }
      return leaves;
    },
    fruit: () => {
      const petals = [];
      for (const [x,y,z] of [[-.14,.76,0],[.16,.57,.08],[.04,.67,-.16]]) {
        petals.push(cy('#479564',.015,.024,y,5,x,y/2,z));
        for (let i=0;i<3;i++) {
          const a=i*TAU/3, dx=Math.sin(a), dz=Math.cos(a);
          petals.push(sp('#8038cb',.092,x+dx*.112,y,z+dz*.112,1,.6,1,1),
            sp('#bc81fa',.065,x-dx*.049,y+.089,z-dz*.049,1,1.85,1,1),
            sp('#ffcb53',.032,x+dx*.085,y+.05,z+dz*.085,1,.65,1,0));
        }
      }
      return petals;
    } }),
  berryBush: () => ({ r: 0, h: 1.0,
    base: () => [sp('#4fae5a', 0.5, 0, 0.42, 0, 1, 0.85, 1), sp('#6fcf6a', 0.38, 0.38, 0.36, 0.14, 1, 0.85, 1), sp('#3f9a50', 0.36, -0.34, 0.32, -0.16, 1, 0.85, 1), cy(WOOD_D, 0.05, 0.07, 0.3, 5, 0, 0.12, 0)],
    fruit: () => { const p = []; for (let i = 0; i < 8; i++) { const a = i * 0.9; p.push(sp(i % 3 ? '#ffb03a' : '#ffd86a', 0.085, Math.sin(a) * (0.36 + (i % 2) * 0.16), 0.42 + Math.sin(i * 2.1) * 0.24, Math.cos(a) * (0.36 + (i % 2) * 0.12), 1, 1, 1, 1)); } return p; } }),
  wheat: () => ({ r: 0, h: 1.1,
    base: () => { const p = []; for (let i = 0; i < 7; i++) p.push(bx('#c9a85a', 0.03, 0.22, 0.03, Math.sin(i * 2.4) * 0.25, 0.1, Math.cos(i * 2.4) * 0.25, 0.1 * Math.sin(i), 0, 0.1 * Math.cos(i))); return p; },
    fruit: () => { const p = []; for (let i = 0; i < 10; i++) { const a = i * 2.4, r = 0.08 + (i % 4) * 0.08, x = Math.sin(a) * r, z = Math.cos(a) * r, h = 0.75 + (i % 3) * 0.12; p.push(bx('#e8c860', 0.028, h, 0.028, x, h / 2, z, Math.cos(a) * 0.08, 0, -Math.sin(a) * 0.08), sp('#f4dc80', 0.06, x + Math.sin(a) * 0.05, h + 0.08, z + Math.cos(a) * 0.05, 1, 2.2, 1, 0)); } return p; } }),
  nest: () => ({ r: 0, h: 0.69,
    base: () => {
      const bed = [cy('#674232', .43, .29, .26, 12, 0, .1, 0),
        tor('#996038', .386, .097, 0, .18, 0, Math.PI / 2),
        tor('#e7b964', .365, .058, 0, .27, 0, Math.PI / 2)];
      for (let i = 0; i < 14; i++) {
        const a = i * TAU / 14, x = Math.sin(a), z = Math.cos(a);
        bed.push(bx(i % 2 ? '#f2cd80' : '#b97c3c', .36, .042, .047, x * .41, .22, z * .41, 0, a, .36));
        if (i % 3 === 0) bed.push(co('#95be53', .1, .42, 5, x * .47, .14, z * .47, 1.06, a, 0));
      }
      return bed;
    },
    fruit: () => {
      const eggs = [];
      for (const side of [-1, 1]) {
        const x = side * .155, z = side * .043;
        eggs.push(sp(side < 0 ? '#fff4d5' : '#bbefea', .151, x, .405, z, 1, 1.32, 1, 2));
        for (let i = 0; i < 7; i++) {
          const a = side + i * 2.4, y = .15 + .11 * i, r = .149 * Math.cos(y);
          eggs.push(sp('#9c633f', i % 2 ? .018 : .024, x + r * Math.sin(a), .405 + .197 * Math.sin(y), z + r * Math.cos(a), 1, 1, 1, 0));
        }
      }
      return eggs;
    } }),
  pineCone: () => ({ r: 0, h: 1.2,
    base: () => [cy(WOOD_D, 0.07, 0.1, 0.5, 5, 0, 0.25, 0), co('#2f8f7a', 0.42, 0.6, 6, 0, 0.62, 0), co('#3fa58a', 0.3, 0.5, 6, 0, 0.98, 0)],
    fruit: () => [sp('#7a6a8a', 0.12, 0.34, 0.14, 0.1, 1, 1.5, 1, 0), sp('#8a7a6a', 0.11, -0.26, 0.13, 0.26, 1, 1.5, 1, 0), sp('#7a6a8a', 0.1, -0.05, 0.12, -0.38, 1, 1.5, 1, 0)] }),
  hive: () => ({ r: 0, h: 1.7,
    base: () => [cy(WOOD_D, 0.06, 0.1, 1.7, 5, 0, 0.85, 0, 0, 0, 0.08), cy(WOOD_D, 0.04, 0.06, 0.7, 5, 0.22, 1.5, 0, 0, 0, -0.9)],
    fruit: () => [sp('#e8b84a', 0.2, 0.42, 1.42, 0, 1, 0.7, 1), sp('#d8a03a', 0.25, 0.42, 1.24, 0, 1, 0.7, 1), sp('#e8b84a', 0.23, 0.42, 1.05, 0, 1, 0.7, 1), sp('#d8a03a', 0.16, 0.42, 0.9, 0, 1, 0.7, 1), sp('#3a2a20', 0.05, 0.42, 1.14, 0.22, 1, 1, 0.5, 0), sp('#ffd86a', 0.05, 0.36, 0.76, 0.05, 1, 1.8, 1, 0)] }),
  glowcap: () => ({ r: 0, h: 0.7, mat: EM('#58d0c0', '#3af0d0', 0.9), glow: '#7af7e0',
    base: () => [cy('#d8e8e0', 0.05, 0.07, 0.42, 5, 0, 0.2, 0), cy('#d8e8e0', 0.04, 0.06, 0.3, 5, 0.22, 0.14, 0.08), cy('#d8e8e0', 0.035, 0.05, 0.22, 5, -0.16, 0.1, -0.14)],
    fruit: () => [sp(null, 0.2, 0, 0.44, 0, 1, 0.55, 1), sp(null, 0.14, 0.22, 0.31, 0.08, 1, 0.55, 1), sp(null, 0.11, -0.16, 0.23, -0.14, 1, 0.55, 1)] }),
  lotus: () => ({ r: 0, h: 0.4,
    base: () => [cy('#5fc890', 0.46, 0.46, 0.03, 10, 0, 0.02, 0), cy('#48b07c', 0.26, 0.26, 0.03, 8, 0.5, 0.02, 0.3)],
    fruit: () => { const p = [sp('#ffe27a', 0.07, 0, 0.16, 0, 1, 1, 1, 0)]; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; p.push(co(i % 2 ? '#ffb3d1' : '#ffe6f0', 0.075, 0.3, 4, Math.sin(a) * 0.12, 0.16, Math.cos(a) * 0.12, Math.cos(a) * 0.75, 0, -Math.sin(a) * 0.75)); } return p; } }),
  fishRipple: () => ({ r: 0, h: 0.4, fish: true,
    base: () => [cy('#4fa8e0', 0.62, 0.62, 0.03, 12, 0, 0.02, 0), cy('#7fd0f0', 0.4, 0.4, 0.034, 10, 0.05, 0.022, 0.05), sp(PSD, 0.15, 0.6, 0.05, 0.2, 1, 0.6, 1, 0), sp(PS, 0.12, -0.52, 0.04, -0.34, 1, 0.6, 1, 0), sp(PSD, 0.1, -0.2, 0.04, 0.6, 1, 0.6, 1, 0)],
    fruit: () => [sp('#cfe0f0', 0.11, 0, 0, 0, 0.5, 0.8, 2.0), co('#9fc0e0', 0.1, 0.16, 4, 0, 0, -0.26, -Math.PI / 2, 0, 0), sp('#1a1830', 0.018, 0.05, 0.03, 0.14, 1, 1, 1, 0)] }),
  emberroot: () => ({ r: 0, h: 0.6, mat: EM('#ff8a3a', '#ff6a2a', 1.0), glow: '#ff8a3a',
    base: () => [rock(101, '#4a3038', '#6a4a52', 0.36, 0, 0.1, 0, 1.3, 0.6, 1.1, 0, 0), co('#3a2a30', 0.06, 0.4, 4, 0.2, 0.3, 0.1, 0.3, 0, -0.5), co('#3a2a30', 0.06, 0.36, 4, -0.22, 0.28, -0.05, -0.2, 0, 0.6)],
    fruit: () => [co(null, 0.07, 0.34, 5, 0, 0.34, 0.05), co(null, 0.055, 0.26, 5, 0.16, 0.26, -0.14, -0.4, 0, -0.3), co(null, 0.05, 0.22, 5, -0.15, 0.24, 0.16, 0.4, 0, 0.3)] }),
  pepperBush: () => ({ r: 0, h: 0.9,
    base: () => { const p = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; p.push(cy('#3a2e30', 0.02, 0.035, 0.8, 4, Math.sin(a) * 0.14, 0.38, Math.cos(a) * 0.14, Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4), sp('#5a6a48', 0.1, Math.sin(a) * 0.3, 0.7, Math.cos(a) * 0.3, 1, 0.5, 1, 0)); } return p; },
    fruit: () => { const p = []; for (let i = 0; i < 7; i++) { const a = i * 1.4; p.push(co(i % 2 ? '#8a2a2a' : '#2a2228', 0.045, 0.16, 4, Math.sin(a) * 0.26, 0.48 + (i % 3) * 0.08, Math.cos(a) * 0.26, Math.PI, 0, 0)); } return p; } }),
  frostmint: () => ({ r: 0, h: 0.6,
    base: () => [cy('#9ac8c0', 0.02, 0.03, 0.3, 4, 0, 0.15, 0), cy('#9ac8c0', 0.02, 0.03, 0.24, 4, 0.14, 0.12, 0.06, 0, 0, -0.4), sp('#ffffff', 0.16, 0, 0.03, 0, 1.4, 0.3, 1.4, 0)],
    fruit: () => { const p = []; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; p.push(sp(i % 2 ? '#bff0e8' : '#8fe0d0', 0.1, Math.sin(a) * 0.16, 0.3 + (i % 3) * 0.08, Math.cos(a) * 0.16, 0.6, 0.25, 1.3, 0)); } p.push(co('#ffffff', 0.04, 0.16, 4, 0, 0.5, 0), co('#e6fbff', 0.03, 0.12, 4, 0.12, 0.44, 0.05)); return p; } }),
  pearTree: () => ({ r: 0.35, h: 2.7,
    base: () => [cy('#5a5068', 0.1, 0.17, 1.4, 6, 0, 0.7, 0, 0, 0, 0.06), cy('#5a5068', 0.05, 0.08, 0.7, 5, 0.25, 1.5, 0, 0, 0, -0.7), sp('#a8d8f0', 0.75, 0, 2.0, 0, 1, 0.8, 1), sp('#dff3ff', 0.55, 0.4, 2.35, 0.1, 1, 0.8, 1), sp('#ffffff', 0.4, -0.3, 2.45, -0.1, 1, 0.6, 1)],
    fruit: () => [sp('#bfe8ff', 0.11, 0.5, 1.5, 0.3, 1, 1.3, 1), sp('#d8f4ff', 0.1, -0.45, 1.56, 0.25, 1, 1.3, 1), sp('#bfe8ff', 0.1, 0.1, 1.42, -0.6, 1, 1.3, 1), sp('#d8f4ff', 0.1, -0.2, 1.46, 0.62, 1, 1.3, 1)] }),
  oreVein: () => ({ r: 0.7, h: 1.1, mat: EM('#9fb8d8', '#6f9cff', 0.45), glow: '#9fc8ff',
    base: () => [rock(111, '#7f7a9c', '#a9a4c0', 0.7, 0, 0.3, 0, 1.1, 0.85, 1, 0, 1), rock(112, '#6a6686', '#a9a4c0', 0.4, 0.55, 0.18, 0.3, 1, 0.8, 1.2, 1, 0)],
    fruit: () => [co(null, 0.12, 0.42, 5, 0.1, 0.9, 0.1, 0.2, 0, -0.2), co(null, 0.1, 0.34, 5, -0.3, 0.72, 0.25, 0.5, 0, 0.5), co(null, 0.09, 0.3, 5, 0.42, 0.6, -0.1, -0.3, 0, -0.8), co(null, 0.08, 0.26, 5, -0.05, 0.75, -0.4, -0.7, 0, 0.1)] }),
  generic: () => ({ r: 0, h: 0.7,
    base: () => [sp('#4fae5a', 0.36, 0, 0.3, 0, 1, 0.8, 1), cy(WOOD_D, 0.04, 0.06, 0.2, 5, 0, 0.1, 0)],
    fruit: () => [sp('#ffd86a', 0.1, 0.1, 0.62, 0.05, 1, 1, 1, 0), sp('#ffd86a', 0.08, -0.2, 0.5, 0.1, 1, 1, 1, 0)] }),
};
function propGather(o) {
  const name = o && GATHER_MODELS[o.model] ? o.model : 'generic', def = GATHER_MODELS[name]();
  const root = new THREE.Group();
  root.add(mk('g:' + name + ':b', () => mergeGeometries(def.base())));
  const fruit = meshOf(cached('g:' + name + ':f', () => mergeGeometries(def.fruit())), def.mat || VC);
  const fg = new THREE.Group();
  fg.add(fruit);
  root.add(fg);
  const tw = halo(def.glow || '#fff3c0', 0.5, 0.55);
  tw.position.y = def.h * 0.8;
  root.add(tw);
  let rings = null;
  if (def.fish) {
    rings = [0, 1].map(() => glowMesh('g:ripple', () => { const g = new THREE.RingGeometry(0.84, 1, 20); g.rotateX(-Math.PI / 2); return g; }, '#ffffff', 0.5));
    rings.forEach((r) => { r.position.y = 0.05; root.add(r); });
  }
  const ph = (propSeq++) * 1.3;
  return finishProp(root, def.r, def.h, { ready: () => { fg.visible = true; tw.visible = true; }, depleted: () => { fg.visible = false; tw.visible = false; } }, (dt, t) => {
    if (rings) for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i * 0.5 + ph) % 1, s = 0.1 + u * 0.5; rings[i].scale.set(s, 1, s); rings[i].visible = u < 0.9; }
    if (!fg.visible) return;
    if (def.fish) { // the fish hops out of its pool now and then
      const u = (t * 0.45 + ph) % 1, j = u < 0.3 ? Math.sin(u / 0.3 * Math.PI) : 0;
      fg.position.set(Math.sin(ph) * 0.15, -0.12 + j * 0.5, Math.cos(ph) * 0.15);
      fg.rotation.set(-Math.cos(u / 0.3 * Math.PI) * (u < 0.3 ? 0.9 : 0), ph, 0);
    } else if (name === 'nest') {
      const beat = (t + ph) % 5;
      fg.rotation.z = beat < .55 ? .055 * Math.sin(beat * TAU * 2 / .55) : 0;
    } else if (def.glow) fg.scale.setScalar(1 + 0.05 * Math.sin(t * 2.5 + ph));
    const tk = Math.max(0, Math.sin(t * 1.6 + ph));
    tw.scale.setScalar(0.12 + 0.55 * tk * tk * tk);
    faceCam(tw);
  }, 0.03, 'ready');
}

function propPickup(o) {
  const c = (o && o.color) || '#ffd27a';
  const root = new THREE.Group(), body = new THREE.Group();
  const core = new THREE.Mesh(_ICO[1], glowMat(c, { opacity: 0.95 }));
  core.scale.setScalar(0.13);
  const h = halo(c, 0.75, 0.7);
  body.add(core, h);
  root.add(body);
  const ph = (propSeq++) * 0.9;
  return finishProp(root, 0, 0.5, { idle: NOOP }, (dt, t) => {
    body.position.y = 0.22 + Math.abs(Math.sin(t * 4 + ph)) * 0.2;
    core.rotation.y += dt * 4;
    h.scale.setScalar(0.7 + 0.12 * Math.sin(t * 7 + ph));
    faceCam(h);
  }, 0.02, 'idle');
}

function propQuestObject(o) {
  const model = o && o.model;
  const root = new THREE.Group();
  if (model === 'brollyCrate') {
    root.add(mk('qo:crate', () => mergeGeometries([bx(WOOD, 1.0, 0.8, 1.0, 0, 0.4, 0), bx(WOOD_D, 1.06, 0.1, 1.06, 0, 0.08, 0), bx(WOOD_D, 1.06, 0.1, 1.06, 0, 0.74, 0),
      bx(WOOD_D, 0.1, 0.8, 1.06, -0.48, 0.4, 0), bx(WOOD_D, 0.1, 0.8, 1.06, 0.48, 0.4, 0), bx('#6f5fd0', 0.36, 0.3, 0.02, 0, 0.42, 0.51), sp('#fff27a', 0.07, 0, 0.42, 0.52, 1, 1, 0.3, 0)])));
    const lid = mk('qo:crateLid', () => mergeGeometries([bx(WOOD, 1.04, 0.08, 1.04, 0, 0, 0.52), bx(WOOD_D, 0.12, 0.1, 1.06, -0.3, 0.01, 0.52), bx(WOOD_D, 0.12, 0.1, 1.06, 0.3, 0.01, 0.52)]));
    lid.position.set(0, 0.84, -0.52);
    const brolly = mk('qo:brolly', () => mergeGeometries([cy('#4b2a8f', 0.03, 0.03, 1.3, 5, 0, 0.65, 0), co('#c18bff', 0.16, 0.9, 8, 0, 0.6, 0, Math.PI, 0, 0), sp('#fff27a', 0.05, 0, 0.12, 0, 1, 1.6, 1, 0),
      tor('#4b2a8f', 0.09, 0.03, 0.09, 1.3, 0, 0, 0, 0, 4, 8, Math.PI)]));
    brolly.position.set(0.15, 0.5, 0.1);
    brolly.rotation.set(0.2, 0, -0.3);
    const h = halo('#c18bff', 1.2, 0.4);
    h.position.y = 1.5;
    root.add(lid, brolly, h);
    let open = false;
    const use = () => { open = true; brolly.visible = false; h.visible = false; };
    return finishProp(root, 0.6, 1.9, { idle: () => { open = false; brolly.visible = true; h.visible = true; }, used: use, open: use }, (dt, t) => {
      lid.rotation.x = damp(lid.rotation.x, open ? -1.6 : -0.22, 6, dt);
      if (h.visible) { h.scale.setScalar(1.1 + 0.25 * Math.sin(t * 3)); faceCam(h); }
    }, 0.035, 'idle');
  }
  if (model === 'lampmoth') {
    const body = new THREE.Group(), fl = new THREE.Group();
    fl.add(meshOf(cached('qo:mothBody', () => mergeGeometries([sp(null, 0.07, 0, 0, 0, 1, 1, 1.9), sp(null, 0.06, 0, 0.02, 0.14, 1, 1, 1, 0)])), EM('#fff3c0', '#ffd27a', 0.9)));
    fl.add(mk('qo:mothBits', () => mergeGeometries([bx(INK, 0.01, 0.01, 0.12, 0.03, 0.06, 0.22, 0.5, 0.3, 0), bx(INK, 0.01, 0.01, 0.12, -0.03, 0.06, 0.22, 0.5, -0.3, 0), sp(INK, 0.016, 0.035, 0.035, 0.18, 1, 1, 1, 0), sp(INK, 0.016, -0.035, 0.035, 0.18, 1, 1, 1, 0)])));
    const wings = [-1, 1].map((s) => {
      const g = new THREE.Group();
      const m = meshOf(cached('qo:mothWing' + s, () => mergeGeometries([sp('#ffe9a8', 0.17, s * 0.17, 0, 0.03, 1, 0.07, 0.75, 1), sp('#ffc06a', 0.1, s * 0.13, 0, -0.12, 1, 0.07, 0.75, 1), sp('#ff8fb0', 0.035, s * 0.2, 0.012, 0.05, 1, 0.3, 1, 0)])), VC);
      g.add(m); fl.add(g);
      return g;
    });
    const h = halo('#ffd27a', 0.9, 0.6);
    body.add(fl, h);
    root.add(body);
    const ph = (propSeq++) * 2.3;
    const hide = () => { body.visible = false; };
    return finishProp(root, 0, 0.5, { idle: () => { body.visible = true; }, used: hide, open: hide }, (dt, t) => {
      if (!body.visible) return;
      const f = Math.sin(t * 24 + ph) * 0.9;
      wings[0].rotation.z = -f; wings[1].rotation.z = f;
      fl.position.set(Math.sin(t * 1.3 + ph) * 0.35, Math.sin(t * 2.7 + ph) * 0.16, Math.cos(t * 1.7 + ph) * 0.35);
      fl.rotation.y = Math.atan2(Math.cos(t * 1.3 + ph) * 1.3, -Math.sin(t * 1.7 + ph) * 1.7);
      h.position.copy(fl.position);
      h.scale.setScalar(0.8 + 0.15 * Math.sin(t * 5));
      faceCam(h);
    }, 0.012, 'idle');
  }
  if (model === 'reedPile') {
    const heap = mk('qo:reeds', () => {
      const p = [sp('#8a9a5a', 0.75, 0, 0.14, 0, 1.2, 0.42, 1, 1)], rr = makeRng(71);
      for (let i = 0; i < 14; i++) p.push(cy(i % 2 ? '#a8b06a' : '#7f8f4f', 0.03, 0.04, rr.range(1.2, 1.9), 4, rr.range(-0.4, 0.4), 0.3 + rr() * 0.28, rr.range(-0.3, 0.3), Math.PI / 2 + rr.range(-0.2, 0.2), 0, rr() * 3));
      p.push(bx('#6a4a3a', 0.07, 0.3, 0.07, 0.75, 0.42, 0.3, 0, 0, 1.2), bx('#6a4a3a', 0.07, 0.3, 0.07, -0.7, 0.4, -0.2, 0, 0, -1.1));
      return mergeGeometries(p);
    });
    const shiny = meshOf(cached('qo:shiny', () => mergeGeometries([sp(null, 0.08, 0.2, 0.62, 0.1, 1, 1, 1, 0), sp(null, 0.06, -0.3, 0.52, -0.1, 1, 0.4, 1, 0), tor(null, 0.08, 0.02, 0.0, 0.6, -0.25, 1.2, 0, 0.4, 4, 8), bx(null, 0.1, 0.03, 0.16, -0.1, 0.62, 0.28, 0.3, 0.6, 0)])), EM('#ffe08a', '#ffd04a', 0.8));
    const h = halo('#fff3c0', 0.6, 0.6);
    h.position.set(0.1, 0.75, 0.1);
    root.add(heap, shiny, h);
    const use = () => { shiny.visible = false; h.visible = false; heap.scale.set(1.1, 0.6, 1.1); };
    return finishProp(root, 0.6, 0.9, { idle: () => { shiny.visible = true; h.visible = true; heap.scale.set(1, 1, 1); }, used: use, open: use }, (dt, t) => {
      if (!h.visible) return;
      const k = Math.max(0, Math.sin(t * 2.2));
      h.scale.setScalar(0.15 + 0.7 * k * k);
      faceCam(h);
    }, 0.035, 'idle');
  }
  if (model === 'crownGate') {
    // two stone leaves, 3.5 m each, hinged on the outside; round sockets for the two Sigils near the seam
    const S0 = '#c8c2d6', S1 = '#9a94b4', S2 = '#e0dcec';
    const leaves = [-1, 1].map((s) => {
      const g = new THREE.Group();
      g.position.x = s * 3.5;
      g.add(mk('qo:gate' + s, () => mergeGeometries([
        bx(S1, 3.46, 9.6, 0.55, -s * 1.75, 1.9, 0), bx(S0, 2.7, 5.6, 0.62, -s * 1.75, 3.3, 0), bx(S2, 3.3, 0.3, 0.66, -s * 1.75, 6.35, 0), bx(S2, 3.3, 0.3, 0.66, -s * 1.75, 0.3, 0),
        bx(S2, 0.26, 6.2, 0.66, -s * 0.2, 3.3, 0), tor(S2, 0.48, 0.1, -s * 2.55, 2.5, 0.33, 0, 0, 0, 5, 14), cy('#3a3458', 0.4, 0.4, 0.08, 14, -s * 2.55, 2.5, 0.31, Math.PI / 2, 0, 0),
      ])));
      g.add(glowMesh('qo:gateLines' + s, () => mergeGeometries([bx(null, 0.05, 2.0, 0.02, -s * 1.3, 4.6, 0.33, 0, 0, s * 0.5), bx(null, 0.05, 1.5, 0.02, -s * 2.0, 4.9, 0.33, 0, 0, -s * 0.7), bx(null, 0.05, 1.3, 0.02, -s * 1.5, 1.4, 0.33, 0, 0, s * 0.9),
        sp(null, 0.09, -s * 0.85, 5.45, 0.33, 1, 1, 0.3, 0), sp(null, 0.07, -s * 1.75, 3.9, 0.33, 1, 1, 0.3, 0), sp(null, 0.07, -s * 2.65, 5.35, 0.33, 1, 1, 0.3, 0), sp(null, 0.07, -s * 2.1, 1.0, 0.33, 1, 1, 0.3, 0)]), '#c9b8ff', 0.55));
      root.add(g);
      return g;
    });
    const sig = [['#ff6a3d', -1], ['#7fd8ff', 1]].map(([c, s]) => {
      const m = glowMesh('qo:sigil', () => { const g = new THREE.CircleGeometry(0.36, 14); return g; }, c, 0.95), hh = halo(c, 1.6, 0.6);
      m.position.set(-s * 2.55, 2.5, 0.37); hh.position.set(-s * 2.55, 2.5, 0.5);
      leaves[s < 0 ? 0 : 1].add(m, hh);
      return [m, hh];
    });
    let lit = false, target = 0;
    const setLit = (on) => { lit = on; for (const s of sig) { s[0].visible = on; s[1].visible = on; } };
    return finishProp(root, 0, 6.6, { idle: () => { setLit(false); target = 0; }, used: () => { setLit(true); target = 0; }, open: () => { setLit(true); target = 1.85; } }, (dt, t) => {
      const a = damp(leaves[1].rotation.y, target, 1.1, dt);
      leaves[1].rotation.y = a; leaves[0].rotation.y = -a;
      if (lit) for (const s of sig) { s[1].scale.setScalar(1.5 + 0.25 * Math.sin(t * 3)); faceCam(s[1]); }
    }, 0.06, 'idle');
  }
  // unknown model: a small glowing marker stone
  root.add(mk('qo:marker', () => mergeGeometries([cy(PSD, 0.3, 0.4, 0.5, 6, 0, 0.25, 0), sp(GOLD, 0.14, 0, 0.7, 0, 1, 1.4, 1, 0)])));
  const body = root.children[0];
  const hide = () => { body.visible = false; };
  return finishProp(root, 0.4, 0.9, { idle: () => { body.visible = true; }, used: hide, open: hide }, null, 0.03, 'idle');
}

function propPackSnail() {
  const root = new THREE.Group(), SH = '#d98a5a', CR = '#f0c08a', BD = '#bfe0a8';
  // all of it lies a little into the grass: the belly is round, and its ends would hang in the air
  const all = new THREE.Group(); all.position.y = -0.07; root.add(all);
  const body = mk('snail:body', () => {
    const p = [sp(BD, 0.56, 0, 0.3, 0.45, 0.82, 0.55, 2.3), sp(BD, 0.3, 0, 0.46, 1.36, 1, 0.8, 1), sp(lighten(BD, 0.3), 0.5, 0, 0.14, 0.4, 0.95, 0.2, 2.4, 1),
      sp(SH, 1.0, 0, 1.3, -0.25, 0.78, 1, 1, 2)];
    for (const s of [-1, 1]) p.push(tor(CR, 0.62, 0.1, s * 0.74, 1.3, -0.25, 0, Math.PI / 2, 0, 5, 16), tor(CR, 0.34, 0.09, s * 0.8, 1.3, -0.25, 0, Math.PI / 2, 0, 5, 12), sp(darken(SH, 0.2), 0.14, s * 0.84, 1.3, -0.25, 0.5, 1, 1, 0));
    // the load: crates, bedroll, straps, a little flag
    p.push(bx(WOOD, 0.8, 0.5, 0.7, 0, 2.5, -0.3, 0, 0.1, 0), bx(WOOD_D, 0.55, 0.42, 0.5, 0.1, 2.95, -0.35, 0, 0.5, 0), cy('#d0609a', 0.17, 0.17, 0.9, 8, 0, 2.42, 0.3, 0, 0, Math.PI / 2), cy('#3fb8b0', 0.14, 0.14, 0.8, 8, 0, 2.38, -0.92, 0, 0, Math.PI / 2),
      tor(ROPE, 1.03, 0.035, 0, 1.3, -0.25, 0, 0, 0, 4, 18), tor(ROPE, 1.03, 0.035, 0, 1.3, -0.25, 0, 0, 0.9, 4, 18),
      cy(WOOD_D, 0.03, 0.04, 1.3, 5, 0.25, 3.0, -0.9), bx('#ffd84a', 0.4, 0.26, 0.02, 0.46, 3.5, -0.9), cy(WOOD_D, 0.03, 0.03, 0.5, 4, -0.5, 3.15, -0.5, 0, 0, 0.5));
    return mergeGeometries(p);
  });
  all.add(body);
  // the head: its own piece, so it can stretch, look about and nod. It turns about the neck, inside the body.
  const head = new THREE.Group(); head.position.set(0, 0.5, 1.2); all.add(head);
  head.add(mk('snail:head', () => mergeGeometries([sp(BD, 0.4, 0, 0.16, 0.35, 1, 0.95, 1), bx(INK, 0.22, 0.03, 0.03, 0, 0.06, 0.72), sp('#ff9ab0', 0.07, 0.2, 0.1, 0.66, 1, 0.6, 0.4, 0), sp('#ff9ab0', 0.07, -0.2, 0.1, 0.66, 1, 0.6, 0.4, 0)])));
  const stalks = [-1, 1].map((s) => {
    const g = new THREE.Group();
    g.position.set(s * 0.18, 0.45, 0.4);
    g.add(mk('snail:stalk', () => mergeGeometries([cy(BD, 0.045, 0.06, 0.62, 6, 0, 0.3, 0), sp('#ffffff', 0.13, 0, 0.68, 0, 1, 1, 1), sp(INK, 0.06, 0, 0.67, 0.1, 1, 1, 0.5, 0), sp(BD, 0.135, 0, 0.71, -0.005, 1, 0.75, 1)])));
    g.rotation.z = -s * 0.25;
    head.add(g);
    return g;
  });
  const lan = meshOf(cached('snail:lan', () => mergeGeometries([sp(null, 0.12, -0.74, 3.0, -0.5, 1, 1.25, 1)])), EM('#fff3d0', '#ffd070', 0.9));
  const h = halo('#ffd27a', 0.9, 0.5);
  h.position.set(-0.74, 3.0, -0.5);
  const load = new THREE.Group(); load.add(lan, h); all.add(load);
  return finishProp(root, 1.3, 3.3, { idle: NOOP }, (dt, t) => {
    // slow, like a snail: a long breath, now and then a stretch forward and a look round, and the load leans after it
    const long = Math.max(0, Math.sin(t * 0.31)) ** 3, look = Math.sin(t * 0.23) * Math.sin(t * 0.37 + 1), lean = 0.02 * Math.sin(t * 0.6);
    head.position.z = 1.2 + 0.16 * long; head.position.y = 0.5 + 0.07 * long; head.rotation.y = look * 0.38; head.rotation.x = 0.05 * Math.sin(t * 0.9) - 0.16 * long;
    body.rotation.z = load.rotation.z = lean; body.rotation.x = load.rotation.x = -0.015 * long;
    stalks[0].rotation.x = Math.sin(t * 0.8) * 0.18 + 0.1; stalks[1].rotation.x = Math.sin(t * 0.8 + 1.1) * 0.18 + 0.1;
    stalks[0].rotation.z = 0.25 + Math.sin(t * 0.5) * 0.08; stalks[1].rotation.z = -0.25 + Math.sin(t * 0.6) * 0.08;
    body.scale.y = load.scale.y = 1 + 0.018 * Math.sin(t * 1.2);
    faceCam(h);
  }, 0.045, 'idle');
}

const PROP_BUILDERS = {
  waypoint: propWaypoint, chest: propChest, shard: propShard, shrine: propShrine, pillar: propPillar, totem: propTotem, mote: propMote, loom: propLoom,
  cookpot: propCookpot, anvil: propAnvil, starAltar: propStarAltar, board: propBoard, gather: propGather, pickup: propPickup, questObject: propQuestObject, packSnail: propPackSnail,
};

/**
 * Create a landmark prop (CONTRACT §10.3 table). Returns a new outlined THREE.Object3D with its base at the origin,
 * facing +Z, NOT added to the scene. userData: radius, height, state, setState(name), tick(dt, t).
 * Unknown kinds return a small marker stone so callers never get null.
 */
export function makeProp(kind, opts) {
  const fn = PROP_BUILDERS[kind];
  let obj = null;
  try { obj = fn ? fn(opts || {}) : null; } catch (err) { console.error('[world] makeProp(' + kind + ') failed:', err); }
  if (!obj) {
    obj = new THREE.Group();
    try { obj.add(mk('prop:fallback', () => mergeGeometries([cy(PSD, 0.3, 0.4, 0.5, 6, 0, 0.25, 0), sp(GOLD, 0.14, 0, 0.7, 0, 1, 1.4, 1, 0)]))); } catch (e) { /* headless */ }
    finishProp(obj, 0.4, 0.9, { idle: NOOP }, null, 0.03, 'idle');
  }
  obj.name = 'prop:' + kind;
  obj.userData.kind = kind;
  return obj;
}

// -----------------------------------------------------------------------------
// 9. Module interface: init / update / quality / map
// -----------------------------------------------------------------------------
const QUALITIES = { low: 1, medium: 1, high: 1 };
function step(label, fn) {
  try { fn(); } catch (err) { console.error('[world] ' + label + ' failed:', err); }
}

/** Build the whole world. Needs core.buildTerrain() to have run. Adds its objects to ctx.scene; calls no other module. */
export function init(ctx) {
  if (ready) return;
  scene = ctx.scene; camera = ctx.camera; renderer = ctx.renderer;
  scene.add(islandScenery);
  const q = G.settings && G.settings.quality;
  quality = QUALITIES[q] ? q : 'high';

  VC_GROUND = toonMat('#ffffff', { vertexColors: true, ramp: 'terrain', rim: 0, unique: true });
  VC_GROUND.polygonOffset = true; VC_GROUND.polygonOffsetFactor = -1.5; VC_GROUND.polygonOffsetUnits = -3;
  windowMat = nightEmissive('#8fb4d8', '#ffc870', 0.06, 1.25);
  lampMat = nightEmissive('#fff3d0', '#ffd070', 0.3, 1.0);
  beadMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  glowVC = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });

  step('roads', buildRoads);
  step('terrain colours', buildTerrainColors);
  step('terrain meshes', buildTerrainMeshes);
  // getMapCanvas paints Dream Land the first time its map is shown.
  step('keep list', buildKeepList);
  step('sky', buildSky);
  step('water', () => stage.makeWater(C.SEA_LEVEL));
  step('weather particles', buildWeatherParticles);
  step('village', buildVillage);
  step('temple', buildTemple);
  step('structures', buildStructures);
  step('camps', buildCamps);
  step('updrafts', buildUpdrafts);
  step('glows', buildGlows);
  step('vegetation layout', () => { islandPlants = scatterVegetation(); });
  step('ground contact and lawn', () => {
    for (const s of SHRINES) stage.addClearing({ x: s.x, z: s.z, r: 3.3 });
    for (const y of YARDS) stage.addClearing({ x: y.x, z: y.z, hx: YARD[0], hz: YARD[1], ry: y.yaw, r: 0.8 });
    for (const w of WAYPOINTS) { stage.addClearing({ x: w.x, z: w.z, r: 1.5 }); stage.addOccluder({ x: w.x, z: w.z, r: 1.6, s: 0.5 }); }
    for (const c of CHESTS) stage.addOccluder({ x: c.x, z: c.z, r: 1.5, s: 0.5 });
    for (const b of VILLAGE.buildings) stage.addClearing({ x: b.x, z: b.z, hx: b.w / 2 - 0.9, hz: b.d / 2 - 0.9, ry: b.yaw, r: b.kind === 'loomhouse' ? 2 : 0.9 });
    stage.finishGround();
  });
  step('colliders', finalizeColliders);
  setQuality(quality);

  on('settings:changed', (e) => { if (e && e.key === 'quality') setQuality(e.value); });
  on('game:start', () => {
    const at = freeSpot(G.player.pos.x, G.player.pos.z);
    if (at.x !== G.player.pos.x || at.z !== G.player.pos.z) { G.player.pos.x = G.player.safeX = at.x; G.player.pos.z = G.player.safeZ = at.z; G.player.pos.y = heightAt(at.x, at.z); }
    // the save (or a new game) may have changed the clock, the weather and where the hero stands: resync and announce
    lastPhase = null; biomeT = 0; cullT = 0; lightningT = 6;
    if (!WEATHER[G.env.weather]) G.env.weather = 'clear';
    if (!(G.env.weatherT > 0)) G.env.weatherT = rand.range(WEATHER[G.env.weather].minDur, WEATHER[G.env.weather].maxDur);
    checkPhase(true);
    updateBiome(0, true);
    evWeather.weather = G.env.weather; evWeather.prev = G.env.weather;
    emit('env:weather', evWeather);
  });
  on('player:teleport', () => { biomeT = 0; cullT = 0; });

  ready = true;
  // one silent pass so the very first rendered frame already has its sky, fog, light and env values
  step('first update', () => { tick(0); });
}

let earthSky = false;
function tick(dt) {
  // A weather fade belongs to one world only. Clear the last visible
  // particle batch and flash on both entry and exit, including fast travel.
  // A prepared Earth portrait does not need the island's animation or culling.
  const viewingEarth = !!(G.sys.real || G.sys.loginView);
  if (earthSky !== viewingEarth) {
    earthSky = viewingEarth;
    islandScenery.visible = !earthSky;
    cullT = 0;
    daylight.snap(); paintT = 0;
    wxK = flash = 0; wxType = null;
    flashT = 9; lightningT = 6;
  }
  const mode = G.mode, playing = mode === 'play' || mode === 'dialogue' || mode === 'dead';
  U.time.value += dt;
  updateClock(dt);
  updateBiome(dt, false);
  updateWeather(dt, playing);
  updateSky(dt);
  if (earthSky) return;
  updateCulling(dt);
  updateAnimated(dt);
}

/** Per-frame: clock, weather, sky/light/fog, clouds, grass field, culling, moving scenery. */
export function update(dt) {
  if (!ready) return;
  const d = Number.isFinite(dt) ? clamp(dt, 0, 0.1) : 0;
  try { tick(d); } catch (err) {
    if (!warned) { warned = true; console.error('[world] update failed:', err); }
  }
}

/** 512x512 painted map of the island (north up). px <-> world: x = -600 + px / 512 * 1200, z likewise. */
export function getMapCanvas() {
  if (!mapCanvas) {
    try { buildMapCanvas(); } catch (err) { /* terrain not built yet */ }
    if (!mapCanvas && typeof document !== 'undefined') { mapCanvas = document.createElement('canvas'); mapCanvas.width = mapCanvas.height = 512; }
  }
  return mapCanvas;
}

/** Scales shadows, vegetation density, grass field, weather particle count and view distance. */
export function setQuality(q) {
  if (!QUALITIES[q]) return;
  quality = q;
  if (!scene) return;
  step('quality', () => {
    stage.setQuality(q);
    applyVegQuality();
    weatherBudget = WX_COUNT[q] || WX_COUNT.high; setParticleBudget();
    cullT = 0;
  });
}
