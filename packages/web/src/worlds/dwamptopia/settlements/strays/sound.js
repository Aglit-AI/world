// strays/sound.js: the voices of Kaya and Toro, made in code into the game's own effects; silent until sound runs.
import { G } from '../../../../core.js';
import * as audio from '../../../../audio/audio.js';

let buf = null;
function noise(ac) { if (buf && buf.sampleRate === ac.sampleRate) return buf; buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return buf; }
/** A throat: a buzzing tone through two moving mouth shapes. hz, and f1, f2 (the mouth), are lists of points over the length. */
function voice(s, hz, f1, f2, at, len, vol, { type = 'sawtooth', q = 5, rough = 0, on = 0.03 } = {}) {
  const t = s.t + at, o = s.ac.createOscillator(), e = s.ac.createGain(), line = (p, l) => { p.setValueAtTime(l[0], t); for (let i = 1; i < l.length; i++) p.exponentialRampToValueAtTime(l[i], t + len * i / (l.length - 1)); };
  o.type = type; line(o.frequency, hz); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(vol, t + Math.min(on, len * 0.4)); e.gain.setValueAtTime(vol, t + len * 0.55); e.gain.exponentialRampToValueAtTime(0.0001, t + len);
  for (const [f, k] of [[f1, 1], [f2, 0.45]]) { const b = s.ac.createBiquadFilter(), g = s.ac.createGain(); b.type = 'bandpass'; b.Q.value = q; line(b.frequency, f); g.gain.value = k; o.connect(b); b.connect(g); g.connect(e); }
  if (rough) { const l = s.ac.createOscillator(), d = s.ac.createGain(); l.frequency.value = rough; d.gain.value = hz[0] * 0.12; l.connect(d); d.connect(o.frequency); l.start(t); l.stop(t + len); }
  e.connect(s.g); o.start(t); o.stop(t + len + 0.02);
}
function air(s, f0, f1, at, len, vol, q = 1, on = 0.02, type = 'bandpass') {
  const n = s.ac.createBufferSource(), f = s.ac.createBiquadFilter(), e = s.ac.createGain(), t = s.t + at; n.buffer = noise(s.ac); n.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
  e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(vol, t + Math.min(on, len * 0.8)); e.gain.exponentialRampToValueAtTime(0.0001, t + len); n.connect(f); f.connect(e); e.connect(s.g); n.start(t, Math.random() * 0.5); n.stop(t + len + 0.02);
}
const V = {
  woof: (s) => { const k = 0.95 + Math.random() * 0.12; voice(s, [210 * k, 330 * k, 170 * k], [420, 820, 480], [1100, 1500, 1000], 0, 0.17, 0.8, { q: 3, rough: 52, on: 0.012 }); air(s, 900, 420, 0, 0.09, 0.3, 1.2, 0.008); },
  wuff: (s) => { voice(s, [170, 240, 150], [380, 560, 380], [900, 1100, 850], 0, 0.13, 0.45, { q: 3, rough: 44, on: 0.015 }); air(s, 600, 350, 0, 0.1, 0.16, 1); },
  whine: (s) => { voice(s, [620, 880, 700, 520], [900, 1200, 900], [2200, 2500, 2000], 0, 0.5, 0.35, { type: 'triangle', q: 2 }); },
  yelp: (s) => { voice(s, [700, 1250, 640], [1100, 1700, 900], [2400, 2900, 2000], 0, 0.16, 0.6, { type: 'triangle', q: 2, on: 0.01 }); voice(s, [780, 1050, 560], [1000, 1400, 900], [2300, 2600, 1900], 0.24, 0.22, 0.32, { type: 'triangle', q: 2 }); },
  sniff: (s) => { for (let i = 0; i < 4; i++) air(s, 1700, 2600, i * 0.17, 0.09, 0.14, 1.5, 0.03); },
  pant: (s) => { for (let i = 0; i < 4; i++) { air(s, 1200, 1700, i * 0.26, 0.1, 0.07, 1.4, 0.04); air(s, 1500, 900, i * 0.26 + 0.12, 0.11, 0.09, 1.4, 0.04); } },
  munch: (s) => { for (let i = 0; i < 7; i++) air(s, 900 + Math.random() * 500, 500, i * 0.31 + Math.random() * 0.05, 0.07, 0.2, 2.5, 0.008); },
  scratch: (s) => { for (let i = 0; i < 12; i++) air(s, 2300, 1500, i * 0.09, 0.05, 0.08, 1.5, 0.01); },
  mew: (s) => { const k = 0.95 + Math.random() * 0.14; voice(s, [480 * k, 690 * k, 640 * k, 430 * k], [500, 1150, 1000, 520], [2100, 2500, 1900, 1100], 0, 0.55, 0.42, { q: 4, on: 0.06 }); },
  chirp: (s) => { voice(s, [430, 520, 760], [700, 900, 1200], [1900, 2200, 2500], 0, 0.26, 0.3, { q: 3, rough: 27, on: 0.03 }); },
  purr: (s) => { for (let r = 0; r < 3; r++) for (const [at, up] of [[0, 1], [0.52, 0]]) { const n = 12; for (let i = 0; i < n; i++) air(s, up ? 150 : 115, up ? 110 : 85, r * 1.05 + at + i * 0.04, 0.035, 0.75 * Math.sin(Math.PI * (i + 1) / (n + 1)), 2, 0.008); } },
  hiss: (s) => { air(s, 4200, 5400, 0, 0.75, 0.34, 0.7, 0.05); air(s, 2300, 2900, 0, 0.6, 0.12, 1.2, 0.05); },
  bop: (s) => { air(s, 1500, 3200, 0, 0.09, 0.2, 1, 0.05); voice(s, [230, 120], [300, 200], [600, 400], 0.09, 0.08, 0.6, { type: 'triangle', q: 1, on: 0.004 }); },
  lick: (s) => { for (let i = 0; i < 4; i++) air(s, 2600, 1900, i * 0.45, 0.13, 0.07, 1.6, 0.05); },
  pat: (s) => { air(s, 420, 240, 0, 0.07, 0.25, 1, 0.006); },
};
export function say(what, x, z, vol = 0.5, far = 40) {
  const v = V[what], o = v && audio.sfxOut(); if (!o) return; const p = G.player.pos, k = vol * Math.max(0, 1 - Math.hypot(x - p.x, z - p.z) / far) ** 1.4; if (k < 0.01) return;
  const g = o.ac.createGain(); g.gain.value = k; let out = g; if (o.ac.createStereoPanner) { const c = G.cam ? G.cam.yaw || 0 : 0, a = Math.atan2(x - p.x, z - p.z) - c, d = Math.hypot(x - p.x, z - p.z); out = o.ac.createStereoPanner(); out.pan.value = Math.max(-0.6, Math.min(0.6, -Math.sin(a) * 0.6 * Math.min(1, d / 5))); g.connect(out); }
  out.connect(o.out); v({ ac: o.ac, g, t: o.ac.currentTime + 0.005 }); setTimeout(() => { g.disconnect(); out.disconnect(); }, 4500);
}
