// monsters/heights/sound.js — the voices of the heights, made in code (WebAudio) into the shared effects bus.
// cry(kind, event, x, z): event is idle, warn, tell, blow, hurt or fall.
import { G } from '../../../../../core.js';
import * as audio from '../../../../../audio/audio.js';

let buf = null;
function noise(ac) { if (!buf || buf.sampleRate !== ac.sampleRate) { buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return buf; }
/** One note: f a list of [seconds, hertz]. */
function note(s, type, f, len, vol, { cut = 0, vib = 0, hz = 6, at = 0 } = {}) {
  const { ac, g } = s, t = s.t + at, o = ac.createOscillator(), e = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f[0][1], t); for (let i = 1; i < f.length; i++) o.frequency.exponentialRampToValueAtTime(Math.max(20, f[i][1]), t + f[i][0]);
  e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.06, len * 0.25)); e.gain.setValueAtTime(vol, t + len * 0.5); e.gain.exponentialRampToValueAtTime(0.0001, t + len);
  if (vib) { const l = ac.createOscillator(), d = ac.createGain(); l.frequency.value = hz; d.gain.value = f[0][1] * vib; l.connect(d); d.connect(o.frequency); l.start(t); l.stop(t + len); }
  let last = o; if (cut) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = cut; o.connect(q); last = q; }
  last.connect(e); e.connect(g); o.start(t); o.stop(t + len + 0.03);
}
function air(s, f0, f1, len, vol, { q = 1, type = 'bandpass', at = 0 } = {}) {
  const { ac, g } = s, t = s.t + at, n = ac.createBufferSource(), b = ac.createBiquadFilter(), e = ac.createGain(); n.buffer = noise(ac); n.loop = true;
  b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + len);
  e.gain.setValueAtTime(vol, t); e.gain.exponentialRampToValueAtTime(0.0001, t + len); n.connect(b); b.connect(e); e.connect(g); n.start(t, Math.random() * 0.5); n.stop(t + len + 0.03);
}
const thud = (s, p = 1, v = 0.6) => { note(s, 'sine', [[0, 120 * p], [0.2, 38]], 0.26, v); air(s, 420, 120, 0.2, 0.3, { type: 'lowpass' }); };
const bells = (s, f, n, v = 0.14, gap = 0.06) => { for (let i = 0; i < n; i++) note(s, 'sine', [[0, f * (1 + i * 0.26)], [0.3, f * (1 + i * 0.26) * 0.99]], 0.32, v, { at: i * gap }); };
const drone = (s, f, len, v) => { for (const m of [1, 1.5, 2.01]) note(s, 'sawtooth', [[0, f * m * 0.8], [0.12, f * m], [len, f * m * 0.94]], len, v, { cut: 1300, vib: 0.012, hz: 7 }); };

const VOICE = {
  skirlsack: {
    idle: (s) => note(s, 'square', [[0, 330], [0.1, 392], [0.3, 294]], 0.32, 0.06, { cut: 1200 }), warn: (s) => drone(s, 147, 0.9, 0.1), tell: (s) => { drone(s, 110, 0.7, 0.09); air(s, 300, 900, 0.7, 0.12); },
    blow: (s) => { drone(s, 196, 0.45, 0.16); air(s, 900, 300, 0.35, 0.3); }, hurt: (s) => note(s, 'square', [[0, 520], [0.12, 260]], 0.14, 0.12, { cut: 1500 }),
    fall: (s) => { note(s, 'sawtooth', [[0, 420], [1.3, 70]], 1.35, 0.16, { cut: 1100, vib: 0.06, hz: 13 }); air(s, 1500, 200, 1.2, 0.16); },
  },
  stonelull: {
    idle: (s) => note(s, 'sine', [[0, 230], [0.5, 262], [1, 208]], 1.05, 0.16, { vib: 0.02, hz: 4 }), warn: (s) => note(s, 'triangle', [[0, 180], [0.3, 240], [0.7, 170]], 0.75, 0.25, { vib: 0.04, hz: 9 }), tell: (s) => note(s, 'sine', [[0, 200], [0.8, 420]], 0.85, 0.2, { vib: 0.02 }),
    blow: (s) => thud(s, 0.9, 0.7), hurt: (s) => note(s, 'sine', [[0, 460], [0.16, 300]], 0.2, 0.25), fall: (s) => { note(s, 'sine', [[0, 420], [0.5, 520], [1.4, 150]], 1.45, 0.24, { vib: 0.03, hz: 5 }); thud(s, 0.7, 0.4); },
  },
  glissel: {
    idle: (s) => { note(s, 'sine', [[0, 880], [0.12, 1180], [0.3, 940]], 0.32, 0.1); }, warn: (s) => { air(s, 2600, 4200, 0.5, 0.2, { q: 5 }); note(s, 'triangle', [[0, 500], [0.4, 760]], 0.45, 0.14); }, tell: (s) => bells(s, 900, 4, 0.08, 0.1),
    blow: (s) => { air(s, 4800, 1500, 0.45, 0.32, { q: 2 }); note(s, 'sine', [[0, 700], [0.3, 300]], 0.3, 0.12); }, hurt: (s) => note(s, 'triangle', [[0, 980], [0.14, 620]], 0.16, 0.2), fall: (s) => { note(s, 'triangle', [[0, 900], [0.9, 240]], 0.95, 0.2, { vib: 0.04, hz: 8 }); bells(s, 1200, 5, 0.07, 0.09); },
  },
  hushcap: {
    idle: (s) => { air(s, 1800, 900, 0.25, 0.08); note(s, 'sine', [[0, 540], [0.1, 640]], 0.12, 0.08); }, warn: (s) => { air(s, 500, 2400, 0.7, 0.18); }, tell: (s) => { for (let i = 0; i < 3; i++) note(s, 'sine', [[0, 420 + i * 90], [0.12, 520 + i * 110]], 0.14, 0.16, { at: i * 0.2 }); },
    blow: (s) => { air(s, 3200, 500, 0.4, 0.45, { q: 0.6 }); note(s, 'triangle', [[0, 620], [0.2, 260]], 0.24, 0.2); }, hurt: (s) => { note(s, 'sine', [[0, 760], [0.12, 520]], 0.14, 0.24); air(s, 2400, 900, 0.1, 0.2); }, fall: (s) => { note(s, 'sine', [[0, 700], [0.2, 820], [0.9, 260]], 0.95, 0.24, { vib: 0.05, hz: 9 }); air(s, 1600, 300, 0.9, 0.2); },
  },
  tottercairn: {
    idle: (s) => { for (let i = 0; i < 2; i++) note(s, 'triangle', [[0, 260 + i * 70], [0.05, 170]], 0.07, 0.22, { at: i * 0.13 }); }, warn: (s) => { for (let i = 0; i < 6; i++) note(s, 'triangle', [[0, 200 + i * 55], [0.05, 150 + i * 40]], 0.07, 0.3, { at: i * 0.09 }); }, tell: (s) => { note(s, 'sawtooth', [[0, 70], [0.7, 105]], 0.75, 0.14, { cut: 420, vib: 0.08, hz: 14 }); },
    blow: (s) => { thud(s, 1, 0.75); for (let i = 0; i < 4; i++) note(s, 'triangle', [[0, 330 - i * 40], [0.05, 160]], 0.07, 0.3, { at: 0.05 + i * 0.07 }); }, hurt: (s) => note(s, 'triangle', [[0, 420], [0.06, 230]], 0.09, 0.4), fall: (s) => { for (let i = 0; i < 9; i++) note(s, 'triangle', [[0, 380 - i * 24], [0.06, 150]], 0.08, 0.3, { at: i * i * 0.012 + i * 0.05 }); thud(s, 0.8, 0.5); },
  },
  floehold: {
    idle: (s) => { note(s, 'sawtooth', [[0, 62], [0.8, 48]], 1.0, 0.16, { cut: 300, vib: 0.05, hz: 5 }); note(s, 'sine', [[0, 1500], [0.2, 900]], 0.22, 0.05, { at: 0.4 }); }, warn: (s) => { note(s, 'sawtooth', [[0, 58], [0.4, 88], [1.4, 46]], 1.5, 0.34, { cut: 520, vib: 0.04, hz: 8 }); air(s, 900, 200, 1.2, 0.2); }, tell: (s) => { note(s, 'sawtooth', [[0, 52], [1, 96]], 1.05, 0.24, { cut: 460, vib: 0.06, hz: 12 }); bells(s, 700, 5, 0.06, 0.16); },
    blow: (s) => { thud(s, 0.6, 0.95); air(s, 5200, 900, 0.6, 0.4, { q: 1.5 }); bells(s, 1300, 4, 0.06, 0.05); }, hurt: (s) => { air(s, 4200, 2000, 0.1, 0.35, { q: 3 }); note(s, 'triangle', [[0, 240], [0.1, 130]], 0.13, 0.3); }, fall: (s) => { note(s, 'sawtooth', [[0, 92], [2, 30]], 2.1, 0.34, { cut: 480, vib: 0.05, hz: 6 }); for (let i = 0; i < 4; i++) air(s, 5200, 700, 0.35, 0.3, { q: 1.5, at: i * 0.3 }); thud(s, 0.5, 0.9); },
  },
  twirlsam: {
    idle: (s) => { for (let i = 0; i < 5; i++) air(s, 700 + i * 90, 500, 0.07, 0.12, { at: i * 0.08 }); }, warn: (s) => { for (let i = 0; i < 10; i++) air(s, 500 + i * 120, 400 + i * 100, 0.06, 0.2, { at: i * 0.075 - i * i * 0.002 }); note(s, 'triangle', [[0, 300], [0.6, 620]], 0.65, 0.14); }, tell: (s) => note(s, 'triangle', [[0, 340], [0.7, 980]], 0.75, 0.18, { vib: 0.08, hz: 16 }),
    blow: (s) => { air(s, 2200, 500, 0.35, 0.35); note(s, 'triangle', [[0, 900], [0.3, 200]], 0.32, 0.2, { vib: 0.1, hz: 24 }); }, hurt: (s) => { note(s, 'triangle', [[0, 640], [0.08, 420]], 0.1, 0.3); air(s, 3000, 1500, 0.06, 0.2); }, fall: (s) => { note(s, 'triangle', [[0, 1000], [1.2, 180]], 1.25, 0.2, { vib: 0.12, hz: 13 }); for (let i = 0; i < 8; i++) air(s, 900 - i * 60, 400, 0.07, 0.18, { at: i * 0.05 + i * i * 0.016 }); },
  },
  thunderloaf: {
    idle: (s) => { air(s, 160, 90, 0.7, 0.35, { type: 'lowpass' }); note(s, 'sine', [[0, 190], [0.2, 230], [0.5, 170]], 0.52, 0.1); }, warn: (s) => { air(s, 220, 70, 1.1, 0.7, { type: 'lowpass' }); note(s, 'sawtooth', [[0, 82], [0.8, 58]], 0.85, 0.2, { cut: 360, vib: 0.1, hz: 11 }); }, tell: (s) => { note(s, 'sine', [[0, 150], [0.7, 330]], 0.75, 0.2); for (let i = 0; i < 5; i++) air(s, 5200, 3000, 0.03, 0.2, { at: 0.1 + i * 0.13, q: 3 }); },
    blow: (s) => { air(s, 5200, 300, 0.45, 0.5, { q: 0.5 }); thud(s, 0.7, 0.6); }, hurt: (s) => { note(s, 'sine', [[0, 380], [0.14, 250]], 0.17, 0.26); air(s, 900, 400, 0.12, 0.2); }, fall: (s) => { note(s, 'sine', [[0, 330], [0.25, 390], [1.2, 120]], 1.25, 0.24, { vib: 0.04, hz: 6 }); air(s, 2600, 1200, 1.3, 0.2, { q: 0.5 }); },
  },
  galleoon: {
    idle: (s) => { note(s, 'triangle', [[0, 196], [0.4, 294], [1.2, 247]], 1.3, 0.2, { vib: 0.02, hz: 6 }); }, warn: (s) => { for (const m of [1, 1.5]) note(s, 'sawtooth', [[0, 92 * m], [0.15, 110 * m], [1.3, 104 * m]], 1.4, 0.2, { cut: 800, vib: 0.01, hz: 5 }); }, tell: (s) => { air(s, 260, 900, 1, 0.3); note(s, 'triangle', [[0, 220], [0.8, 440]], 0.9, 0.18, { vib: 0.03, hz: 9 }); },
    blow: (s) => { thud(s, 0.6, 0.9); air(s, 1600, 260, 0.6, 0.45); for (let i = 0; i < 3; i++) note(s, 'square', [[0, 520 - i * 90], [0.04, 260]], 0.06, 0.08, { at: i * 0.06, cut: 1800 }); }, hurt: (s) => note(s, 'triangle', [[0, 430], [0.15, 280]], 0.2, 0.32), fall: (s) => { note(s, 'triangle', [[0, 392], [0.5, 523], [2.1, 110]], 2.2, 0.28, { vib: 0.04, hz: 5 }); air(s, 1200, 160, 1.8, 0.3); thud(s, 0.5, 0.7); },
  },
};
export const hasVoice = (kind, ev) => !!(VOICE[kind] && VOICE[kind][ev]);
export function cry(kind, ev, x, z, vol = 0.55) {
  const v = VOICE[kind] && VOICE[kind][ev], o = v && audio.sfxOut && audio.sfxOut(); if (!o) return;
  const p = G.player.pos, k = vol * Math.max(0, 1 - Math.hypot(x - p.x, z - p.z) / 50); if (k < 0.02) return;
  const g = o.ac.createGain(); g.gain.value = k; g.connect(o.out); v({ ac: o.ac, g, t: o.ac.currentTime + 0.005 }); setTimeout(() => g.disconnect(), 2600);
}
