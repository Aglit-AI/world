// =============================================================================
// mount/sound.js — Cat Horse sounds made in code (WebAudio): meow, purr and soft-pawed trot.
// Plays into the shared effects bus via audio.sfxOut(); silent until audio has been unlocked.
// =============================================================================
import { G } from '../../core.js';
import * as audio from '../../audio/audio.js';

let noiseBuf = null;
function noise(ac) {
  if (noiseBuf && noiseBuf.sampleRate === ac.sampleRate) return noiseBuf;
  const n = ac.sampleRate * 1.5, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  return (noiseBuf = b);
}
/** Volume from distance to the camera/player (same falloff as the voices). */
function near(x, z) {
  const p = G.player && G.player.pos;
  if (!p || x === undefined) return 1;
  const d = Math.hypot(x - p.x, z - p.z);
  return Math.max(0, 1 - d / 28);
}
function out(x, z, vol) {
  const o = audio.sfxOut && audio.sfxOut();
  if (!o) return null;
  const v = near(x, z) * (vol === undefined ? 1 : vol);
  if (v < 0.02) return null;
  const g = o.ac.createGain(); g.gain.value = v; g.connect(o.out);
  return { ac: o.ac, g, t: o.ac.currentTime };
}

/** A meow: a rising-then-falling sawtooth through two "mew" formants. pitch ~1 (bigger Cat Horse = lower). */
export function meow(x, z, { pitch = 1, vol = 0.5, short = false } = {}) {
  const s = out(x, z, vol); if (!s) return;
  const { ac, g, t } = s, len = short ? 0.28 : 0.55 + Math.random() * 0.15;
  const o = ac.createOscillator(); o.type = 'sawtooth';
  const f0 = 420 * pitch * (0.92 + Math.random() * 0.16);
  o.frequency.setValueAtTime(f0 * 0.8, t);
  o.frequency.linearRampToValueAtTime(f0 * 1.25, t + len * 0.35);
  o.frequency.exponentialRampToValueAtTime(f0 * 0.7, t + len);
  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(0.35, t + 0.04);
  env.gain.setValueAtTime(0.35, t + len * 0.6);
  env.gain.exponentialRampToValueAtTime(0.0001, t + len);
  // "m-ee-ow": the first formant opens then closes
  const f1 = ac.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 6;
  f1.frequency.setValueAtTime(700, t); f1.frequency.linearRampToValueAtTime(1500, t + len * 0.4); f1.frequency.linearRampToValueAtTime(800, t + len);
  const f2 = ac.createBiquadFilter(); f2.type = 'bandpass'; f2.Q.value = 8;
  f2.frequency.setValueAtTime(2300, t); f2.frequency.linearRampToValueAtTime(2900, t + len * 0.4); f2.frequency.linearRampToValueAtTime(1900, t + len);
  const m2 = ac.createGain(); m2.gain.value = 0.5;
  o.connect(env); env.connect(f1); env.connect(f2); f2.connect(m2); f1.connect(g); m2.connect(g);
  o.start(t); o.stop(t + len + 0.05);
  o.onended = () => g.disconnect();
}

/** A purr: low rumbling noise pulsed ~24 times a second, rising and falling with breath. */
export function purr(x, z, { secs = 1.8, vol = 0.45 } = {}) {
  const s = out(x, z, vol); if (!s) return;
  const { ac, g, t } = s;
  const src = ac.createBufferSource(); src.buffer = noise(ac); src.loop = true;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = 3;
  const am = ac.createGain(); am.gain.value = 0;
  const lfo = ac.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 24;
  const depth = ac.createGain(); depth.gain.value = 0.5;
  const bias = ac.createConstantSource ? ac.createConstantSource() : null;
  lfo.connect(depth); depth.connect(am.gain);
  if (bias) { bias.offset.value = 0.5; bias.connect(am.gain); bias.start(t); bias.stop(t + secs); }
  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, t);
  for (let k = 0, n = Math.max(1, Math.round(secs / 0.9)); k < n; k++) {     // in-breath / out-breath
    const a = t + k * (secs / n);
    env.gain.exponentialRampToValueAtTime(1.6, a + secs / n * 0.45);
    env.gain.exponentialRampToValueAtTime(0.5, a + secs / n * 0.95);
  }
  env.gain.exponentialRampToValueAtTime(0.0001, t + secs);
  src.connect(lp); lp.connect(am); am.connect(env); env.connect(g);
  src.start(t); lfo.start(t); src.stop(t + secs + 0.05); lfo.stop(t + secs + 0.05);
  src.onended = () => g.disconnect();
}

/** One soft paw-fall: a short low thump plus a brush of grass/dust. hard ~0..1 (gallop or landing). */
export function step(x, z, { hard = 0.3, vol = 0.35 } = {}) {
  const s = out(x, z, vol * (0.6 + hard * 0.6)); if (!s) return;
  const { ac, g, t } = s;
  const o = ac.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(110 + Math.random() * 25, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.09);
  const e1 = ac.createGain(); e1.gain.setValueAtTime(0.7, t); e1.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
  o.connect(e1); e1.connect(g); o.start(t); o.stop(t + 0.13);
  const n = ac.createBufferSource(); n.buffer = noise(ac); n.playbackRate.value = 0.7 + Math.random() * 0.3;
  const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900 + hard * 900; bp.Q.value = 0.9;
  const e2 = ac.createGain(); e2.gain.setValueAtTime(0.25 + hard * 0.25, t); e2.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  n.connect(bp); bp.connect(e2); e2.connect(g); n.start(t, Math.random()); n.stop(t + 0.08);
  o.onended = () => g.disconnect();
}

/** A happy chirp-trill (called / patted). */
export function trill(x, z, { pitch = 1, vol = 0.4 } = {}) {
  const s = out(x, z, vol); if (!s) return;
  const { ac, g, t } = s, len = 0.32;
  const o = ac.createOscillator(); o.type = 'triangle';
  const f = 640 * pitch;
  o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.5, t + len);
  const vib = ac.createOscillator(); vib.frequency.value = 32; const vd = ac.createGain(); vd.gain.value = f * 0.06;
  vib.connect(vd); vd.connect(o.frequency);
  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(0.4, t + 0.03); env.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(env); env.connect(g); o.start(t); vib.start(t); o.stop(t + len + 0.02); vib.stop(t + len + 0.02);
  o.onended = () => g.disconnect();
}

// A short body thump and a filtered crack on the shared effects bus.
export function collision(kind,force){
  const bus=out(undefined,undefined,.16+.43*force);
  if(!bus)return;
  const {ac,g,t}=bus;
  const thump=ac.createOscillator(),crack=ac.createBufferSource();
  const filter=ac.createBiquadFilter();
  thump.frequency.setValueAtTime(145,t);
  thump.frequency.exponentialRampToValueAtTime(36,t+.18);
  thump.connect(g);
  crack.buffer=noise(ac);
  filter.type='lowpass';
  filter.frequency.setValueAtTime(kind==='tree'?2700:kind==='person'?650:5300,t);
  filter.frequency.exponentialRampToValueAtTime(240,t+.24);
  crack.connect(filter);filter.connect(g);
  g.gain.setValueAtTime(g.gain.value,t);
  g.gain.exponentialRampToValueAtTime(.001,t+.22+.19*force);
  thump.start(t);thump.stop(t+.42);crack.start(t);crack.stop(t+.42);
  crack.onended=()=>g.disconnect();
}
