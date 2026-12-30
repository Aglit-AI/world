// riders/sound.js - the bell of a bike, made in code. Plays into the shared effects bus; silent until sound has been unlocked.
import { G } from '../../../../core.js';
import * as audio from '../../../../audio/audio.js';
/** Two strokes of a small brass bell. pitch: 1 or a little off, so the two bikes sound different. */
export function ring(x, z, pitch = 1, vol = 0.5) {
  const o = audio.sfxOut && audio.sfxOut(), p = G.player && G.player.pos; if (!o || !p) return; const v = Math.max(0, 1 - Math.hypot(x - p.x, z - p.z) / 34) * vol; if (v < 0.02) return;
  const ac = o.ac, t0 = ac.currentTime;
  for (const [d, k] of [[0, 1], [0.13, 0.8]]) for (const [f, a, len] of [[2090, 0.5, 0.9], [3180, 0.28, 0.6], [5230, 0.14, 0.3]]) {
    const s = ac.createOscillator(), g = ac.createGain(); s.frequency.value = f * pitch; g.gain.setValueAtTime(0, t0 + d); g.gain.linearRampToValueAtTime(v * k * a * 0.35, t0 + d + 0.004); g.gain.exponentialRampToValueAtTime(0.0004, t0 + d + len); s.connect(g); g.connect(o.out); s.start(t0 + d); s.stop(t0 + d + len + 0.02);
  }
}
