// World: wildlife/herds.js
// Which wild animals exist and where they are at a given second. Worked out from a fixed seed and the clock, so every player and
// the server (server/wilds.mjs) get the same animals without sending them. Pure: core.js functions and data only, no three.js.
// An animal's id is kind * 256 + herd * 16 + place in the herd.
import { inWorld, isReserved, slopeAt, biomeAt, waterDepthAt } from '../../../../core.js';
import { BIOMES } from '../../content/data.js';
import { KINDS } from './kinds.js';

export const SEED = 'aglitica-wildlife-1';
export const STRAY = 14;                 // metres a frightened or friendly animal may leave its place
const TAU = Math.PI * 2;

export function hs(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function hi(seed, i) { let h = (seed ^ Math.imul(i | 0, 0x9e3779b1)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0; return (h ^ (h >>> 16)) >>> 0; }

function biomeId(x, z) { const b = biomeAt(x, z); return typeof b === 'string' ? b : (b && b.id); }
export function okSpot(k, x, z, home) {
  if (k.spot) return k.spot(x, z, home);                       // shore and sea: sea/places.js
  if (!inWorld(x, z, 6)) return false;
  const w = waterDepthAt(x, z);
  if (w > 0.05 && (!k.swims || w > 3)) return false;
  if (home) return true;
  if (isReserved(x, z, 2)) return false;
  if (biomeId(x, z) !== k.biome) return false;
  return w > 0.05 || slopeAt(x, z) < 0.6;
}
export const herdOf = (k, cx, cz, spots, seed) => ({ k, cx, cz, spots, seed, ph: (seed % 1000) / 1000, members: [] });
/** One animal's fixed facts. The order of the r() calls is part of the world: changing it moves every animal. */
export function memberOf(k, herd, r, baby, parent, i = -1) {
  const a = { i, k, herd, baby, parent, seed: (r() * 4294967296) >>> 0, ph: r(), px: (r() - 0.5) * 3.2, pz: (r() - 0.5) * 3.2, yaw: r() * TAU, callT: r() * 12, blink: 1 + r() * 4 };
  herd.members.push(a);
  return a;
}

/** Every herd of the island, with its members. */
export function layout() {
  const herds = [];
  KINDS.forEach((k, kn) => {
    const anchors = k.anchors ? k.anchors() : (BIOMES[k.biome] && BIOMES[k.biome].anchors) || [];
    if (!anchors.length) return;
    const tot = anchors.reduce((s, a) => s + a.r * a.r, 0);
    for (let h = 0; h < (k.herds || 3); h++) {
      const seed = hs(SEED + ':' + k.id + ':' + h), r = rng(seed);
      let cx = 0, cz = 0, ok = false;
      for (let t = 0; t < 80 && !ok; t++) {
        let pick = r() * tot, A = anchors[0];
        for (const an of anchors) { pick -= an.r * an.r; if (pick <= 0) { A = an; break; } }
        const ang = r() * TAU, rad = Math.sqrt(r()) * A.r * 0.85;
        cx = A.x + Math.sin(ang) * rad; cz = A.z + Math.cos(ang) * rad;
        ok = okSpot(k, cx, cz) && (k.wet || waterDepthAt(cx, cz) < 0.05);
      }
      if (!ok) continue;
      const spots = [];
      for (let t = 0; t < 90 && spots.length < 14; t++) {
        const ang = r() * TAU, rad = 3 + r() * (k.range || 18), x = cx + Math.sin(ang) * rad, z = cz + Math.cos(ang) * rad;
        if (okSpot(k, x, z)) spots.push({ x, z });
      }
      if (spots.length < 3) continue;
      const herd = herdOf(k, cx, cz, spots, seed), id = kn * 256 + h * 16;
      const n = k.herd[0] + Math.floor(r() * (k.herd[1] - k.herd[0] + 1)), adults = [];
      for (let i = 0; i < n; i++) adults.push(memberOf(k, herd, r, false, null, id + i));
      for (let i = 0; i < (k.babies || 0); i++) memberOf(k, herd, r, true, adults[i % adults.length], id + n + i);
      herds.push(herd);
    }
  });
  return herds;
}

export const asleepAt = (k, night) => (k.night ? night < 0.2 : night > 0.55);
function spotAt(herd, i) { const S = herd.spots; return S[hi(herd.seed, i) % S.length]; }
/** Where animal `a` is at clock second t. Fills and returns `out` { x, z, walk, rest, i, sleep }. */
export function placeAt(a, t, sleeping, out) {
  const k = a.k;
  if (a.baby && a.parent) { placeAt(a.parent, t - 0.8 - a.ph * 0.6, sleeping, out); out.x += a.px * 0.45; out.z += a.pz * 0.45; return out; }
  if (sleeping) { out.x = a.herd.cx + a.px * 0.7; out.z = a.herd.cz + a.pz * 0.7; out.walk = 0; out.rest = 99; out.i = -1; out.sleep = true; return out; }
  const seg = k.seg, u = t / seg + a.herd.ph + a.ph * 0.12, i = Math.floor(u), f = u - i;
  const P = spotAt(a.herd, i), Q = spotAt(a.herd, i + 1);
  const ax = P.x + a.px, az = P.z + a.pz, bx = Q.x + a.px, bz = Q.z + a.pz;
  const d = Math.hypot(bx - ax, bz - az), w = Math.max(0.05, Math.min(0.75, d / k.speed / seg));
  if (f < w) { const e = f / w, s = e * e * (3 - 2 * e); out.x = ax + (bx - ax) * s; out.z = az + (bz - az) * s; out.walk = 1; out.rest = 0; }
  else { out.x = bx; out.z = bz; out.walk = 0; out.rest = (f - w) * seg; }
  out.i = i; out.sleep = false;
  return out;
}
