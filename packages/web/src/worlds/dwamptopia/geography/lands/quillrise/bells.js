// =============================================================================
// World: earth/quillrise/bells.js — the seven bells of the Tall Hour and the horns of Echo Court, made in code. Every hour the bells play
// our own five notes and the last one comes a little late: it is always almost time. By hand they play the same; the horns answer a call twice.
// =============================================================================
import { G } from '../../../../../core.js';
import * as audio from '../../../../../audio/audio.js';
import { ORIGIN, SPOT } from './land.js';

const T = SPOT.q_tower, P = SPOT.q_plaza, TUNE = [[293.7, 0], [440, 0.62], [370, 1.18], [493.9, 1.8], [329.6, 3.05]], LOW = [146.8, 4.5], REACH = 620;
let hour = -1, busy = 0, posts = null;
function strike(ac, out, f, at, vol) {                         // a bell: a few partials that are not quite in tune, the high ones gone first
  [[0.5, 0.5, 5.5], [1, 1, 4.2], [1.19, 0.5, 3], [1.5, 0.28, 2.2], [2.01, 0.4, 1.7], [2.74, 0.2, 0.9], [4.1, 0.1, 0.4]].forEach(([k, a, len]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(a * vol, at + 0.006); g.gain.exponentialRampToValueAtTime(0.00008, at + len); o.connect(g); g.connect(out); o.start(at); o.stop(at + len + 0.05); });
}
/** The five notes, as loud as the tower is near. */
export function ring(p, low = false) {
  const s = audio.sfxOut ? audio.sfxOut() : null; if (!s || G.time.now < busy) return false; const d = Math.hypot(p.x - ORIGIN.x - T.u, p.z - ORIGIN.z - T.v), k = Math.max(0, 1 - d / REACH); if (!k) return false;
  busy = G.time.now + 6; const g = s.ac.createGain(), f = s.ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700 + 6500 * k * k; g.gain.value = 0.16 * k * k; f.connect(g); g.connect(s.out); const t = s.ac.currentTime + 0.05; for (const [n, at] of low ? [...TUNE, LOW] : TUNE) strike(s.ac, f, n, t + at, 0.5); setTimeout(() => g.disconnect(), 12000); return true;
}
/** One call and its two answers, each from further away. */
export function call() {
  const s = audio.sfxOut ? audio.sfxOut() : null; if (!s) return false; [[0, 1, 1], [0.7, 0.45, 1.122], [1.5, 0.2, 1.335]].forEach(([at, vol, k]) => { const o = s.ac.createOscillator(), g = s.ac.createGain(), t = s.ac.currentTime + 0.02 + at; o.type = 'triangle'; o.frequency.setValueAtTime(220 * k, t); o.frequency.exponentialRampToValueAtTime(330 * k, t + 0.3); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09 * vol, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.62); o.connect(g); g.connect(s.out); o.start(t); o.stop(t + 0.7); }); return true;
}
const post = (id, u, v, y, radius, prompt, label, use) => ({ id: 'quillrise:' + id, kind: 'gate', x: ORIGIN.x + u, y, z: ORIGIN.z + v, radius, prompt, label, enabled: true, auto: false, obj: null, ref: null, _m: null, use });
export function update(p) {
  posts ||= [post('bells', T.u, T.v, T.h + 44.7, 2.4, 'Ring', 'Seven bells', () => { ring(p); return true; }), post('horns', P.u, P.v, P.h + 0.35, 3.6, 'Call', 'Brass horns', () => { call(); return true; })];
  for (const q of posts) if (!G.interactables.includes(q)) G.interactables.push(q);
  const h = Math.floor(G.time.hours); if (hour >= 0 && h !== hour) ring(p, true); hour = h;
}
export function leave() { hour = -1; if (posts) for (const q of posts) { const i = G.interactables.indexOf(q); if (i >= 0) G.interactables.splice(i, 1); } }
