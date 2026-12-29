// =============================================================================
// wildlife/forms.js — the shapes animals are made of. Pure: no three.js, so a picture can be drawn from it in Node too.
// A form is a list of triangles; every corner is [x, y, z, nx, ny, nz, u, v] (u along the form, v = 1 on top, -1 below).
// Colours are whole faces. mark() cuts the triangles along a line, so a belly, a mask or a stripe has a clean edge
// at any distance and needs no picture. body.js turns the finished parts into shared geometry.
// Axes: +y up, +z forward, +x the animal's left.
// =============================================================================
const PI = Math.PI, TAU = PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
const norm = (v) => { const l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Smooth normals (shared by corners at the same place) and faces turned outwards. tris: [a, b, c, colour]. */
function finish(tris, open) {
  tris = tris.filter(([a, b, c]) => { const n = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]); return Math.hypot(...n) > 1e-10; });
  if (!open) {
    let vol = 0; for (const [a, b, c] of tris) vol += dot(a, cross(b, c));
    if (vol < 0) tris = tris.map(([a, b, c, k]) => [a, c, b, k]);
  }
  const sum = new Map(), key = (p) => (Math.round(p[0] * 2e4) + 1e5) * 4e10 + (Math.round(p[1] * 2e4) + 1e5) * 2e5 + Math.round(p[2] * 2e4) + 1e5;      // one number per place, within 5 m
  for (const [a, b, c] of tris) {
    const n = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
    for (const p of [a, b, c]) { const k = key(p), s = sum.get(k); if (s) { s[0] += n[0]; s[1] += n[1]; s[2] += n[2]; } else sum.set(k, [...n]); }
  }
  const put = (p) => { const n = norm(sum.get(key(p))); return [p[0], p[1], p[2], n[0], n[1], n[2], p[6], p[7]]; };
  return tris.map(([a, b, c, k]) => [put(a), put(b), put(c), k]);
}
function grid(nu, nv, at, color, open) {
  const P = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = at(i / nu, j / nv); P.push([p[0], p[1], p[2], 0, 0, 0, p[3] === undefined ? i / nu : p[3], p[4] === undefined ? 0 : p[4]]); }
  const T = [], q = (i, j) => P[i * (nv + 1) + j];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { T.push([q(i, j), q(i + 1, j), q(i + 1, j + 1), color], [q(i, j), q(i + 1, j + 1), q(i, j + 1), color]); }
  return finish(T, open);
}

// ---------- cutting ----------
const between = (a, b, t) => { const o = a.map((v, i) => mix(v, b[i], t)), n = norm([o[3], o[4], o[5]]); o[3] = n[0]; o[4] = n[1]; o[5] = n[2]; return o; };
function split(tris, f, on) {
  const out = [];
  for (const t of tris) {
    const d = [0, 1, 2].map((i) => f(t[i][0], t[i][1], t[i][2], t[i][6], t[i][7])), up = d.filter((v) => v > 0).length;
    if (up === 0) { on(out, [t], false); continue; }
    if (up === 3) { on(out, [t], true); continue; }
    const lone = up === 1 ? d.findIndex((v) => v > 0) : d.findIndex((v) => !(v > 0)), a = t[lone], b = t[(lone + 1) % 3], c = t[(lone + 2) % 3], da = d[lone];
    const ab = between(a, b, da / (da - d[(lone + 1) % 3])), ac = between(a, c, da / (da - d[(lone + 2) % 3]));
    on(out, [[a, ab, ac, t[3]]], up === 1); on(out, [[ab, b, c, t[3]], [ab, c, ac, t[3]]], up !== 1);
  }
  return out;
}
/** Paint where f(x, y, z, u, v) > 0, with a clean edge. */
export const mark = (tris, f, color) => split(tris, f, (out, l, inside) => { for (const t of l) out.push(inside ? [t[0], t[1], t[2], color] : t); });
/** Keep only where f > 0. */
export const keep = (tris, f) => split(tris, f, (out, l, inside) => { if (inside) out.push(...l); });
export const marks = (tris, list) => (list || []).reduce((t, [f, c]) => mark(t, f, c), tris);

// ---------- placing ----------
/** t: { x, y, z, rx, ry, rz, s, sx, sy, sz }, turned in the order x, then y, then z (as three's 'ZYX'... kept simple: R = Ry * Rx * Rz). */
export function move(tris, t = {}) {
  const s = t.s === undefined ? 1 : t.s, k = [(t.sx === undefined ? 1 : t.sx) * s, (t.sy === undefined ? 1 : t.sy) * s, (t.sz === undefined ? 1 : t.sz) * s];
  const cx = Math.cos(t.rx || 0), sx = Math.sin(t.rx || 0), cy = Math.cos(t.ry || 0), sy = Math.sin(t.ry || 0), cz = Math.cos(t.rz || 0), sz = Math.sin(t.rz || 0);
  const R = (x, y, z) => { let a = x * cz - y * sz, b = x * sz + y * cz, c = z; [b, c] = [b * cx - c * sx, b * sx + c * cx]; [a, c] = [a * cy + c * sy, -a * sy + c * cy]; return [a, b, c]; };
  const p = (v) => { const q = R(v[0] * k[0], v[1] * k[1], v[2] * k[2]), n = norm(R(v[3] / k[0], v[4] / k[1], v[5] / k[2])); return [q[0] + (t.x || 0), q[1] + (t.y || 0), q[2] + (t.z || 0), n[0], n[1], n[2], v[6], v[7]]; };
  return tris.map(([a, b, c, col]) => [p(a), p(b), p(c), col]);
}
/** Stand a form (built facing +y, its length along +z) on a surface: at a point, up along `n`, its length towards `f`. */
export function stand(tris, at, n, f, lift = 0) {
  const Y = norm(n), X = norm(cross(Y, f)), Z = cross(X, Y), g = (x, y, z) => [X[0] * x + Y[0] * y + Z[0] * z, X[1] * x + Y[1] * y + Z[1] * z, X[2] * x + Y[2] * y + Z[2] * z];
  const p = (v) => { const q = g(v[0], v[1] + lift, v[2]), m = g(v[3], v[4], v[5]); return [q[0] + at[0], q[1] + at[1], q[2] + at[2], m[0], m[1], m[2], v[6], v[7]]; };
  return tris.map(([a, b, c, col]) => [p(a), p(b), p(c), col]);
}
export function mirror(tris) { const p = (v) => [-v[0], v[1], v[2], -v[3], v[4], v[5], v[6], v[7]]; return tris.map(([a, b, c, k]) => [p(a), p(c), p(b), k]); }

// ---------- forms ----------
function spline(P, t) {
  const n = P.length - 1, f = Math.min(n - 1e-6, t * n), i = Math.floor(f), k = f - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)], k2 = k * k, k3 = k2 * k;
  return b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3));
}
/**
 * A body, neck, limb, tail, beak or lock of hair: a smooth skin over a line of stations [x, y, z, half width, height above, height below].
 * o: { n rings, m around, round: [start, end] share of the length that closes in a round cap, side: which way is "wide" }
 */
export function tube(path, color, o = {}) {
  const P = path.map((p) => [p[0], p[1], p[2], p[3], p[4] === undefined ? p[3] : p[4], p[5] === undefined ? (p[4] === undefined ? p[3] : p[4]) : p[5]]);
  const n = o.n || 14, m = o.m || 14, [r0, r1] = o.round || [0.12, 0.12], side = o.side || [1, 0, 0];
  const cap = (u) => { let c = 1; if (r0 && u < r0) c = Math.sqrt(Math.max(0, 1 - (1 - u / r0) ** 2)); if (r1 && u > 1 - r1) c = Math.min(c, Math.sqrt(Math.max(0, 1 - (1 - (1 - u) / r1) ** 2))); return c; };
  // more rings where a cap closes
  const even = (t) => { const c = (1 - Math.cos(t * PI)) / 2; return mix(t, c, Math.min(1, (r0 + r1) * 2.2)); };
  const F = []; for (let i = 0; i <= n; i++) {
    const u = even(i / n), c = spline(P, u), a = spline(P, Math.max(0, u - 0.01)), b = spline(P, Math.min(1, u + 0.01)), T = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), d = dot(side, T), X = norm([side[0] - T[0] * d, side[1] - T[1] * d, side[2] - T[2] * d]);
    F.push({ u, c, X, U: cross(T, X), k: cap(u) });
  }
  return grid(n, m, (i, j) => {
    const f = F[Math.round(i * n)], a = j * TAU, x = Math.cos(a) * Math.max(0, f.c[3]) * f.k, s = Math.sin(a), y = s * Math.max(0, s > 0 ? f.c[4] : f.c[5]) * f.k;
    return [f.c[0] + f.X[0] * x + f.U[0] * y, f.c[1] + f.X[1] * x + f.U[1] * y, f.c[2] + f.X[2] * x + f.U[2] * y, f.u, s];
  }, color);
}
/** A rounded mass. bend(nx, ny, nz) -> how far out the surface is there (1 = the plain egg): cheeks, brows, a flat belly. */
export function mass(at, r, color, o = {}) {
  const n = o.n || 14, m = o.m || 18, bend = o.bend;
  return grid(n, m, (i, j) => { const p = i * PI, a = j * TAU, x = Math.sin(p) * Math.cos(a), y = Math.sin(p) * Math.sin(a), z = -Math.cos(p), k = bend ? bend(x, y, z) : 1; return [at[0] + x * r[0] * k, at[1] + y * r[1] * k, at[2] + z * r[2] * k, i, y]; }, color);
}
/** A shell or armour plate, facing +y: a bevelled, slightly domed tile. shape: [[x, z], …] around its middle. */
export function plate(shape, color, o = {}) {
  const t = o.t || 0.02, dome = o.dome || 0.01, k = o.bevel === undefined ? 0.8 : o.bevel, rim = o.rim || color, T = [], n = shape.length;
  const P = (s, y) => shape.map(([x, z]) => [x * s, y, z * s, 0, 0, 0, s, 1]), A = P(1, -t * 0.4), A2 = P(0.98, t * 0.55), B = P(k, t), mid = [0, t + dome, 0, 0, 0, 0, 0, 1];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; T.push([A[i], A[j], A2[j], rim], [A[i], A2[j], A2[i], rim], [A2[i], A2[j], B[j], rim], [A2[i], B[j], B[i], rim]); }
  const top = []; for (let i = 0; i < n; i++) top.push([mid, B[i], B[(i + 1) % n], color]);
  const face = (l) => finish(l, true).map((x) => (dot([x[0][3], x[0][4], x[0][5]], [0, 1, 0]) < -0.2 ? [x[0], x[2], x[1], x[3]].map((v, i) => (i < 3 ? [v[0], v[1], v[2], -v[3], -v[4], -v[5], v[6], v[7]] : v)) : x));
  let vol = 0; for (const [a, b, c] of T) vol += dot(a, cross(b, c)); const side = finish(vol < 0 ? T.map(([a, b, c, q]) => [a, c, b, q]) : T, true);
  return [...side, ...face(top)];
}
export const ngon = (n, rx, rz = rx, turn = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + turn; return [Math.sin(a) * rx, Math.cos(a) * rz]; });
/** A feather, scale or leaf: lies along +z from its root, faces +y, bends down by `bend`. o.point 0 round … 1 pointed. */
export function feather(len, wid, color, o = {}) {
  const n = o.n || 6, m = o.m || 2, bend = o.bend || 0, t = o.t || Math.min(0.012, wid * 0.22), pt = o.point === undefined ? 0.4 : o.point;
  const w = (u) => wid * Math.min(1, 0.45 + u * 1.6) * Math.pow(Math.max(0, 1 - Math.pow(u, 2.6 - pt * 1.3)), 0.5 + pt * 0.4);
  return grid(n, m * 2, (u, j) => {
    const top = j <= 0.5, k = top ? j * 4 - 1 : 3 - j * 4, y = (1 - k * k) * t * (top ? 1 : -0.5) * (1 - u * 0.5) + (top ? 1 : -1) * 0.0008 * (1 - u);
    return [w(u) * k, y - bend * u * u, len * u, u, top ? 1 : -1];
  }, color);
}
/** A lock of fur or hair: thick at the root, a curved point at the end. path: [[x, y, z], …]. */
export const lock = (path, w, color, o = {}) => tube(path.map((p, i) => { const u = i / (path.length - 1), k = Math.pow(1 - u, 0.75) * (0.75 + u * 0.9); return [p[0], p[1], p[2], w * k + 0.0005, w * k * (o.flat || 0.6) + 0.0005]; }), color, { n: o.n || 7, m: o.m || 7, round: [0.1, 0], side: o.side });

// ---------- eyes ----------
function lens(rx, ry, shift, k, bulge, R, color, form) {
  const big = rx > R * 0.5, n = big ? 3 : 1, m = big ? 18 : 10, T = [];
  const at = (i, j) => { const a = j / m * TAU, q = i / n, f = form ? form(a) : 1, x = Math.cos(a) * rx * q * f + shift[0], y = Math.sin(a) * ry * q * f + shift[1]; return [x, y, bulge * (1 - (x * x + y * y) / (R * R)) + k, 0, 0, 0, q, Math.sin(a)]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); if (i) T.push([a, b, c, color], [a, c, d, color]); else T.push([a, b, c, color]); }
  return finish(T, true);
}
/**
 * One pair of eyes, set into a head. o: { x, y, z: the left eye's middle on the skin, yaw, pitch: where it looks, r: half width, tall, slant,
 * iris, glow: the lighter lower half, white, lid: skin colour, lash, open: 0..1 how far the upper lid is up, slit }
 * Returns { open, shut }: `shut` is what covers it during a blink and in sleep.
 */
export function eyes(o) {
  const r = o.r, tall = r * (o.tall || 1.15), dark = o.lash || '#2b1c33', B = r * 0.42, R = Math.max(r, tall) * 1.25, e = r * 0.018, lidY = tall * mix(0.05, 1.0, o.open === undefined ? 0.8 : o.open), open = [], shut = [];
  for (const side of [1, -1]) {
    const line = (x) => lidY - (x * x) / (r * r) * tall * 0.34 + x * side * (o.slant || 0), put = (l) => move(l, { x: side * o.x, y: o.y, z: o.z, ry: side * (o.yaw || 0), rx: -(o.pitch || 0) });
    const L = (rx, ry, s, k, c, f) => lens(rx, ry, s, k * e, B, R, c, f), ix = -side * r * (o.cross === undefined ? 0.1 : o.cross);
    shut.push(...put([...L(r * 1.2, tall * 1.17, [0, 0], 10, o.lid), ...keep(L(r * 1.22, tall * 1.2, [0, 0], 12, dark), (x, y) => tall * 0.09 - Math.abs(y + tall * 0.42 - (x * x) / (r * r) * tall * 0.38))]));
    // Keep the rounded silhouette and large pupil. A crescent of the species'
    // iris catches light below it, leaving the top in the shadow of the lid.
    if (!o.slit && o.open >= 0.86) {
      const wide = o.open >= 0.94, w = r * (wide ? 1.12 : 1), h = Math.min(tall * 1.05, w * (wide ? 1.1 : 1.17));
      const iris = L(w * 0.84, h * 0.81, [0, -h * 0.075], 3, o.iris || dark);
      const bead = [
        ...L(w, h, [0, 0], 1, dark),
        ...mark(iris, (x, y) => -y - h * 0.47 - x * x * 0.36 / w, o.glow || o.iris || dark),
        ...L(w * 0.59, h * 0.61, [ix * 0.55, h * 0.055], 5, '#24182e'),
      ];
      if (o.open >= 0.97) {
        bead.push(...L(w * 0.49, h * 0.18, [0, 0], 7, '#ffe28a'),
          ...L(w * 0.18, h * 0.55, [0, 0], 8, '#ffe28a'));
      } else {
        bead.push(...L(w * 0.26, h * 0.225, [-w * 0.29, h * 0.37], 7, '#fffdf4'),
          ...L(w * 0.12, h * 0.105, [w * 0.39, -h * 0.38], 7, '#fff8ed'));
      }
      open.push(...put(bead));
      continue;
    }
    const under = (l) => keep(l, (x, y) => line(x) - y);
    let iris = L(r * 0.7, tall * 0.76, [ix, -tall * 0.04], 3, o.iris);
    iris = mark(iris, (x, y) => -y - tall * 0.12 - ((x - ix) ** 2) / r * 0.35, o.glow || o.iris);
    open.push(...put([
      ...L(r * 1.13, tall * 1.1, [0, 0], 0, dark), ...under(L(r, tall, [0, -tall * 0.02], 1, o.white || '#fffaf4')), ...under(L(r * 0.77, tall * 0.83, [ix, -tall * 0.04], 2, dark)), ...under(iris),
      ...under(L(o.slit ? r * 0.16 : r * 0.33, tall * (o.slit ? 0.56 : 0.42), [ix, -tall * 0.02], 4, '#1c1226')),
      ...under(L(r * 0.23, tall * 0.23, [ix - r * 0.24, tall * 0.32], 6, '#ffffff')), ...under(L(r * 0.11, tall * 0.1, [ix + r * 0.28, -tall * 0.36], 6, '#ffffff')),
      ...keep(L(r * 1.2, tall * 1.17, [0, 0], 7, o.lid), (x, y) => y - line(x) - tall * 0.05),
      ...keep(L(r * 1.24, tall * 1.2, [0, 0], 8, dark), (x, y) => Math.min(y - line(x) + tall * 0.07, line(x) + tall * (0.13 + 0.1 * Math.abs(x) / r) - y)),
    ]));
  }
  return { open, shut };
}
export { mix, norm, cross, TAU, PI };
