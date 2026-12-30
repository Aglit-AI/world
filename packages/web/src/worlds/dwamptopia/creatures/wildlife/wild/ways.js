// How the wild land animals go and get away. Each way runs last, after index.js posed the animal for this frame, and lays its own movement
// over it. a: the animal (a.fl 0..1 how frightened, a.stride how far it walked), f: its figure, v: metres a second, t: seconds.
// Pure: it only turns and moves the parts it is given.
const sin = Math.sin, abs = Math.abs, max = Math.max, min = Math.min;
const all = (l, fn) => { for (let i = 0; i < l.length; i++) fn(l[i], i); };
const shade = (f, a, k) => { if (f.shadow) f.shadow.scale.setScalar((a.k.shadow || 0.4) * k); };

/** A hop or a happy dance lifts the feet too (index.js lifts the body). */
function feet(a, f, t) {
  const up = (a.hop > 0 ? sin(max(0, min(1, (0.6 - a.hop) / 0.6)) * Math.PI) * 0.3 : 0) + (a.joy > 0 ? abs(sin(t * 9)) * 0.09 * min(1, a.joy) : 0);
  if (up > 0) all(f.legs, (l) => { l.position.y += up; });
}

let solid = null;
/** index.js lends us its way to ask what stands in the way: fn(x, z, radius, at this height) -> { x, z, hit }. Without it nobody climbs. */
export const lend = (fn) => { solid = fn; };

/** Under the ground: a flurry of paws, down, and only a heap of earth travels on. It comes up with a shake. */
export function burrow(a, f, dt, v, t) {
  feet(a, f, t);
  const e = a.fl, H = a.k.deep || 0.62, dig = 4 * e * (1 - e), down = max(0, (e - 0.25) / 0.75);
  if (f.extra) { f.extra.visible = e > 0.2; const s = max(0.01, min(1, (e - 0.2) * 1.6)); f.extra.scale.set(s, s * (1 + sin(t * 13) * 0.08), s); f.extra.rotation.z = sin(t * 9) * 0.05; }
  if (e < 0.01) return;
  f.body.position.y -= H * down; f.body.rotation.x += 0.55 * dig; f.body.rotation.z += sin(t * 30) * 0.09 * dig;
  all(f.legs, (l, i) => { l.position.y -= H * down; l.scale.setScalar(max(0.05, 1 - down)); l.rotation.x += i < 2 ? sin(t * 36 + i * 3.1) * 0.9 * dig : 0; });
  shade(f, a, 1 - 0.95 * down);
}

/** One high leap, then a long quiet glide on the open sail, banking as it goes; on the ground the sail lies folded along the flank. */
export function soar(a, f, dt, v, t) {
  feet(a, f, t);
  const e = a.fl, sc = a.k.size * (a.baby ? 0.55 : 1), up = (1.35 + sin(t * 2.1 + a.ph * 6) * 0.22) * e / sc, bank = sin(t * 1.9 + a.ph * 6) * 0.32 * e, flap = max(0, sin(a.fl * 3.14)) * sin(t * 24) * 0.5;
  a.sail = (a.sail || 0) + ((e > 0.25 ? 1 : a.joy > 0 ? 0.6 : 0) - (a.sail || 0)) * min(1, dt * 9);
  const o = a.sail;
  all(f.wings, (w, i) => { const s = i ? -1 : 1; w.scale.set(s * (0.28 + 0.72 * o), 1, 0.72 + 0.28 * o); w.rotation.set(0, s * 0.25 * (1 - o), s * (-1.2 * (1 - o) + 0.12 * o + flap)); });
  if (e < 0.01) return;
  f.body.position.y += up; f.body.rotation.x += 0.12 * e; f.body.rotation.z += bank; if (f.head) f.head.rotation.x -= 0.2 * e;
  all(f.legs, (l, i) => { l.position.y += up; l.rotation.x = (i < 2 ? -1.25 : 1.25) * e; l.rotation.z = (i % 2 ? -1 : 1) * 0.5 * e; });
  if (f.tail) { f.tail.rotation.x = -0.12 * e; f.tail.rotation.z = -bank * 1.4; }
  shade(f, a, 1 - 0.4 * e);
}

/** Quick little steps with a bounce that runs through the family from the first to the last. */
export function trundle(a, f, dt, v, t) {
  feet(a, f, t);
  const m = a.mv, r = abs(sin(a.stride * 1.4)), e = a.fl;
  f.body.position.y += r * (0.035 + 0.05 * e) * m; f.body.rotation.z += sin(a.stride * 1.4) * (0.1 + 0.06 * e) * m; f.body.scale.y *= 1 - (1 - r) * 0.09 * m; f.body.scale.x *= 1 + (1 - r) * 0.05 * m;
  all(f.legs, (l) => { l.position.y += r * (0.02 + 0.045 * e) * m; });
  if (f.head) { f.head.position.y += r * 0.02 * m; f.head.rotation.x += (sin(a.stride * 2.8) * 0.08 - 0.12 * e) * m; }
  all(f.wings, (w, i) => { w.rotation.z = (i ? -1 : 1) * (0.05 + e * (0.7 + sin(t * 32) * 0.5)); });
  if (f.tail) f.tail.rotation.x -= 0.5 * e;
}

/** Heavy and unhurried: the weight rolls from side to side, and the wool and the tail come after. */
export function sway(a, f, dt, v, t) {
  feet(a, f, t);
  const m = a.mv, s = a.stride * 1.0, e = a.fl;
  f.body.rotation.z += sin(s) * 0.03 * m; f.body.rotation.y += sin(s + 0.6) * 0.04 * m; f.body.position.y += abs(sin(s)) * 0.03 * m; f.body.scale.y *= 1 + sin(t * 1.1 + a.ph * 6) * 0.012;
  if (f.head) { f.head.rotation.z += sin(s - 0.7) * 0.07 * m + sin(t * 0.7 + a.ph * 6) * 0.025; f.head.rotation.x += 0.16 * e; f.head.rotation.y += sin(t * 5) * 0.16 * e; }
  if (f.tail) f.tail.rotation.z += sin(t * 1.6 + a.ph * 5) * 0.3;
}

/** Hops with a flutter at the top: the wings open going up, and it floats down on them. */
export function flutter(a, f, dt, v, t) {
  feet(a, f, t);
  const e = a.fl, m = a.mv, u = max(0, sin(a.stride * 0.8)), sc = a.k.size * (a.baby ? 0.55 : 1), up = (0.62 + abs(sin(t * 4.4 + a.ph * 6)) * 0.55) * e / sc, open = max(u * m, e, a.joy > 0 ? 0.7 : 0);
  a.sail = (a.sail || 0) + (open - (a.sail || 0)) * min(1, dt * 12); const o = a.sail;
  f.body.scale.y *= 1 + (u - 0.45) * 0.16 * m; f.body.scale.x *= 1 - (u - 0.45) * 0.09 * m; f.body.position.y += up; f.body.rotation.x += (0.16 * e - u * 0.18 * m);
  all(f.legs, (l, i) => { l.position.y += u * 0.18 * m + up; if (i > 1) l.rotation.x = (0.9 * u * m + 0.8 * e); });
  all(f.wings, (w, i) => { const s = i ? -1 : 1, own = w.rotation.z; w.scale.set(s * (0.4 + 0.6 * o), 1, 0.65 + 0.35 * o); w.rotation.set(-0.25 * (1 - o), s * 0.85 * (1 - o), own * 0.4 + s * (-0.7 * (1 - o) + (0.3 + sin(t * (e > 0.3 ? 26 : 18)) * 0.75) * o)); });
  if (f.head) f.head.scale.y *= 1 + max(0, sin(t * 2.4 + a.ph * 5)) * 0.03;      // its throat never rests
  shade(f, a, 1 - 0.35 * max(e, u * m));
}

/** Down on its knees with the head drawn in under the roof; walking, it paces: both legs of one side together. */
export function armour(a, f, dt, v, t) {
  feet(a, f, t);
  const e = a.fl, m = a.mv, s = a.stride * 0.9, drop = 0.5 * e;
  all(f.legs, (l, i) => { l.rotation.x = sin(s + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.5 : 0)) * 0.42 * m * (1 - e); l.scale.y = 1 - 0.68 * e; l.position.y -= drop; });
  f.body.rotation.z += sin(s) * 0.05 * m; f.body.position.y -= drop; f.body.rotation.z += sin(t * 30) * 0.006 * e;
  if (f.head) { f.head.rotation.x += sin(s * 2) * 0.06 * m + 0.75 * e; f.head.position.y -= 0.12 * e; f.head.position.z -= 0.12 * e; }
  if (f.tail) f.tail.rotation.x -= 0.5 * e;
  shade(f, a, 1 + 0.12 * e);
}

// who hangs where: { x, z, row, t }. Two on one trunk hang one above the other; a place nobody has kept for a second is free
let held = [];
const FIRST_ROW = 1.35, ROW = 1.05;
function row(a, x, z, t) {
  held = held.filter((h) => abs(t - h.t) < 1 && h.a.goal === h);
  for (let n = 0; n < 4; n++) if (!held.some((h) => h.a !== a && h.row === n && Math.hypot(h.x - x, h.z - z) < 2)) return n;
  return -1;
}

/** Looks for something to climb, again every second or so while it runs, and heads for it. True once it holds on to it, facing it. */
function trunk(a, e, b, dt, t) {
  if (e < 0.05 || !solid || b.x === undefined) { a.goal = null; return false; }
  const r = 0.3 * a.k.size, R = 1.1;
  if (!a.goal || (a.goal.wait > 0 && (a.goal.wait -= dt) <= 0)) {
    let g = null; const ground = a.root.position.y;
    for (let d = 1.4; d <= 18 && !(g && g.row === 0); d += 1.9) for (let i = 0, N = max(14, Math.ceil(d * 3.2)); i < N && !(g && g.row === 0); i++) {
      const w = i / N * Math.PI * 2 + a.ph * 6, X = a.x + sin(w) * d, Z = a.z + Math.cos(w) * d, o = solid(X, Z, R); if (!o || !o.hit) continue;
      const px = o.x - X, pz = o.z - Z, l = Math.hypot(px, pz);         // pushed straight away from what stands there: its skin is R the other way
      if (l < 0.01) continue;
      const x = o.x - px / l * R, z = o.z - pz / l * R, n = row(a, x, z, t); if (n < 0 || (g && g.row <= n)) continue;
      const high = solid(x, z, 0.3, ground + FIRST_ROW + n * ROW + 0.5); if (!high || !high.hit) continue;   // too low to hang on
      g = { a, x, z, row: n, t, yaw: 0, on: false, wait: 0 };
    }
    a.goal = g || { wait: 1.2 }; if (g) held.push(g);
  }
  if (a.goal.on && Math.hypot(a.x - a.goal.x, a.z - a.goal.z) > 0.7) { a.goal = { wait: 0.3 }; return false; }   // carried off its trunk: look again
  const g = a.goal; if (g.wait > 0) return false;
  g.t = t;
  if (!g.on && Math.hypot(a.x - g.x, a.z - g.z) < 2.5) {                // there from whichever side it came
    const x = a.x, z = a.z, o = solid(x, z, r + 0.15), px = o ? o.x - x : 0, pz = o ? o.z - z : 0;
    if (o && o.hit && Math.hypot(px, pz) > 0.001) { g.on = true; g.x = x; g.z = z; g.yaw = Math.atan2(-px, -pz); }
  }
  // index.js pushes it away from whoever frightened it once more next frame: take that off beforehand
  const w = (a.ph - 0.5) * 0.5, push = a.k.flee.speed * dt, cs = Math.cos(w), sn = sin(w);
  a.offx = g.x - b.x - (a.hx * cs + a.hz * sn) * push; a.offz = g.z - b.z - (a.hz * cs - a.hx * sn) * push; a.cap = max(a.cap, 24);
  if (g.on) {
    a.yaw = g.yaw; a.root.rotation.y = g.yaw;
    const o = solid(a.x, a.z, 1); a.gap = o && o.hit ? max(0, 1 - Math.hypot(o.x - a.x, o.z - a.z)) : 0;   // how far off the bark its middle is
  }
  return g.on;
}

/** Low, long bounds; and when frightened up the nearest trunk or rock, where it hangs on by all fours and looks round. */
export function climb(a, f, dt, v, t, b) {
  feet(a, f, t);
  const m = a.mv, e = a.fl, s = a.stride * 0.75, sc = a.k.size * (a.baby ? 0.55 : 1), T = trunk(a, e, b, dt, t);
  if (T) a.row = a.goal.row;
  a.up = (a.up || 0) + ((T ? 1 : 0) - (a.up || 0)) * min(1, dt * 4);
  const h = a.up, run = m * (1 - h);
  const lift = abs(sin(s)) * (0.04 + 0.1 * e) * run;
  f.body.position.y += lift; f.body.rotation.x += sin(s * 2) * (0.08 + 0.12 * e) * run;
  all(f.legs, (l, i) => { l.rotation.x = sin(s * 2 + (i > 1 ? 2.2 : 0)) * (0.5 + 0.4 * e) * run; l.position.y += lift * 0.85; });
  if (f.tail) { f.tail.rotation.x += 0.35 * run; f.tail.rotation.y += sin(t * 1.7 + a.ph * 6) * 0.25; }
  if (h > 0.01) {
    const rise = (FIRST_ROW + (a.row || 0) * ROW) * h / sc, tilt = -1.35 * h, c = Math.cos(tilt), q = sin(tilt), mid = 0.2;
    const reach = (((a.gap || 0) + 0.1 + 0.04 * (a.row || 0)) / sc - 0.16) * h;                       // up to the bark: a trunk is thinner than what stands in the way
    // the whole animal turns upright around its middle, the feet towards the trunk
    f.body.rotation.x += tilt; f.body.position.y += rise + mid - mid * c + sin(t * 2 + a.ph * 5) * 0.015; f.body.position.z += -mid * q + reach;
    all(f.legs, (l, i) => { const p = a.k.legsAt[i], y = p[1] - mid; l.position.y = rise + mid + y * c - p[2] * q; l.position.z = y * q + p[2] * c + reach; l.rotation.x = tilt + (i < 2 ? -0.35 : 0.35) * h; });
    if (f.head) { f.head.rotation.x += 0.75 * h; f.head.rotation.y += sin(t * 1.3 + a.ph * 6) * 0.9 * h; }
    shade(f, a, 1 - 0.4 * h);
  } else all(f.legs, (l, i) => { l.position.z = a.k.legsAt[i][2]; });
}

/** Two steps on and half a step back, like a leaf in the wind; frightened, it is a boulder, and a boulder does not blink. */
export function pretend(a, f, dt, v, t) {
  feet(a, f, t);
  const m = a.mv, e = a.fl, s = a.stride, hush = e > 0.5;
  const sway = sin(t * 5.2 + a.ph * 6) * 0.05 * m * (1 - e); f.body.position.z += sway; f.body.rotation.x += sway * 0.5; f.body.position.y += abs(sin(s)) * 0.02 * m;
  if (f.head) f.head.rotation.x += sin(t * 5.2 + a.ph * 6 + 1) * 0.1 * m;
  if (f.tail) f.tail.rotation.y *= 0.4;
  const k = max(0.02, 1 - e * 1.25); f.body.visible = !hush; f.body.scale.multiplyScalar(k); all(f.legs, (l) => { l.scale.setScalar(k); l.visible = !hush; });
  if (f.extra) { const u = min(1, max(0, e - 0.25) * 1.6), pop = 1 + sin(min(1, u) * Math.PI) * 0.18; f.extra.visible = u > 0.02; f.extra.scale.set(u * pop, u * (2 - pop), u * pop); f.extra.rotation.y = sin(t * 0.9 + a.ph * 6) > 0.93 ? sin(t * 40) * 0.03 : 0; }
  shade(f, a, 1 + 0.2 * e);
}

/** A light trot with the tail up; in a run the whole team bounds in step, one behind the other. */
export function canter(a, f, dt, v, t) {
  feet(a, f, t);
  const m = a.mv, e = a.fl, s = a.stride * 0.8, q = t * 11 + a.ph * 2, hop = max(0, sin(q)) * e * m, sc = a.k.size;
  f.body.position.y += abs(sin(s)) * 0.03 * m + hop * 0.3 / sc; f.body.rotation.x += Math.cos(q) * 0.16 * e * m;
  all(f.legs, (l, i) => { l.rotation.x = l.rotation.x * (1 - e) + (sin(q + (i > 1 ? 2.4 : 0) + (i % 2) * 0.35) * 0.95) * e * m; l.position.y += hop * 0.3 / sc; });
  if (f.head) { f.head.rotation.x += -0.12 * e + sin(s * 2) * 0.04 * m; f.head.position.y += hop * 0.03; }
  if (f.tail) f.tail.rotation.y += sin(t * (a.friend > 0 && a.joy > 0 ? 18 : 9) + a.ph * 6) * (m > 0.5 ? 0.15 : 0.35);
  shade(f, a, 1 - 0.25 * hop);
}

/** The long back folds and stretches at every bound. Frightened it goes through the snow: under, out in an arc, and under again. */
export function porpoise(a, f, dt, v, t) {
  feet(a, f, t);
  const m = a.mv, e = a.fl, s = a.stride * 0.7, sc = a.k.size * (a.baby ? 0.55 : 1), run = m * (1 - e);
  f.body.position.y += abs(sin(s)) * 0.09 * run; f.body.scale.z *= 1 + sin(s * 2) * 0.09 * run; f.body.rotation.x += sin(s * 2 + 0.8) * 0.12 * run;
  all(f.legs, (l, i) => { l.rotation.x = sin(s * 2 + (i > 1 ? 2.6 : 0)) * 0.75 * run; l.position.y += abs(sin(s)) * 0.05 * run; });
  const q = t * 4.6 + a.ph * 6, h = sin(q), y = (h * 0.62 - 0.22) / sc * e, under = max(0, min(1, -y * 4));
  if (f.extra) { const k = min(1, e * 1.5) * (0.35 + 0.65 * under); f.extra.visible = e > 0.15; f.extra.scale.set(k, k * (0.8 + abs(Math.cos(q)) * 0.4), k); }
  if (e < 0.01) return;
  f.body.position.y += y; f.body.rotation.x += -Math.cos(q) * 0.75 * e;
  all(f.legs, (l, i) => { l.position.y += y; l.scale.setScalar(max(0.05, 1 - e)); });
  all(f.wings, (w, i) => { w.rotation.z = (i ? -1 : 1) * (0.9 + sin(t * 30) * 0.3) * e * (1 - under); });
  shade(f, a, 1 - 0.6 * e);
}
