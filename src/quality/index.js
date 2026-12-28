// =============================================================================
// World — quality/index.js
// Keeps the game light on whatever it runs on. "Graphics quality" in Settings is the most the game will use; from there this file steps
// down while frames come late, and carefully back up when there is room again. Step 0 is the full picture, unchanged.
// It also draws less often while the player is in another window (the world itself keeps running for everybody else in the room), and
// release.js gives graphics memory back for figures and places that are not shown.
// Called from anime/env/stage.js: before(dt) once a frame. G.sys.quality has the state and the tests' handles.
// =============================================================================
import { G, on } from '../core.js';
import * as release from './release.js';
import { report, cost } from './report.js';

// Each step: ratio = most canvas pixels per CSS pixel, scale = share of that for the 3D picture, msaa = most samples, grass = share of the
// lawn's radius, plants = density of flowers and ferns, shadow = the shadow map is redrawn every n-th picture, skip = divisor of the 60 fps target.
const STEPS = [
  { ratio: 3, scale: 1, msaa: 4, grass: 1, plants: 1, shadow: 1, skip: 1 },
  { ratio: 3, scale: 1, msaa: 2, grass: 1, plants: 1, shadow: 2, skip: 1 },
  { ratio: 2, scale: 0.85, msaa: 2, grass: 0.73, plants: 1, shadow: 2, skip: 1 },
  { ratio: 2, scale: 0.85, msaa: 0, grass: 0.73, plants: 0.8, shadow: 3, skip: 1 },
  { ratio: 1.5, scale: 0.8, msaa: 0, grass: 0.55, plants: 0.6, shadow: 3, skip: 1 },
  { ratio: 1.15, scale: 0.8, msaa: 0, grass: 0.4, plants: 0.4, shadow: 4, skip: 2 },    // steady 30 pictures a second instead of an uneven 40
];
const LAST = STEPS.length - 1, KEY = 'lumenreach.gfx', WINDOW = 45, SETTLE = 5000;
const AWAY_MS = 3000, LONG_AWAY = 60000;
const now = () => performance.now();

/** A phone or tablet: no mouse, and a graphics card that shares a few GB with everything else. */
export const handheld = (() => { try { return matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches; } catch { return false; } })();
// Safari also hit critical memory pressure at launch on a Retina Mac.
// Include Apple WebViews even when a keyboard or trackpad is connected.
export const compactGraphics = handheld || (typeof navigator !== 'undefined' && navigator.vendor === 'Apple Computer, Inc.');


const Q = { step: 0, held: false, late: 0, good: 0, quietTo: 0, raisedAt: -1e9, upWait: 20000, retry: 300000, ceiling: 0, was: [], fps: 0 };
let stage = null, renderer = null, scene = null, drawnN = 0, lastAt = 0, lastDraw = 0, awayAt = 0, owed = 0, gaps = [], span = 0;

// Keep the picker light without teaching the gameplay controller a lower setting.
function currentStep() {
  return STEPS[G.mode === 'title' && !Q.held ? Math.max(2, Q.step) : Q.step];
}
function tune() {
  const s = currentStep();

  // Keep the interface at native resolution. Let the 3D scene shed pixels on
  // sustained slow frames instead of forcing the same canvas at the last two steps.
  stage.tune(compactGraphics ? { ...s, ratio: Math.min(handheld ? 1.85 : 1.5, s.ratio), msaa: 0 } : s);
  renderer.shadowMap.autoUpdate = s.shadow === 1; renderer.shadowMap.needsUpdate = true;
}
function apply(step, why) {
  Q.step = Math.max(0, Math.min(LAST, step));
  tune();
  Q.late = Q.good = 0; Q.quietTo = now() + (G.sys.real && why==='late frames' ? 1500 : SETTLE); clearWindow(); Q.why = why;
  try { localStorage.setItem(KEY, String(Q.step)); } catch { /* private window */ }
}

// A median misses repeated hitches. Use the existing foreground frame
// window to pace optional builders, without reducing texture or model detail.
let pressureUntil = 0, lastWindow = null;
// This fragment opts into local diagnostics only. It grants no privileges.
export let developerMap = globalThis.location?.hash === '#dev';
const peaks = Object.create(null);
function clearWindow() {
  gaps.length = span = 0;
  for (const k in peaks) peaks[k] = 0;
}
// Only coarse subsystem timings. No events, traces or network uploads.
export function recordCost(section, started) {
  if (!developerMap || !G.sys.real || G.mode !== 'play') return;
  const elapsed = now() - started;
  if (elapsed > (peaks[section] || 0)) peaks[section] = elapsed;
}
export function busyFrames() { return now() < pressureUntil; }

/** The middle frame time of the last window against what the screen and the player's limit allow. */
function judge() {
  const sorted = gaps.slice().sort((a, b) => a - b), mid = sorted[sorted.length >> 1]; Q.fps = Math.round(1000 / mid);
  const p95 = sorted[Math.ceil(sorted.length * .95) - 1];
  const stalls = sorted.filter(t => t >= 80).length;
  const at = now();
  if (developerMap) {
    const peakMs = {};
    for (const k in peaks) peakMs[k] = Math.round(peaks[k] * 10) / 10;
    lastWindow = { at, real: !!G.sys.real, frames: sorted.length, medianMs: Math.round(mid), p95Ms: Math.round(p95), stalls,
      weather: G.env.weather, rainEffects: G.settings.rainEffects, step: Q.step, peakMs,
      geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, draws: stage.look.stats.calls };
  }
  clearWindow();
  // Intentional idle gaps in the artist viewer aren't evidence of GPU overload.
  if (globalThis.worldPreview?.economyQA && mid <= 1000/6+18 && (stage.gpuMs()??0)<15) return;
  if (mid > 39 || p95 > 55 || stalls >= 2) pressureUntil = at + 3500;
  if (Q.held || at < Q.quietTo) return;
  const skip = STEPS[Q.step].skip, cap = G.settings.fps === '30' ? 30 : 60 / skip, want = 1000 / cap, gpu = stage.gpuMs();
  const late = mid > want * 1.28 || (gpu != null && gpu > 15 * skip), easy = mid < want * 1.1 && (gpu == null || gpu < 7);
  if (late) {
    Q.good = 0; if (++Q.late < 2 && !(G.sys.real && mid > want*1.8)) return;
    if (now() - Q.raisedAt < 20000) { Q.ceiling = Q.step + 1; Q.upWait = Math.min(600000, Q.upWait * 4); }        // the step up was too much: stay below it for a good while
    // Two steps that changed nothing: the picture is not what is slow (a 30 Hz screen, a busy computer). Give the better picture back.
    const p = Q.was; if (p.length >= 2 && mid < want * 1.8 && Q.step < LAST && mid > p[p.length - 2].mid * 0.94 && (gpu == null || gpu < 9)) { const back = p[p.length - 2].step; Q.was = []; apply(back, 'steps did not help'); Q.quietTo = now() + Q.retry; Q.retry = Math.min(3600000, Q.retry * 3); return; }
    if (Q.step >= LAST) { Q.late = 0; return; }
    p.push({ step: Q.step, mid }); if (p.length > 4) p.shift();
    apply(Q.step + (mid > want * 2.2 && Q.step < LAST - 1 ? 2 : 1), 'late frames');
  } else {
    Q.late = 0; Q.was.length = 0; if (!easy || Q.step <= Q.ceiling) { Q.good = 0; return; }
    if (!Q.good) Q.good = now(); if (now() - Q.good < Q.upWait * (gpu == null ? 3 : 1)) return;
    Q.was = []; Q.raisedAt = now(); apply(Q.step - 1, 'room to spare');
  }
}

/**
 * How much the moment needs: [game frames a second, ms between pictures]. 0 = no limit from here.
 * A menu or the map covers the world, so the picture behind it hardly matters; pages that show a figure in 3D (your slime, the Cat
 * Horse, the wardrobe) open without G.menu and stay smooth, and so does the opening.
 */
function pace(t) {
  const away = t - awayAt, net = G.sys.net, live = !!(net && net.live), op = G.sys.opening;
  if (G.sys.real && G.mode === 'menu' && G.menu === 'map' && !live) return [12, 1000];
  if (away > AWAY_MS) return [live && G.mode !== 'title' ? 24 : 10, away > LONG_AWAY ? 250 : 66];        // 24: under 20 the shared world would run slow here (C.MAX_DT)
  if (G.mode === 'menu' && G.menu) return [24, live ? 250 : 1000];                       // alone the world stands still behind the menu
  // During a conversation we still need input and the multiplayer clock,
  // but the close-up needs no more than 30 pictures a second.
  if (G.mode === 'dialogue') return [30, 0];
  if (G.mode === 'title') return op && op.active && op.active() ? [0, 0] : [30, 0];
  return [0, 0];
}
/** Frames a second the game loop should aim for (main.js), at most `cap`. */
export function frames(cap, t = now()) { if (document.hasFocus()) awayAt = t; const n = pace(t)[0]; return n ? Math.min(cap, n) : G.mode === 'play' && currentStep().skip > 1 ? Math.min(cap, 30) : cap; }
/** The canvas was just emptied (a new size) or the scene changed: draw the very next frame. */
export function redraw() { lastDraw = -1e9; }

/** Before a picture. Returns the seconds to draw for, or -1 to leave the last picture standing this time. */
export function before(dt) {
  if (!stage) return dt;
  const t = now(), gap = t - lastAt; lastAt = t; owed += dt;
  if (document.hasFocus()) awayAt = t;
  const away = t - awayAt > AWAY_MS, s = currentStep();
  if (dt > 0 && gap > 4) {                                    // tests that step the game by hand draw every frame
    const wait = pace(t)[1]; if (wait && t - lastDraw < wait - 4) return -1;
  }
  const shown = lastDraw < 0 ? 0 : t - lastDraw; lastDraw = t; drawnN++;
  if (s.shadow > 1 && drawnN % s.shadow === 0) renderer.shadowMap.needsUpdate = true;
  if (G.mode === 'play' && !away && shown > 4 && document.hasFocus()) {
    if (shown >= 80) pressureUntil = t + 3500;
    gaps.push(shown); span += shown; if (gaps.length >= WINDOW || (gaps.length >= 8 && span > 2500)) judge();      // the slowest computers must not wait longest
  }
  const upkeep = now();
  release.tick(t);
  recordCost('cleanup', upkeep);
  const d = owed; owed = 0; return d;
}

/** s: { renderer, scene, tune(step), gpuMs(), rebuild(), look }. Once, right after the look exists. */
export function attach(s) {
  stage = s; renderer = s.renderer; scene = s.scene; lastAt = awayAt = now();
  let from = compactGraphics ? 3 : 0; try { const k = Number(localStorage.getItem(KEY)); if (k > 0 && k <= LAST) from = compactGraphics ? Math.max(2, k) : k; } catch { /* private window */ }
  Q.ceiling = compactGraphics ? 2 : 0;
  release.init({ renderer, scene, onSweep: started => recordCost('cleanup', started), small: compactGraphics || G.settings.quality === 'low', freeTargets: s.freeTargets, buildTargets: s.buildTargets });
  if (from) apply(from, 'last time');
  on('mode:changed', ({mode, prev}) => { if (mode === 'title' || prev === 'title') tune(); redraw(); Q.quietTo = Math.max(Q.quietTo, now() + SETTLE); clearWindow(); });
  const resetSample = () => { clearWindow(); lastWindow = null; redraw(); };
  window.addEventListener('hashchange', () => {
    developerMap = location.hash === '#dev';
    resetSample();
  });
  on('player:teleport', resetSample);
  on('settings:changed', e => { if (e?.key === 'rainEffects') resetSample(); });
  document.addEventListener('visibilitychange', resetSample);
  window.addEventListener('focus', resetSample);
  on('settings:changed', (e) => { if (e && e.key === 'quality') { Q.ceiling = compactGraphics ? 2 : 0; Q.upWait = 20000; Q.was = []; if (!Q.held) apply(Q.ceiling, 'setting'); release.small(compactGraphics || e.value === 'low'); } });
  G.sys.quality = {
    get pace() { return pace(now()); }, frames,
    get rainBudget() {
      const ceiling = compactGraphics ? .72 : 1;
      return Math.min(ceiling, busyFrames() ? .4 : Q.step >= 4 ? .6 : 1);
    },
    get recentFrames() {
      if (!lastWindow || lastWindow.real !== !!G.sys.real || (G.mode !== 'menu' && now() - lastWindow.at > 8000)) return null;
      const {at,real,...sample} = lastWindow;
      return sample;
    },
    get info() { return { step: Q.step, of: LAST, why: Q.why, fps: Q.fps, gpuMs: stage.gpuMs(), handheld, compactGraphics, ...release.stats }; },
    /** Hold one step (0 = full picture), or let it choose again with hold(). */
    hold(n) { Q.held = n != null; Q.was = []; if (Q.held) apply(n, 'held'); },
    small: (v) => release.small(v), releaseHidden: () => release.sweep(true), releaseAll: release.asleep, wake: release.awake,
    report: (n) => report(renderer, scene, stage.look, n), cost: (n) => cost(stage.look, (k) => window.__dbg.step(k), n),
  };
}
/** The player chose another Graphics quality: stage.js has just reset the look to it. */
export function refresh() { if (stage) apply(compactGraphics ? Math.max(2, Q.step) : Q.step, 'setting'); }
