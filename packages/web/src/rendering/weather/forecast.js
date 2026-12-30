// =============================================================================
// forecast.js: the weather worked out from the clock, the same answer on every
// computer. Pure: no three.js, no DOM, no randomness of its own, so the server
// can import it too and everyone in a room sees the same sky without messages.
//
//   weatherAt(biome, day, hours) -> { id, next, k, blend, intensity, front, season, slot }
//   seasonOf(day)                -> { id, name, i, t }
//   snowlineAt(day, hours)       -> metres above the sea where rain turns to snow
// =============================================================================
import { BIOMES } from '../../worlds/dwamptopia/content/data.js';

export const SLOT_HOURS = 4;            // one stretch of weather: 4 game hours (4 to 10 real minutes)
export const SEASON_DAYS = 6;           // each season lasts six game days
const KEEP = 0.42;                      // chance a stretch keeps the weather before it
const WET = { rain: 1, storm: 1, mist: 0.6, snow: 0.8, ashfall: 0.3 };

/** Our own four seasons. Odds lean a little with each; the snowline moves with them. */
export const SEASONS = [
  { id: 'bloom',   name: 'Bloomtide', wet: 1.15, storm: 0.8, snowline: 132, petals: 1.0 },
  { id: 'highsun', name: 'Highsun',   wet: 0.8,  storm: 1.5, snowline: 158, petals: 0.45 },
  { id: 'emberfall', name: 'Emberfall', wet: 1.05, storm: 0.9, snowline: 118, petals: 0.2, mist: 1.4 },
  { id: 'frost',   name: 'Frostwane', wet: 1.0,  storm: 0.6, snowline: 92,  petals: 0.0 },
];

/** 32-bit integer hash of up to three integers -> [0, 1). */
export function h3(a, b, c) {
  let h = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x632be5ab, 0xc2b2ae35) ^ Math.imul((c | 0) + 0x27d4eb2f, 0x165667b1);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
function biomeKey(b) { let k = 7; for (let i = 0; i < b.length; i++) k = Math.imul(k ^ b.charCodeAt(i), 16777619); return k | 0; }
const smooth = (t) => t * t * (3 - 2 * t);

export function seasonOf(day) {
  const d = Math.max(0, Number(day) || 0), n = SEASONS.length;
  const i = Math.floor(d / SEASON_DAYS) % n;
  return { ...SEASONS[i], i, t: (d % SEASON_DAYS) / SEASON_DAYS };
}

/** Wet fronts cross the whole island together: 0 dry .. 1 stormy, smooth over a few stretches. */
export function frontAt(slot) {
  const s = slot / 5, i = Math.floor(s), f = smooth(s - i);
  return h3(i, 911, 3) * (1 - f) + h3(i + 1, 911, 3) * f;
}

function rawPick(biome, slot) {
  const odds = (BIOMES[biome] || BIOMES.meadow).weather;
  const se = seasonOf(Math.floor(slot * SLOT_HOURS / 24)), fr = frontAt(slot);
  const lean = 0.45 + 1.3 * fr;
  let sum = 0; const w = [];
  for (const id in odds) {
    let p = odds[id];
    if (WET[id]) p *= lean * (id === 'storm' ? se.storm : se.wet) * (id === 'mist' ? (se.mist || 1) : 1);
    w.push([id, p]); sum += p;
  }
  let u = h3(slot, biomeKey(biome), 17) * sum;
  for (const [id, p] of w) { u -= p; if (u < 0) return id; }
  return w.length ? w[w.length - 1][0] : 'clear';
}

/** The weather for a stretch: often the same as the stretch before it. */
export function pickSlot(biome, slot) {
  let s = slot;
  for (let k = 0; k < 6 && h3(s, biomeKey(biome), 29) < KEEP; k++) s--;
  return rawPick(biome, s);
}

const TURNS = 0.6;                      // the change to the next weather fills the rest of the stretch: a minute and a half at night, more by day
/** Where the weather is now, and where it is going. `k` rises evenly 0..1 over the last part of a stretch (daylight/blend.js reads it), `blend` softly. */
export function weatherAt(biome, day, hours) {
  const t = (Math.max(0, Number(day) || 0)) * 24 + (Number(hours) || 0);
  const slot = Math.floor(t / SLOT_HOURS), f = t / SLOT_HOURS - slot;
  const id = pickSlot(biome, slot), next = pickSlot(biome, slot + 1);
  const late = Math.max(0, (f - TURNS) / (1 - TURNS)), k = next === id ? 0 : late, blend = smooth(k);
  // how hard it rains or snows: every stretch has its own, and one runs into the next
  const hard = (s) => 0.55 + 0.45 * h3(s, biomeKey(biome), 41), intensity = hard(slot) + (hard(slot + 1) - hard(slot)) * smooth(late);
  return { id, next, k, blend, intensity, front: frontAt(slot), season: seasonOf(t / 24), slot };
}

/** Height (metres) where rain turns to snow: lower in Frostwane and in the small hours. */
export function snowlineAt(day, hours) {
  const se = seasonOf(day), h = Number(hours) || 0;
  const night = 0.5 + 0.5 * Math.cos((h - 3) / 24 * Math.PI * 2);   // 1 at 3 am, 0 at 3 pm
  return se.snowline - 14 * night;
}
