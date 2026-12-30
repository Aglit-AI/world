// Test driver for the running game (load it from the console: await import('/src/characters/tools/drive.js')). Presses real keys, steps
// frames by hand and checks the anime body on every one of them.
const G = window.__game, D = window.__dbg, core = window.__core;
import { getSkin } from '../vrmhero.js';
const cv = document.getElementById('game-canvas');
export const key = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true }));
export const mouse = (down) => cv.dispatchEvent(new MouseEvent(down ? 'mousedown' : 'mouseup', { button: 0, bubbles: true, cancelable: true }));
export const log = { frames: 0, tpose: 0, nan: 0, sunk: 0, worstSink: 0, noSkin: 0, anims: {}, where: {}, errors: [] };
window.addEventListener('error', (e) => log.errors.push(String(e.message))); window.addEventListener('unhandledrejection', (e) => log.errors.push('promise: ' + String(e.reason && e.reason.message || e.reason)));
const ce = console.error; console.error = (...a) => { log.errors.push(a.map(String).join(' ').slice(0, 300)); ce.apply(console, a); };
const ang = (q) => 2 * Math.acos(Math.min(1, Math.abs(q.w)));
export function check() {
  const id = G.player.heroId, sk = getSkin(id); log.frames++;
  if (!sk || sk.h.skin !== sk) { log.noSkin++; return null; }
  const o = sk.out, k = id + ':' + sk.anim; log.anims[k] = (log.anims[k] || 0) + 1;
  if (ang(o.q[7]) < 0.25 && ang(o.q[11]) < 0.25 && ang(o.q[8]) < 0.25 && ang(o.q[12]) < 0.25) { log.tpose++; log.where['tpose ' + k] = (log.where['tpose ' + k] || 0) + 1; }
  for (const q of o.q) if (!Number.isFinite(q.x + q.y + q.z + q.w)) { log.nan++; break; }
  if (G.player.grounded && !sk.h.atk) { const y = Math.min(sk.wp[16].y - sk.ankleY, sk.wp[20].y - sk.ankleY, sk.wp[17].y - sk.toeY, sk.wp[21].y - sk.toeY) * sk.scale; if (y < -0.03) { log.sunk++; log.where['sunk ' + k] = (log.where['sunk ' + k] || 0) + 1; log.worstSink = Math.min(log.worstSink, y); } }
  return sk;
}
export function step(n = 1) { for (let i = 0; i < n; i++) { D.step(1); check(); } }
export function hold(codes, n) { for (const c of codes) key(c, true); step(n); for (const c of codes) key(c, false); }
export function tap(code) { key(code, true); step(2); key(code, false); step(1); }
export function click(n = 2) { mouse(true); step(n); mouse(false); step(1); }
export const skin = getSkin;
export const state = () => ({ st: G.player.state, anim: getSkin(G.player.heroId)?.anim, sp: +G.player.speed.toFixed(2), y: +G.player.pos.y.toFixed(2), hero: G.player.heroId, mode: G.mode });
