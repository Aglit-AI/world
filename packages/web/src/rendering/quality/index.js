// =============================================================================
// World — quality/index.js
// Keeps the game light on whatever it runs on. "Graphics quality" in Settings is the most the game will use; from there this file steps
// down while frames come late, and carefully back up when there is room again. Step 0 is the full picture, unchanged.
// It also draws less often while the player is in another window (the world itself keeps running for everybody else in the room), and
// release.js gives graphics memory back for figures and places that are not shown.
// Called from anime/env/stage.js: before(dt) once a frame. G.sys.quality has the state and the tests' handles.
// =============================================================================
import { G, on } from '../../core.js';
import { detailBudget } from './mobileDetail.js';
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
const LAST = STEPS.length - 1, WINDOW = 45, SETTLE = 5000;
const AWAY_MS = 3000, LONG_AWAY = 60000;
const now = () => performance.now();

/** A phone or tablet: no mouse, and a graphics card that shares a few GB with everything else. */
export const handheld = (() => { try { return matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches; } catch { return false; } })();
// Safari also hit critical memory pressure at launch on a Retina Mac.
// Include Apple WebViews even when a keyboard or trackpad is connected.
export const compactGraphics = handheld || (typeof navigator !== 'undefined' && navigator.vendor === 'Apple Computer, Inc.');


// Opt-in Dev comparison. Keep the normal quality history separate.
export const smoothPhone = handheld && globalThis.location?.hostname === 'world.dev.aglit.ai'
  && new URLSearchParams(location.search).get('mobileSmooth') === '1';

const Q = { step: 0, held: false, late: 0, good: 0, quietTo: 0, raisedAt: -1e9, upWait: 20000, retry: 300000, ceiling: 0, was: [], fps: 0 };
let stage = null, renderer = null, scene = null, drawnN = 0, lastAt = 0, lastDraw = 0, awayAt = 0, owed = 0, gaps = [], span = 0;

// Keep the picker light without teaching the gameplay controller a lower setting.
function currentStep() {
  return STEPS[G.mode === 'title' && !Q.held ? Math.max(2, Q.step) : Q.step];
}
const detail=detailBudget();
let titleLimited=false, titleBad=0, titleSamples=0, titleMisses=0;
function watchTitle(shown,t){
  if(titleLimited || !canBoost() || G.mode!=='title' || !document.hasFocus() ||
      t-lastInteraction>20000 || document.body?.classList.contains('preparing-world') ||
      G.sys.opening?.active?.() || shown<=0 || t<Q.quietTo) return;
  if(shown>48)titleMisses++;
  if(++titleSamples<45)return;
  const gpu=stage.gpuMs();
  titleBad=titleMisses>5 || (gpu!=null && gpu>17) ? titleBad+1 : 0;
  titleSamples=titleMisses=0;
  if(titleBad>=2){titleLimited=true;tune();}
}
function canBoost(){
  return handheld && !smoothPhone && !Q.held && Q.step<=3 && G.settings.quality!=='low' &&
    G.settings.fps==='auto' && !device?.connection?.saveData;
}
function tune() {
  const s = currentStep();
  // Keep the title's lower grass and shadow budgets. On desktops already
  // running at native scale, preserve the same face detail in the picker.
  const nativeTitle = G.mode==='title' && !Q.held && !compactGraphics && Q.step<2;

  // Keep the interface at native resolution. Let the 3D scene shed pixels on
  // sustained slow frames instead of forcing the same canvas at the last two steps.
  // A steady frame rate can still keep a phone GPU saturated. Bound the
  // canvas and post-processing passes even when frames arrive on time.
  const phoneAuto = handheld && G.settings.fps === 'auto' && !Q.held;
  // Preserve the canvas resolution for the first portrait. Retain the existing
  // device pixel cap, texture budget, fallback levels and gameplay policy.
  const sharpTitle = G.mode === 'title' && !Q.held && Q.step <= 3 && G.settings.quality !== 'low';
  if(!canBoost())detail.reset();
  const clearer=canBoost() && !detail.limited && G.mode!=='title';
  // Increase detail on narrow displays within the existing 750k limit.
  // A sustained miss reverts this session without changing saved quality.
  // High uses the full canvas budget. Drop resolution only under measured
  // pressure, preserving both the player's mesh and the UI resolution.
  let maxRatio=1.5;
  if(phoneAuto){
    if(sharpTitle)maxRatio=titleLimited?1.2:1.5;
    else if(clearer)maxRatio=detail.boosted?1.5:[1.5,1.4,1.3,1.2][Q.step];
    else maxRatio=Q.step===LAST ? .95 : smoothPhone&&Q.step<=2?1.15:1.05;
  }
  stage.tune(compactGraphics ? { ...s, ratio: Math.min(maxRatio, s.ratio), scale: sharpTitle || clearer ? 1 : s.scale, msaa: 0 } : nativeTitle ? { ...s, scale: 1 } : s);
  renderer.shadowMap.autoUpdate = s.shadow === 1 && !(handheld && G.settings.fps==='auto' && !Q.held); renderer.shadowMap.needsUpdate = true;
}
function apply(step, why) {
  Q.step = Math.max(0, Math.min(LAST, step));
  tune();
  Q.late = Q.good = 0; Q.quietTo = now() + (G.sys.real && why==='late frames' ? 1500 : SETTLE); clearWindow(); Q.why = why;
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

// Start active play at display cadence. The first sustained misses lower
// the target before lowering detail, even without GPU timer support.
const device=globalThis.navigator;
const defaultAutoRate=device?.connection?.saveData?30:60;
let autoRate=defaultAutoRate, slowWindows=0, stableFrom=0, retryAt=0, retryDelay=30000;
let requestedCap=60;
// Preview active gameplay without inheriting a manual cap or menu pacing.
export function autoFpsTarget() {
  const rate = G.settings.fps === 'auto' ? autoRate : defaultAutoRate;
  return Math.min(rate, 60 / STEPS[Q.step].skip);
}
function rateLimit(){
  if(G.settings.fps==='auto')return autoRate;
  return G.settings.fps==='max'?Infinity:Number(G.settings.fps)||60;
}
function adaptRate(mid,p95,at,gpu){
  if(G.settings.fps!=='auto'||device?.connection?.saveData||requestedCap<60||currentStep().skip>1||
     globalThis.worldPreview?.economyQA){
    slowWindows=stableFrom=0;
    return false;
  }
  if(autoRate===60){
    // One district load, shader compile or GC spike cannot trigger this.
    slowWindows=mid>22 || (handheld && (p95>30 || gpu>15)) ? slowWindows+1 : 0;
    if(slowWindows<(handheld?2:3))return false;
    autoRate=30;
    retryAt=at+retryDelay;
    retryDelay=Math.min(300000,retryDelay*2);
  }else{
    if((smoothPhone && (Q.step>3 || gpu>8 || G.uiHold)) || mid>35 || p95>42 || (gpu!=null && gpu>12)){stableFrom=0;return false;}
    if(!stableFrom)stableFrom=at;
    if(at<retryAt || at-stableFrom<15000)return false;
    autoRate=60;
  }
  slowWindows=stableFrom=Q.good=Q.late=0;
  Q.was.length=0;
  Q.quietTo=at+SETTLE;
  return true;
}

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
  if (Q.held || (at < Q.quietTo && !(handheld && autoRate===60 && at>=Q.quietTo-3000))) return;
  const gpu=stage.gpuMs();
  if(adaptRate(mid,p95,at,gpu)||at<Q.quietTo)return;
  // Do not let an intentional still frame or a loading spike grant extra work.
  if(canBoost() && (Q.step>0||detail.limited||detail.boosted) && detail.sample(at,gpu,p95)){
    tune();
    Q.late=Q.good=0;
    Q.quietTo=at+2000;
    return;
  }
  const skip = STEPS[Q.step].skip, cap = Math.min(rateLimit(),requestedCap,60 / skip), want = 1000 / cap;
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
  if (G.mode === 'title') {
    if (op?.active?.()) return [0, 0];
    const idle = !Q.held && G.settings.fps === 'auto' && t - lastInteraction > 20000 &&
      !G.sys.titlepick?.editing?.() && !document.body?.classList.contains('preparing-world');
    return [idle ? 15 : 30, 0];
  }
  return [0, 0];
}
/** Frames a second the game loop should aim for (main.js), at most `cap`. */
export function frames(cap, t = now()) {
  if (document.hasFocus()) awayAt = t;
  const n = pace(t)[0];
  requestedCap=cap;
  const ceiling = Math.min(cap, rateLimit());
  if (n) return Math.min(ceiling, n);
  return G.mode === 'play' && currentStep().skip > 1 ? Math.min(ceiling, 30) : ceiling;
}
/** The canvas was just emptied (a new size) or the scene changed: draw the very next frame. */
export function redraw() { lastDraw = -1e9; }

// A stationary device still receives every simulation and network tick.
// Only space out GPU submissions. Moving the camera wakes the same frame.
let stillSince=0, resting=false;
const view={};
let lastInteraction = now();
function wakeView(){ stillSince=0; }
function interacted(){ lastInteraction=now(); wakeView(); }
function stationary(t){
  if(!G.sys.real || G.mode!=='play' || G.settings.fps!=='auto' || Q.held){
    wakeView();
    return false;
  }
  const {x,y,z,yaw,pitch,dist}=G.cam;
  if(!stillSince || Math.abs(x-view.x)+Math.abs(y-view.y)+Math.abs(z-view.z)>.025 ||
     Math.abs(yaw-view.yaw)+Math.abs(pitch-view.pitch)>.002 || Math.abs(dist-view.dist)>.02){
    Object.assign(view,{x,y,z,yaw,pitch,dist});
    stillSince=t;
  }
  return t-stillSince > (handheld ? 4000 : 12000);
}

/** Before a picture. Returns the seconds to draw for, or -1 to leave the last picture standing this time. */
export function before(dt) {
  if (!stage) return dt;
  const t = now(), gap = t - lastAt; lastAt = t; owed += dt;
  if (document.hasFocus()) awayAt = t;
  const away = t - awayAt > AWAY_MS, s = currentStep();
  const idle = stationary(t);
  if(idle!==resting){ resting=idle; slowWindows=stableFrom=0; clearWindow(); redraw(); }
  if (dt > 0 && gap > 4) {                                    // tests that step the game by hand draw every frame
    const wait = Math.max(pace(t)[1], idle ? (handheld ? 100 : 2000/autoRate) : 0); if (wait && t - lastDraw < wait - 4) return -1;
  }
  const shown = lastDraw < 0 ? 0 : t - lastDraw; lastDraw = t; drawnN++;
  if(handheld && G.mode==='title')watchTitle(shown,t);
  // Explicit invalidations (including a moved sun or camera target) still
  // draw immediately. Only space out the periodic refresh during play.
  const quietPicker=handheld && G.mode==='title' && pace(t)[0]===15;
  const shadowEvery = handheld && idle ? 3 : quietPicker ? Math.max(8,s.shadow) : handheld && !Q.held && G.settings.fps === 'auto' && G.mode === 'play' && (!idle || smoothPhone)
    ? Math.max(smoothPhone ? (idle ? 8 : autoRate / 5) : 5, s.shadow) : s.shadow;
  if (!renderer.shadowMap.autoUpdate && drawnN % shadowEvery === 0) renderer.shadowMap.needsUpdate = true;
  if (G.mode === 'play' && !away && !idle && shown > 4 && document.hasFocus()) {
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
  // Never carry an old automatic downgrade into a fresh session.
  const from=G.settings.quality==='low'?3:G.settings.quality==='medium'?2:0;
  Q.ceiling=from;
  release.init({ renderer, scene, handheld, onSweep: started => recordCost('cleanup', started), small: compactGraphics || G.settings.quality === 'low', freeTargets: s.freeTargets, buildTargets: s.buildTargets });
  apply(from, 'setting');
  on('portrait:shown', () => { interacted(); titleSamples=titleMisses=titleBad=0; Q.quietTo=now()+SETTLE; });
  on('mode:changed', ({mode, prev}) => { if (mode === 'title') { detail.reset(); interacted(); } if (mode === 'title' || prev === 'title') tune(); redraw(); Q.quietTo = Math.max(Q.quietTo, now() + SETTLE); clearWindow(); });
  for(const name of ['pointerdown','pointermove','keydown','wheel'])
    window.addEventListener(name,interacted,{passive:true,capture:true});
  const resetSample = () => { interacted(); clearWindow(); lastWindow = null; redraw(); };
  window.addEventListener('hashchange', () => {
    developerMap = location.hash === '#dev';
    resetSample();
  });
  on('player:teleport', resetSample);
  on('settings:changed', e => {
    if (e?.key === 'fps') {
      if (handheld && !Q.held) tune();
      autoRate=defaultAutoRate;
      slowWindows=stableFrom=retryAt=Q.good=Q.late=0;
      retryDelay=30000;
      Q.was.length=0;
      resetSample();
    }
    if (e?.key === 'rainEffects') resetSample();
  });
  document.addEventListener('visibilitychange', resetSample);
  window.addEventListener('focus', resetSample);
  on('settings:changed', (e) => { if (e && e.key === 'quality') { Q.ceiling = e.value==='low'?3:e.value==='medium'?2:0; Q.upWait = 20000; Q.was = []; if (!Q.held) apply(Q.ceiling, 'setting'); release.small(compactGraphics || e.value === 'low'); } });
  G.sys.quality = {
    handheld,
    profileFrame: () => stage.look.profileFrame(),
    get resting() { return resting && !!stillSince && G.mode === 'play'; },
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
    get info() { return { step: Q.step, of: LAST, why: Q.why, fps: Q.fps, enhanced: detail.boosted, targetFps: Math.min(rateLimit(),requestedCap,currentStep().skip>1?30:Infinity), gpuMs: stage.gpuMs(), handheld, compactGraphics, ...release.stats }; },
    /** Hold one step (0 = full picture), or let it choose again with hold(). */
    hold(n) { Q.held = n != null; Q.was = []; if (Q.held) apply(n, 'held'); else if (handheld) tune(); },
    small: (v) => release.small(v), releaseHidden: () => release.sweep(true), releaseAll: release.asleep, wake: release.awake,
    report: (n) => report(renderer, scene, stage.look, n), cost: (n) => cost(stage.look, (k) => window.__dbg.step(k), n),
  };
}
/** The player chose another Graphics quality: stage.js has just reset the look to it. */
export function refresh() { if (stage) apply(Q.step, 'setting'); }
