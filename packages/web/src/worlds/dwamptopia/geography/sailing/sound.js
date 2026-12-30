// =============================================================================
// sea/sound.js — sea sounds made in code (WebAudio), into the shared effects bus; silent until audio runs. say(name, x, z, vol)
// =============================================================================
import { G } from '../../../../core.js';
import * as audio from '../../../../audio/audio.js';

let buf = null;
function noise(ac) { if (buf && buf.sampleRate === ac.sampleRate) return buf; const n = ac.sampleRate, b = ac.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (buf = b); }
function tone(s, type, f0, f1, len, vol, at = 0, attack = 0.01) { const t = s.t + at, o = s.ac.createOscillator(), e = s.ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(vol, t + attack); e.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(e); e.connect(s.g); o.start(t); o.stop(t + len + 0.03); }
function hiss(s, f0, f1, len, vol, at = 0, q = 0.8, type = 'bandpass', attack = 0.02) { const t = s.t + at, n = s.ac.createBufferSource(), b = s.ac.createBiquadFilter(), e = s.ac.createGain(); n.buffer = noise(s.ac); n.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + len); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(vol, t + attack); e.gain.exponentialRampToValueAtTime(0.0001, t + len); n.connect(b); b.connect(e); e.connect(s.g); n.start(t, Math.random() * 0.5); n.stop(t + len + 0.03); }
const VOICES = {
  come(s) { hiss(s, 300, 1300, 0.9, 0.3, 0, 0.7); [392, 494, 587, 784].forEach((f, i) => tone(s, 'triangle', f, f * 1.003, 0.7, 0.13, 0.15 + i * 0.11)); },
  step(s) { tone(s, 'sine', 190, 90, 0.16, 0.4); tone(s, 'triangle', 420, 260, 0.07, 0.12, 0.01); hiss(s, 700, 300, 0.25, 0.12, 0.05); },
  wash(s) { hiss(s, 520, 260, 0.9, 0.13, 0, 0.6, 'bandpass', 0.35); },
  bump(s) { tone(s, 'sine', 130, 60, 0.22, 0.5); hiss(s, 900, 300, 0.2, 0.2); },
  // the Glasstide: a held breath of frost, then glass notes that climb away from the hero
  freeze(s) { hiss(s, 5200, 1500, 0.55, 0.16, 0, 1.2); [740, 988, 1175, 1480, 1976, 2349].forEach((f, i) => { tone(s, 'sine', f, f * 0.997, 0.65, 0.11, 0.05 + i * 0.065, 0.004); tone(s, 'sine', f * 2.76, f * 2.75, 0.2, 0.03, 0.05 + i * 0.065, 0.003); }); tone(s, 'sine', 110, 165, 0.5, 0.22, 0, 0.1); },
  crack(s) { for (const at of [0, 0.09, 0.31]) { hiss(s, 3400, 700, 0.07, 0.5, at, 2, 'bandpass', 0.002); tone(s, 'square', 900 - at * 900, 180, 0.05, 0.07, at, 0.002); } tone(s, 'sine', 95, 52, 0.5, 0.3, 0.02); },
  melt(s) { hiss(s, 900, 260, 0.8, 0.25, 0, 0.7); for (let i = 0; i < 4; i++) tone(s, 'sine', 520 + i * 130, 1050 + i * 160, 0.09, 0.12, 0.12 + i * 0.13); },
  cup(s) { tone(s, 'sine', 520, 880, 0.14, 0.24); tone(s, 'sine', 700, 1180, 0.2, 0.22, 0.16); tone(s, 'sine', 1180, 940, 0.16, 0.12, 0.34); hiss(s, 1400, 700, 0.18, 0.06, 0.1); },
};
export function say(name, x, z, vol = 0.6) {
  const o = audio.sfxOut && audio.sfxOut(); if (!o || !VOICES[name]) return;
  const p = G.player.pos, k = vol * Math.max(0, 1 - Math.hypot(x - p.x, z - p.z) / 50); if (k < 0.02) return;
  const g = o.ac.createGain(); g.gain.value = k; g.connect(o.out); VOICES[name]({ ac: o.ac, g, t: o.ac.currentTime + 0.005 }); setTimeout(() => g.disconnect(), 2600);
}
