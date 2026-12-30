// monsters/heights/loaf.js: the Thunderloaf, a thundercloud that rises like bread and is as easily hurt. See look.js.
import { ball, small, grade, oval, turned, limb, group, paints, solid, shadow, smile, part, THREE } from './shape.js';
import { face, feeling } from './face.js';
import { spring, smooth, clamp01 } from '../../../battles/worldboss/motion.js';

const { sin, cos, PI, max, min, abs, hypot } = Math, SLATE = '#434878';
const LUMPS = [[0, 0.42, 0, 0.52], [-0.52, 0.22, 0.06, 0.43], [0.54, 0.24, 0, 0.45], [-0.24, 0.32, -0.36, 0.42], [0.3, 0.28, -0.34, 0.42], [-0.82, -0.05, -0.05, 0.31], [0.84, -0.04, -0.02, 0.31], [0, 0.02, 0.24, 0.54]];
/** How far the dough reaches in a direction of length 1. */
const reach = (x, y, z) => { let r = 0.3; for (const [a, b, c, q] of LUMPS) { const t = x * a + y * b + z * c, u = q * q - a * a - b * b - c * c + t * t; if (u > 0) { const w = t + Math.sqrt(u), k = 0.1, h = max(0, k - abs(r - w)) / k; r = max(r, w) + h * h * k * 0.25; } } return r; };
const on = (x, y, z, up = 1) => { const l = hypot(x, y, z), r = reach(x / l, y / l, z / l) * up; return [x / l * r, y / l * r, z / l * r]; };

export function thunderloaf() {
  const root = new THREE.Group(); root.visible = false; const shade = shadow(root, 0.95), air = group(root), m = paints('#ffe25a'), body = group(air, 0, 0.62, 0), loaf = group(body), N = 40;
  const bun = new THREE.SphereGeometry(1, N, 26), p = bun.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = reach(x, y, z); p.setXYZ(i, x * r, max(-0.3, y * r), z * r); }
  bun.computeVertexNormals(); { const n = bun.attributes.normal; for (let j = 0; j <= 26; j++) { const a = j * (N + 1), b = a + N, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } }
  grade(bun, '#6f77b4', '#ffffff', 0.04, 0.5); { const c = bun.attributes.color, w = new THREE.Color('#ffd9a0'); for (let i = 0; i < p.count; i++) { const k = 0.6 * smooth((p.getY(i) - 0.5) / 0.36); c.setXYZ(i, c.getX(i) + (w.r - c.getX(i)) * k, c.getY(i) + (w.g - c.getY(i)) * k, c.getZ(i) + (w.b - c.getZ(i)) * k); } }     // a crust on top
  solid(loaf, m.skin, [bun], 0.024, SLATE);
  // three cuts in the crust, as a baker makes them. The storm shows through
  const glow = paints('#ffd23c').lit, cuts = []; for (const x of [-0.42, 0, 0.42]) { const q = []; for (let i = 0; i <= 5; i++) { const t = i / 5 - 0.5, [a, b, c] = on(x + t * 0.34, 0.9, -0.05 + t * -0.95 + 0.2, 1.0); q.push([a, b, c, 0.052 * Math.sqrt(max(0.02, 1 - 4 * t * t))]); } cuts.push(limb(q, '#e58a2e', { sides: 6, steps: 3 })); } solid(loaf, glow, cuts, 0);
  // a grump: heavy brows of cloud, cheeks, a mouth turned down, a tear when it has nothing left
  const look = face(loaf, m.skin, { a: 0.26, R: 0.765, y: 0.08, r: 0.108, tall: 1.2, iris: '#e0a11e', lid: '#aab0dd' });
  const brows = [-1, 1].map((s) => { const g = group(loaf, s * 0.21, 0.27, 0.735); solid(g, m.skin, [part(small, '#6f77b4', { sx: 0.13, sy: 0.048, sz: 0.06 }), part(small, '#6f77b4', { x: s * 0.1, y: 0.015, z: -0.02, sx: 0.075, sy: 0.055, sz: 0.055 })], 0); return g; });
  const frown = smile(loaf, m.skin, -0.09, 0.775, 0.065, -1, 0.014), gape = group(loaf, 0, -0.1, 0.765); solid(gape, m.skin, [oval('#4a3566', 0, 0, 0, 0.085, 0.07, 0.03), oval('#ff97a8', 0, -0.035, 0.018, 0.05, 0.026, 0.02)], 0);
  solid(loaf, m.skin, [-1, 1].map((s) => oval('#ffabc0', s * 0.39, -0.04, 0.655, 0.08, 0.05, 0.03, { ry: s * 0.55 })), 0);
  const tears = [-1, 1].map((s) => { const g = group(loaf, s * 0.23, -0.02, 0.78); solid(g, m.skin, [part(small, '#7fd0ff', { sx: 0.035, sy: 0.055, sz: 0.03 })], 0); return g; });
  const hands = [-1, 1].map((s) => { const g = group(body, s * 0.95, 0, 0.35); solid(g, m.skin, [grade(part(ball, null, { sx: 0.17, sy: 0.15, sz: 0.16 }), '#8a92cb', '#ffffff')], 0.016, SLATE, false); g.side = s; return g; });
  // legs of rain, a bolt for a tail, sparks for its rim
  const drops = []; for (const [x, z] of [[-0.48, 0.2], [0.48, 0.2], [-0.42, -0.28], [0.44, -0.28], [0, 0.05], [0.02, -0.35]]) { const g = group(loaf, x, -0.28, z); solid(g, m.skin, [grade(turned([[0, -0.25], [0.085, -0.2], [0.1, -0.11], [0.045, 0.01], [0, 0.07]], 12, 2.5), '#4fb0ff', '#c4ecff')], 0.012, '#2c5a98', false); g.x0 = x; drops.push(g); }
  const zig = new THREE.Shape([[0, 0.1], [0.2, 0.16], [0.14, 0.02], [0.36, 0.06], [0.02, -0.26], [0.09, -0.08], [-0.1, -0.1]].map(([x, y]) => new THREE.Vector2(x, y))), bolt = new THREE.ExtrudeGeometry(zig, { depth: 0.05, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.02, bevelSegments: 1 }); bolt.deleteAttribute('uv');
  const tail = group(loaf, 0, 0.12, -0.72); solid(tail, m.lit, [part(bolt, '#ffd63f', { ry: PI / 2, y: 0.08, s: 1.45 })], 0.016, '#8a5a1a', false);
  const rim = group(body), list = []; for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, r = 1.12 + (i % 2) * 0.12; const q = []; for (let k = 0; k < 4; k++) q.push([sin(a + k * 0.13) * (r + (k % 2) * 0.13), ((i + k) % 3 - 1) * 0.1, cos(a + k * 0.13) * (r + (k % 2) * 0.13), k === 3 ? 0.006 : 0.03]); list.push(limb(q, '#fff3a0', { sides: 5, steps: 2 })); } solid(rim, m.lit, list, 0);
  // what the winner sees when it has rained itself away
  const bow = group(root), arcs = ['#ff8f9c', '#ffc86a', '#fff08a', '#93e39a', '#86c8ff'].map((c, i) => part(new THREE.TorusGeometry(1.25 - i * 0.085, 0.045, 6, 26, PI), c, {})); solid(bow, m.lit, arcs, 0); bow.visible = false;

  const puff = spring(120, 10), flat = spring(190, 9), jig = spring(220, 9), lean = spring(60, 7), side = spring(60, 7), reachUp = [spring(110, 12), spring(110, 12)]; let was = 'calm', dark = 0; const pale = new THREE.Color('#ffffff'), gloom = new THREE.Color('#7f84bb');
  return { root, shade, air, mats: m, pose(s, dt = 0.016) {
    const wind = s.ph === 'windup', act = s.ph === 'active', rec = s.ph === 'recover', mv = s.mv, flop = mv === 'flop', spent = rec && flop && s.r < 0.85, w = smooth(s.w / 0.72), tense = wind ? clamp01((s.w - 0.6) / 0.4) : 0, D = s.dead, T = D * s.fall, rain = D ? smooth((T - 0.25) / 1.15) : 0;
    if (was !== s.ph) { if (was === 'active') { flat.kick(flop ? 7 : 2.5); jig.kick(4); } if (act) jig.kick(6); was = s.ph; }
    const pf = puff.to(wind ? (flop ? w : mv === 'fizz' ? -0.25 * w : 0.35 * w) : s.warn ? 0.3 + 0.12 * sin(s.b * 9) : 0, dt), fl = flat.to(spent ? 0.5 : s.ph === 'stagger' ? 0.24 : wind && flop ? -0.05 : 0, dt), j = jig.to(0, dt), br = sin(s.b * 1.9) * 0.035;
    dark += ((D ? 0.9 * (1 - rain) : spent ? 0.75 : wind ? 0.55 : s.warn ? 0.5 : 0) - dark) * (1 - Math.exp(-7 * dt)); m.skin.color.copy(pale).lerp(gloom, dark);
    const k = D ? 1 - rain * 0.97 : 1, wide = (1 + pf * 0.16 + fl * 0.5 + br - j * 0.05 + (D ? 0.25 * sin(min(1, rain) * PI) : 0)) * max(0.02, k), tall = max(0.12, 1 + pf * 0.5 - fl * 1.05 - br + j * 0.09) * max(0.02, k); loaf.scale.set(wide, tall, wide); loaf.visible = k > 0.05; loaf.position.x = tense * sin(s.b * 58) * 0.025;
    const jump = act && flop ? sin(min(1, s.a * 1.05) * PI) * 2.3 : wind && flop ? 0.35 * w : 0; body.position.y = 0.62 + jump + sin(s.b * 1.4) * 0.1 * (1 - min(1, max(0, fl) * 2)) - max(0, fl) * 0.62 + (D ? rain * 0.75 : 0);
    const lz = lean.to(s.vz * 0.045, dt), lx = side.to(-s.vx * 0.05, dt); body.rotation.set(lz + (wind && mv === 'bolts' ? -0.22 * w : act && mv === 'bolts' ? 0.3 : 0), act && mv === 'fizz' ? s.a * PI * 2 : 0, lx + sin(s.b * 0.9) * 0.06 + (s.ph === 'stagger' ? sin(s.b * 8) * 0.2 : 0));
    // hands: raised to call the lightning, over its ears in fright, flat on the ground when spent
    const call = mv === 'bolts' && (wind || act), hy = wind && mv === 'bolts' ? 0.95 * w : act && mv === 'bolts' ? -0.35 : s.ouch > 0 || s.ph === 'stagger' ? 0.5 : spent ? -0.12 : s.warn ? 0.2 + 0.22 * abs(sin(s.b * 9)) : act && flop ? 0.7 : D ? 0.4 * (1 - rain) : 0.04;
    hands.forEach((g, i) => { const y = reachUp[i].to(hy, dt); g.position.set(g.side * (0.98 + max(0, fl) * 0.45 - (call ? 0.25 : 0)) * max(0.02, k), y + sin(s.b * 2 + i * 2) * 0.05, 0.35 * k + (call ? 0.2 : 0)); g.scale.setScalar(max(0.02, k)); });
    brows.forEach((g, i) => { const q = i ? 1 : -1, cross = wind || act || s.warn ? 1 : s.ouch > 0 || spent || D || s.ph === 'stagger' ? -0.8 : 0.35; g.rotation.z += (q * cross * 0.42 - g.rotation.z) * (1 - Math.exp(-12 * dt)); g.position.y += (0.27 - max(0, cross) * 0.035 + (cross < 0 ? 0.05 : 0) - g.position.y) * (1 - Math.exp(-12 * dt)); });
    drops.forEach((g, i) => { const run = sin(s.b * (3 + s.run * 9) + i * 1.9); if (D) { const t = (T * 1.7 + i * 0.37) % 1; g.position.set(g.x0 * (1 + t * 0.3), -0.28 - t * t * 1.7, g.position.z); g.scale.setScalar(rain < 0.95 ? 1 / max(0.3, k) * (1 - t * 0.4) : 0.01); g.rotation.x = 0; return; } g.position.y = -0.28 + max(0, -run) * 0.05; g.rotation.x = run * (0.25 + s.run * 0.45) - lz; g.rotation.z = -lx * 1.4; const h = max(0.05, 1 - max(0, fl) * 1.8 + (wind && mv === 'bolts' ? 0.2 * w : 0)); g.scale.set(1, h, 1); });
    tail.rotation.set(-pf * 0.6 + lz * 2, 0, sin(s.b * (s.warn || wind ? 14 : 3)) * 0.25); const cry = spent || (D && rain < 0.8); tears.forEach((g, i) => { g.visible = cry; if (cry) { const t = (s.b * 1.5 + i * 0.5) % 1; g.position.y = -0.03 - t * 0.3; g.scale.setScalar(1.1 - t * 0.5); } });
    rim.visible = !D && ((mv === 'fizz' && (wind || act)) || s.warn); if (rim.visible) { rim.rotation.y = s.b * (s.calm ? 3 : 9); const q = s.warn ? 0.75 : act ? 1 + s.a * 1.4 : 0.7 + 0.5 * w; rim.scale.set(q, 1 + (s.calm ? 0 : sin(s.b * 40) * 0.4), q); }
    let [mood, lids] = feeling(s, 1.7); if (D && rain > 0.5) mood = 'shut'; if (spent) mood = 'shut'; look.show(mood, mood === 'open' ? min(lids, 0.82) : lids, s.look * 0.6, tense * 0.3, dt); const o = D || spent ? 0.8 : s.ouch > 0 || s.ph === 'stagger' ? 1 : act ? 1.4 : wind && flop ? 0.45 : s.warn ? 0.7 + 0.2 * sin(s.b * 9) : 0; gape.visible = o > 0; frown.visible = !o; gape.scale.setScalar(o || 1);
    glow.emissiveIntensity = D ? 0.4 * (1 - rain) : wind ? 0.3 + 2.2 * s.w + (tense && !s.calm ? sin(s.b * 50) * 0.7 : 0) : act ? 2.4 : spent ? 0 : s.warn ? 0.9 : 0.25 + 0.12 * sin(s.b * 2); m.lit.emissiveIntensity = 0.3 + (wind ? s.w * 0.9 : 0) + (act ? 0.8 : 0);
    const arc = D ? smooth((T - 1.0) / 0.45) * (1 - smooth((D - 0.88) / 0.12)) : 0; bow.visible = arc > 0.01; if (bow.visible) { bow.scale.set(arc, arc * (1 + 0.18 * sin(min(1, arc) * PI)), arc); bow.position.y = 0.02; }
  } };
}
