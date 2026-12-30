// monsters/heights/skirl.js: the Skirlsack, a stitched windbag that plays itself. The interface of a body is described in look.js.
import { ball, small, grade, oval, turned, limb, group, paints, solid, shadow, part, THREE } from './shape.js';
import { face, feeling } from './face.js';
import { spring, smooth, clamp01 } from '../../../battles/worldboss/motion.js';

const { sin, cos, PI, max, min, abs, floor } = Math;
const RIM = [[0, 0.02], [0.36, 0.04], [0.57, 0.24], [0.6, 0.5], [0.47, 0.82], [0.28, 1.02], [0.2, 1.12], [0, 1.15]], GORES = 8, LINE = '#4a1c42';
const wide = (y) => { for (let i = 1; i < RIM.length; i++) if (y <= RIM[i][1]) { const [a, b] = [RIM[i - 1], RIM[i]], k = (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * k; } return 0; };

function sack() {
  const g = grade(turned(RIM, 48, 2.6), '#7d2f70', '#d0608f', 0.05, 0.9), p = g.attributes.position, c = g.attributes.color, w = new THREE.Color('#f0a06a'), d = new THREE.Color('#c4577a');
  for (let i = 0; i < p.count; i++) {                                  // every other panel is of warmer cloth, and each one bulges a little between its seams
    const a = Math.atan2(p.getX(i), p.getZ(i)), q = cos(a * GORES / 2 + PI), k = smooth(q * 7 + 0.5) * smooth((p.getY(i) - 0.02) * 6), h = clamp01(p.getY(i) / 1.1), bulge = 1 + abs(sin(a * GORES / 2 + PI / 2)) * 0.035;
    c.setXYZ(i, c.getX(i) + (d.r + (w.r - d.r) * h - c.getX(i)) * k * 0.8, c.getY(i) + (d.g + (w.g - d.g) * h - c.getY(i)) * k * 0.8, c.getZ(i) + (d.b + (w.b - d.b) * h - c.getZ(i)) * k * 0.8); p.setX(i, p.getX(i) * bulge); p.setZ(i, p.getZ(i) * bulge);
  }
  return g;
}
const mixed = (a, b, k) => a + (b - a) * k;
export function skirlsack() {
  const root = new THREE.Group(); root.visible = false; const shade = shadow(root, 0.72), air = group(root), m = paints('#ffb84a'), body = group(air), bag = group(body), size = 1.14;
  body.scale.setScalar(size);
  solid(bag, m.skin, [sack()], 0.022, LINE);
  // stitches along the seams, one patch, a button
  const sewn = [];
  for (let i = 0; i < GORES; i++) { const a = (i + 0.5) * PI * 2 / GORES; for (let q = 0; q < 6; q++) { const y = 0.22 + q * 0.14; if (abs(a - PI) > PI - 0.75 && y > 0.3 && y < 0.8) continue; const r = wide(y) * 1.015; sewn.push(part(small, '#ffdf9e', { x: sin(a) * r, y, z: cos(a) * r, sx: 0.034, sy: 0.011, sz: 0.012, ry: a })); } }
  { const a = -1.15, R = 0.605; sewn.push(part(ball, '#6fb7b0', { x: sin(a) * R * 0.965, y: 0.42, z: cos(a) * R * 0.965, sx: 0.13, sy: 0.12, sz: 0.035, ry: a, rz: 0.2 })); for (let i = 0; i < 8; i++) { const t = i * PI / 4; sewn.push(part(small, '#fff0c9', { x: sin(a + cos(t) * 0.2) * R, y: 0.42 + sin(t) * 0.115, z: cos(a + cos(t) * 0.2) * R, s: 0.013 })); } }
  solid(bag, m.skin, sewn, 0);
  const look = face(bag, m.skin, { a: 0.4, R: 0.565, y: 0.62, r: 0.1, iris: '#f0a12e', lid: '#c75686', pitch: -0.08 });
  // cheeks that fill, and a mouth that blows
  const cheeks = [-1, 1].map((s) => { const a = s * 0.62, g = group(bag, sin(a) * 0.53, 0.4, cos(a) * 0.53); g.rotation.y = a; solid(g, m.skin, [grade(part(ball, null, { sx: 0.15, sy: 0.13, sz: 0.1 }), '#e8718f', '#ffa9ac')], 0.012, LINE, false); return g; });
  const mouth = group(bag, 0, 0.41, 0.6); solid(mouth, m.skin, [oval('#4d1838', 0, 0, 0, 0.062, 0.056, 0.035), oval('#ff8fa0', 0, -0.024, 0.02, 0.036, 0.024, 0.02)], 0);
  // the pipes in their brass collar, with a cord and two tassels
  const pipes = group(bag, 0, 1.08, 0), each = [];
  solid(pipes, m.skin, [part(new THREE.TorusGeometry(0.205, 0.066, 8, 22), '#e8b14c', { rx: PI / 2 }), part(new THREE.TorusGeometry(0.235, 0.03, 6, 22), '#54c0b4', { y: -0.075, rx: PI / 2 })], 0.014, '#5a3a22');
  for (const [x, z, h, t] of [[-0.13, 0, 0.56, 0.5], [0, -0.03, 0.86, 0], [0.13, 0, 0.66, -0.5]]) {
    const g = group(pipes, x, 0, z); g.rotation.z = t; g.t = t;
    solid(g, m.lit, [limb([[0, -0.05, 0, 0.055], [0, h * 0.5, 0, 0.06], [0, h, 0, 0.066]], '#6d4031', { sides: 10, steps: 2 }), ...[0.3, 0.62].map((q) => part(new THREE.TorusGeometry(0.07, 0.024, 6, 14), '#fbeccb', { y: h * q, rx: PI / 2 })), grade(turned([[0.05, h - 0.02], [0.075, h + 0.06], [0.14, h + 0.17], [0.165, h + 0.22], [0.12, h + 0.2], [0, h + 0.08]], 16, 2.5), '#dfa23e', '#fff0b4')], 0.014, '#4a2a22'); each.push(g);
  }
  const tassels = [-1, 1].map((s) => { const g = group(pipes, s * 0.2, -0.06, 0.12); solid(g, m.skin, [limb([[0, 0, 0, 0.014], [s * 0.05, -0.1, 0.05, 0.014], [s * 0.06, -0.2, 0.06, 0.014]], '#54c0b4', { sides: 6, steps: 3 }), part(small, '#ffd06a', { x: s * 0.06, y: -0.21, z: 0.06, sx: 0.036, sy: 0.034, sz: 0.036 }), part(small, '#54c0b4', { x: s * 0.06, y: -0.28, z: 0.06, sx: 0.036, sy: 0.07, sz: 0.036 })], 0); g.side = s; return g; });
  // mittens to pump with, slippers to hop in
  const arms = [-1, 1].map((s) => { const g = group(body, s * 0.56, 0.6, 0.08); solid(g, m.skin, [limb([[0, 0, 0, 0.07], [s * 0.13, -0.05, 0.05, 0.065], [s * 0.21, -0.14, 0.12, 0.075]], '#a8447c', { sides: 10, steps: 4 }), part(small, '#ffd06a', { x: s * 0.235, y: -0.17, z: 0.14, sx: 0.095, sy: 0.085, sz: 0.095 })], 0.014, LINE, false); g.side = s; return g; });
  const feet = [-1, 1].map((s) => { const g = group(body, s * 0.25, 0.05, 0.18); solid(g, m.skin, [grade(part(ball, null, { sx: 0.165, sy: 0.095, sz: 0.235, z: 0.05 }), '#36507e', '#54c0b4'), part(small, '#ffd06a', { y: 0.1, z: 0.28, s: 0.06 })], 0.014, '#1f2c50', false); return g; });

  const puff = spring(130, 11), flat = spring(210, 11), tip = spring(110, 12), swing = spring(60, 5), pump = spring(150, 13); let beat = 0, was = 'calm', spin = 0;
  return { root, shade, air, mats: m, pose(s, dt = 0.016) {
    const wind = s.ph === 'windup', act = s.ph === 'active', rec = s.ph === 'recover', mv = s.mv, w = smooth(s.w / 0.7), tense = clamp01((s.w - 0.6) / 0.4), shiver = (wind ? tense : 0) * sin(s.b * 62) * 0.022;
    if (was !== s.ph) { if (was === 'active') flat.kick(mv === 'bounce' ? -11 : -3); if (s.ph === 'active' && mv === 'blare') flat.kick(5); if (s.ph === 'dead') flat.kick(6); was = s.ph; }
    const step = floor(s.hop / PI); if (step !== beat) { beat = step; if (s.run > 0.2) flat.kick(-3.2); }
    // air in the bag
    const full = wind ? (mv === 'bounce' ? 0.15 : mv === 'phut' ? w * 0.8 : w * 1.15) : act ? (mv === 'blare' ? 1.1 * (1 - s.a) : mv === 'phut' ? 0.75 - s.a * 0.9 : 0.25) : rec && mv === 'phut' ? -0.62 * (1 - smooth((s.r - 0.6) / 0.4)) : rec && mv === 'blare' ? -0.3 * (1 - s.r) : s.ph === 'stagger' ? -0.35 : s.warn ? 0.45 + 0.35 * sin(s.b * 8) : 0;
    const p = puff.to(full, dt), low = wind && mv === 'bounce' ? w * 0.5 : 0, f = flat.to(-low, dt), br = sin(s.b * (s.sleep ? 1.3 : 2.5)) * (s.sleep ? 0.05 : 0.028);
    const hop = abs(sin(s.hop)) * s.run, d = s.dead, fly = d ? clamp01((d - 0.08) / 0.52) : 0, out = d ? smooth((d - 0.1) / 0.5) : 0, flop = clamp01((d - 0.6) / 0.1);
    let tall = 1 + p * 0.15 + br + hop * 0.14 + f, fat = 1 + p * 0.4 - br * 0.6 - f * 0.55 - hop * 0.05;
    if (act && mv === 'bounce') { tall += 0.22 * cos(s.a * PI * 2); fat -= 0.12 * cos(s.a * PI * 2); }
    if (d) { tall *= 1 - out * 0.45 - flop * 0.36 + (flop && d < 0.82 ? sin(d * 90) * 0.03 : 0); fat *= 1 - out * 0.34 + flop * 0.55 + (d < 0.1 ? 0.3 * d / 0.1 : 0); }
    tall = max(0.12, tall); fat = max(0.3, fat); bag.scale.set(fat + shiver, mixed(tall, 0.92, flop), mixed(fat - shiver, 0.34, flop)); bag.position.x = shiver;
    // where it is: hops, a somersault, a rush on its own breath, and the last flight of a balloon let go
    let y = hop * 0.46, x = 0, z = 0, rx = 0, ry = 0, rz = sin(s.hop * 0.5) * 0.12 * s.run + sin(s.b * 1.1) * 0.03;
    if (act && mv === 'bounce') { y = 4 * s.a * (1 - s.a) * 2.6; rx = smooth(s.a * 1.1) * PI * 2; }
    if (wind && mv === 'blare') { rx = -0.34 * w + tense * 0.06; } if (act && mv === 'blare') { rx = 0.42 * (1 - s.a * 0.6); z = -0.16 * (1 - s.a); }
    if (wind && mv === 'phut') { rx = 0.3 * w; z = -0.22 * w; } if (act && mv === 'phut') { y = 0.4 + sin(s.a * 21) * 0.14; rx = 0.62; rz = sin(s.a * 16) * 0.5; }
    if (rec && mv === 'phut') { rx = 0.2 * (1 - s.r); rz = sin(s.b * 5) * 0.12 * (1 - s.r); }
    if (s.ph === 'stagger') { rx = sin(s.b * 6.5) * 0.2; rz = cos(s.b * 6.5) * 0.24; }
    if (d) { const a = fly * PI * 5, r = sin(fly * PI) * 1.15; x = sin(a) * r; z = cos(a) * r - r; y = sin(min(1, fly * 1.02) * PI) * 2.1 + abs(sin(fly * PI * 5)) * 0.35 * (1 - fly); rx = fly < 1 ? 1.1 * sin(fly * PI) : 0; ry = a; rz = fly < 1 ? sin(fly * 24) * 0.7 : 0; }
    if (flop) { rx = -1.42 * smooth(flop); y = 0.34 * flop; ry = 0; }
    const lift = 0.5 * size * tall; y += lift * (1 - cos(rx)) * (flop ? 0 : 1) + abs(sin(rx)) * 0.34 * (flop ? 0 : 1); z -= flop ? 0 : lift * sin(rx) * cos(ry);      // it turns about its middle, not about its feet
    body.position.set(x, max(0, y), z); body.rotation.set(rx, ry, rz);
    // pipes: forward to blow, backward to flee forward, drooping when it is out of breath
    const want = wind && mv === 'blare' ? w * 1.55 : act && mv === 'blare' ? 1.2 : wind && mv === 'phut' ? -w * 1.25 : act && mv === 'phut' ? -1.45 : rec && mv === 'phut' ? 0.95 * (1 - s.r) : d ? 0.5 * out - flop * 0.35 : 0, t = tip.to(want, dt); pipes.rotation.x = t;
    each.forEach((g, i) => { g.rotation.z = g.t * (1 + p * 0.45 + (d ? out * 0.9 : 0)) + sin(s.b * 2.6 + i * 2) * 0.06 + (rec && mv === 'phut' ? sin(s.b * 7 + i) * 0.1 : 0); const k = 1 + max(0, p) * 0.3 + (act && mv === 'blare' ? sin(s.b * 75 + i) * 0.16 : 0), up = 1 + (s.warn ? max(0, sin(s.b * 8 + i * 2)) * 0.12 : 0) - (act ? 0.08 : 0); g.scale.set(k, up, k); });
    const sw = swing.to(-t * 0.5 - s.run * 0.4 + rz * 0.8, dt); tassels.forEach((g) => { g.rotation.x = sw - 0.1; g.rotation.z = g.side * (max(0, p) * 0.5 + abs(swing.d) * 0.03) - rz * 0.6; });
    // elbows: they squeeze as it blows, fly up in fright, and pump while it warns
    const pm = pump.to(wind ? -w * 1.1 : act ? 0.9 : s.ouch > 0 || s.ph === 'stagger' ? -1.7 : s.warn ? sin(s.b * 8) * 0.8 : d ? -1.9 + flop * 2.2 : sin(s.b * 2.5) * 0.12 - hop * 1.1, dt);
    arms.forEach((g, i) => { g.rotation.z = g.side * -pm; g.rotation.x = s.run * sin(s.hop + i * PI) * 0.5; g.position.x = g.side * 0.55 * fat; g.position.y = 0.6 * tall; });
    feet.forEach((g, i) => { g.position.set((i ? 1 : -1) * 0.25, 0.05 + max(0, sin(s.hop + i * 0.6)) * 0.12 * s.run, 0.18 - f * 0.25); g.rotation.x = -0.7 * hop + (act && mv === 'phut' ? 1.1 + sin(s.b * 40 + i * PI) * 0.4 : 0) + (wind && mv === 'phut' ? max(0, sin(s.b * 26 + i * PI)) * 0.7 * tense : 0) + (d && !flop ? sin(s.b * 38 + i * PI) * 0.7 : 0); });
    const [mood, lids] = feeling(s, 0.4); look.show(mood, lids, s.look, s.warn || wind ? 0.2 : 0, dt);
    cheeks.forEach((g, i) => { const k = 1 + max(-0.35, p) * 0.75 + (act && mv === 'blare' ? sin(s.b * 50 + i) * 0.05 : 0); g.scale.set(k, k, k * 1.1); });
    const o = s.ouch > 0 ? 1.7 : d || s.ph === 'stagger' ? 1.35 : wind ? 0.45 : act ? 1.9 : s.warn ? 1.25 : s.sleep ? 0.8 + sin(s.b * 1.3) * 0.35 : 0.8; mouth.scale.set(o, o * (d || s.ph === 'stagger' ? 1.4 : 1), 1);
    m.lit.emissiveIntensity = 0.14 + max(0, p) * 0.75 + tense * (wind ? 0.5 : 0);
  } };
}
