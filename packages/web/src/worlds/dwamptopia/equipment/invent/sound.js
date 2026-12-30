// invent/sound.js — the noises of a workshop, made in code (WebAudio): a mallet on a peg, bellows that breathe, a slime running in its
// wheel, warm air under paper, a bronze bell. Plays into the shared effects bus; silent until the player has touched the page.
import { G } from '../../../../core.js';
import * as audio from '../../../../audio/audio.js';

let hiss = null;
function noise(ac) { if (hiss && hiss.sampleRate === ac.sampleRate) return hiss; const n = ac.sampleRate, b = ac.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (hiss = b); }
function out(x, z, vol) {
  const o = audio.sfxOut && audio.sfxOut(); if (!o) return null;
  const p = G.player.pos, v = vol * Math.max(0, 1 - Math.hypot(x - p.x, z - p.z) / 32); if (v < 0.02) return null;
  const g = o.ac.createGain(); g.gain.value = v; g.connect(o.out); return { ac: o.ac, g, t: o.ac.currentTime };
}
function tone(s, f, len, o = {}) {
  const { ac, g, t } = s, a = ac.createOscillator(), e = ac.createGain(), at = t + (o.at || 0); a.type = o.type || 'sine'; a.frequency.setValueAtTime(f, at); if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, at + len);
  e.gain.setValueAtTime(0.0001, at); e.gain.exponentialRampToValueAtTime(o.v || 0.4, at + (o.rise || 0.004)); e.gain.exponentialRampToValueAtTime(0.0001, at + len); a.connect(e); e.connect(g); a.start(at); a.stop(at + len + 0.03); if (o.last) a.onended = () => g.disconnect();
}
function puff(s, f, len, o = {}) {
  const { ac, g, t } = s, n = ac.createBufferSource(), b = ac.createBiquadFilter(), e = ac.createGain(), at = t + (o.at || 0); n.buffer = noise(ac); b.type = o.type || 'bandpass'; b.frequency.setValueAtTime(f, at); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, at + len); b.Q.value = o.q || 1;
  e.gain.setValueAtTime(0.0001, at); e.gain.exponentialRampToValueAtTime(o.v || 0.4, at + (o.rise || 0.01)); e.gain.exponentialRampToValueAtTime(0.0001, at + len); n.connect(b); b.connect(e); e.connect(g); n.start(at, Math.random() * 0.5); n.stop(at + len + 0.03); if (o.last) n.onended = () => g.disconnect();
}
const PLAY = {
  /** Two quick knocks with a wooden mallet. */
  peg: (s) => { for (const [at, f, v] of [[0, 520, 0.5], [0.11, 690, 0.65]]) { tone(s, f, 0.09, { at, to: f * 0.62, v, type: 'triangle' }); puff(s, 2400, 0.03, { at, v: v * 0.5 }); } tone(s, 1380, 0.3, { at: 0.12, v: 0.07, last: true }); },
  /** The peg squeaks out and pops. */
  off: (s) => { tone(s, 300, 0.12, { to: 520, v: 0.12, type: 'sawtooth' }); tone(s, 240, 0.1, { at: 0.13, to: 90, v: 0.5 }); puff(s, 1200, 0.05, { at: 0.13, v: 0.35, last: true }); },
  turn: (s) => { puff(s, 3000, 0.025, { v: 0.3 }); tone(s, 880, 0.05, { v: 0.14, type: 'triangle', last: true }); },
  bell: (s) => { for (const [k, v, l] of [[1, 0.34, 1.5], [2.01, 0.2, 1.1], [2.74, 0.14, 0.8], [5.2, 0.06, 0.4]]) tone(s, 392 * k, l, { v, last: k === 1 }); },
  huff: (s) => { puff(s, 520, 0.24, { to: 1500, v: 0.42, rise: 0.05, q: 0.8 }); puff(s, 300, 0.16, { at: 0.2, to: 180, v: 0.14, last: true }); },
  patter: (s) => { const f = 300 + Math.random() * 120; tone(s, f, 0.055, { to: f * 1.9, v: 0.2, last: true }); },
  whoosh: (s) => { puff(s, 240, 0.5, { to: 700, v: 0.3, rise: 0.12, type: 'lowpass', last: true }); },
  ratchet: (s) => { puff(s, 3600, 0.02, { v: 0.3 }); tone(s, 210, 0.04, { v: 0.16, type: 'square', last: true }); },
  hop: (s) => { tone(s, 190, 0.22, { to: 620, v: 0.4, last: true }); },
  thud: (s) => { tone(s, 150, 0.13, { to: 58, v: 0.6 }); puff(s, 420, 0.09, { v: 0.45, last: true }); },
  dry: (s) => { puff(s, 900, 0.5, { to: 160, v: 0.24, rise: 0.03 }); tone(s, 330, 0.4, { to: 130, v: 0.12, type: 'triangle', last: true }); },
};
export function sound(name, x, z, vol = 0.5) { const s = out(x, z, vol); if (s) PLAY[name](s); }
/** What a running invention sounds like. it: anything that keeps its own clocks between calls. */
export function running(it, dt, { x, z, go, heat, up, wheels, bellows, lanterns, winches }) {
  const c = it.clocks || (it.clocks = { b: 0, w: 0, l: 0, r: 0 });
  if (bellows && go && (c.b -= dt) <= 0) { c.b = 0.74; sound('huff', x, z, 0.3); }
  if (wheels && go && (c.w -= dt) <= 0) { c.w = 0.11 + Math.random() * 0.03; sound('patter', x, z, 0.2); }
  if (lanterns && up > 0 && heat < 0.99 && (c.l -= dt) <= 0) { c.l = 0.5; sound('whoosh', x, z, 0.3); }
  if (winches && up && (c.r -= dt) <= 0) { c.r = 0.13; sound('ratchet', x, z, 0.22); }
}
