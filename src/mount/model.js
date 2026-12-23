// =============================================================================
// mount/model.js — the Cat Horse, built in code from simple shapes (no downloaded models).
// Horse-sized body, a cat's face, ears, paws, whiskers and tail, a soft mane. Coat patterns
// are painted per vertex; each moving part is one merged toon mesh with an ink outline.
// Figure space: facing +z, ground at y 0, back about 1.15 m (x look.size).
// =============================================================================
import * as THREE from 'three';
import { toonMat, addOutline, part, mergeGeometries, disposeTree } from '../toon.js';
import { cleanLook, coatHex, eyeHex, tackHex } from './look.js';

const TAU = Math.PI * 2;
const SPH = new THREE.SphereGeometry(1, 14, 10);
const SPH_S = new THREE.SphereGeometry(1, 8, 6);
const CONE = new THREE.ConeGeometry(1, 1, 10, 1);
const BOX = new THREE.BoxGeometry(1, 1, 1);
const TOR = new THREE.TorusGeometry(1, 0.13, 6, 18);
const _cyl = new Map();
function cyl(rt, rb) {             // unit-height tapered cylinder, cached by its radii
  const k = rt + '|' + rb;
  if (!_cyl.has(k)) _cyl.set(k, new THREE.CylinderGeometry(rt, rb, 1, 10, 1));
  return _cyl.get(k);
}

const C = (hex) => new THREE.Color(hex);
const WHITE = C('#fbf8f3'), PINK = C('#f4a7b6'), NOSE = C('#e9869a'), DARK = C('#1d1a24'), LEATHER = '#7b5236';
const _tmp = new THREE.Color();

/** Overwrite a geometry's vertex colours with fn(x, y, z) -> THREE.Color (figure space). */
function paint(geo, fn) {
  const p = geo.getAttribute('position'), c = geo.getAttribute('color');
  for (let i = 0; i < p.count; i++) { const k = fn(p.getX(i), p.getY(i), p.getZ(i)); c.setXYZ(i, k.r, k.g, k.b); }
  c.needsUpdate = true;
  return geo;
}
const step = (v, e) => (v > e ? 1 : 0);
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** The coat: (region, x, y, z) -> colour. Regions: body, ruff, head, muzzle, ear, leg, tail (x = 0..1 along the tail). */
function coatPainter(look) {
  const A = C(coatHex(look.coat)), B = C(coatHex(look.second));
  const D = B.clone().lerp(DARK, 0.55), soft = A.clone().lerp(WHITE, 0.45);
  const mix = (a, b, t) => _tmp.copy(a).lerp(b, t);
  switch (look.pattern) {
    case 'tabby': return (r, x, y, z) => {
      if (r === 'muzzle' || r === 'ruff') return soft;
      if (r === 'body') return y < 0.82 ? soft : step(Math.sin(z * 13 + Math.sin(y * 7) * 1.4 + Math.abs(x) * 2.5), 0.45) ? B : A;
      if (r === 'head') return (y > 1.8 && z > 0.92 && Math.abs(x) < 0.15 && step(Math.sin(x * 40), 0.2)) || (Math.abs(x) > 0.2 && step(Math.sin(y * 32 + z * 9), 0.55)) ? B : A;
      if (r === 'leg') return y < 0.16 ? soft : step(Math.sin(y * 15), 0.55) ? B : A;
      if (r === 'tail') return x > 0.86 || step(Math.sin(x * 26), 0.4) ? B : A;
      return A;
    };
    case 'calico': return (r, x, y, z) => {
      if (r === 'muzzle' || r === 'ruff' || (r === 'body' && y < 0.9) || (r === 'leg' && y < 0.35)) return WHITE;
      const q = r === 'tail' ? x * 9 : 0;
      const n = Math.sin(x * 5.3 + z * 3.1 + 1.7 + q) + Math.sin(z * 4.4 - y * 5.7) + Math.sin(x * 6.9 + y * 3.7 + z * 1.3 - q);
      return n > 0.9 ? B : n < -1.1 ? D : A;
    };
    case 'tuxedo': return (r, x, y, z) => {
      if (r === 'muzzle' || r === 'ruff') return WHITE;
      if (r === 'body' && (y < 0.84 || (z > 0.38 && y < 1.2))) return WHITE;
      if (r === 'head' && z > 1.06 && y < 1.7) return WHITE;
      if (r === 'leg' && y < 0.3) return WHITE;
      if (r === 'tail' && x > 0.84) return WHITE;
      return A;
    };
    case 'points': return (r, x, y, z) => {
      if (r === 'ear' || r === 'muzzle') return B;
      if (r === 'head') return z > 1.04 ? B : mix(A, B, clamp01((z - 0.9) / 0.14) * 0.6);
      if (r === 'leg') return mix(A, B, clamp01((0.78 - y) / 0.4));
      if (r === 'tail') return mix(A, B, clamp01(x * 1.6));
      if (r === 'ruff') return soft;
      return A;
    };
    default: return (r) => (r === 'muzzle' || r === 'ruff' ? mix(A, WHITE, 0.25) : A);
  }
}

// tail shapes: segments, length, radius at base and tip, rest bend of the root and of each segment
const TAILS = {
  long:   { n: 5, L: 0.21, r0: 0.075, r1: 0.06, root: 0.95, bend: [-0.35, -0.25, -0.1, 0.18, 0.4], fluff: false },
  fluffy: { n: 5, L: 0.19, r0: 0.12, r1: 0.11, root: 0.9, bend: [-0.3, -0.25, -0.1, 0.15, 0.35], fluff: true },
  bobbed: { n: 1, L: 0.12, r0: 0.13, r1: 0.13, root: 0.8, bend: [0], fluff: true },
  plume:  { n: 5, L: 0.19, r0: 0.07, r1: 0.16, root: 1.25, bend: [-0.12, -0.22, -0.3, -0.35, -0.35], fluff: true, mane: true },
  curl:   { n: 5, L: 0.16, r0: 0.08, r1: 0.06, root: 1.35, bend: [-0.6, -0.7, -0.8, -0.8, -0.8], fluff: false },
};
const LEGS = [[0.21, 0.47], [-0.21, 0.47], [0.21, -0.46], [-0.21, -0.46]];   // FL FR BL BR (x, z)
const BODY_P = [0, 1.05, 0], HEAD_P = [0, 1.62, 0.84], EYE_P = [0, 1.775, 1.19], TAIL_P = [0, 1.18, -0.86];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** Build one Cat Horse. Returns { root, look, seatY, tick(dt, st), setDetail(level), dispose() }. */
export function buildCatHorse(lookIn) {
  const look = cleanLook(lookIn), coat = coatPainter(look);
  const mat = toonMat('#ffffff', { vertexColors: true });
  const root = new THREE.Group(); root.name = 'cathorse';
  const fig = new THREE.Group(); fig.scale.setScalar(look.size); root.add(fig);
  const outlines = [], fine = [];
  const maneHex = coatHex(look.maneColor), tackCol = tackHex(look.tackColor);
  const darkCoat = C(coatHex(look.coat)).getHSL({}).l < 0.4;

  const cp = (geo, region, t) => paint(part(geo, '#fff', t), (x, y, z) => coat(region, x, y, z));
  /** Merge parts (figure space) into one mesh in a group placed at `pivot`, under `parent` (whose pivot is parentP). */
  function mesh(list, pivot, parent, parentP, outline = 0.021) {
    const g = mergeGeometries(list);
    g.translate(-pivot[0], -pivot[1], -pivot[2]);
    g.computeBoundingSphere();
    const grp = new THREE.Group(); grp.position.fromArray(sub(pivot, parentP));
    const m = new THREE.Mesh(g, mat); m.castShadow = true; grp.add(m);
    if (outline) outlines.push(addOutline(m, outline));
    parent.add(grp);
    return grp;
  }

  // ---- body, neck, ruff, mane, tack ----
  const bodyParts = [
    cp(SPH, 'body', { x: 0, y: 1.08, z: 0.42, sx: 0.4, sy: 0.45, sz: 0.44 }),
    cp(SPH, 'body', { x: 0, y: 1.03, z: 0, sx: 0.37, sy: 0.39, sz: 0.64 }),
    cp(SPH, 'body', { x: 0, y: 1.07, z: -0.45, sx: 0.41, sy: 0.43, sz: 0.43 }),
    cp(cyl(0.17, 0.26), 'body', { x: 0, y: 1.4, z: 0.66, rx: 0.62, sy: 0.64 }),
    cp(SPH, 'ruff', { x: 0, y: 1.1, z: 0.78, sx: 0.25, sy: 0.24, sz: 0.17 }),
    cp(SPH, 'ruff', { x: 0, y: 1.28, z: 0.84, sx: 0.2, sy: 0.17, sz: 0.13 }),
  ];
  // mane along the top of the neck: from the withers up to between the ears
  const neckA = [0, 1.148, 0.48], neckB = [0, 1.652, 0.84], up = [0, 0.581, -0.814];
  const maneN = look.mane === 'short' ? 8 : look.mane === 'braided' ? 6 : 7;
  for (let i = 0; i < maneN; i++) {
    const t = (i + 0.3) / maneN, y = neckA[1] + (neckB[1] - neckA[1]) * t + up[1] * 0.19, z = neckA[2] + (neckB[2] - neckA[2]) * t + up[2] * 0.19;
    if (look.mane === 'soft') bodyParts.push(part(SPH, maneHex, { x: 0, y, z, sx: 0.085, sy: 0.12, sz: 0.11, rx: 0.6 }));
    else if (look.mane === 'flowing') bodyParts.push(part(SPH, maneHex, { x: 0.08, y: y - 0.06, z, sx: 0.06, sy: 0.2, sz: 0.1, rz: 0.45, rx: 0.5 }));
    else if (look.mane === 'short') bodyParts.push(part(CONE, maneHex, { x: 0, y: y + 0.03, z: z - 0.03, sx: 0.05, sy: 0.14, sz: 0.06, rx: -0.95 }));
    else bodyParts.push(part(SPH, maneHex, { x: (i % 2 ? 0.02 : -0.02), y, z, s: 0.068 }));
  }
  if (look.tack !== 'bare') {
    bodyParts.push(part(SPH, tackCol, { x: 0, y: 1.4, z: -0.03, sx: 0.43, sy: 0.075, sz: 0.34 }));      // blanket
    bodyParts.push(part(SPH, LEATHER, { x: 0, y: 1.465, z: -0.05, sx: 0.25, sy: 0.085, sz: 0.28 }));    // saddle
    bodyParts.push(part(SPH, LEATHER, { x: 0, y: 1.52, z: 0.18, sx: 0.08, sy: 0.07, sz: 0.06 }));       // pommel
    bodyParts.push(part(SPH, LEATHER, { x: 0, y: 1.51, z: -0.28, sx: 0.2, sy: 0.06, sz: 0.06 }));       // cantle
    bodyParts.push(part(cyl(1, 1), LEATHER, { x: 0, y: 1.0, z: 0.12, sx: 0.405, sz: 0.39, sy: 0.05 })); // girth band
    if (look.tack === 'travel') {
      for (const s of [1, -1]) bodyParts.push(part(BOX, LEATHER, { x: s * 0.4, y: 1.2, z: -0.32, sx: 0.12, sy: 0.22, sz: 0.28 }));
      bodyParts.push(part(cyl(1, 1), '#efe0c0', { x: 0, y: 1.53, z: -0.36, rz: Math.PI / 2, sx: 0.075, sz: 0.075, sy: 0.5 }));
    } else if (look.tack === 'festival') {
      for (let i = 0; i < 7; i++) {                                         // flower garland round the neck
        const a = -1.2 + i * 0.4, x = Math.sin(a) * 0.27, y = 1.22 + Math.cos(a) * 0.08, z = 0.66 + Math.cos(a) * 0.15;
        bodyParts.push(part(SPH_S, i % 2 ? '#fff4f0' : '#f07fa6', { x, y, z, s: 0.05 }));
      }
      for (const s of [1, -1]) for (const dz of [-0.2, 0.1]) bodyParts.push(part(CONE, '#f0b23a', { x: s * 0.42, y: 1.27, z: dz - 0.03, sx: 0.035, sy: 0.12, sz: 0.035, rx: Math.PI }));
    }
  }
  const body = mesh(bodyParts, BODY_P, fig, [0, 0, 0]);

  // ---- head ----
  const headParts = [
    cp(SPH, 'head', { x: 0, y: 1.76, z: 0.98, sx: 0.29, sy: 0.27, sz: 0.28 }),
    cp(SPH, 'head', { x: 0.16, y: 1.64, z: 1.05, sx: 0.15, sy: 0.12, sz: 0.12 }),
    cp(SPH, 'head', { x: -0.16, y: 1.64, z: 1.05, sx: 0.15, sy: 0.12, sz: 0.12 }),
    cp(SPH, 'muzzle', { x: 0, y: 1.635, z: 1.165, sx: 0.155, sy: 0.105, sz: 0.11 }),
    cp(SPH, 'muzzle', { x: 0, y: 1.57, z: 1.12, sx: 0.09, sy: 0.06, sz: 0.08 }),
    part(SPH, NOSE, { x: 0, y: 1.695, z: 1.265, sx: 0.048, sy: 0.032, sz: 0.032 }),
  ];
  if (look.mane === 'soft' || look.mane === 'flowing') {                 // a forelock between the ears
    headParts.push(part(SPH, maneHex, { x: 0.03, y: 1.95, z: 1.02, sx: 0.07, sy: 0.1, sz: 0.06, rx: 0.9, rz: -0.3 }));
    headParts.push(part(SPH, maneHex, { x: -0.04, y: 1.94, z: 1.0, sx: 0.06, sy: 0.08, sz: 0.06, rx: 0.8, rz: 0.4 }));
  } else if (look.mane === 'braided') headParts.push(part(SPH, maneHex, { x: 0, y: 1.98, z: 0.92, s: 0.06 }));
  if (look.tack !== 'bare') {
    headParts.push(part(TOR, tackCol, { x: 0, y: 1.635, z: 1.14, sx: 0.165, sy: 0.118, sz: 0.4 }));    // noseband
    if (look.tack === 'festival') for (const s of [1, -1]) headParts.push(part(SPH_S, '#f0b23a', { x: s * 0.16, y: 1.66, z: 1.12, s: 0.035 }));
  }
  const head = mesh(headParts, HEAD_P, body, BODY_P);

  // eyes: their own mesh so they can blink
  const eyeCol = [C(eyeHex(look.eyeColor === 'odd' ? 'blue' : look.eyeColor)), C(eyeHex(look.eyeColor === 'odd' ? 'gold' : look.eyeColor))];
  const shape = { round: [0.07, 0.09, 0], almond: [0.082, 0.06, 0.28], sleepy: [0.078, 0.05, 0.1], sparkle: [0.076, 0.096, 0] }[look.eyes] || [0.07, 0.09, 0];
  const eyeParts = [];
  [1, -1].forEach((s, k) => {
    const nx = s * 0.389, nz = 0.921, cx = s * 0.125, cy = EYE_P[1], cz = EYE_P[2];
    const t = { x: cx, y: cy, z: cz, sx: shape[0], sy: shape[1], sz: 0.035, ry: s * 0.4, rz: -s * shape[2] };
    eyeParts.push(part(SPH, eyeCol[k], t));
    eyeParts.push(part(SPH, eyeCol[k].clone().lerp(DARK, 0.35), { ...t, x: cx + nx * 0.006, y: cy - shape[1] * 0.25, z: cz + nz * 0.006, sx: shape[0] * 0.8, sy: shape[1] * 0.55, sz: 0.032 }));
    const pr = look.eyes === 'sparkle' ? [0.04, 0.05] : [0.022, shape[1] * 0.75];
    eyeParts.push(part(SPH, DARK, { ...t, x: cx + nx * 0.018, z: cz + nz * 0.018, sx: pr[0], sy: pr[1], sz: 0.022 }));
    eyeParts.push(part(SPH_S, '#ffffff', { x: cx + nx * 0.034 - s * 0.018, y: cy + shape[1] * 0.38, z: cz + nz * 0.034, sx: 0.02, sy: 0.024, sz: 0.01, ry: s * 0.4 }));
    if (look.eyes === 'sparkle') eyeParts.push(part(SPH_S, '#ffffff', { x: cx + nx * 0.034 + s * 0.02, y: cy - shape[1] * 0.35, z: cz + nz * 0.034, s: 0.011 }));
    if (look.eyes === 'sleepy') eyeParts.push(cp(SPH, 'head', { ...t, y: cy + shape[1] * 0.55, z: cz + nz * 0.01, sx: shape[0] * 1.08, sy: shape[1] * 0.55, sz: 0.04 }));
  });
  const eyes = mesh(eyeParts, EYE_P, head, HEAD_P, 0.008);

  // whiskers and mouth: fine detail, dropped far away
  const wh = darkCoat ? '#f4eff2' : '#4a3f4c', fineParts = [];
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) {
    fineParts.push(part(cyl(0.0035, 0.006), wh, { x: s * 0.2, y: 1.63 + (i - 1) * 0.025, z: 1.2 - i * 0.012, rz: s * (Math.PI / 2 + (i - 1) * 0.16), ry: s * 0.25, sy: 0.24 }));
  }
  for (const s of [1, -1]) fineParts.push(part(SPH_S, DARK, { x: s * 0.028, y: 1.612, z: 1.268, sx: 0.03, sy: 0.007, sz: 0.008, rz: s * 0.45 }));
  const fineGrp = mesh(fineParts, HEAD_P, head, HEAD_P, 0); fine.push(fineGrp);

  // ---- ears ----
  const ears = [1, -1].map((s) => {
    const b = [s * 0.165, 1.94, 0.95], E = [];
    const big = look.ears === 'big' ? 1.35 : 1, tilt = -s * 0.28;
    if (look.ears === 'round') {
      E.push(cp(SPH, 'ear', { x: b[0] + s * 0.02, y: b[1] + 0.07, z: b[2], sx: 0.1, sy: 0.11, sz: 0.05, rz: tilt }));
      E.push(part(SPH, PINK, { x: b[0] + s * 0.02, y: b[1] + 0.065, z: b[2] + 0.03, sx: 0.065, sy: 0.075, sz: 0.03, rz: tilt }));
    } else if (look.ears === 'folded') {
      E.push(cp(CONE, 'ear', { x: b[0], y: b[1] + 0.05, z: b[2] + 0.05, sx: 0.1, sy: 0.15, sz: 0.06, rx: 1.0, rz: tilt }));
      E.push(part(CONE, PINK, { x: b[0], y: b[1] + 0.03, z: b[2] + 0.08, sx: 0.06, sy: 0.1, sz: 0.03, rx: 1.0, rz: tilt }));
    } else {
      const h = (look.ears === 'tufted' ? 0.27 : 0.22) * big, r = 0.1 * big;
      E.push(cp(CONE, 'ear', { x: b[0] + s * 0.03 * big, y: b[1] + h * 0.45, z: b[2], sx: r, sy: h, sz: r * 0.55, rz: tilt }));
      E.push(part(CONE, PINK, { x: b[0] + s * 0.025 * big, y: b[1] + h * 0.38, z: b[2] + 0.03, sx: r * 0.62, sy: h * 0.72, sz: r * 0.3, rz: tilt }));
      if (look.ears === 'tufted') E.push(part(CONE, '#2c2a33', { x: b[0] + s * 0.07, y: b[1] + h * 0.95, z: b[2], sx: 0.02, sy: 0.09, sz: 0.02, rz: tilt }));
    }
    return mesh(E, b, head, HEAD_P, 0.016);
  });

  // ---- legs (hinged at the hip) ----
  const legs = LEGS.map(([x, z], i) => {
    const back = i >= 2, hip = [x, 1.0, z];
    return mesh([
      cp(SPH, 'leg', { x, y: 0.84, z, sx: back ? 0.16 : 0.14, sy: back ? 0.29 : 0.25, sz: back ? 0.2 : 0.17 }),
      cp(cyl(0.088, 0.07), 'leg', { x, y: 0.42, z, sy: 0.62 }),
      cp(SPH, 'leg', { x, y: 0.075, z: z + 0.03, sx: 0.11, sy: 0.077, sz: 0.14 }),
    ], hip, body, BODY_P);
  });

  // ---- tail: a chain of nested segments ----
  const T = TAILS[look.tail] || TAILS.long, segs = [];
  const tailRoot = new THREE.Group(); tailRoot.position.fromArray(sub(TAIL_P, BODY_P)); body.add(tailRoot);
  let parent = tailRoot;
  for (let i = 0; i < T.n; i++) {
    const r = T.r0 + (T.r1 - T.r0) * (i / Math.max(1, T.n - 1)), L = T.L, list = [];
    const fur = T.mane && i >= 2 ? (() => C(maneHex))() : null;
    const tcol = (g) => paint(g, (x, y, z) => (fur || coat('tail', clamp01((i + clamp01(-z / L)) / T.n), y, z)));
    if (T.fluff) list.push(tcol(part(SPH, '#fff', { x: 0, y: 0, z: -L * 0.5, sx: r, sy: r, sz: L * 0.78 })));
    else {
      list.push(tcol(part(cyl(r, r), '#fff', { x: 0, y: 0, z: -L * 0.5, rx: Math.PI / 2, sy: L })));
      list.push(tcol(part(SPH, '#fff', { x: 0, y: 0, z: -L, s: r })));
      if (i === 0) list.push(tcol(part(SPH, '#fff', { x: 0, y: 0, z: 0, s: r })));
    }
    const g = mergeGeometries(list); g.computeBoundingSphere();
    const grp = new THREE.Group(); if (i > 0) grp.position.z = -L * (T.fluff ? 0.82 : 1);
    const m = new THREE.Mesh(g, mat); m.castShadow = true; grp.add(m);
    outlines.push(addOutline(m, 0.018));
    parent.add(grp); segs.push(grp); parent = grp;
  }
  tailRoot.rotation.x = T.root;
  segs.forEach((s, i) => { s.rotation.x = T.bend[i]; });

  // ---- animation ----
  const A = { t: Math.random() * 10, ph: 0, amp: 0, gal: 0, air: 0, crouch: 0, swim: 0, wasAir: false, blink: 2 + Math.random() * 3, twitch: [0, 0], twT: [1, 2.5], look: 0, detail: 0 };
  const TROT = [0, Math.PI, Math.PI, 0], GALLOP = [0, 0.55, 3.3, 3.95];
  /** st = { speed (m/s), air (bool), vy, swim (bool), still (bool), fight (bool) } */
  function tick(dt, st) {
    st = st || {};
    A.t += dt;
    const sp = st.speed || 0, moving = sp > 0.35, k = 1 - Math.exp(-dt * 8);
    A.gal += ((sp > 7 && !st.swim ? 1 : 0) - A.gal) * k;
    A.swim += ((st.swim ? 1 : 0) - A.swim) * k;
    A.air += ((st.air && !st.swim ? 1 : 0) - A.air) * (1 - Math.exp(-dt * 12));
    if (A.wasAir && !st.air) A.crouch = Math.min(0.16, 0.05 + Math.abs(st.vy || 0) * 0.012);    // soft cat landing
    A.wasAir = !!st.air;
    A.crouch *= Math.exp(-dt * 5);
    const target = st.swim ? 0.55 : moving ? Math.min(0.78, 0.26 + sp * 0.055) : 0;
    A.amp += (target - A.amp) * k;
    const rate = st.swim ? 1.3 : A.gal > 0.5 ? 1.9 + sp * 0.06 : 1.1 + sp * 0.26;
    if (moving || st.swim || A.amp > 0.02) A.ph = (A.ph + dt * rate * TAU) % (TAU * 100);
    // legs
    for (let i = 0; i < 4; i++) {
      const off = TROT[i] + (GALLOP[i] - TROT[i]) * A.gal;
      let a = Math.sin(A.ph + off) * A.amp;
      const tuck = i < 2 ? -0.95 : 0.85;
      a += (tuck - a) * A.air;
      if (A.crouch > 0.01) a += (i < 2 ? 0.6 : -0.6) * A.crouch;
      legs[i].rotation.x = a;
    }
    // body: bob, gallop rocking, landing crouch, breathing
    const bob = Math.abs(Math.sin(A.ph * (A.gal > 0.5 ? 1 : 2))) * A.amp * (0.035 + 0.05 * A.gal);
    body.position.y = BODY_P[1] + bob - A.crouch * 0.8;
    body.rotation.x = A.gal * Math.sin(A.ph) * 0.08 - A.air * Math.max(-0.25, Math.min(0.25, (st.vy || 0) * 0.025)) - A.swim * 0.12;
    body.scale.y = 1 + Math.sin(A.t * 1.8) * 0.01 * (moving ? 0.3 : 1);
    // head: steady while running, looks about when idle, up out of water
    if (st.still) A.look += (Math.sin(A.t * 0.37) * 0.35 + Math.sin(A.t * 0.13) * 0.2 - A.look) * dt;
    else A.look *= Math.exp(-dt * 3);
    head.rotation.set(-body.rotation.x * 0.7 - A.swim * 0.25 + Math.sin(A.ph * 2) * A.amp * 0.04, A.look, Math.sin(A.t * 0.5) * 0.04 * (st.still ? 1 : 0));
    // ears: perk at rest, flatten in a gallop or a fight, twitch now and then
    for (let e = 0; e < 2; e++) {
      A.twT[e] -= dt;
      if (A.twT[e] <= 0) { A.twT[e] = 1.5 + Math.random() * 4; A.twitch[e] = 1; }
      A.twitch[e] *= Math.exp(-dt * 9);
      const s = e ? -1 : 1;
      ears[e].rotation.x = -0.75 * A.gal - (st.fight ? 0.45 : 0) + (st.still ? 0.08 : 0);
      ears[e].rotation.z = -s * Math.sin(A.twitch[e] * 9) * 0.25 * A.twitch[e] - s * 0.3 * A.gal;
    }
    // tail: lazy waves at rest, streams behind at speed
    if (A.detail < 2 || ((A.t * 30) | 0) % 2 === 0) {
      const wave = moving ? 0.12 : 0.22, wf = moving ? 4 : 1.6;
      tailRoot.rotation.x = T.root * (1 - 0.55 * A.gal) - A.swim * 0.5 + Math.sin(A.t * wf) * 0.05;
      for (let i = 0; i < segs.length; i++) {
        segs[i].rotation.x = T.bend[i] * (1 - 0.6 * A.gal) + Math.sin(A.t * wf - i * 0.7) * wave * 0.35;
        segs[i].rotation.y = Math.sin(A.t * wf * 0.8 - i * 0.65) * wave * (1 + i * 0.25);
      }
    }
    // blink
    A.blink -= dt;
    if (A.blink <= 0) A.blink = 2.5 + Math.random() * 4;
    eyes.scale.y = A.blink < 0.12 ? 0.12 : 1;
  }
  /** 0 full, 1 drop whiskers, 2 also drop outlines and halve the tail's work. */
  function setDetail(level) {
    if (level === A.detail) return;
    A.detail = level;
    for (const f of fine) f.visible = level < 1;
    for (const o of outlines) o.visible = level < 2;
  }
  return {
    root, look, tick, setDetail,
    seatY: 1.47 * look.size,              // top of the saddle, where the rider sits
    headY: 2.0 * look.size,
    dispose() { if (root.parent) root.parent.remove(root); disposeTree(root); },
  };
}
