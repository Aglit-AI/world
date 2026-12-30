// =============================================================================
// gestures/sound.js - the small sounds of tools and two instruments, made when they are needed.
// =============================================================================
import { G } from '../../core.js';
import { sfxOut } from '../../audio/audio.js';

let hiss = null;
function start(at) {
  const o = sfxOut(); if (!o) return null;
  const d = Math.hypot(at.x - G.player.pos.x, at.z - G.player.pos.z), v = 1 / (1 + d * d / 60); if (v < 0.05) return null;
  const { ac, out } = o, t = ac.currentTime + 0.005;
  const env = (node, len, vol, wait, soft = 0.006) => { const g = ac.createGain(), a = t + wait; g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * v), a + soft); g.gain.exponentialRampToValueAtTime(0.0001, a + len); node.connect(g); g.connect(out); node.start(a); node.stop(a + len + 0.03); };
  return {
    tone(type, f0, f1, len, vol, wait = 0, soft) { const s = ac.createOscillator(); s.type = type; s.frequency.setValueAtTime(f0, t + wait); s.frequency.exponentialRampToValueAtTime(f1, t + wait + len); env(s, len, vol, wait, soft); },
    air(freq, q, len, vol, wait = 0, soft) {
      if (!hiss || hiss.sampleRate !== ac.sampleRate) { hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d2 = hiss.getChannelData(0); for (let i = 0; i < d2.length; i++) d2[i] = Math.random() * 2 - 1; }
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = hiss; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; s.connect(f); const pass = { connect: (n) => f.connect(n), start: (a) => s.start(a), stop: (a) => s.stop(a) }; env(pass, len, vol, wait, soft);
    },
  };
}
const SOUND = {
  gulp: (s) => s.tone('sine', 240, 130, 0.1, 0.2),
  bite: (s) => { s.air(1900, 1.2, 0.07, 0.1); s.air(900, 1, 0.06, 0.08, 0.05); },
  scratch: (s) => s.air(4200, 3, 0.11, 0.025),
  clang: (s) => { s.tone('triangle', 1180, 1120, 0.22, 0.1); s.tone('sine', 2710, 2650, 0.16, 0.05); s.air(2600, 1, 0.03, 0.12); },
  saw: (s) => s.air(1500, 1.6, 0.42, 0.06, 0, 0.12),
  dig: (s) => { s.air(700, 0.9, 0.16, 0.16); s.tone('sine', 130, 70, 0.1, 0.12); },
  toss: (s) => s.air(1000, 0.8, 0.2, 0.07),
  sweep: (s) => s.air(2300, 0.8, 0.4, 0.05, 0, 0.12),
  pour: (s) => s.air(3300, 1, 0.55, 0.035, 0, 0.1),
  stir: (s) => s.tone('sine', 300, 380, 0.09, 0.04),
  bell: (s) => { s.tone('sine', 1244, 1242, 1.1, 0.09); s.tone('sine', 2990, 2985, 0.5, 0.04); s.tone('sine', 1866, 1864, 0.7, 0.03); },
  whip: (s) => s.air(2100, 1.4, 0.18, 0.12, 0, 0.05),
  reel: (s) => s.tone('triangle', 900, 700, 0.03, 0.05),
  pop: (s) => { s.tone('sine', 520, 880, 0.07, 0.09); s.tone('triangle', 1320, 1500, 0.05, 0.03, 0.05); },
  clap: (s) => { s.air(1400, 0.9, 0.05, 0.22); },
  slap: (s) => { s.air(1300, 0.8, 0.08, 0.4); s.tone('sine', 260, 120, 0.06, 0.15); },
  clink: (s) => { s.tone('triangle', 1650, 1600, 0.16, 0.12); s.tone('sine', 3100, 3060, 0.1, 0.06); },
};
export function sound(name, at) { const s = SOUND[name] && start(at); if (s) SOUND[name](s); }

// two instruments, one scale, so players near each other sound well together
const SCALE = [293.7, 329.6, 392, 440, 493.9, 587.3];
export function note(kind, n, at) {
  const s = start(at); if (!s) return; const f = SCALE[n % SCALE.length];
  if (kind === 'harp') { s.tone('triangle', f * 1.004, f, 0.9, 0.13); s.tone('sine', f * 2, f * 2, 0.45, 0.05); s.tone('sine', f * 3.01, f * 3, 0.18, 0.02); }
  else if (kind === 'box') { s.tone('sawtooth', f / 2, f / 2, 0.62, 0.022, 0, 0.08); s.tone('triangle', f, f * 1.002, 0.62, 0.07, 0, 0.09); s.tone('sine', f * 1.5, f * 1.5, 0.5, 0.025, 0, 0.1); }
  else if (kind === 'laugh') { const p = 300 + Math.random() * 60; s.tone('triangle', p, p * 0.8, 0.1, 0.05); }
}
