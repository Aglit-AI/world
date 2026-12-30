// raise/sound.js: the noises of quick building, made in code (WebAudio): a timber frame knocked home, its brass pin, a flap of cloth, and a crash.
import { G } from '../../../../core.js';
import * as audio from '../../../../audio/audio.js';
let hiss = null;
const noise = (ac) => { if (hiss && hiss.sampleRate === ac.sampleRate) return hiss; const n = ac.sampleRate, b = ac.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (hiss = b); };
function tone(s, f, len, v, at = 0, to = f, type = 'triangle') { const a = s.ac.createOscillator(), e = s.ac.createGain(), t = s.t + at; a.type = type; a.frequency.setValueAtTime(f, t); a.frequency.exponentialRampToValueAtTime(to, t + len); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(v, t + 0.004); e.gain.exponentialRampToValueAtTime(0.0001, t + len); a.connect(e); e.connect(s.g); a.start(t); a.stop(t + len + 0.03); }
function puff(s, f, len, v, at = 0, to = f, q = 1) { const n = s.ac.createBufferSource(), b = s.ac.createBiquadFilter(), e = s.ac.createGain(), t = s.t + at; n.buffer = noise(s.ac); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(v, t + 0.008); e.gain.exponentialRampToValueAtTime(0.0001, t + len); n.connect(b); b.connect(e); e.connect(s.g); n.start(t, Math.random() * 0.5); n.stop(t + len + 0.03); }
const STEP = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3]; let run = 0, ranAt = -9;
const PLAY = {
  /** Up it goes: a swish, a deep knock, a brass pin. Quick building climbs a scale. */
  up: (s) => { if (s.t - ranAt > 1.2) run = 0; ranAt = s.t; const k = STEP[run++ % 5] * (run > 5 ? 1.5 : 1); puff(s, 500, 0.12, 0.2, 0, 1900, 0.8); tone(s, 210, 0.13, 0.6, 0.07, 120); puff(s, 1500, 0.04, 0.35, 0.07); tone(s, 620 * k, 0.32, 0.13, 0.12, 620 * k, 'sine'); tone(s, 1712 * k, 0.16, 0.04, 0.12, 1712 * k, 'sine'); },
  off: (s) => { tone(s, 480, 0.09, 0.3, 0, 260); puff(s, 900, 0.18, 0.2, 0.04, 300); },
  knock: (s) => { tone(s, 170, 0.1, 0.55, 0, 95); puff(s, 1100, 0.07, 0.4); },
  crash: (s) => { tone(s, 120, 0.3, 0.55, 0, 46); for (let i = 0; i < 5; i++) { puff(s, 1500 - i * 190, 0.09, 0.34 - i * 0.04, i * 0.06 + Math.random() * 0.03); tone(s, 330 - i * 40, 0.07, 0.2, i * 0.07, 160); } puff(s, 420, 0.5, 0.22, 0.1, 140, 0.6); },
  cut: (s) => { for (let i = 0; i < 3; i++) puff(s, 1900 - i * 300, 0.05, 0.3, i * 0.055, 900, 2); tone(s, 240, 0.12, 0.45, 0.17, 130); },
  mend: (s) => { for (let i = 0; i < 3; i++) { tone(s, 330 + i * 60, 0.07, 0.4, i * 0.11, 210); tone(s, 1240 + i * 180, 0.2, 0.09, i * 0.11, 1240 + i * 180, 'sine'); } },
  turn: (s) => { puff(s, 2600, 0.03, 0.22); tone(s, 740, 0.05, 0.1); }, no: (s) => { tone(s, 200, 0.09, 0.16, 0, 160, 'sine'); }, open: (s) => { puff(s, 700, 0.14, 0.18, 0, 1500, 0.8); tone(s, 466, 0.18, 0.1, 0.05, 466, 'sine'); },
};
export function sound(name, x, z, vol = 0.5) {
  const o = audio.sfxOut && audio.sfxOut(); if (!o) return; const p = G.player.pos, v = vol * Math.max(0, 1 - Math.hypot(x - p.x, z - p.z) / 46); if (v < 0.02) return;
  const g = o.ac.createGain(); g.gain.value = v; g.connect(o.out); PLAY[name]({ ac: o.ac, g, t: o.ac.currentTime }); setTimeout(() => g.disconnect(), 1500);
}
