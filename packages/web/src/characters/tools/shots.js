// Look-test driver for the world art (load from the console: S = await import('/src/characters/tools/shots.js?v=1')).
// S.start() begins a game with the interface hidden; S.at('square', 12, 'clear') puts the hero and camera there and steps frames.
import { getLook } from '../../rendering/environment/stage.js';
const G = window.__game, D = window.__dbg;
export const errors = [];
const ce = console.error; console.error = (...a) => { errors.push(a.map((x) => String(x && x.stack || x)).join(' ').slice(0, 900)); ce.apply(console, a); };
window.addEventListener('error', (e) => errors.push(String(e.message)));
export const PLACES = {              // x, z, hero yaw, camera yaw, pitch, distance
  square: [-9, 311, 3.9, 3.9, 0.16, 6.5], lane: [-30, 306, 4.4, 4.4, 0.12, 6], houses: [-46, 312, 5.4, 5.4, 0.12, 6.5], hall: [-20, 284, 3.14, 3.14, 0.1, 6],
  meadow: [44, 176, 1.2, 1.2, 0.14, 6], meadow2: [-108, 250, 4.0, 4.0, 0.16, 6], lake: [-128, 222, 4.4, 4.4, 0.18, 6],
  highlands: [-262, 95, 4.4, 4.4, 0.12, 6], highlands2: [-300, 60, 2.8, 2.8, 0.1, 6],
  marsh: [300, 236, 1.5, 1.5, 0.14, 6], marsh2: [340, 238, 2.4, 2.4, 0.14, 6],
  badlands: [300, -170, 2.4, 2.4, 0.12, 6], badlands2: [255, -125, 0.8, 0.8, 0.12, 6],
  peak: [-114, -300, 2.4, 2.4, 0.1, 6], peak2: [-70, -340, 0.9, 0.9, 0.14, 6],
  crown: [30, 0, 3.14, 3.14, 0.12, 7], shore: [30, 460, 1.1, 1.1, 0.16, 6], causeway: [30, 120, 3.14, 3.14, 0.1, 6],
};
export function start() {
  document.getElementById('ui-root').style.display = 'none';
  const st = document.createElement('style'); st.textContent = '#ui-root,#boot-screen{display:none!important}'; document.head.appendChild(st);
  window.__core.emit('ui:newGame', {}); D.unlockAll(); D.step(5); G.mode = 'play';
  return G.mode;
}
export function at(name, hour = 12, weather = 'clear', frames = 90, hero = null) {
  const p = Array.isArray(name) ? name : PLACES[name];
  if (G.mode !== 'play') { G.mode = 'play'; }
  if (hero) { const i = G.party.members.indexOf(hero); if (i >= 0 && G.player.heroId !== hero) G.sys.player.switchTo(i, true); }
  D.tp(p[0], p[1], p[2]); D.time(hour);
  G.env.weather = weather; G.env.weatherT = 500; if (G.sys.daylight) G.sys.daylight.snap();
  Object.assign(G.cam, { yaw: p[3], pitch: p[4], dist: p[5] });
  for (const e of G.enemies) e.removed = e.removed;   // enemies stay as they are
  D.step(3); getLook().snap(null, null, weather); D.step(frames);
  Object.assign(G.cam, { yaw: p[3], pitch: p[4], dist: p[5] }); D.step(20);
  return stats();
}
export function stats() {
  const r = G.three.renderer, L = getLook(); D.step(1);
  return { calls: L.stats.calls, ktris: Math.round(L.stats.triangles / 1000), tier: L.stats.tier, geos: r.info.memory.geometries, tex: r.info.memory.textures, progs: r.info.programs.length, biome: G.env.biome, y: +G.player.pos.y.toFixed(1), h: +G.time.hours.toFixed(2), err: errors.length };
}
