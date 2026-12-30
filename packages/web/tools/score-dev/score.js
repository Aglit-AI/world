// =============================================================================
// Lumenreach — systems/score.js
// Plays the written score of scoredata.js.
//   1  synthKit   our own instruments, computed once into sample buffers (in a worker, off the
//                 game's thread; time-sliced on the main thread if workers are not available)
//   2  bank       which samples exist, which are still being made
//   3  engine     decks, bar clock, layers, bar-synced cue changes, codas, one-shot hits.
//                 It takes `now` as an argument, so the test page can run it against an
//                 OfflineAudioContext with the very same code.
//   4  game side  reads G and the bus, decides cue and layers, called once per frame: late(dt)
// Signal: note -> strip (level, tone, pan) -> deck -> score mix -> safety curve -> audio.js musicIn,
// so the player's music and master volume, the menu muffle and the dialogue duck all still apply.
// The hall is a convolution with a computed tail: no feedback loop, so it can never build up.
// =============================================================================
import { G, on } from '../../src/core.js';
import { CUE_FOR } from '../../src/mechanics/systems/data.js';
import { SCORE, HITS, chord } from './scoredata.js';

// -----------------------------------------------------------------------------
// 1. INSTRUMENTS (self-contained: this function's source is also what the worker runs)
// -----------------------------------------------------------------------------
export function synthKit() {
  const SR = 32000, TAU = Math.PI * 2;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const seeded = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  /** RBJ biquad run in place. lap: go round the (looping) buffer once first so the seam is in steady state. */
  function filt(buf, type, f, q, db, lap) {
    const w = TAU * Math.min(f, SR * 0.46) / SR, c = Math.cos(w), a = Math.sin(w) / (2 * q), A = Math.pow(10, (db || 0) / 40);
    let b0, b1, b2, a0, a1, a2;
    if (type === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; a0 = 1 + a; a1 = -2 * c; a2 = 1 - a; }
    else if (type === 'hp') { b1 = -(1 + c); b0 = b2 = -b1 / 2; a0 = 1 + a; a1 = -2 * c; a2 = 1 - a; }
    else if (type === 'bp') { b0 = a; b1 = 0; b2 = -a; a0 = 1 + a; a1 = -2 * c; a2 = 1 - a; }
    else { b0 = 1 + a * A; b1 = -2 * c; b2 = 1 - a * A; a0 = 1 + a / A; a1 = b1; a2 = 1 - a / A; }
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    const n = buf.length;
    if (lap) for (let i = Math.max(0, n - 9600); i < n; i++) { const x = buf[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; }
    for (let i = 0; i < n; i++) { const x = buf[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; buf[i] = y; }
    return buf;
  }
  /** Bring a sound to one loudness: rms of the window, but never a peak above `cap`. */
  function level(chans, rms, cap, from, len) {
    let e = 0, n = 0, pk = 1e-9;
    for (const c of chans) for (let i = 0; i < c.length; i++) { const v = Math.abs(c[i]); if (v > pk) pk = v; if (i >= from && i < from + len) { e += v * v; n++; } }
    const k = Math.min(cap / pk, rms / (Math.sqrt(e / Math.max(1, n)) || 1));
    for (const c of chans) for (let i = 0; i < c.length; i++) c[i] *= k;
  }
  /** Decaying sine added into two channels (rotation recurrence, soft start). */
  function partial(L, R, f, amp, tau, phase, gl, gr, atk) {
    if (f > SR * 0.45) return;
    const w = TAU * f / SR, d = Math.exp(-1 / (tau * SR)), c = Math.cos(w) * d, s = Math.sin(w) * d, n = Math.min(L.length, Math.ceil(tau * SR * 8)), at = Math.max(1, atk * SR | 0);
    let x = Math.cos(phase) * amp, y = Math.sin(phase) * amp;
    for (let i = 0; i < n; i++) {
      const v = i < at ? y * (0.5 - 0.5 * Math.cos(Math.PI * i / at)) : y;
      L[i] += v * gl; R[i] += v * gr;
      const nx = c * x - s * y; y = s * x + c * y; x = nx;
    }
  }
  const fadeEnd = (c, sec) => { const n = Math.min(c.length, sec * SR | 0); for (let i = 0; i < n; i++) c[c.length - 1 - i] *= i / n; };

  // ---- struck and plucked ----
  function* piano(m, hard) {
    const r = seeded(m * 31 + (hard ? 7 : 0)), f0 = hz(m), B = 0.00016 * Math.pow(2, (m - 48) / 13), t1 = 2.7 * Math.pow(2, -(m - 48) / 17);
    const n = Math.min(6.5, 0.9 + t1 * 3.4) * SR | 0, L = new Float32Array(n), R = new Float32Array(n), fc = hard ? 1500 + 2.1 * f0 : 620 + 1.5 * f0, atk = hard ? 0.0016 : 0.0034;
    const N = Math.min(26, Math.floor(10500 / f0));
    for (let k = 1; k <= N; k++) {
      const f = k * f0 * Math.sqrt(1 + B * k * k), a = Math.pow(k, -0.55) * Math.exp(-f / fc) * (0.22 + Math.abs(Math.sin(Math.PI * k * 0.123)));
      if (a < 0.0006) continue;
      const tau = t1 / (1 + 0.17 * Math.pow(k - 1, 0.9)), det = 1 + (0.00016 + 0.00012 * r()), side = 0.12 * (r() - 0.5);
      partial(L, R, f, a * 0.8, tau * 0.75, r() * 0.7, 0.62 + side, 0.5 - side, atk);      // the prompt sound
      partial(L, R, f * det, a * 0.34, tau * 2.6, r() * TAU, 0.4, 0.66, atk * 3);           // the slow after-sound of the other strings
      if (k % 5 === 0) yield;
    }
    for (const [f, a, t] of [[88, 0.1, 0.05], [143, 0.09, 0.04], [231, 0.06, 0.03], [410, 0.03, 0.02]]) partial(L, R, f, a * (hard ? 1.3 : 0.8), t, 0, 0.6, 0.55, 0.001);   // the wooden case
    const h = new Float32Array(SR * 0.05 | 0); let env = hard ? 0.1 : 0.045;
    for (let i = 0; i < h.length; i++) { h[i] = (r() * 2 - 1) * env; env *= 0.9965; }
    filt(h, 'lp', hard ? 2600 : 1300, 0.7); for (let i = 0; i < h.length; i++) { L[i] += h[i]; R[i] += h[i] * 0.9; }                                                       // felt on wire
    fadeEnd(L, 0.12); fadeEnd(R, 0.12);
    level([L, R], hard ? 0.17 : 0.15, 0.85, 0, SR * 0.35 | 0);
    return { ch: [L, R] };
  }
  function* pluck(m) {
    const r = seeded(m * 17 + 3), f0 = hz(m), t1 = 1.25 * Math.pow(2, -(m - 48) / 20), n = Math.min(4, 0.5 + t1 * 3.2) * SR | 0, L = new Float32Array(n), R = new Float32Array(n);
    const N = Math.min(20, Math.floor(9000 / f0)), fc = 1300 + 1.6 * f0;
    for (let k = 1; k <= N; k++) {
      const f = k * f0 * Math.sqrt(1 + 0.00006 * k * k), a = Math.pow(k, -0.8) * Math.exp(-f / fc) * (0.12 + Math.abs(Math.sin(Math.PI * k * 0.19)));
      partial(L, R, f, a, t1 / (1 + 0.32 * (k - 1)), r() * 0.5, 0.6, 0.54, 0.0009);
      if (k % 7 === 0) yield;
    }
    partial(L, R, 196, 0.12, 0.05, 0, 0.6, 0.6, 0.001);
    fadeEnd(L, 0.08); fadeEnd(R, 0.08);
    level([L, R], 0.15, 0.85, 0, SR * 0.25 | 0);
    return { ch: [L, R] };
  }
  function* glass(m) {
    const f0 = hz(m), n = 2.6 * SR | 0, L = new Float32Array(n), R = new Float32Array(n), k = Math.pow(2, -(m - 84) / 30);
    const P = [[1, 1, 0.9], [2.0, 0.22, 0.5], [2.756, 0.34, 0.42], [4.07, 0.1, 0.2], [5.404, 0.16, 0.16], [8.93, 0.05, 0.06]];
    P.forEach(([q, a, t], i) => { partial(L, R, f0 * q, a, t * k, 0, i % 2 ? 0.75 : 0.5, i % 2 ? 0.45 : 0.62, 0.0008); partial(L, R, f0 * q * 1.0011, a * 0.5, t * k * 1.3, 1, i % 2 ? 0.4 : 0.6, i % 2 ? 0.7 : 0.5, 0.002); });
    yield;
    fadeEnd(L, 0.2); fadeEnd(R, 0.2);
    level([L, R], 0.14, 0.8, 0, SR * 0.3 | 0);
    return { ch: [L, R] };
  }
  function* grit(m) {                                              // the fight bass: two bowed-and-struck low strings with a bite
    const f0 = hz(m), n = 2.4 * SR | 0, L = new Float32Array(n), R = new Float32Array(n), N = Math.min(30, Math.floor(3600 / f0));
    for (let k = 1; k <= N; k++) {
      const f = k * f0, a = Math.pow(k, -0.95) * Math.exp(-f / 1100), t = 0.95 / (1 + 0.11 * (k - 1));
      partial(L, R, f, a, t, 0, 0.62, 0.5, 0.003); partial(L, R, f * 1.0034, a * 0.75, t * 0.85, 2, 0.45, 0.65, 0.003);
      if (k % 9 === 0) yield;
    }
    for (const c of [L, R]) for (let i = 0; i < n; i++) c[i] = Math.tanh(c[i] * 1.25);
    fadeEnd(L, 0.1); fadeEnd(R, 0.1);
    level([L, R], 0.24, 0.85, 0, SR * 0.3 | 0);
    return { ch: [L, R] };
  }

  // ---- bowed strings: every player's pitch, vibrato and drift makes a whole number of turns in the
  //      buffer, so the loop is exact and needs no cross-fade ----
  function bow(out, len, cycles, vibTurns, vibDepth, wob, amp, r) {
    let ph = r();
    const base = cycles / len, vp = r() * TAU, dp = r() * TAU, ap = r() * TAU, aT = 1 + (r() * 3 | 0), B = 32;
    for (let i = 0; i < len; i += B) {
      const u = i / len * TAU, inc = base * (1 + vibDepth * Math.sin(vibTurns * u + vp) + wob * Math.sin(2 * u + dp)), a = amp * (1 + 0.16 * Math.sin(aT * u + ap));
      const end = Math.min(len, i + B);
      for (let j = i; j < end; j++) {
        let v = 2 * ph - 1;
        if (ph < inc) { const t = ph / inc; v -= t + t - t * t - 1; } else if (ph > 1 - inc) { const t = (ph - 1) / inc; v -= t * t + t + t + 1; }
        out[j] += v * a;
        ph += inc; if (ph >= 1) ph -= 1;
      }
    }
  }
  function* strings(m, solo) {
    const r = seeded(m * 131 + (solo ? 5 : 0)), f0 = hz(m), sec = solo ? 2.4 : 2.9, len = Math.round(Math.round(sec * f0) / f0 * SR), turns = Math.round(len / SR * f0);
    const L = new Float32Array(len), R = new Float32Array(len), T = new Float32Array(len), n = solo ? 1 : 6;
    for (let p = 0; p < n; p++) {
      T.fill(0);
      const off = solo ? 0 : Math.round((p - 2.5) * 0.0022 * turns + (r() - 0.5) * 0.8), pan = solo ? 0.5 : p / (n - 1);
      bow(T, len, turns + off, Math.round((solo ? 5.6 : 4.8 + r() * 1.3) * len / SR), solo ? 0.0068 : 0.0026 + r() * 0.0022, solo ? 0.0006 : 0.0012, 1, r);
      const gl = Math.cos(pan * 1.2 + 0.18), gr = Math.sin(pan * 1.2 + 0.18);
      for (let i = 0; i < len; i++) { L[i] += T[i] * gl; R[i] += T[i] * gr; }
      yield;
    }
    const bump = [[290, 4.5, 2.2], [510, 3.5, 2.6], [860, -3.5, 1.6], [1250, 3, 1.8], [2350, solo ? 5 : 2.5, 1.4], [3600, -5, 1.2]];     // the wooden body
    for (const [c, side] of [[L, 0.985], [R, 1.02]]) {
      filt(c, 'hp', Math.max(60, f0 * 0.6), 0.7, 0, 1);
      for (const [f, db, q] of bump) filt(c, 'pk', f * side, q, db, 1);
      filt(c, 'lp', solo ? 5200 : 4600, 0.7071, 0, 1); filt(c, 'lp', 7500, 0.6, 0, 1);
      yield;
    }
    level([L, R], 0.16, 0.8, 0, len);
    return { ch: [L, R], loop: 1 };
  }
  // ---- wordless voices: a soft glottal tone through the resonances of "ah" or "oo" ----
  function* choir(m, oo) {
    const r = seeded(m * 71 + (oo ? 9 : 0)), f0 = hz(m), len = Math.round(Math.round(3.1 * f0) / f0 * SR), turns = Math.round(len / SR * f0), n = 6;
    const A = new Float32Array(len), Bz = new Float32Array(len), T = new Float32Array(len);
    for (let p = 0; p < n; p++) {
      T.fill(0);
      bow(T, len, turns + Math.round((p - 2.5) * 0.0026 * turns + (r() - 0.5)), Math.round((4.6 + r() * 1.1) * len / SR), 0.006 + r() * 0.005, 0.0024, 1, r);
      const o = p % 2 ? A : Bz, q = p % 2 ? Bz : A;
      for (let i = 0; i < len; i++) { o[i] += T[i]; q[i] += T[i] * 0.35; }
      yield;
    }
    const br = new Float32Array(len); for (let i = 0; i < len; i++) br[i] = r() * 2 - 1;
    for (let i = 0, x = 3200; i < x; i++) { const u = i / x; br[i] = br[i] * Math.sqrt(u) + br[len - x + i] * Math.sqrt(1 - u); }   // breath, close enough to seamless under the tone
    const high = m > 66, F = oo ? [[high ? 380 : 330, 1, 6], [high ? 820 : 740, 0.34, 8], [2550, 0.035, 9]] : [[high ? 820 : 690, 1, 5.5], [high ? 1240 : 1120, 0.55, 8], [2750, 0.15, 11], [3500, 0.08, 12]];
    const out = [];
    for (const [src, side] of [[A, 0.97], [Bz, 1.035]]) {
      filt(src, 'lp', oo ? 700 : 1500, 0.6, 0, 1);
      const mix = new Float32Array(len);
      for (let i = 0; i < len; i++) { mix[i] = src[i] * (oo ? 0.16 : 0.06); src[i] += br[i] * 0.045; }
      for (const [f, g, q] of F) { T.set(src); filt(T, 'bp', Math.max(f * side, f0 * 1.02), q * 0.6, 0, 1); for (let i = 0; i < len; i++) mix[i] += T[i] * g; yield; }
      filt(mix, 'hp', Math.max(80, f0 * 0.6), 0.7, 0, 1);
      out.push(mix);
    }
    level(out, 0.15, 0.8, 0, len);
    return { ch: out, loop: 1 };
  }

  // ---- drums ----
  function drum(ch) {
    const r = seeded(ch.charCodeAt(0) * 97), secs = { O: 1.3, o: 0.7, u: 0.6, d: 0.45, t: 0.25, k: 0.14, s: 0.16, c: 2.2, C: 1.5 }[ch] || 0.3;
    const n = secs * SR | 0, L = new Float32Array(n), R = new Float32Array(n);
    const skin = (f0, f1, glide, tau, amp) => { let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (f1 + (f0 - f1) * Math.exp(-t / glide)) / SR; const v = Math.sin(TAU * ph) * amp * Math.exp(-t / tau) * Math.min(1, t * 900); L[i] += v; R[i] += v; } };
    const noise = (type, f, q, tau, amp, atk) => { for (const c of [L, R]) { const b = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; b[i] = (r() * 2 - 1) * Math.exp(-t / tau) * Math.min(1, t / (atk || 0.0008)); } filt(b, type, f, q); for (let i = 0; i < n; i++) c[i] += b[i] * amp; } };
    if (ch === 'O') { skin(104, 49, 0.045, 0.46, 1); skin(168, 79, 0.03, 0.17, 0.42); skin(240, 131, 0.03, 0.08, 0.2); noise('lp', 900, 0.7, 0.028, 1.1); noise('bp', 2300, 0.8, 0.012, 0.5); }
    else if (ch === 'o') { skin(168, 92, 0.04, 0.26, 1); skin(262, 148, 0.03, 0.11, 0.4); noise('lp', 1300, 0.7, 0.024, 0.9); noise('bp', 2600, 0.9, 0.01, 0.4); }
    else if (ch === 'u') { skin(236, 138, 0.035, 0.19, 1); skin(372, 221, 0.03, 0.08, 0.4); noise('lp', 1700, 0.7, 0.02, 0.9); noise('bp', 3000, 0.9, 0.01, 0.4); }
    else if (ch === 'd') { skin(150, 112, 0.03, 0.15, 1); skin(240, 184, 0.02, 0.07, 0.35); noise('lp', 1500, 0.7, 0.015, 0.8); }
    else if (ch === 't') { skin(352, 331, 0.01, 0.045, 0.7); skin(560, 527, 0.01, 0.03, 0.5); noise('bp', 2300, 0.9, 0.03, 1.8); }
    else if (ch === 'k') { skin(505, 482, 0.01, 0.022, 0.6); noise('bp', 3600, 1, 0.013, 1.6); }
    else if (ch === 's') { noise('hp', 5200, 0.7, 0.032, 1, 0.012); }
    else {
      for (let i = 0; i < 46; i++) { const f = 900 + 9800 * Math.pow(r(), 1.25); partial(L, R, f, 0.12 * Math.pow(1200 / f, 0.25), 0.35 + 0.9 * r() * (2600 / (f + 900)), r() * TAU, 0.25 + r(), 0.25 + r(), 0.004); }
      noise('hp', 3400, 0.6, 0.55, 0.85, 0.002);
      if (ch === 'C') { L.reverse(); R.reverse(); for (let i = 0; i < n; i++) { const g = Math.pow(i / n, 1.4) * Math.min(1, (n - i) / 700); L[i] *= g; R[i] *= g; } }
    }
    if (ch !== 'C') { fadeEnd(L, secs * 0.3); fadeEnd(R, secs * 0.3); }
    for (const c of [L, R]) for (let i = 0; i < n; i++) c[i] = Math.tanh(c[i]);
    level([L, R], 1, 0.85, 0, n);
    return { ch: [L, R] };
  }
  // ---- the hall: decaying noise that darkens as it dies, a few early echoes ----
  function* hall() {
    const n = 2.9 * SR | 0, out = [];
    for (let s = 0; s < 2; s++) {
      const r = seeded(s ? 811 : 257), c = new Float32Array(n), pre = 0.021 * SR | 0; let lp = 0, l2 = 0;
      for (let i = pre; i < n; i++) { const t = (i - pre) / SR, cut = 1 - Math.exp(-TAU * (900 + 5200 * Math.exp(-t * 1.9)) / SR); lp += ((r() * 2 - 1) - lp) * cut; l2 += (lp - l2) * Math.min(1, cut * 1.6); c[i] = l2 * Math.exp(-t * 6.9 / 2.5) * Math.min(1, t / 0.018); }
      for (let e = 0; e < 7; e++) { const i = (0.011 + 0.058 * r()) * SR | 0; c[i] += (r() < 0.5 ? -1 : 1) * (0.5 - e * 0.05); }
      filt(c, 'hp', 170, 0.7); fadeEnd(c, 0.3); out.push(c); yield;
    }
    let e = 0; for (const c of out) for (const v of c) e += v * v;
    const k = 1 / Math.sqrt(e / 2); for (const c of out) for (let i = 0; i < n; i++) c[i] *= k;      // unit energy: wet level == send level
    return { ch: out };
  }
  /** Generator that ends with { ch:[left,right], loop }. Yields every few milliseconds of work. */
  function* make(bank, m) {
    switch (bank) {
      case 'soft': return yield* piano(m, false);
      case 'hard': return yield* piano(m, true);
      case 'pluck': return yield* pluck(m);
      case 'glass': return yield* glass(m);
      case 'grit': return yield* grit(m);
      case 'strings': return yield* strings(m, false);
      case 'solo': return yield* strings(m, true);
      case 'ah': return yield* choir(m, false);
      case 'oo': return yield* choir(m, true);
      case 'hall': return yield* hall();
      default: yield; return drum(bank.slice(5));
    }
  }
  return { SR, make };
}

// -----------------------------------------------------------------------------
// 2. SAMPLE BANK
// -----------------------------------------------------------------------------
// bank name, level, pan, hall send, attack, release, tone (low-pass Hz, 0 = none), loop
const INST = {
  piano:     { bank: 'piano',   g: 0.62, pan: 0.06,  wet: 0.34, atk: 0,     rel: 0.4,  lp: 0, prio: 3 },
  lh:        { bank: 'piano',   g: 0.5,  pan: -0.14, wet: 0.3,  atk: 0,     rel: 0.5,  lp: 0, prio: 1 },
  chords:    { bank: 'piano',   g: 0.36, pan: -0.05, wet: 0.26, atk: 0,     rel: 0.22, lp: 0, prio: 1 },
  strings:   { bank: 'strings', g: 0.42, pan: -0.06, wet: 0.5,  atk: 0.34,  rel: 0.7,  lp: 2300, prio: 2 },
  violins:   { bank: 'strings', g: 0.46, pan: -0.26, wet: 0.42, atk: 0.085, rel: 0.34, lp: 4200, prio: 4 },
  cello:     { bank: 'strings', g: 0.5,  pan: 0.24,  wet: 0.4,  atk: 0.16,  rel: 0.5,  lp: 1700, prio: 3 },
  spic:      { bank: 'strings', g: 0.52, pan: 0.18,  wet: 0.26, atk: 0.008, rel: 0.09, lp: 3300, prio: 1 },
  solo:      { bank: 'solo',    g: 0.4,  pan: 0.1,   wet: 0.48, atk: 0.1,   rel: 0.36, lp: 3600, prio: 4 },
  choir:     { bank: 'ah',      g: 0.5,  pan: 0,     wet: 0.62, atk: 0.26,  rel: 0.7,  lp: 5200, prio: 3 },
  oo:        { bank: 'oo',      g: 0.5,  pan: 0.04,  wet: 0.66, atk: 0.6,   rel: 1.0,  lp: 3000, prio: 2 },
  pluck:     { bank: 'pluck',   g: 0.6,  pan: 0.2,   wet: 0.32, atk: 0,     rel: 0.3,  lp: 0, prio: 4 },
  pluckbass: { bank: 'pluck',   g: 0.72, pan: -0.06, wet: 0.14, atk: 0,     rel: 0.16, lp: 0, prio: 3 },
  grit:      { bank: 'grit',    g: 0.6,  pan: 0,     wet: 0.08, atk: 0,     rel: 0.08, lp: 0, prio: 4 },
  glass:     { bank: 'glass',   g: 0.4,  pan: 0.28,  wet: 0.55, atk: 0,     rel: 0.5,  lp: 0, prio: 2 },
  drums:     { bank: 'drums',   g: 1,    pan: 0,     wet: 0.2,  atk: 0,     rel: 0.2,  lp: 0, prio: 4 },
};
const DRUM_G = { O: 0.62, o: 0.42, u: 0.36, d: 0.42, t: 0.24, k: 0.16, s: 0.12, c: 0.2, C: 0.24 };
const LOOPS = { strings: 1, solo: 1, ah: 1, oo: 1 };
const zoneOf = (m) => 30 + 3 * Math.round((m - 30) / 3);           // one sample every three semitones, bent by one at most
const bankOf = (I, vel, z) => (I.bank === 'piano' ? (vel >= 0.5 && z >= 42 ? 'hard' : 'soft') : I.bank);
const keyOf = (bank, z) => bank + z;

/** Every sample a cue can ask for (shift: semitones a boss phase may add). */
function samplesFor(id, shift) {
  const out = new Set(), cue = SCORE[id];
  for (const s in cue.sections) for (const b of cue.sections[s].bars) for (const e of b.ev) {
    if (e.drum) { out.add('drum-' + e.drum + '|0'); continue; }
    const I = INST[cue.strips[e.k].inst];
    for (let k = 0; k <= shift; k += 2) {
      const z = zoneOf(e.midi + k);
      if (I.bank === 'piano') { out.add('soft|' + z); if (e.vel > 0.44) out.add('hard|' + z); } else out.add(I.bank + '|' + z);
    }
  }
  return out;
}
const PRELOAD = ['title', 'village', 'field', 'skirmish', 'boss', 'hunt', 'high', 'low', 'resolve', 'hush'];

export function createBank() {
  const have = new Map(), order = [], queued = new Set();
  const bank = { have, bytes: 0, made: 0, ms: 0, worker: false, ready: null, total: 0 };
  const add = (key) => { if (!queued.has(key)) { queued.add(key); order.push(key); } };
  add('hall|0');
  for (const d of 'Oocudtks') add('drum-' + d + '|0');
  add('drum-C|0');
  for (const id of PRELOAD) {
    samplesFor(id, id === 'boss' ? 4 : 0).forEach(add);
    if (id === 'title') for (let z = 60; z <= 108; z += 3) add('glass|' + z);      // the hits
  }
  bank.total = order.length;
  const store = (key, ch, loop) => {
    const [b, z] = key.split('|');
    const buf = new AudioBuffer({ numberOfChannels: ch.length, length: ch[0].length, sampleRate: 32000 });
    ch.forEach((c, i) => buf.copyToChannel(c, i));
    have.set(b === 'hall' || b.startsWith('drum-') ? b : keyOf(b, +z), buf);
    bank.bytes += ch.length * ch[0].length * 4; bank.made++;
    if (b === 'hall' && bank.onHall) bank.onHall(buf);
  };
  let kit = null, gen = null, genKey = '', next = 0, done;
  bank.ready = new Promise((ok) => { done = ok; });
  /** Main-thread fallback: at most `ms` of work per call. */
  bank.pump = (ms) => {
    if (bank.worker || bank.made >= bank.total) return;
    if (!kit) kit = synthKit();
    const t0 = performance.now();
    while (performance.now() - t0 < ms) {
      if (!gen) { if (next >= order.length) return; genKey = order[next++]; const p = genKey.split('|'); gen = kit.make(p[0], +p[1]); }
      const s = gen.next();
      if (s.done) { gen = null; store(genKey, s.value.ch, s.value.loop); if (bank.made >= bank.total) done(); }
    }
    bank.ms += performance.now() - t0;
  };
  bank.start = (noWorker) => {
    if (noWorker || typeof Worker === 'undefined') return;
    let w = null, url = '';
    const giveUp = () => { if (!bank.worker) return; bank.worker = false; try { w.terminate(); } catch (e) { /* gone */ } next = 0; for (let i = order.length - 1; i >= 0; i--) { const [b, z] = order[i].split('|'); if (have.has(b === 'hall' || b.startsWith('drum-') ? b : keyOf(b, +z))) order.splice(i, 1); } };
    try {
      const src = 'const K=(' + synthKit.toString() + ')();onmessage=(e)=>{for(const key of e.data){const p=key.split("|"),g=K.make(p[0],+p[1]);let s;do{s=g.next();}while(!s.done);const v=s.value;postMessage({key,ch:v.ch,loop:v.loop},v.ch.map((c)=>c.buffer));}};';
      url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      w = new Worker(url);
      bank.worker = true;
      w.onerror = giveUp;
      w.onmessage = (e) => { store(e.data.key, e.data.ch, e.data.loop); if (bank.made === 1) URL.revokeObjectURL(url); if (bank.made >= bank.total) { w.terminate(); done(); } };
      w.postMessage(order);
    } catch (e) { bank.worker = false; }
  };
  return bank;
}

// -----------------------------------------------------------------------------
// 3. ENGINE
// -----------------------------------------------------------------------------
const LOOK = 0.35;
export const LIMITS = { voices: 36 };                            // sample voices: one source and one gain each
const PICKUP = 0.45;                                               // drum pick-up before a fight cue
const NO_CHORD = chord('Em');

/** ac: AudioContext or OfflineAudioContext. out: node to play into. opts.offline keeps nodes connected. */
export function createEngine(ac, out, bank, opts) {
  const offline = !!(opts && opts.offline);
  const E = { cur: null, want: { cue: null, night: false, heat: false, blaze: false, shift: 0 }, log: [], missed: 0, stolen: 0, peakVoices: 0, playing: 0, holdUntil: 0 };
  const gain = (v) => { const g = ac.createGain(); g.gain.value = v; return g; };

  // mix -> safety curve: straight up to 0.7, then bends and never passes 0.88
  const mix = gain(1), curve = new Float32Array(4097), safe = ac.createWaveShaper(), wetIn = gain(1), conv = ac.createConvolver(), wetOut = gain(0.8);
  for (let i = 0; i < 4097; i++) { const v = (i / 2048 - 1), a = Math.abs(v) * 2; curve[i] = Math.sign(v) * (a < 0.7 ? a : 0.7 + 0.18 * Math.tanh((a - 0.7) / 0.18)); }
  safe.curve = curve;
  const half = gain(0.5);                                          // the curve covers -2..2, so louder peaks still bend instead of clipping
  mix.connect(half); half.connect(safe); safe.connect(out);
  conv.normalize = false; wetIn.connect(conv); conv.connect(wetOut); wetOut.connect(mix);
  const setHall = (buf) => { try { conv.buffer = buf; } catch (e) { /* stay dry */ } };
  if (bank.have.has('hall')) setHall(bank.have.get('hall')); else bank.onHall = setHall;
  E.mix = mix; E.safe = safe;

  // ---- voices ----
  const voices = [];
  for (let i = 0; i < 72; i++) voices.push({ src: null, g: null, t: 0, off: 0, end: 0, prio: 0, on: false });
  function reap(now) {
    let n = 0;
    for (let i = 0; i < voices.length; i++) {
      const v = voices[i];
      if (!v.on) continue;
      if (v.end <= now) { v.on = false; if (!offline) { v.src.disconnect(); v.g.disconnect(); } v.src = v.g = null; } else n++;
    }
    E.playing = n;
  }
  /** A free voice at time t; if the limit is reached the least important one that is already letting go is hurried out. */
  function claim(t, prio) {
    let free = null, n = 0, victim = null, score = 1e9;
    for (let i = 0; i < voices.length; i++) {
      const v = voices[i];
      if (!v.on || v.end <= t) { if (!v.on && !free) free = v; continue; }
      n++;
      const s = v.prio * 4 + (v.off > t ? 6 + Math.min(4, v.off - t) : Math.max(0, v.end - t));
      if (v.t < t - 0.05 && s < score) { score = s; victim = v; }
    }
    if (n > E.peakVoices) E.peakVoices = n;
    if (n >= LIMITS.voices) {
      if (!victim || victim.prio > prio) return null;
      E.stolen++;
      victim.g.gain.cancelScheduledValues(t); victim.g.gain.setTargetAtTime(0, t, 0.02);
      try { victim.src.stop(t + 0.12); } catch (e) { /* already stopping */ }
      victim.end = t + 0.12; victim.off = t;
    }
    return free;
  }
  function note(strip, I, m, t, dur, vel) {
    const z = zoneOf(m), b = bankOf(I, vel, z);
    let buf = bank.have.get(keyOf(b, z));
    if (!buf && I.bank === 'piano') buf = bank.have.get(keyOf(b === 'hard' ? 'soft' : 'hard', z));
    if (!buf) { E.missed++; return; }
    const v = claim(t, I.prio);
    if (!v) { E.missed++; return; }
    const src = ac.createBufferSource(), g = ac.createGain(), rate = Math.pow(2, (m - z) / 12), a = Math.pow(vel, 1.35), P = g.gain, off = t + dur;
    src.buffer = buf; src.playbackRate.value = rate;
    const rel = I.rel * (E.cur && E.cur.cue.fight ? 0.55 : 1);       // fights are dry and quick: let go sooner
    let end = off + rel * 1.35;
    if (LOOPS[I.bank]) {
      const atk = Math.min(I.atk, dur * 0.6);
      src.loop = true;
      P.setValueAtTime(0, t);
      if (dur > 1.1) { P.linearRampToValueAtTime(a * 0.8, t + atk); P.linearRampToValueAtTime(a, t + Math.max(atk + 0.05, dur * 0.45)); P.linearRampToValueAtTime(a * 0.86, off); }   // long bows breathe
      else { P.linearRampToValueAtTime(a, t + atk); P.setValueAtTime(a, off); }
      src.start(t, ((m * 0.37 + t * 0.61) % 1) * buf.duration);
    } else {
      P.setValueAtTime(a, t);
      P.setValueAtTime(a, off);
      end = Math.min(end, t + buf.duration / rate);
      src.start(t);
    }
    P.setTargetAtTime(0, off, rel / 3.4);
    src.stop(end + 0.02);
    src.connect(g); g.connect(strip.in);
    v.src = src; v.g = g; v.t = t; v.off = off; v.end = end + 0.03; v.prio = I.prio; v.on = true;
  }
  function drum(strip, ch, t, vel) {
    const buf = bank.have.get('drum-' + ch);
    if (!buf) { E.missed++; return; }
    if (ch === 'C') t = Math.max(t - buf.duration, 0);              // a swell ends on its beat
    const v = claim(t, ch === 's' || ch === 'k' ? 1 : 4);
    if (!v) { E.missed++; return; }
    const src = ac.createBufferSource(), g = ac.createGain(), end = t + buf.duration;
    src.buffer = buf; g.gain.value = Math.pow(vel, 1.35) * DRUM_G[ch];
    src.connect(g); g.connect(strip.in); src.start(t);
    v.src = src; v.g = g; v.t = t; v.off = t; v.end = end; v.prio = ch === 's' || ch === 'k' ? 1 : 2; v.on = true;
  }

  // ---- decks ----
  function makeStrip(inst, layer, D, lv) {
    const I = INST[inst], s = { in: gain(lv), layer, inst, I, nodes: [] };
    let tail = s.in;
    if (I.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = I.lp; f.Q.value = -3.0103; tail.connect(f); tail = f; s.nodes.push(f); }   // Q is in dB: -3.01 is flat, 0 would peak
    const lev = gain(I.g), w = gain(I.wet);
    tail.connect(lev); s.nodes.push(lev, w);
    if (ac.createStereoPanner && I.pan) { const p = ac.createStereoPanner(); p.pan.value = I.pan; lev.connect(p); s.nodes.push(p); p.connect(inst === 'drums' ? D.drumBus : D.dry); p.connect(w); }
    else { lev.connect(inst === 'drums' ? D.drumBus : D.dry); lev.connect(w); }
    w.connect(inst === 'drums' ? D.drumWet : D.wet);
    return s;
  }
  function makeDeck(id, t, o) {
    const cue = SCORE[id], D = { cue, id, dry: gain(0), wet: gain(0), drumBus: gain(1), drumWet: gain(1), strips: [], lv: [], form: 0, sec: null, sid: '', bar: -1, idx: 0, barT: t, len: 0, tk: 1, shift: (o && o.shift) || 0,
      night: false, state: 'play', next: null, over: false, done: false, t0: t, killT: 0, barCount: 0, vol: 1, chordAt: null };
    D.dry.connect(mix); D.wet.connect(wetIn); D.drumBus.connect(D.dry); D.drumWet.connect(D.wet);
    const L = layersFor(cue);
    for (let i = 0; i < 5; i++) D.lv.push({ on: L[i], offAt: 0 });
    for (const s of cue.strips) D.strips.push(makeStrip(s.inst, s.layer, D, D.lv[s.layer].on ? 1 : 0));
    const v = level(cue), f = (o && o.fade) || 0.02;
    D.vol = v;
    for (const g of [D.dry, D.wet]) { g.gain.setValueAtTime(0, Math.max(0, t - 0.02)); g.gain.linearRampToValueAtTime(v, t + f); }
    decks.push(D);
    E.log.push({ t, ev: 'start', cue: id });
    return D;
  }
  const decks = [];
  E.decks = decks;
  const level = (cue) => LEVEL[cue.id] * (E.want.night && !cue.fight && !cue.once ? 0.8 : 1);
  function layersFor(cue) {
    const w = E.want;
    if (cue.once) return [true, true, true, true, true];
    if (cue.fight) return [true, true, true, w.heat, w.blaze];
    return [true, !w.night, true, w.heat, false];                    // at night the pulse sleeps; the bed and the tune stay
  }
  function retire(D, t, tc) {
    if (D.over) return;
    D.over = true;
    for (const g of [D.dry, D.wet]) g.gain.setTargetAtTime(0, t, tc);
    D.stopT = t + tc * 5; D.killT = D.stopT + 0.2;
    E.log.push({ t, ev: 'fade', cue: D.id });
  }
  function dispose(D) {
    if (offline) return;
    for (const s of D.strips) { s.in.disconnect(); for (const n of s.nodes) n.disconnect(); }
    D.dry.disconnect(); D.wet.disconnect(); D.drumBus.disconnect(); D.drumWet.disconnect();
  }
  /** Layers change on the bar line: up at once, down over two bars. */
  function setLayers(D, T, barLen) {
    const L = layersFor(D.cue);
    for (let i = 0; i < 5; i++) {
      const l = D.lv[i];
      if (L[i] === l.on) continue;
      l.on = L[i];
      l.offAt = l.on ? 0 : T + barLen * 2;
      for (const s of D.strips) {
        if (s.layer !== i) continue;
        const p = s.in.gain;
        p.cancelScheduledValues(T);
        if (l.on) p.setTargetAtTime(1, T, 0.03); else { p.setValueAtTime(1, T); p.linearRampToValueAtTime(0, l.offAt); }
      }
      E.log.push({ t: T, ev: l.on ? 'layer up' : 'layer down', layer: i, cue: D.id });
    }
    const v = level(D.cue);
    if (v !== D.vol && !D.over) { D.vol = v; D.dry.gain.setTargetAtTime(v, T, 1); D.wet.gain.setTargetAtTime(v, T, 1); }
  }
  /** Step to the next bar, which begins at time T. Returns false when the deck has nothing more to play. */
  function nextBar(D, T) {
    const cue = D.cue;
    if (D.state === 'play' && !D.over && D.leave && (D.leave.any || D.barCount % 4 === 0 || D.sec === null)) {
      const lv = D.leave; D.leave = null;
      if (cue.coda) { D.state = 'coda'; D.sid = cue.coda; D.sec = cue.sections[cue.coda]; D.bar = -1; D.after = lv.after; E.log.push({ t: T, ev: 'coda', cue: D.id }); }
      else {                                                         // calm to calm: the old bar rings on under the new one
        D.state = 'out'; const len = cue.beats * cue.spb;
        retire(D, T + len * 0.25, len * 0.4);
        if (E.cur === D) { E.cur = null; if (lv.after) begin(lv.after, T, lv.o); else E.holdUntil = T + 0.2; }
      }
    }
    if (!D.sec) { D.sid = cue.form[D.form]; D.sec = cue.sections[D.sid]; D.bar = -1; }
    if (++D.bar >= D.sec.bars.length) {
      if (D.state === 'coda' || (cue.once && D.form + 1 >= cue.form.length)) {
        E.log.push({ t: T, ev: 'end', cue: D.id });
        D.over = D.done = true; D.stopT = T; D.killT = T + 4;
        if (E.cur === D) { E.cur = null; if (D.after) begin(D.after.cue, T, { shift: D.after.shift }); else E.holdUntil = T + (cue.id === 'hush' ? 9 : cue.once ? 1.2 : 1.6); }
        return false;
      }
      D.form = (D.form + 1) % cue.form.length; D.sid = cue.form[D.form]; D.sec = cue.sections[D.sid]; D.bar = 0;
    }
    const b = D.sec.bars[D.bar];
    if (cue.fight && D.state === 'play' && D.shift !== E.want.shift && cue.id === 'boss') { D.shift = E.want.shift; E.log.push({ t: T, ev: 'key', shift: D.shift, cue: D.id }); }
    D.tk = cue.spb * b.rub * (cue.fight ? 1 - 0.015 * Math.min(4, D.shift > 0 ? D.shift : 0) : E.want.night && !cue.once ? 1.06 : 1);   // seconds per beat in this bar
    D.barT = T; D.len = cue.beats * D.tk; D.idx = 0; D.barCount++;
    if (D.state === 'play' && !D.over) setLayers(D, T, D.len);
    return true;
  }
  function runDeck(D, now) {
    if (D.done) return;
    const horizon = now + LOOK;
    for (let guard = 0; guard < 4000; guard++) {
      if (D.over && D.stopT !== undefined && D.barT > D.stopT) return;
      const ev = D.sec && D.bar >= 0 ? D.sec.bars[D.bar].ev : null;
      if (!ev || D.idx >= ev.length) {
        const T = ev ? D.barT + D.len : D.barT;
        if (T >= horizon) return;
        if (!nextBar(D, T < now - 0.25 ? now + 0.1 : T)) return;     // after a stall: pick up again on a bar line instead of rushing
        continue;
      }
      const e = ev[D.idx];
      let t = D.barT + e.s * D.tk;
      if (t >= horizon) return;
      D.idx++;
      if (t < now - 0.25 || (D.over && t > D.stopT)) continue;
      if (t < now) t = now + 0.002;
      const s = D.strips[e.k], l = D.lv[s.layer];
      if (!l.on && t > l.offAt) continue;
      if (e.drum) { if (t >= (D.muteFrom || 1e9) && t < D.muteTo) continue; drum(s, e.drum, t, e.vel); }
      else note(s, s.I, e.midi + D.shift, t, e.e * D.tk, e.vel);
    }
  }
  function begin(id, t, o) {
    const D = makeDeck(id, t, o);
    E.cur = D;
    return D;
  }
  /** First beat of deck D at or after time t (stays inside the bar, or the bar line). */
  function beatAfter(D, t) {
    if (!D.sec || D.bar < 0) return Math.max(t, D.barT);
    const step = D.cue.unit === 0.5 ? 2 * D.tk : D.tk, k = Math.ceil((t - D.barT) / step - 1e-6), b = D.barT + Math.max(0, k) * step;
    return b > D.barT + D.len - 1e-3 ? D.barT + D.len : b;
  }

  // ---- one-shot hits, on their own strips ----
  const H = { dry: gain(1), wet: gain(1), drumBus: null, drumWet: null }; H.drumBus = H.dry; H.drumWet = H.wet;
  H.dry.connect(mix); H.wet.connect(wetIn);
  const hs = {}; for (const n of ['glass', 'piano', 'choir', 'violins', 'drums', 'grit', 'cello']) hs[n] = makeStrip(n, 0, H, 1);
  const hNote = (inst, m, t, dur, vel) => note(hs[inst], INST[inst], m, t, dur, vel);
  /** Chord sounding at time t (pitch classes include the deck's transposition through `shift`). */
  function chordNow(t) {
    const D = E.cur;
    if (!D || !D.sec || D.bar < 0) return { c: NO_CHORD, shift: 0, scale: SCORE.field.scale };
    const b = D.sec.bars[D.bar], w = (t - D.barT) / D.tk;
    let c = b.chords[0].c; for (const s of b.chords) if (s.w <= w + 0.02) c = s.c;
    return { c, shift: D.shift, scale: D.cue.scale };
  }
  /** n-th chord tone counting up from `from`. */
  function tone(h, from, n) {
    let m = from;
    for (let i = 0, k = -1; i < 60; i++, m++) if (h.c.pcs.includes((((m - h.shift) % 12) + 12) % 12) && ++k === n) return m;
    return from;
  }
  const chordTones = (h, from, count) => { const out2 = []; for (let i = 0; i < count; i++) out2.push(tone(h, from, i)); return out2; };
  /** Nearest 16th if it is within 60 ms, else at once. */
  function snap(now) {
    const D = E.cur, soon = now + 0.004;
    if (!D || !D.sec) return soon;
    const q = D.tk / D.cue.unit / 4, k = Math.ceil((soon - D.barT) / q), g = D.barT + k * q;
    return g - now <= 0.06 && g >= soon ? g : soon;
  }
  const hits = {
    parry(now, o) {
      const t = snap(now), h = chordNow(t), n = Math.min(12, Math.max(1, (o && o.n) || 1)), m = tone(h, 72, HITS.parryLadder[Math.min(11, n - 1)]), v = 0.62 + 0.02 * n;
      hNote('glass', m, t, 1.1, v); hNote('piano', m, t, 0.7, v);
      if (o && o.perfect) { hNote('glass', tone(h, m + 1, 1), t + 0.07, 1.4, v * 0.9); hNote('piano', m - 12, t, 0.9, v); }
      if (n >= 6) hNote('violins', m > 86 ? m - 12 : m, t, 0.5, 0.42);
    },
    break(now) {
      const t = snap(now), h = chordNow(t), D = E.cur;
      for (const m of chordTones(h, 60, 4)) hNote('piano', m, t, 1.6, 0.85);
      hNote('grit', tone(h, 36, 0), t, 1.4, 0.85);
      drum(hs.drums, 'O', t, 1); drum(hs.drums, 'c', t, 0.95);
      if (D && D.cue.fight) { D.muteFrom = t + 0.03; D.muteTo = t + D.len * 0.5; D.drumBus.gain.setTargetAtTime(0, t + 0.03, 0.03); D.drumBus.gain.setTargetAtTime(1, D.muteTo, 0.01); }
    },
    stagger(now) {
      const t = snap(now), h = chordNow(t);
      for (const m of chordTones(h, 62, 3)) hNote('choir', m, t, 1.6, 0.66);
      hNote('cello', tone(h, 43, 0), t, 1.5, 0.7); drum(hs.drums, 'O', t, 0.9);
    },
    reprise(now, o) {
      const t = snap(now), h = chordNow(t), tier = Math.min(3, Math.max(1, (o && o.tier) || 1)), v = 0.74 + 0.07 * tier;
      for (const m of chordTones(h, 60, 2 + tier)) { hNote('piano', m, t, 1.5, v); }
      for (const m of chordTones(h, 67, 2)) hNote('violins', m, t, 0.7, v * 0.8);
      if (tier > 1) for (const m of chordTones(h, 62, 3)) hNote('choir', m, t, 1.2, 0.6);
      hNote('grit', tone(h, 36, 0), t, 1, v); drum(hs.drums, 'O', t, 1); if (tier > 1) drum(hs.drums, 'c', t, 0.9);
    },
    discover(now) {
      const t = Math.max(snap(now), now + 0.02), h = chordNow(t), third = tone(h, 76, 0), sc = h.scale.map((p) => (p + h.shift + 12) % 12), step = (m, d) => { do m += d; while (!sc.includes(((m % 12) + 12) % 12)); return m; };
      let low = third; for (let i = 0; i < 3; i++) low = step(low, -1);
      const spb = 0.62;
      for (const [b, k, d] of HITS.discover) { const m = k === 'up' ? step(third, 1) : k === 'fifth' ? low : third; hNote('piano', m, t + b * spb, d, 0.62); hNote('glass', m + 12, t + b * spb, d, 0.44); }
      for (const m of chordTones(h, 60, 3)) hNote('choir', m, t + 0.1, 2.2, 0.4);
    },
    quest(now) {
      const t = snap(now), h = chordNow(t);
      for (const [b, k, d] of HITS.quest) { const m = tone(h, 67, k); hNote('piano', m, t + b * 0.42, d, 0.62); hNote('glass', m + 12, t + b * 0.42, d, 0.42); }
      for (const m of chordTones(h, 55, 3)) hNote('choir', m, t + 0.42, 1.8, 0.44);
      hNote('cello', tone(h, 43, 0), t + 0.42, 1.8, 0.5);
    },
    pickup(now, o) {
      const t = o.at, q = PICKUP / 3;
      drum(hs.drums, 'o', t - q * 2, 0.7); drum(hs.drums, 'o', t - q, 0.85); drum(hs.drums, 'u', t - q * 0.5, 0.95);
      drum(hs.drums, 'O', t, 1);
    },
  };
  /** Play a named hit. Returns false if the name is unknown. */
  E.hit = (name, now, o) => { if (!hits[name]) return false; hits[name](now, o); return true; };

  // ---- cue changes ----
  /** The fight is won: cut to the coda on the next beat, then the major ending in the fight's own key. */
  E.win = (now) => {
    const D = E.cur;
    E.log.push({ t: now, ev: 'win' });
    if (!D || !D.cue.fight) { if (D) { retire(D, now, 0.25); E.cur = null; } begin('resolve', now + 0.05, { shift: 0 }); return; }
    if (D.state !== 'play') { D.after = D.after || resolveFor(D); return; }
    const T = beatAfter(D, now + LOOK + 0.01);
    D.state = 'coda'; D.leave = null; D.sid = D.cue.coda; D.sec = D.cue.sections[D.cue.coda]; D.bar = -1; D.barT = T; D.idx = 0; D.len = 0; D.after = resolveFor(D);
    if (D.muteTo > T) { D.muteFrom = 0; D.muteTo = 0; }
    D.waitT = T;
    E.log.push({ t: T, ev: 'coda', cue: D.id });
  };
  const TONIC = { hunt: 0, boss: 2, skirmish: 4 };
  function resolveFor(D) { let s = (TONIC[D.id] + D.shift - 4) % 12; if (s > 5) s -= 12; if (s < -6) s += 12; return { cue: 'resolve', shift: s }; }
  /** All members down: everything stops, one piano is left. */
  E.fall = (now) => { const D = E.cur; if (D && D.id === 'hush') return; if (D) { retire(D, now, 0.35); E.cur = null; } begin('hush', now + 0.9, { fade: 0.02 }); };

  let pend = null, pendT = 0, lastNow = -1;
  E.advance = (now) => {
    const dt = lastNow < 0 ? 0 : now - lastNow; lastNow = now;
    if (!offline && E.log.length > 80) E.log.splice(0, 40);
    reap(now);
    const w = E.want, D = E.cur;
    if (!D) { if (w.cue && now >= E.holdUntil - LOOK) { begin(w.cue, Math.max(now + 0.1, E.holdUntil), { shift: w.cue === 'boss' ? w.shift : 0, fade: SCORE[w.cue].fight ? 0.02 : 0.5 }); pend = null; } }
    else if (D.id === w.cue || !w.cue) { pend = null; if (D.leave && w.cue) D.leave = null; }
    else if (!(D.cue.once && !SCORE[w.cue].fight && D.id !== 'hush') && D.state === 'play') {
      if (pend !== w.cue) { pend = w.cue; pendT = 0; } else pendT += dt;
      const to = SCORE[w.cue], urgent = to.fight || w.cue === 'title' || D.id === 'title' || D.id === 'hush';
      if (pendT >= (to.fight ? 0.15 : D.cue.fight ? 0.5 : urgent ? 0.1 : 2)) {
        if (urgent) {
          const T = to.fight ? beatAfter(D, now + PICKUP + 0.06) : now + 0.6;
          if (to.fight) hits.pickup(now, { at: T });
          retire(D, T - 0.4, 0.13);
          begin(w.cue, T, { shift: w.cue === 'boss' ? w.shift : 0, fade: to.fight ? 0.02 : 0.4 });
          pend = null;
        } else if (!D.leave) D.leave = D.cue.coda ? { any: true, after: null } : { any: false, after: w.cue, o: { fade: D.len || 1 } };
        else if (!D.cue.coda) D.leave.after = w.cue;
      }
    }
    for (let i = decks.length - 1; i >= 0; i--) {
      const d = decks[i];
      if (d.over && now > d.killT) { dispose(d); decks.splice(i, 1); continue; }
      if (d.waitT) { if (d.waitT >= now + LOOK) continue; d.waitT = 0; }
      if (!(d.over && d.stopT < now)) runDeck(d, now);
    }
  };
  E.stop = (now) => { if (E.cur) { retire(E.cur, now, 0.2); E.cur = null; } };
  return E;
}
// Cue levels: exploration sits under the wind and the footsteps, fights stand up.
const LEVEL = { title: 1, village: 0.86, field: 0.92, high: 0.96, low: 1, skirmish: 0.8, hunt: 0.8, boss: 0.78, resolve: 0.95, hush: 1.5 };

// -----------------------------------------------------------------------------
// 4. GAME SIDE
// -----------------------------------------------------------------------------
const S = { eng: null, bank: null, ac: null, broken: false, wired: false, t0: 0, pollT: 0, forced: null, boss: false, bossPhase: 0, hunt: false, enraged: false, cadence: 0, heatT: 0, wonT: 0 };

function guard(fn) { try { fn(); } catch (err) { if (!S.broken) { S.broken = true; console.warn('[score] switched off:', err); try { if (S.eng) S.eng.stop(S.ac.currentTime); } catch (e) { /* nothing to stop */ } } } }
const live = () => !S.broken && S.eng && S.ac.state === 'running' && !(G.settings && !(G.settings.music > 0));
const doHit = (name, o) => { if (live()) guard(() => S.eng.hit(name, S.ac.currentTime, o)); };

function wire() {
  S.wired = true;
  // timed defence
  on('defence:parry', (p) => { p = p || {}; doHit('parry', { n: p.cadence, perfect: !!p.perfect }); });
  on('defence:cadence', (p) => { S.cadence = (p && p.n) | 0; });
  on('defence:reprise', (p) => { const t = p && p.tier; doHit('reprise', { tier: typeof t === 'number' ? t : t && t.at >= 10 ? 3 : t && t.at >= 6 ? 2 : 1 }); S.heatT = 5; });
  // hunt (names re-emitted by index.js if the hunt code uses others)
  on('hunt:start', () => { S.hunt = true; S.enraged = false; });
  on('hunt:enrage', (p) => { S.enraged = !!(p ? p.on !== false : true); });
  on('hunt:break', () => { doHit('break'); S.heatT = Math.max(S.heatT, 6); });
  on('hunt:stagger', () => { doHit('stagger'); S.heatT = Math.max(S.heatT, 8); });
  on('hunt:end', (p) => { const was = S.hunt, r = p && p.result; S.hunt = false; S.enraged = false; if (was && r !== 'fail' && r !== 'lost' && r !== 'flee' && r !== 'left' && r !== 'cancel') win(); });
  // bosses
  on('boss:start', () => { S.boss = true; S.bossPhase = 0; });
  on('boss:phase', (p) => { S.bossPhase = Math.max(0, Math.min(3, (p && p.phase) | 0)); doHit('stagger'); });
  on('boss:defeated', () => { S.boss = false; S.bossPhase = 0; win(); });
  on('boss:reset', () => { S.boss = false; S.bossPhase = 0; });
  // the rest of the game
  on('party:wiped', () => { S.hunt = false; S.boss = false; S.enraged = false; S.cadence = 0; if (live()) guard(() => S.eng.fall(S.ac.currentTime)); });
  on('game:start', () => { S.hunt = false; S.boss = false; S.bossPhase = 0; S.enraged = false; S.cadence = 0; S.heatT = 0; S.wonT = 0; S.forced = null; });
  on('quest:completed', () => { if (!S.eng || !S.eng.cur || S.eng.cur.id !== 'resolve') doHit('quest'); });
  for (const ev of ['shard:collected', 'waypoint:activated', 'shrine:solved']) on(ev, () => { if (!inFight()) doHit('discover'); });
  on('enemy:killed', (p) => { if (p && p.elite && !p.boss && S.eng && S.eng.cur && S.eng.cur.cue.fight) doHit('break'); });
}
const inFight = () => S.boss || S.hunt || !!(G.combat && G.combat.inCombat);
function win() { S.wonT = 7; if (live()) guard(() => S.eng.win(S.ac.currentTime)); }

/** Which cue and which layers the game asks for right now. Writes eng.want; allocates nothing. */
function think(dt) {
  const w = S.eng.want, mode = G.mode, env = G.env || {}, bossNow = S.boss || !!(G.boss && G.boss.active);
  if (S.heatT > 0 && mode === 'play') S.heatT -= dt;
  if (S.wonT > 0) S.wonT -= dt;                                      // the fight flag lingers a few seconds: let the ending finish
  let cue;
  if (S.forced) cue = S.forced;
  else if (mode === 'title' || mode === 'boot') cue = CUE_FOR.title;
  else if (mode === 'dead') cue = CUE_FOR.dead;
  else if (bossNow) cue = CUE_FOR.boss;
  else if (S.hunt) cue = CUE_FOR.hunt;
  else if (G.combat && G.combat.inCombat && S.wonT <= 0) cue = CUE_FOR.combat;
  else if (env.inVillage) cue = CUE_FOR.village;
  else cue = CUE_FOR.biome[env.biome] || 'field';
  const fight = SCORE[cue].fight;
  w.cue = cue;
  w.night = !fight && !!G.time && G.time.phase === 'night';
  w.heat = fight ? S.cadence >= 3 || S.heatT > 0 || S.enraged : !!G.player && G.player.state === 'glide';
  w.blaze = fight && (S.cadence >= 6 || S.enraged);
  w.shift = Math.min(4, S.bossPhase * 2);
}

export function init() {
  if (S.wired || typeof window === 'undefined') return;
  guard(wire);
}
/** Once per frame, before audio.update, in every mode. */
export const dbgLog = () => S.eng && S.eng.log;
export function late(dt) {
  if (S.broken || !S.wired) return;
  guard(() => {
    if (!S.eng) {
      const a = G.sys.audio, port = a && a.musicPort ? a.musicPort() : null;
      if (!port || !port.ac || !port.dry) return;                    // sound is not unlocked yet
      S.ac = port.ac;
      S.bank = createBank(); S.bank.start();
      S.eng = createEngine(port.ac, port.dry, S.bank);
      S.t0 = performance.now();
    }
    if (S.bank.made < S.bank.total) {
      S.bank.pump(3);
      // the title and the hits need about 60 samples; wait for them, not for everything
      if (S.bank.made < Math.min(START_AT, S.bank.total)) return;
    }
    if (S.ac.state !== 'running') return;
    if (G.settings && !(G.settings.music > 0)) { if (S.eng.cur) S.eng.stop(S.ac.currentTime); S.eng.advance(S.ac.currentTime); S.eng.want.cue = null; return; }
    S.pollT -= dt;
    if (S.pollT <= 0) { S.pollT = 0.1; think(0.1); }
    S.eng.advance(S.ac.currentTime);
  });
}
const START_AT = 70;

/** True while this score is in charge, so the older generated music stays silent. */
export function musicOn() { return !S.broken && !!S.eng && (S.bank.made >= START_AT || performance.now() - S.t0 < 9000); }
/** Id of the cue that is playing, or null. With an argument: force that cue (null = automatic again). */
export function cue(id) {
  if (id !== undefined) S.forced = id && SCORE[id] ? id : null;
  return S.eng && S.eng.cur ? S.eng.cur.id : null;
}
/** Highest layer that is sounding (0-4), -1 when silent. */
export function layer() {
  const D = S.eng && S.eng.cur; if (!D) return -1;
  for (let i = 4; i >= 0; i--) if (D.lv[i].on && D.strips.some((s) => s.layer === i)) return i;
  return -1;
}
/** Musical one-shot: 'parry' {n, perfect}, 'reprise' {tier}, 'break', 'stagger', 'discover', 'quest', 'win', 'fall'. */
export function hit(name, o) {
  if (name === 'win') return win();
  if (name === 'fall') { if (live()) guard(() => S.eng.fall(S.ac.currentTime)); return; }
  doHit(name, o);
}
/** For the debug console and the test page. */
export function status() {
  const e = S.eng, b = S.bank;
  return { broken: S.broken, cue: cue(), layer: layer(), section: e && e.cur ? e.cur.sid + ':' + (e.cur.bar + 1) : null, voices: e ? e.playing : 0, peakVoices: e ? e.peakVoices : 0, stolen: e ? e.stolen : 0, missed: e ? e.missed : 0,
    samples: b ? b.made + '/' + b.total : '0', megabytes: b ? +(b.bytes / 1048576).toFixed(1) : 0, worker: !!(b && b.worker), want: e ? Object.assign({}, e.want) : null };
}
