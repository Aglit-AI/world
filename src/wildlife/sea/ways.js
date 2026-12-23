// How the animals of the water go, float and get away. Each way runs last, after index.js posed the animal for this frame, and lays its own
// movement over it. a: the animal (fl 0..1 how frightened, mv 0..1 walking, sl 0..1 asleep, stride how far it went), f: its figure,
// v: metres a second, t: seconds. Pure: it only turns and moves the parts it is given.
const { sin, cos, abs, max, min, PI } = Math;
const all = (l, fn) => { for (let i = 0; i < l.length; i++) fn(l[i], i); };
const shade = (f, a, k) => { if (f.shadow) { f.shadow.visible = k > 0.02; f.shadow.scale.setScalar((a.k.shadow || 0.4) * max(0.01, k)); } };
const ease = (x) => { const k = x < 0 ? 0 : x > 1 ? 1 : x; return k * k * (3 - 2 * k); };
/** A value on the animal that follows `to` softly. */
const soft = (a, key, to, dt, r) => (a[key] = (a[key] || 0) + (to - (a[key] || 0)) * min(1, dt * r));

/** Sideways on six legs, a wave of the mitten when it stands, and down into the sand when it is frightened. */
export function bury(a, f, dt, v, t) {
  const m = a.mv, e = a.fl, s = a.stride * 1.5, side = soft(a, 'side', m * (a.ph > 0.5 ? 1 : -1), dt, 8) * 1.45, c = cos(side), n = sin(side), down = ease(e * 1.15);
  f.body.rotation.y += side; f.body.position.y += abs(sin(s * 2)) * 0.03 * m; f.body.rotation.z += sin(s * 2) * 0.05 * m;
  all(f.legs, (l, i) => {
    const at = a.k.legsAt[i]; l.position.x = at[0] * c + at[2] * n; l.position.z = -at[0] * n + at[2] * c;
    l.rotation.set(0, side, (i ? -1 : 1) * 0.16 * sin(s * 2 + i * PI) * m); l.position.y = at[1] + max(0, sin(s * 2 + i * PI)) * 0.035 * m - 0.24 * down; l.scale.setScalar(max(0.05, 1 - down));
  });
  const hello = soft(a, 'hello', !m || a.dist > 7 || a.sleep || e > 0.1 ? 0 : 1, dt, 4) * max(0, sin(t * 0.9 + a.ph * 6));
  all(f.wings, (w, i) => { const mine = (a.ph > 0.5) === !i; w.rotation.z = (i ? -1 : 1) * ((mine ? 0.75 + sin(t * 9) * 0.35 : 0) * hello + sin(s * 2 + i * PI) * 0.12 * m + 0.7 * down); });
  if (e > 0.01) { f.body.position.y -= 0.27 * down; f.body.rotation.y += sin(t * 28) * 0.22 * 4 * e * (1 - e); f.body.scale.y *= 1 - 0.1 * down; shade(f, a, 1 - down); } else shade(f, a, 1);
}

/** On land a heave and a flop; in water a lazy roll from side to side; frightened, over it goes like a barrel. */
export function barrel(a, f, dt, v, t) {
  const m = a.mv, e = a.fl, s = a.stride * 0.9, up = max(0, sin(s)), sc = a.k.size * (a.baby ? 0.55 : 1), B = f.body;
  if (a.swim) {
    B.rotation.z += sin(t * 1.3 + a.ph * 6) * 0.14; B.rotation.x -= 0.1; B.position.y += sin(t * 1.7 + a.ph * 6) * 0.035;
    all(f.wings, (w, i) => { w.rotation.z = (i ? -1 : 1) * (0.25 + sin(t * 2.6 + i) * 0.3); }); shade(f, a, 0);
  } else {
    B.position.y += up * 0.11 * m; B.rotation.x += (cos(s) * 0.13 - 0.05) * m; B.scale.z *= 1 + cos(s) * 0.07 * m; B.scale.y *= 1 - cos(s) * 0.06 * m;
    if (f.head) f.head.rotation.x += -cos(s - 0.7) * 0.2 * m;
    all(f.wings, (w, i) => { w.rotation.y = (i ? -1 : 1) * cos(s) * 0.6 * m; w.rotation.z = (i ? -1 : 1) * (a.sl * -0.2 + sin(s) * 0.25 * m); }); shade(f, a, 1);
  }
  if (f.tail) { f.tail.rotation.y *= 0.6; f.tail.rotation.x += sin(s - 1.2) * 0.35 * m; }
  if (e > 0.3) {
    const c = 0.24; a.roll += v * dt / (c * sc); const r = a.roll;
    B.rotation.set(0, PI / 2, r); B.position.set(0, c - c * cos(r) + (a.swim ? -0.12 : 0), -c * sin(r)); B.scale.set(1, 1, 1);
    if (f.head) { f.head.rotation.set(0.25, 0, 0); f.head.position.y -= 0.12 * e; }
    all(f.wings, (w, i) => { w.rotation.z = (i ? -1 : 1) * -0.35; });
  } else a.roll = 0;
}

/** A long slow stretch and pull. The shell sways after it, the lamp breathes; frightened, everything in and the lamp out. */
export function lamp(a, f, dt, v, t) {
  const e = ease(a.fl * 1.1), s = t * 1.1 + a.ph * 6, m = a.mv;
  f.body.rotation.z += sin(s) * 0.045 * m + sin(t * 33) * 0.014 * e; f.body.rotation.x += sin(s + 1) * 0.025 * m; f.body.scale.y *= 1 - 0.1 * e;
  if (f.head) { f.head.scale.setScalar(f.headS * max(0.05, 1 - e)); f.head.position.z += sin(s) * 0.03 * m - 0.2 * e; f.head.position.y -= 0.08 * e; }
  if (f.glow) f.glow.scale.setScalar(1), f.glow.visible = e < 0.55 || sin(t * 21) > 0.96;
  shade(f, a, 1);
}

/** Pattering feet, chest out, a look over the shoulder; frightened, it runs along the top of the water with its wings going. */
export function surf(a, f, dt, v, t) {
  const m = a.mv, e = a.fl, s = a.stride * 1.35, sc = a.k.size * (a.baby ? 0.55 : 1);
  f.body.rotation.x += 0.12 * m; f.body.rotation.z += sin(s) * 0.13 * m; f.body.position.y += abs(sin(s)) * 0.045 * m;
  if (f.head) { f.head.rotation.z -= sin(s) * 0.1 * m; f.head.position.z += sin(s * 2) * 0.02 * m; f.head.rotation.x += sin(a.nodd * 3) * 0.2; }
  all(f.legs, (l, i) => { l.rotation.x = sin(s + i * PI) * 0.85 * m; });
  all(f.wings, (w, i) => { w.rotation.z = (i ? -1 : 1) * (0.12 + 0.35 * m + sin(s * 2) * 0.12 * m) + (a.joy > 0 ? (i ? -1 : 1) * abs(sin(t * 16)) * 0.9 : 0); });
  if (a.swim && e < 0.4) { f.body.position.y += sin(t * 2.2 + a.ph * 6) * 0.03; all(f.legs, (l, i) => { l.rotation.x = 0.5 + sin(t * 7 + i * PI) * 0.4; }); shade(f, a, 0); } else shade(f, a, 1 - 0.3 * e);
  if (e < 0.01) return;
  const skip = abs(sin(t * 7 + a.ph * 6)), up = (0.16 + skip * 0.24) * e / sc + (a.swim ? 0.14 * e : 0);
  f.body.position.y += up; f.body.rotation.x += 0.22 * e;
  all(f.legs, (l, i) => { l.position.y = a.k.legsAt[i][1] + up; l.rotation.x = sin(t * 26 + i * PI) * 1.1 * e; });
  all(f.wings, (w, i) => { w.rotation.z = (i ? -1 : 1) * (1.15 + sin(t * 31 + a.ph * 6) * 0.65) * e; });
  if (f.tail) f.tail.rotation.x = -0.4 * e;
}

/** Drifting on the pond, turning slowly; frightened, it sinks and leaves its leaf on top. On land it plods. */
export function raft(a, f, dt, v, t) {
  const e = ease(a.fl), k = soft(a, 'afloat', a.swim ? 1 : 0, dt, 4), s = t * 1.1 + a.ph * 6, H = f.head;
  f.body.position.y += (-0.1 + sin(s) * 0.022) * k; f.body.rotation.x += sin(s * 0.8) * 0.035 * k; f.body.rotation.z += cos(s * 0.9) * 0.05 * k;
  all(f.legs, (l, i) => { l.position.y = a.k.legsAt[i][1] - 0.1 * k; if (k > 0.5) l.rotation.x = sin(t * 2 + i * 1.7) * 0.45 * (0.3 + a.mv); });
  if (e > 0.01) { const d = a.swim ? 0.5 : 0.12; f.body.position.y -= d * e; f.body.rotation.x += 0.05 * e; if (H) { H.rotation.x += 0.12 * e; H.rotation.y *= 1 - e; H.position.y += (a.swim ? 0.03 : -0.1) * e; } all(f.legs, (l) => { l.position.y -= d * e; }); }
  shade(f, a, 1 - k);
}

/** A wave runs down its back: each loop rises a beat after the one before it. Frightened, they go under in the same order. */
export function loops(a, f, dt, v, t) {
  const m = a.mv, e = a.fl, s = t * (1.6 + 2.6 * m + 3 * e) + a.ph * 6, k = a.swim ? 1 : 0.35, y0 = a.k.legsAt, deep = a.swim ? 0.12 : 0;
  const under = (i) => ease(e * 1.9 - i * 0.22) * (a.swim ? 0.75 : 0.2), wag = a.sway * 0.9;
  f.body.position.y += sin(s) * 0.035 * k - under(0) * 1.1; f.body.rotation.x += cos(s) * 0.05 * m + 0.5 * e;
  all(f.legs, (l, i) => {
    const w = sin(s - (i + 1) * 1.15), back = i + 1;
    l.rotation.set(cos(s - back * 1.15) * 0.12 * k, sin(s * 0.5 - back * 0.8) * 0.16 + wag * 0.3 * back, 0);
    l.position.set(sin(s * 0.5 - back * 0.8) * 0.07 * (0.4 + m) * back * 0.6 - wag * 0.22 * back, y0[i][1] - deep + w * 0.085 * (0.45 + 0.55 * m) * k - under(back), y0[i][2]);
    const q = 1 - i * 0.13; l.scale.set(q, q * (1 + w * 0.06), q);
  });
  if (f.tail) { f.tail.rotation.x = sin(s - 4.6) * 0.22; f.tail.rotation.y = sin(s * 0.5 - 3.2) * 0.4 + wag; f.tail.position.x = sin(s * 0.5 - 3.2) * 0.12 - wag * 0.8; f.tail.position.y = a.k.tailAt[1] + sin(s - 4.6) * 0.06 * k - under(4); }
  shade(f, a, a.swim ? 0 : 1);
}

/** Bobbing and paddling with small quick fins; frightened, a deep breath, round as a ball, up and away. */
export function balloon(a, f, dt, v, t) {
  const m = a.mv, e = ease(a.fl), s = t * 2.3 + a.ph * 6, big = 1 + 0.42 * e + sin(t * 9) * 0.02 * e, sc = a.k.size * (a.baby ? 0.55 : 1), H = f.head, hop = a.swim ? 0 : abs(sin(a.stride * 1.1)) * 0.16 * m;
  const up = (1.05 + sin(t * 1.7 + a.ph * 6) * 0.16) * e / sc;
  f.body.position.y += up + hop + (a.swim ? -0.03 + sin(s) * 0.03 * (1 - e) : 0); f.body.rotation.z += sin(s * 0.7) * 0.07 + sin(t * 1.9) * 0.16 * e; f.body.rotation.x += sin(a.stride * 1.6) * 0.07 * m - 0.12 * e;
  if (!a.swim && m > 0.1) f.body.scale.y *= 1 + (abs(sin(a.stride * 1.1)) - 0.55) * 0.2 * m;
  if (H) { H.scale.multiplyScalar(big); H.scale.z *= 1 - 0.05 * e; H.rotation.y += sin(a.stride * 1.6) * 0.1 * m; }
  all(f.wings, (w, i) => { const g = i ? -1 : 1; w.position.x = g * a.k.wingsAt[0] * big; w.rotation.y = g * sin(t * (9 + 16 * e) + i) * 0.45; w.rotation.z = g * (0.1 + sin(t * (9 + 16 * e)) * (0.2 + 0.35 * e)); });
  if (f.tail) { f.tail.position.z = a.k.tailAt[2] * big; f.tail.rotation.y = sin(t * (5 + 7 * m + 14 * e)) * (0.35 + 0.2 * m); }
  shade(f, a, a.swim ? 0 : 1 - 0.4 * e);
}

/** Push, glide, push: the legs sweep back together and it runs on over the water. */
export function skate(a, f, dt, v, t) {
  const m = a.mv, e = a.fl, s = a.stride * 0.55, push = max(0, sin(s)), glide = 1 - push, land = a.swim ? 0 : 0.03;
  const y = land - (a.swim ? 0.03 : 0) + sin(t * 2.4 + a.ph * 6) * 0.018 - push * 0.045 * m, lean = (a.roll = (a.roll || 0) + (a.sway - (a.roll || 0)) * min(1, dt * 8));
  f.body.position.set(0, y, 0); f.body.rotation.x = 0.1 * m + 0.16 * push * m; f.body.rotation.z = -lean * 0.7;
  all(f.legs, (l, i) => { const g = i % 2 ? -1 : 1, front = i < 2 ? 1 : -1, splay = front * 0.62; l.position.y = a.k.legsAt[i][1] + y * 0.6; l.rotation.set(0, g * (-splay + (push * 0.62 - 0.2 * glide) * m * (front > 0 ? 1 : 0.7)), g * (y * 0.5 - 0.06 * push * m)); });
  if (f.head && e > 0.05) f.head.scale.y *= 1 + sin(t * 24) * 0.03 * e;
  all(f.wings, (w, i) => { w.rotation.z = (i ? -1 : 1) * (0.25 + (0.15 + 0.85 * max(e, a.joy > 0 ? 1 : 0)) * abs(sin(t * 34))); });
  shade(f, a, a.swim ? 0 : 1);
}

/** Over the water on its own small breeze: the bell squeezes and it rises, opens and it sinks. Frightened, up, then down like a parasol. */
export function drift(a, f, dt, v, t) {
  const e = a.fl, sc = a.k.size * (a.baby ? 0.55 : 1), s = t * (1.9 + 3 * e) + a.ph * 6, q = Math.pow(max(0, sin(s)), 2), H = f.head, up = a.rise = (a.rise || 0) + (e * 1.9 / sc - (a.rise || 0)) * min(1, dt * (e > (a.rise || 0) * sc / 1.9 ? 5 : 0.9));
  const falling = max(0, up * sc / 1.9 - e), y = sin(s - 0.9) * 0.06 + up + 0.1 * (1 - a.sl * 0.9);
  f.body.position.y += y; f.body.rotation.x += 0.16 * a.mv; f.body.rotation.z += sin(t * 0.8 + a.ph * 6) * 0.08 + sin(t * 2.2) * 0.22 * falling;
  if (H) { H.scale.x *= 1 - 0.1 * q + 0.14 * falling; H.scale.z *= 1 - 0.1 * q + 0.14 * falling; H.scale.y *= 1 + 0.13 * q - 0.12 * falling; }
  all(f.legs, (l, i) => { const g = i % 2 ? -1 : 1, fr = i < 2 ? 1 : -1; l.position.y = a.k.legsAt[i][1] + y; l.scale.y = 1 + 0.1 * q; l.rotation.set(fr * (-0.12 - 0.35 * falling) + 0.4 * a.mv + sin(s - 1.2 + i) * 0.13, sin(t * 0.9 + i) * 0.4, g * (0.14 + 0.45 * falling) + sin(t * 1.4 + i * 1.6) * 0.1 - a.sway * 0.8); });
  if (f.tail) { f.tail.rotation.set(0.35 * a.mv + sin(s - 1.6) * 0.1, sin(t * 0.7) * 0.5, -a.sway); f.tail.scale.set(1 + 0.3 * falling, 1 + 0.15 * q, 1 + 0.3 * falling); }
  shade(f, a, 1 - 0.35 * e);
}

/** In the water it floats on its belly and leans into every turn under a half-open sail; frightened, full sail. The sail lies flat on land. */
export function tack(a, f, dt, v, t) {
  const e = a.fl, sea = soft(a, 'afloat', a.swim ? 1 : 0, dt, 4), o = soft(a, 'sail', max(e, a.joy > 0 ? 0.8 : 0, sea * (0.35 + 0.4 * a.mv)) * (1 - a.sl), dt, 6), gust = sin(t * 1.3 + a.ph * 6), lean = (gust * 0.12 + a.sway * 0.7) * sea * (0.4 + o);
  f.body.position.y += (sin(t * 1.9 + a.ph * 6) * 0.03 - 0.03) * sea; f.body.rotation.z += lean; f.body.rotation.x += (sin(t * 1.9 + a.ph * 6 + 1) * 0.06 - 0.14 * e) * sea;
  if (f.head) f.head.rotation.z -= lean * 0.8;
  all(f.wings, (w, i) => { const g = i ? -1 : 1; w.scale.set(g, 0.25 + 0.75 * o, 0.8 + 0.2 * o); w.rotation.set(0, 0, g * (-1.15 * (1 - o) - 0.1) + gust * 0.05 * o); });
  all(f.legs, (l, i) => { if (sea > 0.5) { l.position.y = a.k.legsAt[i][1] - 0.03; l.rotation.x = 0.7 + sin(t * (4 + 7 * a.mv) + (i % 2) * PI + (i > 1 ? 1.5 : 0)) * 0.45; l.scale.setScalar(1 - 0.5 * e); } });
  if (f.tail) f.tail.rotation.y += sin(t * (3 + 6 * a.mv)) * 0.35 * sea;
  shade(f, a, 1 - sea);
}

/** Along just under the surface, then out in an arc and back in nose first; frightened, one leap after another. On land it flops along. */
export function leap(a, f, dt, v, t) {
  const m = a.mv, e = a.fl, H = f.head, sc = a.k.size * (a.baby ? 0.55 : 1), beat = 3.1 - 1.7 * e, q = (t + a.ph * 3) / (e > 0.3 ? 1.4 : beat), u = q - Math.floor(q);
  if (a.swim) {
    const arc = u < 0.42 ? u / 0.42 : -1, on = max(m, e) * (a.sl > 0.3 ? 0 : 1), h = arc >= 0 ? sin(arc * PI) * (0.95 + 0.75 * e) * on / sc : -0.05 * on;
    f.body.position.y += h - 0.1 + sin(t * 1.8 + a.ph * 6) * 0.03 * (1 - on); f.body.rotation.x += arc >= 0 ? (arc - 0.5) * 2 * 0.85 * on : (0.14 - (u - 0.42) * 0.45) * on;
    f.body.scale.z *= 1 + (arc >= 0 ? 0.05 : 0) * on; f.body.rotation.z += arc >= 0 ? sin(arc * PI) * (a.ph - 0.5) * 0.9 * on : 0;
    all(f.wings, (w, i) => { const g = i ? -1 : 1; w.rotation.z = g * (arc >= 0 ? 0.35 * sin(arc * PI) + sin(t * 20) * 0.12 : -0.35 + sin(t * 3 + a.ph) * 0.2); w.rotation.y = g * (arc >= 0 ? 0 : 0.35 * on); });
    if (f.tail) f.tail.rotation.set(arc >= 0 ? -0.5 + arc : sin(t * (5 + 7 * m)) * 0.4, 0, 0);
    shade(f, a, 0); return;
  }
  const s = a.stride * 0.9, up = max(0, sin(s));
  f.body.position.y += up * 0.14 * m - 0.03; f.body.rotation.x += -cos(s) * 0.14 * m; all(f.wings, (w, i) => { w.rotation.z = (i ? -1 : 1) * (-0.28 + up * 0.7 * m + (a.joy > 0 ? abs(sin(t * 14)) * 0.8 : 0)); });
  if (f.tail) f.tail.rotation.set(-0.15 + sin(s - 1) * 0.4 * m + (a.sl ? 0 : sin(t * 2) * 0.1), 0, 0); if (H) H.scale.y *= 1 + (up - 0.4) * 0.07 * m; shade(f, a, 1);
}

/** Comes up, breathes, looks, and goes down again, all of it slowly. It is never frightened: it sighs and stays under a little longer. */
export function murmur(a, f, dt, v, t) {
  const e = a.fl, big = a.k.size > 3, C = 34, q = (t + a.ph * C) / C, u = q - Math.floor(q), rise = a.swim ? ease(u / 0.16) * (1 - ease((u - 0.8) / 0.14)) * (1 - ease(e * 1.2)) : 1, s = t * 0.42 + a.ph * 6;
  if (a.swim) { f.body.position.y += -0.2 - (1 - rise) * 0.62 + sin(s) * 0.018; f.body.rotation.x += cos(s) * 0.022 + (u < 0.16 ? -0.2 * sin(u / 0.16 * PI) : u > 0.8 && u < 0.96 ? 0.24 * sin((u - 0.8) / 0.16 * PI) : 0) - a.nodd * 0.3; f.body.rotation.z += sin(s * 0.7) * 0.03; }
  else { f.body.position.y += abs(sin(a.stride * 0.8)) * 0.07 * a.mv + 0.02; f.body.rotation.z += sin(a.stride * 0.8) * 0.07 * a.mv; }
  const paddle = big ? 0.55 : 2;
  all(f.wings, (w, i) => { const g = i ? -1 : 1; w.rotation.set(sin(t * paddle + i * 0.4) * 0.16, g * 0.1, g * (a.swim ? sin(t * paddle) * 0.26 + 0.05 : 0.05 + abs(sin(a.stride * 0.8)) * 0.3 * a.mv)); });
  if (f.tail) f.tail.rotation.set((u > 0.8 && u < 0.98 && a.swim ? -0.75 * sin((u - 0.8) / 0.18 * PI) : 0) + sin(t * paddle - 1) * 0.2, 0, 0);
  if (f.extra) { const b = a.swim ? (u - 0.17) / 0.12 : -1; f.extra.visible = b > 0 && b < 1 && e < 0.3; if (f.extra.visible) { const k = ease(b * 3) * (1 - ease((b - 0.55) / 0.45) * 0.7); f.extra.position.set(0, 0.5 + 0.1 * b, 0.52); f.extra.scale.set(k * (0.6 + b * 0.9), k, k * (0.6 + b * 0.9)); } }
  shade(f, a, a.swim ? 0 : 1);
}
