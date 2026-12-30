// hours/sound.js — the voices of the hour bell, made in code (WebAudio): a low bell with a long tail that the wind carries off, paper
// folding, a small chime when a double unfolds. Plays into the shared effects bus; silent until the player has touched the page.
import { G } from '../../../../core.js';
import { sfxOut } from '../../../../audio/audio.js';
let hiss = null;
function out(x, z, vol, far = 60) {
  const o = sfxOut(); if (!o) return null;
  const p = G.player.pos, v = vol * Math.max(0, 1 - Math.hypot(x - p.x, z - p.z) / far); if (v < 0.01) return null;
  const g = o.ac.createGain(); g.gain.value = v; g.connect(o.out); return { ac: o.ac, g, t: o.ac.currentTime + 0.005 };
}
function tone(s, f, len, v, at = 0, bend = 1, rise = 0.006) {
  const a = s.ac.createOscillator(), e = s.ac.createGain(), t = s.t + at; a.frequency.setValueAtTime(f, t); a.frequency.exponentialRampToValueAtTime(f * bend, t + len);
  e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(v, t + rise); e.gain.exponentialRampToValueAtTime(0.0001, t + len); a.connect(e); e.connect(s.g); a.start(t); a.stop(t + len + 0.05);
}
function paper(s, f, len, v, at = 0) {
  if (!hiss || hiss.sampleRate !== s.ac.sampleRate) { hiss = s.ac.createBuffer(1, s.ac.sampleRate, s.ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const n = s.ac.createBufferSource(), b = s.ac.createBiquadFilter(), e = s.ac.createGain(), t = s.t + at; n.buffer = hiss; n.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.1;
  e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(v, t + len * 0.3); e.gain.exponentialRampToValueAtTime(0.0001, t + len); n.connect(b); b.connect(e); e.connect(s.g); n.start(t, Math.random() * 0.5); n.stop(t + len + 0.05);
}
/** The Long Note: hum, tierce, quint and nominal of one low bell, each dying at its own pace, the pitch sagging as it leaves. */
export function long(x, z) { const s = out(x, z, 0.9); if (!s) return; tone(s, 98, 6.4, 0.3, 0, 0.985, 0.02); tone(s, 196, 5.6, 0.26, 0, 0.99); tone(s, 233.1, 4.2, 0.12, 0, 0.992); tone(s, 294, 3, 0.09); tone(s, 392, 2.2, 0.1); tone(s, 791, 0.7, 0.05); paper(s, 420, 5, 0.03, 0.4); }
export function fold(x, z) { const s = out(x, z, 0.7, 40); if (!s) return; for (let i = 0; i < 4; i++) paper(s, 2400 - i * 380, 0.09, 0.2, i * 0.085); tone(s, 880, 0.5, 0.06, 0.36); }
export function unfold(x, z) { const s = out(x, z, 0.8, 45); if (!s) return; for (let i = 0; i < 4; i++) paper(s, 1200 + i * 420, 0.1, 0.2, i * 0.1); [587.3, 698.5, 880].forEach((f, i) => tone(s, f, 1.1, 0.09, 0.42 + i * 0.13)); }
export function away(x, z) { const s = out(x, z, 0.5, 40); if (!s) return; paper(s, 1900, 0.35, 0.14); tone(s, 440, 0.8, 0.05, 0.1, 0.8); }
const PITCH = [523.3, 659.3, 440, 587.3, 392, 493.9];
export function bell(x, z, n) { const s = out(x, z, 0.9, 70), f = PITCH[n % 6]; if (!s) return; tone(s, f, 2.6, 0.24); tone(s, f * 1.19, 1.7, 0.1); tone(s, f * 2.01, 1.1, 0.1); tone(s, f * 3.02, 0.4, 0.05); tone(s, f / 2, 3, 0.12); }
export function won(x, z) { const s = out(x, z, 0.8, 70); if (!s) return; [523.3, 587.3, 784, 880, 1174.7].forEach((f, i) => { tone(s, f, 1.6, 0.13, 0.35 + i * 0.16); tone(s, f * 2, 0.6, 0.03, 0.35 + i * 0.16); }); }
export function no() { const p = G.player.pos, s = out(p.x, p.z, 0.4); if (!s) return; tone(s, 165, 0.16, 0.2, 0, 0.9); tone(s, 156, 0.2, 0.16, 0.12, 0.85); }
export function tick() { const p = G.player.pos, s = out(p.x, p.z, 0.35); if (s) { tone(s, 1320, 0.09, 0.14); tone(s, 660, 0.14, 0.1); } }
