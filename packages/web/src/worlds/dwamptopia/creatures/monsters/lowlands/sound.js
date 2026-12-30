// monsters/lowlands/sound.js — their voices, made in code (WebAudio) into the shared effects bus; silent until audio runs.
import { G } from '../../../../../core.js';
import * as audio from '../../../../../audio/audio.js';

let buf = null;
function noise(ac) {
  if (buf && buf.sampleRate === ac.sampleRate) return buf;
  buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}
/** A swept note: hz is [from, to] or [from, middle, to]. */
function note(s, type, hz, at, len, vol, { cut = 0, wob = 0, rate = 7 } = {}) {
  const o = s.ac.createOscillator(), e = s.ac.createGain(), t = s.t + at; o.type = type;
  o.frequency.setValueAtTime(hz[0], t); for (let i = 1; i < hz.length; i++) o.frequency.exponentialRampToValueAtTime(hz[i], t + len * i / (hz.length - 1));
  e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.04, len * 0.25)); e.gain.exponentialRampToValueAtTime(0.0001, t + len);
  if (wob) { const l = s.ac.createOscillator(), d = s.ac.createGain(); l.frequency.value = rate; d.gain.value = hz[0] * wob; l.connect(d); d.connect(o.frequency); l.start(t); l.stop(t + len); }
  let out = o; if (cut) { const f = s.ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; o.connect(f); out = f; }
  out.connect(e); e.connect(s.g); o.start(t); o.stop(t + len + 0.02);
}
function air(s, f0, f1, at, len, vol, q = 1, rise = 0.02) {
  const n = s.ac.createBufferSource(), f = s.ac.createBiquadFilter(), e = s.ac.createGain(), t = s.t + at; n.buffer = noise(s.ac); n.loop = true;
  f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
  e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(vol, t + Math.min(rise, len * 0.9)); e.gain.exponentialRampToValueAtTime(0.0001, t + len);
  n.connect(f); f.connect(e); e.connect(s.g); n.start(t, Math.random() * 0.5); n.stop(t + len + 0.02);
}
// Each: see (it notices you), warn(length of the warning, attack id), fall.
const V = {
  lillop: {
    see: (s) => { note(s, 'sine', [420, 760, 600], 0, 0.16, 0.3); note(s, 'sine', [560, 980], 0.15, 0.12, 0.24); },
    warn: (s, d, id) => (id === 'skid' ? note(s, 'sine', [300, 900], 0, d, 0.22, { wob: 0.05, rate: 16 }) : note(s, 'sine', [700, 380, 820], 0, Math.min(d, 0.5), 0.2)),
    fall: (s) => { note(s, 'sine', [900, 260], 0, 0.2, 0.3); air(s, 900, 300, 0.12, 0.22, 0.25, 2); for (let i = 0; i < 3; i++) note(s, 'sine', [500 + i * 170, 900 + i * 200], 0.2 + i * 0.07, 0.07, 0.14); },
  },
  tottereed: {
    see: (s) => { for (let i = 0; i < 3; i++) note(s, 'triangle', [260 - i * 30, 190], i * 0.09, 0.07, 0.3); note(s, 'triangle', [520, 700, 480], 0.3, 0.3, 0.2, { wob: 0.03, rate: 11 }); },
    warn: (s, d) => { note(s, 'sawtooth', [150, 330], 0, d, 0.12, { cut: 900, wob: 0.06, rate: 19 }); air(s, 1800, 3200, 0, d, 0.06, 3, d * 0.8); },
    fall: (s) => { for (let i = 0; i < 4; i++) { note(s, 'triangle', [340 - i * 55, 150], i * 0.12, 0.06, 0.3); air(s, 2200, 700, i * 0.12, 0.05, 0.2); } note(s, 'sine', [130, 50], 0.55, 0.25, 0.4); },
  },
  mirebellow: {
    see: (s) => { note(s, 'sawtooth', [150, 210, 140], 0, 0.5, 0.2, { cut: 800, wob: 0.03 }); note(s, 'sawtooth', [225, 315, 210], 0, 0.5, 0.12, { cut: 900 }); },
    warn: (s, d) => { air(s, 300, 1500, 0, d, 0.3, 1.4, d * 0.85); note(s, 'sawtooth', [110, 260], 0, d, 0.12, { cut: 700, wob: 0.04 }); },
    fall: (s) => { for (const m of [1, 1.26, 1.5]) note(s, 'sawtooth', [230 * m, 90 * m, 45 * m], 0, 1.0, 0.13, { cut: 900, wob: 0.02 }); air(s, 900, 200, 0.1, 0.9, 0.16); },
  },
  ferrygrudge: {
    see: (s) => { note(s, 'sawtooth', [90, 130, 80], 0, 0.9, 0.3, { cut: 600, wob: 0.05, rate: 13 }); for (let i = 0; i < 3; i++) note(s, 'triangle', [190 - i * 25, 90], 0.1 + i * 0.22, 0.12, 0.35, { cut: 900 }); },
    warn: (s, d, id) => { if (id === 'muster') { for (let i = 0; i < 4; i++) note(s, 'triangle', [900, 700], i * 0.16, 0.12, 0.22); return; } note(s, 'sawtooth', [70, 120], 0, d, 0.26, { cut: 520, wob: 0.1, rate: 17 }); air(s, 700, 420, 0, d, 0.12, 6, d * 0.7); },
    fall: (s) => { note(s, 'sawtooth', [150, 95, 45], 0, 1.4, 0.3, { cut: 600, wob: 0.05 }); for (let i = 0; i < 5; i++) note(s, 'triangle', [230 - i * 28, 80], 0.2 + i * 0.17, 0.12, 0.3); air(s, 1200, 200, 0.7, 0.8, 0.22); },
  },
  quernling: {
    see: (s) => { air(s, 380, 700, 0, 0.35, 0.35, 5); note(s, 'sine', [330, 520, 440], 0.2, 0.2, 0.24); },
    warn: (s, d) => { for (let i = 0; i < 5; i++) air(s, 300 + i * 110, 420 + i * 130, i * d / 5, d / 5, 0.1 + i * 0.06, 6); },
    fall: (s) => { note(s, 'sine', [520, 210], 0, 0.3, 0.26); for (let i = 0; i < 6; i++) note(s, 'triangle', [310, 200], 0.2 + 0.34 * (1 - Math.pow(0.72, i)) * 1.6, 0.06, 0.3 * Math.pow(0.8, i)); },
  },
  ashkite: {
    see: (s) => { note(s, 'sine', [980, 1450, 1200], 0, 0.28, 0.2, { wob: 0.02, rate: 12 }); air(s, 700, 1600, 0, 0.3, 0.14, 1); },
    warn: (s, d, id) => (id === 'stoop' ? (note(s, 'sine', [1700, 760], 0, d, 0.16), air(s, 2600, 700, 0, d, 0.16, 2, d * 0.8)) : (note(s, 'triangle', [600, 1100], 0, d, 0.13), air(s, 900, 2600, 0, d, 0.12, 2, d * 0.7))),
    fall: (s) => { note(s, 'sine', [1300, 900, 300], 0, 0.75, 0.2, { wob: 0.08, rate: 14 }); air(s, 1500, 350, 0, 0.8, 0.18); },
  },
  flintpeck: {
    see: (s) => { for (let i = 0; i < 3; i++) { air(s, 4200, 3000, i * 0.09, 0.03, 0.4, 3); note(s, 'square', [760 + i * 90, 640], i * 0.09, 0.05, 0.1, { cut: 2400 }); } },
    warn: (s, d, id) => { const n = id === 'strike' ? 6 : 2; for (let i = 0; i < n; i++) air(s, 3600 + i * 150, 5200, i * d / n, 0.07, 0.3, 2); note(s, 'square', [420, 820], 0, d, 0.07, { cut: 1800 }); },
    fall: (s) => { note(s, 'square', [900, 420, 520, 210], 0, 0.42, 0.13, { cut: 1900 }); air(s, 4200, 1200, 0.34, 0.12, 0.35, 2); note(s, 'triangle', [300, 120], 0.36, 0.12, 0.3); },
  },
  whorlbore: {
    see: (s) => { air(s, 250, 1300, 0, 0.45, 0.35, 3, 0.3); note(s, 'triangle', [180, 520], 0.1, 0.35, 0.16, { wob: 0.12, rate: 24 }); },
    warn: (s, d) => { note(s, 'triangle', [160, 620], 0, d, 0.17, { wob: 0.16, rate: 22 }); air(s, 300, 1500, 0, d, 0.2, 4, d * 0.8); },
    fall: (s) => { note(s, 'triangle', [640, 130], 0, 0.8, 0.2, { wob: 0.2, rate: 11 }); note(s, 'sine', [210, 90], 0.6, 0.2, 0.35); air(s, 900, 250, 0.55, 0.35, 0.22); },
  },
  lintelgrim: {
    see: (s) => { note(s, 'sawtooth', [62, 88, 55], 0, 1.3, 0.34, { cut: 420, wob: 0.03 }); for (let i = 0; i < 5; i++) air(s, 500 - i * 60, 160, 0.1 + i * 0.16, 0.14, 0.3, 2); },
    warn: (s, d, id) => { note(s, 'sawtooth', [55, id === 'glare' ? 170 : 85], 0, d, 0.3, { cut: 480, wob: 0.05, rate: 15 }); air(s, 200, id === 'glare' ? 2200 : 420, 0, d, 0.26, 2, d * 0.8); },
    fall: (s) => { note(s, 'sawtooth', [110, 60, 34], 0, 1.3, 0.34, { cut: 420 }); for (let i = 0; i < 8; i++) { air(s, 620 - i * 45, 130, 0.2 + i * 0.14, 0.16, 0.42, 1.4); note(s, 'sine', [130 - i * 8, 42], 0.2 + i * 0.14, 0.16, 0.36); } },
  },
};
export function say(kind, what, x, z, a, b) {
  const v = V[kind] && V[kind][what], o = v && audio.sfxOut(); if (!o) return;
  const p = G.player.pos, k = 0.5 * Math.max(0, 1 - Math.hypot(x - p.x, z - p.z) / 42); if (k < 0.02) return;
  const g = o.ac.createGain(); g.gain.value = k; g.connect(o.out); v({ ac: o.ac, g, t: o.ac.currentTime + 0.005 }, a, b); setTimeout(() => g.disconnect(), 2600);
}
