// =============================================================================
// World: healer/look.js
// Jichen's body and clothes, cut by anime/villagers.js with the pieces of anime/folk/parts.js.
// Outline: a big round drying tray on the back, a moon behind the shoulders with bundles of herbs hanging from its rim.
// Colours: ink green, turmeric, a little coral. Hair: black, chin-long, tucked back, one broad white lock. Sign: a pulse (a line with one beat).
// =============================================================================
import * as THREE from 'three';
import * as wardrobe from '../villagers.js';
import { kit, V, shade, light, PI, TAU } from '../../../../characters/folk/parts.js';
import { SLIGHT } from '../../../../characters/folk/builds.js';

const GREEN = '#2f5f52', GOLD = '#e3a83a', CORAL = '#e8735a', STRAW = '#e2c078';
export const MODEL = {
  height: 1.7, headScale: 1.06, build: 'slim', skin: '#c99068', hair: { color: '#2b2a35', shade: '#17161f', style: 'bob', length: 0.4 }, eyes: { color: '#8a6a34', style: 'sleepy', brow: 'soft' }, mouth: 'smile',
  outfit: { style: 'coat', top: GREEN, trim: GOLD, bottom: '#4b4038', boots: '#5a4034', gloves: '#c99068', accent: CORAL }, extras: [], weapon: null,
};
/** A line that rests, beats once and rests again. */
const pulse = (c, r) => { c.lineWidth = r * 0.2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-r, 0); c.lineTo(-r * 0.4, 0); c.lineTo(-r * 0.12, -r * 0.7); c.lineTo(r * 0.16, r * 0.55); c.lineTo(r * 0.36, 0); c.lineTo(r, 0); c.stroke(); };

function pieces(K, { tl, L, k }) {
  // grown-up hair: parted to one side, tucked behind the ears, chin-long, with one broad white lock from the parting
  const white = tl.region(80, 160, (p) => p.hair(['#b9b4c4', '#f2eef6', '#ffffff'], { band: 0.34, seed: 5, n: 18 }));
  const dark = tl.region(150, 250, (p) => p.hair(['#15141c', '#262531', '#3a3948'], { band: 0.3, seed: 7, n: 24 })), o = { reg: dark }, scalp = tl.region(60, 60, (p) => p.grad([[0, '#2c2b38'], [0.5, '#22212c'], [1, '#15141c']]));
  K.cap({ front: 0.5, side: 1.0, back: 1.5, region: scalp }); K.back(1.52, { flick: 0.026, w: 0.042, rows: 2, o });
  for (const [a0, a1, t1, w] of [[0.3, -0.42, 0.66, 0.03], [0.22, -0.78, 0.86, 0.031], [0.1, -1.08, 1.12, 0.032], [-0.2, -1.36, 1.34, 0.032]]) K.strand(a0, 0.2, a1, t1, w, { lift: 0.03, tip: 0.016, bend: -0.1, ...o });
  for (const [a0, a1, t1, w] of [[0.44, 1.1, 1.08, 0.03], [0.6, 1.4, 1.36, 0.032]]) K.strand(a0, 0.2, a1, t1, w, { lift: 0.028, tip: 0.016, bend: 0.06, ...o });
  for (const [a0, a1, t1, w] of [[0.32, 1.06, 1.36, 0.027]]) K.strand(a0, 0.16, a1, t1, w, { reg: white, lift: 0.043, tip: 0.026, bend: 0.12, flat: 0.34 });
  // the tray: woven straw, leaning a little away from the back
  const R = 0.31 * k, c = K_back(K, L, 0.075 * k), lean = 0.12, P = (a, r, e = 0) => V(c.x + Math.sin(a) * r, c.y + Math.cos(a) * r * Math.cos(lean) , c.z - e - Math.cos(a) * r * Math.sin(lean));
  const weave = tl.region(300, 300, (p) => { p.rect(0, 0, 1, 1, STRAW); for (let i = 1; i < 11; i++) { const q = []; for (let j = 0; j <= 40; j++) { const a = j / 40 * TAU; q.push([0.5 + Math.sin(a) * i * 0.047, 0.5 + Math.cos(a) * i * 0.047]); } p.line(q, i % 3 ? shade(STRAW, 0.24) : '#b98a48', i % 3 ? 3 : 7, false); } for (let j = 0; j < 20; j++) { const a = j / 20 * TAU; p.line([[0.5 + Math.sin(a) * 0.05, 0.5 + Math.cos(a) * 0.05], [0.5 + Math.sin(a) * 0.5, 0.5 + Math.cos(a) * 0.5]], shade(STRAW, 0.34), 3, false); } });
  for (const side of [0, 1]) tl.sheet({ P: (u, v) => P((side ? u : 1 - u) * TAU, Math.max(0.002, v) * R, side ? 0.012 * k * (1 - v) : -0.004 * k), nu: 34, nv: 5, closed: true, region: weave, map: (u, v) => { const a = (side ? u : 1 - u) * TAU; return [0.5 + Math.sin(a) * v * 0.48, 0.5 + Math.cos(a) * v * 0.48]; }, lining: shade(STRAW, 0.2), weights: () => [['chest', 1]] });
  const rim = []; for (let i = 0; i <= 34; i++) rim.push(P(i / 34 * TAU, R));
  tl.sheet({ P: K.tube(rim, () => [0.017 * k, 0.017 * k], { up: V(0, 0, 1) }), nu: 7, nv: 68, closed: true, region: tl.swatch('#a9713c'), weights: () => [['chest', 1]] });
  // bundles on short cords, swinging from the lower half of the rim
  const herbs = [[1.55, '#7fae5a', 0.085], [2.15, '#b9a0dc', 0.1], [2.75, '#5f9a68', 0.12], [-2.6, '#e8735a', 0.095], [-2.0, '#8fb85c', 0.115], [-1.45, '#d8c25a', 0.085]];
  for (const [a, col, len] of herbs) {
    const top = P(a, R, 0.004), at = (y, s = 0) => top.clone().add(V(s, -y * k, 0)), ch = tl.chain('chest', [top, at(0.05), at(0.05 + len)], { stiff: 0.7, stiffEnd: 0.35, gravity: 0.4, drag: 0.4, hit: 0.02 });
    const w = () => [[ch[1], 1]];
    tl.solid(new THREE.CylinderGeometry(0.004 * k, 0.004 * k, 0.05 * k, 5), () => [[ch[0], 1]], '#8a5a3c', pos(at(0.025)));
    tl.solid(new THREE.SphereGeometry(0.013 * k, 7, 5), w, CORAL, { ...pos(at(0.052)), sy: 0.7 });
    for (const s of [-1, 0, 1]) tl.solid(new THREE.SphereGeometry(1, 8, 6), w, s ? shade(col, 0.12) : light(col, 0.12), { ...pos(at(0.05 + len * 0.55, s * 0.017 * k)), rz: s * 0.24, sx: 0.019 * k, sy: len * 0.55 * k, sz: 0.017 * k });
  }
  K.strap('#8a5a3c', { s: 1, w: 0.012, e: 0.009 });
  K.satchel('#a9713c', GOLD, { s: -1, size: 0.85, y: L.hip - 0.01, flap: CORAL });
}
const pos = (p) => ({ x: p.x, y: p.y, z: p.z });
const K_back = (K, L, e) => { const p = K.spot(L.up, e); return V(0, p.y + 0.035, p.z); };

/** False when this copy of the wardrobe cannot dress them yet. */
export function dress() {
  if (!wardrobe.registerFolk) return false;
  wardrobe.registerFolk('jichen', { base: 'M', head: 1.04, hair: 'own', lower: 'coat', len: 0.2, sleeve: 'rolled', shirt: GREEN, front: 'sash', motif: pulse, collar: 1, legs: '#4b4038', eye: 1.02, cheeks: 0.15, shape: SLIGHT,
    more: (c) => { const K = kit(c); K.spot = (y, e) => c.fT.p(y, PI, e); pieces(K, c); } });
  return true;
}
