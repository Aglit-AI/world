import { HALLS, WALKS } from './halls.js';
// =============================================================================
// World: earth/quillrise/land.js — Quillrise, a land of learning on one long slope, ten thousand years on. Pure: no three.js, no DOM.
// Written in the land's own metres: u runs east from the west shore, v runs south from the middle axis. ORIGIN puts it in the world.
//   flat shore in the west, a slope with terraces, steep wooded hills in the east; a brook in two arms that meet among the tallest trees
//   SPOTS   every place: where, how wide its level ground is and how high it lies
//   ROADS   trodden ways, as lines through (u, v); BROOK: the two arms and the run to the sea, with the height of the water
// =============================================================================
import { fbm2, smoothstep, clamp, lerp } from '../../../../../core.js';
import { ORIGIN } from './origin.js';

export { ORIGIN };
export const SIZE = { u0: -90, u1: 1560, v0: -520, v1: 520 };
export const SPOTS = [
  ...HALLS,
  { id: 'q_landing', name: 'West Landing', u: 46, v: 0, r: 16, fall: 24, h: 2.2 },
  { id: 'q_grove', name: 'Strawberry Creek', u: 300, v: 40, r: 0, fall: 0, h: 9 },
  { id: 'q_library', name: 'Doe Library', u: 520, v: -26, r: 34, fall: 22, h: 24 },
  { id: 'q_glade', name: 'Memorial Glade', u: 540, v: -108, r: 24, fall: 26, h: 21 },
  { id: 'q_tower', name: 'Sather Tower', u: 680, v: 0, r: 22, fall: 24, h: 33 },
  { id: 'q_plaza', name: 'Sproul Plaza', u: 596, v: 262, r: 36, fall: 24, h: 24 },
  { id: 'q_theatre', name: 'Greek Theatre', u: 960, v: -190, r: 0, fall: 0, h: 60 },
  { id: 'q_stadium', name: 'California Memorial Stadium', u: 930, v: 236, r: 0, fall: 0, h: 48 },
  { id: 'q_lookout', name: 'Charter Hill', u: 1236, v: -30, r: 17, fall: 26, h: 150 },
];
export const SPOT = Object.fromEntries(SPOTS.map((s) => [s.id, s]));
/** Arms of the brook: [u, v, height of the water]. North and south arm end where they meet; the run goes on to the sea. */
export const BROOK = [
  [[1080, -330, 92], [940, -300, 58], [800, -236, 40], [690, -176, 29.5], [560, -168, 19], [440, -110, 13], [350, -30, 9.6], [300, 40, 7.6]],
  [[1120, 130, 104], [1010, 116, 66], [860, 120, 44], [740, 160, 32], [600, 196, 21.5], [470, 160, 14.5], [380, 90, 10.2], [300, 40, 7.6]],
  [[300, 40, 7.6], [220, 78, 5], [130, 96, 2.2], [40, 118, 0.1], [-40, 128, -0.6]],
];
export const ROADS = [
  ...WALKS,
  [[14, 0], [46, 0], [170, 0], [250, 2], [350, 24], [440, -4], [520, -26], [600, -14], [680, 0], [790, 6], [880, 0], [960, -40], [1050, -6], [1110, -66], [1176, -16], [1212, -6], [1236, -12], [1242, -30]],
  [[596, 262], [598, 226], [602, 166], [612, 90], [640, 30], [680, 0]],
  [[520, -26], [532, -70], [540, -108], [640, -96], [680, 0]],
  [[880, 0], [900, -70], [904, -150], [930, -190]],
  [[880, 0], [866, 70], [846, 150], [846, 236], [930, 236]],
  [[596, 262], [700, 268], [800, 250], [846, 236]],
  [[170, 0], [250, 120], [380, 200], [500, 262], [596, 262]],
];
const SLOPE = [[-90, -16], [-40, -9], [0, -0.7], [30, 1.8], [170, 5], [300, 9.6], [440, 16], [520, 22], [600, 26], [680, 32], [800, 41], [890, 51], [980, 72], [1080, 104], [1180, 136], [1240, 150], [1300, 144], [1390, 96], [1480, 22], [1520, -2], [1560, -16]];
function along(u) { if (u <= SLOPE[0][0]) return SLOPE[0][1]; for (let i = 1; i < SLOPE.length; i++) { const a = SLOPE[i - 1], b = SLOPE[i]; if (u < b[0]) { const t = (u - a[0]) / (b[0] - a[0]); return lerp(a[1], b[1], t); } } return -16; }

/** Lines cut into pieces of plain numbers, so that asking for the nearest one costs little: [u, v, eu, ev, 1/len2, h, dh] each. */
function pieces(lines) { const o = []; for (const l of lines) for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], eu = b[0] - a[0], ev = b[1] - a[1]; o.push(a[0], a[1], eu, ev, 1 / (eu * eu + ev * ev), a[2] || 0, (b[2] || 0) - (a[2] || 0)); } return Float64Array.from(o); }
const ROAD_P = pieces(ROADS), BROOK_P = pieces(BROOK);
function close(P, u, v, o) {
  let best = 1e18, h = 0;
  for (let i = 0; i < P.length; i += 7) { const x = u - P[i], y = v - P[i + 1], t = Math.max(0, Math.min(1, (x * P[i + 2] + y * P[i + 3]) * P[i + 4])), a = x - P[i + 2] * t, b = y - P[i + 3] * t, d = a * a + b * b; if (d < best) { best = d; h = P[i + 5] + P[i + 6] * t; } }
  o.d = Math.sqrt(best); o.h = h; return o;
}
const _r = { d: 0, h: 0 };
/** Ways and water wind a little: the straight lines above are looked up through a gentle bend. */
const bendU = (u, v) => u + 7 * Math.sin(v * 0.041 + 1.3) + 4 * Math.sin(v * 0.093 + u * 0.02), bendV = (u, v) => v + 8 * Math.sin(u * 0.036) + 4 * Math.sin(u * 0.087 + 2 + v * 0.02);
export const roadDist = (u, v) => close(ROAD_P, bendU(u, v) * 0.5 + u * 0.5, bendV(u, v) * 0.5 + v * 0.5, _r).d;
export const brookAt = (u, v, o) => close(BROOK_P, bendU(u, v), bendV(u, v), o);

/** Bowls: a round floor with rising rows. The theatre opens downhill to the west, the stadium is closed all round but for a gate in the west. */
export const BOWLS = [{ id: 'q_theatre', u: 960, v: -190, floor: 13, rim: 42, h: 60, rise: 13, open: true }, { id: 'q_stadium', u: 930, v: 236, floor: 30, rim: 60, h: 48, rise: 13, open: false }];
function bowl(b, u, v, h) {
  const du = u - b.u, dv = v - b.v, d = Math.sqrt(du * du + dv * dv); if (d > b.rim + 34) return h;
  const west = Math.max(0, -du / Math.max(1, d)), gap = b.open ? smoothstep(0.15, 0.6, west) : smoothstep(0.88, 0.95, west), rows = clamp((d - b.floor) / (b.rim - b.floor), 0, 1) * b.rise * (1 - gap);
  return lerp(b.h + rows, h, smoothstep(b.rim + 3, b.rim + 34, d));
}
const _b = { d: 0, h: 0 };
/** Height of the ground at the land's own (u, v). */
export function rise(u, v) {
  if (u < -70 || u > 1552 || Math.abs(v) > 508) return -16;
  const hill = smoothstep(860, 1120, u), wob = (fbm2(u * 0.011 + 7, v * 0.011 - 3, 3, 901) - 0.5), near = clamp(roadDist(u, v) / 26, 0, 1);
  let h = along(u + wob * 34 * hill) + (fbm2(u * 0.02, v * 0.02, 3, 902) - 0.5) * lerp(3.2, 20, hill) * (0.25 + 0.75 * near);
  h -= hill * 26 * smoothstep(150, 420, Math.abs(v + 30)) * (0.7 + wob);                      // the ridge is highest behind the tower
  for (const s of SPOTS) if (s.r) { const d = Math.sqrt((u - s.u) ** 2 + (v - s.v) ** 2); if (d < s.r + s.fall) h = lerp(h, s.h, smoothstep(s.r + s.fall, s.r, d)); }
  for (const b of BOWLS) h = bowl(b, u, v, h);
  brookAt(u, v, _b); if (_b.d < 30) h = Math.min(h, lerp(_b.h - 1, Math.max(h, _b.h + 0.6), smoothstep(3.5, 15 + 10 * hill, _b.d)));
  const n = (a, b) => fbm2(a * 0.0085 + 30, b, 4, 903) - 0.5, k = Math.min(1.3, Math.abs(v) / 470) ** 4;               // four shores, round at the corners
  const out = Math.max(Math.abs(v) - 432 - n(u, 4.2 + Math.sign(v)) * 150, 190 * k - u - 8 + n(v, 9) * 46 * smoothstep(20, 120, Math.abs(v)), u - 1505 + 260 * k + n(v, 14) * 110);
  if (out > -34) h = lerp(Math.min(h, Math.max(-16, -0.6 - out * 0.3)), h, smoothstep(0, -34, out));
  return Math.max(-16, h);
}
/** Where a point of a road as written really lies, after the bend. */
export function unbend(u, v, k = 0.5) { let a = u, b = v; for (let i = 0; i < 8; i++) { const p = u - (bendU(a, b) - a) * k, q = v - (bendV(a, b) - b) * k; a = p; b = q; } return [a, b]; }
export const toWorld = (u, v) => [ORIGIN.x + u, ORIGIN.z + v];
export const within = (x, z) => { const u = x - ORIGIN.x, v = z - ORIGIN.z; return u > SIZE.u0 && u < SIZE.u1 && v > SIZE.v0 && v < SIZE.v1; };
export const heightHere = (x, z) => rise(x - ORIGIN.x, z - ORIGIN.z);
