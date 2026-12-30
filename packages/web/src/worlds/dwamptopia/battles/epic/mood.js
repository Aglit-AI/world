// src/epic/mood.js: sky and light while a great foe fights: darker, in the foe's colour, and back again afterwards.
// The game keeps its sun, shade, haze and sky colours in one small table (anime/look/palette.js, PACK) that every surface reads. The mood
// changes that table just before a picture is drawn, so it costs nothing on the graphics card and always ends by itself.
import * as THREE from 'three';
import { G } from '../../../../core.js';
import * as stage from '../../../../rendering/environment/stage.js';
import { calm, clamp01, smooth } from './set.js';

const lin = (c) => new THREE.Color(c).toArray(), LUM = [0.2126, 0.7152, 0.0722], lum = (a, i) => a[i] * LUM[0] + a[i + 1] * LUM[1] + a[i + 2] * LUM[2];
const S = { spec: null, k: 0, said: -9, flash: 0, fc: [1, 1, 1], t: 0, now: null, clouds: null, scene: null };
const cache = new Map(), colour = (c) => { let v = cache.get(c); if (!v) cache.set(c, v = lin(c)); return v; };
const NAMES = ['sun', 'shade', 'haze', 'low', 'high', 'rim'];

/** Call every frame while the fight lasts (it lets go half a second after the last call).
 *  { sun, shade, haze, low, high, rim: colours; dark: 0..1, how much light is taken away; thick: haze times this; k: 0..1 how much of it } */
export function mood(o) { S.want = o; S.said = S.t; }
/** A flash of coloured light over the whole land. Left out with reduced flashes. */
export function flash(color = '#ffffff', amount = 0.5) { if (calm()) return; S.fc = colour(color); S.flash = Math.max(S.flash, Math.min(0.9, amount)); }
export const amount = () => S.k;

export function build(scene) { S.scene = scene; }
export function step(dt) {
  S.t += dt; const on = S.want && S.t - S.said < 0.5 && G.mode !== 'title', goal = on ? clamp01(S.want.k === undefined ? 1 : S.want.k) : 0;
  S.k += Math.max(-dt * 0.55, Math.min(dt * 0.8, goal - S.k)); if (S.k < 0.001 && !goal) { S.k = 0; S.now = null; }
  if (on) {                                                                 // from one part of a fight to the next the colours glide as well
    const w = S.want; if (!S.now) { S.now = { dark: w.dark || 0, thick: w.thick || 1 }; for (const n of NAMES) S.now[n] = colour(w[n] || '#8a86b8').slice(); }
    const e = 1 - Math.exp(-1.8 * dt); S.now.dark += ((w.dark || 0) - S.now.dark) * e; S.now.thick += ((w.thick || 1) - S.now.thick) * e;
    for (const n of NAMES) { const c = colour(w[n] || '#8a86b8'), q = S.now[n]; for (let i = 0; i < 3; i++) q[i] += (c[i] - q[i]) * e; }
  }
  S.flash *= Math.exp(-7 * dt); if (S.flash < 0.004) S.flash = 0;
  const look = stage.getLook(); if (look && look.mood !== paint) look.mood = paint;
  if (S.k > 0 || S.touched) clouds();
}
/** Clouds have two colours of their own. sky.js writes them anew every frame, so nothing has to be put back. */
function clouds() {
  if (!S.clouds) { const m = S.scene.getObjectByName('sky-clouds'); if (!m) return; S.clouds = m.material.uniforms; }
  S.touched = S.k > 0; if (!S.now) return; const k = smooth(S.k), u = S.clouds;
  for (const [n, name, mul] of [['uLit', 'low', 1.25], ['uShade', 'high', 0.8]]) { const v = u[n].value, c = S.now[name]; v.x += (c[0] * mul - v.x) * k * 0.85; v.y += (c[1] * mul - v.y) * k * 0.85; v.z += (c[2] * mul - v.z) * k * 0.85; }
}
/** Colour i of the table goes k of the way to c. `keep`: how much of the brightness of the hour stays. */
function mix(P, i, c, k, keep, dark) {
  const was = lum(P, i), own = lum(c, 0) || 1e-4, y = (own + (was - own) * keep) * (1 - dark);
  for (let j = 0; j < 3; j++) P[i + j] += (c[j] / own * y - P[i + j]) * k;
}
/** Called by anime/look/render.js for every picture, after the hour and the weather have written the table. */
function paint(P) {
  const N = S.now;
  if (S.k > 0 && N) {
    const k = smooth(S.k), d = N.dark;
    mix(P, 0, N.sun, k * 0.8, 0.9, d * 0.85); mix(P, 4, N.shade, k * 0.85, 0.7, d * 0.8);
    mix(P, 8, N.haze, k, 0.2, d * 0.6); mix(P, 12, N.haze, k, 0.3, d * 0.5); mix(P, 20, N.high, k, 0.08, d * 0.6); mix(P, 24, N.low, k, 0.15, d * 0.5);
    P[11] *= 1 + (N.thick - 1) * k; P[36] += (N.rim[0] - P[36]) * k; P[37] += (N.rim[1] - P[37]) * k; P[38] += (N.rim[2] - P[38]) * k; P[39] += (Math.max(P[39], 0.9) - P[39]) * k;
  }
  if (S.flash > 0) for (const i of [0, 4, 8, 12, 20, 24]) for (let j = 0; j < 3; j++) P[i + j] = P[i + j] * (1 + S.flash * 0.5) + S.fc[j] * S.flash * 0.22;
}
export function reset() { S.k = S.flash = 0; S.want = S.now = null; }
