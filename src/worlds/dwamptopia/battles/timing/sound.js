// The sounds of the answer combo, made in code like all the others: a ring when a blow is turned, hits that climb a scale, a heavy last blow.
// They play on top of the ordinary hit sounds, through the effects volume.
import { G } from '../../../../core.js';

const SCALE = [0, 3, 5, 7, 10, 12];                       // semitones: each hit a step up
let noise = null;
const bus = () => { const a = G.sys.audio; return a && a.sfxOut ? a.sfxOut() : null; };

function tone(b, t, type, f0, f1, dur, vol, atk = 0.003) {
  const o = b.ac.createOscillator(), g = b.ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(0.0008, t + atk + dur);
  o.connect(g); g.connect(b.out); o.start(t); o.stop(t + atk + dur + 0.02);
  o.onended = () => { o.disconnect(); g.disconnect(); };
}
function hiss(b, t, type, f0, f1, q, dur, vol, atk = 0.002) {
  if (!noise || noise.sampleRate !== b.ac.sampleRate) { noise = b.ac.createBuffer(1, b.ac.sampleRate, b.ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = b.ac.createBufferSource(), f = b.ac.createBiquadFilter(), g = b.ac.createGain();
  s.buffer = noise; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(0.0008, t + atk + dur);
  s.connect(f); f.connect(g); g.connect(b.out); s.start(t, Math.random() * 0.8); s.stop(t + atk + dur + 0.02);
  s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
}
const play = (fn) => { const b = bus(); if (b) try { fn(b, b.ac.currentTime + 0.005); } catch (err) { /* no sound is no reason to stop */ } };

/** The parry that opens the combo: a long clear bell over the short knock the parry always has. */
export function ring(perfect) {
  play((b, t) => {
    const v = perfect ? 0.72 : 0.44, d = perfect ? 1.05 : 0.6;
    tone(b, t, 'sine', 1568, 1566, d, 0.16 * v); tone(b, t, 'sine', 1573, 1571, d * 0.9, 0.09 * v);          // two close tones beat against each other
    tone(b, t, 'sine', 4322, 4318, d * 0.45, 0.05 * v); tone(b, t, 'sine', 8470, 8460, d * 0.2, 0.025 * v);
    hiss(b, t, 'highpass', 6000, 3500, 0.7, 0.05, 0.2 * v);
    if (perfect) hiss(b, t + 0.06, 'bandpass', 500, 3200, 0.8, 0.4, 0.07, 0.3);                              // the air drawn in
  });
}
/** Hit number n (0 first) of the combo. beat: the press came right as the last one landed. */
export function hit(n, beat) {
  play((b, t) => {
    const f = 330 * 2 ** (SCALE[Math.min(n, SCALE.length - 1)] / 12), v = 0.8 + n * 0.07;
    tone(b, t, 'sine', 170 + n * 12, 62, 0.13, 0.42 * v, 0.001);
    hiss(b, t, 'bandpass', 2600 + n * 350, 900, 0.9, 0.09, 0.34 * v);
    tone(b, t, 'triangle', f, f * 0.995, 0.2, 0.17 * v);
    if (beat) { tone(b, t, 'sine', f * 4, f * 4, 0.35, 0.09); tone(b, t + 0.03, 'sine', f * 6, f * 6, 0.3, 0.05); }
  });
}
/** Drawn in before the last blow. */
export function gather(dur) { play((b, t) => { hiss(b, t, 'bandpass', 300, 2600, 1.2, 0.05, 0.16, Math.max(0.08, dur)); tone(b, t, 'triangle', 110, 220, 0.05, 0.1, Math.max(0.08, dur)); }); }
/** The last blow. */
export function last(grand) {
  play((b, t) => {
    const v = grand ? 1 : 0.7, d = grand ? 0.9 : 0.45;
    hiss(b, t, 'highpass', 5200, 1800, 0.7, 0.05, 0.36 * v, 0.001);
    tone(b, t, 'sine', 150, 34, d, 0.6 * v, 0.001); tone(b, t, 'triangle', 92, 40, d * 0.6, 0.3 * v, 0.001);
    hiss(b, t + 0.01, 'lowpass', 2400, 120, 0.8, d, 0.4 * v);
    for (const [k, f] of [330, 495, 660, 990].entries()) if (grand || k < 2) tone(b, t + 0.03 + k * 0.012, 'triangle', f, f, d * 1.2, 0.08 * v);
  });
}
