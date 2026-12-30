// =============================================================================
// World: daylight/index.js
// What the sky shows this moment: the hour and the weather, always on the way and never jumping.
//   update(dt, x, z)   once per frame, before the sky is painted. Afterwards:
//   mix                amounts 0..1 and looks (blend.js KEYS). Also G.env.mix: for sound, effects and anyone who should follow the
//                      picture instead of the weather's name (G.env.weather is for rules: it changes with the first drops)
//   hour(h, dt)        the hour to paint: follows the clock, and glides for a few seconds when somebody turned it
//   room(env, now)     in a shared world: the server's weather and how far each change is (net/index.js); null = alone
//   snap()             no glide, no easing at the next frame (look tests, a loaded game)
// Every region has its own weather. The sky is their mix by distance and time, so walking from one into the next is a slow change too.
// =============================================================================
import { G, biomeWeights, clamp01 } from '../../core.js';
import { BIOME_IDS, WEATHER } from '../../worlds/dwamptopia/content/data.js';
import { weatherAt, snowlineAt } from '../weather/forecast.js';
import { gap } from './clock.js';
import { KEYS, PURE, TURN, blank, nameAt, stage } from './blend.js';

const GLIDE = 6, EASE = 3;                              // seconds
const OTHERS = 60, HOME = 6;                            // seconds a change takes when a hunt calls the weather, or the own world does
export const mix = blank();
const want = blank(), part = blank(), start = blank(), weights = new Float64Array(BIOME_IDS.length), here = new Float64Array(BIOME_IDS.length);
const CROSS = 40, TRAVEL = 6;                           // seconds until another region's sky has taken over: on foot, and after a journey in one leap
let atX = 0, atZ = 0, pace = CROSS;
let env = null, clock = null, cut = true, weighT = 0, called = null, calledT = 0, mode = null;
let last = null, away = 0, left = 0;

// Earth starts with its dry fallback. Ease the first local report into the
// same light without delaying Play or changing precipitation and game rules.
const arrivalLight = ['cloud','clear','density','light','key','grey','fog','lum'];
let arrival = null;

export function snap() { cut = true; last = null; }
export function room(e, now) { env = e; clock = now; }
/** A region's change in a shared world: { from, to, k }. The room's own clock decides, so everybody is equally far. */
function roomTurn(b) { const to = env.w[b] || 'clear', f = env.f && env.f[b]; return { from: f ? f[0] : to, to, k: f ? clamp01((clock() - f[1]) / 1000 / TURN) : 1 }; }
/** The weather whose rules count in this region of the shared world. */
export function roomName(b) { const t = roomTurn(b); return nameAt(t.from, t.to, t.k); }

function regions(x, z, dt) {
  if (Math.abs(x - atX) + Math.abs(z - atZ) > 60) { pace = TRAVEL; weighT = 0; } atX = x; atZ = z;
  weighT -= dt; if (weighT <= 0 || cut) { weighT = 0.2; biomeWeights(x, z, here); }
  // a border can be narrow: the sky follows no faster than this, however fast somebody runs or rides
  let off = 0; for (let i = 0; i < here.length; i++) off = Math.max(off, Math.abs(here[i] - weights[i]));
  const go = cut || off < 1e-6 ? 1 : Math.min(1, dt / pace / off); for (let i = 0; i < here.length; i++) weights[i] += (here[i] - weights[i]) * go; if (go === 1) pace = CROSS;
  let sum = 0; for (const n of KEYS) want[n] = 0;
  for (let i = 0; i < weights.length; i++) {
    const w = weights[i]; if (!(w > 0.004)) continue; const b = BIOME_IDS[i]; let a, c, k;
    if (env) ({ from: a, to: c, k } = roomTurn(b)); else { const f = weatherAt(b, G.time.day, G.time.hours); a = f.id; c = f.next; k = f.k; }
    stage(PURE[a] || PURE.clear, PURE[c] || PURE.clear, k, part); for (const n of KEYS) want[n] += part[n] * w; sum += w;
  }
  if (!(sum > 0)) Object.assign(want, PURE.clear); else for (const n of KEYS) want[n] /= sum;
}
export function update(dt, x, z) {
  const e = G.env, show = e.show && WEATHER[e.show.weather] ? e.show.weather : null, w = G.sys.weather;
  if (G.mode !== mode) { if (mode === 'title' || mode === 'boot' || mode === null) snap(); mode = G.mode; }
  const preview = mode === 'title' || mode === 'boot';
  const view = preview ? G.sys.loginView : null;
  const climate = preview ? view?.climate : G.sys.real?.climate;
  if (preview && !climate) {
    // Dream Land has no local report. Keep its original overlook.
    arrival = null;
    Object.assign(mix, PURE.clear, { density:.48 });
    e.mix = mix; called = null; cut = true;
    return mix;
  }
  if (climate) {
    // The camera moves at Play, but a pending forecast and any ongoing
    // change in illumination belong to the same geographic location.
    if (preview && (arrival?.view !== view || arrival.x !== view.x || arrival.z !== view.z)) {
      arrival = { view, x:view.x, z:view.z, elapsed:0, fade:0 };
    }
    Object.assign(mix, PURE[climate.weather] || PURE.clear);
    if (Number.isFinite(climate.cloudCover)) {
      // Clouds soften the direct light without giving a dry overcast day fog or rain.
      mix.cloud = clamp01(climate.cloudCover);
      const shade = mix.cloud * mix.cloud, pale = mix.snow || mix.mist;
      mix.clear *= 1 - mix.cloud;
      mix.key = Math.min(mix.key, 1 - .82 * shade);
      mix.grey = Math.max(mix.grey, (pale ? .34 : .49) * shade);
      mix.light = Math.min(mix.light, 1 - (pale ? .05 : .13) * shade);
      mix.lum = Math.min(mix.lum, 1 - (pale ? .09 : .17) * shade);
    }
    if (arrival && !arrival.done) {
      // A coordinate change still takes the destination's weather immediately.
      const step = Math.max(0, dt);
      if (!preview) arrival.elapsed += step;
      if (!preview && (Math.hypot(x-arrival.x,z-arrival.z) > 60 || (!arrival.fade && arrival.elapsed > 16))) {
        arrival = null;
      } else if (arrival.fade || climate.weather !== 'clear' || Number.isFinite(climate.cloudCover)) {
        arrival.fade = Math.min(1, arrival.fade + step / 2);
        const k = arrival.fade * arrival.fade * (3 - 2 * arrival.fade);
        for (const key of arrivalLight) mix[key] = PURE.clear[key] + (mix[key] - PURE.clear[key]) * k;
        if (arrival.fade === 1) arrival.done = true;
      }
    }
    if (!preview && arrival?.done) arrival = null;
    e.mix = mix; called = null; cut = true;
    return mix;
  }
  arrival = null;
  const call = show || (env || !w || w.now().leading ? null : e.weather);                      // a hunt or the own world asks for one weather everywhere
  if (call !== called) { Object.assign(start, mix); called = call; calledT = 0; }
  if (call && PURE[call]) { calledT += dt / (show ? HOME : OTHERS); stage(start, PURE[call], cut ? 1 : clamp01(calledT), want); if (cut) calledT = 1; } else regions(x, z, dt);
  // up high the rain falls as snow
  const y = G.player && G.player.pos ? G.player.pos.y : 0, high = clamp01((y - snowlineAt(G.time.day, G.time.hours) + 8) / 16); if (high > 0 && want.rain > 0) { want.snow = Math.max(want.snow, want.rain * high); want.rain *= 1 - high; }
  const k = cut || dt < 0 ? 1 : 1 - Math.exp(-dt / EASE); for (const n of KEYS) mix[n] += (want[n] - mix[n]) * k;
  e.mix = mix; cut = false; return mix;
}
/** Somebody waits for an hour, joins a world or calls a hunt: the light travels there in a few seconds instead of jumping. */
export function hour(h, dt) {
  if (last === null) { last = h; away = left = 0; return h; }
  const jump = gap(last, h); if (Math.abs(jump) > 0.05 + dt * 0.1) { const shown = away * ease(left); away = shown - jump; left = 1; } last = h;
  if (left > 0) left = Math.max(0, left - dt / GLIDE);
  return left > 0 ? (((h + away * ease(left)) % 24) + 24) % 24 : h;
}
const ease = (t) => t * t * (3 - 2 * t);
