// =============================================================================
// World — anime/lucas.js
// Lucas, The Creator: a small, bright boy who makes things out of what people tell him. One build, used wherever he stands (the first
// quest on Lamp Lane: wardrobe/meet.js, and the player's home: creator/lucas.js), so he always looks the same.
//
//   LUCAS               his model colours (NPCS.lucas_npc.model)
//   buildLucas(build)   -> Humanoid that shows him once his anime body is ready, never a stand-in
//
//   who      about nine, quick and polite; makes whole worlds, but still has to look up at everyone
//   outline  a mop of hair with one curl standing up at the crown, a big soft hood, wide cuffs, chunky trainers
//   colours  white, night navy, one sky blue; violet only as the light in his hair
//   habit    leans over to see things better, rocks on his toes, tugs at his hood strings
// =============================================================================
import * as THREE from 'three';
import { registerCostume } from './vrmhero.js';
import { registerVillager, figure, marks, headMarks, skinTone, bake } from '../worlds/dwamptopia/settlements/villagers.js';
import { Tailor, V, INK, TORSO, NECK, HEAD, ARM, HAND, LEG, FOOT, mix, shade, light, lerp, clamp, smooth, tube, paintByPlace } from './garments.js';
import { softBrows } from './look/faces.js';
import { celLook, hairLine, drawEyes, lashes, face, blush, lock, torsoMap, colliders, normal } from './costumes.js';

const PI = Math.PI, TAU = PI * 2, WHITE = '#f6f8fd', FOLD = '#aebfe2', SKY = '#6fbcf7', NAVY = '#27305f', DARK = '#1b2044', HAIR = '#273457', VIOLET = '#8f7af2';
export const LUCAS = {
  // Keep Lucas recognizable on both the shared stand-in and the full Mazat rig.
  portrait:'lucas',
  pattern:{cut:'wispy',face:'rounds',hat:'beret',coat:'puffer',lower:'tapered',jaw:'round',volume:110,
    eyeSize:130,eyeOpen:145,eyeTilt:98,cheeks:120,chin:75,nose:73,
    smile:119,mouth:92,brow:103,sleeve:'cuff'},
  height: 1.22, headScale: 1.16, build: 'small', skin: '#fff1de',
  hair: { color: HAIR, shade: '#1d2747', style: 'wispy', length: 0.3 },
  eyes: { color: '#719fee', style: 'round', brow: 'soft' }, mouth: 'smile',
  outfit: { style: 'tunic', top: WHITE, trim: SKY, bottom: NAVY, boots: WHITE, gloves: null, accent: SKY },
  extras: [], weapon: null,
};
// a child on the boy's base: short legs and arms, narrow shoulders, a small trunk, bigger feet under a larger head
const HEAD_SIZE = 1.82;
/** A child's face from the boy's: short soft chin, fuller cheeks, larger eyes set a little lower, a smaller nose and mouth. */
function childFace(p, eye) {
  const ex = eye.x, ey = eye.y - 0.002, sx = Math.sign(p.x) || 1, front = smooth(eye.z - 0.035, eye.z - 0.005, p.z);
  const low = smooth(eye.y - 0.012, eye.y - 0.075, p.y), x0 = Math.abs(p.x);
  p.y += low * 0.0125 * smooth(eye.y - 0.14, eye.y - 0.08, p.y); if (p.z > eye.z - 0.06) p.x *= 1 + 0.035 * smooth(eye.y - 0.01, eye.y - 0.045, p.y) * smooth(0.012, 0.04, x0) * smooth(eye.y - 0.13, eye.y - 0.08, p.y);
  if (p.z > eye.z - 0.05) p.x *= 1 + 0.2 * smooth(eye.y - 0.045, eye.y - 0.07, p.y) * smooth(eye.y - 0.115, eye.y - 0.075, p.y);      // a round chin instead of a pointed one
  const lips = p.z > eye.z - 0.03 ? smooth(eye.y - 0.076, eye.y - 0.06, p.y) * (1 - smooth(eye.y - 0.04, eye.y - 0.026, p.y)) : 0; p.x *= 1 - 0.24 * lips * (1 - smooth(0.018, 0.04, x0));      // a small mouth, its corners turned up
  p.y += 0.0034 * Math.min(1.3, (x0 / 0.02) ** 2) * lips * (1 - smooth(0.022, 0.04, x0));
  if (p.z < eye.z - 0.05 && x0 > 0.079 && Math.abs(p.y - eye.y) < 0.075) { p.x = sx * (0.079 + (x0 - 0.079) * 0.42); p.z += (x0 - 0.079) * 0.5; }                 // small round ears close to the head
  if (front > 0) {
    const nose = Math.exp(-(p.x * p.x) / 0.00012) * smooth(eye.y - 0.055, eye.y - 0.035, p.y) * (1 - smooth(eye.y - 0.01, eye.y + 0.01, p.y)); p.z -= 0.0035 * nose * front;
    const dx = p.x * sx - ex, dy = p.y - ey, r = Math.hypot(dx / 0.03, dy / 0.03), g = front * (1 - smooth(0.62, 1.55, r)); p.x += sx * dx * 0.12 * g; p.y += dy * 0.3 * g - 0.002 * g;
  }
}
const BODY = {
  file: 'tock.vrm', tall: 1.66, head: HEAD_SIZE,
  shape: { face: childFace, hips: [0.94, 0.8, 0.98], spine: [0.9, 0.8, 0.96], chest: [0.88, 0.84, 0.95], upperChest: [0.86, 0.86, 0.95], neck: [0.84, 0.72, 0.84], Shoulder: [0.82, 0.95, 0.95],
    UpperArm: [0.85, 0.98, 0.98], LowerArm: [0.8, 1, 1], Hand: [0.98, 1.05, 1.05], UpperLeg: [0.97, 0.7, 0.97], LowerLeg: [0.98, 0.69, 0.98], Foot: [1.24, 1.16, 1.14], Toes: [1.24, 1.16, 1.14] },
};
const ID = 'npc:lucas_npc';

/** His figure. Hidden until the anime body is dressed; villagers.js logs his name when that fails. */
export function buildLucas(build) {
  const h = figure('lucas_npc', LUCAS, BODY, { must: true, builder: build }), step = h.update;
  // Seated visitors never enter the standing idle scheduler.
  h.carryBody = (sk, pose) => {
    if (h.gesture || h.atk || h.heldArms) return;
    const seated = h.anim === 'sit';
    if (!seated && h.anim !== 'idle') return;
    const { clock, face } = sk.pp;
    face.happy = Math.max(face.happy || 0, .73 + .07 * Math.sin(clock * 1.8));
    if (seated) wallIdle(pose, clock, face);
    else turn(pose, HEADB, -.14, 0, .046 * Math.sin(clock * 1.6));
  };
  h.update = (dt, move) => { step(dt, move); if (h.skin && h.skin.pp && h.skin.pp.def !== MANNER) { h.skin.pp.def = MANNER; h.skin.pp.tempo = 1.15; h.skin.pp.nextMoment = 3; } };
  return h;
}
registerVillager('lucas_npc', (model, build) => buildLucas(build));

// =============================================================================
// THE CLOTHES
// =============================================================================
registerCostume(async (sk) => {
  if (sk.id !== ID) return;
  await skinTone(sk, LUCAS.skin);
  softBrows(sk, { level: 1.1, thick: 1.6, raise: 0.005 });
  sk.group.updateMatrixWorld(true); sk.hide(/AccessoryNeck/); // his hair is the base's own, in his colours; what makes it his is added below
  const ramp = ['#171b45', mix(HAIR, '#171b45', 0.25), mix(HAIR, VIOLET, 0.5)]; sk.tint(/_HAIR_0/, ramp, 1); sk.tint(/HairBack/, [HAIR, mix(HAIR, VIOLET, 0.4), light(VIOLET, 0.1)], 1);      // violet only where the light falls and underneath
  const tl = new Tailor(sk, { size: 2048, tall: 1024 }), L = marks(sk), k = L.k, ALL = /Body|Tops/; await tl.rest();
  // under the hoodie: the same white, so no gap can ever show skin
  await paintByPlace(tl, /Tops/, () => WHITE, 0.3);
  await paintByPlace(tl, /Body/, (x, y, z, part) => { if (part & (HAND | ARM)) return Math.abs(x) > L.wx - 0.012 * k ? null : WHITE; if (part & HEAD || y > L.top) return null; return y > L.hip + 0.03 ? WHITE : y < L.ankle + 0.03 * k ? WHITE : NAVY; });
  sk.tint(/Bottoms/, [DARK, NAVY, light(NAVY, 0.12)], 1); await tl.rest();
  const fT = tl.field(TORSO, { lo: L.hip - 0.01, hi: L.top, from: ALL }); await tl.rest();
  const hm = headMarks(sk, tl), es = hm.s / 0.075, hf = tl.field(HEAD, { lo: L.head - 0.03, hi: hm.top - 0.035, nt: 26, from: /HAIR|Face/ }); colliders(tl, sk); await tl.rest();
  const chestW = (q) => normal(tl._near(q, TORSO));

  // ---- hoodie: body
  const hemY = L.hip + 0.012 * k, neckCut = (x, y, z) => L.top + 0.004 - 0.12 * Math.max(0, z) - y, Yb = (t) => lerp(L.top + 0.03, hemY - 0.02, t);
  const rJ = tl.region(760, 330, (p) => {
    p.grad([[0, '#ffffff'], [0.65, WHITE], [1, mix(WHITE, FOLD, 0.35)]]);
    for (const s of [-1, 1]) { p.folds(4, FOLD, { seed: 4 + s, from: s < 0 ? 0.06 : 0.66, to: s < 0 ? 0.34 : 0.94, top: 0.45, len: 0.5, wid: 0.02, slant: -s * 0.25, alpha: 0.6 }); p.line([[s * 1.2, Yb(0)], [s * 1.38, Yb(0.4)], [s * 1.6, Yb(0.46)]], FOLD, 3); }
  }, [-3.5, 3.5, L.top + 0.03, hemY - 0.02]);
  const ease = (y) => 0.015 + 0.02 * smooth(L.up, L.waist, y);
  tl.shell({ from: /Tops/, parts: TORSO | ARM | NECK, relax: 14, thick: 0.008, lining: SKY, cut: [(p) => neckCut(p.x, p.y, p.z), (p) => p.y - (hemY + 0.02 * k), (p) => L.ax + 0.02 - Math.abs(p.x)], ease: (p) => ease(p.y), charts: [{ region: rJ, map: torsoMap(0.005), wrap: TAU }] });
  await tl.rest();
  const rib = (col) => tl.region(420, 40, (p) => { p.grad([[0, light(col, 0.18)], [0.5, col], [1, shade(col, 0.12)]]); for (let i = 0; i < 60; i++) p.line([[i / 60, 0.06], [i / 60, 0.94]], shade(col, 0.24), 2, false); }), rR = rib(SKY);
  tl.sheet({ P: (u, v) => fT.p(lerp(hemY + 0.034 * k, hemY - 0.022 * k, v), u * TAU, 0.027 + 0.008 * Math.sin(v * PI) - 0.006 * v), nu: 36, nv: 4, closed: true, region: rR, parts: TORSO, from: ALL, lining: shade(SKY, 0.3), thick: 0.01 });
  // the wide front pocket
  const rP = tl.region(230, 110, (p) => { p.grad([[0, '#ffffff'], [1, mix(WHITE, FOLD, 0.25)]]); p.folds(4, FOLD, { seed: 8, top: 0.35, len: 0.6, wid: 0.04, alpha: 0.5 }); for (const s of [0, 1]) p.line([[s ? 0.8 : 0.2, 0], [s ? 0.985 : 0.015, 0.7], [s ? 0.985 : 0.015, 1]], SKY, 13, false); p.line([[0.2, 0.05], [0.8, 0.05]], FOLD, 3, false, [8, 6]); });
  tl.sheet({ P: (u, v) => { const w = lerp(0.42, 0.78, smooth(0, 0.72, v)), y = lerp(L.waist + 0.04 * k, hemY + 0.036 * k, v); return fT.p(y, lerp(-w, w, u), ease(y) + 0.007 + 0.004 * Math.sin(u * PI)); }, nu: 12, nv: 6, region: rP, lining: FOLD, thick: 0.006, parts: TORSO, from: ALL });
  await tl.rest();

  // ---- sleeves: a size too big, gathered above the cuff
  const rS = tl.region(360, 300, (p) => { p.grad([[0, '#ffffff'], [0.8, WHITE], [1, mix(WHITE, FOLD, 0.3)]]); p.folds(6, FOLD, { seed: 9, top: 0.3, len: 0.24, wid: 0.08, slant: 0.9 }); p.folds(7, FOLD, { seed: 21, top: 0.72, len: 0.2, wid: 0.09, slant: -0.9 }); for (const [y, w] of [[0.27, 17], [0.345, 7]]) p.line([[0, y], [1, y]], SKY, w, false); });
  const x1 = L.wx - 0.018 * k;
  for (const s of [1, -1]) {
    const fa = tl.field(ARM, { axis: 'x', lo: L.ax + 0.02, hi: L.wx, nt: 18, side: s, from: ALL, blur: 3 }), sl = (v) => 0.015 + 0.014 * smooth(0.1, 0.7, v) + 0.012 * Math.pow(Math.sin(clamp((v - 0.55) / 0.45, 0, 1) * PI * 0.8), 2);
    tl.sheet({ P: (u, v) => { const x = lerp(L.ax - 0.004, x1, v), q = fa.p(x, u * TAU, sl(v) * (1 + 0.12 * Math.sin(u * TAU * 3 + v * 14) * smooth(0.5, 0.9, v)), Math.max(L.ax + 0.05, x)); q.y -= 0.012 * k * smooth(0.4, 0.95, v) * (0.5 - 0.5 * Math.sin(u * TAU)); return q; }, nu: 24, nv: 18, closed: true, region: rS, parts: ARM | TORSO, from: ALL, half: s, lining: FOLD, flip: s < 0 });
    tl.sheet({ P: (u, v) => { const x = lerp(x1 - 0.012 * k, L.wx + 0.022 * k, v); return fa.p(x, u * TAU, 0.017 + 0.007 * Math.sin(v * PI) - 0.002 * v, Math.min(x, L.wx - 0.01)); }, nu: 20, nv: 4, closed: true, region: rR, map: (u, v) => [u * 0.6, v], weights: (q) => { const w = normal(tl._near(q, ARM, /Body/, s)); return w; }, lining: shade(SKY, 0.3), thick: 0.008, flip: s < 0 });
  }
  await tl.rest();

  // ---- the hood, lying open on his back: a deep collar that is low at the throat and a full pouch behind
  const rH = tl.region(620, 220, (p) => { p.rect(-1, -1, 2, 0.34, SKY); p.fade(shade(SKY, 0.45), 0.3, 0, 0.75); p.rect(-1, 0.34, 2, 2, WHITE); p.line([[0, 0.34], [1, 0.34]], light(SKY, 0.5), 5, false); p.line([[0, 0.43], [1, 0.43]], FOLD, 2.5, false, [9, 7]); p.folds(9, FOLD, { seed: 13, top: 0.56, len: 0.42, wid: 0.03, alpha: 0.6 }); p.folds(8, shade(SKY, 0.35), { seed: 3, top: 0.02, len: 0.34, wid: 0.03, alpha: 0.5 }); });
  const hoodP = (u, v) => {
    const a = u * TAU, b = 0.5 - 0.5 * Math.cos(a), B = Math.pow(b, 1.5), sn = Math.sin(a), cs = Math.cos(a), nk = L.neck;           // b: 0 at the throat, 1 at the back
const pr = [[0.056, -0.022 + 0.004 * b], [0.068 + 0.008 * B, 0.01 + 0.002 * b], [0.09 + 0.028 * B, 0.022 + 0.022 * b], [0.112 + 0.044 * B, 0.012 + 0.012 * b], [0.122 + 0.05 * B, -0.016 - 0.028 * B], [0.118 + 0.034 * B, -0.044 - 0.072 * B], [0.1 + 0.004 * B, -0.058 - 0.098 * B]];
    const f = clamp(v, 0, 1) * (pr.length - 1), i = Math.min(pr.length - 2, Math.floor(f)), t = f - i, g = (j, q) => pr[clamp(j, 0, pr.length - 1)][q], cr = (q) => { const p0 = g(i - 1, q), p1 = g(i, q), p2 = g(i + 1, q), p3 = g(i + 2, q); return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t); };
    const r = cr(0) * k, y = nk + (cr(1) - 0.034 * Math.pow(1 - b, 6)) * k, lump = 1 + 0.03 * Math.sin(a * 5 + 1) * b; return V(sn * r * 1.06 * lump, y, cs * r * lump - 0.014 * k);
  };
  tl.sheet({ P: hoodP, nu: 40, nv: 18, closed: true, region: rH, weights: (q, u) => { const b = 0.5 - 0.5 * Math.cos(u * TAU); return [['chest', 0.86 + 0.1 * b], ['neck', 0.14 - 0.1 * b]]; }, lining: shade(SKY, 0.35), thick: 0.006, flip: false }); await tl.rest();
  { const e = sk.materials[Object.keys(sk.materials).find((n) => /Tops/.test(n))], src = tl.src.find((q) => /Tops/.test(q.name)), g = e.mesh.geometry, I = src.I, keep = [];   // the shirt collar of the base would stick out of the hood
    for (let i = 0; i < I.length; i += 3) { let up = 0; for (let j = 0; j < 3; j++) { const q = I[i + j] * 3; if (src.P[q + 1] > L.top - 0.012 && Math.abs(src.P[q]) < 0.1 * k) up++; } if (!up) keep.push(I[i], I[i + 1], I[i + 2]); }
    const n = g.groups.length; g.setIndex(keep); g.clearGroups(); for (let i = 0; i < n; i++) g.addGroup(0, keep.length, i); }
  // two strings with sky ends
  for (const s of [1, -1]) {
    const y0 = L.neck - 0.05 * k, p0 = fT.p(Math.min(y0, L.top - 0.004), s * 0.2, 0.036), p1 = fT.p(y0 - 0.055 * k, s * 0.24, 0.038), p2 = fT.p(y0 - 0.115 * k, s * 0.22, 0.038), ch = tl.chain('chest', [p0, p1, p2], { stiff: 0.7, stiffEnd: 0.4, gravity: 0.4, drag: 0.4, hit: 0.008, cols: ['chest'] });
    tl.sheet({ P: tube([p0, p1, p2], () => [0.0048, 0.0048]), nu: 6, nv: 8, closed: true, region: tl.swatch('#ffffff'), weights: (q, u, v) => Tailor.along(ch, v * 2) }); tl.solid(new THREE.CapsuleGeometry(0.0074, 0.02, 4, 8), () => [[ch[1], 1]], SKY, { x: p2.x, y: p2.y - 0.01, z: p2.z });
    tl.solid(new THREE.TorusGeometry(0.0085, 0.003, 6, 12), 'chest', SKY, { x: p0.x, y: p0.y, z: p0.z + 0.001 }, false);
  }
  await tl.rest();

  // ---- track pants: loose, a white and a sky stripe, gathered at the ankle
  const side = 0.25, rT = tl.region(330, 330, (p) => { p.grad([[0, light(NAVY, 0.05)], [0.6, light(NAVY, 0.1)], [1, NAVY]]); p.folds(5, DARK, { seed: 6, top: 0.34, len: 0.2, wid: 0.05, slant: 0.7, lip: light(NAVY, 0.2), alpha: 0.45 }); p.folds(9, DARK, { seed: 17, top: 0.74, len: 0.2, wid: 0.05, slant: -0.6, lip: light(NAVY, 0.22), alpha: 0.5 }); p.line([[side - 0.03, 0], [side - 0.03, 1]], WHITE, 10, false); p.line([[side + 0.025, 0], [side + 0.025, 1]], SKY, 7, false); });
  const ankY = L.ankle + 0.075 * k;
  for (const s of [1, -1]) {
    const fl = tl.field(LEG, { lo: ankY, hi: L.hip - 0.03 * k, nt: 16, side: s, from: /Body|Bottoms/, blur: 2 }), e = (v) => 0.012 + 0.012 * smooth(0.15, 0.7, v) + 0.012 * Math.sin(clamp((v - 0.6) / 0.4, 0, 1) * PI) - 0.008 * smooth(0.85, 1, v);
    tl.sheet({ P: (u, v) => { const y = lerp(hemY + 0.006, ankY, v), a = s * u * TAU, q = fl.p(y, a, e(v) * (1 + 0.14 * Math.sin(u * TAU * 3 + v * 11) * smooth(0.5, 0.95, v)), Math.min(y, L.hip - 0.035 * k)); if (q.x * s < 0.003) q.x = 0.003 * s; return q; }, nu: 24, nv: 18, closed: true, region: rT, weights: (q, u, v) => { const w = normal(tl._near(q, LEG | TORSO, /Body|Bottoms/, s)); return w; }, lining: DARK, flip: s < 0 });
    tl.sheet({ P: (u, v) => fl.p(lerp(ankY + 0.014 * k, ankY - 0.034 * k, v), s * u * TAU, 0.013 + 0.005 * Math.sin(v * PI), ankY), nu: 20, nv: 3, closed: true, region: tl.regions.get('nr') || tl.regions.set('nr', rib(NAVY)).get('nr'), map: (u, v) => [u * 0.6, v], weights: (q) => normal(tl._near(q, LEG, /Body|Bottoms/, s)), lining: DARK, thick: 0.008, flip: s < 0 });
  }
  await tl.rest();

  // ---- trainers: chunky white soles with a sky line, blue toe guard and heel
  const sh = tl.src.find((q) => /Shoes/.test(q.name)); let z0 = 9, z1 = -9, yT = 0, yS = 9; for (let i = 0; i < sh.P.length; i += 3) { z0 = Math.min(z0, sh.P[i + 2]); z1 = Math.max(z1, sh.P[i + 2]); yT = Math.max(yT, sh.P[i + 1]); yS = Math.min(yS, sh.P[i + 1]); }
  const zl = (z) => (z - z0) / (z1 - z0), fx = Math.abs(new THREE.Vector3().setFromMatrixPosition(sk.bones.leftToes.matrixWorld).x);
  await paintByPlace(tl, /Shoes/, (x, y, z) => { const t = zl(z), h = (y - yS) / (yT - yS), d = Math.abs(Math.abs(x) - fx); if (t < 0.2) return h > 0.72 ? WHITE : SKY; if (t > 0.86 - 0.1 * (1 - h)) return SKY; if (t > 0.42 && t < 0.76 && d < 0.02 * k && h > 0.4) return (t * 26) % 1 < 0.42 ? '#ffffff' : NAVY; const w = t - 0.28 - 0.3 * (1 - h); return Math.abs(w) < 0.035 ? NAVY : Math.abs(w) < 0.06 ? SKY : WHITE; });
  const soleY = yS + 0.085 * k, rSo = tl.region(300, 60, (p) => { p.fill('#ffffff'); p.fade(FOLD, 0.6, 1, 0.6); p.band(0.42, 0.66, SKY, shade(SKY, 0.3), 1.5); });
  for (const s of [1, -1]) tl.shell({ from: /Shoes/, parts: FOOT | LEG, relax: 3, thick: 0.006, lining: FOLD, cut: [(p) => p.x * s, (p) => soleY + 0.012 * k * smooth(0.8, 1, zl(p.z)) - p.y], ease: (p) => 0.01 + 0.006 * smooth(soleY, yS, p.y), charts: [{ region: rSo, map: (p) => [(Math.atan2(p.x - s * fx, p.z - (z0 + z1) / 2) / TAU + 1) % 1, 1 - (p.y - yS) / (soleY + 0.012 * k - yS)], wrap: 1 }] });
  await tl.rest();

  // ---- hair
  const E = es, yE = hm.eye.y, yHi = hm.top - 0.035, D = (a, t, e = 0) => { const top = hm.top + e; let y, q = 1; if (t <= 1) { y = yE + (top - yE) * Math.cos(t * PI / 2); if (y > yHi) q = Math.sqrt(Math.max(0, 1 - Math.pow((y - yHi) / (top - yHi), 2))); } else y = yE - (t - 1) * (yE - L.head + 0.01); const c = hf.c(Math.min(y, yHi)), r = (hf.r(Math.min(y, yHi), a) + e) * q; return V(c[0] + Math.sin(a) * r, y, c[1] + Math.cos(a) * r); };
  const rL = tl.swatch(mix(HAIR, VIOLET, 0.12)), rV = tl.swatch(mix(HAIR, VIOLET, 0.42));
  // Round tortoiseshell frames, a soft blue cap and a small brass star.
  // The whole kit uses the existing head bone, skin atlas and outline pass.
  const f=hm, rim='#302b48', radius=Math.min(.028*E,f.eye.x*.82);
  const nose=f.on(f.eye.x,f.eye.y-.003,.018);
  for(const s of [-1,1]){
    const x=f.eye.x*s;
    tl.solid(new THREE.TorusGeometry(radius,.00255*E,7,28),'head',rim,
      {x,y:nose.y,z:nose.z,ry:s*.12,sy:.92},false);
    const side=x+s*radius;
    tl.solid(new THREE.BoxGeometry(.0029*E,.004*E,.078*E),'head',rim,
      {x:side+s*.008*E,y:nose.y+.002*E,z:nose.z-.041*E,ry:-s*.2},false);
  }
  tl.solid(new THREE.BoxGeometry(2*(f.eye.x-radius)+.004*E,.004*E,.004*E),'head',rim,
    {y:nose.y+.003*E,z:nose.z+.002*E},false);
  const hatY=lerp(yE,hm.top,.58), centre=hf.c(Math.min(hatY,yHi));
  const cap=(geo,col,at)=>tl.solid(geo,'head',col,{y:hatY,z:centre[1],...at},false);
  const wide=Math.max(.106*E, hf.r(Math.min(hatY,yHi),PI/2)+.01*E);
  const crown=hm.top-hatY+.012*E;
  cap(new THREE.SphereGeometry(1,28,12,0,TAU,0,PI*.52),NAVY,{sx:wide,sy:crown,sz:wide*1.1});
  cap(new THREE.CylinderGeometry(wide,wide,.015*E,28),SKY,{sz:1.1});
  cap(new THREE.SphereGeometry(1,24,8),NAVY,{z:centre[1]+wide*.92,sx:wide*.88,sy:.008*E,sz:wide*.64,rx:.08});
  cap(new THREE.SphereGeometry(.008*E,10,6),SKY,{y:hatY+crown});
  cap(new THREE.OctahedronGeometry(.014*E),'#ffcc61',{z:centre[1]+wide*1.05,y:hatY+.019*E,sz:.38});
  // the curl that never lies down
  { const c = D(PI, 0.06, 0.01 * E), Q = [[0, -0.014, 0], [-0.006, 0.02, -0.016], [0.004, 0.048, -0.026], [0.03, 0.06, -0.018], [0.046, 0.046, -0.004]].map(([x, y, z]) => c.clone().add(V(x * E * 0.72, (y * 0.72 - 0.024) * E, z * E * 0.72))), ch = tl.chain('head', [Q[0], Q[2], Q[4]], { stiff: 2.2, stiffEnd: 1.4, gravity: 0, drag: 0.35, hit: 0.005 }); lock(tl, rV, Q, 0.0095 * E, { up: V(0, 0, 1), flat: 0.55, nv: 14, root: 1, fat: 0.2, weights: (q, u, v) => Tailor.along(ch, v * 2) }); lock(tl, rL, [[0, -0.01, 0.004], [-0.014, 0.022, 0], [-0.03, 0.036, 0.008], [-0.046, 0.03, 0.016]].map(([x, y, z]) => c.clone().add(V(x * E * 0.72, (y * 0.72 - 0.024) * E, z * E * 0.72))), 0.0085 * E, { up: V(0, 0, 1), flat: 0.6, root: 0.8 }); }
  await tl.rest();
  tl.build({ shadeTint: '#b9bce4' });

  // ---- face: clear blue eyes, soft navy brows, warm cheeks
  drawEyes(sk, LUCAS.eyes.color, '#a4ecff', { grow: [1.36, 1.42], pupil: 0.3 }); await tl.rest(); lashes(sk, '#232a63', '#4a5596');
  face(sk, (g, W, H) => {
    // the hard corners of the base's mouth go (the colour comes from the cheek: the forehead lies in the shadow of his hair)
    const d = g.getImageData(W * 0.37, H * 0.76, W * 0.02, H * 0.02).data, c = `${d[0]},${d[1]},${d[2]}`, soft = (x, y, rx, ry, a) => { g.save(); g.translate(x * W, y * H); g.scale(rx * W, ry * H); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.5, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
    for (const k of [-1, 1]) soft(0.5 + k * 0.083, 0.757, 0.014, 0.013, 0.75);
    soft(0.5, 0.775, 0.026, 0.0095, 1);                                      // and the white glint under the lip
    blush(g, W, H, '#ff9f98', 0.65, 0.19, 0.5);
  }, { soft: 0.85, own: true });
  openSmile(sk);
  celLook(sk); hairLine(sk, '#12163a'); await tl.rest();
  await bake(sk, 0.016);
});

// =============================================================================
// HIS SMILE: the base's laugh squeezes the eyes half shut and stretches the mouth. His keeps the eyes open and warm and the mouth small.
// =============================================================================
function openSmile(sk) {
  const iris = sk.materials[Object.keys(sk.materials).find((k) => /EyeIris/.test(k))].mesh.geometry.attributes.position; let y = 0; for (let i = 0; i < iris.count; i++) y += iris.getY(i) / iris.count;
  const scale = (name, f) => { const X = sk.vrm.expressionManager.getExpression(name), done = new Set(); if (!X) return;
    for (const b of X._binds || X.binds || []) for (const m of b.primitives || []) { const g = m.geometry, a = (g.morphAttributes.position || [])[b.index]; if (!a || done.has(a)) continue; done.add(a); const P = g.attributes.position; for (let i = 0; i < a.count; i++) f(a, i, P.getY(i) - y); a.needsUpdate = true; } };
  // a small round open mouth: a little of "aa", the corners from his closed smile; only a touch of the laugh around the eyes
  const of = (name) => { const out = new Map(), X = sk.vrm.expressionManager.getExpression(name); for (const b of (X && (X._binds || X.binds)) || []) for (const m of b.primitives || []) out.set(m.geometry, (m.geometry.morphAttributes.position || [])[b.index]); return out; }, AA = of('aa'), SM = of('relaxed'), geo = of('happy');
  for (const [g, a] of geo) { const A = AA.get(g), S = SM.get(g), P = g.attributes.position; if (!a) continue;
    for (let i = 0; i < a.count; i++) { const e = smooth(-0.034, -0.026, P.getY(i) - y), f = (n) => lerp((A ? A[n](i) * 0.42 : 0) + (S ? S[n](i) * 0.45 : 0), a[n](i) * 0.3, e); a.setXYZ(i, f('getX'), f('getY'), f('getZ')); } a.needsUpdate = true; }
  // no line of teeth: everything pale inside the mouth becomes the soft red of the rest
  const c = sk.canvas('FaceMouth'), D = c.ctx.getImageData(0, 0, c.w, c.h), q = D.data; for (let i = 0; i < q.length; i += 4) { const lo = Math.min(q[i], q[i + 1], q[i + 2]), hi = Math.max(q[i], q[i + 1], q[i + 2]); if (hi > 150 && hi - lo < 70) { q[i] = 196; q[i + 1] = 92; q[i + 2] = 98; } } c.ctx.putImageData(D, 0, 0); c.commit();
  scale('blink', (a, i) => { if (a.getY(i) < 0) a.setY(i, a.getY(i) * 1.16); });                 // his eyes are taller than the base's: the lid has further to go
}

// =============================================================================
// HIS MANNER: how he passes the time (look/personality.js plays these when he stands idle; it also makes him look at people and wave)
// =============================================================================
const HIPS = 0, SPINE = 1, CHEST = 2, NECKB = 4, HEADB = 5, LUA = 7, LLA = 8, RUA = 11, RLA = 12, DEG = PI / 180;
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _r = V(0, 0, 0), _d = V(0, 0, 0), UP = V(0, 1, 0), c01 = (x) => clamp(x, 0, 1);
const turn = (O, i, x, y, z) => O.q[i].multiply(_q.setFromEuler(_e.set(x, y, z, 'YXZ')));
function reach(O, left, side, up, fwd, elbow, w) { const s = left ? 1 : -1; _r.set(s, 0, 0); _d.set(s * side, up, fwd).normalize(); O.q[left ? LUA : RUA].slerp(_q.setFromUnitVectors(_r, _d), w); O.q[left ? LLA : RLA].slerp(_q.setFromAxisAngle(UP, -s * elbow * DEG), w); }
const LSHIN = 15, RSHIN = 19, LFOOT = 16, RFOOT = 20, RHAND = 13;
const beat = (t, start, peak, release, end) => smooth(start, peak, t) * smooth(end, release, t);

function hello(O, t, w, f) {
  const flutter = Math.sin((t - .4) * 10) * beat(t, .28, .6, 1.55, 2);
  // The elbow opens first. The wrist trails the forearm on each reversal.
  O.q[RUA].slerp(_q.setFromEuler(_e.set(0, .55, .38)), w);
  O.q[RLA].slerp(_q.setFromEuler(_e.set(0, .16, -1.76 + .29 * flutter)), w);
  turn(O, RHAND, -.84 * w, 0, w * (.18 * Math.sin(t * 10 - 5) - .14));
  turn(O, CHEST, 0, .10 * w, -.055 * w);
  turn(O, HEADB, -.05 * w, -.08 * w, .17 * w);
  f.happy = Math.max(f.happy || 0, w);
  f.aa = lerp(f.aa || 0, .32, w);
}

function giggle(O, t, w, f) {
  const laugh = .5 + .5 * Math.cos(13 * (t - .48));
  turn(O, SPINE, (.07 + .07 * laugh) * w, 0, .06 * w);
  turn(O, HEADB, (-.17 + .08 * Math.cos(13 * (t - .57))) * w, 0, -.14 * w);
  f.blink = beat(t, .28, .43, .82, 1.12) * w;
  f.happy = Math.max(f.happy || 0, w);
  f.aa = lerp(f.aa || 0, .24 + .32 * laugh, w);
}

function wallIdle(O, clock, f) {
  const t = clock % 18, sway = Math.sin(clock * 1.53);
  const peek = beat(t, 4, 4.75, 5.4, 6.2) - .7 * beat(t, 6, 6.7, 7, 7.75);
  const kick = beat(t, 12.7, 13.5, 14.7, 16);
  const phase = clock * 4.2 + .65 * Math.sin(clock * 1.8);
  const swing = (.18 + .09 * sway + .16 * kick) * Math.sin(phase);
  const lift = .18 + .22 * kick;
  // Swing from the knees. Keep the seat fixed and let the shoes follow.
  turn(O, LSHIN, -lift + swing, 0, 0);
  turn(O, RSHIN, -lift - swing, 0, 0);
  turn(O, LFOOT, .10 + .11 * Math.sin(phase - .55), 0, .04);
  turn(O, RFOOT, .10 - .11 * Math.sin(phase - .55), 0, -.04);
  turn(O, SPINE, .09 * Math.abs(peek) - .08 * kick, 0, .036 * sway + .12 * peek);
  turn(O, HEADB, -.15 + .04 * Math.sin(clock * 2.6), -.12 * peek, .07 * sway + .19 * peek);
  if (!f.aa && !f.oh && !f.ih) f.aa = .17 + .045 * sway + .14 * Math.abs(peek);
  if (t < 2.8) hello(O, t - .35, beat(t, .35, .88, 2, 2.8), f);
  if (t > 9 && t < 11) giggle(O, t - 9, beat(t, 9, 9.36, 10.25, 11), f);
}
const MANNER = {
  openSmile: true, blink: { gap: 2.2, spread: 2.6, dbl: 0.16, lid: 0.012, slow: 1.7 },
  gait: (O, ph, run, w) => { turn(O, SPINE, 0.04 * w, 0, 0); turn(O, CHEST, 0, Math.sin(ph) * 0.07 * w, 0); turn(O, HEADB, 0, 0, Math.sin(ph) * 0.05 * w); },
  land: (O, t, w) => { turn(O, SPINE, 0.1 * w * Math.exp(-t * 4), 0, 0); },
  victory: (O, t, w, sk, f) => { reach(O, true, 0.4, 1, 0.1, 30, w); reach(O, false, 0.4, 1, 0.1, 30, w); f.happy = 1; },
  moments: {
    hello: { dur: 2.4, fn: (O, t, w, sk, f) => hello(O, t, w, f) },
    giggle: { dur: 2, fn: (O, t, w, sk, f) => giggle(O, t, w, f) },
    // leans to one side and then the other to see better
    peek: { dur: 4.2, fn: (O, t, w, sk, f) => { const s = Math.sin(c01(t / 1.9) * PI) - Math.sin(c01((t - 2) / 2) * PI); turn(O, SPINE, 0.12 * w, 0, -0.16 * s * w); turn(O, HEADB, 0.04 * w, 0, -0.24 * s * w); reach(O, true, 0.32, -0.9, -0.35, 28, w); reach(O, false, 0.32, -0.9, -0.35, 28, w); f.relaxed = 0.3; } },
    // rocks on his feet, pleased with an idea
    rock: { dur: 3.8, fn: (O, t, w, sk, f) => { const s = Math.sin(t * 3.4); turn(O, HIPS, 0.045 * s * w, 0, 0); turn(O, HEADB, -0.05 * w, 0, 0.1 * Math.sin(t * 1.7) * w); reach(O, true, 0.3, -0.9, -0.3, 25, w); reach(O, false, 0.3, -0.9, -0.3, 25, w); f.happy = c01((t - 1.2) * 2); } },
    // both hands at the hood strings
    strings: { dur: 3.4, fn: (O, t, w, sk, f) => { const s = Math.sin(t * 5) * 0.05; reach(O, true, 0.28, -1 + s, 0.5, 92, w); reach(O, false, 0.28, -1 - s, 0.5, 92, w); turn(O, HEADB, 0.16 * w, 0, 0.06 * w); } },
    // something up there: looks, and follows it
    lookup: { dur: 3.6, fn: (O, t, w, sk, f) => { const a = lerp(-0.4, 0.45, c01((t - 0.6) / 2.2)); turn(O, NECKB, -0.12 * w, a * 0.4 * w, 0); turn(O, HEADB, -0.22 * w, a * 0.6 * w, 0); f.surprised = 0.12; f.aa = 0.12; } },
  },
};
