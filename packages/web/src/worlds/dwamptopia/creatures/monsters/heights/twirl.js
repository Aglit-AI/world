// monsters/heights/twirl.js: the Twirlsam, a seed with one enormous wing and no brakes. See look.js.
import { ball, small, grade, oval, turned, limb, sheet, group, paints, solid, shadow, smile, part, THREE } from './shape.js';
import { face, feeling } from './face.js';
import { spring, smooth, clamp01 } from '../../../battles/worldboss/motion.js';

const { sin, cos, PI, max, min, abs, atan2 } = Math, BARK = '#472a22';

export function twirlsam() {
  const root = new THREE.Group(); root.visible = false; const shade = shadow(root, 0.6), air = group(root), m = paints('#c8ff8a'), body = group(air, 0, 0.62, 0), seed = group(body);
  // a glossy seed: dark crown with a scalloped edge, a pale face
  const shell = grade(turned([[0, -0.5], [0.18, -0.44], [0.43, -0.14], [0.5, 0.1], [0.39, 0.34], [0.16, 0.46], [0, 0.48]], 36, 3), '#a05a34', '#e8a45e', 0.05, 0.8), p = shell.attributes.position, c = shell.attributes.color, pale = new THREE.Color('#ffe9bf'), crown = new THREE.Color('#6d3a2c');
  for (let i = 0; i < p.count; i++) { const a = atan2(p.getX(i), p.getZ(i)), y = p.getY(i), f = smooth((1.02 - Math.hypot(a / 0.95, (y + 0.02) / 0.32)) * 7), t = smooth((y - (0.22 + abs(sin(a * 4)) * 0.07)) * 16); let r = c.getX(i), g = c.getY(i), b = c.getZ(i); for (const [q, k] of [[pale, f], [crown, t]]) { r += (q.r - r) * k; g += (q.g - g) * k; b += (q.b - b) * k; } c.setXYZ(i, r, g, b); }
  solid(seed, m.skin, [shell], 0.022, BARK);
  const look = face(seed, m.skin, { a: 0.4, R: 0.472, y: 0.02, r: 0.105, iris: '#6fa62e', lid: '#c98a52' }), grin = smile(seed, m.skin, -0.13, 0.472, 0.06, 1, 0.012), gape = group(seed, 0, -0.14, 0.455); solid(gape, m.skin, [oval('#5a2c2a', 0, 0, 0, 0.062, 0.064, 0.03), oval('#ff9f9a', 0, -0.03, 0.016, 0.036, 0.022, 0.018)], 0);
  solid(seed, m.skin, [-1, 1].map((s) => oval('#ff9a80', s * 0.315, -0.09, 0.345, 0.065, 0.04, 0.025, { ry: s * 0.74 })), 0);
  // a scarf of two leaves, twig arms with leaf hands, root feet
  const scarf = group(seed, 0, -0.2, 0), ends = [-1, 1].map((s) => { const g = group(scarf, s * 0.07, 0, -0.42); solid(g, m.skin, [grade(limb([[0, 0, 0.02, 0.03], [s * 0.06, -0.03, -0.18, 0.085], [s * 0.05, -0.1, -0.44, 0.01]], null, { high: 0.3, sides: 8, steps: 3 }), '#4f9148', '#a6dc62')], 0.01, '#2c4a2a', false); return g; }); solid(scarf, m.skin, [part(new THREE.TorusGeometry(0.425, 0.055, 8, 28), '#84c653', { rx: PI / 2 })], 0.012, '#2c4a2a', false);
  const arms = [-1, 1].map((s) => { const g = group(seed, s * 0.44, -0.1, 0.08); solid(g, m.skin, [limb([[0, 0, 0, 0.03], [s * 0.12, -0.04, 0.03, 0.026], [s * 0.22, 0.02, 0.07, 0.024]], '#7c4f33', { sides: 6, steps: 3 }), part(small, '#a6dc62', { x: s * 0.29, y: 0.06, z: 0.09, sx: 0.09, sy: 0.055, sz: 0.035, rz: s * 0.6 })], 0.01, BARK, false); g.side = s; return g; });
  const feet = [-1, 1].map((s) => { const g = group(seed, s * 0.15, -0.44, 0.04); solid(g, m.skin, [part(small, '#6d3a2c', { y: -0.05, z: 0.04, sx: 0.085, sy: 0.06, sz: 0.125 })], 0.012, BARK, false); return g; });
  // the bud on its crown, and the great wing that turns round it: gold, with autumn at its edge
  const bud = group(seed, 0, 0.46, 0); solid(bud, m.lit, [grade(turned([[0, -0.05], [0.12, 0], [0.14, 0.1], [0.06, 0.21], [0, 0.24]], 14, 2.5), '#5f9c3a', '#d4f58a')], 0.012, '#35532a', false);
  const rotor = group(seed, 0, 0.54, 0), wing = group(rotor); wing.rotation.x = -PI / 2 + 0.12;
  const leaf = sheet([[0, -0.07], [0.45, -0.2], [1.05, -0.3], [1.66, -0.18], [1.92, 0.14], [1.66, 0.48], [1.05, 0.56], [0.45, 0.3], [0, 0.08]], 0.022, 0.1, '#f6cf5e', '#fff0a8'), lp = leaf.attributes.position, lc = leaf.attributes.color, red = new THREE.Color('#e8663c');
  for (let i = 0; i < lp.count; i++) { const k = 0.85 * smooth((lp.getX(i) - 0.9) / 1.0) + 0.4 * smooth((lp.getY(i) - 0.34) / 0.2); lc.setXYZ(i, lc.getX(i) + (red.r - lc.getX(i)) * min(1, k), lc.getY(i) + (red.g - lc.getY(i)) * min(1, k), lc.getZ(i) + (red.b - lc.getZ(i)) * min(1, k)); }
  solid(wing, m.skin, [leaf], 0.016, '#7a3a28'); const veins = [limb([[0, 0, 0.055, 0.055], [0.6, -0.09, 0.055, 0.044], [1.3, -0.11, 0.03, 0.022], [1.8, 0.08, -0.05, 0.008]], '#b5622f', { sides: 6, steps: 4 })]; for (let i = 0; i < 5; i++) veins.push(limb([[0.4 + i * 0.25, -0.07, 0.045, 0.016], [0.55 + i * 0.26, 0.14, 0.045, 0.013], [0.62 + i * 0.25, 0.35, 0.02, 0.006]], '#c9803a', { sides: 5, steps: 3 })); solid(wing, m.skin, veins, 0);
  const tips = [[group(rotor, 0.9, 0, 0), group(rotor, 1.95, 0, 0)]], sprout = group(root); solid(sprout, m.skin, [limb([[0, -0.05, 0, 0.03], [0.02, 0.16, 0, 0.026], [0, 0.34, 0, 0.02]], '#6fae48', { sides: 6, steps: 3 }), part(small, '#b9ea70', { x: 0.17, y: 0.4, sx: 0.18, sy: 0.035, sz: 0.09, rz: 0.45 }), part(small, '#9ad45a', { x: -0.17, y: 0.4, sx: 0.18, sy: 0.035, sz: 0.09, rz: -0.45 })], 0.012, '#2c4a2a', false); sprout.visible = false;

  const nose = spring(110, 11), flat = spring(120, 9), squash = spring(220, 10), trail = spring(50, 5), side = spring(50, 5), rate = spring(26, 9), wave = [spring(120, 10), spring(120, 10)]; let was = 'calm', spin = 0;
  return { root, shade, air, mats: m, trail: { limbs: tips, color: '#ffc27a', moves: { flail: 1, drill: 1 }, early: true }, pose(s, dt = 0.016) {
    const wind = s.ph === 'windup', act = s.ph === 'active', rec = s.ph === 'recover', mv = s.mv, drill = mv === 'drill', flail = mv === 'flail', dizzy = (rec && drill && s.r < 0.8) || s.ph === 'stagger', w = smooth(s.w / 0.72), tense = wind ? clamp01((s.w - 0.6) / 0.4) : 0, D = s.dead, T = D * s.fall;
    if (was !== s.ph) { if (was === 'active') squash.kick(drill ? -11 : -3); if (act) squash.kick(4); was = s.ph; }
    const r = rate.to(D ? 0 : s.sleep ? 0 : dizzy ? 1.2 : act ? 46 : wind ? 16 + 26 * w : s.warn ? 34 : s.ouch > 0 ? 5 : 13 + s.run * 7, dt); spin += r * dt; rotor.rotation.y = -spin;
    const high = wind && drill ? w * 2.4 + tense * 0.15 * sin(s.b * 9) : act && drill ? 2.4 * (1 - s.a * s.a) : wind && mv === 'sow' ? w * 0.6 : 0, n = nose.to(wind && drill ? 0.35 + w * 1.5 : act && drill ? 2.5 : s.vz * 0.055, dt), f = flat.to(dizzy ? 1 : 0, dt), q = squash.to(0, dt), br = sin(s.b * 2.7) * 0.028;
    // beaten: the wing shoots off on its own, the seed drops, bounces and plants itself, and a sprout comes up
    const t1 = max(0, T - 0.25), fall = D ? max(0, 1.5 - 4.6 * t1 * t1) : 0, hop = D && fall <= 0 ? abs(sin((t1 - 0.57) * 6.2)) * 0.55 * max(0, 1 - (t1 - 0.57) * 1.7) : 0, dig = D ? smooth((T - 1.35) / 0.35) : 0;
    body.position.set(tense * sin(s.b * 60) * 0.016, D ? 0.5 + fall * (T < 0.25 ? T * 4 : 1) + hop - dig * 1.15 : 0.62 + high + sin(s.b * 2.7) * 0.09 * (1 - f) - f * 0.14, 0); body.rotation.set(D ? T * 5 * (1 - dig) : n + f * 0.15, D ? 0 : act && drill ? s.a * PI * 4 : 0, D ? 0 : f * (0.5 + sin(s.b * 5) * 0.16) - s.vx * 0.05);
    seed.rotation.y = sin(s.b * 1.2) * 0.12 + (act && flail ? s.a * PI * 4 : wind && flail ? -w * 0.9 : 0) + (dizzy ? sin(s.b * 4) * 0.35 : 0); seed.rotation.z = wind && mv === 'sow' ? sin(s.b * 30) * 0.16 * s.w : 0; seed.scale.set(1 - q * 0.5 - br, 1 + q + br, 1 - q * 0.5 - br); seed.visible = dig < 0.98;
    const low = flail && (wind || act) ? (wind ? w : 1) : 0; if (D) { rotor.position.y = 0.54 + T * T * 3.2; rotor.rotation.set(0.25, -T * 26, sin(T * 5) * 0.4); rotor.visible = T < 1.5; rotor.scale.setScalar(max(0.05, 1 - smooth((T - 0.9) / 0.55))); body.rotation.set(0, 0, 0); seed.rotation.x = min(1, T / 1.3) * PI * 4; } else { rotor.visible = true; seed.rotation.x = 0; rotor.position.y = 0.54 - low * 0.42; rotor.rotation.z = -low * 0.28 + f * 0.28; rotor.scale.setScalar((s.broke ? 0.8 : 1) * (1 + low * 0.12)); }
    wing.rotation.x = -PI / 2 + 0.3 + min(0.25, r * 0.005) + low * 0.2 + (s.sleep ? 0.5 : 0);
    bud.scale.setScalar((s.broke ? 0.6 : 1) * (dizzy ? 1.35 + sin(s.b * 9) * 0.14 : 1 + tense * 0.2)); feet.forEach((g, i) => { g.rotation.x = sin(s.b * 5 + i * PI) * 0.4 + n * -0.3 + (dizzy || D ? sin(s.b * 15 + i * 2) * 0.6 : 0) + (act && drill ? 0.9 : 0); });
    const a = trail.to(s.vz * 0.05 + high * 0.05 + (act ? 0.6 : 0), dt), b = side.to(s.vx * 0.06, dt); ends.forEach((g, i) => { g.rotation.set(-0.35 + min(1.4, a) + sin(s.b * 4 + i) * 0.16, b + (i ? 0.2 : -0.2), 0); });
    arms.forEach((g, i) => { const v = wave[i].to(s.ouch > 0 || dizzy || (D && T < 1.4) ? 1.1 : wind && drill ? -0.5 : wind && mv === 'sow' ? 0.9 + 0.3 * sin(s.b * 28 + i * PI) : act && drill ? -0.9 : s.warn ? 0.6 + 0.4 * sin(s.b * 13 + i * PI) : wind && flail ? 0.5 * w : 0.1 * sin(s.b * 2.7 + i), dt); g.rotation.z = g.side * v; });
    let [mood, lids] = feeling(s, 0.2); if (dizzy && !(s.ouch > 0)) mood = 'dizzy'; look.show(mood, lids, s.look * 0.7, wind && drill ? -0.4 : 0, dt); const o = D || s.ouch > 0 || dizzy ? 1.05 : act ? 1.45 : s.warn ? 0.8 : 0; gape.visible = o > 0; grin.visible = !o; gape.scale.setScalar(o || 1);
    m.lit.emissiveIntensity = dizzy ? 0.9 : 0.12 + (wind ? s.w * 0.7 : 0); const up = D ? smooth((T - 1.6) / 0.3) * (1 - smooth((D - 0.92) / 0.08)) : 0; sprout.visible = up > 0.01; if (up) { sprout.scale.set(up, up * (1 + 0.35 * sin(up * PI)), up); sprout.rotation.z = sin(T * 9) * 0.14; }
  } };
}
