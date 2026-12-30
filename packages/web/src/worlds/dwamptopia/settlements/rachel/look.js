// =============================================================================
// rachel/look.js - Professor Rachel's body, clothes and manner. Imported by main.js, so it is there before the townsfolk are built.
//
//   who      in her forties, quick, warm and exact; knows to the pace where every coast once lay, and never where her pencil is
//   outline  a fan of big rolled charts standing up behind her shoulders, over a wide field coat
//   head     dark hair in a loose knot on one side of the crown, one silver lock, the lost pencil stuck through the knot
//   colours  sea green, chart cream, a little coral
//   motif    three tide lines round a coast
//   manner   pats one pocket after the other, gives up, and finds the pencil in her own hair
// =============================================================================
import * as THREE from 'three';
import { G, heightAt } from '../../../../core.js';
import { registerCostume } from '../../../../characters/vrmhero.js';
import { registerVillager, figure, marks, headMarks, skinTone, bake } from '../villagers.js';
import { Tailor, V, INK, TORSO, NECK, HEAD, ARM, HAND, mix, shade, light, lerp, clamp, smooth, tube, paintByPlace, cutHair } from '../../../../characters/garments.js';
import { softBrows } from '../../../../characters/look/faces.js';
import { headSize, celLook, hairLine, drawEyes, lashes, face, blush, mood, lock, torsoMap, colliders, hang, belt, boots, block, normal } from '../../../../characters/costumes.js';
import { setJob } from '../../../../mechanics/gestures/jobs.js';
import { RACHEL } from './who.js';
import { makeTable } from './table.js';

const PI = Math.PI, TAU = PI * 2, M = RACHEL.model, COAT = M.outfit.top, PAPER = M.outfit.trim, CORAL = M.outfit.accent, LOW = M.outfit.bottom, BOOT = M.outfit.boots, HAIR = M.hair.color, GOLD = '#dba545', SHIRT = '#fbf1dc';
setJob('rachel', { work: ['map', 'write', 'think', 'map'], talk: ['point', 'think', 'laugh'] });

let table = null;
/** Her table stands beside her, turned with its chart to the lane. The first one built stays. */
function setTable() {
  if (table || !G.three.scene) return; const yaw = RACHEL.yaw + 0.5, x = RACHEL.x + Math.sin(yaw) * 0.35 + Math.cos(yaw) * 1.22, z = RACHEL.z + Math.cos(yaw) * 0.35 - Math.sin(yaw) * 1.22;
  table = makeTable(); table.position.set(x, heightAt(x, z), z); table.rotation.y = yaw; G.three.scene.add(table);
  const w = G.sys.world; if (w && w.addObstacle) for (const q of [-0.36, 0.36]) w.addObstacle({ x: x + Math.cos(yaw) * q, z: z - Math.sin(yaw) * q, r: 0.42, h: 0.8 });
}
registerVillager('rachel', (model, build) => {
  setTable();
  const h = figure('rachel', model, { file: 'maren.vrm', tall: 1.74, head: 1.08 }, { must: true, builder: build }), step = h.update; let worked = true;
  h.update = (dt, move) => { step(dt, move); const P = h.skin && h.skin.pp; if (P) { if (P.def !== MANNER) { P.def = MANNER; P.tempo = 0.9; } if (h.gest) worked = true; else if (P.moment) worked = false; if (worked) P.nextMoment = Math.min(P.nextMoment, 1.6); const q = P.moment && (G.npcs || []).find((n) => n.humanoid === h); if (q && q._hands) q._hands.wait = Math.max(q._hands.wait, 1.2); } };      // work and habits take turns, and neither cuts the other off
  return h;
});

// =============================================================================
// THE CLOTHES
// =============================================================================
/** Three tide lines, as on a chart. */
const tide = (p, x, y, r, col, w = 4) => { for (let i = 0; i < 3; i++) { const L = []; for (let j = 0; j <= 10; j++) { const t = j / 10 - 0.5; L.push([x + t * r * (1 - i * 0.2), y + (i - 1) * 0.045 + Math.sin(t * TAU) * 0.016]); } p.line(L, col, w); } };

registerCostume(async (sk) => {
  if (sk.id !== 'npc:rachel') return;
  await skinTone(sk, M.skin);
  const h0 = new THREE.Vector3().setFromMatrixPosition(sk.bones.head.matrixWorld).y;
  cutHair(sk, /HAIR_01/, (b) => (b.y0 < h0 - 0.13 && b.z1 < 0.07) || (b.z1 > 0.1 && b.x0 > -0.045 && b.x1 < 0.05) || Math.max(-b.x0, b.x1) > 0.135);
  headSize(sk, M.headScale); sk.hide(/AccessoryNeck|HAIR_03|Bottoms/);
  const ramp = [mix(M.hair.shade, INK, 0.15), HAIR, light(HAIR, 0.36)]; sk.tint(/HAIR/, [ramp[0], mix(HAIR, M.hair.shade, 0.55), light(HAIR, 0.04)], 1);      // her own locks lie over the base's: one tone
  const tl = new Tailor(sk, { size: 2048, tall: 1024 }), L = marks(sk), k = L.k, ALL = /Body|Tops/, bt = L.knee - 0.05 * k; await tl.rest();
  await paintByPlace(tl, /Tops/, () => SHIRT, 0.3);
  await paintByPlace(tl, /Body/, (x, y, z, part) => { if (part & (HAND | ARM)) return Math.abs(x) > L.wx - 0.012 ? null : SHIRT; if (part & HEAD || y > L.top) return null; return y > L.waist - 0.02 ? SHIRT : y < bt - 0.012 ? BOOT : LOW; });
  const fT = tl.field(TORSO, { lo: L.hip + 0.012, hi: L.top, from: ALL }); await tl.rest();
  const hm = headMarks(sk, tl), hf = tl.field(HEAD, { lo: L.head - 0.03, hi: hm.top - 0.035, nt: 24, from: /HAIR|Face/ }); colliders(tl, sk); await tl.rest();
  const spine = (q) => normal(tl._near(q, TORSO)), DK = shade(COAT, 0.4), LT = light(COAT, 0.2), y0 = L.top + 0.03, y1 = L.waist - 0.05, Yb = (t) => lerp(y0, y1, t);

  // ---- coat: body, open at the front over the shirt
  const open = (y) => 0.03 + 0.045 * smooth(L.chest - 0.02, L.top, y);
  const rJ = tl.region(700, 330, (p) => { p.grad([[0, light(COAT, 0.12)], [0.6, COAT], [1, shade(COAT, 0.1)]]); for (const s of [-1, 1]) { p.folds(4, DK, { seed: 4 + s, from: s < 0 ? 0.08 : 0.62, to: s < 0 ? 0.38 : 0.92, top: 0.45, len: 0.5, wid: 0.018, slant: -s * 0.2, lip: LT }); p.line([[s * 1.5, Yb(0.05)], [s * 1.55, Yb(1)]], shade(COAT, 0.5), 3); } }, [-3.5, 3.5, y0, y1]);
  tl.shell({ from: /Tops/, parts: TORSO | ARM | NECK, relax: 12, thick: 0.008, lining: CORAL, cut: [(p) => L.top + 0.002 - p.y, (p) => p.y - (L.waist - 0.03), (p) => L.ax + 0.02 - Math.abs(p.x), (p) => (p.z > 0 ? Math.abs(p.x) - open(p.y) : 1)], ease: () => 0.014,
    charts: [{ region: rJ, map: torsoMap(0.005), wrap: TAU, place: (x, y, z) => { const d = z > 0 ? Math.abs(x) - open(y) : 1; return d < 0.012 ? PAPER : d < 0.015 ? INK : null; } }] }); await tl.rest();
  // shirt buttons and a coral neckerchief
  for (let i = 0; i < 3; i++) { const p = fT.p(lerp(L.chest + 0.02 * k, L.waist + 0.04, i / 2), 0, 0.004); tl.solid(new THREE.SphereGeometry(0.0075 * k, 8, 6), spine, GOLD, { x: 0, y: p.y, z: p.z, sz: 0.6 }); }
  { const Q = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; Q.push(V(Math.sin(a) * 0.07 * k, L.neck - 0.014 * k - 0.026 * k * (0.5 + 0.5 * Math.cos(a)), Math.cos(a) * 0.067 * k - 0.006)); }
    const w = () => [['neck', 0.35], ['chest', 0.65]]; tl.sheet({ P: tube(Q, (v) => [0.017 * k * (1 + 0.1 * Math.sin(v * 40)), 0.021 * k], { closed: true, up: V(0, 1, 0) }), nu: 10, nv: 36, closed: true, region: tl.swatch(CORAL), weights: w });
    const c = V(0.012 * k, L.neck - 0.045 * k, 0.076 * k); for (const s of [1, -1]) tl.sheet({ P: tube([c, c.clone().add(V(s * 0.028 * k, -0.03 * k, 0.012)), c.clone().add(V(s * 0.036 * k, -0.082 * k, 0.012))], (v) => [lerp(0.012, 0.026, v) * k, 0.005], { up: V(0, 0, 1) }), nu: 8, nv: 8, closed: true, region: tl.swatch(CORAL), weights: 'chest', capEnd: true }); tl.solid(new THREE.SphereGeometry(0.017 * k, 12, 8), 'chest', shade(CORAL, 0.12), { x: c.x, y: c.y, z: c.z + 0.006 }); }
  // wide lapels lying on the coat
  const rL = tl.region(90, 200, (p) => { p.grad([[0, light(PAPER, 0.3)], [1, PAPER]]); p.line([[0.12, 0], [0.12, 0.98]], shade(PAPER, 0.3), 3, false); });
  for (const s of [1, -1]) tl.sheet({ P: (u, v) => { const y = lerp(L.top - 0.004, L.chest - 0.035 * k, v), a0 = Math.asin(clamp((open(y) - 0.006) / (0.1 * k), 0, 1)), w = lerp(0.62, 0.05, Math.pow(v, 1.4)) * (v < 0.16 ? lerp(0.72, 1, v / 0.16) : 1); return fT.p(y, s * (a0 + w * u), 0.02 + 0.006 * Math.sin(u * PI)); }, nu: 6, nv: 10, region: rL, lining: shade(PAPER, 0.2), thick: 0.005, parts: TORSO, from: ALL, flip: s < 0 });
  await tl.rest();

  // ---- sleeves with deep cream cuffs, each with the tide lines once
  const rS = tl.region(340, 300, (p) => { p.grad([[0, light(COAT, 0.1)], [0.8, COAT], [1, shade(COAT, 0.1)]]); p.folds(6, DK, { seed: 9, top: 0.36, len: 0.22, wid: 0.07, slant: 0.9, lip: LT }); p.folds(5, DK, { seed: 21, top: 0.64, len: 0.2, wid: 0.07, slant: -0.8 }); });
  const rC = tl.region(300, 90, (p) => { p.grad([[0, light(PAPER, 0.25)], [1, PAPER]]); p.line([[0, 0.08], [1, 0.08]], shade(PAPER, 0.32), 3, false); p.line([[0, 0.92], [1, 0.92]], shade(PAPER, 0.32), 3, false); }), end = L.wx - 0.03 * k;
  for (const s of [1, -1]) {
    const fa = tl.field(ARM, { axis: 'x', lo: L.ax + 0.02, hi: L.wx, nt: 18, side: s, from: ALL, blur: 3 }), sl = (v) => 0.013 + 0.014 * v;
    tl.sheet({ P: (u, v) => { const x = lerp(L.ax - 0.004, end, v); return fa.p(x, u * TAU, sl(v), Math.max(L.ax + 0.05, x)); }, nu: 22, nv: 14, closed: true, region: rS, parts: ARM | TORSO, from: ALL, half: s, lining: CORAL, flip: s < 0 });
    tl.sheet({ P: (u, v) => fa.p(lerp(end - 0.07 * k, end + 0.004 * k, v), u * TAU, sl(1) + 0.008 + 0.006 * (1 - v)), nu: 22, nv: 4, closed: true, region: rC, parts: ARM, from: ALL, half: s, lining: CORAL, flip: s < 0 });
  } await tl.rest();

  // ---- the coat's skirt: wide, to the knee, with tide lines along the hem and two big pockets
  const a0 = 0.34, hem = L.knee - 0.02 * k, SK = (u, v, e = 0) => { const a = lerp(a0, TAU - a0, u), y = lerp(L.waist - 0.006, hem, v), b = fT.p(Math.max(y, L.waist - 0.03), a, 0.016 + e), w = 1 + 0.07 * Math.sin(u * TAU * 7) * smooth(0.3, 1, v); b.y = y; return b.add(V(Math.sin(a) * 0.9, 0, Math.cos(a)).multiplyScalar((0.04 * k * smooth(0, 0.22, v) + 0.15 * k * v) * w)); };
  const rK = tl.region(900, 300, (p) => { p.grad([[0, COAT], [0.7, COAT], [1, shade(COAT, 0.12)]]); p.folds(14, DK, { seed: 31, top: 0, len: 0.7, wid: 0.012, lip: LT }); p.band(0.93, 1.02, PAPER, INK, 4);
    for (let i = 0; i < 3; i++) { const Q = []; for (let j = 0; j <= 90; j++) Q.push([j / 90, 0.87 - i * 0.05 + 0.012 * Math.sin(j / 90 * TAU * 11 + i)]); p.line(Q, mix(COAT, PAPER, 0.75 - i * 0.22), 4); }
    for (const x of [0.008, 0.992]) p.line([[x, 0], [x, 1]], PAPER, 16, false);
    for (const x of [0.2, 0.8]) { const Q = [[x - 0.055, 0.2], [x - 0.055, 0.56], [x + 0.055, 0.56], [x + 0.055, 0.2]]; p.poly(Q, light(COAT, 0.08)); p.line([...Q, Q[0]], shade(COAT, 0.6), 4, false); p.rect(x - 0.062, 0.17, x + 0.062, 0.29, PAPER); p.line([[x - 0.062, 0.29], [x + 0.062, 0.29]], INK, 4, false); p.dot(x, 0.25, 6, GOLD); } });
  hang(tl, 'hips', SK, { across: 8, seg: 3, nu: 48, nv: 11, region: rK, lining: CORAL, stiff: 1.6, stiffEnd: 0.8, gravity: 0.28, drag: 0.5, hit: 0.03, blend: 0.12 }); await tl.rest();
  belt(tl, fT, L.waist - 0.02 * k, L.waist + 0.02 * k, 0.019, BOOT, GOLD);
  boots(tl, sk, { top: bt, col: BOOT, bottom: 0.095, from: /Body/, region: tl.region(200, 240, (p) => { p.grad([[0, light(BOOT, 0.2)], [0.5, BOOT], [1, shade(BOOT, 0.25)]]); p.folds(5, shade(BOOT, 0.5), { seed: 6, top: 0.6, len: 0.2, wid: 0.09, slant: 1.4, lip: light(BOOT, 0.28) }); p.band(bt - 0.03, bt, shade(BOOT, 0.35)); }, [-3.5, 3.5, bt + 0.005, 0.08]) }); await tl.rest();

  // ---- the charts: a leather holder on her back, five big rolls fanned out of it
  const back = fT.p(L.chest, PI, 0.02).z, root = V(0, L.waist + 0.05 * k, back - 0.06 * k), CH = 'chest';
  tl.solid(block(0.19 * k, 0.17 * k, 0.085 * k, 0.45), CH, '#8a5a3a', { y: root.y + 0.02 * k, z: root.z }); tl.solid(block(0.215 * k, 0.045 * k, 0.1 * k, 0.45), CH, '#a87446', { y: root.y + 0.1 * k, z: root.z });
  const roll = (band) => tl.region(110, 330, (p) => { p.grad([[0, light(PAPER, 0.35)], [0.6, PAPER], [1, shade(PAPER, 0.2)]]); p.line([[0.5, 0], [0.54, 1]], shade(PAPER, 0.42), 4, false); p.rect(-0.1, 0.0, 1.1, 0.035, shade(PAPER, 0.25)); p.rect(-0.1, 0.42, 1.1, 0.5, band); for (const y of [0.42, 0.5]) p.line([[0, y], [1, y]], INK, 3, false); });
  const rA = roll(CORAL), rB = roll(COAT), rEnd = tl.region(80, 80, (p) => { p.fill(light(PAPER, 0.2)); const Q = []; for (let i = 0; i <= 50; i++) { const a = i / 50 * TAU * 2.6, r = 0.06 + i / 50 * 0.4; Q.push([0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r]); } p.line(Q, shade(PAPER, 0.55), 5); });
  [[-0.62, 0.6, 0.034, 0], [-0.31, 0.7, 0.038, -0.016], [0.02, 0.63, 0.034, 0.014], [0.34, 0.72, 0.038, -0.016], [0.66, 0.58, 0.034, 0]].forEach(([a, len, r, dz], i) => {
    const d = V(Math.sin(a), Math.cos(a), -0.1).normalize(), p0 = root.clone().add(V(Math.sin(a) * 0.05 * k, 0.05 * k, dz * k)), p1 = p0.clone().addScaledVector(d, len * k), R = r * k;
    tl.sheet({ P: tube([p1, p0.clone().lerp(p1, 0.5), p0], () => [R, R], { up: V(0, 0, 1) }), nu: 12, nv: 5, closed: true, region: i % 2 ? rB : rA, weights: CH });
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d); tl.solid(new THREE.CircleGeometry(R * 0.985, 14), CH, rEnd, new THREE.Matrix4().compose(p1.clone().addScaledVector(d, 0.0015), q, V(1, 1, 1)), false);
  });
  { const Q = [fT.p(L.waist + 0.05 * k, -2.3, 0.03), fT.p(L.chest - 0.02 * k, -1.35, 0.026), fT.p(L.chest + 0.03 * k, -0.45, 0.026), fT.p(L.up + 0.03 * k, 0.35, 0.027), fT.p(L.top - 0.012, 0.95, 0.03), fT.p(L.top - 0.02, 2.2, 0.036), fT.p(L.chest + 0.05 * k, 2.75, 0.036)]; tl.sheet({ P: tube(Q, () => [0.014 * k, 0.005], { up: (v, q) => V(q.x, 0.02, q.z) }), nu: 6, nv: 30, closed: true, region: tl.swatch('#7a4d33'), weights: spine }); }
  await tl.rest();

  // ---- hair: combed up into a loose knot on her left, one silver lock, and the pencil
  const rH = tl.region(170, 300, (p) => p.hair(ramp, { band: 0.25, seed: 7 })), rG = tl.region(90, 240, (p) => p.hair(['#9c97b4', '#dcd8e6', '#ffffff'], { band: 0.3, seed: 4 })), hs = M.headScale * k, Y = (t) => lerp(L.head, hm.top, t), es = hm.s / 0.075, S = (a, t, e = 0) => hf.p(Y(t), a, e);
  const c = S(2.1, 0.92, 0).lerp(V(0, Y(0.98), S(PI, 0.8).z * 0.6), 0.35).add(V(0.012 * hs, 0.034 * hs, -0.006)), r = 0.052 * hs, out = (v, q) => V(q.x, 0.05, q.z);
  for (const a of [1.2, 1.65, 2.15, 2.65, PI, -2.65, -2.15, -1.65, -1.2]) { const g = lerp(a, a < 0 ? a - 0.5 : 2.1, 0.35); lock(tl, rH, [S(a, lerp(0.42, 0.1, smooth(1.4, 2.5, Math.abs(a))), -0.006), S(lerp(a, g, 0.5), 0.45, 0.006), S(g, 0.72, 0.008), c], 0.036 * hs, { up: out, flat: 0.3, nv: 12, root: 0.65, fat: 0.4 }); }
  tl.solid(new THREE.SphereGeometry(1, 16, 12), 'head', rH, { x: c.x, y: c.y, z: c.z, sx: r, sy: r * 0.88, sz: r * 0.94 });
  for (let i = 0; i < 3; i++) { const Q = []; for (let j = 0; j < 10; j++) { const t = j / 10 * TAU; Q.push(V(c.x + Math.cos(t) * r * 0.95, c.y + Math.sin(t) * r * 0.34 * (i - 1) + (i - 1) * r * 0.42, c.z + Math.sin(t) * r * 0.92)); } tl.sheet({ P: tube(Q, () => [r * 0.27, r * 0.25], { closed: true, up: V(0, 1, 0) }), nu: 7, nv: 26, closed: true, region: rH, weights: 'head' }); }
  lock(tl, rG, [c, S(1.15, 0.9, 0.018), S(0.86, 0.8, 0.022), S(0.78, 0.6, 0.024), S(0.9, 0.42, 0.022), S(1.04, 0.24, 0.018)], 0.02 * hs, { up: (v, q) => V(q.x, 0.08, q.z), flat: 0.4, nv: 18, root: 0.6, fat: 0.45 });
  // the fringe is parted in the middle and combed to both sides, so her forehead is free
  for (const s of [1, -1]) for (const [a, t, b, w] of [[0.1, 0.96, 0.62, 0.024], [0.16, 0.9, 0.84, 0.026]]) lock(tl, rH, [S(s * a, t, 0.004), S(s * lerp(a, b, 0.4), 0.8, 0.017), S(s * lerp(a, b, 0.78), 0.6, 0.02), S(s * b, 0.43, 0.018)], w * hs, { up: (v, q) => V(q.x, 0.1, q.z), flat: 0.34, nv: 12, root: 0.6, fat: 0.45 });
  for (const [s, a, w] of [[1, 1.02, 0.013], [-1, 1.0, 0.015], [-1, 1.2, 0.012]]) lock(tl, rH, [S(s * a, 0.6, -0.002), S(s * (a + 0.08), 0.36, 0.01), S(s * (a + 0.05), 0.12, 0.014), S(s * (a - 0.1), -0.02, 0.022)], w * hs, { up: V(s, 0, 1), flat: 0.6, nv: 12, fat: 0.4 });
  { const d = V(0.86, 0.4, 0.32).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), put = (geo, col, t) => tl.solid(geo, 'head', col, new THREE.Matrix4().compose(c.clone().addScaledVector(d, t * hs), q, V(1, 1, 1))), R = 0.0062 * hs;
    put(new THREE.CylinderGeometry(R, R, 0.19 * hs, 8), '#f2b233', 0.005); put(new THREE.ConeGeometry(R, 0.024 * hs, 8), '#f6dcae', 0.112); put(new THREE.CylinderGeometry(R * 1.06, R * 1.06, 0.012 * hs, 8), '#c9ced8', -0.094); put(new THREE.CylinderGeometry(R, R, 0.018 * hs, 8), CORAL, -0.109); }
  // small gold rings in her ears would be lost at this size: a drop of coral on one side is enough
  tl.solid(new THREE.SphereGeometry(0.0075 * es, 10, 8), 'head', CORAL, { x: -hm.jaw * 1.07, y: hm.eye.y - 0.047 * es, z: hf.c(hm.eye.y)[1] + 0.012 }); await tl.rest();

  tl.build();
  softBrows(sk, { level: 0.55, thick: 1.15, raise: 0.002 });
  drawEyes(sk, M.eyes.color, light(M.eyes.color, 0.6), { pupil: 0.29, grow: [1.24, 1.5] }); await tl.rest(); lashes(sk, mix(M.hair.shade, '#2a1a2a', 0.6), mix(M.hair.shade, '#2a1a2a', 0.35));
  face(sk, (g, W, H) => {
    blush(g, W, H, '#d9604a', 0.63, 0.185, 0.42);
  });
  sk.tint(/Shoes/, [shade(BOOT, 0.5), BOOT, light(BOOT, 0.3)], 1); mood(sk, 'relaxed', 0.3); celLook(sk); hairLine(sk, mix(M.hair.shade, INK, 0.5)); await tl.rest();
  try { await bake(sk); } catch (err) { console.warn('[rachel] her body stays in separate parts:', err); }
});

// =============================================================================
// HER MANNER (look/personality.js plays these while she stands idle)
// =============================================================================
const SPINE = 1, CHEST = 2, NECKB = 4, HEADB = 5, LUA = 7, LLA = 8, RUA = 11, RLA = 12, DEG = PI / 180;
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _r = V(0, 0, 0), _d = V(0, 0, 0), UP = V(0, 1, 0), c01 = (x) => clamp(x, 0, 1);
const turn = (O, i, x, y, z) => O.q[i].multiply(_q.setFromEuler(_e.set(x, y, z, 'YXZ')));
function reach(O, left, side, up, fwd, elbow, w) { const s = left ? 1 : -1; _r.set(s, 0, 0); _d.set(s * side, up, fwd).normalize(); O.q[left ? LUA : RUA].slerp(_q.setFromUnitVectors(_r, _d), w); O.q[left ? LLA : RLA].slerp(_q.setFromAxisAngle(UP, -s * elbow * DEG), w); }
/** The same with the forearm free: `fore` is its direction seen from the upper arm (along it, up across it, forward). */
function place(O, left, side, up, fwd, fore, w) { const s = left ? 1 : -1; _r.set(s, 0, 0); _d.set(s * side, up, fwd).normalize(); O.q[left ? LUA : RUA].slerp(_q.setFromUnitVectors(_r, _d), w); _d.set(s * fore[0], fore[1], fore[2]).normalize(); O.q[left ? LLA : RLA].slerp(_q.setFromUnitVectors(_r, _d), w); }
const during = (t, a, b, e = 0.25) => smooth(a, a + e, t) * (1 - smooth(b - e, b, t));
const MANNER = {
  openSmile: true, blink: { gap: 2.6, spread: 2.8, dbl: 0.14, lid: 0.1, slow: 1.4 },
  gait: (O, ph, run, w) => { turn(O, SPINE, 0.05 * w, 0, 0); turn(O, CHEST, 0, Math.sin(ph) * 0.06 * w, 0); },
  land: (O, t, w) => { turn(O, SPINE, 0.1 * w * Math.exp(-t * 4), 0, 0); },
  victory: (O, t, w, sk, f) => { reach(O, true, 0.4, 1, 0.1, 30, w); f.happy = 1; },
  moments: {
    // left pocket, right pocket, a puzzled stop, a hand to her hair: there it is
    pencil: { dur: 6.4, fn: (O, t, w, sk, f) => {
      const l = during(t, 0.2, 1.7), r = during(t, 1.4, 2.9), q = during(t, 2.8, 4.0), u = during(t, 3.8, 6.2, 0.4), pat = Math.sin(t * 13) * 0.09;
      place(O, true, 0.5, -1, 0.02, [1, -0.22 + pat, 0.32], w * l); place(O, false, 0.5, -1, 0.02, [1, -0.22 - pat, 0.32], w * r); place(O, true, 0.62, 0.75, 0.05, [0.1, 1, 0.1], w * u);
      turn(O, CHEST, 0.05 * (l + r) * w, 0.14 * (l - r) * w, 0); turn(O, HEADB, (0.3 * (l + r) - 0.08 * q) * w, 0.3 * (l - r) * w, (0.16 * q - 0.12 * u) * w);
      f.surprised = Math.max(0.25 * q, 0.6 * during(t, 4.3, 4.9, 0.12)); f.happy = smooth(4.8, 5.1, t) * (1 - smooth(6.0, 6.4, t)) * 0.8; } },
    // holds a coast up against the sky with two fingers: thumb out, one eye shut
    measure: { dur: 4.2, fn: (O, t, w, sk, f) => { reach(O, false, 0.1, 0.5 + 0.03 * Math.sin(t * 2), 1, 6, w); turn(O, HEADB, -0.04 * w, -0.1 * w, -0.13 * w); turn(O, CHEST, 0, 0.12 * w, 0); f.blinkLeft = during(t, 0.6, 3.6) * w; f.relaxed = 0.2; } },
  },
};
