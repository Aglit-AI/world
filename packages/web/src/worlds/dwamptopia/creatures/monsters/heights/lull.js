// monsters/heights/lull.js: the Stonelull, a drifting sleepyhead, and the stone it sings to. The stone has a face too. See look.js.
import { ball, small, grade, oval, turned, limb, group, paints, solid, shadow, smile, part, THREE } from './shape.js';
import { face, feeling } from './face.js';
import { spring, smooth, clamp01 } from '../../../battles/worldboss/motion.js';

const { sin, cos, PI, max, min, abs, atan2 } = Math, mix = (a, b, k) => a + (b - a) * k, NIGHT = '#2c3666', FRONDS = 7;

export function stonelull() {
  const root = new THREE.Group(); root.visible = false; const shade = shadow(root, 0.62), air = group(root), m = paints('#ffe9a8'), body = group(air, 0, 1.62, 0), sac = group(body);
  // a bulb of dusk: cream below, blue above, with a scalloped edge between them and stars on its crown
  const bulb = grade(turned([[0, -0.62], [0.1, -0.56], [0.3, -0.36], [0.56, -0.02], [0.63, 0.28], [0.47, 0.62], [0.2, 0.79], [0, 0.83]], 40, 3), '#fff3da', '#5f7fdc', 0.62, 1), p = bulb.attributes.position, c = bulb.attributes.color, lo = new THREE.Color('#ffe3bf'), hi = new THREE.Color('#86a8f5');
  for (let i = 0; i < p.count; i++) { const a = atan2(p.getX(i), p.getZ(i)), k = smooth((p.getY(i) - (0.33 + abs(sin(a * 3)) * 0.11 - (cos(a) > 0.2 ? 0.02 : 0.14))) * 11 + 0.5); c.setXYZ(i, mix(lo.r, min(hi.r, c.getX(i)), k), mix(lo.g, min(hi.g, c.getY(i)), k), mix(lo.b, hi.b, k)); }
  solid(sac, m.skin, [bulb], 0.022, NIGHT);
  const stars = []; for (const [a, y, r] of [[0.55, 0.6, 0.045], [-0.7, 0.56, 0.06], [0, 0.7, 0.035], [2.2, 0.52, 0.07], [3, 0.62, 0.05], [-2.2, 0.5, 0.055], [1.5, 0.48, 0.04], [-1.45, 0.62, 0.035]]) { const q = y > 0.6 ? 0.47 - (y - 0.6) * 1.35 : 0.6 - (y - 0.3) * 0.36; stars.push(part(small, '#fff4bf', { x: sin(a) * q, y, z: cos(a) * q, sx: r, sy: r * 0.35, sz: 0.02, ry: a, rx: -0.5 }), part(small, '#fff4bf', { x: sin(a) * q, y, z: cos(a) * q, sx: r * 0.35, sy: r, sz: 0.02, ry: a, rx: -0.5 })); } solid(sac, m.lit, stars, 0);
  const look = face(sac, m.skin, { a: 0.38, R: 0.585, y: 0.08, r: 0.105, iris: '#5b74d6', lid: '#f3cfa8', pitch: 0.12 }), grin = smile(sac, m.skin, -0.1, 0.56, 0.06, 1, 0.012), gape = group(sac, 0, -0.12, 0.55);
  solid(gape, m.skin, [oval('#5c3350', 0, 0, 0, 0.06, 0.07, 0.03)], 0); solid(sac, m.skin, [-1, 1].map((s) => oval('#ffab9e', s * 0.4, -0.06, 0.4, 0.085, 0.05, 0.03, { ry: s * 0.78 })), 0);
  // a nightcap that lags behind, two paddles, and a hem of soft fronds
  const cap = group(sac, 0, 0.72, 0), end = group(cap, 0.13, 0.3, -0.06); solid(cap, m.skin, [part(new THREE.TorusGeometry(0.2, 0.055, 8, 22), '#fff1cf', { y: 0.02, rx: PI / 2 }), limb([[0, 0, 0, 0.18], [0.03, 0.16, -0.02, 0.14], [0.13, 0.3, -0.06, 0.09]], '#4a68c9', { sides: 14, steps: 3 })], 0.016, NIGHT);
  solid(end, m.skin, [limb([[-0.03, -0.04, 0, 0.09], [0.13, 0.03, -0.02, 0.065], [0.25, -0.07, -0.03, 0.035]], '#4a68c9', { sides: 10, steps: 3 }), oval('#fff1cf', 0.28, -0.13, -0.03, 0.09)], 0.014, NIGHT, false);
  const fins = [-1, 1].map((s) => { const g = group(sac, s * 0.55, 0.04, 0); solid(g, m.skin, [grade(limb([[0, 0, 0, 0.1], [s * 0.22, 0.05, -0.04, 0.19], [s * 0.44, 0.0, -0.12, 0.09]], null, { high: 0.3, sides: 12, steps: 4 }), '#8fb0ff', '#c8d9ff')], 0.014, NIGHT, false); return g; });
  const fronds = []; for (let i = 0; i < FRONDS; i++) { const a = (i + 0.5) / FRONDS * PI * 2, g = group(sac, sin(a) * 0.3, -0.34, cos(a) * 0.3); g.rotation.y = a; const f = group(g); solid(f, m.skin, [grade(limb([[0, 0.05, 0, 0.09], [0, -0.13, 0.07, 0.085], [0, -0.28, 0.04, 0.03]], null, { sides: 8, steps: 3, high: 1 }), '#7f9cf0', '#fbdcbc')], 0); fronds.push(f); }
  // the tail, and the stone it hugs: asleep, with moss for a blanket
  const tail = group(body, 0, -0.55, 0), curl = group(tail), stone = group(tail, 0, -0.78, 0), rock = grade(turned([[0, -0.32], [0.22, -0.3], [0.39, -0.08], [0.38, 0.1], [0.22, 0.29], [0, 0.33]], 28, 3), '#656d92', '#b4c0d8');
  solid(tail, m.skin, [limb([[0, 0.06, 0, 0.12], [0.02, -0.18, 0.02, 0.08], [-0.05, -0.38, -0.06, 0.07], [0.02, -0.52, -0.2, 0.066]], '#f8dcbc', { sides: 10, steps: 4 })], 0.014, '#5a4a63'); solid(curl, m.skin, [limb([[0.02, -0.5, -0.2, 0.066], [0.3, -0.6, -0.26, 0.066], [0.44, -0.8, 0, 0.062], [0.3, -0.98, 0.22, 0.055], [0.05, -1.02, 0.3, 0.03]], '#f8dcbc', { sides: 10, steps: 4 })], 0.014, '#5a4a63', false);
  solid(stone, m.skin, [rock, part(ball, '#74ad55', { y: 0.2, z: -0.03, sx: 0.31, sy: 0.16, sz: 0.3 }), part(small, '#a4d574', { x: 0.2, y: 0.17, z: 0.14, sx: 0.11, sy: 0.08, sz: 0.1 }), part(small, '#a4d574', { x: -0.17, y: 0.16, z: 0.19, sx: 0.09, sy: 0.07, sz: 0.08 })], 0.022, '#33364d');
  const doze = face(stone, m.skin, { a: 0.42, R: 0.402, y: -0.02, r: 0.08, iris: '#8d9cc4', lid: '#8d99b8' }); solid(stone, m.skin, [-1, 1].map((s) => part(small, '#e59a9a', { x: s * 0.265, y: -0.12, z: 0.29, sx: 0.055, sy: 0.032, sz: 0.018, ry: s * 0.72 })), 0);

  const lift = spring(60, 11), sit = spring(150, 10), sway = spring(90, 7), lag = spring(45, 5), side = spring(45, 5), puff = spring(150, 10); let was = 'calm', yaw = 0;
  return { root, shade, air, mats: m, trail: { limbs: [[group(stone, 0, 0.35, 0), group(stone, 0, -0.35, 0)]], color: '#b9ccff', moves: { swing: 1, heave: 1 } }, pose(s, dt = 0.016) {
    const wind = s.ph === 'windup', act = s.ph === 'active', rec = s.ph === 'recover', mv = s.mv, drop = mv === 'drop', gone = (act && drop) || (rec && drop && s.r < 0.72), w = smooth(s.w / 0.72), tense = wind ? clamp01((s.w - 0.6) / 0.4) : 0, D = s.dead, T = D * s.fall;
    if (was !== s.ph) { if (was === 'active') { sit.kick(drop ? 5 : 2); puff.kick(3); } if (act) puff.kick(-4); was = s.ph; }
    const up = lift.to((wind && drop) || (act && drop) ? 2.1 : wind && mv === 'heave' ? 0.35 * w : 0, dt), low = sit.to(rec && drop ? 0.66 : s.ph === 'stagger' ? 0.45 : 0, dt), pf = puff.to(tense * 0.12 + (s.warn ? 0.1 + 0.06 * sin(s.b * 7) : 0), dt);
    const bob = sin(s.b * 1.7) * 0.09 * (1 - low), br = sin(s.b * 1.7 + 1) * 0.035 + pf, go = D ? smooth((T - 0.35) / 1.3) : 0, fat = D ? 0.32 * smooth(T / 0.35) + 0.12 * sin(T * 14) * (1 - go) : 0;
    // beaten: it lets go, swells with surprise and floats off in circles, asleep before it is gone
    body.position.set(D ? sin(T * 4.4) * go * 0.9 : 0, 1.62 + up + bob - low * 1.08 + go * go * 4.6, D ? (1 - cos(T * 4.4)) * go * 0.6 : 0); const pop = D ? 1 - smooth((D - 0.82) / 0.1) : 1;
    sac.scale.set((1 + br + low * 0.24 + fat) * max(0.01, pop), (1 - br * 0.8 - low * 0.26 + fat) * max(0.01, pop), (1 + br + low * 0.24 + fat) * max(0.01, pop)); sac.position.x = tense * sin(s.b * 60) * 0.015;
    if (act && mv === 'swing') yaw = -2.6 + s.a * (2.6 + PI * 2); else if (wind && mv === 'swing') yaw = -2.6 * w; else yaw *= rec && mv === 'swing' ? 0 : 1 - min(1, dt * 8);
    body.rotation.y = yaw; body.rotation.x = s.run * 0.24 + (wind && mv === 'heave' ? -0.3 * w : act && mv === 'heave' ? 0.35 : 0); body.rotation.z = s.ph === 'stagger' ? sin(s.b * 7) * 0.28 : sin(s.b * 0.9) * 0.07 + (D ? sin(T * 9) * 0.25 * (1 - go) : 0) - s.vx * 0.03;
    const t = sway.to(wind && mv === 'heave' ? 1.5 * w : act && mv === 'heave' ? -1.5 : (wind || act) && mv === 'swing' ? 1.2 * (wind ? w : 1) : -s.vz * 0.06, dt);
    if (gone || D) tail.rotation.set(0, 0, 0); else tail.rotation.set(t + sin(s.b * 1.7) * 0.09, 0, sin(s.b * 1.2) * 0.12 + s.vx * 0.04 + tense * sin(s.b * 50) * 0.03);
    // dropped, the stone lies on the ground, wide awake, until the tail finds it again
    const floor = -(body.position.y - 0.55 - 0.32), fell = D ? min(1, T / 0.42) : 1; stone.position.set(D ? -body.position.x : 0, act && drop ? mix(-0.78, floor, s.a * s.a) : gone ? floor : D ? mix(-0.78, floor, fell * fell) + (T > 0.42 ? abs(sin((T - 0.42) * 7)) * 0.3 * max(0, 1 - (T - 0.42) * 1.9) : 0) : -0.78, D ? -body.position.z : 0);
    stone.rotation.z = D ? sin(T * 8) * 0.25 * max(0, 1.4 - T) : gone ? sin(s.b * 13) * 0.1 : 0; curl.rotation.x = gone || D ? 0.7 : 0; curl.scale.setScalar(gone || D ? 0.8 : 1); body.scale.setScalar(1);
    const fright = gone || (act && mv !== 'drop') || D; doze.show(fright ? (D && T > 0.9 ? 'open' : 'ouch') : 'shut', D ? (((T * 3) | 0) % 3 ? 1 : 0.08) : 1, D ? sin(T * 2.4) : 0, 0, dt);
    const lz = lag.to(-s.vz * 0.09 - lift.d * 0.05, dt), lx = side.to(-s.vx * 0.07 + sin(s.b * 1.3) * 0.12, dt); cap.rotation.set(lz * 0.5, 0, lx * 0.6); end.rotation.set(lz, 0, lx * 1.6 + sin(s.b * 1.3 - 0.8) * 0.2 - lift.d * 0.12);
    fins.forEach((f, i) => { const q = i ? 1 : -1, fast = wind && drop ? 17 : 2.4 + s.run * 6 + (s.ouch > 0 ? 20 : 0); f.rotation.z = q * (0.12 + sin(s.b * fast) * (0.36 + tense * 0.3) + low * 0.6) + (mv === 'swing' && (wind || act) ? q * 0.7 : 0); f.rotation.x = -s.run * 0.4; });
    fronds.forEach((f, i) => { f.rotation.x = 0.12 + sin(s.b * 2.2 - i * 0.9) * 0.16 + low * 0.9 + abs(lz) * 0.4 + pf + (act ? 0.5 : 0); });
    let [mood, lids] = feeling(s, 1.3); if (D && T > 1) mood = 'shut'; if (mood === 'open') lids = min(lids, 0.62 + 0.38 * (rec ? 1 : 0)); look.show(mood, lids, s.look * 0.7, tense * 0.3, dt); const o = D ? 1 : s.ouch > 0 || s.ph === 'stagger' || gone ? 1.15 : act ? 1.3 : s.warn ? 0.7 + 0.25 * sin(s.b * 7) : s.sleep ? 0.45 + 0.2 * sin(s.b * 1.7) : 0; gape.visible = o > 0; grin.visible = !o; gape.scale.setScalar(o || 1);
    m.lit.emissiveIntensity = 0.35 + (s.calm ? 0.05 : 0.2) * sin(s.b * 2.1) + (wind ? s.w * 1.2 : 0) + low * 0.5;
  } };
}
