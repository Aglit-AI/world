// =============================================================================
// Aglitica — anime/look/faces.js
// What every anime face shares, heroes and villagers alike. Runs once per body, in the T-pose, before the body is baked or shown.
//   calmFace(sk, ctx, W, H, { soft })   paints the skin: takes away the base's frown crease, tired red eye rims and hard mouth corners,
//                                       then lays the shadow of this person's own fringe on the forehead. soft 0..1: how much goes.
//   roundLight(sk)                      face normals of a smooth, slightly flat mask, so the shadow crosses a face as one clean curve
//   softBrows(sk, { level, thick, raise })  turns the base's stern brows gentler: level 1 = flat, thick x height, raise in metres
//   warmMouth(sk, ctx, W, H)            townsfolk: the corners of the resting mouth turned up a little
// Eye movement, blinking and small expressions are in personality.js; the drawn iris is drawEyes in costumes.js.
// =============================================================================
import * as THREE from 'three';

const find = (sk, re) => { for (const k in sk.materials) if (re.test(k)) return sk.materials[k]; return null; };
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const _v = new THREE.Vector3();
/** T-pose position of a vertex, in the space of the whole figure (+Z is the front). */
const at = (mesh, i, out = _v) => mesh.getVertexPosition(i, out).applyMatrix4(mesh.matrixWorld);

/** Centre of the left iris (x > 0) and half the height of the iris. */
function eyeOf(sk) {
  const e = find(sk, /EyeIris/); if (!e) return null; const n = e.mesh.geometry.attributes.position.count, b = new THREE.Box3();
  for (let i = 0; i < n; i++) if (at(e.mesh, i).x > 0) b.expandByPoint(_v);
  return b.isEmpty() ? null : { x: (b.min.x + b.max.x) / 2, y: (b.min.y + b.max.y) / 2, z: b.max.z, h: (b.max.y - b.min.y) / 2 };
}
/** The face picture is a front view: find the straight line from a place on the face to a place in the picture. */
function mapOf(mesh, eye) {
  const uv = mesh.geometry.attributes.uv, used = new Set(mesh.geometry.index.array), fit = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]];
  for (const i of used) { at(mesh, i); if (_v.z < eye.z - 0.04 || Math.abs(_v.y - eye.y) > 0.075) continue; for (const [f, p, q] of [[fit[0], _v.x, uv.getX(i)], [fit[1], _v.y, uv.getY(i)]]) { f[0]++; f[1] += p; f[2] += q; f[3] += p * p; f[4] += p * q; } }
  const line = ([n, p, q, pp, pq]) => { const b = (n * pq - p * q) / (n * pp - p * p); return [(q - b * p) / n, b]; }; if (fit[0][0] < 12) return null;
  const [a, b] = line(fit[0]), [c, d] = line(fit[1]); return { x: (x) => a + b * x, y: (y) => c + d * y, kx: Math.abs(b), ky: Math.abs(d) };
}

export function calmFace(sk, g, W, H, { soft = 0.6 } = {}) {
  const t0 = performance.now(); paint(sk, g, W, H, soft); sk.faceMs = performance.now() - t0;
}
function paint(sk, g, W, H, soft) {
  const e = find(sk, /Face_00_SKIN/), eye = eyeOf(sk); if (!e || !eye) return; sk.group.updateMatrixWorld(true);
  const m = mapOf(e.mesh, eye); if (!m) return;
  const s = eye.x / 0.0415, X = (x) => m.x(x) * W, Y = (y) => m.y(y) * H;                                      // s: this head against the usual one
  const d = g.getImageData(X(0) - 6, Y(eye.y) - 6, 12, 12).data; let r = 0, gr = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gr += d[i + 1]; b += d[i + 2]; } const n = d.length / 4, c = [r / n, gr / n, b / n].map(Math.round);
  const pat = (x, y, rx, ry, a) => { g.save(); g.translate(X(x), Y(y)); g.scale(rx * m.kx * W, ry * m.ky * H); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.6, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  for (const k of [-1, 1]) {
    pat(k * eye.x * 0.62, eye.y + 0.024 * s, 0.026 * s, 0.012 * s, 0.95);                                      // the frown crease
    pat(k * eye.x * 1.12, eye.y, 0.05 * s, 0.036 * s, soft);                                                   // red rims
  }
  fringeShadow(sk, g, W, H, m, eye, s, c);
}

/** Everything in front of the forehead, seen from the front and moved a little down, in one flat tone: the shape of the hair itself. */
function fringeShadow(sk, g, W, H, m, eye, s, c) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const k = cv.getContext('2d'), drop = 0.013 * s, P = []; k.fillStyle = `rgb(${Math.round(c[0] * 0.9)},${Math.round(c[1] * 0.71)},${Math.round(c[2] * 0.72)})`; k.beginPath(); let any = 0;
  for (const key in sk.materials) {
    const q = sk.materials[key]; if (/Face|Eye|Body/.test(key) || !q.mats[0].visible || !q.mesh.visible || !q.mesh.geometry.index) continue;
    const G = q.mesh.geometry, I = G.index.array, N = G.groups.length ? G.groups[0].count : I.length, seen = new Map();
    const get = (i) => { let p = seen.get(i); if (p === undefined) { at(q.mesh, i); p = _v.z > eye.z - 0.025 * s && _v.y > eye.y - 0.012 * s && Math.abs(_v.x) < 0.1 * s ? [X(_v.x), Y(_v.y - drop)] : null; seen.set(i, p); } return p; };
    const X = (x) => m.x(x) * W, Y = (y) => m.y(y) * H;
    for (let i = 0; i < N; i += 3) { P[0] = get(I[i]); if (!P[0]) continue; P[1] = get(I[i + 1]); P[2] = get(I[i + 2]); if (!P[1] || !P[2]) continue; const w = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0]) < 0; k.moveTo(...P[0]); k.lineTo(...P[w ? 2 : 1]); k.lineTo(...P[w ? 1 : 2]); any++; }
  }
  if (!any) return; k.fill();
  g.save(); g.globalAlpha = 0.6; g.drawImage(cv, 0, 0); g.restore();
}

export function roundLight(sk) {
  const e = find(sk, /Face_00_SKIN/), eye = eyeOf(sk); if (!e || !eye) return; sk.group.updateMatrixWorld(true);
  const g = e.mesh.geometry, N = g.attributes.normal, s = eye.x / 0.0415, f = sk.v0 ? -1 : 1, n = new THREE.Vector3(), t = new THREE.Vector3();
  for (const i of new Set(g.index.array)) {
    at(e.mesh, i); n.set(N.getX(i) * f, N.getY(i), N.getZ(i) * f);
    const w = 0.92 * sm(eye.z - 0.085 * s, eye.z - 0.05 * s, _v.z) * sm(-0.85, -0.45, n.y) * (1 - sm(0.074 * s, 0.084 * s, Math.abs(_v.x))); if (w <= 0) continue;   // not the ears, not under the chin
    t.set(_v.x / 0.0155, (_v.y - eye.y + 0.02 * s) / 0.026, (_v.z - eye.z + 0.13 * s) / 0.0125).normalize(); n.lerp(t, w).normalize(); N.setXYZ(i, n.x * f, n.y, n.z * f);
  }
  N.needsUpdate = true; for (const a of g.morphAttributes.normal || []) { a.array.fill(0); a.needsUpdate = true; }
  for (const q of e.mats) if (!q.isOutline && q.isMToonMaterial) { q.normalMap = null; q.matcapTexture = null; q.shadingToonyFactor = 0.86; q.shadingShiftFactor = -0.04; q.needsUpdate = true; }
}

export function softBrows(sk, { level = 0.6, thick = 1.1, raise = 0 } = {}) {
  const e = find(sk, /FaceBrow/); if (!e) return; const P = e.mesh.geometry.attributes.position;
  for (const side of [1, -1]) {
    const I = []; for (let i = 0; i < P.count; i++) if (P.getX(i) * side > 0) I.push(i); if (!I.length) continue;
    let mx = 0, my = 0, xx = 0, xy = 0; for (const i of I) { mx += P.getX(i) / I.length; my += P.getY(i) / I.length; } for (const i of I) { xx += (P.getX(i) - mx) ** 2; xy += (P.getX(i) - mx) * (P.getY(i) - my); }
    const tilt = xy / xx * level; for (const i of I) P.setY(i, my + (P.getY(i) - my - tilt * (P.getX(i) - mx)) * thick + raise);
  }
  P.needsUpdate = true;
}

/** Finds the drawn mouth line in the face picture (its place differs from base to base) and lifts its corners. Before anything is painted. */
export function warmMouth(sk, g, W, H, lift = 0.0024) {
  const e = find(sk, /Face_00_SKIN/), eye = eyeOf(sk); if (!e || !eye) return; sk.group.updateMatrixWorld(true); const m = mapOf(e.mesh, eye); if (!m) return;
  const lum = (d, i) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, y0 = Math.round(H * 0.71), h = Math.round(H * 0.16), x0 = Math.round(W * 0.48), w = Math.round(W * 0.04), d = g.getImageData(x0, y0, w, h).data;
  let row = 0, low = 1e9; for (let y = 0; y < h; y++) { let q = 0; for (let x = 0; x < w; x++) q += lum(d, (y * w + x) * 4) / w; if (q < low) { low = q; row = y; } }
  const L = g.getImageData(0, y0 + row, W, 1).data, skin = lum(L, Math.round(W * 0.36) * 4); if (skin - low < 14) return;
  let half = 0; while (half < W * 0.12 && lum(L, Math.round(W / 2 + half) * 4) < skin - 9) half++;
  const s = eye.x / 0.0415, hw = Math.min(0.034, Math.max(0.012, half / W / m.kx)), ym = ((y0 + row) / H - m.y(0)) / (m.y(1) - m.y(0));
  for (const k in sk.materials) if (/Face_00_SKIN|FaceMouth/.test(k)) {
    const M = sk.materials[k].mesh, P = M.geometry.attributes.position, add = [];
    for (let i = 0; i < P.count; i++) { at(M, i); const q = Math.abs(_v.x) / hw; if (q > 2.2 || _v.z < eye.z - 0.05 * s) continue; add.push([i, lift * s * Math.min(1.2, q * q) * (1 - sm(1.2, 2.2, q)) * Math.exp(-(((_v.y - ym) / (0.009 * s)) ** 2))]); }
    for (const [i, a] of add) P.setY(i, P.getY(i) + a); P.needsUpdate = true;
  }
}
