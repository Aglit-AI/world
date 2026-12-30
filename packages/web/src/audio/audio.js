// =============================================================================
// Lumenreach: Shards of the Hollow Sky — audio.js
// Recorded songs and Web Audio:
//   * recorded exploration music, with procedural decks reserved for
//     combat, bosses and victory;
//   * ambience beds per biome and weather (two shared noise loops + small events);
//   * one-shot SFX for every event the contract lists for audio.
// Signal flow:  voices -> music / sfx / ambience buses -> master -> limiter -> out,
// with sends into one convolution-free reverb (6 damped feedback combs + 2 all-passes).
// Silent until unlock() runs inside a user gesture; never throws without WebAudio.
// =============================================================================
import { G, on, clamp, clamp01, makeRng, hashStr } from '../core.js';
import { BIOMES, SCALES, MUSIC_CUES, BOSSES, HEROES, HERO_IDS } from '../worlds/dwamptopia/content/data.js';
import { weaponTypeOf } from '../worlds/dwamptopia/equipment/arms.js';
import { song, hush } from './song.js';
import { initBarks, voicesOn } from './barks.js';

// -----------------------------------------------------------------------------
// 1. CONSTANTS + STATE
// -----------------------------------------------------------------------------
const HARD_MAX = 32;        // simultaneous voices, everything included
const MUSIC_MAX = 20;       // music notes (a note = one voice, even with two oscillators)
const SFX_MAX = 6;          // SFX groups; important sounds may go up to SFX_MAX_PRIO
const SFX_MAX_PRIO = 8;
const AMB_MAX = 1;          // ambience events (bird calls, crackles ...)
const BED_VOICES = 3;       // the two looping noise beds + the Hollow drone
const LOOKAHEAD = 0.14;     // seconds of music scheduled ahead of the audio clock (covers frames down to ~8 fps)
const FADE_IN = 1.8;        // deck fade-in (s)
const FADE_OUT_TC = 0.75;   // deck fade-out time constant (≈ 2.5 s to silence)
const MUSIC_GAIN = 1.25, SFX_GAIN = 0.9, AMB_GAIN = 1.0;

const hasWindow = typeof window !== 'undefined';
const sessionAudio=hasWindow?new URLSearchParams(window.location.search):null;
const noMusic=sessionAudio?.get('music')==='0';
const AC = hasWindow && sessionAudio.get('audio')!=='0' ? (window.AudioContext || window.webkitAudioContext) : null;

let ac = null;              // AudioContext (created in unlock)
let ready = false;          // graph built
let broken = false;         // WebAudio missing or failed: stay silent forever
let inited = false;
let warned = false;

// graph nodes
let master, musicIn, musicWetIn, musicVolA, musicVolB, musicLP, musicDuckA, musicDuckB;
let sfxIn, sfxInWet, sfxVolA, sfxVolB, ambIn, ambLP, ambVol, ambDuck, revIn;
let whiteBuf = null, pinkBuf = null;
let windBP, windG, rainG, rumLP, rumG, glideBP, glideG, fallLP, fallG;

/** Live voice counters (m = music, s = sfx, a = ambience events) and the latest scheduled end time of each kind. */
const cnt = { m: 0, s: 0, a: 0 };
const lastEnd = { m: 0, s: 0, a: 0 };
const total = () => cnt.m + cnt.s + cnt.a + BED_VOICES;

/** Audio-only RNG for humanisation and variation (never touches the gameplay RNG). */
const rnd = makeRng((Date.now() ^ 0x51ed270b) >>> 0);
const noop = () => {};
const mod = (a, n) => ((a % n) + n) % n;

const mtofTab = new Float32Array(128);
for (let i = 0; i < 128; i++) mtofTab[i] = 440 * Math.pow(2, (i - 69) / 12);
const mtof = (m) => mtofTab[m < 0 ? 0 : m > 127 ? 127 : m | 0];
const semi = (n) => Math.pow(2, n / 12);

function warnOnce(err) {
  if (warned) return;
  warned = true;
  try { console.warn('[audio] disabled part of the sound after an error:', err); } catch (e) { /* no console */ }
}
const running = () => ready && ac.state === 'running';

// -----------------------------------------------------------------------------
// 2. GRAPH
// -----------------------------------------------------------------------------
function mkGain(v) { const g = ac.createGain(); g.gain.value = v; return g; }
function mkFilter(type, freq, q) {
  const f = ac.createBiquadFilter();
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  return f;
}

/** Fill the shared noise buffers: 2 s of white noise and 4 s of seamlessly looping pink noise. */
function buildNoise() {
  const sr = ac.sampleRate;
  const wl = Math.floor(sr * 2);
  whiteBuf = ac.createBuffer(1, wl, sr);
  const w = whiteBuf.getChannelData(0);
  for (let i = 0; i < wl; i++) w[i] = Math.random() * 2 - 1;
  // pink noise (Paul Kellet's economy filter), generated a little long so the loop point can be cross-faded
  const pl = Math.floor(sr * 4), xf = 4096, raw = new Float32Array(pl + xf);
  let b0 = 0, b1 = 0, b2 = 0, peak = 0;
  for (let i = 0; i < pl + xf; i++) {
    const x = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + x * 0.0990460; b1 = 0.96300 * b1 + x * 0.2965164; b2 = 0.57000 * b2 + x * 1.0526913;
    const v = b0 + b1 + b2 + x * 0.1848;
    raw[i] = v;
    if (Math.abs(v) > peak) peak = Math.abs(v);
  }
  pinkBuf = ac.createBuffer(1, pl, sr);
  const p = pinkBuf.getChannelData(0), k = 0.9 / (peak || 1);
  for (let i = 0; i < pl; i++) p[i] = raw[i] * k;
  for (let i = 0; i < xf; i++) { const a = i / xf; p[i] = (raw[i] * a + raw[pl + i] * (1 - a)) * k; }
}

/** Schroeder all-pass built from a delay: v = x + g*v[n-M], y = -g*v + v[n-M]. */
function allpass(input, time, g) {
  const sum = ac.createGain(), d = ac.createDelay(0.05), fb = mkGain(g), ff = mkGain(-g), out = ac.createGain();
  d.delayTime.value = time;
  input.connect(sum); sum.connect(d); d.connect(fb); fb.connect(sum);
  sum.connect(ff); ff.connect(out); d.connect(out);
  return out;
}

/** Convolution-free reverb: pre-delay -> 6 parallel damped feedback combs (spread left/right) -> 2 all-pass diffusers. */
function buildReverb(dest) {
  revIn = ac.createGain();
  const inLP = mkFilter('lowpass', 7000, 0), pre = ac.createDelay(0.1), mix = mkGain(0.14);
  pre.delayTime.value = 0.018;
  revIn.connect(inLP); inLP.connect(pre);
  const times = [0.0311, 0.0353, 0.0397, 0.0431, 0.0479, 0.0541], rt60 = 2.6, delays = [];
  for (let i = 0; i < times.length; i++) {
    const d = ac.createDelay(0.12), fb = mkGain(Math.pow(10, -3 * times[i] / rt60)), damp = mkFilter('lowpass', 3800 - i * 170, -3.0103); // Q is in dB: 0 dB peaks at +1.25 dB, which makes the feedback loop grow forever
    d.delayTime.value = times[i];
    pre.connect(d); d.connect(damp); damp.connect(fb); fb.connect(d);
    if (ac.createStereoPanner) { const pan = ac.createStereoPanner(); pan.pan.value = i % 2 ? 0.7 : -0.7; d.connect(pan); pan.connect(mix); }
    else d.connect(mix);
    delays.push(d);
  }
  const out = allpass(allpass(mix, 0.0127, 0.6), 0.0051, 0.6);
  out.connect(dest);
  // a slow wobble on two comb lengths keeps the tail from ringing metallic
  const lfo = ac.createOscillator(), lg = mkGain(0.0005);
  lfo.frequency.value = 0.31;
  lfo.connect(lg); lg.connect(delays[1].delayTime); lg.connect(delays[4].delayTime);
  lfo.start();
}

/** Two endless noise sources feed every ambience bed (wind, rain, rumble, glide rush). */
function buildBeds() {
  const white = ac.createBufferSource(), pink = ac.createBufferSource();
  white.buffer = whiteBuf; white.loop = true; pink.buffer = pinkBuf; pink.loop = true;
  windBP = mkFilter('bandpass', 420, 0.6); windG = mkGain(0);
  pink.connect(windBP); windBP.connect(windG); windG.connect(ambIn);
  const rainHP = mkFilter('highpass', 1100, 0); const rainLP = mkFilter('lowpass', 7500, 0); rainG = mkGain(0);
  white.connect(rainHP); rainHP.connect(rainLP); rainLP.connect(rainG); rainG.connect(ambIn);
  rumLP = mkFilter('lowpass', 150, 0); rumG = mkGain(0);
  pink.connect(rumLP); rumLP.connect(rumG); rumG.connect(ambIn);
  glideBP = mkFilter('bandpass', 700, 0.8); glideG = mkGain(0);
  white.connect(glideBP); glideBP.connect(glideG); glideG.connect(ambIn);
  fallLP = mkFilter('lowpass', 1500, 0.3); fallG = mkGain(0);                        // falling water close by (G.env.falls, 0..1)
  pink.connect(fallLP); fallLP.connect(fallG); fallG.connect(ambIn);
  white.start(); pink.start();
}

function buildGraph() {
  // Let the device buffer a few more render quanta during map uploads.
  // Leave the rate native so Bluetooth / USB devices aren't forced to resample.
  try { ac = new AC({ latencyHint: 'balanced' }); }
  catch { ac = new AC(); }
  buildNoise();
  master = mkGain(0);
  const limiter = ac.createDynamicsCompressor();
  limiter.threshold.value = -9; limiter.knee.value = 10; limiter.ratio.value = 8; limiter.attack.value = 0.004; limiter.release.value = 0.2;
  master.connect(limiter); limiter.connect(ac.destination);
  buildReverb(master);
  // music: dry path (volume -> menu low-pass -> duck) and a parallel post-fader reverb send
  musicIn = ac.createGain(); musicWetIn = ac.createGain();
  musicVolA = mkGain(0); musicVolB = mkGain(0); musicLP = mkFilter('lowpass', 18000, 0); musicDuckA = mkGain(1); musicDuckB = mkGain(1);
  musicIn.connect(musicVolA); musicVolA.connect(musicLP); musicLP.connect(musicDuckA); musicDuckA.connect(master);
  musicWetIn.connect(musicVolB); musicVolB.connect(musicDuckB); musicDuckB.connect(revIn);
  // sfx: a nearly dry bus and a "wet" bus for chimes and fanfares
  sfxIn = ac.createGain(); sfxInWet = ac.createGain(); sfxVolA = mkGain(0); sfxVolB = mkGain(0);
  const roomA = mkGain(0.1), roomB = mkGain(0.45);
  sfxIn.connect(sfxVolA); sfxVolA.connect(master); sfxVolA.connect(roomA); roomA.connect(revIn);
  sfxInWet.connect(sfxVolB); sfxVolB.connect(master); sfxVolB.connect(roomB); roomB.connect(revIn);
  // ambience
  ambIn = ac.createGain(); ambLP = mkFilter('lowpass', 16000, 0); ambVol = mkGain(0);
  const ambSend = mkGain(0.14);
  ambDuck = mkGain(1);
  ambIn.connect(ambLP); ambLP.connect(ambDuck); ambDuck.connect(ambVol); ambVol.connect(master); ambVol.connect(ambSend); ambSend.connect(revIn);
  buildBeds();
  ready = true;
  applyVolumes(true);
}

// Smoothed parameter targets, cached so automation events are only added when a value really changes.
const _slot = new Float32Array(24).fill(-1);
function glideTo(slot, param, v, tc) {
  const prev = _slot[slot];
  if (prev >= 0 && Math.abs(v - prev) <= Math.max(1e-4, Math.abs(prev) * 0.02)) return;
  _slot[slot] = v;
  param.setTargetAtTime(v, ac.currentTime, tc);
}
const curve = (v) => { v = clamp01(+v || 0); return v * Math.sqrt(v); }; // slider -> gain (perceptual-ish)
let still = false;
/** Everything silent, or as the player set it again (src/talk/careview.js). */
export function quiet(v) { still = !!v; applyVolumes(false); }
function applyVolumes(force) {
  if (!ready) return;
  const s = G.settings || {};
  if (force) _slot[0] = _slot[1] = _slot[2] = _slot[3] = -1;
  const mu = noMusic ? 0 : curve(s.music) * MUSIC_GAIN, fx = curve(s.sfx) * SFX_GAIN;
  glideTo(0, master.gain, still ? 0 : curve(s.master), 0.06);
  if (Math.abs(mu - _slot[1]) > 1e-4) { _slot[1] = mu; const t = ac.currentTime; musicVolA.gain.setTargetAtTime(mu, t, 0.08); musicVolB.gain.setTargetAtTime(mu, t, 0.08); }
  if (Math.abs(fx - _slot[2]) > 1e-4) { _slot[2] = fx; const t = ac.currentTime; sfxVolA.gain.setTargetAtTime(fx, t, 0.05); sfxVolB.gain.setTargetAtTime(fx, t, 0.05); }
  glideTo(3, ambVol.gain, curve(s.sfx) * AMB_GAIN, 0.2);
}

// -----------------------------------------------------------------------------
// 3. VOICE BOOK-KEEPING
// -----------------------------------------------------------------------------
/** Count a single-note voice of kind k and release its nodes when `src` ends. */
function fin(k, src, end, a, b, c, d) {
  cnt[k]++;
  if (end > lastEnd[k]) lastEnd[k] = end;
  src.onended = () => {
    cnt[k]--;
    try { src.disconnect(); if (a) a.disconnect(); if (b) b.disconnect(); if (c) c.disconnect(); if (d) d.disconnect(); } catch (e) { /* already released */ }
  };
}
// reserve = how many voices to leave for more important parts; the hard margin covers several drums landing on one step
const gateM = (reserve) => cnt.m < MUSIC_MAX - reserve && total() < HARD_MAX - 3;
const gateA = () => running() && cnt.a < AMB_MAX && total() < HARD_MAX;

// A "group" is one SFX / ambience event made of several short sources sharing one gain (+ panner). It counts as one voice.
let CUR = null;   // group being rendered
let PITCH = 1;    // frequency multiplier for the primitives below
function gOpen(k, dest, vol, pan) {
  const g = ac.createGain();
  g.gain.value = vol;
  let tail = g;
  if (pan && ac.createStereoPanner) { tail = ac.createStereoPanner(); tail.pan.value = pan; g.connect(tail); }
  tail.connect(dest);
  CUR = { k, g, tail, n: 0 };
}
function gClose() {
  const grp = CUR;
  CUR = null; PITCH = 1;
  if (!grp) return;
  if (grp.n > 0) cnt[grp.k]++;
  else { try { grp.g.disconnect(); grp.tail.disconnect(); } catch (e) { /* nothing connected */ } }
}
function gSrc(src, end) {
  const grp = CUR;
  grp.n++;
  if (end > lastEnd[grp.k]) lastEnd[grp.k] = end;
  src.onended = () => {
    if (--grp.n > 0) return;
    cnt[grp.k]--;
    try { grp.g.disconnect(); grp.tail.disconnect(); } catch (e) { /* already released */ }
  };
}

// ---- SFX primitives (all render into CUR) ----
const fq = (f) => { f *= PITCH; return f > 20 ? (f < 16000 ? f : 16000) : 20; };   // also turns NaN into a safe value
function oscTo(type, f0, f1, t, glideEnd, g, end) {
  const o = ac.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(fq(f0), t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(fq(f1), glideEnd);
  o.connect(g); g.connect(CUR.g);
  o.start(t); o.stop(end);
  gSrc(o, end);
}
/** Decaying tone: pitch glides f0 -> f1 while the level falls away over `dur`. */
function T(t, type, f0, f1, dur, vol, atk) {
  if (atk === undefined) atk = 0.004;
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.setTargetAtTime(0, t + atk, dur / 5);
  oscTo(type, f0, f1, t, t + atk + dur * 0.9, g, t + atk + dur);
}
/** Swelling tone: rises to `vol` over `dur`, then lets go (wind-ups, risers). */
function SW(t, type, f0, f1, dur, vol) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur); g.gain.setTargetAtTime(0, t + dur, 0.025);
  oscTo(type, f0, f1, t, t + dur, g, t + dur + 0.13);
}
/** Held tone: quick attack, sustain for `dur`, short release. */
function H(t, type, f0, f1, dur, vol, atk, rel) {
  if (atk === undefined) atk = 0.02;
  if (rel === undefined) rel = 0.1;
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.setTargetAtTime(0, t + Math.max(atk, dur), rel / 4);
  oscTo(type, f0, f1, t, t + Math.max(atk, dur), g, t + Math.max(atk, dur) + rel * 1.3);
}
/** Filtered noise burst (decaying), filter sweeps f0 -> f1. `swell` = rise over dur instead of decaying. */
function N(t, ftype, f0, f1, q, dur, vol, atk, swell) {
  if (atk === undefined) atk = 0.003;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = whiteBuf; s.loop = true;
  f.type = ftype; f.Q.value = q;
  f.frequency.setValueAtTime(fq(f0), t);
  let end;
  if (swell) {
    end = t + dur + 0.13;
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(fq(f1), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur); g.gain.setTargetAtTime(0, t + dur, 0.025);
  } else {
    end = t + atk + dur;
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(fq(f1), t + atk + dur * 0.9);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.setTargetAtTime(0, t + atk, dur / 5);
  }
  s.connect(f); f.connect(g); g.connect(CUR.g);
  s.start(t, rnd() * 1.5); s.stop(end);
  gSrc(s, end);
}
/** Two-operator FM ping (bells, chimes, clanks). ratio = modulator / carrier, index = modulation depth. */
function FM(t, f, ratio, index, dur, vol) {
  f = fq(f);
  const c = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain(), end = t + dur + 0.02;
  c.frequency.value = f; m.frequency.value = Math.min(18000, f * ratio);
  mg.gain.setValueAtTime(f * index, t); mg.gain.setTargetAtTime(f * index * 0.08, t, dur / 6);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.003); g.gain.setTargetAtTime(0, t + 0.003, dur / 5);
  m.connect(mg); mg.connect(c.frequency); c.connect(g); g.connect(CUR.g);
  c.start(t); m.start(t); c.stop(end); m.stop(end);
  gSrc(c, end);
}

// -----------------------------------------------------------------------------
// 4. MUSIC INSTRUMENTS  (k = voice kind, t = start, midi note, dur seconds, vel = peak gain, dest node)
// -----------------------------------------------------------------------------
const PADS = {
  warm:   { t1: 'triangle', t2: 'sawtooth', mix2: 0.2, oct2: false, det: 6, atk: 0.7, rel: 1.0 },
  glassy: { t1: 'sine', t2: 'sine', mix2: 0.28, oct2: true, det: 4, atk: 1.2, rel: 1.4 },
  dark:   { t1: 'sawtooth', t2: 'sawtooth', mix2: 0.8, oct2: false, det: 9, atk: 0.2, rel: 0.5 },
};
function iPad(k, t, midi, dur, vel, dest, P, cut) {
  const f = mtof(midi), hold = Math.max(P.atk, dur), end = t + hold + P.rel * 1.25;
  const lp = ac.createBiquadFilter(), g = ac.createGain(), g2 = ac.createGain(), o1 = ac.createOscillator(), o2 = ac.createOscillator();
  lp.type = 'lowpass'; lp.Q.value = 0;
  lp.frequency.setValueAtTime(cut * 0.55, t); lp.frequency.linearRampToValueAtTime(cut, t + P.atk * 1.6); // the chord "blooms"
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + P.atk); g.gain.setTargetAtTime(0, t + hold, P.rel / 3.5);
  g2.gain.value = P.mix2;
  o1.type = P.t1; o2.type = P.t2; o1.frequency.value = f; o2.frequency.value = P.oct2 ? f * 2 : f;
  o1.detune.value = -P.det; o2.detune.value = P.det;
  o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(dest);
  o1.start(t); o2.start(t); o1.stop(end); o2.stop(end);
  fin(k, o1, end, g, lp, g2, o2);
}
/** Wordless voices: two detuned saws through two vowel formants with a slow vibrato. */
function iChoir(k, t, midi, dur, vel, dest, atk, rel) {
  const f = mtof(midi), hold = Math.max(atk, dur), end = t + hold + rel * 1.25;
  const o1 = ac.createOscillator(), o2 = ac.createOscillator(), f1 = ac.createBiquadFilter(), f2 = ac.createBiquadFilter();
  const g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
  o1.type = o2.type = 'sawtooth'; o1.frequency.value = o2.frequency.value = f; o1.detune.value = -8; o2.detune.value = 8;
  f1.type = f2.type = 'bandpass'; f1.frequency.value = 620; f1.Q.value = 2.2; f2.frequency.value = 1080; f2.Q.value = 3.5;
  lfo.frequency.value = 4.7; lg.gain.value = 5;
  lfo.connect(lg); lg.connect(o1.detune); lg.connect(o2.detune);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel * 2.6, t + atk); g.gain.setTargetAtTime(0, t + hold, rel / 3.5);
  o1.connect(f1); o2.connect(f1); o1.connect(f2); o2.connect(f2); f1.connect(g); f2.connect(g); g.connect(dest);
  o1.start(t); o2.start(t); lfo.start(t); o1.stop(end); o2.stop(end); lfo.stop(end);
  fin(k, o1, end, g, f1, f2, lg);
}
function iFlute(k, t, midi, dur, vel, dest) {
  const f = mtof(midi), end = t + dur + 0.25;
  const o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
  o.type = 'triangle'; o.frequency.value = f;
  o.detune.setValueAtTime(-30, t); o.detune.linearRampToValueAtTime(0, t + 0.07);        // breathy scoop into the note
  lp.type = 'lowpass'; lp.frequency.value = Math.min(9000, f * 3.2); lp.Q.value = 0;
  lfo.frequency.value = 5.1;
  lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(dur > 0.3 ? 9 : 0, t + 0.32); // vibrato arrives late
  lfo.connect(lg); lg.connect(o.detune);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.05);
  g.gain.setTargetAtTime(vel * 0.8, t + 0.05, 0.2); g.gain.setTargetAtTime(0, t + Math.max(0.06, dur), 0.05);
  o.connect(lp); lp.connect(g); g.connect(dest);
  o.start(t); lfo.start(t); o.stop(end); lfo.stop(end);
  fin(k, o, end, g, lp, lg, lfo);
}
function iPluck(k, t, midi, dur, vel, dest, bright) {
  const f = mtof(midi), tc = clamp(dur * 0.5, 0.05, clamp(0.24 - (midi - 60) * 0.003, 0.1, 0.3)), end = t + 0.004 + tc * 4.6;
  const o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
  o.type = 'sawtooth'; o.frequency.value = f;
  lp.type = 'lowpass'; lp.Q.value = 1.5;
  lp.frequency.setValueAtTime(Math.min(12000, f * (4 + 5 * bright)), t); lp.frequency.exponentialRampToValueAtTime(f * 1.3, t + 0.18);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.004); g.gain.setTargetAtTime(0, t + 0.004, tc);
  o.connect(lp); lp.connect(g); g.connect(dest);
  o.start(t); o.stop(end);
  fin(k, o, end, g, lp);
}
/** Celesta / music-box bell (FM). */
function iBell(k, t, midi, dur, vel, dest, tc) {
  const f = mtof(midi), end = t + 0.004 + tc * 4.6;
  const c = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain();
  c.frequency.value = f; m.frequency.value = f * 4;
  mg.gain.setValueAtTime(f * 1.4, t); mg.gain.setTargetAtTime(f * 0.1, t, tc * 0.4);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.004); g.gain.setTargetAtTime(0, t + 0.004, tc);
  m.connect(mg); mg.connect(c.frequency); c.connect(g); g.connect(dest);
  c.start(t); m.start(t); c.stop(end); m.stop(end);
  fin(k, c, end, g, mg, m);
}
function iGlass(k, t, midi, dur, vel, dest) {
  const f = mtof(midi), tc = 0.5, end = t + 0.03 + tc * 4.4;
  const o1 = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain();
  o1.frequency.value = f; o2.frequency.value = f * 2.004;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.03); g.gain.setTargetAtTime(0, t + 0.03, tc);
  g2.gain.setValueAtTime(0.32, t); g2.gain.setTargetAtTime(0.05, t, 0.25);
  o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(dest);
  o1.start(t); o2.start(t); o1.stop(end); o2.stop(end);
  fin(k, o1, end, g, g2, o2);
}
function iReed(k, t, midi, dur, vel, dest) {
  const f = mtof(midi), end = t + dur + 0.3;
  const o = ac.createOscillator(), lp = ac.createBiquadFilter(), hp = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
  o.type = 'square'; o.frequency.value = f;
  o.detune.setValueAtTime(-20, t); o.detune.linearRampToValueAtTime(0, t + 0.05);
  lp.type = 'lowpass'; lp.frequency.value = Math.min(6000, f * 3.2); lp.Q.value = 2;
  hp.type = 'highpass'; hp.frequency.value = 260; hp.Q.value = 0;
  lfo.frequency.value = 5.6;
  lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(dur > 0.3 ? 7 : 0, t + 0.28);
  lfo.connect(lg); lg.connect(o.detune);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.035);
  g.gain.setTargetAtTime(vel * 0.82, t + 0.035, 0.15); g.gain.setTargetAtTime(0, t + Math.max(0.05, dur), 0.045);
  o.connect(lp); lp.connect(hp); hp.connect(g); g.connect(dest);
  o.start(t); lfo.start(t); o.stop(end); lfo.stop(end);
  fin(k, o, end, g, lp, hp, lfo);
}
function iBass(k, t, midi, dur, vel, dest) {
  const f = mtof(midi), end = t + Math.max(0.03, dur) + 0.22;
  const o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
  o.type = 'triangle'; o.frequency.value = f;
  lp.type = 'lowpass'; lp.frequency.value = f * 5; lp.Q.value = 0;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.012);
  g.gain.setTargetAtTime(vel * 0.65, t + 0.012, 0.25); g.gain.setTargetAtTime(0, t + Math.max(0.03, dur), 0.05);
  o.connect(lp); lp.connect(g); g.connect(dest);
  o.start(t); o.stop(end);
  fin(k, o, end, g, lp);
}
/** Pitched drum: sine dropping f0 -> f1 (kick, toms, frame drum, timpani). */
function dDrum(k, t, vel, dest, f0, f1, tc) {
  const o = ac.createOscillator(), g = ac.createGain(), end = t + 0.003 + tc * 5.5;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + Math.min(0.09, tc * 1.5));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.003); g.gain.setTargetAtTime(0, t + 0.003, tc);
  o.connect(g); g.connect(dest);
  o.start(t); o.stop(end);
  fin(k, o, end, g);
}
/** Noise drum: snare, hats, shaker, crash. */
function dNoise(k, t, vel, dest, type, freq, q, tc, atk) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), end = t + atk + tc * 5.5;
  s.buffer = whiteBuf; s.loop = true;
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + atk); g.gain.setTargetAtTime(0, t + atk, tc);
  s.connect(f); f.connect(g); g.connect(dest);
  s.start(t, rnd() * 1.5); s.stop(end);
  fin(k, s, end, g, f);
}
function leadNote(k, lead, t, midi, dur, vel, dest) {
  switch (lead) {
    case 'flute': iFlute(k, t, midi, dur, vel * 1.1, dest); break;
    case 'pluck': iPluck(k, t, midi, Math.max(dur, 0.45), vel * 1.2, dest, 0.8); break;
    case 'reed':  iReed(k, t, midi, dur, vel * 0.6, dest); break;
    case 'glass': iGlass(k, t, midi, dur, vel * 1.1, dest); break;
    case 'choir': iChoir(k, t, midi, dur, vel * 0.5, dest, 0.12, 0.35); break;
    default:      iBell(k, t, midi, dur, vel, dest, 0.3);
  }
}

// -----------------------------------------------------------------------------
// 5. MUSIC: THEMES, DECKS, SCHEDULER
// -----------------------------------------------------------------------------
// Per-mood arrangement. pad preset + cutoff + level, cb = bars per chord, sev = add the diatonic 7th,
// bass / arp / perc pattern names, dens = melody density, rev = reverb send.
const MOOD = {
  bright:     { pad: 'warm',   cut: 1500, padVol: 0.05,  cb: 1, sev: true,  bass: 'half',  arp: 'up8',     arpVol: 0.042, dens: 0.7,  perc: null,     rev: 0.42, swing: 0 },
  wistful:    { pad: 'warm',   cut: 1200, padVol: 0.055, cb: 1, sev: true,  bass: 'whole', arp: 'broken',  arpVol: 0.04,  dens: 0.58, perc: null,     rev: 0.5,  swing: 0 },
  mysterious: { pad: 'glassy', cut: 1100, padVol: 0.06,  cb: 2, sev: true,  bass: 'whole', arp: 'sparkle', arpVol: 0.04,  dens: 0.5,  perc: null,     rev: 0.62, swing: 0 },
  tense:      { pad: 'dark',   cut: 760,  padVol: 0.04,  cb: 1, sev: false, bass: 'pulse', arp: 'ost',     arpVol: 0.034, dens: 0.55, perc: 'hand',   rev: 0.38, swing: 0 },
  still:      { pad: 'glassy', cut: 950,  padVol: 0.065, cb: 2, sev: true,  bass: 'whole', arp: null,      arpVol: 0,     dens: 0.4,  perc: null,     rev: 0.72, swing: 0 },
  awe:        { pad: 'choir',  cut: 1000, padVol: 0.05,  cb: 2, sev: false, bass: 'whole', arp: 'slowUp',  arpVol: 0.034, dens: 0.4,  perc: null,     rev: 0.75, swing: 0 },
  hopeful:    { pad: 'warm',   cut: 1300, padVol: 0.055, cb: 1, sev: true,  bass: 'whole', arp: 'broken',  arpVol: 0.036, dens: 0.5,  perc: null,     rev: 0.6,  swing: 0 },
  cosy:       { pad: 'warm',   cut: 1400, padVol: 0.036, cb: 1, sev: true,  bass: 'oom',   arp: 'offbeat', arpVol: 0.045, dens: 0.75, perc: 'shaker', rev: 0.3,  swing: 0.34 },
  hushed:     { pad: 'glassy', cut: 720,  padVol: 0.06,  cb: 2, sev: true,  bass: 'whole', arp: 'sparkle', arpVol: 0.026, dens: 0.3,  perc: null,     rev: 0.72, swing: 0 },
  driving:    { pad: 'dark',   cut: 1100, padVol: 0.034, cb: 1, sev: false, bass: 'drive', arp: 'ost16',   arpVol: 0.032, dens: 0.62, perc: 'kit',    rev: 0.28, swing: 0 },
  stomping:   { pad: 'dark',   cut: 900,  padVol: 0.038, cb: 1, sev: false, bass: 'stomp', arp: 'ost',     arpVol: 0.04,  dens: 0.66, perc: 'stomp',  rev: 0.3,  swing: 0 },
  grand:      { pad: 'choir',  cut: 1400, padVol: 0.04,  cb: 1, sev: false, bass: 'drive', arp: 'ost',     arpVol: 0.04,  dens: 0.7,  perc: 'grand',  rev: 0.4,  swing: 0 },
};
// Harmony scale used for chords when the melody scale has no thirds to stack.
const HARM = { majorPent: 'major', minorPent: 'aeolian' };
// Chord progressions as scale degrees (triads stacked in thirds on each degree of the harmony scale).
const PROGS = {
  major:     [[0, 4, 5, 3], [0, 5, 3, 4], [0, 3, 0, 4], [5, 3, 0, 4]],
  dorian:    [[0, 3, 0, 6], [0, 6, 3, 0], [0, 2, 3, 0]],
  lydian:    [[0, 1, 0, 4], [0, 1, 5, 4], [0, 4, 1, 0]],
  phrygian:  [[0, 1, 0, 6], [0, 5, 1, 0], [0, 1, 2, 1]],
  aeolian:   [[0, 5, 2, 6], [0, 5, 6, 0], [0, 3, 5, 4], [0, 6, 5, 6]],
  wholeTone: [[0, 1, 0, 2], [0, 2, 1, 0]],
};
// Melody rhythm templates: per 8th-note slot the note length in 8ths (0 = no onset). Busy -> sparse.
const RHY = [
  [2, 0, 1, 1, 2, 0, 2, 0], [1, 1, 2, 0, 2, 0, 2, 0], [3, 0, 0, 1, 2, 0, 2, 0], [2, 0, 2, 0, 1, 1, 2, 0],
  [3, 0, 0, 1, 4, 0, 0, 0], [2, 0, 2, 0, 4, 0, 0, 0], [4, 0, 0, 0, 2, 0, 2, 0], [1, 1, 2, 0, 4, 0, 0, 0],
  [4, 0, 0, 0, 4, 0, 0, 0], [6, 0, 0, 0, 0, 0, 2, 0], [2, 0, 6, 0, 0, 0, 0, 0], [8, 0, 0, 0, 0, 0, 0, 0],
];
// 8-bar melody forms: motif index per bar (0/1 = question/answer A, 2/3 = B), -1 = rest.
const PHRASE_DENSE = [0, 1, 2, 3, 0, 1, 3, -1], PHRASE_MID = [0, 1, -1, -1, 2, 3, -1, -1], PHRASE_SPARSE = [0, -1, -1, -1, 1, -1, -1, -1];
const ARP_UP8 = [0, 1, 2, 3, 4, 3, 2, 1], ARP_BROKEN = [0, 2, 1, 2, 3, 2, 1, 2], ARP_OST = [0, 0, 2, 0, 1, 0, 2, 1];
const ARP_OST16 = [0, 2, 1, 2, 0, 2, 1, 2, 0, 3, 1, 3, 0, 2, 1, 2];
const DEFAULT_THEME = { root: 62, scale: 'major', bpm: 80, lead: 'bell', mood: 'bright' };

const scaleSemi = (scale, idx) => scale[mod(idx, scale.length)] + 12 * Math.floor(idx / scale.length);
function fold(m, lo, hi) { while (m < lo) m += 12; while (m >= hi) m -= 12; return m; }

let deck = null;            // the deck currently composing (null = silence)
const dying = [];           // decks fading out
let forcedCue = null;       // setMusic()
let bossCue = null, bossPhase = 0;
let musicHoldT = 0;         // no new deck before this audio time (lets the victory sting breathe)
let stingUntil = 0;
const want = { cue: 'title', combat: false, night: false, phase: 0, song: 'title' };   // song: which recorded song (src/audio/song.js), or null
let wantT = 0, duckNow = 1, lpNow = 18000;

const isSpecial = (cue) => !BIOMES[cue] && cue !== 'village';   // title, boss and forced cues switch quickly
function themeBase(cue) { return (BIOMES[cue] && BIOMES[cue].music) || MUSIC_CUES[cue] || null; }
function bossCueFor(id) {
  const b = BOSSES[id];
  if (b && b.music && MUSIC_CUES[b.music]) return b.music;
  return MUSIC_CUES['boss_' + id] ? 'boss_' + id : null;
}

/** Decide which music state the game is in right now (fills `want`, no allocation). */
function computeWant() {
  const mode = G.mode, env = G.env;
  const biome = BIOMES[env.biome] ? env.biome : 'meadow';
  const inCombat = !!(G.combat && G.combat.inCombat);
  let cue, combat = false, phase = 0, plain = false;
  want.song = null;
  if (forcedCue === 'combat' || forcedCue === 'night') { cue = biome; plain = true; }
  else if (forcedCue) cue = forcedCue;
  else if (mode === 'title' || mode === 'boot') { cue = 'title'; want.song = 'title'; }
  else {
    let bc = bossCue;
    if (!bc && G.boss && G.boss.active && G.boss.id) bc = bossCueFor(G.boss.id);
    const own = !inCombat && G.sys.homemade && G.sys.homemade.musicWant ? G.sys.homemade.musicWant() : null;
    if (bc) { cue = bc; phase = bossPhase; want.song = 'boss'; }
    else if (own) { cue = own; plain = own !== 'silence'; want.song = plain ? own : null; }             // chosen for the own world (src/buildings/creator/mood.js)
    else if (env.inVillage && !inCombat && MUSIC_CUES.village) { cue = 'village'; plain = true; want.song = 'village'; }
    else { cue = biome; plain = true; combat = inCombat; want.song = G.boss && G.boss.active && G.boss.enemy ? 'boss' : inCombat ? 'fight' : biome; }   // world bosses and temple guardians have no score of their own
  }
  if (forcedCue === 'combat') combat = true;
  else if (forcedCue === 'night') want.song = biome;
  else if (forcedCue && (BIOMES[cue] || cue === 'village' || cue === 'title')) want.song = cue;
  want.cue = cue; want.combat = combat; want.phase = phase;
  want.night = plain && !combat && (forcedCue === 'night' || G.time.phase === 'night');
}

function buildChord(d, deg) {
  const hs = d.harm, n = hs.length, count = d.cfg.sev ? 4 : 3, semis = [];
  for (let k = 0; k < count; k++) semis.push(scaleSemi(hs, deg + 2 * k));
  const pcs = new Uint8Array(12), pad = [], arp = [];
  for (let k = 0; k < count; k++) {
    pcs[mod(semis[k], 12)] = 1;
    const m = fold(d.root + semis[k], d.root - 5, d.root + 7);   // close voicing around the root: smooth voice leading for free
    if (pad.indexOf(m) < 0) pad.push(m);                         // (6-note scales fold the "7th" back onto the root)
  }
  pad.sort((a, b) => a - b);
  const start = fold(d.root + semis[0], d.root - 3, d.root + 9);
  for (let j = 0; j < 6; j++) arp.push(start + (semis[j % 3] - semis[0]) + 12 * Math.floor(j / 3));
  const bass = fold(d.root + semis[0], 38, 50);
  return { pcs, pad, arp, bass, fifth: bass + (semis[2] - semis[0]) };
}

/** Four seeded two-part motifs: pitch contours first (fixed RNG draws so day / night variants stay related), then rhythm. */
function genMotifs(d, rng) {
  const n = d.scale.length, dens = d.cfg.dens, motifs = [];
  const startA = [0, 2, 2, 4], startB = [4, n, n, n + 2];
  const contours = [];
  for (let m = 0; m < 4; m++) {
    const c = new Int8Array(8);
    let p = rng.pick(m < 2 ? startA : startB);
    for (let i = 0; i < 8; i++) {
      c[i] = p;
      const r = rng();
      const step = r < 0.3 ? -1 : r < 0.6 ? 1 : r < 0.72 ? -2 : r < 0.85 ? 2 : r < 0.92 ? 0 : r < 0.96 ? 3 : -3;
      p = clamp(p + step, -2, n + 4);
    }
    contours.push(c);
  }
  const lo = dens > 0.62 ? 0 : dens > 0.42 ? 3 : 6, hi = dens > 0.62 ? 7 : dens > 0.42 ? 9 : 11;
  for (let m = 0; m < 4; m++) {
    const len = Uint8Array.from(RHY[m & 1 ? rng.int(Math.min(lo + 2, hi), hi) : rng.int(lo, hi)]);
    if (m === 3) { // the last answer comes home to the root
      let last = 0;
      for (let i = 0; i < 8; i++) if (len[i] > 0) last = i;
      contours[m][last] = contours[m][last] > n / 2 ? n : 0;
    }
    motifs.push({ deg: contours[m], len });
  }
  return motifs;
}

function makeDeck(cue, combat, night, phase) {
  const base = themeBase(cue) || MUSIC_CUES.title || DEFAULT_THEME;
  let root = base.root || 60, scaleName = base.scale || 'major', bpm = base.bpm || 80;
  let lead = base.lead || 'bell', mood = base.mood || 'bright', drums = !!base.drums;
  const nightCue = MUSIC_CUES.night, combatCue = MUSIC_CUES.combat;
  if (night && nightCue) { bpm *= nightCue.bpmMul || 0.82; lead = nightCue.lead || lead; mood = nightCue.mood || 'hushed'; }
  if (combat && combatCue) { scaleName = combatCue.scale || 'minorPent'; bpm *= combatCue.bpmMul || 1.5; mood = combatCue.mood || 'driving'; drums = combatCue.drums !== false; }
  if (phase > 0) { bpm *= 1 + 0.04 * phase; root += phase; }            // each boss phase lifts the key and the tempo
  const cfg = MOOD[mood] || MOOD.bright;
  const harmName = PROGS[scaleName] ? scaleName : HARM[scaleName] || 'major';
  const now = ac.currentTime;
  const bus = ac.createGain(), send = mkGain(cfg.rev);
  bus.gain.setValueAtTime(0, now); bus.gain.linearRampToValueAtTime(1, now + FADE_IN);
  bus.connect(musicIn); bus.connect(send); send.connect(musicWetIn);
  const d = {
    cue, combat, night, phase, root, lead, cfg,
    perc: cfg.perc || (drums ? 'kit' : null),
    scale: SCALES[scaleName] || SCALES.major, harm: SCALES[harmName] || SCALES.major,
    stepDur: 60 / bpm / 4, step: 0, bar: 0, nextT: now + 0.08, t0: now, killT: 0,
    bus, send, chords: [], form: [], motifs: null, phrase: null, sparse: cfg.dens <= 0.42,
  };
  const rng = makeRng(hashStr('theme:' + cue) + (combat ? 7919 : 0));
  d.motifs = genMotifs(d, rng);
  d.phrase = cfg.dens > 0.62 ? PHRASE_DENSE : cfg.dens > 0.42 ? PHRASE_MID : PHRASE_SPARSE;
  // 16-chord form: A A B A
  const P = PROGS[harmName] || PROGS.major;
  const pa = P[combat ? 0 : rng.int(0, P.length - 1)];
  let pb = P[rng.int(0, P.length - 1)];
  if (pb === pa) pb = P[(P.indexOf(pa) + 1) % P.length];
  for (const part of [pa, pa, pb, pa]) for (const deg of part) d.form.push(deg);
  for (const deg of d.form) if (!d.chords[deg]) d.chords[deg] = buildChord(d, deg);
  return d;
}

function retireDeck(d, fast) {
  const now = ac.currentTime, level = clamp01((now - d.t0) / FADE_IN);
  d.bus.gain.cancelScheduledValues(now);
  d.bus.gain.setValueAtTime(level, now);
  d.bus.gain.setTargetAtTime(0, now, fast ? 0.06 : FADE_OUT_TC);
  d.killT = now + (fast ? 0.5 : 5);
  dying.push(d);
}
function switchDeck(cue, combat, night, phase) {
  if (deck) { retireDeck(deck, false); deck = null; }
  // never stack more than two fading decks: older tails are hurried out (sting buses are left alone)
  const now = ac.currentTime;
  for (let i = dying.length - 1, tails = 0; i >= 0; i--) {
    const old = dying[i];
    if (old.sting || ++tails <= 2 || old.fast) continue;
    old.fast = true;
    old.bus.gain.setTargetAtTime(0, now, 0.05);
    old.killT = Math.min(old.killT, now + 0.5);
  }
  deck = makeDeck(cue, combat, night, phase);
}

/** Nearest melody-scale index to `idx` whose pitch class belongs to the chord. */
function snap(d, idx, chord) {
  const sc = d.scale, n = sc.length;
  for (let k = 0; k <= 3; k++) {
    if (chord.pcs[mod(sc[mod(idx + k, n)], 12)]) return idx + k;
    if (chord.pcs[mod(sc[mod(idx - k, n)], 12)]) return idx - k;
  }
  return idx;
}

function padChord(d, t, chord, bars) {
  const cfg = d.cfg, out = d.bus, choir = cfg.pad === 'choir';
  const rel = choir ? (d.perc ? 0.5 : 1.0) : (PADS[cfg.pad] || PADS.warm).rel;
  const dur = bars - Math.min(rel * 0.7, bars * 0.3);           // let go a little early: chords overlap without piling up voices
  for (let i = 0; i < chord.pad.length; i++) {
    if (cnt.m >= MUSIC_MAX || total() >= HARD_MAX) return;      // only under a pile-up of fading decks
    const vel = cfg.padVol * (i === 3 ? 0.55 : 1), tt = t + i * 0.014;
    if (choir) iChoir('m', tt, chord.pad[i], dur, vel, out, d.perc ? 0.3 : 0.9, rel);
    else iPad('m', tt, chord.pad[i], dur, vel, out, PADS[cfg.pad] || PADS.warm, cfg.cut);
  }
}

function scheduleStep(d, t) {
  const cfg = d.cfg, s = d.step, bar = d.bar, sd = d.stepDur, out = d.bus;
  const chord = d.chords[d.form[((bar / cfg.cb) | 0) % d.form.length]];
  const sw = cfg.swing && (s & 3) === 2 ? cfg.swing * sd : 0;   // swung off-beat 8ths
  const hum = (rnd() - 0.5) * 0.008;

  // --- pad ---
  if (s === 0 && bar % cfg.cb === 0) padChord(d, t, chord, sd * 16 * cfg.cb);

  // --- bass ---
  switch (cfg.bass) {
    case 'whole': if (s === 0 && gateM(0)) iBass('m', t, chord.bass, sd * 14, 0.085, out); break;
    case 'half':
      if (s === 0 && gateM(0)) iBass('m', t, chord.bass, sd * 6.5, 0.085, out);
      else if (s === 8 && gateM(0)) iBass('m', t, chord.fifth, sd * 6, 0.065, out);
      break;
    case 'oom':
      if (s === 0 && gateM(0)) iBass('m', t, chord.bass, sd * 3, 0.09, out);
      else if (s === 8 && gateM(0)) iBass('m', t, chord.fifth, sd * 3, 0.075, out);
      else if (s === 14 && (bar & 1) && gateM(1)) iBass('m', t + sw, chord.bass + 12, sd * 1.5, 0.05, out);
      break;
    case 'pulse': if ((s & 3) === 0 && gateM(0)) iBass('m', t, chord.bass, sd * 2.2, s === 0 ? 0.09 : 0.065, out); break;
    case 'drive': if ((s & 1) === 0 && gateM(0)) iBass('m', t, chord.bass + ((s & 3) === 2 ? 12 : 0), sd * 1.6, (s & 3) === 0 ? 0.085 : 0.06, out); break;
    case 'stomp': if ((s === 0 || s === 3 || s === 6 || s === 8 || s === 11 || s === 14) && gateM(0)) iBass('m', t, chord.bass, sd * 2, s === 0 || s === 8 ? 0.1 : 0.07, out); break;
    default: break;
  }

  // --- arpeggio / comping ---
  if (cfg.arp && gateM(3)) {
    const a = chord.arp, v = cfg.arpVol, e = (s & 1) === 0, i8 = s >> 1;
    switch (cfg.arp) {
      case 'up8':    if (e) iPluck('m', t + hum, a[ARP_UP8[i8]], sd * 3, v * (i8 === 0 ? 1.2 : 1), out, 0.5); break;
      case 'broken': if (e) iPluck('m', t + hum, a[ARP_BROKEN[i8]], sd * 3.4, v * (i8 === 0 ? 1.2 : 1), out, 0.35); break;
      case 'ost':    if (e) iPluck('m', t + hum, a[ARP_OST[i8]] + (d.phase > 0 && (s & 3) === 0 ? 12 : 0), sd * 1.2, v * ((s & 3) === 0 ? 1.25 : 0.9), out, 0.6); break;
      case 'ost16':  iPluck('m', t + hum, a[ARP_OST16[s]] + (d.phase > 0 && (s & 3) === 0 ? 12 : 0), sd * 0.9, v * ((s & 3) === 0 ? 1.3 : 0.85), out, 0.7); break;
      case 'offbeat':
        if ((s & 3) === 2) { iPluck('m', t + sw, a[1], sd * 1.4, v, out, 0.4); if (gateM(3)) iPluck('m', t + sw + 0.012, a[2], sd * 1.4, v * 0.9, out, 0.4); }
        break;
      case 'sparkle': if (e && rnd() < 0.2) iGlass('m', t + hum, a[2 + ((rnd() * 4) | 0)] + 12, sd * 4, v, out); break;
      case 'slowUp':  if ((s & 3) === 0) iBell('m', t + hum, a[((s >> 2) + (bar & 1) * 2) % 6], sd * 4, v, out, 0.45); break;
      default: break;
    }
  }

  // --- melody (8th grid, seeded motifs; strong beats and long notes land on chord tones) ---
  if ((s & 1) === 0) {
    const slot = s >> 1, b8 = bar & 7, cycle = bar >> 3;
    let mi = d.phrase[b8];
    if (mi >= 0 && !((cycle & 3) === 3 && b8 < 4)) {            // every fourth cycle the tune sits out for half a phrase
      if (d.sparse && (cycle & 1)) mi += 2;
      const m = d.motifs[mi & 3], len = m.len[slot];
      if (len > 0 && gateM(1) && rnd() > 0.06) {
        let idx = m.deg[slot];
        if (slot === 0 || slot === 4 || len >= 3) idx = snap(d, idx, chord);
        leadNote('m', d.lead, t + sw + hum, d.root + 12 + scaleSemi(d.scale, idx), len * 2 * sd * 0.92, 0.1 * (slot === 0 ? 1.1 : 0.95 + rnd() * 0.1), out);
      }
    }
  }

  // --- percussion ---
  if (d.perc && gateM(2)) {
    const e = (s & 1) === 0;
    switch (d.perc) {
      case 'shaker':
        if (e && gateM(5)) dNoise('m', t + sw, (s & 3) === 2 ? 0.022 : 0.012, out, 'bandpass', 6000, 1.5, 0.022, 0.008);
        if (s === 0 || s === 10) dDrum('m', t, 0.05, out, 130, 85, 0.07);
        break;
      case 'hand':
        if (s === 0 || s === 6 || s === 10) dDrum('m', t, s === 0 ? 0.11 : 0.075, out, 120, 72, 0.09);
        else if (e && gateM(5)) dNoise('m', t, (s & 3) === 2 ? 0.02 : 0.011, out, 'bandpass', 5200, 1.2, 0.02, 0.006);
        break;
      case 'kit':
        if (s === 0 || s === 8 || (s === 10 && (bar & 1))) dDrum('m', t, 0.16, out, 125, 44, 0.055);
        if (s === 4 || s === 12 || ((bar & 3) === 3 && s > 12)) dNoise('m', t, s > 12 ? 0.04 + (s - 12) * 0.012 : 0.07, out, 'bandpass', 2000, 0.6, 0.045, 0.002);
        else if (e && gateM(5)) dNoise('m', t, (s & 3) === 2 ? 0.028 : 0.016, out, 'highpass', 7500, 0, 0.012, 0.002);
        break;
      case 'stomp':
        if (s === 0 || s === 8) dDrum('m', t, 0.17, out, 110, 40, 0.07);
        if (s === 0 || s === 3 || s === 6) dDrum('m', t + 0.004, 0.11, out, 150, 82, 0.08);
        else if (s === 11 || s === 14) dDrum('m', t, 0.1, out, 210, 120, 0.065);
        if (s === 4 || s === 12) dNoise('m', t, 0.075, out, 'bandpass', 1700, 0.6, 0.05, 0.002);
        else if ((s & 3) === 2 && gateM(5)) dNoise('m', t, 0.022, out, 'highpass', 7000, 0, 0.014, 0.002);
        break;
      case 'grand':
        if ((s & 3) === 0) dDrum('m', t, 0.15, out, 120, 42, 0.055);
        if (s === 4 || s === 12 || (d.phase > 1 && (bar & 1) && s > 12)) dNoise('m', t, 0.065, out, 'bandpass', 2100, 0.6, 0.045, 0.002);
        else if ((e || d.phase > 1) && gateM(5)) dNoise('m', t, e ? 0.02 : 0.011, out, 'highpass', 8000, 0, 0.01, 0.002);  // 16th hats in the last phase
        if (s === 0 || (s === 14 && (bar & 1))) dDrum('m', t, 0.1, out, mtof(chord.bass + 12) * 1.15, mtof(chord.bass + 12), 0.3);
        if (s === 0 && (bar & 7) === 0) dNoise('m', t, 0.05, out, 'highpass', 4500, 0, 0.45, 0.004);
        break;
      default: break;
    }
  }
}

function tickDeck(d, now) {
  // Street geometry can block a frame. Cover short stalls on the audio clock
  // and resume from the next unsent step instead of firing overdue events together.
  const streaming = G.sys.real && G.mode === 'play';
  const ahead = streaming ? 0.32 : LOOKAHEAD;
  if (d.nextT < now + (streaming ? 0.012 : -0.3)) d.nextT = now + (streaming ? 0.025 : 0.06);
  let guard = 0;
  while (d.nextT < now + ahead && guard++ < 16) {
    scheduleStep(d, d.nextT);
    d.nextT += d.stepDur;
    if (++d.step >= 16) { d.step = 0; d.bar++; }
  }
}

/** Short original fanfare from MUSIC_CUES.victory. full = boss version, otherwise the brief quest version. */
function sting(full) {
  if (!running() || ac.currentTime < stingUntil - 0.3) return;   // one fanfare at a time
  const cue = MUSIC_CUES.victory || DEFAULT_THEME;
  const root = cue.root || 62, sc = SCALES[cue.scale] || SCALES.major, beat = 60 / (cue.bpm || 110);
  const t0 = ac.currentTime + 0.06, lead = cue.lead || 'bell';
  const note = (deg) => root + 12 + scaleSemi(sc, deg);
  const out = ac.createGain(), send = mkGain(0.55);
  out.connect(musicIn); out.connect(send); send.connect(musicWetIn);
  const ok = () => total() < HARD_MAX - 1;
  const chord = (t, deg, dur, vel) => { for (let k = 0; k < 3; k++) if (ok()) iPad('m', t + k * 0.012, root + scaleSemi(sc, deg + 2 * k), dur, vel, out, PADS.warm, 2200); };
  let len;
  if (full) {
    for (let i = 0; i < 3; i++) if (ok()) leadNote('m', lead, t0 + i * beat / 3, note(i * 2), 0.3, 0.13, out);     // pickup: 1 3 5
    if (ok()) leadNote('m', lead, t0 + beat, note(7), beat, 0.15, out);
    if (ok()) dDrum('m', t0 + beat, 0.14, out, mtof(root - 12) * 1.2, mtof(root - 12), 0.3);
    chord(t0 + beat, 3, beat * 0.9, 0.06);                                                                         // IV
    if (ok()) leadNote('m', lead, t0 + beat * 2, note(8), beat, 0.14, out);
    chord(t0 + beat * 2, 4, beat * 0.9, 0.06);                                                                     // V
    if (ok()) dNoise('m', t0 + beat * 2.5, 0.05, out, 'highpass', 5000, 0, 0.12, beat * 0.5);                      // cymbal swell
    chord(t0 + beat * 3, 0, beat * 3, 0.075);                                                                      // I
    if (ok()) dDrum('m', t0 + beat * 3, 0.17, out, mtof(root - 12) * 1.2, mtof(root - 12), 0.4);
    const top = [7, 9, 11, 14];
    for (let i = 0; i < top.length; i++) if (ok()) iBell('m', t0 + beat * 3 + i * 0.075, note(top[i]), 1.5, 0.13 - i * 0.012, out, 0.55);
    len = beat * 6.2;
  } else {
    const run = [0, 2, 4, 7];
    for (let i = 0; i < run.length; i++) if (ok()) leadNote('m', lead, t0 + i * beat / 4, note(run[i]), 0.3, 0.12, out);
    chord(t0 + beat, 0, beat * 2.4, 0.065);
    const top = [7, 9, 11];
    for (let i = 0; i < top.length; i++) if (ok()) iBell('m', t0 + beat + i * 0.08, note(top[i]), 1.3, 0.12 - i * 0.012, out, 0.5);
    len = beat * 4;
  }
  stingUntil = Math.max(stingUntil, t0 + len);
  dying.push({ bus: out, send, killT: t0 + len + 6, sting: true });   // reuse the deck reaper to release the sting bus
}

function updateMusic(adt, now) {
  // reap finished tails
  for (let i = dying.length - 1; i >= 0; i--) {
    if (now < dying[i].killT) continue;
    try { dying[i].bus.disconnect(); dying[i].send.disconnect(); } catch (e) { /* gone */ }
    dying.splice(i, 1);
  }
  // menu = muffled, death / sting / dialogue = ducked
  const lp = G.mode === 'menu' ? 950 : 18000;
  if (lp !== lpNow) { lpNow = lp; musicLP.frequency.setTargetAtTime(lp, now, 0.12); }
  const duck = (G.mode === 'dead' ? 0.35 : G.mode === 'dialogue' ? 0.78 : 1) * (now < stingUntil ? 0.35 : 1);
  if (duck !== duckNow) { duckNow = duck; const tc = duck < 1 ? 0.1 : 0.6; musicDuckA.gain.setTargetAtTime(duck, now, tc); musicDuckB.gain.setTargetAtTime(duck, now, tc); }

  if (still || !(G.settings?.master > 0 && G.settings.music > 0)) { song(ac, musicIn, false, now); return; }
  computeWant();
  // Only battle and victory cues may start a score deck.
  const recorded = song(ac, musicIn, want.song, now);
  const allowScore = want.combat || want.song === 'boss' || want.cue === 'victory';
  if (recorded || !allowScore) want.cue = 'silence';
  if (want.cue === 'silence') { if (deck) { retireDeck(deck, false); deck = null; } return; }
  const d = deck;
  if (d && d.cue === want.cue && d.combat === want.combat && d.night === want.night && d.phase === want.phase) wantT = 0;
  else {
    wantT += adt;
    // state changes must hold for a moment (biome borders flicker); combat and boss changes react faster
    const need = !d ? 0.05 : d.combat !== want.combat || d.phase !== want.phase || isSpecial(want.cue) || isSpecial(d.cue) ? 0.3 : 1.1;
    if (wantT >= need && now >= musicHoldT) { switchDeck(want.cue, want.combat, want.night, want.phase); wantT = 0; }
  }
  if (deck) tickDeck(deck, now);
}

// -----------------------------------------------------------------------------
// 6. AMBIENCE
// -----------------------------------------------------------------------------
// wind level / centre / Q, gust depth, rumble level + cutoff, event set.
const AMB = {
  birdsong: { wind: 0.1,  wf: 420, wq: 0.6, gust: 0.4, rum: 0,    rf: 150, ev: 'birds' },
  wind:     { wind: 0.34, wf: 520, wq: 0.9, gust: 0.7, rum: 0.05, rf: 160, ev: 'farbirds' },
  frogs:    { wind: 0.06, wf: 300, wq: 0.5, gust: 0.3, rum: 0.07, rf: 220, ev: 'frogs' },
  embers:   { wind: 0.1,  wf: 260, wq: 0.7, gust: 0.4, rum: 0.24, rf: 220, ev: 'crackle' },
  coldwind: { wind: 0.75, wf: 950, wq: 3.5, gust: 0.8, rum: 0.07, rf: 150, ev: 'ice' },
  hollow:   { wind: 0.3,  wf: 700, wq: 5,   gust: 0.5, rum: 0.1,  rf: 140, ev: 'chimes', drone: 0.03 },
};
const amb = { t: 0, tick: 0, evT: 2.5, wxT: 8, lastThunder: -99, drone: null, droneG: null, droneOffT: -1 };

function ambGroup(vol, pan) { gOpen('a', ambIn, vol, pan); return ac.currentTime + 0.02; }
function birdCall() {
  if (!gateA()) return;
  const t = ambGroup(rnd.range(0.3, 1), rnd.range(-0.7, 0.7)), kind = rnd.int(0, 3), base = rnd.range(2300, 3800);
  if (kind === 0) { T(t, 'sine', base, base * 1.25, 0.09, 0.08, 0.01); T(t + 0.13, 'sine', base * 0.9, base * 0.82, 0.14, 0.07, 0.01); }
  else if (kind === 1) { const n = rnd.int(4, 8); for (let i = 0; i < n; i++) T(t + i * 0.065, 'sine', base * 1.3 * (1 - i * 0.03), base * (1 - i * 0.03), 0.04, 0.07, 0.006); }
  else if (kind === 2) { T(t, 'sine', base, base * 1.4, 0.08, 0.07, 0.01); T(t + 0.1, 'sine', base * 1.4, base * 1.1, 0.08, 0.07, 0.01); T(t + 0.2, 'sine', base * 1.1, base * 1.5, 0.1, 0.07, 0.01); }
  else { T(t, 'sine', base * 0.45, base * 0.45, 0.16, 0.08, 0.02); T(t + 0.24, 'sine', base * 0.36, base * 0.36, 0.22, 0.07, 0.02); }
  gClose();
}
function cricket() {
  if (!gateA()) return;
  const t = ambGroup(rnd.range(0.3, 0.8), rnd.range(-0.8, 0.8)), f = rnd.range(4000, 4700), n = rnd.int(2, 4);
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) T(t + i * 0.11 + j * 0.022, 'sine', f, f, 0.016, 0.05, 0.003);
  gClose();
}
function owl() {
  if (!gateA()) return;
  const t = ambGroup(0.6, rnd.range(-0.6, 0.6)), f = rnd.range(330, 390);
  H(t, 'sine', f, f * 0.97, 0.22, 0.07, 0.05, 0.12); H(t + 0.42, 'sine', f * 0.94, f * 0.88, 0.4, 0.07, 0.06, 0.2);
  gClose();
}
function farCry() {
  if (!gateA()) return;
  const t = ambGroup(0.5, rnd.range(-0.6, 0.6)), f = rnd.range(1500, 1900);
  T(t, 'sine', f, f * 0.72, 0.5, 0.06, 0.06);
  gClose();
}
function frog() {
  if (!gateA()) return;
  const t = ambGroup(rnd.range(0.35, 1), rnd.range(-0.8, 0.8));
  if (rnd() < 0.25) { T(t, 'sine', 320, 900, 0.07, 0.1, 0.004); }                       // a bubble rising through fen-water
  else {
    const f = rnd.range(75, 120), n = rnd.int(2, 5), gap = rnd.range(0.07, 0.1);
    for (let i = 0; i < n; i++) { T(t + i * gap, 'sawtooth', f, f * 0.9, 0.05, 0.05, 0.006); N(t + i * gap, 'bandpass', rnd.range(700, 1100), 600, 4, 0.05, 0.1, 0.006); }
  }
  gClose();
}
function crackle() {
  if (!gateA()) return;
  const t = ambGroup(rnd.range(0.4, 1), rnd.range(-0.7, 0.7)), n = rnd.int(2, 5);
  for (let i = 0; i < n; i++) N(t + rnd() * 0.25, 'highpass', rnd.range(2500, 5000), 3000, 0.5, 0.012, 0.12, 0.001);
  if (rnd() < 0.15) N(t, 'lowpass', 300, 120, 1, 0.5, 0.12, 0.2);
  gClose();
}
function hollowChime() {
  if (!gateA()) return;
  const t = ambGroup(rnd.range(0.4, 0.9), rnd.range(-0.7, 0.7));
  const sc = SCALES.wholeTone || SCALES.major, f = mtof(82 + scaleSemi(sc, rnd.int(0, sc.length + 2)));
  T(t, 'sine', f, f, 1.6, 0.05, 0.03); T(t, 'sine', f * 2.004, f * 2.004, 0.7, 0.015, 0.03);
  gClose();
}
function iceTinkle() {
  if (!gateA()) return;
  const t = ambGroup(rnd.range(0.3, 0.7), rnd.range(-0.7, 0.7)), n = rnd.int(2, 4);
  for (let i = 0; i < n; i++) { const f = rnd.range(3200, 5600); T(t + i * rnd.range(0.05, 0.12), 'sine', f, f, 0.2, 0.03, 0.002); }
  gClose();
}
function distantThunder() {
  if (!gateA()) return;
  const t = ambGroup(rnd.range(0.4, 0.8), rnd.range(-0.5, 0.5));
  N(t, 'lowpass', 500, 70, 0.5, 2.6, 0.5, 0.3); T(t, 'sine', 62, 38, 2.0, 0.25, 0.3);
  gClose();
}
/** Fire one ambience event; returns seconds until the next one. */
function ambEvent(kind) {
  const phase = G.time.phase, night = phase === 'night', raining = ((G.env.mix && G.env.mix.rain) || 0) > 0.3;
  switch (kind) {
    case 'birds':
      if (night) { cricket(); return rnd.range(0.5, 1.6); }
      if (raining) return 3;
      birdCall(); return phase === 'dawn' ? rnd.range(0.5, 2.2) : rnd.range(1.2, 5);
    case 'farbirds':
      if (night) { if (rnd() < 0.3) owl(); else cricket(); return rnd.range(1.2, 4); }
      if (!raining) { if (rnd() < 0.5) farCry(); else birdCall(); }
      return rnd.range(6, 15);
    case 'frogs':
      frog(); if (night && rnd() < 0.5) cricket();
      return night ? rnd.range(0.5, 1.8) : rnd.range(1.2, 4);
    case 'crackle': crackle(); return rnd.range(0.25, 1.3);
    case 'chimes': hollowChime(); return rnd.range(3.5, 9);
    case 'ice': iceTinkle(); return rnd.range(7, 18);
    default: return 4;
  }
}

function setDrone(level, now) {
  if (level > 0 && !amb.drone) {
    // two slowly beating sines an octave apart: the Hollow humming to itself
    const g = mkGain(0), o1 = ac.createOscillator(), o2 = ac.createOscillator(), g2 = mkGain(0.5);
    o1.frequency.value = mtof(46); o2.frequency.value = mtof(58) * 1.004;
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(ambIn);
    o1.start(); o2.start();
    amb.drone = [o1, o2]; amb.droneG = g; _slot[10] = -1;
  }
  if (!amb.drone) return;
  glideTo(10, amb.droneG.gain, level, 1.2);
  if (level <= 0) {
    if (amb.droneOffT < 0) amb.droneOffT = now + 6;
    else if (now > amb.droneOffT) {
      try { amb.drone[0].stop(); amb.drone[1].stop(); amb.droneG.disconnect(); } catch (e) { /* gone */ }
      amb.drone = null; amb.droneG = null; amb.droneOffT = -1;
    }
  } else amb.droneOffT = -1;
}

const CALM = { wind: 0.7, rain: 0, storm: 0, snow: 0, ash: 0, mist: 0 };
function updateAmbience(adt, now) {
  amb.t += adt; amb.tick -= adt;
  const env = G.env, p = G.player, mode = G.mode;
  const title = mode === 'title' || mode === 'boot';
  const A = AMB[BIOMES[env.biome] && BIOMES[env.biome].ambience] || AMB.birdsong;
  if (amb.tick <= 0) {
    amb.tick = 0.2;
    const m = env.mix || CALM;                                  // amounts, so the sound comes and goes with the picture
    const gust = 0.5 + 0.5 * Math.sin(amb.t * 0.31) * Math.sin(amb.t * 0.113 + 1.7);
    // The storm mix also contains rain. Trim the combined wash by 11 dB
    // in heavy rain and keep drizzle quieter without touching thunder.
    const intensity = clamp01(G.sys.real?.climate?.rainScale ?? 1);
    const rain = (m.rain * 0.137 + m.storm * 0.043) * 0.14 * (1 + intensity);
    let wind = A.wind * (1 - A.gust + A.gust * 2 * gust), wf = A.wf * (0.8 + 0.5 * gust), rum = A.rum + 0.08 * Math.max(m.storm, m.ash);
    const blow = clamp01((m.wind - 0.7) / 1); wind += blow * blow * (0.15 + 0.15 * gust) + 0.1 * m.snow + 0.05 * m.ash; wf *= 1 - 0.3 * m.snow; wind *= 1 - 0.4 * m.mist;
    wind += clamp01((p.pos.y - 60) / 140) * 0.15;               // it blows harder up high
    if (env.inVillage) wind *= 0.7;
    const k = title ? 0.5 : 1;
    glideTo(4, windG.gain, wind * k, 0.5); glideTo(5, windBP.frequency, wf, 0.5); glideTo(6, windBP.Q, A.wq, 1);
    glideTo(7, rainG.gain, rain * k, 1.2); glideTo(8, rumG.gain, rum * k, 0.8); glideTo(9, rumLP.frequency, A.rf, 1);
    // Windkite rush / long falls
    const st = p.state, playing = mode === 'play';
    const rush = !playing ? 0 : st === 'glide' ? 0.3 : (st === 'air' || st === 'plunge') && p.vel.y < -16 ? 0.18 : 0;
    glideTo(11, glideG.gain, rush, 0.15); glideTo(12, glideBP.frequency, 520 + clamp(p.speed || 0, 0, 20) * 45, 0.2);
    glideTo(13, ambLP.frequency, env.indoors ? 700 : 16000, 0.3);
    const fw = title ? 0 : clamp01(env.falls || 0); glideTo(14, fallG.gain, fw * 0.5, 0.35); glideTo(15, fallLP.frequency, 700 + fw * 1900, 0.4);
    setDrone(A.drone && !title ? A.drone : 0, now);
  }
  amb.evT -= adt;
  if (amb.evT <= 0) amb.evT = env.indoors ? 2 : ambEvent(A.ev) * (title ? 1.6 : 1);
  amb.wxT -= adt;
  if (amb.wxT <= 0) {
    const m = env.mix || CALM;
    if (m.storm > 0.5) { if (now - amb.lastThunder > 7) distantThunder(); amb.wxT = rnd.range(9, 22); }
    else if (m.ash > 0.5) { crackle(); amb.wxT = rnd.range(0.8, 2.5); }
    else amb.wxT = 3;
  }
}

// -----------------------------------------------------------------------------
// 7. SFX RECIPES
// -----------------------------------------------------------------------------
const C6 = 1046.5, D5 = 587.33;
const PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

/** A flourish in an element's own voice. size ~0.4 (tint) .. 1.6 (ultimate). */
function elBurst(t, el, size) {
  const v = Math.min(1.3, size);
  switch (el) {
    case 'ember': N(t, 'lowpass', 1800, 300, 0.8, 0.3 * size, 0.3 * v); N(t, 'highpass', 3000, 3000, 0, 0.18, 0.07 * v); T(t, 'sine', 160, 60, 0.22 * size, 0.18 * v); break;
    case 'rime':  T(t, 'sine', 2200, 3300, 0.2, 0.1 * v); FM(t, 2400, 2.76, 2, 0.35 * size, 0.12 * v); N(t, 'highpass', 6000, 6000, 0, 0.1, 0.07 * v); break;
    case 'volt':  T(t, 'sawtooth', 1800, 200, 0.08, 0.1 * v); T(t + 0.05, 'sawtooth', 220, 110, 0.16 * size, 0.08 * v); N(t, 'bandpass', 3500, 3500, 4, 0.14 * size, 0.11 * v); break;
    case 'bloom': T(t, 'triangle', 330, 660, 0.2 * size, 0.12 * v, 0.02); N(t, 'bandpass', 900, 2200, 1, 0.24 * size, 0.1 * v, 0.04); T(t + 0.06, 'triangle', 494, 988, 0.12, 0.06 * v); break;
    case 'tide':  N(t, 'bandpass', 1200, 400, 0.7, 0.38 * size, 0.24 * v, 0.02); T(t, 'sine', 500, 200, 0.2, 0.12 * v); T(t + 0.05, 'sine', 900, 1400, 0.06, 0.06 * v); break;
    case 'lumen': FM(t, 1318, 2, 1.2, 0.55 * size, 0.15 * v); T(t, 'sine', 2637, 3951, 0.28, 0.05 * v, 0.02); T(t + 0.04, 'sine', 1976, 1976, 0.45 * size, 0.045 * v, 0.02); break;
    default:      N(t, 'bandpass', 1500, 600, 1, 0.12 * size, 0.2 * v); T(t, 'sine', 200, 90, 0.1, 0.15 * v);
  }
}
function thud(t, v) { N(t, 'bandpass', 1100, 500, 1, 0.07, 0.3 * v); T(t, 'sine', 190, 90, 0.07, 0.25 * v); }
function sparkle(t, n, v) {
  for (let i = 0; i < n; i++) { const f = C6 * 2 * semi(PENT[rnd.int(0, 6)]); T(t + i * 0.045, 'sine', f, f, 0.2, v, 0.003); }
}
function arpFM(t, base, semis, gap, dur, vol) {
  for (let i = 0; i < semis.length; i++) FM(t + i * gap, base * semi(semis[i]), 3.5, 1.1, dur + i * 0.05, vol);
}
// reaction -> [timbre, pitch offset in semitones, optional second timbre]
const RX = {
  thawburst: ['steam', 0], flashfire: ['blast', 0, 'zap'], wildfire: ['blast', 5], scald: ['steam', -4],
  sunflare: ['chime', 7, 'blast'], shatterarc: ['shatter', 0, 'zap'], frostbriar: ['shatter', -5, 'grow'],
  glaciate: ['shatter', 5], prism: ['chime', 12], sporestorm: ['zap', 4, 'grow'], conduct: ['zap', 0],
  starpulse: ['chime', 0, 'zap'], overgrowth: ['grow', 0], radiantbloom: ['grow', 7, 'chime'], mirrormist: ['steam', 8, 'chime'],
};
function rxTimbre(t, kind, p, v) {
  switch (kind) {
    case 'blast':   N(t, 'lowpass', 2500 * p, 200, 0.7, 0.5, 0.45 * v); T(t, 'sine', 150 * p, 40, 0.45, 0.4 * v); N(t, 'highpass', 2000, 2000, 0, 0.25, 0.1 * v); break;
    case 'steam':   N(t, 'bandpass', 2000 * p, 6000 * p, 0.8, 0.5, 0.3 * v, 0.03); T(t, 'sine', 500 * p, 1200 * p, 0.2, 0.06 * v, 0.02); break;
    case 'shatter': for (let i = 0; i < 5; i++) { const f = rnd.range(2500, 5000) * p; T(t + rnd() * 0.12, 'sine', f, f, 0.12, 0.09 * v, 0.002); }
                    N(t, 'highpass', 5000, 5000, 0, 0.15, 0.2 * v); T(t, 'sine', 300 * p, 120, 0.1, 0.15 * v); break;
    case 'zap':     T(t, 'sawtooth', 2000 * p, 150 * p, 0.07, 0.12 * v); T(t + 0.07, 'sawtooth', 2400 * p, 200 * p, 0.06, 0.1 * v); T(t + 0.16, 'sawtooth', 1700 * p, 130 * p, 0.08, 0.1 * v);
                    N(t, 'bandpass', 4000, 4000, 5, 0.25, 0.1 * v); break;
    case 'chime':   arpFM(t, C6 * p, [0, 4, 7, 12], 0.05, 0.6, 0.15 * v); break;
    case 'grow':    T(t, 'triangle', 220 * p, 660 * p, 0.35, 0.16 * v, 0.08); for (let i = 0; i < 4; i++) T(t + 0.05 + i * 0.06, 'sine', (500 + i * 150) * p, (900 + i * 200) * p, 0.05, 0.07 * v);
                    N(t, 'bandpass', 1200, 2600, 1, 0.3, 0.08 * v, 0.05); break;
    default: break;
  }
}

const SFX = {};
/** Register a recipe. vol = group level, gap = min seconds between plays, flags: 'w' wet (reverb), 'p' priority. */
function def(name, vol, gap, flags, fn) { SFX[name] = { fn, vol, gap, wet: flags.indexOf('w') >= 0, prio: flags.indexOf('p') >= 0, last: -9 }; }

// ---- UI ----
// A soft glass tap with a higher, longer answer. Uses the game's effects mix.
def('journal:recorded', 0.82, 0.08, 'w', t => {
  FM(t, 659.26, 2.01, 0.52, 0.33, 0.15);
  FM(t + 0.105, 987.77, 2.01, 0.38, 0.52, 0.14);
  T(t + 0.112, 'sine', 1975.5, 1975.5, 0.24, 0.026, 0.012);
});
// A brief original glass-and-bell flourish, once per newly saved species.
def('journal:discovery', 1.48, .08, 'wp', t => {
  // Briefly lower surf and wind behind the bells, keeping the user's mix.
  ambDuck.gain.cancelScheduledValues(t);
  ambDuck.gain.setTargetAtTime(.24,t,.025);
  ambDuck.gain.setTargetAtTime(1,t+.84,.22);
  // Leave room for the audio graph to fade in on a first touch.
  const start=Math.max(t+.045,.14);
  FM(start,523.25,2.04,.61,.38,.155);
  FM(start+.118,783.99,2.02,.42,.42,.15);
  FM(start+.255,1174.66,2.01,.32,.45,.14);
  FM(start+.445,1318.51,2.005,.25,1.06,.17);
  T(start+.45,'sine',659.25,659.25,.76,.09,.022);
});
def('ui:click', 0.8, 0.03, '', (t) => { T(t, 'sine', 880, 1320, 0.05, 0.25); T(t, 'triangle', 1760, 1760, 0.03, 0.07); });
def('ui:hover', 0.6, 0.04, '', (t) => { T(t, 'sine', 1400, 1500, 0.03, 0.08); });
def('ui:error', 0.8, 0.15, '', (t) => { T(t, 'triangle', 220, 180, 0.12, 0.22); T(t + 0.1, 'triangle', 165, 150, 0.16, 0.22); N(t, 'bandpass', 500, 300, 2, 0.1, 0.08); });
def('ui:open', 0.8, 0.08, '', (t) => { T(t, 'sine', 520, 780, 0.09, 0.14); T(t + 0.06, 'sine', 780, 1040, 0.11, 0.12); N(t, 'bandpass', 2000, 4200, 1, 0.12, 0.05, 0.03); });
def('ui:close', 0.8, 0.08, '', (t) => { T(t, 'sine', 1040, 780, 0.08, 0.12); T(t + 0.05, 'sine', 780, 520, 0.1, 0.12); N(t, 'bandpass', 4200, 2000, 1, 0.1, 0.04, 0.02); });
def('toast', 0.5, 0.25, '', (t) => { T(t, 'sine', C6, C6, 0.08, 0.1); T(t + 0.07, 'sine', 1318, 1318, 0.12, 0.09); });
def('toast:warn', 0.7, 0.3, '', (t) => { T(t, 'triangle', 392, 392, 0.09, 0.16); T(t + 0.11, 'triangle', 330, 311, 0.16, 0.16); });
def('coin', 0.8, 0.05, '', (t) => { FM(t, 1760, 2.5, 1.2, 0.12, 0.2); FM(t + 0.06, 2637, 2.5, 1, 0.3, 0.18); });
def('sparkle', 0.9, 0.08, 'w', (t) => { sparkle(t, 5, 0.1); });
// Passenger arrival signal through the normal effects mix and mute controls.
def('transitArrival', 1, .8, 'w', (t) => {
  FM(t, 784, 2, .55, .48, .15);
  FM(t+.24, 587.33, 2, .42, .78, .14);
});
def('chime', 0.9, 0.08, 'w', (t) => { FM(t, C6, 3.5, 1.5, 0.9, 0.22); FM(t + 0.12, 1568, 3.5, 1.2, 1.1, 0.16); });

// Dondolo counts in with three short wooden taps. The fourth beat lands with the attack.
def('clock:tap', 0.95, 0.08, 'p', (t) => {
  T(t, 'sine', 265, 141, 0.16, 0.48);
  N(t, 'bandpass', 1800, 680, 2, 0.045, 0.14);
  FM(t, 570, 2.7, 0.8, 0.18, 0.1);
});
def('clock:slam', 0.9, 0.15, 'wp', (t) => {
  T(t, 'sine', 180, 60, 0.42, 0.55);
  N(t, 'bandpass', 1100, 340, 1, 0.13, 0.2);
  FM(t, 370, 2.4, 1.6, 0.7, 0.16);
});

// ---- traversal ----
def('step', 0.55, 0.07, '', (t, surface, sprint) => {
  PITCH *= 0.92 + rnd() * 0.16;
  const v = sprint ? 1.25 : 1;
  switch (surface) {
    case 'stone': N(t, 'bandpass', 1700, 1100, 1.5, 0.045, 0.25 * v); T(t, 'sine', 140, 90, 0.04, 0.12 * v); break;
    case 'wood':  T(t, 'triangle', 210, 140, 0.06, 0.3 * v); N(t, 'bandpass', 800, 800, 2, 0.03, 0.15 * v); break;
    case 'sand':  N(t, 'bandpass', 1200, 700, 0.5, 0.1, 0.2 * v, 0.012); break;
    case 'snow':  N(t, 'bandpass', 900, 1500, 1.2, 0.11, 0.24 * v, 0.01); N(t, 'highpass', 4000, 4000, 0, 0.05, 0.05 * v); break;
    case 'mud':   N(t, 'lowpass', 500, 250, 2, 0.1, 0.28 * v); T(t, 'sine', 180, 90, 0.08, 0.12 * v); break;
    case 'water': N(t, 'bandpass', 1400, 700, 0.8, 0.14, 0.22 * v, 0.01); T(t + 0.02, 'sine', 500, 900, 0.05, 0.06 * v); break;
    default:      N(t, 'lowpass', 900, 500, 0.7, 0.07, 0.26 * v); N(t, 'highpass', 2500, 2500, 0, 0.04, 0.05 * v);       // grass
  }
});
def('jump', 0.7, 0.08, '', (t) => { T(t, 'sine', 260, 520, 0.12, 0.14, 0.01); N(t, 'bandpass', 1500, 3000, 1, 0.1, 0.08, 0.02); });
def('land', 0.8, 0.08, '', (t, hard) => {
  N(t, 'lowpass', 500, 200, 0.7, 0.12, 0.3); T(t, 'sine', 120, 60, 0.1, 0.25);
  if (hard) { N(t, 'bandpass', 900, 400, 0.8, 0.22, 0.25); T(t, 'sine', 90, 40, 0.25, 0.3); }
});
def('dash', 0.8, 0.1, '', (t) => { N(t, 'bandpass', 800, 4200, 1.2, 0.2, 0.3, 0.02); T(t, 'sine', 700, 1500, 0.12, 0.06, 0.01); });
def('splash', 0.9, 0.12, '', (t) => { N(t, 'bandpass', 1800, 600, 0.7, 0.45, 0.35, 0.01); N(t, 'highpass', 3500, 3500, 0, 0.3, 0.1); T(t, 'sine', 300, 120, 0.15, 0.2); });
def('glide:open', 0.8, 0.2, '', (t) => { N(t, 'bandpass', 500, 1600, 1, 0.3, 0.25, 0.05); N(t + 0.08, 'bandpass', 900, 600, 2, 0.08, 0.15); T(t, 'triangle', 330, 494, 0.15, 0.07, 0.02); });
def('glide:close', 0.6, 0.2, '', (t) => { N(t, 'bandpass', 1400, 500, 1, 0.16, 0.2, 0.01); });
def('climb', 0.6, 0.12, '', (t) => { PITCH *= 0.9 + rnd() * 0.2; N(t, 'bandpass', 1300, 900, 2, 0.06, 0.16); T(t, 'sine', 160, 110, 0.04, 0.07); });
def('climb:grab', 0.7, 0.2, '', (t) => { N(t, 'bandpass', 1000, 700, 1.5, 0.09, 0.24); T(t, 'sine', 180, 100, 0.06, 0.14); });
def('swim', 0.7, 0.2, '', (t) => { PITCH *= 0.9 + rnd() * 0.2; N(t, 'bandpass', 1000, 500, 0.8, 0.3, 0.18, 0.06); T(t + 0.05, 'sine', 400, 700, 0.08, 0.04); });
def('tread', 0.5, 0.4, '', (t) => { N(t, 'bandpass', 800, 450, 0.8, 0.35, 0.1, 0.1); });
def('switch', 0.8, 0.1, '', (t, idx) => { N(t, 'bandpass', 600, 2400, 1, 0.18, 0.2, 0.02); FM(t + 0.04, [523, 659, 784, 988][idx & 3], 2, 1.5, 0.35, 0.18); });
def('stamina:empty', 0.8, 0.5, '', (t) => { T(t, 'sine', 300, 140, 0.3, 0.2, 0.01); N(t, 'lowpass', 600, 300, 0.7, 0.25, 0.12, 0.02); });
def('stamina:low', 0.6, 1.5, '', (t) => { T(t, 'triangle', 420, 420, 0.07, 0.12); T(t + 0.12, 'triangle', 420, 400, 0.07, 0.1); });

// ---- hero actions ----
def('swing', 0.8, 0.04, '', (t, wtype, heavy, el) => {
  PITCH *= 0.94 + rnd() * 0.14;
  switch (wtype) {
    case 'bow':
      T(t, 'triangle', 520, 180, 0.09, 0.2); N(t, 'bandpass', 2500, 6000, 2, 0.14, 0.14, 0.01);
      if (heavy) T(t, 'sine', 900, 1800, 0.18, 0.07, 0.02);
      break;
    case 'focus':
      T(t, 'sine', 700, 1500, 0.12, 0.14); T(t + 0.03, 'triangle', 1400, 2100, 0.08, 0.06); N(t, 'bandpass', 3000, 6000, 3, 0.1, 0.06);
      if (heavy) T(t, 'sine', 300, 900, 0.22, 0.1, 0.03);
      break;
    case 'spear':       // a short breath of air along the shaft
      N(t, 'bandpass', heavy ? 900 : 1800, heavy ? 4200 : 5200, 2.2, heavy ? 0.2 : 0.09, heavy ? 0.32 : 0.24, 0.008); T(t, 'triangle', heavy ? 260 : 420, 150, 0.07, 0.07);
      break;
    case 'glaive':
      N(t, 'bandpass', heavy ? 500 : 700, heavy ? 2200 : 2600, 1.1, heavy ? 0.3 : 0.2, 0.3, 0.03); N(t, 'lowpass', 400, 250, 0.7, 0.15, 0.12);
      if (heavy) T(t, 'sine', 170, 70, 0.2, 0.14);
      break;
    default: // sword
      N(t, 'bandpass', heavy ? 700 : 1500, heavy ? 3500 : 5000, 1.6, heavy ? 0.22 : 0.12, heavy ? 0.34 : 0.26, 0.012); T(t, 'triangle', 900, 300, 0.06, 0.035);
      if (heavy) T(t, 'sine', 180, 70, 0.18, 0.12);
  }
  if (el && el !== 'none') elBurst(t + 0.02, el, heavy ? 0.6 : 0.4);
});
def('plunge', 0.9, 0.1, 'p', (t, el) => { T(t, 'sine', 140, 40, 0.35, 0.4); N(t, 'lowpass', 900, 200, 0.7, 0.3, 0.3); if (el && el !== 'none') elBurst(t, el, 0.8); });
def('cast:hit', 0.85, 0.05, 'p', (t, el, size) => { size = size || 1; elBurst(t, el, size); if (size > 1.2) T(t, 'sine', 90, 35, 0.6, 0.35); });
def('cast:skill', 0.75, 0.1, 'p', (t, el) => { N(t, 'bandpass', 400, 3000, 1, 0.22, 0.16, 0, true); elBurst(t + 0.02, el, 0.5); });
def('cast:ult', 0.9, 0.3, 'pw', (t, el, dur) => {
  dur = clamp(dur || 0.7, 0.35, 1.2);
  SW(t, 'triangle', 110, 880, dur, 0.16); SW(t, 'sine', 220, 1760, dur, 0.07); N(t, 'bandpass', 300, 5000, 1, dur, 0.16, 0, true);
  FM(t, C6, 2, 1, 0.5, 0.1); elBurst(t + 0.03, el, 0.5);
});
def('cast:charged', 0.7, 0.1, '', (t) => { SW(t, 'triangle', 220, 660, 0.26, 0.1); N(t, 'bandpass', 600, 2500, 1, 0.26, 0.08, 0, true); });
def('denied', 0.7, 0.25, '', (t) => { T(t, 'triangle', 200, 170, 0.07, 0.16); T(t + 0.08, 'triangle', 170, 150, 0.09, 0.14); });

// ---- hits ----
def('hit', 0.85, 0.035, '', (t, el, bits) => {
  const soft = bits & 4 ? 0.6 : 1;
  PITCH *= 0.93 + rnd() * 0.14;
  switch (el) {
    case 'ember': thud(t, 0.8 * soft); N(t, 'highpass', 2500, 2500, 0, 0.1, 0.1 * soft); T(t, 'triangle', 300, 150, 0.08, 0.1 * soft); break;
    case 'rime':  thud(t, 0.5 * soft); T(t, 'sine', 2600, 1900, 0.08, 0.1 * soft); N(t, 'bandpass', 5000, 5000, 3, 0.05, 0.12 * soft); break;
    case 'volt':  thud(t, 0.5 * soft); T(t, 'sawtooth', 1500, 300, 0.06, 0.1 * soft); N(t, 'bandpass', 3800, 3800, 5, 0.07, 0.12 * soft); break;
    case 'bloom': thud(t, 0.6 * soft); T(t, 'triangle', 440, 220, 0.08, 0.16 * soft); N(t, 'bandpass', 1800, 1800, 1, 0.06, 0.08 * soft); break;
    case 'tide':  thud(t, 0.5 * soft); N(t, 'bandpass', 900, 400, 0.8, 0.12, 0.2 * soft); T(t, 'sine', 600, 250, 0.08, 0.12 * soft); break;
    case 'lumen': thud(t, 0.6 * soft); FM(t, 1760, 2, 1, 0.2, 0.12 * soft); break;
    default:      thud(t, soft);
  }
  if (bits & 1) { FM(t, 2793, 3.1, 1.5, 0.25, 0.16); T(t, 'sine', 3520, 5274, 0.12, 0.05); }                 // crit: bright ting
  if (bits & 2) { T(t, 'sine', 110, 38, 0.3, 0.35); N(t, 'lowpass', 700, 150, 0.7, 0.22, 0.22); }            // heavy: low boom
});
def('hit:dot', 0.5, 0.25, '', (t, el) => { const f = el === 'ember' ? 900 : el === 'volt' ? 1500 : 700; T(t, 'sine', f, f * 0.75, 0.03, 0.06); N(t, 'highpass', 3000, 3000, 0, 0.03, 0.04); });
def('hit:shield', 0.8, 0.05, '', (t) => { FM(t, 520, 1.41, 3, 0.12, 0.18); N(t, 'bandpass', 2500, 2500, 2, 0.04, 0.1); T(t, 'sine', 160, 90, 0.05, 0.1); });
def('hit:blocked', 0.7, 0.08, '', (t) => { T(t, 'triangle', 700, 600, 0.04, 0.1); N(t, 'bandpass', 3000, 3000, 4, 0.03, 0.06); });
def('hurt', 0.9, 0.08, 'p', (t, heavy, el) => {
  T(t, 'sine', 220, 110, 0.16, 0.3); N(t, 'lowpass', 1200, 300, 0.7, 0.12, 0.25); T(t, 'triangle', 330, 196, 0.12, 0.08);
  if (heavy) { T(t, 'sine', 100, 40, 0.3, 0.3); N(t, 'bandpass', 800, 300, 0.8, 0.2, 0.18); }
  if (el && el !== 'none') elBurst(t + 0.01, el, 0.4);
});
def('hurt:ward', 0.8, 0.08, '', (t) => { FM(t, 392, 2, 2, 0.35, 0.2); N(t, 'bandpass', 1500, 1500, 1, 0.05, 0.1); });
def('heal', 0.6, 0.7, 'w', (t) => { FM(t, 1318, 2, 1, 0.4, 0.09); T(t, 'sine', 880, 1760, 0.25, 0.04, 0.03); });
def('reaction', 0.9, 0.06, 'pw', (t, id) => {
  const r = RX[id] || RX.thawburst, p = semi(r[1]);
  rxTimbre(t, r[0], p, 1);
  if (r[2]) rxTimbre(t + 0.04, r[2], p, 0.55);
});
def('status', 0.7, 0.12, '', (t, id) => {
  switch (id) {
    case 'burn':    N(t, 'highpass', 2500, 4500, 0, 0.3, 0.12, 0.02); T(t, 'triangle', 400, 250, 0.12, 0.06); break;
    case 'frozen':  T(t, 'sine', 1800, 3600, 0.18, 0.12, 0.02); N(t + 0.15, 'bandpass', 5000, 5000, 6, 0.05, 0.15); FM(t + 0.15, 3000, 2.76, 2, 0.3, 0.1); break;
    case 'rooted': case 'snare': T(t, 'triangle', 180, 120, 0.3, 0.15, 0.03); N(t, 'bandpass', 700, 400, 3, 0.25, 0.12, 0.03); break;
    case 'stagger': T(t, 'sine', 700, 350, 0.25, 0.1); T(t, 'sine', 742, 371, 0.25, 0.1); break;
    case 'slow': case 'chill': T(t, 'sine', 900, 500, 0.3, 0.1, 0.02); N(t, 'bandpass', 4000, 4000, 2, 0.1, 0.05); break;
    case 'defDown': T(t, 'triangle', 500, 250, 0.18, 0.1); FM(t + 0.05, 2200, 2.76, 2, 0.12, 0.08); break;
    case 'atkDown': T(t, 'triangle', 400, 200, 0.22, 0.12); N(t, 'bandpass', 2500, 5000, 1, 0.2, 0.06, 0.03); break;
    case 'taunted': T(t, 'sine', 900, 1100, 0.06, 0.1); T(t + 0.09, 'sine', 1200, 1500, 0.08, 0.1); break;
    case 'jolt':    T(t, 'sawtooth', 1800, 200, 0.08, 0.1); N(t, 'bandpass', 3800, 3800, 5, 0.1, 0.1); break;
    case 'soaked':  T(t, 'sine', 400, 200, 0.12, 0.1); N(t, 'bandpass', 1100, 500, 0.8, 0.2, 0.12, 0.01); break;
    case 'dazzle':  T(t, 'sine', 2600, 2000, 0.2, 0.07); T(t + 0.05, 'sine', 3100, 2400, 0.2, 0.05); break;
    default:        T(t, 'sine', 600, 400, 0.15, 0.08);
  }
});
def('shield:break', 1, 0.1, 'pw', (t, el) => {
  N(t, 'highpass', 4000, 4000, 0, 0.4, 0.3);
  for (let i = 0; i < 7; i++) { const f = rnd.range(2200, 5200); T(t + rnd() * 0.18, 'sine', f, f * 0.9, 0.16, 0.08, 0.002); }
  T(t, 'sine', 200, 50, 0.5, 0.4); FM(t, 700, 1.41, 4, 0.5, 0.2);
  if (el) elBurst(t + 0.02, el, 0.7);
});
def('ward:gain', 0.8, 0.2, 'w', (t) => { FM(t, 659, 2, 1.5, 0.6, 0.18); FM(t + 0.08, 988, 2, 1.2, 0.8, 0.16); N(t, 'bandpass', 800, 3000, 1, 0.2, 0.08, 0, true); });
def('ward:lost', 0.7, 0.2, '', (t, broken) => {
  if (broken) { FM(t, 440, 1.41, 3, 0.3, 0.2); N(t, 'highpass', 3000, 3000, 0, 0.2, 0.15); }
  else T(t, 'sine', 660, 440, 0.3, 0.08, 0.02);
});

// ---- party state ----
def('hero:down', 1, 0.3, 'pw', (t) => { arpFM(t, 440, [0, -4, -7, -12], 0.14, 0.5, 0.16); T(t, 'sine', 110, 55, 0.6, 0.25, 0.02); });
def('hero:revived', 0.9, 0.3, 'pw', (t) => { arpFM(t, D5, [0, 4, 7, 12], 0.08, 0.5, 0.15); sparkle(t + 0.3, 3, 0.06); });
def('party:wiped', 1, 1, 'pw', (t) => { FM(t, 98, 1.41, 4, 2.5, 0.35); T(t + 0.1, 'triangle', 294, 147, 1.2, 0.15, 0.05); N(t, 'lowpass', 400, 120, 0.7, 1.2, 0.15, 0.1); });
def('energy:full', 0.7, 0.3, 'w', (t) => { SW(t, 'sine', 660, 1320, 0.28, 0.08); FM(t + 0.28, 1760, 2, 1, 0.5, 0.14); });
def('skill:ready', 0.5, 0.15, '', (t, ult) => { FM(t, 1318, 3, 0.8, 0.25, 0.1); if (ult) FM(t + 0.09, 1760, 3, 0.8, 0.35, 0.1); });
def('combat:enter', 0.9, 1, 'p', (t) => { T(t, 'sine', 140, 55, 0.25, 0.35); N(t, 'lowpass', 800, 200, 0.7, 0.15, 0.2); T(t + 0.05, 'triangle', 392, 466, 0.2, 0.1, 0.02); });
def('combat:exit', 0.6, 1, 'w', (t) => { FM(t, 784, 2, 0.8, 0.6, 0.1); FM(t + 0.12, 1175, 2, 0.8, 0.8, 0.09); });
def('levelup', 1, 0.4, 'pw', (t) => {
  arpFM(t, D5, [0, 4, 7, 12], 0.07, 0.5, 0.16);
  for (const s of [0, 4, 7]) H(t + 0.3, 'triangle', D5 * semi(s), D5 * semi(s), 0.5, 0.045, 0.05, 0.4);
  sparkle(t + 0.35, 5, 0.07);
});
def('hero:unlocked', 1, 0.5, 'pw', (t) => {
  arpFM(t, D5, [0, 7, 12, 16, 19], 0.09, 0.7, 0.16);
  for (const s of [0, 4, 7, 12]) H(t + 0.48, 'triangle', D5 * semi(s), D5 * semi(s), 0.9, 0.04, 0.08, 0.6);
  sparkle(t + 0.5, 7, 0.07); T(t + 0.48, 'sine', 147, 73, 0.6, 0.2, 0.02);
});

// ---- projectiles / enemies ----
def('proj:launch', 0.7, 0.05, '', (t, el) => { T(t, 'triangle', 500, 250, 0.12, 0.14); N(t, 'bandpass', 1500, 3500, 1.5, 0.1, 0.1, 0.01); if (el && el !== 'none') elBurst(t, el, 0.35); });
def('proj:hit', 0.6, 0.05, '', (t, el) => { N(t, 'bandpass', 2000, 800, 1, 0.06, 0.16); if (el && el !== 'none') elBurst(t, el, 0.3); else T(t, 'sine', 240, 120, 0.05, 0.1); });
def('aggro', 0.7, 0.25, '', (t) => { T(t, 'triangle', 620, 930, 0.09, 0.16); T(t + 0.09, 'triangle', 930, 1240, 0.1, 0.14); });
def('windup', 0.7, 0.08, '', (t, kind, dur) => {
  dur = clamp(dur || 0.5, 0.15, 1.6);
  switch (kind) {
    case 'explode': N(t, 'highpass', 4000, 6000, 0, dur, 0.12, 0, true); for (let i = 0; i < 4; i++) T(t + dur * (1 - Math.pow(0.6, i)), 'sine', 900 + i * 200, 900 + i * 200, 0.05, 0.1); break;
    case 'beam':    SW(t, 'sine', 300, 1200, dur, 0.1); SW(t, 'triangle', 150, 600, dur, 0.06); break;
    case 'slam': case 'pull': case 'nova': case 'spin': SW(t, 'triangle', 70, 110, dur, 0.18); N(t, 'lowpass', 300, 600, 1, dur, 0.1, 0, true); break;
    case 'shoot': case 'lob': case 'volley': case 'rain': T(t, 'sine', 500, 800, Math.min(dur, 0.3), 0.08, 0.03); N(t, 'bandpass', 1200, 2500, 2, dur, 0.05, 0, true); break;
    case 'summon':  FM(t, 220, 1.41, 3, dur, 0.15); SW(t, 'sine', 110, 220, dur, 0.08); break;
    case 'shieldUp': SW(t, 'sine', 400, 1200, dur, 0.08); FM(t, 660, 2, 1, dur, 0.08); break;
    case 'burrow':  N(t, 'lowpass', 500, 150, 1, dur, 0.25, 0.05); break;
    case 'lunge': case 'swoop': N(t, 'bandpass', 500, 2000, 1, dur, 0.12, 0, true); SW(t, 'triangle', 200, 300, dur, 0.06); break;
    default:        SW(t, 'triangle', 200, 400, dur, 0.08); N(t, 'bandpass', 800, 1600, 1, dur, 0.05, 0, true);
  }
});
def('strike', 0.85, 0.05, '', (t, kind, el, dur) => {
  switch (kind) {
    case 'lunge': case 'swoop': N(t, 'bandpass', 500, 3500, 1, 0.25, 0.3, 0.02); T(t, 'sine', 300, 120, 0.15, 0.12); break;
    case 'shoot': case 'volley': T(t, 'triangle', 900, 300, 0.1, 0.16); N(t, 'bandpass', 2000, 4000, 2, 0.08, 0.1); break;
    case 'lob': case 'rain': T(t, 'sine', 700, 200, 0.3, 0.12, 0.02); N(t, 'bandpass', 900, 500, 1, 0.12, 0.12); break;
    case 'explode': rxTimbre(t, 'blast', 1.1, 0.9); break;
    case 'slam': case 'nova': case 'pull': T(t, 'sine', 130, 36, 0.45, 0.4); N(t, 'lowpass', 1200, 150, 0.7, 0.4, 0.35); N(t, 'bandpass', 2500, 900, 1, 0.12, 0.1); break;
    case 'spin': for (let i = 0; i < 3; i++) N(t + i * 0.16, 'bandpass', 600, 2600, 1.2, 0.14, 0.2, 0.02); break;
    case 'beam': dur = clamp(dur || 0.4, 0.2, 2.5); H(t, 'triangle', 196, 185, dur, 0.14, 0.03, 0.15); H(t, 'sine', 1568, 1175, dur, 0.05, 0.03, 0.15); N(t, 'bandpass', 2500, 2500, 3, dur, 0.1, 0.02); break;
    case 'summon': FM(t, 220, 1.41, 3, 0.8, 0.2); T(t, 'sine', 300, 900, 0.3, 0.08, 0.05); break;
    case 'shieldUp': FM(t, 494, 2, 1.5, 0.6, 0.16); FM(t + 0.08, 740, 2, 1.2, 0.7, 0.12); break;
    case 'burrow': N(t, 'lowpass', 900, 200, 0.8, 0.4, 0.35); T(t, 'sine', 120, 50, 0.3, 0.25); break;
    default: N(t, 'bandpass', 900, 3000, 1.2, 0.14, 0.25, 0.01); T(t, 'sine', 160, 80, 0.1, 0.14);                 // melee
  }
  if (el && el !== 'none') elBurst(t + 0.01, el, 0.45);
});
def('enemy:death', 0.85, 0.05, '', (t, tag, big) => {
  switch (tag) {
    case 'shellback':   N(t, 'lowpass', 1200, 200, 0.7, 0.45, 0.35); for (let i = 0; i < 3; i++) T(t + 0.05 + i * 0.07, 'triangle', 300 - i * 40, 200 - i * 30, 0.05, 0.15); break;
    case 'wisp':        T(t, 'sine', 900, 2400, 0.4, 0.12, 0.05); N(t, 'bandpass', 3000, 7000, 1, 0.35, 0.1, 0.03); break;
    case 'puffcap':     T(t, 'sine', 300, 900, 0.07, 0.2); N(t, 'bandpass', 900, 2500, 0.8, 0.25, 0.22, 0.01); break;
    case 'rimefang':    T(t, 'triangle', 900, 350, 0.25, 0.14); rxTimbre(t + 0.05, 'shatter', 1, 0.5); break;
    case 'lurker':      for (let i = 0; i < 5; i++) T(t + i * 0.06, 'sine', 700 - i * 90, 1100 - i * 120, 0.05, 0.1); N(t, 'lowpass', 600, 250, 1, 0.3, 0.2); break;
    case 'glasswright': rxTimbre(t, 'shatter', 0.8, 1); T(t, 'sine', 500, 80, 0.5, 0.25); FM(t, 880, 1.41, 3, 0.6, 0.15); break;
    case 'lowland':     break;                                                                                   // their own voices: monsters/lowlands/sound.js
    case 'boss':        rxTimbre(t, 'blast', 0.7, 1); T(t + 0.1, 'sine', 400, 1600, 0.8, 0.08, 0.2); break;
    default:            T(t, 'triangle', 700, 180, 0.22, 0.18); N(t, 'bandpass', 1500, 500, 1, 0.2, 0.2); T(t + 0.12, 'sine', 1200, 1800, 0.06, 0.05);  // gloomkin squeak + poof
  }
  if (big) { T(t, 'sine', 120, 40, 0.4, 0.3); N(t, 'lowpass', 800, 200, 0.7, 0.3, 0.2); }
});
def('camp:cleared', 0.9, 0.5, 'pw', (t) => { arpFM(t, 784, [0, 5, 9], 0.09, 0.6, 0.16); sparkle(t + 0.3, 4, 0.06); });
def('boss:start', 1, 1, 'pw', (t) => { FM(t, 73.4, 1.41, 5, 3, 0.4); N(t, 'bandpass', 200, 3000, 1, 1.2, 0.14, 0, true); T(t, 'sine', 55, 110, 1.4, 0.2, 0.4); });
def('boss:phase', 1, 0.5, 'pw', (t) => { N(t, 'lowpass', 900, 250, 2, 0.9, 0.4, 0.1); H(t, 'triangle', 92, 60, 0.7, 0.26, 0.08, 0.3); H(t, 'triangle', 97, 64, 0.7, 0.2, 0.08, 0.3); FM(t + 0.1, 110, 1.41, 5, 1.6, 0.25); });
def('boss:defeated', 1, 1, 'pw', (t) => { rxTimbre(t, 'blast', 0.6, 1); T(t + 0.15, 'sine', 300, 2400, 1.2, 0.08, 0.5); sparkle(t + 0.4, 8, 0.07); });
def('thunder', 1, 0.6, 'pw', (t, delay) => {
  t += delay || 0;
  N(t, 'highpass', 1500, 800, 0, 0.12, 0.3); N(t + 0.03, 'lowpass', 2500, 80, 0.5, 2.4, 0.5, 0.02); T(t + 0.03, 'sine', 60, 35, 1.8, 0.3, 0.05);
});

// ---- quests / world ----
def('quest:started', 0.8, 0.3, 'w', (t) => { N(t, 'bandpass', 3000, 1500, 1, 0.08, 0.08); FM(t + 0.03, D5, 3.5, 1.2, 0.6, 0.16); FM(t + 0.16, 880, 3.5, 1.2, 0.9, 0.15); });
def('quest:step', 0.7, 0.3, 'w', (t) => { FM(t, 880, 3.5, 1, 0.5, 0.13); FM(t + 0.11, 1175, 3.5, 1, 0.7, 0.13); });
def('quest:progress', 0.6, 0.1, '', (t) => { T(t, 'sine', 1175, 1568, 0.06, 0.12); });
def('dialogue:open', 0.6, 0.1, '', (t) => { T(t, 'sine', 660, 880, 0.08, 0.1); N(t, 'bandpass', 2500, 4000, 1, 0.08, 0.04, 0.02); });
def('dialogue:close', 0.6, 0.1, '', (t) => { T(t, 'sine', 880, 660, 0.08, 0.09); });
def('blips', 0.6, 0.06, '', (t, voice, n, kind) => {
  if (kind === 1) { N(t, 'bandpass', 3200, 1800, 1, 0.1, 0.07, 0.02); return; }                                   // narrator: a page turning
  for (let i = 0; i < n; i++) {
    const f = voice * (0.92 + rnd() * 0.2) * (i === n - 1 ? 0.9 : 1);
    if (kind === 2) FM(t + i * 0.075, f, 1.41, 2, 0.12, 0.12); else T(t + i * 0.062, 'triangle', f, f * 1.04, 0.045, 0.13, 0.006);
  }
});
def('item', 0.75, 0, 'w', (t, rarity) => {
  const n = clamp(rarity | 0, 1, 5);
  if (n === 1) { T(t, 'sine', 880, 1320, 0.07, 0.14); return; }
  for (let i = 0; i < n; i++) FM(t + i * 0.055, C6 * semi(PENT[i]), 3, 1, 0.25 + i * 0.05, 0.12);
  if (n >= 4) sparkle(t + n * 0.055, n === 5 ? 6 : 3, 0.06);
});
def('xp', 0.4, 0.5, '', (t) => { T(t, 'sine', 1568, 2093, 0.04, 0.06); });
def('upgrade', 0.9, 0.2, 'pw', (t, kind) => {
  if (kind === 'skill' || kind === 'ult') { SW(t, 'sine', 440, 1760, 0.4, 0.1); FM(t + 0.4, 1760, 2, 1, 0.6, 0.15); sparkle(t + 0.42, 3, 0.05); return; }
  FM(t, 880, 1.41, 3.5, 0.5, 0.25); N(t, 'bandpass', 3500, 3500, 2, 0.04, 0.2);                                   // anvil
  FM(t + 0.17, 932, 1.41, 3, 0.4, 0.16); N(t + 0.17, 'bandpass', 3500, 3500, 2, 0.03, 0.12);
  T(t + 0.3, 'sine', 660, 1320, 0.3, 0.07, 0.05);
});
def('chest', 0.95, 0.2, 'pw', (t, tier) => {
  T(t, 'triangle', 140, 200, 0.25, 0.12, 0.05); N(t + 0.22, 'lowpass', 600, 300, 1, 0.08, 0.2);                   // creak, lid
  const notes = tier === 'starbound' ? [0, 4, 7, 11, 16] : tier === 'gilded' ? [0, 4, 7, 12] : [0, 4, 7];
  arpFM(t + 0.3, 523.25, notes, 0.09, 0.5, 0.16);
  if (notes.length > 3) sparkle(t + 0.3 + notes.length * 0.09, notes.length === 5 ? 6 : 3, 0.06);
});
def('shard', 0.9, 0.1, 'pw', (t, step) => { const f = 1175 * semi(((step | 0) % 6) * 2); FM(t, f, 3.5, 1.2, 0.5, 0.16); FM(t + 0.07, f * 1.5, 3.5, 1.1, 0.6, 0.13); FM(t + 0.14, f * 2, 3.5, 1, 0.8, 0.11); N(t, 'highpass', 7000, 7000, 0, 0.2, 0.04); });
def('waypoint', 1, 0.5, 'pw', (t) => { N(t, 'lowpass', 400, 2500, 1, 0.35, 0.28, 0, true); arpFM(t + 0.3, 293.66, [0, 7, 12, 16], 0.06, 1.3, 0.14); T(t + 0.3, 'sine', 73, 110, 0.6, 0.2, 0.03); });
def('teleport', 0.9, 0.5, 'pw', (t) => { N(t, 'bandpass', 300, 6000, 1, 0.45, 0.22, 0, true); SW(t, 'sine', 200, 2400, 0.45, 0.1); T(t + 0.47, 'sine', 1800, 600, 0.12, 0.15); sparkle(t + 0.5, 4, 0.06); });
def('shrine:started', 0.9, 0.5, 'pw', (t) => { FM(t, 146.8, 1.41, 4, 2.2, 0.3); FM(t + 0.05, D5, 2, 1, 1.2, 0.1); });
def('shrine:note', 0.9, 0.08, 'pw', (t, cur) => { const f = D5 * semi(PENT[clamp(cur | 0, 0, 10)]); FM(t, f, 3.5, 1.2, 0.8, 0.2); T(t, 'sine', f * 0.5, f * 0.5, 0.4, 0.06, 0.01); });
def('shrine:wrong', 0.8, 0.15, '', (t) => { T(t, 'triangle', 180, 120, 0.2, 0.22); N(t, 'bandpass', 500, 300, 2, 0.15, 0.12); });
def('shrine:failed', 0.9, 0.5, 'pw', (t) => { arpFM(t, 440, [0, -4, -9], 0.16, 0.6, 0.16); T(t + 0.3, 'sine', 110, 60, 0.6, 0.2, 0.02); });
def('shrine:solved', 1, 0.5, 'pw', (t) => {
  arpFM(t, D5, [0, 4, 7, 12, 16], 0.08, 0.7, 0.16);
  for (const s of [0, 4, 7]) H(t + 0.4, 'triangle', D5 * semi(s), D5 * semi(s), 0.8, 0.04, 0.08, 0.5);
  sparkle(t + 0.45, 6, 0.07);
});
def('loom', 1, 0.5, 'pw', (t) => {
  for (let i = 0; i < 9; i++) FM(t + i * 0.045, D5 * semi(PENT[i]), 3.5, 1, 0.4, 0.1);                            // threads drawn tight
  for (const s of [0, 7, 12, 16]) H(t + 0.42, 'sine', 293.66 * semi(s), 293.66 * semi(s), 0.9, 0.04, 0.1, 0.6);
  sparkle(t + 0.45, 5, 0.06);
});
def('gather', 0.7, 0.1, '', (t, ore) => {
  if (ore) { FM(t, 1100, 1.41, 3, 0.2, 0.2); N(t, 'bandpass', 3000, 2000, 2, 0.05, 0.15); T(t + 0.08, 'triangle', 300, 200, 0.06, 0.1); return; }
  N(t, 'bandpass', 2500, 1200, 1, 0.1, 0.2, 0.01); T(t + 0.03, 'triangle', 587, 880, 0.08, 0.12);
});
def('pickup', 0.6, 0.05, '', (t) => { T(t, 'sine', 700, 1400, 0.06, 0.16); });
def('cook', 0.9, 0.3, 'w', (t) => {
  N(t, 'highpass', 3000, 4000, 0, 0.5, 0.14, 0.05);
  for (let i = 0; i < 3; i++) T(t + 0.08 + i * 0.11, 'sine', 320 + i * 60, 600 + i * 90, 0.06, 0.09);
  FM(t + 0.45, 2093, 3, 1, 0.6, 0.15);
});
def('shop', 0.8, 0.15, '', (t) => { N(t, 'bandpass', 2500, 1500, 1, 0.07, 0.1); FM(t + 0.03, 1760, 2.5, 1.2, 0.12, 0.18); FM(t + 0.1, 2217, 2.5, 1.1, 0.14, 0.16); FM(t + 0.17, 2637, 2.5, 1, 0.3, 0.16); });
def('item:used', 0.7, 0.2, '', (t) => { N(t, 'bandpass', 1200, 1000, 2, 0.05, 0.2); N(t + 0.13, 'bandpass', 1100, 900, 2, 0.05, 0.18); T(t + 0.28, 'sine', 300, 180, 0.08, 0.12); FM(t + 0.36, 1318, 2, 1, 0.3, 0.07); });
def('starcall', 1, 0.5, 'pw', (t, results) => {
  N(t, 'bandpass', 300, 5000, 1, 0.5, 0.14, 0, true); SW(t, 'sine', 196, 784, 0.5, 0.07);                         // the well draws breath
  results = results || [];
  const n = Math.min(results.length, 10);
  let best = 3;
  for (let i = 0; i < n; i++) {
    const tier = results[i] && results[i].tier || 3, tt = t + 0.55 + i * 0.12, f = D5 * semi(PENT[i]);
    if (tier > best) best = tier;
    if (tier >= 5) { FM(tt, f, 3.5, 1.4, 0.7, 0.14); FM(tt, f * 2, 3.5, 1, 0.5, 0.07); }
    else if (tier === 4) FM(tt, f, 3.5, 1.1, 0.45, 0.12);
    else T(tt, 'sine', f, f, 0.2, 0.09, 0.005);
  }
  const te = t + 0.6 + n * 0.12;
  if (best >= 5) { for (const s of [0, 4, 7, 12, 14, 19]) FM(te + s * 0.004, D5 * semi(s), 3.5, 1.3, 1.6, 0.09); sparkle(te + 0.1, 9, 0.06); T(te, 'sine', 110, 55, 0.8, 0.22, 0.02); }
  else if (best === 4) { for (const s of [0, 4, 7, 11]) FM(te + s * 0.004, D5 * semi(s), 3.5, 1.1, 1.0, 0.09); sparkle(te + 0.1, 4, 0.05); }
  else FM(te, 880, 3.5, 1, 0.6, 0.12);
});
def('commission:done', 0.8, 0.3, 'w', (t) => { FM(t, 784, 3.5, 1, 0.4, 0.14); FM(t + 0.09, 988, 3.5, 1, 0.6, 0.14); });
def('phase:dawn', 0.5, 5, 'w', (t) => { arpFM(t, D5, [0, 4, 7, 11], 0.16, 1.2, 0.1); });
def('phase:night', 0.5, 5, 'w', (t) => { FM(t, 880, 2, 1, 1.4, 0.1); FM(t + 0.25, 698.5, 2, 1, 1.8, 0.1); });
// timing (src/timing): warning tick per answer, parry ring, clean-dodge whoosh, counter, finisher, miss
def('tm:glint', 0.95, 0.05, '', (t) => { T(t, 'triangle', 988, 940, 0.1, 0.3); T(t, 'sine', 1976, 1976, 0.05, 0.12); N(t, 'bandpass', 2400, 1600, 5, 0.03, 0.3); });
def('tm:glintLow', 0.95, 0.05, '', (t) => { T(t, 'triangle', 233, 160, 0.2, 0.36); N(t, 'lowpass', 520, 240, 1, 0.13, 0.16); });
def('tm:glintUp', 0.9, 0.05, '', (t) => { T(t, 'sine', 620, 1240, 0.14, 0.26); T(t + 0.07, 'sine', 1240, 1560, 0.07, 0.1); });
def('tm:parry', 1, 0.05, '', (t) => { N(t, 'bandpass', 3800, 2400, 2.5, 0.05, 0.3); T(t, 'triangle', 196, 150, 0.09, 0.3); T(t, 'triangle', 1318, 1312, 0.55, 0.26); T(t + 0.004, 'sine', 3427, 3420, 0.3, 0.09); });
def('tm:parryPerfect', 1.1, 0.05, '', (t) => { N(t, 'bandpass', 5200, 2800, 2.5, 0.06, 0.36); T(t, 'triangle', 165, 110, 0.14, 0.36); T(t, 'triangle', 1318, 1314, 1.3, 0.26); T(t + 0.004, 'sine', 3427, 3422, 0.9, 0.12); T(t + 0.05, 'sine', 1976, 1974, 1.1, 0.13); T(t + 0.1, 'sine', 2637, 2634, 1.2, 0.09); });
def('tm:dodge', 0.9, 0.1, '', (t) => { N(t, 'bandpass', 900, 3800, 1.5, 0.22, 0.22, 0.04, true); T(t + 0.05, 'sine', 740, 1110, 0.3, 0.12); T(t + 0.12, 'sine', 1110, 1110, 0.4, 0.08); });
def('tm:counter', 0.9, 0.06, '', (t) => { N(t, 'highpass', 2600, 900, 0.8, 0.12, 0.26); T(t, 'sawtooth', 220, 90, 0.14, 0.2); T(t + 0.02, 'triangle', 660, 440, 0.12, 0.1); });
def('tm:finisher', 1, 0.2, '', (t) => { T(t, 'sine', 110, 46, 0.6, 0.4); N(t, 'lowpass', 1800, 200, 1, 0.5, 0.3); T(t + 0.05, 'triangle', 880, 880, 0.5, 0.12); T(t + 0.12, 'triangle', 1318, 1318, 0.6, 0.1); });
def('tm:raise', 0.5, 0.05, '', (t) => { N(t, 'bandpass', 1400, 2600, 1.4, 0.09, 0.12, 0.02, true); });
def('tm:swing', 0.8, 0.05, '', (t) => { N(t, 'bandpass', 700, 3200, 1.2, 0.16, 0.22, 0.05, true); });
def('tm:miss', 0.6, 0.15, '', (t) => { T(t, 'triangle', 300, 240, 0.08, 0.12); N(t, 'bandpass', 700, 500, 2, 0.06, 0.06); });

/** Render one SFX. o = { x, z, vol, pitch } or null; a, b, c go to the recipe. */
let sfxDelay = 0;           // extra start delay for the next sfx() call (item jingles queue up instead of stacking)
function sfx(name, o, a, b, c) {
  const delay = sfxDelay;
  sfxDelay = 0;
  if (!running()) return;
  const d = SFX[name];
  if (!d) return;
  const now = ac.currentTime;
  if (now - d.last < d.gap) return;
  if (cnt.s >= (d.prio ? SFX_MAX_PRIO : SFX_MAX) || total() >= HARD_MAX) return;
  let vol = d.vol, pan = 0, pitch = 1;
  if (o) {
    if (typeof o.vol === 'number') vol *= o.vol;
    if (typeof o.pitch === 'number' && o.pitch > 0) pitch = clamp(o.pitch, 0.25, 4);
    if (typeof o.x === 'number' && typeof o.z === 'number') {
      const p = G.player.pos, dx = o.x - p.x, dz = o.z - p.z, dist = Math.hypot(dx, dz);
      if (dist > 90) return;
      vol *= 1 / (1 + (dist / 16) * (dist / 16));
      const yaw = G.cam.yaw;
      pan = clamp((dx * -Math.cos(yaw) + dz * Math.sin(yaw)) / (dist + 4), -0.8, 0.8);  // camera right = (-cos yaw, 0, sin yaw)
      if (pan !== pan) pan = 0;
    }
  }
  if (!(vol > 0.002)) return;
  d.last = now;
  gOpen('s', d.wet ? sfxInWet : sfxIn, Math.min(vol, 2), pan);
  PITCH = pitch;
  try { d.fn(now + 0.006 + delay, a, b, c); } catch (err) { warnOnce(err); }
  gClose();
  return true;
}
const _at = { x: 0, z: 0, vol: 1, pitch: 1 };
/** Shared positional options (valid until the next call). */
function at(x, z, vol, pitch) {
  _at.x = x; _at.z = z; _at.vol = vol === undefined ? 1 : vol; _at.pitch = pitch === undefined ? 1 : pitch;
  return typeof x === 'number' && typeof z === 'number' ? _at : null;
}

// -----------------------------------------------------------------------------
// 8. EVENTS
// -----------------------------------------------------------------------------
const E = {};   // stand-in for a missing payload
let itemNextT = 0, staminaLow = false, climbT = 0, swimT = 0, lastHealT = -9;
const voiceCache = {};
/** Blip pitch (Hz) of a dialogue speaker: heroes get fixed voices, everyone else one derived from their id. */
function voiceOf(id) {
  if (voiceCache[id]) return voiceCache[id];
  const hi = HERO_IDS.indexOf(id);
  const v = hi >= 0 ? [520, 640, 470, 400][hi & 3] : 300 + (hashStr('voice:' + id) % 380);
  voiceCache[id] = v;
  return v;
}

// A first interaction can arrive while Web Audio is resuming, or while
// another effect holds the last voice. Retry briefly on the audio update.
let discoveryUntil=0;
function playDiscovery(){
  if(performance.now()>discoveryUntil||still){discoveryUntil=0;return;}
  if(!running())return;
  if(sfx('journal:discovery',null))discoveryUntil=0;
}

function wire() {
  on('settings:changed', () => applyVolumes(false));
  on('game:start', () => {
    bossCue = null; bossPhase = 0; staminaLow = false; itemNextT = 0; musicHoldT = 0;
    sfx('chime', null);
  });

  // ---- UI ----
  on('ui:open', () => sfx('ui:open', null));
  on('ui:close', () => sfx('ui:close', null));
  on('journal:recorded', e => {
    if(e?.tab!=='animals'&&e?.tab!=='plants')return sfx('journal:recorded',null);
    discoveryUntil=performance.now()+1250;
    playDiscovery();
  });
  on('ui:click', () => sfx('ui:click', null));
  on('ui:hover', () => sfx('ui:hover', null));
  on('ui:error', () => sfx('ui:error', null));
  on('toast', (p) => { p = p || E; if (p.kind === 'warn') sfx('toast:warn', null); else if (!p.kind || p.kind === 'info') sfx('toast', null); });

  // ---- environment ----
  on('env:phase', (p) => { p = p || E; if (G.mode !== 'play') return; if (p.phase === 'dawn') sfx('phase:dawn', null); else if (p.phase === 'night') sfx('phase:night', null); });
  on('env:weather', () => { amb.tick = 0; amb.wxT = 2; });
  on('env:biome', () => { amb.tick = 0; });
  on('env:lightning', (p) => {
    p = p || E;
    if (!running()) return;
    const pp = G.player.pos, dist = typeof p.x === 'number' ? Math.hypot(p.x - pp.x, p.z - pp.z) : 200;
    amb.lastThunder = ac.currentTime;
    _at.vol = 1 / (1 + (dist / 260) * (dist / 260)); _at.pitch = 1; _at.x = undefined; _at.z = undefined;
    sfx('thunder', _at, Math.min(dist / 340, 2.5));
  });

  // ---- player ----
  on('player:state', (p) => {
    p = p || E;
    if (p.state === 'glide') sfx('glide:open', null);
    else if (p.prev === 'glide') sfx('glide:close', null);
    if (p.state === 'climb') { sfx('climb:grab', null); climbT = 0.3; }
    if (p.state === 'swim') swimT = 0.5;
  });
  on('player:jump', () => sfx('jump', null));
  on('player:land', (p) => { p = p || E; const sp = +p.speed || 0; _at.x = undefined; _at.z = undefined; _at.pitch = 1; _at.vol = clamp(0.45 + sp / 22, 0.45, 1.5); sfx('land', _at, !!p.hard); });
  on('player:dash', () => sfx('dash', null));
  on('player:splash', () => sfx('splash', null));
  on('player:footstep', (p) => { p = p || E; sfx('step', null, p.surface, !!p.sprint); });
  on('party:switch', (p) => { p = p || E; sfx('switch', null, p.index | 0); });
  on('stamina:empty', () => sfx('stamina:empty', null));

  // ---- combat ----
  on('action:start', (p) => {
    p = p || E;
    if (p.kind === 'skill') sfx('cast:skill', null, p.element);
    else if (p.kind === 'ult') sfx('cast:ult', null, p.element, p.dur);
    else if (p.kind === 'charged') sfx('cast:charged', null);
  });
  on('action:swing', (p) => {
    p = p || E;
    const k = p.kind;
    if (k === 'plunge') sfx('plunge', at(p.x, p.z), p.element);
    else if (k === 'skill' || k === 'ult') sfx('cast:hit', at(p.x, p.z), p.element, k === 'ult' ? 1.6 : 1);
    else sfx('swing', at(p.x, p.z, 1, 1 + ((p.index | 0) % 4) * 0.05), weaponTypeOf(p.heroId), k === 'charged', p.element);
  });
  on('action:denied', () => sfx('denied', null));
  on('hit', (p) => {
    p = p || E;
    if (p.target === 'hero') {
      if (p.blocked) return;
      if (p.shield) sfx('hurt:ward', null);
      else if (p.kind === 'dot') sfx('hit:dot', null, p.element);
      else sfx('hurt', null, !!p.heavy || p.kind === 'fall', p.element);
      return;
    }
    if (p.kind === 'dot') sfx('hit:dot', at(p.x, p.z), p.element);
    else if (p.blocked) sfx('hit:blocked', at(p.x, p.z));
    else if (p.shield) sfx('hit:shield', at(p.x, p.z));
    else sfx('hit', at(p.x, p.z), p.element, (p.crit ? 1 : 0) | (p.heavy ? 2 : 0) | (p.kind === 'reaction' || p.kind === 'proc' ? 4 : 0));
  });
  on('reaction', (p) => { p = p || E; sfx('reaction', at(p.x, p.z), p.id); });
  on('status:applied', (p) => { p = p || E; const e = p.enemy; sfx('status', e ? at(e.x, e.z) : null, p.id); });
  on('shield:break', (p) => { p = p || E; sfx('shield:break', at(p.x, p.z), p.element); });
  on('shield:gain', () => sfx('ward:gain', null));
  on('shield:lost', (p) => sfx('ward:lost', null, !!(p && p.broken)));
  on('enemy:killed', (p) => { p = p || E; sfx('enemy:death', at(p.x, p.z), p.boss ? 'boss' : p.tag, !!(p.elite || p.boss)); });
  on('hero:healed', () => { if (!ready) return; const now = ac.currentTime; if (now - lastHealT < 0.8) return; lastHealT = now; sfx('heal', null); });
  on('hero:down', () => sfx('hero:down', null));
  on('hero:revived', () => sfx('hero:revived', null));
  on('party:wiped', () => sfx('party:wiped', null));
  on('energy:full', () => sfx('energy:full', null));
  on('skill:ready', (p) => sfx('skill:ready', null, !!(p && p.which === 'ult')));
  on('combat:enter', () => sfx('combat:enter', null));
  on('combat:exit', () => sfx('combat:exit', null));
  on('proj:spawn', (p) => { const pr = p && p.proj; if (pr && pr.owner === 'enemy') sfx('proj:launch', at(pr.x, pr.z), pr.element); });
  on('proj:hit', (p) => { p = p || E; sfx('proj:hit', at(p.x, p.z), p.proj && p.proj.element); });

  // ---- enemies ----
  on('enemy:aggro', (p) => { const e = p && p.enemy; if (!e) return; sfx('aggro', at(e.x, e.z, 1, clamp(1.15 - (e.radius || 0.5) * 0.3, 0.5, 1.1))); });
  on('enemy:attack', (p) => {
    p = p || E;
    const e = p.enemy, a = p.attack;
    if (!e || !a) return;
    const o = at(e.x, e.z, e.boss ? 1.3 : 1, clamp(1.2 - (e.radius || 0.5) * 0.25, 0.55, 1.15));
    if (p.phase === 'windup') sfx('windup', o, a.kind, a.windup);
    else sfx('strike', o, a.kind, a.element, a.active);
  });
  on('camp:cleared', () => sfx('camp:cleared', null));
  on('boss:start', (p) => { p = p || E; bossCue = bossCueFor(p.id); bossPhase = 0; wantT = 9; sfx('boss:start', null); });
  on('boss:phase', (p) => { p = p || E; bossPhase = clamp(p.phase | 0, 0, 3); sfx('boss:phase', null); });
  on('boss:defeated', () => {
    bossCue = null; bossPhase = 0;
    sfx('boss:defeated', null);
    if (!running()) return;
    if (deck) { retireDeck(deck, false); deck = null; }
    musicHoldT = ac.currentTime + 3.4;                       // let the fanfare ring before the land's own theme returns
    sting(true);
  });
  on('boss:reset', () => { bossCue = null; bossPhase = 0; });

  // ---- quests / items / world ----
  on('quest:started', () => sfx('quest:started', null));
  on('quest:step', () => sfx('quest:step', null));
  on('quest:progress', () => sfx('quest:progress', null));
  on('quest:completed', () => sting(false));
  on('quest:tracked', () => sfx('ui:click', null));
  on('dialogue:open', e => { if(e?.id!=='world_species')sfx('dialogue:open', null); });
  on('dialogue:line', (p) => {
    if(G.dialogue.id==='world_species')return;
    p = p || E;
    const id = p.speaker || 'narrator', text = typeof p.text === 'string' ? p.text : '';
    const kind = id === 'narrator' || (!p.name && !HEROES[id]) ? 1 : id === 'noctyra' ? 2 : 0;
    if (kind !== 1 && voicesOn()) return;                    // barks.js gives the speaker a voice instead
    sfx('blips', null, kind === 2 ? 170 : voiceOf(id), clamp((text.length / 12) | 0, 3, 8), kind);
  });
  on('dialogue:close', () => sfx('dialogue:close', null));
  on('item:gained', (p) => {
    p = p || E;
    if (!running() || p.source === 'fishing' || p.kind === 'shards' || p.source === 'starcall' || p.source === 'shop' || p.source === 'cook') return;
    const now = ac.currentTime, t = Math.max(now, itemNextT);
    if (t - now > 0.6) return;                               // long queue (a big chest): the rest stay quiet
    itemNextT = t + 0.09;
    sfxDelay = t - now;
    if (p.kind === 'glint') sfx('coin', null); else sfx('item', null, p.kind === 'starseeds' ? 4 : p.rarity);
  });
  on('xp:gained', () => sfx('xp', null));
  on('hero:levelup', () => sfx('levelup', null));
  on('hero:unlocked', () => sfx('hero:unlocked', null));
  on('upgrade:done', (p) => sfx('upgrade', null, p && p.kind));
  on('chest:opened', (p) => { p = p || E; sfx('chest', at(p.x, p.z), p.tier); });
  on('shard:collected', (p) => { p = p || E; sfx('shard', null, (p.total | 0) % 6); });
  on('waypoint:activated', () => sfx('waypoint', null));
  on('teleport', () => { if (!(G.sys.travel && G.sys.travel.busy)) sfx('teleport', null); });   // one-click travel plays its own poof
  on('shrine:started', () => sfx('shrine:started', null));
  on('shrine:progress', (p) => { p = p || E; if (p.tick) return; if (p.ok === false) sfx('shrine:wrong', null); else sfx('shrine:note', null, p.cur); });
  on('shrine:failed', () => sfx('shrine:failed', null));
  on('shrine:solved', () => sfx('shrine:solved', null));
  on('loom:upgraded', () => sfx('loom', null));
  on('gather:done', (p) => { p = p || E; sfx('gather', null, typeof p.item === 'string' && p.item.indexOf('ore') >= 0); });
  on('pickup:collected', (p) => { if (p && p.glint) sfx('coin', _vol(0.6)); else sfx('pickup', null); });
  on('cook:done', () => sfx('cook', null));
  on('shop:bought', () => sfx('shop', null));
  on('item:used', () => sfx('item:used', null));
  on('commission:done', () => sfx('commission:done', null));
  on('commission:claimed', () => { sfx('coin', null); sfx('commission:done', null); });
}
function _vol(v) { _at.x = undefined; _at.z = undefined; _at.vol = v; _at.pitch = 1; return _at; }

// -----------------------------------------------------------------------------
// 9. PUBLIC API
// -----------------------------------------------------------------------------
export function init(ctx) {
  if (inited) return;
  inited = true;
  if (!AC) { broken = true; return; }
  try {
    wire();
    initBarks(() => (ready && !broken && ac.state === 'running' ? { ac, out: sfxIn } : null));
    // Safety net: any gesture unlocks (and re-resumes after an interruption) even if the UI forgets to call unlock().
    const gesture = () => { if (!ready || (ac && ac.state !== 'running' && !document.hidden)) unlock(); };
    window.addEventListener('pointerdown', gesture, { passive: true });
    window.addEventListener('keydown', gesture, { passive: true });
    window.addEventListener('touchend', gesture, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (!ready) return;
      try {
        hush(document.hidden);
        const p = document.hidden ? ac.suspend() : ac.resume();
        if (p && p.catch) p.catch(noop);
      } catch (e) { /* context busy */ }
    });
  } catch (err) { warnOnce(err); }
}

/** Create / resume the AudioContext. Must run inside a user gesture (click, key, tap). Safe to call repeatedly. */
export function unlock() {
  if (broken || !AC) return false;
  try {
    if (!ac) buildGraph();
    if (!document.hidden && ac.state !== 'running') { const p = ac.resume(); if (p && p.catch) p.catch(noop); }
    return true;
  } catch (err) {
    broken = true; ready = false;
    warnOnce(err);
    return false;
  }
}

let lastNow = 0, pollT = 0;
export function update(dt) {
  if (!ready || broken || ac.state !== 'running') return;
  try {
    const now = ac.currentTime;
    const adt = clamp(now - lastNow, 0, 0.1);                  // the audio clock keeps running in menus
    lastNow = now;
    // watchdog: if an 'ended' callback was lost, do not let a stale count mute a whole category
    if (cnt.m > 0 && now > lastEnd.m + 1) cnt.m = 0;
    if (cnt.s > 0 && now > lastEnd.s + 1) cnt.s = 0;
    if (cnt.a > 0 && now > lastEnd.a + 1) cnt.a = 0;
    pollT -= adt;
    if (pollT <= 0) { pollT = 0.5; applyVolumes(false); }     // settings may also change through a loaded save
    if(discoveryUntil)playDiscovery();
    if(!noMusic)updateMusic(adt, now);
    // These noise beds loop continuously. Stopping their updates alone
    // leaves Earth's wind, rain and glide rush playing at the last gain.
    glideTo(16, ambIn.gain, G.sys.space ? 0 : 1, 0.12);
    if (G.sys.space) return;
    updateAmbience(adt, now);
    // traversal loops and stamina warning
    if (G.mode === 'play') {
      const p = G.player, st = p.state;
      if (st === 'climb' && p.moving) { climbT -= adt; if (climbT <= 0) { climbT = 0.42; sfx('climb', null); } }
      else if (st === 'swim') { swimT -= adt; if (swimT <= 0) { swimT = p.moving ? (p.sprinting ? 0.42 : 0.64) : 1.5; sfx(p.moving ? 'swim' : 'tread', null); } }
      const frac = p.maxStamina > 0 ? p.stamina / p.maxStamina : 1;
      if (!staminaLow && frac < 0.22 && frac > 0) { staminaLow = true; sfx('stamina:low', null); }
      else if (staminaLow && frac > 0.4) staminaLow = false;
    }
  } catch (err) { warnOnce(err); }
}

/** One-shot SFX by name. opts { x, z (world position: distance attenuation + pan), vol, pitch }. Unknown names are ignored. */
export function play(name, opts) {
  if (!ready || broken) return;
  try { sfx(name, opts || null); } catch (err) { warnOnce(err); }
}

/** { ac, out } into the effects bus while audio runs, else null: lets a feature voice its own code-made sounds (src/mount). */
export function sfxOut() { return ready && !broken && ac && ac.state === 'running' ? { ac, out: sfxIn } : null; }

/** Force a music cue (a MUSIC_CUES id or a biome id), or null to return to automatic selection. */
export function setMusic(cue) {
  if (cue === 'victory') { try { sting(true); } catch (err) { warnOnce(err); } return; }
  forcedCue = cue && (themeBase(cue) || cue === 'combat' || cue === 'night') ? cue : null;
  wantT = 9;                                                   // switch on the next update
}
