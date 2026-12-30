// =============================================================================
// shapes/sound.js — creature sounds made in code (WebAudio), into the shared effects bus; silent until audio runs.
// say(name, x, z, { pitch, vol }): name is one of VOICES. pitch 1 is a middling animal, lower is bigger.
// =============================================================================
import { G } from '../../../../core.js';
import * as audio from '../../../../audio/audio.js';

let buf = null;
function noise(ac) {
  if (buf && buf.sampleRate === ac.sampleRate) return buf;
  const n = ac.sampleRate, b = ac.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  return (buf = b);
}
/** One swept tone: f is a list of [seconds, hertz]. */
function tone(s, type, f, len, vol, { cut = 0, vib = 0, hz = 6, at = 0 } = {}) {
  const { ac, g } = s, t = s.t + at, o = ac.createOscillator(), e = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f[0][1], t);
  for (let i = 1; i < f.length; i++) o.frequency.exponentialRampToValueAtTime(Math.max(20, f[i][1]), t + f[i][0]);
  e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.05, len * 0.2)); e.gain.setValueAtTime(vol, t + len * 0.55); e.gain.exponentialRampToValueAtTime(0.0001, t + len);
  if (vib) { const l = ac.createOscillator(), d = ac.createGain(); l.frequency.value = hz; d.gain.value = f[0][1] * vib; l.connect(d); d.connect(o.frequency); l.start(t); l.stop(t + len); }
  if (cut) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = cut; o.connect(q); q.connect(e); } else o.connect(e);
  e.connect(g); o.start(t); o.stop(t + len + 0.03);
}
function hiss(s, f0, f1, len, vol, { q = 1, type = 'bandpass', at = 0 } = {}) {
  const { ac, g } = s, t = s.t + at, n = ac.createBufferSource(), b = ac.createBiquadFilter(), e = ac.createGain(); n.buffer = noise(ac); n.loop = true;
  b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + len);
  e.gain.setValueAtTime(vol, t); e.gain.exponentialRampToValueAtTime(0.0001, t + len); n.connect(b); b.connect(e); e.connect(g); n.start(t, Math.random() * 0.5); n.stop(t + len + 0.03);
}
const VOICES = {
  howl(s, p) { const f = 300 * p; for (const [m, v] of [[1, 0.3], [1.005, 0.2], [2, 0.06]]) tone(s, m === 2 ? 'sine' : 'triangle', [[0, f * 0.6 * m], [0.35, f * m], [1.1, f * 1.12 * m], [1.7, f * 0.7 * m]], 1.75, v, { vib: 0.012, hz: 5 }); hiss(s, 700 * p, 400 * p, 1.4, 0.05); },
  growl(s, p) { tone(s, 'sawtooth', [[0, 95 * p], [0.5, 60 * p]], 0.55, 0.3, { cut: 700 * p, vib: 0.2, hz: 27 }); hiss(s, 500 * p, 240 * p, 0.5, 0.16); },
  snap(s, p) { tone(s, 'sawtooth', [[0, 190 * p], [0.12, 80 * p]], 0.14, 0.22, { cut: 1200 }); hiss(s, 2600 * p, 900 * p, 0.05, 0.4, { at: 0.09 }); },
  claw(s) { hiss(s, 3800, 900, 0.17, 0.3, { q: 0.8 }); },
  whoosh(s, p) { hiss(s, 380 * p, 1500 * p, 0.34, 0.24, { q: 0.7 }); },
  boing(s, p) { tone(s, 'sine', [[0, 210 * p], [0.09, 460 * p], [0.24, 270 * p]], 0.26, 0.34, { vib: 0.08, hz: 22 }); },
  squelch(s, p) { tone(s, 'sine', [[0, 330 * p], [0.1, 130 * p]], 0.13, 0.3); hiss(s, 1100 * p, 320 * p, 0.11, 0.2, { q: 2 }); },
  gulp(s, p) { for (let i = 0; i < 3; i++) tone(s, 'sine', [[0, (150 + i * 40) * p], [0.13, (380 + i * 90) * p]], 0.15, 0.28, { at: i * 0.12 }); },
  grunt(s, p) { tone(s, 'sawtooth', [[0, 130 * p], [0.1, 170 * p], [0.26, 90 * p]], 0.28, 0.26, { cut: 620 * p, vib: 0.1, hz: 21 }); hiss(s, 420 * p, 200 * p, 0.2, 0.2, { type: 'lowpass' }); },
  bellow(s, p) { tone(s, 'sawtooth', [[0, 110 * p], [0.25, 165 * p], [1.1, 85 * p]], 1.15, 0.3, { cut: 760 * p, vib: 0.03, hz: 9 }); tone(s, 'triangle', [[0, 56 * p], [0.25, 82 * p], [1.1, 45 * p]], 1.15, 0.3); },
  honk(s, p) { tone(s, 'square', [[0, 280 * p], [0.12, 330 * p], [0.3, 240 * p]], 0.32, 0.13, { cut: 1500 }); tone(s, 'sine', [[0, 560 * p], [0.3, 470 * p]], 0.3, 0.14); },
  croak(s, p) { tone(s, 'sawtooth', [[0, 150 * p], [0.4, 105 * p]], 0.42, 0.26, { cut: 1100, vib: 0.3, hz: 33 }); },
  chirp(s, p) { for (let i = 0; i < 3; i++) tone(s, 'sine', [[0, 760 * p], [0.07, (1050 + i * 140) * p]], 0.09, 0.2, { at: i * 0.1 }); },
  whistle(s, p) { tone(s, 'sine', [[0, 620 * p], [0.3, 980 * p], [0.75, 700 * p]], 0.8, 0.22, { vib: 0.015, hz: 7 }); hiss(s, 1900 * p, 1500 * p, 0.6, 0.05, { q: 4 }); },
  stomp(s, p) { tone(s, 'sine', [[0, 120 * p], [0.2, 36]], 0.26, 0.6); hiss(s, 420, 120, 0.2, 0.3, { type: 'lowpass' }); },
  pad(s, p) { tone(s, 'sine', [[0, 105 * p], [0.08, 50]], 0.1, 0.3); hiss(s, 1100, 600, 0.05, 0.1); },
};
export function say(name, x, z, { pitch = 1, vol = 0.5 } = {}) {
  const v = VOICES[name], o = v && audio.sfxOut && audio.sfxOut(); if (!o) return;
  const p = G.player.pos, k = vol * Math.max(0, 1 - Math.hypot(x - p.x, z - p.z) / 45); if (k < 0.02) return;
  const g = o.ac.createGain(); g.gain.value = k; g.connect(o.out); v({ ac: o.ac, g, t: o.ac.currentTime + 0.005 }, pitch); setTimeout(() => g.disconnect(), 2400);
}
