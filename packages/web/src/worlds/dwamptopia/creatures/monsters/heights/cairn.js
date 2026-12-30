// monsters/heights/cairn.js: the Tottercairn, four river stones that keep each other company, and two pebbles for hands. See look.js.
import { ball, small, grade, turned, limb, group, paints, solid, shadow, smile, part, THREE } from './shape.js';
import { face, feeling } from './face.js';
import { spring, smooth, clamp01 } from '../../../battles/worldboss/motion.js';

const { sin, cos, PI, max, min, abs, floor, atan2 } = Math;
const INKY = '#33283c', G = 9.5;
//            radius, half height, low colour, high colour, colour of its band
const STONES = [[0.74, 0.33, '#565a7e', '#8f98bd', '#b9c4e4'], [0.6, 0.27, '#a5583f', '#e39a6b', '#ffd2a0'], [0.48, 0.24, '#3f7f80', '#83c5b6', '#d0f0d8'], [0.5, 0.4, '#c49a6a', '#fbe6bd', null]];
const POSE = { bend: 0, twist: 0, gap: 0, low: 0, handY: 0, handZ: 0, handX: 0 };

/** A curl cut into the stone, that lights up. */
const curl = (r, y, a, s) => { const q = []; for (let i = 0; i <= 12; i++) { const t = i / 12, w = t * PI * 3, l = (0.015 + t * 0.1) * s, b = a + sin(w) * l / r; q.push([sin(b) * r, y + cos(w) * l, cos(b) * r, 0.013 * s]); } return limb(q, '#ffd68a', { sides: 5, steps: 2 }); };
/** Where a thrown stone is after t seconds: up, down, and two smaller hops. */
function bounce(t, up, from) {
  let v = up, y = from, left = t; for (let i = 0; i < 4; i++) { const T = (v + Math.sqrt(v * v + 2 * G * y)) / G; if (left < T) return y + v * left - G / 2 * left * left; left -= T; v = Math.sqrt(v * v + 2 * G * y) * 0.42; y = 0; if (v < 0.5) return 0; } return 0;
}
export function tottercairn() {
  const root = new THREE.Group(); root.visible = false; const shade = shadow(root, 0.8), air = group(root), m = paints('#ffb04e'), body = group(air), stones = [];
  let from = body, y = 0;
  STONES.forEach(([r, h, lo, hi, band], i) => {
    const joint = group(from, 0, y, 0), g = group(joint, 0, h, 0), t = turned([[0, -h], [r * 0.6, -h * 0.95], [r * 0.97, -h * 0.4], [r, h * 0.1], [r * 0.78, h * 0.76], [r * 0.32, h * 0.98], [0, h]], 32, 3), p = t.attributes.position;
    if (i < 3) for (let k = 0; k < p.count; k++) { const a = atan2(p.getX(k), p.getZ(k)), w = 1 + sin(a * 2 + i * 1.7) * 0.05 + sin(a * 3 + i) * 0.022; p.setX(k, p.getX(k) * w); p.setZ(k, p.getZ(k) * w); } t.computeVertexNormals();
    grade(t, lo, hi, 0.05, 0.85);
    if (band) { const c = t.attributes.color, b = new THREE.Color(band); for (let k = 0; k < p.count; k++) { const q = 0.75 * smooth(1.4 - abs(p.getY(k) - h * (0.32 + 0.12 * sin(atan2(p.getX(k), p.getZ(k)) * 2 + i))) / (h * 0.13)); c.setXYZ(k, c.getX(k) + (b.r - c.getX(k)) * q, c.getY(k) + (b.g - c.getY(k)) * q, c.getZ(k) + (b.b - c.getZ(k)) * q); } }
    const extra = []; if (i < 2) { const a = i ? -0.9 : 0.8; extra.push(part(ball, '#6fa84e', { x: sin(a) * r * 0.55, y: h * 0.72, z: cos(a) * r * 0.55, sx: r * 0.42, sy: h * 0.34, sz: r * 0.36, ry: a }), part(small, '#a4d566', { x: sin(a) * r * 0.78, y: h * 0.62, z: cos(a) * r * 0.78, sx: r * 0.2, sy: h * 0.26, sz: r * 0.15, ry: a })); }
    solid(g, m.skin, [t, ...extra], 0.022, INKY);
    // the carvings of each stone have a light of their own, so that a warning can climb from the ground to the head
    let glow = null; if (i < 3) { glow = paints('#ff9a3c').lit; solid(g, glow, [curl(r * 1.0, -h * 0.1, 0, 1.45), curl(r * 1.0, -h * 0.1, 1.15, 1.1), curl(r * 1.0, -h * 0.1, -1.15, 1.1)], 0); }
    stones.push({ joint, g, h, r, y, glow, mid: 0 }); from = joint; y = h * 2 - 0.05;
  });
  { let q = 0; for (const s of stones) { q += s.y; s.mid = q + s.h; } }
  // the head: moss for hair, a sprig, brows and a face
  const head = stones[3].g; let hair = [part(ball, '#639c46', { y: 0.2, z: -0.05, sx: 0.47, sy: 0.25, sz: 0.45 })];
  for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2 + 0.3, f = cos(a) > 0.3; hair.push(part(small, i % 2 ? '#84bd55' : '#6fa84e', { x: sin(a) * 0.4, y: f ? 0.235 : 0.1, z: cos(a) * 0.4 - 0.03, sx: 0.16, sy: f ? 0.1 : 0.16, sz: 0.11, ry: a, rx: -0.2 })); }
  solid(head, m.skin, hair, 0.016, '#2f4a2b');
  const look = face(head, m.skin, { a: 0.38, R: 0.492, y: -0.02, r: 0.105, iris: '#4f9e8c', lid: '#dcb988' }); const grin = smile(head, m.skin, -0.18, 0.492, 0.06, 1, 0.013);
  solid(head, m.skin, [-1, 1].map((s) => part(small, '#f39a7c', { x: s * 0.33, y: -0.17, z: 0.35, sx: 0.065, sy: 0.036, sz: 0.02, ry: s * 0.68 })), 0);
  const gape = group(head, 0, -0.18, 0.485); solid(gape, m.skin, [part(small, '#5a2c30', { sx: 0.07, sy: 0.075, sz: 0.035 })], 0);
  const sprig = group(head, 0.05, 0.42, 0); solid(sprig, m.skin, [limb([[0, -0.05, 0, 0.02], [0.02, 0.1, 0, 0.018], [0.05, 0.2, 0, 0.014]], '#5f8a3e', { sides: 6, steps: 3 }), part(small, '#b5e06f', { x: 0.17, y: 0.24, sx: 0.13, sy: 0.026, sz: 0.065, rz: 0.4 }), part(small, '#93cb58', { x: -0.07, y: 0.22, sx: 0.12, sy: 0.026, sz: 0.06, rz: -0.5 })], 0.01, '#2f4a2b', false);
  const flower = group(sprig, 0.05, 0.24, 0), petals = [part(small, '#ffcf4d', { y: 0.03, s: 0.05 })]; for (let i = 0; i < 6; i++) { const a = i * PI / 3; petals.push(part(small, '#ff9fb8', { x: sin(a) * 0.09, y: 0.02, z: cos(a) * 0.09, sx: 0.06, sy: 0.02, sz: 0.06 })); } solid(flower, m.skin, petals, 0);
  const hands = [-1, 1].map((s) => { const g = group(body, s * 0.95, 0.9, 0.1); solid(g, m.skin, [grade(part(ball, null, { sx: 0.2, sy: 0.17, sz: 0.21 }), '#565a7e', '#a9b3d6'), part(small, '#8f98bd', { x: -s * 0.13, y: 0.07, z: 0.1, sx: 0.075, sy: 0.07, sz: 0.09 }), part(small, '#84bd55', { x: s * 0.05, y: 0.13, sx: 0.12, sy: 0.055, sz: 0.12 })], 0.016, INKY, false); g.side = s; return g; });
  const heart = group(stones[2].joint, 0, 0.02, 0); solid(heart, m.lit, [grade(part(ball, null, { sx: 0.2, sy: 0.15, sz: 0.2 }), '#ff7a30', '#ffe6a8')], 0.014, '#8a3f1c', false);

  const bend = spring(150, 13), gap = spring(170, 10), squat = spring(200, 11), hx = [spring(90, 12), spring(90, 12)], hy = [spring(90, 12), spring(90, 12)], hz = [spring(110, 13), spring(110, 13)]; let was = 'calm', beat = 0;
  return { root, shade, air, mats: m, pose(s, dt = 0.016) {
    const wind = s.ph === 'windup', act = s.ph === 'active', rec = s.ph === 'recover', mv = s.mv, top = mv === 'topple', w = smooth(s.w / 0.72), tense = wind ? clamp01((s.w - 0.6) / 0.4) : 0, down = top && (act || (rec && s.r < 0.62)), D = s.dead;
    if (was !== s.ph) { if (act && top) squat.kick(3); if (was === 'active') { squat.kick(top ? -5 : -7); gap.kick(top ? 2.2 : 1.4); } if (s.ph === 'stagger') gap.kick(3); was = s.ph; }
    const step = floor(s.hop * 2 / PI); if (step !== beat) { beat = step; if (s.run > 0.2 && step % 2 === 0) { squat.kick(-2.6); gap.kick(1.1); } }
    if (act && top) bend.v = -0.36 + smooth(s.a) * 0.9;                                   // the fall itself is quick; before and after it is soft
    const b = bend.to(wind && top ? -0.36 * w - sin(s.b * 40) * 0.012 * tense : down ? 0.54 : 0, dt), q = squat.to(wind && mv === 'lob' ? -0.42 * w : wind && mv === 'scatter' ? -0.16 * w : 0, dt);
    const open = max(-0.03, gap.to(s.ph === 'stagger' ? 0.2 : down || (rec && !top) ? 0.15 : wind && mv === 'scatter' ? 0.1 * w : s.warn ? 0.05 + 0.04 * sin(s.b * 19) : 0, dt));
    const hopk = max(0, sin(s.hop * 2)) * s.run, T = D * s.fall; body.position.y = hopk * 0.2; body.rotation.y = 0;
    const spin = mv === 'scatter' ? (wind ? s.w * s.w * 7 : act ? 7 + s.a * 13 : rec ? 20 + 5.13 * smooth(s.r * 1.6) : 0) : 0;
    stones.forEach((n, i) => {
      const f = i / 3, lag = sin(s.b * (s.warn ? 21 : 1.6) - i * 0.9) * (s.warn ? 0.05 : 0.03 + s.run * 0.05) * (i ? 1 : 0.25);
      if (D) {                                                                                // each stone goes its own way; the head comes down last, on top of the others
        const a = [0.3, 2.5, 4.5, 0][i], out = i === 3 ? 0 : [0.12, 1.0, 0.95][i], late = i === 0 ? 0 : 0.05 * i, t = max(0, T - late), go = min(1, t / 0.75);
        n.joint.rotation.set(0, 0, 0); n.joint.position.set(0, i ? n.y * 0 : 0, 0); n.g.position.set(sin(a) * out * go, (i === 3 ? 0.62 + 0.4 : n.h * 0.94) + bounce(t, i ? i === 3 ? 4.5 : 2.8 + i : 0.8, i ? max(0, n.mid - (i === 3 ? 1.02 : n.h)) : 0), cos(a) * out * go);
        const r = 1 - smooth(t / 1.15); n.g.rotation.set(i ? r * (i === 3 ? 6.28 : 5) : 0, i === 3 ? 0 : a * go, (i === 3 ? 0.22 : i ? 0.16 * (i % 2 ? 1 : -1) : 0) * (1 - r)); n.g.scale.set(1, 1, 1);
      } else {
        n.joint.position.set(0, n.y + (i ? open : 0), 0); n.joint.rotation.x = b * (i ? 1 : 0.55) + s.vz * 0.05 * i + (i ? s.run * 0.06 * sin(s.hop * 2 - i) : 0); n.joint.rotation.z = lag + (s.ph === 'stagger' ? sin(s.b * 8 - i) * 0.13 : 0) + sin(s.hop - i * 0.7) * 0.1 * s.run;
        const k = 1 + q * (i < 3 ? 1 : 0.4), o = act && mv === 'scatter' ? sin(s.a * PI) * 2.1 * (i % 2 ? 1 : -1) : 0, a = s.a * 9 + i * 1.5; n.g.scale.set(1 - q * 0.22, k, 1 - q * 0.22); n.g.position.set(i < 3 ? cos(a) * o : 0, n.h * k, i < 3 ? sin(a) * o : 0); n.g.rotation.set(0, i === 3 ? s.look * 0.5 : (i % 2 ? 1 : -1) * spin, 0);
        if (i && q) n.joint.position.y += q * stones[i - 1].h * 2;
      }
      // the light climbs: ground, middle, neck, and then it strikes
      if (n.glow) n.glow.emissiveIntensity = wind ? 0.15 + 2 * smooth((s.w * 3.4 - i) * 1.5) + (tense && !s.calm ? 0.5 * sin(s.b * 45) * tense : 0) : act ? 2.2 * (1 - s.a) : s.warn ? 0.7 + (s.calm ? 0.2 : 0.6) * sin(s.b * 6 - i) : D ? max(0, 0.6 - T) : 0.12 + 0.1 * sin(s.b * 1.4 - i);
    });
    // the head flies out and comes back
    if (mv === 'lob' && !D) { const out = act ? s.a : rec ? 1 - smooth(s.r * 1.6) : 0; head.position.z += out * s.far; head.position.y += sin(out * PI) * 2.6 - out * 1.75; head.rotation.x = act ? s.a * PI * 4 : rec ? -smooth(s.r * 1.6) * PI * 2 : 0; }
    const pose = POSE; pose.handX = 0.98; pose.handY = 0.86 + sin(s.b * 1.6) * 0.07; pose.handZ = 0.12;
    if (wind && top) { pose.handX = 0.62; pose.handY = 0.9 + 1.5 * w; pose.handZ = -0.5 * w; } else if (down) { pose.handX = 0.55; pose.handY = 0.3; pose.handZ = 2.0; }
    else if (mv === 'lob' && (wind || act)) { pose.handX = 0.62; pose.handY = wind ? 1.35 - 0.5 * w : 2.1; pose.handZ = wind ? -0.1 : 0.5; }
    else if (mv === 'scatter' && (wind || act)) { pose.handX = wind ? 0.98 - 0.25 * w : 2.2; pose.handY = 1; }
    else if (s.ouch > 0 || s.ph === 'stagger') { pose.handX = 1.15; pose.handY = 1.7; } else if (s.warn) { pose.handX = 0.72; pose.handY = 1.1 + 0.25 * abs(sin(s.b * 9)); pose.handZ = 0.55; } else if (s.sleep) pose.handY = 0.2;
    hands.forEach((g, i) => {
      if (D) { const t = max(0, T - 0.1); g.position.set(g.side * (0.98 + 0.5 * min(1, t)), 0.15 + bounce(t, 3, 0.7), 0.5 * min(1, t)); g.rotation.z = -g.side * 6 * (1 - smooth(t)); return; }
      const run = sin(s.hop + i * PI) * s.run, x = hx[i].to(pose.handX, dt), yy = hy[i].to(pose.handY + run * 0.12, dt), z = hz[i].to(pose.handZ + run * 0.35, dt), a = act && mv === 'scatter' ? s.a * PI * 3 : 0;
      g.position.set(g.side * (x * cos(a) - z * sin(a) * g.side), max(0.15, yy), z * cos(a) + g.side * x * sin(a) * (a ? 1 : 0)); g.rotation.set(-tense * 0.6, g.side * -0.2, g.side * sin(s.b * 1.6 + i) * 0.15);
    });
    const [mood, lids] = feeling(s, 2.8); look.show(mood, lids, s.look * 0.6, wind || s.warn ? -0.2 : 0, dt); const say = D || s.ouch > 0 || s.ph === 'stagger' ? 1 : act ? 1.25 : 0; gape.visible = say > 0; grin.visible = !say; gape.scale.setScalar(say || 1);
    sprig.rotation.z = sin(s.b * 2.2) * 0.14 + s.run * sin(s.hop * 2) * 0.35 - squat.d * 0.04; sprig.rotation.x = -b * 0.8 - s.vz * 0.05;
    const bloom = D ? smooth((T - 1.35) / 0.3) : 0; flower.visible = bloom > 0; flower.scale.setScalar(max(0.01, bloom * (1 + 0.25 * sin(min(1, bloom) * PI))));    // a flower, for the winner
    const lit = !D && open > 0.09; heart.visible = (lit && !s.broke) || (D > 0 && T < 1.9); heart.scale.setScalar(1 + sin(s.b * 9) * 0.1); if (D) heart.position.set(0.7 * min(1, T), 0.14 + bounce(T, 4.2, 0.9), 0.9 * min(1, T)); else heart.position.set(0, open * -0.45, 0);
    m.lit.emissiveIntensity = 1;
  } };
}
