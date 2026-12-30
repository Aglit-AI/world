// kevins/sound.js: the slime factory, made in code (WebAudio). A gulp of water, a round belly at work, the pop, and a small fanfare for a Tong.
import { G } from '../../../../core.js';
import * as audio from '../../../../audio/audio.js';

let hiss = null;
function noise(ac) { if (hiss && hiss.sampleRate === ac.sampleRate) return hiss; const n = ac.sampleRate, b = ac.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (hiss = b); }
function env(s, len, o) { const e = s.ac.createGain(), at = s.t + (o.at || 0); e.gain.setValueAtTime(0.0001, at); e.gain.exponentialRampToValueAtTime(o.v || 0.3, at + (o.rise || 0.006)); e.gain.exponentialRampToValueAtTime(0.0001, at + len); e.connect(s.g); return [e, at]; }
function tone(s, f, len, o = {}) { const [e, at] = env(s, len, o), a = s.ac.createOscillator(); a.type = o.type || 'sine'; a.frequency.setValueAtTime(f, at); if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, at + len); a.connect(e); a.start(at); a.stop(at + len + 0.03); }
function air(s, f, len, o = {}) { const [e, at] = env(s, len, o), n = s.ac.createBufferSource(), b = s.ac.createBiquadFilter(); n.buffer = noise(s.ac); b.type = o.type || 'bandpass'; b.Q.value = o.q || 1; b.frequency.setValueAtTime(f, at); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, at + len); n.connect(b); b.connect(e); n.start(at, Math.random() * 0.5); n.stop(at + len + 0.03); }
const PLAY = {
  gulp: (s) => { for (const [at, f] of [[0, 170], [0.17, 210], [0.33, 260]]) tone(s, f, 0.14, { at, to: f * 2.1, v: 0.35 }); air(s, 700, 0.4, { v: 0.12, to: 300 }); },
  chug: (s) => { tone(s, 88, 0.16, { to: 58, v: 0.5 }); air(s, 420, 0.12, { v: 0.2, to: 900 }); tone(s, 640, 0.05, { at: 0.13, v: 0.07, type: 'triangle' }); },
  swell: (s) => { tone(s, 130, 0.75, { to: 430, v: 0.22, rise: 0.3, type: 'triangle' }); air(s, 900, 0.7, { v: 0.12, rise: 0.4, to: 2600 }); },
  pop: (s) => { tone(s, 240, 0.13, { to: 980, v: 0.6 }); air(s, 1500, 0.07, { v: 0.4 }); tone(s, 330, 0.3, { at: 0.07, to: 520, v: 0.16 }); air(s, 260, 0.6, { at: 0.03, to: 140, v: 0.22, type: 'lowpass' }); },
  boing: (s) => { tone(s, 210, 0.2, { to: 560, v: 0.28 }); },
  clunk: (s) => { tone(s, 190, 0.09, { to: 110, v: 0.45, type: 'triangle' }); air(s, 2300, 0.04, { v: 0.25 }); tone(s, 1240, 0.35, { at: 0.03, v: 0.06 }); },
  wheeze: (s) => { air(s, 1100, 0.55, { to: 240, v: 0.24, rise: 0.05 }); tone(s, 300, 0.45, { to: 120, v: 0.14, type: 'triangle' }); },
  plop: (s) => { tone(s, 420, 0.12, { to: 130, v: 0.4 }); for (const at of [0.2, 0.32, 0.41]) tone(s, 380 + at * 700, 0.06, { at, to: 900, v: 0.12 }); },
  munch: (s) => { for (const at of [0, 0.14, 0.28]) { air(s, 1300, 0.07, { at, v: 0.3, to: 600 }); tone(s, 160, 0.06, { at, v: 0.2 }); } },
  pfft: (s) => { air(s, 2600, 1.5, { to: 700, v: 0.32, q: 2 }); for (let i = 0; i < 9; i++) tone(s, 520 + (i % 2) * 260 - i * 18, 0.13, { at: i * 0.15, to: 760 - i * 30, v: 0.14, type: 'triangle' }); },
  tong: (s) => { const n = [523.25, 659.25, 783.99, 659.25, 1046.5]; n.forEach((f, i) => { const at = i * 0.13 + (i === 4 ? 0.06 : 0), l = i === 4 ? 1.1 : 0.22; tone(s, f, l, { at, v: 0.26, type: 'triangle', rise: 0.012 }); tone(s, f / 2, l, { at, v: 0.16 }); tone(s, f * 3, l * 0.6, { at, v: 0.04 }); }); },
};
export function sound(name, x, z, vol = 0.5, far = 34) {
  const o = audio.sfxOut && audio.sfxOut(); if (!o) return; const p = G.player.pos, v = vol * Math.max(0, 1 - Math.hypot(x - p.x, z - p.z) / far); if (v < 0.015) return;
  const g = o.ac.createGain(); g.gain.value = v; g.connect(o.out); PLAY[name]({ ac: o.ac, g, t: o.ac.currentTime }); setTimeout(() => g.disconnect(), 2500);
}
