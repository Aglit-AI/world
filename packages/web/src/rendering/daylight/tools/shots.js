// Look-test driver for light, shadow and weather (from the console, in a local copy without an account):
//   S = await import('/src/rendering/daylight/tools/shots.js'); S.start(); await S.set('before', url)     url: a local receiver for the pictures; the same pictures each time
//   S.dusk(); S.storm()                       brightness once a second over one evening, and over a storm coming and going
import { getLook } from '../../environment/stage.js';
const G = window.__game, D = window.__dbg;
export const errors = [];
window.addEventListener('error', (e) => errors.push(String(e.message)));
const { PLACES, start: begin } = await import('../../../characters/tools/shots.js');
export { PLACES };
export function start() { const m = begin(); G.settings.fps = '60'; return m; }
const cut = () => { const d = G.sys.daylight; if (d) d.snap(); };
const small = document.createElement('canvas'); small.width = 48; small.height = 27; const g2 = small.getContext('2d', { willReadFrequently: true });
/** The picture as 48 x 27 brightness values 0..1 (sRGB). */
function tiles() { getLook().render(0); g2.drawImage(G.three.renderer.domElement, 0, 0, 48, 27); const p = g2.getImageData(0, 0, 48, 27).data, o = new Float32Array(48 * 27); for (let i = 0; i < o.length; i++) o[i] = (p[i * 4] * 0.2126 + p[i * 4 + 1] * 0.7152 + p[i * 4 + 2] * 0.0722) / 255; return o; }
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
function weather(id) { G.env.weather = id; G.env.weatherT = 500; }
export function at(place, hour, wx = 'clear', o = {}) {
  const p = Array.isArray(place) ? place : PLACES[place]; G.mode = 'play'; D.tp(p[0], p[1], p[2]); D.time(hour); weather(wx); cut(); if (!G.sys.daylight) getLook().snap(null, null, wx);
  const cam = () => Object.assign(G.cam, { yaw: o.yaw ?? p[3], pitch: o.pitch ?? p[4], dist: o.dist ?? p[5] }); cam(); D.step(30); cam(); cut(); D.step(o.frames ?? 12); cam(); D.step(1);
}
export async function send(url, name, w = 1280) { getLook().render(0); const c = document.createElement('canvas'), s = G.three.renderer.domElement; c.width = w; c.height = Math.round(w * s.height / s.width); c.getContext('2d').drawImage(s, 0, 0, c.width, c.height); const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9)); await fetch(url + name + '.jpg', { method: 'POST', mode: 'no-cors', body: b }); }
const HOURS = { dawn: 5.6, noon: 12, dusk: 19, midnight: 0 };
export async function set(tag, url, { quality = null, places = ['square', 'meadow'] } = {}) {
  if (quality !== null) G.sys.quality.hold(quality); const lum = {};
  for (const place of places) {
    for (const h in HOURS) { at(place, HOURS[h]); await send(url, `${tag}/${place}-${h}`); lum[place + ' ' + h] = +mean(tiles()).toFixed(3); }
    for (const w of ['rain', 'storm']) { at(place, 13, w); G.env.wetness = 1; await send(url, `${tag}/${place}-${w}`); lum[place + ' ' + w] = +mean(tiles()).toFixed(3); }
  }
  at(places[0], 9.5, 'clear', { dist: 3, pitch: 0.42 }); await send(url, `${tag}/feet`); at(places[0], 23, 'clear', { dist: 3, pitch: 0.42 }); await send(url, `${tag}/feet-night`);
  return lum;
}
/** Largest change of the whole picture and of any one tile between two pictures a second apart. */
async function follow(seconds, tick) {
  const line = []; let was = tiles(), most = 0, tile = 0, when = 0;
  for (let s = 0; s < seconds; s++) { if (tick(s) === false) break; if (s % 5 === 4) await new Promise((r) => setTimeout(r)); const now = tiles(), d = Math.abs(mean(now) - mean(was)); let t = 0; for (let i = 0; i < now.length; i++) t = Math.max(t, Math.abs(now[i] - was[i])); if (d > most) { most = d; when = s; } tile = Math.max(tile, t); line.push(+mean(now).toFixed(4)); was = now; }
  return { seconds, most: +most.toFixed(4), at: when, tile: +tile.toFixed(3), line };
}
const still = (p) => { Object.assign(G.cam, { yaw: p[3], pitch: p[4], dist: p[5] }); };
/** One evening, 16:30 to 21:30, a picture every real second. */
export async function dusk(place = 'meadow', from = 16.5, to = 21.5, most = 900) { at(place, from); const p = PLACES[place]; let n = 0; const r = await follow(most, () => { if (G.time.hours >= to || G.time.hours < from) return false; n++; still(p); weather('clear'); D.step(1, 0.05); const sc = G.time.scale || 1; G.time.scale = 19; D.step(1, 0.05); G.time.scale = sc; }); r.seconds = n; r.line = r.line.filter((_, i) => i % 10 === 0); return r; }
/** Half a storm at noon: coming (from = 'clear') or going (from = 'storm'), a picture every second; lightning is kept out of it. */
export async function storm(from = 'clear', to = 'storm', place = 'meadow', seconds = 110) { at(place, 12.5, from); const p = PLACES[place]; const r = await follow(seconds, () => { still(p); G.time.hours = 12.5; weather(to); D.step(20, 0.05); if (getLook().flash > 0) D.step(12, 0.05); }); r.line = r.line.filter((_, i) => i % 5 === 0); return r; }
/** Somebody turns the clock from noon to dusk: a picture every tenth of a second. */
export async function turned(place = 'meadow') { at(place, 12); const p = PLACES[place]; D.time(19); const r = await follow(80, () => { still(p); D.step(2, 0.05); }); r.line = r.line.filter((_, i) => i % 5 === 0); return r; }
/** Milliseconds a picture costs while the view moves at a run, waited for; every = pictures per redrawn shadow map in the old way. */
export function walk(place = 'square', n = 90, every = 1) {
  at(place, 10); const L = getLook(), r = G.three.renderer, gl = r.getContext(), px = new Uint8Array(4), P = PLACES[place], v = { x: P[0], y: G.player.pos.y, z: P[1] }, sync = () => { r.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }, t = [];
  for (let round = 0; round < 3; round++) { v.x = P[0]; sync(); const t0 = performance.now(); for (let i = 0; i < n; i++) { v.x += 0.147; L.followTarget(v); if (i % every === 0) r.shadowMap.needsUpdate = true; L.render(1 / 60); gl.flush(); } sync(); t.push((performance.now() - t0) / n); }
  return +Math.min(...t).toFixed(2);
}
/** Milliseconds a picture costs with the graphics card waited for: best of a few rounds. */
export function cost(rounds = 4, n = 30) { let b = 1e9; for (let i = 0; i < rounds; i++) b = Math.min(b, getLook().measure(n).frame); return +b.toFixed(2); }
