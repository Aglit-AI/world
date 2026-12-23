// Integration look-test: contact sheets of heroes x places x hours in the running game.
//   const I = await import('/src/anime/tools/integ.js?v=1'); await I.ready(); await I.sheet([{ hero, at, hour, weather, turn, dist, pitch, crop, run }], cols)
import { PLACES } from './shots.js';
import { getSkin } from '../vrmhero.js';
import { getLook } from '../env/stage.js';
const G = window.__game, D = window.__dbg, wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const skin = getSkin, look = getLook, places = PLACES;
export async function ready() { D.unlockAll(); D.step(3); for (const id of G.party.members) for (let k = 0; k < 400 && !getSkin(id); k++) { G.sys.player.loadHero(id); await wait(50); } return G.party.members.map((id) => id + ':' + !!getSkin(id)); }
export const key = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true }));
export function hero(id) { const i = G.party.members.indexOf(id); if (i >= 0 && G.player.heroId !== id) { G.player.switchCdT = 0; G.sys.player.switchTo(i, true); } }
/** Hold the camera at an angle to the hero for n frames. turn: 0 = from behind, PI = face. */
export function view(turn, dist, pitch, n) { for (let i = 0; i < n; i++) { G.cam.yaw = G.player.yaw + turn; G.cam.dist = dist; G.cam.pitch = pitch; D.step(1); } }
export function place(s) {
  const p = Array.isArray(s.at) ? s.at : PLACES[s.at || 'square']; if (s.hero) hero(s.hero);
  D.tp(p[0], p[1], s.yaw === undefined ? p[2] : s.yaw); if (s.hour !== undefined) D.time(s.hour);
  G.env.weather = s.weather || 'clear'; G.env.weatherT = 500; D.step(2); getLook().snap(null, null, G.env.weather);
}
export async function sheet(shots, cols = 4, cw = 400, ch = 450) {
  const cv = G.three.canvas; let o = document.getElementById('integ'); if (o) o.remove(); o = document.createElement('canvas'); o.id = 'integ';
  o.width = cols * cw; o.height = Math.ceil(shots.length / cols) * ch; const c = o.getContext('2d'); let i = 0;
  for (const s of shots) {
    if (s.at || s.hour !== undefined) place(s); if (s.hero) hero(s.hero);
    if (s.run) await s.run(); view(s.turn ?? 2.6, s.dist ?? 3.4, s.pitch ?? 0.08, s.n ?? 40);
    const w = cv.width, h = cv.height, k = Math.min(w / cw, h / ch) * (s.crop ?? 1);
    c.drawImage(cv, (w - cw * k) / 2 + (s.dx || 0) * w, (h - ch * k) * (s.cy ?? 0.5), cw * k, ch * k, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch); i++;
  }
  const k = Math.min(innerWidth / o.width, innerHeight / o.height); o.style.cssText = `position:fixed;left:0;top:0;z-index:99999;display:block;width:${o.width * k}px!important;height:${o.height * k}px!important;max-width:none;max-height:none`;
  document.body.appendChild(o); return i;
}
export const hide = () => { const o = document.getElementById('integ'); if (o) o.remove(); };
/** Seconds of real frames: rate, main-thread cost, draw calls. */
export async function perf(sec = 4) {
  const T = []; let last = 0, stop = false; const f = (t) => { if (last) T.push(t - last); last = t; if (!stop) requestAnimationFrame(f); }; requestAnimationFrame(f); await wait(sec * 1000); stop = true;
  T.sort((a, b) => a - b); const cpu = []; for (let i = 0; i < 40; i++) { const a = performance.now(); D.step(1); cpu.push(performance.now() - a); } cpu.sort((a, b) => a - b); const L = getLook().stats;
  return { fps: +(1000 / (T.reduce((a, b) => a + b, 0) / T.length)).toFixed(1), med: T[T.length >> 1], p95: T[Math.floor(T.length * 0.95)], max: T[T.length - 1], cpuMed: +cpu[20].toFixed(1), cpu95: +cpu[37].toFixed(1), L: { ...L } };
}
/** Fresh start for a test: clicks through the title, hooks errors into window.errs, loads all four heroes. */
export async function begin(newGame = false) {
  const b = (t) => [...document.querySelectorAll('button')].find((x) => x.innerText.includes(t)); for (let i = 0; i < 300 && G.mode === 'boot'; i++) await wait(100);
  if (!window.errs) { window.errs = []; const ce = console.error; console.error = (...a) => { window.errs.push(a.map((x) => String((x && x.stack) || x)).join(' ').slice(0, 600)); ce.apply(console, a); }; window.addEventListener('error', (e) => window.errs.push(e.message)); window.addEventListener('unhandledrejection', (e) => window.errs.push('P:' + ((e.reason && e.reason.stack) || e.reason))); }
  if (G.mode === 'title') { if (newGame || !b('Continue') || !b('Continue').offsetParent) { b('New Game').click(); await wait(400); if (b('Begin anew')) b('Begin anew').click(); } else b('Continue').click(); await wait(500); }
  window.G = G; window.D = D; window.w = wait; window.dr = await import('./drive.js'); window.I = await import('./integ.js?v=' + new URL(import.meta.url).search.slice(3)); return ready();
}
export const enemy = () => G.enemies.filter((e) => e.alive && !e.removed && Math.hypot(e.x - G.player.pos.x, e.z - G.player.pos.z) < 40).sort((a, b) => Math.hypot(a.x - G.player.pos.x, a.z - G.player.pos.z) - Math.hypot(b.x - G.player.pos.x, b.z - G.player.pos.z))[0];
/** Start one move against a tough foe: await fight('sorrel', () => dr.tap('KeyQ'), 45) leaves the frame 45 steps in. rest = steps to let old effects die. */
export async function fight(id, start, upto, { rest = 150, cam = 0.5, foe = 'gloomkin_scrapper' } = {}) {
  const dr = window.dr; hero(id); dr.step(rest); const h = G.party.heroes[id]; h.energy = 999; h.skillCd = 0; h.ultCd = 0; h.hp = window.__core.heroStats(id).maxHp;
  let e = enemy(); if (!e) { D.foe(foe); dr.step(60); e = enemy(); } if (e) { e.maxHp = 1e6; e.hp = 1e6; G.player.yaw = Math.atan2(e.x - G.player.pos.x, e.z - G.player.pos.z); G.cam.yaw = G.player.yaw + cam; }
  start(); dr.step(upto);
}
