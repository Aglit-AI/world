// Wildlife voices: a tiny synth of our own (same habits as the beasts' one: wakes on the first input, quiet without audio,
// fades over distance, pans by camera, capped voice count). Every call is built from oscillators; no samples.
import { G, clamp, clamp01, angleDelta } from '../core.js';

const AC = typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null;
let ac = null, bus = null, noise = null, playing = 0, woke = false;
const HEAR = 55, CAP = 10;

export function wake() {
  if (woke || !AC || typeof window.addEventListener !== 'function') return; woke = true;
  const up = () => {
    try {
      if (!ac) {
        ac = new AC();
        const c = ac.createDynamicsCompressor(); c.threshold.value = -18; c.ratio.value = 4;
        bus = ac.createGain(); bus.gain.value = 0.8; bus.connect(c); c.connect(ac.destination);
        noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state === 'suspended') ac.resume().catch(() => {});
    } catch (e) { ac = null; }
  };
  window.addEventListener('pointerdown', up, { passive: true }); window.addEventListener('keydown', up, { passive: true });
}

function strip(x, z, vol, at, hold, rel) {
  if (!ac || !bus || ac.state !== 'running' || playing >= CAP) return null;
  const s = G.settings || {}, v = (s.master === undefined ? 1 : s.master) * (s.sfx === undefined ? 1 : s.sfx);
  const p = G.player.pos, d = Math.hypot(p.x - x, p.z - z), k = clamp01(1 - d / HEAR);
  if (!(v > 0) || k <= 0) return null;
  const g = ac.createGain(), t = ac.currentTime, a = Math.max(0.0002, vol * v * k * k);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(a, t + at);
  g.gain.setValueAtTime(a, t + at + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + at + hold + rel);
  let out = g;
  if (ac.createStereoPanner) {
    const q = ac.createStereoPanner(), c = G.cam ? G.cam.yaw || 0 : 0;
    q.pan.value = clamp(Math.sin(angleDelta(c, Math.atan2(x - p.x, z - p.z))) * -0.6 * clamp01(d / 5), -0.7, 0.7);
    g.connect(q); q.connect(bus); out = q;
  } else g.connect(bus);
  playing++; g._end = at + hold + rel;
  setTimeout(() => { playing--; try { g.disconnect(); out.disconnect(); } catch (e) { /* gone */ } }, (g._end + 0.2) * 1000);
  return g;
}
/** One oscillator sweeping f0 -> f1 over [t0, t0+len] (seconds from now), optional vibrato. */
function osc(g, type, f0, f1, t0, len, vib = 0, vibHz = 7, lvl = 1) {
  const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
  a.gain.setValueAtTime(0.0001, ac.currentTime); a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(lvl, t + 0.015);
  a.gain.setValueAtTime(lvl, t + len * 0.75); a.gain.exponentialRampToValueAtTime(0.0001, t + len);
  if (vib) { const l = ac.createOscillator(), d = ac.createGain(); l.frequency.value = vibHz; d.gain.value = f0 * vib; l.connect(d); d.connect(o.frequency); l.start(t); l.stop(t + len + 0.05); }
  o.connect(a); a.connect(g); o.start(t); o.stop(t + len + 0.05);
}
function hiss(g, f0, f1, t0, len, q = 1, type = 'bandpass', lvl = 1) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(), t = ac.currentTime + t0;
  f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
  a.gain.setValueAtTime(0.0001, ac.currentTime); a.gain.setValueAtTime(lvl, t); a.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.buffer = noise; s.loop = true; s.connect(f); f.connect(a); a.connect(g); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.05);
}

/** Each voice kind: how one call is drawn. f = base pitch, k = pitch factor (babies are higher), L = length. */
const CALLS = {
  honk(g, f, L) { osc(g, 'square', f * 1.15, f * 0.85, 0, L * 0.5, 0.02, 9, 0.35); osc(g, 'sine', f * 1.9, f * 3.4, L * 0.48, L * 0.45, 0, 7, 0.7); },
  bellowcluck(g, f, L) { osc(g, 'sawtooth', f * 1.2, f * 0.85, 0, L * 0.6, 0.05, 23, 0.45); osc(g, 'triangle', f * 0.6, f * 0.42, 0, L * 0.6, 0, 7, 0.5);
    osc(g, 'triangle', f * 7, f * 5.5, L * 0.66, 0.07, 0, 7, 0.6); osc(g, 'triangle', f * 7.4, f * 5.8, L * 0.66 + 0.11, 0.07, 0, 7, 0.6); },
  bleat(g, f, L) { osc(g, 'triangle', f, f * 0.9, 0, L, 0.05, 11, 0.7); osc(g, 'sine', f * 2, f * 1.8, 0, L, 0.05, 11, 0.2); },
  trill(g, f, L) { for (let i = 0; i < 3; i++) osc(g, 'sine', f * (1 + i * 0.06), f * 1.3 * (1 + i * 0.06), i * L / 3, L / 3.4, 0, 7, 0.6); },
  croak(g, f, L) { osc(g, 'sawtooth', f, f * 0.7, 0, L, 0.15, 31, 0.5); hiss(g, 600, 300, 0, L, 2, 'bandpass', 0.3); },
  squeak(g, f, L) { osc(g, 'sine', f, f * 1.6, 0, L * 0.4, 0, 7, 0.6); osc(g, 'sine', f * 1.3, f * 0.9, L * 0.45, L * 0.5, 0, 7, 0.5); },
  hoot(g, f, L) { osc(g, 'sine', f, f * 0.92, 0, L * 0.35, 0.01, 5, 0.7); osc(g, 'sine', f * 0.95, f * 0.8, L * 0.45, L * 0.5, 0.01, 5, 0.7); hiss(g, f * 2, f * 2, 0, L * 0.3, 3, 'bandpass', 0.15); },
  chitter(g, f, L) { for (let i = 0; i < 5; i++) osc(g, 'square', f * (1 + (i % 2) * 0.2), f * 0.9, i * L / 5, L / 7, 0, 7, 0.25); },
  hum(g, f, L) { osc(g, 'sine', f, f * 1.05, 0, L, 0.03, 4, 0.6); osc(g, 'sine', f * 1.5, f * 1.55, 0, L, 0.03, 4, 0.25); },
  bloop(g, f, L) { osc(g, 'sine', f * 0.7, f * 1.6, 0, L * 0.5, 0, 7, 0.7); osc(g, 'sine', f * 0.9, f * 2.2, L * 0.5, L * 0.45, 0, 7, 0.5); },
  snort(g, f, L) { hiss(g, 400, 180, 0, L * 0.5, 1, 'lowpass', 0.9); osc(g, 'sawtooth', f, f * 0.8, L * 0.4, L * 0.5, 0.08, 19, 0.35); },
  whistle(g, f, L) { osc(g, 'sine', f, f * 1.5, 0, L * 0.45, 0, 7, 0.6); osc(g, 'sine', f * 1.5, f * 0.9, L * 0.5, L * 0.5, 0.02, 9, 0.6); },
  rattle(g, f, L) { for (let i = 0; i < 6; i++) hiss(g, f * 6, f * 4, i * L / 6, L / 9, 4, 'bandpass', 0.6); osc(g, 'triangle', f, f * 0.9, 0, L * 0.3, 0, 7, 0.2); },
};

/** A kind's call at (x, z). k scales pitch, vol loudness. */
export function call(kind, x, z, k = 1, vol = 1) {
  if (!ac) return;
  const V = kind.voice, f = V.f * k, L = V.len / Math.sqrt(k), g = strip(x, z, (V.vol || 0.5) * vol * 0.6, 0.005, L, 0.15);
  if (!g) return;
  if (kind.call) kind.call(g, f, L, { osc, hiss }); else (CALLS[V.kind] || CALLS.squeak)(g, f, L);
}
/** Little extra sounds: 'pet' (a happy chirp), 'munch', 'pop' (an item dropped), 'snore', 'splash'. */
export function sfx(name, x, z, vol = 1) {
  if (!ac) return;
  let g;
  switch (name) {
    case 'pet': g = strip(x, z, 0.25 * vol, 0.005, 0.3, 0.2); if (g) { osc(g, 'sine', 880, 1320, 0, 0.12, 0, 7, 0.5); osc(g, 'sine', 1100, 1760, 0.12, 0.15, 0, 7, 0.4); } break;
    case 'munch': g = strip(x, z, 0.3 * vol, 0.005, 0.5, 0.1); if (g) for (let i = 0; i < 4; i++) hiss(g, 1800, 900, i * 0.13, 0.07, 1.5, 'bandpass', 0.8); break;
    case 'pop': g = strip(x, z, 0.3 * vol, 0.002, 0.1, 0.15); if (g) osc(g, 'sine', 500, 1400, 0, 0.12, 0, 7, 0.7); break;
    case 'snore': g = strip(x, z, 0.08 * vol, 0.4, 0.3, 0.8); if (g) hiss(g, 200, 340, 0, 1.4, 2, 'bandpass', 0.8); break;
    case 'splash': g = strip(x, z, 0.18 * vol, 0.01, 0.05, 0.3); if (g) hiss(g, 1400, 400, 0, 0.35, 0.8, 'bandpass', 0.9); break;
  }
}
