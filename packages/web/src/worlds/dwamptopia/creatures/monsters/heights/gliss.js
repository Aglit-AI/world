// monsters/heights/gliss.js: the Glissel, a skater that has never needed legs. See look.js.
import { ball, small, grade, oval, limb, group, paints, solid, shadow, part, THREE } from './shape.js';
import { face, feeling } from './face.js';
import { spring, smooth, clamp01 } from '../../../battles/worldboss/motion.js';

const { sin, cos, PI, max, min, abs } = Math, DEEP = '#22406f', ice = (pts, w, lo = '#d9f8ff', hi = '#7fd2f4') => grade(limb(pts, null, { wide: w, sides: 10, steps: 4 }), lo, hi), mix = (a, b, k) => a + (b - a) * k;

export function glissel() {
  const root = new THREE.Group(); root.visible = false; const shade = shadow(root, 0.85), air = group(root), m = paints('#9fe8ff'), body = group(air), lean = group(body);
  // one long curve; white below, sea blue above, and three dark bands that run down its back
  const back = grade(limb([[0, 0.5, 0.78, 0.2], [0, 0.42, 0.42, 0.35], [0, 0.36, -0.05, 0.38], [0, 0.31, -0.55, 0.26], [0, 0.34, -0.98, 0.12]], null, { sides: 28, steps: 9 }), '#ffffff', '#4f9ae0', 0.42, 0.72), p = back.attributes.position, c = back.attributes.color, d = new THREE.Color('#2c62ad');
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = 0.85 * smooth((p.getY(i) - 0.48) * 12) * smooth(sin(z * 9.5 + 1.2) * 4 - 1.6); c.setXYZ(i, mix(c.getX(i), d.r, k), mix(c.getY(i), d.g, k), mix(c.getZ(i), d.b, k)); }
  solid(lean, m.skin, [back], 0.022, DEEP);
  const neck = group(lean, 0, 0.56, 0.72), head = group(neck, 0, 0.13, 0.17); solid(head, m.skin, [grade(part(ball, null, { sx: 0.35, sy: 0.31, sz: 0.34 }), '#ffffff', '#4f9ae0', 0.5, 0.72), oval('#ffffff', 0, -0.09, 0.22, 0.17, 0.11, 0.15), oval('#2b3a5c', 0, -0.03, 0.365, 0.05, 0.036, 0.03)], 0.02, DEEP);
  const look = face(head, m.skin, { a: 0.52, R: 0.328, y: 0.045, r: 0.092, iris: '#35b7d8', lid: '#7db4e8' }), gape = group(head, 0, -0.13, 0.35); solid(gape, m.skin, [oval('#34456f', 0, 0, 0, 0.055, 0.05, 0.03), oval('#ff9fae', 0, -0.02, 0.015, 0.032, 0.02, 0.018)], 0);
  solid(head, m.skin, [-1, 1].map((s) => oval('#ffb3c4', s * 0.225, -0.075, 0.235, 0.055, 0.034, 0.022, { ry: s * 0.75 })), 0);
  const plume = group(head, 0, 0.23, -0.06); solid(plume, m.lit, [ice([[0, -0.06, 0.08, 0.08], [0, 0.22, -0.1, 0.11], [0, 0.35, -0.44, 0.06], [0, 0.3, -0.72, 0.01]], 0.5), ice([[0, -0.1, -0.06, 0.07], [0, 0.05, -0.26, 0.08], [0, 0.07, -0.56, 0.01]], 0.5)], 0.014, '#2f6aa0');
  // two ribbons of cold air behind the ears, a blade to skate on, two oars
  const ribbons = [-1, 1].map((s) => { const g = group(neck, s * 0.26, 0.14, 0.02), e = group(g, 0, 0, -0.34); solid(g, m.lit, [ice([[0, 0, 0.03, 0.035], [s * 0.05, 0.02, -0.17, 0.05], [0, 0, -0.36, 0.04]], 1, '#bff1ff', '#6cc6ef')], 0); solid(e, m.lit, [ice([[0, 0, 0.02, 0.04], [-s * 0.04, 0.02, -0.2, 0.045], [s * 0.02, 0, -0.42, 0.006]], 1, '#e6fbff', '#8fdcf8')], 0); return [g, e, s]; });
  solid(lean, m.lit, [ice([[0, 0.12, 0.74, 0.03], [0, 0.03, 0.4, 0.075], [0, 0, -0.1, 0.08], [0, 0.08, -0.55, 0.02]], 0.55)], 0.012, '#2f6aa0', false);
  const oars = [-1, 1].map((s) => { const g = group(lean, s * 0.3, 0.28, 0.3); solid(g, m.skin, [grade(limb([[0, 0, 0, 0.1], [s * 0.24, -0.03, -0.08, 0.15], [s * 0.5, -0.02, -0.24, 0.05]], null, { high: 0.36, sides: 12, steps: 4 }), '#cfe9fb', '#4f9ae0')], 0.014, DEEP, false); return g; });
  // the fan: seven feathers, each with a glowing eye of frost
  const tail = group(lean, 0, 0.35, -0.92), ribs = []; for (let i = 0; i < 7; i++) { const g = group(tail), l = 0.84 - abs(i - 3) * 0.07; solid(g, m.lit, [grade(limb([[0, 0, 0.05, 0.05], [0, 0.04, -0.3 * l, 0.085], [0, 0.1, -0.72 * l, 0.15], [0, 0.15, -l, 0.05]], null, { high: 0.28, sides: 10, steps: 4 }), i % 2 ? '#7fb8f0' : '#c9f1ff', i % 2 ? '#3f86d2' : '#7fd0f2'), part(small, '#ffffff', { y: 0.135, z: -0.7 * l, sx: 0.075, sy: 0.03, sz: 0.085 }), part(small, '#2c62ad', { y: 0.155, z: -0.7 * l, sx: 0.04, sy: 0.025, sz: 0.048 })], 0.012, DEEP, i === 3); ribs.push(g); }

  const fan = spring(130, 11), dig = spring(170, 11), roll = spring(60, 10), trail = spring(50, 6), side = spring(50, 6), press = spring(180, 11); let was = 'calm';
  return { root, shade, air, mats: m, pose(s, dt = 0.016) {
    const wind = s.ph === 'windup', act = s.ph === 'active', rec = s.ph === 'recover', mv = s.mv, stuck = rec && mv === 'skim' && s.r < 0.85, w = smooth(s.w / 0.72), tense = wind ? clamp01((s.w - 0.6) / 0.4) : 0, D = s.dead, T = D * s.fall, over = D ? smooth(T / 0.45) : 0;
    if (was !== s.ph) { if (act) press.kick(mv === 'skim' ? 4 : 2); if (was === 'active') press.kick(mv === 'skim' ? -8 : -3); was = s.ph; }
    const pull = wind && mv === 'skim' ? w : 0, coil = mv === 'carve' ? (wind ? w : act ? 1 : 0) : 0, turnTail = mv === 'spray' ? (wind ? w : act ? 1 : 0) : 0, br = sin(s.b * 2.2) * 0.025, pr = press.to(-pull * 0.2 - coil * 0.1, dt), up = dig.to(stuck ? 0.62 : 0, dt);
    const r = roll.to(max(-0.75, min(0.75, -s.turn * 0.42)) * s.run, dt);
    // where the body is: it leans into its curves, digs in when it misses, and in defeat it slides away on its back, turning
    lean.rotation.z = r + (stuck ? sin(s.b * 17) * 0.12 : s.ph === 'stagger' ? sin(s.b * 8) * 0.34 : coil * 0.5) + over * PI; lean.position.set(tense * sin(s.b * 60) * 0.016, over * 0.72 + (D && T < 0.45 ? sin(T / 0.45 * PI) * 0.8 : 0) + s.run * 0.018 * sin(s.b * 20) + (act && mv === 'spray' ? sin(s.a * PI) * 0.3 : 0), -pull * 0.42);
    lean.rotation.x = up - pull * 0.2 + (D ? sin(T * 9) * 0.08 * max(0, 1.8 - T) : 0); lean.scale.set(1 - pr * 0.55 + br, 1 - pr * 0.4 + br, 1 + pr * 1.05);
    body.rotation.y = act && mv === 'carve' ? s.a * PI * 2 : mv === 'spray' ? (wind ? w * PI * 0.88 : act ? PI * (0.88 + s.a * 0.3) : PI * 1.18 + PI * 0.82 * smooth(s.r * 2)) : wind && mv === 'carve' ? -0.5 * w : D ? 13 * (1 - (1 - min(1, T / 1.9)) ** 2) : 0; body.position.set(0, 0, D ? -1.6 * (1 - (1 - min(1, T / 1.9)) ** 2) : 0);
    // the neck looks at you, coils before a turn, tucks in to sleep
    neck.rotation.set(s.sleep ? 0.35 : -pull * 0.45 + (act && mv === 'skim' ? 0.25 : 0) - up * 0.9 + (s.warn ? -0.2 : 0), coil * 1.3 + (turnTail ? -turnTail * 1.1 : 0) + (D || wind || act ? 0 : s.look * 0.7 + sin(s.b * 0.7) * 0.15), s.sleep ? 0.3 : 0); head.position.y = 0.13 + sin(s.b * 2.2) * 0.015 - (s.sleep ? 0.12 : 0);
    const open = fan.to(turnTail ? 0.42 : s.warn ? 0.36 + 0.05 * sin(s.b * 9) : stuck ? 0.3 : act ? 0.06 : s.ouch > 0 ? 0.4 : D ? 0.34 : 0.13, dt); tail.rotation.set(0.14 + up * 0.5 + turnTail * 1.05 + (s.warn ? 1.05 : 0) + pull * 0.7, coil * -1.3 + sin(s.b * (2 + s.run * 6)) * 0.22 * (1 - turnTail), 0);
    ribs.forEach((g, i) => { g.rotation.y = (i - 3) * open; g.rotation.z = (i - 3) * -0.08; g.rotation.x = sin(s.b * 3 - abs(i - 3)) * 0.05 + (turnTail ? sin(s.b * 40 + i * 2) * 0.05 * tense : 0); g.scale.setScalar(s.broke ? 0.62 : 1); });
    const a = trail.to(s.vz * 0.04 - press.d * 0.03, dt), b = side.to(-s.vx * 0.1 - s.turn * 0.12, dt); for (const [g, e, q] of ribbons) { g.rotation.set(-0.35 + min(0.4, a) + sin(s.b * 3 + q) * 0.1, b + q * -0.12, 0); e.rotation.set(-0.1 + sin(s.b * 3.4 + q - 0.9) * (0.22 + s.run * 0.25), b * 1.5, 0); }
    oars.forEach((o, i) => { const q = i ? 1 : -1; o.rotation.y = q * (0.1 + s.run * 0.75 + (act && mv === 'skim' ? 0.4 : 0)) + (stuck || pull ? sin(s.b * (pull ? 26 : 22) + i * PI) * 0.6 : 0); o.rotation.z = q * (-0.12 + sin(s.b * (s.run > 0.2 ? 7 : 2)) * 0.16 + (s.ouch > 0 ? 0.9 : 0) + coil * 0.7) + (D ? q * sin(T * 16) * 0.6 * max(0, 1.7 - T) : 0); });
    const [mood, lids] = feeling(s, 2.1); look.show(mood, lids, 0, tense * 0.3, dt); const o = D || s.ouch > 0 || s.ph === 'stagger' || stuck ? 1.1 : act ? 1.25 : s.warn ? 0.8 : 0; gape.visible = o > 0; gape.scale.setScalar(o || 1);
    plume.rotation.x = sin(s.b * 2) * 0.07 - s.run * 0.2 - pull * 0.5 + (s.warn ? 0.35 : 0) + press.d * 0.02; m.lit.emissiveIntensity = 0.12 + (wind ? s.w * 0.9 : 0) + (tense && !s.calm ? 0.25 * sin(s.b * 45) * tense : 0) + (act ? 0.5 : 0);
  } };
}
