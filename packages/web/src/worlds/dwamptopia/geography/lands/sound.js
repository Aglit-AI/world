// =============================================================================
// World: earth/sound.js — what the landmarks sound like, made in code. The Humming Comb holds a slow chord whose notes swell in
// turn, as the wind finds one pipe after another; the Rain Bowl is falling water. Nothing plays, or exists, while they are far away.
// =============================================================================
import { G } from '../../../../core.js';
import * as audio from '../../../../audio/audio.js';
import { PLACE } from './lands.js';

const NOTES = [98, 146.8, 196, 220, 293.7, 392], COMB = { at: PLACE.e_comb, r: 95, vol: 0.05 }, BOWL = { at: PLACE.e_rainbowl, r: 70, vol: 0.10 };
let hum = null, rain = null, t = 0;
function startHum(out) {
  const ac = out.context, g = ac.createGain(); g.gain.value = 0; g.connect(out);
  const all = NOTES.map((f, i) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = i < 2 ? 'triangle' : 'sine'; o.frequency.value = f * (1 + 0.0015 * (i % 3 - 1)); v.gain.value = 0; o.connect(v); v.connect(g); o.start(); return { o, v, i }; });
  return { g, all, stop() { g.disconnect(); for (const n of all) n.o.stop(); } };
}
function startRain(out) {
  const ac = out.context, g = ac.createGain(), b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = b.getChannelData(0), s = ac.createBufferSource(), f = ac.createBiquadFilter(); let k = 0;
  for (let i = 0; i < d.length; i++) { k = k * 0.6 + (Math.random() * 2 - 1) * 0.4; d[i] = k * (Math.random() < 0.003 ? 2.2 : 1); }
  g.gain.value = 0; s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 0.5; s.connect(f); f.connect(g); g.connect(out); s.start();
  return { g, stop() { g.disconnect(); s.stop(); } };
}
const near = (S, p) => { const k = Math.max(0, 1 - Math.hypot(p.x - S.at.x, p.z - S.at.z) / S.r); return k * k * S.vol; };
export function update(dt, p) {
  if ((t -= dt) > 0) return; t = 0.25; const o = audio.sfxOut ? audio.sfxOut() : null; if (!o) return;
  const out = o.out, now = o.ac.currentTime, a = near(COMB, p), b = near(BOWL, p);
  if (a > 0 && !hum) hum = startHum(out); else if (!a && hum) { hum.stop(); hum = null; }
  if (b > 0 && !rain) rain = startRain(out); else if (!b && rain) { rain.stop(); rain = null; }
  if (hum) { hum.g.gain.setTargetAtTime(a, now, 0.5); for (const n of hum.all) n.v.gain.setTargetAtTime(Math.max(0, Math.sin(G.time.now * (0.21 + 0.047 * n.i) + n.i * 1.9)) ** 2 / (1 + n.i * 0.35), now, 0.3); }
  if (rain) rain.g.gain.setTargetAtTime(b, now, 0.4);
}
