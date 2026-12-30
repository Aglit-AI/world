// =============================================================================
// Lumenreach — look/palette.js
// The art bible (ART.md) as data. No three import, no DOM: plain values, one shared uniform pack,
// a few pure functions, and the GLSL every surface shares. render.js, cohesion.js and any world shader import THIS
// file so nothing on screen can disagree about light, shade or air.
// Hex values are sRGB. "lit" = on-screen colour in noon sun; "shade" = on-screen colour in noon shade.
// =============================================================================

// ---------- constants ----------
export const INK = '#241f3d';            // same ink as toon.js
export const LANTERN = '#ffc85a';        // RESERVED: lamps, lit windows, chests, quest objects, a foe's weak point
export const PAPER = '#fbf3e4';          // warmest white: clouds, UI panels, plaster highlights
export const VIGNETTE = '#2a2550';

// ---------- regions (ids = BIOME_IDS in lumenreach/src/worlds/dwamptopia/content/data.js) ----------
// Every surface is a [lit, shade] pair.
export const REGIONS = {
  meadow: {
    name: 'Sunmeadow Vale',
    ground: ['#8fc566', '#4f927a'], path: ['#d2b07c', '#a0726f'], sand: ['#ecd7a8', '#ae97a2'],
    grassTip: ['#c0dc76', '#64ac88'], foliage: ['#6dab57', '#33706e'], foliageTip: ['#abd069', '#4f8f78'],
    foliageAlt: ['#f0b0bf', '#a06c96'],                       // blossom tree, at most 1 tree in 8
    rock: ['#ada6b8', '#777290'], rockTop: ['#a9c08c', '#668c84'],
    accent: ['#ff9c86', '#f5a9bc', '#fbf3e4'],
    water: { shallow: '#97e0d2', mid: '#4fb3c8', deep: '#3a76b4', foam: '#f4fbf6' },
    haze: '#c9e6ec', hazeMix: 0.10, density: 1.0, start: 24,
  },
  highlands: {
    name: 'Pinecrown Highlands',
    ground: ['#7bb48b', '#417a7a'], path: ['#b0977e', '#7d6064'], sand: ['#cdc3ac', '#8f869a'],
    grassTip: ['#a6cf98', '#639a88'], foliage: ['#4a9279', '#2a5a6d'], foliageTip: ['#84ba8a', '#3f7a7c'],
    foliageAlt: ['#6da78c', '#35677a'],
    rock: ['#959ab2', '#646988'], rockTop: ['#8db49a', '#55827f'],
    accent: ['#c7a4ec', '#e6d6fa', '#fbf3e4'],
    water: { shallow: '#8fd0cc', mid: '#3f8fae', deep: '#2c5a8e', foam: '#eef6f8' },
    haze: '#bcdbe4', hazeMix: 0.15, density: 1.1, start: 24,
  },
  marsh: {
    name: 'Glimmerfen',
    ground: ['#6aa290', '#3e6a7a'], path: ['#838c7e', '#535e74'], sand: ['#9db49c', '#5f7a86'],
    grassTip: ['#92c4a5', '#578a90'], foliage: ['#46897f', '#30497a'], foliageTip: ['#80c8ac', '#437490'],
    foliageAlt: ['#8a82c6', '#484486'],                       // violet willow
    rock: ['#7d8ba0', '#535e7c'], rockTop: ['#7aa892', '#4a7482'],
    accent: ['#74f0da', '#c9a0ff', '#d8f5b0'],
    water: { shallow: '#78d0bb', mid: '#438f9e', deep: '#38508a', foam: '#c4f3e6' },
    haze: '#a9d8d4', hazeMix: 0.30, density: 1.9, start: 12,
  },
  badlands: {
    name: 'Cinderscar',
    ground: ['#d08f68', '#94506a'], path: ['#b27a62', '#7d4a62'], sand: ['#e6bb88', '#a97478'],
    grassTip: ['#e8ba76', '#b77268'], foliage: ['#c26a42', '#7a3a5a'], foliageTip: ['#eaa858', '#a2505e'],
    foliageAlt: ['#8a6470', '#573c5c'],                       // charred, bare trees
    rock: ['#a87672', '#744a66'], rockTop: ['#cf9a78', '#8c5a70'],
    accent: ['#58cdbe', '#ff7a3c', '#ffe2c0'],                // verdigris is the cool relief; ember for forge-veins only
    water: { shallow: '#a5cfc0', mid: '#5f96a8', deep: '#55568e', foam: '#ffe9d2' },
    haze: '#f0cdb4', hazeMix: 0.28, density: 1.15, start: 24,
  },
  peak: {
    name: 'Mount Halcyon',
    ground: ['#e1e7f3', '#a3abd2'], path: ['#b9b4c4', '#7f7ba0'], sand: ['#d0d8e8', '#949cc4'],
    grassTip: ['#c3dad4', '#7c9eae'], foliage: ['#7aa8a6', '#46698c'], foliageTip: ['#e4eef2', '#9fb0d4'],   // tip = snow load
    foliageAlt: ['#a9cbd8', '#5c7fae'],
    rock: ['#9aa5c3', '#68709a'], rockTop: ['#e1e7f3', '#a3abd2'],
    accent: ['#ffb8a2', '#9fe0ff', '#ffffff'],
    water: { shallow: '#c8eef4', mid: '#82c0e4', deep: '#5280be', foam: '#ffffff' },
    haze: '#dfeaf6', hazeMix: 0.22, density: 0.85, start: 30,
  },
  crown: {
    name: 'The Hollow Crown',
    ground: ['#cbc292', '#8d8499'], path: ['#d8cfbc', '#978ca8'], sand: ['#e2dac2', '#a298b0'],
    grassTip: ['#e4dba6', '#a297ae'], foliage: ['#b8a4d8', '#665e9c'], foliageTip: ['#e2d6f4', '#8c82bc'],
    foliageAlt: ['#e6dca0', '#9a8a94'],
    rock: ['#c8c2d6', '#8a84ae'], rockTop: ['#d2ca9e', '#948aa0'],
    accent: ['#c9b8ff', '#ffe9a8', '#fbf3e4'],
    water: { shallow: '#c4e6ea', mid: '#86b0dc', deep: '#6470b4', foam: '#ffffff' },
    haze: '#e0dcf4', hazeMix: 0.25, density: 0.9, start: 28,
  },
};
export const REGION_IDS = Object.keys(REGIONS);

// ---------- things people make: the same everywhere, so a village reads as Lumenreach in any region ----------
export const VILLAGE = {
  plaster: ['#f0e3cc', '#b99aa0'], roof: ['#5b6ba8', '#3f4684'], roof2: ['#8c5e8a', '#5f4072'], roof3: ['#4f949c', '#355f80'], roof4: ['#cf9a68', '#8f5a6c'],
  timber: ['#8a6353', '#5c3c50'], stone: ['#b4aebb', '#7c7794'], brick: ['#b98a7c', '#7d5a70'],
  cloth: ['#de5f57', '#94456c'], clothAlt: ['#f0e3cc', '#b99aa0'], brass: ['#d9b06a', '#96685c'], iron: ['#6f7290', '#474a6c'],
  glassDay: ['#6f8cc0', '#3f4684'], rope: ['#cbb08a', '#8f7078'],
};
export const BARK = { living: ['#8a6353', '#5c3c50'], twisted: ['#6f6278', '#453f62'], dead: ['#7a5a62', '#4d3650'], snow: ['#75688a', '#4a4468'] };

// Kit material name (manifest.json) -> palette slot. mean = mean display-space luma of its texture (null = measure at load).
// keep = share of the kit's own hue kept (multi-colour atlases only).
export const KIT = {
  Bark_NormalTree: { slot: 'bark.living', mean: 0.40 }, Bark_TwistedTree: { slot: 'bark.twisted', mean: 0.31 }, Bark_DeadTree: { slot: 'bark.dead', mean: 0.25 },
  Leaves_NormalTree: { slot: 'foliage' }, Leaves_Pine: { slot: 'foliage' }, Leaves_TwistedTree: { slot: 'foliage' },
  Leaves: { slot: 'foliage', keep: 0.25 }, MI_Vine: { slot: 'foliage' }, Grass: { slot: 'grassTip' }, Flowers: { slot: 'accent', keep: 0.35 },
  Mushrooms: { slot: 'accent', keep: 0.45 }, Rocks: { slot: 'rock', mean: 0.35 }, PathRocks: { slot: 'rock', mean: 0.36 },
  MI_Plaster: { slot: 'plaster', mean: 0.62 }, MI_RoundTiles: { slot: 'roof', mean: 0.44 }, MI_WoodTrim: { slot: 'timber', mean: 0.47 }, MI_WoodTrim_Wear: { slot: 'timber', mean: 0.47 },
  MI_Brick: { slot: 'brick', mean: 0.53 }, MI_UnevenBrick: { slot: 'stone', mean: 0.48 }, MI_RockTrim: { slot: 'stone', mean: 0.54 }, MI_MetalOrnaments: { slot: 'iron', mean: 0.51 },
  MI_WindowGlass: { slot: 'glassDay' }, MI_Banner: { slot: 'cloth', keep: 0.25 }, MI_Trim_Cloth: { slot: 'cloth', keep: 0.35 },
  MI_Trim_Furniture: { slot: 'timber', mean: 0.46, keep: 0.20 }, MI_Trim_Metal: { slot: 'iron', keep: 0.20 },
  MI_Trim_Props: { slot: 'timber', mean: 0.59, keep: 0.35 }, MI_Trim_Props_Vertex: { slot: 'timber', mean: 0.59, keep: 0.35 },
};

// ---------- time of day ----------
// K multiplies lit colours, S multiplies shade colours (linear). airMix pulls hue to the haze at equal luminance.
// key = light/shade contrast. bloom..vig = post. star = 0..1. rim = rim-light colour, rimK its strength. window = lit-window level.
export const TIMES = {
  dawn:   { K: '#ffe0cc', S: '#e4d6f2', airMix: 0.12, zenith: '#5f7fcb', mid: '#c3b4dc', haze: '#ecc6bc', hazeSun: '#ffd0a8', sunGlow: '#ffe6bc', cloudLit: '#ffe6d2', cloudShade: '#b49cc9', rim: '#ffd9a8', rimK: 0.45, density: 1.25, key: 1, star: 0.05, window: 0.6, exposure: 1.00, bloom: 0.42, sat: 1.05, vig: 0.12 },
  day:    { K: '#fffaf0', S: '#e0edff', airMix: 0.03, zenith: '#3f86da', mid: '#79b9ef', haze: '#cfe8ef', hazeSun: '#fff0d0', sunGlow: '#fff4d6', cloudLit: '#fffdf4', cloudShade: '#94b1df', rim: '#fff0c0', rimK: 0.35, density: 1.00, key: 1, star: 0.00, window: 0.0, exposure: 1.00, bloom: 0.30, sat: 1.05, vig: 0.08 },
  golden: { K: '#ffe4b8', S: '#bcc7ef', airMix: 0.10, zenith: '#5b84cf', mid: '#929fdc', haze: '#e6b8ad', hazeSun: '#ffd08a', sunGlow: '#ffdf9a', cloudLit: '#ffecc4', cloudShade: '#897ead', rim: '#ffd890', rimK: 0.72, density: 1.15, key: 1, star: 0.00, window: 0.5, exposure: 1.00, bloom: 0.48, sat: 1.05, vig: 0.12 },
  dusk:   { K: '#ffbf93', S: '#97ade7', airMix: 0.12, zenith: '#233477', mid: '#586dc0', haze: '#837db1', hazeSun: '#ffae79', sunGlow: '#ffb088', cloudLit: '#ff9987', cloudShade: '#514d91', rim: '#ffb177', rimK: 0.78, density: 0.96, key: 1, star: 0.25, window: 1.0, exposure: 1.00, bloom: 0.55, sat: 1.06, vig: 0.14 },
  night:  { K: '#9cb9ff', S: '#6376ba', airMix: 0.13, zenith: '#0e163d', mid: '#233974', haze: '#465b99', hazeSun: '#8099ed', sunGlow: '#a9c4f0', cloudLit: '#718bd1', cloudShade: '#242f66', rim: '#98caff', rimK: 0.64, density: 1.03, key: 0.72, star: 1.00, window: 1.0, exposure: 1.00, bloom: 0.65, sat: 1.06, vig: 0.15 },
};
// [hour, TIMES key]. Two equal neighbours = a hold. Between keys: smoothstep, in linear space.
export const HOURS = [[0, 'night'], [4, 'night'], [5.6, 'dawn'], [6.4, 'dawn'], [8.6, 'day'], [15.6, 'day'], [17.2, 'golden'], [17.8, 'golden'], [19.1, 'dusk'], [19.6, 'dusk'], [21.4, 'night'], [24, 'night']];
// [hour, elevation deg, azimuth deg]. dir = (sin az cos el, sin el, cos az cos el). Never above 50 or below 14: a lower sun makes shadows race.
export const SUN_PATH = [[5.1, 14, 82], [6.6, 20, 74], [8.5, 33, 60], [12, 50, 30], [15.5, 34, -8], [17.5, 21, -30], [20, 14, -48]];
export const MOON_PATH = [[20, 34, 58], [24.5, 45, 30], [29.1, 34, 2]];   // hours past midnight written as 24 + h
export const SWAPS = [5.1, 20];          // sun <-> moon change-over; light, shade and glow meet in the middle over +-SWAP_FADE h around each, so nothing swings
export const SWAP_FADE = 0.55;

// multipliers on top of the clock. grey = pull K toward its own luminance.
export const WEATHER_LOOK = {
  clear: { density: 1.0, light: 1.00, key: 1.00, grey: 0.00, cloud: 0.35 }, rain: { density: 1.6, light: 0.88, key: 0.45, grey: 0.35, cloud: 0.80 },
  storm: { density: 1.9, light: 0.74, key: 0.35, grey: 0.45, cloud: 0.95 }, mist: { density: 2.6, light: 0.94, key: 0.60, grey: 0.15, cloud: 0.50 },
  ashfall: { density: 1.7, light: 0.92, key: 0.65, grey: 0.10, cloud: 0.55 }, snow: { density: 1.6, light: 0.96, key: 0.60, grey: 0.15, cloud: 0.60 },
};

// ---------- shading ----------
// T, W = centre and half-width of the light/shade edge in half-Lambert (dot(N,L)*.5+.5); brush = how far world noise ragged the edge;
// detail = kit-texture luma contrast (+-).
export const BANDS = {
  terrain:  { T: 0.55, W: 0.080, brush: 0.10, detail: 0.06 }, grass: { T: 0.55, W: 0.080, brush: 0.10, detail: 0 },
  foliage:  { T: 0.43, W: 0.045, brush: 0.22, detail: 0 },    rock: { T: 0.56, W: 0.025, brush: 0.06, detail: 0.10 },
  building: { T: 0.54, W: 0.020, brush: 0.03, detail: 0.08 }, prop: { T: 0.54, W: 0.030, brush: 0, detail: 0.10 },
  bark:     { T: 0.54, W: 0.030, brush: 0.05, detail: 0.10 }, beast: { T: 0.53, W: 0.030, brush: 0, detail: 0 },
};
// Shade for a colour that has no authored pair (toonMat, beast textures, atlases): a * mul + luma(a) * fill, linear.
export const AUTO_SHADE = { mul: [0.34, 0.36, 0.46], fill: [0.045, 0.022, 0.095] };
// Warm light on yellow-green turns khaki. Green albedos therefore take only part of the light's hue (never its value), fading out at night.
export const GREEN_KEEP = { tint: 0.80, air: 0.75, from: 0.02, to: 0.35 };
export const WARM_EDGE = [0.10, 0.035, 0.0];   // extra light along the light/shade line

// Ink. px at 900 px viewport height with the subject 4.4 m away; far = metres at which the line is gone.
export const LINES = {
  hero: { px: 1.3, far: 60 }, heroFace: { px: 0.65, far: 25 }, beast: { px: 2.2, far: 90 }, weapon: { px: 1.3, far: 40 },
  prop: { px: 1.2, far: 40 }, building: { px: 1.1, far: 50 }, rock: { px: 0.9, far: 35 },   // rock: only pieces taller than 1.5 m
};
export const LINE_RULE = { refDist: 4.4, falloff: 0.6, maxScale: 1.25, minPx: 0.45, inkMix: 0.5, shadeDark: 0.45 };

// ---------- air, shadow, post ----------
export const AIR = { beta: 0.0042, channel: [0.82, 1.0, 1.22], max: 0.92, highFrom: 20, highTo: 120, highKeep: 0.55, sunPow: 6, sunMix: 0.6, midMix: 0.5, midFrom: 160, midTo: 620 };
export const SHADOW = { map: 2048, box: 78, ahead: 16, distance: 120, near: 5, far: 220, bias: -0.0001, normalBias: 0.03, fadeFrom: 24, fadeTo: 36, firm: [0.14, 0.86] };   // bias is a share of far - near: 2 cm, or feet leave their shadow
export const CONTACT = { max: 8, strength: 0.6, shadeDark: 0.22, hero: 0.55, beastFoot: 0.9, trunk: 3.0, rock: 1.35, wall: 0.9 };
export const POST = {
  bloom: { threshold: 1.1, knee: 0.2, clamp: 8, levels: 5, weights: [0.30, 0.26, 0.20, 0.14, 0.10] },
  toneKnee: 0.80, huePreserve: 0.65,
  shadowTint: [0.010, 0.004, 0.022], shadowTo: 0.35, lightTint: [0.010, 0.005, -0.010], lightFrom: 0.65,   // added in sRGB
  vignette: { from: 0.60, to: 1.08 }, dither: 1 / 255,
};
export const EMISSIVE = { core: 4.0, body: 1.8, outer: 0.5, lamp: 2.4, window: 2.2, eye: 2.6, glint: 2.0, glowPlant: 1.7, sunDisc: 6.0, max: 8.0 };
export const HERO = { ambient: 0.28, tintShare: 0.55, minLuma: { dawn: 0.80, day: 0.95, golden: 0.80, dusk: 0.62, night: 0.44 }, shadeClamp: [0.45, 1.25], flatLit: 0.84, inShade: 0.80, easeSec: 0.25 };
// Hero polish: warm shade multiplier (instead of grey/lilac), hard-edge toony per part, eyes kept lit, hair sheen band strength, line colour share taken from the surface.
export const HERO_LOOK = { warm: [1.06, 0.95, 0.86], toonCloth: 0.9, toonSkin: 0.6, toonHair: 0.88, eyeShift: -0.6, hairBand: 0.16, lineInk: 0.62 };
export const QUALITY = {
  low:  { pixels: 1.44e6, msaa: 0, fxaa: true,  bloomLevels: 4, grassMul: 1.0, foliageCards: 45, ink: 0.8, shadowTaps: 4 },
  high: { pixels: 3.20e6, msaa: 4, fxaa: false, bloomLevels: 5, grassMul: 1.55, foliageCards: 65, ink: 1.0, shadowTaps: 9 },
};
export const GRASS = {
  rings: [{ to: 14, perM2: 22, tris: 5, width: 0.045, height: 0.34 }, { to: 30, perM2: 8, tris: 3, width: 0.07, height: 0.36 }, { to: 52, perM2: 2.5, tris: 1, width: 0.12, height: 0.32 }],
  tip: 0.76, tipPow: 1.35, farTip: 0.28, heightVar: 0.35, sinkFrom: 40, sinkTo: 52, bend: 0.10, gustBend: 0.22, gustLight: 0.12,
};
export const UI = { ink: INK, paper: PAPER, panel: 'rgba(36,31,61,.72)', line: 'rgba(251,243,228,.22)', gold: LANTERN, text: '#fbf3e4', textDim: '#c9c2dc', danger: '#e2566a', heal: '#8fd694', link: '#9fc4f0' };

// =============================================================================
// Colour helpers (pure)
// =============================================================================
export const LUMA = [0.2126, 0.7152, 0.0722];
export const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const toSRGB = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
/** '#rrggbb' -> linear [r,g,b]. */
export const lin = (hex) => [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
export const hexOf = (c) => '#' + c.map((v) => Math.round(Math.min(1, Math.max(0, toSRGB(Math.max(0, v)))) * 255).toString(16).padStart(2, '0')).join('');
export const luma = (c) => c[0] * LUMA[0] + c[1] * LUMA[1] + c[2] * LUMA[2];
export const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const smooth = (t) => t * t * (3 - 2 * t);
const isHex = (v) => typeof v === 'string' && v[0] === '#';

/** Resolve 'foliage' | 'plaster' | 'bark.living' … to a [lit, shade] hex pair. accent slots return [accent, auto shade]. */
export function slotPair(slot, region = 'meadow', index = 0) {
  if (slot.startsWith('bark.')) return region === 'peak' && slot === 'bark.living' ? BARK.snow : BARK[slot.slice(5)];
  if (VILLAGE[slot]) return VILLAGE[slot];
  const R = REGIONS[region] || REGIONS.meadow;
  if (slot === 'accent') { const a = R.accent[index % R.accent.length]; return [a, hexOf(autoShade(lin(a)))]; }
  return R[slot];
}
export function autoShade(a) { const y = luma(a); return a.map((v, i) => v * AUTO_SHADE.mul[i] + y * AUTO_SHADE.fill[i]); }

/** Blend whole regions. weights: array in REGION_IDS order, or {id: w}. Returns REGIONS-shaped data with LINEAR [r,g,b] values. */
export function blendRegions(weights) {
  const w = Array.isArray(weights) || ArrayBuffer.isView(weights) ? REGION_IDS.map((_, i) => weights[i] || 0) : REGION_IDS.map((k) => weights[k] || 0);
  const sum = w.reduce((a, b) => a + b, 0) || 1;
  const walk = (vals) => {
    if (isHex(vals[0])) { const o = [0, 0, 0]; vals.forEach((h, i) => { if (w[i]) { const c = lin(h); for (let k = 0; k < 3; k++) o[k] += c[k] * w[i] / sum; } }); return o; }
    if (typeof vals[0] === 'number') return vals.reduce((a, v, i) => a + v * w[i] / sum, 0);
    if (Array.isArray(vals[0])) return vals[0].map((_, k) => walk(vals.map((v) => v[k])));
    if (typeof vals[0] === 'object') { const o = {}; for (const k in vals[0]) o[k] = walk(vals.map((v) => v[k])); return o; }
    return vals[w.indexOf(Math.max(...w))];
  };
  return walk(REGION_IDS.map((id) => REGIONS[id]));
}

const path = (P, h) => { if (h <= P[0][0]) return P[0]; for (let i = 1; i < P.length; i++) if (h <= P[i][0]) { const t = (h - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i].map((v, k) => P[i - 1][k] + (v - P[i - 1][k]) * t); } return P[P.length - 1]; };
/** Full look at an hour (0-24): every TIMES field, colours as LINEAR [r,g,b], plus sunDir [x,y,z] (toward the light), isMoon, minLuma. */
export function timeAt(hour, { azOffset = 0 } = {}) {
  const h = ((hour % 24) + 24) % 24; let i = 1; while (i < HOURS.length - 1 && h > HOURS[i][0]) i++;
  const [h0, a] = HOURS[i - 1], [h1, b] = HOURS[i], t = smooth(Math.min(1, Math.max(0, (h - h0) / (h1 - h0)))), A = TIMES[a], B = TIMES[b], o = {};
  for (const k in A) o[k] = isHex(A[k]) ? mix3(lin(A[k]), lin(B[k]), t) : A[k] + (B[k] - A[k]) * t;
  o.minLuma = HERO.minLuma[a] + (HERO.minLuma[b] - HERO.minLuma[a]) * t;
  o.isMoon = h < SWAPS[0] || h >= SWAPS[1];
  const [, el, az] = o.isMoon ? path(MOON_PATH, h < 12 ? h + 24 : h) : path(SUN_PATH, h);
  const e = el * Math.PI / 180, z = (az + azOffset) * Math.PI / 180;
  o.sunDir = [Math.sin(z) * Math.cos(e), Math.sin(e), Math.cos(z) * Math.cos(e)];
  const d = Math.min(...SWAPS.map((s) => Math.abs(h - s)));
  o.swap = smooth(Math.min(1, d / SWAP_FADE)); o.key *= o.swap;            // 0 at the change-over: nothing may show where the light comes from
  o.name = t < 0.5 ? a : b;
  return o;
}

// =============================================================================
// The shared uniform pack: ONE Float32Array, bound by reference as `uniform vec4 uLK[12]` in every material.
// Must stay a typed array: UniformsUtils.clone copies plain arrays, Colors and Vectors but passes typed arrays through.
// =============================================================================
export const PACK_SIZE = 12;
export const PACK = new Float32Array(PACK_SIZE * 4);
// 0 K.rgb, key | 1 S.rgb, airMix | 2 haze.rgb, beta | 3 hazeSun.rgb, start | 4 sunDir.xyz, night
// 5 zenith.rgb, airMax | 6 skyMid.rgb, windowLevel | 7 windDir.x, windDir.z, seconds, gust 0..1 | 8 pxPerMetreAt1m, width px, height px, inkScale | 9 rim.rgb, rimK
// 10 xy = centre of the view in the shadow map, z = direct moonlight, w = inverse streamed horizon
// 11 xy = wind displacement in metres, z = cloud shade strength, w = cover
const put = (i, c, w) => { PACK[i * 4] = c[0]; PACK[i * 4 + 1] = c[1]; PACK[i * 4 + 2] = c[2]; if (w !== undefined) PACK[i * 4 + 3] = w; };
/** Write time + region + weather into PACK. time = timeAt(h) (fields may be overridden); region = REGIONS[id] or blendRegions(...). */
export function writePack(time, region = REGIONS.meadow, weather = WEATHER_LOOK.clear) {
  const W = weather, g = (c) => { const y = luma(c); return mix3(c, [y, y, y], W.grey); };
  const night = time.star, rh = Array.isArray(region.haze) ? region.haze : lin(region.haze);
  const yT = luma(time.haze), yR = luma(rh) || 1, tint = rh.map((v) => v * yT / yR);         // region changes the haze HUE, the clock owns its value
  const hz = (c) => g(mix3(c, tint, region.hazeMix));
  // World supplies the local sky anywhere on Earth. Dream Land paints a full moon.
  // Preserve skylight for navigation even when the moon is below the horizon.
  const a = time.astronomy;
  const dark = a ? a.night : time.isMoon ? night : 0;
  const lunar = a ? a.phase * smooth(Math.min(1, Math.max(0, a.moon[1] * 2))) : 1;
  const clear = 1 - smooth(Math.min(1, Math.max(0, (W.cloud - .35) / .65)));
  const moon = dark * lunar * clear * time.swap;
  PACK[42] = moon;
  const key = time.key * (1 - .68 * dark) + .68 * moon;
  put(0, g(time.K).map((v) => v * W.light), key * W.key);
  put(1, g(time.S).map((v) => v * W.light), Math.min(0.4, time.airMix + W.grey * 0.15));
  put(2, hz(time.haze), AIR.beta * time.density * region.density * W.density);
  const swap = time.swap ?? 1; put(3, mix3(hz(time.haze), hz(time.hazeSun), (1 - W.grey) * swap), region.start / Math.sqrt(W.density));
  put(4, time.sunDir, night);
  put(5, mix3(g(time.zenith), hz(time.haze), W.grey), AIR.max);
  put(6, mix3(hz(time.mid), hz(time.haze), W.grey), time.window);
  put(9, time.rim, time.rimK * W.key * (swap * (1 - .75 * dark) + moon));
  return PACK;
}
/** Per frame: fovY in degrees, drawing-buffer size, ink scale (quality), seconds, wind. */
export function writeView(fovY, w, h, inkScale = 1, seconds = 0, windX = 0.8, windZ = 0.6, gust = 0.5) {
  PACK[28] = windX; PACK[29] = windZ; PACK[30] = seconds; PACK[31] = gust;
  PACK[32] = h / (2 * Math.tan(fovY * Math.PI / 360)); PACK[33] = w; PACK[34] = h; PACK[35] = inkScale;
}

// =============================================================================
// GLSL. Generated from the values above, so there is one source of truth.
// =============================================================================
const f = (v) => { const s = String(+(+v).toFixed(6)); return /[.e]/.test(s) ? s : s + '.0'; };
const v3 = (a) => `vec3(${a.map(f).join(',')})`;
const inkLin = lin(INK), vigLin = VIGNETTE.match(/\w\w/g).map((x) => parseInt(x, 16) / 255);
export const GLSL = {
  // light, shade, air and sky. Safe to include twice. Vertex or fragment stage.
  common: /* glsl */`
#ifndef LK_COMMON
#define LK_COMMON
uniform vec4 uLK[${PACK_SIZE}];
float lkLum(vec3 c){ return dot(c, ${v3(LUMA)}); }
vec3 lkAutoShade(vec3 a){ return a*${v3(AUTO_SHADE.mul)} + lkLum(a)*${v3(AUTO_SHADE.fill)}; }
float lkFirm(float s){ return smoothstep(${f(SHADOW.firm[0])}, ${f(SHADOW.firm[1])}, s); }
// one band for form shade, cast shadow and contact: they can never stack into a third darkness
float lkBand(float ndl, float lightK, float T, float W, float ragged){ return min(smoothstep(T-W, T+W, ndl*.5+.5+ragged), lightK); }
vec3 lkShade(vec3 lit, vec3 shd, float t){
  t = mix(.5, t, uLK[0].w);
  float gn = smoothstep(${f(GREEN_KEEP.from)}, ${f(GREEN_KEEP.to)}, (lit.g - max(lit.r, lit.b))/max(lit.g, 1e-4))*(1.-uLK[4].w);
  vec3 L = lit*mix(uLK[0].rgb, vec3(lkLum(uLK[0].rgb)), gn*${f(GREEN_KEEP.tint)}), c = mix(shd*uLK[1].rgb, L, t);
  // Silver-blue light on the lit band of every painted surface, after cast shadows.
  c += (lit + vec3(.035))*vec3(.095, .20, .34)*uLK[10].z*t*t;
  c += L*${v3(WARM_EDGE)}*(4.*t*(1.-t)*uLK[0].w);
  return mix(c, uLK[2].rgb*(lkLum(c)/max(lkLum(uLK[2].rgb), 1e-4)), uLK[1].w*(1.-gn*${f(GREEN_KEEP.air)}));
}
vec3 lkHaze(vec3 dir){ return mix(uLK[2].rgb, uLK[3].rgb, ${f(AIR.sunMix)}*pow(max(dot(dir, uLK[4].xyz), 0.), ${f(AIR.sunPow)})); }
// ray = world position - camera position. Returns 0..max per channel.
vec3 lkAirAmount(vec3 ray, float worldY){
  float d = max(0., length(ray) - uLK[3].w);
  vec3 air = uLK[5].w*(1. - exp(-d*uLK[2].w*${v3(AIR.channel)}))*mix(1., ${f(AIR.highKeep)}, smoothstep(${f(AIR.highFrom)}, ${f(AIR.highTo)}, worldY));
  // Fade the last blocks toward the horizon with horizontal distance. Looking
  // straight down must not hide the ground just because the rider is high.
  return mix(air,vec3(1.),smoothstep(.68,1.04,length(ray.xz)*uLK[10].w));
}
vec3 lkAir(vec3 c, vec3 ray, float worldY){              // middle distance goes sky-blue first, then dissolves into the horizon
  float d = length(ray); vec3 h = lkHaze(ray/max(d,.001));
  // Project soft banks along the light. Three smooth waves avoid texture reads.
  if (uLK[11].z > 0.) {
    vec2 p = cameraPosition.xz + ray.xz - uLK[11].xy
           - worldY*uLK[4].xz/max(.28,uLK[4].y);
    vec3 q = fract(vec3(dot(p,vec2(.0031,.0017)),dot(p,vec2(-.002,.0043)),
                        dot(p,vec2(.0067,-.0032))) + vec3(.27,.63,.14));
    float bank = dot(q*(1.-q),vec3(1.8,1.4,.8));
    float shade = smoothstep(.62,.94,bank + uLK[11].w) * uLK[11].z;
    c *= 1. - vec3(1.,.86,.62)*shade;
  }
  return mix(c, mix(mix(h, uLK[6].rgb, ${f(AIR.midMix)}), h, smoothstep(${f(AIR.midFrom)}, ${f(AIR.midTo)}, d)), lkAirAmount(ray, worldY));
}
vec3 lkSky(vec3 dir){                                   // horizon == haze, so far land dissolves into it
  float h = max(dir.y, 0.); vec3 c = lkHaze(dir);
  c = mix(c, uLK[6].rgb, smoothstep(.0, .25, h));
  return mix(c, uLK[5].rgb, smoothstep(.18, .80, h));
}
float lkInkPx(float px, float far, float dist){          // line width in pixels at this distance; 0 = drop it
  float p = px*uLK[8].w*(uLK[8].z/900.)*min(pow(${f(LINE_RULE.refDist)}/max(dist, .1), ${f(LINE_RULE.falloff)}), ${f(LINE_RULE.maxScale)});
  return p*(1.-smoothstep(far*.6, far, dist));
}
vec3 lkInk(vec3 shd){ return mix(${v3(inkLin)}, shd*${f(LINE_RULE.shadeDark)}, ${f(LINE_RULE.inkMix)})*mix(vec3(1.), uLK[1].rgb, .6); }
#endif
`,
  // cheap tiling-free world noise for ragged edges and patches (0..1)
  noise: /* glsl */`
#ifndef LK_NOISE
#define LK_NOISE
float lkHash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
float lkNoise(vec2 p){ vec2 i = floor(p), u = fract(p); u = u*u*(3.-2.*u);
  return mix(mix(lkHash(i), lkHash(i+vec2(1,0)), u.x), mix(lkHash(i+vec2(0,1)), lkHash(i+vec2(1,1)), u.x), u.y); }
#endif
`,
  // post: tone curve (linear in, linear out) and grade (sRGB in, sRGB out)
  post: /* glsl */`
vec3 lkTone(vec3 c){ const float a = ${f(POST.toneKnee)}; const float b = ${f(1 - POST.toneKnee)};
  vec3 p = mix(c, a + b*(1.-exp(-(c-a)/b)), step(a, c));
  float m = max(c.r, max(c.g, c.b)), n = m < a ? m : a + b*(1.-exp(-(m-a)/b));
  return mix(p, c*(n/max(m, 1e-4)), ${f(POST.huePreserve)}); }
vec3 lkToSRGB(vec3 c){ return mix(c*12.92, 1.055*pow(max(c, vec3(1e-5)), vec3(1./2.4)) - .055, step(.0031308, c)); }
vec3 lkGrade(vec3 c, vec2 uv, float sat, float vig){
  float y = dot(c, ${v3(LUMA)});
  c += ${v3(POST.shadowTint)}*(1.-smoothstep(0., ${f(POST.shadowTo)}, y)) + ${v3(POST.lightTint)}*smoothstep(${f(POST.lightFrom)}, 1., y);
  // Preserve black and white while separating the middle tones.
  c = mix(vec3(y), c, sat);
  c += .19*c*(1.-c)*(2.*c-1.);
  return mix(c, ${v3(vigLin)}, vig*smoothstep(${f(POST.vignette.from)}, ${f(POST.vignette.to)}, length(uv-.5)*1.4142)); }
`,
};
